// Gegner und die 40 Wellen jeder Welt.
// ruestung: Anteil, den physischer Schaden verliert. res: Anteil je Schadensart (negativ = anfällig).
// flug: schwebt. teilt: [Art, Anzahl] entstehen beim Tod.
export const GEGNER = {
  // Grundhorde, kommt überall vor
  goblin: { name: 'Goblin', leben: 46, tempo: 3.1, platz: 0.4, gold: 3, ruestung: 0, res: {}, text: 'Klein, schnell, in Massen.' },
  ork: { name: 'Ork', leben: 115, tempo: 1.96, platz: 0.6, gold: 5, ruestung: 0.15, res: {}, text: 'Das Rückgrat der Horde.' },
  schild: { name: 'Ork-Schildträger', leben: 210, tempo: 1.55, platz: 0.55, gold: 7, ruestung: 0.65, res: { blitz: -0.25 }, text: 'Schwer gepanzert. Gift, Magie oder Rüstungsbruch helfen.' },
  elf: { name: 'Dunkelelf', leben: 130, tempo: 2.7, platz: 0.55, gold: 6, ruestung: 0, res: { chaos: 0.65, feuer: -0.2 }, text: 'Flink und gegen Gift fast gefeit.' },
  troll: { name: 'Troll', leben: 430, tempo: 1.42, platz: 0.95, gold: 13, ruestung: 0.2, regen: 0.035, res: { feuer: -0.35, chaos: -0.15 }, text: 'Heilt sich, außer er brennt.' },
  schamane: { name: 'Schamane', leben: 180, tempo: 1.82, platz: 0.5, gold: 11, ruestung: 0, heilt: 0.08, res: { kaelte: 0.4 }, text: 'Heilt seine Nachbarn. Zuerst töten.' },
  haeuptling: { name: 'Häuptling Grumbasch', leben: 1500, tempo: 1.28, platz: 1.1, gold: 110, ruestung: 0.35, res: {}, boss: true, herzen: 8, text: 'Der erste, der sich selbst an die Front traut.' },
  // Erde
  wildsau: { name: 'Keilereber', leben: 170, tempo: 2.9, platz: 0.75, gold: 7, ruestung: 0.3, res: { kaelte: -0.3 }, text: 'Rennt mit dicker Schwarte.' },
  golem: { name: 'Runengolem', leben: 2600, tempo: 1.08, platz: 1.2, gold: 150, ruestung: 0.7, res: { kaelte: 0.5, blitz: -0.35 }, boss: true, herzen: 10, text: 'Ein wandelnder Fels.' },
  drachenork: { name: 'Kriegsfürst Morgax', leben: 5200, tempo: 1.15, platz: 1.3, gold: 0, ruestung: 0.5, res: { feuer: 0.5, kaelte: -0.2 }, regen: 0.004, boss: true, herzen: 20, text: 'Herr des Wurzeltals.' },
  // Wasser und Eis
  eiswolf: { name: 'Eiswolf', leben: 120, tempo: 3.4, platz: 0.7, gold: 6, ruestung: 0, res: { kaelte: 0.75, feuer: -0.4 }, text: 'Sehr schnell, Kälte schadet ihm kaum.' },
  yeti: { name: 'Yeti', leben: 640, tempo: 1.35, platz: 1.05, gold: 18, ruestung: 0.25, res: { kaelte: 0.7, feuer: -0.5 }, regen: 0.02, text: 'Ein Berg aus Fell. Feuer!' },
  frostriesin: { name: 'Hrimla die Frostriesin', leben: 5200, tempo: 1.15, platz: 1, gold: 0, ruestung: 0.4, res: { kaelte: 0.85, feuer: -0.35 }, heilt: 0.04, boss: true, herzen: 20, text: 'Königin unter dem Eis.' },
  // Feuer
  glutteufel: { name: 'Glutteufel', leben: 110, tempo: 3, platz: 0.5, gold: 6, ruestung: 0, res: { feuer: 0.6, kaelte: -0.5 }, text: 'Feuer lacht er aus.' },
  magma: { name: 'Magmabrocken', leben: 520, tempo: 1.3, platz: 1, gold: 16, ruestung: 0.55, res: { feuer: 0.7, kaelte: -0.45 }, teilt: ['glutteufel', 2], text: 'Zerbricht beim Tod in zwei Glutteufel.' },
  drache: { name: 'Aschendrache Ignarok', leben: 3000, tempo: 1.2, platz: 1.6, gold: 0, ruestung: 0.4, res: { feuer: 0.9, kaelte: -0.3 }, flug: true, boss: true, herzen: 20, text: 'Er brennt, seit es Berge gibt.' },
  // Luft
  harpyie: { name: 'Harpyie', leben: 130, tempo: 2.9, platz: 0.5, gold: 7, ruestung: 0, res: { blitz: 0.6, physisch: -0.15 }, flug: true, text: 'Fliegt und ist kaum zu betäuben.' },
  sturmritter: { name: 'Sturmritter', leben: 420, tempo: 1.75, platz: 0.75, gold: 14, ruestung: 0.55, res: { blitz: 0.8, chaos: -0.35 }, text: 'Seine Rüstung leitet Blitze ab. Gift kommt durch.' },
  titan: { name: 'Sturmtitan Aeron', leben: 4900, tempo: 1.12, platz: 1.2, gold: 0, ruestung: 0.5, res: { blitz: 0.9, chaos: -0.25 }, boss: true, herzen: 20, text: 'Der Himmel selbst, in Zorn gegossen.' },
  // Schatten
  schemen: { name: 'Schemen', leben: 150, tempo: 2.3, platz: 0.7, gold: 8, ruestung: 0.85, res: { chaos: 0.8, blitz: -0.3, feuer: -0.3 }, flug: true, text: 'Pfeile gleiten durch ihn hindurch. Feuer und Blitz!' },
  brut: { name: 'Leerenbrut', leben: 380, tempo: 1.7, platz: 0.8, gold: 12, ruestung: 0.1, res: { chaos: 0.7 }, teilt: ['goblin', 4], text: 'Platzt und entlässt vier Goblins.' },
  namenlos: { name: 'Der Namenlose', leben: 6000, tempo: 1.05, platz: 1.1, gold: 0, ruestung: 0.45, res: { chaos: 0.9, kaelte: 0.3, feuer: -0.2, blitz: -0.2 }, regen: 0.004, heilt: 0.05, boss: true, herzen: 20, text: 'Was hinter dem Riss wartet.' },
  koenigin: { name: 'Nachtkönigin Vyrr', leben: 2900, tempo: 1.42, platz: 0.9, gold: 200, ruestung: 0.25, res: { chaos: 0.75, feuer: -0.2 }, heilt: 0.05, boss: true, herzen: 12, text: 'Heilt ihr Gefolge und widersteht Gift.' },
};

// Besetzung je Welt: s = klein und schnell, m = Fußvolk, p = gepanzert, x/y = Sondergegner, b1..b3 = Zwischenbosse, ende = Endboss
const BESETZUNG = [
  { s: 'goblin', m: 'ork', p: 'schild', x: 'wildsau', y: 'troll', b1: 'haeuptling', b2: 'golem', b3: 'koenigin', ende: 'drachenork' },
  { s: 'goblin', m: 'ork', p: 'schild', x: 'eiswolf', y: 'yeti', b1: 'haeuptling', b2: 'golem', b3: 'koenigin', ende: 'frostriesin' },
  { s: 'goblin', m: 'ork', p: 'schild', x: 'glutteufel', y: 'magma', b1: 'haeuptling', b2: 'golem', b3: 'koenigin', ende: 'drache' },
  { s: 'goblin', m: 'elf', p: 'schild', x: 'harpyie', y: 'sturmritter', b1: 'haeuptling', b2: 'golem', b3: 'koenigin', ende: 'titan' },
  { s: 'goblin', m: 'elf', p: 'schild', x: 'schemen', y: 'brut', b1: 'haeuptling', b2: 'golem', b3: 'koenigin', ende: 'namenlos' },
];

export const WELLENZAHL = 40;

// Muster der Wellen 1 bis 10. Danach wiederholt es sich mit größeren Gruppen und härteren Gegnern.
// Gruppen: [Rolle, Anzahl, Abstand in Sekunden]
const MUSTER = [
  [['m', 8, 1.2]],
  [['s', 14, 0.55]],
  [['m', 9, 1], ['x', 5, 0.9]],
  [['p', 5, 1.5], ['m', 8, 0.8]],
  [['x', 12, 0.65], ['s', 10, 0.4]],
  [['y', 3, 2.2], ['s', 16, 0.4]],
  [['p', 8, 1], ['schamane', 3, 1.8]],
  [['s', 26, 0.28], ['elf', 8, 0.6]],
  [['y', 5, 1.6], ['x', 10, 0.7], ['schamane', 2, 1.5]],
];

const wellenLager = [];
/** Die 40 Wellen einer Welt. */
export function wellen(welt) {
  if (!wellenLager[welt]) {
    const b = BESETZUNG[welt], art = (r) => b[r] || r;
    const alle = [];
    for (let w = 0; w < WELLENZAHL; w++) {
      const runde = Math.floor(w / 10), i = w % 10, mehr = 1 + runde * 0.42;
      if (i === 9) { // Bosswelle
        const boss = [b.b1, b.b2, b.b3, b.ende][runde];
        alle.push([[art('m'), 8 + runde * 5, 0.6], [art('p'), 2 + runde * 3, 0.9], [boss, 1, 2], [art('x'), 6 + runde * 4, 0.6], ...(runde === 3 ? [[art('y'), 6, 1.2], [b.b3, 1, 4]] : [])]);
        continue;
      }
      const g = MUSTER[i].map(([r, n, t]) => [art(r), Math.round(n * mehr), Math.max(0.16, t * (1 - runde * 0.12))]);
      if (runde >= 1 && i % 3 === 1) g.push([art('p'), 3 * runde, 0.8]);
      if (runde >= 1 && i === 4) g.push([b.b1, runde, 4]);                 // Zwischenboss mitten im Zehnerblock
      if (runde >= 2 && i % 3 === 2) g.push([art('y'), 2 * runde, 1.2]);
      if (runde >= 3 && i % 2 === 0) g.push(['schamane', 4, 1]);
      alle.push(g);
    }
    wellenLager[welt] = alle;
  }
  return wellenLager[welt];
}

/** Lebensfaktor je Welle (w ab 0). Wächst erst sanft, dann steil: Spät zählen Meistertürme. */
export const wellenStaerke = (w) => 1 + w * 0.13 + w * w * 0.027 + Math.max(0, w - 18) ** 2 * 0.021;

export const STUFEN = [
  { name: 'Leicht', leben: 0.5, gold: 360, herzen: 30 },
  { name: 'Normal', leben: 1, gold: 300, herzen: 20 },
  { name: 'Schwer', leben: 1.35, gold: 280, herzen: 15 },
];
