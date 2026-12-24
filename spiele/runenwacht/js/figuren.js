// Türme, Gegner und Helden: in Blender gebaut (werkzeug/runenwacht-modelle), hier geladen und zusammengesetzt.
// Jedes Teil ist eine einzige Geometrie mit Farbe und Glanz an den Ecken, so bleibt es auch auf dem Handy flüssig.
// Der Baukasten „Bau“ dient noch der Landschaft in welt.js.
import * as THREE from '../three.module.min.js';
import { ARTEN } from './daten.js';
import { MASS, GROESSE, TEILE, META, GEPACKT } from './modelle.js';
import { entpacke } from './entpacke.js';

const m4 = new THREE.Matrix4(), eul = new THREE.Euler(), quat = new THREE.Quaternion(), vp = new THREE.Vector3(), vs = new THREE.Vector3();
let wuerfel = 7;
const zufall = () => ((wuerfel = (wuerfel * 16807) % 2147483647) / 2147483647);

/** Flächen wie gefaltet: eigener Ton je Ebene, dazu der Abstand zu den Faltkanten für die helle Schnittkante. */
export function falte(ort, farbe) {
  const n = ort.length / 9, v = (i) => new THREE.Vector3(ort[i * 3], ort[i * 3 + 1], ort[i * 3 + 2]);
  const normalen = [], kanten = new Map(), kante = new Float32Array(n * 9);
  const schl = (a, b) => { const s = (p) => p.x.toFixed(3) + ',' + p.y.toFixed(3) + ',' + p.z.toFixed(3); const x = s(a), y = s(b); return x < y ? x + y : y + x; };
  for (let t = 0; t < n; t++) {
    const p = [v(t * 3), v(t * 3 + 1), v(t * 3 + 2)], nn = new THREE.Vector3().subVectors(p[1], p[0]).cross(new THREE.Vector3().subVectors(p[2], p[0])).normalize();
    normalen.push(nn);
    for (let k = 0; k < 3; k++) { const s = schl(p[(k + 1) % 3], p[(k + 2) % 3]); (kanten.get(s) || kanten.set(s, []).get(s)).push(nn); }
    const ton = 1 + 0.11 * Math.sin(nn.x * 12.9 + nn.y * 4.1 + nn.z * 7.7);
    for (let i = 0; i < 9; i++) farbe[t * 9 + i] *= ton;
  }
  for (let t = 0; t < n; t++) {
    const p = [v(t * 3), v(t * 3 + 1), v(t * 3 + 2)];
    for (let k = 0; k < 3; k++) {
      const a = p[(k + 1) % 3], b = p[(k + 2) % 3], l = kanten.get(schl(a, b)), scharf = l.length < 2 || l[0].dot(l[1]) < 0.95;
      const flaeche = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(p[k], a)).length(), h = flaeche / (a.distanceTo(b) || 1);
      for (let i = 0; i < 3; i++) kante[t * 9 + i * 3 + k] = !scharf ? 9 : i === k ? h : 0;
    }
  }
  const aus = new THREE.BufferGeometry();
  aus.setAttribute('position', new THREE.BufferAttribute(ort, 3));
  aus.setAttribute('color', new THREE.BufferAttribute(farbe, 3));
  aus.setAttribute('kante', new THREE.BufferAttribute(kante, 3));
  aus.computeVertexNormals();
  return aus;
}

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
    const aus = falte(ort, farbe);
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
  s.vertexShader = 'attribute float glanz; varying float vGlanz;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlanz = glanz;');
  // Randlicht rundum, dazu ein Glanzlicht der Sonne auf Metall, Eis und Augen
  s.fragmentShader = 'uniform vec3 randFarbe; varying float vGlanz;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
    outgoingLight += randFarbe * diffuseColor.rgb * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5) * 0.9;
    #if NUM_DIR_LIGHTS > 0
      vec3 halb = normalize(directionalLights[0].direction + normalize(vViewPosition));
      outgoingLight += directionalLights[0].color * (diffuseColor.rgb + 0.12) * pow(saturate(dot(normal, halb)), 26.) * vGlanz * 0.45;
    #endif
    #include <opaque_fragment>`);
};

// Wind: Ecken mit "wehe" schwingen, jede Figur an ihrer Stelle etwas versetzt. ZEIT stellt der Darsteller
export const ZEIT = { value: 0 };
const wind = (s) => {
  s.uniforms.zeit = ZEIT;
  s.vertexShader = 'attribute float wehe; uniform float zeit;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    if (wehe > 0.) {
      vec4 stand = modelMatrix[3];
      #ifdef USE_INSTANCING
        stand += instanceMatrix[3];
      #endif
      float w = zeit * 2.6 + stand.x * 1.7 + stand.z * 2.3 - position.y * 3.2;
      transformed += wehe * vec3(sin(w) * .075 + sin(w * 2.3 + position.z * 5.) * .025, sin(w * 1.4 + 1.) * .03, cos(w * .8) * .06 + sin(w * 1.9 + position.x * 5.) * .025);
    }`);
};
GLUT.onBeforeCompile = wind;

// Figuren und Türme: dazu Papierkorn, Fasern und gemalte Farbflecken, gerechnet im Modellraum (nichts wandert beim Laufen)
export const FIGUR = new THREE.MeshLambertMaterial({ vertexColors: true });
FIGUR.onBeforeCompile = (s) => {
  MATT.onBeforeCompile(s); wind(s);
  s.vertexShader = 'varying vec3 vOrt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrt = position;');
  s.fragmentShader = `varying vec3 vOrt;
    float korn(vec3 p) {
      vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      #define H(o) fract(sin(dot(i + o, vec3(127.1, 311.7, 74.7))) * 43758.5453)
      return mix(mix(mix(H(vec3(0,0,0)), H(vec3(1,0,0)), f.x), mix(H(vec3(0,1,0)), H(vec3(1,1,0)), f.x), f.y),
                 mix(mix(H(vec3(0,0,1)), H(vec3(1,0,1)), f.x), mix(H(vec3(0,1,1)), H(vec3(1,1,1)), f.x), f.y), f.z);
    }
  ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float nah = 1. - smoothstep(.004, .02, length(fwidth(vOrt)));  // feines Korn nur, wo es nicht flimmert
    float fleck = korn(vOrt * 6.) - .5, strich = korn(vOrt * vec3(34., 7., 34.)) - .5;
    float faser = korn(vOrt * vec3(160., 38., 160.)) + korn(vOrt * vec3(52., 210., 52.)) - 1.;
    diffuseColor.rgb *= 1. + fleck * .34 + strich * .2 + faser * .2 * nah;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.14, .94, .84), clamp(fleck * 2., 0., 1.));
  `);
};

// ---------- Die Modelle aus Blender entpacken ----------
const gepackt = Uint8Array.from(atob(GEPACKT), (c) => c.charCodeAt(0));
const roh = entpacke(gepackt, GROESSE).buffer;
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r);
const netzLager = new Map();
/** Ein Teil eines Modells als Geometrie, oder null, wenn es das Teil nicht gibt. spiegel: an der Längsachse gespiegelt. */
function netz(name, teil, spiegel = false) {
  const e = TEILE[name]?.[teil]; if (!e) return null;
  const schluessel = name + '/' + teil + (spiegel ? '/s' : ''); if (netzLager.has(schluessel)) return netzLager.get(schluessel);
  const [ab, nv, ni] = e;
  const ort = Float32Array.from(new Int16Array(roh.slice(ab, ab + nv * 6)), (v) => v / MASS);
  const normale = Float32Array.from(new Int8Array(roh, ab + nv * 6, nv * 3), (v) => v / 127);
  const bunt = new Uint8Array(roh, ab + nv * 9, nv * 4), farbe = new Float32Array(nv * 3), glanz = new Float32Array(nv), wehe = new Float32Array(nv);
  for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) farbe[i * 3 + k] = LINEAR[bunt[i * 4 + k]]; glanz[i] = (bunt[i * 4 + 3] >> 4) / 15; wehe[i] = (bunt[i * 4 + 3] & 15) / 15; }
  const ecken = new Uint16Array(roh.slice(ab + nv * 13, ab + nv * 13 + ni * 2));
  if (spiegel) {
    for (let i = 0; i < nv; i++) { ort[i * 3] *= -1; normale[i * 3] *= -1; }
    for (let i = 0; i < ni; i += 3) { const x = ecken[i + 1]; ecken[i + 1] = ecken[i + 2]; ecken[i + 2] = x; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(ort, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normale, 3));
  g.setAttribute('color', new THREE.BufferAttribute(farbe, 3)); g.setAttribute('glanz', new THREE.BufferAttribute(glanz, 1)); g.setAttribute('wehe', new THREE.BufferAttribute(wehe, 1));
  g.setIndex(new THREE.BufferAttribute(ecken, 1)); g.computeBoundingSphere();
  netzLager.set(schluessel, g);
  return g;
}
const haenge = (wo, geo, mat, x = 0, y = 0, z = 0) => { if (!geo) return null; const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = mat !== GLUT; wo.add(o); return o; };

// ---------- Türme ----------
const LICHT = { bogen: 'physisch', feuer: 'feuer', frost: 'kaelte', blitz: 'blitz', chaos: 'chaos' };
const turmLager = new Map();
export function turmModell(linie, stufe, zweig) {
  const schluessel = linie + stufe + (stufe > 1 ? zweig : '');
  if (!turmLager.has(schluessel)) {
    const name = 'turm_' + linie + Math.min(3, stufe) + (stufe > 1 ? zweig : ''), w = META[name];
    const schmuck = [stufe >= 2 && 'pfosten_' + linie, stufe >= 4 && 'meister_' + linie].filter(Boolean);
    const gross = stufe >= 4 ? 1.14 : 1;
    turmLager.set(schluessel, {
      ...w, muendung: w.muendung * gross, hoch: Math.max(w.muendung, w.kopfY),
      basis: netz(name, 'basis'), glut: netz(name, 'glut'), kopf: netz(name, 'kopf'), kopfGlut: netz(name, 'kopfGlut'),
      schmuck: schmuck.flatMap((s) => [[netz(s, 'basis'), FIGUR], [netz(s, 'glut'), GLUT]]), krone: stufe >= 4 ? netz('meister_' + linie, 'krone') : null,
    });
  }
  return turmLager.get(schluessel);
}
export function turmFigur(linie, stufe, zweig) {
  const m = turmModell(linie, stufe, zweig), alles = new THREE.Group(), innen = new THREE.Group(), kopf = new THREE.Group();
  haenge(innen, m.basis, FIGUR); haenge(innen, m.glut, GLUT); haenge(kopf, m.kopf, FIGUR); haenge(kopf, m.kopfGlut, GLUT);
  for (const [geo, mat] of m.schmuck) haenge(innen, geo, mat);
  kopf.position.y = m.kopfY; innen.add(kopf);
  const krone = haenge(innen, m.krone, GLUT); if (krone) krone.position.y = m.hoch * 0.8;
  if (stufe >= 4) innen.scale.setScalar(1.14);
  alles.add(innen);
  alles.userData = { kopf, m, krone };
  return alles;
}

// ---------- Gegner und Helden: Rumpf, ein Bein (zweimal gesetzt), Waffenarm, Leuchtendes ----------
const wesenLager = new Map();
export function wesenModell(art) {
  if (!wesenLager.has(art)) {
    const w = META[art];
    // b2: das zweite Bein oder der zweite Flügel, wo ein gespiegeltes gebraucht wird
    wesenLager.set(art, { ...w, r: netz(art, 'r'), b: netz(art, 'b'), b2: w.spiegel ? netz(art, 'b', true) : null, a: netz(art, 'a'), g: netz(art, 'g'), ag: netz(art, 'ag') });
  }
  return wesenLager.get(art);
}
/** Einzelne Figur mit eigenen Teilen: für den Helden und die Bildchen. */
export function wesenFigur(art) {
  const m = wesenModell(art), alles = new THREE.Group(), leib = new THREE.Group();
  haenge(leib, m.r, FIGUR); haenge(leib, m.g, GLUT);
  const beine = [haenge(leib, m.b, FIGUR, m.beinX, m.beinY), haenge(leib, m.b2 || m.b, FIGUR, -m.beinX, m.beinY)];
  const arm = haenge(leib, m.a, FIGUR, ...m.arm); if (arm) haenge(arm, m.ag, GLUT);
  alles.add(leib); alles.scale.setScalar(m.gross);
  alles.userData = { leib, beine, arm, m };
  return alles;
}

// ---------- Heldenfigur: wächst mit jedem Rang ----------
const WEGFARBE = { berserker: '#ff6a3a', waechter: '#7ad8ff', scharf: '#8affe0', wild: '#b8ff5a', pyro: '#ffb03a', kryo: '#a8ecff', seuche: '#9cff4a', sturmruf: '#e0c8ff' };
export function heldFigur(klasse, rang = 1, weg = null) {
  // Jeder Rang ist ein eigenes Modell: das übertriebene Merkmal wächst mit
  const name = [rang >= 3 && weg && klasse + '_' + rang + weg, klasse + '_' + Math.min(2, rang)].find((n) => n && META[n]);
  const f = wesenFigur(name), k = haenge(f, netz(name, 'krone'), GLUT, 0, 0.85, 0);
  f.userData.krone = k;
  f.userData.licht = WEGFARBE[weg] || '#ffd86a';
  f.scale.setScalar(f.userData.m.gross * (1 + (rang - 1) * 0.06));
  return f;
}

// ---------- Runen: jede Turmlinie hat ihr eigenes Zeichen (Striche in einem Feld von 0 bis 1) ----------
export const RUNEN = {
  bogen: [[0.3, 0, 0.3, 1], [0.3, 0, 0.72, 0.28], [0.72, 0.28, 0.72, 0.72], [0.72, 0.72, 0.3, 1], [0.1, 0.5, 0.95, 0.5]], // Bogen, Sehne, Pfeil
  feuer: [[0.72, 0, 0.28, 0.5], [0.28, 0.5, 0.72, 1]],
  frost: [[0.22, 0, 0.22, 1], [0.78, 0, 0.78, 1], [0.22, 0.36, 0.78, 0.64]],
  blitz: [[0, 0.7, 0.2, 0.25], [0.2, 0.25, 0.4, 0.75], [0.4, 0.75, 0.6, 0.25], [0.6, 0.25, 0.8, 0.75], [0.8, 0.75, 1, 0.3]], // Spannungswelle
  chaos: [[0.3, 0, 0.3, 1], [0.3, 0.24, 0.74, 0.5], [0.74, 0.5, 0.3, 0.76]],
  leer: [[0.5, 0, 0.9, 0.5], [0.9, 0.5, 0.5, 1], [0.5, 1, 0.1, 0.5], [0.1, 0.5, 0.5, 0]],
};
export function maleRune(c, name, x, y, g, farbe, dick) {
  c.save(); c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = 'round'; c.beginPath();
  for (const [a, b, d, e] of RUNEN[name]) { c.moveTo(x + a * g, y + b * g); c.lineTo(x + d * g, y + e * g); }
  c.stroke(); c.restore();
}
