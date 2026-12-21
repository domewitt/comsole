// Was aus den Blender-Autos kleine Persönlichkeiten macht: Lackierungen, Schmutz je nach Zimmer, Reifenschrift, Karosserieklammern,
// Spiegel, Lichter, Fähnchen. Lack und Schmutz rechnet der Shader aus der Lage auf dem Auto, dafür braucht es keine Bilder.
import * as THREE from 'three';
import { teil, ding, quader } from './dinge.js';
import { leinwand } from './textur.js';
import { zeit } from './muster.js';

// Je Typ: Mitte und halbe Größe der Karosserie, Türfugen (z), Lichter vorn und hinten, Klammern, Spiegel [Höhe, z], Auspuffrohre
export const BAU = {
  buggy: { mitte: [0, 0.7, 0], halb: [0.5, 0.45, 1.5], fugen: [], vorn: [[0.2, 0.42, 1.52]], hinten: [[0.24, 0.42, -1.56]], klammern: [[0.17, 0.95], [0.17, -0.72]], hub: 1.25, neig: 1.15 },
  pfeil: { mitte: [0, 0.45, 0], halb: [0.45, 0.4, 1.8], fugen: [], vorn: [], hinten: [[0, 0.46, -1.7]], klammern: [], hub: 0.45, neig: 0.45 },
  kart: { mitte: [0, 0.5, 0], halb: [0.8, 0.45, 1.45], fugen: [], vorn: [], hinten: [[0.5, 0.32, -1.5]], klammern: [], hub: 0.6, neig: 0.7 },
  schlitten: { mitte: [0, 0.8, 0], halb: [1.15, 0.55, 1.65], fugen: [-0.62, 0.52], vorn: [[0.72, 0.68, 1.62]], hinten: [[0.7, 0.86, -1.74]], klammern: [[0.62, 1.2]], spiegel: [1.02, 0.42], hub: 0.22, neig: 0.75 },
  brummer: { mitte: [0, 1.6, 0], halb: [0.8, 0.5, 1.6], fugen: [-0.5, 0.62], vorn: [[0.58, 1.38, 1.7]], hinten: [[0.6, 1.36, -1.62]], klammern: [[0.42, 1.25]], spiegel: [1.85, 0.5], rohre: 1, hub: 1.7, neig: 1.7 },
};

const LACK = `uniform vec3 akzent, schmutzFarbe, mitte, halb; uniform float schmutz; uniform vec2 fugen; uniform int bemalung; varying vec3 vAuto; float lSchmutz;
  float lH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
  float lR(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
    return mix(mix(mix(lH(i), lH(i + e.yxx), f.x), mix(lH(i + e.xyx), lH(i + e.yyx), f.x), f.y), mix(mix(lH(i + e.xxy), lH(i + e.yxy), f.x), mix(lH(i + e.xyy), lH(i + e.yyy), f.x), f.y), f.z); }
  float lS(float a, float b, float x) { float w = max(fwidth(x), 0.002); return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); } // weicher Streifen
  vec3 lackBild(vec3 c) {
    vec3 q = (vAuto - mitte) / halb; float x = abs(q.x);
    if (bemalung == 0) { c = mix(c, akzent, max(lS(0.10, 0.30, x), lS(0.36, 0.40, x))); } // Rennstreifen mit Zierlinie
    else if (bemalung == 1) { // Flammen von vorn
      float z = abs(fract(vAuto.x * 1.9 + vAuto.y * 2.6 + 0.25) - 0.5) * 2.0, k = q.z - 0.95 + 1.35 * pow(z, 1.5) * (0.7 + 0.5 * lR(vec3(floor(vAuto.x * 1.9 + vAuto.y * 2.6 + 0.25), 1.0, 3.0))); float w = max(fwidth(k), 0.004);
      vec3 f = mix(vec3(0.86, 0.12, 0.02), vec3(1.0, 0.72, 0.08), smoothstep(0.0, 0.5, k)); c = mix(c, vec3(0.03), smoothstep(-0.05 - w, -0.05 + w, k)); c = mix(c, f, smoothstep(-w, w, k)); }
    else if (bemalung == 2) { // Zielflagge am Heck, löst sich nach vorn in einzelne Felder auf
      vec2 g = vec2(vAuto.x + vAuto.y, vAuto.z) / 0.17; vec2 i = floor(g); float s = mod(i.x + i.y, 2.0), a = step(lH(vec3(i, 2.0)), smoothstep(0.25, -0.55, (i.y * 0.17 - mitte.z) / halb.z)); c = mix(c, akzent, s * a); }
    else if (bemalung == 3) { float d = q.z + x * 0.55 - q.y * 0.2; c = mix(c, akzent, max(max(lS(0.16, 0.42, d), lS(0.50, 0.58, d)), lS(0.66, 0.69, d))); } // Winkel auf der Haube
    else if (bemalung == 4) { // Siebziger: drei Bänder schwingen über die Seite nach oben
      float d = q.y - 0.55 * smoothstep(0.5, -0.9, q.z) + 0.25; c = mix(c, vec3(0.93, 0.62, 0.10), lS(0.0, 0.13, d)); c = mix(c, vec3(0.86, 0.30, 0.06), lS(0.16, 0.29, d)); c = mix(c, vec3(0.52, 0.08, 0.05), lS(0.32, 0.45, d)); }
    else { float d = q.y + 0.10 * sin(q.z * 3.0) + 0.12; c = mix(c, akzent, 1.0 - smoothstep(-0.02, 0.02, d)); c = mix(c, vec3(0.05), lS(0.02, 0.07, d)); } // zweifarbig
    float nah = clamp(1.4 - length(fwidth(vAuto)) * 60.0, 0.0, 1.0); c *= 1.0 + (lH(floor(vAuto * 70.0)) - 0.5) * 0.22 * nah; // Glitzer im Lack
    if (fugen.x != fugen.y) { float f = min(abs(vAuto.z - fugen.x), abs(vAuto.z - fugen.y)), w = max(fwidth(vAuto.z), 0.003); c *= 1.0 - 0.7 * (1.0 - smoothstep(0.008, 0.008 + w * 1.5, f)) * step(0.55, x) * step(q.y, 0.35); }
    float n = lR(vAuto * 3.1) * 0.6 + lR(vAuto * 9.0) * 0.4, spritz = step(0.86 - schmutz * 0.2, lR(vAuto * 21.0)); // unten und hinten am dreckigsten, dazu Spritzer
    lSchmutz = schmutz < 0.01 ? 0.0 : clamp(smoothstep(0.0, 0.35, schmutz * 1.5 - (q.y * 0.5 + 0.5) * 0.8 - q.z * 0.12 + (n - 0.5) * 0.9) * 0.92 + spritz * schmutz * 0.7, 0.0, 0.94);
    return mix(c, schmutzFarbe * (0.75 + 0.5 * n), lSchmutz);
  }`;
const hell = (c) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
export function lackMaterial(farbe, nummer, typ, qualitaet) {
  const basis = new THREE.Color(farbe), B = BAU[typ.id] || BAU.buggy, fein = qualitaet > 0;
  const m = fein ? new THREE.MeshPhysicalMaterial({ color: basis, roughness: 0.34, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.85 }) : new THREE.MeshStandardMaterial({ color: basis, roughness: 0.32, metalness: 0.15 });
  const u = m.userData.u = { akzent: { value: new THREE.Color(hell(basis) > 0.34 ? '#14161b' : '#f7f2e4') }, schmutz: { value: 0 }, schmutzFarbe: { value: new THREE.Color('#5a4026') }, mitte: { value: new THREE.Vector3(...B.mitte) }, halb: { value: new THREE.Vector3(...B.halb) }, fugen: { value: new THREE.Vector2(...(B.fugen.length ? B.fugen : [0, 0])) }, bemalung: { value: (nummer * 5 + typ.id.length) % 6 } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 vAuto;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vAuto = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LACK).replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = lackBild(diffuseColor.rgb);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.95, lSchmutz);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + (fein ? ' material.clearcoat *= 1.0 - lSchmutz;' : '')); };
  m.customProgramCacheKey = () => 'lack' + (fein ? 1 : 0); return m;
}

// ---------- Anbauteile, einmal je Autotyp in die Vorlage eingearbeitet ----------
const strahl = new THREE.Raycaster();
function treffer(geo, von, richtung) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); strahl.set(new THREE.Vector3(...von), new THREE.Vector3(...richtung)); const t = strahl.intersectObject(m)[0]; m.material.dispose(); return t && t.point; }
export function anbauteile(id, lack) {
  const B = BAU[id], l = []; if (!B || !lack) return null; const dreh = (g, x, y, z) => g.translate(x, y, z);
  for (const [x, z] of B.klammern) for (const s of x ? [1, -1] : [1]) { // Karosserieklammer: Stift mit Federsplint, wie beim echten Modellauto
    const p = treffer(lack, [x * s, 4, z], [0, -1, 0]); if (!p) continue;
    l.push(teil(dreh(new THREE.CylinderGeometry(0.036, 0.044, 0.016, 10), p.x, p.y + 0.01, p.z), '#1b1b1e', { rauh: 0.6 }), teil(dreh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 7), p.x, p.y + 0.05, p.z), '#25262a', { rauh: 0.5 }));
    l.push(teil(dreh(new THREE.TorusGeometry(0.045, 0.011, 5, 12).rotateX(Math.PI / 2), p.x + 0.07 * s, p.y + 0.062, p.z - 0.03), '#d9dce0', { rauh: 0.22, metall: 0.9 }), teil(dreh(new THREE.CylinderGeometry(0.01, 0.01, 0.17, 5).rotateZ(Math.PI / 2), p.x - 0.01 * s, p.y + 0.062, p.z + 0.012), '#d9dce0', { rauh: 0.22, metall: 0.9 })); }
  if (B.spiegel) for (const s of [1, -1]) { const [y, z] = B.spiegel, p = treffer(lack, [3 * s, y, z], [-s, 0, 0]); if (!p) continue;
    l.push(teil(dreh(new THREE.CylinderGeometry(0.018, 0.024, 0.16, 6).rotateZ(Math.PI / 2 - s * 0.35), p.x + 0.05 * s, y + 0.01, z), '#1c1c20', { rauh: 0.5 }), teil(dreh(new THREE.SphereGeometry(0.095, 12, 8).scale(1.15, 0.78, 0.55), p.x + 0.17 * s, y + 0.05, z), '#17181b', { rauh: 0.28 }), teil(dreh(new THREE.CircleGeometry(0.075, 12).scale(1.15, 0.78, 1).rotateY(Math.PI), p.x + 0.17 * s, y + 0.05, z - 0.045), '#c8d8e4', { rauh: 0.05, metall: 1 })); }
  if (B.rohre) for (const s of [1, -1]) { // Auspuffrohre hinter der Kabine, mit Hitzeschild
    l.push(teil(dreh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 12, 1, true), 0.62 * s, 2.0, -0.72), '#e2e5e9', { rauh: 0.16, metall: 1 }), teil(dreh(new THREE.CylinderGeometry(0.085, 0.085, 0.4, 12, 1, true), 0.62 * s, 1.86, -0.72), '#8d9299', { rauh: 0.35, metall: 1 }), teil(dreh(new THREE.CylinderGeometry(0.056, 0.055, 0.13, 12, 1, true).rotateX(-0.6), 0.62 * s, 2.5, -0.755), '#5e6269', { rauh: 0.4, metall: 1 }));
    for (let k = 0; k < 4; k++) l.push(teil(dreh(quader(0.012, 0.07, 0.05, 0, 0), 0.71 * s, 1.72 + k * 0.095, -0.72), '#22242a', { rauh: 0.8 })); }
  return l.length ? ding(l, 0) : null;
}
// Helle Buchstabenreihe auf der Reifenflanke: zwei Bögen aus Blöcken, zusammen liest man sie beim Rollen als Schriftzug
export function reifenschrift(geo, id) {
  geo.computeBoundingBox(); const b = geo.boundingBox, s = Math.abs(b.max.x) > Math.abs(b.min.x) || b.max.x > -b.min.x ? 1 : -1, R = (b.max.y - b.min.y) / 2, my = (b.max.y + b.min.y) / 2, mz = (b.max.z + b.min.z) / 2, r = R * (id === 'buggy' || id === 'brummer' ? 0.68 : 0.76), l = [];
  const breiten = [0.16, 0.1, 0.14, 0.05, 0.15, 0.12, 0.15, 0.08, 0.14];
  for (const seite of [1, -1]) { let x = -9; for (let k = 0; k < 12; k++) { const w = k * 0.53, p = treffer(geo, [seite * 3, my + Math.cos(w) * r, mz + Math.sin(w) * r], [-seite, 0, 0]); if (p) x = Math.max(x, p.x * seite); } if (x < -8) continue;
    for (const bogen of [0, Math.PI]) { let w = bogen - 0.62; for (const br of breiten) { const g = new THREE.RingGeometry(r * 0.92, r * 1.08, 2, 1, w, br * 0.86); g.rotateY(seite * Math.PI / 2); g.translate(seite * (x + 0.006), my, mz); l.push(teil(g, '#efeadd', { rauh: 0.85 })); w += br + 0.035; } } }
  return l.length ? ding(l, 0) : null;
}

// ---------- Startnummern: Bildkoordinaten aus der Lage, der Export wirft sie weg ----------
// Die Lage ist dort in ganzen Zahlen von -1 bis 1 gespeichert. Erst in Kommazahlen wandeln: Sonst läuft alles über 1 hinaus über
export function nummernBild(roh, m4, name) {
  const Q = roh.attributes.position, v = new THREE.Vector3(), l3 = new Float32Array(Q.count * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < Q.count; i++) { v.fromBufferAttribute(Q, i).applyMatrix4(m4); l3.set([v.x, v.y, v.z], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(l3, 3)); if (roh.index) g.setIndex(Array.from(roh.index.array)); g.computeVertexNormals(); g.computeBoundingBox(); const b = g.boundingBox, P = g.attributes.position, uv = new Float32Array(P.count * 2), l = (a, k) => (a - b.min[k]) / Math.max(1e-4, b.max[k] - b.min[k]);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); uv.set(name === 'nummer' ? [1 - l(x, 'x'), l(z, 'z')] : x > 0 ? [1 - l(z, 'z'), l(y, 'y')] : [l(z, 'z'), l(y, 'y')], i * 2); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

// ---------- Lichter und Fähnchen ----------
let schein = null, kegel = null;
function scheinBild() { if (schein) return schein; const [c, g] = leinwand(64, 64), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.18, 'rgba(255,255,255,0.75)'); v.addColorStop(0.45, 'rgba(255,255,255,0.18)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); schein = new THREE.CanvasTexture(c); schein.userData.geteilt = true; return schein; }
function kegelBild() { if (kegel) return kegel; const [c, g] = leinwand(128, 128), d = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const t = 1 - y / 127, b = 0.16 + 0.8 * t, q = Math.abs(x / 63.5 - 1) / b, a = Math.max(0, 1 - q * q) * Math.min(1, t * 9) * (1 - t) ** 1.6; d.data.set([255, 255, 255, a * 255], (y * 128 + x) * 4); } g.putImageData(d, 0, 0); kegel = new THREE.CanvasTexture(c); kegel.userData.geteilt = true; return kegel; }
const punkte = (l, farbe, groesse) => { if (!l.length) return null; const p = []; for (const [x, y, z] of l) for (const s of x ? [1, -1] : [1]) p.push(x * s, y, z); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: scheinBild(), color: farbe, size: groesse, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = 4; return m; };
export function lichter(id, aufbau, wurzel) {
  const B = BAU[id], vorn = punkte(B.vorn, '#ffe9b8', 0.75), hinten = punkte(B.hinten, '#ff2a12', 0.9); for (const p of [vorn, hinten]) if (p) aufbau.add(p);
  const strahler = new THREE.Mesh(new THREE.PlaneGeometry(9, 12).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0.12, 7), new THREE.MeshBasicMaterial({ map: kegelBild(), color: '#ffdf9a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); strahler.renderOrder = 2; strahler.visible = false; wurzel.add(strahler);
  return { vorn, hinten, strahler };
}
// Fähnchen an der Antenne für Menschen: Farbe und Nummer, weht im Fahrtwind
export function faehnchen(antenne, farbe, nummer) {
  let oben = 1; antenne.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); oben = Math.max(oben, o.geometry.boundingBox.max.y); } });
  const [c, g] = leinwand(128, 64); g.fillStyle = farbe; g.fillRect(0, 0, 128, 64); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 7); g.fillRect(0, 57, 128, 7); g.font = 'italic 900 40px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(nummer, 50, 34); g.fillText(nummer, 50, 34);
  const geo = new THREE.PlaneGeometry(0.95, 0.46, 10, 1).translate(0.475, 0, 0), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setY(i, P.getY(i) * (1 - x * 0.55)); } geo.rotateY(Math.PI / 2).translate(0, oben - 0.36, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.75, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.18 });
  m.onBeforeCompile = (s) => { s.uniforms.zeit = zeit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n uniform float zeit;').replace('#include <begin_vertex>', '#include <begin_vertex>\n { float l = -position.z; transformed.x += sin(l * 7.0 - zeit * 13.0) * 0.11 * l; transformed.y -= 0.12 * l * l; }'); }; m.customProgramCacheKey = () => 'fahne';
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; antenne.add(mesh); return mesh;
}
// Womit man sich je Zimmer einsaut, und wie schnell
export const DRECK = { garten: ['#4f3820', 1], kueche: ['#efe6d2', 0.7], wohnzimmer: ['#a89c8c', 0.35], spielzimmer: ['#c8b8d8', 0.3], bad: ['#e6f4f6', 0.45] };
