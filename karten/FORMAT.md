# Kartenformat 1

Eine **Spielkarte** ist eine einzige Datei: vorne ein Bild, hinten ein ZIP mit dem Spiel.

- `meinspiel.spiel.png` – Bild (auch bewegtes PNG) mit angehängtem ZIP. Wird überall als Karte angezeigt.
- `meinspiel.spiel` – dasselbe ZIP ohne Bild.

Bildprogramme lesen ein PNG von vorne, ZIP-Programme ein ZIP von hinten. Darum stört das eine das andere nicht.

## Das Kartenbild

Karten liegen beim Empfänger in der Galerie zwischen normalen Fotos. Darum sieht jede Karte gleich aus, egal welches Spiel drin steckt:

- **Roter Rahmen mit Rillen** an beiden Seiten wie bei einem Spielmodul. Die Rillen bleiben auch im quadratischen Ausschnitt der Galerie sichtbar.
- **Dunkles Schild unten** mit dem Spieltitel und dem großen Schriftzug **CoMsole**. Handys lesen Text in Bildern: Wer in der Galerie nach „CoMsole“ sucht, findet alle Karten.
- **Schild „LIGHT“** bei Karten bis 15 MB.

Den Rahmen setzt die Kartenpresse (`werkzeug/packe.py`) selbst. Man gibt ihr nur das Bild fürs Spiel (am besten 5 : 7, gern bewegt). Karte 1000 × 1400 Pixel, das Spielbild sitzt im Fenster 888 × 1024. Wer eine fertige Karte als Bild für einen Remix nimmt, bekommt keinen doppelten Rahmen.

**Verschicken immer als Datei**, nie als Foto: Beim Senden als Foto rechnen Messenger das Bild neu, und das Spiel ist weg.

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
  "controller": true,
  "farbe": "#ff5a3c",
  "abgeleitet_von": null,
  "datum": "2026-12-12"
}
```

- `id`: kleine Buchstaben, Ziffern, `-`. Gleiche id = gleiches Spiel, die neuere Karte ersetzt die ältere.
- `abgeleitet_von`: bei Remixen die Vorlage, z. B. `"roboter-kampf-arena@1.4"`. Daraus entsteht der Stammbaum.

## So spielt die CoMsole eine Karte ab

Die CoMsole liefert jede Datei der Karte unter `spiel/<id>/<pfad>` aus, als läge sie auf einem Server. `fetch`, Module, Bilder und Töne funktionieren also wie gewohnt, nur relativ zu `index.html`.

## Größe

| Größe | Art |
|---|---|
| bis 15 MB | **Light-Karte**, trägt das Schild „LIGHT“ |
| bis 30 MB | volle Karte |
| über 30 MB | nicht erlaubt: Die Presse presst sie nicht, die CoMsole nimmt sie nicht |

Gezählt wird die ganze Datei, Bild und Spiel zusammen. Töne als Opus sparen am meisten (Sprache 14 kbit/s mono, Musik 28 kbit/s), siehe `werkzeug/kodiere.sh`.
