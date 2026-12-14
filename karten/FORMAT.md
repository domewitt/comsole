# Kartenformat 1

Eine **Spielkarte** ist eine einzige Datei: vorne ein Bild, hinten ein ZIP mit dem Spiel.

- `meinspiel.spiel.png` – Bild (auch bewegtes PNG) mit angehängtem ZIP. Wird überall als Karte angezeigt.
- `meinspiel.spiel` – dasselbe ZIP ohne Bild.

Bildprogramme lesen ein PNG von vorne, ZIP-Programme ein ZIP von hinten. Darum stört das eine das andere nicht.

## Das Kartenbild

Karten liegen beim Empfänger in der Galerie zwischen normalen Fotos. Darum sieht jede Karte aus wie dieselbe **Spielkassette**, egal welches Spiel drin steckt:

- **Graues Plastikgehäuse** mit schräger Ecke oben links, Griffrillen und Einsteckpfeil.
- **Holo-Glitzerrahmen** um das Spielbild, außen herum ein fast so dicker **schwarzer Rahmen** (links und rechts bleibt nur ein dünner Plastikstreifen), unten im Bild der Spieltitel. Dieser Teil liegt genau im quadratischen Ausschnitt, den die iPhone-Galerie zeigt.
- Unten der Schriftzug **CoMsole** als grünes Taschenrechner-Display, in glatter, fetter Schrift statt in Pixelpunkten, denn nur so liest ihn die Texterkennung der Fotos-App sicher: Wer in der Galerie nach „CoMsole“ sucht, findet die Karten. (Neue Bilder durchsucht das iPhone erst nach einer Weile, meist beim Laden.)
- Unten die Werte: Spieler, Art und Größe, bei Karten bis 15 MB das Schild **LIGHT / UNTER 15 MB**.

Die Kassette zeichnet die Kartenpresse (`werkzeug/packe.py`, Zeichnung in `werkzeug/kassette.py`) selbst. Man gibt ihr nur das Spielbild (gern bewegt, am besten etwa 0,92 : 1). Karte 1000 × 1400 Pixel, das Spielbild füllt das Fenster 788 × 860 randlos. Wer eine fertige Karte als Bild für einen Remix nimmt, bekommt keine doppelte Kassette. Passt eine Karte nur knapp nicht unter 15 MB, presst die Presse das Bild sparsam mit 256 Farben.

**Verschicken immer als Datei**, nie als Foto: Beim Senden als Foto rechnen Messenger das Bild neu, und das Spiel ist weg. Die **↗ Teilen**-Taste der CoMsole nimmt einem das ab und verschickt die Karte als Dokument: roh als `meinspiel.spiel` (iPhone) oder in einem PDF-Begleitblatt `meinspiel.spiel.pdf` (Android, Computer). Das Begleitblatt ist ein gültiges PDF mit Kartenbild; die Karte hängt Byte für Byte als Anhang darin, die Zeile `%CoMsole-Karte <Anfang> <Länge>` am Dateianfang sagt, wo. Die CoMsole nimmt alle drei Formen an, legt die Karte wieder als `.spiel.png` ab und bietet an, sie als Foto zu sichern.

### Angaben fürs Fotoalbum

Die Kartenpresse schreibt in jede Karte feste Angaben, damit Fotoalben die Karten sammeln:

| Angabe | Wert | Wozu |
|---|---|---|
| Ort | 31,513° N, 19,15125° O | Alle Karten liegen auf der Weltkarte der Galerie an einem Punkt im Mittelmeer. Easter Egg: **COM** = C3 O15 M13, **SOLE** = S19 O15 L12 E5. |
| Hersteller / Modell | CoMsole / Spielkarte | Intelligentes Album „Kamera ist CoMsole“ (z. B. Fotos auf dem Mac) |
| Titel, Beschreibung | Spieltitel mit „CoMsole“ | Anzeige und Suche |
| Schlagwörter | CoMsole, Spielkarte | Suche |
| Aufnahmedatum | **keins** | Ohne Datum gilt der Tag des Speicherns, die Karte steht in der Galerie vorne. |

Jede Karte erklärt den Ort selbst: im Bildkommentar (deutsch) und im EXIF-Benutzerkommentar (englisch). Wer in den Bildinfos nachsieht, liest dort, dass der Ort kein echter Aufnahmeort ist.

Alle anderen Angaben aus dem Ausgangsbild (z. B. ein echter Aufnahmeort) fallen beim Pressen weg.

## Inhalt des ZIP

| Datei | Pflicht | Wozu |
|---|---|---|
| `index.html` | ja | Einstieg ins Spiel |
| `spiel.json` | ja | Steckbrief (unten) |
| `REGELN.md` | ja | Die Regeln der CoMsole, für Menschen und KIs |
| `cover.png` | empfohlen | Bild fürs Regal, wenn die Karte kein Bild ist |
| `siegel.json` | ja | Das Siegel der Presse, schreibt die Presse selbst (unten) |
| alles andere | – | Code, Töne, Bilder, Modelle – in beliebigen Unterordnern |

## spiel.json

```json
{
  "format": 1,
  "id": "mein-spiel",
  "titel": "Mein Spiel",
  "version": "1.0",
  "von": "Name",
  "serie": "Werkstatt",
  "nummer": 1,
  "spieler": [1, 2],
  "art": "Kampf",
  "controller": true,
  "farbe": "#ff5a3c",
  "abgeleitet_von": null,
  "datum": "2026-12-12"
}
```

- `id`: kleine Buchstaben, Ziffern, `-`. Gleiche id = gleiches Spiel, die neuere Karte ersetzt die ältere.
- `spieler`: [wenigste, meiste]. `art`: kurz, z. B. Kampf, Rennen, Puzzle. Beides steht auf der Kassette.
- `touch`: `true`, wenn das Spiel eine eigene Touch-Steuerung mitbringt. Dann blendet die CoMsole ihren Stick und ihre Knöpfe nicht ein.
- `runde`: `true`, wenn das Spiel für Runden gebaut ist: mehrere CoMsolen, jeder auf seinem Gerät (unten, „Runde“). Der Gastgeber einer Runde startet solche Karten für alle.
- `internet`: `true`, wenn das Spiel ohne Internet nicht spielbar ist. Internet ist erlaubt (siehe `REGELN.md`), was ohne Netz geht, liegt trotzdem in der Karte.
- `abgeleitet_von`: bei Remixen die Vorlage, z. B. `"roboter-kampf-arena@1.4"`. Daraus entsteht der Stammbaum.

## Siegel

Die CoMsole spielt nur Karten aus einer **offiziellen Presse**. Jede Presse hat einen geheimen Ed25519-Schlüssel (`~/.comsole/presse.key`) und legt beim Pressen eine `siegel.json` in die Karte:

```json
{
 "format": 1,
 "presse": { "name": "CoMsole", "schluessel": "<öffentlicher Schlüssel>" },
 "bild": "<SHA-256 des Kartenbilds>",
 "dateien": [["index.html", "<SHA-256>"], ["spiel.json", "<SHA-256>"]],
 "signatur": "<Ed25519-Unterschrift>"
}
```

- **Unterschrieben** wird dieser Text (Zeilen mit `\n`, auch am Ende): `CoMsole-Siegel 1`, `presse <schlüssel>`, `bild <prüfsumme oder ->`, dann je Datei `datei <prüfsumme> <pfad>` in der Reihenfolge von `dateien`.
- **Die CoMsole prüft:** Die Unterschrift ist echt, jede Datei im ZIP steht in `dateien` (keine mehr, keine weniger) und hat die richtige Prüfsumme, und das Kartenbild vor dem ZIP ist unverändert. Eine `.spiel` ohne Bild ist erlaubt. Karten ohne gültiges Siegel nimmt die CoMsole nicht an, ältere Karten ohne Siegel wirft sie aus dem Regal (die Spielstände bleiben).
- **Stammpresse:** Ihr öffentlicher Schlüssel steht in `docs/siegel.js` (`STAMM`). Sie unterschreibt direkt.
- **Freigegebene Pressen** tragen in `presse` zusätzlich ein `zertifikat`: die Unterschrift der Stammpresse über `CoMsole-Presse 1`, `name <name>`, `schluessel <schlüssel>`. Ausstellen: `python3 werkzeug/schluessel.py freigeben NAME SCHLÜSSEL`. Die CoMsole braucht dafür kein Update.
- **Handy-Presse** (`docs/presse.html`): eine freigegebene Presse im Browser. Ihr Schlüssel ist ein nicht auslesbarer WebCrypto-Schlüssel im Gerät. Sie schreibt dasselbe Siegel. Kassette: `docs/presse/hinten.png` und `vorne.png` aus `werkzeug/presse_teile.py`, nach Änderungen an `kassette.py` neu erzeugen.
- **Sperren:** Den Schlüssel einer Presse in `GESPERRT` in `docs/siegel.js` eintragen und veröffentlichen. Dann spielen alle Karten dieser Presse nicht mehr.

Wer eine fertige Karte entpackt und neu presst, bekommt ein neues Siegel. Ein altes `siegel.json` im Spielordner lässt die Presse weg.

## So spielt die CoMsole eine Karte ab

Die CoMsole liefert jede Datei der Karte unter `spiel/<id>/<pfad>` aus, als läge sie auf einem Server. `fetch`, Module, Bilder und Töne funktionieren also wie gewohnt, nur relativ zu `index.html`.

In jede HTML-Datei der Karte setzt die CoMsole vorne `im-spiel.js`. Das trennt `localStorage` je Karte (Vorsilbe `karte:<id>:`), hält das Spiel in der Pause an und bringt die Touch-Steuerung (Stick und Knöpfe) als Gamepad ins Spiel. Das Spiel braucht dafür keinen eigenen Code.

## Runde

In einer Runde spielen bis zu 8 CoMsolen zusammen, jede auf ihrem eigenen Gerät. Alle Geräte hängen im selben WLAN oder im Hotspot eines Handys. Internet und Server braucht es nicht: Die Geräte reden direkt miteinander (WebRTC-Datenkanäle, `docs/runde.js`).

- **Koppeln:** Der Gastgeber zeigt eine Einladung als QR-Code, der Gast scannt sie und zeigt seine Antwort, der Gastgeber scannt die Antwort. Beide Codes sind kurze Texte (`CR1|…`) mit Kennung, Kennwort, Fingerabdruck des Schlüssels und den Adressen im WLAN. 
- **Koppeln ohne Kamera (Zahlencode):** Der Gastgeber legt die Einladung bei einem kleinen Vermittler im Internet ab und zeigt vier Ziffern, der Gast tippt sie ein und legt seine Antwort dazu. Das braucht beim Koppeln Internet, danach nicht mehr. Der Vermittler ist ein eigener Dienst (`werkzeug/vermittler`); ist in `docs/runde.js` keiner eingetragen, gibt es nur den QR-Code.
- **Aufbau:** Der Gastgeber sitzt auf Platz 0 und ist die Mitte. Jeder Gast ist nur mit ihm verbunden, er reicht alles weiter und setzt dabei den Platz des Absenders ein. Geht der Gastgeber, ist die Runde zu Ende.
- **Start:** Der Gastgeber wählt eine Karte mit `"runde": true` und drückt A. Wer die Karte nicht in dieser Version hat, bekommt sie vorher über die Leitung geschickt. Sie wird beim Empfänger geprüft wie jede andere: ohne echtes Siegel kein Spiel.
- **Im Spiel** sieht die Karte davon nur `window.CoMsoleRunde` (Plätze, schicken, empfangen), siehe `REGELN.md`.

## Größe

| Größe | Art |
|---|---|
| bis 15 MB | **Light-Karte**, trägt das Schild „LIGHT“ |
| bis 30 MB | volle Karte |
| über 30 MB | nicht erlaubt: Die Presse presst sie nicht, die CoMsole nimmt sie nicht |

Gezählt wird die ganze Datei, Bild und Spiel zusammen. Töne als Opus sparen am meisten (Sprache 14 kbit/s mono, Musik 28 kbit/s), siehe `werkzeug/kodiere.sh`.
