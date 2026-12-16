// Die fünf Strecken: Verlauf, Aussehen und alles, was die Autos über den Boden wissen müssen.
// Eine Strecke ist eine geschlossene Kurve durch Stützpunkte [x, z, Höhe]. Daraus rechnet baueStrecke()
// alle 1,5 Einheiten einen Punkt mit Richtung, „rechts“-Vektor und Höhe und baut Fahrbahn, Randsteine,
// Banden, Brückenpfeiler, Kisten, Turbo-Felder und die Landschaft drumherum.
import * as THREE from 'three';
import * as T from './textur.js';

// ---------- Themen ----------
const THEMEN = {
  hinterhof: {
    fahrbahn: 'asphalt', boden: 'gras', kerbe: ['#d8352b', '#f5f5f0'], bande: 'reifen', sockel: '#6b5a45',
    himmel: ['#5b9be0', '#d7ebff'], nebel: '#cfe4f7', nebelWeit: [120, 420],
    sonne: { farbe: '#fff3dc', staerke: 2.6, richtung: [-0.5, 1, -0.35] }, umgebung: ['#cfe6ff', '#4d6b3a', 1.2],
    deko: [['baum', 70], ['busch', 70], ['haus', 9], ['tonne', 14], ['huetchen', 40]], grip: 1,
  },
  duene: {
    fahrbahn: 'sand', boden: 'duene', kerbe: ['#2f6fd6', '#f5f5f0'], bande: 'holz', sockel: '#b88a52',
    himmel: ['#3f8fd6', '#ffe1ad'], nebel: '#f3d9ae', nebelWeit: [140, 460],
    sonne: { farbe: '#ffe2b8', staerke: 3, richtung: [0.6, 0.9, -0.2] }, umgebung: ['#ffe9c9', '#b5864d', 1.1],
    deko: [['kaktus', 55], ['fels', 60], ['palme', 18], ['huetchen', 24]], grip: 0.86,
  },
  baustelle: {
    fahrbahn: 'erde', boden: 'kies', kerbe: ['#f0c419', '#1c1c1c'], bande: 'beton', sockel: '#8b8780',
    himmel: ['#7ea7c9', '#e7e1d2'], nebel: '#dcd5c4', nebelWeit: [120, 400],
    sonne: { farbe: '#fff0d6', staerke: 2.5, richtung: [-0.3, 1, 0.5] }, umgebung: ['#e6e6e6', '#7a6a55', 1.2],
    deko: [['container', 26], ['fass', 50], ['rohr', 14], ['huetchen', 50], ['fels', 16], ['kran', 2]], grip: 0.93,
  },
  eis: {
    fahrbahn: 'eis', boden: 'schnee', kerbe: ['#2d5fd0', '#ffffff'], bande: 'schnee', sockel: '#d6e4f0',
    himmel: ['#8db3d9', '#f1f6fb'], nebel: '#e8f0f8', nebelWeit: [90, 360],
    sonne: { farbe: '#f4f8ff', staerke: 2.4, richtung: [0.4, 0.8, 0.5] }, umgebung: ['#f2f7ff', '#9fb2c6', 1.4],
    deko: [['tanne', 110], ['schneemann', 12], ['fels', 18]], grip: 0.5,
  },
  nacht: {
    fahrbahn: 'nacht', boden: 'pflaster', kerbe: ['#ff3fa4', '#1d1e2a'], bande: 'neon', sockel: '#262838', nacht: true,
    himmel: ['#05060f', '#2a1f4a'], nebel: '#1b1733', nebelWeit: [80, 330],
    sonne: { farbe: '#b9c8ff', staerke: 1.8, richtung: [0.3, 1, 0.4] }, umgebung: ['#8a8fd0', '#2a2030', 1.6],
    deko: [['hochhaus', 46], ['laterne', 0], ['container', 10]], grip: 1.04,
  },
};

// ---------- Strecken ----------
// Die Acht der Baustelle: eine liegende Acht, deren zweiter Bogen über eine Brücke zurück über die Kreuzung führt
function baustellenAcht() {
  const p = [];
  const n = 26, t0 = 0.35;
  for (let k = 0; k < n; k++) {
    const t = t0 + (k / n) * Math.PI * 2;
    const x = 108 * Math.sin(t), z = 62 * Math.sin(2 * t);
    const hoch = -Math.cos(t); // 1 an der zweiten Kreuzung
    const u = Math.min(1, Math.max(0, (hoch - 0.05) / 0.55));
    p.push([x, z, 6.5 * u * u * (3 - 2 * u)]);
  }
  return p;
}

export const STRECKEN = [
  {
    id: 'hinterhof', name: 'Hinterhof-Ring', text: 'Asphalt, viel Grip, schnelle Kurven', thema: 'hinterhof', breite: 15,
    punkte: [[-40, 0], [40, 0], [78, 4], [100, 28], [94, 54], [66, 60], [46, 76], [52, 102], [24, 122], [-8, 108], [-20, 80], [-48, 70], [-84, 90], [-114, 70], [-108, 30], [-78, 6]],
    kisten: [0.18, 0.5, 0.78], turbos: [[0.07, 0], [0.62, -0.2]],
  },
  {
    id: 'duene', name: 'Dünensprung', text: 'Sandpiste mit Schanzen', thema: 'duene', breite: 14,
    punkte: [[-70, 0, 0], [-20, 0, 0], [4, -2, 2.8], [16, -2, 0.2], [52, 4, 0], [88, 22, 0], [104, 58, 0.5], [96, 98, 3.2], [80, 112, 3.4], [56, 118, 0.4],
      [22, 104, 0], [0, 80, 2.6], [-10, 70, 0.2], [-36, 76, 0], [-72, 98, 0], [-108, 78, 1.5], [-118, 40, 0.3], [-100, 8, 0]],
    kisten: [0.14, 0.42, 0.7], turbos: [[0.03, 0], [0.33, 0.15], [0.86, -0.15]],
  },
  {
    id: 'baustelle', name: 'Baustellen-Acht', text: 'Eine Acht mit Brücke über die Kreuzung', thema: 'baustelle', breite: 14,
    punkte: baustellenAcht(),
    kisten: [0.15, 0.4, 0.65, 0.9], turbos: [[0.27, 0], [0.77, 0]],
  },
  {
    id: 'eis', name: 'Eiskanal', text: 'Glatteis: früh lenken, sanft Gas geben', thema: 'eis', breite: 17,
    punkte: [[-60, 0, 0], [10, 0, 0], [60, -8, 1], [96, 10, 2.5], [108, 48, 4], [86, 80, 4.5], [46, 78, 3], [26, 56, 1.5], [-8, 48, 0.5], [-34, 70, 0.8],
      [-40, 104, 2], [-74, 118, 3], [-112, 96, 2], [-118, 54, 0.8], [-100, 16, 0]],
    kisten: [0.2, 0.46, 0.74], turbos: [[0.05, 0], [0.55, 0]],
  },
  {
    id: 'nacht', name: 'Neonhafen', text: 'Nachts durch die Stadt, lang und kurvig', thema: 'nacht', breite: 14,
    punkte: [[-60, 0, 0], [30, 0, 0], [70, -6, 0], [100, 16, 0], [102, 52, 0], [74, 62, 0], [58, 86, 0], [74, 112, 0], [112, 124, 0], [122, 160, 0],
      [90, 182, 0], [40, 172, 0], [10, 140, 0], [-22, 150, 0], [-36, 182, 0], [-80, 180, 0], [-100, 140, 0], [-74, 110, 0], [-96, 76, 0], [-120, 50, 0], [-110, 12, 0]],
    kisten: [0.12, 0.33, 0.55, 0.78], turbos: [[0.04, 0], [0.24, 0.2], [0.68, -0.2]],
  },
];

export const BANDE_ABSTAND = 4.2; // so weit hinter dem Fahrbahnrand steht die Bande
const KERBE = 1.4;

// ---------- Bau ----------
export function baueStrecke(def, qualitaet = 1) {
  const thema = THEMEN[def.thema];
  const gruppe = new THREE.Group();
  const W = def.breite, halb = W / 2;
  const kurve = new THREE.CatmullRomCurve3(def.punkte.map((p) => new THREE.Vector3(p[0], (p[2] || 0) + 0.06, p[1])), true, 'centripetal');
  const L = kurve.getLength();
  const N = Math.round(L / 1.5);
  const roh = kurve.getSpacedPoints(N);
  const P = roh.slice(0, N), dist = new Float32Array(N + 1), R = [], F = [];
  for (let i = 0; i < N; i++) {
    const a = P[(i - 1 + N) % N], b = P[(i + 1) % N];
    const f = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize();
    F.push(f); R.push(new THREE.Vector3(-f.z, 0, f.x)); // rechts, von hinten gesehen
    dist[i] = (L * i) / N;
  }
  dist[N] = L;
  // Krümmung: wie stark sich die Richtung über die nächsten 12 Punkte dreht (für die KI)
  const kruemmung = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = F[i], b = F[(i + 12) % N];
    kruemmung[i] = Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z); // Vorzeichen: Richtung der Kurve
  }

  const strecke = { def, thema, N, L, P, R, F, dist, kruemmung, breite: W, gruppe, kisten: [], turbos: [], licht: [] };

  // ---- Fahrbahn, Randsteine, Seitenstreifen, Bande, Sockel ----
  const band = (innen, aussen, hoehe, vSkala, uBreite = 1) => {
    // Ein Band quer zur Strecke von „innen“ bis „aussen“ (seitlich, negativ = links), Höhe über der Fahrbahn
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const k = i % N, p = P[k], r = R[k];
      for (const [q, u] of [[innen, 0], [aussen, uBreite]]) {
        pos.push(p.x + r.x * q, p.y + hoehe, p.z + r.z * q);
        uv.push(u, dist[i] / vSkala);
      }
      if (i < N) { const a = i * 2; if (aussen > innen) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const wand = (seite, unten, oben, vSkala, art) => {
    // Senkrechtes Band in festem seitlichem Abstand. unten/oben als Funktion der Fahrbahnhöhe
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const k = i % N, p = P[k], r = R[k];
      const x = p.x + r.x * seite, z = p.z + r.z * seite;
      pos.push(x, unten(p.y), z, x, oben(p.y), z);
      uv.push(dist[i] / vSkala, 0, dist[i] / vSkala, art === 'sockel' ? (oben(p.y) - unten(p.y)) / 4 : 1);
      if (i < N) { const a = i * 2; if (seite > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  const strassenTex = T.fahrbahn(thema.fahrbahn);
  const strassenMat = new THREE.MeshStandardMaterial({ map: strassenTex, roughness: thema.fahrbahn === 'eis' ? 0.25 : thema.nacht ? 0.55 : 0.9, metalness: thema.fahrbahn === 'eis' ? 0.15 : 0 });
  const fahrbahn = new THREE.Mesh(band(-halb, halb, 0, 8), strassenMat);
  fahrbahn.receiveShadow = true;
  gruppe.add(fahrbahn);

  const kerbeMat = new THREE.MeshStandardMaterial({ map: T.kerbe(...thema.kerbe), roughness: 0.7, emissive: thema.nacht ? 0xff3fa4 : 0x000000, emissiveIntensity: thema.nacht ? 0.25 : 0 });
  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(band(s * halb, s * (halb + KERBE), 0.03, 4), kerbeMat);
    k.receiveShadow = true; gruppe.add(k);
  }
  const bodenTex = T.boden(thema.boden);
  const randTex = bodenTex.clone(); randTex.needsUpdate = true; randTex.repeat.set(1, 1);
  const randMat = new THREE.MeshStandardMaterial({ map: randTex, roughness: 1 });
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(band(s * (halb + KERBE), s * (halb + BANDE_ABSTAND + 0.3), -0.02, 24, 0.15), randMat);
    r.receiveShadow = true; gruppe.add(r);
  }
  // Bande: innen, oben, außen. Außen läuft sie als Sockel bis zum Boden hinunter.
  const bandeTex = T.bande(thema.bande);
  const bandeMat = new THREE.MeshStandardMaterial({ map: bandeTex, roughness: 0.8, side: THREE.DoubleSide });
  if (thema.bande === 'neon') { bandeMat.emissiveMap = T.bandeLeuchten(); bandeMat.emissive = new THREE.Color('#ffffff'); bandeMat.emissiveIntensity = 1.4; }
  const sockelMat = new THREE.MeshStandardMaterial({ color: thema.sockel, roughness: 1 });
  const BH = 1.3;
  for (const s of [-1, 1]) {
    const q = s * (halb + BANDE_ABSTAND);
    const innen = new THREE.Mesh(wand(q, (y) => y - 0.05, (y) => y + BH, 4), bandeMat);
    innen.castShadow = qualitaet > 0; innen.receiveShadow = true; gruppe.add(innen);
    const aussen = new THREE.Mesh(wand(q + s * 0.5, (y) => (y < 3 ? -0.3 : y - 1.4), (y) => y + BH, 4, 'sockel'), sockelMat);
    aussen.receiveShadow = true; gruppe.add(aussen);
    const deckel = new THREE.Mesh(band(q, q + s * 0.5, BH, 4, 0.1), sockelMat);
    gruppe.add(deckel);
  }
  // Unterseite (sieht man nur bei der Brücke)
  const unter = new THREE.Mesh(band(halb + BANDE_ABSTAND + 0.5, -(halb + BANDE_ABSTAND + 0.5), -1.4, 8), sockelMat);
  gruppe.add(unter);

  // Brückenpfeiler, wo die Strecke hoch liegt (nicht mitten auf einer anderen Fahrbahn)
  const pfeilerGeo = new THREE.CylinderGeometry(0.9, 1.1, 1, 10);
  for (let i = 0; i < N; i += 7) {
    const p = P[i];
    if (p.y < 3) continue;
    for (const q of [-(halb + 2), halb + 2]) {
      const x = p.x + R[i].x * q, z = p.z + R[i].z * q;
      let frei = true;
      for (let j = 0; j < N; j += 2) {
        if (P[j].y > p.y - 3) continue;
        if ((P[j].x - x) ** 2 + (P[j].z - z) ** 2 < (halb + BANDE_ABSTAND + 2) ** 2) { frei = false; break; }
      }
      if (!frei) continue;
      const pf = new THREE.Mesh(pfeilerGeo, sockelMat);
      pf.scale.y = p.y - 1.3; pf.position.set(x, (p.y - 1.3) / 2, z);
      pf.castShadow = qualitaet > 0; gruppe.add(pf);
    }
  }

  // ---- Boden ----
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of P) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  strecke.grenzen = { minX, maxX, minZ, maxZ, mitteX: (minX + maxX) / 2, mitteZ: (minZ + maxZ) / 2 };
  const groesse = Math.max(maxX - minX, maxZ - minZ) + 500;
  bodenTex.repeat.set(groesse / 24, groesse / 24);
  const bodenMesh = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), new THREE.MeshStandardMaterial({ map: bodenTex, roughness: 1 }));
  bodenMesh.rotation.x = -Math.PI / 2;
  bodenMesh.position.set(strecke.grenzen.mitteX, -0.02, strecke.grenzen.mitteZ);
  bodenMesh.receiveShadow = true;
  gruppe.add(bodenMesh);

  // ---- Start und Ziel ----
  const startGruppe = new THREE.Group();
  startGruppe.position.copy(P[0]);
  startGruppe.rotation.y = Math.atan2(F[0].x, F[0].z);
  const linie = new THREE.Mesh(new THREE.PlaneGeometry(W, 2.4), new THREE.MeshStandardMaterial({ map: T.schachbrett(), roughness: 0.8 }));
  linie.rotation.x = -Math.PI / 2; linie.position.y = 0.04; linie.receiveShadow = true;
  startGruppe.add(linie);
  // Startbogen mit Banner
  const pfostenMat = new THREE.MeshStandardMaterial({ color: '#d9d9d9', metalness: 0.6, roughness: 0.35 });
  for (const s of [-1, 1]) {
    const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 8, 10), pfostenMat);
    pf.position.set(s * (halb + 2.6), 4, 0); pf.castShadow = qualitaet > 0; startGruppe.add(pf);
  }
  const banner = new THREE.Mesh(new THREE.BoxGeometry(W + 6.4, 1.6, 0.4), [pfostenMat, pfostenMat, pfostenMat, pfostenMat,
    new THREE.MeshStandardMaterial({ map: T.schachbrett(), emissive: thema.nacht ? '#ffffff' : '#000000', emissiveIntensity: 0.35, emissiveMap: thema.nacht ? T.schachbrett() : null }),
    new THREE.MeshStandardMaterial({ map: T.schachbrett() })]);
  banner.position.set(0, 8, 0); banner.castShadow = qualitaet > 0; startGruppe.add(banner);
  gruppe.add(startGruppe);

  // ---- Turbo-Felder ----
  const turboMat = new THREE.MeshStandardMaterial({ map: T.turboPfeile(), emissive: '#ff9a20', emissiveIntensity: 0.6, emissiveMap: T.turboPfeile(), roughness: 0.5 });
  for (const [anteil, quer] of def.turbos || []) {
    const i = Math.round(anteil * N) % N;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6), turboMat);
    m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(F[i].x, F[i].z) + Math.PI; m.rotation.x = -Math.PI / 2;
    const q = quer * W;
    m.position.set(P[i].x + R[i].x * q, P[i].y + 0.05, P[i].z + R[i].z * q);
    gruppe.add(m);
    strecke.turbos.push({ i, quer: q, x: m.position.x, z: m.position.z });
  }

  // ---- Kisten (die Gegenstände selbst baut das Spiel, hier nur die Plätze) ----
  for (const anteil of def.kisten || []) {
    const i = Math.round(anteil * N) % N;
    for (const f of [-0.33, -0.11, 0.11, 0.33]) {
      const q = f * W;
      strecke.kisten.push({ i, quer: q, x: P[i].x + R[i].x * q, y: P[i].y + 1.1, z: P[i].z + R[i].z * q });
    }
  }

  // ---- Licht ----
  const himmel = T.himmel(...thema.himmel);
  strecke.himmel = himmel;
  strecke.nebel = new THREE.Fog(thema.nebel, ...thema.nebelWeit);
  const [hOben, hUnten, hStark] = thema.umgebung;
  const hemi = new THREE.HemisphereLight(hOben, hUnten, hStark);
  gruppe.add(hemi);
  const sonne = new THREE.DirectionalLight(thema.sonne.farbe, thema.sonne.staerke);
  const sr = new THREE.Vector3(...thema.sonne.richtung).normalize();
  const mitte = new THREE.Vector3(strecke.grenzen.mitteX, 0, strecke.grenzen.mitteZ);
  sonne.position.copy(mitte).addScaledVector(sr, 220);
  sonne.target.position.copy(mitte);
  if (qualitaet > 0) {
    sonne.castShadow = true;
    const ausdehnung = Math.max(maxX - minX, maxZ - minZ) / 2 + 30;
    const sc = sonne.shadow.camera;
    sc.left = -ausdehnung; sc.right = ausdehnung; sc.top = ausdehnung; sc.bottom = -ausdehnung; sc.near = 20; sc.far = 480;
    sonne.shadow.mapSize.set(qualitaet > 1 ? 4096 : 2048, qualitaet > 1 ? 4096 : 2048);
    sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.6;
  }
  gruppe.add(sonne, sonne.target);
  strecke.sonne = sonne;

  // ---- Landschaft ----
  baueDeko(strecke, qualitaet);
  return strecke;
}

// Kürzester waagrechter Abstand eines Punkts zur Mittellinie (grob, für die Landschaft)
function abstandZurStrecke(st, x, z) {
  let best = 1e9;
  for (let i = 0; i < st.N; i += 2) { const p = st.P[i]; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) best = d; }
  return Math.sqrt(best);
}

// ---------- Landschaft aus Instanzen ----------
function baueDeko(st, qualitaet) {
  const th = st.thema, zz = T.zufallsquelle(st.def.id.length * 1013 + st.N);
  const g = st.gruppe, rand = st.breite / 2 + BANDE_ABSTAND + 1.5;
  const { minX, maxX, minZ, maxZ } = st.grenzen;
  const schatten = qualitaet > 0;

  // Hilfsfunktion: platziert eine Art n-mal zufällig im Abstand [dmin, dmax] zur Strecke
  const plaetze = (n, dmin, dmax, rand2 = 70) => {
    const l = [];
    for (let versuch = 0; l.length < n && versuch < n * 40; versuch++) {
      const x = minX - rand2 + zz() * (maxX - minX + 2 * rand2), z = minZ - rand2 + zz() * (maxZ - minZ + 2 * rand2);
      const d = abstandZurStrecke(st, x, z);
      if (d < dmin || d > dmax) continue;
      if (l.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < 9)) continue;
      l.push({ x, z, d, w: zz() * Math.PI * 2, s: 0.75 + zz() * 0.6 });
    }
    return l;
  };
  // Baut aus Teilen (Geometrie, Material, Versatz) Instanzen an den Plätzen
  const instanzen = (teile, orte, farbeVon) => {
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
      im.castShadow = schatten && teil.schatten !== false; im.receiveShadow = true;
      im.instanceMatrix.needsUpdate = true;
      g.add(im);
    }
  };
  const mat = (farbe, extra = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.85, flatShading: true, ...extra });
  const versetzt = (geo, x, y, z, rx = 0, rz = 0) => { geo.rotateX(rx); geo.rotateZ(rz); geo.translate(x, y, z); return geo; };
  const farbe = (h, s, l) => new THREE.Color().setHSL(h, s, l);

  for (const [art, anzahl] of th.deko) {
    if (art === 'baum') {
      const orte = plaetze(anzahl, rand + 3, 90);
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.35, 0.5, 3.2, 7), 0, 1.6, 0), mat: mat('#6b4a2b') },
        { geo: versetzt(new THREE.IcosahedronGeometry(2.6, 1), 0, 4.8, 0), mat: mat('#ffffff'), farbig: true },
        { geo: versetzt(new THREE.IcosahedronGeometry(1.9, 1), 0.9, 6.3, 0.4), mat: mat('#ffffff'), farbig: true },
      ], orte, (o, k, ti) => farbe(0.25 + zz() * 0.08, 0.45, ti === 1 ? 0.3 : 0.36));
    } else if (art === 'busch') {
      const orte = plaetze(anzahl, rand + 1, 60).map((o) => ({ ...o, sy: o.s * 0.7 }));
      instanzen([{ geo: versetzt(new THREE.IcosahedronGeometry(1.3, 1), 0, 0.7, 0), mat: mat('#ffffff'), farbig: true }], orte, () => farbe(0.27 + zz() * 0.06, 0.5, 0.26 + zz() * 0.08));
    } else if (art === 'haus') {
      const orte = plaetze(anzahl, rand + 16, 110).map((o) => ({ ...o, sx: 1 + zz() * 0.5, sy: 0.8 + zz() * 0.6, sz: 1 + zz() * 0.4 }));
      const fass = T.hausFassade(false); fass.repeat.set(1, 0.6);
      const dachGeo = new THREE.ConeGeometry(8.2, 4, 4); dachGeo.rotateY(Math.PI / 4); dachGeo.scale(1, 1, 0.85); dachGeo.translate(0, 8, 0);
      instanzen([
        { geo: versetzt(new THREE.BoxGeometry(11, 6, 9.5), 0, 3, 0), mat: new THREE.MeshStandardMaterial({ map: fass, roughness: 0.9 }) },
        { geo: dachGeo, mat: mat('#ffffff'), farbig: true },
      ], orte, () => farbe(zz() < 0.5 ? 0.02 : 0.58, 0.45, 0.35));
    } else if (art === 'tonne') {
      const orte = plaetze(anzahl, rand, rand + 10);
      instanzen([{ geo: versetzt(new THREE.CylinderGeometry(0.6, 0.55, 1.5, 12), 0, 0.75, 0), mat: mat('#ffffff', { flatShading: false, metalness: 0.4, roughness: 0.5 }), farbig: true }],
        orte, () => (zz() < 0.5 ? new THREE.Color('#2f6b3a') : new THREE.Color('#3a4a6b')));
    } else if (art === 'huetchen') {
      const orte = plaetze(anzahl, rand - 0.5, rand + 4).map((o) => ({ ...o, s: 0.9 }));
      instanzen([
        { geo: versetzt(new THREE.ConeGeometry(0.4, 1.1, 12), 0, 0.6, 0), mat: mat('#ff6a13', { flatShading: false }) },
        { geo: versetzt(new THREE.CylinderGeometry(0.27, 0.32, 0.2, 12), 0, 0.62, 0), mat: mat('#ffffff', { flatShading: false }), schatten: false },
        { geo: versetzt(new THREE.BoxGeometry(1, 0.08, 1), 0, 0.04, 0), mat: mat('#ff6a13') },
      ], orte);
    } else if (art === 'kaktus') {
      const orte = plaetze(anzahl, rand + 2, 90);
      const k = mat('#3f7d3a');
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.45, 0.5, 4, 8), 0, 2, 0), mat: k },
        { geo: versetzt(new THREE.CylinderGeometry(0.3, 0.3, 1.6, 8), 0.95, 2.4, 0), mat: k },
        { geo: versetzt(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 8), 0.5, 1.75, 0, 0, Math.PI / 2), mat: k },
        { geo: versetzt(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 8), -0.85, 2.9, 0), mat: k },
        { geo: versetzt(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 8), -0.45, 2.3, 0, 0, Math.PI / 2), mat: k },
      ], orte);
    } else if (art === 'fels') {
      const orte = plaetze(anzahl, rand + 1, 100).map((o) => ({ ...o, sx: o.s * (1 + zz()), sy: o.s * (0.6 + zz() * 0.5), sz: o.s * (1 + zz() * 0.8) }));
      instanzen([{ geo: versetzt(new THREE.DodecahedronGeometry(1.5, 0), 0, 0.5, 0), mat: mat('#ffffff'), farbig: true }], orte,
        () => (th.boden === 'schnee' ? farbe(0.6, 0.08, 0.45 + zz() * 0.1) : farbe(0.07 + zz() * 0.03, 0.3, 0.38 + zz() * 0.12)));
    } else if (art === 'palme') {
      const orte = plaetze(anzahl, rand + 3, 80);
      const blatt = new THREE.ConeGeometry(3.4, 0.9, 7); blatt.translate(0, 7.2, 0);
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.25, 0.45, 7, 7), 0, 3.5, 0), mat: mat('#8a6a43') },
        { geo: blatt, mat: mat('#2f8a3a') },
        { geo: versetzt(new THREE.SphereGeometry(0.4, 6, 5), 0.3, 6.6, 0.2), mat: mat('#5a3a1a') },
      ], orte);
    } else if (art === 'container') {
      const orte = plaetze(anzahl, rand + 6, 80).map((o) => ({ ...o, s: 1 }));
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(2.6, 2.7, 6.5), 0, 1.35, 0), mat: mat('#ffffff', { flatShading: false, metalness: 0.3, roughness: 0.6 }), farbig: true }],
        orte, () => new THREE.Color(['#c0392b', '#2471a3', '#d68910', '#1e8449', '#7d3c98'][Math.floor(zz() * 5)]));
    } else if (art === 'fass') {
      const orte = plaetze(anzahl, rand - 0.5, rand + 14).map((o) => ({ ...o, s: 1 }));
      instanzen([{ geo: versetzt(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 14), 0, 0.7, 0), mat: mat('#ffffff', { flatShading: false, metalness: 0.5, roughness: 0.45 }), farbig: true }],
        orte, () => new THREE.Color(zz() < 0.6 ? '#e67e22' : '#2e6fd8'));
    } else if (art === 'rohr') {
      const orte = plaetze(anzahl, rand + 3, 50).map((o) => ({ ...o, s: 1, kippen: 0 }));
      const rohr = new THREE.CylinderGeometry(1.1, 1.1, 7, 16, 1, true); rohr.rotateZ(Math.PI / 2); rohr.translate(0, 1.1, 0);
      const rohr2 = rohr.clone().translate(0, 0, 2.3), rohr3 = rohr.clone().translate(0, 1.95, 1.15);
      const m = mat('#8c8f94', { flatShading: false, metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
      instanzen([{ geo: rohr, mat: m }, { geo: rohr2, mat: m }, { geo: rohr3, mat: m }], orte);
    } else if (art === 'kran') {
      const orte = plaetze(anzahl, rand + 18, 60).map((o) => ({ ...o, s: 1 }));
      const gelb = mat('#f2b705', { flatShading: false, metalness: 0.3 });
      instanzen([
        { geo: versetzt(new THREE.BoxGeometry(2, 34, 2), 0, 17, 0), mat: gelb },
        { geo: versetzt(new THREE.BoxGeometry(34, 1.4, 1.4), 10, 34, 0), mat: gelb },
        { geo: versetzt(new THREE.BoxGeometry(4, 3, 3), -6, 32.5, 0), mat: mat('#555') },
        { geo: versetzt(new THREE.BoxGeometry(0.15, 14, 0.15), 22, 27, 0), mat: mat('#222') },
        { geo: versetzt(new THREE.BoxGeometry(3, 1.4, 3), 22, 19.5, 0), mat: mat('#c0392b') },
      ], orte);
    } else if (art === 'tanne') {
      const orte = plaetze(anzahl, rand + 2, 100);
      const gruen = mat('#2b5a3c'), weiss = mat('#f3f8ff');
      instanzen([
        { geo: versetzt(new THREE.CylinderGeometry(0.3, 0.4, 2, 6), 0, 1, 0), mat: mat('#5a3d26') },
        { geo: versetzt(new THREE.ConeGeometry(2.6, 3.6, 8), 0, 3.2, 0), mat: gruen },
        { geo: versetzt(new THREE.ConeGeometry(2, 3, 8), 0, 5, 0), mat: gruen },
        { geo: versetzt(new THREE.ConeGeometry(1.3, 2.6, 8), 0, 6.7, 0), mat: gruen },
        { geo: versetzt(new THREE.ConeGeometry(0.7, 1.3, 8), 0, 7.7, 0), mat: weiss },
        { geo: versetzt(new THREE.ConeGeometry(2.1, 0.8, 8), 0, 4.4, 0), mat: weiss, schatten: false },
      ], orte);
    } else if (art === 'schneemann') {
      const orte = plaetze(anzahl, rand + 1, 30).map((o) => ({ ...o, s: 1 }));
      const w = mat('#f7fbff', { flatShading: false });
      instanzen([
        { geo: versetzt(new THREE.SphereGeometry(1.2, 12, 10), 0, 1.1, 0), mat: w },
        { geo: versetzt(new THREE.SphereGeometry(0.85, 12, 10), 0, 2.7, 0), mat: w },
        { geo: versetzt(new THREE.SphereGeometry(0.6, 12, 10), 0, 3.85, 0), mat: w },
        { geo: versetzt(new THREE.ConeGeometry(0.12, 0.6, 6), 0, 3.85, 0.75, Math.PI / 2), mat: mat('#ff7a1a') },
        { geo: versetzt(new THREE.CylinderGeometry(0.45, 0.45, 0.6, 12), 0, 4.55, 0), mat: mat('#222') },
      ], orte);
    } else if (art === 'hochhaus') {
      const orte = plaetze(anzahl, rand + 12, 120, 90).map((o) => ({ ...o, sx: 1 + zz() * 0.8, sy: 1.5 + zz() * 4, sz: 1 + zz() * 0.8 }));
      const fass = T.hausFassade(true), licht = T.hausFassade(true, true);
      fass.repeat.set(1, 1); licht.repeat.set(1, 1);
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(12, 12, 12), 0, 6, 0), mat: new THREE.MeshStandardMaterial({ map: fass, emissiveMap: licht, emissive: '#ffffff', emissiveIntensity: 1.2, roughness: 0.7 }) }], orte);
      // Dachkanten-Leuchten
      instanzen([{ geo: versetzt(new THREE.BoxGeometry(12.4, 0.4, 12.4), 0, 12, 0), mat: new THREE.MeshBasicMaterial({ color: '#ffffff' }), farbig: true, schatten: false }],
        orte, () => new THREE.Color(zz() < 0.5 ? '#ff3fa4' : '#2fe6ff'));
    }
  }
  // Laternen am Rand der Nachtstrecke: helle Köpfe und ein Lichtfleck auf der Fahrbahn (statt teurer echter Lichter)
  if (th.nacht) {
    const orte = [];
    for (let i = 0; i < st.N; i += 16) {
      const s = (i / 16) % 2 ? 1 : -1, q = s * (st.breite / 2 + BANDE_ABSTAND + 1.2);
      orte.push({ x: st.P[i].x + st.R[i].x * q, z: st.P[i].z + st.R[i].z * q, y: st.P[i].y, w: Math.atan2(st.R[i].x * -s, st.R[i].z * -s), s: 1, i, seite: s });
    }
    instanzen([
      { geo: versetzt(new THREE.CylinderGeometry(0.16, 0.22, 7, 8), 0, 3.5, 0), mat: mat('#3a3d4a', { flatShading: false, metalness: 0.6 }) },
      { geo: versetzt(new THREE.BoxGeometry(0.25, 0.25, 2.4), 0, 7, 1.1), mat: mat('#3a3d4a') },
      { geo: versetzt(new THREE.SphereGeometry(0.45, 10, 8), 0, 6.75, 2.2), mat: new THREE.MeshBasicMaterial({ color: '#fff1c4' }), schatten: false },
    ], orte);
    const fleckMat = new THREE.MeshBasicMaterial({ map: T.leuchtPunkt(), color: '#ffcf7a', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
    const fleckGeo = new THREE.PlaneGeometry(13, 13); fleckGeo.rotateX(-Math.PI / 2);
    const im = new THREE.InstancedMesh(fleckGeo, fleckMat, orte.length), m4 = new THREE.Matrix4();
    orte.forEach((o, k) => { const q = -o.seite * 4; m4.makeTranslation(st.P[o.i].x + st.R[o.i].x * (o.seite * st.breite / 2 + q), st.P[o.i].y + 0.08, st.P[o.i].z + st.R[o.i].z * (o.seite * st.breite / 2 + q)); im.setMatrixAt(k, m4); });
    g.add(im);
  }
}

// ---------- Wo bin ich? ----------
// Sucht in der Nähe des letzten bekannten Punkts den nächsten Streckenpunkt. Bei der Brücke entscheidet die Höhe,
// welche der beiden übereinanderliegenden Fahrbahnen gemeint ist.
export function finde(st, x, y, z, hinweis) {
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
  if (best < 0 || bestD > (st.breite * 1.5) ** 2) suche(0, N - 1);
  // Auf das Stück zwischen best und dem Nachbarn projizieren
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
  return { i, t, quer, hoehe, s };
}

// Punkt auf der Strecke bei Weg s (beliebig, wird umgebrochen) und seitlichem Versatz
export function punktBei(st, s, quer = 0) {
  const L = st.L;
  s = ((s % L) + L) % L;
  const f = (s / L) * st.N, i = Math.floor(f) % st.N, j = (i + 1) % st.N, t = f - Math.floor(f);
  const a = st.P[i], b = st.P[j], r = st.R[i], fw = st.F[i];
  return {
    x: a.x + (b.x - a.x) * t + r.x * quer, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t + r.z * quer,
    winkel: Math.atan2(fw.x, fw.z), i,
  };
}
