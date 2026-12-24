// Die Landschaften der fünf Welten: Boden, Felswände, Lava, Eis, Wolkenmeer, Bewuchs, Wetter,
// die Portale der Horde und die Festung. Dazu die Kamera.
import * as THREE from '../three.module.min.js';
import { WELTEN } from './daten.js';
import { karte, punktAuf } from './sim.js';
import { Bau, MATT, GLUT, RUNEN, RAND } from './figuren.js';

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
const THEMEN = {
  erde: {
    himmel: '#3b5478', hemi: ['#bcd4ff', '#5b5138', 1.45], sonne: ['#ffd6a0', 3.0], rand: '#ffb86a', leuchten: 0.75, ton: [1.04, 1.01, 0.96],
    boden: '#4d6b45', flecken: ['#59794a', '#445f43', '#66824b', '#3d5a47', '#75804a', '#4a6e52'], weg: ['#6a6656', '#5b5750', '#5f5340', '#8a7858'], halm: ['#9ab46a', '#2f473a'],
    wand: ['#86806f', '#6f6a60', '#958d78'], platte: '#a39a86', fluss: { art: 'wasser', farben: ['#12333c', '#2c6a72', '#a9f0e0'] }, becken: 0.66, berge: true,
    stein: '#a8a294', dunkel: '#7f7a70', dach: '#3c5f86', kristall: '#6ff0dc', portal: ['#4c4560', '#3a3450', '#c46bff', [0.5, 0.16, 1.0]], wetter: { art: 'blatt', farbe: '#d9a24a', n: 260 },
  },
  wasser: {
    himmel: '#5d7fa8', hemi: ['#e4f2ff', '#5a7390', 1.55], sonne: ['#fff0dc', 2.4], rand: '#9fe4ff', leuchten: 0.7, ton: [0.96, 1.01, 1.08],
    boden: '#c3d6e6', flecken: ['#e8f3fb', '#a9c2d8', '#d6e8f4', '#90acc6', '#f4faff', '#b4cade'], weg: ['#8ca2ba', '#6c84a0', '#56708c', '#7892ac'], halm: ['#ffffff', '#7d9ab4'],
    wand: ['#a8d4ea', '#7fb4d4', '#d8f0fa'], platte: '#c4e2f2', fluss: { art: 'eis', farben: ['#1c4a70', '#4f93bc', '#e8fbff'] }, becken: 0.55, berge: true,
    stein: '#b9c8d8', dunkel: '#8095ac', dach: '#2f6f9e', kristall: '#9be9ff', portal: ['#7f9ab8', '#54708f', '#7fe4ff', [0.2, 0.6, 1.0]], wetter: { art: 'schnee', farbe: '#ffffff', n: 1500 },
  },
  feuer: {
    himmel: '#3a1a1c', hemi: ['#ffb59a', '#3a2220', 1.25], sonne: ['#ff9a5a', 2.6], rand: '#ffb070', leuchten: 0.65, ton: [1.08, 0.97, 0.92],
    boden: '#33282a', flecken: ['#41302f', '#261e22', '#4d3630', '#1f191c', '#584038', '#2e2528'], weg: ['#4a3a38', '#3a2e30', '#57443c', '#6e5648'], halm: ['#7a5a4a', '#171214'],
    wand: ['#4a3a3c', '#352a2e', '#5a4440'], platte: '#6a5650', fluss: { art: 'lava', farben: ['#3a0904', '#e8420c', '#ffd85a'] }, becken: 0.52, berge: true, adern: '#ff5a14',
    stein: '#6e5a58', dunkel: '#44363a', dach: '#8a2f1c', kristall: '#ffb03a', portal: ['#4a2c2c', '#2e1a1c', '#ff7a2a', [1.0, 0.36, 0.05]], wetter: { art: 'glut', farbe: '#ff8a2a', n: 500 },
  },
  luft: {
    himmel: '#6f8fc4', hemi: ['#eaf2ff', '#6a6a88', 1.5], sonne: ['#fff4d0', 2.8], rand: '#fff0a0', leuchten: 0.7, ton: [1.0, 1.01, 1.06],
    boden: '#7d8c6a', flecken: ['#8e9c74', '#6a7a60', '#9aa482', '#5e6e5a', '#a8a888', '#74846c'], weg: ['#a09a8c', '#8a8478', '#97907e', '#bcb49c'], halm: ['#c8cc98', '#4a5a46'],
    wand: ['#8e8a9c', '#706c80', '#a8a4b4'], platte: '#d0c8b4', fluss: { art: 'wolken', farben: ['#5a76aa', '#b8c8e8', '#ffffff'] }, becken: 0.6, abgrund: true,
    stein: '#d0ccbc', dunkel: '#9a968a', dach: '#c9962c', kristall: '#ffe86a', portal: ['#8a86a0', '#5e5a74', '#ffe86a', [0.9, 0.75, 0.2]], wetter: { art: 'regen', farbe: '#cfe0ff', n: 700 },
  },
  schatten: {
    himmel: '#120c22', hemi: ['#a890e0', '#2a1c3c', 1.35], sonne: ['#c8a0ff', 2.3], rand: '#ffd8ff', leuchten: 0.7, ton: [1.02, 0.95, 1.1],
    boden: '#2b2340', flecken: ['#382c52', '#1f1930', '#44305c', '#241c38', '#31285044', '#3a2a48'], weg: ['#453a5c', '#372e4c', '#4c3c64', '#62507c'], halm: ['#8a6ab8', '#140e20'],
    wand: ['#453a62', '#322a4a', '#564676'], platte: '#6e5c8e', fluss: { art: 'leere', farben: ['#05020c', '#3a1670', '#d8a8ff'] }, becken: 0.55, abgrund: true, adern: '#9a4cff',
    stein: '#6a5e86', dunkel: '#443a5c', dach: '#4f2a86', kristall: '#d88aff', portal: ['#3a2a54', '#241a38', '#ff4ae0', [0.9, 0.15, 0.7]], wetter: { art: 'schweben', farbe: '#c99aff', n: 300 },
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
    const tal = 1 - glatt(1.15, 1.85, Math.min(weg, Math.hypot(x - kart.fest.x, z - kart.fest.z + 0.4) - 1.6));
    raster[k] = misch(h, TAL, tal);
  }
}
/** Höhe des Bodens: 0 auf den Felsen, TAL auf dem Weg. */
export function hoehe(x, z) {
  const u = Math.max(0, Math.min(rb - 1.01, (x + GR.b / 2) * RN)), v = Math.max(0, Math.min(rt - 1.01, (z + GR.t / 2) * RN)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * rb + i;
  return (raster[k] * (1 - a) + raster[k + 1] * a) * (1 - b) + (raster[k + rb] * (1 - a) + raster[k + rb + 1] * a) * b;
}

// ---------- Boden: gemaltes Bild von oben ----------
function bodenBild(thema, kart, wegPunkte) {
  const px = 24, c = document.createElement('canvas');
  c.width = 2048; c.height = 2048 * GR.t / GR.b;
  const k = c.getContext('2d'), m = c.width / GR.b, X = (x) => (x + GR.b / 2) * m, Z = (z) => (z + GR.t / 2) * m;
  k.fillStyle = thema.boden; k.fillRect(0, 0, c.width, c.height);
  const fleck = (x, y, r, f, a) => { const g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, f.slice(0, 7) + a); g.addColorStop(1, f.slice(0, 7) + '00'); k.fillStyle = g; k.fillRect(x - r, y - r, r * 2, r * 2); };
  for (let i = 0; i < 2600; i++) fleck(zufall() * c.width, zufall() * c.height, 10 + zufall() * 60, thema.flecken[Math.floor(zufall() * 6)], '77');
  const linie = (breite, farbe) => {
    k.strokeStyle = farbe; k.lineWidth = breite * m; k.lineJoin = 'round'; k.lineCap = 'round';
    for (const w of kart.wege) { k.beginPath(); for (let s = 0; s <= w.laenge; s += 0.3) { const p = punktAuf(w, s); k.lineTo(X(p.x), Z(p.z)); } k.stroke(); }
  };
  linie(4.7, thema.boden + '55'); linie(4.1, thema.weg[0]); linie(3.4, thema.weg[1]); linie(2.5, thema.weg[2]); linie(1.9, thema.weg[3]);
  for (const p of wegPunkte) for (let i = 0; i < 16; i++) {
    const x = p.x + (zufall() - 0.5) * 2.2, z = p.z + (zufall() - 0.5) * 2.2;
    k.fillStyle = [thema.weg[0], thema.weg[1], thema.weg[3]][Math.floor(zufall() * 3)] + 'aa'; k.beginPath(); k.ellipse(X(x), Z(z), 1 + zufall() * 3.4, 1 + zufall() * 2.4, zufall() * 3, 0, 7); k.fill();
  }
  for (const [x, z] of kart.plaetze) { fleck(X(x), Z(z), 1.35 * m, thema.weg[1], 'ee'); }
  for (let i = 0; i < 14000; i++) { const x = zufall() * c.width, y = zufall() * c.height; k.strokeStyle = thema.halm[zufall() > 0.5 ? 0 : 1] + '55'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(x, y); k.lineTo(x + zufall() * 4 - 2, y - 2 - zufall() * 5); k.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  // Glühende Risse (Feuer und Schatten)
  let glut = null;
  if (thema.adern) {
    const g = document.createElement('canvas'); g.width = c.width / 2; g.height = c.height / 2; const q = g.getContext('2d'), n = m / 2;
    q.fillStyle = '#000'; q.fillRect(0, 0, g.width, g.height); q.strokeStyle = thema.adern; q.lineCap = 'round'; q.shadowColor = thema.adern; q.shadowBlur = 5;
    for (let i = 0; i < 300; i++) {
      let x = (zufall() - 0.5) * 60, z = (zufall() - 0.5) * 36, a = zufall() * 6.283; const d = () => Math.min(...wegPunkte.map((p) => Math.hypot(p.x - x, p.z - z)));
      if (d() < 2.4 || kart.plaetze.some(([u, v]) => Math.hypot(u - x, v - z) < 1.3)) continue;
      q.lineWidth = 0.6 + zufall() * 1.8; q.beginPath(); q.moveTo((x + GR.b / 2) * n, (z + GR.t / 2) * n);
      for (let j = 0; j < 6; j++) { a += (zufall() - 0.5) * 1.8; x += Math.cos(a) * 0.4; z += Math.sin(a) * 0.4; if (d() < 2) break; q.lineTo((x + GR.b / 2) * n, (z + GR.t / 2) * n); }
      q.stroke();
    }
    glut = new THREE.CanvasTexture(g); glut.colorSpace = THREE.SRGBColorSpace;
  }
  return { bild: t, glut };
}

// ---------- Flüssigkeit in den Becken: Wasser, Eis, Lava, Wolken, Leere ----------
const RAUSCH = `float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+17.; a*=.5; } return s; }`;
const FLUSS = {
  wasser: 'vec2 q=p*.55; float a=fbm(q+vec2(t*.09,t*.05)), b=fbm(q*1.7-vec2(t*.07,-t*.04)); vec3 c=mix(c1,c2,a); float w=pow(1.-abs(a-b),14.); c+=c3*w*.55;',
  eis: 'vec2 q=p*.5; float a=fbm(q), r=pow(1.-abs(fbm(q*1.9+3.)-.5)*2.,22.); vec3 c=mix(c1,c2,a*1.3); c=mix(c,c3,r*.85); c+=c3*pow(n(p*5.+t*.3),18.)*1.6;',
  lava: 'vec2 q=p*.42; q+=vec2(fbm(q+t*.06), fbm(q+5.2-t*.05))*1.6; float a=fbm(q), r=pow(1.-abs(a-.5)*2.,3.); vec3 c=mix(c1,c2,smoothstep(.25,.75,fbm(q*1.6-t*.04))); c=mix(c,c3*1.25,r*r); c*=.72+.1*sin(t*1.7+a*14.);',
  wolken: 'vec2 q=p*.16; float a=fbm(q+vec2(t*.035,0.)), b=fbm(q*2.3+vec2(t*.06,t*.012)); float d=smoothstep(.36,.72,a*.65+b*.35); vec3 c=mix(c1,c2,d); c=mix(c,c3,smoothstep(.55,.95,d*b*1.8));',
  leere: 'vec2 q=p*.2; float a=atan(p.y,p.x), r=length(p); float w=fbm(q+vec2(cos(t*.07),sin(t*.05))*2.+fbm(q*2.-t*.03)); vec3 c=mix(c1,c2,smoothstep(.38,.78,w)); float st=step(.985,h(floor(p*5.))); c+=c3*st*(.6+.4*sin(t*3.+h(floor(p*5.))*40.))*2.2; c+=c3*pow(max(0.,sin(a*3.+r*.6-t*.5)),12.)*w*.2;',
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
const DEKO = {
  erde() {
    const tanne = new Bau().rohr(0.1, 0.15, 0.5, '#5a4230', 0, 0.25, 0).spitze(0.85, 1.2, '#2f5a4a', 0, 0.95, 0).spitze(0.66, 1.05, '#376a52', 0, 1.55, 0).spitze(0.44, 0.9, '#46795a', 0, 2.15, 0);
    const laub = new Bau().rohr(0.08, 0.14, 0.9, '#5a4230', 0, 0.45, 0).stein(0.6, '#b8783a', [0, 1.25, 0]).stein(0.42, '#d19545', [0.35, 1.5, 0.12]).stein(0.4, '#a5632f', [-0.33, 1.12, -0.1]).stein(0.3, '#e0ad50', [0.05, 1.75, -0.05]);
    const fels = new Bau().stein(0.5, '#7d818c', [0, 0.18, 0], [1.2, 0.8, 1]).stein(0.28, '#6a6e7a', [0.5, 0.08, 0.2]).kugel(0.2, '#5c7a4c', [-0.1, 0.5, 0], [1.7, 0.4, 1.4]);
    const gras = new Bau().spitze(0.05, 0.36, '#8aaa52', 0, 0.16, 0, 0.1).spitze(0.05, 0.3, '#6a8a48', 0.09, 0.13, 0.03, 0, 0, -0.35).spitze(0.05, 0.28, '#a8c060', -0.08, 0.12, 0.02, 0, 0, 0.4);
    const heide = new Bau().spitze(0.05, 0.26, '#5f7a48', 0, 0.12, 0).kugel(0.07, '#c870c0', [0, 0.27, 0]).kugel(0.055, '#e098d8', [0.1, 0.2, 0.03]).kugel(0.055, '#b060a8', [-0.09, 0.19, 0.04]);
    const pilz = new Bau().rohr(0.05, 0.08, 0.2, '#e8dcc0', 0, 0.1, 0).kugel(0.14, '#c8442e', [0, 0.22, 0], [1, 0.6, 1]).rohr(0.03, 0.04, 0.12, '#e8dcc0', 0.15, 0.06, 0.05).kugel(0.08, '#d8583a', [0.15, 0.13, 0.05], [1, 0.6, 1]);
    const saeule = new Bau().rohr(0.22, 0.26, 1.5, '#9a9484', 0, 0.75, 0).kasten(0.6, 0.18, 0.6, '#8a8474', 0, 1.55, 0).kasten(0.66, 0.2, 0.66, '#7a7466', 0, 0.08, 0).stein(0.2, '#8a8474', [0.5, 0.1, 0.3]).kugel(0.18, '#5c7a4c', [0.05, 1.66, 0], [1.6, 0.35, 1.5]);
    return { baum: [[tanne, 420, 0.9, 1.9], [laub, 110, 0.9, 1.6]], klein: [[tanne, 26, 0.5, 0.75], [fels, 70, 0.3, 0.85], [saeule, 9, 0.7, 1.1]], streu: [[gras, 900, 0.7, 1.3], [heide, 380, 0.8, 1.5], [pilz, 70, 0.7, 1.4]] };
  },
  wasser() {
    const tanne = new Bau().rohr(0.1, 0.15, 0.5, '#4a3a34', 0, 0.25, 0).spitze(0.85, 1.1, '#3a6272', 0, 0.95, 0).spitze(0.8, 0.45, '#f2f8ff', 0, 1.3, 0).spitze(0.62, 0.95, '#42707e', 0, 1.6, 0).spitze(0.56, 0.4, '#f8fcff', 0, 1.95, 0).spitze(0.4, 0.85, '#5a8a96', 0, 2.25, 0).spitze(0.3, 0.45, '#ffffff', 0, 2.5, 0);
    const eis = new Bau().kristall(0.22, 1.4, '#a8e4fa', 0, 0.55, 0).kristall(0.14, 0.9, '#7cc8ec', 0.28, 0.35, 0.1, 0, 0, -0.35).kristall(0.12, 0.7, '#d8f6ff', -0.25, 0.28, -0.08, 0, 0, 0.4);
    const fels = new Bau().stein(0.5, '#6a7e96', [0, 0.18, 0], [1.2, 0.8, 1]).kugel(0.34, '#f4faff', [-0.05, 0.48, 0], [1.6, 0.5, 1.4]).stein(0.24, '#596c84', [0.5, 0.08, 0.2]);
    const wehe = new Bau().kugel(0.3, '#eef7ff', [0, 0, 0], [1.8, 0.45, 1.2]).kugel(0.18, '#ffffff', [0.3, 0.06, 0.1], [1.4, 0.5, 1]);
    const halm = new Bau().spitze(0.03, 0.34, '#b8c8a8', 0, 0.16, 0, 0.1).spitze(0.03, 0.26, '#d8e0c8', 0.07, 0.12, 0.02, 0, 0, -0.4).spitze(0.03, 0.24, '#a8b498', -0.06, 0.11, 0, 0, 0, 0.4);
    const mann = new Bau().kugel(0.3, '#f4faff', [0, 0.25, 0]).kugel(0.2, '#ffffff', [0, 0.66, 0]).spitze(0.04, 0.2, '#ff8a2a', 0, 0.66, 0.24, Math.PI / 2).kugel(0.03, '#20242c', [0.07, 0.72, 0.17]).kugel(0.03, '#20242c', [-0.07, 0.72, 0.17]);
    return { baum: [[tanne, 430, 0.9, 1.9], [eis, 80, 1, 2.2]], klein: [[eis, 55, 0.5, 1.2], [fels, 75, 0.35, 0.9], [mann, 4, 0.8, 1]], streu: [[wehe, 420, 0.6, 1.5], [halm, 300, 0.7, 1.2]] };
  },
  feuer(g) {
    const tot = new Bau().rohr(0.07, 0.17, 1.3, '#241c1c', 0, 0.65, 0).rohr(0.04, 0.08, 0.8, '#2c2020', 0.22, 1.2, 0, 0, 0, -0.7).rohr(0.03, 0.06, 0.7, '#2c2020', -0.2, 1.4, 0.05, 0, 0, 0.8).rohr(0.02, 0.04, 0.45, '#2c2020', 0.02, 1.55, -0.1, -0.6);
    const basalt = new Bau().eckig(0.24, 0.26, 1.2, 6, '#3a3036', 0, 0.6, 0).eckig(0.22, 0.24, 0.75, 6, '#46383c', 0.38, 0.37, 0.12).eckig(0.2, 0.22, 0.45, 6, '#2e262c', -0.3, 0.22, 0.24).eckig(0.19, 0.21, 0.9, 6, '#403238', -0.18, 0.45, -0.34);
    const obsidian = new Bau().kristall(0.2, 1.1, '#1e1824', 0, 0.45, 0).kristall(0.14, 0.7, '#2a2032', 0.25, 0.28, 0.08, 0, 0, -0.4).kristall(0.1, 0.5, '#181420', -0.2, 0.2, 0, 0, 0, 0.45);
    const fels = new Bau().stein(0.5, '#4a3a3a', [0, 0.18, 0], [1.2, 0.8, 1]).stein(0.28, '#362a2e', [0.5, 0.08, 0.2]).stein(0.2, '#584240', [-0.45, 0.06, -0.15]);
    const brocken = new Bau().stein(0.11, '#2e2428', [0, 0.05, 0]).stein(0.07, '#46342e', [0.16, 0.03, 0.05]).stein(0.06, '#221c20', [-0.12, 0.03, 0.1]);
    const knochen = new Bau().rohr(0.025, 0.025, 0.45, '#d8ccb0', 0, 0.04, 0, 0, 0, Math.PI / 2).kugel(0.045, '#d8ccb0', [0.23, 0.04, 0]).kugel(0.045, '#d8ccb0', [-0.23, 0.04, 0]).kugel(0.11, '#e4d8bc', [0.05, 0.1, 0.22]).kugel(0.03, '#241c1c', [0.09, 0.12, 0.31]).kugel(0.03, '#241c1c', [0.01, 0.12, 0.31]);
    return { baum: [[tot, 200, 0.8, 1.7], [basalt, 240, 0.9, 2.4]], klein: [[basalt, 34, 0.5, 1], [obsidian, 40, 0.5, 1.1], [fels, 60, 0.35, 0.9]], streu: [[brocken, 700, 0.6, 1.5], [knochen, 50, 0.7, 1.1]] };
  },
  luft(g) {
    const kiefer = new Bau().rohr(0.07, 0.13, 1, '#6a5444', 0, 0.5, 0, 0, 0, 0.18).rohr(0.05, 0.08, 0.7, '#6a5444', -0.2, 1.2, 0, 0, 0, 0.45).kugel(0.42, '#4e7a5c', [-0.4, 1.62, 0], [1.7, 0.45, 1.2]).kugel(0.3, '#62906a', [0.12, 1.2, 0.1], [1.6, 0.45, 1.1]).kugel(0.28, '#74a074', [-0.18, 1.88, -0.08], [1.5, 0.45, 1]);
    const menhir = new Bau().eckig(0.16, 0.3, 1.5, 5, '#a8a4b4', 0, 0.75, 0, 0, 0, 0.05).stein(0.18, '#9894a4', [0.4, 0.1, 0.2]);
    const rune = new Bau().kasten(0.05, 0.4, 0.04, '#ffe86a', 0, 0.9, 0.24).kasten(0.2, 0.05, 0.04, '#ffe86a', 0.05, 1.02, 0.24, 0, 0, 0.6);
    const fahne = new Bau().rohr(0.025, 0.035, 1.5, '#5a4632', 0, 0.75, 0).kasten(0.55, 0.32, 0.02, '#e8b43a', 0.3, 1.3, 0).kasten(0.4, 0.1, 0.025, '#b8402e', 0.26, 1.3, 0).kugel(0.05, '#ffe86a', [0, 1.54, 0]);
    const fels = new Bau().stein(0.5, '#8a86a0', [0, 0.18, 0], [1.2, 0.8, 1]).stein(0.28, '#726e88', [0.5, 0.08, 0.2]).kugel(0.2, '#8a9a70', [-0.1, 0.5, 0], [1.7, 0.4, 1.4]);
    const gras = new Bau().spitze(0.04, 0.42, '#c8c488', 0, 0.18, 0, 0.1).spitze(0.04, 0.36, '#a8ac70', 0.09, 0.15, 0.03, 0, 0, -0.45).spitze(0.04, 0.32, '#dcd8a0', -0.08, 0.13, 0.02, 0, 0, 0.55);
    const blume = new Bau().spitze(0.025, 0.2, '#5f7a48', 0, 0.09, 0).kugel(0.05, '#fff6d0', [0, 0.2, 0]).kugel(0.04, '#ffd84a', [0.1, 0.15, 0.03]).kugel(0.04, '#ffffff', [-0.08, 0.14, 0.05]);
    g.push([menhir, rune]);
    return { baum: [[kiefer, 190, 0.8, 1.6]], klein: [[fels, 75, 0.3, 0.9], [menhir, 22, 0.7, 1.3], [fahne, 10, 0.8, 1.2]], streu: [[gras, 1100, 0.7, 1.4], [blume, 200, 0.8, 1.3]] };
  },
  schatten(g) {
    const kristall = new Bau().kristall(0.3, 2.4, '#5a3a8a', 0, 0.9, 0).kristall(0.2, 1.5, '#7a4ab0', 0.4, 0.55, 0.1, 0, 0, -0.4).kristall(0.16, 1.1, '#46306e', -0.36, 0.4, -0.1, 0, 0, 0.45);
    const kern = new Bau().kristall(0.08, 1.2, '#d88aff', 0, 0.95, 0.24);
    const dorn = new Bau().spitze(0.2, 1.5, '#221a36', 0, 0.7, 0, 0.05, 0, 0.15).spitze(0.12, 1, '#2e2248', 0.25, 0.45, 0.1, 0.2, 0, -0.5).spitze(0.1, 0.8, '#181228', -0.22, 0.35, -0.08, -0.2, 0, 0.6);
    const fels = new Bau().stein(0.5, '#453a62', [0, 0.18, 0], [1.2, 0.8, 1]).stein(0.28, '#302848', [0.5, 0.08, 0.2]);
    const pilzStiel = new Bau().rohr(0.03, 0.06, 0.32, '#8a78a8', 0, 0.16, 0).rohr(0.02, 0.04, 0.2, '#8a78a8', 0.16, 0.1, 0.05);
    const pilzHut = new Bau().kugel(0.1, '#2a8ab0', [0, 0.34, 0], [1, 0.45, 1]).kugel(0.06, '#a0408c', [0.16, 0.22, 0.05], [1, 0.45, 1]);
    const tentakel = new Bau().rohr(0.05, 0.12, 0.5, '#3a2458', 0, 0.25, 0, 0, 0, 0.2).rohr(0.03, 0.05, 0.4, '#4a2e6e', -0.14, 0.64, 0, 0, 0, 0.5).spitze(0.03, 0.28, '#6a3e96', -0.3, 0.92, 0, 0, 0, 0.9);
    g.push([kristall, kern], [pilzStiel, pilzHut]);
    return { baum: [[kristall, 190, 0.8, 1.9], [dorn, 200, 0.9, 2]], klein: [[kristall, 26, 0.4, 0.75], [fels, 60, 0.3, 0.9], [dorn, 30, 0.5, 0.9]], streu: [[pilzStiel, 260, 0.6, 1.4], [tentakel, 130, 0.6, 1.3]] };
  },
};

function streue(gruppe, geo, orte, schatten = true, mat = MATT) {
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
  figur(g, po, MATT, true); figur(g, pg, GLUT, false);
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
  const fest = new THREE.Group(); figur(fest, f, MATT, true); figur(fest, fg, GLUT, false);
  return fest;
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

  const bg = new THREE.PlaneGeometry(GR.b, GR.t, GR.b * 3, GR.t * 3); bg.rotateX(-Math.PI / 2);
  const p = bg.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, hoehe(p.getX(i), p.getZ(i)));
  bg.computeVertexNormals();
  // Steile Flanken werden felsig, Tiefen dunkler
  const nn = bg.attributes.normal, farben = new Float32Array(p.count * 3), felsig = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const tief = 1 - 0.55 * glatt(2.3, 7, -p.getY(i)) - 0.12 * glatt(0.3, 2, -p.getY(i)), h = tief * (0.9 + 0.2 * rauschen(p.getX(i) * 0.9, p.getZ(i) * 0.9));
    felsig[i] = glatt(0.08, 0.45, 1 - nn.getY(i)); farben.set([h, h, h], i * 3);
  }
  bg.setAttribute('color', new THREE.BufferAttribute(farben, 3)); bg.setAttribute('felsig', new THREE.BufferAttribute(felsig, 1));
  const bilder = bodenBild(thema, kart, wegPunkte);
  const erdreich = new THREE.MeshLambertMaterial({ map: bilder.bild, vertexColors: true, ...(bilder.glut ? { emissiveMap: bilder.glut, emissive: '#ffffff', emissiveIntensity: 1.6 } : {}) });
  erdreich.onBeforeCompile = (sh) => {
    sh.uniforms.felsFarbe = { value: new THREE.Color(thema.wand[1]) };
    sh.vertexShader = 'attribute float felsig; varying float vFelsig;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFelsig = felsig;');
    sh.fragmentShader = 'uniform vec3 felsFarbe; varying float vFelsig;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, felsFarbe * (0.75 + 1.2 * dot(diffuseColor.rgb, vec3(0.333))), vFelsig);');
  };
  const boden = new THREE.Mesh(bg, erdreich);
  boden.receiveShadow = true; g.add(boden);
  const wasser = fluss(thema); g.add(wasser);

  const ort = (x, z, gr, mehr) => ({ x, z, g: gr, d: zufall() * 6.283, f: 0.82 + zufall() * 0.34, ...mehr });
  const ferne = (x, z) => kart.portale.every((q) => Math.hypot(x - q.x, z - q.z) > 2.6) && Math.hypot(x - kart.fest.x, z - kart.fest.z) > 5.6;

  // Trittplatten auf dem Weg
  const platte = new Bau().dazu(new THREE.CylinderGeometry(0.3, 0.33, 0.09, 6), thema.platte, [0, 0.02, 0], [1.15, 1, 0.85]).fertig(), platten = [];
  for (const w of wegPunkte) for (let i = -1; i <= 1; i++) if (zufall() < 0.4) platten.push(ort(w.x + i * 0.46 * Math.abs(w.dz || 0) + (zufall() - 0.5) * 0.2, w.z + i * 0.46 * Math.abs(w.dx ?? 1) + (zufall() - 0.5) * 0.2, 0.6 + zufall() * 0.45, { y: TAL }));
  streue(g, platte, platten, false);

  // Felswände der Schlucht
  const wand = new Bau().stein(0.5, thema.wand[0], [0, 0, 0], [1, 1.75, 0.8]).stein(0.34, thema.wand[1], [0.4, -0.45, 0.12], [1, 1.3, 0.9]).stein(0.26, thema.wand[2], [-0.36, 0.42, 0.05]).stein(0.18, thema.wand[1], [0.2, 0.55, 0.18]).fertig(), waende = [];
  for (const pfad of pfade) for (let i = 1; i < pfad.length - 1; i++) for (const r of [-1, 1]) {
    const a = pfad[i - 1], b = pfad[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, ab = 1.55 + zufall() * 0.22, x = pfad[i].x - (b.z - a.z) / l * r * ab, z = pfad[i].z + (b.x - a.x) / l * r * ab;
    if ((i + r) % 2 === 0 && wegPunkte.every((q) => Math.hypot(q.x - x, q.z - z) > 1.45) && Math.hypot(x - kart.fest.x, z - kart.fest.z) > 3.2 && kart.portale.every((q) => Math.hypot(x - q.x, z - q.z) > 1.8)) waende.push(ort(x, z, 0.8 + zufall() * 0.35, { y: -0.98 - zufall() * 0.25, d: Math.atan2(b.x - a.x, b.z - a.z) + 1.571 + (zufall() - 0.5) * 0.7 }));
  }
  streue(g, wand, waende);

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
    const stein = new Bau().stein(0.8, thema.wand[1], [0, -0.5, 0], [1.3, 1.1, 1.1]).spitze(0.6, 1.4, thema.wand[0], 0.1, -1.5, 0, Math.PI).stein(0.6, thema.boden, [0, 0.15, 0], [1.6, 0.4, 1.4]).fertig();
    for (let i = 0; i < 60 && inseln.length < 14; i++) {
      const x = (zufall() - 0.5) * 66, z = (zufall() - 0.5) * 42; if (hoehe(x, z) > -8) continue;
      const o = new THREE.Mesh(stein, MATT); o.position.set(x, -2 - zufall() * 2.5, z); o.scale.setScalar(0.5 + zufall() * 1.1); o.castShadow = true; g.add(o); inseln.push({ o, y: o.position.y, w: zufall() * 6.28 });
    }
  }

  const strudel = [];
  for (const q of kart.portale) g.add(portal(thema, q, strudel));
  const fest = festung(thema); fest.scale.setScalar(1.15); fest.position.set(kart.fest.x, TAL, kart.fest.z); g.add(fest);

  // Runenkreise auf den Bauplätzen: Sockel, Steinring und ein leuchtendes Zeichen darin
  const ring = new Bau().eckig(0.86, 0.95, 0.12, 12, thema.wand[1], 0, -0.02, 0);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; ring.stein(0.13, thema.wand[i % 3 ? 0 : 2], [Math.cos(a) * 0.84, 0.06, Math.sin(a) * 0.84], [1.2, 0.9, 1]); }
  streue(g, ring.fertig(), kart.plaetze.map(([x, z], i) => ({ x, z, g: 1, y: 0, d: i, f: 1 })), true);
  const raute = new Bau();
  for (const [x1, y1, x2, y2] of RUNEN.leer) { const dx = x2 - x1, dy = y2 - y1; raute.kasten(Math.hypot(dx, dy) * 0.72 + 0.05, 0.02, 0.085, '#ffffff', ((x1 + x2) / 2 - 0.5) * 0.72, 0, ((y1 + y2) / 2 - 0.5) * 0.72, 0, -Math.atan2(dy, dx)); }
  const rauteGeo = raute.fertig();
  const zeichen = kart.plaetze.map(([x, z]) => { const o = new THREE.Mesh(rauteGeo, new THREE.MeshBasicMaterial({ color: thema.kristall, transparent: true })); o.position.set(x, 0.07, z); g.add(o); return o; });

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
