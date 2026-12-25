import { NEUE } from './stationen.js';
// Die ersten beiden Strecken durch die Papierwelt. Reine Zahlen, kein Zeichnen.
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
  [115, 133, -9, 0], [119, 127.4, 3, D, 'dach'], [127.4, 130.2, 5.2, D, 'dach'], [130.2, 148.4, 3, D, 'dach'],     // Keil als Umlenker: Schacht über der Kugelbahn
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
  [104, 115, 'Gib dem Pfeil eine Sicke. Als Nagel hält er den Kolben fest, wenn du ihn unten erwischst.'], [118, 140, 'Die Kugel soll in den Schacht hinauf. Ein Keil lenkt sie um. Lege ihn genau darunter.'],
  [143, 150, 'Die Wand hat Zähne. Ein Reifen mit Sicke hat auch welche.'], [150, 165, 'Du bist das fehlende Rad. Lege vorher einen Keil vor das Tor, damit es nicht wieder zufällt.']
];
const FUENF = ['halbieren', 'frosch', 'flieger', 'aufrollen', 'sicke'];
// start: so viele Techniken aus folge kann man am Anfang schon
export const STRECKEN = [
  { name: 'Die ersten Falten', BLOECKE, FLIESEN, STELLEN, RAST, HILFE, DINGE: [], ziel: { x: ZIEL, y: 17, art: 'schnipsel' }, folge: FUENF, start: 0, steigt: 1 },
  { name: 'Der Schnipsel', BLOECKE: BLOECKE2, FLIESEN: [], STELLEN: [{ x: 4, y: 0, t: 'zerreissen' }], RAST: [[0, 0], [7, 0], [35, 0], [50, 0], [74, 0], [92, 0], [105, 0], [118.4, 0], [143, 0], [152, 12]], HILFE: HILFE2, DINGE: DINGE2, ziel: { x: 171, y: 12, art: 'zickzack' }, folge: [...FUENF, 'zerreissen'], start: 5, steigt: 0 },
  ...NEUE
];
