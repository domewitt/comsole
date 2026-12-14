// Domes Baukasten für den Planschrank (intern heißt die Figur weiter „hilde“): Jedes Gegnerblatt (Stufe 2–100) setzt sich aus kurzen, wiederverwendbaren
// Bausteinen zusammen, passend zum echten Bauplan des Gegners (Bautyp, Waffe, Panzer je Seite, Aufrichter) und zur Story
// (Halle, Prämie, Herausforderung). Eigene, frei geschriebene Sätze gibt es nur noch für die großen Momente:
// Blatt 1, Kapitelanfänge, Bosse und Legenden, Vinz Vollgas mit Krawallo, Teamtage – die stehen in src/erzaehlung.js
// und src/geschichte/kapitelNN.js und werden hier über ihre Nummer („Blatt.Satz“) geholt.
//
// Ein Blatt hat vier Zeichenschritte (src/blaetter.js), also vier Schritte Erzählung:
//   1. Auftakt: Blattnummer, Bautyp, Halle        3. Panzer: Material, offene Stellen, Aufrichter
//   2. Waffe: Typ, Stärke, Front, Heckwaffe        4. Vermerk, Prämie, Rat, Schlusswort
// Ein Schritt besteht aus mehreren Clips, getrennt mit „ | “ – der Planschrank spielt sie nacheinander ab.
// Welche Variante eines Bausteins kommt, hängt fest an der Stufe: Jedes Blatt klingt bei jedem Öffnen gleich.
// Ohne Abhängigkeiten außer den Texten, damit werkzeug/stimme/erzaehle.mjs alles zum Vertonen lesen kann.
import { ERZAEHLUNG, NACH_SIEG as SIEG_ALT, NACH_NIEDERLAGE } from './erzaehlung.js';

export { NACH_NIEDERLAGE };

const BLATT = ['', 'Blatt eins.', 'Blatt zwei.', 'Blatt drei.', 'Blatt vier.', 'Blatt fünf.', 'Blatt sechs.', 'Blatt sieben.', 'Blatt acht.', 'Blatt neun.', 'Blatt zehn.'];

// Dome ist Ingenieur: kurz, sachlich, technisch einordnen – und am Ende steht immer ein Tipp.
// Bautyp (Gegnerklasse, src/gegnerTypen.js)
const KLASSE = {
  bunker: ['Bauart: Bunker. Schwer, langsam, viel Masse.', 'Ein Bunker. Viel Panzer, wenig Tempo.'],
  doppelkopf: ['Bauart: Doppelkopf. Eine Waffe vorne, eine hinten.', 'Ein Doppelkopf. Vorne und hinten je eine Waffe.'],
  festung: ['Bauart: Festung. Rundum gepanzert, auf Ausdauer gebaut.', 'Eine Festung. So ein Bot gewinnt über die Zeit, nicht über den Schlag.'],
  flunder: ['Bauart: Flunder. Sehr flach, die Gabel liegt direkt am Boden.', 'Eine Flunder. Tiefer Schwerpunkt, er kommt unter jeden Bot.'],
  glaskanone: ['Bauart: Glaskanone. Fast die ganze Energie steckt in der Waffe.', 'Eine Glaskanone. Starke Waffe, kaum Panzer.'],
  holzfaeller: ['Bauart: Holzfäller. Langer Arm, Schlag von oben.', 'Ein Holzfäller. Große Reichweite, aber lange Pausen zwischen den Schlägen.'],
  saegewerk: ['Bauart: Kreissäger. Wenig Rückstoß, viel Schnitt.', 'Ein Kreissäger. Er arbeitet sich langsam ins Innenleben vor.'],
  schieber: ['Bauart: Bulldozer. Allrad, Gabel, viel Schub.', 'Ein Bulldozer. Er arbeitet mit Schub und mit der Bande.'],
  stehauf: ['Bauart: Stehaufmännchen. Er fährt auch auf dem Rücken weiter.', 'Große Räder oben und unten. Umwerfen bringt bei ihm nichts.'],
  werfer: ['Bauart: Katapult. Er dreht dir die Platte zu und wartet.', 'Ein Katapult. Er wartet, bis du auf seine Platte fährst.'],
  wespe: ['Bauart: Wespe. Leicht, schnell, wendig.', 'Eine Wespe. Wenig Masse, viel Tempo.'],
  zange: ['Bauart: Zange. Breit, viel Schub, sie packt von vorne.', 'Eine Zange. Von vorne packt er zu.'],
};

// Halle: nur, wenn sie etwas ändert (die Werkhalle hat keine Fallen)
const HALLE = {
  grube: ['Gekämpft wird an der Grube. Wer schiebt, kann auch so gewinnen.'],
  saegewerk: ['Im Sägewerk laufen Bodensägen. Die treffen jeden.'],
  hausbots: ['In den Ecken stehen Hausbots. Abstand halten.'],
};

// Waffe (Typ ohne Stufe: trommel2 → trommel)
const WAFFE = {
  keine: ['Keine Waffe. Nur Schub.'],
  trommel: ['Waffe: Trommel. Kompakter Rotor, kurze Reichweite, harte Treffer.', 'Eine Trommel vorne. Schwer zu kontern.'],
  vspinner: ['Waffe: Vertikalspinner. Die Scheibe schlägt von unten nach oben.', 'Ein Vertikalspinner. Er hebelt dich hoch.'],
  hspinner: ['Waffe: Horizontalspinner. Langer Balken, große Reichweite.', 'Ein Horizontalspinner. Viel Energie, aber er beschädigt sich bei jedem Treffer selbst.'],
  saege: ['Waffe: Kreissäge. Sie schneidet von oben in Deckel und Elektronik.', 'Eine Kreissäge. Kaum Rückstoß, sie bleibt dran.'],
  hammer: ['Waffe: Axt. Sie schlägt von oben, wo die Panzerung dünn ist.', 'Eine Axt. Nach jedem Schlag muss sie neu ausholen.'],
  crusher: ['Waffe: Crusher. Er muss dich von unten packen, dann drückt er durch.', 'Ein Crusher. Hat er dich gepackt, zerdrückt er das Bauteil darunter.'],
  flipper: ['Waffe: Flipper. Nach jedem Wurf muss die Druckluft nachfüllen.', 'Ein Flipper. Je länger er lädt, desto höher fliegst du.'],
};
const SCHWER = 'Höchste Stufe.';
// Front: nur der Keil wird erwähnt (Gabeln haben ohnehin nur Flunder und Bulldozer, deren Bautyp-Satz sie schon nennt)
const FRONT = { keil: 'Vorne ein Keil.' };

const MATERIAL = {
  alu: 'Panzer aus Aluminium. Mittel robust.',
  stahl: 'Panzer aus Stahl. Schwache Treffer prallen ab, dafür ist er langsamer.',
  titan: 'Panzer aus Titan. Hart wie Stahl, ohne Tempoverlust.',
  uhmw: 'Panzer aus Kunststoff. Schluckt Rückstoß, ist aber schwach gegen Schnitt.',
};
const PANZER = {
  null: ['Panzerung: keine.', 'Panzerplatten hat er keine.'],
  voll: ['Alle Seiten gepanzert, auch Akku und Steuerung.'],
  innen: ['Außen geschlossen, aber Akku und Steuerung liegen ungeschützt.'],
  seiten: ['Die Seiten sind offen.', 'Links und rechts kein Panzer.'],
  seite: ['Eine Seite ist offen.'],
  heck: ['Das Heck ist offen.', 'Hinten kein Panzer.'],
  deckel: ['Der Deckel ist offen.', 'Von oben ungeschützt.'],
  waffe: ['Die Waffe selbst ist ungepanzert.'],
};
const AUFRICHTER = {
  keiner: ['Kein Aufrichter. Auf dem Rücken ist er erledigt.', 'Ohne Aufrichter.'],
  hat: ['Er hat einen Aufrichter.'],
};

// Herausforderung des Tages (src/story.js EREIGNISSE) – Dome schreibt sie als roten Vermerk aufs Blatt
const VERMERK = {
  manuell: 'Roter Vermerk: Funkstörung. Keine Assistenz, alles von Hand.',
  lieferung: 'Roter Vermerk: Ein Ersatzteil fehlt. Ein Modul fährt eine Stufe schlechter.',
  strom: 'Roter Vermerk: Notstrom. Jeder Bot hat weniger Energie.',
  schaden: 'Roter Vermerk: Transportschaden. Eine Sektion startet angeschlagen.',
  kurz: 'Roter Vermerk: Nur neunzig Sekunden, dann entscheidet die Jury.',
  tuning: 'Roter Vermerk: Er hat nachgerüstet. Panzer und Waffe zwei Stufen stärker.',
  ueberzahl: 'Roter Vermerk: Du fährst allein gegen zwei.',
  partner: 'Roter Vermerk: Teamtag, zwei gegen zwei.',
  verbot_spinner: 'Roter Vermerk: Keine Spinner, keine Trommeln. Bau um.',
  verbot_heck: 'Roter Vermerk: Keine Heckwaffe heute.',
  verbot_panzer: 'Roter Vermerk: Leichtbau. Keine Platte über Stufe eins.',
};
// Kür der Stufe (Prämie)
const PRAEMIE = {
  finisher: 'Prämie für einen Finisher.',
  blitz: 'Prämie für ein K.o. unter fünfundvierzig Sekunden.',
  heil: 'Prämie, wenn du mit siebzig Prozent rauskommst.',
  krits: 'Prämie für drei kritische Treffer.',
  grube: 'Prämie, wenn er in der Grube landet.',
  ko: 'Prämie nur für ein K.o., nicht nach Punkten.',
  hausbot: 'Prämie für einen zerlegten Hausbot, wenn du trotzdem gewinnst.',
};
// Der Tipp zum Schluss
const RAT = {
  bunker: 'Mein Tipp: Er dreht langsam. Fahr in seine Flanke und bleib dort.',
  doppelkopf: 'Mein Tipp: Bleib an seiner Seite. Vorne und hinten wartet je eine Waffe.',
  festung: 'Mein Tipp: Wucht prallt ab. Nimm Säge, Axt oder Crusher und such die dünnste Platte.',
  flunder: 'Mein Tipp: Nie frontal, die Gabel kommt unter jeden Keil. Dreh ab und triff die Flanke.',
  glaskanone: 'Mein Tipp: Den ersten Schlag abfangen, dann sofort rein. Ein sauberer Treffer reicht.',
  holzfaeller: 'Mein Tipp: Lass ihn ausholen. Wenn die Axt unten ist, hast du Zeit für einen Treffer.',
  saegewerk: 'Mein Tipp: Nicht stehen bleiben. Kurz und hart treffen, dann wieder weg.',
  schieber: 'Mein Tipp: Nicht dagegenhalten. Weich aus und lass ihn an dir vorbeischieben.',
  stehauf: 'Mein Tipp: Umwerfen bringt nichts. Hier zählt nur echter Schaden.',
  werfer: 'Mein Tipp: Lass ihn einmal werfen. Während er nachfüllt, fährst du rein.',
  wespe: 'Mein Tipp: Nicht hinterherjagen. Stell ihn an der Bande, da wird er langsam.',
  zange: 'Mein Tipp: Nie frontal anfahren. Von der Seite kann die Zange nicht zupacken.',
};

// Die großen Momente: Satznummern aus ERZAEHLUNG. auftakt = Schritt 1 (statt Blattnummer und Bautyp),
// dazu = zusätzlich in Schritt 1, schluss = Schritt 4 (statt Vermerk, Prämie und Rat).
const MOMENTE = {
  10: { auftakt: '10.0', schluss: '10.3' },
  20: { auftakt: '20.0', schluss: '20.3' },
  30: { auftakt: '30.0', schluss: '30.3' },
  40: { auftakt: '40.0', schluss: '40.3' },
  50: { auftakt: '50.0', schluss: '50.3' },
  60: { auftakt: '60.0', schluss: '60.3' },
  70: { auftakt: '70.0', schluss: '70.3' },
  80: { auftakt: '80.0', schluss: '80.3' },
  90: { auftakt: '90.0', schluss: '90.3' },
  100: { auftakt: '100.0', dazu: '100.1', schluss: '100.3' },
  11: { auftakt: '11.0' }, 21: { auftakt: '21.0' }, 31: { auftakt: '31.0', schluss: '31.3' }, 41: { auftakt: '41.0' },
  51: { auftakt: '51.0', schluss: '51.3' }, 61: { auftakt: '61.0' }, 71: { auftakt: '71.0' }, 81: { auftakt: '81.0' }, 91: { auftakt: '91.0', dazu: '91.1' },
  6: { auftakt: '6.0', dazu: '6.2' }, 17: { auftakt: '17.0', dazu: '17.1' }, 34: { auftakt: '34.0', dazu: '34.1' },
  47: { auftakt: '47.0', dazu: '47.1' }, 63: { auftakt: '63.0', dazu: '63.1' }, 78: { auftakt: '78.0', dazu: '78.1' }, 95: { auftakt: '95.0', dazu: '95.2' },
  19: { auftakt: '19.0' }, 52: { auftakt: '52.0' }, 83: { auftakt: '83.0' },
};
const satz = (id) => { const [n, i] = id.split('.').map(Number); return ERZAEHLUNG[n][i]; };

// Nach dem ersten Sieg: an großen Momenten der eigene Satz (Blatt 1, Kapitelende, Vinz, Teamtag 83), sonst reihum einer von diesen
const SIEG_EIGEN = [1, 6, 17, 34, 47, 63, 78, 83, 95, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const SIEG = [
  'Geprüft.', 'Sauber gefahren. Geprüft.', 'Wie gezeichnet. Geprüft.', 'Ordentliche Arbeit. Geprüft.',
  'So war das gedacht. Geprüft.', 'Gut. Ab in die Schublade.', 'Das Blatt ist geprüft.',
  'Der Plan hat gehalten. Geprüft.', 'Saubere Linie gefahren. Geprüft.', 'Nächstes Blatt. Dieses ist geprüft.',
]
export const NACH_SIEG = Object.fromEntries(Array.from({ length: 100 }, (_, i) => i + 1)
  .map((n) => [n, SIEG_EIGEN.includes(n) ? SIEG_ALT[n] : SIEG[(n * 7) % SIEG.length]]));

// Feste Variante je Stufe und Baustein (salz trennt die Bausteine, damit nicht überall dieselbe Nummer kommt)
const nimm = (liste, n, salz = 0) => liste[(n * 3 + salz) % liste.length];
const typ = (waffe) => String(waffe || 'keine').replace(/\d+$/, '');
const stufe = (waffe) => +(/(\d)$/.exec(waffe || '')?.[1] || 0);

// Was Dome auf Blatt n sagt. g = Gegner aus storyKampf (name, klasse, konfig), st = storyStufe(n).
// Liefert die Schritte als Texte; Clips eines Schritts sind mit „ | “ getrennt.
export function hildeBlatt(n, g, st = {}) {
  if (n === 1 || !g) return ERZAEHLUNG[n] || [];
  const k = g.konfig || {}, p = k.panzer || {}, m = MOMENTE[n] || {}, kl = g.klasse;
  const imKapitel = ((n - 1) % 10) + 1;

  const s1 = m.auftakt ? [satz(m.auftakt)] : [BLATT[imKapitel]];
  if (m.dazu) s1.push(satz(m.dazu));
  if (!st.boss && !st.rivale && KLASSE[kl]) s1.push(nimm(KLASSE[kl], n));
  if (!st.boss && !st.rivale && HALLE[st.arena]) s1.push(nimm(HALLE[st.arena], n, 1));

  const w = typ(k.waffe);
  const s2 = [nimm(WAFFE[w] || WAFFE.keine, n, 2)];
  if (w !== 'keine' && stufe(k.waffe) >= 5) s2.push(SCHWER);
  if (FRONT[k.front] && kl !== 'flunder' && kl !== 'schieber') s2.push(FRONT[k.front]);

  const s3 = [];
  const aussen = [p.front, p.links, p.rechts, p.heck, p.deckel].map((v) => v || 0);
  const innen = [p.akku, p.steuerung].map((v) => v || 0);
  if (aussen.every((v) => !v)) s3.push(nimm(PANZER.null, n, 3));
  else {
    if (MATERIAL[k.material]) s3.push(MATERIAL[k.material]);
    const offen = [];
    if (!p.links && !p.rechts) offen.push('seiten'); else if (!p.links || !p.rechts) offen.push('seite');
    if (!p.heck) offen.push('heck');
    if (!p.deckel) offen.push('deckel');
    if (offen.length) offen.forEach((o, i) => s3.push(nimm(PANZER[o], n, 4 + i)));
    else if (innen.every((v) => v)) s3.push(PANZER.voll[0]);
    else s3.push(PANZER.innen[0]);
    if (w !== 'keine' && !p.waffe && offen.length < 3) s3.push(PANZER.waffe[0]);
  }
  if (kl !== 'stehauf' && k.chassis !== 'invertierbar') {
    s3.push(!k.aufrichter || k.aufrichter === 'keine' ? nimm(AUFRICHTER.keiner, n, 5) : AUFRICHTER.hat[0]);
  }

  let s4;
  if (m.schluss) s4 = [satz(m.schluss)];
  else {
    s4 = [];
    if (VERMERK[st.ereignis]) s4.push(VERMERK[st.ereignis]);
    if (PRAEMIE[st.kuer]) s4.push(PRAEMIE[st.kuer]);
    if (RAT[kl]) s4.push(RAT[kl]);
  }
  return [s1, s2, s3, s4].map((s) => s.join(' | '));
}

// Alles, was Dome sagen kann – zum Vertonen (werkzeug/stimme/erzaehle.mjs)
// Nach dem Kampf, wenn das Prüfblatt gestempelt ist: Dome ruft den Kampfnamen aus der Walze aus, mit einer
// aufmunternden Anrede davor ([encouraging] – [excited] war zu laut); src/planschrank.js hängt den Namen ohne Absatz an.
// Nur hier – auf den ruhigen Blättern spricht er ihn nicht.
export const NAME_AUSRUF = {
  sieg: ['[encouraging] Auf geht\'s,', '[encouraging] Zum nächsten,', '[encouraging] Nächster Kampf,', '[encouraging] Weiter geht\'s,',
    '[encouraging] Mach dich bereit,', '[encouraging] Ab in die Halle,', '[encouraging] Weiter so,'],
  niederlage: ['[encouraging] Nochmal,', '[encouraging] Gleich nochmal,', '[encouraging] Neuer Versuch,', '[encouraging] Kopf hoch und los,'],
};

export function alleHildeTexte() {
  const flach = (o) => Object.values(o).flatMap((v) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : flach(v)));
  return [...new Set([
    ...ERZAEHLUNG[1], ...Object.values(NAME_AUSRUF).flat(),
    ...Object.values(MOMENTE).flatMap((m) => [m.auftakt, m.dazu, m.schluss].filter(Boolean).map(satz)),
    ...BLATT.slice(2, 10), // Blatt eins und zehn sind immer eigene Momente (Kapitelanfang, Boss)
    ...flach({ KLASSE, HALLE, WAFFE, FRONT, MATERIAL, PANZER, AUFRICHTER, VERMERK, PRAEMIE, RAT }),
    SCHWER,
    ...Object.values(NACH_SIEG), ...NACH_NIEDERLAGE,
  ])];
}
