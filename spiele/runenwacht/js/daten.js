// Zahlen und Namen der Welten und Türme. Gegner und Wellen stehen in gegner.js, die Helden in helden.js.
export * from './gegner.js';
export * from './helden.js';

export const ARTEN = {
  physisch: { name: 'Physisch', farbe: '#e8d9b0' },
  feuer: { name: 'Feuer', farbe: '#ff7a2a' },
  kaelte: { name: 'Kälte', farbe: '#7fd8ff' },
  blitz: { name: 'Blitz', farbe: '#ffe93f' },
  chaos: { name: 'Chaos', farbe: '#c46bff' },
};

// ---------- Welten ----------
// x nach rechts, z nach unten, Einheit ≈ ein Schritt. Jeder Weg beginnt links an einem Portal und endet
// mit einem Stück nach unten (+z), dort steht die Festung. Ecken werden in sim.js gerundet.
// stark/schwach: Turmlinie, deren Element in dieser Welt ±20 % Schaden macht.
export const WELTEN = [
  { id: 'erde', name: 'Wurzeltal', element: 'Erde', farbe: '#9fd46a', stark: 'bogen', schwach: 'chaos', haerte: 1,
    text: 'Der alte Steinweg durch das Hochmoor. Eine lange Schlucht mit vielen Kehren.',
    effekt: { name: 'Wurzelgriff', takt: 18, text: 'Alle 18 s packen Wurzeln die vordersten Gegner und halten sie fest.' },
    wege: [[[-20, -6], [-12.5, -6], [-12.5, 6.5], [-5, 6.5], [-5, -7.5], [6, -7.5], [6, -0.5], [0.5, -0.5], [0.5, 6.5], [12.5, 6.5], [12.5, -6.5], [19, -6.5], [19, 4]]],
    plaetze: [[-18, -3.5], [-17, -8.5], [-15.5, -3], [-15, -0.5], [-15, 2], [-15, 4.5], [-14.5, -8.5], [-12.5, 8.5], [-10, -1.5], [-10, 1.5], [-10, -4], [-9.5, 9], [-8.5, 4], [-7.5, -2.5], [-7.5, 0.5], [-7.5, -5], [-7, 9], [-7, -7.5], [-2.5, 2.5], [-2.5, -4.5], [-2.5, 0], [-2, 5], [-1, -2], [0, -5], [3, -4], [3.5, 3], [3.5, 9], [6, 4], [6, 9], [6, -9.5], [8.5, 9], [9, -5.5], [9.5, 3.5], [9.5, -3], [9.5, -0.5], [11, 9], [12.5, -8.5], [15, -9], [15.5, -3.5], [15.5, -0.5], [15.5, 2], [17.5, -9]] },
  { id: 'wasser', name: 'Frostfjord', element: 'Wasser und Eis', farbe: '#8fdcff', stark: 'feuer', schwach: 'frost', haerte: 1.05,
    text: 'Zugefrorene Arme des Meeres. Fünf lange Bahnen, die dicht nebeneinander laufen.',
    effekt: { name: 'Schneesturm', takt: 40, dauer: 8, text: 'Alle 40 s: 8 s lang sind Gegner 30 % langsamer, Türme schießen 20 % seltener.' },
    wege: [[[-20, 6], [-14.5, 6], [-14.5, -6], [-7, -6], [-7, 5.5], [1, 5.5], [1, -5.5], [9, -5.5], [9, 0], [16.5, 0], [16.5, 5]]] },
  { id: 'feuer', name: 'Aschenschlund', element: 'Feuer', farbe: '#ff8a3a', stark: 'frost', schwach: 'feuer', haerte: 1.1,
    text: 'Basaltpfade zwischen Lavaseen. Ein Zickzack mit spitzen Kehren.',
    effekt: { name: 'Eruption', takt: 22, text: 'Alle 22 s schlägt eine Lavabombe auf dem Weg ein und trifft die Gegner dort.' },
    wege: [[[-20, -7], [-10, -7], [-15, 0], [-10, 6.5], [-2, 1], [-2, -6.5], [7, -6.5], [3, 1], [8, 7], [14, 2], [13, -6], [18, -6], [18, 4.5]]] },
  { id: 'luft', name: 'Sturmzinnen', element: 'Luft und Sturm', farbe: '#ffe86a', stark: 'chaos', schwach: 'blitz', haerte: 1.12,
    text: 'Felsinseln über den Wolken. Zwei Portale, die Wege treffen sich in der Mitte.',
    effekt: { name: 'Gewitter', takt: 9, text: 'Alle 9 s trifft ein Blitz den stärksten Gegner.' },
    wege: [[[-20, -7], [-10, -7], [-10, 0], [5, 0], [5, -6.5], [12, -6.5], [12, 1], [17, 1], [17, 5]], [[-20, 7], [-10, 7], [-10, 0], [5, 0], [5, -6.5], [12, -6.5], [12, 1], [17, 1], [17, 5]]] },
  { id: 'schatten', name: 'Leerenriss', element: 'Schatten', farbe: '#c98cff', stark: 'blitz', schwach: 'bogen', haerte: 1.18,
    text: 'Wo die Welt aufreißt. Der Weg windet sich als Spirale nach innen.',
    effekt: { name: 'Finsternis', takt: 35, dauer: 9, text: 'Alle 35 s: 9 s lang sehen Türme 15 % weniger weit, Gegner geben 50 % mehr Gold.' },
    wege: [[[-20, -8], [14.5, -8], [14.5, 7.5], [-12.5, 7.5], [-12.5, -3], [2, -3], [2, 2]]] },
];

// ---------- Türme ----------
// takt: Sekunden zwischen Schüssen. form: pfeil | kugel | strahl | kette | puls
// Effekte: blutung/brand/gift {dps,dauer}, kalt {bremse,dauer,frost}, schock {mehr,dauer}, betaeubt {dauer,chance},
// bruch {anteil,dauer} (Rüstung weg), fluch {mehr,dauer}
export const LINIEN = {
  bogen: {
    art: 'physisch', name: 'Bogenschützen', zweige: ['belagerung', 'dornen'],
    rolle: 'Einzelziel, billig, schnell', gut: 'schnelle und ungepanzerte Gegner, Gefrorene (Zerschmettert)', schlecht: 'schwere Rüstung (bis zum Ausbau)', tipp: 'Der Grundstock. Früh bauen, später an Stellen mit langem Schussfeld ausbauen.',
    stufen: [
      { name: 'Schützenstand', kosten: 70, schaden: 14, takt: 0.75, weite: 4.1, form: 'pfeil', text: 'Schnelle, günstige Pfeile.' },
      { name: 'Langbogenturm', kosten: 90, schaden: 28, takt: 0.7, weite: 4.8, form: 'pfeil', text: 'Weiter und härter.' },
    ],
    belagerung: [
      { name: 'Balliste', kosten: 190, schaden: 135, takt: 1.5, weite: 6, form: 'pfeil', durch: 0.5, ziel: 'stark', text: 'Schwere Bolzen gegen den Stärksten. Schlägt halb durch Rüstung.' },
      { name: 'Railgun', kosten: 420, schaden: 520, takt: 1.9, weite: 8, form: 'strahl', durch: 1, ziel: 'stark', text: 'Ignoriert Rüstung. Trifft alles auf der Linie.', linie: 0.5 },
      { name: 'Sternenbrecher', kosten: 1150, schaden: 1700, takt: 1.9, weite: 9.5, form: 'strahl', durch: 1, ziel: 'stark', linie: 0.85, text: 'Ein Geschoss aus Sternenstahl durchschlägt alles in einer breiten Bahn.' },
    ],
    dornen: [
      { name: 'Dornenschützen', kosten: 170, schaden: 30, takt: 0.55, weite: 4.8, form: 'pfeil', blutung: { dps: 22, dauer: 3 }, bruch: { anteil: 0.5, dauer: 3 }, text: 'Bluten und Rüstung brechen.' },
      { name: 'Splitterkanone', kosten: 380, schaden: 40, takt: 0.2, weite: 5.3, form: 'pfeil', flaeche: 0.9, blutung: { dps: 45, dauer: 3 }, bruch: { anteil: 0.8, dauer: 3 }, text: 'Dauerfeuer aus Splittern, zerreißt jede Rüstung.' },
      { name: 'Weltendorn', kosten: 1000, schaden: 85, takt: 0.16, weite: 6.2, form: 'pfeil', flaeche: 1.15, blutung: { dps: 110, dauer: 3 }, bruch: { anteil: 1, dauer: 3 }, text: 'Lebende Dornen. Rüstung zählt nicht mehr, alles blutet.' },
    ],
  },
  feuer: {
    art: 'feuer', name: 'Glutmagier', zweige: ['bombe', 'sonne'],
    rolle: 'Flächenschaden und Brand', gut: 'Gruppen, Trolle (Brand stoppt die Heilung)', schlecht: 'Feuerwesen', tipp: 'An Kehren stellen, wo sich Gegner drängen. Feuer lässt Gift verpuffen.',
    stufen: [
      { name: 'Glutmagier', kosten: 100, schaden: 22, takt: 1.2, weite: 3.9, form: 'kugel', flaeche: 1.1, brand: { dps: 8, dauer: 3 }, text: 'Feuerbälle mit Flächenschaden.' },
      { name: 'Flammenturm', kosten: 130, schaden: 44, takt: 1.15, weite: 4.4, form: 'kugel', flaeche: 1.3, brand: { dps: 18, dauer: 3 }, text: 'Größere Explosion, heißerer Brand.' },
    ],
    bombe: [
      { name: 'Höllenmörser', kosten: 240, schaden: 150, takt: 2.4, weite: 6.9, form: 'kugel', flaeche: 1.9, brand: { dps: 30, dauer: 3 }, text: 'Sehr weit, sehr breit, langsam.' },
      { name: 'Atomwerfer', kosten: 560, schaden: 900, takt: 7, weite: 9.8, form: 'kugel', flaeche: 3.6, brand: { dps: 80, dauer: 4 }, atom: true, text: 'Alle paar Sekunden eine Atombombe.' },
      { name: 'Götterdämmerung', kosten: 1550, schaden: 2600, takt: 6.5, weite: 11.5, form: 'kugel', flaeche: 4.4, brand: { dps: 190, dauer: 5 }, atom: true, text: 'Reicht über die halbe Welt. Jeder Einschlag löscht eine Gruppe aus.' },
    ],
    sonne: [
      { name: 'Flammenwerfer', kosten: 220, schaden: 14, takt: 0.12, weite: 3.4, form: 'strahl', flaeche: 0.8, brand: { dps: 30, dauer: 2 }, text: 'Dauerflamme auf kurze Distanz.' },
      { name: 'Sonnenspiegel', kosten: 470, schaden: 34, takt: 0.1, weite: 5.8, form: 'strahl', heizt: true, brand: { dps: 40, dauer: 2 }, ziel: 'stark', text: 'Ein Strahl, der immer heißer wird. Bossbrecher.' },
      { name: 'Phönixherz', kosten: 1250, schaden: 80, takt: 0.1, weite: 6.8, form: 'strahl', heizt: true, flaeche: 0.9, brand: { dps: 120, dauer: 3 }, ziel: 'stark', text: 'Der Strahl brennt sich bis zum Vierfachen hoch und verbrennt auch die Nachbarn.' },
    ],
  },
  frost: {
    art: 'kaelte', name: 'Frostzirkel', zweige: ['gletscher', 'lanze'],
    rolle: 'Verlangsamen und Einfrieren', gut: 'schnelle Gegner, als Vorbereitung für Bogen und Blitz', schlecht: 'Frostwesen', tipp: 'Wenig eigener Schaden, macht aber alle anderen Türme stärker. Weit vorne bauen.',
    stufen: [
      { name: 'Frostzirkel', kosten: 80, schaden: 8, takt: 1, weite: 3.7, form: 'pfeil', kalt: { bremse: 0.35, dauer: 2, frost: 18 }, text: 'Verlangsamt. Nach vielen Treffern friert das Ziel ein.' },
      { name: 'Eisturm', kosten: 110, schaden: 18, takt: 0.9, weite: 4.1, form: 'pfeil', kalt: { bremse: 0.45, dauer: 2.2, frost: 28 }, text: 'Stärkere Kälte.' },
    ],
    gletscher: [
      { name: 'Gletscher', kosten: 210, schaden: 22, takt: 1.1, weite: 3.9, form: 'puls', kalt: { bremse: 0.5, dauer: 1.8, frost: 26 }, text: 'Kältewelle trifft alle in Reichweite.' },
      { name: 'Kryodom', kosten: 430, schaden: 50, takt: 1, weite: 4.6, form: 'puls', kalt: { bremse: 0.65, dauer: 2, frost: 48 }, text: 'Friert ganze Gruppen ein.' },
      { name: 'Ewiger Winter', kosten: 1150, schaden: 140, takt: 0.95, weite: 5.6, form: 'puls', kalt: { bremse: 0.72, dauer: 2.2, frost: 70 }, text: 'Kaum etwas bewegt sich in diesem Umkreis noch.' },
    ],
    lanze: [
      { name: 'Eislanze', kosten: 200, schaden: 90, takt: 1.1, weite: 5.5, form: 'pfeil', kalt: { bremse: 0.5, dauer: 2, frost: 60 }, text: 'Ein harter Splitter, friert schnell ein.' },
      { name: 'Kryokanone', kosten: 440, schaden: 260, takt: 1.2, weite: 6.4, form: 'strahl', kalt: { bremse: 0.6, dauer: 2.5, frost: 110 }, linie: 0.6, text: 'Frostet eine ganze Linie fest.' },
      { name: 'Nullpunkt', kosten: 1200, schaden: 780, takt: 1.15, weite: 7.6, form: 'strahl', kalt: { bremse: 0.65, dauer: 2.5, frost: 160 }, linie: 0.85, text: 'Eine Lanze aus absoluter Kälte friert eine ganze Bahn sofort ein.' },
    ],
  },
  blitz: {
    art: 'blitz', name: 'Sturmtotem', zweige: ['tesla', 'donner'],
    rolle: 'Kettenschaden und Betäubung', gut: 'Kolonnen, Gepanzerte', schlecht: 'Sturmwesen', tipp: 'Neben Frost stellen: Blitz auf Kälte betäubt und macht anderthalbfachen Schaden.',
    stufen: [
      { name: 'Sturmtotem', kosten: 110, schaden: 20, takt: 1.1, weite: 3.8, form: 'kette', ketten: 2, schock: { mehr: 0.12, dauer: 2 }, text: 'Blitz springt auf einen zweiten Gegner.' },
      { name: 'Blitzturm', kosten: 140, schaden: 38, takt: 1, weite: 4.3, form: 'kette', ketten: 3, schock: { mehr: 0.18, dauer: 2 }, text: 'Geschockte nehmen mehr Schaden.' },
    ],
    tesla: [
      { name: 'Tesla-Spule', kosten: 250, schaden: 65, takt: 0.8, weite: 4.6, form: 'kette', ketten: 5, schock: { mehr: 0.22, dauer: 2 }, text: 'Kettenblitz über fünf Gegner.' },
      { name: 'Tesla-Koloss', kosten: 520, schaden: 130, takt: 0.6, weite: 5.3, form: 'kette', ketten: 9, schock: { mehr: 0.3, dauer: 2 }, text: 'Ein Gewitter auf neun Gegner.' },
      { name: 'Himmelszorn', kosten: 1350, schaden: 300, takt: 0.55, weite: 6.2, form: 'kette', ketten: 15, schock: { mehr: 0.4, dauer: 2 }, text: 'Fünfzehn Gegner hängen an einem Blitz.' },
    ],
    donner: [
      { name: 'Donnerglocke', kosten: 230, schaden: 40, takt: 2.4, weite: 3.7, form: 'puls', betaeubt: { dauer: 0.9, chance: 1 }, text: 'Betäubt alle in der Nähe.' },
      { name: 'EMP-Obelisk', kosten: 480, schaden: 130, takt: 2.6, weite: 4.8, form: 'puls', betaeubt: { dauer: 1.3, chance: 1 }, schock: { mehr: 0.35, dauer: 3 }, text: 'Legt alles lahm und macht es verwundbar.' },
      { name: 'Weltenglocke', kosten: 1200, schaden: 420, takt: 2.4, weite: 5.8, form: 'puls', betaeubt: { dauer: 1.7, chance: 1 }, schock: { mehr: 0.5, dauer: 3 }, text: 'Ein Schlag, und das Schlachtfeld steht still.' },
    ],
  },
  chaos: {
    art: 'chaos', name: 'Dunkelelfen', zweige: ['seuche', 'fluch'],
    rolle: 'Gift und Flüche, ignoriert Rüstung', gut: 'Gepanzerte und zähe Riesen', schlecht: 'Schattenwesen', tipp: 'Gift stapelt sich bis zu sechsmal. Ein Fluchturm verstärkt alles daneben.',
    stufen: [
      { name: 'Hexenkessel', kosten: 90, schaden: 6, takt: 1, weite: 3.9, form: 'pfeil', gift: { dps: 9, dauer: 4 }, text: 'Gift, das sich stapelt. Ignoriert Rüstung.' },
      { name: 'Giftturm', kosten: 120, schaden: 12, takt: 0.9, weite: 4.4, form: 'pfeil', gift: { dps: 18, dauer: 4 }, text: 'Stärkeres Gift.' },
    ],
    seuche: [
      { name: 'Seuchenturm', kosten: 220, schaden: 30, takt: 1.3, weite: 4.6, form: 'kugel', flaeche: 1.5, gift: { dps: 34, dauer: 5 }, text: 'Giftwolken für ganze Gruppen.' },
      { name: 'Leerenportal', kosten: 500, schaden: 90, takt: 1.5, weite: 5.1, form: 'puls', gift: { dps: 75, dauer: 5 }, sog: 0.9, text: 'Zerrt Gegner zurück und zersetzt sie.' },
      { name: 'Abgrundschlund', kosten: 1300, schaden: 260, takt: 1.4, weite: 6.1, form: 'puls', gift: { dps: 190, dauer: 5 }, sog: 1.3, text: 'Der Abgrund zieht alles zurück und frisst es auf.' },
    ],
    fluch: [
      { name: 'Fluchaltar', kosten: 200, schaden: 14, takt: 1.2, weite: 4.6, form: 'puls', fluch: { mehr: 0.3, dauer: 2 }, text: 'Verfluchte nehmen 30 % mehr Schaden.' },
      { name: 'Schattenauge', kosten: 450, schaden: 40, takt: 1, weite: 5.8, form: 'puls', fluch: { mehr: 0.6, dauer: 2 }, kalt: { bremse: 0.25, dauer: 1.5, frost: 0 }, gift: { dps: 25, dauer: 3 }, text: '60 % mehr Schaden, langsamer, vergiftet.' },
      { name: 'Auge der Leere', kosten: 1180, schaden: 150, takt: 0.9, weite: 7.2, form: 'puls', fluch: { mehr: 0.9, dauer: 2 }, kalt: { bremse: 0.35, dauer: 1.5, frost: 0 }, gift: { dps: 90, dauer: 3 }, text: 'Verfluchte nehmen fast den doppelten Schaden.' },
    ],
  },
};
export const ZWEIGNAMEN = { belagerung: 'Belagerung', dornen: 'Zerfleischen', bombe: 'Zerstörung', sonne: 'Dauerglut', gletscher: 'Kontrolle', lanze: 'Angriff', tesla: 'Kettenblitz', donner: 'Betäubung', seuche: 'Seuche', fluch: 'Fluch' };

/** Höchste Ausbaustufe (0 bis 4) und wie oft man danach die Rune schleifen kann. */
export const MEISTER = 4, SCHLIFF_MAX = 6, SCHLIFF_MEHR = 0.18;
export const schliffKosten = (n) => 380 + n * 170;
export const schliffName = 'Runenschliff';

const lager = new Map();
/** Werte eines Turms: stufe 0/1 Grundform, 2 bis 4 im Zweig. schliff erhöht allen Schaden. */
export function turmWerte(linie, stufe, zweig, schliff = 0) {
  const w = stufe < 2 ? LINIEN[linie].stufen[stufe] : LINIEN[linie][zweig][stufe - 2];
  if (!schliff) return w;
  const k = linie + stufe + zweig + schliff;
  if (!lager.has(k)) {
    const f = 1 + schliff * SCHLIFF_MEHR, o = { ...w, schaden: Math.round(w.schaden * f), weite: w.weite + schliff * 0.1 };
    for (const d of ['brand', 'blutung', 'gift']) if (w[d]) o[d] = { ...w[d], dps: Math.round(w[d].dps * f) };
    lager.set(k, o);
  }
  return lager.get(k);
}

// Erklärung jeder Wirkung für das Turmblatt
export const WIRKUNGEN = {
  flaeche: ['Fläche', 'Trifft alle Gegner im Umkreis des Einschlags.'],
  linie: ['Durchschlag', 'Trifft alle Gegner auf einer geraden Linie.'],
  durch: ['Panzerbrechend', 'Ignoriert diesen Teil der Rüstung.'],
  brand: ['Brand', 'Schaden pro Sekunde. Brennende heilen sich nicht. Auf Vergiftete: Verpuffung.'],
  blutung: ['Blutung', 'Schaden pro Sekunde an der Rüstung vorbei, 30 % mehr, solange sich das Ziel bewegt.'],
  gift: ['Gift', 'Schaden pro Sekunde an der Rüstung vorbei. Stapelt sich bis zu sechsmal.'],
  kalt: ['Kälte', 'Bremst das Ziel. Genug Frost friert es ganz ein, Bosse nur kurz.'],
  bruch: ['Rüstungsbruch', 'Senkt die Rüstung, das hilft allen physischen Angriffen.'],
  schock: ['Schock', 'Das Ziel nimmt mehr Schaden aus allen Quellen.'],
  fluch: ['Fluch', 'Das Ziel nimmt mehr Schaden aus allen Quellen. Addiert sich mit Schock.'],
  betaeubt: ['Betäubung', 'Das Ziel bleibt stehen, Bosse nur ein Drittel so lang.'],
  ketten: ['Kettenblitz', 'Springt auf weitere Gegner in der Nähe, je Sprung etwas schwächer.'],
  heizt: ['Aufheizen', 'Bleibt der Strahl auf demselben Ziel, steigt der Schaden bis zum Vierfachen.'],
  sog: ['Sog', 'Zieht Gegner auf dem Weg zurück.'],
  atom: ['Atompilz', 'Riesiger Einschlag, dafür lange Ladezeit.'],
};
export const ZIELWAHL = { vorne: 'Vorderster', stark: 'Stärkster', schwach: 'Schwächster', hinten: 'Hinterster', nah: 'Nächster' };
