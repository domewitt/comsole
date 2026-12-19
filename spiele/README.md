# Minispiele

Alle Spiele liegen fertig gepresst in `karten/`, Kraxelschlange und Malzeit als Entwürfe (Version 0.1). Zuerst die Spiele im grünen LCD-Look und die Wortspiele:

| Karte | Spiel | Steuerung |
|---|---|---|
| `schlange.spiel.png` | Schlange fressen lassen und wachsen, nicht gegen Wand oder sich selbst | Steuerkreuz lenkt, Handy: wischen |
| `blockfall.spiel.png` | Fallende Steine zu vollen Reihen stapeln | links/rechts schieben, runter schneller, hoch fallen lassen, A/B drehen. Handy: ziehen, nach oben wischen, tippen |
| `summflug.spiel.png` | Biene durch die Lücken in den Hecken fliegen | A, hoch oder tippen gibt Schwung |
| `wort-trow.spiel.png` | Zu zweit: Einer spricht ein Wort ein, der andere hört es rückwärts, spricht es nach und rät aus seinem umgedrehten Versuch das Wort. Braucht Mikrofon und Ton | Knöpfe antippen, oder mit dem Steuerkreuz wählen und A drücken |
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
| `sortierbecher` | Farbige Flüssigkeiten umgießen, bis jeder Becher nur eine Farbe hat; jedes Level ist lösbar | Becher antippen, dann Ziel. Controller: Steuerkreuz, A wählen/gießen, B abwählen, X rückgängig, Y neu |
| `tipp-duell` | Zu zweit an einem Gerät (oder gegen den Computer): 10 Sommer-Disziplinen im Bastelpapier-Look, Gold pro Sieg. In einer Runde spielt jeder an seinem Gerät und sieht seine Hälfte bildschirmfüllend | Jeder tippt in seiner Bildschirmhälfte (oben gedreht). Tastatur: Spieler 1 Leertaste/A/D, Spieler 2 Enter/←/→. Controller: A tippt |
| `luftkissen` | Neon-Tischhockey zu zweit an einem Gerät oder gegen den Computer (3 Stufen), bis 7. In einer Runde spielt jeder an seinem Gerät, der Tisch ist für jeden so gedreht, dass seine Hälfte unten liegt | Finger auf die eigene Hälfte, der Schläger folgt. Tastatur: WASD und Pfeile. Controller 1 und 2: Stick |
| `gaertchen` | Kleiner Garten, der in echter Zeit weiterwächst, auch wenn die Karte zu ist: säen, gießen, ernten, ausbauen | Beet antippen öffnet die Auswahl, Gießkanne über die Beete wischen. Controller: Steuerkreuz, A Aktion, X gießen, Y Laden. Tastatur: Leertaste, G gießen, L Laden |
| `fotopuzzle` | Aus einem eigenen Foto oder einem von drei mitgelieferten Bildern ein Puzzle stanzen: 25, 50, 250, 500 oder 1000 Teile, Schnitt klassisch, eckig oder wellig. Der Stand bleibt erhalten, das eigene Foto liegt dafür in IndexedDB (zu groß für `localStorage`) und ist nicht Teil von „Spielstand sichern“ | Teile aus der Schachtel nach oben ziehen oder antippen, zwei Finger zoomen, Doppeltipp zoomt, Auge zeigt die Vorlage. Controller: Stick bewegt den Zeiger, A greift, L/R zoomen, X Vorlage, Y alles zeigen, B zur Schachtel |
| `schwunggolf` (Entwurf) | Golf auf dem erfundenen Platz Lindenhain: 18 Löcher, Par 72, bis 4 Spieler an einem Gerät. Das Handy ist der Schläger: Das Gyroskop misst die Schwunggeschwindigkeit (Kraft) und die Drehung im Treffmoment (Kurve). Wind, Bunker, Wasser, Bäume, Gefälle auf dem Grün, Scorekarte, Runde wird gespeichert | Handy: ziehen oder tippen zum Zielen, ‹ › Schläger. PROBE: üben ohne Ball, so oft man will; Rauschen folgt dem Tempo, heller Ping = nötige Kraft erreicht, Brummen = zu viel, danach Ansage („Etwas zu schwach“), Ton und Vibration. SCHLAG oder „Jetzt echt schlagen“: ein echter Schwung, kein Festhalten nötig; ✕ bricht ab. Spin-Knopf: Top- oder Backspin (R/F, LB/RB). Beim Putten 👁: Sicht aus Augenhöhe statt von oben (V, Select). Runde mit zweitem Gerät: eins ist Schläger, das andere Bildschirm (Platz groß, Schwung als Bild). Ohne Sensor oder am Fernseher: Kraftleiste (A, Leertaste oder Knopf halten und loslassen). Controller: Stick zielt, hoch/runter Schläger, X Überblick, Y Scorekarte, START/☰/Esc Menü |
| `handshake` | Word Mixer: YouTube-Songs an einem Wort im Songtext aneinanderreihen (Werkstatt 2) | eigene Oberfläche. **Braucht Internet** (YouTube, Songtexte von LRCLIB, BPM von Deezer), darum `"internet": true` |
| `probenraum` (Entwurf 0.12) | Probenraum: hört einem Song zu (YouTube-Link in der Karte, Ton des Tabs oder Mikrofon; 1× ist am genauesten, 1,5× und 2× gehen schneller) und baut ihn mit eigenen Instrumenten nach: Drums, Bass, Akkorde, Melodie, Klick. Nach dem Zuhören hört ein kleines neuronales Netz die gespielten Noten heraus (Basic Pitch von Spotify auf TensorFlow.js, beide Apache-2.0, liegen der Karte bei: `tf.min.js`, `modell.js`, Lizenzen daneben; läuft ganz im Browser, nichts wird hochgeladen). Im Stil „Noten“ spielt die Band diese Töne nach, das Schlagzeug spielt Kick, Snare und Hi-Hat dort, wo sie im Song kommen. Ohne das Netz (lädt nicht) bleibt die einfache Erkennung. Im Stil „Original“ spielt der Bass die erkannten Töne mit Rhythmus und Oktave, die Akkorde wechseln dort, wo der Song wechselt (auch mitten im Takt), und schlagen im Rhythmus der Gitarre/des Klaviers an (aus der Stereo-Seite). Songtexte lädt sie von lrclib.net (Suche nach dem Titel, braucht Internet) oder nimmt eingefügten Text; Zeilen mit Zeiten legt sie selbst an die erkannte Gesangslinie, beim Spielen läuft die aktuelle Zeile mit und lässt sich per „Antippen“ nachstellen. Die Melodie hört sie aus der Mitte des Stereobilds heraus (Gesang/Lead), verfolgt sie als Linie und lässt wiederholte Teile abstimmen. Oder man singt, summt oder spielt sie zur Band vor. Spuren einzeln abschalten, Tempo 40–160 %, Tonart ±7, Schleife über Takte, Akkorde je Schlag korrigieren, halbes/doppeltes Tempo umrechnen. Seit 0.7: Die gehörten Noten spielen mit ihrem echten Timing und ihrer echten Länge (umschaltbar auf „gerade“), der Bass stimmt über wiederholte Abschnitte ab, neuer Klang (E-Piano, gezupfter Bass, etwas Raum; umschaltbar auf „schlicht“). Songtext: Ein eingefügtes Akkordblatt (Akkorde über den Textzeilen) wird an die erkannten Akkorde gelegt; Liedtexte mit Zeiten werden bei gleich langem Video nur noch fein nachgerückt. Seit 0.8: „Original dazu“ lässt das YouTube-Video leise oder laut im Hintergrund mitlaufen; die Band richtet sich dann nach dem Video. Geht nur in Originaltonart und bei 50, 75, 100, 125, 150 % Tempo. Seit 0.9: „Klang · echt“ spielt aufgenommene Einzeltöne (Klavier, Bass, Flöte, Schlagzeug aus dem freien Soundfont FluidR3_GM, 1,5 MB, liegt der Karte bei). Seit 0.10: „Spielweise · ruhig“ (Voreinstellung) spielt aufgeräumt nach: Akkorde nur auf den Schlägen, Bass ohne kurze Fremdtöne, ein Beat für den ganzen Song, Melodie ohne Ausreißer; „genau“ spielt alles wie gehört. Es wird nichts aufgenommen, die Karte merkt sich nur Tempo, Akkorde, Töne und den Videolink | Knöpfe antippen. Controller: Steuerkreuz wählt, A drückt, B zurück oder Menü, START/☰/Esc Menü, X spielt/stoppt, Y Schleife, L/R Tempo, LT/RT Tonart | 0.11: 18 Stile mit Hip-Hop, Trap, Techno, House, Funk, Reggae, Bossa, Lo-Fi, Jazz u. a.; je Spur 10 Instrumente (24 aufgenommene, dazu 808, 909, Acid, Pad, Lead), Melodie ruhig oder wie gehört. 0.12: Studio – beim Zuhören wird der Ton mitgeschnitten und im Browser in Schlagzeug, Bass, Rest und Gesang zerlegt (Demucs, WebGPU); das Original spielt in jedem Tempo und jeder Tonart mit, jede Spur einzeln stumm; die Gesangsspur legt den Songtext an. Das Modell (90 MB, zu groß für eine Karte) liegt auf der CoMsole-Seite unter docs/modelle/ und wird beim ersten Trennen einmal geladen.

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
- **Fünf Schwierigkeiten** (`STUFEN` in `js/ki.js`): Leicht, Normal, Schwer, Profi, Wahnsinn. Sie ändern Grundtempo und Kurvenmut der KI, wie stark sie aufholt oder wartet, wie schnell sie Gegenstände einsetzt, ob sie Ölflecken ausweicht und wie gute Sachen sie aus den Kisten zieht. Ab Profi ist die KI schneller als ein gleich gutes Auto eines Menschen.
- **Grafik:** Jede Strecke ist ein kleines Diorama mit 3D-Banden (Reifenstapel, Strohballen, Betonelemente, Schneewälle, Leitplanken mit Neon), Tribüne mit Publikum, Startampel, Fahrbahn mit Relief, Reifenspuren, Spiegelungen auf Lack, Wasser und nassem Asphalt. Bei „Schön“ und „Ultra“ kommen Leuchten, Miniatur-Unschärfe oben und unten und eine Farbabstimmung dazu (`js/grafik.js`), „Schnell“ lässt das und die Schatten weg.

- **Fünf Strecken:** Hinterhof-Ring (Asphalt), Dünensprung (Sand mit Schanzen), Baustellen-Acht (mit Brücke über die Kreuzung), Eiskanal (rutschig), Neonhafen (nachts). Eine Runde dauert 20 bis 30 Sekunden, gefahren werden 1 bis 20 Runden (Vorgabe 5). Einzelrennen oder Meisterschaft über alle fünf mit Punkten.
- **Kisten** geben je nach Platz einen Gegenstand, bis zu drei liegen im Vorrat (eingesetzt wird der vorderste, die anderen stehen klein darunter). Die Symbole sind eigene Zeichnungen (`js/symbole.js`), keine Emojis: Turbo (3×), Nitro (langer Turbo), Rakete (sucht das Auto vor einem), Dreifachrakete (auf die drei vor einem), Funkenkugeln (3×, prallen von der Bande ab), Ölfleck, Schleim (klebt und bremst), Minen (2×), Hüpfer (2×, Sprung über Öl, Minen und Geschosse), Schild, Störsender (alle vor einem stottern kurz), Blitz (alle anderen schrumpfen kurz und werden langsam). Dazu Turbo-Felder auf der Strecke. Wer getroffen wird, dreht sich einmal schnell um sich selbst und fährt danach in die alte Richtung weiter.
- **Mehrspieler an einem Gerät:** bis zu 4 Controller auf einem gemeinsamen Bild. Im Auswahlmenü A drücken zum Mitfahren, B zum Aussteigen. Computer-Fahrer füllen auf bis zu 8 auf.
- **Runde:** Jedes Gerät fährt seine eigenen Autos (auch mehrere Controller je Gerät), der Gastgeber fährt die KI, wählt Strecke und startet. Treffer entscheidet das Gerät, dem das getroffene Auto gehört.
- **Steuerung:** Stick/Steuerkreuz lenkt, A oder Stick hoch = Gas, B oder Stick runter = Bremse/Rückwärts, X/LB/RB = Gegenstand (mit runter nach hinten), Y = zurück auf die Strecke, START = Pause. Tastatur: Pfeile/WASD, Leertaste = Gegenstand, R = zurück. In den Optionen gibt es automatisches Gas, die Kamera, Grafikstufen und Musik an/aus.
- **Töne:** Die Elektromotoren sind echte Aufnahmen unter `ton/` (Quellen und Lizenzen in `ton/QUELLEN.md`), abgespielt in der Schleife, die Tonhöhe folgt dem Tempo, jeder Autotyp klingt anders hoch. Fehlt eine Aufnahme, surrt der nachgebaute Motor. Dazu Reifenquietschen beim Driften.
- **Prüfen:** `?test&strecke=2&ki=5&spieler=2&auto=pfeil&stufe=4` (gleich ins Rennen), `?autopilot` (eigene Autos fährt die KI), `?draufsicht&strecke=n` (Strecke von oben), `?bild` (Kartenbild). Im Runde-Prüfstand: `runde-pruefstand.html?spiel=fernlenker&n=3&ms=0`, dann `lauf(sekunden)`.
- **Kartenbild:** `karte-bild.png` (mit `?bild` und WebGL aufgenommen). `presse.sh` nimmt es statt des Bildschirmfotos, weil Chrome ohne Grafikkarte kein 3D zeichnet.

## Runde: Spiele auf mehreren Geräten

Für Runden gebaut (`"runde": true`): Flitzer, Fernlenker, Luftkissen, Tipp-Duell, Wortbrücke und die Roboter Kampf Arena (als Fernsteuerung). Bei Luftkissen, Tipp-Duell und Wortbrücke rechnet der Gastgeber (Platz 0), die anderen Geräte schicken ihm ihre Eingaben und zeigen seinen Stand. Allein oder ohne CoMsole laufen alle wie bisher.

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
