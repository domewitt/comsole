// Gegnerklassen der Leiter: Jede Klasse hat eine klare Spezialität und eine Schwäche, auf die man seinen Bot umbauen muss.
// Ein Bauplan ist eine Liste von Ausbauschritten in Wunsch-Reihenfolge (wie bei den Legenden). Die Leiter nimmt Schritt für Schritt,
// was auf der Stufe schon erlaubt ist und ins Energie-Budget passt. `vorsprung` lässt die Spezialität einer Klasse früher kommen als
// beim Rest der Leiter – so ist der Bulldozer schon auf Stufe 3 ein Allradler mit Magneten.
//
// staerke: Faktor aufs Energie-Budget der Stufe – gleicht aus, dass manche Spezialitäten in der Arena mehr bringen als andere
// (per Messung Computer gegen Computer eingestellt, siehe BALANCING.md)
// Schritte: ['waffe', 3] = Hauptwaffe Stufe III · ['heck', 2] = Heckwaffe Stufe II · ['panzer', 'deckel'] = eine Panzerstufe · [slot, id]
// verhalten: wie der Computer-Pilot fährt (src/ai.js) – 'schieber' drückt an die Bande oder in die Grube, 'lauer' wartet mit der
// Front zum Gegner und schlägt zu, wenn er kommt, 'hitrun' trifft und haut ab, ohne Angabe jagt er.

const W = (...n) => n.map((s) => ['waffe', s]);
const H = (...n) => n.map((s) => ['heck', s]);
const P = (...zonen) => zonen.map((z) => ['panzer', z]);
const ALLE = ['front', 'links', 'rechts', 'deckel', 'heck', 'akku', 'steuerung', 'waffe'];
const AUSSEN = ['front', 'links', 'rechts', 'deckel', 'heck'];

export const KLASSEN = {
  rammbock: {
    name: 'Rammbock', icon: 'ramme', ab: 1, bis: 4,
    info: 'Ein Kasten mit Keil – schiebt, mehr nicht. Zum Warmwerden.',
    konter: 'Draufhalten, er hat keine Waffe.',
    waffen: ['keine'], verhalten: 'schieber',
    farben: ['#8d99ae', '#6a994e', '#bc6c25'],
    namen: ['m Rammbock', 'm Schuhkarton', 'm Türstopper', 'm Ziegelstein'],
    basis: { front: 'keil' },
    schritte: [...P('front'), ['akku', 'mittel'], ...P('links', 'rechts', 'deckel')],
    rest: ['front', 'links', 'rechts', 'deckel'], tuning: ['panzer', 'antrieb'],
  },

  glaskanone: {
    name: 'Glaskanone', icon: 'vspinner', ab: 2, staerke: 1.8,
    info: 'Alles in der Waffe, nichts in der Panzerung: Ein voller Treffer von ihr tut richtig weh – aber sie selbst hält kaum etwas aus.',
    konter: 'Kunststoff schluckt ihre Schläge, ein Keil lenkt sie nach oben ab. Dann reicht schon wenig Schaden – sie hat keine Panzerung.',
    waffen: ['vspinner', 'trommel'], vorsprung: { waffe: 4, akku: 4, antrieb: 3 },
    farben: ['#e63946', '#fb5607', '#ff006e'],
    namen: ['f Glaskanone', 'm Kreisel', 'f Schleuder', 'm Brummer', 'm Mixer'],
    basis: { uebersetzung: 1 },
    schritte: [...W(1, 2), ['akku', 'mittel'], ...W(3), ['antrieb', 'speed1'], ['akku', 'gross'], ...W(4), ['steuerung', 'sport'], ...W(5),
      ['antrieb', 'speed2'], ['steuerung', 'kreisel'], ['fahrwerk', 'fw1'], ['antrieb', 'speed3'], ['fahrwerk', 'fw2'], ['steuerung', 'vektor'], ['fahrwerk', 'fw3']],
    rest: [], tuning: ['waffe', 'praezision', 'waffe', 'antrieb'],
  },

  schieber: {
    name: 'Bulldozer', icon: 'ramme', ab: 3, staerke: 1.8,
    info: 'Keine Waffe, aber Allrad, Haftmagnete und eine flache Schaufel: drückt dich an die Bande, bis es kracht – oder in die Grube.',
    konter: 'Mit der Gabel kommst du unter seine Schaufel, ein Flipper wirft ihn auf den Rücken (er hat keinen Aufrichter). Eigene Magnete halten dagegen. Und: Meide die Grube.',
    waffen: ['keine'], verhalten: 'schieber', vorsprung: { antrieb: 4, magnet: 8, front: 4, panzer: 3, fahrwerk: 6 },
    farben: ['#e9c46a', '#f4a261', '#ffb703'],
    namen: ['m Bulldozer', 'f Planierraupe', 'm Schneepflug', 'm Radlader', 'm Prellbock'],
    basis: { front: 'keil', uebersetzung: -1 },
    schritte: [['antrieb', 'kraft1'], ...P('front'), ['magnet', 'magnet1'], ...P('front'), ['akku', 'mittel'], ['front', 'gabel'], ['material', 'stahl'],
      ...P('links', 'rechts', 'front'), ['fahrwerk', 'fw1'], ['antrieb', 'kraft2'], ['magnet', 'magnet2'], ['radschutz', 'kasten'], ['steuerung', 'sport'],
      ['akku', 'gross'], ['fahrwerk', 'fw2'], ['antrieb', 'kraft3'], ['radschutz', 'voll'], ['material', 'titan'], ['steuerung', 'kreisel'], ['fahrwerk', 'fw3'],
      ['antrieb', 'kraft4'], ['fahrwerk', 'fw4']],
    rest: ['front', 'links', 'rechts', 'heck', 'deckel'], tuning: ['antrieb', 'panzer'],
  },

  werfer: {
    name: 'Katapult', icon: 'flipper', ab: 4, staerke: 1.6,
    info: 'Lauert mit dem Flipper zu dir gedreht und wirft dich, sobald du draufstehst. Wer auf dem Rücken liegen bleibt, ist raus.',
    konter: 'Ein Aufrichter oder das Chassis „Invertierbar“ nimmt ihm die Waffe weg, „Flachbau“ fliegt nur halb so hoch. In der Grube wirft er dich hinein – lieber Werkhalle.',
    waffen: ['flipper'], verhalten: 'lauer', vorsprung: { waffe: 3 },
    farben: ['#3a86ff', '#1d3557', '#4361ee'],
    namen: ['n Katapult', 'f Wippe', 'm Klappspaten', 'm Kicker', 'f Schippe'],
    basis: {},
    schritte: [...W(1), ...P('front'), ...W(2), ['akku', 'mittel'], ['aufrichter', 'hebel'], ...W(3), ['antrieb', 'speed1'], ['steuerung', 'sport'], ...P('links', 'rechts'),
      ['radschutz', 'kasten'], ...W(4), ['akku', 'gross'], ['aufrichter', 'pneumatik'], ['material', 'stahl'], ...W(5), ['antrieb', 'speed2'], ['steuerung', 'kreisel'],
      ['fahrwerk', 'fw1'], ['radschutz', 'voll'], ['material', 'titan'], ['antrieb', 'speed3'], ['fahrwerk', 'fw2'], ['aufrichter', 'katapult'], ['fahrwerk', 'fw3']],
    rest: ['front', 'links', 'rechts', 'deckel', 'heck'], tuning: ['antrieb', 'panzer', 'waffe'],
  },

  holzfaeller: {
    name: 'Holzfäller', icon: 'hammer', ab: 5, staerke: 0.6,
    info: 'Die Axt kommt von oben – genau dorthin, wo die meisten Bots nur eine dünne Haube haben. Schlägt bis in Akku und Steuerung durch.',
    konter: 'Panzer auf Deckel, Akku und Steuerung – am besten aus Stahl, daran prallt die Axt ab. Nicht frontal vor ihm stehen bleiben.',
    waffen: ['hammer'], verhalten: 'lauer', vorsprung: { waffe: 4 },
    farben: ['#6a994e', '#386641', '#a7c957'],
    namen: ['m Holzfäller', 'm Specht', 'm Scharfrichter', 'm Spalter', 'f Axt'],
    basis: { front: 'keil' },
    schritte: [...W(1), ...P('front'), ...W(2), ['akku', 'mittel'], ['material', 'stahl'], ...W(3), ['steuerung', 'sport'], ...P('front', 'waffe'),
      ['radschutz', 'kasten'], ...W(4), ['akku', 'gross'], ['antrieb', 'kraft1'], ...W(5), ['steuerung', 'kreisel'], ['aufrichter', 'doppel'],
      ['fahrwerk', 'fw1'], ['antrieb', 'kraft2'], ['material', 'titan'], ['fahrwerk', 'fw2'], ['antrieb', 'kraft3'], ['fahrwerk', 'fw3']],
    rest: ['front', 'links', 'rechts', 'waffe', 'heck'], tuning: ['waffe', 'praezision', 'panzer'],
  },

  saegewerk: {
    name: 'Kreissäger', icon: 'saege', ab: 6, staerke: 1.2,
    info: 'Das Sägeblatt schneidet sich von oben durch Kunststoff und Alu ins Innenleben – kaum Rückstoß, aber stetig.',
    konter: 'Stahl ist ihr Albtraum: Schnitte gleiten ab. Panzer auf den Deckel, und schnelle Wucht-Treffer werfen sie aus dem Takt.',
    waffen: ['saege'], vorsprung: { waffe: 3 },
    farben: ['#bc4749', '#9d0208', '#d00000'],
    namen: ['f Kreissäge', 'f Fräse', 'm Schleifer', 'f Flex', 'm Zerspaner'],
    basis: { front: 'keil' },
    schritte: [...W(1), ...P('front'), ...W(2), ['akku', 'mittel'], ['material', 'uhmw'], ...W(3), ['antrieb', 'speed1'], ...P('links', 'rechts'),
      ['steuerung', 'sport'], ...W(4), ['akku', 'gross'], ['radschutz', 'kasten'], ...W(5), ['aufrichter', 'doppel'], ['antrieb', 'speed2'], ['steuerung', 'kreisel'],
      ['fahrwerk', 'fw1'], ['material', 'titan'], ['antrieb', 'speed3'], ['fahrwerk', 'fw2'], ['fahrwerk', 'fw3']],
    rest: ['front', 'links', 'rechts', 'deckel', 'heck'], tuning: ['waffe', 'panzer', 'antrieb'],
  },

  wespe: {
    name: 'Wespe', icon: 'hspinner', ab: 7, staerke: 1.25,
    info: 'Schnell, wendig, mit einem langen Querbalken: sticht an deinen Rädern vorbei und ist weg, bevor du dich umgedreht hast.',
    konter: 'Radschutz! Sie zielt auf die Seiten. Kunststoff schluckt die Wucht. Nicht hinterherjagen – an der Bande stellen, dort ist sie langsam.',
    waffen: ['hspinner'], verhalten: 'hitrun', vorsprung: { antrieb: 6, waffe: 2, steuerung: 4 },
    farben: ['#ffd60a', '#212529', '#ffc300'],
    namen: ['f Wespe', 'f Hornisse', 'f Sense', 'm Propeller', 'm Rasenmäher'],
    basis: { uebersetzung: 2 },
    schritte: [...W(1), ['antrieb', 'speed1'], ...W(2), ['akku', 'mittel'], ['steuerung', 'sport'], ...W(3), ['antrieb', 'speed2'], ...P('front', 'waffe'),
      ['akku', 'gross'], ...W(4), ['steuerung', 'kreisel'], ['fahrwerk', 'fw1'], ...W(5), ['antrieb', 'speed3'], ['steuerung', 'vektor'], ['fahrwerk', 'fw2'],
      ['material', 'titan'], ['steuerung', 'renn'], ['fahrwerk', 'fw3'], ['fahrwerk', 'fw4']],
    rest: ['front', 'waffe', 'heck'], tuning: ['antrieb', 'waffe', 'praezision'],
  },

  festung: {
    name: 'Festung', icon: 'panzer', ab: 8, staerke: 1.0,
    info: 'Dicker Kunststoff rundherum, jede Platte voll gepanzert – Spinner und Trommeln prallen einfach ab. Langsam, schiebt aber gewaltig.',
    konter: 'Wucht bringt hier fast nichts. Säge, Axt und Crusher kommen durch den Kunststoff. Oder: umwerfen (kein Aufrichter!) – bzw. in der Grube versenken.',
    waffen: ['trommel'], verhalten: 'schieber', vorsprung: { panzer: 8, material: 5, radschutz: 6, antrieb: 4 },
    farben: ['#495057', '#343a40', '#6c757d'],
    namen: ['f Festung', 'm Bunker', 'f Burg', 'm Tresor', 'm Wachturm'],
    basis: { uebersetzung: -2, front: 'keil' },
    maxWaffe: 2,
    schritte: [['material', 'uhmw'], ...P(...ALLE), ['radschutz', 'kasten'], ...P(...ALLE), ['antrieb', 'kraft1'], ...W(1), ['radschutz', 'voll'], ...P(...ALLE),
      ['akku', 'mittel'], ...W(2), ['magnet', 'magnet1'], ['fahrwerk', 'fw1'], ['antrieb', 'kraft2'], ['steuerung', 'sport'], ['magnet', 'magnet2'], ['fahrwerk', 'fw2'],
      ['antrieb', 'kraft3'], ['fahrwerk', 'fw3']],
    rest: ALLE, tuning: ['panzer', 'panzer', 'panzer', 'antrieb'],
  },

  zange: {
    name: 'Zange', icon: 'crusher', ab: 9, staerke: 0.65,
    info: 'Breit, kräftig und mit einem Stachel, der sich durch jede Platte drückt. Hat sie dich einmal gepackt, wird es eng.',
    konter: 'Schnell bleiben und nicht frontal anfahren – von der Seite ist sie hilflos. Titan oder Stahl auf dem Deckel halten den Biss länger aus.',
    waffen: ['crusher'], vorsprung: { waffe: 3, antrieb: 3 },
    farben: ['#2a9d8f', '#264653', '#118ab2'],
    namen: ['m Nussknacker', 'f Zange', 'f Presse', 'm Schraubstock', 'm Hummer'],
    basis: { front: 'keil', chassis: 'breit' },
    schritte: [...W(1), ...P('front'), ['antrieb', 'kraft1'], ...W(2), ['akku', 'mittel'], ['material', 'stahl'], ...W(3), ...P('deckel', 'links', 'rechts'),
      ['aufrichter', 'hebel'], ['steuerung', 'sport'], ...W(4), ['akku', 'gross'], ['antrieb', 'kraft2'], ['magnet', 'magnet1'], ...W(5), ['radschutz', 'kasten'],
      ['aufrichter', 'pneumatik'], ['steuerung', 'kreisel'], ['fahrwerk', 'fw1'], ['antrieb', 'kraft3'], ['magnet', 'magnet2'], ['fahrwerk', 'fw2'], ['fahrwerk', 'fw3']],
    rest: ['front', 'deckel', 'links', 'rechts', 'waffe', 'heck'], tuning: ['waffe', 'panzer', 'antrieb'],
  },

  flunder: {
    name: 'Flunder', icon: 'front', ab: 11, staerke: 1.1,
    info: 'Flach wie ein Brett, mit Gabelzinken direkt am Boden: kommt unter jeden Bot, hebelt ihn aus und schlägt mit dem Spinner nach.',
    konter: 'Eine eigene Gabel hält dagegen, ein Flipper kommt trotzdem drunter. Axt und Säge treffen sie von oben – ihre Seiten sind dünn.',
    waffen: ['vspinner'], vorsprung: { front: 6, chassis: 5 },
    farben: ['#8338ec', '#5a189a', '#c77dff'],
    namen: ['f Flunder', 'm Rochen', 'f Kelle', 'm Pfannenwender', 'f Flachzange'],
    basis: { front: 'keil' },
    schritte: [['front', 'gabel'], ['chassis', 'flach'], ...W(1, 2), ['akku', 'mittel'], ...P('front', 'deckel'), ...W(3), ['antrieb', 'speed1'], ['steuerung', 'sport'],
      ...W(4), ['akku', 'gross'], ['antrieb', 'speed2'], ...P('front', 'deckel'), ...W(5), ['steuerung', 'kreisel'], ['fahrwerk', 'fw1'], ['material', 'titan'],
      ['antrieb', 'speed3'], ['fahrwerk', 'fw2'], ['fahrwerk', 'fw3']],
    rest: ['front', 'deckel', 'waffe', 'heck'], tuning: ['waffe', 'antrieb', 'praezision'],
  },

  stehauf: {
    name: 'Stehaufmännchen', icon: 'aufrichter', ab: 12, staerke: 1.6,
    info: 'Große Räder oben und unten: fährt auf dem Rücken einfach weiter. Umwerfen bringt bei ihm nichts – nur echter Schaden.',
    konter: 'Flipper sind hier verschwendet. Pack eine Schadenswaffe ein – seine Panzerung ist rundum mittel, Rotoren und Säge kommen gut durch.',
    waffen: ['trommel', 'vspinner'], vorsprung: { chassis: 6 },
    farben: ['#ff9f1c', '#2ec4b6', '#cbf3f0'],
    namen: ['n Stehaufmännchen', 'm Wackeldackel', 'm Purzelbaum', 'm Kreisel', 'm Würfel'],
    basis: { chassis: 'invertierbar' },
    schritte: [...W(1, 2), ['akku', 'mittel'], ...P('front', 'links', 'rechts'), ...W(3), ['antrieb', 'kraft1'], ['steuerung', 'sport'], ['material', 'stahl'],
      ...W(4), ['akku', 'gross'], ...P('deckel', 'heck'), ['radschutz', 'kasten'], ...W(5), ['antrieb', 'kraft2'], ['steuerung', 'kreisel'], ['fahrwerk', 'fw1'],
      ['material', 'titan'], ['antrieb', 'kraft3'], ['fahrwerk', 'fw2'], ['fahrwerk', 'fw3']],
    rest: ['front', 'links', 'rechts', 'deckel', 'heck', 'akku'], tuning: ['panzer', 'waffe', 'antrieb'],
  },

  doppelkopf: {
    name: 'Doppelkopf', icon: 'heckwaffe', ab: 13, staerke: 1.7,
    info: 'Vorne eine Waffe, hinten eine Waffe – von vorn wie von hinten gefährlich. Dafür bleibt für die Seiten kaum Panzerung übrig.',
    konter: 'Die Seiten sind offen: Von der Flanke angreifen, ein Horizontalspinner oder eine Axt räumt dort ab. Wendig bleiben.',
    waffen: ['trommel', 'vspinner', 'saege'], heck: ['hammer', 'vspinner', 'trommel'], vorsprung: { heck: 6, waffe: 2 },
    farben: ['#9d4edd', '#e63946', '#3a0ca3'],
    namen: ['m Doppelkopf', 'm Januskopf', 'm Zwilling', 'f Zwickmühle', 'm Zweispitz'],
    basis: {},
    schritte: [...W(1), ...H(1), ['akku', 'mittel'], ...W(2), ...P('front', 'heck'), ...H(2), ['akku', 'gross'], ...W(3), ['antrieb', 'speed1'], ['steuerung', 'sport'],
      ...H(3), ...W(4), ['antrieb', 'speed2'], ...H(4), ['steuerung', 'kreisel'], ...W(5), ...H(5), ['fahrwerk', 'fw1'], ['antrieb', 'speed3'], ['fahrwerk', 'fw2'], ['fahrwerk', 'fw3']],
    rest: ['front', 'heck', 'waffe', 'deckel'], tuning: ['waffe', 'praezision', 'antrieb'],
  },

  bunker: {
    name: 'Stahlbunker', icon: 'material', ab: 14, staerke: 0.65,
    info: 'Vollständig in Stahl gekleidet und mit Aufrichter: Säge und Axt beißen sich die Zähne aus, Umwerfen hält ihn nicht lange auf.',
    konter: 'Wucht statt Schnitt: Spinner und Trommeln dellen Stahl, Sägen und Äxte gleiten ab. Er ist langsam – lange Anläufe für harte Treffer.',
    waffen: ['hammer', 'trommel'], vorsprung: { material: 9, panzer: 6, aufrichter: 6 },
    farben: ['#adb5bd', '#6c757d', '#495057'],
    namen: ['m Panzerturm', 'm Panzerschrank', 'm Amboss', 'm Kessel', 'f Ritterrüstung'],
    basis: { uebersetzung: -1, front: 'keil' },
    maxWaffe: 3,
    schritte: [['material', 'stahl'], ...P(...AUSSEN), ['aufrichter', 'hebel'], ...W(1, 2), ...P(...AUSSEN), ['akku', 'mittel'], ['antrieb', 'kraft1'], ['aufrichter', 'doppel'],
      ...W(3), ['radschutz', 'kasten'], ...P(...AUSSEN), ['steuerung', 'sport'], ['akku', 'gross'], ['aufrichter', 'pneumatik'], ['antrieb', 'kraft2'],
      ['radschutz', 'voll'], ['steuerung', 'kreisel'], ['fahrwerk', 'fw1'], ['aufrichter', 'katapult'], ['antrieb', 'kraft3'], ['fahrwerk', 'fw2'], ['fahrwerk', 'fw3']],
    rest: AUSSEN, tuning: ['panzer', 'antrieb'],
  },
};

// Bosse 10–40 (ab 50 kommen die Legenden): je eine Klasse in Übergröße – mehr Budget, bester Pilot
export const BOSS_KLASSE = { 10: 'schieber', 20: 'festung', 30: 'holzfaeller', 40: 'doppelkopf' };
