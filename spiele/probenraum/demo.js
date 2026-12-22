/* Probenraum: zwei Lieder zum Ausprobieren, ohne Internet und Mitschnitt. „When the Saints“ ist gemeinfrei (traditionell). */
'use strict';
const Demo = (() => {
const zeiten = (takte, bpm) => Array.from({ length: takte * 4 + 1 }, (_, i) => Math.round(i * 60000 / bpm) / 1000);
function uebung() {   // eigene kleine Nummer in G: I–V–vi–IV, im zweiten Teil IV–I–V–vi
  const A = (r, m = 0) => ({ r, m }), G = A(7), D = A(2), Em = A(4, 1), C = A(0), a = [G, D, Em, C, G, D, C, C], b = [C, G, D, Em, C, G, D, D], folge = [...a, ...a, ...b, ...a, ...b, ...b, G, G];
  const takte = folge.map((c) => ({ c: [c], p: [0], a: [[]] })), mA = [[0, 4, 71], [4, 2, 74], [6, 2, 71], [8, 6, 69], [16, 4, 69], [20, 4, 71], [24, 8, 67]], mB = [[0, 2, 72], [2, 2, 72], [4, 4, 71], [8, 8, 67], [16, 2, 69], [18, 2, 71], [20, 4, 74], [24, 8, 71]], mel = [];
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) for (const [p, d, m] of [2, 4, 5].includes(k) ? mB : mA) mel.push({ p: k * 128 + j * 32 + p, d, m, v: 0.8 });
  const laut = folge.map((_, i) => { const k = i >> 3; return [[0.55, 0.6, 0.95, 0.65, 0.95, 1, 0.5][k], i < 48 ? 0.8 : 0]; });
  return { titel: 'Übungsnummer in G', bpm: 96, art: 4, tonart: { r: 7, moll: false }, takte, zeiten: zeiten(takte.length, 96), mel, laut, demo: true };
}
function saints() {
  const C = { r: 0, m: 0 }, C7 = { r: 0, m: 0, q: '7' }, G7 = { r: 7, m: 0, q: '7' }, F = { r: 5, m: 0 }, Fm = { r: 5, m: 1 }, runde = [C, C, C, C, C, C, G7, G7, C, C7, F, Fm, C, G7, C, C], folge = [C, C, G7, C, ...runde, ...runde, ...runde, C];
  // Töne: [Takt, Schlag, Länge in Schlägen, Ton]; der Auftakt liegt im Takt davor
  const N = [[-1, 1, 1, 60], [-1, 2, 1, 64], [-1, 3, 1, 65], [0, 0, 4, 67], [1, 1, 1, 60], [1, 2, 1, 64], [1, 3, 1, 65], [2, 0, 4, 67], [3, 1, 1, 60], [3, 2, 1, 64], [3, 3, 1, 65], [4, 0, 2, 67], [4, 2, 2, 64], [5, 0, 2, 60], [5, 2, 2, 64], [6, 0, 4, 62], [7, 1, 1, 64], [7, 2, 1, 64], [7, 3, 1, 62], [8, 0, 3, 60], [8, 3, 1, 60], [9, 0, 2, 64], [9, 2, 1, 67], [9, 3, 1, 67], [10, 0, 1, 67], [10, 1, 3, 65], [11, 2, 1, 64], [11, 3, 1, 65], [12, 0, 2, 67], [12, 2, 2, 64], [13, 0, 2, 60], [13, 2, 2, 62], [14, 0, 5, 60]];
  const T = [['Oh when the saints go marching in,', [[-1, 1], [-1, 2], [-1, 3], [0, 0], [1, 1], [1, 2], [1, 3]]], ['oh when the saints go marching in,', null], ['oh Lord I want to be in that number,', [[7, 1], [7, 2], [7, 3], [8, 0], [8, 3], [9, 0], [9, 2], [9, 3], [10, 0]]], ['when the saints go marching in.', [[11, 2], [11, 3], [12, 0], [12, 2], [13, 0], [13, 2]]]];
  // Echte Silbenverteilung der ersten Hälfte: „Oh when the saints“ – „go marching in“ – „oh when the saints go marching in“
  T[0] = ['Oh when the saints', [[-1, 1], [-1, 2], [-1, 3], [0, 0]]]; T[1] = ['go marching in,', [[1, 1], [1, 2], [2, 0]]]; T.splice(2, 0, ['oh when the saints go marching in,', [[3, 1], [3, 2], [3, 3], [4, 0], [4, 2], [5, 0], [6, 0]]]);
  const mel = [], text = []; for (let k = 0; k < 3; k++) { const ab = 4 + k * 16; for (const [t, s, d, m] of N) mel.push({ p: (ab + t) * 16 + s * 4, d: d * 4, m, v: 0.85 }); for (const [x, w] of T) { const ww = w.map(([t, s]) => (ab + t) * 16 + s * 4); text.push({ p: ww[0], x, w: ww }); } }
  const takte = folge.map((c) => ({ c: [c], p: [0], a: [[]] })), laut = folge.map((_, i) => [i < 4 ? 0.5 : i < 20 ? 0.65 : i < 36 ? 0.85 : i < 52 ? 1 : 0.5, i >= 3 && i < 51 ? 0.8 : 0]);
  return { titel: 'When the Saints (traditionell)', bpm: 168, art: 4, tonart: { r: 0, moll: false }, takte, zeiten: zeiten(takte.length, 168), mel, text, laut, demo: true };
}
return { liste: [uebung, saints] };
})();
if (typeof module !== 'undefined') module.exports = Demo;
