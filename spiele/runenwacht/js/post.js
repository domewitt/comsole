// Nachbearbeitung: Leuchten um helle Stellen, Farbstimmung der Welt, dunkle Ränder
// und eine leichte Unschärfe oben und unten, damit es wie ein Modell auf dem Tisch wirkt.
import * as THREE from '../three.module.min.js';

const ECKE = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const stoff = (fragmentShader, uniforms, mehr = {}) => new THREE.ShaderMaterial({ vertexShader: ECKE, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...mehr });

export class Nachbild {
  constructor(maler) {
    this.maler = maler; this.an = true;
    const ziel = (o) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.roh = ziel({ depthBuffer: true, samples: 4 });
    this.stufen = [ziel(), ziel(), ziel(), ziel()];
    this.szene = new THREE.Scene(); this.kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.flaeche = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.flaeche.frustumCulled = false; this.szene.add(this.flaeche);
    this.runter = stoff(`varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float schwelle;
      void main(){ vec3 c = (texture2D(t,u+px*vec2(-1,-1)).rgb + texture2D(t,u+px*vec2(1,-1)).rgb + texture2D(t,u+px*vec2(-1,1)).rgb + texture2D(t,u+px*vec2(1,1)).rgb)*.25;
        float h = max(c.r, max(c.g, c.b)); c *= mix(1., smoothstep(schwelle, schwelle+.7, h), step(.001, schwelle)); gl_FragColor = vec4(min(c, vec3(6.)), 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, schwelle: { value: 0 } });
    this.hoch = stoff(`varying vec2 u; uniform sampler2D t; uniform vec2 px;
      void main(){ vec3 c = texture2D(t,u).rgb*4.; c += (texture2D(t,u+vec2(px.x,0)).rgb + texture2D(t,u-vec2(px.x,0)).rgb + texture2D(t,u+vec2(0,px.y)).rgb + texture2D(t,u-vec2(0,px.y)).rgb)*2.;
        c += texture2D(t,u+px).rgb + texture2D(t,u-px).rgb + texture2D(t,u+vec2(px.x,-px.y)).rgb + texture2D(t,u+vec2(-px.x,px.y)).rgb; gl_FragColor = vec4(c/16., 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.ende = stoff(`varying vec2 u; uniform sampler2D bild, schein, weich; uniform float staerke, blitz; uniform vec3 ton;
      void main(){
        float rand = smoothstep(.27, .52, abs(u.y-.5));
        vec3 c = mix(texture2D(bild,u).rgb, texture2D(weich,u).rgb, rand*.75);
        c += texture2D(schein,u).rgb * staerke;
        c *= ton;
        float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, 1.12);
        c = mix(c, c/(1.+max(c-.8,0.)*.55), step(.8, max(c.r,max(c.g,c.b))));   // Spitzlichter sanft abrollen
        vec2 d = u-.5; c *= 1. - dot(d,d)*.55;
        c += blitz;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`, { bild: { value: null }, schein: { value: null }, weich: { value: null }, staerke: { value: 0.75 }, blitz: { value: 0 }, ton: { value: new THREE.Vector3(1, 1, 1) } });
  }
  groesse() {
    const g = this.maler.getDrawingBufferSize(new THREE.Vector2());
    this.roh.setSize(g.x, g.y);
    this.stufen.forEach((s, i) => s.setSize(Math.max(2, g.x >> (i + 1)), Math.max(2, g.y >> (i + 1))));
  }
  stimmung(thema) { this.ende.uniforms.staerke.value = thema.leuchten; this.ende.uniforms.ton.value.set(...thema.ton); }
  lauf(stoffe, ziel) { this.flaeche.material = stoffe; this.maler.setRenderTarget(ziel); this.maler.render(this.szene, this.kamera); }
  zeige(szene, kamera, blitz = 0) {
    const m = this.maler;
    if (!this.an) { m.setRenderTarget(null); m.render(szene, kamera); return; }
    m.setRenderTarget(this.roh); m.render(szene, kamera);
    let quelle = this.roh;
    for (const [i, s] of this.stufen.entries()) {
      const u = this.runter.uniforms; u.t.value = quelle.texture; u.px.value.set(0.5 / s.width, 0.5 / s.height); u.schwelle.value = i ? 0 : 1.0;
      this.lauf(this.runter, s); quelle = s;
    }
    const auto = m.autoClear; m.autoClear = false;
    for (let i = this.stufen.length - 1; i > 0; i--) { const u = this.hoch.uniforms; u.t.value = this.stufen[i].texture; u.px.value.set(1 / this.stufen[i].width, 1 / this.stufen[i].height); this.lauf(this.hoch, this.stufen[i - 1]); }
    m.autoClear = auto;
    // Für die Randunschärfe eine eigene, ungefilterte Verkleinerung
    this.klein ??= new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    const b = Math.max(2, this.roh.width >> 2), h = Math.max(2, this.roh.height >> 2); if (this.klein.width !== b || this.klein.height !== h) this.klein.setSize(b, h);
    const r = this.runter.uniforms; r.t.value = this.roh.texture; r.px.value.set(1.2 / b, 1.2 / h); r.schwelle.value = 0; this.lauf(this.runter, this.klein);
    const e = this.ende.uniforms; e.bild.value = this.roh.texture; e.schein.value = this.stufen[0].texture; e.weich.value = this.klein.texture; e.blitz.value = blitz;
    this.lauf(this.ende, null);
  }
}
