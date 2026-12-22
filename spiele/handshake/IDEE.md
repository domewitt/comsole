# Handshake: Aufbau

Stand 2.0, 22.12.2026.

## Die Idee

**Hier baut man Mashups aus zwei Songs.** Zwei Dateien rein, die Karte zerlegt beide in vier Spuren und spielt sofort einen Vorschlag: die Stimme des einen über der Musik des anderen, Eins auf Eins, Tempo und Tonart passend. Danach verändert man ihn mit wenigen großen Griffen.

Song A ist gelb, Song B ist blau, die Band ist weiß. Überall.

## Die Griffe

| Griff | Was er tut |
|---|---|
| Tauschen | Stimme und Musik wechseln die Seiten |
| Stil | Eine Band übernimmt die Musik, einer von 38 Stilen aus dem Probenraum. Die Stimmen bleiben echt |
| Überrasch mich | würfelt Stil, Stimme und Besetzung, verwirft, was schlecht passt |
| Gemeinsames Wort | A singt bis zu einem Wort, das in beiden Songs vorkommt, ab da singt B. Die Musik läuft durch |
| Vier Spuren | jede einzeln: A, B, Band oder aus. Gesang auch „Beide“ im Wechsel |
| Teil antippen | springt dorthin. Darunter: welche Stelle aus A und B dort liegt, wer singt, verdoppeln, verschieben, entfernen |

Wechsel klingen genau ab der nächsten Eins. Auf dem Bildschirm bewegt sich nur der Zeiger.

## Wie ein Mashup gespeichert ist

Eine Reihe von Teilen `{ a, b, n, s }`: Takt in A, Takt in B, Länge, wer singt. Jeder Teil kennt also immer beide Songs. Darum lässt sich jede Spur jederzeit umschalten, ohne dass etwas aus dem Takt läuft.

| Datei | Aufgabe |
|---|---|
| `hoeren.js` | Datei → Song: Takt, Akkorde, zerlegen, Noten. Immer nur einer zugleich, sonst wird der Speicher knapp |
| `mashup.js` | zwei Songs → Plan: Vorschlag, Tonart, Tempo, Wort, Urteil. Reine Rechnung, läuft auch in Node |
| `ton.js` | Plan → Klang: Stücke holen, ziehen, mischen, exportieren |
| `handshake.js`, `index.html` | die Seite |
| `demo.js` | das Beispiel: „Ode an die Freude“ (gemeinfrei) und eine eigene Nummer, beim Öffnen eingespielt |
| alle übrigen | aus dem Probenraum kopiert. Geändert sind nur `trenner.js` (eigene Ablage, gemeinsamer Modellspeicher) und `hintergrund.js` (16 Bit) |

## Wie der Vorschlag entsteht

- Die gesungenen Teile der Stimme geben den Ablauf vor, in Stücken von acht Takten. Zu jedem sucht die Karte im anderen Song die Stelle, deren Akkorde, Lautstärke und Fortgang am besten passen.
- Alle zwölf Abstände der Tonarten werden durchgerechnet. Bis drei Halbtöne trägt die Stimme allein, darüber kommt die Musik entgegen. Das Schlagzeug wird nie gestimmt.
- Liegt die gehörte Melodie kaum in der eigenen Tonart (Rap, verhört), zählen nur die Akkorde.
- Beide Richtungen werden probiert, die bessere klingt zuerst.
- Passt es schlecht, steht das da, mit Grund. Der Ausweg ist „Band statt Aufnahme“: Die Band spielt die Akkorde der Stimme, das passt immer.

## Was seit 1.1 weggefallen ist

YouTube-Decks, Ketten aus mehr als zwei Songs, Jogwheels, Kurven, acht Effekte, Chops, Beats, TAP, BPM von Deezer, Wort von Hand im Text antippen, Teilen als Link. Der Ton aus YouTube-Videos lässt sich nicht zerlegen, und die Entwicklerregeln verbieten es.

Alte Mixe (Speicher, JSON-Datei, `#mix=`-Link) werden erkannt: Titel und Wort bleiben, die Songs legt man als Datei dazu.

## Grenzen

- Songs von 20 Sekunden bis 8 Minuten. Das erste Zerlegen braucht einmal Internet (90 MB Trenner), das Wort einmal 34 MB Textgehör. Wer den Probenraum hat, hat beides schon.
- Zerlegte Songs liegen in der Browser-Datenbank `comsole-handshake`, nicht im gesicherten Spielstand.
- In anderer Taktart kann nur die Stimme mitgehen, die Musik übernimmt dann die Band.
