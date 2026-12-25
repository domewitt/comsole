// Die Welt: helles Papier, Blöcke mit geknickten Fronten. Blau ist alles, was sich falten oder bewegen lässt.
import * as THREE from '../three.module.min.js';
import { Bogen, papier, mische, klemme, sanft, zufall } from './papier.js';

// Feste Blöcke [links, rechts, unten, oben]
export const BLOECKE = [
  [-14, -11, -14, 9], [-11, 16, -14, 0], [16, 32, -14, 2.6], [41, 50, -14, 0], [50, 53, -14, -4], [53, 57, -3.28, 12], [53, 89.2, -14, -4], [62, 74, .2, 1], [89.2, 100, -14, 1.4], [109, 118, -14, 1.4], [118, 142, -14, 6.6], [142, 145, -14, 16],
];
export const PLATTE = { x1: 50, x2: 53, y: 0 };
export const WIPPE = { x: 85.8, y: -3.21, halb: 2.6, max: .3 };
export const BOEEN = { x1: 62, x2: 73.5, y1: -4, y2: .2, schutz: [66.6, 68.4] };
// Aufwinde. blatt: gibt es nur, wenn dieses Weltblatt zum Segel gefaltet ist
export const AUFWIND = [{ x1: 57.2, x2: 61.9, y1: -4, y2: 3.2 }, { x1: 99.8, x2: 109, y1: -9, y2: 4.6, blatt: 0 }, { x1: 114.6, x2: 118.2, y1: 1, y2: 9, blatt: 1 }];
export const BLAETTER = [{ x: 98.6, y: 1.4 }, { x: 114.5, y: 1.4 }];
export const STELLEN = [{ x: 7, y: 0, teil: 'beine' }, { x: 24, y: 2.6, teil: 'fluegel' }, { x: 45, y: 0, teil: 'leib' }, { x: 78.5, y: -4, teil: 'schwanz' }, { x: 93.5, y: 1.4, teil: 'kopf' }];
export const ZIEL = 131;
const G = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };

export class Welt {
  constructor(szene) {
    this.g = G(); szene.add(this.g); this.weiss = papier('#d9d7cf', '#cfcdc6'); this.blau = papier('#2c4a7c', '#ebe8df'); this.rot = papier('#b5301f'); this.kante = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .35 }); this.bloecke(); this.ferne(); this.platte = G(); this.g.add(this.platte); this.wippe = this.baueWippe();
    this.stellen = STELLEN.map(s => { const g = G(s.x, s.y + .75, 0), b = new Bogen(s.x | 0), a = .27; for (const [p, q] of [[[-a, a], [a, a]], [[a, a], [a, -a]], [[a, -a], [-a, -a]], [[-a, -a], [-a, a]]]) b.tri([0, 0, .03], [...p, 0], [...q, 0], [0, 0, 1], .02); g.add(b.netz(this.rot, this.kante)); this.g.add(g); return g; });
    this.blatt = BLAETTER.map(b => { const g = G(); g.form = 0; g.auf = 1; this.g.add(g); return g; }); this.neu();
    // Papierschnipsel zeigen den Wind
    const n = this.n = 130, m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.075, .05), new THREE.MeshStandardMaterial({ color: '#f4f2ec', side: THREE.DoubleSide, roughness: 1 }), n); m.frustumCulled = false; this.g.add(m); this.schnipsel = m; const r = zufall(8); this.s = Array.from({ length: n }, () => ({ a: r(), b: r(), c: r(), d: r() })); this.o = new THREE.Object3D(); this.zeit = 0;
  }
  bloecke() {
    const b = new Bogen(12), r = zufall(31), V = 1.7, H = -3.6; for (const [x1, x2, y1, y2] of BLOECKE) {
      const n = Math.max(1, Math.round((x2 - x1) / 2.1)), X = i => mische(x1, x2, i / n) + (i && i < n ? (r2(i) - .5) * .8 : 0), r2 = i => Math.abs(Math.sin(i * 12.9 + x1) * 43.7) % 1, Z = i => V + (i % 2 ? .22 : -.12), unten = Math.max(y1, y2 - 9), knick = i => mische(y2, unten, .3 + r2(i + 3) * .35);
      for (let i = 0; i < n; i++) { const a = X(i), c = X(i + 1), z = Z(i), w = Z(i + 1); b.vier([a, y2, z], [c, y2, w], [c, y2, H], [a, y2, H], [0, 1, 0], .004); const k = knick(i), q = knick(i + 1), kz = z + .16, wz = w + .16; b.vier([a, y2, z], [c, y2, w], [c, q, wz], [a, k, kz], [0, 0, 1], .008).vier([a, k, kz], [c, q, wz], [c, unten, w], [a, unten, z], [0, 0, 1], .008); if (y1 > -10) b.vier([a, y1, z], [c, y1, w], [c, y1, H], [a, y1, H], [0, -1, 0], .004); }
      for (const [x, d, i] of [[x1, -1, 0], [x2, 1, n]]) b.vier([x, y2, Z(i)], [x, y2, H], [x, unten, H], [x, unten, Z(i)], [d, 0, 0], .006);
    } this.g.add(b.netz(this.weiss, this.kante));
  }
  ferne() { // Wenige große, blasse Berge
    const b = new Bogen(77), r = zufall(5); for (let i = 0; i < 26; i++) { const x = -26 + i * 7.4 + r() * 4, z = -10 - r() * 13, h = 5 + r() * 9, w = 4 + r() * 5, y = -12, s = [x + (r() - .5) * 3, h, z]; b.tri(s, [x - w, y, z + 1], [x + w * .15, y, z + 4], [-.5, .3, 1], .01).tri(s, [x + w * .15, y, z + 4], [x + w, y, z], [1, .3, .6], .01); } const m = b.netz(this.weiss, this.kante); m.castShadow = false; this.g.add(m);
  }
  baueWippe() { const g = G(WIPPE.x, WIPPE.y, 0), b = new Bogen(4), h = WIPPE.halb; b.vier([-h, 0, .8], [h, 0, .8], [h, 0, -.8], [-h, 0, -.8], [0, 1, 0], .004); for (const s of [1, -1]) b.vier([-h, 0, .8 * s], [h, 0, .8 * s], [h, -.14, .62 * s], [-h, -.14, .62 * s], [0, 0, s], .004); g.add(b.netz(this.blau, this.kante));
    const st = new Bogen(6), R = (j, i) => { const a = i / 6 * 6.283 + j * .5, q = [.30, .42, .26][j]; return [-h + .5 + Math.cos(a) * q, [.0, .36, .68][j], -.35 + Math.sin(a) * q]; }; for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const m = R(j, i + .5), d = [m[0] + h - .5, .1, m[2] + .35]; st.tri(R(j, i), R(j, i + 1), R(j + 1, i), d).tri(R(j, i + 1), R(j + 1, i + 1), R(j + 1, i), d); } for (let i = 0; i < 6; i++) st.tri(R(2, i), R(2, i + 1), [-h + .5, .7, -.35], [0, 1, 0]); g.add(st.netz(papier('#4a4d50'), this.kante)); this.g.add(g);
    const k = new Bogen(8); for (const s of [1, -1]) k.tri([WIPPE.x, WIPPE.y - .1, .5 * s], [WIPPE.x - .5, -4, .62 * s], [WIPPE.x + .5, -4, .62 * s], [0, 0, s]); for (const s of [1, -1]) k.vier([WIPPE.x, WIPPE.y - .1, .5], [WIPPE.x, WIPPE.y - .1, -.5], [WIPPE.x + .5 * s, -4, -.62], [WIPPE.x + .5 * s, -4, .62], [s, .5, 0]); this.g.add(k.netz(this.weiss, this.kante)); return g; }
  neu() { this.ganz = true; this.bruch = 0; this.winkel = WIPPE.max; this.dreh = 0; this.blatt.forEach((g, i) => { g.form = 0; g.auf = 1; this.baueBlatt(i); }); this.bauePlatte(); this.stellen.forEach(s => s.visible = true); }
  bauePlatte() { const p = this.platte; p.clear(); const { x1, x2, y } = PLATTE, m = (x1 + x2) / 2; this.haelften = [[x1, m, 1], [x2, m, -1]].map(([a, c, s]) => { const g = G(a, y, 0), b = new Bogen(a); b.vier([0, 0, 1.6], [c - a, -.03, 1.6], [c - a, -.03, -2.4], [0, 0, -2.4], [0, 1, 0], .01).vier([0, 0, 1.6], [c - a, -.03, 1.6], [c - a, -.10, 1.55], [0, -.07, 1.55], [0, 0, 1], .004); g.add(b.netz(this.blau, this.kante)); g.s = s; p.add(g); return g; }); }
  // Weltblatt: 0 schlaff, 1 Brücke oder Rampe, 2 Feder, 3 Segel
  baueBlatt(i) {
    const g = this.blatt[i]; g.clear(); const { x, y } = BLAETTER[i], b = new Bogen(20 + i), Z = 1.15, o = [0, 1, 0];
    if (g.form === 0) { const P = [[x - .9, .05], [x, .09], [x + .9, .06], ...(i ? [[x + 1.6, .05]] : [[x + 1.5, .05], [x + 1.75, -.8], [x + 1.7, -1.9]])]; for (let j = 0; j < P.length - 1; j++) b.vier([P[j][0], y + P[j][1], Z], [P[j + 1][0], y + P[j + 1][1], Z], [P[j + 1][0], y + P[j + 1][1], -Z], [P[j][0], y + P[j][1], -Z], [.5, 1, 0], .02); }
    if (g.form === 1) { const [ax, ay, cx, cy] = this.rampe(i), n = 5; for (let j = 0; j < n; j++) { const u = j / n, v = (j + 1) / n, p = (t, z, d) => [mische(ax, cx, t), mische(ay, cy, t) + d, z]; b.vier(p(u, .9, 0), p(v, .9, 0), p(v, -.9, 0), p(u, -.9, 0), o, .006); for (const s of [1, -1]) b.vier(p(u, .9 * s, 0), p(v, .9 * s, 0), p(v, 1.05 * s, -.42), p(u, 1.05 * s, -.42), [0, .2, s], .006); } }
    if (g.form === 2) { const f = this.feder(i), n = 7, m = (f[0] + f[1]) / 2; for (let j = 0; j < n; j++) { const h = j / n * .62, k = (j + 1) / n * .62, s = j % 2 ? .75 : -.75; b.vier([m + s, y + h, .8], [m + s, y + h, -.8], [m - s, y + k, -.8], [m - s, y + k, .8], [0, j % 2 ? -1 : 1, 0], .006); } b.vier([f[0], y + .63, .85], [f[1], y + .63, .85], [f[1], y + .63, -.85], [f[0], y + .63, -.85], o, .006); }
    if (g.form === 3) { const a = AUFWIND[i + 1], mx = (a.x1 + a.x2) / 2, w = Math.min(2.6, (a.x2 - a.x1) / 2), yy = i ? y + .1 : -3.2, n = 8; for (let j = 0; j < n; j++) { const p = (k, r, h) => { const an = k / n * 6.283; return [mx + Math.cos(an) * w * r, yy + h + (k % 2 ? .12 : 0), Math.sin(an) * 1.5 * r]; }; b.vier(p(j, 1, .7), p(j + 1, 1, .7), p(j + 1, .35, 0), p(j, .35, 0), o, .01); } }
    g.add(b.netz(this.blau, this.kante));
  }
  rampe(i) { return i ? [110.8, 1.4, 117.7, 6.64] : [99.7, 1.4, 109.3, 1.4]; }
  feder(i) { return i ? [115.7, 118] : [98.0, 99.6]; }
  falteBlatt(i, form) { const g = this.blatt[i]; g.form = form; g.auf = 0; this.baueBlatt(i); }
  boee(zeit) { const p = zeit % 3.1; return p < 1.8 ? Math.sin(klemme(p / 1.8) * Math.PI) ** .4 : 0; }   // Stärke 0..1, dazwischen Pause
  imAufwind(x, y) { return AUFWIND.find(a => x > a.x1 && x < a.x2 && y > a.y1 && y < a.y2 && (a.blatt == null || this.blatt[a.blatt].form === 3)); }
  bild(dt, x, y) {
    this.zeit += dt; const t = this.zeit; this.stellen.forEach((s, i) => { s.rotation.y = Math.sin(t * .8 + i) * .55; s.rotation.z = .08 * Math.sin(t * 1.1); s.position.y = STELLEN[i].y + .75 + Math.sin(t * 1.6) * .05; });
    if (!this.ganz) this.bruch = Math.min(1, this.bruch + dt * 3); this.haelften.forEach(h => h.rotation.z = -h.s * sanft(this.bruch) * 1.5); this.wippe.rotation.z = this.winkel; this.blatt.forEach((g, i) => { g.auf = Math.min(1, g.auf + dt * 2.4); const a = sanft(g.auf); g.scale.set(1, Math.max(.03, a), 1); g.position.y = BLAETTER[i].y * (1 - g.scale.y); });
    // Schnipsel: im Wind schnell, sonst schweben sie ruhig um den Kranich
    const nah = AUFWIND.filter(a => Math.abs((a.x1 + a.x2) / 2 - x) < 14 && (a.blatt == null || this.blatt[a.blatt].form === 3)), sturm = x > 48 && x < 86, w = this.boee(t); this.s.forEach((s, i) => { const o = this.o; if (i < 50 && nah.length) { const a = nah[i % nah.length], h = a.y2 - a.y1 + 1; o.position.set(mische(a.x1, a.x2, s.a), a.y1 + (s.b * h + t * (3 + s.c * 2)) % h, mische(-1.2, 1.2, s.d)); } else if (i < 105 && sturm) { const l = BOEEN.x2 - BOEEN.x1 + 2; s.x = ((s.x ?? s.a * l) + dt * (.4 + w * (9 + s.c * 5))) % l; o.position.set(BOEEN.x2 + .5 - s.x, mische(BOEEN.y1 + .1, BOEEN.y2, s.b) + Math.sin(t * 5 + i) * .08, mische(-1.3, 1.3, s.d)); } else if (i >= 105) o.position.set(x + (s.a * 22 - t * .25 + 1000) % 22 - 11, y + (s.b * 9 - t * .2 + 900) % 9 - 3, -2.5 + s.d * 3); else o.position.set(0, -50, 0); o.rotation.set(t * (1 + s.c * 3) + i, t * 1.3 * s.d + i, 0); o.updateMatrix(); this.schnipsel.setMatrixAt(i, o.matrix); }); this.schnipsel.instanceMatrix.needsUpdate = true;
  }
}
