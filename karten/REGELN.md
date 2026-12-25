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
- Touch ist Pflicht und schon erledigt: Auf Handys blendet die CoMsole einen Stick mit A, B, X, Y, START und den Schultertasten L1, R1, L2, R2 (Tasten 4 bis 7) ein. Der Stick kommt als linker Stick und als Steuerkreuz an.
  Alles zusammen kommt im Spiel als ganz normaler Controller an. Wer eine eigene Touch-Steuerung baut, schreibt `"touch": true` in die `spiel.json`,
  dann bleibt die Touch-Steuerung aus (im Pause-Menü lässt sie sich trotzdem einschalten).
  Eigene Touch-Knöpfe im Spiel sind fast immer schöner und der bessere Weg. Die Steuerung der CoMsole ist der Notnagel.
- Pause gehört der CoMsole, nicht dem Spiel: Home-Taste, Select+Start, Pos1 oder Umschalt+Esc.
  Während der Pause hält die CoMsole das Spiel an (Bildschleife über requestAnimationFrame, Töne, Eingaben).
  Im Pause-Menü kann man das Spiel neu starten (Spielstand bleibt) oder beenden und ins Regal zurück.

## Pflicht: Aus jeder Lage zurück
Niemand darf in einem Level, Loch oder einer Runde festsitzen. Jedes Spiel mit mehr als einem Bildschirm hat ein eigenes Spielmenü:
- Öffnen mit Taste 9 (START), einem sichtbaren ☰-Knopf für Touch und Esc. B öffnet es, wenn es nichts anderes abzubrechen gibt.
- Darin mindestens: Weiterspielen, Neu beginnen (Level/Loch/Runde), Zum Hauptmenü bzw. Titel.
- Solange es offen ist, steht das Spiel still. Was Fortschritt kostet, fragt einmal nach.
- Am Ende einer Runde gibt es immer „Nochmal“ und „Zum Hauptmenü“.
- Speicherstand: `localStorage` ist pro Karten-id getrennt, das macht die CoMsole selbst.
  Spieler können den Stand im Pause-Menü als Datei sichern, laden und löschen.
  IndexedDB und Cookies werden noch nicht getrennt, darum bitte `localStorage` benutzen.
  Für große Daten, die dort nicht hineinpassen (z. B. ein Foto), geht IndexedDB mit einer Datenbank namens `comsole-<id>`.
  Was dort liegt, gehört nicht zum gesicherten Spielstand und bleibt beim Löschen des Stands liegen.
- Mikrofon: Spiele dürfen es benutzen (`getUserMedia`). Der Browser fragt die Spieler beim ersten Mal um Erlaubnis.
- Runde: Mehrere CoMsolen im selben WLAN spielen zusammen, jeder auf seinem eigenen Gerät (siehe unten).
- Internet: erlaubt (siehe unten).
- Ton aus: Die CoMsole schaltet Web Audio und `<audio>`/`<video>` stumm. `?stumm` in der Adresse schaltet ebenfalls ab.

## Runde: jeder auf seinem Gerät
Die Spieler verbinden ihre CoMsolen im Regal über **⇄ RUNDE** (QR-Code scannen, ohne Internet). Der Gastgeber startet die Karte für alle.
Das Netz macht die CoMsole. Das Spiel schreibt `"runde": true` in die `spiel.json` und benutzt `window.CoMsoleRunde`:

```js
const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], sende() {}, funke() {} }; // ohne CoMsole: allein
runde.ich                 // mein Platz. Platz 0 ist der Gastgeber und immer dabei
runde.spieler             // die Plätze aller, die gerade mitspielen, z. B. [0, 1, 3]
runde.namen               // Platz -> Name, den sich jeder Spieler gegeben hat, z. B. { 0: 'Anna', 1: 'Ben' }
runde.geraet              // 'beides', 'steuer' (nur Controller) oder 'schirm' (nur Bildschirm). Fehlt in älteren CoMsolen
runde.sende(daten)        // an alle anderen. Kommt sicher und in der richtigen Reihenfolge an
runde.sende(daten, platz) // nur an einen Platz
runde.funke(daten)        // für Dinge, die ständig neu kommen (Positionen): schnell, darf verloren gehen
runde.beiDaten = (daten, von) => { };   // von = Platz des Absenders
runde.beiSpielern = (spieler) => { };   // jemand ist dazugekommen oder gegangen
```

- `daten` ist alles, was JSON kann. Bitte klein halten, etwa 20 Funksprüche pro Sekunde reichen.
- Allein gespielt ist man Platz 0 und einziger Spieler. Ein Spiel für Runden läuft so auch ohne Runde.
- Bis zu 8 Spieler. Jedes Gerät rechnet sein eigenes Bild. Wer was entscheidet (z. B. den Start), legt das Spiel fest, am einfachsten Platz 0.
- Wer später einsteigt, hat nichts von vorher mitbekommen: bei `beiSpielern` den Stand noch einmal schicken, wenn er ihn braucht.
- Die Pause hält nur das eigene Gerät an, die anderen spielen weiter.
- Geräte, die nur Controller sind, kommen beim Gastgeber als gewöhnliche Gamepads über `navigator.getGamepads()` an. Geräte, die nur Bildschirm sind, zeigen das Bild des Gastgebers. Beides macht die CoMsole.
- Übertragen wird die größte Leinwand des Spiels. Text und Knöpfe aus HTML sind auf reinen Bildschirmen nicht zu sehen.
- Ein Beispiel ist die Karte „Luftkissen“ (`spiele/luftkissen`).

## Eigene Handy-Steuerung
Ist ein Handy in der Runde „Nur Controller“, zeigt es sonst Stick und Knöpfe der CoMsole. Schöner ist eine eigene Steuerung im Stil des Spiels: eine Seite in der Karte, in der `spiel.json` als `"handy": "handy.html"` eingetragen. Die CoMsole schickt sie an das Handy, die Karte braucht es nicht.

- **Eine Datei, höchstens 180 KB:** Stil, Skript und Bilder stecken in der Seite. Sie läuft abgeschottet, ohne Speicher und ohne andere Dateien der Karte.
- In der Seite: `CoMsoleHandy.taste(nr, an)` und `CoMsoleHandy.stick(x, y)` kommen im Spiel als gewöhnliches Gamepad an (mit `pad.platz`). `CoMsoleHandy.sende(daten)` schickt dem Spiel etwas, `CoMsoleHandy.beiDaten = (daten) => …` empfängt. `CoMsoleHandy.name` ist der Name des Spielers.
- Im Spiel: `CoMsoleRunde.handys` sind die Plätze dieser Handys, `CoMsoleRunde.anHandy(platz, daten)` schickt, `CoMsoleRunde.beiHandy = (daten, platz) => …` empfängt.
- **Pflicht:** Der Seite gehört der ganze Bildschirm. Sie braucht darum je einen Knopf für `CoMsoleHandy.pause()` und `CoMsoleHandy.einstellungen()`, sonst sitzt man fest. Auch die Menüs des Spiels müssen sich vom Handy bedienen lassen.
- Das Spiel lädt oft länger als die Seite: Die Seite meldet sich so lange, bis eine Antwort kommt.
- In der Pause der CoMsole und bei einem Fehler in der Seite kommen Stick und Knöpfe der CoMsole zurück.
- Ein Beispiel ist „Entfaltet“ (`spiele/entfaltet/handy.html` und `js/handy.js`).

## Drehsperre: das Handy wird geneigt

Wird das Handy im Spiel geneigt (Lenkrad, Kugel-Labyrinth), darf sich das Bild nicht mitdrehen. Das Spiel sagt der CoMsole, wie das Bild stehen soll:

```js
window.CoMsoleGeraet?.drehsperre(90);   // 0, 90, 180 oder 270, gezählt wie screen.orientation.angle
window.CoMsoleGeraet?.drehsperre(null); // Drehung wieder frei
```

- Die CoMsole hält dann das ganze Spielbild samt Touch-Steuerung so fest. Wo das Handy selbst sperren kann (Android im Vollbild), tut es das. Auf dem iPhone dreht die CoMsole ihr Bild gegen die Drehung zurück.
- Der Winkel darf ein anderer sein als der, in dem das Bild gerade steht (z. B. quer halten, obwohl das Handy im Hochformat gesperrt ist).
- Das Spiel sieht davon nur ein Fenster in der gewünschten Lage. Beim Beenden gibt die CoMsole die Drehung von selbst frei.
- `drehsperre` antwortet `false`, wenn die CoMsole das nicht kann (ältere CoMsole). Ein Beispiel ist das Lenkrad im „Fernlenker“ (`spiele/fernlenker`).

## Internet
Ein Spiel darf das Internet benutzen, z. B. für Videos, Musik, Songtexte oder Bestenlisten.
- Braucht das Spiel das Netz zum Spielen, steht `"internet": true` in der `spiel.json`.
- Alles, was ohne Netz geht, liegt weiter in der Karte. Ohne Netz startet das Spiel trotzdem und sagt, was fehlt.
- Nichts von den Spielern verschicken, ohne dass sie es wissen: keine Aufnahmen, Fotos oder Spielstände.
- Eine Runde braucht kein Internet, sie läuft direkt von Gerät zu Gerät.

## Was verboten ist
- Tastatur oder Maus als Pflicht
- Code verschleiern: lesbar lassen, damit andere remixen können

## spiel.json
`id`, `titel`, `version`, `von`, `spieler` ([min, max]), gern `art` (z. B. „Kampf“, „Rennen“, „Puzzle“), `touch: true`, wenn das Spiel eine eigene Touch-Steuerung hat, `runde: true`, wenn es für Runden gebaut ist, `handy`, wenn es eine eigene Handy-Steuerung mitbringt, und `internet: true`, wenn es ohne Netz nicht spielbar ist.
Spieler, Art und Größe stehen unten auf der Kassette und in der Anzeige der CoMsole.

## Karte ändern
1. Änderung machen
2. In `spiel.json` die `version` hochzählen
3. Bei fremden Karten `abgeleitet_von` eintragen und `von` auf deinen Namen setzen
4. In einer offiziellen Presse neu pressen lassen. Nur Karten mit echtem Siegel spielen in der CoMsole, und jede Änderung an einer gepressten Karte macht das Siegel ungültig.

Die Presse trägt die neue Version in ihren Katalog ein. Wer die Karte schon im Regal hat, bekommt in der CoMsole Bescheid und kann mit Netz die neue Version laden.
Der Spielstand bleibt dabei, also muss die neue Version alte Spielstände weiter lesen können.
Neue Karten lädt die CoMsole nie: Die bekommt man nur von jemandem geschickt.
