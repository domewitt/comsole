# Prüfstand für Handshake

Bedient die Karte in echtem Chrome und misst den Export. Braucht `PLAYWRIGHT=/pfad/zu/playwright-core` und Chrome. Es liegt keine Musik bei: Zwei eigene Dateien nehmen.

| Datei | Was sie prüft |
|---|---|
| `laden.js a.wav b.wav profil` | zwei Dateien wählen, zerlegen, erstes Mashup hören. Misst Zeit und Speicher. Die zerlegten Songs bleiben im Ordner `profil` |
| `griffe.js profil [handy\|quer]` | jeden Griff bedienen: tauschen, Stil, Teile, Schleife, speichern, neu laden, alte Mixe, Beispiel, Wort, Tasten, WAV. Prüft, dass nichts verrutscht und Wechsel auf der Eins liegen |
| `klang.js profil a.json b.json fall …` | rechnet den Export und misst: Stimme und Schlagzeug auf dem Schlag, Tonhöhe, Stimme gegen Musik, Übersteuern. Erwartet Testsongs, deren Titel mit „Freude“ und „Nacht“ beginnen und deren Wortzeiten bekannt sind |
| `woerter.js profil a.json b.json` | gemeinsames Wort: Texte suchen oder mithören, übergeben |

Mehrere Läufe nebeneinander: das Profil vorher kopieren (`cp -Rc profil profil2`).

## Gemessen am 22.12.2026 (Mac mit M4, zwei Testsongs von 100 und 93 s mit Computerstimme)

- Beide Songs zerlegt nach 58 s, Spitze 6 GB über alle Chrome-Prozesse (meist Grafikspeicher), beim Spielen 2,7 GB.
- Stimme aus dem einen gegen Schlagzeug aus dem anderen Song: 0–5 ms. Gegen das Schlagzeug der Band: 6–13 ms. Im Walzer streuen die Silben bis 40 ms.
- Tonhöhe im Mittel auf 0,13 Halbtöne genau. Stimme im Mittel −1 bis +3 dB zur Musik. Keine Übersteuerung.
