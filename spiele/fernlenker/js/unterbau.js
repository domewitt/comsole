// Der Unterbau: Die Strecke liegt auf einem echten Gegenstand – Couchtisch, Arbeitsplatte, Wannenrand, Sofa, Trampolin ...
// Oben die Platte (mit Loch, wenn innen Wasser, Schaum, Bälle oder Glas sind), darunter Beine oder Korpus, der Zimmerboden liegt tief darunter.
import * as THREE from 'three';
import * as T from './textur.js';

const M = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6, ...o });

// Abgerundetes Rechteck als Pfad (für Shape und Loch). y der Form = -z der Welt
function rundRechteck(pfad, x0, z0, x1, z1, r) {
  r = Math.min(r, (x1 - x0) / 2 - 0.01, (z1 - z0) / 2 - 0.01);
  const a = x0, b = -z1, c = x1, d = -z0; // Formkoordinaten
  pfad.moveTo(a + r, b); pfad.lineTo(c - r, b); pfad.quadraticCurveTo(c, b, c, b + r); pfad.lineTo(c, d - r); pfad.quadraticCurveTo(c, d, c - r, d);
  pfad.lineTo(a + r, d); pfad.quadraticCurveTo(a, d, a, d - r); pfad.lineTo(a, b + r); pfad.quadraticCurveTo(a, b, a + r, b);
  return pfad;
}
// Platte: Form mit optionalem Loch, oben bei y = oben, dick nach unten
function platte(aussen, loch, dick, oben, bevel = 0) {
  const s = rundRechteck(new THREE.Shape(), ...aussen);
  if (loch) s.holes.push(rundRechteck(new THREE.Path(), ...loch));
  const geo = new THREE.ExtrudeGeometry(s, { depth: dick, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 });
  // Die Rundung (bevel) wächst über beide Flächen hinaus: so weit tiefer setzen, dass die Oberseite genau bei oben liegt
  geo.rotateX(-Math.PI / 2); geo.translate(0, oben - dick - bevel, 0);
  // UV oben: Weltkoordinaten / 24, damit die Maserung nicht verzerrt
  const pos = geo.attributes.position, uv = geo.attributes.uv, n = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, pos.getX(i) / 24, pos.getZ(i) / 24);
    else uv.setXY(i, (pos.getX(i) + pos.getZ(i)) / 24, pos.getY(i) / 24);
  }
  return geo;
}

// Größtes Rechteck um die Mitte, das noch frei von der Fahrbahn ist (das Innenfeld eines Ovals)
function innenfeld(st, rand) {
  const { P, N } = st, gz = st.grenzen;
  const abst = (x, z) => { let b = 1e9; for (let i = 0; i < N; i += 2) b = Math.min(b, (P[i].x - x) ** 2 + (P[i].z - z) ** 2); return Math.sqrt(b); };
  const cx = gz.mitteX, cz = gz.mitteZ;
  if (abst(cx, cz) < rand + 3) return null;
  const weit = (dx, dz) => { let t = 0; while (t < 200 && abst(cx + dx * (t + 0.5), cz + dz * (t + 0.5)) > rand) t += 0.5; return t; };
  const l = weit(-1, 0), r = weit(1, 0), u = weit(0, -1), o = weit(0, 1);
  // Höhe bei der schmaleren Breite prüfen: das Rechteck muss ganz frei sein
  let x0 = cx - l, x1 = cx + r, z0 = cz - u, z1 = cz + o;
  for (let k = 0; k < 30; k++) {
    let frei = true;
    for (let a = 0; a <= 1 && frei; a += 0.1) for (const [x, z] of [[x0 + (x1 - x0) * a, z0], [x0 + (x1 - x0) * a, z1], [x0, z0 + (z1 - z0) * a], [x1, z0 + (z1 - z0) * a]]) if (abst(x, z) < rand) { frei = false; break; }
    if (frei) break;
    x0 += (cx - x0) * 0.08; x1 -= (x1 - cx) * 0.08; z0 += (cz - z0) * 0.08; z1 -= (z1 - cz) * 0.08;
  }
  if (x1 - x0 < 8 || z1 - z0 < 8) return null;
  return [x0, z0, x1, z1, Math.min(x1 - x0, z1 - z0) / 2];
}

const ARTEN = {
  //            Rand ums Gelände, Plattendicke, Ecke, Körper
  tisch:     { rand: 11, dick: 1.4, ecke: 5 },
  schrank:   { rand: 11, dick: 1.6, ecke: 1.5 },
  wanne:     { rand: 11, dick: 1.8, ecke: 14 },
  polster:   { rand: 11, dick: 3, ecke: 7 },
  mauer:     { rand: 10, dick: 0, ecke: 3 },
  beet:      { rand: 10, dick: 0, ecke: 1 },
  matte:     { rand: 12, dick: 0.8, ecke: 6 },
  regal:     { rand: 11, dick: 0.5, ecke: 1 },
  trampolin: { rand: 11, dick: 0.3, ecke: 40 },
};

export function baueUnterbau(st, qualitaet) {
  const u = st.def.unterbau;
  st.unten = 0;
  st.aufPlatte = () => true; st.imLoch = () => false;
  if (!u) return;
  const A = ARTEN[u.art], g = st.gruppe, schatten = qualitaet > 0, gz = st.grenzen;
  const tiefe = u.tiefe; st.unten = -tiefe;
  const dick = A.dick || tiefe;
  const aussen = [gz.minX - A.rand, gz.minZ - A.rand, gz.maxX + A.rand, gz.maxZ + A.rand, A.ecke];
  const loch = u.loch ? innenfeld(st, st.breite / 2 + 3.2) : null;
  st.aufPlatte = (x, z) => x > aussen[0] + 0.5 && x < aussen[2] - 0.5 && z > aussen[1] + 0.5 && z < aussen[3] - 0.5;
  st.imLoch = (x, z) => !!loch && x > loch[0] - 0.5 && x < loch[2] + 0.5 && z > loch[1] - 0.5 && z < loch[3] + 0.5;

  const tex = T.platte(u.top);
  const glas = u.top === 'glas';
  const obenMat = glas ? new THREE.MeshPhysicalMaterial({ color: '#d8f0f4', roughness: 0.05, metalness: 0, transmission: 0.6, transparent: true, opacity: 0.45 })
    : new THREE.MeshStandardMaterial({ map: tex, roughness: u.top === 'keramik' || u.top === 'marmor' ? 0.18 : u.top === 'arbeitsplatte' ? 0.3 : 0.75, metalness: u.top === 'arbeitsplatte' ? 0.1 : 0 });
  const seitenMat = {
    tisch: obenMat, schrank: new THREE.MeshStandardMaterial({ map: T.sockel('schrank'), roughness: 0.6 }), wanne: obenMat, polster: obenMat,
    mauer: new THREE.MeshStandardMaterial({ map: T.sockel('stein'), roughness: 0.9 }), beet: new THREE.MeshStandardMaterial({ map: T.rampe('brett'), roughness: 0.8 }),
    matte: obenMat, regal: obenMat, trampolin: M('#2a6fd0'),
  }[u.art];
  const add = (geo, mat, ...pos) => { const m = new THREE.Mesh(geo, mat); if (pos.length) m.position.set(...pos); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return m; };

  // Platte (Mauer und Beet: die ganze Höhe)
  const pl = add(platte(aussen, loch, dick, -0.03, u.art === 'polster' ? 1.2 : 0), [obenMat, seitenMat]);
  pl.castShadow = false;
  const [x0, z0, x1, z1] = aussen, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const unterPlatte = -0.03 - dick;
  const rest = tiefe + unterPlatte; // Höhe vom Boden bis unter die Platte

  if (u.art === 'tisch' && rest > 0.2) {
    const bein = u.top === 'latten' || u.top === 'holz' || u.top === 'sperrholz' ? obenMat : M('#e8453c', { roughness: 0.4 });
    const beinGeo = new THREE.CylinderGeometry(1.1, 0.8, rest, 12); beinGeo.translate(0, -rest / 2, 0);
    for (const [x, z] of [[x0 + 4, z0 + 4], [x1 - 4, z0 + 4], [x0 + 4, z1 - 4], [x1 - 4, z1 - 4]]) add(beinGeo, bein, x, unterPlatte, z);
    // Zarge unter der Platte
    add(platte([x0 + 3, z0 + 3, x1 - 3, z1 - 3, 2], null, 1.2, unterPlatte, 0), bein);
  } else if (u.art === 'schrank' && rest > 0.2) {
    const korpus = platte([x0 + 1.2, z0 + 1.2, x1 - 1.2, z1 - 1.2, 0.5], null, rest - 1, unterPlatte, 0);
    // Türen: senkrechte Fugen alle 12 Einheiten über die Seiten-UVs
    const pos = korpus.attributes.position, uv = korpus.attributes.uv, n = korpus.attributes.normal;
    for (let i = 0; i < pos.count; i++) if (Math.abs(n.getY(i)) < 0.5) uv.setXY(i, (pos.getX(i) + pos.getZ(i)) / 12, (pos.getY(i) - unterPlatte) / (rest - 1));
    add(korpus, seitenMat);
    add(platte([x0 + 2, z0 + 2, x1 - 2, z1 - 2, 0.5], null, 1, -tiefe + 1, 0), M('#2a2a2e'));
  } else if (u.art === 'wanne' && rest > 0.2) {
    // Wannenkörper bis zum Boden, auf kleinen Löwenfüßen
    add(platte([x0 + 0.6, z0 + 0.6, x1 - 0.6, z1 - 0.6, A.ecke], null, rest - 1.5, unterPlatte, 1), M('#ffffff', { roughness: 0.15 }));
    const fuss = new THREE.SphereGeometry(1.2, 12, 8); const gold = M('#d8b04a', { metalness: 0.8, roughness: 0.3 });
    for (const [x, z] of [[x0 + 6, z0 + 6], [x1 - 6, z0 + 6], [x0 + 6, z1 - 6], [x1 - 6, z1 - 6]]) add(fuss, gold, x, -tiefe + 1, z);
  } else if (u.art === 'polster' && rest > 0.2) {
    add(platte([x0 + 1, z0 + 1, x1 - 1, z1 - 1, A.ecke], null, rest - 1.2, unterPlatte - 1.2, 0), new THREE.MeshStandardMaterial({ map: tex, color: '#9a9a9a', roughness: 0.85 }));
    const fuss = new THREE.CylinderGeometry(0.8, 0.6, 1.4, 10); fuss.translate(0, 0.7, 0);
    for (const [x, z] of [[x0 + 4, z0 + 4], [x1 - 4, z0 + 4], [x0 + 4, z1 - 4], [x1 - 4, z1 - 4]]) add(fuss, M('#3a2414'), x, -tiefe, z);
  } else if (u.art === 'regal') {
    const chrom = M('#d8dde2', { metalness: 0.9, roughness: 0.2 });
    for (const z of [z0 + 0.6, z1 - 0.6]) add(new THREE.BoxGeometry(x1 - x0, 0.8, 0.8), chrom, mx, unterPlatte - 0.2, z);
    const stab = new THREE.CylinderGeometry(0.35, 0.35, rest, 8); stab.translate(0, -rest / 2, 0);
    for (const [x, z] of [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]]) add(stab, chrom, x, unterPlatte, z);
  } else if (u.art === 'trampolin') {
    // Blauer Polsterrand, Federn unter dem Rand, schwarze Beine
    add(platte(aussen, [x0 + 3, z0 + 3, x1 - 3, z1 - 3, A.ecke - 3], 0.8, 0.5, 0.3), M('#2a6fd0', { roughness: 0.5 }));
    const bein = new THREE.CylinderGeometry(0.5, 0.5, rest, 8); bein.translate(0, -rest / 2, 0);
    for (let k = 0; k < 8; k++) { const w = (k / 8) * Math.PI * 2; add(bein, M('#2a2c31'), mx + Math.cos(w) * (x1 - x0) * 0.42, unterPlatte, mz + Math.sin(w) * (z1 - z0) * 0.42); }
  }

  // Füllung im Loch: Wasser, Schaum, Bälle, Becken oder Glas
  if (loch) {
    const [lx0, lz0, lx1, lz1] = loch, lmx = (lx0 + lx1) / 2, lmz = (lz0 + lz1) / 2;
    const flaeche = new THREE.ShapeGeometry(rundRechteck(new THREE.Shape(), ...loch), 16); flaeche.rotateX(-Math.PI / 2);
    const fuell = (mat, y) => { const m = add(flaeche.clone(), mat); m.position.y = y; m.castShadow = false; return m; };
    if (u.loch === 'wasser' || u.loch === 'becken') {
      if (u.loch === 'becken') { fuell(M('#ffffff', { roughness: 0.12 }), -3); add(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 16), M('#c8ccd2', { metalness: 0.9, roughness: 0.2 }), lmx, -2.95, lmz); }
      else fuell(M('#e8f2f6', { roughness: 0.2 }), -3);
      const w = fuell(new THREE.MeshStandardMaterial({ color: '#5ab8e0', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.6 }), -1.1);
      st.animiert.push((t) => { w.material.color.setHSL(0.55, 0.65, 0.6 + Math.sin(t * 1.3) * 0.03); });
    } else if (u.loch === 'schaum') {
      fuell(M('#bfe4f2', { roughness: 0.3 }), -1.4);
      const geo = new THREE.IcosahedronGeometry(1, 2), n = Math.min(400, Math.floor((lx1 - lx0) * (lz1 - lz0) / 5)), zz = T.zufallsquelle(5);
      const im = new THREE.InstancedMesh(geo, M('#ffffff', { roughness: 0.9 }), n), m4 = new THREE.Matrix4();
      for (let k = 0; k < n; k++) { const s = 1 + zz() * 2.2; m4.compose(new THREE.Vector3(lx0 + 1.5 + zz() * (lx1 - lx0 - 3), -1.6 + zz() * 0.8, lz0 + 1.5 + zz() * (lz1 - lz0 - 3)), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.7, s)); im.setMatrixAt(k, m4); }
      im.receiveShadow = true; g.add(im);
    } else if (u.loch === 'baelle') {
      fuell(M('#3a8ce0'), -3);
      const geo = new THREE.SphereGeometry(0.95, 12, 8), n = Math.min(900, Math.floor((lx1 - lx0) * (lz1 - lz0) / 1.6)), zz = T.zufallsquelle(8);
      const im = new THREE.InstancedMesh(geo, M('#ffffff', { roughness: 0.35 }), n), m4 = new THREE.Matrix4(), f = ['#e8453c', '#ffd23f', '#3a8ce0', '#3aaa4a', '#ff8a2a', '#a05ad8'];
      for (let k = 0; k < n; k++) { m4.makeTranslation(lx0 + 1 + zz() * (lx1 - lx0 - 2), -1.4 + zz() * 0.9, lz0 + 1 + zz() * (lz1 - lz0 - 2)); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(f[k % 6])); }
      g.add(im);
    } else if (u.loch === 'glas') {
      const m = fuell(new THREE.MeshStandardMaterial({ color: '#cfeef4', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.35 }), -0.6);
      m.renderOrder = 2;
    }
  }
}
