// Einfache Low-Poly-Darstellung aller Teile. Werkstatt und Arena nutzen dieselben Objekte.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MATERIALIEN, DEKO, armRuhe } from './data.js';
import { rotQuat, waffenGeometrie, armGeometrie, aktorQuader } from './model.js';
import { TATTOO_SCHRIFTEN, TATTOO_MOTIVE } from './module.js';
import { karosserieTeil, karosserieGanz } from './karosserie.js';
import { chromTon, GOLD } from './verlauf.js';

const MM = 0.001;
const DEG = Math.PI / 180;
const matCache = new Map();

const TEIL_FARBEN = {
  akku: '#2f6fd6', regler: '#2b2d31', empfaenger: '#1b1b1f', schalter: '#c8322b', waffenmotor: '#2b2e33', antriebsmotor: '#3a3d42',
  servo: '#1f4e79', stellmotor: '#3a3d42', pneumatik: '#7d8a99', gastank: '#c0c6cc',
};
// Namen stammen noch aus der Steampunk-Phase: MESSING = blankes Metall, KUPFER = Signalfarbe an Motoren, EISEN = dunkler Stahl, NIETE = Schraubenköpfe
const MESSING = '#b9bec6', KUPFER = '#e0762b', EISEN = '#2f3338', NIETE = '#1e2126';
// Zähne/Klingen und Naben in eigener Farbe (aussehen.teile.zaehne / .nabe → part.zahnFarbe / part.nabeFarbe), sonst Stahl
const zahnMat = (part) => (part?.zahnFarbe ? material(part.zahnFarbe, 'metall') : material(EISEN, 'eisen'));
const nabeMat = (part, ersatz = material(MESSING, 'metall')) => (part?.nabeFarbe ? material(part.nabeFarbe, 'metall') : ersatz);

// Lackfarben nur einen Hauch zügeln: die eingestellte Farbe soll man wiedererkennen – auch Schwarz und Weiß
const gedaempft = new Map();
function daempfe(hex) {
  if (!hex) return hex;
  if (!gedaempft.has(hex)) {
    const c = new THREE.Color(hex), h = {};
    c.getHSL(h);
    c.setHSL(h.h, h.s * 0.95, h.l);
    gedaempft.set(hex, `#${c.getHexString()}`);
  }
  return gedaempft.get(hex);
}

// Optik je Werkstoff: Aluminium, Stahl, Titan, Kunststoff
const OPTIK = {
  alu6061: ['#c3c8cf', 'metall'], alu7075: ['#aeb4bc', 'metall'], hardox: ['#4b4f55', 'eisen'], s235: ['#6a6f76', 'eisen'],
  titan: ['#7f93ad', 'metall'], uhmw: ['#e6e4dc', 'matt'],
};

function leinwand(n, zeichne) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  zeichne(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Genietetes Blech: eine Kachel = 40 mm, Plattenstoß mit Nietenreihe
let blechTextur = null;
function nietenblech() {
  return blechTextur ||= leinwand(128, (x, n) => {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, n, n);
    // leichte Wolken, damit das Metall nicht steril wirkt
    for (let i = 0; i < 60; i++) {
      // feine Schleifspuren in Walzrichtung
      x.fillStyle = `rgba(${i % 2 ? 0 : 255},${i % 2 ? 0 : 240},${i % 2 ? 0 : 200},${0.03 + (i * 37 % 10) * 0.004})`;
      x.fillRect((i * 53) % n, (i * 97) % n, 30 + (i * 31) % 70, 1 + (i % 2));
    }
    x.strokeStyle = 'rgba(0,0,0,0.5)';
    x.lineWidth = 3;
    x.strokeRect(1, 1, n - 2, n - 2);
  });
}

// Riffelblech für Stahl: kurze schräge Stege im Wechsel
let riffelTextur = null;
function riffelblech() {
  return riffelTextur ||= leinwand(128, (x, n) => {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, n, n);
    x.strokeStyle = 'rgba(0,0,0,0.5)';
    x.lineWidth = 4;
    x.lineCap = 'round';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const cx = i * 16 + 8, cy = j * 16 + 8, r = (i + j) % 2 ? 1 : -1;
      x.beginPath(); x.moveTo(cx - 4, cy - 4 * r); x.lineTo(cx + 4, cy + 4 * r); x.stroke();
    }
  });
}

// Wabenmuster für Titan
let wabenTextur = null;
function waben() {
  return wabenTextur ||= leinwand(128, (x, n) => {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, n, n);
    x.strokeStyle = 'rgba(0,10,40,0.5)';
    x.lineWidth = 2;
    const r = 128 / 12, h = r * Math.sqrt(3) / 2;
    for (let j = -1; j < 9; j++) for (let i = -1; i < 6; i++) {
      const cx = i * r * 3 + (j % 2 ? r * 1.5 : 0), cy = j * h;
      x.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      x.closePath(); x.stroke();
    }
  });
}

// Längsrippen für Kunststoff, dazu große versenkte Schrauben
let rippenTextur = null;
function rippen() {
  return rippenTextur ||= leinwand(128, (x, n) => {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, n, n);
    for (let y = 6; y < n; y += 12) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(0, y, n, 3); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 3, n, 1); }
    for (const [px, py] of [[20, 20], [108, 20], [20, 108], [108, 108]]) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(px, py, 11, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,0.75)'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); }
  });
}
const STRUKTUR = { blech: nietenblech, riffel: riffelblech, waben, rippen };
// Woran man den Werkstoff erkennt: Aluminium glattes Blech, Stahl Riffelblech, Titan Waben, Kunststoff Rippen
const STRUKTUR_VON = { alu6061: 'blech', alu7075: 'blech', hardox: 'riffel', s235: 'riffel', titan: 'waben', uhmw: 'rippen' };
// Der Lack nimmt etwas vom Ton des Werkstoffs an
// nur leicht, damit die eingestellte Farbe erhalten bleibt – den Werkstoff erkennt man an der Struktur
const LACK_TON = { hardox: ['#23262b', 0.1], s235: ['#23262b', 0.08], titan: ['#4f78b8', 0.08], uhmw: ['#f4f4ee', 0.06] };
function lackFarbe(hex, werkstoff) {
  const c = new THREE.Color(daempfe(hex));
  const ton = LACK_TON[werkstoff];
  if (ton) c.lerp(new THREE.Color(ton[0]), ton[1]);
  return `#${c.getHexString()}`;
}
const dunkler = (hex, k) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;

let holzTextur = null;
function holzmaserung() {
  return holzTextur ||= leinwand(128, (x, n) => {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 46; i++) {
      const y = (i * 2.9 + (i * 7 % 5)) % n;
      x.strokeStyle = `rgba(40,20,0,${0.12 + (i * 13 % 10) * 0.03})`;
      x.lineWidth = 1 + (i % 3);
      x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(n * 0.3, y + (i % 5) - 2, n * 0.7, y - (i % 4) + 2, n, y); x.stroke();
    }
    // Bohlenfugen
    x.fillStyle = 'rgba(0,0,0,0.6)';
    for (const y of [0, 42, 85]) x.fillRect(0, y, n, 2);
  });
}

// Feinstruktur für alle Oberflächen: Körnung, Schleifspuren und kleine Kratzer. Dient als Rauheits- und als Höhenkarte,
// damit Metall, Lack und Kunststoff das Licht ungleichmäßig brechen statt wie glatte Flächen aus dem Rechner zu wirken.
let feinTextur = null;
function feinstruktur() {
  if (feinTextur) return feinTextur;
  let saat = 11;
  const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  feinTextur = leinwand(256, (x, n) => {
    x.fillStyle = '#e4e4e4';
    x.fillRect(0, 0, n, n);
    for (let i = 0; i < 5200; i++) { const v = 190 + Math.round(zufall() * 65); x.fillStyle = `rgba(${v},${v},${v},0.5)`; x.fillRect(zufall() * n, zufall() * n, 1 + zufall() * 2, 1); }
    // Schleifspuren in Walzrichtung
    for (let i = 0; i < 260; i++) { const v = zufall() < 0.5 ? 150 : 255; x.fillStyle = `rgba(${v},${v},${v},${0.1 + zufall() * 0.18})`; x.fillRect(zufall() * n, zufall() * n, 20 + zufall() * 120, 1); }
    // einzelne Kratzer: blank, also glatter
    for (let i = 0; i < 26; i++) {
      const px = zufall() * n, py = zufall() * n, w = zufall() * Math.PI * 2, l = 10 + zufall() * 60;
      x.strokeStyle = `rgba(110,110,110,${0.35 + zufall() * 0.4})`;
      x.lineWidth = 0.7 + zufall();
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(w) * l, py + Math.sin(w) * l); x.stroke();
    }
  });
  feinTextur.colorSpace = THREE.NoColorSpace;
  return feinTextur;
}

// Reifenprofil: Querrillen als Höhenkarte
let profilTextur = null;
function reifenprofil() {
  if (profilTextur) return profilTextur;
  profilTextur = leinwand(64, (x, n) => {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, n, n);
    x.fillStyle = '#202020';
    for (let i = 0; i < 4; i++) { x.fillRect(i * 16, 0, 5, n * 0.42); x.fillRect(i * 16 + 8, n * 0.58, 5, n * 0.42); }
    x.fillRect(0, n * 0.47, n, n * 0.06);
  });
  profilTextur.colorSpace = THREE.NoColorSpace;
  profilTextur.repeat.set(7, 1);
  return profilTextur;
}

// Oberflächen: matt (Lack, Kunststoff), glanz (Lack mit Klarlack), metall (blank), eisen (dunkler Stahl), holz, gummi (Reifen)
export function material(farbe, finish = 'matt', transparent = false, loecher = false) {
  const key = `${farbe}|${finish}|${transparent}|${loecher}`;
  if (!matCache.has(key)) {
    const rau = { glanz: 0.5, metall: 0.42, eisen: 0.62, holz: 0.85, gummi: 1 }[finish] ?? 0.82;
    const met = { metall: 0.88, eisen: 0.72, glanz: 0.18, gummi: 0 }[finish] ?? 0.06;
    const werte = {
      color: farbe,
      roughness: rau,
      metalness: met,
      side: THREE.DoubleSide,
      // Lack spiegelt die Halle nur schwach: Mit voller Umgebung überstrahlt er und die Tonwertkurve bleicht Rot zu Rosa aus
      envMapIntensity: { gummi: 0.2, metall: 0.8, eisen: 0.75 }[finish] ?? 0.34,
      transparent,
      opacity: transparent ? 0.55 : 1,
      map: finish === 'holz' ? holzmaserung() : loecher ? (STRUKTUR[loecher] || nietenblech)() : null,
    };
    // Glanzlack bekommt eine Klarlackschicht: harte Glanzlichter über mattem Grund, wie eine lackierte Karosserie
    const m = finish === 'glanz' ? new THREE.MeshPhysicalMaterial({ ...werte, clearcoat: 0.6, clearcoatRoughness: 0.28 }) : new THREE.MeshStandardMaterial(werte);
    if (!transparent) {
      m.roughnessMap = feinstruktur();
      m.bumpMap = finish === 'gummi' ? reifenprofil() : feinstruktur();
      m.bumpScale = finish === 'gummi' ? 2.2 : finish === 'holz' ? 0 : 0.35;
    }
    matCache.set(key, m);
  }
  return matCache.get(key);
}

// Comic-Kontur: jedes Teil bekommt eine etwas größere, schwarze Hülle, von der nur die Rückseiten gezeichnet werden
const konturMat = new THREE.MeshBasicMaterial({ color: '#07090c', side: THREE.BackSide });
// Prismen (Keil, Kufe, Gabel) sind gespiegelt aufgebaut – dort liegt die Rückseite auf der anderen Seite
const konturMatPrisma = new THREE.MeshBasicMaterial({ color: '#07090c', side: THREE.FrontSide });
const KONTUR = 0.00042; // feiner als früher: noch Comic, aber die Flächen wirken nicht mehr wie ausgeschnitten
function kontur(m) {
  const geo = m.geometry;
  if (!geo.boundingBox) geo.computeBoundingBox();
  const g = geo.boundingBox.getSize(new THREE.Vector3()), c = geo.boundingBox.getCenter(new THREE.Vector3());
  const k = new THREE.Mesh(geo, geo.type === 'ExtrudeGeometry' && !geo.userData.ungespiegelt ? konturMatPrisma : konturMat);
  k.userData.kontur = true;
  k.raycast = () => {};
  k.scale.set(1 + 2 * KONTUR / Math.max(g.x, 0.002), 1 + 2 * KONTUR / Math.max(g.y, 0.002), 1 + 2 * KONTUR / Math.max(g.z, 0.002));
  k.position.set(c.x * (1 - k.scale.x), c.y * (1 - k.scale.y), c.z * (1 - k.scale.z));
  m.add(k);
}

// Stil „organisch“ (part.rund): alle Kanten weich, Platten mit großen runden Ecken, Profile mit abgerundeten Spitzen.
// Wird zu Beginn von buildPartObject/buildArmMeshes für das jeweilige Teil gesetzt; mesh() und die Profil-Helfer lesen es.
let RUND = false;
// Schweißraupe: ein flacher Tropfen, je Fugenstück viele davon (karosserie.js liefert die Lagen)
const NAHT_GEO = new THREE.SphereGeometry(1, 7, 5);

// Texturkoordinaten aus der Lage: je Fläche die beiden Achsen quer zur Normale, eine Kachel = 40 mm (wie lochQuader)
function lageUV(g) {
  const pos = g.attributes.position, nor = g.attributes.normal, uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const n = [Math.abs(nor.getX(i)), Math.abs(nor.getY(i)), Math.abs(nor.getZ(i))];
    const a = n.indexOf(Math.max(...n)), [u, v] = [0, 1, 2].filter((k) => k !== a);
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    uv[2 * i] = p[u] / (40 * MM); uv[2 * i + 1] = p[v] / (40 * MM);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// Quader mit runden Kanten (Radius nach der dünnsten Seite)
function rundQuader(x, y, z) {
  const r = Math.min(Math.min(x, y, z) * 0.42, 8 * MM);
  return lageUV(new RoundedBoxGeometry(x, y, z, 3, r));
}

// Platte mit großen runden Ecken in ihrer Fläche und weich gebrochenen Kanten
function rundPlatte(x, y, z) {
  const e = [x, y, z], n = e.indexOf(Math.min(...e));
  let [u, v] = [0, 1, 2].filter((k) => k !== n);
  if ((n === 1)) [u, v] = [v, u];                       // Rechtssystem u × v = n
  const eu = e[u], ev = e[v], en = e[n];
  const rc = Math.min(eu, ev) * 0.3, b = Math.min(en * 0.4, 3 * MM, rc * 0.5);
  const sh = new THREE.Shape(), hu = eu / 2, hv = ev / 2;
  sh.moveTo(-hu + rc, -hv);
  sh.lineTo(hu - rc, -hv); sh.quadraticCurveTo(hu, -hv, hu, -hv + rc);
  sh.lineTo(hu, hv - rc); sh.quadraticCurveTo(hu, hv, hu - rc, hv);
  sh.lineTo(-hu + rc, hv); sh.quadraticCurveTo(-hu, hv, -hu, hv - rc);
  sh.lineTo(-hu, -hv + rc); sh.quadraticCurveTo(-hu, -hv, -hu + rc, -hv);
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(en - 2 * b, en * 0.1), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(Math.max(en - 2 * b, en * 0.1)) / 2);
  const achse = (k) => new THREE.Vector3(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(achse(u), achse(v), achse(n)));
  g.computeVertexNormals();
  // Nicht gespiegelt wie prismaGeometrie – als schlichte Geometrie bekommt sie die normale Kontur (Rückseite)
  return lageUV(new THREE.BufferGeometry().copy(g));
}

// Ecken eines Profils abrunden: jede Ecke wird zu einem Bogen (Radius höchstens 30 % der kürzeren Nachbarkante)
function abrunden(punkte, r) {
  const n = punkte.length, aus = [];
  for (let i = 0; i < n; i++) {
    const p = punkte[i], a = punkte[(i + n - 1) % n], c = punkte[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lc = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const d = Math.min(r, la * 0.3, lc * 0.3);
    if (d < 1e-6) { aus.push(p); continue; }
    const p1 = [p[0] + (a[0] - p[0]) * d / la, p[1] + (a[1] - p[1]) * d / la], p2 = [p[0] + (c[0] - p[0]) * d / lc, p[1] + (c[1] - p[1]) * d / lc];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4, m = 1 - t;
      aus.push([m * m * p1[0] + 2 * m * t * p[0] + t * t * p2[0], m * m * p1[1] + 2 * m * t * p[1] + t * t * p2[1]]);
    }
  }
  return aus;
}
const profilGroesse = (punkte) => {
  const xs = punkte.map((p) => p[0]), ys = punkte.map((p) => p[1]);
  return Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
};

function mesh(geo, mat) {
  if (RUND && geo.type === 'BoxGeometry') { const q = geo.parameters; geo = rundQuader(q.width, q.height, q.depth); }
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (!mat.transparent) kontur(m);
  return m;
}

// UVs eines Quaders so skalieren, dass eine Texturkachel 10 mm entspricht (Seitenreihenfolge: +x -x +y -y +z -z)
function lochQuader(x, y, z) {
  const g = new THREE.BoxGeometry(x, y, z);
  const uv = g.attributes.uv;
  const masse = [[z, y], [z, y], [x, z], [x, z], [x, y], [x, y]];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * masse[f][0] / (40 * MM), uv.getY(i) * masse[f][1] / (40 * MM));
    }
  }
  return g;
}

// Nietenreihen rund um die beiden großen Flächen einer Platte (ein Instanz-Mesh pro Teil)
const nietGeo = new THREE.SphereGeometry(0.0017, 6, 4);
function nieten(ziel, ex, ey, ez) {
  if (RUND) return;                                       // organisch: glatte Flächen, keine Nieten
  const e = [ex, ey, ez];
  const n = e.indexOf(Math.min(...e));
  const [u, v] = [0, 1, 2].filter((i) => i !== n);
  if (e[n] > 0.014 || e[u] < 0.024 || e[v] < 0.014) return;
  const rand = 0.0045, punkte = [];
  const reihe = (laenge) => { const k = Math.max(1, Math.round((laenge - 2 * rand) / 0.04)); return Array.from({ length: k + 1 }, (_, i) => -laenge / 2 + rand + i * (laenge - 2 * rand) / k); };
  for (const a of reihe(e[u])) for (const b of [-e[v] / 2 + rand, e[v] / 2 - rand]) punkte.push([a, b]);
  for (const b of reihe(e[v]).slice(1, -1)) for (const a of [-e[u] / 2 + rand, e[u] / 2 - rand]) punkte.push([a, b]);
  const im = new THREE.InstancedMesh(nietGeo, material(NIETE, 'metall'), punkte.length * 2);
  const m4 = new THREE.Matrix4(), p = [0, 0, 0];
  let i = 0;
  for (const seite of [-1, 1]) for (const [a, b] of punkte) {
    p[n] = seite * e[n] / 2; p[u] = a; p[v] = b;
    im.setMatrixAt(i++, m4.makeTranslation(p[0], p[1], p[2]));
  }
  ziel.add(im);
}

// Lackstreifen in der Teamfarbe auf einer Panzerplatte
function lackstreifen(ziel, ex, ey, ez, farbe) {
  const e = [ex, ey, ez];
  const n = e.indexOf(Math.min(...e));
  const g = [ex, ey, ez];
  g[n] += 0.0008;
  const lang = e.indexOf(Math.max(...e));
  const quer = [0, 1, 2].find((i) => i !== n && i !== lang);
  g[quer] *= 0.24;
  g[lang] *= 0.86;
  ziel.add(mesh(new THREE.BoxGeometry(...g), material(farbe, 'glanz')));
}

// Zahnrad mit Achse y
function zahnrad(r, dicke, mat, zahn = 10) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r * 0.82, r * 0.82, dicke, 16), mat));
  zaehne(g, zahn, r * 0.9, dicke, [r * 0.3, r * 0.28], mat);
  return g;
}

// Prisma aus einem Profil in der z/y-Ebene, entlang x extrudiert (Keil, Kufe, Flipper-Lippe)
export function prismaGeometrie(profilZY, breite) {
  const s = new THREE.Shape();
  const profil = RUND ? abrunden(profilZY, profilGroesse(profilZY) * 0.35) : profilZY;
  profil.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  s.closePath();
  const b = RUND ? Math.min(breite * 0.2, profilGroesse(profilZY) * 0.15, 3 * MM) : 0;
  const g = new THREE.ExtrudeGeometry(s, { depth: breite - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3 });
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1));
  g.translate(-breite / 2 + b, 0, 0);
  g.computeVertexNormals();
  return g;
}

// Wie prismaGeometrie, aber mit runden Löchern (Erleichterungsbohrungen): loecher = [[z, y, r], …]
function lochPrisma(profilZY, loecher, breite) {
  const s = new THREE.Shape();
  const profil = RUND ? abrunden(profilZY, profilGroesse(profilZY) * 0.08) : profilZY;
  profil.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  s.closePath();
  for (const [z, y, r] of loecher) { const h = new THREE.Path(); h.absarc(z, y, r, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: breite, bevelEnabled: false, curveSegments: 14 });
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1));
  g.translate(-breite / 2, 0, 0);
  g.computeVertexNormals();
  return g;
}

// Keil: vorne (-z) unten flach, hinten (+z) hoch
export function keilPunkte(b, h, l) {
  const x = b / 2, y = h / 2, z = l / 2;
  return [[-x, -y, -z], [x, -y, -z], [-x, -y, z], [x, -y, z], [-x, y, z], [x, y, z]];
}

// Bauformen des Keils (nur Optik, part.design): Profil in der z/y-Ebene in mm (vorne = −z, Boden = −hoehe/2) und die
// Hauptfläche [von, bis], auf der Rippen und Aufkleber sitzen. 0 = flacher Auffahrkeil (das Prisma, mit dem auch gerechnet wird),
// 1 = Schaufel, 2 = Pflug, 3 = Rammkeil bis zum Deckel, 4 = Schild höher als der Bot. part.keilOben: Oberkante des Bots,
// part.keilGrenze: darüber streicht eine Waffe (beides relativ zur Keilmitte).
export function keilProfil(part) {
  const d = part.dims, l = d.laenge, zf = -l / 2, zb = l / 2, y0 = -d.hoehe / 2;
  const form = part.design || 0;
  if (!form) return { profil: [[zf, y0], [zb, y0], [zb, -y0]], flaeche: [[zf, y0], [zb, -y0]] };
  const grenze = Number.isFinite(part.keilGrenze) ? part.keilGrenze : Infinity;
  const H = Math.max(d.hoehe, (part.keilOben ?? d.hoehe * 3) - y0);          // Bot-Höhe ab Boden
  const bis = (anteil) => Math.max(-y0, Math.min(grenze, y0 + anteil * H));   // Höhe einer Kante, unter der Waffe gekappt
  const hoch = (y, a) => y0 + a * (y - y0);
  if (form === 1) {
    // Schaufel: flache Lippe vorn, dann eine steilere Fläche bis zur halben Bothöhe
    const yt = bis(0.5), knick = [zf + 0.42 * l, hoch(yt, 0.14)];
    return { profil: [[zf, y0], knick, [zb - 0.05 * l, yt], [zb, yt], [zb, y0]], flaeche: [knick, [zb - 0.05 * l, yt]] };
  }
  if (form === 2) {
    // Pflug: zweimal geknickt bis drei Viertel hoch, oben eine nach vorn gebogene Lippe
    const yt = bis(0.78), a = [zf + 0.2 * l, hoch(yt, 0.1)], b = [zb - 0.16 * l, yt];
    const raum = Math.min(grenze, yt + 0.09 * H) - yt;
    const lippe = raum > 0.03 * H ? [[zb - 0.3 * l, yt + raum], [zb, yt + raum * 0.4]] : [[zb, yt]];
    return { profil: [[zf, y0], a, b, ...lippe, [zb, y0]], flaeche: [a, b] };
  }
  if (form === 3) {
    // Rammkeil: eine gerade, steile Rampe bis zur Oberkante des Bots
    const yt = bis(1), a = [zb - 0.12 * l, yt];
    return { profil: [[zf, y0], a, [zb, yt], [zb, y0]], flaeche: [[zf, y0], a], wangen: Math.min(grenze, yt + 0.07 * H) };
  }
  // Schild: kurzer Fuß als Rampe, darüber eine fast senkrechte, nach hinten geneigte Platte – höher als der Bot
  const yt = bis(1.3), t = Math.max(4, Math.min(0.14 * l, (d.dicke || 3) * 1.6));
  const fuss = [zf + 0.45 * l, hoch(yt, 0.22)], kopf = [zb - 0.2 * l, yt];
  return { profil: [[zf, y0], fuss, kopf, [kopf[0] + t, yt], [zb, hoch(yt, 0.35)], [zb, y0]], flaeche: [fuss, kopf], rand: t };
}

export function kufePunkte(b, h, l) {
  const x = b / 2, y = h / 2, z = l / 2;
  const schraeg = Math.min(h, z * 0.8);
  return [[-x, y, -z], [x, y, -z], [-x, y, z], [x, y, z], [-x, -y, -z + schraeg], [x, -y, -z + schraeg], [-x, -y, z - schraeg], [x, -y, z - schraeg]];
}

function zaehne(gruppe, n, radius, dicke, groesse, mat) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const z = mesh(new THREE.BoxGeometry(groesse[0], dicke, groesse[1]), mat);
    z.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    z.rotation.y = -a;
    gruppe.add(z);
  }
}

function zylinderX(r, l, segmente, mat) {
  const m = mesh(new THREE.CylinderGeometry(r, r, l, segmente), mat);
  m.rotation.z = Math.PI / 2;
  return m;
}

// Arm einer Gelenkwaffe im Arm-Koordinatensystem (Gelenk im Ursprung, zeigt nach -z)
// Körper aus Querschnitten: jeder Schnitt ist [z, yMitte, breite, hoehe]. Für spitz zulaufende Formen wie den Crusher-Schnabel.
function strang(schnitte) {
  const p = [];
  const ecken = ([z, y, b, h]) => [[-b / 2, y + h / 2, z], [b / 2, y + h / 2, z], [b / 2, y - h / 2, z], [-b / 2, y - h / 2, z]];
  const dreieck = (a, b, c) => p.push(...a, ...b, ...c);
  for (let i = 0; i < schnitte.length - 1; i++) {
    const A = ecken(schnitte[i]), B = ecken(schnitte[i + 1]);
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; dreieck(A[k], A[n], B[n]); dreieck(A[k], B[n], B[k]); }
  }
  const erste = ecken(schnitte[0]), letzte = ecken(schnitte[schnitte.length - 1]);
  dreieck(erste[0], erste[2], erste[1]); dreieck(erste[0], erste[3], erste[2]);
  dreieck(letzte[0], letzte[1], letzte[2]); dreieck(letzte[0], letzte[2], letzte[3]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

// Flache Scheibe aus einem Umriss in der x/z-Ebene, Dicke entlang y (Drehachse der Rotoren)
function umrissScheibe(punkte, dicke, mat) {
  const sh = new THREE.Shape();
  (RUND ? abrunden(punkte, profilGroesse(punkte) * 0.06) : punkte).forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z)));
  sh.closePath();
  const b = RUND ? Math.min(dicke * 0.35, 2 * MM) : 0;
  const g = new THREE.ExtrudeGeometry(sh, { depth: dicke - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(Math.PI / 2);
  g.translate(0, dicke / 2 - b, 0);
  g.computeVertexNormals();
  // Nicht gespiegelt wie prismaGeometrie – als schlichte Geometrie bekommt sie die normale Kontur (Rückseite)
  return mesh(new THREE.BufferGeometry().copy(g), mat);
}
// Umriss aus einer Radiusfunktion ρ(Winkel)
const radialUmriss = (rho, n = 96) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; const r = rho(a); return [Math.cos(a) * r, Math.sin(a) * r]; });

// Bauformen der Rotoren (part.design 1–3; 0 zeichnet buildPartObject wie bisher). Reichweite und Dicke bleiben gleich.
// Liefert, wohin Waffenlack geklebt wird.
function rotorVariante(spinner, part, v, mat) {
  const d = part.dims, typ = part.waffe?.typ;
  const eisen = zahnMat(part), blank = part.zahnFarbe ? eisen : material('#d5d9de', 'metall'), nabe = nabeMat(part);
  const nabeDazu = (r, t) => spinner.add(mesh(new THREE.CylinderGeometry(r, r, t, 14), nabe));
  if (part.form === 'scheibe' && typ === 'saege') {
    const r = d.durchmesser / 2 * MM, t = d.dicke * MM;
    if (v === 1) {
      // Hakenzahn: wenige große, nach vorn gebogene Zähne
      const n = 8, innen = r * 0.8;
      const pkt = [];
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, st = Math.PI * 2 / n;
        for (let j = 0; j <= 6; j++) { const f = j / 6, a = a0 + f * st * 0.82, rr = innen + (r - innen) * f ** 1.6; pkt.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
        const a = a0 + st * 0.86; pkt.push([Math.cos(a) * innen * 0.97, Math.sin(a) * innen * 0.97]);
      }
      spinner.add(umrissScheibe(pkt, t, mat));
      for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const s = mesh(new THREE.BoxGeometry(r * 0.32, t * 1.04, r * 0.05), material('#15120f', 'matt')); s.position.set(Math.cos(a) * r * 0.55, 0, Math.sin(a) * r * 0.55); s.rotation.y = -a + 0.6; spinner.add(s); }
      nabeDazu(r * 0.26, t + 0.006);
      return { art: 'scheibe', r: r * 0.5 };
    }
    if (v === 2) {
      // Trennscheibe: dunkle Scheibe mit segmentiertem Diamantrand und breitem Flansch
      spinner.add(mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, t, 40), material('#3b4047', 'eisen')));
      const n = 14, st = Math.PI * 2 / n;
      for (let i = 0; i < n; i++) {
        const a0 = i * st, pkt = [];
        for (let j = 0; j <= 4; j++) { const a = a0 + st * 0.82 * j / 4; pkt.push([Math.cos(a) * r, Math.sin(a) * r]); }
        for (let j = 4; j >= 0; j--) { const a = a0 + st * 0.82 * j / 4; pkt.push([Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84]); }
        spinner.add(umrissScheibe(pkt, t * 1.25, material('#a7adb5', 'metall')));
      }
      nabeDazu(r * 0.4, t + 0.004);
      return { art: 'scheibe', r: r * 0.78 };
    }
    // Wellenschliff: gewellter Rand und geschwungene Kühlschlitze
    spinner.add(umrissScheibe(radialUmriss((a) => r * (0.93 + 0.07 * Math.cos(a * 22)), 176), t, mat));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const s = mesh(new THREE.BoxGeometry(r * 0.38, t * 1.04, r * 0.035), material('#15120f', 'matt'));
      s.position.set(Math.cos(a) * r * 0.66, 0, Math.sin(a) * r * 0.66); s.rotation.y = -a - 1.1; spinner.add(s);
    }
    nabeDazu(r * 0.28, t + 0.006);
    return { art: 'scheibe', r: r * 0.86 };
  }
  if (part.form === 'scheibe') {
    const r = d.durchmesser / 2 * MM, t = d.dicke * MM;
    if (v === 1) {
      // Schlagbalken: ein dicker Balken über die volle Länge, an beiden Enden Schlagzähne
      spinner.add(mesh(new THREE.BoxGeometry(r * 1.84, t * 1.3, r * 0.56), mat));
      for (const vx of [-1, 1]) { const z = mesh(new THREE.BoxGeometry(r * 0.2, t * 1.45, r * 0.62), eisen); z.position.x = vx * r * 0.9; spinner.add(z); }
      nabeDazu(r * 0.3, t * 1.3 + 0.006);
      return { art: 'scheibe', r: r * 0.26, t: t * 1.3 };
    }
    if (v === 2) {
      // Dreistern: drei Arme mit vorgezogenem Schlagzahn
      spinner.add(umrissScheibe(radialUmriss((a) => { const p = a + 0.22 * Math.sin(3 * a); return r * (0.42 + 0.58 * ((Math.cos(3 * p) + 1) / 2) ** 2.4); }, 144), t, mat));
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const z = mesh(new THREE.BoxGeometry(r * 0.18, t * 1.1, r * 0.2), eisen); z.position.set(Math.cos(a) * r * 0.9, 0, Math.sin(a) * r * 0.9); z.rotation.y = -a; spinner.add(z); }
      nabeDazu(r * 0.3, t + 0.006);
      return { art: 'scheibe', r: r * 0.38 };
    }
    if (v === 4) {
      // Schwerscheibe: sehr dicke, glatte Vollscheibe mit drei gebogenen Schlagkrallen – fast nur Schwungmasse
      const dick = t * 2.6;
      spinner.add(mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, dick, 48), mat));
      for (const vy of [-1, 1]) { const ring = mesh(new THREE.TorusGeometry(r * 0.62, dick * 0.07, 6, 40), eisen); ring.rotation.x = Math.PI / 2; ring.position.y = vy * dick / 2; spinner.add(ring); }
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * Math.PI * 2;
        const kralle = umrissScheibe([[r * 0.78, -r * 0.12], [r * 0.98, -r * 0.08], [r * 1.0, r * 0.1], [r * 0.86, r * 0.16], [r * 0.8, r * 0.1]], dick * 0.9, eisen);
        kralle.rotation.y = -a; spinner.add(kralle);
      }
      for (let i = 0; i < 6; i++) { const b = mesh(new THREE.CylinderGeometry(r * 0.04, r * 0.04, dick * 1.04, 8), eisen); b.position.set(Math.cos(i * 1.047) * r * 0.42, 0, Math.sin(i * 1.047) * r * 0.42); spinner.add(b); }
      nabeDazu(r * 0.24, dick + 0.004);
      return { art: 'scheibe', r: r * 0.86, t: dick * 1.12 };
    }
    // Schlagring: offener Ring mit Querstrebe und zwei Schlagnasen
    const ring = mesh(new THREE.TorusGeometry(r * 0.86, Math.max(t * 0.9, r * 0.1), 10, 40), mat);
    ring.rotation.x = Math.PI / 2;
    ring.scale.z = t * 1.6 / (2 * Math.max(t * 0.9, r * 0.1));
    spinner.add(ring);
    spinner.add(mesh(new THREE.BoxGeometry(r * 1.72, t * 1.2, r * 0.18), mat));
    for (const a of [0, Math.PI]) { const z = mesh(new THREE.BoxGeometry(r * 0.22, t * 1.8, r * 0.3), eisen); z.position.set(Math.cos(a + 1.57) * r * 0.92, 0, Math.sin(a + 1.57) * r * 0.92); z.rotation.y = -(a + 1.57); spinner.add(z); }
    nabeDazu(r * 0.24, t * 1.4);
    return { art: 'scheibe', r: r * 0.2, t: t * 1.4 };
  }
  if (part.form === 'balken') {
    const L = d.laenge * MM, b = d.breite * MM, t = d.dicke * MM;
    if (v === 1) {
      // Scheibe: flache, große Schwungscheibe mit zwei Schlagzähnen
      const r = L / 2 * 0.97;
      spinner.add(mesh(new THREE.CylinderGeometry(r, r, t, 48), mat));
      for (const a of [0, Math.PI]) { const z = mesh(new THREE.BoxGeometry(r * 0.16, t * 1.3, r * 0.22), eisen); z.position.set(Math.cos(a) * r * 0.95, 0, Math.sin(a) * r * 0.95); spinner.add(z); }
      for (let i = 0; i < 6; i++) { const loch = mesh(new THREE.CylinderGeometry(r * 0.1, r * 0.1, t * 1.02, 10), material('#15120f', 'matt')); loch.position.set(Math.cos(i * 1.047 + 0.5) * r * 0.58, 0, Math.sin(i * 1.047 + 0.5) * r * 0.58); spinner.add(loch); }
      nabeDazu(0.016, t * 1.8);
      return { art: 'scheibe', r: r * 0.9, t };
    }
    if (v === 2) {
      // Sichel: S-förmiger Balken, Enden zu Spitzen ausgezogen
      const n = 24, oben = [], unten = [];
      for (let i = 0; i <= n; i++) {
        const x = -L / 2 + L * i / n, f = 2 * x / L;
        const zc = 0.16 * L * Math.sin(Math.PI * f) * (1 - Math.abs(f) * 0.3);
        const w = b * (0.25 + 1.25 * (1 - Math.abs(f) ** 2.2));
        oben.push([x, zc + w / 2]); unten.push([x, zc - w / 2]);
      }
      spinner.add(umrissScheibe([...oben, ...unten.reverse()], t, mat));
      nabeDazu(0.016, t * 1.8);
      return { art: 'scheibe', r: 0.014, t: t * 1.8 };
    }
    // Dreiflügel: drei Klingen im 120°-Abstand
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2;
      const fl = umrissScheibe([[0, -b * 0.6], [L / 2 * 0.92, -b * 0.42], [L / 2, b * 0.1], [L / 2 * 0.86, b * 0.5], [0, b * 0.6]], t, mat);
      fl.rotation.y = -a;
      spinner.add(fl);
    }
    nabeDazu(0.018, t * 1.8);
    return { art: 'scheibe', r: 0.016, t: t * 1.8 };
  }
  // Trommel (Achse y, Länge entlang y)
  const r = d.durchmesser / 2 * MM, l = d.laenge * MM;
  if (v === 1) {
    // Eierschläger: zwei Schlagbügel, die sich wie bei einem Schneebesen von der Achse nach außen wölben
    const welle = mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, l * 1.04, 10), eisen);
    spinner.add(welle);
    for (const vy of [-1, 1]) { const nabeEnde = mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, l * 0.08, 12), nabe); nabeEnde.position.y = vy * l * 0.46; spinner.add(nabeEnde); }
    for (const a of [0, Math.PI]) {
      const sch = [];
      for (let i = 0; i <= 16; i++) {
        const f = 1 - 2 * i / 16;                        // 1 … -1 entlang der Achse (strang will abnehmendes z)
        const rho = r * (0.22 + 0.74 * (1 - f * f) ** 0.6);
        sch.push([f * l * 0.47, rho, r * 0.28, r * 0.3 * (0.6 + 0.4 * (1 - f * f))]);
      }
      const buegel = mesh(strang(sch), mat);
      const halter = new THREE.Group();
      buegel.rotation.x = Math.PI / 2;                  // lokale Länge (z) → Drehachse (y), lokales y → radial
      halter.add(buegel);
      // Schlagzahn auf dem Scheitel des Bügels
      const zahn = mesh(new THREE.BoxGeometry(r * 0.5, l * 0.18, r * 0.16), eisen);
      zahn.position.set(0, 0, r * 0.98);
      halter.add(zahn);
      halter.rotation.y = a;
      spinner.add(halter);
    }
    return { art: 'trommel', r: r * 0.16 };
  }
  if (v === 2) {
    // Schaufelrad: dicker Kern mit vier Schaufeln über die ganze Länge
    spinner.add(mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, l, 20), mat));
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const s = mesh(new THREE.BoxGeometry(r * 0.5, l * 0.96, r * 0.16), i % 2 ? eisen : blank); s.position.set(Math.cos(a) * r * 0.76, 0, Math.sin(a) * r * 0.76); s.rotation.y = -a; spinner.add(s); }
    for (const vy of [-1, 1]) { const ring = mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.004, 20), nabe); ring.position.y = vy * (l / 2 - 0.002); spinner.add(ring); }
    return { art: 'trommel', r: r * 0.55 };
  }
  // Nockenwalze: glatte Walze mit versetzten Nocken in mehreren Reihen
  spinner.add(mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, l, 24), mat));
  const reihen = Math.max(3, Math.round(d.laenge / 22));
  for (let j = 0; j < reihen; j++) for (let i = 0; i < 4; i++) {
    const a = (i + (j % 2) * 0.5) / 4 * Math.PI * 2;
    const n = mesh(new THREE.BoxGeometry(r * 0.28, l / reihen * 0.55, r * 0.3), eisen);
    n.position.set(Math.cos(a) * r * 0.86, -l / 2 + l * (j + 0.5) / reihen, Math.sin(a) * r * 0.86); n.rotation.y = -a; spinner.add(n);
  }
  return { art: 'trommel', r: r * 0.8 };
}

// Bauformen der Gelenkwaffen (part.design), im Arm-Koordinatensystem. Gelenk, Länge und Breite bleiben gleich.
// Flipper, Axt und Crusher zeichnen auch Form 0 hier.
function armVariante(g, part, v, mat) {
  const d = part.dims;
  const eisen = zahnMat(part), stahl = part.zahnFarbe ? eisen : material('#cfd4da', 'metall');
  if (part.form === 'flipper') {
    // Oberseite des Blechs bleibt bei y = D/2 (dort klebt der Waffenlack); verstärkt wird nach unten
    const L = d.laenge * MM, B = d.breite * MM, D = d.dicke * MM, l = (d.lippe || 0) * MM;
    const kante = material('#e4e8ec', 'metall');
    // Scharnier: abwechselnd Knöchel an Arm und Bot, Bolzen durch
    const scharnier = (W) => {
      for (let i = 0; i < 5; i++) { const k = zylinderX(D * 1.1 + 0.0025, W / 5 * 0.9, 12, i % 2 ? eisen : mat); k.position.x = -W / 2 + W / 5 * (i + 0.5); g.add(k); }
      const bolzen = zylinderX(0.0018, W * 1.04, 8, kante); g.add(bolzen);
    };
    // Rippen unter dem Blech (sieht man, wenn der Flipper hochgeht)
    const rippen = (W, z0, z1, n = 3, h = 0.006) => { for (let i = 0; i < n; i++) { const r = mesh(new THREE.BoxGeometry(0.003, h, z0 - z1), eisen); r.position.set(-W * 0.35 + W * 0.7 * i / (n - 1), -D / 2 - h / 2, (z0 + z1) / 2); g.add(r); } };
    const schrauben = (W, z, n) => { for (let i = 0; i < n; i++) { const sch = mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.0008, 8), eisen); sch.position.set(-W * 0.42 + W * 0.84 * i / (n - 1), D / 2 + 0.0004, z); g.add(sch); } };
    // Lippe als Keil, hinten so dick wie das Blech, vorne mit blanker Verschleißkante
    const lippe = (W, x = 0, unten = D / 2) => {
      if (l <= 0) return;
      const m = mesh(prismaGeometrie([[-L + 0.002, D / 2], [-L + 0.002, -unten], [-L - l * 0.98, -l], [-L - l, -l + 0.0015]], W), mat); m.position.x = x; g.add(m);
      const vk = mesh(prismaGeometrie([[-L - l * 0.8, -l * 0.8 + 0.0012], [-L - l * 0.8, -l * 0.8 - 0.0012], [-L - l - 0.001, -l - 0.0002], [-L - l - 0.001, -l + 0.002]], W * 1.01), kante); vk.position.x = x; g.add(vk);
    };
    if (v === 0) {
      // Schaufel: glattes Blech mit Fase vorn, Keil-Lippe, Schraubenreihe, Rippen unten
      const p = mesh(prismaGeometrie([[0.004, D / 2], [-L + D, D / 2], [-L, D / 2 - D * 0.6], [-L, -D / 2], [0.004, -D / 2]], B), mat); g.add(p);
      lippe(B);
      schrauben(B, -L * 0.18, 4); schrauben(B, -L * 0.82, 4);
      rippen(B, -L * 0.1, -L * 0.95);
      scharnier(B * 0.9);
      return true;
    }
    if (v === 1) {
      // Baggerschaufel: hohe Seitenwangen, Rückwand und fünf Reißzähne über die Lippe hinaus
      const p = mesh(new THREE.BoxGeometry(B, D, L), mat); p.position.z = -L / 2; g.add(p);
      lippe(B);
      const H = Math.min(0.032, L * 0.3);
      for (const vx of [-1, 1]) {
        const w = mesh(prismaGeometrie([[-L * 0.06, D / 2], [-L * 0.06, H * 0.9], [-L * 0.2, H], [-L * 0.92, H * 0.55], [-L - l * 0.6, -l * 0.55], [-L, D / 2]], 0.003), mat);
        w.position.x = vx * (B / 2 - 0.0015); g.add(w);
        const band = mesh(new THREE.BoxGeometry(0.0034, 0.004, L * 0.8), kante); band.position.set(vx * (B / 2 - 0.0015), H * 0.78, -L * 0.52); band.rotation.x = Math.atan2(H * 0.45, L * 0.72); g.add(band);
      }
      const ruecken = mesh(new THREE.BoxGeometry(B, H, 0.004), mat); ruecken.position.set(0, D / 2 + H / 2, -L * 0.07); g.add(ruecken);
      const oberkante = zylinderX(0.003, B * 1.02, 10, eisen); oberkante.position.set(0, D / 2 + H, -L * 0.07); g.add(oberkante);
      for (let i = 0; i < 5; i++) {
        const x = -B * 0.4 + B * 0.8 * i / 4;
        const zahn = mesh(prismaGeometrie([[-L - l * 0.5, -l * 0.5 + 0.004], [-L - l * 0.5, -l * 0.5 - 0.001], [-L - l - 0.012, -l + 0.0005], [-L - l - 0.012, -l + 0.003]], B * 0.08), kante);
        zahn.position.x = x; g.add(zahn);
      }
      scharnier(B * 0.9);
      return true;
    }
    if (v === 2) {
      // Rundschaufel (nach dem Vorbild eines Arena-Klassikers): flaches Deck, vorne eine große Rundung, die fast senkrecht
      // nach unten läuft, und ganz unten eine flache, leicht schräge Lippe, die unter den Gegner fährt.
      // Die Rundung beginnt erst knapp vor dem Blechende und wölbt sich nach vorn: Dahinter steht die Stirnwand des Chassis
      // (gut 1 cm hinter dem Blechende, oben knapp unter dem Deck) – finge die Rundung früher an, stäche die Wand durch die Nase.
      const fall = D / 2 + l;                                   // vom Deck bis zum Boden (Lippenspitze)
      const b = fall * 0.82;                                    // Höhe der Rundung, der Rest ist Lippe
      const a = Math.max(b * 0.85, 0.012);                      // Tiefe der Rundung nach vorn
      const z0 = -L + 0.004;                                    // Beginn der Rundung
      const rest = fall - b, lv = Math.max(rest / Math.tan(22 * Math.PI / 180), 0.008);
      const aussen = [[0.004, D / 2], [z0, D / 2]];
      for (let i = 1; i <= 18; i++) { const t = i / 18 * Math.PI / 2; aussen.push([z0 - a * Math.sin(t), D / 2 - b + b * Math.cos(t)]); }
      aussen.push([z0 - a - lv, -l]);
      // Innenkontur: um die Blechdicke nach innen versetzt (Normale aus den Nachbarpunkten)
      const innen = aussen.map(([z, y], i) => {
        const [z0, y0] = aussen[Math.max(0, i - 1)], [z1, y1] = aussen[Math.min(aussen.length - 1, i + 1)];
        const tz = z1 - z0, ty = y1 - y0, n = Math.hypot(tz, ty) || 1;
        return [z - (ty / n) * D, y + (tz / n) * D];
      });
      innen[0] = [0.004, -D / 2];
      // Lippe: vorne dünn auslaufen lassen
      innen[innen.length - 1] = [z0 - a - lv + 0.002, -l + 0.0012];
      g.add(mesh(prismaGeometrie([...aussen, ...innen.reverse()], B), mat));
      // Blanke Verschleißkante auf der Lippe
      const k0 = aussen[aussen.length - 2], k1 = aussen[aussen.length - 1];
      const vk = mesh(prismaGeometrie([[k0[0] + (k1[0] - k0[0]) * 0.78, k0[1] + (k1[1] - k0[1]) * 0.78 + 0.0009], [k1[0] - 0.001, k1[1] + 0.0009], [k1[0] - 0.001, k1[1] - 0.0002], [k0[0] + (k1[0] - k0[0]) * 0.78, k0[1] + (k1[1] - k0[1]) * 0.78 - 0.0005]], B * 1.01), kante);
      g.add(vk);
      // Seitenwangen unter der Rundung: Von der Seite wirkt die Nase geschlossen, nicht wie ein gebogenes Blech
      const wange = [...aussen.slice(1, -1), [z0, D / 2 - b]];
      for (const vx of [-1, 1]) { const w = mesh(prismaGeometrie(wange, 0.003), mat); w.position.x = vx * (B / 2 - 0.0015); g.add(w); }
      // Querleiste am Übergang Deck–Rundung und eine Nietreihe auf dem Deck
      const leiste = zylinderX(0.0022, B * 1.01, 10, eisen); leiste.position.set(0, D / 2, z0); g.add(leiste);
      schrauben(B, -L * 0.2, 5);
      rippen(B, -L * 0.1, z0, 3);
      scharnier(B * 0.9);
      return true;
    }
    if (v === 3) {
      // Gabel: kurzes Blech am Gelenk, Querträger, vier spitz zulaufende Zinken
      const basis = L * 0.38;
      const p = mesh(new THREE.BoxGeometry(B, D, basis), mat); p.position.z = -basis / 2; g.add(p);
      const quer = mesh(new THREE.BoxGeometry(B * 1.02, D * 2.6, 0.01), eisen); quer.position.set(0, D * 0.3, -basis); g.add(quer);
      const n = 4, zb = B / 6.5;
      for (let i = 0; i < n; i++) {
        const x = -B / 2 + zb / 2 + i * (B - zb) / (n - 1);
        const zinke = mesh(prismaGeometrie([[-basis, D / 2], [-L * 0.86, D / 2], [-L - l * 0.7, -l * 0.7], [-L - l - 0.006, -l], [-L - l * 0.6, -l - 0.0005], [-L * 0.9, -D / 2], [-basis, -D * 1.4]], zb), mat);
        zinke.position.x = x; g.add(zinke);
        const spitze = mesh(prismaGeometrie([[-L - l * 0.75, -l * 0.75 + 0.002], [-L - l - 0.006, -l], [-L - l * 0.75, -l * 0.75 - 0.003]], zb * 1.02), kante);
        spitze.position.x = x; g.add(spitze);
      }
      schrauben(B, -basis * 0.5, 5);
      scharnier(B * 0.9);
      return true;
    }
    // Klassiker: Panzerklappe über die ganze Breite (samt Rädern) mit massiver Keilnase bis zum Boden.
    // Seitenwände, Hinterdeck und Heckwand sitzen fest am Bot (siehe klassikerRumpf) – zusammen ein geschlossener Kasten.
    // Der Deckel sitzt optisch um H höher als das Blech der Physik, damit er die Räder überdeckt.
    const hu = part.huelle;
    const W = hu ? (hu.aussen + 3.5) * 2 * MM : B * 1.04, H = (hu?.heben || 0) * MM;
    const dick = D * 2.4, top = D / 2 + H;
    const deckel = mesh(prismaGeometrie([[0.003, top], [-L + 0.004, top], [-L + 0.004, top - dick], [0.003, top - dick]], W), mat); g.add(deckel);
    // Nase: voller Keil von der Deckelkante zum Boden
    const tief = Math.max(l, 0.01), vor = (tief + H) * 0.85;
    const nase = mesh(prismaGeometrie([[-L + 0.006, top], [-L - 0.004, top], [-L - vor, -tief + 0.003], [-L - vor - 0.003, -tief], [-L + 0.006, -tief]], W), mat);
    g.add(nase);
    const neig = Math.atan2(top + tief, vor);
    const vk = mesh(new THREE.BoxGeometry(W * 1.004, 0.0035, 0.012), kante); vk.rotation.x = neig; vk.position.set(0, -tief + 0.0045 + 0.004 * Math.sin(neig), -L - vor + 0.004); g.add(vk);
    // Kantenschutz entlang der Deckelkante vorn und an den Seiten, Nieten, zwei Sicken
    const vorn = mesh(new THREE.BoxGeometry(W * 1.01, 0.004, 0.006), eisen); vorn.position.set(0, top + 0.0002, -L + 0.001); g.add(vorn);
    for (const vx of [-1, 1]) {
      const seite = mesh(new THREE.BoxGeometry(0.006, 0.0035, L), eisen); seite.position.set(vx * (W / 2 - 0.0025), top + 0.0002, -L / 2); g.add(seite);
      for (let i = 0; i < 7; i++) { const niete = mesh(new THREE.SphereGeometry(0.0015, 6, 4), eisen); niete.position.set(vx * (W / 2 - 0.0025), top + 0.002, -L * (0.06 + i * 0.145)); g.add(niete); }
    }
    for (const f of [0.38, 0.68]) { const sicke = mesh(new THREE.BoxGeometry(W * 0.86, 0.0012, 0.004), eisen); sicke.position.set(0, top + 0.0004, -L * f); g.add(sicke); }
    const knoechel = new THREE.Group(); knoechel.position.y = H; g.add(knoechel);
    for (let i = 0; i < 7; i++) { const k = zylinderX(D * 1.1 + 0.0025, W / 7 * 0.9, 12, i % 2 ? eisen : mat); k.position.x = -W / 2 + W / 7 * (i + 0.5); knoechel.add(k); }
    return true;
  }
  if (part.form === 'klemme') {
    // Crusher wie im echten Bau: Arm aus Blech oder Rohr, am Ende eine gehärtete, verschraubte Wechselspitze, die nach unten
    // sticht. Alle Spitzen enden etwa gleich (vorn bei −0,85 L, unten bei −4,6 D), damit Biss und Finisher überall gleich aussehen.
    const L = d.laenge * MM, B = d.breite * MM, D = d.dicke * MM;
    const kante = material('#eef1f4', 'glanz'), dunkel = material('#3a3f45', 'eisen'), chrom = material('#e8ecef', 'glanz');
    const gummi = material('#16181b', 'gummi'), messing = material(MESSING, 'metall');
    // Stab (Zylinder) zwischen zwei Punkten
    const stab = (a, b, r, m, seg = 10) => {
      const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), l = A.distanceTo(Bv);
      const s = mesh(new THREE.CylinderGeometry(r, r, l, seg), m);
      s.position.copy(A).add(Bv).multiplyScalar(0.5);
      s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), Bv.clone().sub(A).normalize());
      g.add(s); return s;
    };
    const setze = (m, x, y, z) => (m.position.set(x, y, z), m);
    // Schraube quer durch: Schaft, Kopf und Mutter außen (Sechskant)
    const schraube = (z, y, w, r = D * 0.22) => {
      g.add(setze(zylinderX(r, w + 0.003, 8, kante), 0, y, z));
      for (const vx of [-1, 1]) { const m = zylinderX(r * 1.8, 0.0016, 6, dunkel); m.position.set(vx * (w / 2 + 0.0008), y, z); g.add(m); }
    };
    // Wechselspitze: Dreiecksklinge nach unten, blanke Schneide vorn. z0 = Ansatz hinten, w = Breite
    const wechselspitze = (w, z0 = -L * 0.7, x = 0) => {
      const k = mesh(prismaGeometrie([[z0, D * 1.4], [-L * 0.93, D * 0.5], [-L * 0.87, -D * 4.6], [z0 - L * 0.05, -D * 0.6]], w), stahl); k.position.x = x; g.add(k);
      const s = mesh(prismaGeometrie([[-L * 0.925, D * 0.2], [-L * 0.87, -D * 4.6], [-L * 0.895, -D * 2.2]], w * 1.04), kante); s.position.x = x; g.add(s);
    };
    if (v === 0) {
      // Wangenarm: zwei lasergeschnittene Seitenbleche mit Erleichterungslöchern, dazwischen Distanzhülsen und die
      // eingeklemmte Wechselspitze – so bauen die meisten echten Crusher ihren Arm
      const umriss = [];
      for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; umriss.push([Math.cos(a) * D * 2.3, Math.sin(a) * D * 2.3]); }
      umriss.reverse();
      umriss.push([-L * 0.22, -D * 1.8], [-L * 0.5, -D * 0.9], [-L * 0.76, -D * 1.0], [-L * 0.84, D * 0.2], [-L * 0.8, D * 1.4], [-L * 0.62, D * 2.2], [-L * 0.3, D * 2.7]);
      const loecher = [[-L * 0.27, D * 0.45, D * 0.95], [-L * 0.47, D * 0.5, D * 0.78], [-L * 0.64, D * 0.45, D * 0.55]];
      const xw = B * 0.3;
      for (const vx of [-1, 1]) { const w = mesh(lochPrisma(umriss, loecher, 0.003), mat); w.position.x = vx * xw; g.add(w); }
      // Deckblech hinten zwischen den Wangen und Distanzhülsen mit Schrauben
      const deck = mesh(prismaGeometrie([[D * 1.2, D * 2.3], [-L * 0.2, D * 2.65], [-L * 0.2, D * 2.05], [D * 1.2, D * 1.7]], xw * 2 - 0.003), dunkel); g.add(deck);
      for (const [z, y] of [[-L * 0.37, D * 1.9], [-L * 0.37, -D * 0.8], [-L * 0.56, D * 1.7]]) {
        g.add(setze(zylinderX(D * 0.75, xw * 2 - 0.003, 10, dunkel), 0, y, z));
        schraube(z, y, xw * 2 + 0.003);
      }
      // Spitze schmal in der Mitte, links und rechts Klemmklötze bis an die Wangen
      const sw = Math.min(D * 2, xw);
      wechselspitze(sw);
      for (const vx of [-1, 1]) {
        const klotz = mesh(prismaGeometrie([[-L * 0.7, D * 1.5], [-L * 0.83, D * 0.6], [-L * 0.84, -D * 0.6], [-L * 0.72, -D * 0.6]], xw - sw / 2 - 0.0015), dunkel);
        klotz.position.x = vx * (sw / 2 + (xw - sw / 2 - 0.0015) / 2); g.add(klotz);
      }
      schraube(-L * 0.74, D * 0.7, xw * 2 + 0.003); schraube(-L * 0.8, -D * 0.2, xw * 2 + 0.003);
      return true;
    }
    if (v === 1) {
      // Hydraulik: Kastenträger, obendrauf der Hydraulikzylinder (Rohr, verchromte Kolbenstange, Gabelköpfe) mit Schlauch,
      // vorn ein Kopfstück mit dicker Druckspitze und gehärtetem Kragen
      g.add(mesh(strang([[D * 1.8, D * 0.7, B * 0.55, D * 3.2], [-L * 0.5, D * 0.7, B * 0.5, D * 2.9], [-L * 0.78, D * 0.3, B * 0.44, D * 2.5]]), mat));
      const kopf = mesh(new THREE.BoxGeometry(B * 0.5, D * 2.8, L * 0.14), dunkel); kopf.position.set(0, D * 0.2, -L * 0.84); g.add(kopf);
      const kragen = mesh(new THREE.CylinderGeometry(D * 1.55, D * 1.55, D * 0.9, 8), stahl); kragen.position.set(0, -D * 1.6, -L * 0.85); g.add(kragen);
      const dorn = mesh(new THREE.ConeGeometry(D * 1.25, D * 3.4, 8), stahl); dorn.rotation.x = Math.PI; dorn.position.set(0, -D * 2.05 - D * 1.7, -L * 0.85); g.add(dorn);
      const sp = mesh(new THREE.ConeGeometry(D * 0.5, D * 1.35, 8), kante); sp.rotation.x = Math.PI; sp.position.set(0, -D * 4.6 + D * 0.67, -L * 0.85); g.add(sp);
      // Zylinder: hinten an einer Lasche über dem Gelenk, vorn an einer Lasche auf dem Träger
      const hinten = [0, D * 4.4, D * 1.6], vorn = [0, D * 2.9, -L * 0.56], mitte = [0, D * 3.95, -L * 0.24];
      for (const [z, y] of [[hinten[2], hinten[1]], [vorn[2], vorn[1]]]) for (const vx of [-1, 1]) {
        const lasche = mesh(prismaGeometrie([[z + D * 0.9, D * 1.9], [z + D * 0.6, y], [z - D * 0.6, y], [z - D * 0.9, D * 1.9]], 0.002), dunkel);
        lasche.position.x = vx * D * 1.0; g.add(lasche);
        g.add(setze(zylinderX(D * 0.3, D * 2.4, 8, kante), 0, y, z));
      }
      stab(hinten, mitte, D * 1.1, material('#38506b', 'metall'), 14);
      for (const p of [hinten, mitte]) { const ring = stab(p, p.map((v, i) => v + (mitte[i] - hinten[i]) * (p === hinten ? 0.12 : -0.08)), D * 1.22, dunkel, 14); ring.position.copy(new THREE.Vector3(...p).lerp(new THREE.Vector3(...(p === hinten ? mitte : hinten)), 0.05)); }
      stab(mitte, vorn, D * 0.42, chrom, 10);
      // Hydraulikschlauch vom Zylinderboden nach hinten in den Bot
      const kurve = new THREE.CatmullRomCurve3([new THREE.Vector3(D * 0.6, D * 4.6, -L * 0.02), new THREE.Vector3(D * 1.6, D * 5.6, D * 1.5), new THREE.Vector3(D * 2.2, D * 3.6, D * 4.4), new THREE.Vector3(D * 2.4, D * 0.5, D * 5.2)]);
      g.add(mesh(new THREE.TubeGeometry(kurve, 16, D * 0.32, 6), gummi));
      const nippel = mesh(new THREE.CylinderGeometry(D * 0.45, D * 0.45, D * 0.8, 6), messing); nippel.position.set(D * 0.5, D * 4.5, -L * 0.02); nippel.rotation.z = Math.PI / 2; g.add(nippel);
      return true;
    }
    if (v === 2) {
      // Fachwerk: leichter Arm aus geschweißten Rohren, zwei Seitenfachwerke mit Querrohren, Knotenbleche am Gelenk,
      // vorn ein Spitzenhalter mit dreikantiger Pyramidenspitze
      const xw = B * 0.32, r = D * 0.42;
      const T = [[D * 0.6, D * 2.3], [-L * 0.3, D * 2.6], [-L * 0.58, D * 2.0], [-L * 0.8, D * 1.0]];
      const U = [[D * 0.6, -D * 1.9], [-L * 0.3, -D * 0.9], [-L * 0.58, -D * 0.5], [-L * 0.8, -D * 0.6]];
      const P = (vx, [z, y]) => [vx * xw, y, z];
      for (const vx of [-1, 1]) {
        for (let i = 0; i < 3; i++) { stab(P(vx, T[i]), P(vx, T[i + 1]), r, mat); stab(P(vx, U[i]), P(vx, U[i + 1]), r, mat); }
        for (let i = 1; i < 4; i++) stab(P(vx, T[i]), P(vx, U[i]), r * 0.8, mat);
        for (let i = 0; i < 3; i++) stab(P(vx, U[i]), P(vx, T[i + 1]), r * 0.8, mat);
        // Knotenblech am Gelenk (hier sitzt auch der Lack)
        const auge = [];
        for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - i / 8 * Math.PI; auge.push([Math.cos(a) * D * 2.3, Math.sin(a) * D * 2.3]); }
        const blech = mesh(lochPrisma([...auge, [-L * 0.2, -D * 1.1], [-L * 0.2, D * 2.5]], [[-L * 0.11, D * 0.6, D * 0.7]], 0.0025), mat);
        blech.position.x = vx * (xw + r + 0.0012); g.add(blech);
      }
      for (const [z, y] of [...T.slice(1), ...U.slice(1)]) stab([-xw, y, z], [xw, y, z], r * 0.8, mat);
      // Spitzenhalter und Pyramidenspitze
      const halter = mesh(new THREE.BoxGeometry(xw * 2 + r * 2, D * 2.2, L * 0.1), dunkel); halter.position.set(0, D * 0.2, -L * 0.85); g.add(halter);
      const pyr = mesh(new THREE.ConeGeometry(D * 1.5, D * 3.9, 3), stahl); pyr.rotation.x = Math.PI; pyr.position.set(0, -D * 0.9 - D * 1.95, -L * 0.85); g.add(pyr);
      const sp = mesh(new THREE.ConeGeometry(D * 0.55, D * 1.4, 3), kante); sp.rotation.x = Math.PI; sp.position.set(0, -D * 4.6 + D * 0.7, -L * 0.85); g.add(sp);
      for (const vx of [-1, 1]) schraube(-L * 0.85, D * 0.2 + vx * D * 0.55, xw * 2 + r * 2);
      return true;
    }
    if (v === 3) {
      // Doppeldorn: breiter Arm, der sich vorn in zwei Zinken teilt – je eine Wechselspitze. Zwei Spitzen halten den Gegner,
      // ohne dass er sich unter dem Arm wegdreht
      g.add(mesh(strang([[0, D * 1.2, B * 0.84, D * 3], [-L * 0.48, D * 1.3, B * 0.8, D * 2.5]]), mat));
      const xz = B * 0.3;
      for (const vx of [-1, 1]) {
        const zinke = mesh(strang([[-L * 0.46, D * 1.3, B * 0.22, D * 2.5], [-L * 0.62, D * 1.3, B * 0.2, D * 2.3], [-L * 0.8, D * 0.6, B * 0.17, D * 2]]), mat);
        zinke.position.x = vx * xz; g.add(zinke);
        wechselspitze(D * 1.1, -L * 0.68, vx * xz);
        // Verstärkungsrippe oben auf der Zinke, folgt ihrem Abfall nach vorn
        const rippe = mesh(strang([[-L * 0.3, D * 2.75, D * 0.6, D * 0.5], [-L * 0.62, D * 2.6, D * 0.6, D * 0.5], [-L * 0.78, D * 1.75, D * 0.5, D * 0.4]]), dunkel);
        rippe.position.x = vx * xz; g.add(rippe);
      }
      schraube(-L * 0.6, D * 1.2, xz * 2 + B * 0.2);
      for (const z of [-L * 0.12, -L * 0.3]) schraube(z, D * 1.3, B * 0.84);
      const steg = mesh(new THREE.BoxGeometry(xz * 2 - B * 0.2, D * 1.2, D * 1.2), dunkel); steg.position.set(0, D * 1.2, -L * 0.6); g.add(steg);
      return true;
    }
    // Stachel: schlanker, kantiger Arm, vorne eine lange dreieckige Klinge mit scharfer Spitze nach unten
    g.add(mesh(strang([[0, D * 1.2, B * 0.7, D * 3], [-L * 0.55, D * 1.4, B * 0.5, D * 2.4], [-L * 0.78, D * 0.6, B * 0.36, D * 2]]), mat));
    const klinge = mesh(prismaGeometrie([[-L * 0.66, D * 1.8], [-L * 0.9, D * 0.6], [-L * 0.86, -D * 4.6], [-L * 0.74, -D * 0.6]], D * 1.1), stahl);
    g.add(klinge);
    const grat = mesh(new THREE.BoxGeometry(D * 0.6, D * 0.6, L * 0.75), eisen); grat.position.set(0, D * 2.9, -L * 0.38); g.add(grat);
    return true;
  }
  if (part.form === 'hammer') {
    const L = d.laenge * MM, K = d.kopf * MM, D = d.dicke * MM;
    // Blankes Metall spiegelt nur die dunkle Halle – Klinge und Schneide deshalb als heller, leicht glänzender Stahl
    const klinge = material('#a3aab2', 'glanz'), schneide = material('#eef1f4', 'glanz'), dunkel = material('#3a3f45', 'eisen'), gummi = material('#16181b', 'gummi');
    // Stiel: rund, Griffwicklung am Gelenk, Stahlhülse unter dem Kopf
    const stiel = mesh(new THREE.CylinderGeometry(D * 0.42, D * 0.48, L, 10), mat); stiel.rotation.x = Math.PI / 2; stiel.position.z = -L / 2; g.add(stiel);
    for (let i = 0; i < 6; i++) { const w = mesh(new THREE.CylinderGeometry(D * 0.53, D * 0.53, L * 0.035, 10), gummi); w.rotation.x = Math.PI / 2; w.rotation.z = 0.25; w.position.z = -L * (0.12 + i * 0.045); g.add(w); }
    const huelse = mesh(new THREE.CylinderGeometry(D * 0.58, D * 0.52, L * 0.12, 10), dunkel); huelse.rotation.x = Math.PI / 2; huelse.position.z = -L + K * 0.75; g.add(huelse);
    // Auge des Kopfes mit eingeschlagenem Keil oben
    const auge = (b = K * 0.95, h = K * 0.95) => {
      const a = mesh(new THREE.BoxGeometry(D * 1.6, h, b), dunkel); a.position.set(0, 0, -L); g.add(a);
      const keil = mesh(prismaGeometrie([[-L - b * 0.28, h / 2], [-L + b * 0.28, h / 2], [-L, h / 2 + 0.003]], D * 0.5), mat); g.add(keil);
      for (const vz of [-1, 1]) { const ring = mesh(new THREE.BoxGeometry(D * 1.7, h * 1.04, 0.0016), klinge); ring.position.set(0, 0, -L + vz * b * 0.42); g.add(ring); }
    };
    // Klinge mit Fase: Blattkörper bis zur Fasenlinie, davor eine dünnere, blanke Schneide. r = Richtung (−1 nach unten), s = Größe
    const blatt = (r = -1, s = 1, bart = 0.25) => {
      const n = 14, kante = [], fase = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, w = (t - 0.5) * 2;                                      // −1 hinten … 1 vorn
        const z = -L + (w * 1.1 + (w < 0 ? -bart * Math.abs(w) ** 2 : 0)) * K * s;
        const y = -(1.55 + 0.45 * (1 - w * w)) * K * s;
        kante.push([z, y]);
        fase.push([-L + (w * 0.92 + (w < 0 ? -bart * 0.8 * Math.abs(w) ** 2 : 0)) * K * s, y + 0.3 * K * s]);
      }
      const hals = [[-L + 0.36 * K * s, -0.4 * K * s], [-L - 0.36 * K * s, -0.4 * K * s]];
      const flip = (pts) => pts.map(([z, y]) => [z, r < 0 ? y : -y]);
      const koerper = [...hals, ...fase];
      g.add(mesh(prismaGeometrie(flip(r < 0 ? koerper : koerper.reverse()), D * 0.75), klinge));
      const band = [...kante, ...fase.slice().reverse()];
      g.add(mesh(prismaGeometrie(flip(r < 0 ? band : band.reverse()), D * 0.32), schneide));
    };
    if (v === 0) {
      // Axt: klassisches Bartblatt, hinten ein flacher Nacken
      auge();
      blatt(-1, 1, 0.45);
      const nacken = mesh(new THREE.BoxGeometry(D * 1.4, K * 0.5, K * 0.75), dunkel); nacken.position.set(0, K * 0.66, -L); g.add(nacken);
      return true;
    }
    if (v === 1) {
      // Vorschlaghammer: achteckiger Kopf mit gefasten Enden und leicht gewölbter Schlagfläche
      const kopf = mesh(new THREE.CylinderGeometry(K * 0.66, K * 0.66, K * 1.7, 8), dunkel); kopf.position.set(0, -K * 0.55, -L); g.add(kopf);
      const fase = mesh(new THREE.CylinderGeometry(K * 0.66, K * 0.5, K * 0.22, 8), klinge); fase.position.set(0, -K * 1.51, -L); g.add(fase);
      const flaeche = mesh(new THREE.SphereGeometry(K * 0.52, 12, 6, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), schneide); flaeche.position.set(0, -K * 1.18, -L); g.add(flaeche);
      const oben = mesh(new THREE.CylinderGeometry(K * 0.5, K * 0.66, K * 0.2, 8), klinge); oben.position.set(0, K * 0.4, -L); g.add(oben);
      for (const vy of [-0.15, -0.95]) { const band = mesh(new THREE.CylinderGeometry(K * 0.69, K * 0.69, K * 0.1, 8), mat); band.position.set(0, vy * K, -L); g.add(band); }
      return true;
    }
    if (v === 2) {
      // Eispickel: gebogene Haue mit Zahnung unten, flache Dechsel oben, Schlaufenring am Stiel
      auge(K * 0.8, K * 0.9);
      const n = 14, aussen = [], innen = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, cz = -L - K * 0.85 * t * t, cy = -K * 0.4 - K * 2 * t, w = K * 0.3 * (1 - t * 0.85) + 0.0006;
        aussen.push([cz + w, cy]);
        innen.push([cz - w - (i % 2 && i > 3 && i < n ? K * 0.11 : 0), cy]);
      }
      g.add(mesh(prismaGeometrie([...aussen, ...innen.reverse()], D * 0.55), klinge));
      const spitze = mesh(prismaGeometrie([[-L - K * 0.68, -K * 2.05], [-L - K * 0.92, -K * 2.42], [-L - K * 0.62, -K * 2.2]], D * 0.6), schneide); g.add(spitze);
      const dechsel = mesh(prismaGeometrie([[-L - K * 0.25, K * 0.42], [-L + K * 0.25, K * 0.42], [-L + K * 1.15, K * 1.25], [-L + K * 1.25, K * 1.45], [-L + K * 0.15, K * 1.5]], K * 0.9), klinge); g.add(dechsel);
      const dk = mesh(prismaGeometrie([[-L + K * 1.15, K * 1.25], [-L + K * 1.25, K * 1.45], [-L + K * 1.0, K * 1.47], [-L + K * 0.95, K * 1.28]], K * 0.92), schneide); g.add(dk);
      const ring = mesh(new THREE.TorusGeometry(D * 0.9, D * 0.15, 6, 16), dunkel); ring.position.set(0, -D * 0.6, -L * 0.55); ring.rotation.y = Math.PI / 2; g.add(ring);
      return true;
    }
    if (v === 3) {
      // Doppelaxt: zwei gleich große, mondförmige Blätter um ein langes Auge
      auge(K * 0.8, K * 0.7);
      blatt(-1, 0.95, 0);
      blatt(1, 0.95, 0);
      const dorn = mesh(new THREE.ConeGeometry(D * 0.5, K * 0.9, 6), schneide); dorn.rotation.x = -Math.PI / 2; dorn.position.set(0, 0, -L - K * 0.8); g.add(dorn);
      return true;
    }
    // Morgenstern: Stachelkugel mit Bändern, Kragen und blanken Spitzen
    const mitte = new THREE.Vector3(0, -K * 0.75, -L);
    const kugel = mesh(new THREE.SphereGeometry(K * 0.85, 18, 14), dunkel); kugel.position.copy(mitte); g.add(kugel);
    for (const rot of [0, Math.PI / 2]) { const band = mesh(new THREE.TorusGeometry(K * 0.86, K * 0.05, 6, 28), mat); band.position.copy(mitte); band.rotation.y = rot; g.add(band); }
    const kragen = mesh(new THREE.CylinderGeometry(K * 0.3, K * 0.5, K * 0.4, 10), dunkel); kragen.position.set(0, -K * 0.02, -L); g.add(kragen);
    const fib = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 22; i++) {
      const y = 1 - (i + 0.5) / 22 * 2, rr = Math.sqrt(1 - y * y), a = i * fib;
      const dir = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr);
      if (dir.y > 0.8) continue;                                                  // oben sitzt der Kragen
      const fuss = mesh(new THREE.CylinderGeometry(K * 0.16, K * 0.2, K * 0.18, 6), klinge);
      const sp = mesh(new THREE.ConeGeometry(K * 0.16, K * 0.62, 6), schneide);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      fuss.quaternion.copy(q); sp.quaternion.copy(q);
      fuss.position.copy(mitte).addScaledVector(dir, K * 0.88);
      sp.position.copy(mitte).addScaledVector(dir, K * 1.25);
      g.add(fuss, sp);
    }
    return true;
  }
  return false;
}

// Fester Rumpf zum Klassiker-Flipper: Seitenwände außen über den Rädern, Hinterdeck und Heckwand.
// Koordinaten wie der Arm (Gelenk im Ursprung); bewegt sich nicht mit.
function klassikerRumpf(part) {
  const d = part.dims, hu = part.huelle, g = new THREE.Group();
  const D = d.dicke * MM, L = d.laenge * MM;
  const mat = material(daempfe(hu.farbe || part.farbe) || '#777', 'glanz');
  const eisen = material(EISEN, 'eisen');
  const x = (hu.aussen + 2) * MM, boden = (hu.boden - part.pos[1]) * MM + 0.004, heck = (hu.hinten - part.pos[2]) * MM;
  const H = (hu.heben || 0) * MM;
  const oben = D / 2 + H - D * 2.4 - 0.0005;                                     // knapp unter der Klappe
  const vorn = -L + 0.004;
  // Seitenwände über den Rädern nur beim geschlossenen Kasten (Vollverkleidung) – sonst bleiben die Räder sichtbar
  for (const vx of hu.zu ? [-1, 1] : []) {
    const wand = mesh(prismaGeometrie([[heck, boden], [heck, oben], [vorn, oben], [vorn, boden]], 0.003), mat);
    wand.position.x = vx * x; g.add(wand);
    // Radausschnitt angedeutet: dunkle Leiste unten, Nieten oben
    const leiste = mesh(new THREE.BoxGeometry(0.0034, 0.004, heck - vorn), eisen); leiste.position.set(vx * x, boden + 0.002, (heck + vorn) / 2); g.add(leiste);
    for (let i = 0; i < 6; i++) { const niete = mesh(new THREE.SphereGeometry(0.0014, 6, 4), eisen); niete.position.set(vx * (x + 0.0016), oben - 0.004, vorn + (heck - vorn) * (0.08 + i * 0.168)); g.add(niete); }
  }
  // Hinterdeck vom Scharnier bis zum Heck, auf Höhe der Klappe
  const deck = mesh(new THREE.BoxGeometry(2 * x + 0.003, D * 2.4, heck - 0.004), mat); deck.position.set(0, D / 2 + H - D * 1.2, heck / 2 + 0.002); g.add(deck);
  const heckwand = mesh(new THREE.BoxGeometry(2 * x + 0.003, D / 2 + H - boden, 0.004), mat); heckwand.position.set(0, (D / 2 + H + boden) / 2, heck); g.add(heckwand);
  const stoss = mesh(new THREE.BoxGeometry(2 * x * 0.9, 0.006, 0.006), eisen); stoss.position.set(0, boden + 0.008, heck + 0.003); g.add(stoss);
  return g;
}

// Arm einer Gelenkwaffe im Arm-Koordinatensystem (Gelenk im Ursprung, zeigt nach -z)
export function buildArmMeshes(part) {
  RUND = !!part.rund;
  const mdef = MATERIALIEN[part.material];
  // Eingefärbte Teile sind lackiert: Blankes Metall spiegelt die Umgebung und würde die Farbe verschlucken
  const mat = material(daempfe(part.farbe) || OPTIK[part.material]?.[0] || mdef.farbe, part.finish || (part.farbe ? 'glanz' : mdef.metall ? 'metall' : 'matt'));
  const g = new THREE.Group();
  const d = part.dims;
  if ((part.design || part.form === 'flipper' || part.form === 'hammer' || part.form === 'klemme') && armVariante(g, part, part.design || 0, mat)) {
    // Bauform gewählt – nur noch das Gelenk dazu
  } else if (part.form === 'hammer') {
    // Axt: Stiel, breites Blatt mit geschwungener Schneide nach unten, hinten ein Dorn
    const L = d.laenge * MM, K = d.kopf * MM, D = d.dicke * MM;
    const stiel = mesh(new THREE.BoxGeometry(D * 0.8, D * 0.8, L), mat);
    stiel.position.z = -L / 2;
    g.add(stiel);
    const stahl = material('#cfd4da', 'metall');
    const blatt = mesh(prismaGeometrie([[-L + K * 0.45, D * 0.5], [-L - K * 0.5, D * 0.5], [-L - K * 1.15, -K * 0.9], [-L - K * 0.75, -K * 1.75], [-L, -K * 1.95], [-L + K * 0.75, -K * 1.75], [-L + K * 1.15, -K * 0.9]], D * 0.7), stahl);
    g.add(blatt);
    // Schneide heller abgesetzt
    const schneide = mesh(prismaGeometrie([[-L - K * 0.75, -K * 1.7], [-L, -K * 1.9], [-L + K * 0.75, -K * 1.7], [-L, -K * 2.05]], D * 0.25), material('#f1f3f5', 'metall'));
    g.add(schneide);
    const dorn = mesh(new THREE.ConeGeometry(D * 0.7, K * 1.1, 6), stahl);
    dorn.position.set(0, D * 0.5 + K * 0.5, -L);
    g.add(dorn);
    const zwinge = mesh(new THREE.BoxGeometry(D * 1.3, D * 1.3, K * 0.9), material(EISEN, 'eisen'));
    zwinge.position.z = -L;
    g.add(zwinge);
  } else {
    for (const t of armGeometrie({ ...part, hinten: false })) {
      if (t.punkte) {
        const p = t.punkte.map((v) => v.map((x) => x * MM));
        const b = Math.abs(p[1][0] - p[0][0]);
        g.add(mesh(prismaGeometrie([[p[0][2], p[0][1]], [p[2][2], p[2][1]], [p[4][2], p[4][1]]], b), mat));
      } else {
        const m = mesh(new THREE.BoxGeometry(...t.e.map((v) => v * MM)), mat);
        m.position.set(...t.c.map((v) => v * MM));
        g.add(m);
      }
    }
  }
  g.add(zylinderX(0.006, (d.breite || d.dicke + 10) * MM, 12, material(MESSING, 'metall')));
  return g;
}

// Waffenteile, die als einfacher Block im Bauplan stehen, aber wie das echte Ding aussehen sollen (Maße: laenge = x, hoehe = y, breite = z)
function rohrZ(r1, r2, l, mat, seg = 16) {
  const m = mesh(new THREE.CylinderGeometry(r1, r2, l, seg), mat);
  m.rotation.x = Math.PI / 2; // Achse nach z, r1 liegt hinten (+z), r2 vorne (-z)
  return m;
}
const SONDERFORM = {
  // Flammenwerfer: Brennerrohr mit Trichter, Hitzeschild, Zündflamme und Schlauch zum Tank
  duese(inner, d) {
    const l = d.breite * MM, r = d.hoehe * MM * 0.3;
    const stahl = material('#3a3e44', 'eisen'), blau = material('#5b6f8f', 'metall');
    inner.add(rohrZ(r, r, l * 0.8, stahl));
    const trichter = rohrZ(r * 0.9, r * 2.1, l * 0.36, blau, 14);
    trichter.position.z = -l * 0.5;
    const schild = mesh(new THREE.BoxGeometry(r * 3.4, r * 0.3, l * 0.5), material('#22262b', 'eisen'));
    schild.position.set(0, r * 1.5, -l * 0.1);
    for (const vz of [-0.25, 0, 0.25]) { const ring = rohrZ(r * 1.25, r * 1.25, 0.003, blau); ring.position.z = vz * l; inner.add(ring); }
    const flamme = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffb347', emissive: '#ff6a14', emissiveIntensity: 2.4 }));
    flamme.position.set(0, -r * 1.2, -l * 0.62);
    const zuender = mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, r * 1.6, 6), stahl);
    zuender.position.set(0, -r * 0.9, -l * 0.5);
    const schlauch = mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, l * 0.9, 8), material('#15171a', 'matt'));
    schlauch.rotation.x = Math.PI / 2 - 0.35;
    schlauch.position.set(r * 1.2, -r * 0.2, l * 0.75);
    const griff = mesh(new THREE.BoxGeometry(r * 3, r * 2.2, l * 0.2), stahl);
    griff.position.set(0, -r * 1.1, l * 0.3);
    inner.add(trichter, schild, flamme, zuender, schlauch, griff);
  },
  // Bolzenkanone: langes Rohr mit dickem Verschluss, Mündungsbremse und Bändern
  kanonenrohr(inner, d, part) {
    const l = d.breite * MM, r = d.laenge * MM * 0.36;
    const stahl = material('#3a3e44', 'eisen'), dunkel = material('#22262b', 'eisen');
    const rohr = rohrZ(r * 1.05, r * 0.82, l * 1.1, stahl, 18);
    rohr.position.z = -l * 0.12;
    const verschluss = rohrZ(r * 1.7, r * 1.55, l * 0.34, dunkel, 18);
    verschluss.position.z = l * 0.36;
    const kappe = mesh(new THREE.SphereGeometry(r * 1.7, 14, 8), dunkel);
    kappe.position.z = l * 0.53; kappe.scale.z = 0.55;
    const bremse = rohrZ(r * 1.45, r * 1.45, l * 0.13, dunkel, 12);
    bremse.position.z = -l * 0.66;
    const loch = new THREE.Mesh(new THREE.CircleGeometry(r * 0.62, 14), new THREE.MeshBasicMaterial({ color: '#050607' }));
    loch.position.z = -l * 0.727; loch.rotation.y = Math.PI;
    for (const vz of [0.1, -0.2]) { const band = rohrZ(r * 1.22, r * 1.22, l * 0.05, material(daempfe(part.farbe) || KUPFER, 'glanz'), 18); band.position.z = vz * l; inner.add(band); }
    const visier = mesh(new THREE.BoxGeometry(r * 0.3, r * 0.9, r * 0.3), dunkel);
    visier.position.set(0, r * 1.5, -l * 0.6);
    inner.add(rohr, verschluss, kappe, bremse, loch, visier);
  },
  // Aufrichter: Klappe mit Scharnier an der Hinterkante, die beim Aufrichten nach oben schwenkt (userData.aufrichter.setze(winkel)).
  // Je Stufe eine eigene Mechanik: I ein Servo-Arm, II zwei Arme mit Querstrebe, III Lochplatte mit Druckluftzylinder, IV Schaufel mit Federn.
  aufrichter(inner, d, part) {
    const st = part.aufStufe || 1;
    const W = d.laenge, H = d.hoehe, Z = d.breite;
    const L = Math.max(Z, 42);                      // Klappenlänge nach vorn (bei der Querlage länger als der Block)
    const farbe = daempfe(part.farbe) || '#2b2d31';
    const lack = material(farbe, 'glanz'), stahl = material('#3a3e44', 'eisen'), blank = material(MESSING, 'metall');
    const gummi = material('#141516', 'matt'), signal = material(KUPFER, 'glanz');
    const box = (x, y, z, m, px = 0, py = 0, pz = 0, ziel = inner) => {
      const b = mesh(new THREE.BoxGeometry(x * MM, y * MM, z * MM), m);
      b.position.set(px * MM, py * MM, pz * MM);
      ziel.add(b);
      return b;
    };
    const unten = -H / 2, hz = Z / 2 - 3, hy = unten + 4;  // Scharnierachse (quer, x) hinten über der Grundplatte
    // Grundplatte und Scharnierböcke
    box(W * 0.9, 2, L, stahl, 0, unten + 1, Z / 2 - L / 2);
    for (const vx of [-1, 1]) box(4, 6, 6, stahl, vx * (W * 0.45 - 2), unten + 4, hz);
    const achse = zylinderX(1.4 * MM, W * 0.9 * MM, 10, blank);
    achse.position.set(0, hy * MM, hz * MM);
    inner.add(achse);
    // Die Klappe: alles darin liegt nach vorn (-z) vom Scharnier aus
    const klappe = new THREE.Group();
    klappe.position.set(0, hy * MM, hz * MM);
    inner.add(klappe);
    const k = (x, y, z, m, px, py, pz) => box(x, y, z, m, px, py, pz, klappe);
    // Gestänge zwischen einem festen Punkt auf der Grundplatte und einem Punkt an der Klappe (Zylinder, Federn)
    const gestaenge = [];
    const strebe = (geo, m, fest, anKlappe, festLaenge = 0) => {
      const s = mesh(geo, m);
      inner.add(s);
      gestaenge.push({ s, fest: new THREE.Vector3(...fest).multiplyScalar(MM), an: new THREE.Vector3(...anKlappe).multiplyScalar(MM), festLaenge: festLaenge * MM });
      return s;
    };
    const Y = new THREE.Vector3(0, 1, 0);
    if (st <= 2) {
      // Servo-Arme: schmale Hebel aus Lack, Gummifuß an der Spitze, Servo neben dem Drehpunkt
      const xs = st === 1 ? [0] : [-W * 0.32, W * 0.32];
      const b = st === 1 ? 5 : 6;
      for (const x of xs) {
        k(b, 3, L - 4, lack, x, 1, -(L - 4) / 2);
        k(b + 6, 4, 6, gummi, x, 0.5, -(L - 3));
        box(9, 7, 11, stahl, x + (x > 0 ? -1 : 1) * (b / 2 + 5.5), unten + 5.5, hz - 4);
        box(9.2, 1.4, 11.2, signal, x + (x > 0 ? -1 : 1) * (b / 2 + 5.5), unten + 8, hz - 4);
      }
      if (st === 2) k(W * 0.64 + 6, 3, 5, lack, 0, 1, -(L - 9));
    } else if (st === 3) {
      // Lochplatte auf zwei Rippen, darunter der Druckluftzylinder
      const platte = mesh(lochQuader(W * 0.86 * MM, 2.5 * MM, L * MM), material(farbe, 'glanz', false, 'waben'));
      platte.position.set(0, 1.5 * MM, -L / 2 * MM);
      klappe.add(platte);
      for (const vx of [-1, 1]) k(3, 3, L * 0.9, stahl, vx * W * 0.3, -0.5, -L * 0.47);
      k(W * 0.86, 3, 3, gummi, 0, 2, -L + 1.5);
      const lz = L * 0.42;
      strebe(new THREE.CylinderGeometry(3.4 * MM, 3.4 * MM, 1, 14), stahl, [0, unten + 4, hz - L * 0.95], [0, -1.5, -L * 0.42], lz);
      strebe(new THREE.CylinderGeometry(1.6 * MM, 1.6 * MM, 1, 10), blank, [0, unten + 4, hz - L * 0.95], [0, -1.5, -L * 0.42]);
      box(5, 5, 8, signal, W * 0.2, unten + 4.5, hz - L * 0.95);   // Ventil
    } else {
      // Katapult-Schaufel: dicke Platte mit hochgezogener Lippe und Warnstreifen, zwei Zugfedern darunter
      k(W * 0.95, 4, L, lack, 0, 1, -L / 2);
      k(W * 0.95, 8, 3.5, lack, 0, 4, -L + 1.75);
      for (let i = 0; i < 5; i++) k(W * 0.95 / 10, 4.2, 0.6, signal, -W * 0.95 / 2 + W * 0.95 / 10 * (2 * i + 0.5), 1, -L * 0.25);
      const kurve = new THREE.CatmullRomCurve3(Array.from({ length: 73 }, (_, i) => {
        const a = i / 72 * Math.PI * 2 * 9;
        return new THREE.Vector3(Math.cos(a) * 2.6 * MM, i / 72 - 0.5, Math.sin(a) * 2.6 * MM);
      }));
      const feder = new THREE.TubeGeometry(kurve, 220, 0.55 * MM, 5);
      for (const vx of [-1, 1]) strebe(feder, blank, [vx * W * 0.3, unten + 2, hz - L * 0.55], [vx * W * 0.3, -1, -L * 0.55]);
      box(10, 5, 6, stahl, 0, unten + 4.5, hz - L * 0.85);          // Klinke
    }
    const setze = (winkel) => {
      klappe.rotation.x = winkel;
      klappe.updateMatrix();
      for (const g of gestaenge) {
        const ziel = g.an.clone().applyMatrix4(klappe.matrix);
        const r = ziel.clone().sub(g.fest), len = Math.max(r.length(), 1e-4);
        const l = g.festLaenge ? Math.min(g.festLaenge, len) : len;
        g.s.quaternion.setFromUnitVectors(Y, r.normalize());
        g.s.position.copy(g.fest).addScaledVector(r, l / 2);
        g.s.scale.set(1, l, 1);
      }
    };
    setze(0);
    return { aufrichter: { setze, stufe: st } };
  },
  // Lafette: Grundplatte und zwei Wangen, zwischen denen das Rohr liegt
  lafette(inner, d) {
    const x = d.laenge * MM, y = d.hoehe * MM, z = d.breite * MM;
    const stahl = material('#4b4f55', 'eisen');
    inner.add(mesh(new THREE.BoxGeometry(x, y * 0.4, z), stahl));
    for (const vx of [-1, 1]) {
      const wange = mesh(prismaGeometrie([[-z / 2, -y * 0.3], [z / 2, -y * 0.3], [z / 2, y * 1.6], [0, y * 1.6]], x * 0.14), stahl);
      wange.position.x = vx * x * 0.43;
      inner.add(wange);
    }
  },
};

// ---------- Deko: Aufkleber, Lackierungen, Wand-, Rad- und Waffenschmuck ----------
const hell = (hex) => { const c = new THREE.Color(hex); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
const kontrast = (hex) => (hell(hex) > 0.45 ? '#111214' : '#f5f5f0');
const mischen = (a, b, t) => `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;
const texturCache = new Map();
function canvasTextur(key, w, h, malen) {
  if (texturCache.has(key)) return texturCache.get(key);
  if (texturCache.size > 120) { for (const t of texturCache.values()) t.dispose(); texturCache.clear(); }
  const c = document.createElement('canvas');
  c.width = Math.max(16, Math.round(w)); c.height = Math.max(16, Math.round(h));
  malen(c.getContext('2d'), c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  texturCache.set(key, tex);
  return tex;
}
// Aufkleber-Material: liegt knapp über der Fläche und schreibt keine Tiefe, damit nichts flimmert
function aufkleberMat(tex, glanz = 0.5) {
  return new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.04, depthWrite: false, roughness: glanz, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide });
}
const aufkleber = (geo, tex, glanz) => { const m = new THREE.Mesh(geo, aufkleberMat(tex, glanz)); m.renderOrder = 2; m.receiveShadow = true; return m; };

// Motive auf einem 100er-Raster (ox, oy = linke obere Ecke, s = Kantenlänge)
function motivMalen(x, motiv, ox, oy, s, farbe, kontur) {
  const P = (a, b) => [ox + a * s / 100, oy + b * s / 100];
  const pfad = (punkte) => { x.beginPath(); punkte.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](...P(a, b))); x.closePath(); };
  const fuellen = (f = farbe) => { if (kontur) { x.lineWidth = s * 0.09; x.strokeStyle = kontur; x.lineJoin = 'round'; x.stroke(); } x.fillStyle = f; x.fill(); };
  switch (motiv) {
    case 'blitz': pfad([[58, 2], [16, 58], [44, 58], [32, 98], [86, 36], [56, 36], [72, 2]]); fuellen(); break;
    case 'herz':
      x.beginPath(); x.moveTo(...P(50, 92));
      x.bezierCurveTo(...P(8, 62), ...P(2, 30), ...P(26, 14)); x.bezierCurveTo(...P(40, 6), ...P(50, 18), ...P(50, 28));
      x.bezierCurveTo(...P(50, 18), ...P(60, 6), ...P(74, 14)); x.bezierCurveTo(...P(98, 30), ...P(92, 62), ...P(50, 92)); x.closePath(); fuellen(); break;
    case 'stern': pfad(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 48; return [50 + Math.cos(a) * r, 54 + Math.sin(a) * r]; })); fuellen(); break;
    case 'flamme':
      x.beginPath(); x.moveTo(...P(50, 98));
      x.bezierCurveTo(...P(14, 96), ...P(10, 60), ...P(30, 38)); x.bezierCurveTo(...P(30, 54), ...P(40, 58), ...P(44, 52));
      x.bezierCurveTo(...P(34, 30), ...P(48, 12), ...P(60, 2)); x.bezierCurveTo(...P(58, 22), ...P(90, 42), ...P(86, 70));
      x.bezierCurveTo(...P(84, 88), ...P(70, 98), ...P(50, 98)); x.closePath(); fuellen();
      x.beginPath(); x.moveTo(...P(50, 92)); x.bezierCurveTo(...P(32, 90), ...P(30, 70), ...P(44, 60)); x.bezierCurveTo(...P(46, 70), ...P(54, 72), ...P(56, 62));
      x.bezierCurveTo(...P(70, 72), ...P(70, 90), ...P(50, 92)); x.closePath(); x.fillStyle = mischen(farbe, '#ffe066', 0.7); x.fill(); break;
    case 'schaedel':
      x.beginPath(); x.arc(...P(50, 42), s * 0.34, 0, Math.PI * 2); x.rect(...P(32, 58), s * 0.36, s * 0.3); fuellen();
      x.fillStyle = '#111214';
      for (const a of [36, 64]) { x.beginPath(); x.ellipse(...P(a, 44), s * 0.1, s * 0.11, 0, 0, Math.PI * 2); x.fill(); }
      pfad([[50, 56], [45, 66], [55, 66]]); x.fill();
      for (const a of [39, 47, 55, 63]) x.fillRect(...P(a - 1.5, 74), s * 0.03, s * 0.12);
      break;
    case 'zielscheibe':
      [48, 36, 24, 12].forEach((r, i) => { x.beginPath(); x.arc(...P(50, 50), s * r / 100, 0, Math.PI * 2); if (!i && kontur) { x.lineWidth = s * 0.08; x.strokeStyle = kontur; x.stroke(); } x.fillStyle = i % 2 ? '#f5f5f0' : farbe; x.fill(); });
      break;
    case 'krone': pfad([[8, 34], [28, 56], [50, 18], [72, 56], [92, 34], [84, 84], [16, 84]]); fuellen();
      x.fillStyle = '#c8322b'; for (const a of [30, 50, 70]) { x.beginPath(); x.arc(...P(a, 72), s * 0.05, 0, Math.PI * 2); x.fill(); } break;
  }
}
// Hot-Rod-Flammen: Zungen, die von links nach rechts auslaufen
function flammenMalen(x, w, h, farbe, kontur, spiegeln = false) {
  x.save();
  if (spiegeln) { x.translate(w, 0); x.scale(-1, 1); }
  const zungen = [[0.22, 0.2, 0.78], [0.42, 0.22, 0.98], [0.62, 0.2, 0.86], [0.8, 0.16, 0.6]];
  const zunge = (yy, th, len, f) => {
    const y = yy * h, t = th * h, l = len * w;
    x.beginPath(); x.moveTo(0, y - t);
    x.bezierCurveTo(l * 0.35, y - t * 1.3, l * 0.7, y - t * 0.1, l, y - t * 0.9);
    x.bezierCurveTo(l * 0.72, y + t * 0.25, l * 0.4, y + t * 1.1, 0, y + t); x.closePath();
    x.fillStyle = f; x.fill();
  };
  if (kontur) { x.save(); x.lineWidth = h * 0.08; x.strokeStyle = kontur; x.lineJoin = 'round'; for (const [y, t, l] of zungen) { zunge(y, t, l, 'transparent'); x.stroke(); } x.restore(); }
  for (const [y, t, l] of zungen) zunge(y, t, l, farbe);
  for (const [y, t, l] of zungen) zunge(y, t * 0.45, l * 0.62, mischen(farbe, '#ffe066', 0.75));
  x.restore();
}

// Tattoo: freier Text mit Schrift, Motiv und Kontur. Liefert Textur und Seitenverhältnis (Breite / Höhe)
export function tattooTextur(t, farbe) {
  if (t.bild) return stickerTextur(t);
  const schrift = TATTOO_SCHRIFTEN[t.schrift] || TATTOO_SCHRIFTEN.block;
  const H = 160, groesse = Math.round(H * 0.66);
  const font = `${schrift.kursiv ? 'italic ' : ''}${groesse}px ${schrift.css}`;
  const geladen = typeof document !== 'undefined' && document.fonts?.check ? document.fonts.check(font) : true;
  const text = String(t.text || '').trim().slice(0, 24);
  const motiv = TATTOO_MOTIVE[t.motiv] && t.motiv !== 'keins' ? t.motiv : null;
  const band = ['flammen', 'streifen', 'karo'].includes(motiv);
  const kontur = t.kontur ? kontrast(farbe) : null;
  const mess = document.createElement('canvas').getContext('2d');
  mess.font = font;
  const tb = text ? Math.ceil(mess.measureText(text).width) + 24 : 0;
  const pad = 12, icon = motiv && !band ? H - 2 * pad : 0;
  let w = band ? Math.max(tb + 2 * pad, H * 3.4) : tb + icon + (tb && icon ? 10 : 0) + 2 * pad;
  if (!text && !motiv) w = H; // leer: nichts zu sehen, aber gültige Fläche
  w = Math.min(w, H * 9);
  const key = `tattoo|${text}|${t.schrift}|${motiv}|${t.kontur}|${farbe}|${geladen}`;
  const tex = canvasTextur(key, w, H, (x, W) => {
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    if (band) {
      if (motiv === 'flammen') flammenMalen(x, W, H, farbe, kontur);
      else if (motiv === 'streifen') {
        for (const y of [0.18, 0.6]) { if (kontur) { x.lineWidth = 8; x.strokeStyle = kontur; x.strokeRect(4, y * H, W - 8, H * 0.22); } x.fillStyle = farbe; x.fillRect(4, y * H, W - 8, H * 0.22); }
      } else {
        const n = 4, q = H / n;
        for (let i = 0; i * q < W; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? farbe : '#111214'; x.fillRect(i * q, j * q, q + 0.5, q + 0.5); }
      }
    } else if (motiv) motivMalen(x, motiv, pad, pad, icon, farbe, kontur);
    if (!text) return;
    x.font = font;
    const fuell = band ? kontrast(farbe) : farbe, rand = band ? (motiv === 'karo' ? farbe : '#111214') : kontur;
    const tx = band ? (W - tb) / 2 + 12 : pad + icon + (icon ? 10 : 0) + 12;
    const maxB = W - tx - 6;
    if (rand) { x.lineWidth = groesse * 0.16; x.strokeStyle = rand; x.strokeText(text, tx, H / 2 + 4, maxB); }
    x.fillStyle = fuell; x.fillText(text, tx, H / 2 + 4, maxB);
  });
  return { tex, verhaeltnis: tex.image.width / tex.image.height };
}

// Selbstgemachter Sticker aus einem hochgeladenen PNG (Data-URL). Mit Kontur bekommt er einen weißen Stanzrand wie ein
// echter Aufkleber. Das Bild lädt asynchron – die Textur wird nachgemalt, sobald es da ist (Seitenverhältnis steht schon fest).
const stickerBilder = new Map();
export function stickerBildLaden(src) {
  if (stickerBilder.has(src)) return stickerBilder.get(src);
  const img = new Image();
  const fertig = new Promise((ok) => { img.onload = () => ok(img); img.onerror = () => ok(null); });
  img.src = src;
  const e = { img, fertig };
  stickerBilder.set(src, e);
  return e;
}
const stickerTexturen = new Map();
function stickerTextur(t) {
  const rand = t.kontur !== false;
  const key = `${rand}|${t.bild}`;
  // Sticker sind immer quadratisch (1:1); ältere, nicht quadratische Bilder sitzen mittig darin
  const verhaeltnis = 1, bildFormat = (t.bildB || 1) / (t.bildH || 1);
  if (stickerTexturen.has(key)) return { tex: stickerTexturen.get(key), verhaeltnis };
  if (stickerTexturen.size > 40) { for (const x of stickerTexturen.values()) x.dispose(); stickerTexturen.clear(); }
  const H = 256, W = Math.max(16, Math.round(H * verhaeltnis));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  stickerTexturen.set(key, tex);
  const malen = (img) => {
    const x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    const r = rand ? Math.round(H * 0.045) : 0;
    const innen = W - 2 * (r + 2);
    const bw = bildFormat >= 1 ? innen : innen * bildFormat, bh = bildFormat >= 1 ? innen / bildFormat : innen;
    const bx = (W - bw) / 2, by = (H - bh) / 2;
    if (rand) {
      // Stanzrand: Silhouette des Bildes in alle Richtungen versetzt weiß stempeln, dann das Bild darüber
      const s = document.createElement('canvas');
      s.width = W; s.height = H;
      const sx = s.getContext('2d');
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; sx.drawImage(img, bx + Math.cos(a) * r, by + Math.sin(a) * r, bw, bh); }
      sx.drawImage(img, bx, by, bw, bh);
      sx.globalCompositeOperation = 'source-in';
      sx.fillStyle = '#f7f7f2';
      sx.fillRect(0, 0, W, H);
      x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 3;
      x.drawImage(s, 0, 0);
      x.shadowBlur = 0;
    }
    x.drawImage(img, bx, by, bw, bh);
    tex.needsUpdate = true;
  };
  // tex.userData.gemalt: erfüllt, sobald das Bild auf der Textur ist (für Vorschauen und Standbilder); danach steht fertig auf true
  tex.userData.gemalt = stickerBildLaden(t.bild).fertig.then((i) => { if (i) malen(i); tex.userData.fertig = true; });
  return { tex, verhaeltnis };
}


// Waffenlack auf Rotoren und Gelenkarmen anbringen. Leuchtkante ist Geometrie, alles andere ein Aufkleber
// Bemalbare Flächen eines Waffenarms (m, im Arm-Raum)
function armFlaechen(part) {
  // Fläche je Armform: Flipper und Heber oben auf dem Blech, Axt und Crusher seitlich am Blatt
  const d = part.dims || {};
  let flaechen = [];
  if (part.form === 'hammer') {
    const L = d.laenge * MM, K = d.kopf * MM, D = d.dicke * MM;
    flaechen = [-1, 1].map((v) => ({ b: K * 1.7, h: K * 1.5, pos: [v * (D * 0.35 + 0.0004), -K * 0.85, -L], rotY: v * Math.PI / 2, achse: 'x' }));
  } else if (part.form === 'klemme') {
    const L = d.laenge * MM, B = d.breite * MM, D = d.dicke * MM;
    // Seitenfläche je Bauform: [halbe Breite, Mitte y, Mitte z, Länge, Höhe]
    const [x, y, z, b, h] = [
      [B * 0.3 + 0.0015, D * 0.35, -L * 0.11, L * 0.17, D * 2.6],   // Wangenarm: Seitenblech hinter dem ersten Loch
      [B * 0.265, D * 0.7, -L * 0.3, L * 0.38, D * 2.4],          // Hydraulik: Kastenträger
      [B * 0.32 + D * 0.42 + 0.0025, D * 0.3, -L * 0.07, L * 0.15, D * 2.8], // Fachwerk: Knotenblech am Gelenk
      [B * 0.42, D * 1.25, -L * 0.22, L * 0.34, D * 2.2],         // Doppeldorn
      [B * 0.34, D * 1.3, -L * 0.25, L * 0.32, D * 2.2],          // Stachel
    ][Math.max(0, Math.min(4, part.design || 0))];
    flaechen = [-1, 1].map((v) => ({ b, h, pos: [v * (x + 0.0004), y, z], rotY: v * Math.PI / 2, achse: 'x' }));
  } else {
    const q = armGeometrie({ ...part, hinten: false })[0];
    const hoch = part.form === 'flipper' && part.design === 4 ? (part.huelle?.heben || 0) * MM : 0;
    if (q?.e) flaechen = [{ b: q.e[0] * MM * 0.86, h: q.e[2] * MM * 0.86, pos: [q.c[0] * MM, (q.c[1] + q.e[1] / 2) * MM + 0.0004 + hoch, q.c[2] * MM], liegend: true }];
  }
  return flaechen;
}


// Was danach in ziel landet, ist Deko (die Blaupausen-Modelle lassen ihr das echte Aussehen, statt sie in der Sektionsfarbe zu zeichnen)
function dekoMarkieren(ziel, anbringen) {
  const vorher = ziel.children.length;
  anbringen();
  ziel.children.slice(vorher).forEach((o) => o.traverse((x) => { x.userData.deko = true; }));
}

// Drehkörper um die Radachse (x): Profil als [Radius, Lage auf der Achse] in m
function drehkoerperX(punkte, mat, segmente = 40) {
  const m = mesh(new THREE.LatheGeometry(punkte.map(([a, b]) => new THREE.Vector2(a, b)), segmente), mat);
  m.rotation.z = Math.PI / 2;
  return m;
}

// Bauformen der Reifen (part.design, nur Optik – Grip, Durchmesser und Breite bleiben gleich).
// Gibt die Reifenstärke t und die Lage der Außenflanke (Anteil der Breite) zurück, an der die Räder-Deko sitzt.
function reifenBauen(radGruppe, part, r, w) {
  const form = part.design || 0;
  const farbe = part.farbe || '#17181a';
  const gummi = material(farbe, 'gummi'), glatt = material(farbe, 'matt');
  const felgeMat = material(part.felge || '#d5d9de', part.felge ? 'glanz' : 'metall'), eisen = material(EISEN, 'eisen');
  const t = Math.min(w / 2, r * 0.26);
  const nabe = (breite = 1.04, rn = r * 0.2, ecken = 8) => radGruppe.add(zylinderX(rn, w * breite, ecken, nabeMat(part, eisen)));
  // Speiche, Stollen, Walze: um die Achse gedreht, dann entlang der lokalen y-Achse nach außen geschoben
  const rundum = (m, winkel, abstand, dx = 0) => { m.rotation.x = winkel; m.translateY(abstand); m.position.x += dx; radGruppe.add(m); return m; };
  switch (form) {
    case 1: {
      // Stollen: Geländereifen mit groben, versetzten Profilklötzen
      radGruppe.add(zylinderX(r - t * 0.55, w * 0.94, 28, gummi));
      const n = 14, klotz = 2 * Math.PI * r / n * 0.55;
      for (let i = 0; i < n; i++) rundum(mesh(new THREE.BoxGeometry(w * 0.44, t * 0.62, klotz), glatt), i * 2 * Math.PI / n, r - t * 0.31, (i % 2 ? 1 : -1) * w * 0.24);
      radGruppe.add(zylinderX(r - 1.6 * t, w * 0.98, 16, felgeMat));
      nabe(1.06);
      return { t, flanke: 0.5 };
    }
    case 2: {
      // Slick: glatter Rennreifen mit runder Schulter, tiefe Felge und ein Streifen auf der Flanke
      const s = t * 0.32, innen = r - 1.6 * t, h = w / 2;
      radGruppe.add(drehkoerperX([[innen, -h], [r - s, -h], [r - s * 0.3, -h + s * 0.3], [r, -h + s], [r, h - s], [r - s * 0.3, h - s * 0.3], [r - s, h], [innen, h]], glatt));
      for (const v of [-1, 1]) {
        const streifen = new THREE.Mesh(new THREE.RingGeometry(r - t * 0.8, r - t * 0.62, 40), material(part.felge || '#d5d9de', 'glanz'));
        streifen.rotation.y = v * Math.PI / 2; streifen.position.x = v * h * 1.004;
        radGruppe.add(streifen);
      }
      radGruppe.add(zylinderX(innen, w * 0.8, 20, felgeMat));
      for (let i = 0; i < 6; i++) for (const v of [-1, 1]) rundum(mesh(new THREE.BoxGeometry(0.0015, innen * 0.8, innen * 0.16), felgeMat), i * Math.PI / 3, innen * 0.5, v * w * 0.41);
      nabe(0.9, r * 0.17);
      return { t, flanke: 0.43 };
    }
    case 3: {
      // Vollgummi: dicker, glatter Kampfrad-Klotz ohne sichtbare Felge, nur eine Sechskantnabe
      const s = t * 0.55, h = w / 2, innen = r * 0.3;
      radGruppe.add(drehkoerperX([[innen, -h], [r - s, -h], [r - s * 0.25, -h + s * 0.25], [r, -h + s], [r, h - s], [r - s * 0.25, h - s * 0.25], [r - s, h], [innen, h]], glatt));
      radGruppe.add(zylinderX(innen, w * 1.02, 6, felgeMat));
      nabe(1.1, r * 0.12, 6);
      return { t, flanke: 0.5 };
    }
    case 4: {
      // Speiche: schmaler Reifen auf Felgenring, gekreuzte Speichen zur Nabe
      const ts = t * 0.62, rf = r - 2 * ts;
      const reifen = mesh(new THREE.TorusGeometry(r - ts, ts, 12, 36), gummi);
      reifen.rotation.y = Math.PI / 2; reifen.scale.z = w * 0.72 / (2 * ts);
      radGruppe.add(reifen);
      radGruppe.add(zylinderX(rf, w * 0.52, 32, felgeMat));
      const n = 10, rn = r * 0.16, dicke = Math.max(0.0005, r * 0.025);
      for (let i = 0; i < n; i++) {
        const v = i % 2 ? 1 : -1;
        const speiche = mesh(new THREE.CylinderGeometry(dicke, dicke, rf - rn, 5), felgeMat);
        speiche.rotation.z = -v * 0.12;
        rundum(speiche, i * 2 * Math.PI / n, rn + (rf - rn) / 2, v * w * 0.2);
      }
      radGruppe.add(zylinderX(rn, w * 0.7, 12, felgeMat));
      nabe(0.86, r * 0.1);
      return { t: ts, flanke: 0.36 };
    }
    case 5: {
      // Walzenrad: schräge Rollen zwischen zwei Seitenscheiben (Mecanum-Look)
      const rr = r * 0.19, n = 12, lang = Math.min(w * 1.1, 2 * Math.PI * (r - rr) / n * 1.55);
      const walze = new THREE.LatheGeometry([[rr * 0.55, -lang / 2], [rr * 0.88, -lang / 4], [rr, 0], [rr * 0.88, lang / 4], [rr * 0.55, lang / 2]].map(([a, b]) => new THREE.Vector2(a, b)), 14);
      const schraeg = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 1).normalize());
      for (let i = 0; i < n; i++) {
        const halter = new THREE.Group();
        const m = mesh(walze, glatt); m.quaternion.copy(schraeg); halter.add(m);
        rundum(halter, i * 2 * Math.PI / n, r - rr);
      }
      for (const v of [-1, 1]) { const scheibe = zylinderX(r - rr * 1.25, w * 0.09, 24, felgeMat); scheibe.position.x = v * w * 0.47; radGruppe.add(scheibe); }
      radGruppe.add(zylinderX(r * 0.5, w * 0.9, 16, eisen));
      nabe(1.12);
      return { t: rr * 1.3, flanke: 0.52 };
    }
    default: {
      // Profil: Gummireifen mit Querrillen, heller Felge und Nabe
      const reifen = mesh(new THREE.TorusGeometry(r - t, t, 12, 36), gummi);
      reifen.rotation.y = Math.PI / 2;
      reifen.scale.z = w / (2 * t);
      radGruppe.add(reifen);
      radGruppe.add(zylinderX(r - 1.6 * t, w * 0.82, 16, felgeMat));
      nabe();
      return { t, flanke: 0.41 };
    }
  }
}

// Felgen-Bauformen (part.felgeDesign, siehe FELGEN_FORMEN): eine flache Felge auf beiden Flanken, in Felgenfarbe.
// Gezeichnet in der Radebene (y/z), Dicke entlang der Achse x.
function felgeBauen(radGruppe, part, r, w, t, flanke) {
  const v = part.felgeDesign || 0;
  if (!v) return;
  const R = Math.max(r * 0.35, r - 1.6 * t), D = Math.max(0.0015, R * 0.07);
  const mat = material(part.felge || '#d5d9de', part.felge ? 'glanz' : 'metall'), dunkel = material('#1e2126', 'matt');
  // Kreis als Vieleck mit fester Umlaufrichtung (außen gegen, Loch mit dem Uhrzeigersinn), Mitte (cx, cy)
  const kreis = (rad, n = 40, ziel = new THREE.Path(), dreh = false, cx = 0, cy = 0) => {
    for (let i = 0; i <= n; i++) { const a = (dreh ? -1 : 1) * i / n * Math.PI * 2, x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad; i ? ziel.lineTo(x, y) : ziel.moveTo(x, y); }
    return ziel;
  };
  // Fläche (Umriss + Löcher) als dünne Platte, senkrecht zur Achse
  const platte = (form, dicke = D) => {
    const geo = new THREE.ExtrudeGeometry(form, { depth: dicke, bevelEnabled: false, curveSegments: 24 });
    geo.translate(0, 0, -dicke / 2);
    // Als schlichte Geometrie: sonst legt kontur() die Prisma-Kontur (für gespiegelte Profile) schwarz über die Fläche
    const m = mesh(new THREE.BufferGeometry().copy(geo), mat); m.rotation.y = Math.PI / 2; return m;
  };
  const ring = (aussen, innen) => { const f = new THREE.Shape(); kreis(aussen, 48, f); f.holes.push(kreis(innen, 48, new THREE.Path(), true)); return f; };
  // Speiche als Trapez von der Nabe (rn) zum Rand (ra), Breiten bn/ba, um den Winkel a gedreht
  const speiche = (a, rn, ra, bn, ba) => {
    const f = new THREE.Shape(), c = Math.cos(a), s = Math.sin(a), pt = (x, y) => [x * c - y * s, x * s + y * c];
    f.moveTo(...pt(rn, -bn / 2)); f.lineTo(...pt(ra, -ba / 2)); f.lineTo(...pt(ra, ba / 2)); f.lineTo(...pt(rn, bn / 2)); f.closePath();
    return f;
  };
  const teile = [];
  const nabe = () => { const m = platte((() => { const f = new THREE.Shape(); kreis(R * 0.22, 24, f); return f; })(), D * 1.8); m.material = nabeMat(part, mat); teile.push(m); };
  switch (v) {
    case 1: { // Vollscheibe mit leichtem Rand
      teile.push(platte(ring(R, R * 0.9), D * 1.6));
      const f = new THREE.Shape(); kreis(R * 0.9, 40, f); teile.push(platte(f, D * 1.2));
      nabe(); break;
    }
    case 2: case 3: case 7: { // Speichenfelgen
      const n = { 2: 5, 3: 3, 7: 12 }[v], b = { 2: 0.32, 3: 0.5, 7: 0.1 }[v];
      teile.push(platte(ring(R, R * 0.84), D * 1.6));
      for (let i = 0; i < n; i++) teile.push(platte(speiche(i * 2 * Math.PI / n, R * 0.18, R * 0.86, R * b, R * b * 0.7)));
      nabe(); break;
    }
    case 4: { // Stern: fünf spitze Zacken bis zum Rand
      const f = new THREE.Shape();
      for (let i = 0; i <= 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? R * 0.42 : R * 0.98; i ? f.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : f.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      teile.push(platte(f)); teile.push(platte(ring(R, R * 0.92), D * 1.4)); nabe(); break;
    }
    case 5: { // Lochfelge: Scheibe mit sechs runden Löchern
      const f = new THREE.Shape(); kreis(R, 40, f);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; f.holes.push(kreis(R * 0.2, 20, new THREE.Path(), true, Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58)); }
      teile.push(platte(f)); nabe(); break;
    }
    case 6: { // Turbine: viele schräge Schaufeln zwischen Ring und Nabe
      teile.push(platte(ring(R, R * 0.86), D * 1.6));
      const n = 14;
      for (let i = 0; i < n; i++) { const sch = platte(speiche(i * 2 * Math.PI / n, R * 0.3, R * 0.87, R * 0.07, R * 0.16)); sch.rotation.z = 0.35; teile.push(sch); }
      const f = new THREE.Shape(); kreis(R * 0.3, 24, f); teile.push(platte(f, D * 1.4)); break;
    }
    case 8: { // Kreuz: zwei breite Balken über Kreuz
      teile.push(platte(ring(R, R * 0.86), D * 1.6));
      for (let i = 0; i < 4; i++) teile.push(platte(speiche(i * Math.PI / 2 + Math.PI / 4, 0, R * 0.87, R * 0.36, R * 0.36)));
      nabe(); break;
    }
  }
  // Dunkle Rückwand, damit offene Felgen nicht durchsichtig wirken
  const hinter = new THREE.Shape(); kreis(R * 0.99, 40, hinter);
  for (const sx of [-1, 1]) {
    // Etwas vor die Felge des Reifens gesetzt, damit die dunkle Rückwand sie verdeckt und offene Felgen Tiefe haben
    const seite = new THREE.Group(); seite.position.x = sx * (w * flanke + D * 1.6);
    for (const m of teile) seite.add(m.clone());
    const wand = platte(hinter, D * 0.5); wand.material = dunkel; wand.position.x = -sx * D * 1.2; seite.add(wand);
    radGruppe.add(seite);
  }
}



const kugel = (r, m, U) => mesh(new THREE.SphereGeometry(r * U, 12, 9), m);

// Größe eines Tattoos (mm) auf einer Fläche fu × fv (mm). Text: bei Größe 1 so, dass er (auch gedreht) auf die Fläche passt,
// dann frei mal t.groesse. Eigene Sticker: t.anteil der Fläche (1 = bis an die Kanten), ebenfalls ohne Obergrenze.
function tattooMasse(t, verhaeltnis, fu, fv) {
  const w = (t.dreh || 0) * DEG;
  const box = (b, h) => [Math.abs(b * Math.cos(w)) + Math.abs(h * Math.sin(w)), Math.abs(b * Math.sin(w)) + Math.abs(h * Math.cos(w))];
  if (Number.isFinite(t.anteil)) {
    const [bw, bh] = box(verhaeltnis, 1), h = t.anteil * Math.min(fu / bw, fv / bh);
    return { b: h * verhaeltnis, h };
  }
  const [bw, bh] = box(15 * verhaeltnis, 15), h = 15 * Math.min(1, 0.92 * fu / bw, 0.92 * fv / bh) * (t.groesse || 1);
  return { b: h * verhaeltnis, h };
}

// Tattoos auf Waffen: dieselben Flächen wie der Waffenlack (Scheibe beidseitig, Balken oben/unten, Arme oben bzw. seitlich am
// Blatt). Auf der Trommel läuft der Aufkleber um den Zylinder herum. Sitzt im drehenden bzw. schwenkenden Teil und bewegt sich mit.
function waffenTattoosAnbringen(ziel, part, art, ort = {}) {
  const d = part.dims || {};
  for (const t of part.tattoos || []) {
    const { tex, verhaeltnis } = tattooTextur(t, t.farbe);
    const w = (t.dreh || 0) * DEG;
    // Fläche in m: fu × fv; liefert das gedrehte, verschobene Bild (Ebene, Normale +z)
    const bildAuf = (fu, fv, segmente = 1) => {
      const { b, h } = tattooMasse(t, verhaeltnis, fu / MM, fv / MM);
      const geo = new THREE.PlaneGeometry(b * MM, h * MM, segmente, segmente);
      geo.rotateZ(w);
      geo.translate((t.u || 0) * fu / 2, (t.v || 0) * fv / 2, 0);
      return geo;
    };
    if (art === 'trommel') {
      // Ebene um den Zylinder (Achse y) wickeln: x läuft längs der Achse, y um den Umfang
      const r = (ort.r ?? d.durchmesser / 2 * MM) + 0.0005, laenge = d.laenge * MM * 0.9;
      const geo = bildAuf(laenge, Math.PI * r, 24);
      const p = geo.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const a = p.getY(i) / r, x = p.getX(i);
        p.setXYZ(i, Math.sin(a) * r, x, Math.cos(a) * r);
      }
      geo.computeVertexNormals();
      // Zwei Mal, gegenüberliegend – sieht man von vorne wie von oben
      for (const dreh of [0, Math.PI]) { const m = aufkleber(geo, tex, 0.4); m.rotation.y = dreh; ziel.add(m); }
      continue;
    }
    let flaechen = [];
    if (art === 'scheibe') {
      const r = ort.r ?? d.durchmesser / 2 * MM * (part.waffe?.typ === 'saege' ? 0.9 : 0.93), y = (ort.t ?? d.dicke * MM) / 2 + 0.0005;
      flaechen = [1, -1].map((v) => ({ fu: r * 1.4, fv: r * 1.4, pos: [0, v * y, 0], rot: [-v * Math.PI / 2, 0, 0] }));
    } else if (art === 'balken') {
      const y = d.dicke / 2 * MM + 0.0005;
      flaechen = [1, -1].map((v) => ({ fu: d.laenge * MM * 0.9, fv: d.breite * MM * 0.86, pos: [0, v * y, 0], rot: [-v * Math.PI / 2, 0, 0] }));
    } else if (art === 'arm') {
      // Etwas über dem Waffenlack, damit beide sichtbar bleiben
      flaechen = armFlaechen(part).map((f) => ({ fu: f.b, fv: f.h, rot: f.liegend ? [-Math.PI / 2, 0, 0] : [0, f.rotY, 0],
        pos: f.liegend ? [f.pos[0], f.pos[1] + 0.0003, f.pos[2]] : [f.pos[0] + Math.sign(f.pos[0]) * 0.0003, f.pos[1], f.pos[2]] }));
    }
    for (const f of flaechen) {
      const m = aufkleber(bildAuf(f.fu, f.fv), tex, 0.4);
      m.position.set(...f.pos);
      m.rotation.set(...f.rot);
      ziel.add(m);
    }
  }
}

// Tattoos auf einem Bauteil: Aufkleber auf der Außenfläche, über aufgeschraubter zweiter Lage (Stufe 2) und Rippen (Stufe 3).
// Platten: die dünnste Achse ist die Normale; seitlich/vorne/hinten zeigt sie vom Bot weg, sonst nach oben. Keil: auf der Schräge.
// Größe und Lage sind frei (tattooMasse): Text passt bei Größe 1 auf die Fläche und wächst dann ungebremst mit, Sticker
// (t.anteil) skalieren als Anteil der Fläche; u/v = ±1 legt die Mitte auf die Kante, darüber hinaus ragt es über.
// Organischer Stil (huelle = gewachsenes Mesh): Der Aufkleber wird als Decal auf die Hülle projiziert und läuft so über
// Fasen und Rundungen, statt als flaches Blatt davor zu schweben oder darin zu versinken.
function tattoosAnbringen(inner, part, huelle = null) {
  if (part.grundform) return; // Grundformen kleben ihre Tattoos selbst (grundformObjekt)
  const d = part.dims || {};
  const st = /^(wand-|deckel|heckplatte|traeger|gabeltraeger)/.test(part.id) || /^keil/.test(part.id) ? part.stufe || 0 : 0;
  for (const t of part.tattoos || []) {
    const { tex, verhaeltnis } = tattooTextur(t, t.farbe);
    const w = (t.dreh || 0) * DEG;
    const halter = new THREE.Group();
    let b0 = 1, h0 = 1;
    const passend = (fu, fv) => ({ b: b0, h: h0 } = tattooMasse(t, verhaeltnis, fu, fv));
    if (part.form === 'keil') {
      // Schräge steigt von vorne unten nach hinten oben und geht durch den Ursprung; Rippen ab Stufe 2 stehen ~3,5 mm hoch
      // Bei den Bauformen: auf deren Hauptfläche. t.haelfte: nur die rechte (+1) bzw. linke (−1) Hälfte eines durchgehenden Keils
      const [[z1, y1], [z2, y2]] = keilProfil(part).flaeche;
      const L = z2 - z1, H = y2 - y1, s = Math.hypot(L, H), winkel = Math.atan2(H, L);
      const n = new THREE.Vector3(0, L / s, -H / s), entlang = new THREE.Vector3(0, H / s, L / s);
      const breite = t.haelfte ? d.breite / 2 : d.breite;
      passend(breite, s);
      const pos = n.clone().multiplyScalar(st >= 2 ? 4 : 0.35).add(entlang.clone().multiplyScalar((t.v || 0) * s / 2)).add(new THREE.Vector3(0, (y1 + y2) / 2, (z1 + z2) / 2));
      pos.x = (t.haelfte || 0) * d.breite / 4 + (t.u || 0) * breite / 2;
      halter.position.copy(pos.multiplyScalar(MM));
      halter.rotation.x = -Math.PI / 2 - winkel;
      // Auf den hohen Bauformen steht die Schrift aufrecht (Kopf nach oben), auf dem flachen Keil wie bisher
      if (part.design) halter.rotation.z = Math.PI;
    } else {
      const e = part.form === 'block' ? [d.laenge, d.hoehe, d.breite] : [d.laenge, d.dicke, d.breite];
      const nAchse = e.indexOf(Math.min(...e));
      const vz = nAchse === 1 ? 1 : Math.sign(part.pos[nAchse]) || 1;
      const [uA, vA] = nAchse === 0 ? [2, 1] : nAchse === 1 ? [0, 2] : [0, 1];
      const ab = e[nAchse] / 2 + (st >= 3 ? 3.95 : st >= 2 ? 1.5 : 0.3);
      passend(e[uA], e[vA]);
      const pos = [0, 0, 0];
      pos[nAchse] = vz * ab;
      pos[uA] = (t.u || 0) * e[uA] / 2;
      pos[vA] = (t.v || 0) * e[vA] / 2;
      halter.position.set(...pos.map((v) => v * MM));
      // Bildnormale (+z) auf die Außenseite drehen; Schrift läuft seitlich nach vorne, oben mit dem Kopf nach vorne
      if (nAchse === 0) halter.rotation.y = vz * Math.PI / 2;
      else if (nAchse === 1) halter.rotation.x = -Math.PI / 2;
      else if (vz < 0) halter.rotation.y = Math.PI;
    }
    const bild = aufkleber(new THREE.PlaneGeometry(b0 * MM, h0 * MM), tex, 0.5);
    bild.rotation.z = w;
    halter.add(bild);
    const decal = huelle ? huellenDecal(huelle, halter, bild, b0 * MM, h0 * MM, tex) : null;
    inner.add(decal || halter);
  }
}

// Aufkleber auf die gewachsene Hülle projizieren. Die Projektion läuft entlang der Bildnormale; Dreiecke, die vom Projektor
// wegzeigen (Rückseite der Wand, Innenflächen), fallen heraus. Hülle und Halter liegen im selben Raum (inner).
const DECAL_TIEFE = 0.06;   // m: reicht über die tiefsten Fasen, ohne die Gegenseite des Bots zu erreichen
function huellenDecal(huelle, halter, bild, breite, hoehe, tex) {
  halter.updateMatrix();
  bild.updateMatrix();
  const lage = new THREE.Matrix4().multiplyMatrices(halter.matrix, bild.matrix);
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion();
  lage.decompose(pos, quat, new THREE.Vector3());
  // Ganze Hülle (über Teilgrenzen hinweg), in die Koordinaten des Teils verschoben; sonst nur das eigene Teil
  const ganz = karosserieGanz(huelle.part);
  const projektor = new THREE.Mesh(ganz ? ganz.geo : huelle.geo);
  if (ganz) projektor.position.set(...ganz.versatz);
  projektor.updateMatrixWorld(true);
  return projektionsAufkleber(projektor, pos, quat, new THREE.Vector3(breite, hoehe, DECAL_TIEFE), tex);
}

// Aufkleber auf ein beliebiges Mesh projizieren (Projektor ohne Eltern: Ergebnis liegt in dessen Koordinaten). Projiziert wird
// entlang der Bildnormale quat·(+z); nur Dreiecke, die zum Betrachter zeigen, bleiben übrig.
// spiegel: 'u' oder 'v' dreht das Bild in dieser Richtung um (für Teile, die als Spiegelbild gezeichnet werden)
function projektionsAufkleber(projektor, pos, quat, groesse, tex, spiegel = null) {
  let geo;
  try { geo = new DecalGeometry(projektor, pos, new THREE.Euler().setFromQuaternion(quat), groesse); }
  catch { return null; }
  const p = geo.getAttribute('position'), n = geo.getAttribute('normal'), uv = geo.getAttribute('uv');
  if (!p || !p.count) { geo.dispose(); return null; }
  // Nur Dreiecke behalten, die zum Betrachter (Bildnormale) zeigen
  const blick = new THREE.Vector3(0, 0, 1).applyQuaternion(quat);
  const neuP = [], neuN = [], neuUV = [];
  for (let i = 0; i < p.count; i += 3) {
    const nx = n.getX(i) + n.getX(i + 1) + n.getX(i + 2), ny = n.getY(i) + n.getY(i + 1) + n.getY(i + 2), nz = n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2);
    if ((nx * blick.x + ny * blick.y + nz * blick.z) / (Math.hypot(nx, ny, nz) || 1) < 0.15) continue;
    for (let e = i; e < i + 3; e++) {
      neuP.push(p.getX(e), p.getY(e), p.getZ(e)); neuN.push(n.getX(e), n.getY(e), n.getZ(e));
      neuUV.push(spiegel === 'u' ? 1 - uv.getX(e) : uv.getX(e), spiegel === 'v' ? 1 - uv.getY(e) : uv.getY(e));
    }
  }
  geo.dispose();
  if (!neuP.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(neuP, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(neuN, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(neuUV, 2));
  return aufkleber(g, tex, 0.5);
}

// Schriften für Tattoos vorladen; danach neu zeichnen
export function tattooSchriftenLaden() {
  if (typeof document === 'undefined' || !document.fonts?.load) return Promise.resolve();
  return Promise.all(Object.values(TATTOO_SCHRIFTEN).map((s) => document.fonts.load(`${s.kursiv ? 'italic ' : ''}64px ${s.css}`).catch(() => null)));
}

// Grundform-Deko: Einheitskörper (Ausdehnung 1 je Achse, Mitte im Ursprung), skaliert auf Breite × Höhe × Tiefe in mm.
// Außen die Basisdrehung (Höhe zeigt von der Fläche weg), innen die eigene Drehung um x, y, z.
const GRUNDFORM_GEO = new Map();
function grundformGeometrie(art) {
  if (GRUNDFORM_GEO.has(art)) return GRUNDFORM_GEO.get(art);
  let geo;
  const prisma = (punkte) => {
    const f = new THREE.Shape(punkte.map(([x, y]) => new THREE.Vector2(x, y)));
    const e = new THREE.ExtrudeGeometry(f, { depth: 1, bevelEnabled: false });
    e.translate(0, 0, -0.5);
    e.userData.ungespiegelt = true; // anders als Keil, Kufe und Gabel: die Kontur braucht hier die normale Rückseite
    return e;
  };
  switch (art) {
    case 'form-zylinder': geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 32); break;
    case 'form-kugel': geo = new THREE.SphereGeometry(0.5, 32, 20); break;
    case 'form-halbkugel': {
      const kuppel = new THREE.SphereGeometry(0.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      kuppel.scale(1, 2, 1); kuppel.translate(0, -0.5, 0);
      const boden = new THREE.CircleGeometry(0.5, 32); boden.rotateX(Math.PI / 2); boden.translate(0, -0.5, 0);
      geo = mergeGeometries([kuppel, boden].map((x) => (x.index ? x.toNonIndexed() : x)));
      break;
    }
    case 'form-keil': {
      // Querschnitt in der y-z-Ebene: vorne flach, steigt nach hinten an; ausgezogen über die Breite (x)
      geo = prisma([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5]]);
      geo.rotateY(-Math.PI / 2);
      break;
    }
    case 'form-kegel': geo = new THREE.ConeGeometry(0.5, 1, 32); break;
    case 'form-pyramide': geo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); geo.rotateY(Math.PI / 4); break;
    case 'form-prisma': geo = prisma([[-0.5, -0.5], [0.5, -0.5], [0, 0.5]]); break;
    case 'form-halbzylinder': {
      const bogen = new THREE.CylinderGeometry(0.5, 0.5, 1, 32, 1, false, -Math.PI / 2, Math.PI);
      bogen.rotateZ(Math.PI / 2); bogen.rotateX(-Math.PI / 2); bogen.scale(1, 2, 1); bogen.translate(0, -0.5, 0);
      const boden = new THREE.PlaneGeometry(1, 1); boden.rotateX(Math.PI / 2); boden.translate(0, -0.5, 0);
      geo = mergeGeometries([bogen.index ? bogen.toNonIndexed() : bogen, boden.index ? boden.toNonIndexed() : boden]);
      break;
    }
    case 'form-ring': geo = new THREE.TorusGeometry(0.375, 0.125, 16, 40); geo.rotateX(Math.PI / 2); geo.scale(1, 4, 1); break;
    default: geo = new THREE.BoxGeometry(1, 1, 1);
  }
  geo.computeVertexNormals();
  GRUNDFORM_GEO.set(art, geo);
  return geo;
}
// Wohin Breite (x), Höhe (y) und Tiefe (z) einer Grundform je Fläche zeigen (auch für den Anfasser in der Garage)
export const GRUNDFORM_ACHSEN = {
  oben:   [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  vorne:  [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  hinten: [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  rechts: [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  links:  [[0, 0, 1], [-1, 0, 0], [0, 1, 0]],
};
function grundformObjekt(part) {
  const gf = part.grundform;
  const basis = new THREE.Group(), dreh = new THREE.Group();
  // Wohin Breite (x), Höhe (y) und Tiefe (z) der Form zeigen. Links ist das Spiegelbild von rechts, damit schräge Formen
  // auf beiden Seiten gleich nach hinten zeigen; das Heck ist von hinten gesehen (Breite läuft nach links).
  const achsen = GRUNDFORM_ACHSEN[gf.basis] || GRUNDFORM_ACHSEN.oben;
  basis.matrixAutoUpdate = false;
  basis.matrix.makeBasis(...achsen.map((a) => new THREE.Vector3(...a)));
  dreh.rotation.set(...gf.dreh.map((w) => w * DEG));
  const m = mesh(grundformGeometrie(gf.art), material(part.farbe || '#c9ced6', gf.finish || 'glanz'));
  m.scale.set(gf.b * MM, gf.h * MM, gf.t * MM);
  dreh.add(m);
  // Tattoos: von der gewählten Seite der Form aus auf ihre Oberfläche projiziert – laufen so über Kugel, Kegel und Schrägen
  for (const t of part.tattoos || []) {
    const { tex, verhaeltnis } = tattooTextur(t, t.farbe);
    const [b, h, tt] = [gf.b * MM, gf.h * MM, gf.t * MM];
    // Seite der Form: Normale im Raum der Form
    const seite = {
      oben:   { n: [0, 1, 0] },
      vorne:  { n: [0, 0, -1] },
      hinten: { n: [0, 0, 1] },
      rechts: { n: [1, 0, 0] },
      links:  { n: [-1, 0, 0] },
    }[t.richtung] || null;
    if (!seite) continue;
    // Bild-Oben = echte Oberseite des Bots (auf waagrechten Flächen: Richtung Bug), egal wie die Form sitzt und gedreht ist
    const zuBot = new THREE.Matrix3().setFromMatrix4(basis.matrix).multiply(new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(dreh.rotation)));
    const zuForm = zuBot.clone().invert();
    const nL = new THREE.Vector3(...seite.n);
    const nW = nL.clone().applyMatrix3(zuBot).normalize();
    const obenW = Math.abs(nW.y) > 0.9 ? new THREE.Vector3(0, 0, -Math.sign(nW.y)) : new THREE.Vector3(0, 1, 0);
    const uL = obenW.applyMatrix3(zuForm);
    uL.addScaledVector(nL, -uL.dot(nL)).normalize();
    const rL = new THREE.Vector3().crossVectors(uL, nL);
    const ebene = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(rL, uL, nL));
    // Bei Breite/Höhe der Fläche zählen nach dem Ausrichten die Ausdehnungen entlang Bild-Rechts und Bild-Oben
    const ausdehnung = (v) => Math.abs(v.x) * b + Math.abs(v.y) * h + Math.abs(v.z) * tt;
    const masse = tattooMasse(t, verhaeltnis, ausdehnung(rL) / MM, ausdehnung(uL) / MM);
    const pos = rL.clone().multiplyScalar((t.u || 0) * ausdehnung(rL) / 2).add(uL.clone().multiplyScalar((t.v || 0) * ausdehnung(uL) / 2));
    const quat = ebene.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (t.dreh || 0) * DEG));
    const projektor = new THREE.Mesh(m.geometry);
    projektor.scale.copy(m.scale);
    projektor.updateMatrixWorld(true);
    // Linke Seite ist ein Spiegelbild – Schrift dort waagrecht zurückspiegeln, damit sie lesbar bleibt
    const spiegel = zuBot.determinant() < 0 ? 'u' : null;
    const decal = projektionsAufkleber(projektor, pos, quat, new THREE.Vector3(masse.b * MM, masse.h * MM, ausdehnung(nL) * 1.05), tex, spiegel);
    if (decal) dreh.add(decal);
  }
  basis.add(dreh);
  return basis;
}

// Anbau-Grundformen an Waffe und Rädern (part.anbau, siehe ANBAU_ORTE): sitzen im drehenden Teil und drehen mit.
// art 'rotor': Achse y, Abstand u von der Achse, Versatz v entlang der Achse, Winkel n; die Höhe der Form zeigt nach außen.
// art 'rad': Achse x, Versatz v von der Radflanke weg (Höhe zeigt weg von der Flanke), Abstand u von der Achse, Winkel n.
// art 'arm': u quer, v längs, n hoch im Arm-Koordinatensystem; ohne Kopien.
function anbauFormen(ziel, part, art, extra = {}) {
  for (const a of part.anbau || []) {
    const farbe = a.stil === 'cfk' ? '#1b1d21' : a.stil === 'gold' ? GOLD : a.stil === 'chrom' ? chromTon(a.farbe) : a.farbe;
    const finish = a.stil === 'chrom' || a.stil === 'gold' ? 'metall' : a.stil === 'cfk' ? 'matt' : a.finish;
    const form = () => {
      const f = grundformObjekt({ farbe, grundform: { art: a.art, b: a.b, h: a.h, t: a.t, dreh: a.dreh, finish, basis: 'oben' } });
      if (a.stil === 'leucht') f.traverse((m) => { if (m.isMesh && m.material?.color && !Array.isArray(m.material)) m.material = stilMaterial(m.material, 'leucht'); });
      return f;
    };
    const anzahl = art === 'arm' ? 1 : a.anzahl;
    const seiten = art === 'rad' ? [extra.sx || 1] : [1];
    for (const sx of seiten) for (let k = 0; k < anzahl; k++) {
      const halter = new THREE.Group();
      halter.matrixAutoUpdate = false;
      const w = (a.n + k * 360 / anzahl) * DEG, c = Math.cos(w), s = Math.sin(w);
      let X, Y, Z, P;
      if (art === 'rotor') {
        Y = new THREE.Vector3(c, 0, s); X = new THREE.Vector3(-s, 0, c); Z = new THREE.Vector3(0, 1, 0);
        P = Y.clone().multiplyScalar((a.u + a.h / 2) * MM).add(new THREE.Vector3(0, a.v * MM, 0));
      } else if (art === 'rad') {
        Y = new THREE.Vector3(sx, 0, 0); X = new THREE.Vector3(0, -s, c).multiplyScalar(sx); Z = new THREE.Vector3(0, c, s);
        P = new THREE.Vector3(sx * ((extra.flanke || 0) + (a.v + a.h / 2) * MM), c * a.u * MM, s * a.u * MM);
      } else {
        X = new THREE.Vector3(1, 0, 0); Y = new THREE.Vector3(0, 1, 0); Z = new THREE.Vector3(0, 0, 1);
        P = new THREE.Vector3(a.u * MM, (a.n + a.h / 2) * MM, a.v * MM);
      }
      halter.matrix.makeBasis(X, Y, Z).setPosition(P);
      halter.add(form());
      ziel.add(halter);
    }
  }
}


// Anbauten der Bauart (karosserie.js): Finnen, Flügel, Lamellen, Lichter, Bolzen. Koordinaten im Bot, gezeichnet relativ zum Teil.
const KANTEN_MAT = new THREE.LineBasicMaterial({ color: '#05070a', transparent: true, opacity: 0.55 });
const LICHT_MAT = {};
const lichtMat = (farbe, stark) => (LICHT_MAT[farbe] ||= new THREE.MeshStandardMaterial({ color: farbe, emissive: farbe, emissiveIntensity: stark, roughness: 0.3 }));
const BOLZEN_GEO = new THREE.CylinderGeometry(1, 1.12, 1, 6);
function karosserieAnbauten(inner, part, liste, lackMat) {
  if (!liste.length) return;
  const [px, py, pz] = part.pos;
  const ton = (t) => ({
    lack: lackMat, akzent: material(part.akzent || '#ffb703', 'glanz'), dunkel: material('#23272e', 'matt'), schwarz: material('#0b0d10', 'matt'),
    metall: material('#b9c0c8', 'metall'), eisen: material(EISEN, 'eisen'),
  }[t] || (t === 'lichtv' ? lichtMat('#fff1cf', 1.5) : lichtMat('#ff2a1a', 1.7)));
  const hoch = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3();
  const setzen = (m, c) => { m.position.set((c[0] - px) * MM, (c[1] - py) * MM, (c[2] - pz) * MM); inner.add(m); return m; };
  for (const a of liste) {
    if (a.art === 'prisma') setzen(mesh(prismaGeometrie(a.profil.map(([z, y]) => [z * MM, y * MM]), a.breite * MM), ton(a.ton)), [a.x, 0, 0]);
    else if (a.art === 'box') setzen(mesh(new THREE.BoxGeometry(...a.e.map((v) => v * MM)), ton(a.ton)), a.c).quaternion.setFromUnitVectors(hoch, n.set(...a.n));
    else if (a.art === 'flach') setzen(mesh(new THREE.BoxGeometry(...a.e.map((v) => v * MM)), ton(a.ton)), a.c).quaternion.setFromUnitVectors(n.set(0, 0, Math.sign(a.n[2]) || 1), p.set(...a.n));
    else if (a.art === 'kegel') {
      n.set(...a.n).normalize();
      setzen(mesh(new THREE.ConeGeometry(a.r * MM, a.l * MM, 10), ton(a.ton)), a.c.map((v, i) => v + n.getComponent(i) * (a.l / 2 - 2))).quaternion.setFromUnitVectors(hoch, n);
    } else if (a.art === 'rohr') {
      p.set(...a.von); q.set(...a.bis); n.subVectors(q, p);
      const l = n.length(); if (l < 1) continue;
      setzen(mesh(new THREE.CylinderGeometry(a.r * MM, a.r * MM, l * MM, 10), ton(a.ton)), p.add(q).multiplyScalar(0.5).toArray()).quaternion.setFromUnitVectors(hoch, n.normalize());
    } else if (a.art === 'bolzen') {
      const im = new THREE.InstancedMesh(BOLZEN_GEO, material(NIETE, 'metall'), a.punkte.length), m4 = new THREE.Matrix4(), dreh = new THREE.Quaternion(), mass = new THREE.Vector3(a.r * MM, 1.4 * MM, a.r * MM);
      a.punkte.forEach(([x, y, z, nx, ny, nz], i) => im.setMatrixAt(i, m4.compose(p.set((x - px) * MM, (y - py) * MM, (z - pz) * MM), dreh.setFromUnitVectors(hoch, n.set(nx, ny, nz)), mass)));
      inner.add(im);
    }
  }
}

// Gibt eine Gruppe am Einbauort zurück. Rotoren: userData.spinner; Gelenkwaffen: userData.arm.
export function buildPartObject(part, kat) {
  RUND = !!part.rund;
  const g = new THREE.Group();
  g.userData.partId = part.id;
  g.position.set(part.pos[0] * MM, part.pos[1] * MM, part.pos[2] * MM);
  const d = part.dims || {};

  if (part.art === 'form') {
    const mdef = MATERIALIEN[part.material];
    const optik = OPTIK[part.material];
    const finish = part.finish || (part.farbe ? 'glanz' : optik?.[1]) || (mdef.metall ? 'metall' : 'matt');
    const farbe = daempfe(part.farbe) || optik?.[0] || mdef.farbe;
    const transp = mdef.transparent && !part.farbe;
    const mat = material(farbe, finish, transp);
    const inner = new THREE.Group();
    g.add(inner);
    const box = (x, y, z, m = mat) => mesh(new THREE.BoxGeometry(x * MM, y * MM, z * MM), m);
    // Panzerplatte: genietetes Blech (oder Bohlen), Nietenreihen am Rand, Lackstreifen in der Teamfarbe
    const platte = (x, y, z) => {
      // Organisch: glatter Lack ohne Blechfugen und Nieten
      const struktur = RUND ? false : STRUKTUR_VON[part.material] || 'blech';
      const panzer = /^(wand-|deckel|heckplatte|stirn|traeger)/.test(part.id);
      const st = panzer ? part.stufe || 0 : 1;
      // Stufe 0: dünnes, blankes Blech ohne Lack. Ab Stufe 1 lackiert.
      const lack = part.lack && (st > 0 || part.lackFest || part.haube) ? lackFarbe(part.lack, part.material) : null;
      const m = lack ? material(lack, part.material === 'uhmw' ? 'matt' : 'glanz', false, struktur) : material(farbe, finish, transp, struktur);
      inner.add(mesh(RUND ? rundPlatte(x * MM, y * MM, z * MM) : lochQuader(x * MM, y * MM, z * MM), m));
      nieten(inner, x * MM, y * MM, z * MM);
      if (!panzer || st < 2) return;
      // Stufe 2: aufgeschraubte zweite Lage. Stufe 3: dazu Verstärkungsrippen quer über die Platte.
      const e = [x * MM, y * MM, z * MM], n = e.indexOf(Math.min(...e));
      const lang = e.indexOf(Math.max(...e)), quer = [0, 1, 2].find((i) => i !== n && i !== lang);
      const lage = [...e];
      lage[n] += 0.0026; lage[lang] *= 0.84; lage[quer] *= 0.72;
      inner.add(mesh(RUND ? rundPlatte(...lage) : lochQuader(...lage), material(dunkler(lack || farbe, 0.78), lack ? 'glanz' : finish, false, struktur)));
      nieten(inner, ...lage);
      if (st < 3) return;
      for (const f of [-0.3, 0, 0.3]) {
        const rippe = [0, 0, 0];
        rippe[n] = e[n] + 0.0075; rippe[lang] = 0.005; rippe[quer] = e[quer] * 0.86;
        const r = mesh(new THREE.BoxGeometry(...rippe), material(EISEN, 'eisen'));
        r.position.setComponent(lang, f * e[lang]);
        inner.add(r);
      }
    };
    // Karosserie: Rumpfteile sind Ausschnitte einer gemeinsamen Form (karosserie.js), dazu die Anbauten der Bauart
    if (part.karosserie) {
      const { geo, naht, kanten, anbauten } = karosserieTeil(part);
      const st = /^(wand-|deckel|heckplatte|stirn|traeger)/.test(part.id) ? part.stufe || 0 : 1;
      // Stufe 0 bleibt blankes Metall – außer die Farbe ist ausdrücklich gewählt; Hauben sind immer lackiert
      const lack = part.lack && (st > 0 || part.lackFest || part.haube) ? lackFarbe(part.lack, part.material) : null;
      const m = lack ? material(lack, part.material === 'uhmw' ? 'matt' : 'glanz') : mat;
      if (geo) {
        const rumpf = new THREE.Mesh(geo, m);
        rumpf.castShadow = rumpf.receiveShadow = true;
        inner.add(rumpf);
        if (kanten) {
          const g2 = new THREE.BufferGeometry();
          g2.setAttribute('position', new THREE.BufferAttribute(kanten, 3));
          const linien = new THREE.LineSegments(g2, KANTEN_MAT);
          linien.raycast = () => {};
          inner.add(linien);
        }
        if (naht?.length) {
          const raupen = new THREE.InstancedMesh(NAHT_GEO, m, naht.length / 16);
          raupen.instanceMatrix.array.set(naht);
          raupen.instanceMatrix.needsUpdate = true;
          raupen.castShadow = true;
          inner.add(raupen);
        }
      }
      karosserieAnbauten(inner, part, anbauten, m);
      if (geo && part.tattoos?.length) dekoMarkieren(inner, () => tattoosAnbringen(inner, part, { geo, part }));
      return g;
    }
    // Sonderformen der Waffen: Flammenwerfer-Düse, Kanonenrohr, Lafette
    if (SONDERFORM[part.id]) {
      const extra = SONDERFORM[part.id](inner, d, part);
      if (extra) Object.assign(g.userData, extra);
      inner.quaternion.copy(rotQuat(part.rot));
      return g;
    }
    switch (part.form) {
      case 'lochplatte': case 'lochstreifen': platte(d.laenge, d.dicke, d.breite); break;
      case 'platte': platte(d.laenge, d.dicke, d.breite); break;
      case 'block': platte(d.laenge, d.hoehe, d.breite); break;
      case 'vierkantrohr': inner.add(box(d.laenge, d.kante, d.kante)); break;
      case 'nutprofil': {
        inner.add(box(d.laenge, d.hoehe, 20));
        const nutMat = material('#55595f', 'matt');
        for (const z of [-10.2, 10.2]) {
          const nut = box(d.laenge * 1.001, 6, 0.6, nutMat);
          nut.position.z = z * MM;
          inner.add(nut);
        }
        break;
      }
      case 'u_profil': {
        const boden = box(d.laenge, d.dicke, d.breite);
        boden.position.y = (-d.hoehe / 2 + d.dicke / 2) * MM;
        inner.add(boden);
        for (const vz of [-1, 1]) {
          const wand = box(d.laenge, d.hoehe, d.dicke);
          wand.position.z = vz * (d.breite / 2 - d.dicke / 2) * MM;
          inner.add(wand);
        }
        break;
      }
      case 'rohr': inner.add(zylinderX(d.durchmesser / 2 * MM, d.laenge * MM, 16, mat)); break;
      case 'winkel': {
        const s = d.schenkel, t = d.dicke;
        const unten = box(d.laenge, t, s);
        unten.position.y = (-s / 2 + t / 2) * MM;
        const vorne = box(d.laenge, s, t);
        vorne.position.z = (-s / 2 + t / 2) * MM;
        inner.add(unten, vorne);
        break;
      }
      case 'abstandsbolzen': inner.add(mesh(new THREE.CylinderGeometry(d.durchmesser / 2 * MM, d.durchmesser / 2 * MM, d.hoehe * MM, 6), mat)); break;
      case 'keil': {
        const kp = keilProfil(part);
        inner.add(mesh(prismaGeometrie(kp.profil.map(([z, y]) => [z * MM, y * MM]), d.breite * MM), mat));
        const [[z1, y1], [z2, y2]] = kp.flaeche;
        const schraeg = Math.hypot(z2 - z1, y2 - y1) * MM, winkel = Math.atan2(y2 - y1, z2 - z1);
        const mitteZ = (z1 + z2) / 2 * MM, mitteY = (y1 + y2) / 2 * MM;
        const normale = [Math.cos(winkel), -Math.sin(winkel)];   // (y, z) der Flächennormale, zeigt nach vorn oben
        const dunkel = material(dunkler(farbe, 0.62), 'glanz');
        // Rammkeil: seitliche Wangen, die etwas über die Rampe stehen
        if (kp.wangen) {
          const w = Math.max(3, (d.dicke || 3) * 1.3);
          for (const vz of [-1, 1]) {
            const wange = mesh(prismaGeometrie([[-d.laenge / 2 + 0.06 * d.laenge, -d.hoehe / 2], [d.laenge / 2 - 0.06 * d.laenge, kp.wangen], [d.laenge / 2, kp.wangen], [d.laenge / 2, -d.hoehe / 2]].map(([z, y]) => [z * MM, y * MM]), w * MM), dunkel);
            wange.position.x = vz * (d.breite / 2 - w / 2) * MM;
            inner.add(wange);
          }
        }
        // Schild: dicke Oberkante und zwei Streben auf der Front
        if (kp.rand) {
          const [kz, ky] = kp.profil[2];
          const kante = mesh(new THREE.BoxGeometry(d.breite * MM * 1.02, 0.004, (kp.rand + 3) * MM), dunkel);
          kante.position.set(0, ky * MM - 0.0015, (kz + kp.rand / 2) * MM);
          inner.add(kante);
          if (d.breite > 40) for (const f of [-0.28, 0.28]) {
            const strebe = mesh(new THREE.BoxGeometry(0.006, 0.0035, schraeg * 0.9), dunkel);
            strebe.rotation.x = -winkel;
            strebe.position.set(f * d.breite * MM, mitteY + normale[0] * 0.0017, mitteZ + normale[1] * 0.0017);
            inner.add(strebe);
          }
        }
        // Panzerstufe der Front: 2 = zwei Verstärkungsrippen auf der Hauptfläche, 3 = vier
        const rippen = /^keil/.test(part.id) ? [[], [], [-0.3, 0.3], [-0.38, -0.13, 0.13, 0.38]][part.stufe || 0] || [] : [];
        for (const f of rippen) {
          const r = mesh(new THREE.BoxGeometry(0.005, 0.004, schraeg * 0.82), material(EISEN, 'eisen'));
          r.rotation.x = -winkel;
          r.position.set(f * d.breite * MM, mitteY + normale[0] * 0.0015, mitteZ + normale[1] * 0.0015);
          inner.add(r);
        }
        break;
      }
      case 'kufe': {
        const z = d.laenge / 2, y = d.hoehe / 2, sch = Math.min(d.hoehe, z * 0.8);
        inner.add(mesh(prismaGeometrie([[-z, y], [z, y], [z - sch, -y], [-z + sch, -y]].map(([a, b]) => [a * MM, b * MM]), d.breite * MM), mat));
        break;
      }
      case 'gabel': {
        const breiteGesamt = (d.anzahl - 1) * d.abstand;
        for (let i = 0; i < d.anzahl; i++) {
          const zinke = mesh(prismaGeometrie([[-d.laenge / 2, -d.dicke / 2], [d.laenge / 2, -d.dicke / 2], [d.laenge / 2, d.dicke / 2], [-d.laenge / 2 + d.dicke * 2, d.dicke / 2]].map(([a, b]) => [a * MM, b * MM]), d.breite * MM), mat);
          zinke.position.x = (-breiteGesamt / 2 + i * d.abstand) * MM;
          inner.add(zinke);
        }
        break;
      }
      case 'rammbuegel': {
        const r = d.durchmesser / 2;
        const quer = zylinderX(r * MM, d.breite * MM, 10, mat);
        quer.position.z = (-d.tiefe / 2 + r) * MM;
        inner.add(quer);
        for (const vz of [-1, 1]) {
          const seite = mesh(new THREE.CylinderGeometry(r * MM, r * MM, d.tiefe * MM, 10), mat);
          seite.rotation.x = Math.PI / 2;
          seite.position.x = vz * (d.breite / 2 - r) * MM;
          inner.add(seite);
        }
        break;
      }
      case 'flipper': case 'hammer': case 'heber': case 'klemme': {
        const aq = aktorQuader(part, kat);
        const a = kat.get(part.antriebId);
        const gehaeuse = box(...aq.ext, material(TEIL_FARBEN[a?.kat] || '#555', 'matt'));
        gehaeuse.position.set(...aq.center.map((v, i) => (v - part.pos[i]) * MM));
        g.add(gehaeuse);
        // Heckwaffe: der Arm zeigt nach hinten und dreht andersherum
        const arm = new THREE.Group();
        const formen = buildArmMeshes(part);
        if (part.anbau) dekoMarkieren(formen, () => anbauFormen(formen, part, 'arm'));
        if (part.tattoos?.length) dekoMarkieren(formen, () => waffenTattoosAnbringen(formen, part, 'arm'));
        if (part.hinten) formen.rotation.y = Math.PI;
        arm.add(formen);
        arm.rotation.x = (part.hinten ? -1 : 1) * armRuhe(part.form, d) * DEG;
        g.add(arm);
        if (part.form === 'flipper' && part.design === 4 && part.huelle && !part.hinten) g.add(klassikerRumpf(part));
        g.userData.arm = arm;
        g.userData.gehaeuse = gehaeuse;
        return g;
      }
      default: {
        // Rotor: Achsrahmen + drehender Teil (Grundachse y)
        const achse = new THREE.Group();
        if (part.waffe?.achse === 'quer') achse.rotation.z = Math.PI / 2;
        const spinner = new THREE.Group();
        achse.add(spinner);
        inner.add(achse);
        const { R } = waffenGeometrie(part);
        let lackOrt = { art: part.form === 'scheibe' ? 'scheibe' : part.form === 'balken' ? 'balken' : 'trommel' };
        if (part.design) {
          lackOrt = rotorVariante(spinner, part, part.design, mat);
        } else if (part.form === 'scheibe') {
          const r = d.durchmesser / 2 * MM;
          const saege = part.waffe?.typ === 'saege';
          spinner.add(mesh(new THREE.CylinderGeometry(r * (saege ? 0.94 : 1), r * (saege ? 0.94 : 1), d.dicke * MM, 32), mat));
          // Sägeblatt: viele kleine Zähne; Schwungscheibe: wenige große Schlagzähne
          if (saege) zaehne(spinner, 20, r * 0.96, d.dicke * MM, [r * 0.14, r * 0.1], part.zahnFarbe ? zahnMat(part) : mat);
          else zaehne(spinner, d.zaehne, r * 0.93, d.dicke * MM * 1.05, [r * 0.32, r * 0.2], zahnMat(part));
          spinner.add(mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, d.dicke * MM + 0.006, 14), nabeMat(part)));
          for (let i = 0; i < 5; i++) {
            const loch = mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.13, d.dicke * MM * 1.02, 10), material('#15120f', 'matt'));
            loch.position.set(Math.cos(i * 1.2566) * r * 0.6, 0, Math.sin(i * 1.2566) * r * 0.6);
            spinner.add(loch);
          }
        } else if (part.form === 'balken') {
          spinner.add(mesh(new THREE.BoxGeometry(d.laenge * MM, d.dicke * MM, d.breite * MM), mat));
          spinner.add(mesh(new THREE.CylinderGeometry(0.013, 0.013, d.dicke * MM * 1.8, 14), nabeMat(part, material(EISEN, 'eisen'))));
        } else {
          const r = d.durchmesser / 2 * MM;
          spinner.add(mesh(new THREE.CylinderGeometry(r, r, d.laenge * MM, 20), mat));
          zaehne(spinner, d.zaehne, r + 0.002, d.laenge * MM * 0.85, [0.008, 0.008], zahnMat(part));
          for (const vy of [-1, 1]) {
            const ring = mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, 0.004, 20), nabeMat(part));
            ring.position.y = vy * (d.laenge * MM / 2 - 0.002);
            spinner.add(ring);
          }
        }
        if (part.anbau) dekoMarkieren(spinner, () => anbauFormen(spinner, part, 'rotor'));
        if (part.tattoos?.length) dekoMarkieren(spinner, () => waffenTattoosAnbringen(spinner, part, lackOrt.art, lackOrt));
        g.userData.spinner = spinner;
        g.userData.spinVorzeichen = part.waffe?.achse === 'quer' ? -1 : 1;
        g.userData.R = R * MM;
        return g;
      }
    }
    if (part.tattoos?.length) dekoMarkieren(inner, () => tattoosAnbringen(inner, part));
    inner.quaternion.copy(rotQuat(part.rot));
    return g;
  }

  if (part.art === 'antrieb') {
    const rad = kat.get(part.radId);
    const motor = kat.get(part.motorId);
    const r = rad.specs.durchmesser / 2 * MM, w = rad.specs.breite * MM;
    const radGruppe = new THREE.Group();
    // Reifen in der gewählten Bauform (part.design, nur Optik): Durchmesser und Breite bleiben gleich
    const { t, flanke } = reifenBauen(radGruppe, part, r, w);
    felgeBauen(radGruppe, part, r, w, t, flanke);
    if (part.anbau) dekoMarkieren(radGruppe, () => anbauFormen(radGruppe, part, 'rad', { sx: part.pos[0] < 0 ? -1 : 1, flanke: w / 2 }));
    g.add(radGruppe);
    g.userData.rad = radGruppe;
    const seite = part.pos[0] < 0 ? -1 : 1;
    const ml = motor.mass[0] * MM;
    const m = zylinderX(motor.mass[1] / 2 * MM, ml, 12, material(TEIL_FARBEN.antriebsmotor, 'metall'));
    m.position.x = -seite * (w / 2 + ml / 2);
    g.add(m);
    if (part.karosserie) karosserieAnbauten(g, part, karosserieTeil(part).anbauten, null); // Achsstummel
    return g;
  }

  if (part.art === 'teil') {
    const k = kat.get(part.katId);
    const [x, y, z] = (k?.mass || [20, 20, 20]).map((v) => v * MM);
    const farbe = part.farbe || TEIL_FARBEN[k?.kat] || '#777777';
    const inner = new THREE.Group();
    // Kleine Elektronik rückt in schmalen Botformen optisch nach innen (karosserie.js)
    if (part.optik) { inner.position.x = part.optik.dx * MM; inner.scale.x = part.optik.sx; }
    const eisen = material(EISEN, 'eisen');
    if (k?.kat === 'waffenmotor') {
      // Brushless-Außenläufer: dunkle Glocke mit Signalring und Welle
      inner.add(mesh(new THREE.CylinderGeometry(x / 2, x / 2, y, 16), material(farbe, 'metall')));
      const ring = mesh(new THREE.CylinderGeometry(x / 2 * 1.04, x / 2 * 1.04, y * 0.16, 16), material(KUPFER, 'glanz'));
      ring.position.y = y * 0.22;
      const welle = mesh(new THREE.CylinderGeometry(x * 0.08, x * 0.08, y * 0.3, 8), material(MESSING, 'metall'));
      welle.position.y = y / 2 + y * 0.12;
      inner.add(ring, welle);
    } else if (k?.kat === 'gastank') {
      // Der Brennstofftank des Flammenwerfers ist rot mit gelbem Warnband, der Drucktank der Kanone dunkel
      const tankFarbe = part.id === 'brennstoff' ? '#b3261e' : part.id === 'drucktank' ? '#3a3e44' : farbe;
      if (part.id === 'brennstoff') { const band = mesh(new THREE.CylinderGeometry(x / 2 * 1.03, x / 2 * 1.03, z * 0.18, 14), material('#f2c53d', 'matt')); band.rotation.x = Math.PI / 2; inner.add(band); }
      const t = mesh(new THREE.CylinderGeometry(x / 2, x / 2, z, 14), material(tankFarbe, 'metall'));
      t.rotation.x = Math.PI / 2;
      inner.add(t);
      for (const vz of [-1, 1]) {
        const kappe = mesh(new THREE.SphereGeometry(x / 2, 12, 8), material(tankFarbe, 'metall'));
        kappe.position.z = vz * z / 2;
        kappe.scale.z = 0.5;
        inner.add(kappe);
      }
    } else if (k?.kat === 'akku') {
      // LiPo-Pack: blauer Block mit gelbem Etikett und Kabelstummel
      inner.add(mesh(new THREE.BoxGeometry(x, y, z), material(farbe, 'matt')));
      inner.add(mesh(new THREE.BoxGeometry(x * 0.5, y * 1.02, z * 1.01), material('#f2c53d', 'matt')));
      for (const [vz, col] of [[-0.2, '#c8322b'], [0.2, '#111315']]) {
        const kabel = mesh(new THREE.CylinderGeometry(0.0016, 0.0016, x * 0.22, 6), material(col, 'matt'));
        kabel.rotation.z = Math.PI / 2;
        kabel.position.set(x / 2 + x * 0.1, 0, vz * z);
        inner.add(kabel);
      }
    } else if (k?.kat === 'regler') {
      // Fahrtregler: Platine mit Kühlrippen
      inner.add(mesh(new THREE.BoxGeometry(x, y, z), material(farbe, 'matt')));
      for (const vx of [-0.3, -0.1, 0.1, 0.3]) {
        const rippe = mesh(new THREE.BoxGeometry(x * 0.08, y * 0.6, z * 0.8), material(MESSING, 'metall'));
        rippe.position.set(vx * x, y * 0.8, 0);
        inner.add(rippe);
      }
    } else if (k?.kat === 'empfaenger') {
      inner.add(mesh(new THREE.BoxGeometry(x, y, z), material(farbe, 'matt')));
      const antenne = mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.045, 5), eisen);
      antenne.position.set(x * 0.3, y / 2 + 0.0225, 0);
      const led = mesh(new THREE.SphereGeometry(0.002, 8, 6), material('#49d17d', 'glanz'));
      led.position.set(-x * 0.3, y / 2, 0);
      inner.add(antenne, led);
    } else if (k?.kat === 'schalter') {
      inner.add(mesh(new THREE.BoxGeometry(x, y * 0.6, z), material(farbe, 'matt')));
      const hebel = mesh(new THREE.BoxGeometry(x * 0.25, y * 0.7, z * 0.3), material('#e9e7df', 'matt'));
      hebel.position.y = y * 0.55;
      hebel.rotation.z = 0.35;
      inner.add(hebel);
    } else {
      inner.add(mesh(new THREE.BoxGeometry(x, y, z), material(farbe, part.finish || 'matt')));
    }
    // Panzerung des Innenlebens: Stufe 1 zwei Haltebügel, Stufe 2 dazu eine Wanne, Stufe 3 ein geschlossener Käfig
    if (part.stufe > 0 && ['akku', 'empfaenger', 'schalter', 'regler'].includes(k?.kat)) {
      const stahl = material('#5a5f66', 'eisen');
      for (const vz of [-0.28, 0.28]) { const buegel = mesh(new THREE.BoxGeometry(x * 1.12, y * 1.14, z * 0.1), stahl); buegel.position.z = vz * z; inner.add(buegel); }
      if (part.stufe >= 2) { const wanne = mesh(new THREE.BoxGeometry(x * 1.16, y * 0.6, z * 1.12), stahl); wanne.position.y = -y * 0.24; inner.add(wanne); }
      if (part.stufe >= 3) {
        for (const vx of [-1, 1]) for (const vz of [-1, 1]) { const pfosten = mesh(new THREE.BoxGeometry(x * 0.07, y * 1.5, z * 0.07), stahl); pfosten.position.set(vx * x * 0.56, y * 0.15, vz * z * 0.54); inner.add(pfosten); }
        const dach = mesh(new THREE.BoxGeometry(x * 1.2, y * 0.12, z * 1.16), stahl);
        dach.position.y = y * 0.92;
        inner.add(dach);
      }
    }
    inner.quaternion.copy(rotQuat(part.rot));
    g.add(inner);
    return g;
  }

  if (part.art === 'deko') {
    const def = DEKO[part.deko];
    const mat = material(part.farbe || def.farbe, part.finish || 'glanz');
    const inner = new THREE.Group();
    switch (part.deko) {
      case 'kugel': {
        const r = d.durchmesser / 2 * MM;
        if ((part.farbe || def.farbe).toLowerCase() === '#ffffff') {
          // Kulleraugen: weiß mit großer Pupille
          inner.add(mesh(new THREE.SphereGeometry(r, 14, 10), material('#f5f5f0', 'glanz')));
          const pupille = mesh(new THREE.SphereGeometry(r * 0.5, 10, 8), material('#0c0d0f', 'glanz'));
          pupille.position.z = -r * 0.68;
          inner.add(pupille);
        } else inner.add(mesh(new THREE.SphereGeometry(r, 14, 10), mat));
        break;
      }
      case 'kegel': inner.add(mesh(new THREE.ConeGeometry(d.durchmesser / 2 * MM, d.hoehe * MM, 12), mat)); break;
      case 'antenne': {
        const kopf = mesh(new THREE.SphereGeometry(0.004, 8, 6), mat);
        kopf.position.y = d.hoehe * MM / 2;
        inner.add(mesh(new THREE.CylinderGeometry(0.0012, 0.0012, d.hoehe * MM, 6), material('#222222', 'matt')), kopf);
        break;
      }
      case 'flosse': inner.add(mesh(prismaGeometrie([[-d.laenge / 2 * MM, -d.hoehe / 2 * MM], [d.laenge / 2 * MM, -d.hoehe / 2 * MM], [d.laenge / 2 * MM, d.hoehe / 2 * MM]], 0.003), mat)); break;
      case 'zier': if (part.grundform) inner.add(grundformObjekt(part)); break;
      case 'ring': {
        const r = d.durchmesser / 2 * MM;
        const ring = mesh(new THREE.TorusGeometry(r * 0.85, r * 0.15, 8, 20), mat);
        ring.rotation.x = Math.PI / 2;
        inner.add(ring);
        break;
      }
    }
    inner.quaternion.copy(rotQuat(part.rot));
    g.add(inner);
    return g;
  }
  return g;
}

// Farbverläufe (part.verlauf = { bis, art }, siehe verlauf.js): nach dem Bau des ganzen Bots über alle Teile gleicher
// Farbe gemalt, damit der Verlauf über Bleche und Teile hinweg durchläuft. Die Farbe geht in Eckpunktfarben;
// das Material wird dafür weiß kopiert, Struktur, Glanz und Lack bleiben. root = Gruppe, in deren Achsen gemessen wird
// (x quer = links→rechts, y hoch = oben→unten, xz-Ebene = innen→außen).
const verlaufMats = new Map();
// Welche Flächen gehören zum Lack? Ihre Farbe entsteht aus der Grundfarbe über einen dieser Wege – derselbe Weg macht aus „bis“ das Ziel
const lackWege = (p) => [(h) => lackFarbe(h, p.material), (h) => daempfe(h), (h) => dunkler(lackFarbe(h, p.material), 0.78), (h) => dunkler(daempfe(h), 0.78), (h) => h];
// Ursprüngliche Lackfarbe einer Fläche – auch wenn die Oberfläche (Chrom, CFK) das Material schon getauscht hat
const flaechenFarbe = (m) => m.userData.lackFarbe || `#${m.material.color.getHexString()}`;

// Kohlefaser (CFK): 2/2-Köpergewebe in Graustufen, damit die gewählte Farbe durchscheint (schwarz = klassisches Carbon).
// 16 Rovings je Kachel, eine Kachel = 40 mm (lageUV) – also 2,5 mm breite Faserbündel wie bei 3K-Gewebe.
let cfkTextur = null;
function kohlefaser() {
  return cfkTextur ||= leinwand(256, (x, n) => {
    const k = n / 16;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
      const quer = Math.floor((i + j) / 2) % 2 === 0, px = i * k, py = j * k;
      // Jedes Bündel glänzt in der Mitte und wird zum Rand dunkel – so wölbt es sich wie ein echter Roving
      const g = quer ? x.createLinearGradient(0, py, 0, py + k) : x.createLinearGradient(px, 0, px + k, 0);
      g.addColorStop(0, '#2a2a2a'); g.addColorStop(0.5, quer ? '#b8b8b8' : '#8a8a8a'); g.addColorStop(1, '#2a2a2a');
      x.fillStyle = g; x.fillRect(px, py, k, k);
      // feine Fasern längs des Bündels
      x.strokeStyle = 'rgba(0,0,0,0.16)'; x.lineWidth = 1;
      for (let f = 2; f < k; f += 3) { x.beginPath(); if (quer) { x.moveTo(px, py + f); x.lineTo(px + k, py + f); } else { x.moveTo(px + f, py); x.lineTo(px + f, py + k); } x.stroke(); }
    }
  });
}
// Schwarzes CFK: das Gewebe soll trotzdem durchscheinen – sehr dunkle Farben werden dafür etwas angehoben
const hellGenug = (c, min) => { const h = {}; c.getHSL(h); return h.l < min ? c.clone().setHSL(h.h, h.s, min) : c.clone(); };
// Material in der Oberfläche: aus dem Lackmaterial abgeleitet, je Ausgangsmaterial und Oberfläche nur einmal
const stilMats = new Map();
function stilMaterial(alt, stil) {
  const key = `${alt.uuid}|${stil}`;
  if (!stilMats.has(key)) {
    const basis = { side: alt.side, transparent: alt.transparent, opacity: alt.opacity };
    stilMats.set(key, stil === 'chrom'
      // Spiegelchrom: voll metallisch, fast glatt, mit Klarlack – die Farbe tönt die Spiegelung (Weiß/Grau = klassisches Chrom),
      // Goldtöne aber nicht (chromTon): Gold gibt es nur als eigene Oberfläche
      ? new THREE.MeshPhysicalMaterial({ ...basis, color: new THREE.Color(chromTon(`#${alt.color.getHexString()}`)), metalness: 1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4 })
      // Leuchtlack: die Farbe leuchtet selbst – hell genug, dass der Bloom (grafik.js) sie glühen lässt
      : stil === 'leucht' ? new THREE.MeshStandardMaterial({ ...basis, color: alt.color.clone(), emissive: alt.color.clone(), emissiveIntensity: 2.6, roughness: 0.35, metalness: 0 })
      // Echtgold: immer derselbe warme Goldton, poliert
      : stil === 'gold' ? new THREE.MeshPhysicalMaterial({ ...basis, color: new THREE.Color(GOLD), metalness: 1, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 1.35 })
      // CFK: Gewebe unter dicker Harz-/Klarlackschicht
      : new THREE.MeshPhysicalMaterial({ ...basis, color: hellGenug(alt.color, 0.22), map: kohlefaser(), metalness: 0.15, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1 }));
  }
  return stilMats.get(key);
}

// Oberflächen Chrom, CFK, Leuchtlack und Gold (part.oberflaeche, Felgen: part.felgeOberflaeche; siehe verlauf.js): nach dem Bau des Bots
// bekommt jede Fläche in der Teilfarbe das Material der Oberfläche. Läuft vor den Verläufen, damit beides zusammengeht.
export function oberflaechenMalen(root, parts) {
  const mit = new Map((parts || []).filter((p) => p.oberflaeche || p.felgeOberflaeche || p.zahnOberflaeche || p.nabeOberflaeche).map((p) => [p.id, p]));
  if (!mit.size) return;
  root.traverse((o) => {
    const p = mit.get(o.userData.partId);
    if (!p) return;
    const lack = (typeof p.lack === 'string' && p.lack) || p.farbe || p.huelle?.farbe;
    const ziele = [];
    if (p.oberflaeche && lack) ziele.push([lackWege(p).map((f) => f(lack)), p.oberflaeche]);
    if (p.felgeOberflaeche && p.felge) ziele.push([[p.felge], p.felgeOberflaeche]);
    if (p.zahnOberflaeche && p.zahnFarbe) ziele.push([[p.zahnFarbe], p.zahnOberflaeche]);
    if (p.nabeOberflaeche && p.nabeFarbe) ziele.push([[p.nabeFarbe], p.nabeOberflaeche]);
    o.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || m.userData.kontur || m.userData.lackFarbe || !m.material?.color || Array.isArray(m.material) || !m.geometry?.attributes?.position) return;
      if (m.material.map && m.material.transparent) return; // Aufkleber bleiben, wie sie sind
      const c0 = `#${m.material.color.getHexString()}`;
      const treffer = ziele.find(([farben]) => farben.includes(c0));
      if (!treffer) return;
      m.userData.lackFarbe = c0;
      if (treffer[1] === 'cfk' && m.geometry.attributes.normal) m.geometry = lageUV(m.geometry.clone());
      m.material = stilMaterial(m.material, treffer[1]);
    });
  });
}

export function verlaeufeMalen(root, parts) {
  oberflaechenMalen(root, parts);
  const mitVerlauf = new Map((parts || []).filter((p) => p.verlauf?.bis).map((p) => [p.id, p]));
  if (!mitVerlauf.size) return;
  root.updateMatrixWorld(true);
  const zuRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const wege = lackWege;
  const gruppen = new Map(); // gleicher Verlauf = ein gemeinsamer Rahmen
  root.traverse((o) => {
    const p = mitVerlauf.get(o.userData.partId);
    if (!p) return;
    const basis = (typeof p.lack === 'string' && p.lack) || p.farbe || p.huelle?.farbe;
    if (!basis) return;
    o.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || m.userData.kontur || !m.material?.color || Array.isArray(m.material) || !m.geometry?.attributes?.position) return;
      const c0 = flaechenFarbe(m);
      const weg = wege(p).find((f) => f(basis) === c0);
      if (!weg) return;
      const schl = `${p.verlauf.art}|${basis}|${p.verlauf.bis}`;
      if (!gruppen.has(schl)) gruppen.set(schl, { art: p.verlauf.art, teile: [] });
      gruppen.get(schl).teile.push({ m, von: c0, bis: weg(p.verlauf.bis) });
    });
  });
  const v = new THREE.Vector3(), M = new THREE.Matrix4(), a = new THREE.Color(), b = new THREE.Color(), c = new THREE.Color();
  for (const { art, teile } of gruppen.values()) {
    // Rahmen über alle Flächen dieser Farbe
    const box = new THREE.Box3();
    for (const { m } of teile) { M.multiplyMatrices(zuRoot, m.matrixWorld); m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(M)); }
    const mitte = box.getCenter(new THREE.Vector3()), halb = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    for (const { m, von, bis } of teile) {
      M.multiplyMatrices(zuRoot, m.matrixWorld);
      const geo = m.geometry.clone(), pos = geo.attributes.position, farben = new Float32Array(pos.count * 3);
      a.set(von); b.set(bis);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(M);
        let t = art === 'x' ? (v.x - box.min.x) / (2 * halb.x || 1)
          : art === 'y' ? (box.max.y - v.y) / (2 * halb.y || 1)
            : Math.hypot((v.x - mitte.x) / (halb.x || 1), (v.z - mitte.z) / (halb.z || 1)) / Math.SQRT2;
        t = Math.max(0, Math.min(1, art === 'r' ? t * 1.25 : t));
        c.lerpColors(a, b, t);
        farben[i * 3] = c.r; farben[i * 3 + 1] = c.g; farben[i * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(farben, 3));
      m.geometry = geo;
      if (!verlaufMats.has(m.material.uuid)) {
        const k = m.material.clone();
        k.vertexColors = true; k.color.set('#ffffff');
        verlaufMats.set(m.material.uuid, k);
      }
      m.material = verlaufMats.get(m.material.uuid);
    }
  }
}
