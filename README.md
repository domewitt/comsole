# CoMsole

**Die Community-Konsole.** Spiele sind Sammelkarten: eine Bilddatei, in der das ganze Spiel steckt. Man verschickt sie per WhatsApp, legt sie in die CoMsole und spielt – mit Controller, am Fernseher, Computer oder Handy.

Spiele bauen kann jeder, zum Beispiel mit Claude oder einer anderen KI. Wie das geht und worauf die Presse achtet, steht in der [Bauanleitung](karten/BAUANLEITUNG.md). In jeder Karte liegen die Regeln, nach denen sie gebaut ist. **Gepresst werden Karten aber nur in offiziellen Pressen:** Jede Karte trägt ein Siegel, und die CoMsole spielt nur Karten mit echtem Siegel.

**Spielen:** https://domewitt.github.io/comsole/

## So kommt die CoMsole auf dein Gerät

| Gerät | So geht's |
|---|---|
| iPhone | Link in Safari öffnen → Teilen → **Zum Home-Bildschirm**. Karten aus WhatsApp: Dokument antippen → Teilen → **In Dateien sichern** → in der CoMsole **+ Karte** |
| Android | Link in Chrome öffnen → **App installieren**. Karten aus WhatsApp: Teilen → **CoMsole** |
| Computer | Link in Chrome oder Edge öffnen → Installieren-Symbol in der Adresszeile. Karten ins Fenster ziehen oder doppelklicken |
| CoMsole-Hardware | Handy auflegen, fertig (in Arbeit) |
| PS5 (Versuch) | Im versteckten Browser der PS5 `…/comsole/ps5.html` öffnen: die kleinen Spiele, ohne Karten-Dateien. An einer echten PS5 noch nicht getestet |

Beim allerersten Öffnen erklärt die CoMsole kurz, was sie ist, wie man Karten bekommt und wie man sie auf genau diesem Gerät als App ablegt. Läuft sie schon als App, fällt der letzte Teil weg. Nachlesen: **MENÜ → So geht's**.

**Karten weitergeben:** Karte im Regal wählen → **↗ Teilen** → Messenger wählen, fertig. Die CoMsole verschickt die Karte als Dokument, nicht als Bild: Bilder rechnen WhatsApp, Signal & Co. beim Senden neu, und das Spiel darin wäre weg. Vom iPhone reist die Karte als `.spiel`, von Android und vom Computer in einem PDF-Begleitblatt (`.spiel.pdf`) mit Kartenbild; drin steckt in beiden Fällen die unveränderte Karte. Beim Empfänger fragt die CoMsole **Als Foto sichern?** – mit Ja liegt die Karte auch im Fotoalbum.

**Gemeinsam spielen, jeder auf seinem Gerät:** Alle gehen ins selbe WLAN (oder in den Hotspot eines Handys). Einer drückt oben **MULTIPLAYER → Freunde einladen → Hier bei mir** und zeigt den QR-Code. Die anderen drücken **MULTIPLAYER → Bei Freunden mitmachen → QR-Code scannen**, scannen ihn und zeigen ihren Antwort-Code, den der Gastgeber scannt. Danach wählt der Gastgeber mit **Spiel wählen** eine vernetzte Karte (das Regal zeigt im Multiplayer von selbst nur diese, Filter **VERNETZT**) (zum Beispiel das Rennen „Flitzer“) und startet sie mit A für alle. Wer die Karte noch nicht hat, bekommt sie dabei geschickt. Internet braucht es dafür nicht. Geräte ohne Kamera (Computer) treten stattdessen mit **Code eintippen** und dem vierstelligen Zahlencode bei, den der Gastgeber anzeigt. Das braucht beim Koppeln Internet und einen eingerichteten Vermittler ([werkzeug/vermittler](werkzeug/vermittler)).

**Ein Bild, mehrere Geräte:** In der Runde legt jeder unter **Dieses Gerät** fest, was es sein soll: **Bild + Steuern**, **Nur Controller** (das Handy wird zum Gamepad, bei Spielen mit eigener Handy-Steuerung in deren Stil) oder **Nur Bildschirm** (zeigt das Bild des Gastgebers). Controller-Handys kommen beim Gastgeber als gewöhnliche Gamepads an, das geht also auch mit Karten, die nichts von Runden wissen.

**Übers Internet, mit Freunden woanders:** Der Gastgeber drückt **MULTIPLAYER → Freunde einladen → Woanders** und schickt den Link per WhatsApp & Co. (oder nennt den sechsstelligen Internet-Code). Wer den Link öffnet, gibt seinen Namen ein und ist in der Runde. Danach läuft alles wie im WLAN, Karten werden genauso mitgeschickt. Das braucht ebenfalls den Vermittler.

Nach dem ersten Öffnen läuft alles auch ohne Internet, außer Karten, die es ausdrücklich brauchen (`"internet": true`). Karten bleiben im Gerät gespeichert, nichts wird hochgeladen.

## Was in diesem Projekt liegt

| Ordner | Inhalt |
|---|---|
| `docs/` | Die virtuelle CoMsole: liest Karten und spielt sie ab. GitHub zeigt diesen Ordner als Webseite |
| `docs/emulator/` | Entwurf der Oberfläche der Hardware-CoMsole, mit Einkaufsliste |
| `karten/` | Das Kartenformat und die `REGELN.md`, die in jede Karte gehört |
| `werkzeug/` | Karte pressen und Töne verkleinern, dazu der Vermittler für den Zahlencode |
| `hardware/` | Was man für die CoMsole zum Anfassen kauft |
| `spiele/` | Minispiele: Schlange, Blockfall, Summflug, Wort-Trow als fertige Karten, dazu das Rennen Flitzer für Runden und Fernlenker (3D-Rennen mit ferngesteuerten Buggys) |
| `KARTEN.md` | Liste aller gepressten Karten |

## Eine Karte bauen

1. Spiel als Ordner mit `index.html`, `spiel.json` und `REGELN.md`, gern auch `cover.png` (siehe [karten/FORMAT.md](karten/FORMAT.md)).
2. Optional Töne verkleinern: `werkzeug/kodiere.sh` (braucht ffmpeg).
3. Pressen lassen: Das geht nur in einer offiziellen Presse (siehe unten).

Fertig ist eine Datei, die überall als Bild angezeigt wird und in der CoMsole spielt. Die Presse macht aus dem Bild eine CoMsole-Spielkassette, damit man Karten in der Galerie sofort erkennt und per Suche nach „CoMsole“ findet. Bis 15 MB ist es eine Light-Karte, mehr als 30 MB geht nicht.

### Offizielle Pressen

Die Presse unterschreibt jede Karte mit ihrem geheimen Schlüssel. Die CoMsole prüft das Siegel und nimmt nur Karten, die unverändert aus einer offiziellen Presse kommen. Wie das Siegel funktioniert, steht in [karten/FORMAT.md](karten/FORMAT.md#siegel).

- **Stammpresse (CoMsole):** `python3 werkzeug/packe.py kartenbild.png spiel-ordner/ meinspiel.spiel.png`. Der Schlüssel liegt in `~/.comsole/presse.key`, nie im Repo.
- **Weitere Pressen** brauchen eine Freigabe der Stammpresse: `python3 werkzeug/schluessel.py neu` legt einen eigenen Schlüssel an. Den angezeigten öffentlichen Schlüssel schickst du an CoMsole und bekommst eine Freigabe zurück, die nach `~/.comsole/presse.json` kommt.
- **Handy-Presse:** In der CoMsole unter **SORTIEREN → ✎ PRESSE** (oder direkt `presse.html`). Das Handy legt einen eigenen Schlüssel an, der das Gerät nie verlässt, und zeigt den Befehl für die Freigabe. Den am Rechner der Stammpresse ausführen, die `freigabe-….json` per AirDrop aufs Handy, in der Presse laden, fertig. Danach presst das Handy selbst: eine HTML-Datei (z. B. ein Spiel aus Claude), einen Spielordner als ZIP oder eine fertige Karte zum Neupressen. Das Kartenbild nimmt es aus dem Spiel (`?bild`), die Kassette sieht aus wie vom Rechner. Braucht iOS 17 oder einen aktuellen Browser.
- Karten prüfen: `python3 werkzeug/schluessel.py pruefe meinspiel.spiel.png`

Die Presse braucht Pillow und cryptography (`pip install pillow cryptography`).

### Updates

Karten sind Sammelkarten: Eine neue Karte bekommt man nur von jemandem geschickt, die CoMsole lädt nie eine Karte, die man nicht hat. Nur wer eine Karte schon im Regal hat, bekommt mit Netz ihre neue Version:

1. Version in der `spiel.json` hochzählen und neu pressen.
2. `python3 werkzeug/katalog.py` schreibt `docs/katalog.json` aus den gepressten Karten in `spiele/karten/` neu (`spiele/presse.sh` macht das selbst). Darin steht je Karte die neueste Version und wo die Karte liegt.
3. Mit dem Deploy nach `main` sind Katalog und Karte online. Die CoMsole liest den Katalog beim Start, klebt „UPDATE“ auf betroffene Karten im Regal und fragt vor dem Spielen, ob sie die neue Version laden soll. Die neue Karte ersetzt die alte, der Spielstand bleibt. Auch die geladene Karte braucht ein echtes Siegel.
4. Danach bietet die CoMsole an, die neue Karte aufs Gerät zu sichern, damit dort wieder die aktuelle Sammelkarte liegt.

Ohne Netz läuft alles wie bisher.

## Mitmachen

Fehler gefunden oder eine Idee? Einfach ein Issue aufmachen oder eine Änderung vorschlagen (Pull Request).

## Lizenz

[PolyForm Noncommercial 1.0.0](LICENSE): Nutzen, Verändern und Weitergeben ist frei, aber nur nicht-kommerziell. Wer mit der CoMsole Geld verdienen will, braucht eine eigene Erlaubnis.

Stände bis einschließlich Commit `a54f62d` wurden unter MIT veröffentlicht.
