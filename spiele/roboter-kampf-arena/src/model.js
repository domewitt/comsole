// Berechnungen ohne Grafik: Masse, Kosten, Lebenspunkte, Hüllquader, Verbindungen, Prüfstand, Regelcheck, Plausibilität.
import * as THREE from 'three';
import { KLASSE, MATERIALIEN, FORMEN, ARME, armRuhe, DEKO, KATALOG, NORMTEILE, LP_PRO_SCHRAUBE } from './data.js';

const DEG = Math.PI / 180;
const G = 9.81;

export function buildKatalog(eigene = []) {
  const map = new Map();
  for (const k of KATALOG) map.set(k.id, k);
  for (const k of eigene) map.set(k.id, k);
  return map;
}

export const istRotor = (p) => p.art === 'form' && !!FORMEN[p.form]?.rotor;
export const istArm = (p) => p.art === 'form' && !!FORMEN[p.form]?.arm;
export const istWaffe = (p) => istRotor(p) || istArm(p);
export const istStruktur = (p) => p.art === 'form' && !istWaffe(p);

// Rotor-Kennwerte in mm: Radius des Schwenkkreises und Dicke entlang der Achse
export function waffenGeometrie(part) {
  const d = part.dims;
  if (part.form === 'scheibe') return { R: d.durchmesser / 2, t: d.dicke };
  if (part.form === 'balken') return { R: Math.hypot(d.laenge / 2, d.breite / 2), t: d.dicke };
  return { R: d.durchmesser / 2 + 4, t: d.laenge };
}

// ---------- Geometrie der Gelenkwaffen ----------
// Im Arm-Koordinatensystem: Gelenk im Ursprung, Gelenkachse = x, Arm zeigt bei 0° nach vorne (-z).
// Sitzt die Waffe am Heck (part.hinten), ist alles in z gespiegelt: der Arm zeigt nach hinten (+z) und dreht andersherum.
// Quader: { c: [x,y,z], e: [x,y,z] }, Prismen: { punkte: [[x,y,z], ...], vol }
export function armGeometrie(part) {
  const d = part.dims;
  const teile = [];
  const quader = (c, e) => teile.push({ c, e });
  const prisma = (punkte, vol) => teile.push({ punkte, vol });
  if (part.form === 'flipper') {
    quader([0, 0, -d.laenge / 2], [d.breite, d.dicke, d.laenge]);
    if (d.lippe > 0) {
      const b = d.breite / 2, t = d.dicke / 2, z = -d.laenge, l = d.lippe;
      prisma([[-b, t, z], [b, t, z], [-b, -t, z], [b, -t, z], [-b, -l, z - l], [b, -l, z - l]], d.breite * Math.hypot(l, l) * d.dicke);
    }
  } else if (part.form === 'heber') {
    // Querträger am Gelenk, schräges Blech hinunter zum Boden, davor die Zinken
    const b = d.breite / 2, t = d.dicke, tief = d.tiefe || 0, lauf = tief * 0.6;
    quader([0, 0, -10], [d.breite, t, 20]);
    if (tief > 0) prisma([[-b, t / 2, -20], [b, t / 2, -20], [-b, -t / 2, -20], [b, -t / 2, -20], [-b, -tief, -20 - lauf], [b, -tief, -20 - lauf]], d.breite * Math.hypot(tief, lauf) * t);
    const zinken = Math.max(2, Math.round(d.breite / 50) + 1);
    const tb = 14, zl = Math.max(20, d.laenge - 20 - lauf);
    for (let i = 0; i < zinken; i++) {
      const x = -b + tb / 2 + i * (d.breite - tb) / (zinken - 1);
      quader([x, -tief + t / 2, -20 - lauf - zl / 2], [tb, t, zl]);
    }
  } else if (part.form === 'klemme') {
    quader([0, 0, -d.laenge / 2], [d.breite, d.dicke, d.laenge]);
    quader([0, -7 - d.dicke / 2, -d.laenge + d.dicke], [d.breite * 0.9, 14, d.dicke * 1.5]);
  } else if (part.form === 'hammer') {
    quader([0, 0, -d.laenge / 2], [d.dicke, d.dicke, d.laenge]);
    quader([0, -d.kopf / 2 + d.dicke / 2, -d.laenge], [d.kopf * 1.4, d.kopf, d.kopf]);
  }
  if (part.hinten) for (const t of teile) { if (t.c) t.c[2] = -t.c[2]; if (t.punkte) for (const p of t.punkte) p[2] = -p[2]; }
  return teile;
}

const prismaVolumen = (t) => (t.punkte ? t.vol : t.e[0] * t.e[1] * t.e[2]);

// Aktor-Gehäuse hinter und unter dem Gelenk (im Bot-Koordinatensystem, mm)
export function aktorQuader(part, kat) {
  const a = kat.get(part.antriebId);
  const e = a?.mass || [30, 30, 30];
  return { center: [part.pos[0], part.pos[1] - e[1] / 2, part.pos[2] + (part.hinten ? -1 : 1) * e[2] / 2], ext: e.slice() };
}

// Hüllquader des Arms in Ruhelage (Bot-Koordinatensystem, mm)
function armRuheQuader(part) {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (part.hinten ? -1 : 1) * armRuhe(part.form, part.dims) * DEG);
  const min = new THREE.Vector3(Infinity, Infinity, Infinity), max = min.clone().negate();
  for (const t of armGeometrie(part)) {
    const pts = t.punkte || [-1, 1].flatMap((sx) => [-1, 1].flatMap((sy) => [-1, 1].map((sz) => [t.c[0] + sx * t.e[0] / 2, t.c[1] + sy * t.e[1] / 2, t.c[2] + sz * t.e[2] / 2])));
    for (const p of pts) {
      const v = new THREE.Vector3(...p).applyQuaternion(q);
      min.min(v); max.max(v);
    }
  }
  return { center: [0, 1, 2].map((i) => part.pos[i] + (min.getComponent(i) + max.getComponent(i)) / 2), ext: [0, 1, 2].map((i) => max.getComponent(i) - min.getComponent(i)) };
}

// ---------- Volumen ----------
function volumen(part) {
  const d = part.dims;
  const ring = (da, wand, l) => Math.PI / 4 * (da ** 2 - Math.max(0, da - 2 * wand) ** 2) * l;
  switch (part.form) {
    case 'lochplatte': return d.laenge * d.breite * d.dicke * 0.9; // Löcher
    case 'platte': return d.laenge * d.breite * d.dicke;
    case 'lochstreifen': return d.laenge * d.breite * d.dicke * 0.75;
    case 'block': return d.laenge * d.hoehe * d.breite;
    case 'vierkantrohr': return (d.kante ** 2 - (d.kante - 2 * d.wand) ** 2) * d.laenge;
    case 'nutprofil': return (d.hoehe === 40 ? 280 : 155) * d.laenge; // Querschnitt Alu-Profil B-Typ
    case 'u_profil': return (d.breite + 2 * (d.hoehe - d.dicke)) * d.dicke * d.laenge;
    case 'rohr': return ring(d.durchmesser, d.wand, d.laenge);
    case 'winkel': return d.laenge * (2 * d.schenkel - d.dicke) * d.dicke;
    case 'abstandsbolzen': return Math.PI / 4 * d.durchmesser ** 2 * d.hoehe * 0.8;
    case 'keil': return d.breite * Math.hypot(d.laenge, d.hoehe) * d.dicke;
    case 'gabel': return d.anzahl * d.breite * d.laenge * d.dicke;
    case 'kufe': return d.breite * d.hoehe * (d.laenge - d.hoehe);
    case 'rammbuegel': return ring(d.durchmesser, 1.5, d.breite + 2 * d.tiefe);
    case 'scheibe': return Math.PI / 4 * d.durchmesser ** 2 * d.dicke * 0.92;
    case 'balken': return d.laenge * d.breite * d.dicke;
    case 'trommel': return ring(d.durchmesser, d.wand, d.laenge);
    default: return istArm(part) ? armGeometrie(part).reduce((s, t) => s + prismaVolumen(t), 0) : 0;
  }
}

function dekoVolumen(part) {
  const d = part.dims;
  switch (part.deko) {
    case 'kugel': return 4 / 3 * Math.PI * (d.durchmesser / 2) ** 3;
    case 'kegel': return Math.PI / 3 * (d.durchmesser / 2) ** 2 * d.hoehe;
    case 'antenne': return Math.PI * 1.5 ** 2 * d.hoehe;
    case 'flosse': return d.laenge * d.hoehe * 0.5 * 3;
    case 'ring': return 2 * Math.PI * (d.durchmesser / 2) * Math.PI * (d.durchmesser * 0.08) ** 2;
    case 'zier': return part.grundform ? part.grundform.b * part.grundform.h * part.grundform.t * 0.3 : part.tattoo ? 0 : (d.groesse * 2) ** 3 * 0.25;
  }
  return 0;
}

// Feste Normteile pro Teil (Schrauben kommen aus den Verbindungen)
function normteileFuer(part) {
  if (part.art === 'antrieb') return [['halter-motor', 1]];
  if (istRotor(part)) return [['lager-6900', 2], ['welle-10', 1], ['din705-10', 2], ['htd3m-9', 1], ['scheibe-htd3m', 2]];
  if (istArm(part)) return [['gelenk-8', 1]];
  return [];
}

// Lokale Abmessungen [x, y, z] in mm vor Drehung
function grundmass(part, kat) {
  const d = part.dims || {};
  if (part.art === 'form') {
    switch (part.form) {
      case 'lochplatte': case 'platte': case 'lochstreifen': return [d.laenge, d.dicke, d.breite];
      case 'block': return [d.laenge, d.hoehe, d.breite];
      case 'vierkantrohr': return [d.laenge, d.kante, d.kante];
      case 'nutprofil': return [d.laenge, d.hoehe, 20];
      case 'u_profil': return [d.laenge, d.hoehe, d.breite];
      case 'rohr': return [d.laenge, d.durchmesser, d.durchmesser];
      case 'winkel': return [d.laenge, d.schenkel, d.schenkel];
      case 'abstandsbolzen': return [d.durchmesser, d.hoehe, d.durchmesser];
      case 'keil': return [d.breite, d.hoehe, d.laenge];
      case 'gabel': return [(d.anzahl - 1) * d.abstand + d.breite, d.dicke, d.laenge];
      case 'kufe': return [d.breite, d.hoehe, d.laenge];
      case 'rammbuegel': return [d.breite, d.durchmesser, d.tiefe];
      default: {
        const { R, t } = waffenGeometrie(part);
        return part.waffe?.achse === 'quer' ? [t, 2 * R, 2 * R] : [2 * R, t, 2 * R];
      }
    }
  }
  if (part.art === 'teil') return kat.get(part.katId)?.mass?.slice() || [20, 20, 20];
  if (part.art === 'antrieb') {
    const rad = kat.get(part.radId);
    return [rad.specs.breite, rad.specs.durchmesser, rad.specs.durchmesser];
  }
  if (part.art === 'deko') {
    switch (part.deko) {
      case 'kugel': return [d.durchmesser, d.durchmesser, d.durchmesser];
      case 'kegel': return [d.durchmesser, d.hoehe, d.durchmesser];
      case 'antenne': return [6, d.hoehe, 6];
      case 'flosse': return [3, d.hoehe, d.laenge];
      case 'ring': return [d.durchmesser, d.durchmesser * 0.16, d.durchmesser];
      case 'zier': { const g = part.grundform; if (!g) return [d.groesse * 2, d.groesse * 2, d.groesse * 2];
        // Grob: Höhe zeigt entlang der Flächennormale
        return g.basis === 'rechts' || g.basis === 'links' ? [g.h, g.t, g.b] : g.basis === 'oben' ? [g.b, g.h, g.t] : [g.b, g.t, g.h]; }
    }
  }
  return [10, 10, 10];
}

export function rotQuat(rot = [0, 0, 0]) {
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0] * DEG, rot[1] * DEG, rot[2] * DEG, 'XYZ'));
}

export const dreht = (p) => p.art !== 'antrieb' && !istWaffe(p);

function gedrehtesMass(mass, rot) {
  if (!rot || (rot[0] === 0 && rot[1] === 0 && rot[2] === 0)) return mass;
  const m = new THREE.Matrix4().makeRotationFromQuaternion(rotQuat(rot)).elements;
  const out = [0, 0, 0];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[r] += Math.abs(m[c * 4 + r]) * mass[c];
  return out.map((v) => Math.round(v * 1000) / 1000);
}

// Quader eines Teils im Bot-Koordinatensystem (mm): [{ center, ext }]; der erste umfasst das Teil
export function teilQuader(part, kat) {
  if (istArm(part)) {
    const akt = aktorQuader(part, kat);
    const arm = armRuheQuader(part);
    const min = [0, 1, 2].map((i) => Math.min(akt.center[i] - akt.ext[i] / 2, arm.center[i] - arm.ext[i] / 2));
    const max = [0, 1, 2].map((i) => Math.max(akt.center[i] + akt.ext[i] / 2, arm.center[i] + arm.ext[i] / 2));
    return [{ center: min.map((v, i) => (v + max[i]) / 2), ext: max.map((v, i) => v - min[i]) }, akt, arm];
  }
  const ext = gedrehtesMass(grundmass(part, kat), dreht(part) ? part.rot : null);
  const boxes = [{ center: part.pos.slice(), ext }];
  if (part.art === 'antrieb') {
    const motor = kat.get(part.motorId);
    const seite = part.pos[0] < 0 ? -1 : 1;
    const ml = motor.mass[0];
    boxes.push({
      center: [part.pos[0] - seite * (ext[0] / 2 + ml / 2), part.pos[1], part.pos[2]],
      ext: [ml, motor.mass[1], motor.mass[2]],
    });
  }
  return boxes;
}

// Quader, über den ein Teil verschraubt wird
export function verbindungsQuader(part, kat) {
  if (part.art === 'deko') return null;
  if (istArm(part)) return aktorQuader(part, kat);
  if (part.art === 'antrieb') return teilQuader(part, kat)[1];
  if (istRotor(part)) {
    // Welle: ragt 35 mm, mindestens aber 10 mm über den Rotor hinaus zu beiden Seiten
    const welle = Math.max(70, waffenGeometrie(part).t + 20);
    return part.waffe?.achse === 'quer' ? { center: part.pos.slice(), ext: [welle, 10, 10] } : { center: part.pos.slice(), ext: [10, welle, 10] };
  }
  return teilQuader(part, kat)[0];
}

export function teilInfo(part, kat) {
  const info = { masse: 0, material: 0, fertigung: 0, teile: 0, normteile: 0, hp: 0, name: '', normListe: normteileFuer(part) };
  if (part.art === 'form') {
    const mat = MATERIALIEN[part.material];
    const form = FORMEN[part.form];
    info.masseMaterial = volumen(part) * mat.dichte * 1e-6;
    info.masse = info.masseMaterial;
    info.material = info.masseMaterial / 1000 * mat.preisKg;
    info.fertigung = form.bearb * mat.bearb + (part.farbe ? 0.5 : 0);
    info.hp = info.masseMaterial * mat.hpProG;
    info.name = `${form.name} (${mat.name})`;
    if (istArm(part)) {
      const a = kat.get(part.antriebId);
      info.masseAktor = a?.masse || 0;
      info.masse += info.masseAktor;
      info.teile = a?.preis || 0;
      info.hp += 25;
    }
  } else if (part.art === 'teil') {
    const k = kat.get(part.katId);
    info.masse = k?.masse || 0;
    info.teile = k?.preis || 0;
    info.hp = k?.hp || 10;
    info.name = k?.name || 'Unbekanntes Teil';
  } else if (part.art === 'antrieb') {
    const m = kat.get(part.motorId);
    const r = kat.get(part.radId);
    info.masse = m.masse + r.masse;
    info.teile = m.preis + r.preis;
    info.hp = 50;
    info.name = `Antriebsmodul (${m.name}, ${r.name})`;
  } else if (part.art === 'deko') {
    info.masse = dekoVolumen(part) * MATERIALIEN.tpu.dichte * 1e-6 * 0.25 + (part.deko === 'antenne' ? 2 : 0);
    info.fertigung = 1 + info.masse * 0.05;
    info.name = `Deko: ${DEKO[part.deko].name}`;
  }
  for (const [id, n] of info.normListe) {
    info.masse += NORMTEILE[id].masse * n;
    info.normteile += NORMTEILE[id].preis * n;
  }
  info.kosten = info.material + info.fertigung + info.teile + info.normteile;
  return info;
}

// ---------- Verbindungen (Stecksystem) ----------
// Zwei Teile sind verschraubt, wenn sich ihre Verbindungsquader berühren (Toleranz 1 mm).
// Schrauben ergeben sich aus der Kontaktfläche: je angefangene 300 mm² eine M4, höchstens 6.
export function verbindungen(bp, kat) {
  const TOL = 1;
  const teile = bp.parts.map((p) => ({ p, q: verbindungsQuader(p, kat) })).filter((t) => t.q);
  const kanten = [];
  const ueberschneidungen = [];
  for (let i = 0; i < teile.length; i++) {
    for (let j = i + 1; j < teile.length; j++) {
      const a = teile[i], b = teile[j];
      if (istRotor(a.p) && istRotor(b.p)) continue;
      const spalt = [0, 1, 2].map((k) => Math.max(a.q.center[k] - a.q.ext[k] / 2 - (b.q.center[k] + b.q.ext[k] / 2), b.q.center[k] - b.q.ext[k] / 2 - (a.q.center[k] + a.q.ext[k] / 2)));
      if (spalt.some((s) => s > TOL)) continue;
      const ueberlapp = spalt.map((s, k) => Math.min(-s, a.q.ext[k], b.q.ext[k]));
      // Kontaktnormale: Achse mit dem kleinsten Eindringen
      const n = spalt.indexOf(Math.max(...spalt));
      const flaeche = [0, 1, 2].filter((k) => k !== n).reduce((f, k) => f * Math.max(0, ueberlapp[k]), 1);
      const rotor = istRotor(a.p) || istRotor(b.p);
      if (!rotor && flaeche < 20) continue;
      if (!rotor && ueberlapp.every((u) => u > 1.5) && ueberlapp[n] > 1.5) ueberschneidungen.push([a.p.id, b.p.id]);
      const mitte = [0, 1, 2].map((k) => {
        const lo = Math.max(a.q.center[k] - a.q.ext[k] / 2, b.q.center[k] - b.q.ext[k] / 2);
        const hi = Math.min(a.q.center[k] + a.q.ext[k] / 2, b.q.center[k] + b.q.ext[k] / 2);
        return (lo + hi) / 2;
      });
      kanten.push({ a: a.p.id, b: b.p.id, schrauben: rotor ? 0 : Math.max(1, Math.min(6, Math.ceil(flaeche / 300))), lager: rotor, mitte, normale: n });
    }
  }
  // Zusammenhang ab dem schwersten Strukturteil
  const nachbarn = new Map(bp.parts.map((p) => [p.id, []]));
  for (const k of kanten) { nachbarn.get(k.a).push(k.b); nachbarn.get(k.b).push(k.a); }
  const struktur = bp.parts.filter(istStruktur);
  const masse = (p) => teilInfo(p, kat).masse;
  const wurzel = (struktur.length ? struktur : bp.parts).slice().sort((x, y) => masse(y) - masse(x))[0]?.id;
  const erreicht = new Set();
  if (wurzel) {
    const stapel = [wurzel];
    while (stapel.length) {
      const id = stapel.pop();
      if (erreicht.has(id)) continue;
      erreicht.add(id);
      stapel.push(...nachbarn.get(id));
    }
  }
  const lose = bp.parts.filter((p) => p.art !== 'deko' && !erreicht.has(p.id)).map((p) => p.id);
  return { kanten, lose, ueberschneidungen, wurzel, nachbarn };
}

// Physikalische Kennwerte einer Gelenkwaffe
export function armWerte(part, kat, spannung) {
  const a = kat.get(part.antriebId);
  if (!a) return null;
  const s = a.specs;
  let moment, omegaMax;
  if (a.kat === 'servo') { moment = s.moment; omegaMax = (Math.PI / 3) / s.stellzeit; }
  else if (a.kat === 'stellmotor') { const k = Math.min(spannung / s.spannung, 1.3); moment = s.moment * k; omegaMax = s.drehzahl * k * 2 * Math.PI / 60; }
  else { moment = s.kraft * s.hebel / 1000; omegaMax = 40; }
  const mat = MATERIALIEN[part.material];
  let I = 0, m = 0, reichweite = 0;
  for (const t of armGeometrie(part)) {
    const mi = prismaVolumen(t) * mat.dichte * 1e-9;
    const c = t.punkte ? t.punkte.reduce((acc, p) => acc.map((v, i) => v + p[i] / t.punkte.length), [0, 0, 0]) : t.c;
    const e = t.e || [0, 0, 0];
    I += mi * (((c[1] / 1000) ** 2 + (c[2] / 1000) ** 2) + ((e[1] / 1000) ** 2 + (e[2] / 1000) ** 2) / 12);
    m += mi;
    reichweite = Math.max(reichweite, Math.hypot(c[1], c[2]) + Math.hypot(e[1], e[2]) / 2);
  }
  const ruhe = armRuhe(part.form, part.dims);
  const schlag = ARME[part.form].schlag(part.dims);
  const weg = Math.abs(schlag - ruhe) * DEG;
  const omega = Math.min(omegaMax, Math.sqrt(2 * moment * weg / Math.max(I, 1e-6)));
  const hubkraft = moment / Math.max(reichweite / 1000, 0.02);
  return {
    id: part.id, form: part.form, antrieb: a, moment, omegaMax, I, masse: m * 1000, reichweite,
    ruhe, schlag, weg, omega, energie: 0.5 * I * omega ** 2,
    spitze: omega * reichweite / 1000, hubkraft,
    hebt: hubkraft > 0.5 * KLASSE.maxMasse / 1000 * G,
    zeit: weg / Math.max(omega, 0.1),
    biss: mat.biss,
  };
}

export function computeStats(bp, kat) {
  const s = {
    masse: 0, kosten: 0, kostenTeile: { material: 0, fertigung: 0, conrad: 0, normteile: 0 },
    normteile: {}, teile: [], com: [0, 0, 0],
    min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity],
  };
  for (const p of bp.parts) {
    const info = teilInfo(p, kat);
    s.teile.push({ part: p, info });
    s.masse += info.masse;
    s.kostenTeile.material += info.material;
    s.kostenTeile.fertigung += info.fertigung;
    s.kostenTeile.conrad += info.teile;
    s.kostenTeile.normteile += info.normteile;
    for (const [id, n] of info.normListe) s.normteile[id] = (s.normteile[id] || 0) + n;
    for (let i = 0; i < 3; i++) s.com[i] += p.pos[i] * info.masse;
    const b = teilQuader(p, kat)[0];
    const alle = p.art === 'antrieb' ? teilQuader(p, kat) : [b];
    for (const q of alle) {
      for (let i = 0; i < 3; i++) {
        s.min[i] = Math.min(s.min[i], q.center[i] - q.ext[i] / 2);
        s.max[i] = Math.max(s.max[i], q.center[i] + q.ext[i] / 2);
      }
    }
  }

  // Verschraubung aus dem Stecksystem
  s.verbindung = verbindungen(bp, kat);
  const schrauben = s.verbindung.kanten.reduce((sum, k) => sum + k.schrauben, 0);
  if (schrauben) {
    s.normteile['iso4762-m4x12'] = schrauben;
    s.normteile['iso4032-m4'] = schrauben;
    const m = schrauben * (NORMTEILE['iso4762-m4x12'].masse + NORMTEILE['iso4032-m4'].masse);
    s.masse += m;
    s.kostenTeile.normteile += schrauben * (NORMTEILE['iso4762-m4x12'].preis + NORMTEILE['iso4032-m4'].preis);
  }
  s.schrauben = schrauben;

  s.kosten = s.kostenTeile.material + s.kostenTeile.fertigung + s.kostenTeile.conrad + s.kostenTeile.normteile;
  if (s.masse > 0) s.com = s.com.map((v) => v / s.masse);
  if (!bp.parts.length) { s.min = [0, 0, 0]; s.max = [0, 0, 0]; }
  s.groesse = s.max.map((v, i) => v - s.min[i]);

  const antriebe = bp.parts.filter((p) => p.art === 'antrieb');
  const teile = (katName) => bp.parts.filter((p) => p.art === 'teil' && kat.get(p.katId)?.kat === katName);
  const akkus = teile('akku');
  const regler = teile('regler');
  const rotoren = bp.parts.filter(istRotor);
  const arme = bp.parts.filter(istArm);
  const waffenmotoren = teile('waffenmotor');
  s.anzahl = {
    antriebe: antriebe.length, akkus: akkus.length, empfaenger: teile('empfaenger').length, schalter: teile('schalter').length,
    rotoren: rotoren.length, arme: arme.length, waffenmotoren: waffenmotoren.length, gastanks: teile('gastank').length,
  };

  // Bodenlinie: Unterkante der Räder
  s.boden = antriebe.length ? Math.min(...antriebe.map((p) => p.pos[1] - kat.get(p.radId).specs.durchmesser / 2)) : s.min[1];
  s.radOben = antriebe.length ? Math.max(...antriebe.map((p) => p.pos[1] + kat.get(p.radId).specs.durchmesser / 2)) : -Infinity;
  let strukturUnten = Infinity, strukturOben = -Infinity;
  for (const p of bp.parts) {
    if (p.art === 'antrieb' || p.art === 'deko') continue;
    const q = teilQuader(p, kat)[0];
    strukturUnten = Math.min(strukturUnten, q.center[1] - q.ext[1] / 2);
    const oben = q.center[1] + q.ext[1] / 2;
    if (oben > strukturOben) { strukturOben = oben; s.hoechstesTeil = p.id; }
  }
  s.strukturOben = strukturOben;
  s.bodenfreiheit = strukturUnten - s.boden;
  // Invertierbar: Die Räder ragen oben über alles hinaus – oder das Chassis „Invertierbar“ ist eingebaut. Dann federn die Räder
  // auf dem Rücken so weit aus, dass sie trotz hoher Waffe den Boden erreichen (invertUeberstand in mm, siehe bot.js).
  s.invertierbar = antriebe.length > 0 && (s.radOben > strukturOben + 1 || !!bp.wirkung?.invertierbar);
  s.invertUeberstand = s.invertierbar ? Math.max(0, strukturOben + 1 - s.radOben) : 0;
  s.schwerpunktHoehe = s.com[1] - s.boden;

  // Elektrik
  const akkuKat = akkus.map((p) => kat.get(p.katId));
  s.zellen = akkuKat[0]?.specs.zellen || 0;
  s.spannung = s.zellen * 3.7;
  s.akkuWh = akkuKat.reduce((sum, k) => sum + k.specs.kapazitaet / 1000 * k.specs.zellen * 3.7, 0);
  s.akkuMaxStrom = akkuKat.reduce((sum, k) => sum + k.specs.kapazitaet / 1000 * k.specs.c, 0);
  s.zellenGemischt = new Set(akkuKat.map((k) => k.specs.zellen)).size > 1;

  // Regler zuordnen: bürstenlose Antriebe je einen, bürstenbehaftete (auch Stellmotoren) je einen Kanal am Doppelregler, Rotor einen bürstenlosen
  const reglerKat = regler.map((p) => ({ p, k: kat.get(p.katId) }));
  const blRegler = reglerKat.filter((r) => r.k.specs.typ === 'buerstenlos').sort((a, b) => a.k.specs.strom - b.k.specs.strom);
  const doppelRegler = reglerKat.filter((r) => r.k.specs.typ === 'doppel');
  const blAntriebe = antriebe.filter((p) => kat.get(p.motorId).specs.buerstenlos);
  const armAktor = arme.length ? kat.get(arme[0].antriebId) : null;
  const armBuerste = armAktor?.kat === 'stellmotor' && !armAktor.specs.buerstenlos ? 1 : 0;
  const armBl = armAktor?.kat === 'stellmotor' && armAktor.specs.buerstenlos;
  const kanaele = antriebe.length - blAntriebe.length + armBuerste;
  s.reglerFahrtOk = kanaele <= doppelRegler.length * 2 && blAntriebe.length <= blRegler.length;
  const freieBl = blRegler.slice(blAntriebe.length);
  s.fahrtReglerIds = [...doppelRegler.map((r) => r.p.id), ...blRegler.slice(0, blAntriebe.length).map((r) => r.p.id)];
  s.armReglerId = armBl && freieBl.length ? freieBl.pop().p.id : null;
  s.armReglerOk = !armBl || !!s.armReglerId;

  // Fahren
  const radLast = antriebe.length ? s.masse / 1000 * G / antriebe.length : 0;
  let vmin = Infinity, schub = 0, strom = 0, ueberspannung = false;
  s.antriebe = antriebe.map((p) => {
    const m = kat.get(p.motorId).specs;
    const r = kat.get(p.radId).specs;
    const k = s.spannung / m.spannung;
    if (k > 1.3) ueberspannung = true;
    const omega = m.drehzahl * k * 2 * Math.PI / 60;
    const radius = r.durchmesser / 2000;
    const moment = m.moment * Math.min(k, 1.3);
    const v = omega * radius;
    vmin = Math.min(vmin, v);
    schub += Math.min(moment / radius, r.grip * radLast);
    strom += m.strom * Math.min(k, 1.3);
    return { id: p.id, omega, radius, moment, grip: r.grip, v, seite: p.pos[0] < 0 ? -1 : 1, strom: m.strom * Math.min(k, 1.3) };
  });
  s.vmax = antriebe.length ? vmin : 0;
  s.schub = schub;
  s.beschleunigung = s.masse > 0 ? schub / (s.masse / 1000) : 0;
  s.ueberspannung = ueberspannung;
  s.fahrStrom = strom;

  // Rotoren (Hauptwaffe vorne, optional eine Heckwaffe): jeder mit eigenem Motor und Regler
  s.waffen = [];
  // Erst Motor und Regler je Rotor zuordnen, dann den freien Akkustrom anteilig nach Bedarf aufteilen –
  // sonst nimmt sich die Hauptwaffe alles und die Heckwaffe läuft nie an.
  const rotorPlan = rotoren.map((w, i) => {
    const motorPart = waffenmotoren.find((p) => p.id === w.waffe?.motorId) || waffenmotoren[i];
    if (!motorPart) return null;
    const reglerId = freieBl.length ? freieBl.pop().p.id : null;
    const motor = kat.get(motorPart.katId).specs;
    const esc = reglerId ? kat.get(bp.parts.find((p) => p.id === reglerId).katId).specs : null;
    return { w, motorPart, reglerId, motor, esc, bedarf: Math.min(esc ? esc.strom : 0, motor.strom) };
  }).filter(Boolean);
  const stromFrei = Math.max(0, s.akkuMaxStrom - s.fahrStrom);
  const bedarfGesamt = rotorPlan.reduce((a, r) => a + r.bedarf, 0);
  const stromAnteil = bedarfGesamt > stromFrei ? stromFrei / bedarfGesamt : 1;
  rotorPlan.forEach(({ w, motorPart, reglerId, motor, bedarf }) => {
    const wInfo = teilInfo(w, kat);
    const u = w.waffe?.uebersetzung || 1;
    const { R } = waffenGeometrie(w);
    const m = wInfo.masseMaterial / 1000;
    const d = w.dims;
    let I;
    if (w.form === 'scheibe') I = 0.5 * m * (d.durchmesser / 2000) ** 2;
    else if (w.form === 'balken') I = m * ((d.laenge / 1000) ** 2 + (d.breite / 1000) ** 2) / 12;
    else {
      const ro = d.durchmesser / 2000, ri = Math.max(0, d.durchmesser - 2 * d.wand) / 2000;
      I = 0.5 * m * (ro ** 2 + ri ** 2);
    }
    const omegaFrei = motor.kv * s.spannung * 2 * Math.PI / 60 / u * 0.9;
    const stromVerf = bedarf * stromAnteil;
    const leistung = Math.min(motor.leistung, s.spannung * stromVerf) * 0.85;
    const momentStall = leistung > 0 ? 4 * leistung / omegaFrei : 0;
    s.waffen.push({
      id: w.id, form: w.form, achse: w.waffe?.achse || 'vertikal', typ: w.waffe?.typ, heck: !!w.waffe?.heck, drehsinn: w.waffe?.drehsinn || 1,
      motorId: motorPart.id, reglerId, R: R / 1000, masse: wInfo.masseMaterial, I,
      omegaFrei, leistung, momentStall, stromVerf,
      energie: 0.5 * I * omegaFrei ** 2,
      drehzahl: omegaFrei * 60 / (2 * Math.PI),
      hochlauf: momentStall > 0 ? I * omegaFrei / momentStall * Math.log(10) : Infinity,
      umfang: omegaFrei * R / 1000,
      biss: MATERIALIEN[w.material].biss,
    });
  });
  s.waffe = s.waffen.find((w) => !w.heck) || s.waffen[0] || null;
  s.waffenReglerId = s.waffe?.reglerId || null;

  // Gelenkwaffe
  // Bis zu zwei Gelenkwaffen (vorne und hinten); s.arm ist die vordere bzw. die einzige
  s.arme = arme.map((p) => {
    const w = armWerte(p, kat, s.spannung || 11.1);
    if (w && w.antrieb.kat === 'pneumatik') {
      const tanks = teile('gastank').map((t) => kat.get(t.katId).specs.schuesse);
      w.schuesse = Math.floor(tanks.reduce((a, b) => a + b, 0) / w.antrieb.specs.verbrauch);
    }
    return { id: p.id, hinten: !!p.hinten, werte: w };
  }).filter((a) => a.werte);
  s.arm = (s.arme.find((a) => !a.hinten) || s.arme[0])?.werte || null;

  const armStrom = s.arme.reduce((a, x) => a + (x.werte.antrieb.kat !== 'pneumatik' ? x.werte.antrieb.specs.strom : 0), 0);
  const mittelLeistung = s.fahrStrom * s.spannung * 0.35 + s.waffen.reduce((a, w) => a + w.leistung * 0.3, 0) + armStrom * s.spannung * 0.1;
  s.laufzeit = mittelLeistung > 0 ? s.akkuWh * 60 / mittelLeistung : Infinity;
  s.strombedarf = s.fahrStrom + s.waffen.reduce((a, w) => a + w.stromVerf, 0) + armStrom;
  return s;
}

// Regelcheck: { ok, text, pflicht } – pflicht=true blockiert den Kampf
export function validate(bp, s) {
  const r = [];
  const add = (ok, text, pflicht = true) => r.push({ ok, text, pflicht });
  add(s.masse <= KLASSE.maxMasse, `Gewicht ${Math.round(s.masse)} g von max. ${KLASSE.maxMasse} g`);
  add(s.kosten <= KLASSE.budget, `Kosten ${s.kosten.toFixed(2).replace('.', ',')} € von max. ${KLASSE.budget} €`);
  const [bx, by, bz] = KLASSE.bauraum;
  add(s.groesse[0] <= bx && s.groesse[1] <= by && s.groesse[2] <= bz,
    `Bauraum ${s.groesse.map((v) => Math.round(v)).join(' × ')} mm von max. ${bx} × ${by} × ${bz}`);
  const lose = s.verbindung.lose.length;
  add(lose === 0, lose ? `${lose} ${lose === 1 ? 'Teil ist' : 'Teile sind'} nicht verschraubt (rot markiert)` : `Alle Teile verschraubt (${s.schrauben} Schrauben)`);
  const links = bp.parts.some((p) => p.art === 'antrieb' && p.pos[0] < 0);
  const rechts = bp.parts.some((p) => p.art === 'antrieb' && p.pos[0] > 0);
  add(links && rechts, 'Mindestens ein Antriebsmodul links und rechts');
  add(s.anzahl.akkus >= 1, 'Akku eingebaut');
  add(!s.zellenGemischt, 'Alle Akkus mit gleicher Zellenzahl');
  add(s.anzahl.empfaenger >= 1, 'Empfänger eingebaut');
  add(s.anzahl.schalter >= 1, 'Hauptschalter eingebaut (Turnierpflicht)');
  add(s.reglerFahrtOk, 'Genug Regler-Kanäle für Antriebe und Stellmotoren');
  add(s.anzahl.rotoren <= 2, 'Höchstens zwei Rotoren');
  add(s.anzahl.arme <= 1, 'Höchstens eine Gelenkwaffe');
  if (s.anzahl.rotoren >= 1) {
    add(s.anzahl.waffenmotoren >= 1, 'Waffenmotor für den Rotor eingebaut');
    add(!!s.waffenReglerId, 'Eigener bürstenloser Regler für den Rotor');
  }
  if (s.anzahl.arme === 1) {
    const arm = bp.parts.find(istArm);
    const a = s.arm?.antrieb;
    add(!!a && ARME[arm.form].antriebe.includes(a.kat), `Passender Antrieb für ${FORMEN[arm.form].name}`);
    if (a?.kat === 'pneumatik') add(s.anzahl.gastanks >= 1, 'Gastank für den Pneumatikzylinder');
    if (a?.kat === 'stellmotor' && a.specs.buerstenlos) add(s.armReglerOk, 'Eigener bürstenloser Regler für den Waffenantrieb');
  }
  if (s.anzahl.waffenmotoren > 0 && s.anzahl.rotoren === 0) add(false, 'Waffenmotor ohne Rotor (nur Gewicht)', false);
  add(s.akkuMaxStrom >= s.strombedarf, `Akku liefert ${Math.round(s.akkuMaxStrom)} A, Bedarf ca. ${Math.round(s.strombedarf)} A`, false);
  add(!s.ueberspannung, 'Motoren laufen nahe ihrer Nennspannung', false);
  add(s.bodenfreiheit >= -0.5, s.bodenfreiheit >= -0.5 ? `Bodenfreiheit ${s.bodenfreiheit.toFixed(1)} mm` : `Bot liegt auf (${s.bodenfreiheit.toFixed(1)} mm unter Radunterkante)`, false);
  add(s.schwerpunktHoehe <= 40, `Schwerpunkt ${Math.round(s.schwerpunktHoehe)} mm über Boden`, false);
  const ue = s.verbindung.ueberschneidungen.length;
  add(ue === 0, ue ? `${ue} Teile-Paare stecken ineinander` : 'Keine Teile stecken ineinander', false);
  return r;
}

export const kampfbereit = (checks) => checks.every((c) => c.ok || !c.pflicht);

// Plausibilitätscheck für neu eingetragene Teile. Gibt Liste von Problemen zurück.
export function pruefePlausibel(t) {
  const p = [];
  const s = t.specs || {};
  if (!(t.masse > 0)) p.push('Masse fehlt.');
  if (!(t.preis > 0)) p.push('Preis fehlt.');
  if (t.kat !== 'rad' && (!t.mass || t.mass.some((v) => !(v > 0)))) p.push('Abmessungen fehlen.');
  if (t.kat === 'antriebsmotor' || t.kat === 'stellmotor') {
    const pmech = s.moment * (s.drehzahl * 2 * Math.PI / 60) / 4;
    if (!(s.spannung >= 3 && s.spannung <= 25)) p.push('Nennspannung muss zwischen 3 und 25 V liegen.');
    if (!(s.drehzahl > 0 && s.drehzahl <= 3000)) p.push('Drehzahl am Abtrieb über 3000 U/min ist für einen Getriebemotor unplausibel.');
    if (!(s.moment > 0 && s.moment <= 10)) p.push('Anhaltemoment muss zwischen 0 und 10 Nm liegen.');
    if (pmech / t.masse > 4) p.push(`Leistungsdichte ${(pmech / t.masse).toFixed(1)} W/g ist physikalisch unplausibel (max. 4 W/g).`);
  }
  if (t.kat === 'waffenmotor') {
    if (!(s.kv >= 300 && s.kv <= 5000)) p.push('kV-Wert muss zwischen 300 und 5000 liegen.');
    if (!(s.leistung > 0) || s.leistung / t.masse > 6) p.push('Leistung pro Gramm über 6 W/g ist unplausibel.');
    if (!(s.strom > 0)) p.push('Maximalstrom fehlt.');
  }
  if (t.kat === 'servo') {
    if (!(s.moment > 0) || s.moment / (t.masse / 1000) > 60) p.push('Mehr als 60 Nm pro kg Servo ist unplausibel.');
    if (!(s.stellzeit >= 0.04)) p.push('Stellzeit unter 0,04 s pro 60° ist unplausibel.');
  }
  if (t.kat === 'pneumatik') {
    if (!(s.kraft > 0 && s.kraft <= 600)) p.push('Zylinderkraft muss zwischen 0 und 600 N liegen.');
    if (!(s.hebel >= 10 && s.hebel <= 60)) p.push('Hebelarm muss zwischen 10 und 60 mm liegen.');
  }
  if (t.kat === 'gastank' && !(s.schuesse > 0 && s.schuesse / (t.masse / 1000) <= 250)) p.push('Mehr als 250 Schuss pro kg Tank ist unplausibel.');
  if (t.kat === 'akku') {
    const wh = s.kapazitaet / 1000 * s.zellen * 3.7;
    if (!(s.zellen >= 1 && s.zellen <= 6)) p.push('Zellenzahl muss zwischen 1S und 6S liegen.');
    if (!(s.c > 0 && s.c <= 150)) p.push('C-Rate über 150C ist unplausibel.');
    if (wh / (t.masse / 1000) > 260) p.push(`Energiedichte ${Math.round(wh / (t.masse / 1000))} Wh/kg liegt über dem Limit heutiger LiPos (260 Wh/kg).`);
  }
  if (t.kat === 'regler' && (!(s.strom > 0) || s.strom / t.masse > 3)) p.push('Mehr als 3 A pro Gramm Regler ist unplausibel.');
  if (t.kat === 'rad') {
    if (!(s.grip >= 0.5 && s.grip <= 1.3)) p.push('Haftbeiwert muss zwischen 0,5 und 1,3 liegen.');
    if (!(s.durchmesser >= 20 && s.durchmesser <= 150)) p.push('Durchmesser muss zwischen 20 und 150 mm liegen.');
    if (!(s.breite >= 5 && s.breite <= 60)) p.push('Breite muss zwischen 5 und 60 mm liegen.');
  }
  return p;
}

export const haltekraft = (schrauben) => schrauben * LP_PRO_SCHRAUBE;
