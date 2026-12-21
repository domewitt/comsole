# Fernlenker 3.0 – Fahrzeugmodelle

Die fünf Autos sind komplett per Python in Blender gebaut, ohne Bildtexturen. Stil: zwischen
liebenswertem Spielzeug und echter RC-Technik. Runde, glänzende Kunststoffformen, dazu Chassis,
Querlenker, Dämpfer mit Federn, Felgen mit Schrauben, Antenne mit Kugel und Flügelhalter.

| Datei | Auto | Dreiecke | GLB |
|---|---|---|---|
| `buggy.glb` | Stoppel (Buggy) | 6094 | 240 KB |
| `pfeil.glb` | Pfeil (Flachmann / Formelwagen) | 5138 | 179 KB |
| `kart.glb` | Wiesel (Kart mit Fahrer) | 4750 | 169 KB |
| `schlitten.glb` | Schlitten (Drifter, Breitbau mit GT-Flügel) | 5366 | 183 KB |
| `brummer.glb` | Brocken (Monstertruck) | 6122 | 240 KB |

Dazu gibt es `<id>.png` (Einzelbild, 1200×800) und `aufstellung.png` (alle fünf in verschiedenen Lackfarben).

## Bauen

```
BPY=/pfad/zum/python-mit-bpy     # Blender 5.x als Python-Modul
$BPY autos.py                    # alles bauen, exportieren, rendern (ca. 6 Min. auf 4 CPU-Kernen)
$BPY autos.py kart pfeil         # nur einzelne Autos
$BPY autos.py --probe buggy      # schnelle kleine Probe: probe_buggy.png
$BPY autos.py --ohne-render      # nur die GLB-Dateien
$BPY autos.py --aufstellung      # nur das Gruppenbild aus den vorhandenen GLB-Dateien
```

Jedes Auto steht in einer eigenen Funktion `baue_<id>()`. Alle Maße darin sind Spielkoordinaten.
Die Bausteine (`huelle`, `kiste`, `rohr`, `platte`, `rad`, `daempfer` …) sind oben im Skript kommentiert.

## Koordinaten und Maßstab

- glTF ist Y-oben. Die **Schnauze zeigt nach +z**, wie beim bisherigen Modell in `auto.js`. Der Boden liegt bei y = 0.
- Die Modelle haben schon die **Endgröße** (Skala 1). Die Skala 1.15 und die `form`-Faktoren aus `baueModell`
  sind eingerechnet und dürfen beim Einbau nicht noch einmal angewendet werden.
- Die Radmitten liegen genau dort, wo `auto.js` sie bisher berechnet (`x = ±0.8·spur·1.15`, `z = ±0.82·lang·1.15`,
  `y = Radius = 0.46·rad·1.15`).

| id | Radmitte x | Radmitte z | Radius | L × B × H |
|---|---|---|---|---|
| buggy | ±0.920 | ±0.940 | 0.530 | 2.94 × 2.33 × 1.93 |
| pfeil | ±0.957 | ±1.075 | 0.444 | 3.54 × 2.37 × 1.37 |
| kart | ±0.975 | ±0.792 | 0.423 | 2.97 × 2.39 × 1.38 |
| schlitten | ±1.012 | ±1.018 | 0.487 | 3.49 × 2.48 × 1.98 |
| brummer | ±1.104 | ±0.943 | 0.767 | 3.50 × 2.88 × 2.77 |

## Objektnamen

```
<id>                Wurzel (leer)
├─ karosse          alles Gefederte: Hülle, Wanne/Rahmen, Getriebe, Motor, Flügel, Lichter, Fahrer
│  ├─ antenne       Ursprung am Antennenfuß (zum Wackeln)
│  └─ nummer        flaches Feld (1 Quad) mit UV 0..1 für die Startnummer
├─ chassis          Ungefedertes: Querlenker, Achsschenkel, Dämpfer, Achsen
├─ rad_vl rad_vr    Räder vorn links/rechts, Ursprung genau in der Radmitte, Drehachse = lokale x-Achse
└─ rad_hl rad_hr    Räder hinten
```

„links“ ist aus Fahrersicht gemeint, also +x. Das Nummernfeld liegt oben auf dem Flügel (Buggy, Pfeil,
Schlitten), auf der Nase (Kart) oder auf der Motorhaube (Brocken). Mit einer Textur ist es von hinten lesbar:
u läuft nach −x, v nach vorn (+z).

## Materialien

`Lack` ist die Spielerfarbe und soll im Spiel umgefärbt werden. Die übrigen Materialien sind
`Akzent` (weiße Streifen), `Dekor` (schwarze Aufkleber und Einlässe), `Gelb`, `Chassis`, `Alu`, `Blau`,
`Chrom`, `Gold`, `Bronze`, `Felge`, `Gummi`, `Scheibe`, `Anzug` und `Nummer`. Dazu kommen `Licht` und
`Ruecklicht`, beide mit Emission. Alles ist Principled/PBR mit Klarlack. In three.js wird der Klarlack
zu `MeshPhysicalMaterial.clearcoat`, wenn die Erweiterung KHR_materials_clearcoat geladen wird
(GLTFLoader macht das von selbst).
