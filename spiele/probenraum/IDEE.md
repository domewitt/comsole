# Probenraum neu gedacht

Stand 22.12.2026. Entwurf, noch nichts davon gebaut. „Heute“ meint Version 0.16 im Zweig `dev`.

## Die Idee in einem Satz

Link rein, Akkordblatt raus. Auf dem Blatt läuft der Song mit, und für Gesang, Begleitung, Bass und Schlagzeug wählst du einzeln, ob das **Original** spielt, die **Band** oder **niemand**, weil du es selbst spielst.

## Warum es sich heute nicht so anfühlt

Die meisten Bausteine sind da: Trennung in vier Spuren, Takt, Akkorde, Text, Noten, Stile, MIDI. Sie hängen aber falsch zusammen.

| Heute | Folge |
|---|---|
| Original und Band sind zwei Welten. Das Original steckt unter „Mehr“, mit eigenen Knöpfen je Spur | „Gesang vom Original, Bass von der Band, Klavier ich“ ist umständlich |
| Das Akkordblatt ist eine Unterseite | Dabei ist es das, worum es geht |
| Außer „Original“ und „Noten“ spielt jeder Stil ein festes Muster auf den Akkorden. Gehörter Bass und gehörtes Schlagzeug fallen weg | Techno klingt bei jedem Song fast gleich, der Song geht verloren |
| 3/4 gibt es nur, wenn der Song schon im 3/4-Takt steht | Aus einem 4/4-Song wird kein Walzer |
| Noten liegen auf 16 Schritten je Takt, das Schlagzeug kennt nur Kick, Snare, Hi-Hat | Triolen, Toms, Becken und Dynamik gehen verloren |
| Die Akkorde stimmen zu etwa 79 % der Zeit (33 gemessene Songs) | Ungefähr jede fünfte Stelle ist falsch. Schnelles Korrigieren gehört deshalb fest dazu |

## Der neue Kern: drei Schichten

```
AUFNAHME            GERÜST                        FASSUNG
4 Originalspuren    was der Song ist              was du daraus machst
+ Zeitkarte         Tonart, Takt, Teile,          Stil, Tonart, Tempo, Taktart,
(Schlag → Sekunde)  Akkorde, Text, Melodie,       Instrumente, wer spielt welche
                    Bass, Schlagzeug              Spur, je Teil änderbar
```

- **Aufnahme** wird nie verändert. Die Zeitkarte sagt, bei welcher Sekunde jeder Schlag liegt.
- **Gerüst** ist das MIDI. Es steht in Schlägen statt in Sekunden, mit genauem Versatz und Lautstärke je Note. Man kann es korrigieren.
- **Fassung** ist nur ein Rezept. Ein Song kann viele haben: „Original“, „Techno in a-Moll“, „Walzer für Oma“. Umschalten zerstört nichts.

So laufen Original und Band immer auf derselben Uhr.

## Der eine Bildschirm

```
 ‹  Songtitel                        96 BPM · A-Dur · 4/4
 ┌─ Strophe 1 ──────────────────────────────────────────┐
 │   A                      F♯m                         │
 │   Textzeile mit Akkorden genau über der Silbe        │
 │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░                              │
 └──────────────────────────────────────────────────────┘
 Gesang       [Original]  Band   Aus     Flöte
 Begleitung    Original   Band  [Aus]    ← spielst du
 Bass          Original  [Band]  Aus     Kontrabass
 Schlagzeug   [Original]  Band   Aus     Akustik

  ▶    Tempo 100 %    Tonart ±0    Stil: Original    Schleife
```

- Umschalten geht mitten im Song, ohne Aussetzer.
- Einen Teil antippen: Schleife, oder andere Besetzung nur für diesen Teil.
- Einen Akkord antippen: die drei wahrscheinlichsten Alternativen, dazu „überall so“ für alle gleichen Stellen.

## Der Weg vom Link zum Blatt

1. **Ton holen.** YouTube-Link: Der Song läuft einmal durch, die Karte schneidet den Ton des Tabs mit. Neu dazu: **eigene Audiodatei** hineinziehen. Dann fällt das Durchhören weg, und es sollte auch auf Handys gehen.
2. **Zerlegen** in Gesang, Bass, Schlagzeug, Rest (Demucs, vorhanden). „Rest“ ist die Begleitung. Gitarre und Klavier bleiben dort zusammen.
3. **Takt, Akkorde, Teile, Text** (Modelle vorhanden). Neu: Teile heißen Strophe und Refrain statt A und B. Das lässt sich aus wiederholten Akkorden und wiederholtem Text ableiten.
4. **Noten je Spur**, nur noch aus den getrennten Spuren. Die alte Erkennung aus dem Gesamtmix fällt weg.
5. **Blatt zeigen**, sobald Takt und Akkorde da sind. Text und Noten kommen nach.

Gerechnet wird weiter im Browser, ohne Server. Zum Vergleich: Ein Song von 178 Sekunden war bei der Messung in 34 Sekunden zerlegt, der Text dauerte 35 bis 50 Sekunden.

## Wie aus dem Gerüst ein anderer Stil wird

Ein Stil ist kein Muster mehr, sondern ein **Arrangeur**. Er behält, woran man den Song erkennt (Melodie, Akkordfolge, Teile, markante Bassläufe), und ersetzt den Rest.

| Spur | Bleibt vom Song | Kommt vom Stil |
|---|---|---|
| Melodie | Töne und Betonungen | Rhythmus angepasst, Instrument |
| Akkorde | Folge und Wechselstellen | Lage, Anschlag, Fläche oder Stakkato |
| Bass | Zieltöne auf den Wechseln, bekannte Läufe | Rhythmus (Techno: zwischen den Kicks) |
| Schlagzeug | Übergänge, laute und leise Teile | Beat, Klang |
| Ablauf | Strophe, Refrain, Steigerung | Techno: Aufbau vor dem Refrain, dann voll |

### 4/4 zu 3/4

Abschneiden klingt kaputt. Stattdessen wird **jeder halbe 4/4-Takt zu einem Walzertakt**. Der erste Schlag wird doppelt so lang, der zweite bleibt:

```
4/4   | 1   2   | 3   4   |
3/4   | 1 – 2 3 | 1 – 2 3 |      lang – kurz, lang – kurz
```

Alles, was auf der Eins und der Drei lag, liegt danach auf einer Eins. Melodie, Akkorde und Bass wandern nach derselben Regel mit. Umgekehrt (3/4 zu 4/4) wird die Eins gekürzt.

## Was mit dem Original zusammen geht

| Änderung | Originalspuren | Band |
|---|---|---|
| Spuren an und aus | ja | ja |
| Tonart | ja, wenige Halbtöne klingen gut, weit weg wird künstlich | ja, beliebig |
| Tempo | ja, in Grenzen | ja, beliebig |
| Techno, Bossa und andere Stile im 4/4 | **Gesang ja**: die echte Stimme über neuer Band | ja |
| Andere Taktart | nein, die Stimme würde leiern | ja, Melodie spielt ein Instrument oder du singst |

Die echte Stimme über einer neuen Band dürfte am meisten Spaß machen. Dafür muss sie auf ein festes Tempo gezogen werden, Schlag für Schlag. `dehnen.js` kann heute nur ein Tempo für den ganzen Song.

## Bessere Ohren

| Aufgabe | Heute | Vorschlag |
|---|---|---|
| Melodie | eigenes Verfahren, etwa 71 % Übereinstimmung mit einem Vergleichsverfahren | **GAME** testen: für Gesang gemacht, auch für getrennte Stimmen, MIT-Lizenz, ONNX-Fassung mit 46 MB. Ob es im Browser läuft, ist offen |
| Schlagzeug | 3 Klänge, nur an künstlichen Songs gemessen | eigenes Verfahren auf der getrennten Spur um Toms und Becken erweitern, an echten Songs messen |
| Bass | 95 % auf 6 künstlichen Songs | erst an echten Songs messen |
| Begleitung | Akkorde plus Anschlagmuster | so lassen. Einzelne Gitarrentöne nachzubauen klang schon einmal schlecht |

Nicht genommen: **MuScriptor** (Juli 2026) schreibt ganze Bands in Noten. Die Gewichte sind aber nur für nichtkommerzielle Nutzung frei, und die Bedingungen verlangen die Rechte an jedem Song, den man umschreibt. **ADTOF** (Schlagzeug) ist ebenfalls nur nichtkommerziell frei.

## YouTube: der wunde Punkt

Die Entwicklerregeln von YouTube untersagen Anwendungen, den Ton von Videos zu trennen oder zu speichern. Genau das macht die Karte schon heute, und sie ist öffentlich. Das ist keine Rechtsberatung, aber ein echtes Risiko für die Seite.

Vorschlag:

- Die eigene Audiodatei wird gleichwertiger Weg neben dem Link.
- Mitschnitt und Spuren bleiben auf dem Gerät. Sie wandern nie in eine Karte und nie in eine Runde.
- Ob der Link-Weg in der öffentlichen Karte bleibt, entscheidet Dominik.

## Reihenfolge

1. **Hörprobe.** Ein Song mit von Hand geprüftem Gerüst, daraus Techno mit Originalgesang und ein Walzer. Klingt das mit fehlerfreiem Gerüst nicht gut, helfen auch bessere Ohren nicht. Dann ändern wir den Arrangeur, bevor der Rest umgebaut wird.
2. **Ein Bildschirm.** Blatt als Hauptseite, je Spur Original, Band, Aus. Dazu die Audiodatei als Quelle.
3. **Gerüst.** Noten in Schlägen statt 16 Schritten, Korrigieren mit Vorschlägen, GAME gegen die heutige Melodie messen. Alte Songs werden übernommen.
4. **Arrangeur.** Die vorhandenen Stile nach und nach umstellen, dazu 3/4 und zurück.
5. **Fassungen.** Speichern, je Teil besetzen, als MIDI ausgeben.

Nach jedem Schritt gibt es eine spielbare Karte und ein Hörurteil.
