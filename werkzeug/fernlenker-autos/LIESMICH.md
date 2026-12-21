# Fernlenker 3.0 – Fahrzeugmodelle

Die fünf Autos sind komplett per Python in Blender gebaut, ohne Bildtexturen (Runde 2). Stil: zwischen
liebenswertem Spielzeug-Animationslook und echter RC-Technik. Glatte, glänzende Kunststoffhüllen mit
runden Fenstern und Aufkleberstreifen, dazu Chassis, Querlenker, Dämpfer mit Federn, Felgen mit Tiefe und
Schrauben, Antenne mit Kugel und Flügelhalter. Keine Gesichter.

| Datei | Auto | Dreiecke | GLB |
|---|---|---|---|
| `buggy.glb` | Stoppel (Buggy) | 8582 | 280 KB |
| `pfeil.glb` | Pfeil (Flachmann / Formelwagen) | 8550 | 253 KB |
| `kart.glb` | Wiesel (Kart mit Fahrer) | 7874 | 224 KB |
| `schlitten.glb` | Schlitten (Drifter, Breitbau mit GT-Flügel) | 8414 | 230 KB |
| `brummer.glb` | Brocken (Monstertruck) | 9510 | 297 KB |

Dazu gibt es `<id>.png` (Dreiviertel von vorn) und `<id>-hinten.png` (schräg von hinten), beide 1200×800,
sowie `aufstellung.png` (alle fünf in ihren Lackfarben, 1800×700).

## Bauen

```
BPY=/pfad/zum/python-mit-bpy     # Blender 5.x als Python-Modul
$BPY autos.py                    # alles bauen, exportieren, rendern (ca. 12 Min. auf 4 CPU-Kernen)
$BPY autos.py kart pfeil         # nur einzelne Autos
$BPY autos.py --probe buggy      # schnelle kleine Proben: probe_buggy.png, probe_buggy-hinten.png
$BPY autos.py --ohne-render      # nur die GLB-Dateien
$BPY autos.py --aufstellung      # nur das Gruppenbild aus den vorhandenen GLB-Dateien
```

Jedes Auto steht in einer eigenen Funktion `baue_<id>()`. Alle Maße darin sind Spielkoordinaten.
Die Bausteine sind oben im Skript kommentiert. Die wichtigsten:

- `Teil.huelle`: glatte Karosseriehülle aus Querschnitten, dazwischen Catmull-Rom-Zwischenschnitte.
- `aufkleber()`: projiziert runde Fenster, Streifen und Nummernfelder per Strahl auf eine Hülle.
  So gibt es saubere runde Formen ohne Bildtexturen.
- `rad()`: Reifen mit runder Schulter, gewölbter Flanke und Stollen; Felge mit tiefer Schüssel und Schrauben.
- `daempfer()`, `kiste()` (gerundete Kanten), `rohr()`, `platte()`.

Alle Objekte bekommen beim Export einen Weighted-Normal-Modifikator (wird angewendet).
Dadurch bleiben gerundete Kanten weich und flache Flächen sauber.
Farben stehen als sRGB-Hex im Skript und werden korrekt nach linear umgerechnet.
Gerendert wird mit Cycles, AgX „Punchy“, 72 Samples und Denoiser.

## Koordinaten und Maßstab

- glTF ist Y-oben. Die **Schnauze zeigt nach +z**, wie beim bisherigen Modell in `auto.js`. Der Boden liegt bei y = 0.
- Die Modelle haben schon die **Endgröße** (Skala 1). Die Skala 1.15 und die `form`-Faktoren aus `baueModell`
  sind eingerechnet und dürfen beim Einbau nicht noch einmal angewendet werden.
- Die Radmitten liegen genau dort, wo `auto.js` sie bisher berechnet (`x = ±0.8·spur·1.15`, `z = ±0.82·lang·1.15`,
  `y = Radius = 0.46·rad·1.15`).

| id | Radmitte x | Radmitte z | Radius | L × B × H |
|---|---|---|---|---|
| buggy | ±0.920 | ±0.940 | 0.530 | 3.05 × 2.33 × 1.95 |
| pfeil | ±0.957 | ±1.075 | 0.444 | 3.56 × 2.41 × 1.38 |
| kart | ±0.975 | ±0.792 | 0.423 | 2.97 × 2.42 × 1.40 |
| schlitten | ±1.012 | ±1.018 | 0.487 | 3.45 × 2.57 × 1.94 |
| brummer | ±1.104 | ±0.943 | 0.767 | 3.51 × 2.85 × 2.79 |

## Objektnamen

```
<id>                Wurzel (leer)
├─ karosse          alles Gefederte: Hülle, Wanne/Rahmen, Getriebe, Motor, Flügel, Lichter, Fahrer
│  ├─ antenne       Ursprung am Antennenfuß (zum Wackeln)
│  ├─ nummer        flaches Feld (1 Quad) mit UV 0..1 für die Startnummer (oben, von hinten lesbar)
│  ├─ nummer_seite_l  Startnummer links (+x), der Hülle angeschmiegt, UV 0..1, von der Seite lesbar
│  └─ nummer_seite_r  Startnummer rechts (−x)
├─ chassis          Ungefedertes: Querlenker, Achsschenkel, Dämpfer, Achsen
├─ rad_vl rad_vr    Räder vorn links/rechts, Ursprung genau in der Radmitte, Drehachse = lokale x-Achse
└─ rad_hl rad_hr    Räder hinten
```

„links“ ist aus Fahrersicht gemeint, also +x. Das Nummernfeld liegt oben auf dem Flügel (Buggy, Pfeil,
Schlitten), auf der Nase (Kart) oder auf der Motorhaube (Brocken). Mit einer Textur ist es von hinten lesbar:
u läuft nach −x, v nach vorn (+z). Bei den Seitennummern läuft u in Leserichtung (links: nach −z,
rechts: nach +z) und v nach oben.

## Materialien

`Lack` ist die Spielerfarbe und soll im Spiel umgefärbt werden. Die übrigen Materialien sind
`Akzent` (weiße Streifen), `Dekor` (schwarze Aufkleber und Einlässe), `Gelb`, `Chassis`, `Alu`, `Blau`,
`Chrom`, `Gold`, `Bronze`, `Felge`, `Gummi`, `Scheibe`, `Anzug` und `Nummer`. Dazu kommen `Licht` und
`Ruecklicht`, beide mit Emission. Alles ist Principled/PBR mit Klarlack. In three.js wird der Klarlack
zu `MeshPhysicalMaterial.clearcoat`, wenn die Erweiterung KHR_materials_clearcoat geladen wird
(GLTFLoader macht das von selbst).
