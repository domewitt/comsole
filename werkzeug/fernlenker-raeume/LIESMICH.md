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
| `wohnzimmer-auto.png` | Blick aus 2 Einheiten (4 cm) Höhe über den Teppich zum Sofa |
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
| wohnzimmer | 38 499 | 1,28 MB (73 Materialien, keine Texturen) |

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

## Bau-Bibliothek

Zuordnung über `BAUPLAN` (Regex auf id + name, Reihenfolge zählt), sonst Rückfall über die Art
(`tisch` → Tisch mit vier Beinen, `flach` → Teppich, sonst weicher Klotz). Vorhanden:
Armlehne, Sofa-Rückenlehne, Sofa (Sitz mit Polstern und Zierkissen), Sessel (Ohrensessel mit Wolldecke), Couchtisch,
Esstisch (gedrechselte Beine, Läufer, Obstschale), Stuhl, Sitzfensterbank mit Heizkörper, Monstera, Ficus,
Stehlampe, Pouf, Lowboard, Fernseher, Kommode, Teppich, Bücherregal, Korb, Bodenvase mit Pampasgras.
Ausrichtung: Lehnen und Fronten richten sich nach den Details („Lehne zur Wand / zum Raum / zum Essplatz“),
sonst nach dem nächsten Tisch oder der nächsten Wand. Regalfächer kommen aus „Fächer auf 15 / 30 / …“.

Für die anderen Zimmer (Küche, Spielzimmer, Bad, Garten) fehlen noch eigene Bau-Funktionen (Arbeitsplatte, Herd,
Bett, Badewanne, Waschtisch, Spielzeugkiste, Beet, Teich …); sie fallen bis dahin auf weiche Klötze zurück.

## Was noch fehlt

- **Vorberechnetes Licht:** Im Spiel sieht das Modell ohne Licht-Textur flacher aus als in den Renderbildern.
  Später: UV-Abwicklung (Lightmap-UV) und Cycles-Bake von Licht und Schatten in eine Textur (Abendsonne,
  weiche Kontaktschatten unter den Möbeln), dazu evtl. eine kleine Farbtextur für Parkett und Teppich.
- Die Muster (Parkett, Tapete, Teppich-Rauten) gibt es nur im Render; im Spiel bräuchte es dafür kleine Kacheltexturen.
- Der Glaseinsatz im Couchtisch ist im Render kaum zu sehen.
- Zwischen den Sitzpolstern des Sofas ist eine 1 Einheit tiefe Fuge; fährt eine Strecke quer über die Polster,
  liegt die eigentliche Fahrbahn (vom Spiel gebaut) darüber.
- Kleine Schönheitsfehler: Der Henkel der Teetasse hat unten eine sichtbare Kante; die Socke wirkt im Autoblick eher wie
  eine Ringelrolle; Monstera und Ficus sind stilisiert (flache Blätter).
- Bauteile für die anderen vier Zimmer (siehe oben).
