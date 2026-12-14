# CoMsole – Regeln, Format 1

Diese Datei steckt in jeder Spielkarte. Gib sie deiner KI mit, wenn du die Karte ändern oder eine neue bauen willst.

## Was eine Karte ist
Eine Spielkarte ist ein Bild (PNG, auch bewegt), hinten hängt ein ZIP dran.
Im ZIP liegen mindestens: `REGELN.md`, `spiel.json`, `index.html`. Empfohlen: `cover.png`.
Das Bild sieht immer aus wie eine CoMsole-Spielkassette mit dem Schriftzug „CoMsole“. Das zeichnet die Kartenpresse.
Größe: bis 15 MB ist die Karte „Light“, höchstens 30 MB.
Jede Karte trägt ein Siegel (`siegel.json`) ihrer Presse. Pressen können nur offizielle Pressen, die CoMsole spielt nur Karten mit echtem Siegel.

## Was die CoMsole bietet
- Das Spiel läuft im ganzen Fenster: Computer, Fernseher, Handy hoch und quer. Bitte jede Bildgröße mitmachen.
- Steuerung über die Gamepad-API (Standard-Belegung): Taste 0 = bestätigen, Taste 1 = zurück.
  PlayStation-, Xbox- und Nintendo-Controller kommen gleich belegt an.
- Touch ist Pflicht und schon erledigt: Auf Handys blendet die CoMsole einen Stick mit A, B, X, Y und START ein. Der Stick kommt als linker Stick und als Steuerkreuz an.
  Alles zusammen kommt im Spiel als ganz normaler Controller an. Wer eine eigene Touch-Steuerung baut, schreibt `"touch": true` in die `spiel.json`,
  dann bleibt die Touch-Steuerung aus (im Pause-Menü lässt sie sich trotzdem einschalten).
- Pause gehört der CoMsole, nicht dem Spiel: Home-Taste, Select+Start, Pos1 oder Umschalt+Esc.
  Während der Pause hält die CoMsole das Spiel an (Bildschleife über requestAnimationFrame, Töne, Eingaben).
- Speicherstand: `localStorage` ist pro Karten-id getrennt, das macht die CoMsole selbst.
  Spieler können den Stand im Pause-Menü als Datei sichern, laden und löschen.
  IndexedDB und Cookies werden noch nicht getrennt, darum bitte `localStorage` benutzen.
- Mikrofon: Spiele dürfen es benutzen (`getUserMedia`). Der Browser fragt die Spieler beim ersten Mal um Erlaubnis.
- Ton aus: Die CoMsole schaltet Web Audio und `<audio>`/`<video>` stumm. `?stumm` in der Adresse schaltet ebenfalls ab.

## Was verboten ist
- Internet: alles muss in der Karte liegen
- Tastatur oder Maus als Pflicht
- Code verschleiern: lesbar lassen, damit andere remixen können

## spiel.json
`id`, `titel`, `version`, `von`, `spieler` ([min, max]), gern `art` (z. B. „Kampf“, „Rennen“, „Puzzle“) und `touch: true`, wenn das Spiel eine eigene Touch-Steuerung hat.
Spieler, Art und Größe stehen unten auf der Kassette und in der Anzeige der CoMsole.

## Karte ändern
1. Änderung machen
2. In `spiel.json` die `version` hochzählen
3. Bei fremden Karten `abgeleitet_von` eintragen und `von` auf deinen Namen setzen
4. In einer offiziellen Presse neu pressen lassen. Nur Karten mit echtem Siegel spielen in der CoMsole, und jede Änderung an einer gepressten Karte macht das Siegel ungültig.
