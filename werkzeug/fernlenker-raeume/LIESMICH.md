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
└─ kleinkram    Badelatschen, Stapelbecher, Ersatzrollen, Klobürste, Waage, Schwamm, Pfützen, Wassertropfen auf
                Boden und Fliesen
```

Badesalz/Schaumpolster (Kiesbetten) zeigt die Vorschau in Rosa (`Kies` überschrieben). Licht abstimmen über `FENSTER`
(Standard 6e5), `SONNE` (10), `SONNE_WINKEL` (10), `SPIEGELLICHT`, `HIMMEL` (0,55); Kameras zum Testen über
`BAD_UEBERBLICK`, `BAD_AUTO`, `BAD_DETAIL` (`x,y,z,zx,zy,zz[,linse]`) und `BAD_AUS`.

| Zimmer | Dreiecke | GLB |
|---|---|---|
| bad | 47 104 | 1,4 MB (keine Texturen) |

Noch schwach: Der Autoblick ist eher pastellig und kontrastarm; die Badematte wirkt im Überblick flach, der Hochflor kommt
nur im Render als Muster; Schaum besteht im GLB aus vielen Halbkugeln (gut 10 000 Dreiecke).

## Spielzimmer (`bau_spielzimmer.py`)

Helles Kinderzimmer am Vormittag: mintgrün gestreifte Tapete, gelbe Akzentwand hinter dem Hochbett, Morgensonne durchs
Fenster über dem Schreibtisch (`SONNE` Standard 35, `HIMMEL` 0,55). `bau_spielzimmer.py` ersetzt `huelle`, `wanddeko`,
`kleinkram`, `buehne`, `auto_kamera` und `ansichten`, umhüllt `strecken_vorschau` und hängt eigene Bau-Funktionen
vorn in `BAUPLAN` ein. `raum.py` ist unverändert. Bilder: `spielzimmer-ueberblick.png`, `spielzimmer-auto.png` (im
Bällebad neben dem Steg, Blick die Rutsche hinauf zum Hochbett), `spielzimmer-detail.png` (Schreibtisch: Malblock,
Buntstiftbecher, Pilzlampe).

```
spielzimmer
├─ schreibtisch     Buchenplatte, Pilzlampe, gepunkteter Stiftebecher, Malblock mit Kritzeleien, lose Buntstifte
├─ murmelbahn       Holzgestell mit Zickzack-Rinnen, Trichter, Glöckchen, Murmeln
├─ regal            Würfelregal 2 × 4 mit Stoffboxen, Spielen, Büchern, Wolkenkissen, Xylofon obendrauf
├─ strassenteppich  Straßen, Zebrastreifen, Häuser von oben, Park mit Teich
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
├─ baellebad        Polsterrand, Steg auf Streckenhöhe, Bälle (nur obere Hälften; im Vordergrund der Autokamera feiner)
└─ kleinkram        Holzeisenbahn, Bauklötze, Noppensteine, Kreisel, Malblock, Papierflieger, Murmeln, Bälle
```

Abweichung: Teppich und Puzzlematte (h = 1) sind nur 0,3 dick, weil Strecken bei y = 0 über sie fahren; `pruefe`
meldet deshalb 2 Punkte des Puzzle-GP auf der Matte (Rampe bei y = 1 über 0,3). In der Vorschau entfallen
Tunnelröhren, die zu mindestens 70 % unter einem `tisch`-Möbel liegen (die Spielplatte ist dort der Tunnel). Die
Kiesbetten bekommen je nach Text eigene Vorschau-Materialien: Noppensteine, Sand, Bauklötze, Bällebad-Bälle.

| Zimmer | Dreiecke | GLB |
|---|---|---|
| spielzimmer | 54 025 | 1,7 MB (keine Texturen) |

Noch schwach: Der Sitzsack bleibt eine eher glatte Form; die Murmelbahn wirkt zwischen den Streckenstützen gedrängt;
im Autoblick nimmt der Steg links viel Bild ein.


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
├─ decke        zwei blaue Emaille-Pendelleuchten über dem Esstisch (aus)
├─ zeile_oben   weiße Unterschränke (Schubladen, Türen, Spülmaschine), Eichenplatte mit Ausschnitt für die Spüle;
│               Kaffeemaschine mit halbvoller Kanne, Wasserkocher, Schneidebrett mit Brot, Eierkarton, Spülmittel, Schwamm
├─ spuele       Edelstahlbecken bündig (Rand auf h, 10 tief), Schwanenhals-Hahn mit Tropfen
├─ fensterbank  heller Stein, Basilikum und Schnittlauch (mit Blüten) in Terrakottatöpfen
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
| kueche | 55 263 | 1,85 MB (keine Texturen) |

Noch schwach: Im Autoblick dominieren die Dosenstapel unter den Hochbahnen; der Grand Prix ragt in der Haarnadel bei
x 204–206 ein bis drei Einheiten in die linke Kühlschrankwand (aus den Daten, nicht im Bau korrigiert); Kleinteile am
Frühstückstisch (Teller, Becher) zeigen in der Nahaufnahme ihre Facetten; Glasinhalte lesen sich durch das Glas nur schwach.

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
