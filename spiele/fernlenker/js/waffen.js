// Gegenstände aus den Kisten und alles, was damit durch die Gegend fliegt.
// Wer getroffen wird, entscheidet das Gerät, dem das Auto gehört (eigene Autos, beim Gastgeber auch die KI).
// So sieht jeder seine eigenen Treffer sofort, und über das Netz kommt nur „getroffen“ an.
//
// Seit 3.0 gibt es acht Wirkungen, in jedem Zimmer als Ding aus dem Zimmer verkleidet, dazu je Zimmer einen seltenen Clou.
// Was aus der Kiste kommt, rechnet js/verteilung.js aus. Die Symbole zeichnet js/symbole.js.
//   falle      liegt auf der Bahn; Knopf halten: hinterherziehen (fängt einen Treffer von hinten ab), loslassen: liegen lassen
//   lenk       sucht das nächste Auto davor und folgt der Strecke über alle Ebenen, nach hinten geschossen geradeaus
//   abpraller  rollt geradeaus und prallt von den Banden ab, selten als Dreierpack
//   schub      kurzer Turbo, hinten dreifach, mitten im Drift extra stark
//   schild     fängt einen Treffer ab; halten: hinterherziehen, im richtigen Moment aufgespannt wirft er zurück
//   schock     alle bis 3 Sekunden davor stottern kurz
//   spitze     Spitzenjäger: jagt über die Strecke zum Führenden
//   seil       Abschleppseil: hakt sich am Auto davor ein, zieht, reißt und schleudert einen vorbei
//   Clous      sprenger, spulen (Fernbedienung), pfanne, murmeln, blase
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finde, punktBei } from './strecken.js';
import { umgebungSetzen } from './grafik.js';
import { ziehe, lageVon, sekunden, REGEL } from './verteilung.js';

// mech sagt, wie der Gegenstand wirkt, art im Inventar ist der Gegenstand selbst.
const D = (name, farbe, mech, clou = false) => ({ name, farbe, mech, clou });
export const ITEMS = {
  // Garten
  zwerg: D('Gartenzwerg', '#d8282a', 'falle'), hummel: D('Hummel', '#ffc21a', 'lenk'), schneckenhaus: D('Schneckenhaus', '#c8a05a', 'abpraller'),
  schlauch: D('Wasserschlauch', '#2fa84a', 'schub'), schirm: D('Sonnenschirm', '#ff8a2a', 'schild'), giesskanne: D('Gießkanne', '#4aa8b0', 'schock'),
  maulwurf: D('Maulwurf', '#7a5a48', 'spitze'), gartenschnur: D('Gartenschnur', '#9ab04a', 'seil'), sprenger: D('Rasensprenger', '#3aa0e0', 'sprenger', true),
  // Wohnzimmer
  zwecke: D('Reißzwecken', '#c8ccd2', 'falle'), dartpfeil: D('Dartpfeil', '#e8453c', 'lenk'), wolle: D('Wollknäuel', '#d84a8a', 'abpraller'),
  batterie: D('Batterie', '#ffd23f', 'schub'), kissen: D('Sofakissen', '#e8b84a', 'schild'), lautsprecher: D('Lautsprecher', '#8a5ad8', 'schock'),
  katze: D('Katze', '#e8964a', 'spitze'), ladekabel: D('Ladekabel', '#e8ecf2', 'seil'), fernbedienung: D('Fernbedienung', '#8a8d96', 'spulen', true),
  // Küche
  banane: D('Bananenschale', '#ffd84a', 'falle'), korken: D('Sektkorken', '#c89a5a', 'lenk'), apfel: D('Apfel', '#e8302a', 'abpraller'),
  espresso: D('Espresso', '#8a5a34', 'schub'), deckel: D('Topfdeckel', '#b8c0c8', 'schild'), mixer: D('Mixer', '#7ab8c8', 'schock'),
  kochloeffel: D('Kochlöffel', '#d8a868', 'spitze'), spaghetti: D('Spaghetti', '#f2d06a', 'seil'), pfanne: D('Bratpfanne', '#5a6270', 'pfanne', true),
  // Spielzimmer
  baustein: D('Baustein', '#3a8ce0', 'falle'), spielrakete: D('Spielzeugrakete', '#ff5a3a', 'lenk'), flummi: D('Flummi', '#ff4a9a', 'abpraller'),
  aufzieher: D('Aufziehschlüssel', '#e0b24a', 'schub'), teddy: D('Teddy', '#b07a4a', 'schild'), walkie: D('Walkie-Talkie', '#ffb020', 'schock'),
  flieger: D('Papierflieger', '#f4f6fa', 'spitze'), springseil: D('Springseil', '#ff6a5a', 'seil'), murmelsack: D('Murmelsack', '#5a6ad8', 'murmeln', true),
  // Bad
  seife: D('Seife', '#f6c7d4', 'falle'), ente: D('Quietscheente', '#ffd21a', 'lenk'), badekugel: D('Badekugel', '#a06ae0', 'abpraller'),
  brause: D('Brausetablette', '#7fd2ff', 'schub'), schaum: D('Schaumkrone', '#cfe8f8', 'schild'), foehn: D('Föhn', '#e85a8a', 'schock'),
  zahnbuerste: D('Zahnbürste', '#3ac4c9', 'spitze'), klopapier: D('Klopapier', '#f8f4ee', 'seil'), seifenblase: D('Seifenblase', '#b8e8ff', 'blase', true),
};
export const mechVon = (art) => (ITEMS[art] ? ITEMS[art].mech : art);
// Das Ding eines Zimmers zu einer Wirkung aus der Kiste (clou: der Zimmer-Clou)
export const dingFuer = (items, wirkung) => items.find((k) => (wirkung === 'clou' ? ITEMS[k].clou : ITEMS[k].mech === wirkung));

// Immer nur ein Gegenstand: Wer einen hat, bekommt aus der nächsten Kiste nichts (wegwerfen geht)
export const MAX_ITEMS = 1;
const HALTBAR = { falle: 1, schild: 1 };                               // lässt sich hinterherziehen
const FLIEGT = { lenk: 1, abpraller: 1, spitze: 1, blase: 1 };         // Geschosse
const LIEGT = { falle: 1, sprenger: 1, murmeln: 1 };
export const istGefahr = (g) => !!LIEGT[g.mech];                       // liegt im Weg: Die KI weicht aus
const SPERRE = { falle: 0.8, lenk: 1, abpraller: 0.8, spitze: 1.2 };   // so lange nach dem Aufprall bleibt man heil (nach dem Dreher)
export const SCHOCK_WEIT = 3, SEIL_WEIT = 3.6, SPUL_WEIT = 6;          // Reichweiten in Sekunden
const PARADE = 0.6;                                                    // so kurz nach dem Aufspannen wirft der Schild zurück

// ---------- Modelle ----------
// Jedes Ding wird einmal gebaut: Grundformen mit Eckpunktfarben, je Oberfläche zu einem Netz verschmolzen (ein bis drei
// Zeichenaufrufe). Danach werden nur noch Kopien davon benutzt. Bewegliche Teile sind eigene Gruppen mit Namen.
// Vorne ist +z. Fallen stehen auf dem Boden (y = 0), Geschosse haben ihre Mitte im Ursprung, Aufsätze ihren Fußpunkt.
const FLAECHE = {
  matt: { roughness: 0.9 }, glatt: { roughness: 0.42 }, glanz: { roughness: 0.14 }, metall: { roughness: 0.28, metalness: 0.55 },
  glas: { roughness: 0.05, transparent: true, opacity: 0.38, depthWrite: false }, wasser: { roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false },
};
const stoffe = {};
function stoff(name) {
  if (stoffe[name]) return stoffe[name];
  const m = name === 'licht' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 0.7, ...FLAECHE[name] });
  m.userData.spiegelt = name !== 'licht' && name !== 'matt';
  return (stoffe[name] = m);
}
const kugel = (r, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b);
const halbkugel = (r) => new THREE.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const zyl = (o, u, h, n = 16) => new THREE.CylinderGeometry(o, u, h, n);
const kegel = (r, h, n = 16) => new THREE.ConeGeometry(r, h, n);
const kapsel = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const ring = (r, d, bogen = Math.PI * 2, n = 24) => new THREE.TorusGeometry(r, d, 8, n, bogen);
const dreh = (profil, n = 22) => new THREE.LatheGeometry(profil.map(([x, y]) => new THREE.Vector2(x, y)), n);
const rohr = (punkte, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map((p) => new THREE.Vector3(...p))), n, r, 7);
// Klotz mit weichen Kanten, Mitte im Ursprung
function klotz(b, h, t, r = 0.08) {
  r = Math.min(r, b / 2.05, h / 2.05, t / 2.05);
  const f = new THREE.Shape(), x = b / 2 - r, y = h / 2 - r;
  f.moveTo(-x, -y); f.lineTo(x, -y); f.lineTo(x, y); f.lineTo(-x, y); f.closePath();
  return new THREE.ExtrudeGeometry(f, { depth: t - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3 }).translate(0, 0, -t / 2 + r);
}
// Kissen: Kugel, die zu den Ecken hin ausgezogen und am Rand zusammengedrückt ist
function polster(b, h, t) {
  const g = kugel(1, 28, 18), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), e = Math.max(Math.abs(x), Math.abs(y)) || 1, l = Math.hypot(x, y) || 1, f = l / e; p.setXYZ(k, x * f * (0.86 + 0.14 * Math.abs(y * f)) * b / 2, y * f * (0.86 + 0.14 * Math.abs(x * f)) * h / 2, Math.sign(z) * Math.abs(z) ** 1.4 * t / 2); }
  g.computeVertexNormals(); return g;
}
class Ding {
  constructor(name = '') { this.name = name; this.stuecke = {}; this.kinder = []; this.ort = [0, 0, 0]; }
  // p: Ort, d: Drehung, s: Größe, f: Oberfläche
  t(geo, farbe, { p = [0, 0, 0], d = [0, 0, 0], s = 1, f = 'glatt' } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...d)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
    g.applyMatrix4(m);
    const c = new THREE.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let k = 0; k < n; k++) { a[k * 3] = c.r; a[k * 3 + 1] = c.g; a[k * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); (this.stuecke[f] ||= []).push(g); return this;
  }
  teil(name, ort) { const k = new Ding(name); k.ort = ort; this.kinder.push(k); return k; } // bewegliches Teil
  fertig() {
    const g = new THREE.Group(); g.name = this.name; g.position.set(...this.ort);
    for (const [f, l] of Object.entries(this.stuecke)) { const geo = mergeGeometries(l); geo.userData.geteilt = true; const m = new THREE.Mesh(geo, stoff(f)); m.castShadow = f !== 'glas' && f !== 'wasser' && f !== 'licht'; if (f === 'glas' || f === 'wasser') m.renderOrder = 2; g.add(m); }
    for (const k of this.kinder) g.add(k.fertig()); return g;
  }
}
const PI = Math.PI;
const blasenRund = (d, n, r, farbe = '#eaf8ff', y = 0.15) => { for (let k = 0; k < n; k++) { const w = k * 2.4; d.t(kugel(0.1 + (k % 3) * 0.07, 12, 8), farbe, { p: [Math.cos(w) * r, y + (k % 4) * 0.07, Math.sin(w) * r], f: 'glas' }); } };
const schraube = (r, h, n, weit) => { const l = []; for (let k = 0; k <= n * 8; k++) { const w = (k / 8) * 2 * PI; l.push([Math.cos(w) * r, (k / (n * 8)) * h, Math.sin(w) * (weit || r)]); } return l; };

const MODELL = {
  // ----- Fallen (auf dem Boden) -----
  zwerg(d) {
    d.t(dreh([[0, 0], [0.46, 0], [0.5, 0.1], [0.44, 0.42], [0.3, 0.72], [0, 0.78]]), '#3a6ac0').t(ring(0.44, 0.06), '#5a3a20', { p: [0, 0.36, 0], d: [PI / 2, 0, 0] }).t(klotz(0.18, 0.14, 0.08, 0.02), '#ffd24a', { p: [0, 0.36, 0.45], f: 'metall' });
    d.t(kugel(0.25), '#f2c9a0', { p: [0, 0.86, 0] }).t(kugel(0.25), '#fbfaf5', { p: [0, 0.68, 0.17], s: [1, 1.15, 0.7], f: 'matt' }).t(kugel(0.075), '#eeb08c', { p: [0, 0.89, 0.26] });
    d.t(dreh([[0.33, 0], [0.34, 0.06], [0.24, 0.34], [0.1, 0.66], [0, 0.82]]), '#e0302e', { p: [0, 0.94, 0], f: 'matt' }).t(kugel(0.08), '#ffffff', { p: [0, 1.78, 0], f: 'matt' });
    for (const s of [-1, 1]) d.t(kapsel(0.1, 0.24), '#3a6ac0', { p: [s * 0.42, 0.6, 0.1], d: [0.5, 0, s * 0.5] }).t(kugel(0.17), '#4a3020', { p: [s * 0.2, 0.08, 0.3], s: [0.9, 0.7, 1.4] });
  },
  zwecke(d) {
    ['#e8453c', '#3a8ce0', '#ffd23f', '#3ab86a', '#ff8a2a'].forEach((f, k) => { const w = k * 1.257, x = k ? Math.cos(w) * 0.55 : 0, z = k ? Math.sin(w) * 0.55 : 0, d2 = [Math.sin(k * 9) * 0.2, 0, Math.cos(k * 7) * 0.2];
      d.t(dreh([[0, 0], [0.27, 0], [0.31, 0.05], [0.27, 0.11], [0.14, 0.15], [0.12, 0.26], [0, 0.28]]), f, { p: [x, 0.02, z], d: d2, f: 'glanz' }).t(kegel(0.05, 0.62, 8), '#dfe4ea', { p: [x, 0.52, z], d: d2, f: 'metall' }); });
  },
  banane(d) { // vier Lappen, außen gelb, innen hell, um den stehenden Stiel
    const lappen = (w, breit, hoch) => { const pos = [], idx = [], N = 12, M = 6; for (let i = 0; i <= N; i++) { const t = i / N, r = 0.06 + t * 1.08, y = 0.5 * (1 - t) ** 1.7 + 0.24 * t ** 4 + hoch, b = breit * Math.sin(Math.min(1, t * 0.86 + 0.16) * PI) ** 0.7; for (let j = 0; j <= M; j++) { const q = (j / M) * 2 - 1, o = q * b, h = y - q * q * 0.14 * (1 - t * 0.5) + 0.03; pos.push(Math.cos(w) * r - Math.sin(w) * o, h, Math.sin(w) * r + Math.cos(w) * o); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const e = i * (M + 1) + j; idx.push(e, e + 1, e + M + 1, e + 1, e + M + 2, e + M + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    for (let k = 0; k < 4; k++) { const w = k * PI / 2 + 0.4; d.t(lappen(w, 0.42, 0.06), '#ffcf24').t(lappen(w, 0.31, 0.1), '#fff4cc', { f: 'matt' }).t(kugel(0.1, 8, 6), '#6a5020', { p: [Math.cos(w) * 1.16, 0.34, Math.sin(w) * 1.16], s: [1, 0.7, 1] }); }
    d.t(rohr([[0, 0.5, 0], [0.02, 0.72, 0.02], [0.12, 0.98, 0.06]], 0.15, 10), '#ffdc48').t(zyl(0.1, 0.14, 0.14, 10), '#6a5020', { p: [0.15, 1.06, 0.07], d: [0.1, 0, -0.35] }).t(dreh([[0.36, 0.44], [0.24, 0.6], [0.14, 0.7]]), '#ffdc48');
  },
  baustein(d) {
    d.t(klotz(1.5, 0.52, 0.78, 0.05), '#3a8ce0', { p: [0, 0.27, 0], f: 'glanz' }); for (const x of [-0.54, -0.18, 0.18, 0.54]) for (const z of [-0.18, 0.18]) d.t(zyl(0.125, 0.125, 0.15, 14), '#4a9cf0', { p: [x, 0.58, z], f: 'glanz' });
    d.t(klotz(0.74, 0.46, 0.74, 0.05), '#ffcf2a', { p: [0.35, 0.8, 0], d: [0, 0.5, 0], f: 'glanz' }); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) d.t(zyl(0.12, 0.12, 0.13, 14), '#ffdc5a', { p: [0.35 + x * 0.88 + z * 0.48, 1.08, z * 0.88 - x * 0.48], f: 'glanz' });
  },
  seife(d) {
    d.t(klotz(1.25, 0.46, 0.85, 0.2), '#f7a8c0', { p: [0, 0.3, 0], d: [0, 0.3, 0], f: 'glanz' }).t(klotz(0.8, 0.05, 0.46, 0.02), '#fcd4e0', { p: [0, 0.54, 0], d: [0, 0.3, 0], f: 'glanz' });
    d.t(zyl(1.15, 1.2, 0.05, 28), '#dff4ff', { p: [0, 0.03, 0], f: 'wasser' }); blasenRund(d, 11, 0.86);
  },
  // ----- Lenkgeschosse (Mitte im Ursprung, Nase nach vorne) -----
  hummel(d) {
    d.t(kugel(0.52), '#ffc62a', { s: [1, 0.95, 1.3], f: 'matt' }); for (const z of [-0.3, 0.12]) d.t(ring(0.47 - Math.abs(z) * 0.18, 0.12), '#2a2420', { p: [0, 0, z], f: 'matt' });
    d.t(kugel(0.33), '#3a322c', { p: [0, 0.04, 0.68], f: 'matt' }).t(kugel(0.36), '#fff2d8', { p: [0, 0.02, -0.52], f: 'matt' }).t(kegel(0.07, 0.22, 8), '#2a2420', { p: [0, 0, -0.92], d: [-PI / 2, 0, 0] });
    for (const s of [-1, 1]) { d.t(rohr([[s * 0.1, 0.3, 0.8], [s * 0.18, 0.5, 0.95], [s * 0.26, 0.52, 1.08]], 0.025, 8), '#2a2420').t(kugel(0.055, 8, 6), '#2a2420', { p: [s * 0.27, 0.52, 1.1] }); const f = d.teil('fluegel', [s * 0.22, 0.42, 0]); f.t(kugel(0.4, 14, 8), '#e8f6ff', { p: [s * 0.4, 0, -0.05], s: [1.15, 0.06, 0.7], f: 'glas' }); }
  },
  dartpfeil(d) {
    d.t(kegel(0.07, 0.5, 10), '#e2e6ec', { p: [0, 0, 1.05], d: [PI / 2, 0, 0], f: 'metall' }).t(zyl(0.13, 0.17, 0.62, 14), '#e8453c', { p: [0, 0, 0.5], d: [PI / 2, 0, 0], f: 'glanz' }); for (const z of [0.32, 0.5, 0.68]) d.t(ring(0.16, 0.025), '#ffe08a', { p: [0, 0, z], f: 'metall' });
    d.t(zyl(0.06, 0.06, 0.8, 8), '#3a3d46', { p: [0, 0, -0.15], d: [PI / 2, 0, 0] }); for (let k = 0; k < 4; k++) d.t(klotz(0.42, 0.03, 0.62, 0.015), k % 2 ? '#3a8ce0' : '#ffd23f', { p: [Math.cos(k * PI / 2) * 0.24, Math.sin(k * PI / 2) * 0.24, -0.66], d: [0, 0, k * PI / 2] });
  },
  korken(d) {
    d.t(dreh([[0, -0.62], [0.3, -0.62], [0.34, -0.55], [0.31, 0.1], [0.44, 0.2], [0.46, 0.42], [0.36, 0.62], [0, 0.7]]), '#d8a868', { d: [PI / 2, 0, 0], f: 'matt' }).t(zyl(0.35, 0.35, 0.12, 20), '#a86a3a', { p: [0, 0, -0.3], d: [PI / 2, 0, 0], f: 'matt' });
    for (let k = 0; k < 4; k++) { const w = k * PI / 2; d.t(rohr([[Math.cos(w) * 0.36, Math.sin(w) * 0.36, -0.05], [Math.cos(w) * 0.5, Math.sin(w) * 0.5, 0.32], [Math.cos(w) * 0.3, Math.sin(w) * 0.3, 0.68]], 0.025, 8), '#f0d080', { f: 'metall' }); } d.t(ring(0.34, 0.03), '#f0d080', { p: [0, 0, -0.05], f: 'metall' });
  },
  spielrakete(d) {
    d.t(dreh([[0, -0.72], [0.24, -0.7], [0.36, -0.3], [0.36, 0.25], [0.26, 0.7], [0, 0.72]]), '#f8f6f0', { d: [PI / 2, 0, 0], f: 'glanz' }).t(dreh([[0.27, 0], [0.18, 0.3], [0, 0.5]]), '#ff5a3a', { p: [0, 0, 0.68], d: [PI / 2, 0, 0], f: 'glanz' });
    d.t(ring(0.365, 0.05), '#ff5a3a', { p: [0, 0, -0.32] }).t(zyl(0.2, 0.27, 0.2, 14), '#4a4d56', { p: [0, 0, -0.78], d: [PI / 2, 0, 0] }).t(ring(0.15, 0.045), '#ffcf2a', { p: [0, 0.35, 0.22], d: [PI / 2, 0, 0] }).t(kugel(0.14, 12, 8), '#6cc8ff', { p: [0, 0.32, 0.22], s: [1, 0.4, 1], f: 'glanz' });
    for (let k = 0; k < 3; k++) { const w = k * 2 * PI / 3 + PI / 6; d.t(klotz(0.42, 0.09, 0.5, 0.04), '#3a8ce0', { p: [Math.cos(w) * 0.48, Math.sin(w) * 0.48, -0.58], d: [0, 0, w], f: 'glanz' }); }
  },
  ente(d) {
    d.t(kugel(0.55), '#ffd52a', { s: [0.95, 0.72, 1.2], f: 'glanz' }).t(kegel(0.26, 0.5, 14), '#ffd52a', { p: [0, 0.22, -0.66], d: [-0.9, 0, 0], f: 'glanz' }).t(kugel(0.36), '#ffd52a', { p: [0, 0.55, 0.36], f: 'glanz' }).t(kugel(0.18), '#ff8a1a', { p: [0, 0.5, 0.74], s: [1.1, 0.42, 1.2], f: 'glanz' });
    for (const s of [-1, 1]) d.t(kugel(0.3), '#ffc41a', { p: [s * 0.48, 0.08, -0.08], s: [0.35, 0.6, 1.1], f: 'glanz' }); d.t(ring(0.31, 0.06), '#3a8ce0', { p: [0, 0.3, 0.3], d: [PI / 2 - 0.3, 0, 0] });
  },
  // ----- Abpraller (rollen: Mitte im Ursprung) -----
  schneckenhaus(d) {
    d.t(kugel(0.55), '#d8aa68', { s: [0.72, 1, 1], f: 'glanz' }); for (const s of [-1, 1]) { const l = []; for (let k = 0; k <= 34; k++) { const w = k * 0.42, r = 0.5 * (1 - k / 38); l.push([s * (0.18 + (1 - r / 0.5) * 0.24), Math.cos(w) * r, Math.sin(w) * r]); } d.t(rohr(l, 0.075, 60), '#8a5a2a', { f: 'glanz' }).t(kugel(0.1, 10, 8), '#f4dcae', { p: [s * 0.44, 0, 0] }); }
    d.t(ring(0.53, 0.07), '#f0d8a0', { d: [0, PI / 2, 0], f: 'glanz' });
  },
  wolle(d) { d.t(kugel(0.5), '#c83a7a', { f: 'matt' }); for (let k = 0; k < 9; k++) d.t(ring(0.49, 0.05, PI * 2, 28), k % 2 ? '#f07ab0' : '#e05a98', { d: [k * 0.73, k * 1.31, k * 0.4], f: 'matt' }); d.t(rohr([[0.3, 0.42, 0], [0.55, 0.5, 0.2], [0.62, 0.2, 0.42], [0.5, -0.1, 0.55]], 0.045, 14), '#f07ab0', { f: 'matt' }); },
  apfel(d) {
    d.t(dreh([[0, -0.4], [0.16, -0.46], [0.42, -0.28], [0.54, 0.06], [0.46, 0.34], [0.22, 0.44], [0.08, 0.36], [0, 0.3]], 26), '#e23a30', { f: 'glanz' }).t(rohr([[0, 0.3, 0], [0.02, 0.5, 0], [0.1, 0.66, 0.02]], 0.04, 8), '#6a4424').t(kugel(0.2, 12, 8), '#58b84a', { p: [0.24, 0.56, 0.02], s: [1.2, 0.2, 0.6], d: [0, 0, 0.3] });
  },
  flummi(d) { d.t(kugel(0.5, 24, 16), '#ff4a9a', { f: 'glanz' }).t(ring(0.485, 0.07), '#ffe04a', { f: 'glanz' }).t(ring(0.485, 0.07), '#4ad8ff', { d: [PI / 2, 0, 0], f: 'glanz' }); for (let k = 0; k < 6; k++) { const w = k * 1.9; d.t(kugel(0.09, 8, 6), '#ffffff', { p: [Math.cos(w) * 0.36, ((k % 3) - 1) * 0.3, Math.sin(w) * 0.36] }); } },
  badekugel(d) { d.t(kugel(0.5), '#a878ea', { f: 'matt' }).t(ring(0.5, 0.05), '#c8a4f8', { d: [PI / 2, 0, 0], f: 'matt' }); for (let k = 0; k < 18; k++) { const y = 1 - (k + 0.5) / 9, r = Math.sqrt(1 - y * y), w = k * 2.4; d.t(kugel(0.075, 8, 6), ['#ff9ad0', '#fff0a0', '#8adcff'][k % 3], { p: [Math.cos(w) * r * 0.48, y * 0.48, Math.sin(w) * r * 0.48], f: 'matt' }); } },
  // ----- Schub (sitzt hinten auf dem Auto, Fußpunkt im Ursprung) -----
  schlauch(d) {
    d.t(rohr(schraube(0.5, 0.4, 3), 0.1, 90), '#36b04e', { p: [0, 0.12, 0.2] }).t(rohr([[0.5, 0.5, 0.2], [0.42, 0.72, -0.25], [0.12, 0.7, -0.5], [0, 0.55, -0.75]], 0.1, 20), '#36b04e');
    d.t(dreh([[0.1, 0], [0.16, 0.05], [0.13, 0.3], [0.2, 0.42], [0, 0.42]]), '#ffb42a', { p: [0, 0.55, -0.72], d: [-PI / 2, 0, 0], f: 'glanz' }).t(ring(0.17, 0.04), '#e8453c', { p: [0, 0.55, -0.85] });
  },
  batterie(d) {
    const q = [PI / 2, 0, 0]; for (const s of [-1, 1]) { const x = s * 0.33; d.t(zyl(0.3, 0.3, 1.1, 20), '#2c2f38', { p: [x, 0.36, 0], d: q, f: 'glanz' }).t(zyl(0.305, 0.305, 0.42, 20), '#ffc92a', { p: [x, 0.36, 0.36], d: q, f: 'glanz' }).t(zyl(0.12, 0.12, 0.14, 12), '#e4e8ee', { p: [x, 0.36, 0.62], d: q, f: 'metall' }).t(zyl(0.28, 0.28, 0.05, 20), '#e4e8ee', { p: [x, 0.36, -0.56], d: q, f: 'metall' }); }
    d.t(klotz(1.35, 0.14, 0.26, 0.05), '#e8453c', { p: [0, 0.66, 0] }).t(new THREE.ExtrudeGeometry(new THREE.Shape([[0.1, 0.4], [-0.18, 0.02], [0.02, 0.02], [-0.1, -0.36], [0.2, 0.08], [0, 0.08]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.08, bevelEnabled: false }), '#fff27a', { p: [0, 0.76, 0.1], d: [-PI / 2, 0, 0], f: 'licht' });
  },
  espresso(d) {
    d.t(dreh([[0, 0], [0.34, 0], [0.62, 0.08], [0.6, 0.12], [0, 0.08]]), '#ffffff', { f: 'glanz' }).t(dreh([[0, 0.1], [0.24, 0.1], [0.38, 0.32], [0.43, 0.66], [0.39, 0.67], [0.33, 0.36], [0, 0.34]]), '#e8564a', { f: 'glanz' }).t(zyl(0.39, 0.39, 0.03, 22), '#5a3018', { p: [0, 0.58, 0], f: 'glanz' }).t(ring(0.2, 0.035), '#e0b070', { p: [0, 0.6, 0], d: [PI / 2, 0, 0] }).t(ring(0.17, 0.055), '#e8564a', { p: [0.52, 0.42, 0], f: 'glanz' });
    d.t(zyl(0.02, 0.02, 0.6, 6), '#dfe4ea', { p: [-0.2, 0.75, 0.05], d: [0, 0, 0.35], f: 'metall' });
  },
  aufzieher(d) { const k = d.teil('dreher', [0, 0.5, 0]); k.t(zyl(0.11, 0.11, 0.9, 14), '#e8b848', { p: [0, 0, 0.1], d: [PI / 2, 0, 0], f: 'metall' }).t(kugel(0.2), '#e8b848', { p: [0, 0, -0.4], f: 'metall' }); for (const s of [-1, 1]) k.t(ring(0.3, 0.12), '#f4c858', { p: [s * 0.44, 0, -0.42], f: 'metall' }); d.t(zyl(0.26, 0.3, 0.14, 18), '#c85a3a', { p: [0, 0.5, 0.45], d: [PI / 2, 0, 0] }); },
  brause(d) {
    d.t(zyl(0.42, 0.42, 1.0, 20), '#4ab4f0', { p: [0, 0.48, 0.1], d: [PI / 2, 0, 0], f: 'glanz' }).t(zyl(0.45, 0.45, 0.16, 20), '#ffffff', { p: [0, 0.48, 0.62], d: [PI / 2, 0, 0], f: 'glanz' }).t(zyl(0.38, 0.38, 0.2, 20), '#ffb84a', { p: [0, 0.48, -0.46], d: [PI / 2 + 0.2, 0, 0], f: 'matt' }).t(klotz(0.6, 0.05, 0.05, 0.02), '#e08a1a', { p: [0, 0.5, -0.57] }); d.t(ring(0.425, 0.04), '#ff8a3a', { p: [0, 0.48, 0.1] }); blasenRund(d, 7, 0.5, '#eaf8ff', 0.5);
  },
  // ----- Schilde (aufgespannt um das ganze Auto, Ursprung unter der Automitte) -----
  schirm(d) {
    const k = d.teil('kreis', [0, 0, 0]); for (let i = 0; i < 8; i++) { const g = new THREE.SphereGeometry(2.0, 5, 8, i * PI / 4, PI / 4, 0, 1.12); k.t(g, i % 2 ? '#fff6e8' : '#ff7a2a', { p: [0, 1.15, 0], s: [1, 0.95, 1], f: 'matt' }).t(kugel(0.09, 8, 6), '#ffd24a', { p: [Math.cos(i * PI / 4) * 1.8, 1.98, Math.sin(i * PI / 4) * 1.8] }); }
    d.t(zyl(0.055, 0.055, 2.3, 10), '#f4e8d0', { p: [0, 1.95, 0] }).t(kugel(0.13), '#ffd24a', { p: [0, 3.12, 0], f: 'glanz' });
  },
  kissen(d) {
    const k = d.teil('kreis', [0, 0.85, 0]); ['#e8b84a', '#4a9ab0', '#d8604a', '#8aa84a'].forEach((f, i) => { const w = i * PI / 2, g = polster(1.55, 1.3, 0.72), p = [Math.sin(w) * 1.95, 0, Math.cos(w) * 1.95]; k.t(g, f, { p, d: [0, w, 0], f: 'matt' }); for (const s of [-1, 1]) k.t(kugel(0.11, 10, 8), '#fff2d8', { p: [p[0] + Math.sin(w) * s * 0.33, 0, p[2] + Math.cos(w) * s * 0.33], f: 'matt' });
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.t(kegel(0.09, 0.26, 8), '#fff2d8', { p: [p[0] + Math.cos(w) * a * 0.78, b * 0.64, p[2] - Math.sin(w) * a * 0.78], d: [0, 0, -Math.cos(w) * a * PI / 4], f: 'matt' }); });
  },
  deckel(d) {
    const k = d.teil('kreis', [0, 0.95, 0]); for (let i = 0; i < 3; i++) { const w = i * 2 * PI / 3, p = (r) => [Math.sin(w) * r, 0, Math.cos(w) * r]; const teilen = (geo, f, r, o) => { geo.rotateX(PI / 2).rotateY(w); k.t(geo, f, { p: p(r), f: o }); };
      teilen(dreh([[0, 0.34], [0.4, 0.3], [0.78, 0.12], [0.84, 0.0], [0.8, -0.04], [0.7, 0.04], [0, 0.22]], 30), '#dde3ea', 1.75, 'metall'); teilen(ring(0.82, 0.05).rotateX(PI / 2), '#aab4c0', 1.75, 'metall'); teilen(dreh([[0, 0.34], [0.09, 0.34], [0.08, 0.46], [0.22, 0.52], [0.2, 0.62], [0, 0.65]]), '#e8453c', 1.75, 'glanz'); }
  },
  teddy(d) { // sitzt auf dem Dach und hält alle Tatzen ausgebreitet
    const b = '#b8804a', h = '#e8c89a'; d.t(kugel(0.62), b, { p: [0, 1.95, -0.1], s: [1, 1.05, 0.9], f: 'matt' }).t(kugel(0.4), h, { p: [0, 1.95, 0.32], s: [1, 1.1, 0.45], f: 'matt' }).t(kugel(0.5), b, { p: [0, 2.85, -0.05], f: 'matt' }).t(kugel(0.24), h, { p: [0, 2.74, 0.36], s: [1.1, 0.8, 0.7], f: 'matt' });
    for (const s of [-1, 1]) d.t(kugel(0.2), b, { p: [s * 0.4, 3.22, -0.08], f: 'matt' }).t(kugel(0.12), h, { p: [s * 0.41, 3.24, 0.05], f: 'matt' }).t(kapsel(0.2, 0.75), b, { p: [s * 0.92, 2.22, 0], d: [0, 0, s * -1.15], f: 'matt' }).t(kugel(0.24), h, { p: [s * 1.42, 2.44, 0], f: 'matt' }).t(kapsel(0.22, 0.42), b, { p: [s * 0.42, 1.5, 0.45], d: [1.3, 0, s * 0.35], f: 'matt' }).t(kugel(0.24), h, { p: [s * 0.52, 1.46, 0.86], s: [1, 1, 0.5], f: 'matt' }).t(kegel(0.2, 0.34, 10), '#e8453c', { p: [s * 0.17, 2.4, 0.42], d: [0, 0, s * PI / 2] });
    d.t(kugel(0.1), '#c8302a', { p: [0, 2.4, 0.45] });
  },
  schaum(d) {
    const k = d.teil('kreis', [0, 0.5, 0]); for (let i = 0; i < 12; i++) { const w = i * PI / 6, r = 1.75; k.t(kugel(0.46 + (i % 3) * 0.07, 14, 10), i % 2 ? '#ffffff' : '#eaf6ff', { p: [Math.sin(w) * r, 0.1, Math.cos(w) * r], f: 'matt' }); if (i % 2 === 0) k.t(kugel(0.36, 12, 8), '#ffffff', { p: [Math.sin(w) * r, 0.7, Math.cos(w) * r], f: 'matt' }).t(kugel(0.24, 12, 8), '#eaf6ff', { p: [Math.sin(w) * r * 0.98, 1.18, Math.cos(w) * r * 0.98], f: 'matt' }).t(kugel(0.13, 10, 8), '#ffd8ea', { p: [Math.sin(w) * r * 0.97, 1.5, Math.cos(w) * r * 0.97], f: 'glanz' }); }
    for (let i = 0; i < 9; i++) { const w = i * 0.7; k.t(kugel(0.14 + (i % 3) * 0.06, 12, 8), '#d8f0ff', { p: [Math.sin(w) * 2.05, 0.7 + (i % 4) * 0.3, Math.cos(w) * 2.05], f: 'glas' }); }
  },
  // Zusammengelegt, solange man den Schild hinter sich herzieht
  schirm_zu(d) { d.t(dreh([[0, -1.15], [0.12, -1.1], [0.3, -0.5], [0.24, 0.6], [0.08, 1.0], [0, 1.0]], 12), '#ff7a2a', { d: [PI / 2, 0, 0], p: [0, 0.42, 0], f: 'matt' }); for (let k = 0; k < 4; k++) d.t(rohr([[Math.cos(k * PI / 2) * 0.11, Math.sin(k * PI / 2) * 0.11 + 0.42, -1.05], [Math.cos(k * PI / 2) * 0.28, Math.sin(k * PI / 2) * 0.28 + 0.42, -0.4], [Math.cos(k * PI / 2) * 0.22, Math.sin(k * PI / 2) * 0.22 + 0.42, 0.6]], 0.07, 10), '#fff6e8', { f: 'matt' }); d.t(ring(0.3, 0.05), '#ffd24a', { p: [0, 0.42, -0.35] }).t(zyl(0.05, 0.05, 0.6, 8), '#f4e8d0', { p: [0, 0.42, 1.2], d: [PI / 2, 0, 0] }); },
  kissen_zu(d) { d.t(polster(1.6, 1.4, 0.8), '#e8b84a', { p: [0, 0.45, 0], d: [PI / 2, 0, 0], f: 'matt' }).t(kugel(0.12, 10, 8), '#fff2d8', { p: [0, 0.8, 0], f: 'matt' }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) d.t(kugel(0.13, 8, 6), '#fff2d8', { p: [a * 0.82, 0.45, b * 0.72], f: 'matt' }); },
  deckel_zu(d) { d.t(dreh([[0, 0.34], [0.5, 0.3], [0.92, 0.12], [1.0, 0], [0.94, -0.04], [0, 0.2]], 30), '#dde3ea', { p: [0, 0.2, 0], f: 'metall' }).t(ring(0.97, 0.06), '#aab4c0', { p: [0, 0.2, 0], d: [PI / 2, 0, 0], f: 'metall' }).t(dreh([[0, 0.34], [0.11, 0.34], [0.1, 0.48], [0.26, 0.55], [0.24, 0.66], [0, 0.7]]), '#e8453c', { p: [0, 0.2, 0], f: 'glanz' }); },
  teddy_zu(d) { MODELL.teddy(d); for (const l of Object.values(d.stuecke)) for (const g of l) g.scale(0.62, 0.62, 0.62).translate(0, -0.75, 0); },
  schaum_zu(d) { for (let i = 0; i < 8; i++) d.t(kugel(0.36 + (i % 3) * 0.08, 14, 10), i % 2 ? '#ffffff' : '#eaf6ff', { p: [Math.cos(i * 0.785) * 0.5, 0.35, Math.sin(i * 0.785) * 0.5], f: 'matt' }); d.t(kugel(0.45), '#ffffff', { p: [0, 0.7, 0], f: 'matt' }).t(kugel(0.28), '#eaf6ff', { p: [0, 1.12, 0], f: 'matt' }).t(kugel(0.15), '#ffd8ea', { p: [0, 1.42, 0], f: 'glanz' }); blasenRund(d, 6, 0.9, '#d8f0ff', 0.6); },
  // ----- Schockwelle (steht auf dem Dach, Fußpunkt im Ursprung) -----
  giesskanne(d) {
    d.t(dreh([[0, 0], [0.5, 0], [0.54, 0.08], [0.48, 0.8], [0.4, 0.86], [0.38, 0.8], [0, 0.7]]), '#4ab4bc', { f: 'glanz' }).t(ring(0.52, 0.05), '#2f8a94', { p: [0, 0.14, 0], d: [PI / 2, 0, 0] }).t(rohr([[0, 0.8, -0.3], [0, 1.25, -0.3], [0, 1.2, 0.3], [0, 0.8, 0.36]], 0.07, 18), '#ffb42a').t(rohr([[0, 0.2, 0.45], [0, 0.45, 0.85], [0, 0.95, 1.2]], 0.1, 14), '#4ab4bc', { f: 'glanz' }).t(dreh([[0.1, 0], [0.32, 0.22], [0.3, 0.28], [0, 0.32]]), '#ffb42a', { p: [0, 0.93, 1.18], d: [0.75, 0, 0], f: 'glanz' });
    d.t(kugel(0.13), '#ff8ab8', { p: [0.46, 0.46, 0.2], s: [0.4, 1, 1] }); for (let k = 0; k < 5; k++) d.t(kugel(0.1, 10, 8), '#ffe04a', { p: [0.46, 0.46 + Math.sin(k * 1.257) * 0.17, 0.2 + Math.cos(k * 1.257) * 0.17], s: [0.35, 1, 1] });
  },
  lautsprecher(d) {
    d.t(klotz(1.15, 1.6, 0.8, 0.12), '#7a4ac8', { p: [0, 0.8, 0] }).t(klotz(0.98, 1.42, 0.06, 0.02), '#2a2436', { p: [0, 0.8, 0.4] }); const k = d.teil('membran', [0, 0.55, 0.44]); k.t(ring(0.36, 0.06), '#ffb42a', { f: 'glanz' }).t(dreh([[0, 0.02], [0.12, 0.02], [0.33, 0.12]]), '#4a4458', { d: [PI / 2, 0, 0] }).t(kugel(0.14), '#e8e4f4', { p: [0, 0, 0.04], f: 'glanz' });
    const h = d.teil('membran', [0, 1.2, 0.44]); h.t(ring(0.19, 0.045), '#3ad8c8', { f: 'glanz' }).t(kugel(0.11), '#e8e4f4', { p: [0, 0, 0.02], f: 'glanz' }); d.t(rohr([[-0.35, 1.6, 0], [-0.25, 1.85, 0], [0.25, 1.85, 0], [0.35, 1.6, 0]], 0.06, 14), '#ffb42a');
  },
  mixer(d) {
    d.t(dreh([[0, 0], [0.5, 0], [0.54, 0.08], [0.4, 0.5], [0, 0.52]]), '#f05a4a', { f: 'glanz' }).t(zyl(0.12, 0.14, 0.1, 16), '#ffffff', { p: [0, 0.26, 0.46], d: [1.2, 0, 0] }).t(dreh([[0.3, 0.5], [0.46, 1.4], [0.43, 1.4], [0.27, 0.55]]), '#d8f2ff', { f: 'glas' }).t(dreh([[0, 0.55], [0.28, 0.55], [0.38, 1.05], [0, 1.08]]), '#ff8ac0', { f: 'glanz' }).t(zyl(0.48, 0.48, 0.12, 22), '#3a3d46', { p: [0, 1.46, 0] }).t(zyl(0.14, 0.18, 0.12, 14), '#3a3d46', { p: [0, 1.57, 0] }).t(ring(0.26, 0.05, PI), '#d8f2ff', { p: [0.42, 1.0, 0], d: [0, 0, -PI / 2], f: 'glas' });
    const k = d.teil('dreher2', [0, 1.1, 0]); for (let i = 0; i < 3; i++) k.t(kugel(0.1, 8, 6), ['#ff4a5a', '#ffe04a', '#6ad86a'][i], { p: [Math.cos(i * 2.1) * 0.24, 0.04, Math.sin(i * 2.1) * 0.24] }); 
  },
  walkie(d) {
    d.t(klotz(0.8, 1.35, 0.46, 0.12), '#ffb42a', { p: [0, 0.7, 0] }).t(zyl(0.05, 0.07, 0.85, 10), '#3a3d46', { p: [0.26, 1.75, 0] }).t(kugel(0.1), '#ff5a4a', { p: [0.26, 2.2, 0], f: 'glanz' }).t(zyl(0.1, 0.1, 0.16, 12), '#3a3d46', { p: [-0.2, 1.44, 0] }).t(klotz(0.54, 0.3, 0.05, 0.02), '#a8f0c8', { p: [0, 1.08, 0.23], f: 'glanz' });
    for (let k = 0; k < 4; k++) d.t(klotz(0.5, 0.055, 0.05, 0.02), '#8a5a10', { p: [0, 0.78 - k * 0.12, 0.23] }); d.t(kugel(0.09), '#e8453c', { p: [-0.18, 0.24, 0.22] }).t(kugel(0.09), '#3a8ce0', { p: [0.18, 0.24, 0.22] }).t(klotz(0.06, 0.5, 0.2, 0.02), '#3a3d46', { p: [-0.42, 0.85, 0] });
  },
  foehn(d) {
    d.t(dreh([[0, -0.55], [0.3, -0.52], [0.42, -0.25], [0.4, 0.1], [0.28, 0.62], [0.24, 0.62], [0, 0.4]]), '#f0609a', { p: [0, 1.05, 0], d: [PI / 2, 0, 0], f: 'glanz' }).t(ring(0.27, 0.06), '#3a3d46', { p: [0, 1.05, 0.64] }).t(ring(0.4, 0.05), '#ffffff', { p: [0, 1.05, -0.22] }).t(klotz(0.26, 0.95, 0.34, 0.1), '#f0609a', { p: [0, 0.42, -0.12], d: [-0.15, 0, 0] }).t(klotz(0.12, 0.3, 0.06, 0.03), '#ffffff', { p: [0, 0.55, 0.07], d: [-0.15, 0, 0] });
    for (let k = 0; k < 5; k++) d.t(klotz(0.05, 0.3, 0.04, 0.015), '#3a3d46', { p: [(k - 2) * 0.1, 1.05, -0.55] }); d.t(zyl(0.17, 0.17, 0.04, 16), '#ff9a3a', { p: [0, 1.05, 0.55], d: [PI / 2, 0, 0], f: 'licht' });
  },
  // ----- Spitzenjäger -----
  maulwurf(d) { // gräbt sich durch: Erdhügel mit Schnauze und Schaufelpfoten
    d.t(kugel(1.05, 16, 8), '#7a5236', { p: [0, -0.75, -0.1], s: [1, 0.55, 1.15], f: 'matt' }); for (let k = 0; k < 13; k++) { const w = k * 2.1; d.t(kugel(0.16 + (k % 3) * 0.07, 7, 5), k % 2 ? '#8a6040' : '#64412a', { p: [Math.cos(w) * (0.55 + (k % 4) * 0.14), -0.4 - (k % 4) * 0.09, Math.sin(w) * (0.6 + (k % 4) * 0.16) - 0.2], f: 'matt' }); }
    d.t(kapsel(0.42, 0.5), '#4a4048', { p: [0, -0.02, 0.2], d: [1.0, 0, 0], f: 'matt' }).t(kegel(0.22, 0.42, 14), '#4a4048', { p: [0, 0.16, 0.76], d: [PI / 2, 0, 0], f: 'matt' }).t(kugel(0.13), '#ff9aa8', { p: [0, 0.16, 0.98], f: 'glanz' });
    for (const s of [-1, 1]) { const p = d.teil('pfote', [s * 0.42, 0, 0.42]); p.t(kugel(0.24), '#ffb0b8', { p: [s * 0.18, 0, 0.12], s: [1, 0.4, 1.1] }); for (let k = -1; k < 2; k++) p.t(kegel(0.05, 0.2, 6), '#fff4e8', { p: [s * 0.18 + k * 0.13, 0, 0.44], d: [PI / 2, 0, 0] }); }
    d.t(dreh([[0.46, 0], [0.4, 0.2], [0, 0.32]]), '#ffc42a', { p: [0, 0.3, 0.02], d: [0.25, 0, 0], f: 'glanz' }).t(zyl(0.1, 0.1, 0.1, 12), '#fff8c0', { p: [0, 0.5, 0.42], d: [PI / 2, 0, 0], f: 'licht' });
  },
  katze(d) { // von hinten und oben gesehen: Ohren, Streifen, Schwanz
    const b = '#eea050', h = '#c8702a'; d.t(kapsel(0.42, 0.85), b, { p: [0, 0.05, -0.1], d: [PI / 2, 0, 0], f: 'matt' }).t(kugel(0.42), b, { p: [0, 0.4, 0.72], f: 'matt' }).t(kugel(0.3), '#fff4e4', { p: [0, 0.27, 0.92], s: [1, 0.7, 0.75], f: 'matt' }).t(kugel(0.07), '#ff8a98', { p: [0, 0.4, 1.13] }); for (const z of [-0.45, -0.15, 0.15]) d.t(ring(0.4, 0.055, PI), h, { p: [0, 0.06, z], f: 'matt' });
    for (const s of [-1, 1]) { d.t(kegel(0.17, 0.34, 4), b, { p: [s * 0.24, 0.82, 0.66], d: [0, PI / 4, -s * 0.2], f: 'matt' }).t(kegel(0.09, 0.2, 4), '#ffb0a8', { p: [s * 0.24, 0.8, 0.73], d: [0.1, PI / 4, -s * 0.2] }); for (const [z, n] of [[0.42, 'bein1'], [-0.55, 'bein2']]) { const t = d.teil(n, [s * 0.26, -0.12, z]); t.t(kapsel(0.13, 0.34), b, { p: [0, -0.22, 0], f: 'matt' }).t(kugel(0.16), '#fff4e4', { p: [0, -0.48, 0.05], s: [1, 0.6, 1.2], f: 'matt' }); } }
    const s = d.teil('schwanz', [0, 0.2, -0.85]); s.t(rohr([[0, 0, 0], [0, 0.3, -0.35], [0, 0.8, -0.4], [0, 1.15, -0.2]], 0.11, 18), b, { f: 'matt' }).t(kugel(0.14), '#fff4e4', { p: [0, 1.18, -0.18], f: 'matt' }); d.t(ring(0.33, 0.06), '#3a8ce0', { p: [0, 0.22, 0.52], d: [0.5, 0, 0] }).t(kugel(0.09), '#ffd24a', { p: [0, -0.08, 0.72], f: 'metall' });
  },
  kochloeffel(d) { const k = d.teil('wirbel', [0, 0, 0]); k.t(zyl(0.1, 0.13, 1.9, 12), '#d8a868', { d: [PI / 2, 0, 0], p: [0, 0, -0.4], f: 'matt' }).t(kugel(0.46), '#e4b87a', { p: [0, 0, 0.95], s: [1, 0.4, 1.25], f: 'matt' }).t(kugel(0.33), '#a86a30', { p: [0, 0.12, 0.97], s: [1, 0.25, 1.25], f: 'glanz' }).t(ring(0.13, 0.05), '#e8453c', { p: [0, 0, -0.95] }).t(ring(0.13, 0.05), '#ffffff', { p: [0, 0, -1.1] }).t(kugel(0.14), '#c8302a', { p: [0, 0.2, 1.0], s: [1.6, 0.5, 1.4], f: 'glanz' }); },
  flieger(d) {
    const f = (l, farbe) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.flat(), 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(l.length * 2), 2)); d.t(g, farbe, { f: 'matt' }); };
    for (const s of [-1, 1]) { f([[0, 0.12, 1.35], [s * 0.95, 0.3, -0.85], [s * 0.1, 0.14, -0.85]], '#ffffff'); f([[0, 0.12, 1.35], [s * 0.1, 0.14, -0.85], [0, -0.42, -0.75]], '#d4def0'); f([[0, 0.135, 1.2], [s * 0.62, 0.265, -0.8], [s * 0.46, 0.235, -0.8]], '#ff6a5a'); f([[0, 0.137, 1.0], [s * 0.34, 0.215, -0.8], [s * 0.24, 0.195, -0.8]], '#4a9cf0'); }
  },
  zahnbuerste(d) {
    d.t(kapsel(0.15, 1.7), '#3ac8cc', { p: [0, 0, -0.35], d: [PI / 2, 0, 0], s: [1, 1, 1], f: 'glanz' }).t(klotz(0.42, 0.18, 0.85, 0.08), '#f8ffff', { p: [0, 0, 0.92], f: 'glanz' }).t(klotz(0.24, 0.1, 0.6, 0.04), '#ffffff', { p: [0, 0.13, -0.6] }); for (let x = -1; x < 2; x++) for (let z = 0; z < 5; z++) d.t(zyl(0.055, 0.055, 0.3, 7), (x + z) % 2 ? '#4a9cf0' : '#ffffff', { p: [x * 0.125, 0.23, 0.62 + z * 0.15] });
    d.t(rohr([[0, 0.42, 0.62], [0.09, 0.45, 0.76], [-0.09, 0.45, 0.92], [0.08, 0.45, 1.08], [0, 0.48, 1.24]], 0.12, 24), '#ffffff', { f: 'glanz' }).t(rohr([[0, 0.5, 0.64], [0.09, 0.54, 0.76], [-0.09, 0.54, 0.92], [0.08, 0.54, 1.08], [0, 0.58, 1.24]], 0.045, 24), '#ff5a7a', { f: 'glanz' });
  },
  // ----- Abschleppseil: der Haken am Auto davor (die Schnur dazwischen zeichnet Schnur) -----
  gartenschnur(d) { d.t(zyl(0.16, 0.16, 0.5, 12), '#c89a5a', { d: [0, 0, PI / 2] }); for (const s of [-1, 1]) d.t(zyl(0.4, 0.4, 0.08, 20), '#d8a868', { p: [s * 0.28, 0, 0], d: [0, 0, PI / 2] }); d.t(zyl(0.32, 0.32, 0.44, 18), '#9ab84a', { d: [0, 0, PI / 2], f: 'matt' }); for (let k = -2; k < 3; k++) d.t(ring(0.32, 0.045), '#b8d060', { p: [k * 0.085, 0, 0], d: [0, PI / 2, 0], f: 'matt' }); d.t(ring(0.2, 0.05, PI * 1.5), '#dfe4ea', { p: [0, 0, 0.5], d: [0, PI / 2, 0], f: 'metall' }); },
  ladekabel(d) { d.t(klotz(0.62, 0.3, 0.6, 0.1), '#f8fafc', { f: 'glanz' }).t(klotz(0.42, 0.14, 0.34, 0.04), '#cfd6de', { p: [0, 0, 0.42], f: 'metall' }).t(zyl(0.12, 0.16, 0.36, 12), '#e4e8ee', { p: [0, 0, -0.42], d: [PI / 2, 0, 0] }).t(klotz(0.12, 0.03, 0.26, 0.01), '#4ae08a', { p: [0, 0.16, 0], f: 'licht' }); },
  spaghetti(d) { d.t(klotz(0.1, 0.07, 1.0, 0.03), '#dfe4ea', { p: [0, 0.12, -0.35], f: 'metall' }).t(klotz(0.42, 0.06, 0.2, 0.03), '#dfe4ea', { p: [0, 0.12, 0.2], f: 'metall' }); for (const x of [-0.17, -0.057, 0.057, 0.17]) d.t(klotz(0.06, 0.05, 0.48, 0.02), '#dfe4ea', { p: [x, 0.1, 0.48], f: 'metall' }); for (let k = 0; k < 7; k++) d.t(ring(0.24, 0.05), k % 2 ? '#f4d878' : '#e8c454', { p: [0, 0.08, 0.38], d: [k * 0.5, k * 0.9, 0] }); d.t(kugel(0.22), '#c83a24', { p: [0, 0.26, 0.4], s: [1.2, 0.5, 1], f: 'glanz' }).t(kugel(0.07), '#58b84a', { p: [0.05, 0.38, 0.42], s: [1.5, 0.4, 1] }); },
  springseil(d) { for (const s of [-1, 1]) d.t(dreh([[0, -0.4], [0.13, -0.4], [0.17, -0.3], [0.13, 0], [0.15, 0.3], [0.08, 0.4], [0, 0.4]]), s > 0 ? '#ff6a5a' : '#4a9cf0', { p: [s * 0.2, 0, 0], d: [PI / 2, 0, s * 0.2], f: 'glanz' }).t(ring(0.145, 0.035), '#ffffff', { p: [s * 0.2, 0, -0.12] }).t(ring(0.145, 0.035), '#ffffff', { p: [s * 0.2, 0, 0.1] }); d.t(kugel(0.13), '#ffd24a', { p: [0, 0, -0.42] }); },
  klopapier(d) { d.t(dreh([[0.16, -0.36], [0.46, -0.36], [0.48, -0.33], [0.48, 0.33], [0.46, 0.36], [0.16, 0.36], [0.16, -0.36]], 26), '#fdfaf4', { d: [0, 0, PI / 2], f: 'matt' }).t(zyl(0.165, 0.165, 0.74, 16), '#c89a6a', { d: [0, 0, PI / 2], f: 'matt' }).t(klotz(0.7, 0.03, 0.6, 0.01), '#fdfaf4', { p: [0, -0.46, -0.28], f: 'matt' }); for (const x of [-0.37, 0.37]) d.t(ring(0.32, 0.015), '#e4dccc', { p: [x, 0, 0], d: [0, PI / 2, 0], f: 'matt' }); },
  // ----- Clous -----
  sprenger(d) {
    d.t(dreh([[0, 0], [0.62, 0], [0.66, 0.08], [0.5, 0.2], [0.22, 0.28], [0.18, 0.75], [0, 0.78]]), '#36b04e', { f: 'glanz' }).t(ring(0.55, 0.05), '#ffd24a', { p: [0, 0.14, 0], d: [PI / 2, 0, 0] }).t(rohr([[0.4, 0.15, 0], [0.8, 0.1, 0.2], [1.0, 0.08, 0.7]], 0.09, 12), '#36b04e');
    d.t(zyl(5.2, 5.4, 0.03, 40), '#a8dcff', { p: [0, 0.05, 0], f: 'glas' }).t(zyl(3.1, 3.4, 0.03, 32), '#a8dcff', { p: [0.6, 0.08, 0.3], f: 'glas' }); // nasser Boden
    const k = d.teil('dreher3', [0, 0.85, 0]); k.t(kugel(0.24), '#ff7a2a', { f: 'glanz' }); for (const s of [-1, 1]) { k.t(rohr([[0, 0, 0], [s * 0.4, 0.06, 0], [s * 0.72, 0.16, 0]], 0.08, 10), '#3aa0e0', { f: 'glanz' }).t(kugel(0.13), '#ffd24a', { p: [s * 0.74, 0.17, 0], f: 'glanz' });
      k.t(rohr([[s * 0.8, 0.18, 0], [s * 3, 1.5, s * 0.25], [s * 6, 1.5, s * 0.9], [s * 9, -0.6, s * 1.9]], 0.16, 30), '#a8e2ff', { f: 'wasser' }).t(rohr([[s * 0.8, 0.18, 0], [s * 3, 1.35, s * 0.32], [s * 5.8, 1.3, s * 1.05], [s * 8, -0.6, s * 2]], 0.09, 26), '#eefaff', { f: 'wasser' }); }
  },
  fernbedienung(d) {
    d.t(klotz(0.78, 1.7, 0.34, 0.14), '#3a3d48', { p: [0, 0.85, 0], f: 'glanz' }).t(zyl(0.12, 0.12, 0.08, 14), '#ff4a4a', { p: [0, 1.48, 0.18], d: [PI / 2, 0, 0], f: 'glanz' }).t(zyl(0.27, 0.27, 0.07, 20), '#6a6e7c', { p: [0, 1.05, 0.18], d: [PI / 2, 0, 0], f: 'glanz' }); for (const x of [-0.12, 0.06]) d.t(kegel(0.11, 0.17, 3), '#8affd8', { p: [x, 1.05, 0.24], d: [0, 0, PI / 2], f: 'licht' });
    ['#ff7a5a', '#6ad86a', '#ffd84a', '#5ab4ff', '#dfe4ea', '#dfe4ea', '#dfe4ea', '#dfe4ea', '#dfe4ea'].forEach((f, k) => d.t(kugel(0.075, 10, 6), f, { p: [((k % 3) - 1) * 0.21, 0.66 - Math.floor(k / 3) * 0.19, 0.18], s: [1, 1, 0.6] })); d.t(kugel(0.1), '#8a2a3a', { p: [0, 1.7, 0], s: [1.6, 0.6, 1], f: 'glanz' });
  },
  pfanne(d) { d.t(dreh([[0, 0.1], [0.66, 0.1], [0.9, 0.36], [0.96, 0.36], [0.96, 0.31], [0.72, 0], [0, 0]], 30), '#3e4450', { f: 'metall' }).t(zyl(0.66, 0.66, 0.02, 28), '#262a32', { p: [0, 0.12, 0], f: 'glanz' }).t(klotz(0.2, 0.13, 1.35, 0.06), '#e8564a', { p: [0, 0.3, -1.55], f: 'glanz' }).t(klotz(0.16, 0.08, 0.4, 0.03), '#c8ccd4', { p: [0, 0.29, -0.95], f: 'metall' }).t(ring(0.07, 0.03), '#c8ccd4', { p: [0, 0.3, -2.26], d: [PI / 2, 0, 0], f: 'metall' }).t(kugel(0.46), '#ffffff', { p: [0.05, 0.14, 0.05], s: [1, 0.12, 0.85] }).t(kugel(0.19), '#ffb82a', { p: [0.08, 0.2, 0.08], s: [1, 0.6, 1], f: 'glanz' }); },
  murmelsack(d) {
    d.t(dreh([[0, 0], [0.45, 0.02], [0.68, 0.3], [0.62, 0.66], [0.3, 0.92], [0.26, 1.0], [0.46, 1.22], [0.4, 1.22], [0.2, 1.0]], 20), '#5a6ad8', { f: 'matt' }).t(ring(0.28, 0.055), '#ffd24a', { p: [0, 0.97, 0], d: [PI / 2, 0, 0] }).t(rohr([[0.28, 0.97, 0], [0.55, 0.85, 0.12], [0.6, 0.6, 0.2]], 0.04, 10), '#ffd24a').t(kugel(0.09), '#ffd24a', { p: [0.6, 0.56, 0.2] });
    for (let k = 0; k < 6; k++) d.t(kugel(0.14, 12, 8), ['#ff5a5a', '#4ad88a', '#ffd84a', '#4ab4ff', '#d87aff', '#ff9a3a'][k], { p: [Math.cos(k * 1.05) * 0.24, 1.2 + (k % 2) * 0.1, Math.sin(k * 1.05) * 0.24], f: 'glanz' }); for (let k = 0; k < 6; k++) d.t(kugel(0.1, 8, 6), '#ffffff', { p: [Math.cos(k * 1.05) * 0.64, 0.42, Math.sin(k * 1.05) * 0.64], s: [1, 1, 1], f: 'matt' });
  },
  seifenblase(d) { d.t(kugel(1, 30, 20), '#c8ecff', { f: 'glas' }).t(kugel(0.93, 24, 16), '#ffc8f0', { f: 'glas' }); for (const [a, b, r] of [[-0.45, 0.62, 0.17], [-0.6, 0.4, 0.08], [0.5, -0.5, 0.1]]) d.t(kugel(r, 10, 8), '#ffffff', { p: [a, b, 0.6], s: [1.3, 1, 0.4], f: 'licht' }); d.t(ring(0.985, 0.022), '#ffe0a0', { d: [0.5, 0.4, 0], f: 'glas' }).t(ring(0.985, 0.022), '#a0ffe0', { d: [1.2, -0.5, 0], f: 'glas' }); },
};
const vorlagen = {};
export function modell(art, umgebung = null) {
  if (!vorlagen[art]) { const d = new Ding(art); MODELL[art](d); vorlagen[art] = d.fertig(); }
  if (umgebung) umgebungSetzen(vorlagen[art], umgebung);
  return vorlagen[art].clone();
}

// Die Schnur zwischen zwei Autos: ein Schlauch aus festen Punkten, der jedes Bild neu gelegt wird
const SCHNUR = { // breit/hoch: Querschnitt, a/b: Farben im Wechsel
  gartenschnur: { breit: 0.13, hoch: 0.13, a: '#b8d060', b: '#8aa83a' }, ladekabel: { breit: 0.13, hoch: 0.13, a: '#f8fafc', b: '#dfe6ee' }, spaghetti: { breit: 0.24, hoch: 0.1, a: '#f8dc80', b: '#e8c050' },
  springseil: { breit: 0.14, hoch: 0.14, a: '#ff6a5a', b: '#fff4e4' }, klopapier: { breit: 0.5, hoch: 0.02, a: '#fffdf8', b: '#f0e8dc' },
};
const SN = 26, SR = 6;
class Schnur {
  constructor(art) {
    const o = (this.o = SCHNUR[art] || SCHNUR.gartenschnur), n = SN * SR, farben = new Float32Array(n * 3), idx = [], c = new THREE.Color();
    for (let k = 0; k < SN; k++) for (let j = 0; j < SR; j++) { c.set(k % 2 ? o.a : o.b); farben.set([c.r, c.g, c.b], (k * SR + j) * 3); if (k < SN - 1) { const a = k * SR + j, b = k * SR + ((j + 1) % SR); idx.push(a, a + SR, b, b, a + SR, b + SR); } }
    const g = (this.geo = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(farben, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })); this.mesh.frustumCulled = false; this.mesh.castShadow = true;
  }
  legen(punkt) { // punkt(t) gibt { x, y, z } für t von 0 bis 1
    const p = this.geo.attributes.position, nn = this.geo.attributes.normal, l = []; for (let k = 0; k < SN; k++) l.push(punkt(k / (SN - 1)));
    for (let k = 0; k < SN; k++) { const a = l[Math.max(0, k - 1)], b = l[Math.min(SN - 1, k + 1)], q = l[k], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, rx = -(b.z - a.z) / d, rz = (b.x - a.x) / d;
      for (let j = 0; j < SR; j++) { const w = (j / SR) * 2 * PI, c = Math.cos(w), s = Math.sin(w); p.setXYZ(k * SR + j, q.x + rx * c * this.o.breit, q.y + s * this.o.hoch, q.z + rz * c * this.o.breit); nn.setXYZ(k * SR + j, rx * c, s, rz * c); } }
    p.needsUpdate = nn.needsUpdate = true;
  }
  weg() { this.mesh.removeFromParent(); this.geo.dispose(); this.mesh.material.dispose(); }
}

// ---------- Hilfen ----------
const dWinkel = (w) => Math.atan2(Math.sin(w), Math.cos(w));
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const umlauf = (d, L) => ((d % L) + L) % L; // Weg nach vorne, einmal rundherum gemessen
// Zufall, der auf allen Geräten gleich ausfällt (die Murmeln eines Sacks): aus der Kennung des Geschosses
function gleicherZufall(text) { let h = 2166136261; for (let k = 0; k < text.length; k++) h = Math.imul(h ^ text.charCodeAt(k), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9; h ^= h >>> 13; return (h >>> 0) / 4294967296; }; }
const MURMELFARBEN = ['#ff5a5a', '#4ad88a', '#ffd84a', '#4ab4ff', '#d87aff', '#ff9a3a', '#ffffff'];
let murmelGeo = null;
function murmelNetz(k) {
  if (!murmelGeo) { const d = new Ding('murmel'); d.t(kugel(0.36, 14, 10), '#ffffff', { f: 'glanz' }); for (const a of [0, 1.6]) d.t(ring(0.33, 0.05), '#8890a0', { d: [a, a * 0.7, 0], f: 'glanz' }); murmelGeo = d.fertig().children[0].geometry; }
  const m = new THREE.InstancedMesh(murmelGeo, stoff('glanz'), k.length), c = new THREE.Color();
  k.forEach((x, n) => m.setColorAt(n, c.set(x.farbe))); m.frustumCulled = false; m.castShadow = true; return m;
}

// ---------- Geschosse und Wirkungen ----------
export class Waffen {
  constructor(spiel) {
    this.spiel = spiel; // { szene, strecke, autos, effekte, ton, netz, gehoertMir, meldung, lauf (das Rennen), dinge (Gegenstände des Zimmers), umgebung }
    this.liste = []; this.auftritte = []; this.seile = []; this.zaehler = 0; this.schockZeit = -99;
  }
  leeren() {
    for (const g of this.liste) { g.mesh.removeFromParent(); if (g.k) g.mesh.dispose(); }
    for (const u of this.auftritte) u.mesh.removeFromParent();
    for (const s of this.seile) { s.schnur.weg(); s.haken.removeFromParent(); }
    this.liste = []; this.auftritte = []; this.seile = []; this.schockZeit = -99;
  }
  get zeit() { return this.spiel.lauf ? this.spiel.lauf.zeit : 0; }
  auto(id) { return this.spiel.autos.find((a) => a.id === id); }
  neueId() { return this.spiel.netz.ich + '-' + ++this.zaehler; }
  geschuetzt(a) { return a.schutz > 0 || a.schutzNach > 0 || a.blase > 0 || !!a.spult || a.fertig; }
  // Lage im Feld in Sekunden (js/verteilung.js), einmal je Bild gerechnet
  lage(a) { if (a.lageZeit !== this.zeit) { a.lageZeit = this.zeit; a.lage_ = lageVon(a, this.spiel.autos, this.spiel.strecke.L); } return a.lage_; }

  // ----- Kiste -----
  ausKiste(a) {
    const sp = this.spiel, lauf = sp.lauf, t = this.zeit, treffer = (a.trefferZeiten || []).filter((x) => t - x < REGEL.pechZeit).length;
    // Schon vergeben zählt mit: Ein Spitzenjäger in der Hand ist gleich einer in der Luft
    const jaeger = this.liste.some((g) => g.mech === 'spitze') || sp.autos.some((b) => b.hatJaeger || (b.items[0] && mechVon(b.items[0].art) === 'spitze'));
    const { wirkung, munition } = ziehe({ ...this.lage(a), zeit: t, letzteRunde: a.s > (lauf.runden - 1) * sp.strecke.L, treffer, zuletzt: a.gezogen || [], jaeger, seitSchock: t - this.schockZeit,
      clouFliegt: mechVon(dingFuer(sp.dinge, 'clou')) === 'blase', hilfe: lauf.hilfe ?? 1 });
    a.gezogen = [...(a.gezogen || []), wirkung].slice(-2); if (wirkung === 'schock') this.schockZeit = t;
    a.items.push({ art: dingFuer(sp.dinge, wirkung), munition }); a.itemRoll = a.ki ? 0.5 : 0.9;
  }

  // ----- Einsetzen -----
  // Knopf gedrückt: Falle und Schild hängen dann hinter dem Auto, bis der Knopf losgelassen wird. Alles andere wirkt sofort.
  druecke(a, rueck = false) {
    const it = a.items[0]; if (!it || a.haelt) return;
    const mech = mechVon(it.art);
    if (HALTBAR[mech]) { a.haelt = mech; this.spiel.ton.halten(a); } else this.benutze(a, rueck);
  }
  loslassen(a) { if (!a.haelt) return; a.haelt = null; if (a.items[0]) this.benutze(a); }

  // Setzt den Gegenstand ein. Gibt false zurück, wenn es gerade nicht geht (dann behält man ihn)
  benutze(a, rueck = false) {
    const it = a.items[0]; if (!it) return false;
    const sp = this.spiel, st = sp.strecke, aus = it.art, mech = mechVon(aus), fx = Math.sin(a.winkel), fz = Math.cos(a.winkel);
    const nichts = (text) => { if (a.mein) { sp.meldung(a, text, 0.9, true); sp.ton.nichts(a); } return false; };
    const senden = (z) => sp.netz.sende({ t: 'j', a: a.id, aus, z });
    let d = null;
    if (mech === 'schub') { const stark = (a.drift || 0) > 0.45 && a.tempo > 8; this.schub(a, aus, stark); senden(stark ? 1 : 0); }
    else if (mech === 'schild') { a.schild = 9; a.parade = PARADE; sp.ton.schild(a); sp.effekte.ring(a.x, a.y, a.z, '#7fe3ff', 4, 0.35); senden(); }
    else if (mech === 'schock') { this.schocken(a.id, aus); senden(); }
    else if (mech === 'pfanne') { this.hauen(a.id, aus); senden(); }
    else if (mech === 'spulen') { const z = this.zielVor(a, SPUL_WEIT); if (!z) return nichts('Keiner vor dir'); this.spulen(a.id, z.id, aus); senden(z.id); }
    else if (mech === 'seil') { const z = this.zielVor(a, SEIL_WEIT); if (!z) return nichts('Keiner in Reichweite'); this.einhaken(a.id, z.id, aus); senden(z.id); }
    else {
      const lage = finde(st, a.x, a.y, a.z, a.i, true), s0 = lage.s;
      const ab = (weg, quer, v) => { const i = punktBei(st, s0 + weg).i, q = klemme(quer, -st.grenzeL[i] + 1.1, st.grenzeR[i] - 1.1), o = punktBei(st, s0 + weg, q); return { id: this.neueId(), mech, aus, von: a.id, x: o.x, y: o.y, z: o.z, i, s: umlauf(s0 + weg, st.L), q, w: o.winkel, v, r: 1 }; };
      if (mech === 'falle' || mech === 'sprenger') d = ab(mech === 'falle' ? -2.9 : -4, a.quer, 0);
      else if (mech === 'murmeln') d = ab(-2.5, a.quer, 13);
      else if (mech === 'spitze') {
        if (this.liste.some((g) => g.mech === 'spitze')) return nichts('Es jagt schon einer');
        const z = this.fuehrender(a); if (!z) return nichts('Keiner vor dir');
        d = ab(2, a.quer, 74); d.ziel = z.id;
      } else if (rueck || mech === 'abpraller') { // frei rollend oder fliegend, folgt nur dem Boden
        const r = rueck ? -1 : 1, x = a.x + fx * 2.3 * r, z = a.z + fz * 2.3 * r, n = finde(st, x, a.y, z, a.i, true);
        d = { id: this.neueId(), mech, aus, von: a.id, x, y: n.hoehe, z, i: n.i, s: n.s, q: n.quer, w: a.winkel + (rueck ? PI : 0), v: mech === 'abpraller' ? Math.max(48, a.vorwaerts * r + 19) : 52, r, frei: 1 };
      } else { const z = this.zielVor(a, mech === 'blase' ? 4 : 5); d = ab(2.3, a.quer, mech === 'blase' ? Math.max(44, a.vorwaerts + 15) : Math.max(56, a.vorwaerts + 20)); d.ziel = z ? z.id : null; }
      for (const k of ['x', 'y', 'z', 's', 'q', 'w']) d[k] = Math.round(d[k] * 1000) / 1000;
      this.neu(d); sp.netz.sende({ t: 'w', d }); sp.ton.schuss(mech, a, aus);
    }
    if (--it.munition <= 0) a.items.shift();
    return true;
  }

  // Das nächste Auto davor auf der Strecke, höchstens so viele Sekunden entfernt (auch Überrundete: die sind auch im Weg)
  zielVor(a, sek) { const l = this.lage(a); return l.vorAuto && l.vorn <= sek ? l.vorAuto : null; }
  fuehrender(a) { let b = null; for (const x of this.spiel.autos) if (x !== a && !x.fertig && (!b || x.s > b.s)) b = x; return b; }

  // ----- Wirkungen am Auto (auf allen Geräten gezeigt, gewirkt wird nur auf eigene Autos) -----
  schub(a, aus, stark) {
    const sp = this.spiel, dauer = stark ? 2.3 : 1.35; sp.ton.schub(a, aus, stark); this.auftritt(a, aus, dauer, 'schub');
    if (stark) sp.effekte.ring(a.x, a.y, a.z, '#ff6af0', 5, 0.4);
    if (!sp.gehoertMir(a)) return;
    a.turbo = Math.max(a.turbo, dauer); const v = stark ? 8 : 4; a.vx += Math.sin(a.winkel) * v; a.vz += Math.cos(a.winkel) * v;
    if (stark && a.mein) sp.meldung(a, 'Drift-Schub!', 1, true);
  }
  // Schild fängt etwas ab, das kein Geschoss ist
  abfangen(a) { if (!(a.schild > 0)) return false; a.schild = 0; a.parade = 0; this.spiel.effekte.ring(a.x, a.y, a.z, '#7fe3ff', 6, 0.4); this.spiel.ton.abgewehrt(a); if (a.mein) this.spiel.meldung(a, 'Abgewehrt!', 0.9, true); return true; }
  erwischt(a, text) { (a.trefferZeiten ||= []).push(this.zeit); if (a.trefferZeiten.length > 6) a.trefferZeiten.shift(); if (a.mein) this.spiel.meldung(a, text, 1.1, true); }

  // Schockwelle: alle bis 3 Sekunden vor dem Absender stottern kurz
  schocken(vonId, aus) {
    const sp = this.spiel, von = this.auto(vonId); if (!von) return;
    this.schockZeit = this.zeit; this.auftritt(von, aus, 1.2, 'dach'); sp.ton.schock(aus, von);
    for (const [w, d] of [[22, 0.6], [15, 0.8], [9, 1]]) sp.effekte.ring(von.x, von.y, von.z, ITEMS[aus].farbe, w, d, 0.1, 0.35);
    this.wellen = { s: von.s, bis: 0, zeit: 0, von: vonId, farbe: ITEMS[aus].farbe };
    for (const a of sp.autos) {
      if (a === von || a.fertig || sekunden(umlauf(a.s - von.s, sp.strecke.L), von.tempoMittel) > SCHOCK_WEIT) continue;
      sp.effekte.blitze(a.x, a.y, a.z); sp.effekte.blitze(a.x, a.y + 0.6, a.z);
      if (!sp.gehoertMir(a) || this.geschuetzt(a) || this.abfangen(a)) continue;
      a.stoer = 2.1; sp.ton.gestoert(a); this.erwischt(a, 'Gestört!');
    }
  }
  // Bratpfanne: Wer daneben fährt, wird quer über die Bahn geschoben
  nachbarn(a) { const L = this.spiel.strecke.L; return this.spiel.autos.filter((b) => { if (b === a || b.fertig || Math.abs(b.y - a.y) > 2) return false; const d = umlauf(b.s - a.s + L / 2, L) - L / 2; return Math.abs(d) < 4.6 && Math.abs(b.quer - a.quer) < 7.5; }); }
  hauen(vonId, aus) {
    const sp = this.spiel, st = sp.strecke, von = this.auto(vonId); if (!von) return;
    const l = this.nachbarn(von); this.auftritt(von, aus, 0.75, 'schwung', l.length ? Math.sign(l[0].quer - von.quer) || 1 : 1); sp.ton.pfanne(von, l.length > 0);
    for (const a of l) {
      const s = Math.sign(a.quer - von.quer) || 1, r = st.R[a.i]; sp.effekte.sterne(a.x, a.y + 1, a.z);
      if (!sp.gehoertMir(a) || this.geschuetzt(a) || this.abfangen(a)) continue;
      a.vx += r.x * s * 21; a.vz += r.z * s * 21; a.rutsch = 0.75; a.vy = 4; a.boden = false; a.y += 0.08; a.schutzNach = 0.9; this.erwischt(a, 'Weggeschoben!');
    }
    if (von.mein && l.length) sp.meldung(von, 'Gong!', 0.9, true);
  }
  // Fernbedienung: Das Auto davor läuft anderthalb Sekunden rückwärts, wie eine alte Videokassette
  spulen(vonId, zielId, aus) {
    const sp = this.spiel, von = this.auto(vonId), a = this.auto(zielId); if (!von || !a) return;
    this.auftritt(von, aus, 1.0, 'dach'); sp.ton.spulen(a); sp.effekte.strahl(von.x, von.y + 2, von.z, a.x, a.y + 1, a.z, '#8affd8');
    if (sp.gehoertMir(a)) { if (this.geschuetzt(a) || this.abfangen(a)) return; a.spult = { t: 0, spur: a.spur || [] }; this.erwischt(a, 'Zurückgespult!'); }
    a.flimmer = 0.95; if (von.mein) sp.meldung(von, 'Zurückgespult!', 1, true);
  }
  // Abschleppseil: hakt sich ein und zieht drei Sekunden lang
  einhaken(vonId, zielId, aus) {
    const sp = this.spiel, von = this.auto(vonId), ziel = this.auto(zielId); if (!von || !ziel) return;
    const s = { von, ziel, aus, t: 0, schnur: new Schnur(aus), haken: modell(aus, sp.umgebung) }; sp.szene.add(s.schnur.mesh, s.haken); this.seile.push(s); von.amSeil = s; sp.ton.seil(von);
    if (ziel.mein) sp.meldung(ziel, 'Da hängt einer dran!', 1.2, true);
  }

  // Ein Ding taucht kurz am Auto auf (Schub hinten, Schockwelle auf dem Dach, Pfanne im Schwung)
  auftritt(a, art, dauer, wo, seite = 1) { const mesh = modell(art, this.spiel.umgebung); mesh.scale.setScalar(0.01); a.modell.wurzel.add(mesh); this.auftritte.push({ a, mesh, art, dauer, wo, seite, t: 0 }); }

  // ----- Geschosse, Fallen und Clous auf der Bahn -----
  neu(d) {
    if (!ITEMS[d.aus] || !this.spiel.strecke) return null;
    const g = { ...d, t: 0, mesh: null, wz: d.w, y0: d.y };
    if (g.mech === 'murmeln') {
      const z = gleicherZufall(String(g.id)); g.k = Array.from({ length: 20 }, (_, n) => ({ s: g.s - z() * 1.2, q: g.q + (z() - 0.5) * 1.6, v: g.v * (0.75 + z() * 0.6), vq: (z() - 0.5) * 9, da: true, ab: n * 0.045, rolle: z() * 6, farbe: MURMELFARBEN[n % MURMELFARBEN.length] })); g.mesh = murmelNetz(g.k);
      const von = this.auto(g.von); if (von) this.auftritt(von, g.aus, 1.1, 'dach');
    } else g.mesh = modell(g.aus, this.spiel.umgebung);
    if (g.mech === 'sprenger') g.neigung = this.steigung(g.s);
    this.spiel.szene.add(g.mesh); this.liste.push(g); this.stellen(g, 0);
    return g;
  }
  steigung(s) { const st = this.spiel.strecke, a = punktBei(st, s - 1.5), b = punktBei(st, s + 1.5); return Math.atan2(b.y - a.y, 3); }

  // Weg damit, mit dem Effekt, der zum Ding passt. 'halt:<auto>' ist die Falle, die jemand hinter sich herzieht, '<id>#<n>' eine Murmel
  weg(id, zerplatzt = true) {
    id = String(id);
    if (id.startsWith('halt:')) { const b = this.auto(id.slice(5)); if (b) { b.haltSperre = this.zeit + 0.6; if (b.haelt) { const h = this.halteOrt(b); this.zerplatzen(b.items[0]?.art || dingFuer(this.spiel.dinge, b.haelt), h.x, h.y, h.z); } b.haelt = null; if (this.spiel.gehoertMir(b)) b.items.length = 0; } return; }
    const [kern, nr] = id.split('#'), k = this.liste.findIndex((g) => g.id === kern); if (k < 0) return;
    const g = this.liste[k];
    if (nr !== undefined) { const m = g.k && g.k[+nr]; if (m && m.da) { m.da = false; this.spiel.effekte.splitter(m.x, m.y + 0.3, m.z, [m.farbe], 4); } return; }
    g.mesh.removeFromParent(); if (g.k) g.mesh.dispose(); this.liste.splice(k, 1);
    if (zerplatzt) this.zerplatzen(g.aus, g.x, g.y, g.z);
  }
  zerplatzen(art, x, y, z) {
    const e = this.spiel.effekte, t = this.spiel.ton, o = { x, y, z }, f = ITEMS[art] ? ITEMS[art].farbe : '#fff';
    switch (art) {
      case 'spielrakete': case 'korken': e.knall(x, y, z, 0.8); t.knall(0.8, o); break;
      case 'katze': case 'maulwurf': e.splitter(x, y + 0.4, z, art === 'katze' ? ['#fff4e4', '#eea050'] : ['#7a5236', '#8a6040', '#5a3a24'], 26); e.sterne(x, y + 1, z); t.knall(0.6, o); break;
      case 'kochloeffel': case 'zahnbuerste': case 'flieger': e.sterne(x, y + 1, z); e.splitter(x, y + 0.6, z, ['#ffffff', f], 18); e.ring(x, y, z, '#ffe08a', 7, 0.4); t.knall(0.6, o); break;
      case 'seife': case 'ente': case 'badekugel': case 'seifenblase': e.blasen(x, y + 0.5, z, 16); e.splitter(x, y + 0.5, z, [f, '#ffffff'], art === 'seifenblase' ? 4 : 12); if (art === 'ente') t.quietsch(o); else t.platsch(o); if (art === 'badekugel') for (let k = 0; k < 6; k++) e.qualm(x + e.z(), y + 0.6, z + e.z(), k % 2 ? '#c8a4f8' : '#ff9ad0', 0.5); break;
      case 'wolle': case 'kissen': case 'teddy': e.splitter(x, y + 0.6, z, [f, '#ffffff'], 16, true); t.dumpf(o); break;
      case 'apfel': case 'banane': e.splitter(x, y + 0.5, z, [f, '#fff3c0'], 16); t.platsch(o); break;
      case 'schaum': e.blasen(x, y + 0.8, z, 12); e.splitter(x, y + 0.6, z, ['#ffffff'], 12, true); t.platsch(o); break;
      default: e.splitter(x, y + 0.5, z, [f, '#ffffff', '#ffe08a'], 16); e.funken(x, y + 0.6, z, 10); t.klirr(o);
    }
  }

  // ----- Treffer (nur für eigene Autos aufgerufen) -----
  treffer(a, g) {
    const sp = this.spiel, fx = Math.sin(a.winkel), fz = Math.cos(a.winkel), hinten = (g.x - a.x) * fx + (g.z - a.z) * fz < 0;
    let s = 0; // 0 getroffen, 1 abgefangen, 2 zurückgeworfen
    if (a.haelt && hinten && FLIEGT[g.mech] && g.mech !== 'spitze') { // die Falle oder der Schild dahinter fängt es ab
      s = 1; const h = this.halteOrt(a); this.zerplatzen(a.items[0].art, h.x, h.y, h.z); a.haelt = null; a.items.length = 0; sp.ton.abgewehrt(a); if (a.mein) sp.meldung(a, 'Abgefangen!', 1, true); a.schutz = Math.max(a.schutz, 0.25);
    } else if (a.schild > 0) { const parade = a.parade > 0 && FLIEGT[g.mech] && g.mech !== 'spitze'; s = parade ? 2 : 1; this.abfangen(a); a.schutz = Math.max(a.schutz, 0.25); if (parade) this.zurueckwerfen(a, g, hinten); }
    if (!s) this.wirke(a, g);
    const schuetze = this.auto(g.von); if (!s && schuetze && schuetze.mein && schuetze !== a) sp.meldung(schuetze, 'Treffer!', 1, true);
    this.weg(g.id, g.mech !== 'blase' || s > 0); sp.netz.sende({ t: 'h', g: g.id, a: a.id, art: g.aus, s, von: g.von });
  }
  zurueckwerfen(a, g, hinten) {
    const sp = this.spiel, r = hinten ? -1 : 1, st = sp.strecke, p = punktBei(st, a.s + 3 * r, a.quer);
    const d = { id: this.neueId(), mech: g.mech, aus: g.aus, von: a.id, x: p.x, y: p.y, z: p.z, i: p.i, s: umlauf(a.s + 3 * r, st.L), q: a.quer, w: g.frei ? g.w + PI : p.winkel + (r < 0 ? PI : 0), v: Math.max(50, g.v), r, ziel: g.von, frei: g.frei };
    this.neu(d); sp.netz.sende({ t: 'w', d }); sp.effekte.sterne(a.x, a.y + 1.5, a.z); sp.ton.zurueckgeworfen(a); if (a.mein) sp.meldung(a, 'Zurück an Absender!', 1.2, true);
  }
  // Was der Treffer mit dem Auto macht: eine schnelle Drehung, danach zeigt es wieder in die alte Richtung.
  // Fallen sind milder als Geschosse: Sonst zieht der Führende einfach davon.
  wirke(a, g) {
    const sp = this.spiel, wild = Math.random() < 0.5 ? -1 : 1, hops = (v) => { if (v) { a.vy = v; a.boden = false; a.y += 0.1; } };
    const drehen = (dauer, rest, hoch) => { a.drehen(dauer, wild); a.vx *= rest; a.vz *= rest; hops(hoch); };
    const glatt = g.aus === 'banane' || g.aus === 'seife';
    a.schutzNach = SPERRE[g.mech] ?? 0.4;
    if (g.mech === 'falle') { drehen(glatt ? 0.65 : 0.5, glatt ? 0.82 : 0.68, glatt ? 0 : 6); sp.ton.dreher(a); }
    else if (g.mech === 'lenk') drehen(0.8, 0.35, 8);
    else if (g.mech === 'abpraller') { drehen(0.6, 0.5, 5); sp.ton.dreher(a); }
    else if (g.mech === 'spitze') { drehen(1.1, 0.22, 11); const r = sp.strecke.R[a.i]; a.vx += r.x * wild * 5; a.vz += r.z * wild * 5; sp.effekte.ring(a.x, a.y, a.z, '#ffd24a', 12, 0.6); }
    else if (g.mech === 'murmeln') { drehen(0.4, 0.75, 0); sp.ton.dreher(a); }
    else if (g.mech === 'blase') { a.blase = 2.0; a.blaseV = Math.min(5, a.tempo * 0.3 + 1); a.drehen(2.0, wild); sp.ton.blase(a); }
    this.erwischt(a, g.mech === 'blase' ? 'Abgehoben!' : g.mech === 'falle' && glatt ? 'Ausgerutscht!' : g.mech === 'murmeln' ? 'Murmeln!' : 'Getroffen!');
  }

  // ----- Nachrichten anderer Geräte -----
  fremderSchuss(d) { if (!d || !ITEMS[d.aus] || mechVon(d.aus) !== d.mech || ![d.x, d.y, d.z, d.s, d.q, d.w, d.v].every(Number.isFinite)) return; const a = this.auto(d.von); this.neu(d); this.spiel.ton.schuss(d.mech, a, d.aus); }
  fremderEinsatz(d) {
    const a = this.auto(d.a), mech = ITEMS[d.aus] && mechVon(d.aus); if (!a || !mech) return;
    if (mech === 'schub') this.schub(a, d.aus, !!d.z); else if (mech === 'schild') { this.spiel.ton.schild(a); this.spiel.effekte.ring(a.x, a.y, a.z, '#7fe3ff', 4, 0.35); }
    else if (mech === 'schock') this.schocken(a.id, d.aus); else if (mech === 'pfanne') this.hauen(a.id, d.aus); else if (mech === 'spulen') this.spulen(a.id, d.z, d.aus); else if (mech === 'seil') this.einhaken(a.id, d.z, d.aus);
  }
  fremderTreffer(d) {
    const a = this.auto(d.a), blase = ITEMS[d.art] && mechVon(d.art) === 'blase'; this.weg(d.g, !blase || d.s > 0); if (!a) return;
    if (d.s) this.spiel.effekte.ring(a.x, a.y, a.z, '#7fe3ff', 6, 0.4);
    else { if (blase) a.blaseSicht = 2.0; if (d.von) { const s = this.auto(d.von); if (s && s.mein) this.spiel.meldung(s, 'Treffer!', 1, true); } }
  }

  // ----- Ein Bild weiter -----
  schritt(dt) {
    this.autosSchritt(dt); this.seileSchritt(dt); this.auftritteSchritt(dt);
    // Geschosse in kleinen Schritten, damit bei hohem Tempo keins durch ein Auto hindurchspringt
    const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n;
    for (const g of [...this.liste]) {
      let da = true; for (let k = 0; k < n && da; k++) { g.t += h; da = this.bewegen(g, h) && !this.pruefen(g); }
      if (da) this.stellen(g, dt);
    }
    this.halteStoesse(); this.warnen(dt);
  }

  // Bewegt ein Ding. false: Es ist weg
  bewegen(g, dt) {
    const sp = this.spiel, st = sp.strecke, L = st.L;
    if (g.mech === 'falle') { if (g.t > 45) { this.weg(g.id, false); return false; } return true; }
    if (g.mech === 'sprenger') { if (g.t > 8) { this.weg(g.id); return false; } this.sprengen(g, dt); return true; }
    if (g.mech === 'murmeln') {
      if (g.t > 9 || !g.k.some((m) => m.da)) { this.weg(g.id, false); return false; }
      for (const m of g.k) { if (!m.da || g.t < m.ab) continue;
        const p = punktBei(st, m.s, 0), v = punktBei(st, m.s + 2, 0), steig = (v.y - p.y) / 2; // rückwärts bergab: Die Bahn steigt nach vorne an
        m.v = klemme(m.v + (steig * 34 - (m.v - 9) * 0.35) * dt, 4, 36); m.s -= m.v * dt; m.q += m.vq * dt; m.rolle += (m.v * dt) / 0.36;
        const gr = (m.q > 0 ? st.grenzeR : st.grenzeL)[p.i] - 0.5; if (Math.abs(m.q) > gr) { m.q = Math.sign(m.q) * gr; m.vq *= -0.8; } }
      return true;
    }
    if (g.frei) { // rollt geradeaus und prallt ab; nach hinten geworfene Geschosse zerplatzen an der Bande
      if (g.t > (g.mech === 'abpraller' ? 8 : 4)) { this.weg(g.id); return false; }
      const vx0 = g.x, vz0 = g.z; g.x += Math.sin(g.w) * g.v * dt; g.z += Math.cos(g.w) * g.v * dt;
      let n = finde(st, g.x, g.y, g.z, g.i, true); if (Math.min(Math.abs(n.i - g.i), st.N - Math.abs(n.i - g.i)) > 10) { g.x = vx0; g.z = vz0; n = finde(st, g.x, g.y, g.z, g.i, true); }
      const gr = (n.quer > 0 ? st.grenzeR : st.grenzeL)[n.i] - 0.55, s = Math.sign(n.quer), zu = Math.abs(n.quer) - gr;
      if (zu > 0) {
        if (g.mech !== 'abpraller') { this.weg(g.id); return false; }
        const r = st.R[n.i]; let vx = Math.sin(g.w), vz = Math.cos(g.w); const vn = (vx * r.x + vz * r.z) * s;
        if (vn > 0) { vx -= 2 * vn * r.x * s; vz -= 2 * vn * r.z * s; g.w = Math.atan2(vx, vz); sp.effekte.funken(g.x, g.y + 0.6, g.z, 6, ITEMS[g.aus].farbe); sp.ton.prall(g, g.aus); g.stauch = 1; }
        g.x -= r.x * s * zu; g.z -= r.z * s * zu;
      }
      for (const h of st.hindernisse || []) { const dx = g.x - h.x, dz = g.z - h.z, d = Math.hypot(dx, dz); if (d < h.r + 0.5 && d > 1e-3 && Math.abs(g.y - h.y) < 2.5) { if (g.mech !== 'abpraller') { this.weg(g.id); return false; } const nx = dx / d, nz = dz / d, vn = Math.sin(g.w) * nx + Math.cos(g.w) * nz; if (vn < 0) g.w = Math.atan2(Math.sin(g.w) - 2 * vn * nx, Math.cos(g.w) - 2 * vn * nz); h.stoss = 1; } }
      g.i = n.i; g.s = n.s; g.q = n.quer; g.y += (n.hoehe - g.y) * Math.min(1, dt * 14); return true;
    }
    // Folgt der Strecke (Weg s, Versatz q): So stimmt die Ebene immer, auch über Brücken und Wendeln
    if (g.t > (g.mech === 'spitze' ? 22 : 7)) { this.weg(g.id); return false; }
    let z = g.ziel && this.auto(g.ziel); if (z && z.fertig) { if (g.mech === 'spitze') { z = this.spiel.autos.filter((a) => !a.fertig && a.id !== g.von).sort((a, b) => b.s - a.s)[0]; if (!z) { this.weg(g.id); return false; } g.ziel = z.id; } else { g.ziel = null; z = null; } }
    let weg = z ? umlauf(g.r * (z.s - g.s), L) : 1e9; if (weg > L - 12) weg = g.mech === 'spitze' ? 0 : 1e9; // knapp vorbei
    const nah = weg < (g.mech === 'spitze' ? 26 : 34); let q = z && nah ? z.quer : g.q * 0.98;
    if (g.mech !== 'spitze') for (const h of st.hindernisse || []) { const d = umlauf(g.r * (h.s - g.s), L); if (d < 14 && Math.abs(h.quer - q) < h.r + 0.9) q = h.quer + (g.q >= h.quer ? 1 : -1) * (h.r + 1.2); }
    const mv = (g.mech === 'spitze' ? 16 : g.mech === 'blase' ? 7 : 8.5) * dt; g.q += klemme(q - g.q, -mv, mv);
    g.s = umlauf(g.s + g.r * Math.min(g.v * dt, g.mech === 'spitze' ? weg : 1e9), L);
    const p = punktBei(st, g.s, 0), gr = (g.q > 0 ? st.grenzeR : st.grenzeL)[p.i] - 0.7; g.q = klemme(g.q, -gr, gr);
    const x = p.x + st.R[p.i].x * g.q, zz = p.z + st.R[p.i].z * g.q, dx = x - g.x, dz = zz - g.z; if (dx * dx + dz * dz > 1e-8) g.w += dWinkel(Math.atan2(dx, dz) - g.w) * Math.min(1, dt * 14);
    g.x = x; g.z = zz; g.i = p.i; g.y0 = p.y; g.weg = weg; g.y = p.y + (g.mech === 'spitze' ? this.jagdHoehe(g) : 0); return true;
  }
  // Wie hoch der Spitzenjäger über der Bahn ist: Er lässt alle anderen in Ruhe und kommt erst beim Führenden herunter
  jagdHoehe(g) { const t = klemme((g.weg ?? 99) / 22, 0, 1); if (g.aus === 'maulwurf') return -0.35 * t; return (g.aus === 'katze' ? 2.3 + Math.abs(Math.sin(g.t * 5)) * 1.3 : 3.4) * t * Math.min(1, g.t * 2.5); }

  // Trifft das Ding eines meiner Autos? true: Es ist weg
  pruefen(g) {
    const sp = this.spiel;
    if (g.mech === 'sprenger') return false;
    for (const a of sp.autos) {
      if (!sp.gehoertMir(a) || this.geschuetzt(a)) continue;
      if (a.id === g.von && g.t < (LIEGT[g.mech] ? 1.2 : 0.6)) continue;
      if (g.mech === 'spitze' && a.id !== g.ziel) continue;
      if (g.k) { for (let n = 0; n < g.k.length; n++) { const m = g.k[n]; if (!m.da || m.x === undefined || (a.x - m.x) ** 2 + (a.z - m.z) ** 2 > 1.35 ** 2 || Math.abs(a.y - m.y) > 1.2) continue; this.treffer(a, { ...g, id: g.id + '#' + n, x: m.x, y: m.y, z: m.z }); break; } continue; }
      const r = g.mech === 'falle' ? 1.65 : g.mech === 'abpraller' ? 1.75 : g.mech === 'blase' ? 2.1 : 1.7, hoch = g.mech === 'falle' ? 1.3 : 2.1; // Fallen gelten nur auf ihrer Ebene, wer drüberspringt, ist vorbei
      const h = a.haelt && FLIEGT[g.mech] && g.mech !== 'spitze' ? this.halteOrt(a) : null;
      if (((a.x - g.x) ** 2 + (a.z - g.z) ** 2 > r * r && !(h && (h.x - g.x) ** 2 + (h.z - g.z) ** 2 < 1.4 ** 2)) || Math.abs(a.y - g.y) > hoch) continue;
      this.treffer(a, g); return true;
    }
    return false;
  }

  // Rasensprenger: zwei Strahlen drehen sich, schieben Autos nach außen, der Boden ringsum ist nass
  sprengen(g, dt) {
    const sp = this.spiel, w = g.t * 2.3, ende = g.t > 7.5 ? 0 : 1; g.dreh = w;
    for (const s of [0, PI]) { const a = w + s + 0.2, r = 2 + Math.random() * 6; if (Math.random() < 0.5) sp.effekte.wasser(g.x + Math.cos(a) * r, g.y + 1.6, g.z - Math.sin(a) * r, Math.cos(a) * 6, 0.5, -Math.sin(a) * 6); }
    for (const a of sp.autos) {
      if (!sp.gehoertMir(a) || a.fertig || a.blase > 0 || (a.id === g.von && g.t < 1.5)) continue;
      const dx = a.x - g.x, dz = a.z - g.z, d = Math.hypot(dx, dz); if (d > 9.5 || Math.abs(a.y - g.y) > 2.2) continue;
      a.rutsch = Math.max(a.rutsch || 0, 0.3); if (a.schild > 0 || !ende) continue;
      if (d < 1.9) { a.vx += (dx / (d || 1)) * 60 * dt; a.vz += (dz / (d || 1)) * 60 * dt; }
      const strahl = Math.abs(Math.sin(Math.atan2(-dz, dx) - w - 0.12)) < 0.3; if (!strahl) continue; // zwei Strahlen gegenüber: der Sinus reicht
      const r = sp.strecke.R[a.i], seite = Math.sign(dx * r.x + dz * r.z) || 1; a.vx += r.x * seite * 130 * dt; a.vz += r.z * seite * 130 * dt;
      if (Math.random() < dt * 40) sp.effekte.wasser(a.x, a.y + 1, a.z, r.x * seite * 5, 3, r.z * seite * 5);
      if (!(a.nassBis > this.zeit)) { a.nassBis = this.zeit + 2.5; if (a.mein) sp.meldung(a, 'Nass gemacht!', 1, true); sp.ton.platsch(a); }
    }
  }

  // Modell an die Lage: rollen, flattern, wedeln
  stellen(g, dt) {
    const m = g.mesh, t = g.t, kind = (n) => m.getObjectByName(n), e = this.spiel.effekte, wach = dt > 0; m.rotation.order = 'YXZ';
    if (g.mech === 'murmeln') { const q = new THREE.Quaternion(), o = new THREE.Vector3(), s = new THREE.Vector3(), m4 = new THREE.Matrix4(), ende = klemme((9 - t) * 2, 0, 1), eu = new THREE.Euler(0, 0, 0, 'YXZ'); g.x = 0; g.z = 0; let zahl = 0;
      g.k.forEach((k, n) => { const p = punktBei(this.spiel.strecke, k.s, k.q); k.x = p.x; k.z = p.z; k.y = p.y; const an = k.da && t >= k.ab ? 1 : 0; if (an) { g.x += p.x; g.z += p.z; g.y = p.y; zahl++; } m4.compose(o.set(p.x, p.y + 0.36, p.z), q.setFromEuler(eu.set(-k.rolle, p.winkel, 0)), s.setScalar(an * ende + 1e-4)); m.setMatrixAt(n, m4); }); if (zahl) { g.x /= zahl; g.z /= zahl; } m.instanceMatrix.needsUpdate = true; return; }
    m.position.set(g.x, g.y, g.z); m.rotation.set(0, g.w, 0);
    if (g.mech === 'falle') { const a = klemme(t * 5, 0.2, 1), hops = t < 0.45 ? Math.sin((t / 0.45) * PI) * 0.9 : 0; m.scale.setScalar((0.6 + 0.4 * a) * 1.35 * Math.min(1, (45 - t) * 2)); m.position.y += hops; m.rotation.set(-this.steigung(g.s), g.w + (t < 0.45 ? t * 9 : 4), Math.sin(t * 3) * 0.03); return; }
    if (g.mech === 'sprenger') { m.rotation.set(-g.neigung, g.w, 0); m.scale.setScalar(Math.min(1, t * 4) * klemme((8 - t) * 3, 0.01, 1) * 1.1); const k = kind('dreher3'); if (k) { k.rotation.y = (g.dreh || 0) - g.w; k.scale.set(0.88, 1, 0.88); } if (wach) { this.sprengZeit = (this.sprengZeit || 0) - dt; if (this.sprengZeit <= 0) { this.sprengZeit = 0.17; this.spiel.ton.sprengen(g); } } return; }
    const hoch = g.mech === 'abpraller' ? 0.74 : g.mech === 'spitze' ? 0.75 : g.mech === 'blase' ? 1.2 : 0.95; m.position.y += hoch;
    const fw = (d) => [g.x - Math.sin(g.w) * d, g.y + hoch, g.z - Math.cos(g.w) * d], neig = g.frei ? 0 : -this.steigung(g.s) * g.r;
    if (g.mech === 'abpraller') { g.rolle = (g.rolle || 0) + (g.v * dt) / 0.74; m.rotation.x = g.rolle; g.stauch = Math.max(0, (g.stauch || 0) - dt * 5); m.scale.setScalar(1.5).multiplyScalar(1 - 0.18 * Math.sin((g.stauch || 0) * PI)); if (g.aus === 'flummi') m.position.y += Math.abs(Math.sin(t * 8)) * 1.1; if (wach && Math.random() < 0.5) e.spur(...fw(0.7), ITEMS[g.aus].farbe); return; }
    if (g.mech === 'blase') { const w = 1 + Math.sin(t * 7) * 0.05; m.scale.set(0.95 * w, 0.95 / w, 0.95 * w); m.position.y += Math.sin(t * 5) * 0.2; m.rotation.y = t * 1.4; if (wach && Math.random() < 0.3) e.blasen(...fw(1), 1); return; }
    m.scale.setScalar(g.mech === 'spitze' ? 1.7 : 1.45); m.rotation.x = neig;
    switch (g.aus) {
      case 'hummel': m.position.y += Math.sin(t * 9) * 0.16; m.rotation.z = Math.sin(t * 6) * 0.15; m.traverse((o) => { if (o.name === 'fluegel') o.rotation.z = Math.sin(t * 90) * 0.8 * Math.sign(o.position.x); }); break;
      case 'dartpfeil': m.rotation.z = t * 9; if (wach) e.spur(...fw(1), '#ffffff'); break;
      case 'korken': m.rotation.z = t * 5; if (wach) { e.blasen(...fw(0.9), 1); if (Math.random() < 0.5) e.spur(...fw(0.9), '#ffe6a0'); } break;
      case 'spielrakete': m.rotation.z = t * 2; if (wach) { e.flamme(...fw(1.1), 0, 0); e.qualm(...fw(1.3), '#e8e8e8', 0.4); } break;
      case 'ente': m.position.y += Math.abs(Math.sin(t * 8)) * 0.25; m.rotation.z = Math.sin(t * 8) * 0.2; if (wach && Math.random() < 0.7) e.wasser(...fw(0.7), 0, 2, 0); break;
      case 'katze': { for (const [n, p] of [['bein1', 0], ['bein2', PI]]) m.traverse((o) => { if (o.name === n) o.rotation.x = Math.sin(t * 17 + p + (o.position.x > 0 ? 0.5 : 0)) * 0.9; }); const s = kind('schwanz'); if (s) s.rotation.set(Math.sin(t * 8) * 0.25, 0, Math.sin(t * 5) * 0.5); m.rotation.x = neig - Math.cos(t * 10) * 0.16; break; }
      case 'maulwurf': m.traverse((o) => { if (o.name === 'pfote') { o.rotation.y = Math.sin(t * 15) * 0.7 * Math.sign(o.position.x); o.rotation.x = Math.cos(t * 15) * 0.4; } }); m.position.y -= 0.2; m.position.y += Math.sin(t * 15) * 0.05; if (wach) e.splitter(...fw(0.9), ['#7a5236', '#8a6040', '#5a3a24'], 2); break;
      case 'kochloeffel': { const k = kind('wirbel'); if (k) k.rotation.y = t * 15; if (wach && Math.random() < 0.6) e.spur(...fw(0.6), '#c8302a'); break; }
      case 'flieger': m.rotation.z = Math.sin(t * 3.5) * 0.45; m.position.y += Math.sin(t * 3) * 0.3; if (wach) e.spur(...fw(1.4), '#ffffff'); break;
      case 'zahnbuerste': m.rotation.z = Math.sin(t * 45) * 0.12; m.position.x += Math.sin(t * 60) * 0.05; if (wach && Math.random() < 0.7) e.blasen(...fw(0.8), 1); break;
    }
  }

  // ----- Autos: gehaltene Sachen, Seifenblase, Rückspulen -----
  halteOrt(a) { return { x: a.x - Math.sin(a.winkel) * 2.9, y: a.y, z: a.z - Math.cos(a.winkel) * 2.9 }; }
  autosSchritt(dt) {
    const sp = this.spiel, st = sp.strecke;
    for (const a of sp.autos) {
      const mein = sp.gehoertMir(a), basis = 12 * (a.klasse || 1); a.tempoMittel = (a.tempoMittel ?? 22) + (Math.max(basis, a.tempo) - (a.tempoMittel ?? 22)) * Math.min(1, dt / 1.2);
      if (a.flimmer > 0) { a.flimmer -= dt; if (Math.random() < 0.7) sp.effekte.flimmern(a.x, a.y, a.z); }
      if (a.blaseSicht > 0) a.blaseSicht -= dt;
      if (mein) {
        if (a.haelt && !a.items.length) a.haelt = null;
        if (a.parade > 0) a.parade -= dt;
        if (a.schutzNach > 0 && a.dreh <= 0 && !(a.blase > 0) && !a.spult) { a.schutz = Math.max(a.schutz, a.schutzNach); a.schutzNach = 0; } // nach dem Dreher blinkt das Auto und ist kurz sicher
        if (a.blase > 0) { // schwebt sanft weiter, während die anderen vorbeifahren
          a.blase -= dt; const t = 1 - a.blase / 2, f = st.F[a.i]; a.y = a.hoehe + 0.12 + 3 * Math.sin(Math.min(1, t * 1.02) * PI) ** 0.7; a.vy = 0; a.boden = false; a.vx = f.x * a.blaseV; a.vz = f.z * a.blaseV; a.drehStart = Math.atan2(f.x, f.z);
          if (a.blase <= 0) { a.blase = 0; a.schutzNach = 1; a.vx *= 2; a.vz *= 2; sp.effekte.blasen(a.x, a.y + 1, a.z, 14); sp.ton.plop(a); }
        }
        if (a.spult) { // die eigene Spur rückwärts abspielen
          const S = a.spult; S.t += dt; const k = klemme(S.t / 0.75, 0, 1), p = S.spur[Math.max(0, Math.round((1 - k) * (S.spur.length - 1)))];
          if (p) { a.x = p.x; a.y = p.y; a.z = p.z; a.winkel = p.w; a.s = p.s; a.i = p.i; a.quer = p.q; a.hoehe = p.h; a.bodenVorher = p.h; a.vx = p.vx * 0.8; a.vz = p.vz * 0.8; a.vy = 0; a.zuletztS = p.s; } a.gier = 0; a.falsch = a.steckt = 0; a.dreh = 0; a.drift = a.driftZeit = 0; a.turbo = 0;
          if (k >= 1 || !p) { a.spult = null; a.spur = []; a.schutzNach = 1.2; }
        } else { const l = (a.spur ||= []), t = this.zeit; l.push({ t, x: a.x, y: a.y, z: a.z, w: a.winkel, s: a.s, i: a.i, q: a.quer, h: a.hoehe, vx: a.vx, vz: a.vz }); while (l.length && t - l[0].t > 1.5) l.shift(); }
      }
      this.anhaengen(a, dt);
      const oben = this.auftritte.some((u) => u.a === a && u.wo === 'dach') ? 3 : a.schild > 0 ? 1.7 : a.blase > 0 || a.blaseSicht > 0 ? 1 : 0; a.aufbau = (a.aufbau || 0) + (oben - (a.aufbau || 0)) * Math.min(1, dt * 10);
    }
  }
  // Was man am Auto sieht: hinten die gehaltene Falle oder den zusammengelegten Schild, ringsum den offenen Schild, die Seifenblase
  anhaengen(a, dt) {
    const w = a.modell.wurzel, an = (a.haengt ||= {}), t = this.zeit, dinge = this.spiel.dinge;
    const will = { hinten: a.haelt ? (a.items[0] && ITEMS[a.items[0].art] ? a.items[0].art : dingFuer(dinge, a.haelt)) : null, offen: a.schild > 0 ? dingFuer(dinge, 'schild') : null, blase: a.blase > 0 || a.blaseSicht > 0 ? 'seifenblase' : null };
    for (const wo of ['hinten', 'offen', 'blase']) {
      let m = an[wo]; if (m && m.art !== will[wo]) { m.g.removeFromParent(); an[wo] = m = null; }
      if (!will[wo]) continue;
      // Offener Schild: Der blaue Schimmer aus auto.js tritt hinter das Ding des Zimmers zurück
      if (!m) { const g = new THREE.Group(), d = modell(MODELL[will[wo] + '_zu'] && wo === 'hinten' ? will[wo] + '_zu' : will[wo], this.spiel.umgebung); if (wo === 'offen') { const s = a.modell.schild; s.material.emissiveIntensity = 0.3; s.scale.setScalar(0.8); } g.add(d); if (wo === 'hinten') g.add(halteSchnur()); w.add(g); m = an[wo] = { g, d, art: will[wo], t: 0 }; }
      m.t += dt; const auf = klemme(m.t * 5, 0.05, 1), feder = auf + Math.sin(auf * PI) * 0.25;
      if (wo === 'hinten') { const schild = a.haelt === 'schild', schwung = klemme(-(a.gier || 0) * 0.12, -0.35, 0.35); m.g.position.set(0, 0, -1.2); m.g.rotation.y += (schwung - m.g.rotation.y) * Math.min(1, dt * 8); m.d.position.set(0, (schild ? 0.12 : 0.1) + Math.abs(Math.sin(t * 13)) * Math.min(0.14, a.tempo * 0.006), -1.7); m.d.rotation.y = Math.sin(t * 7) * 0.12; m.d.scale.setScalar((schild ? 1.05 : 1.25) * feder); }
      else if (wo === 'offen') { const k = m.d.getObjectByName('kreis'); if (k) k.rotation.y = t * (m.art === 'schirm' ? 1.6 : m.art === 'schaum' ? 0.8 : 2.6); m.d.scale.setScalar(feder * (a.schild < 0.4 && a.schild !== 0.2 ? klemme(a.schild * 2.5, 0.05, 1) : 1)); if (m.art === 'teddy') m.d.rotation.z = Math.sin(t * 6) * 0.06; }
      else { const s = 2.25 * feder * (1 + Math.sin(t * 6) * 0.03); m.d.scale.set(s, s * (1 + Math.cos(t * 6) * 0.03), s); m.d.position.y = 0.75; m.d.rotation.y = t; }
    }
  }
  // Wer in eine Falle fährt, die jemand hinter sich herzieht, erwischt sie auch
  halteStoesse() {
    const sp = this.spiel;
    for (const b of sp.autos) { if (b.haelt !== 'falle' || (b.haltSperre || 0) > this.zeit) continue; const h = this.halteOrt(b);
      for (const a of sp.autos) { if (a === b || !sp.gehoertMir(a) || this.geschuetzt(a) || (a.x - h.x) ** 2 + (a.z - h.z) ** 2 > 1.5 ** 2 || Math.abs(a.y - h.y) > 1.3) continue;
        this.treffer(a, { id: 'halt:' + b.id, mech: 'falle', aus: b.items[0]?.art || dingFuer(sp.dinge, 'falle'), von: b.id, x: h.x, y: h.y, z: h.z }); break; } }
  }

  seileSchritt(dt) {
    const sp = this.spiel, st = sp.strecke;
    for (const s of [...this.seile]) {
      s.t += dt; const a = s.von, z = s.ziel, weg = umlauf(z.s - a.s, st.L), auf = klemme(s.t * 6, 0, 1), da = sp.autos.includes(a) && sp.autos.includes(z);
      if (!da || s.t > 3 || weg < 4.8 || weg > 170 || a.dreh > 0 || a.blase > 0 || a.spult || z.fertig || a.fertig) { // reißt: Aus dem Windschatten geht es vorbei
        this.seile.splice(this.seile.indexOf(s), 1); s.schnur.weg(); s.haken.removeFromParent(); if (a.amSeil === s) a.amSeil = null; sp.ton.reisst(a); sp.effekte.splitter(a.x, a.y + 0.8, a.z, [ITEMS[s.aus].farbe, '#ffffff'], 10);
        if (da && sp.gehoertMir(a) && a.dreh <= 0 && !(a.blase > 0) && !a.spult) { a.turbo = Math.max(a.turbo, 1.1); if (a.mein) sp.meldung(a, 'Vorbei!', 0.9, true); } continue;
      }
      if (sp.gehoertMir(a) && auf >= 1) { a.turbo = Math.max(a.turbo, 0.12); const v = a.vorwaerts, v0 = Math.max(34, z.tempo + 16); if (a.boden && v < v0) { a.vx += Math.sin(a.winkel) * 16 * dt; a.vz += Math.cos(a.winkel) * 16 * dt; } }
      const fa = [Math.sin(a.winkel), Math.cos(a.winkel)], fz = [Math.sin(z.winkel), Math.cos(z.winkel)], hx = z.x - fz[0] * 1.45, hz = z.z - fz[1] * 1.45, durch = 0.5 * Math.sin(s.t * 14) * 0.25;
      // Liegt entlang der Bahn, damit es in Kurven nicht durch die Bande schneidet
      const punkt = (t) => { const p = punktBei(st, a.s + 1.4 + Math.max(0.1, weg - 2.9) * t, a.quer + (z.quer - a.quer) * t), e1 = klemme(1 - t * 6, 0, 1), e2 = klemme(1 - (1 - t) * 6, 0, 1), o = { x: p.x, y: p.y + 0.85 - Math.sin(t * PI) * 0.35 + Math.sin(t * 9 + s.t * 20) * durch * Math.sin(t * PI), z: p.z };
        o.x += (a.x + fa[0] * 1.35 - o.x) * e1; o.z += (a.z + fa[1] * 1.35 - o.z) * e1; o.y += (a.y + 0.75 - o.y) * e1; o.x += (hx - o.x) * e2; o.z += (hz - o.z) * e2; o.y += (z.y + 0.85 - o.y) * e2; return o; };
      s.schnur.legen((t) => punkt(t * auf)); const h = punkt(auf); s.haken.position.set(h.x, h.y, h.z); s.haken.rotation.set(0, z.winkel, auf < 1 ? s.t * 20 : 0); s.haken.scale.setScalar(1.35);
    }
  }

  auftritteSchritt(dt) {
    const e = this.spiel.effekte;
    for (const u of [...this.auftritte]) {
      u.t += dt; const { a, mesh: m, t, dauer } = u, auf = klemme(t * 7, 0.02, 1), ab = klemme((dauer - t) * 6, 0, 1), gr = (auf + Math.sin(auf * PI) * 0.35) * ab;
      if (t >= dauer) { m.removeFromParent(); this.auftritte.splice(this.auftritte.indexOf(u), 1); continue; }
      const fx = Math.sin(a.winkel), fz = Math.cos(a.winkel), hx = a.x - fx * 1.9, hz = a.z - fz * 1.9, vx = a.vx * 0.3 - fx * 7, vz = a.vz * 0.3 - fz * 7;
      if (u.wo === 'schub') { m.position.set(0, 0.8, -1.0); m.scale.setScalar(gr * 1.3); m.rotation.z = Math.sin(t * 40) * 0.05; const k = m.getObjectByName('dreher'); if (k) k.rotation.z = -t * 14;
        if (u.art === 'schlauch') for (let n = 0; n < 2; n++) e.wasser(hx, a.y + 1.2, hz, vx, 1, vz); else if (u.art === 'batterie') { if (Math.random() < 0.5) e.blitze(hx, a.y - 0.2, hz); } else if (u.art === 'espresso') e.qualm(a.x - fx, a.y + 1.6, a.z - fz, Math.random() < 0.3 ? '#8a5a34' : '#ffffff', 0.35); else if (u.art === 'aufzieher') { if (Math.random() < 0.6) e.funken(hx, a.y + 1.1, hz, 1, '#ffd86a'); } else if (u.art === 'brause') e.blasen(hx, a.y + 1.1, hz, 1); }
      else if (u.wo === 'schwung') { const k = klemme(t / 0.5, 0, 1), b = 1 - (1 - k) ** 3; m.position.set(0, 1.5, 0); m.rotation.set(0, PI + u.seite * (2.6 - b * 4.4), 0, 'YXZ'); m.scale.setScalar(gr * 1.25); for (const c of m.children) c.position.z = 2.3; m.rotation.z = u.seite * 0.9; }
      else { const puls = u.art === 'murmelsack' ? 0 : Math.sin(t * 34) * 0.09; m.position.set(0, 1.45, 0); m.scale.setScalar(gr * (1.7 + puls)); m.rotation.set(0, 0, 0);
        if (u.art === 'murmelsack') m.rotation.x = -klemme(t * 5, 0, 1) * 1.9; else if (u.art === 'giesskanne') { m.rotation.x = klemme(t * 6, 0, 1) * 0.6; for (let n = 0; n < 2; n++) e.wasser(a.x + fx * 1.6, a.y + 3, a.z + fz * 1.6, a.vx + fx * 14 + e.z(3), 2, a.vz + fz * 14 + e.z(3)); }
        else if (u.art === 'mixer') { m.rotation.z = Math.sin(t * 50) * 0.08; const k = m.getObjectByName('dreher2'); if (k) k.rotation.y = t * 25; if (Math.random() < 0.6) e.splitter(a.x, a.y + 3.4, a.z, ['#ff8ac0', '#ffe04a', '#6ad86a'], 1); } else if (u.art === 'lautsprecher') m.traverse((o) => { if (o.name === 'membran') o.scale.set(1, 1, 1 + Math.sin(t * 60) * 1.2); });
        else if (u.art === 'foehn') { if (Math.random() < 0.8) e.spur(a.x + fx * 2.2, a.y + 2.8, a.z + fz * 2.2, '#ffb06a'); } else if (u.art === 'fernbedienung') m.rotation.x = 0.9 * klemme(t * 6, 0, 1); }
    }
    // Die Schockwelle läuft sichtbar die Bahn entlang nach vorne, so weit sie wirkt
    const w = this.wellen; if (w) { w.zeit += dt; const weit = 78 * klemme(w.zeit / 0.75, 0, 1); while (w.bis < weit) { w.bis += 9; const p = punktBei(this.spiel.strecke, w.s + w.bis, 0); e.ring(p.x, p.y, p.z, w.farbe, 5, 0.45, 0.2, 0.4); } if (w.zeit > 0.75) this.wellen = null; }
  }

  // ----- Vorwarnung: Was kommt auf das Auto zu? Setzt auto.warnung = { aus, mech, sek, x, y, z } und piept schneller, je näher es ist -----
  warnen(dt) {
    const sp = this.spiel, L = sp.strecke.L;
    for (const a of sp.autos) {
      if (!sp.gehoertMir(a)) continue;
      let w = null;
      if (!this.geschuetzt(a)) for (const g of this.liste) {
        if (!FLIEGT[g.mech] || g.von === a.id && g.t < 0.6) continue; let sek = 99;
        if (g.frei) { const dx = a.x - g.x, dz = a.z - g.z, d = Math.hypot(dx, dz); if (d > 42 || Math.abs(a.y - g.y) > 3) continue; const nx = dx / (d || 1), nz = dz / (d || 1), zu = (Math.sin(g.w) * g.v - a.vx) * nx + (Math.cos(g.w) * g.v - a.vz) * nz; if (zu < 6 || Math.sin(g.w) * nx + Math.cos(g.w) * nz < 0.9) continue; sek = d / zu; }
        else { if (g.ziel !== a.id) continue; const f = sp.strecke.F[a.i]; sek = umlauf(g.r * (a.s - g.s), L) / Math.max(6, g.v - g.r * (a.vx * f.x + a.vz * f.z)); }
        if (sek < (g.mech === 'spitze' ? 7 : 2.8) && (!w || sek < w.sek)) w = { aus: g.aus, mech: g.mech, sek, x: g.x, y: g.y, z: g.z, seit: a.warnung && a.warnung.id === g.id ? a.warnung.seit + dt : 0, id: g.id };
      }
      a.warnung = w;
      if (a.mein) { a.warnUhr = (a.warnUhr || 0) - dt; if (w && a.warnUhr <= 0) { sp.ton.warnung(a, w.sek, w.mech === 'spitze'); a.warnUhr = klemme(w.sek * 0.24, 0.09, 0.5); } if (!w) a.warnUhr = 0; }
    }
  }
}
let schnurVorlage = null;
function halteSchnur() { if (!schnurVorlage) { const d = new Ding('schnur'); d.t(rohr([[0, 0.55, 0], [0, 0.3, -0.5], [0, 0.35, -1.15]], 0.04, 10), '#f4ead0', { f: 'matt' }).t(kugel(0.09, 8, 6), '#e8453c', { p: [0, 0.55, 0] }); schnurVorlage = d.fertig(); } return schnurVorlage.clone(); }
