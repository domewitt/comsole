# Minispiele

Sieben kleine Spiele, fertig gepresst in `karten/`, dazu zwei Entwürfe. Die meisten im grünen LCD-Look, Wort-Trow und Wortbrücke mit eigener Oberfläche:

| Karte | Spiel | Steuerung |
|---|---|---|
| `schlange.spiel.png` | Schlange fressen lassen und wachsen, nicht gegen Wand oder sich selbst | Steuerkreuz lenkt, Handy: wischen |
| `blockfall.spiel.png` | Fallende Steine zu vollen Reihen stapeln | links/rechts schieben, runter schneller, hoch fallen lassen, A/B drehen. Handy: ziehen, nach oben wischen, tippen |
| `summflug.spiel.png` | Biene durch die Lücken in den Hecken fliegen | A, hoch oder tippen gibt Schwung |
| `wort-trow.spiel.png` | Zu zweit: Einer spricht ein Wort ein, der andere hört es rückwärts, spricht es nach und rät aus seinem umgedrehten Versuch das Wort. Braucht Mikrofon und Ton | Knöpfe antippen, oder mit dem Steuerkreuz wählen und A drücken |
| `tiefenangel.spiel.png` | Tiefenangel: Haken an Fischen und Quallen vorbei in die Tiefe lenken, beim Aufholen möglichst viele Fische einsammeln. Drei Würfe, ganz unten liegt eine Perle | links/rechts lenkt. Handy: linke oder rechte Bildhälfte halten |
| `wortbruecke.spiel.png` | Wortbrücke: Zu zweit oder mehr, alle zusammen. Einer sieht die gesuchten Wörter und sagt laut ein einziges Wort, das sie verbindet, die anderen tippen an, was gemeint ist. Acht Runden | Wörter und Tasten antippen, oder mit dem Steuerkreuz wählen und A drücken |
| `flitzer.spiel.png` | Flitzer: Rennen für eine Runde: bis zu 8 Spieler, jeder auf seinem Gerät, alle auf derselben Strecke. Geht auch allein gegen die Uhr | Das Auto gibt selbst Gas. Links/rechts lenken, runter oder B bremst. Platz 1 startet mit A |
| Entwurf (`kraxelschlange/`) | Kraxelschlange: Kletter-Rätsel mit einer steifen Papierschlange. Kopf heben, solange Körper aufliegt, zur Seite, solange der Schwerpunkt passt, unter Bretter hangeln, solange oben noch was aufliegt. Neun Level bis zum Portal | Steuerkreuz, wischen oder neben den Kopf tippen. B zurück, Y neu |
| Entwurf (`malzeit/`) | Malzeit: Papier-Straße in 3D-Sicht hinter der Kanone. Sie schießt von selbst, Tore wie ×3, +5 oder ÷2 auf drei Spuren verändern die Menge, oben muss die Burg fallen. Rote kommen entgegen und dürfen den Zaun unten nicht einreißen. Kisten geben Boni, Pulverfässer explodieren, die Burg macht Ausfälle. Acht Level | Links/rechts (wischen, tippen, Steuerkreuz) wählt nur die Spur. A, B oder Leertaste ruft den Riesen |

Auf dem Computer gehen auch Pfeiltasten (oder WASD), Leertaste = A, X = B. Jedes Spiel merkt sich seinen Rekord.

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
