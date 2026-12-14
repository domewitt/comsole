# Musik: Herkunft

Alle Stücke wurden am 2026-11-19 eigens für die Botschmiede mit **ElevenLabs Music** (Modell `music_v2_5`) über das
ElevenLabs-Konto des Projekts komponiert – mit `werkzeug/musik/komponiere.mjs`. Die Anweisungen je Stufe stehen in
`werkzeug/musik/stuecke.mjs`, die Song-IDs in `werkzeug/musik/erzeugt.json`. Nutzungsrechte richten sich nach den
Bedingungen des ElevenLabs-Abos.

Die früheren CC0-Stücke von OpenGameArt (Techno, Metal, Drum & Bass, Orchester, Synthwave) sind ersetzt; sie stehen
noch in der Git-Historie.

## Aufbau

Je Richtung zehn Stufen (`stufe01.opus` … `stufe10.opus`) und ein Finisher (`finisher.opus`). Jede Stufe ist an die
vorige angelehnt (`conditioningRef`), der Finisher an Stufe 10 – so bleiben Tonart und Motiv gleich, und ein Krit
klingt wie Aufdrehen statt wie ein neues Lied.

- Stufen: 1 Takt Anlauf, 32 Takte Hauptteil, 2 Takte Überhang. Die Schleife (`von`/`bis` in `src/sound.js`) beginnt
  nach dem Anlauf und ist 32 Takte lang, bei langsamer geratenen Stücken entsprechend kürzer (Vielfache von 4 Takten).
- Finisher: 8 Takte Aufbau, dann der Ausbruch. Die Schleife beginnt am Ausbruch.

## Tempo

Das bestellte Tempo hält das Modell nur am Anfang: Angelehnte Stufen übernehmen weitgehend das Tempo der vorigen.
Gemessen (mit `werkzeug/musik/vermesse.mjs`):

| Richtung | Stufe 1 | Stufe 5 | Stufe 10 | Finisher |
|---|---|---|---|---|
| Techno | 126 BPM | 132 BPM | 140 BPM | 140 BPM |
| Metal | 100 BPM | 103 BPM | 103 BPM (doppelte Zeit) | 103 BPM |

Metal steigert sich ab Stufe 3 über Spielweise und Dichte (Double-Bass, Blastbeats in doppelter Zeit), nicht über das
Grundtempo; Stufe 4 liegt mit 116 BPM als einzige darüber.

## Bearbeitung

- Rohfassungen (MP3, 48 kHz, 192 kbit/s) liegen in `musik/neu/` (von Git ausgenommen).
- Spielfassungen: `ffmpeg -i roh.mp3 -ac 2 -ar 48000 -c:a libopus -b:a 160k stufeNN.opus`.
- Lautheit: `laut` bringt die Schleife auf etwa -11,3 LUFS, beim Finisher die 13 Sekunden ab dem Ausbruch auf -10 LUFS.

## Planschrank (Story)

`planschrank/liga01.opus` … `liga10.opus` wurden am 2026-11-26 mit ElevenLabs Music (`music_v2_5`) komponiert – mit
`werkzeug/musik/planschrank.mjs`: ein Stück je Liga (Kapitel), von der leisen Hinterhof-Melodie (Klavier und
Nylongitarre, ohne Schlagzeug) bis zur Orchesterhymne des Weltfinales; die Ruhmeshalle spielt das Weltfinale. Statt
eines stehenden Ostinatos trägt jedes Stück eine singbare Hauptmelodie mit wechselnden Akkorden und Gegenstimmen, in
zwei Hälften (Melodie A, Antwort B) zu je 24 Sekunden. Jede Liga lehnt sich an die vorige an (gleiche Tonart, gleiche
Melodie), Lautheit steigt von -24 auf -19 LUFS (Hildes Stimme liegt bei -17). Liga 8–10 sind deutlich größer und schneller
bestellt (112, 124, 134 BPM) und nur locker angelehnt (`conditionStrength: low`), damit das Ende wirklich aufdreht.
Innerhalb einer Liga dreht das Spiel selbst jede Stufe weiter auf (`stufeKlang` in `src/planschrank.js`): bis Stufe 10
bis zu 7 % schneller, heller und etwa 3 dB lauter. Song-IDs in
`werkzeug/musik/planschrank.json`. Kosten: etwa 660 Credits je 48-Sekunden-Stück.

Die früheren zehn Stufen-Stücke (2026-11-22, je zwei Minuten, in jeder Liga von vorn) stehen noch in der Git-Historie.

## Menü

Ruhige Stücke für alles außerhalb des Kampfes, alle **CC0** von OpenGameArt (Lizenz geprüft am 2026-12-01). Sie laufen
nacheinander und blenden ineinander über (`menueTakt` in `src/sound.js`). Fehlen sie, spielt im Menü wie früher die
Kampfmusik auf der Grundstufe.

1. Herunterladen und nach `musik/neu/menue/` legen (Dateinamen egal):

| Stück | Datei | Seite |
|---|---|---|
| Menu Chill Music (etrock) | `menu_chill.wav` (3,1 MB) | https://opengameart.org/content/menu-chill-music |
| Slow Stride (isaiah658) | `Slow Stride Loop.ogg` (2 MB) | https://opengameart.org/content/slow-stride |
| Space Ranger, seamless loop (Nostromo) | `space_ranger_seamless_loop_preview_no_watermark.mp3` (2,9 MB) | https://opengameart.org/content/music-loop-strong-downtempo-seamless |

2. `python3 werkzeug/musik/menue_einlesen.py` ausführen: bringt alle auf -20 LUFS, schreibt Opus nach `musik/menue/`
   und die Liste `musik/menue/liste.json`.

Weitere passende Stücke: Sammlung „CC0 – Calm / Relaxing Music“ auf OpenGameArt.
