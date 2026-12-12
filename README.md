# CoMsole

**Die Community-Konsole.** Spiele sind Sammelkarten: eine Bilddatei, in der das ganze Spiel steckt. Man verschickt sie per WhatsApp, legt sie in die CoMsole und spielt – mit Controller, am Fernseher, Computer oder Handy.

Jeder kann Karten bauen, zum Beispiel mit Claude oder einer anderen KI. In jeder Karte liegen die Regeln, nach denen sie gebaut ist.

**Spielen:** https://domewitt.github.io/comsole/

## So kommt die CoMsole auf dein Gerät

| Gerät | So geht's |
|---|---|
| iPhone | Link in Safari öffnen → Teilen → **Zum Home-Bildschirm**. Karten aus WhatsApp: Teilen → **In Dateien sichern** → in der CoMsole **+ Karte** |
| Android | Link in Chrome öffnen → **App installieren**. Karten aus WhatsApp: Teilen → **CoMsole** |
| Computer | Link in Chrome oder Edge öffnen → Installieren-Symbol in der Adresszeile. Karten ins Fenster ziehen oder doppelklicken |
| CoMsole-Hardware | Handy auflegen, fertig (in Arbeit) |

Nach dem ersten Öffnen läuft alles auch ohne Internet. Karten bleiben im Gerät gespeichert, nichts wird hochgeladen.

## Was in diesem Projekt liegt

| Ordner | Inhalt |
|---|---|
| `docs/` | Die virtuelle CoMsole: liest Karten und spielt sie ab. GitHub zeigt diesen Ordner als Webseite |
| `docs/emulator/` | Entwurf der Oberfläche der Hardware-CoMsole, mit Einkaufsliste |
| `karten/` | Das Kartenformat und die `REGELN.md`, die in jede Karte gehört |
| `werkzeug/` | Karte pressen und Töne verkleinern |
| `hardware/` | Was man für die CoMsole zum Anfassen kauft |
| `spiele/` | Drei Minispiele als fertige Karten: Schlange, Blockfall, Summflug |
| `KARTEN.md` | Liste aller gepressten Karten |

## Eine Karte bauen

1. Spiel als Ordner mit `index.html`, `spiel.json` und `REGELN.md`, gern auch `cover.png` (siehe [karten/FORMAT.md](karten/FORMAT.md)).
2. Optional Töne verkleinern: `werkzeug/kodiere.sh` (braucht ffmpeg).
3. Pressen: `python3 werkzeug/packe.py kartenbild.png spiel-ordner/ meinspiel.spiel.png`

Fertig ist eine Datei, die überall als Bild angezeigt wird und in der CoMsole spielt. Die Presse macht aus dem Bild eine CoMsole-Spielkassette, damit man Karten in der Galerie sofort erkennt und per Suche nach „CoMsole“ findet. Bis 15 MB ist es eine Light-Karte, mehr als 30 MB geht nicht. Die Presse braucht Pillow (`pip install pillow`).

## Mitmachen

Fehler gefunden oder eine Idee? Einfach ein Issue aufmachen oder eine Änderung vorschlagen (Pull Request).

## Lizenz

[PolyForm Noncommercial 1.0.0](LICENSE): Nutzen, Verändern und Weitergeben ist frei, aber nur nicht-kommerziell. Wer mit der CoMsole Geld verdienen will, braucht eine eigene Erlaubnis.

Stände bis einschließlich Commit `a54f62d` wurden unter MIT veröffentlicht.
