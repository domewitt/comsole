// Die drei Strecken durch die Papierwelt. Reine Zahlen, kein Zeichnen.
// Blöcke: links, rechts, unten, oben, Art
const BLOECKE = [
  [-16, -9, -9, 9, 'buch'], [-9, 26, -9, 0, 'tisch'], [1.6, 2.7, 0, .62, 'gummi'],
  [12, 18, .5, 6.5, 'dach'],                                                             // 1 schmaler Spalt
  [26, 44, -9, 2.8, 'buch'], [31, 33.6, 3.3, 9, 'dach'], [34.02, 44, 2.8, 4, 'buch'], [34.55, 37, 4.5, 9, 'dach'],   // 2 hohe Kante, dann ein Knick im Gang
  [57, 66, -9, 1, 'buch'], [78, 87, -9, 3, 'buch'],                                      // 3 breite Lücke, dann eine Wand
  [112, 119.6, -9, 3, 'buch'], [116.4, 118.2, 4.3, 13.5, 'dach'], [119.6, 132, -9, 10, 'buch'],   // 4 wegbrechender Weg, dann ein Schacht
  [152, 158, -2, 15, 'buch'], [163, 166, 0, 17, 'buch'], [163, 172, 17.75, 27, 'dach'], [172, 186, 0, 17, 'buch'], [184, 190, 17, 27, 'buch'], [90, 190, 27, 29, 'brett']   // 5 höhere Seite, dann ein enger Gang ohne Boden
];
const FLIESEN = Array.from({ length: 25 }, (_, i) => ({ x: 87 + i, y: 3 }));
const STELLEN = [{ x: 7, y: 0, t: 'halbieren' }, { x: 22, y: 0, t: 'frosch' }, { x: 40, y: 4, t: 'flieger' }, { x: 80.5, y: 3, t: 'aufrollen' }, { x: 125, y: 10, t: 'sicke' }];
const RAST = [[0, 0], [7, 0], [19, 0], [22, 0], [27.5, 2.8], [40, 4], [58.5, 1], [80.5, 3], [113.3, 3], [121, 10], [125, 10], [153, 15], [174, 17]];
const ZIEL = 180;
// Hilfe erst, wenn jemand länger an einer Stelle bleibt: von, bis, Text
const HILFE = [
  [9, 12, 'Der Spalt ist niedrig. Halbiere dich.'], [22, 26, 'Zu hoch für dich. Ein Frosch käme hinauf.'], [27, 31.1, 'Durch den Gang passt nur etwas Kleines, das springen kann.'], [33.4, 34.2, 'Hier muss ein kleiner Frosch hoch.'],
  [40, 44, 'Spring ab und falte in der Luft den Flieger.'], [58, 66, 'Der Flieger prallt an der Wand ab. Halbiert wird er spitz und bleibt stecken.'], [80, 87, 'Der Weg bricht weg. Du brauchst Tempo, also etwas Rundes.'],
  [112, 119.6, 'Steil nach oben: Flieger falten, dann aufrollen.'], [125, 132, 'Drüben ist es höher. Gib dem Flieger eine Sicke.'], [152, 158, 'Der Gang hat keinen Boden. Auch ein Kranich lässt sich halbieren.']
];

// ============================================================ Strecke 2: der Schnipsel
// Innen ist alles niedrig, damit Fliegen nicht jede Aufgabe löst. Blaue Dinge stehen in dinge, ihre Regeln in dinge.js
const D = 24, BLOECKE2 = [
  [-16, -9, -9, 9], [-9, 15, -9, 0], [17.4, 22, -9, 0], [22, 23.8, -9, -.45], [28, 34, 3, D, 'dach'],           // Brett: Lücke, Mulde mit Platte, Tor
  [23.8, 63, -9, 0], [38, 46, 3, D, 'dach'],                                                                   // Keil: Presse
  [54, 66.4, 1.85, D, 'dach'], [63, 64.9, -9, -1.6], [68, 73, 3, D, 'dach'],                                   // Rad: Block im Gang, Grube mit Platte
  [64.9, 110, -9, 0], [76, 90, 3.2, D, 'dach'], [95, 103, 3, D, 'dach'],                                       // Säule, Pfeil
  [110, 115, -9, -4], [107, 118, 2.5, D, 'dach'],                                                              // Nagel: Kolben
  [115, 133, -9, 0], [119, 127.4, 3, D, 'dach'], [127.4, 130.2, 5.2, D, 'dach'], [130.2, 148.4, 3, D, 'dach'],     // Winkel: Schacht über der Kugelbahn
  [135.2, 150, -9, 0], [150, 176, -9, 12, 'zahn'], [154, 176, 15, D, 'dach'], [176, 182, 0, D], [-16, 182, D, D + 2, 'brett']   // Zahnrad: hohe Zahnwand, Räder
];
const DINGE2 = [
  { typ: 'kugel', x: 10, y: 0 }, { typ: 'platte', x1: 22.2, x2: 23.6, y: -.45, id: 'a' }, { typ: 'tor', x1: 30, x2: 30.6, y: 0, h: 3, auf: ['a'] },
  { typ: 'tor', x1: 40, x2: 43.2, y: 0, h: 3, takt: true, hart: true },
  { typ: 'block', x: 56, y: 0, b: .8, h: 1.6 }, { typ: 'platte', x1: 63.1, x2: 64.8, y: -1.6, id: 'c' }, { typ: 'tor', x1: 70, x2: 70.6, y: 0, h: 3, auf: ['c'] },
  { typ: 'platte', x1: 77.2, x2: 78.8, y: 0, id: 'd' }, { typ: 'tor', x1: 79, x2: 86.4, y: 0, h: 3.2, auf: ['d'], offen: 2.4, rauf: 2.6, runter: 5, hart: true, schwer: true },
  { typ: 'ziel', x: 101.5, y: .65, r: .4, id: 'e' }, { typ: 'tor', x1: 97, x2: 97.3, y: 0, h: 3, auf: ['e'], gitter: true },
  { typ: 'kolben', x1: 110, x2: 115, y: 0, lo: .35, hi: 2.3, per: 1.7 },
  { typ: 'kugel', x: 121.5, y: 2, rollt: 8.5 }, { typ: 'gitter', x1: 127.4, x2: 130.2, y1: 3, y2: 3.14 }, { typ: 'ziel', x: 128.8, y: 4.3, r: .75, id: 'g' }, { typ: 'tor', x1: 140, x2: 140.6, y: 0, h: 3, auf: ['g'] },
  { typ: 'getriebe', x: 157.5, y: 12, id: 'h' }, { typ: 'tor', x1: 164, x2: 164.6, y: 12, h: 3, auf: ['h'], offen: 1.6, rauf: 1.1, runter: 4 }
];
const HILFE2 = [
  [8, 15.5, 'Die Kugel muss über die Lücke. Gib deinem Schnipsel eine Sicke, dann ist er ein Brett.'], [17.4, 30, 'Die Kugel gehört in die Mulde. Ihr Gewicht hält das Tor offen.'],
  [35, 43.5, 'Die Presse geht nur kurz auf. Ein halbierter Schnipsel ist ein Keil. Lege ihn direkt davor und mach dich klein.'], [50, 62, 'Der Block ist zu schwer. Rolle deinen Schnipsel auf, dann kommt ein Rad darunter.'],
  [74, 87, 'Nur solange du auf der Platte stehst, ist oben. Ein Rad mit Sicke wird eine Säule.'], [91, 98, 'Durch das Gitter passt nur Kleines. Falte den Schnipsel zum Pfeil und schieß auf das Ziel.'],
  [104, 115, 'Gib dem Pfeil eine Sicke. Als Nagel hält er den Kolben fest, wenn du ihn unten erwischst.'], [118, 140, 'Die Kugel soll in den Schacht hinauf. Ein Keil mit Sicke lenkt sie um. Lege ihn genau darunter.'],
  [143, 150, 'Die Wand hat Zähne. Ein Reifen mit Sicke hat auch welche.'], [150, 165, 'Du bist das fehlende Rad. Lege vorher einen Keil vor das Tor, damit es nicht wieder zufällt.']
];
// ============================================================ Spielplatz: alles ist frei, jede Station zeigt eine Faltung
const BLOECKE3 = [
  [-16, -9, -9, 9], [-9, 8, -9, 0], [20, 44, -9, 0], [29, 34, 3, D, 'dach'], [44, 60, -9, 7], [74, 86, -9, 7], [79, 82, 10, D, 'dach'], [86, 96, -4, 15], [100.6, 101.4, 2, 14.2],
  [108, 113, -4, 12], [113, 115.4, -4, 11.7], [115.4, 126, -4, 12], [119, 124, 15, D + 4, 'dach'], [126, 150, -4, 8.5], [150, 165, -4, 12], [167.4, 178, -4, 12], [178, 184, 6, 28]
];
const DINGE3 = [
  { typ: 'steg', x1: 9.4, x2: 11, y: 0, farbe: 'rot' }, { typ: 'steg', x1: 12.2, x2: 13.8, y: .5, farbe: 'weiss' }, { typ: 'steg', x1: 15, x2: 16.6, y: 1, farbe: 'rot' }, { typ: 'steg', x1: 17.7, x2: 19.9, y: .5, farbe: 'weiss' },
  ...[0, 1, 2, 3, 4].map(i => ({ typ: 'platte', x1: 24.75 + i * .8, x2: 25.25 + i * .8, y: 0, id: 'k' + i })), { typ: 'tor', x1: 31, x2: 31.6, y: 0, h: 3, auf: ['k0', 'k1', 'k2', 'k3', 'k4'], bleibt: true },
  { typ: 'wind', x1: 41.4, x2: 44, y1: 0, y2: 9.5, vy: 3.4 }, { typ: 'ring', x: 64, y: 11.6 }, { typ: 'ring', x: 69.6, y: 11.6 },
  { typ: 'kugel', x: 101, y: 14.2 }, { typ: 'platte', x1: 113.4, x2: 115, y: 11.7, id: 'f' }, { typ: 'tor', x1: 121, x2: 121.6, y: 12, h: 3, auf: ['f'] },
  { typ: 'wasser', x1: 126, x2: 150, y: 11.7, unten: 8.5 }, { typ: 'wind', x1: 126, x2: 150, y1: 11, y2: 16, vx: 1, per: 9 },
  { typ: 'block', x: 156, y: 12, b: .8, h: 1.6 }, { typ: 'kugel', x: 161, y: 12 }, { typ: 'ziel', x: 177.4, y: 12.7, r: .4, id: 'z' }
];
const HILFE3 = [
  [3, 9, 'Umdrehen: Rot trägt nur Rot, Weiß nur Weiß. Dreh dich im Sprung um.'], [21, 30, 'Scherenschnitt: Als Papierkette drückst du alle fünf Platten auf einmal.'], [37, 44, 'Verdrehen: Der Aufwind trägt den Drehflügel nach oben.'],
  [52, 60, 'Frosch + Himmel & Hölle: Spring ab und drück in der Luft noch einmal. Die Zunge packt den Ring.'], [76, 86, 'Flieger + Halbieren + Ziehharmonika: Der Querschläger prallt sich im Schacht nach oben.'], [88, 96, 'Flieger + Himmel & Hölle: Schnapp dir im Flug die Kugel. Drüben gehört sie in die Mulde.'],
  [122, 127, 'Boot + Flieger: Das Segelboot fährt mit dem Wind. Der Wind dreht sich immer wieder.'], [150, 158, 'Hier ist Platz zum Ausprobieren: Block, Kugel, Lücke und Ziel für deinen Schnipsel.']
];
const FUENF = ['halbieren', 'frosch', 'flieger', 'aufrollen', 'sicke'];
// start: so viele Techniken aus folge kann man am Anfang schon
export const STRECKEN = [
  { name: 'Die ersten Falten', BLOECKE, FLIESEN, STELLEN, RAST, HILFE, DINGE: [], ziel: { x: ZIEL, y: 17, art: 'schnipsel' }, folge: FUENF, start: 0, steigt: 1 },
  { name: 'Der Schnipsel', BLOECKE: BLOECKE2, FLIESEN: [], STELLEN: [{ x: 4, y: 0, t: 'zerreissen' }], RAST: [[0, 0], [7, 0], [35, 0], [50, 0], [74, 0], [92, 0], [105, 0], [118.4, 0], [143, 0], [152, 12]], HILFE: HILFE2, DINGE: DINGE2, ziel: { x: 171, y: 12, art: 'zickzack' }, folge: [...FUENF, 'zerreissen'], start: 5, steigt: 0 },
  { name: 'Spielplatz', BLOECKE: BLOECKE3, FLIESEN: [], STELLEN: [], RAST: [[0, 0], [4, 0], [22, 0], [38, 0], [53, 7], [76.5, 7], [89, 15], [109.5, 12], [124.4, 12], [152, 12]], HILFE: HILFE3, DINGE: DINGE3, ziel: null, folge: [...FUENF, 'himmel', 'zieh', 'boot', 'umdrehen', 'verdrehen', 'schere', 'zerreissen'], start: 12, steigt: .7, sofort: true }
];
