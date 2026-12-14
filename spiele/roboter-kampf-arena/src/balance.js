// Balance: Alles, was man zum Austarieren braucht, an einer Stelle. Der Admin-Bereich ändert diese Werte,
// gespeichert wird nur die Abweichung vom Standard (im Browser).
//
// Schaden einer Waffe = Grundschaden (Physik) × Stufenfaktor × Synergie × Schaden gesamt
//   Kritische Treffer: Chance (krit) und Schadensmultiplikator (kritSchaden) sind je Waffe verschieden –
//                      viele schwache Krits bei der Säge, seltene vernichtende bei Axt und Kanone.
//   Stufenfaktor: je Waffe fünf Werte (Stufe I–V) – so wird eine Waffe früh stark oder spät stark.
//   Synergie:     1 + Summe der Beiträge. Allrad zählt voll, sobald der Bot vier Räder hat;
//                 die übrigen Beiträge hängen am Garagenwert (0–100): Beitrag = Koeffizient × (Wert − 50) / 50.
import { speicherLesen, speicherSchreiben } from './ui.js';

const KEY = 'botschmiede.balance.v1';

export const SYN_NAMEN = { allrad: 'Allrad', stabilitaet: 'Stabilität', tempo: 'Tempo', schub: 'Schub', kontrolle: 'Kontrolle', panzerung: 'Panzerung' };

export const STANDARD = {
  // kritMal: allgemeiner Multiplikator auf den Krit-Schaden aller Waffen (der Wert je Waffe steht unten)
  // tempo: Fahr- und Drehtempo aller Bots (1 = so schnell, wie die Motoren hergeben)
  // hausLeben: Lebenspunkte der Hausbots als Anteil dessen, was ihre Panzerung eigentlich hergibt
  // hausAbprall: Abprall-Schwelle der Hausbots als Anteil der normalen (rundum Stahl Stufe 3 ließe sonst die meisten Treffer abprallen)
  // hausSaege: zusätzlicher Anteil davon für die Säge (ihre feinen Schnitte prallen an Stahl sonst fast immer ab)
  // superBasis/superWucht: Glückstreffer – jeder kritische Treffer kann zusätzlich die getroffene Sektion sofort
  //   ausschalten. Chance = superBasis + superWucht × (Anteil der Sektion, den der Treffer wegnehmen würde, höchstens 1),
  //   geteilt durch die Panzerung. Starke Waffen landen ihn also öfter, aber jede Waffe kann Glück haben.
  // trefferMax/kritMax: Kein Ein-Treffer-K.o. – ein Treffer nimmt höchstens so viel einer Sektion, ein kritischer kritMax
  // innenMax/innenKritMax: so viel von Akku oder Steuerung nimmt ein Treffer höchstens, solange die Außenhaut davor heil ist
  //   (ist sie weg, gelten trefferMax/kritMax – wer den Gegner aufknackt, kann schnell gewinnen)
  // innenLeben: Lebenspunkte von Akku und Steuerung × diesem Wert (Grundwert 45 je Sektion, siehe zonen.js)
  // kritDurch: so viel mehr geht bei einem kritischen Treffer von einer Außen-Sektion ins Innenleben (Akku, Steuerung)
  // Längere Kämpfe (2026-11-30): Schaden 1 → 0,7, Glückstreffer 4 %/30 % → 3 %/20 %, Krit nimmt höchstens 60 % statt 75 %,
  // Krit-Durchschlag 0,3 → 0,15, Akku und Steuerung × 1,3. Mittlere Kampfdauer 30 → 49 s (Messung in BALANCING.md)
  global: { schaden: 0.7, kritMal: 1, anlaufMax: 0.2, tempo: 0.8, hausLeben: 0.18, hausAbprall: 0.5, hausSaege: 0, superBasis: 0.03, superWucht: 0.2, trefferMax: 0.45, kritMax: 0.6, kritDurch: 0.15, innenLeben: 1.3, innenMax: 0.25, innenKritMax: 0.35 },
  akkuWatt: { klein: 200, mittel: 380, gross: 480 },
  // Bauteile: Jedes Teil hat eine eigene, deutliche Wirkung. Listen sind je Stufe (Index 0 = ohne).
  teile: {
    abprall: [0, 2, 4, 7],          // Panzerstufe: Treffer unter so vielen Schadenspunkten prallen an einer Außen-Sektion ab
    abprallStahl: 1.6,              // Stahl und Titan heben diese Schwelle
    stahlTempo: 0.9,                // Stahl ist schwer und kostet Tempo
    kunststoffStoss: 0.5,           // Kunststoff schluckt Rückstoß: so viel vom Wegschleudern bleibt
    radSchaden: [1.7, 1.0, 0.55],   // Schaden auf die Räder: offen, Radkästen, Vollverkleidung
    radKrit: [0.15, 0.05, 0],       // zusätzliche Krit-Chance auf Räder
    flachHub: 0.5,                  // Flachbau: so viel vom Hochwerfen kommt an
    breitKippen: 0.35,              // Breit: so viel vom Umkippen kommt an
    breitWende: 0.85,               // Breit dreht langsamer
    breitStoss: 0.85,               // Breit steht stabiler: so viel vom Wegschleudern kommt an
    flachRad: 0.5,                  // Flachbau + Horizontalspinner: Chance, dass ein Treffer statt Front/Heck/Deckel ein Rad erwischt
    formStaerke: 1.5,               // Waffen-Bauformen: Abweichung vom Neutralwert × (2026-12-11: deutlicher, vorher 1)
    invertRad: 1.5,                 // Invertierbar: Räder halten so viel mehr aus
    unterfahrDauer: 1.0,            // Sekunden ohne Bodenhaftung für den, der unterfahren wird
    unterfahrKipp: 4,               // Unterfahren: höchste Kipp-Drehrate (rad/s) – die Kante hebt sich an, der Bot rollt nicht auf den Rücken (vorher ~20)
    unterfahrKrit: 0.25,            // Krit-Bonus des Unterfahrenden auf den nächsten Treffer
    schaufelUnter: [1, 1, 0.85, 0.7], // Flipper-Schaufel: Chance je Zusammenstoß, unter die Front zu kommen – gegen nichts, Kufen, Keil, Gabel
    // Keil und Gabel (2026-12-11): Chance je Zusammenstoß, unter die gegnerische Front zu kommen – gegen nichts, Kufen, Keil, Gabel.
    // Meistens gewinnt die flachere Front, aber nicht immer; gleiche Fronten würfeln. Vorher fest: höherer Rang kam immer drunter.
    keilUnter: [0.95, 0.85, 0.3, 0.1],
    gabelUnter: [0.97, 0.9, 0.8, 0.3],
    schaufelDauer: 0.4,             // Flipper-Schaufel unterfährt: so viele Sekunden ohne Haftung (kein Krit-Bonus – den Rest erledigt der Wurf)
    schaufelHub: 0.4,               // … und so viel vom Anheben beim Unterfahren
    dekoAb: 0.15, dekoWucht: 12,    // Deko: Chance je Treffer an ihrer Sektion abzufallen = dekoAb × (1 + Energie / dekoWucht), Krit ×2
    kufenSaege: 0.3,                // Gleitkufen: Schaden durch Bodensägen
    // Allrad: Rammt er den Gegner mit Anlauf gegen die Wand, Schaden je m/s über wandAb (höchstens 2 m/s zählen, alle 1,2 s).
    // Bis 2026-12-11 waren es 5 Punkte alle 0,6 s, solange er nur drückte – stehendes Schieben bewegt nichts und kostet jetzt nichts.
    wandSchaden: 9, wandAb: 0.7,
    ausbruchZeit: 1.6,              // An die Bande gedrückt: so viele Sekunden kräftig lenken, bis der Schieber seitlich abrutscht
    notlauf: 0.5,                   // Allrad: Fahrleistung mit einer zerstörten Radseite
    brushlessAnlauf: 0.35,          // Brushless: höchster Krit-Bonus aus dem Anlauf (sonst global.anlaufMax)
    akkuDauer: [0, 60, 150, 999],   // Sekunden bis der Akku nachlässt: S, M, L
    akkuSchwund: 0.75,              // Leistung danach
    // Sprint (Umschalt / R1 / L3): Tempo ×sprintTempo, solange der Vorrat reicht. Vorrat in Sekunden und Sekunden bis
    // zum vollen Nachladen je Akku S, M, L. Leergefahren springt er erst ab sprintMin des Vorrats wieder an.
    sprintTempo: 1.4, sprintDauer: [0, 1.0, 1.6, 2.5], sprintLaden: [0, 9, 8, 6], sprintMin: 0.3,
    sprintAbprall: 1.35,            // Sprint: so viel stärker prallen die Bots beim Zusammenstoß auseinander
    // Schleichen (C / L1): langsam und genau, volle Schubkraft. Die Bots prallen kaum voneinander ab, man bleibt dran.
    schleichTempo: 0.45, schleichLenk: 0.7, schleichAbprall: 0.3,
    // Ruhe-Krit: Säge, Flipper, Axt, Crusher, Flammenwerfer und Kanone treffen eher kritisch, wenn sie nah und ruhig am
    // Gegner stehen. Der Bonus baut sich in ruheAufbau Sekunden auf (schneller beim Schleichen), solange der Bot langsamer
    // als ruheTempo fährt und höchstens ruheAbstand (m) vom Gegner entfernt ist. Drehende Waffen bleiben beim Anlauf-Bonus.
    ruheMax: 0.2, ruheSchleichMax: 0.3, ruheAufbau: 1.2, ruheTempo: 0.5, ruheAbstand: 0.15,
    steuerAus: [0, 0.6, 0.3, 0, 0, 0], // Sekunden ohne Lenkung nach hartem Treffer: Basis, Sport, Kreisel, Vektor, Renn
    steuerWende: [1, 1, 1, 1, 1.15, 1.3], // Drehtempo je Steuerung
    steuerLenk: [1, 1, 1, 1, 1.3, 1.6],  // Lenkkraft je Steuerung
    fahrwerkMoment: [1, 1.2, 1.4, 1.65, 1.9], // Fahrwerk Serie bis IV: Antriebsmoment
    fahrwerkLenk: [1, 1.3, 1.6, 2, 2.4],      // … Lenkkraft (wie hart die Drehung nachgeregelt wird)
    fahrwerkGrip: [1, 1.05, 1.1, 1.15, 1.2],  // … Reifenhaftung
    flipperMin: 0.5,                 // Flipper: Wurfkraft bei kurzem Antippen der Leertaste (× der Nennkraft)
    flipperMax: [1.7, 2.0, 2.3, 2.6, 3.0],      // Flipper I–V: Wurfkraft voll aufgeladen (Leertaste gehalten) – je höher die Stufe, desto mehr Energie
    flipperLadezeit: [3.2, 2.7, 2.2, 1.8, 1.4], // Flipper I–V: Sekunden Leertaste halten bis zur vollen Ladung
    flipperPause: 2.5,               // Flipper: Sekunden Druckluft nachfüllen nach jedem Wurf, erst dann lädt er wieder
    flipperHebel: 0.75,              // Flipper im Crusher gefangen: Chance (voll geladen), die Backe beim Wurf aufzudrücken
    flipperFall: 2.5,                // Aufprall nach einem Flipper-Wurf zählt so viel mal (vor dem 26.11.: 2)
    flipperDurch: 0.2,               // … und so viel mehr davon geht durch die Platte bis zu Akku und Steuerung (Wurf sonst 0,1)
    fallSchaden: 12,                  // Aufprall: Schaden je m/s über der Schwelle von 2 m/s
    flipperHoehe: [0.24, 0.36, 0.52, 0.78, 1.05], // Flipper I–V: Wurfhöhe in m bei Nennkraft und 1,5 kg Gegner
    fallExtra: 6,                    // … zusätzlich quadratisch über 3,5 m/s – hohe Würfe tun richtig weh
    flugHoehe: 1.1,                  // Treffer werfen einen Bot höchstens so hoch (m) – nur Flipper-Würfe dürfen höher
    rotorStoss: 0.5,                 // Spinner, Trommel, Säge: so viel vom Stoß ihrer Treffer kommt an (bei 1 warf ein Horizontalspinner den Gegner je Treffer rund 2 m weit)
    allradQuer: 0.35,                // Allrad: Anteil der Querhaftung, der beim Lenken bleibt (vier Räder radieren sonst gegeneinander)
    offenDurch: 0.65,               // Ist eine Außen-Sektion schon zerstört, geht so viel eines Treffers dort ins Innenleben
    steuerSchwelle: 8,              // ab so viel Schaden zählt ein Treffer als hart
    aufrichterPause1: 6,            // Hebel I: Sekunden zwischen zwei Versuchen
    katapultStoss: 1.6,             // Katapult IV: schleudert anliegende Gegner weg (m/s)
    buegelRamm: 6,                  // Rammbügel: Schaden je m/s beim Rückwärtsrammen
    magnetStoss: [1, 0.7, 0.45],    // Magnete: so viel vom Wegschleudern bleibt
    magnetGrip: [1, 1.3, 1.6],      // Magnete: Traktion und Schub
    magnetTempo: [1, 0.98, 0.95],   // Magnete bremsen etwas
    crusherGriff: 2,                // Crusher: Mindestdauer eines Griffs in Sekunden (wer vor dem Stich loskommt, bleibt heil) …
    crusherGriffPlus: 1.5,          // … plus bis zum 1,6-Fachen davon, je nach Klemmkraft gegen den Schub des Gegners
    crusherPause: 2,                // … und Pause, bevor er wieder zupacken kann
    crusherAbprall: 0.35,           // … und so viel von der Abprall-Schwelle der Panzerung gilt für sein stetiges Quetschen
    // Crusher-Biss: Er macht keinen Flächenschaden, sondern drückt das Bauteil unter seiner Spitze kaputt, wenn sein Druck
    // dessen Härte übersteigt. Sonst bleibt eine Delle, und der Druck sammelt sich dort für den nächsten Biss.
    crusherBiss: [1.0, 1.7, 2.7, 3.0, 3.3],  // Biss-Stärke je Stufe I … V (× Synergie)
    crusherStich: 3,                // … so lange muss er festhalten, bis er einmal mit Wucht zusticht (vorher kein Schaden)
    crusherDelle: 0.5,              // … ein Biss, der nicht durchkommt, hinterlässt so viel seiner Stärke als Delle
    crusherHaerteRad: 0.9,          // Härte: Rad …
    crusherHaerteRadschutz: 1.0,    // … plus je Radschutz-Stufe (Kästen / Vollverkleidung)
    crusherHaertePlatte: 1.0,       // Härte: Front, Heck, Deckel (÷ Druck-Faktor des Materials)
    crusherHaerteWaffe: 3.0,        // Härte: Waffe
    crusherHaerteInnen: 1.6,        // Härte: Akku, Steuerung (erreichbar, wenn der Deckel aufgeknackt ist)
    crusherHaertePanzer: 0.9,       // Härte je Panzerstufe der Sektion (am Rad die Hälfte)
    crusherInnen: 0.34,             // Akku oder Steuerung: so viel ihres vollen Werts nimmt ein Biss, der durchkommt
    crusherVerkleidung: 0.4,        // Biss durch die Vollverkleidung: so viel der Seite gibt nach, das Rad dahinter bleibt heil
    crusherRadSeite: 0.35,          // Zerquetschtes Rad: so viel der Seiten-Sektion geht mit
    crusherSchliessZeit: 3,         // Crusher: Sekunden, bis die Backe ganz unten ist und volle Kraft hat
    crusherAnfang: 0.4,             // … Anteil der Biss-Stärke direkt nach dem Drücken
    crusherHalt: 0.25,              // … so weit (m) muss sich der Gegner aus der Backe ziehen, um loszukommen
    trommelStoss: 0.5,              // Trommel: so viel vom Rückstoß ihrer Treffer kommt beim Gegner an (sie warf ihn sonst dauernd aus der Bahn)
    saegeAbprall: 0.1,              // Säge: so viel von der Abprall-Schwelle der Panzerung gilt für ihre feinen Schnitte
    saegeBiss: 0.05,                // … Anteil der Rotorenergie, den ein Schnitt kostet (Drehzahl)
    saegeSchnitt: 3.6,              // … Schnittleistung je Sekunde Kontakt (× Stufe × Synergie, wie alle Waffen)
    saegeAnfang: 0.3,               // … Anteil davon beim ersten Kontakt
    saegeAnlauf: 1.2,               // … Sekunden Kontakt, bis sie voll schneidet
    saegeLuecke: 0.45,              // … reißt der Kontakt länger ab, beginnt sie von vorn
    saegeNachdruck: 0.12,           // … so schnell (m/s) schiebt sie sich beim Schneiden nach
    saegeGriff: 0.5,                // … so fest beißt sie sich im Gegner fest (Crusher = 1)
    saegeHalt: 0.12,                // … so weit (m) muss sich der Gegner aus dem Biss ziehen, um loszukommen
    axtPause: 1.6,                  // Axt: Sekunden zum Ausholen zwischen zwei Hieben
    hspinnerAusfall: 0.08,          // Horizontalspinner: Chance je Treffer, dass der Rotor blockiert
    hspinnerSelbst: 0.02,           // … und Anteil des Schadens, den er sich bei jedem Treffer selbst zufügt
    hspinnerDrift: 1.8,             // … zieht beim Lenken so viel stärker aus der Spur
    rpmSchwelle: 0.22,              // Rotor-Treffer gilt als hart ab diesem Anteil der vollen Rotorenergie (kritisch oder ≥ steuerSchwelle Schaden immer)
    rpmRest: 0.35,                  // Harter Treffer: so viel Drehzahl behält der eigene Rotor (zusätzlich zum normalen Energieverlust)
    rpmGegner: 0.75,                // … und so viel der Rotor des Getroffenen
    rpmWaffeAufWaffe: 0.75,         // Waffe trifft Waffe: Restdrehzahl beider wird zusätzlich damit malgenommen
    rpmStocken: 0.4,                // Sekunden, bevor der Motor wieder hochfährt
    rpmHochlauf: 0.2,               // … dann zieht er erst mit so viel seiner Kraft …
    rpmErholung: 4.5,               // … und ist nach so vielen Sekunden wieder bei voller Kraft
    rpmLangsam: 2.5,                // Langsamer Rotor: Krit-Chance und Stoß × (Drehzahlanteil hoch diesem Wert)
    // Mehr Varianz (2026-12-11): Harte Treffer bremsen den eigenen Rotor stärker (rpmRest 0,6 → 0,35), er läuft länger
    // wieder hoch (Erholung 3 → 4,5 s, Anlauf langsamer). Halbe Drehzahl macht kaum Schaden, volle trifft öfter kritisch.
    rpmSchaden: 1.5,                // Rotorschaden × Drehzahlanteil hoch diesem Wert (zusätzlich zur Energie)
    rpmVollKrit: 0.8,               // Krit-Chance bis zu so viel höher, wenn der Rotor über 85 % Drehzahl hat (Spinner und Trommel: je Waffe unter waffen.*.drehzahl)
    rpmAnlauf: 0.7,                 // Anlaufmoment der Rotoren (ohne Säge): kleiner = länger hochfahren
    // Endtempo (2026-12-11): Die schnellen Antriebe wurden zu heftig. Raddrehzahl × Radius bis tempoKnie (m/s) bleibt,
    // was darüber liegt, zählt nur zu tempoUeber. Standardantrieb (1,5 m/s) unverändert, Rennmotor rund 20 % langsamer.
    tempoKnie: 2.2, tempoUeber: 0.6,
  },
  waffen: {
    // früh stark, wächst kaum
    // drehzahl (2026-12-11), je Stufe I–V: rest = Drehzahl, die nach einem harten Treffer bleibt; vollKrit = so viel höhere
    // Krit-Chance bei voller Drehzahl; vollWucht = so viel mehr Krit-Schaden bei voller Drehzahl. Die große Scheibe hat den
    // größten Impact und verliert am meisten – je größer (Stufe), desto ausgeprägter.
    vspinner: { stufen: [1.25, 1.1, 1.0, 1.05, 1.15], krit: 0.10, kritSchaden: 2.0, risiko: 0.14, syn: {},
      drehzahl: { rest: [0.4, 0.35, 0.3, 0.27, 0.25], vollKrit: [0.8, 0.9, 1.0, 1.1, 1.25], vollWucht: [1.15, 1.2, 1.3, 1.4, 1.5] } },
    // 2026-11-26: Säge schneidet in kleinen Schnitten und wird heiß – die kleinen Blätter (I, II) brauchen dafür mehr Biss
    saege:    { stufen: [3.5, 3.0, 2.5, 2.7, 3.0], krit: 0.15, kritSchaden: 1.6, risiko: 0.05, syn: { kontrolle: 0.2 } },
    // gleichmäßig
    // Horizontalspinner: viel Masse außen, verliert fast so viel wie die Scheibe, trifft voll hochgedreht etwas weniger brutal
    hspinner: { stufen: [1.2, 1.5, 2.1, 2.3, 2.5], krit: 0.12, kritSchaden: 2.4, risiko: 0.12, syn: { stabilitaet: 0.25 },
      drehzahl: { rest: [0.45, 0.4, 0.36, 0.33, 0.3], vollKrit: [0.6, 0.7, 0.8, 0.9, 1.0], vollWucht: [1.1, 1.15, 1.2, 1.25, 1.3] } },
    // Trommel: kleiner Durchmesser – verliert wenig Drehzahl, aber auch voll hochgedreht kaum mehr Krit (Glückstreffer bleiben möglich)
    trommel:  { stufen: [0.6, 0.62, 0.62, 0.74, 0.9], krit: 0.07, kritSchaden: 1.8, risiko: 0.07, syn: { schub: 0.2 },
      drehzahl: { rest: [0.72, 0.7, 0.67, 0.64, 0.6], vollKrit: [0.15, 0.2, 0.25, 0.3, 0.35], vollWucht: [1, 1, 1.05, 1.05, 1.1] } },
    flipper:  { stufen: [1.0, 1.0, 1.0, 1.3, 1.6], krit: 0.10, kritSchaden: 2.0, risiko: 0.04, syn: { schub: 0.3 } },
    // spät stark, braucht den passenden Bot
    // 2026-11-26: Axt um 20 % schwächer – sie beendete Kämpfe zu schnell über Akku und Steuerung
    hammer:   { stufen: [0.42, 0.46, 0.42, 0.48, 0.52], krit: 0.12, kritSchaden: 2.2, risiko: 0.12, syn: { stabilitaet: 0.35 } },
    // Balancing-Studie 2026-11: Stufe IV/V und Synergie stark zurückgenommen – mit Allrad, breitem Chassis und Magneten kam der
    // Crusher auf den sechsfachen Schadensfaktor der anderen Waffen
    crusher:  { stufen: [0.7, 0.85, 1.1, 1.5, 1.9], krit: 0.08, kritSchaden: 2.2, risiko: 0, syn: { allrad: 0.2, stabilitaet: 0.25, schub: 0.1 } },
  },
};

const kopie = (o) => JSON.parse(JSON.stringify(o));

function mischen(ziel, quelle) {
  for (const [k, v] of Object.entries(quelle || {})) {
    if (!(k in ziel)) continue;
    if (Array.isArray(ziel[k])) { if (Array.isArray(v)) ziel[k] = ziel[k].map((x, i) => (Number.isFinite(v[i]) ? v[i] : x)); }
    else if (ziel[k] && typeof ziel[k] === 'object' && k !== 'syn') mischen(ziel[k], v);
    else if (k === 'syn') ziel[k] = Object.fromEntries(Object.entries(v || {}).filter(([n, x]) => SYN_NAMEN[n] && Number.isFinite(x) && x !== 0));
    else if (Number.isFinite(v)) ziel[k] = v;
  }
  return ziel;
}

export const balance = mischen(kopie(STANDARD), speicherLesen(KEY, null));
// Gespeicherte Stände mit dem früheren Standard der Hausbots (30 %) ziehen auf den neuen mit
if (balance.global.hausLeben === 0.3) balance.global.hausLeben = STANDARD.global.hausLeben;
// … ebenso die früheren Standardwerte von Axt und Horizontalspinner
const alt = { hammer: [0.85, 0.95, 1.1, 1.6, 2.1], hspinner: [1.0, 1.0, 1.0, 1.3, 1.6] };
for (const [typ, stufen] of Object.entries(alt)) {
  if (JSON.stringify(balance.waffen[typ].stufen) === JSON.stringify(stufen)) balance.waffen[typ] = kopie(STANDARD.waffen[typ]);
}
// Balancing-Studie 2026-11: Wer die alten Standardwerte gespeichert hat, bekommt die neuen
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const studieAlt = { crusher: [0.7, 0.85, 1.1, 2.0, 3.0], trommel: [0.95, 1.0, 1.05, 1.35, 1.65], saege: [1.15, 1.05, 1.0, 1.2, 1.4], vspinner: [1.25, 1.1, 1.0, 1.15, 1.3], hammer: [0.6, 0.7, 0.8, 1.15, 1.5] };
for (const [typ, stufen] of Object.entries(studieAlt)) if (gleich(balance.waffen[typ].stufen, stufen)) balance.waffen[typ] = kopie(STANDARD.waffen[typ]);
// Crusher mit langsamer Backe (2026-11-16): Wer die alten, kurzen Griffzeiten gespeichert hat, bekommt die neuen
if (balance.teile.crusherGriff === 0.8 && balance.teile.crusherGriffPlus === 1.2) Object.assign(balance.teile, { crusherGriff: STANDARD.teile.crusherGriff, crusherGriffPlus: STANDARD.teile.crusherGriffPlus });
if (gleich(balance.teile.flipperHoehe, [0.35, 0.45, 0.55, 0.7, 0.85])) balance.teile.flipperHoehe = [...STANDARD.teile.flipperHoehe];
if (gleich(balance.teile.magnetTempo, [1, 0.95, 0.9])) balance.teile.magnetTempo = [...STANDARD.teile.magnetTempo];

// Säge, Crusher und Axt abgeschwächt (2026-11-26): alte Standardwerte im Speicher auf die neuen ziehen
if (gleich(balance.waffen.hammer.stufen, [0.6, 0.7, 0.8, 1.05, 1.3])) balance.waffen.hammer.stufen = [...STANDARD.waffen.hammer.stufen];
// Säge als Haltewaffe (2026-12-08): schneidet nach Kontaktzeit statt nach Rotorenergie, die Blatt-Hitze ist weg
if (balance.teile.saegeBiss === 0.16 || balance.teile.saegeBiss === 0.11) Object.assign(balance.teile, { saegeBiss: STANDARD.teile.saegeBiss, saegeAbprall: STANDARD.teile.saegeAbprall });
for (const k of ['saegeVoll', 'saegeAbfall', 'saegeRest', 'saegeKuehlen']) delete balance.teile[k];
if (gleich(balance.waffen.saege.stufen, [4.2, 4.0, 2.9, 3.4, 3.9]) || gleich(balance.waffen.saege.stufen, [1.8, 2.0, 2.2, 2.6, 3.0])) balance.waffen.saege.stufen = [...STANDARD.waffen.saege.stufen];
if (gleich(balance.waffen.saege.stufen, [2.6, 2.6, 2.6, 3.0, 3.4])) balance.waffen.saege.stufen = [...STANDARD.waffen.saege.stufen];

// Flipper stärker (2026-11-26): alter Standard des Aufprallschadens im Speicher auf den neuen ziehen
if (balance.teile.flipperFall === 2) balance.teile.flipperFall = STANDARD.teile.flipperFall;

// Längere Kämpfe (2026-11-30): ältere Speicherstände haben den ganzen Balance-Stand mitgeschrieben – die damaligen
// Standardwerte für Gesamtschaden und Glückstreffer auf die neuen ziehen
for (const [k, alt] of Object.entries({ schaden: 1, superBasis: 0.04, superWucht: 0.3 })) if (balance.global[k] === alt) balance.global[k] = STANDARD.global[k];

// Nur speichern, was vom Standard abweicht – sonst friert ein einziges Speichern im Admin alle damaligen Werte ein,
// und spätere Änderungen am Standard kommen in diesem Browser nie an
function abweichung(ist, standard) {
  if (Array.isArray(standard) || !standard || typeof standard !== 'object') return gleich(ist, standard) ? undefined : ist;
  const aus = {};
  for (const k of Object.keys(ist || {})) {
    const d = k === 'syn' ? (gleich(ist[k], standard[k]) ? undefined : ist[k]) : abweichung(ist[k], standard[k]);
    if (d !== undefined) aus[k] = d;
  }
  return Object.keys(aus).length ? aus : undefined;
}

export function speichereBalance() { speicherSchreiben(KEY, abweichung(balance, STANDARD) || {}); }

export function ladeBalance(daten) {
  const neu = mischen(kopie(STANDARD), daten);
  for (const k of Object.keys(balance)) balance[k] = neu[k];
  speichereBalance();
}

// Leerlauftempo eines Rads (m/s) nach der Stauchung oberhalb von tempoKnie
export function radTempo(v) {
  const { tempoKnie: k = 99, tempoUeber: u = 1 } = balance.teile;
  return v <= k ? v : k + (v - k) * u;
}

// Drehzahl-Verhalten einer Rotorwaffe auf ihrer Stufe (Werte unter balance.waffen[typ].drehzahl, sonst die allgemeinen)
export function drehzahlWerte(typ, stufe) {
  const d = balance.waffen[typ]?.drehzahl, i = Math.max(1, Math.min(5, stufe || 1)) - 1, T = balance.teile;
  return { rest: d?.rest?.[i] ?? T.rpmRest, vollKrit: d?.vollKrit?.[i] ?? T.rpmVollKrit, vollWucht: d?.vollWucht?.[i] ?? 1 };
}

export const stufenFaktor = (typ, stufe) => balance.waffen[typ]?.stufen[Math.max(1, Math.min(5, stufe || 1)) - 1] ?? 1;

// Beiträge der Synergie einzeln, damit man sie anzeigen kann
export function synergieTeile(typ, werte = {}, allrad = false) {
  const syn = balance.waffen[typ]?.syn || {};
  return Object.entries(syn).map(([name, koeff]) => ({
    name, koeff, beitrag: name === 'allrad' ? (allrad ? koeff : 0) : koeff * (Math.min(100, werte[name] ?? 50) - 50) / 50, // Werte über 100 zählen nicht weiter
  }));
}

export function synergieFaktor(typ, werte, allrad) {
  const summe = synergieTeile(typ, werte, allrad).reduce((a, t) => a + t.beitrag, 0);
  return Math.max(0.5, Math.min(2.5, 1 + summe));
}
