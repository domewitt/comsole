# Musik für Fernlenker

Komponiert und rechnet die zwölf Stücke unter `spiele/fernlenker/ton/musik/`. Braucht Node und ffmpeg (mit `aac_at`, also einen Mac).

| Datei | Inhalt |
|---|---|
| `instrumente.mjs` | Instrumente, Schlagzeug, Raumgeräusche |
| `pult.mjs` | Mischpult: Spuren, Hall, Lautstärken (`BALANCE`), Notenschrift |
| `stuecke.mjs` | Die Stücke. Alle teilen sich das Fernlenker-Motiv |
| `baue.mjs` | `node werkzeug/fernlenker-ton/baue.mjs [stück …]` rechnet und kodiert, `WAV=<ordner>` behält die WAV-Dateien |
| `pruefe.mjs` | `stimmung`, `mischung` oder `bild`: Stimmung, Lautheit und Schleifennähte messen |
