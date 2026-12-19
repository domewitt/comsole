# Loopwerk – die Idee

Ein Loop-Studio, in dem in fünf Minuten ein Song entsteht, der nach etwas klingt. Leicht bedienbar geht vor Funktionsumfang.

## So fühlt es sich an

1. **Startbild:** „Mit Starter-Klängen loslegen“ legt Akkorde, Bass, Melodie und Fläche in a-Moll an, verteilt sie auf Intro, Strophe, Refrain, Ende und spielt sofort.
2. **Kacheln:** Jede Spur ist eine Kachel. Antippen schaltet sie im gewählten Teil an oder aus. ⚙ öffnet Länge, Tonlage, Autotune, Lautstärke.
3. **● Aufnehmen:** Ein Blatt fragt zwei Dinge: Einzählen (ohne, 1 oder 2 Takte, mit großer Countdown-Zahl) und Länge (1, 2, 4, 8 Takte oder „bis Stopp“). Bei fester Länge hört die Aufnahme von selbst auf. Bei „bis Stopp“ beendet nochmal ● am Taktende, und so viele Takte man aufgenommen hat, so lang wird der Loop. Danach lässt sie sich über mehr Takte strecken.
4. **Teile:** Intro, Strophe, Refrain, Bridge, Ende liegen als Kette oben. Die letzte Kachel „＋ Teil“ fügt einen Teil hinter dem gewählten an. Den gewählten Teil nochmal antippen öffnet sein Blatt: Art, Länge, Beat, früher/später, Kopie dahinter und Löschen (zweimal tippen). Modus **Teil** spielt den gewählten Teil in Schleife (Wechsel am nächsten Takt, wie bei einer Loop-Station), **Song** alles nacheinander.
5. **Beat & Pads:** Ein Beat-Stil für den Song (Boom Bap, Pop, House, Trap, Reggaeton, Rock, Lo-Fi, Funk), je Teil Aus/Leicht/Voll. 8 Drum- und 8 DJ-Pads, mit „● Pads aufnehmen“ landen sie im Takt eingerastet im Teil.
6. **💾 Song als MP3 oder WAV** über das Menü.

## Loop-Station und Noten (0.3)

Man fängt mit einem Loop an: ● tippen, singen oder beatboxen, nochmal tippen. Daraus werden Takte und Tempo. Jede weitere Aufnahme ist eine Zeile in der Zeitleiste, jedes Feld eine Wiederholung (immer, jede 2., jede 4., einmal). Oben liegen die Abschnitte (Strophe, Refrain …) als farbige Bänder. Gesummte Melodien werden zu Noten, die eigene Stimme („Aaah“) wird ein Instrument für die Tasten.

## Band aus Geräten (0.4)

Jedes Gerät kann ein einzelnes Instrument sein, weil es so mehr Spaß macht: ☰ → „Was ist dieses Gerät?“. Gäste werden beim Beitreten einmal gefragt. Die Rolle steht als Zeichen an ihrem Bläschen.

| Rolle | Spielen | ● Rec landet in |
|---|---|---|
| 🎛 Studio | alles wie bisher | – |
| 🖥 Bildschirm | nur die Zeitleiste, groß (z. B. Computer am Fernseher) | – |
| 🎤 Mikrofon | riesige Knöpfe Singen / Summen, Einzählen und Länge | Ton- oder Noten-Spur |
| 🎹 Keyboard | 8 Tasten der Song-Tonart, Klang wählbar, ± Oktave, mehrere Finger | Noten-Spur |
| 🎸 Gitarre | Akkorde der Tonart oben, über 6 Saiten wischen oder zupfen (Karplus-Strong) | Noten-Spur |
| 🎻 Bass | 8 tiefe Saiten-Töne der Tonleiter, 1 = Grundton | Noten-Spur |
| 🥁 Schlagzeug | 8 große Pads, oben fester, unten leiser | Schlagzeug-Spur |
| 🪇 Percussion | Rassel, Tamburin, Klanghölzer, Kastagnetten, Kuhglocke, Triangel, Guiro, Bongo, Conga – tippen oder das Handy schütteln (Bewegungssensor) | Schlagzeug-Spur |
| 💿 Scratch | Plattenteller drehen (vor, zurück, schnell, langsam), Cut-Knopf, Platten: Aaah, Fresh, Stab oder jeder Ton-Loop des Songs | Ton-Spur (der Gastgeber schneidet den Teller-Ausgang im Takt mit) |

**Eigene Ecke:** Ein Gast kann auch für sich sein (☰ oder Rollen-Blatt → „🎧 Für mich spielen“). Dann hat sein Gerät einen eigenen Takt und eigenen Ton (Kopfhörer), probiert Tempo und Spuren aus, und nichts davon stört die anderen; sie sehen nur 🎧 an seinem Bläschen. „⤴ In die Session geben“ schickt seine neuen Spuren samt Ton in die gemeinsame Session, mit ihren Feldern in den Abschnitten (sonst im ersten Abschnitt an). Tempo und Änderungen an Spuren der anderen bleiben in der Ecke; danach holt sich das Gerät wieder den Stand der Session.

Gäste spielen über den Gastgeber: Tasten, Schläge und Teller-Bewegungen gehen zu ihm, er hört sie sofort. Was ein Gast aufnimmt, schreibt er selbst ins gemeinsame Projekt.

**Kopieren:** ⚙ einer Spur → „⧉ Spur verdoppeln“ (auch mit Ton) oder Noten „→ in“ eine andere Noten-Spur einfügen (passend wiederholt oder gekürzt, Schlagzeug nur zu Schlagzeug). In der Zeitleiste hat jedes angeschaltete Feld einen Griff ⟩: nach rechts ziehen kopiert den Loop über die nächsten Felder, auch über Abschnitte hinweg. Pads aus „Beat & Pads“ landen mit ● Rec jetzt ebenfalls in einer Schlagzeug-Spur.

**Speichern:** ☰ → Song als MP3 (160 kbit/s, mit lamejs, LGPL, liegt als `lame.min.js` bei und wird erst beim Speichern geladen) oder als WAV.

## Raster, Noten bearbeiten, sauberes Mikrofon (0.5)

**Raster (Quantisieren):** Jede Spur hat unter ⚙ „Im Takt einrasten“: Aus, ¼, ⅛, 1⁄16, Triolen, dazu „Nur halb“ (zieht nur den halben Weg, klingt lockerer). Noten werden so gespeichert, wie sie gespielt wurden; das Raster wirkt erst beim Abspielen und Zeichnen. Man kann es also jederzeit umstellen oder ausschalten, ohne etwas zu verlieren. „Im Takt“ bei den Pads legt nur fest, womit eine neue Spur anfängt. Ton-Spuren (Beatbox, Klopfen) rasten auch ein: Loopwerk sucht die Einsätze, schiebt jeden auf die nächste Rasterlinie und streckt die Stücke dazwischen passend (Tonhöhe bleibt).

**Klavierrolle:** ⚙ einer Noten- oder Schlagzeug-Spur zeigt die Rolle, jetzt zum Anfassen. Leere Stelle tippen setzt eine Note, Note ziehen verschiebt sie in Zeit und Tonhöhe, am rechten Ende ziehen ändert die Länge, leere Stelle ziehen blättert. Unter der Rolle dieselben Schritte als Knöpfe (‹ › wählt die Note, ◀ ▶ ▼ ▲, kürzer/länger, 🗑), damit es auch mit Controller und Tastatur geht. Töne der Song-Tonart sind hell, die anderen dunkel. Beim Abspielen läuft ein Strich mit.

**Mikrofon hört die eigenen Spuren nicht mehr:** Wer über Lautsprecher aufnimmt, hat sonst die laufenden Loops in jeder neuen Spur, und es wird Schicht für Schicht matschiger. Auf den Echo-Filter des Browsers ist kein Verlass. Loopwerk schreibt deshalb beim Aufnehmen mit, was aus dem Lautsprecher kommt (gleiche Uhr wie das Mikrofon), und rechnet es danach heraus (`DSP.echoWeg`): Verzug und Raumklang als bestes Filter schätzen (Wiener-Lösung per Levinson, zweiter Durchgang gewichtet auf Stellen ohne Stimme, z. B. das Einzählen), abziehen, den Rest je Frequenz herunterregeln. Das läuft in einem Worker (`dsp.js` lädt sich dort selbst), damit der Takt nicht stolpert. Schalter unter ☰ → Mikrofon; dort steht auch, was die letzte Aufnahme ergab.

**Verzug gemessen statt geschätzt:** Aus demselben Echo ergibt sich, wie lange der Ton vom Lautsprecher bis in die Aufnahme braucht. Diesen Wert nimmt Loopwerk ab dann zum Ausrichten neuer Aufnahmen (☰ zeigt „Gerät gemessen: … ms“). „Aufnahme-Versatz“ bleibt als Feinregler obendrauf.

Gemessen mit Testsignalen: Verzug auf unter 0,1 ms genau, Echo ohne Stimme 20–55 dB leiser, mit lauter Stimme darüber rund 10 dB. Mit echtem Handy-Lautsprecher und Mikrofon noch nicht ausprobiert.

## Was automatisch passiert

- **Tempo:** Die erste Spur gibt das Tempo vor (erkannt per Einsatz-Hüllkurve und Autokorrelation). Jede weitere Spur wird ohne Tonhöhenänderung darauf gestreckt (WSOLA). BPM jederzeit änderbar, alle Spuren ziehen mit.
- **Tonart:** Erkannt per Chroma und Krumhansl-Profilen. Die erste Spur mit Tönen setzt die Tonart des Songs, jede weitere wird auf dem kürzesten Weg (−6…+5 Halbtöne) dorthin transponiert. Schlagzeug-Loops bleiben, wie sie sind. Tonart des Songs ändern verschiebt alles mit.
- **Autotune** (je Spur, aus/sanft/hart): Tonhöhe per YIN, dann TD-PSOLA auf die Tonleiter des Songs.
- **Zuschnitt:** Das Fenster rastet auf das Schlagraster der Quelle ein und schlägt eine Länge von 2 Takten ab dem ersten Schlag vor.
- **Auto-Effekte:** Intro öffnet einen Filter, Refrain beginnt mit Becken, vor dem Refrain ein Riser, das Ende blendet aus.
- **Strecken:** Eine 1-Takt-Aufnahme lässt sich über 2, 3, 4 … Takte strecken (oder auf ½ stauchen).

## Quellen

| Quelle | Weg |
|---|---|
| Eigene Aufnahme | Mikrofon im Takt; die laufenden Spuren werden nach der Aufnahme herausgerechnet |
| YouTube, SoundCloud | Link einfügen, eingebetteter Spieler, **Mitschneiden**: am Computer genau über den Tab-Ton (`getDisplayMedia`), am Handy übers Mikrofon. Danach Zuschnitt |
| Freie Musik | Openverse (Jamendo, Freesound, ccMixter, Wikimedia …) und Internet Archive, ohne Schlüssel. Direkt geladen, wenn der Server es erlaubt, sonst beim Abspielen mitgeschnitten. Urheber und Lizenz stehen unter ☰ → Quellen |
| Datei | jede Ton- oder Videodatei |
| Starter-Klänge | im Code erzeugt, immer in der Tonart des Songs |

Warum Mitschneiden: Die Spieler von YouTube und SoundCloud lassen sich nicht anzapfen, Web Audio bekommt ihren Ton nicht. Nur ein echter Mitschnitt macht daraus einen Loop, den man strecken, transponieren und autotunen kann.

## Runde (bis 4)

Jeder sieht dasselbe Projekt und darf alles ändern: Spuren aufnehmen, Kacheln schalten, Teile bauen, trommeln. Der Gastgeber gibt den Takt vor und spielt den Ton, die anderen Geräte sind Fernbedienung und Mikrofon. Wer woanders sitzt, schaltet im Menü „Ton auch auf diesem Gerät“ ein, dann folgt sein Gerät dem Takt des Gastgebers. Der Ton neuer Spuren reist in Stücken (24 kHz mono) zu allen.

## Bedienung am Handy (0.2)

Hochformat: Teile-Kette, darunter umschaltbar „Spuren“ oder „Beat & Pads“, unten Teil/Song, großer Play-Knopf und Aufnahme. Querformat und Tablet zeigen beides nebeneinander. Alle Knöpfe sind mindestens 44 px hoch, Schrift ab 15 px. Tempo öffnet ein eigenes Blatt mit großen ±-Tasten, Regler und Tap.

## Grenzen dieses Entwurfs

- Ausprobiert mit erzeugten Testsignalen, Fake-Mikrofon und dem Runde-Prüfstand. Mit echten YouTube- und SoundCloud-Links und echter Musik noch nicht.
- Die Verzögerung von Mikrofon und Lautsprecher wird gemessen, sobald einmal über Lautsprecher aufgenommen wurde; vorher (und mit Kopfhörern) ist sie geschätzt. Passt eine Aufnahme nicht genau, hilft „Versatz“ in der Spur oder „Aufnahme-Versatz“ im Menü.
- Gäste einer Runde nehmen weiter ohne Herausrechnen auf: der Ton kommt vom Gerät des Gastgebers, ihr Gerät weiß nicht, was gerade lief.
- Verzerrt der Lautsprecher stark (kleines Handy, sehr laut), bleibt ein Rest der laufenden Spuren hörbar.
- Der Tab-Mitschnitt braucht in der CoMsole `display-capture` im Spielrahmen (ist eingetragen) und Chrome oder Edge am Computer. Safari und Handys nehmen das Mikrofon.
- Schütteln braucht einen Bewegungssensor (Handy). Am iPhone fragt der Browser einmal um Erlaubnis.
- Tonart-Erkennung verwechselt manchmal Dur und die parallele Moll-Tonart. Für das Angleichen ist das egal (gleiche Töne), nur der Name stimmt dann nicht.
- Mitschnitte aus YouTube und SoundCloud sind für das eigene Spielen gedacht. Zum Weitergeben eigene Aufnahmen, Starter-Klänge oder freie Musik mit Namensnennung nehmen.

## Nächste Schritte

- Echte Links und Musik durchtesten. Herausrechnen und gemessenen Verzug auf echten Handys prüfen (iPhone, Android, Bluetooth-Box).
- Rolle: mehrere Noten auf einmal wählen, Anschlagstärke ändern, Rückgängig.
- Gesang vom Beat trennen (Stimme/Instrument), Handshake hat dafür schon Ideen.
- Mehr Pads-Sätze (808, Vocal-Chops) und Fills am Teilende.
- Scratch eines Gastes auch auf seinem eigenen Gerät aufnehmen; Laufzeit zum Gastgeber ausmessen.
- Gitarre mit Barré-Griffen frei wählen, Bass mit Bünden.
- Song als Karte teilen: Projekt samt Ton als Datei, die man per WhatsApp schickt.
