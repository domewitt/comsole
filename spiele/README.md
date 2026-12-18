# Minispiele

Alle Spiele liegen fertig gepresst in `karten/`, Kraxelschlange, Malzeit, Wortschwall und Teekesselchen als Entwürfe (Version 0.1). Zuerst die Spiele im grünen LCD-Look und die Wortspiele:

| Karte | Spiel | Steuerung |
|---|---|---|
| `schlange.spiel.png` | Schlange fressen lassen und wachsen, nicht gegen Wand oder sich selbst | Steuerkreuz lenkt, Handy: wischen |
| `blockfall.spiel.png` | Fallende Steine zu vollen Reihen stapeln | links/rechts schieben, runter schneller, hoch fallen lassen, A/B drehen. Handy: ziehen, nach oben wischen, tippen |
| `summflug.spiel.png` | Biene durch die Lücken in den Hecken fliegen | A, hoch oder tippen gibt Schwung |
| `wort-trow.spiel.png` | Zu zweit: Einer spricht ein Wort ein, der andere hört es rückwärts, spricht es nach und rät aus seinem umgedrehten Versuch das Wort. In einer Runde (2 bis 8, jeder an seinem Gerät) geht das Wort reihum, und während es eingesprochen wird, rauscht es bei allen anderen (Kopfhörer oder Handy ans Ohr). Die Antwort spricht der Rater ein, sie geht an alle, so klappt es auch übers Internet. Braucht Mikrofon und Ton | Knöpfe antippen, oder mit dem Steuerkreuz wählen und A drücken |
| `tiefenangel.spiel.png` | Tiefenangel: Haken an Fischen und Quallen vorbei in die Tiefe lenken, beim Aufholen möglichst viele Fische einsammeln. Drei Würfe, ganz unten liegt eine Perle | links/rechts lenkt. Handy: linke oder rechte Bildhälfte halten |
| `wortbruecke.spiel.png` | Wortbrücke: Zu zweit oder mehr, alle zusammen. Einer sieht die gesuchten Wörter und sagt laut ein einziges Wort, das sie verbindet, die anderen tippen an, was gemeint ist. Acht Runden. In einer Runde geht der Tipp reihum, nur das Gerät des Tippgebers zeigt die gesuchten Wörter, die anderen raten auf ihrem eigenen | Wörter und Tasten antippen, oder mit dem Steuerkreuz wählen und A drücken |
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
| `wortschwall` (Entwurf 0.2) | Wortschwall: Buchstaben fallen paarweise in einen Setzkasten. Wer sie zu echten Wörtern legt (ab 3 Buchstaben, waagrecht →, senkrecht ↓, schräg ↘ ↗), räumt sie ab; was nachrutscht, kann Ketten bilden. Seltene Buchstaben bringen mehr Punkte, ab und zu kommt ein Joker ★. Das Wörterbuch (`woerter.js`, rund 6.500 Wörter) ist selbst geschrieben und lässt sich einfach erweitern | links/rechts schieben, runter schneller, hoch oder Y ganz runter, A/B drehen, X (Tastatur C) Ablage. Handy: ziehen schiebt, nach unten ziehen beschleunigt, nach oben wischen lässt fallen, tippen dreht, Ablage antippen |
| `teekesselchen` (Entwurf 0.1) | Teekesselchen: Partyspiel für 3 bis 8. Zwei Kessel kennen dasselbe Wort, jeder nur seine Bedeutung (Schloss: Burg und Türschloss), und geben abwechselnd laut Hinweise. Wer früh errät, bekommt viel (6 − Hinweise), wird es vor dem 6. Hinweis erraten, bekommen die Kessel je 2. Reihum ist jeder zweimal Kessel. In einer Runde sieht jeder auf seinem Gerät nur, was er darf, die Kessel bestätigen den Rateversuch. Allein geht das Gerät reihum. 101 Wörter in `woerter.js` | Knöpfe antippen, oder mit dem Steuerkreuz wählen und A drücken. START, ☰, Esc oder B öffnet das Spielmenü |
| `sortierbecher` | Farbige Flüssigkeiten umgießen, bis jeder Becher nur eine Farbe hat; jedes Level ist lösbar | Becher antippen, dann Ziel. Controller: Steuerkreuz, A wählen/gießen, B abwählen, X rückgängig, Y neu |
| `tipp-duell` | Zu zweit an einem Gerät (oder gegen den Computer): 10 Sommer-Disziplinen im Bastelpapier-Look, Gold pro Sieg. In einer Runde spielt jeder an seinem Gerät und sieht seine Hälfte bildschirmfüllend | Jeder tippt in seiner Bildschirmhälfte (oben gedreht). Tastatur: Spieler 1 Leertaste/A/D, Spieler 2 Enter/←/→. Controller: A tippt |
| `luftkissen` | Neon-Tischhockey zu zweit an einem Gerät oder gegen den Computer (3 Stufen), bis 7. In einer Runde spielt jeder an seinem Gerät, der Tisch ist für jeden so gedreht, dass seine Hälfte unten liegt | Finger auf die eigene Hälfte, der Schläger folgt. Tastatur: WASD und Pfeile. Controller 1 und 2: Stick |
| `gaertchen` | Kleiner Garten, der in echter Zeit weiterwächst, auch wenn die Karte zu ist: säen, gießen, ernten, ausbauen | Beet antippen öffnet die Auswahl, Gießkanne über die Beete wischen. Controller: Steuerkreuz, A Aktion, X gießen, Y Laden. Tastatur: Leertaste, G gießen, L Laden |
| `fotopuzzle` | Aus einem eigenen Foto oder einem von drei mitgelieferten Bildern ein Puzzle stanzen: 25, 50, 250, 500 oder 1000 Teile, Schnitt klassisch, eckig oder wellig. Der Stand bleibt erhalten, das eigene Foto liegt dafür in IndexedDB (zu groß für `localStorage`) und ist nicht Teil von „Spielstand sichern“ | Teile aus der Schachtel nach oben ziehen oder antippen, zwei Finger zoomen, Doppeltipp zoomt, Auge zeigt die Vorlage. Controller: Stick bewegt den Zeiger, A greift, L/R zoomen, X Vorlage, Y alles zeigen, B zur Schachtel |
| `schwunggolf` (Entwurf) | Golf auf dem erfundenen Platz Lindenhain: 18 Löcher, Par 72, bis 4 Spieler an einem Gerät. Das Handy ist der Schläger: Das Gyroskop misst die Schwunggeschwindigkeit (Kraft) und die Drehung im Treffmoment (Kurve). Wind, Bunker, Wasser, Bäume, Gefälle auf dem Grün, Scorekarte, Runde wird gespeichert. Seit 0.9 in Anime-Optik: Jeder Schlag bekommt einen Rang von D bis S, je nachdem, wie genau die Kraft passt und wie gerade die Schlagfläche steht. Dazu spielt eine Szene mit der Figur des Spielers (vier Figuren, eine je Spieler) und eigener Musik aus dem Code: düstere Striche bei Rang D, Tempolinien bei B, Augen in Nahaufnahme und Einschlagblitz bei A, beim Superschlag (Rang S) lädt sich die Figur bildschirmfüllend auf, mit Aura, Blitzen und goldenen Haaren. Flugspur, Aufprall und ein Gesicht zum Ergebnis (Birdie, Par, Wasser) richten sich ebenfalls danach. Szenen und Musik lassen sich im Titel einzeln abschalten, Tippen oder A überspringt den Anlauf | Handy: ziehen oder tippen zum Zielen, ‹ › Schläger. PROBE: üben ohne Ball, so oft man will; Rauschen folgt dem Tempo, heller Ping = nötige Kraft erreicht, Brummen = zu viel, danach Ansage („Etwas zu schwach“), Ton und Vibration. SCHLAG oder „Jetzt echt schlagen“: ein echter Schwung, kein Festhalten nötig; ✕ bricht ab. Spin-Knopf: Top- oder Backspin (R/F, LB/RB). Beim Putten 👁: Sicht aus Augenhöhe statt von oben (V, Select). Runde mit zweitem Gerät: eins ist Schläger, das andere Bildschirm (Platz groß, Schwung als Bild). Ohne Sensor oder am Fernseher: Kraftleiste (A, Leertaste oder Knopf halten und loslassen). Controller: Stick zielt, hoch/runter Schläger, X Überblick, Y Scorekarte, START/☰/Esc Menü |
| `handshake` | Word Mixer: YouTube-Songs an einem Wort im Songtext aneinanderreihen (Werkstatt 2) | eigene Oberfläche. **Braucht Internet** (YouTube, Songtexte von LRCLIB, BPM von Deezer), darum `"internet": true` |
| `probenraum` (Entwurf 0.4) | Probenraum: hört einem Song zu (YouTube-Link in der Karte, Ton des Tabs oder Mikrofon, gern mit 2× Geschwindigkeit) und baut ihn mit eigenen Instrumenten nach: Drums, Bass, Akkorde, Melodie, Klick. Die Melodie hört sie aus der Mitte des Stereobilds heraus (Gesang/Lead), verfolgt sie als Linie und lässt wiederholte Teile abstimmen. Oder man singt, summt oder spielt sie zur Band vor. Spuren einzeln abschalten, Tempo 40–160 %, Tonart ±7, Schleife über Takte, Akkorde korrigieren, halbes/doppeltes Tempo umrechnen. Es wird nichts aufgenommen, die Karte merkt sich nur Tempo, Akkorde und Töne | Knöpfe antippen. Controller: Steuerkreuz wählt, A drückt, B zurück oder Menü, START/☰/Esc Menü, X spielt/stoppt, Y Schleife, L/R Tempo, LT/RT Tonart |

Zum Ausprobieren ohne CoMsole einfach die `index.html` öffnen. Viele haben Test-Adressen, z. B. `?test` (gleich ins Spiel) und `?bild` (das Kartenbild). Handshake spielt YouTube nur auf einer echten Web-Adresse ab, nicht über `file://`. Offizielle Musikvideos sperren das Einbetten oft (Fehler 150); dann eine Lyric-, Audio- oder „Topic“-Version nehmen.

## Roboter Kampf Arena

`roboter-kampf-arena/` ist die Roboter Kampf Arena (Werkstatt 1), übernommen aus ihrem eigenen Repository (Stand `dev` vom 12.12.2026, Commit `6fa02c1`). Dies ist die CoMsole-Fassung: Sie bleibt auf diesem Stand, die Arena wird anderswo weiterentwickelt. Sie hat eine eigene Presse, weil sie einen Bauschritt braucht (three.js und Rapier bündeln, Töne klein kodieren):

```bash
sh spiele/roboter-kampf-arena/presse.sh
```

In einer Runde rechnet die Arena nur beim Gastgeber. Jedes andere Gerät wird zur Fernsteuerung (`roboter-kampf-arena/runde.js`): Stick, Waffe und die übrigen Knöpfe, dazu eine Karte der Arena. Beim Gastgeber erscheint jeder Gast als weiterer Controller, im Mehrspieler-Menü schaltet man ihn wie einen Controller dazu.

## Fernlenker

`fernlenker/` ist ein 3D-Rennen mit ferngesteuerten Buggys (Werkstatt 3), mit three.js (liegt als `three.module.min.js` bei, dazu unter `addons/` die Nachbearbeitung aus three.js, Lizenz in `three.LIZENZ.txt`). Kein Bauschritt: Die Module unter `js/` laufen so, wie sie sind.

- **Kamera:** Die Blickrichtung bleibt fest, schräg von oben. „Von oben“ (Vorgabe) zoomt etwa 1,8-fach hinein und schiebt das Bild zu den eigenen Autos, bei mehreren Fahrern so weit hinaus, dass alle drauf sind. Eine Minikarte zeigt dabei die ganze Strecke mit allen Autos und dem Bildausschnitt, gedreht wie das Bild. „Ganze Strecke“ zeigt die ganze Strecke. Alle Fahrer an einem Gerät fahren auf demselben Bild, jeder hat eine Tafel in einer Ecke und eine Marke über seinem Auto. Dazu gibt es „Hinter dem Auto“ und „Folgen von oben“ (dann mit geteiltem Bildschirm).
- **Lenkung nach Himmelsrichtung** (Vorgabe bei fester Blickrichtung): Stick, Steuerkreuz oder Pfeile zeigen, wohin im Bild das Auto fahren soll, der Stick gibt dabei Gas. A/RT gibt Gas, B/LT bremst (Tastatur: X). Steckt das Auto an der Bande fest, setzt es kurz zurück. In den Optionen lässt sich „Wie im Auto“ wählen.
- **Tempo und Driften (1.7):** Die Autos fahren gut ein Viertel schneller als in 1.6. Wer schnell ist und einlenkt, bricht mit dem Heck aus und rutscht quer durch die Kurve, mit Bremse dazu früher. Mit etwas Lenkung bleibt man lange quer. Funken an den Hinterrädern zeigen, wie viel Drift-Turbo schon geladen ist (blau, orange, pink); beim Geradestellen gibt es den Schub.
- **Fünf Autos** (`AUTOTYPEN` in `js/auto.js`), je eigene Form und Werte: Stoppel (Buggy, Allrounder), Pfeil (Flachmann, höchstes Tempo, rutschig), Wiesel (Kart, spritzig und wendig), Schlitten (Drifter, dicker Drift-Turbo), Brocken (Monstertruck, schwer, schiebt alle weg, fast ungebremst im Gelände). Gewählt wird in der Auswahl, jeder Controller wechselt sein Auto auch mit X. Die KI fährt zufällige Autos.
- **Fünf Schwierigkeiten** (`STUFEN` in `js/ki.js`): Leicht, Normal, Schwer, Profi, Wahnsinn. Jede Stufe ist auch eine Klasse wie bei Kart-Rennen: alle Autos fahren 85, 100, 112, 124 oder 138 % Tempo (Lenkung und Grip wachsen etwas mit, bremsen muss man trotzdem). Dazu ändern sich Grundtempo und Kurvenmut der KI, ihre Ideallinie (innen abkürzen), wie stark sie aufholt oder wartet (ab Profi wartet sie nie), wie schnell sie Gegenstände einsetzt, ob sie Ölflecken ausweicht und wie gute Sachen sie aus den Kisten zieht. Rekorde gelten je Stufe. In der Runde schickt der Gastgeber die Stufe mit, alle Geräte rechnen mit derselben Klasse.
- **Grafik:** Jede Strecke ist ein kleines Diorama mit 3D-Banden (Reifenstapel, Strohballen, Betonelemente, Schneewälle, Leitplanken mit Neon), Tribüne mit Publikum, Startampel, Fahrbahn mit Relief, Reifenspuren, Spiegelungen auf Lack, Wasser und nassem Asphalt. Bei „Schön“ und „Ultra“ kommen Leuchten, Miniatur-Unschärfe oben und unten und eine Farbabstimmung dazu (`js/grafik.js`), „Schnell“ lässt das und die Schatten weg.

- **Fünf Strecken:** Hinterhof-Ring (Asphalt), Dünensprung (Sand mit Schanzen), Baustellen-Acht (mit Brücke über die Kreuzung), Eiskanal (rutschig), Neonhafen (nachts). Eine Runde dauert 20 bis 30 Sekunden, gefahren werden 1 bis 20 Runden (Vorgabe 5). Einzelrennen oder Meisterschaft über alle fünf mit Punkten.
- **Kisten** geben je nach Platz einen Gegenstand: je weiter vorne, desto schlechter (1.9). Der Erste bekommt nur Abwehr und Kleinkram (Öl, Minen, Schleim, Hüpfer, Schild, selten Funkenkugeln), das Mittelfeld Turbo, Kugeln und Raketen, die Letzten fast nur Nitro, Dreifachrakete, Rakete, Blitz und Störsender (`TOPF` in `js/waffen.js`). Auch die starke KI zieht vorne nichts Besseres. Bis zu drei liegen im Vorrat (eingesetzt wird der vorderste, die anderen stehen klein darunter). Die Symbole sind eigene Zeichnungen (`js/symbole.js`), keine Emojis: Turbo (3×), Nitro (langer Turbo), Rakete (sucht das Auto vor einem), Dreifachrakete (auf die drei vor einem), Funkenkugeln (3×, prallen von der Bande ab), Ölfleck, Schleim (klebt und bremst; beide Flecken sind weg, sobald ein Auto drüberfährt, seit 1.10), Minen (2×), Hüpfer (2×, Sprung über Öl, Minen und Geschosse), Schild, Störsender (alle vor einem stottern kurz), Blitz (alle anderen schrumpfen kurz und werden langsam). Dazu Turbo-Felder auf der Strecke. Wer getroffen wird, dreht sich einmal schnell um sich selbst und fährt danach in die alte Richtung weiter.
- **Mehrspieler an einem Gerät:** bis zu 4 Controller auf einem gemeinsamen Bild. Im Auswahlmenü A drücken zum Mitfahren, B zum Aussteigen. Computer-Fahrer füllen auf bis zu 8 auf.
- **Runde:** Jedes Gerät fährt seine eigenen Autos (auch mehrere Controller je Gerät), der Gastgeber fährt die KI, wählt Strecke und startet. Treffer entscheidet das Gerät, dem das getroffene Auto gehört.
- **Steuerung:** Stick/Steuerkreuz lenkt, A oder Stick hoch = Gas, B oder Stick runter = Bremse/Rückwärts, X/LB/RB = Gegenstand (mit runter nach hinten), Y = zurück auf die Strecke, START = Pause (Tastatur: Esc oder P). Die Pause hält das ganze Rennen an, Autos, KI und Uhr (seit 1.10); nur in der Runde fahren die anderen weiter. Tastatur: Pfeile/WASD, Leertaste = Gegenstand, R = zurück. In den Optionen gibt es automatisches Gas, die Kamera, Grafikstufen und Musik an/aus.
- **Töne:** Die Elektromotoren sind echte Aufnahmen unter `ton/` (Quellen und Lizenzen in `ton/QUELLEN.md`), abgespielt in der Schleife, die Tonhöhe folgt dem Tempo, jeder Autotyp klingt anders hoch. Fehlt eine Aufnahme, surrt der nachgebaute Motor. Dazu Reifenquietschen beim Driften.
- **Prüfen:** `?test&strecke=2&ki=5&spieler=2&auto=pfeil&stufe=4` (gleich ins Rennen), `?autopilot` (eigene Autos fährt die KI), `?draufsicht&strecke=n` (Strecke von oben), `?bild` (Kartenbild). Im Runde-Prüfstand: `runde-pruefstand.html?spiel=fernlenker&n=3&ms=0`, dann `lauf(sekunden)`.
- **Kartenbild:** `karte-bild.png` (mit `?bild` und WebGL aufgenommen). `presse.sh` nimmt es statt des Bildschirmfotos, weil Chrome ohne Grafikkarte kein 3D zeichnet.

## Runde: Spiele auf mehreren Geräten

Für Runden gebaut (`"runde": true`): Flitzer, Fernlenker, Luftkissen, Tipp-Duell, Wortbrücke, Wort-Trow und die Roboter Kampf Arena (als Fernsteuerung). Bei Luftkissen, Tipp-Duell, Wortbrücke und Wort-Trow rechnet der Gastgeber (Platz 0), die anderen Geräte schicken ihm ihre Eingaben und zeigen seinen Stand. Allein oder ohne CoMsole laufen alle wie bisher.

Ausprobieren ohne zweites Gerät: `runde-pruefstand.html?spiel=luftkissen` über einen Webserver im Repo-Ordner öffnen (z. B. `python3 -m http.server`). Der Prüfstand lädt das Spiel zweimal (`&n=3` dreimal) und verbindet die Instanzen über eine nachgebaute `CoMsoleRunde`. `&namen=Anna,Ben` gibt den Plätzen Namen, `&ms=0` liefert sofort, `lauf(sekunden)` in der Konsole rechnet alle Instanzen im Gleichschritt, wenn das Fenster nicht sichtbar ist.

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
