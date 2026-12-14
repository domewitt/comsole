// Die Blätter im Planschrank: Blatt 1 (Werkstatt und Erstbau) und für jede weitere Stufe der Karriere (bis 100) ein
// Gegner-Datenblatt. Der Gegner wird aus seinem echten Bauplan gezeichnet (Chassis, Front, Waffe, Panzerung) –
// in Draufsicht und Seitenansicht, mit Steckbrief, Hildes Randnotizen und der Herausforderung des Tages als Vermerk.
// Jedes Blatt hat genau so viele Zeichenschritte wie Sätze in ERZAEHLUNG (src/erzaehlung.js).
import { SLOTS } from './module.js';
import { KLASSEN } from './gegnerTypen.js';
import { ERZAEHLUNG, NOTIZEN } from './erzaehlung.js';
import { rahmenUndSchriftfeld } from './zeichnung.js';
import { rissMasse, rissMassstab, rissOben, rissSeite } from './riss.js';
import { buildKatalog } from './model.js';
import { storyStufe, kapitelFuer, EREIGNISSE } from './story.js';

const KAT = buildKatalog();

export const hatBlatt = (n) => !!ERZAEHLUNG[n];
export const blattTexte = (n) => ERZAEHLUNG[n] || [];
// Datum im Schriftfeld: Kapitel 1 im ersten Vierteljahr, danach ein Monat je Kapitel (Kapitel 2 = April … Kapitel 10 = Dezember)
const DATUM = (n) => n <= 10 ? `${String(1 + ((n * 3) % 27)).padStart(2, '0')}.0${1 + Math.floor((n - 1) / 4)}.`
  : `${String(1 + ((n * 7) % 28)).padStart(2, '0')}.${String(Math.floor((n - 1) / 10) + 2).padStart(2, '0')}.`;
export const blattDatum = DATUM;

// Was Hilde je Gegner anmerkt: Notiz (Bleistift), Kreis und Text in Rot, Prämie, Vermerk der Herausforderung.
// Kapitel 1 steht hier von Hand; ab Kapitel 2 kommen Notiz, Kreis und Rotstift aus src/geschichte/kapitelNN.js (NOTIZEN),
// Prämie, Vermerk, Boss und Rivale aus der Story (datenFuer).
const DATEN = {
  2: { notiz: ['Keil runter –', 'unter die Trommel!'], kreis: 'front', rot: 'null Panzer!' },
  3: { notiz: ['drückt an die Bande –', 'nicht mitschieben'], kreis: 'heck', rot: 'hinten offen!', praemie: 'Finish zeigen' },
  4: { notiz: ['nicht draufstellen!', 'von der Seite kommen'], kreis: 'deckel', rot: 'Klappe!', praemie: '3 kritische Treffer', vermerk: ['Ersatzteil nicht geliefert', 'ein Modul eine Stufe tiefer'] },
  5: { notiz: ['nicht frontal', 'stehen bleiben!'], kreis: 'seite', rot: 'Seiten offen', praemie: '70 % heil bleiben', schwenk: true },
  6: { notiz: ['anrennen lassen,', 'dann von der Seite'], kreis: 'seite', rot: 'viel Motor, wenig Hirn', fahrer: 'Vinz Vollgas' },
  7: { notiz: ['an der Bande stellen,', 'nicht hinterherjagen'], kreis: 'seite', rot: 'Radschutz!', vermerk: ['Funkstörung', 'von Hand lenken'] },
  8: { notiz: ['Wucht prallt ab –', 'umwerfen!'], kreis: 'deckel', rot: 'kein Aufrichter', praemie: 'K.o., keine Jury' },
  9: { notiz: ['schnell bleiben,', 'nie frontal anfahren'], kreis: 'seite', rot: 'Seite = hilflos', vermerk: ['Transportschaden', 'eine Sektion startet mit 50 %'] },
  10: { notiz: ['Geduld!', 'nicht an die Bande'], kreis: 'front', rot: 'unter die Gabel', praemie: '70 % heil bleiben', boss: true },
};

// Kurzform der Prämie für Hildes Kasten und der Herausforderung für den roten Änderungsvermerk
const PRAEMIE_KURZ = { finisher: 'Finish zeigen', blitz: 'K.o. unter 45 s', heil: '70 % heil bleiben', krits: '3 kritische Treffer', grube: 'ab in die Grube', ko: 'K.o., keine Jury', hausbot: 'Hausbot zerlegen' };
const VERMERK_KURZ = {
  manuell: 'von Hand lenken', lieferung: 'ein Modul eine Stufe tiefer', strom: 'weniger Energie für alle', schaden: 'eine Sektion startet mit 50 %',
  kurz: 'Kampfzeit nur 1:30', tuning: 'Gegner +2 Feinschliff', ueberzahl: 'zwei Gegner, etwas schwächer', partner: '2 gegen 2 mit Partner',
  verbot_spinner: 'keine Spinner, keine Trommel', verbot_heck: 'Heckwaffe ausbauen', verbot_panzer: 'Panzer höchstens Stufe 1',
};
function datenFuer(n) {
  if (DATEN[n]) return DATEN[n];
  const st = storyStufe(n), E = st.ereignis ? EREIGNISSE[st.ereignis] : null;
  const titel = E ? E.titel.replace(/:.*$/, '') : null;
  return {
    ...(NOTIZEN[n] || {}),
    boss: st.boss, fahrer: st.rivale ? 'Vinz Vollgas' : null, arena: st.arena,
    praemie: st.kuer ? PRAEMIE_KURZ[st.kuer] : null,
    vermerk: E ? [titel, VERMERK_KURZ[st.ereignis] || ''] : null,
  };
}

// Ein Blatt zeichnen: n = Stufe, g = Gegner (aus storyKampf). Liefert die Stelle für Hildes Kürzel im Feld „Geprüft“.
// name: Kampfname des Spielers – Dome spricht ihn nicht, er steht als Eintrag in der Änderungstabelle des Schriftfelds
export function zeichneBlatt(z, n, g, name) {
  if (n === 1) return blattEins(z, name);
  return datenblatt(z, n, g, name);
}

// =====================================================================
// Blatt 1: Werkstatt und Erstbau
// =====================================================================
function blattEins(z, name) {
  const { L, P, R, K, T, F } = z;
  z.schritt(0);
  const sf = rahmenUndSchriftfeld(z, { datum: DATUM(1), massstab: '1:50 · 1:5 · 2:1', benennung: 'WERKSTATT UND ERSTBAU', unter: 'Kapitel 1 · Hinterhof-Liga · Stufe 1', nummer: 'RKA-K01-001', werkstoff: 'AlMgSi1 · Hardox 450', stufe: 1, blatt: '1 / 10',
    aenderungen: [['a', 'Erstausgabe', DATUM(1), 'H.'], ...(name ? [['b', `Kampfname: ${name}`, DATUM(1), 'D.']] : [])] });

  z.schritt(1);
  L(105, 150, 565, 150, 'k'); L(105, 402, 565, 402, 'k'); L(150, 100, 150, 450, 'k'); L(510, 100, 510, 450, 'k');
  P('M510 201 V150 H150 V200 M150 254 V402 H510 V351');
  P('M524.4 201 V135.6 H135.6 V200 M135.6 254 V416.4 H524.4 V351');
  L(510, 201, 524.4, 201); L(510, 351, 524.4, 351); L(135.6, 200, 150, 200); L(135.6, 254, 150, 254);
  z.schraffur((cp) => {
    [[135.6, 135.6, 388.8, 14.4], [135.6, 135.6, 14.4, 64.4], [135.6, 254, 14.4, 162.4], [135.6, 402, 388.8, 14.4], [510, 135.6, 14.4, 65.4], [510, 351, 14.4, 65.4]]
      .forEach(([x, y, w, h]) => z.roh('rect', { x, y, width: w, height: h }, cp));
  }, [135.6, 135.6, 388.8, 280.8], 4.2);
  L(517.2, 201, 517.2, 351, 'n');
  L(150, 254, 204, 254); P('M204 254 A54 54 0 0 0 150 200', 'n');
  R(395, 203, 113, 146, 'v'); [423, 451, 479].forEach((x) => L(x, 203, x, 349, 'v'));
  T(452, 362, 'Sektionaltor', 'tl', { 'text-anchor': 'middle' }); T(452, 373, 'oben liegend', 'tl', { 'text-anchor': 'middle' });
  R(160, 150, 180, 36); R(300, 152, 24, 10, 'n'); T(250, 175, 'Werkbank', 'tl', { 'text-anchor': 'middle' });
  R(186, 158, 10, 9, 'n'); P('M196 158 L200 159 L200 166 L196 167', 'n');
  R(360, 150, 140, 22);
  for (let i = 0; i < 4; i++) { const x0 = 360 + i * 35; if (i) L(x0, 150, x0, 172, 'n'); L(x0, 150, x0 + 35, 172, 'n'); L(x0, 172, x0 + 35, 150, 'n'); }
  T(430, 184, 'Regal', 'tl', { 'text-anchor': 'middle' });
  R(334, 236, 12, 12, 'n'); L(334, 236, 346, 248, 'n'); L(346, 236, 334, 248, 'n'); T(351, 246, 'BA', 'tl');
  z.bemH(150, 402, 510, 402, 446, '6000');
  z.bemH(135.6, 416.4, 524.4, 416.4, 470, '6480');
  z.bemV(150, 150, 150, 402, 84, '4200');
  z.bemV(135.6, 200, 135.6, 254, 110, '900');
  z.bemV(524.4, 201, 524.4, 351, 562, '2500');
  z.bemH(160, 150, 340, 150, 112, '3000');
  z.ansicht(150, 507, 'Grundriss Werkstatt', 'M 1:50', 128);

  z.schritt(2);
  z.zufall(5);
  const plane = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    const f = 1 / Math.pow(Math.pow(Math.abs(c), 3) + Math.pow(Math.abs(s), 3), 1 / 3);
    const r = 1 + (z.rnd() - 0.5) * 0.09;
    return [220 + 54 * c * f * r, 346 + 44 * s * f * r];
  });
  P(z.glatt(plane), 'h');
  P('M182 318 Q 203 342 197 380', 'h duenn'); P('M238 308 Q 250 342 263 372', 'h duenn'); P('M205 304 Q 214 322 212 340', 'h duenn');
  const hex = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i; return [220 + 34 * Math.cos(a), 346 + 34 * Math.sin(a)]; });
  P(z.zug(hex, true), 'v'); K(220, 346, 13, 'v');
  L(178, 346, 262, 346, 'm'); L(220, 304, 220, 388, 'm');
  T(290, 366, 'die Mutter.', 'rt'); T(290, 387, 'Nicht anfassen!', 'rt');
  P('M287 357 Q 276 349 264 347', 'r'); z.pfeil(261, 347, -1, -0.05, 'rf', 9, 3);

  z.schritt(3);
  K(193, 163, 14, 'n'); L(204, 172, 230, 204, 'n'); T(233, 216, 'A', 'tv');
  L(680, 110, 1002, 110, 'k'); L(680, 338, 1002, 338, 'k'); L(700, 90, 700, 360, 'k'); L(982, 90, 982, 360, 'k');
  R(700, 110, 216, 228, 'w', 5);
  P('M916 110 L982 116 L982 332 L916 338');
  L(916, 110, 916, 338, 'n');
  [[715, 116], [841, 116], [715, 314], [841, 314]].forEach(([x, y]) => R(x, y, 60, 18, 'v'));
  [[730, 138], [856, 138], [730, 290], [856, 290]].forEach(([x, y]) => R(x, y, 30, 20, 'v'));
  R(768, 184, 80, 80, 'v'); R(710, 196, 40, 56, 'v');
  T(808, 247, 'Akku', 'tl', { 'text-anchor': 'middle' }); T(730, 241, 'Strg.', 'tl', { 'text-anchor': 'middle' });
  K(712, 124, 6); K(712, 124, 2.5, 'n');
  [740, 800, 860].forEach((x) => [118, 330].forEach((y) => K(x, y, 2.2, 'n')));
  [127, 321].forEach((y) => K(950, y, 2.2, 'n'));
  L(684, 224, 1000, 224, 'm'); L(745, 96, 745, 352, 'm'); L(871, 96, 871, 352, 'm');
  L(680, 224, 694, 224, 'wr'); L(988, 224, 1002, 224, 'wr');
  L(687, 226, 687, 240, 'n'); z.pfeil(687, 249, 0, 1); L(995, 226, 995, 240, 'n'); z.pfeil(995, 249, 0, 1);
  T(683, 266, 'B', 'tv', { 'text-anchor': 'middle' }); T(999, 266, 'B', 'tv', { 'text-anchor': 'middle' });
  z.bemH(700, 110, 982, 116, 80, '470');
  z.bemV(700, 110, 700, 338, 668, '380');
  z.bemH(745, 352, 871, 352, 380, '210');
  z.bemH(916, 338, 982, 332, 380, '110');
  z.ansicht(700, 410, 'Einzelheit A  –  Dein Bot, Draufsicht', 'M 1:5', 214);

  z.schritt(4);
  L(700, 352, 700, 560, 'k'); L(916, 352, 916, 560, 'k'); L(982, 352, 982, 560, 'k');
  L(688, 540, 1002, 540);
  for (let x = 694; x < 1002; x += 9) L(x, 541, x - 6, 548, 'n sch');
  R(700, 487, 216, 48); R(703, 490, 210, 42, 'n');
  P('M700 487 H916 V535 H700 Z M703 490 V532 H913 V490 Z', 'f');
  P('M916 492 L982 539.2 L983.7 536.8 L917.7 489.6 Z');
  K(916, 489, 3, 'n');
  [745, 871].forEach((cx) => {
    P(`M${cx - 16.6} 535 A30 30 0 0 0 ${cx + 16.6} 535`);
    P(`M${cx + 16.6} 535 A30 30 0 1 0 ${cx - 16.6} 535`, 'v');
    K(cx, 510, 8, 'v');
    L(cx - 38, 510, cx + 38, 510, 'm'); L(cx, 472, cx, 550, 'm');
  });
  R(768, 504, 80, 26, 'n'); L(768, 504, 848, 530, 'n'); L(848, 504, 768, 530, 'n'); T(808, 500, 'Akku', 'tl', { 'text-anchor': 'middle' });
  R(710, 507, 40, 22, 'n'); T(730, 521, 'Strg.', 'tl', { 'text-anchor': 'middle' });
  K(972, 531, 16, 'n'); L(985, 522, 1008, 506, 'n'); T(1012, 508, 'C', 'tv');
  P('M938 540 A44 44 0 0 1 946.2 514.4', 'n'); z.pfeil(938, 540, 0, 1, 'f', 8, 2); z.pfeil(946.2, 514.4, 0.582, -0.813, 'f', 8, 2);
  T(925, 527, '36°', 'tm');
  z.bemV(700, 487, 700, 535, 676, '80');
  L(892, 518, 892, 557, 'n'); z.pfeil(892, 535, 0, 1, 'f', 7, 2); z.pfeil(892, 540, 0, -1, 'f', 7, 2); T(896, 529, '8', 't');
  z.ansicht(700, 592, 'Schnitt B–B', 'M 1:5', 76);
  const kT = [1185, 554], kE1 = [1046.8, 455.1], kT2 = [1202.5, 529.6], kE2 = [1064.3, 430.7];
  L(1025, 560, 1222, 560);
  for (let x = 1031; x < 1222; x += 9) L(x, 561, x - 6, 568, 'n sch');
  P(`M${kE1} L${kT} L${kT2} L${kE2}`);
  P(z.bruch(kE2, kE1), 'n');
  z.schraffur((cp) => z.roh('polygon', { points: [kE1, kT, kT2, kE2].map((q) => q.join(',')).join(' ') }, cp), [1046, 430, 158, 125], 5.5, 1);
  L(1188, 554, 1218, 554, 'n'); L(1212, 536, 1212, 578, 'n'); z.pfeil(1212, 554, 0, 1, 'f', 7, 2); z.pfeil(1212, 560, 0, -1, 'f', 7, 2); T(1216, 549, '1', 't');
  K(1120, 492, 1.8, 'f'); L(1120, 492, 1150, 440, 'n'); L(1150, 440, 1222, 440, 'n'); T(1222, 435, 'Hardox 450, s = 5', 't', { 'text-anchor': 'end' });
  L(1186, 552, 1165, 583, 'n'); L(1165, 583, 1040, 583, 'n'); T(1042, 579, 'Schneide gefast 0,5 × 45°', 't');
  z.ansicht(1030, 612, 'Einzelheit C', 'M 2:1', 74);
  {
    const O = [1115, 168], c3 = 0.866;
    const pj = (x, y, zz) => [O[0] + c3 * (x - y), O[1] + 0.5 * (x + y) - zz];
    const Lb = 90, W = 95, H = 22, c = 2, Lw = 117.5;
    const pfad = (pts, zu) => z.zug(pts.map((q) => pj(...q)), zu);
    P(pfad([[0, W, c], [0, W, H], [0, 0, H], [Lb, 0, H], [Lw, 0, 0], [Lw, W, 0], [Lb, W, c]], true));
    P(pfad([[0, W, H], [Lb, W, H], [Lb, 0, H]]));
    P(pfad([[Lb, W, H], [Lw, W, 0]]));
    P(pfad([[Lb, W, H], [Lb, W, c]]), 'n');
    const ellipse = (xc, zc, r, k, yy = W + 1) => P(z.zug(Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * 2 * Math.PI; return pj(xc + r * Math.cos(t), yy, zc + r * Math.sin(t)); }), true), k);
    [18.75, 71.25].forEach((xc) => { ellipse(xc, 12.5, 12.5, 'pf'); ellipse(xc, 12.5, 8.5, 'n'); ellipse(xc, 12.5, 3, 'n'); });
    P(z.zug(Array.from({ length: 25 }, (_, i) => { const t = (i / 24) * 2 * Math.PI; return pj(8 + 3 * Math.cos(t), 10 + 3 * Math.sin(t), H); }), true), 'n');
    P(pfad([[Lb + 6, 8, H - 4.8], [Lb + 6, W - 8, H - 4.8]]), 'n');
    z.ansicht(1035, 320, 'Isometrie', 'unmaßstäblich', 62);
  }

  z.schritt(5);
  z.zufall(77);
  T(96, 552, 'Hinterhof, Samstag 14 Uhr', 'ht gross');
  P(`M112 572 ${Array.from({ length: 12 }, (_, i) => `Q ${125 + i * 40} ${(570 + (z.rnd() - 0.5) * 4).toFixed(1)} ${132 + (i + 1) * 40} ${(572 + (z.rnd() - 0.5) * 3).toFixed(1)}`).join(' ')}`, 'h');
  for (let x = 130; x < 600; x += 40) L(x, 564, x + (z.rnd() - 0.5) * 2, 578, 'h');
  T(486, 594, '≈ 20 Zuschauer', 'ht');
  z.skizzeRechteck(140, 590, 330, 104);
  for (let x = 162; x < 470; x += 22) L(x + (z.rnd() - 0.5) * 1.5, 592, x + (z.rnd() - 0.5) * 1.5, 692, 'h duenn');
  T(480, 690, 'Paletten, 3 × 3 m', 'ht');
  z.skizzeRechteck(360, 614, 62, 46);
  P('M354 606 L355 668', 'h'); P('M351 606 L352 668', 'h');
  [[366, 607], [400, 607], [366, 661], [400, 661]].forEach(([x, y]) => z.skizzeRechteck(x, y, 15, 6));
  T(290, 646, 'Gegner', 'ht');
  z.skizzeRechteck(152, 630, 20, 26); P('M172 630 L197 634 L197 652 L172 656', 'h');
  T(150, 622, 'du', 'ht');
  P('M202 650 C 250 712, 420 712, 450 652', 'hv'); z.pfeil(452, 648, 0.45, -0.89, 'hf', 10, 3.2);
  T(236, 728, 'außen rum, dann von hinten', 'ht');
  P(z.kringel(430, 637, 22, 33), 'r');
  T(460, 627, 'hinten offen!', 'rt');

  z.schritt(6);
  T(706, 463, 'Akku mittig – gut so.', 'ht');
  P('M792 469 Q 815 482 828 499', 'h'); z.pfeil(831, 504, 0.5, 0.87, 'hf', 8, 2.6);
  T(876, 461, 'flach halten!', 'rt');
  P('M926 467 Q 945 488 948 509', 'r'); z.pfeil(949, 515, 0.12, 0.99, 'rf', 9, 3);
  void F;
  return sf;
}

// =====================================================================
// Gegner-Datenblatt (Stufe 2–10)
// =====================================================================
// Waffentyp aus dem Bauplan (für Hildes Plan-Skizze)
const waffenTyp = (k) => SLOTS.waffe.optionen[k.waffe]?.typ || 'keine';

const heckTyp = (k) => (k.heckwaffe && k.heckwaffe !== 'keine' ? SLOTS.heckwaffe?.optionen[k.heckwaffe]?.typ || 'trommel' : null);

function datenblatt(z, n, g, name) {
  const { L, P, R, T } = z;
  const d = datenFuer(n);
  const kap = kapitelFuer(n), K = kap.nr, imKapitel = n - (K - 1) * 10;
  const k = g.konfig;
  const klasse = KLASSEN[g.klasse] || null;
  const opt = (slot, id) => SLOTS[slot]?.optionen[id]?.name || '–';
  const nr = String(n).padStart(3, '0');
  const aenderungen = [['a', 'Erstausgabe', DATUM(n), 'H.']];
  if (d.vermerk) aenderungen.push(['b', `Änderung des Tages: ${d.vermerk[0]}`, DATUM(n), 'Ltg.']);
  if (name) aenderungen.push([String.fromCharCode(97 + aenderungen.length), `Herausforderer: ${name}`, DATUM(n), 'D.']);

  // Maßstab: der größte genormte, bei dem Draufsicht und Seitenansicht in ihre Felder passen – für beide Ansichten gleich
  const M = rissMasse(g.bp);
  const ms = rissMassstab(M, 410, 300, 175, 470, 205), s = ms.s;

  z.schritt(0);
  const sf = rahmenUndSchriftfeld(z, {
    datum: DATUM(n), massstab: ms.name, benennung: g.name.toUpperCase(), unter: `Gegner · Kapitel ${K} · ${kap.name} · Stufe ${n}${d.boss ? ' · Boss' : ''}`,
    nummer: `RKA-K${String(K).padStart(2, '0')}-${nr}`, werkstoff: opt('material', k.material), stufe: n, blatt: `${imKapitel} / 10`, aenderungen,
  });
  if (d.boss) { R(78, 46, 150, 34, 'wr'); T(153, 70, `BOSS · STUFE ${n}`, 'tg', { 'text-anchor': 'middle' }); }
  if (d.fahrer) { T(80, 66, `Fahrer: ${d.fahrer}`, 'tg'); L(80, 71, 250, 71, 'n'); }

  // Draufsicht – aus dem echten Bauplan, Front nach rechts
  z.schritt(1);
  const hx = 355 - (M.L * s) / 2, ym = 258 - ((M.min[0] + M.max[0]) / 2) * s;
  const oy1 = ym + M.min[0] * s, oy2 = ym + M.max[0] * s, ox2 = hx + M.L * s;
  L(hx - 24, oy1, ox2 + 24, oy1, 'k'); L(hx - 24, oy2, ox2 + 24, oy2, 'k');
  L(hx, oy1 - 50, hx, oy2 + 20, 'k'); L(ox2, oy1 - 50, ox2, oy2 + 20, 'k');
  const ob = rissOben(z, g.bp, M, hx, ym, s);
  z.bemH(hx, oy1, ox2, oy1, oy1 - 34, String(Math.round(M.L)));
  z.bemV(hx, oy1, hx, oy2, hx - 30, String(Math.round(M.W)));
  z.ansicht(hx, Math.max(oy2 + 66, 380), 'Draufsicht', `M ${ms.name}`, 76);

  // Seitenansicht und Steckbrief
  z.schritt(2);
  const sx = 955 - (M.seite.L * s) / 2 + (M.seite.zMax - M.max[2]) * s, yb = 300;
  L(sx, yb - M.H * s - 40, sx, yb + 30, 'k'); L(sx + M.L * s, yb - M.H * s - 40, sx + M.L * s, yb + 30, 'k');
  const se = rissSeite(z, g.bp, M, sx, yb, s);
  z.bemV(sx, se.oben, sx, yb, sx - 26, String(Math.round(M.H)));
  // Raddurchmesser mit Hinweislinie
  const rad = g.bp.parts.find((p) => p.art === 'antrieb' && p.pos[0] > 0);
  const radDm = rad ? KAT.get(rad.radId)?.specs?.durchmesser : null;
  if (radDm) {
    const cx = se.X(rad.pos[2]), cy = se.Y(rad.pos[1]), r = (radDm / 2) * s, a = 0.75 * Math.PI;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    L(px, py, px - 26, py + 30, 'n'); L(px - 26, py + 30, px - 60, py + 30, 'n');
    z.pfeil(px, py, Math.cos(a) * -1, Math.sin(a) * -1, 'f', 7, 2);
    T(px - 58, py + 26, `Ø${radDm}`, 't');
  }
  z.ansicht(sx, yb + 50, 'Seitenansicht', `M ${ms.name}`, 92);
  // Steckbrief als Tabelle
  const tx = 700, ty = 425, zeilen = [
    ['Gegnerklasse', klasse?.name || g.stil || '–'],
    ['Waffe', opt('waffe', k.waffe)],
    ...(heckTyp(k) ? [['Heckwaffe', opt('heckwaffe', k.heckwaffe)]] : []),
    ['Front', opt('front', k.front)],
    ['Antrieb', opt('antrieb', k.antrieb)],
    ['Chassis', opt('chassis', k.chassis)],
  ];
  T(tx, ty - 10, 'Steckbrief', 'tv');
  R(tx, ty, 300, 26 * (zeilen.length + 1));
  zeilen.forEach(([a, b], i) => {
    const y = ty + 26 * i;
    if (i) L(tx, y, tx + 300, y, 'n');
    T(tx + 6, y + 17, a, 'tl'); T(tx + 100, y + 18, b, 't');
  });
  L(tx + 94, ty, tx + 94, ty + 26 * (zeilen.length + 1), 'n');
  const yp = ty + 26 * zeilen.length;
  L(tx, yp, tx + 300, yp, 'n');
  T(tx + 6, yp + 17, 'Panzerung', 'tl');
  const pz = k.panzer || {};
  [['F', pz.front], ['L', pz.links], ['R', pz.rechts], ['H', pz.heck], ['D', pz.deckel]].forEach(([b, v], i) => {
    const x = tx + 104 + i * 39;
    T(x, yp + 18, b, 't');
    for (let j = 0; j < 3; j++) R(x + 10 + j * 8, yp + 9, 6, 9, j < (v || 0) ? 'f' : 'n');
  });

  // Hildes Notizen
  z.schritt(3);
  z.zufall(n * 13);
  const ru = M.rumpf, rx1 = ob.X(ru.max[2]), rx2 = ob.X(ru.min[2]), ry1 = ob.Y(ru.min[0]), ry2 = ob.Y(ru.max[0]), fx = ob.X(M.min[2]);
  const rm = (rx1 + rx2) / 2, rh = (ry2 - ry1) / 2;
  const kreis = {
    heck: [rx1 - 4, ym, 22, rh * 0.8, rx1 - 60, oy2 + 34],
    front: [fx - 16, ym, 30, rh * 0.85, fx - 50, oy2 + 40],
    seite: [rm, ry2 + 2, (rx2 - rx1) / 2 * 0.95, 20, rx2 + 10, ry2 + 34],
    deckel: [rm, ym, (rx2 - rx1) / 2 * 0.6, rh * 0.6, rm + 46, oy1 - 54],
  }[d.kreis || 'deckel'];
  P(z.kringel(kreis[0], kreis[1], kreis[2], kreis[3]), 'r');
  T(kreis[4], kreis[5], d.rot || '', 'rt');
  if (d.schwenk) {
    const arm = g.bp.parts.find((p) => p.art === 'form' && ['hammer', 'flipper', 'klemme'].includes(p.form));
    const zx = arm ? se.X(arm.pos[2]) + 10 : sx + M.L * s * 0.6, zy = (arm ? se.Y(arm.pos[1]) : se.oben) - 26;
    T(zx - 110, Math.max(92, zy - 70), 'Schwenkbereich!', 'rt');
    P(`M${zx - 50} ${Math.max(98, zy - 64)} Q ${zx - 14} ${zy - 50} ${zx - 4} ${zy - 8}`, 'r'); z.pfeil(zx - 3, zy - 3, 0.15, 0.99, 'rf', 9, 3);
  }
  // Hildes Plan: Bleistiftskizze von oben – du, der Gegner, der Weg und die Gefahrenzone
  const px = 112, py = 548, pw = 300, ph = 140;
  T(px - 4, py - 12, 'Plan:', 'ht gross');
  z.skizzeRechteck(px, py, pw, ph);
  // Die Halle in der Skizze: Grube, Bodensägen oder die Ecken der Hausbots
  if (d.arena === 'grube') {
    const qx = px + pw * 0.36, qy = py + 14;
    z.skizzeRechteck(qx, qy, 40, 28);
    for (let i = 1; i < 5; i++) P(`M${qx + i * 8} ${qy + 1} L${qx + i * 8 - 10} ${qy + 27}`, 'h duenn');
    T(qx + 46, qy + 18, 'Grube', 'ht klein');
  } else if (d.arena === 'saegewerk') {
    [[px + pw * 0.42, py + ph * 0.74], [px + pw * 0.88, py + ph * 0.2]].forEach(([cx, cy]) => {
      P(z.kringel(cx, cy, 11, 11), 'h');
      L(cx - 15, cy, cx + 15, cy, 'h duenn');
    });
    T(px + pw * 0.42 + 16, py + ph * 0.74 + 18, 'Sägen', 'ht klein');
  } else if (d.arena === 'hausbots') {
    P(`M${px + 2} ${py + 34} L${px + 2} ${py + 2} L${px + 34} ${py + 2} Z`, 'h');
    P(`M${px + pw - 2} ${py + ph - 34} L${px + pw - 2} ${py + ph - 2} L${px + pw - 34} ${py + ph - 2} Z`, 'h');
    T(px + pw - 104, py + ph - 10, 'Hausbot', 'ht klein');
  }
  const gx = px + pw * 0.66, gy = py + ph * 0.45;
  z.skizzeRechteck(gx - 22, gy - 17, 44, 34);
  P(`M${gx - 26} ${gy - 18} L${gx - 27} ${gy + 18}`, 'h');
  if (waffenTyp(k) !== 'keine' || d.kreis === 'front') {
    const gefahr = d.kreis === 'front' ? null : [[gx - 28, gy - 20], [gx - 78, gy - 44], [gx - 78, gy + 44], [gx - 28, gy + 20]];
    if (gefahr) { P(z.zug(gefahr, true), 'r'); T(gx - 150, gy - 34, 'nicht hier!', 'rt klein'); }
  }
  const ux = px + 34, uy = py + ph - 28;
  z.skizzeRechteck(ux - 10, uy - 9, 16, 18); P(`M${ux + 6} ${uy - 9} L${ux + 18} ${uy - 6} L${ux + 18} ${uy + 6} L${ux + 6} ${uy + 9}`, 'h');
  T(ux - 14, uy - 16, 'du', 'ht klein');
  const weg = {
    heck: `M${ux + 22} ${uy} C ${gx - 30} ${py + ph + 10}, ${gx + 60} ${py + ph - 4}, ${gx + 30} ${gy + 4}`,
    front: `M${ux + 22} ${uy - 4} C ${ux + 70} ${uy - 20}, ${gx - 80} ${gy + 10}, ${gx - 30} ${gy + 2}`,
    seite: `M${ux + 22} ${uy} C ${ux + 90} ${uy + 6}, ${gx - 10} ${py + ph - 6}, ${gx + 2} ${gy + 22}`,
    deckel: `M${ux + 22} ${uy} C ${ux + 90} ${uy + 6}, ${gx - 10} ${py + ph - 6}, ${gx + 2} ${gy + 22}`,
  }[d.kreis || 'seite'];
  const wegEl = P(weg, 'hv');
  const ende = { heck: [gx + 30, gy + 4, -0.9, -0.3], front: [gx - 30, gy + 2, 1, -0.1], seite: [gx + 2, gy + 22, 0.2, -1], deckel: [gx + 2, gy + 22, 0.2, -1] }[d.kreis || 'seite'];
  void wegEl;
  z.pfeil(ende[0], ende[1], ende[2], ende[3], 'hf', 10, 3.2);
  const nx = 450, ny = 560;
  (d.notiz || klasse?.konter?.split(/(?<=[.!])\s/).slice(0, 2) || []).forEach((zeile, i) => T(nx, ny + i * 26, zeile, 'ht'));
  if (d.praemie) {
    z.skizzeRechteck(nx - 6, 624, 220, 64);
    T(nx + 4, 646, 'Prämie:', 'ht');
    T(nx + 4, 674, d.praemie, 'ht gross');
  }
  if (d.vermerk) {
    z.skizzeRechteck(1030, 425, 186, 112, 'r');
    T(1040, 453, 'Änderung b', 'rt');
    T(1040, 481, d.vermerk[0], 'ht');
    T(1040, 507, d.vermerk[1], 'ht klein');
  }
  return sf;
}
