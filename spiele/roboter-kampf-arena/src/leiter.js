// Endlose Gegner-Leiter: Stufe für Stufe ein stärkerer Bot, alle 10 Stufen ein Boss – ab Stufe 50 sind das die Legenden.
// Jeder Gegner gehört zu einer Gegnerklasse (src/gegnerTypen.js) mit eigener Spezialität und eigener Schwäche – so muss man
// seinen Bot immer wieder umbauen. Dieselbe Stufe ergibt immer denselben Gegner.
import { SLOTS, energieKosten, generiereBot, bereinige, OHNE_HECKWAFFE, WAFFEN_FORMEN } from './module.js';
import { gegnerAussehen } from './gegnerLook.js';
import { panzerEnergie, PANZER_MAX } from './zonen.js';
import { legendeAlsBoss, legendeFuer } from './legenden.js';
// Legenden als Bosse bauen bis zu dieser Energie aus (sonst 250) – der Rest wird Feinschliff
const LEGENDE_BOSS_MAX = 380;
import { KLASSEN, BOSS_KLASSE } from './gegnerTypen.js';
import { BAU } from './gegnerBau.js';
import { BESETZUNG, KLASSEN_CHARAKTERE, CHARAKTER_TITEL, CHARAKTER_ART } from './besetzung.js';

// Ab welcher Stufe ein Gegner eine Option nutzen darf
const AB_STUFE = {
  chassis: { standard: 1, breit: 3, flach: 6, invertierbar: 10 },
  antrieb: { standard: 1, speed1: 3, kraft1: 5, speed2: 9, kraft2: 13, speed3: 22, kraft3: 27, kraft4: 36 },
  material: { alu: 1, stahl: 3, uhmw: 4, titan: 12 },
  front: { keine: 1, keil: 1, kufen: 2, gabel: 5 },
  extras: { buegel: 2 },
  akku: { klein: 1, mittel: 4, gross: 11 },
  steuerung: { basis: 1, sport: 5, kreisel: 12, vektor: 24, renn: 34 },
  aufrichter: { keine: 1, hebel: 5, doppel: 9, pneumatik: 14, katapult: 22 },
  radschutz: { keine: 1, kasten: 5, voll: 12 },
  magnet: { keine: 1, magnet1: 9, magnet2: 18 },
  fahrwerk: { serie: 1, fw1: 10, fw2: 18, fw3: 28, fw4: 40 },
};
// Ab welcher Stufe eine Panzerplatte die 1., 2. oder 3. Stufe haben darf
const PANZER_AB = [0, 1, 5, 14];
const WAFFE_AB = { keine: 1, vspinner: 1, hspinner: 2, saege: 3, flipper: 3, trommel: 4, hammer: 4, crusher: 6 };
const waffeAb = (id) => {
  const o = SLOTS.waffe.optionen[id];
  return WAFFE_AB[o.typ] + (o.stufe > 1 ? (o.stufe - 1) * 8 : 0);
};

// Namen mit grammatischem Geschlecht, damit die Adjektivendung passt (m: -er, f: -e, n: -es)
const NAMEN = {
  keine: ['m Keil', 'm Rammbock', 'm Schieber', 'm Bulldozer'],
  vspinner: ['m Kreisel', 'f Schleuder', 'm Brummer'],
  saege: ['f Kreissäge', 'f Fräse', 'm Schleifer'],
  hspinner: ['m Rasenmäher', 'f Sense', 'm Propeller'],
  trommel: ['f Kaffeemühle', 'f Walze', 'm Trommler'],
  flipper: ['m Klappspaten', 'n Katapult', 'f Wippe'],
  crusher: ['m Nussknacker', 'f Zange', 'f Presse'],
  hammer: ['m Holzfäller', 'm Specht', 'm Hammerhai', 'm Scharfrichter'],
};
const ADJEKTIVE = ['Rostig', 'Wild', 'Flink', 'Stählern', 'Klein', 'Bös', 'Grimmig', 'Frech', 'Laut', 'Eisern', 'Verrückt', 'Zäh', 'Rußig', 'Kupfern', 'Dampfend', 'Ölig', 'Störrisch', 'Tückisch', 'Glühend', 'Uralt', 'Hungrig', 'Stur'];
const ENDUNG = { m: 'er', f: 'e', n: 'es' };
const BOSSE = ['Der Schrotthändler', 'Eiserne Lady', 'Kesselmeister Krupp', 'Der Hausmeister', 'Oma Gnadenlos', 'König Kurbel', 'Die Abrissbirne', 'Professor Pein', 'Baronin von Bolzen', 'Der Uhrmacher', 'Admiral Dampf', 'Die Schmiedin', 'Graf Zahnrad', 'Der Heizer', 'Madame Mahlwerk', 'Der Endgegner', 'Omega'];
const FARBEN = ['#e63946', '#2a9d8f', '#e9c46a', '#264653', '#8338ec', '#fb5607', '#3a86ff', '#6a994e', '#bc4749', '#9d4edd'];

function zufall(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const istBoss = (n) => n % 10 === 0;
export const pilotStufe = (n) => Math.min(5, 1 + Math.floor((n - 1) / 5) + (istBoss(n) ? 2 : 0));
// Bosse sind echte Duelle (Dez. 2026): ein Drittel mehr Budget als die Stufe plus 20 – man muss für sie umbauen und etwas Glück haben
export const BOSS_FAKTOR = 1.35;
export const BOSS_VORSPRUNG = 10;
export const gegnerBudget = (n) => (istBoss(n) ? Math.round((30 + 5 * n) * BOSS_FAKTOR) + 20 : 30 + 5 * n);

// Wiederholte Siege (bereits besiegte Stufe) bringen 60 % – Farmen lohnt sich, ersetzt aber nicht das Vorankommen.
// Balancing 26.11.2026: 20 % weniger als vorher (Sieg 12 + 4n, Niederlage 3 + n), damit man um Energie und Bauteile ringt.
export const LOHN = 0.8;
export function belohnung(n, sieg, wiederholung = false) {
  if (!sieg) return Math.round((3 + n) * LOHN);
  return Math.round((12 + 4 * n) * LOHN * (istBoss(n) ? 3 : 1) * (wiederholung ? 0.6 : 1));
}

// Bauweisen: von Glaskanone (alles in die Waffe) bis Panzer (alles in die Panzerung)
const STILE = {
  rundum: { name: 'Allrounder', anteil: 0.45, folge: ['front', 'links', 'rechts', 'deckel', 'heck', 'akku', 'steuerung', 'waffe'] },
  front:  { name: 'Frontbunker', anteil: 0.45, folge: ['front', 'waffe', 'front', 'links', 'rechts', 'front'] },
  deckel: { name: 'Schildkröte', anteil: 0.45, folge: ['deckel', 'akku', 'steuerung', 'deckel', 'front'] },
  seiten: { name: 'Seitenschutz', anteil: 0.45, folge: ['links', 'rechts', 'links', 'rechts', 'front', 'heck'] },
  glas:   { name: 'Glaskanone', anteil: 0, folge: [] },
  tank:   { name: 'Panzer', anteil: 0.8, folge: ['front', 'links', 'rechts', 'deckel', 'akku', 'steuerung', 'heck', 'waffe'] },
  flitzer: { name: 'Flitzer', anteil: 0.25, gang: 2, folge: ['front', 'links', 'rechts'] },
  wirbel: { name: 'Wirbelwind', anteil: 0.35, gang: -2, folge: ['links', 'rechts', 'front', 'deckel', 'heck'] },
  igel:   { name: 'Igel', anteil: 0.6, gang: -1, folge: ['links', 'rechts', 'heck', 'front', 'deckel', 'akku'] },
};

// Boss ab Stufe 50: eine Legende im Vollausbau, mit eigenem Namen und eigener Lackierung statt Gold und Krone.
// Was die Stufe an Budget mehr hergibt, wird Feinschliff – so werden die Legenden bei jeder Wiederkehr stärker.
function legendenBoss(n, def) {
  const l = legendeFuer(def, gegnerBudget(n), LEGENDE_BOSS_MAX);
  const k = l.konfig;
  const budget = gegnerBudget(n);
  bereinige(k);  // Gegner sollen zeigen, was wirklich verbaut ist
  const bp = generiereBot(k, { ...l.aussehen, nummer: n });
  const tuning = { panzer: 0, waffe: 0, antrieb: 0, praezision: 0 };
  const arten = Object.keys(tuning);
  for (let i = 0; i < Math.floor(Math.max(0, budget - l.energie) / 10); i++) tuning[arten[(n / 10 + i) % arten.length]]++;
  bp.tuning = tuning;
  return { stufe: n, variante: 0, name: def.name, boss: true, legende: def.id, farbe: def.farbe, akzent: def.akzent, stil: 'Legende', konfig: k, budget, energie: l.energie, tuning, pilot: pilotStufe(n), bp };
}

// Der frühere Zufallsgegner ohne Klasse – nur noch für die Probefahrt im Tutorial, die einen ausgewogenen Gegner braucht
export function klassischerGegner(n, variante = 0) {
  const rnd = zufall(n * 7919 + 13 + variante * 15485863);
  const budget = gegnerBudget(n);
  const stilListe = n < 3 ? ['rundum'] : Object.keys(STILE);
  const stilId = stilListe[Math.floor(rnd() * stilListe.length)];
  const stil = STILE[stilId];
  const k = { uebersetzung: stil.gang || 0, akku: 'klein', steuerung: 'basis', chassis: 'standard', antrieb: 'standard', material: 'alu', front: 'keine', waffe: 'keine', heckwaffe: 'keine', aufrichter: 'keine', extras: [], panzer: { front: 0, links: 0, rechts: 0, heck: 0, deckel: 0, waffe: 0, akku: 0, steuerung: 0 } };
  const rest = () => budget - energieKosten(k);
  // Wahl mit Hang zu teuren Optionen; nur was auf dieser Stufe erlaubt ist und ins Budget passt
  const waehle = (slot, erlaubt, reserve = 0) => {
    const aktuell = SLOTS[slot].optionen[k[slot]]?.energie || 0;
    const kandidaten = Object.entries(SLOTS[slot].optionen)
      .filter(([id, o]) => erlaubt(id) && o.energie - aktuell <= rest() - reserve)
      .sort((a, b) => b[1].energie - a[1].energie);
    if (!kandidaten.length) return;
    const i = Math.floor(rnd() ** (stilId === 'glas' ? 3 : 1.6) * kandidaten.length);
    k[slot] = kandidaten[i][0];
  };
  const panzerReserve = Math.round(budget * stil.anteil);
  // Glaskanonen nehmen nur echte Schadenswaffen
  const schadenWaffe = (id) => !['keine'].includes(SLOTS.waffe.optionen[id]?.typ);
  if (n > 1) waehle('waffe', (id) => waffeAb(id) <= n && (stilId !== 'glas' || schadenWaffe(id)), Math.max(12, panzerReserve));
  // Gewählte Waffenart auf die höchste erlaubte Stufe heben, die ins Budget passt
  const aufwerten = (slot) => {
    const o = SLOTS[slot].optionen[k[slot]];
    if (!o || o.typ === 'keine') return;
    for (let st = 5; st > o.stufe; st--) {
      const id = `${o.typ}${st}`, neu = SLOTS[slot].optionen[id];
      if (neu && waffeAb(id) + (slot === 'heckwaffe' ? 4 : 0) <= n && neu.energie - o.energie <= rest() - panzerReserve * 0.5) { k[slot] = id; return; }
    }
  };
  aufwerten('waffe');
  // Zweitwaffe ab Stufe 12 für Glaskanonen und manchmal für andere
  if (n >= 12 && !OHNE_HECKWAFFE.includes(SLOTS.waffe.optionen[k.waffe].typ) && (stilId === 'glas' || rnd() < 0.25)) {
    waehle('heckwaffe', (id) => id === 'keine' || waffeAb(id) + 4 <= n, Math.max(8, panzerReserve));
    aufwerten('heckwaffe');
  }
  waehle('antrieb', (id) => AB_STUFE.antrieb[id] <= n, 4 + panzerReserve * 0.5);
  waehle('material', (id) => AB_STUFE.material[id] <= n, 4);
  // Panzerung nach Bauweise verteilen
  const maxStufe = n < 5 ? 1 : n < 14 ? 2 : 3;
  const ziel = budget - panzerReserve * 0.15;
  const folge = stil.folge.length ? stil.folge : [];
  let leer = 0;
  for (let i = 0; folge.length && leer < folge.length && energieKosten(k) + panzerEnergie(k.material) <= Math.min(budget, stilId === 'tank' ? budget : ziel); i++) {
    const z = folge[i % folge.length];
    if (k.panzer[z] < maxStufe) { k.panzer[z]++; leer = 0; } else leer++;
  }
  waehle('front', (id) => AB_STUFE.front[id] <= n);
  waehle('chassis', (id) => AB_STUFE.chassis[id] <= n);
  waehle('aufrichter', (id) => AB_STUFE.aufrichter[id] <= n);
  // Elektrik: wer eine große Waffe fährt, braucht den Akku dazu – schwache Stufen sparen hier und büßen dafür
  waehle('akku', (id) => AB_STUFE.akku[id] <= n);
  waehle('steuerung', (id) => AB_STUFE.steuerung[id] <= n);
  // Radschutz und Haftmagnete kommen mit den Stufen dazu, wenn das Budget reicht (ohne Zufall, damit die Gegner dieselben bleiben)
  const nimm = (slot, id) => { if (SLOTS[slot].optionen[id].energie - SLOTS[slot].optionen[k[slot] || 'keine'].energie <= rest()) k[slot] = id; };
  k.radschutz = 'keine'; k.magnet = 'keine'; k.fahrwerk = 'serie';
  for (const [ab, id] of [[10, 'fw1'], [18, 'fw2'], [28, 'fw3'], [40, 'fw4']]) if (n >= ab) nimm('fahrwerk', id);
  if (n >= 5) nimm('radschutz', 'kasten');
  if (n >= 12) nimm('radschutz', 'voll');
  if (n >= 9 && n % 3 === 0) nimm('magnet', 'magnet1');
  if (n >= 18 && n % 3 === 0) nimm('magnet', 'magnet2');
  for (const x of ['buegel']) {
    if (AB_STUFE.extras[x] <= n && SLOTS.extras.optionen[x].energie <= rest() && rnd() < 0.5) k.extras.push(x);
  }
  if (n === 1) { k.front = 'keil'; k.panzer.front = 1; }

  const typ = SLOTS.waffe.optionen[k.waffe].typ;
  const boss = istBoss(n) && !variante;
  const adjektiv = ADJEKTIVE[Math.floor(rnd() * ADJEKTIVE.length)];
  const [genus, nomen] = NAMEN[typ][Math.floor(rnd() * NAMEN[typ].length)].split(' ');
  const name = boss ? BOSSE[(n / 10 - 1) % BOSSE.length] : `${adjektiv}${ENDUNG[genus]} ${nomen}`;
  const grundFarbe = boss ? '#d4a017' : FARBEN[Math.floor(rnd() * FARBEN.length)];
  const grundAkzent = boss ? '#1b1b1b' : FARBEN[Math.floor(rnd() * FARBEN.length)];
  // Aussehen mit eigenem Zufall (verändert die übrigen Würfe nicht): ein Charakter aus gegnerLook.js,
  // Bosse dazu mit Krone und ihrem Namen als Tattoo an den Flanken
  const look = gegnerAussehen(zufall(n * 104729 + 7 + variante * 7919), { farbe: grundFarbe, akzent: grundAkzent, boss, waffe: typ });
  const { farbe, akzent, teile } = look;
  k.deko = look.deko;
  k.stil = look.stil;
  k.form = { ...k.form, front: look.keil, rad: look.rad, felge: look.felge };
  if (boss) k.deko.unshift(...KRONE());
  if (boss) k.deko.push({ typ: 'tattoo', text: name, schrift: 'gotisch', motiv: 'keins', teil: 'seiten', farbe: '#16181b', groesse: 1, u: -0.4, v: 0, dreh: 0, kontur: true });
  bereinige(k);  // Gegner sollen zeigen, was wirklich verbaut ist
  const bp = generiereBot(k, { name, nummer: n, farbe, akzent, teile });
  // Übriges Budget wird zu Feinschliff: je 10 Energie eine Stufe, reihum verteilt
  const tuning = { panzer: 0, waffe: 0, antrieb: 0, praezision: 0 };
  const arten = stilId === 'glas' ? ['waffe', 'praezision', 'antrieb'] : stilId === 'tank' ? ['panzer', 'panzer', 'antrieb'] : Object.keys(tuning);
  let reihe = Math.floor(rnd() * arten.length);
  for (let i = 0; i < Math.floor(Math.max(0, budget - energieKosten(k)) / 10); i++) tuning[arten[reihe++ % arten.length]]++;
  bp.tuning = tuning;
  return { stufe: n, variante, name, boss, farbe, akzent, teile, charakter: look.charakter, stil: stil.name, konfig: k, budget, energie: energieKosten(k), tuning, pilot: pilotStufe(n), bp };
}

// ---------- Gegnerklassen ----------
const KLASSEN_IDS = Object.keys(KLASSEN);
export const klassenAuf = (n) => KLASSEN_IDS.filter((id) => KLASSEN[id].ab <= n && (KLASSEN[id].bis ?? Infinity) >= n);

// Welche Klasse auf Stufe n antritt: eine neue Klasse kommt auf ihrer ersten Stufe sofort dran, sonst eine der drei am längsten
// nicht gesehenen – nie zweimal dieselbe hintereinander. Wird einmal von Stufe 1 aufwärts berechnet und gemerkt.
const FOLGE = [null];
export function klasseFuerStufe(n) {
  while (FOLGE.length <= n) {
    const m = FOLGE.length;
    if (istBoss(m)) { FOLGE.push(legendeAlsBoss(m) ? null : BOSS_KLASSE[m] || 'bunker'); continue; }
    const zuletzt = {};
    FOLGE.forEach((id, i) => { if (id) zuletzt[id] = i; });
    const rnd = zufall(m * 31337 + 5);
    const kand = klassenAuf(m).filter((id) => id !== FOLGE[m - 1] || klassenAuf(m).length === 1)
      .map((id) => ({ id, t: zuletzt[id] ?? -1 })).sort((a, b) => a.t - b.t || a.id.localeCompare(b.id));
    const neu = kand.find((c) => c.t < 0);
    FOLGE.push(neu ? neu.id : kand[Math.floor(rnd() * Math.min(3, kand.length))].id);
  }
  return FOLGE[n];
}
// Ist die Klasse auf Stufe n zum ersten Mal dabei?
export const neueKlasse = (n) => { const id = klasseFuerStufe(n); return !!id && FOLGE.indexOf(id) === n; };

function abStufe(slot, id) {
  if (slot === 'waffe') return waffeAb(id);
  if (slot === 'heckwaffe') return waffeAb(id) + 4;
  return AB_STUFE[slot]?.[id] ?? 1;
}

// variante > 0: ein anderer Bot derselben Stärke (Turnier, Mehrspieler) – Variante 0 ist der Gegner der Leiter.
// klasse: eine bestimmte Gegnerklasse erzwingen (sonst die der Stufe bzw. bei Varianten eine zufällige)
// deckel: höchste Energie (Turnierklasse) – auch eine starke Gegnerklasse kommt nicht darüber, Feinschliff eingeschlossen
// Boss-Krone aus Grundformen: Reif mit fünf Zacken und roten Steinen (lage: { u, v } in mm auf dem Deckel, Standard hinten)
const KRONE = ({ u = 0, v = 35, n = 0 } = {}) => {
  const G = '#e0b23a~gold', f = (art, w) => ({ typ: `form-${art}`, ort: 'oben', finish: 'metall', u, v, n, rx: 0, ry: 0, rz: 0, farbe: G, ...w });
  return [f('zylinder', { b: 62, h: 16, t: 62 }), ...[0, 72, 144, 216, 288].map((w, i) => {
    const r = Math.PI * w / 180;
    return f('kegel', { uid: `krone-${i}`, b: 14, h: 24, t: 14, u: u + Math.round(Math.sin(r) * 25), v: v + Math.round(Math.cos(r) * 25), n: n + 16 });
  }), ...[0, 120, 240].map((w) => { const r = Math.PI * w / 180; return f('kugel', { b: 10, h: 10, t: 10, u: u + Math.round(Math.sin(r) * 31), v: v + Math.round(Math.cos(r) * 31), n: n + 3, farbe: '#c1121f', finish: 'glanz' }); })]
    .map((d, i) => ({ uid: `krone-t${i}`, ...d }));
};

// staerkung: { stufe, faktor, pilot } – ein Gegner, der stärker ist, als seine Stufe hergibt (Vinz Vollgas): Bauteile und Budget wie
// auf `stufe`, Budget mal `faktor`, eigener Pilot, alles Übrige wird Feinschliff. Klasse, Waffe und Aussehen bleiben die von Stufe n,
// und ebenso seine Schwachstellen: Panzerzonen, die auf Stufe n leer wären, bleiben leer, ein fehlender Aufrichter bleibt weg.
// So stimmt, was Hilde über ihn sagt – er ist nur viel stärker, als man denkt.
export function gegnerFuerStufe(n, variante = 0, klasse = null, deckel = Infinity, staerkung = null, vorsprung = true) {
  const legende = variante || klasse ? null : legendeAlsBoss(n);
  if (legende) return legendenBoss(n, legende);
  const rnd = zufall(n * 7919 + 13 + variante * 15485863);
  if (!klasse) {
    const auf = klassenAuf(n);
    klasse = variante ? auf[Math.floor(rnd() * auf.length)] : klasseFuerStufe(n);
  }
  const K = KLASSEN[klasse];
  const boss = istBoss(n) && !variante;
  // Bosse greifen schon auf die Bauteile der nächsten Liga zu (zehn Stufen voraus)
  const sn = Math.max(boss && vorsprung ? n + BOSS_VORSPRUNG : n, staerkung?.stufe || 0);
  // Wer über seine Stufe hinaus baut, behält die Lücken des Baus seiner Stufe – die stehen auf Hildes Blatt
  const vorbild = sn > n ? gegnerFuerStufe(n, variante, klasse, deckel, null, false).konfig : null;
  const offen = (z) => vorbild && !vorbild.panzer[z];
  // Der Gegner der Leiter ist ein fester Typ aus der Besetzung (Name, Charakter, Kampfweise)
  const rolle = !variante && klasse === klasseFuerStufe(n) ? BESETZUNG[n] : null;
  const [rName, rCharakter, rArt, rExtra = {}] = rolle || [];
  // Der Stärke-Faktor der Klasse wächst bis Stufe 10 erst hinein – sonst wären die ersten Begegnungen für Neulinge eine Wand
  // Bosse werden durch eine schwache Klasse nicht kleiner als ihr volles Budget. Der Grundbau (vorsprung = false) ist der Bau von
  // vor Dez. 2026 – nach ihm sind Hildes Blätter gezeichnet, seine Lücken und seine Waffenstufe behält der verstärkte Bot.
  const staerke = boss ? Math.max(vorsprung ? 1 : 0.85, K.staerke || 1) : K.staerke || 1;
  // Varianten auf runden Stufen (Turnier, Mehrspieler, 1 gegen 2) sind keine Bosse und bekommen den Boss-Faktor nicht
  const grund = istBoss(n) && !staerkung && (!boss || !vorsprung) ? 30 + 5 * n + 20 : gegnerBudget(sn) * (staerkung?.faktor || 1);
  const budget = Math.min(deckel, Math.round(grund * (staerkung ? 1 : 1 + (staerke - 1) * Math.min(1, n / 10))));
  const vor = K.vorsprung || {};
  // Der Wurf bleibt, auch wenn ein verstärkter Gegner eine eigene Waffe mitbringt – sonst verschieben sich Farben und Formen
  const typWurf = K.waffen[Math.floor(rnd() * K.waffen.length)];
  const typ = staerkung?.waffe ? SLOTS.waffe.optionen[staerkung.waffe].typ : typWurf;
  const heckTyp = K.heck ? K.heck[Math.floor(rnd() * K.heck.length)] : null;
  const k = {
    uebersetzung: 0, akku: 'klein', steuerung: 'basis', chassis: 'standard', antrieb: 'standard', material: 'alu', front: 'keine', waffe: 'keine', heckwaffe: 'keine',
    aufrichter: 'keine', radschutz: 'keine', magnet: 'keine', fahrwerk: 'serie', assistent: 'keine', extras: [],
    panzer: { front: 0, links: 0, rechts: 0, heck: 0, deckel: 0, waffe: 0, akku: 0, steuerung: 0 },
    ...JSON.parse(JSON.stringify(K.basis || {})),
  };
  if (rExtra.gang !== undefined) k.uebersetzung = rExtra.gang;
  if (typ !== 'keine') k.waffe = `${typ}1`;
  // Ein verstärkter Gegner kann ein Teil mitbringen, das nicht auf Hildes Blatt steht (Vinz' heimlicher Aufrichter)
  if (staerkung?.aufrichter) k.aufrichter = staerkung.aufrichter;
  if (staerkung?.waffe) k.waffe = staerkung.waffe;
  const passt = (probe) => energieKosten(probe) <= budget;
  const darf = (slot, id, schluessel = slot) => sn + (vor[schluessel] || 0) >= abStufe(slot, id) && !(slot === 'aufrichter' && vorbild?.aufrichter === 'keine' && !staerkung?.aufrichter);
  const panzerDarf = (stufe, z) => stufe <= PANZER_MAX && sn + (vor.panzer || 0) >= PANZER_AB[stufe] && !offen(z);
  // Bauplan der Klasse abarbeiten: nur was auf der Stufe erlaubt ist, ins Budget passt und eine Verbesserung ist
  for (const [slot, wert] of K.schritte) {
    if (slot === 'panzer') {
      if (panzerDarf(k.panzer[wert] + 1, wert) && energieKosten(k) + panzerEnergie(k.material) <= budget) k.panzer[wert]++;
      continue;
    }
    if (slot === 'waffe' || slot === 'heck') {
      const t = slot === 'waffe' ? typ : heckTyp, ziel = slot === 'waffe' ? 'waffe' : 'heckwaffe';
      if (!t || t === 'keine' || wert > (K.maxWaffe || 5) || (vorbild && wert > (SLOTS[slot === 'waffe' ? 'waffe' : 'heckwaffe'].optionen[vorbild[slot === 'waffe' ? 'waffe' : 'heckwaffe']]?.stufe || 0))) continue;
      const id = `${t}${wert}`, jetzt = SLOTS[ziel].optionen[k[ziel]];
      if ((jetzt.typ === t && jetzt.stufe >= wert) || !darf(ziel, id, slot)) continue;
      if (passt({ ...k, [ziel]: id })) k[ziel] = id;
      continue;
    }
    const neu = SLOTS[slot].optionen[wert], alt = SLOTS[slot].optionen[k[slot]];
    if (!neu || (alt && neu.energie <= alt.energie) || !darf(slot, wert)) continue;
    if (passt({ ...k, [slot]: wert })) k[slot] = wert;
  }
  // Was übrig ist, geht reihum in die Panzerung der Klasse, danach in den Feinschliff
  for (let i = 0, leer = 0; K.rest.length && leer < K.rest.length && energieKosten(k) + panzerEnergie(k.material) <= budget; i++) {
    const z = K.rest[i % K.rest.length];
    if (panzerDarf(k.panzer[z] + 1, z)) { k.panzer[z]++; leer = 0; } else leer++;
  }
  if (n === 1) k.panzer.front = Math.max(1, k.panzer.front);

  rnd(); // früher das Adjektiv des Namens – bleibt als Wurf, damit Farben und Klassen der Varianten gleich bleiben
  const [, nomen] = K.namen[Math.floor(rnd() * K.namen.length)].split(' ');
  const grundFarbe = boss ? '#d4a017' : rExtra.farbe || K.farben[Math.floor(rnd() * K.farben.length)];
  const grundAkzent = boss ? '#1b1b1b' : FARBEN[Math.floor(rnd() * FARBEN.length)];
  // Aussehen mit eigenem Zufall, damit es die Bauweise nicht verschiebt: Waffenform (sie wirkt im Kampf), dazu ein Charakter aus
  // gegnerLook.js (Zierteile, Grundformen, Verläufe, Chrom/CFK, Keil- und Reifenform); Bosse mit Krone und Namens-Tattoo
  const schmuck = zufall(n * 104729 + 7 + variante * 7919);
  const formen = (t) => Math.min(4, WAFFEN_FORMEN[t]?.length || 1);
  k.form = { waffe: typ === 'keine' ? 0 : Math.floor(schmuck() * formen(typ)), heckwaffe: heckTyp ? Math.floor(schmuck() * formen(heckTyp)) : 0 };
  if (rExtra.wf !== undefined && typ !== 'keine') k.form.waffe = Math.min(formen(typ) - 1, rExtra.wf);
  // Varianten (Turnier, Mehrspieler): ein Charakter, der zur Klasse passt, und ein Name aus seinem Titel und dem Klassen-Nomen
  const wahlS = (liste) => liste[Math.floor(schmuck() * liste.length)];
  const charakter = rCharakter || wahlS(KLASSEN_CHARAKTERE[klasse] || ['schrott']);
  const name = rName || (boss ? BOSSE[(n / 10 - 1) % BOSSE.length] : (CHARAKTER_TITEL[charakter]?.[0] || '{n}').replace('{n}', nomen));
  const art = rArt || CHARAKTER_ART[charakter] || null;
  let look = gegnerAussehen(schmuck, { farbe: grundFarbe, akzent: grundAkzent, boss, waffe: typ, charakter });
  // Eigener Bau (gegnerBau.js): der Gegner ist von Hand gestaltet – keine Charakter-Bausteine, nur seine eigenen Teile
  const bau = rolle ? BAU[n] : null;
  if (bau) {
    look = { ...look, deko: [], teile: { ...(bau.teile || {}) }, farbe: bau.farbe || look.farbe, akzent: bau.akzent || look.akzent,
      stil: bau.stil || 'eckig', keil: bau.keil ?? 0, rad: bau.rad ?? look.rad, felge: bau.felge ?? look.felge };
    if (bau.wf !== undefined && typ !== 'keine') k.form.waffe = Math.min(formen(typ) - 1, bau.wf);
    if (bau.hwf !== undefined && heckTyp) k.form.heckwaffe = Math.min(formen(heckTyp) - 1, bau.hwf);
  }
  const { farbe, akzent, teile } = look;
  k.deko = [...look.deko, ...((bau ? bau.deko : rExtra.deko) || []).map((d, i) => ({ uid: `b${n}-${i}`, ...d }))];
  k.stil = look.stil;
  Object.assign(k.form, { front: look.keil, rad: look.rad, felge: look.felge });
  if (boss) k.deko.unshift(...KRONE(bau?.krone));
  if (boss) k.deko.push({ typ: 'tattoo', text: name, schrift: 'gotisch', motiv: 'keins', teil: 'seiten', farbe: '#16181b', groesse: 1, u: -0.4, v: 0, dreh: 0, kontur: true });

  bereinige(k);  // Gegner sollen zeigen, was wirklich verbaut ist

  const bp = generiereBot(k, { name, nummer: n, farbe, akzent, teile });
  const tuning = { panzer: 0, waffe: 0, antrieb: 0, praezision: 0 };
  const arten = (K.tuning || Object.keys(tuning)).filter((a) => typ !== 'keine' || (a !== 'waffe' && a !== 'praezision'));
  // Feinschliff höchstens aus 125 % des normalen Stufenbudgets – sonst würde ein hoher Stärke-Faktor spät nur noch Schadensmultiplikator.
  // Bosse und verstärkte Gegner schleifen ihr ganzes Budget aus – auch das, was ihr Bauplan nicht in Teile stecken konnte.
  const schliff = (boss || staerkung ? budget : Math.min(budget, grund * Math.min(1.25, staerke))) - energieKosten(k);
  for (let i = 0; i < Math.floor(Math.max(0, schliff) / 10); i++) tuning[arten[i % arten.length] || 'panzer']++;
  bp.tuning = tuning;
  bp.verhalten = K.verhalten || null;
  bp.eigenart = art;
  return { stufe: n, variante, name, art, boss, farbe, akzent, teile, charakter: look.charakter, klasse, stil: K.name, konfig: k, budget, energie: energieKosten(k), tuning, pilot: staerkung?.pilot || pilotStufe(n), bp };
}
