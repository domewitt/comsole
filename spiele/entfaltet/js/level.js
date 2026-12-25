import { NEUE } from './stationen.js';
// Die erste Strecke durch die Papierwelt, alle weiteren stehen in stationen.js. Reine Zahlen, kein Zeichnen.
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

const FUENF = ['halbieren', 'frosch', 'flieger', 'aufrollen', 'sicke'];
// start: so viele Techniken aus folge kann man am Anfang schon
export const STRECKEN = [
  { name: 'Die ersten Falten', BLOECKE, FLIESEN, STELLEN, RAST, HILFE, DINGE: [], ziel: { x: ZIEL, y: 17, art: 'schnipsel' }, folge: FUENF, start: 0, steigt: 1 },
  ...NEUE
];
