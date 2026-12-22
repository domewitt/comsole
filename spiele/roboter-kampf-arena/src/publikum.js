// Publikum der Hallen: src/ligen.js baut Tribünen und Plätze, hier entstehen die Leute darauf.
// - Comicfiguren (großer Kopf, Punktaugen, Mütze, Tuschelinie) als InstancedMesh: Tausende kosten fast nichts.
//   Wippen, Hüpfen und Arme hoch laufen im Vertex-Shader, jede Figur mit eigener Phase.
// - Fanblöcke in den Farben der Bots (fans()): Jeder Bot bekommt einen Abschnitt der Halle, dazu Schilder, Schals,
//   Fahnen und Schaumstoffhände mit seinem Namen und seinen Farben.
// - Kartenchoreo: In den großen Hallen hält die Stirnseite beim Einlauf und beim Sieg Pappen hoch – ein Motiv mit dem
//   Anfangsbuchstaben des eigenen Bots.
// - Dunkle Ränge in den größten Hallen: Man sieht nur Lichtkanten, Handylichter und Kamerablitze.
// - Jubel je Fanblock und Konfetti bei Krit- und Glückstreffern (treffer()).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const MAX_TEAMS = 6;

function zufallAus(saat) {
  let s = saat >>> 0 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function leinwand(w, h, malen) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Text so groß wie möglich in die Fläche setzen
function text(x, s, w, h, farbe, anteil = 0.6) {
  let g = Math.floor(h * anteil);
  do { x.font = `800 ${g}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; g -= 2; } while (x.measureText(s).width > w * 0.9 && g > 8);
  x.fillStyle = farbe; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(s, w / 2, h / 2 + h * 0.04);
}

const hell = (hex) => new THREE.Color(hex).getHSL({}).l > 0.62;

// ---------- Die Figur ----------
// aTeil: 0 Shirt, 1 Hose, 2 Haut, 3 Mütze, 4 Augen. aArm ±1 markiert Arm und Hand; sie drehen sich um die Schulter.
// Maße in Figur-Einheiten (1 ≈ Körpergröße eines Erwachsenen), skaliert mit M aus src/ligen.js.
const SCHULTER = [0.25, 1.0];
// grob: weniger Flächen für große Hallen – ab ein paar Metern sieht man den Unterschied nicht
function figurGeo(M, grob = false, schemen = false) {
  const teile = [], K = (r, l, a, b) => new THREE.CapsuleGeometry(r, l, grob ? 1 : a, grob ? Math.ceil(b * 0.6) + 1 : b), B = (r, a, b, ...rest) => new THREE.SphereGeometry(r, grob ? Math.ceil(a * 0.62) : a, grob ? Math.max(3, Math.ceil(b * 0.6)) : b, ...rest);
  const teil = (geo, t, arm = 0) => {
    if (schemen && (t === 1 || t > 2.5 || (t === 2 && arm))) return; // im Dunkeln sieht man nur Kopf, Rumpf und Arme
    const g = geo.toNonIndexed(), n = g.attributes.position.count;
    g.setAttribute('aTeil', new THREE.BufferAttribute(new Float32Array(n).fill(t), 1));
    g.setAttribute('aArm', new THREE.BufferAttribute(new Float32Array(n).fill(arm), 1));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'aTeil', 'aArm'].includes(k)) g.deleteAttribute(k);
    teile.push(g);
  };
  for (const sx of [-1, 1]) {
    teil(K(0.1, 0.3, 2, 7).translate(sx * 0.12, 0.25, 0), 1);
    teil(K(0.075, 0.3, 2, 6).rotateZ(sx * 0.35).translate(sx * 0.33, 0.8, 0), 0, sx);
    teil(B(0.085, 7, 5).translate(sx * 0.4, 0.6, 0.02), 2, sx);
    teil(B(0.035, 6, 4).translate(sx * 0.085, 1.31, 0.23), 4);
  }
  teil(K(0.25, 0.3, 3, 10).scale(1.05, 1, 0.8).translate(0, 0.78, 0), 0);
  teil(B(0.26, 12, 9).translate(0, 1.28, 0), 2);
  teil(B(0.272, 12, 5, 0, TAU, 0, Math.PI * 0.42).translate(0, 1.31, -0.02), 3);
  return mergeGeometries(teile).scale(M, M, M);
}

// ---------- Shader: Hüpfen, Arme, Farben ----------
// iFan: x Phase, y Fanblock (0–5), z hält etwas hoch (Arme fest oben), w Kartenplatz der Choreo
const KOPF = `
  uniform float uZeit, uJubel, uKarten;
  uniform float uFan[${MAX_TEAMS}];
  attribute vec4 iFan;
  float fanJubel() {
    float j = uJubel;
    for (int i = 0; i < ${MAX_TEAMS}; i++) if (abs(float(i) - iFan.y) < 0.5) j = max(j, uFan[i]);
    return j;
  }
  // Hüpfen: bei normalem Jubel die Hälfte, bei großem (Krit, Glückstreffer) springt der ganze Block
  vec3 hopp(vec3 p) {
    float ph = iFan.x, j = fanJubel();
    float alle = clamp(j - 0.9, 0.0, 1.0);
    float mit = step(0.45 - 0.45 * alle, ph);
    float ruhig = 1.0 - iFan.w * uKarten;
    float takt = uZeit * (4.0 + ph * 5.0 + alle * 3.0) + ph * 6.2831;
    p.y += (0.004 + j * (0.05 + 0.05 * alle) * mit * ruhig) * max(0.0, sin(takt));
    p.x += sin(uZeit * 0.7 + ph * 9.0) * 0.008;
    return p;
  }`;
const ARME = `
  float armWinkel(float arm) {
    float ph = iFan.x, j = fanJubel();
    float alle = clamp(j - 0.9, 0.0, 1.0);
    float mit = step(0.35 - 0.35 * alle, fract(ph * 7.31));
    float takt = 0.5 + 0.5 * sin(uZeit * (3.0 + ph * 3.0) + ph * 20.0 + arm);
    float hoch = clamp(j * 1.6 - ph * 0.5, 0.0, 1.0) * mit * (0.75 + 0.25 * takt);
    hoch = max(hoch, max(iFan.z, iFan.w * uKarten));
    return arm * (0.04 + hoch * 2.75);
  }
  vec3 armDreh(vec3 p, float w, vec2 piv) {
    vec2 d = p.xy - piv;
    float c = cos(w), s = sin(w);
    return vec3(piv + vec2(c * d.x - s * d.y, s * d.x + c * d.y), p.z);
  }`;

function figurShader(m, uni, M, { farben = true, umriss = 0, dunkel = null } = {}) {
  const piv = `vec2(aArm * ${(SCHULTER[0] * M).toFixed(4)}, ${(SCHULTER[1] * M).toFixed(4)})`;
  m.customProgramCacheKey = () => `fan|${farben}|${umriss}|${dunkel}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uZeit: uni.uZeit, uJubel: uni.uJubel, uKarten: uni.uKarten, uFan: uni.uFan });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aTeil;
        attribute float aArm;
        attribute vec3 iHose;
        attribute vec3 iHaut;
        attribute vec3 iMuetze;
        ${KOPF}
        ${ARME}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${umriss ? `vec3 nn = normal; if (aArm != 0.0) nn = armDreh(nn, armWinkel(aArm), vec2(0.0));` : ''}
        if (aArm != 0.0) transformed = armDreh(transformed, armWinkel(aArm), ${piv});
        ${umriss ? `transformed += normalize(nn) * ${umriss.toFixed(4)};` : ''}
        transformed = hopp(transformed);`);
    if (s.vertexShader.includes('#include <beginnormal_vertex>')) {
      s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        if (aArm != 0.0) objectNormal = armDreh(objectNormal, armWinkel(aArm), vec2(0.0));`);
    }
    if (farben) {
      s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
        vColor = aTeil < 0.5 ? instanceColor : aTeil < 1.5 ? iHose : aTeil < 2.5 ? iHaut : aTeil < 3.5 ? iMuetze : vec3(0.04);`);
    }
    if (dunkel) {
      // Dunkle Ränge: fast schwarz, nur eine Lichtkante von oben
      const k = new THREE.Color(dunkel);
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
        vec3 nV = normalize(normal);
        float rim = pow(1.0 - max(0.0, dot(nV, normalize(vViewPosition))), 4.0) * smoothstep(0.1, 0.7, nV.y);
        gl_FragColor.rgb = vec3(0.018, 0.02, 0.026) + vec3(${k.r.toFixed(3)}, ${k.g.toFixed(3)}, ${k.b.toFixed(3)}) * rim * 0.9;`);
    }
  };
  return m;
}

// Requisiten wippen mit ihrer Figur
function requisitShader(m, uni, key, { karte = false } = {}) {
  m.customProgramCacheKey = () => `requisit|${key}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uZeit: uni.uZeit, uJubel: uni.uJubel, uKarten: uni.uKarten, uFan: uni.uFan });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${KOPF}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${karte ? 'transformed.y -= (1.0 - uKarten) * 0.3;' : ''}
        transformed = hopp(transformed);`);
  };
  return m;
}

const VERLAUF = (() => {
  const t = new THREE.DataTexture(new Uint8Array([102, 191, 255]), 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const toon = (opt = {}) => new THREE.MeshToonMaterial({ gradientMap: VERLAUF, ...opt });

// Kleidung und Haut: Hosen meist Jeans oder dunkel, Comic-Hauttöne, neutrale Fans in Alltagsfarben
const HOSEN = ['#2b3a55', '#1f2a3d', '#3a4a66', '#222222', '#3b3b3b', '#4a4034', '#5a5a52', '#2d2a26'];
const HAUT = ['#ffd6b0', '#f2b98e', '#d99a6c', '#b87a50', '#8e5a38', '#6e4329'];
const ALLTAG = ['#e8e4da', '#2b2f36', '#4a5866', '#7a2e2e', '#2f5f3a', '#c8b48a', '#5b4a7a', '#a8b4c0'];
const WEISS = '#f4f1ea';

// Requisiten in Figur-Einheiten: +z zeigt zur Arena
const REQ = {
  tafel: () => new THREE.PlaneGeometry(0.95, 0.6).translate(0, 1.95, 0.12),
  stiel: () => new THREE.BoxGeometry(0.03, 0.5, 0.02).translate(0, 1.55, 0.1),
  schal: () => new THREE.PlaneGeometry(1.3, 0.2).translate(0, 1.6, 0.14),
  tuch: () => {
    const g = new THREE.PlaneGeometry(0.9, 0.6, 10, 1).translate(0.47, 2.55, 0.06);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.sin(p.getX(i) * 9) * 0.04 * p.getX(i));
    g.computeVertexNormals();
    return g;
  },
  stange: () => new THREE.CylinderGeometry(0.015, 0.015, 1.6, 5).translate(0.02, 2.1, 0.06),
  hand: () => mergeGeometries([new THREE.BoxGeometry(0.34, 0.36, 0.12).translate(0, 1.78, 0.08), new THREE.BoxGeometry(0.11, 0.3, 0.1).translate(-0.05, 2.08, 0.08), new THREE.BoxGeometry(0.1, 0.12, 0.1).translate(0.19, 1.86, 0.08)]),
  karte: () => new THREE.PlaneGeometry(0.69, 0.62).translate(0, 1.62, 0.2),
};

// Kurzname für Schilder: „Tückischer Ziegelstein“ → „Ziegelstein“
const kurz = (name) => (name.length > 12 ? name.split(/\s+/).pop() : name);

// ---------- Die Menge ----------
// plaetze: [{ x, y, z, seite? }] – seite 'n' ist die Stirnseite (Kartenchoreo).
// opt: M (Maßstab), dunkel (Farbe der Lichtkante oder null), choreo, umriss, ligaFarben (Startfarben vor dem ersten Kampf)
export function baueMenge(plaetze, uni, upd, { M, dunkel = null, choreo = false, umriss = true, ligaFarben = [] }) {
  const n = plaetze.length;
  if (!n) return null;
  plaetze.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); // vorn zuerst: Nur die vorderen Reihen bekommen eine Tuschelinie
  Object.assign(uni, { uKarten: { value: 0 }, uFan: { value: new Array(MAX_TEAMS).fill(0) } });
  const zufall = zufallAus(n * 7 + 3);
  const wahl = (l) => l[Math.floor(zufall() * l.length)];
  const g = new THREE.Group();

  // Wer hält etwas hoch, wer ist Kartenplatz? In kleinen Hallen mehr Requisiten, im Dunkeln keine
  const karten = choreo && !dunkel ? plaetze.map((p, i) => (p.seite === 'n' ? i : -1)).filter((i) => i >= 0) : [];
  const istKarte = new Uint8Array(n); karten.forEach((i) => { istKarte[i] = 1; });
  const anteil = dunkel ? 0 : n < 120 ? 0.4 : 0.15;
  const halter = [];
  for (let i = 0; i < n; i++) {
    if (istKarte[i] || zufall() > anteil) continue;
    const r = zufall();
    halter.push({ i, art: r < 0.38 ? 'schild' : r < 0.72 ? 'schal' : r < 0.84 ? 'fahne' : 'hand', spruch: Math.floor(zufall() * 3) });
  }
  const haelt = new Uint8Array(n); halter.forEach((h) => { haelt[h.i] = 1; });

  // Figuren
  const geo = figurGeo(M, n > 700, !!dunkel);
  const matrix = new THREE.Matrix4(), o = new THREE.Object3D(), farbe = new THREE.Color();
  const fan = new Float32Array(n * 4), hose = new Float32Array(n * 3), haut = new Float32Array(n * 3), muetze = new Float32Array(n * 3);
  const mat = dunkel ? figurShader(toon(), uni, M, { farben: false, dunkel }) : figurShader(toon({ vertexColors: true }), uni, M);
  const menge = new THREE.InstancedMesh(geo, mat, n);
  const matrizen = [];
  plaetze.forEach((p, i) => {
    o.position.set(p.x, p.y, p.z);
    o.rotation.set(0, Math.atan2(-p.x, -p.z) + (istKarte[i] ? 0 : (zufall() - 0.5) * 0.5), 0);
    const gr = 0.9 + zufall() * 0.2;
    o.scale.set(gr * (0.92 + zufall() * 0.16), gr, gr);
    o.updateMatrix();
    menge.setMatrixAt(i, o.matrix);
    matrizen.push(o.matrix.clone());
    fan.set([zufall(), 0, haelt[i], istKarte[i]], i * 4);
    farbe.set(wahl(HOSEN)).toArray(hose, i * 3);
    farbe.set(wahl(HAUT)).toArray(haut, i * 3);
    menge.setColorAt(i, farbe.set(wahl(ALLTAG)));
  });
  const iFan = new THREE.InstancedBufferAttribute(fan, 4);
  const iMuetze = new THREE.InstancedBufferAttribute(muetze, 3);
  geo.setAttribute('iFan', iFan);
  geo.setAttribute('iHose', new THREE.InstancedBufferAttribute(hose, 3));
  geo.setAttribute('iHaut', new THREE.InstancedBufferAttribute(haut, 3));
  geo.setAttribute('iMuetze', iMuetze);
  menge.frustumCulled = false; // die Bewegung liegt im Shader
  g.add(menge);
  if (umriss && !dunkel) {
    const u = new THREE.InstancedMesh(geo, figurShader(new THREE.MeshBasicMaterial({ color: '#16120f', side: THREE.BackSide }), uni, M, { farben: false, umriss: 0.022 * M / 0.42 }), n);
    u.instanceMatrix = menge.instanceMatrix;
    u.count = Math.min(n, 1300);
    u.frustumCulled = false;
    g.add(u);
  }

  // Handylichter und Kamerablitze: Lichtpunkte über den Köpfen, die funkeln und bei Jubel aufblitzen.
  // In den dunklen Hallen mehr davon – dort sind sie das, was man vom Publikum sieht.
  const zahl = Math.min(dunkel ? 4500 : 3000, Math.max(4, Math.round(n * (dunkel ? 0.14 : 0.08))));
  const pos = new Float32Array(zahl * 3), col = new Float32Array(zahl * 3), basis = new Float32Array(zahl), blitz = new Float32Array(zahl);
  for (let i = 0; i < zahl; i++) {
    const p = plaetze[Math.floor(zufall() * n)];
    pos.set([p.x, p.y + 1.75 * M, p.z], i * 3);
    basis[i] = zufall() < (dunkel ? 0.6 : 0.75) ? 0 : 0.3 + zufall() * 0.4;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const lichter = new THREE.Points(pg, new THREE.PointsMaterial({ size: 2.5, sizeAttenuation: false, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  lichter.frustumCulled = false;
  g.add(lichter);
  upd.push((dt, z, ctx) => {
    const rate = (0.4 + ctx.jubel * (dunkel ? 18 : 10)) * dt * Math.max(1, zahl / 150);
    for (let k = 0; k < rate; k++) if (Math.random() < rate - k) blitz[Math.floor(Math.random() * zahl)] = 1;
    for (let i = 0; i < zahl; i++) {
      blitz[i] = Math.max(0, blitz[i] - dt * 8);
      const h = basis[i] * (0.8 + 0.2 * Math.sin(z * 2 + i)) + blitz[i] * (dunkel ? 2.6 : 5);
      col[i * 3] = h * 0.92; col[i * 3 + 1] = h * 0.96; col[i * 3 + 2] = h;
    }
    pg.attributes.color.needsUpdate = true;
  });

  // Kartenchoreo: eine Pappe je Kartenplatz, Farbe aus dem Motiv (fans())
  let kartenMesh = null;
  if (karten.length) {
    const kg = REQ.karte().scale(M, M, M);
    const ka = new Float32Array(karten.length * 4);
    karten.forEach((i, j) => ka.set(fan.subarray(i * 4, i * 4 + 4), j * 4));
    kg.setAttribute('iFan', new THREE.InstancedBufferAttribute(ka, 4));
    kartenMesh = new THREE.InstancedMesh(kg, requisitShader(toon({ side: THREE.DoubleSide }), uni, 'karte', { karte: true }), karten.length);
    karten.forEach((i, j) => {
      const p = plaetze[i];
      kartenMesh.setMatrixAt(j, matrix.makeTranslation(p.x, p.y, p.z));
      kartenMesh.setColorAt(j, farbe.set(WEISS));
    });
    kartenMesh.frustumCulled = false;
    kartenMesh.visible = false;
    g.add(kartenMesh);
  }
  const nord = karten.map((i) => plaetze[i]);
  const nx = Math.max(0.1, ...nord.map((p) => Math.abs(p.x)));
  const ny0 = Math.min(...nord.map((p) => p.y)), ny1 = Math.max(...nord.map((p) => p.y));
  upd.push((dt, z, ctx) => {
    const ziel = ctx.choreo ? 1 : 0;
    const k = uni.uKarten.value;
    uni.uKarten.value = k + Math.sign(ziel - k) * Math.min(Math.abs(ziel - k), dt * 1.6);
    if (kartenMesh) kartenMesh.visible = uni.uKarten.value > 0.02;
    for (let i = 0; i < MAX_TEAMS; i++) uni.uFan.value[i] = Math.max(0, uni.uFan.value[i] - dt * 0.45);
  });

  // ---------- Konfetti ----------
  const KONF = 2400;
  const kGeo = new THREE.PlaneGeometry(0.03 * M / 0.42, 0.018 * M / 0.42);
  const konfetti = new THREE.InstancedMesh(kGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), KONF);
  konfetti.frustumCulled = false;
  for (let i = 0; i < KONF; i++) konfetti.setColorAt(i, farbe.set(WEISS)); // Farbpuffer vor dem ersten Zeichnen anlegen
  konfetti.count = 0;
  g.add(konfetti);
  const kp = new Float32Array(KONF * 3), kv = new Float32Array(KONF * 3), kr = new Float32Array(KONF * 3), kw = new Float32Array(KONF * 3), kl = new Float32Array(KONF), kg2 = new Float32Array(KONF);
  let kNext = 0, kAktiv = 0;
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
  upd.push((dt) => {
    if (!kAktiv) return;
    let hoechster = 0;
    for (let i = 0; i < KONF; i++) {
      if (kl[i] <= 0) continue;
      kl[i] -= dt;
      const j = i * 3;
      kv[j + 1] -= 1.5 * kg2[i] * dt;
      const zieh = Math.exp(-dt * 2.2);
      kv[j] *= zieh; kv[j + 2] *= zieh; kv[j + 1] = Math.max(kv[j + 1] * Math.exp(-dt * 0.6), -0.35 * kg2[i]);
      kp[j] += (kv[j] + Math.sin(kl[i] * 6 + i) * 0.08 * kg2[i]) * dt; kp[j + 1] += kv[j + 1] * dt; kp[j + 2] += kv[j + 2] * dt;
      if (kp[j + 1] < 0.01) { kp[j + 1] = 0.01; kv[j] = kv[j + 1] = kv[j + 2] = 0; }
      for (let a = 0; a < 3; a++) kr[j + a] += kw[j + a] * dt;
      const s = Math.max(0, Math.min(1, kl[i] / 0.6)) * kg2[i];
      konfetti.setMatrixAt(i, matrix.compose(pv.set(kp[j], kp[j + 1], kp[j + 2]), q.setFromEuler(e.set(kr[j], kr[j + 1], kr[j + 2])), sc.set(s, s, s)));
      if (kl[i] > 0) hoechster = i + 1;
    }
    if (!hoechster) { kAktiv = 0; konfetti.count = 0; return; }
    konfetti.count = Math.max(konfetti.count, hoechster);
    konfetti.instanceMatrix.needsUpdate = true;
  });
  function konfettiWurf(sitze, farben, menge) {
    if (!sitze.length) return;
    const werfer = Array.from({ length: Math.min(10, sitze.length) }, () => sitze[Math.floor(Math.random() * sitze.length)]);
    for (let k = 0; k < menge; k++) {
      const i = kNext; kNext = (kNext + 1) % KONF;
      const p = werfer[k % werfer.length], j = i * 3;
      const d = Math.hypot(p.x, p.z) || 1, f = Math.min(3, Math.max(1, d / 4)); // große Hallen: weiter und größer
      kp[j] = p.x + (Math.random() - 0.5) * 0.2 * f; kp[j + 1] = p.y + 1.6 * M; kp[j + 2] = p.z + (Math.random() - 0.5) * 0.2 * f;
      const v = (0.8 + Math.random() * 1.0) * f;
      kv[j] = -p.x / d * v + (Math.random() - 0.5) * 0.6 * f; kv[j + 1] = (0.5 + Math.random() * 0.8) * f; kv[j + 2] = -p.z / d * v + (Math.random() - 0.5) * 0.7 * f;
      for (let a = 0; a < 3; a++) { kr[j + a] = Math.random() * TAU; kw[j + a] = (Math.random() - 0.5) * 14; }
      kl[i] = 2.8 + Math.random() * 1.6;
      kg2[i] = f * (0.7 + Math.random() * 0.6);
      konfetti.setColorAt(i, farbe.set(farben[Math.floor(Math.random() * farben.length)]).multiplyScalar(0.8 + Math.random() * 0.4));
      konfetti.count = Math.max(konfetti.count, i + 1);
    }
    konfetti.instanceColor.needsUpdate = true;
    kAktiv = 1;
  }

  // ---------- Fanblöcke ----------
  let teams = [], vorne = [];
  const requisiten = new THREE.Group();
  g.add(requisiten);
  const sektor = (p, k) => Math.min(k - 1, Math.floor(((Math.atan2(p.x, -p.z) + Math.PI) / TAU) * k));

  // teams: [{ nr, name, farbe, akzent }], das eigene zuerst (sitzt links); heim: Team der Kartenchoreo
  function fans(neu, heim = neu[0]?.nr) {
    teams = neu.slice(0, MAX_TEAMS);
    const k = Math.max(1, teams.length);
    const block = plaetze.map((p) => sektor(p, k));
    const z = zufallAus(n * 13 + 5);
    plaetze.forEach((p, i) => {
      const t = teams[block[i]];
      iFan.array[i * 4 + 1] = block[i];
      if (!t || z() < 0.08) { menge.setColorAt(i, farbe.set(z() < 0.5 && ligaFarben.length ? ligaFarben[Math.floor(z() * ligaFarben.length)] : ALLTAG[Math.floor(z() * ALLTAG.length)])); farbe.set(WEISS).toArray(iMuetze.array, i * 3); return; }
      // Streifen je zwei Reihen: Hauptfarbe, Hauptfarbe, Akzent – Stehende mischen
      const reihe = Math.floor((p.y / 0.19) * 0.5 + 0.2);
      menge.setColorAt(i, farbe.set(p.y < 0.05 ? (z() < 0.75 ? t.farbe : t.akzent) : reihe % 3 === 2 ? t.akzent : t.farbe));
      farbe.set(z() < 0.55 ? t.farbe : z() < 0.5 ? t.akzent : WEISS).toArray(iMuetze.array, i * 3);
    });
    menge.instanceColor.needsUpdate = true;
    iFan.needsUpdate = true; iMuetze.needsUpdate = true;

    // Vorderste Plätze je Block: von dort fliegt das Konfetti
    vorne = teams.map((_, ti) => {
      const l = plaetze.filter((_, i) => block[i] === ti).map((p) => ({ p, d: Math.hypot(p.x, p.z) })).sort((a, b) => a.d - b.d);
      return l.slice(0, Math.max(3, Math.ceil(l.length * 0.25))).map((x) => x.p);
    });

    // Kartenchoreo: Motiv aus den Farben des Heim-Bots, ein weißer Kreis mit seinem Anfangsbuchstaben
    if (kartenMesh) {
      const t = teams.find((x) => x.nr === heim) || teams[0];
      const W = 96, H = 36, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const x = cv.getContext('2d');
      x.fillStyle = t.farbe; x.fillRect(0, 0, W, H);
      x.fillStyle = t.akzent; for (const sx of [4, 16, W - 22, W - 10]) x.fillRect(sx, 0, 6, H);
      x.fillStyle = WEISS; x.beginPath(); x.arc(W / 2, H / 2, H * 0.47, 0, TAU); x.fill();
      x.font = `900 ${Math.round(H * 0.78)}px "Arial Black", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = t.farbe; x.fillText((t.name || '?').trim()[0].toUpperCase(), W / 2, H / 2 + H * 0.04);
      const d = x.getImageData(0, 0, W, H).data;
      karten.forEach((i, j) => {
        const p = plaetze[i];
        const u = Math.round(((p.x + nx) / (2 * nx)) * (W - 1)), v = Math.round((ny1 - p.y) / Math.max(0.01, ny1 - ny0) * (H - 1));
        const a = (Math.min(H - 1, Math.max(0, v)) * W + Math.min(W - 1, Math.max(0, u))) * 4;
        kartenMesh.setColorAt(j, farbe.setRGB(d[a] / 255, d[a + 1] / 255, d[a + 2] / 255, THREE.SRGBColorSpace));
      });
      kartenMesh.instanceColor.needsUpdate = true;
    }

    // Requisiten neu: Texte und Farben hängen an den Bots
    for (const c of [...requisiten.children]) { c.geometry.dispose(); c.material.map?.dispose(); c.material.dispose(); requisiten.remove(c); }
    const setze = (geoFn, material, liste, key) => {
      if (!liste.length) return;
      const gg = geoFn().scale(M, M, M);
      const a = new Float32Array(liste.length * 4);
      liste.forEach((h, j) => a.set(fan.subarray(h.i * 4, h.i * 4 + 4), j * 4));
      gg.setAttribute('iFan', new THREE.InstancedBufferAttribute(a, 4));
      const im = new THREE.InstancedMesh(gg, requisitShader(material, uni, key), liste.length);
      liste.forEach((h, j) => im.setMatrixAt(j, matrizen[h.i]));
      im.frustumCulled = false;
      requisiten.add(im);
    };
    teams.forEach((t, ti) => {
      const meine = halter.filter((h) => block[h.i] === ti);
      if (!meine.length) return;
      const auf = hell(t.farbe) ? '#1a1a1a' : '#ffffff', name = kurz(t.name).toUpperCase();
      const sprueche = [`GO ${name}!`, `${name} ♥`, ti === 0 ? 'SCHROTT IHN!' : 'ZERLEG IHN!'];
      sprueche.forEach((spruch, s) => {
        const tex = leinwand(256, 160, (x, w, h) => {
          x.fillStyle = s === 1 ? t.farbe : WEISS; x.fillRect(0, 0, w, h);
          x.strokeStyle = t.farbe; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12);
          text(x, spruch, w, h, s === 1 ? auf : '#1a1a1a', 0.5);
        });
        setze(REQ.tafel, toon({ map: tex, side: THREE.DoubleSide }), meine.filter((h) => h.art === 'schild' && h.spruch === s), 'tafel');
      });
      setze(REQ.stiel, toon({ color: '#8a6a44' }), meine.filter((h) => h.art === 'schild'), 'stiel');
      const schal = leinwand(512, 80, (x, w, h) => {
        x.fillStyle = t.farbe; x.fillRect(0, 0, w, h);
        x.fillStyle = t.akzent; for (const s of [0, w - 60]) x.fillRect(s, 0, 60, h);
        text(x, name, w - 140, h, auf, 0.75);
      });
      setze(REQ.schal, toon({ map: schal, side: THREE.DoubleSide }), meine.filter((h) => h.art === 'schal'), 'schal');
      const fahne = leinwand(192, 128, (x, w, h) => { x.fillStyle = t.farbe; x.fillRect(0, 0, w, h); x.fillStyle = t.akzent; x.fillRect(0, h * 0.62, w, h * 0.38); });
      setze(REQ.tuch, toon({ map: fahne, side: THREE.DoubleSide }), meine.filter((h) => h.art === 'fahne'), 'tuch');
      setze(REQ.stange, toon({ color: '#c9ccd2' }), meine.filter((h) => h.art === 'fahne'), 'stange');
      setze(REQ.hand, toon({ color: t.akzent }), meine.filter((h) => h.art === 'hand'), 'hand');
    });
  }

  // Ein großer Moment für einen Bot: sein Block springt auf, bei manchen Krits und jedem Glückstreffer fliegt Konfetti
  function treffer(nr, art) {
    const ti = teams.findIndex((t) => t.nr === nr);
    if (ti < 0) return;
    const staerke = { krit: 1.25, glueck: 1.8, sieg: 1.6 }[art] ?? 1;
    uni.uFan.value[ti] = Math.max(uni.uFan.value[ti], staerke);
    const t = teams[ti];
    const wurf = art === 'glueck' ? 700 : art === 'sieg' ? 1100 : art === 'krit' && Math.random() < 0.35 ? 350 : 0;
    // Dunkle Lackfarben leuchten als Konfetti nicht – sie werden dafür aufgehellt
    const leuchtend = (f) => { const c = new THREE.Color(f), h = c.getHSL({}); return h.l < 0.4 ? c.setHSL(h.h, Math.max(h.s, 0.5), 0.5) : c; };
    if (wurf) konfettiWurf(vorne[ti] || [], [leuchtend(t.farbe), leuchtend(t.akzent), WEISS], wurf);
  }

  fans(ligaFarben.length >= 2 ? [{ nr: -1, name: 'Heim', farbe: ligaFarben[0], akzent: ligaFarben[1] }, { nr: -2, name: 'Gast', farbe: ligaFarben[1], akzent: ligaFarben[0] }] : []);
  return { gruppe: g, fans, treffer };
}

// Farben eines Bots aus seinen Bauteilen: die häufigste bunte Lackfarbe, dazu die zweithäufigste als Akzent
export function botFarben(bp) {
  const zaehl = new Map();
  for (const p of bp?.parts || []) {
    const f = p.farbe;
    if (typeof f !== 'string' || !/^#[0-9a-f]{6}$/i.test(f)) continue;
    zaehl.set(f.toLowerCase(), (zaehl.get(f.toLowerCase()) || 0) + 1);
  }
  const hsl = (f) => new THREE.Color(f).getHSL({});
  const alle = [...zaehl.entries()].sort((a, b) => b[1] - a[1]).map(([f]) => f);
  const bunt = alle.filter((f) => { const h = hsl(f); return h.s > 0.2 && h.l > 0.12 && h.l < 0.9; });
  const farbe = bunt[0] || alle[0] || '#8d939b';
  let akzent = bunt[1] || alle.find((f) => f !== farbe);
  if (!akzent) akzent = hsl(farbe).l > 0.5 ? '#2b2f36' : WEISS;
  return { farbe, akzent };
}
