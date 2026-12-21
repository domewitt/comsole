// Guckloch: Was über einem eigenen Auto liegt und den Blick verdeckt (Hochbahn, Tischplatte, Lampe), wird in einem weichen Kreis
// um das Auto durchsichtig. Nichts muss dafür sortiert werden: Der Shader lässt einzelne Pixel nach einem Raster weg.
import * as THREE from 'three';
export const loch = { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }; // Pixel x, y, Höhe des Autos, Radius in Pixeln
export const lochBlick = { value: new THREE.Vector4() }; // Zeile der Kameradrehung für die Welthöhe, dazu die Höhe der Kamera
export const LOCH_KOPF = `uniform vec4 loch[4]; uniform vec4 lochBlick;
  void guckloch(vec3 blick) { float hoehe = lochBlick.w - dot(lochBlick.xyz, blick);
    for (int i = 0; i < 4; i++) { if (loch[i].w <= 0.0 || hoehe < loch[i].z) continue; float d = length(gl_FragCoord.xy - loch[i].xy) / loch[i].w; if (d >= 1.0) continue;
      vec2 c = mod(floor(gl_FragCoord.xy), 4.0); float b = mod(c.x * 2.0 + c.y * 3.0 + mod(c.x, 2.0) * mod(c.y, 2.0) * 5.0 + c.y * c.x * 7.0, 16.0) / 16.0 + 0.03; if (b > smoothstep(0.72, 1.0, d)) discard; } }`;
export function mitLoch(m) {
  if (!m || m.userData.loch || !(m.isMeshStandardMaterial)) return m;
  m.userData.loch = true; const alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); s.uniforms.loch = loch; s.uniforms.lochBlick = lochBlick;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + LOCH_KOPF).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n guckloch(vViewPosition);'); };
  m.customProgramCacheKey = () => 'loch|' + (key ? key() : ''); return m;
}
export function lochAlle(gruppe) { gruppe.traverse((o) => { for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) mitLoch(m); }); }
const v = new THREE.Vector3();
// Vor jedem Bild: autos (höchstens vier) auf diese Kamera beziehen. x0, y0, b, h: Bildausschnitt in Gerätepixeln
// Liegt etwas zwischen Kamera und Auto (Hochbahn, Tisch)? Dann wird das Loch weit auf, damit man auch die Fahrbahn vor sich sieht
function verdeckt(st, a, kam) {
  const dx = kam.position.x - a.x, dy = kam.position.y - a.y, dz = kam.position.z - a.z; if (dy < 4) return false;
  const bei = (h) => { const t = (h - a.y) / dy; return t > 0 && t < 1 ? [a.x + dx * t, a.z + dz * t] : null; };
  for (const [x, z, b, t, h] of st.raum.platten || []) { if (h < a.y + 3) continue; const p = bei(h); if (p && Math.abs(p[0] - x) < b / 2 + 5 && Math.abs(p[1] - z) < t / 2 + 5) return true; }
  for (const s of st.raum.strecken) for (const q of s.punkte) { if (q[2] < a.y + 3) continue; const p = bei(q[2]); if (p && (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < 130) return true; }
  return false;
}
export function lochSetzen(kamera, autos, x0, y0, b, h, st, dt = 0.016) {
  kamera.updateMatrixWorld(); const e = kamera.matrixWorld.elements; lochBlick.value.set(e[1], e[5], e[9], e[13]);
  for (let i = 0; i < 4; i++) { const a = autos[i], z = loch.value[i]; if (!a) { z.w = 0; continue; }
    a.lochWeite = (a.lochWeite ?? 0) + ((verdeckt(st, a, kamera) ? 1 : 0) - (a.lochWeite ?? 0)) * Math.min(1, dt * 5);
    const radius = 4.6 + 11 * a.lochWeite, vor = 5 * a.lochWeite; // offen: größer und etwas in Fahrtrichtung verschoben
    v.set(a.x + Math.sin(a.winkel) * vor, a.y + 0.8, a.z + Math.cos(a.winkel) * vor); const d = v.distanceTo(kamera.position); v.project(kamera); if (v.z > 1) { z.w = 0; continue; }
    const p = h / (2 * Math.tan((kamera.fov * Math.PI) / 360) * d); // Pixel je Einheit in dieser Entfernung
    z.set(x0 + (v.x * 0.5 + 0.5) * b, y0 + (v.y * 0.5 + 0.5) * h, a.y + 3.2, Math.max(radius * p, h * 0.035)); }
}
export const lochAus = () => { for (const z of loch.value) z.w = 0; };
