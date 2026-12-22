// Die Landschaft: Höhen, Gruben, Wände und alle festen Orte. Rechnet nur, zeichnet nicht.
// Maßstab: 5 Einheiten sind 1 Meter. Mulm ist 34 cm groß, die Welt ist also ein Hinterhof voller Schrott.
const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), misch = (a, b, u) => a + (b - a) * u;
const sanft = (a, b, v) => { const u = klemm((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const winkelNah = (a) => ((a + Math.PI * 3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
const METER = 5, SCHALL = 343;

const PLATEAUS = [ // eben gemachte Flächen: Mitte, Radius, weicher Rand, Höhe
  { x: 0, z: 86, r: 19, rand: 8, h: 1 }, { x: 0, z: 60, r: 7, rand: 8, h: 1 }, { x: 0, z: 0, r: 19, rand: 16, h: 5 },
  { x: 50, z: 0, r: 10, rand: 10, h: 3 }, { x: 0, z: -72, r: 34, rand: 10, h: 3 }, { x: -60, z: 0, r: 9, rand: 9, h: 3 }, { x: -88, z: 0, r: 19, rand: 8, h: 3 },
  { x: 60, z: -62, r: 22, rand: 12, h: 2 }, { x: 62, z: 62, r: 22, rand: 12, h: 2 }, { x: -58, z: 58, r: 22, rand: 12, h: 2 },
];
const WAELLE = [ // Ringwälle mit einer Lücke: Mitte, Radius, Breite, Höhe, Winkel und halbe Weite der Lücke
  { x: 0, z: 86, r: 22, b: 5, h: 13, w: -Math.PI / 2, weit: .25 }, { x: -88, z: 0, r: 18, b: 4.5, h: 12, w: 0, weit: .24 },
];
const RIPPEN = [ // gerade Wälle: der Windkanal
  { x1: -13, z1: -46, x2: -13, z2: -108, b: 5, h: 13 }, { x1: 13, z1: -46, x2: 13, z2: -108, b: 5, h: 13 }, { x1: -13, z1: -110, x2: 13, z2: -110, b: 5, h: 15 },
];
const GRUBEN = [ // Abgründe mit Insel: Mitte, Außenradius, Inselradius, Höhe der Insel
  { x: 88, z: 0, r: 29, insel: 11, h: 5 }, { x: -76, z: -76, r: 34, insel: 9, h: 3.4 },
];
function rohHoehe(x, z) {
  let h = 2 + 1.7 * Math.sin(x * .055 + 1) * Math.cos(z * .048) + .9 * Math.sin(x * .12 + z * .085) + .5 * Math.cos(z * .17 - x * .06);
  for (const p of PLATEAUS) h = misch(h, p.h, 1 - sanft(p.r, p.r + p.rand, Math.hypot(x - p.x, z - p.z)));
  for (const w of WAELLE) { const d = Math.hypot(x - w.x, z - w.z), a = Math.abs(winkelNah(Math.atan2(z - w.z, x - w.x) - w.w)), auf = sanft(w.weit, w.weit + .1, a); h += w.h * auf * (1 - sanft(w.b * .35, w.b, Math.abs(d - w.r))); }
  let rippe = 0; for (const r of RIPPEN) { const lx = r.x2 - r.x1, lz = r.z2 - r.z1, u = klemm(((x - r.x1) * lx + (z - r.z1) * lz) / (lx * lx + lz * lz), 0, 1); rippe = Math.max(rippe, r.h * (1 - sanft(r.b * .4, r.b, Math.hypot(x - r.x1 - u * lx, z - r.z1 - u * lz)))); } h += rippe;
  for (const g of GRUBEN) { const d = Math.hypot(x - g.x, z - g.z); if (d < g.r + 7) h = misch(h, 3, 1 - sanft(g.r + 1, g.r + 7, d)); if (d < g.r) h = misch(3, -17, sanft(g.r, g.r - 2.5, d)); if (d < g.insel + 2.5) h = misch(-17, g.h, 1 - sanft(g.insel, g.insel + 2.5, d)); }
  return h + 26 * sanft(122, 142, Math.hypot(x, z));
}
// Höhen einmal auf ein Gitter legen: Bild und Physik benutzen genau dieselben Dreiecke
const GITTER = 1.5, GN = 200, GR = GITTER * GN / 2, GH = new Float32Array((GN + 1) * (GN + 1));
for (let j = 0; j <= GN; j++) for (let i = 0; i <= GN; i++) GH[j * (GN + 1) + i] = rohHoehe(i * GITTER - GR, j * GITTER - GR);
function gelaende(x, z) {
  const u = klemm((x + GR) / GITTER, 0, GN - .001), v = klemm((z + GR) / GITTER, 0, GN - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, n = j * (GN + 1) + i;
  const p = GH[n], q = GH[n + 1], r = GH[n + GN + 1], s = GH[n + GN + 2];
  return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b);
}

// ---------- feste Dinge zum Draufspringen und Anstoßen ----------
// rund: { x, z, r, y0, y1 } · eckig: { x, z, hx, hz, y0, y1 } · feder: wirft Mulm hoch
let saat = 7; const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
const KLOETZE = [];
function klotz(x, z, hx, hz, hoch, art = 'kiste', auf = 0) { const y = gelaende(x, z) + auf; KLOETZE.push({ x, z, hx, hz, y0: y - (auf ? 0 : 3), y1: y + hoch, art }); }
function trommel(x, z, r, hoch, art = 'spule', auf = 0) { const y = gelaende(x, z) + auf, k = { x, z, r, y0: y - (auf ? 0 : 3), y1: y + hoch, art }; KLOETZE.push(k); return k; }
// Werkstatt
klotz(-11, 92, 4, 3, 5, 'huette'); trommel(9, 93, 2, 1.4); trommel(12, 90, 1.6, 2.6); klotz(8, 81, 1.2, 1.2, 1.4); klotz(-9, 79, 1.4, 1.4, 1.6);
// Mast
trommel(0, 0, 3.2, 30, 'mast');
for (let i = 0; i < 4; i++) trommel(Math.cos(i * Math.PI / 2 + .785) * 8.5, Math.sin(i * Math.PI / 2 + .785) * 8.5, 1.1, 2.2, 'sockel');
// Lautsprecherfriedhof (Südosten): Membranen werfen hoch, oben liegen Funken
for (const [x, z, r, h, auf, f] of [[56, 56, 3, 1.2, 0, 1], [64, 50, 2.6, 5.2, 0, 0], [71, 56, 2.6, 6.5, 0, 1], [74, 66, 2.6, 13, 0, 0], [64, 72, 2.8, 3, 0, 1], [55, 68, 2.6, 9.5, 0, 0], [63, 61, 2.4, 17, 0, 0], [48, 62, 2.4, 1.4, 0, 0]]) trommel(x, z, r, h, f ? 'membran' : 'box', auf).feder = !!f;
// Schüsselfeld (Nordosten)
for (const [x, z, h] of [[52, -56, 3], [66, -52, 5], [72, -68, 7.5], [56, -72, 5], [63, -62, 9.5]]) trommel(x, z, 2.6, h, 'schuessel');
klotz(48, -64, 1.4, 1.4, 1.5); klotz(60, -55, 1.5, 1.5, 2); klotz(68, -60, 1.6, 1.6, 6); klotz(60, -67, 1.4, 1.4, 4.2);
// Antennenwald (Südwesten)
for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 5 + Math.sqrt(i) * 4; trommel(-58 + Math.cos(a) * r, 58 + Math.sin(a) * r, .55, 7 + zufall() * 6, 'antenne'); }
klotz(-58, 58, 2.4, 2.4, 2.2); klotz(-54.5, 58.5, 1.4, 1.4, 1);
// Stege: von hier geht es über den Sand und aufs Floß
for (const [x, z, h, y] of [[58.4, 0, 2.3, 3.05], [76.4, 0, 2.1, 5.05], [-51.4, -51.4, 2.7, 3.05]]) KLOETZE.push({ x, z, hx: h, hz: h, y0: y - .7, y1: y, art: 'steg' });
// Deckung im Windkanal und Schrott überall
for (const [x, z] of [[-4, -58], [4.5, -68], [-4, -79]]) klotz(x, z, 1.5, .9, 2.6, 'panzer');
for (let i = 0; i < 95; i++) { const a = zufall() * 6.283, r = 28 + zufall() * 88, x = Math.cos(a) * r, z = Math.sin(a) * r, g = gelaende(x, z);
  if (g < .3 || g > 6.5 || Math.abs(gelaende(x + 1.5, z) - g) > 1 || Math.abs(gelaende(x, z + 1.5) - g) > 1 || Math.hypot(x, z - 60) < 14 || Math.hypot(x, z - 86) < 27 || (Math.abs(x) < 15 && z < -30) || Math.abs(z) < 6 || Math.hypot(x + 88, z) < 28 || KLOETZE.some((k) => Math.hypot(k.x - x, k.z - z) < 6)) continue;
  if (zufall() < .5) klotz(x, z, .8 + zufall() * 1.3, .8 + zufall() * 1.3, .9 + zufall() * 1.8); else trommel(x, z, .9 + zufall() * 1.1, .9 + zufall() * 2.2, zufall() < .6 ? 'spule' : 'roehre'); }

const auf = (x, z, h = 0) => ({ x, y: gelaende(x, z) + h, z });
const oben = (x, z) => { let y = gelaende(x, z); for (const k of KLOETZE) if (k.r ? Math.hypot(x - k.x, z - k.z) < k.r : Math.abs(x - k.x) < k.hx && Math.abs(z - k.z) < k.hz) y = Math.max(y, k.y1); return y; };
const FUNKEN = [[14, 94], [0, 112], [74, 66], [63, 61], [55, 68], [72, -68], [63, -62], [-58, 58], [-40, 70], [40, -30], [-34, 30], [99, 5], [0, -104], [-94, 10], [-30, -100]].map(([x, z]) => ({ x, y: oben(x, z) + 1.3, z }));
const BAKEN = [[4, 84, 'Werkstatt'], [9, 17, 'Mast'], [48, 6, 'Sandschlucht'], [6, -43, 'Windkanal'], [-57, 7, 'Harmonietor'], [-47, -46, 'Tonfloß'], [60, 44, 'Lautsprecherfriedhof'], [45, -48, 'Schüsselfeld'], [-42, 46, 'Antennenwald']].map(([x, z, name]) => ({ ...auf(x, z), name }));
const ROEHREN = [ // die vier Verstärkerröhren und wohin der Kompass zeigt, solange man den Ort nicht kennt
  { ...auf(92, 0, 1.4), name: 'Sandschlucht', tor: [50, 0] }, { ...auf(0, -102, 1.4), name: 'Windkanal', tor: [0, -44] },
  { ...auf(-94, 0, 1.4), name: 'Harmonietor', tor: [-62, 0] }, { ...auf(-76, -76, 1.4), name: 'Tonfloß', tor: [-49, -49] },
];
const LAGER = [ // Gegnergruppen: Ort und Besetzung (k = Krabbler, b = Brummer, g = Großer)
  [0, 46, 'kkk'], [24, 26, 'kkkb'], [-26, 24, 'kkkb'], [34, -6, 'kkb'], [90, 3, 'kkkg', 14], [0, -34, 'kkkk'], [0, -99, 'kkbg'], [-40, 2, 'kkbb'], [-88, 0, 'kkkkbg'], [-40, -38, 'kkkb'], [-77, -73, 'kkk', 12],
  [62, 62, 'kkkbb'], [60, -62, 'kkkkbg'], [-56, 62, 'kkkkkkbg'], [32, 48, 'kkkk'], [-30, -76, 'kkbb'], [34, -44, 'kkkb'],
].map(([x, z, wer, weck = 27]) => ({ x, z, wer, weck })); // weck: so nah muss Mulm kommen
