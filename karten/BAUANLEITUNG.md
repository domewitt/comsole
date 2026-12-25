# Ein Spiel für die CoMsole bauen

Für alle, die ein Spiel vorschlagen wollen, und für die KI, die es baut. Diese Datei reicht allein: Gib sie deiner KI mit, beschreibe dein Spiel, und schick das Ergebnis an die Presse.

Die CoMsole ist eine Konsole im Browser: https://domewitt.github.io/comsole/. Spiele sind Karten, also eine Bilddatei, in der das ganze Spiel steckt. Karten pressen kann nur eine offizielle Presse. Du baust den **Spielordner**, die Presse prüft ihn und macht daraus die Karte.

## Was du abgibst

Einen Ordner, als ZIP verpackt:

```
mein-spiel/
  index.html      Pflicht: das Spiel
  spiel.json      Pflicht: der Steckbrief
  …               alles Weitere: Bilder, Töne, Code, in beliebigen Unterordnern
```

`REGELN.md`, das Kartenbild und das Siegel legt die Presse dazu. Am einfachsten ist ein Spiel, das nur aus `index.html` und `spiel.json` besteht.

## Auftrag für deine KI

Diesen Block zusammen mit dieser Datei in die KI geben und die letzte Zeile ausfüllen:

```
Baue ein Spiel für die CoMsole. Halte dich genau an die beiliegende Bauanleitung,
besonders an die Abschnitte „Pflichten“ und „Selbsttest“.
Liefere einen Ordner mit index.html und spiel.json, alles in einer HTML-Datei,
ohne Build-Schritt, ohne Bibliotheken aus dem Netz, Code lesbar und kommentiert.
Baue die Adressen ?bild und ?test ein. Geh am Ende den Selbsttest Punkt für Punkt
durch und sag mir, was du geprüft hast und was nicht.
Mein Spiel: …
```

## Pflichten

Jeder Punkt wird beim Pressen geprüft.

### 1. Läuft in jeder Bildgröße
Das Spiel füllt das ganze Fenster: Fernseher, Computer, Handy hoch und quer. Nichts Wichtiges darf abgeschnitten sein, nichts darf scrollen. Dreht jemand das Handy, passt sich das Spiel an.

### 2. Steuerung: Controller und Touch, nie nur Tastatur
- **Controller** über die Gamepad-API in Standard-Belegung. Taste 0 bestätigt, Taste 1 geht zurück. Steuerkreuz und linker Stick lenken. PlayStation-, Xbox- und Nintendo-Controller kommen gleich belegt an.
- **Touch** ist Pflicht. Es gibt zwei Wege:
  - Notnagel, nichts tun: Die CoMsole blendet auf Handys einen Stick mit A, B, X, Y, START und den Schultertasten L1, R1, L2, R2 (Tasten 4 bis 7) ein. Im Spiel kommt das als normaler Controller an, der Stick als linker Stick und als Steuerkreuz zugleich.
  - Besser, wo immer es geht: eigene Touch-Steuerung bauen (Knöpfe im Spiel, tippen, wischen, ziehen) und `"touch": true` in die `spiel.json` schreiben. Dann bleiben Stick und Knöpfe der CoMsole aus.
- **Tastatur und Maus** sind willkommen (Pfeiltasten oder WASD, Leertaste für A, X für B), dürfen aber nie der einzige Weg sein.
- Das Spiel muss sich ganz mit dem Controller bedienen lassen, auch Menüs, Neustart und Zurück.

### 2a. Aus jeder Lage zurück: das Spielmenü
Wer mitten im Spiel steckt (in einem Level, einem Loch, einer Runde), muss jederzeit heraus können, ohne zu Ende zu spielen. Jedes Spiel mit mehr als einem Bildschirm hat darum ein eigenes **Spielmenü**:
- **Öffnen:** Taste 9 (START), ein sichtbarer Knopf ☰ auf dem Bildschirm (für Touch) und Esc auf der Tastatur. B (Taste 1) öffnet es auch, wenn es gerade nichts anderes abzubrechen gibt.
- **Inhalt, mindestens:** Weiterspielen · Neu beginnen (das Level, Loch oder die Runde, in der man gerade ist) · Zum Hauptmenü bzw. Titel. Gibt es mehrere Level, gern auch „Level wählen“.
- **Solange es offen ist, steht das Spiel still.** Wer etwas verlieren würde (Neue Runde, Fortschritt), bekommt eine kurze Rückfrage („Wirklich? Noch mal drücken“).
- **Am Ende** (verloren, gewonnen, Runde vorbei) stehen immer „Nochmal“ und „Zum Hauptmenü“ zur Wahl, nie eine Sackgasse.
- Das Spielmenü ersetzt nicht die Pause der CoMsole (Abschnitt 3): Die Pause hält das Spiel nur an und führt zurück ins Regal, das Spielmenü führt durch das Spiel selbst.

Ein Beispiel ist „Sayaswing Golf“ (`spiele/schwunggolf`): ☰, START oder Esc öffnen das Menü mit Weiterspielen, Loch neu beginnen, Neue Runde und Zum Titel.

### 3. Die Pause gehört der CoMsole
Home-Taste, Select+Start, Pos1 und Umschalt+Esc öffnen das Pause-Menü der CoMsole. Diese Tasten nicht selbst belegen. START allein und Esc allein gehören dem Spiel (für sein Spielmenü). Im Pause-Menü bietet die CoMsole außerdem „Spiel neu starten“ (lädt die Karte neu, der Spielstand bleibt) und „Spiel beenden, zurück zum Regal“. In der Pause hält die CoMsole das Spiel an. Das klappt nur, wenn die Bildschleife über `requestAnimationFrame` läuft und die Spielzeit aus dem Abstand der Bilder gerechnet wird, nicht aus der Uhr. Sonst springt das Spiel nach der Pause.

### 4. Speichern mit localStorage
- Rekorde und Spielstände in `localStorage` ablegen. Die CoMsole trennt den Speicher je Karte und bietet im Pause-Menü Sichern, Laden und Löschen an.
- Einfache Schlüssel benutzen (`rekord`, `stand`), keine eigene Vorsilbe nötig.
- Immer mit `try/catch`: Der Speicher kann voll oder gesperrt sein.
- Nur für große Daten, die dort nicht hineinpassen (etwa ein Foto): IndexedDB mit einer Datenbank namens `comsole-<id>`. Was dort liegt, gehört nicht zum gesicherten Spielstand.
- Keine Cookies.

### 5. Ton
Ton darf erst nach der ersten Eingabe der Spieler starten, vorher blockt ihn der Browser. `AudioContext.resume()` bei einer Eingabe aufzurufen ist in Ordnung: Ton aus und Pause hebt das nicht auf, und kommt die CoMsole aus dem Hintergrund zurück, weckt sie den Ton beim nächsten Tipp selbst wieder. Die CoMsole schaltet Web Audio sowie `<audio>` und `<video>` selbst stumm. Mit `?stumm` in der Adresse bleibt das Spiel von Anfang an still.

### 6. Internet: erlaubt, aber ehrlich
- Ein Spiel darf das Netz benutzen, etwa für Videos, Musik, Songtexte oder Bestenlisten.
- Braucht es das Netz zum Spielen, steht `"internet": true` in der `spiel.json`.
- Alles, was ohne Netz geht, liegt in der Karte: Code, Schriften, Bilder, Töne. Also keine Bibliotheken und keine Schriften von fremden Servern nachladen.
- Ohne Netz startet das Spiel trotzdem und sagt, was fehlt.
- Nichts von den Spielern verschicken, ohne dass sie es wissen: keine Aufnahmen, Fotos oder Spielstände. Keine Werbung, kein Tracking.

### 7. Lesbarer Code
Nichts verschleiern und nichts minifizieren. Andere sollen das Spiel verstehen und remixen können. Kommentare sind erwünscht.

### 8. Größe
Bis 15 MB ist die Karte „Light“, mehr als 30 MB presst die Presse nicht. Töne sind meist das Schwerste: kurz halten, als Opus oder im Code erzeugen.

### 9. Nur eigenes Material
Keine fremden Marken, Figuren, Bilder oder Musik. Kein Nachbau eines bestehenden Spiels unter anderem Namen. Die CoMsole ist für alle Altersstufen gedacht.

## Erlaubt und nützlich

- **Mikrofon** über `getUserMedia`. Der Browser fragt die Spieler um Erlaubnis. Das Spiel muss eine Absage aushalten.
- **Runde**: Mehrere CoMsolen spielen zusammen, jeder auf seinem Gerät, bis zu 8 Spieler. Das Netz macht die CoMsole, das Spiel schreibt `"runde": true` in die `spiel.json` und benutzt `window.CoMsoleRunde`:

```js
const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], sende() {}, funke() {} }; // ohne CoMsole: allein
runde.ich                 // mein Platz. Platz 0 ist der Gastgeber
runde.spieler             // die Plätze aller, die mitspielen, z. B. [0, 1, 3]
runde.sende(daten)        // an alle anderen, kommt sicher und in der richtigen Reihenfolge an
runde.sende(daten, platz) // nur an einen Platz
runde.funke(daten)        // für Positionen: schnell, darf verloren gehen
runde.beiDaten = (daten, von) => { };
runde.beiSpielern = (spieler) => { };   // jemand ist gekommen oder gegangen
```

  `daten` ist alles, was JSON kann, etwa 20 Funksprüche pro Sekunde reichen. Ein Rundenspiel muss auch allein laufen. Handys, die nur Controller sind, erscheinen beim Gastgeber als gewöhnliche Gamepads. Mit `"handy": "handy.html"` in der `spiel.json` zeigen sie eine eigene Steuerung im Stil des Spiels (siehe `REGELN.md`, „Eigene Handy-Steuerung“). Wer später einsteigt, braucht den Stand noch einmal. Die Pause hält nur das eigene Gerät an.

## spiel.json

```json
{
  "format": 1,
  "id": "mein-spiel",
  "titel": "Mein Spiel",
  "version": "1.0",
  "von": "Dein Name",
  "spieler": [1, 2],
  "art": "Puzzle",
  "controller": true,
  "touch": true,
  "farbe": "#17377a",
  "abgeleitet_von": null,
  "datum": "2026-12-14"
}
```

| Feld | Bedeutung |
|---|---|
| `id` | kleine Buchstaben, Ziffern und `-`, keine Umlaute. Gleiche id heißt gleiches Spiel: Die neuere Karte ersetzt die ältere |
| `titel` | steht auf der Karte. Kurz halten |
| `version` | bei jeder Änderung hochzählen. `0.x` heißt Entwurf |
| `von` | wer das Spiel gebaut hat |
| `spieler` | [wenigste, meiste] |
| `art` | ein Wort, z. B. Geschick, Puzzle, Rennen, Party, Sport, Kampf, Wortspiel |
| `touch` | `true` nur mit eigener Touch-Steuerung |
| `handy` | Seite für Handys, die nur Controller sind, z. B. `handy.html` |
| `runde` | `true` nur bei Spielen für Runden |
| `internet` | `true` nur, wenn das Spiel ohne Netz nicht spielbar ist |
| `farbe` | Hauptfarbe des Spiels |
| `abgeleitet_von` | bei Remixen die Vorlage, z. B. `"stapelturm@1.1"`, sonst `null` |
| `serie`, `nummer` | vergibt die Presse. Weglassen |

## Zwei Adressen, die jedes Spiel braucht

- **`index.html?bild`** zeigt ein Standbild für die Karte: eine typische Szene oder ein Titelbild, ohne Knöpfe, ohne Punktestand, ohne Animation, die erst anlaufen muss. Die Presse fotografiert diese Seite mit 788 × 860 Pixeln. Das Bild muss diese Fläche randlos füllen und sofort fertig sein. Unten liegt später der Spieltitel darüber, dort also nichts Wichtiges zeigen.
- **`index.html?test`** springt ohne Titelbild direkt ins Spiel. Damit prüft die Presse schneller.

## Selbsttest vor dem Einreichen

Die `index.html` direkt im Browser öffnen, ohne CoMsole:

1. Startet das Spiel ohne Fehler in der Konsole des Browsers?
2. Fenster schmal und hoch (Handy), dann breit: bleibt alles sichtbar und bedienbar?
3. Nur mit dem Controller: Start, Spielen, Verlieren, Neustart. Geht alles?
   Mitten im Spiel START drücken: Öffnet sich das Spielmenü, steht das Spiel still, und kommt man zurück zum Titel und neu ins Level?
4. Nur mit dem Finger, im Handy-Modus des Browsers: Geht alles?
5. Netz aus: Startet das Spiel? Wenn es Netz braucht, sagt es das?
6. Seite neu laden: Ist der Rekord noch da?
7. `?bild`: Füllt ein fertiges Bild die ganze Fläche?
8. `?stumm`: Ist es still?
9. `spiel.json`: gültiges JSON, alle Felder aus dem Beispiel da, `version` gesetzt?
10. Ordner kleiner als 15 MB?

Zum Schluss in der CoMsole testen kann nur die Presse, denn ohne Siegel nimmt die CoMsole keine Karte an.

## Warum Spiele zurückkommen

- Nur mit Tastatur oder Maus spielbar
- Auf dem Handy abgeschnitten oder nur im Querformat zu gebrauchen
- Läuft nach der Pause weiter, als wäre nichts gewesen, oder springt
- Lädt Schriften oder Bibliotheken aus dem Netz, obwohl sie in die Karte passen
- `?bild` fehlt oder zeigt Knöpfe und leere Flächen
- `spiel.json` fehlt, ist kaputt oder hat eine id mit Großbuchstaben oder Umlauten
- Code minifiziert
- Fremde Marken oder Figuren

## Einreichen und Pressen

1. Ordner als ZIP verpacken.
2. An die CoMsole schicken oder als Vorschlag im Repo einreichen: https://github.com/domewitt/comsole
3. Die Presse prüft das Spiel, vergibt Serie und Nummer und presst die Karte mit Siegel.
4. Du bekommst die Karte als `mein-spiel.spiel.png` zurück. Immer als Datei verschicken, nie als Foto, sonst geht das Spiel verloren.

Jede Änderung an einer gepressten Karte macht das Siegel ungültig. Für eine neue Fassung die `version` hochzählen und neu pressen lassen.

## Zum Abschauen

Alle Spiele liegen offen im Repo unter `spiele/`:

- `spiele/stapelturm`: kleines Spiel mit eigener Touch-Steuerung, `?bild` und `?test`
- `spiele/wortbruecke`: Spiel aus Knöpfen und Text, mit Steuerkreuz bedienbar
- `spiele/luftkissen`: Spiel für Runden (der Gastgeber rechnet)

Lizenz: PolyForm Noncommercial 1.0.0. Nutzen, Verändern und Weitergeben ist frei, aber nur nicht-kommerziell.
