# Kartenformat 1

Eine **Spielkarte** ist eine einzige Datei: vorne ein Bild, hinten ein ZIP mit dem Spiel.

- `meinspiel.spiel.png` – Bild (auch bewegtes PNG) mit angehängtem ZIP. Wird überall als Karte angezeigt.
- `meinspiel.spiel` – dasselbe ZIP ohne Bild.

Bildprogramme lesen ein PNG von vorne, ZIP-Programme ein ZIP von hinten. Darum stört das eine das andere nicht.

**Verschicken immer als Datei**, nie als Foto: Beim Senden als Foto rechnen Messenger das Bild neu, und das Spiel ist weg.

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

Unter 30 MB lässt sich eine Karte bequem verschicken. Töne als Opus sparen am meisten (Sprache 14 kbit/s mono, Musik 28 kbit/s).
