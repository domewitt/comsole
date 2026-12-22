# Töne im Fernlenker

## motor.opus und motor-hoch.opus

Elektromotor eines Akkuschraubers (Black & Decker), aufgenommen von **dklon**:
„Drill 1“, https://opengameart.org/content/drill-1, Lizenz **CC-BY 3.0** (https://creativecommons.org/licenses/by/3.0/).

Bearbeitet für den Fernlenker: zwei gleichmäßige Abschnitte (1,4–4,95 s und 6,1–9,05 s) herausgeschnitten,
auf Mono und 48 kHz gebracht, unter 70 Hz gefiltert, normalisiert, das Ende jeweils 0,35 s in den Anfang
übergeblendet (nahtlose Schleife). `motor-hoch.opus` ist zusätzlich 3,5 Halbtöne höher gestimmt.
Kodiert mit Opus, 40 kbit/s (wie `werkzeug/kodiere.sh`).

Im Spiel wird die Schleife je nach Tempo schneller oder langsamer abgespielt (`js/ton.js`, `motor`).
Alle anderen Töne und die Musik entstehen im Browser (`js/klaenge.js`, `js/musik.js`).
