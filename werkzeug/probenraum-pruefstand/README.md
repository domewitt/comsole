# Prüfstand für den Probenraum

Misst die Karte `spiele/probenraum` in echtem Chrome (über Playwright). Die Tests laufen stumm. Songs liegen hier nicht: Ton, Noten und Texte fremder Songs gehören nicht ins Repo.

| Skript | Was es prüft | Aufruf |
|---|---|---|
| `ganz.js` | Der ganze Weg: Audiodatei hinein, Blatt, Trennen, Noten, Text, Stil wechseln, neu laden. Schreibt den fertigen Song nach `ton/<name>.json` | `node ganz.js song.mp3` |
| `bedien.js` | 26 Bedienwege: Akkorde und Takt richten, Export, Text, Menü, Tastatur, alte Songs, Löschen | `node bedien.js` (braucht `ton/robbie-williams_41.json` oder einen anderen Namen im Skript) |
| `sync.js` | Liegen Original und Band übereinander? Klicks auf den Schlägen eines echten Songs, am Ausgang mitgeschnitten, mit Schleife und Sprung | `node sync.js <name>` |
| `gleich.js` | Liegen Ton und Anzeige übereinander, auch wenn mitten im Spielen Tempo, Stil, Tonart oder Schleife wechseln? Sucht Sprünge | `node gleich.js <name> [a\|b]` |
| `takt.js` | Setzt die echte Stimme ohne Browser in die andere Taktart um (`silben`, zum Vergleich `stur` und `gleich`), schreibt `takt/<name>-<art>.wav` und wie stark gedehnt wird. Ordner `takt/` vorher anlegen | `node takt.js walzer 0 silben <namen>` (3/4-Songs: `pop 4 silben`) |
| `taktschlag.js` | Kommen die Silben pünktlich an, bleiben Anschläge scharf, sitzt der Gesang im neuen Raster? Nach `takt.js` | `node taktschlag.js silben,stur <namen>` |
| `taktwort.js` | Findet das Textgehör jedes Wort dort, wo es hingehört? Nach `takt.js` | `NUR=silben,stur node taktwort.js <namen>` |
| `gleichtakt.js` | Wie `gleich.js`, aber mit Wechseln der Taktart mitten im Song | `node gleichtakt.js <name> [a\|b]` |
| `fluss.js` | Läuft die Akkordbahn gleichmäßig, bleiben Bühne und Zeile an ihrem Platz? | `node fluss.js <name>` |
| `lage.js` | Liegen die Akkordwechsel da, wo Menschen sie notieren? (`ref.json`, `geruest/`) | `node lage.js` |
| `laut.js` | Wie laut ist die echte Stimme gegen die Band, übersteuert etwas? (braucht die vier Spuren als `ton/<name>/drums.wav` usw.) | `node laut.js <name>` |
| `hoer.js` | Rendert jeden Stil und lässt Takt- und Akkordnetz zuhören: Hört man Schlag, Eins und Grundton heraus? | `ORDNER=… node hoer.js techno,walzer <namen> 28`, eine Variation mit `pop::3` |
| `rein.js` | Reiben die gespielten Töne gegen Akkorde, die Menschen notiert haben? (`ref.json`, nicht im Repo) | `ORDNER=… node rein.js pop,techno` |
| `stufen.js` | Wählt der Abspieler je nach Anschlag die richtige Aufnahme? | `node stufen.js` |
| `vergleich.js` | Zwei Fassungen der Karte: Lautheit je Instrument, oder fertige Mischungen als WAV zum Anhören | `node vergleich.js <alte Fassung> [Ausgabeordner stil,stil]` |
| `griffe.js` | Griffe (Gitarre, Ukulele, Klavier), Tonbuchstaben, Lagen und Variationen in der Seite, auch auf Handygröße | `node griffe.js [Bilderordner]` |
| `songkarte.js` | Songkarte packen, in einem leeren Browser einlegen: Spuren aufs Sample gleich, nichts wird nachgeladen, beschädigte Karten fliegen raus | `SEK=60 node songkarte.js [Bilderordner]` |
| `variationen.js` | Sind die fünf Variationen je Stil wirklich verschieden, ist „Normal“ die alte Fassung, sitzt der Wechsel auf der Eins? Dazu die Lautstärke-Regler mit Maus, Finger, Tastatur und Controller, Übersteuerung, kaputte Werte | `ALT=<Ordner alter Fassung> node variationen.js [Bilderordner]` |
| `ausgleich.js` | Ist jede Variation so laut wie die normale Fassung? Nennt den nötigen `pegel` | `node ausgleich.js [stil,stil]` |
| `naht.js` | Hört man die Nähte zwischen den Stücken der Originalspuren? | `node naht.js` |
| `blatt.js` | Griffbilder und alle Lagen (nur Akkordtöne, greifbar), Tonbuchstaben, Akkordblatt, MIDI und ChordPro ohne Browser (`geruest/` mit Song-JSONs) | `node blatt.js` |

Voraussetzung: `playwright-core` und Chrome, für `hoer.js` dazu `onnxruntime-web`. Andere Orte über `PLAYWRIGHT=` und `ORT=`. Statt `onnxruntime-web` geht auch das Netz aus der Karte: `ort.webgpu.min.js` als `ort.min.js`, die `.mjs` und die entpackte `.wasm` in einen Ordner legen und `ORT=<Ordner>/` setzen.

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

## Neu in 0.23: die echte Stimme in anderer Taktart

13 Songs, je etwa 60 s (7 von 4/4 nach 3/4, 6 von 3/4 nach 4/4). „Stur“ dehnt jeden Schlag als Ganzes, „gleich“ rechnet die Stimme nur neu, ohne sie umzusetzen.

| Messung | gleich | stur | Silben |
|---|---|---|---|
| Silbenanfänge in natürlicher Geschwindigkeit (0,75 bis 1,4) | 100 % | 25 bis 51 % | 88 bis 99 % |
| Gesungenes in natürlicher Geschwindigkeit | 100 % | 27 bis 55 % | 62 bis 87 % |
| Abstand der Silben zum nächsten Achtel (Original 0,16, Zufall 0,25) | 0,25 | 0,17 | 0,17 |
| Wörter höchstens 150 ms neben ihrem Platz (9 Songs, Textgehör) | 75 % | 79 % | 76 % |
| Ton gegen Anzeige nach Taktwechsel | | | 100 % unter 30 ms |

Freies Mitschreiben mit Whisper tiny taugt hier nicht als Maß: Es versteht viele Songs schon im Original nicht. Ob das Silben-Dehnen schöner klingt als das sture, zeigen die Zahlen nur bei der Geschwindigkeit, bei den Wörtern sind beide gleichauf.

## Neu in 0.29: fünf Variationen je Stil

Zwei Songs, je 22 s in 4/4, von den Netzen gehört. Stand vor dem Nachbessern von 19 schwachen Variationen, deren neue Werte stehen darunter:

| Messung | Normal | die vier neuen |
|---|---|---|
| Schlag (halb/doppelt gezählt) | 88 (93) % | 88 (93) % |
| Eins | 81 % | 75 % |
| Grundton | 93 % | 90 % |

Nachgebessert, Grundton vorher und nachher: Techno „Minimal“ 36/85, „Acid“ 50/92, Trance „Hypnotisch“ 49/90, Trap „Treibend“ 45/88, UK Garage „Gerade“ 49/90, „Sparsam“ 20/69, „Basslastig“ 47/71, Weihnachten „Swingend“ 64/97. Am schwächsten bleibt 8-Bit mit 63 bis 72 % (Normal 73 %).

Die Band ist in jeder Variation höchstens 1,5 dB lauter oder leiser als „Normal“. Die echte Stimme liegt in den gemessenen Variationen meist 0 bis 2 dB tiefer über der Band als bei „Normal“. 3/4 haben die Netze nicht gehört, dort sind nur die Noten geprüft.

## Neu in 0.26: elf Stile

Übungsnummer, „When the Saints“ und ein echter Song, je 24 s in 4/4 (3/4 nur die ersten beiden, 20 s). Schlag/Grundton in %, von den Netzen gehört:

| Stil | 4/4 | 3/4 | Stil | 4/4 | 3/4 |
|---|---|---|---|---|---|
| Gospel | 100/100 | 93/97 (vor dem letzten Umbau) | Big Band | 66 (halb/doppelt 100)/99 | 99/96 |
| Motown | 99/92 | 99/98 | Flamenco | 100/100 | 99/99 |
| Surf-Rock | 100/98 | 99/99 | Cumbia | 100/94 | 100/96 |
| Bluegrass | 72 (halb/doppelt 88)/99 | 99/98 | Schlager | 100/100 | 93/100 |
| UK Garage | 100/96 | 100/98 | Neo-Soul | 100/96 | 83 (halb/doppelt 100)/90 |
| Amapiano | 100/91 | 100/97 | | | |

Bluegrass hat kein Schlagzeug, die Mandoline hackt zwischen die Schläge. Darum hört das Netz dort öfter daneben.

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
