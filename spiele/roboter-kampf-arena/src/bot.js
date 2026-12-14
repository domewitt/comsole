// Laufzeit-Bot in der Arena: Chassis als Starrkörper, Raycast-Räder mit DC-Motor-Modell, Rotor mit gespeicherter
// Energie und Kreiseleffekt, Gelenkwaffe als eigener Körper am Gelenk, Akku, Schaden pro Bauteil und Verschraubung.
import * as THREE from 'three';
import { MATERIALIEN, ARME, armRuhe } from './data.js';
import { computeStats, teilInfo, teilQuader, istRotor, istArm, rotQuat, waffenGeometrie, armGeometrie, aktorQuader, haltekraft } from './model.js';
import { buildPartObject, buildArmMeshes, keilPunkte, kufePunkte, verlaeufeMalen } from './meshes.js';
import { URSACHEN } from './analyse.js';
import { tuningFaktor } from './forschung.js';
import { ZONEN, ZONEN_IDS, RESIST, DURCHSCHLAG, WAFFEN_PROFIL, ARM_TYP, SKALA, zonenMax, panzerMinderung } from './zonen.js';
import { balance, radTempo, drehzahlWerte } from './balance.js';
import { neueCombo, comboFaktor, TEAM_COMBO } from './combo.js';
import { kommentar } from './kommentar.js';
import { formWirkung, ABRUTSCH, WAFFEN_FORMEN } from './module.js';

const MM = 0.001;
const G = 9.81;
const DEG = Math.PI / 180;
const V = THREE.Vector3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ZINKE: Gabelzinken stoßen an alles, nur nicht an fremde Zinken – zwei Gabeln greifen ineinander, statt die Bots auf Abstand zu halten
export const GRUPPE = { BODEN: 1, WAND: 2, BOT: 4, RAD: 8, TRUEMMER: 16, ARM: 32, TEAM_A: 64, TEAM_B: 128, ZINKE: 16384 };
// Je Team ein eigenes Bit (bis zu sechs Teams im Mehrspieler, dazu die Hausbots als Team 7): Gelenkwaffen treffen nur fremde Teams
const TEAM_BIT = (nr) => 64 << nr;
const ALLE_TEAMS = [0, 1, 2, 3, 4, 5, 6, 7].reduce((s, nr) => s | TEAM_BIT(nr), 0);
export const gruppen = (mitglied, filter) => mitglied * 65536 + filter;
const TRUEMMER_GRUPPEN = gruppen(GRUPPE.TRUEMMER, GRUPPE.BODEN | GRUPPE.WAND | GRUPPE.BOT | GRUPPE.TRUEMMER | GRUPPE.ARM | GRUPPE.ZINKE);
const RAY_GRUPPEN = gruppen(0xff, GRUPPE.BODEN | GRUPPE.BOT | GRUPPE.ARM | GRUPPE.ZINKE);

// Treffer-Abstimmung (Arcade-Anteil des Mittelwegs)
const SCHADEN_PRO_J = 0.65;
const RUECKSTOSS = 0.16;     // normale Treffer schubsen nur noch
// Aufrichter je Stufe: Wartezeit bis zum selbstständigen Versuch, Pause zwischen Versuchen, Chance, dass der erste Versuch misslingt, Dauer der Drehung
const AUFRICHTER = [null, { warten: 1.1, pause: 2.2, fehl: 0.5, dauer: 0.42 }, { warten: 0.8, pause: 1.6, fehl: 0.3, dauer: 0.38 }, { warten: 0.5, pause: 1.1, fehl: 0.14, dauer: 0.34 }, { warten: 0.25, pause: 0.7, fehl: 0.04, dauer: 0.3 }];
const KRIT_STOSS = 2.6;      // kritische Treffer schleudern richtig
const DUNKEL = new THREE.Color('#17130f');
const GLUT = new THREE.Color('#ff3b1f');

const QZ90 = new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), Math.PI / 2);
const ACHSE_X = new V(1, 0, 0);

export class Bot {
  // team: 'spieler' / 'gegner' / 'haus' (Farbe in Meldungen); teamNr: wer zu wem hält (0 = Team von Spieler 1)
  constructor(arena, bp, kat, start, team, teamNr = team === 'spieler' ? 0 : team === 'haus' ? 7 : 1) {
    this.arena = arena;
    this.bp = bp;
    this.kat = kat;
    this.team = team;
    this.teamNr = teamNr;
    this.name = bp.name || 'Bot';
    this.stats = computeStats(bp, kat);
    const s = this.stats;
    const R = arena.R;
    const teamBit = TEAM_BIT(teamNr);
    const gegnerBit = ALLE_TEAMS & ~teamBit;
    this.gruppen = {
      bot: gruppen(GRUPPE.BOT | teamBit, GRUPPE.BODEN | GRUPPE.WAND | GRUPPE.BOT | GRUPPE.RAD | GRUPPE.TRUEMMER | GRUPPE.ARM | GRUPPE.ZINKE),
      rad: gruppen(GRUPPE.RAD | teamBit, GRUPPE.WAND | GRUPPE.BOT | GRUPPE.RAD | GRUPPE.ZINKE),
      arm: gruppen(GRUPPE.ARM, GRUPPE.BODEN | GRUPPE.WAND | gegnerBit | GRUPPE.TRUEMMER | GRUPPE.ARM | GRUPPE.ZINKE),
      zinke: gruppen(GRUPPE.ZINKE | teamBit, GRUPPE.BODEN | GRUPPE.WAND | GRUPPE.BOT | GRUPPE.RAD | GRUPPE.TRUEMMER | GRUPPE.ARM),
    };

    this.startQuat = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), start.yaw);
    this.startPos = new V(start.x, -s.boden * MM + 0.004, start.z);
    this.body = arena.world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(this.startPos.x, this.startPos.y, this.startPos.z)
      .setRotation(this.startQuat)
      .setLinearDamping(0.05)
      .setAngularDamping(0.4)
      .setCcdEnabled(true));
    this.root = new THREE.Group();
    arena.szene.add(this.root);

    this.teile = [];
    this.raeder = [];
    this.waffe = null;
    this.waffen = [];
    this.zonenInfo = bp.zonen || { panzer: {}, material: 'alu', L: 160, B: 130, oben: 20, profil: { waffe: WAFFEN_PROFIL.keine, heck: null } };
    this.arm = null;   // vordere bzw. einzige Gelenkwaffe (für Anzeige, Aufrichten, Pilot)
    this.arme = [];    // alle Gelenkwaffen: vorne und, wenn eingebaut, am Heck
    this.steuer = { gas: 0, lenk: 0, waffe: false, arm: false, aufrichten: false };
    this.akkuJ = s.akkuWh * 3600;
    this.akkuMaxJ = this.akkuJ;
    this.statistik = { treffer: 0, schadenAusgeteilt: 0, maxTreffer: 0, aggression: 0, kontrolle: 0, verloren: [] };
    this.combo = neueCombo();
    this.ereignisse = [];
    this.letzterTrefferEin = null;
    this.zustand = { kopfueber: false, diagnose: null, einseitig: false };

    for (const p of bp.parts) this.baueTeil(p);
    verlaeufeMalen(this.root, bp.parts);
    // Haltekraft jedes Teils aus seinen Verschraubungen
    for (const k of s.verbindung.kanten) {
      for (const id of [k.a, k.b]) {
        const rt = this.teile.find((t) => t.part.id === id);
        if (!rt) continue;
        rt.schrauben += k.schrauben;
        rt.lager = rt.lager || k.lager;
      }
    }
    // Feinschliff aus der Forschung: mehr Lebenspunkte und Haltekraft, stärkerer Antrieb
    const t = bp.tuning || {};
    this.tuning = { panzer: tuningFaktor('panzer', t.panzer), waffe: tuningFaktor('waffe', t.waffe), antrieb: tuningFaktor('antrieb', t.antrieb) };
    for (const rt of this.teile) {
      rt.halt = (rt.lager ? 200 : haltekraft(rt.schrauben)) * this.tuning.panzer;
      rt.hp *= this.tuning.panzer;
      rt.maxHp *= this.tuning.panzer;
    }
    // Endtempo gestaucht (balance.radTempo): sehr schnelle Antriebe verlieren oben herum, langsame bleiben wie sie sind
    for (const r of this.raeder) { r.moment *= this.tuning.antrieb * (bp.wirkung?.motorMal ?? 1); r.omega = radTempo(r.omega * r.r) / r.r * this.tuning.antrieb; }
    this.praezision = t.praezision || 0;
    this.fahrwerk = bp.fahrwerk || { tempo: 1, wende: 1, kraft: 1 };
    this.elektrik = bp.elektrik || { watt: 200, steuerung: 1, kopflast: 0 };
    // Wirkung der Bauteile (aus der Balance-Tabelle, siehe module.js)
    this.wk = { abprall: [0, 0, 0, 0], stoss: 1, hub: 1, kippen: 1, wende: 1, tempo: 1, grip: 1, motorMal: 1, lenkKraft: 1, lenkTempo: 1, radSchaden: 1, radKrit: 0, frontRang: 0, akkuDauer: 999, steuerAus: 0, anlaufMax: null, ...(bp.wirkung || {}) };
    this.lenkAusBis = -1; this.haltlosBis = -1; this.kritBonusBis = -1; this.sprintVorrat = null; this.sprintet = false; this.schleicht = false; this.ruhe = 0;
    this.saft = 1;          // Anteil der verlangten Leistung, den der Akku gerade liefern kann
    this.bedarf = 0;
    this.einbruch = 0;
    this.gasF = 0;
    this.lenkF = 0;
    // Die Panzerstufen können im Kampf abgesprengt werden – eigene Kopie, damit der Bauplan heil bleibt
    this.zonenInfo = { ...this.zonenInfo, panzer: { ...this.zonenInfo.panzer } };
    this.narben = [];
    this.brandBis = -1;
    this.aussetzerBis = -1;
    this.blockiertBis = { waffe: -1, heck: -1 };
    // Sonderwaffe ohne Rotor oder Gelenk: Rammsporn, Flammenwerfer, Bolzenkanone
    this.sonder = bp.sonder ? { ...bp.sonder, st: Math.min(bp.sonder.stufe, 3), abkuehlen: 0, takt: 0, fx: 0, aktiv: false, profil: this.zonenInfo.profil.waffe } : null;
    this.baueZonen();
    const kessel = this.teile.find((t) => t.obj.userData.schornstein);
    this.schornstein = kessel ? kessel.centerLokal.clone().add(kessel.obj.userData.schornstein) : null;
    this.fallV = 0;
    this.aufrichter = { stufe: bp.aufrichter?.stufe || 0, durchWaffe: !!bp.aufrichter?.durchWaffe, abkuehlen: 0, liegtSeit: null };
    // Sichtbare Klappe des Aufrichters (meshes.js, SONDERFORM.aufrichter): schwenkt beim Auslösen aus
    this.aufrichter.teil = this.teile.find((t) => t.obj.userData.aufrichter) || null;
    this.autoAufrichten = true;
    this.massePunkte();
  }

  baueTeil(p) {
    const { R, world } = this.arena;
    const info = teilInfo(p, this.kat);
    const obj = buildPartObject(p, this.kat);
    this.root.add(obj);
    const katEintrag = p.art === 'teil' ? this.kat.get(p.katId) : null;
    const rt = {
      part: p, info, obj, bot: this, alive: true, colliders: [], schrauben: 0,
      hp: info.hp, maxHp: info.hp,
      art: p.art === 'teil' ? katEintrag.kat : istRotor(p) ? 'waffe' : istArm(p) ? 'arm' : p.art,
      centerLokal: new V(...p.pos).multiplyScalar(MM),
      masse: info.masse / 1000,
      quader: teilQuader(p, this.kat),
      material: p.art === 'form' ? MATERIALIEN[p.material] : null,
    };
    this.teile.push(rt);
    const pos = rt.centerLokal;
    const qp = rotQuat(p.rot);
    const amChassis = (desc, lokal = pos, rot = qp, masse = rt.masse, grp = this.gruppen.bot) => {
      desc.setTranslation(lokal.x, lokal.y, lokal.z).setRotation(rot).setMass(Math.max(masse, 0.0005))
        .setFriction(0.2).setRestitution(0.15).setCollisionGroups(grp);
      const c = world.createCollider(desc, this.body);
      rt.colliders.push(c);
      this.arena.colliderInfo.set(c.handle, { bot: this, rt, body: this.body });
      return c;
    };
    const quader = (x, y, z) => R.ColliderDesc.cuboid(x * MM / 2, y * MM / 2, z * MM / 2);
    const huelle = (punkte) => R.ColliderDesc.convexHull(new Float32Array(punkte.flat().map((v) => v * MM)));
    // Mehrere Collider für ein Teil: Masse anteilig, Lage relativ zum Teil
    const mehrere = (liste, grp) => {
      const summe = liste.reduce((a, t) => a + t.e[0] * t.e[1] * t.e[2], 0);
      for (const t of liste) {
        const lokal = new V(...t.c).multiplyScalar(MM).applyQuaternion(qp).add(pos);
        amChassis(quader(...t.e), lokal, qp, rt.masse * t.e[0] * t.e[1] * t.e[2] / summe, grp);
      }
    };

    const d = p.dims || {};
    if (p.art === 'deko') {
      rt.deko = true;
      const desc = R.ColliderDesc.ball(0.002).setSensor(true).setTranslation(pos.x, pos.y, pos.z).setMass(Math.max(rt.masse, 0.0001))
        .setCollisionGroups(gruppen(GRUPPE.TRUEMMER, 0));
      rt.colliders.push(world.createCollider(desc, this.body));
      return;
    }
    if (p.art === 'teil') {
      amChassis(quader(...katEintrag.mass));
      return;
    }
    if (p.art === 'antrieb') {
      const rad = this.kat.get(p.radId);
      const r = rad.specs.durchmesser * MM / 2;
      const radMasse = rad.masse / 1000;
      amChassis(R.ColliderDesc.cylinder(rad.specs.breite * MM / 2, r * 0.97), pos, QZ90.clone(), radMasse, this.gruppen.rad);
      const mq = rt.quader[1];
      amChassis(quader(...mq.ext), new V(...mq.center).multiplyScalar(MM), new THREE.Quaternion(), rt.masse - radMasse);
      const a = this.stats.antriebe.find((x) => x.id === p.id);
      this.raeder.push({ rt, lokal: pos.clone(), r, seite: a.seite, omega: a.omega, moment: a.moment, grip: a.grip, strom: a.strom, kontakt: false, dreh: 0 });
      return;
    }
    if (istArm(p)) return this.baueArm(rt, amChassis, quader);
    switch (p.form) {
      case 'lochplatte': case 'platte': case 'lochstreifen': amChassis(quader(d.laenge, d.dicke, d.breite)); break;
      case 'block': amChassis(quader(d.laenge, d.hoehe, d.breite)); break;
      case 'vierkantrohr': amChassis(quader(d.laenge, d.kante, d.kante)); break;
      case 'nutprofil': amChassis(quader(d.laenge, d.hoehe, 20)); break;
      case 'u_profil': mehrere([
        { c: [0, -d.hoehe / 2 + d.dicke / 2, 0], e: [d.laenge, d.dicke, d.breite] },
        { c: [0, 0, -d.breite / 2 + d.dicke / 2], e: [d.laenge, d.hoehe, d.dicke] },
        { c: [0, 0, d.breite / 2 - d.dicke / 2], e: [d.laenge, d.hoehe, d.dicke] }]); break;
      case 'winkel': mehrere([
        { c: [0, -d.schenkel / 2 + d.dicke / 2, 0], e: [d.laenge, d.dicke, d.schenkel] },
        { c: [0, 0, -d.schenkel / 2 + d.dicke / 2], e: [d.laenge, d.schenkel, d.dicke] }]); break;
      case 'rohr': amChassis(R.ColliderDesc.cylinder(d.laenge * MM / 2, d.durchmesser * MM / 2), pos, qp.clone().multiply(QZ90)); break;
      case 'abstandsbolzen': amChassis(R.ColliderDesc.cylinder(d.hoehe * MM / 2, d.durchmesser * MM / 2)); break;
      case 'keil': amChassis(huelle(keilPunkte(d.breite, d.hoehe, d.laenge)) || quader(d.breite, d.hoehe, d.laenge)); break;
      case 'kufe': amChassis(huelle(kufePunkte(d.breite, d.hoehe, d.laenge)) || quader(d.breite, d.hoehe, d.laenge)); break;
      case 'gabel': {
        const breite = (d.anzahl - 1) * d.abstand;
        mehrere(Array.from({ length: d.anzahl }, (_, i) => ({ c: [-breite / 2 + i * d.abstand, 0, 0], e: [d.breite, d.dicke, d.laenge] })), this.gruppen.zinke);
        break;
      }
      case 'rammbuegel': {
        const r = d.durchmesser;
        mehrere([
          { c: [0, 0, -d.tiefe / 2 + r / 2], e: [d.breite, r, r] },
          { c: [-d.breite / 2 + r / 2, 0, 0], e: [r, r, d.tiefe] },
          { c: [d.breite / 2 - r / 2, 0, 0], e: [r, r, d.tiefe] }]);
        break;
      }
      default: {
        // Rotor
        const { R: radius, t } = waffenGeometrie(p);
        const achsQuat = p.waffe?.achse === 'quer' ? QZ90.clone() : new THREE.Quaternion();
        amChassis(R.ColliderDesc.cylinder(t * MM / 2, radius * MM), pos, achsQuat);
        const w = this.stats.waffen.find((x) => x.id === p.id);
        if (w) {
          const Z = this.zonenInfo.profil;
          const W = {
            rt, ...w, omega: 0, abklingen: 0,
            achseLokal: (p.waffe?.achse === 'quer' ? new V(1, 0, 0) : new V(0, 1, 0)).multiplyScalar(w.drehsinn || 1),
            formQuat: achsQuat,
            // Trefferform etwas größer als der Rotor. Querliegende Rotoren (Vertikalspinner, Trommel) reichen 12 mm weiter: Sie
            // erwischen flache Gabelzinken und Keilkanten knapp unter sich, statt nur darüber hinwegzustreifen (2026-12-11)
            form: new R.Cylinder(t * MM / 2 + 0.002, radius * MM + (p.waffe?.achse === 'quer' ? 0.012 : 0.005)),
            profil: (w.heck ? Z.heck : Z.waffe) || WAFFEN_PROFIL[w.typ] || WAFFEN_PROFIL.vspinner,
            zone: w.heck ? 'heck' : 'waffe',
            mitteMm: p.pos.slice(), radiusMm: radius,
          };
          // Bauform: Schwungmasse und Motorkraft beim Hochdrehen (siehe WAFFEN_FORM_WIRKUNG)
          W.fw = formWirkung(w.typ, p.design);
          W.fwName = WAFFEN_FORMEN[w.typ]?.[p.design || 0];
          W.I *= W.fw.speicher;
          W.momentStall *= W.fw.anlauf;
          this.waffen.push(W);
          if (!w.heck) this.waffe = W;
        }
      }
    }
  }

  // Gelenkwaffe: Aktor-Gehäuse am Chassis, Arm als eigener Körper, verbunden über ein Drehgelenk (Querachse)
  baueArm(rt, amChassis, quader) {
    const { R, world } = this.arena;
    const p = rt.part;
    const aq = aktorQuader(p, this.kat);
    const armMasse = rt.info.masseMaterial / 1000;
    amChassis(quader(...aq.ext), new V(...aq.center).multiplyScalar(MM), new THREE.Quaternion(), rt.masse - armMasse);

    // Heckwaffe: in z gespiegelt – gleiche Gelenkachse, aber Ruhelage und Schlag mit umgekehrtem Vorzeichen
    const sgn = p.hinten ? -1 : 1;
    const werte = this.stats.arme?.find((a) => a.id === p.id)?.werte || this.stats.arm;
    const ruhe = sgn * armRuhe(p.form, p.dims) * DEG;
    const qArm = this.startQuat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(ACHSE_X, ruhe));
    const gelenkWelt = rt.centerLokal.clone().applyQuaternion(this.startQuat).add(this.startPos);
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(gelenkWelt.x, gelenkWelt.y, gelenkWelt.z).setRotation(qArm).setCcdEnabled(true).setAngularDamping(0.5));
    const geometrie = armGeometrie(p);
    const volGesamt = geometrie.reduce((a, t) => a + (t.vol || t.e[0] * t.e[1] * t.e[2]), 0);
    const formen = [];
    rt.armCollider = [];
    for (const t of geometrie) {
      const anteil = (t.vol || t.e[0] * t.e[1] * t.e[2]) / volGesamt;
      let desc, form, c, q = new THREE.Quaternion();
      if (t.punkte) {
        desc = R.ColliderDesc.convexHull(new Float32Array(t.punkte.flat().map((v) => v * MM)));
        c = new V(0, 0, 0);
      } else {
        desc = R.ColliderDesc.cuboid(...t.e.map((v) => v * MM / 2));
        c = new V(...t.c).multiplyScalar(MM);
        form = new R.Cuboid(...t.e.map((v) => v * MM / 2 + 0.003));
      }
      desc.setTranslation(c.x, c.y, c.z).setRotation(q).setMass(Math.max(armMasse * anteil, 0.001)).setFriction(0.4).setRestitution(0.05).setCollisionGroups(this.gruppen.arm);
      const col = world.createCollider(desc, body);
      rt.armCollider.push(col);
      this.arena.colliderInfo.set(col.handle, { bot: this, rt, body });
      if (form) formen.push({ form, c });
    }
    const gelenk = world.createImpulseJoint(R.JointData.revolute({ x: rt.centerLokal.x, y: rt.centerLokal.y, z: rt.centerLokal.z }, { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }), this.body, body, true);

    // Darstellung: Arm-Meshes vom Teil lösen und dem Arm-Körper folgen lassen
    const armObj = rt.obj.userData.arm;
    if (armObj) rt.obj.remove(armObj);
    const armGruppe = new THREE.Group();
    const armFormen = buildArmMeshes(p);
    if (p.hinten) armFormen.rotation.y = Math.PI;
    armGruppe.add(armFormen);
    this.arena.szene.add(armGruppe);

    const def = ARME[p.form];
    const a = werte?.antrieb;
    // Crusher: Die Backe sitzt auf festen Anschlägen – ganz offen bis ganz zu, mehr nicht. Ohne sie ließ sie sich
    // vom Gegner nach hinten überbiegen oder sogar ganz herumdrehen.
    if (p.form === 'klemme') {
      const schlagW = sgn * def.schlag(p.dims) * DEG;
      gelenk.setLimits(Math.min(ruhe, schlagW) - 0.06, Math.max(ruhe, schlagW) + 0.06);
    }
    const A = {
      rt, body, gelenk, formen, gruppe: armGruppe, def, werte, sgn, heck: !!p.hinten,
      ruhe, schlag: sgn * def.schlag(p.dims) * DEG,
      winkel: ruhe, aktiv: false, aktivBis: 0, abkuehlen: 0, vorher: false, abklingen: 0, quetschTakt: 0,
      // Crusher: Backe fährt langsam zu, und der Druck baut sich auf, solange man festhält
      crusher: p.form === 'klemme' && p.waffe?.modus === 'quetschen', druckZeit: 0,
      pneumatik: a?.kat === 'pneumatik',
      gas: Infinity,   // der Gasvorrat ist nicht mehr begrenzt – stattdessen lädt der Flipper zwischen den Würfen auf
      ladeZeit: 0, kraftMal: 1, laedt: false,
      dauer: werte ? Math.min(0.6, werte.zeit * 1.6 + 0.08) : 0.3,
      I: Math.max(werte?.I || 1e-4, 1e-5),
      profil: (p.hinten ? this.zonenInfo.profil.heck : this.zonenInfo.profil.waffe) || WAFFEN_PROFIL[ARM_TYP[p.form]] || WAFFEN_PROFIL.keine,
      zone: p.hinten ? 'heck' : 'waffe',
      fw: formWirkung(ARM_TYP[p.form], p.design),
    };
    this.arme.push(A);
    if (!this.arm || (this.arm.heck && !A.heck)) this.arm = A;
  }

  massePunkte() {
    let m = 0;
    const c = new V();
    for (const rt of this.teile) {
      if (!rt.alive) continue;
      m += rt.masse;
      c.addScaledVector(rt.centerLokal, rt.masse);
    }
    this.masse = Math.max(m, 0.05);
    this.comLokal = m > 0 ? c.divideScalar(m) : c;
  }

  teileVon(art) { return this.teile.filter((t) => t.art === art); }
  lebt(id) { return this.teile.some((t) => t.part.id === id && t.alive); }

  brennt() { return this.arena.zeit < this.brandBis && this.zonen.akku.hp > 0; }

  steuerbar() {
    if (this.arena.zeit < this.aussetzerBis) return false;
    return this.akkuJ > 0 && this.teileVon('akku').some((t) => t.alive) && this.teileVon('empfaenger').some((t) => t.alive) && this.teileVon('schalter').some((t) => t.alive);
  }

  fahrtReglerOk() { return this.stats.fahrtReglerIds.some((id) => this.lebt(id)); }

  waffeBereit() { return !!this.waffe && this.rotorBereit(this.waffe); }

  rotorBereit(W) {
    return W.rt.alive && this.lebt(W.motorId) && (!W.reglerId || this.lebt(W.reglerId)) && this.zonen[W.zone].hp > 0 && this.arena.zeit >= this.blockiertBis[W.zone];
  }

  // Lade-Werte des Flippers je Stufe: höhere Stufen speichern mehr Energie und laden schneller
  flipperWerte(A) {
    const T = balance.teile, i = clamp(A.profil?.stufe || 1, 1, 5) - 1;
    const je = (w) => (Array.isArray(w) ? w[Math.min(i, w.length - 1)] : w);
    return { min: T.flipperMin, max: je(T.flipperMax), zeit: Math.max(0.2, je(T.flipperLadezeit) * (A.fw?.laden ?? 1)) };
  }

  // Wurfkraft des Flippers aus seiner Ladung: kurz angetippt schwach, Leertaste gehalten ein Vielfaches
  flipperKraft(A) {
    const W = this.flipperWerte(A);
    return W.min + (W.max - W.min) * Math.min(1, A.ladeZeit / W.zeit) ** 0.8;
  }

  // Anteil der vollen Ladung (0 … 1)
  flipperLadung(A) { return Math.min(1, A.ladeZeit / this.flipperWerte(A).zeit); }

  // Der Wurf selbst: Wer beim Auslösen auf dem Flipper steht, fliegt – so hoch, wie die Ladung es hergibt
  flipperWurf(A) {
    const T = balance.teile, t = this.arena.zeit;
    // Hat ein Keil oder eine Gabel die Schaufel unterfahren, hängt der Flipper in der Luft und wirft ins Leere
    if (t < (this.haltlosBis ?? -9)) return;
    const stufe = clamp(A.profil?.stufe || 1, 1, 5);
    // Steckt der Flipper in der Backe eines Crushers, drückt die Platte die Backe auf – je voller geladen, desto sicherer.
    // Gelingt es, ist er frei, und der Crusher kippt auf der Front nach hinten (der normale Wurf kommt dann obendrauf).
    for (const c of [...this.arena.bots, ...(this.arena.hausbots || [])]) {
      const X = c !== this && c.arme?.find((x) => x.griff === this);
      if (!X || Math.random() > T.flipperHebel * (0.4 + 0.6 * A.kraftMal)) continue;
      X.griff = null;
      X.griffPause = t + T.crusherPause;
      c.haltlosBis = Math.max(c.haltlosBis ?? 0, t + 0.5);
      const cp = c.pose(), vorn = new V(0, 0, -1).applyQuaternion(cp.quat);
      c.body.applyImpulseAtPoint({ x: 0, y: c.masse * 1.4 * A.kraftMal, z: 0 }, cp.pos.clone().addScaledVector(vorn, c.zonenInfo.L * MM * 0.4), true);
      if (c.zonen?.[X.zone]) c.schaden(c.weltPunkt(c.zonen[X.zone].mitte), 3 + 5 * A.kraftMal, new V(0, 1, 0), this, 10, { art: 'wurf', zone: X.zone });
      this.arena.comic?.(cp.pos, 'AUFGEHEBELT!', 1, true);
      this.arena.meldung(`${this.name} hebelt die Backe von ${c.name} auf`, this.team);
    }
    const { quat } = this.pose();
    const vor = new V(0, 0, -A.sgn).applyQuaternion(quat).setY(0).normalize();
    const quer = new V(1, 0, 0).applyQuaternion(quat);
    for (const b of [...this.arena.bots, ...(this.arena.hausbots || [])]) {
      if (b === this || b.alive === false || b.teamNr === this.teamNr || !this.inArmZone(b, 0.02, A)) continue;
      const leicht = clamp(1.5 / Math.max(b.masse, 0.3), 0.55, 1.3);
      const hoehe = T.flipperHoehe[stufe - 1] * A.fw.hoehe * A.kraftMal ** 1.3 * leicht * (b.wk?.hub ?? 1) * Math.max(0.3, this.leistungsFaktor(A.zone)); // flache Chassis heben schlechter ab
      const v = Math.sqrt(2 * 9.81 * hoehe), lv = b.body.linvel();
      const weit = (0.5 + 0.5 * A.kraftMal) * A.fw.weite;
      b.body.setLinvel({ x: lv.x + vor.x * weit, y: Math.max(lv.y, 0) + v, z: lv.z + vor.z * weit }, true);
      const dreh = -A.sgn * (3 + 3 * A.kraftMal);
      b.body.setAngvel({ x: quer.x * dreh, y: (Math.random() - 0.5) * 2, z: quer.z * dreh }, true);
      b.geworfenVon = { bot: this, t };
      b.wurfHalt = { v, bis: t + 0.07 };
      b.fallV = 0;
      this.statistik.wuerfe = (this.statistik.wuerfe || 0) + 1;
      if (hoehe >= 0.8) this.arena.meldung(`${this.name} wirft ${b.name} ${hoehe.toFixed(2).replace('.', ',')} m hoch`, this.team);
      if (hoehe >= 0.6) kommentar.melde('wurf', { a: this, z: b, h: hoehe.toFixed(2).replace('.', ',') });
      this.arena.comic?.(b.pose().pos, hoehe >= 1.5 ? 'WUSCH!' : 'FLUPP!', 0.7 + Math.min(0.8, hoehe * 0.4), true);
    }
  }

  armBereit(a = this.arm) {
    if (!a || !a.rt.alive || !a.werte || this.zonen[a.zone].hp <= 0 || this.arena.zeit < this.blockiertBis[a.zone]) return false;
    if (this.stats.armReglerId && !this.lebt(this.stats.armReglerId)) return false;
    if (a.pneumatik && (a.gas <= 0 || !this.teileVon('gastank').some((t) => t.alive))) return false;
    return true;
  }

  kannFahren() {
    return this.steuerbar() && this.fahrtReglerOk() && this.raeder.some((r) => r.rt.alive && r.kontakt);
  }

  // Warum kann der Bot (nicht) fahren? Gibt null zurück, wenn alles in Ordnung ist.
  fahrDiagnose() {
    const weg = (art) => this.teileVon(art).filter((t) => !t.alive).map((t) => t.part.id);
    if (this.zonen.akku.hp <= 0) return { code: 'akku', teile: weg('akku') };
    if (this.zonen.steuerung.hp <= 0) return { code: 'steuerung', teile: weg('empfaenger') };
    if (!this.teileVon('akku').some((t) => t.alive)) return { code: 'akku', teile: weg('akku') };
    if (this.akkuJ <= 0) return { code: 'akku-leer', teile: [] };
    if (!this.teileVon('empfaenger').some((t) => t.alive)) return { code: 'empfaenger', teile: weg('empfaenger') };
    if (!this.teileVon('schalter').some((t) => t.alive)) return { code: 'schalter', teile: weg('schalter') };
    if (!this.fahrtReglerOk()) return { code: 'regler', teile: this.stats.fahrtReglerIds };
    const raeder = this.raeder.filter((r) => r.rt.alive);
    if (!raeder.length) return { code: 'raeder', teile: this.raeder.map((r) => r.rt.part.id) };
    if (raeder.some((r) => r.kontakt)) return null;
    const oben = new V(0, 1, 0).applyQuaternion(this.pose().quat);
    if (oben.y < -0.3 && !this.stats.invertierbar) return { code: 'kopfueber', teile: [] };
    if (Math.abs(oben.y) < 0.6) return { code: 'seitlich', teile: [] };
    return { code: 'aufgesessen', teile: [] };
  }

  // Einmal pro Frame: Zustandswechsel für die Schadensanalyse protokollieren
  zustandPruefen(gegner) {
    const t = this.arena.zeit;
    const oben = new V(0, 1, 0).applyQuaternion(this.pose().quat);
    const kopfueber = oben.y < -0.3;
    if (kopfueber !== this.zustand.kopfueber) {
      this.zustand.kopfueber = kopfueber;
      if (kopfueber) {
        // Nach Treffern fliegt ein Beetle oft eine Weile, daher großzügiges Zeitfenster
        const tr = this.letzterTrefferEin && t - this.letzterTrefferEin.t < 2 ? this.letzterTrefferEin : null;
        const eigen = !tr && this.letzterTrefferAus && t - this.letzterTrefferAus.t < 1.5 ? this.letzterTrefferAus : null;
        const nah = this.pose().pos.distanceTo(gegner.pose().pos) < 0.5;
        const geflippt = !tr && gegner.arm?.aktiv && nah;
        this.ereignisse.push({ t, typ: 'umgekippt', treffer: tr, rueckstoss: eigen, geflippt: geflippt ? gegner.arm.rt.info.name : null, durchKontakt: !tr && !eigen && !geflippt && nah, von: gegner.name });
      } else {
        this.ereignisse.push({ t, typ: 'aufgerichtet' });
      }
    }
    const links = this.raeder.some((r) => r.rt.alive && r.seite < 0);
    const rechts = this.raeder.some((r) => r.rt.alive && r.seite > 0);
    if (!this.zustand.einseitig && links !== rechts) {
      this.zustand.einseitig = true;
      this.ereignisse.push({ t, typ: 'einseitig', seite: links ? 'rechts' : 'links' });
    }
    // Kurzes Abheben nach Treffern zählt nicht: Lage-Diagnosen erst nach 0,6 s übernehmen
    const d = this.fahrDiagnose();
    const code = d?.code || null;
    const aktuell = this.zustand.diagnose?.code || null;
    if (code === aktuell) {
      this.zustand.kandidat = null;
      return;
    }
    if (this.zustand.kandidat?.code !== code) this.zustand.kandidat = { code, seit: t };
    const lage = code === null || ['kopfueber', 'seitlich', 'aufgesessen'].includes(code);
    if (lage && t - this.zustand.kandidat.seit < 0.6) return;
    if (d) {
      this.ereignisse.push({ t, typ: 'stillstand', ...d });
      this.arena.meldung(`${this.name} fährt nicht mehr: ${URSACHEN[d.code].titel}`, this.team);
    } else {
      this.ereignisse.push({ t, typ: 'fahrbereit' });
    }
    this.zustand.diagnose = d;
    this.zustand.kandidat = null;
  }

  integritaet() {
    let hp = 0, max = 0;
    for (const z of Object.values(this.zonen)) { hp += Math.max(0, z.hp); max += z.max; }
    return max > 0 ? hp / max : 0;
  }

  zonenAnteil(id) { const z = this.zonen[id]; return z ? Math.max(0, z.hp) / z.max : 1; }
  // Beschädigte Sektionen bringen weniger Leistung: 100 % heil = 1, kaputt = 0,35
  leistungsFaktor(id) { return this.zonen[id].hp <= 0 ? (this.wk.allrad && (id === 'links' || id === 'rechts') ? balance.teile.notlauf : 0) : (0.35 + 0.65 * this.zonenAnteil(id)) * (this.zonen[id].verbogen ? 0.5 : 1); }

  // Was gerade mit dem Bot nicht stimmt – fürs HUD
  statusTexte() {
    const t = this.arena.zeit, s = [];
    if (this.brennt()) s.push('Akku brennt');
    if (t < this.aussetzerBis) s.push('Steuerung setzt aus');
    else if (this.saft < 0.8) s.push('Akku überlastet');
    if (t < this.blockiertBis.waffe || t < this.blockiertBis.heck) s.push('Waffe blockiert');
    if (t < this.lenkAusBis) s.push('Lenkung weg');
    if (t < this.haltlosBis) s.push('Unterfahren');
    // Sprint-Vorrat in Zehnerschritten – so sieht man, wann er wieder voll ist
    const vorrat = Math.round((this.sprintAnteil ?? 1) * 10) * 10;
    if (this.sprintet) s.push(`Sprint ${vorrat} %`);
    else if (this.schleicht) s.push('Schleicht');
    if (!this.sprintet && this.wk.sprint && vorrat < 100) s.push(`Sprint lädt ${vorrat} %`);
    if (t > this.wk.akkuDauer) s.push('Akku lässt nach');
    for (const id of ['links', 'rechts']) if (this.zonen[id].verbogen && this.zonen[id].hp > 0) s.push(`Rad ${id} verbogen`);
    for (const z of Object.values(this.zonen)) if (z.lose && z.hp > 0) s.push(`${ZONEN[z.id].name} lose`);
    return s;
  }

  // Bots anderer Teams – wer im Mehrspieler schon ausgeschieden ist, nur, wenn sonst keiner mehr da ist
  feinde() {
    const alle = (this.arena.bots || []).filter((b) => b !== this && b.teamNr !== this.teamNr);
    const drin = alle.filter((b) => !b.raus);
    return drin.length ? drin : alle;
  }

  pose() {
    const t = this.body.translation(), r = this.body.rotation();
    return { pos: new V(t.x, t.y, t.z), quat: new THREE.Quaternion(r.x, r.y, r.z, r.w) };
  }

  waffenEnergie() { return this.waffe ? 0.5 * this.waffe.I * this.waffe.omega ** 2 : 0; }

  // Steht der Gegner im Wirkbereich der Gelenkwaffe (vor dem Gelenk, innerhalb der Reichweite)?
  inArmZone(gegner, zugabe = 0, A = this.arm) {
    if (!A?.rt.alive || !A.werte) return false;
    const { pos, quat } = this.pose();
    const lokal = gegner.pose().pos.sub(pos).applyQuaternion(quat.clone().invert()).sub(A.rt.centerLokal);
    zugabe += A.fw?.zone || 0; // Bauform: Gabel, Doppeldorn & Co. fangen sicherer
    const reichweite = A.werte.reichweite * MM + 0.07 + zugabe;
    const breite = (A.rt.part.dims.breite || 80) * MM / 2 + 0.06 + zugabe;
    const z = lokal.z * A.sgn; // am Heck liegt der Wirkbereich hinter dem Bot
    return z < 0.03 && z > -reichweite && Math.abs(lokal.x) < breite && Math.abs(lokal.y) < 0.15;
  }

  // Weltposition eines Teils (Arme folgen ihrem eigenen Körper)
  teilWelt(rt) {
    const armVon = rt.art === 'arm' ? this.arme.find((a) => a.rt === rt && a.body) : null;
    if (armVon) {
      const t = armVon.body.translation(), r = armVon.body.rotation();
      const mitte = new V(0, 0, -armVon.sgn * (rt.part.dims.laenge || 80) / 2 * MM).applyQuaternion(new THREE.Quaternion(r.x, r.y, r.z, r.w));
      return new V(t.x, t.y, t.z).add(mitte);
    }
    return this.weltPunkt(rt.centerLokal);
  }

  // ---------- Physik-Teilschritt ----------
  schritt(dt) {
    const { R, world } = this.arena;
    // Frisch geworfen: Die Steiggeschwindigkeit hält ein paar Hundertstel, bis der Bot vom Flipper frei ist –
    // sonst bremst ihn der hochschnellende Arm oder das eigene Chassis gleich wieder aus
    if (this.wurfHalt) {
      if (this.arena.zeit > this.wurfHalt.bis) this.wurfHalt = null;
      else { const v = this.body.linvel(); if (v.y < this.wurfHalt.v) this.body.setLinvel({ x: v.x, y: this.wurfHalt.v, z: v.z }, true); }
    }
    // Flughöhe: Treffer werfen einen Bot höchstens so hoch wie früher die niedrige Hallendecke (rund 1,1 m). Nur wer vom
    // Flipper geworfen wurde, darf höher – für diese Würfe ist die Halle 3,4 m hoch. Die Steiggeschwindigkeit wird so gekappt,
    // dass der Bogen genau auf dieser Höhe endet; die Wucht zur Seite bleibt, wie sie ist.
    if (!(this.geworfenVon && this.arena.zeit - this.geworfenVon.t < 3) && !this.arena.finisher?.laeuft) {
      const v = this.body.linvel();
      const vMax = Math.sqrt(2 * G * Math.max(0, balance.teile.flugHoehe - this.body.translation().y));
      if (v.y > vMax) this.body.setLinvel({ x: v.x, y: vMax, z: v.z }, true);
    }
    const { pos, quat } = this.pose();
    const lv = this.body.linvel(), av = this.body.angvel();
    const v = new V(lv.x, lv.y, lv.z), w = new V(av.x, av.y, av.z);
    const oben = new V(0, 1, 0).applyQuaternion(quat);
    const vorne = new V(0, 0, -1).applyQuaternion(quat);
    const kopfueber = oben.y < 0;
    const com = this.comLokal.clone().applyQuaternion(quat).add(pos);
    const steuerbar = this.steuerbar();
    // Steuerung: einfache Funken reagieren träge, gute fast sofort
    const E = this.elektrik;
    const traege = [0, 0.14, 0.05, 0.01, 0.008, 0.006][E.steuerung];
    this.gasF += ((steuerbar ? this.steuer.gas : 0) - this.gasF) * Math.min(1, dt / traege);
    const lenkWeg = this.arena.zeit < this.lenkAusBis;
    this.lenkF += ((steuerbar && !lenkWeg ? this.steuer.lenk : 0) - this.lenkF) * Math.min(1, dt / traege);
    // Sprint und Schleichen: Sprint ist schnell, aber nur so lange, wie der Vorrat reicht (je nach Akku). Schleichen ist
    // langsam und genau, mit voller Schubkraft – für Säge, Flipper, Axt und Crusher, die nah am Gegner bleiben wollen.
    const TB = balance.teile;
    const sprintKap = TB.sprintDauer[this.wk.sprint || 0] || 0;
    if (this.sprintVorrat == null) this.sprintVorrat = sprintKap;
    this.schleicht = !!this.steuer.schleich && steuerbar;
    const sprintWill = !!this.steuer.sprint && steuerbar && !this.schleicht && sprintKap > 0;
    const sprintet = sprintWill && this.sprintVorrat > 0 && (this.sprintet || this.sprintVorrat >= sprintKap * TB.sprintMin);
    if (sprintet && !this.sprintet && this.sprintVorrat >= sprintKap * 0.95) kommentar.melde('boost', { a: this });
    this.sprintet = sprintet;
    this.sprintVorrat = sprintet ? Math.max(0, this.sprintVorrat - dt)
      : Math.min(sprintKap, this.sprintVorrat + dt * sprintKap / (TB.sprintLaden[this.wk.sprint || 0] || 8));
    this.sprintAnteil = sprintKap ? this.sprintVorrat / sprintKap : 0;
    // Tempo: Material, Magnete, Sprint, Schleichen; Leistung: kleiner Akku lässt mit der Zeit nach
    const tempoMal = this.wk.tempo * (sprintet ? TB.sprintTempo : this.schleicht ? TB.schleichTempo : 1);
    const schwund = this.arena.zeit > this.wk.akkuDauer ? TB.akkuSchwund : 1;
    const haltlos = this.arena.zeit < this.haltlosBis;
    const gas = this.gasF;
    let lenk = this.lenkF;
    // Eine laufende Waffe zieht den Bot aus der Spur – einfache Steuerungen gleichen das nicht aus, je größer die Waffe, desto schlimmer
    const rotor = this.waffen.find((W) => W.rt.alive && W.omega > 0.3 * W.omegaFrei);
    if (rotor && steuerbar && (E.steuerung < 3 || this.wk.hspinner)) {
      this.drift = clamp((this.drift || 0) * 0.995 + (Math.random() - 0.5) * dt * 9, -1, 1);
      const stufe = Math.min(this.zonenInfo.profil.waffe?.stufe || 1, 3);
      // Der Horizontalspinner ist ein Kreisel auf Rädern: Er zieht deutlich stärker aus der Spur, selbst mit Kreisel-Regler
      lenk = clamp(lenk + this.drift * [0, 0.2, 0.07, 0.03, 0.02, 0.012][E.steuerung] * (this.wk.hspinner ? TB.hspinnerDrift : 1) * (rotor.omega / rotor.omegaFrei) * (0.6 + 0.4 * stufe), -1, 1);
    }
    // Angeschlagene Steuerung: die Lenkung zuckt
    const st = this.zonenAnteil('steuerung');
    if (st < 0.5 && steuerbar) {
      this.zucken = (this.zucken || 0) + (Math.random() - 0.5) * dt * 30;
      this.zucken *= 0.97;
      lenk = clamp(lenk + this.zucken * (0.5 - st) * 2, -1, 1);
    }
    if (kopfueber) lenk = -lenk; // automatische Invertierung wie bei echten Bots
    // Übersetzung: Tempo geradeaus und Drehtempo sind getrennt ausgelegt
    const fw = this.fahrwerk;
    // Das allgemeine Tempo bremst auch das Drehen: der Lenkanteil wird mit verkleinert
    const dreh = lenk * 0.8 * fw.wende * this.wk.wende * this.wk.lenkTempo * balance.global.tempo ** 2;
    const uL = clamp(gas * fw.tempo + dreh, -1.6, 1.6);
    const uR = clamp(gas * fw.tempo - dreh, -1.6, 1.6);
    const fahrOk = steuerbar && this.fahrtReglerOk();
    const aktiv = this.raeder.filter((r) => r.rt.alive);
    const n = Math.max(aktiv.length, 1);
    const m = this.masse + this.arme.reduce((a, x) => a + (x.rt.alive ? x.rt.info.masseMaterial / 1000 : 0), 0);
    const k = (m * G / n) / 0.003;
    const c = 2 * 0.8 * Math.sqrt(k * m / n);
    let leistung = 0;
    if (this.schleudern > 0) this.schleudern -= dt;
    // Akkubrand frisst sich weiter, bis er ausgeht (allein kein K.o.)
    if (this.brennt()) {
      const zk = this.zonen.akku;
      if (zk.hp > zk.max * 0.12) { zk.hp -= 1.1 * dt; zk.schaden += 1.1 * dt; }
    }

    // Beim Lenken radieren vier Räder gegeneinander – ein Teil der Querhaftung wird aufgegeben, sonst dreht ein schwerer Allrad nicht
    const quer0 = this.wk.allrad && Math.abs(lenk) > 0.03 ? TB.allradQuer : 1;
    for (const rad of aktiv) {
      const u = rad.seite < 0 ? uL : uR;
      const mitte = rad.lokal.clone().applyQuaternion(quat).add(pos);
      const aufRuecken = kopfueber && this.stats.invertierbar;
      const dir = aufRuecken ? oben.clone() : oben.clone().negate();
      // Auf dem Rücken reicht das Rad um den Überstand von Waffe oder Radschutz weiter – sonst läge der Bot auf der Waffe
      const reich = rad.r + (aufRuecken ? (this.stats.invertUeberstand || 0) * MM : 0);
      const hit = world.castRay(new R.Ray(mitte, dir), reich + 0.006, true, undefined, RAY_GRUPPEN, undefined, this.body);
      const anderer = hit?.collider.parent();
      if (!hit || anderer?.handle === this.body.handle || this.arme.some((x) => x.body && anderer?.handle === x.body.handle)) {
        rad.kontakt = false;
        if (fahrOk) rad.dreh += u * rad.omega * dt;
        continue;
      }
      const toi = hit.toi ?? hit.timeOfImpact;
      const punkt = mitte.clone().addScaledVector(dir, toi);
      const pv = v.clone().add(w.clone().cross(punkt.clone().sub(com)));
      const normal = dir.clone().negate();
      let Fs = k * ((reich + 0.002) - toi) + c * pv.dot(dir);
      if (Fs < 0) Fs = 0;
      const f = vorne.clone().addScaledVector(normal, -vorne.dot(normal)).normalize();
      const quer = new V().crossVectors(normal, f).normalize();
      const vL = pv.dot(f), vQ = pv.dot(quer);
      const Fmax = rad.moment / rad.r * fw.kraft * this.wk.grip * schwund * (tempoMal > this.wk.tempo ? 1.3 : 1) * this.saft * this.leistungsFaktor(rad.seite < 0 ? 'links' : 'rechts') * (0.6 + 0.4 * this.leistungsFaktor('akku'));
      const vmax = rad.omega * rad.r * balance.global.tempo * tempoMal;
      // Gleichstrommotor: Kraft fällt linear mit der Drehzahl, Spannung ~ Steuerbefehl
      const Fm = fahrOk ? clamp(Fmax * (u - vL / vmax), -Fmax, Fmax) : -Fmax * 0.3 * clamp(vL / vmax, -1, 1);
      // Nach einem Stoß rutschen die Räder kurz durch – sonst bremst der Antrieb jedes Abprallen sofort weg
      const T = rad.grip * this.wk.grip * Fs * (this.schleudern > 0 ? 0.12 : 1) * (haltlos ? 0.25 : 1);
      const Fl = clamp(Fm, -T, T);
      const Jq = clamp(-vQ * (m / n) * 0.5, -T * dt * quer0, T * dt * quer0);
      const J = f.multiplyScalar(Fl * dt).addScaledVector(quer, Jq).addScaledVector(normal, Fs * dt);
      this.body.applyImpulseAtPoint(J, punkt, true);
      if (anderer && anderer.isDynamic()) anderer.applyImpulseAtPoint(J.clone().negate(), punkt, true);
      rad.kontakt = true;
      rad.dreh += (vL / rad.r) * dt;
      if (fahrOk) leistung += Math.abs(u) * rad.strom * this.stats.spannung * 0.5 + Math.abs(Fl * vL);
    }
    // Lenkhilfe: Die Räder allein drehen den Bot nur so schnell, wie die Reifen greifen. Damit die Übersetzung
    // das Drehtempo wirklich bestimmt, wird die Drehrate auf einen Sollwert nachgeführt.
    const amBoden = aktiv.filter((r) => r.kontakt);
    // Untermotorisierte, schwere Bots drehen zäh; die Steuerung bestimmt, wie straff die Drehrate geregelt wird
    const kraftProKg = aktiv.reduce((a, r) => a + r.moment / r.r, 0) * fw.kraft / m;
    const zug = clamp(kraftProKg / 25, 0.5, 1.15) * (0.55 + 0.45 * this.saft);
    const straff = [0, 6, 9, 12, 16, 20][E.steuerung];
    // Kopflast: Eine schwere Frontwaffe ohne Keil oder Gabel drückt beim Lenken und Gasgeben die Nase in den Boden
    if (E.kopflast && amBoden.length && fahrOk) {
      const quer = new V(1, 0, 0).applyQuaternion(quat);
      const nick = E.kopflast * (Math.abs(lenk) * 0.7 + Math.abs(gas) * 0.25) * m * 0.0032 * 55 * (kopfueber ? -1 : 1);
      this.body.applyTorqueImpulse(quer.multiplyScalar(-nick * dt), true);
    }
    // Kreisel-Regler hält die Spur, wenn nicht gelenkt wird: gleicht Waffenkräfte und Treffer aus
    if (fahrOk && amBoden.length && Math.abs(lenk) <= 0.03 && E.steuerung > 1 && !(this.schleudern > 0)) {
      const traegheit = m * ((this.zonenInfo.L * MM) ** 2 + (this.zonenInfo.B * MM) ** 2) / 12;
      this.body.applyTorqueImpulse({ x: 0, y: clamp(-w.y * [0, 0, 3, 9, 11, 13][E.steuerung], -30, 30) * traegheit * dt, z: 0 }, true);
    }
    if (fahrOk && amBoden.length && Math.abs(lenk) > 0.03 && !(this.schleudern > 0)) {
      const r0 = amBoden[0];
      const seiten = Math.min(this.leistungsFaktor('links'), this.leistungsFaktor('rechts')) * 0.5 + 0.5 * Math.max(this.leistungsFaktor('links'), this.leistungsFaktor('rechts'));
      const basis = clamp(r0.omega * r0.r * 0.8 / (this.zonenInfo.B * MM / 2) * 0.5, 4.5, 8) * balance.global.tempo;
      // lenk > 0 heißt von oben gesehen im Uhrzeigersinn (kopfüber wurde lenk oben schon umgedreht)
      const soll = -lenk * basis * fw.wende * this.wk.wende * this.wk.lenkTempo * seiten * zug * (this.schleicht ? TB.schleichLenk : 1) * (kopfueber ? -1 : 1);
      const ist = w.y;
      const traegheit = m * ((this.zonenInfo.L * MM) ** 2 + (this.zonenInfo.B * MM) ** 2) / 12;
      const grenze = 40 * this.wk.lenkKraft;
      const moment = clamp((soll - ist) * straff, -grenze, grenze) * traegheit;
      this.body.applyTorqueImpulse({ x: 0, y: moment * dt, z: 0 }, true);
    }

    for (const W of this.waffen) {
      if (!W.rt.alive) continue;
      // Nach einem harten Treffer greift der Motor kurz nicht (Riemen rutscht, Regler fängt sich), dann läuft er neu hoch
      const an = steuerbar && this.steuer.waffe && this.rotorBereit(W) && this.arena.zeit >= (W.stockenBis || 0);
      const kraft = this.saft * schwund * this.leistungsFaktor(W.zone) * (0.6 + 0.4 * this.leistungsFaktor('akku')) * this.hochlaufFaktor(W);
      // rpmAnlauf: Rotoren (nicht die Säge) brauchen länger, bis sie oben sind
      const tau = an ? W.momentStall * kraft * Math.max(0, 1 - W.omega / W.omegaFrei) * (W.typ === 'saege' ? 1 : TB.rpmAnlauf) : -W.I * W.omega * 0.12 - 0.0004;
      W.omega = Math.max(0, W.omega + tau / W.I * dt);
      const achse = W.achseLokal.clone().applyQuaternion(quat);
      if (an) {
        leistung += tau * W.omega / 0.85 + 2;
        this.body.applyTorqueImpulse(achse.clone().multiplyScalar(-tau * dt), true);
      }
      // Kreiseleffekt: der Rotor wehrt sich gegen Drehung des Bots
      const L = achse.multiplyScalar(W.I * W.omega);
      const tg = w.clone().cross(L).negate();
      if (tg.length() > 3) tg.setLength(3);
      this.body.applyTorqueImpulse(tg.multiplyScalar(dt), true);
      W.abklingen -= dt;
    }

    // Breites Chassis: Kipp- und Rollbewegungen werden gedämpft – es fällt kaum um
    if (this.wk.kippen < 1 && oben.y > 0.2) {
      const f = 1 - (1 - this.wk.kippen) * 8 * dt;
      const a = this.body.angvel();
      this.body.setAngvel({ x: a.x * f, y: a.y, z: a.z * f }, true);
    }
    for (const A of this.arme) if (A.rt.alive && A.body) leistung += this.armSchritt(A, dt, quat, w, steuerbar);
    this.aufrichtenSchritt(dt, oben, vorne, steuerbar);
    this.akkuJ = Math.max(0, this.akkuJ - leistung * dt);
    // Stromgrenze: Verlangt der Bot mehr, als der Akku liefert, bekommen Antrieb und Waffe nur einen Teil.
    // Bricht die Spannung stark ein, setzt die Steuerung kurz aus.
    const verlangt = leistung / Math.max(this.saft, 0.3);
    this.bedarf += (verlangt - this.bedarf) * Math.min(1, dt / 0.12);
    const grenze = E.watt * (0.5 + 0.5 * this.zonenAnteil('akku'));
    this.saft = clamp(grenze / Math.max(this.bedarf, 1), 0.35, 1);
    this.statistik.einbruchZeit = (this.statistik.einbruchZeit || 0) + (this.saft < 0.85 ? dt : 0);
    if (this.saft < 0.72 && steuerbar) {
      this.einbruch += dt;
      if (this.einbruch > 0.45 && this.arena.zeit - (this.letzterEinbruch ?? -9) > 2.2) {
        this.letzterEinbruch = this.arena.zeit;
        this.einbruch = 0;
        this.aussetzerBis = this.arena.zeit + 0.4;
        this.statistik.einbrueche = (this.statistik.einbrueche || 0) + 1;
        this.arena.meldung(`${this.name}: Spannung bricht ein!`, this.team);
      }
    } else this.einbruch = Math.max(0, this.einbruch - dt);
  }

  // Aufrichter: liegt der Bot auf Rücken oder Seite, stößt er sich ab und rollt zurück auf die Räder.
  // Bewusst vereinfacht – Hochsprung plus Drehung, die Stufe bestimmt die Kraft.
  // Aufrichter in vier Stufen: je höher, desto schneller reagiert er und desto seltener geht ein Versuch schief.
  // Gelingt der Versuch, wird der Bot im Sprung gezielt auf die Räder gedreht; misslingt er, zuckt er nur und fällt zurück.
  aufrichtenSchritt(dt, oben, vorne, steuerbar) {
    const A = this.aufrichter;
    if (!A.stufe) return;
    const P = AUFRICHTER[Math.min(A.stufe, 4)];
    const t = this.arena.zeit;
    A.abkuehlen -= dt;
    if (A.dreh) {
      // Laufendes Aufrichten: Drehrate halten, bis der Bot herum ist
      A.dreh.rest -= dt;
      const lv = this.body.linvel();
      if (A.dreh.rest > 0 && oben.y < 0.93) this.body.setAngvel(A.dreh.achse.clone().multiplyScalar(A.dreh.rate), true);
      else { const av = this.body.angvel(); this.body.setAngvel({ x: av.x * 0.25, y: av.y * 0.25, z: av.z * 0.25 }, true); this.body.setLinvel({ x: lv.x * 0.6, y: lv.y, z: lv.z * 0.6 }, true); A.dreh = null; }
      return;
    }
    const liegt = oben.y < 0.35 && !this.raeder.some((r) => r.rt.alive && r.kontakt);
    if (!liegt) { A.liegtSeit = null; A.versuche = 0; return; }
    A.liegtSeit ??= t;
    const will = this.steuer.aufrichten || (this.autoAufrichten && t - A.liegtSeit > P.warten);
    if (!will || A.abkuehlen > 0 || !steuerbar) return;
    if (A.durchWaffe && !this.armBereit()) return;
    // Drehachse so wählen, dass die Oberseite Richtung Himmel kippt; exakt kopfüber: um die Längsachse rollen
    const achse = new V().crossVectors(oben, new V(0, 1, 0));
    if (achse.lengthSq() < 1e-3) achse.copy(vorne);
    achse.normalize();
    const lv = this.body.linvel();
    A.abkuehlen = A.stufe === 1 ? balance.teile.aufrichterPause1 : P.pause;
    if (A.durchWaffe && this.arm) {
      this.arm.aktivBis = t + this.arm.dauer;
      if (this.arm.pneumatik) { this.arm.kraftMal = this.flipperKraft(this.arm); this.arm.ladeZeit = 0; this.arm.abkuehlen = Math.max(this.arm.abkuehlen, this.arm.dauer + balance.teile.flipperPause); }
    }
    // Jeder weitere Versuch klappt eher als der davor
    const fehl = P.fehl * 0.6 ** (A.versuche || 0);
    A.versuche = (A.versuche || 0) + 1;
    if (Math.random() < fehl) {
      A.klappe = { t0: t, auf: 0.12, halten: 0.04, zu: 0.3, winkel: 0.75 };
      this.body.setLinvel({ x: lv.x, y: lv.y + 0.7, z: lv.z }, true);
      this.body.setAngvel(achse.multiplyScalar(3.2), true);
      this.arena.meldung(`${this.name}: Aufrichten misslingt`, this.team);
      return;
    }
    const winkel = Math.acos(clamp(oben.y, -1, 1));
    this.body.setLinvel({ x: lv.x * 0.5, y: 1.9, z: lv.z * 0.5 }, true);
    A.dreh = { achse, rate: winkel / P.dauer, rest: P.dauer + 0.08 };
    // Klappe: Hebel schwenken gemächlich, Druckluft und Katapult schlagen schlagartig aus
    A.klappe = { t0: t, auf: A.stufe >= 3 ? 0.07 : P.dauer * 0.6, halten: P.dauer * 0.6, zu: 0.45, winkel: A.stufe >= 4 ? 2.05 : 1.85, ruck: A.stufe >= 3 };
    // Katapult IV: Wer dabei anliegt, wird weggeschleudert
    if (A.stufe >= 4) {
      for (const b of this.arena.bots || []) {
        if (b === this || b.teamNr === this.teamNr) continue;
        const d = b.pose().pos.sub(this.pose().pos).setY(0);
        if (d.length() > 0.3) continue;
        d.normalize().multiplyScalar(balance.teile.katapultStoss * (b.wk?.stoss ?? 1)).setY(0.9);
        b.body.applyImpulse(d.multiplyScalar(b.masse), true);
        b.schleudern = 0.4;
        this.arena.meldung(`${this.name} schleudert ${b.name} weg`, this.team);
      }
    }
    this.ereignisse.push({ t, typ: 'aufrichten' });
    this.arena.meldung(`${this.name} richtet sich auf`, this.team);
  }

  // Gelenkwaffe: Geschwindigkeitsregler mit begrenztem Moment, Gegenmoment wirkt aufs Chassis
  armSchritt(A, dt, quatChassis, wChassis, steuerbar) {
    const t = this.arena.zeit;
    const bereit = steuerbar && this.armBereit(A);
    const wunsch = bereit && !!(A.heck ? this.steuer.armHeck : this.steuer.arm);
    A.abkuehlen -= dt;
    A.abklingen -= dt;
    // Flipper (Druckluft): Taste gedrückt halten lädt auf, Loslassen wirft – je länger gehalten, desto stärker
    const flipper = A.pneumatik && A.def.ausloesen === 'stoss';
    A.laedt = flipper && wunsch && A.abkuehlen <= 0;
    if (A.laedt) A.ladeZeit += dt * (this.steuer.armHalb ? 0.5 : 1);
    if (flipper) {
      if (!wunsch && A.vorher && bereit && A.abkuehlen <= 0) {
        if (this.steuer.armVoll) A.ladeZeit = Infinity; // Finisher: immer mit voller Ladung
        A.aktivBis = t + A.dauer;
        A.abkuehlen = A.dauer + balance.teile.flipperPause; // Druckluft nachfüllen: kein Dauerfeuer
        A.kraftMal = this.flipperKraft(A); A.ladeZeit = 0; this.flipperWurf(A);
      }
      A.aktiv = t < A.aktivBis;
    } else if (A.def.ausloesen === 'stoss') {
      if (wunsch && !A.vorher && A.abkuehlen <= 0) {
        A.aktivBis = t + A.dauer;
        // Die Axt muss nach jedem Hieb erst wieder ausholen
        A.abkuehlen = A.dauer + (A.rt.part.form === 'hammer' ? balance.teile.axtPause * A.fw.takt : A.pneumatik ? 0.5 : 0.25);
      }
      A.aktiv = t < A.aktivBis;
    } else {
      A.aktiv = wunsch;
    }
    A.vorher = wunsch;
    if (A.crusher) A.druckZeit = A.aktiv ? A.druckZeit + dt : 0;

    // Relativwinkel um die Gelenkachse, stetig fortgeschrieben
    const ra = A.body.rotation();
    const qRel = quatChassis.clone().invert().multiply(new THREE.Quaternion(ra.x, ra.y, ra.z, ra.w));
    let roh = 2 * Math.atan2(qRel.x, qRel.w);
    while (roh - A.winkel > Math.PI) roh -= 2 * Math.PI;
    while (roh - A.winkel < -Math.PI) roh += 2 * Math.PI;
    A.winkel = roh;
    const achseWelt = ACHSE_X.clone().applyQuaternion(quatChassis);
    const aw = A.body.angvel();
    const omega = new V(aw.x, aw.y, aw.z).sub(wChassis).dot(achseWelt);

    // Hat der Crusher gepackt, liegt die Backe auf dem Gegner auf statt ganz zuzufahren
    // zielFest: Der Finisher führt die Backe selbst auf einen Winkel
    const sticht = A.griff && this.arena.zeit < (A.stichBis || 0);
    const ziel = A.zielFest ?? (sticht ? A.schlag : A.griff ? 0.22 * A.sgn : A.aktiv ? A.schlag : A.ruhe);
    const fehler = ziel - A.winkel;
    const w = A.werte;
    let omegaSoll;
    if (A.aktiv && A.def.ausloesen === 'stoss') {
      // Schlag mit voller Geschwindigkeit durch das Ziel; gebremst wird erst danach (Endanschlag)
      const richtung = Math.sign(A.schlag - A.ruhe);
      omegaSoll = (A.winkel - A.schlag) * richtung < -0.05 ? richtung * w.omegaMax * (A.pneumatik ? Math.sqrt(A.kraftMal) : 1) : 0;
    } else if (A.pneumatik) omegaSoll = clamp(fehler * 12, -8, 8);
    else omegaSoll = clamp(fehler / 0.04, -w.omegaMax, w.omegaMax);
    // Crusher: Beim Zufahren braucht die Backe crusherSchliessZeit Sekunden für den ganzen Weg; öffnen geht schnell
    const crusherTempo = A.crusher && A.aktiv && A.zielFest == null && !sticht ? Math.abs(A.schlag - A.ruhe) / Math.max(balance.teile.crusherSchliessZeit, 0.1) : 0;
    if (crusherTempo) omegaSoll = clamp(omegaSoll, -crusherTempo, crusherTempo);
    const maxMoment = w.moment * Math.max(0.2, this.leistungsFaktor(A.zone)) * (A.pneumatik && A.aktiv ? A.kraftMal : 1);
    let tau = clamp(0.5 * A.I * (omegaSoll - omega) / dt, -maxMoment, maxMoment);
    // Motorkennlinie: in Bewegungsrichtung fällt das Moment mit der Drehzahl
    if (!A.pneumatik && Math.sign(tau) === Math.sign(omega)) tau *= clamp(1 - Math.abs(omega) / w.omegaMax, 0.1, 1);
    if (!bereit && !A.pneumatik) tau *= 0.15; // ohne Strom hält nur die Getriebereibung
    A.body.applyTorqueImpulse(achseWelt.clone().multiplyScalar(tau * dt), true);
    this.body.applyTorqueImpulse(achseWelt.clone().multiplyScalar(-tau * dt), true);
    // … und das Getriebe lässt die Backe auch unter ihrem Eigengewicht nicht schneller fallen
    if (crusherTempo && Math.abs(omega) > crusherTempo) {
      const zuviel = omega - Math.sign(omega) * crusherTempo;
      A.body.applyTorqueImpulse(achseWelt.clone().multiplyScalar(-zuviel * A.I), true);
      this.body.applyTorqueImpulse(achseWelt.clone().multiplyScalar(zuviel * A.I), true);
    }
    A.omega = omega;
    A.moment = tau;
    return A.pneumatik ? 0 : Math.abs(tau * omega) / 0.7 + (bereit ? 1 : 0);
  }

  // ---------- Sektionen ----------
  baueZonen() {
    const Z = this.zonenInfo;
    const L = Z.L * MM, B = Z.B * MM;
    const ersatz = { front: [0, 0, -L / 2], heck: [0, 0, L / 2], links: [-B / 2, 0, 0], rechts: [B / 2, 0, 0], deckel: [0, Z.oben * MM, L * 0.2], waffe: [0, 0, -L / 2], akku: [0, 0, 0.05], steuerung: [0, 0, 0.05] };
    this.zonen = {};
    for (const id of ZONEN_IDS) {
      const seite = (id === 'links' || id === 'rechts') && Z.breit ? 1.15 : 1;
      // Akku und Steuerung entscheiden den Kampf – ihr Polster stellt man im Balance-Tab ein (innenLeben)
      const innen = id === 'akku' || id === 'steuerung' ? balance.global.innenLeben ?? 1 : 1;
      const max = zonenMax(id, Z.panzer[id], this.tuning.panzer * seite * innen);
      const teile = this.teile.filter((t) => t.part.zone === id);
      const mitte = new V();
      for (const t of teile) mitte.add(t.centerLokal);
      if (teile.length) mitte.divideScalar(teile.length); else mitte.set(...ersatz[id]);
      this.zonen[id] = { id, hp: max, max, stufe: Z.panzer[id] || 0, teile, mitte, treffer: 0, schaden: 0, beulen: 0 };
    }
    // Eigene Materialien, damit Schaden nur diesen Bot verfärbt
    for (const t of this.teile) {
      t.obj.traverse((o) => {
        if (!o.isMesh || o.userData.kontur) return;
        o.material = o.material.clone();
        o.userData.farbe0 = o.material.color.clone();
      });
    }
  }

  // Sektion färbt sich mit dem Schaden dunkel und glüht kurz vor dem Ausfall
  zonenOptik(id) {
    const z = this.zonen[id];
    const a = this.zonenAnteil(id);
    for (const t of z.teile) {
      t.obj.traverse((o) => {
        if (!o.isMesh || !o.userData.farbe0) return;
        o.material.color.copy(o.userData.farbe0).lerp(DUNKEL, Math.min(0.85, (1 - a) * 1.1));
        o.material.emissive?.copy(GLUT).multiplyScalar(a < 0.35 && a > 0 ? 0.22 : 0);
      });
    }
  }

  // Krit-Chance: Waffe + Feinschliff + Lage. Drehende Waffen (Spinner, Trommel – Schadensart Wucht) und der Rammsporn
  // leben vom Anlauf: Wer mit Tempo in den Gegner fährt, trifft eher kritisch (ab 0,3 m/s Annäherung +10 Prozentpunkte
  // je m/s, höchstens +20). Alle anderen – Säge, Flipper, Axt, Crusher, Flammenwerfer, Kanone – leben von Nähe und Ruhe:
  // Wer dicht und langsam am Gegner steht, setzt den Schlag, Biss oder Schnitt in Ruhe an (Arena.rammPruefen zählt mit).
  anlaufBonus() { const max = this.wk.anlaufMax ?? balance.global.anlaufMax; return clamp(((this.anlauf || 0) - 0.3) * (this.wk.anlaufMax ? 0.2 : 0.1), 0, max); }
  ruheBonus() { const T = balance.teile; return (this.ruhe || 0) * (this.schleicht ? T.ruheSchleichMax : T.ruheMax); }
  static kritAusAnlauf(profil) { return profil?.art === 'wucht'; }
  // Krit-Schaden: je Waffe verschieden (Balance-Tabelle), mal dem allgemeinen Regler
  kritMal(profil) { return (profil?.kritSchaden ?? 2) * balance.global.kritMal; }
  kritChance(profil, { anlauf = Bot.kritAusAnlauf(profil) } = {}) {
    const lage = anlauf ? this.anlaufBonus() : this.ruheBonus();
    return Math.min(0.7, (profil?.krit || 0) + 0.02 * this.praezision + lage + (this.arena.zeit < this.kritBonusBis ? balance.teile.unterfahrKrit : 0));
  }

  // Welche Sektion erwischt ein Treffer? Trefferstelle im Bot-Koordinatensystem plus Art der Waffe
  waehleZone(punkt, art, richtung) {
    const { pos, quat } = this.pose();
    const inv = quat.clone().invert();
    const lokal = punkt.clone().sub(pos).applyQuaternion(inv).divideScalar(MM);
    const dir = richtung.clone().applyQuaternion(inv);
    // Nahe an der eigenen Waffe: oft fängt die Waffe den Treffer ab
    for (const W of this.waffen) {
      if (!W.rt.alive || this.zonen[W.zone].hp <= 0) continue;
      // Ein flacher Balken (Horizontalspinner) fängt nur ab, was auf seiner Höhe ankommt – nicht jeden Treffer an der Seitenwand
      // darunter (sein Radius umfasst sonst den ganzen Bot, und die Waffe fraß fast jeden Treffer)
      if (W.achse === 'vertikal' && Math.abs(lokal.y - W.mitteMm[1]) > 25) continue;
      const d = Math.hypot(lokal.x - W.mitteMm[0], lokal.y - W.mitteMm[1], lokal.z - W.mitteMm[2]);
      if (d < W.radiusMm + 20 && Math.random() < 0.55) return W.zone;
    }
    if (this.arm?.rt.alive && !this.arm.heck && this.zonen.waffe.hp > 0 && lokal.z < -this.zonenInfo.L / 2 + 40 && Math.random() < 0.4) return 'waffe';
    if (art === 'schlag' || art === 'druck' || dir.y < -0.55 || (art === 'schnitt' && lokal.y > this.zonenInfo.oben - 15)) return 'deckel';
    const winkel = Math.atan2(lokal.x / this.zonenInfo.B, -lokal.z / this.zonenInfo.L) * 180 / Math.PI;
    if (Math.abs(winkel) < 45) return 'front';
    if (Math.abs(winkel) > 135) return 'heck';
    return winkel > 0 ? 'rechts' : 'links';
  }

  // Was liegt unter einem Punkt, auf den ein Crusher von oben drückt? Rad, Waffe, Front- oder Heckkante, sonst der
  // Deckel – und ist der weg, das Innenleben (Akku oder Steuerung, was näher liegt).
  bissZiel(punkt) {
    const { pos, quat } = this.pose();
    const l = punkt.clone().sub(pos).applyQuaternion(quat.clone().invert());
    const Z = this.zonenInfo, L = Z.L * MM, B = Z.B * MM;
    const mm = (v) => Math.round(v * 1000);
    const zone = (id, extra = {}) => ({ key: id, zone: id, name: ZONEN[id].name, punkt, wert: 10, ...extra });
    // Rad unter der Spitze – oder seitlich außen: das nächste Rad dieser Seite
    const raeder = this.raeder.filter((r) => r.rt.alive);
    const abstand = (r) => Math.hypot(l.x - r.lokal.x, l.z - r.lokal.z);
    let rad = raeder.filter((r) => abstand(r) < r.r + 0.012).sort((a, b) => abstand(a) - abstand(b))[0];
    if (!rad && Math.abs(l.x) > B / 2 - 0.01) rad = raeder.filter((r) => Math.sign(r.lokal.x) === Math.sign(l.x)).sort((a, b) => abstand(a) - abstand(b))[0];
    if (rad) {
      const seite = rad.lokal.x < 0 ? 'links' : 'rechts';
      if (this.radGeschuetzt(seite)) return { key: `verkleidung-${seite}`, zone: seite, verkleidung: true, name: `Radverkleidung ${seite}`, punkt, wert: 10 };
      return { key: rad.rt.part.id, zone: seite, rad, name: `Rad ${seite}`, punkt, wert: 12 };
    }
    // Eigene Waffe unter der Spitze
    for (const W of this.waffen) {
      if (!W.rt.alive || this.zonen[W.zone].hp <= 0) continue;
      if (Math.hypot(mm(l.x) - W.mitteMm[0], mm(l.z) - W.mitteMm[2]) < W.radiusMm + 10) return zone(W.zone, { name: W.zone === 'heck' ? 'Heckwaffe' : 'Waffe' });
    }
    if (this.arm?.rt.alive && this.zonen[this.arm.zone].hp > 0 && (this.arm.heck ? l.z > L / 2 - 0.035 : l.z < -L / 2 + 0.035)) return zone(this.arm.zone, { name: 'Waffe' });
    // Kanten vorne und hinten
    if (l.z < -L / 2 + 0.015 && this.zonen.front.hp > 0) return zone('front');
    if (l.z > L / 2 - 0.015 && this.zonen.heck.hp > 0) return zone('heck');
    // Auch ein ungepanzerter Deckel ist ein Blech, das erst aufgeknackt werden muss
    if (this.zonen.deckel.hp > 0) return zone('deckel');
    const innen = ['akku', 'steuerung'].filter((x) => this.zonen[x].hp > 0)
      .sort((a, b) => Math.hypot(l.x - this.zonen[a].mitte.x, l.z - this.zonen[a].mitte.z) - Math.hypot(l.x - this.zonen[b].mitte.x, l.z - this.zonen[b].mitte.z));
    return innen.length ? zone(innen[0]) : null;
  }

  // Wie viel Druck ein Bauteil aushält: Grundhärte plus Panzerstufe, beim Rad dazu der Radschutz.
  // Außenplatten zählen ihr Material (Stahl hält mehr, Kunststoff gibt nach); angeschlagene Teile geben leichter nach.
  bissHaerte(ziel) {
    const T = balance.teile, z = this.zonen[ziel.zone];
    const mat = RESIST[this.zonenInfo.material] || RESIST.alu;
    let h;
    if (ziel.verkleidung) h = (T.crusherHaertePlatte + T.crusherHaertePanzer * (z.stufe || 0)) / (mat.druck ?? 1) + T.crusherHaerteRadschutz * (this.wk.radschutz || 0);
    else if (ziel.rad) h = T.crusherHaerteRad + T.crusherHaertePanzer * 0.5 * (z.stufe || 0) + T.crusherHaerteRadschutz * (this.wk.radschutz || 0);
    else {
      const basis = ziel.zone === 'waffe' || ziel.zone === 'heck' && this.waffen.some((W) => W.zone === 'heck') ? T.crusherHaerteWaffe
        : ziel.zone === 'akku' || ziel.zone === 'steuerung' ? T.crusherHaerteInnen : T.crusherHaertePlatte;
      h = (basis + T.crusherHaertePanzer * (z.stufe || 0)) / (ZONEN[ziel.zone].aussen ? mat.druck ?? 1 : 1);
    }
    return h * (0.5 + 0.5 * Math.max(0, this.zonenAnteil(ziel.zone)));
  }

  // Ein Crusher ist durchgekommen: Das Bauteil unter der Spitze ist hin. Akku und Steuerung geben je Biss nur um
  // crusherInnen ihres vollen Werts nach – erst der dritte oder vierte Biss zerdrückt sie ganz.
  bissDurch(ziel, richtung, angreifer) {
    const z = this.zonen[ziel.zone];
    if (ziel.verkleidung) {
      // Die Verkleidung gibt nach, das Rad dahinter bleibt heil – hängt sie danach lose, liegt das Rad frei
      const d = Math.min(z.hp, z.max * balance.teile.crusherVerkleidung);
      z.hp -= d; z.schaden += d; z.treffer++;
      this.zonenOptik(ziel.zone);
      if (z.hp <= 0) { this.zoneZerstoert(ziel.zone, richtung, angreifer); return `${ziel.name} zerquetscht`; }
      if (this.zonenAnteil(ziel.zone) < 0.3) this.loseMachen(ziel.zone);
      return `${ziel.name} eingedrückt`;
    }
    if (ziel.rad) {
      // Das Rad ist hin, und die Seite hat einen guten Teil abbekommen
      this.zerstoere(ziel.rad.rt, richtung, 'zerstoert', true);
      const d = Math.min(z.hp, z.max * balance.teile.crusherRadSeite);
      z.hp -= d; z.schaden += d; z.treffer++;
      this.zonenOptik(ziel.zone);
      if (z.hp <= 0) this.zoneZerstoert(ziel.zone, richtung, angreifer);
      return `${ziel.name} zerquetscht`;
    }
    if ((ziel.zone === 'akku' || ziel.zone === 'steuerung') && z.hp > z.max * balance.teile.crusherInnen + 0.5) {
      const d = z.max * balance.teile.crusherInnen;
      z.hp -= d; z.schaden += d; z.treffer++;
      this.zonenOptik(ziel.zone);
      if (ziel.zone === 'akku' && this.zonenAnteil('akku') < 0.25 && !this.brennt()) this.entzuenden();
      if (ziel.zone === 'steuerung') this.aussetzerBis = Math.max(this.aussetzerBis || 0, this.arena.zeit + 1);
      return `${ziel.name} eingedrückt`;
    }
    z.schaden += z.hp;
    this.zoneZerstoert(ziel.zone, richtung, angreifer);
    if (ziel.zone === 'deckel') return 'Deckel aufgeknackt – Innenleben liegt frei';
    if (ziel.zone === 'akku' || ziel.zone === 'steuerung') return `${ziel.name} zerdrückt`;
    return `${ziel.name} zerquetscht`;
  }

  // ---------- Waffentreffer ----------
  pruefeTreffer(dt) {
    for (const W of this.waffen) { this.pruefeRotor(W); if (W.festBiss) this.saegeHalten(W, dt); }
    for (const A of this.arme) if (A.rt.alive && A.body) this.pruefeArm(A, dt);
    if (this.sonder) this.sonderSchritt(dt);
  }

  sonderBereit() {
    return !!this.sonder && this.steuerbar() && this.zonen.waffe.hp > 0 && this.arena.zeit >= this.blockiertBis.waffe;
  }

  // Flammenwerfer und Bolzenkanone. Der Rammsporn wirkt beim Zusammenstoß (siehe Arena.rammPruefen).
  sonderSchritt(dt) {
    const S = this.sonder;
    S.abkuehlen = Math.max(0, S.abkuehlen - dt);
    S.aktiv = false;
    if (S.typ === 'ramme' || !this.sonderBereit()) return;
    const { pos, quat } = this.pose();
    const vorne = new V(0, 0, -1).applyQuaternion(quat);
    const muendung = pos.clone().addScaledVector(vorne, this.zonenInfo.L * MM / 2 + 0.01).add(new V(0, 0.02, 0));
    // Ziel ist, was am genauesten vor dem Rohr steht: der Gegner oder ein Hausbot in Reichweite
    const kandidaten = [...this.feinde(), ...(this.arena.hausbots || []).filter((h) => h.alive && h !== this)];
    const guete = (k) => { const z = k.pose().pos.sub(muendung); const l = z.length(); return l > 2 ? -1 : z.normalize().dot(vorne); };
    const gegner = kandidaten.sort((a, b) => guete(b) - guete(a))[0];
    if (!gegner) return;
    const gp = gegner.pose().pos;
    const zu = gp.clone().sub(muendung);
    const d = zu.length();
    zu.normalize();
    const cos = zu.dot(vorne);
    if (S.typ === 'flamme') {
      if (!this.steuer.waffe) return;
      S.aktiv = true;
      const reichweite = 0.4 + 0.05 * S.st;
      this.akkuJ -= 30 * dt;
      S.fx += dt;
      if (S.fx > 0.022) { S.fx = 0; this.arena.flammen(muendung, vorne, reichweite); }
      S.takt += dt;
      if (S.takt < 0.2) return;
      S.takt = 0;
      if (d > reichweite + 0.08 || cos < 0.8) return;
      const punkt = gp.clone().addScaledVector(zu, -0.07).setY(Math.max(0.03, gp.y));
      this.trifft(gegner, punkt, [0, 1.0, 1.4, 1.8][S.st], zu, 4, { profil: S.profil, krit: Math.random() < this.kritChance(S.profil) * 0.25, leise: true });
      if (Math.random() < 0.05 && !gegner.brennt()) gegner.entzuenden(4);
      return;
    }
    // Bolzenkanone: feuert nur auf Knopfdruck (Leertaste / ✕) – kein Automatik-Feuer, dafür lädt sie schneller nach
    const will = this.steuer.arm;
    if (!will || S.abkuehlen > 0) return;
    S.ladezeit = 1.9 - 0.15 * S.st;
    S.abkuehlen = S.ladezeit;
    const trifftZiel = d < 1.9 && cos > 0.965;
    const ende = trifftZiel ? gp.clone().addScaledVector(zu, -0.07).setY(Math.max(0.03, gp.y)) : muendung.clone().addScaledVector(vorne, 1.8);
    this.arena.schuss(muendung, ende, trifftZiel, this);
    this.body.applyImpulse(vorne.clone().multiplyScalar(-this.masse * 0.45), true);
    if (!trifftZiel) return;
    const krit = Math.random() < this.kritChance(S.profil);
    gegner.body.applyImpulseAtPoint(zu.clone().add(new V(0, krit ? 0.5 : 0.15, 0)).multiplyScalar(gegner.masse * (krit ? 2 : 1) * (gegner.wk?.stoss ?? 1)), ende, true);
    this.trifft(gegner, ende, [0, 12, 16, 21][S.st] * (krit ? this.kritMal(S.profil) : 1), zu, 45, { profil: S.profil, krit, waffe: { typ: 'kanone', zone: 'waffe' } });
  }

  pruefeRotor(W) {
    if (!W.rt.alive || W.abklingen > 0) return;
    const E = 0.5 * W.I * W.omega ** 2;
    if (E < 2) return;
    const saege = W.typ === 'saege';
    const { pos, quat } = this.pose();
    const mitte = W.rt.centerLokal.clone().applyQuaternion(quat).add(pos);
    const rot = quat.clone().multiply(W.formQuat);
    const ziel = this.naechstesZiel(mitte, rot, W.form);
    if (!ziel) return;
    const achse = W.achseLokal.clone().applyQuaternion(quat);
    const rel = ziel.p.clone().sub(mitte);
    const radial = rel.addScaledVector(achse, -rel.dot(achse));
    if (radial.lengthSq() < 1e-8) radial.copy(new V(0, 0, W.heck ? 1 : -1).applyQuaternion(quat));
    radial.normalize();
    const punkt = mitte.clone().addScaledVector(radial, W.R);
    const tangente = new V().crossVectors(achse, radial).normalize();

    const gegner = ziel.bot;
    // Bauform: Wenige Zähne nehmen je Biss mehr Energie, kommen aber seltener zum Zug (wucht, takt)
    const fw = W.fw;
    if (saege) return this.saegeSchnitt(W, E, ziel, punkt, radial);
    const Ed = E * Math.min(clamp(0.28 * W.biss, 0.1, 0.45) * fw.wucht, 0.6);
    W.omega = Math.sqrt(2 * Math.max(0, E - Ed * 1.4) / W.I);
    W.abklingen = 0.12 * fw.takt;
    // Schlagkanten rutschen bei schräger Anfahrt ab: kleiner Teil des Schadens, kaum Stoß
    const rutscht = Math.random() < fw.fehl;
    // Ein langsamer Rotor trifft schwach: Der Schaden folgt ohnehin der Energie (Drehzahl²), dazu werden kritische
    // Treffer seltener und der Stoß schwächer
    const tempo = clamp(Math.sqrt(E / (0.5 * W.I * W.omegaFrei ** 2)), 0, 1);
    const T = balance.teile;
    const langsam = tempo ** T.rpmLangsam;
    // Volle Drehzahl: deutlich öfter kritisch (und damit auch öfter ein Glückstreffer). Ein halb hochgefahrener Rotor
    // kratzt dagegen kaum – der Schaden fällt zusätzlich zur Energie mit tempo ** rpmSchaden.
    // Wie stark, hängt an Waffe und Stufe: große Scheibe am meisten, Trommel kaum (balance.waffen[typ].drehzahl)
    const D = drehzahlWerte(W.typ, W.profil?.stufe), obenAnteil = clamp((tempo - 0.85) / 0.15, 0, 1);
    const krit = !rutscht && Math.random() < this.kritChance(W.profil) * langsam * (1 + D.vollKrit * obenAnteil) * fw.krit;
    const kritMal = this.kritMal(W.profil) * (1 + (D.vollWucht - 1) * obenAnteil);
    const schaden = Ed * SCHADEN_PRO_J * tempo ** T.rpmSchaden * (krit ? kritMal : 1) * (rutscht ? ABRUTSCH : 1);
    const Ek = Ed * RUECKSTOSS * (W.typ === 'trommel' ? balance.teile.trommelStoss : 1);
    let J = Math.sqrt(2 * gegner.masse * Ek) * balance.teile.rotorStoss * (0.65 + 0.35 * langsam) * fw.stoss * (rutscht ? 0.4 : 1); // Stellschraube: wie weit Rotortreffer den Gegner wegschleudern
    if (rutscht) this.formMeldung(W, `${this.name}: ${W.fwName || 'Waffe'} rutscht ab`);
    let richtung = tangente.multiplyScalar(0.85).addScaledVector(radial, 0.35).add(new V(0, 0.25, 0)).normalize();
    if (krit) {
      // Kritisch: voller Stoß mit kräftigem Anteil nach oben – der Gegner fliegt
      J *= KRIT_STOSS;
      richtung = richtung.add(new V(0, 0.6, 0)).normalize();
    }
    // Kunststoff und Magnete schlucken den Stoß, der Flachbau lässt sich kaum hochwerfen
    const stossZiel = richtung.clone().multiplyScalar(J * (gegner.wk?.stoss ?? 1));
    stossZiel.y *= gegner.wk?.hub ?? 1;
    ziel.body.applyImpulseAtPoint(stossZiel, punkt, true);
    this.body.applyImpulseAtPoint(richtung.clone().multiplyScalar(-J * (krit ? 0.25 : 0.45)), punkt, true);
    this.formSonder(W, gegner, radial, Ed / Math.max(0.5 * W.I * W.omegaFrei ** 2, 1e-6));
    // Flachbau mit Horizontalspinner: Der Balken läuft dicht über dem Boden und erwischt öfter ein Rad
    let zone = null;
    if (this.wk.tiefSchlag && gegner.zonen && Math.random() < this.wk.tiefSchlag) {
      const lokal = punkt.clone().sub(gegner.pose().pos).applyQuaternion(gegner.pose().quat.invert());
      zone = lokal.x > 0 ? 'rechts' : 'links';
      if (gegner.zonen[zone].hp <= 0) zone = null;
    }
    this.trifft(gegner, punkt, schaden, richtung, Ed, { profil: W.profil, krit, waffe: W, zone });
  }

  // Kreissäge: Sie lebt vom Festhalten, wie der Crusher – aber ohne den großen Stich am Ende. Der erste Kontakt
  // kratzt nur; bleibt das Blatt dran, frisst es sich in saegeAnlauf Sekunden auf volle Schnittleistung und schneidet
  // dann gleichmäßig weiter. Über eine ganze Klemmzeit kommt so etwas weniger zusammen als bei einem Crusher-Griff,
  // dafür von Anfang an. Kein Rückstoß: Solange sie schneidet, schiebt sich der Bot langsam nach und sägt sich tiefer
  // hinein – außer der Fahrer zieht zurück. Reißt der Kontakt länger als saegeLuecke ab, beginnt sie wieder von vorn.
  // Bauform: wucht skaliert die Schnittleistung, takt den Abstand der Schnitte, fehl lässt abrutschen.
  saegeSchnitt(W, E, ziel, punkt, radial) {
    const T = balance.teile, t = this.arena.zeit, gegner = ziel.bot, fw = W.fw, takt = 0.14 * fw.takt;
    if (t - (W.schnittLetzt ?? -9) > T.saegeLuecke) W.schnittAb = t;
    const dtS = clamp(t - (W.schnittLetzt ?? -9), takt, takt + 0.11);
    W.schnittLetzt = t;
    W.abklingen = takt;
    const dauer = t - W.schnittAb;
    const aufbau = clamp(T.saegeAnfang + (1 - T.saegeAnfang) * dauer / Math.max(T.saegeAnlauf, 0.1), T.saegeAnfang, 1);
    // Das Blatt verliert beim Schneiden etwas Drehzahl, der Motor holt sie nach; langsam schneidet es schwächer
    const Evoll = 0.5 * W.I * W.omegaFrei ** 2;
    const tempo = clamp(Math.sqrt(E / Evoll), 0, 1);
    const Ed = E * T.saegeBiss;
    W.omega = Math.sqrt(2 * Math.max(0, E - Ed) / W.I);
    const rutscht = Math.random() < fw.fehl;
    const krit = !rutscht && Math.random() < this.kritChance(W.profil) * 0.2 * tempo * fw.krit;
    const schaden = T.saegeSchnitt * fw.wucht * dtS * aufbau * tempo * (krit ? this.kritMal(W.profil) : 1) * (rutscht ? ABRUTSCH : 1);
    // Das Blatt drückt das Ziel nach unten statt es wegzuschleudern
    ziel.body.applyImpulseAtPoint(new V(0, -gegner.masse * 0.03, 0), punkt, true);
    // Nachschieben: langsam vorwärts, solange der Fahrer nicht zurückzieht
    if (dauer > 0.15 && this.steuer.gas > -0.2 && this.kannFahren()) {
      const vor = new V(0, 0, W.heck ? 1 : -1).applyQuaternion(this.pose().quat).setY(0).normalize();
      const v = this.body.linvel(), fehlt = T.saegeNachdruck - (v.x * vor.x + v.z * vor.z);
      if (fehlt > 0) this.body.applyImpulse(vor.multiplyScalar(this.masse * Math.min(fehlt, T.saegeNachdruck) * 0.6), true);
    }
    // Festbeißen: Die Zähne hängen im Gegner, er wird mitgezogen, bis er sich losreißt (siehe saegeHalten)
    if (!W.festBiss && t >= (W.bissPause || 0) && gegner.zonen) {
      W.festBiss = gegner;
      const eigen = this.pose();
      W.bissLokal = gegner.pose().pos.sub(eigen.pos).applyQuaternion(eigen.quat.clone().invert()).setY(0);
    }
    this.statistik.saegeZeit = (this.statistik.saegeZeit || 0) + dtS;
    this.formSonder(W, gegner, radial, Ed / Math.max(Evoll, 1e-6));
    this.trifft(gegner, punkt, schaden, new V(0, -1, 0), Ed, { profil: W.profil, krit, waffe: W });
  }

  // Die Säge hält fest, solange sie schneidet – schwächer als der Crusher: Der Gegner wird ein Stück auf die eigene
  // Geschwindigkeit gezogen und an der Stelle gehalten, an der sie zugebissen hat. Los kommt, wer sich saegeHalt Meter
  // aus dem Biss zieht; der eigene Fahrer löst durch Zurückziehen, und reißt der Schnitt ab, ist der Biss auch weg.
  saegeHalten(W, dt) {
    const T = balance.teile, t = this.arena.zeit, g = W.festBiss;
    const los = (pause = 0) => { W.festBiss = null; W.bissPause = t + pause; };
    if (!W.rt.alive || !g.body || g.raus || t - (W.schnittLetzt ?? -9) > T.saegeLuecke || this.steuer.gas < -0.2) return los();
    const pa = this.pose(), gp = g.pose().pos;
    const soll = pa.pos.clone().add(W.bissLokal.clone().applyQuaternion(pa.quat));
    if (Math.hypot(soll.x - gp.x, soll.z - gp.z) > T.saegeHalt) {
      this.arena.meldung(`${g.name} reißt sich vom Sägeblatt los`, g.team);
      return los(0.6);
    }
    const va = this.body.linvel(), vb = g.body.linvel();
    const k = Math.min(1, dt * 20) * g.masse * T.saegeGriff;
    const zug = Math.min(1, dt * 30) * g.masse * 6 * T.saegeGriff;
    const dx = (va.x - vb.x) * k + clamp(soll.x - gp.x, -0.05, 0.05) * zug, dz = (va.z - vb.z) * k + clamp(soll.z - gp.z, -0.05, 0.05) * zug;
    g.body.applyImpulse({ x: dx, y: 0, z: dz }, true);
    this.body.applyImpulse({ x: -dx * 0.5, y: 0, z: -dz * 0.5 }, true);
    this.statistik.bissZeit = (this.statistik.bissZeit || 0) + dt;
  }

  // Sonderwirkungen der Bauform nach einem Rotortreffer. staerke: Anteil der vollen Rotorenergie, der gerade abgegeben wurde
  formSonder(W, gegner, radial, staerke) {
    const fw = W.fw;
    if (!fw || gegner.alive === false) return;
    if (fw.dreh) {
      // Sichel: dreht den Gegner um die Hochachse weg – mit dem Drehsinn des eigenen Rotors
      const av = gegner.body.angvel();
      const d = fw.dreh * clamp(staerke * 4, 0.3, 1) * (W.drehsinn || 1) * (gegner.wk?.stoss ?? 1);
      gegner.body.setAngvel({ x: av.x, y: av.y + d, z: av.z }, true);
    }
    if (fw.haken && Math.random() < fw.haken) {
      // Hakenzahn: hakt sich fest und zieht den Gegner ein Stück heran
      const zug = radial.clone().setY(0).normalize().multiplyScalar(-gegner.masse * 0.9);
      gegner.body.applyImpulse(zug, true);
      gegner.schleudern = Math.max(gegner.schleudern || 0, 0.25);
      this.formMeldung(W, `${this.name} hakt sich in ${gegner.name} fest`);
    }
  }

  // Meldung einer Formwirkung – höchstens alle paar Sekunden je Waffe, damit der Ticker nicht überläuft
  formMeldung(W, text) {
    const t = this.arena.zeit;
    if (t < (W.formMeldungBis || 0)) return;
    W.formMeldungBis = t + 4;
    this.arena.meldung(text, this.team);
  }

  // Arm trifft, wenn er sich schnell bewegt und einen gegnerischen Körper berührt; Klemmen quetschen im Stillstand
  // Crusher: Kommt die Backe herunter, während der Gegner davor steht, packt sie zu. Gepackt allein macht noch keinen
  // Schaden: Erst wer crusherStich Sekunden festhält, sticht einmal mit Wucht zu – genau dort, wo die Spitze sitzt.
  // Danach hält er nur noch, bis die Klemmregel ihn lösen lässt. Reißt sich der Gegner vorher los, bleibt nichts.
  crusherSchritt(A, dt) {
    const t = this.arena.zeit;
    // Gepackt wird, wer vor der Backe steht: der Gegner oder ein Hausbot
    const moegliche = [...this.feinde(), ...(this.arena.hausbots || []).filter((h) => h.alive && h !== this)];
    const gegner = A.griff || moegliche.find((b) => this.inArmZone(b, 0, A)) || moegliche[0];
    if (!gegner) return;
    const w = A.werte;
    const kann = A.aktiv && this.armBereit(A) && t >= (A.griffPause || 0);
    const kraft = w.moment * this.leistungsFaktor(A.zone) * this.saft / Math.max(w.reichweite / 1000, 0.03);
    const punktAuf = () => {
      const gp = gegner.pose().pos, zu = this.pose().pos.sub(gp).setY(0).normalize();
      return gp.clone().addScaledVector(zu, 0.04).setY(gp.y + gegner.zonenInfo.oben * MM * 0.6);
    };
    if (A.griff) {
      if (!(kann && this.inArmZone(gegner, balance.teile.crusherHalt, A) && t < A.griffBis)) {
        if (kann && !A.gestochen) this.arena.meldung(`${gegner.name} reißt sich los`, gegner.team);
        A.griff = null;
        A.griffPause = t + balance.teile.crusherPause;
        return;
      }
      // Festhalten: Der Gegner wird auf die eigene Geschwindigkeit gezogen und verliert Bodenhaftung
      const va = this.body.linvel(), vb = gegner.body.linvel();
      const k = Math.min(1, dt * 20) * gegner.masse;
      // … und an der Stelle gehalten, an der er gepackt wurde – auch wenn Treffer beide durchschütteln
      const pa = this.pose(), gp = gegner.pose().pos;
      const soll = pa.pos.clone().add(A.griffLokal.clone().applyQuaternion(pa.quat));
      const zug = Math.min(1, dt * 30) * gegner.masse * 6;
      const dx = (va.x - vb.x) * k + clamp(soll.x - gp.x, -0.05, 0.05) * zug, dz = (va.z - vb.z) * k + clamp(soll.z - gp.z, -0.05, 0.05) * zug;
      gegner.body.applyImpulse({ x: dx, y: 0, z: dz }, true);
      this.body.applyImpulse({ x: -dx * 0.5, y: 0, z: -dz * 0.5 }, true);
      gegner.schleudern = Math.max(gegner.schleudern || 0, 0.12);
      this.statistik.griffZeit = (this.statistik.griffZeit || 0) + dt;
      // Der Stich: einmal pro Griff, nach crusherStich Sekunden Festhalten
      if (!A.gestochen && t >= A.stichAb) {
        A.gestochen = true;
        A.stichBis = t + 0.18;
        this.arena.griffEffekt?.(punktAuf(), this);
        const krit = Math.random() < this.kritChance(A.profil);
        this.crusherDruecken(A, gegner, krit ? this.crusherBiss(A) * (this.kritMal(A.profil) - 1) * 0.5 : 0, true, krit);
      }
      return;
    }
    // Gepackt wird nur, wer auf der Unterbacke sitzt: Gegen eine Front mit Keil oder Gabel kommt sie von vorn nicht drunter
    if (kann && A.winkel * A.sgn < 0.55 && this.inArmZone(gegner, 0, A) && (!gegner.zonen || this.arena.kommtUnter(this, gegner, A.heck ? 1 : undefined, undefined, A.heck ? 2 : null))) {
      const schub = gegner.raeder.filter((r) => r.rt.alive).reduce((a, r) => a + r.moment / r.r, 0) * gegner.fahrwerk.kraft;
      A.griff = gegner;
      A.gestochen = false;
      A.stichAb = t + balance.teile.crusherStich * A.fw.stich;
      // Wo der Gegner relativ zum eigenen Bot sitzt, als er gepackt wurde
      const eigen = this.pose();
      A.griffLokal = gegner.pose().pos.sub(eigen.pos).applyQuaternion(eigen.quat.clone().invert()).setY(0);
      // Wie lange er hält, entscheidet die Klemmkraft gegen den Schub des Gegners – wer vor dem Stich loskommt, bleibt heil
      A.griffBis = t + (balance.teile.crusherGriff + balance.teile.crusherGriffPlus * clamp(kraft * (A.profil.synergie || 1) / Math.max(schub, 1), 0.2, 1.6)) * A.fw.griff;
      this.statistik.griffe = (this.statistik.griffe || 0) + 1;
      this.arena.meldung(`${this.name} packt ${gegner.name}!`, this.team);
    }
  }

  // Biss-Stärke: Stufe der Waffe, Synergie mit dem Bot, wie viel Strom die Backe gerade bekommt – und wie lange schon
  // gedrückt wird: Die volle Kraft ist erst nach crusherSchliessZeit Sekunden Festhalten da.
  crusherBiss(A) {
    const T = balance.teile, st = clamp(A.profil?.stufe || 1, 1, 5);
    return (T.crusherBiss[st - 1] ?? 1) * (A.fw?.biss ?? 1) * (A.profil?.synergie || 1) * clamp(this.leistungsFaktor(A.zone) * this.saft, 0.3, 1) * this.crusherAufbau(A);
  }
  crusherAufbau(A) {
    const T = balance.teile;
    return clamp((A.druckZeit || 0) / Math.max(T.crusherSchliessZeit, 0.1), T.crusherAnfang, 1);
  }

  // Wo die Backenspitze gerade liegt (Weltkoordinaten)
  backenSpitze(A) {
    const t = A.body.translation(), r = A.body.rotation();
    const vor = new V(0, 0, -A.sgn * (A.rt.part.dims.laenge || 100) * MM).applyQuaternion(new THREE.Quaternion(r.x, r.y, r.z, r.w));
    return new V(t.x, t.y, t.z).add(vor);
  }

  // Der Crusher drückt genau dort, wo seine Spitze sitzt. Gibt das Bauteil darunter nach, ist es kaputt; sonst bleibt
  // eine Delle, und der Druck sammelt sich an dieser Stelle für den nächsten Versuch.
  //   plus: Druck, der zur Biss-Stärke dazukommt (Nachdrücken beim Halten, Krit); einschlag: erster Biss eines Griffs
  crusherDruecken(A, gegner, plus, einschlag, krit = false) {
    if (!gegner.zonen) return;
    const spitze = this.backenSpitze(A);
    const ziel = gegner.bissZiel(spitze);
    if (!ziel) return;
    const D = this.crusherBiss(A);
    gegner.druckStellen ||= {};
    const vor = gegner.druckStellen[ziel.key] || 0;
    // Beim Einschlag zählt die volle Biss-Stärke, beim Halten nur das, was nachgedrückt wird
    const druck = (einschlag ? D : 0) + vor + plus;
    const H = gegner.bissHaerte(ziel);
    const punkt = ziel.punkt;
    if (druck < H) {
      gegner.druckStellen[ziel.key] = einschlag ? vor + D * balance.teile.crusherDelle + plus : vor + plus;
      if (einschlag) {
        const anteil = Math.min(99, Math.round(gegner.druckStellen[ziel.key] / H * 100));
        gegner.narbe(punkt, 'druck', false, ziel.zone);
        gegner.ereignisse.push({ t: this.arena.zeit, typ: 'treffer', von: this.name, energie: 0, sektor: gegner.sektor(punkt), zone: ziel.zone, art: 'druck', krit: false, selbst: false, schaden: 0, durch: null, abprall: true, gesamt: 0 });
        this.arena.meldung(`${this.name} beißt auf ${ziel.name} – Delle (${anteil} %)`, this.team);
      }
      return;
    }
    // Durch: Das Bauteil unter der Spitze ist hin – und der Griff löst sich. Für das nächste Bauteil muss der Crusher
    // neu zupacken: Ein Griff knackt höchstens ein Bauteil.
    delete gegner.druckStellen[ziel.key];
    if (A.griff) { A.griff = null; A.griffPause = this.arena.zeit + balance.teile.crusherPause; }
    const hp = () => Object.values(gegner.zonen).reduce((a, z) => a + Math.max(0, z.hp), 0);
    const vorher = hp();
    const effekt = gegner.bissDurch(ziel, new V(0, -1, 0), this);
    const gesamt = Math.max(0, vorher - hp()) || ziel.wert;
    this.statistik.treffer++;
    this.statistik.schadenAusgeteilt += gesamt;
    this.statistik.bisse = (this.statistik.bisse || 0) + 1;
    if (krit) this.statistik.krits = (this.statistik.krits || 0) + 1;
    this.letzterTrefferAus = { t: this.arena.zeit, energie: gesamt / SCHADEN_PRO_J };
    gegner.ereignisse.push({ t: this.arena.zeit, typ: 'treffer', von: this.name, energie: gesamt / SCHADEN_PRO_J, sektor: gegner.sektor(punkt), zone: ziel.zone, art: 'druck', krit: true, selbst: false, schaden: gesamt, durch: null, gesamt, effekt });
    gegner.narbe(punkt, 'druck', true, ziel.zone);
    this.arena.trefferEffekt(punkt, gesamt / SCHADEN_PRO_J, this, gegner, { krit: true, ergebnis: { zone: ziel.zone, schaden: gesamt, durch: null, gesamt, krit: true, effekt } });
  }

  pruefeArm(A, dt) {
    if (A.crusher) return this.crusherSchritt(A, dt);
    if (A.abklingen > 0 || !A.formen.length) return;
    const t = A.body.translation(), r = A.body.rotation();
    const qa = new THREE.Quaternion(r.x, r.y, r.z, r.w);
    const pa = new V(t.x, t.y, t.z);
    let ziel = null, form = null;
    for (const f of A.formen) {
      ziel = this.naechstesZiel(f.c.clone().applyQuaternion(qa).add(pa), qa, f.form);
      if (ziel) { form = f; break; }
    }
    if (!ziel) return;
    const punkt = form.c.clone().applyQuaternion(qa).add(pa);
    const zielMat = ziel.rt.material || { daempfung: 0 };
    if (Math.abs(A.omega) < 3) return;
    const E = 0.5 * A.I * A.omega ** 2;
    const fw = A.fw;
    const rutscht = Math.random() < fw.fehl;
    const krit = !rutscht && Math.random() < this.kritChance(A.profil) * fw.krit;
    const schaden = E * A.def.schaden * A.werte.biss * SCHADEN_PRO_J * 4 / (1 + zielMat.daempfung * 0.3) * (krit ? this.kritMal(A.profil) : 1) * fw.wucht * (rutscht ? ABRUTSCH : 1);
    A.abklingen = 0.25;
    if (rutscht) this.formMeldung(A, `${this.name}: Spitze rutscht ab`);
    const richtung = new V(0, 1, 0).applyQuaternion(qa).multiplyScalar(-Math.sign(A.omega) * A.sgn);
    if (krit) {
      // Kritischer Flip oder Schlag: zusätzlicher Stoß, der Gegner hebt ab
      const hoch = A.def.ausloesen === 'stoss' && A.rt.part.form !== 'hammer';
      const stoss = new V(richtung.x * 0.4, hoch ? 1 : 0.3, richtung.z * 0.4).add(new V(0, 0, -A.sgn).applyQuaternion(this.pose().quat).multiplyScalar(0.6)).normalize();
      ziel.body.applyImpulse(stoss.multiplyScalar(fw.stoss * ziel.bot.masse * (hoch ? 3.2 : 1.6) * (ziel.bot.wk?.stoss ?? 1) * (hoch ? ziel.bot.wk?.hub ?? 1 : 1) * (A.pneumatik ? A.kraftMal : 1)), true);
    }
    if (schaden < 0.5 && !krit) return;
    // Stumpfer Hammer: Der Getroffene kann kurz nicht lenken
    if (fw.lenk && !rutscht) ziel.bot.lenkAusBis = Math.max(ziel.bot.lenkAusBis ?? -1, this.arena.zeit + fw.lenk);
    this.trifft(ziel.bot, punkt, Math.max(schaden, 0.5), richtung, E, { profil: A.profil, krit, waffe: A });
  }

  naechstesZiel(mitte, rot, form) {
    const kandidaten = [];
    this.arena.world.intersectionsWithShape(mitte, rot, form, (col) => {
      const info = this.arena.colliderInfo.get(col.handle);
      if (info && info.bot !== this && info.bot.teamNr !== this.teamNr && info.rt.alive) kandidaten.push(info);
      return true;
    });
    let ziel = null, best = Infinity;
    for (const k of kandidaten) {
      const p = k.bot.teilWelt(k.rt);
      const dist = p.distanceTo(mitte);
      if (dist < best) { best = dist; ziel = { ...k, p }; }
    }
    return ziel;
  }

  trifft(gegner, punkt, schaden, richtung, energie, { profil = WAFFEN_PROFIL.keine, krit = false, leise = false, waffe = null, zone = null } = {}) {
    schaden *= this.tuning.waffe * SKALA * balance.global.schaden * (profil.faktor ?? 1);
    // Bauform: Der Morgenstern streut – mal Streifschuss, mal Volltreffer
    const fw = waffe?.fw;
    if (fw?.streu) schaden *= 1 + fw.streu * (Math.random() * 2 - 1);
    // Team-Combobreaker: Der Partner hat denselben Gegner gerade erst getroffen – zwingend kritisch, dazu Extra-Schaden
    const teamCombo = !leise && !!this.arena.teamComboPruefen?.(this, gegner);
    if (teamCombo) {
      if (!krit) { krit = true; schaden *= this.kritMal(profil); }
      schaden *= TEAM_COMBO.bonus;
    }
    const ergebnis = gegner.schaden(punkt, schaden, richtung, this, energie, { art: profil.art, krit, zone, zwingend: teamCombo, durchPlus: fw?.durch || 0, radMal: fw?.rad ?? 1 });
    this.statistik.treffer++;
    this.statistik.schadenAusgeteilt += ergebnis.gesamt;
    this.statistik.maxTreffer = Math.max(this.statistik.maxTreffer, energie);
    if (krit) this.statistik.krits = (this.statistik.krits || 0) + 1;
    if (ergebnis.superKrit) this.statistik.superKrits = (this.statistik.superKrits || 0) + 1;
    this.letzterTrefferAus = { t: this.arena.zeit, energie };
    this.arena.trefferEffekt(punkt, energie, this, gegner, { leise, krit, ergebnis, teamCombo, art: profil.art });
    if (!leise) this.drehzahlStoss(gegner, waffe, energie, krit, ergebnis);
    if (!leise && waffe) this.rueckschlag(waffe, profil, krit, ergebnis.gesamt);
    if (!leise && waffe && this.wk.hspinner && (waffe.zone || 'waffe') === 'waffe' && this.zonen.waffe.hp > 0) {
      // Unkontrollierte Wucht: Jeder Treffer nagt am eigenen Rotor, und manchmal verklemmt er
      const T = balance.teile;
      const selbst = Math.max(1, ergebnis.gesamt * T.hspinnerSelbst * (fw?.selbst ?? 1));
      this.schaden(this.weltPunkt(this.zonen.waffe.mitte), selbst, new V(0, 1, 0), { name: 'Eigener Rotor' }, selbst, { art: 'wucht', zone: 'waffe', selbst: true });
      if (Math.random() < T.hspinnerAusfall * (krit ? 2 : 1) * (fw?.selbst ?? 1)) {
        this.blockiertBis.waffe = this.arena.zeit + 1.5 + Math.random() * 1.5;
        for (const W of this.waffen) if (W.zone === 'waffe') W.omega *= 0.2;
        this.arena.meldung(`${this.name}: Rotor verklemmt!`, this.team);
      }
    }
  }

  // Harter Treffer: Rotoren verlieren schlagartig Drehzahl und müssen neu hochfahren. Der eigene Rotor gibt
  // seine Wucht ab, der des Getroffenen wird durchgeschüttelt. Prallen Waffe auf Waffe, trifft es beide stärker.
  drehzahlStoss(gegner, waffe, energie, krit, ergebnis) {
    const T = balance.teile;
    const rotor = waffe?.omegaFrei ? waffe : null;
    const stark = krit || ergebnis.gesamt >= T.steuerSchwelle || (rotor && energie >= T.rpmSchwelle * 0.5 * rotor.I * rotor.omegaFrei ** 2);
    if (!stark) return;
    const waffeAufWaffe = ergebnis.zone === 'waffe';
    const mal = waffeAufWaffe ? T.rpmWaffeAufWaffe : 1;
    // Schwere Formen (halt < 1) verlieren weniger Drehzahl
    // Wie viel Drehzahl bleibt, hängt an Waffe und Stufe (Trommel wenig Verlust, große Scheibe viel), schwere Bauformen halten mehr
    if (rotor && rotor.typ !== 'saege') this.drehzahlEinbruch(rotor, 1 - (1 - drehzahlWerte(rotor.typ, rotor.profil?.stufe).rest * mal) * (rotor.fw?.halt ?? 1), T.rpmStocken * (rotor.fw?.halt ?? 1));
    for (const W of gegner.waffen || []) gegner.drehzahlEinbruch(W, T.rpmGegner * mal, T.rpmStocken * (waffeAufWaffe ? 1 : 0.6));
  }

  drehzahlEinbruch(W, rest, dauer) {
    if (!W.rt?.alive || !W.omegaFrei || W.omega < 0.15 * W.omegaFrei) return;
    W.omega *= clamp(rest, 0, 1);
    W.stockenBis = Math.max(W.stockenBis || 0, this.arena.zeit + dauer);
    W.erholtBis = W.stockenBis + balance.teile.rpmErholung;
  }

  // Nach einem harten Treffer zieht der Motor erst schwach und kommt nach rpmErholung Sekunden wieder auf volle Kraft
  hochlaufFaktor(W) {
    const T = balance.teile;
    const rest = (W.erholtBis || 0) - this.arena.zeit;
    if (rest <= 0 || T.rpmErholung <= 0) return 1;
    return T.rpmHochlauf + (1 - T.rpmHochlauf) * clamp(1 - rest / T.rpmErholung, 0, 1);
  }

  // Riskante Waffen schaden sich manchmal selbst oder wirbeln den eigenen Bot herum
  rueckschlag(W, profil, krit, schaden) {
    // Die Säge schneidet viele Male pro Sekunde – Risiko pro Schnitt entsprechend kleiner
    if (!profil.risiko || Math.random() > profil.risiko * (krit ? 1.5 : 1) * (W.typ === 'saege' ? 0.25 : 1) * (W.fw?.selbst ?? 1)) return;
    const { pos, quat } = this.pose();
    const typ = profil.typ || W.typ || ARM_TYP[W.rt?.part.form];
    const av = this.body.angvel(), lv = this.body.linvel();
    const quer = new V(1, 0, 0).applyQuaternion(quat);
    const st = profil.stufe || 1;
    if (typ === 'hspinner') {
      const dreh = (Math.random() < 0.5 ? -1 : 1) * (7 + 3 * st);
      this.body.setAngvel({ x: av.x, y: av.y + dreh, z: av.z }, true);
      this.body.setLinvel({ x: lv.x * 0.3 - Math.sin(dreh) * 0.6, y: lv.y + 0.4, z: lv.z * 0.3 }, true);
    } else if (typ === 'hammer') {
      const a = quer.multiplyScalar(-(3.5 + 1 * st));
      this.body.setAngvel({ x: av.x + a.x, y: av.y, z: av.z + a.z }, true);
      this.body.setLinvel({ x: lv.x, y: lv.y + 0.8, z: lv.z }, true);
    } else {
      // Spinner, Trommel, Säge, Flipper: Hüpfer nach hinten oben
      const a = quer.multiplyScalar((W.heck ? -1 : 1) * (2.5 + 1 * st));
      this.body.setAngvel({ x: av.x + a.x, y: av.y + (Math.random() - 0.5) * 5, z: av.z + a.z }, true);
      this.body.setLinvel({ x: lv.x, y: lv.y + 0.5 + 0.2 * st, z: lv.z }, true);
    }
    const zone = W.zone || 'waffe';
    // Der Horizontalspinner schlägt oft zurück, verliert dabei aber nur halb so viel: sonst fraß ihm der Rückschlag die Waffe weg,
    // bevor er gewinnen konnte (Kampfstudie Dez. 2026: Waffe am Ende bei 18 %)
    const selbst = Math.max(2, schaden * (typ === 'hspinner' ? 0.12 : 0.25));
    const punkt = this.weltPunkt(this.zonen[zone].mitte);
    this.schaden(punkt, selbst, new V(0, 1, 0), { name: 'Rückschlag' }, selbst, { art: 'wucht', zone, selbst: true });
    this.statistik.rueckschlaege = (this.statistik.rueckschlaege || 0) + 1;
    kommentar.melde('rueckschlag', { a: this });
    this.arena.meldung(`Rückschlag! ${this.name} ${profil.rueck || 'wird herumgeworfen'} (−${Math.round(selbst)} ${ZONEN[zone].name})`, this.team);
  }

  weltPunkt(lokal) {
    const { pos, quat } = this.pose();
    return lokal.clone().applyQuaternion(quat).add(pos);
  }

  // Trefferrichtung im Bot-Koordinatensystem: 0 = vorne, 2 = rechts, 4 = hinten, 6 = links
  sektor(punkt) {
    const { pos, quat } = this.pose();
    const lokal = punkt.clone().sub(pos).applyQuaternion(quat.clone().invert());
    const winkel = Math.atan2(lokal.x, -lokal.z);
    return ((Math.round(winkel / (Math.PI / 4)) % 8) + 8) % 8;
  }

  // Schaden auf eine Sektion. Außen-Sektionen lassen einen Teil zum Innenleben durch (Akku oder Steuerung) –
  // je nach Waffe, je mehr, desto kaputter die Außenhaut, und alles, wenn sie schon weg ist.
  schaden(punkt, menge, richtung, angreifer = null, energie = 0, { art = 'wucht', krit = false, zone = null, selbst = false, zwingend = false, durchPlus = 0, radMal = 1 } = {}) {
    const id = zone || this.waehleZone(punkt, art, richtung);
    // Säge und Flamme treffen viele Male je Sekunde – je Schnitt wackelt die Deko entsprechend weniger
    if (!selbst) this.dekoSchuetteln(id, richtung, energie, krit, art === 'schnitt' || art === 'hitze' ? 0.2 : 1);
    if (id === 'links' || id === 'rechts') menge *= radMal; // Wellenschliff frisst sich in die Räder
    if (id === 'front' && !selbst) menge *= this.wk.frontSchutz ?? 1; // Schild-Keil fängt Frontreffer ab
    const z = this.zonen[id];
    const def = ZONEN[id];
    const mat = RESIST[this.zonenInfo.material] || RESIST.alu;
    const anteilVorher = this.zonenAnteil(id);
    const T = balance.teile;
    // Combo: Treffer kurz hintereinander werden härter, im Ölrausch noch etwas mehr. Nicht für Sägeschnitte: Die Säge
    // schneidet gleichmäßig, die Combo würde sie bei langem Halten immer schneller machen.
    if (!selbst && angreifer?.combo && angreifer !== this && art !== 'schnitt') menge *= comboFaktor(angreifer, this.arena.zeit);
    // Räder: offen sind sie die Schwachstelle, eingehaust halten sie viel aus
    if ((id === 'links' || id === 'rechts') && !selbst) {
      if (!krit && Math.random() < this.wk.radKrit) { krit = true; menge *= 1.6; }
      menge *= this.wk.radSchaden;
    }
    // Rammbügel: keine kritischen Treffer aufs Heck
    if (id === 'heck' && this.wk.buegel && krit && !zwingend) krit = false;
    const ereignis = { t: this.arena.zeit, typ: 'treffer', von: angreifer?.name, energie, sektor: this.sektor(punkt), zone: id, art, krit, selbst, schaden: 0, durch: null };
    // Abpraller: Schwache Treffer richten an gepanzerten Außen-Sektionen gar nichts an (Hitze und Aufprall gehen immer durch)
    if (def.aussen && !krit && !selbst && z.hp > 0 && art !== 'hitze' && art !== 'wurf'
      && menge * (mat[art] ?? 1) * panzerMinderung(z.stufe) < (this.wk.abprall[Math.min(3, z.stufe || 0)] || 0) * (art === 'schnitt' ? balance.teile.saegeAbprall * (this.wk.saegeAbprallMal ?? 1) : art === 'druck' ? balance.teile.crusherAbprall : 1)) {
      ereignis.abprall = true; ereignis.gesamt = 0;
      this.statistik.abpraller = (this.statistik.abpraller || 0) + 1;
      this.ereignisse.push(ereignis);
      return { zone: id, schaden: 0, durch: null, gesamt: 0, krit: false, effekt: null, abprall: true };
    }
    let gesamt = 0;
    const treffe = (zid, roh, geschuetzt = false) => {
      const zz = this.zonen[zid];
      if (zz.hp <= 0) return 0;
      // Kein Ein-Treffer-K.o.: ein Treffer nimmt höchstens einen Teil einer Sektion (Balance: trefferMax, kritisch kritMax)
      // Schlägt ein Treffer durch eine noch heile Außenhaut zu Akku oder Steuerung durch, gilt eine engere Grenze
      // (innenMax, kritisch innenKritMax): Starke Waffen sollen das Innenleben durch die Hülle hindurch nur zermürben.
      // Ist die Hülle davor weg, liegt das Innenleben frei – dann geht es wieder schnell.
      const g = balance.global;
      roh = Math.min(roh, zz.max * (geschuetzt ? (krit ? g.innenKritMax : g.innenMax) : (krit ? g.kritMax : g.trefferMax)));
      const d = Math.min(zz.hp, roh);
      zz.hp -= roh;
      zz.schaden += d;
      zz.treffer++;
      gesamt += d;
      this.zonenOptik(zid);
      if (zz.hp <= 0) this.zoneZerstoert(zid, richtung, angreifer);
      return d;
    };
    const faktor = (def.aussen ? mat[art] ?? 1 : 1) * panzerMinderung(z.stufe);
    // Glückstreffer: Ein kritischer Treffer kann die Sektion auf einen Schlag ausschalten. Je mehr er ohnehin
    // wegnehmen würde, desto wahrscheinlicher – Panzerung macht ihn seltener.
    const superKrit = krit && !selbst && !!angreifer?.zonen && z.hp > 0 && !this.schutzHaelt(id) && Math.random() < this.superKritChance(id, menge * faktor);
    ereignis.schaden = treffe(id, menge * faktor);
    // Durchschlag ins Innenleben
    if (def.aussen && !selbst) {
      let anteil = anteilVorher <= 0 ? T.offenDurch : DURCHSCHLAG[art] + durchPlus + 0.45 * (1 - anteilVorher) + (krit ? balance.global.kritDurch : 0);
      if (id === 'links' || id === 'rechts') anteil *= 0.6; // Räder sitzen weit außen
      const innen = ['akku', 'steuerung'].filter((x) => this.zonen[x].hp > 0)
        .sort((a, b) => this.zonen[a].mitte.distanceTo(z.mitte) - this.zonen[b].mitte.distanceTo(z.mitte));
      if (innen.length && anteil > 0.05) {
        const ziel = innen.length > 1 && Math.random() < 0.35 ? innen[1] : innen[0];
        // Was durchgeht, muss noch durch die Außenhaut: Material und Panzerung bremsen es je zur Hälfte (ist sie weg, nichts)
        const huelle = anteilVorher <= 0 ? 1 : (0.5 + 0.5 * (mat[art] ?? 1)) * (0.5 + 0.5 * panzerMinderung(z.stufe));
        const d = treffe(ziel, menge * Math.min(1, anteil) * huelle * panzerMinderung(this.zonen[ziel].stufe), anteilVorher > 0);
        if (d > 0) ereignis.durch = { zone: ziel, schaden: d };
      }
    }
    ereignis.gesamt = gesamt;
    // Harter Treffer: einfache Steuerungen verlieren kurz die Lenkung
    if (!selbst && gesamt >= T.steuerSchwelle && this.wk.steuerAus > 0) this.lenkAusBis = this.arena.zeit + this.wk.steuerAus;
    // Kritische Treffer haben je Sektion eine eigene Folge
    let effekt = null;
    if (superKrit && z.hp > 0) effekt = this.superKritEffekt(id, richtung, angreifer);
    if (effekt) ereignis.superKrit = true;
    else if (krit && !selbst) {
      effekt = this.kritEffekt(id, richtung, angreifer);
      // Nur ein kräftiger Durchschlag hat auch im Innenleben Folgen
      if (!effekt && ereignis.durch && ereignis.durch.schaden >= 4) effekt = this.kritEffekt(ereignis.durch.zone, richtung, angreifer);
    }
    // Platte hängt lose, sobald sie fast durch ist; ein angeschlagener Akku fängt Feuer
    if (def.aussen && z.hp > 0 && !z.lose && this.zonenAnteil(id) < 0.3) this.loseMachen(id);
    if (this.zonen.akku.hp > 0 && this.zonenAnteil('akku') < 0.25 && !this.brennt() && ereignis.durch?.zone === 'akku') this.entzuenden();
    if (ereignis.schaden >= 1.5 && !selbst) this.narbe(punkt, art, krit, id);
    ereignis.effekt = effekt;
    this.ereignisse.push(ereignis);
    if (!selbst) this.letzterTrefferEin = ereignis;
    // Beulen: Außenteile verbiegen sich sichtbar
    if (def.aussen && ereignis.schaden > 4 && z.beulen < 0.3) {
      for (const t of z.teile) {
        if (t.art !== 'form' || istRotor(t.part) || istArm(t.part)) continue;
        const b = Math.min(0.06, ereignis.schaden / 400);
        t.obj.rotation.x += (Math.random() - 0.5) * b;
        t.obj.rotation.z += (Math.random() - 0.5) * b;
      }
      z.beulen += ereignis.schaden / 400;
    }
    return { zone: id, schaden: ereignis.schaden, durch: ereignis.durch, gesamt, krit, effekt, superKrit: !!ereignis.superKrit };
  }

  // Deko ist nur angeklebt: Jeder Treffer und jeder harte Zusammenstoß an ihrer Sektion kann sie abschlagen – auch einer,
  // der an der Panzerung abprallt. Wucht und Krit machen es wahrscheinlicher. So sieht ein Bot nach ein paar Runden
  // ramponiert aus, ohne dass es ihn etwas kostet. (Bis 2026-12-11 hielt Deko, solange ihr Träger hielt.)
  dekoSchuetteln(id, richtung, energie = 0, krit = false, mal = 1) {
    const teile = this.zonen?.[id]?.teile;
    if (!teile) return;
    const T = balance.teile;
    const p = Math.min(0.85, T.dekoAb * mal * (1 + energie / T.dekoWucht) * (krit ? 2 : 1));
    for (const t of teile) if (t.alive && t.deko && Math.random() < p) this.zerstoere(t, richtung, 'abgetrennt', false);
  }

  // Ist an der Sektion kein Blech mehr (zerstört oder mit abgetrennt), fliegt die restliche Deko ohnehin mit ab.
  dekoMitnehmen(id, richtung) {
    const teile = this.zonen?.[id]?.teile;
    if (!teile || teile.some((t) => t.alive && !t.deko && t.art === 'form' && !istRotor(t.part) && !istArm(t.part))) return;
    for (const t of teile) if (t.alive && t.deko) this.zerstoere(t, richtung, 'abgetrennt', false);
  }

  loseMachen(id) {
    const z = this.zonen[id];
    if (z.lose || z.hp <= 0) return;
    z.lose = true;
    for (const t of z.teile) if (t.art === 'form' && !istRotor(t.part) && !istArm(t.part)) t.ruhe = t.obj.rotation.clone();
    this.arena.meldung(`${this.name}: ${ZONEN[id].name} hängt lose`, this.team);
  }

  entzuenden(dauer = 6) {
    if (this.zonen.akku.hp <= 0) return;
    this.brandBis = this.arena.zeit + dauer;
    this.arena.meldung(`${this.name}: Akku brennt!`, this.team);
  }

  // Chance, dass ein kritischer Treffer zum Glückstreffer wird: Grundchance plus Wucht (Anteil der Sektion, den er
  // wegnehmen würde), geteilt durch die Panzerung. Eine Säge mit 5 % je Schnitt landet selten einen, eine Axt oft.
  superKritChance(id, roh) {
    const z = this.zonen[id], g = balance.global;
    const wucht = Math.min(1, roh / Math.max(1, z.max));
    return ((g.superBasis ?? 0) + (g.superWucht ?? 0) * wucht) * [1, 0.8, 0.6, 0.45][Math.min(3, z.stufe || 0)];
  }

  // Glückstreffer: Die getroffene Sektion fällt sofort aus. Akku und Steuerung gehen dabei nicht ganz kaputt –
  // ein Glückstreffer soll den Kampf drehen, aber nicht auf der Stelle beenden.
  superKritEffekt(id, richtung, angreifer) {
    const z = this.zonen[id];
    if (id === 'akku' || id === 'steuerung') {
      const rest = z.max * 0.15;
      if (z.hp > rest) { z.schaden += z.hp - rest; z.hp = rest; this.zonenOptik(id); }
      if (id === 'akku') { this.entzuenden(8); return 'Akku fast hinüber und in Flammen'; }
      this.aussetzerBis = this.arena.zeit + 3;
      return 'Steuerung fast hinüber';
    }
    const vorher = this.wk.allrad && (id === 'links' || id === 'rechts');
    z.schaden += z.hp;
    this.zoneZerstoert(id, richtung, angreifer);
    if (id === 'waffe') return 'Waffe ausgeschaltet';
    if (id === 'links' || id === 'rechts') return vorher ? `Antrieb ${id} weggerissen – Notlauf` : `Antrieb ${id} weggerissen`;
    if (id === 'deckel') return 'Deckel weggesprengt – Innenleben liegt frei';
    return `${ZONEN[id].name} weggesprengt`;
  }

  // Vollverkleidung hält die Räder dahinter heil, solange die Seite noch nicht lose hängt (unter 30 %)
  radGeschuetzt(id) {
    const z = this.zonen[id];
    return (id === 'links' || id === 'rechts') && (this.wk.radschutz || 0) >= 2 && z.hp > 0 && !z.lose;
  }

  // Panzerung fängt erst einmal ab: Eine gepanzerte Außen-Sektion über 50 % (oder eine Seite hinter intakter
  // Vollverkleidung) lässt sich nicht per Glückstreffer auf einen Schlag wegsprengen
  schutzHaelt(id) {
    const z = this.zonen[id];
    return ZONEN[id].aussen && ((z.stufe || 0) >= 1 && this.zonenAnteil(id) >= 0.5 || this.radGeschuetzt(id));
  }

  // Krit-Tabelle: Was ein kritischer Treffer in der jeweiligen Sektion anrichtet. Gibt einen kurzen Text zurück.
  kritEffekt(id, richtung, angreifer) {
    const z = this.zonen[id], t = this.arena.zeit;
    if (z.hp <= 0) return null;
    if (id === 'links' || id === 'rechts') {
      // Hinter intakter Vollverkleidung kommt der Krit nicht ans Rad
      if (this.radGeschuetzt(id)) return null;
      // Offene Räder verbiegen sofort, Panzerung fängt das meist ab
      if (Math.random() > [1, 0.7, 0.4, 0.15][z.stufe]) return null;
      z.verbogen = (z.verbogen || 0) + 1;
      if (z.verbogen === 1) return `Rad ${id} verbogen`;
      const rad = this.raeder.find((r) => r.rt.alive && (r.seite < 0) === (id === 'links'));
      if (!rad) return null;
      this.zerstoere(rad.rt, richtung, 'zerstoert', true);
      return `Rad ${id} abgerissen`;
    }
    if (id === 'waffe' || (id === 'heck' && this.waffen.some((W) => W.zone === 'heck' && W.rt.alive))) {
      this.blockiertBis[id] = t + 3;
      for (const W of this.waffen) if (W.zone === id) W.omega = 0;
      return 'Waffe blockiert';
    }
    if (id === 'deckel') {
      if (this.zonenAnteil('deckel') < 0.5) { this.zoneZerstoert('deckel', richtung, angreifer); return 'Deckel weggerissen'; }
      this.loseMachen('deckel');
      return 'Deckel aufgehebelt';
    }
    if (id === 'front' || id === 'heck') {
      if (z.stufe <= 0) { this.loseMachen(id); return `${ZONEN[id].name} aufgerissen`; }
      z.stufe--;
      this.zonenInfo.panzer[id] = z.stufe;
      return 'Panzerplatte abgesprengt';
    }
    if (id === 'steuerung') { this.aussetzerBis = t + 2; return 'Steuerung setzt aus'; }
    if (id === 'akku') { this.entzuenden(7); return 'Akku brennt'; }
    return null;
  }

  // Spuren je Waffe: Säge = glühender Schnitt, Rotor = herausgerissenes Stück, Axt = Loch, Crusher = Delle, Wurf = Schrammen
  narbe(punkt, art, krit, zone) {
    const { pos, quat } = this.pose();
    const Z = this.zonenInfo;
    const l = punkt.clone().sub(pos).applyQuaternion(quat.clone().invert());
    const hx = Z.B * MM / 2, hz = Z.L * MM / 2, oben = Z.oben * MM;
    l.x = clamp(l.x, -hx, hx); l.z = clamp(l.z, -hz, hz); l.y = clamp(l.y, -0.02, oben);
    // Auf die nächste Außenfläche schieben
    const aufDeckel = zone === 'deckel' || art === 'schlag' || art === 'druck';
    let normal;
    if (aufDeckel) { l.y = oben + 0.0015; normal = new V(0, 1, 0); }
    else if (hx - Math.abs(l.x) < hz - Math.abs(l.z)) { l.x = Math.sign(l.x || 1) * (hx + 0.0015); normal = new V(Math.sign(l.x), 0, 0); }
    else { l.z = Math.sign(l.z || -1) * (hz + 0.0015); normal = new V(0, 0, Math.sign(l.z)); }
    const g = (krit ? 2.4 : 1.6) * (0.8 + Math.random() * 0.5);
    let geo, glut = 0, farbe = '#0d0b09';
    if (art === 'schnitt') { geo = new THREE.BoxGeometry(0.03 * g, 0.0016, 0.002); glut = 1; }
    else if (art === 'schlag') geo = new THREE.CylinderGeometry(0.006 * g, 0.004 * g, 0.002, 7);
    else if (art === 'druck') geo = new THREE.TorusGeometry(0.008 * g, 0.0018, 5, 10);
    else if (art === 'wurf') { geo = new THREE.BoxGeometry(0.022 * g, 0.001, 0.0012); farbe = '#c9c2b4'; }
    else { geo = new THREE.DodecahedronGeometry(0.007 * g, 0); glut = 0.5; }
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.9, metalness: 0.2, emissive: '#ff5a14', emissiveIntensity: glut * 3 }));
    m.position.copy(l);
    // Flach auf die Fläche legen und zufällig drehen
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), normal).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), Math.random() * Math.PI));
    if (art === 'druck') m.rotateX(Math.PI / 2);
    if (art === 'wucht') m.scale.set(1, 0.35, 1);
    this.root.add(m);
    this.narben.push({ m, glut: glut * 3, zone });
    if (this.narben.length > 40) { const alt = this.narben.shift(); this.root.remove(alt.m); alt.m.geometry.dispose(); }
  }

  // Eine Sektion ist hin: ihre Teile fliegen ab; Akku oder Steuerung weg heißt K.o.
  zoneZerstoert(id, richtung, angreifer) {
    const z = this.zonen[id];
    z.hp = 0;
    this.ereignisse.push({ t: this.arena.zeit, typ: 'zone', zone: id, von: angreifer?.name });
    this.arena.meldung(`${this.name}: ${ZONEN[id].name} zerstört`, this.team);
    // Akku und Steuerung bedeuten K.o. – das sagt der Kommentar beim Kampfende
    if (id !== 'akku' && id !== 'steuerung' && !this.istHaus) kommentar.melde('sektion', { z: this, sek: id });
    this.arena.tonZerstoert?.();
    // Allrad: Das hintere Rad der Seite hält – der Bot schleppt sich im Notlauf weiter
    const bleibt = (t) => this.wk.allrad && (id === 'links' || id === 'rechts') && /^rad-1-/.test(t.part.id);
    for (const t of z.teile) if (t.alive && !bleibt(t)) this.zerstoere(t, richtung, 'zerstoert', true);
    // Die Spuren auf der Platte gehen mit ihr
    this.narben = this.narben.filter((n) => (n.zone === id ? (this.root.remove(n.m), false) : true));
    if ((id === 'akku' || id === 'steuerung') && !this.ko) this.ko = { code: id, t: this.arena.zeit };
    if (id === 'waffe') for (const W of this.waffen) if (W.zone === 'waffe') W.omega = 0;
  }

  // Harte Landung nach einem Wurf oder Flug: Schaden an der Seite, auf der der Bot aufschlägt
  landungPruefen(gegner) {
    const vy = this.body.linvel().y;
    if (vy < this.fallV) { this.fallV = vy; return; }
    if (vy < -0.5) return;
    const fall = -this.fallV;
    this.fallV = 0;
    if (fall < 2.3) return;
    const { pos, quat } = this.pose();
    const unten = new V(0, -1, 0).applyQuaternion(quat.clone().invert());
    let zone = unten.y > 0.3 ? 'deckel' : unten.x > 0.5 ? 'rechts' : unten.x < -0.5 ? 'links' : unten.z < -0.5 ? 'front' : unten.z > 0.5 ? 'heck' : (Math.random() < 0.5 ? 'links' : 'rechts');
    const wurf = this.geworfenVon && this.arena.zeit - this.geworfenVon.t < 6 ? this.geworfenVon.bot : null;
    this.geworfenVon = null;
    const menge = ((fall - 2) * balance.teile.fallSchaden + Math.max(0, fall - 3.5) ** 2 * balance.teile.fallExtra) * (wurf ? balance.teile.flipperFall : 1) * balance.global.schaden;
    const verursacher = wurf || (gegner.letzterTrefferAus && this.arena.zeit - gegner.letzterTrefferAus.t < 2.5 ? gegner : (gegner.arm?.aktiv ? gegner : null));
    const punkt = pos.clone().add(new V(0, -0.03, 0));
    // „Schaden gesamt“ gilt auch hier – sonst blieben Flipper-Kämpfe kurz, egal wie man ihn stellt
    // Nach einem Flipper-Wurf schüttelt der Aufprall auch das Innenleben durch: mehr geht bis zu Akku und Steuerung
    const r = this.schaden(punkt, menge, new V(0, 1, 0), verursacher || { name: 'Aufprall' }, menge, { art: 'wurf', zone, durchPlus: wurf ? balance.teile.flipperDurch : 0 });
    if (verursacher) verursacher.statistik.schadenAusgeteilt += r.gesamt;
    this.arena.trefferEffekt(punkt, menge * 2, verursacher || { name: 'Aufprall', team: 'info' }, this, { ergebnis: r, aufprall: true });
  }

  // Nach jedem Verlust: Teile ohne Verbindung zum Rest fallen ab
  pruefeZusammenhang(richtung) {
    const { nachbarn, wurzel } = this.stats.verbindung;
    const lebend = new Set(this.teile.filter((t) => t.alive && !t.deko).map((t) => t.part.id));
    let start = lebend.has(wurzel) ? wurzel : null;
    if (!start) {
      // Neuer Kern: das schwerste noch lebende Strukturteil, sonst irgendein Teil mit Akku-Verbindung
      const kern = this.teile.filter((t) => t.alive && !t.deko && t.art === 'form').sort((a, b) => b.masse - a.masse)[0];
      start = kern?.part.id;
      this.stats.verbindung.wurzel = start;
    }
    if (!start) return;
    const erreicht = new Set();
    const stapel = [start];
    while (stapel.length) {
      const id = stapel.pop();
      if (erreicht.has(id) || !lebend.has(id)) continue;
      erreicht.add(id);
      stapel.push(...(nachbarn.get(id) || []));
    }
    for (const t of this.teile) {
      if (t.alive && !t.deko && !erreicht.has(t.part.id)) {
        this.ereignisse.push({ t: this.arena.zeit, typ: 'abgetrennt', id: t.part.id, name: t.info.name, art: t.art });
        this.zerstoere(t, richtung, 'abgetrennt', false);
      }
    }
  }

  zerstoere(rt, richtung = new V(0, 1, 0), grund = 'zerstoert', kaskade = true) {
    if (!rt.alive) return;
    const { R, world } = this.arena;
    rt.alive = false;
    if (grund === 'zerstoert') rt.hp = 0;
    for (const c of rt.colliders) {
      this.arena.colliderInfo.delete(c.handle);
      world.removeCollider(c, true);
    }
    rt.colliders = [];
    const { pos, quat } = this.pose();
    const lv = this.body.linvel();
    const kick = richtung.clone().multiplyScalar(1.5 + Math.random()).add(new V((Math.random() - 0.5), 1 + Math.random(), (Math.random() - 0.5)));

    const armWeg = rt.art === 'arm' ? this.arme.find((x) => x.rt === rt && x.body) : null;
    if (armWeg) {
      // Arm wird zum Trümmerteil: Gelenk lösen, Kollision umstellen
      world.removeImpulseJoint(armWeg.gelenk, true);
      for (const c of rt.armCollider) {
        this.arena.colliderInfo.delete(c.handle);
        c.setCollisionGroups(TRUEMMER_GRUPPEN);
      }
      armWeg.body.setLinvel({ x: lv.x + kick.x, y: lv.y + kick.y, z: lv.z + kick.z }, true);
      this.arena.truemmer.push({ body: armWeg.body, gruppe: armWeg.gruppe });
      armWeg.body = null;
      this.root.remove(rt.obj);
      const g = new THREE.Group();
      g.add(rt.obj);
      rt.obj.position.set(0, 0, 0);
      this.arena.szene.add(g);
      const welt = rt.centerLokal.clone().applyQuaternion(quat).add(pos);
      const gb = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(welt.x, welt.y, welt.z).setRotation(quat));
      world.createCollider(R.ColliderDesc.cuboid(0.015, 0.015, 0.015).setMass(Math.max(rt.masse - rt.info.masseMaterial / 1000, 0.01)).setCollisionGroups(TRUEMMER_GRUPPEN), gb);
      this.arena.truemmer.push({ body: gb, gruppe: g });
    } else {
      const welt = rt.centerLokal.clone().applyQuaternion(quat).add(pos);
      this.root.remove(rt.obj);
      const gruppe = new THREE.Group();
      gruppe.add(rt.obj);
      rt.obj.position.set(0, 0, 0);
      this.arena.szene.add(gruppe);
      const ext = rt.quader[0].ext.map((v) => Math.max(v * MM / 2, 0.003));
      const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(welt.x, welt.y, welt.z).setRotation(quat).setCcdEnabled(true));
      world.createCollider(R.ColliderDesc.cuboid(...ext).setMass(Math.max(rt.masse, 0.003)).setFriction(0.5).setRestitution(0.2).setCollisionGroups(TRUEMMER_GRUPPEN), body);
      body.setLinvel({ x: lv.x + kick.x, y: lv.y + kick.y, z: lv.z + kick.z }, true);
      const W = this.waffen.find((x) => x.rt === rt);
      if (W) {
        body.setAngvel(W.achseLokal.clone().applyQuaternion(quat).multiplyScalar(Math.min(W.omega, 120)), true);
      } else {
        body.setAngvel({ x: (Math.random() - 0.5) * 20, y: (Math.random() - 0.5) * 20, z: (Math.random() - 0.5) * 20 }, true);
      }
      this.arena.truemmer.push({ body, gruppe });
    }

    if (!rt.deko) {
      this.statistik.verloren.push(rt.info.name);
      if (grund === 'zerstoert') this.ereignisse.push({ t: this.arena.zeit, typ: 'zerstoert', id: rt.part.id, name: rt.info.name, art: rt.art });
    }
    for (const W of this.waffen) if (W.rt === rt) W.omega = 0;
    this.massePunkte();
    if (!rt.deko) this.dekoMitnehmen(rt.part.zone, richtung);
    if (kaskade && !rt.deko) this.pruefeZusammenhang(richtung);
  }

  // ---------- Darstellung ----------
  sync(dt) {
    const { pos, quat } = this.pose();
    this.root.position.copy(pos);
    this.root.quaternion.copy(quat);
    const zeit = this.arena.zeit || 0;
    for (const r of this.raeder) {
      const rad = r.rt.obj.userData.rad;
      if (!r.rt.alive || !rad) continue;
      rad.rotation.x = -r.dreh;
      // Angeschlagene Räder eiern, verbogene deutlich
      const z = this.zonen[r.seite < 0 ? 'links' : 'rechts'];
      const a = Math.max(0, z.hp) / z.max;
      const eiern = z.verbogen ? 0.32 : a < 0.6 ? (0.6 - a) * 0.4 : 0;
      rad.rotation.z = eiern * Math.sin(r.dreh);
      rad.rotation.y = eiern * Math.cos(r.dreh) * 0.6;
    }
    // Lose Platten klappern – im Fahren stärker
    const lv = this.body.linvel();
    const tempo = Math.hypot(lv.x, lv.z);
    for (const z of Object.values(this.zonen)) {
      if (!z.lose || z.hp <= 0) continue;
      z.teile.forEach((t, i) => {
        if (!t.alive || !t.ruhe) return;
        const amp = 0.035 + Math.min(0.09, tempo * 0.07);
        t.obj.rotation.x = t.ruhe.x + Math.sin(zeit * 34 + i * 2.1) * amp;
        t.obj.rotation.z = t.ruhe.z + Math.sin(zeit * 27 + i * 1.3) * amp * 0.7 + 0.06;
      });
    }
    // Glühende Schnitte kühlen ab
    for (const n of this.narben) {
      if (n.glut <= 0) continue;
      n.glut = Math.max(0, n.glut - dt * 1.2);
      n.m.material.emissiveIntensity = n.glut;
    }
    for (const W of this.waffen) {
      // Sichtbare Drehung begrenzt, sonst flimmert es (Stroboskop-Effekt)
      if (W.rt.alive && W.rt.obj.userData.spinner) W.rt.obj.userData.spinner.rotation.y += Math.min(W.omega, 38) * dt * W.rt.obj.userData.spinVorzeichen * (W.drehsinn || 1);
    }
    this.klappeZeigen();
    for (const A of this.arme) {
      if (!A.body) continue;
      const t = A.body.translation(), r = A.body.rotation();
      A.gruppe.position.set(t.x, t.y, t.z);
      A.gruppe.quaternion.set(r.x, r.y, r.z, r.w);
    }
  }

  // Aufrichter-Klappe: aufschwenken, kurz halten, wieder einklappen (nur Optik, die Physik macht aufrichtenSchritt)
  klappeZeigen() {
    const A = this.aufrichter, teil = A.teil;
    if (!teil?.alive || !A.klappe) return;
    const K = A.klappe, e = (this.arena.zeit || 0) - K.t0;
    let w;
    if (e < K.auf) { const x = e / K.auf; w = K.ruck ? 1 - (1 - x) ** 3 : x * x * (3 - 2 * x); }
    else if (e < K.auf + K.halten) w = 1;
    else if (e < K.auf + K.halten + K.zu) { const x = (e - K.auf - K.halten) / K.zu; w = 1 - x * x * (3 - 2 * x); }
    else { w = 0; A.klappe = null; }
    teil.obj.userData.aufrichter.setze(w * K.winkel);
  }

  entfernen() {
    this.arena.szene.remove(this.root);
    for (const A of this.arme) this.arena.szene.remove(A.gruppe);
  }
}
