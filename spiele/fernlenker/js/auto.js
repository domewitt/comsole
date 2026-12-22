// Ein ferngesteuerter Buggy: Modell (Karosse, Stollenreifen, Federung, Antenne) und Fahrphysik.
// Gerechnet wird in Einheiten: Das Auto ist 2,4 lang. Vorne ist +z im Modell, der Winkel dreht um die Hochachse.
import { fallkraft } from './flug.js';
import * as THREE from 'three';
import * as T from './textur.js';
import { finde, punktBei } from './strecken.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { umbauen } from './zimmer.js';
import { musterMaterial } from './muster.js';
import { BAU, DRECK, anbauteile, faehnchen, lackMaterial, lichter, nummernBild, reifenschrift } from './autoteile.js';

// Version 1.7: deutlich schneller als 1.6 (vmax 23,5) und rutschiger, Drift lädt einen Turbo auf
export const PHYSIK = {
  vmax: 29, beschl: 27, bremse: 44, rueckMax: 10, lenkung: 3.0, grip: 9.5, schwere: 30,
  turboMax: 43, drift: 0.86, radius: 1.2, randAb: 0.5,
};

// Die Autos zur Auswahl. Werte sind Faktoren auf PHYSIK.
// gelaende: wie viel Tempo neben der Fahrbahn bleibt, masse: wer bei Stößen wen wegschiebt.
export const AUTOTYPEN = [
  { id: 'buggy', name: 'Stoppel', art: 'Buggy', text: 'Allrounder: kann alles ein bisschen.',
    vmax: 1, beschl: 1, grip: 1, drift: 1, lenk: 1, masse: 1, gelaende: 0.55, boost: 1, },
  { id: 'pfeil', name: 'Pfeil', art: 'Flachmann', text: 'Höchstes Tempo, zieht aber träge an und rutscht viel.',
    vmax: 1.09, beschl: 0.9, grip: 0.9, drift: 1.12, lenk: 0.93, masse: 0.85, gelaende: 0.45, boost: 1, },
  { id: 'kart', name: 'Wiesel', art: 'Kart', text: 'Spritzig und wendig, klebt in Kurven, oben raus etwas langsamer.',
    vmax: 0.95, beschl: 1.2, grip: 1.15, drift: 0.9, lenk: 1.18, masse: 0.75, gelaende: 0.5, boost: 0.9, },
  { id: 'schlitten', name: 'Schlitten', art: 'Drifter', text: 'Bricht leicht aus und holt aus jedem Drift einen dicken Turbo.',
    vmax: 1.01, beschl: 1, grip: 0.8, drift: 1.3, lenk: 1.1, masse: 0.95, gelaende: 0.5, boost: 1.6, },
  { id: 'brummer', name: 'Brocken', art: 'Monstertruck', text: 'Schwer und hoch: schiebt alle weg, fährt im Gelände fast ungebremst.',
    vmax: 0.96, beschl: 1.06, grip: 1.02, drift: 0.8, lenk: 0.9, masse: 1.7, gelaende: 0.85, boost: 0.8, },
];
export const autoTyp = (id) => AUTOTYPEN.find((t) => t.id === id) || AUTOTYPEN[0];

// ---------- Modelle aus Blender (werkzeug/fernlenker-autos) ----------
// Je Autotyp eine Vorlage: Karosse (gefedert), Fahrwerk, vier Räder, Antenne. Alles außer Lack und Scheiben steckt in einem
// gemeinsamen Eckpunkt-Material (muster.js), so kostet ein Auto nur rund ein Dutzend Zeichenaufrufe.
const vorlagen = new Map(), teileGeo = {};
let schattenTex = null, allesMat = null;
export async function autosLaden() {
  const lader = new GLTFLoader(); lader.setMeshoptDecoder(MeshoptDecoder); allesMat = musterMaterial({ side: THREE.DoubleSide }, 0); allesMat.userData.spiegelt = true; allesMat.envMapIntensity = 0.6;
  await Promise.all(AUTOTYPEN.map(async (t) => {
    const { scene } = await lader.loadAsync(`./autos/${t.id}.glb`); scene.updateMatrixWorld(true); const knoten = {};
    for (const n of ['karosse', 'antenne', 'nummer', 'nummer_seite_l', 'nummer_seite_r', 'chassis', 'rad_vl', 'rad_vr', 'rad_hl', 'rad_hr']) {
      const o = scene.getObjectByName(n); if (!o) continue;
      const inv = o.matrixWorld.clone().invert(), topf = { alles: [], lack: [], glas: [], roh: null };
      o.traverse((m) => { if (!m.isMesh) return; for (let p = m; p && p !== o; p = p.parent) if (knotenName(p.name)) return; // gehört zu einem Unterteil
        const rel = inv.clone().multiply(m.matrixWorld);
        if (n.startsWith('nummer')) { topf.roh = nummernBild(m.geometry, m.matrixWorld, n); return; }
        const g = umbauen(m.geometry, m.material, rel); topf[m.material.name === 'Lack' ? 'lack' : m.material.name === 'Scheibe' ? 'glas' : 'alles'].push(g); });
      if (n === 'karosse' && topf.lack.length) { const g = anbauteile(t.id, topf.lack.length > 1 ? mergeGeometries(topf.lack) : topf.lack[0]); if (g) topf.alles.push(g); }
      if (n.startsWith('rad_') && topf.alles.length) { const g = reifenschrift(topf.alles.length > 1 ? mergeGeometries(topf.alles) : topf.alles[0], t.id); if (g) topf.alles.push(g); }
      const fertig = (l) => { if (!l.length) return null; const g = l.length > 1 ? mergeGeometries(l) : l[0]; g.userData.geteilt = true; return g; };
      if (topf.roh) topf.roh.userData.geteilt = true;
      knoten[n] = { ort: new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), alles: fertig(topf.alles), lack: fertig(topf.lack), glas: fertig(topf.glas), roh: topf.roh };
    }
    vorlagen.set(t.id, knoten);
  }));
}
const knotenName = (n) => /^(antenne|nummer|nummer_seite_[lr])$/.test(n);

const BANDE_REIBUNG = 0.6; // Anteil des Tempos je Sekunde, den Schrammen an der Bande kostet: mit Vollgas bleiben gut 90 %

export function baueModell(farbe, nummer, qualitaet = 1, typ = AUTOTYPEN[0], mensch = false) {
  if (!schattenTex) {
    schattenTex = T.schattenFleck();
    teileGeo.schatten = new THREE.PlaneGeometry(2.8, 3.7).rotateX(-Math.PI / 2); teileGeo.schild = new THREE.SphereGeometry(2.25, 24, 16); teileGeo.ring = new THREE.RingGeometry(1.75, 2.1, 40).rotateX(-Math.PI / 2);
    for (const g of Object.values(teileGeo)) g.userData.geteilt = true;
  }
  const K = vorlagen.get(typ.id), wirft = qualitaet > 0, wurzel = new THREE.Group(); wurzel.rotation.order = 'YXZ'; // erst drehen, dann nicken
  const aufbau = new THREE.Group(); wurzel.add(aufbau); // aufbau federt und neigt sich
  const lack = lackMaterial(farbe, nummer, typ, qualitaet);
  const glas = new THREE.MeshStandardMaterial({ color: '#0e1a26', roughness: 0.05, metalness: 0.3, envMapIntensity: 1.6 }); for (const m of [lack, glas]) m.userData.spiegelt = true;
  const stecke = (k, eltern, weg = null) => { const v = K[k]; if (!v) return null; const g = new THREE.Group(); g.position.copy(v.ort); if (weg) g.position.sub(weg);
    for (const [geo, mat] of [[v.alles, allesMat], [v.lack, lack], [v.glas, glas]]) if (geo) { const m = new THREE.Mesh(geo, mat); m.castShadow = wirft; m.receiveShadow = true; g.add(m); }
    eltern.add(g); return g; };
  stecke('karosse', aufbau); stecke('chassis', wurzel);
  const antenne = stecke('antenne', aufbau) || new THREE.Group();
  const nm = new THREE.MeshStandardMaterial({ map: T.startNummer(nummer, farbe), roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const n of ['nummer', 'nummer_seite_l', 'nummer_seite_r']) if (K[n]?.roh) { const m = new THREE.Mesh(K[n].roh, nm); aufbau.add(m); }
  const raeder = ['rad_vl', 'rad_vr', 'rad_hl', 'rad_hr'].map((n) => { const lenk = new THREE.Group(); lenk.position.copy(K[n].ort); wurzel.add(lenk); const dreh = stecke(n, lenk, K[n].ort); return { lenk, dreh, vorne: n[4] === 'v', x: K[n].ort.x, y: K[n].ort.y, z: K[n].ort.z }; });
  const licht = lichter(typ.id, aufbau, wurzel); if (mensch) faehnchen(antenne, farbe, nummer);
  // Weicher Schatten direkt darunter (sieht man auch ohne Schattenwurf)
  const fleck = new THREE.Mesh(teileGeo.schatten, new THREE.MeshBasicMaterial({ map: schattenTex, transparent: true, depthWrite: false, opacity: 0.8 })); fleck.renderOrder = 1;
  // Farbiger Ring unter Autos von Menschen, damit man sich in der Gesamtansicht schnell findet
  const ring = new THREE.Mesh(teileGeo.ring, new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(1.6), transparent: true, opacity: 0.85, depthWrite: false })); ring.renderOrder = 2; ring.visible = false; fleck.add(ring);
  const schild = new THREE.Mesh(teileGeo.schild, new THREE.MeshStandardMaterial({ color: '#7fe3ff', emissive: '#3fb6ff', emissiveIntensity: 1.2, transparent: true, opacity: 0.28, depthWrite: false })); schild.position.y = 0.8; schild.visible = false; wurzel.add(schild);
  return { wurzel, aufbau, raeder, antenne, fleck, schild, lack, ring, licht, bau: BAU[typ.id], radR: K.rad_vl.ort.y };
}

// ---------- Ein Auto im Rennen ----------
export class Auto {
  constructor(opt) {
    Object.assign(this, {
      id: opt.id, name: opt.name, farbe: opt.farbe, nummer: opt.nummer, ki: !!opt.ki, mein: !!opt.mein, platz: opt.platz ?? 0,
      x: 0, y: 0, z: 0, winkel: 0, vx: 0, vz: 0, vy: 0, boden: true, gier: 0, lenkSicht: 0,
      i: 0, s: 0, quer: 0, hoehe: 0, aufStrasse: true, laengs: 0,
      runde: 0, fertig: false, zielZeit: 0, rundenStart: 0, besteRunde: 0, letzteRunde: 0,
      items: [], dreh: 0, drift: 0, driftZeit: 0, driftHin: false, drehRichtung: 1, turbo: 0, schild: 0, stoer: 0, schutz: 0, wurf: 0,
      steckt: 0, zuletztS: 0, falsch: 0,
      // Sicht
      federNick: 0, federRoll: 0, nickV: 0, rollV: 0, hub: 0, hubV: 0, schmutz: 0, bremsLicht: 0, inLuft: false, fallV: 0, antX: 0, antZ: 0, antVX: 0, antVZ: 0, radDreh: 0, vorherV: 0,
    });
    this.typ = autoTyp(opt.auto);
    this.modell = baueModell(opt.farbe, opt.nummer, opt.qualitaet, this.typ, !opt.ki);
    this.modell.wurzel.userData.auto = this;
  }

  // Ein Auto trägt höchstens einen Gegenstand (MAX_ITEMS)
  get item() { return this.items[0] ? this.items[0].art : null; }
  get munition() { return this.items[0] ? this.items[0].munition : 0; }

  aufstellen(st, s, quer) {
    const p = punktBei(st, s, quer);
    this.x = p.x; this.y = p.y; this.z = p.z; this.winkel = p.winkel;
    this.vx = this.vz = this.vy = 0; this.boden = true; this.gier = 0;
    this.i = p.i; this.s = s; this.zuletztS = s; this.runde = 0; this.fertig = false; this.zielZeit = 0;
    this.items = []; this.drift = 0; this.driftZeit = 0; this.driftHin = false; this.dreh = this.turbo = this.schild = this.stoer = this.schutz = 0; this.klebe = this.klein = this.huepf = 0;
    this.besteRunde = 0; this.letzteRunde = 0; this.rundenStart = 0; this.falsch = 0; this.steckt = 0;
    const info = finde(st, this.x, this.y, this.z, this.i); this.bodenVorher = info.hoehe;
  }

  // Zurück auf die Strecke setzen (Knopf Y oder wenn man feststeckt)
  zuruecksetzen(st) {
    const sMod = ((this.s % st.L) + st.L) % st.L;
    const p = punktBei(st, sMod, 0);
    this.x = p.x; this.y = p.y + 0.3; this.z = p.z; this.winkel = p.winkel; this.i = p.i;
    this.vx = this.vz = this.vy = 0; this.gier = 0; this.dreh = 0; this.stoer = 0; this.drift = 0; this.driftZeit = 0; this.driftHin = false; this.klebe = this.klein = 0; this.schutz = 1.5;
    this.bodenVorher = p.y; this.steckt = 0; this.falsch = 0;
  }

  // Getroffen: in „dauer“ Sekunden genau einmal um sich selbst, dann weiter in die alte Richtung
  drehen(dauer, richtung) {
    if (this.dreh <= 0) this.drehStart = this.winkel;
    this.dreh = dauer; this.drehDauer = dauer; this.drehRichtung = richtung;
  }

  get tempo() { return Math.hypot(this.vx, this.vz); }
  get vorwaerts() { return this.vx * Math.sin(this.winkel) + this.vz * Math.cos(this.winkel); }

  // ein = { lenk -1..1 (rechts +), gas 0..1, bremse 0..1 }. Gibt Ereignisse zurück (Bande, Turbo, Landung)
  schritt(st, ein, dt, spielZeit) {
    const P = PHYSIK, ev = {}, ty = this.typ;
    this.gas = ein.gas; this.schrammt = Math.max(0, (this.schrammt || 0) - dt * 9); // für den Ton (motor.js)
    // Klasse der Schwierigkeitsstufe (wie die Hubraum-Klassen bei Kart-Rennen): alles schneller, dafür lenkt
    // und greift das Auto etwas stärker, damit die Kurven noch zu schaffen sind, wenn man rechtzeitig bremst.
    const kl = this.klasse || 1, vBasis = P.vmax * kl;
    const fx = Math.sin(this.winkel), fz = Math.cos(this.winkel);
    const rx = -fz, rz = fx; // rechts
    let vf = this.vx * fx + this.vz * fz, vr = this.vx * rx + this.vz * rz;
    let lenk = ein.lenk, gas = ein.gas, bremse = ein.bremse;
    const tempoVorher = this.tempo;

    if (this.stoer > 0) { // Störsender: die Funkverbindung stottert
      this.stoer -= dt;
      const flacker = Math.sin(spielZeit * 23 + this.nummer) > 0.1;
      if (flacker) { gas *= 0.25; lenk = lenk * 0.3 + Math.sin(spielZeit * 9 + this.nummer * 2) * 0.7; }
    }
    if (this.dreh > 0) {
      this.dreh -= dt; gas = 0; bremse = 0; lenk = 0;
      if (this.dreh <= 0) { this.winkel = this.drehStart; this.gier = 0; } // ganze Runde gedreht: wieder die alte Richtung
    }
    if (this.klebe > 0) this.klebe -= dt;
    if (this.klein > 0) this.klein -= dt;
    if (this.huepf > 0) this.huepf -= dt;
    if (this.rutsch > 0) this.rutsch -= dt; // nasser Boden, von der Pfanne geschoben
    if (this.fertig && !this.mein && !this.ki) gas = Math.min(gas, 0.5);
    if (this.schutz > 0) this.schutz -= dt;
    if (this.turbo > 0) this.turbo -= dt;
    if (this.schild > 0) this.schild -= dt;

    const thGrip = st.thema.grip * (st.gripFeld ? st.gripFeld[this.i] : 1);
    const halb = st.breite / 2;
    // Langsam macht nur das Kiesbett; sonst stehen gleich hinter dem Rand die Banden
    const neben = Math.abs(this.quer) > halb + 1 && !!(this.quer > 0 ? st.kiesFeld.r : st.kiesFeld.l)[this.i];
    this.aufStrasse = !neben;
    const tf = this.tempoFaktor || 1;
    let vmax = this.turbo > 0 ? P.turboMax * kl * (0.5 + ty.vmax * 0.5) * Math.max(1, tf) : vBasis * ty.vmax * tf;
    if (neben && this.turbo <= 0) vmax *= ty.gelaende;
    if (this.stoer > 0) vmax *= 0.7;
    if (this.klebe > 0 && this.turbo <= 0) vmax *= 0.62;
    if (this.klein > 0) vmax *= 0.62;

    if (this.boden) {
      if (this.turbo > 0) gas = 1;
      if (gas > 0 && vf < vmax) vf += P.beschl * kl * ty.beschl * (this.turbo > 0 ? 1.8 : 1) * gas * Math.max(0.08, 1 - (vf / vmax) ** 2) * dt;
      if (vf > vmax) vf -= Math.min(vf - vmax, (vf - vmax) * 1.8 * dt + 4 * dt);
      if (bremse > 0) {
        if (vf > 0.6) vf -= P.bremse * kl * bremse * dt;
        else vf = Math.max(-P.rueckMax, vf - 16 * bremse * dt);
      }
      if (gas === 0 && bremse === 0) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (2.5 + Math.abs(vf) * 0.45) * dt);
      if (neben) vf -= Math.sign(vf) * Math.min(Math.abs(vf), Math.abs(vf) * (1 - ty.gelaende) * 2.6 * dt); // Kies frisst Schwung
      // Driften: wer schnell ist und stark einlenkt (oder dabei bremst), bricht mit dem Heck aus.
      // Das Auto dreht dann deutlich mehr ein, als es fährt, und rutscht quer durch die Kurve.
      // Der Drift hält eine Weile, auch wenn man die Lenkung etwas zurücknimmt, und lädt dabei einen Turbo auf.
      const av = Math.abs(vf);
      const schnell = Math.min(1, Math.max(0, (av - vBasis * 0.32) / (vBasis * 0.3)));
      const willDrift = Math.min(1, schnell * Math.min(1, Math.abs(lenk) * 1.35 + (bremse > 0 && Math.abs(lenk) > 0.25 ? 0.7 : 0)) * ty.drift);
      const halten = Math.abs(lenk) > 0.25 ? 1.1 : 2.6; // mit etwas Lenkung bleibt man länger quer
      this.drift += (willDrift - this.drift) * Math.min(1, dt * (willDrift > this.drift ? 6 : halten));
      if (neben || this.dreh > 0 || vf < 0) { this.drift = 0; this.driftZeit = 0; }
      // Drift-Turbo: wer lange genug quer war, bekommt beim Geradestellen einen Schub
      // Wer dabei die Bande berührt (driftHin, siehe unten), hat schlecht gedriftet: Dieser Drift lädt nichts mehr, bis das Auto wieder gerade steht
      if (this.drift < 0.3) this.driftHin = false;
      if (this.drift > 0.5 && av > 8 && !this.driftHin) this.driftZeit += dt;
      else if (this.drift < 0.3 && this.driftZeit > 0) {
        if (this.driftZeit > 0.7) { this.turbo = Math.max(this.turbo, Math.min(1.4, 0.3 + this.driftZeit * 0.32) * ty.boost); ev.driftTurbo = this.driftZeit; }
        this.driftZeit = 0;
      }
      // Seitenführung: Eis rutscht, Asphalt klebt
      const grip = P.grip * Math.sqrt(kl) * thGrip * ty.grip * (neben ? 0.75 : 1) * (this.dreh > 0 ? 0.25 : 1) * (this.rutsch > 0 ? 0.3 : 1) * (1 - P.drift * this.drift);
      vr *= Math.exp(-grip * dt);
      if (this.drift > 0.2) vf -= Math.sign(vf) * Math.abs(vr) * 0.18 * this.drift * dt; // Quertreiben kostet etwas Tempo
      // Lenken: im Stand gar nicht, bei mittlerem Tempo am stärksten
      const wirkung = Math.min(1, av / 6) * (1 - 0.3 * Math.min(1, av / (vBasis * ty.vmax)));
      const soll = -lenk * P.lenkung * kl ** 0.75 * ty.lenk * wirkung * Math.sign(vf || 1) * (1 + 0.45 * this.drift);
      this.gier += (soll - this.gier) * Math.min(1, dt * (thGrip < 0.7 ? 6 : 12));
    } else {
      this.gier *= Math.exp(-2 * dt);
      this.gier += -lenk * 0.8 * dt;
    }
    if (this.dreh > 0) this.gier = (Math.PI * 2 / this.drehDauer) * this.drehRichtung;
    const alterWinkel = this.winkel;
    this.winkel += this.gier * dt;

    // Die Fahrtrichtung dreht normalerweise ganz mit. Beim Driften hinkt sie hinterher: Das Auto rutscht quer,
    // bis die (dann schwächere) Seitenführung es wieder einfängt.
    const wv = alterWinkel + (this.winkel - alterWinkel) * (1 - 0.88 * (this.boden ? this.drift : 0));
    const nfx = Math.sin(wv), nfz = Math.cos(wv);
    const nrx = -nfz, nrz = nfx;
    this.vx = nfx * vf + nrx * vr; this.vz = nfz * vf + nrz * vr;
    this.x += this.vx * dt; this.z += this.vz * dt;
    this.laengs = (vf - this.vorherV) / Math.max(dt, 1e-3); this.vorherV = vf;
    this.seitlich = vr;

    // Wo auf der Strecke? Ein Sprung um viele Punkte in einem Teilschritt ist unmöglich: dann war es die andere
    // Fahrbahn an der Kreuzung (z. B. im Flug zwischen Brücke und unterer Straße), also nur in der Nähe suchen.
    const sprung = (n) => { const d = Math.abs(n.i - this.i); return Math.min(d, st.N - d) > 20; };
    let info = finde(st, this.x, this.y, this.z, this.i);
    if (sprung(info)) info = finde(st, this.x, this.y, this.z, this.i, true);
    this.i = info.i; this.quer = info.quer;
    // Bande
    // Die Bande steht an Kiesbetten weiter außen. Vom Kies zurück auf die Bahn geht es über die Querwand am Ende weich hinein
    const weit = info.quer > 0 ? st.grenzeR[info.i] : st.grenzeL[info.i], grenze = weit - P.radius * 0.8;
    if (Math.abs(info.quer) > grenze - 0.12 && this.boden) { const f = 1 - BANDE_REIBUNG * dt; this.vx *= f; this.vz *= f; this.schrammt = 1; } // schrammt an der Bande
    if (Math.abs(info.quer) > grenze - 0.12) { // berührt die Bande: Der Drift-Turbo ist weg
      if (this.driftZeit > 0.4) ev.driftWeg = true;
      this.driftZeit = 0; this.driftHin = true;
    }
    if (Math.abs(info.quer) > grenze) {
      const s = Math.sign(info.quer), r = st.R[info.i];
      const zuviel = Math.abs(info.quer) - grenze;
      const schieb = zuviel > 1.5 ? Math.min(zuviel, 14 * dt + 0.05) : zuviel;
      this.x -= r.x * s * schieb; this.z -= r.z * s * schieb;
      const vn = this.vx * r.x * s + this.vz * r.z * s; // Tempo in die Bande hinein
      if (vn > 0) {
        // Wer sich an die Bande lehnt oder flach hineinfährt, gleitet daran entlang und verliert nur ein bisschen Tempo.
        // Wer steil hineinknallt, verliert mehr. Der Straßenrand davor bremst gar nicht, richtig langsam macht das Kiesbett.
        const prall = this.vx || this.vz ? vn / Math.hypot(this.vx, this.vz) : 0, rest = prall > 0.55 ? 0.12 : 0;
        this.vx -= r.x * s * vn * (1 + rest); this.vz -= r.z * s * vn * (1 + rest);
        const jetzt = Math.hypot(this.vx, this.vz), halten = bremse > 0 || this.dreh > 0 || neben ? 0 : tempoVorher * (1 - Math.max(0, prall - 0.45) * 0.9);
        if (jetzt > 1 && halten > jetzt) { const f = Math.min(halten / jetzt, 1.6); this.vx *= f; this.vz *= f; }
        // Nase sanft an der Bande ausrichten, damit man nicht daran kleben bleibt
        if (this.dreh <= 0 && jetzt > 3) { let d = Math.atan2(this.vx, this.vz) - this.winkel; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.4) this.winkel += d * Math.min(1, dt * 7); }
        if (vn > 4) ev.bande = vn;
      }
      info = finde(st, this.x, this.y, this.z, this.i, true);
      this.quer = info.quer;
    }
    // Weg entlang der Strecke, ohne Sprung bei der Ziellinie
    let ds = info.s - (((this.s % st.L) + st.L) % st.L);
    if (ds < -st.L / 2) ds += st.L; else if (ds > st.L / 2) ds -= st.L;
    this.s += ds;
    this.hoehe = info.hoehe;

    // Höhe: Schwerkraft, Boden folgen, über Kuppen abheben
    const bodenV = (info.hoehe - (this.bodenVorher ?? info.hoehe)) / Math.max(dt, 1e-3);
    this.bodenVorher = info.hoehe;
    // Vor Kurven rechtzeitig landen (flug.js). Wer von einer Waffe hochgeworfen wird, fällt normal
    const fall = this.dreh > 0 || this.rutsch > 0 || this.blase > 0 || this.falsch > 0.3 ? P.schwere : fallkraft(P.schwere, st.gerade[info.i], Math.hypot(this.vx, this.vz), this.vy, (weg) => this.y - st.P[(info.i + Math.round(weg / st.L * st.N)) % st.N].y);
    this.vy -= fall * dt;
    this.y += this.vy * dt;
    if (this.y <= info.hoehe) {
      if (!this.boden && this.vy < -12) ev.landung = -this.vy;
      this.y = info.hoehe;
      this.vy = Math.max(this.vy, Math.min(bodenV, 18));
      this.boden = true;
    } else this.boden = this.y - info.hoehe < 0.06;
    if (this.y < info.hoehe - 4 || !isFinite(this.x)) this.zuruecksetzen(st);

    // Turbo-Felder
    for (const tf of st.turbos) {
      if (this.boden && (tf.x - this.x) ** 2 + (tf.z - this.z) ** 2 < 6.5 && Math.abs(tf.y - this.y) < 3 && this.turbo < 0.7) { this.turbo = 1.1; ev.turbo = true; }
    }
    // Feststecken und Falschrum fahren erkennen
    const vorwaerts = this.s - this.zuletztS; this.zuletztS = this.s;
    this.steckt = this.tempo < 2 && ein.gas > 0 ? this.steckt + dt : 0;
    this.falsch = vorwaerts < -0.002 && this.tempo > 3 ? this.falsch + dt : Math.max(0, this.falsch - dt * 2);
    return ev;
  }

  // Modell an die Lage anpassen (Federung, Räder, Antenne)
  zeige(dt, st) {
    const m = this.modell, w = m.wurzel;
    w.position.set(this.x, this.y, this.z);
    w.rotation.y = this.winkel;
    // Neigung der Fahrbahn längs
    const i = this.i, j = (i + 2) % st.N;
    const steig = (st.P[j].y - st.P[i].y) / 3;
    const dotF = Math.sin(this.winkel) * st.F[i].x + Math.cos(this.winkel) * st.F[i].z;
    const zielNick = this.boden ? -Math.atan(steig * dotF) : Math.max(-0.5, Math.min(0.5, -this.vy * 0.025));
    w.rotation.x += (zielNick - w.rotation.x) * Math.min(1, dt * 10);
    const vf = this.vorwaerts;
    // Federung: beim Beschleunigen hinten tief, in Kurven nach außen. Echte Feder mit Dämpfer, sie schwingt kurz nach
    const B = m.bau, t = Math.min(dt, 0.034), holpern = (this.aufStrasse ? 0.35 : 1.6) * Math.min(1, this.tempo / 14);
    const nick = Math.max(-0.11, Math.min(0.11, -this.laengs * 0.0036)) * B.neig, roll = Math.max(-0.14, Math.min(0.14, this.gier * vf * 0.0046)) * B.neig;
    this.nickV += ((nick - this.federNick) * 190 - this.nickV * 15) * t; this.federNick += this.nickV * t;
    this.rollV += ((roll - this.federRoll) * 170 - this.rollV * 13) * t; this.federRoll += this.rollV * t;
    if (!this.boden) { this.inLuft = true; this.fallV = Math.min(this.fallV, this.vy); } else if (this.inLuft) { this.inLuft = false; this.hubV += Math.max(-3.4, this.fallV * 0.14) * B.hub; this.fallV = 0; }
    this.hubV += (((this.boden ? 0 : 0.1 * B.hub) - this.hub) * 210 - this.hubV * 13) * t; this.hub = Math.max(-0.17 * B.hub, Math.min(0.2 * B.hub, this.hub + this.hubV * t));
    m.aufbau.rotation.x = this.federNick; m.aufbau.rotation.z = this.federRoll; m.aufbau.position.y = this.hub + Math.sin(this.s * 1.9 + this.nummer) * 0.012 * holpern;
    // Räder
    this.radDreh += (vf * dt) / m.radR;
    this.lenkSicht += ((this.dreh > 0 ? 0 : -this.gier * 0.17) - this.lenkSicht) * Math.min(1, dt * 12);
    for (const r of m.raeder) { r.dreh.rotation.x = this.radDreh; r.lenk.position.y = r.y + (this.boden ? Math.max(0, Math.sin((this.s + r.z) * 2.7 + r.x * 4)) * 0.045 * holpern * B.hub : -0.07 * B.hub); // jedes Rad holpert für sich
      if (r.vorne) r.lenk.rotation.y = Math.max(-0.5, Math.min(0.5, this.lenkSicht)); }
    // Antenne: Feder mit Dämpfung
    const kraftX = this.laengs * 0.015, kraftZ = -this.gier * vf * 0.012;
    this.antVX += (-80 * this.antX - 4 * this.antVX + kraftX * 60) * dt; this.antX += this.antVX * dt;
    this.antVZ += (-80 * this.antZ - 4 * this.antVZ + kraftZ * 60) * dt; this.antZ += this.antVZ * dt;
    this.antX = Math.max(-0.7, Math.min(0.7, this.antX)); this.antZ = Math.max(-0.7, Math.min(0.7, this.antZ));
    m.antenne.rotation.x = -0.15 + this.antX; m.antenne.rotation.z = this.antZ;
    // Schatten
    m.fleck.position.set(this.x, this.hoehe + 0.07, this.z);
    m.fleck.rotation.y = this.winkel;
    const ab = Math.max(0, this.y - this.hoehe);
    m.fleck.material.opacity = Math.max(0.15, 0.8 - ab * 0.12);
    m.fleck.scale.setScalar(1.15 + ab * 0.08);
    // Lichter: vorn an, hinten rot beim Bremsen. Nachts leuchten die Scheinwerfer auf die Bahn
    const nacht = !!st.thema.nacht, L = m.licht; this.bremsLicht += ((this.laengs < -9 && vf > 2 ? 1 : 0) - this.bremsLicht) * Math.min(1, dt * 14);
    if (L.vorn) L.vorn.material.opacity = nacht ? 1 : 0.28; if (L.hinten) L.hinten.material.opacity = Math.max(nacht ? 0.5 : 0.1, this.bremsLicht); L.strahler.visible = nacht && this.boden;
    // Schmutz: kommt beim Fahren von selbst, im Kiesbett schnell; Wasser spült ihn ab
    const D = DRECK[st.def?.thema] || DRECK.garten; if (this.boden) this.schmutz = Math.min(0.62, this.schmutz + this.tempo * dt * (this.aufStrasse ? 0.00016 : 0.012) * D[1]);
    const lu = m.lack.userData.u; lu.schmutz.value = this.schmutz; if (m.dreck !== D) { m.dreck = D; lu.schmutzFarbe.value.set(D[0]); }
    // Schild, Blinken nach dem Zurücksetzen
    m.schild.visible = this.schild > 0;
    if (m.schild.visible) { m.schild.rotation.y += dt * 2; m.schild.material.opacity = 0.22 + Math.sin(performance.now() / 90) * 0.06; }
    w.visible = !(this.schutz > 0 && Math.floor(this.schutz * 10) % 2 === 0);
    // Blitz: klein geschrumpft
    const gross = this.klein > 0 ? 0.55 : 1;
    w.scale.setScalar(w.scale.x + (gross - w.scale.x) * Math.min(1, dt * 8));
  }
}
