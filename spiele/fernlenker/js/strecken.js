// Die fünf Strecken: Verlauf, Aussehen und alles, was die Autos über den Boden wissen müssen.
// Jede Strecke ist ein kleines Diorama, das ganz ins Bild passt (die Kamera schaut fest von schräg oben).
// Eine Strecke ist eine geschlossene Kurve durch Stützpunkte [x, z, Höhe]. baueStrecke() rechnet alle 1,5 Einheiten
// einen Punkt mit Richtung, „rechts“-Vektor und Höhe, glättet zu enge Kurven und baut Fahrbahn, Randsteine, Banden,
// Brücken, Kisten, Turbo-Felder, Tribüne mit Publikum und die Landschaft drumherum.
import * as THREE from 'three';
import * as T from './textur.js';
import { baueUnterbau } from './unterbau.js';
import { baueBande, baueTunnel, baueZimmer, rollendeBaelle, DINGE, STREU } from './bastel.js';

// ---------- Themen: die fünf Zimmer ----------
// fahrbahn/boden: Texturen (textur.js), wand: woraus die Bande ist, sockel: woraus Rampen und Brücken sind,
// tunnel: woraus die Tunnelbögen sind, deko: Riesen-Gegenstände drumherum (bastel.js), innen: Zimmer mit Wänden.
const THEMEN = {
  garten: {
    fahrbahn: 'bretter', boden: 'gras', kerbe: ['#e8453c', '#f5f5f0'], wand: 'topf', sockel: 'holz', tunnel: 'tonrohr', randstein: 'ziegel', rampe: 'brett', maehen: true, glanz: 0.75,
    himmel: ['#5b9be0', '#d7ebff'], nebel: '#cfe4f7',
    sonne: { farbe: '#fff1d6', staerke: 3.2, richtung: [-0.55, 1, 0.45] }, umgebung: ['#cfe6ff', '#3f6b2a', 0.9],
    deko: [['grashalm', 900], ['gaensebluemchen', 50], ['kiesel', 40], ['blumentopf', 10], ['giesskanne', 2], ['gartenzwerg', 6], ['schlauch', 2], ['kohl', 12], ['teich', 1], ['zaun', 1]], grip: 0.98, bloom: 0.25,
  },
  wohnzimmer: {
    fahrbahn: 'krepp', boden: 'teppich', kerbe: ['#f1e2b4', '#d8c48e'], wand: 'buecher', sockel: 'buecher', tunnel: 'buch', randstein: 'lineal', rampe: 'buchdeckel', innen: ['#e9dcc0', '#dccaa4'], glanz: 0.9,
    himmel: ['#f3e6cc', '#d9c4a0'], nebel: '#e4d3b2',
    sonne: { farbe: '#ffe2b0', staerke: 2.8, richtung: [0.6, 1, 0.3] }, umgebung: ['#fff0d6', '#7a3a2a', 1.0],
    deko: [['sofa', 1], ['pflanze', 3], ['zeitschrift', 8], ['buchstapel', 6], ['tasse', 3], ['kissen', 4], ['fernbedienung', 2], ['wollknaeuel', 3]], grip: 1.02, bloom: 0.2,
  },
  kueche: {
    fahrbahn: 'backpapier', boden: 'fliesen', kachel: 30, kerbe: ['#e8453c', '#ffffff'], wand: 'dosen', sockel: 'holz', tunnel: 'rolle', randstein: 'karo', rampe: 'schneidebrett', innen: ['#f3efe2', '#e2dac2'], glanz: 0.85,
    himmel: ['#fbf6ea', '#e6dcc4'], nebel: '#efe6d2',
    sonne: { farbe: '#fff4e0', staerke: 3.0, richtung: [-0.4, 1, 0.55] }, umgebung: ['#ffffff', '#8a5a3a', 1.0],
    deko: [['apfel', 10], ['zucker', 16], ['tasse', 4], ['topf', 2], ['kochloeffel', 3], ['kruemel', 60], ['kuehlschrank', 1], ['erbse', 30]], grip: 0.93, bloom: 0.2,
  },
  spielzimmer: {
    fahrbahn: 'spielstrasse', boden: 'puzzle', kachel: 44, kerbe: ['#ffd23f', '#3a8ce0'], wand: 'bausteine', sockel: 'bauklotz', tunnel: 'bogen', randstein: 'noppen', rampe: 'grundplatte', innen: ['#d8ecf7', '#c3dff0'], glanz: 0.95,
    himmel: ['#e6f4fb', '#c6e0ef'], nebel: '#d6eaf5',
    sonne: { farbe: '#ffffff', staerke: 3.0, richtung: [0.45, 1, 0.5] }, umgebung: ['#ffffff', '#5a6a9a', 1.0],
    deko: [['bauklotz', 34], ['wuerfel', 6], ['teddy', 2], ['buntstift', 12], ['murmel', 24], ['ball', 3], ['kreisel', 3]], grip: 1, bloom: 0.25,
  },
  bad: {
    fahrbahn: 'mosaik', boden: 'badfliesen', kachel: 26, kerbe: ['#ffffff', '#2d7fd0'], wand: 'handtuch', sockel: 'fliese', tunnel: 'klorolle', randstein: 'zahnpasta', rampe: 'seife', innen: ['#cfe5e8', '#b7d6db'], glanz: 0.38,
    himmel: ['#f1fafb', '#d2e8ea'], nebel: '#e2f1f3',
    sonne: { farbe: '#f4fbff', staerke: 2.2, richtung: [0.3, 1, 0.6] }, umgebung: ['#ffffff', '#5a8a9a', 0.75],
    deko: [['klopapier', 6], ['ente', 6], ['seife', 6], ['shampoo', 7], ['zahnbecher', 2], ['badematte', 1], ['pfuetze', 8], ['wanne', 1]], grip: 0.8, bloom: 0.12,
  },
};

export { STRECKEN } from './welten.js';

export const BANDE_ABSTAND = 2.6; // so weit hinter dem Fahrbahnrand steht die Bande
const KERBE = 1.1;
const R_MIN = 8.5;

// ---------- Bau ----------
export function baueStrecke(def, qualitaet = 1) {
  const thema = { ...THEMEN[def.thema], ...(def.ueber || {}), ...(def.grip ? { grip: def.grip } : {}), ...(def.nacht ? { nacht: true } : {}) };
  if (thema.nacht) Object.assign(thema, { // Licht aus: nur Fernseher und Lichterkette leuchten
    sonne: { farbe: '#8fa8ff', staerke: 0.35, richtung: [0.3, 1, 0.5] }, umgebung: ['#4a5a9a', '#2a1a1a', 0.35], himmel: ['#141826', '#0a0c14'], nebel: '#0e1018',
  });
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
  const strassenMat = new THREE.MeshStandardMaterial({
    map: fb.map, normalMap: fb.normalMap, normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: thema.glanz, metalness: thema.glanz < 0.4 ? 0.05 : 0, envMapIntensity: thema.glanz < 0.4 ? 1.1 : 0.35,
  });
  strassenMat.userData.spiegelt = true;
  const fahrbahn = new THREE.Mesh(band(-halb, halb, 0, 8), strassenMat);
  fahrbahn.receiveShadow = true;
  gruppe.add(fahrbahn);

  // Rampen und Brücken: eigenes Brett obendrauf (Buchdeckel, Schneidebrett, Bausteinplatte ...), mit sichtbarer Kante
  if (thema.rampe) {
    const hochR = (k) => P[k].y > 0.35 && P[(k + 1) % N].y > 0.35;
    const rampeMat = new THREE.MeshStandardMaterial({ map: T.rampe(thema.rampe), roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const r = new THREE.Mesh(band(-halb - 0.35, halb + 0.35, 0.03, 4, 1, hochR), rampeMat);
    r.receiveShadow = true; gruppe.add(r);
    for (const sg of [-1, 1]) { const k = new THREE.Mesh(wand(sg * (halb + 0.35), (y) => y - 0.25, (y) => y + 0.03, 4, hochR), rampeMat); k.castShadow = schatten; gruppe.add(k); }
  }

  // Randsteine nur in den Kurven, wie an echten Strecken
  const kerbeMat = new THREE.MeshStandardMaterial({ map: thema.randstein ? T.kerbeArt(thema.randstein) : T.kerbe(...thema.kerbe), roughness: 0.6 });
  // Randstein dort, wo die Krümmung in der Nähe groß genug ist (mit etwas Vorlauf vor und nach der Kurve)
  const kurvig = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (Math.abs(kruemmung[i]) > 0.28) for (let k = -3; k <= 14; k++) kurvig[(i + k + N) % N] = 1;
  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(band(s * (halb - 0.15), s * (halb + KERBE), 0.025, 3, 1, (i) => kurvig[i]), kerbeMat);
    k.receiveShadow = true; gruppe.add(k);
  }
  // Seitenstreifen bis zur Bande
  const bs = T.bodenSatz(thema.boden);
  const randMat = new THREE.MeshStandardMaterial({ map: bs.map, normalMap: bs.normalMap, roughness: 1, color: '#dddddd' });
  bs.map.repeat.set(1, 1);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(band(s * halb, s * (halb + BANDE_ABSTAND + 0.8), -0.015, 16, 0.25), randMat);
    r.receiveShadow = true; gruppe.add(r);
  }
  // Sockel unter erhöhten Stellen (Schanzen, Hügel, Brücke)
  const sockelMat = new THREE.MeshStandardMaterial({ map: T.sockel(def.sockel || thema.sockel), roughness: 0.85 });
  const hoch = (k) => P[k].y > 0.25 || P[(k + 1) % N].y > 0.25;
  for (const s of [-1, 1]) {
    const q = s * (halb + BANDE_ABSTAND + 0.8);
    const m = new THREE.Mesh(wand(q, (y) => (y < 3 ? -0.3 : y - 1.2), (y) => y - 0.01, 4, hoch), sockelMat);
    m.receiveShadow = true; m.castShadow = schatten; gruppe.add(m);
  }
  const unter = new THREE.Mesh(band(halb + BANDE_ABSTAND + 0.8, -(halb + BANDE_ABSTAND + 0.8), -1.2, 8, 1, (k) => P[k].y > 3), sockelMat);
  gruppe.add(unter);
  // Brückenpfeiler
  const pfeilerGeo = new THREE.BoxGeometry(1.6, 1, 1.6);
  for (let i = 0; i < N; i += 6) {
    const p = P[i];
    if (p.y < 3 || def.kreuz) continue;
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
  baueUnterbau(strecke, qualitaet);
  const unten = strecke.unten;
  const groesse = Math.max(gz.maxX - gz.minX, gz.maxZ - gz.minZ) + 260;
  const bodenTex = bs.map.clone(); bodenTex.needsUpdate = true; bodenTex.repeat.set(groesse / (thema.kachel || 16), groesse / (thema.kachel || 16));
  const bodenRel = bs.normalMap.clone(); bodenRel.needsUpdate = true; bodenRel.repeat.set(groesse / (thema.kachel || 16), groesse / (thema.kachel || 16));
  const bodenMesh = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), new THREE.MeshStandardMaterial({ map: bodenTex, normalMap: bodenRel, roughness: 1, color: '#ffffff' }));
  bodenMesh.rotation.x = -Math.PI / 2;
  bodenMesh.position.set(gz.mitteX, unten - 0.03, gz.mitteZ);
  bodenMesh.receiveShadow = true;
  gruppe.add(bodenMesh);
  if (thema.maehen) { // gemähte Streifen im Rasen
    const m = new THREE.Mesh(new THREE.PlaneGeometry(gz.maxX - gz.minX + 120, gz.maxZ - gz.minZ + 80), new THREE.MeshStandardMaterial({ map: T.maehStreifen(18), transparent: true, depthWrite: false, roughness: 1 }));
    m.rotation.x = -Math.PI / 2; m.position.set(gz.mitteX, unten - 0.025, gz.mitteZ); m.receiveShadow = true; m.renderOrder = -1;
    gruppe.add(m);
  }

  baueBande(strecke, qualitaet, versatz, langsDerBande);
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

  baueTunnel(strecke, qualitaet);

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

// ---------- Banden: Punkte entlang der Bandenlinie (die Teile selbst baut bastel.js) ----------
export function langsDerBande(st, seite, abstand, versatz, jedes) {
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

// ---------- Start: Linie, Startplätze, Startbrücke mit Ampel, Tribüne ----------
function baueStart(st, qualitaet) {
  const { P, F, R, breite: W, gruppe: g } = st;
  const halb = W / 2, schatten = qualitaet > 0;
  const sg = new THREE.Group();
  sg.position.copy(P[0]);
  sg.rotation.y = Math.atan2(F[0].x, F[0].z);
  // Ziellinie: ein Streifen Klebeband mit Schachbrett
  const linie = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.6), new THREE.MeshStandardMaterial({ map: T.schachbrett(), roughness: 0.7 }));
  linie.rotation.x = -Math.PI / 2; linie.position.y = 0.035; linie.receiveShadow = true; sg.add(linie);
  const platzMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 });
  for (let n = 0; n < 8; n++) {
    const reihe = Math.floor(n / 2), q = (n % 2 ? 1 : -1) * W * 0.2;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.18), platzMat);
    m.rotation.x = -Math.PI / 2; m.position.set(-q, 0.04, -4.4 - reihe * 5); sg.add(m);
  }
  // Starttor: zwei Buntstifte als Pfosten, ein Pappschild dazwischen, Ampel aus Murmeln
  const pfosten = (x, farbe) => {
    const holz = new THREE.CylinderGeometry(0.42, 0.42, 6.4, 6); holz.translate(0, 3.2, 0);
    const spitzeH = new THREE.ConeGeometry(0.43, 1.0, 6); spitzeH.translate(0, 6.9, 0);
    const spitze = new THREE.ConeGeometry(0.2, 0.5, 6); spitze.translate(0, 7.45, 0);
    for (const [geo, m] of [[holz, new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.5 })], [spitzeH, new THREE.MeshStandardMaterial({ color: '#e8c890', roughness: 0.8 })], [spitze, new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.5 })]]) {
      const t = new THREE.Mesh(geo, m); t.position.x = x; t.castShadow = schatten; sg.add(t);
    }
  };
  pfosten(-(halb + 1.8), '#e8453c'); pfosten(halb + 1.8, '#3a8ce0');
  const schild = new THREE.Mesh(new THREE.BoxGeometry(W + 4.4, 1.7, 0.12), [0, 0, 0, 0, 1, 1].map((k) => new THREE.MeshStandardMaterial({ map: k ? T.pappSchild('START · ZIEL') : null, color: k ? '#ffffff' : '#b48d5d', roughness: 0.9 })));
  schild.position.set(0, 5.6, 0); schild.castShadow = schatten; sg.add(schild);
  const lampeGeo = new THREE.SphereGeometry(0.34, 14, 10);
  for (let k = 0; k < 5; k++) {
    const mat = new THREE.MeshStandardMaterial({ color: '#3a1010', emissive: '#ff2020', emissiveIntensity: 0, roughness: 0.1, transparent: true, opacity: 0.92 });
    const l = new THREE.Mesh(lampeGeo, mat); l.position.set((k - 2) * 0.9, 6.85, 0); sg.add(l);
    st.startlampen.push(mat);
  }
  g.add(sg);

  // Tribüne aus Pappkartons, darauf Spielfiguren als Publikum
  // Die ganze Grundfläche der Tribüne (26 lang, 7 tief) muss neben der Fahrbahn liegen, auch neben anderen Streckenteilen
  const frei = (sg, ab) => {
    for (let a = -13; a <= 13; a += 1.5) for (let t = 0; t <= 7; t += 1.75) {
      const q = sg * (ab + t), x = P[0].x + R[0].x * q + F[0].x * a, z = P[0].z + R[0].z * q + F[0].z * a;
      for (let j = 0; j < st.N; j++) if ((P[j].x - x) ** 2 + (P[j].z - z) ** 2 < (halb + BANDE_ABSTAND + 1.5) ** 2) return false;
    }
    return true;
  };
  const hinten = R[0].z >= 0 ? 1 : -1;
  let seite = 0, ab = halb + BANDE_ABSTAND + 3.2;
  for (const versuch of [[hinten, ab], [-hinten, ab], [hinten, ab + 5], [-hinten, ab + 5], [hinten, ab + 10], [-hinten, ab + 10]]) if (frei(versuch[0], versuch[1] - 0.6)) { [seite, ab] = versuch; break; }
  if (!seite) return;
  const tr = new THREE.Group();
  tr.position.set(P[0].x + R[0].x * seite * ab, P[0].y, P[0].z + R[0].z * seite * ab);
  tr.rotation.y = Math.atan2(F[0].x, F[0].z) + (seite > 0 ? -Math.PI / 2 : Math.PI / 2);
  const laenge = 26, stufen = 4;
  const pappe = new THREE.MeshStandardMaterial({ map: T.fahrbahnSatz('krepp').map, color: '#e8d0a8', roughness: 0.95 });
  const band = new THREE.MeshStandardMaterial({ color: '#d8c79a', roughness: 0.6 });
  for (let k = 0; k < stufen; k++) {
    const h = 0.7 + k * 0.7;
    const b = new THREE.Mesh(new THREE.BoxGeometry(laenge, h, 1.4), pappe);
    b.position.set(0, h / 2, -1.2 - k * 1.4); b.castShadow = schatten; b.receiveShadow = true; tr.add(b);
    const k2 = new THREE.Mesh(new THREE.BoxGeometry(laenge + 0.02, 0.25, 1.42), band); k2.position.set(0, h - 0.12, -1.2 - k * 1.4); tr.add(k2);
  }
  const fahnen = ['#e63946', '#ffbe0b', '#2a8cf4', '#2ecc71', '#ff7b00'];
  const spiess = new THREE.MeshStandardMaterial({ color: '#e8c890', roughness: 0.8 });
  for (let k = 0; k < 5; k++) {
    const x = -laenge / 2 + 1 + k * (laenge - 2) / 4;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 6), spiess); mast.position.set(x, 4.1, -1.2 - (stufen - 1) * 1.4); tr.add(mast);
    const fahne = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8, 6, 1), new THREE.MeshStandardMaterial({ color: fahnen[k], side: THREE.DoubleSide, roughness: 0.9 }));
    fahne.geometry.translate(0.65, 0, 0); fahne.position.set(x, 5.9, -1.2 - (stufen - 1) * 1.4); tr.add(fahne);
    const pos = fahne.geometry.attributes.position, basisX = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i));
    st.animiert.push((t) => { for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(t * 5 + basisX[i] * 3 + k) * 0.12 * basisX[i]); pos.needsUpdate = true; });
  }
  // Spielfiguren (Kegel mit Kugelkopf): hüpfen, wenn Autos vorbeikommen
  const koerper = new THREE.ConeGeometry(0.32, 0.8, 12); koerper.translate(0, 0.4, 0);
  const kopf = new THREE.SphereGeometry(0.24, 12, 8); kopf.translate(0, 0.95, 0);
  const leute = [];
  const zz = T.zufallsquelle(77);
  const farben = ['#e8453c', '#3a8ce0', '#ffd23f', '#3aaa4a', '#ff8a2a', '#a05ad8', '#ffffff'];
  for (let k = 0; k < stufen; k++) for (let x = -laenge / 2 + 0.6; x < laenge / 2 - 0.4; x += 0.75) {
    if (zz() < 0.2) continue;
    leute.push({ x: x + (zz() - 0.5) * 0.2, y: 0.7 + k * 0.7, z: -1.2 - k * 1.4, phase: zz() * 6, farbe: new THREE.Color(farben[Math.floor(zz() * farben.length)]) });
  }
  const glanz = { roughness: 0.25, metalness: 0.05 };
  const imK = new THREE.InstancedMesh(koerper, new THREE.MeshStandardMaterial(glanz), leute.length);
  const imH = new THREE.InstancedMesh(kopf, new THREE.MeshStandardMaterial(glanz), leute.length);
  leute.forEach((l, k) => { imK.setColorAt(k, l.farbe); imH.setColorAt(k, l.farbe); });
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

// ---------- Deko: Gegenstände aus dem Zimmer rund um die Strecke ----------
function baueDeko(st, qualitaet) {
  const th = st.thema, def = st.def, zz = T.zufallsquelle(def.id.length * 1013 + st.N);
  const g = st.gruppe, rand = st.breite / 2 + BANDE_ABSTAND + 1.2;
  const { minX, maxX, minZ, maxZ } = st.grenzen;
  const schatten = qualitaet > 0;
  const belegt = [];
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
  // Größter freier Fleck im Innenfeld
  const grosserFleck = (r) => {
    let best = null;
    for (let k = 0; k < 1500; k++) {
      const x = minX + zz() * (maxX - minX), z = minZ + zz() * (maxZ - minZ), d = abstandZurStrecke(st, x, z);
      if (d - rand < Math.min(r, 6)) continue;
      if (!frei(x, z, r)) continue;
      if (!best || d > best.d) best = { x, z, d };
    }
    return best;
  };
  // Auf der Platte stehen Dinge oben, daneben unten auf dem Zimmerboden. Im Loch (Wasser, Schaum, Bälle) nichts.
  const hoehe = (x, z) => (st.aufPlatte(x, z) ? 0 : st.unten);
  const ding = (art, x, z, w, skala = 1, y = null) => {
    if (y === null) { if (st.imLoch(x, z) && st.def.unterbau.loch !== 'glas') return new THREE.Group(); y = st.imLoch(x, z) ? st.unten : hoehe(x, z); }
    const [grp, r] = DINGE[art](zz);
    grp.position.set(x, y, z); grp.rotation.y += w; grp.scale.multiplyScalar(skala);
    if (!schatten) grp.traverse((o) => { o.castShadow = false; });
    g.add(grp); belegt.push({ x, z, r: r * skala * (art === def.mitte ? 0.75 : 1) });
    return grp;
  };
  const streuen = (art, anzahl) => {
    const sp = STREU[art], orte = plaetze(anzahl, rand + (sp.nah ?? 1), 46, 30, sp.r);
    if (!orte.length) return;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sk = new THREE.Vector3();
    for (const teil of sp.teile()) {
      const im = new THREE.InstancedMesh(teil.geo, teil.mat, orte.length);
      orte.forEach((o, k) => {
        const z2 = T.zufallsquelle(k * 31 + 7);
        e.set(sp.kippen ? (z2() - 0.5) * sp.kippen : 0, o.w, sp.kippen ? (z2() - 0.5) * sp.kippen : 0); q.setFromEuler(e);
        const s = o.s; sk.set(s * (sp.formen ? 0.6 + z2() * 1.2 : 1), s * (sp.flach ?? 1) * (sp.formen ? 0.5 + z2() : 1), s * (sp.formen ? 0.6 + z2() * 1.4 : 1));
        if (st.imLoch(o.x, o.z)) sk.setScalar(0);
        v.set(o.x, hoehe(o.x, o.z), o.z); m4.compose(v, q, sk); im.setMatrixAt(k, m4);
        if (teil.farbig && sp.farbe) im.setColorAt(k, sp.farbe(zz));
      });
      im.castShadow = schatten && teil.schatten !== false; im.receiveShadow = true; g.add(im);
    }
  };

  baueZimmer(st, { belegt });

  // Im Auge jeder Schnecke und jedes Kreisels steht ein Gegenstand des Zimmers (Gewürzgläser als Karussell)
  for (const [cx, cz, r] of def.schnecken || []) {
    if (!def.auge || !DINGE[def.auge]) continue;
    const [probe, r0] = DINGE[def.auge](T.zufallsquelle(3)); probe.traverse((o) => o.geometry?.dispose?.());
    const sk = Math.max(0.6, Math.min(5, (r - st.breite / 2 - BANDE_ABSTAND - 1.5) / r0));
    if (def.auge === 'glas') { for (let k = 0; k < 7; k++) { const w = k * Math.PI * 2 / 7; ding('glas', cx + Math.cos(w) * r0 * sk * 0.62, cz + Math.sin(w) * r0 * sk * 0.62, -w, sk * 0.3); } ding('kreisel', cx, cz, 0, sk * 0.35); }
    else ding(def.auge, cx, cz, zz() * 6, sk);
  }
  // Großer Gegenstand im Innenfeld
  if (def.mitte && DINGE[def.mitte]) {
    const [probe, r, rKurz = r] = DINGE[def.mitte](T.zufallsquelle(1));
    let f = grosserFleck(rKurz), skala = 1;
    if (def.mitte === 'fernseher') { f = { x: (minX + maxX) / 2, z: maxZ + 16, d: 1e9 }; skala = 1.5; }
    if (def.mitte === 'spuele') { // Spüle direkt hinter der Absprungkante, neben der Bahn
      let ib = 0; for (let i = 0; i < st.N; i++) if (st.P[i].y - st.P[(i + 3) % st.N].y > st.P[ib].y - st.P[(ib + 3) % st.N].y) ib = i;
      const i = (ib + 8) % st.N, q = st.breite / 2 + BANDE_ABSTAND + 6;
      const ort = [1, -1].map((sg) => ({ x: st.P[i].x + st.R[i].x * q * sg, z: st.P[i].z + st.R[i].z * q * sg })).find((o) => abstandZurStrecke(st, o.x, o.z) > q - 1) || { x: st.P[i].x, z: st.P[i].z };
      f = { ...ort, d: 1e9 }; skala = 0.7;
    }
    if (!f || f.d - rand < rKurz * 0.6) { f = { x: (minX + maxX) / 2, z: maxZ + rKurz + 6, d: 1e9 }; skala = 1; }
    if (f) {
      if (f.d < 1e8) skala = Math.min(1, Math.max(0.45, (f.d - rand) / rKurz));
      // Längliche Dinge (Oval, Wanne, Tisch) quer zur nächsten Geraden ausrichten
      let bi = 0, bd = 1e18; for (let i = 0; i < st.N; i += 2) { const d = (st.P[i].x - f.x) ** 2 + (st.P[i].z - f.z) ** 2; if (d < bd) { bd = d; bi = i; } }
      const w = def.mitte === 'fernseher' ? Math.PI : Math.atan2(-st.F[bi].z, st.F[bi].x);
      const grp = ding(def.mitte, f.x, f.z, w, skala);
      if (grp.userData.welle) st.animiert.push((t) => { grp.userData.welle.offset.set(t * 0.02, t * 0.013); });
      if (grp.userData.bild) { // Fernseher flimmert und wirft blaues Licht
        const l = new THREE.PointLight('#7fc0ff', 260, 90, 1.4); l.position.set(f.x, 12, f.z); g.add(l); st.lichter.push(l);
        st.animiert.push((t) => { const v = 0.75 + Math.sin(t * 7) * 0.1 + Math.sin(t * 23) * 0.08; grp.userData.bild.material.color.setHSL(0.56 + Math.sin(t * 0.7) * 0.05, 0.7, 0.55 * v + 0.2); l.intensity = 260 * v; });
      }
    }
    probe.traverse((o) => o.geometry && o.geometry.dispose());
  }

  // Die Brücke der Acht ruht auf Gegenständen
  if (def.kreuz) baueKreuz(st, schatten, ding, belegt);

  // Hindernisse auf der Bahn: stehen auf einer Fahrbahnhälfte, man muss außen herum
  st.hindernisse = st.hindernisse || [];
  const HINDERNIS = { garten: ['blumentopf', 1.9], wohnzimmer: ['buchstapel', 2], kueche: ['tasse', 1.8], spielzimmer: ['wuerfel', 1.9], bad: ['shampoo', 1.7] };
  for (const [anteil, seite] of def.hindernisse || []) {
    const i = Math.round(anteil * st.N) % st.N, q = seite * (st.breite / 2 - 2.3), [art, r] = HINDERNIS[def.thema] || HINDERNIS.garten;
    const x = st.P[i].x + st.R[i].x * q, z = st.P[i].z + st.R[i].z * q;
    const [probe, r0] = DINGE[art](zz); probe.traverse((o) => o.geometry?.dispose?.());
    ding(art, x, z, zz() * 6, r / r0, st.P[i].y);
    st.hindernisse.push({ x, z, y: st.P[i].y + 1, r, s: st.dist[i], quer: q, fest: true });
  }
  // Slalom: an jede Kurve innen ein Hindernis (Gewürzglas)
  if (def.slalom) {
    for (let i = 0; i < st.N; i++) {
      const k = st.kruemmung[(i - 6 + st.N) % st.N];
      if (Math.abs(k) < 0.55) continue;
      let max = true; for (let j = -8; j <= 8; j++) if (Math.abs(st.kruemmung[(i - 6 + j + st.N) % st.N]) > Math.abs(k)) max = false;
      if (!max) continue;
      const s = k > 0 ? 1 : -1, q = s * (st.breite / 2 + BANDE_ABSTAND + 2.4);
      ding(def.slalom === true ? 'kohl' : def.slalom, st.P[i].x + st.R[i].x * q, st.P[i].z + st.R[i].z * q, zz() * 6);
    }
  }
  // Ladekabel liegt neben der Strecke
  if (def.kabel) {
    const pkt = [];
    for (let i = 0; i < st.N; i += 3) { const q = st.breite / 2 + BANDE_ABSTAND + 1.8 + Math.sin(i * 0.15) * 0.6; pkt.push(new THREE.Vector3(st.P[i].x + st.R[i].x * q, 0.25, st.P[i].z + st.R[i].z * q)); }
    const kabel = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt, true), pkt.length * 3, 0.25, 6, true), new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.4 }));
    kabel.castShadow = schatten; g.add(kabel);
  }
  // Trampolin: Sprungfedern unter den Hügeln
  if (def.trampolin) {
    const feder = new THREE.TorusGeometry(0.5, 0.09, 6, 14); feder.rotateX(Math.PI / 2);
    const orte = [];
    for (let i = 0; i < st.N; i += 3) { const p = st.P[i]; if (p.y < 1.2) continue; for (const s of [-1, 1]) for (let h = 0.3; h < p.y - 0.4; h += 0.45) orte.push([p.x + st.R[i].x * s * (st.breite / 2 + 0.6), h, p.z + st.R[i].z * s * (st.breite / 2 + 0.6)]); }
    const im = new THREE.InstancedMesh(feder, new THREE.MeshStandardMaterial({ color: '#c8ccd2', metalness: 0.9, roughness: 0.25 }), orte.length), m4 = new THREE.Matrix4();
    orte.forEach(([x, y, z], k) => { m4.makeTranslation(x, y, z); im.setMatrixAt(k, m4); }); g.add(im);
  }
  // Schaumbad: Schaumflocken auf den Hügeln und am Rand
  if (def.schaum) {
    const geo = new THREE.IcosahedronGeometry(1, 2), orte = [];
    for (let i = 0; i < st.N; i += 2) for (const s of [-1, 1]) { const gr = 0.6 + zz() * 1.2, q = s * (st.breite / 2 + 0.8 + gr + zz() * 3), x = st.P[i].x + st.R[i].x * q, z = st.P[i].z + st.R[i].z * q; if (abstandZurStrecke(st, x, z) < st.breite / 2 + 0.6 + gr) continue; orte.push([x, st.P[i].y + 0.2, z, gr]); }
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0.92 }), orte.length), m4 = new THREE.Matrix4();
    orte.forEach(([x, y, z, s], k) => { m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.6, s)); im.setMatrixAt(k, m4); }); im.receiveShadow = true; g.add(im);
  }
  if (def.baelle) rollendeBaelle(st);

  // Deko-Liste des Zimmers (bei der Kühlschrank-Strecke eigene)
  const liste = def.baelle ? [['spielball', 160], ['bauklotz', 14], ['teddy', 2]] : def.kalt ? [['ei', 8], ['gurke', 4], ['milch', 3], ['apfel', 4]] : def.teich ? [['seerose', 40], ['kiesel', 30], ['grashalm', 300], ['ente', 3]] : th.deko;
  for (const [art, anzahl] of liste) {
    if (STREU[art]) { streuen(art, anzahl); continue; }
    if (!DINGE[art] || art === def.mitte) continue;
    if (art === 'zaun') { const [grp] = DINGE.zaun(); grp.position.set(minX - 20, st.unten, maxZ + 30); g.add(grp); continue; }
    if (art === 'wanne' && (def.id === 'schaumbad' || def.id === 'seifenrutsche')) continue;
    if (art === 'sofa' || art === 'kuehlschrank' || art === 'wanne' || art === 'badematte' || art === 'teich') {
      // groß: draußen am Rand hinten
      const f = plaetze(1, rand + 14, 50, 40, 12)[0]; if (f) ding(art, f.x, f.z, Math.atan2(f.x - (minX + maxX) / 2, f.z - (minZ + maxZ) / 2) + Math.PI, 1);
      continue;
    }
    const probe = DINGE[art](T.zufallsquelle(2))[1];
    for (const o of plaetze(anzahl, rand + 0.5, 34, 22, probe)) ding(art, o.x, o.z, o.w, 0.85 + zz() * 0.3);
  }
  // Seerosen-Teich: der Boden ist Wasser – Blätter treiben direkt neben der Bahn
  if (def.teich) { const welle = st.gruppe.userData.welle; if (welle) st.animiert.push((t) => welle.offset.set(t * 0.02, t * 0.013)); }

  // Fernsehabend: Lichterkette an der Bande statt Deckenlicht
  if (th.nacht) {
    const orte = [];
    for (let i = 0; i < st.N; i += 3) for (const s of [-1, 1]) { const q = s * (st.breite / 2 + BANDE_ABSTAND + 0.45); orte.push({ x: st.P[i].x + st.R[i].x * q, y: st.P[i].y + 1.7, z: st.P[i].z + st.R[i].z * q, k: i / 3 }); }
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), orte.length), m4 = new THREE.Matrix4();
    const farben = ['#ffcf6a', '#ff6a6a', '#6affa0', '#6ab8ff'];
    orte.forEach((o, k) => { m4.makeTranslation(o.x, o.y, o.z); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(farben[o.k % 4]).multiplyScalar(2.5)); });
    g.add(im);
    if (qualitaet > 0) for (let k = 0; k < 6; k++) {
      const o = orte[Math.floor((k / 6) * orte.length)];
      const l = new THREE.PointLight('#ffd59a', 26, 24, 1.6); l.position.set(o.x, o.y + 2, o.z); g.add(l); st.lichter.push(l);
    }
  }
}

// Brücke der Acht: Gegenstände links und rechts unter der oberen Fahrbahn (Schlauchrolle, Toaster, Shampoo, Klötze, Sessel)
function baueKreuz(st, schatten, ding, belegt) {
  const { P, R, F, N } = st, W = st.breite, halb = W / 2;
  let top = 0; for (let i = 0; i < N; i++) if (P[i].y > P[top].y) top = i;
  // Mitte des flachen Stücks oben
  let a = top, b = top; while (P[(a - 1 + N) % N].y > P[top].y - 0.05) a = (a - 1 + N) % N; while (P[(b + 1) % N].y > P[top].y - 0.05) b = (b + 1) % N;
  const ia = a, ib = b < a ? b + N : b, mi = Math.round((ia + ib) / 2) % N;
  const h = P[mi].y - 0.6;
  const unten = (x, z, r) => { for (let j = 0; j < N; j++) if (P[j].y < 2 && (P[j].x - x) ** 2 + (P[j].z - z) ** 2 < (halb + BANDE_ABSTAND + r) ** 2) return true; return false; };
  const art = st.def.kreuz;
  if (art === 'sessel') {
    // Die Brücke ist das Sitzpolster: Armlehnen links und rechts, vier Beine, Rückenlehne quer am Ende
    const stoff = new THREE.MeshStandardMaterial({ color: '#3f6f8f', roughness: 0.95 });
    const len = Math.min(40, (ib - ia) * 1.5 + 10), fx = F[mi].x, fz = F[mi].z, w = Math.atan2(fx, fz);
    const grp = new THREE.Group(); grp.position.set(P[mi].x, 0, P[mi].z); grp.rotation.y = w;
    const teil = (geo, x, y, z) => { const m = new THREE.Mesh(geo, stoff); m.position.set(x, y, z); m.castShadow = schatten; m.receiveShadow = true; grp.add(m); };
    for (const s of [-1, 1]) {
      teil(new THREE.BoxGeometry(2.6, 3.4, len * 0.7), s * (halb + 2.2), h + 1.6, 0);
      for (const t of [-1, 1]) { const x = s * (halb + 2.2), z = t * len * 0.32; const wx = P[mi].x + Math.sin(w) * z + Math.cos(w) * x, wz = P[mi].z + Math.cos(w) * z - Math.sin(w) * x; if (!unten(wx, wz, 0.6)) { const bein = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.35, h, 10), new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.5 })); bein.position.set(x, h / 2, z); bein.castShadow = schatten; grp.add(bein); } }
    }
    st.gruppe.add(grp);
    return;
  }
  // Sonst: entlang der Brücke beidseitig Stützen, nur wo die untere Fahrbahn frei bleibt
  const groesse = { schlauchrolle: 6.2, toaster: 6.2, shampoo: 6.8, kloetze: 6 }[art] || 6;
  const gesetzt = [];
  for (let k = ia; k <= ib; k += 4) {
    const i = k % N;
    for (const s of [-1, 1]) {
      const q = s * (halb + 2.6), x = P[i].x + R[i].x * q, z = P[i].z + R[i].z * q;
      if (unten(x, z, 3.2) || gesetzt.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 49)) continue;
      gesetzt.push({ x, z });
      const w = Math.atan2(F[i].x, F[i].z);
      if (art === 'kloetze') {
        const farben = ['#e8453c', '#3a8ce0', '#ffd23f', '#3aaa4a'];
        for (let y = 0, n = 0; y < h - 0.1; y += 2, n++) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, Math.min(2, h - y), 2.2), new THREE.MeshStandardMaterial({ color: farben[(n + gesetzt.length) % 4], roughness: 0.4 }));
          m.position.set(x, y + Math.min(2, h - y) / 2, z); m.rotation.y = w + n * 0.2; m.castShadow = schatten; st.gruppe.add(m);
        }
        belegt.push({ x, z, r: 1.6 });
      } else {
        const grp = ding(art, x, z, w + (art === 'toaster' ? Math.PI / 2 : 0), h / groesse);
        grp.scale.x = grp.scale.z = Math.min(1.1, grp.scale.y * 1.1);
      }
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
