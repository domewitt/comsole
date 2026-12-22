// Karosserie: Jede Kombination bekommt ihre eigene Form. Aus Waffe, Heckwaffe, Antrieb und Chassis entsteht eine „Bauart“ –
// Grundriss, Höhenlinie, Flanken und Anbauten. Der Horizontalspinner wird ein Pfeil mit breitem Heck, die Trommel eine
// Bulldogge mit breiter Brust, der Crusher ein Käfer … Der Formstil (konfig.stil) entscheidet, ob daraus eine kantige
// (Facetten, Schrauben) oder eine runde Karosserie (weiche Übergänge) wird.
//
// Nur Optik: Kollision, Masse und Treffer rechnen weiter mit den Blechen aus module.js. Der Rumpf bleibt deshalb innerhalb
// des Chassis-Kastens (bis auf wenige Millimeter), und er weicht allem aus: Innenteile und Deko bleiben eingepackt bzw.
// liegen an, Schwenkbereiche der Waffen und die Räder werden ausgespart.
//
// 1. bauartFuer()  – Formlinien der Kombination (reine Zahlen)
// 2. linienAnpassen() – Linien nach außen schieben, bis Innenteile und Deko hineinpassen
// 3. feldBauen()   – Distanzfeld aus Rumpf, Radschutz, Buckeln, Waffenträgern und Keil, minus Räder und Waffenbereiche
// 4. netzBauen()   – Netz (vernetzen.js), jede Fläche einem Bauteil zugeordnet: so kann im Kampf jedes Teil einzeln abfliegen
// Koordinaten in mm wie im Bauplan: x quer, y hoch, z längs (vorne = −z).
import * as THREE from 'three';
import { vernetze } from './vernetzen.js';

const MM = 0.001, SQ = Math.SQRT1_2;

// ---------- 1. Bauarten ----------
// breite/hoehe: Stützpunkte [t, Anteil], t = 0 vorne … 1 hinten; Anteil von halber Chassisbreite bzw. Rumpfhöhe.
// first: Dachneigung zur Seite (mm Fall über die halbe Breite) · oben/unten: Einzug der Flanke an Ober- und Unterkante (mm)
// nase/heck: Neigung der Stirn- bzw. Heckfläche (mm oben nach innen) · kante: Fase bzw. Rundung oben
const THEMEN = {
  eisbrecher: { name: 'Eisbrecher', wort: 'Doppelbug',    breite: [[0, 0.2], [0.34, 1], [0.86, 1], [1, 0.8]], hoehe: [[0, 0.8], [0.3, 1], [1, 1]], first: 2, oben: 5, unten: 14, nase: -6, heck: 6, kante: 7, keil: 0.66 },
  pfeil:      { name: 'Pfeil',      wort: 'Doppelpfeil',  breite: [[0, 0.36], [0.62, 1], [0.86, 1.02], [1, 0.9]], hoehe: [[0, 0.5], [0.6, 1], [0.84, 1], [1, 0.84]], first: 5, oben: 13, unten: 13, nase: 10, heck: -10, kante: 5, keil: 0.4 },
  nashorn:    { name: 'Nashorn',    wort: 'Doppelhorn',   breite: [[0, 0.4], [0.2, 0.76], [0.52, 0.9], [0.74, 1.02], [1, 0.62]], hoehe: [[0, 0.72], [0.34, 0.92], [0.62, 1], [1, 0.62]], first: 12, oben: 12, unten: 9, nase: 8, heck: 14, kante: 5, keil: 0.62 },
  bulldogge:  { name: 'Bulldogge',  wort: 'Doppelfaust',  breite: [[0, 1.02], [0.32, 1.02], [0.7, 0.84], [1, 0.5]], hoehe: [[0, 1], [0.4, 1], [1, 0.56]], first: 3, oben: 9, unten: 6, nase: 5, heck: 10, kante: 9, keil: 0.94 },
  rampe:      { name: 'Rampe',      wort: 'Doppelrampe',  breite: [[0, 0.76], [0.4, 0.96], [1, 1.02]], hoehe: [[0, 0.3], [0.72, 1], [1, 1]], first: 0, oben: 6, unten: 10, nase: 0, heck: -10, kante: 6, keil: 0.8 },
  kaefer:     { name: 'Käfer',      wort: 'Zangentier',   breite: [[0, 0.6], [0.16, 0.86], [0.44, 1.02], [0.74, 0.98], [0.9, 0.76], [1, 0.44]], hoehe: [[0, 0.7], [0.3, 0.94], [0.36, 1.05], [0.58, 0.96], [0.64, 1.02], [0.82, 0.8], [0.87, 0.84], [1, 0.5]], first: 9, oben: 20, unten: 8, nase: 8, heck: 12, kante: 8, keil: 0.74 },
  amboss:     { name: 'Amboss',     wort: 'Doppelamboss', breite: [[0, 0.9], [0.1, 1.02], [0.34, 0.72], [0.62, 0.72], [0.88, 1.02], [1, 0.9]], hoehe: [[0, 1], [0.12, 1], [0.34, 0.86], [0.66, 0.86], [0.88, 1], [1, 0.94]], first: 0, oben: 7, unten: 12, nase: 7, heck: 7, kante: 10, keil: 0.88 },
  rennboot:   { name: 'Rennboot',   wort: 'Doppelkiel',   breite: [[0, 0.44], [0.4, 1.02], [0.64, 0.94], [1, 0.26]], hoehe: [[0, 0.76], [0.34, 1], [1, 0.46]], first: 10, oben: 16, unten: 18, nase: 14, heck: 18, kante: 4, keil: 0.55 },
};
// Die Form, die zu einer Waffe am besten passt – voreingestellt, am Heck immer
export const FORM_ZUR_WAFFE = { hspinner: 'pfeil', vspinner: 'nashorn', trommel: 'bulldogge', flipper: 'rampe', crusher: 'kaefer', hammer: 'amboss', saege: 'rennboot' };
const CHASSIS_WORT = { breit: 'breit', flach: 'flach', invertierbar: 'beidseitig' };

const wert = (linie, t) => {
  if (t <= linie[0][0]) return linie[0][1];
  for (let i = 1; i < linie.length; i++) if (t <= linie[i][0]) { const [a, va] = linie[i - 1], [b, vb] = linie[i]; return va + (vb - va) * (t - a) / (b - a || 1); }
  return linie[linie.length - 1][1];
};
// Vorne das Thema der Frontwaffe, hinten gespiegelt das der Heckwaffe
const zusammen = (v, h) => {
  const aus = v.filter(([t]) => t < 0.46).map((p) => p.slice()), hinten = h.filter(([t]) => t < 0.46).map(([t, w]) => [1 - t, w]).reverse();
  return [...aus, [0.5, (wert(v, 0.5) + wert(h, 0.5)) / 2], ...hinten];
};

// form: gewählte Botform (module.js, botForm); typ/heckTyp: Waffenarten vorn und hinten
export function bauartFuer(k, form, typ, heckTyp, allrad) {
  const T = THEMEN[form] || THEMEN.eisbrecher, hinten = FORM_ZUR_WAFFE[heckTyp], Hk = hinten ? THEMEN[hinten] : null;
  const b = JSON.parse(JSON.stringify(T));
  b.form = THEMEN[form] ? form : 'eisbrecher';
  b.typ = typ;
  b.heckTyp = Hk ? heckTyp : 'keine';
  if (Hk) {
    b.breite = zusammen(T.breite, Hk.breite); b.hoehe = zusammen(T.hoehe, Hk.hoehe); b.heck = Hk.nase;
    b.first = (T.first + Hk.first) / 2; b.oben = (T.oben + Hk.oben) / 2;
    b.name = form === hinten ? T.wort : `${T.name}-${Hk.name}`;
  }
  // Allrad: Taille zwischen den Achsen – die vier Räder sitzen an „Hüften“ und „Schultern“
  if (allrad) {
    b.breite = b.breite.flatMap(([t, w]) => (t > 0.42 && t < 0.58 ? [] : [[t, w]]));
    const mitte = [[0.4, Math.min(0.98, wert(T.breite, 0.4))], [0.5, 0.8], [0.6, 0.94]];
    b.breite = [...b.breite.filter(([t]) => t < 0.38), ...mitte, ...b.breite.filter(([t]) => t > 0.62)];
  }
  if (k.chassis === 'flach') { b.oben += 9; b.unten += 5; b.kante = Math.max(3, b.kante - 3); }                      // flache Klinge
  if (k.chassis === 'breit') { b.stufe = true; b.kante += 4; b.unten += 4; b.breite = b.breite.map(([t, w]) => [t, 1 - (1 - w) * 0.85]); } // abgesetzte Schultern
  if (k.chassis === 'invertierbar') { b.unten = b.oben = Math.max(12, (b.oben + b.unten) / 2); b.first = Math.min(b.first, 4); b.wende = true; } // oben wie unten
  if (k.material === 'uhmw') b.kante += 3;                                                                              // Kunststoff: dicke, weiche Kanten
  if (CHASSIS_WORT[k.chassis] && !Hk) b.name += ` ${CHASSIS_WORT[k.chassis]}`;
  delete b.wort;
  b.rund = k.stil === 'organisch';
  b.antrieb = k.antrieb || 'standard';
  b.allrad = !!allrad;
  b.material = k.material || 'alu';
  return b;
}

// ---------- 2. Linien ----------
// Runde Schnittmenge / Vereinigung (Radius r) bzw. mit Fase
const rundMax = (a, b, r) => { const u = a + r, v = b + r; return (u > 0 && v > 0 ? Math.sqrt(u * u + v * v) : u > v ? u : v) - r; };
const fasenMax = (a, b, c) => { const m = a > b ? a : b, f = (a + b + c) * SQ; return f > m ? f : m; };
const rundMin = (a, b, r) => { const h = Math.max(r - Math.abs(a - b), 0) / r; return Math.min(a, b) - h * h * r * 0.25; };
const fasenMin = (a, b, c) => Math.min(a, b, (a + b - c) * SQ);

function linie(punkte) {
  return (z) => {
    let i = 1; while (i < punkte.length - 1 && z > punkte[i][0]) i++;
    const [a, va] = punkte[i - 1], [b, vb] = punkte[i], st = (vb - va) / (b - a || 1);
    // außerhalb: gerade weiter, damit das Feld an Bug und Heck nicht knickt
    linie.steigung = st;
    return va + st * (z - a);
  };
}

function rumpfForm(K) {
  const { L, B, unten, oben } = K, b = K.bau, H = oben - unten, B2 = B / 2, z0 = -L / 2;
  const F = { w: b.breite.map(([t, f]) => [z0 + t * L, f * B2]), h: b.hoehe.map(([t, f]) => [z0 + t * L, unten + f * H]), first: b.first, oben: b.oben, unten: b.unten, nase: b.nase, heck: b.heck, kante: b.kante, r: 14 };
  const knick = unten + Math.min(H * 0.5, 20);           // breiteste Stelle: auf Höhe der Achsen
  const rund = b.rund;
  const w = linie(F.w), h = linie(F.h);
  const teile = { seite: 0, oben: 0, vorn: 0, hinten: 0, unten: 0 };
  const werte = (x, y, z) => {
    const ax = Math.abs(x);
    let e, es;
    if (y > knick) { es = F.oben / Math.max(8, oben - knick); e = (y - knick) * es; } else { es = F.unten / Math.max(8, knick - unten); e = (knick - y) * es; }
    if (b.stufe && y > knick + (oben - knick) * 0.45) e += 5;     // breites Chassis: abgesetzte Schulter
    const ww = w(z), ws = linie.steigung;
    teile.seite = (ax - ww + e) / Math.sqrt(1 + ws * ws + es * es);
    const hh = h(z), hs = linie.steigung, fs = F.first / B2;
    teile.oben = (y - hh + (rund ? fs * ax * ax / B2 : fs * ax)) / Math.sqrt(1 + hs * hs + fs * fs);
    const u = (y - unten) / H, nn = F.nase / H, hn = F.heck / H;
    teile.vorn = (z0 - z + F.nase * (F.nase < 0 ? u - 1 : u)) / Math.sqrt(1 + nn * nn);
    teile.hinten = (z + z0 + F.heck * (F.heck < 0 ? u - 1 : u)) / Math.sqrt(1 + hn * hn);
    teile.unten = unten - y;
    return teile;
  };
  // Ein Wert aus allen Flächen: rund oder mit Fase verschnitten
  const verschnitt = (t) => {
    const enden = t.vorn > t.hinten ? t.vorn : t.hinten;
    if (rund) {
      const r = F.r;
      let d = rundMax(t.seite, enden, r * 1.3);
      d = rundMax(d, t.oben, r);
      return rundMax(d, t.unten, b.wende ? r : 5);
    }
    const c = F.kante;
    let d = fasenMax(t.seite, enden, c * 1.2);
    d = Math.max(d, fasenMax(t.seite, t.oben, c), fasenMax(enden, t.oben, c));
    return Math.max(d, fasenMax(Math.max(t.seite, enden), t.unten, b.wende ? c : 3));
  };
  // Linien nachgeben lassen, bis jeder Punkt von `innen` drin liegt. Punkte: [x, y, z, Luft]
  const heben = (l, z, um, deckel) => {
    let i = 1; while (i < l.length - 1 && z > l[i][0]) i++;
    const a = l[i - 1], c = l[i], g = Math.max(0, Math.min(1, (z - a[0]) / (c[0] - a[0] || 1))), n = (1 - g) ** 2 + g ** 2;
    a[1] = Math.min(Math.max(deckel, a[1]), a[1] + um * (1 - g) / n); c[1] = Math.min(Math.max(deckel, c[1]), c[1] + um * g / n);
  };
  for (let runde = 0; runde < 40; runde++) {
    let schlimm = false;
    for (const [x, y, z, luft] of K.innen) {
      const t = werte(x, y, z);
      const s = t.seite + luft, o = t.oben + luft, v = t.vorn + luft, hi = t.hinten + luft;
      if (s > 0.05) { schlimm = true; heben(F.w, z, s * 1.1, B2 + 1); if (runde > 12) { F.oben *= 0.93; F.unten *= 0.93; } }
      if (o > 0.05) { schlimm = true; heben(F.h, z, o * 1.1, oben); if (runde > 12) F.first *= 0.9; }
      if (v > 0.05) { schlimm = true; F.nase *= 0.85; }
      if (hi > 0.05) { schlimm = true; F.heck *= 0.85; }
    }
    if (!schlimm) break;
  }
  for (let runde = 0; runde < 14; runde++) {
    if (!K.innen.some(([x, y, z, luft]) => verschnitt(werte(x, y, z)) + luft * 0.3 > 0.3)) break;
    F.kante *= 0.8; F.r *= 0.8;
  }
  F.kante = Math.max(1.5, F.kante); F.r = Math.max(4, F.r);
  return { F, werte, verschnitt, w, h, knick };
}

// ---------- 3. Feld ----------
const kasten = (x, y, z, c, h) => {
  const qx = Math.abs(x - c[0]) - h[0], qy = Math.abs(y - c[1]) - h[1], qz = Math.abs(z - c[2]) - h[2];
  const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, oz = qz > 0 ? qz : 0, i = qx > qy ? (qx > qz ? qx : qz) : (qy > qz ? qy : qz);
  return Math.sqrt(ox * ox + oy * oy + oz * oz) + (i < 0 ? i : 0);
};

export function feldBauen(K) {
  const { L, B, unten, oben, raeder, bau } = K, B2 = B / 2, z0 = -L / 2, rund = bau.rund;
  const form = rumpfForm(K), { F, werte, verschnitt } = form;
  const min_ = rund ? (a, b, r) => rundMin(a, b, r * 1.6) : fasenMin, max_ = rund ? rundMax : fasenMax;
  const pz = K.panzer;
  // Aufgesetzte Panzerplatten ab Stufe 2: Die Fläche tritt in der Mitte vor, mit Rand ringsum
  const dick = (z) => [0, 0, 2.4, 4.4][pz[z] || 0];
  const plDeckel = dick('deckel'), plL = dick('links'), plR = dick('rechts'), plV = dick('front'), plH = dick('heck'), rand = F.kante + 6;
  const rumpf = (x, y, z) => {
    const t = werte(x, y, z);
    let d = verschnitt(t);
    if (d > 12) return d;
    const enden = Math.max(t.vorn, t.hinten);
    if (plDeckel) d = Math.min(d, Math.max(t.oben - plDeckel, -t.oben - 6, t.seite + rand, enden + L * 0.1));
    const pl = x > 0 ? plR : plL;
    if (pl) d = Math.min(d, Math.max(t.seite - pl, -t.seite - 6, t.oben + rand * 0.8, unten + 7 - y, enden + 12));
    if (plV) d = Math.min(d, Math.max(t.vorn - plV, -t.vorn - 6, t.oben + rand * 0.8, unten + 6 - y, t.seite + 8));
    if (plH) d = Math.min(d, Math.max(t.hinten - plH, -t.hinten - 6, t.oben + rand * 0.8, unten + 6 - y, t.seite + 8));
    return d;
  };
  // Vollverkleidung: Seitenkasten über den Rädern, an Bug und Heck schräg eingezogen, zwischen den Achsen abgesenkt
  const V = K.voll;
  let seite = null;
  if (V) {
    const vorn = Math.min(...raeder.map((r) => r.z - r.r)), hinten = Math.max(...raeder.map((r) => r.z + r.r)), aussen = B2 + V.tiefe;
    const wl = linie([[z0, B2 + V.tiefe * Math.min(1, 0.15 + 0.85 * wert(bau.breite, 0) * 0.8)], [Math.max(z0 + 6, vorn - 1), aussen], [Math.min(-z0 - 6, hinten + 1), aussen], [-z0, B2 + V.tiefe * Math.min(1, 0.15 + 0.85 * wert(bau.breite, 1) * 0.8)]]);
    const dachPunkte = [[z0, Math.min(V.dach, unten + (oben - unten) * wert(bau.hoehe, 0))]];
    for (const r of [...raeder].filter((r) => r.x > 0).sort((a, b) => a.z - b.z)) dachPunkte.push([r.z - r.r * 0.55, V.dach], [r.z + r.r * 0.55, V.dach]);
    dachPunkte.push([-z0, Math.min(V.dach, unten + (oben - unten) * wert(bau.hoehe, 1))]);
    if (raeder.length === 4) { const m = Math.min(V.dach, oben) - 5; dachPunkte.splice(3, 0, [0, m]); }
    const hl = linie(dachPunkte), ein = Math.min(9, V.tiefe * 0.35);
    seite = (x, y, z) => {
      const ax = Math.abs(x), ww = wl(z), ws = linie.steigung, hh = hl(z), hs = linie.steigung;
      const mitte = unten + 8, e = y > mitte ? (y - mitte) * ein / Math.max(10, V.dach - mitte) : (mitte - y) * 0.25;
      const s = (ax - ww + e) / Math.sqrt(1.05 + ws * ws), o = (y - hh) / Math.sqrt(1 + hs * hs), en = Math.max(z0 - z, z + z0);
      return Math.max(max_(max_(s, o, rund ? 10 : 4), en, rund ? 8 : 4), B2 - 4 - ax, V.unter - y);
    };
  }
  // Radkästen: je Rad ein Kotflügel; die Nase zeigt je nach Bauart steil oder gestreckt nach vorn
  const Kf = K.kasten;
  const kotfluegel = Kf ? (x, y, z) => {
    const ax = Math.abs(x);
    let d = Infinity;
    for (const r of raeder) {
      if (Math.sign(x || 1) !== Math.sign(r.x)) continue;
      const R = r.r, dz = z - r.z, dy = y - r.y;
      let form2;
      if (rund) form2 = Math.max(Math.sqrt(dz * dz * 0.92 + dy * dy) - (R + 7), r.y - 6 + R * 0.1 - y);
      else form2 = Math.max(Math.abs(dz) - (R + 9), y - Kf.dach, Kf.dach - Kf.schuerze - y, (-dz * 0.78 + (y - r.y) * 0.62) - (R + 5), (dz * 0.62 + (y - r.y) * 0.78) - (R + 5));
      form2 = Math.max(form2, y - Kf.dach - 1.2);
      d = Math.min(d, max_(Math.max(form2, B2 - 4 - ax), ax - (B2 + Kf.tiefe), rund ? 4 : 2.5));
    }
    return d;
  } : null;
  const buckel = K.buckel.map((q) => ({ c: q.c, h: q.e.map((v) => v / 2) }));
  const traeger = K.traeger.map((q) => ({ id: q.id, c: q.c, h: q.e.map((v) => v / 2), vz: Math.sign(q.c[2]) || -1 }));
  const keile = K.keile.map((q) => ({ id: q.id, c: q.c, h: q.e.map((v) => v / 2) }));
  const freiB = K.frei.filter((f) => !f.kreis).map((f) => ({ c: f.c, h: f.e.map((v) => v / 2) })), kreise = K.frei.filter((f) => f.kreis);
  // Waffenbereich als ein Körper: Abstand zur Vereinigung aller Quader und Drehkreise
  const waffenRaum = (x, y, z, grenze) => {
    let d = 1e3;
    for (const f of freiB) {
      const qx = Math.abs(x - f.c[0]) - f.h[0]; if (qx >= d || qx > grenze) continue;
      const qy = Math.abs(y - f.c[1]) - f.h[1]; if (qy >= d || qy > grenze) continue;
      const qz = Math.abs(z - f.c[2]) - f.h[2]; if (qz >= d || qz > grenze) continue;
      const k = kasten(x, y, z, f.c, f.h); if (k < d) d = k;
    }
    for (const { kreis: c } of kreise) {
      const a = Math.hypot(x - c.x, z - c.z) - c.r, b = Math.abs(y - c.y) - c.h, k = a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b);
      if (k < d) d = k;
    }
    return d;
  };
  // Steht ein Keil weiter außen als der schmale Bug, führt ein Deltablatt von seiner Hinterkante zurück an die Flanke
  const schwingen = keile.filter((q) => q.c[2] < 0).map((q) => {
    const aussen = Math.abs(q.c[0]) + q.h[0], z1 = q.c[2] + q.h[2], tief = Math.min(L * 0.42, Math.max(0, aussen - form.w(z0)) * 1.25);
    return { vz: Math.abs(q.c[0]) < 1 ? 0 : Math.sign(q.c[0]), aussen: aussen - 1, z1, tief, bug: form.w(z0) - 6, unten: Math.max(q.c[1] - q.h[1] + 3, unten - 1), oben: q.c[1] + q.h[1] };
  }).filter((s) => s.tief > 8);
  const schwingeD = (s, x, y, z) => {
    const ax = s.vz ? s.vz * x : Math.abs(x), t = (z - s.z1) / s.tief, dach = s.oben - Math.max(0, t) * (s.oben - s.unten) * 0.45;
    return Math.max(s.z1 - 1.5 - z, z - s.z1 - s.tief, y - dach, s.unten - y, s.bug - 8 - ax, (ax - s.aussen + t * (s.aussen - s.bug)) * 0.75);
  };
  const keilD = (q, x, y, z) => {
    const px = x - q.c[0], py = y - q.c[1], pz2 = z - q.c[2], N = Math.hypot(q.h[1], q.h[2]);
    const schraeg = (py * q.h[2] - pz2 * q.h[1]) / N;
    // Außenkante läuft nach vorn zusammen: je Bauart spitz (Pfeil) oder fast gerade (Bulldogge)
    const t = (q.h[2] - pz2) / (2 * q.h[2]), beide = Math.abs(q.c[0]) < 1, vz = Math.sign(q.c[0]) || 1;
    const breite = 2 * q.h[0], weg = Math.min(breite * (1 - bau.keil) * (beide ? 0.42 : 0.75), beide ? 60 : breite - 14), st = weg / (2 * q.h[2]);
    const aussen = beide ? Math.abs(px) - q.h[0] : vz * px - q.h[0], innen = beide ? -1e3 : -vz * px - q.h[0];
    return Math.max(schraeg, -py - q.h[1], pz2 - q.h[2], innen, (aussen + t * weg) / Math.sqrt(1 + st * st));
  };
  const traegerD = (q, x, y, z) => {
    // Lagerbock: unten breit, oben schmal um die Achse; hinten lang ausgezogen
    const u = (y - (q.c[1] - q.h[1])) / (2 * q.h[1]), pz2 = (z - q.c[2]) * -q.vz;          // + = zum Rumpf hin
    const hinten = pz2 - q.h[2] + Math.max(0, u - 0.25) * q.h[2] * 1.15, vorn = -pz2 - q.h[2] + Math.max(0, u - 0.55) * q.h[2] * 0.5;
    return max_(max_(Math.abs(x - q.c[0]) - q.h[0], Math.max(hinten * 0.86, vorn), rund ? 3 : 1.5), Math.abs(y - q.c[1]) - q.h[1], rund ? 3 : 2);
  };
  // Einzelabstände – auch für die Zuordnung der Flächen zu Bauteilen
  const teile = (x, y, z) => ({
    rumpf: rumpf(x, y, z), seite: seite ? seite(x, y, z) : 1e3, kotfluegel: kotfluegel ? kotfluegel(x, y, z) : 1e3,
    buckel: buckel.reduce((m, q) => Math.min(m, kasten(x, y, z, q.c, q.h)), 1e3),
    traeger: traeger.reduce((m, q) => Math.min(m, traegerD(q, x, y, z)), 1e3), keil: schwingen.reduce((m, s) => Math.min(m, schwingeD(s, x, y, z)), keile.reduce((m, q) => Math.min(m, keilD(q, x, y, z)), 1e3)),
  });
  const feld = (x, y, z) => {
    let d = rumpf(x, y, z);
    for (const q of buckel) { const k = kasten(x, y, z, q.c, q.h) - (rund ? 1.5 : 0); if (k < d + 9) d = min_(d, k, 5); }
    if (seite) { const s = seite(x, y, z); if (s < d + 9) d = min_(d, s, 4); }
    if (kotfluegel) { const s = kotfluegel(x, y, z); if (s < d + 9) d = min_(d, s, 3); }
    for (const s of schwingen) { const k = schwingeD(s, x, y, z); if (k < d) d = k; }
    // Räder: frei drehen, mit etwas Luft
    for (const r of raeder) {
      const a = Math.abs(x - r.x) - r.b / 2 - 1.5; if (a > 0 && a >= -d + 14) continue;
      const k = Math.max(Math.hypot(z - r.z, y - r.y) - r.r - 2.5, a);
      if (-k > d) d = -k;
    }
    // Waffen: Schwenk- und Drehbereiche herausschneiden
    if (d < 14 && (freiB.length || kreise.length)) { const f = waffenRaum(x, y, z, 16); if (f < 16) d = max_(d, -f, rund ? 5 : 3); }
    for (const q of traeger) { const k = traegerD(q, x, y, z); if (k < d + 9) d = min_(d, k, 5); }
    for (const q of keile) { const k = keilD(q, x, y, z); if (k < d) d = k; }
    return d;
  };
  return { feld, teile, form, waffenRaum };
}

// ---------- 4. Netz ----------
const huellenCache = new Map(), MAX = 28;

function netzBauen(K) {
  const F = feldBauen(K), { feld, teile, form } = F, rund = K.bau.rund;
  const alle = [...K.buckel, ...K.traeger, ...K.keile];
  const aus = K.voll?.tiefe || K.kasten?.tiefe || 0;
  const hoch = Math.max(K.oben + 6, K.voll?.dach || 0, K.kasten?.dach || 0, ...alle.map((q) => q.c[1] + q.e[1] / 2));
  const tief = Math.min(K.unten, K.voll?.unter ?? 1e3, ...alle.map((q) => q.c[1] - q.e[1] / 2));
  const halb = Math.max(K.B / 2 + aus + 4, ...alle.map((q) => Math.abs(q.c[0]) + q.e[0] / 2));
  const min = [-halb - 6, tief - 6, Math.min(-K.L / 2 - 4, ...alle.map((q) => q.c[2] - q.e[2] / 2)) - 6];
  const max = [halb + 6, hoch + 6, Math.max(K.L / 2 + 4, ...alle.map((q) => q.c[2] + q.e[2] / 2)) + 6];
  const { pos, nor, quads } = vernetze(feld, min, max, rund ? 2.8 : 2.5);
  // Welches Bauteil? Erst der Körper (Rumpf, Kotflügel …), beim Rumpf die Fläche, dann das nächstgelegene Blech davon
  const abst = (q, x, y, z) => kasten(x, y, z, q.c, q.e.map((v) => v / 2));
  const naechstes = (muster, x, y, z) => {
    let best = null, bd = Infinity;
    for (const q of K.teile) { if (muster && !muster.test(q.id)) continue; const d = abst(q, x, y, z); if (d < bd) { bd = d; best = q.id; } }
    return best;
  };
  const teilBei = (x, y, z) => {
    const t = teile(x, y, z);
    const art = Object.keys(t).reduce((a, b) => (t[b] < t[a] - 0.01 ? b : a));
    if (art === 'keil') return naechstes(/^keil/, x, y, z);
    if (art === 'traeger') return naechstes(/^traeger/, x, y, z);
    if (art === 'buckel') return naechstes(/^deckel-buckel/, x, y, z);
    if (art === 'seite' || art === 'kotfluegel') return naechstes(x > 0 ? /^radschutz-.*-r$/ : /^radschutz-.*-l$/, x, y, z) || naechstes(null, x, y, z);
    const w = form.werte(x, y, z), f = ['oben', 'seite', 'vorn', 'hinten', 'unten'].reduce((a, b) => (w[b] > w[a] + (a === 'oben' ? 4 : 0) ? b : a));
    const m = { oben: /^deckel(?!-buckel)/, seite: x > 0 ? /^wand-r/ : /^wand-l/, vorn: /^stirn/, hinten: /^heckplatte/, unten: /^grund/ }[f];
    return naechstes(m, x, y, z) || (f === 'vorn' || f === 'hinten' ? naechstes(x > 0 ? /^wand-r/ : /^wand-l/, x, y, z) : null) || naechstes(/^(deckel|wand|grund)/, x, y, z);
  };
  const proTeil = new Map(K.teile.map((q) => [q.id, []])), kante = new Map(), naehte = new Map(), ANZ = pos.length / 3 + 1;
  const schweissen = K.bau.material === 'stahl', KNICK = Math.cos(24 * Math.PI / 180);
  for (let n = 0; n < quads.length; n += 4) {
    const q0 = quads[n], q1 = quads[n + 1], q2 = quads[n + 2], q3 = quads[n + 3];
    if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) continue;
    const a = 3 * q0, b = 3 * q1, c = 3 * q2, d = 3 * q3;
    const ux = pos[c] - pos[a], uy = pos[c + 1] - pos[a + 1], uz = pos[c + 2] - pos[a + 2], vx = pos[d] - pos[b], vy = pos[d + 1] - pos[b + 1], vz = pos[d + 2] - pos[b + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const sx = nor[a] + nor[b] + nor[c] + nor[d], sy = nor[a + 1] + nor[b + 1] + nor[c + 1] + nor[d + 1], sz = nor[a + 2] + nor[b + 2] + nor[c + 2] + nor[d + 2];
    const ok = nx * sx + ny * sy + nz * sz > 0;
    const id = teilBei((pos[a] + pos[b] + pos[c] + pos[d]) / 4, (pos[a + 1] + pos[b + 1] + pos[c + 1] + pos[d + 1]) / 4, (pos[a + 2] + pos[b + 2] + pos[c + 2] + pos[d + 2]) / 4);
    const liste = proTeil.get(id); if (!liste) continue;
    if (ok) liste.push(q0, q1, q2, q0, q2, q3); else liste.push(q0, q3, q2, q0, q2, q1);
    if (rund) continue;
    const l = (Math.hypot(nx, ny, nz) || 1) * (ok ? 1 : -1); nx /= l; ny /= l; nz /= l;
    for (const [u, w] of [[q0, q1], [q1, q2], [q2, q3], [q3, q0]]) {
      const key = u < w ? u * ANZ + w : w * ANZ + u, vor = kante.get(key);
      if (vor === undefined) kante.set(key, [nx, ny, nz]);
      else if (vor[0] * nx + vor[1] * ny + vor[2] * nz < KNICK && pos[3 * u + 1] > K.unten + 6) (naehte.get(id) || naehte.set(id, []).get(id)).push(u, w);
    }
  }
  const geos = new Map(), alleDreiecke = [];
  for (const q of K.teile) {
    const liste = proTeil.get(q.id);
    if (!liste.length) { geos.set(q.id, null); continue; }
    alleDreiecke.push(...liste);
    const p = new Float32Array(liste.length * 3), n = new Float32Array(liste.length * 3);
    for (let i = 0; i < liste.length; i++) for (let a = 0; a < 3; a++) { p[3 * i + a] = (pos[3 * liste[i] + a] - q.pos[a]) * MM; if (rund) n[3 * i + a] = nor[3 * liste[i] + a]; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    if (rund) g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); else g.computeVertexNormals(); // je Dreieck eine Normale: ebene Facetten
    const fuge = naehte.get(q.id);
    // Kanten: Stahl bekommt Schweißraupen, alles andere eine feine dunkle Linie – so liest man die Facetten auch von weitem
    if (fuge && schweissen) g.userData.naht = nahtLagen(pos, nor, fuge, q.pos);
    else if (fuge) g.userData.kanten = new Float32Array(fuge.flatMap((i) => [0, 1, 2].map((a) => (pos[3 * i + a] + nor[3 * i + a] * 0.25 - q.pos[a]) * MM)));
    geos.set(q.id, g);
  }
  const ganz = new THREE.BufferGeometry(), gp = new Float32Array(alleDreiecke.length * 3);
  for (let i = 0; i < alleDreiecke.length; i++) for (let a = 0; a < 3; a++) gp[3 * i + a] = pos[3 * alleDreiecke[i] + a] * MM;
  ganz.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  ganz.computeVertexNormals();
  const zierrat = anbauten(K, F);
  return { geos, ganz, zierrat };
}

// Schweißraupen (Stahl): je Kantenstück ein flacher Tropfen, als Lagematrix
function nahtLagen(pos, nor, fuge, teilPos) {
  const aus = [], m = new THREE.Matrix4(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3();
  for (let i = 0; i < fuge.length; i += 2) {
    const a = 3 * fuge[i], b = 3 * fuge[i + 1];
    x.set(pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]);
    const l = x.length(); if (l < 0.3) continue;
    x.divideScalar(l);
    y.set(nor[a] + nor[b], nor[a + 1] + nor[b + 1], nor[a + 2] + nor[b + 2]).addScaledVector(x, -y.dot(x)).normalize();
    z.crossVectors(x, y);
    m.makeBasis(x.multiplyScalar(l * 0.62 * MM), y.multiplyScalar(0.8 * MM), z.multiplyScalar(1.5 * MM));
    m.setPosition(((pos[a] + pos[b]) / 2 - teilPos[0]) * MM, ((pos[a + 1] + pos[b + 1]) / 2 - teilPos[1]) * MM, ((pos[a + 2] + pos[b + 2]) / 2 - teilPos[2]) * MM);
    aus.push(...m.elements);
  }
  return new Float32Array(aus);
}

// ---------- Anbauten: Finnen, Flügel, Kühlrippen, Lufteinlässe, Lichter, Schrauben ----------
// Jeder Anbau gehört zu einem Bauteil (und fliegt mit ihm ab). Passt einer nicht – Waffe, Rad oder Deko im Weg –, entfällt er.
function anbauten(K, { feld, waffenRaum, form }) {
  const { L, B, unten, oben, bau, raeder } = K, B2 = B / 2, z0 = -L / 2, H = oben - unten, rund = bau.rund, liste = [];
  const zAuf = (t) => z0 + t * L;
  const gibt = (m) => K.teile.find((q) => m.test(q.id))?.id;
  const teilVon = { oben: (x, z) => { let b = null, bd = 1e9; for (const q of K.teile) if (/^deckel(?!-stufe)/.test(q.id)) { const d = Math.hypot(Math.max(0, Math.abs(x - q.c[0]) - q.e[0] / 2), Math.max(0, Math.abs(z - q.c[2]) - q.e[2] / 2)); if (d < bd) { bd = d; b = q.id; } } return b || 'grund'; }, hinten: () => gibt(/^heckplatte/) || 'grund', vorn: () => gibt(/^stirn/) || 'grund', seite: (x) => gibt(x > 0 ? /^wand-r/ : /^wand-l/) || 'grund' };
  // Strahl von außen auf die Hülle: Auftreffpunkt und Normale
  const treffer = (p, r, weit = 90) => {
    let t = 0;
    for (let i = 0; i < 60 && t < weit; i++) {
      const d = feld(p[0] + r[0] * t, p[1] + r[1] * t, p[2] + r[2] * t);
      if (d < 0.15) {
        const q = [p[0] + r[0] * t, p[1] + r[1] * t, p[2] + r[2] * t], e = 0.4;
        const n = [0, 1, 2].map((a) => { const u = q.slice(), v = q.slice(); u[a] += e; v[a] -= e; return feld(...u) - feld(...v); }), l = Math.hypot(...n) || 1;
        return { p: q, n: n.map((v) => v / l) };
      }
      t += Math.max(0.3, d * 0.85);
    }
    return null;
  };
  const vonOben = (x, z) => treffer([x, oben + 45, z], [0, -1, 0]), vonHinten = (x, y) => treffer([x, y, L / 2 + 30], [0, 0, -1], 60), vonVorn = (x, y) => treffer([x, y, z0 - 30], [0, 0, 1], 60), vonSeite = (vz, y, z) => treffer([vz * (B2 + 60), y, z], [-vz, 0, 0]);
  // Platz? Quader gegen Waffenraum, Deko, Räder und den Aufrichter
  const passt = (c, e, luft = 2) => {
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, -0.5, 0, 0.5, 1]) {
      const p = [c[0] + dx * e[0] / 2, c[1] + dy * e[1] / 2, c[2] + dz * e[2] / 2];
      if (waffenRaum(...p, 20) < luft) return false;
      if (raeder.some((r) => Math.abs(p[0] - r.x) < r.b / 2 + luft && Math.hypot(p[1] - r.y, p[2] - r.z) < r.r + luft)) return false;
    }
    return !K.sperre.some((s) => [0, 1, 2].every((a) => Math.abs(c[a] - s.c[a]) < (e[a] + s.e[a]) / 2 + 1));
  };
  // Höher als das hier darf nichts werden: Der Wende-Bot fährt auch auf dem Rücken
  const deckelY = bau.wende ? Math.min(...raeder.map((r) => r.y + r.r)) - 9 : oben + 40;
  const spiegeln = (x, f) => { for (const vz of x ? [-1, 1] : [1]) f(vz * x, vz); };

  // Finne: Profil in z/y, Unterkante folgt dem Rumpf
  const finne = (x, t0, t1, hoehe, dicke, ton, { neig = 0.55, teil = null } = {}) => spiegeln(x, (xx) => {
    const za = zAuf(t0), zb = zAuf(t1), a = vonOben(xx, za), b = vonOben(xx, zb - 1);
    if (!a || !b) return;
    const y1 = Math.min(deckelY, Math.max(a.p[1], b.p[1]) + hoehe);
    if (y1 - Math.max(a.p[1], b.p[1]) < 4) return;
    const c = [xx, (Math.min(a.p[1], b.p[1]) + y1) / 2 + 3, (za + zb) / 2], e = [dicke, y1 - Math.min(a.p[1], b.p[1]) - 6, zb - za];
    if (!passt(c, e)) return;
    const mitte = za + (zb - za) * neig;
    liste.push({ teil: teil || teilVon.oben(xx, (za + zb) / 2), art: 'prisma', x: xx, breite: dicke, ton, profil: [[za, a.p[1] - 3], [mitte, y1 - (y1 - a.p[1]) * 0.12], [zb - (zb - za) * 0.06, y1], [zb, y1 - 3], [zb, b.p[1] - 3]] });
  });
  // Heckflügel auf zwei Stützen
  const fluegel = (breite, hoehe, ton) => {
    const z = L / 2 - 16, a = vonOben(breite * 0.36, z - 4); if (!a) return false;
    const y = Math.min(deckelY, a.p[1] + hoehe), c = [0, y, z], e = [breite, 5, 24];
    if (y - a.p[1] < 8 || !passt(c, e)) return false;
    for (const vz of [-1, 1]) liste.push({ teil: teilVon.oben(0, z), art: 'prisma', x: vz * breite * 0.36, breite: 3, ton: 'dunkel', profil: [[z - 14, a.p[1] - 4], [z - 4, y], [z + 6, y], [z + 2, a.p[1] - 4]] });
    liste.push({ teil: teilVon.oben(0, z), art: 'prisma', x: 0, breite, ton, profil: [[z - 13, y - 1.5], [z - 4, y + 2.5], [z + 12, y + 5], [z + 12, y + 2.5], [z - 4, y - 1]] });
    for (const vz of [-1, 1]) liste.push({ teil: teilVon.oben(0, z), art: 'prisma', x: vz * breite / 2, breite: 2.4, ton: 'dunkel', profil: [[z - 14, y - 5], [z - 12, y + 6], [z + 13, y + 9], [z + 13, y - 5]] });
    return true;
  };
  // Lamellen: dunkle Schlitze quer auf der Fläche
  const lamellen = (x, t, n, breite, { abstand = 6.5 } = {}) => spiegeln(x, (xx) => {
    for (let i = 0; i < n; i++) {
      const z = zAuf(t) + (i - (n - 1) / 2) * abstand, a = vonOben(xx, z);
      if (!a || a.n[1] < 0.7 || !passt([xx, a.p[1] + 3, z], [breite, 4, 4], 0.5)) continue;
      liste.push({ teil: teilVon.oben(xx, z), art: 'box', c: a.p, n: a.n, e: [breite, 1.2, 3], ton: 'schwarz' });
    }
  });
  // Kühlkörper der bürstenlosen Motoren: stehende Rippen
  const kuehler = (x, t, n) => spiegeln(x, (xx) => {
    const z = zAuf(t), a = vonOben(xx, z);
    if (!a || a.n[1] < 0.6 || a.p[1] + 9 > deckelY || !passt([xx, a.p[1] + 6, z], [n * 4.4, 10, 26])) return;
    for (let i = 0; i < n; i++) liste.push({ teil: teilVon.oben(xx, z), art: 'box', c: [a.p[0] + (i - (n - 1) / 2) * 4.4, a.p[1] + 3, z], n: a.n, e: [1.7, 9, 25], ton: 'metall' });
  });
  const hutze = (x, t, breite, hoehe, lang, ton) => spiegeln(x, (xx) => {
    const z = zAuf(t), a = vonOben(xx, z - lang / 2), b = vonOben(xx, z + lang / 2);
    if (!a || !b || Math.max(a.p[1], b.p[1]) + hoehe > deckelY || !passt([xx, a.p[1] + hoehe / 2 + 2, z], [breite, hoehe, lang])) return;
    const teil = teilVon.oben(xx, z);
    liste.push({ teil, art: 'prisma', x: xx, breite, ton, profil: [[z - lang / 2 + 3, a.p[1] - 3], [z - lang / 2, a.p[1] + hoehe], [z - lang * 0.1, a.p[1] + hoehe], [z + lang / 2, b.p[1] - 3]] });
    liste.push({ teil, art: 'box', c: [xx, a.p[1] + hoehe * 0.52, z - lang / 2 + 0.6], n: [0, 1, 0], e: [breite * 0.8, hoehe * 0.66, 2.4], ton: 'schwarz' });
  });
  const licht = (x, yf, ton, hinten, breite = 11) => spiegeln(x, (xx) => {
    const y = unten + yf * H, a = hinten ? vonHinten(xx, y) : vonVorn(xx, y);
    if (!a || Math.abs(a.n[2]) < 0.35 || !passt([xx, y, a.p[2] + (hinten ? 3 : -3)], [breite, 4, 3], 0.5)) return;
    liste.push({ teil: hinten ? teilVon.hinten() : teilVon.vorn(), art: 'flach', c: a.p, n: a.n, e: [breite, 4.5, 1.6], ton });
  });
  const dorn = (x, yf, laenge, r, ton) => spiegeln(x, (xx) => {
    const y = unten + yf * H, a = vonVorn(xx, y);
    if (!a || !passt([xx, y, a.p[2] - laenge / 2], [r * 2, r * 2, laenge], 1)) return;
    liste.push({ teil: teilVon.vorn(), art: 'kegel', c: a.p, r, l: laenge, n: [a.n[0] * 0.4, 0.05, -1], ton });
  });
  const reling = (yf, ta, tb, ton) => { for (const vz of [-1, 1]) {
    const y = unten + yf * H, a = vonSeite(vz, y, zAuf(ta)), b = vonSeite(vz, y, zAuf(tb));
    if (!a || !b) continue;
    const c = [(a.p[0] + b.p[0]) / 2, y, (a.p[2] + b.p[2]) / 2];
    if (!passt(c, [Math.abs(a.p[0] - b.p[0]) + 7, 7, Math.abs(a.p[2] - b.p[2])], 1)) continue;
    liste.push({ teil: teilVon.seite(vz), art: 'rohr', von: [a.p[0] + vz * 1.5, y, a.p[2]], bis: [b.p[0] + vz * 1.5, y, b.p[2]], r: 3, ton });
  } };

  const heckFrei = bau.heckTyp === 'keine' && !K.buegel, ruhig = K.dekoOben, form2 = bau.form;
  if (!ruhig) {
    // Zeichen der Bauart
    if (form2 === 'pfeil') { finne(B2 * 0.72, 0.66, 1, 19, 3.6, 'akzent', { neig: 0.75 }); lamellen(B2 * 0.36, 0.72, 4, 20); }
    if (form2 === 'nashorn') { finne(0, 0.42, 0.98, 12, 7, 'akzent', { neig: 0.3 }); lamellen(B2 * 0.5, 0.52, 3, 17); }
    if (form2 === 'bulldogge') { hutze(B2 * 0.5, 0.42, 24, 9, 34, 'lack'); lamellen(0, 0.72, 4, 26); }
    if (form2 === 'rennboot') { finne(0, 0.56, 1, 25, 4, 'akzent', { neig: 0.7 }); lamellen(B2 * 0.45, 0.5, 4, 15); }
    if (form2 === 'kaefer') { finne(B2 * 0.3, 0.52, 0.86, 8, 5, 'dunkel', { neig: 0.4 }); }
    if (form2 === 'amboss') { hutze(B2 * 0.56, 0.8, 20, 10, 26, 'akzent'); lamellen(B2 * 0.5, 0.5, 3, 18); }
    if (form2 === 'eisbrecher') { finne(B2 * 0.6, 0.12, 0.62, 7, 8, 'dunkel', { neig: 0.2 }); hutze(0, 0.55, 40, 11, 40, 'akzent'); lamellen(0, 0.82, 4, 34); }
    if (form2 === 'rampe') lamellen(B2 * 0.62, 0.9, 3, 18);
    // Zeichen des Antriebs
    if (heckFrei && (bau.antrieb === 'speed1' || bau.antrieb === 'kraft2')) fluegel(B * 0.84, 17, 'akzent');
    if (/^(speed2|kraft3)$/.test(bau.antrieb)) kuehler(B2 * 0.42, heckFrei ? 0.86 : 0.55, 4);
    if (/^(speed3|kraft4)$/.test(bau.antrieb)) { kuehler(B2 * 0.42, heckFrei ? 0.86 : 0.58, 5); kuehler(B2 * 0.42, heckFrei ? 0.66 : 0.4, 4); }
  }
  if (form2 === 'bulldogge' && !K.dekoVorn) dorn(B2 * 0.84, 0.55, 13, 4.5, 'metall');
  if (form2 === 'eisbrecher' && !K.dekoVorn) dorn(0, 0.62, 18, 6, 'metall');
  if (form2 === 'amboss' || form2 === 'eisbrecher' || bau.stufe) if (!K.dekoSeite) reling(0.42, bau.allrad ? 0.36 : 0.06, bau.allrad ? 0.64 : 0.42, 'eisen');
  if (!K.dekoVorn) licht(wert(bau.breite, 0) * B2 * 0.72, 0.68, 'lichtv', false, 12);
  if (!K.dekoHinten && bau.heckTyp === 'keine') licht(wert(bau.breite, 1) * B2 * 0.7, 0.62, 'lichth', true, 14);
  // Achsstummel: Wo der Rumpf schmaler ist als das Chassis, sieht man sonst ein schwebendes Rad
  for (const r of raeder) liste.push({ teil: r.id, art: 'rohr', von: [Math.sign(r.x) * (B2 - 22), r.y, r.z], bis: [r.x - Math.sign(r.x) * r.b * 0.4, r.y, r.z], r: 5, ton: 'eisen' });
  // Verschraubung (kantig): Bolzen entlang der Deckelkante und an den Flanken – Stahl ist geschweißt
  if (!rund && bau.material !== 'stahl') {
    const setz = (a, teil) => { if (a && !K.sperre.some((s) => [0, 1, 2].every((i) => Math.abs(a.p[i] - s.c[i]) < s.e[i] / 2 + 2))) (bolzen.get(teil) || bolzen.set(teil, []).get(teil)).push([...a.p, ...a.n]); };
    const bolzen = new Map(), n = Math.max(4, Math.round(L / 30));
    for (let i = 0; i <= n; i++) {
      const z = z0 + 9 + (L - 18) * i / n, einzug = form.F.oben + form.F.kante + 7 + (bau.stufe ? 5 : 0);
      for (const vz of [-1, 1]) {
        const x = vz * (form.w(z) - einzug), a = vonOben(x, z);
        if (a && a.n[1] > 0.75 && a.p[1] > unten + H * 0.3) setz(a, teilVon.oben(x, z));
        const b = vonSeite(vz, form.knick + 1, z);
        if (b && Math.abs(b.n[0]) > 0.7 && !raeder.some((r) => Math.sign(r.x) === vz && Math.abs(z - r.z) < r.r + 3)) setz(b, teilVon.seite(vz));
      }
    }
    for (const [teil, punkte] of bolzen) liste.push({ teil, art: 'bolzen', punkte, r: bau.material === 'uhmw' ? 3 : 2.1 });
  }
  return liste;
}

function holen(K) {
  let e = K.schluessel && huellenCache.get(K.schluessel);
  if (!e) {
    e = netzBauen(K);
    if (K.schluessel) { huellenCache.set(K.schluessel, e); if (huellenCache.size > MAX) huellenCache.delete(huellenCache.keys().next().value); }
  }
  return e;
}

export const istKarosserie = (part) => !!part.karosserie;
// Fläche eines Bauteils: { geo (oder null: dieses Blech ist in der Form aufgegangen), naht, anbauten }
export function karosserieTeil(part) {
  const e = holen(part.karosserie), g = e.geos.get(part.id);
  return { geo: g ? g.clone() : null, naht: g?.userData.naht, kanten: g?.userData.kanten, anbauten: e.zierrat.filter((a) => a.teil === part.id) };
}
// Die ganze Hülle in den Koordinaten eines Teils (für Aufkleber, die über Kanten laufen)
export function karosserieGanz(part) {
  if (!part.karosserie) return null;
  return { geo: holen(part.karosserie).ganz, versatz: part.pos.map((v) => -v * MM) };
}

// ---------- Beschreibung aus dem fertigen Bauplan ----------
// Wird von module.js am Ende von generiereBot aufgerufen. boxen: Waffenbereiche (huelle.js), quader: teilQuader
const HUELLE = /^(grund$|wand-|deckel|heckplatte|stirn|radschutz-|traeger)/;
export function karosserieAnlegen(bp, k, d) {
  const { L, B, unten, oben, bauart, panzer, frei, balken, quader, radVon, voll, kasten: kf, buegel } = d;
  const masse = (p) => p.form === 'block' ? [p.dims.laenge, p.dims.hoehe, p.dims.breite] : p.form === 'keil' ? [p.dims.breite, p.dims.hoehe, p.dims.laenge] : [p.dims.laenge, p.dims.dicke, p.dims.breite];
  const gerade = (p) => !(p.rot || []).some((w) => w % 360);
  const huelle = bp.parts.filter((p) => ((HUELLE.test(p.id) && ['block', 'lochplatte'].includes(p.form)) || (/^keil(-[lr])?$/.test(p.id) && !p.design)) && gerade(p));
  if (!huelle.some((p) => p.id === 'grund')) return;
  const alsKasten = (p) => ({ id: p.id, pos: p.pos.slice(), c: p.pos.slice(), e: masse(p) });
  const teile = huelle.map(alsKasten), raeder = bp.parts.filter((p) => p.art === 'antrieb').map((p) => { const r = radVon(p); return { id: p.id, x: p.pos[0], y: p.pos[1], z: p.pos[2], r: r.specs.durchmesser / 2, b: r.specs.breite }; });
  const innen = [], B2 = B / 2, z0 = L / 2, sperre = [];
  const ecken = (q, luft, maxX = B2 - 1) => { for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const x = Math.abs(q.center[0] + sx * q.ext[0] / 2), y = q.center[1] + sy * q.ext[1] / 2, z = q.center[2] + sz * q.ext[2] / 2;
    innen.push([Math.min(maxX, x), Math.min(oben - luft - 0.2, Math.max(unten + 4, y)), Math.max(-z0 + 3, Math.min(z0 - 3, z)), luft]);
  } };
  // Neben einer stehenden Scheibe oder Trommel bleibt in der Mitte Platz für den Rotor
  const rotoren = bp.parts.filter((p) => p.waffe?.achse === 'quer');
  const rotorSpalt = (q) => rotoren.reduce((m, r) => { const R = r.dims.durchmesser / 2 + 8, t = (r.dims.dicke || r.dims.laenge || 0) / 2 + 6; return Math.abs(q.center[2] - r.pos[2]) < R + q.ext[2] / 2 ? Math.max(m, t) : m; }, 0);
  let dekoOben = false, dekoVorn = false, dekoHinten = false, dekoSeite = false;
  for (const p of bp.parts) {
    // Kleine Elektronik darf dem Grundriss ausweichen: Sie wird nur weiter innen (und schmaler) gezeichnet, nicht versetzt
    if (/^(empfaenger|schalter|regler-|magnet-)/.test(p.id)) {
      const q = quader(p)[0], vz = Math.sign(p.pos[0]) || 1;
      if (Math.abs(q.center[2]) >= z0) continue;
      const halb = q.ext[0] / 2, aussen = Math.abs(q.center[0]) + halb, spalt = rotorSpalt(q);
      let platz = B2 - 2;
      for (const z of [q.center[2] - q.ext[2] / 2, q.center[2] + q.ext[2] / 2]) platz = Math.min(platz, wert(bauart.breite, Math.max(0, Math.min(1, (z + z0) / L))) * B2 - 7);
      platz = Math.max(platz, spalt + 9);
      const innenX = Math.max(spalt, Math.min(Math.abs(q.center[0]) - halb, platz - 2 * halb)), s = Math.min(1, (platz - innenX) / (2 * halb));
      if (aussen > platz) { const x = innenX + s * halb; p.optik = { dx: vz * x - p.pos[0], sx: s }; q.center[0] = vz * x; q.ext[0] *= s; }
      ecken(q, 1.2);
    }
    else if (/^(akku|waffenmotor|tank)/.test(p.id)) { const q = quader(p)[0]; if (Math.abs(q.center[2]) < z0) ecken(q, 1.2); }
    else if (p.art === 'antrieb') { const q = quader(p)[1]; if (q) ecken(q, 1, B2 - 15); }
    else if (p.id === 'aufrichter') { const q = quader(p)[0], hier = { center: [q.center[0], oben, q.center[2]], ext: [q.ext[0], 0.1, q.ext[2]] }; ecken(hier, 0); sperre.push({ c: q.center, e: [q.ext[0] + 6, 60, q.ext[2] + 10] }); }
    else if (p.art === 'deko' && p.grundform) {
      // Von Hand gesetzte Formen sitzen auf Deckel, Wand oder Bug – dort bleibt die Fläche, wo sie im Kasten wäre
      const g = p.grundform, m = [g.b, g.t], rx = Math.min(p.pos[0] < 0 ? -p.pos[0] : p.pos[0], B2), halb = Math.min(m[0], m[1]) * 0.35;
      const basis = g.basis;
      sperre.push({ c: p.pos.slice(), e: [Math.max(g.b, g.h) * 0.9, Math.max(g.h, g.t) * 0.9, Math.max(g.t, g.b) * 0.9] });
      if (basis === 'oben') { dekoOben = true; if (p.pos[1] - g.h / 2 < oben + 3) for (const dz of [-1, 1]) for (const dx of [-1, 1]) if (Math.abs(p.pos[2] + dz * halb) < z0) innen.push([Math.min(B2 - 3, Math.abs(p.pos[0] + dx * halb)), oben - 0.3, p.pos[2] + dz * halb, 0]); }
      else if (basis === 'vorne') { dekoVorn = true; innen.push([Math.min(rx, B2 - 6), Math.max(unten + 4, Math.min(oben - 3, p.pos[1])), -z0 + 0.5, 0]); }
      else if (basis === 'hinten') { dekoHinten = true; innen.push([Math.min(rx, B2 - 6), Math.max(unten + 4, Math.min(oben - 3, p.pos[1])), z0 - 0.5, 0]); }
      else { dekoSeite = true; if (Math.abs(p.pos[2]) < z0) innen.push([B2 - 0.5, Math.max(unten + 4, Math.min(oben - 4, p.pos[1])), p.pos[2], 0]); }
    }
  }
  const K = {
    L, B, unten, oben, bau: bauart, panzer, raeder, innen, teile, sperre, dekoOben, dekoVorn, dekoHinten, dekoSeite, buegel,
    // nur was den Rumpf überhaupt berührt
    frei: [...frei.filter((b) => b.min[1] < oben + 45 && b.max[2] > -z0 - 40 && b.min[2] < z0 + 40).map((b) => ({ c: b.min.map((v, i) => (v + b.max[i]) / 2), e: b.min.map((v, i) => b.max[i] - v) })), ...balken.map((kreis) => ({ kreis }))],
    voll, kasten: kf,
    buckel: teile.filter((q) => /^deckel-buckel/.test(q.id)), traeger: teile.filter((q) => /^traeger/.test(q.id)), keile: teile.filter((q) => /^keil/.test(q.id)),
  };
  K.schluessel = JSON.stringify(K);
  // Nicht mitkopieren und nicht speichern: Der Bauplan bleibt schlank, die Beschreibung hängt unsichtbar daran
  for (const p of [...huelle, ...bp.parts.filter((x) => x.art === 'antrieb')]) { p.karosserie = K; p.akzent = d.akzent; }
  bp.bauart = { name: bauart.name, form: bauart.form };
}
