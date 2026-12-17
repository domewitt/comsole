# Teekesselchen – Konzept

Stand: Entwurf 0.1, spielbar (`index.html`). Abweichung vom ersten Plan: Wer rät, sagt das Wort laut, und einer der Kessel bestätigt mit „Richtig!“ oder „Daneben“. Getippt wird nichts. Wer daneben liegt, darf erst nach dem nächsten Hinweis wieder raten. Ein Kessel, der seine Bedeutung nicht kennt, kann vor dem ersten Hinweis einmal „Kenn ich nicht“ drücken (neues Wort).

## Worum es geht

Ein Wort mit zwei Bedeutungen, zum Beispiel *Schloss*. Zwei Spieler bekommen es geheim, jeder sieht nur **seine** Bedeutung (Burg bzw. Türschloss). Abwechselnd sagen sie laut einen Hinweis: „Mein Teekesselchen hat Türme.“ – „Und meins steckt in der Haustür.“ Die anderen raten, so früh wie möglich.

## Ablauf in der Runde (jeder auf seinem Gerät, 3 bis 8)

1. Der Gastgeber (Platz 0) startet. Er lost das Wort und die beiden **Kessel** aus und schickt jedem Gerät nur, was es sehen darf:
   - Kessel 1 und Kessel 2: Wort, eigene Bedeutung, ein kleines Bild/Emoji dazu.
   - Alle anderen (Rater): nur „Kessel sind Anna und Ben“ und den Rate-Knopf.
2. Die Kessel tippen nach jedem gesagten Hinweis auf **Hinweis gegeben**. Das zählt die Hinweise mit (Anzeige bei allen: 1, 2, 3 …).
3. Wer es weiß, drückt **Ich weiß es!** und spricht/tippt das Wort. Der Gastgeber prüft (Liste der erlaubten Schreibweisen), bei Treffer ist die Runde vorbei.
4. Punkte: Rater bekommt mehr, je weniger Hinweise nötig waren (z. B. 6 − Hinweise, mindestens 1). Die Kessel bekommen zusammen Punkte, wenn jemand es vor dem 6. Hinweis errät – so lohnt es sich nicht, zu verschlüsseln.
5. Nach dem Treffer zeigen alle Geräte groß beide Bedeutungen. Nächste Runde: die nächsten zwei Spieler sind Kessel.
6. Nach so vielen Runden, dass jeder zweimal Kessel war: Siegerehrung, „Nochmal“ und „Zum Hauptmenü“.

Allein auf einem Gerät (ohne Runde): „Weitergeben“-Modus – das Handy geht reihum, Kessel 1 sieht seine Bedeutung, Display wird verdeckt, Kessel 2 sieht seine.

## Technik

- `window.CoMsoleRunde` wie in `REGELN.md`; der Gastgeber entscheidet alles und schickt den Stand mit `sende(daten, platz)` gezielt an jeden Platz (die geheime Bedeutung nie an alle).
- Spät Dazukommende: bei `beiSpielern` den Stand für diesen Platz noch einmal schicken.
- Wortliste in `woerter.js` (`TEEKESSELCHEN`), Format unten.
- Pflichten aus der Bauanleitung: Spielmenü (☰, START, Esc), `?bild`, `?test`, Controller ganz bedienbar.

## Wortliste

Je Eintrag: Wort, Bedeutung 1, Bedeutung 2, gern ein Emoji je Bedeutung. Alles kindgerecht. Bitte nur echte Teekesselchen (gleich geschrieben), keine bloßen Ähnlichkeiten.
