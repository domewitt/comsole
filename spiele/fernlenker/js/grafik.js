// Bildaufbereitung: Umgebungsspiegelung, Nachbearbeitung (Leuchten, Miniatur-Unschärfe, Farbabstimmung)
// und die feste Kamera, die die ganze Strecke zeigt.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BANDE_ABSTAND } from './strecken.js';

// Unschärfe oben und unten im Bild, wie bei einem Modell, das man von nah fotografiert (Tilt-Shift).
// Läuft zweimal: einmal waagrecht, einmal senkrecht.
const TiltShift = {
  uniforms: { tDiffuse: { value: null }, richtung: { value: new THREE.Vector2(1, 0) }, staerke: { value: 2.2 }, mitte: { value: 0.5 }, band: { value: 0.28 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 richtung; uniform float staerke, mitte, band; varying vec2 vUv;
    void main() {
      float d = max(0.0, abs(vUv.y - mitte) - band) / (0.5 - band + 1e-3);
      float r = staerke * d * d;
      vec4 s = texture2D(tDiffuse, vUv) * 0.2270270270;
      vec2 o1 = richtung * r * 1.3846153846, o2 = richtung * r * 3.2307692308;
      s += texture2D(tDiffuse, vUv + o1) * 0.3162162162; s += texture2D(tDiffuse, vUv - o1) * 0.3162162162;
      s += texture2D(tDiffuse, vUv + o2) * 0.0702702703; s += texture2D(tDiffuse, vUv - o2) * 0.0702702703;
      gl_FragColor = s;
    }`,
};

// Farbabstimmung nach dem Tonwert-Mapping: etwas mehr Sättigung, warme Lichter, Vignette
const Abstimmung = {
  uniforms: { tDiffuse: { value: null }, saettigung: { value: 1.12 }, vignette: { value: 0.32 }, warm: { value: new THREE.Vector3(1.03, 1.0, 0.96) }, kontrast: { value: 1.06 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float saettigung, vignette, kontrast; uniform vec3 warm; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, saettigung);
      c.rgb = (c.rgb - 0.5) * kontrast + 0.5;
      c.rgb *= mix(vec3(1.0), warm, smoothstep(0.3, 1.0, l));
      vec2 p = vUv - 0.5;
      c.rgb *= 1.0 - vignette * smoothstep(0.25, 0.85, dot(p, p) * 2.2);
      gl_FragColor = vec4(clamp(c.rgb, 0.0, 1.0), c.a);
    }`,
};

export class Bildwerk {
  constructor(renderer) {
    this.renderer = renderer;
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.composer = null;
    this.stufe = -1;
  }

  // Nachbearbeitung je nach Grafikstufe (0 = keine)
  einrichten(stufe, b, h, pixel) {
    this.stufe = stufe;
    if (this.composer) { this.composer.dispose(); this.composer = null; }
    if (stufe === 0) return;
    const isWebGL2 = this.renderer.capabilities.isWebGL2;
    const ziel = new THREE.WebGLRenderTarget(b * pixel, h * pixel, { type: THREE.HalfFloatType, samples: isWebGL2 ? (stufe > 1 ? 4 : 2) : 0 });
    const c = new EffectComposer(this.renderer, ziel);
    c.setPixelRatio(pixel); c.setSize(b, h);
    this.renderPass = new RenderPass(null, null);
    c.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(b, h), 0.35, 0.55, 0.82);
    c.addPass(this.bloom);
    this.tiltH = new ShaderPass(TiltShift); this.tiltV = new ShaderPass(TiltShift);
    this.tiltV.uniforms.richtung.value.set(0, 1);
    c.addPass(this.tiltH); c.addPass(this.tiltV);
    c.addPass(new OutputPass());
    this.abstimmung = new ShaderPass(Abstimmung);
    c.addPass(this.abstimmung);
    this.composer = c;
    this.groesse(b, h, pixel);
  }

  groesse(b, h, pixel) {
    if (!this.composer) return;
    this.composer.setPixelRatio(pixel);
    this.composer.setSize(b, h);
    // Unschärfe in Bildhöhen gemessen, waagrecht auf gleiche Pixel umgerechnet
    this.tiltH.uniforms.richtung.value.set(h / b, 0);
    this.tiltV.uniforms.richtung.value.set(0, 1);
    for (const p of [this.tiltH, this.tiltV]) p.uniforms.staerke.value = 0.003;
  }

  // Thema der Strecke: Leuchtstärke, Unschärfe, Umgebung
  strecke(st, szene) {
    const th = st.thema;
    if (this.bloom) {
      this.bloom.strength = th.bloom ?? 0.3;
      this.bloom.threshold = th.nacht ? 0.55 : 0.95;
      this.bloom.radius = th.nacht ? 0.7 : 0.5;
      this.abstimmung.uniforms.saettigung.value = th.nacht ? 1.2 : th.boden === 'schnee' ? 1.05 : 1.14;
      this.abstimmung.uniforms.warm.value.set(...(th.nacht ? [0.98, 0.98, 1.06] : th.boden === 'schnee' ? [0.99, 1.0, 1.03] : [1.04, 1.0, 0.95]));
    }
    if (this.umgebung) this.umgebung.dispose();
    this.umgebung = this.umgebungBauen(th);
    szene.environment = null;
    umgebungSetzen(st.gruppe, this.umgebung);
  }

  // Kleine Himmelsszene, aus der die Spiegelungen (Lack, nasser Asphalt, Eis) entstehen
  umgebungBauen(th) {
    const s = new THREE.Scene();
    const [ho, hu] = th.spiegel || th.himmel, oben = new THREE.Color(ho), unten = new THREE.Color(hu), boden = new THREE.Color(th.umgebung[1]);
    const kugel = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { oben: { value: oben }, unten: { value: unten }, boden: { value: boden } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 oben, unten, boden; varying vec3 p; void main(){ vec3 c = p.y > 0.0 ? mix(unten, oben, pow(p.y, 0.6)) : mix(unten, boden * 0.6, min(1.0, -p.y * 4.0)); gl_FragColor = vec4(c, 1.0); }',
    }));
    s.add(kugel);
    const flaeche = (farbe, staerke, x, y, z, b, h) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(staerke), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    const r = new THREE.Vector3(...th.sonne.richtung).normalize().multiplyScalar(40);
    if (th.nacht) {
      // Leuchtreklamen ringsum
      const farben = ['#ff3fa4', '#2fe6ff', '#ffd23f', '#7d5cff'];
      for (let k = 0; k < 10; k++) { const w = (k / 10) * Math.PI * 2; flaeche(farben[k % 4], 6, Math.cos(w) * 40, 4 + (k % 3) * 5, Math.sin(w) * 40, 6, 2.5); }
      flaeche('#ffd59a', 4, 0, 40, 0, 16, 16);
    } else {
      flaeche(th.sonne.farbe, 9, r.x, r.y, r.z, 7, 7);
      flaeche('#ffffff', 1.6, -r.x * 0.6, 30, -r.z * 0.6, 40, 18); // helle Wolkenbank
    }
    const env = this.pmrem.fromScene(s, 0.02).texture;
    kugel.geometry.dispose(); kugel.material.dispose();
    return env;
  }

  // Schärfeband dorthin legen, wo die eigenen Autos sind (0 = unten, 1 = oben); ohne Autos in die Mitte
  fokus(y) { if (!this.composer) return; for (const p of [this.tiltH, this.tiltV]) { const m = p.uniforms.mitte; m.value += (Math.min(0.72, Math.max(0.28, y)) - m.value) * 0.12; } }

  zeichne(szene, kamera) {
    if (!this.composer) { this.renderer.render(szene, kamera); return; }
    this.renderPass.scene = szene; this.renderPass.camera = kamera;
    this.composer.render();
  }
}

// Spiegelung nur für Materialien, die sie brauchen (Lack, Glas, Metall, nasser Asphalt, Wasser).
// Als Umgebung für alles würde die helle Himmelskugel die ganze Szene aufhellen.
export function umgebungSetzen(obj, env) {
  obj.traverse((o) => {
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.userData.spiegelt && m.envMap !== env) { m.envMap = env; m.needsUpdate = true; }
  });
}

// Welcher Anteil der Strecke ist aus dieser Richtung verdeckt (von Möbeln, von anderen Hochbahnen)?
function verdeckung(st, r) {
  let zu = 0, n = 0; const platten = st.raum.platten || [];
  for (let i = 0; i < st.N; i += 5) { const p = st.P[i]; n++;
    const da = platten.some(([x, z, b, t, h]) => { if (h < p.y + 2) return false; for (const f of [0.35, 0.7, 1]) { const d = (h - p.y) * f / r.y; if (Math.abs(p.x + r.x * d - x) < b / 2 && Math.abs(p.z + r.z * d - z) < t / 2) return true; } return false; })
      || st.raum.strecken.some((s) => { for (let k = 0; k < s.punkte.length; k += 2) { const q = s.punkte[k]; if (q[2] < p.y + 5) continue; const d = (q[2] - p.y) / r.y; if ((p.x + r.x * d - q[0]) ** 2 + (p.z + r.z * d - q[1]) ** 2 < 64) return true; } return false; });
    if (da) zu++; }
  return zu / n;
}
// Blickrichtung mit der freiesten Sicht. Steiler schaut die Kamera nur, wo es sich lohnt: flach sieht man mehr vom Zimmer
function blickWaehlen(st) {
  let best = null; for (const grad of [58, 66, 74, 80]) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, n = (grad * Math.PI) / 180, r = new THREE.Vector3(-Math.sin(a) * Math.cos(n), Math.sin(n), -Math.cos(a) * Math.cos(n));
    const wert = verdeckung(st, r) + (grad - 58) * 0.006 + (k % 2 ? 0.05 : 0); if (!best || wert < best.wert - 1e-6) best = { wert, azimut: a, neigung: n }; }
  return best;
}

// ---------- Feste Kamera über der ganzen Strecke ----------
// Sucht Blickrichtung und Abstand so, dass jeder Punkt der Strecke (mit Banden) ins Bild passt.
export function uebersichtBerechnen(st, aspect, opt = {}) {
  const wahl = st.raum ? (st.blickwahl ||= blickWaehlen(st)) : null;
  const neigung = opt.neigung ?? wahl?.neigung ?? (58 * Math.PI) / 180; // Blickwinkel über dem Boden
  const fov = opt.fov ?? 38;
  const rand = st.breite / 2 + BANDE_ABSTAND + 1.2;
  const punkte = [];
  for (let i = 0; i < st.N; i += 3) {
    const p = st.P[i], r = st.R[i];
    for (const q of [-rand, rand]) punkte.push(new THREE.Vector3(p.x + r.x * q, p.y, p.z + r.z * q));
    punkte.push(new THREE.Vector3(p.x, p.y + 2, p.z));
  }
  const kam = new THREE.PerspectiveCamera(fov, aspect, 1, 2000);
  const v = new THREE.Vector3();
  const versuche = opt.richtungen ?? (wahl ? [wahl.azimut] : null) ?? [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  let best = null;
  for (const azimut of versuche) {
    const ziel = new THREE.Vector3(st.grenzen.mitteX, 0, st.grenzen.mitteZ);
    const richtung = new THREE.Vector3(-Math.sin(azimut) * Math.cos(neigung), Math.sin(neigung), -Math.cos(azimut) * Math.cos(neigung));
    let abstand = 100;
    for (let runde = 0; runde < 4; runde++) {
      // Abstand per Bisektion, dann Mittelpunkt nachschieben
      let lo = 20, hi = 1200;
      const passt = (d) => {
        kam.position.copy(ziel).addScaledVector(richtung, d); kam.lookAt(ziel); kam.updateMatrixWorld(); kam.updateProjectionMatrix();
        for (const p of punkte) { v.copy(p).project(kam); if (v.z > 1 || Math.abs(v.x) > 0.97 || Math.abs(v.y) > 0.95) return false; }
        return true;
      };
      for (let k = 0; k < 28; k++) { const m = (lo + hi) / 2; if (passt(m)) hi = m; else lo = m; }
      abstand = hi; passt(abstand);
      let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
      for (const p of punkte) { v.copy(p).project(kam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const halbH = abstand * Math.tan((fov * Math.PI) / 360), halbB = halbH * aspect;
      const rechts = new THREE.Vector3().setFromMatrixColumn(kam.matrixWorld, 0), hoch = new THREE.Vector3().setFromMatrixColumn(kam.matrixWorld, 1);
      ziel.addScaledVector(rechts, ((x0 + x1) / 2) * halbB).addScaledVector(hoch, ((y0 + y1) / 2) * halbH);
    }
    if (!best || abstand < best.abstand * 0.97) best = { azimut, abstand, ziel: ziel.clone(), richtung, fov };
  }
  return best;
}
