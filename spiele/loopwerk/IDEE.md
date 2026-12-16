# Loopwerk – die Idee

Ein Loop-Studio, in dem in fünf Minuten ein Song entsteht, der nach etwas klingt. Leicht bedienbar geht vor Funktionsumfang.

## So fühlt es sich an

1. **Startbild:** „Mit Starter-Klängen loslegen“ legt Akkorde, Bass, Melodie und Fläche in a-Moll an, verteilt sie auf Intro, Strophe, Refrain, Ende und spielt sofort.
2. **Kacheln:** Jede Spur ist eine Kachel. Antippen schaltet sie im gewählten Teil an oder aus. ⚙ öffnet Länge, Tonlage, Autotune, Lautstärke.
3. **● Aufnehmen:** Ein Blatt fragt zwei Dinge: Einzählen (ohne, 1 oder 2 Takte, mit großer Countdown-Zahl) und Länge (1, 2, 4, 8 Takte oder „bis Stopp“). Bei fester Länge hört die Aufnahme von selbst auf. Bei „bis Stopp“ beendet nochmal ● am Taktende, und so viele Takte man aufgenommen hat, so lang wird der Loop. Danach lässt sie sich über mehr Takte strecken.
4. **Teile:** Intro, Strophe, Refrain, Bridge, Ende liegen als Kette oben. Die letzte Kachel „＋ Teil“ fügt einen Teil hinter dem gewählten an. Den gewählten Teil nochmal antippen öffnet sein Blatt: Art, Länge, Beat, früher/später, Kopie dahinter und Löschen (zweimal tippen). Modus **Teil** spielt den gewählten Teil in Schleife (Wechsel am nächsten Takt, wie bei einer Loop-Station), **Song** alles nacheinander.
5. **Beat & Pads:** Ein Beat-Stil für den Song (Boom Bap, Pop, House, Trap, Reggaeton, Rock, Lo-Fi, Funk), je Teil Aus/Leicht/Voll. 8 Drum- und 8 DJ-Pads, mit „● Pads aufnehmen“ landen sie im Takt eingerastet im Teil.
6. **💾 Song als WAV** über das Menü.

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
| Eigene Aufnahme | Mikrofon im Takt, mit Echo-Unterdrückung (der Beat bleibt draußen) |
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
- Die Verzögerung von Mikrofon und Lautsprecher ist geschätzt. Passt eine Aufnahme nicht genau, hilft „Versatz“ in der Spur oder „Aufnahme-Versatz“ im Menü.
- Der Tab-Mitschnitt braucht in der CoMsole `display-capture` im Spielrahmen (ist eingetragen) und Chrome oder Edge am Computer. Safari und Handys nehmen das Mikrofon.
- Tonart-Erkennung verwechselt manchmal Dur und die parallele Moll-Tonart. Für das Angleichen ist das egal (gleiche Töne), nur der Name stimmt dann nicht.
- Mitschnitte aus YouTube und SoundCloud sind für das eigene Spielen gedacht. Zum Weitergeben eigene Aufnahmen, Starter-Klänge oder freie Musik mit Namensnennung nehmen.

## Nächste Schritte

- Echte Links und Musik durchtesten, Latenz je Gerät einmessen (Klick abspielen und mit dem Mikro zurückhören).
- Gesang vom Beat trennen (Stimme/Instrument), Handshake hat dafür schon Ideen.
- Mehr Pads-Sätze (808, Percussion, Vocal-Chops) und Fills am Teilende.
- Song als Karte teilen: Projekt samt Ton als Datei, die man per WhatsApp schickt.
