# Minispiele

Vier kleine Spiele, fertig gepresst in `karten/`. Drei im grünen LCD-Look, Wort-Trow mit eigener Oberfläche:

| Karte | Spiel | Steuerung |
|---|---|---|
| `schlange.spiel.png` | Schlange fressen lassen und wachsen, nicht gegen Wand oder sich selbst | Steuerkreuz lenkt, Handy: wischen |
| `blockfall.spiel.png` | Fallende Steine zu vollen Reihen stapeln | links/rechts schieben, runter schneller, hoch fallen lassen, A/B drehen. Handy: ziehen, nach oben wischen, tippen |
| `summflug.spiel.png` | Biene durch die Lücken in den Hecken fliegen | A, hoch oder tippen gibt Schwung |
| `wort-trow.spiel.png` | Zu zweit: Einer spricht ein Wort ein, der andere hört es rückwärts, spricht es nach und rät aus seinem umgedrehten Versuch das Wort. Braucht Mikrofon und Ton | Knöpfe antippen, oder mit dem Steuerkreuz wählen und A drücken |

Auf dem Computer gehen auch Pfeiltasten (oder WASD), Leertaste = A, X = B. Jedes Spiel merkt sich seinen Rekord.

## Bunte Minispiele (noch nicht gepresst)

Ohne LCD-Look, jedes mit eigener Optik und eigener Touch-Steuerung (`"touch": true`), dazu Tastatur und Controller. Gepresst werden sie nur von der offiziellen Presse.

| Spiel | Worum es geht | Steuerung |
|---|---|---|
| `ruinenlauf` | Auf einem schwebenden Steinpfad durch Himmelsruinen rennen, Kristalle sammeln; Steine sind nur am Tag fest, Geister nur nachts | links/rechts Spur, hoch springen, runter rutschen, A wechselt Tag/Nacht. Handy: wischen, kurz tippen wechselt |
| `farbtunnel` | Durch die Röhre fliegen, nur durch Felder der eigenen Farbe oder Lücken; Farbtore färben das Schiff um | links/rechts (Stick, Steuerkreuz, Pfeile). Handy: nach links/rechts ziehen |
| `stapelturm` | Schwingende Blöcke zu einem möglichst hohen Turm stapeln, Überstand wird abgeschnitten | A, Leertaste oder tippen lässt den Block fallen |
| `huepfwolke` | Tropfi von Wolke zu Wolke immer höher hüpfen lassen, bis in den Weltraum | links/rechts (Pfeile, A/D, Stick). Handy: kippen oder linke/rechte Hälfte halten (Wahl auf dem Titel) |
| `sortierbecher` | Farbige Flüssigkeiten umgießen, bis jeder Becher nur eine Farbe hat; jedes Level ist lösbar | Becher antippen, dann Ziel. Controller: Steuerkreuz, A wählen/gießen, B abwählen, X rückgängig, Y neu |
| `tipp-duell` | Zu zweit an einem Gerät (oder gegen den Computer): 10 Sommer-Disziplinen im Bastelpapier-Look, Gold pro Sieg | Jeder tippt in seiner Bildschirmhälfte (oben gedreht). Tastatur: Spieler 1 Leertaste/A/D, Spieler 2 Enter/←/→. Controller: A tippt |
| `luftkissen` | Neon-Tischhockey zu zweit an einem Gerät oder gegen den Computer (3 Stufen), bis 7 | Finger auf die eigene Hälfte, der Schläger folgt. Tastatur: WASD und Pfeile. Controller 1 und 2: Stick |
| `gaertchen` | Kleiner Garten, der in echter Zeit weiterwächst, auch wenn die Karte zu ist: säen, gießen, ernten, ausbauen | Beet antippen öffnet die Auswahl, Gießkanne über die Beete wischen. Controller: Steuerkreuz, A Aktion, X gießen, Y Laden. Tastatur: Leertaste, G gießen, L Laden |
| `handshake` | Word Mixer: YouTube-Songs an einem Wort im Songtext aneinanderreihen (Werkstatt 2) | eigene Oberfläche. **Braucht Internet** (YouTube, Songtexte von LRCLIB, BPM von Deezer) und weicht damit von der Kartenregel ab, darum `"internet": true` |

Zum Ausprobieren ohne CoMsole einfach die `index.html` öffnen. Viele haben Test-Adressen, z. B. `?test` (gleich ins Spiel) und `?bild` (das Kartenbild). Handshake spielt YouTube nur auf einer echten Web-Adresse ab, nicht über `file://`. Offizielle Musikvideos sperren das Einbetten oft (Fehler 150); dann eine Lyric-, Audio- oder „Topic“-Version nehmen.

## Aufbau

- `<spiel>/index.html` und `<spiel>/spiel.json`: das Spiel selbst
- `gemeinsam/lcd.js`: gemeinsame Grundlage (Pixel-Display, Controller/Tastatur/Touch, Töne, Rekord)
- `presse.sh`: legt `lcd.js` und `karten/REGELN.md` dazu, macht mit Chrome das Spielbild (`index.html?bild`) und presst die Karten. Jede Karte landet zusätzlich im Downloads-Ordner

Neu pressen nach einer Änderung (Version in `spiel.json` hochzählen):

```bash
sh spiele/presse.sh
```

Das geht nur mit dem Schlüssel der Stammpresse in `~/.comsole/presse.key` (siehe [Offizielle Pressen](../README.md#offizielle-pressen)).

Danach die Version in der [Kartenliste](../KARTEN.md) nachtragen.
