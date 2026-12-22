// Teilchen für Staub, Rauch, Funken, Feuer und Explosionen. Alles in zwei Punktwolken (eine leuchtet),
// damit auch Handys mit vielen Teilchen mitkommen.
import * as THREE from 'three';
import * as T from './textur.js';

const VERTEX = `
attribute float groesse;
attribute float alpha;
attribute vec3 farbe;
varying float vAlpha;
varying vec3 vFarbe;
uniform float skala;
void main() {
  vAlpha = alpha; vFarbe = farbe;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = groesse * skala / max(0.5, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const FRAGMENT = `
uniform sampler2D karte;
varying float vAlpha;
varying vec3 vFarbe;
void main() {
  vec4 t = texture2D(karte, gl_PointCoord);
  gl_FragColor = vec4(vFarbe * t.rgb, t.a * vAlpha);
  if (gl_FragColor.a < 0.01) discard;
}`;

class Wolke {
  constructor(max, karte, leuchtet) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.farbe = new Float32Array(max * 3);
    this.alpha = new Float32Array(max); this.groesse = new Float32Array(max);
    this.v = new Float32Array(max * 3); this.leben = new Float32Array(max); this.dauer = new Float32Array(max);
    this.g0 = new Float32Array(max); this.g1 = new Float32Array(max); this.a0 = new Float32Array(max);
    this.schwer = new Float32Array(max); this.bremse = new Float32Array(max);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('farbe', new THREE.BufferAttribute(this.farbe, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('groesse', new THREE.BufferAttribute(this.groesse, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setDrawRange(0, 0);
    this.material = new THREE.ShaderMaterial({
      uniforms: { karte: { value: karte }, skala: { value: 600 } },
      vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false,
      blending: leuchtet ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.punkte = new THREE.Points(geo, this.material);
    this.punkte.frustumCulled = false;
    this.punkte.renderOrder = leuchtet ? 3 : 2;
    this.geo = geo;
  }
  neu(x, y, z, vx, vy, vz, dauer, g0, g1, farbe, a0 = 1, schwer = 0, bremse = 1) {
    if (this.n >= this.max) return;
    const k = this.n++;
    this.pos[k * 3] = x; this.pos[k * 3 + 1] = y; this.pos[k * 3 + 2] = z;
    this.v[k * 3] = vx; this.v[k * 3 + 1] = vy; this.v[k * 3 + 2] = vz;
    this.farbe[k * 3] = farbe.r; this.farbe[k * 3 + 1] = farbe.g; this.farbe[k * 3 + 2] = farbe.b;
    this.leben[k] = 0; this.dauer[k] = dauer; this.g0[k] = g0; this.g1[k] = g1; this.a0[k] = a0;
    this.schwer[k] = schwer; this.bremse[k] = bremse; this.groesse[k] = g0; this.alpha[k] = a0;
  }
  schritt(dt) {
    for (let k = 0; k < this.n; k++) {
      this.leben[k] += dt;
      if (this.leben[k] >= this.dauer[k]) { // mit dem letzten tauschen
        const l = --this.n;
        for (const [a, s] of [[this.pos, 3], [this.v, 3], [this.farbe, 3]]) for (let c = 0; c < s; c++) a[k * s + c] = a[l * s + c];
        for (const a of [this.leben, this.dauer, this.g0, this.g1, this.a0, this.schwer, this.bremse, this.groesse, this.alpha]) a[k] = a[l];
        k--; continue;
      }
      const f = this.leben[k] / this.dauer[k], b = Math.exp(-this.bremse[k] * dt);
      this.v[k * 3] *= b; this.v[k * 3 + 1] = this.v[k * 3 + 1] * b - this.schwer[k] * dt; this.v[k * 3 + 2] *= b;
      this.pos[k * 3] += this.v[k * 3] * dt; this.pos[k * 3 + 1] += this.v[k * 3 + 1] * dt; this.pos[k * 3 + 2] += this.v[k * 3 + 2] * dt;
      this.groesse[k] = this.g0[k] + (this.g1[k] - this.g0[k]) * f;
      this.alpha[k] = this.a0[k] * (1 - f) * Math.min(1, this.leben[k] * 20);
    }
    this.geo.setDrawRange(0, this.n);
    for (const n of ['position', 'farbe', 'alpha', 'groesse']) this.geo.attributes[n].needsUpdate = true;
  }
}

export class Effekte {
  constructor(szene, viel = true) {
    this.rauch = new Wolke(viel ? 1400 : 600, T.rauchWolke(), false);
    this.glut = new Wolke(viel ? 1000 : 400, T.leuchtPunkt(), true);
    szene.add(this.rauch.punkte, this.glut.punkte);
    this.c = new THREE.Color();
    this.ringe = [];
    this.szene = szene;
  }
  leeren() { this.rauch.n = 0; this.glut.n = 0; for (const r of this.ringe) this.szene.remove(r.mesh); this.ringe = []; }
  skala(pixelHoehe, fov) { const s = pixelHoehe / (2 * Math.tan((fov * Math.PI) / 360)); this.rauch.material.uniforms.skala.value = s; this.glut.material.uniforms.skala.value = s; }
  schritt(dt) {
    this.rauch.schritt(dt); this.glut.schritt(dt);
    for (let k = this.ringe.length - 1; k >= 0; k--) {
      const r = this.ringe[k]; r.t += dt;
      const f = r.t / r.dauer;
      r.mesh.scale.setScalar(1 + f * r.weit); r.mesh.material.opacity = (1 - f) * r.kraft;
      if (f >= 1) { this.szene.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose(); this.ringe.splice(k, 1); }
    }
  }
  z(a = 1) { return (Math.random() - 0.5) * 2 * a; }

  staub(x, y, z, farbe, menge = 1) {
    for (let k = 0; k < menge; k++) this.rauch.neu(x + this.z(0.4), y + 0.2, z + this.z(0.4), this.z(1.5), 1 + Math.random() * 1.5, this.z(1.5), 0.7 + Math.random() * 0.5, 0.9, 3.2, this.c.set(farbe), 0.45, -0.5, 1.5);
  }
  qualm(x, y, z, farbe = '#888', a = 0.4) { this.rauch.neu(x, y, z, this.z(0.6), 1.2, this.z(0.6), 0.9, 0.6, 2.4, this.c.set(farbe), a, -0.6, 1); }
  flamme(x, y, z, vx, vz) {
    this.glut.neu(x + this.z(0.1), y, z + this.z(0.1), vx * 0.3 + this.z(1), 0.5, vz * 0.3 + this.z(1), 0.18, 0.9, 0.2, this.c.set(Math.random() < 0.5 ? '#ffb030' : '#ff5a1a'), 1, 0, 4);
    this.glut.neu(x, y, z, vx * 0.2, 0.3, vz * 0.2, 0.12, 0.6, 0.1, this.c.set('#9fe8ff'), 0.9, 0, 4);
  }
  funken(x, y, z, n = 12, farbe = '#ffd36a') {
    for (let k = 0; k < n; k++) this.glut.neu(x, y, z, this.z(9), 3 + Math.random() * 7, this.z(9), 0.3 + Math.random() * 0.3, 0.35, 0.1, this.c.set(farbe), 1, 25, 1);
  }
  knall(x, y, z, gross = 1) {
    for (let k = 0; k < 26 * gross; k++) this.glut.neu(x, y + 0.5, z, this.z(12 * gross), Math.random() * 12 * gross, this.z(12 * gross), 0.35 + Math.random() * 0.35, 2.4 * gross, 0.4, this.c.set(['#fff2a0', '#ffb030', '#ff5a1a'][k % 3]), 1, 12, 2.5);
    for (let k = 0; k < 16 * gross; k++) this.rauch.neu(x + this.z(1), y + 0.5, z + this.z(1), this.z(5), 2 + Math.random() * 4, this.z(5), 1 + Math.random() * 0.8, 2 * gross, 6 * gross, this.c.set('#3d3a38'), 0.6, -1, 1.6);
    this.funken(x, y + 0.5, z, 20);
  }
  blitze(x, y, z) { for (let k = 0; k < 6; k++) this.glut.neu(x + this.z(1), y + 1 + Math.random(), z + this.z(1), this.z(4), this.z(4), this.z(4), 0.15, 0.7, 0.1, this.c.set('#9fe8ff'), 1, 0, 1); }
  // Bunte Bröckchen, die auseinanderfliegen (leicht: Flusen und Federn, die langsam herabschweben)
  splitter(x, y, z, farben, n = 14, leicht = false) {
    for (let k = 0; k < n; k++) this.rauch.neu(x + this.z(0.3), y, z + this.z(0.3), this.z(leicht ? 4 : 7), 2 + Math.random() * (leicht ? 3 : 7), this.z(leicht ? 4 : 7), 0.5 + Math.random() * (leicht ? 1.1 : 0.45), leicht ? 0.9 : 0.75, leicht ? 1.1 : 0.4, this.c.set(farben[k % farben.length]), 1, leicht ? 3 : 20, leicht ? 2 : 0.8);
  }
  // Sternchen, die nach oben kreiseln
  sterne(x, y, z, n = 10) { for (let k = 0; k < n; k++) { const w = (k / n) * Math.PI * 2; this.glut.neu(x, y, z, Math.cos(w) * 6, 2.5 + (k % 2) * 2, Math.sin(w) * 6, 0.55, 0.95, 0.2, this.c.set(k % 2 ? '#ffe04a' : '#ffffff'), 1, 5, 2.5); } }
  // Seifenblasen: steigen langsam auf
  blasen(x, y, z, n = 1) { for (let k = 0; k < n; k++) this.glut.neu(x + this.z(0.6), y + this.z(0.4), z + this.z(0.6), this.z(1.6), 0.8 + Math.random() * 1.8, this.z(1.6), 0.7 + Math.random() * 0.7, 0.35 + Math.random() * 0.4, 0.75, this.c.set(['#bfeaff', '#ffd6f2', '#e8fff4'][k % 3 | 0]), 0.55, -0.8, 1.4); }
  wasser(x, y, z, vx, vy, vz) { this.rauch.neu(x + this.z(0.15), y, z + this.z(0.15), vx + this.z(1), vy + Math.random(), vz + this.z(1), 0.45, 0.5, 0.9, this.c.set(Math.random() < 0.5 ? '#bfe6ff' : '#7cc4f4'), 0.8, 14, 0.6); }
  // Leuchtspur hinter Geschossen
  spur(x, y, z, farbe) { this.glut.neu(x, y, z, this.z(0.4), this.z(0.4), this.z(0.4), 0.32, 0.8, 0.15, this.c.set(farbe), 0.55, 0, 1); }
  // Bildstörung wie bei einer alten Videokassette: versetzte rote und türkise Streifen
  flimmern(x, y, z) { for (let k = 0; k < 4; k++) { const h = Math.random() * 2; for (const [f, v] of [['#ff3a6a', 1], ['#3affe0', -1]]) this.glut.neu(x + v * 0.5 + this.z(1.2), y + h, z + this.z(1.2), v * 7, 0, 0, 0.1, 0.8, 0.5, this.c.set(f), 0.8, 0, 0); } }
  strahl(x, y, z, x2, y2, z2, farbe) { for (let k = 0; k <= 16; k++) { const t = k / 16; this.glut.neu(x + (x2 - x) * t, y + (y2 - y) * t, z + (z2 - z) * t, 0, 0.4, 0, 0.25 + t * 0.2, 0.9, 0.2, this.c.set(farbe), 0.9, 0, 0); } }
  ring(x, y, z, farbe = '#7fe3ff', weit = 30, dauer = 0.8, dick = 0.5, kraft = 0.8) {
    const geo = new THREE.RingGeometry(1.3 - dick, 1.3, 48); geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: kraft, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    mesh.position.set(x, y + 0.6, z);
    this.szene.add(mesh);
    this.ringe.push({ mesh, t: 0, dauer, weit, kraft });
  }
}
