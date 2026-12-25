// Die Landschaften der fünf Welten: Boden, Felswände, Lava, Eis, Wolkenmeer, Bewuchs, Wetter,
// die Portale der Horde und die Festung. Dazu die Kamera.
import * as THREE from '../three.module.min.js';
import { WELTEN } from './daten.js';
import { karte, punktAuf } from './sim.js';
import { Bau, MATT, GLUT, RUNEN, RAND, falte } from './figuren.js';

// Papier und Pappe: matte Fläche mit Faser und Körnung, helle Kante an jedem Schnitt und Falz
const PAPIER = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
PAPIER.onBeforeCompile = (s) => {
  s.vertexShader = 'attribute vec3 kante; varying vec3 vKante, vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vKante = kante; vec4 wp = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
      wp = instanceMatrix * wp;
    #endif
    vW = (modelMatrix * wp).xyz;`);
  s.fragmentShader = `varying vec3 vKante, vW;
    float ph(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float pn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(mix(ph(i), ph(i + vec3(1,0,0)), f.x), mix(ph(i + vec3(0,1,0)), ph(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(ph(i + vec3(0,0,1)), ph(i + vec3(1,0,1)), f.x), mix(ph(i + vec3(0,1,1)), ph(i + vec3(1,1,1)), f.x), f.y), f.z); }
  ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float korn = pn(vW * 17.), faser = pn(vec3(vW.x * 34. + vW.z * 9., vW.y * 30., vW.z * 5. - vW.x * 2.)), wolke = pn(vW * 2.3);
    diffuseColor.rgb *= .80 + .17 * korn + .14 * faser + .10 * wolke;
    float d = min(vKante.x, min(vKante.y, vKante.z));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .89, .83), (1. - smoothstep(.01, .026, d)) * .28);`);
};

export const TAL = -2; // so tief liegt der Weg unter den Felsen, auf denen die Türme stehen
const GR = { b: 104, t: 80 }; // Größe des Bodens: reicht auch ganz rausgezoomt bis über den Bildrand

let saat = 4242;
const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);
const glatt = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const misch = (a, b, t) => a + (b - a) * t;
function rauschen(x, z) { // weiches Wertrauschen
  const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(z), a = glatt(0, 1, x - i), b = glatt(0, 1, z - j);
  return misch(misch(h(i, j), h(i + 1, j), a), misch(h(i, j + 1), h(i + 1, j + 1), a), b);
}

// ---------- Aussehen je Welt ----------
// Blass und matt: die Welt ist Bühne, Farbe tragen Figuren und Türme.
const THEMEN = {
  erde: {
    himmel: '#e9ded8', hemi: ['#fff8ee', '#a8988c', 1.6], sonne: ['#fff0dc', 1.8], rand: '#fff0e0', leuchten: 0.3, ton: [1.01, 1.0, 0.99],
    wand: ['#b9a08c', '#a58c7c', '#cbb4a0'], platte: '#d9cbb8', fluss: { art: 'wasser', farben: ['#7c9a9e', '#a9c2c0', '#eef2ea'] }, weg: ['#cdb89c', '#e2d3b8'], flaechen: ['#a9b08c', '#b2b794', '#9fa886', '#bcbe9c', '#98a282', '#c4c2a2'], pappe: ['#b39a86', '#a08678'], tal: '#a89282',
    becken: 0.66, berge: true, stein: '#a8a294', dunkel: '#7f7a70', dach: '#3c5f86', kristall: '#6ff0dc', portal: ['#4c4560', '#3a3450', '#c46bff', [0.5, 0.16, 1.0]], wetter: { art: 'blatt', farbe: '#d9a24a', n: 260 },
  },
  wasser: {
    himmel: '#e4e6ee', hemi: ['#f4f8ff', '#98a0b4', 1.6], sonne: ['#fff4e8', 1.7], rand: '#fff0e0', leuchten: 0.3, ton: [0.99, 1.0, 1.02],
    wand: ['#b4c0d0', '#9cabc0', '#d0dae6'], platte: '#c6cedb', fluss: { art: 'eis', farben: ['#6c86a4', '#9cb6cc', '#eef6fa'] }, weg: ['#cdd4df', '#dee3ea'], flaechen: ['#b9c3d2', '#c3ccd9', '#aeb8c9', '#cbd3de', '#a6b1c3', '#c0c6d3'], pappe: ['#aab4c6', '#98a2b6'], tal: '#a2acc0',
    becken: 0.55, berge: true, stein: '#b9c8d8', dunkel: '#8095ac', dach: '#2f6f9e', kristall: '#9be9ff', portal: ['#7f9ab8', '#54708f', '#7fe4ff', [0.2, 0.6, 1.0]], wetter: { art: 'schnee', farbe: '#ffffff', n: 1500 },
  },
  feuer: {
    himmel: '#cdb4ae', hemi: ['#ffe4d8', '#806868', 1.45], sonne: ['#ffd8c0', 1.8], rand: '#fff0e0', leuchten: 0.3, ton: [1.02, 0.99, 0.97],
    wand: ['#806a6a', '#6c585a', '#94807c'], platte: '#c2ada4', fluss: { art: 'lava', farben: ['#6e3a34', '#b8684c', '#e8b078'] }, weg: ['#d0b8a8', '#e0c8b6'], flaechen: ['#b4a29c', '#bcaaa2', '#aa9894', '#c4b0a6', '#a29090', '#c8b6ac'], pappe: ['#7c6464', '#6a5458'], tal: '#786262',
    becken: 0.52, berge: true, stein: '#6e5a58', dunkel: '#44363a', dach: '#8a2f1c', kristall: '#ffb03a', portal: ['#4a2c2c', '#2e1a1c', '#ff7a2a', [1.0, 0.36, 0.05]], wetter: { art: 'glut', farbe: '#ff8a2a', n: 500 },
  },
  luft: {
    himmel: '#e2e4ee', hemi: ['#fafcff', '#9c98ac', 1.6], sonne: ['#fff6da', 1.8], rand: '#fff0e0', leuchten: 0.3, ton: [1.0, 1.0, 1.01],
    wand: ['#b0acbc', '#9a96aa', '#c6c2d0'], platte: '#dcd6c8', fluss: { art: 'wolken', farben: ['#a8b4d0', '#d4dae8', '#ffffff'] }, weg: ['#c4bcb0', '#d8d0c2'], flaechen: ['#c2c4ac', '#cacbb4', '#b8bca6', '#d2d0bc', '#b0b4a0', '#d8d4c0'], pappe: ['#aaa4b4', '#9892a6'], tal: '#a49eae',
    becken: 0.6, abgrund: true, stein: '#d0ccbc', dunkel: '#9a968a', dach: '#c9962c', kristall: '#ffe86a', portal: ['#8a86a0', '#5e5a74', '#ffe86a', [0.9, 0.75, 0.2]], wetter: { art: 'regen', farbe: '#cfe0ff', n: 700 },
  },
  schatten: {
    himmel: '#8c8098', hemi: ['#dcd0f0', '#5c5070', 1.45], sonne: ['#e8d4ff', 1.6], rand: '#fff0e0', leuchten: 0.3, ton: [1.0, 0.98, 1.03],
    wand: ['#6c6280', '#5c546e', '#807694'], platte: '#b8b0c4', fluss: { art: 'leere', farben: ['#342a48', '#5c4a7c', '#b8a0d0'] }, weg: ['#c4bcd0', '#d6cee0'], flaechen: ['#a8a2b4', '#b0aabc', '#9e98aa', '#b8b2c2', '#9690a2', '#bcb6c6'], pappe: ['#645a76', '#564e68'], tal: '#62586e',
    becken: 0.55, abgrund: true, stein: '#6a5e86', dunkel: '#443a5c', dach: '#4f2a86', kristall: '#d88aff', portal: ['#3a2a54', '#241a38', '#ff4ae0', [0.9, 0.15, 0.7]], wetter: { art: 'schweben', farbe: '#c99aff', n: 300 },
  },
};

// ---------- Höhe ----------
const RN = 4, rb = GR.b * RN + 1, rt = GR.t * RN + 1, raster = new Float32Array(rb * rt), nah = new Float32Array(rb * rt);
function rechneHoehen(thema, kart, wegPunkte) {
  const orte = [...kart.plaetze.map(([x, z]) => ({ x, z, r: 2.1 })), ...kart.portale.map((p) => ({ x: p.x, z: p.z, r: 3 })), { x: kart.fest.x, z: kart.fest.z, r: 6 }];
  // Abstand zum Weg: nur in der Nähe der Wegpunkte rechnen
  nah.fill(9);
  for (const p of wegPunkte) {
    const i0 = Math.round((p.x + GR.b / 2) * RN), j0 = Math.round((p.z + GR.t / 2) * RN), r = 7 * RN;
    for (let j = Math.max(0, j0 - r); j < Math.min(rt, j0 + r); j++) for (let i = Math.max(0, i0 - r); i < Math.min(rb, i0 + r); i++) {
      const d = Math.hypot(i / RN - GR.b / 2 - p.x, j / RN - GR.t / 2 - p.z); if (d < nah[j * rb + i]) nah[j * rb + i] = d;
    }
  }
  for (let j = 0; j < rt; j++) for (let i = 0; i < rb; i++) {
    const x = i / RN - GR.b / 2, z = j / RN - GR.t / 2, k = j * rb + i, weg = nah[k];
    const aussen = Math.max(0, Math.abs(x) - 22.5, Math.abs(z) - 11.5);
    let h = 0;
    if (thema.berge && aussen > 0) h = Math.min(7, aussen * aussen * 0.05) * (0.55 + 0.9 * rauschen(x * 0.22, z * 0.22));
    // Becken mit Wasser, Lava oder Abgrund, weit weg von allem, was gebraucht wird
    let frei = glatt(3.1, 4.4, weg);
    for (const o of orte) frei *= glatt(o.r, o.r + 1.2, Math.hypot(x - o.x, z - o.z));
    const loch = glatt(thema.becken - 0.04, thema.becken + 0.06, rauschen(x * 0.17 + 11, z * 0.17 + 3) + (thema.abgrund ? glatt(0, 4, aussen) * 0.6 : 0)) * frei;
    h = misch(h, thema.abgrund ? -11 : -4.2, loch);
    const tal = 1 - glatt(1.55, 1.8, Math.min(weg, Math.hypot(x - kart.fest.x, z - kart.fest.z + 0.4) - 1.6));
    raster[k] = misch(h, TAL, tal);
  }
}
/** Höhe des Bodens: 0 auf den Felsen, TAL auf dem Weg. */
export function hoehe(x, z) {
  const u = Math.max(0, Math.min(rb - 1.01, (x + GR.b / 2) * RN)), v = Math.max(0, Math.min(rt - 1.01, (z + GR.t / 2) * RN)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * rb + i;
  return (raster[k] * (1 - a) + raster[k + 1] * a) * (1 - b) + (raster[k + rb] * (1 - a) + raster[k + rb + 1] * a) * b;
}

// ---------- Flüssigkeit in den Becken: Wasser, Eis, Lava, Wolken, Leere ----------
const RAUSCH = `float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }`;
const FLUSS = {
  wasser: 'vec2 q=p*.4; float a=fbm(q+vec2(t*.05,t*.03))*5.5; float st=floor(a); vec3 c=mix(c1, c2, clamp((st-1.)/3.,0.,1.)); c=mix(c, c3, 1.-smoothstep(.0,.09,fract(a))); c*=.9+.2*n(p*22.);',
  eis: 'vec2 q=p*.4; float a=fbm(q)*5.; float st=floor(a); vec3 c=mix(c1,c2,clamp((st-1.)/3.,0.,1.)); c=mix(c,c3,1.-smoothstep(.0,.07,fract(a))); c*=.94+.12*n(p*22.);',
  lava: 'vec2 q=p*.4; float a=fbm(q+vec2(t*.04,-t*.03))*5.5; float st=floor(a); vec3 c=mix(c1,c2,clamp((st-1.)/3.,0.,1.)); c=mix(c,c3,1.-smoothstep(.0,.1,fract(a))); c*=.92+.16*n(p*22.);',
  wolken: 'vec2 q=p*.16; float a=fbm(q+vec2(t*.035,0.)), b=fbm(q*2.3+vec2(t*.06,t*.012)); float d=smoothstep(.36,.72,a*.65+b*.35); vec3 c=mix(c1,c2,d); c=mix(c,c3,smoothstep(.55,.95,d*b*1.8));',
  leere: 'vec2 q=p*.3; float a=fbm(q+vec2(cos(t*.05),sin(t*.04)))*5.5; float st=floor(a); vec3 c=mix(c1,c2,clamp((st-1.)/3.,0.,1.)); c=mix(c,c3,(1.-smoothstep(.0,.07,fract(a)))*.6); c*=.92+.16*n(p*22.);',
};
function fluss(thema) {
  const f = thema.fluss, farbe = (i) => ({ value: new THREE.Color(f.farben[i]) });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(GR.b + 60, GR.t + 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, c1: farbe(0), c2: farbe(1), c3: farbe(2) },
    vertexShader: 'varying vec2 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec2 p; uniform float t; uniform vec3 c1,c2,c3; ${RAUSCH} void main(){ ${FLUSS[f.art]} gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
  }));
  o.position.y = thema.abgrund ? -7 : -3.1;
  return o;
}

// ---------- Wetter: alles rechnet die Grafikkarte ----------
const WETTER = {
  blatt: { v: 'p.y=mod(p.y-t*.55*(.5+z.x),9.)-1.; p.x+=sin(t*.7+z.y*6.3)*1.4+mod(t*.5,8.); p.z+=cos(t*.6+z.z*6.3);', g: 70, f: 'vec2 u=gl_PointCoord*2.-1.; float w=t*2.+id*9.; u=mat2(cos(w),-sin(w),sin(w),cos(w))*u; if(u.x*u.x*3.5+u.y*u.y>1.) discard; a=.9;' },
  schnee: { v: 'p.y=mod(p.y-t*(.7+z.x*.8),10.)-2.5; p.x+=sin(t*.9+z.y*6.3)*.8+t*.6; p.x=mod(p.x+30.,60.)-30.; p.z+=cos(t*.7+z.z*6.3)*.5;', g: 62, f: 'vec2 u=gl_PointCoord*2.-1.; a=max(0.,1.-dot(u,u))*.9;' },
  glut: { v: 'p.y=mod(p.y+t*(.5+z.x),8.)-3.; p.x+=sin(t*1.3+z.y*6.3)*.7; p.z+=cos(t*1.1+z.z*6.3)*.5;', g: 56, f: 'vec2 u=gl_PointCoord*2.-1.; a=max(0.,1.-dot(u,u))*(.5+.5*sin(t*7.+id*50.));' },
  regen: { v: 'p.y=mod(p.y-t*(11.+z.x*5.),11.)-2.; p.x+=p.y*.22;', g: 150, f: 'vec2 u=gl_PointCoord*2.-1.; if(abs(u.x+u.y*.22)>.07) discard; a=(1.-u.y*u.y)*.55;' },
  schweben: { v: 'p.y=mod(p.y+t*.16*(.3+z.x),7.)-2.; p.x+=sin(t*.35+z.y*6.3)*1.6; p.z+=cos(t*.3+z.z*6.3)*1.6;', g: 72, f: 'vec2 u=gl_PointCoord*2.-1.; float r=dot(u,u); a=max(0.,1.-r)*(.35+.65*abs(sin(t*1.4+id*30.)));' },
};
function wetter(w) {
  const art = WETTER[w.art], g = new THREE.BufferGeometry(), ort = new Float32Array(w.n * 3), los = new Float32Array(w.n * 3);
  for (let i = 0; i < w.n; i++) { ort.set([(zufall() - 0.5) * 60, zufall() * 10, (zufall() - 0.5) * 36], i * 3); los.set([zufall(), zufall(), zufall()], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(ort, 3)); g.setAttribute('los', new THREE.BufferAttribute(los, 3));
  const o = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, c: { value: new THREE.Color(w.farbe) }, gross: { value: 1 } }, transparent: true, depthWrite: false,
    blending: w.art === 'glut' || w.art === 'schweben' ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute vec3 los; uniform float t, gross; varying float id; void main(){ vec3 p=position, z=los; id=z.y; ${art.v} vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=${art.g}.*(.6+z.z*.8)*gross/-m.z; }`,
    fragmentShader: `uniform float t; uniform vec3 c; varying float id; void main(){ float a; ${art.f} gl_FragColor=vec4(c*${w.art === 'glut' ? '2.4' : w.art === 'schweben' ? '1.8' : '1.'},a);\n#include <colorspace_fragment>\n}`,
  }));
  o.frustumCulled = false; o.renderOrder = 8;
  return o;
}

// ---------- Bewuchs ----------
const stiel = (bau, h, c, neig = 0, r = 0.035) => bau.dazu(new THREE.CylinderGeometry(r * 0.6, r, h, 3, 1, true), c, [0, h / 2, 0, 0, 0, neig]);
const flach = (bau, r, c, l, s = [1, 1, 1]) => bau.dazu(new THREE.IcosahedronGeometry(r, 0), c, l, s);
const DEKO = {
  erde() { // Schirmbäume: ein Faden mit riesiger gefalteter Krone
    const krone = (c, c2) => { const b = stiel(new Bau(), 2.3, '#8a7066'); flach(b, 1.05, c, [0.04, 2.45, 0, 0, 0.4], [1, 0.3, 1]); flach(b, 0.5, c2, [0.3, 2.78, 0.1, 0.2, 0], [1, 0.36, 1]); return b; };
    const a = krone('#97a086', '#aab096'), b = krone('#b4a08c', '#c6b29c');
    const halm = new Bau().dazu(new THREE.ConeGeometry(0.035, 0.6, 3, 1, true), '#8e9678', [0, 0.3, 0, 0, 0, 0.14]).dazu(new THREE.ConeGeometry(0.03, 0.44, 3, 1, true), '#a4aa8a', [0.09, 0.2, 0.03, 0, 0, -0.45]);
    const bluete = stiel(new Bau(), 0.55, '#8a8878', 0, 0.012); flach(bluete, 0.14, '#cdb0b4', [0, 0.6, 0], [1, 0.3, 1]);
    const fels = flach(new Bau(), 0.4, '#b4a8a0', [0, 0.1, 0, 0.3, 0.5], [1.2, 0.6, 1]);
    return { baum: [[a, 120, 0.8, 1.7], [b, 70, 0.8, 1.5]], klein: [[fels, 34, 0.3, 0.8]], streu: [[halm, 420, 0.6, 1.1], [bluete, 80, 0.7, 1.2]] };
  },
  wasser() { // Eisnadeln: ein Faden, der einen viel zu großen Kristall trägt
    const eis = (c, c2) => { const b = stiel(new Bau(), 1.7, '#8a94aa'); b.dazu(new THREE.OctahedronGeometry(0.42, 0), c, [0, 2.6, 0, 0, 0.5, 0.06], [1, 2.6, 1]); b.dazu(new THREE.OctahedronGeometry(0.2, 0), c2, [0.3, 1.95, 0, 0, 0, -0.5], [1, 2.2, 1]); return b; };
    const a = eis('#bccede', '#d4e0ea'), b = eis('#c8c8de', '#dcdcea');
    const halm = new Bau().dazu(new THREE.ConeGeometry(0.03, 0.5, 3, 1, true), '#aab4c4', [0, 0.25, 0, 0, 0, 0.14]).dazu(new THREE.ConeGeometry(0.025, 0.36, 3, 1, true), '#c2cad6', [0.08, 0.17, 0.02, 0, 0, -0.45]);
    const wehe = flach(new Bau(), 0.34, '#eef2f6', [0, 0, 0], [1.8, 0.4, 1.2]);
    const fels = flach(new Bau(), 0.4, '#a8b2c4', [0, 0.1, 0, 0.3, 0.5], [1.2, 0.6, 1]);
    return { baum: [[a, 100, 0.7, 1.6], [b, 60, 0.7, 1.4]], klein: [[fels, 34, 0.3, 0.8]], streu: [[wehe, 260, 0.6, 1.4], [halm, 240, 0.6, 1.1]] };
  },
  feuer() { // Dornspindeln: ein dürrer Stamm mit riesigem Haken
    const haken = (c) => { const b = stiel(new Bau(), 2.2, '#5c484a', 0.04, 0.05); const p = [[0, 2.2], [0.2, 2.75], [0.7, 2.95], [1.1, 2.7], [1.15, 2.25]];
      for (let i = 0; i < p.length - 1; i++) { const [x1, y1] = p[i], [x2, y2] = p[i + 1], dx = x2 - x1, dy = y2 - y1, r = 0.16 * (1 - i * 0.22); b.dazu(new THREE.CylinderGeometry(r * 0.66, r, Math.hypot(dx, dy) * 1.12, 3, 1, true), c, [(x1 + x2) / 2, (y1 + y2) / 2, 0, 0, 0, -Math.atan2(dx, dy)]); } return b; };
    const a = haken('#6e5658'), b = haken('#8c6660');
    const basalt = new Bau().dazu(new THREE.CylinderGeometry(0.2, 0.24, 0.9, 5), '#7c686a', [0, 0.45, 0]).dazu(new THREE.CylinderGeometry(0.16, 0.19, 0.5, 5), '#8e7876', [0.32, 0.25, 0.1]);
    const brocken = flach(new Bau(), 0.1, '#705c5e', [0, 0.04, 0]);
    const glimm = stiel(new Bau(), 0.4, '#5c484a', 0, 0.012); flach(glimm, 0.07, '#c88468', [0, 0.45, 0]);
    return { baum: [[a, 110, 0.7, 1.5], [b, 60, 0.7, 1.4]], klein: [[basalt, 36, 0.4, 0.9]], streu: [[brocken, 420, 0.6, 1.5], [glimm, 90, 0.7, 1.2]] };
  },
  luft(g) { // Windräder des Himmels: endlose Stiele mit Wolkenballen
    const wolke = (c) => { const b = stiel(new Bau(), 2.6, '#9a94a6', -0.05, 0.028); flach(b, 0.62, c, [0.14, 2.75, 0], [1.5, 0.7, 1]); flach(b, 0.42, c, [-0.5, 2.65, 0.1], [1.3, 0.7, 1]); flach(b, 0.36, c, [0.45, 3.0, -0.05], [1.2, 0.8, 1]); return b; };
    const a = wolke('#eceaf0'), b = wolke('#dcdce8');
    const fahne = stiel(new Bau(), 1.6, '#9a8e88', 0, 0.018).dazu(new THREE.ConeGeometry(0.16, 1.1, 3, 1, true), '#c8ac94', [0.56, 1.5, 0, 0, 0, -1.62], [1, 1, 0.12]);
    const gras = new Bau().dazu(new THREE.ConeGeometry(0.03, 0.62, 3, 1, true), '#b0b098', [0.04, 0.3, 0, 0, 0, -0.4]).dazu(new THREE.ConeGeometry(0.025, 0.48, 3, 1, true), '#c4c2a8', [0.14, 0.2, 0.03, 0, 0, -0.75]);
    const fels = flach(new Bau(), 0.4, '#b4b0c0', [0, 0.1, 0, 0.3, 0.5], [1.2, 0.6, 1]);
    return { baum: [[a, 80, 0.7, 1.4], [b, 50, 0.7, 1.3]], klein: [[fels, 34, 0.3, 0.8], [fahne, 9, 0.8, 1.1]], streu: [[gras, 520, 0.6, 1.2]] };
  },
  schatten(g) { // Schneckenranken: ein Faden, der sich riesig einrollt
    const ranke = (c, licht) => { const b = stiel(new Bau(), 1.8, '#564a68', 0, 0.045);
      let x = 0, y = 1.8, w = 0; for (let i = 0; i < 11; i++) { const l = 0.42 * (1 - i * 0.065), r = 0.13 * (1 - i * 0.08), x2 = x + Math.sin(w) * l, y2 = y + Math.cos(w) * l; b.dazu(new THREE.CylinderGeometry(r * 0.85, r, l * 1.2, 3, 1, true), c, [(x + x2) / 2, (y + y2) / 2, 0, 0, 0, -w]); x = x2; y = y2; w += 0.62; }
      if (licht) flach(b, 0.09, licht, [x, y, 0]); return b; };
    const a = ranke('#6a5a84'), b = ranke('#7c6690', '#c0a4d8');
    const splitter = new Bau().dazu(new THREE.OctahedronGeometry(0.13, 0), '#8a78a8', [0, 0.35, 0, 0, 0, 0.2], [1, 2.8, 1]);
    const fels = flach(new Bau(), 0.4, '#665c7a', [0, 0.1, 0, 0.3, 0.5], [1.2, 0.6, 1]);
    const halm = new Bau().dazu(new THREE.ConeGeometry(0.03, 0.55, 3, 1, true), '#665878', [0, 0.27, 0, 0, 0, 0.25]).dazu(new THREE.ConeGeometry(0.025, 0.4, 3, 1, true), '#7a6a8c', [0.1, 0.18, 0.03, 0, 0, -0.5]);
    return { baum: [[a, 90, 0.7, 1.5], [b, 70, 0.7, 1.4]], klein: [[fels, 34, 0.3, 0.8]], streu: [[halm, 360, 0.6, 1.1], [splitter, 60, 0.6, 1.2]] };
  },
};

function streue(gruppe, geo, orte, schatten = true, mat = PAPIER) {
  const o = new THREE.InstancedMesh(geo, mat, orte.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), auf = new THREE.Vector3(0, 1, 0), f = new THREE.Color();
  orte.forEach((p, i) => {
    q.setFromAxisAngle(auf, p.d);
    o.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, p.y ?? hoehe(p.x, p.z), p.z), q, new THREE.Vector3(p.g, p.g * (p.h || 1), p.g)));
    o.setColorAt(i, f.setRGB(p.f, p.f, p.f * (0.94 + zufall() * 0.12)));
  });
  o.castShadow = schatten; o.receiveShadow = true; gruppe.add(o);
  return o;
}
const figur = (gruppe, bau, mat, schatten) => { const g = bau.fertig(); if (!g) return null; const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = schatten; gruppe.add(o); return o; };

// ---------- Portal der Horde ----------
function portal(thema, ort, strudel) {
  const [hell, dunkel, glut, wirbel] = thema.portal, po = new Bau(), pg = new Bau(), g = new THREE.Group();
  for (let i = 0; i < 11; i++) { const a = -0.35 + i / 10 * 3.84; po.stein(0.4, i % 2 ? hell : dunkel, [0, 1.35 + Math.sin(a) * 1.45, Math.cos(a) * 1.45]).spitze(0.09, 0.45, dunkel, 0, 1.35 + Math.sin(a) * 1.9, Math.cos(a) * 1.9, Math.PI / 2 - a); }
  for (const z of [-1.6, 1.6]) po.spitze(0.2, 1.5, dunkel, 0, 0.75, z * 1.25, 0, 0, 0.1).stein(0.55, dunkel, [0, 0.15, z]).stein(0.3, hell, [0.4, 0.1, z * 1.15]);
  for (const a of [0.3, 1, 1.57, 2.14, 2.84]) pg.kasten(0.08, 0.3, 0.1, glut, 0.4, 1.35 + Math.sin(a) * 1.45, Math.cos(a) * 1.45);
  figur(g, po, PAPIER, true); figur(g, pg, GLUT, false);
  const s = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3(...wirbel) } }, side: THREE.DoubleSide, transparent: true,
    vertexShader: 'varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 u; uniform float t; uniform vec3 c; void main(){ float r=length(u), a=atan(u.y,u.x); float w=sin(a*3.+r*9.-t*3.)*.5+.5; float v=sin(a*5.-r*14.+t*2.)*.5+.5; vec3 f=mix(c*.06,c,w*r); f+=(c+.35)*pow(v,5.)*r*1.6; gl_FragColor=vec4(f,smoothstep(1.,.86,r));\n#include <colorspace_fragment>\n}',
  }));
  s.rotation.y = Math.PI / 2; s.position.y = 1.4; g.add(s); strudel.push(s);
  g.position.set(ort.x - 0.3 * Math.sign(ort.dx), TAL, ort.z); g.rotation.y = -Math.atan2(ort.dz, ort.dx);
  return g;
}

// ---------- Festung: Tor mit Türmen, dahinter der Runenstein, den es zu schützen gilt ----------
function festung(thema) {
  const f = new Bau(), fg = new Bau(), { stein: S, dunkel: D, dach: DACH, kristall } = thema;
  for (const x of [-1.35, 1.35]) {
    f.eckig(0.62, 0.72, 2.3, 8, S, x, 1.15, 0).eckig(0.76, 0.66, 0.28, 8, D, x, 2.35, 0).eckig(0.74, 0.8, 0.22, 8, D, x, 0.11, 0).spitze(0.82, 1.15, DACH, x, 3.05, 0).rohr(0.02, 0.02, 0.6, D, x, 3.85, 0).kasten(0.42, 0.24, 0.02, '#d9a83c', x + 0.22, 4, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; f.kasten(0.16, 0.18, 0.16, S, x + Math.cos(a) * 0.66, 2.56, Math.sin(a) * 0.66, 0, -a); }
    fg.kasten(0.16, 0.3, 0.06, '#ffd27a', x, 1.5, -0.66).kasten(0.1, 0.18, 0.06, '#ffd27a', x, 0.85, -0.7);
  }
  f.kasten(1.7, 0.55, 0.6, S, 0, 2.05, 0).kasten(1.9, 0.14, 0.74, D, 0, 2.38, 0).kasten(0.5, 0.6, 0.04, '#8a2f2a', 0, 1.7, -0.33).spitze(0.16, 0.24, '#d9a83c', 0, 1.74, -0.37, Math.PI);
  for (const x of [-0.6, -0.2, 0.2, 0.6]) f.kasten(0.24, 0.2, 0.7, S, x, 2.54, 0);
  for (const s of [-1, 1]) { f.kasten(2.6, 1.35, 0.45, S, s * 3.1, 0.67, 0.35, 0, s * 0.18).kasten(2.7, 0.12, 0.6, D, s * 3.1, 1.4, 0.35, 0, s * 0.18).eckig(0.4, 0.46, 1.8, 6, S, s * 4.45, 0.9, 0.65).spitze(0.52, 0.7, DACH, s * 4.45, 2.15, 0.65); for (let i = 0; i < 4; i++) f.kasten(0.32, 0.24, 0.5, S, s * (2.1 + i * 0.66), 1.55, 0.35 - (i - 1.5) * 0.12, 0, s * 0.18); }
  f.eckig(0.9, 1.1, 0.4, 8, D, 0, 0.2, 2).eckig(0.65, 0.75, 0.2, 8, S, 0, 0.5, 2);
  fg.kristall(0.42, 1.9, kristall, 0, 1.65, 2).ring(0.7, 0.035, kristall, 0, 1.4, 2, Math.PI / 2);
  const fest = new THREE.Group(); figur(fest, f, PAPIER, true); figur(fest, fg, GLUT, false);
  return fest;
}

// ---------- Boden aus gefalteten Dreiecken ----------
function papierBoden(thema) {
  const FLAECHEN = thema.flaechen.map((c) => new THREE.Color(c));
  const [PAPPE, PAPPE2] = thema.pappe.map((c) => new THREE.Color(c)), TALF = new THREE.Color(thema.tal);
  const ds = 0.55, nx = Math.round(GR.b / ds), nz = Math.round(GR.t / ds), pkt = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    let x = -GR.b / 2 + i * ds + (j % 2 ? ds / 2 : 0), z = -GR.t / 2 + j * ds;
    const h0 = hoehe(x, z), flach = h0 > -0.05 || h0 < -1.95;
    if (flach) { x += (zufall() - 0.5) * ds * 0.3; z += (zufall() - 0.5) * ds * 0.3; }
    let h = hoehe(x, z);
    h += h > -0.05 ? (rauschen(x * 0.7, z * 0.7) - 0.5) * 0.16 : 0; // sanfte Knicke
    pkt.push([x, h, z]);
  }
  const ort = [], farbe = [], f = new THREE.Color();
  const dreieck = (a, b, c) => {
    const m = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3), steil = Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]);
    if (steil > 0.6) f.copy(Math.floor(m[1] * 7) % 2 ? PAPPE : PAPPE2);
    else if (m[1] < -1.5) f.copy(TALF);
    else f.copy(FLAECHEN[Math.floor(Math.min(0.999, rauschen(m[0] * 0.28 + 5, m[2] * 0.28) * 1.25 - 0.1 + zufall() * 0.12) * 6 + 6) % 6]);
    f.multiplyScalar(0.95 + zufall() * 0.1);
    for (const p of [a, b, c]) { ort.push(...p); farbe.push(f.r, f.g, f.b); }
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const p = (u, v) => pkt[(j + v) * (nx + 1) + i + u];
    if (j % 2) { dreieck(p(0, 0), p(0, 1), p(1, 1)); dreieck(p(0, 0), p(1, 1), p(1, 0)); } else { dreieck(p(0, 0), p(0, 1), p(1, 0)); dreieck(p(1, 0), p(0, 1), p(1, 1)); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(ort, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(farbe, 3));
  geo.setAttribute('kante', new THREE.BufferAttribute(new Float32Array(ort.length).fill(9), 3));
  geo.computeVertexNormals();
  const o = new THREE.Mesh(geo, PAPIER); o.receiveShadow = true;
  return o;
}

/** Band aus Papierstreifen entlang eines Weges. seiten: liefert die beiden Ränder an Wegpunkt i. */
function band(pfad, rand, farbe, gut) {
  const ort = [], bunt = [], f = new THREE.Color();
  let vor = null, k = 0;
  for (let i = 1; i < pfad.length - 1; i += 2) {
    const a = pfad[i - 1], b = pfad[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
    const jetzt = rand(pfad[i], nx, nz, k++);
    if (vor && (!gut || gut(vor, jetzt))) {
      const [p, q] = vor, [r, s] = jetzt; f.set(farbe(k)).multiplyScalar(0.95 + zufall() * 0.1);
      for (const v of [p, q, r, q, s, r]) { ort.push(...v); bunt.push(f.r, f.g, f.b); }
    }
    vor = jetzt;
  }
  return ort.length ? falte(new Float32Array(ort), new Float32Array(bunt)) : null;
}

// ---------- Die ganze Welt ----------
export function baueWelt(szene, welt) {
  saat = 4242 + welt * 977;
  const d = WELTEN[welt], thema = THEMEN[d.id], kart = karte(welt), g = new THREE.Group(); szene.add(g);
  const wegPunkte = [], pfade = [];
  for (const w of kart.wege) { const l = []; for (let s = -1.5; s < w.laenge + 0.6; s += 0.3) { const p = punktAuf(w, Math.max(0, s)); l.push(s < 0 ? { x: p.x + p.dx * s, z: p.z + p.dz * s } : p); } pfade.push(l); wegPunkte.push(...l); }
  rechneHoehen(thema, kart, wegPunkte);

  szene.background = new THREE.Color(thema.himmel); szene.fog = new THREE.Fog(thema.himmel, 60, 160);
  RAND.value.set(thema.rand);
  g.add(new THREE.HemisphereLight(thema.hemi[0], thema.hemi[1], thema.hemi[2]));
  const sonne = new THREE.DirectionalLight(...thema.sonne);
  sonne.position.set(-11, 21, 9); sonne.castShadow = true;
  const s = sonne.shadow; s.mapSize.set(2048, 2048); s.camera.left = -27; s.camera.right = 27; s.camera.top = 20; s.camera.bottom = -20; s.camera.near = 2; s.camera.far = 66; s.bias = -0.0006; s.normalBias = 0.03;
  g.add(sonne);

  const boden = papierBoden(thema); g.add(boden);
  const wasser = fluss(thema); g.add(wasser);

  const ort = (x, z, gr, mehr) => ({ x, z, g: gr, d: zufall() * 6.283, f: 0.82 + zufall() * 0.34, ...mehr });
  const ferne = (x, z) => kart.portale.every((q) => Math.hypot(x - q.x, z - q.z) > 2.6) && Math.hypot(x - kart.fest.x, z - kart.fest.z) > 5.6;

  const lege = (geo, schatten = true) => { if (!geo) return; const o = new THREE.Mesh(geo, PAPIER); o.castShadow = schatten; o.receiveShadow = true; g.add(o); };
  const frei2 = (p) => wegPunkte.every((q) => Math.hypot(q.x - p[0], q.z - p[2]) > 1.36) && Math.hypot(p[0] - kart.fest.x, p[2] - kart.fest.z) > 3.2 && kart.portale.every((q) => Math.hypot(p[0] - q.x, p[2] - q.z) > 1.7);
  pfade.forEach((pfad, nr) => {
    // Weg: zwei Lagen gerissenes Packpapier
    const streifen = (breit, y, c) => band(pfad, (p, ux, uz) => { const w1 = breit + zufall() * 0.2, w2 = breit + zufall() * 0.2; return [[p.x + ux * w1, TAL + y, p.z + uz * w1], [p.x - ux * w2, TAL + y, p.z - uz * w2]]; }, (k) => c[k % c.length]);
    lege(streifen(1.2, 0.04 + nr * 0.002, [thema.weg[0]]), false); lege(streifen(0.68, 0.075 + nr * 0.002, [thema.weg[1]]), false);
    for (const r of [-1, 1]) {
      const fuss = (p, ux, uz, k) => { const d = 1.5 + (k % 2) * 0.22; return [[p.x + ux * r * d, TAL, p.z + uz * r * d], [p.x + ux * r * (d + 0.06), 0.05, p.z + uz * r * (d + 0.06)]]; };
      lege(band(pfad, fuss, (k) => thema.wand[k % 2], (a, b) => frei2(a[0]) && frei2(b[0])));
      const lippe = (p, ux, uz, k) => { const d = 1.56 + (k % 2) * 0.22, a = 2.12 + zufall() * 0.12; return [[p.x + ux * r * d, 0.09, p.z + uz * r * d], [p.x + ux * r * a, 0.07, p.z + uz * r * a]]; };
      lege(band(pfad, lippe, (k) => thema.flaechen[k % 2 ? 3 : 1], (a, b) => frei2(a[0]) && frei2(b[0])), false);
    }
  });

  // Bewuchs: dicht am Rand, licht im Feld
  const glueh = [], deko = DEKO[d.id](glueh);
  const frei = (x, z, w, pl) => hoehe(x, z) > -0.6 && ferne(x, z) && kart.plaetze.every(([a, b]) => Math.hypot(a - x, b - z) > pl) && nah[Math.round((z + GR.t / 2) * RN) * rb + Math.round((x + GR.b / 2) * RN)] > w;
  const orte = (n, bx, bz, gut, g0, g1) => { const l = []; for (let i = 0; i < n * 14 && l.length < n; i++) { const x = (zufall() - 0.5) * bx, z = (zufall() - 0.5) * bz; if (gut(x, z)) l.push(ort(x, z, g0 + zufall() * (g1 - g0))); } return l; };
  const aussen = (x, z) => Math.abs(x) > 22 || Math.abs(z) > 10.8;
  const paare = new Map(glueh);
  const setze = (bau, liste, schatten) => {
    const geo = bau.fertig(); streue(g, geo, liste, schatten);
    const leucht = paare.get(bau); if (leucht) streue(g, (leucht.geo ??= leucht.fertig()), liste, false, GLUT);
  };
  const alle = new Map(), sammle = (bau, liste, schatten) => { const v = alle.get(bau) || { liste: [], schatten }; v.liste.push(...liste); alle.set(bau, v); };
  for (const [bau, n, g0, g1] of deko.baum) sammle(bau, orte(n, 88, 64, (x, z) => aussen(x, z) && frei(x, z, 2, 2), g0, g1), true);
  for (const [bau, n, g0, g1] of deko.klein) sammle(bau, orte(n, 46, 23, (x, z) => frei(x, z, 2.4, 1.55), g0, g1), true);
  for (const [bau, n, g0, g1] of deko.streu) sammle(bau, orte(n, 56, 30, (x, z) => frei(x, z, 2.05, 0.95), g0, g1), false);
  for (const [bau, v] of alle) setze(bau, v.liste, v.schatten);

  // Schwebende Inseln über dem Abgrund
  const inseln = [];
  if (thema.abgrund) {
    const stein = new Bau().stein(0.8, thema.wand[1], [0, -0.5, 0], [1.3, 1.1, 1.1]).spitze(0.6, 1.4, thema.wand[0], 0.1, -1.5, 0, Math.PI).stein(0.6, thema.flaechen[0], [0, 0.15, 0], [1.6, 0.4, 1.4]).fertig();
    for (let i = 0; i < 60 && inseln.length < 14; i++) {
      const x = (zufall() - 0.5) * 66, z = (zufall() - 0.5) * 42; if (hoehe(x, z) > -8) continue;
      const o = new THREE.Mesh(stein, MATT); o.position.set(x, -2 - zufall() * 2.5, z); o.scale.setScalar(0.5 + zufall() * 1.1); o.castShadow = true; g.add(o); inseln.push({ o, y: o.position.y, w: zufall() * 6.28 });
    }
  }

  const strudel = [];
  for (const q of kart.portale) g.add(portal(thema, q, strudel));
  const fest = festung(thema); fest.scale.setScalar(1.15); fest.position.set(kart.fest.x, TAL, kart.fest.z); g.add(fest);

  // Runenkreise auf den Bauplätzen: Sockel, Steinring und ein leuchtendes Zeichen darin
  const ring = new Bau().eckig(0.92, 0.95, 0.16, 10, thema.wand[0], 0, 0.02, 0).eckig(0.74, 0.76, 0.07, 10, thema.platte, 0, 0.12, 0);
  streue(g, ring.fertig(), kart.plaetze.map(([x, z], i) => ({ x, z, g: 1, y: 0.02, d: i, f: 1 })), true);
  const raute = new Bau();
  for (const [x1, y1, x2, y2] of RUNEN.leer) { const dx = x2 - x1, dy = y2 - y1; raute.kasten(Math.hypot(dx, dy) * 0.72 + 0.05, 0.02, 0.085, '#ffffff', ((x1 + x2) / 2 - 0.5) * 0.72, 0, ((y1 + y2) / 2 - 0.5) * 0.72, 0, -Math.atan2(dy, dx)); }
  const rauteGeo = raute.fertig();
  const zeichen = kart.plaetze.map(([x, z]) => { const o = new THREE.Mesh(rauteGeo, new THREE.MeshBasicMaterial({ color: thema.kristall, transparent: true })); o.position.set(x, 0.185, z); g.add(o); return o; });

  const luft = wetter(thema.wetter); g.add(luft);

  return {
    nr: welt, gruppe: g, sonne, zeichen, boden, thema, karte: kart,
    /** Jedes Bild: Wirbel, Flüssigkeit, Wetter, Inseln und Nebel bewegen. weite = Abstand der Kamera */
    tick(zeit, weite, hoeheBild) {
      for (const q of strudel) q.material.uniforms.t.value = zeit;
      wasser.material.uniforms.t.value = zeit; luft.material.uniforms.t.value = zeit; luft.material.uniforms.gross.value = hoeheBild / 800;
      for (const i of inseln) i.o.position.y = i.y + Math.sin(zeit * 0.5 + i.w) * 0.25;
      // Der Nebel wandert mit dem Zoom mit, sonst versinkt ganz rausgezoomt alles im Dunkeln
      szene.fog.near = weite + 14; szene.fog.far = weite * 1.6 + 60;
    },
    weg() {
      szene.remove(g);
      g.traverse((o) => { if (o.isMesh || o.isPoints) { o.geometry.dispose(); if (o.material !== MATT && o.material !== GLUT) { o.material.map?.dispose(); o.material.emissiveMap?.dispose(); o.material.dispose(); } } });
      sonne.shadow.map?.dispose();
    },
  };
}

// ---------- Kamera ----------
// Quer schaut sie von Süden, hochkant von Osten: So passt das lange Feld auch auf ein Handy im Hochformat.
// Die Karte ist größer als das Bild: schieben, zoomen, oder die Kamera folgt dem Helden.
// Wer über die nächste Stufe hinaus hineinzoomt, landet in der Heldensicht: schräg hinter dem Helden (dritte Person).
const ORT = new THREE.Vector3(), ZIEL = new THREE.Vector3(), HIN = new THREE.Vector3();
export class Blick {
  constructor() { this.kamera = new THREE.PerspectiveCamera(30, 1, 1, 500); this.mitte = new THREE.Vector3(); this.ganz = new THREE.Vector3(); this.weite = 40; this.weit = 60; this.zoom = 0.62; this.hoch = false; this.wackel = 0;
    this.nahsicht = false; this.abstand = 6; this.misch = 0; this.druck = 0; this.dreh = Math.PI; this.held = { x: 0, y: 0, z: 0 }; this.hindernisse = []; this.hebung = 0; }
  /** Rechnet aus, wie weit weg das ganze Feld in das freie Rechteck passt (rand in Pixeln). */
  passe(b, h, rand) {
    const k = this.kamera, v = new THREE.Vector3(), merk = this.mitte.clone(), sicht = this.misch;
    this.misch = 0; // gemessen wird immer in der Draufsicht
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
    this.weit = this.weite; this.ganz.copy(this.mitte); this.mitte.copy(merk); this.kleinste = Math.min(0.75, 19 / this.weit); this.misch = sicht; this.zoome(1);
  }
  get neigung() { return this.hoch ? 1.02 : 0.9; }
  zoome(f) {
    if (this.nahsicht) { // näher heran oder wieder hinaus aus der Heldensicht
      this.abstand = Math.max(3.2, this.abstand * f ** 0.8); if (this.abstand > 8.5) { this.nahsicht = false; this.abstand = 6; }
      return;
    }
    const k = this.kleinste || 0.3;
    // Ganz nah dran: erst ein kleines Stück weiter drehen, dann geht es in die Heldensicht
    this.druck = f < 1 && this.zoom <= k + 1e-4 ? this.druck - Math.log(f) : 0;
    if (this.druck > 0.16) { this.heldensicht(true); return; }
    this.zoom = Math.max(k, Math.min(1, this.zoom * f)); this.weite = this.weit * this.zoom; this.schiebe(0, 0);
  }
  heldensicht(an = !this.nahsicht) {
    if (an && !this.nahsicht) { this.abstand = 6; this.dreh = this.held.blick ?? Math.PI; }
    this.nahsicht = an; this.druck = 0;
  }
  /** Jedes Bild: weicher Übergang, die Kamera dreht sich beim Laufen langsam hinter den Helden. */
  begleite(held, dt, sofort = false) {
    this.held = held; this.misch = sofort ? +this.nahsicht : this.misch + (+this.nahsicht - this.misch) * (1 - Math.exp(-dt * 5));
    if (this.nahsicht && held.geht) this.dreh += Math.sin(held.blick - this.dreh) * Math.min(1, dt * 1.5);
  }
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
    k.lookAt(this.mitte.x + zx, 0, this.mitte.z + zz);
    let m = this.misch; if (m < 0.001) m = 0; m = m * m * (3 - 2 * m);
    const fov = 30 + m * (this.hoch ? 32 : 18), nahe = m > 0.5 ? 0.25 : 1;
    if (m > 0) {
      // Hinter dem Helden, etwas über Kopfhöhe. Steht dort ein Turm, geht die Kamera darüber.
      const h = this.held, vx = Math.sin(this.dreh), vz = Math.cos(this.dreh), a2 = this.abstand;
      const px = h.x - vx * a2, pz = h.z - vz * a2;
      let dach = 0; for (const t of this.hindernisse) if (Math.hypot(t.x - (px + h.x) / 2, t.z - (pz + h.z) / 2) < a2 / 2 + 0.3 && Math.abs((t.x - h.x) * vz - (t.z - h.z) * vx) < 1.1) dach = Math.max(dach, t.hoch);
      this.hebung += (Math.max(0, dach + 0.9 - (h.y + 0.9 + a2 * 0.42)) - this.hebung) * 0.08;
      ORT.set(px + zx, h.y + 0.9 + a2 * 0.42 + this.hebung, pz + zz); ZIEL.set(h.x + vx * 2.2, h.y + 1.05 - this.hebung * 0.5, h.z + vz * 2.2);
      k.position.lerp(ORT, m); HIN.set(this.mitte.x, 0, this.mitte.z).lerp(ZIEL, m); k.lookAt(HIN);
    }
    if (k.fov !== fov || k.near !== nahe) { k.fov = fov; k.near = nahe; k.updateProjectionMatrix(); }
    k.updateMatrixWorld();
  }
  /** Stick nach Bildrichtung: rechts im Bild ist rechts. */
  richtung(x, y) {
    if (!this.nahsicht) return this.hoch ? { x: y, z: -x } : { x, z: y };
    const vx = Math.sin(this.dreh), vz = Math.cos(this.dreh); return { x: -vz * x - vx * y, z: vx * x - vz * y };
  }
}
