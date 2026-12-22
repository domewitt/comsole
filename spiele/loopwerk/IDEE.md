# Loopwerk – die Idee

**Hier baut man Loops und daraus einen Song.** Alles auf dem Bildschirm dient einem der beiden Schritte.

## So geht es

1. **Play tippen:** Die Band spielt sofort. „Überrasch mich“ oder der Stil daneben wechselt das Genre (38 Stile).
2. **Einen Loop holen**, drei gleichwertige Wege unten:
   - **Aufnehmen:** tippen, singen, tippen. Aus der Länge des ersten Loops werden Takte und Tempo. Läuft schon etwas, zählt Loopwerk ein und schließt am Taktende.
   - **Aus Song:** Datei oder Mitschnitt (Mikrofon, am Computer auch ein Tab). Loopwerk hört Takt und Akkorde, trennt Gesang, Begleitung, Bass und Schlagzeug, und man tippt auf den Takt, bei dem der Loop anfängt. Eine Datei unter 15 Sekunden wird gleich ein Loop.
   - **Spielen:** Tasten, Bass, Gitarre oder Schlagzeug. Alle Töne passen zur Tonart, helle Tasten passen zum laufenden Akkord.
3. **Kacheln** schalten Band und Loops im gewählten Teil an und aus.
4. **+ Teil** kopiert den gewählten Teil als nächsten. **Song** spielt alle hintereinander, das Menü sichert ihn als MP3 oder WAV.

## Entscheidungen

- **Das Rad steht fest**, die Nadel oben bewegt sich nie. Ein Ring ist ein Loop, innen laufen Schlagzeug, Bass und Begleitung der Band. Ein Umlauf ist ein Teil.
- **Jeder Wechsel kommt auf der nächsten Eins.** Loopwerk rechnet die neue Fassung nebenher und blendet dort um (`Spieler` in `ton.js`). Während einer Aufnahme wechselt nichts.
- **Die Band richtet sich nach den Loops.** Akkorde kommen vom ersten eingeschalteten Loop, der welche hat. Zu einer einzelnen Stimme sucht Loopwerk passende Dreiklänge. Ohne Loop spielt sie eine Akkordfolge aus der Lade.
- **Kommt Bass, Schlagzeug oder Begleitung als echter Loop,** pausiert die Band an dieser Stelle.
- **Die Aufnahme bleibt, wie sie war.** Tempo, Tonart, Raster, Autotune und „Klingt als“ rechnen immer vom Original aus und lassen sich zurücknehmen.
- **Der Lautsprecher wird aus dem Mikrofon gerechnet.** Loopwerk schreibt mit, was es selbst spielt, zieht es ab und misst dabei den Verzug des Geräts.
- **YouTube und SoundCloud sind nicht eingebaut.** Deren Regeln untersagen Trennen und Speichern.

## Runde (bis 4 Geräte)

Der Gastgeber spielt den Ton. Alle sehen und ändern denselben Song, spielen Instrumente und nehmen auf. „Ton auch auf diesem Gerät“ (Menü, bei Gästen) lässt das eigene Gerät mitlaufen. An den Buchstaben oben steht, wer gerade was spielt.

## Speicher

- `stand` und `regal` in localStorage, Töne und zerlegte Songs in der Datenbank `comsole-loopwerk`.
- Songs aus 0.5 werden beim Öffnen übersetzt (`vonFrueher` in `projekt.js`), das Original bleibt als `stand-0.5` liegen. Getrommelte Pads werden ein Loop, alte Beats zum passenden Stil.
- Das Trennmodell (90 MB) wird einmal geladen und mit dem Probenraum geteilt. Dafür zeigt der Schlüssel in `trenner.js` auf die Adresse des Probenraums, das ist die einzige Änderung an den kopierten Modulen.

## Bedienung

Tippen, Tastatur (Pfeile, Eingabe, Leertaste = Play, M = Aufnehmen, 1–9 = Loops, Esc = zurück/Menü) und Controller (A bestätigen, B zurück, X Play, Y Aufnehmen, L/R Teil, Start Menü).

## Gegenüber 0.5 entfallen

Eingebettete YouTube- und SoundCloud-Player, Suche in freier Musik, Starter-Klänge, Zeitleiste mit Wiederholungsmustern (alte Muster klingen weiter), Klavierrolle, Scratch-Teller, DJ-Pads und getrennter Pads-Bereich, „Eigene Ecke“, reine Bildschirm-Rolle, eigenes Instrument aus der Stimme (alte klingen weiter), Beat-Stärke je Teil, Auswahl von Einzählen und Länge.
