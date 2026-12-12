# CoMsole – Regeln, Format 1 (Muster)

Diese Datei steckt in jeder Spielkarte. Gib sie deiner KI mit, wenn du die Karte ändern oder eine neue bauen willst.

## Was eine Karte ist
Eine Spielkarte ist ein Bild (PNG, auch bewegt), hinten hängt ein ZIP dran.
Im ZIP liegen mindestens: `REGELN.md`, `spiel.json`, `index.html`, `cover.png`.
Das Bild trägt immer den CoMsole-Rahmen mit dem Schriftzug „CoMsole“. Den setzt die Kartenpresse.
Größe: bis 15 MB ist die Karte „Light“, höchstens 30 MB.

## Was die Kiste bietet
- Bild 1920×1080, Spiel läuft im Vollbild-Browser
- Bis zu 4 Controller über die Gamepad-API, A = bestätigen, B = zurück
- Die Home-Taste gehört der Kiste (Pause-Menü), nicht dem Spiel
- Speicherstand: localStorage, pro Karten-id getrennt

## Was verboten ist
- Internet: alles muss in der Karte liegen
- Tastatur oder Maus als Pflicht
- Code verschleiern: lesbar lassen, damit andere remixen können

## Karte ändern
1. Änderung machen
2. In `spiel.json` die `version` hochzählen
3. Bei fremden Karten `abgeleitet_von` eintragen und `von` auf deinen Namen setzen
4. Mit der Kartenpresse neu pressen
