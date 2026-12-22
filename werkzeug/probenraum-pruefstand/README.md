# Prüfstand für den Probenraum

Misst die Karte `spiele/probenraum` in echtem Chrome (über Playwright). Die Tests laufen stumm. Songs liegen hier nicht: Ton, Noten und Texte fremder Songs gehören nicht ins Repo.

| Skript | Was es prüft | Aufruf |
|---|---|---|
| `ganz.js` | Der ganze Weg: Audiodatei hinein, Blatt, Trennen, Noten, Text, Stil wechseln, neu laden. Schreibt den fertigen Song nach `ton/<name>.json` | `node ganz.js song.mp3` |
| `bedien.js` | 26 Bedienwege: Akkorde und Takt richten, Export, Text, Menü, Tastatur, alte Songs, Löschen | `node bedien.js` (braucht `ton/robbie-williams_41.json` oder einen anderen Namen im Skript) |
| `sync.js` | Liegen Original und Band übereinander? Klicks auf den Schlägen eines echten Songs, am Ausgang mitgeschnitten, mit Schleife und Sprung | `node sync.js <name>` |
| `gleich.js` | Liegen Ton und Anzeige übereinander, auch wenn mitten im Spielen Tempo, Stil, Tonart oder Schleife wechseln? Sucht Sprünge | `node gleich.js <name> [a\|b]` |
| `fluss.js` | Läuft die Akkordbahn gleichmäßig, bleiben Bühne und Zeile an ihrem Platz? | `node fluss.js <name>` |
| `lage.js` | Liegen die Akkordwechsel da, wo Menschen sie notieren? (`ref.json`, `geruest/`) | `node lage.js` |
| `laut.js` | Wie laut ist die echte Stimme gegen die Band, übersteuert etwas? (braucht die vier Spuren als `ton/<name>/drums.wav` usw.) | `node laut.js <name>` |
| `hoer.js` | Rendert jeden Stil und lässt Takt- und Akkordnetz zuhören: Hört man Schlag, Eins und Grundton heraus? | `ORDNER=… node hoer.js techno,walzer <namen> 28` |
| `rein.js` | Reiben die gespielten Töne gegen Akkorde, die Menschen notiert haben? (`ref.json`, nicht im Repo) | `ORDNER=… node rein.js pop,techno` |
| `blatt.js` | Griffbilder, Akkordblatt, MIDI und ChordPro ohne Browser (`geruest/` mit Song-JSONs) | `node blatt.js` |

Voraussetzung: `playwright-core` und Chrome, für `hoer.js` dazu `onnxruntime-web`. Andere Orte über `PLAYWRIGHT=` und `ORT=`.

## Stand 0.20 (22.12.2026)

| Messung | Ergebnis |
|---|---|
| Gespielte Akkordtöne reiben nicht gegen die Menschen-Akkorde (160 Songs) | 94 bis 95 % der Klangzeit, Bass 93 bis 96 % |
| Schlag aus dem gerenderten Ton herausgehört (15 Fassungen, je 4 Songs) | im Mittel 98 % |
| Grundton herausgehört | im Mittel 96 %, am schwächsten Reggae 90 % und Lo-Fi 92 % |
| Eins herausgehört | die meisten Stile 90 bis 100 %, Funk 83, Techno 81, Swing 71, Reggae 69 % |
| Original und Band höchstens 30 ms auseinander | 100 % der Klicks, meist unter 10 ms |
| Melodie gegen ein Vergleichsverfahren (pYIN) | 79 % |
| Spitzen am Ausgang | höchstens 0,69, keine Übersteuerung |
| Song von 3 Minuten fertig (M-Mac, Chrome) | Blatt und Original nach 12 s, alles nach 76 s |

## Neu in 0.22: 25 Stile und 23 gerechnete Instrumente

`rechen.js` prüft Stimmung und Schleifen der gerechneten Instrumente, `pegel.js <spur> <lied,lied>` ihre Lautstärke, `last.js <lied>` die Rechenlast. `STILE=…` wählt bei `laut.js` die Stile.

Je 3 bis 4 Songs, 25 bis 30 s, von den Netzen angehört. Schlag/Eins/Grundton in %:

| Stil | Schlag | Eins | Grundton | Stil | Schlag | Eins | Grundton |
|---|---|---|---|---|---|---|---|
| Soul | 100 | 100 | 99 | Reggaeton | 100 | 93 | 98 |
| Blues | 97 | 88 | 96 | Salsa | 92 | 88 | 99 |
| Country | 100 | 99 | 98 | Samba | 92 | 85 | 99 |
| Lagerfeuer | 100 | 96 | 99 | Ska | 100 | 99 | 94 |
| Punk | 89 | 87 | 99 | Afrobeats | 99 | 100 | 99 |
| Metal | 100 | 81 | 100 | Polka | 99 | 82 | 95 |
| Trance | 100 | 97 | 97 | Tango | 97 | 89 | 98 |
| Drum & Bass | 99 | 92 | 98 | Jazzbar | 100 | 92 | 93 |
| Dubstep | 100 | 98 | 99 | Klassik | 99 | 74 | 99 |
| Trap | 71 (halb gezählt 96) | 88 | 96 | Barock | 93 | 77 | 99 |
| 80er-Synth | 100 | 100 | 97 | Schlaflied | 89 | 68 | 79 |
| 8-Bit | 100 | 96 | 98 | Kirche | 87 | 55 | 94 |
| Weihnachten | 100 | 99 | 99 | | | | |

Rechenlast: höchstens 2 s für 20 s Musik (Trance), Klänge laden höchstens 0,5 s.

## Neu in 0.21

| Messung | 0.20 | 0.21 |
|---|---|---|
| Sprung im Song beim Wechsel von Tempo oder Stil | bis 1,9 Schläge nach 20 Schlägen, wächst mit der Stelle | höchstens 0,01 Schläge |
| Ton gegen Anzeige, auch nach Wechseln | nicht gemessen | höchstens 7 ms |
| Akkordwechsel genau da, wo Menschen sie notieren | 38 % | 48 % |
| Akkordwechsel zwischen den Schlägen | 33 % | 0 % |
| Mitgehörte Zeilen mit Wortzeiten (ein Song) | 0 von 24 | 28 von 28 |

Zahlen sagen nicht, ob es Spaß macht. Das entscheidet das Ohr.
