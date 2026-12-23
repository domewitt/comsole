// Die Landschaft: Hochmoor in der Dämmerung, der alte Steinweg unten in der Schlucht, das Portal der Horde und die Festung. Dazu die Kamera.
import * as THREE from '../three.module.min.js';
import { WEG, PLAETZE } from './daten.js';
import { punktAufWeg, WEGLAENGE } from './sim.js';
import { Bau, MATT, GLUT, RUNEN } from './figuren.js';

let saat = 4242;
const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);
const wegPunkte = [];
for (let s = -1.5; s < WEGLAENGE + 0.6; s += 0.3) { const p = punktAufWeg(Math.max(0, s)); wegPunkte.push(s < 0 ? { x: p.x + s, z: p.z } : p); }
export const wegAbstand = (x, z) => { let d = 99; for (const p of wegPunkte) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; };
const platzAbstand = (x, z) => { let d = 99; for (const [a, b] of PLAETZE) d = Math.min(d, Math.hypot(a - x, b - z)); return d; };
export const FEST = { x: WEG[WEG.length - 1][0], z: WEG[WEG.length - 1][1] + 1.2 };
export const PORTAL = { x: WEG[0][0] - 0.3, z: WEG[0][1] };

export const TAL = -2; // so tief liegt der Weg unter den Felsen, auf denen die Türme stehen
const GR = { b: 72, t: 52 }; // Größe des Bodens
/** Der Boden ist ein gemaltes Bild von oben, Weg und Gras gehen darin weich ineinander über. */
function bodenBild() {
  const px = 28, c = document.createElement('canvas');
  c.width = GR.b * px; c.height = GR.t * px;
  const k = c.getContext('2d'), X = (x) => (x + GR.b / 2) * px, Z = (z) => (z + GR.t / 2) * px;
  k.fillStyle = '#4d6b45'; k.fillRect(0, 0, c.width, c.height);
  const flecken = ['#59794a', '#445f43', '#66824b', '#3d5a47', '#75804a', '#4a6e52'];
  for (let i = 0; i < 1700; i++) {
    const r = 12 + zufall() * 70, x = zufall() * c.width, y = zufall() * c.height, g = k.createRadialGradient(x, y, 0, x, y, r), f = flecken[Math.floor(zufall() * 6)];
    g.addColorStop(0, f + '66'); g.addColorStop(1, f + '00'); k.fillStyle = g; k.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const linie = (breite, farbe) => {
    k.strokeStyle = farbe; k.lineWidth = breite * px; k.lineJoin = 'round'; k.lineCap = 'round'; k.beginPath();
    k.moveTo(X(WEG[0][0] - 1.5), Z(WEG[0][1])); for (const p of wegPunkte) k.lineTo(X(p.x), Z(p.z)); k.stroke();
  };
  linie(4.7, '#3a4a3355'); linie(4.1, '#6a6656'); linie(3.4, '#5b5750'); linie(2.5, '#5f5340'); linie(1.9, '#7d6d50');
  for (const p of wegPunkte) for (let i = 0; i < 12; i++) {
    const x = p.x + (zufall() - 0.5) * 2, z = p.z + (zufall() - 0.5) * 2;
    k.fillStyle = ['#8c7b5b77', '#5c503a77', '#6f7a4a77'][Math.floor(zufall() * 3)]; k.beginPath(); k.arc(X(x), Z(z), 1 + zufall() * 3.4, 0, 7); k.fill();
  }
  for (const [x, z] of PLAETZE) { const g = k.createRadialGradient(X(x), Z(z), 8, X(x), Z(z), 1.15 * px); g.addColorStop(0, '#5f5a48ee'); g.addColorStop(0.7, '#57583fcc'); g.addColorStop(1, '#57583f00'); k.fillStyle = g; k.beginPath(); k.arc(X(x), Z(z), 1.2 * px, 0, 7); k.fill(); }
  for (let i = 0; i < 7000; i++) { const x = zufall() * c.width, y = zufall() * c.height; k.strokeStyle = zufall() > 0.5 ? '#8fa65a55' : '#2f473a66'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(x, y); k.lineTo(x + zufall() * 4 - 2, y - 3 - zufall() * 5); k.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const glatt = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function hoeheGenau(x, z) {
  const aussen = Math.max(0, Math.abs(x) - 22.5, Math.abs(z) - 11.5);
  const berg = aussen <= 0 ? 0 : Math.min(5, aussen * aussen * 0.045) * (0.7 + 0.3 * Math.sin(x * 0.7) * Math.cos(z * 0.6));
  const d = Math.min(wegAbstand(x, z), Math.hypot(x - FEST.x, z - FEST.z + 0.4) - 1.6);
  return berg + TAL * (1 - glatt(1.15, 1.85, d));
}
// Einmal vorgerechnet, danach wird nur noch nachgesehen
const RN = 5, rb = GR.b * RN + 1, rt = GR.t * RN + 1, raster = new Float32Array(rb * rt);
for (let j = 0; j < rt; j++) for (let i = 0; i < rb; i++) raster[j * rb + i] = hoeheGenau(i / RN - GR.b / 2, j / RN - GR.t / 2);
/** Höhe des Bodens: 0 auf den Felsen, TAL auf dem Weg. */
export function hoehe(x, z) {
  const u = Math.max(0, Math.min(rb - 1.01, (x + GR.b / 2) * RN)), v = Math.max(0, Math.min(rt - 1.01, (z + GR.t / 2) * RN)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * rb + i;
  return (raster[k] * (1 - a) + raster[k + 1] * a) * (1 - b) + (raster[k + rb] * (1 - a) + raster[k + rb + 1] * a) * b;
}

function streue(szene, geo, orte, schatten = true, mat = MATT) {
  const o = new THREE.InstancedMesh(geo, mat, orte.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), auf = new THREE.Vector3(0, 1, 0), f = new THREE.Color();
  orte.forEach((p, i) => {
    q.setFromAxisAngle(auf, p.d ?? zufall() * 6.283);
    o.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, p.y ?? hoehe(p.x, p.z), p.z), q, new THREE.Vector3(p.g, p.g * (p.h || 1), p.g)));
    const h = 0.82 + zufall() * 0.34; o.setColorAt(i, f.setRGB(h, h, h * (0.94 + zufall() * 0.12)));
  });
  o.castShadow = schatten; o.receiveShadow = true; szene.add(o);
  return o;
}

export function baueWelt(szene) {
  szene.background = new THREE.Color('#26334a');
  szene.fog = new THREE.Fog('#2c3b52', 52, 100);
  szene.add(new THREE.HemisphereLight('#a9c4ee', '#5b5138', 1.55));
  const sonne = new THREE.DirectionalLight('#ffd6a0', 2.7);
  sonne.position.set(-11, 21, 9); sonne.castShadow = true;
  const s = sonne.shadow; s.mapSize.set(3072, 3072); s.camera.left = -26; s.camera.right = 26; s.camera.top = 19; s.camera.bottom = -19; s.camera.near = 2; s.camera.far = 62; s.bias = -0.0006; s.normalBias = 0.03;
  szene.add(sonne);

  const bg = new THREE.PlaneGeometry(GR.b, GR.t, GR.b * 3, GR.t * 3); bg.rotateX(-Math.PI / 2);
  const p = bg.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, hoehe(p.getX(i), p.getZ(i)));
  bg.computeVertexNormals();
  const boden = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ map: bodenBild() })); boden.receiveShadow = true; szene.add(boden);

  // Trittplatten auf dem Weg
  const platte = new Bau().dazu(new THREE.CylinderGeometry(0.3, 0.33, 0.09, 6), '#a39a86', [0, 0.02, 0], [1.15, 1, 0.85]).fertig(), platten = [];
  for (const w of wegPunkte) for (let i = -1; i <= 1; i++) if (zufall() < 0.42) platten.push({ x: w.x + i * 0.46 * Math.abs(w.dz || 0) + (zufall() - 0.5) * 0.2, z: w.z + i * 0.46 * Math.abs(w.dx ?? 1) + (zufall() - 0.5) * 0.2, g: 0.6 + zufall() * 0.45, y: TAL });
  streue(szene, platte, platten, false);

  // Felswände der Schlucht
  const wand = new Bau().stein(0.5, '#86806f', [0, 0, 0], [1, 1.75, 0.8]).stein(0.34, '#6f6a60', [0.4, -0.45, 0.12], [1, 1.3, 0.9]).stein(0.26, '#958d78', [-0.36, 0.42, 0.05]).fertig(), waende = [];
  for (let i = 1; i < wegPunkte.length - 1; i++) for (const r of [-1, 1]) {
    const a = wegPunkte[i - 1], b = wegPunkte[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, d = 1.55 + zufall() * 0.22, x = wegPunkte[i].x - (b.z - a.z) / l * r * d, z = wegPunkte[i].z + (b.x - a.x) / l * r * d;
    if ((i + r) % 2 === 0 && wegAbstand(x, z) > 1.45 && Math.hypot(x - FEST.x, z - FEST.z) > 3.2 && Math.hypot(x - PORTAL.x, z - PORTAL.z) > 1.6) waende.push({ x, z, y: -0.98 - zufall() * 0.25, g: 0.8 + zufall() * 0.35, d: Math.atan2(b.x - a.x, b.z - a.z) + 1.571 + (zufall() - 0.5) * 0.7 });
  }
  streue(szene, wand, waende);

  // Bewuchs: dicht am Rand, licht im Feld
  const tanne = new Bau().rohr(0.1, 0.15, 0.5, '#5a4230', 0, 0.25, 0).spitze(0.85, 1.2, '#2f5a4a', 0, 0.95, 0).spitze(0.66, 1.05, '#376a52', 0, 1.55, 0).spitze(0.44, 0.9, '#46795a', 0, 2.15, 0).fertig();
  const laub = new Bau().rohr(0.08, 0.14, 0.9, '#5a4230', 0, 0.45, 0).stein(0.6, '#b8783a', [0, 1.25, 0]).stein(0.42, '#d19545', [0.35, 1.5, 0.12]).stein(0.4, '#a5632f', [-0.33, 1.12, -0.1]).fertig();
  const fels = new Bau().stein(0.5, '#7d818c', [0, 0.18, 0], [1.2, 0.8, 1]).stein(0.28, '#6a6e7a', [0.5, 0.08, 0.2]).kugel(0.2, '#5c7a4c', [-0.1, 0.5, 0], [1.7, 0.4, 1.4]).fertig();
  const gras = new Bau().spitze(0.05, 0.36, '#7d9a4e', 0, 0.16, 0, 0.1).spitze(0.05, 0.3, '#6a8a48', 0.09, 0.13, 0.03, 0, 0, -0.35).spitze(0.05, 0.28, '#93a855', -0.08, 0.12, 0.02, 0, 0, 0.4).fertig();
  const heide = new Bau().spitze(0.05, 0.26, '#5f7a48', 0, 0.12, 0).kugel(0.07, '#b56bb0', [0, 0.27, 0]).kugel(0.055, '#c98ac8', [0.1, 0.2, 0.03]).kugel(0.055, '#a3589e', [-0.09, 0.19, 0.04]).fertig();
  const orte = (n, bx, bz, gut, g0, g1) => { const l = []; for (let i = 0; i < n * 14 && l.length < n; i++) { const x = (zufall() - 0.5) * bx, z = (zufall() - 0.5) * bz; if (gut(x, z)) l.push({ x, z, g: g0 + zufall() * (g1 - g0) }); } return l; };
  const frei = (x, z, w, pl) => wegAbstand(x, z) > w && platzAbstand(x, z) > pl && Math.hypot(x - FEST.x, z - FEST.z) > 5 && Math.hypot(x - PORTAL.x, z - PORTAL.z) > 2.6;
  const aussen = (x, z) => Math.abs(x) > 22 || Math.abs(z) > 10.8;
  streue(szene, tanne, orte(330, 70, 50, (x, z) => aussen(x, z) && frei(x, z, 2, 2), 0.9, 1.9));
  streue(szene, laub, orte(70, 58, 38, (x, z) => aussen(x, z) && frei(x, z, 2, 2), 0.9, 1.6));
  streue(szene, tanne, orte(26, 42, 21, (x, z) => frei(x, z, 2.5, 1.7), 0.5, 0.75));
  streue(szene, fels, orte(60, 48, 26, (x, z) => frei(x, z, 2.2, 1.45), 0.3, 0.85));
  streue(szene, gras, orte(800, 50, 26, (x, z) => frei(x, z, 2.05, 0.95), 0.7, 1.3), false);
  streue(szene, heide, orte(330, 46, 24, (x, z) => frei(x, z, 2.05, 1) && Math.sin(x * 0.9) * Math.cos(z * 0.8) > 0.05, 0.8, 1.5), false);

  // Portal der Horde
  const po = new Bau(), pg = new Bau();
  for (let i = 0; i < 9; i++) { const a = -0.35 + i / 8 * 3.84; po.stein(0.42, i % 2 ? '#4c4560' : '#3a3450', [0, 1.35 + Math.sin(a) * 1.45, Math.cos(a) * 1.45]); }
  for (const z of [-1.6, 1.6]) po.spitze(0.2, 1.2, '#2c2640', 0, 0.6, z * 1.2, 0, 0, 0.1).stein(0.5, '#3a3450', [0, 0.15, z]);
  for (const a of [0.3, 1.57, 2.84]) pg.kasten(0.08, 0.3, 0.1, '#c46bff', 0.38, 1.35 + Math.sin(a) * 1.45, Math.cos(a) * 1.45);
  const portal = new THREE.Group();
  for (const [g, m] of [[po.fertig(), MATT], [pg.fertig(), GLUT]]) { const o = new THREE.Mesh(g, m); o.castShadow = m === MATT; portal.add(o); }
  const strudel = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } }, side: THREE.DoubleSide, transparent: true,
    vertexShader: 'varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 u; uniform float t; void main(){ float r=length(u), a=atan(u.y,u.x); float w=sin(a*3.+r*9.-t*3.)*.5+.5; float v=sin(a*5.-r*14.+t*2.)*.5+.5; vec3 c=mix(vec3(.05,.01,.13),vec3(.5,.16,1.),w*r); c+=vec3(.75,.4,1.)*pow(v,5.)*r; gl_FragColor=vec4(c,smoothstep(1.,.86,r)); }',
  }));
  strudel.rotation.y = Math.PI / 2; strudel.position.y = 1.4; portal.add(strudel); portal.position.set(PORTAL.x, TAL, PORTAL.z); szene.add(portal);

  // Festung: Tor mit zwei Türmen, dahinter der Runenstein, den es zu schützen gilt
  const f = new Bau(), fg = new Bau(), S = '#a8a294', D = '#7f7a70', DACH = '#3c5f86';
  for (const x of [-1.35, 1.35]) {
    f.eckig(0.62, 0.72, 2.3, 8, S, x, 1.15, 0).eckig(0.76, 0.66, 0.28, 8, D, x, 2.35, 0).spitze(0.82, 1.15, DACH, x, 3.05, 0).rohr(0.02, 0.02, 0.6, D, x, 3.85, 0).kasten(0.42, 0.24, 0.02, '#d9a83c', x + 0.22, 4, 0);
    fg.kasten(0.16, 0.3, 0.06, '#ffd27a', x, 1.5, -0.66);
  }
  f.kasten(1.7, 0.55, 0.6, S, 0, 2.05, 0).kasten(1.9, 0.14, 0.74, D, 0, 2.38, 0); for (const x of [-0.6, -0.2, 0.2, 0.6]) f.kasten(0.24, 0.2, 0.7, S, x, 2.54, 0);
  for (const s of [-1, 1]) { f.kasten(2.6, 1.35, 0.45, S, s * 3.1, 0.67, 0.35, 0, s * 0.18).kasten(2.7, 0.12, 0.6, D, s * 3.1, 1.4, 0.35, 0, s * 0.18); for (let i = 0; i < 4; i++) f.kasten(0.32, 0.24, 0.5, S, s * (2.1 + i * 0.66), 1.55, 0.35 - (i - 1.5) * 0.12, 0, s * 0.18); }
  f.eckig(0.9, 1.1, 0.4, 8, D, 0, 0.2, 2); fg.kristall(0.42, 1.9, '#6ff0dc', 0, 1.5, 2);
  const fest = new THREE.Group();
  for (const [g, m] of [[f.fertig(), MATT], [fg.fertig(), GLUT]]) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = m === MATT; fest.add(o); }
  fest.scale.setScalar(1.15); fest.position.set(FEST.x, TAL, FEST.z); szene.add(fest);

  // Runenkreise auf den Bauplätzen: Steinring und ein leuchtendes Zeichen darin
  const steinring = new Bau(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; steinring.stein(0.13, i % 3 ? '#8d8f98' : '#74777f', [Math.cos(a) * 0.82, 0.05, Math.sin(a) * 0.82], [1.2, 0.9, 1]); }
  streue(szene, steinring.fertig(), PLAETZE.map(([x, z], i) => ({ x, z, g: 1, y: 0, d: i })), true);
  const raute = new Bau();
  for (const [x1, y1, x2, y2] of RUNEN.leer) { const dx = x2 - x1, dy = y2 - y1; raute.kasten(Math.hypot(dx, dy) * 0.72 + 0.05, 0.02, 0.085, '#ffffff', ((x1 + x2) / 2 - 0.5) * 0.72, 0, ((y1 + y2) / 2 - 0.5) * 0.72, 0, -Math.atan2(dy, dx)); }
  const rauteGeo = raute.fertig();
  const zeichen = PLAETZE.map(([x, z]) => { const o = new THREE.Mesh(rauteGeo, new THREE.MeshBasicMaterial({ color: '#6ff0dc', transparent: true })); o.position.set(x, 0.06, z); szene.add(o); return o; });

  return { sonne, strudel, zeichen, boden };
}

// ---------- Kamera ----------
// Quer schaut sie von Süden, hochkant von Osten: So passt das lange Feld auch auf ein Handy im Hochformat.
// Die Karte ist größer als das Bild: schieben, zoomen, oder die Kamera folgt dem Helden.
export class Blick {
  constructor() { this.kamera = new THREE.PerspectiveCamera(30, 1, 1, 190); this.mitte = new THREE.Vector3(); this.ganz = new THREE.Vector3(); this.weite = 40; this.weit = 60; this.zoom = 0.62; this.hoch = false; this.wackel = 0; }
  /** Rechnet aus, wie weit weg das ganze Feld in das freie Rechteck passt (rand in Pixeln). */
  passe(b, h, rand) {
    const k = this.kamera, v = new THREE.Vector3(), merk = this.mitte.clone();
    this.hoch = h > b * 1.05; k.aspect = b / h; k.updateProjectionMatrix();
    const l = rand.links / b * 2 - 1, r = 1 - rand.rechts / b * 2, u = rand.unten / h * 2 - 1, o = 1 - rand.oben / h * 2, punkte = [];
    for (const x of [-21.5, 22.5]) for (const z of [-10, 10]) punkte.push([x, 0, z]);
    this.mitte.set(0, 0, 0); this.weite = 60;
    for (let i = 0; i < 30; i++) {
      this.stelle();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of punkte) { v.set(...p).project(k); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      this.weite *= 1 + (Math.max((x1 - x0) / (r - l), (y1 - y0) / (o - u)) - 1) * 0.8;
      const halb = Math.tan(15 * Math.PI / 180) * this.weite, dx = ((x0 + x1) / 2 - (l + r) / 2) * halb * k.aspect, dy = ((y0 + y1) / 2 - (u + o) / 2) * halb / Math.sin(this.neigung);
      if (this.hoch) { this.mitte.z -= dx * 0.8; this.mitte.x -= dy * 0.8; } else { this.mitte.x += dx * 0.8; this.mitte.z -= dy * 0.8; }
    }
    this.weit = this.weite; this.ganz.copy(this.mitte); this.mitte.copy(merk); this.kleinste = Math.min(0.75, 19 / this.weit); this.zoome(1);
  }
  get neigung() { return this.hoch ? 1.02 : 0.9; }
  zoome(f) { this.zoom = Math.max(this.kleinste || 0.3, Math.min(1, this.zoom * f)); this.weite = this.weit * this.zoom; this.schiebe(0, 0); }
  /** Verschiebt die Mitte (in Schritten auf der Karte) und hält sie auf dem Feld. */
  schiebe(dx, dz) {
    const s = Math.min(1, (1 - this.zoom) * 1.7), m = this.mitte, g = this.ganz;
    m.x = Math.max(g.x - 20 * s, Math.min(g.x + 20 * s, m.x + dx)); m.z = Math.max(g.z - 10 * s, Math.min(g.z + 10 * s, m.z + dz));
  }
  folge(x, z, f) { this.schiebe((x - this.mitte.x) * f, (z - this.mitte.z) * f); }
  stelle(drift = 0) {
    const n = this.neigung, w = this.weite, k = this.kamera, c = Math.cos(n) * w, s = Math.sin(n) * w, a = (this.hoch ? Math.PI / 2 : 0) + drift;
    const r = this.wackel, zx = r ? (Math.random() - 0.5) * r : 0, zz = r ? (Math.random() - 0.5) * r : 0;
    k.position.set(this.mitte.x + Math.sin(a) * c + zx, s, this.mitte.z + Math.cos(a) * c + zz);
    k.lookAt(this.mitte.x + zx, 0, this.mitte.z + zz); k.updateMatrixWorld();
  }
  /** Stick nach Bildrichtung: rechts im Bild ist rechts. */
  richtung(x, y) { return this.hoch ? { x: y, z: -x } : { x, z: y }; }
}
