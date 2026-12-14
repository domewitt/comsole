# Geräusche: Herkunft und Lizenz

Alle Aufnahmen stehen unter **CC0** (gemeinfrei, keine Namensnennung nötig). Genannt werden sie hier trotzdem.
Lizenz geprüft am 2026-11-15.

## So kommen sie ins Spiel

1. Die Dateien unten herunterladen. Bei Freesound braucht es ein kostenloses Konto. **Dateinamen nicht ändern**:
   Freesound beginnt sie mit der Nummer (z. B. `244983__ani_music__ani-big-pipe-hit.wav`), daran erkennt das Werkzeug sie.
2. Alles nach `geraeusche/neu/` legen. Das Kenney-Paket einfach als Ordner auspacken, Unterordner sind in Ordnung.
3. `python3 werkzeug/geraeusche/schneide.py` ausführen. Es schneidet die Aufnahmen in kurze Schnipsel und schreibt
   `geraeusche/liste.json`.

Fehlt etwas, klingt an dieser Stelle weiter der Synthesizer. Man kann also auch nur einen Teil laden.

## Paket

| Wofür | Datei | Seite |
|---|---|---|
| Metall auf Metall, schwer und leicht; dumpfe Aufpralle (130 Klänge) | Kenney „Impact Sounds“ (Zip) | https://kenney.nl/assets/impact-sounds |

## Freesound

| Nr. | Wofür | Titel | Von | Länge |
|---|---|---|---|---|
| 244983 | Metall schwer | ANI Big Pipe Hit | ani_music | 1 s |
| 569555 | Metall schwer (15 Schläge) | Foley_Impact_Metal_Long_Mono | Nox_Sound | 40 s |
| 726486 | Metall schwer: RC-Auto kracht in ein Metallgeländer | Impact on metal | JoMungus | 2 s |
| 262516 | Metall schwer | Metal Sheet Hit | Stereo Surgeon | 1 s |
| 54850 | Metall leicht | Rubber Metal Wood Impact Collision Bang | qubodup | 5 s |
| 237375 | Großer Crash (Krit) | Car Crash | squareal | 4 s |
| 151624 | Großer Crash | Clank Car Crash Collision | qubodup | 0,5 s |
| 703247 | Großer Crash, Trümmer | Big falling debris (crash) | xkeril | 5 s |
| 587443 | Splitter (6 Würfe Schrott) | Scrap metal dropping / crashing | SamsterBirdies | 18 s |
| 221528 | Splitter | Glass Break | unfa | 2 s |
| 263620 | Aufprall | metal thud | zaneclampett | 3 s |
| 347446 | Kreischen: Säge im Blech | Angle grinder on/off grinding | Kinoton | 41 s |
| 501172 | Kreischen | Angle Grinder On Metal (2) | shelbyshark | 24 s |
| 68247 | Reifen quietschen | sneaker_skid | shakaharu | 52 s |
| 187343 | Reifen quietschen | Rubber Shoe Squeak | baidonovan | 0,4 s |
| 104026 | Reifen rutschen (Schleife) | Tires Squeaking | RutgerMuller | 2 s |
| 455105 | Fahrgeräusch | Driving sounds of remoted controlled toy car | noiseloop | 45 s |
| 697379 | Waffenmotor | Electric Scooter (Rad dreht frei) | IENBA | 19 s |
| 199929 | Waffenmotor | Drill | thedapperdan | 11 s |

Seite jeweils `https://freesound.org/s/<Nr.>/`, z. B. https://freesound.org/s/244983/

## Publikum

Ohne diese Aufnahmen gibt es nur ein leises synthetisches Murmeln und Klatschen. Lizenz CC0, geprüft am 2026-11-19.
Wie oben: herunterladen, Dateinamen nicht ändern, nach `geraeusche/neu/` legen, `schneide.py` ausführen.

| Nr. | Wofür | Titel | Von | Länge |
|---|---|---|---|---|
| 546676 | Murmeln der Halle (Schleife) | Crowd talking / murmur | trezz77 | 63 s |
| 365132 | Jubel | Crowd Cheering | SoundsExciting | 13 s |
| 397434 | Jubel | Crowd Cheer | FoolBoyMedia | 20 s |
| 160493 | Johlen (Finisher, Sieg) | Large crowd applause.wav | Bansemer | 83 s |
| 324890 | „Uuuh!“ (dreimal) | Crowd Oooh.wav | deleted_user_2104797 | 16 s |
| 124996 | enttäuschtes „Ohhh“ | aww.wav | phmiller42 | 2 s |
| 462362 | Applaus | Small applause | Breviceps | 4 s |

Seiten: https://freesound.org/s/546676/ · https://freesound.org/s/365132/ · https://freesound.org/s/397434/ ·
https://freesound.org/s/160493/ · https://freesound.org/s/324890/ · https://freesound.org/s/124996/ · https://freesound.org/s/462362/

### Eigene Publikums-Aufnahmen

Statt oder zusätzlich zu den Dateien oben gehen auch eigene (Lizenz CC0 oder selbst aufgenommen). Erkannt werden sie am Anfang des Dateinamens:

| Dateiname beginnt mit | Wofür | Tipp |
|---|---|---|
| `publikum_murmeln` | Halle im Hintergrund, kreist als Schleife | mindestens 25 s, gleichmäßig, ohne Jubel |
| `publikum_jubel` | Jubel bei Krits, Sieg, Finisher | 2–4 s, mehrere Dateien für Abwechslung |
| `publikum_uuh` | „Uuuh!“ bei abgerissenen Teilen und Würfen | 1–2 s |
| `publikum_ohh` | enttäuschtes „Ohhh“ bei einer Niederlage | 2–3 s |
| `publikum_applaus` | Applaus zur Begrüßung und nach dem Jubel | 3–5 s |
| `publikum_johlen` | großer Jubel beim Finisher und Sieg | 5–8 s |

Danach `python3 werkzeug/geraeusche/schneide.py` ausführen und die Herkunft hier eintragen.

### Hallen-Atmosphären (ElevenLabs Sound Effects)

Je Hallengröße eigene Publikumsgeräusche, erzeugt mit `node werkzeug/geraeusche/atmosphaere-elevenlabs.mjs [garage|halle|arena|stadion]`.
Sie liegen in `geraeusche/publikum_<art>_<halle>/` und haben Vorrang vor den allgemeinen Aufnahmen, sobald eine Liga diese Halle hat
(Zuordnung in `src/ligen.js`, Feld `ton.klang`). Die Beschreibung, aus der jede Datei entstand, steht in `liste.json` unter `quelle`.
`schneide.py` lässt diese Ordner und ihre Einträge in Ruhe. Fehlt eine Art (z. B. weil die Credits ausgingen), springt die allgemeine Aufnahme ein.

## Garage: Druckluftschrauber

Ohne diese Aufnahmen rattert ein Schrauber aus dem Synthesizer. Lizenz CC0, geprüft am 2026-12-01. Wie oben:
herunterladen, Dateinamen nicht ändern, nach `geraeusche/neu/` legen, `schneide.py` ausführen.

| Nr. | Wofür | Titel | Von | Länge |
|---|---|---|---|---|
| 349398 | Teil eingebaut, Panzerplatte | Air Impact Wrench | sevenbsb | 7 s |
| 801592 | Teil eingebaut, Panzerplatte | Air Tool SFX | MamickaBeeGames | 2,6 s |
