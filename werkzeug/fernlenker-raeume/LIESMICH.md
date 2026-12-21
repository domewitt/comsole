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
                Schneckenhaus, Marienkäfer, Hummel, Gartenclogs, Wasserball, Lavendel, Maulwurfshügel
```

Die Kiesbetten der Strecken zeigt die Vorschau als Kiesfläche (Material `Kies` mit Kieselmuster), im GLB sind sie nicht
enthalten. Licht abstimmen wie beim Wohnzimmer über `SONNE` (Standard 6) und `HIMMEL` (Standard 0,9).

| Zimmer | Dreiecke | GLB |
|---|---|---|
| garten | 56 740 | 2,2 MB (keine Texturen) |

Noch schwach: Der Teich ist von Steg und Oval fast ganz bedeckt (nur zwei schmale Wasserstreifen sichtbar); Blätter sind
stilisiert (Salat aus gewölbten Einzelblättern, Hecke als Block mit Beulen); Grasbüschel im Autoblick sind dort dichter
gesetzt als im übrigen Rasen.
