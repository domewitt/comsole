// Ein einziges Material für fast das ganze Zimmer: Farbe, zweite Farbe, Rauheit, Metall und Musterart stecken in den Eckpunkten.
// So braucht ein Zimmer mit hundert Materialien nur eine Handvoll Zeichenaufrufe. Die Muster (Holz, Fliesen, Stoff …) rechnet der
// Shader aus der Lage im Raum, ohne Texturdateien. Die Namen entsprechen 'mu' in werkzeug/fernlenker-raeume/raum.py.
import * as THREE from 'three';
import { mitLoch } from './guckloch.js';

export const MUSTER = ['', 'holz', 'parkett', 'dielen', 'bretter', 'latten', 'tapete', 'karo', 'streifen', 'ringel', 'raute', 'stoff', 'strick', 'geflecht',
  'fliese', 'fliesen', 'metro', 'putz', 'stein', 'koernig', 'kies', 'rasen', 'blattwerk', 'schindel', 'wasser', 'frottee', 'flausch', 'schaum', 'schwamm', 'beschlag'];

const GLSL = `
  float mH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float mR(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mH(i), mH(i + vec2(1, 0)), f.x), mix(mH(i + vec2(0, 1)), mH(i + vec2(1, 1)), f.x), f.y); }
  float mF(vec2 p) { return mR(p) * 0.55 + mR(p * 2.1 + 7.3) * 0.28 + mR(p * 4.3 + 3.1) * 0.17; }
  // Linie der Breite b im Abstand 1, weich auf Pixelgröße (kein Flimmern in der Ferne)
  float mL(float x, float b) { float w = fwidth(x), d = abs(fract(x - 0.5) - 0.5); return (1.0 - smoothstep(b, b + w * 1.2, d)) * clamp(1.0 - w * 1.6, 0.0, 1.0); }
  float mS(float x, float s) { float w = fwidth(x) * 1.2; return mix(smoothstep(s - w, s + w, abs(fract(x) - 0.5) * 2.0), 1.0 - s, clamp(w * 1.5, 0.0, 1.0)); }
  vec4 mZiegel(vec2 p, vec2 g, float fuge, float versatz) { p.y /= g.y; float r = floor(p.y); p.x = p.x / g.x + r * versatz; return vec4(max(mL(p.x, fuge / g.x), mL(p.y, fuge / g.y)), floor(p.x), r, 0.0); }
  // liefert Farbe; rauh wird bei Bedarf angepasst, h ist die Höhe für das Relief
  vec3 musterFarbe(int art, vec3 P, vec3 n, vec3 a, vec3 b, inout float rauh, out float h) {
    h = 0.0; vec3 an = abs(n); vec3 c = a;
    vec2 q = an.y > 0.6 ? P.xz : an.x > an.z ? P.zy : P.xy; // dreiseitig, hart umgeschaltet: genügt für Kanten im rechten Winkel
    float nah = 1.0 - smoothstep(0.05, 0.6, fwidth(q.x) + fwidth(q.y));
    if (art == 1) { vec2 s = q.x == P.z || an.y > 0.6 ? vec2(q.x * 0.10, q.y * 1.5) : vec2(q.y * 0.10, q.x * 1.5); float f = mF(s + mR(q * 0.05) * 2.0); c = mix(mix(b, a, 0.4), a, smoothstep(0.28, 0.62, f)); h = f * 0.15; }
    else if (art == 2 || art == 3 || art == 4 || art == 5) {
      vec2 g = art == 2 ? vec2(58.0, 7.0) : art == 3 ? vec2(95.0, 7.0) : vec2(200.0, 7.5); vec2 w = art == 2 ? q : an.y > 0.6 ? q : q.yx;
      vec4 z = mZiegel(w, g, art == 2 ? 0.10 : 0.26, 0.37); float t = mH(z.yz + 3.7), f = mF(vec2(w.x * 0.10 + t * 40.0, w.y * 1.7));
      c = mix(a, b, t * 0.55 + 0.1) * (0.80 + 0.28 * smoothstep(0.2, 0.7, f)); c = mix(c, c * 0.42, z.x); h = -z.x * 0.5 + f * 0.08; rauh += (t - 0.5) * 0.1; }
    else if (art == 6) { c = mix(a, b, mS((an.y > 0.6 ? P.x : an.x > an.z ? P.z : P.x) / 9.0, 0.62)); }
    else if (art == 7) { float x = mS(q.x / 5.2, 0.5), y = mS(q.y / 5.2, 0.5); c = mix(a, b, (x + y) * 0.5); h = mF(q * 3.0) * 0.1 * nah; }
    else if (art == 8) { c = mix(a, b, mS(q.x / 7.0, 0.55)); }
    else if (art == 9) { c = mix(a, b, mS(P.y / 1.6, 0.5)); }
    else if (art == 10) { vec2 r = vec2(q.x + q.y * 1.75, q.x - q.y * 1.75) / 10.9; float s = mod(floor(r.x) + floor(r.y), 2.0); c = mix(a, a * vec3(0.72, 0.62, 0.62), s); c = mix(c, b, max(mL(r.x, 0.035), mL(r.y, 0.035)) * 0.55); h = mF(q * 4.0) * 0.25 * nah; }
    else if (art == 11 || art == 25 || art == 26) { float f = mF(q * (art == 11 ? 3.2 : 2.2)); c = a * (0.90 + 0.18 * f); h = f * (art == 11 ? 0.16 : 0.45) * nah; }
    else if (art == 12) { float f = abs(sin(q.x * 4.0 + sin(q.y * 6.0) * 0.8)); c = a * (0.82 + 0.22 * f); h = f * 0.3 * nah; }
    else if (art == 13) { float f = sin(q.y * 5.5 + sin(q.x * 3.2) * 1.2) * 0.5 + 0.5; c = mix(b, a, f); h = f * 0.3 * nah; }
    else if (art == 14 || art == 15 || art == 16) {
      vec2 g = art == 16 || (art == 14 && an.y < 0.6) ? vec2(10.0, 5.0) : vec2(15.0, 15.0); vec4 z = mZiegel(q, g, 0.16, art == 16 || g.y < 9.0 ? 0.5 : 0.0);
      c = mix(a * (0.94 + 0.12 * mH(z.yz)), b, z.x); rauh = mix(rauh, 0.9, z.x); h = -z.x * 0.45; }
    else if (art == 17 || art == 18 || art == 19) { float f = mF(q * (art == 18 ? 0.5 : art == 17 ? 1.1 : 2.6)), k = mF(q * 0.09); c = mix(a, b, smoothstep(0.35, 0.75, f) * (art == 17 ? 0.35 : 0.7)) * (0.93 + 0.14 * k); h = f * 0.3 * nah; }
    else if (art == 20) { vec2 z = q * 0.9, i = floor(z), f = fract(z); float d = 9.0, id = 0.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec2 o = vec2(float(x), float(y)); float w = mH(i + o); vec2 v = o + vec2(w, mH(i + o + 9.1)) - f; float e = dot(v, v); if (e < d) { d = e; id = w; } } c = mix(a, b, id) * (1.05 - d * 0.7); h = (1.0 - d) * 0.6 * nah; }
    else if (art == 21) { float m = mS(P.x / 44.0, 0.5), f = mF(q * 1.6), k = mF(q * 0.06); c = mix(a, b, 0.25 + 0.35 * f + 0.22 * (k - 0.5)) * mix(0.93, 1.07, m); h = f * 0.35 * nah; }
    else if (art == 22) { float f = mF(q * 0.8), k = mF(q * 0.2 + 5.0); c = mix(b, a, smoothstep(0.25, 0.7, f)) * (0.85 + 0.3 * k); h = f * 0.7 * nah; }
    else if (art == 23) { vec2 w = an.x > an.z ? vec2(P.z, length(P.xy)) : vec2(P.x, length(P.zy)); vec4 z = mZiegel(w, vec2(7.0, 5.5), 0.14, 0.5); c = mix(a, b, mH(z.yz)) * (1.0 - 0.45 * z.x) * (0.86 + 0.2 * fract(w.y / 5.5)); h = -z.x * 0.5; }
    else if (art == 24) { float f = mF(q * 0.35 + zeit * 0.12) + mF(q * 0.5 - zeit * 0.09); c = mix(a, b, smoothstep(0.7, 1.35, f)); h = f * 0.55; rauh = 0.08; }
    else if (art == 27 || art == 28) { float f = mF(q * 1.8); c = mix(b, a, smoothstep(0.2, 0.6, f)); h = f * 0.5 * nah; }
    return c;
  }`;

export const zeit = { value: 0 };

// Umrüsten: liest die Eckpunktwerte farbe2 (rgb) und werte (Rauheit, Metall, Musterart, Leuchten)
export function musterMaterial(opt = {}, grafik = 2) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...opt });
  m.onBeforeCompile = (s) => {
    s.uniforms.zeit = zeit;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 farbe2; attribute vec4 werte; varying vec3 vF2; varying vec4 vW; varying vec3 vP; varying vec3 vN2; attribute vec3 ruhe;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vF2 = farbe2; vW = werte; vP = ruhe; vN2 = normal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float zeit; varying vec3 vF2; varying vec4 vW; varying vec3 vP; varying vec3 vN2; float mRauh, mHoehe;\n${GLSL}`)
      .replace('#include <color_fragment>', `{ mRauh = vW.x; int art = int(vW.z * 255.0 + 0.5); diffuseColor.rgb *= art == 0 ? vColor.rgb : musterFarbe(art, vP, normalize(vN2), vColor.rgb, vF2, mRauh, mHoehe); if (art == 0) mHoehe = 0.0; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mRauh, 0.04, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vW.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * vW.w * 4.0;')
      .replace('#include <normal_fragment_maps>', grafik < 1 ? '' : `{ vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float hx = dFdx(mHoehe), hy = dFdy(mHoehe);
        vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 gr = sign(det) * (hx * r1 + hy * r2);
        normal = normalize(abs(det) * normal - gr * ${grafik > 1 ? '0.6' : '0.4'}); }`);
  };
  m.customProgramCacheKey = () => 'muster' + (grafik < 1 ? 0 : grafik > 1 ? 2 : 1);
  return mitLoch(m);
}
