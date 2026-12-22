# Fernlenker 3.0: Zimmer mit Strecken

Entwürfe für Fernlenker 3.0. Jedes der fünf Zimmer (Garten, Wohnzimmer, Küche, Spielzimmer, Bad) ist **ein** Raum, in dem **alle fünf Strecken gleichzeitig** stehen. Das Zimmer ist mit den Strecken gestaltet: Eine Strecke liegt auf dem Teppich, eine auf dem Tisch, eine führt übers Regal und springt aufs Sofa … Im Menü fliegt die Kamera über das ganze Zimmer.

Dieser Ordner wird nicht in die Karte gepresst. Erst wenn die Entwürfe abgesegnet sind, wandern die Daten ins Spiel.

## Stil

Nicht realistisch, sondern **liebenswert**: die Stimmung eines warmen 3D-Animationsfilms über lebendige Spielzeuge (Toy-Story-artig als Gefühl, aber nichts aus einem Film nachgebaut). Echte Zimmer mit glaubwürdigen Proportionen, aus der Sicht eines kleinen Spielzeugs riesig. Weiche, runde Formen, satte Farben, warmes Nachmittagslicht mit weichen Schatten, viele liebevolle Kleinigkeiten (Krümel, Wollfäden, Aufkleber, Kritzeleien), Spielzeug-Kunststoff mit sanftem Glanz.

## Dateien

| Datei | Inhalt |
|---|---|
| `<zimmer>.zimmer.mjs` | Ein Zimmer: Größe, Möbel, fünf Strecken |
| `<zimmer>.md` | Kurze Beschreibung jeder Strecke fürs Absegnen |
| `pruefe.mjs` | `node werkzeug/fernlenker-zimmer/pruefe.mjs <zimmer>` prüft und zeichnet `<zimmer>.svg` |
| `bild.mjs` | `node werkzeug/fernlenker-zimmer/bild.mjs <zimmer>` macht daraus `<zimmer>.png` zum Ansehen |

## Maßstab

**1 Einheit = 2 cm.** Die Autos sind Micro-RC-Flitzer, knapp 3 Einheiten (6 cm) lang. Die Fahrbahn ist 10 bis 11 Einheiten (20 cm) breit, neben ihr steht eine Bande (2,6 Einheiten Abstand).

| Ding | echte Höhe | Einheiten |
|---|---|---|
| Teppich, Matte | 1–2 cm | 1 |
| Kloschüssel-Rand | 40 cm | 20 |
| Sofasitz, Couchtisch, Bett | 45 cm | 22 |
| Sofalehne | 80 cm | 40 |
| Kinderspieltisch | 55 cm | 27 |
| Esstisch, Schreibtisch | 75 cm | 37 |
| Badewannenrand | 55 cm | 27 |
| Waschtisch, Arbeitsplatte, Fensterbank | 85–90 cm | 43–45 |
| Regalboden | je nach Fach | 15 / 30 / 45 / 60 |
| Zimmerdecke | 250 cm | 125 |

Ein Zimmer ist etwa 300–380 × 240–300 Einheiten groß (6–7,5 m × 5–6 m). Der Garten ist ein Stück Garten mit Terrasse, ohne Wände und Decke (`decke: 400`).

Koordinaten: `x` nach rechts, `z` nach unten im Plan (0,0 ist die Ecke oben links), `y` (Höhe) nach oben. Die Wand mit Fenster und Tür sollte man im Plan oben (z = 0) annehmen.

## Zimmerdatei

```js
export default {
  id: 'wohnzimmer', name: 'Wohnzimmer', groesse: [340, 270], decke: 125,
  stimmung: 'Abendsonne durchs Fenster, warmes Holz, Wollteppich',
  moebel: [
    // x, z = Mitte; b = Breite (x), t = Tiefe (z), h = Höhe der Oberseite
    // art: 'block' (fest bis oben, nur obendrauf fahren), 'tisch' (Platte auf Beinen: obendrauf oder mit 7 Luft drunter durch),
    //      'flach' (Teppich, Matte bis 1,5 hoch: darf man drüber)
    { id: 'sofa', name: 'Sofa', art: 'block', x: 90, z: 230, b: 120, t: 45, h: 22, details: 'Lehne h 40 hinten' },
  ],
  strecken: [ /* genau fünf, die erste ist das Oval */ ],
};
```

## Strecke

```js
{
  id: 'couchtischoval', name: 'Couchtisch-Oval', art: 'oval',   // art: oval | kart | gp | berg | sonder
  text: 'Ein Satz fürs Menü',
  vorbild: 'Kartbahn Genk, Kurvenfolge Start/Ziel', // woran sie angelehnt ist (nur Inspiration)
  breite: 10,                                       // 10 oder 11
  start: { x: 120, z: 160, richtung: 0, hoehe: 22 }, // Startpunkt, Fahrtrichtung in Grad (0 = +x, 90 = +z), Höhe der Fahrbahn dort
  befehle: [ … ],
  // optional wie bisher: grip (0.7–1), nacht, kalt, teich, schaum, baelle, trampolin, kabel, mitte, auge, kreuz, slalom …
}
```

### Befehle (wie mit einer Schildkröte gezeichnet)

| Befehl | Bedeutung |
|---|---|
| `['g', L]` | Gerade der Länge L |
| `['k', grad, r]` | Kurve mit Radius r. Positiver Winkel dreht im Plan im Uhrzeigersinn (von +x nach +z) |
| `['r', L, H]` | wie `'p'`, aber gleichmäßig geneigt mit weichem Anfang und Ende: für lange Gefälle |
| `['s', L, H]` | Schanze: steigt auf H und bricht am Ende ab (Sprung), danach wieder auf der alten Höhe |
| `['h', L, H]` | Hügel: rauf und wieder runter |
| `['p', L, H]` | Auf- oder Abfahrt auf die Höhe H (relativ zur Starthöhe), danach bleibt es dort |
| `['w', grad, r, H]` | Schnecke: Kurve und dabei auf die Höhe H |
| `['T']` | Tunnel an/aus · `['K']` Kistenreihe (Gegenstände) · `['B']` Turbo-Feld · `['O', ±1]` Hindernis links/rechts (seit 3.4 nicht mehr im Spiel: die Fahrbahn bleibt frei) |
| `['Z', L, seite]` | Kiesbett statt Bande, ab hier L lang (direkt vor die Kurve setzen). `seite` +1 rechts, −1 links, weglassen = außen an der Kurve. Bremst, wer rausrutscht; 9 breit neben der Fahrbahn |

Höhen in `p`, `w`, `s`, `h` zählen ab der Starthöhe (`start.hoehe`). Am Ende der Runde muss die Höhe wieder 0 sein.

Was am Ende nicht ganz zusammenpasst, verteilt das Spiel über die Geraden. Am Ende muss die Strecke wieder in die Startrichtung zeigen: Die Summe aller Kurvenwinkel (`k` und `w`) ist ein Vielfaches von 360, bei einem Rundkurs ±360, bei einer Acht 0, mit einer Schnecke über 720° auch mehr. Lieber vorher genau nachrechnen, dann muss das Spiel wenig verbiegen.

### Regeln (prüft `pruefe.mjs`)

- Kurvenradius mindestens 9.
- Bergauf höchstens 40 % Steigung (über 12 Einheiten gemessen). `p` mit Höhe H braucht dafür ungefähr Länge ≥ 4 × H. Eine Tischplatte (37) erreicht man also über eine Rampe von etwa 150 oder über eine Schnecke.
- **Keine Klippen:** Eine Kante nach unten ist höchstens 4 tief, also das Ende einer Schanze `['s', …]`. Größere Höhen gehen über Gefälle, am besten `['r', L, H]`.
- Wo sich zwei Fahrbahnen kreuzen oder übereinanderliegen (auch zwei verschiedene Strecken), müssen mindestens 7 Höhe dazwischen sein. Nebeneinander brauchen sie so viel Abstand, dass die Banden nicht ineinanderstehen.
- Nicht durch Möbel fahren: entweder obendrauf (Fahrbahnhöhe = Möbelhöhe) oder bei Tischen mit Luft drunter durch.
- Alles im Raum, nicht zu nah an Wand und Decke.
- **Kurvig:** Jede Strecke außer dem Oval hat mindestens 10 **Driftkurven**: 90° oder mehr am Stück (aufeinanderfolgende Kurven in dieselbe Richtung zählen zusammen), Radius höchstens 25. Am besten driftbar sind Radien von 10 bis 22: 90°-Ecken, Links-rechts-Wechsel, Haarnadeln (180°), Kreisel (270°). Lange Geraden aufbrechen, aber ein bis zwei Geraden zum Überholen behalten.
- **Nach einem Sprung kommt keine Kurve, davor kein Turbo-Feld:** Hinter Schanze oder Kuppe mindestens 20 Einheiten Gerade, Turbo-Felder mindestens 60 davor oder dahinter. `node werkzeug/fernlenker-zimmer/spruenge.mjs` fährt alle Strecken ab und meldet Flüge, die in einer Kurve enden (`ohne` rechnet ohne die Landehilfe aus `flug.js`).
- Nie auf freier Strecke hinunter und gleich wieder hinauf. Ein Sprung hat immer Anlauf, Schanze und Landung.
- Länge einer Runde 480–1200 (das Oval darf kürzer sein). Eine gute Rennstrecke hat 700–1000.

Eine Fahrbahn, die in der Luft verläuft (Brücke, Rampe vom Boden auf den Tisch), bekommt im Spiel automatisch Stützen aus Gegenständen des Zimmers (Bücherstapel, Dosen, Bauklötze …).

## Was die Strecken sein sollen

- **Strecke 1: das Oval** umrahmt das Herzstück des Zimmers genau: Garten den Teich, Wohnzimmer den Teppich, Bad den Wannenrand. Die Innenbande ist dann die Kante des Teichs, Teppichs usw. (`ecken` an flachen Möbeln rundet sie passend ab). Küche und Spielzimmer behalten ihr Oval aus 2.0.
- **Stützen rechnet `stuetzen.mjs`**, einmal für Vorschau, Blender und Spiel. Sie stehen nie auf einer Fahrbahn, in einer Bande oder im Kiesbett; liegt eine Bahn genau darunter, rückt die Stütze nach außen und trägt über einen Querbalken. `pruefe.mjs` macht die Gegenprobe. Möbel mit `traegt: true` (Rutsche) haben eigene Beine.
- **Ränder: fast überall Banden.** Nur an 1–3 Stellen je Strecke (außer dem Oval) ein Kiesbett `['Z', …]`, und zwar außen an den Kurven, in denen man am ehesten rausrutscht: nach langen Geraden, in schnellen Kurven, vor Haarnadeln. Höchstens 20 % der Runde. Das Kiesbett braucht 9 Einheiten Platz neben der Fahrbahn, ohne andere Fahrbahn oder Möbel darin.
- **Strecken 2–5: neu und deutlich komplexer**, angelehnt an echte Kartbahnen und Rennstrecken: Haarnadeln, Schikanen, schnelle Kurvenkombinationen, Höhenunterschiede, Bergauf-Kompressionen, Kuppen, Sprünge, Brücken über die eigene Bahn oder andere Strecken, Fahrten über mehrere Möbel. Jede Strecke hat einen eigenen Charakter (z. B. eine verwinkelte Kartbahn auf dem Boden, ein schneller Grand-Prix-Kurs, eine Bergstrecke mit vielen Höhenmetern, eine Sonderstrecke mit dem Clou des Zimmers).
- Vorbilder sind Inspiration, keine Kopie: Kurvencharakter übernehmen und an die Möbel anpassen. Beispiele: Kartbahnen (Kerpen, Genk, Lonato, Wackersdorf, Suzuka-Kartbahn), Rennstrecken (Spa mit Eau Rouge, Nordschleife mit Karussell und Sprüngen, Laguna Seca mit Corkscrew, Monaco mit Haarnadel und Tunnel, Suzuka als Acht, Macau mit Bergsektion, Bathurst mit dem Berg).
- Alle fünf Strecken zusammen sollen das Zimmer gestalten: Aus der Vogelperspektive soll man sehen, wie sie sich über Boden, Möbel und Ebenen verteilen und manchmal übereinander verlaufen.
