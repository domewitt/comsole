# Roboter Kampf Arena (Prototyp)

> **CoMsole-Fassung.** Dieser Ordner ist die Roboter Kampf Arena, wie sie als CoMsole-Karte (Werkstatt 1) ausgeliefert wird: übernommen aus dem eigenen Repository `domewitt/botschmiede` (Zweig `dev`, Commit `6fa02c1` vom 12.12.2026), ohne dessen Git-Verlauf, Netlify-Einstellungen und Entwicklungsdateien außerhalb des Repos. Sie bleibt auf diesem Stand; weiterentwickelt wird die Arena dort. Was hier dazukam:
>
> - `spiel.json`, `karte-bild.png` und `presse.sh`: Steckbrief, Spielbild und Presse der Karte (`sh spiele/roboter-kampf-arena/presse.sh` aus dem CoMsole-Ordner). Die Karte bündelt alles mit `werkzeug/versand/baue-karte.mjs` und kodiert die Töne sehr klein, damit sie unter 15 MB bleibt.
> - **Runden-Arena** (`runde.js`, `src/rundeView.js`, `src/mitsehen.js`): In einer CoMsole-Runde gibt es nur die Arena, als Mehrspieler-Arena für bis zu sechs Menschen (wer darüber hinaus in der Runde ist, schaut zu). Kein Hauptmenü, kein Story, kein Turnier, kein Tutorial. Spieler 1 (der Gastgeber) legt Energiegrenze, Arena und Spielart fest: jeder gegen jeden, zwei Teams (1, 3, 5 gegen 2, 4, 6) oder alle zusammen gegen 1–6 Computer-Bots einer wählbaren Stufe. Jeder baut seinen Bot in der Garage auf seinem eigenen Gerät und tippt auf „Fertig“; die anderen sehen bis zum Einzug nur den Namen. Sind alle bereit, startet der Gastgeber. Gerechnet wird der Kampf bei ihm. Jedes Gast-Gerät zeigt ihn in der echten 3D-Arena mit (`src/mitsehen.js`): Es baut dieselbe Arena mit denselben Bots auf und führt sie nach den Lagebildern des Gastgebers (30-mal pro Sekunde, dazu Schäden und Effekte). Der eigene Bot steht als „du“ im HUD, die Kamera schaut von seiner Startseite in die Arena. Gesteuert wird auf dem Gast-Gerät mit der Touch-Steuerung der Arena (Stick nach Himmelsrichtung, Waffe, Aufrichten, Boost, Langsam, Zurück), mit Tastatur oder Controller; das geht als Controller an den Gastgeber. Kann ein Gerät die Arena nicht aufbauen, bekommt es die einfache Fernsteuerung mit Karte aus `runde.js`. Kommentator gibt es nur beim Gastgeber. Nach dem Kampf zeigen die Gast-Geräte wieder die Lobby mit dem Ergebnis. Wer zum Umbauen in die Garage geht, ist nicht mehr bereit. Protokoll im Kopf von `runde.js` und `src/mitsehen.js`. Kleine Haken dafür in `src/main.js`, `src/arena.js`, `src/mehrView.js`, `src/mehrspieler.js` (Startreihen ab vier je Team) und `src/garage.js`.
> - Lizenz: Es gilt die Lizenz des CoMsole-Repos (`LICENSE`). Musik und Geräusche haben ihre eigenen Herkunftsangaben in `musik/QUELLEN.md` und `geraeusche/QUELLEN.md`.

Kurz RKA. Früher „Roboterkampf Arena“ und davor „Botschmiede“. Das Logo (Schriftfeld mit Mutter) liegt in `bilder/logo-rka.svg`, die Mutter allein als Favicon in `bilder/mutter-icon.svg` und für die Kopfzeile in `bilder/mutter-kopf.svg`. Spielstände, Speicher-Schlüssel (`botschmiede.*`) und das Repository behalten den alten Namen, damit nichts verloren geht.

Kampfroboter aus Modulen zusammenstellen, selbst steuern und eine endlose Gegner-Leiter hochkämpfen. Jeder Kampf bringt Forschungspunkte für neue Module.

## Spielablauf

0. **Tutorial:** Bei einem neuen Spielstand gibt es eine Probefahrt mit der Legende Totengräber, ausgebaut auf 300 Energie (zählt nicht für Leiter, Punkte oder Aufträge), danach einen Rundgang durch Garage, Leiter und Forschung. Abbrechen geht jederzeit, wiederholen über „Spielstand“. Bosse, Arenen mit Gefahren und das Turnier werden nicht vorab erklärt, sondern beim ersten Auftauchen mit einem kurzen Hinweis.
1. **Garage:** Chassis, Antrieb, Panzermaterial, Panzerung je Sektion, Front, Waffe, Heckwaffe und Extras wählen. Alles zusammen darf das Energie-Budget nicht überschreiten – von der Glaskanone (zwei Waffen, keine Panzerung) bis zum Panzer. Die Balken zeigen Angriff, Panzerung, Tempo, Schub, Wendigkeit, Bodennähe, Stabilität und Krit-Chance.
2. **Arena:** Gegen den nächsten Bot der Leiter kämpfen – du steuerst selbst. Alle 10 Stufen wartet ein Boss, ab Stufe 50 sind das die fünf Legenden aus dem Hangar (reihum, bei jeder Wiederkehr mit mehr Feinschliff). Besiegte Stufen lassen sich wiederholen (60 % FP). Jeder Leiter-Gegner gehört zu einer von 13 **Gegnerklassen** (`src/gegnerTypen.js`) mit eigener Spezialität und eigener Schwäche – Bulldozer, Festung, Stahlbunker, Holzfäller, Katapult, Stehaufmännchen, Wespe, Doppelkopf und andere. Eine neue Klasse kommt auf ihrer ersten Stufe sofort dran, danach wechseln sie sich ab, nie zweimal dieselbe hintereinander. Das Abzeichen in der Aufstellung zeigt die Klasse, nach einer Niederlage steht ihr Konter ganz oben in den Tipps. Drei Arenen (3,6 × 3,6 m): Werkhalle (keine Gefahren), Die Grube, Sägewerk (Bodensägen).
3. **Forschung:** Sieg = 12 + 4 × Stufe FP (Boss dreifach), Niederlage = 3 + Stufe FP. Alle Waffenarten (Stufe I) und Allrad 4WD sind von Anfang an wählbar; die Forschung bringt höhere Waffenstufen, Panzerung, weitere Antriebe, Chassis und mehr Energie. „Feinschliff“ ist unbegrenzt wiederholbar.

## Drei Spielmodi: Story, Turnier, Arena

Oben in der Kopfzeile wählt man den Modus; Garage und Kampf zeigen jeweils den Bot, der dazugehört.

- **Story** (`src/story.js`, Ansicht in `src/storyView.js`): Die Karriereleiter als Geschichte in zehn Kapiteln zu je zehn Stufen – Hinterhof-Liga, Kreisliga, Bezirksmeisterschaft, Sägewerk-Pokal, Landesmeisterschaft, Bundesliga, Hausbot-Hölle, Europatour, WM-Qualifikation, Weltfinale. Danach geht es endlos in der Ruhmeshalle weiter. Jede Stufe hat einen festen Ort, manche eine kurze Szene mit Hilde (Werkstattmeisterin), Vinz Vollgas (Rivale mit seinem Bot Krawallo, sieben Begegnungen), der Turnierleitung oder Frau Kolbe (Sponsorin). Viele Stufen bringen eine **Herausforderung des Tages**: Funkstörung (ohne Fahrassistent, Auto-Angriff und Auto-Aufrichten), Ersatzteil nicht geliefert (ein Modul eine Stufe tiefer), Strom gedrosselt (80 % Energie, der Bot wird automatisch abgespeckt), Transportschaden (eine Sektion startet bei 50 %), knappe Sendezeit (90 s), Gegner hat nachgerüstet, 1 gegen 2, Tag-Team mit Computer-Partner, Schiebewettbewerb ohne Waffen sowie Pflicht-Regeln (Spinner verboten, nur eine Waffe, Leichtbau), für die man in der Garage umbauen muss. Erschwernisse bringen beim ersten Sieg +50 % FP. Dazu kommen **Prämien** (Finisher, K.o. unter 45 s, 70 % heil, 3 Krits, Grube, Hausbot …), die einmal Extra-FP zahlen – auch beim Wiederholen. Forschung und Aufträge gibt es nur hier; die Aufträge zählen nur Story-Kämpfe.
- **Turnier**: wie bisher die Energieklassen mit freiem Bau. Den Turnier-Bot einer Klasse kann man jetzt schon vor dem Start in der Garage bauen („Bot bauen“).
- **Arena**: freies Duell gegen jede Stufe der Karriereleiter (1–100, jede Bauweise, jede Arena) mit einem eigenen Arena-Bot, für den alles frei ist; die Energiegrenze ist wählbar (∞, 100 … 300). Der Mehrspieler sitzt als zweiter Reiter hier. Keine Forschungspunkte, keine Aufträge.

## Hildes Planschrank (Story, erste Liga)

In der Story erzählt Hilde die Geschichte als Mappe technischer Zeichnungen: ein Planschrank mit einer Schublade je Kapitel, darin ein Blatt je Stufe (A3 mit Rahmen, Schriftfeld nach DIN EN ISO 7200, Linienarten, Bemaßung, Schnitt und Schraffur). Bisher ist Kapitel 1 (Hinterhof-Liga, Stufe 1–10) gezeichnet.

- Kommt man neu auf eine Stufe mit Blatt, zeichnet es sich einmal von selbst – mit Tuschefüller, Bleistift und Rotstift, während Hilde (vertont) im Rückblick erzählt. Das Zeichnen läuft im eigenen Takt (Schraffuren und Bemaßungen entstehen gebündelt), das Blatt steht nach gut einem Drittel der Erzählzeit; danach hebt es den Teil hervor, von dem Hilde gerade spricht. Die Szenen-Kästchen entfallen auf diesen Stufen. Danach: „Geschichte anhören“ und „Planschrank“ in der Story-Ansicht.
- Blatt 1 ist von Hand gestaltet (Werkstatt, dein erster Bot, Hinterhof). Die Blätter 2–10 sind Gegner-Datenblätter: Der Gegner wird aus seinem echten Bauplan gezeichnet (Chassis, Front, Waffe, Panzerung in Draufsicht und Seitenansicht), dazu Steckbrief, Hildes Plan als Bleistiftskizze, Prämie und die Herausforderung des Tages als roter Änderungsvermerk.
- Nach dem ersten Sieg stempelt Hilde das Blatt ab (GEPRÜFT), nach der ersten Niederlage auf einer Stufe vermerkt sie NACHARBEIT – jeweils mit einem Satz.
- Musik: Solange der Schrank offen ist, läuft statt der Spielmusik ein eigenes Stück je Liga (`musik/planschrank/liga01–10`, komponiert mit `node werkzeug/musik/planschrank.mjs --los`) – von der leisen Hinterhof-Melodie bis zur Hymne des Weltfinales, unter Hildes Stimme etwas leiser. Auch Hilde steigert sich über die zehn Stufen (Regie in eckigen Klammern in `src/erzaehlung.js`, nicht im Untertitel). Nach einem Kampf wartet sie, bis die Kommentatoren ihren Schlusssatz beendet haben; ein mit Esc abgebrochener Finisher bringt Halle und Kommentar sofort zum Schweigen.
- Darstellung umschaltbar: Zeichenpapier oder blaue Lichtpause (wird gemerkt).
- Dateien: `src/zeichnung.js` (Zeichenwerkzeuge und Abspieler), `src/blaetter.js` (die Blätter), `src/planschrank.js` (Schrank, Mappe, Blatt), `src/erzaehlung.js` (Hildes Sätze – ein Satz je Zeichenschritt).
- Vertonen: `node werkzeug/stimme/erzaehle.mjs --los` (ElevenLabs, Stimme „Hilde“, Clips in `stimme/hilde/`). Ein geänderter Satz wird beim nächsten Lauf nachvertont; `--nur Hausbot` vertont gezielt alle Sätze mit einem Wort neu (etwa nach einer Ausspracheregel – „Hausbot“ geht als „Hausbott“ raus). Ohne Clip läuft nur der Untertitel.
- Prüfen ohne Spielstand: `vorschau/blaetter.html?n=4&fertig` (Blatt fertig gezeichnet), `?stempel=sieg`, `?mappe`, `?schrank`, `?pause` für die Lichtpause.

## Sektionen und Schaden

Jeder Bot hat 8 angreifbare Sektionen: Front, Räder links, Räder rechts, Heck, Deckel, Waffe, Akku und Steuerung. Jede bekommt in der Garage 0–3 Panzerstufen (je +25 % Haltbarkeit, −13 % Schaden, 2 Energie in Aluminium; jede bessere Materialkategorie kostet je Stufe 1 Energie mehr: Kunststoff 3, Stahl 4, Titan 5).

- Welche Sektion ein Treffer erwischt, hängt von Trefferstelle und Waffe ab: Axt und Crusher treffen den Deckel, Spinner Front und Räder, die Säge schneidet von oben.
- Treffer auf Außen-Sektionen schlagen teilweise zu Akku oder Steuerung durch – Axt und Crusher am meisten, Rotoren am wenigsten. Was durchgeht, wird von Material und Panzerung der Außenhaut je zur Hälfte mitgebremst. Ist die Außenhaut weg, gehen 65 % durch.
- Akku oder Steuerung zerstört = sofort K.o. Beschädigte Räder, Waffe und Akku bringen weniger Leistung, eine angeschlagene Steuerung lässt die Lenkung zucken.
- Panzermaterial wirkt je Schadensart: UHMW-PE gegen Rotoren, Stahl gegen Säge, Axt und Crusher, Titan überall gut.
- Jede Waffe hat eine Krit-Chance (doppelter Schaden, der Gegner fliegt, kurze Zeitlupe) und ein Rückschlag-Risiko (eigener Schaden, der Bot wirbelt herum). „Feinschliff Präzision“ erhöht die Krit-Chance.
- Im Kampf zeigt das HUD beide Bots als Draufsicht mit dem Zustand jeder Sektion. Beschädigte Teile werden dunkel, qualmen und fallen bei 0 ab.

Im Hintergrund baut `src/module.js` aus der Modulwahl einen vollständigen, verschraubten Bauplan – die Arena-Physik bleibt dieselbe.

Der frühere CAD-Editor (`src/editor.js`) und der Teilekatalog (`src/catalogView.js`) sind nicht mehr eingebunden, liegen aber noch im Ordner.

## Live-Kommentar

Zwei Stimmen kommentieren jeden Kampf: **Knolle** (der Rufer) ruft die Aktion, **Staubi** (der Einheizer) fängt auf und legt drauf. Dazu reagiert das Publikum (echte Aufnahmen, siehe `geraeusche/QUELLEN.md`), und die Untertitel zeigen, wer spricht. Die früheren Sprecher Dome und Sebastian sind nicht mehr vertont; ihre Sätze in `src/saetze.js` liefern nur noch Vorrang und Pausen je Ereignis.

- Bausteine: `kommentar/0*.md` (→ `src/baukasten.js`), zusammengesetzt in `src/regie.js`.
- Regisseur: `src/kommentar.js` verteilt Vorrang und Pausen und spielt die vertonten Clips mit Hallenlautsprecher-Klang. Hat ein Ereignis keinen Baustein, schweigen die beiden.
- Vertonen mit ElevenLabs: `werkzeug/stimme/vertone-elevenlabs.mjs` (Anleitung oben in der Datei). Die Clips landen in `stimme/elevenlabs/` (Opus, mono, 32 kbit/s). Neue Stimme entwerfen: `werkzeug/stimme/entwerfe.mjs`.
- Einstellungen im Musikpult: Redefreude, Lautstärke, Hallenklang, Untertitel, Ersatzstimmen.
- `?stumm` in der Adresse schaltet Ton und Stimme ab (für Tests).

## Starten

Der Ordner muss über einen lokalen Webserver laufen (ES-Module):

```bash
python3 server.py 8173
```

`server.py` schaltet den Browser-Cache ab, damit Änderungen am Code sofort ankommen.

Dann http://localhost:8173 öffnen. Three.js und Rapier kommen per CDN, eine Internetverbindung ist nötig.

## Bauen im Stecksystem

- Teil auswählen, dann ein neues Teil aus der Palette wählen: Es dockt an das ausgewählte Teil an (Antriebe seitlich, alles andere oben).
- Im Eigenschaften-Panel unter **Andocken** ein Teil an eine beliebige Seite eines anderen setzen, mit Versatz und bündiger Kante.
- Teile halten nur, wo sie verschraubt sind: Jede Kontaktfläche bekommt je angefangene 300 mm² eine M4-Schraube (höchstens 6). Lose Teile sind rot markiert und blockieren den Kampf.
- Im Kampf reißt eine Verschraubung aus, wenn ein Treffer mehr Lebenspunkte trifft, als ihre Schrauben halten (30 LP pro Schraube). Teile ohne Verbindung zum Rest fallen ab.

## Steuerung in der Arena

| Taste | Funktion |
|---|---|
| W A S D | fahren |
| Leertaste | Gelenkwaffe auslösen (Flipper, Hammer) oder halten (Heber, Klemme); ohne Gelenkwaffe: Rotor an/aus |
| E | Rotor an/aus (Modus Manuell) |
| R | Aufrichten (mit Aufrichter; außer im Modus Manuell auch automatisch) |
| Q | Waffenmodus: Manuell, Auto-Attack, Dauerlauf |
| T | Telemetrie |
| P / Esc / ☰ (Controller: Options/START) | Pause mit Spielmenü: Weiter, Replay, Aufgeben, Neu beginnen (derselbe Kampf ohne Wertung), Hauptmenü (in der CoMsole-Runde: Zur Lobby, nur beim Gastgeber). Was den Kampf kostet, fragt einmal nach. |

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/module.js` | Module, Energie-Kosten, Bot-Generator (Module → Bauplan), Kennzahlen für die Balken |
| `src/zonen.js` | Sektionen, Panzermaterial je Schadensart, Waffenprofile (Krit, Rückschlag), Draufsicht-Grafik |
| `src/forschung.js` | Forschungsbaum, Energie-Budget, Feinschliff |
| `src/leiter.js` | Endlose Gegner-Leiter mit Bossen, Belohnungen |
| `src/gegnerTypen.js` | Gegnerklassen der Leiter: Bauplan, Fahrweise, Spezialität und Konter je Klasse |
| `src/garage.js` / `src/forschungView.js` | Garage mit 3D-Vorschau, Forschungs-Ansicht |
| `src/data.js` | Klasse, Materialien, Steckteile, Gelenkwaffen, Deko, Conrad-Katalog (Beispieldaten), Normteile, Pilot-Stufen, Gegnerliste |
| `src/bauOps.js` | Teile anlegen, an Flächen andocken, spiegeln, Bau-Schritte für Vorlagen |
| `src/blueprints.js` | Bauplan-Format `botschmiede-bauplan/0.2`, Starter-Bot und 6 Hausgegner |
| `src/model.js` | Masse, Kosten, Lebenspunkte, Verbindungen, Arm-Kennwerte, Prüfstand, Regelcheck, Plausibilität |
| `src/meshes.js` | Low-Poly-Darstellung aller Teile |
| `src/editor.js` | Werkstatt: Palette, Andocken, Eigenschaften, Lackierung, Prüfstand, Schadensbild |
| `src/bot.js` | Laufzeit-Bot: Räder, Rotor, Gelenkwaffe als eigener Körper, Akku, Schaden, Verschraubung |
| `src/ai.js` | Computer-Pilot mit 5 Stufen |
| `src/arena.js` | Rapier-Welt, Kampfablauf, HUD, Jury, Ergebnis |
| `src/mehrspieler.js` / `src/mehrView.js` | Mehrspieler: Spielarten, Teamfarben, Arenagröße, Startplätze; Menü und Ergebnisliste |
| `src/turnier.js`, `src/klassen.js` | Turniermodus: Gruppen, K.-o.-Runden, Energieklassen mit freiem Bau, Schweißhelm |
| `src/tutorial.js` | Tutorial für neue Spielstände: Probefahrt mit dem Totengräber (Legende), Garage-Rundgang, erster Kampf, Forschung; danach einmalige Hinweise beim ersten Boss, in Grube, Sägewerk, Hausbot-Arena, Turnier und nach der ersten Niederlage |
| `src/turnierPreise.js` | Turnierpreise: was der Sieg einer Klasse freischaltet (Farbverläufe, CFK, Chrom, Heckwaffe, Leuchtlack, Gold) |
| `src/botDatei.js` | Bot als eigene Datei (`<name>.bot.json`, Format `rka-bot/1`): speichern, weitergeben, in den Hangar laden |
| `werkzeug/versand/baue.mjs` | Baut die Versandfassung (Ordner und ZIP zum Weitergeben) |
| `src/analyse.js` | Schadensanalyse mit Ursache und Empfehlungen |
| `src/catalogView.js` | Teilekatalog und Eintragen neuer Conrad-Teile |

## Physik-Modell in Kürze

- **Fahren:** Jedes Rad ist ein gefederter Strahl zum Boden. Die Antriebskraft folgt der Motorkennlinie F = (M/r)·(u − v/vmax) und ist durch Haftung μ·N begrenzt.
- **Rotor:** Trägheitsmoment aus der Geometrie, Hochlauf aus Motorleistung, Akku- und Reglerstrom. Ein Treffer gibt einen Teil der gespeicherten Energie E = ½·I·ω² ab.
- **Gelenkwaffen:** Der Arm ist ein eigener Körper an einem Drehgelenk. Servo, Stellmotor oder Pneumatik treiben ihn mit begrenztem Moment an, das Gegenmoment wirkt aufs Chassis. Flipper und Heber werfen den Gegner rein physikalisch, Hammer und Klemme machen Schaden über Aufprallenergie bzw. Druck.
- **Schaden:** Treffer-Energie wird in Sektionsschaden umgerechnet (siehe „Sektionen und Schaden“). Ein einzelner Treffer nimmt höchstens 45 % einer Sektion, ein kritischer 75 %.
- **K.o.:** Akku oder Steuerung zerstört, Sturz in die Grube oder 10 Sekunden bewegungsunfähig. Sonst entscheidet nach 3 Minuten die Jury (Schaden 5, Aggression 3, Kontrolle 3).

## Noch nicht drin

- KI-Recherche per Conrad-Link (Knopf vorhanden)
- Gegner 7–10
- Verifizierte Conrad-Daten (aktuell plausible Beispieldaten ohne Artikelnummern)

## Controller

Auf der Tastatur laufen Gas und Lenkung kurz an: Tippen korrigiert fein, Halten dreht voll.

**PS5 DualSense (oder ein anderer Controller mit Standard-Belegung):** per Bluetooth oder USB verbinden und einmal eine Taste drücken, dann erkennt ihn der Browser (Chrome oder Safari).

- Linker Stick: in die gezeigte Richtung fahren (aus Sicht der Kamera) – der Bot dreht sich selbst dorthin
- `R2` / `L2`: Gas / rückwärts, der Stick lenkt dann wie im Rennspiel
- `✕` oder `R1` Gelenkwaffe · `□` Rotor · `△` Waffenmodus · `○` aufrichten · `Options` Pause
- In den Menüs: `✕` bestätigen, Steuerkreuz links/rechts wählt die Stufe, `○` zurück
- Treffer spürt man als Vibration

## Steampunk, Schaden und Übersetzung

- **Look:** Bots aus genietetem Messing, Gusseisen, Blaustahl oder Eichenbohlen (je nach Panzermaterial), mit Dampfkessel und Schornstein statt Akku, Speichenrädern und Glühaugen. Die Wunschfarbe erscheint als Lackstreifen. Die Arena ist eine Kesselhalle mit Zahnrädern, Rohren und Gaslaternen; Garage und Forschung sind im selben Stil gehalten, die Forschung als Dampfleitungen mit Ventilen.
- **Platten in Stufen:** verdunkelt → verbeult → hängt lose und klappert (unter 30 %) → reißt ab.
- **Spuren je Waffe:** Säge = glühender Schnitt, Rotor = herausgerissenes Stück, Axt = Loch, Crusher = Delle, Wurf = Schrammen.
- **Folgeschäden:** Ein schwer getroffener Kessel brennt (frisst weiter am Kessel, allein aber kein K.o.), eine kaputte Steuerung sprüht Funken, angeschlagene Räder eiern.
- **Krit-Tabelle:** Rad → verbogen (halbe Kraft), beim zweiten Mal abgerissen; offene Räder immer, gepanzerte mit 70/40/15 % · Waffe → 3 s blockiert · Deckel → aufgehebelt oder weggerissen · Front/Heck → eine Panzerstufe abgesprengt · Steuerung → 2 s Aussetzer · Kessel → Brand.
- **Übersetzung:** fünf Rasten zwischen „Wendig“ (Tempo −22 %, Drehen +40 %, Schub +16 %) und „Schnell“ (Tempo +30 %, Drehen −20 %, Schub −16 %), ohne Energiekosten.
- **Zusammenstöße:** Bots prallen sichtbar voneinander ab; schwache Gegner-Piloten machen Fahrfehler.

## Oberfläche

- **Garage:** links eine Kachel pro Bereich (Icon, aktuelle Wahl, Energie), in der Mitte die 3D-Vorschau, darunter klappt die Auswahl als Karten auf, rechts Energie und Werte. In der Vorschau zeigt Überfahren eines Teils, was es ist und welche Panzerstufe dort sitzt; ein Klick öffnet die passende Auswahl, Shift-Klick auf eine Panzerplatte setzt direkt eine Stufe drauf.
- **Forschung:** eine Leitung pro Zweig; ein Klick auf eine bezahlbare Kachel erforscht sie. Was sie freischaltet und was noch fehlt, steht im Tooltip.
- **Kampf:** Neben jedem Namen dreht sich der echte Bot als 3D-Schadensmodell – jede Sektion in ihrer Zustandsfarbe, frische Treffer blitzen auf, verlorene Teile fehlen. Folgeschäden erscheinen als Icon-Chips.
- Icons liegen in `src/icons.js`. Lackfarben werden automatisch gedämpft, damit das Bild ruhig bleibt.

## Waffen, Stufen und Gegner (Erweiterung)

- **Drei neue Waffen:** Rammsporn (Stich-Schaden beim Rammen, wächst mit dem Anlauftempo), Flammenwerfer (Hitze-Schaden im Feuerkegel, kann den Kessel entzünden, verbraucht Dampf), Dampfkanone (Stich-Schaden auf Abstand, lange Ladezeit, Rückstoß). Neue Schadensarten Stich und Hitze: Gusseisen hält beide gut ab, Eichenholz brennt.
- **Ausbaustufen I–V** für alle elf Waffen. IV und V nutzen die Bauteile von Stufe III und bringen je +25 % Schaden und etwas mehr Krit-Chance.
- **Gegner:** drei neue Bauweisen (Flitzer, Wirbelwind, Igel – mit eigener Übersetzung), neue Namen und sieben weitere Bosse; Gegner nutzen die neuen Waffen und Stufen bis V.
- **Forschung** ist als Blaupause gezeichnet: Waffen als Tabelle Art × Stufe, die anderen Zweige als Leitungen.

## Blaupausen-Look, Elektrik, Sound

- **Look:** Die ganze Oberfläche ist jetzt eine technische Zeichnung auf blauem Grund, auch die Arena. Die Bots sind wieder technisch (Aluminium, Stahl, Titan, Kunststoff; LiPo-Akku, Regler, Empfänger) und haben schwarze Comic-Konturen und Kulleraugen. Treffer sind überzeichnet: Lautwörter („KRACH!“, „KLONK!“), Stoßwellen, mehr Funken.
- **Akku (S/M/L):** begrenzt die Leistung, die gleichzeitig fließen kann (200/380/480 W). Verlangen Waffe und Antrieb mehr, bekommen beide nur einen Teil; bricht die Spannung stark ein, setzt die Steuerung kurz aus.
- **Steuerung (Basis/Sport/Kreisel):** bestimmt, wie träge der Bot reagiert, ob eine laufende Waffe ihn aus der Spur zieht und ob er die Spur von selbst hält.
- **Bauweise mit Folgen:** Schwere Bots mit schwachem Antrieb drehen zäh; eine schwere Frontwaffe ohne Keil oder Gabel drückt beim Lenken die Nase in den Boden. Neue Werte: Stromreserve und Kontrolle.
- **Sound:** komplett synthetisch (`src/sound.js`), Ton-Knopf oben rechts. **Pause:** Knopf unter der Uhr, Taste P oder Options.

- **Anlauf und Ruhe:** Drehende Waffen (Spinner, Trommel) und der Rammsporn treffen eher kritisch, wenn sie mit Tempo auf den Gegner zufahren: ab 0,3 m/s Annäherung +10 Prozentpunkte je m/s, höchstens +20. Alle anderen (Säge, Flipper, Axt, Crusher, Flammenwerfer, Kanone) leben von Nähe und Ruhe: Wer dicht (bis 15 cm) und langsam am Gegner steht, baut in 1,2 s bis zu +20 Prozentpunkte auf, schleichend schneller und bis +30. Der Schaden normaler Treffer hängt weiter nur von der Waffe ab (Ausnahme Rammsporn).

- **Musik:** läuft im Hintergrund und wird im Browser erzeugt (a-Moll, vier Takte): im Menü ruhige Flächen, im Kampf Schlagzeug, Bass und Melodie. Eigener Knopf oben rechts. Geräusche bestehen nur noch aus Schlägen und gefiltertem Rauschen – ohne Motorbrummen und Pieptöne.

- **Controller-Standard:** linker Stick wie bei einer Fernsteuerung (vor/zurück = Gas, links/rechts = lenken). In der Aufstellung unter „Steuerung“ lässt sich auf „Richtung zeigen“ umstellen. Beim Countdown und in der Pause wird die Belegung eingeblendet.
- **Kampfmusik:** Techno mit 132 BPM (gerade Bassdrum, Acid-Bass mit Filterfahrt, Stabs mit Echo). Laufende Rotoren brummen leise und tief.

## Balance und Admin-Bereich

- **Tab „Balance“:** Tabelle aller Waffen mit Schadensfaktor je Stufe I–V, Krit- und Rückschlag-Chance und den Synergie-Koeffizienten (Allrad, Stabilität, Tempo, Schub, Kontrolle, Panzerung). Dazu allgemeine Regler (Schaden gesamt, Krit-Schaden, Anlauf-Bonus, Akku-Watt), eine Vorschau für den eigenen Bot sowie Export, Import und Zurücksetzen. Änderungen gelten sofort, auch für Gegner, und werden im Browser gespeichert.
- **Formel:** Schaden = Grundschaden der Waffe × Stufenfaktor × Synergie × Schaden gesamt. Synergie = 1 + Summe der Beiträge; Allrad zählt voll bei vier Rädern, die anderen mit Koeffizient × (Garagenwert − 50) / 50.
- **Standardkurven:** früh stark und flach (Vertikalspinner, Rammsporn, Kreissäge), gleichmäßig (Horizontalspinner, Trommel, Flipper, Heber, Flammenwerfer), spät stark mit Synergie (Axt, Bolzenkanone, Crusher – der Crusher lebt mit Allrad und stabilem Chassis auf). Die Daten stehen in `src/balance.js`.
- **Musik:** fünf Techno-Stufen (Dub, Minimal, Acid, Peak, Industrial), umschaltbar über den Noten-Knopf; läuft in allen Ansichten.

- **Crusher-Griff:** Kommt die Backe herunter, während der Gegner davor steht, packt sie zu. Solange der Griff hält, wird der Gegner festgehalten und gequetscht. Die Haltedauer (1,2 bis 5,4 s) hängt von der Klemmkraft samt Synergie gegen den Schub des Gegners ab; danach reißt er sich los und der Crusher braucht eine gute Sekunde zum Nachfassen.
- **Krit je Waffe:** Jede Waffe hat eine eigene Krit-Chance und einen eigenen Krit-Schaden (z. B. Kreissäge 15 % × 1,6, Axt 16 % × 2,6, Bolzenkanone 18 % × 2,8). Beides steht an jeder Waffenkarte, im Datenblatt der Hauptwaffe in der Garage und in der Aufstellung; im Tab „Balance“ ist es einstellbar („Krit %“, „Krit ×“).
- **Musik in zehn Stufen:** Regler oben rechts (0 = aus, 1 = fast nur Fläche, 10 = Vollgas mit verzerrter Bassdrum, scharfem Acid-Bass, Rave-Akkorden und Sirene; Tempo 92 bis 152 BPM). Im Kampf schiebt jeder kritische Treffer die Musik eine Stufe höher; ohne Krit fällt sie alle 12 Sekunden eine Stufe zurück, nach dem Kampf auf die Grundstufe.
- **Vierte Arena „Hausbots“:** In zwei Ecken steht je ein fest montierter Hausbot mit Schlaghammer (`src/hausbot.js`). Wer in den gelb markierten Bereich fährt, wird anvisiert: Eine rote Markierung zeigt 0,6 s lang, wo der Hammer einschlägt, danach steckt er 2,6 s fest – das Fenster zum Angreifen. Treffer schleudern den Bot zurück in die Arenamitte. Hausbots haben Lebenspunkte (110 + 18 je Stufe) und werden mit der Stufe stärker. Zerstört der Spieler einen, zählen die Punkte der Runde ×3, bei beiden ×10 – bei Sieg wie bei Niederlage. Gegner-Piloten ab „Hobbyist“ meiden die Ecken.
- **Bolzenkanone:** feuert nur noch auf Knopfdruck (Leertaste, ✕ oder R1), ein Schuss je Druck; Ladezeit 1,75 / 1,6 / 1,45 s je Stufe. Gegner-Piloten drücken selbst ab, schwächere zögern länger und verziehen eher.
- **Nur in der Entwicklerversion:** Der Reiter heißt „Balance (Dev)“. Ihn und den Entwicklermodus gibt es nur, wenn das Spiel aus dem Repo gestartet wird (`server.py`). In der Versandfassung (ZIP, siehe „Versandfassung“) fehlen beide.
- **Entwicklermodus:** Schalter im Tab „Balance (Dev)“. Alle Waffen, Stufen, Module, Panzerstufen und Turnierpreise sind frei, die Energie ist unbegrenzt. Forschung und Punkte bleiben unangetastet; beim Ausschalten kommt alles nicht Erforschte wieder vom Bot herunter.
- **Tempo gesamt:** Alle Bots fahren und drehen mit 80 % des Tempos, das ihre Motoren hergeben. Einstellbar im Tab „Balance“ („Tempo gesamt ×“).

## Bot-Optik, Deko, Aufrichter, Finisher

- **Werkstoffe erkennbar:** Aluminium = glattes Blech mit Stoßfugen, Stahl = Riffelblech, Titan = Wabenmuster, Kunststoff = Längsrippen mit großen Schrauben. Der Lack nimmt etwas vom Ton des Werkstoffs an.
- **Panzerstufen sichtbar:** 0 = dünnes blankes Blech ohne Lack, 1 = lackierte Platte, 2 = aufgeschraubte zweite Lage, 3 = dazu Verstärkungsrippen. Front: zwei bzw. vier Rippen auf dem Keil. Akku und Steuerung: Haltebügel, Wanne, geschlossener Käfig.
- **Front:** Die Gabel hat auch neben einer Mittelwaffe eigene lange Zinken; Gleitkufen sind durchgehende Kunststoff-Skier, die vorne und hinten überstehen.
- **Waffen:** Crusher als schmaler, gebogener Schnabel; Axt mit Blatt, Schneide und Dorn; Flammenwerfer mit Brennerrohr, Trichter, Zündflamme und rotem Tank; Bolzenkanone mit Rohr, Verschluss, Mündungsbremse und Lafette. Der Rammsporn ist gestrichen.
- **Deko:** über 50 Teile (`ZIER` in `src/module.js`), beliebig viele gleichzeitig, rein optisch und ohne Energiekosten. Die Schublade hat einen Reiter je Anbringungsort (`DEKO_ORTE`), die Kamera schwenkt beim Wechsel auf die passende Seite:
  - **Oben** auf dem Deckel (frei verschiebbar und drehbar), **Vorne** und **Heck** außen an der Stirnseite (Haifischmaul, Kuhfänger, Raketendüse, Nummernschild mit eigenem Text …), **Seiten** an den Wänden, wahlweise beidseitig gespiegelt.
  - **Räder** (Radkappe, Sichelnaben, Leuchtring …) und **Waffe** (Warnstreifen, Flammenlack, Haifischmaul, Schriftzug, Leuchtkante …) sitzen im drehenden Teil selbst und drehen bzw. schlagen mit (`radDekoAnbringen`, `waffenLackAnbringen` in `src/meshes.js`).
  - **Tattoos:** Aufkleber mit freiem Text, sieben Schriften (Google Fonts, in `index.html` geladen), Motiv und Kontur – geklebt auf ein wählbares Bauteil (`TATTOO_TEILE`: Seitenwände, Deckel, Keil, Heckplatte, Radschutz, Gabelträger). Mit Vollverkleidung kleben Seitenwand-Tattoos außen auf der Verkleidung, weil die Wand dahinter liegt. Sie gehören zum Bauteil selbst (`part.tattoos`), sitzen auf dessen äußerster Fläche über zweiter Panzerlage und Rippen, werden auf die Fläche eingepasst und fliegen mit dem Bauteil ab (`tattoosAnbringen`). Fehlt das Bauteil am Bot, ist das Tattoo unsichtbar und der Editor sagt das.
  - Gegner tragen nur Grundformen (Bosse eine Krone aus Grundformen) und Bosse ihren Namen als Tattoo. Die Blaupausen-Modelle (Aufstellung, Schadensanzeige, Standbilder, Prüfbericht, Explosionszeichnung) zeigen die Deko in ihren echten Farben auf den einfarbigen Sektionen; sie verschwindet dort mit ihrem Teil.
- **Aufrichter in vier Stufen:** Hebel I, Hebel II, Pneumatik III, Katapult IV – je höher, desto kürzer die Wartezeit (1,1 → 0,25 s) und desto seltener misslingt der erste Versuch (50 → 4 %). Gelungene Versuche drehen den Bot im Sprung gezielt auf die Räder.
- **Finisher:** Kann der Gegner länger als 1,5 s nicht fahren, erscheint „FINISHER“. Mit Leertaste oder ✕ scharf schalten; beim nächsten Kontakt wird der Gegner in Zeitlupe komplett zerlegt.
- **Rückwärts lenken** funktioniert wie beim Auto: „rechts“ zieht das Heck nach rechts.
- **Hausbots** sind jetzt echte Roboter (einer mit Kreissäge, einer mit Axt; Allrad, Stahl, Panzerstufe 3, kräftiger Feinschliff). Sie patrouillieren in ihrer Ecke, verfolgen Eindringlinge bis zum erweiterten Kreis (1,65 m) und kehren danach um.
- **Musik in fünf Richtungen:** Techno, Drum & Bass, Metal, Orchester und Synthwave, Auswahl im Kopf neben dem Stufen-Regler. Jede Richtung hat zehn Stufen und ein eigenes Tempo (z. B. Metal 112 bis 186 BPM). Neu im Klang: Hall, Verzerrer, verstimmte Doppelstimmen, Pauken, verzerrte Gitarren. Der Krit-Schub gilt in jeder Richtung.
- **Deko-Farbe:** zehn Farbfelder zur Schnellwahl plus freier Farbwähler. Deko besteht nur aus Grundformen und Tattoos; die alten Zierteile (Augen, Schnurrbart, Radschmuck, Waffenlack …) sind gestrichen und fliegen beim Laden aus alten Bots.
- **Hausbots schwächer:** Sie halten nur noch 30 % dessen aus, was ihre Panzerung hergäbe (Balance „Hausbots: Leben %“). Schlagkraft und Fahrverhalten sind unverändert.
- **Hausbots weniger aggressiv:** Nach einem richtigen Treffer (ab 7 Schadenspunkten seit Beginn der Verfolgung) lassen sie ab, fahren in ihre Ecke zurück und greifen 6 s lang niemanden an.
- **Hausbots noch einmal schwächer:** Leben von 30 % auf 18 % gesenkt (40 % weniger). Gespeicherte Balance-Stände mit dem alten Standard ziehen mit.
- **Finisher nach jedem K.o.:** Geht der Gegner K.o., erscheint nicht sofort der Sieg, sondern sechs Sekunden lang das Finisher-Angebot. Bestätigt der Spieler, bleibt Zeit zum Hinfahren; sonst endet der Kampf normal. Ausnahme: Sturz in die Grube.
- **Finisher mit Vorlauf:** Das Angebot erscheint erst 3 s nach K.o. oder Stillstand des Gegners und zählt dann „FINISHER in 3 … 2 … 1“. Erst danach lässt er sich auslösen (nach einem K.o. 6 s lang).

## Bauteile mit Wirkung, Radschutz, Magnete, Hangar

Jedes Bauteil hat eine eigene, im Balance-Tab einstellbare Wirkung (`balance.teile`, Block „Bauteile“). Aus der Modulwahl wird in `generiereBot` `bp.wirkung`, der Bot liest es als `this.wk`.

- **Heber gestrichen.** Wer ihn eingebaut hatte, bekommt den Vertikalspinner I. Der Crusher hängt in der Forschung jetzt an der Kreissäge.
- **Panzerung – Abpraller:** Treffer unter einer Schwelle richten an einer Außen-Sektion nichts an („KLONK“). Schwelle je Panzerstufe 2 / 4 / 7 Punkte, mit Stahl oder Titan ×1,6. Kritische Treffer, Hitze und Aufprall gehen immer durch.
- **Material:** Kunststoff halbiert das Wegschleudern, Stahl kostet 10 % Tempo, Titan nicht.
- **Radschutz (neu):** offene Räder nehmen 70 % mehr Schaden und werden öfter kritisch getroffen; Radkästen normal; Vollverkleidung 55 %.
- **Vollverkleidung:** keine Kästen um die Räder, sondern eine durchgehende Außenwand über die ganze Länge mit Dach, Stirn- und Innenblende – die Räder liegen im Bot.
- **Geschlossene Hülle** (`src/huelle.js`): Seitenwände, Deckel, Stirn- und Heckblech werden aus einem 5-mm-Raster zusammengesetzt. Zellen, in die ein Bauteil ragt oder durch die eine Waffe dreht bzw. schwenkt (Schwenkbereich der Arme wird abgetastet), bleiben frei; der Rest wird zu den größtmöglichen Rechtecken zusammengefasst. So bleibt neben einer Scheibe nur ihr Schlitz offen, unter einem Horizontalbalken wird die Wand niedriger und ein tieferer Deckel schließt die Oberseite. Gilt jeweils, wenn die Sektion Panzerung hat (Front ≥ 1: Stirnblech, Heck ≥ 1: Heckblech, Deckel ≥ 1: Deckel).
- **Stil eckig / organisch** (`konfig.stil`, nur Aussehen): Der Rumpf ist eine gemeinsame Form (`src/karosserie.js`), als Distanzfeld gebaut und mit Dual Contouring vernetzt (`src/vernetzen.js`). Eckig zeichnet ebene Facetten mit dunklen Kanten, organisch dieselbe Form glatt gerundet. Jedes Dreieck gehört zum nächstliegenden Bauteil – im Kampf fliegt trotzdem jedes Teil einzeln ab. Radläufe und Schwenkbereiche der Waffen bleiben frei.
- **Botform** (`konfig.form.rumpf`): acht Formen (Eisbrecher, Pfeil, Nashorn, Bulldogge, Rampe, Käfer, Amboss, Rennboot), jede mit eigenem Grundriss, eigener Dachlinie und Anbauten. Ohne Wahl gilt die Form, die zur Waffe passt. `BOT_FORMEN` in `src/module.js` legt fest, welche Waffen erlaubt sind und welche Werte die Form tauscht; die Kollisionskörper ändern sich nicht.
- **Haftmagnete (neu):** Stufe I/II geben 30/60 % mehr Traktion und Schub und dämpfen das Wegschleudern auf 70/45 %, kosten 5/10 % Tempo.
- **Chassis:** Flachbau wird nur halb so hoch geworfen; Breit kippt kaum und dreht 15 % langsamer; Invertierbar hat robustere Räder.
- **Front:** feste Rangfolge beim Unterfahren – Gabel schlägt Keil, Keil schlägt Kufen und nackte Front. Der Unterfahrene verliert 1 s die Bodenhaftung, der Angreifer bekommt 2,5 s lang +25 Punkte Krit-Chance. Kufen: Bodensägen −70 %. Die Gabelzinken neben einer Waffe sind kürzer als die Waffe (vorher hielten sie den Gegner auf Abstand).
- **Antrieb:** Allrad quetscht Gegner an der Wand (5 Schaden alle 0,6 s) und fährt mit einer zerstörten Radseite im Notlauf weiter; Brushless holt aus dem Anlauf bis zu 35 % Krit-Bonus.
- **Akku:** S lässt nach 60 s auf 75 % nach, M nach 120 s, L nie. Der Akku bestimmt auch den Sprint-Vorrat.
- **Säge, Crusher und Axt abgeschwächt:** Man muss den Gegner jetzt mehrmals einfangen, um ihn zu erledigen.
  - Säge: viele kleine Schnitte statt eines großen Schlags (Säge I und II dafür mit etwas mehr Schaden je Schnitt). Jeder Schnitt heizt das Blatt; ab zwei vollen Schnitten fällt die Wirkung bis auf 15 %, das Blatt kühlt um eine Einheit je 2 s ab („Sägeblatt glüht“ im HUD). Dauersägen lohnt sich nicht mehr – ablassen, abkühlen, neu ansetzen.
  - Crusher: Ein Griff knackt höchstens ein Bauteil, dann lässt er los. Akku und Steuerung geben je Biss um ein Drittel nach statt beim ersten Biss auf 15 % zu fallen.
  - Axt: Schaden auf allen Stufen −20 %.
  - Gemessen (KI gegen KI, je 6 Kämpfe gegen einen Vertikalspinner-II-Bot, Ø K.o.-Zeit): Säge III 16 s → 32 s, Säge II 36 s → 35 s bei viel kleineren Einzelserien, Crusher III 12 s → 38 s, Axt II 14 s → 20 s. Gegen einen voll gepanzerten Stahl-Bot dauert es deutlich länger; dort kommt nur noch die Säge III regelmäßig durch.
- **Sprint und Schleichen:** Sprint (Umschalt, R1 oder L3): +40 % Tempo, solange der Vorrat reicht – Akku S 1 s, M 1,6 s, L 2,5 s; er lädt in 9 / 8 / 6 s wieder voll. Beim Zusammenstoß prallen die Bots stärker auseinander – gut für Schieber und Spinner. Schleichen (C, L1): 45 % Tempo mit voller Schubkraft und ruhigerer Lenkung; die Bots prallen kaum voneinander ab, man bleibt am Gegner dran – gut für Säge, Flipper, Axt und Crusher.
- **Steuerung:** nach einem harten Treffer (ab 8 Schaden) ist die Lenkung 0,6 s (Basis) bzw. 0,3 s (Sport) weg, mit Kreisel gar nicht.
- **Aufrichter:** Hebel I nur alle 6 s; Katapult IV schleudert anliegende Gegner weg.
- **Rammbügel:** keine kritischen Treffer aufs Heck, Rückwärtsrammen macht Schaden.
- **Horizontalspinner:** schwächer (Stufenfaktoren 0,9–1,45), Rückschlag 40 %, zieht 2,5-fach aus der Spur (auch mit Kreisel), verklemmt bei 12 % der Treffer für 1,5–3 s und nimmt bei jedem Treffer 12 % des ausgeteilten Schadens selbst.
- **Finisher bei jedem Sieg:** K.o., Grube, Jury – immer kommt erst das Finisher-Angebot, ohne Zeitlimit. Kommt der Spieler nicht hin (Grube, selbst fahrunfähig) oder dauert es länger als 8 s, zündet der scharfe Finisher aus der Ferne. Drückt niemand, läuft er nach 45 s von selbst.
- **Leichter Finisher** (`src/leichtFinisher.js`): Wer den K.o.-Gegner anfährt, statt den großen Finisher scharf zu schalten, beendet den Kampf direkt in der Arena – je Waffe ein eigener Abschluss (Namen unter `FINISHER[…].leicht` in `src/module.js`). Jede Berührung zählt, auch ein Rempler oder ein Abpraller an der Panzerung; ist die Waffe kaputt, kommt der Bandencheck.
- **Hangar** (Garage): Bots speichern, laden, löschen (Löschen erst nach Rückfrage). Jeder gespeicherte Bot lässt sich als eigene Datei sichern (`<name>.bot.json`) und über „Bot-Datei laden …“ wieder in einen Hangar holen – zum Weitergeben und Tauschen, unabhängig vom Spielstand. Besiegte Gegner der letzten zwölf Stufen lassen sich übernehmen und so fahren, wie sie sind; sobald man sie umbaut, gelten die eigene Energie und Forschung.
- **Bauteile messen** (Balance-Tab, `src/messung.js`): Computer-Piloten kämpfen gegeneinander, je Variante ein getauschtes Teil. Zeigt Siegquote, Abstand zur Basis und Schadensbilanz.
- **Behobener Fehler:** Gespiegelte Teile verloren ihre Nummer (`rad-0-r` wurde zu `rad-l`). Dadurch gehörten die linken Räder zur Sektion „Waffe“ statt „Räder links“ – eine zerstörte Waffe riss das linke Rad mit ab, eine zerstörte linke Seite ließ es stehen.
- **Finisher als Kino:** Jede der zehn Waffen (und „ohne Waffe“) hat einen eigenen Ablauf, jede Stufe I–V einen eigenen Namen (`FINISHER` in `src/module.js`, Ablauf in `finisherStart/Schlag/Finale/Schritt` in `src/arena.js`). Höhere Stufen haben mehr Schläge, dauern länger (3,8 bis 7,9 s), die Kamera kreist schneller; ab Stufe IV kommt ein weißer Blitz, auf Stufe V ein Nachbeben durch die ganze Arena. Schwarze Balken und Titel blenden das HUD aus. Der Name steht im Datenblatt der Waffe.
- **Optik „Werkbank“** (CSS-Block v5): Die Blaupause bleibt der Tisch. Datenblatt und Werte in der Garage, Aufstellung, Ergebnis und Balance-Tabellen sind Papier bzw. Klemmbrett mit dunkler Tinte; die Bauteil-Leiste und die Kopfzeile sind genietetes Blech mit Warnstreifen; Hauptknöpfe sind gelb; erforschte Knoten sind Papieretiketten. Papierflächen setzen die Farbvariablen neu, deshalb schreiben alle Elemente darin automatisch dunkel.
- **Optik „schlichtes Papier“** (CSS-Block v6, ersetzt Blaupause und Werkbank): helles Papier mit feinem Raster, dunkle Tinte, graue Linien, fast einfarbig. Farbe nur noch für gut/schlecht und die beiden Bots. Die 3D-Arena und der Kino-Finisher bleiben dunkel.
- **Forschung:** Crusher und Axt sind von Anfang an erforschbar (vorher erst nach Kreissäge I bzw. Flipper I).
- **Optik „Zeichenbüro“** (CSS-Block v7, gilt): Mischung aus Blaupause und Zeichenpapier. Blaupause (weiße Linien auf Blau) für Hintergrund, Forschung, 3D-Ansichten und Anzeigen im Kampf; Zeichenpapier mit blauer Tinte für Datenblätter, Bauteil-Liste, Aufstellung, Ergebnis und Balance. Dazu Zeichnungsrahmen, Positionsnummern an den Bauteilen, Schriftfeld unten rechts und Werte als Maßlinien.
- **Aufstellung in 3D:** Vor dem Kampf sind beide Bots drehbare 3D-Ansichten (`modellAnsicht` in `src/modell.js`): ziehen dreht, Mausrad zoomt, Knopf wechselt zwischen Panzerungs-Ansicht (hell = dick, Deckel durchsichtig) und echtem Aussehen.
- **Finisher überarbeitet:** Jede Waffe hat jetzt einen eigenen Ablauf mit eigener Kamera und Einblendung – Vertikalspinner jongliert in der Luft (Froschperspektive, Salto-Zähler), Flipper wirft aus der Arena (Totale, Flughöhe), Horizontalspinner spielt Flipperkugel (von oben, Punkte), ohne Waffe wird an die Wand geschoben (Seitenfahrt), Trommel schreddert (über die Schulter, Prozent), Säge schneidet Scheiben (Profil, Schnittlinien), Crusher presst flach (Kamerafahrt, Bild zieht sich zu), Axt hämmert (von oben, Risse, Schlagzähler), Flammenwerfer schmilzt (Kreisfahrt, Bild glüht), Kanone schießt Salven (am Rohr entlang, Fadenkreuz). Die Stufe bringt je ein Extra: II Anzeige, III Abspann von oben, IV Standbild in Schwarz-Weiß mit Schriftzug, V Vorspann am eigenen Bot, Scheinwerfer, Nachbeben und Stempel. Für Flug-Finisher wird die Arenadecke entfernt.
- **Axt abgeschwächt:** 1,6 s Ausholen zwischen zwei Hieben (`balance.teile.axtPause`), Stufenfaktoren 0,6–1,5 statt 0,85–2,1, Krit 12 % ×2,2 statt 16 % ×2,6.
- **Flammenwerfer und Bolzenkanone gestrichen.** Es bleiben sieben Waffen: Vertikalspinner, Horizontalspinner, Trommel, Kreissäge, Flipper, Crusher, Axt. Gespeicherte Bots mit einer gestrichenen Waffe bekommen den Vertikalspinner I. Der Code für Sonderwaffen in `bot.js`/`arena.js` ist noch da, wird aber nicht mehr erreicht.
- **Radschutz als Blechkasten:** Radkästen sind Dach plus kurze Schürzen vorn und hinten, an der Seitenwand befestigt; die Vollverkleidung reicht fast bis zum Boden und ist außen geschlossen. Beim invertierbaren Chassis fehlt das Dach, damit der Bot auf dem Rücken fahren kann.
- **Forschungspunkte präsenter:** große Anzeige in der Kopfzeile (mit „n erforschbar“, Klick führt zur Forschung), im Schriftfeld der Werkstatt und als große Zahl auf der Forschungsseite.
- **Forschung als Explosionszeichnung:** In der Mitte steht der eigene Bot, in seine Sektionen zerlegt (`explosionsBild` in `src/modell.js`). Jeder Zweig hängt mit Hinweislinie und Positionsnummer an seiner Sektion: Waffen an der Waffe, Chassis an der Front, Panzerung am Deckel, Antrieb am Rad, Energie am Akku, Feinschliff an der Steuerung.
- **Werkstatt als Zusammenbauzeichnung:** links die Stückliste mit Positionsnummern, in der Mitte die 3D-Zeichnung mit Ballons und Hinweislinien zu den Teilen (Klick öffnet die Auswahl) und den Hauptmaßen, darunter das Schriftfeld mit Name, Energie, Forschungspunkten, nächstem Gegner und Start; rechts nur noch Kennwerte und Waffen-Datenblatt.
- **Jede Waffe vorne und hinten:** Die Heckwaffe kann jetzt jede der sieben Waffen sein, in jeder Kombination mit der Frontwaffe (vorher nur Vertikalspinner, Trommel, Säge, und nicht zusammen mit Flipper oder Axt). Gelenkwaffen am Heck werden gespiegelt eingebaut (`part.hinten`), der Bot trägt dafür mehrere Gelenkwaffen (`bot.arme`). Das Chassis wird mit Heckwaffe länger; zwei lange Arme teilen sich die Länge. Die Leertaste löst beide Gelenkwaffen aus, bei Auto-Attack schlägt die hintere zu, sobald der Gegner hinter dem Bot steht.
- **Lade-Ring:** Über dem eigenen Bot zeigt ein Ring mit Restzeit, wie lange Axt oder Flipper noch ausholen; ist er voll, blitzt „BEREIT“ auf und es gibt einen kurzen Ton.
- **Forschung:** In der Mitte steht statt des eigenen Bots eine feste Strichzeichnung eines Beispiel-Bots als Explosionszeichnung (Isometrie, gestrichelte Einbauachsen). Sie scrollt normal mit der Seite.

## Ausbau für den späten Spielverlauf: Fahrwerk, Energie, Aufträge

- **Fahrwerk (neuer Slot):** Sport I bis Werks IV geben mehr Antriebsmoment, Lenkkraft und Grip – damit bleibt auch ein schwerer Bot mit dicker Waffe und voller Panzerung agil.
- **Neue Antriebe:** Brushless Pro, Allrad Brushless und Allrad Brushless Pro (Rennmotor `bgm-28-10`).
- **Neue Steuerungen:** Vektor-Regler und Renn-Elektronik drehen 15 bzw. 30 % schneller und regeln die Drehung härter nach.
- **Allrad lenkt wieder:** Beim Lenken gibt der Allrad einen Teil der Querhaftung auf (`allradQuer`), sonst radieren die vier Räder gegeneinander und ein schwerer Bot dreht gar nicht.
- **Energie:** fünf weitere Reaktor-Stufen, das Budget reicht jetzt bis 250 statt 120.
- **Aufträge (eigener Tab):** 40 einmalige Ziele in vier Gruppen (Leiter, Kampfkunst, Arena, Werkstatt) mit großen Forschungspunkte-Prämien, zusammen gut 18 000 FP. Erledigte Aufträge werden automatisch gutgeschrieben und im Ergebnisbild angezeigt; alte Spielstände bekommen schon Erreichtes beim Start. Logik in `src/quests.js`, Ansicht in `src/questView.js`.
- Alle Zahlen dazu stehen im Balance-Tab unter „Bauteile“ (`fahrwerkMoment`, `fahrwerkLenk`, `fahrwerkGrip`, `steuerWende`, `steuerLenk`, `allradQuer`).

## Prüfbericht nach dem Kampf

Das Ergebnisbild ist ein Prüfbericht: beide Bots als Zeichnung mit Zustand je Sektion (verlorene Teile als roter Umriss), darunter jede Sektion mit Panzerstufe, Restzustand und Trefferzahl. In der Mitte stehen die Messwerte beider Bots gegenüber (Treffer, Krits, Schaden, stärkster Treffer, Abpraller, Rückschläge) und die Trefferrichtungen. Darunter der Befund (Ausfallursache und Verlauf) und die Empfehlungen. Der Stand wird im Moment des K.o. festgehalten (`berichtDaten` in `src/arena.js`), nicht nach dem Finisher.

## Finisher: Choreografie, echte Zerstörung, Leertaste hämmern

Ablauf und Kamera stehen in `src/finisher.js`, die Texte in `FINISHER` in `src/module.js`.

- **Vier Abschnitte:** Großaufnahme der eigenen Waffe, Packen, Arbeitsphase, Schluss, danach der Blick von oben aufs Trümmerfeld mit Overkill-Wert und Schlusssatz. Beide Bots werden dabei geführt (kinematisch), Treffer werden nicht mehr gerechnet.
- **Leertaste hämmern** (Gamepad: ✕): Der Hinweis steht ab dem Packen oben im Bild. Jeder Anschlag hebt die Kraft, sie klingt von selbst ab. Rund vier Anschläge je Sekunde halten die halbe, acht die volle Kraft. Die Kraft bestimmt Tempo und Zahl der Takte, der Durchschnitt über die Arbeitsphase ergibt den Overkill (100 % bis 200 % + 160 % je Waffenstufe) und damit die Größe des Schlusses.
- **Sichtbare Zerstörung:** Teile reißen der Reihe nach ab; durchtrennt wird mit Schnittebenen (`fStueck`, `fTeile`), sodass man in die Hälften hineinsieht.
- **Je Waffe** (in der Anzeige steht jeweils die eigene Größe statt „Overkill“):
  - Kreissäge als Kappsäge: Das Blatt fährt am Ausleger über den Gegner und senkt sich hinein. Die Schnitttiefe wächst mit dem Hämmern; erst bei 100 % fällt er in zwei Hälften, sonst sackt er an der Kerbe zusammen.
  - Trommel: frisst den Gegner auf; je mehr Kraft, desto feiner kommt er hinten heraus – ein Brocken, viele Würfel oder Granulat mit Staubwolke.
  - Crusher (Skorpionstich): Aus der Backe fährt ein Stachel und sticht wieder und wieder zu – je mehr gehämmert wird, desto öfter. Jeder Stich hinterlässt eine glühende Einstichstelle. Zum Schluss senkt sich der Stachel in Zeitlupe mitten in den Gegner und saugt ihm die Energie ab (Anzeige 100 % → 0 %), bis er ausgebleicht zurückbleibt.
  - Axt: hackt ihn wie eine Pizza in 2 bis 16 Stücke, der Teller dreht nach jedem Hieb weiter. Der letzte Schlag schießt alle Stücke in die Banden, wo sie stecken bleiben.
  - Flipper: Der Gaszylinder wird freigelegt und aufgepumpt (12 bis 1000 bar), dann der Schuss: an die Decke, durchs Dach in den Himmel, in die Stratosphäre oder aus der Galaxie.
  - Vertikalspinner: zieht den Gegner auf wie ein Rad und schickt ihn auf 3 bis 13 Einschläge über Wand, Decke und Boden.
  - Horizontalspinner: zieht ihn auf wie einen Kreisel und lässt ihn durch 2 bis 12 Banden flippern; an der letzten zerlegt es ihn.
  - Ohne Waffe: schiebt ihn quer durch die Arena an die Bande und rammt ihn dort zum Poster.
- **Ein Satz zum Schluss:** Während des Ablaufs gibt es keinen Kommentar. Erst über dem Trümmerfeld fällt ein Satz, groß in der Bildmitte als animierte Comic-Sprechblase – je Waffe fünf Stück in `FINISHER[…].urteil` (vom Nutzer geschrieben; „ohne Waffe“ hat noch 15), welcher kommt, entscheidet der erhämmerte Overkill. `{g}` wird durch den Namen des Gegners ersetzt, `{n}` durch die erreichte Zahl.

## Schiedsrichter: Befreien und Lösen

- **Befreiung:** Sitzt ein Bot auf, liegt er auf der Seite oder gibt er Gas und kommt nicht vom Fleck, stellt ihn das Spiel nach 5 Sekunden aufrecht ein Stück Richtung Arenamitte (`FREI_ZEIT` in `src/arena.js`). Kopfüber zählt nicht dazu – dafür gibt es den Aufrichter.
- **Einklemmen:** Wer den Gegner an die Bande drückt oder mit dem Crusher hält, muss nach 5 Sekunden lösen (`KLEMM_ZEIT`): Der Griff öffnet, der Drückende wird zurückgestoßen und hat 2 Sekunden lang keine Haftung, wenn er sofort wieder drückt.
- Beides zählt in der Bildmitte herunter.

## Fahrassistent

Eigener Slot in der Garage (`assistent`), drei Stufen, erforschbar im Zweig Energie nach „Funke Sport“ (1.000 / 2.500 / 4.000 FP – bewusst teuer, die Hilfen sind stark). Die Logik steht in `fahrAssistent()` in `src/arena.js` und greift nur in die Eingaben des Spielers ein – je stärker man selbst lenkt, desto weniger.

- **Zielhilfe I (36 E, wie eine Waffe der Stufe III):** Lenkung losgelassen und Gegner bis 1,1 m ungefähr voraus: Der Bot dreht die Waffe auf ihn. Ist nur noch eine Heckwaffe heil, zielt er mit dem Heck.
- **Stabilisator II (48 E, wie Stufe IV):** dazu Querrutschen abfangen (Gas zurück, gegenlenken), ungewollte Drehung herausnehmen, Zielhilfe auch seitlich und bis 1,6 m.
- **Kopilot III (62 E, wie Stufe V):** dazu Abstand zu Bande und Grube: bremst frontal mit Gegenschub, dreht entlang der Bande weg. Drückt man den Gegner an die Bande, greift der Wächter nicht; die Grube bleibt tabu. Zielhilfe rundum.

Im HUD steht unter dem Waffenmodus „Assistent II: Ziel“, sobald er eingreift.

## Flipper: unbegrenzt, aber mit Ladung

- Der Gasvorrat ist nicht mehr begrenzt. Stattdessen lädt der Flipper zwischen den Würfen auf: direkt nach einem Flip hat er 50 % Kraft, nach rund 2,5 s die Nennkraft, nach 8 s das 2,4-Fache (`flipperMin`, `flipperMax`, `flipperLadezeit` in `balance.teile`).
- Der Wurf ist jetzt verlässlich: Wer beim Auslösen auf dem Flipper steht, fliegt (`flipperWurf()` in `src/bot.js`). Die Höhe ergibt sich aus Waffenstufe (`flipperHoehe`), Ladung und Gewicht des Gegners.
- Aufprallschaden wächst mit der Fallgeschwindigkeit, über 3,5 m/s zusätzlich quadratisch (`fallSchaden`, `fallExtra`); nach einem Flipper-Wurf zählt er doppelt (`flipperFall`). Die unsichtbare Hallendecke liegt dafür bei 3,4 m.
- Am Bot steht die aktuelle Ladung in Prozent. Auto-Attack und die Gegner-KI werfen erst ab Nennkraft; von Hand geht es jederzeit.

## Energie bis 650

Die Energie-Forschung hat 15 weitere Stufen (Reaktor 11 bis 25, je +25 oder +30 Energie, 1.300 bis 3.400 FP). Das Budget steigt damit von 250 auf 650.

## Optik: realistischere Oberflächen, Halle, Licht

- **Oberflächen** (`material()` in `src/meshes.js`): Alle Teile tragen eine Feinstruktur als Rauheits- und Höhenkarte (Körnung, Schleifspuren, Kratzer). Blankes Metall ist stärker metallisch, Glanzlack hat eine Klarlackschicht, Reifen sind Gummi mit Profil. Die Comic-Kontur ist geblieben, aber feiner.
- **Arena** (`src/arena.js`): Der Boden hat eigene Rauheits- und Höhenkarten (Fugen, Schrauben, blank gefahrene Stellen). Die Banden sind Polycarbonat-Scheiben in einem Rohrrahmen. Drumherum steht eine Halle mit Betonboden, Trapezblech-Wand und Traversen mit Strahlern statt schwarzer Leere.
- **Licht:** warmer Hauptstrahler mit weicherem Schatten (4096er Karte), zwei Strahler von hinten für Kantenlicht, weicher Kontaktschatten unter jedem Bot, leichte Randabdunklung.
- Lautwörter, Sprechblase, Stoßwellen und Funken sind unverändert.

## Politur 2.3: Startbildschirm, Kampfanzeige, Licht

- **Startbildschirm:** Links die drei Modi als Schilder (das zuletzt gespielte ist groß und gelb), rechts der eigene Bot auf dem Messteller. Bühne und Teller kommen aus `modellAnsicht(…, { buehne: true })` in `src/modell.js`.
- **Kampf im ganzen Fenster:** Die Kopfzeile fährt weg und kommt mit der Pause zurück. Lebensbalken schräg und breit, mit nachlaufendem weißen Rest nach Treffern; unter 50 % gelb, unter 25 % rot. Die Klassen `knapp`, `kritisch` und `zuckt` setzt `hudUpdate()`.
- **Arena:** Leuchtringe mit Richtungspfeil unter den Bots, Startfelder verschwinden nach dem Countdown, Licht sammelt sich in der Mitte. Die Bande vor der Kamera wird bis auf Sockel und Eckpfosten ausgeblendet, und die Kamera zeigt an der vorderen Bande weniger Boden außerhalb. Weniger Umgebungsspiegelung auf Lack (`src/meshes.js`), sonst wirken die Bots blass; engere Umgebungsverdeckung (`src/grafik.js`), sonst schmiert sie an Glas und Publikum.
- **Farbregel:** Sattes Signalgelb gehört der einen Hauptsache auf dem Bildschirm. Alles dazu steht am Ende von `styles.css`.

## Menüs 2.4: Forschung, Aufträge, Garage

- **Forschung:** Unter der Explosionszeichnung steht ein Datenblatt mit Bild, Wirkung und Preis des angewählten Teils (`zeigeDatenblatt()` in `src/forschungView.js`). Mit der Maus zeigt Überfahren an und Klicken erforscht; mit dem Finger zeigt der erste Tipp an, der zweite oder der gelbe Knopf erforscht.
- **Garage:** Gesperrte Teile führen zu ihrer Stelle in der Forschung. Die Reiter bleiben auch in Aussehen und Hangar stehen.
- **Aufträge:** Oben stehen bis zu drei Aufträge, die am nächsten dran sind, je Art nur einer.
- **Handy hochkant:** Das Datenblatt klebt unten am Schirm, die Kopfzeile passt in die Breite.

## Hallen und Botformen 2.5

- **Hallen:** Jede der elf Hallen hat eine eigene Bauweise (`baueUmgebung()` in `src/ligen.js`), zusammengesetzt aus `src/hallenbau.js`: Zuschauerkessel mit Rängen, Treppen und Einlauftoren, gemalte Wände, Gitterträger, Boxengasse, Lavarinne.
- **Publikum:** In großen Hallen haben die Figuren weniger Flächen, nur die vorderen Reihen eine Tuschelinie. Das spart in den mittleren und großen Hallen den größten Teil der Dreiecke.
- **Prüfen:** `vorschau/hallen.js` zeichnet alle Hallen auf ein Blatt (Aufruf im Dateikopf), `vorschau/bots.html` zeigt Waffen, Formen und Chassis im Raster.

## Balancing-Studie

Methode, Messwerte und alle Änderungen stehen in [BALANCING.md](BALANCING.md). Die Werkzeuge dazu liegen in `werkzeug/studie/`.

## Musik aus Aufnahmen

Zwei Musikrichtungen, Techno und Metal, spielen eigens mit ElevenLabs Music komponierte Stücke (`aufnahmen` in `MUSIK_ARTEN`, `src/sound.js`). Der alte Klang bleibt je Richtung als „… (Synthesizer)“ wählbar.

- **Stufen:** Je Richtung zehn Stücke, eins pro Stufe, von fast nur Fläche bis Vollgas. Jede Stufe ist an die vorige angelehnt (gleiche Tonart, gleiches Motiv, etwas schneller und härter), damit ein Krit wie Aufdrehen klingt und nicht wie ein neues Lied.
- **Komponieren:** `node werkzeug/musik/komponiere.mjs` zeigt den Plan, mit `--los` wird komponiert, was fehlt (`--nur 3 --neu` erneuert eine Stufe, `--nur 0` den Finisher). Die Anweisungen je Stufe stehen in `werkzeug/musik/stuecke.mjs`, die Song-IDs in `werkzeug/musik/erzeugt.json`. Schlüssel und SDK wie beim Vertonen.
- **Vermessen:** `node werkzeug/musik/vermesse.mjs` misst echtes Tempo, Taktraster, Schleife (32 Takte, beim Finisher 16 ab dem Ausbruch) und Lautheit und gibt die Zeilen für `MUSIK_ARTEN` aus.
- **Wechsel:** Ein Krit schiebt die Stufe wie bisher hoch. Braucht die neue Stufe ein anderes Stück, wechselt die Musik auf dem nächsten Taktanfang des laufenden Stücks – aufwärts hart auf die Eins, beim Abkühlen weich überblendet. Stücke ohne Tempoangabe blenden sofort weich über.
- **Lautstärke:** steigt mit der Stufe; Stufe 1 klingt zusätzlich gedämpft (Tiefpass).
- **Finisher:** Solange ein Finisher läuft, spielt die Musik auf Stufe 10 – egal, wo sie vorher stand. Der Wechsel kommt schon auf dem nächsten Schlag; danach fällt sie auf die Grundstufe zurück (`ton.musikVoll`).
- **Dateien:** liegen unter `musik/<richtung>/`, Herkunft und Lizenz stehen in [musik/QUELLEN.md](musik/QUELLEN.md). Fehlen einzelne Stücke, werden sie übersprungen; fehlen alle, spielt für diese Richtung der Synthesizer.
- **Speicher:** Entpackt sind nur die Stücke, die gleich gebraucht werden könnten: im Menü zwei, im Kampf bis zu vier (auch das härteste, damit der Finisher sofort umschaltet).
- **Prüfen:** `python3 werkzeug/musik/pruefe.py` misst Länge, Taktzahl und Stille an den Rändern und schlägt bei Bedarf Schleifengrenzen (`von`, `bis`) vor.
- **Neue Stücke:** Die MP3-Rohfassungen liegen in `musik/neu/` (von Git ausgenommen), die Spielfassungen als Opus in `musik/<richtung>/`.

## Kampfgeräusche und Musikpult

- **Lauter:** Geräusche und Musik laufen über getrennte Busse und treffen sich erst im Begrenzer am Ausgang. Die Geräusche werden verdichtet und kräftig angehoben, die Musik drückt sie nicht mehr leiser. Bei harten Schlägen weicht die Musik kurz zurück.
- **Neue Bausteine** (`src/sound.js`): `knall` (Bot an Bot: Knall, knirschender Körper, nachklingender Stahl), `kreischen` (Säge oder Spinner im Blech), `splittern` (verstreute Scherben-Klicks), `aufprall` (tiefer Wumms, die Bande scheppert mit), dazu `metall` (unharmonische Teiltöne) und ein Verzerrer sowie Hallennachhall für Geräusche.
- **Aufprall:** Die Arena misst je Bild, wie stark ein Bot schlagartig abbremst (Landung nach einem Wurf, Einschlag in die Bande). Ab `AUFPRALL_AB` (0,75 m/s) kracht es, je härter, desto lauter.
- **Musikpult:** Knopf „Pult“ oben rechts. Lautstärken (Gesamt, Musik, Kampfgeräusche, Hallennachhall), Richtung, festes Stück statt Automatik, Grundstufe, Tempo (nur Synthesizer), Musik im Menü, Krit-Schub an/aus, Stufen je Krit, Abkühlzeit, Krit-Lücke, Ducken bei Treffern, Finisher-Stück, Probehören der Geräusche. Gespeichert unter `botschmiede.ton.pult`.

## Echte Geräusch-Aufnahmen

- **Quellen:** CC0-Aufnahmen von Kenney und Freesound (Metall auf Metall, Crash, Splitter, Aufprall, Winkelschleifer, Reifen, RC-Auto, Elektromotor). Liste, Links und Anleitung: [geraeusche/QUELLEN.md](geraeusche/QUELLEN.md).
- **Zuschnitt:** Originale nach `geraeusche/neu/` (von Git ausgenommen), dann `python3 werkzeug/geraeusche/schneide.py`. Das Werkzeug zerlegt an Pausen in einzelne Schläge, schneidet nahtlose Schleifen, gleicht die Pegel an und schreibt `geraeusche/liste.json`.
- **Im Spiel** (`src/sound.js`, „Aufnahmen für Geräusche“): Je Treffer ein zufälliger Schnipsel, leicht verstimmt, nie zweimal derselbe hintereinander. Der Synthesizer legt nur noch Knall und Tiefe darunter. Fehlt eine Art, klingt dort der Synthesizer wie bisher.
- **Dauergeräusche je Bot:** Fahrgeräusch (Tonhöhe folgt dem Tempo), Waffenmotor (folgt der Drehzahl) und Reifenrutschen. Das Rutschen misst die Arena als Tempo quer zur Fahrtrichtung (`RUTSCH_AB`). Setzt es plötzlich ein, quietscht es kurz.
- **Pult:** „Echte Aufnahmen“ an/aus, Regler „Fahren & Reifen“, Probehören von Reifen und Fahren.
- **Nachklang:** Blech scheppert je Art nur begrenzt nach (`NACHKLANG` in `src/sound.js`: schweres Metall 0,35 s, leichtes 0,25 s, Splitter 0,7 s, Crash 1 s), danach wird kurz ausgeblendet. Regler „Nachklang“ im Pult (30–300 %).

## Mehrspieler und Turnier

**Turnierpreise:** Der Sieg in einer Klasse schaltet dauerhaft etwas frei, das es nirgends sonst gibt – weder in der Forschung noch im freien Turnierbau (`src/turnierPreise.js`, Feld `preis` in `src/klassen.js`): Klasse 100 Farbverläufe, 150 CFK, 200 Chrom, 250 die Heckwaffe, 300 Leuchtlack (die Farbe leuchtet selbst), offene Klasse Gold. Chrom nimmt keine Goldtöne an (Gelb wird zu hellem Grau, `chromTon` in `src/verlauf.js`) – echtes Gold gibt es nur als eigene Oberfläche. Chrom, CFK und die Heckwaffen-Halterung waren früher Forschung; wer sie erforscht hatte, bekommt die Punkte beim Laden zurück. Die früheren Preisbots liegen als Bot-Dateien in `werkzeug/bots/turnierpreise-alt/` und lassen sich über „Bot-Datei laden“ im Hangar ansehen. Im Entwicklermodus ist alles frei.

Das Arena-Menü hat drei Reiter: **Leiter** (wie bisher), **Mehrspieler** und **Turnier**.

**Mehrspieler** (lokal an einem Rechner): 1 gegen 1, 2 gegen 2, 3 gegen 3 sowie „jeder gegen jeden“ mit 4 oder 6 Bots. Spieler 2 lässt sich dazuschalten – mit einer Kopie des eigenen Bots oder einem Bot einer freigespielten Leiter-Stufe, im eigenen oder im gegnerischen Team. Alle übrigen Plätze fahren Computer-Piloten mit Bots der gewählten Stufe (jeder eine eigene Bauweise). Pro zwei Bots mehr wird die Arena-Fläche um 25 % größer (4 Bots +25 %, 6 Bots +50 %); Grube, Bodensägen und Hausbot-Ecken rücken mit. Wer K.o. geht, scheidet aus und bleibt als Wrack liegen; gewonnen hat das letzte Team, nach drei Minuten entscheidet die Jury nach Unversehrtheit, Schaden und Aggression. Waffen treffen keine Teamkollegen. Den Finisher gibt es nur im Zweikampf gegen den Computer; endet ein Kampf ohne Finisher, zeigt eine kurze Schlussszene den Sieger (Zeitlupe, Kamera am Sieger, Name groß im Bild, `siegerSequenz` in `src/arena.js`), bevor das Ergebnis kommt – Taste, Klick oder Controller überspringt sie. Mit mehreren Bots hält die Kamera alle im Bild: Der Zoom wird über das echte Kamerabild bestimmt (`zoomFuerPunkte`), auch wenn zwei Bots in gegenüberliegenden Ecken stehen. Mehrspieler bringt keine Forschungspunkte.

Steuerung zu zweit: Spieler 1 fährt mit **WASD**, Leertaste (Waffe), R (aufrichten), linker Umschalttaste (Sprint), C (Schleichen). Spieler 2 fährt mit den **Pfeiltasten**, Enter (Waffe), Minus (aufrichten), rechter Umschalttaste (Sprint), Punkt (Schleichen) – oder mit einem Controller: Bei zwei Controllern bekommt Spieler 2 den zweiten, bei einem fährt Spieler 1 auf der Tastatur.

**Turnier:** 32 Bots in acht Vierergruppen; die zwei Besten jeder Gruppe kommen ins Achtelfinale, dann Viertel-, Halbfinale und Finale. Der Sieger bekommt den **goldenen Schweißhelm** (gezählt je Klasse, oben in der Kopfzeile und im Helm-Regal). Sechs Energieklassen mit **freiem Bau**: 100, 150, 200, 250, 300 und offen. Im Turnier fährt ein eigener Turnier-Bot je Klasse (`spiel.turnierBots`), der alles verbauen darf, was es gibt – ohne Forschung, nur durch die Energie der Klasse begrenzt; der Leiter-Bot bleibt unberührt. In der Garage schaltet man bei laufendem Turnier zwischen „Leiter-Bot“ und „Turnier-Bot“ um (`app.setzeBau` in `src/main.js`, Schalter `turnierBau` in `src/forschung.js`). Die Gegner kommen aus den Leiter-Stufen 8–14, 16–24, 26–34, 36–44, 46–54 und 56–72 – deren Energie-Budget reicht genau bis zur Grenze der Klasse. Jeder Sieg bringt Forschungspunkte wie ein Leitersieg auf der Klassen-Mitte, aber höchstens wie auf der eigenen Leiterstufe (K.-o.-Runden mehr als die Gruppe, der Turniersieg viermal obendrauf), eine Niederlage den Trostpreis der Leiter. Alte Spielstände: Helme wandern mit ihrem Preisbot in die neue Klasse, ein laufendes Turnier der alten Grade entfällt. Die eigenen Kämpfe laufen in der Arena (Gruppe und Finale in der Werkhalle, Achtel- und Halbfinale in der Grube, Viertelfinale im Sägewerk), alle anderen Paarungen werden nach Stärke ausgewürfelt. Der Stand bleibt im Spielstand – zwischendurch darf man in der Garage umbauen.

## Spielstand als Datei

Der Knopf „Spielstand“ in der Kopfzeile speichert den Stand als JSON-Datei (`roboterkampf-spielstand-stufe<N>-<Datum>.json`, Format `botschmiede-spielstand/1`) und lädt ihn wieder. Enthalten ist alles aus `botschmiede.spiel.v1`: Leiter, Forschung, Punkte, aktueller Bot, Hangar, Helme, Aufträge, laufendes Turnier. Balance-Werte und Ton-Einstellungen gehören nicht dazu. Beim Laden wird die Datei geprüft, nach Rückfrage ersetzt sie den jetzigen Stand, danach lädt die Seite neu (so laufen die Umstellungen alter Spielstände aus `spielLaden` mit).

## Versandfassung (ZIP zum Weitergeben)

```
cd werkzeug/versand
npm install
node baue.mjs
```

**Automatisch:** Nach jedem Merge in `main` baut GitHub das ZIP neu (`.github/workflows/versand.yml`) und legt es im Repo unter „Releases“ als „Versandfassung“ ab. Dort liegt immer nur die neueste Fassung; die vorige wird ersetzt.

**Von Hand:** Die Befehle oben erzeugen `versand/Roboterkampf-Arena/` und `versand/Roboterkampf-Arena.zip` (rund 77 MB, nicht im Repo). Empfänger entpacken das ZIP und öffnen „Spiel starten.html“ per Doppelklick – kein Server, keine Installation, kein Internet nötig. Der Spielstand liegt im Browser des Empfängers; weil der Browser ihn an den Speicherort des Ordners bindet, hilft beim Umziehen „Spielstand → Als Datei speichern“.

Unterschiede zur Entwicklerversion:

- **Kein Reiter „Balance (Dev)“, kein Entwicklermodus.** Das Bau-Skript setzt `BOTSCHMIEDE_VERSAND`, `src/main.js` blendet daraufhin den Reiter aus und lässt den Entwicklermodus aus. Balance-Werte sind dort also immer der Standard.
- **Eine Skript-Datei.** esbuild bündelt `src/`, three.js und Rapier in `spiel.js`, weil Browser von der Festplatte (`file://`) keine Module nachladen.
- **Ton als Skript-Dateien.** Von der Festplatte darf eine Seite nichts per `fetch()` holen. Musik und Geräusche liegen deshalb Base64-kodiert in `daten/…​.js`; ein kleiner Ersatz für `fetch()` lädt sie bei Bedarf nach. Gepackt wird alles, was unter `musik/` und `geraeusche/` im Repo liegt.
- Ohne Internet fehlen nur die Zierschriften der Tattoos (Google Fonts), sie erscheinen dann in einer Ersatzschrift.

## Web-Fassung (Netlify)

```
cd werkzeug/versand
npm install
node baue-web.mjs
```

Erzeugt `versand/web/` mit `index.html`, `spiel.js`, `styles.css` und Bildern, Musik, Geräuschen und Stimmen an ihren gewohnten Pfaden (rund 180 MB, nicht im Repo). Wie die ZIP-Fassung ohne Balance-Reiter und Entwicklermodus, aber ohne Base64-Umweg, weil die Seite über HTTP läuft.

- **Von Hand:** den Ordner `versand/web` auf https://app.netlify.com/drop ziehen.
- **Automatisch:** Netlify mit dem Repo verbinden; `netlify.toml` gibt Baubefehl und Ausgabeordner vor, jeder Push auf `main` geht dann online.
- **Passwort:** `netlify/edge-functions/passwort.js` fragt vor jeder Seite nach einem Passwort (Benutzername egal). Das Passwort steht nicht im Repo, sondern in Netlify als Umgebungsvariable `SPIEL_PASSWORT`; fehlt sie, bleibt die Seite gesperrt. Ändern: Variable in Netlify ändern und neu veröffentlichen.
