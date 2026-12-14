// Forschungsbaum: Forschungspunkte (FP) aus Kämpfen schalten Module frei und erhöhen das Energie-Budget.
import { SLOTS, WAFFEN } from './module.js';

export const START_ENERGIE = 45;

// Preisaufschlag (Balancing 26.11.2026): Bauteile 10 % teurer, Reaktoren 15 % – zusammen mit 20 % weniger Einkommen
// wächst die Werkstatt rund 30 % langsamer. Die Grundpreise unten bleiben lesbar, gerundet wird auf 5 FP.
const TEIL_PREIS = 1.1, REAKTOR_PREIS = 1.15;
const preis = (kosten, reaktor) => Math.round((kosten * (reaktor ? REAKTOR_PREIS : TEIL_PREIS)) / 5) * 5;

export const ZWEIGE = {
  waffen: 'Waffen',
  panzerung: 'Panzerung',
  antrieb: 'Antrieb',
  chassis: 'Chassis, Front & Aufrichter',
  energie: 'Energie & Extras',
};

// { id, zweig, name, kosten, braucht: [ids], energie?: Zusatz-Budget }
export const KNOTEN = [];
const knoten = (id, zweig, name, kosten, braucht = [], extra = {}) => KNOTEN.push({ id, zweig, name, kosten: preis(kosten, !!extra.energie), braucht, ...extra });

// Waffen: Stufe I jeder Waffenart ist von Anfang an frei – die Forschung macht sie nur stärker.
// Die Zahl ist der Grundpreis, auf den die Stufen II–V aufschlagen.
const waffenStart = { vspinner: 0, hspinner: 15, saege: 20, flipper: 25, trommel: 20, hammer: 30, crusher: 30 };
for (const [typ, kosten] of Object.entries(waffenStart)) {
  const name = WAFFEN[typ].name;
  knoten(`${typ}2`, 'waffen', `${name} II`, kosten + 45);
  knoten(`${typ}3`, 'waffen', `${name} III`, kosten + 120, [`${typ}2`]);
  knoten(`${typ}4`, 'waffen', `${name} IV`, kosten + 230, [`${typ}3`]);
  knoten(`${typ}5`, 'waffen', `${name} V`, kosten + 380, [`${typ}4`]);
}

knoten('uhmw', 'panzerung', 'Kunststoff', 20);
knoten('stahl', 'panzerung', 'Stahl', 20);
knoten('titan', 'panzerung', 'Titan', 90, ['stahl']);
knoten('dicke2', 'panzerung', 'Panzerstufe 2', 30);
knoten('dicke3', 'panzerung', 'Panzerstufe 3', 100, ['dicke2']);

knoten('speed1', 'antrieb', 'Sprinter-Getriebe', 20);
knoten('speed2', 'antrieb', 'Brushless-Antrieb', 75, ['speed1']);
// Allrad war von Anfang an frei und gewann in der Kampfstudie (Dez. 2026) fast die Hälfte mehr Kämpfe – jetzt ein früher Forschungsschritt
knoten('kraft1', 'antrieb', 'Allrad 4WD', 30);
knoten('kraft2', 'antrieb', 'Allrad Sprint', 95, ['speed1', 'kraft1']);
knoten('speed3', 'antrieb', 'Brushless Pro', 180, ['speed2']);
knoten('kraft3', 'antrieb', 'Allrad Brushless', 220, ['kraft2', 'speed2']);
knoten('kraft4', 'antrieb', 'Allrad Brushless Pro', 420, ['kraft3', 'speed3']);
knoten('fahrwerk1', 'antrieb', 'Fahrwerk Sport I', 40);
knoten('fahrwerk2', 'antrieb', 'Fahrwerk Renn II', 110, ['fahrwerk1']);
knoten('fahrwerk3', 'antrieb', 'Fahrwerk Profi III', 220, ['fahrwerk2']);
knoten('fahrwerk4', 'antrieb', 'Fahrwerk Werks IV', 380, ['fahrwerk3']);
knoten('steuerung4', 'antrieb', 'Vektor-Regler', 170, ['steuerung3']);
knoten('steuerung5', 'antrieb', 'Renn-Elektronik', 340, ['steuerung4']);

knoten('breit', 'chassis', 'Breites Chassis', 15);
knoten('flach', 'chassis', 'Flachbau', 35);
knoten('invertierbar', 'chassis', 'Invertierbares Chassis', 60, ['breit']);
knoten('aufrichter1', 'chassis', 'Aufrichter: Hebel I', 20);
knoten('aufrichter2', 'chassis', 'Aufrichter: Hebel II', 50, ['aufrichter1']);
knoten('aufrichter3', 'chassis', 'Aufrichter: Pneumatik III', 100, ['aufrichter2']);
knoten('aufrichter4', 'chassis', 'Aufrichter: Katapult IV', 180, ['aufrichter3']);
knoten('kufen', 'chassis', 'Gleitkufen', 10);
knoten('gabel', 'chassis', 'Gabel-Front', 90); // tiefstes Frontmodul, unterfährt alles – teuer erkauft

knoten('reaktor1', 'energie', 'Energie +10', 20, [], { energie: 10 });
knoten('reaktor2', 'energie', 'Energie +10', 50, ['reaktor1'], { energie: 10 });
knoten('reaktor3', 'energie', 'Energie +15', 100, ['reaktor2'], { energie: 15 });
knoten('reaktor4', 'energie', 'Energie +15', 170, ['reaktor3'], { energie: 15 });
knoten('reaktor5', 'energie', 'Energie +20', 260, ['reaktor4'], { energie: 20 });
knoten('reaktor6', 'energie', 'Energie +20', 380, ['reaktor5'], { energie: 20 });
knoten('reaktor7', 'energie', 'Energie +25', 520, ['reaktor6'], { energie: 25 });
knoten('reaktor8', 'energie', 'Energie +25', 700, ['reaktor7'], { energie: 25 });
knoten('reaktor9', 'energie', 'Energie +30', 900, ['reaktor8'], { energie: 30 });
knoten('reaktor10', 'energie', 'Energie +30', 1150, ['reaktor9'], { energie: 30 });
// Spätes Spiel: 15 weitere Stufen bis 645 Energie – genug für zwei voll ausgebaute Waffen, Fahrassistent und Rundumpanzer
knoten('reaktor11', 'energie', 'Energie +25', 1300, ['reaktor10'], { energie: 25 });
knoten('reaktor12', 'energie', 'Energie +25', 1450, ['reaktor11'], { energie: 25 });
knoten('reaktor13', 'energie', 'Energie +25', 1600, ['reaktor12'], { energie: 25 });
knoten('reaktor14', 'energie', 'Energie +25', 1750, ['reaktor13'], { energie: 25 });
knoten('reaktor15', 'energie', 'Energie +25', 1900, ['reaktor14'], { energie: 25 });
knoten('reaktor16', 'energie', 'Energie +30', 2050, ['reaktor15'], { energie: 30 });
knoten('reaktor17', 'energie', 'Energie +30', 2200, ['reaktor16'], { energie: 30 });
knoten('reaktor18', 'energie', 'Energie +30', 2350, ['reaktor17'], { energie: 30 });
knoten('reaktor19', 'energie', 'Energie +30', 2500, ['reaktor18'], { energie: 30 });
knoten('reaktor20', 'energie', 'Energie +30', 2650, ['reaktor19'], { energie: 30 });
knoten('reaktor21', 'energie', 'Energie +25', 2800, ['reaktor20'], { energie: 25 });
knoten('reaktor22', 'energie', 'Energie +25', 2950, ['reaktor21'], { energie: 25 });
knoten('reaktor23', 'energie', 'Energie +25', 3100, ['reaktor22'], { energie: 25 });
knoten('reaktor24', 'energie', 'Energie +25', 3250, ['reaktor23'], { energie: 25 });
knoten('reaktor25', 'energie', 'Energie +25', 3400, ['reaktor24'], { energie: 25 });
knoten('akku', 'energie', 'Akku M', 15);
knoten('akku2', 'energie', 'Akku L', 70, ['akku']);
knoten('steuerung2', 'energie', 'Funke Sport', 25);
knoten('steuerung3', 'energie', 'Kreisel-Regler', 85, ['steuerung2']);
knoten('assistent1', 'energie', 'Fahrassistent: Zielhilfe I', 1000, ['steuerung2']);
knoten('assistent2', 'energie', 'Fahrassistent: Stabilisator II', 2500, ['assistent1']);
knoten('assistent3', 'energie', 'Fahrassistent: Kopilot III', 4000, ['assistent2']);
knoten('buegel', 'energie', 'Rammbügel', 10);
knoten('radschutz1', 'panzerung', 'Radkästen', 20);
knoten('radschutz2', 'panzerung', 'Rad-Vollverkleidung', 70, ['radschutz1']);
knoten('magnet1', 'antrieb', 'Haftmagnete I', 35);
knoten('magnet2', 'antrieb', 'Haftmagnete II', 110, ['magnet1']);

export const knotenById = new Map(KNOTEN.map((k) => [k.id, k]));

// Feinschliff: unbegrenzt wiederholbar, jede Stufe teurer – hält die endlose Leiter am Laufen
export const TUNING = {
  panzer:  { name: 'Feinschliff Panzerung', pro: 0.06, info: 'Alle Bauteile halten mehr aus' },
  waffe:   { name: 'Feinschliff Waffe',     pro: 0.06, info: 'Treffer richten mehr Schaden an' },
  antrieb: { name: 'Feinschliff Antrieb',   pro: 0.04, info: 'Mehr Motormoment und Tempo' },
  praezision: { name: 'Feinschliff Präzision', pro: 0.02, info: 'Höhere Chance auf kritische Treffer' },
};
export const tuningKosten = (stufe) => Math.round(50 * 1.35 ** stufe);
export const tuningFaktor = (art, stufe) => 1 + TUNING[art].pro * (stufe || 0);

// Entwicklermodus: alle Module, Waffenstufen und Panzerstufen frei, Energie unbegrenzt. Schalter im Tab „Balance“.
export const dev = { an: false };

// Turnierbau: Der Turnier-Bot darf alles verbauen, was es gibt – begrenzt nur durch die Energie seiner Klasse.
// An und aus schaltet app.setzeBau (main.js); die Grenze gilt auch im Entwicklermodus.
// forschung: Turnier mit Turnierforschung – dann zählt die Forschung des Spielers, die Energie bleibt die der Klasse.
export const turnierBau = { an: false, budget: Infinity, forschung: false };
export const allesFrei = () => dev.an || (turnierBau.an && !turnierBau.forschung);
export const energieUnbegrenzt = () => (turnierBau.an ? turnierBau.budget === Infinity : dev.an);

export function energieBudget(erforscht) {
  if (turnierBau.an) return turnierBau.budget === Infinity ? 999 : turnierBau.budget;
  if (dev.an) return 999;
  return START_ENERGIE + KNOTEN.filter((k) => k.energie && erforscht.has(k.id)).reduce((s, k) => s + k.energie, 0);
}

export const verfuegbar = (option, erforscht) => allesFrei() || ((!option.frei || erforscht.has(option.frei)) && (!option.frei2 || erforscht.has(option.frei2)));
// Höchste Panzerstufe pro Sektion
export const panzerGrenze = (erforscht) => (allesFrei() || erforscht.has('dicke3') ? 3 : erforscht.has('dicke2') ? 2 : 1);
export const erforschbar = (k, erforscht) => !erforscht.has(k.id) && k.braucht.every((b) => erforscht.has(b));

// Früher erforschbar, jetzt Turnierpreise (src/turnierPreise.js): Wer sie gekauft hatte, bekommt die Punkte zurück (main.js)
export const GESTRICHEN = { heckwaffe: preis(60), chrom: preis(70), cfk: preis(90) };

// Was schaltet ein Knoten frei? (für die Anzeige)
export function schaltetFrei(id) {
  const out = [];
  for (const [slot, def] of Object.entries(SLOTS)) {
    for (const [oid, o] of Object.entries(def.optionen)) if (o.frei === id) out.push(`${def.name}: ${o.name}`);
  }
  const k = knotenById.get(id);
  if (id === 'dicke2' || id === 'dicke3') out.push(`Panzerung bis Stufe ${id.slice(-1)} je Sektion`);
  if (k?.energie) out.push(`+${k.energie} Energie-Budget`);
  return out;
}
