// Bildqualität der Arena: Nachbearbeitung und Lichtstimmung, die das Bild „filmischer“ machen.
//   hoch    – Umgebungsverdeckung (dunkle Fugen und Kontaktschatten), Leuchten (Bloom), Kino-Look, Lichtkegel
//   mittel  – wie hoch, aber ohne Umgebungsverdeckung (die kostet am meisten)
//   einfach – nur Leuchten, wie vor diesem Modul
// „auto“ beginnt mit hoch und schaltet von selbst herunter, wenn der Rechner die Bildrate nicht hält.
// Wahl im Pausenmenü; zum Testen auch über die Adresse: ?grafik=hoch|mittel|einfach
import * as THREE from 'three';
import { HANDY } from './touch.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

const KEY = 'botschmiede.grafik';
export const GRAFIK_STUFEN = { auto: 'Auto', hoch: 'Hoch', mittel: 'Mittel', einfach: 'Einfach' };
// Auto fängt am Rechner hoch an, auf dem Handy bei Mittel (ohne Schattierung in Fugen) – und geht bei Ruckeln weiter herunter
const AUTO_START = HANDY ? 'mittel' : 'hoch';
const REIHE = ['hoch', 'mittel', 'einfach'];
const ZU_LANGSAM = 1 / 54; // mittlere Bilddauer, ab der „auto“ eine Stufe heruntergeht: flüssig geht vor schön
const MESS_BILDER = 150;

// Verdeckung nur für feste, beleuchtete Flächen: Glas, Rauch, Funken, Ringe am Boden und durchgeschnittene
// Finisher-Teile würden sonst als massive Körper Schatten in ihre Umgebung drücken.
class Verdeckung extends GTAOPass {
  overrideVisibility() {
    const merken = this._visibilityCache;
    this.scene.traverse((o) => {
      merken.set(o, o.visible);
      if (o.isPoints || o.isLine || o.isSprite) { o.visible = false; return; }
      if (!o.isMesh) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!m || m.transparent || m.isMeshBasicMaterial || m.isShaderMaterial || m.clippingPlanes?.length) o.visible = false;
    });
  }

  // Die Schattenkarte hat das Hauptbild gerade erst gezeichnet – für das Hilfsbild nicht noch einmal
  renderOverride(renderer, ...rest) {
    const auto = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    super.renderOverride(renderer, ...rest);
    renderer.shadowMap.autoUpdate = auto;
  }
}

// Kino-Look: leichte Farbtrennung (Schatten kühl, Lichter warm), etwas Kontrast, abgedunkelte Ecken, feines Korn.
// „stoss“ reißt bei harten Treffern kurz die Farbkanäle auseinander.
const LOOK = {
  uniforms: { tDiffuse: { value: null }, zeit: { value: 0 }, stoss: { value: 0 }, rand: { value: 0.34 }, korn: { value: 0.035 }, kontrast: { value: 1.07 }, satt: { value: 1.08 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float zeit, stoss, rand, korn, kontrast, satt; varying vec2 vUv;
    float zufall(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + zeit * 3.7) * 43758.5453); }
    void main() {
      vec2 d = vUv - 0.5;
      float ab = (0.0012 + stoss * 0.008) * dot(d, d) * 4.0;
      vec3 c = vec3(texture2D(tDiffuse, vUv + d * ab).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d * ab).b);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, satt);
      c *= mix(vec3(0.95, 0.99, 1.07), vec3(1.05, 1.0, 0.95), smoothstep(0.02, 0.7, l));
      c = 0.18 * pow(max(c, 0.0) / 0.18, vec3(kontrast));
      float v = smoothstep(0.95, 0.3, length(d * vec2(1.0, 0.82)));
      c *= mix(1.0 - rand, 1.0, v);
      float n = zufall(gl_FragCoord.xy) - 0.5;
      c += (c * 0.9 + 0.012) * n * korn;
      gl_FragColor = vec4(max(c, 0.0), 1.0);
    }`,
};

// Lichtkegel: der Dunst der Halle macht die Strahler als Bündel sichtbar. Hell an der Lampe, zum Boden hin
// verlaufend, an den Rändern weich – so bleibt es ein Schleier und wird nie zur Wand.
const KEGEL_VS = `
  varying float vH; varying vec3 vN; varying vec3 vBlick;
  void main() {
    vH = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vBlick = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const KEGEL_FS = `
  uniform vec3 farbe; uniform float kraft; varying float vH; varying vec3 vN; varying vec3 vBlick;
  void main() {
    float kante = pow(abs(dot(normalize(vN), normalize(vBlick))), 1.6);
    float laenge = pow(clamp(vH, 0.0, 1.0), 1.5); // ohne Begrenzung rechnet pow an der Kante mit Negativem – das gäbe schwarze Löcher im Bild
    gl_FragColor = vec4(farbe * kraft * kante * laenge, 1.0);
  }`;

export function lichtKegel(spot) {
  const von = spot.position, nach = spot.target.position;
  const lang = von.distanceTo(nach) * 1.05, radius = Math.tan(spot.angle * 0.62) * lang;
  // Spitze oben (uv.y = 1 an der Lampe), offen, damit kein Deckel aufleuchtet
  const geo = new THREE.ConeGeometry(radius, lang, 40, 1, true);
  geo.translate(0, -lang / 2, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: { farbe: { value: new THREE.Color('#ffffff') }, kraft: { value: 0 } },
    vertexShader: KEGEL_VS, fragmentShader: KEGEL_FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(von);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), nach.clone().sub(von).normalize());
  m.renderOrder = 3;
  m.frustumCulled = false;
  return m;
}

// Weiche Rauchwolke: in der Mitte dicht, nach außen ausfransend, mit ein paar Ballen darin
export function rauchTextur() {
  const g = 128, c = document.createElement('canvas');
  c.width = c.height = g;
  const x = c.getContext('2d');
  const ballen = (px, py, r, a) => {
    const v = x.createRadialGradient(px, py, 0, px, py, r);
    v.addColorStop(0, `rgba(255,255,255,${a})`);
    v.addColorStop(0.55, `rgba(255,255,255,${a * 0.45})`);
    v.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = v;
    x.fillRect(0, 0, g, g);
  };
  ballen(g / 2, g / 2, g / 2, 0.85);
  // feste Ballen statt Zufall: die Wolke sieht bei jedem Start gleich aus
  for (const [px, py, r, a] of [[0.36, 0.4, 0.26, 0.5], [0.63, 0.37, 0.24, 0.45], [0.58, 0.64, 0.27, 0.5], [0.38, 0.63, 0.22, 0.4], [0.5, 0.5, 0.2, 0.35]]) ballen(px * g, py * g, r * g, a);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Grafik {
  constructor(renderer, szene, kamera) {
    this.renderer = renderer; this.szene = szene; this.kamera = kamera;
    this.kegel = [];
    this.zeit = 0;
    this.messSumme = 0; this.messZahl = 0; this.ruhe = 3;
    let wahl = 'auto';
    try { wahl = localStorage.getItem(KEY) || 'auto'; } catch { /* ohne Speicher gilt auto */ }
    const adresse = new URLSearchParams(location.search).get('grafik');
    if (adresse) wahl = adresse;
    this.wahl = GRAFIK_STUFEN[wahl] ? wahl : 'auto';
    this.stufe = this.wahl === 'auto' ? AUTO_START : this.wahl;
    try {
      // Kantenglättung: auf dem Handy zwei statt vier Abtastungen – spart viel Grafikspeicher
      const ziel = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: HANDY ? 2 : 4 });
      const c = this.composer = new EffectComposer(renderer, ziel);
      c.addPass(new RenderPass(szene, kamera));
      try {
        // Maße in Metern: die Bots sind klein, also kurzer Radius – Fugen, Radkästen und der Spalt zum Boden dunkeln ab
        // thickness klein halten: Sie sagt, wie weit ein Körper nach hinten verdeckt. Bei großen Werten zog jede Stange
        // der Bande und jeder Kopf im Publikum einen schmutzigen Schleier über alles, was dahinter liegt.
        this.ao = new Verdeckung(szene, kamera, 1, 1, undefined, { radius: 0.14, distanceExponent: 1.4, thickness: 0.09, scale: 1.7, samples: 12, distanceFallOff: 1, screenSpaceRadius: false }, { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 8 });
        this.ao.blendIntensity = 1;
        c.addPass(this.ao);
      } catch (e) {
        console.warn('Umgebungsverdeckung nicht verfügbar', e);
        this.ao = null;
      }
      c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.35, 2.4));
      this.look = new ShaderPass(LOOK);
      c.addPass(this.look);
      c.addPass(new OutputPass());
    } catch (e) {
      console.warn('Nachbearbeitung nicht verfügbar', e);
      this.composer = null;
    }
    this.anwenden();
  }

  // Lichtkegel für einen Strahler anlegen; Farbe und Stärke folgen dem Strahler in kegelUpdate()
  kegelFuer(spot) {
    const m = lichtKegel(spot);
    this.szene.add(m);
    this.kegel.push({ m, spot });
    this.kegelUpdate();
    return m;
  }

  kegelUpdate() {
    for (const { m, spot } of this.kegel) {
      m.visible = this.stufe !== 'einfach' && spot.intensity > 0;
      m.material.uniforms.farbe.value.copy(spot.color);
      m.material.uniforms.kraft.value = Math.min(0.2, spot.intensity * 0.02);
    }
  }

  anwenden() {
    if (this.ao) this.ao.enabled = this.stufe === 'hoch';
    if (this.look) this.look.enabled = this.stufe !== 'einfach';
    this.kegelUpdate();
    this.messSumme = 0; this.messZahl = 0; this.ruhe = 3; // neue Shader übersetzen erst – nicht gleich wieder messen
  }

  // Wahl des Spielers: 'auto' oder eine feste Stufe
  waehle(wahl) {
    this.wahl = GRAFIK_STUFEN[wahl] ? wahl : 'auto';
    try { localStorage.setItem(KEY, this.wahl); } catch { /* gilt dann nur bis zum Neuladen */ }
    this.stufe = this.wahl === 'auto' ? AUTO_START : this.wahl;
    this.anwenden();
  }

  weiter() {
    const namen = Object.keys(GRAFIK_STUFEN);
    this.waehle(namen[(namen.indexOf(this.wahl) + 1) % namen.length]);
  }

  // Beschriftung für den Knopf: bei „Auto“ steht dabei, was gerade läuft
  get name() {
    return this.wahl === 'auto' ? `Auto (${GRAFIK_STUFEN[this.stufe]})` : GRAFIK_STUFEN[this.wahl];
  }

  groesse(w, h, pixel) {
    if (!this.composer) return;
    const c = this.composer;
    // Kantenglättung im Halbfloat-Puffer ist teuer (gemessen gut die Hälfte der Grafikzeit);
    // ab 1,5-facher Auflösung sieht man die Kanten kaum noch
    const samples = pixel >= 1.5 ? 0 : HANDY ? 2 : 4;
    if (c.renderTarget1.samples !== samples) {
      for (const z of [c.renderTarget1, c.renderTarget2]) { z.samples = samples; z.dispose(); }
    }
    c.setPixelRatio(pixel);
    c.setSize(w, h);
    // Der Schein ist ohnehin weich: in Bildschirmpunkten statt Geräte-Pixeln rechnen reicht
    c.passes.find((p) => p instanceof UnrealBloomPass)?.setSize(w, h);
    // Die Verdeckung ist weich – auf scharfen Bildschirmen reicht ihr die halbe Auflösung
    if (this.ao && pixel > 1.4) this.ao.setSize(Math.round(w * pixel / 2), Math.round(h * pixel / 2));
  }

  // echt: vergangene Echtzeit in s; stoss: 0…1, wie stark es gerade kracht
  render(echt, stoss = 0, messen = true) {
    if (!this.composer) { this.renderer.render(this.szene, this.kamera); return; }
    this.zeit = (this.zeit + echt) % 100;
    if (this.look) {
      this.look.uniforms.zeit.value = this.zeit;
      this.look.uniforms.stoss.value = Math.min(1, stoss);
    }
    this.composer.render(echt);
    if (this.wahl !== 'auto' || !messen || this.stufe === 'einfach') return;
    // Bildrate beobachten; Ausreißer (Tab im Hintergrund, Nachladen) zählen nicht
    if (this.ruhe > 0) { this.ruhe -= echt; return; }
    if (echt > 0.2) return;
    this.messSumme += echt;
    if (++this.messZahl < MESS_BILDER) return;
    const mittel = this.messSumme / this.messZahl;
    this.messSumme = 0; this.messZahl = 0;
    if (mittel > ZU_LANGSAM) {
      this.stufe = REIHE[REIHE.indexOf(this.stufe) + 1];
      this.anwenden();
      this.geaendert?.();
    }
  }
}
