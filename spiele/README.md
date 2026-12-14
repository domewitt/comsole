# Minispiele

Alle Spiele liegen fertig gepresst in `karten/`, Kraxelschlange und Malzeit als Entwürfe (Version 0.1). Zuerst die Spiele im grünen LCD-Look und die Wortspiele:

| Karte | Spiel | Steuerung |
|---|---|---|
| `schlange.spiel.png` | Schlange fressen lassen und wachsen, nicht gegen Wand oder sich selbst | Steuerkreuz lenkt, Handy: wischen |
| `blockfall.spiel.png` | Fallende Steine zu vollen Reihen stapeln | links/rechts schieben, runter schneller, hoch fallen lassen, A/B drehen. Handy: ziehen, nach oben wischen, tippen |
| `summflug.spiel.png` | Biene durch die Lücken in den Hecken fliegen | A, hoch oder tippen gibt Schwung |
| `wort-trow.spiel.png` | Zu zweit: Einer spricht ein Wort ein, der andere hört es rückwärts, spricht es nach und rät aus seinem umgedrehten Versuch das Wort. Braucht Mikrofon und Ton | Knöpfe antippen, oder mit dem Steuerkreuz wählen und A drücken |
| `tiefenangel.spiel.png` | Tiefenangel: Haken an Fischen und Quallen vorbei in die Tiefe lenken, beim Aufholen möglichst viele Fische einsammeln. Drei Würfe, ganz unten liegt eine Perle | links/rechts lenkt. Handy: linke oder rechte Bildhälfte halten |
| `wortbruecke.spiel.png` | Wortbrücke: Zu zweit oder mehr, alle zusammen. Einer sieht die gesuchten Wörter und sagt laut ein einziges Wort, das sie verbindet, die anderen tippen an, was gemeint ist. Acht Runden | Wörter und Tasten antippen, oder mit dem Steuerkreuz wählen und A drücken |
| `flitzer.spiel.png` | Flitzer: Rennen für eine Runde: bis zu 8 Spieler, jeder auf seinem Gerät, alle auf derselben Strecke. Geht auch allein gegen die Uhr | Das Auto gibt selbst Gas. Links/rechts lenken, runter oder B bremst. Platz 1 startet mit A |
| `kraxelschlange.spiel.png` (Entwurf) | Kraxelschlange: Kletter-Rätsel mit einer steifen Papierschlange. Kopf heben, solange Körper aufliegt, zur Seite, solange der Schwerpunkt passt, unter Bretter hangeln, solange oben noch was aufliegt. Neun Level bis zum Portal | Steuerkreuz, wischen oder neben den Kopf tippen. B zurück, Y neu |
| `malzeit.spiel.png` (Entwurf) | Malzeit: Papier-Straße in 3D-Sicht hinter der Kanone. Sie schießt von selbst, Tore wie ×3, +5 oder ÷2 auf drei Spuren verändern die Menge, oben muss die Burg fallen. Rote kommen entgegen und dürfen den Zaun unten nicht einreißen. Kisten geben Boni, Pulverfässer explodieren, die Burg macht Ausfälle. Acht Level | Links/rechts (wischen, tippen, Steuerkreuz) wählt nur die Spur. A, B oder Leertaste ruft den Riesen |

Auf dem Computer gehen auch Pfeiltasten (oder WASD), Leertaste = A, X = B. Jedes Spiel merkt sich seinen Rekord.

## Bunte Minispiele

Ohne LCD-Look, jedes mit eigener Optik und eigener Touch-Steuerung (`"touch": true`), dazu Tastatur und Controller. Alle liegen gepresst in `karten/`.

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
| `fotopuzzle` | Aus einem eigenen Foto oder einem von drei mitgelieferten Bildern ein Puzzle stanzen: 25, 50, 250, 500 oder 1000 Teile, Schnitt klassisch, eckig oder wellig. Der Stand bleibt erhalten, das eigene Foto liegt dafür in IndexedDB (zu groß für `localStorage`) und ist nicht Teil von „Spielstand sichern“ | Teile aus der Schachtel nach oben ziehen oder antippen, zwei Finger zoomen, Doppeltipp zoomt, Auge zeigt die Vorlage. Controller: Stick bewegt den Zeiger, A greift, L/R zoomen, X Vorlage, Y alles zeigen, B zur Schachtel |
| `handshake` | Word Mixer: YouTube-Songs an einem Wort im Songtext aneinanderreihen (Werkstatt 2) | eigene Oberfläche. **Braucht Internet** (YouTube, Songtexte von LRCLIB, BPM von Deezer), darum `"internet": true` |

Zum Ausprobieren ohne CoMsole einfach die `index.html` öffnen. Viele haben Test-Adressen, z. B. `?test` (gleich ins Spiel) und `?bild` (das Kartenbild). Handshake spielt YouTube nur auf einer echten Web-Adresse ab, nicht über `file://`. Offizielle Musikvideos sperren das Einbetten oft (Fehler 150); dann eine Lyric-, Audio- oder „Topic“-Version nehmen.

`karten/roboter-kampf-arena.spiel.png` ist die Karte der Roboter Kampf Arena (Werkstatt 1). Ihr Quelltext ist ein eigenes Projekt und liegt nicht in diesem Repo.

## Aufbau

- `<spiel>/index.html` und `<spiel>/spiel.json`: das Spiel selbst
- `gemeinsam/lcd.js`: gemeinsame Grundlage (Pixel-Display, Controller/Tastatur/Touch, Töne, Rekord)
- `presse.sh`: legt `lcd.js` und `karten/REGELN.md` dazu, macht mit Chrome das Spielbild (`index.html?bild`) und presst die Karten. Jede Karte landet zusätzlich im Downloads-Ordner

Neu pressen nach einer Änderung (Version in `spiel.json` hochzählen):

```bash
sh spiele/presse.sh
```

Das geht nur mit dem Schlüssel der Stammpresse in `~/.comsole/presse.key` (siehe [Offizielle Pressen](../README.md#offizielle-pressen)).

Die Presse schreibt am Ende den Katalog `docs/katalog.json` neu (`werkzeug/katalog.py`). Aus ihm erfährt die CoMsole von der neuen Version, siehe [Updates](../README.md#updates).

Danach die Version in der [Kartenliste](../KARTEN.md) nachtragen.
