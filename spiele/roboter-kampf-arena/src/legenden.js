// Legenden: fünf fertige Bots mit eigenem Namen, eigener Bauart und Lackierung.
// Jede Legende wächst mit dem Energie-Budget des Spielers: Die Grundausstattung passt schon ins Start-Budget,
// danach kommen die Ausbauschritte der Reihe nach dazu, solange die Energie reicht.
import { STANDARD_KONFIG, energieKosten } from './module.js';
import { panzerEnergie, PANZER_MAX } from './zonen.js';
import { O, VO, AW } from './gegnerBau.js'; // Schmuck nur aus Grundformen, wie bei den Leiter-Gegnern

const REGENBOGEN = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#732982'];
const OHNE_PANZER = { front: 0, links: 0, rechts: 0, heck: 0, deckel: 0, waffe: 0, akku: 0, steuerung: 0 };
const tattoo = (werte) => ({ typ: 'tattoo', text: '', schrift: 'block', motiv: 'keins', teil: 'seiten', farbe: '#f5f5f0', groesse: 1, u: -0.4, v: 0, dreh: 0, kontur: true, ...werte });
// Waffenstufen II bis V einer Waffenart als Ausbauschritte
const stufen = (typ, ...n) => n.map((s) => ['waffe', `${typ}${s}`]);
const pz = (...zonen) => zonen.map((z) => ['panzer', z]);

export const LEGENDEN = [
  {
    id: 'totengraeber', name: 'Totengräber',
    info: 'Riesiger Schlagbalken, offene Räder, kaum Panzerung – alles steckt in der Waffe.',
    farbe: '#2f3136', akzent: '#b4bac3', teile: { felgen: '#8a8f97', deckel: '#5a5048', waffe: '#5c6168' },
    basis: { waffe: 'hspinner1', antrieb: 'standard', front: 'keine', form: { waffe: 0 } },
    ausbau: [...stufen('hspinner', 2), ...pz('waffe'), ['akku', 'mittel'], ...stufen('hspinner', 3), ['antrieb', 'speed1'], ['steuerung', 'sport'],
      ...stufen('hspinner', 4), ['akku', 'gross'], ...pz('front'), ['steuerung', 'kreisel'], ...stufen('hspinner', 5), ['antrieb', 'speed2'], ['material', 'stahl'],
      ...pz('waffe', 'front'), ['fahrwerk', 'fw1'], ['antrieb', 'speed3'], ['material', 'titan'], ['fahrwerk', 'fw2']],
    panzerFolge: ['waffe', 'front', 'heck', 'akku'],
    // Der Totengräber bei der Arbeit: frisch aufgeworfener Erdhügel mit eingestochenem Spaten, auf dem Griff hockt eine Krähe,
    // daneben glimmt die Grablaterne
    deko: [
      O('kugel', { b: 84, h: 30, t: 52, u: 26, v: 46, farbe: '#3d2b1c', finish: 'matt' }),
      ...[[2, 32], [52, 60], [44, 28], [6, 62]].map(([u, v]) => O('kugel', { b: 18, h: 8, t: 14, u, v, n: 18, farbe: '#4e3826', finish: 'matt' })),
      O('quader', { b: 30, h: 34, t: 4, u: 26, v: 48, n: 16, rz: 12, farbe: '#9aa0a8', finish: 'metall' }),
      O('zylinder', { b: 6, h: 64, t: 6, u: 16, v: 48, n: 50, rz: 12, farbe: '#6b4226', finish: 'matt' }),
      O('zylinder', { b: 6, h: 20, t: 6, u: 9, v: 48, n: 106, rz: 90, farbe: '#6b4226', finish: 'matt' }),
      O('kugel', { b: 18, h: 18, t: 28, u: 9, v: 50, n: 113, farbe: '#16181b' }),
      O('kugel', { b: 14, h: 14, t: 14, u: 9, v: 37, n: 125, farbe: '#16181b' }),
      ...[-1, 1].map((e) => O('kugel', { b: 3, h: 3, t: 3, u: 9 + e * 6, v: 34, n: 131, farbe: '#ffd60a' })),
      O('kegel', { b: 5, h: 12, t: 5, u: 9, v: 26, n: 126, rx: -90, farbe: '#4a4f57' }),
      O('quader', { b: 14, h: 2, t: 16, u: 9, v: 68, n: 118, rx: 20, farbe: '#16181b' }),
      O('quader', { b: 20, h: 4, t: 20, u: -38, v: 58, farbe: '#16181b', finish: 'metall' }),
      O('zylinder', { b: 14, h: 20, t: 14, u: -38, v: 58, n: 4, farbe: '#ff9f1c' }),
      ...[-1, 1].flatMap((s) => [-1, 1].map((e) => O('zylinder', { b: 2, h: 20, t: 2, u: -38 + s * 8, v: 58 + e * 8, n: 4, farbe: '#16181b', finish: 'metall' }))),
      O('kegel', { b: 20, h: 10, t: 20, u: -38, v: 58, n: 24, farbe: '#16181b', finish: 'metall' }),
      O('ring', { b: 12, h: 2, t: 12, u: -38, v: 58, n: 33, rx: 90, farbe: '#16181b', finish: 'metall' }),
      tattoo({ text: 'R.I.P.', schrift: 'gotisch', farbe: '#d9dde3' }),
    ],
  },
  {
    id: 'hornochse', name: 'Hornochse',
    info: 'Kompakter Trommler, der immer nach vorne geht – flink, bissig, Stahl an der Stirn.',
    farbe: '#7a1f1f', akzent: '#e8e2d0',
    basis: { waffe: 'trommel1', antrieb: 'standard', front: 'keine', uebersetzung: 1, form: { waffe: 0 } },
    ausbau: [...stufen('trommel', 2), ['antrieb', 'speed1'], ...pz('front'), ['akku', 'mittel'], ...stufen('trommel', 3), ['material', 'stahl'], ['steuerung', 'sport'],
      ...pz('links', 'rechts'), ...stufen('trommel', 4), ['antrieb', 'speed2'], ['akku', 'gross'], ['radschutz', 'kasten'], ...stufen('trommel', 5),
      ['steuerung', 'kreisel'], ...pz('front', 'deckel'), ['fahrwerk', 'fw1'], ['antrieb', 'speed3'], ['magnet', 'magnet1'], ['fahrwerk', 'fw2']],
    panzerFolge: ['front', 'links', 'rechts', 'deckel', 'waffe'],
    deko: [...[-1, 1].map((s) => O('kegel', { b: 10, h: 34, t: 10, u: s * 14, v: -16, n: -2, rx: -25, rz: -s * 35, farbe: '#efe6cf', finish: 'matt' })),
      tattoo({ text: 'OLÉ', schrift: 'comic', farbe: '#e8e2d0' })],
  },
  {
    id: 'dosenoeffner', name: 'Dosenöffner',
    info: 'Flach, breit und mit einem Stachel, der sich durch jeden Deckel drückt. Hat er gepackt, lässt er nicht los.',
    farbe: '#3a6ea5', akzent: '#e9edf2',
    basis: { waffe: 'crusher1', antrieb: 'standard', front: 'keil', chassis: 'breit', form: { waffe: 4, front: 0 } },
    ausbau: [...stufen('crusher', 2), ...pz('front'), ['aufrichter', 'hebel'], ['antrieb', 'kraft1'], ...stufen('crusher', 3), ['akku', 'mittel'], ['material', 'stahl'],
      ['steuerung', 'sport'], ...stufen('crusher', 4), ...pz('deckel'), ['aufrichter', 'doppel'], ['antrieb', 'kraft2'], ['akku', 'gross'], ...stufen('crusher', 5),
      ['radschutz', 'kasten'], ['magnet', 'magnet1'], ['aufrichter', 'pneumatik'], ['steuerung', 'kreisel'], ['antrieb', 'kraft3'], ['fahrwerk', 'fw1'], ['magnet', 'magnet2']],
    panzerFolge: ['front', 'deckel', 'links', 'rechts', 'waffe', 'heck'],
    deko: [...[-1, 1].flatMap((e) => [-60, -40, -20, 0, 20, 40, 60].map((u) => VO('kugel', { b: 6, h: 3, t: 6, u, v: e * 10, farbe: '#e9edf2', finish: 'metall' })))],
  },
  {
    id: 'tohuwabohu', name: 'Tohuwabohu',
    info: 'Geschlossener Kasten mit einem Flipper über die ganze Front – wirft Gegner über die Bande.',
    farbe: '#1d1f23', akzent: '#3a3d42',
    basis: { waffe: 'flipper1', antrieb: 'standard', front: 'keine', radschutz: 'voll', uebersetzung: 1, form: { waffe: 4 } },
    ausbau: [...stufen('flipper', 2), ...pz('front'), ['antrieb', 'speed1'], ['akku', 'mittel'], ...stufen('flipper', 3), ['steuerung', 'sport'], ...pz('links', 'rechts'),
      ...stufen('flipper', 4), ['antrieb', 'speed2'], ['akku', 'gross'], ...stufen('flipper', 5), ['steuerung', 'kreisel'], ...pz('deckel', 'heck'), ['fahrwerk', 'fw1'],
      ['material', 'titan'], ['antrieb', 'speed3'], ['fahrwerk', 'fw2']],
    panzerFolge: ['front', 'links', 'rechts', 'deckel', 'heck'],
    // Regenbogenfahne: sechs Streifen quer über die ganze Flipperklappe
    deko: [
      ...REGENBOGEN.map((f, i) => AW('quader', { b: 116, h: 1, t: 17.5, v: -2 - 8.75 - i * 17.5, n: 16, farbe: f, finish: 'glanz' })),
      tattoo({ text: 'TOHUWABOHU', schrift: 'marker', farbe: '#f5f5f0', u: 0 })],
  },
  {
    id: 'drehwurm', name: 'Drehwurm',
    info: 'Breiter Zweiradler mit waagerechter Schwungscheibe – wer hinsieht, dem wird schwindlig.',
    farbe: '#5b3a8c', akzent: '#f2f2f2',
    // Zweirad statt Allrad und keine Vollverkleidung: Der große Balken braucht freie Seiten (siehe KOMBI_REGELN)
    basis: { waffe: 'hspinner1', antrieb: 'standard', front: 'keine', chassis: 'breit', form: { waffe: 1 } },
    ausbau: [...stufen('hspinner', 2), ...pz('front'), ['akku', 'mittel'], ...stufen('hspinner', 3), ['material', 'stahl'], ['steuerung', 'sport'], ['radschutz', 'kasten'],
      ...stufen('hspinner', 4), ['akku', 'gross'], ['steuerung', 'kreisel'], ...pz('links', 'rechts'), ...stufen('hspinner', 5), ['antrieb', 'speed2'], ...pz('waffe', 'deckel'),
      ['fahrwerk', 'fw1'], ['magnet', 'magnet1'], ['antrieb', 'speed3'], ['fahrwerk', 'fw2']],
    panzerFolge: ['front', 'links', 'rechts', 'waffe', 'deckel', 'heck'],
    // Hypnosespirale auf der Schwungscheibe: weiße und violette Ringe drehen mit
    deko: [[200, '#f2f2f2'], [168, '#5b3a8c'], [132, '#f2f2f2'], [98, '#5b3a8c'], [62, '#f2f2f2']].map(([d, f], i) => AW('zylinder', { b: d, h: 1, t: d, v: 5 + i, rx: 90, farbe: f, finish: 'glanz' })),
  },
];

// Ab dieser Stufe treten die Legenden als Bosse der Leiter an – alle zehn Stufen eine, in dieser Reihenfolge, danach wieder von vorn
export const LEGENDEN_BOSS_AB = 50;
const BOSS_FOLGE = ['tohuwabohu', 'hornochse', 'dosenoeffner', 'drehwurm', 'totengraeber'];
export function legendeAlsBoss(n) {
  if (n < LEGENDEN_BOSS_AB || n % 10) return null;
  return LEGENDEN.find((l) => l.id === BOSS_FOLGE[((n - LEGENDEN_BOSS_AB) / 10) % BOSS_FOLGE.length]);
}
// Erste Boss-Stufe einer Legende
export const bossStufe = (def) => LEGENDEN_BOSS_AB + 10 * BOSS_FOLGE.indexOf(def.id);

// Für die ganz großen Budgets: Schritte, die jeder Legende stehen
const ENDAUSBAU = [['steuerung', 'vektor'], ['fahrwerk', 'fw3'], ['magnet', 'magnet1'], ['steuerung', 'renn'], ['fahrwerk', 'fw4'], ['magnet', 'magnet2']];

// Höchstes Budget im normalen Spiel – im Entwicklermodus ist die Energie unbegrenzt, die Legende soll trotzdem ein sinnvoller Bot bleiben
const BUDGET_MAX = 250;

// Die Legende in der Ausbaustufe, die ins Energie-Budget passt
export function legendeFuer(def, budget, max = BUDGET_MAX) {
  const grenze = Math.min(budget, max);
  const k = { ...JSON.parse(JSON.stringify(STANDARD_KONFIG)), panzer: { ...OHNE_PANZER }, ...JSON.parse(JSON.stringify(def.basis)), deko: JSON.parse(JSON.stringify(def.deko || [])) };
  const passt = (n) => energieKosten(n) <= grenze;
  for (const [slot, wert] of [...def.ausbau, ...ENDAUSBAU]) {
    if (slot === 'panzer') {
      if (k.panzer[wert] < PANZER_MAX && energieKosten(k) + panzerEnergie(k.material) <= grenze) k.panzer[wert]++;
      continue;
    }
    const n = { ...k, [slot]: wert };
    if (passt(n)) k[slot] = wert;
  }
  // Was übrig bleibt, geht reihum in die Panzerung
  for (let i = 0, leer = 0; leer < def.panzerFolge.length && energieKosten(k) + panzerEnergie(k.material) <= grenze; i++) {
    const z = def.panzerFolge[i % def.panzerFolge.length];
    if (k.panzer[z] < PANZER_MAX) { k.panzer[z]++; leer = 0; } else leer++;
  }
  return { konfig: k, aussehen: { name: def.name, farbe: def.farbe, akzent: def.akzent, teile: { ...def.teile } }, energie: energieKosten(k) };
}
