// Die fünf Strecken: Verlauf, Aussehen und alles, was die Autos über den Boden wissen müssen.
// Jede Strecke ist ein kleines Diorama, das ganz ins Bild passt (die Kamera schaut fest von schräg oben).
// Eine Strecke ist eine geschlossene Kurve durch Stützpunkte [x, z, Höhe]. baueStrecke() rechnet alle 1,5 Einheiten
// einen Punkt mit Richtung, „rechts“-Vektor und Höhe, glättet zu enge Kurven und baut Fahrbahn, Randsteine, Banden,
// Brücken, Kisten, Turbo-Felder, Tribüne mit Publikum und die Landschaft drumherum.
import * as THREE from 'three';
import * as T from './textur.js';

// ---------- Themen ----------
const THEMEN = {
  hinterhof: {
    fahrbahn: 'asphalt', boden: 'gras', kerbe: ['#d8352b', '#f5f5f0'], wand: 'reifen', sockel: '#6b5a45', maehen: true,
    himmel: ['#5b9be0', '#d7ebff'], nebel: '#cfe4f7',
    sonne: { farbe: '#fff1d6', staerke: 3.2, richtung: [-0.55, 1, 0.45] }, umgebung: ['#cfe6ff', '#3f6b2a', 0.9],
    deko: [['baum', 34], ['busch', 50], ['blumen', 40], ['huetchen', 24], ['gras', 1400], ['teich', 1], ['zaun', 1], ['schuppen', 2]], grip: 1, bloom: 0.25,
  },
  duene: {
    fahrbahn: 'sand', boden: 'duene', kerbe: ['#2f6fd6', '#f5f5f0'], wand: 'heu', sockel: '#b88a52',
    himmel: ['#3f8fd6', '#ffe1ad'], nebel: '#f3d9ae',
    sonne: { farbe: '#ffe0b0', staerke: 3.6, richtung: [0.6, 0.85, 0.35] }, umgebung: ['#ffe9c9', '#a8783f', 0.8],
    deko: [['kaktus', 30], ['fels', 40], ['palme', 16], ['huetchen', 16], ['schirm', 6], ['teich', 1]], grip: 0.86, bloom: 0.25,
  },
  baustelle: {
    fahrbahn: 'erde', boden: 'kies', kerbe: ['#f0c419', '#1c1c1c'], wand: 'beton', sockel: '#8b8780',
    himmel: ['#7ea7c9', '#e7e1d2'], nebel: '#dcd5c4',
    sonne: { farbe: '#fff0d6', staerke: 3.0, richtung: [-0.4, 1, 0.5] }, umgebung: ['#e6e6e6', '#6a5a45', 0.9],
    deko: [['container', 14], ['fass', 36], ['rohr', 6], ['huetchen', 40], ['sandhaufen', 10], ['kran', 1], ['palette', 14], ['bagger', 2]], grip: 0.93, bloom: 0.25,
  },
  eis: {
    fahrbahn: 'eis', boden: 'schnee', kerbe: ['#2d5fd0', '#ffffff'], wand: 'schnee', sockel: '#d6e4f0',
    himmel: ['#8db3d9', '#f1f6fb'], nebel: '#e8f0f8',
    sonne: { farbe: '#f4f8ff', staerke: 2.1, richtung: [0.4, 0.8, 0.6] }, umgebung: ['#dfeaf7', '#6d8299', 0.75],
    deko: [['tanne', 70], ['schneemann', 8], ['fels', 14], ['huette', 3], ['teich', 1]], grip: 0.5, bloom: 0.3,
  },
  nacht: {
    fahrbahn: 'nacht', boden: 'pflaster', kerbe: ['#ff3fa4', '#1d1e2a'], wand: 'leitplanke', sockel: '#262838', nacht: true,
    himmel: ['#05060f', '#2a1f4a'], nebel: '#120f24',
    sonne: { farbe: '#9fb0ff', staerke: 0.9, richtung: [0.3, 1, 0.4] }, umgebung: ['#6a70b0', '#1a1420', 0.9],
    deko: [['laterne', 0], ['parkdeck', 1], ['geparkt', 14], ['hochhaus', 26], ['neonschild', 6]], grip: 1.04, bloom: 1.1,
  },
};

// ---------- Strecken (kompakt, damit die ganze Strecke ins Bild passt) ----------
function baustellenAcht() {
  const p = [];
  for (let k = 0; k < 24; k++) {
    const t = 0.35 + (k / 24) * Math.PI * 2;
    const u = Math.min(1, Math.max(0, (-Math.cos(t) - 0.05) / 0.55));
    p.push([70 * Math.sin(t), 40 * Math.sin(2 * t), 6.5 * u * u * (3 - 2 * u)]);
  }
  return p;
}

export const STRECKEN = [
  {
    id: 'hinterhof', name: 'Hinterhof-Ring', text: 'Asphalt im Garten, viel Grip, enge Haarnadeln', thema: 'hinterhof', breite: 10,
    punkte: [[-40, -32], [10, -32], [44, -31], [62, -22], [64, -6], [54, 2], [36, -4], [22, -10], [8, -6], [4, 8], [16, 20], [40, 18], [58, 19], [72, 28], [66, 42], [46, 45], [20, 40], [-10, 36], [-24, 22], [-40, 28], [-56, 38], [-70, 28], [-70, 0], [-62, -24]],
    kisten: [0.2, 0.47, 0.75], turbos: [[0.06, 0], [0.62, 0]],
  },
  {
    id: 'duene', name: 'Dünensprung', text: 'Sandpiste mit drei Schanzen', thema: 'duene', breite: 10,
    punkte: [[-50, -34, 0], [-10, -34, 0], [8, -34, 2.2], [20, -34, 0], [48, -32, 0], [66, -18, 0], [60, 0, 0], [40, 4, 0], [26, 14, 1.8], [36, 26, 0], [58, 28, 0], [72, 38], [66, 51], [48, 53, 0], [20, 48, 0], [-6, 40, 0], [-20, 24, 0], [-14, 8, 0], [-28, -4, 0], [-50, 0, 2.4], [-62, 8, 0.2], [-72, 0, 0], [-70, -24, 0]],
    kisten: [0.17, 0.45, 0.72], turbos: [[0.03, 0], [0.38, 0], [0.88, 0]],
  },
  {
    id: 'baustelle', name: 'Baustellen-Acht', text: 'Eine Acht mit Brücke über die Kreuzung', thema: 'baustelle', breite: 10,
    punkte: baustellenAcht(),
    kisten: [0.15, 0.4, 0.65, 0.9], turbos: [[0.28, 0], [0.78, 0]],
  },
  {
    id: 'eis', name: 'Eiskanal', text: 'Glatteis: früh lenken, sanft Gas geben', thema: 'eis', breite: 12,
    punkte: [[-56, -32, 0], [20, -32, 0], [58, -27, 0.5], [72, -6, 1.5], [58, 16, 2.5], [64, 40, 2.5], [44, 56, 2], [12, 50, 1.2], [-6, 30, 0.5], [-28, 42, 0.5], [-56, 52, 0.4], [-76, 32, 0.2], [-62, 10, 0], [-74, -14, 0]],
    kisten: [0.22, 0.5, 0.78], turbos: [[0.05, 0], [0.6, 0]],
  },
  {
    id: 'nacht', name: 'Neonhafen', text: 'Nachts auf dem Parkdeck, kurvig und lang', thema: 'nacht', breite: 10,
    punkte: [[-50, -36], [30, -36], [58, -34], [70, -22], [60, -10], [40, -12], [24, -17], [8, -14], [4, -2], [20, 8], [48, 10], [70, 22], [68, 38], [50, 46], [30, 38], [14, 28], [-2, 34], [-6, 48], [-30, 52], [-46, 40], [-34, 24], [-18, 14], [-24, -2], [-46, 4], [-66, 18], [-78, 6], [-72, -22]],
    kisten: [0.13, 0.36, 0.6, 0.83], turbos: [[0.04, 0], [0.5, 0]],
  },
];

export const BANDE_ABSTAND = 2.6; // so weit hinter dem Fahrbahnrand steht die Bande
const KERBE = 1.1;
const R_MIN = 8.5;

// ---------- Bau ----------
export function baueStrecke(def, qualitaet = 1) {
  const thema = THEMEN[def.thema];
  const gruppe = new THREE.Group();
  const W = def.breite, halb = W / 2;
  const kurve = new THREE.CatmullRomCurve3(def.punkte.map((p) => new THREE.Vector3(p[0], (p[2] || 0) + 0.06, p[1])), true, 'centripetal');
  const N0 = Math.round(kurve.getLength() / 1.5);
  const P = kurve.getSpacedPoints(N0).slice(0, N0);
  const N = P.length;
  // Zu enge Kurven glätten (sonst falten sich Fahrbahnrand und Banden)
  const radius = (i) => {
    const a = P[(i - 2 + N) % N], b = P[i], d = P[(i + 2) % N];
    const ab = Math.hypot(b.x - a.x, b.z - a.z), bd = Math.hypot(d.x - b.x, d.z - b.z), ad = Math.hypot(d.x - a.x, d.z - a.z);
    const kreuz = Math.abs((b.x - a.x) * (d.z - a.z) - (b.z - a.z) * (d.x - a.x));
    return (ab * bd * ad) / (2 * kreuz + 1e-9);
  };
  for (let runde = 0; runde < 60; runde++) {
    const eng = []; for (let i = 0; i < N; i++) if (radius(i) < R_MIN) eng.push(i);
    if (!eng.length) break;
    for (const i of eng) for (const k of [-1, 0, 1]) {
      const j = (i + k + N) % N, a = P[(j - 1 + N) % N], b = P[(j + 1) % N];
      P[j].x += ((a.x + b.x) / 2 - P[j].x) * 0.5; P[j].z += ((a.z + b.z) / 2 - P[j].z) * 0.5;
    }
  }
  const dist = new Float32Array(N + 1), R = [], F = [];
  for (let i = 0; i < N; i++) {
    const a = P[(i - 1 + N) % N], b = P[(i + 1) % N];
    const f = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize();
    F.push(f); R.push(new THREE.Vector3(-f.z, 0, f.x)); // rechts, von hinten gesehen
    if (i > 0) dist[i] = dist[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
  }
  const L = dist[N - 1] + Math.hypot(P[0].x - P[N - 1].x, P[0].z - P[N - 1].z);
  dist[N] = L;
  // Krümmung über die nächsten 12 Punkte (für KI und Randsteine)
  const kruemmung = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = F[i], b = F[(i + 12) % N];
    kruemmung[i] = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z);
  }
  // Innen in engen Kurven passen Seitenstreifen und Bande nicht ganz hin: dort rücken sie näher
  const innenR = new Float32Array(N), seiteInnen = new Int8Array(N);
  for (let i = 0; i < N; i++) {
    let r = 1e9; for (let k = -4; k <= 4; k++) r = Math.min(r, radius((i + k + N) % N));
    innenR[i] = r;
    const d = (F[(i + 1) % N].x - F[(i - 1 + N) % N].x) * R[i].x + (F[(i + 1) % N].z - F[(i - 1 + N) % N].z) * R[i].z;
    seiteInnen[i] = d > 0 ? 1 : -1;
  }
  const versatz = (i, q) => (Math.sign(q) === seiteInnen[i] ? Math.sign(q) * Math.min(Math.abs(q), innenR[i] * 0.88) : q);
  const grenzeL = new Float32Array(N), grenzeR = new Float32Array(N);
  for (let i = 0; i < N; i++) { grenzeR[i] = versatz(i, halb + BANDE_ABSTAND); grenzeL[i] = -versatz(i, -(halb + BANDE_ABSTAND)); }

  const strecke = { def, thema, N, L, P, R, F, dist, kruemmung, breite: W, gruppe, kisten: [], turbos: [], grenzeL, grenzeR, animiert: [], startlampen: [], lichter: [] };
  const schatten = qualitaet > 0;

  // ---- Bänder entlang der Strecke ----
  const band = (innen, aussen, hoehe, vSkala, uBreite = 1, nur = null) => {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const k = i % N, p = P[k], r = R[k];
      for (const [q0, u] of [[innen, 0], [aussen, uBreite]]) {
        const q = versatz(k, q0);
        pos.push(p.x + r.x * q, p.y + hoehe, p.z + r.z * q);
        uv.push(u, dist[i] / vSkala);
      }
      if (i < N && (!nur || nur(k))) { const a = i * 2; if (aussen > innen) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const wand = (seite, unten, oben, vSkala, nur = null) => {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const k = i % N, p = P[k], r = R[k], q = versatz(k, seite);
      const x = p.x + r.x * q, z = p.z + r.z * q;
      pos.push(x, unten(p.y), z, x, oben(p.y), z);
      uv.push(dist[i] / vSkala, 0, dist[i] / vSkala, (oben(p.y) - unten(p.y)) / 4);
      if (i < N && (!nur || nur(k))) { const a = i * 2; if (seite > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  // Fahrbahn
  const fb = T.fahrbahnSatz(thema.fahrbahn);
  const eis = thema.fahrbahn === 'eis';
  const strassenMat = new THREE.MeshStandardMaterial({
    map: fb.map, normalMap: fb.normalMap, normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: eis ? 0.12 : thema.nacht ? 0.32 : thema.fahrbahn === 'asphalt' ? 0.82 : 0.95, metalness: eis ? 0.1 : thema.nacht ? 0.15 : 0,
    envMapIntensity: thema.nacht ? 1.4 : eis ? 0.9 : 0.35,
  });
  strassenMat.userData.spiegelt = true;
  const fahrbahn = new THREE.Mesh(band(-halb, halb, 0, 8), strassenMat);
  fahrbahn.receiveShadow = true;
  gruppe.add(fahrbahn);

  // Randsteine nur in den Kurven, wie an echten Strecken
  const kerbeMat = new THREE.MeshStandardMaterial({ map: T.kerbe(...thema.kerbe), roughness: 0.6, emissive: thema.nacht ? '#ff3fa4' : '#000000', emissiveIntensity: thema.nacht ? 0.5 : 0 });
  // Randstein dort, wo die Krümmung in der Nähe groß genug ist (mit etwas Vorlauf vor und nach der Kurve)
  const kurvig = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (Math.abs(kruemmung[i]) > 0.28) for (let k = -3; k <= 14; k++) kurvig[(i + k + N) % N] = 1;
  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(band(s * (halb - 0.15), s * (halb + KERBE), 0.025, 3, 1, (i) => kurvig[i]), kerbeMat);
    k.receiveShadow = true; gruppe.add(k);
  }
  // Seitenstreifen bis zur Bande
  const bs = T.bodenSatz(thema.boden);
  const randMat = new THREE.MeshStandardMaterial({ map: bs.map, normalMap: bs.normalMap, roughness: 1, color: thema.nacht ? '#9aa0b8' : '#dddddd' });
  bs.map.repeat.set(1, 1);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(band(s * halb, s * (halb + BANDE_ABSTAND + 0.8), -0.015, 16, 0.25), randMat);
    r.receiveShadow = true; gruppe.add(r);
  }
  // Sockel unter erhöhten Stellen (Schanzen, Hügel, Brücke)
  const sockelMat = new THREE.MeshStandardMaterial({ color: thema.sockel, roughness: 0.95 });
  const hoch = (k) => P[k].y > 0.25 || P[(k + 1) % N].y > 0.25;
  for (const s of [-1, 1]) {
    const q = s * (halb + BANDE_ABSTAND + 0.8);
    const m = new THREE.Mesh(wand(q, (y) => (y < 3 ? -0.3 : y - 1.2), (y) => y - 0.01, 4, hoch), sockelMat);
    m.receiveShadow = true; m.castShadow = schatten; gruppe.add(m);
  }
  const unter = new THREE.Mesh(band(halb + BANDE_ABSTAND + 0.8, -(halb + BANDE_ABSTAND + 0.8), -1.2, 8, 1, (k) => P[k].y > 3), sockelMat);
  gruppe.add(unter);
  // Brückenpfeiler
  const pfeilerGeo = new THREE.CylinderGeometry(0.7, 0.9, 1, 12);
  for (let i = 0; i < N; i += 6) {
    const p = P[i];
    if (p.y < 3) continue;
    for (const q of [-(halb + 1.5), halb + 1.5]) {
      const x = p.x + R[i].x * q, z = p.z + R[i].z * q;
      let frei = true;
      for (let j = 0; j < N; j += 2) {
        if (P[j].y > p.y - 3) continue;
        if ((P[j].x - x) ** 2 + (P[j].z - z) ** 2 < (halb + BANDE_ABSTAND + 1.5) ** 2) { frei = false; break; }
      }
      if (!frei) continue;
      const pf = new THREE.Mesh(pfeilerGeo, sockelMat);
      pf.scale.y = p.y - 1.1; pf.position.set(x, (p.y - 1.1) / 2, z);
      pf.castShadow = schatten; pf.receiveShadow = true; gruppe.add(pf);
    }
  }

  // ---- Grenzen und Boden ----
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of P) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  const rand0 = halb + BANDE_ABSTAND + 1;
  strecke.grenzen = { minX: minX - rand0, maxX: maxX + rand0, minZ: minZ - rand0, maxZ: maxZ + rand0, mitteX: (minX + maxX) / 2, mitteZ: (minZ + maxZ) / 2 };
  const gz = strecke.grenzen;
  const groesse = Math.max(gz.maxX - gz.minX, gz.maxZ - gz.minZ) + 260;
  const bodenTex = bs.map.clone(); bodenTex.needsUpdate = true; bodenTex.repeat.set(groesse / 16, groesse / 16);
  const bodenRel = bs.normalMap.clone(); bodenRel.needsUpdate = true; bodenRel.repeat.set(groesse / 16, groesse / 16);
  const bodenMesh = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), new THREE.MeshStandardMaterial({ map: bodenTex, normalMap: bodenRel, roughness: 1, color: thema.nacht ? '#a0a6c0' : '#ffffff' }));
  bodenMesh.rotation.x = -Math.PI / 2;
  bodenMesh.position.set(gz.mitteX, -0.03, gz.mitteZ);
  bodenMesh.receiveShadow = true;
  gruppe.add(bodenMesh);
  if (thema.maehen) { // gemähte Streifen im Rasen
    const m = new THREE.Mesh(new THREE.PlaneGeometry(gz.maxX - gz.minX + 120, gz.maxZ - gz.minZ + 80), new THREE.MeshStandardMaterial({ map: T.maehStreifen(18), transparent: true, depthWrite: false, roughness: 1 }));
    m.rotation.x = -Math.PI / 2; m.position.set(gz.mitteX, -0.025, gz.mitteZ); m.receiveShadow = true; m.renderOrder = -1;
    gruppe.add(m);
  }

  baueBanden(strecke, qualitaet, versatz);
  baueStart(strecke, qualitaet);

  // ---- Turbo-Felder ----
  const turboTex = T.turboPfeile();
  const turboMat = new THREE.MeshStandardMaterial({ map: turboTex, emissive: '#ff9a20', emissiveIntensity: 1.2, emissiveMap: turboTex, roughness: 0.4 });
  for (const [anteil, quer] of def.turbos || []) {
    const i = Math.round(anteil * N) % N;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.2), turboMat);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(F[i].x, F[i].z) + Math.PI; m.rotation.x = -Math.PI / 2;
    const q = quer * W;
    m.position.set(P[i].x + R[i].x * q, P[i].y + 0.05, P[i].z + R[i].z * q);
    gruppe.add(m);
    strecke.turbos.push({ i, quer: q, x: m.position.x, z: m.position.z, mesh: m });
  }
  strecke.animiert.push((t) => { turboMat.emissiveIntensity = 0.8 + Math.sin(t * 6) * 0.5; });

  // ---- Kisten (Plätze; die Kisten selbst baut das Spiel) ----
  for (const anteil of def.kisten || []) {
    const i = Math.round(anteil * N) % N;
    for (const f of [-0.3, -0.1, 0.1, 0.3]) {
      const q = f * W;
      strecke.kisten.push({ i, quer: q, x: P[i].x + R[i].x * q, y: P[i].y + 1, z: P[i].z + R[i].z * q });
    }
  }

  // ---- Licht ----
  strecke.himmel = T.himmel(...thema.himmel);
  strecke.nebel = new THREE.Fog(thema.nebel, 420, 1300);
  const [hOben, hUnten, hStark] = thema.umgebung;
  gruppe.add(new THREE.HemisphereLight(hOben, hUnten, hStark));
  const sonne = new THREE.DirectionalLight(thema.sonne.farbe, thema.sonne.staerke);
  const sr = new THREE.Vector3(...thema.sonne.richtung).normalize();
  const mitte = new THREE.Vector3(gz.mitteX, 0, gz.mitteZ);
  sonne.position.copy(mitte).addScaledVector(sr, 160);
  sonne.target.position.copy(mitte);
  if (schatten) {
    sonne.castShadow = true;
    const aus = Math.max(gz.maxX - gz.minX, gz.maxZ - gz.minZ) / 2 + 30;
    const sc = sonne.shadow.camera;
    sc.left = -aus; sc.right = aus; sc.top = aus; sc.bottom = -aus; sc.near = 40; sc.far = 320;
    const n = qualitaet > 1 ? 4096 : 2048;
    sonne.shadow.mapSize.set(n, n);
    sonne.shadow.bias = -0.0004; sonne.shadow.normalBias = 0.35; sonne.shadow.radius = 3;
  }
  gruppe.add(sonne, sonne.target);
  strecke.sonne = sonne;

  baueDeko(strecke, qualitaet);
  strecke.aktualisieren = (t, dt) => { for (const f of strecke.animiert) f(t, dt); };
  return strecke;
}

// ---------- Banden: echte 3D-Teile statt bemalter Wände ----------
function langsDerBande(st, seite, abstand, versatz, jedes) {
  // Ruft jedes(x, y, z, winkel, i, n) alle „abstand“ Einheiten auf der Bandenlinie einer Seite
  const q0 = seite * (st.breite / 2 + BANDE_ABSTAND + 0.45);
  let rest = 0, n = 0, alt = null;
  for (let i = 0; i <= st.N; i++) {
    const k = i % st.N, p = st.P[k], r = st.R[k], q = versatz(k, q0);
    const x = p.x + r.x * q, z = p.z + r.z * q;
    if (alt) {
      const d = Math.hypot(x - alt.x, z - alt.z);
      rest += d;
      while (rest >= abstand) {
        rest -= abstand;
        const t = 1 - rest / Math.max(d, 1e-6);
        jedes(alt.x + (x - alt.x) * t, alt.y + (p.y - alt.y) * t, alt.z + (z - alt.z) * t, Math.atan2(x - alt.x, z - alt.z), k, n++);
      }
    }
    alt = { x, y: p.y, z };
  }
}

function baueBanden(st, qualitaet, versatz) {
  const th = st.thema, g = st.gruppe, schatten = qualitaet > 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sk = new THREE.Vector3();
  const sammeln = (abstand, f) => { const l = []; for (const s of [-1, 1]) langsDerBande(st, s, abstand, versatz, (x, y, z, w, i, n) => f(l, x, y, z, w, n, s)); return l; };
  const setzen = (geo, mat, orte, farbe) => {
    const im = new THREE.InstancedMesh(geo, mat, orte.length);
    orte.forEach((o, k) => {
      e.set(o.rx || 0, o.w, o.rz || 0); q.setFromEuler(e); sk.set(o.sx || 1, o.sy || 1, o.sz || 1); v.set(o.x, o.y, o.z);
      m4.compose(v, q, sk); im.setMatrixAt(k, m4);
      if (farbe) im.setColorAt(k, farbe(o, k));
    });
    im.castShadow = schatten; im.receiveShadow = true; g.add(im); return im;
  };
  const zz = T.zufallsquelle(st.N * 7);

  if (th.wand === 'reifen') {
    // Reifenstapel: zwei Lagen, einzelne weiß oder rot bemalt
    const geo = new THREE.TorusGeometry(0.5, 0.24, 10, 18); geo.rotateX(Math.PI / 2);
    const orte = sammeln(1.05, (l, x, y, z, w, n) => { for (let h = 0; h < 2; h++) l.push({ x: x + (h ? 0.05 : 0), y: y + 0.24 + h * 0.46, z, w: w + h * 0.7, n }); });
    const schwarz = new THREE.Color('#1c1c1f'), weiss = new THREE.Color('#e8e8e8'), rot = new THREE.Color('#c8322a');
    setzen(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), orte, (o) => (o.n % 8 === 0 ? weiss : o.n % 8 === 4 ? rot : schwarz));
  } else if (th.wand === 'heu') {
    const geo = new THREE.CylinderGeometry(0.62, 0.62, 1.7, 14); geo.rotateX(Math.PI / 2); geo.translate(0, 0.6, 0);
    const tex = T.blattwerk('#d8b45a'); tex.repeat.set(2, 1);
    const orte = sammeln(1.78, (l, x, y, z, w) => l.push({ x, y, z, w }));
    setzen(geo, new THREE.MeshStandardMaterial({ map: tex, color: '#ffffff', roughness: 1 }), orte, () => new THREE.Color().setHSL(0.11 + zz() * 0.02, 0.55, 0.55 + zz() * 0.1));
    // Bindeschnüre
    const ring = new THREE.TorusGeometry(0.63, 0.03, 4, 18); ring.translate(0, 0.6, 0);
    const ringe = []; for (const o of orte) for (const d of [-0.45, 0.45]) ringe.push({ x: o.x + Math.sin(o.w) * d, y: o.y, z: o.z + Math.cos(o.w) * d, w: o.w });
    setzen(ring, new THREE.MeshStandardMaterial({ color: '#7a2a1a', roughness: 0.8 }), ringe);
  } else if (th.wand === 'beton') {
    // Leitwand-Elemente mit Trapez-Querschnitt
    const form = new THREE.Shape();
    form.moveTo(-0.45, 0); form.lineTo(0.45, 0); form.lineTo(0.42, 0.25); form.lineTo(0.18, 0.5); form.lineTo(0.15, 1.0); form.lineTo(-0.15, 1.0); form.lineTo(-0.18, 0.5); form.lineTo(-0.42, 0.25); form.lineTo(-0.45, 0);
    const geo = new THREE.ExtrudeGeometry(form, { depth: 1.95, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }); geo.translate(0, 0, -0.975);
    const orte = sammeln(2.05, (l, x, y, z, w, n) => l.push({ x, y, z, w, n }));
    setzen(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), orte, (o) => new THREE.Color(o.n % 2 ? '#d23c2c' : '#e9e6df'));
  } else if (th.wand === 'schnee') {
    const geo = new THREE.IcosahedronGeometry(0.9, 1);
    const orte = sammeln(0.9, (l, x, y, z, w) => l.push({ x: x + (zz() - 0.5) * 0.4, y: y + 0.15, z: z + (zz() - 0.5) * 0.4, w: zz() * 6, sx: 0.9 + zz() * 0.5, sy: 0.55 + zz() * 0.35, sz: 0.9 + zz() * 0.5 }));
    setzen(geo, new THREE.MeshStandardMaterial({ color: '#dbe7f3', roughness: 0.85 }), orte);
    // Rote Stangen als Markierung
    const stange = new THREE.CylinderGeometry(0.05, 0.05, 2, 6); stange.translate(0, 1, 0);
    const st2 = sammeln(5, (l, x, y, z, w) => l.push({ x, y, z, w }));
    setzen(stange, new THREE.MeshStandardMaterial({ color: '#d0302a', roughness: 0.5 }), st2);
  } else if (th.wand === 'leitplanke') {
    const pfosten = new THREE.BoxGeometry(0.14, 0.9, 0.14); pfosten.translate(0, 0.45, 0);
    setzen(pfosten, new THREE.MeshStandardMaterial({ color: '#9aa0aa', metalness: 0.8, roughness: 0.35 }), sammeln(2, (l, x, y, z, w) => l.push({ x, y, z, w })));
    const planke = new THREE.BoxGeometry(0.08, 0.34, 2.05); planke.translate(0, 0.62, 0);
    const plankeMat = new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.9, roughness: 0.25 }); plankeMat.userData.spiegelt = true;
    setzen(planke, plankeMat, sammeln(2, (l, x, y, z, w) => l.push({ x, y, z, w })));
    // Leuchtstreifen oben auf der Planke
    const neon = new THREE.BoxGeometry(0.1, 0.06, 2.0); neon.translate(0, 0.82, 0);
    const orte = sammeln(2, (l, x, y, z, w, n, s) => l.push({ x, y, z, w, s }));
    setzen(neon, new THREE.MeshBasicMaterial({ color: '#ffffff' }), orte, (o) => new THREE.Color(o.s > 0 ? '#ff4fb4' : '#3fe8ff').multiplyScalar(2.2)).castShadow = false;
  }
}

// ---------- Start: Linie, Startplätze, Startbrücke mit Ampel, Tribüne ----------
function baueStart(st, qualitaet) {
  const { P, F, R, breite: W, thema: th, gruppe: g } = st;
  const halb = W / 2, schatten = qualitaet > 0;
  const sg = new THREE.Group();
  sg.position.copy(P[0]);
  sg.rotation.y = Math.atan2(F[0].x, F[0].z);
  const linie = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.6), new THREE.MeshStandardMaterial({ map: T.schachbrett(), roughness: 0.7 }));
  linie.rotation.x = -Math.PI / 2; linie.position.y = 0.035; linie.receiveShadow = true; sg.add(linie);
  // Startplätze
  const platzMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 });
  for (let n = 0; n < 8; n++) {
    const reihe = Math.floor(n / 2), q = (n % 2 ? 1 : -1) * W * 0.2;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.18), platzMat);
    m.rotation.x = -Math.PI / 2; m.position.set(-q, 0.04, -4.4 - reihe * 5); sg.add(m);
  }
  // Startbrücke mit Werbung und fünf Lampen
  const metall = new THREE.MeshStandardMaterial({ color: '#d0d4da', metalness: 0.85, roughness: 0.3 });
  metall.userData.spiegelt = true;
  for (const s of [-1, 1]) { const pf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.4, 0.5), metall); pf.position.set(s * (halb + 1.8), 3.2, 0); pf.castShadow = schatten; sg.add(pf); }
  const traeger = new THREE.Mesh(new THREE.BoxGeometry(W + 4.1, 1.3, 0.5), metall); traeger.position.set(0, 6.2, 0); traeger.castShadow = schatten; sg.add(traeger);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(W + 3.6, 1.1), new THREE.MeshStandardMaterial({ map: T.werbung(0), emissive: th.nacht ? '#ffffff' : '#000000', emissiveMap: th.nacht ? T.werbung(0) : null, emissiveIntensity: 0.6 }));
    w.position.set(0, 6.2, s * 0.26); if (s < 0) w.rotation.y = Math.PI; sg.add(w);
  }
  const lampeGeo = new THREE.SphereGeometry(0.28, 12, 8);
  for (let k = 0; k < 5; k++) {
    const mat = new THREE.MeshStandardMaterial({ color: '#330808', emissive: '#ff2020', emissiveIntensity: 0 });
    const l = new THREE.Mesh(lampeGeo, mat); l.position.set((k - 2) * 0.8, 7.25, 0); sg.add(l);
    st.startlampen.push(mat);
  }
  g.add(sg);

  // Tribüne an der Seite mit mehr Platz, entlang der Start-Geraden
  const frei = (q) => { const x = P[0].x + R[0].x * q, z = P[0].z + R[0].z * q; for (let j = 0; j < st.N; j += 2) if ((P[j].x - x) ** 2 + (P[j].z - z) ** 2 < (halb + 10) ** 2 && Math.abs(j - 0) > 30 && Math.abs(j - st.N) > 30) return false; return true; };
  // Lieber auf der von der Kamera abgewandten Seite (Kamera steht meist bei kleinem z), dann schaut die Tribüne ins Bild
  const hinten = R[0].z >= 0 ? 1 : -1;
  const seite = frei(hinten * (halb + 10)) ? hinten : frei(-hinten * (halb + 10)) ? -hinten : 0;
  if (!seite) return;
  const tr = new THREE.Group();
  tr.position.set(P[0].x + R[0].x * seite * (halb + BANDE_ABSTAND + 3.2), P[0].y, P[0].z + R[0].z * seite * (halb + BANDE_ABSTAND + 3.2));
  tr.rotation.y = Math.atan2(F[0].x, F[0].z) + (seite > 0 ? -Math.PI / 2 : Math.PI / 2);
  const laenge = 26, stufen = 4;
  const beton = new THREE.MeshStandardMaterial({ color: th.nacht ? '#3a3d4c' : '#8c8f99', roughness: 0.9 });
  const sitze = new THREE.MeshStandardMaterial({ color: th.nacht ? '#2a3a7a' : '#2f6fd6', roughness: 0.6 });
  for (let k = 0; k < stufen; k++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(laenge, 0.7 + k * 0.7, 1.4), k % 2 ? beton : sitze);
    b.position.set(0, (0.7 + k * 0.7) / 2, -1.2 - k * 1.4 + 0); b.castShadow = schatten; b.receiveShadow = true; tr.add(b);
  }
  // Rückwand mit Fahnenmasten statt Dach (ein Dach würde von oben das Publikum verdecken)
  const wandH = new THREE.Mesh(new THREE.BoxGeometry(laenge, 3.6, 0.3), beton); wandH.position.set(0, 1.8, -1.2 - stufen * 1.4); wandH.castShadow = schatten; tr.add(wandH);
  const fahnen = ['#e63946', '#ffbe0b', '#2a8cf4', '#2ecc71', '#ff7b00'];
  for (let k = 0; k < 5; k++) {
    const x = -laenge / 2 + 1 + k * (laenge - 2) / 4;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 6), metall); mast.position.set(x, 4.1, -1.2 - stufen * 1.4); tr.add(mast);
    const fahne = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8, 6, 1), new THREE.MeshStandardMaterial({ color: fahnen[k], side: THREE.DoubleSide, roughness: 0.7 }));
    fahne.geometry.translate(0.65, 0, 0); fahne.position.set(x, 5.9, -1.2 - stufen * 1.4); tr.add(fahne);
    const pos = fahne.geometry.attributes.position, basisX = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i));
    st.animiert.push((t) => { for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(t * 5 + basisX[i] * 3 + k) * 0.12 * basisX[i]); pos.needsUpdate = true; });
  }
  // Werbebande vorn
  for (let k = 0; k < 3; k++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(laenge / 3 - 0.2, 0.9), new THREE.MeshStandardMaterial({ map: T.werbung(k + 1), emissive: th.nacht ? '#ffffff' : '#000', emissiveMap: th.nacht ? T.werbung(k + 1) : null, emissiveIntensity: 0.5 }));
    w.position.set((k - 1) * laenge / 3, 0.5, -0.48); tr.add(w);
  }
  // Publikum: hüpft, wenn Autos vorbeikommen
  const koerper = new THREE.CapsuleGeometry(0.26, 0.4, 3, 8); koerper.translate(0, 0.46, 0);
  const kopf = new THREE.SphereGeometry(0.2, 8, 6); kopf.translate(0, 1.05, 0);
  const leute = [];
  const zz = T.zufallsquelle(77);
  for (let k = 0; k < stufen; k++) for (let x = -laenge / 2 + 0.6; x < laenge / 2 - 0.4; x += 0.7) {
    if (zz() < 0.18) continue;
    leute.push({ x: x + (zz() - 0.5) * 0.2, y: 0.7 + k * 0.7, z: -1.2 - k * 1.4, phase: zz() * 6, farbe: new THREE.Color().setHSL(zz(), 0.6, 0.35 + zz() * 0.3), haut: new THREE.Color().setHSL(0.07, 0.45, 0.35 + zz() * 0.4) });
  }
  const imK = new THREE.InstancedMesh(koerper, new THREE.MeshStandardMaterial({ roughness: 0.8 }), leute.length);
  const imH = new THREE.InstancedMesh(kopf, new THREE.MeshStandardMaterial({ roughness: 0.7 }), leute.length);
  leute.forEach((l, k) => { imK.setColorAt(k, l.farbe); imH.setColorAt(k, l.haut); });
  imK.castShadow = imH.castShadow = schatten;
  tr.add(imK, imH);
  g.add(tr);
  const m4 = new THREE.Matrix4();
  st.publikum = { jubel: 0 };
  st.animiert.push((t, dt) => {
    st.publikum.jubel = Math.max(0, st.publikum.jubel - (dt || 0.016) * 0.5);
    leute.forEach((l, k) => {
      const h = Math.max(0, Math.sin(t * (6 + st.publikum.jubel * 6) + l.phase)) * (0.05 + st.publikum.jubel * 0.35);
      m4.makeTranslation(l.x, l.y + h, l.z); imK.setMatrixAt(k, m4); imH.setMatrixAt(k, m4);
    });
    imK.instanceMatrix.needsUpdate = true; imH.instanceMatrix.needsUpdate = true;
  });
}

// Kürzester waagrechter Abstand eines Punkts zur Mittellinie
function abstandZurStrecke(st, x, z) {
  let best = 1e9;
  for (let i = 0; i < st.N; i += 2) { const p = st.P[i]; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) best = d; }
  return Math.sqrt(best);
}

// ---------- Landschaft aus Instanzen ----------
function baueDeko(st, qualitaet) {
  const th = st.thema, zz = T.zufallsquelle(st.def.id.length * 1013 + st.N);
  const g = st.gruppe, rand = st.breite / 2 + BANDE_ABSTAND + 1.2;
  const { minX, maxX, minZ, maxZ } = st.grenzen;
  const schatten = qualitaet > 0;
  const belegt = []; // große Dinge (Teich, Gebäude), damit nichts hineinwächst
  const frei = (x, z, r) => !belegt.some((b) => (b.x - x) ** 2 + (b.z - z) ** 2 < (b.r + r) ** 2);

  const plaetze = (n, dmin, dmax, aussen = 26, r = 1.5) => {
    const l = [];
    for (let versuch = 0; l.length < n && versuch < n * 60; versuch++) {
      const x = minX - aussen + zz() * (maxX - minX + 2 * aussen), z = minZ - aussen + zz() * (maxZ - minZ + 2 * aussen);
      const d = abstandZurStrecke(st, x, z);
      if (d < dmin + r || d > dmax) continue;
      if (!frei(x, z, r)) continue;
      if (l.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < (r * 1.6) ** 2)) continue;
      l.push({ x, z, d, w: zz() * Math.PI * 2, s: 0.8 + zz() * 0.5 });
    }
    return l;
  };
  // Größter freier Fleck im Innenfeld (für Teich, Schuppen)
  const grosserFleck = (r) => {
    let best = null;
    for (let k = 0; k < 900; k++) {
      const x = minX + zz() * (maxX - minX), z = minZ + zz() * (maxZ - minZ), d = abstandZurStrecke(st, x, z);
      if (d - rand < r) continue;
      if (!frei(x, z, r)) continue;
      if (!best || d > best.d) best = { x, z, d };
    }
    return best;
  };
  const instanzen = (teile, orte, farbeVon) => {
    if (!orte.length) return;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sk = new THREE.Vector3();
    for (const [ti, teil] of teile.entries()) {
      const im = new THREE.InstancedMesh(teil.geo, teil.mat, orte.length);
      orte.forEach((o, k) => {
        e.set(o.kippen || 0, o.w, 0); q.setFromEuler(e);
        sk.set(o.sx ?? o.s, o.sy ?? o.s, o.sz ?? o.s);
        v.set(o.x, o.y || 0, o.z);
        m4.compose(v, q, sk);
        im.setMatrixAt(k, m4);
        if (farbeVon && teil.farbig) im.setColorAt(k, farbeVon(o, k, ti));
      });
      im.castShadow = schatten && teil.schatten !== false; im.receiveShadow = teil.empfangen !== false;
      g.add(im);
    }
  };
  const mat = (farbe, extra = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.85, ...extra });
  const versetzt = (geo, x, y, z, rx = 0, rz = 0) => { geo.rotateX(rx); geo.rotateZ(rz); geo.translate(x, y, z); return geo; };
  const farbe = (h, s, l) => new THREE.Color().setHSL(h, s, l);
  const wasser = (r, farbeW, gefroren) => {
    const f = grosserFleck(r);
    if (!f) return;
    belegt.push({ x: f.x, z: f.z, r: r + 1 });
    const form = new THREE.Shape(); const n = 18;
    const radien = Array.from({ length: n }, () => r * (0.8 + zz() * 0.3));
    for (let k = 0; k <= n; k++) { const w = (k / n) * Math.PI * 2, rr = radien[k % n]; k ? form.lineTo(Math.cos(w) * rr, Math.sin(w) * rr) : form.moveTo(Math.cos(w) * rr, Math.sin(w) * rr); }
    const ufer = new THREE.Mesh(new THREE.ShapeGeometry(form, 4), mat(gefroren ? '#c9dceb' : '#6b5a3d'));
    ufer.rotation.x = -Math.PI / 2; ufer.scale.setScalar(1.12); ufer.position.set(f.x, -0.01, f.z); ufer.receiveShadow = true; g.add(ufer);
    const wTex = T.relief(T.hoehenRauschen(128, 128, T.zufallsquelle(7), 600, 6, 40), 3);
    wTex.repeat.set(3, 3);
    const flaeche = new THREE.Mesh(new THREE.ShapeGeometry(form, 4), new THREE.MeshStandardMaterial({ color: farbeW, roughness: gefroren ? 0.08 : 0.04, metalness: 0.2, normalMap: wTex, normalScale: new THREE.Vector2(gefroren ? 0.1 : 0.35, gefroren ? 0.1 : 0.35), envMapIntensity: 1.6, transparent: !gefroren, opacity: 0.88 }));
    flaeche.material.userData.spiegelt = true;
    flaeche.rotation.x = -Math.PI / 2; flaeche.position.set(f.x, 0.04, f.z); flaeche.receiveShadow = true; g.add(flaeche);
    if (!gefroren) st.animiert.push((t) => { wTex.offset.set(t * 0.02, t * 0.013); });
    // Schilf / Steine am Ufer
    const ring = [];
    for (let k = 0; k < 26; k++) { const w = zz() * Math.PI * 2, rr = r * (1.0 + zz() * 0.15); ring.push({ x: f.x + Math.cos(w) * rr, z: f.z + Math.sin(w) * rr, w: zz() * 6, s: 0.4 + zz() * 0.4, sy: 0.25 + zz() * 0.2 }); }
    instanzen([{ geo: new THREE.DodecahedronGeometry(1, 0), mat: mat('#ffffff', { flatShading: true }), farbig: true }], ring, () => (gefroren ? farbe(0.6, 0.1, 0.8) : farbe(0.08, 0.1, 0.45 + zz() * 0.15)));
  };

  for (const [art, anzahl] of th.deko) {
    if (art === 'teich') wasser(th.boden === 'schnee' ? 11 : 9, th.boden === 'schnee' ? '#bfe0f5' : th.boden === 'duene' ? '#1f9fb0' : '#2a6f8a', th.boden === 'schnee');
    else if (art === 'baum') {
      const orte = plaetze(anzahl, rand + 2.5, 40, 22, 3);
      for (const o of orte) belegt.push({ x: o.x, z: o.z, r: 2 });
      const laub = T.blattwerk('#3f7a2c'); laub.repeat.set(2, 2);
      const kronenMat = new THREE.MeshStandardMaterial({ map: laub, roughness: 0.9, color: '#ffffff' });
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.28, 0.42, 3, 8), 0, 1.5, 0), mat: mat('#5b3e24') },
        { geo: versetzt(new THREE.IcosahedronGeometry(2.3, 2), 0, 4.2, 0), mat: kronenMat, farbig: true },
        { geo: versetzt(new THREE.IcosahedronGeometry(1.7, 2), 1.1, 5.4, 0.4), mat: kronenMat, farbig: true },
        { geo: versetzt(new THREE.IcosahedronGeometry(1.5, 2), -0.9, 5.1, -0.7), mat: kronenMat, farbig: true },
      ], orte, () => farbe(0.24 + zz() * 0.1, 0.45, 0.42 + zz() * 0.12));
    } else if (art === 'busch') {
      const laub = T.blattwerk('#356a26');
      const orte = plaetze(anzahl, rand + 0.6, 36, 22, 1.2).map((o) => ({ ...o, sy: o.s * 0.75 }));
      instanzen([{ geo: versetzt(new THREE.IcosahedronGeometry(1.1, 2), 0, 0.6, 0), mat: new THREE.MeshStandardMaterial({ map: laub, roughness: 0.95 }), farbig: true }], orte, () => farbe(0.25 + zz() * 0.08, 0.5, 0.4 + zz() * 0.15));
    } else if (art === 'blumen') {
      const orte = []; for (const o of plaetze(anzahl, rand + 0.3, 30, 18, 1)) for (let k = 0; k < 9; k++) orte.push({ x: o.x + (zz() - 0.5) * 2.2, z: o.z + (zz() - 0.5) * 2.2, y: 0.25, w: 0, s: 0.18 + zz() * 0.1, c: o.w });
      instanzen([{ geo: new THREE.IcosahedronGeometry(1, 1), mat: mat('#ffffff', { roughness: 0.6 }), farbig: true, schatten: false }], orte, (o) => farbe([0, 0.13, 0.85, 0.6, 0.95][Math.floor(o.c) % 5], 0.8, 0.6));
    } else if (art === 'gras') {
      // Grasbüschel: viele kleine Spitzen
      const orte = plaetze(anzahl, rand - 0.5, 34, 22, 0.15).map((o) => ({ ...o, s: 0.35 + zz() * 0.35 }));
      const geo = new THREE.ConeGeometry(0.25, 1, 4); geo.translate(0, 0.45, 0);
      instanzen([{ geo, mat: mat('#ffffff', { roughness: 1 }), farbig: true, schatten: false }], orte, () => farbe(0.24 + zz() * 0.06, 0.55, 0.25 + zz() * 0.15));
    } else if (art === 'zaun') {
      // Gartenzaun rund ums Grundstück
      const latten = [];
      const x0 = minX - 18, x1 = maxX + 18, z0 = minZ - 14, z1 = maxZ + 14;
      for (let x = x0; x <= x1; x += 0.9) for (const z of [z0, z1]) latten.push({ x, z, w: 0, s: 1 });
      for (let z = z0; z <= z1; z += 0.9) for (const x of [x0, x1]) latten.push({ x, z, w: Math.PI / 2, s: 1 });
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(0.5, 2.2, 0.12), 0, 1.1, 0), mat: mat('#c9a476', { roughness: 0.9 }), farbig: true }], latten, () => farbe(0.08, 0.35, 0.55 + zz() * 0.08));
    } else if (art === 'schuppen' || art === 'huette') {
      for (let k = 0; k < anzahl; k++) {
        const f = plaetze(1, rand + 6, 30, 18, 5)[0]; if (!f) continue;
        belegt.push({ x: f.x, z: f.z, r: 5 });
        const haus = new THREE.Group(); haus.position.set(f.x, 0, f.z); haus.rotation.y = Math.round(f.w / (Math.PI / 2)) * Math.PI / 2;
        const korpus = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 4.5), new THREE.MeshStandardMaterial({ color: art === 'huette' ? '#a0704a' : '#b98a5a', roughness: 0.9 }));
        korpus.position.y = 1.6; korpus.castShadow = korpus.receiveShadow = schatten; haus.add(korpus);
        const dachForm = new THREE.Shape(); dachForm.moveTo(-2.7, 0); dachForm.lineTo(0, 1.9); dachForm.lineTo(2.7, 0); dachForm.lineTo(-2.7, 0);
        const dach = new THREE.Mesh(new THREE.ExtrudeGeometry(dachForm, { depth: 6.6, bevelEnabled: false }), mat(art === 'huette' ? '#f6faff' : '#8a3a2a'));
        dach.rotation.y = Math.PI / 2; dach.position.set(-3.3, 3.2, 0); dach.castShadow = schatten; haus.add(dach);
        const tuer = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.1), mat('#4a2f1a')); tuer.position.set(0, 1.05, 2.26); haus.add(tuer);
        const fenster = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), mat('#9cc7e6', { roughness: 0.1, metalness: 0.5, emissive: art === 'huette' ? '#ffcf7a' : '#000', emissiveIntensity: 0.6 })); fenster.position.set(1.8, 1.9, 2.26); haus.add(fenster);
        g.add(haus);
      }
    } else if (art === 'huetchen') {
      const orte = plaetze(anzahl, rand - 0.6, rand + 2.5, 10, 0.6).map((o) => ({ ...o, s: 0.85 }));
      instanzen([
        { geo: versetzt(new THREE.ConeGeometry(0.38, 1.05, 14), 0, 0.58, 0), mat: mat('#ff6a13', { roughness: 0.5 }) },
        { geo: versetzt(new THREE.CylinderGeometry(0.24, 0.3, 0.18, 14), 0, 0.6, 0), mat: mat('#ffffff', { roughness: 0.4 }), schatten: false },
        { geo: versetzt(new THREE.BoxGeometry(0.95, 0.07, 0.95), 0, 0.035, 0), mat: mat('#ff6a13') },
      ], orte);
    } else if (art === 'kaktus') {
      const orte = plaetze(anzahl, rand + 1.5, 40, 22, 1.5);
      const k = mat('#3f7d3a', { roughness: 0.7 });
      instanzen([
        { geo: versetzt(new THREE.CapsuleGeometry(0.42, 3.2, 4, 10), 0, 2, 0), mat: k },
        { geo: versetzt(new THREE.CapsuleGeometry(0.28, 1.1, 4, 8), 0.95, 2.5, 0), mat: k },
        { geo: versetzt(new THREE.CylinderGeometry(0.26, 0.26, 1.0, 8), 0.5, 1.9, 0, 0, Math.PI / 2), mat: k },
        { geo: versetzt(new THREE.CapsuleGeometry(0.26, 0.9, 4, 8), -0.85, 2.9, 0), mat: k },
        { geo: versetzt(new THREE.CylinderGeometry(0.24, 0.24, 0.8, 8), -0.45, 2.4, 0, 0, Math.PI / 2), mat: k },
        { geo: versetzt(new THREE.SphereGeometry(0.2, 8, 6), 0, 3.75, 0), mat: mat('#ff4f8a') },
      ], orte);
    } else if (art === 'fels') {
      const orte = plaetze(anzahl, rand + 0.5, 40, 22, 1.5).map((o) => ({ ...o, sx: o.s * (0.8 + zz()), sy: o.s * (0.5 + zz() * 0.5), sz: o.s * (0.8 + zz() * 0.8) }));
      instanzen([{ geo: versetzt(new THREE.DodecahedronGeometry(1.2, 1), 0, 0.4, 0), mat: mat('#ffffff', { flatShading: true }), farbig: true }], orte,
        () => (th.boden === 'schnee' ? farbe(0.6, 0.08, 0.5 + zz() * 0.1) : farbe(0.07 + zz() * 0.03, 0.3, 0.4 + zz() * 0.12)));
    } else if (art === 'palme') {
      const orte = plaetze(anzahl, rand + 3, 40, 22, 2.5);
      const blatt = new THREE.ConeGeometry(0.5, 4, 4); blatt.translate(0, 2, 0); blatt.rotateZ(-1.2); blatt.scale(1, 1, 0.25);
      const teile = [{ geo: versetzt(new THREE.CylinderGeometry(0.22, 0.4, 7, 8), 0, 3.5, 0), mat: mat('#8a6a43') }];
      for (let k = 0; k < 7; k++) { const b = blatt.clone(); b.rotateY((k / 7) * Math.PI * 2); b.translate(0, 7, 0); teile.push({ geo: b, mat: mat('#2f8a3a', { side: THREE.DoubleSide }) }); }
      teile.push({ geo: versetzt(new THREE.SphereGeometry(0.35, 8, 6), 0.3, 6.7, 0.2), mat: mat('#5a3a1a') });
      instanzen(teile, orte);
    } else if (art === 'schirm') {
      const orte = plaetze(anzahl, rand + 1.5, 26, 16, 2);
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), 0, 1.3, 0), mat: mat('#eeeeee') },
        { geo: versetzt(new THREE.ConeGeometry(1.6, 0.6, 10), 0, 2.6, 0), mat: mat('#ffffff', { side: THREE.DoubleSide }), farbig: true },
        { geo: versetzt(new THREE.BoxGeometry(1.0, 0.05, 1.9), 0.9, 0.05, 0.6), mat: mat('#ffffff'), farbig: true },
      ], orte, () => farbe([0, 0.55, 0.12, 0.9][Math.floor(zz() * 4)], 0.75, 0.55));
    } else if (art === 'container') {
      const orte = plaetze(anzahl, rand + 3, 34, 20, 4).map((o) => ({ ...o, s: 1, w: Math.round(o.w / (Math.PI / 2)) * Math.PI / 2 }));
      for (const o of orte) belegt.push({ x: o.x, z: o.z, r: 3.5 });
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(2.4, 2.6, 6), 0, 1.3, 0), mat: mat('#ffffff', { metalness: 0.35, roughness: 0.55 }), farbig: true }], orte,
        () => new THREE.Color(['#c0392b', '#2471a3', '#d68910', '#1e8449', '#7d3c98'][Math.floor(zz() * 5)]));
    } else if (art === 'fass') {
      const orte = plaetze(anzahl, rand - 0.5, 20, 12, 0.7).map((o) => ({ ...o, s: 1 }));
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 16), 0, 0.65, 0), mat: mat('#ffffff', { metalness: 0.5, roughness: 0.4 }), farbig: true },
        { geo: versetzt(new THREE.TorusGeometry(0.56, 0.04, 4, 16), 0, 0.35, 0, Math.PI / 2), mat: mat('#333', { metalness: 0.6 }) },
        { geo: versetzt(new THREE.TorusGeometry(0.56, 0.04, 4, 16), 0, 0.95, 0, Math.PI / 2), mat: mat('#333', { metalness: 0.6 }) },
      ], orte, () => new THREE.Color(zz() < 0.6 ? '#e67e22' : '#2e6fd8'));
    } else if (art === 'rohr') {
      const orte = plaetze(anzahl, rand + 2, 28, 16, 4).map((o) => ({ ...o, s: 1 }));
      const rohr = new THREE.CylinderGeometry(0.9, 0.9, 6, 20, 1, true); rohr.rotateZ(Math.PI / 2); rohr.translate(0, 0.9, 0);
      const m = mat('#8c8f94', { metalness: 0.6, roughness: 0.45, side: THREE.DoubleSide });
      instanzen([{ geo: rohr, mat: m }, { geo: rohr.clone().translate(0, 0, 1.85), mat: m }, { geo: rohr.clone().translate(0, 1.6, 0.92), mat: m }], orte);
    } else if (art === 'sandhaufen') {
      const orte = plaetze(anzahl, rand + 2, 34, 20, 3.5).map((o) => ({ ...o, sy: o.s * 0.6 }));
      instanzen([{ geo: versetzt(new THREE.ConeGeometry(3, 2.6, 16, 2), 0, 1.3, 0), mat: mat('#ffffff', { roughness: 1 }), farbig: true }], orte, () => farbe(0.09, 0.35, 0.55 + zz() * 0.1));
    } else if (art === 'palette') {
      const orte = plaetze(anzahl, rand + 1, 26, 16, 1.5).map((o) => ({ ...o, s: 1 }));
      instanzen([
        { geo: versetzt(new THREE.BoxGeometry(1.6, 0.18, 1.2), 0, 0.3, 0), mat: mat('#b48a55') },
        { geo: versetzt(new THREE.BoxGeometry(1.5, 0.9, 1.1), 0, 0.85, 0), mat: mat('#ffffff'), farbig: true },
      ], orte, () => farbe(zz() < 0.5 ? 0.0 : 0.6, 0.15, 0.55));
    } else if (art === 'kran' || art === 'bagger') {
      for (const f of plaetze(anzahl, rand + 8, 30, 14, 6)) {
        belegt.push({ x: f.x, z: f.z, r: 6 });
        const gr = new THREE.Group(); gr.position.set(f.x, 0, f.z); gr.rotation.y = f.w;
        const gelb = mat('#f2b705', { metalness: 0.3, roughness: 0.5 }), dunkel = mat('#333');
        const teil = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = schatten; o.receiveShadow = true; gr.add(o); return o; };
        if (art === 'kran') {
          for (let h = 0; h < 22; h += 2) { teil(new THREE.BoxGeometry(1.6, 0.12, 0.12), gelb, 0, h, 0.8); teil(new THREE.BoxGeometry(1.6, 0.12, 0.12), gelb, 0, h, -0.8); }
          for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) teil(new THREE.BoxGeometry(0.15, 22, 0.15), gelb, x, 11, z);
          teil(new THREE.BoxGeometry(24, 0.9, 0.9), gelb, 8, 22.5, 0);
          teil(new THREE.BoxGeometry(3, 2.2, 2.2), dunkel, -3.5, 21.3, 0);
          teil(new THREE.BoxGeometry(0.06, 9, 0.06), dunkel, 16, 18, 0);
          const last = teil(new THREE.BoxGeometry(2.4, 1, 2.4), mat('#c0392b'), 16, 13, 0);
          st.animiert.push((t) => { gr.rotation.y = f.w + Math.sin(t * 0.15) * 0.6; last.position.y = 13 + Math.sin(t * 0.4) * 1.5; });
        } else {
          teil(new THREE.BoxGeometry(2.8, 0.8, 4), dunkel, 0, 0.4, 0);
          const oben = new THREE.Group(); oben.position.y = 0.8; gr.add(oben);
          const ob = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = schatten; oben.add(o); return o; };
          ob(new THREE.BoxGeometry(2.6, 1.4, 3), gelb, 0, 0.7, -0.3);
          ob(new THREE.BoxGeometry(1.2, 1.3, 1.2), mat('#9cc7e6', { roughness: 0.1, metalness: 0.5 }), -0.6, 1.95, 0.4);
          const arm = ob(new THREE.BoxGeometry(0.5, 0.5, 4.2), gelb, 0.6, 2.1, 2.6); arm.rotation.x = 0.5;
          ob(new THREE.BoxGeometry(0.5, 0.5, 2.6), gelb, 0.6, 1.4, 5.0).rotation.x = -0.9;
          ob(new THREE.BoxGeometry(1.2, 0.8, 0.9), dunkel, 0.6, 0.4, 5.6);
          st.animiert.push((t) => { oben.rotation.y = Math.sin(t * 0.3 + f.x) * 0.8; });
        }
        g.add(gr);
      }
    } else if (art === 'tanne') {
      const orte = plaetze(anzahl, rand + 1.5, 40, 22, 2.2);
      const gruen = mat('#2b5a3c', { roughness: 0.9 }), weiss = mat('#f3f8ff', { roughness: 0.6 });
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.25, 0.35, 1.6, 6), 0, 0.8, 0), mat: mat('#5a3d26') },
        { geo: versetzt(new THREE.ConeGeometry(2.2, 3, 9), 0, 2.6, 0), mat: gruen },
        { geo: versetzt(new THREE.ConeGeometry(1.7, 2.6, 9), 0, 4.2, 0), mat: gruen },
        { geo: versetzt(new THREE.ConeGeometry(1.1, 2.2, 9), 0, 5.6, 0), mat: gruen },
        { geo: versetzt(new THREE.ConeGeometry(0.62, 1.1, 9), 0, 6.5, 0), mat: weiss },
        { geo: versetzt(new THREE.ConeGeometry(1.8, 0.7, 9), 0, 3.5, 0), mat: weiss, schatten: false },
        { geo: versetzt(new THREE.ConeGeometry(1.25, 0.6, 9), 0, 5.0, 0), mat: weiss, schatten: false },
      ], orte);
    } else if (art === 'schneemann') {
      const orte = plaetze(anzahl, rand + 1, 22, 14, 1.4).map((o) => ({ ...o, s: 0.8 }));
      const w = mat('#f7fbff', { roughness: 0.7 });
      instanzen([
        { geo: versetzt(new THREE.SphereGeometry(1.1, 16, 12), 0, 1, 0), mat: w },
        { geo: versetzt(new THREE.SphereGeometry(0.8, 16, 12), 0, 2.5, 0), mat: w },
        { geo: versetzt(new THREE.SphereGeometry(0.55, 16, 12), 0, 3.6, 0), mat: w },
        { geo: versetzt(new THREE.ConeGeometry(0.11, 0.6, 8), 0, 3.6, 0.75, Math.PI / 2), mat: mat('#ff7a1a') },
        { geo: versetzt(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 14), 0, 4.3, 0), mat: mat('#222') },
        { geo: versetzt(new THREE.TorusGeometry(0.62, 0.12, 6, 14), 0, 3.15, 0, Math.PI / 2), mat: mat('#d0302a') },
      ], orte);
    } else if (art === 'parkdeck') {
      // Parkbuchten-Markierungen außen herum
      const m = new THREE.Mesh(new THREE.PlaneGeometry(maxX - minX + 60, maxZ - minZ + 50), new THREE.MeshStandardMaterial({ map: T.parkdeck(), transparent: true, depthWrite: false, roughness: 0.5 }));
      m.material.map.repeat.set((maxX - minX + 60) / 16, (maxZ - minZ + 50) / 16);
      m.rotation.x = -Math.PI / 2; m.position.set(st.grenzen.mitteX, -0.02, st.grenzen.mitteZ); m.renderOrder = -1;
      // Markierungen nur dort, wo keine Strecke ist: wird von der Strecke ohnehin überdeckt
      g.add(m);
      // Pfeiler des Parkhauses
      const orte = []; for (let x = minX - 20; x <= maxX + 20; x += 24) for (let z = minZ - 16; z <= maxZ + 16; z += 24) if (abstandZurStrecke(st, x, z) > rand + 1.5) orte.push({ x, z, w: 0, s: 1 });
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(1.4, 10, 1.4), 0, 5, 0), mat: mat('#4a4d5c', { roughness: 0.8 }) },
        { geo: versetzt(new THREE.BoxGeometry(1.5, 0.3, 1.5), 0, 1.0, 0), mat: new THREE.MeshBasicMaterial({ color: '#f4c541' }), schatten: false }], orte);
    } else if (art === 'geparkt') {
      // Geparkte (echt große) Autos als Kulisse
      const orte = plaetze(anzahl, rand + 3, 26, 18, 4.5).map((o) => ({ ...o, s: 1, w: Math.round(o.w / (Math.PI / 2)) * Math.PI / 2 }));
      for (const o of orte) belegt.push({ x: o.x, z: o.z, r: 4.5 });
      instanzen([
        { geo: versetzt(new THREE.BoxGeometry(3.4, 1.3, 8), 0, 1.0, 0), mat: mat('#ffffff', { metalness: 0.6, roughness: 0.3 }), farbig: true },
        { geo: versetzt(new THREE.BoxGeometry(3.0, 1.1, 4.2), 0, 2.2, -0.4), mat: mat('#121620', { metalness: 0.7, roughness: 0.1 }) },
        { geo: versetzt(new THREE.BoxGeometry(3.2, 0.3, 0.2), 0, 1.0, 4.0), mat: new THREE.MeshBasicMaterial({ color: '#fff3c0' }), schatten: false },
        { geo: versetzt(new THREE.BoxGeometry(3.2, 0.3, 0.2), 0, 1.1, -4.0), mat: new THREE.MeshBasicMaterial({ color: '#ff2020' }), schatten: false },
      ], orte, () => new THREE.Color(['#b0b6c2', '#202430', '#8a1f22', '#1d3f7a', '#e8e8e8'][Math.floor(zz() * 5)]));
    } else if (art === 'hochhaus') {
      // Ringsum hohe Häuser (stehen außerhalb, ragen von unten ins Bild)
      const orte = plaetze(anzahl, rand + 16, 80, 50, 7).map((o) => ({ ...o, sx: 1 + zz() * 0.6, sy: 1 + zz() * 3, sz: 1 + zz() * 0.6 }));
      const fass = T.hausFassade(true), licht = T.hausFassade(true, true);
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(12, 12, 12), 0, 6, 0), mat: new THREE.MeshStandardMaterial({ map: fass, emissiveMap: licht, emissive: '#ffffff', emissiveIntensity: 0.8, roughness: 0.6 }) }], orte);
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(12.4, 0.4, 12.4), 0, 12, 0), mat: new THREE.MeshBasicMaterial({ color: '#ffffff' }), farbig: true, schatten: false }],
        orte, () => new THREE.Color(zz() < 0.5 ? '#ff3fa4' : '#2fe6ff').multiplyScalar(2));
    } else if (art === 'neonschild') {
      for (const f of plaetze(anzahl, rand + 2, 24, 14, 3)) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.4), new THREE.MeshBasicMaterial({ map: T.werbung(Math.floor(zz() * 7)), side: THREE.DoubleSide }));
        w.material.color.setScalar(1.8);
        w.position.set(f.x, 3.2, f.z); w.rotation.y = f.w; g.add(w);
        for (const s of [-3, 3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6), mat('#555', { metalness: 0.7 })); p.position.set(f.x + Math.cos(f.w) * s, 1.6, f.z - Math.sin(f.w) * s); g.add(p); }
      }
    }
  }

  // Laternen (nachts) und ein paar echte Lichter
  if (th.nacht) {
    const orte = [];
    for (let i = 0; i < st.N; i += 14) {
      const s = (i / 14) % 2 ? 1 : -1, q = s * (st.breite / 2 + BANDE_ABSTAND + 1.3);
      const x = st.P[i].x + st.R[i].x * q, z = st.P[i].z + st.R[i].z * q;
      if (abstandZurStrecke(st, x, z) < st.breite / 2 + BANDE_ABSTAND + 0.8) continue;
      orte.push({ x, z, y: st.P[i].y, w: Math.atan2(-st.R[i].x * s, -st.R[i].z * s), s: 1, i, seite: s });
    }
    instanzen([
      { geo: versetzt(new THREE.CylinderGeometry(0.12, 0.18, 6, 8), 0, 3, 0), mat: mat('#3a3d4a', { metalness: 0.6 }) },
      { geo: versetzt(new THREE.BoxGeometry(0.2, 0.2, 2), 0, 6, 0.9), mat: mat('#3a3d4a') },
      { geo: versetzt(new THREE.BoxGeometry(0.6, 0.15, 0.9), 0, 5.85, 1.8), mat: new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1c4').multiplyScalar(3) }), schatten: false },
    ], orte);
    const fleckMat = new THREE.MeshBasicMaterial({ map: T.leuchtPunkt(), color: '#ffcf7a', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending });
    const fleckGeo = new THREE.PlaneGeometry(9, 9); fleckGeo.rotateX(-Math.PI / 2);
    const im = new THREE.InstancedMesh(fleckGeo, fleckMat, orte.length), m4 = new THREE.Matrix4();
    orte.forEach((o, k) => { m4.makeTranslation(o.x + Math.sin(o.w) * 1.8, o.y + 0.07, o.z + Math.cos(o.w) * 1.8); im.setMatrixAt(k, m4); });
    im.renderOrder = 2; g.add(im);
    if (qualitaet > 0) for (let k = 0; k < Math.min(6, orte.length); k++) {
      const o = orte[Math.floor((k / 6) * orte.length)];
      const l = new THREE.PointLight('#ffd59a', 30, 22, 1.6);
      l.position.set(o.x + Math.sin(o.w) * 1.8, 5.5, o.z + Math.cos(o.w) * 1.8);
      g.add(l); st.lichter.push(l);
    }
  }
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
