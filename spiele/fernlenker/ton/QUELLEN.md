# Töne im Fernlenker

## motor.opus

Elektromotor eines Akkuschraubers (Black & Decker), aufgenommen von **dklon**:
„Drill 1“, https://opengameart.org/content/drill-1, Lizenz **CC-BY 3.0** (https://creativecommons.org/licenses/by/3.0/).

Bearbeitet für den Fernlenker: ein gleichmäßiger Abschnitt (1,4–4,95 s) herausgeschnitten,
auf Mono und 48 kHz gebracht, unter 70 Hz gefiltert, normalisiert, das Ende 0,35 s in den Anfang
übergeblendet (nahtlose Schleife).
Kodiert mit Opus, 40 kbit/s (wie `werkzeug/kodiere.sh`).

Im Spiel surrt die Aufnahme im Motorklang mit (`js/motor.js`). Alle anderen Geräusche entstehen im Browser (`js/klaenge.js`).

## musik/

Eigene Stücke, komponiert und ausgerechnet mit `werkzeug/fernlenker-ton` (ohne fremde Aufnahmen): Titelthema, je Zimmer ein
Rennstück und ein Menüstück, dazu der Tusch für die Siegerehrung. `laengen.json` nennt je Stück Beginn und Länge der nahtlosen Schleife.
