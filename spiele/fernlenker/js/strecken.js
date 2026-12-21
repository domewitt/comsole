// Strecken im Zimmer: Aus den Zimmerdaten (raeume.js) wird alles, was die Autos über den Boden wissen müssen, und die Bahn selbst.
// Alle fünf Strecken eines Zimmers stehen gleichzeitig da. Die gefahrene bekommt Belag, Themen-Banden, Tunnel und Startbogen,
// die anderen sind schlichter gebaut. Das Zimmer drumherum lädt zimmer.js aus Blender.
import * as THREE from 'three';
import * as T from './textur.js';
import { baueBande, baueTunnel } from './bastel.js';
import { RAEUME } from './raeume.js';
import { lochAlle } from './guckloch.js';

// ---------- Themen: die fünf Zimmer ----------
// fahrbahn: Belag (textur.js), wand: woraus die Bande ist, sockel: Kanten der Hochbahnen, tunnel: woraus die Bögen sind,
// kies: Farben des Auslaufs, sonne/umgebung: Licht passend zu den Fenstern des Zimmers
const THEMEN = {
  garten: {
    fahrbahn: 'bretter', boden: 'gras', kerbe: ['#e8453c', '#f5f5f0'], wand: 'topf', sockel: 'holz', tunnel: 'tonrohr', randstein: 'ziegel', rampe: 'brett', maehen: true, glanz: 0.75,
    himmel: ['#5b9be0', '#d7ebff'], nebel: '#cfe4f7',
    sonne: { farbe: '#fff1d6', staerke: 3.2, richtung: [-0.55, 1, 0.45] }, umgebung: ['#cfe6ff', '#3f6b2a', 0.9],
    grip: 0.98, bloom: 0.16,
  },
  wohnzimmer: {
    fahrbahn: 'krepp', boden: 'teppich', kerbe: ['#f1e2b4', '#d8c48e'], wand: 'buecher', sockel: 'buecher', tunnel: 'buch', randstein: 'lineal', rampe: 'buchdeckel', innen: ['#e9dcc0', '#dccaa4'], glanz: 0.9,
    himmel: ['#f3e6cc', '#d9c4a0'], nebel: '#e4d3b2',
    sonne: { farbe: '#ffe2b0', staerke: 2.8, richtung: [0.6, 1, 0.3] }, umgebung: ['#fff0d6', '#7a3a2a', 1.0],
    grip: 1.02, bloom: 0.16,
  },
  kueche: {
    fahrbahn: 'backpapier', boden: 'fliesen', kachel: 30, kerbe: ['#e8453c', '#ffffff'], wand: 'dosen', sockel: 'holz', tunnel: 'rolle', randstein: 'karo', rampe: 'schneidebrett', innen: ['#f3efe2', '#e2dac2'], glanz: 0.85,
    himmel: ['#fbf6ea', '#e6dcc4'], nebel: '#efe6d2',
    sonne: { farbe: '#fff4e0', staerke: 3.0, richtung: [-0.4, 1, 0.55] }, umgebung: ['#ffffff', '#8a5a3a', 1.0],
    grip: 0.93, bloom: 0.16,
  },
  spielzimmer: {
    fahrbahn: 'spielstrasse', boden: 'puzzle', kachel: 44, kerbe: ['#ffd23f', '#3a8ce0'], wand: 'bausteine', sockel: 'bauklotz', tunnel: 'bogen', randstein: 'noppen', rampe: 'grundplatte', innen: ['#d8ecf7', '#c3dff0'], glanz: 0.95,
    himmel: ['#e6f4fb', '#c6e0ef'], nebel: '#d6eaf5',
    sonne: { farbe: '#ffffff', staerke: 3.0, richtung: [0.45, 1, 0.5] }, umgebung: ['#ffffff', '#5a6a9a', 1.0],
    grip: 1, bloom: 0.16,
  },
  bad: {
    fahrbahn: 'mosaik', boden: 'badfliesen', kachel: 26, kerbe: ['#ffffff', '#2d7fd0'], wand: 'handtuch', sockel: 'fliese', tunnel: 'klorolle', randstein: 'zahnpasta', rampe: 'seife', innen: ['#cfe5e8', '#b7d6db'], glanz: 0.38,
    himmel: ['#f1fafb', '#d2e8ea'], nebel: '#e2f1f3',
    sonne: { farbe: '#f4fbff', staerke: 2.2, richtung: [0.3, 1, 0.6] }, umgebung: ['#ffffff', '#5a8a9a', 0.75],
    grip: 0.8, bloom: 0.16,
  },
};


const LICHT = {
  garten: { sonne: { farbe: '#ffdca8', staerke: 3.7, richtung: [-0.7, 0.8, 0.5] }, umgebung: ['#c4dcff', '#6f8a4a', 1.45], himmel: ['#5b9be0', '#ffe3c2'], kies: ['#cbbfa8', '#9c927f', '#e4dcc8'], nebel: '#cfe0f0' },
  wohnzimmer: { sonne: { farbe: '#ffb877', staerke: 3.5, richtung: [0.75, 0.95, -0.7] }, umgebung: ['#ffe9d2', '#7a4a30', 1.3], himmel: ['#2a2430', '#3a2c2c'], spiegel: ['#fff0dc', '#d9b48c'], kies: ['#f6e7b8', '#efd48a', '#fff6dc'], nebel: '#2a2228' },
  kueche: { sonne: { farbe: '#ffe2ae', staerke: 2.6, richtung: [0.4, 1, -0.75] }, umgebung: ['#fff1dc', '#a8794c', 1.0], himmel: ['#2c2a2c', '#3a3430'], spiegel: ['#fffaf0', '#e0c8a4'], kies: ['#ffffff', '#f1e9d8', '#e6dcc6'], nebel: '#2c2826' },
  spielzimmer: { sonne: { farbe: '#ffeec8', staerke: 3.3, richtung: [0.45, 1, -0.7] }, umgebung: ['#fff7ec', '#a98a66', 1.3], himmel: ['#26303a', '#33404a'], spiegel: ['#f4fbff', '#d8c8a8'], kies: ['#e5483c', '#f6c22f', '#2f7fd1', '#43ad5b'], nebel: '#26303a' },
  bad: { sonne: { farbe: '#fff1d6', staerke: 2.5, richtung: [-0.6, 1, -0.5] }, umgebung: ['#eef8ff', '#8fa596', 1.05], himmel: ['#25323a', '#33444a'], spiegel: ['#fbffff', '#c8d8d0'], kies: ['#f3c3d8', '#c9d8f6', '#fff0f6', '#c4ead8'], nebel: '#25323a' },
};
export { STRECKEN } from './welten.js';

export const BANDE_ABSTAND = 1.5; // so weit hinter dem Fahrbahnrand steht die Bande
export const KIES_BREITE = 7.6;   // so viel weiter außen steht sie an einem Kiesbett
const HOCH = 0.35;                // Fahrbahn über Tisch und Boden
const DECK = 1.6;                 // Dicke der Hochbahn

// Mittellinie mit Richtung, Länge, Krümmung und Banden
function linie(def) {
  const kurve = new THREE.CatmullRomCurve3(def.punkte.map((p) => new THREE.Vector3(p[0], p[2] + (def.teppich ? 0.33 : HOCH), p[1])), true, 'centripetal');
  kurve.arcLengthDivisions = def.punkte.length * 6;
  const N = Math.round(kurve.getLength() / 1.5), P = kurve.getSpacedPoints(N).slice(0, N);
  // Schanzenkanten: Die Kurve schwingt dort über. Höhen darum geradlinig aus den Zimmerdaten nehmen
  const roh = def.punkte, lang = [0]; for (let i = 0; i < roh.length; i++) { const a = roh[i], b = roh[(i + 1) % roh.length]; lang.push(lang[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const dist = new Float32Array(N + 1), F = [], R = [];
  for (let i = 0; i < N; i++) {
    const a = P[(i - 1 + N) % N], b = P[(i + 1) % N], f = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize();
    F.push(f); R.push(new THREE.Vector3(-f.z, 0, f.x)); if (i) dist[i] = dist[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
  }
  const L = (dist[N] = dist[N - 1] + Math.hypot(P[0].x - P[N - 1].x, P[0].z - P[N - 1].z));
  for (let i = 0, k = 0; i < N; i++) { const s = (dist[i] / L) * lang[roh.length]; while (k < roh.length - 1 && lang[k + 1] < s) k++; const t = Math.min(1, Math.max(0, (s - lang[k]) / Math.max(1e-6, lang[k + 1] - lang[k]))); P[i].y = roh[k][2] + (roh[(k + 1) % roh.length][2] - roh[k][2]) * t + (def.teppich ? 0.33 : HOCH); }
  const kruemmung = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = F[i], b = F[(i + 12) % N]; kruemmung[i] = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z); }
  return { N, P, F, R, dist, L, kruemmung };
}

const HELFER = (st) => {
  const { N, P, R, dist } = st;
  const geo = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  // Band zwischen zwei Querabständen (q darf je Punkt verschieden sein), ya/yb: Höhe über der Fahrbahn
  const band = (qa, qb, ya, yb, v = 8, nur = null, u = 1) => {
    const pos = [], uv = [], idx = [], w = (q, k) => (typeof q === 'function' ? q(k) : q);
    for (let i = 0; i <= N; i++) { const k = i % N, p = P[k], r = R[k], a = w(qa, k), b = w(qb, k); pos.push(p.x + r.x * a, p.y + ya, p.z + r.z * a, p.x + r.x * b, p.y + yb, p.z + r.z * b); uv.push(0, dist[i] / v, u, dist[i] / v);
      if (i < N && (!nur || nur(k))) { const e = i * 2; idx.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
    return geo(pos, uv, idx);
  };
  return { band };
};

// Kiesbetten je Punkt und Seite
function kiesFelder(st) {
  const l = new Uint8Array(st.N), r = new Uint8Array(st.N);
  for (const [a, b, seite] of st.def.kies || []) for (let i = 0; i < st.N; i++) { const t = st.dist[i] / st.L; if (t >= a && t <= b) (seite > 0 ? r : l)[i] = 1; }
  return { l, r };
}

const GEMEINSAM = {};
const stuetzenMat = () => (GEMEINSAM.stuetze ||= new THREE.MeshStandardMaterial({ color: '#d9d2c4', roughness: 0.6 }));

// Bahnkörper und Stützen: für alle Strecken gleich. farbe: Kennfarbe des Randstreifens
function koerper(st, grafik, farbe, fahrMat, einfach) {
  const { def, gruppe: g } = st, halb = def.breite / 2, { band } = HELFER(st), schatten = grafik > 0, aussen = halb + BANDE_ABSTAND + 0.75;
  const add = (geo, mat, wirft = false) => { const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = wirft && schatten; g.add(m); return m; };
  const k = st.kiesFeld, qR = (i) => (k.r[i] ? aussen + KIES_BREITE : aussen), qL = (i) => -(k.l[i] ? aussen + KIES_BREITE : aussen);
  if (!def.teppich) {
    add(band(-halb, halb, 0, 0, 8), fahrMat);
    const streifen = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.5 });
    add(band(-aussen, -halb, 0.02, 0.02), streifen); add(band(halb, aussen, 0.02, 0.02), streifen);
    // Unterseite und Kanten nur, wo die Bahn in der Luft hängt oder sichtbar aufliegt
    const seite = new THREE.MeshStandardMaterial({ map: einfach ? null : T.sockel(st.thema.sockel), color: einfach ? new THREE.Color(farbe).lerp(new THREE.Color('#3a3430'), 0.6) : '#ffffff', roughness: 0.8, side: THREE.DoubleSide });
    add(band(qR, qR, 0.02, -DECK, 6), seite, true); add(band(qL, qL, 0.02, -DECK, 6), seite, true); add(band(qL, qR, -DECK, -DECK, 8), seite);
  }
  // Kiesbetten
  if ((def.kies || []).length) {
    const mat = new THREE.MeshStandardMaterial({ map: kiesTextur(st.thema.kies), roughness: 0.95 });
    const y = def.teppich ? 0.02 : 0.03;
    add(band((i) => (k.r[i] ? aussen - 0.7 : aussen), (i) => (k.r[i] ? aussen + KIES_BREITE : aussen), y, y, 8, (i) => k.r[i], 1), mat);
    add(band((i) => -(k.l[i] ? aussen + KIES_BREITE : aussen), (i) => -(k.l[i] ? aussen - 0.7 : aussen), y, y, 8, (i) => k.l[i], 1), mat);
  }
  // Stützen und Querbalken (Lage aus stuetzen.mjs: nie auf einer Fahrbahn)
  const S = def.stuetzen || [];
  if (S.length) {
    const geo = new THREE.CylinderGeometry(0.7, 0.9, 1, 10), im = new THREE.InstancedMesh(geo, stuetzenMat(), S.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), hoch = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), balken = [];
    S.forEach(([x, z, u, o, kx, kz], n) => { m4.compose(a.set(x, (u + o) / 2, z), q.identity(), b.set(1, o - u, 1)); im.setMatrixAt(n, m4); if (Math.hypot(kx - x, kz - z) > 0.1) balken.push([x, z, o, kx, kz]); });
    im.castShadow = schatten; im.receiveShadow = true; g.add(im);
    if (balken.length) { const bm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.65, 0.65, 1, 8), stuetzenMat(), balken.length);
      balken.forEach(([x, z, o, kx, kz], n) => { a.set(kx - x, 0, kz - z); const l = a.length(); q.setFromUnitVectors(hoch, a.normalize()); m4.compose(b.set((x + kx) / 2, o - 0.65, (z + kz) / 2), q, new THREE.Vector3(1, l, 1)); bm.setMatrixAt(n, m4); }); bm.castShadow = schatten; g.add(bm); }
  }
}

function kiesTextur(farben) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), zz = T.zufallsquelle(5); x.fillStyle = farben[1] || farben[0]; x.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 900; k++) { const px = zz() * 256, py = zz() * 256, r = 4 + zz() * 6; for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { x.fillStyle = '#0003'; x.beginPath(); x.ellipse(px + ox + 1.5, py + oy + 2, r, r * 0.8, k, 0, 7); x.fill(); x.fillStyle = farben[k % farben.length]; x.beginPath(); x.ellipse(px + ox, py + oy, r, r * 0.8, k, 0, 7); x.fill(); x.fillStyle = '#fff5'; x.beginPath(); x.ellipse(px + ox - r * 0.3, py + oy - r * 0.3, r * 0.3, r * 0.22, k, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const NEBENFARBE = ['#d8574c', '#4a8fd0', '#4aa85a', '#e0a63a', '#9a6cc8'];

// ---------- Bau ----------
export function baueStrecke(def, grafik = 1) {
  const raum = RAEUME.find((r) => r.id === def.thema), thema = { ...THEMEN[def.thema], ...LICHT[def.thema], ...(def.grip ? { grip: def.grip } : {}) };
  const gruppe = new THREE.Group(), st = { def, thema, raum, gruppe, breite: def.breite, ...linie(def), kisten: [], turbos: [], animiert: [], startlampen: [], lichter: [], hindernisse: [] };
  const { N, P, F, R, dist } = st, halb = def.breite / 2, schatten = grafik > 0;
  st.kiesFeld = kiesFelder(st);
  st.grenzeL = new Float32Array(N); st.grenzeR = new Float32Array(N);
  for (let i = 0; i < N; i++) { st.grenzeR[i] = halb + BANDE_ABSTAND + (st.kiesFeld.r[i] ? KIES_BREITE : 0); st.grenzeL[i] = halb + BANDE_ABSTAND + (st.kiesFeld.l[i] ? KIES_BREITE : 0); }
  const fb = T.fahrbahnSatz(thema.fahrbahn);
  const fahrMat = new THREE.MeshStandardMaterial({ map: fb.map, normalMap: fb.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: thema.glanz, envMapIntensity: 0.4 }); fahrMat.userData.spiegelt = true;
  const nr = raum.strecken.findIndex((s) => s.id === def.id);
  koerper(st, grafik, NEBENFARBE[nr], fahrMat, false);
  const { band } = HELFER(st);
  // Randsteine in den Kurven
  if (!def.teppich) {
    const kurvig = new Uint8Array(N); for (let i = 0; i < N; i++) if (Math.abs(st.kruemmung[i]) > 0.28) for (let k = -3; k <= 14; k++) kurvig[(i + k + N) % N] = 1;
    const mat = new THREE.MeshStandardMaterial({ map: thema.randstein ? T.kerbeArt(thema.randstein) : T.kerbe(...thema.kerbe), roughness: 0.6 });
    for (const [a, b] of [[-halb - 0.95, -halb + 0.15], [halb - 0.15, halb + 0.95]]) { const m = new THREE.Mesh(band(a, b, 0.05, 0.05, 3, (i) => kurvig[i]), mat); m.receiveShadow = true; gruppe.add(m); }
  }
  // Banden: Gegenstände aus dem Zimmer; auf dem Straßenteppich rot-weiße Absperrungen
  if (def.teppich) absperrBande(st, grafik); else { baueBande(st, grafik, null, langsDerBande); kiesEnden(st, schatten); }
  const andere = raum.strecken.filter((s) => s.id !== def.id);
  baueStart(st, grafik, andere);
  // Turbo-Felder
  const tt = T.turboPfeile(), tm = new THREE.MeshStandardMaterial({ map: tt, emissive: '#ff9a20', emissiveIntensity: 1.2, emissiveMap: tt, roughness: 0.4 });
  for (const anteil of def.turbos || []) {
    const i = Math.round(anteil * N) % N, m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.2), tm); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(F[i].x, F[i].z) + Math.PI;
    const j = (i + 2) % N, h = (i - 2 + N) % N; m.rotation.x = -Math.PI / 2 - Math.atan2(P[j].y - P[h].y, 6); m.position.set(P[i].x, P[i].y + 0.07, P[i].z); gruppe.add(m); st.turbos.push({ i, quer: 0, x: P[i].x, z: P[i].z, y: P[i].y, mesh: m });
  }
  st.animiert.push((t) => { tm.emissiveIntensity = 0.8 + Math.sin(t * 6) * 0.5; });
  for (const anteil of def.kisten || []) { const i = Math.round(anteil * N) % N; for (const f of [-0.3, -0.1, 0.1, 0.3]) { const q = f * def.breite; st.kisten.push({ i, quer: q, x: P[i].x + R[i].x * q, y: P[i].y + 1, z: P[i].z + R[i].z * q }); } }
  hindernisse(st, schatten);
  baueTunnel(st, grafik);
  // Die anderen vier Strecken des Zimmers, schlicht, je mit einem kleinen Auto, das seine Runden dreht
  andere.forEach((s) => nebenstrecke(st, s, grafik, NEBENFARBE[raum.strecken.indexOf(s)]));
  // Grenzen, Licht
  const box = new THREE.Box3().setFromPoints(P), rand = halb + BANDE_ABSTAND + 1;
  st.grenzen = { minX: box.min.x - rand, maxX: box.max.x + rand, minZ: box.min.z - rand, maxZ: box.max.z + rand }; st.grenzen.mitteX = (st.grenzen.minX + st.grenzen.maxX) / 2; st.grenzen.mitteZ = (st.grenzen.minZ + st.grenzen.maxZ) / 2;
  const [B, Tf] = raum.groesse;
  st.himmel = def.thema === 'garten' ? T.himmel(...thema.himmel) : new THREE.Color(thema.himmel[0]);
  st.nebel = def.thema === 'garten' ? new THREE.Fog(thema.nebel, 700, 1800) : null;
  gruppe.add(new THREE.HemisphereLight(...thema.umgebung));
  const sonne = new THREE.DirectionalLight(thema.sonne.farbe, thema.sonne.staerke), mitte = new THREE.Vector3(B / 2, 0, Tf / 2);
  sonne.position.copy(mitte).addScaledVector(new THREE.Vector3(...thema.sonne.richtung).normalize(), 420); sonne.target.position.copy(mitte);
  if (schatten) { sonne.castShadow = true; Object.assign(sonne.shadow.camera, { left: -245, right: 245, top: 245, bottom: -245, near: 60, far: 860 }); const n = grafik > 1 ? 4096 : 2048; sonne.shadow.mapSize.set(n, n); sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = grafik > 1 ? 0.45 : 0.8; sonne.shadow.radius = 2.5; }
  gruppe.add(sonne, sonne.target); st.sonne = sonne;
  lochAlle(gruppe);
  st.aktualisieren = (t, dt, autos) => { for (const f of st.animiert) f(t, dt); if (st.zimmer) st.zimmer.aktualisieren(dt, st.neben ? [...autos, ...st.neben] : autos); };
  return st;
}

// ---------- Banden ----------
// Ruft jedes(x, y, z, winkel, i, n) alle „abstand“ Einheiten auf der Bandenlinie einer Seite; an Kiesbetten steht sie weiter außen
export function langsDerBande(st, seite, abstand, _versatz, jedes) {
  let rest = 0, n = 0, alt = null; const g = seite > 0 ? st.grenzeR : st.grenzeL;
  for (let i = 0; i <= st.N; i++) {
    const k = i % st.N, p = st.P[k], r = st.R[k], q = seite * (g[k] + 0.4), x = p.x + r.x * q, z = p.z + r.z * q;
    if (alt) { const d = Math.hypot(x - alt.x, z - alt.z);
      if (d > 5) rest = 0; else { rest += d; while (rest >= abstand) { rest -= abstand; const t = 1 - rest / Math.max(d, 1e-6); jedes(alt.x + (x - alt.x) * t, alt.y + (p.y - alt.y) * t, alt.z + (z - alt.z) * t, Math.atan2(x - alt.x, z - alt.z), k, n++); } } }
    alt = { x, y: p.y, z };
  }
}
// Querwände, wo ein Kiesbett anfängt und aufhört
function kiesEnden(st, schatten) {
  const mat = new THREE.MeshStandardMaterial({ color: '#e8dcc2', roughness: 0.7 }), h = st.def.breite / 2 + BANDE_ABSTAND;
  for (const [f, s] of [[st.kiesFeld.r, 1], [st.kiesFeld.l, -1]]) for (let i = 0; i < st.N; i++) { const j = (i + 1) % st.N; if (f[i] === f[j]) continue; const k = f[i] ? i : j, p = st.P[k], r = st.R[k], q = s * (h + KIES_BREITE / 2 + 0.4);
    const m = new THREE.Mesh(new THREE.BoxGeometry(KIES_BREITE + 0.6, 1.2, 0.5), mat); m.position.set(p.x + r.x * q, p.y + 0.6, p.z + r.z * q); m.rotation.y = Math.atan2(-r.z, r.x); m.castShadow = schatten; st.gruppe.add(m); }
}
function absperrBande(st, grafik) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#e23b30'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#fbf8f1'; g.fillRect(32, 0, 32, 32); g.fillStyle = '#0002'; g.fillRect(0, 26, 64, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, side: THREE.DoubleSide }), { band } = HELFER(st);
  // Textur längs: u läuft quer zum Band, darum gedreht
  t.rotation = Math.PI / 2;
  for (const s of [-1, 1]) { const q = (d) => (i) => s * ((s > 0 ? st.grenzeR[i] : st.grenzeL[i]) + d);
    for (const [a, b, ya, yb] of [[0.1, 0.1, 0, 1.7], [0.1, 0.7, 1.7, 1.7], [0.7, 0.7, 1.7, 0]]) { const m = new THREE.Mesh(band(q(a), q(b), ya, yb, 6), mat); m.castShadow = grafik > 0; m.receiveShadow = true; st.gruppe.add(m); } }
}

// ---------- Hindernisse: Gegenstände des Zimmers, die im Weg stehen ----------
function hindernisse(st, schatten) {
  const M = (f, r = 0.5) => new THREE.MeshStandardMaterial({ color: f, roughness: r }), dreh = (p, n = 24) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
  const bau = { // je Zimmer ein bis zwei runde Dinge, Radius 1,5
    garten: () => [[dreh([[0, 0], [1.0, 0], [1.4, 2.0], [1.6, 2.0], [1.6, 2.5], [1.35, 2.5], [1.3, 2.1], [0, 2.1]]), M('#c0683a', 0.85)], [new THREE.SphereGeometry(1.3, 14, 10).translate(0, 3, 0), M('#4e9a3c', 0.8)]],
    wohnzimmer: () => [[new THREE.BoxGeometry(2.9, 0.7, 2.2).translate(0, 0.35, 0), M('#8a2f3a')], [new THREE.BoxGeometry(2.6, 0.6, 2.0).rotateY(0.3).translate(0, 1.0, 0), M('#2f5d8a')], [new THREE.BoxGeometry(2.4, 0.5, 1.8).rotateY(-0.2).translate(0, 1.55, 0), M('#d9a441')]],
    kueche: () => [[dreh([[0, 0], [1.1, 0], [1.35, 0.4], [1.4, 2.2], [1.5, 2.3], [1.35, 2.3], [1.25, 0.5], [0, 0.4]]), M('#e9644a', 0.25)], [new THREE.CylinderGeometry(1.25, 1.25, 0.1, 24).translate(0, 1.9, 0), M('#4a2a18', 0.2)], [new THREE.TorusGeometry(0.6, 0.17, 10, 18).translate(1.85, 1.2, 0), M('#e9644a', 0.25)]],
    spielzimmer: () => [[new THREE.BoxGeometry(2.4, 2.4, 2.4).translate(0, 1.2, 0), M('#3a8ce0', 0.35)], [new THREE.CylinderGeometry(0.01, 1.5, 1.6, 4, 1).rotateY(Math.PI / 4).translate(0, 3.2, 0), M('#e5483c', 0.35)]],
    bad: () => [[dreh([[0, 0], [1.25, 0], [1.4, 0.3], [1.4, 2.8], [1.0, 3.3], [0.45, 3.4], [0.45, 4.0], [0, 4.0]]), M('#6cc5c0', 0.25)], [new THREE.CylinderGeometry(0.62, 0.62, 0.7, 18).translate(0, 4.2, 0), M('#fff3e0', 0.35)]],
  }[st.def.thema]();
  for (const [anteil, seite] of st.def.hindernisse || []) {
    const i = Math.round(anteil * st.N) % st.N, q = seite * st.def.breite * 0.24, p = st.P[i], r = st.R[i], g = new THREE.Group(); g.position.set(p.x + r.x * q, p.y, p.z + r.z * q); g.rotation.y = i;
    for (const [geo, mat] of bau) { const m = new THREE.Mesh(geo, mat); m.castShadow = schatten; m.receiveShadow = true; g.add(m); }
    st.gruppe.add(g); const h = { x: g.position.x, y: p.y, z: g.position.z, r: 1.4, s: st.dist[i], quer: q, mesh: g, stoss: 0 }; st.hindernisse.push(h);
    st.animiert.push((t, dt) => { if (h.stoss > 0.01) { h.stoss *= Math.exp(-3 * (dt || 0.016)); g.rotation.z = Math.sin(t * 24) * 0.16 * h.stoss; } }); // wackelt, wenn jemand dagegenfährt
  }
}

// ---------- Start: Linie, Startplätze, Bogen mit Ampel ----------
function baueStart(st, grafik, andere) {
  const { P, F, breite: W, gruppe: g } = st, halb = W / 2, schatten = grafik > 0, sg = new THREE.Group(); sg.position.copy(P[0]); sg.rotation.y = Math.atan2(F[0].x, F[0].z);
  const l = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.6), new THREE.MeshStandardMaterial({ map: T.schachbrett(), roughness: 0.7 })); l.rotation.x = -Math.PI / 2; l.position.y = 0.06; l.receiveShadow = true; sg.add(l);
  const pm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false });
  for (let n = 0; n < 8; n++) { const p = punktBei(st, -4.4 - Math.floor(n / 2) * 5, (n % 2 ? 1 : -1) * W * 0.2), m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.18), pm); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, p.winkel, 0); m.position.set(p.x, p.y + 0.07, p.z); g.add(m); }
  // Bogen nur, wenn darüber Platz ist (keine Hochbahn, die eigene Strecke nicht darüber)
  const eng = (x, z, y) => andere.some((s) => s.punkte.some((p) => p[2] > y + 1 && p[2] < y + 11 && Math.hypot(p[0] - x, p[1] - z) < s.breite / 2 + halb + 4)) || st.P.some((p) => p.y > y + 3 && p.y < y + 11 && Math.hypot(p.x - x, p.z - z) < W + 4);
  const hoehe = eng(P[0].x, P[0].z, P[0].y) ? 0 : 6.2, q = halb + BANDE_ABSTAND + 0.5, M = (f, o = {}) => new THREE.MeshStandardMaterial({ color: f, roughness: 0.5, ...o });
  if (hoehe) {
    for (const [s, f] of [[-1, '#e8453c'], [1, '#3a8ce0']]) for (const [geo, mat] of [[new THREE.CylinderGeometry(0.42, 0.42, hoehe, 6).translate(0, hoehe / 2, 0), M(f)], [new THREE.ConeGeometry(0.43, 1, 6).translate(0, hoehe + 0.5, 0), M('#e8c890', { roughness: 0.8 })], [new THREE.ConeGeometry(0.2, 0.5, 6).translate(0, hoehe + 1.05, 0), M(f)]]) { const m = new THREE.Mesh(geo, mat); m.position.x = s * q; m.castShadow = schatten; sg.add(m); }
    const schild = new THREE.Mesh(new THREE.BoxGeometry(2 * q - 0.7, 1.7, 0.14), [0, 0, 0, 0, 1, 1].map((k) => M(k ? '#ffffff' : '#b48d5d', { map: k ? T.pappSchild('START · ZIEL') : null, roughness: 0.9 }))); schild.position.y = hoehe - 0.75; schild.castShadow = schatten; sg.add(schild);
  }
  for (let k = 0; k < 5; k++) { const mat = M('#3a1010', { emissive: '#ff2020', emissiveIntensity: 0, roughness: 0.1 }), m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), mat); if (hoehe) m.position.set((k - 2) * 0.9, hoehe + 0.42, 0); else m.position.set(q + 0.4, 1.6, 2 + (k - 2) * 0.9); sg.add(m); st.startlampen.push(mat); }
  g.add(sg);
}

// ---------- Die anderen Strecken des Zimmers ----------
function nebenstrecke(st, def, grafik, farbe) {
  const n = { def, thema: st.thema, gruppe: st.gruppe, breite: def.breite, ...linie(def) }; n.kiesFeld = kiesFelder(n);
  const mat = (GEMEINSAM.belag ||= new THREE.MeshStandardMaterial({ color: '#4a4b52', roughness: 0.85 }));
  n.grenzeL = new Float32Array(n.N); n.grenzeR = new Float32Array(n.N); const h = def.breite / 2 + BANDE_ABSTAND; for (let i = 0; i < n.N; i++) { n.grenzeL[i] = h + (n.kiesFeld.l[i] ? KIES_BREITE : 0); n.grenzeR[i] = h + (n.kiesFeld.r[i] ? KIES_BREITE : 0); }
  koerper(n, grafik, farbe, mat, true);
  if (def.teppich) absperrBande(n, grafik);
  else { const { band } = HELFER(n), wm = (GEMEINSAM.wand ||= new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: 0.6, side: THREE.DoubleSide }));
    for (const s of [-1, 1]) { const q = (d) => (i) => s * ((s > 0 ? n.grenzeR[i] : n.grenzeL[i]) + d); for (const [a, b, ya, yb] of [[0.1, 0.1, 0, 1.25], [0.1, 0.65, 1.25, 1.25], [0.65, 0.65, 1.25, 0]]) { const m = new THREE.Mesh(band(q(a), q(b), ya, yb), wm); m.receiveShadow = true; m.castShadow = grafik > 1; st.gruppe.add(m); } } }
  baueTunnel(n, grafik);
  // Kleines Holzauto, das hier seine Runden dreht
  const a = new THREE.Group(), M = (f) => new THREE.MeshStandardMaterial({ color: f, roughness: 0.4 }), teil = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = grafik > 0; a.add(o); }, lack = M(farbe), dunkel = M('#2a2a2e');
  teil(new THREE.CapsuleGeometry(0.62, 1.5, 5, 12).rotateX(Math.PI / 2).scale(1.05, 0.72, 1), lack, 0, 0.78, 0); teil(new THREE.SphereGeometry(0.6, 14, 10).scale(0.85, 0.75, 1.1), M('#f6eeda'), 0, 1.15, -0.15);
  for (const x of [-0.72, 0.72]) for (const z of [-0.75, 0.75]) teil(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 14).rotateZ(Math.PI / 2), dunkel, x, 0.42, z);
  st.gruppe.add(a); const lage = { x: 0, y: 0, z: 0 }; (st.neben ||= []).push(lage); let s = Math.random() * n.L; const v = 11 + Math.random() * 5;
  st.animiert.push((t, dt) => { s += v * (dt || 0.016); const p = punktBei(n, s, Math.sin(s * 0.05) * 1.2), vor = punktBei(n, s + 2, 0); a.position.set(p.x, p.y, p.z); a.rotation.order = 'YXZ'; a.rotation.set(-Math.atan2(vor.y - p.y, 2), p.winkel, 0); lage.x = p.x; lage.y = p.y; lage.z = p.z; });
}

// ---------- Wo bin ich? ----------
// Sucht in der Nähe des letzten bekannten Punkts den nächsten Streckenpunkt. Bei der Brücke entscheidet die Höhe,
// welche der beiden übereinanderliegenden Fahrbahnen gemeint ist. nurNah: nie die ganze Strecke absuchen.
export function finde(st, x, y, z, hinweis, nurNah = false) {
  const N = st.N;
  let best = -1, bestD = 1e18;
  const suche = (von, bis) => {
    for (let k = von; k <= bis; k++) {
      const i = ((k % N) + N) % N, p = st.P[i];
      const dy = p.y - y;
      const d = (p.x - x) ** 2 + (p.z - z) ** 2 + (Math.abs(dy) > 2.2 ? dy * dy * 40 : 0);
      if (d < bestD) { bestD = d; best = i; }
    }
  };
  if (hinweis >= 0) suche(hinweis - 14, hinweis + 14);
  if (best < 0 || (!nurNah && bestD > (st.breite * 1.5) ** 2)) suche(0, N - 1);
  let i = best, j = (best + 1) % N;
  let a = st.P[i], b = st.P[j];
  let dx = b.x - a.x, dz = b.z - a.z;
  let t = ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz);
  if (t < 0) { j = i; i = (i - 1 + N) % N; a = st.P[i]; b = st.P[j]; dx = b.x - a.x; dz = b.z - a.z; t = ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz); }
  t = Math.max(0, Math.min(1, t));
  const px = a.x + dx * t, pz = a.z + dz * t;
  const r = st.R[i];
  const quer = (x - px) * r.x + (z - pz) * r.z;
  const hoehe = a.y + (b.y - a.y) * t;
  const s = st.dist[i] + (st.dist[i + 1] - st.dist[i]) * t;
  return { i, t, quer, hoehe, s, links: st.grenzeL[i], rechts: st.grenzeR[i] };
}

// Punkt auf der Strecke bei Weg s (beliebig, wird umgebrochen) und seitlichem Versatz
export function punktBei(st, s, quer = 0) {
  const L = st.L;
  s = ((s % L) + L) % L;
  let lo = 0, hi = st.N - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (st.dist[m] <= s) lo = m; else hi = m - 1; }
  const i = lo, j = (i + 1) % st.N, t = (s - st.dist[i]) / Math.max(1e-6, st.dist[i + 1] - st.dist[i]);
  const a = st.P[i], b = st.P[j], r = st.R[i], fw = st.F[i];
  return {
    x: a.x + (b.x - a.x) * t + r.x * quer, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t + r.z * quer,
    winkel: Math.atan2(fw.x, fw.z), i,
  };
}
