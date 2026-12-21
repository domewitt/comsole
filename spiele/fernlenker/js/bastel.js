// Banden und Tunnelbögen aus Gegenständen des Zimmers: Blumentöpfe, Bücher, Dosen, Bausteine, Handtücher.
import * as THREE from 'three';
import * as T from './textur.js';

const M = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.7, ...o });
const chrom = () => { const m = M('#dfe3e8', { metalness: 0.9, roughness: 0.18 }); m.userData.spiegelt = true; return m; };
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
