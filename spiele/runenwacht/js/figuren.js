// Alle Modelle, aus einfachen Körpern im Code gebaut: Türme, Gegner, Helden.
// Jedes Teil ist eine einzige Geometrie mit Farben an den Ecken, so bleibt es auch auf dem Handy flüssig.
import * as THREE from '../three.module.min.js';
import { ARTEN } from './daten.js';

const m4 = new THREE.Matrix4(), eul = new THREE.Euler(), quat = new THREE.Quaternion(), vp = new THREE.Vector3(), vs = new THREE.Vector3();
let wuerfel = 7;
const zufall = () => ((wuerfel = (wuerfel * 16807) % 2147483647) / 2147483647);

/** Sammelt Körper ein und macht daraus eine Geometrie. Lage: [x, y, z, rx, ry, rz], y ist die Mitte. */
export class Bau {
  constructor() { this.teile = []; }
  dazu(geo, farbe, l = [], s = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    quat.setFromEuler(eul.set(l[3] || 0, l[4] || 0, l[5] || 0));
    g.applyMatrix4(m4.compose(vp.set(l[0] || 0, l[1] || 0, l[2] || 0), quat, vs.set(...s)));
    this.teile.push({ g, c: new THREE.Color(farbe).multiplyScalar(0.94 + zufall() * 0.12) });
    return this;
  }
  kasten(b, h, t, farbe, ...l) { return this.dazu(new THREE.BoxGeometry(b, h, t), farbe, l); }
  rohr(oben, unten, h, farbe, ...l) { return this.dazu(new THREE.CylinderGeometry(oben, unten, h, 8), farbe, l); }
  eckig(oben, unten, h, ecken, farbe, ...l) { return this.dazu(new THREE.CylinderGeometry(oben, unten, h, ecken), farbe, l); }
  spitze(r, h, farbe, ...l) { return this.dazu(new THREE.ConeGeometry(r, h, 7), farbe, l); }
  kugel(r, farbe, l = [], s) { return this.dazu(new THREE.IcosahedronGeometry(r, 1), farbe, l, s); }
  stein(r, farbe, l = [], s) { return this.dazu(new THREE.DodecahedronGeometry(r, 0), farbe, l, s); }
  kristall(r, h, farbe, ...l) { return this.dazu(new THREE.OctahedronGeometry(r, 0), farbe, l, [1, h / r / 2, 1]); }
  ring(r, dick, farbe, ...l) { return this.dazu(new THREE.TorusGeometry(r, dick, 6, 20), farbe, l); }
  fertig() {
    if (!this.teile.length) return null;
    let n = 0;
    for (const t of this.teile) n += t.g.attributes.position.count;
    const ort = new Float32Array(n * 3), farbe = new Float32Array(n * 3);
    let k = 0;
    for (const { g, c } of this.teile) {
      ort.set(g.attributes.position.array, k * 3);
      for (let i = 0; i < g.attributes.position.count; i++) farbe.set([c.r, c.g, c.b], (k + i) * 3);
      k += g.attributes.position.count;
      g.dispose();
    }
    const aus = new THREE.BufferGeometry();
    aus.setAttribute('position', new THREE.BufferAttribute(ort, 3));
    aus.setAttribute('color', new THREE.BufferAttribute(farbe, 3));
    aus.computeVertexNormals();
    return aus;
  }
}

export const MATT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const GLUT = new THREE.MeshBasicMaterial({ vertexColors: true });
GLUT.color.setScalar(2.1); // heller als weiß, damit die Nachbearbeitung es leuchten lässt
// Randlicht in der Farbe der Welt: hebt Figuren und Türme vom Boden ab
export const RAND = { value: new THREE.Color('#ffb86a') };
MATT.onBeforeCompile = (s) => {
  s.uniforms.randFarbe = RAND;
  s.fragmentShader = 'uniform vec3 randFarbe;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight += randFarbe * diffuseColor.rgb * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5) * 0.9;\n#include <opaque_fragment>');
};

const HOLZ = '#7a5232', HOLZD = '#523420', STEIN = '#8d8f98', STEIND = '#5d606c', EISEN = '#454a58', GOLD = '#d9a83c', STROH = '#c79a4a';

// ---------- Türme ----------
// Rückgabe: { basis, glut, kopf, kopfGlut, kopfY, muendung, dreht, kreist, schwebt }
function sockel(b, r, farbe = STEIND) {
  b.eckig(r, r + 0.1, 0.24, 8, farbe, 0, 0.12, 0);
  b.eckig(r - 0.08, r, 0.12, 8, STEIN, 0, 0.3, 0);
}
const turmBau = {
  bogen(b, g, k, kg, st, zw) {
    if (st < 2) {
      const h = st ? 1.75 : 1.25;
      sockel(b, 0.62);
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.rohr(0.06, 0.08, h, HOLZ, x * 0.4, 0.3 + h / 2, z * 0.4, z * 0.06, 0, -x * 0.06);
      b.kasten(0.8, 0.07, 0.08, HOLZD, 0, 0.3 + h * 0.5, 0.42, 0, 0, 0.6).kasten(0.08, 0.07, 0.8, HOLZD, 0.42, 0.3 + h * 0.5, 0, 0.6);
      b.kasten(1.15, 0.1, 1.15, HOLZ, 0, 0.35 + h, 0);
      for (const s of [-1, 1]) b.kasten(1.15, 0.2, 0.06, HOLZD, 0, 0.5 + h, s * 0.55).kasten(0.06, 0.2, 1.15, HOLZD, s * 0.55, 0.5 + h, 0);
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.rohr(0.035, 0.035, 0.75, HOLZD, x * 0.5, 0.75 + h, z * 0.5);
      b.dazu(new THREE.ConeGeometry(0.98, 0.6, 4), st ? '#a8443a' : STROH, [0, 1.4 + h, 0, 0, Math.PI / 4]);
      if (st) b.rohr(0.02, 0.02, 0.5, HOLZD, 0, 1.85 + h, 0).kasten(0.34, 0.2, 0.02, GOLD, 0.18, 1.98 + h, 0);
      k.kugel(0.13, '#e2b48c', [0, 0.42, 0]).rohr(0.12, 0.17, 0.34, '#4d7a46', 0, 0.18, 0).spitze(0.16, 0.22, '#3c6238', 0, 0.55, -0.02);
      k.dazu(new THREE.TorusGeometry(0.26, 0.025, 5, 10, Math.PI), HOLZD, [0, 0.24, 0.2, 0, -Math.PI / 2, -Math.PI / 2]);
      return { kopfY: 0.4 + h, muendung: 0.7 + h, dreht: true };
    }
    if (zw === 'belagerung') {
      const gross = st > 2;
      sockel(b, 0.72);
      b.eckig(0.5, 0.66, 1.1, 6, STEIN, 0, 0.9, 0).eckig(0.68, 0.55, 0.22, 6, STEIND, 0, 1.55, 0);
      if (!gross) {
        k.kasten(0.22, 0.16, 1.3, HOLZ, 0, 0.2, 0.1).kasten(0.3, 0.3, 0.3, HOLZD, 0, 0.1, -0.2);
        k.kasten(0.75, 0.08, 0.1, EISEN, 0.32, 0.26, 0.5, 0, 0.45).kasten(0.75, 0.08, 0.1, EISEN, -0.32, 0.26, 0.5, 0, -0.45);
        k.rohr(0.035, 0.035, 1.3, STROH, 0, 0.34, 0.25, Math.PI / 2).spitze(0.08, 0.24, EISEN, 0, 0.34, 1, Math.PI / 2);
      } else {
        k.kasten(0.5, 0.4, 0.7, EISEN, 0, 0.2, -0.3).kasten(0.1, 0.24, 1.9, '#6d7488', 0.17, 0.32, 0.5).kasten(0.1, 0.24, 1.9, '#6d7488', -0.17, 0.32, 0.5);
        for (let i = 0; i < 4; i++) k.kasten(0.52, 0.32, 0.07, GOLD, 0, 0.32, 0.05 + i * 0.4);
        kg.kasten(0.13, 0.1, 1.75, '#aef0ff', 0, 0.32, 0.5);
      }
      return { kopfY: 1.68, muendung: 2, dreht: true };
    }
    const gross = st > 2;
    sockel(b, 0.7, HOLZD);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.spitze(0.12, 1.5, i % 2 ? HOLZ : HOLZD, Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); b.spitze(0.05, 0.42, '#b9524a', Math.cos(a) * 0.72, 0.75, Math.sin(a) * 0.72, Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }
    b.eckig(0.5, 0.42, 0.5, 8, HOLZ, 0, 1.3, 0);
    if (!gross) { for (const y of [0.16, 0.36]) for (const x of [-0.18, 0.18]) k.kasten(0.09, 0.08, 0.95, HOLZD, x, y, 0.15).spitze(0.05, 0.22, '#d05a4d', x, y, 0.72, Math.PI / 2); k.kasten(0.55, 0.46, 0.3, HOLZ, 0, 0.25, -0.15); }
    else { k.rohr(0.3, 0.34, 0.5, EISEN, 0, 0.32, -0.2, Math.PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.rohr(0.06, 0.06, 1.1, '#7c8398', Math.cos(a) * 0.19, 0.32 + Math.sin(a) * 0.19, 0.5, Math.PI / 2); } k.ring(0.27, 0.05, GOLD, 0, 0.32, 0.85); kg.rohr(0.1, 0.1, 0.1, '#ff6a50', 0, 0.32, 1.02, Math.PI / 2); }
    return { kopfY: 1.6, muendung: 1.95, dreht: true };
  },
  feuer(b, g, k, kg, st, zw) {
    const ZIEGEL = '#8e4a38', ZIEGELD = '#5f3029';
    sockel(b, 0.68);
    if (st < 2) {
      const h = st ? 1.55 : 1.1;
      b.eckig(0.36, 0.56, h, 6, ZIEGEL, 0, 0.35 + h / 2, 0).eckig(0.6, 0.4, 0.28, 6, ZIEGELD, 0, 0.45 + h, 0);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.spitze(0.07, 0.4, EISEN, Math.cos(a) * 0.55, 0.75 + h, Math.sin(a) * 0.55, Math.sin(a) * -0.25, 0, Math.cos(a) * 0.25); }
      if (st) for (const s of [0, 2.1, 4.2]) g.kasten(0.12, 0.3, 0.05, '#ff9a3c', Math.sin(s) * 0.46, 1, Math.cos(s) * 0.46, 0, s);
      kg.kristall(0.28, 0.85, '#ffb03a', 0, 0.35, 0).kristall(0.17, 0.6, '#fff0a0', 0.05, 0.3, 0.05);
      return { kopfY: 0.55 + h, muendung: 1 + h, kreist: 2 };
    }
    if (zw === 'bombe') {
      b.eckig(0.62, 0.7, 0.7, 8, ZIEGELD, 0, 0.65, 0).eckig(0.7, 0.62, 0.14, 8, EISEN, 0, 1.05, 0);
      if (st === 2) { k.rohr(0.36, 0.42, 1, EISEN, 0, 0.45, 0.12, 0.5).ring(0.37, 0.07, GOLD, 0, 0.88, 0.36, 0.5 + Math.PI / 2).kasten(0.95, 0.3, 0.3, ZIEGEL, 0, 0.15, 0); kg.rohr(0.27, 0.27, 0.04, '#ff7a2a', 0, 0.95, 0.39, 0.5); }
      else {
        k.kasten(0.16, 1.7, 0.16, EISEN, 0.42, 0.8, -0.2).kasten(0.16, 1.7, 0.16, EISEN, -0.42, 0.8, -0.2).kasten(1, 0.12, 0.16, GOLD, 0, 1.55, -0.2);
        k.kugel(0.36, '#5c7a45', [0, 0.85, 0], [1, 1.75, 1]).ring(0.37, 0.04, '#f2cf3a', 0, 0.85, 0, Math.PI / 2);
        for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; k.kasten(0.3, 0.34, 0.05, '#48603a', Math.cos(a) * 0.3, 0.3, Math.sin(a) * 0.3, 0, -a); }
        kg.kasten(0.1, 0.1, 0.1, '#ffe14a', 0, 1.52, 0.02).kasten(0.7, 0.08, 0.05, '#ff7a2a', 0, 0.02, 0.62);
      }
      return { kopfY: 1.1, muendung: 2.1, dreht: true };
    }
    if (st === 2) {
      b.eckig(0.4, 0.6, 0.9, 6, ZIEGEL, 0, 0.8, 0);
      k.rohr(0.24, 0.24, 0.6, '#a83c2c', 0.3, 0.3, -0.25).rohr(0.24, 0.24, 0.6, '#a83c2c', -0.3, 0.3, -0.25).rohr(0.09, 0.12, 0.9, EISEN, 0, 0.35, 0.35, Math.PI / 2).rohr(0.18, 0.1, 0.24, GOLD, 0, 0.35, 0.85, Math.PI / 2);
      kg.rohr(0.13, 0.05, 0.1, '#ffb03a', 0, 0.35, 0.96, Math.PI / 2);
      return { kopfY: 1.25, muendung: 1.6, dreht: true };
    }
    b.eckig(0.3, 0.6, 1.2, 8, '#c8b48a', 0, 0.95, 0).ring(0.42, 0.06, GOLD, 0, 1.1, 0, Math.PI / 2);
    k.dazu(new THREE.CylinderGeometry(0.85, 0.3, 0.3, 14, 1, true), GOLD, [0, 0.55, 0.1, Math.PI / 2]).rohr(0.3, 0.3, 0.06, '#fff2c0', 0, 0.55, -0.06, Math.PI / 2).kasten(0.12, 0.7, 0.12, EISEN, 0, 0.2, -0.1);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.spitze(0.09, 0.4, '#ffd86a', Math.cos(a) * 0.98, 0.55 + Math.sin(a) * 0.98, 0.2, 0, 0, a - Math.PI / 2); }
    kg.kugel(0.2, '#fff6b0', [0, 0.55, 0.4]);
    return { kopfY: 1.5, muendung: 2.05, dreht: true };
  },
  frost(b, g, k, kg, st, zw) {
    const EIS = '#bfe9f7', EISD = '#6fb5d6', SCHNEE = '#eef7fb';
    sockel(b, 0.68, '#7c8ea6');
    if (st < 2) {
      const h = st ? 1.5 : 1.05;
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.3; b.kristall(0.17, 0.75 + st * 0.35, i % 2 ? EIS : EISD, Math.cos(a) * 0.45, 0.6, Math.sin(a) * 0.45, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
      b.eckig(0.2, 0.36, h, 6, '#93a7bf', 0, 0.35 + h / 2, 0).eckig(0.34, 0.2, 0.16, 6, SCHNEE, 0, 0.4 + h, 0);
      kg.kristall(0.24 + st * 0.06, 0.8 + st * 0.2, '#9be9ff', 0, 0.5, 0);
      if (st) k.ring(0.42, 0.04, SCHNEE, 0, 0.5, 0, Math.PI / 2);
      return { kopfY: 0.45 + h, muendung: 0.95 + h, kreist: 0.8, schwebt: 0.08 };
    }
    if (zw === 'gletscher') {
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; b.kristall(0.26, 1.2 + (i % 3) * 0.4, i % 2 ? EIS : EISD, Math.cos(a) * 0.42, 0.75, Math.sin(a) * 0.42, Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22); }
      b.kristall(0.42, 2.5, SCHNEE, 0, 1.15, 0);
      if (st > 2) { b.eckig(0.8, 0.86, 0.3, 10, '#5a6e8c', 0, 0.5, 0); k.ring(0.75, 0.05, GOLD, 0, 0, 0, Math.PI / 2).ring(0.75, 0.04, SCHNEE, 0, 0, 0, 0, 0.8).ring(0.75, 0.04, SCHNEE, 0, 0, 0, 0, -0.8); kg.kugel(0.3, '#c8f6ff', [0, 0.35, 0]); return { kopfY: 1.9, muendung: 2.1, kreist: 1.4, schwebt: 0.1 }; }
      kg.kristall(0.16, 0.5, '#9be9ff', 0, 0.3, 0);
      return { kopfY: 2.4, muendung: 1.4, kreist: 1, schwebt: 0.06 };
    }
    b.eckig(0.42, 0.58, 1, 6, '#93a7bf', 0, 0.85, 0).eckig(0.6, 0.45, 0.16, 6, SCHNEE, 0, 1.4, 0);
    if (st === 2) { k.kasten(0.3, 0.26, 0.5, '#5a6e8c', 0, 0.2, -0.1); kg.dazu(new THREE.OctahedronGeometry(0.16, 0), '#b8f2ff', [0, 0.3, 0.5], [1, 1, 5.5]); }
    else { k.rohr(0.3, 0.36, 0.7, '#5a6e8c', 0, 0.35, -0.2, Math.PI / 2).rohr(0.17, 0.22, 1, SCHNEE, 0, 0.35, 0.5, Math.PI / 2); for (const z of [0.3, 0.6, 0.9]) k.ring(0.27, 0.05, EISD, 0, 0.35, z); kg.rohr(0.13, 0.13, 0.06, '#c8f6ff', 0, 0.35, 1.02, Math.PI / 2).kugel(0.12, '#7fe4ff', [0, 0.72, -0.2]); }
    return { kopfY: 1.5, muendung: 1.85, dreht: true };
  },
  blitz(b, g, k, kg, st, zw) {
    sockel(b, 0.64);
    if (st < 2) {
      const n = st ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const y = 0.6 + i * 0.44, f = ['#7a5232', '#36657a', '#8a3f35', '#6b5a2e'][i];
        b.eckig(0.27, 0.3, 0.42, 6, f, 0, y, 0, 0, i * 0.4);
        b.kasten(0.12, 0.06, 0.08, '#efe3b8', 0, y - 0.06, 0.28);
        g.kasten(0.07, 0.07, 0.05, '#ffe93f', 0.1, y + 0.08, 0.27).kasten(0.07, 0.07, 0.05, '#ffe93f', -0.1, y + 0.08, 0.27);
      }
      b.kasten(1.15, 0.1, 0.14, '#36657a', 0, 0.55 + (n - 1) * 0.44, 0, 0, 0, 0.12).kasten(0.3, 0.26, 0.06, '#e0c050', 0.55, 0.6 + (n - 1) * 0.44, 0, 0, 0, 0.6).kasten(0.3, 0.26, 0.06, '#e0c050', -0.55, 0.48 + (n - 1) * 0.44, 0, 0, 0, -0.4);
      k.rohr(0.03, 0.05, 0.5, '#c07a3c', 0, 0.2, 0); kg.kugel(0.14 + st * 0.04, '#fff27a', [0, 0.5, 0]);
      return { kopfY: 0.36 + n * 0.44, muendung: 0.86 + n * 0.44 };
    }
    if (zw === 'tesla') {
      const spule = (x, z, h, r) => { b.rohr(r * 0.6, r * 0.75, h, EISEN, x, 0.35 + h / 2, z); for (let i = 0; i < h * 6; i++) b.ring(r * (0.95 - i * 0.03), 0.045, '#c9743a', x, 0.45 + i * 0.165, z, Math.PI / 2); };
      if (st === 2) { spule(0, 0, 1.4, 0.38); k.ring(0.36, 0.1, '#aab2c6', 0, 0.1, 0, Math.PI / 2); kg.kugel(0.24, '#d8f0ff', [0, 0.3, 0]); return { kopfY: 1.75, muendung: 2.1 }; }
      b.eckig(0.8, 0.86, 0.3, 6, EISEN, 0, 0.45, 0);
      spule(0, 0, 1.95, 0.42); for (const a of [0.5, 2.6, 4.7]) { spule(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.85, 0.2); g.kugel(0.13, '#d8f0ff', [Math.cos(a) * 0.62, 1.3, Math.sin(a) * 0.62]); }
      k.ring(0.5, 0.12, '#cfd6e6', 0, 0.05, 0, Math.PI / 2).ring(0.32, 0.08, GOLD, 0, 0.28, 0, Math.PI / 2); kg.kugel(0.3, '#eef8ff', [0, 0.42, 0]);
      return { kopfY: 2.35, muendung: 2.8 };
    }
    if (st === 2) {
      b.kasten(0.14, 1.9, 0.2, HOLZ, 0.58, 1.2, 0).kasten(0.14, 1.9, 0.2, HOLZ, -0.58, 1.2, 0).kasten(1.5, 0.18, 0.26, HOLZD, 0, 2.15, 0).spitze(0.14, 0.3, GOLD, 0.58, 2.38, 0).spitze(0.14, 0.3, GOLD, -0.58, 2.38, 0);
      k.eckig(0.2, 0.44, 0.7, 10, GOLD, 0, -0.5, 0).ring(0.43, 0.05, '#a87a28', 0, -0.83, 0, Math.PI / 2).rohr(0.04, 0.04, 0.2, EISEN, 0, -0.08, 0); kg.kugel(0.1, '#fff27a', [0, -0.92, 0]);
      return { kopfY: 2.08, muendung: 1.3, laeutet: true };
    }
    b.eckig(0.5, 0.64, 0.4, 4, STEIND, 0, 0.5, 0, 0, 0.78).eckig(0.2, 0.42, 1.9, 4, '#23263a', 0, 1.6, 0, 0, 0.78);
    b.dazu(new THREE.ConeGeometry(0.2, 0.35, 4), GOLD, [0, 2.72, 0, 0, 0.78]);
    for (const a of [0, 1.571, 3.142, 4.712]) g.kasten(0.06, 1, 0.03, '#ffe93f', Math.sin(a) * 0.235, 1.5, Math.cos(a) * 0.235, 0, a);
    k.ring(0.62, 0.06, GOLD, 0, 0, 0, Math.PI / 2 + 0.15); for (let i = 0; i < 4; i++) kg.kugel(0.09, '#fff27a', [Math.cos(i * 1.571) * 0.62, 0, Math.sin(i * 1.571) * 0.62]);
    return { kopfY: 1.9, muendung: 2.6, kreist: 1.6, schwebt: 0.12 };
  },
  chaos(b, g, k, kg, st, zw) {
    const NACHT = '#4a3a63', NACHTD = '#2d2342', GIFT = '#9cff4a';
    sockel(b, 0.68, '#4b4660');
    const dorn = (x, y, z, h, a) => b.spitze(0.09, h, NACHTD, x, y, z, Math.sin(a) * -0.35, 0, Math.cos(a) * 0.35);
    if (st === 0) {
      for (let i = 0; i < 3; i++) { const a = i * 2.094; b.rohr(0.05, 0.05, 0.6, EISEN, Math.cos(a) * 0.36, 0.55, Math.sin(a) * 0.36); }
      b.kugel(0.52, NACHTD, [0, 0.95, 0], [1, 0.8, 1]).ring(0.44, 0.08, EISEN, 0, 1.28, 0, Math.PI / 2); g.rohr(0.4, 0.4, 0.05, GIFT, 0, 1.3, 0).kristall(0.2, 0.3, '#ff8a3a', 0, 0.45, 0);
      k.rohr(0.03, 0.03, 0.9, HOLZ, 0.16, 0.35, 0, 0, 0, -0.35);
      return { kopfY: 1.2, muendung: 1.5, kreist: 1.5 };
    }
    if (st === 1) {
      b.eckig(0.3, 0.55, 0.8, 5, NACHT, 0, 0.75, 0).eckig(0.38, 0.28, 0.7, 5, NACHT, 0.03, 1.45, 0, 0, 0.5);
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; dorn(Math.cos(a) * 0.42, 1.95, Math.sin(a) * 0.42, 0.6, a); }
      for (const a of [0.2, 2.4, 4.3]) g.kugel(0.09, GIFT, [Math.sin(a) * 0.44, 0.85, Math.cos(a) * 0.44]);
      kg.kugel(0.24, GIFT, [0, 0.2, 0]).kugel(0.1, '#d8ff9a', [0.25, 0.4, 0]);
      return { kopfY: 1.85, muendung: 2.05, kreist: 1.2, schwebt: 0.06 };
    }
    if (zw === 'seuche') {
      if (st === 2) {
        b.eckig(0.45, 0.6, 0.7, 5, NACHT, 0, 0.7, 0);
        for (let i = 0; i < 3; i++) { const a = i * 2.094; b.rohr(0.06, 0.06, 0.4, EISEN, Math.cos(a) * 0.4, 1.15, Math.sin(a) * 0.4); g.kugel(0.2, i ? GIFT : '#c8ff5a', [Math.cos(a) * 0.4, 1.45, Math.sin(a) * 0.4], [1, 1.4, 1]); b.ring(0.11, 0.04, GOLD, Math.cos(a) * 0.4, 1.74, Math.sin(a) * 0.4, Math.PI / 2); }
        k.rohr(0.16, 0.24, 0.5, EISEN, 0, 0.1, 0).ring(0.17, 0.05, GOLD, 0, 0.36, 0, Math.PI / 2); kg.rohr(0.13, 0.13, 0.04, GIFT, 0, 0.36, 0);
        return { kopfY: 1.7, muendung: 2.1 };
      }
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; dorn(Math.cos(a) * 0.6, 0.75, Math.sin(a) * 0.6, 1, a); }
      b.eckig(0.3, 0.5, 0.5, 5, NACHTD, 0, 0.6, 0);
      k.ring(0.72, 0.13, NACHT, 0, 0, 0).ring(0.72, 0.05, '#9a5cff', 0, 0, 0.12); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.spitze(0.09, 0.34, NACHTD, Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0, 0, 0, a - 1.571); }
      kg.rohr(0.6, 0.6, 0.02, '#7a2cff', 0, 0, 0, Math.PI / 2).rohr(0.36, 0.36, 0.05, '#16052e', 0, 0, 0, Math.PI / 2);
      return { kopfY: 1.85, muendung: 1.85, dreht: true, schwebt: 0.1 };
    }
    if (st === 2) {
      b.kasten(1, 0.5, 0.7, NACHT, 0, 0.6, 0).kasten(1.15, 0.12, 0.85, NACHTD, 0, 0.9, 0);
      for (const x of [-0.42, 0.42]) { b.rohr(0.06, 0.07, 0.26, '#efe3c8', x, 1.08, 0.2); g.kristall(0.05, 0.2, '#ff9cf0', x, 1.32, 0.2); }
      k.kugel(0.24, '#e8dfc8', [0, 0.1, 0], [1, 1, 1.1]).kasten(0.24, 0.14, 0.2, '#d8cdb2', 0, -0.1, 0.1); kg.kugel(0.06, '#e05cff', [0.09, 0.1, 0.21]).kugel(0.06, '#e05cff', [-0.09, 0.1, 0.21]);
      return { kopfY: 1.45, muendung: 1.6, dreht: true, schwebt: 0.08 };
    }
    b.eckig(0.16, 0.55, 1.2, 5, NACHTD, 0, 0.95, 0);
    for (const a of [0.6, 2.5, 3.8, 5.7]) dorn(Math.cos(a) * 0.35, 1.6, Math.sin(a) * 0.35, 0.8, a + 3.14);
    k.kugel(0.44, '#efe6f5', [0, 0, 0]).ring(0.46, 0.07, NACHT, 0, 0, -0.02); kg.rohr(0.22, 0.22, 0.04, '#d64bff', 0, 0, 0.42, Math.PI / 2).kasten(0.06, 0.3, 0.05, '#1a0626', 0, 0, 0.45);
    return { kopfY: 2.35, muendung: 2.35, dreht: true, schwebt: 0.14 };
  },
};
const turmLager = new Map();
export function turmModell(linie, stufe, zweig) {
  const name = linie + stufe + (stufe > 1 ? zweig : '');
  if (!turmLager.has(name)) {
    const b = new Bau(), g = new Bau(), k = new Bau(), kg = new Bau(), krone = new Bau();
    const w = turmBau[linie](b, g, k, kg, Math.min(3, stufe), zweig);
    const licht = ARTEN[{ bogen: 'physisch', feuer: 'feuer', frost: 'kaelte', blitz: 'blitz', chaos: 'chaos' }[linie]].farbe;
    if (stufe >= 2) for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; b.eckig(0.07, 0.11, 0.42, 6, STEIND, Math.cos(a) * 0.82, 0.21, Math.sin(a) * 0.82); g.kristall(0.055, 0.2, licht, Math.cos(a) * 0.82, 0.52, Math.sin(a) * 0.82); }
    if (stufe >= 4) {
      b.ring(0.9, 0.07, GOLD, 0, 0.09, 0, Math.PI / 2).ring(0.74, 0.04, GOLD, 0, 0.34, 0, Math.PI / 2);
      for (let i = 0; i < 4; i++) { const a = i * 1.571; b.rohr(0.02, 0.03, 1.3, GOLD, Math.cos(a) * 0.92, 0.65, Math.sin(a) * 0.92).kasten(0.02, 0.45, 0.24, licht, Math.cos(a) * 0.92, 1.05, Math.sin(a) * 0.92, 0, -a + 1.571); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; krone.kristall(0.1, 0.36, licht, Math.cos(a) * 0.98, Math.sin(a * 2) * 0.1, Math.sin(a) * 0.98); }
      krone.ring(0.98, 0.012, licht, 0, 0, 0, Math.PI / 2);
    }
    turmLager.set(name, { ...w, muendung: w.muendung * (stufe >= 4 ? 1.14 : 1), kopfY: w.kopfY, hoch: Math.max(w.muendung, w.kopfY), basis: b.fertig(), glut: g.fertig(), kopf: k.fertig(), kopfGlut: kg.fertig(), krone: krone.fertig() });
  }
  return turmLager.get(name);
}
export function turmFigur(linie, stufe, zweig) {
  const m = turmModell(linie, stufe, zweig), alles = new THREE.Group(), innen = new THREE.Group(), kopf = new THREE.Group();
  const dazu = (wo, geo, mat) => { if (!geo) return null; const o = new THREE.Mesh(geo, mat); o.castShadow = mat === MATT; o.receiveShadow = mat === MATT; wo.add(o); return o; };
  dazu(innen, m.basis, MATT); dazu(innen, m.glut, GLUT); dazu(kopf, m.kopf, MATT); dazu(kopf, m.kopfGlut, GLUT);
  kopf.position.y = m.kopfY; innen.add(kopf);
  const krone = dazu(innen, m.krone, GLUT); if (krone) krone.position.y = m.hoch * 0.8;
  if (stufe >= 4) innen.scale.setScalar(1.14);
  alles.add(innen);
  alles.userData = { kopf, m, krone };
  return alles;
}

// ---------- Gegner und Helden: Rumpf, ein Bein (zweimal gesetzt), Waffenarm, Leuchtendes ----------
function mensch(o) {
  const { haut, kleid, hose, breit = 1, kopf = 1 } = o, r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau();
  r.eckig(0.2 * breit, 0.24 * breit, 0.42, 7, kleid, 0, 0.58, 0).rohr(0.25 * breit, 0.25 * breit, 0.07, HOLZD, 0, 0.42, 0);
  r.kugel(0.19 * kopf, haut, [0, 0.93, 0.03]);
  r.rohr(0.065 * breit, 0.055, 0.36, haut, -0.27 * breit, 0.6, 0.02, -0.25, 0, -0.2);
  b.rohr(0.075 * breit, 0.065, 0.32, hose, 0, -0.14, 0).kasten(0.13, 0.08, 0.22, HOLZD, 0, -0.3, 0.05);
  a.rohr(0.065 * breit, 0.055, 0.36, haut, 0, -0.14, 0.04, -0.3).kugel(0.065 * breit, haut, [0, -0.31, 0.09]).rohr(0.078 * breit, 0.07 * breit, 0.09, HOLZD, 0, -0.22, 0.07, -0.3);
  r.rohr(0.075 * breit, 0.09 * breit, 0.09, haut, 0, 0.8, 0.02).kasten(0.1, 0.09, 0.04, GOLD, 0, 0.43, 0.25 * breit).kasten(0.07 * breit, 0.46, 0.03, HOLZD, 0, 0.6, 0.22 * breit, 0, 0, 0.6)
    .kugel(0.1 * breit, kleid, [0.23 * breit, 0.76, 0], [1, 0.75, 1]).kugel(0.1 * breit, kleid, [-0.23 * breit, 0.76, 0], [1, 0.75, 1]).kugel(0.062 * breit, haut, [-0.31 * breit, 0.43, 0.09]).kasten(0.28 * breit, 0.18, 0.05, hose, 0, 0.32, 0.2 * breit, -0.1);
  b.kugel(0.075 * breit, HOLZD, [0, -0.19, 0.02]);
  return { r, b, a, g, beinX: 0.11 * breit, beinY: 0.36, arm: [0.27 * breit, 0.76, 0.02], kopf };
}
const augen = (g, farbe, y = 0.95, x = 0.075, z = 0.2, d = 0.035) => g.kugel(d, farbe, [x, y, z]).kugel(d, farbe, [-x, y, z]);
const hauer = (r, y = 0.84, z = 0.19) => r.spitze(0.03, 0.12, '#f3ead0', 0.07, y, z).spitze(0.03, 0.12, '#f3ead0', -0.07, y, z);
const ohren = (r, farbe, l = 0.26, y = 0.97) => r.spitze(0.055, l, farbe, 0.24, y, 0, 0, 0, -1.2).spitze(0.055, l, farbe, -0.24, y, 0, 0, 0, 1.2);

const wesen = {
  goblin() {
    const f = mensch({ haut: '#86b83e', kleid: '#7a5638', hose: '#5b4a2e', breit: 0.85, kopf: 1.2 });
    ohren(f.r, '#86b83e', 0.36); f.r.spitze(0.04, 0.16, '#6f9c30', 0, 0.9, 0.27, 1.6); augen(f.g, '#ffe84a', 0.98, 0.09, 0.21);
    f.a.kasten(0.05, 0.36, 0.09, '#b9bfcc', 0, -0.3, 0.3, 1.1); return { ...f, gross: 0.88 };
  },
  ork() {
    const f = mensch({ haut: '#5f8a45', kleid: '#6a4632', hose: '#443326', breit: 1.25 });
    hauer(f.r); augen(f.g, '#ff5a3a'); f.r.kasten(0.2, 0.09, 0.3, EISEN, 0.28, 0.82, 0).kasten(0.08, 0.2, 0.1, '#2e2620', 0, 1.13, 0);
    f.a.rohr(0.03, 0.03, 0.7, HOLZ, 0, -0.28, 0.2, 1.2).kasten(0.05, 0.3, 0.24, '#b9bfcc', 0, -0.2, 0.5, 1.2); return { ...f, gross: 1.06 };
  },
  schild() {
    const f = mensch({ haut: '#5f8a45', kleid: '#5b6274', hose: '#3a3d4a', breit: 1.3 });
    hauer(f.r); augen(f.g, '#ff5a3a'); f.r.rohr(0.16, 0.22, 0.2, '#8b93a8', 0, 1.06, 0.02).spitze(0.05, 0.2, GOLD, 0, 1.24, 0);
    f.r.kasten(0.62, 0.82, 0.08, '#7e2f2b', -0.12, 0.55, 0.36).kasten(0.68, 0.08, 0.1, '#aab2c6', -0.12, 0.92, 0.37).kasten(0.68, 0.08, 0.1, '#aab2c6', -0.12, 0.18, 0.37).kugel(0.12, '#aab2c6', [-0.12, 0.55, 0.4]);
    f.a.rohr(0.025, 0.025, 0.9, HOLZ, 0, -0.25, 0.25, 1.3).spitze(0.06, 0.2, '#b9bfcc', 0, -0.12, 0.72, 1.3); return { ...f, gross: 1.1 };
  },
  elf() {
    const f = mensch({ haut: '#8d7bb0', kleid: '#33264d', hose: '#241b38', breit: 0.85 });
    ohren(f.r, '#8d7bb0', 0.3, 1); augen(f.g, '#ff7af0'); f.r.kugel(0.2, '#eceaf5', [0, 0.99, -0.05], [1, 0.95, 1]).kasten(0.26, 0.36, 0.06, '#eceaf5', 0, 0.8, -0.18).kasten(0.44, 0.55, 0.04, '#5a2f86', 0, 0.5, -0.22, 0.25);
    f.a.kasten(0.03, 0.5, 0.07, '#d5c8f5', 0, -0.28, 0.32, 1.2); return { ...f, gross: 1.06 };
  },
  troll() {
    const f = mensch({ haut: '#6d8794', kleid: '#6d8794', hose: '#5b4630', breit: 1.75, kopf: 0.95 });
    f.r.kugel(0.36, '#6d8794', [0, 0.62, -0.03], [1.1, 1, 0.9]).kugel(0.22, '#8aa3ad', [0, 0.55, 0.2]).kasten(0.5, 0.14, 0.36, '#5b4630', 0, 0.38, 0); hauer(f.r, 0.88, 0.2); augen(f.g, '#ffd23a', 0.97, 0.07, 0.19);
    for (const x of [-0.25, 0, 0.25]) f.r.stein(0.1, '#58763f', [x, 0.88, -0.2]);
    f.a.rohr(0.13, 0.06, 0.9, HOLZ, 0, -0.32, 0.35, 1.9).spitze(0.05, 0.16, '#e8dfc8', 0, -0.05, 0.7, 0.4).spitze(0.05, 0.16, '#e8dfc8', 0.12, -0.2, 0.68, 1.6); return { ...f, gross: 1.42 };
  },
  schamane() {
    const f = mensch({ haut: '#86b83e', kleid: '#8a3f6a', hose: '#5b2a48', breit: 1 });
    f.r.eckig(0.2, 0.36, 0.5, 7, '#8a3f6a', 0, 0.4, 0).kasten(0.26, 0.36, 0.07, '#e8dfc8', 0, 0.95, 0.2); augen(f.g, '#5affc0', 1, 0.07, 0.245);
    for (const x of [-0.12, 0, 0.12]) f.r.spitze(0.05, 0.4, ['#e0563a', '#e8c23a', '#3aa0c8'][Math.round(x * 8) + 1], x, 1.25, -0.02, 0, 0, -x * 3);
    f.a.rohr(0.03, 0.03, 1.2, HOLZ, 0, 0, 0.2); f.g.kristall(0.1, 0.3, '#5affc0', 0.27, 1.44, 0.22); return { ...f, gross: 1.04 };
  },
  haeuptling() {
    const f = mensch({ haut: '#4f7a3a', kleid: '#7e2f2b', hose: '#3a2a20', breit: 1.6 });
    hauer(f.r, 0.85, 0.2); augen(f.g, '#ff5a3a'); f.r.kasten(0.6, 0.75, 0.06, '#a32c28', 0, 0.5, -0.32, 0.2);
    for (let i = 0; i < 5; i++) f.r.spitze(0.04, 0.2, GOLD, Math.sin(i * 1.257) * 0.16, 1.14, Math.cos(i * 1.257) * 0.16); f.r.rohr(0.19, 0.19, 0.08, GOLD, 0, 1.05, 0);
    for (const x of [-0.38, 0.38]) f.r.stein(0.17, EISEN, [x, 0.84, 0]).spitze(0.06, 0.24, '#e8dfc8', x, 1.02, 0);
    f.a.rohr(0.04, 0.04, 1.1, HOLZ, 0, -0.26, 0.3, 1.2).kasten(0.06, 0.55, 0.32, '#cfd6e6', 0, -0.1, 0.75, 1.2); return { ...f, gross: 1.6 };
  },
  golem() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), S = '#7b7f86', D = '#585c66';
    r.stein(0.42, S, [0, 0.72, 0], [1.15, 0.95, 0.85]).stein(0.2, D, [0, 1.16, 0.08]).stein(0.2, D, [0.46, 0.95, 0]).stein(0.2, D, [-0.46, 0.95, 0]).stein(0.17, S, [-0.52, 0.6, 0.05]).stein(0.2, D, [-0.54, 0.34, 0.08]);
    r.kugel(0.13, '#57753f', [0.2, 1.06, -0.16], [1.6, 0.6, 1]);
    b.stein(0.16, D, [0, -0.1, 0], [1, 1.3, 1]).kasten(0.26, 0.12, 0.32, S, 0, -0.3, 0.04); a.stein(0.17, S, [0, -0.2, 0.02]).stein(0.24, D, [0, -0.48, 0.05]);
    augen(g, '#5ae0ff', 1.18, 0.07, 0.25, 0.04); g.kasten(0.05, 0.34, 0.04, '#5ae0ff', 0, 0.72, 0.37).kasten(0.05, 0.2, 0.04, '#5ae0ff', 0.08, 0.8, 0.36, 0, 0, 0.8).kasten(0.05, 0.2, 0.04, '#5ae0ff', -0.08, 0.8, 0.36, 0, 0, -0.8);
    return { r, b, a, g, beinX: 0.2, beinY: 0.36, arm: [0.52, 0.85, 0.04], gross: 1.75 };
  },
  koenigin() {
    const f = mensch({ haut: '#a08cc8', kleid: '#2a1840', hose: '#2a1840', breit: 0.9 });
    ohren(f.r, '#a08cc8', 0.32, 0.98); augen(f.g, '#ff4ae0'); f.r.eckig(0.18, 0.46, 0.55, 9, '#4a1f73', 0, 0.3, 0).kugel(0.21, '#f5f2ff', [0, 0.99, -0.06]).kasten(0.34, 0.7, 0.06, '#f5f2ff', 0, 0.66, -0.2, 0.15);
    for (const x of [-1, 1]) f.r.spitze(0.05, 0.46, '#1a0f28', x * 0.16, 1.27, 0, 0, 0, -x * 0.4).spitze(0.16, 0.6, '#6a2ca3', x * 0.4, 0.95, -0.15, 0, 0, -x * 0.7);
    f.g.kristall(0.06, 0.18, '#ff4ae0', 0, 1.18, 0.15).kugel(0.11, '#d64bff', [0.27, 1.5, 0.2]); f.a.rohr(0.025, 0.025, 1.4, '#1a0f28', 0, 0.02, 0.2); return { ...f, gross: 1.6 };
  },
  drachenork() {
    const f = mensch({ haut: '#6b3a34', kleid: '#2e2a33', hose: '#241f28', breit: 1.8 });
    hauer(f.r, 0.85, 0.2); augen(f.g, '#ffb03a', 0.95, 0.08, 0.21, 0.045); f.r.kasten(0.34, 0.16, 0.5, '#e8dfc8', 0, 1.13, 0.12, 0.2).kasten(0.26, 0.1, 0.2, '#d3c7a8', 0, 1.08, 0.42, 0.2);
    for (const x of [-1, 1]) { f.r.spitze(0.07, 0.55, '#c9bd9c', x * 0.2, 1.32, -0.15, -0.7, 0, -x * 0.35).kasten(0.95, 0.62, 0.04, '#7a221c', x * 0.72, 0.95, -0.35, 0, x * 0.45, x * 0.35).rohr(0.03, 0.04, 1.1, '#3b1512', x * 0.7, 1.28, -0.3, 0, x * 0.45, x * -1.25).stein(0.2, '#454a58', [x * 0.45, 0.86, 0]).spitze(0.07, 0.3, '#c9bd9c', x * 0.5, 1.08, 0, 0, 0, -x * 0.4); }
    f.g.kasten(0.05, 0.24, 0.05, '#ff7a2a', 0.06, 0.68, 0.42, 0, 0, -0.6).kasten(0.05, 0.24, 0.05, '#ff7a2a', 0.06, 0.52, 0.42, 0, 0, 0.6).kasten(0.05, 0.3, 0.05, '#ff7a2a', -0.08, 0.6, 0.42).kugel(0.045, '#ffd23a', [0.12, 1.17, 0.36]).kugel(0.045, '#ffd23a', [-0.12, 1.17, 0.36]);
    f.a.kasten(0.09, 1.2, 0.2, '#50566a', 0, -0.1, 0.65, 1.2).kasten(0.3, 0.07, 0.12, GOLD, 0, -0.28, 0.16, 1.2); return { ...f, gross: 2 };
  },
  wildsau() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), F = '#6e4a34', D = '#4a3022';
    r.kugel(0.34, F, [0, 0.48, -0.06], [0.95, 0.9, 1.4]).kugel(0.24, F, [0, 0.52, 0.34]).kasten(0.2, 0.16, 0.22, '#8a6048', 0, 0.45, 0.56).kugel(0.04, D, [0.05, 0.47, 0.68]).kugel(0.04, D, [-0.05, 0.47, 0.68]);
    for (let i = 0; i < 7; i++) r.spitze(0.05, 0.22, D, 0, 0.82 - Math.abs(i - 3) * 0.02, -0.42 + i * 0.12, -0.3);
    for (const x of [-1, 1]) r.spitze(0.035, 0.2, '#f3ead0', x * 0.11, 0.46, 0.62, 0.7, 0, -x * 0.5).spitze(0.07, 0.16, D, x * 0.16, 0.74, 0.3, 0, 0, -x * 0.5);
    r.rohr(0.02, 0.02, 0.22, D, 0, 0.62, -0.56, -0.8); augen(g, '#ff6a3a', 0.6, 0.11, 0.52, 0.03);
    for (const z of [-0.3, 0.26]) b.rohr(0.07, 0.05, 0.32, D, 0, -0.14, z).kasten(0.09, 0.06, 0.11, '#2a1c14', 0, -0.3, z + 0.01);
    return { r, b, a, g, beinX: 0.2, beinY: 0.33, arm: [0, 0, 0], schwung: 0.35, gross: 1.15 };
  },
  eiswolf() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), F = '#dcecf8', D = '#8fb4d0';
    r.kugel(0.23, F, [0, 0.5, 0.12], [1, 1.05, 1.3]).kugel(0.19, D, [0, 0.47, -0.26], [0.95, 0.95, 1.4]).rohr(0.1, 0.15, 0.3, F, 0, 0.66, 0.36, 0.8).kugel(0.16, F, [0, 0.78, 0.48]).spitze(0.09, 0.3, F, 0, 0.74, 0.68, Math.PI / 2).kugel(0.035, '#2a3444', [0, 0.75, 0.84]);
    for (const x of [-1, 1]) r.spitze(0.06, 0.2, D, x * 0.1, 0.97, 0.44, -0.2, 0, -x * 0.25);
    r.spitze(0.11, 0.55, D, 0, 0.62, -0.66, -2.1); for (let i = 0; i < 4; i++) r.kristall(0.05, 0.24, '#a8e8ff', 0, 0.76, 0.2 - i * 0.16, -0.5);
    augen(g, '#5adcff', 0.83, 0.075, 0.6, 0.03);
    for (const z of [-0.34, 0.26]) b.rohr(0.06, 0.038, 0.4, D, 0, -0.18, z, z > 0 ? -0.12 : 0.12).kasten(0.09, 0.05, 0.13, F, 0, -0.38, z + 0.02);
    return { r, b, a, g, beinX: 0.14, beinY: 0.4, arm: [0, 0, 0], schwung: 0.45, gross: 1.05 };
  },
  yeti() {
    const f = mensch({ haut: '#e8f0f8', kleid: '#dce8f4', hose: '#c4d4e6', breit: 1.9, kopf: 1 });
    f.r.kugel(0.42, '#f0f6fc', [0, 0.66, -0.04], [1.15, 1.05, 0.95]).kugel(0.17, '#7c9cc0', [0, 0.95, 0.14], [1, 0.95, 0.6]); augen(f.g, '#6ad8ff', 0.99, 0.065, 0.25, 0.032); hauer(f.r, 0.89, 0.24);
    for (const x of [-1, 1]) f.r.spitze(0.07, 0.36, '#7a8ca6', x * 0.22, 1.16, 0, 0, 0, -x * 0.8);
    for (let i = 0; i < 9; i++) f.r.spitze(0.07, 0.24, '#ffffff', Math.sin(i * 2.4) * 0.4, 0.55 + (i % 3) * 0.16, Math.cos(i * 2.4) * 0.3, 2.6, 0, 0);
    f.a.kugel(0.2, '#f0f6fc', [0, -0.36, 0.1], [1, 1.2, 1]); return { ...f, gross: 1.5 };
  },
  frostriesin() {
    const f = mensch({ haut: '#a8d4f0', kleid: '#2f5a8a', hose: '#24466e', breit: 1.3 });
    f.r.eckig(0.24, 0.5, 0.56, 10, '#3a6ea4', 0, 0.3, 0).kugel(0.22, '#eefaff', [0, 1, -0.07]).kasten(0.36, 0.72, 0.07, '#eefaff', 0, 0.62, -0.22, 0.14).kasten(0.7, 0.9, 0.04, '#5a9ad0', 0, 0.52, -0.3, 0.2);
    for (let i = 0; i < 7; i++) f.g.kristall(0.045, 0.3 - Math.abs(i - 3) * 0.04, '#9be9ff', (i - 3) * 0.07, 1.24 - Math.abs(i - 3) * 0.02, 0.05);
    for (const x of [-1, 1]) f.r.kristall(0.14, 0.5, '#c8f2ff', x * 0.4, 0.92, 0, 0, 0, -x * 0.5);
    augen(f.g, '#5adcff'); f.a.rohr(0.03, 0.03, 1.5, '#dff6ff', 0, 0.02, 0.22); f.a.kristall(0.14, 0.6, '#a8ecff', 0, 0.92, 0.22); return { ...f, gross: 1.95 };
  },
  glutteufel() {
    const f = mensch({ haut: '#c4382a', kleid: '#7a1f1a', hose: '#4a1410', breit: 0.85, kopf: 1.15 });
    for (const x of [-1, 1]) f.r.spitze(0.04, 0.3, '#2a1410', x * 0.13, 1.17, 0.02, 0, 0, -x * 0.6).kasten(0.4, 0.24, 0.02, '#8a241c', x * 0.3, 0.78, -0.2, 0, x * 0.5, x * 0.5);
    f.r.rohr(0.025, 0.035, 0.5, '#c4382a', 0, 0.4, -0.34, 1.9).spitze(0.06, 0.16, '#2a1410', 0, 0.5, -0.6, -1);
    augen(f.g, '#ffd23a', 0.97, 0.085, 0.2); f.g.kugel(0.07, '#ff7a1a', [0, 0.62, 0.2]); f.a.rohr(0.02, 0.02, 0.7, '#2a1410', 0, -0.2, 0.24, 1.2); f.a.spitze(0.07, 0.2, '#ff8a2a', 0, -0.06, 0.6, 1.2); return { ...f, gross: 0.92 };
  },
  magma() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), S = '#3a2a2c', D = '#241a1e';
    r.stein(0.4, S, [0, 0.68, 0], [1.2, 1, 0.9]).stein(0.22, D, [0.02, 1.12, 0.06]).stein(0.2, D, [0.48, 0.92, 0]).stein(0.2, D, [-0.48, 0.92, 0]).stein(0.16, S, [-0.54, 0.58, 0.05]).stein(0.19, D, [-0.56, 0.34, 0.08]);
    for (let i = 0; i < 6; i++) g.kasten(0.05, 0.2, 0.04, '#ff7a1a', Math.sin(i * 2.1) * 0.2, 0.55 + (i % 3) * 0.16, 0.34, 0, 0, Math.sin(i * 4.7));
    augen(g, '#ffd23a', 1.13, 0.07, 0.24, 0.04); g.kugel(0.09, '#ff9a2a', [0, 1.34, 0]).kugel(0.05, '#ff6a1a', [0.48, 1.08, 0]).kugel(0.05, '#ff6a1a', [-0.48, 1.08, 0]);
    b.stein(0.17, D, [0, -0.1, 0], [1, 1.3, 1]).kasten(0.28, 0.12, 0.32, S, 0, -0.3, 0.04); a.stein(0.17, S, [0, -0.2, 0.02]).stein(0.25, D, [0, -0.48, 0.05]); a.kasten(0.05, 0.3, 0.04, '#ff7a1a', 0, -0.45, 0.28);
    return { r, b, a, g, beinX: 0.2, beinY: 0.36, arm: [0.54, 0.83, 0.04], gross: 1.4 };
  },
  drache() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), F = '#7a2420', D = '#4a1614', K = '#d8c49c';
    r.kugel(0.32, F, [0, 0.6, 0], [1, 0.95, 1.6]).kugel(0.22, '#c8782a', [0, 0.5, 0.1], [0.9, 0.8, 1.5]).rohr(0.13, 0.2, 0.55, F, 0, 0.88, 0.48, 0.75).kugel(0.2, F, [0, 1.1, 0.68], [1, 0.9, 1.2]).kasten(0.22, 0.12, 0.32, F, 0, 1.05, 0.92).kasten(0.18, 0.07, 0.3, D, 0, 0.94, 0.9, 0.25);
    for (const x of [-1, 1]) r.spitze(0.05, 0.42, K, x * 0.12, 1.33, 0.52, -0.8, 0, -x * 0.3).rohr(0.08, 0.05, 0.34, D, x * 0.22, 0.28, 0.25, -0.2).rohr(0.1, 0.06, 0.36, D, x * 0.24, 0.3, -0.25, 0.25).spitze(0.03, 0.1, K, x * 0.22, 0.09, 0.36, 1.9);
    r.spitze(0.22, 0.9, F, 0, 0.55, -0.85, -1.75).spitze(0.1, 0.3, D, 0, 0.42, -1.35, -2.1);
    for (let i = 0; i < 6; i++) r.spitze(0.05, 0.2, K, 0, 0.92 - i * 0.02, 0.2 - i * 0.18, -0.4);
    augen(g, '#ffd23a', 1.16, 0.12, 0.84, 0.04); g.kugel(0.06, '#ff7a1a', [0, 0.99, 1.04]).kasten(0.06, 0.05, 0.5, '#ff9a2a', 0, 0.36, 0.2);
    b.kasten(0.9, 0.05, 0.1, D, 0.45, 0.06, 0.18, 0, 0.12, 0).kasten(0.5, 0.03, 0.55, '#a8341e', 0.3, 0.02, -0.08).kasten(0.34, 0.025, 0.4, '#a8341e', 0.7, 0.04, -0.02, 0, 0.3, 0).spitze(0.04, 0.2, K, 0.93, 0.08, 0.24, 0, 0, -Math.PI / 2);
    return { r, b, a, g, beinX: 0.22, beinY: 0.76, arm: [0, 0, 0], fluegel: true, gross: 2.1 };
  },
  harpyie() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), H = '#d8b08c', F = '#8a5a9a';
    r.eckig(0.12, 0.18, 0.34, 7, F, 0, 0.62, 0).kugel(0.16, H, [0, 0.93, 0.03]).kugel(0.18, '#e8e0f0', [0, 0.98, -0.05]).spitze(0.04, 0.13, '#e8a830', 0, 0.9, 0.2, 1.8).spitze(0.14, 0.45, F, 0, 0.38, -0.14, 2.6);
    for (const x of [-0.08, 0.08]) r.rohr(0.025, 0.02, 0.26, '#e8a830', x, 0.34, 0.02).spitze(0.03, 0.09, '#4a3020', x, 0.2, 0.07, 1.8);
    augen(g, '#ffe84a', 0.96, 0.065, 0.17, 0.03);
    b.kasten(0.6, 0.05, 0.14, F, 0.3, 0, 0.04).kasten(0.42, 0.03, 0.34, '#b88ac8', 0.24, -0.02, -0.12).kasten(0.3, 0.025, 0.24, '#d8b8e0', 0.58, -0.01, -0.08, 0, 0.35, 0);
    return { r, b, a, g, beinX: 0.13, beinY: 0.72, arm: [0, 0, 0], fluegel: true, gross: 1.15 };
  },
  sturmritter() {
    const f = mensch({ haut: '#8a93ac', kleid: '#6a7490', hose: '#404860', breit: 1.4 });
    f.r.rohr(0.18, 0.21, 0.26, '#a8b2cc', 0, 0.98, 0.02).kasten(0.24, 0.05, 0.05, '#181c28', 0, 0.98, 0.21).spitze(0.04, 0.3, GOLD, 0, 1.25, 0).kasten(0.55, 0.68, 0.05, '#3a4a8a', 0, 0.52, -0.3, 0.2);
    for (const x of [-1, 1]) f.r.stein(0.16, '#a8b2cc', [x * 0.36, 0.82, 0]).spitze(0.05, 0.22, GOLD, x * 0.44, 0.98, 0, 0, 0, -x * 0.7);
    f.g.kasten(0.2, 0.035, 0.03, '#ffe93f', 0, 0.985, 0.23).kristall(0.06, 0.18, '#ffe93f', 0, 0.62, 0.3);
    f.a.rohr(0.03, 0.03, 1.3, '#5a6078', 0, -0.05, 0.4, 1.25).spitze(0.09, 0.34, '#dfe6ff', 0, 0.15, 1.05, 1.25).kasten(0.26, 0.05, 0.07, GOLD, 0, 0.09, 0.86, 1.25); return { ...f, gross: 1.3 };
  },
  titan() {
    const f = mensch({ haut: '#7a86b0', kleid: '#2a3260', hose: '#1c2248', breit: 1.75 });
    f.r.kugel(0.24, '#e8ecff', [0, 0.82, 0.1], [1, 1.1, 0.8]).rohr(0.2, 0.2, 0.1, GOLD, 0, 1.08, 0).kasten(0.8, 0.95, 0.05, '#4a58a0', 0, 0.55, -0.36, 0.22);
    for (let i = 0; i < 5; i++) f.g.kristall(0.035, 0.26, '#ffe93f', Math.sin((i - 2) * 0.5) * 0.19, 1.26, Math.cos((i - 2) * 0.5) * 0.1, 0, 0, -(i - 2) * 0.25);
    for (const x of [-1, 1]) { f.r.stein(0.24, '#c8cce8', [x * 0.5, 0.9, 0]).ring(0.24, 0.035, GOLD, x * 0.52, 0.9, 0, 0, Math.PI / 2); f.g.kristall(0.08, 0.4, '#fff27a', x * 0.58, 1.18, 0, 0, 0, -x * 0.4); }
    augen(f.g, '#fff27a', 0.96, 0.08, 0.2, 0.045); f.g.kristall(0.11, 0.3, '#fff27a', 0, 0.6, 0.45);
    f.a.rohr(0.05, 0.05, 1.1, '#8890b8', 0, -0.2, 0.3, 1.2).kasten(0.34, 0.34, 0.5, '#c8cce8', 0, 0, 0.82, 1.2); f.a.kasten(0.36, 0.07, 0.07, '#ffe93f', 0, 0.02, 0.84, 1.2); return { ...f, gross: 2.05 };
  },
  schemen() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), N = '#3a2c66', D = '#241a48';
    r.spitze(0.3, 0.85, N, 0, 0.55, 0, Math.PI).kugel(0.2, D, [0, 0.98, 0]).spitze(0.24, 0.36, N, 0, 1.14, -0.04, -0.25);
    for (let i = 0; i < 6; i++) { const w = i * 1.047; r.spitze(0.08, 0.4, D, Math.cos(w) * 0.18, 0.28, Math.sin(w) * 0.18, Math.PI); }
    augen(g, '#9af0ff', 0.99, 0.07, 0.18, 0.04);
    a.rohr(0.04, 0.02, 0.45, N, 0, -0.14, 0.14, -0.9).spitze(0.03, 0.16, '#9a7ae0', 0, -0.24, 0.36, 2.2);
    return { r, b, a, g, beinX: 0, beinY: 0, arm: [0.24, 0.78, 0.02], gross: 1.15 };
  },
  brut() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), F = '#4a2a5e', D = '#2e1a40';
    r.kugel(0.42, F, [0, 0.55, 0], [1.1, 0.9, 1.15]).kugel(0.2, D, [0, 0.55, 0.42]).kugel(0.2, '#6a3a7a', [0.28, 0.82, -0.12]).kugel(0.16, '#6a3a7a', [-0.25, 0.86, 0.05]).kugel(0.14, '#6a3a7a', [-0.02, 0.9, -0.28]);
    for (const x of [-1, 1]) r.spitze(0.035, 0.2, '#e8dfc8', x * 0.1, 0.45, 0.62, 2.3);
    g.kugel(0.07, '#ff6ae0', [0.28, 0.98, -0.1]).kugel(0.055, '#ff6ae0', [-0.25, 0.99, 0.07]).kugel(0.045, '#ff6ae0', [-0.02, 1.02, -0.26]); augen(g, '#d8ff5a', 0.62, 0.09, 0.6, 0.04).kugel(0.03, '#d8ff5a', [0, 0.72, 0.56]);
    for (const z of [-0.26, 0.05, 0.3]) b.rohr(0.045, 0.02, 0.44, D, 0.1, -0.14, z, 0, 0, 0.6);
    return { r, b, a, g, beinX: 0.3, beinY: 0.34, arm: [0, 0, 0], schwung: 0.3, beinSpiegel: true, gross: 1.25 };
  },
  namenlos() {
    const r = new Bau(), b = new Bau(), a = new Bau(), g = new Bau(), N = '#171026', L = '#3a2660';
    r.spitze(0.55, 1.25, N, 0, 0.62, 0, Math.PI).eckig(0.3, 0.2, 0.34, 8, N, 0, 1.18, 0).kugel(0.22, L, [0, 1.48, 0.02], [0.9, 1.25, 0.9]);
    for (const x of [-1, 1]) r.spitze(0.09, 0.85, L, x * 0.3, 1.85, -0.04, -0.15, 0, -x * 0.55).spitze(0.16, 0.6, N, x * 0.45, 1.42, -0.12, 0, 0, -x * 0.9).spitze(0.07, 0.5, L, x * 0.24, 0.35, 0.2, Math.PI, 0, x * 0.2);
    for (let i = 0; i < 7; i++) { const w = i / 7 * 6.283; g.kristall(0.06, 0.3, '#d88aff', Math.cos(w) * 0.62, 1.9 + Math.sin(w * 2) * 0.1, Math.sin(w) * 0.62); r.spitze(0.09, 0.6, L, Math.cos(w) * 0.34, 0.24, Math.sin(w) * 0.34, Math.PI); }
    g.kugel(0.05, '#ffffff', [0, 1.52, 0.22]).kugel(0.04, '#ff6ae0', [0.1, 1.46, 0.2]).kugel(0.04, '#ff6ae0', [-0.1, 1.46, 0.2]).kugel(0.035, '#ff6ae0', [0.06, 1.62, 0.2]).kugel(0.035, '#ff6ae0', [-0.06, 1.62, 0.2]).kugel(0.13, '#8a3cff', [0, 1.14, 0.28]);
    a.rohr(0.07, 0.04, 0.7, N, 0, -0.24, 0.16, -0.7); for (const x of [-0.08, 0, 0.08]) a.spitze(0.025, 0.26, '#d88aff', x, -0.58, 0.45, 2.3);
    return { r, b, a, g, beinX: 0, beinY: 0, arm: [0.38, 1.24, 0.02], gross: 1.95 };
  },
  krieger() {
    const f = mensch({ haut: '#e2b48c', kleid: '#9aa3b8', hose: '#4a5068', breit: 1.35 });
    f.r.kugel(0.2, '#a04a24', [0, 0.84, 0.08], [1, 0.8, 0.9]).rohr(0.15, 0.21, 0.16, '#c5ccdc', 0, 1.06, 0.02).spitze(0.06, 0.28, '#c23a34', 0, 1.24, 0).kasten(0.5, 0.62, 0.05, '#b03530', 0, 0.52, -0.27, 0.2).kasten(0.42, 0.5, 0.07, '#b03530', -0.34, 0.58, 0.24, 0, -0.5).kugel(0.09, GOLD, [-0.37, 0.58, 0.29]);
    f.a.kasten(0.05, 0.85, 0.12, '#e8eef8', 0, -0.05, 0.45, 1).kasten(0.26, 0.06, 0.08, GOLD, 0, -0.24, 0.14, 1); augen(f.g, '#2a2a34', 0.96, 0.07, 0.19, 0.025); return { ...f, gross: 1.12 };
  },
  waldlaeuferin() {
    const f = mensch({ haut: '#d99f74', kleid: '#3f7a4d', hose: '#5b4630', breit: 0.95 });
    f.r.spitze(0.25, 0.42, '#2f5f3b', 0, 1.1, -0.05, -0.25).kasten(0.42, 0.6, 0.05, '#2f5f3b', 0, 0.55, -0.24, 0.2).kasten(0.12, 0.36, 0.08, '#c4622c', 0.12, 0.8, 0.12).rohr(0.07, 0.07, 0.45, HOLZ, -0.12, 0.75, -0.28, 0, 0, 0.4);
    f.a.dazu(new THREE.TorusGeometry(0.4, 0.028, 5, 12, Math.PI), '#8a5a2c', [0, -0.2, 0.05, 0, -Math.PI / 2, -Math.PI / 2]); f.g.rohr(0.012, 0.012, 0.8, '#d8ffb0', 0.265, 0.56, 0.07); augen(f.g, '#2a2a34', 0.96, 0.07, 0.19, 0.025); return { ...f, gross: 1.08 };
  },
  magierin() {
    const f = mensch({ haut: '#e8c09c', kleid: '#a8382c', hose: '#7a2820', breit: 0.95 });
    f.r.eckig(0.18, 0.38, 0.5, 9, '#a8382c', 0, 0.32, 0).ring(0.36, 0.03, GOLD, 0, 0.1, 0, Math.PI / 2).rohr(0.36, 0.36, 0.03, '#7a2820', 0, 1.06, 0).spitze(0.2, 0.55, '#7a2820', 0, 1.32, -0.03, -0.15).kasten(0.3, 0.4, 0.07, '#2e1c18', 0, 0.82, -0.15);
    f.a.rohr(0.028, 0.028, 1.25, HOLZ, 0, 0.02, 0.18); f.g.kugel(0.12, '#ffa03a', [0.27, 1.46, 0.2]); augen(f.g, '#2a2a34', 0.96, 0.07, 0.19, 0.025); return { ...f, gross: 1.08 };
  },
  hexer() {
    const f = mensch({ haut: '#8d7bb0', kleid: '#2b2540', hose: '#1c182c', breit: 1 });
    ohren(f.r, '#8d7bb0', 0.3); f.r.kugel(0.2, '#d8d4ea', [0, 0.99, -0.05]).eckig(0.2, 0.34, 0.42, 7, '#2b2540', 0, 0.34, 0).kasten(0.6, 0.18, 0.3, '#4f3a80', 0, 0.8, 0).kasten(0.5, 0.65, 0.05, '#4f3a80', 0, 0.5, -0.25, 0.2);
    f.a.kasten(0.05, 0.6, 0.05, '#9a8cc0', 0, -0.2, 0.3, 1.1); f.g.kugel(0.1, '#a8ff5a', [-0.3, 0.48, 0.2]).kristall(0.07, 0.24, '#c46bff', 0.27, 0.8, 0.62); augen(f.g, '#a8ff5a'); return { ...f, gross: 1.1 };
  },
};
const wesenLager = new Map();
export function wesenModell(art) {
  if (!wesenLager.has(art)) {
    const w = wesen[art]();
    wesenLager.set(art, { ...w, r: w.r.fertig(), b: w.b.fertig(), a: w.a.fertig(), g: w.g.fertig() });
  }
  return wesenLager.get(art);
}
/** Einzelne Figur mit eigenen Teilen: für den Helden und die Bildchen. */
export function wesenFigur(art) {
  const m = wesenModell(art), alles = new THREE.Group(), leib = new THREE.Group();
  const teil = (geo, mat, x = 0, y = 0, z = 0) => { if (!geo) return null; const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = mat === MATT; leib.add(o); return o; };
  teil(m.r, MATT); teil(m.g, GLUT);
  const beine = [teil(m.b, MATT, m.beinX, m.beinY), teil(m.b, MATT, -m.beinX, m.beinY)], arm = teil(m.a, MATT, ...m.arm);
  alles.add(leib); alles.scale.setScalar(m.gross);
  alles.userData = { leib, beine, arm, m };
  return alles;
}

// ---------- Heldenfigur: wächst mit jedem Rang ----------
const WEGFARBE = { berserker: ['#a8201c', '#ff6a3a'], waechter: ['#2f5a9a', '#7ad8ff'], scharf: ['#20585a', '#8affe0'], wild: ['#3a6a24', '#b8ff5a'], pyro: ['#c4461a', '#ffb03a'], kryo: ['#2a5a9a', '#a8ecff'], seuche: ['#3f6a1c', '#9cff4a'], sturmruf: ['#4a2a9a', '#e0c8ff'] };
export function heldFigur(klasse, rang = 1, weg = null) {
  const f = wesenFigur(klasse), { leib } = f.userData;
  const [tuch, licht] = WEGFARBE[weg] || ['#7a6a4a', '#ffd86a'];
  const b = new Bau(), g = new Bau(), krone = new Bau();
  if (rang >= 2) for (const x of [-1, 1]) b.stein(0.13, '#c5ccdc', [x * 0.31, 0.83, 0], [1.1, 0.8, 1.1]).kugel(0.035, GOLD, [x * 0.37, 0.9, 0.04]);
  if (rang >= 3) {
    b.kasten(0.6, 0.72, 0.035, tuch, 0, 0.47, -0.33, 0.24).kasten(0.64, 0.06, 0.06, GOLD, 0, 0.82, -0.25).kasten(0.16, 0.13, 0.04, GOLD, 0, 0.66, 0.26);
    g.kristall(0.045, 0.13, licht, 0, 0.66, 0.29);
    for (const x of [-1, 1]) b.spitze(0.055, 0.24, GOLD, x * 0.4, 0.98, 0, 0, 0, -x * 0.6);
  }
  if (rang >= 4) {
    for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283; b.spitze(0.035, 0.17, GOLD, Math.cos(w) * 0.19, 1.17, Math.sin(w) * 0.19); g.kugel(0.022, licht, [Math.cos(w) * 0.19, 1.27, Math.sin(w) * 0.19]); }
    b.ring(0.19, 0.03, GOLD, 0, 1.08, 0, Math.PI / 2);
    for (const x of [-1, 1]) b.kasten(0.18, 0.8, 0.03, tuch, x * 0.34, 0.45, -0.34, 0.2, 0, x * 0.22);
  }
  if (rang >= 5) {
    for (const x of [-1, 1]) for (let i = 0; i < 4; i++) g.kristall(0.05, 0.55 - i * 0.08, licht, x * (0.35 + i * 0.17), 1.1 - i * 0.07, -0.34, 0, 0, -x * (0.5 + i * 0.3));
    for (let i = 0; i < 3; i++) { const w = i / 3 * 6.283; krone.kristall(0.09, 0.3, licht, Math.cos(w) * 0.75, 0, Math.sin(w) * 0.75); }
  }
  const teil = (bau, mat, wo) => { const geo = bau.fertig(); if (!geo) return null; const o = new THREE.Mesh(geo, mat); o.castShadow = mat === MATT; wo.add(o); return o; };
  teil(b, MATT, leib); teil(g, GLUT, leib);
  f.userData.krone = teil(krone, GLUT, f); if (f.userData.krone) f.userData.krone.position.y = 0.85;
  f.userData.licht = licht;
  f.scale.setScalar(f.userData.m.gross * (1 + (rang - 1) * 0.09));
  return f;
}

// ---------- Runen: jede Turmlinie hat ihr eigenes Zeichen (Striche in einem Feld von 0 bis 1) ----------
export const RUNEN = {
  bogen: [[0.5, 0, 0.5, 1], [0.5, 0, 0.18, 0.34], [0.5, 0, 0.82, 0.34]],
  feuer: [[0.72, 0, 0.28, 0.5], [0.28, 0.5, 0.72, 1]],
  frost: [[0.22, 0, 0.22, 1], [0.78, 0, 0.78, 1], [0.22, 0.36, 0.78, 0.64]],
  blitz: [[0.28, 0, 0.28, 0.6], [0.28, 0.6, 0.72, 0.4], [0.72, 0.4, 0.72, 1]],
  chaos: [[0.3, 0, 0.3, 1], [0.3, 0.24, 0.74, 0.5], [0.74, 0.5, 0.3, 0.76]],
  leer: [[0.5, 0, 0.9, 0.5], [0.9, 0.5, 0.5, 1], [0.5, 1, 0.1, 0.5], [0.1, 0.5, 0.5, 0]],
};
export function maleRune(c, name, x, y, g, farbe, dick) {
  c.save(); c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = 'round'; c.beginPath();
  for (const [a, b, d, e] of RUNEN[name]) { c.moveTo(x + a * g, y + b * g); c.lineTo(x + d * g, y + e * g); }
  c.stroke(); c.restore();
}
export const farbeVon = (art) => ARTEN[art].farbe;
