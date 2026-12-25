// Echtes Papier: ein Blatt mit farbiger Vorderseite und weißer Rückseite.
// Jede Fläche wölbt sich ganz leicht, die Kanten dazwischen bleiben scharf.
import * as THREE from '../three.module.min.js';

export const mische = (a, b, t) => a + (b - a) * t;
export const klemme = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sanft = t => t * t * (3 - 2 * t);
export function zufall(saat) { return () => { saat = saat * 16807 % 2147483647; return (saat - 1) / 2147483646; }; }

// Papierfasern: einmal als feine Helligkeit, einmal als Relief
function fasern(relief) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = zufall(relief ? 7 : 77); g.fillStyle = relief ? '#808080' : '#f6f6f6'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) { const v = relief ? 90 + r() * 80 | 0 : 226 + r() * 29 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; const s = 1 + r() * 2.5; g.fillRect(r() * 512, r() * 512, s, s); }
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, a = r() * 7, l = 8 + r() * 26; g.strokeStyle = relief ? (r() < .5 ? '#a5a5a555' : '#60606055') : (r() < .6 ? '#ffffff77' : '#d9d9d955'); g.lineWidth = .5 + r() * .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, x + Math.cos(a + .7) * l, y + Math.sin(a + .7) * l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const FASER = {};   // alle Papiere teilen sich diese zwei Bilder
export const LICHT = { value: new THREE.Vector3(.4, .8, .5) };   // Richtung zur Lampe, im Blickraum
// Zweiseitiges Papier. Gegenlicht schimmert schwach durch
export function papier(vorn, hinten = '#f3efe6') {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', map: FASER.glatt ??= fasern(false), bumpMap: FASER.relief ??= fasern(true), bumpScale: 1.1, roughness: .88, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }); m.farben = { vorn: { value: new THREE.Color(vorn) }, hinten: { value: new THREE.Color(hinten) } };
  m.onBeforeCompile = s => {
    s.uniforms.vorn = m.farben.vorn; s.uniforms.hinten = m.farben.hinten; s.uniforms.lampe = LICHT;
    s.fragmentShader = 'uniform vec3 vorn, hinten, lampe;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= gl_FrontFacing ? vorn : hinten;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { vec3 durch = mix(vorn, hinten, .35) * mix(vorn, vec3(1.), .4); totalEmissiveRadiance += durch * max(0., dot(-normal, normalize(lampe))) * .22; }');
  }; return m;
}

// Sammelt gewölbte Flächen. aussen = Punkt oder Richtung, zu der die farbige Seite zeigt
export class Bogen {
  constructor(saat = 5) { this.p = []; this.n = []; this.u = []; this.i = []; this.k = []; this.r = zufall(saat); }
  // Dreieck a b c, die farbige Seite zeigt in Richtung d
  tri(a, b, c, d, woelb = .016) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c), N = B.clone().sub(A).cross(C.clone().sub(A)); if (N.dot(new THREE.Vector3(...d)) < 0) { [B.x, C.x] = [C.x, B.x]; [B.y, C.y] = [C.y, B.y]; [B.z, C.z] = [C.z, B.z]; N.negate(); }
    const gr = Math.sqrt(N.length()), S = 5, h = gr * woelb * (this.r() < .5 ? -1 : 1) * (.6 + this.r() * .8), start = this.p.length / 3, P = [], dreh = this.r() * 6, off = this.r(); N.normalize();
    const e1 = B.clone().sub(A).normalize(), e2 = N.clone().cross(e1); for (let i = 0; i <= S; i++) for (let j = 0; j <= S - i; j++) { const u = i / S, v = j / S, w = 1 - u - v, q = new THREE.Vector3().addScaledVector(A, w).addScaledVector(B, u).addScaledVector(C, v), x = q.clone().sub(A); q.addScaledVector(N, h * 20 * u * v * w * 1.3); P.push(q); const x1 = x.dot(e1) * 1.6, y1 = x.dot(e2) * 1.6; this.p.push(q.x, q.y, q.z); this.u.push(Math.cos(dreh) * x1 - Math.sin(dreh) * y1 + off, Math.sin(dreh) * x1 + Math.cos(dreh) * y1 + off); }
    const idx = (i, j) => start + i * (S + 1) - i * (i - 1) / 2 + j; for (let i = 0; i < S; i++) for (let j = 0; j < S - i; j++) { this.i.push(idx(i, j), idx(i + 1, j), idx(i, j + 1)); if (j < S - i - 1) this.i.push(idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)); }
    this.k.push([a, b], [b, c], [c, a]); return this;
  }
  vier(a, b, c, d, r, w) { return this.tri(a, b, c, r, w).tri(a, c, d, r, w); }
  netz(mat, kante) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
    if (kante) { const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(this.k.flat(2), 3)); m.add(new THREE.LineSegments(l, kante)); } return m;
  }
}
