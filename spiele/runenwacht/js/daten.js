// Alle Zahlen und Namen: Karte, Türme, Gegner, Wellen, Helden. Hier wird balanciert.

export const ARTEN = {
  physisch: { name: 'Physisch', farbe: '#e8d9b0' },
  feuer: { name: 'Feuer', farbe: '#ff7a2a' },
  kaelte: { name: 'Kälte', farbe: '#7fd8ff' },
  blitz: { name: 'Blitz', farbe: '#ffe93f' },
  chaos: { name: 'Chaos', farbe: '#c46bff' },
};

// ---------- Karte: x nach rechts, z nach unten, Einheit ≈ ein Schritt ----------
// Der Weg läuft unten durch eine Schlucht (Ecken werden in sim.js gerundet), die Türme stehen oben auf den Felsen.
export const WEG = [[-20, -6], [-12.5, -6], [-12.5, 6.5], [-5, 6.5], [-5, -7.5], [6, -7.5], [6, -0.5], [0.5, -0.5], [0.5, 6.5], [12.5, 6.5], [12.5, -6.5], [19, -6.5], [19, 4]];
export const PLAETZE = [[-18, -3.5], [-17, -8.5], [-15.5, -3], [-15, -0.5], [-15, 2], [-15, 4.5], [-14.5, -8.5], [-12.5, 8.5], [-10, -1.5], [-10, 1.5], [-10, -4], [-9.5, 9], [-8.5, 4], [-7.5, -2.5], [-7.5, 0.5], [-7.5, -5], [-7, 9], [-7, -7.5], [-2.5, 2.5], [-2.5, -4.5], [-2.5, 0], [-2, 5], [-1, -2], [0, -5], [3, -4], [3.5, 3], [3.5, 9], [6, 4], [6, 9], [6, -9.5], [8.5, 9], [9, -5.5], [9.5, 3.5], [9.5, -3], [9.5, -0.5], [11, 9], [12.5, -8.5], [15, -9], [15.5, -3.5], [15.5, -0.5], [15.5, 2], [17.5, -9]];

// ---------- Türme ----------
// takt: Sekunden zwischen Schüssen. form: pfeil | kugel | strahl | kette | puls
// Effekte: blutung/brand/gift {dps,dauer}, kalt {bremse,dauer,frost}, schock {mehr,dauer}, betaeubt {dauer,chance},
// bruch {anteil,dauer} (Rüstung weg), fluch {mehr,dauer}
export const LINIEN = {
  bogen: {
    art: 'physisch', name: 'Bogenschützen', zweige: ['belagerung', 'dornen'],
    stufen: [
      { name: 'Schützenstand', kosten: 70, schaden: 14, takt: 0.75, weite: 4.1, form: 'pfeil', text: 'Schnelle, günstige Pfeile.' },
      { name: 'Langbogenturm', kosten: 90, schaden: 28, takt: 0.7, weite: 4.8, form: 'pfeil', text: 'Weiter und härter.' },
    ],
    belagerung: [
      { name: 'Balliste', kosten: 190, schaden: 135, takt: 1.5, weite: 6, form: 'pfeil', durch: 0.5, ziel: 'staerkster', text: 'Schwere Bolzen gegen den Stärksten. Schlägt halb durch Rüstung.' },
      { name: 'Railgun', kosten: 420, schaden: 520, takt: 1.9, weite: 8, form: 'strahl', durch: 1, ziel: 'staerkster', text: 'Ignoriert Rüstung. Trifft alles auf der Linie.', linie: 0.5 },
    ],
    dornen: [
      { name: 'Dornenschützen', kosten: 170, schaden: 30, takt: 0.55, weite: 4.8, form: 'pfeil', blutung: { dps: 22, dauer: 3 }, bruch: { anteil: 0.5, dauer: 3 }, text: 'Bluten und Rüstung brechen.' },
      { name: 'Splitterkanone', kosten: 380, schaden: 40, takt: 0.2, weite: 5.3, form: 'pfeil', flaeche: 0.9, blutung: { dps: 45, dauer: 3 }, bruch: { anteil: 0.8, dauer: 3 }, text: 'Dauerfeuer aus Splittern, zerreißt jede Rüstung.' },
    ],
  },
  feuer: {
    art: 'feuer', name: 'Glutmagier', zweige: ['bombe', 'sonne'],
    stufen: [
      { name: 'Glutmagier', kosten: 100, schaden: 22, takt: 1.2, weite: 3.9, form: 'kugel', flaeche: 1.1, brand: { dps: 8, dauer: 3 }, text: 'Feuerbälle mit Flächenschaden.' },
      { name: 'Flammenturm', kosten: 130, schaden: 44, takt: 1.15, weite: 4.4, form: 'kugel', flaeche: 1.3, brand: { dps: 18, dauer: 3 }, text: 'Größere Explosion, heißerer Brand.' },
    ],
    bombe: [
      { name: 'Höllenmörser', kosten: 240, schaden: 150, takt: 2.4, weite: 6.9, form: 'kugel', flaeche: 1.9, brand: { dps: 30, dauer: 3 }, text: 'Sehr weit, sehr breit, langsam.' },
      { name: 'Atomwerfer', kosten: 560, schaden: 900, takt: 7, weite: 9.8, form: 'kugel', flaeche: 3.6, brand: { dps: 80, dauer: 4 }, atom: true, text: 'Alle paar Sekunden eine Atombombe.' },
    ],
    sonne: [
      { name: 'Flammenwerfer', kosten: 220, schaden: 14, takt: 0.12, weite: 3.4, form: 'strahl', flaeche: 0.8, brand: { dps: 30, dauer: 2 }, text: 'Dauerflamme auf kurze Distanz.' },
      { name: 'Sonnenspiegel', kosten: 470, schaden: 34, takt: 0.1, weite: 5.8, form: 'strahl', heizt: true, brand: { dps: 40, dauer: 2 }, ziel: 'staerkster', text: 'Ein Strahl, der immer heißer wird. Bossbrecher.' },
    ],
  },
  frost: {
    art: 'kaelte', name: 'Frostzirkel', zweige: ['gletscher', 'lanze'],
    stufen: [
      { name: 'Frostzirkel', kosten: 80, schaden: 8, takt: 1, weite: 3.7, form: 'pfeil', kalt: { bremse: 0.35, dauer: 2, frost: 18 }, text: 'Verlangsamt. Nach vielen Treffern friert das Ziel ein.' },
      { name: 'Eisturm', kosten: 110, schaden: 18, takt: 0.9, weite: 4.1, form: 'pfeil', kalt: { bremse: 0.45, dauer: 2.2, frost: 28 }, text: 'Stärkere Kälte.' },
    ],
    gletscher: [
      { name: 'Gletscher', kosten: 210, schaden: 22, takt: 1.1, weite: 3.9, form: 'puls', kalt: { bremse: 0.5, dauer: 1.8, frost: 26 }, text: 'Kältewelle trifft alle in Reichweite.' },
      { name: 'Kryodom', kosten: 430, schaden: 50, takt: 1, weite: 4.6, form: 'puls', kalt: { bremse: 0.65, dauer: 2, frost: 48 }, text: 'Friert ganze Gruppen ein.' },
    ],
    lanze: [
      { name: 'Eislanze', kosten: 200, schaden: 90, takt: 1.1, weite: 5.5, form: 'pfeil', kalt: { bremse: 0.5, dauer: 2, frost: 60 }, text: 'Ein harter Splitter, friert schnell ein.' },
      { name: 'Kryokanone', kosten: 440, schaden: 260, takt: 1.2, weite: 6.4, form: 'strahl', kalt: { bremse: 0.6, dauer: 2.5, frost: 110 }, linie: 0.6, text: 'Frostet eine ganze Linie fest.' },
    ],
  },
  blitz: {
    art: 'blitz', name: 'Sturmtotem', zweige: ['tesla', 'donner'],
    stufen: [
      { name: 'Sturmtotem', kosten: 110, schaden: 20, takt: 1.1, weite: 3.8, form: 'kette', ketten: 2, schock: { mehr: 0.12, dauer: 2 }, text: 'Blitz springt auf einen zweiten Gegner.' },
      { name: 'Blitzturm', kosten: 140, schaden: 38, takt: 1, weite: 4.3, form: 'kette', ketten: 3, schock: { mehr: 0.18, dauer: 2 }, text: 'Geschockte nehmen mehr Schaden.' },
    ],
    tesla: [
      { name: 'Tesla-Spule', kosten: 250, schaden: 65, takt: 0.8, weite: 4.6, form: 'kette', ketten: 5, schock: { mehr: 0.22, dauer: 2 }, text: 'Kettenblitz über fünf Gegner.' },
      { name: 'Tesla-Koloss', kosten: 520, schaden: 130, takt: 0.6, weite: 5.3, form: 'kette', ketten: 9, schock: { mehr: 0.3, dauer: 2 }, text: 'Ein Gewitter auf neun Gegner.' },
    ],
    donner: [
      { name: 'Donnerglocke', kosten: 230, schaden: 40, takt: 2.4, weite: 3.7, form: 'puls', betaeubt: { dauer: 0.9, chance: 1 }, text: 'Betäubt alle in der Nähe.' },
      { name: 'EMP-Obelisk', kosten: 480, schaden: 130, takt: 2.6, weite: 4.8, form: 'puls', betaeubt: { dauer: 1.3, chance: 1 }, schock: { mehr: 0.35, dauer: 3 }, text: 'Legt alles lahm und macht es verwundbar.' },
    ],
  },
  chaos: {
    art: 'chaos', name: 'Dunkelelfen', zweige: ['seuche', 'fluch'],
    stufen: [
      { name: 'Hexenkessel', kosten: 90, schaden: 6, takt: 1, weite: 3.9, form: 'pfeil', gift: { dps: 9, dauer: 4 }, text: 'Gift, das sich stapelt. Ignoriert Rüstung.' },
      { name: 'Giftturm', kosten: 120, schaden: 12, takt: 0.9, weite: 4.4, form: 'pfeil', gift: { dps: 18, dauer: 4 }, text: 'Stärkeres Gift.' },
    ],
    seuche: [
      { name: 'Seuchenturm', kosten: 220, schaden: 30, takt: 1.3, weite: 4.6, form: 'kugel', flaeche: 1.5, gift: { dps: 34, dauer: 5 }, text: 'Giftwolken für ganze Gruppen.' },
      { name: 'Leerenportal', kosten: 500, schaden: 90, takt: 1.5, weite: 5.1, form: 'puls', gift: { dps: 75, dauer: 5 }, sog: 0.9, text: 'Zerrt Gegner zurück und zersetzt sie.' },
    ],
    fluch: [
      { name: 'Fluchaltar', kosten: 200, schaden: 14, takt: 1.2, weite: 4.6, form: 'puls', fluch: { mehr: 0.3, dauer: 2 }, text: 'Verfluchte nehmen 30 % mehr Schaden.' },
      { name: 'Schattenauge', kosten: 450, schaden: 40, takt: 1, weite: 5.8, form: 'puls', fluch: { mehr: 0.6, dauer: 2 }, kalt: { bremse: 0.25, dauer: 1.5, frost: 0 }, gift: { dps: 25, dauer: 3 }, text: '60 % mehr Schaden, langsamer, vergiftet.' },
    ],
  },
};
export const ZWEIGNAMEN = { belagerung: 'Belagerung', dornen: 'Zerfleischen', bombe: 'Zerstörung', sonne: 'Dauerglut', gletscher: 'Kontrolle', lanze: 'Angriff', tesla: 'Kettenblitz', donner: 'Betäubung', seuche: 'Seuche', fluch: 'Fluch' };

/** Werte eines Turms: stufe 0/1 Grundform, 2/3 im Zweig. */
export const turmWerte = (linie, stufe, zweig) => (stufe < 2 ? LINIEN[linie].stufen[stufe] : LINIEN[linie][zweig][stufe - 2]);

// ---------- Gegner ----------
// ruestung: Anteil, den physischer Schaden verliert. res: Anteil je Schadensart (negativ = anfällig)
export const GEGNER = {
  goblin: { name: 'Goblin', leben: 46, tempo: 3.1, gold: 4, ruestung: 0, res: {} },
  ork: { name: 'Ork', leben: 115, tempo: 1.96, gold: 6, ruestung: 0.15, res: {} },
  schild: { name: 'Ork-Schildträger', leben: 210, tempo: 1.55, gold: 9, ruestung: 0.65, res: { blitz: -0.25 } },
  elf: { name: 'Dunkelelf', leben: 130, tempo: 2.7, gold: 8, ruestung: 0, res: { chaos: 0.65, feuer: -0.2 } },
  troll: { name: 'Troll', leben: 430, tempo: 1.42, gold: 16, ruestung: 0.2, regen: 0.035, res: { feuer: -0.35, chaos: -0.15 } },
  schamane: { name: 'Schamane', leben: 180, tempo: 1.82, gold: 14, ruestung: 0, heilt: 0.08, res: { kaelte: 0.4 } },
  haeuptling: { name: 'Häuptling Grumbasch', leben: 1500, tempo: 1.28, gold: 120, ruestung: 0.35, res: {}, boss: true, herzen: 8 },
  golem: { name: 'Runengolem', leben: 2600, tempo: 1.08, gold: 160, ruestung: 0.7, res: { kaelte: 0.5, blitz: -0.35 }, boss: true, herzen: 10 },
  koenigin: { name: 'Nachtkönigin Vyrr', leben: 2900, tempo: 1.42, gold: 220, ruestung: 0.25, res: { chaos: 0.75, feuer: -0.2 }, heilt: 0.05, boss: true, herzen: 12 },
  drachenork: { name: 'Kriegsfürst Morgax', leben: 3800, tempo: 1.15, gold: 0, ruestung: 0.5, res: { feuer: 0.5, kaelte: -0.2 }, regen: 0.006, boss: true, herzen: 20 },
};

// Jede Welle: Gruppen [Gegner, Anzahl, Abstand in Sekunden]
export const WELLEN = [
  [['ork', 8, 1.3]],
  [['goblin', 14, 0.6]],
  [['ork', 10, 1], ['goblin', 8, 0.5]],
  [['schild', 6, 1.6], ['ork', 8, 0.9]],
  [['ork', 8, 0.8], ['haeuptling', 1, 1]],
  [['elf', 12, 0.8]],
  [['troll', 4, 2.4], ['goblin', 18, 0.45]],
  [['schild', 10, 1.1], ['schamane', 3, 2]],
  [['goblin', 30, 0.3], ['elf', 8, 0.7]],
  [['schild', 8, 1], ['golem', 1, 1]],
  [['troll', 9, 1.6], ['schamane', 4, 1.5]],
  [['elf', 24, 0.5]],
  [['schild', 20, 0.7], ['schamane', 5, 1.2]],
  [['goblin', 50, 0.22], ['troll', 6, 1.5]],
  [['elf', 14, 0.6], ['koenigin', 1, 1], ['elf', 14, 0.6]],
  [['troll', 16, 1.1]],
  [['schild', 24, 0.55], ['elf', 20, 0.45]],
  [['goblin', 60, 0.2], ['schamane', 10, 0.8], ['troll', 8, 1.2]],
  [['haeuptling', 2, 4], ['golem', 2, 4], ['schild', 16, 0.6]],
  [['ork', 20, 0.4], ['drachenork', 1, 2], ['troll', 8, 1.4], ['schamane', 6, 1]],
];

export const STUFEN = [
  { name: 'Leicht', leben: 0.75, gold: 320, herzen: 25 },
  { name: 'Normal', leben: 1, gold: 260, herzen: 20 },
  { name: 'Schwer', leben: 1.3, gold: 240, herzen: 15 },
];

/** Lebensfaktor je Welle (w ab 0). */
export const wellenStaerke = (w) => 1 + w * 0.12 + w * w * 0.0105;

// ---------- Helden ----------
export const HELDEN = {
  krieger: { name: 'Krieger', titel: 'Brom Eisenfaust', art: 'physisch', schaden: 44, takt: 0.8, weite: 1.7, tempo: 4.6, bonus: ['bogen', 'blitz'], bonusText: 'Bogen- und Blitztürme +10 %', text: 'Nahkämpfer. Bremst Gegner und bricht Rüstung.',
    haelt: 0.35, faehigkeiten: [{ id: 'erdspalter', name: 'Erdspalter', warte: 16, text: 'Betäubt und trifft alles um dich.' }, { id: 'schrei', name: 'Kriegsschrei', warte: 34, text: 'Türme in der Nähe feuern 60 % schneller.' }] },
  waldlaeuferin: { name: 'Waldläuferin', titel: 'Lyra Falkenauge', art: 'physisch', schaden: 46, takt: 0.55, weite: 4.8, tempo: 4.8, bonus: ['bogen', 'chaos'], bonusText: 'Bogen- und Dunkelelfentürme +10 %', text: 'Schnelle Pfeile, die Rüstung brechen.',
    faehigkeiten: [{ id: 'pfeilregen', name: 'Pfeilregen', warte: 18, text: 'Pfeile hageln auf die dichteste Gruppe.' }, { id: 'netz', name: 'Fangnetz', warte: 24, text: 'Hält eine Gruppe fest.' }] },
  magierin: { name: 'Magierin', titel: 'Seraphine Aschenherz', art: 'feuer', schaden: 30, takt: 0.9, weite: 4.4, tempo: 4.2, bonus: ['feuer', 'frost'], bonusText: 'Feuer- und Frosttürme +10 %', text: 'Herrin über Feuer und Eis.',
    faehigkeiten: [{ id: 'meteor', name: 'Meteor', warte: 22, text: 'Riesiger Einschlag mit Brand.' }, { id: 'nova', name: 'Frostnova', warte: 20, text: 'Friert alles um dich ein.' }] },
  hexer: { name: 'Hexer', titel: 'Vael der Verstoßene', art: 'chaos', schaden: 22, takt: 0.8, weite: 4.4, tempo: 4.4, bonus: ['chaos', 'blitz'], bonusText: 'Dunkelelfen- und Blitztürme +10 %', text: 'Dunkelelf mit Gift und Sturm.',
    faehigkeiten: [{ id: 'wolke', name: 'Seuchenwolke', warte: 18, text: 'Starkes Gift auf eine Gruppe.' }, { id: 'sturm', name: 'Seelensturm', warte: 28, text: 'Blitze und Fluch in weitem Umkreis.' }] },
};
