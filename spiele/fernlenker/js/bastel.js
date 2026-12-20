// Fernlenker 2.0: alles aus echten Gegenständen – Banden, Tunnelbögen, Brückenstützen und die Deko der Zimmer.
// Maßstab: Ein Auto ist knapp 3 Einheiten lang (≈ 30 cm), eine Einheit also etwa 10 cm.
import * as THREE from 'three';
import * as T from './textur.js';

const M = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.7, ...o });
const glas = (farbe = '#dff3ff', o = {}) => { const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45, envMapIntensity: 1.5, ...o }); m.userData.spiegelt = true; return m; };
const chrom = () => { const m = M('#dfe3e8', { metalness: 0.9, roughness: 0.18 }); m.userData.spiegelt = true; return m; };
function stueck(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; return m;
}
const G = (...teile) => { const g = new THREE.Group(); for (const t of teile) g.add(t); return g; };
const box = (b, h, t, mat, x, y, z, ry = 0) => stueck(new THREE.BoxGeometry(b, h, t), mat, x, y, z, 0, ry);
const zyl = (r1, r2, h, mat, x, y, z, n = 24) => stueck(new THREE.CylinderGeometry(r1, r2, h, n), mat, x, y, z);
const kugel = (r, mat, x, y, z) => stueck(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z);
function rundBox(b, h, t, r) { // Quader mit runden Kanten (für Seife, Kissen, Sofa)
  const s = new THREE.Shape(), x = b / 2 - r, z = t / 2 - r;
  s.moveTo(-x, -t / 2); s.lineTo(x, -t / 2); s.quadraticCurveTo(b / 2, -t / 2, b / 2, -z); s.lineTo(b / 2, z); s.quadraticCurveTo(b / 2, t / 2, x, t / 2);
  s.lineTo(-x, t / 2); s.quadraticCurveTo(-b / 2, t / 2, -b / 2, z); s.lineTo(-b / 2, -z); s.quadraticCurveTo(-b / 2, -t / 2, -x, -t / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * r * 0.6, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r * 0.6, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, r * 0.6, 0); return g;
}
const farbig = (liste, zz) => new THREE.Color(liste[Math.floor(zz() * liste.length)]);
const BUNT = ['#e8453c', '#3a8ce0', '#ffd23f', '#3aaa4a', '#ff8a2a', '#a05ad8'];

// ---------- Banden ----------
export function baueBande(st, qualitaet, versatz, langsDerBande) {
  const th = st.thema, g = st.gruppe, schatten = qualitaet > 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sk = new THREE.Vector3();
  const sammeln = (abstand, f) => { const l = []; for (const s of [-1, 1]) langsDerBande(st, s, abstand, versatz, (x, y, z, w, i, n) => f(l, x, y, z, w, n, s)); return l; };
  const setzen = (geo, mat, orte, farbe) => {
    if (!orte.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, orte.length);
    orte.forEach((o, k) => {
      e.set(o.rx || 0, o.w, o.rz || 0); q.setFromEuler(e); sk.set(o.sx || 1, o.sy || 1, o.sz || 1); v.set(o.x, o.y, o.z);
      m4.compose(v, q, sk); im.setMatrixAt(k, m4);
      if (farbe) im.setColorAt(k, farbe(o, k));
    });
    im.castShadow = schatten; im.receiveShadow = true; g.add(im); return im;
  };
  const zz = T.zufallsquelle(st.N * 7);
  const weiss = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });

  if (th.wand === 'topf') {
    // Terrakotta-Blumentöpfe mit Rand, ab und zu ein Pflänzchen drin
    const geo = new THREE.CylinderGeometry(0.62, 0.46, 1.0, 16); geo.translate(0, 0.5, 0);
    const rand = new THREE.CylinderGeometry(0.7, 0.7, 0.22, 16); rand.translate(0, 1.0, 0);
    const erde = new THREE.CylinderGeometry(0.6, 0.6, 0.05, 12); erde.translate(0, 1.06, 0);
    const orte = sammeln(1.45, (l, x, y, z, w, n) => l.push({ x, y, z, w, n }));
    const ton = (o) => new THREE.Color().setHSL(0.045 + (o.n % 5) * 0.004, 0.55, 0.42 + (o.n % 3) * 0.03);
    setzen(geo, M('#ffffff', { roughness: 0.9 }), orte, ton);
    setzen(rand, M('#ffffff', { roughness: 0.9 }), orte, ton);
    setzen(erde, M('#3a2616', { roughness: 1 }), orte);
    const blatt = new THREE.ConeGeometry(0.45, 1.1, 6); blatt.translate(0, 1.6, 0);
    setzen(blatt, M('#ffffff', { flatShading: true }), orte.filter((o) => o.n % 3 === 0), () => new THREE.Color().setHSL(0.28 + zz() * 0.08, 0.55, 0.32 + zz() * 0.1));
  } else if (th.wand === 'buecher') {
    // Bücher stehen hochkant in einer Reihe, unterschiedlich groß und bunt
    const geo = new THREE.BoxGeometry(0.42, 1.5, 1.05); geo.translate(0, 0.75, 0);
    const orte = sammeln(0.46, (l, x, y, z, w) => { const sy = 0.75 + zz() * 0.45; l.push({ x, y, z, w, sy, sx: 0.8 + zz() * 0.4, rz: zz() < 0.06 ? 0.15 : 0 }); });
    setzen(geo, M('#ffffff', { roughness: 0.75 }), orte, () => new THREE.Color().setHSL(zz(), 0.35 + zz() * 0.3, 0.28 + zz() * 0.3));
    // Goldene Streifen auf den Buchrücken
    const streifen = new THREE.BoxGeometry(0.44, 0.06, 1.07); streifen.translate(0, 1.15, 0);
    setzen(streifen, M('#e0b24a', { metalness: 0.6, roughness: 0.4 }), orte.filter((_, k) => k % 2 === 0).map((o) => ({ ...o, sy: 1 })));
  } else if (th.wand === 'dosen') {
    // Konservendosen mit buntem Etikett und Blechdeckel
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 1.2, 18); geo.translate(0, 0.6, 0);
    const deckel = new THREE.CylinderGeometry(0.51, 0.51, 0.08, 18); deckel.translate(0, 1.2, 0);
    const boden = deckel.clone(); boden.translate(0, -1.2, 0);
    const orte = sammeln(1.08, (l, x, y, z, w, n) => l.push({ x, y, z, w, n }));
    setzen(geo, M('#ffffff', { roughness: 0.5 }), orte, (o) => new THREE.Color(['#d8382c', '#f0c22a', '#2f7d3a', '#e8e1d0', '#2a5db0'][o.n % 5]));
    const blech = chrom(); setzen(deckel, blech, orte); setzen(boden, blech, orte);
  } else if (th.wand === 'bausteine') {
    // Klemmbausteine 2×4 mit Noppen, abwechselnd bunt
    const geo = new THREE.BoxGeometry(1.0, 1.1, 2.0); geo.translate(0, 0.55, 0);
    const orte = sammeln(2.04, (l, x, y, z, w, n) => l.push({ x, y, z, w, n }));
    const farbe = (o) => new THREE.Color(BUNT[o.n % 4]);
    setzen(geo, M('#ffffff', { roughness: 0.35 }), orte, farbe);
    const noppe = new THREE.CylinderGeometry(0.17, 0.17, 0.18, 12);
    const noppen = []; for (const o of orte) for (const a of [-0.25, 0.25]) for (const b of [-0.75, -0.25, 0.25, 0.75]) noppen.push({ x: o.x + Math.cos(o.w) * a + Math.sin(o.w) * b, y: o.y + 1.19, z: o.z - Math.sin(o.w) * a + Math.cos(o.w) * b, w: o.w, n: o.n });
    setzen(noppe, M('#ffffff', { roughness: 0.35 }), noppen, farbe);
  } else if (th.wand === 'handtuch') {
    // Eingerollte Handtücher, quer zur Fahrtrichtung
    const geo = new THREE.CylinderGeometry(0.55, 0.55, 1.9, 16); geo.rotateZ(Math.PI / 2); geo.rotateY(Math.PI / 2); geo.translate(0, 0.55, 0);
    const spirale = new THREE.TorusGeometry(0.32, 0.07, 6, 16); spirale.rotateY(Math.PI / 2); spirale.translate(0, 0.55, 0);
    const orte = sammeln(1.95, (l, x, y, z, w, n) => l.push({ x, y, z, w, n }));
    const tex = T.stoffTupfen('#ffffff', 'rgba(0,0,0,0.05)');
    setzen(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), orte, (o) => new THREE.Color(['#7fc4e8', '#ffffff', '#f2a7b8', '#9fd8c3'][o.n % 4]));
    const enden = []; for (const o of orte) for (const d of [-0.96, 0.96]) enden.push({ ...o, x: o.x + Math.sin(o.w) * d, z: o.z + Math.cos(o.w) * d });
    setzen(spirale, M('#ffffff', { roughness: 1 }), enden, () => new THREE.Color('#d8e8ee'));
  } else if (th.wand === 'joghurt') {
    // Joghurtbecher mit Aludeckel
    const geo = new THREE.CylinderGeometry(0.55, 0.42, 1.1, 16); geo.translate(0, 0.55, 0);
    const deckel = new THREE.CylinderGeometry(0.6, 0.6, 0.04, 16); deckel.translate(0, 1.12, 0);
    const orte = sammeln(1.22, (l, x, y, z, w, n) => l.push({ x, y, z, w, n }));
    setzen(geo, M('#ffffff', { roughness: 0.45 }), orte, (o) => new THREE.Color(['#ffffff', '#f6c7d4', '#ffe98a', '#cfe8b8'][o.n % 4]));
    setzen(deckel, chrom(), orte);
  } else {
    setzen(new THREE.BoxGeometry(0.3, 1, 2), weiss, sammeln(2, (l, x, y, z, w) => l.push({ x, y: y + 0.5, z, w })));
  }
}

// ---------- Tunnel: Bögen aus Gegenständen, mit Lücken, damit man von oben hineinsieht ----------
export function baueTunnel(st, qualitaet) {
  const bereiche = st.def.tunnel || [];
  if (!bereiche.length) return;
  const { P, R, F, N, gruppe: g } = st, W = st.breite, schatten = qualitaet > 0;
  const art = st.thema.tunnel;
  const r0 = W / 2 + 1.4;
  const teile = [];
  if (art === 'tonrohr' || art === 'rolle' || art === 'klorolle') {
    // Halbe Röhre: Ton, Küchenrolle (weiß mit Muster) oder Klopapierrolle (Pappe)
    const farbe = { tonrohr: '#b8643a', rolle: '#f4f1ea', klorolle: '#c9a274' }[art];
    const dick = art === 'tonrohr' ? 0.45 : 0.25;
    const geo = new THREE.CylinderGeometry(r0 + dick, r0 + dick, 1.6, 30, 1, true, -Math.PI / 2, Math.PI); geo.rotateX(Math.PI / 2); geo.rotateY(Math.PI / 2);
    const innen = new THREE.CylinderGeometry(r0, r0, 1.6, 30, 1, true, -Math.PI / 2, Math.PI); innen.rotateX(Math.PI / 2); innen.rotateY(Math.PI / 2);
    const ring = new THREE.TorusGeometry(r0 + dick / 2, dick / 2 + 0.02, 6, 30, Math.PI); ring.rotateY(Math.PI / 2);
    teile.push({ geo, mat: M(farbe, { roughness: 0.9, side: THREE.DoubleSide }) }, { geo: innen, mat: M(art === 'tonrohr' ? '#7a3c20' : '#d8d2c4', { side: THREE.BackSide, roughness: 1 }) });
    const a = ring.clone(); a.translate(0.8, 0, 0); const b = ring.clone(); b.translate(-0.8, 0, 0);
    teile.push({ geo: a, mat: M(farbe, { roughness: 0.9 }) }, { geo: b, mat: M(farbe, { roughness: 0.9 }) });
    if (art === 'rolle') { const s = new THREE.TorusGeometry(r0 + dick + 0.01, 0.05, 4, 30, Math.PI); s.rotateY(Math.PI / 2); teile.push({ geo: s, mat: M('#6aa8d8') }); }
  } else if (art === 'buch') {
    // Aufgeklapptes Buch, Rücken nach oben, als Dach
    const h = r0 + 0.6, breit = Math.hypot(h, r0 + 0.4);
    const w = Math.atan2(r0 + 0.4, h);
    for (const s of [-1, 1]) {
      const deckel = new THREE.BoxGeometry(0.18, breit, 2.6); deckel.translate(0, -breit / 2, 0); deckel.rotateZ(s * w); deckel.translate(0, h + 0.4, 0);
      const seiten = new THREE.BoxGeometry(0.5, breit - 0.2, 2.4); seiten.translate(-s * 0.3, -breit / 2, 0); seiten.rotateZ(s * w); seiten.translate(0, h + 0.4, 0);
      teile.push({ geo: deckel, mat: M('#8a2a2a', { roughness: 0.6 }) }, { geo: seiten, mat: M('#f4ecd8', { roughness: 0.9 }) });
    }
  } else if (art === 'bogen') {
    // Brückenbogen aus Bauklötzen: zwei Säulen, ein Bogenstein oben
    const saeule = (s) => { const b = new THREE.BoxGeometry(1.4, r0 + 0.4, 1.4); b.translate(s * (r0 + 0.2), (r0 + 0.4) / 2, 0); return b; };
    const oben = new THREE.BoxGeometry(2 * r0 + 1.8, 1.4, 1.6); oben.translate(0, r0 + 1.1, 0);
    teile.push({ geo: saeule(-1), mat: M('#e8453c', { roughness: 0.4 }) }, { geo: saeule(1), mat: M('#3a8ce0', { roughness: 0.4 }) }, { geo: oben, mat: M('#ffd23f', { roughness: 0.4 }) });
  }
  if (!teile.length) return;
  // Buch und Bogen sind quer (x) gebaut, die Rippen stehen aber mit z quer zur Fahrbahn
  if (art === 'buch' || art === 'bogen') for (const t of teile) t.geo.rotateY(Math.PI / 2);
  const orte = [];
  for (const [a, b] of bereiche) {
    const ia = Math.round(a * N), ib = Math.round(b * N) + (b < a ? N : 0);
    const abstand = art === 'buch' ? 3.4 : art === 'bogen' ? 4.2 : 2.6;
    let rest = 0;
    for (let k = ia; k < ib; k++) {
      const i = k % N, j = (k + 1) % N, d = Math.hypot(P[j].x - P[i].x, P[j].z - P[i].z);
      rest += d;
      if (rest >= abstand || k === ia) { rest = 0; orte.push({ i, x: P[i].x, y: P[i].y, z: P[i].z, w: Math.atan2(R[i].x, R[i].z) }); }
    }
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), eins = new THREE.Vector3(1, 1, 1);
  for (const t of teile) {
    const im = new THREE.InstancedMesh(t.geo, t.mat, orte.length);
    orte.forEach((o, k) => { e.set(0, o.w, 0); q.setFromEuler(e); v.set(o.x, o.y, o.z); m4.compose(v, q, eins); im.setMatrixAt(k, m4); });
    im.castShadow = schatten; im.receiveShadow = true; g.add(im);
  }
}

// ---------- Einzelne Gegenstände (Gruppen, Ursprung am Boden) ----------
// Jede Funktion liefert [gruppe, radius]. zz ist eine Zufallsquelle.
export const DINGE = {
  giesskanne(zz) {
    const farbe = M(farbig(['#2f8f4a', '#2a6fc9', '#d84a2a'], zz), { roughness: 0.35, metalness: 0.3 });
    const g = G(zyl(1.3, 1.5, 2.8, farbe, 0, 1.4, 0), zyl(1.32, 1.32, 0.15, M('#222'), 0, 2.8, 0));
    const rohr = new THREE.CylinderGeometry(0.18, 0.26, 3.6, 10); rohr.rotateZ(-0.9); rohr.translate(2.4, 2.2, 0); g.add(stueck(rohr, farbe));
    g.add(zyl(0.45, 0.3, 0.35, farbe, 3.9, 3.35, 0)); g.children.at(-1).rotation.z = -0.9;
    const griff = new THREE.TorusGeometry(1.0, 0.16, 8, 20, Math.PI); griff.translate(0, 2.8, 0); g.add(stueck(griff, farbe, -0.4, 0, 0));
    return [g, 4];
  },
  gartenzwerg(zz) {
    const g = G(zyl(0.8, 0.95, 1.6, M('#3a5fb0'), 0, 0.8, 0), kugel(0.7, M('#f2c9a0'), 0, 2.0, 0), kugel(0.6, M('#f4f4f4'), 0, 1.6, 0.3));
    const muetze = new THREE.ConeGeometry(0.72, 1.8, 16); g.add(stueck(muetze, M('#d8282a'), 0, 3.1, 0));
    g.add(box(0.7, 0.4, 1.0, M('#4a2a14'), -0.35, 0.2, 0.3), box(0.7, 0.4, 1.0, M('#4a2a14'), 0.35, 0.2, 0.3));
    g.scale.setScalar(0.9 + zz() * 0.3); return [g, 1.4];
  },
  blumentopf(zz) {
    const g = G(zyl(1.2, 0.9, 1.8, M('#b8643a', { roughness: 0.9 }), 0, 0.9, 0), zyl(1.35, 1.35, 0.35, M('#b8643a', { roughness: 0.9 }), 0, 1.8, 0));
    const stiel = M('#3f8a2a');
    for (let k = 0; k < 3; k++) { const w = k * 2.1 + zz(); const h = 2.2 + zz() * 1.5; g.add(zyl(0.06, 0.06, h, stiel, Math.cos(w) * 0.4, 1.8 + h / 2, Math.sin(w) * 0.4, 6)); g.add(kugel(0.45, M(farbig(['#e8453c', '#ffd23f', '#f080c0', '#ffffff'], zz)), Math.cos(w) * 0.4, 1.8 + h, Math.sin(w) * 0.4)); }
    return [g, 1.6];
  },
  schlauch() {
    const t = new THREE.TorusGeometry(2.2, 0.32, 10, 40); t.rotateX(Math.PI / 2);
    const g = G(); const mat = M('#2fa84a', { roughness: 0.45 });
    for (let k = 0; k < 4; k++) { const r = stueck(t.clone(), mat, 0, 0.32 + k * 0.62, 0); r.scale.setScalar(1 - k * 0.04); g.add(r); }
    return [g, 2.8];
  },
  kohl(zz) {
    const g = G(kugel(1.3, M('#7fbf5a', { roughness: 0.8 }), 0, 1.2, 0));
    for (let k = 0; k < 6; k++) { const w = k * 1.05; const b = stueck(new THREE.SphereGeometry(1.0, 10, 6, 0, Math.PI), M('#5a9f3a', { side: THREE.DoubleSide, roughness: 0.9 }), Math.cos(w) * 0.9, 0.9, Math.sin(w) * 0.9, -0.6, -w, 0); g.add(b); }
    g.scale.setScalar(0.85 + zz() * 0.3); return [g, 1.9];
  },
  zaun() { // Holzlatten am hinteren Rand
    const g = G(), holz = M('#e8dcc0', { roughness: 0.9 });
    for (let k = 0; k < 40; k++) { g.add(box(1.1, 6, 0.25, holz, k * 1.5, 3, 0)); const sp = new THREE.ConeGeometry(0.78, 0.6, 4); g.add(stueck(sp, holz, k * 1.5, 6.3, 0, 0, Math.PI / 4)); }
    g.add(box(60, 0.4, 0.2, holz, 29, 1.6, -0.25), box(60, 0.4, 0.2, holz, 29, 4.6, -0.25));
    return [g, 0];
  },
  schlauchrolle() { // Schlauchwagen: Trommel zwischen zwei Rädern
    const g = G(), gruen = M('#2fa84a', { roughness: 0.45 }), gestell = M('#3a3f48', { metalness: 0.5, roughness: 0.4 });
    const trommel = new THREE.CylinderGeometry(2.2, 2.2, 3.6, 28); trommel.rotateX(Math.PI / 2); g.add(stueck(trommel, gruen, 0, 3.1, 0));
    for (const s of [-1, 1]) { const rad = new THREE.TorusGeometry(2.8, 0.25, 8, 28); g.add(stueck(rad, gestell, 0, 3.1, s * 2.0)); g.add(box(0.4, 3.1, 0.4, gestell, 0, 1.55, s * 2.0)); }
    return [g, 3];
  },
  // Wohnzimmer
  sofa() {
    const g = G(), stoff = new THREE.MeshStandardMaterial({ map: T.sockel('sofa'), roughness: 0.95 });
    g.add(stueck(rundBox(22, 4.2, 9, 1), stoff, 0, 0.8, 0), stueck(rundBox(22, 9, 2.6, 1), stoff, 0, 0.8, -3.6));
    for (const s of [-1, 1]) g.add(stueck(rundBox(2.4, 6.4, 9, 1), stoff, s * 10.6, 0.8, 0));
    for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(zyl(0.4, 0.3, 0.8, M('#4a2e1a'), s * 10, 0.4, t * 3.6, 8));
    for (const x of [-5.4, 5.4]) g.add(stueck(rundBox(10, 1.6, 6, 0.7), stoff, x, 5.0, 0.6));
    g.add(stueck(rundBox(4, 3.6, 1.2, 0.5), M('#e8b84a', { roughness: 1 }), -6, 6.4, -1.8, -0.25, 0.2, 0));
    return [g, 12];
  },
  pflanze(zz) {
    const g = G(zyl(1.6, 1.2, 3, M('#f2efe8', { roughness: 0.5 }), 0, 1.5, 0));
    for (let k = 0; k < 9; k++) { const w = k * 0.7 + zz(); const b = new THREE.SphereGeometry(1.6, 8, 6, 0, Math.PI * 0.5, 0, Math.PI); b.scale(0.35, 1, 1.4); g.add(stueck(b, M('#2f7a3a', { side: THREE.DoubleSide, roughness: 0.6 }), Math.cos(w) * 1.2, 4.2 + zz() * 2, Math.sin(w) * 1.2, 0.3, w, 0.5)); }
    return [g, 2.4];
  },
  zeitschrift(zz) {
    const g = G(), n = 2 + Math.floor(zz() * 4);
    for (let k = 0; k < n; k++) { const m = box(4.2, 0.22, 5.6, M(farbig(['#e8453c', '#ffffff', '#3a8ce0', '#ffd23f', '#222'], zz), { roughness: 0.4 }), (zz() - 0.5) * 0.6, 0.11 + k * 0.22, (zz() - 0.5) * 0.6); m.rotation.y = (zz() - 0.5) * 0.6; g.add(m); }
    return [g, 3.6];
  },
  buchstapel(zz) {
    const g = G(); let y = 0;
    for (let k = 0; k < 3 + Math.floor(zz() * 3); k++) { const h = 0.5 + zz() * 0.4; const m = box(3.6 + zz(), h, 5 + zz(), M(new THREE.Color().setHSL(zz(), 0.4, 0.35)), 0, y + h / 2, 0); m.rotation.y = (zz() - 0.5) * 0.5; g.add(m); y += h; }
    return [g, 3.4];
  },
  tasse(zz) {
    const farbe = M(farbig(['#ffffff', '#e8453c', '#3a8ce0', '#ffd23f'], zz), { roughness: 0.25 });
    const g = G(zyl(1.1, 0.95, 2.2, farbe, 0, 1.1, 0), zyl(0.98, 0.98, 0.05, M('#4a2a16', { roughness: 0.1 }), 0, 1.98, 0));
    const henkel = new THREE.TorusGeometry(0.55, 0.15, 8, 14); g.add(stueck(henkel, farbe, 1.2, 1.2, 0));
    return [g, 1.6];
  },
  kissen(zz) {
    const g = G(stueck(rundBox(4.2, 1.6, 4.2, 0.8), M(farbig(['#e8b84a', '#c84a4a', '#5a8ac8', '#8ac85a'], zz), { roughness: 1 })));
    g.rotation.y = zz() * 3; return [g, 3];
  },
  fernbedienung() {
    const g = G(stueck(rundBox(1.8, 0.6, 6, 0.3), M('#25262b', { roughness: 0.4 })));
    for (let k = 0; k < 8; k++) g.add(zyl(0.18, 0.18, 0.12, M(k === 0 ? '#e8453c' : '#8a8d96'), (k % 2 - 0.5) * 0.7, 0.68, -1.8 + Math.floor(k / 2) * 0.8, 10));
    return [g, 3.2];
  },
  wollknaeuel(zz) {
    const farbe = farbig(['#e85a8a', '#5ab8e8', '#f0c040'], zz);
    const g = G(kugel(1.4, M(farbe, { roughness: 1 }), 0, 1.4, 0));
    for (let k = 0; k < 5; k++) { const t = new THREE.TorusGeometry(1.42, 0.06, 4, 24); g.add(stueck(t, M(farbe.clone().multiplyScalar(0.8)), 0, 1.4, 0, zz() * 3, zz() * 3, 0)); }
    return [g, 1.6];
  },
  couchtisch() {
    const g = G(), holz = M('#8a5a32', { roughness: 0.5 });
    g.add(box(18, 0.7, 10, holz, 0, 4.4, 0));
    for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(box(0.8, 4.1, 0.8, holz, s * 8, 2.05, t * 4));
    g.add(box(16, 0.4, 8.4, holz, 0, 1.0, 0));
    const [t] = DINGE.tasse(() => 0.3); t.position.set(-4, 4.75, 1); g.add(t);
    const [z] = DINGE.zeitschrift(() => 0.5); z.position.set(3, 4.75, -1); g.add(z);
    const [f] = DINGE.fernbedienung(); f.position.set(5.5, 4.75, 2.5); f.rotation.y = 0.6; g.add(f);
    return [g, 10, 5.5];
  },
  fernseher() {
    const g = G(), schwarz = M('#16171b', { roughness: 0.3 });
    g.add(box(22, 3.2, 6, M('#3a2a1e', { roughness: 0.6 }), 0, 1.6, 0));
    g.add(box(2, 1.2, 2, schwarz, 0, 3.8, 0), box(24, 13.5, 0.8, schwarz, 0, 11.4, 0));
    const bild = new THREE.Mesh(new THREE.PlaneGeometry(23, 12.6), new THREE.MeshBasicMaterial({ color: '#8fd0ff' }));
    bild.position.set(0, 11.4, 0.42); g.add(bild);
    g.userData.bild = bild;
    return [g, 12, 4];
  },
  sessel() { // wird an der Brücke der Acht aufgestellt: Polster ist die Brücke
    const g = G(), stoff = new THREE.MeshStandardMaterial({ map: T.sockel('sofa'), roughness: 0.95, color: '#c88a5a' });
    return [g, 0, stoff];
  },
  // Küche
  apfel(zz) {
    const g = G(kugel(1.3, M(farbig(['#d8282a', '#8ac83a', '#f0b030'], zz), { roughness: 0.35 }), 0, 1.25, 0), zyl(0.08, 0.08, 0.7, M('#5a3a1a'), 0, 2.7, 0, 6));
    g.children[0].scale.y = 0.9; return [g, 1.5];
  },
  zucker(zz) { const g = G(box(1.1, 1.1, 1.1, M('#fbfbf6', { roughness: 1 }), 0, 0.55, 0)); g.rotation.y = zz() * 3; return [g, 0.9]; },
  topf() {
    const g = G(zyl(3.4, 3.2, 3.6, chrom(), 0, 1.8, 0), zyl(3.5, 3.5, 0.3, M('#2a2a2e', { roughness: 0.3 }), 0, 3.7, 0), zyl(0.5, 0.5, 0.5, M('#111'), 0, 4.0, 0));
    for (const s of [-1, 1]) g.add(box(1.4, 0.4, 0.6, M('#111'), s * 4, 3.0, 0));
    return [g, 4];
  },
  kochloeffel() {
    const holz = M('#d8a868', { roughness: 0.7 });
    const g = G(box(0.5, 0.3, 9, holz, 0, 0.15, 0)); const kopf = kugel(1.0, holz, 0, 0.3, 5); kopf.scale.set(1, 0.3, 1.4); g.add(kopf);
    return [g, 5];
  },
  kuehlschrank() {
    const g = G(), weiss = M('#f2f4f6', { roughness: 0.3 });
    g.add(box(10, 28, 9, weiss, 0, 14, 0), box(9.8, 0.2, 0.1, M('#c8ccd2'), 0, 18, 4.55), box(0.5, 5, 0.6, chrom(), 4, 21, 4.8), box(0.5, 4, 0.6, chrom(), 4, 13, 4.8));
    for (let k = 0; k < 5; k++) g.add(box(1.5, 1.5, 0.15, M(BUNT[k]), -2.5 + k * 1.3, 22 + (k % 2), 4.56));
    return [g, 7];
  },
  kuecheninsel() {
    const g = G(), front = new THREE.MeshStandardMaterial({ map: T.sockel('schrank'), roughness: 0.6 });
    g.add(box(30, 8, 12, front, 0, 4, 0), box(31, 0.8, 13, M('#3a3a40', { roughness: 0.25 }), 0, 8.4, 0));
    const [t] = DINGE.topf(); t.position.set(-8, 8.8, 0); g.add(t);
    const brett = box(7, 0.5, 4.5, M('#c89a5a', { roughness: 0.6 }), 6, 9.05, 1); g.add(brett);
    for (let k = 0; k < 3; k++) { const [a] = DINGE.apfel(() => k / 3); a.position.set(10 + k * 1.2, 8.8, -3 + k); a.scale.setScalar(0.6); g.add(a); }
    return [g, 17, 7];
  },
  spuele() {
    const g = G(), stahl = chrom();
    g.add(box(18, 0.5, 9, stahl, 0, 0.25, 0), box(18, 2.4, 0.4, stahl, 0, 1.2, -4.3), box(0.4, 2.4, 9, stahl, -8.8, 1.2, 0), box(0.4, 2.4, 9, stahl, 8.8, 1.2, 0));
    const hahn = new THREE.TorusGeometry(2, 0.3, 8, 16, Math.PI); g.add(stueck(hahn, stahl, 0, 2.5, -3.8, 0, Math.PI / 2, 0));
    g.add(zyl(0.4, 0.4, 2.5, stahl, 0, 1.25, -5.8, 10));
    const wasser = new THREE.Mesh(new THREE.PlaneGeometry(17, 8), glas('#9fd4ef', { opacity: 0.6 })); wasser.rotation.x = -Math.PI / 2; wasser.position.y = 1.2; g.add(wasser);
    return [g, 10, 5];
  },
  toaster() {
    const g = G(), rot = M('#d8382c', { roughness: 0.25, metalness: 0.2 });
    g.add(stueck(rundBox(6, 6, 3.6, 0.8), rot), box(4.6, 0.2, 0.8, M('#111'), 0, 6.05, -0.7), box(4.6, 0.2, 0.8, M('#111'), 0, 6.05, 0.7));
    g.add(box(0.6, 1.5, 0.6, M('#222'), 3.2, 4, 0));
    return [g, 3.5];
  },
  glas(zz) { // Gewürzglas mit Deckel
    const inhalt = farbig(['#c84a1a', '#e8b030', '#3a7a2a', '#7a4a2a', '#d8d0b0'], zz);
    const g = G(zyl(1.25, 1.25, 3.4, glas(), 0, 1.7, 0), zyl(1.1, 1.1, 2.4, M(inhalt, { roughness: 1 }), 0, 1.25, 0), zyl(1.3, 1.3, 0.7, M('#2a2a2e', { roughness: 0.3 }), 0, 3.75, 0));
    g.add(box(1.8, 1.2, 0.05, M('#f4ecd8'), 0, 2.0, 1.27));
    return [g, 1.6];
  },
  erbse(zz) { return [G(kugel(0.35, M('#6abf3a', { roughness: 0.6 }), 0, 0.35, 0)), 0.4]; },
  // Kühlschrank-Strecke
  ei() { const e = kugel(1.0, M('#f4e6cc', { roughness: 0.6 }), 0, 1.3, 0); e.scale.set(1, 1.3, 1); return [G(e), 1.2]; },
  gurke(zz) { const g = new THREE.CapsuleGeometry(0.8, 5, 6, 12); g.rotateZ(Math.PI / 2); const m = stueck(g, M('#3a7a2a', { roughness: 0.5 }), 0, 0.8, 0); return [G(m), 3.4]; },
  milch() {
    const g = G(box(3, 7, 3, M('#ffffff', { roughness: 0.6 }), 0, 3.5, 0), box(3.02, 2.2, 3.02, M('#3a8ce0'), 0, 4.2, 0));
    const dach = new THREE.ConeGeometry(2.15, 1.4, 4); g.add(stueck(dach, M('#ffffff'), 0, 7.7, 0, 0, Math.PI / 4));
    return [g, 2.2];
  },
  // Spielzimmer
  wuerfel(zz) {
    const g = G(stueck(rundBox(3, 3, 3, 0.4), M('#ffffff', { roughness: 0.3 })));
    for (const [x, z] of [[0, 0], [0.8, 0.8], [-0.8, -0.8]]) g.add(zyl(0.28, 0.28, 0.06, M('#222'), x, 3.02, z, 10));
    g.rotation.y = zz() * 3; return [g, 2.2];
  },
  teddy(zz) {
    const fell = M(farbig(['#b8844a', '#d8b47a', '#8a5a3a'], zz), { roughness: 1 });
    const g = G(kugel(2.2, fell, 0, 2.2, 0), kugel(1.6, fell, 0, 5.0, 0.2), kugel(0.6, fell, -1.1, 6.2, 0), kugel(0.6, fell, 1.1, 6.2, 0), kugel(0.6, M('#e8d0a8'), 0, 4.8, 1.5));
    for (const s of [-1, 1]) { g.add(kugel(0.8, fell, s * 1.6, 0.8, 1.2), kugel(0.75, fell, s * 2.2, 3.4, 0.6)); g.add(kugel(0.18, M('#111', { roughness: 0.2 }), s * 0.55, 5.4, 1.4)); }
    g.add(kugel(0.22, M('#111'), 0, 4.95, 2.05));
    return [g, 2.8];
  },
  buntstift(zz) {
    const farbe = M(farbig(BUNT, zz), { roughness: 0.5 });
    const g = new THREE.CylinderGeometry(0.4, 0.4, 9, 6); g.rotateZ(Math.PI / 2);
    const spitze = new THREE.ConeGeometry(0.4, 1.4, 6); spitze.rotateZ(-Math.PI / 2); spitze.translate(5.2, 0, 0);
    const holz = new THREE.ConeGeometry(0.41, 1.0, 6); holz.rotateZ(-Math.PI / 2); holz.translate(4.9, 0, 0);
    const grp = G(stueck(g, farbe, 0, 0.4, 0), stueck(holz, M('#e8c890'), 0, 0.4, 0), stueck(spitze, farbe, 0, 0.4, 0));
    grp.rotation.y = zz() * 6; return [grp, 5];
  },
  ball(zz) {
    const g = G(kugel(2.6, M(farbig(BUNT, zz), { roughness: 0.4 }), 0, 2.6, 0));
    const streifen = new THREE.TorusGeometry(2.62, 0.25, 6, 30); g.add(stueck(streifen, M('#ffffff'), 0, 2.6, 0, zz(), 0, zz()));
    return [g, 2.8];
  },
  kreisel(zz) {
    const farbe = M(farbig(BUNT, zz), { roughness: 0.3 });
    const g = G(stueck(new THREE.ConeGeometry(1.6, 1.6, 20), farbe, 0, 1.0, 0, Math.PI), zyl(1.6, 1.6, 0.6, M('#ffffff'), 0, 2.1, 0), zyl(0.2, 0.2, 1.4, farbe, 0, 3.1, 0, 8));
    return [g, 1.8];
  },
  stadion() { // Tribüne aus Bauklötzen mit Teddys und Spielfiguren, gegenüber Fahnen
    const g = G();
    for (let k = 0; k < 4; k++) for (let x = -24; x <= 24; x += 4) g.add(box(3.9, 1.4 + k * 1.4, 3, M(BUNT[(k + x / 4 + 20) % 6], { roughness: 0.4 }), x, (1.4 + k * 1.4) / 2, -k * 3));
    for (let k = 0; k < 7; k++) { const [t] = DINGE.teddy(() => (k * 0.37) % 1); t.scale.setScalar(0.55); t.position.set(-21 + k * 7, 5.6, -9); g.add(t); }
    return [g, 25, 11];
  },
  baellebad() { // Becken aus Schaumstoff, voll mit bunten Bällen
    const g = G(), rand = M('#3a8ce0', { roughness: 0.9 });
    const ring = new THREE.TorusGeometry(10, 1.4, 10, 40); ring.rotateX(Math.PI / 2); g.add(stueck(ring, rand, 0, 1.4, 0));
    const zz = T.zufallsquelle(5), geo = new THREE.SphereGeometry(0.9, 10, 8);
    const im = new THREE.InstancedMesh(geo, M('#ffffff', { roughness: 0.35 }), 260), m4 = new THREE.Matrix4();
    for (let k = 0; k < 260; k++) { const r = Math.sqrt(zz()) * 9.4, w = zz() * 6.3; m4.makeTranslation(Math.cos(w) * r, 0.9 + zz() * 1.6, Math.sin(w) * r); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(BUNT[k % 6])); }
    im.castShadow = true; im.receiveShadow = true; g.add(im);
    return [g, 11.5, 11.5];
  },
  murmel(zz) {
    const farbe = farbig(['#4ab0ff', '#ff5a8a', '#5adf8a', '#ffc24a'], zz);
    return [G(kugel(0.6, glas(farbe, { opacity: 0.8 }), 0, 0.6, 0), kugel(0.3, M(farbe), 0, 0.6, 0)), 0.7];
  },
  // Bad
  klopapier() {
    const g = G(zyl(1.6, 1.6, 3.2, M('#fafafa', { roughness: 1 }), 0, 1.6, 0), zyl(0.6, 0.6, 3.22, M('#b8946a'), 0, 1.6, 0));
    return [g, 1.8];
  },
  ente(zz) {
    const gelb = M('#ffd21a', { roughness: 0.3 });
    const k = kugel(1.6, gelb, 0, 1.4, 0); k.scale.set(1.2, 0.85, 1);
    const g = G(k, kugel(1.0, gelb, 0.9, 3.0, 0));
    const schnabel = kugel(0.5, M('#ff7a1a', { roughness: 0.3 }), 1.8, 2.9, 0); schnabel.scale.set(1.2, 0.5, 0.8); g.add(schnabel);
    for (const s of [-1, 1]) g.add(kugel(0.14, M('#111'), 1.5, 3.3, s * 0.45));
    g.rotation.y = zz() * 6; return [g, 2];
  },
  seife(zz) { const g = G(stueck(rundBox(3.4, 1.4, 2.2, 0.6), M(farbig(['#f6c7d4', '#cfe8f8', '#fff3b0', '#d8f0c8'], zz), { roughness: 0.25 }))); g.rotation.y = zz() * 3; return [g, 2]; },
  shampoo(zz) {
    const farbe = M(farbig(['#3a8ce0', '#e8453c', '#3aaa8a', '#a05ad8', '#ff8a2a'], zz), { roughness: 0.25 });
    const g = G(stueck(rundBox(2.6, 6, 1.6, 0.6), farbe), zyl(0.5, 0.5, 0.8, M('#ffffff', { roughness: 0.3 }), 0, 6.3, 0, 12));
    g.add(box(1.8, 2.4, 0.05, M('#ffffff'), 0, 3.2, 0.82));
    return [g, 1.8];
  },
  zahnbecher() {
    const g = G(zyl(1.4, 1.2, 3.6, glas('#cfe8f0', { opacity: 0.6 }), 0, 1.8, 0));
    for (const [farbe, w] of [['#e8453c', 0.2], ['#3a8ce0', -0.25]]) { const b = box(0.35, 6, 0.35, M(farbe), Math.sin(w) * 0.5, 4, 0); b.rotation.z = w; g.add(b); }
    return [g, 1.6];
  },
  badematte() { const g = G(stueck(rundBox(20, 0.4, 12, 1.2), new THREE.MeshStandardMaterial({ map: T.stoffTupfen('#7fc4e8', '#ffffff'), roughness: 1 }))); return [g, 11]; },
  waschtisch() {
    const g = G(), front = new THREE.MeshStandardMaterial({ map: T.sockel('schrank'), roughness: 0.5 });
    g.add(box(20, 7, 10, front, 0, 3.5, 0), stueck(rundBox(21, 1.4, 11, 0.6), M('#ffffff', { roughness: 0.15 }), 0, 7, 0));
    const becken = zyl(3.6, 3.0, 1.0, M('#e8eef0', { roughness: 0.1 }), 0, 8.0, 1); g.add(becken);
    g.add(zyl(0.35, 0.35, 2.4, chrom(), 0, 9.2, -3.2, 10), box(0.6, 0.5, 2.4, chrom(), 0, 10.3, -2.2));
    const [zb] = DINGE.zahnbecher(); zb.position.set(6, 8.4, -1); g.add(zb);
    const [se] = DINGE.seife(() => 0.1); se.position.set(-6, 8.4, 0); g.add(se);
    return [g, 11.5, 6];
  },
  klo() {
    const g = G(), weiss = M('#fbfbfb', { roughness: 0.12 });
    g.add(zyl(2.6, 2.2, 5, weiss, 0, 2.5, 0.6), box(7, 7, 2.8, weiss, 0, 8.4, -3.2));
    const brille = new THREE.TorusGeometry(2.9, 0.55, 10, 30); brille.rotateX(Math.PI / 2); brille.scale(1, 1, 1.25); g.add(stueck(brille, weiss, 0, 5.2, 0.9));
    g.add(stueck(new THREE.CircleGeometry(2.6, 24), glas('#9fd4ef'), 0, 4.9, 0.9, -Math.PI / 2), box(1.6, 0.4, 0.8, chrom(), 0, 12.1, -3.2));
    const [kp] = DINGE.klopapier(); kp.position.set(6, 0, -2); g.add(kp);
    return [g, 6, 6];
  },
  wanne() {
    const g = G(), weiss = M('#fbfbfb', { roughness: 0.12 });
    const s = new THREE.Shape(); s.absellipse(0, 0, 18, 9, 0, Math.PI * 2);
    const loch = new THREE.Path(); loch.absellipse(0, 0, 16.4, 7.4, 0, Math.PI * 2); s.holes.push(loch);
    const rand = new THREE.ExtrudeGeometry(s, { depth: 7, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, curveSegments: 40 }); rand.rotateX(-Math.PI / 2);
    g.add(stueck(rand, weiss));
    const wasser = new THREE.Mesh(new THREE.CircleGeometry(1, 40), glas('#8fd0f0', { opacity: 0.7 })); wasser.scale.set(16.6, 7.6, 1); wasser.rotation.x = -Math.PI / 2; wasser.position.y = 5.6; g.add(wasser);
    const zz = T.zufallsquelle(9);
    for (let k = 0; k < 26; k++) { const w = zz() * 6.3, r = zz() * 0.85; const b = kugel(1 + zz() * 1.4, M('#ffffff', { roughness: 0.9 }), Math.cos(w) * 15 * r, 5.8, Math.sin(w) * 6.5 * r); b.scale.y = 0.6; g.add(b); }
    const [e] = DINGE.ente(() => 0.2); e.position.set(-6, 5.4, 1); g.add(e);
    g.add(zyl(0.5, 0.5, 5, chrom(), 17.5, 9, 0, 10));
    return [g, 19, 9.5];
  },
  teich() {
    const g = G(), zz = T.zufallsquelle(11);
    const s = new THREE.Shape(); const n = 22, r = 14;
    for (let k = 0; k <= n; k++) { const w = (k / n) * Math.PI * 2, rr = r * (0.85 + Math.sin(k * 1.7) * 0.1); k ? s.lineTo(Math.cos(w) * rr * 1.6, Math.sin(w) * rr * 0.7) : s.moveTo(Math.cos(w) * rr * 1.6, Math.sin(w) * rr * 0.7); }
    const ufer = new THREE.Mesh(new THREE.ShapeGeometry(s, 4), M('#5a4a2e', { roughness: 1 })); ufer.rotation.x = -Math.PI / 2; ufer.scale.setScalar(1.08); ufer.position.y = -0.01; g.add(ufer);
    const wTex = T.relief(T.hoehenRauschen(128, 128, T.zufallsquelle(7), 600, 6, 40), 3); wTex.repeat.set(3, 3);
    const w = new THREE.Mesh(new THREE.ShapeGeometry(s, 4), new THREE.MeshStandardMaterial({ color: '#2a6f8a', roughness: 0.04, metalness: 0.2, normalMap: wTex, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.6, transparent: true, opacity: 0.88 }));
    w.material.userData.spiegelt = true; w.rotation.x = -Math.PI / 2; w.position.y = 0.04; g.add(w);
    g.userData.welle = wTex;
    for (let k = 0; k < 9; k++) { const [b] = DINGE.seerose(zz); const a = zz() * 6.3, rr = zz() * 0.8; b.position.set(Math.cos(a) * 20 * rr, 0.08, Math.sin(a) * 8 * rr); g.add(b); }
    for (let k = 0; k < 30; k++) { const a = k / 30 * 6.3; const st = stueck(new THREE.DodecahedronGeometry(0.8 + zz() * 0.6, 0), M(new THREE.Color().setHSL(0.08, 0.08, 0.45 + zz() * 0.2), { flatShading: true }), Math.cos(a) * 23, 0.3, Math.sin(a) * 10.3); st.scale.y = 0.5; g.add(st); }
    return [g, 23, 11];
  },
  seerose(zz) {
    const blatt = new THREE.CircleGeometry(1.6 + zz() * 0.8, 20, 0.3, Math.PI * 2 - 0.3); blatt.rotateX(-Math.PI / 2);
    const g = G(stueck(blatt, M('#3f8f3a', { roughness: 0.6, side: THREE.DoubleSide })));
    if (zz() < 0.4) { const b = kugel(0.6, M('#f6b8d0', { roughness: 0.6 }), 0.3, 0.3, 0.2); b.scale.y = 0.6; g.add(b); }
    g.rotation.y = zz() * 6; return [g, 2];
  },
  spirale() { // Kräuterspirale: Steinmauer im Kreis, oben Kräuter
    const g = G(), zz = T.zufallsquelle(3);
    for (let k = 0; k < 70; k++) { const t = k / 70, w = t * Math.PI * 3.5, r = 9 - t * 6, h = 0.8 + t * 4.5; const st = stueck(new THREE.DodecahedronGeometry(1.1, 0), M(new THREE.Color().setHSL(0.09, 0.12, 0.5 + zz() * 0.2), { flatShading: true }), Math.cos(w) * r, h / 2, Math.sin(w) * r); st.scale.set(1, h / 2.2, 1); g.add(st); }
    for (let k = 0; k < 16; k++) { const w = zz() * 6.3, r = zz() * 6; const b = stueck(new THREE.ConeGeometry(0.8, 2.4, 6), M(new THREE.Color().setHSL(0.27 + zz() * 0.1, 0.45, 0.3), { flatShading: true }), Math.cos(w) * r, 2 + (6 - r) * 0.7, Math.sin(w) * r); g.add(b); }
    return [g, 10, 10];
  },
};

// Viele kleine Dinge als Instanzen: Grashalme, Kiesel, Krümel, Bauklötze, Murmeln
export const STREU = {
  grashalm: { r: 0.4, nah: 0.2, teile: () => { const g = new THREE.ConeGeometry(0.18, 2.6, 3); g.translate(0, 1.3, 0); return [{ geo: g, mat: M('#ffffff', { roughness: 0.9 }), farbig: true }]; }, farbe: (zz) => new THREE.Color().setHSL(0.24 + zz() * 0.08, 0.5, 0.25 + zz() * 0.15), kippen: 0.25 },
  gaensebluemchen: { r: 0.6, teile: () => { const s = new THREE.CylinderGeometry(0.05, 0.05, 1.6, 4); s.translate(0, 0.8, 0); const b = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 10); b.translate(0, 1.6, 0); const m = new THREE.CylinderGeometry(0.2, 0.2, 0.14, 8); m.translate(0, 1.64, 0); return [{ geo: s, mat: M('#4a8a2a') }, { geo: b, mat: M('#fbfbfb') }, { geo: m, mat: M('#ffcc22') }]; } },
  kiesel: { r: 0.8, teile: () => [{ geo: new THREE.DodecahedronGeometry(0.6, 0), mat: M('#ffffff', { flatShading: true }), farbig: true }], farbe: (zz) => new THREE.Color().setHSL(0.08, 0.06, 0.5 + zz() * 0.25), flach: 0.5 },
  kruemel: { r: 0.3, nah: 0.5, teile: () => [{ geo: new THREE.DodecahedronGeometry(0.3, 0), mat: M('#ffffff', { flatShading: true, roughness: 1 }), farbig: true }], farbe: (zz) => new THREE.Color().setHSL(0.09, 0.5, 0.45 + zz() * 0.25), flach: 0.6 },
  bauklotz: { r: 1.6, teile: () => { const g = new THREE.BoxGeometry(2, 2, 2); g.translate(0, 1, 0); return [{ geo: g, mat: M('#ffffff', { roughness: 0.45 }), farbig: true }]; }, farbe: (zz) => new THREE.Color(BUNT[Math.floor(zz() * 6)]), formen: true },
  spielball: { r: 1.0, nah: 0.3, teile: () => [{ geo: new THREE.SphereGeometry(0.95, 12, 8).translate(0, 0.95, 0), mat: M('#ffffff', { roughness: 0.35 }), farbig: true }], farbe: (zz) => new THREE.Color(BUNT[Math.floor(zz() * 6)]) },
  pfuetze: { r: 3, nah: 0.5, teile: () => { const g = new THREE.CircleGeometry(2.6, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0.03, 0); const m = new THREE.MeshStandardMaterial({ color: '#cfe8f0', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.5 }); m.userData.spiegelt = true; return [{ geo: g, mat: m, schatten: false }]; }, flach: 1 },
};

// ---------- Wand eines Zimmers (hinten und an den Seiten, vorn bleibt der Blick frei) ----------
export function baueZimmer(st, ctx) {
  const th = st.thema;
  if (!th.innen) return;
  const { minX, maxX, minZ, maxZ } = st.grenzen, g = st.gruppe;
  const abstand = 46, hoehe = 34 + Math.max(0, -(st.unten || 0));
  const tex = T.tapete(th.innen[0], th.innen[1]);
  const wand = (laenge, x, z, ry) => {
    const t = tex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(laenge / 16, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(laenge, hoehe), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
    m.position.set(x, hoehe / 2 - 0.05 + (st.unten || 0), z); m.rotation.y = ry; m.receiveShadow = true; g.add(m);
  };
  const b = maxX - minX + 2 * abstand, t = maxZ - minZ + 2 * abstand, mx = (minX + maxX) / 2, mz = (minZ + maxZ) / 2;
  wand(b, mx, maxZ + abstand, Math.PI);
  wand(t, minX - abstand, mz, Math.PI / 2);
  wand(t, maxX + abstand, mz, -Math.PI / 2);
  ctx.belegt.push();
}

// ---------- Bälle, die über die Bahn rollen (Bällebad) ----------
// Bewegung hängt nur von der Zeit ab: Auf allen Geräten rollen sie gleich. st.hindernisse sagt dem Spiel, wo sie sind.
export function rollendeBaelle(st) {
  const { P, R, F, N } = st, W = st.breite, zz = T.zufallsquelle(21);
  const geo = new THREE.SphereGeometry(1.3, 18, 12);
  st.hindernisse = st.hindernisse || [];
  for (let k = 0; k < 7; k++) {
    const i = Math.floor(((k + 0.5) / 7) * N), farbe = BUNT[k % 6];
    const m = new THREE.Mesh(geo, M(farbe, { roughness: 0.35 })); m.castShadow = true; st.gruppe.add(m);
    const h = { x: 0, z: 0, y: 0, r: 1.3 }, phase = zz() * 10, tempo = 0.35 + zz() * 0.2, weite = W / 2 + 4;
    st.hindernisse.push(h);
    st.animiert.push((t) => {
      const q = Math.sin(t * tempo + phase) * weite;
      h.x = P[i].x + R[i].x * q; h.z = P[i].z + R[i].z * q; h.y = P[i].y + 1.3;
      m.position.set(h.x, h.y, h.z);
      m.rotation.set(0, 0, 0); m.rotateOnWorldAxis(new THREE.Vector3(F[i].x, 0, F[i].z), q / 1.3);
    });
  }
}
