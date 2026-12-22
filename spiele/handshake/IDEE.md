# Handshake: Aufbau

Stand 2.3, 22.12.2026.

## Die Idee

**Viele Songs aneinanderreihen, und an einem Wort gibt der eine dem nächsten die Hand.** Song A singt bis zu einem Wort, Song B singt ab demselben Wort weiter. Dateien rein, die Kette läuft mit vorgeschlagenen Übergaben, danach wird gefeilt.

Musik teilen und Ineinanderlaufen gehören dazu, aber als Möglichkeit an einem Song oder einer Übergabe, nicht als Einstieg. Jeder Song hat seine Farbe, die Band ist weiß.

## Der Aufbau der Seite

Oben die Kette: Songs als Karten, dazwischen Ringe mit dem Wort. Darunter genau ein Feld, je nachdem, was gewählt ist.

| Gewählt | Was das Feld zeigt |
|---|---|
| **Ring (Übergabe)** | vorgeschlagene Wörter, die beiden Stimmkurven zum Ziehen, Handschlag / Ineinander / Schnitt, wann die Musik wechselt, Einsatz um ganze Schläge rücken |
| **Karte (Song)** | Musik unter dieser Stimme: eigene, die eines anderen Songs oder die Band in 38 Stilen, dazu jede Spur einzeln; verschieben, entfernen |

## Die Übergabe

- Gleiche Wörter schlägt die Karte vor, ähnlich klingende in einer zweiten Gruppe. Noch mal antippen nimmt die nächste Stelle mit demselben Paar.
- **Jede Seite ist frei.** „Stelle suchen“ zeigt den ganzen Text zum Durchsuchen und den Verlauf der Stimme zum Antippen. Die Wörter müssen nicht gleich sein, und es geht auch ganz ohne Text. Keine Regel verhindert ein Paar.
- **Feilen:** Kurve ziehen, Schritte von 20 ms, einer Zehntelsekunde oder einem Wort. Dabei läuft die Übergabe in der Schleife, jede Änderung ist sofort im Zusammenhang zu hören.
- Beim Ziehen bleiben beide Songs im Takt liegen, nur der Schnitt wandert. Erst wenn die Stellen mehr als gut einen halben Schlag auseinander liegen, legt die Karte die Songs neu aufeinander.
- Fehlt ein gutes gemeinsames Wort, steht das da, und die Songs laufen ineinander.

## Wie eine Kette gespeichert ist

`glieder: [{ uid, id, spur, partner, stil }]` und dazwischen `ueber: [{ art, ta, tb, xa, xb, v, musik }]`: Sekunde in A und B, dazu die beiden Takte, die übereinander liegen. Jedes Glied ist eine Schicht mit einem einzigen festen Versatz im Mix. Alles, was ein Song spielt, hängt daran, darum bleibt auch beim Ineinanderlaufen jede Spur im Takt.

| Datei | Aufgabe |
|---|---|
| `hoeren.js` | Datei → Song: Takt, Akkorde, zerlegen, Noten, Wörter. Immer nur einer zugleich |
| `kette.js` | Songs → Plan: Wortpaare, Vorschlag, Tonarten, Tempo, Urteil. Reine Rechnung, läuft auch in Node |
| `ton.js` | Plan → Klang. Im Speicher liegt nur, was in den nächsten 40 Sekunden klingt (Handy: 22), der Rest auf dem Gerät |
| `mitschnitt.js` | YouTube-Links → Aufnahme des Tabs → Song |
| `handshake.js`, `index.html` | die Seite |
| `stimme.js`, `demo.js` | das Beispiel: „Ode an die Freude“ (gemeinfrei) und zwei eigene Nummern. Die Stimme ist gerechnet (Formantsynthese), damit eine Übergabe mit echten Wörtern zu hören ist, ohne fremde Aufnahme |
| alle übrigen | aus dem Probenraum kopiert. Geändert sind nur `trenner.js` (eigene Ablage, gemeinsamer Modellspeicher) und `hintergrund.js` (16 Bit) |

## Wie der Vorschlag entsteht

- Alle Übergänge werden zusammen gewählt: Jedes Wort soll gut auf dem Schlag liegen, B möglichst nach einer Pause einsetzen, und jeder Song genug Zeit bekommen (kurz, mittel, lang).
- Jeder Song darf bis zu drei Halbtöne rücken, wenn er dadurch zum Nachbarn passt. Das Schlagzeug wird nie gestimmt.
- Jeder Song läuft in seinem eigenen Tempo, um die Übergabe herum gleitet es über acht Takte.
- Selbst gewählte Übergänge bleiben, wenn die Kette umgebaut wird.

## Woher die Wörter kommen

Erst der Songtext von lrclib.net (nur Titel und Länge gehen dorthin), sonst hört das Textgehör mit. Man kann den Text auch einfügen. Das Gehör liegt oft ein bis zwei Zehntel daneben, darum rückt jedes Wort auf den Lautanfang in der abgetrennten Stimme (`anEinsatz`). Erfundene Wiederholungen („lotte, lotte, lotte“) werden verworfen.

## Aus YouTube mitschneiden

Seit 2.2, von Dominik entschieden. Mehrere Links hinein, eine Freigabe für „Diesen Tab“, dann laufen die Videos einmal der Reihe nach durch.

- Zerlegt wird erst danach, damit das Rechnen keine Aussetzer in die Aufnahme bringt.
- Lädt ein Video nach, wird genau die Stille herausgeschnitten. Die Zeitangabe des Players wäre zu ungenau und würde den Takt verschieben.
- Werbung läuft normal, landet aber nicht im Song (2.3). Der Player meldet sie nicht, aber die Songzeit rückt dabei nicht vor oder springt danach zurück. Geprüft mit nachgestellter Werbung, echte kam in den Tests nicht. Einen Werbeblocker kann die Karte nicht mitbringen: An das Innere des Players kommt eine Webseite nicht heran, und YouTube untersagt es.
- Gesperrte, zu lange (über 8 Minuten) und stumme Videos werden mit Grund ausgelassen. Schon zerlegte Videos laufen nicht noch einmal.
- Geht am Computer in Browsern mit Tab-Ton (Chrome, Edge). Auf dem Handy sagt die Karte das und verweist auf Dateien.
- Die [Entwicklerregeln](https://developers.google.com/youtube/terms/developer-policies-guide) von YouTube untersagen Apps, den Ton zu trennen oder zu speichern. Die Datei bleibt darum der erste Weg auf der Startseite.

## Was seit 1.1 weggefallen ist

YouTube-Decks (Mischen direkt aus zwei laufenden Videos), Jogwheels, Kurven, acht Effekte, Chops, Beats, TAP, Teilen als Link.

Alte Mixe (Speicher, JSON-Datei, `#mix=`-Link) werden erkannt. Schneidet man ihre Videos mit oder legt dieselben Songs als Datei ein, baut die Karte sie mit alter Reihenfolge und alten Wörtern nach.

## Grenzen

- Songs von 20 Sekunden bis 8 Minuten. Das erste Zerlegen braucht einmal Internet (90 MB Trenner, 34 MB Textgehör). Wer den Probenraum hat, hat beides schon.
- Zerlegte Songs liegen in der Browser-Datenbank `comsole-handshake`, nicht im gesicherten Spielstand.
- In anderer Taktart kann nur die Stimme mitgehen, die Musik übernimmt dann die Band.
