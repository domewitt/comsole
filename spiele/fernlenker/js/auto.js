// Ein ferngesteuerter Buggy: Modell (Karosse, Stollenreifen, Federung, Antenne) und Fahrphysik.
// Gerechnet wird in Einheiten: Das Auto ist 2,4 lang. Vorne ist +z im Modell, der Winkel dreht um die Hochachse.
import * as THREE from 'three';
import * as T from './textur.js';
import { finde, punktBei } from './strecken.js';

// Version 1.7: deutlich schneller als 1.6 (vmax 23,5) und rutschiger, Drift lädt einen Turbo auf
export const PHYSIK = {
  vmax: 29, beschl: 27, bremse: 44, rueckMax: 10, lenkung: 3.0, grip: 9.5, schwere: 30,
  turboMax: 43, drift: 0.86, radius: 1.2, randAb: 0.5,
};

// Die Autos zur Auswahl. Werte sind Faktoren auf PHYSIK; form ändert das Modell.
// gelaende: wie viel Tempo neben der Fahrbahn bleibt, masse: wer bei Stößen wen wegschiebt.
export const AUTOTYPEN = [
  { id: 'buggy', name: 'Stoppel', art: 'Buggy', text: 'Allrounder: kann alles ein bisschen.',
    vmax: 1, beschl: 1, grip: 1, drift: 1, lenk: 1, masse: 1, gelaende: 0.55, boost: 1,
    form: { lang: 1, hoch: 1, breit: 1, rad: 1, spur: 1, boden: 0, fluegel: 1 } },
  { id: 'pfeil', name: 'Pfeil', art: 'Flachmann', text: 'Höchstes Tempo, zieht aber träge an und rutscht viel.',
    vmax: 1.09, beschl: 0.9, grip: 0.9, drift: 1.12, lenk: 0.93, masse: 0.85, gelaende: 0.45, boost: 1,
    form: { lang: 1.14, hoch: 0.72, breit: 1.04, rad: 0.84, spur: 1.04, boden: -0.1, fluegel: 1.35 } },
  { id: 'kart', name: 'Wiesel', art: 'Kart', text: 'Spritzig und wendig, klebt in Kurven, oben raus etwas langsamer.',
    vmax: 0.95, beschl: 1.2, grip: 1.15, drift: 0.9, lenk: 1.18, masse: 0.75, gelaende: 0.5, boost: 0.9,
    form: { lang: 0.84, hoch: 0.82, breit: 0.95, rad: 0.8, spur: 1.06, boden: -0.12, fluegel: 0 } },
  { id: 'schlitten', name: 'Schlitten', art: 'Drifter', text: 'Bricht leicht aus und holt aus jedem Drift einen dicken Turbo.',
    vmax: 1.01, beschl: 1, grip: 0.8, drift: 1.3, lenk: 1.1, masse: 0.95, gelaende: 0.5, boost: 1.6,
    form: { lang: 1.08, hoch: 0.9, breit: 1.1, rad: 0.92, spur: 1.1, boden: -0.05, fluegel: 1.5 } },
  { id: 'brummer', name: 'Brocken', art: 'Monstertruck', text: 'Schwer und hoch: schiebt alle weg, fährt im Gelände fast ungebremst.',
    vmax: 0.96, beschl: 1.06, grip: 1.02, drift: 0.8, lenk: 0.9, masse: 1.7, gelaende: 0.85, boost: 0.8,
    form: { lang: 1, hoch: 1.05, breit: 1.05, rad: 1.45, spur: 1.2, boden: 0.38, fluegel: 0 } },
];
export const autoTyp = (id) => AUTOTYPEN.find((t) => t.id === id) || AUTOTYPEN[0];

let profilTex = null, schattenTex = null;
const geo = {};
function teile() {
  if (geo.rad) return;
  profilTex = T.reifenProfil(); profilTex.repeat.set(3, 1);
  schattenTex = T.schattenFleck();
  // Stollenreifen als Drehkörper mit runder Schulter
  const prof = [];
  const R = 0.46, B = 0.21;
  prof.push(new THREE.Vector2(0.27, -B));
  for (let k = 0; k <= 6; k++) { const w = (k / 6) * Math.PI / 2; prof.push(new THREE.Vector2(R - 0.07 + Math.sin(w) * 0.07, -B + 0.07 - Math.cos(w) * 0.07)); }
  for (let k = 0; k <= 6; k++) { const w = (k / 6) * Math.PI / 2; prof.push(new THREE.Vector2(R - 0.07 + Math.cos(w) * 0.07, B - 0.07 + Math.sin(w) * 0.07)); }
  prof.push(new THREE.Vector2(0.27, B));
  geo.rad = new THREE.LatheGeometry(prof, 22); geo.rad.rotateZ(Math.PI / 2);
  // Stollen
  geo.stollen = new THREE.BoxGeometry(0.4, 0.06, 0.09);
  // Felge: Schüssel und fünf Speichen
  geo.felge = new THREE.CylinderGeometry(0.27, 0.27, 0.36, 16, 1, true); geo.felge.rotateZ(Math.PI / 2);
  geo.felgeBoden = new THREE.CircleGeometry(0.27, 16); geo.felgeBoden.rotateY(Math.PI / 2);
  geo.speiche = new THREE.BoxGeometry(0.05, 0.42, 0.07);
  geo.nabe = new THREE.CylinderGeometry(0.075, 0.075, 0.46, 8); geo.nabe.rotateZ(Math.PI / 2);
  // Karosse: Seitenansicht als Fläche, quer ausgezogen
  const huelle = new THREE.Shape();
  huelle.moveTo(-1.08, 0.42); huelle.lineTo(1.1, 0.42); huelle.lineTo(1.22, 0.54); huelle.quadraticCurveTo(1.14, 0.7, 0.5, 0.8);
  huelle.lineTo(-0.72, 0.84); huelle.quadraticCurveTo(-1.02, 0.84, -1.08, 0.7); huelle.lineTo(-1.08, 0.42);
  geo.karosse = new THREE.ExtrudeGeometry(huelle, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 3, curveSegments: 10 });
  geo.karosse.rotateY(-Math.PI / 2); geo.karosse.translate(0.55, 0, 0);
  geo.streifen = new THREE.BoxGeometry(0.26, 0.02, 1.6);
  const kanzel = new THREE.Shape();
  kanzel.moveTo(0.52, 0.76); kanzel.quadraticCurveTo(0.3, 1.02, 0.08, 1.1); kanzel.lineTo(-0.48, 1.12); kanzel.quadraticCurveTo(-0.68, 1.06, -0.76, 0.8); kanzel.lineTo(0.52, 0.76);
  geo.kanzel = new THREE.ExtrudeGeometry(kanzel, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 10 });
  geo.kanzel.rotateY(-Math.PI / 2); geo.kanzel.translate(0.45, 0, 0);
  geo.helm = new THREE.SphereGeometry(0.2, 14, 10);
  geo.visier = new THREE.SphereGeometry(0.205, 14, 6, -0.9, 1.8, 1.1, 0.6);
  geo.chassis = new THREE.BoxGeometry(1.2, 0.12, 2.55);
  geo.seite = new THREE.CapsuleGeometry(0.13, 0.9, 4, 10); geo.seite.rotateX(Math.PI / 2);
  geo.stange = new THREE.CylinderGeometry(0.045, 0.045, 1.5, 8); geo.stange.rotateZ(Math.PI / 2);
  geo.buegel = new THREE.TorusGeometry(0.42, 0.04, 6, 16, Math.PI);
  geo.querlenker = new THREE.BoxGeometry(0.5, 0.05, 0.12);
  geo.daempfer = new THREE.CylinderGeometry(0.05, 0.05, 0.46, 8);
  geo.feder = new THREE.TorusGeometry(0.075, 0.018, 4, 10);
  geo.fluegel = new THREE.BoxGeometry(1.5, 0.05, 0.46);
  geo.endplatte = new THREE.BoxGeometry(0.04, 0.26, 0.5);
  geo.strebe = new THREE.BoxGeometry(0.05, 0.36, 0.16);
  geo.licht = new THREE.BoxGeometry(0.22, 0.09, 0.05);
  geo.scheinwerfer = new THREE.CircleGeometry(0.075, 12);
  geo.antenne = new THREE.CylinderGeometry(0.014, 0.022, 1.5, 5); geo.antenne.translate(0, 0.75, 0);
  geo.kugel = new THREE.SphereGeometry(0.08, 10, 8);
  geo.nummer = new THREE.PlaneGeometry(0.5, 0.5); geo.nummer.rotateX(-Math.PI / 2); geo.nummer.rotateY(Math.PI); // von hinten lesbar
  geo.nummerSeite = new THREE.PlaneGeometry(0.34, 0.34);
  geo.schatten = new THREE.PlaneGeometry(2.6, 3.4); geo.schatten.rotateX(-Math.PI / 2);
  geo.schild = new THREE.SphereGeometry(1.9, 24, 16);
  geo.ring = new THREE.RingGeometry(1.55, 1.85, 40); geo.ring.rotateX(-Math.PI / 2);
  for (const g of Object.values(geo)) g.userData.geteilt = true;
}

export function baueModell(farbe, nummer, qualitaet = 1, typ = AUTOTYPEN[0]) {
  teile();
  const fo = typ.form;
  const wurzel = new THREE.Group();
  wurzel.rotation.order = 'YXZ'; // erst drehen, dann nicken
  wurzel.scale.setScalar(1.15);
  const aufbau = new THREE.Group(); // federt und neigt sich
  const koerper = new THREE.Group(); // Karosse in der Form des Autotyps
  koerper.scale.set(fo.breit, fo.hoch, fo.lang);
  aufbau.add(koerper);
  wurzel.add(aufbau);
  const basis = new THREE.Color(farbe);
  const lack = qualitaet > 0
    ? new THREE.MeshPhysicalMaterial({ color: basis, roughness: 0.38, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.55 })
    : new THREE.MeshStandardMaterial({ color: basis, roughness: 0.32, metalness: 0.25 });
  const dunkel = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.6, metalness: 0.35 });
  const glas = new THREE.MeshPhysicalMaterial({ color: '#0e1a26', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.72, envMapIntensity: 1.8 });
  const hell = basis.getHSL({}).l > 0.6;
  const akzent = new THREE.MeshStandardMaterial({ color: hell ? '#1e2128' : '#f4f4f2', roughness: 0.35, metalness: 0.2 });
  const chrom = new THREE.MeshStandardMaterial({ color: '#e2e5ea', roughness: 0.18, metalness: 1 });
  for (const m of [lack, glas, chrom]) m.userData.spiegelt = true;
  const orange = new THREE.MeshStandardMaterial({ color: '#ff8a1a', roughness: 0.4, metalness: 0.4 });
  const schatten = qualitaet > 0;
  const add = (g, m, x, y, z, eltern = koerper) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = schatten; eltern.add(o); return o; };

  add(geo.chassis, dunkel, 0, 0.36, 0);
  add(geo.karosse, lack, 0, 0, 0);
  add(geo.streifen, akzent, 0, 0.85, -0.1).castShadow = false;
  add(geo.kanzel, glas, 0, 0, 0).castShadow = false;
  // Fahrer mit Helm in der Kanzel
  const helmMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(farbe).offsetHSL(0.08, 0, 0.1), roughness: 0.25, metalness: 0.2 });
  add(geo.helm, helmMat, 0, 0.98, -0.12).castShadow = false;
  add(geo.visier, new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.05, metalness: 0.9 }), 0, 0.98, -0.12).castShadow = false;
  // Überrollbügel und Rammschutz
  add(geo.buegel, dunkel, 0, 0.84, -0.55).scale.set(1, 0.8, 1);
  add(geo.stange, chrom, 0, 0.48, 1.3);
  add(geo.stange, chrom, 0, 0.62, 1.22).scale.set(0.7, 1, 1);
  add(geo.stange, dunkel, 0, 0.44, -1.24);
  for (const s of [-1, 1]) {
    add(geo.seite, dunkel, s * 0.66, 0.46, 0);
    if (fo.fluegel) {
      add(geo.strebe, dunkel, s * 0.5, 1.02, -0.95);
      add(geo.endplatte, akzent, s * 0.76 * fo.fluegel, 1.24, -0.98);
    }
    // Federbeine vorne und hinten
    for (const z of [0.82, -0.82]) {
      const d = add(geo.daempfer, chrom, s * 0.6, 0.66, z); d.rotation.z = s * 0.55;
      const f1 = add(geo.feder, orange, s * 0.62, 0.68, z); f1.rotation.x = Math.PI / 2; f1.rotation.y = s * 0.55; f1.castShadow = false;
      const f2 = add(geo.feder, orange, s * 0.56, 0.58, z); f2.rotation.x = Math.PI / 2; f2.rotation.y = s * 0.55; f2.castShadow = false;
      add(geo.querlenker, dunkel, s * 0.52, 0.42, z);
    }
    const l = add(geo.scheinwerfer, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6d0').multiplyScalar(2.5) }), s * 0.34, 0.6, 1.31); l.castShadow = false;
    // Startnummer an der Seite
    const nrS = new THREE.Mesh(geo.nummerSeite, new THREE.MeshStandardMaterial({ map: T.startNummer(nummer, farbe), roughness: 0.5, transparent: true }));
    nrS.position.set(s * 0.68, 0.64, 0.25); nrS.rotation.y = s * Math.PI / 2; koerper.add(nrS);
  }
  if (fo.fluegel) add(geo.fluegel, lack, 0, 1.22, -0.98).scale.x = fo.fluegel;
  const rueckMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff2020').multiplyScalar(2) });
  for (const s of [-1, 1]) { const l = add(geo.licht, rueckMat, s * 0.4, 0.62, -1.18); l.castShadow = false; }
  const nr = new THREE.Mesh(geo.nummer, new THREE.MeshStandardMaterial({ map: T.startNummer(nummer, farbe), roughness: 0.5, transparent: true }));
  if (fo.fluegel) nr.position.set(0, 1.255, -0.98); else nr.position.set(0, 0.92, 0.55);
  koerper.add(nr);

  // Antenne mit Kugel, wackelt beim Beschleunigen und in Kurven
  const antenne = new THREE.Group(); antenne.position.set(-0.42, 0.85, -0.78);
  add(geo.antenne, dunkel, 0, 0, 0, antenne).castShadow = false;
  const kugel = add(geo.kugel, new THREE.MeshStandardMaterial({ color: farbe, emissive: farbe, emissiveIntensity: 0.6 }), 0, 1.5, 0, antenne); kugel.castShadow = false;
  aufbau.add(antenne);

  // Räder (federn nicht mit, drehen sich und lenken)
  const reifen = new THREE.MeshStandardMaterial({ map: profilTex, roughness: 0.92, color: '#ffffff' });
  const stollenMat = new THREE.MeshStandardMaterial({ color: '#202024', roughness: 0.9 });
  const felgeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(farbe).lerp(new THREE.Color('#ffffff'), 0.6), roughness: 0.25, metalness: 0.8, side: THREE.DoubleSide });
  felgeMat.userData.spiegelt = true;
  const raeder = [];
  for (const [x, z] of [[-0.8, 0.82], [0.8, 0.82], [-0.8, -0.82], [0.8, -0.82]]) {
    const lenk = new THREE.Group(); lenk.position.set(x * fo.spur, 0.46 * fo.rad, z * fo.lang);
    const dreh = new THREE.Group(); dreh.scale.setScalar(fo.rad); lenk.add(dreh);
    const r = new THREE.Mesh(geo.rad, reifen); r.castShadow = schatten; dreh.add(r);
    if (qualitaet > 0) for (let k = 0; k < 14; k++) {
      const w = (k / 14) * Math.PI * 2, st = new THREE.Mesh(geo.stollen, stollenMat);
      st.position.set((k % 2 ? 0.04 : -0.04), Math.cos(w) * 0.465, Math.sin(w) * 0.465); st.rotation.x = -w; dreh.add(st);
    }
    const f = new THREE.Mesh(geo.felge, felgeMat); dreh.add(f);
    const aussen = Math.sign(x);
    const fb = new THREE.Mesh(geo.felgeBoden, dunkel); fb.position.x = -aussen * 0.05; if (aussen < 0) fb.rotation.y = Math.PI; dreh.add(fb);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(geo.speiche, felgeMat); sp.position.x = aussen * 0.12; sp.rotation.x = (k / 5) * Math.PI; dreh.add(sp); }
    const n = new THREE.Mesh(geo.nabe, chrom); dreh.add(n);
    wurzel.add(lenk);
    raeder.push({ lenk, dreh, vorne: z > 0, x, z });
  }
  // Weicher Schatten direkt darunter (sieht man auch ohne Schattenwurf)
  const fleck = new THREE.Mesh(geo.schatten, new THREE.MeshBasicMaterial({ map: schattenTex, transparent: true, depthWrite: false, opacity: 0.8 }));
  fleck.renderOrder = 1;
  // Farbiger Ring unter Autos von Menschen, damit man sich in der Gesamtansicht schnell findet
  const ring = new THREE.Mesh(geo.ring, new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(1.6), transparent: true, opacity: 0.85, depthWrite: false }));
  ring.renderOrder = 2; ring.visible = false;
  fleck.add(ring);
  // Schutzschild (nur sichtbar, wenn an)
  const schild = new THREE.Mesh(geo.schild, new THREE.MeshStandardMaterial({ color: '#7fe3ff', emissive: '#3fb6ff', emissiveIntensity: 1.2, transparent: true, opacity: 0.28, depthWrite: false }));
  schild.position.y = 0.7; schild.visible = false; wurzel.add(schild);

  const basisY = fo.boden + (fo.rad - 1) * 0.46;
  aufbau.position.y = basisY;
  return { wurzel, aufbau, raeder, antenne, fleck, schild, lack, ring, basisY, radR: 0.44 * fo.rad };
}

// ---------- Ein Auto im Rennen ----------
export class Auto {
  constructor(opt) {
    Object.assign(this, {
      id: opt.id, name: opt.name, farbe: opt.farbe, nummer: opt.nummer, ki: !!opt.ki, mein: !!opt.mein, platz: opt.platz ?? 0,
      x: 0, y: 0, z: 0, winkel: 0, vx: 0, vz: 0, vy: 0, boden: true, gier: 0, lenkSicht: 0,
      i: 0, s: 0, quer: 0, hoehe: 0, aufStrasse: true, laengs: 0,
      runde: 0, fertig: false, zielZeit: 0, rundenStart: 0, besteRunde: 0, letzteRunde: 0,
      items: [], dreh: 0, drift: 0, driftZeit: 0, drehRichtung: 1, turbo: 0, schild: 0, stoer: 0, schutz: 0, wurf: 0,
      steckt: 0, zuletztS: 0, falsch: 0,
      // Sicht
      federNick: 0, federRoll: 0, antX: 0, antZ: 0, antVX: 0, antVZ: 0, radDreh: 0, vorherV: 0,
    });
    this.typ = autoTyp(opt.auto);
    this.modell = baueModell(opt.farbe, opt.nummer, opt.qualitaet, this.typ);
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
    this.items = []; this.drift = 0; this.driftZeit = 0; this.dreh = this.turbo = this.schild = this.stoer = this.schutz = 0; this.klebe = this.klein = this.huepf = 0;
    this.besteRunde = 0; this.letzteRunde = 0; this.rundenStart = 0; this.falsch = 0; this.steckt = 0;
    const info = finde(st, this.x, this.y, this.z, this.i); this.bodenVorher = info.hoehe;
  }

  // Zurück auf die Strecke setzen (Knopf Y oder wenn man feststeckt)
  zuruecksetzen(st) {
    const sMod = ((this.s % st.L) + st.L) % st.L;
    const p = punktBei(st, sMod, 0);
    this.x = p.x; this.y = p.y + 0.3; this.z = p.z; this.winkel = p.winkel; this.i = p.i;
    this.vx = this.vz = this.vy = 0; this.gier = 0; this.dreh = 0; this.stoer = 0; this.drift = 0; this.driftZeit = 0; this.klebe = this.klein = 0; this.schutz = 1.5;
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
    // Klasse der Schwierigkeitsstufe (wie die Hubraum-Klassen bei Kart-Rennen): alles schneller, dafür lenkt
    // und greift das Auto etwas stärker, damit die Kurven noch zu schaffen sind, wenn man rechtzeitig bremst.
    const kl = this.klasse || 1, vBasis = P.vmax * kl;
    const fx = Math.sin(this.winkel), fz = Math.cos(this.winkel);
    const rx = -fz, rz = fx; // rechts
    let vf = this.vx * fx + this.vz * fz, vr = this.vx * rx + this.vz * rz;
    let lenk = ein.lenk, gas = ein.gas, bremse = ein.bremse;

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
    if (this.fertig && !this.mein && !this.ki) gas = Math.min(gas, 0.5);
    if (this.schutz > 0) this.schutz -= dt;
    if (this.turbo > 0) this.turbo -= dt;
    if (this.schild > 0) this.schild -= dt;

    const thGrip = st.thema.grip;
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
      if (this.drift > 0.5 && av > 8) this.driftZeit += dt;
      else if (this.drift < 0.3 && this.driftZeit > 0) {
        if (this.driftZeit > 0.7) { this.turbo = Math.max(this.turbo, Math.min(1.4, 0.3 + this.driftZeit * 0.32) * ty.boost); ev.driftTurbo = this.driftZeit; }
        this.driftZeit = 0;
      }
      // Seitenführung: Eis rutscht, Asphalt klebt
      const grip = P.grip * Math.sqrt(kl) * thGrip * ty.grip * (neben ? 0.75 : 1) * (this.dreh > 0 ? 0.25 : 1) * (1 - P.drift * this.drift);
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
    if (Math.abs(info.quer) > grenze) {
      const s = Math.sign(info.quer), r = st.R[info.i];
      const zuviel = Math.abs(info.quer) - grenze;
      const schieb = zuviel > 1.5 ? Math.min(zuviel, 14 * dt + 0.05) : zuviel;
      this.x -= r.x * s * schieb; this.z -= r.z * s * schieb;
      const vn = this.vx * r.x * s + this.vz * r.z * s; // Tempo in die Bande hinein
      if (vn > 0) {
        this.vx -= r.x * s * vn * 1.35; this.vz -= r.z * s * vn * 1.35;
        this.vx *= 0.94; this.vz *= 0.94;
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
    // Federung: beim Beschleunigen hinten tief, in Kurven nach außen
    const nick = Math.max(-0.09, Math.min(0.09, -this.laengs * 0.0035));
    const roll = Math.max(-0.12, Math.min(0.12, this.gier * vf * 0.0045));
    this.federNick += (nick - this.federNick) * Math.min(1, dt * 8);
    this.federRoll += (roll - this.federRoll) * Math.min(1, dt * 8);
    m.aufbau.rotation.x = this.federNick; m.aufbau.rotation.z = this.federRoll;
    m.aufbau.position.y = m.basisY + (this.boden ? Math.sin(performance.now() / 60 + this.nummer) * Math.min(0.02, this.tempo * 0.001) * (this.aufStrasse ? 1 : 3) : 0.05);
    // Räder
    this.radDreh += (vf * dt) / m.radR;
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
    m.fleck.scale.setScalar(1.15 + ab * 0.08);
    // Schild, Blinken nach dem Zurücksetzen
    m.schild.visible = this.schild > 0;
    if (m.schild.visible) { m.schild.rotation.y += dt * 2; m.schild.material.opacity = 0.22 + Math.sin(performance.now() / 90) * 0.06; }
    w.visible = !(this.schutz > 0 && Math.floor(this.schutz * 10) % 2 === 0);
    // Blitz: klein geschrumpft
    const gross = 1.15 * (this.klein > 0 ? 0.55 : 1);
    w.scale.setScalar(w.scale.x + (gross - w.scale.x) * Math.min(1, dt * 8));
  }
}
