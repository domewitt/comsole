# Probenraum: Aufbau

Stand 0.29, 23.12.2026.

## Die Idee

Song rein, Akkordblatt raus. Auf dem Blatt läuft der Song mit. Für Gesang, Begleitung, Bass und Schlagzeug wählst du einzeln, ob das **Original** spielt, die **Band** oder **niemand**, weil du es selbst spielst. Mit einem Tipp wird aus dem Song Techno, Swing oder ein Walzer.

## Drei Schichten

```
AUFNAHME            GERÜST                        FASSUNG
4 Originalspuren    was der Song ist              was du daraus machst
+ Zeitkarte         Tonart, Takt, Teile,          Stil, Tonart, Tempo, Taktart,
(Schlag → Sekunde)  Akkorde, Text, Melodie,       Instrumente, wer spielt
                    Bass, Schlagzeug              welche Spur
```

- Die **Aufnahme** wird nie verändert.
- Das **Gerüst** ist das MIDI des Songs, auf Sechzehntel je Takt. Man kann es richtigstellen.
- Die **Fassung** ist ein Rezept. Jeder Stil merkt sich je Song seine eigenen Einstellungen, auch Variation und Lautstärken, Umschalten zerstört nichts.

| Datei | Aufgabe |
|---|---|
| `geruest.js` | Gehörtes zu Takten, Akkorden, Noten und Teilen ordnen; Raster von Hand richten |
| `arrangeur.js` | Gerüst + Stil → Töne; Taktart umbauen; gemeinsame Uhr für Band und Original |
| `variationen.js` | Vier weitere Fassungen je Stil, als Unterschied zu `STILE` geschrieben. Reine Daten |
| `regler.js` | Lautstärke-Regler: Wert prüfen, Faktor rechnen, Bedienelement. Kennt die Seite nicht |
| `rechenklang.js` | Instrumente, die aus der Physik gerechnet werden statt aufgenommen (Saiten, Stäbe, Pfeifen, Blech) |
| `klang.js`, `klang2.js` | Aufgenommene Einzeltöne. `klang2.js` hat je Taste leise, mittlere und laute Aufnahmen und wechselnde Varianten, gebaut mit `werkzeug/probenraum-klang.js` |
| `klaenge.js` | Töne → Klang, Mischung, Schlussstufe |
| `dehnen.js` | Originalspuren Schlag für Schlag auf neues Tempo und neue Tonart ziehen (Worker) |
| `blatt.js` | Akkordblatt, Griffe (Gitarre, Ukulele, Klavier) mit mehreren Lagen, Akkordtöne als Buchstaben, Variationen, ChordPro, MIDI |
| `liedtext.js` | Text suchen und auf den Gesang legen |
| `trenner.js`, `hintergrund.js`, `netz.js` | Modelle laden, Netze im Hintergrund rechnen, Speicher |
| `spuren.js`, `takt.js`, `akkord.js`, `liedohr.js` | Gehör: Noten, Takt, Akkorde, Text |
| `songkarte.js`, `mp3.js` | Songkarte schreiben, lesen und das Cover zeichnen; Spuren als MP3 packen |
| `probenraum.js` | Die Seite: Mitschnitt, Ablauf, Spieler, Pult |

## Vom Ton zum Blatt

1. **Ton holen:** YouTube-Link (Ton des Tabs), Audiodatei oder Mikrofon.
2. **Takt und Akkorde:** Das Blatt steht, das Original spielt schon als Ganzes.
3. **Zerlegen** in vier Spuren. Danach ist jede Spur einzeln schaltbar.
4. **Genauer hören:** Akkorde noch einmal nur aus Bass und Begleitung, dann Bass, Melodie und Schlagzeug als Noten.
5. **Text:** mitgehört, gesucht oder eingefügt, auf den Gesang gelegt.

## Wie ein Stil umbaut

Er behält, woran man den Song erkennt: Melodie, Akkordfolge, Ablauf und Steigerung. Er ersetzt Beat, Bassrhythmus, Anschlag und Instrumente. Unsichere Töne (das Netz ist sich nicht sicher, ob Dur oder Moll, ob mit Septime) lässt er weg. Das klingt offen statt falsch.

**4/4 zu 3/4 und zurück:** Jeder halbe 4/4-Takt wird ein Walzertakt, einer der beiden Schläge doppelt so lang. Drei Schläge werden umgekehrt zwei oder vier. Welcher Schlag länger wird, wählt `umbau()` je Song danach, wo der Gesang am wenigsten gestaucht wird. Halbe Takte voller schneller Silben laufen gleichmäßig durch. Akkorde, Bass und Melodie wandern nach derselben Karte mit.

**Die echte Stimme geht mit:** `silbenkarte()` in `dehnen.js` sucht die Silbenanfänge und setzt jeden an seinen neuen Platz. Dazwischen geben zuerst Pausen und gehaltene Vokale nach, Silbenanfänge und Zischlaute kaum. Das Tempo ist 7 % ruhiger als rechnerisch gleich lang, weil Dehnen natürlicher klingt als Stauchen. Begleitung, Bass und Schlagzeug aus der Aufnahme gehen nicht mit, dort spielt die Band.

**Original über neuer Band:** Die echte Stimme wird Schlag für Schlag auf das feste Tempo gezogen und auf eine feste Lautstärke gepegelt. Schwankt eine Aufnahme zu stark, folgt die Band der Aufnahme.

**Einen Stil dazubauen:** ein Eintrag in `STILE` (`arrangeur.js`) mit Fach, Tempobereich, Mustern für 4/4 und 3/4 und Instrumenten. `glanz` gibt eine zweite Stimme dazu, zum Beispiel Banjo-Rollen oder Bläser-Einwürfe. Danach mit `hoer.js` prüfen, ob man Schlag und Akkorde heraushört, und mit `laut.js`, ob die Stimme vorn bleibt.

## Fünf Variationen je Stil

Jeder Stil außer dem Original hat fünf Variationen. „Normal“ ist der Stil, wie er in `STILE` steht. Die vier anderen ändern Beat, Bass, Anschlag und Instrumente so, wie es im Genre vorkommt: Pop gibt es zum Beispiel akustisch, tanzbar, weit und funkig.

- **Gespeichert** wird die Nummer in `song.fass[stil].variante`. Fehlt sie oder ist sie ungültig, gilt „Normal“. Alte Songs klingen darum wie vorher.
- **Tempo und Taktart bleiben immer gleich.** Die gedehnte Stimme gilt weiter, der Wechsel sitzt ohne Warten auf der nächsten Eins.
- **Gleich laut:** `pegel` gleicht aus, dass manche Muster von Haus aus lauter sind. `ausgleich.js` im Prüfstand misst das und nennt den nötigen Wert.
- **Bedienung:** Die Variationen klappen in der Stilreihe hinter dem gewählten Stil auf. Sie brauchen keinen eigenen Platz, die Bühne bleibt stehen.
- **Eine Variation ändern:** Die Kurzschrift steht oben in `variationen.js`. Danach `variationen.js`, `ausgleich.js` und `hoer.js` (`pop::3`) im Prüfstand laufen lassen.

## Lautstärke je Spur

Gesang, Begleitung, Bass und Schlagzeug haben je einen Regler von 0 bis 200 %, zusätzlich zu Original, Band und Aus. Er gilt für Original und Band und wirkt sofort, nichts wird neu gerechnet.

- **Gespeichert** wird nur, was von 100 % abweicht, in `song.fass[stil].laut`.
- **Zurück:** Tipp auf die Prozentzahl, Doppelklick auf den Regler, Enter oder A am Controller.
- **Kurve:** 50 % sind 10 dB leiser und klingen etwa halb so laut, 200 % sind 6 dB lauter. Die Schlussstufe fängt auch viermal 200 % ab.
- **Am Handy** schaltet „Lautstärke“ das Pult an derselben Stelle von der Quellenwahl auf die Regler um. Senkrechtes Wischen verstellt nichts.
- Spielt noch die ungetrennte Aufnahme, sind die Regler gesperrt.

## Die Bühne: eine Stelle zum Hinschauen

Beim Mitspielen schaut man nur an einen Ort. Dort steht groß der Akkord von jetzt, links sein Griff, rechts der nächste mit Countdown. Darunter läuft die **Bahn**: Jeder Block ist ein Akkord, seine Breite ist seine Dauer, die Striche sind Schläge. Trifft eine Kante die rote Nadel, wird gewechselt. Die laufende Textzeile steht immer direkt darunter, Gesungenes graut aus. Außer der Bahn verschiebt sich nichts.

**Griffe:** Ein Tipp auf das Griffbild öffnet die Auswahl: Gitarre, Ukulele, Klavier, Töne (große Buchstaben, z. B. C E G) oder aus. Darunter stehen alle greifbaren Lagen oder Umkehrungen, `griffe()` in `blatt.js` rechnet sie aus. Die gewählte Lage gilt für diesen Akkord überall. Unter jeder Saite steht ihr Ton, der Grundton ist weiß.

**Akkord-Variationen:** Beim Antippen eines Akkords stehen Farben desselben Akkords zur Wahl (C, Cadd9, Cmaj7, C6 …), aber nur solche aus der Tonart des Songs. Steht der Song, erklingt die Wahl sofort. Läuft er, spielt die Band sie ab der nächsten Eins.

## Zeit

- **Wechsel auf der Eins:** Wer Tempo, Stil, Tonart oder Schleife ändert, hört die alte Fassung weiter, bis die neue fertig gerechnet ist. Sie übernimmt genau auf der nächsten Eins. Jeder Lauf (`Spieler.L`, `Spieler.alt`) hat eigene Uhr und eigenes Mischpult und rechnet nie mit den Werten der nächsten Fassung.
- **Akkorde auf dem Schlag:** Das Akkordnetz hört Wechsel oft ein Achtel daneben. `Geruest.aufSchlag` legt sie so, wie Menschen sie notieren.
- **Wörter:** Auch mitgehörter Text hat Wortzeiten, damit der Akkord über dem richtigen Wort steht.
- **Hörzeit:** Die Anzeige folgt dem, was aus dem Lautsprecher kommt, geglättet.

## Songkarte: ein Song als Bild

Unter „Mehr“ wird aus einem zerlegten Song eine Karte: vorne das Cover (PNG, 1000 × 1400), dahinter ein ZIP mit `song.json` und vier MP3-Spuren (je 128 kbit/s, zusammen rund 4 MB je Minute). Wer sie einlegt, hat Spuren, Akkorde, Takt und Text sofort und braucht weder Internet noch Trenner. So kommt ein Song vom Computer aufs Handy.

- **Nur Daten, kein Programm.** Darum braucht sie kein Siegel. `pruefeSong` übernimmt nur bekannte Felder, bei Variation und Lautstärke nur gültige Werte. Prüfsummen erkennen Schäden. Fremder Text landet immer als Text auf der Seite, nie als HTML.
- **Prüfton:** Browser schneiden am Anfang einer MP3 verschieden viel ab. Vor jeder Spur liegt ein kurzer Ton, an dem sie aufs Sample genau ausgerichtet wird. Er fällt beim Einlegen weg.
- **Nicht unter 128 kbit/s:** Darunter rechnet LAME auf 32 kHz um, der Prüfton geht verloren.
- **Reisen:** „Verschicken“ gibt sie als `.song` ins Teilen-Menü, damit kein Messenger das Bild neu rechnet. Wo der Browser das nicht zulässt, wird `.song.png` heruntergeladen und als Datei angehängt.
- **Ablage:** Eingelegte Songs bleiben gepackt (`<id>:karte`). Beim ersten Öffnen werden sie in Stücken von 40 Sekunden entpackt und als Tonspuren abgelegt, am Handy für die letzten zwei Songs.
- **Cover:** Vier Ringe, innen Schlagzeug, außen Gesang, einmal herum ist der ganze Song. Die Farbe kommt von der Tonart. Ein eigenes Bild geht auch.

## Speicher: lange Songs am Handy

Ein Song von 7 Minuten sind entpackt über 600 MB. Mit Umrechnen brauchte 0.27 anfangs 3,6 GB, daran stürzte das iPhone ab.

- **`tonspur.js`:** Eine Spur liegt mit 16 Bit als Blob auf dem Gerät. `Spieler.nachschub` holt immer nur die nächsten Sekunden, zwei Stücke überlappen 10 ms.
- **`dehnen.js`** liest und schreibt solche Blobs, sein Rechenfenster wandert mit. Am Handy (`KLEIN`) wird eine Spur nach der anderen umgerechnet.
- Nie alle Spuren gleichzeitig mit `alles()` holen, wenn es am Handy laufen soll.

## Grenzen

- Akkorde stimmen meist, aber nicht immer. Darum: antippen, Vorschlag wählen, „auch die anderen ändern“.
- Hat das Gehör die Eins verfehlt oder doppelt gezählt, hilft Mehr → „Takt richten“.
- Die Melodie ist die schwächste Spur. Über dem Original singt die echte Stimme, sonst hilft „Melodie einsingen“.
- Der mitgehörte Text hat Hörfehler, der gesuchte nicht.
- Teile heißen A, B, C. Welcher Teil der Refrain ist, ließ sich nicht verlässlich hören.

## Offen

- **YouTube:** Die [Entwicklerregeln](https://developers.google.com/youtube/terms/developer-policies-guide) untersagen Apps, den Ton von Videos zu trennen oder zu speichern. Die Audiodatei ist deshalb ein gleichwertiger Weg. Ob der Link in der öffentlichen Karte bleibt, entscheidet Dominik.
- **Bessere Melodie:** [GAME](https://github.com/openvpi/GAME) (MIT, 46 MB) ist für Gesang gemacht. Noch nicht ausprobiert.
