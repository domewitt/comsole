// Bildaufbereitung: Umgebungsspiegelung, Nachbearbeitung (Leuchten, Miniatur-Unschärfe, Farbabstimmung)
// und die feste Kamera, die die ganze Strecke zeigt.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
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
      float z = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5, g = 0.0; vec4 s = vec4(0.0); // versetzte Proben, sonst sieht man ein Gitter
      for (int i = -4; i <= 4; i++) { float x = (float(i) + z) / 4.0, w = exp(-2.2 * x * x); s += texture2D(tDiffuse, vUv + richtung * r * x * 3.2) * w; g += w; }
      s /= g;
      gl_FragColor = s;
    }`,
};

// Umgebungsverdeckung: Wo Dinge aufeinanderstehen, in Ecken und Fugen kommt weniger Licht hin. Aus der Tiefe des fertigen Bilds
// gerechnet (halbe Auflösung, dann kantentreu geglättet). Ohne das schweben kleine Dinge über dem Tisch.
const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const TIEFE = `uniform sampler2D tTiefe; uniform vec4 linse; varying vec2 vUv;
  float weit(vec2 uv) { float d = texture2D(tTiefe, uv).r * 2.0 - 1.0; return 2.0 * linse.x * linse.y / (linse.y + linse.x - d * (linse.y - linse.x)); }`;
class Verdeckung extends Pass {
  constructor(stufe) {
    super(); this.blick = null; this.ziele = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
    const u = () => ({ tTiefe: { value: null }, tAO: { value: null }, tDiffuse: { value: null }, linse: { value: new THREE.Vector4() }, px: { value: new THREE.Vector2() }, staerke: { value: 1 } });
    this.rechnen = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u(), vertexShader: QUAD, fragmentShader: `${TIEFE} uniform vec2 px;
      vec3 ort(vec2 uv) { uv = (floor(uv * 0.5 / px * 2.0 * 0.999999) + 0.5) * px; float z = weit(uv); return vec3((uv * 2.0 - 1.0) * linse.zw * z, -z); }
      void main() {
        float z = weit(vUv); if (z > linse.y * 0.9) { gl_FragColor = vec4(1.0); return; }
        vec3 p = ort(vUv), l = ort(vUv - vec2(px.x, 0.0)), r = ort(vUv + vec2(px.x, 0.0)), u = ort(vUv - vec2(0.0, px.y)), o = ort(vUv + vec2(0.0, px.y));
        vec3 dx = abs(l.z - p.z) < abs(r.z - p.z) ? p - l : r - p, dy = abs(u.z - p.z) < abs(o.z - p.z) ? p - u : o - p; vec3 n = normalize(cross(dx, dy));
        float w = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), sum = 0.0, R = 5.0; vec2 k = 0.5 * R / (linse.zw * z); k *= min(1.0, 0.12 / max(k.x, k.y));
        for (int i = 0; i < ${stufe > 1 ? 16 : 9}; i++) { float t = (float(i) + 0.5) / ${stufe > 1 ? '16.0' : '9.0'}, a = w + float(i) * 2.3999632; vec2 uv = vUv + vec2(cos(a), sin(a)) * k * t * t; vec3 v = ort(uv) - p; float d = dot(v, v); sum += max(0.0, dot(v, n) - 0.0022 * z) / (d + 0.12) * (1.0 - smoothstep(R * R * 0.5, R * R * 1.6, d)) * (0.35 + t); }
        gl_FragColor = vec4(vec3(clamp(1.0 - sum * ${stufe > 1 ? '0.15' : '0.26'}, 0.0, 1.0)), 1.0); }` }));
    this.glatt = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u(), vertexShader: QUAD, fragmentShader: `${TIEFE} uniform sampler2D tAO; uniform vec2 px;
      void main() { float z = weit(vUv), s = 0.0, g = 0.0; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 uv = vUv + vec2(float(x), float(y)) * px; float w = 1.0 / (1.0 + abs(weit(uv) - z) * 60.0 / z); s += texture2D(tAO, uv).r * w; g += w; } gl_FragColor = vec4(vec3(s / g), 1.0); }` }));
    this.misch = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u(), vertexShader: QUAD, fragmentShader: `uniform sampler2D tDiffuse, tAO; varying vec2 vUv;
      void main() { vec4 c = texture2D(tDiffuse, vUv); float a = texture2D(tAO, vUv).r; vec3 f = clamp(c.rgb, 0.0, 1.0); vec3 m = mix(vec3(a), vec3(1.0), (1.0 - a) * f * 0.55); gl_FragColor = vec4(c.rgb * m, c.a); }` })); // helle Flächen werfen Licht in ihre eigenen Ecken zurück
  }
  setSize(b, h) { this.b = Math.max(2, Math.round(b / 2)); this.h = Math.max(2, Math.round(h / 2)); for (const z of this.ziele) z.setSize(this.b, this.h); }
  render(renderer, schreiben, lesen) {
    const k = this.blick, tan = Math.tan((k.fov * Math.PI) / 360) / k.zoom; for (const q of [this.rechnen, this.glatt, this.misch]) { const u = q.material.uniforms; u.tTiefe.value = lesen.depthTexture; u.linse.value.set(k.near, k.far, tan * k.aspect, tan); u.px.value.set(1 / this.b, 1 / this.h); }
    renderer.setRenderTarget(this.ziele[0]); this.rechnen.render(renderer);
    this.glatt.material.uniforms.tAO.value = this.ziele[0].texture; renderer.setRenderTarget(this.ziele[1]); this.glatt.render(renderer);
    this.misch.material.uniforms.tAO.value = this.ziele[1].texture; this.misch.material.uniforms.tDiffuse.value = lesen.texture; renderer.setRenderTarget(this.renderToScreen ? null : schreiben); this.misch.render(renderer);
  }
  dispose() { for (const z of this.ziele) z.dispose(); for (const q of [this.rechnen, this.glatt, this.misch]) { q.material.dispose(); q.dispose(); } }
}

// Farbabstimmung nach dem Tonwert-Mapping: etwas mehr Sättigung, warme Lichter, Vignette
const Abstimmung = {
  uniforms: { tDiffuse: { value: null }, saettigung: { value: 1.12 }, vignette: { value: 0.2 }, warm: { value: new THREE.Vector3(1.03, 1.0, 0.96) }, kontrast: { value: 1.06 } },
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
    if (this.composer) { for (const p of this.composer.passes) p.dispose?.(); this.composer.dispose(); this.composer = null; }
    if (stufe === 0) return;
    const isWebGL2 = this.renderer.capabilities.isWebGL2;
    const ziel = new THREE.WebGLRenderTarget(b * pixel, h * pixel, { type: THREE.HalfFloatType, samples: isWebGL2 ? (stufe > 1 ? 4 : 2) : 0, depthTexture: new THREE.DepthTexture(b * pixel, h * pixel, THREE.UnsignedIntType) });
    const c = new EffectComposer(this.renderer, ziel);
    c.setPixelRatio(pixel); c.setSize(b, h);
    this.renderPass = new RenderPass(null, null);
    c.addPass(this.renderPass);
    this.verdeckung = new Verdeckung(stufe); c.addPass(this.verdeckung);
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

  // Ist das Zimmer da, spiegelt sich das echte: einmal rundum aufgenommen, dazu die Sonne als helle Fläche
  raumUmgebung(szene, st) {
    if (this.stufe < 1 || !st.zimmer) return;
    const [B, T] = st.raum.groesse, ziel = new THREE.WebGLCubeRenderTarget(this.stufe > 1 ? 256 : 128, { type: THREE.HalfFloatType }), kam = new THREE.CubeCamera(2, 1200, ziel), so = st.thema.sonne;
    const r = new THREE.Vector3(...so.richtung).normalize(), ort = new THREE.Vector3(B / 2, 58, T / 2), licht = new THREE.Mesh(new THREE.CircleGeometry(24, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(so.farbe).multiplyScalar(so.staerke * 3), side: THREE.DoubleSide }));
    licht.position.copy(ort).addScaledVector(r, 110); licht.lookAt(ort); szene.add(licht); kam.position.copy(ort); for (const l of Object.values(st.zimmer.waende)) for (const me of l) me.visible = true;
    kam.update(this.renderer, szene); szene.remove(licht); licht.geometry.dispose(); licht.material.dispose();
    const alt = this.umgebung; this.umgebung = this.pmrem.fromCubemap(ziel.texture).texture; ziel.dispose(); umgebungSetzen(szene, this.umgebung); alt?.dispose();
  }

  // Schärfeband dorthin legen, wo die eigenen Autos sind (0 = unten, 1 = oben); ohne Autos in die Mitte
  fokus(y) { if (!this.composer) return; for (const p of [this.tiltH, this.tiltV]) { const m = p.uniforms.mitte; m.value += (Math.min(0.72, Math.max(0.28, y)) - m.value) * 0.12; } }

  // Miniatur-Unschärfe oben und unten: nur für den Blick von oben. Direkt hinter dem Auto wäre die Bahn voraus unscharf
  miniatur(an) { if (this.composer) this.tiltH.enabled = this.tiltV.enabled = an; }

  zeichne(szene, kamera) {
    if (!this.composer) { this.renderer.render(szene, kamera); return; }
    this.renderPass.scene = szene; this.renderPass.camera = this.verdeckung.blick = kamera;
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

// ---------- Feste Kamera über der ganzen Strecke ----------
// Sucht Blickrichtung und Abstand so, dass jeder Punkt der Strecke (mit Banden) ins Bild passt.
export function uebersichtBerechnen(st, aspect, opt = {}) {
  const wahl = st.blickwahl || null;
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
