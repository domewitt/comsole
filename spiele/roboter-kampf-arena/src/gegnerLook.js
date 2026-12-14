// Aussehen der Gegner: Jeder Gegner bekommt einen Charakter (Hai, Hot Rod, Ritter, Käfer, Kristall …). Der Charakter bestimmt
// Grundformen, Lack je Bauteil mit Farbverläufen, Chrom und CFK (verlauf.js), den Formstil (eckig/organisch) sowie
// die Bauform von Keil und Reifen (seit 2026-12-11 mit kleinem Nebeneffekt, siehe KEIL_WIRKUNG/RAD_WIRKUNG in module.js); die Waffenform wählt leiter.js.
// Derselbe Zufall ergibt immer dasselbe Aussehen.
import { KEIL_FORMEN, RAD_FORMEN } from './module.js';
import { verlaufText } from './verlauf.js';

const STAHL = '#8d9096', SCHWARZ = '#16181b', WEISS = '#f5f5f0', GOLD = '#e0b23a', KUPFER = '#b87333', ROST = '#8a4b2a', GLAS = '#1d3557';
const CHROM = '#d5d9de~chrom', ECHTGOLD = '#e0b23a~gold', KUPFERCHROM = '#b87333~chrom', CFK = '#1b1d21~cfk';
const NEON = ['#39ff14', '#ff2a6d', '#4cc9f0', '#ffd60a', '#b14aed'];
const BUNT = ['#e63946', '#2a9d8f', '#e9c46a', '#264653', '#8338ec', '#fb5607', '#3a86ff', '#6a994e', '#ff006e', '#ffbe0b'];
// Verlauf: x = links→rechts, y = oben→unten, r = innen→außen
const V = (von, bis, art = 'y') => verlaufText(von, bis, art);

// Bausteine. p = Wahrscheinlichkeit, mit der das Teil dabei ist (Standard 0,75), damit kein Hai wie der andere aussieht.
// Grundform: ort oben/vorne/hinten/seite, Maße b × h × t in mm (h zeigt von der Fläche weg), Lage u/v/n in mm, Drehung rx/ry/rz,
// Oberfläche glanz/matt/metall – die Farbe darf ein Verlauf oder Chrom/CFK sein
const form = (art, ort, w = {}) => ({ typ: `form-${art}`, ort, finish: 'glanz', u: 0, v: 0, n: 0, rx: 0, ry: 0, rz: 0, ...(ort === 'seite' ? { seite: 'beide' } : {}), ...w });

// Die Charaktere. c: { farbe, akzent, wahl(liste), zahl(a, b) }. Felder: deko, teile (Lack je Gruppe, siehe TEIL_LACK),
// akzent/farbe (ersetzen die Klassenfarben), stil (Chance auf organisch), keil/rad (mögliche Bauformen)
const CHARAKTERE = {
  hai: (c) => ({
    stil: 0.6, keil: [0, 3], rad: [2, 3],
    teile: { waende: V('#5b6b7a', '#e9ecef'), deckel: '#5b6b7a', radschutz: V('#5b6b7a', '#e9ecef'), grund: WEISS },
    deko: [
      form('keil', 'hinten', { b: 60, h: 14, t: 30, rx: 90, farbe: '#5b6b7a', p: 0.5 }), // Schwanzflosse
    ],
  }),
  hotrod: (c) => ({
    akzent: c.wahl(['#ff5a1f', '#ffbe0b', '#e63946']), keil: [3, 0], rad: [2, 4],
    teile: { deckel: c.wahl([V('#e63946', '#ffbe0b', 'x'), SCHWARZ, V(SCHWARZ, '#e63946', 'x')]), felgen: CHROM, front: CHROM, buegel: CHROM, waffe: CHROM },
    deko: [
      form('halbzylinder', 'oben', { b: 40, h: 14, t: 90, v: -10, farbe: CHROM, finish: 'metall', p: 0.5 }), // Motorhaube
    ],
  }),
  teufel: (c) => ({
    akzent: '#c8322b', stil: 0.5, keil: [2, 3], rad: [1],
    teile: { deckel: '#7a0c12', waende: V('#c8322b', SCHWARZ), stirn: '#5a0f14', radschutz: SCHWARZ, felgen: '#c8322b', waffe: V('#c8322b', SCHWARZ, 'r') },
    deko: [
      form('kegel', 'oben', { b: 16, h: 40, t: 16, u: -32, v: -30, rz: 30, farbe: '#c8322b', p: 0.8 }),
      form('kegel', 'oben', { b: 16, h: 40, t: 16, u: 32, v: -30, rz: -30, farbe: '#c8322b', p: 0.8 }),
    ],
  }),
  keiler: (c) => ({
    stil: 0.8, keil: [3, 2], rad: [1, 0], akzent: '#6b4226',
    teile: { deckel: '#4a3426', radschutz: '#4a3426', waende: V('#6b4226', '#2b1d14') },
    deko: [
      form('halbkugel', 'oben', { b: 60, h: 18, t: 80, v: 15, farbe: '#4a3426', finish: 'matt', p: 0.6 }),
    ],
  }),
  punk: (c) => {
    const neon = c.wahl(NEON);
    return {
      akzent: neon, keil: [3, 0], rad: [1, 3],
      teile: { waende: SCHWARZ, deckel: CFK, felgen: neon, front: STAHL, waffe: V(neon, SCHWARZ, 'x') },
      deko: [
      ],
    };
  },
  gentleman: (c) => ({
    akzent: GOLD, keil: [0, 4], rad: [4],
    teile: { deckel: c.wahl(['#3b1f2b', '#264653', SCHWARZ]), waende: c.wahl([V('#264653', SCHWARZ), '#3b1f2b']), stirn: '#3b1f2b', radschutz: SCHWARZ, felgen: ECHTGOLD, reifen: SCHWARZ, front: ECHTGOLD },
    deko: [
    ],
  }),
  rakete: (c) => {
    const glut = c.wahl(['#4cc9f0', '#ff8a1f', '#b14aed']);
    return {
      stil: 0.7, akzent: glut, keil: [0, 2], rad: [2, 3],
      teile: { deckel: WEISS, waende: V(WEISS, glut), radschutz: WEISS, felgen: glut, front: CHROM },
      deko: [
        form('halbkugel', 'oben', { b: 50, h: 22, t: 70, v: -25, farbe: V(GLAS, '#4cc9f0', 'r'), p: 0.7 }), // Kanzel
      ],
    };
  },
  bergung: (c) => ({
    akzent: '#ff8a1f', keil: [1, 2], rad: [1, 0],
    teile: { deckel: '#ffbe0b', radschutz: SCHWARZ, front: '#ff8a1f', buegel: SCHWARZ },
    deko: [
      form('quader', 'oben', { b: 50, h: 12, t: 30, v: 30, u: -20, farbe: STAHL, finish: 'metall', p: 0.5 }), // Werkzeugkiste
    ],
  }),
  trucker: (c) => ({
    keil: [2, 4], rad: [0, 1],
    teile: { front: CHROM, felgen: CHROM, buegel: CHROM, grund: SCHWARZ },
    deko: [
    ],
  }),
  funk: (c) => ({
    stil: 0.4, keil: [0, 1], rad: [3, 2],
    teile: { deckel: c.wahl(['#2b2d31', CFK, '#d5d9de']), felgen: '#4cc9f0' },
    deko: [
      form('halbkugel', 'oben', { b: 40, h: 20, t: 40, u: -15, v: -30, farbe: WEISS, finish: 'matt', p: 0.6 }), // Radom
      form('zylinder', 'oben', { b: 6, h: 40, t: 6, u: 30, v: 35, farbe: CHROM, finish: 'metall', p: 0.5 }), // Mast
    ],
  }),
  dragster: (c) => {
    const [lack, bis] = [c.wahl(BUNT), c.wahl(BUNT)];
    return {
      akzent: lack, keil: [0], rad: [2],
      teile: { felgen: CHROM, deckel: V(lack, bis, 'x'), waende: V(lack, bis, 'x'), front: CFK },
      deko: [
        form('prisma', 'oben', { b: 12, h: 10, t: 120, farbe: WEISS, p: 0.6 }), // Grat wie ein Rennstreifen
      ],
    };
  },
  bunker: (c) => ({
    keil: [4, 3], rad: [1, 5], akzent: '#556b2f',
    teile: { deckel: '#4b5320', waende: c.wahl(['#4b5320', '#6b705c']), radschutz: '#3a3f2a', felgen: STAHL, front: STAHL },
    deko: [
      form('halbkugel', 'oben', { b: 70, h: 26, t: 70, v: 10, farbe: c.wahl(['#4b5320', GLAS]), finish: 'matt', p: 1 }), // Turm
      form('ring', 'oben', { b: 80, h: 8, t: 80, v: 10, farbe: STAHL, finish: 'metall', p: 0.8 }),
      form('quader', 'seite', { b: 140, h: 5, t: 18, v: -6, farbe: '#3a3f2a', finish: 'matt', p: 0.7 }), // Panzerschürze
      form('zylinder', 'oben', { b: 8, h: 10, t: 8, v: -30, rx: -80, farbe: STAHL, finish: 'metall', p: 0.4 }),
    ],
  }),
  igel: (c) => {
    const dorn = c.wahl([CHROM, STAHL, '#2b1d14']), fin = dorn === '#2b1d14' ? 'matt' : 'metall';
    const kegel = (ort, u, w = {}) => form('kegel', ort, { b: 12, h: c.zahl(18, 28), t: 12, u, farbe: dorn, finish: fin, p: 0.9, ...w });
    return {
      stil: 0.9, keil: [2, 3], rad: [1],
      teile: { deckel: '#4a3426', waende: V('#6b4226', '#2b1d14') },
      deko: [
        kegel('seite', -50), kegel('seite', 0), kegel('seite', 50),
        kegel('hinten', -30, { p: 0.6 }), kegel('hinten', 30, { p: 0.6 }),
      ],
    };
  },
  ritter: (c) => {
    const wappen = c.wahl(['#3a86ff', '#e63946', '#2a9d8f', '#8338ec']);
    return {
      akzent: GOLD, keil: [4], rad: [4, 5],
      teile: { waende: '#b9bec6~chrom', deckel: '#9aa0a8', stirn: '#b9bec6~chrom', felgen: ECHTGOLD, front: V(wappen, GOLD, 'x'), waffe: CHROM },
      deko: [
        form('prisma', 'oben', { b: 14, h: 22, t: 110, farbe: wappen, p: 1 }), // Helmkamm
        form('kugel', 'vorne', { b: 14, h: 14, t: 14, u: -35, v: 8, farbe: ECHTGOLD, finish: 'metall', p: 0.5 }),
        form('kugel', 'vorne', { b: 14, h: 14, t: 14, u: 35, v: 8, farbe: ECHTGOLD, finish: 'metall', p: 0.5 }),
      ],
    };
  },
  zirkus: (c) => {
    const [a, b] = [c.wahl(BUNT), c.wahl(BUNT)];
    return {
      akzent: b, stil: 0.5, keil: [1, 2], rad: [4, 3],
      teile: { deckel: V(b, a, 'r'), waende: V(a, b, 'x'), radschutz: a, felgen: c.wahl(BUNT), reifen: c.wahl([SCHWARZ, WEISS]) },
      deko: [
        form('kugel', 'hinten', { b: 26, h: 26, t: 26, farbe: '#e63946', p: 0.5 }), // Clownsnase am Heck
      ],
    };
  },
  kaefer: (c) => {
    const panzer = c.wahl(['#e63946', '#2a9d8f', '#3a5a40', '#ffbe0b', '#7b2cbf']);
    return {
      stil: 1, akzent: SCHWARZ, keil: [1, 0], rad: [3],
      teile: { deckel: panzer, radschutz: panzer, felgen: SCHWARZ, front: SCHWARZ, waende: SCHWARZ },
      deko: [
        form('halbkugel', 'oben', { b: 100, h: 30, t: 120, v: 10, farbe: c.wahl([panzer, V(panzer, SCHWARZ, 'r'), `${panzer}~chrom`]), p: 1 }), // Deckflügel
        form('prisma', 'oben', { b: 4, h: 32, t: 120, v: 10, farbe: SCHWARZ, p: 0.8 }), // Naht der Deckflügel
        form('kegel', 'oben', { b: 5, h: 45, t: 5, u: -15, v: -55, rx: -40, rz: 15, farbe: SCHWARZ, p: 0.9 }), // Fühler
        form('kegel', 'oben', { b: 5, h: 45, t: 5, u: 15, v: -55, rx: -40, rz: -15, farbe: SCHWARZ, p: 0.9 }),
      ],
    };
  },
  steampunk: (c) => ({
    akzent: KUPFER, stil: 0.3, keil: [3, 4], rad: [4, 5],
    teile: { deckel: '#3b2f2f', waende: c.wahl(['#3b2f2f', V(ROST, '#3b2f2f')]), felgen: KUPFERCHROM, front: KUPFERCHROM, traeger: KUPFER, waffe: KUPFERCHROM },
    deko: [
      form('zylinder', 'oben', { b: 26, h: 38, t: 26, u: 25, v: 25, farbe: KUPFERCHROM, finish: 'metall', p: 1 }), // Kessel
      form('zylinder', 'oben', { b: 10, h: 55, t: 10, u: -25, v: 30, farbe: SCHWARZ, finish: 'matt', p: 0.9 }), // Schlot
      form('ring', 'oben', { b: 30, h: 5, t: 30, u: 25, v: 25, n: 10, farbe: ECHTGOLD, finish: 'metall', p: 0.6 }),
    ],
  }),
  schrott: (c) => ({
    stil: 0.2, keil: [3, 1, 2], rad: [0, 3], akzent: ROST,
    // Flickwerk: jedes Blech in einer anderen Schrottfarbe
    teile: { deckel: c.wahl([ROST, '#6b705c', '#5c5f66']), waende: c.wahl([V('#6b705c', ROST), ROST, '#7d6b55']), stirn: c.wahl([STAHL, ROST]), radschutz: c.wahl(['#5c5f66', ROST]), front: STAHL },
    deko: [
      form('quader', 'oben', { b: 40, h: 4, t: 35, u: c.zahl(-25, 25), v: c.zahl(-30, 30), ry: c.zahl(-25, 25), farbe: c.wahl([ROST, STAHL]), finish: 'matt', p: 0.9 }), // Flicken
      form('quader', 'seite', { b: 45, h: 3, t: 22, u: c.zahl(-40, 40), rz: c.zahl(-15, 15), farbe: c.wahl([ROST, '#6b705c']), finish: 'matt', p: 0.8 }),
    ],
  }),
  renner: (c) => {
    const neon = c.wahl(NEON);
    return {
      akzent: neon, keil: [0, 1], rad: [2],
      teile: { deckel: CFK, waende: CFK, radschutz: CFK, front: neon, felgen: SCHWARZ, waffe: V(neon, '#16181b', 'r') },
      deko: [
        form('prisma', 'oben', { b: 8, h: 5, t: 140, u: -14, farbe: neon, p: 1 }), // Doppelstreifen
        form('prisma', 'oben', { b: 8, h: 5, t: 140, u: 14, farbe: neon, p: 1 }),
      ],
    };
  },
  lava: (c) => ({
    akzent: '#ff5a1f', stil: 0.7, keil: [2, 3], rad: [1],
    // Glut von unten: schwarzes Gestein oben, glühend nach unten
    teile: { waende: V(SCHWARZ, '#ff5a1f'), radschutz: V(SCHWARZ, '#ff8a1f'), deckel: '#22262b', front: V('#ffbe0b', '#c8322b'), waffe: V('#ffbe0b', '#c8322b', 'r') },
    deko: [
      form('pyramide', 'oben', { b: 26, h: 22, t: 26, u: -20, v: 15, ry: 20, farbe: V('#22262b', '#ff5a1f'), finish: 'matt', p: 0.9 }), // Schlacke
      form('pyramide', 'oben', { b: 18, h: 30, t: 18, u: 22, v: -10, ry: 45, rx: 12, farbe: V('#22262b', '#ff5a1f'), finish: 'matt', p: 0.8 }),
    ],
  }),
  kristall: (c) => {
    const eis = c.wahl([['#e0fbfc', '#4cc9f0'], ['#f8edff', '#b14aed'], ['#e9fff1', '#2a9d8f']]);
    // Wild gewachsene Kristalle: schlanke Pyramiden und Prismen, schräg und gedreht
    const zacke = (u, v, w = {}) => form(c.wahl(['pyramide', 'prisma', 'kegel']), 'oben', {
      b: c.zahl(10, 20), h: c.zahl(25, 50), t: c.zahl(10, 20), u, v, rx: c.zahl(-25, 25), ry: c.zahl(0, 90), rz: c.zahl(-25, 25),
      farbe: c.wahl([V(eis[0], eis[1]), `${eis[1]}~chrom`]), p: 0.85, ...w });
    return {
      akzent: eis[1], stil: 0.4, keil: [2, 4], rad: [3, 2],
      teile: { deckel: V(eis[0], eis[1], 'r'), waende: V(eis[0], eis[1]), front: `${eis[1]}~chrom`, felgen: CHROM, waffe: `${eis[0]}~chrom` },
      deko: [
        zacke(-20, 10, { p: 1 }), zacke(18, 25), zacke(0, -20), zacke(-28, -35, { p: 0.5 }), zacke(25, -30, { p: 0.5 }),
        form('pyramide', 'seite', { b: 14, h: 18, t: 14, u: c.zahl(-30, 30), rx: 20, farbe: V(eis[0], eis[1]), p: 0.6 }),
      ],
    };
  },
  ufo: (c) => {
    const glow = c.wahl(['#39ff14', '#b14aed', '#4cc9f0']);
    return {
      stil: 1, akzent: glow, keil: [0], rad: [3],
      teile: { deckel: CHROM, waende: V('#d5d9de', '#5c5f66'), radschutz: CHROM, felgen: glow, front: CHROM },
      deko: [
        form('ring', 'oben', { b: 140, h: 8, t: 140, farbe: CHROM, finish: 'metall', p: 1 }), // Untertasse
        form('halbkugel', 'oben', { b: 60, h: 30, t: 60, n: 4, farbe: V('#ffffff', glow, 'r'), p: 1 }), // Glaskuppel
        form('kugel', 'seite', { b: 10, h: 10, t: 10, u: -40, farbe: glow, p: 0.8 }), // Positionslichter
        form('kugel', 'seite', { b: 10, h: 10, t: 10, u: 40, farbe: glow, p: 0.8 }),
        form('kegel', 'oben', { b: 4, h: 30, t: 4, n: 28, farbe: CHROM, p: 0.5 }), // Antennenspitze
      ],
    };
  },

  // ---- Zweite Generation: Tiere, Berufe, Haushalt, Sagen – damit jeder Leiter-Gegner sein eigenes Gesicht bekommt ----
  biene: (c) => ({
    akzent: SCHWARZ, stil: 0.8, keil: [1, 0], rad: [3],
    teile: { deckel: '#ffc300', waende: V('#ffc300', '#e09f00'), radschutz: SCHWARZ, felgen: SCHWARZ, front: SCHWARZ, waffe: V('#ffc300', SCHWARZ, 'x') },
    deko: [
      // Querstreifen über den Rücken
      form('quader', 'oben', { b: 115, h: 3, t: 14, v: -20, farbe: SCHWARZ, finish: 'matt', p: 1 }),
      form('quader', 'oben', { b: 115, h: 3, t: 14, v: 10, farbe: SCHWARZ, finish: 'matt', p: 1 }),
      form('quader', 'oben', { b: 115, h: 3, t: 14, v: 40, farbe: SCHWARZ, finish: 'matt', p: 0.8 }),
      form('kegel', 'hinten', { b: 12, h: 30, t: 12, farbe: SCHWARZ, finish: 'glanz', p: 0.9 }), // Stachel
      form('kegel', 'oben', { b: 4, h: 40, t: 4, u: -14, v: -55, rx: -35, rz: 18, farbe: SCHWARZ, p: 0.9 }), // Fühler
      form('kegel', 'oben', { b: 4, h: 40, t: 4, u: 14, v: -55, rx: -35, rz: -18, farbe: SCHWARZ, p: 0.9 }),
    ],
  }),
  pirat: (c) => {
    const holz = c.wahl(['#6b4226', '#5a3a22', '#7a5230']);
    return {
      akzent: GOLD, stil: 0.2, keil: [3, 2], rad: [1, 4],
      teile: { waende: V(holz, '#2b1d14'), deckel: holz, stirn: '#2b1d14', radschutz: '#2b1d14', felgen: GOLD, front: STAHL, waffe: STAHL },
      deko: [
        form('zylinder', 'seite', { b: 12, h: 26, t: 12, u: -25, v: 8, farbe: SCHWARZ, finish: 'metall', p: 0.9 }), // Kanonen
        form('zylinder', 'seite', { b: 12, h: 26, t: 12, u: 25, v: 8, farbe: SCHWARZ, finish: 'metall', p: 0.7 }),
        form('zylinder', 'oben', { b: 8, h: 60, t: 8, u: 20, v: 10, farbe: holz, finish: 'matt', p: 0.6 }), // Mast
      ],
    };
  },
  wikinger: (c) => {
    const schild = c.wahl([['#c8322b', WEISS], ['#1d3557', '#ffbe0b'], ['#2a9d8f', WEISS]]);
    return {
      akzent: schild[0], stil: 0.3, keil: [2, 4], rad: [1, 5],
      teile: { waende: V('#7a5230', '#4a3426'), deckel: '#7a5230', stirn: '#4a3426', radschutz: '#4a3426', felgen: STAHL, front: STAHL, waffe: STAHL },
      deko: [
        form('zylinder', 'seite', { b: 46, h: 4, t: 46, farbe: schild[0], finish: 'matt', p: 1 }), // Rundschild
        form('halbkugel', 'seite', { b: 12, h: 6, t: 12, n: 4, farbe: STAHL, finish: 'metall', p: 0.9 }), // Schildbuckel
        form('kegel', 'oben', { b: 18, h: 55, t: 18, v: -62, rx: -25, farbe: '#4a3426', finish: 'matt', p: 0.9 }), // Drachensteven
        form('zylinder', 'oben', { b: 50, h: 5, t: 50, u: 25, v: 25, farbe: schild[0], finish: 'matt', p: 0.8 }),
        form('halbkugel', 'oben', { b: 16, h: 8, t: 16, u: 25, v: 25, n: 5, farbe: schild[1], finish: 'metall', p: 0.8 }),
      ],
    };
  },
  samurai: (c) => {
    const lack = c.wahl(['#9d0208', '#9d0208', SCHWARZ]);
    return {
      akzent: GOLD, stil: 0.1, keil: [4, 0], rad: [4],
      teile: { waende: V(lack, SCHWARZ), deckel: lack, stirn: lack, radschutz: SCHWARZ, felgen: ECHTGOLD, front: ECHTGOLD, waffe: CHROM },
      deko: [
        form('prisma', 'oben', { b: 10, h: 50, t: 34, u: -22, v: -40, rz: 28, farbe: ECHTGOLD, finish: 'metall', p: 1 }), // Helmzier
        form('halbkugel', 'oben', { b: 70, h: 22, t: 70, v: 10, farbe: lack === SCHWARZ ? '#9d0208' : SCHWARZ, finish: 'glanz', p: 1 }), // Helm
        form('prisma', 'oben', { b: 10, h: 50, t: 34, u: 22, v: -40, rz: -28, farbe: ECHTGOLD, finish: 'metall', p: 1 }),
        form('quader', 'seite', { b: 60, h: 4, t: 26, v: 12, rx: -15, farbe: lack, finish: 'glanz', p: 0.9 }), // Schulterplatte
        form('quader', 'seite', { b: 60, h: 4, t: 26, v: -4, rx: -15, farbe: GOLD, finish: 'metall', p: 0.6 }),
      ],
    };
  },
  oma: (c) => {
    const pastell = c.wahl(['#f4acb7', '#cdb4db', '#a8dadc', '#ffe5b4']);
    return {
      akzent: '#d6336c', stil: 0.9, keil: [0, 1], rad: [4],
      teile: { waende: pastell, deckel: V(WEISS, pastell, 'r'), radschutz: pastell, felgen: ECHTGOLD, reifen: WEISS, front: ECHTGOLD },
      deko: [
        form('ring', 'oben', { b: 90, h: 4, t: 90, farbe: WEISS, finish: 'matt', p: 1 }), // Häkeldeckchen
        form('zylinder', 'oben', { b: 10, h: 26, t: 10, u: -20, v: -25, rz: 90, farbe: '#ffbe0b', p: 0.9 }), // Lockenwickler
        form('zylinder', 'oben', { b: 10, h: 26, t: 10, u: 10, v: -25, rz: 90, farbe: '#3a86ff', p: 0.9 }),
        form('zylinder', 'oben', { b: 10, h: 26, t: 10, u: -5, v: -10, rz: 90, farbe: '#ff006e', p: 0.7 }),
        form('ring', 'oben', { b: 30, h: 4, t: 30, u: -18, v: -62, rx: -75, farbe: ECHTGOLD, p: 0.9 }), // Lesebrille
        form('ring', 'oben', { b: 30, h: 4, t: 30, u: 18, v: -62, rx: -75, farbe: ECHTGOLD, p: 0.9 }),
      ],
    };
  },
  trecker: (c) => {
    const lack = c.wahl(['#c0392b', '#2d6a4f', '#e07a1f', '#3a86ff']);
    return {
      akzent: '#5c5f66', stil: 0.2, keil: [1, 2], rad: [1, 5],
      teile: { waende: lack, deckel: lack, radschutz: lack, felgen: c.wahl(['#ffbe0b', WEISS, '#c0392b']), front: '#5c5f66' },
      deko: [
        form('zylinder', 'oben', { b: 9, h: 55, t: 9, u: -18, v: -35, farbe: SCHWARZ, finish: 'matt', p: 1 }), // Auspuff
        form('quader', 'oben', { b: 52, h: 38, t: 46, v: 25, farbe: V('#9ad1d4', GLAS), finish: 'glanz', p: 0.9 }), // Kabine
        form('quader', 'oben', { b: 58, h: 4, t: 52, v: 25, n: 38, farbe: lack, p: 0.9 }), // Dach
      ],
    };
  },
  lok: (c) => {
    const lack = c.wahl(['#16181b', '#1d4d2b', '#7a1f1f']);
    return {
      akzent: '#c8322b', stil: 0.4, keil: [3, 4], rad: [5, 4],
      teile: { waende: lack, deckel: lack, radschutz: '#c8322b', felgen: '#c8322b', front: CHROM },
      deko: [
        form('halbzylinder', 'oben', { b: 56, h: 26, t: 100, v: -10, farbe: lack, finish: 'glanz', p: 1 }), // Kessel
        form('zylinder', 'oben', { b: 16, h: 34, t: 16, v: -45, n: 18, farbe: SCHWARZ, finish: 'matt', p: 1 }), // Schornstein
        form('ring', 'oben', { b: 22, h: 5, t: 22, v: -45, n: 50, farbe: ECHTGOLD, finish: 'metall', p: 0.8 }),
        form('halbkugel', 'oben', { b: 20, h: 14, t: 20, v: 5, n: 20, farbe: ECHTGOLD, finish: 'metall', p: 0.8 }), // Dampfdom
      ],
    };
  },
  pinguin: (c) => ({
    akzent: '#ff8a1f', stil: 1, keil: [0, 1], rad: [3],
    teile: { waende: SCHWARZ, deckel: WEISS, stirn: SCHWARZ, radschutz: SCHWARZ, felgen: '#ff8a1f', reifen: '#ff8a1f', front: '#ff8a1f', waffe: SCHWARZ },
    deko: [
      form('halbkugel', 'oben', { b: 70, h: 18, t: 70, v: -10, farbe: WEISS, finish: 'glanz', p: 0.8 }), // weißer Bauch
      form('kegel', 'oben', { b: 22, h: 38, t: 16, v: -60, n: 8, rx: -80, farbe: '#ff8a1f', p: 1 }), // Schnabel
    ],
  }),
  ente: (c) => ({
    akzent: '#ff8a1f', stil: 1, keil: [0], rad: [3],
    teile: { waende: '#ffd60a', deckel: '#ffd60a', radschutz: '#ffd60a', stirn: '#ffd60a', felgen: '#ff8a1f', front: '#ff8a1f' },
    deko: [
      form('kugel', 'oben', { b: 50, h: 46, t: 46, v: -35, farbe: '#ffd60a', p: 1 }), // Kopf
      form('halbzylinder', 'oben', { b: 36, h: 10, t: 34, v: -70, n: 26, farbe: '#ff8a1f', p: 1 }), // Schnabel
      form('kegel', 'hinten', { b: 26, h: 22, t: 26, v: 14, rx: -40, farbe: '#ffd60a', p: 0.9 }), // Bürzel
    ],
  }),
  krake: (c) => {
    const haut = c.wahl([['#7b2cbf', '#c77dff'], ['#c8322b', '#ff8fa3'], ['#2a9d8f', '#99e2b4']]);
    const arm = (u, rz) => form('kegel', 'seite', { b: 14, h: 36, t: 14, u, v: -8, rz, farbe: V(haut[0], haut[1]), finish: 'glanz', p: 0.85 });
    return {
      akzent: haut[1], stil: 1, keil: [1, 2], rad: [3],
      teile: { waende: V(haut[0], haut[1]), deckel: haut[0], radschutz: haut[0], felgen: haut[1] },
      deko: [
        form('kugel', 'oben', { b: 80, h: 56, t: 90, v: 15, farbe: V(haut[1], haut[0], 'r'), p: 1 }), // Kopf
        arm(-45, 30), arm(0, 0), arm(45, -30),
        form('ring', 'seite', { b: 12, h: 3, t: 12, u: 20, v: 10, farbe: haut[1], p: 0.6 }), // Saugnapf
        form('ring', 'seite', { b: 12, h: 3, t: 12, u: -20, v: 10, farbe: haut[1], p: 0.6 }),
      ],
    };
  },
  drache: (c) => {
    const schuppe = c.wahl([['#2d6a4f', '#95d5b2'], ['#9d0208', '#ffba08'], ['#3a0ca3', '#4cc9f0']]);
    const zacke = (v, h) => form('pyramide', 'oben', { b: 16, h, t: 16, v, ry: 45, farbe: schuppe[1], finish: 'glanz', p: 0.95 });
    return {
      akzent: schuppe[1], stil: 0.7, keil: [2, 3], rad: [1, 4],
      teile: { waende: V(schuppe[0], SCHWARZ), deckel: schuppe[0], radschutz: schuppe[0], felgen: schuppe[1], front: schuppe[1], waffe: V(schuppe[1], schuppe[0], 'r') },
      deko: [
        zacke(-40, 22), zacke(-10, 30), zacke(20, 26), zacke(48, 18),
      ],
    };
  },
  schildkroete: (c) => ({
    akzent: '#a7c957', stil: 1, keil: [1, 0], rad: [1],
    teile: { waende: '#6a994e', deckel: '#386641', radschutz: '#386641', felgen: '#a7c957', front: '#a7c957' },
    deko: [
      form('halbkugel', 'oben', { b: 115, h: 38, t: 125, v: 8, farbe: V('#6a994e', '#386641', 'r'), finish: 'glanz', p: 1 }), // Panzer
      form('halbkugel', 'oben', { b: 34, h: 10, t: 34, v: 8, n: 34, farbe: '#a7c957', finish: 'matt', p: 0.9 }),
      form('halbkugel', 'oben', { b: 26, h: 8, t: 26, u: -32, v: -18, n: 26, farbe: '#a7c957', finish: 'matt', p: 0.8 }),
      form('halbkugel', 'oben', { b: 26, h: 8, t: 26, u: 32, v: 32, n: 26, farbe: '#a7c957', finish: 'matt', p: 0.8 }),
      form('kugel', 'oben', { b: 36, h: 32, t: 40, v: -72, farbe: '#a7c957', p: 0.9 }), // Kopf
    ],
  }),
  hummer: (c) => ({
    akzent: '#ffba08', stil: 0.8, keil: [2, 3], rad: [1, 3],
    teile: { waende: V('#e63946', '#9d0208'), deckel: '#d00000', radschutz: '#9d0208', felgen: '#ffba08', front: '#ff6b6b', waffe: V('#ff6b6b', '#9d0208', 'x') },
    deko: [
      form('kegel', 'oben', { b: 8, h: 80, t: 8, u: -14, v: -50, rx: -55, rz: 25, farbe: '#ff6b6b', p: 1 }), // Fühler
      form('kegel', 'oben', { b: 8, h: 80, t: 8, u: 14, v: -50, rx: -55, rz: -25, farbe: '#ff6b6b', p: 1 }),
      form('halbzylinder', 'oben', { b: 70, h: 10, t: 18, v: 10, farbe: '#9d0208', p: 0.9 }), // Panzersegmente
      form('halbzylinder', 'oben', { b: 66, h: 10, t: 18, v: 32, farbe: '#9d0208', p: 0.9 }),
      form('keil', 'hinten', { b: 60, h: 10, t: 26, rx: 90, farbe: '#d00000', p: 0.8 }), // Schwanzfächer
    ],
  }),
  nashorn: (c) => ({
    akzent: '#8d9096', stil: 0.8, keil: [3, 4], rad: [1],
    teile: { waende: V('#8d9096', '#5c5f66'), deckel: '#6c757d', radschutz: '#5c5f66', felgen: '#3a3f47', front: '#adb5bd' },
    deko: [
      form('kegel', 'oben', { b: 30, h: 62, t: 30, v: -55, rx: -35, farbe: '#efe6cf', finish: 'matt', p: 1 }), // Horn
      form('kegel', 'oben', { b: 16, h: 24, t: 16, v: -40, rx: -15, farbe: '#efe6cf', finish: 'matt', p: 0.8 }),
      form('pyramide', 'oben', { b: 14, h: 18, t: 8, u: -30, v: 10, farbe: '#6c757d', p: 0.8 }), // Ohren
      form('pyramide', 'oben', { b: 14, h: 18, t: 8, u: 30, v: 10, farbe: '#6c757d', p: 0.8 }),
      form('quader', 'seite', { b: 70, h: 5, t: 30, farbe: '#5c5f66', finish: 'matt', p: 0.7 }), // Hautfalte
    ],
  }),
  stier: (c) => ({
    akzent: '#c8322b', stil: 0.6, keil: [3, 2], rad: [1, 0],
    teile: { waende: V('#4a2c1d', SCHWARZ), deckel: '#3b2418', radschutz: SCHWARZ, felgen: '#c8322b', front: STAHL },
    deko: [
      form('ring', 'oben', { b: 34, h: 5, t: 34, v: -66, rx: -80, farbe: ECHTGOLD, finish: 'metall', p: 1 }), // Nasenring
    ],
  }),
  kater: (c) => {
    const fell = c.wahl([['#f4a261', '#9c5a1f'], ['#5c5f66', '#16181b'], ['#f5f5f0', '#8d9096']]);
    return {
      akzent: fell[1], stil: 1, keil: [0, 1], rad: [3],
      teile: { waende: fell[0], deckel: fell[0], radschutz: fell[1], felgen: fell[1], front: '#ff8fa3' },
      deko: [
        form('pyramide', 'oben', { b: 22, h: 26, t: 10, u: -24, v: -45, farbe: fell[0], p: 1 }), // Ohren
        form('pyramide', 'oben', { b: 22, h: 26, t: 10, u: 24, v: -45, farbe: fell[0], p: 1 }),
        form('quader', 'oben', { b: 12, h: 3, t: 60, u: -22, v: 15, ry: 10, farbe: fell[1], finish: 'matt', p: 0.9 }), // Tigerstreifen
        form('quader', 'oben', { b: 12, h: 3, t: 60, u: 22, v: 15, ry: -10, farbe: fell[1], finish: 'matt', p: 0.9 }),
        form('zylinder', 'hinten', { b: 9, h: 60, t: 9, v: 12, rx: -50, farbe: fell[1], finish: 'matt', p: 0.9 }), // Schwanz
      ],
    };
  },
  feuerwehr: (c) => ({
    akzent: WEISS, stil: 0.1, keil: [2, 4], rad: [5, 0],
    teile: { waende: '#c1121f', deckel: '#c1121f', radschutz: '#c1121f', felgen: CHROM, front: CHROM, buegel: CHROM },
    deko: [
      form('quader', 'oben', { b: 6, h: 6, t: 110, u: -14, v: 5, n: 8, farbe: CHROM, finish: 'metall', p: 0.9 }), // Drehleiter
      form('quader', 'oben', { b: 6, h: 6, t: 110, u: 14, v: 5, n: 8, farbe: CHROM, finish: 'metall', p: 0.9 }),
      form('quader', 'seite', { b: 140, h: 2, t: 8, v: -4, farbe: WEISS, p: 0.9 }), // Leuchtstreifen
      form('ring', 'seite', { b: 34, h: 8, t: 34, u: 30, v: 10, farbe: WEISS, finish: 'matt', p: 0.6 }), // Schlauchtrommel
    ],
  }),
  waschmaschine: (c) => ({
    akzent: CHROM, stil: 0.3, keil: [0], rad: [3, 4],
    teile: { waende: WEISS, deckel: '#e9ecef', radschutz: '#dee2e6', stirn: WEISS, felgen: CHROM, front: CHROM },
    deko: [
      form('ring', 'oben', { b: 70, h: 8, t: 70, v: 5, farbe: CHROM, finish: 'metall', p: 1 }), // Bullauge
      form('halbkugel', 'oben', { b: 56, h: 12, t: 56, v: 5, farbe: V('#e0fbfc', '#4cc9f0', 'r'), finish: 'glanz', p: 1 }),
      form('zylinder', 'oben', { b: 12, h: 6, t: 12, u: -30, v: -45, farbe: CHROM, finish: 'metall', p: 0.9 }), // Drehknöpfe
      form('zylinder', 'oben', { b: 12, h: 6, t: 12, u: 30, v: -45, farbe: CHROM, finish: 'metall', p: 0.9 }),
      form('quader', 'oben', { b: 30, h: 3, t: 10, v: -45, farbe: '#16181b', p: 0.7 }), // Anzeige
    ],
  }),
  disco: (c) => {
    const [a, b] = [c.wahl(NEON), c.wahl(NEON)];
    return {
      akzent: a, stil: 0.5, keil: [1, 0], rad: [2, 3],
      teile: { waende: V(a, b, 'x'), deckel: V('#2b2d31', a, 'r'), radschutz: CHROM, felgen: CHROM, front: CHROM, waffe: CHROM },
      deko: [
        form('kugel', 'oben', { b: 44, h: 44, t: 44, n: 10, farbe: CHROM, finish: 'metall', p: 1 }), // Diskokugel
        form('zylinder', 'oben', { b: 4, h: 12, t: 4, farbe: CHROM, p: 1 }),
      ],
    };
  },
  mondfahrt: (c) => ({
    akzent: GOLD, stil: 0.2, keil: [0, 2], rad: [5, 3],
    teile: { waende: WEISS, deckel: ECHTGOLD, stirn: ECHTGOLD, radschutz: WEISS, felgen: '#d5d9de', front: CHROM },
    deko: [
      form('quader', 'oben', { b: 22, h: 18, t: 16, u: 20, v: -40, farbe: SCHWARZ, p: 0.8 }), // Kamera
      form('zylinder', 'oben', { b: 10, h: 8, t: 10, u: 20, v: -50, rx: -90, farbe: GLAS, p: 0.8 }),
      form('quader', 'seite', { b: 60, h: 2, t: 30, v: 18, rx: -30, farbe: V('#1d3557', '#4cc9f0'), finish: 'glanz', p: 0.7 }), // Solarpaneel
    ],
  }),
  gruft: (c) => ({
    akzent: '#b14aed', stil: 0.4, keil: [2, 3], rad: [4, 1],
    teile: { waende: V(SCHWARZ, '#3c096c'), deckel: SCHWARZ, radschutz: SCHWARZ, felgen: '#efe9dc', front: '#b14aed', waffe: V('#efe9dc', SCHWARZ, 'x') },
    deko: [
      form('quader', 'seite', { b: 6, h: 3, t: 36, u: -30, farbe: '#efe9dc', finish: 'matt', p: 0.9 }), // Rippen
      form('quader', 'seite', { b: 6, h: 3, t: 36, u: -10, farbe: '#efe9dc', finish: 'matt', p: 0.9 }),
      form('quader', 'seite', { b: 6, h: 3, t: 36, u: 10, farbe: '#efe9dc', finish: 'matt', p: 0.9 }),
      form('quader', 'seite', { b: 6, h: 3, t: 36, u: 30, farbe: '#efe9dc', finish: 'matt', p: 0.9 }),
      form('zylinder', 'oben', { b: 8, h: 26, t: 8, u: 30, v: 35, farbe: WEISS, finish: 'matt', p: 0.7 }), // Kerze
    ],
  }),
  tiki: (c) => {
    const [a, b] = [c.wahl(['#e63946', '#2a9d8f', '#ffbe0b']), c.wahl(['#ff8a1f', '#3a86ff', '#6a994e'])];
    const feder = (u, rz, f) => form('kegel', 'oben', { b: 8, h: 44, t: 4, u, v: 40, rz, farbe: f, finish: 'matt', p: 0.9 });
    return {
      akzent: a, stil: 0.2, keil: [2, 4], rad: [1, 5],
      teile: { waende: V('#9c6644', '#583101'), deckel: '#7f5539', radschutz: '#583101', felgen: a, front: b },
      deko: [
        form('quader', 'oben', { b: 60, h: 8, t: 16, v: -50, farbe: a, finish: 'matt', p: 1 }), // Maskenmund
        form('kugel', 'oben', { b: 18, h: 10, t: 18, u: -18, v: -20, farbe: WEISS, p: 0.9 }),
        form('kugel', 'oben', { b: 18, h: 10, t: 18, u: 18, v: -20, farbe: WEISS, p: 0.9 }),
        feder(-16, 25, a), feder(0, 0, b), feder(16, -25, a),
        form('prisma', 'oben', { b: 70, h: 8, t: 12, v: -10, farbe: b, p: 0.6 }), // Schnitzband
      ],
    };
  },
};

// Räder und Waffe je Charakter: Felgenform (FELGEN_FORMEN: 1 Vollscheibe, 2 Fünfspeiche, 3 Dreispeiche, 4 Stern, 5 Lochfelge,
// 6 Turbine, 7 Vielspeiche, 8 Kreuz), Lack für Naben und Zähne (keine Verläufe) und Grundformen, die direkt an Rad und Waffe
// sitzen und sich mitdrehen. Am Rad: u = Abstand zur Achse, v = Abstand von der Flanke, n = Winkel, anzahl = Kopien rundum.
// An der Waffe nur bei Drehwaffen (c.rotor): u = Abstand zur Drehachse (c.r passt zur Waffenart), v entlang der Achse.
const anRad = (art, w = {}) => form(art, 'rad', { anzahl: 1, finish: 'metall', ...w });
const anWaffe = (art, w = {}) => form(art, 'waffe', { waffe: 'haupt', anzahl: 2, finish: 'metall', ...w });
const RAEDER = {
  hai: (c) => ({ felge: [6, 1], zaehne: WEISS,
    an: [c.rotor && anWaffe('keil', { b: 10, h: 12, t: 8, u: c.r, anzahl: c.wahl([3, 4]), farbe: WEISS, p: 0.7 })] }), // Haizähne
  hotrod: (c) => ({ felge: [2, 7, 8], nabe: CHROM, zaehne: CHROM,
    an: [anRad('kegel', { b: 12, h: 22, t: 12, farbe: CHROM, p: 0.6 })] }), // Spinner-Radkappe
  teufel: (c) => ({ felge: [4, 3], nabe: '#c8322b', zaehne: SCHWARZ,
    an: [anRad('kegel', { b: 6, h: 14, t: 6, u: 14, anzahl: 5, farbe: SCHWARZ, finish: 'matt', p: 0.7 }), // Dornen
      c.rotor && anWaffe('kegel', { b: 8, h: 14, t: 8, u: c.r, anzahl: c.wahl([2, 3]), farbe: '#c8322b', p: 0.7 })] }),
  keiler: (c) => ({ felge: [1, 5], nabe: STAHL,
    an: [anRad('halbkugel', { b: 22, h: 8, t: 22, farbe: '#4a3426', finish: 'matt', p: 0.6 })] }),
  punk: (c) => ({ felge: [4, 8], nabe: CHROM, zaehne: CHROM,
    an: [anRad('kegel', { b: 7, h: 18, t: 7, u: 12, anzahl: c.wahl([4, 6]), farbe: CHROM, p: 0.8 }), // Nietenrad
      c.rotor && anWaffe('pyramide', { b: 9, h: 12, t: 9, u: c.r, anzahl: 4, farbe: CHROM, p: 0.6 })] }),
  gentleman: (c) => ({ felge: [7, 2], nabe: ECHTGOLD, zaehne: ECHTGOLD,
    an: [anRad('kugel', { b: 10, h: 10, t: 10, farbe: ECHTGOLD, p: 0.6 })] }), // Zierknauf
  rakete: (c) => ({ felge: [6], nabe: CHROM,
    an: [c.rotor && anWaffe('keil', { b: 8, h: 14, t: 16, u: c.r, anzahl: 3, ry: 90, farbe: WEISS, p: 0.6 })] }), // Leitflossen
  bergung: (c) => ({ felge: [5, 1], nabe: '#ffbe0b',
    an: [anRad('zylinder', { b: 20, h: 6, t: 20, farbe: '#ff8a1f', finish: 'matt', p: 0.5 })] }),
  trucker: (c) => ({ felge: [5, 2], nabe: CHROM, zaehne: STAHL,
    an: [anRad('kegel', { b: 8, h: 26, t: 8, farbe: CHROM, p: 0.6 }), // Radmuttern-Spieß
      anRad('zylinder', { b: 5, h: 4, t: 5, u: 11, anzahl: 6, farbe: CHROM, p: 0.6 })] }),
  funk: (c) => ({ felge: [7, 4], nabe: ECHTGOLD,
    an: [anRad('ring', { b: 30, h: 4, t: 30, farbe: c.wahl(NEON), finish: 'glanz', p: 0.6 })] }),
  dragster: (c) => ({ felge: [2, 3], nabe: CHROM, zaehne: CHROM }),
  bunker: (c) => ({ felge: [1, 5], nabe: '#4a5240', zaehne: SCHWARZ,
    an: [anRad('zylinder', { b: 6, h: 5, t: 6, u: 14, anzahl: 8, farbe: STAHL, finish: 'matt', p: 0.7 })] }), // Schraubenkranz
  igel: (c) => ({ felge: [4, 8], zaehne: STAHL,
    an: [anRad('kegel', { b: 6, h: 16, t: 6, u: c.wahl([10, 16]), anzahl: c.wahl([6, 8]), farbe: STAHL, p: 0.9 }),
      c.rotor && anWaffe('kegel', { b: 7, h: 14, t: 7, u: c.r, anzahl: c.wahl([4, 6]), farbe: STAHL, p: 0.8 })] }),
  ritter: (c) => ({ felge: [3, 8, 1], nabe: ECHTGOLD, zaehne: CHROM,
    an: [anRad('kegel', { b: 10, h: 28, t: 10, farbe: CHROM, p: 0.7 }), // Streitwagen-Dorn
      c.rotor && anWaffe('pyramide', { b: 10, h: 12, t: 10, u: c.r, anzahl: 4, farbe: CHROM, p: 0.5 })] }), // Morgenstern
  zirkus: (c) => ({ felge: [2, 4, 7], nabe: '#ffbe0b',
    an: [anRad('kugel', { b: 7, h: 7, t: 7, u: 14, anzahl: 5, farbe: c.wahl(BUNT), finish: 'glanz', p: 0.7 })] }),
  kaefer: (c) => ({ felge: [5, 1], nabe: CHROM,
    an: [anRad('halbkugel', { b: 24, h: 8, t: 24, farbe: CHROM, p: 0.6 })] }), // Radkappe
  steampunk: (c) => ({ felge: [7, 3], nabe: KUPFERCHROM, zaehne: KUPFERCHROM,
    an: [anRad('zylinder', { b: 5, h: 5, t: 5, u: 13, anzahl: 6, farbe: KUPFERCHROM, p: 0.7 }),
      c.rotor && anWaffe('quader', { b: 8, h: 8, t: 8, u: c.r, anzahl: 6, farbe: KUPFERCHROM, p: 0.6 })] }), // Zahnrad
  schrott: (c) => ({ felge: [5, 8, 0], nabe: ROST, zaehne: ROST,
    an: [anRad('quader', { b: 10, h: 5, t: 10, u: 10, n: c.zahl(0, 90), anzahl: c.wahl([1, 2, 3]), rz: c.zahl(-20, 20), farbe: ROST, finish: 'matt', p: 0.6 })] }),
  renner: (c) => ({ felge: [2, 7, 6], nabe: CFK, zaehne: CFK }),
  lava: (c) => ({ felge: [6, 1], nabe: '#ff5a1f', zaehne: '#ffbe0b',
    an: [c.rotor && anWaffe('pyramide', { b: 9, h: 12, t: 9, u: c.r, anzahl: 3, farbe: '#ff8a1f', finish: 'glanz', p: 0.6 })] }),
  kristall: (c) => ({ felge: [4, 1], nabe: CHROM,
    an: [anRad('pyramide', { b: 8, h: 14, t: 8, u: 12, anzahl: 5, farbe: `${c.akzent}~chrom`, finish: 'glanz', p: 0.8 }),
      c.rotor && anWaffe('prisma', { b: 8, h: 16, t: 8, u: c.r, anzahl: 4, rx: 15, farbe: `${c.akzent}~chrom`, p: 0.7 })] }),
  ufo: (c) => ({ felge: [1, 6], nabe: CHROM,
    an: [anRad('kugel', { b: 8, h: 8, t: 8, u: 14, anzahl: 4, farbe: c.akzent, finish: 'glanz', p: 0.8 })] }),
  biene: (c) => ({ felge: [6, 1], nabe: '#ffc300', zaehne: SCHWARZ,
    an: [c.rotor && anWaffe('quader', { b: 4, h: 6, t: 20, u: c.r, anzahl: 4, farbe: '#ffc300', finish: 'glanz', p: 0.6 })] }),
  pirat: (c) => ({ felge: [3, 8], nabe: ECHTGOLD, zaehne: STAHL,
    an: [anRad('zylinder', { b: 4, h: 6, t: 4, u: 12, anzahl: 8, farbe: '#6b4226', finish: 'matt', p: 0.7 })] }), // Steuerrad
  wikinger: (c) => ({ felge: [1, 8], nabe: STAHL, zaehne: STAHL,
    an: [anRad('halbkugel', { b: 16, h: 7, t: 16, farbe: STAHL, p: 0.7 }), c.rotor && anWaffe('keil', { b: 8, h: 14, t: 10, u: c.r, anzahl: 2, farbe: STAHL, p: 0.6 })] }),
  samurai: (c) => ({ felge: [7, 4], nabe: ECHTGOLD, zaehne: CHROM,
    an: [anRad('ring', { b: 26, h: 3, t: 26, farbe: ECHTGOLD, p: 0.6 })] }),
  oma: (c) => ({ felge: [7, 2], nabe: ECHTGOLD,
    an: [anRad('kugel', { b: 7, h: 7, t: 7, u: 13, anzahl: 6, farbe: WEISS, finish: 'glanz', p: 0.8 })] }), // Perlenkette
  trecker: (c) => ({ felge: [5, 1], nabe: '#ffbe0b', zaehne: STAHL,
    an: [anRad('quader', { b: 6, h: 6, t: 20, u: 18, anzahl: 10, farbe: '#17181a', finish: 'matt', p: 0.8 })] }), // Stollen
  lok: (c) => ({ felge: [7, 3], nabe: '#c8322b', zaehne: CHROM,
    an: [anRad('zylinder', { b: 6, h: 8, t: 6, u: 12, farbe: CHROM, p: 0.7 })] }), // Kurbelzapfen
  pinguin: (c) => ({ felge: [1], nabe: '#ff8a1f' }),
  ente: (c) => ({ felge: [1, 5], nabe: '#ff8a1f',
    an: [c.rotor && anWaffe('kugel', { b: 10, h: 10, t: 10, u: c.r, anzahl: 3, farbe: '#ffd60a', finish: 'glanz', p: 0.6 })] }),
  krake: (c) => ({ felge: [4, 1], nabe: c.akzent,
    an: [anRad('ring', { b: 10, h: 3, t: 10, u: 13, anzahl: 6, farbe: c.akzent, finish: 'glanz', p: 0.8 })] }), // Saugnäpfe
  drache: (c) => ({ felge: [4, 3], nabe: c.akzent, zaehne: c.akzent,
    an: [c.rotor && anWaffe('kegel', { b: 8, h: 16, t: 8, u: c.r, anzahl: 4, farbe: c.akzent, finish: 'glanz', p: 0.8 })] }), // Drachenzähne
  schildkroete: (c) => ({ felge: [1], nabe: '#a7c957',
    an: [anRad('halbkugel', { b: 26, h: 9, t: 26, farbe: '#386641', finish: 'matt', p: 0.8 })] }),
  hummer: (c) => ({ felge: [4, 2], nabe: '#ffba08', zaehne: '#d00000' }),
  nashorn: (c) => ({ felge: [1, 5], nabe: '#3a3f47', zaehne: '#efe6cf',
    an: [c.rotor && anWaffe('kegel', { b: 10, h: 16, t: 10, u: c.r, anzahl: 2, farbe: '#efe6cf', finish: 'matt', p: 0.8 })] }), // Hornspitzen
  stier: (c) => ({ felge: [2, 8], nabe: '#c8322b', zaehne: STAHL }),
  kater: (c) => ({ felge: [2, 4], nabe: c.akzent, zaehne: WEISS,
    an: [c.rotor && anWaffe('kegel', { b: 6, h: 14, t: 6, u: c.r, anzahl: 5, rx: 25, farbe: WEISS, p: 0.7 })] }), // Krallen
  feuerwehr: (c) => ({ felge: [5, 2], nabe: CHROM, zaehne: CHROM,
    an: [anRad('ring', { b: 30, h: 3, t: 30, farbe: WEISS, finish: 'matt', p: 0.7 })] }),
  waschmaschine: (c) => ({ felge: [6, 5], nabe: CHROM, zaehne: CHROM,
    an: [c.rotor && anWaffe('zylinder', { b: 8, h: 8, t: 8, u: c.r, anzahl: 6, farbe: CHROM, p: 0.6 })] }), // Trommelrippen
  disco: (c) => ({ felge: [4, 7], nabe: CHROM, zaehne: CHROM,
    an: [anRad('pyramide', { b: 6, h: 6, t: 6, u: 12, anzahl: 8, farbe: CHROM, finish: 'metall', p: 0.8 })] }),
  mondfahrt: (c) => ({ felge: [5, 7], nabe: ECHTGOLD,
    an: [anRad('quader', { b: 4, h: 4, t: 22, u: 17, anzahl: 12, farbe: '#d5d9de', p: 0.8 })] }), // Gitterrad
  gruft: (c) => ({ felge: [8, 3], nabe: '#b14aed', zaehne: '#efe9dc',
    an: [c.rotor && anWaffe('pyramide', { b: 8, h: 14, t: 8, u: c.r, anzahl: 3, farbe: '#efe9dc', finish: 'matt', p: 0.7 })] }),
  tiki: (c) => ({ felge: [3, 1], nabe: c.akzent, zaehne: '#efe6cf',
    an: [anRad('pyramide', { b: 7, h: 10, t: 7, u: 12, anzahl: 4, farbe: c.akzent, finish: 'matt', p: 0.7 })] }),
};
// Abstand zur Drehachse, an dem Zähne gut aus der Waffe herausschauen
const ROTOR_RADIUS = { trommel: 18, saege: 40, vspinner: 36, hspinner: 30 };

// Aussehen für einen Gegner. zufall: eigener Zufallsgenerator (ändert die Bauweise nicht).
// waffe: Waffentyp (Drehwaffen bekommen Zähne/Formen). Liefert { charakter, deko, teile, felge, farbe, akzent, stil, keil, rad }. Bosse bleiben golden mit schwarzem Akzent –
// der Charakter färbt bei ihnen nur die einzelnen Teile.
export const GEGNER_CHARAKTERE = Object.keys(CHARAKTERE);
export function gegnerAussehen(zufall, { farbe, akzent, boss = false, charakter = null, waffe = null } = {}) {
  const wahl = (liste) => liste[Math.floor(zufall() * liste.length)];
  const zahl = (a, b) => Math.round((a + zufall() * (b - a)) * 100) / 100;
  charakter = CHARAKTERE[charakter] ? charakter : wahl(GEGNER_CHARAKTERE);
  const c = CHARAKTERE[charakter]({ farbe, akzent, wahl, zahl });
  // Teile auswürfeln; mindestens zwei bleiben, damit der Charakter erkennbar ist
  // Nur Grundformen: die alten Zierteile (Schüssel, Schwanz, Fahne, Schleife …) tragen Gegner nicht mehr. Der Würfel bleibt
  // für jedes Teil, damit der Zufall danach gleich läuft.
  const gewuerfelt = c.deko.filter((d) => zufall() < (d.p ?? 0.75));
  const formen = c.deko.filter((d) => d.typ.startsWith('form-'));
  let deko = gewuerfelt.filter((d) => d.typ.startsWith('form-'));
  if (deko.length < 2) deko = formen.slice(0, 2);
  // Grundformen brauchen eine Kennung (Kopieren, Tattoos) – deterministisch statt zufällig
  const S = 1.3;
  deko = deko.map(({ p, ...d }, i) => (d.typ.startsWith('form-')
    ? { uid: `g${charakter}${i}`, ...d, ...Object.fromEntries(['b', 'h', 't', 'u', 'v', 'n'].map((m) => [m, Math.round((d[m] || 0) * S)])) }
    : { ...d, groesse: Math.min(2, Math.round((d.groesse ?? 1) * S * 100) / 100) }));
  const teile = Object.fromEntries(Object.entries(c.teile || {}).filter(([, v]) => v && !(boss && v === c.akzent)));
  // Stirn, Heck und Radschutz gehören zum Kostüm: ohne eigene Angabe tragen sie den Lack der Wände
  if (!teile.stirn && (teile.waende || teile.deckel)) teile.stirn = teile.waende || teile.deckel;
  if (!teile.radschutz && teile.waende) teile.radschutz = teile.waende;
  // Räder und Waffe: Felgenform, Naben- und Zahnlack, mitdrehende Grundformen (eigene Würfe erst hier, damit das übrige
  // Aussehen bei gleichem Zufall gleich bleibt)
  const r = RAEDER[charakter]?.({ wahl, zahl, akzent: c.akzent || akzent, rotor: waffe in ROTOR_RADIUS, r: ROTOR_RADIUS[waffe] || 0 }) || {};
  if (r.nabe) teile.nabe = r.nabe;
  if (r.zaehne) teile.zaehne = r.zaehne;
  const an = (r.an || []).filter((d) => d && zufall() < (d.p ?? 0.75)).map(({ p, ...d }, i) => ({ uid: `a${charakter}${i}`, ...d }));
  deko.push(...an);
  return {
    charakter, deko, teile, felge: r.felge ? wahl(r.felge) : 0,
    farbe: boss ? farbe : c.farbe || farbe,
    akzent: boss ? akzent : c.akzent || akzent,
    stil: zufall() < (c.stil ?? 0.15) ? 'organisch' : 'eckig',
    keil: Math.min(KEIL_FORMEN.length - 1, wahl(c.keil || [0])),
    rad: Math.min(RAD_FORMEN.length - 1, wahl(c.rad || [0])),
  };
}
