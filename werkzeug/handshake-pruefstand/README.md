# Prüfstand für Handshake

Bedient die Karte in echtem Chrome und misst den Export. Braucht `PLAYWRIGHT=/pfad/zu/playwright-core` und Chrome. Fremde Musik braucht es nicht.

| Datei | Was sie prüft |
|---|---|
| `griffe.js profil [handy\|quer]` | jeden Griff am Beispiel: Musik wechseln, Wort wählen, feilen, ziehen, suchen, Kette umbauen, speichern, alte Mixe, Tasten, WAV. Prüft auch, dass Wechsel auf der Eins liegen |
| `testsongs.js ziel` | schreibt vier Testsongs mit bekannten Wortzeiten. Mit `SPRICH=1` spricht die Mac-Stimme ein Wort je Schlag (braucht ffmpeg) |
| `laden.js profil a.wav b.wav …` | Dateien wählen, zerlegen, Kette hören. Misst Zeit und Speicher. Die Songs bleiben im Ordner `profil` |
| `klang.js profil ziel` | Wortzeiten gegen die Wahrheit, dann im Export: Ende von A, Einsatz von B, Stimme, Schlagzeug, Übersteuern. `TEXT=1` misst auch mit bekanntem Text |
| `mitschnitt.js a.wav b.wav` | Mitschnitt mit echter Tab-Freigabe, YouTube nachgebaut: Lage gegen die Datei, Nachladen, gesperrtes Video. `WERBUNG=steht`, `uhr`, `still` oder `ende` stellt Werbung nach. Mit `VIDEO=<id>` ein echtes Video, 25 s |
| `lang.js profil` | Kette aus zwölf Songs: Speicher, Lücken, Wartezeit, Export |

Mehrere Läufe nebeneinander: das Profil vorher kopieren (`cp -Rc profil profil2`).

## Gemessen am 22.12.2026 (Mac mit M4, vier Testsongs von 80 bis 90 s)

- Je Song rund 35 s für Zerlegen und Wörter, die Kette läuft nach dem zweiten. Spitze 6,4 GB über alle Chrome-Prozesse (meist Grafikspeicher).
- Zwölf Songs, 8 Minuten: höchstens 310 MB Klang im Speicher, Chrome zusammen 1,3 GB, keine Lücke, höchstens 0,3 s Warten beim Springen.
- Export: 90 % der Stellen von Stimme und Schlagzeug liegen höchstens 7 ms neben der Mitte, die Mitte höchstens 5 ms neben dem Soll. Einsatz von B höchstens 12 ms neben der gewählten Stelle.
- Wortzeiten bei gesprochenen Wörtern: vorher im Mittel 120 bis 200 ms daneben, nach dem Einrasten 13 bis 30 ms. Jedes zehnte Wort liegt weiter als 120 bis 340 ms daneben.
- Mitschnitt: gleicht der Datei, fester Vorlauf rund 0,1 s, nach einem Nachladen höchstens 3 ms Versatz.
- Mitgehört ohne Text: 84 %, 56 %, 42 % und 8 % der Wörter richtig. Bei der gerechneten Singstimme versteht das Gehör nach dem Zerlegen nichts.
