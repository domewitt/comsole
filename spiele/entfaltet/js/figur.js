// Die Figur: ein einziges Netz aus 64 Dreiecken. Jede Gestalt sagt, wo die Dreiecke liegen.
// Beim Verwandeln schnellen sie erst zum glatten Blatt auseinander und dann in die neue Form.
import * as THREE from '../three.module.min.js';
import { papier, mische, klemme, sanft, zufall } from './papier.js';
const N = 64, { sin, cos, PI, abs } = Math;
// Dreieck mit Richtung, in die die rote Seite zeigt. weiss dreht es um
const T = (l, a, b, c, d, weiss) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], s = n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0; l.push(s !== !!weiss ? [a, c, b] : [a, b, c]); };
const V = (l, a, b, c, d, r, w) => { T(l, a, b, c, r, w); T(l, a, c, d, r, w); }, M = (l, k, w = [1, 1, 1]) => l.map(t => t.map(p => [p[0] * k * w[0], p[1] * k * w[1], p[2] * k * w[2]]));
const FORM = {
  // Männchen: spitzer Mantel, gefalteter Kopf mit weißem Gesicht, dünne Arme und Beine. p.g Gang, p.l wie viel es läuft, p.h in der Luft
  mensch(p) {
    const l = [], w = p.g, a = p.l, wipp = abs(sin(w)) * .03 * a, s = -p.duck * .16 + wipp, nei = .06 * a + .04, Nn = [.02 + nei, .79 + s, 0], F = [.15, .33 + s * .6, 0], B = [-.14 - .06 * a, .35 + s * .6, 0]; for (const z of [1, -1]) {
      const S = [.01, .29 + s * .6, .15 * z]; T(l, Nn, F, S, [1, .2, z]); T(l, Nn, B, S, [-1, .2, z]); T(l, F, S, B, [0, -1, 0], true);
      const sw = sin(w + (z > 0 ? PI : 0)) * a, arm = p.h ? 1.1 + sin(p.zeit * 18) * .12 : 0, sh = [.03 + nei * .8, .7 + s, .07 * z], ha = [.05 + sw * .24 + (p.h ? -.05 : 0), .42 + s + arm * .38, (.2 + arm * .12) * z]; T(l, [sh[0] + .05, sh[1] - .04, sh[2]], [sh[0] - .05, sh[1] - .02, sh[2]], ha, [0, .3, z]);
      const b = sin(w + (z > 0 ? 0 : PI)) * a, heb = Math.max(0, cos(w + (z > 0 ? 0 : PI))) * a, f = [b * .24 + (p.h ? -.08 * z : 0), heb * .1 + (p.h ? .06 : 0), .075 * z], hu = [0, .36 + s * .6, .07 * z]; T(l, [hu[0] - .055, hu[1], hu[2]], [hu[0] + .055, hu[1], hu[2]], [f[0], f[1] + .01, f[2]], [0, 0, z]); T(l, [f[0] - .03, f[1], f[2]], [f[0] + .13, f[1] + .005, f[2]], [f[0], f[1] + .075, f[2]], [0, 0, z]);
      const K = [nei + .02, .75 + s, 0], O = [nei - .1 - .03 * a, 1.05 + s, 0], V0 = [nei + .15, .9 + s, 0], H = [nei - .17, .87 + s, 0], O2 = [nei + .07, 1.0 + s, 0], E = [nei, .89 + s, .135 * z]; T(l, V0, K, E, [1, -.3, z], true); T(l, V0, O2, E, [1, .6, z]); T(l, O2, O, E, [.2, 1, z]); T(l, O, H, E, [-1, .4, z]); T(l, H, K, E, [-1, -1, z]);
    } return l;
  },
  klein(p) { return M(FORM.mensch(p), .4, [.8, 1, .8]); },
  // Frosch: Raute mit Schnauze, hinten der doppelte Knick, der ihn abstößt
  frosch(p) {
    const l = [], d = p.duck, st = p.h ? .5 : 0, H = .34 * (1 - d * .55), v = .3 * (1 - d * .4), S = [-.12, H + .2, 0], A = [.44, v - .02, 0], ru = [.13, v + .16, 0]; for (const z of [1, -1]) {
      const q = [-.34, H - .02, .22 * z], b = [.12, v - .04, .25 * z]; T(l, S, q, b, [0, 1, z]); T(l, S, b, ru, [.3, 1, z]); T(l, ru, b, A, [1, .6, z]); T(l, b, A, [.1, v - .12, 0], [.4, -1, z], true); T(l, q, b, [-.05, H - .16, 0], [0, -1, z], true); T(l, S, q, [-.36, H + .02, 0], [-1, .5, z]); T(l, [.16, v + .06, .15 * z], [.25, v + .19, .13 * z], [.3, v + .05, .1 * z], [.4, .6, z], true);
      const k = [.02 - st * .5, H * .52, .3 * z], f = [-.3 - st * .55, .01 - st * .2, .3 * z]; V(l, q, [-.14, H + .05, .22 * z], [k[0] + .1, k[1] + .03, k[2]], k, [0, .5, z]); V(l, k, [k[0] + .1, k[1] + .02, k[2]], [f[0] + .09, f[1], f[2]], f, [0, .4, z], true); T(l, f, [f[0] + .2, f[1], f[2] + .05 * z], [f[0] + .17, f[1] + .02, f[2] - .06 * z], [0, 1, 0]); T(l, b, [.03, v - .06, .2 * z], [.24, .0 + st * .12, .3 * z], [.2, 0, z]);
    } return l;
  },
  froschklein(p) { return M(FORM.frosch(p), .48); },
  flieger(p) { const l = [], n = [.52, .1, 0], k = [-.42, -.02, 0], fl = p.h ? sin(p.zeit * 9) * .015 : 0; for (const z of [1, -1]) { const r = [-.42, .16, .03 * z], w = [-.42, .22 + fl, .4 * z], m = [-.3, .19 + fl, .2 * z]; T(l, n, k, r, [0, 0, z], true); T(l, n, r, m, [0, 1, 0]); T(l, n, m, w, [0, 1, 0]); T(l, r, m, w, [0, 1, 0]); } return l; },
  pfeil(p) { const l = [], q = p.fest ? sin(p.zeit * 50) * .03 * p.fest : 0, n = [.46, .08, 0]; for (const z of [1, -1]) { T(l, n, [.24, .15, .0], [.26, .08, .085 * z], [0, 1, z]); T(l, n, [.24, .01, .0], [.26, .08, .085 * z], [0, -1, z]); T(l, [.24, .15, 0], [.24, .01, 0], [.26, .08, .085 * z], [-1, 0, z], true); V(l, [.3, .1, .022 * z], [-.36, .1 + q, .022 * z], [-.36, .06 + q, .022 * z], [.3, .06, .022 * z], [0, 0, z]); V(l, [.3, .1, .022 * z], [-.36, .1 + q, .022 * z], [-.36, .115 + q, 0], [.3, .115, 0], [0, 1, 0], true); V(l, [-.22, .08 + q, .02 * z], [-.36, .16 + q, .11 * z], [-.52, .16 + q, .11 * z], [-.38, .08 + q, .02 * z], [0, 1, z], true); } return l; },
  reifen(p) { const l = [], n = 12, r = p.roll, P = (i, q, z) => { const a = i / n * PI * 2 + r; return [cos(a) * q, .4 + sin(a) * q, z]; }; for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI * 2 + r, d = [cos(a), sin(a), 0], x = .12 * (i % 2 ? 1 : .86), y = .12 * (i % 2 ? .86 : 1); V(l, P(i, .4, -x), P(i + 1, .4, -y), P(i + 1, .4, y), P(i, .4, x), d); if (i % 6) V(l, P(i, .3, -x), P(i + 1, .3, -y), P(i + 1, .3, y), P(i, .3, x), [-d[0], -d[1], 0], true); } return l; },
  rakete(p) { const l = [], z0 = p.zuend ? sin(p.zeit * 90) * .012 : 0, s = p.zuend ? -.06 : 0, E = (i, r, y) => { const a = i * PI / 3 + .5; return [cos(a) * r + z0, y, sin(a) * r]; }; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 1.02, d = [cos(a), 0, sin(a)]; V(l, E(i, .13, .2 + s), E(i + 1, .13, .2 + s), E(i + 1, .13, .62 + s), E(i, .13, .62 + s), d, i % 2); T(l, E(i, .13, .62 + s), E(i + 1, .13, .62 + s), [z0, .96 + s, 0], d); if (i % 2) T(l, E(i, .12, .42 + s), E(i, .12, .16 + s), E(i, .32, .04), [cos(a + 1), 0, sin(a + 1)]); if (i % 2) T(l, E(i, .12, .16 + s), E(i, .32, .04), E(i, .15, .1 + s), [cos(a + 1), 0, sin(a + 1)], true); } if (p.brennt) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + p.zeit * 20; T(l, [cos(a) * .08, .15, sin(a) * .08], [-sin(a) * .08, .15, cos(a) * .08], [0, -.35 - .12 * sin(p.zeit * 60 + i), 0], [cos(a), 0, sin(a)], true); } return l; },
  // Kranich: der klassische, mit schlagenden Flügeln
  kranich(p) {
    const l = [], y0 = .26, a = p.h ? p.fl : 1.0, K = [0, y0 - .2, 0], F = [.21, y0 + .04, 0], H = [-.21, y0 + .04, 0]; for (const z of [1, -1]) {
      const S = [0, y0 + .07, .09 * z]; T(l, K, F, S, [1, -.5, z]); T(l, K, H, S, [-1, -.5, z]); T(l, F, S, [0, y0 + .15, 0], [1, 1, z]); T(l, H, S, [0, y0 + .15, 0], [-1, 1, z]);
      const wx = -.05, c = cos(a), s = sin(a), W = (x, q) => [x, y0 + .06 + s * q, .06 * z + c * q * z], e = W(wx - .04, .66), m = W(.0, .34); T(l, [.2, y0 + .05, .03 * z], W(.13, .3), m, [0, c, -s * z]); T(l, [.2, y0 + .05, .03 * z], m, [0, y0 + .07, .05 * z], [0, c, -s * z]); T(l, [-.2, y0 + .05, .03 * z], W(-.14, .29), m, [0, c, -s * z]); T(l, [-.2, y0 + .05, .03 * z], m, [0, y0 + .07, .05 * z], [0, c, -s * z]); T(l, W(.13, .3), m, e, [0, c, -s * z]); T(l, W(-.14, .29), m, e, [0, c, -s * z]);
      const n = p.h ? .12 : 0, h = [.42 + n, y0 + .5 - n, 0]; T(l, [.09, y0 - .05, .02 * z], [.24, y0 + .08, .03 * z], h, [.3, -.6, z]); T(l, [.24, y0 - .02, .015 * z], [.24, y0 + .08, .03 * z], h, [.6, -.3, z]); T(l, [h[0] - .03, h[1] - .05, .012 * z], [h[0] + .01, h[1] + .03, 0], [h[0] + .2, h[1] - .08, 0], [0, .6, z]);
      const t = [-.52 - n * .5, y0 + .44 - n, 0]; T(l, [-.09, y0 - .05, .02 * z], [-.24, y0 + .08, .03 * z], t, [-.3, -.6, z]); T(l, [-.24, y0 - .02, .015 * z], [-.24, y0 + .08, .03 * z], t, [-.6, -.3, z]);
    } return l;
  },
  kranichklein(p) { return M(FORM.kranich(p), .47); },
  // Quatsch: ein beleidigter Klumpen, der sich aufbläht, zittert und in sich zusammenfällt
  quatsch(p) { const l = [], r = zufall(p.saat), P = [], t = p.zeit, g = .24 * (1 + sin(p.q * 7) * .16) * (p.q < .3 ? .5 + p.q * 1.7 : 1); for (let j = 0; j <= 4; j++) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + (j % 2) * .4, b = j / 4 * PI, k = g * (.65 + r() * .85) * (1 + sin(t * 34 + i * 2 + j) * .06); P.push([cos(a) * sin(b) * k * 1.2, .22 + cos(b) * k * .9, sin(a) * sin(b) * k]); } const I = (j, i) => P[j ? j < 4 ? j * 8 + i % 8 : 32 : 0]; for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const m = I(j, i), n = I(j + 1, i + 1), d = [m[0] + n[0], m[1] + n[1] - .44, m[2] + n[2]], w = (i * 3 + j) % 4 === 0; T(l, m, I(j, i + 1), n, d, w); T(l, m, I(j + 1, i), n, d, w); } return l; }
};
// Das glatte Blatt, in 4 x 8 Felder geteilt. Steht schräg zur Kamera
const BLATT = [], UV = []; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const P = (a, b) => { const x = (a / 4 - .5) * .95, y = (b / 8 - .5) * .95; return [x * .8, .5 + y, -x * .6 + .06 * sin(b * 1.3)]; }, q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], u = [[i / 4, j / 8], [(i + 1) / 4, j / 8], [(i + 1) / 4, (j + 1) / 8], [i / 4, (j + 1) / 8]]; BLATT.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); UV.push(u[0], u[1], u[2], u[0], u[2], u[3]); }
const federn = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
export class Figur {
  constructor() {
    this.wurzel = new THREE.Group(); const g = this.geo = new THREE.BufferGeometry(); this.pos = new Float32Array(N * 9); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV.flat(), 2));
    this.netz = new THREE.Mesh(g, papier('#b5301f')); this.netz.castShadow = this.netz.receiveShadow = true; this.netz.frustumCulled = false; this.wurzel.add(this.netz); this.alt = null; this.t = 1; this.g = 'mensch'; this.dauer = .36; this.gier = 0; this.p = { g: 0, l: 0, duck: 0, h: false, zeit: 0, roll: 0, fl: .3, fest: 0, saat: 5, q: 0 }; this.neig = 0; this.schlag = 0;
  }
  verwandle(g) { this.alt = Float32Array.from(this.pos); this.g = g; this.t = 0; this.dauer = g === 'quatsch' ? .22 : .36; this.p.saat = 3 + (Math.random() * 900 | 0); this.p.q = 0; }
  bewege(dt, k, dreh = 0) {
    const p = this.p; p.zeit += dt; p.q += dt; p.h = !k.boden; const lauf = klemme(abs(k.vx) / 3.5) * (k.boden ? 1 : 0); p.l = mische(p.l, lauf, 1 - Math.exp(-dt * 14)); p.g += dt * (4 + abs(k.vx) * (this.g === 'klein' ? 5.2 : 2.3)); if (k.boden && k.wucht > 3) { p.duck = klemme(k.wucht / 11); k.wucht = 0; } p.duck *= Math.exp(-dt * 9);
    p.roll = k.roll * k.blick; p.fest = Math.max(0, p.fest - dt * 1.6); p.zuend = k.zuend > 0; p.brennt = k.brennt > 0; this.schlag += dt * (k.flattert ? 15 : 4); p.fl = k.flattert ? .15 + sin(this.schlag) * .75 : .62 + sin(this.schlag) * .08;
    // Drehen: die Figur zeigt immer etwas zur Kamera
    const ziel = k.blick > 0 ? -.42 : PI + .42; this.gier = mische(this.gier, ziel + dreh, 1 - Math.exp(-dt * 18)); this.wurzel.rotation.y = this.gier; const luft = !k.boden && !k.steckt, n = this.g === 'flieger' ? k.benommen > 0 ? -.9 : klemme(k.vy * .09, -.5, .5) : this.g.startsWith('kranich') && luft ? klemme(k.vy * .09, -.25, .3) : this.g.startsWith('frosch') && luft ? klemme(k.vy * .07, -.6, .6) : this.g === 'pfeil' && luft && k.schuss <= 0 ? -.5 : 0; this.neig = mische(this.neig, n, 1 - Math.exp(-dt * 12)); this.netz.rotation.z = this.neig;
    const F = FORM[this.g](p), P = this.pos; this.t = Math.min(1, this.t + dt / this.dauer); const m = F.length;
    for (let i = 0; i < N; i++) { const z = F[i % m], b = BLATT[i]; let s = 1; if (this.t < 1) s = klemme((this.t * 1.35 - (i % 8) / 8 * .35)); for (let c = 0; c < 3; c++) for (let a = 0; a < 3; a++) { const o = i * 9 + c * 3 + a; if (this.t >= 1) P[o] = z[c][a]; else if (s < .4) P[o] = mische(this.alt[o], b[c][a], sanft(s / .4)); else P[o] = mische(b[c][a], z[c][a], federn((s - .4) / .6)); } }
    const g = this.geo.attributes.normal.array; for (let i = 0; i < N; i++) { const o = i * 9, ux = P[o + 3] - P[o], uy = P[o + 4] - P[o + 1], uz = P[o + 5] - P[o + 2], vx = P[o + 6] - P[o], vy = P[o + 7] - P[o + 1], vz = P[o + 8] - P[o + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; for (let c = 0; c < 3; c++) { g[o + c * 3] = x / l; g[o + c * 3 + 1] = y / l; g[o + c * 3 + 2] = z / l; } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
