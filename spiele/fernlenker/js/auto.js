// Ein ferngesteuerter Buggy: Modell (Karosse, Stollenreifen, Federung, Antenne) und Fahrphysik.
// Gerechnet wird in Einheiten: Das Auto ist 2,4 lang. Vorne ist +z im Modell, der Winkel dreht um die Hochachse.
import * as THREE from 'three';
import * as T from './textur.js';
import { finde, punktBei, BANDE_ABSTAND } from './strecken.js';

export const PHYSIK = {
  vmax: 31, beschl: 27, bremse: 48, rueckMax: 11, lenkung: 2.7, grip: 9.5, schwere: 38,
  turboMax: 47, radius: 1.05, randAb: 0.5,
};

let profilTex = null, schattenTex = null;
const geo = {};
function teile() {
  if (geo.rad) return;
  profilTex = T.reifenProfil(); profilTex.repeat.set(2, 1);
  schattenTex = T.schattenFleck();
  geo.rad = new THREE.CylinderGeometry(0.44, 0.44, 0.42, 18, 1); geo.rad.rotateZ(Math.PI / 2);
  geo.felge = new THREE.CylinderGeometry(0.25, 0.25, 0.44, 10); geo.felge.rotateZ(Math.PI / 2);
  geo.nabe = new THREE.CylinderGeometry(0.08, 0.08, 0.46, 6); geo.nabe.rotateZ(Math.PI / 2);
  // Karosse: Seitenansicht als Fläche, quer ausgezogen
  const huelle = new THREE.Shape();
  huelle.moveTo(-1.08, 0.42); huelle.lineTo(1.1, 0.42); huelle.lineTo(1.2, 0.56); huelle.quadraticCurveTo(1.12, 0.7, 0.5, 0.8);
  huelle.lineTo(-0.72, 0.84); huelle.quadraticCurveTo(-1.02, 0.84, -1.08, 0.7); huelle.lineTo(-1.08, 0.42);
  geo.karosse = new THREE.ExtrudeGeometry(huelle, { depth: 1.18, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2, curveSegments: 6 });
  geo.karosse.rotateY(-Math.PI / 2); geo.karosse.translate(0.59, 0, 0);
  const kanzel = new THREE.Shape();
  kanzel.moveTo(0.52, 0.76); kanzel.quadraticCurveTo(0.3, 1.02, 0.08, 1.1); kanzel.lineTo(-0.48, 1.12); kanzel.quadraticCurveTo(-0.68, 1.06, -0.76, 0.8); kanzel.lineTo(0.52, 0.76);
  geo.kanzel = new THREE.ExtrudeGeometry(kanzel, { depth: 0.98, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 6 });
  geo.kanzel.rotateY(-Math.PI / 2); geo.kanzel.translate(0.49, 0, 0);
  geo.chassis = new THREE.BoxGeometry(1.25, 0.14, 2.5);
  geo.stange = new THREE.BoxGeometry(1.55, 0.09, 0.12);
  geo.daempfer = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6);
  geo.fluegel = new THREE.BoxGeometry(1.55, 0.06, 0.42);
  geo.strebe = new THREE.BoxGeometry(0.06, 0.38, 0.2);
  geo.licht = new THREE.BoxGeometry(0.24, 0.1, 0.06);
  geo.antenne = new THREE.CylinderGeometry(0.018, 0.025, 1.5, 5); geo.antenne.translate(0, 0.75, 0);
  geo.kugel = new THREE.SphereGeometry(0.08, 8, 6);
  geo.nummer = new THREE.PlaneGeometry(0.5, 0.5); geo.nummer.rotateX(-Math.PI / 2); geo.nummer.rotateY(Math.PI); // von hinten lesbar
  geo.schatten = new THREE.PlaneGeometry(2.6, 3.4); geo.schatten.rotateX(-Math.PI / 2);
  geo.schild = new THREE.SphereGeometry(1.9, 20, 14);
}

export function baueModell(farbe, nummer, qualitaet = 1) {
  teile();
  const wurzel = new THREE.Group();
  wurzel.rotation.order = 'YXZ'; // erst drehen, dann nicken
  const aufbau = new THREE.Group(); // federt und neigt sich
  wurzel.add(aufbau);
  const lack = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.32, metalness: 0.25 });
  const dunkel = new THREE.MeshStandardMaterial({ color: '#1d1f24', roughness: 0.7, metalness: 0.3 });
  const glas = new THREE.MeshStandardMaterial({ color: '#1a2a3a', roughness: 0.08, metalness: 0.6 });
  const akzent = new THREE.MeshStandardMaterial({ color: new THREE.Color(farbe).offsetHSL(0.5, 0, -0.05), roughness: 0.4, metalness: 0.3 });
  const chrom = new THREE.MeshStandardMaterial({ color: '#d6d9de', roughness: 0.25, metalness: 0.9 });
  const schatten = qualitaet > 0;
  const add = (g, m, x, y, z, eltern = aufbau) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = schatten; eltern.add(o); return o; };

  add(geo.chassis, dunkel, 0, 0.36, 0);
  add(geo.karosse, lack, 0, 0, 0);
  add(geo.kanzel, glas, 0, 0, 0);
  add(geo.stange, dunkel, 0, 0.42, 1.22);
  add(geo.stange, dunkel, 0, 0.42, -1.2);
  for (const s of [-1, 1]) {
    add(geo.strebe, dunkel, s * 0.5, 1.02, -0.95);
    const d1 = add(geo.daempfer, chrom, s * 0.62, 0.62, 0.8); d1.rotation.z = s * 0.5;
    const d2 = add(geo.daempfer, chrom, s * 0.62, 0.62, -0.8); d2.rotation.z = s * 0.5;
    const l = add(geo.licht, new THREE.MeshStandardMaterial({ color: '#fffbe0', emissive: '#fff3b0', emissiveIntensity: 1.2 }), s * 0.36, 0.6, 1.24);
    l.castShadow = false;
  }
  add(geo.fluegel, akzent, 0, 1.22, -0.98);
  const rueckMat = new THREE.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff1a1a', emissiveIntensity: 1.5 });
  for (const s of [-1, 1]) { const l = add(geo.licht, rueckMat, s * 0.4, 0.62, -1.15); l.castShadow = false; }
  const nr = new THREE.Mesh(geo.nummer, new THREE.MeshStandardMaterial({ map: T.startNummer(nummer, farbe), roughness: 0.5, transparent: true }));
  nr.position.set(0, 1.18, -0.2); aufbau.add(nr);

  // Antenne mit Kugel, wackelt beim Beschleunigen und in Kurven
  const antenne = new THREE.Group(); antenne.position.set(-0.42, 0.85, -0.78);
  add(geo.antenne, dunkel, 0, 0, 0, antenne).castShadow = false;
  const kugel = add(geo.kugel, akzent, 0, 1.5, 0, antenne); kugel.castShadow = false;
  aufbau.add(antenne);

  // Räder (federn nicht mit, drehen sich und lenken)
  const reifen = new THREE.MeshStandardMaterial({ map: profilTex, roughness: 0.95, color: '#ffffff' });
  const felgeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(farbe).lerp(new THREE.Color('#ffffff'), 0.55), roughness: 0.35, metalness: 0.7 });
  const raeder = [];
  for (const [x, z] of [[-0.78, 0.82], [0.78, 0.82], [-0.78, -0.82], [0.78, -0.82]]) {
    const lenk = new THREE.Group(); lenk.position.set(x, 0.44, z);
    const dreh = new THREE.Group(); lenk.add(dreh);
    const r = new THREE.Mesh(geo.rad, reifen); r.castShadow = schatten; dreh.add(r);
    const f = new THREE.Mesh(geo.felge, felgeMat); dreh.add(f);
    const n = new THREE.Mesh(geo.nabe, chrom); dreh.add(n);
    wurzel.add(lenk);
    raeder.push({ lenk, dreh, vorne: z > 0 });
  }
  // Weicher Schatten direkt darunter (sieht man auch ohne Schattenwurf)
  const fleck = new THREE.Mesh(geo.schatten, new THREE.MeshBasicMaterial({ map: schattenTex, transparent: true, depthWrite: false, opacity: 0.8 }));
  fleck.renderOrder = 1;
  // Schutzschild (nur sichtbar, wenn an)
  const schild = new THREE.Mesh(geo.schild, new THREE.MeshStandardMaterial({ color: '#7fe3ff', emissive: '#3fb6ff', emissiveIntensity: 0.6, transparent: true, opacity: 0.28, depthWrite: false }));
  schild.position.y = 0.7; schild.visible = false; wurzel.add(schild);

  return { wurzel, aufbau, raeder, antenne, fleck, schild, lack };
}

// ---------- Ein Auto im Rennen ----------
export class Auto {
  constructor(opt) {
    Object.assign(this, {
      id: opt.id, name: opt.name, farbe: opt.farbe, nummer: opt.nummer, ki: !!opt.ki, mein: !!opt.mein, platz: opt.platz ?? 0,
      x: 0, y: 0, z: 0, winkel: 0, vx: 0, vz: 0, vy: 0, boden: true, gier: 0, lenkSicht: 0,
      i: 0, s: 0, quer: 0, hoehe: 0, aufStrasse: true, laengs: 0,
      runde: 0, fertig: false, zielZeit: 0, rundenStart: 0, besteRunde: 0, letzteRunde: 0,
      item: null, munition: 0, dreh: 0, drehRichtung: 1, turbo: 0, schild: 0, stoer: 0, schutz: 0, wurf: 0,
      steckt: 0, zuletztS: 0, falsch: 0,
      // Sicht
      federNick: 0, federRoll: 0, antX: 0, antZ: 0, antVX: 0, antVZ: 0, radDreh: 0, vorherV: 0,
    });
    this.modell = baueModell(opt.farbe, opt.nummer, opt.qualitaet);
    this.modell.wurzel.userData.auto = this;
  }

  aufstellen(st, s, quer) {
    const p = punktBei(st, s, quer);
    this.x = p.x; this.y = p.y; this.z = p.z; this.winkel = p.winkel;
    this.vx = this.vz = this.vy = 0; this.boden = true; this.gier = 0;
    this.i = p.i; this.s = s; this.zuletztS = s; this.runde = 0; this.fertig = false; this.zielZeit = 0;
    this.item = null; this.munition = 0; this.dreh = this.turbo = this.schild = this.stoer = this.schutz = 0;
    this.besteRunde = 0; this.letzteRunde = 0; this.rundenStart = 0; this.falsch = 0; this.steckt = 0;
    const info = finde(st, this.x, this.y, this.z, this.i); this.bodenVorher = info.hoehe;
  }

  // Zurück auf die Strecke setzen (Knopf Y oder wenn man feststeckt)
  zuruecksetzen(st) {
    const sMod = ((this.s % st.L) + st.L) % st.L;
    const p = punktBei(st, sMod, 0);
    this.x = p.x; this.y = p.y + 0.3; this.z = p.z; this.winkel = p.winkel; this.i = p.i;
    this.vx = this.vz = this.vy = 0; this.gier = 0; this.dreh = 0; this.stoer = 0; this.schutz = 1.5;
    this.bodenVorher = p.y; this.steckt = 0; this.falsch = 0;
  }

  get tempo() { return Math.hypot(this.vx, this.vz); }
  get vorwaerts() { return this.vx * Math.sin(this.winkel) + this.vz * Math.cos(this.winkel); }

  // ein = { lenk -1..1 (rechts +), gas 0..1, bremse 0..1 }. Gibt Ereignisse zurück (Bande, Turbo, Landung)
  schritt(st, ein, dt, spielZeit) {
    const P = PHYSIK, ev = {};
    const fx = Math.sin(this.winkel), fz = Math.cos(this.winkel);
    const rx = -fz, rz = fx; // rechts
    let vf = this.vx * fx + this.vz * fz, vr = this.vx * rx + this.vz * rz;
    let lenk = ein.lenk, gas = ein.gas, bremse = ein.bremse;

    if (this.stoer > 0) { // Störsender: die Funkverbindung stottert
      this.stoer -= dt;
      const flacker = Math.sin(spielZeit * 23 + this.nummer) > 0.1;
      if (flacker) { gas *= 0.25; lenk = lenk * 0.3 + Math.sin(spielZeit * 9 + this.nummer * 2) * 0.7; }
    }
    if (this.dreh > 0) { this.dreh -= dt; gas = 0; bremse = 0; lenk = 0; }
    if (this.fertig && !this.mein && !this.ki) gas = Math.min(gas, 0.5);
    if (this.schutz > 0) this.schutz -= dt;
    if (this.turbo > 0) this.turbo -= dt;
    if (this.schild > 0) this.schild -= dt;

    const thGrip = st.thema.grip;
    const halb = st.breite / 2;
    const neben = Math.abs(this.quer) > halb + 0.7;
    this.aufStrasse = !neben;
    let vmax = this.turbo > 0 ? P.turboMax : P.vmax * (this.tempoFaktor || 1);
    if (neben && this.turbo <= 0) vmax *= 0.55;
    if (this.stoer > 0) vmax *= 0.7;

    if (this.boden) {
      if (this.turbo > 0) gas = 1;
      if (gas > 0 && vf < vmax) vf += P.beschl * (this.turbo > 0 ? 1.8 : 1) * gas * Math.max(0.08, 1 - (vf / vmax) ** 2) * dt;
      if (vf > vmax) vf -= Math.min(vf - vmax, (vf - vmax) * 1.8 * dt + 4 * dt);
      if (bremse > 0) {
        if (vf > 0.6) vf -= P.bremse * bremse * dt;
        else vf = Math.max(-P.rueckMax, vf - 16 * bremse * dt);
      }
      if (gas === 0 && bremse === 0) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (2.5 + Math.abs(vf) * 0.45) * dt);
      if (neben) vf -= Math.sign(vf) * Math.min(Math.abs(vf), Math.abs(vf) * 0.6 * dt);
      // Seitenführung: Eis rutscht, Asphalt klebt
      const grip = P.grip * thGrip * (neben ? 0.75 : 1) * (this.dreh > 0 ? 0.25 : 1);
      vr *= Math.exp(-grip * dt);
      // Lenken: im Stand gar nicht, bei mittlerem Tempo am stärksten
      const av = Math.abs(vf);
      const wirkung = Math.min(1, av / 6) * (1 - 0.3 * Math.min(1, av / P.vmax));
      const soll = -lenk * P.lenkung * wirkung * Math.sign(vf || 1);
      this.gier += (soll - this.gier) * Math.min(1, dt * (thGrip < 0.7 ? 6 : 12));
    } else {
      this.gier *= Math.exp(-2 * dt);
      this.gier += -lenk * 0.8 * dt;
    }
    if (this.dreh > 0) this.gier = 11 * this.drehRichtung;
    this.winkel += this.gier * dt;

    const nfx = Math.sin(this.winkel), nfz = Math.cos(this.winkel);
    const nrx = -nfz, nrz = nfx;
    this.vx = nfx * vf + nrx * vr; this.vz = nfz * vf + nrz * vr;
    this.x += this.vx * dt; this.z += this.vz * dt;
    this.laengs = (vf - this.vorherV) / Math.max(dt, 1e-3); this.vorherV = vf;
    this.seitlich = vr;

    // Wo auf der Strecke?
    let info = finde(st, this.x, this.y, this.z, this.i);
    this.i = info.i; this.quer = info.quer;
    // Bande
    const grenze = halb + BANDE_ABSTAND - P.radius * 0.8;
    if (Math.abs(info.quer) > grenze) {
      const s = Math.sign(info.quer), r = st.R[info.i];
      const zuviel = Math.abs(info.quer) - grenze;
      this.x -= r.x * s * zuviel; this.z -= r.z * s * zuviel;
      const vn = this.vx * r.x * s + this.vz * r.z * s; // Tempo in die Bande hinein
      if (vn > 0) {
        this.vx -= r.x * s * vn * 1.35; this.vz -= r.z * s * vn * 1.35;
        this.vx *= 0.94; this.vz *= 0.94;
        if (vn > 4) ev.bande = vn;
      }
      info = finde(st, this.x, this.y, this.z, this.i);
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
    this.vy -= P.schwere * dt;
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
      if (this.boden && (tf.x - this.x) ** 2 + (tf.z - this.z) ** 2 < 6.5 && this.turbo < 0.7) { this.turbo = 1.1; ev.turbo = true; }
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
    // Federung: beim Beschleunigen hinten tief, in Kurven nach außen
    const nick = Math.max(-0.09, Math.min(0.09, -this.laengs * 0.0035));
    const roll = Math.max(-0.12, Math.min(0.12, this.gier * vf * 0.0045));
    this.federNick += (nick - this.federNick) * Math.min(1, dt * 8);
    this.federRoll += (roll - this.federRoll) * Math.min(1, dt * 8);
    m.aufbau.rotation.x = this.federNick; m.aufbau.rotation.z = this.federRoll;
    m.aufbau.position.y = this.boden ? Math.sin(performance.now() / 60 + this.nummer) * Math.min(0.02, this.tempo * 0.001) * (this.aufStrasse ? 1 : 3) : 0.05;
    // Räder
    this.radDreh += (vf * dt) / 0.44;
    this.lenkSicht += ((this.dreh > 0 ? 0 : -this.gier * 0.17) - this.lenkSicht) * Math.min(1, dt * 12);
    for (const r of m.raeder) { r.dreh.rotation.x = this.radDreh; if (r.vorne) r.lenk.rotation.y = Math.max(-0.5, Math.min(0.5, this.lenkSicht)); }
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
    m.fleck.scale.setScalar(1 + ab * 0.08);
    // Schild, Blinken nach dem Zurücksetzen
    m.schild.visible = this.schild > 0;
    if (m.schild.visible) { m.schild.rotation.y += dt * 2; m.schild.material.opacity = 0.22 + Math.sin(performance.now() / 90) * 0.06; }
    w.visible = !(this.schutz > 0 && Math.floor(this.schutz * 10) % 2 === 0);
  }
}
