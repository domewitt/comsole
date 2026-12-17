# Prüfstand für den Probenraum

Messen, wie gut die Karte `spiele/probenraum` Melodien erkennt. Beide Skripte erzeugen Testmusik im Browser (Playwright mit Chromium), geben sie der Karte und vergleichen je Sechzehntel mit der Wahrheit.

| Skript | Was es prüft |
|---|---|
| `melodie.js` | Zuhören: Song mit Gesang (Vibrato, Anschleifen, unpünktlich) in der Mitte, Klavier links/rechts im selben Tonbereich, Bass, Schlagzeug. Einmal Stereo (Ton des Tabs), einmal Mono (Mikrofon), mit 1× und 2× |
| `vorsingen.js` | Vorsingen: synthetische Stimme singt die Demo-Melodie über den Zeitplan der Band, klar, eine Oktave tiefer und mit Rauschen |

```bash
node werkzeug/probenraum-pruefstand/melodie.js
node werkzeug/probenraum-pruefstand/vorsingen.js
FAELLE='[[2,true,128,5]]' MELSET='{"still":0.6}' node werkzeug/probenraum-pruefstand/melodie.js   # Stellschrauben ausprobieren
```

Spalten: `recall` = gefundener Anteil der Melodie, `praez` = davon wirklich Melodie, `tonGenau` = richtige Tonhöhe, `tonOktavfrei` = richtiger Ton in irgendeiner Oktave, `gesamt` = Sechzehntel ganz richtig (Pause oder Ton).

Stand 0.2 (gesamt): Stereo 1× 0,88–0,90, Stereo 2× 0,73–0,79, Mono 2× 0,09–0,65, Vorsingen 0,88–0,95. Vor 0.2 (Version 0.1): 0,08–0,20.
