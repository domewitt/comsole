// Baukasten-Module: Was der Spieler wählt, was es an Energie kostet, und wie daraus ein echter Bauplan entsteht.
// Die Arena-Physik bekommt weiterhin einen vollständigen, verschraubten Bot – der Spieler sieht nur Module und Werte.
import { buildKatalog, computeStats, teilQuader, istRotor, istArm } from './model.js';
import { baue } from './bauOps.js';
import { hindernisse, zerlege, quaderAus } from './huelle.js';
import { FORMAT } from './blueprints.js';
import { ZONEN_IDS, STANDARD_PANZER, panzerEnergie, PANZER_MAX, WAFFEN_PROFIL, RESIST } from './zonen.js';
import { balance, stufenFaktor, synergieFaktor, radTempo } from './balance.js';
import { verlaufAus, grundFarbe, stilAus } from './verlauf.js';
import { bauartFuer, karosserieAnlegen, FORM_ZUR_WAFFE } from './karosserie.js';

export const KAT = buildKatalog();

// frei: Forschungsknoten, der die Option freischaltet (null = von Anfang an verfügbar)
export const SLOTS = {
  chassis: {
    name: 'Chassis', info: 'Grundform und Raddurchmesser',
    optionen: {
      standard:     { name: 'Standard',     energie: 0,  frei: null,           info: 'Ausgewogene Grundplatte mit 60-mm-Rädern.' },
      breit:        { name: 'Breit',        energie: 6,  frei: 'breit',        info: 'Kippt fast nie um, dreht dafür 15 % langsamer.' },
      flach:        { name: 'Flachbau',     energie: 8,  frei: 'flach',        info: 'Kleine Räder, sehr tiefer Schwerpunkt: Flipper und Spinner werfen ihn nur halb so hoch. Dafür langsamer.' },
      invertierbar: { name: 'Invertierbar', energie: 10, frei: 'invertierbar', info: 'Große, robuste Räder ragen oben über – fährt und kämpft auch auf dem Rücken, kein K.o. durch Umkippen.' },
    },
  },
  antrieb: {
    name: 'Antrieb', info: 'Tempo, Schub und Wendigkeit',
    optionen: {
      standard: { name: 'Standard 2WD',  energie: 8,  frei: null,     info: 'Zwei Getriebemotoren 1:21 – solide Mitte.' },
      speed1:   { name: 'Sprinter',      energie: 14, frei: 'speed1', info: 'Schnelle Übersetzung: doppeltes Tempo, weniger Kraft.' },
      speed2:   { name: 'Brushless',     energie: 22, frei: 'speed2', info: 'Bürstenlose Getriebemotoren – schnell und kräftig. Anlauf zählt fast doppelt für die Krit-Chance.' },
      kraft1:   { name: 'Allrad 4WD',    energie: 24, frei: 'kraft1', info: 'Vier Räder: doppelter Schub. Wer den Gegner an die Wand schiebt, macht Schaden; fährt auch mit einer kaputten Seite weiter.' },
      kraft2:   { name: 'Allrad Sprint', energie: 30, frei: 'kraft2', info: 'Vier schnelle Motoren – Tempo, Schub, Wandschaden und Notlauf wie beim Allrad.' },
      speed3:   { name: 'Brushless Pro', energie: 30, frei: 'speed3', info: 'Zwei Rennmotoren mit fast doppeltem Drehmoment – zieht auch einen schweren Bot mit dicker Waffe sauber weg.' },
      kraft3:   { name: 'Allrad Brushless', energie: 40, frei: 'kraft3', info: 'Vier bürstenlose Motoren: Brushless-Tempo mit Allrad-Schub, Wandschaden und Notlauf.' },
      kraft4:   { name: 'Allrad Brushless Pro', energie: 50, frei: 'kraft4', info: 'Vier Rennmotoren – der stärkste Antrieb überhaupt. Für die ganz schweren Brocken.' },
    },
  },
  material: {
    name: 'Panzerung: Material', info: 'Wie viel ein Treffer anrichtet',
    optionen: {
      alu:   { name: 'Aluminium', energie: 0,  frei: null,    info: 'Leicht, mittel robust.' },
      uhmw:  { name: 'Kunststoff', energie: 6,  frei: 'uhmw',  info: 'Zäher Kunststoff schluckt den Rückstoß: Treffer schleudern den Bot nur halb so weit. Schwach gegen Schnitt.' },
      stahl: { name: 'Stahl',     energie: 8,  frei: 'stahl', info: 'Hart: schwache Treffer prallen ab (Schwelle +60 %). Schwer – 10 % langsamer.' },
      titan: { name: 'Titan',     energie: 16, frei: 'titan', info: 'Hart wie Stahl (Abprall-Schwelle +60 %), aber ohne Tempoverlust.' },
    },
  },
  front: {
    name: 'Front', info: 'Wer kommt unter wen?',
    optionen: {
      keine: { name: 'Keine',      energie: 0, frei: null,    info: 'Nichts vorne – leichter, aber leicht zu unterfahren.' },
      kufen: { name: 'Gleitkufen', energie: 3, frei: 'kufen', info: 'Zwei Kunststoff-Skier unter dem Bot: Er bleibt nicht an Trümmern, Bodensägen oder Kanten hängen und sitzt nicht auf. Bodensägen richten 70 % weniger an. Kommt allein nicht unter den Gegner – mit einem Flipper vorne schon unter Bots ohne Front.' },
      keil:  { name: 'Keil',       energie: 6, frei: null,    info: 'Schräge Stahlfläche bis knapp über den Boden – unterfährt Gegner ohne Keil oder Gabel. Mit Flipper kommt er meist auch unter andere Keile und manchmal unter Gabeln.' },
      gabel: { name: 'Gabel',      energie: 20, frei: 'gabel', info: 'Lange, flache Zinken direkt am Boden – unterfährt jeden Gegner, auch Keile: Der verliert kurz die Bodenhaftung, dein nächster Treffer ist eher kritisch. Nur gegen eine Gabel mit Flipper zieht sie meist den Kürzeren.' },
    },
  },
  waffe: { name: 'Waffe', info: 'Hauptwaffe vorne', optionen: {} },
  heckwaffe: { name: 'Heckwaffe', info: 'Zweite Waffe hinten – kostet viel Energie, die dann woanders fehlt', optionen: {} },
  akku: {
    name: 'Akku', info: 'Wie viel Strom gleichzeitig fließen kann – zu klein für Waffe und Antrieb, und der Bot bricht ein',
    optionen: {
      klein:  { name: 'Akku S', energie: 0,  frei: null,    info: 'Leicht, 200 W Spitze. Lässt nach 60 Sekunden um ein Viertel nach. Sprint: 1 Sekunde.', watt: 200, kat: 'lipo-3s-450' },
      mittel: { name: 'Akku M', energie: 6,  frei: 'akku',  info: '380 W Spitze – trägt fast jede Waffe mit jedem Antrieb, nur große Rotoren drehen etwas gebremst hoch. Hält 150 Sekunden volle Leistung. Sprint: 1,6 Sekunden.', watt: 380, kat: 'lipo-3s-850' },
      gross:  { name: 'Akku L', energie: 12, frei: 'akku2', info: '480 W Spitze, lässt nie nach – trägt jede Kombination mit voller Kraft. Sprint: 2,5 Sekunden +40 % Tempo.', watt: 480, kat: 'lipo-4s-650' },
    },
  },
  steuerung: {
    name: 'Steuerung', info: 'Wie schnell und sauber der Bot auf deine Befehle reagiert',
    optionen: {
      basis:   { name: 'Funke Basis',  energie: 0,  frei: null,         info: 'Reagiert träge und gleicht nichts aus. Nach einem harten Treffer ist die Lenkung 0,6 Sekunden weg.', stufe: 1 },
      sport:   { name: 'Funke Sport',  energie: 5,  frei: 'steuerung2', info: 'Schnellere Regler: direkteres Ansprechen. Nach einem harten Treffer nur 0,3 Sekunden ohne Lenkung.', stufe: 2 },
      kreisel: { name: 'Kreisel-Regler', energie: 11, frei: 'steuerung3', info: 'Kreiselsensor gleicht Waffenkräfte und Treffer aus – die Lenkung fällt nie aus.', stufe: 3 },
      vektor:  { name: 'Vektor-Regler', energie: 17, frei: 'steuerung4', info: 'Regelt jedes Rad einzeln: dreht 15 % schneller und packt beim Lenken deutlich fester zu. Alles vom Kreisel-Regler inklusive.', stufe: 4 },
      renn:    { name: 'Renn-Elektronik', energie: 24, frei: 'steuerung5', info: 'Werks-Elektronik: dreht 30 % schneller, reagiert sofort und reißt selbst schwere Bots herum.', stufe: 5 },
    },
  },
  aufrichter: {
    name: 'Aufrichter', info: 'Kommt nach einem Überschlag wieder auf die Räder',
    optionen: {
      keine:     { name: 'Keiner',              energie: 0,  frei: null,          info: 'Liegt der Bot auf dem Rücken, ist er auf Glück angewiesen.' },
      hebel:     { name: 'Hebel I',     energie: 5,  frei: 'aufrichter1', stufe: 1, info: 'Langsamer Servo-Hebel: nur ein Versuch alle 6 Sekunden, und der geht jedes zweite Mal schief.' },
      doppel:    { name: 'Hebel II',    energie: 8,  frei: 'aufrichter2', stufe: 2, info: 'Zwei Hebel: reagiert schneller, der erste Versuch misslingt nur noch in 3 von 10 Fällen.' },
      pneumatik: { name: 'Pneumatik III', energie: 12, frei: 'aufrichter3', stufe: 3, info: 'Druckluft-Stoß: steht nach einer halben Sekunde wieder, Fehlversuche sind selten (14 %).' },
      katapult:  { name: 'Katapult IV', energie: 16, frei: 'aufrichter4', stufe: 4, info: 'Schnellt fast sofort zurück auf die Räder, versagt so gut wie nie (4 %) und schleudert dabei anliegende Gegner weg.' },
    },
  },
  radschutz: {
    name: 'Radschutz', info: 'Offene Räder sind die Schwachstelle jedes Bots',
    optionen: {
      keine:  { name: 'Offene Räder',     energie: 0, frei: null,         info: 'Räder liegen frei: Treffer richten dort 70 % mehr an und sind öfter kritisch.', stufe: 0 },
      kasten: { name: 'Radkästen',        energie: 5, frei: 'radschutz1', info: 'Blechkasten über jedem Rad, an der Seitenwand befestigt – Dach und kurze Schürzen. Normaler Schaden, kaum noch kritische Radtreffer.', stufe: 1 },
      voll:   { name: 'Vollverkleidung',  energie: 10, frei: 'radschutz2', info: 'Die Seite ist durchgehend geschlossen – eine Außenwand über die ganze Länge, die Räder liegen dahinter im Bot. Nur noch gut halber Schaden, keine kritischen Radtreffer – kein Rad geht verloren, solange die Verkleidung nicht lose hängt. Schwerer.', stufe: 2 },
    },
  },
  assistent: {
    name: 'Fahrassistent', info: 'Ein Bordrechner fährt mit: Er greift nur ein, solange du nicht selbst gegenlenkst. Kostet so viel Energie wie eine ausgebaute Waffe',
    optionen: {
      keine: { name: 'Ohne',             energie: 0,  frei: null,         info: 'Du fährst allein.', stufe: 0 },
      as1:   { name: 'Zielhilfe I',      energie: 36, frei: 'assistent1', info: 'Lässt du die Lenkung los und der Gegner steht ungefähr vor dir, dreht der Bot die Waffe von selbst auf ihn. Bremst und lenkt vor Grube und Bodensägen ein wenig mit.', stufe: 1 },
      as2:   { name: 'Stabilisator II',  energie: 48, frei: 'assistent2', info: 'Dazu: hilft deutlich stärker, Grube und Bodensägen auszuweichen, fängt Schleudern und Übersteuern ab, hält nach Treffern die Richtung und findet den Gegner auch seitlich.', stufe: 2 },
      as3:   { name: 'Kopilot III',      energie: 62, frei: 'assistent3', info: 'Dazu: meidet Grube und Bodensägen ganz, hält Abstand zur Bande, bremst rechtzeitig, dreht die Nase von der Wand weg und zielt rundum.', stufe: 3 },
    },
  },
  fahrwerk: {
    name: 'Fahrwerk', info: 'Stärkere Motorwicklung, weichere Reifen, steifere Aufhängung – damit ein schwerer Bot agil bleibt',
    optionen: {
      serie: { name: 'Serie',       energie: 0,  frei: null,        info: 'Motoren und Reifen ab Werk. Reicht für leichte Bots.', stufe: 0 },
      fw1:   { name: 'Sport I',     energie: 5,  frei: 'fahrwerk1', info: '+20 % Antriebsmoment, +30 % Lenkkraft, 5 % mehr Grip.', stufe: 1 },
      fw2:   { name: 'Renn II',     energie: 10, frei: 'fahrwerk2', info: '+40 % Antriebsmoment, +60 % Lenkkraft, 10 % mehr Grip.', stufe: 2 },
      fw3:   { name: 'Profi III',   energie: 16, frei: 'fahrwerk3', info: '+65 % Antriebsmoment, doppelte Lenkkraft, 15 % mehr Grip.', stufe: 3 },
      fw4:   { name: 'Werks IV',    energie: 23, frei: 'fahrwerk4', info: '+90 % Antriebsmoment, 2,4-fache Lenkkraft, 20 % mehr Grip – auch der schwerste Bot dreht wie ein leichter.', stufe: 4 },
    },
  },
  magnet: {
    name: 'Haftmagnete', info: 'Halten den Bot am Stahlboden – mehr Traktion, weniger Wegfliegen',
    optionen: {
      keine:   { name: 'Keine',          energie: 0,  frei: null,      info: 'Der Bot hält sich nur über sein Gewicht am Boden.', stufe: 0 },
      magnet1: { name: 'Haftmagnete I',  energie: 6,  frei: 'magnet1', info: '30 % mehr Traktion und Schub, Treffer schleudern 30 % weniger weit. Kostet 5 % Tempo.', stufe: 1 },
      magnet2: { name: 'Haftmagnete II', energie: 12, frei: 'magnet2', info: '60 % mehr Traktion und Schub, Treffer schleudern weniger als halb so weit. Kostet 10 % Tempo.', stufe: 2 },
    },
  },
  extras: {
    name: 'Extras', info: 'Beliebig kombinierbar', mehrfach: true,
    optionen: {
      buegel: { name: 'Rammbügel',   energie: 6, frei: 'buegel', info: 'Rohrbügel hinten: keine kritischen Treffer mehr aufs Heck, und Rückwärtsrammen macht Schaden.' },
    },
  },
};

// Waffensysteme mit drei Ausbaustufen
export const WAFFEN = {
  keine:    { name: 'Keine Waffe',        stufen: 1, info: 'Nur schieben – gewinnt über die Grube oder die Jury.' },
  vspinner: { name: 'Vertikalspinner',    stufen: 3, info: 'Scheibe schlägt von unten nach oben – wirft Gegner in die Luft.' },
  hspinner: { name: 'Horizontalspinner',  stufen: 3, info: 'Langer Balken – hohe Reichweite, enorme Energie. Unberechenbar: zieht aus der Spur, blockiert gern und beschädigt sich bei jedem Treffer selbst.' },
  trommel:  { name: 'Trommel',            stufen: 3, info: 'Kompakter Rotor vorne, robust und schwer zu kontern.' },
  flipper:  { name: 'Flipper',            stufen: 3, info: 'Pneumatischer Arm schleudert den Gegner. Leertaste halten lädt ihn auf, Loslassen wirft: je voller, desto höher – und der Aufprall tut mehr weh. Höhere Stufen speichern mehr Energie und laden schneller. Die Schaufel ist seine Front: Sie kommt unter nackte Fronten immer, unter Keil und Gabel meistens.' },
  crusher:  { name: 'Crusher',            stufen: 3, info: 'Backe sticht von oben und zerdrückt das Bauteil darunter – Rad, Platte, Waffe. Je stärker, desto dickere Panzerung kommt er durch.' },
  hammer:   { name: 'Axt',                stufen: 3, info: 'Schlägt von oben – trifft, wo die Panzerung dünn ist.' },
  saege:    { name: 'Kreissäge',          stufen: 3, info: 'Dünnes Sägeblatt schneidet von oben in Deckel und Elektronik – kaum Rückstoß.' },
};
// Finisher: Jede Waffe hat ihren eigenen Ablauf (akt) und einen Namen – unabhängig von der Waffenstufe.
// Was die beiden Kommentatoren nach dem Finisher sagen, steht in src/saetze.js (finisher_<waffe>).
// name: die Kinosequenz (Finisher scharf schalten). leicht: der Finisher im laufenden Spiel – einfach die Waffe auf den Besiegten (src/leichtFinisher.js)
export const FINISHER = {
  keine: {
    akt: 'walze', anzeige: ["Schub"], name: 'Wandtapete', worte: ["RUMMS!", "KRACH!", "DONG!"],
    leicht: { name: 'Bandencheck', worte: ["KRACH!", "RUMMS!"] },
  },
  vspinner: {
    akt: 'hoch', anzeige: ["Saltos"], name: 'Riesenrad', worte: ["ZACK!", "HUI!", "WUSCH!"],
    leicht: { name: 'Kerzenschuss', worte: ["ZACK!", "HUIII!"] },
  },
  hspinner: {
    akt: 'bande', anzeige: ["Punkte"], name: 'Flipperkugel', worte: ["PENG!", "KLONK!", "BÄNG!"],
    leicht: { name: 'Querschläger', worte: ["PENG!", "KLONK!"] },
  },
  trommel: {
    akt: 'mahlen', anzeige: ["Zerkleinert"], name: 'Fleischwolf', worte: ["RRRATSCH!", "KNIRSCH!", "MAMPF!"],
    leicht: { name: 'Purzelbaum', worte: ["HOPP!", "KLONG!", "PLUMPS!"] },
  },
  saege: {
    akt: 'schnitt', anzeige: ["Schnitt"], name: 'Kappsäge', worte: ["RRRTSCH!", "ZRRR!", "SCHNIPP!"],
    leicht: { name: 'Längsschnitt', worte: ["ZRRRT!", "SCHNAPP!"] },
  },
  flipper: {
    akt: 'raus', anzeige: ["Flughöhe"], name: 'Raketenstart', worte: ["HUI!", "FLUPP!", "WUSCH!"],
    leicht: { name: 'Über die Bande', worte: ["FLUPP!", "TSCHÜSS!", "PLUMPS!"] },
  },
  crusher: {
    akt: 'quetsch', anzeige: ["Druck"], name: 'Skorpionstich', worte: ["KNIRSCH!", "KRRK!", "QUIETSCH!"],
    leicht: { name: 'Plattmacher', worte: ["KRRK!", "KNIRSCH!", "PLATT!"] },
  },
  hammer: {
    akt: 'schlag', anzeige: ["Schlag"], name: 'Pizzaschnitt', worte: ["TSCHAK!", "HACK!", "WUMMS!"],
    leicht: { name: 'Nagelprobe', worte: ["TSCHAK!", "WUMMS!"] },
  },
};
export const finisherName = (typ) => (FINISHER[typ] || FINISHER.keine).name;

// Heckwaffen: nur Rotoren, die hinten Platz haben
// Jede Waffe passt auch ans Heck
const ROEMISCH = ['', 'I', 'II', 'III', 'IV', 'V'];
export const WAFFEN_STUFEN = 5;
export const SONDERWAFFEN = []; // Flammenwerfer und Bolzenkanone sind gestrichen
SLOTS.waffe.optionen.keine = { name: WAFFEN.keine.name, energie: 0, frei: null, info: WAFFEN.keine.info, typ: 'keine', stufe: 0 };
for (const [typ, w] of Object.entries(WAFFEN)) {
  if (typ === 'keine') continue;
  for (let st = 1; st <= WAFFEN_STUFEN; st++) {
    SLOTS.waffe.optionen[`${typ}${st}`] = {
      name: `${w.name} ${ROEMISCH[st]}`, energie: [0, 14, 24, 36, 48, 62][st] + (typ === 'hspinner' ? 2 : 0),
      frei: st === 1 ? null : `${typ}${st}`, info: w.info, typ, stufe: st,
    };
  }
}
SLOTS.heckwaffe.optionen.keine = { name: 'Keine', energie: 0, frei: null, info: 'Heck bleibt frei für Rammbügel und Aufrichter.', typ: 'keine', stufe: 0 };
export const HECK_TYPEN = Object.keys(WAFFEN).filter((t) => t !== 'keine');
for (const typ of HECK_TYPEN) {
  for (let st = 1; st <= WAFFEN_STUFEN; st++) {
    const w = SLOTS.waffe.optionen[`${typ}${st}`];
    SLOTS.heckwaffe.optionen[`${typ}${st}`] = { ...w, name: `Heck-${w.name}`, energie: w.energie + 4, frei: w.frei, info: `${w.info} Sitzt hinten – zum Treffen umdrehen.` };
  }
}
// Bauformen der Waffen: Reichweite, Gewicht und Energie bleiben gleich, aber jede Form trifft anders (WAFFEN_FORM_WIRKUNG).
// Index 0 ist die ursprüngliche Form. Gewählt wird je Slot (konfig.form.waffe / .heckwaffe). Manche Waffen haben eine fünfte Form als Verbeugung vor Arena-Klassikern.
export const WAFFEN_FORMEN = {
  vspinner: ['Schwungscheibe', 'Schlagbalken', 'Dreistern', 'Schlagring', 'Schwerscheibe'],
  hspinner: ['Balken', 'Scheibe', 'Sichel', 'Dreiflügel'],
  trommel:  ['Zahntrommel', 'Eierschläger', 'Schaufelrad', 'Nockenwalze'],
  saege:    ['Kreissäge', 'Hakenzahn', 'Trennscheibe', 'Wellenschliff'],
  flipper:  ['Schaufel', 'Baggerschaufel', 'Rundschaufel', 'Gabel', 'Klassiker'],
  crusher:  ['Wangenarm', 'Hydraulik', 'Fachwerk', 'Doppeldorn', 'Stachel'],
  hammer:   ['Axt', 'Vorschlaghammer', 'Eispickel', 'Doppelaxt', 'Morgenstern'],
};
export const waffenForm = (k, slot = 'waffe') => {
  const formen = WAFFEN_FORMEN[SLOTS[slot]?.optionen[k?.[slot]]?.typ] || [''];
  return Math.max(0, Math.min(formen.length - 1, Math.round(+k?.form?.[slot] || 0)));
};
// Wirkung der Bauformen: Jede Form ist ein Seitenschritt, keine Verbesserung – Index 0 ist neutral.
//   oft/hart: Bild in der Garage, −2 … +2 (trifft öfter/sicherer · trifft härter)
//   takt: Pause zwischen zwei Treffern (< 1 = öfter)      wucht: Schaden je Treffer (Rotor: Anteil der Energie je Biss)
//   speicher: Schwungmasse des Rotors (mehr Energie, länger zum Hochdrehen)      anlauf: Motorkraft beim Hochdrehen
//   halt: wie viel Drehzahl der eigene Rotor bei harten Treffern verliert      stoss: wie weit der Gegner fliegt
//   krit: Chance auf kritische Treffer      selbst: Selbstschaden und Rückschlag-Risiko
//   fehl: Chance, dass ein Schlag abrutscht (dann nur ABRUTSCH des Schadens)      streu: Schaden schwankt um ± diesen Anteil
//   durch: zusätzlicher Durchschlag ins Innenleben      rad: Schaden auf die Rad-Seiten
//   dreh: dreht den Gegner beim Treffer weg      haken: Chance, dass sich die Säge festhakt und den Gegner heranzieht
//   lenk: Sekunden, die der Gegner nach einem Treffer nicht lenken kann
//   zone: Fangbereich (m) von Flipper und Crusher      hoehe/weite/laden: Wurf und Ladezeit des Flippers
//   biss/griff/stich: Druck, Haltedauer und Zeit bis zum Stich des Crushers
export const ABRUTSCH = 0.3;
const FORM_NEUTRAL = { oft: 0, hart: 0, takt: 1, wucht: 1, speicher: 1, anlauf: 1, halt: 1, stoss: 1, krit: 1, selbst: 1, fehl: 0, streu: 0, durch: 0, rad: 1, dreh: 0, haken: 0, lenk: 0, zone: 0, hoehe: 1, weite: 1, laden: 1, biss: 1, griff: 1, stich: 1, eigen: '' };
export const WAFFEN_FORM_WIRKUNG = {
  vspinner: [
    {},
    { oft: -1, hart: 2, takt: 1.35, wucht: 1.35, stoss: 1.2, fehl: 0.08, eigen: 'Zwei Schlagkanten: seltener, aber tiefer Biss, wirft höher. Rutscht bei schräger Anfahrt öfter ab.' },
    { oft: 1, hart: -1, takt: 0.85, wucht: 0.95, speicher: 0.9, anlauf: 1.3, eigen: 'Drei Zähne, wenig Masse: nach jedem Treffer schnell wieder auf Drehzahl.' },
    { oft: -1, hart: 1, speicher: 1.15, anlauf: 0.95, krit: 1.25, eigen: 'Masse ganz außen: braucht lange zum Hochdrehen, schlägt mit voller Drehzahl am härtesten zu.' },
    { oft: 0, hart: 0, speicher: 1.1, anlauf: 0.9, halt: 0.5, wucht: 1.05, stoss: 0.85, eigen: 'Schwer und rund: verliert bei Treffern kaum Drehzahl, wirft dafür flacher.' },
  ],
  hspinner: [
    {},
    { oft: 1, hart: -1, takt: 0.8, wucht: 0.88, selbst: 0.5, eigen: 'Glatter Rand: trifft öfter und weicher, schont den eigenen Rotor.' },
    { oft: 0, hart: -1, wucht: 0.95, dreh: 7, eigen: 'Gebogene Klinge: dreht den Gegner beim Treffer weg – gut, um ihn Richtung Grube oder Wand zu schicken.' },
    { oft: 1, hart: 0, takt: 0.88, wucht: 0.93, selbst: 0.8, eigen: 'Drei Flügel: etwas öfter, etwas weicher als der Balken.' },
  ],
  trommel: [
    {},
    { oft: -1, hart: 2, takt: 1.3, wucht: 1.25, krit: 1.15, selbst: 1.3, eigen: 'Zwei Schlagbügel: wenige, tiefe Treffer. Prellt dafür öfter zurück.' },
    { oft: 0, hart: -1, wucht: 0.85, stoss: 1.45, eigen: 'Schaufeln: wirft den Gegner hoch, statt ihn zu zerlegen.' },
    { oft: 2, hart: -2, takt: 0.75, wucht: 0.8, stoss: 0.6, selbst: 0.6, eigen: 'Viele kleine Nocken: ständiges Rattern, kaum Rückstoß – bleibt am Gegner dran.' },
  ],
  saege: [
    {},
    { oft: 1, hart: -1, wucht: 0.95, selbst: 1.3, haken: 0.22, eigen: 'Hakenzähne: hakt sich ab und zu fest und zieht den Gegner heran. Reißt dabei auch am eigenen Bot.' },
    { oft: 0, hart: -1, wucht: 0.85, durch: 0.12, eigen: 'Schleifscheibe ohne Zähne: schneidet langsamer, kommt aber besser durch die Panzerung ins Innenleben.' },
    { oft: 0, hart: 0, wucht: 0.9, rad: 1.45, eigen: 'Wellenschliff: frisst sich in Räder und Gummi, schwächer gegen Platten.' },
  ],
  flipper: [
    {},
    { oft: -1, hart: 1, hoehe: 1.15, laden: 1.12, eigen: 'Tiefe Schaufel: wirft höher, lädt etwas langsamer.' },
    { oft: 1, hart: -1, zone: 0.006, hoehe: 0.9, eigen: 'Runde Schaufel: fängt den Gegner sicherer, wirft etwas flacher.' },
    { oft: 2, hart: -1, zone: 0.012, hoehe: 0.75, eigen: 'Gabel: kommt leicht unter den Gegner, der Wurf ist weniger sauber.' },
    { oft: -2, hart: 2, hoehe: 1.2, weite: 1.35, laden: 1.25, eigen: 'Großer Klassiker: wirft am höchsten und weitesten, lädt am langsamsten.' },
  ],
  crusher: [
    {},
    { oft: -1, hart: 1, biss: 1.15, stich: 1.1, eigen: 'Hydraulik: drückt fester, braucht aber länger bis zum Stich – der Gegner hat mehr Zeit, sich loszureißen.' },
    { oft: 1, hart: -1, biss: 0.88, stich: 0.8, eigen: 'Leichtes Fachwerk: sticht schneller zu, drückt schwächer.' },
    { oft: 2, hart: -1, zone: 0.015, biss: 0.8, eigen: 'Zwei Dorne: packt sicher, verteilt den Druck aber auf zwei Stellen.' },
    { oft: -2, hart: 2, biss: 1.3, griff: 0.85, eigen: 'Einzelner Stachel: kommt durch dicke Panzerung, hält aber kürzer fest.' },
  ],
  hammer: [
    {},
    { oft: 0, hart: -1, wucht: 0.85, stoss: 1.2, lenk: 0.6, eigen: 'Stumpfer Hammer: kommt kaum durch, aber der Gegner kann nach einem Treffer kurz nicht lenken.' },
    { oft: -1, hart: 2, wucht: 1.25, durch: 0.12, fehl: 0.2, eigen: 'Spitze: schlägt durch bis ins Innenleben, rutscht aber öfter ab.' },
    { oft: 2, hart: -1, takt: 0.7, wucht: 0.85, eigen: 'Zwei Schneiden: holt schneller wieder aus, der einzelne Hieb ist schwächer.' },
    { oft: 0, hart: 1, streu: 0.45, krit: 1.3, eigen: 'Morgenstern: mal ein Streifschuss, mal ein Volltreffer – unberechenbar.' },
  ],
};
// Ausprägung (2026-12-11): Die Abweichungen der Bauformen vom Neutralwert zählen balance.teile.formStaerke-fach (1 = wie
// eingetragen). Faktoren wachsen um ihren Abstand zu 1, Zuschläge (fehl, streu, durch …) werden malgenommen.
const FORM_MAL = ['takt', 'wucht', 'speicher', 'anlauf', 'halt', 'stoss', 'krit', 'selbst', 'rad', 'hoehe', 'weite', 'laden', 'biss', 'griff', 'stich'];
const FORM_PLUS = ['fehl', 'streu', 'durch', 'dreh', 'haken', 'lenk', 'zone'];
export const formWirkung = (typ, i = 0) => {
  const roh = { ...FORM_NEUTRAL, ...(WAFFEN_FORM_WIRKUNG[typ]?.[Math.round(+i || 0)] || {}) }, f = balance.teile.formStaerke ?? 1;
  for (const k of FORM_MAL) roh[k] = Math.max(0.3, 1 + (roh[k] - 1) * f);
  for (const k of FORM_PLUS) roh[k] *= f;
  roh.fehl = Math.min(roh.fehl, 0.4);
  return roh;
};
// Bauformen des Keils (konfig.form.front), vom flachen Auffahrkeil bis zum Schild, der höher ist als der Bot.
// Seit 2026-12-11 hat jede Form einen kleinen Nebeneffekt (Gewicht und Energie bleiben gleich):
//   unter: Chance zu unterfahren ×   hub: so viel höher hebt er den Unterfahrenen an   dreh: dreht ihn dabei weg (rad/s)
//   ramm: so viel stärker prallt der Gegner beim Zusammenstoß von der Front ab   schutz: Schaden auf die Front ×
export const KEIL_FORMEN = ['Auffahrkeil', 'Schaufel', 'Pflug', 'Rammkeil', 'Schild'];
export const KEIL_WIRKUNG = [
  { unter: 1.1, eigen: 'Flach und lang: kommt am sichersten unter den Gegner.' },
  { unter: 1, hub: 1.5, eigen: 'Hebt den Unterfahrenen deutlich höher an – er kippt leichter.' },
  { unter: 0.95, dreh: 5, eigen: 'Schiebt den Gegner beim Unterfahren zur Seite und dreht ihn weg – gut Richtung Wand oder Grube.' },
  { unter: 0.9, ramm: 1.4, eigen: 'Steil und hart: Wer frontal hineinfährt, prallt weit zurück. Kommt etwas schlechter drunter.' },
  { unter: 0.7, schutz: 0.7, eigen: 'Hohe Platte: fängt Treffer auf die Front ab, kommt aber deutlich schlechter unter den Gegner.' },
];
export const keilForm = (k) => Math.max(0, Math.min(KEIL_FORMEN.length - 1, Math.round(+k?.form?.front || 0)));
// Botform (konfig.form.rumpf): der Körper des Bots – Grundriss, Dachlinie und Anbauten (karosserie.js) und dazu ein Tausch von
// Stärken und Schwächen. waffen: Hauptwaffen, neben denen die Form Platz hat. Ohne Wahl gilt die Form, die zur Waffe gehört.
//   tempo, wende, motorMal, grip, stoss, hub, radSchaden: Faktoren wie bei den Reifen   abprall: Schwelle für abprallende Treffer ×
//   ramm: Rückstoß des Gegners beim Aufprall auf die Front ×   schutz: Schaden auf die Front ×
export const BOT_FORMEN = {
  pfeil: { name: 'Pfeil', satz: 'Spitze Nase, breites Heck', waffen: ['hspinner', 'vspinner', 'saege'], tempo: 1.06, wende: 1.04, stoss: 1.12 },
  nashorn: { name: 'Nashorn', satz: 'Schmaler Kopf, hoher Rückenkamm', waffen: ['vspinner', 'saege', 'trommel'], ramm: 1.2, schutz: 0.92, wende: 0.94 },
  bulldogge: { name: 'Bulldogge', satz: 'Breite Brust, schmale Hüfte', waffen: ['trommel', 'flipper', 'hammer', 'crusher'], grip: 1.08, schutz: 0.93, tempo: 0.95 },
  rampe: { name: 'Rampe', satz: 'Vorn flach, hinten hoch', waffen: ['flipper'], hub: 0.85, motorMal: 1.06, schutz: 1.08 },
  kaefer: { name: 'Käfer', satz: 'Gewölbter Schuppenpanzer', waffen: ['crusher', 'hspinner', 'trommel', 'hammer', 'flipper'], abprall: 1.25, stoss: 0.95, tempo: 0.95 },
  amboss: { name: 'Amboss', satz: 'Schwere Enden, schmale Taille', waffen: ['hammer', 'crusher', 'vspinner', 'trommel'], stoss: 0.86, hub: 0.92, wende: 0.92 },
  rennboot: { name: 'Rennboot', satz: 'Schlanker Tropfen mit Kiel', waffen: ['saege', 'hspinner'], wende: 1.08, tempo: 1.03, abprall: 0.8 },
  eisbrecher: { name: 'Eisbrecher', satz: 'Spitzer Bug, gerade Bordwand', waffen: ['keine', 'hammer', 'vspinner', 'hspinner'], ramm: 1.3, radSchaden: 0.9, wende: 0.95 },
};
// Ohne klassische Waffe (nur Panzer, Ramme, Flammenwerfer, Kanone) geht jede Form
export const formenFuer = (k) => { const t = waffenTyp(k); return Object.keys(BOT_FORMEN).filter((id) => !FORM_ZUR_WAFFE[t] || BOT_FORMEN[id].waffen.includes(t)); };
export const passendeForm = (k) => FORM_ZUR_WAFFE[waffenTyp(k)] || 'eisbrecher';
export const botForm = (k) => (formenFuer(k).includes(k.form?.rumpf) ? k.form.rumpf : passendeForm(k));
// Wirkung einer Botform als kurze Liste [{ text, gut }]
const FORM_WORTE = { tempo: ['Tempo'], wende: ['Drehen'], motorMal: ['Anzug'], grip: ['Schub'], abprall: ['Abprall'], ramm: ['Rammstoß'], stoss: ['Rückstoß', 1], hub: ['Aushebeln', 1], radSchaden: ['Radschaden', 1], schutz: ['Frontschaden', 1] };
export const formEigenschaften = (id) => Object.entries(FORM_WORTE).filter(([s]) => BOT_FORMEN[id][s] && BOT_FORMEN[id][s] !== 1).map(([s, [wort, kleiner]]) => {
  const w = BOT_FORMEN[id][s], p = Math.round((w - 1) * 100);
  return { text: `${p > 0 ? '+' : '−'}${Math.abs(p)} % ${wort}`, gut: (w > 1) !== !!kleiner };
}).sort((a, b) => b.gut - a.gut);
// Bauformen der Reifen (konfig.form.rad). Durchmesser, Breite und Energie bleiben gleich; seit 2026-12-11 hat jede Form
// einen kleinen Nebeneffekt – ein Tausch, keine Verbesserung (Faktoren auf grip, tempo, wende, motorMal, radSchaden, stoss, kippen)
export const RAD_FORMEN = ['Profil', 'Stollen', 'Slick', 'Vollgummi', 'Speiche', 'Walzenrad'];
export const RAD_WIRKUNG = [
  { eigen: 'Der Allrounder – ausgeglichen.' },
  { grip: 1.15, wende: 0.9, tempo: 0.96, eigen: 'Beißt sich fest: schiebt stärker, lenkt aber zäher und ist etwas langsamer.' },
  { grip: 0.85, tempo: 1.07, stoss: 1.15, eigen: 'Schnell auf der Geraden, rutscht aber beim Schieben und fliegt nach Treffern weiter.' },
  { radSchaden: 0.75, tempo: 0.95, stoss: 0.9, eigen: 'Massiv: die Räder halten viel aus, der Bot steht fester, ist aber etwas träger.' },
  { motorMal: 1.1, wende: 1.08, radSchaden: 1.3, eigen: 'Leicht: zieht schneller an und dreht flinker, die Räder gehen aber schneller kaputt.' },
  { grip: 1.08, wende: 0.88, kippen: 0.8, eigen: 'Breite Walze: kippt schwer und hat guten Halt, dreht dafür behäbig.' },
];
// Bauformen der Felgen (konfig.form.felge): eigene Felge auf beiden Radflanken, unabhängig vom Reifen. 0 = die Felge des Reifens.
export const FELGEN_FORMEN = ['Zum Reifen', 'Vollscheibe', 'Fünfspeiche', 'Dreispeiche', 'Stern', 'Lochfelge', 'Turbine', 'Vielspeiche', 'Kreuz'];
export const felgeForm = (k) => Math.max(0, Math.min(FELGEN_FORMEN.length - 1, Math.round(+k?.form?.felge || 0)));
export const radForm = (k) => Math.max(0, Math.min(RAD_FORMEN.length - 1, Math.round(+k?.form?.rad || 0)));

// Lackierung je Bauteil (aussehen.teile[gruppe] = '#rrggbb'). Ohne Eintrag gilt der Standard: Panzerbleche in der Lackfarbe,
// Front und Waffen im Akzent, der Rest im Ton seines Werkstoffs. Eine gewählte Farbe lackiert auch dünne, sonst blanke Bleche.
export const TEIL_LACK = {
  waende:     { name: 'Seitenwände',   test: /^wand-/, standard: 'farbe' },
  deckel:     { name: 'Deckel',        test: /^deckel/, standard: 'farbe' },
  stirn:      { name: 'Stirn & Heck',  test: /^(stirn|heckplatte)/, standard: 'farbe' },
  radschutz:  { name: 'Radschutz',     test: /^radschutz-/, standard: 'farbe' },
  front:      { name: 'Front',         test: /^(keil|gabel|kufe)/, standard: 'akzent' },
  waffe:      { name: 'Waffe',         test: /^(rotor|flipper|backe|axt|unterbacke)$/, standard: 'akzent' },
  heckwaffe:  { name: 'Heckwaffe',     test: /^(rotor|flipper|backe|axt)-h$/, standard: 'akzent' },
  traeger:    { name: 'Waffenträger',  test: /^(traeger|turm|ausleger)/, standard: '#9aa0a8' },
  grund:      { name: 'Bodenplatte',   test: /^grund$/, standard: '#9aa0a8' },
  reifen:     { name: 'Reifen',        test: /^rad-/, standard: '#17181a' },
  felgen:     { name: 'Felgen',        test: /^rad-/, standard: '#d5d9de' },
  buegel:     { name: 'Rammbügel',     test: /^buegel$/, standard: 'akzent' },
  aufrichter: { name: 'Aufrichter',    test: /^aufrichter$/, standard: '#2b2d31' },
  magnet:     { name: 'Magnete',       test: /^magnet-/, standard: '#b3261e' },
  // Nur Teile der Waffe bzw. des Rads (eigene Felder am Bauteil, keine Verläufe): Schneiden, Zähne, Klingen – und die Naben
  zaehne:     { name: 'Zähne & Klingen', test: /^(rotor|flipper|backe|axt|unterbacke)(-h)?$/, standard: '#2f3338' },
  nabe:       { name: 'Naben',         test: /^(rotor(-h)?|rad-.*)$/, standard: '#b9bec6' },
  innen:      { name: 'Innenleben',    test: /^(akku|empfaenger|schalter|regler-|tank|waffenmotor)/, standard: '#3a3f47' },
};
// Welche Farbe eine Gruppe gerade hat (für die Farbwahl)
export const teilLackFarbe = (aussehen = {}, gruppe) => {
  const g = TEIL_LACK[gruppe], eigen = aussehen.teile?.[gruppe];
  if (eigen) return eigen;
  return g.standard === 'farbe' ? (grundFarbe(aussehen.farbe) ? aussehen.farbe : '#e63946') : g.standard === 'akzent' ? (grundFarbe(aussehen.akzent) ? aussehen.akzent : '#ffb703') : g.standard;
};

// Früher vertrugen Flipper und Axt keine Heckwaffe – jetzt geht jede Kombination, das Chassis wird dafür länger
export const OHNE_HECKWAFFE = [];

// Übersetzung des Antriebs: −2 = ganz auf Wendigkeit, +2 = ganz auf Tempo. Kostet nichts – es ist ein Tausch.
export const UEBERSETZUNG_NAMEN = { '-2': 'Wendig', '-1': 'Eher wendig', 0: 'Ausgewogen', 1: 'Eher schnell', 2: 'Schnell' };
export function fahrwerk(u = 0) {
  u = Math.max(-2, Math.min(2, Math.round(u) || 0));
  return {
    stufe: u,
    tempo: u > 0 ? 1 + 0.15 * u : 1 + 0.11 * u,   // Höchsttempo geradeaus
    wende: u > 0 ? 1 - 0.1 * u : 1 - 0.2 * u,     // Drehtempo
    kraft: 1 - 0.08 * u,                          // Anzug und Schub
  };
}

// Deko: nur Grundformen (Quader, Zylinder, Kugel …) und Tattoos. Grundformen sitzen oben auf dem Deckel, vorne, hinten, an den
// Seiten oder direkt an Rädern und Waffe (drehen dann mit); Tattoos sind Aufkleber mit eigenem Text oder Bild.
// Aussehen: meshes.js (grundformObjekt, anbauFormen, tattooTextur)
export const DEKO_ORTE = {
  oben:   { name: 'Oben',   symbol: 'ort-oben', info: 'Steht auf dem Deckel – frei verschiebbar.' },
  vorne:  { name: 'Vorne',  symbol: 'ort-vorne', info: 'Hängt an der Stirnseite – zeigt dem Gegner, was ihn erwartet.' },
  hinten: { name: 'Heck',   symbol: 'ort-hinten', info: 'Sitzt hinten am Chassis.' },
  seite:  { name: 'Seiten', symbol: 'ort-seite', info: 'Hängt an den Seitenwänden, wahlweise auf beiden Seiten gespiegelt.' },
  rad:    { name: 'Räder',  symbol: 'ort-rad', info: 'Grundformen auf der Radflanke – sitzen auf jedem Rad und drehen mit.' },
  waffe:  { name: 'Waffe',  symbol: 'ort-waffe', info: 'Grundformen direkt an der Waffe – drehen und schlagen mit. „Anzahl“ verteilt Kopien rundum (Zähne, Klingen, Flügel).' },
  tattoo: { name: 'Tattoos', symbol: 'tattoo', info: 'Aufkleber mit eigenem Text oder eigenem Bild (PNG), auf jeder Fläche.' },
  farben: { name: 'Farben', symbol: 'farbe', info: 'Jedes Bauteil in eigener Farbe – „Standard“ nimmt wieder Lackfarbe, Akzent oder den Werkstoff.' },
};
export const ZIER = {
  // Tattoo
  tattoo:    { ort: 'tattoo', name: 'Tattoo',           farbe: '#f5f5f0', info: 'Text und Motiv', text: true },
};

// Grundformen zum exakten Nachbauen: an Oben, Vorne, Heck und Seiten, mit Maßen in mm, Lage und Drehung in drei Achsen.
// Im Kampf halten sie wie jede Deko, solange ihr Träger hält: Sie fliegen erst mit der Sektion ab, an der sie hängen (bot.js).
export const GRUNDFORMEN = {
  'form-quader':      { name: 'Quader',       info: 'Kiste, Platte, Leiste', mass: [40, 20, 40] },
  'form-zylinder':    { name: 'Zylinder',     info: 'Scheibe, Säule, Rohr',   mass: [30, 30, 30] },
  'form-kugel':       { name: 'Kugel',        info: 'Auch als Ei/Linse',      mass: [30, 30, 30] },
  'form-halbkugel':   { name: 'Halbkugel',    info: 'Kuppel, Beule',          mass: [40, 20, 40] },
  'form-keil':        { name: 'Keil',         info: 'Steigt nach hinten an',  mass: [40, 20, 40] },
  'form-kegel':       { name: 'Kegel',        info: 'Spitze, Dorn',           mass: [20, 40, 20] },
  'form-pyramide':    { name: 'Pyramide',     info: 'Quadratische Spitze',    mass: [30, 30, 30] },
  'form-prisma':      { name: 'Dachprisma',   info: 'Dreieck, Giebel',        mass: [40, 20, 40] },
  'form-halbzylinder':{ name: 'Halbzylinder', info: 'Wulst, Bogen',           mass: [40, 20, 40] },
  'form-ring':        { name: 'Ring',         info: 'Torus, Reifen, Öse',     mass: [40, 10, 40] },
};
for (const [id, f] of Object.entries(GRUNDFORMEN)) ZIER[id] = { ort: 'oben', name: f.name, farbe: '#c9ced6', info: f.info, grundform: true };
export const GRUNDFORM_ORTE = ['oben', 'vorne', 'hinten', 'seite'];
// Grundformen, die an Waffe oder Rädern sitzen und mitdrehen (Anbau): u = Abstand von der Achse (bei Armen: quer), v = Versatz entlang
// der Achse bzw. von der Radflanke weg (Arme: längs), n = Winkel in Grad (Arme: Höhe), anzahl = Kopien gleichmäßig rundum
export const ANBAU_ORTE = ['waffe', 'rad'];
export const ANBAU_WAFFE = { haupt: 'Hauptwaffe', heck: 'Heckwaffe', beide: 'Beide' };
export const GRUNDFORM_FINISH = { glanz: 'Lack', matt: 'Matt', metall: 'Metall' };

// Tattoos: Schriften (Google Fonts, in index.html geladen), Motive und Flächen
export const TATTOO_SCHRIFTEN = {
  block:     { name: 'Block',      css: '"Anton", Impact, "Arial Black", sans-serif' },
  schablone: { name: 'Schablone',  css: '"Black Ops One", Impact, sans-serif' },
  marker:    { name: 'Graffiti',   css: '"Permanent Marker", "Marker Felt", cursive' },
  gotisch:   { name: 'Gotisch',    css: '"Pirata One", "Old English Text MT", serif' },
  comic:     { name: 'Comic',      css: '"Bangers", Impact, sans-serif' },
  pinsel:    { name: 'Pinsel',     css: '"Kaushan Script", "Brush Script MT", cursive' },
  renn:      { name: 'Rennsport',  css: '"Russo One", "Arial Black", sans-serif', kursiv: true },
};
export const TATTOO_MOTIVE = {
  keins: 'Kein Motiv', blitz: 'Blitz', flamme: 'Flamme', herz: 'Herz', stern: 'Stern', schaedel: 'Totenkopf',
  zielscheibe: 'Zielscheibe', krone: 'Krone', flammen: 'Hot-Rod-Flammen', streifen: 'Rennstreifen', karo: 'Zielflagge',
};
// Alte Bots (Spielstand, Hangar, Bot-Dateien): Was keine Grundform und kein Tattoo ist (Augen, Schnurrbart, Radschmuck,
// Waffenlack …), gibt es nicht mehr und fliegt aus der Deko
export function nurErlaubteDeko(k) {
  if (Array.isArray(k?.deko)) k.deko = k.deko.filter((d) => ZIER[d?.typ]);
  return k;
}
export const dekoOrt = (d) => (ZIER[d?.typ]?.grundform ? (GRUNDFORM_ORTE.includes(d.ort) || ANBAU_ORTE.includes(d.ort) ? d.ort : 'oben') : ZIER[d?.typ]?.ort || 'oben');

// Bauteile, auf die ein Tattoo geklebt werden kann. Ältere Tattoos hatten eine „Fläche“ – die wird hier übersetzt.
export const TATTOO_TEILE = {
  seiten:      { name: 'Beide Seitenwände', u: 'Vorne – hinten', v: 'Höhe', blick: 'seite' },
  'seite-r':   { name: 'Seitenwand rechts', u: 'Vorne – hinten', v: 'Höhe', blick: 'seite' },
  'seite-l':   { name: 'Seitenwand links',  u: 'Vorne – hinten', v: 'Höhe', blick: 'links' },
  deckel:      { name: 'Deckel',            u: 'Links – rechts', v: 'Vorne – hinten', blick: 'oben' },
  keil:        { name: 'Keil',              u: 'Links – rechts', v: 'Unten – oben', blick: 'vorne' },
  'keil-r':    { name: 'Keil rechts',       u: 'Links – rechts', v: 'Unten – oben', blick: 'vorne' },
  'keil-l':    { name: 'Keil links',        u: 'Links – rechts', v: 'Unten – oben', blick: 'vorne' },
  heck:        { name: 'Heckplatte',        u: 'Links – rechts', v: 'Höhe', blick: 'hinten' },
  radschutz:   { name: 'Radschutz',         u: 'Vorne – hinten', v: 'Höhe', blick: 'seite' },
  gabel:       { name: 'Gabelträger',       u: 'Links – rechts', v: 'Höhe', blick: 'vorne' },
  waffe:       { name: 'Waffe',             u: 'Quer', v: 'Längs', blick: 'waffe' },
  heckwaffe:   { name: 'Heckwaffe',         u: 'Quer', v: 'Längs', blick: 'hinten' },
  // Eine bestimmte Grundform (d.form = deren Kennung uid), auf einer ihrer Seiten (d.richtung)
  form:        { name: 'Grundform',         u: 'Quer', v: 'Längs', blick: 'oben' },
};
// Seiten einer Grundform, auf die ein Tattoo geklebt werden kann (bezogen auf die Form selbst: „Oberseite“ zeigt von der Fläche weg)
export const FORM_SEITEN = { oben: 'Oberseite', vorne: 'Vorne', hinten: 'Hinten', rechts: 'Rechts', links: 'Links' };
export const neueFormId = () => Math.random().toString(36).slice(2, 8);
const ALTE_FLAECHE = { seiten: 'seiten', rechts: 'seite-r', links: 'seite-l', oben: 'deckel', vorne: 'keil', hinten: 'heck' };
export const tattooTeil = (d) => (TATTOO_TEILE[d.teil] ? d.teil : ALTE_FLAECHE[d.flaeche] || 'seiten');
// Welche Teile des Bauplans gehören zu einem Tattoo-Bauteil?
export function tattooZiele(teil, parts, form = null) {
  if (teil === 'form') return form ? parts.filter((p) => p.grundform?.uid === form) : [];
  const ids = (re) => parts.filter((p) => re.test(p.id));
  switch (teil) {
    // Mit Vollverkleidung liegt die Seitenwand innen – dann klebt das Tattoo außen auf der Verkleidung
    case 'seiten': { const aussen = ids(/^radschutz-a-[rl]$/); return aussen.length ? aussen : ids(/^wand-[rl]$/); }
    case 'seite-r': { const aussen = ids(/^radschutz-a-r$/); return aussen.length ? aussen : ids(/^wand-r$/); }
    case 'seite-l': { const aussen = ids(/^radschutz-a-l$/); return aussen.length ? aussen : ids(/^wand-l$/); }
    // Beim Flipper ist der Arm selbst die Oberseite
    case 'deckel': { const f = ids(/^flipper$/); return f.length ? f : ids(/^deckel$/); }
    case 'waffe': return ids(/^(rotor|flipper|backe|axt)$/);
    case 'heckwaffe': return ids(/^(rotor|flipper|backe|axt)-h$/);
    case 'keil': return ids(/^keil(-[rl])?$/);
    // Einzelner Keil je Seite; ist die Front ein durchgehender Keil, klebt das Tattoo auf dessen rechter bzw. linker Hälfte
    case 'keil-r': case 'keil-l': { const eins = ids(new RegExp(`^${teil}$`)); return eins.length ? eins : ids(/^keil$/); }
    case 'heck': return ids(/^heckplatte$/);
    case 'radschutz': { const aussen = ids(/^radschutz-(\d+)?a-[rl]$/); return aussen.length ? aussen : ids(/^radschutz-\d+d-[rl]$/); }
    case 'gabel': return ids(/^gabeltraeger(-[rl])?$/);
  }
  return [];
}

export const STANDARD_KONFIG = { deko: [], uebersetzung: 0, akku: 'klein', steuerung: 'basis', chassis: 'standard', antrieb: 'standard', material: 'alu', front: 'keil', waffe: 'vspinner1', heckwaffe: 'keine', aufrichter: 'keine', radschutz: 'keine', magnet: 'keine', fahrwerk: 'serie', assistent: 'keine', extras: [], panzer: { ...STANDARD_PANZER } };
// Grundstil der Formen – gilt für Rumpf, Panzerung und jede Bauform der Waffen
export const STILE = { eckig: 'Eckig', organisch: 'Organisch' };
export const EINZEL_SLOTS = ['chassis', 'antrieb', 'akku', 'steuerung', 'material', 'front', 'radschutz', 'magnet', 'fahrwerk', 'assistent', 'waffe', 'heckwaffe', 'aufrichter'];

export const panzerStufen = (k) => ZONEN_IDS.reduce((s, z) => s + Math.min(PANZER_MAX, k.panzer?.[z] || 0), 0);
export const hatHeckwaffe = (k) => (k.heckwaffe || 'keine') !== 'keine' && !OHNE_HECKWAFFE.includes(SLOTS.waffe.optionen[k.waffe]?.typ);

// ---------- Was nicht zusammenpasst ----------
// Manche Teile schließen sich aus – nicht aus Balance-Gründen, sondern weil sie sich im Weg wären (werkzeug/pruefe-kombis.mjs
// misst das nach). Jede Regel nennt die beiden Einbauplätze; gibt keiner Vorrang, weicht der erste.
export const waffenTyp = (k, slot = 'waffe') => (slot === 'heckwaffe' && !hatHeckwaffe(k) ? 'keine' : SLOTS[slot].optionen[k[slot] ?? 'keine']?.typ || 'keine');
const allrad = (k) => /^kraft/.test(k.antrieb || '');
// Gelenkwaffen: Die vordere (oder, wenn vorne keine sitzt, die hintere) richtet den Bot selbst auf
const ARM_TYPEN = ['flipper', 'hammer', 'crusher'];
const aufrichtFlipper = (k) => waffenTyp(k) === 'flipper' || (waffenTyp(k, 'heckwaffe') === 'flipper' && !ARM_TYPEN.includes(waffenTyp(k)));
export const KOMBI_REGELN = [
  ...['waffe', 'heckwaffe'].map((w) => ({
    slots: ['chassis', w], gilt: (k) => k.chassis === 'invertierbar' && !['keine', 'trommel'].includes(waffenTyp(k, w)),
    grund: 'Ragt auf dem Rücken über die Räder – invertierbar geht nur mit Trommel',
  })),
  ...['waffe', 'heckwaffe'].map((w) => ({
    slots: ['antrieb', w], gilt: (k) => allrad(k) && waffenTyp(k, w) === 'hspinner', grund: 'Der Balken dreht durch die Allrad-Räder',
  })),
  ...['waffe', 'heckwaffe'].map((w) => ({
    slots: ['radschutz', w], gilt: (k) => k.radschutz === 'voll' && waffenTyp(k, w) === 'hspinner', grund: 'Der Balken dreht durch die Vollverkleidung',
  })),
  // Zwei Balken überstreichen zusammen fast die ganze Oberseite – für Deckel und Innenleben bliebe kein Platz
  { slots: ['heckwaffe', 'waffe'], gilt: (k) => waffenTyp(k) === 'hspinner' && waffenTyp(k, 'heckwaffe') === 'hspinner', grund: 'Zwei Balken drehen sich gegenseitig ins Gehege' },
  { slots: ['front', 'waffe'], gilt: (k) => waffenTyp(k) === 'flipper' && (k.front || 'keine') !== 'keine', grund: 'Die Flipperschaufel ist schon der Keil' },
  { slots: ['aufrichter', 'waffe'], gilt: (k) => waffenTyp(k) === 'flipper' && (k.aufrichter || 'keine') !== 'keine', grund: 'Der Flipper richtet den Bot selbst auf' },
  { slots: ['aufrichter', 'heckwaffe'], gilt: (k) => aufrichtFlipper(k) && waffenTyp(k) !== 'flipper' && (k.aufrichter || 'keine') !== 'keine', grund: 'Der Heck-Flipper richtet den Bot selbst auf' },
  { slots: ['aufrichter', 'heckwaffe'], gilt: (k) => (k.aufrichter || 'keine') !== 'keine' && ((waffenTyp(k) === 'hspinner' && waffenTyp(k, 'heckwaffe') !== 'keine') || waffenTyp(k, 'heckwaffe') === 'flipper'),
    grund: 'Zwischen den beiden Waffen bleibt kein Platz für den Aufrichter' },
];
// Ersatz für den Platz, der weichen muss – möglichst ähnlich, aber sicher erlaubt
const ERSATZ = {
  chassis: () => ['standard'],
  antrieb: (k) => [{ kraft1: 'standard', kraft2: 'speed1', kraft3: 'speed2', kraft4: 'speed3' }[k.antrieb], 'standard'],
  radschutz: () => ['kasten', 'keine'],
};
// Bringt eine Konfiguration in Ordnung (ändert k). vorrang: der Platz, den der Spieler gerade gewählt hat – der bleibt.
// frei(option): ob ein Ersatzteil schon erforscht ist. Liefert, was getauscht wurde: [{ slot, von, zu, grund }].
export function bereinige(k, vorrang = null, frei = () => true) {
  const getauscht = [];
  for (let runde = 0; runde < 8; runde++) {
    const r = KOMBI_REGELN.find((x) => x.gilt(k));
    if (!r) break;
    const slot = r.slots[0] === vorrang ? r.slots[1] : r.slots[0];
    const ids = [...(ERSATZ[slot]?.(k) || []), 'keine'].filter((id) => id && SLOTS[slot].optionen[id] && (id === 'keine' || id === 'standard' || frei(SLOTS[slot].optionen[id])));
    const zu = ids.find((id) => { const t = { ...k, [slot]: id }; return !r.gilt(t); }) ?? 'keine';
    getauscht.push({ slot, von: k[slot], zu, grund: r.grund });
    k[slot] = zu;
  }
  return getauscht;
}
// Für die Garage: Was müsste weichen, wenn man diese Option einbaut?
export const wasWeicht = (k, slot, id, frei) => bereinige({ ...k, [slot]: id }, slot, frei);
export const tauschText = (t) => `${(SLOTS[t.slot].optionen[t.von]?.name || '').replace('Heck-', '')} ausgebaut – ${t.grund}.`;

export function energieKosten(k) {
  let e = 0;
  for (const slot of EINZEL_SLOTS) {
    if (slot === 'heckwaffe' && !hatHeckwaffe(k)) continue;
    e += SLOTS[slot].optionen[k[slot] ?? 'keine']?.energie || 0;
  }
  for (const x of k.extras || []) e += SLOTS.extras.optionen[x]?.energie || 0;
  return e + panzerStufen(k) * panzerEnergie(k.material);
}

// Waffenprofil einer Option (Krit, Risiko) – höhere Stufen sind etwas kritischer und riskanter
export function waffenProfil(optionId, slot = 'waffe') {
  const o = SLOTS[slot].optionen[optionId] || SLOTS.waffe.optionen.keine;
  const p = WAFFEN_PROFIL[o.typ] || WAFFEN_PROFIL.keine;
  const st = o.stufe || 1;
  // Wie stark eine Waffe je Stufe ist, steht in der Balance-Tabelle (Admin-Bereich); Krit und Rückschlag ebenfalls
  const b = balance.waffen[o.typ];
  const krit = b?.krit ?? p.krit, risiko = b?.risiko ?? p.risiko;
  return { ...p, typ: o.typ, stufe: o.stufe, kritSchaden: b?.kritSchaden ?? 2, basisFaktor: p.faktor ?? 1, faktor: (p.faktor ?? 1) * stufenFaktor(o.typ, st), krit: krit + (st - 1) * 0.015, risiko: risiko * (0.8 + 0.2 * Math.min(st, 3)) };
}

// ---------- Generator: Module → Bauplan ----------
const CHASSIS = {
  standard:     { laenge: 160, breite: 130, rad: 'rad-gummi-60', wand: 35 },
  breit:        { laenge: 160, breite: 170, rad: 'rad-gummi-60', wand: 35 },
  flach:        { laenge: 170, breite: 140, rad: 'rad-gummi-40', wand: 22 },
  invertierbar: { laenge: 160, breite: 130, rad: 'rad-moos-90', wand: 35 },
};
const ANTRIEB = {
  standard: { motor: 'gm-25-21', raeder: 2 },
  speed1:   { motor: 'gm-25-9', raeder: 2 },
  speed2:   { motor: 'bgm-22-16', raeder: 2 },
  kraft1:   { motor: 'gm-25-21', raeder: 4 },
  kraft2:   { motor: 'gm-25-9', raeder: 4 },
  speed3:   { motor: 'bgm-28-10', raeder: 2 },
  kraft3:   { motor: 'bgm-22-16', raeder: 4 },
  kraft4:   { motor: 'bgm-28-10', raeder: 4 },
};
const MATERIAL = { alu: 'alu6061', uhmw: 'uhmw', stahl: 'hardox', titan: 'titan' };
// Deckel-Stufe 0: kein Panzer, aber eine dünne, lackierte Kunststoffhaube – von oben ist jeder Bot geschlossen und glatt
// (Fläche für Tattoos, wie die Werbebanden echter Bots). HAUBE = Dicke in mm.
const HAUBE = 1.5;
const WAND = [3, 5, 8, 10], DECKEL = [HAUBE, 2, 3, 4], KEIL = [3, 4, 6, 8], STIRN = [0, 3, 4, 5];

// Welche Sektion gehört ein Teil? (nach Teil-ID aus dem Generator)
export function zoneVonTeil(id) {
  if (/^(akku)$/.test(id)) return 'akku';
  if (/^(empfaenger|schalter|regler-)/.test(id)) return 'steuerung';
  if (/^(deckel|auge-|deko-)/.test(id)) return 'deckel';
  if (/-h(-[lr])?$|^(heckplatte|buegel|aufrichter|kufe-h)/.test(id)) return 'heck';
  if (/^(keil|gabeltraeger|gabel-vorne|kufe-v|stirn)/.test(id)) return 'front';
  if (/^(rad-\d+-l|wand-l|radschutz-\w+-l)$/.test(id)) return 'links';
  if (/^(rad-\d+-r|wand-r|radschutz-\w+-r)$/.test(id)) return 'rechts';
  if (id === 'grund' || /^magnet-/.test(id)) return null;
  return 'waffe';
}

export function generiereBot(k0, aussehen = {}) {
  // Unverträgliches wird vor dem Bau getauscht (alte Speicherstände, Gegner) – auf einer Kopie, der Aufrufer behält seine Wahl
  const k = { ...k0 };
  bereinige(k);
  const ch = CHASSIS[k.chassis] || CHASSIS.standard;
  const an = ANTRIEB[k.antrieb] || ANTRIEB.standard;
  const pz = Object.fromEntries(ZONEN_IDS.map((z) => [z, Math.max(0, Math.min(PANZER_MAX, k.panzer?.[z] ?? STANDARD_PANZER[z]))]));
  const mat = MATERIAL[k.material] || 'alu6061';
  const waffe = SLOTS.waffe.optionen[k.waffe] || SLOTS.waffe.optionen.keine;
  const typ = waffe.typ, st = Math.min(waffe.stufe, 3);
  const heck = hatHeckwaffe(k);
  const heckOpt = heck ? SLOTS.heckwaffe.optionen[k.heckwaffe] : null;
  // Lack und Akzent dürfen Verläufe sein: die Teile bekommen die Grundfarbe, der Verlauf folgt unten je Teil
  // Ebenso die Oberfläche (Chrom, CFK): sie steht als p.oberflaeche am Teil, meshes.js malt sie nach dem Bau
  const lackV = verlaufAus(aussehen.farbe), akzentV = verlaufAus(aussehen.akzent);
  const lackStil = stilAus(aussehen.farbe), akzentStil = stilAus(aussehen.akzent);
  const farbe = lackV.farbe || '#e63946', akzent = akzentV.farbe || '#ffb703';
  const langArm = (t) => t === 'flipper' || t === 'hammer';
  const heckTyp = heckOpt?.typ || 'keine';
  // Mit Heckwaffe wird das Chassis länger; liegen vorne und hinten lange Arme über dem Bot, noch einmal
  const L = ch.laenge + (an.raeder === 4 ? 40 : 0) + (heck ? (heckTyp === 'hspinner' ? 60 : langArm(heckTyp) || heckTyp === 'crusher' ? 50 : 30) : 0) + (heck && langArm(typ) && langArm(heckTyp) ? 60 : 0), B = ch.breite;
  const motor = KAT.get(an.motor), rad = KAT.get(ch.rad);
  const platte = 3;
  const oben = -20 + platte / 2, unten = -20 - platte / 2;
  const R = rad.specs.durchmesser / 2;
  const boden = oben + motor.mass[1] / 2 - R;
  const vier = an.raeder === 4;
  const zentral = vier || heck; // Elektronik in die Mitte, wenn vorne und hinten belegt sind
  const s = [];
  const auf = (typ2, id, fx, fz, extra = {}) => s.push([typ2, { id, an: 'grund', seite: 'oben', versatz: [fx * B, fz * L], ...extra }]);

  // Grundplatte und Räder
  s.push(['lochplatte', { id: 'grund', dims: { laenge: B, breite: L, dicke: platte }, pos: [0, -20, 0] }]);
  // 2WD: Räder leicht hinter der Mitte. Ein Horizontalbalken braucht Abstand – vorne rücken sie etwas nach hinten,
  // mit Balken am Heck sitzen sie genau in der Mitte (sonst dreht er durch die Räder bzw. Radkästen)
  const radZ = vier ? [-(L / 2 - R - 4), L / 2 - R - 4] : [heckTyp === 'hspinner' ? 0 : typ === 'hspinner' ? L * 0.2 : L * 0.15];
  radZ.forEach((z, i) => {
    s.push(['antrieb', { id: `rad-${i}-r`, motorId: an.motor, radId: ch.rad, an: 'grund', seite: 'rechts', versatz: [z] }]);
    s.push(['spiegeln', { id: `rad-${i}-r` }]);
  });
  // Radschutz. Radkästen: ein Blechkasten um jedes Rad, an der Seitenwand befestigt – Dach und kurze Schürzen vorn und hinten
  // (das Rad schaut unten und zur Seite heraus). Vollverkleidung: keine Kästen mehr, sondern eine durchgehende Außenwand über die
  // ganze Länge, oben ein Dach, vorn und hinten zu – die Räder liegen im Bot. Beim invertierbaren Chassis bleibt das Dach weg,
  // sonst könnte der Bot nicht auf dem Rücken fahren.
  const radschutz = SLOTS.radschutz.optionen[k.radschutz]?.stufe || 0;
  let kastenDach = null;                                       // Unterkante des Dachs der Vollverkleidung (für die Innenblende)
  if (radschutz) {
    const blech = 2.5, tiefe = rad.specs.breite + 9;          // so weit steht der Schutz über die Seitenwand hinaus
    const xMitte = B / 2 + tiefe / 2, radOben = boden + 2 * R;
    const mitDach = k.chassis !== 'invertierbar';
    // Ohne Dach enden Schürzen und Außenwand deutlich unter der Radoberkante: Auf dem Rücken liegt ein 2WD-Bot schräg auf
    // Rädern und einem Ende – stünden die Schürzen höher, setzten ihre Ecken vor den Rädern auf und der Bot säße fest
    const dachY = mitDach ? radOben + 2 + blech / 2 : radOben - 15;
    const teil = (id, dims, pos, extra = {}) => { s.push(['block', { id, material: mat, dims, pos, lack: farbe, ...extra }]); s.push(['spiegeln', { id }]); };
    if (radschutz === 2) {
      const unter = boden + 6, innen = tiefe - blech, xInnen = B / 2 + innen / 2;
      const hoehe = dachY + blech / 2 - unter;
      teil('radschutz-a-r', { laenge: blech, hoehe, breite: L }, [B / 2 + tiefe - blech / 2, unter + hoehe / 2, 0]);
      if (mitDach) { teil('radschutz-d-r', { laenge: innen, hoehe: blech, breite: L }, [xInnen, dachY, 0]); kastenDach = dachY - blech / 2; }
      const kappe = (mitDach ? dachY - blech / 2 : dachY + blech / 2) - unter;
      for (const [n, vz] of [['v', -1], ['h', 1]]) teil(`radschutz-${n}-r`, { laenge: innen, hoehe: kappe, breite: blech }, [xInnen, unter + kappe / 2, vz * (L / 2 - blech / 2)]);
    } else {
      const schuerze = R + 6;                                   // Höhe der Schürzen ab Dach
      // Gezeichnet werden die Kästen als Kotflügel der Karosserie (karosserie.js) – die Physik bleibt beim Quader
      radZ.forEach((z, i) => {
        if (mitDach) teil(`radschutz-${i}d-r`, { laenge: tiefe, hoehe: blech, breite: 2 * R + 12 }, [xMitte, dachY, z]);
        for (const [n, vz] of [['v', -1], ['h', 1]]) {
          teil(`radschutz-${i}${n}-r`, { laenge: tiefe, hoehe: schuerze, breite: blech }, [xMitte, dachY - schuerze / 2, z + vz * (R + 6 - blech / 2)]);
        }
      });
    }
  }
  // Haftmagnete: zwei bzw. vier rote Blöcke auf der Grundplatte
  const magnet = SLOTS.magnet.optionen[k.magnet]?.stufe || 0;
  for (let i = 0; i < magnet; i++) {
    // Eine Trommel vorne bzw. hinten liegt dicht über der Grundplatte – die Magnete rücken dann zur Mitte
    const fz = i ? (typ === 'trommel' ? -0.08 : -0.3) : (heckTyp === 'trommel' ? 0.08 : 0.3);
    s.push(['block', { id: `magnet-${i}-r`, material: 's235', dims: { laenge: 12, hoehe: 5, breite: 22 }, an: 'grund', seite: 'oben', versatz: [B * 0.5 - 16, fz * L], farbe: '#b3261e' }]);
    s.push(['spiegeln', { id: `magnet-${i}-r` }]);
  }

  // Regler: bürstenlose Antriebe je einer, bürstenbehaftete Motoren je ein Kanal am Doppelregler
  const kanaele = motor.specs.buerstenlos ? 0 : an.raeder;
  const blRegler = motor.specs.buerstenlos ? Array(an.raeder).fill('esc-bl-20') : [];

  // Rotor vorne oder hinten: Träger links und rechts, Motor auf der Grundplatte
  const rotorEinbau = (rtyp, rst, hinten) => {
    const suf = hinten ? '-h' : '';
    const stufe = { motor: [null, 'bl-2212-1400', 'bl-2830-1000', 'bl-3536-1250'][rst], esc: [null, 'esc-bl-20', 'esc-bl-20', 'esc-bl-40'][rst] };
    const saege = rtyp === 'saege';
    const scheibe = rtyp === 'vspinner' || saege;
    const dims = saege ? { durchmesser: [0, 100, 115, 130][rst], dicke: [0, 2, 2, 3][rst], zaehne: 2 }
      : scheibe ? { durchmesser: [0, 90, 100, 115][rst], dicke: [0, 5, 6, 7][rst], zaehne: 2 }
        : { durchmesser: [0, 45, 55, 65][rst], laenge: [0, 60, 80, 100][rst], wand: 8, zaehne: 2 };
    const r = scheibe ? dims.durchmesser / 2 : dims.durchmesser / 2 + 4;
    const breite = scheibe ? dims.dicke : dims.laenge;
    // Die Säge sitzt höher und schneidet von oben in den Gegner
    const y = boden + r + (saege ? 16 : 4);
    const traeger = Math.max(20, Math.ceil(y + 8 - oben));
    s.push(['block', { id: `traeger${suf}-r`, dims: { laenge: 8, hoehe: traeger, breite: 60 }, an: 'grund', seite: 'oben', versatz: [breite / 2 + 6, 0], buendig: [hinten ? 'hinten' : 'vorne'] }]);
    s.push(['spiegeln', { id: `traeger${suf}-r` }]);
    // Stufe III bekommt eine Untersetzung, sonst würde der große Motor Gegner mit einem Treffer zerlegen
    const uebersetzung = (saege ? 3 : scheibe ? 1 : 1.5) * (rst === 3 ? 1.5 : 1);
    // Drehsinn: Spinner schlagen nach oben, die Säge schneidet nach unten
    const drehsinn = (saege ? -1 : 1) * (hinten ? -1 : 1);
    s.push([scheibe ? 'scheibe' : 'trommel', {
      id: `rotor${suf}`, material: 'hardox', pos: [0, y, hinten ? L / 2 - 5 : -L / 2 + 5], dims,
      waffe: { achse: 'quer', uebersetzung, typ: rtyp, drehsinn, motorId: `waffenmotor${suf}`, heck: hinten }, farbe: saege ? '#d9dde3' : akzent, ...(saege ? { finish: 'metall' } : {}),
    }]);
    auf('waffenmotor', `waffenmotor${suf}`, 0, hinten ? 0.3 : zentral ? -0.12 : 0.1, { katId: stufe.motor });
    blRegler.push(stufe.esc);
    return breite + 20;
  };

  // Waffe – vorne und, wenn gewählt, am Heck. Jede Waffenart passt an beide Enden: Gelenkwaffen werden hinten gespiegelt eingebaut
  // (erst wie vorne platziert, nach dem Zusammenbau an die Rückseite gesetzt).
  // wandDecke: Höhe, die eine Gelenkwaffe der Wand lässt (sonst stieße der Arm an); sonst wächst die Wand mit dem Innenleben
  let wandHoehe = ch.wand, wandDecke = Infinity, deckelErlaubt = true, mitte = 0;
  const spiegeln = [];            // Gelenkwaffen, die ans Heck wandern
  const beide = heck && typ !== 'keine';
  const einbau = (wtyp, wst, hinten) => {
    const suf = hinten ? '-h' : '';
    const andere = hinten ? typ : heckTyp;          // was am anderen Ende sitzt
    let breiteMitte = 0;
    if (wtyp === 'vspinner' || wtyp === 'trommel' || wtyp === 'saege') {
      breiteMitte = rotorEinbau(wtyp, wst, hinten);
    } else if (wtyp === 'hspinner') {
      const vz = hinten ? 1 : -1;
      const dims = { laenge: [0, 180, 210, 240][wst], breite: 25, dicke: [0, 6, 7, 8][wst] };
      const mot = [null, 'bl-2212-1400', 'bl-2830-1000', 'bl-3536-1250'][wst];
      // Nabenmotor: Der Motor sitzt direkt unter dem Balken am Ausleger, nicht im Chassis – sonst dreht der Balken durch ihn
      // hindurch und der Deckel muss um ihn herum aufgeschnitten werden. Er hängt so tief, wie es Balkenhöhe und Bodenfreiheit
      // erlauben (er ragt dann durch den Ausleger nach unten). Der Balken bleibt auf seiner gewohnten Höhe (Unterkante oben + 27),
      // außer der Motor ist dafür zu hoch (kleine Räder) oder der Deckel liegt knapp darunter – dann geht er gerade so weit
      // hoch, dass er frei über den geschlossenen Deckel streicht (beim Flachbau ein paar Millimeter).
      const mh = KAT.get(mot).mass[1];
      const achse = vz * (L / 2 + 30);
      let balkenUnten = oben + 27;
      const motorUnten = Math.max(boden + 1, balkenUnten - 1 - mh);
      balkenUnten = Math.max(balkenUnten, motorUnten + mh + 1);
      const ueberDeckel = oben + ch.wand + DECKEL[pz.deckel] + 5.5;      // 5 mm Luft hält das Blech zum Drehbereich (huelle.js)
      if (ueberDeckel > balkenUnten && ueberDeckel - balkenUnten <= 6) balkenUnten = ueberDeckel;
      s.push(['lochplatte', { id: `ausleger${suf}`, dims: { laenge: 40, breite: 80, dicke: 4 }, pos: [0, oben + 2, vz * (L / 2 + 10)] }]);
      s.push(['waffenmotor', { id: `waffenmotor${suf}`, katId: mot, pos: [0, motorUnten + mh / 2, achse] }]);
      s.push(['balken', { id: `rotor${suf}`, material: 'hardox', pos: [0, balkenUnten + dims.dicke / 2, achse], dims, waffe: { achse: 'vertikal', uebersetzung: wst === 3 ? 2.2 : 1.5, typ: wtyp, drehsinn: 1, motorId: `waffenmotor${suf}`, heck: hinten }, farbe: akzent }]);
      // Sitzt der Balken höher als der Motor, trägt ihn eine Nabe
      const nabe = balkenUnten - (motorUnten + mh);
      if (nabe > 1) s.push(['block', { id: `turm${suf}`, dims: { laenge: 16, hoehe: nabe, breite: 16 }, pos: [0, motorUnten + mh + nabe / 2, achse] }]);
      blRegler.push([null, 'esc-bl-20', 'esc-bl-20', 'esc-bl-40'][wst]);
      // Vorn bleibt in der Mitte Platz für den Motor: Keil und Gabel teilen sich links und rechts davon
      breiteMitte = hinten ? 0 : KAT.get(mot).mass[0] + 12;
    } else if (wtyp === 'flipper') {
      const aktor = KAT.get([null, 'pneu-16', 'pneu-20', 'pneu-20'][wst]);
      // Allein reicht der Flipper über das ganze Chassis; teilt er es sich mit einer zweiten Waffe, sitzt das Gelenk in der Mitte
      const gelenkZ = (hinten || heck) ? (langArm(andere) ? -12 : 8) : L / 2 - 60;
      const gelenkY = oben + aktor.mass[1];
      const dicke = [0, 3, 4, 4][wst];
      s.push(['flipper', {
        id: `flipper${suf}`, material: 'alu7075', antriebId: aktor.id, farbe: akzent,
        dims: { laenge: gelenkZ + L / 2 + 10, breite: B - 10, dicke, lippe: Math.min(50, Math.round(gelenkY - dicke / 2 - boden - 1.5)), hub: [0, 90, 100, 110][wst] },
        // Nur fürs Aussehen der Klassiker-Form: Außenmaß, Boden, Heck und wie weit der Deckel angehoben wird (ohne zweite Waffe).
        // Nur mit Vollverkleidung ist er der geschlossene Kasten über die Räder; sonst bleibt er so breit wie das Chassis und
        // die Räder liegen offen daneben.
        huelle: beide ? null : k.radschutz === 'voll'
          ? { aussen: B / 2 + rad.specs.breite + 4, boden, hinten: L / 2, farbe, heben: Math.max(0, Math.ceil(boden + 2 * R + 3 - gelenkY - dicke / 2)), zu: true }
          : { aussen: B / 2, boden, hinten: L / 2, farbe, heben: 0 },
        an: 'grund', seite: 'oben', versatz: [0, gelenkZ + aktor.mass[2] / 2],
      }]);
      if (hinten) spiegeln.push(`flipper${suf}`);
      // Gasflasche längs an der Innenwand (vorne rechts, Heck links): Quer wäre die große Flasche breiter als das Chassis innen
      auf('gastank', `tank${suf}`, (hinten ? -1 : 1) * (B / 2 - 24) / B, 0, { katId: wst === 3 ? 'co2-25' : 'co2-12' });
      wandDecke = Math.min(wandDecke, Math.floor(gelenkY - oben - dicke / 2 - 2));
      // Der Arm deckt vorne ab; hinter dem Gelenk schließt der Deckel (er wird um den Schwenkbereich herum zugeschnitten)
    } else if (wtyp === 'crusher') {
      const aktor = KAT.get([null, 'servo-25kg', 'servo-60kg', 'servo-60kg'][wst]);
      // Schmal und spitz zulaufend wie ein Schnabel – die Form selbst zeichnet meshes.js
      const breite = [0, 46, 52, 58][wst];
      if (!hinten) s.push(['keil', { id: 'unterbacke', material: 'hardox', dims: { breite, laenge: 60, hoehe: Math.round(2 * (-20 - boden - 0.5)), dicke: 3 }, an: 'grund', seite: 'vorne', farbe: akzent }]);
      s.push(['klemme', {
        id: `backe${suf}`, material: 'alu7075', antriebId: aktor.id, waffe: { modus: 'quetschen' }, farbe: akzent,
        dims: { laenge: [0, 100, 100, 85][wst], breite, dicke: [0, 5, 5, 6][wst], oeffnung: 50 }, an: 'grund', seite: 'oben', buendig: ['vorne'],
      }]);
      if (hinten) spiegeln.push(`backe${suf}`);
      breiteMitte = breite + 10;
    } else if (wtyp === 'hammer') {
      const aktor = KAT.get([null, 'bl-axt', 'bl-axt-2', 'bl-axt-3'][wst]);
      const dicke = [0, 8, 8, 10][wst];
      // Zwei lange Arme teilen sich die Länge, damit sie sich in Ruhelage nicht kreuzen
      const laenge = Math.min([0, 130, 150, 160][wst], beide && langArm(andere) ? L / 2 - 18 : 999);
      s.push(['hammer', {
        // Titan für alle Stufen: ein Stahlkopf ist so schwer, dass sich der Bot beim Schlag selbst überschlägt
        id: `axt${suf}`, material: 'titan', antriebId: aktor.id, farbe: akzent,
        dims: { laenge, kopf: [0, 20, 24, 24][wst], dicke }, an: 'grund', seite: 'oben', buendig: ['vorne'],
      }]);
      if (hinten) spiegeln.push(`axt${suf}`);
      blRegler.push('esc-bl-40');
      wandDecke = Math.min(wandDecke, Math.floor(aktor.mass[1] - dicke / 2 - Math.max(2, DECKEL[pz.deckel]) - 1));
    }
    return breiteMitte;
  };
  mitte = einbau(typ, st, false);
  if (heck) einbau(heckTyp, Math.min(heckOpt.stufe, 3), true);


  // Front: volle Breite, wenn die Waffe vorne Platz lässt, sonst zwei schmale Keile links und rechts
  const keilHoehe = Math.max(6, Math.round(2 * (-20 - boden - 0.5)));
  const keilDicke = KEIL[pz.front];
  const randBreite = Math.floor((B + 2 * (rad.specs.breite + 4) - mitte) / 2);
  const gabelBreite = B + 2 * (rad.specs.breite + 4);
  // Gabelzinken liegen wie die Keilkante 0,5 mm über dem Boden (vorher 4,5 mm – damit war die Gabel im Kennwert Bodennähe schlechter als der Keil)
  const spitze = boden + 0.5;
  const traegerH = Math.ceil(oben - spitze);
  if (k.front === 'keil') {
    if (!mitte) {
      s.push(['keil', { id: 'keil', material: 'hardox', dims: { breite: gabelBreite, laenge: 60, hoehe: keilHoehe, dicke: keilDicke }, an: 'grund', seite: 'vorne', farbe: akzent }]);
    } else if (randBreite >= 30 && typ !== 'flipper') {
      s.push(['keil', { id: 'keil-r', material: 'hardox', dims: { breite: randBreite, laenge: 50, hoehe: keilHoehe, dicke: keilDicke }, an: 'grund', seite: 'vorne', versatz: [(mitte + randBreite) / 2, 0], farbe: akzent }]);
      s.push(['spiegeln', { id: 'keil-r' }]);
    }
  } else if (k.front === 'gabel') {
    if (!mitte) {
      s.push(['block', { id: 'gabeltraeger', material: 'hardox', dims: { laenge: gabelBreite, hoehe: traegerH, breite: 6 + 2 * pz.front }, an: 'grund', seite: 'vorne', versatz: [0, oben - traegerH / 2 + 20] }]);
      s.push(['gabel', { id: 'gabel-vorne', material: 'hardox', dims: { anzahl: 4, laenge: 50, breite: 14, abstand: Math.floor((gabelBreite - 14) / 3), dicke: 4 }, an: 'gabeltraeger', seite: 'vorne', buendig: ['unten'], farbe: akzent }]);
    } else if (randBreite >= 30 && typ !== 'flipper') {
      // Mit Waffe in der Mitte: je zwei Zinken links und rechts davon. Kürzer als die Waffe – sonst halten sie den Gegner
      // auf Abstand und die eigene Waffe kommt nie heran
      s.push(['block', { id: 'gabeltraeger-r', material: 'hardox', dims: { laenge: randBreite, hoehe: traegerH, breite: 6 + 2 * pz.front }, an: 'grund', seite: 'vorne', versatz: [(mitte + randBreite) / 2, oben - traegerH / 2 + 20] }]);
      s.push(['gabel', { id: 'gabel-vorne-r', material: 'hardox', dims: { anzahl: 2, laenge: 44, breite: 10, abstand: Math.max(12, randBreite - 12), dicke: 4 }, an: 'gabeltraeger-r', seite: 'vorne', buendig: ['unten'], farbe: akzent }]);
      s.push(['spiegeln', { id: 'gabeltraeger-r' }]);
      s.push(['spiegeln', { id: 'gabel-vorne-r' }]);
    }
  } else if (k.front === 'kufen') {
    // Je Seite eine durchgehende Kufe unter dem Bot, vorne und hinten hochgezogen und etwas überstehend – wie Skier
    const h = Math.max(3, Math.round(unten - boden - 1));
    // Neben einer Trommel rücken sie nach außen, sonst dreht die Walze durch die Skispitzen
    const trommelNah = typ === 'trommel' || heckTyp === 'trommel';
    s.push(['kufe', { id: 'kufe-v-r', material: 'uhmw', dims: { breite: 14, hoehe: h, laenge: L + 24 }, an: 'grund', seite: 'unten', versatz: [B / 2 - (trommelNah ? 7 : 12), 0] }]);
    s.push(['spiegeln', { id: 'kufe-v-r' }]);
  }

  const deckel = deckelErlaubt;
  const buegel = (k.extras || []).includes('buegel') && !heck;

  // Elektronik
  const z = (vorne, hinten) => (zentral ? vorne : hinten);
  const akkuOpt = SLOTS.akku.optionen[k.akku] || SLOTS.akku.optionen.klein;
  const funke = SLOTS.steuerung.optionen[k.steuerung] || SLOTS.steuerung.optionen.basis;
  auf('akku', 'akku', 0, z(0.05, 0.33), { katId: akkuOpt.kat === 'lipo-4s-650' ? 'lipo-3s-850' : akkuOpt.kat });
  auf('empfaenger', 'empfaenger', -0.3, z(0.16, 0.38));
  auf('schalter', 'schalter', 0.32, z(0.16, 0.4));
  const reglerPlaetze = [[0.3, -0.25], [-0.3, -0.25], [0.3, -0.08], [-0.3, -0.08], [0.3, 0.05], [-0.3, 0.05]];
  let platz = 0;
  for (let i = 0; i < Math.ceil(kanaele / 2); i++) { const [fx, fz] = reglerPlaetze[platz++]; auf('regler', `regler-fahrt-${i + 1}`, fx, fz, { katId: 'esc-dual-5' }); }
  // Ein breiter Regler rückt so weit zur Mitte, dass er nicht durch die Seitenwand schaut
  const innerhalb = (fx, katId) => Math.sign(fx) * Math.min(Math.abs(fx), (B / 2 - 11 - KAT.get(katId).mass[0] / 2) / B);
  blRegler.forEach((id, i) => { const [fx, fz] = reglerPlaetze[platz++]; auf('regler', `regler-bl-${i + 1}`, innerhalb(fx, id), fz, { katId: id }); });

  // Der Kasten bleibt geschlossen: Die Wand reicht bis über das höchste Innenteil (Akku, Regler, Waffenmotor) –
  // sonst schnitte der Deckel um sie herum ein Loch und sie schauten oben heraus (z. B. beim niedrigen Flachbau oder einem großen
  // Waffenmotor). Nur eine Gelenkwaffe, die über den Bot schwenkt, deckelt die Wandhöhe.
  {
    const probe = baue({ format: FORMAT, parts: [] }, KAT, s);
    let innenOben = -Infinity;
    for (const p of probe.parts) {
      // Fahrmotoren und Gasflaschen bekommen beim Flachbau einen Buckel im Deckel (siehe unten) – für sie bleibt die Wand niedrig
      if (!/^(akku|empfaenger|schalter|regler-|waffenmotor)/.test(p.id)) continue;
      const q = teilQuader(p, KAT)[0];
      innenOben = Math.max(innenOben, q.center[1] + q.ext[1] / 2);
    }
    if (Number.isFinite(innenOben)) wandHoehe = Math.max(wandHoehe, Math.ceil(innenOben + 2 - oben));
  }
  wandHoehe = Math.min(wandHoehe, wandDecke);

  // Die vordere Gelenkwaffe richtet auf – ein Heck-Flipper auch, wenn vorne kein Arm sitzt (sonst steckte ein Aufrichter in ihm)
  const waffenAufrichter = aufrichtFlipper(k) ? 3 : typ === 'hammer' ? 1 : 0;

  // Extras
  if (buegel) {
    s.push(['rammbuegel', { id: 'buegel', rot: [0, 180, 0], material: 'alu6061', dims: { breite: B + 20, tiefe: 40, durchmesser: 12 }, an: 'grund', seite: 'hinten', farbe: akzent }]);
  }

  // Deko: Grundformen oben auf dem Deckel, vorne/hinten/an den Seiten außen am Chassis; an Rädern und Waffe wandern sie direkt
  // in die drehenden Teile (unten nach dem Zusammenbau). Tattoos sind Aufkleber auf einer Fläche
  const begr = (v, a, b) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : 0));
  const hoch = oben + wandHoehe + (deckel ? DECKEL[pz.deckel] : 0);
  const wandMitte = oben + wandHoehe / 2;
  const tattoos = [], dekoZone = {}, anbau = [];
  // Grundform: Mitte = Flächenpunkt + Versatz quer/längs + (halbe Höhe + Abstand) entlang der Normale. Die Höhe der Form
  // zeigt immer von der Fläche weg (Basisdrehung), die eigene Drehung kommt obendrauf (meshes.js).
  const mm = (v, a, b, std) => begr(Number.isFinite(+v) ? +v : std, a, b);
  const grundform = (id, d) => {
    const [b0, h0, t0] = GRUNDFORMEN[d.typ].mass;
    const b = mm(d.b, 1, 400, b0), h = mm(d.h, 1, 400, h0), t = mm(d.t, 1, 400, t0);
    const u = mm(d.u, -400, 400, 0), v = mm(d.v, -400, 400, 0), n = mm(d.n, -400, 400, 0), aus = h / 2 + n;
    const ort = dekoOrt(d), zone = { oben: 'deckel', vorne: 'front', hinten: 'heck' }[ort];
    const gf = { uid: d.uid || null, art: d.typ, b, h, t, dreh: [mm(d.rx, -360, 360, 0), mm(d.ry, -360, 360, 0), mm(d.rz, -360, 360, 0)], finish: GRUNDFORM_FINISH[d.finish] ? d.finish : 'glanz' };
    const teil = (tid, pos, basis, z) => {
      s.push(['zier', { id: tid, zier: d.typ, pos, rot: [0, 0, 0], dims: { groesse: 10 }, farbe: d.farbe || '#c9ced6', grundform: { ...gf, basis } }]);
      dekoZone[tid] = z;
    };
    // basis: Fläche, auf der die Form sitzt – Breite läuft quer, Tiefe längs, Höhe von der Fläche weg (meshes.js)
    if (ort === 'oben') teil(id, [u, hoch + aus, v], 'oben', zone);
    else if (ort === 'vorne') teil(id, [u, wandMitte + v, -L / 2 - aus], 'vorne', zone);
    else if (ort === 'hinten') teil(id, [-u, wandMitte + v, L / 2 + aus], 'hinten', zone);
    else {
      const seiten = d.seite === 'rechts' ? ['r'] : d.seite === 'links' ? ['l'] : ['r', 'l'];
      if (seiten.includes('r')) teil(id, [B / 2 + aus, wandMitte + v, u], 'rechts', 'rechts');
      if (seiten.includes('l')) teil(seiten.includes('r') ? `${id}-s` : id, [-B / 2 - aus, wandMitte + v, u], 'links', 'links');
    }
  };
  (k.deko || []).forEach((d, i) => {
    const z = ZIER[d.typ];
    if (!z) return;
    const id = `deko-${i}`;
    if (z.ort === 'tattoo') { tattoos.push(d); return; }
    if (z.grundform && ANBAU_ORTE.includes(dekoOrt(d))) {
      const [b0, h0, t0] = GRUNDFORMEN[d.typ].mass, v = verlaufAus(d.farbe);
      anbau.push({ ort: dekoOrt(d), waffe: ANBAU_WAFFE[d.waffe] ? d.waffe : 'haupt', art: d.typ, farbe: v.farbe || '#c9ced6', stil: stilAus(d.farbe),
        finish: GRUNDFORM_FINISH[d.finish] ? d.finish : 'glanz', b: mm(d.b, 1, 400, b0), h: mm(d.h, 1, 400, h0), t: mm(d.t, 1, 400, t0),
        u: mm(d.u, -400, 400, 0), v: mm(d.v, -400, 400, 0), n: mm(d.n, -360, 360, 0), anzahl: Math.round(mm(d.anzahl, 1, 24, 1)),
        dreh: [mm(d.rx, -360, 360, 0), mm(d.ry, -360, 360, 0), mm(d.rz, -360, 360, 0)] });
      return;
    }
    grundform(id, d);
  });

  const bp = baue({ format: FORMAT, name: aussehen.name || 'Mein Bot', nummer: aussehen.nummer ?? 1, parts: [] }, KAT, s);
  // Gelenkwaffen fürs Heck: an der Chassis-Mitte gespiegelt, mit umgekehrter Drehrichtung
  for (const id of spiegeln) { const p = bp.parts.find((x) => x.id === id); if (p) { p.hinten = true; p.pos[2] = -p.pos[2]; } }

  // Panzerung: Seitenwände, Deckel, Stirn- und Heckblech. Erst jetzt, wo alle Teile und Waffen stehen, denn die Bleche werden
  // um alles herum gelegt, was durch sie hindurch müsste (siehe huelle.js): Neben einer schmalen Scheibe bleibt so nur ihr Schlitz
  // offen, unter einem Horizontalbalken wird die Wand niedriger statt ganz zu fehlen.
  const s2 = [];
  const wandOben = oben + wandHoehe;
  const blech = (form, id, { c, e }) => s2.push([form, {
    id, material: mat, pos: c, lack: farbe,
    dims: form === 'lochplatte' ? { laenge: e[0], dicke: e[1], breite: e[2] } : { laenge: e[0], hoehe: e[1], breite: e[2] },
  }]);
  const bleche = (form, basis, flaeche, boxen, start = 0) => zerlege(flaeche, boxen).map((r, i) => {
    const q = quaderAus(r, flaeche);
    blech(form, i + start ? `${basis}-${i + start + 1}` : basis, q);
    // Haube statt Panzer: leichter Kunststoff, immer in Bot-Farbe lackiert
    if (basis === 'deckel' && !pz.deckel) Object.assign(s2[s2.length - 1][1], { material: 'uhmw', haube: true });
    return q;
  });
  const umWaende = hindernisse(bp.parts, KAT, { nurWaffen: true }), umDeckel = hindernisse(bp.parts, KAT);
  // Flipper: Sein Zylinder liegt unter dem Deckel (der bekommt darüber einen Buckel) – nur der Schwenkbereich bleibt frei
  const flipperTeile = bp.parts.filter((p) => /^flipper(-h)?$/.test(p.id));
  // Gasflaschen ragen beim Flachbau knapp über die Wand – auch sie bekommen statt eines Lochs einen Buckel im Deckel
  const tanks = bp.parts.filter((p) => /^tank(-h)?$/.test(p.id));
  // Fahrmotoren ragen beim Flachbau (kleine Räder, niedrige Wand) über die Wand: statt eines Lochs ebenfalls ein Buckel – sofern
  // keine Waffe über die Stelle streicht. Das Rad selbst bleibt Hindernis.
  const D0 = DECKEL[pz.deckel];
  const motorBuckel = (p) => {
    const q = teilQuader(p, KAT)[1], top = q.center[1] + q.ext[1] / 2;
    if (top <= wandOben) return null;
    const x0 = Math.max(q.center[0] - q.ext[0] / 2 - D0, -B / 2), x1 = Math.min(q.center[0] + q.ext[0] / 2 + D0, B / 2);
    const box = { min: [x0, wandOben, q.center[2] - q.ext[2] / 2], max: [x1, top + D0, q.center[2] + q.ext[2] / 2] };
    const frei = !umWaende.some((b) => [0, 1, 2].every((i) => b.max[i] > box.min[i] && b.min[i] < box.max[i]));
    return frei ? box : null;
  };
  const fahrmotoren = deckel ? bp.parts.filter((p) => p.art === 'antrieb' && teilQuader(p, KAT)[1]).map((p) => [p, motorBuckel(p)]).filter(([, b]) => b) : [];
  const radBoxen = (luft) => fahrmotoren.map(([p]) => { const q = teilQuader(p, KAT)[0]; return { min: q.center.map((c, i) => c - q.ext[i] / 2 - luft), max: q.center.map((c, i) => c + q.ext[i] / 2 + luft) }; });
  const haubeTeile = bp.parts.filter((p) => !flipperTeile.includes(p) && !tanks.includes(p) && !fahrmotoren.some(([m]) => m === p));
  const umHaube = [...hindernisse(haubeTeile, KAT), ...hindernisse(flipperTeile, KAT, { nurWaffen: true }), ...radBoxen(1.5)];
  // Tiefer Deckel und Stufe dürfen bündig an Motoren stoßen – sonst bleibt an der Stufe ein Spalt, durch den man ins Innere sieht
  const umHaubeEng = [...hindernisse(haubeTeile, KAT, { eng: true }), ...hindernisse(flipperTeile, KAT, { nurWaffen: true }), ...radBoxen(0)];
  const wr = WAND[pz.rechts], wl = WAND[pz.links];
  const aufGrund = (r) => r.v[0] <= oben + 0.01;                 // steht auf der Grundplatte
  const waende = [];
  waende.push(...bleche('block', 'wand-r', { u: { achse: 2, bereich: [-L / 2, L / 2] }, v: { achse: 1, bereich: [oben, wandOben] }, n: { achse: 0, bereich: [B / 2 - wr, B / 2] }, anker: aufGrund }, umWaende));
  waende.push(...bleche('block', 'wand-l', { u: { achse: 2, bereich: [-L / 2, L / 2] }, v: { achse: 1, bereich: [oben, wandOben] }, n: { achse: 0, bereich: [-B / 2, -B / 2 + wl] }, anker: aufGrund }, umWaende));
  // Vollverkleidung: Zwischen Wandoberkante und Dach der Verkleidung schließt eine schmale Blende (vor dem Rad, nicht im Rad)
  if (kastenDach) {
    const unterkante = Math.min(...waende.map((q) => q.c[1] + q.e[1] / 2));
    if (kastenDach - unterkante > 2) {
      const h = kastenDach - unterkante;
      s2.push(['block', { id: 'radschutz-i-r', material: mat, lack: farbe, dims: { laenge: 2, hoehe: h, breite: L }, pos: [B / 2 + 1, unterkante + h / 2, 0] }], ['spiegeln', { id: 'radschutz-i-r' }]);
    }
  }
  const innen = { achse: 0, bereich: [-B / 2 + wl, B / 2 - wr] }, hoehe = { achse: 1, bereich: [oben, wandOben] };
  // Deckel: zuerst auf voller Wandhöhe. Wo eine Waffe darüber hinwegstreicht und die Wand dort niedriger ist, liegt ein zweiter,
  // tieferer Deckel auf den niedrigen Wandstücken – so ist auch unter einem Horizontalbalken zu.
  if (deckel) {
    const oberkanten = [...new Set(waende.map((q) => Math.round((q.c[1] + q.e[1] / 2) * 100) / 100))].sort((a, b) => b - a);
    const schon = [], oben1 = [];
    for (const h of oberkanten) {
      // Oben liegt der Deckel auf den Wänden, tiefer sitzt er zwischen ihnen (bündig mit der Wandoberkante, damit er unter die Waffe passt)
      const auf = h === oberkanten[0], D = DECKEL[pz.deckel];
      const stuecke = bleche('lochplatte', 'deckel', {
        u: { achse: 0, bereich: auf ? [-B / 2, B / 2] : [-B / 2 + wl, B / 2 - wr] }, v: { achse: 2, bereich: [-L / 2, L / 2] }, n: { achse: 1, bereich: auf ? [h, h + D] : [h - D, h] },
        anker: (r) => r.u[0] <= -B / 2 + wl + 0.01 || r.u[1] >= B / 2 - wr - 0.01,
      }, [...(auf ? umHaube : umHaubeEng), ...schon], schon.length);
      if (auf) oben1.push(...stuecke);
      // Was schon abgedeckt ist, bleibt für die tieferen Deckel gesperrt
      for (const q of stuecke) schon.push({ min: [q.c[0] - q.e[0] / 2, -1e4, q.c[2] - q.e[2] / 2], max: [q.c[0] + q.e[0] / 2, 1e4, q.c[2] + q.e[2] / 2] });
    }
    // Stufe: Wo der obere Deckel endet und ein tieferer anschließt, schließt ein senkrechtes Blech die Kante zwischen beiden
    if (oberkanten.length > 1) {
      const D = Math.max(2, DECKEL[pz.deckel]), xi = [-B / 2 + wl, B / 2 - wr], unten = oberkanten[1], hoch = oberkanten[0];
      let n = 0;
      for (const q of oben1) {
        const x0 = Math.max(q.c[0] - q.e[0] / 2, xi[0]), x1 = Math.min(q.c[0] + q.e[0] / 2, xi[1]);
        for (const s of [-1, 1]) {
          const kante = q.c[2] + s * q.e[2] / 2;
          if (Math.abs(kante) >= L / 2 - 0.5 || x1 - x0 < 8) continue;
          // Grenzt dort ein anderes oberes Deckelstück an, ist die Kante keine Stufe
          if (oben1.some((o) => o !== q && Math.abs(o.c[2] - s * o.e[2] / 2 - kante) < 0.5 && o.c[0] - o.e[0] / 2 <= x0 + 0.5 && o.c[0] + o.e[0] / 2 >= x1 - 0.5)) continue;
          // Ragt ein Teil unter dem oberen Deckel knapp über dessen Kante hinaus (Raster 5 mm), rückt die Stufe vor das Teil
          const imWeg = umHaubeEng.filter((b) => b.max[0] > x0 && b.min[0] < x1 && b.max[1] > unten - D && b.min[1] < hoch
            && (s < 0 ? b.max[2] > kante && b.min[2] > kante - 5 : b.min[2] < kante && b.max[2] < kante + 5));
          const grenze = s < 0 ? Math.min(kante, ...imWeg.map((b) => b.min[2])) : Math.max(kante, ...imWeg.map((b) => b.max[2]));
          const wand = { u: { achse: 0, bereich: [x0, x1] }, v: { achse: 1, bereich: [unten - D, hoch] }, n: { achse: 2, bereich: s < 0 ? [grenze - D, grenze] : [grenze, grenze + D] } };
          for (const r of zerlege(wand, umHaubeEng)) blech('block', `deckel-stufe${n++ ? `-${n}` : ''}`, quaderAus(r, wand));
          // Zwischen tiefem Deckel (Raster) und Stufe bleibt ein schmaler Streifen – auch der wird zu
          const vorne = s < 0 ? grenze - D : grenze + D;
          const tief = schon.filter((b) => b.max[0] > x0 && b.min[0] < x1).map((b) => (s < 0 ? b.max[2] : b.min[2])).filter((z) => (s < 0 ? z < vorne && z > vorne - 8 : z > vorne && z < vorne + 8));
          if (!tief.length) continue;
          const streifen = { u: { achse: 0, bereich: [x0, x1] }, v: { achse: 2, bereich: s < 0 ? [Math.max(...tief), vorne] : [vorne, Math.min(...tief)] }, n: { achse: 1, bereich: [unten - D, unten] } };
          for (const r of zerlege(streifen, umHaubeEng, 1, 1)) blech('block', `deckel-stufe${n++ ? `-${n}` : ''}`, quaderAus(r, streifen));
        }
      }
    }
    // Buckel über dem Flipperzylinder, wo er über die Wände ragt – so bleibt die Oberseite auch hinter dem Arm zu
    const wandTop = Math.max(...oberkanten), D = DECKEL[pz.deckel];
    [...flipperTeile.map((f) => [f, teilQuader(f, KAT)[1], /-h$/.test(f.id) ? '-h' : '']), ...tanks.map((t) => [t, teilQuader(t, KAT)[0], /-h$/.test(t.id) ? '-th' : '-t'])].forEach(([, q, endung]) => {
      const top = q.center[1] + q.ext[1] / 2;
      if (top <= wandTop) return;
      const h = top + D - wandTop;
      s2.push(['block', { id: `deckel-buckel${endung}`, material: pz.deckel ? mat : 'uhmw', lack: farbe, haube: !pz.deckel,
        dims: { laenge: q.ext[0] + 2 * D, hoehe: h, breite: q.ext[2] }, pos: [q.center[0], wandTop + h / 2, q.center[2]] }]);
    });
    fahrmotoren.forEach(([p, b], i) => s2.push(['block', { id: `deckel-buckel-m${i + 1}`, material: pz.deckel ? mat : 'uhmw', lack: farbe, haube: !pz.deckel,
      dims: { laenge: b.max[0] - b.min[0], hoehe: b.max[1] - b.min[1], breite: b.max[2] - b.min[2] }, pos: [0, 1, 2].map((k) => (b.min[k] + b.max[k]) / 2) }]));
  }
  if (pz.front > 0) bleche('block', 'stirn', { u: innen, v: hoehe, n: { achse: 2, bereich: [-L / 2, -L / 2 + STIRN[pz.front]] }, anker: aufGrund }, umDeckel);
  if (pz.heck > 0) bleche('block', 'heckplatte', { u: innen, v: hoehe, n: { achse: 2, bereich: [L / 2 - KEIL[pz.heck], L / 2] }, anker: aufGrund }, umDeckel);

  // Aufrichter: Hebel liegt hinten auf dem Chassis (mit Deckel oben drauf); Gelenkwaffen können sich auch selbst aufrichten
  const aufrichterStufe = SLOTS.aufrichter.optionen[k.aufrichter]?.stufe || 0;
  if (aufrichterStufe) {
    // Die Klappe liegt auf dem Deckel. Gesucht wird der erste Platz, an dem ein Deckelstück trägt und weder eine Waffe beim
    // Drehen/Schwenken noch Rad oder Radschutz in die Klappe samt ihrem Aufschwung (42 mm nach vorn und oben) reicht:
    // erst breit hinten in der Mitte, dann schmal seitlich – vor, auf und hinter der Mitte.
    const deckelTop = (x, z) => s2.filter(([, o]) => /^deckel/.test(o.id) && o.pos && Math.abs(x - o.pos[0]) <= o.dims.laenge / 2 && Math.abs(z - o.pos[2]) <= o.dims.breite / 2)
      .reduce((m, [, o]) => Math.max(m, o.pos[1] + o.dims.dicke / 2), -Infinity);
    const balken = bp.parts.filter((p) => istRotor(p) && p.waffe?.achse === 'vertikal');
    const imWeg = [...umWaende.map((h) => ({ ...h, kreis: (b => b && { x: b.pos[0], z: b.pos[2], r: b.dims.laenge / 2 + 2 })(balken.find((b) => Math.abs((h.min[2] + h.max[2]) / 2 - b.pos[2]) < 1 && Math.abs((h.min[0] + h.max[0]) / 2 - b.pos[0]) < 1)) })), ...bp.parts.filter((p) => /^(rad-|radschutz-|buegel)/.test(p.id)).flatMap((p) => teilQuader(p, KAT).map((q) => ({ min: q.center.map((c, i) => c - q.ext[i] / 2), max: q.center.map((c, i) => c + q.ext[i] / 2) })))];
    const ax = B / 2 - 22;
    const plaetze = [[0, L / 2 - 10, 70], ...[-0.12, 0, 0.12, -0.25, 0.25, -0.35].flatMap((f) => [[ax, f * L, 24], [ax + 8, f * L, 16]])];
    const kandidaten = plaetze.map(([x, z, w]) => {
      const top = Math.min(deckelTop(x - w / 2 + 1, z - 6), deckelTop(x + w / 2 - 1, z - 6), deckelTop(x - w / 2 + 1, z + 6), deckelTop(x + w / 2 - 1, z + 6));
      const raum = { min: [x - w / 2, top, z + 8 - 42], max: [x + w / 2, top + 42, z + 8] };
      const frei = Number.isFinite(top) && !imWeg.some((h) => [0, 1, 2].every((i) => h.max[i] > raum.min[i] + 0.5 && raum.max[i] > h.min[i] + 0.5)
        // Der Horizontalbalken überstreicht einen Kreis, nicht seinen Hüllquader – Ecken außerhalb des Kreises sind frei
        && !(h.kreis && Math.hypot(Math.max(raum.min[0] - h.kreis.x, 0, h.kreis.x - raum.max[0]), Math.max(raum.min[2] - h.kreis.z, 0, h.kreis.z - raum.max[2])) > h.kreis.r));
      return { x, z, w, top, frei };
    });
    const platz = kandidaten.find((p) => p.frei);
    if (platz) s2.push(['block', { id: 'aufrichter', aufStufe: aufrichterStufe, material: 'alu7075', dims: { laenge: platz.w, hoehe: 8, breite: 16 }, pos: [platz.x, platz.top + 4, platz.z], farbe: '#2b2d31' }]);
    else s2.push(['block', { id: 'aufrichter', aufStufe: aufrichterStufe, material: 'alu7075', dims: { laenge: 70, hoehe: 8, breite: 16 }, an: 'grund', seite: 'oben', versatz: [0, L / 2 - 12], farbe: '#2b2d31' }]);
  }
  baue(bp, KAT, s2);
  for (const p of bp.parts) { p.zone = zoneVonTeil(p.id); p.stufe = pz[p.zone] || 0; }
  // Räder- und Waffen-Deko sitzt im drehenden Teil selbst
  for (const p of bp.parts) {
    if (p.id in dekoZone) p.zone = dekoZone[p.id];
    // Anbau-Grundformen: im drehenden Teil selbst (meshes.js, anbauFormen)
    const wm0 = /^(rotor|flipper|backe|axt)(-h)?$/.exec(p.id);
    const an = anbau.filter((a) => (a.ort === 'rad' ? p.art === 'antrieb' : wm0 && (a.waffe === 'beide' || (a.waffe === 'heck') === !!wm0[2])));
    if (an.length) p.anbau = an;
    if (p.art === 'antrieb' && radForm(k)) p.design = radForm(k);
    if (p.art === 'antrieb' && felgeForm(k)) p.felgeDesign = felgeForm(k);
    // Bauform der Waffe (nur fürs Aussehen)
    const wm = /^(rotor|flipper|backe|axt)(-h)?$/.exec(p.id);
    if (wm) p.design = waffenForm(k, wm[2] ? 'heckwaffe' : 'waffe');
    // Bauform des Keils (nur fürs Aussehen): Die hohen Formen wachsen bis zur Oberkante des Bots und darüber hinaus,
    // bleiben aber unter allem, was eine Waffe überstreicht
    if (/^keil(-[lr])?$/.test(p.id)) {
      if (keilForm(k)) p.design = keilForm(k);
      p.keilOben = Math.max(hoch, oben + wandHoehe) - p.pos[1];
      const x = [p.pos[0] - p.dims.breite / 2, p.pos[0] + p.dims.breite / 2], z = [p.pos[2] - p.dims.laenge / 2, p.pos[2] + p.dims.laenge / 2];
      // Reicht ein Schwenkbereich bis unter die Keilmitte (Axt schlägt vor dem Bot auf), bleibt der Keil flach
      const decke = umWaende.filter((b) => b.max[0] > x[0] && b.min[0] < x[1] && b.max[2] > z[0] && b.min[2] < z[1])
        .reduce((m, b) => Math.min(m, Math.max(b.min[1] - 1, p.pos[1] + p.dims.hoehe / 2)), Infinity);
      if (Number.isFinite(decke)) p.keilGrenze = decke - p.pos[1];
    }
    // Stil (nur fürs Aussehen): organisch = alles rund und weich, eckig = Bleche mit Kanten und Nieten
    if (k.stil === 'organisch') p.rund = true;
    // Eigene Farbe je Bauteil-Gruppe
    // Teile in Lack- oder Akzentfarbe erben deren Verlauf; Deko bringt ihren Verlauf im Farbwert mit
    if (typeof p.farbe === 'string' && /[>~]/.test(p.farbe)) {
      const v = verlaufAus(p.farbe), st = stilAus(p.farbe);
      p.farbe = v.farbe || undefined;
      if (v.bis) p.verlauf = { bis: v.bis, art: v.art };
      if (st) p.oberflaeche = st;
    } else if ((lackV.bis || lackStil) && (p.farbe === farbe || p.lack === farbe || p.huelle?.farbe === farbe)) {
      if (lackV.bis) p.verlauf = { bis: lackV.bis, art: lackV.art };
      if (lackStil) p.oberflaeche = lackStil;
    } else if ((akzentV.bis || akzentStil) && p.farbe === akzent) {
      if (akzentV.bis) p.verlauf = { bis: akzentV.bis, art: akzentV.art };
      if (akzentStil) p.oberflaeche = akzentStil;
    }
    for (const [gruppe, wert] of Object.entries(aussehen.teile || {})) {
      const g = TEIL_LACK[gruppe], v = verlaufAus(wert), c = v.farbe, st = stilAus(wert);
      if (!g || !c || !g.test.test(p.id)) continue;
      if (gruppe === 'reifen') { if (p.art === 'antrieb') p.farbe = c; continue; }
      if (gruppe === 'zaehne' || gruppe === 'nabe') {
        if (gruppe === 'nabe' && !(p.art === 'antrieb' || /^rotor/.test(p.id))) continue;
        const f = gruppe === 'zaehne' ? 'zahn' : 'nabe';
        p[`${f}Farbe`] = c; if (st) p[`${f}Oberflaeche`] = st; else delete p[`${f}Oberflaeche`];
        continue;
      }
      if (gruppe === 'felgen') { if (p.art === 'antrieb') { p.felge = c; if (st) p.felgeOberflaeche = st; else delete p.felgeOberflaeche; } continue; }
      p.farbe = c;
      if (v.bis) p.verlauf = { bis: v.bis, art: v.art }; else delete p.verlauf;
      if (st) p.oberflaeche = st; else delete p.oberflaeche;
      if (typeof p.lack === 'string') { p.lack = c; p.lackFest = true; }
    }
  }
  // Karosserie (karosserie.js): Rumpf, Panzerung, Radschutz, Waffenträger und flache Keile werden als eine Form gezeichnet, deren
  // Linien zur Kombination passen. Der Horizontalbalken überstreicht einen Kreis, kein Quadrat – neben ihm darf die Form breit werden.
  const balkenTeile = bp.parts.filter((p) => istRotor(p) && p.waffe?.achse === 'vertikal');
  const istBalken = (b) => balkenTeile.some((p) => Math.abs((b.min[2] + b.max[2]) / 2 - p.pos[2]) < 1 && Math.abs((b.min[1] + b.max[1]) / 2 - p.pos[1]) < 1);
  const radOben = boden + 2 * R, flach = k.chassis === 'invertierbar';
  karosserieAnlegen(bp, k, {
    L, B, unten, oben: hoch, bauart: bauartFuer(k, botForm(k), typ, heck ? heckTyp : null, vier), panzer: pz, akzent,
    frei: umWaende.filter((b) => !istBalken(b)),
    balken: balkenTeile.map((p) => ({ x: p.pos[0], y: p.pos[1], z: p.pos[2], r: p.dims.laenge / 2 + 4, h: p.dims.dicke / 2 + 4 })),
    quader: (p) => teilQuader(p, KAT), radVon: (p) => KAT.get(p.radId), buegel,
    voll: radschutz === 2 ? { tiefe: rad.specs.breite + 9, dach: flach ? radOben - 13.75 : radOben + 4.5, unter: boden + 6 } : null,
    kasten: radschutz === 1 ? { tiefe: rad.specs.breite + 9, dach: flach ? radOben - 13.75 : radOben + 4.5, schuerze: R + 6 } : null,
  });
  // Tattoos kleben auf einem Bauteil – auf dessen äußerster Fläche, also auch über Panzerlagen und Rippen
  for (const d of tattoos) {
    const t = { text: String(d.text ?? '').slice(0, 24), schrift: d.schrift || 'block', motiv: d.motiv || 'keins', kontur: d.kontur !== false, dreh: +d.dreh || 0,
      farbe: grundFarbe(d.farbe, ZIER.tattoo.farbe), groesse: begr(d.groesse ?? 1, 0.05, 20), u: begr(d.u, -5, 5), v: begr(d.v, -5, 5) };
    // Eigener Sticker: hochgeladenes PNG statt Text
    if (typeof d.bild === 'string' && d.bild.startsWith('data:image/')) Object.assign(t, { bild: d.bild, bildB: +d.bildB || 1, bildH: +d.bildH || 1, anteil: begr(d.anteil ?? 0.35, 0.01, 10) });
    const teil = tattooTeil(d);
    if (teil === 'form') t.richtung = FORM_SEITEN[d.richtung] ? d.richtung : 'oben';
    for (const p of tattooZiele(teil, bp.parts, d.form)) (p.tattoos ||= []).push(/^keil-[rl]$/.test(teil) && p.id === 'keil' ? { ...t, haelfte: teil.endsWith('r') ? 1 : -1 } : t);
  }
  bp.fahrwerk = fahrwerk(k.uebersetzung);
  // Elektrik: Leistungsgrenze des Akkus und Güte der Steuerung. Kopflast: schwere Frontwaffe ohne Keil oder Gabel, die sie abstützt.
  const frontWaffe = ['vspinner', 'hspinner', 'trommel', 'saege', 'hammer', 'crusher'].includes(typ);
  bp.elektrik = { watt: balance.akkuWatt[k.akku] ?? akkuOpt.watt, steuerung: funke.stufe, kopflast: frontWaffe && !['keil', 'gabel'].includes(k.front) ? 0.1 * st + (typ === 'hspinner' ? 0.1 : 0) : 0 };
  bp.sonder = SONDERWAFFEN.includes(typ) ? { typ, stufe: waffe.stufe } : null;
  bp.aufrichter = { stufe: Math.max(aufrichterStufe, waffenAufrichter), durchWaffe: waffenAufrichter > aufrichterStufe };
  bp.zonen = {
    panzer: pz, material: k.material || 'alu', L, B, oben: oben + wandHoehe + (deckel ? DECKEL[pz.deckel] : 0),
    profil: { waffe: waffenProfil(k.waffe), heck: heck ? waffenProfil(k.heckwaffe, 'heckwaffe') : null },
    breit: k.chassis === 'breit',
  };
  // Wirkung der Bauteile im Kampf – die Zahlen dazu stehen in der Balance-Tabelle (teile)
  const T = balance.teile;
  const hart = k.material === 'stahl' || k.material === 'titan';
  const allrad = an.raeder === 4;
  const akkuStufe = { klein: 1, mittel: 2, gross: 3 }[k.akku] || 1;
  const fwStufe = SLOTS.fahrwerk.optionen[k.fahrwerk]?.stufe || 0;
  const rw = RAD_WIRKUNG[radForm(k)] || {}, kw = k.front === 'keil' ? KEIL_WIRKUNG[keilForm(k)] || {} : {}, bf = BOT_FORMEN[botForm(k)];
  bp.wirkung = {
    fahrwerk: fwStufe,
    assistent: SLOTS.assistent.optionen[k.assistent]?.stufe || 0,
    motorMal: (T.fahrwerkMoment[fwStufe] ?? 1) * (rw.motorMal ?? 1) * (bf.motorMal ?? 1),
    lenkKraft: (T.fahrwerkLenk[fwStufe] ?? 1) * (T.steuerLenk[funke.stufe] ?? 1),
    lenkTempo: T.steuerWende[funke.stufe] ?? 1,
    abprall: T.abprall.map((x) => x * (hart ? T.abprallStahl : 1) * (bf.abprall ?? 1)),
    stoss: (k.material === 'uhmw' ? T.kunststoffStoss : 1) * T.magnetStoss[magnet] * (rw.stoss ?? 1) * (bf.stoss ?? 1) * (k.chassis === 'breit' ? T.breitStoss : 1),
    hub: (k.chassis === 'flach' ? T.flachHub : 1) * (bf.hub ?? 1),
    kippen: (k.chassis === 'breit' ? T.breitKippen : 1) * (rw.kippen ?? 1),
    wende: (k.chassis === 'breit' ? T.breitWende : 1) * (rw.wende ?? 1) * (bf.wende ?? 1),
    tempo: (k.material === 'stahl' ? T.stahlTempo : 1) * T.magnetTempo[magnet] * (rw.tempo ?? 1) * (bf.tempo ?? 1),
    grip: T.magnetGrip[magnet] * (T.fahrwerkGrip[fwStufe] ?? 1) * (rw.grip ?? 1) * (bf.grip ?? 1),
    radSchaden: T.radSchaden[radschutz] / (k.chassis === 'invertierbar' ? T.invertRad : 1) * (rw.radSchaden ?? 1) * (bf.radSchaden ?? 1),
    // Keilform (nur mit Keil vorne): Unterfahren, Anheben, Wegdrehen, Abprall und Frontschutz
    unterMal: kw.unter ?? 1, unterHub: kw.hub ?? 1, unterDreh: kw.dreh ?? 0, rammMal: (kw.ramm ?? 1) * (bf.ramm ?? 1), frontSchutz: (kw.schutz ?? 1) * (bf.schutz ?? 1),
    // Flachbau mit Horizontalspinner: Der Balken streicht dicht über dem Boden und erwischt öfter die Räder
    tiefSchlag: k.chassis === 'flach' && typ === 'hspinner' ? T.flachRad : 0,
    radKrit: T.radKrit[radschutz],
    invertierbar: k.chassis === 'invertierbar',
    // Die Unterbacke des Crushers ist selbst ein Keil
    frontRang: Math.max({ keine: 0, kufen: 1, keil: 2, gabel: 3 }[k.front] ?? 0, typ === 'crusher' ? 2 : 0),
    kufen: k.front === 'kufen',
    schaufel: typ === 'flipper', // die Flipper-Schaufel ist seine Front: Sie kommt unter Keil und Gabel, aber nicht immer
    allrad,
    anlaufMax: KAT.get(an.motor).specs.buerstenlos ? T.brushlessAnlauf : null,
    akkuDauer: T.akkuDauer[akkuStufe],
    sprint: akkuStufe,
    steuerAus: T.steuerAus[funke.stufe] ?? 0,
    buegel,
    hspinner: typ === 'hspinner',
    magnet, radschutz,
  };
  // Synergie: Manche Waffen leben erst mit dem passenden Bot richtig auf (z. B. Crusher mit Allrad und stabilem Chassis)
  const syn = synergieFaktor(typ, kennzahlen(bp, k).werte, an.raeder === 4);
  bp.zonen.profil.waffe = { ...bp.zonen.profil.waffe, faktor: bp.zonen.profil.waffe.faktor * syn, synergie: syn };
  return bp;
}

// ---------- Kennzahlen für die Garage ----------
// Angriff aus der Kampfstudie (werkzeug/studie, Reihe „duell“, Dez. 2026): jede Waffe gegen jede andere, mit der Fahrweise, die zu ihr
// passt (Flipper und Axt lauern, Horizontalspinner Hit-and-Run, Crusher als Einklemm-Bot). Grundwert je Stufe, angepasst nach der
// mittleren Siegquote der Waffe: 50 % = Grundwert, 80 % ≈ +18 %, 20 % ≈ −18 %. Gemessen auf Stufe I, III und V, dazwischen gemittelt.
// Nach Balance-Änderungen neu messen (python3 duell.py) und hier eintragen.
const ANGRIFF_STUFE = [8, 55, 70, 90, 105, 120];
const DUELL_SIEG = {
  crusher: [0.78, 0.79, 0.73], flipper: [0.74, 0.38, 0.39], hammer: [0.6, 0.78, 0.65], hspinner: [0.59, 0.39, 0.46],
  saege: [0.31, 0.49, 0.51], trommel: [0.36, 0.49, 0.58], vspinner: [0.3, 0.46, 0.4],
};
function angriffGrund(opt) {
  if (!opt || opt.typ === 'keine') return ANGRIFF_STUFE[0];
  const st = Math.min(5, opt.stufe || 1), t = DUELL_SIEG[opt.typ];
  const sieg = !t ? 0.5 : st <= 1 ? t[0] : st === 2 ? (t[0] + t[1]) / 2 : st === 3 ? t[1] : st === 4 ? (t[1] + t[2]) / 2 : t[2];
  return ANGRIFF_STUFE[st] * (0.7 + 0.6 * sieg);
}

const K_BEDARF = 1, K_FAHR = 0.6, K_ARM = 0.35;
const begrenze = (v) => Math.max(0, Math.min(100, Math.round(v)));
// Primärwerte sind offen: 100 ist ein Bezugspunkt (gut ausgebauter Bot), darüber geht es weiter – sonst verschwinden teure Ausbauten im Deckel
const offen = (v) => Math.max(0, Math.round(v));

export function kennzahlen(bp, k) {
  const s = computeStats(bp, KAT);
  const waffe = SLOTS.waffe.optionen[k.waffe] || SLOTS.waffe.optionen.keine;
  // Angriff: Stufe und gemessene Duellstärke der Waffe (siehe angriffGrund), verstärkt durch die Synergie mit dem restlichen Bot.
  // Die frühere Umrechnung aus Rotorenergie zeigte Trommel und Vertikalspinner III viel zu schwach.
  const pw = bp.zonen?.profil.waffe;
  let angriff = angriffGrund(waffe) * (pw?.synergie || 1);
  if (bp.sonder) angriff = ({ ramme: 20, flamme: 28, kanone: 32 }[bp.sonder.typ]) + 6 * Math.min(bp.sonder.stufe, 3);
  // Zweitwaffe zählt zur Hälfte, weil sie nur trifft, wenn man sich umdreht
  const heckOpt = hatHeckwaffe(k) ? SLOTS.heckwaffe.optionen[k.heckwaffe] : null;
  if (heckOpt && heckOpt.typ !== 'keine') angriff += angriffGrund(heckOpt) * 0.5;
  const pz = bp.zonen?.panzer || {};
  const matBonus = { alu: 0, uhmw: 8, stahl: 10, titan: 16 }[k.material] || 0;
  const panzerWert = 12 + Object.values(pz).reduce((a, b) => a + b, 0) * 4.5 + matBonus + (bp.wirkung?.radschutz || 0) * 5;

  // Bodennähe: wie tief liegt die vorderste Kante über dem Boden?
  let vorneZ = Infinity;
  for (const p of bp.parts) if (p.art === 'form' && !istRotor(p)) vorneZ = Math.min(vorneZ, teilQuader(p, KAT)[0].center[2] - teilQuader(p, KAT)[0].ext[2] / 2);
  let frontHoehe = Infinity;
  for (const p of bp.parts) {
    if (p.art !== 'form' || istRotor(p)) continue;
    const q = teilQuader(p, KAT)[0];
    if (q.center[2] - q.ext[2] / 2 < vorneZ + 40) frontHoehe = Math.min(frontHoehe, q.center[1] - q.ext[1] / 2 - s.boden);
  }
  const vier = ANTRIEB[k.antrieb]?.raeder === 4;
  const fw = bp.fahrwerk || fahrwerk(0);
  const el = bp.elektrik || { watt: 200, steuerung: 1, kopflast: 0 };
  // Spitzenbedarf so, wie ihn die Arena misst: Fahrmotoren ziehen selten alle ihren Blockierstrom, Rotoren beim Hochdrehen
  // ihre volle Motorleistung, Gelenkwaffen nur kurz beim Schlag (Messung 2026-12: Hammer ~150 W statt 470 W Blockierstrom)
  const U = s.spannung || 11.1;
  const armW = (s.arme || []).reduce((a, x) => a + (x.werte.antrieb.kat !== 'pneumatik' ? x.werte.antrieb.specs.strom * U : 0), 0);
  const bedarf = Math.max(30, (s.fahrStrom * U * K_FAHR + (s.waffen || []).reduce((a, w) => a + w.leistung / 0.85, 0) + armW * K_ARM) * K_BEDARF);
  const kraftProKg = s.beschleunigung || 0;
  s.vmax = radTempo(s.vmax);
  s.vmaxFahr = s.vmax * fw.tempo * balance.global.tempo * (bp.wirkung?.tempo ?? 1);
  return {
    stats: s,
    werte: {
      angriff: offen(angriff),
      panzerung: offen(panzerWert),
      // Schwere Bots erreichen ihr Leerlauftempo langsamer
      tempo: offen(s.vmax * fw.tempo * (bp.wirkung?.tempo ?? 1) * 3.6 * 8 * Math.min(1, Math.sqrt(1300 / s.masse))),
      schub: offen(s.schub * 3.5 * fw.kraft * (bp.wirkung?.grip ?? 1) * (0.7 + 0.3 * (bp.wirkung?.motorMal ?? 1))),
      wendigkeit: offen((50 + s.vmax * 3.6 * 2 - ((s.masse - 1000) / 80 + (vier ? 14 : 0)) / (bp.wirkung?.lenkKraft ?? 1)) * (fw.wende * (bp.wirkung?.wende ?? 1) * (bp.wirkung?.lenkTempo ?? 1)) ** 1.5),
      bodennaehe: begrenze(100 - Math.max(0, frontHoehe) * 6),
      strom: begrenze(el.watt / bedarf * 75),
      kontrolle: begrenze(22 + Math.min(el.steuerung, 3) * 22 + Math.max(0, el.steuerung - 3) * 6 + Math.min(1.15, kraftProKg / 25) * 18 - el.kopflast * 80),
      // Krit-Schaden: ×1 = 0, ×3 = 100
      kritSchaden: begrenze(((bp.zonen?.profil.waffe.kritSchaden ?? 2) * balance.global.kritMal - 1) * 50),
      krit: begrenze(((bp.zonen?.profil.waffe.krit || 0) + 0.02 * (bp.tuning?.praezision || 0)) * 250),
      stabilitaet: offen(110 - s.schwerpunktHoehe * 1.6 + (s.invertierbar ? 30 : 0) + [0, 14, 22, 30, 38][bp.aufrichter?.stufe || 0] + (bp.wirkung?.magnet || 0) * 8 + (bp.wirkung?.kippen < 1 ? 12 : 0)),
    },
  };
}

export const WERT_NAMEN = {
  angriff: 'Angriff', panzerung: 'Panzerung', tempo: 'Tempo', schub: 'Schub',
  wendigkeit: 'Wendigkeit', bodennaehe: 'Bodennähe', stabilitaet: 'Stabilität', krit: 'Krit-Chance', kritSchaden: 'Krit-Schaden',
  strom: 'Stromreserve', kontrolle: 'Kontrolle',
};

// ---------- Drei Ebenen der Bot-Werte ----------
// Ebene 1 (immer sichtbar): sechs Primärwerte als offene Punkte – 100 ist ein Bezugspunkt (gut ausgebauter Bot), keine Grenze.
// Ebene 2 (auf Knopfdruck): Sekundärwerte in vier Gruppen, in echten Einheiten oder Prozent.
// Ebene 3: Eigenschaften, die ein Bot hat oder nicht hat – als Abzeichen. Dazu Warnungen für verschenkte Energie.
export const PRIMAER = ['angriff', 'panzerung', 'tempo', 'wendigkeit', 'schub', 'stabilitaet'];
const pct = (v) => `${Math.round(v * 100)} %`;
const sek = (v) => `${String(Math.round(v * 10) / 10).replace('.', ',')} s`;
// Schadensarten und die Waffen, die sie austeilen (für „Material gegen …“)
const ART_WAFFE = [['wucht', 'vspinner', 'Spinner und Trommel'], ['schnitt', 'saege', 'Säge'], ['schlag', 'hammer', 'Axt'], ['druck', 'crusher', 'Crusher'], ['wurf', 'flipper', 'Flipper']];

export function ebenen(bp, k, werte) {
  const w = bp.wirkung || {}, pz = bp.zonen?.panzer || {}, profil = bp.zonen?.profil.waffe || {};
  const waffe = SLOTS.waffe.optionen[k.waffe] || SLOTS.waffe.optionen.keine;
  const resist = RESIST[k.material] || RESIST.alu;
  const aufrichter = SLOTS.aufrichter.optionen[k.aufrichter] || SLOTS.aufrichter.optionen.keine;
  const ab = w.abprall || [0, 0, 0, 0];
  const front = ['Nichts vorne', 'Kufen', 'Keil', 'Gabel'][w.frontRang ?? 0];
  const sekundaer = [
    { id: 'treffer', name: 'Treffer', werte: [
      { id: 'krit', name: 'Krit', wert: `${werte.krit / 2.5 | 0} %`, info: 'So oft trifft die Waffe kritisch.' },
      { id: 'kritSchaden', name: 'Krit ×', wert: `×${fmtZahl((profil.kritSchaden ?? 2) * balance.global.kritMal)}`, info: 'So viel mehr richtet ein kritischer Treffer an.' },
      { id: 'anlauf', name: 'Anlauf', lang: 'Anlauf-Krit (höchstens)', wert: `+${pct(w.anlaufMax ?? balance.global.anlaufMax)}`, info: 'Wer mit Schwung trifft, trifft öfter kritisch. Brushless-Antriebe zählen fast doppelt.' },
      { id: 'risiko', name: 'Rückschlag', wert: pct(profil.risiko || 0), info: 'Chance, dass die eigene Waffe bei einem Treffer zurückschlägt.', schlecht: true },
    ] },
    { id: 'schutz', name: 'Schutz', werte: [
      { id: 'abprall', name: 'Abprall', wert: `${fmtZahl(ab[Math.min(3, pz.front || 0)])} / ${fmtZahl(ab[Math.min(3, Math.min(pz.links || 0, pz.rechts || 0))])}`, info: 'Treffer unter so viel Schaden prallen ab – vorne / an den Seiten. Steigt mit der Panzerstufe, Stahl und Titan heben ihn.' },
      { id: 'radschutz', name: 'Räder', wert: pct(w.radSchaden ?? 1), info: 'So viel Schaden kommt an den Rädern an. Radkästen und Vollverkleidung senken ihn.', schlecht: true },
      { id: 'rueckstoss', name: 'Wegfliegen', wert: pct(w.stoss ?? 1), info: 'So weit schleudern Treffer den Bot weg. Kunststoff und Haftmagnete halten ihn am Boden.', schlecht: true },
      ...ART_WAFFE.map(([art, ic, name]) => ({ id: `resist-${art}`, icon: ic, name: kurzName(name), lang: `gegen ${name}`, wert: pct(resist[art] ?? 1), info: `So viel Schaden richtet ${name} an der Panzerung an. Unter 100 % hält das Material gut dagegen.`, schlecht: true, gut: (resist[art] ?? 1) < 0.95, mies: (resist[art] ?? 1) > 1.05 })),
    ] },
    { id: 'kontrolle', name: 'Kontrolle', werte: [
      { id: 'kontrolle', name: 'Kontrolle', wert: `${werte.kontrolle}`, info: 'Wie sauber der Bot auf Befehle reagiert: Steuerung, Kraft pro Kilo, Kopflast.' },
      { id: 'lenkung', name: 'Lenkung', lang: 'Lenkung aus nach hartem Treffer', wert: w.steuerAus ? sek(w.steuerAus) : 'nie', info: 'So lange ist die Lenkung nach einem harten Treffer weg.', schlecht: true },
      { id: 'ausdauer', name: 'Ausdauer', wert: w.akkuDauer >= 999 ? 'immer' : `${w.akkuDauer} s`, info: `So lange liefert der Akku volle Leistung, danach ${pct(balance.teile.akkuSchwund)}.` },
      { id: 'strom', name: 'Strom', wert: `${Math.round(werte.strom / 0.75)} %`, info: 'Akku-Leistung im Verhältnis zum Spitzenbedarf von Waffe und Antrieb. Unter 100 % bricht der Bot unter Last ein.' },
    ] },
    { id: 'boden', name: 'Bodenkampf', werte: [
      { id: 'bodennaehe', name: 'Bodennähe', wert: `${werte.bodennaehe}`, info: 'Wie tief die vorderste Kante liegt – je tiefer, desto eher kommt man unter den Gegner.' },
      { id: 'front', name: 'Front', wert: front, info: 'Wer unterfährt wen: Gabel schlägt Keil, Keil schlägt alles ohne Keil. Kufen gleiten, kommen aber nicht drunter.' },
      { id: 'wurf', name: 'Wurf', wert: pct(w.hub ?? 1), info: 'So hoch werfen Flipper und Spinner den Bot. Der Flachbau halbiert sie.', schlecht: true },
      { id: 'kippen', name: 'Kippen', wert: pct(w.kippen ?? 1), info: 'So leicht kippt der Bot um. Das breite Chassis senkt es stark.', schlecht: true },
      { id: 'aufrichter', name: 'Aufrichten', lang: bp.aufrichter?.durchWaffe ? 'Aufrichten (übernimmt die Waffe)' : 'Aufrichten', wert: (bp.aufrichter?.stufe || 0) ? ['', 'I', 'II', 'III', 'IV'][bp.aufrichter.stufe] : 'nein', info: 'Kommt nach einem Überschlag wieder auf die Räder.' },
    ] },
  ];
  const eigenschaften = [];
  const ei = (id, name, info) => eigenschaften.push({ id, name, info });
  if (w.invertierbar) ei('rueckenfahrt', 'Fährt auf dem Rücken', 'Liegt er auf dem Rücken, kämpft er einfach weiter – kein K.o. durch Umkippen. Auf der Seite hilft nur ein Aufrichter.');
  if (w.boost) ei('boost', 'Boost', `Umschalt oder L3: ${balance.teile.boostDauer} s lang +${Math.round((balance.teile.boostTempo - 1) * 100)} % Tempo.`);
  if (w.allrad) ei('wanddruck', 'Wanddruck', `Rammt er den Gegner mit Anlauf gegen die Bande, quetscht er ihn. Nur Drücken macht keinen Schaden. Mit einer kaputten Seite fährt er mit halber Kraft weiter.`);
  if ((w.frontRang ?? 0) >= 2) ei('unterfahren', w.frontRang === 3 ? 'Unterfährt alles' : 'Unterfährt', w.frontRang === 3 ? 'Kommt meistens auch unter Keile. Der Gegner verliert kurz die Haftung, dein nächster Treffer ist eher kritisch.' : 'Kommt meistens unter Gegner ohne Keil oder Gabel, gegen andere Keile mit Glück.');
  if (w.schaufel) ei('unterfahren', 'Schaufel', `Die Schaufelkante kommt unter Gegner ohne Front immer, unter einen Keil zu ${pct(balance.teile.schaufelUnter[2])}, unter eine Gabel zu ${pct(balance.teile.schaufelUnter[3])}. Wer darunter steckt, fliegt beim nächsten Wurf.`);
  if (waffe.typ === 'crusher') ei('drunter', 'Packt nur von unten', 'Die Backe packt nur, wenn die Unterbacke unter dem Gegner steckt: immer von der Seite und von hinten, von vorn nur gegen Gegner ohne Keil – mit einer Gabel auch gegen Keile.');
  if (w.kufen) ei('kufen', 'Gleitkufen', `Bleibt nirgends hängen, Bodensägen richten nur ${pct(balance.teile.kufenSaege)} an.`);
  if (w.buegel) ei('rammbuegel', 'Rammbügel', 'Keine kritischen Treffer aufs Heck, Rückwärtsrammen macht Schaden.');
  if ((bp.aufrichter?.stufe || 0) >= 4) ei('katapult', 'Katapult', 'Schleudert beim Aufrichten anliegende Gegner weg.');
  if (w.assistent) ei('kopilot', ['', 'Zielhilfe', 'Stabilisator', 'Kopilot'][w.assistent], ['', 'Dreht die Waffe von selbst auf den Gegner, solange du nicht lenkst.', 'Dazu: fängt Schleudern ab und hält nach Treffern die Richtung.', 'Dazu: hält Abstand zu Bande und Grube und zielt rundum.'][w.assistent]);
  const warnungen = [];
  // Aufrichter neben Flipper verbieten schon die Kombinationsregeln; die Axt richtet nur so gut auf wie Hebel I
  const waffenAuf = aufrichtFlipper(k) ? 3 : waffe.typ === 'hammer' ? 1 : 0;
  if (aufrichter.stufe && waffenAuf >= aufrichter.stufe) warnungen.push({ id: 'aufrichter', text: `${waffenAuf === 3 ? 'Der Flipper' : 'Die Axt'} richtet den Bot schon selbst auf – der ${aufrichter.name} bringt nichts und kostet ${aufrichter.energie} Energie.` });
  // Erst deutlich unter dem Bedarf warnen: knapp darunter merkt man im Kampf kaum etwas (der Startbot liegt bei gut 90 %)
  if (werte.strom < 60) warnungen.push({ id: 'strom', text: `Der Akku liefert nur ${Math.round(werte.strom / 0.75)} % des Spitzenbedarfs – unter Last bricht der Bot ein. Größerer Akku oder sparsamerer Antrieb.` });
  if ((bp.elektrik?.kopflast || 0) > 0) warnungen.push({ id: 'kopflast', text: 'Kopflastig: schwere Frontwaffe ohne Keil oder Gabel, die sie abstützt – der Bot reagiert schlechter.' });
  return { primaer: PRIMAER, sekundaer, eigenschaften, warnungen };
}
const kurzName = (n) => n.split(' ')[0];
const fmtZahl = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
