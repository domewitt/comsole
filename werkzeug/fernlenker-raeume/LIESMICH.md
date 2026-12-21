# Fernlenker 3.0: Zimmer als 3D-Modell (Pilot: Wohnzimmer)

Die Zimmer werden komplett per Python in Blender gebaut, ohne Bildtexturen. Stil: liebenswert wie in einem warmen
Animationsfilm über lebendige Spielzeuge (aber nichts nachgebaut, keine Figuren, Logos oder Gesichter): echte
Proportionen, aus Sicht eines 6-cm-Autos riesig; weiche, runde Formen, satte warme Farben, Abendsonne durchs Fenster
und viele kleine Dinge zum Entdecken.

| Datei | Inhalt |
|---|---|
| `raum.py` | Baut ein Zimmer aus den Daten, exportiert das GLB, rendert die Probebilder |
| `wohnzimmer.glb` | Exportmodell (ohne Strecken) |
| `wohnzimmer-ueberblick.png` | Puppenhaus-Ansicht schräg von oben, Wand Süd und Ost ausgeblendet, mit Strecken |
| `wohnzimmer-auto.png` | Blick aus 2 Einheiten (4 cm) Höhe über den Teppich zum Sofa, mit Sonnenfleck und Ringelsocke |
| `wohnzimmer-detail.png` | Couchtisch-Ecke mit Teetasse, Keks, Krümeln und Fernsehzeitung |

## Aufruf

```
BPY=/pfad/zum/python-mit-bpy     # Blender 5.x als Python-Modul (getestet mit bpy 5.3.1)
PYTHONDONTWRITEBYTECODE=1 $BPY raum.py wohnzimmer                 # Daten holen, bauen, GLB, drei Bilder
PYTHONDONTWRITEBYTECODE=1 $BPY raum.py wohnzimmer --ohne-render   # nur bauen, prüfen, exportieren (ca. 2 s)
PYTHONDONTWRITEBYTECODE=1 $BPY raum.py wohnzimmer --probe         # kleine Probebilder 800 × 450 (je 10–20 s)
PYTHONDONTWRITEBYTECODE=1 $BPY raum.py wohnzimmer --nur auto      # nur ein Bild (ueberblick | auto | detail)
PYTHONDONTWRITEBYTECODE=1 $BPY raum.py wohnzimmer --alte-daten    # exportiere.mjs nicht neu ausführen
PYTHONDONTWRITEBYTECODE=1 $BPY raum.py wohnzimmer --probe --kamera x,y,z,zx,zy,zz[,linse[,1]]
                                    # freie Prüfkamera in Spielkoordinaten (1 = Süd/Ost-Wand ausblenden)
```

Probebilder (`--probe`) landen im Scratchpad, nicht im Repo (Pfad in `main()`).
Zum Abstimmen des Lichts gibt es drei Umgebungsvariablen: `SONNE` (Stärke der Abendsonne, Standard 20),
`HIMMEL` (weiches Himmelslicht, Standard 0,45) und `RAUMLICHT` (Faktor für die Aufhellung von oben, Standard 1).

**Daten:** `raum.py` ruft zuerst `node werkzeug/fernlenker-zimmer/exportiere.mjs` auf und liest dann
`werkzeug/fernlenker-zimmer/vorschau/daten.json` (Eintrag mit der Zimmer-id): Größe, Decke, Möbel (x/z = Mitte,
b = Breite in x, t = Tiefe in z, h = Höhe der Oberseite, `art`, `details`, `ecken`) und Strecken (`pk` = Punkte
[x, z, y] der Mittellinie, `breite`, `tunnel`, `kies`, `turbos`). Nichts davon ist im Skript fest eingetragen:
Rückt jemand ein Möbel, wandert das Modell mit.

**Renderzeit** (4 CPU-Kerne, Cycles, 48 Samples, adaptiv, OpenImageDenoise, 1600 × 900):
Überblick etwa 1 Minute, Autoblick etwa 2½ Minuten, Detail (mit Tiefenschärfe) etwa 3 Minuten; alles zusammen
mit Bau und Export etwa 7 Minuten.

## Koordinaten und Maßstab

- 1 Blender-Einheit = 1 Spieleinheit = 2 cm.
- Gebaut wird in Spielkoordinaten (x rechts, y oben, z im Plan nach unten, (0, 0) = Ecke oben links).
  Beim Anlegen der Objekte wird nach Blender umgerechnet: Spiel (x, y, z) → Blender (x, −z, y).
  Der glTF-Export (+Y oben) ergibt damit **genau die Spielkoordinaten**; im Spiel ohne Drehung oder Skalierung einsetzen.
- Der Boden liegt bei y = 0 (Oberkante Parkett), das Zimmer reicht von x = 0 bis B und z = 0 bis T,
  die Wände sind 4 dick und liegen außerhalb dieses Bereichs.
- Jedes Möbel-Objekt hat seinen Ursprung bei (x, 0, z) des Möbels.

## Objektnamen im GLB

```
wohnzimmer            Wurzel (leer)
├─ boden              Eichenparkett
├─ wand_n             Wand bei z = 0 (mit Fenster, Vorhängen, Tür, Lichtschalter, Fußleiste)
├─ wand_w             Wand bei x = 0 (Fußleiste, Steckdose am Fernseher)
├─ wand_s             Wand bei z = T (Fußleiste, drei Bilderrahmen über dem Sofa, Steckdose)
├─ wand_o             Wand bei x = B (Fußleiste, Wanduhr über dem Esstisch)
├─ decke              Zimmerdecke bei y = decke
├─ <möbel-id>         je Möbel ein Objekt, Name = id aus den Daten (sofa, couchtisch, stuhl3, regal …),
│                     samt der Deko, die darauf liegt (Teetasse, Bücher, Plattenspieler …)
├─ kleinkram          verstreute Dinge auf dem Boden (Socke, Wollknäuel mit Faden, Krümel, Bauklötze, Murmel)
└─ kleinkram_tv       Kabel vom Fernsehboard zur Steckdose
```

Alles, was an einer Wand hängt, gehört zum Wandobjekt. So kann das Spiel eine Wand samt Bildern zur Kamera hin
ausblenden. Die Fußleiste ist 4 hoch und 0,9 tief.

Nicht im GLB: die Sammlung `strecken_vorschau` (Strecken nur für die Probebilder) und `kulisse` (Licht, Kamera,
Landschaft hinter dem Fenster).

## Budget

Ziel höchstens etwa 60 000 Dreiecke und 3 MB. Dreiecke und Größe werden bei jedem Lauf ausgegeben.
Die größten Posten sind die Pflanzen (Ficus etwa 400 Blätter), das Regal (Bücher) und die Polstermöbel.

| Zimmer | Dreiecke | GLB |
|---|---|---|
| wohnzimmer | 55 076 | 1,67 MB (82 Materialien, keine Texturen) |

## Materialien

Alles Principled/PBR, Farben als sRGB-Hex im Skript (`MAT`), korrekt nach linear umgerechnet. Gerendert mit AgX
„Punchy“. Einige Materialien haben für die Renderbilder ein prozedurales Muster: Parkett (Dielen und Maserung),
Holz (Maserung), Teppich (Rauten und Wollstruktur), Tapete (feine Streifen), Stoff/Strick/Weide (Struktur als Bump),
Wolldecke (Karo), Tischläufer (Streifen), Socke (Ringel). **Für den Export werden diese Muster abgeklemmt**
(`muster_fuer_export`): Im GLB steht nur die schlichte Grundfarbe. Der Teppich behält trotzdem Rand, Band und
Mittelfeld, weil das echte Flächen mit eigenen Materialien sind. Doppelseitig (glTF `doubleSided`) sind Blätter,
Vorhänge, Lampenschirm, Wolldecke und Glas; `Glas` ist halbdurchsichtig (Alpha 0,12).
Leuchtend (Emission): `Schirm`, `Gluehen` (Stehlampe), `Bildschirm` (Fernseher, schwach), `Gruen` (Konsolen-LED).

## Fahrflächen

- Oberseiten, auf denen Strecken liegen (Tischplatten, Sofa-Sitz, Armlehnen, Kommode, Lowboard, Regalböden,
  Fensterbank, Stuhlsitze), liegen genau auf der Höhe h aus den Daten und sind eben (Deckfläche flach, nur die
  Kanten sind gerundet).
- Unter Möbeln der Art `tisch` ist nur an den Ecken ein Bein (die Zarge bleibt oben). Fährt eine Strecke genau
  dort, wo ein Bein stünde, rückt das Bein ein Stück ein (`bein_platz`).
- Deko wird nur dort hingestellt, wo keine Strecke fährt (`Zimmer.frei`): Kissen, Teetasse, Konsole,
  Fernbedienung, Plattenspieler, Bücher je Regalfach, Monstera-Blätter, Pampasgras usw.
- `pruefe()` schießt nach jedem Bau Strahlen auf das fertige Modell und meldet (1) Stellen, an denen eine Strecke auf
  einem Möbel liegt, die Oberfläche aber nicht auf h ist, und (2) Stellen, an denen etwas in den Fahrraum
  (4 Einheiten über der Fahrbahn) ragt.
- Sofa: Fährt eine Strecke quer über die Fuge zwischen zwei Sitzpolstern, werden die beiden zu einem durchgehenden
  Polster (oben bündig); die Fuge bleibt nur als flache Paspel (0,03 hoch) sichtbar. Befahrene Armlehnen bekommen
  eine schmale Kantenrundung, damit die Oberseite bis nah an den Rand auf h liegt.

## Bau-Bibliothek

Zuordnung über `BAUPLAN` (Regex auf id + name, Reihenfolge zählt), sonst Rückfall über die Art
(`tisch` → Tisch mit vier Beinen, `flach` → Teppich, sonst weicher Klotz). Vorhanden:
Armlehne, Sofa-Rückenlehne, Sofa (Sitz mit Polstern und Zierkissen), Sessel (Ohrensessel mit Wolldecke), Couchtisch,
Esstisch (gedrechselte Beine, Läufer, Obstschale), Stuhl, Sitzfensterbank mit Heizkörper, Monstera, Ficus,
Stehlampe, Pouf, Lowboard, Fernseher, Kommode, Teppich, Bücherregal, Korb, Bodenvase mit Pampasgras.
Ausrichtung: Lehnen und Fronten richten sich nach den Details („Lehne zur Wand / zum Raum / zum Essplatz“),
sonst nach dem nächsten Tisch oder der nächsten Wand. Regalfächer kommen aus „Fächer auf 15 / 30 / …“.

Gemeinsame Kleinteile (für alle Zimmer nutzbar):
`socke()` (Ringelsocke auf der Seite liegend: Bündchen mit Öffnung, weich geknickter Schaft, Fersentasche, Fuß,
runde Spitze; Ringel als echte Farbringe, also auch im GLB), `kruemel()` / `kruemel_streuen()` (weiche,
unregelmäßige Gebäckkrümel, viele kleine, wenige große), `keks()` (angebissener Keks mit Schokostückchen),
`blatt_monstera()` (gewölbtes Herzblatt mit Schlitzen und erhabener Mittelrippe), `blatt_ficus()` (kleines,
gefaltetes, glänzendes Blatt), `teetasse()` (Henkel jetzt ohne Knick). `Teil.weich(flächen)` schattiert wenige
Flächen trotzdem rund (über dem Kantenwinkel), `Teil.rohr(..., seite=…)` hält den Querschnitt bei Bögen in einer
senkrechten Ebene ruhig. Der Couchtisch hat eine echte Öffnung mit Glasplatte (`GlasTisch`) im Falz, man sieht hindurch.
Autoblick: `sonnenfleck_blick()` rückt die Linse ein Stück zurück, bis ein Sonnenfleck auf dem Boden im Bild liegt
(Strahlen zur Sonne); eine Ansicht kann `sonne=` (Faktor für die Sonne) tragen wie `raum=`.

Für die anderen Zimmer (Küche, Spielzimmer, Bad, Garten) fehlen noch eigene Bau-Funktionen (Arbeitsplatte, Herd,
Bett, Badewanne, Waschtisch, Spielzeugkiste, Beet, Teich …); sie fallen bis dahin auf weiche Klötze zurück.

## Was noch fehlt

- **Vorberechnetes Licht:** Im Spiel sieht das Modell ohne Licht-Textur flacher aus als in den Renderbildern.
  Später: UV-Abwicklung (Lightmap-UV) und Cycles-Bake von Licht und Schatten in eine Textur (Abendsonne,
  weiche Kontaktschatten unter den Möbeln), dazu evtl. eine kleine Farbtextur für Parkett und Teppich.
- Die Muster (Parkett, Tapete, Teppich-Rauten) gibt es nur im Render; im Spiel bräuchte es dafür kleine Kacheltexturen.
- Der Sonnenfleck im Autoblick ist wegen der flachen Linse nur ein Lichtstreifen; die Strecken (Sofa-Ring-Brücke,
  Esstisch-Berg auf der Fensterbank) werfen viel Schatten, daher gibt es keinen großen Fleck vor dem Sofa.
- Die Monstera hat Schlitze, aber keine Löcher an der Mittelrippe; Pampasgras ist eine geschlossene Rispe (keine
  einzelnen Fasern).
- Bauteile für die anderen vier Zimmer (siehe oben).

## Wohnzimmer: Deko und Leben (`bau_wohnzimmer.py`)

Die Möbel kommen weiter aus `raum.py`. `bau_wohnzimmer.py` ersetzt oder umhüllt Fernseher (Abendfilm mit ziehendem Boot),
Kommode (Plattenspieler mit eigenem Drehteller), Regal (Nischen, `NISCHEN`), Monstera und Ficus (Laub als eigenes Teil),
Vorhänge, Fußleiste und Ostwand (Durchbruch fürs Mauseloch) sowie `kleinkram`. Alles Weitere steht in `leben_und_deko(z)`.

- **Plätze** werden gesucht, nicht eingetragen: `frei_stelle` (Boden), `am_rand` (neben einer Strecke), `ostwand_frei`,
  `nordwand_plaetze`. Belegtes steht in `z.kram`, Kiesbetten sperrt `kies_sperren`. „Deko: kein Platz“ in der Ausgabe heißt: Ding entfällt.
- **`with sparsam():`** begrenzt Segmente nach Größe des Bauteils. Ohne das wären es über 200 000 Dreiecke.
- **Ausblick** hinter dem Fenster ist ein flaches Schaubild (Kind von `wand_n`) und wirft im Blender-Bild keinen Schatten.
- `hash()` ist hier fest (crc32), sonst sähe der Ficus bei jedem Bau anders aus.
- `Messing` und `Gold` haben wenig Metall: reines Metall wird ohne Umgebungsbild schwarz.

| Zimmer | Dreiecke | lebendige Teile | GLB |
|---|---|---|---|
| wohnzimmer mit Deko | 129 939 | 93 | 4,0 MB roh |

**Zu entdecken** (x, z; Orte aus der Bau-Ausgabe, sie wandern mit den Daten):

| Was | Ort | gut zu sehen von |
|---|---|---|
| Mauseloch mit warmem Zimmer (Schachtelbett, Garnrollentisch, Käse) | 380, 92 | Stuhlbein-Kart |
| Modelleisenbahn mit Mäuse-Bahnsteig, der Zug bringt Käse und Kekskrümel | 367, 92 | Stuhlbein-Kart |
| Puppenstube mit Licht im untersten Regalfach | 372, 237 | Esstisch-Berg (Schnecke) |
| Mini-Baustelle: Bagger, Hütchen, Blinklicht | 9, 210 | Sofa-Ring |
| Ameisenstraße vom Kuchenkrümel zum Blatt | 282, 95 | Stuhlbein-Kart |
| Marienkäfer-Rennen auf Kreidebahnen mit Zielbogen | 232, 150 | Stuhlbein-Kart, Teppich-Oval |
| Buchzelt mit Laterne und Lagerfeuer | 264, 158 | Stuhlbein-Kart |
| Dominoreihe, fällt beim Vorbeifahren und steht wieder auf | 148, 199 | Teppich-Oval |
| Schatzkiste hinter der Monstera | 352, 44 | Stuhlbein-Kart |
| Untertassen-Hafen mit Papierschiffchen | 313, 37 | Stuhlbein-Kart |
| Fingerhut-Garten | 334, 179 | Stuhlbein-Kart |
| Schlafende Katze, die Schwanzspitze zuckt | 97, 248 | Sofa-Ring |
| Vogel auf dem Ast, Ballon und Dorf vor dem Fenster | 285, −8 | Esstisch-Berg |
| Buddelschiff auf dem Kaminsims, Schneekugel (Regal, Fach 30), Spinne am Regal | 166, 7 · 367, 248 · 360, 277 | Fernsehabend, Esstisch-Berg |
| Verlorenes unter Sofa, Kommode und Fernsehboard (Münzen, Fernbedienung, Staubmäuse) | – | Teppich-Oval |

Noch schwach: Lebendige Teile an einer Wand bleiben stehen, wenn das Spiel die Wand ausblendet (siehe `zimmer.js`); sehr
nah betrachtet zeigen kleine Dinge (Münzen, Becher, Kerzen) Ecken im Umriss.

## Garten (`bau_garten.py`)

Ein Stück Garten hinterm Haus als Diorama-Ausschnitt, später Sommernachmittag: tiefe, warme Sonne von Westen (links),
Himmel von Pfirsich am Horizont bis Hellblau, Bäume als weiche Kugeln hinter Hecke und Zaun (nur im Bild).
`bau_garten.py` ersetzt `huelle`, `wanddeko`, `kleinkram`, `buehne`, `sichtbar`, `auto_kamera` und `ansichten` und hängt
eigene Bau-Funktionen vorn in `BAUPLAN` ein. `raum.py` ist unverändert. Bilder: `garten-ueberblick.png`
(Süd- und Ostzaun ausgeblendet), `garten-auto.png` (vom Rasen aufs Gerätehaus, Regentonne in der Spirale, Hauswand,
Hochbeet, Vogeltränke), `garten-detail.png` (Hochbeet: Kopfsalat mit Marienkäfer, Kohlrabi).

```
garten
├─ boden        Rasen (Mähstreifen nur im Render) mit Loch für den Teich, Grasbüschel nur dort, wo keine Strecke
│               fährt, Kiesstreifen an der Hauswand, Diorama-Schnitt (Grasnarbe, Erde, Steine) bis y = −14
├─ wand_n       Hauswand bei z < 0: Putz, Steinsockel, Terrassentür hinter dem Gartentisch, Fenster mit Läden,
│               Geranienkasten, Außenlampe, Wasserhahn, Dachüberstand mit Ziegeln und Rinne
├─ wand_w       geschnittene Hecke bei x < 0
├─ wand_s       weißer Staketenzaun bei z > T, Sonnenblumen dahinter
├─ wand_o       weißer Staketenzaun bei x > B
├─ terrasse     Lärchendeck (Dielen im Render), Schattenfuge, Stufe vorn nur wo frei, Fußmatte; rückt eine Seite ein
│               Stück zurück, wenn eine Bodenstrecke knapp in den Grundriss ragt
├─ tisch        Teaktisch mit Lattenplatte, Glaskrug Limonade, zwei Gläser, Schale Erdbeeren (wo frei)
├─ stuhl1…4     Teak-Klappstühle: Lattensitz auf h, X-Beine; fährt unter einer Seite die Kartbahn, stehen dort zwei
│               gerade Beine, deren Füße von der Fahrbahn wegrücken
├─ kuebel       Terrakotta-Kübel mit Oleander
├─ regentonne   grün, Messinghahn, Kupfer-Fallrohr vom Gerätehaus durch das Auge der Spirale
├─ haus         schwedenrotes Gerätehaus, Satteldach, Z-Tür, Fenster mit Geranien, Vogelhäuschen, Rechen und Spaten
├─ plattenweg   Gehwegplatten in Splitt
├─ hochbeet     Lärchenbohlen, Erde bündig auf h, Salat, Kohlrabi, Ringelblumen
├─ kraeuterspirale  Natursteinkern mit Rosmarin, am Fuß Thymian, Schnittlauch, Salbei
├─ teich        Folienteich (Umriss aus b, t, ecken), Kieselrand bis h, Wasser bei y = −1,1, Seerosen, Schilf, Rohrkolben
├─ vogeltraenke Sandstein, Wasser, Kiesel, Feder
└─ kleinkram    Zinkgießkanne, Gartenschlauch vom Wasserhahn, Blumentöpfe (einer umgekippt), Gänseblümchen, Kiesel,
                Marienkäfer, Gartenclogs, Lavendel
```

Die Kiesbetten der Strecken zeigt die Vorschau als Kiesfläche (Material `Kies` mit Kieselmuster), im GLB sind sie nicht
enthalten. Licht abstimmen wie beim Wohnzimmer über `SONNE` (Standard 6) und `HIMMEL` (Standard 0,9).

### Deko und Leben im Garten

Abschnitt „Deko und Leben“ am Ende von `bau_garten.py`: Materialien, Platzsuche, Bau-Helfer, Pflanzen, Tiere, Dinge, Szenen,
`leben_und_deko(z)`. `garten_plan` vergibt die großen Plätze, bevor Gras gesät wird; danach sucht jede Szene ihren Platz mit
`such_platz` (Rasen) oder `such_oben` (Terrasse, Stühle, Hochbeet) ab einem Wunschort neben einem Möbel. Kiesbetten gelten über
`kies_merken` als belegt. `Lokal(t, ort, dreh)` baut ein Ding um den Nullpunkt und stellt es danach hin, `flugbahn` legt Bahnen
von Blüte zu Blüte (`z.blueten`) und hebt sie über alle Fahrbahnen. `GARTEN_DEBUG=1` nennt alle Plätze und lebendigen Teile.

- **Pflanzen:** Kletterrose am Spalier und über der Terrassentür, Efeu an Haus und Zaun, Zaunwinden in der Hecke, Farne,
  Funkien, Fingerhut, Hortensien, Mohn, Margeriten, Kornblumen, Schwertlilien im Teich, Tomaten, Kürbis, Buchskugel.
- **Teich:** Papierboot, Springbrunnen, zwei Schwimmkerzen, zwei Koi, Kaulquappen, Laich, Frosch, Angelsteg, Libelle.
- **Licht:** Lichterkette (drei Gruppen), Außenlampe, Fenster, Solarleuchten, Laternen, Feuerschale, Zwergenhaus, Mauseloch,
  Lichtpilze, Warnlicht, Radio, Schwimmkerzen, Leuchtkäfer.
- **Reagiert auf Autos:** Vögel fliegen auf, Eichelmännchen springen, Maulwurf pustet Erde, Frosch hüpft, Regenwurm und Korken
  ducken sich, Solarleuchten und Lichtpilze werden heller, Wasserball rollt, Klotzturm, Boot, Pilze und Blumen wackeln.

Zu entdecken (x, z; ohne Angabe am Boden, * = von einer Strecke aus zu sehen):

| Was | Wo |
|---|---|
| Zwergenhaus im Baumstumpf mit Licht, Rauch, Leiter und Pilztisch auf dem Dach * | 151, 178 |
| Ameisenstraße von den Krümeln der Picknickdecke zum Ameisenhügel * | 83, 171 → 48, 185 |
| Schneckenrennen mit Start- und Zieltor, die Schnecken kriechen wirklich * | 115, 264 |
| Eichelmännchen auf der Brettchen-Tribüne * | 167, 264 |
| Hexenring mit leuchtenden Pilzen * | 57, 262 |
| Mini-Baustelle am Maulwurfshügel mit Kran, Schubkarre und Warnlicht * | 242, 229 |
| Schlafender Igel in seinem Laubhaus * | 9, 210 |
| Mauseloch im Haussockel mit Tisch, Stuhl und Bild, davor Fußmatte und Käse * | 246, 2 |
| Angelsteg aus Eisstielen, der Korken wippt * | 83, 223 (Teich) |
| Vogelnest mit drei Eiern auf der Buchskugel * | 213, 203 (Höhe 11) |
| Schatzkiste mit Goldtalern | 305, 278 |
| Regenwurm im Hochbeet * | 348, 161 (Höhe 36) |
| Spinnennetz mit Tautropfen am Ostzaun * | 383, 171 (Höhe 43) |
| Katze schläft auf dem Gartenstuhl | 115, 19 (Höhe 32) |
| Bauklotzturm und Murmeln unter dem Gartentisch * | 111, 45 (Höhe 8) |
| Kreidebilder auf dem Plattenweg * | 222–302, 104 |
| Flaschenpost im Gras | östlich vom Teich |

### Deko und Leben im Garten

Abschnitt „Deko und Leben“ am Ende von `bau_garten.py`: Materialien, Platzsuche, Bau-Helfer, Pflanzen, Tiere, Dinge, Szenen,
`leben_und_deko(z)`. `garten_plan` vergibt die großen Plätze, bevor Gras gesät wird; danach sucht jede Szene ihren Platz mit
`such_platz` (Rasen) oder `such_oben` (Terrasse, Stühle, Hochbeet) ab einem Wunschort neben einem Möbel. Kiesbetten gelten über
`kies_merken` als belegt. `Lokal(t, ort, dreh)` baut ein Ding um den Nullpunkt und stellt es danach hin, `flugbahn` legt Bahnen
von Blüte zu Blüte (`z.blueten`) und hebt sie über alle Fahrbahnen. `GARTEN_DEBUG=1` nennt alle Plätze und lebendigen Teile.

- **Pflanzen:** Kletterrose am Spalier und über der Terrassentür, Efeu an Haus und Zaun, Zaunwinden in der Hecke, Farne,
  Funkien, Fingerhut, Hortensien, Mohn, Margeriten, Kornblumen, Schwertlilien im Teich, Tomaten, Kürbis, Buchskugel.
- **Teich:** Papierboot, Springbrunnen, zwei Schwimmkerzen, zwei Koi, Kaulquappen, Laich, Frosch, Angelsteg, Libelle.
- **Licht:** Lichterkette (drei Gruppen), Außenlampe, Fenster, Solarleuchten, Laternen, Feuerschale, Zwergenhaus, Mauseloch,
  Lichtpilze, Warnlicht, Radio, Schwimmkerzen, Leuchtkäfer.
- **Reagiert auf Autos:** Vögel fliegen auf, Eichelmännchen springen, Maulwurf pustet Erde, Frosch hüpft, Regenwurm und Korken
  ducken sich, Solarleuchten und Lichtpilze werden heller, Wasserball rollt, Klotzturm, Boot, Pilze und Blumen wackeln.

Zu entdecken (x, z; ohne Angabe am Boden, * = von einer Strecke aus zu sehen):

| Was | Wo |
|---|---|
| Zwergenhaus im Baumstumpf mit Licht, Rauch, Leiter und Pilztisch auf dem Dach * | 151, 178 |
| Ameisenstraße von den Krümeln der Picknickdecke zum Ameisenhügel * | 83, 171 → 48, 185 |
| Schneckenrennen mit Start- und Zieltor, die Schnecken kriechen wirklich * | 115, 264 |
| Eichelmännchen auf der Brettchen-Tribüne * | 167, 264 |
| Hexenring mit leuchtenden Pilzen * | 57, 262 |
| Mini-Baustelle am Maulwurfshügel mit Kran, Schubkarre und Warnlicht * | 242, 229 |
| Schlafender Igel in seinem Laubhaus * | 9, 210 |
| Mauseloch im Haussockel mit Tisch, Stuhl und Bild, davor Fußmatte und Käse | 246, 2 |
| Angelsteg aus Eisstielen, der Korken wippt * | 83, 223 (Teich) |
| Vogelnest mit drei Eiern auf der Buchskugel * | 213, 203 (Höhe 11) |
| Schatzkiste mit Goldtalern | 305, 278 |
| Regenwurm im Hochbeet * | 348, 161 (Höhe 36) |
| Spinnennetz mit Tautropfen am Ostzaun * | 383, 171 (Höhe 43) |
| Katze schläft auf dem Gartenstuhl | 115, 19 (Höhe 32) |
| Bauklotzturm und Murmeln unter dem Gartentisch * | 111, 45 (Höhe 8) |
| Kreidebilder auf dem Plattenweg * | 222–302, 104 |
| Flaschenpost im Gras | östlich vom Teich |

### Deko und Leben im Garten

Abschnitt „Deko und Leben“ am Ende von `bau_garten.py`: Materialien, Platzsuche, Bau-Helfer, Pflanzen, Tiere, Dinge, Szenen,
`leben_und_deko(z)`. `garten_plan` vergibt die großen Plätze, bevor Gras gesät wird; danach sucht jede Szene ihren Platz mit
`such_platz` (Rasen) oder `such_oben` (Terrasse, Stühle, Hochbeet) ab einem Wunschort neben einem Möbel. Kiesbetten gelten über
`kies_merken` als belegt. `Lokal(t, ort, dreh)` baut ein Ding um den Nullpunkt und stellt es danach hin, `flugbahn` legt Bahnen
von Blüte zu Blüte (`z.blueten`) und hebt sie über alle Fahrbahnen. `GARTEN_DEBUG=1` nennt alle Plätze und lebendigen Teile.

- **Pflanzen:** Kletterrose am Spalier und über der Terrassentür, Efeu an Haus und Zaun, Zaunwinden in der Hecke, Farne,
  Funkien, Fingerhut, Hortensien, Mohn, Margeriten, Kornblumen, Schwertlilien im Teich, Tomaten, Kürbis, Buchskugel.
- **Teich:** Papierboot, Springbrunnen, zwei Schwimmkerzen, zwei Koi, Kaulquappen, Laich, Frosch, Angelsteg, Libelle.
- **Licht:** Lichterkette (drei Gruppen), Außenlampe, Fenster, Solarleuchten, Laternen, Feuerschale, Zwergenhaus, Mauseloch,
  Lichtpilze, Warnlicht, Radio, Schwimmkerzen, Leuchtkäfer.
- **Reagiert auf Autos:** Vögel fliegen auf, Eichelmännchen springen, Maulwurf pustet Erde, Frosch hüpft, Regenwurm und Korken
  ducken sich, Solarleuchten und Lichtpilze werden heller, Wasserball rollt, Klotzturm, Boot, Pilze und Blumen wackeln.

Zu entdecken (x, z; ohne Angabe am Boden, * = von einer Strecke aus zu sehen):

| Was | Wo |
|---|---|
| Zwergenhaus im Baumstumpf mit Licht, Rauch, Leiter und Pilztisch auf dem Dach * | 151, 178 |
| Ameisenstraße von den Krümeln der Picknickdecke zum Ameisenhügel * | 83, 171 → 48, 185 |
| Schneckenrennen mit Start- und Zieltor, die Schnecken kriechen wirklich * | 115, 264 |
| Eichelmännchen auf der Brettchen-Tribüne * | 167, 264 |
| Hexenring mit leuchtenden Pilzen * | 57, 262 |
| Mini-Baustelle am Maulwurfshügel mit Kran, Schubkarre und Warnlicht * | 242, 229 |
| Schlafender Igel in seinem Laubhaus * | 9, 210 |
| Mauseloch im Haussockel mit Tisch, Stuhl und Bild, davor Fußmatte und Käse | 246, 2 |
| Angelsteg aus Eisstielen, der Korken wippt * | 83, 223 (Teich) |
| Vogelnest mit drei Eiern auf der Buchskugel * | 213, 203 (Höhe 11) |
| Schatzkiste mit Goldtalern | 305, 278 |
| Regenwurm im Hochbeet * | 348, 161 (Höhe 36) |
| Spinnennetz mit Tautropfen am Ostzaun * | 383, 171 (Höhe 43) |
| Katze schläft auf dem Gartenstuhl | 115, 19 (Höhe 32) |
| Bauklotzturm und Murmeln unter dem Gartentisch * | 111, 45 (Höhe 8) |
| Kreidebilder auf dem Plattenweg * | 222–302, 104 |
| Flaschenpost im Gras | östlich vom Teich |

### Deko und Leben im Garten

Abschnitt „Deko und Leben“ am Ende von `bau_garten.py`: Materialien, Platzsuche, Bau-Helfer, Pflanzen, Tiere, Dinge, Szenen,
`leben_und_deko(z)`. `garten_plan` vergibt die großen Plätze, bevor Gras gesät wird; danach sucht jede Szene ihren Platz mit
`such_platz` (Rasen) oder `such_oben` (Terrasse, Stühle, Hochbeet) ab einem Wunschort neben einem Möbel. Kiesbetten gelten über
`kies_merken` als belegt. `Lokal(t, ort, dreh)` baut ein Ding um den Nullpunkt und stellt es danach hin, `flugbahn` legt Bahnen
von Blüte zu Blüte (`z.blueten`) und hebt sie über alle Fahrbahnen. `GARTEN_DEBUG=1` nennt alle Plätze und lebendigen Teile.

- **Pflanzen:** Kletterrose am Spalier und über der Terrassentür, Efeu an Haus und Zaun, Zaunwinden in der Hecke, Farne,
  Funkien, Fingerhut, Hortensien, Mohn, Margeriten, Kornblumen, Schwertlilien im Teich, Tomaten, Kürbis, Buchskugel.
- **Teich:** Papierboot, Springbrunnen, zwei Schwimmkerzen, zwei Koi, Kaulquappen, Laich, Frosch, Angelsteg, Libelle.
- **Licht:** Lichterkette (drei Gruppen), Außenlampe, Fenster, Solarleuchten, Laternen, Feuerschale, Zwergenhaus, Mauseloch,
  Lichtpilze, Warnlicht, Radio, Schwimmkerzen, Leuchtkäfer.
- **Reagiert auf Autos:** Vögel fliegen auf, Eichelmännchen springen, Maulwurf pustet Erde, Frosch hüpft, Regenwurm und Korken
  ducken sich, Solarleuchten und Lichtpilze werden heller, Wasserball rollt, Klotzturm, Boot, Pilze und Blumen wackeln.

Zu entdecken (x, z; ohne Angabe am Boden, * = von einer Strecke aus zu sehen):

| Was | Wo |
|---|---|
| Zwergenhaus im Baumstumpf mit Licht, Rauch, Leiter und Pilztisch auf dem Dach * | 151, 178 |
| Ameisenstraße von den Krümeln der Picknickdecke zum Ameisenhügel * | 83, 171 → 48, 185 |
| Schneckenrennen mit Start- und Zieltor, die Schnecken kriechen wirklich * | 115, 264 |
| Eichelmännchen auf der Brettchen-Tribüne * | 167, 264 |
| Hexenring mit leuchtenden Pilzen * | 57, 262 |
| Mini-Baustelle am Maulwurfshügel mit Kran, Schubkarre und Warnlicht * | 242, 229 |
| Schlafender Igel in seinem Laubhaus * | 9, 210 |
| Mauseloch im Haussockel mit Tisch, Stuhl und Bild, davor Fußmatte und Käse | 246, 2 |
| Angelsteg aus Eisstielen, der Korken wippt * | 83, 223 (Teich) |
| Vogelnest mit drei Eiern auf der Buchskugel * | 213, 203 (Höhe 11) |
| Schatzkiste mit Goldtalern | 305, 278 |
| Regenwurm im Hochbeet * | 348, 161 (Höhe 36) |
| Spinnennetz mit Tautropfen am Ostzaun * | 383, 171 (Höhe 43) |
| Katze schläft auf dem Gartenstuhl | 115, 19 (Höhe 32) |
| Bauklotzturm und Murmeln unter dem Gartentisch * | 111, 45 (Höhe 8) |
| Kreidebilder auf dem Plattenweg * | 222–302, 104 |
| Flaschenpost im Gras | östlich vom Teich |

| Zimmer | Dreiecke | GLB |
|---|---|---|
| garten | 129 948 | 4,3 MB (keine Texturen), 89 lebendige Teile |

Noch schwach: Der Steg deckt den Teich in der Mitte weiter ab; die Blütenblätter sind aus der Nähe kantig (Dreiecksbudget);
die Hecke ist ein Block mit einzelnen Blättern; aufgeflogene Vögel stehen mit angelegten Flügeln in der Luft.

## Badezimmer (`bau_bad.py`)

Frisch geputztes Bad am Morgen: weiches, warmes Licht durch ein Milchglasfenster über der Wanne, aquafarbene Metro-Fliesen
bis Brusthöhe mit Korallenfries, darüber cremefarbene Wand. `bau_bad.py` ersetzt `material` (Zusätze `tr`, `ior`, `sss`,
`schattenfrei`), `muster` (Fliesen, Frottee, Flausch, Schwamm, Schaum, beschlagener Spiegel), `exportiere` (schattenfreies
Milchglas wird für den Export auf reines Principled umgehängt), `huelle`, `wanddeko`, `kleinkram`, `auto_kamera`, `buehne`
und `ansichten` und hängt eigene Bau-Funktionen vorn in `BAUPLAN` ein. `raum.py` ist unverändert. Bilder:
`bad-ueberblick.png` (Süd-, Westwand und Decke ausgeblendet), `bad-auto.png` (auf Randhöhe über der Wanne: Schaumberge,
Spielzeugboot, Handtuchbogen über dem Tunnel, Fenster), `bad-detail.png` (Waschtisch: Aufsatzbecken, Zahnputzbecher,
Seifenspender, Zahnpasta, Seifenschale, beschlagener Spiegel mit frei gewischter Stelle).

```
bad
├─ boden        große Bodenfliesen 15 × 15 (Fugen nur im Render)
├─ wand_n/o/s/w Metro-Fliesen bis 62 (in der Dusche bis 112), Korallenfries, Farbe darüber; Milchglasfenster über der
│               Wanne mit gefliester Bank (Pflanze, Muschel, Windlicht), Tür an freier Wandstelle, Spiegel mit
│               Teakrahmen und Lichtleiste über dem Waschtisch, Spülplatte, Papierhalter, Wandbord, Haken mit Handtuch
├─ wanne        Einbauwanne mit breitem, ebenem Cremefliesen-Rand auf h (Öffnung aus dem Oval berechnet), Wasser,
│               Schaumberge aus Blasen, Spielzeugboot (Bullaugen als Chromringe), Handtuch als Bogen über dem Tunnel
├─ klo          Wand-WC, Deckel oben auf h
├─ korb         Weidenkorb mit schrägem Deckel, Handtuchzipfel
├─ regal        Holzregal, Böden aus „Fächer bei“, gerollte und gefaltete Handtücher, Badekugeln, Pflanze
├─ waschtisch   Marmorplatte auf h über Holzunterschrank, Aufsatzbecken wo frei, Wandarmaturen, Kleinkram, Gästetuch;
│               unter der Platte bleibt die Kartbahn frei
├─ hocker       runder Holzhocker mit gefalteten Handtüchern und Seife
├─ heizung      Handtuchheizkörper mit Badetuch
├─ matte        Hochflor-Badematte, 0,3 dick (statt h = 1: über ihr fahren Strecken auf y = 0)
├─ dusche       Duschfläche 0,15 (bündig, aus demselben Grund), Rinne, Glaswand an freier Stelle, Regenbrause,
│               Glasbord mit Flaschen ohne Schrift, Schaumwolke
├─ kleinkram    Badelatschen, Stapelbecher, Ersatzrollen, Klobürste, Schwamm, Pfützen, Wassertropfen auf Boden und Fliesen
├─ deko_…       unbewegte Deko in Sammel-Teilen (deko_boden, deko_wanne, deko_waschtisch, deko_pflanzen, deko_nass)
└─ …            94 lebendige Dinge (Teile mit `leben` und Knoten), siehe unten
```

Badesalz/Schaumpolster (Kiesbetten) zeigt die Vorschau in Rosa (`Kies` überschrieben). Licht abstimmen über `FENSTER`
(Standard 6e5), `SONNE` (10), `SONNE_WINKEL` (10), `SPIEGELLICHT`, `HIMMEL` (0,55); Kameras zum Testen über
`BAD_UEBERBLICK`, `BAD_AUTO`, `BAD_DETAIL` (`x,y,z,zx,zy,zz[,linse]`) und `BAD_AUS`.

### Deko und Leben

Der Abschnitt „Deko und Leben“ in `bau_bad.py`: Materialien → Formhelfer (`blatt`, `wedel`, `topf`, `kerze`, `glas_mit`, `papierboot`,
`platte`, `gestellt` …) → Dinge (`deko_…`, `pf_…`) → `plaene()` vergibt die Plätze (große Szenen zuerst, Wunschort aus der Lage der Möbel,
dann über `stelle()` der nächste freie) → `leben_und_deko()` stellt alles auf. Kiesbetten zählen für `z.frei()` mit. Alles, was an einer Wand
hängt, landet im Wandobjekt und verschwindet mit ihm; die Südwand hat für das Mauseloch eine echte Öffnung. Meldet der Lauf
„Deko: kein Platz für …“, ist nach einer Streckenänderung für eine Szene kein Platz mehr, sie fehlt dann einfach.

- **Bewegt:** Segelboot, Badeente, U-Boot mit Schraube, zwei Schauminseln, Papierboot-Regatta, Wäscheständer (Socken, Shirt, Hose, Strandtuch),
  Waschtrommel, Badradio mit Noten, Ventilator, Leuchtturmstrahl, Mobile, Uhr, drei Fische und Wasserpflanzen, Waschstraßen-Bürsten, Minikran,
  Schmetterling, Libelle, Spinne, Hängeampeln, Palmen, Farn, Monstera, atmende Katze, Dampf, Tropfen, Seifenblasen, Staub im Fensterlicht.
- **Leuchtet:** zwei Lichterketten, Kerzen (drei Gruppen auf der Wanne, Wandbord, Fensterbank, Banklaterne), Salzlampe, Leuchtturm, Aquarium,
  Nachtlicht-Muschel, Lagerfeuer-Teelicht, Mauselampe, Radio, Waschmaschine, Zahnbürste, Baustellen- und Waschstraßenlicht.
- **Reagiert auf Autos (33):** Schatztruhe klappt auf, Badekugel-Publikum, Entenkinder und Badeente hüpfen, Waagenzeiger schlägt aus, Föhn rüttelt,
  Windrad dreht durch, Fähnchen, Boje, Wäsche, Kranhaken, Zielband, Flaschenpost, Katzenschwanz, Farn, Palmen, Radio …

**Zum Entdecken** (Lage x, z; * = von einer Strecke aus zu sehen):

| Ort | Was |
|---|---|
| 272, 300 * | Mauseloch im Fliesensockel: Licht, Bett aus Streichholzschachtel, Garnrollentisch, davor Wäscheleine mit winzigen Socken |
| 86, 247 * | Insel auf der Seifenschale mit Palme und Schatztruhe, die aufklappt |
| 6, 122 * | Mini-Baustelle: eine Fliese fehlt, Gerüst aus Streichhölzern, Zuckerwürfel als Ziegel, Kran aus Zahnstochern |
| 52, 134 * | Schneckenrennen mit Kreidebahn, Zieltor und Salatblatt als Preis |
| 152, 85 * | Lager am Wannenfuß: Waschlappen-Zelt auf Zahnbürsten, Teelicht als Feuer, Wattestäbchen als Spieß |
| 265, 109 * | Papierboot-Regatta in der Pfütze, ein Boot ist gestrandet |
| 166, 235 * | Waschstraße aus Schwämmen, zwei Spielzeugautos stehen Schlange |
| 280, 57 * | Leuchtturm im Auge der Spirale |
| 38, 215 * | Flaschenpost im Sand |
| 87, 193 * | getigerte Katze schläft auf dem Handtuch |
| 280, 21 | die verschwundene Ringelsocke klemmt zwischen Wäschekorb und Waschmaschine (auf der Leine hängt nur eine) |
| 368, 185 * | im Waschbecken segelt eine Walnussschale unter dem tropfenden Hahn; daneben glitzert ein vergessener Ring (365, 156) |
| 378, 135 * | in den Spiegelbeschlag gemalt: Boot, Wellen und Sonne |
| 373, 8 | Spinnennetz mit Tautropfen über dem Regal, die Spinne seilt sich ab |
| Kiesbetten * | umgekippte Badesalzgläser: daher kommt das Salz in den Auslaufzonen |

Lichthöfe (`schein`) an Wänden bleiben klein (höchstens etwa 13), sonst schneidet die Wand sie sichtbar ab. Metall wird nur für den Export auf
0,4 gedämpft (`exportiere`), weil es im Spiel ohne starke Umgebungsspiegelung fast schwarz wäre.

| Zimmer | Dreiecke | GLB |
|---|---|---|
| bad | 129 824 | 4,1 MB ungepackt (keine Texturen) |

Noch schwach: Der Autoblick ist eher pastellig; die obere Westwand über dem Heizkörper ist schlicht; aus der Nähe sieht man an kleinen
Kugeln und Blättern Facetten (Dreiecke gespart); der Schaum ist eher körnig als blasig.

## Spielzimmer (`bau_spielzimmer.py`)

Helles Kinderzimmer am Vormittag: mintgrün gestreifte Tapete, gelbe Akzentwand hinter dem Hochbett, Morgensonne durchs
Fenster über dem Schreibtisch (`SONNE` Standard 35, `HIMMEL` 0,55). `bau_spielzimmer.py` ersetzt `huelle`, `wanddeko`,
`kleinkram`, `buehne`, `auto_kamera` und `ansichten`, umhüllt `strecken_vorschau` und hängt eigene Bau-Funktionen
vorn in `BAUPLAN` ein. `raum.py` ist unverändert. Bilder: `spielzimmer-ueberblick.png`, `spielzimmer-auto.png` (aus dem
Hafen über die Teppichstadt: Leuchtturm, Startbogen, Tribüne, hinten Schreibtisch und Fenster), `spielzimmer-detail.png` (Schreibtisch: Malblock,
Buntstiftbecher, Pilzlampe).

```
spielzimmer
├─ schreibtisch     Buchenplatte, Pilzlampe, gepunkteter Stiftebecher, Malblock mit Kritzeleien, lose Buntstifte
├─ murmelbahn       Holzgestell mit Zickzack-Rinnen, Trichter, Glöckchen, Murmeln
├─ regal            Würfelregal 2 × 4 mit Stoffboxen, Spielen, Büchern, Wolkenkissen, Xylofon obendrauf
├─ strassenteppich  normaler Stadtteppich mit Straßennetz, dazu die rot-weißen Absperrungen; Holzhäuser usw. in `stadt`
├─ puzzlematte      4 × 4 verzahnte Schaumstoffteile
├─ spielplatte      Sperrholzplatte auf Holzböcken, Rasen-Innenfeld mit Linien
├─ burg             Bauklotzburg: Mauern, Torbogen, Zinnen, Türme mit Kegeldächern und Wimpeln
├─ truhe            blaue Spielzeugtruhe mit Sternen, Seilgriffe
├─ trampolin        Polsterrand in Rot/Weiß, Sprungtuch, U-Beine
├─ sitzsack         orange Birnenform mit Falten, Sternkissen
├─ kiste            offene Holzkiste voller Bauklötze
├─ hochbett, leiter Pfosten, Lattenrost, Matratze auf h, Rausfallschutz nur wo frei, Bettdecke mit Autodruck
├─ spieltisch, hocker1/2  Tisch unter dem Bett, Pilzhocker (Farbe aus den Details)
├─ rutsche          gelbe Wellenrutsche entlang der Strecke, roter Rand
├─ baellebad        Polsterrand, Steg auf Streckenhöhe, Bälle (nur obere Hälften)
├─ kleinkram        Bauklötze, Noppensteine, Kreisel, Malblock, Papierflieger, Murmeln, Bälle
└─ Deko und Leben   siehe unten (`stadt`, `stadion_deko`, `spielzeug_boden`, Pflanzen, Luftraum, Wandbilder …)
```

Abweichung: Teppich und Puzzlematte (h = 1) sind nur 0,3 dick, weil Strecken bei y = 0 über sie fahren; `pruefe`
meldet deshalb 2 Punkte des Puzzle-GP auf der Matte (Rampe bei y = 1 über 0,3). In der Vorschau entfallen
Tunnelröhren, die zu mindestens 70 % unter einem `tisch`-Möbel liegen (die Spielplatte ist dort der Tunnel). Die
Kiesbetten bekommen je nach Text eigene Vorschau-Materialien: Noppensteine, Sand, Bauklötze, Bällebad-Bälle.

### Deko und Leben

Alles entsteht in `leben_und_deko(z)` am Ende von `kleinkram`. Gebaut wird um den Ursprung (vorn = +x) und mit `setze()`
gedreht und hingestellt; Plätze suchen `suche()` (Boden) und `suche_auf()` (Möbeloberseite) selbst, der Bau meldet
„Deko: kein Platz …“, wenn etwas entfällt. `verdecktes_weg()` entfernt am Schluss Flächen, die niemand sehen kann
(rund 6000 Dreiecke). Messing und Gold sind hier absichtlich kaum metallisch: ohne Umgebungsspiegelung wären sie im Spiel schwarz.

- **Teppichstadt:** Holzhäuser auf den aufgedruckten Grundstücken, Casino, Hafen mit Leuchtturm und zwei Booten, Schwimmbad,
  Park mit Tassenkarussell und Riesenrad, Pokal im Kreisverkehr, Ampeln, Laternen (hellen beim Vorbeifahren auf), Startbogen
  mit Lichtern (Unterkante über 8), zwei Bauklotz-Tribünen, Fähnchenketten, geparkte Holzautos, hüpfende Kegelfiguren hinter den Sperren.
- **Stadion:** Flutlicht, Windräder, Publikum, Fußballspiel mit hüpfendem Ball, flackernde Turmfenster.
- **Bewegt:** Eisenbahn mit Dampf, Doppeldecker an der Schnur, Papierflieger, Schmetterling, Mobile, Leuchtglobus, Lavalampe,
  Murmeln in der Murmelbahn, Drehkran, Schaukelpferd, Kreisel, Aufziehkäfer, Uhr, Drachenschwanz, Ballons, Spieluhr mit Noten,
  Seifenblasen, Roboter.
- **Reagiert:** Rakete, Dominosteine, Bälle im Bällebad, Hase auf dem Trampolin, Puppenhauslampen, Kasse im Kaufladen,
  Wichtellaterne, Tulpen, Sonnenblumen, Monstera, Katze.
- **Pflanzen:** Monstera, Bogenhanf, Palme, zwei Sonnenblumen, Efeutute und Grünlilie in Hängeampeln, auf dem Fensterbrett
  Kakteen, Kressekopf und Bohnenkeimlinge, dazu Tulpen, Wiesenblumen und eine Topfpflanze auf dem Wandbord.
- `ausblick` (Himmel und Hügel vor dem Fenster) ist nur fürs Spiel, in den Renderbildern ausgeblendet.

**Zum Entdecken** (x, y, z; der Bau gibt die Liste jedes Mal aus; Sichtbarkeit mit Strahlen von der Fahrbahn aus über die Banden geprüft):

| Was | Wo | Zu sehen von |
|---|---|---|
| Mauseloch in der Fußleiste: Stube mit Kerze, schlafende Maus im Streichholzschachtelbett | 0, 2, 53 | Murmelberg (Straßenteppich-Kurs nur kurz) |
| Zeltlager mit Lagerfeuer unter dem Schreibtisch | 86, 0, 32 | Straßenteppich-Kurs, Murmelberg |
| dunkle Flosse zieht Kreise im Schwimmbad | 79, 1, 149 | Straßenteppich-Kurs, Murmelberg |
| Goldpokal im Kreisverkehr | 104, 4, 164 | Straßenteppich-Kurs, Murmelberg |
| offene Schatztruhe im Dunkeln unter der Bauplatte | 115, 0, 212 | Straßenteppich-Kurs (vor dem Tunnel) |
| Dominostrecke, kippt an | 188, 0, 192 | Straßenteppich-Kurs, Hochbett-Express |
| Schneckenrennen auf Kreidebahnen, kurz vor dem Ziel | 193, 0, 129 | Straßenteppich-Kurs, Murmelberg, Puzzle-Grand-Prix |
| Ameisenstraße vom angebissenen Keks zur Truhe | 195, 0, 108 | Straßenteppich-Kurs, Murmelberg, Puzzle-Grand-Prix |
| Klötzchen-Baustelle mit Kran, Kipplaster und Helmfiguren | 216, 0, 26 | Hochbett-Express, Murmelberg, Straßenteppich-Kurs |
| Goldschatz im Burghof (durchs Tor) | 85, 27, 233 | nur freie Kamera, durchs Tor |
| Wichteltür mit Laterne und Pilzgarten | 308, 4, 300 | Hochbett-Express, Puzzle-Grand-Prix |
| Picknick unter der Rutsche | 343, 0, 145 | Puzzle-Grand-Prix |
| Deckenhöhle mit Taschenlampe, Buch und Hase | 349, 3, 31 | Hochbett-Express |
| schlafende Katze im Schienenoval | 176, 3, 257 | Hochbett-Express, Straßenteppich-Kurs |

| Zimmer | Dreiecke | GLB | lebendige Dinge |
|---|---|---|---|
| spielzimmer | 129 528 | 4,4 MB (keine Texturen) | 92 |

Noch schwach: Die Hochbahn verdeckt im Spiel Teile der Stadt; am gedruckten Casino bleibt neben dem Holzbau ein Stück Aufdruck
sichtbar, weil dort Stützen stehen; Köpfe der Kegelfiguren und Ballons zeigen ganz nah ihre Facetten.

## Küche (`bau_kueche.py`)

Große Wohnküche am Morgen: Sonne fällt durchs Sprossenfenster über der Spüle (Volant im roten Vichy-Karo),
warmweiße Bodenfliesen 30 × 30 cm mit grauen Fugen, Metro-Fliesenspiegel in Mint bis unter die Hängeschränke,
butterfarbene Wände, am Essplatz Apricot. `bau_kueche.py` ergänzt `MAT`, ersetzt `muster` (zusätzlich `fliesen`,
`metro`, `koernig`), `wand_richtung` (bei Eckmöbeln gewinnt die Wand an der langen Seite), `huelle`, `wanddeko`,
`kleinkram`, `strecken_vorschau`, `buehne`, `auto_kamera` und `ansichten` und hängt eigene Bau-Funktionen vorn in
`BAUPLAN` ein. Alles richtet sich nach den Daten: Spüle und Kochfeld (`Kochfeld … bei z 95`) sitzen in der Zeile, in
der sie liegen; Hängeschränke beginnen auf der `Unterkante h …`; Glasböden des Kühlschranks und Regalbretter kommen
aus den Details; die Tür steht dort, wo `stimmung` sie nennt (`Tür … (x 300–345)`); Kiesbetten zählen für `frei()`
mit (dort steht keine Deko).

```
kueche
├─ boden        Fliesen (Fugen nur im Render)
├─ wand_n       Fenster mit Volant, Tür mit Lichtschalter, Fliesenspiegel, Hängeschränke links und rechts vom Fenster,
│               Schrank über dem Kühlschrank, Küchenuhr (zehn nach sieben), Pinnwand mit Zetteln, Steckdosen
├─ wand_w       Fliesenspiegel, Hängeschränke, Edelstahl-Dunstabzug über dem Kochfeld, Steckdose
├─ wand_s/o     Fußleisten (wand_o in Apricot hinter dem Essplatz)
├─ decke        Rosetten der zwei Pendelleuchten (die Leuchten selbst sind lebendig: lampe1/2)
├─ zeile_oben   weiße Unterschränke (Schubladen, Türen, Spülmaschine), Eichenplatte mit Ausschnitt für die Spüle;
│               Kaffeemaschine mit halbvoller Kanne, Wasserkocher, Schneidebrett mit Brot, Eierkarton, Spülmittel, Schwamm
├─ spuele       Edelstahlbecken bündig (Rand auf h, 10 tief), Schwanenhals-Hahn mit Tropfen
├─ fensterbank  heller Stein (die Kräutertöpfe kommen aus deko_fenster)
├─ zeile_links  Unterschränke, Backofen (Sichtfenster leuchtet schwach), Ceranfeld bündig in der Platte, zwei
│               Emailletöpfe (einer mit Suppe und Kochlöffel), Geschirrtuch und Topflappen am Ofengriff,
│               Steinguttopf mit Kochlöffeln, Öl, Salz und Pfeffer
├─ kuehlschrank mintfarbener French-Door-Kühlschrank: Türen offen (Winkel so gewählt, dass keine Strecke berührt
│               wird), Türfächer mit Flaschen, Glasböden, Gemüseschubladen, Erdbeertorte, Eier, Käse, Licht;
│               Kinderzeichnung (Haus, Sonne, rotes Auto, keine Schrift) und Magnete an der freien Seitenwand
├─ kuehlfach    befahrener Glasboden auf h; Milchflasche in der Haarnadel, Butterdose, Joghurtbecher (wo frei)
├─ insel        salbeigrün, Fronten auf beiden Längsseiten, Eichenplatte; Brotkasten und Obstschale nur wo frei
├─ hochschrank  taubenblauer Vorratsschrank mit Kassettentüren, Weidenkorb obendrauf, Besen und Kehrschaufel
├─ esstisch     Eichentisch mit Läufer und Obstschale, Frühstück an der Bankseite (Brötchen mit Marmelade,
│               Kaffeebecher, Ei im Eierbecher, Marmeladenglas, Krümel), Kerze
├─ bank         Wangenbank mit Kissen im Vichy-Karo (Oberseite auf h)
├─ stuhl1/2     Sitz auf h, Vorderbeine, Streben; lehne1/2: Pfosten (zugleich Hinterbeine), Kopfbrett, Sprossen
├─ regal        zwei Eichenbretter mit Konsolen: Vorratsgläser, Gewürzbänkchen, Rührschüsseln, Kochbücher (ohne
│               Schrift), Krug mit Kochlöffeln, Efeutute mit hängenden Ranken
└─ kleinkram    Kochlöffel mit Suppenklecks vor dem Herd, Brotkrümel unter dem Tisch, Apfel und Schneebesen mit
                Mehl im Autoblick, Fußmatte vor der Tür, Napf-Paar
```

Strecken-Vorschau (nicht im GLB): Die Kiesbetten sind nach Strecke eingefärbt (Reis, Zucker, Mehl, gestoßenes Eis;
Sorte aus dem Streckentext, sonst nach Art), der Tunnel des Grand Prix ist eine Küchenrolle, und statt der Stangen
tragen Stapel Konservendosen (bei wenig Höhe Kochbücher) die Hochbahnen. Licht: Morgensonne `SONNE` (Standard 19),
`HIMMEL` (Standard 0,55), dazu ein Licht im offenen Kühlschrank. Kameras: Autoblick von der Essplatzseite über
Apfel und Schneebesen zur Insel und zum Fenster, Detail auf das Frühstück am Esstisch.

| Zimmer | Dreiecke | GLB |
|---|---|---|
| kueche | 128 919 | 4,1 MB (keine Texturen), 90 lebendige Dinge |

### Küche: Deko und Leben

Abschnitt „Deko und Leben“ in `bau_kueche.py`: `leben_und_deko(z)` läuft am Ende von `kleinkram` und ruft je Ecke eine
Funktion (`deko_fenster`, `deko_zeilen`, `deko_westwand`, `deko_kuehlschrank`, `deko_insel`, `deko_essplatz`,
`deko_unterm_tisch`, `deko_katze`, `deko_baustelle`, `deko_ameisen`, `deko_schnecken`, `deko_grosse_pflanzen`,
`deko_suedwand`, `deko_waende`, `deko_ballon`, `deko_tribuenen`, `deko_streckenrand`). Plätze suchen `ort()` (Fußboden) und
`flaeche()` (Oberseite eines Möbels, merkt sich Belegtes in `z.oben`), Flugbahnen prüft `bahn_frei()`. Unbewegtes steckt
in Sammel-Teilen (`deko_…`) oder im Wand-Teil, damit es mit der Wand ausgeblendet wird. Süd- und Ostwand tragen deshalb
nichts Lebendiges (lebendige Teile verschwinden nicht mit der Wand).

- **Metalle** haben in der Küche nur `m=0.3`: Das Spiel hat keine Umgebungsspiegelung, volle Metalle wären schwarz.
- **Sparsame Rundungen:** `Teil.dreh` und `Teil.kugel` sind überschrieben und kappen die Segmente nach dem Radius
  (nicht bei `welle`). Wer eine Kante in Nahaufnahme sieht, dreht dort an der Formel.
- **Ausblick:** Landschaft hinter dem Fenster aus Flächen `Aussen…`, gehört zu `wand_n`; `buehne` entfernt sie fürs Rendern,
  sonst käme die Sonne nicht herein.
- **Backofen:** echte Röhre hinter der Scheibe (`backofen`), der Korpus der Zeile lässt dafür Platz.
- **Mauseloch:** `maus_platz(z)` wählt die Stelle, `huelle` schneidet die Südwand dort auf.

**Entdeckungen** (x, y, z in Einheiten; die Plätze wandern mit den Zimmerdaten):

| Was | Wo | zu sehen von |
|---|---|---|
| Mausestube hinter der Fußleiste: Streichholzschachtelbett mit schlafender Maus, Garnrollentisch, Käsevorrat, Lichterkette | 196, 0–9, 300–315 | fliesenkart (Kurve 1), esstischberg |
| Krümel-Baustelle: Kran aus Gabel und Löffel, Zuckerwürfelmauer, Laster, Warnlicht | 142, 0–15, 251 | fliesenkart, arbeitsplatte |
| Ameisenstraße: kommt unter dem Vorratsschrank hervor und verschwindet wieder darunter | 31–41, 0, 255–277 | fliesenkart (Kehre links) |
| Wichteltür im Sockel der Insel mit Laterne, Briefkasten, Weg aus Linsen und Wäscheleine | 75, 0–4, 83 | inseloval (Westseite) |
| Schneckenrennen auf Schnittlauchbahnen | 309–327, 0, 114 | kuehlschrank |
| Schatzkiste unter der Bank, der Deckel hebt sich, wenn ein Auto vorbeikommt | 322, 0–3, 217 | esstischberg |
| Leuchtsterne und Mond unter der Tischplatte, strahlen bei Vorbeifahrt auf | 295, 34, 175 | esstischberg, kuehlschrank |
| Spinnennetz am Tischbein mit Spinne am Faden | 256, 20–30, 186–193 | esstischberg |
| Iglu aus Eiswürfeln mit Licht im Kühlfach | 220, 27, 6 | kuehlschrank |
| Schlafende Katze im Korb, dazu ausgelaufene Erdbeermilch mit Pfotenspuren | 13, 0, 220 | fliesenkart, arbeitsplatte |
| Nussschalenboot im Wassernapf | 356, 2, 286 | esstischberg |
| Marienkäfer auf der Fensterbank, draußen ein pickender Vogel | 105, 52, 6 und 100, 53, −6 | arbeitsplatte |
| Heißluftballon mit Nussschalenkorb auf Rundflug | Ellipse um 179, 84, 168 | überall |

Noch schwach: Sehr nah betrachtet zeigen kleine Rundungen (Gläser, Bonbons, Radieschen) Ecken; Lampen hängen in der
Puppenhaus-Ansicht ohne Decke an losen Kabeln; auf Autohöhe verdecken Banden und Stützen einen Teil der Bodenszenen;
Glasinhalte lesen sich durch das Glas nur schwach.

## Prüfung und Stützen (gilt für alle Zimmer)

- **Stützen** kommen fertig gerechnet aus `../fernlenker-zimmer/stuetzen.mjs` (`s['stuetzen']` in `daten.json`). `raum.py` stellt sie nur auf, `stuetze_form` darf ein Zimmer überschreiben (Küche: jedes dritte Paar ein Dosenstapel), höchstens Radius 1.4. `z.frei()` hält Kleinkram und Beine von ihnen fern.
- **Dichte Prüfung** (`pruefe_dicht`): Nach jedem Bau wird der ganze Fahrraum jeder Strecke samt Banden gegen das fertige Modell geschnitten, ebenso jede Stütze. Gemeldet wird der Abstand zur Fahrbahnkante, negativ heißt mitten auf der Fahrbahn. Einzelne Strahlen reichen nicht, sie übersehen Stuhlbeine.
- **Flächengleiche Klötze** rendern schwarz und flimmern im Spiel. `klotz` macht deshalb jeden Klotz im Grundriss unmerklich größer als den vorigen.
- **`NUR_STRECKE=<id>`** (Umgebungsvariable) zeigt in den Bildern nur diese eine Strecke.
- **Straßenteppich:** ein normaler Teppich mit Straßennetz (`strassen`, `kreisel` in den Zimmerdaten). Der Kurs mit `teppich: 'strassenteppich'` folgt den Straßen, `absperrung.mjs` stellt an jede abgehende Straße eine Sperre. Häuser, Hafen und Casino füllen die Blöcke von selbst.

## Leben: was sich bewegt, leuchtet und reagiert

`Teil(name, ursprung=…, leben=[dict(art=…), …], eltern=…)` macht ein Teil lebendig, `knoten(name, ort, dict(art=…), …)` setzt einen Punkt ohne Modell (Dampf, Lichtschein). `ursprung` ist der Drehpunkt. Alle Angaben in Spielkoordinaten (x, y hoch, z) und Einheiten (1 = 2 cm). Im Spiel führt `spiele/fernlenker/js/leben.js` das aus, die Prüfung in `raum.py` kontrolliert auch die Ausschläge gegen die Fahrbahnen.

| art | Angaben | wofür |
|---|---|---|
| `dreh` | `achse`, `tempo` (rad/s) | Ventilator, Plattenteller, Mobile, Uhrzeiger, Windrad |
| `pendel` | `achse`, `winkel` (°), `periode` (s), `phase` 0–1 | Uhrpendel, Lampe, Blätter im Wind, Vorhang, Schaukel |
| `schweb` | `hub`, `periode`, `phase` | Boot auf Wasser, Ballon, Ente |
| `puls` | `von`, `bis`, `periode` | atmen, pumpen |
| `bahn` | `punkte` [[x,y,z],…], `tempo` (Einheiten/s), `schliessen`, `blick` (Nase zeigt nach +x), `neigen` | Eisenbahn, Schmetterling, Hummel, Papierflieger, Marienkäfer |
| `licht` | `von`, `bis`, `periode`, `phase`, `wie`: `puls`/`flacker`/`blink`/`lauf`/`fernseher` | leuchtende Materialien (`e=(farbe, stärke)` in MAT) heller und dunkler |
| `schein` | `farbe`, `groesse`, `staerke`, `wie`: `flacker` | weicher Lichthof um eine Lampe oder Kerze |
| `teilchen` | `sorte`: `dampf`, `blasen`, `tropfen`, `funkeln`, `staub`, `pollen`, `gluehwuermchen`, `blaetter`, `funken`, `noten`; dazu `menge`, `weit`, `groesse`, `dauer`, `farbe` | Dampf, Seifenblasen, Staub im Sonnenlicht |
| `nah` | `radius`, `tut`: `wackel` (`achse`, `winkel`), `huepf` (`hub`), `dreh` (`winkel`), `kipp` (`winkel`, geht wieder zurück), `flieh` (`hub`, `weg` [x,y,z]), `pust` (`hub`), `leucht` (`von`, `bis`); dazu `dauer` | reagiert, wenn ein Auto näher als `radius` vorbeifährt |

Mehrere Arten an einem Teil sind erlaubt. Teile einer Bewegung an `eltern` hängen (Flügel am Vogel). Lebendige Teile sparsam zählen: je Teil ein bis zwei Zeichenaufrufe, also höchstens etwa 90 je Zimmer; viele Blätter lieber zu Büscheln zusammenfassen.

**Im Spiel ansehen (ohne Blender-Render, echte Bewegung):** erst `node packe.mjs <zimmer>` (braucht `NODE_PATH_WERKZEUG`, siehe Datei), dann `node ansicht.cjs bild.png "z=<zimmer>&k=x,y,z,zx,zy,zz&t=5" [bild2.png "…"]`. `t` spult die Zeit vor, `auto=<strecke>` fährt mit. Mit `roh` statt gepackter Datei geht es ohne Packen: `"roh&z=…"`.
