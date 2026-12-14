# Balancing-Studie (15.11.2026)

Ziel: prüfen, ob sich Waffen, Bauteile, Gegner-Leiter und Forschung „rund“ spielen, und dort nachstellen, wo die Messung Ausreißer zeigt. Der Crusher sollte dabei ausdrücklich deutlich schwächer werden.

## Kurzfassung

- **7.207 Kämpfe** Computer gegen Computer, ohne Anzeige, dazu ein Rechenmodell für Forschungspunkte.
- **Waffen lagen weit auseinander:** Trommel 83 % Siege, Säge 11 %. Jetzt liegen sechs der sieben Waffen zwischen 39 % und 66 %.
- **Crusher:** Mit einem auf Synergie getrimmten Spätspiel-Bot hatte er den Schadensfaktor 20,3 – Trommel, Axt und Flipper lagen bei 3,4 bis 4,2. Ein Griff von gut zwei Sekunden reichte für den K.o. Jetzt: Faktor 8,8, Griffe halb so lang, doppelte Pause.
- **Säge war wirkungslos**, weil ihre feinen Schnitte an jeder Panzerung abprallten. Behoben.
- **Trommel gewann über den Rückstoß**, nicht über Schaden: Sie warf den Gegner dauernd aus der Bahn. Rückstoß halbiert.
- **Nicht geändert:** Forschungskosten, Belohnungen, Gegner-Budget. Das Modell zeigt eine brauchbare Kurve (früh großzügig, ab Stufe 60 eng).
- **Offen:** Der Crusher ist in Computerhand jetzt klar die schwächste Waffe. Ob er sich für dich richtig anfühlt, musst du spielen. Einige Bauteile (Magnete I, Kreisel-Regler) schneiden im Test schlecht ab; das kann am Computer-Piloten liegen.

## 1. Theorie: Wie erfolgreiche Spiele balancen

Aus der Recherche habe ich fünf Grundsätze mitgenommen:

1. **Nicht alles gleich stark, aber alles brauchbar.** Die Macher von Slay the Spire wollten keine gleich starken Karten, sondern Karten mit Zweck. Als Einzelspieler-Spiel müssen Optionen nicht gleichwertig sein ([Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)).
2. **Messen statt meinen.** Slay the Spire wertet aus, wie oft etwas gewählt wird und wie oft es gewinnt. Zu selten gewählt heißt „existiert praktisch nicht“, zu hohe Siegquote heißt zu stark. Die Zahlen zeigen die Stelle, die Entscheidung bleibt Handarbeit.
3. **Zu schwach fühlt sich betrogen an, zu stark fühlt sich nach Schummeln an.** So steht es im Balance-Leitfaden der Brotato-Community ([Brotato-Wiki](https://brotato.wiki.spellsandguns.com/Modding/Balance_Guide)). Dazu: Starkes kostet mehr, Spezielles weniger; ein Nachteil gehört an Dinge, die fast jedem Aufbau nützen.
4. **Preise wachsen mit dem Fortschritt.** In Brotato gilt: Preis = Grundpreis + Welle + Grundpreis × 0,1 × Welle. So entwertet wachsendes Einkommen die Entscheidungen nicht ([Brotato-Wiki, Shop](https://brotato.wiki.spellsandguns.com/Shop)).
5. **Abnehmender Ertrag und Deckel.** Brotatos Panzerung bringt pro Punkt immer weniger (15 Punkte = 50 %, 30 Punkte = 67 %), Ausweichen ist bei 60 % gedeckelt ([Armor](https://brotato.wiki.spellsandguns.com/Armor), [Dodge](https://brotato.wiki.spellsandguns.com/Dodge)). Kein Wert darf allein das Spiel entscheiden.

Übertragen auf Roboterkampf Arena:

| Grundsatz | Prüfung hier |
|---|---|
| alles brauchbar | Siegquote jeder Waffe gegen alle anderen; Ziel 35–65 % |
| messen | drei Messreihen plus zwei Prüfstände, siehe unten |
| stark kostet mehr | Siegquote je Energiepunkt für jedes Bauteil |
| Preise wachsen mit | Einkommen an Forschungspunkten gegen Forschungskosten je Stufe |
| Deckel | Schadensfaktor einer Waffe mit maximaler Synergie |

Eine direkte Aussage der Brotato-Entwickler zum Balancing habe ich nicht gefunden; die Quellen dazu sind Community-Wikis.

## 2. Methode

Alle Kämpfe laufen mit der echten Physik und den Computer-Piloten des Spiels, nur ohne Anzeige (rund 1 Sekunde Rechenzeit je Kampf). Werkzeug: `werkzeug/studie/` (`lauf.sh` startet alles).

| Messreihe | Was sie misst | Kämpfe (Abschluss) |
|---|---|---|
| Waffen | jede Waffe gegen jede andere, Stufe I, III und V, gleicher Unterbau, beide Seiten, 6 Durchgänge | 756 |
| Bauteile | Basis-Bot mit einem getauschten Teil gegen drei Gegner | 1.116 |
| Leiter | Leiter-Gegner Stufe n gegen Stufe n+3, n+6, n+10 | 180 |
| Spieler-Ersatz | bester Pilot mit Auto-Attack gegen den Leiter-Gegner mit dessen eigenem Piloten | 140 |
| Prüfstand | Waffe gegen ein wehrloses Ziel: Schaden je Sekunde, Zeit bis K.o. | 126 |
| Prüfstand Synergie | dasselbe mit einem auf Synergie getrimmten Spätspiel-Bot | 21 |

Dazu ein Rechenmodell (`oeko.mjs`): Forschungspunkte je Stufe aus Siegen, Niederlagen und Aufträgen gegen die Kosten der Reaktoren.

**Grenzen der Methode**

- Der Computer fährt anders als du. Was er schlecht bedient (Crusher greifen, mit Kreisel-Regler lenken), wirkt schwächer, als es in deiner Hand ist.
- Zwei Läufe mit denselben Werten weichen um bis zu 8 Prozentpunkte voneinander ab (bei 108 Kämpfen je Waffe). Die Abschlussmessung hat deshalb die doppelte Stichprobe. Unterschiede unter 7 Punkten deute ich nicht.
- Fahrassistent, Finisher und Hausbots sind nicht Teil der Messung.

## 3. Befunde vorher

### Waffen

Siegquote gegen alle anderen Waffen:

| Waffe | Stufe I | Stufe III | Stufe V | gesamt |
|---|---|---|---|---|
| Trommel | 75 % | 83 % | 92 % | **83 %** |
| Vertikalspinner | 60 % | 56 % | 64 % | 60 % |
| Flipper | 86 % | 58 % | 33 % | 59 % |
| Axt | 43 % | 67 % | 64 % | 58 % |
| Horizontalspinner | 64 % | 50 % | 43 % | 52 % |
| Crusher | 14 % | 31 % | 35 % | 26 % |
| Kreissäge | 8 % | 6 % | 19 % | **11 %** |

- 82 % aller Kämpfe endeten, weil Akku oder Steuerung zerstört wurden, 10 % durch Umkippen, 8 % nach Zeit.
- Die Säge kam am Prüfstand auf Stufe V nur auf 0,6 Schaden je Sekunde (Vertikalspinner: 19). Ursache: Ihre vielen kleinen Schnitte blieben unter der Abprall-Schwelle gepanzerter Sektionen.

### Crusher

In Computerhand war er schwach (26 %), am einfachen Prüfstand unauffällig (12–14 Schaden je Sekunde auf Stufe V). Dein Eindruck „viel zu stark“ ließ sich erst mit einem Bot nachstellen, wie man ihn im Spätspiel baut:

| Stufe V, Synergie-Bot | Schadensfaktor | K.o. am wehrlosen Ziel |
|---|---|---|
| Crusher | **20,3** | nach 6 s im besten Lauf, bei nur 2,3 s Griff |
| Kreissäge | 5,9 | nie (prallte ab) |
| Flipper | 4,2 | 34–42 s |
| Trommel | 3,6 | 9–10 s |
| Axt | 3,4 | 10–24 s |
| Horizontalspinner | 1,6 | 10–15 s |
| Vertikalspinner | 1,3 | 12–58 s |

Drei Dinge multiplizierten sich: Stufenfaktor ×3,0 auf Stufe V (andere höchstens ×1,65), Synergie bis ×2,25 (andere höchstens ×1,35) und Griffe von bis zu 5,4 Sekunden, in denen der Gegner nichts tun kann. Der Computer nutzt das kaum, weil er selten sauber greift.

### Bauteile

Zwei Läufe mit je 36 Kämpfen je Variante. Nur was in beiden gleich ausfiel:

| Bauteil | Energie gegenüber Basis | Siegquote gegenüber Basis |
|---|---|---|
| Front: Gabel statt Keil | +3 | +22 bis +25 Punkte |
| Chassis: Flachbau | +8 | +11 bis +19 |
| Chassis: Breit | +6 | +7 bis +22 |
| Front: Kufen statt Keil | −3 | −18 bis −19 |
| Front: keine | −6 | −39 |
| Haftmagnete I | +6 | −14 bis −21 |
| Horizontalspinner II statt Vertikalspinner II | +2 | −22 bis −33 |

Die Gabel war für 3 Energie das mit Abstand beste Geschäft. Bei den übrigen Teilen (Steuerungen, Antriebe, Materialien) widersprachen sich die beiden Läufe; dazu ist keine Aussage möglich.

### Leiter

Die niedrigere Stufe gewann gegen eine um 3 Stufen höhere in 64 % der Kämpfe, gegen eine um 6 höhere in 62 %, gegen eine um 10 höhere in 28 %. Kleine Stufenschritte machten Gegner also im Schnitt nicht stärker. Hauptgrund: Gegner mit Säge (20 % Siege) oder Crusher (12 %) waren Freilose.

### Forschungspunkte

Annahmen: je Stufe ein Sieg und eine Niederlage, Aufträge nach und nach bis Stufe 40.

| Stufe | Punkte gesamt | Gegner-Budget | Reaktoren bis dahin | Anteil am Einkommen |
|---|---|---|---|---|
| 10 | 3.532 | 100 | 340 | 10 % |
| 20 | 7.283 | 150 | 1.500 | 21 % |
| 30 | 12.265 | 200 | 3.100 | 25 % |
| 40 | 17.426 | 250 | 4.250 | 24 % |
| 60 | 26.604 | 350 | 10.350 | 39 % |
| 80 | 37.702 | 450 | 18.850 | 50 % |

- Steckt man die Hälfte des Einkommens in Energie, hat man auf Stufe 10 rund 165 Energie gegen 100 des Gegners (Faktor 1,65), auf Stufe 40 rund 325 gegen 250 (1,3), ab Stufe 70 Gleichstand.
- Alle Waffen bis Stufe V kosten zusammen 6.185 Punkte, alle Reaktoren 39.500, der Fahrassistent 7.500.
- Das entspricht dem Muster „früh großzügig, später eng“. Ich habe hier nichts geändert.

## 4. Was ich geändert habe

### Crusher (deutlich schwächer)

| Wert | vorher | nachher |
|---|---|---|
| Stufenfaktor I–V | 0,7 / 0,85 / 1,1 / 2,0 / 3,0 | 0,7 / 0,85 / 1,1 / 1,5 / 1,9 |
| Synergie Allrad | +0,45 | +0,20 |
| Synergie Stabilität | bis +0,60 | bis +0,25 |
| Synergie Schub | bis +0,20 | bis +0,10 |
| Dauer eines Griffs | 1,7 bis 5,4 s | 1,0 bis 2,7 s |
| Pause bis zum nächsten Griff | 1,1 s | 2,0 s |
| Abprall-Schwelle für sein Quetschen | voll | 35 % |

Die letzte Zeile ist ein Ausgleich: Ohne sie wären seine jetzt kleineren Quetscher an schwerer Panzerung komplett abgeprallt und er hätte gar keinen Schaden mehr gemacht (so gemessen in der ersten Runde).

### Übrige Waffen

| Waffe | Änderung | Grund |
|---|---|---|
| Trommel | Stufenfaktor 0,95–1,65 → 0,6–0,9; Rückstoß auf den Gegner halbiert (`trommelStoss`) | gewann 83 %; der Schadensabzug allein half kaum, erst der Rückstoß |
| Kreissäge | Stufenfaktor 1,0–1,4 → 2,6–3,4; nur 20 % der Abprall-Schwelle gelten für sie; 16 % statt 10 % der Rotorenergie je Schnitt; Durchschlag ins Innenleben 0,3 → 0,4 | war wirkungslos |
| Vertikalspinner | Stufe IV/V 1,15 / 1,3 → 1,05 / 1,15 | auf Stufe V 78–81 % |
| Axt | Stufe IV/V 1,15 / 1,5 → 1,05 / 1,3 | auf Stufe V 72–79 % |
| Flipper | Wurfhöhe I–V 0,35–0,85 m → 0,24–1,05 m | auf Stufe I 86 %, auf Stufe V 33 % |

### Bauteile

| Teil | Änderung |
|---|---|
| Gabel | 9 → 13 Energie |
| Rammbügel | 3 → 6 Energie |
| Haftmagnete | bremsen weniger (Tempo 0,95 / 0,9 → 0,98 / 0,95) |

Alle neuen Werte stehen im Balance-Tab und lassen sich dort verstellen. Wer die alten Standardwerte gespeichert hatte, bekommt automatisch die neuen.

## 5. Ergebnis nachher

### Waffen

| Waffe | vorher | nachher | Stufe I / III / V nachher |
|---|---|---|---|
| Vertikalspinner | 60 % | 66 % | 65 / 61 / 72 |
| Trommel | 83 % | 65 % | 58 / 64 / 72 |
| Axt | 58 % | 63 % | 56 / 71 / 62 |
| Flipper | 59 % | 58 % | 76 / 43 / 53 |
| Horizontalspinner | 52 % | 47 % | 54 / 53 / 35 |
| Kreissäge | 11 % | 39 % | 38 / 46 / 33 |
| Crusher | 26 % | 12 % | 3 / 12 / 21 |

Ohne den absichtlich geschwächten Crusher reicht die Spanne jetzt von 39 % bis 66 % (vorher 11 % bis 83 %). Gegen das Mittelfeld ist die Trommel ausgeglichen (Axt 38 %, Vertikalspinner 44 %, Flipper 56 %, Horizontalspinner 61 %); ihr Schnitt kommt von Siegen gegen Säge (89 %) und Crusher (100 %). Die Säge hält gegen Horizontalspinner (53 %) und Crusher mit, verliert aber weiter klar gegen Trommel (11 %) und Axt (17 %).

### Crusher im Vergleich

| Messung | vorher | nachher |
|---|---|---|
| Schadensfaktor, Synergie-Bot, Stufe V | 20,3 | 8,8 |
| Schaden je Sekunde, Synergie-Bot | bis 29 | 8 bis 12 |
| K.o. am wehrlosen Ziel, Synergie-Bot | 6 bis 26 s | 11 bis 22 s |
| Schaden je Sekunde, normaler Bot, Stufe V | 12 bis 14 | 8 bis 9 |
| Siegquote Computer gegen Computer | 26 % | 12 % |
| Spieler-Ersatz gegen Leiter-Gegner | 45 % | 5 % |

Zum Vergleich nachher am wehrlosen Ziel, Stufe V: Vertikalspinner 15–24 Schaden je Sekunde, Trommel 13–18, Säge 16, Axt 11–14, Flipper 11–13.

### Leiter

| Abstand | niedrigere Stufe gewinnt vorher | nachher |
|---|---|---|
| 3 Stufen | 64 % | 53 % |
| 6 Stufen | 62 % | 46 % |
| 10 Stufen | 28 % | 28 % |

Die Leiter steigt jetzt gleichmäßiger, weil Säge-Gegner keine Freilose mehr sind (20 % → 52 %). Gegner mit Crusher bleiben schwach (19 %), Gegner ohne Waffe auch (10 %).

### Kampfverlauf

90 % der Kämpfe enden durch zerstörten Akku oder zerstörte Steuerung (vorher 82 %), 7 % durch Umkippen, 3 % nach Zeit. Mittlere Dauer 26 Sekunden (vorher 31).

## 6. Was offen bleibt

- **Crusher von Hand prüfen.** In jeder Messung ist er jetzt die schwächste Waffe, im Spieler-Ersatz mit 5 % kaum noch brauchbar. Das liegt auch daran, dass der Computer schlecht greift. Wenn er dir zu schwach ist: Stufenfaktor IV/V oder `crusherGriff` im Balance-Tab anheben.
- **Akku und Steuerung entscheiden fast jeden Kampf.** Panzerung auf den Außenseiten ändert den Zustand, selten den Ausgang. Das ist eine Designfrage, keine Zahlenschraube: Entweder man macht den Schutz des Innenlebens zur bewussten Entscheidung, oder man senkt den Durchschlag.
- **Haftmagnete I** verlieren in beiden Läufen deutlich (−14 und −21 Punkte für 6 Energie), Magnete II nicht. Ursache unklar.
- **Flipper auf Stufe I** gewinnt weiter 76 %. Frühe Gegner haben keinen Aufrichter und bleiben nach einem Wurf liegen.
- **Horizontalspinner auf Stufe V** fällt auf 35 %.
- **Bosse** (jede zehnte Stufe) sind harte Sprünge: Der Spieler-Ersatz mit 101 Energie gewann gegen den Boss auf Stufe 20 (149 Energie) fast nie. Mit dem Einkommen aus dem Modell wäre man dort bei rund 220 Energie.
- **Computer-Gegner mit Crusher** sind leichte Beute. Wer das ändern will, muss dem Piloten das Greifen beibringen, nicht die Waffe stärken.
- **Rückstoß nach der Studie gesenkt (2026-11-15).** Rotortreffer geben nur noch den halben Stoß weiter (`rotorStoss` 0,5), und Treffer werfen höchstens 1,1 m hoch (`flugHoehe`; Flipper-Würfe ausgenommen). Gemessen an einem gleich schweren, wehrlosen Gegner auf Stufe I: Horizontalspinner 1,9 → 0,8 m je normalem Treffer, Vertikalspinner 0,85 → 0,5 m, Trommel 0,4 → 0,2 m. Die Siegquoten oben sind damit **nicht** neu gemessen.
- **Crusher-Biss statt Flächenschaden (2026-11-16).** Der Crusher zieht beim Halten keine Lebenspunkte mehr ab. Er drückt das Bauteil unter seiner Spitze kaputt: Rad, Front- oder Heckkante, Waffe, sonst den Deckel – und ist der aufgeknackt, Steuerung oder Akku (erst fast, beim zweiten Mal ganz). Das klappt, wenn die Biss-Stärke (`crusherBiss`, je Stufe × Synergie) die Härte des Teils übersteigt (Grundhärte + Panzerstufe, beim Rad + Radschutz, Platten ÷ Material). Sonst bleibt eine Delle, und der Druck sammelt sich dort; Festhalten drückt weiter nach. Kurzmessung mit dem Crusher-Unterbau dieser Studie (je 24–32 Kämpfe gegen Vertikalspinner, Trommel, Axt, Säge): Stufe I 56 %, III 25 %, V 50 % Siege. Vorher lag der Crusher insgesamt bei 12 %. Stufe III bleibt schwach; der Pilot greift dort selten zu.
- **Crusher mit langsamer Backe (2026-11-16).** Die Backe braucht rund 3 s (`crusherSchliessZeit`) bis ganz unten, und die Biss-Stärke steigt in dieser Zeit von 40 % (`crusherAnfang`) auf 100 %. Losgelassen geht sie sofort auf. Wer mit der Backe voran aufprallt, prallt nur noch zu 30 % ab (`crusherRamm`). Damit sich Halten lohnt, dauern Griffe länger (2 s plus bis zu 2,4 s je nach Klemmkraft), und der Gegner muss sich weiter wegziehen, um loszukommen (`crusherHalt`). Der Computer-Pilot fährt die Backe schon beim Anfahren zu. Kurzmessung (je 16 Kämpfe, beide Seiten vom Computer gesteuert): Stufe I 63 %, III 31 %, V 44 %.

## 7. Selbst nachmessen

```bash
cd werkzeug/studie && npm install playwright-core && ./lauf.sh
```

Der Lauf dauert etwa zehn Minuten und druckt alle Tabellen. Einzelne Reihen: `node studie.mjs <Projektordner> waffen|teile|leiter|spieler|pruefstand|pruefmax|crusher <Teil> <von>`.

## Nachtrag 21.11.2026: Gegnerklassen der Leiter

Die Leiter würfelt keine Zufallsbots mehr, sondern baut jeden Gegner nach einer von 13 Klassen (`src/gegnerTypen.js`). Jede Klasse hat eine Spezialität, eine Schwäche und eine eigene Fahrweise des Computer-Piloten (`schieber`, `lauer`, `hitrun` in `src/ai.js`). Damit Klassen mit schwacher Spezialität nicht bloß Freilose sind, hat jede einen **Stärke-Faktor** aufs Energie-Budget (wächst bis Stufe 10 hinein; Feinschliff höchstens aus 125 % des Stufenbudgets; Bosse mindestens 85 %).

Werkzeug: `werkzeug/studie/klassen.mjs <projekt> <stufe> [arena] [durchgänge] [klassen]` – jede Klasse gegen sechs Spielerbauten mit 90 % des Gegner-Budgets (Spinner, Säge, Axt, Flipper, Spinner mit Stahl-Deckel, Spinner ohne Aufrichter), beide mit Pilot „Profi“.

Siegquote des **Spielers** nach drei Einstellrunden (Werkhalle, je Feld 3 Kämpfe, also grob):

| Klasse | Stärke | Stufe 6 | Stufe 22 | Stufe 35 |
|---|---|---|---|---|
| alte Leiter (Vergleich) | – | 78 % | 39 % | 61 % |
| Glaskanone | 1,8 | 89 % | 89 % | 89 % |
| Bulldozer | 1,8 | 61 % | 78 % | 83 % |
| Katapult | 1,6 | 75 % | 72 % | 94 % |
| Holzfäller | 0,6 | 72 % | 50 % | 17 % |
| Kreissäger | 1,2 | 64 % | 50 % | 44 % |
| Wespe | 1,25 | 67 % | 50 % | 78 % |
| Festung | 1,0 | 36 % | 44 % | 50 % |
| Zange | 0,65 | 67 % | 33 % | 39 % |
| Flunder | 1,1 | 25 % | 53 % | 50 % |
| Stehaufmännchen | 1,6 | 78 % | 78 % | 67 % |
| Doppelkopf | 1,7 | 78 % | 89 % | 83 % |
| Stahlbunker | 0,65 | – | – | 39 % (vor letzter Senkung) |

In der **Grube** (Stufe 12 / 22) gewinnt der Spieler gegen den Bulldozer nur noch 33 % / 58 %, gegen das Katapult 54 % / 46 % – die Arena ist dort der Konter. Gegen die Festung gewinnt der Flipper am zuverlässigsten.

**Grenzen:** Glaskanone, Bulldozer, Katapult und Doppelkopf bleiben gegen den Computer-Spieler leicht, auch mit hohem Faktor; ihr Gefahrenmoment (ein voller Treffer, Grube, Umwerfen ohne Aufrichter) zeigt sich eher gegen Menschen. Holzfäller und Zange schwanken stark zwischen den Stufen. Von Hand nachspielen.

## Nachtrag 26.11.2026: Story-Wirtschaft zäher

Befund: Im Story-Modus wurde man viel zu schnell viel zu stark. Neues Modell `werkzeug/studie/storyoeko.mjs` rechnet die ganze Story durch – Siege, Niederlagen (0,3 je Stufe bis 10, steigend auf 1,5 ab Stufe 60), Härte-Zuschläge, Prämien (60 % geschafft), Hausbot-Multiplikator, alle Aufträge. Ausgabeverhalten: halbes Einkommen in Reaktoren, die andere Hälfte in Bauteile; ist der Bauteilbaum bezahlt, geht der Rest zu 80 % in Reaktoren.

Änderungen:

| Stellschraube | vorher | nachher |
|---|---|---|
| Kampflohn (Sieg / Niederlage) | 12 + 4n / 3 + n | × 0,8 (`LOHN` in `leiter.js`) – Prämie und Härte-Zuschlag hängen daran |
| Aufträge | Grundwerte | × 0,8, auf 10 FP gerundet (`PRAEMIE` in `quests.js`) |
| Bauteile im Forschungsbaum | Grundpreise | × 1,1 (`TEIL_PREIS`) |
| Reaktoren | Grundpreise | × 1,15 (`REAKTOR_PREIS`) |
| Feinschliff | 40 × 1,35^Stufe | 50 × 1,35^Stufe |
| Start-Energie | 50 | 45 (Startbot braucht 36) |
| Prämie mindestens | 30 FP | 25 FP |

Kaufkraft für Reaktoren sinkt damit um rund 30 %, für Bauteile um rund 27 %.

| Stufe | Gegner-Budget | Spieler-Energie vorher | nachher | Verhältnis vorher → nachher | Bauteilbaum bezahlt vorher → nachher |
|---|---|---|---|---|---|
| 5 | 55 | 100 | 80 | 1,82 → 1,45 | 6 % → 5 % |
| 10 | 100 | 165 | 135 | 1,65 → 1,35 | 16 % → 12 % |
| 20 | 150 | 220 | 185 | 1,47 → 1,23 | 39 % → 28 % |
| 30 | 200 | 275 | 215 | 1,38 → 1,07 | 64 % → 55 % |
| 40 | 250 | 300 | 270 | 1,20 → 1,08 | 100 % → 70 % |
| 60 | 350 | 435 | 345 | 1,24 → 0,99 | 100 % → 100 % |
| 80 | 450 | 575 | 460 | 1,28 → 1,02 | 100 % → 100 % |
| 100 | 550 | 650 | 595 | 1,18 → 1,08 | 100 % → 100 % |

FP bis Stufe 100: 72.000 → 57.600. Den ganzen Bauteilbaum hat man jetzt etwa bei Stufe 50–55 statt 40. Ab Kapitel 4 steht man energetisch ungefähr auf Augenhöhe mit dem Gegner und muss wählen: mehr Energie oder das nächste Bauteil.

**Grenzen:** reines Rechenmodell, keine Kämpfe. Kapitel 1 bleibt mit Faktor 1,4–1,6 bewusst großzügig (Einstieg). Alte Spielstände behalten ihre Punkte und Forschung, haben aber 5 Energie weniger – ein Bot genau am Limit muss in der Garage eine Panzerplatte abgeben.

## Panzerung nach Material, teurere Gabel (26.11.2026)

- **Panzerstufe kostet je nach Material:** Aluminium 2, Kunststoff 3, Stahl 4, Titan 5 Energie pro Stufe (`panzerEnergie` in `src/zonen.js`: +1 je Materialkategorie). Wer auf ein besseres Material umsteigt, zahlt den Aufschlag für jede bereits verbaute Stufe mit; die Auswahl in der Garage zeigt das im Delta an.
- **Gabel 13 → 20 Energie, Forschung 35 → 100 FP (Grundpreis 30 → 90, gleich teuer wie Titan):** Sie ist das tiefste Frontmodul, unterfährt jeden Gegner samt Keil und macht den nächsten Treffer eher kritisch – das war für 13 zu billig.
- Gegner, Legenden und Turnierpreise rechnen über `energieKosten` und bleiben im Budget; alte Spielstände mit viel Stahl- oder Titanpanzerung können über dem Limit liegen und müssen in der Garage Stufen abgeben.

## Flipper: härtere Landung, besser drunter (26.11.2026)

**Schaden.** Ein Flipper-Wurf traf beim Aufprall fast nur die Außenplatte; nur 10 % gingen bis zu Akku und Steuerung durch. Fünf hohe Würfe sahen spektakulär aus, brachten aber oft kein K.o. Jetzt zählt der Aufprall nach einem Flipper-Wurf 2,5-mal statt 2-mal (`flipperFall`), und 20 Prozentpunkte mehr gehen ins Innenleben (`flipperDurch`, nur bei Landungen nach einem Flipper-Wurf).

Prüfstand (wehrloser Gegner gleicher Stufe, mittig geworfen, je 8 Läufe, Median der Würfe bis K.o.):

| Stufe | voll geladen vorher → nachher | halb geladen vorher → nachher |
|---|---|---|
| I | 5 → 3,5 | 6 → 6,5 |
| III | 4,5 → 4 | 6 → 6 |
| V | 4 → 4,5 | 7 → 5 |

Voll geladene Würfe liegen damit bei 3–5 bis zum K.o. (wie Axt, Säge und Crusher mit 3–5 Treffern), halb geladene bei 4–7. Bei 8 Läufen streut das stark; der Prüfstand zeigt die Richtung, nicht den genauen Wert.

**Unterfahren.** Ein Flipper vorne gibt +0,8 Rang (Kufen 1, Keil 2, Gabel 3; `flipperUnterfahr`). Liegen zwei Fronten weniger als einen Rang auseinander, entscheidet je Begegnung ein Los mit 0,5 + 0,5 × Abstand; ab einem vollen Rang bleibt es wie bisher sicher. Frontal-Prüfstand, je 30 Anläufe:

| Begegnung | kommt drunter |
|---|---|
| Gabel + Flipper gegen Gabel | 27 : 3 |
| Keil + Flipper gegen Keil | 26 : 4 |
| Keil + Flipper gegen Gabel | 10 : 20 |
| Kufen + Flipper gegen Keil | 11 : 19 |
| Gabel gegen Keil (unverändert) | 30 : 0 |

**Echte Kämpfe** (Computer gegen Computer, Flipper gegen alle sechs anderen Waffen, Stufe I/III/V, gleicher Unterbau mit Keil, beide Seiten, 72 Kämpfe je Variante):

| Variante | Siegquote Flipper |
|---|---|
| vorher | 58 % |
| nur Unterfahren | 80 % (Lauf bei rund 100 von 144 Kämpfen abgebrochen) |
| nur Schaden | 69 % (ebenso) |
| beides (dieser Stand) | **88 %** |

**Offen:** 88 % liegt weit über dem Zielband von 35–65 %. Der größte Teil kommt vom Unterfahren: Im Test fahren alle Keil, und Keil mit Flipper gewinnt gegen Keil fast jede Begegnung. Gegen Gabeln sieht es anders aus (40 : 60). Ob das im Spiel zu stark ist, musst du von Hand prüfen. Stellschrauben im Admin: `flipperUnterfahr` (0,6 ergäbe Gabel+Flipper gegen Gabel 80 %, Keil+Flipper gegen Gabel 30 %), `flipperFall` und `flipperDurch`.

### Nachtrag: Unterfahr-Bonus 0,6 statt 0,8

Frontal, je 30 Anläufe: Gabel+Flipper gegen Gabel 25:5, Keil+Flipper gegen Keil 25:5, Keil+Flipper gegen Gabel 13:17, Kufen+Flipper gegen Keil 10:20, Kufen+Flipper gegen Bot ohne Front 30:0. Die Schwelle fürs Unterfahren liegt jetzt bei Rang 1,5 statt 1,8, damit Kufen mit Flipper (1,6) weiter unter Bots ohne Front kommen.

Echte Kämpfe wie oben (72 je Variante): vorher 60 %, mit 0,6 **88 %**, also kein Unterschied zu 0,8. Im Test fahren alle Bots Keil, und Keil mit Flipper gewinnt auch mit 0,6 noch vier von fünf Duellen gegen Keil. Schon das Unterfahren allein hob den Flipper auf rund 80 %.

**Gespeicherte Balance:** Das Spiel speicherte nach jedem Speichern im Admin die komplette Balance-Tabelle im Browser. Damit kamen spätere Änderungen am Standard in diesem Browser nie an (auf localhost:8199 stand zum Beispiel noch `flipperFall: 2`). Jetzt wird nur noch gespeichert, was vom Standard abweicht, und ein gespeichertes `flipperFall: 2` wird auf den neuen Standard gezogen. Andere alte Werte bleiben in so einem Speicher stehen, bis man im Admin auf den Standard zurückstellt.

## Nachtrag 30.11.2026: Längere Kämpfe

Anlass: Kämpfe waren meist nach 20 bis 40 Sekunden vorbei, mit stärkerer Waffe noch früher. Frage: Sind die Krits zu stark oder ist der Schaden insgesamt zu hoch?

Werkzeug: neue Reihe `dauer` in `studie.mjs` (Spieler-Ersatz gegen Leiter-Gegner Stufe 6–40 und gleich starke Waffen Stufe I/III/V, 133 Kämpfe, bis 180 s). Mit `BAL='{"global":{…}}'` lassen sich Balance-Werte für einen Lauf überschreiben, ohne etwas zu speichern. Jede Zeile zeigt jetzt auch, wie viel Schaden aus normalen Treffern, Krits und Glückstreffern kam und wie viel davon im Innenleben landete.

**Befund vorher**

| | Wert |
|---|---|
| Kampfdauer Median (alle) | 30 s, ein Viertel unter 20 s |
| Kämpfe unter 40 s | 56–65 % |
| Ende durch Akku oder Steuerung | 80 % |
| Anteil Krits am Schaden des Verlierers | 30–38 % bei 15–19 % Krit-Quote |
| Glückstreffer je Kampf | 0,1–0,2 |

- **Krits sind nicht die Hauptursache.** Ihr Anteil passt zu Quote × Multiplikator. Wo sie zu viel machen, dann im Innenleben: Ein Krit schlug 30 Punkte mehr zu Akku und Steuerung durch und durfte 75 % einer Sektion auf einmal nehmen. Akku und Steuerung haben nur 45 Leben ohne Panzerung – zwei Krits der Axt reichten.
- **Der Gesamtschaden allein wirkt schwach.** Schaden × 0,5 verlängerte die Kämpfe nur von 30 auf rund 40 s, weil die schnellsten K.o.s vom Flipper kamen – und dessen Aufprallschaden hörte gar nicht auf den Regler „Schaden gesamt“ (Fehler, behoben).
- Nebenbei behoben: Ein Glückstreffer brachte ohne Tonausgabe das Spiel zum Absturz (`ton.knall`/`ton.splittern` ohne Audio-Kontext).

**Änderung** (alles im Balance-Tab einstellbar, alte gespeicherte Standardwerte ziehen mit)

| Wert | vorher | nachher |
|---|---|---|
| Schaden gesamt | 1,0 | 0,7 – gilt jetzt auch für Aufprallschaden |
| Akku und Steuerung: Leben × (neu) | 1,0 | 1,3 |
| Krit: Durchschlag ins Innenleben (neu einstellbar) | +30 % | +15 % |
| Krit nimmt höchstens (neu einstellbar) | 75 % einer Sektion | 60 % |
| Glückstreffer Grundchance / Wucht-Zuschlag | 4 % / 30 % | 3 % / 20 % |

**Ergebnis** (je 133 Kämpfe; zwei Läufe weichen im Median um bis zu 5 s voneinander ab)

| | vorher | nachher |
|---|---|---|
| Dauer Median (alle) | 30 s | 49 s |
| 25 % / 75 % der Kämpfe kürzer als | 20 / 50 s | 29 / 74 s |
| kürzer als 20 s | 24 % | 13 % |
| länger als 60 s | 20 % | 38 % |
| gleich starke Waffen, Median | 35 s | 53 s |
| Spieler-Ersatz gewinnt gegen Leiter, Median | 30 s | 31 s |

### Zweiter Schritt: Hülle und Radschutz fangen zuerst ab

Nach dem ersten Schritt blieben Siege mit Flipper und Axt kurz (Median 33 s). Ursache: Jede Landung nach einem Wurf nahm bis zu 45 % von Akku oder Steuerung, jeder Axt-Krit bis zu 75 % – durch eine noch heile Außenhaut hindurch. Drei Würfe oder zwei Krits reichten.

| Regel | neu |
|---|---|
| Durchschlag durch eine **heile** Außenhaut | nimmt höchstens 25 % von Akku oder Steuerung, ein Krit 35 % (`innenMax`, `innenKritMax`) |
| Außenhaut davor zerstört | wie bisher 45 % / 60 % – wer den Gegner aufknackt und dann gezielt ins Innenleben geht, gewinnt weiter schnell |
| Vollverkleidung | Solange die Seite nicht lose hängt (über 30 %), geht kein Rad verloren: kein Verbiegen oder Abreißen durch Krits, kein Wegsprengen der Seite; ein Crusher drückt erst die Verkleidung ein (`crusherVerkleidung` 40 % der Seite je Biss) |
| Panzerung | Eine gepanzerte Außen-Sektion über 50 % lässt sich nicht per Glückstreffer auf einen Schlag wegsprengen |

| | vor PR | erster Schritt | mit Schutzregeln |
|---|---|---|---|
| Dauer Median (alle) | 30 s | 49 s | 48 s |
| 25 % / 75 % kürzer als | 20 / 50 s | 29 / 74 s | 32 / 75 s |
| kürzer als 20 s | 24 % | 13 % | 9 % |
| Spieler-Ersatz gewinnt gegen Leiter, Median | 30 s | 31 s | 45 s |
| Siege mit Flipper oder Axt, Median | 20 s | 33 s | 36 s |
| Glückstreffer je Kampf (Leiter) | 0,24 | 0,17 | 0,07 |

Eine engere Grenze (20 % / 30 %) verlängert vor allem die langen Kämpfe (ein Viertel über 90 s) und brachte bei den Siegen nichts mehr.

**Offen:** Feinschliff „Waffe“ (+6 % je Stufe, unbegrenzt) ist in der Messung nicht enthalten; im echten Spiel verkürzt er die Kämpfe weiter. Flipper gewinnt in der Leiter weiter fast immer – frühe Gegner ohne Aufrichter bleiben liegen.

### Unterfahren kippt nicht mehr auf den Rücken (`unterfahrKipp`)

Bots legten sich scheinbar ohne Grund auf den Rücken. Ursache war das Unterfahren: Der Stoß nach oben sitzt an der Kante des Unterfahrenen und hebelte ihn jedes Mal mit rund 20 rad/s herum – ein Überschlag rückwärts (oder seitlich, wenn er von der Seite erwischt wurde), ganz ohne Treffer. Die Kippdrehung ist jetzt auf 4 rad/s gedeckelt (`unterfahrKipp`): Die Kante hebt sich um etwa 10–35° an, der Bot fällt zurück auf die Räder. Haltlos bleibt er wie bisher, und der Krit-Bonus für den nächsten Treffer bleibt.

| Computer gegen Computer (Basis, ohne Front, Kufen u. a.) | Umkippen ohne Treffer in der Sekunde davor |
|---|---|
| vorher (Seeds 3–5, 9 Kämpfe) | 15 |
| nachher, gleiche Kämpfe | 0 |
| vorher (Seeds 11–12, 6 Kämpfe) | 8 |
| nachher, gleiche Kämpfe | 0 |

Wer nach dem Unterfahren von einem Spinner getroffen wird, fliegt weiterhin – das ist gewollt.

## Nachtrag 08.12.2026: Bosse und Vinz Vollgas härter

Befund: Bosse und Vinz waren keine Duelle. Vinz hatte bei der ersten Begegnung weniger Energie als der Spieler, den Bossen verbot der Feinschliff-Deckel ihr Budget.

| Stellschraube | vorher | nachher |
|---|---|---|
| Boss-Budget (`gegnerBudget`) | 30 + 5n + 20 | (30 + 5n) × 1,35 + 20 (`BOSS_FAKTOR`) |
| Boss-Bauteile | Stufe n | Stufe n + 10 (`BOSS_VORSPRUNG`) |
| Boss mit schwacher Klasse | mind. 85 % Budget | volles Budget |
| Boss-Feinschliff | höchstens aus 125 % des Stufenbudgets | aus dem ganzen Budget |
| Boss-Pilot | Stufenpilot + 1 | Stufenpilot + 2 (ab Boss 20: Meister) |
| Legenden als Boss | Ausbau bis 250 Energie | bis 380 (`LEGENDE_BOSS_MAX`), Rest Feinschliff |
| Vinz (`vinzStaerkung` in `story.js`) | Variante der eigenen Stufe, +1–4 Feinschliff | Bauteile des Kapitel-Bosses, Budget des Kapitel-Bosses × 1,4 (`VINZ_FAKTOR`), Rest Feinschliff, Pilot Meister |

**Hildes Blätter bleiben wahr:** Wer über seine Stufe hinaus baut (Bosse, Vinz), behält die Lücken seines alten Grundbaus – Panzerzonen, die dort leer waren, bleiben leer, ein fehlender Aufrichter bleibt weg, die Waffenstufe bleibt. Stärker wird alles andere.

Messung: `werkzeug/studie/story.mjs <projekt> <stufen> 3` – der Gegner der Story-Stufe gegen sechs Spielerbauten mit der Energie aus `storyoeko.mjs`, Spieler-Pilot Profi, in der Arena der Stufe. Je Stufe 18 Kämpfe, Streuung ±20 Punkte. Siegquote des **Spielers**:

| Stufe | vorher | nachher |
|---|---|---|
| Vinz 6 / 17 / 34 | 89 / 94 / 83 % | 44 / 61 / 64 % |
| Vinz 47 / 63 / 78 / 95 | 97 / 94 / 72 / 97 % | 58 / 89 / 61 / 44 % |
| Boss 10 / 20 / 40 / 50 | 56 / 78 / 72 / 72 % | 44 / 50 / 72 / 44 % |
| Boss 70 / 80 / 100 | 67 / 94 / 72 % | 61 / 89 / 44 % |

**Grenzen:** Ab Stufe 60 nutzt der Spielerbau der Studie nur ~308 Energie und keinen Feinschliff – echte Spieler sind dort stärker. Feinschliff bewegt im Computerkampf wenig; Bauteile und offene Stellen entscheiden. Vinz 47 und 95 sind laut Hildes Blatt Bulldozer ohne Waffe und ohne Aufrichter. Dort hat er heimlich beides (`VINZ_HEIMLICH` in `story.js`): Pneumatik-Aufrichter und Crusher IV in Kapitel 5, Katapult und Crusher V in Kapitel 10. Hildes Text bleibt unverändert – das ist gewollt, Vinz ist heimlich stärker. Nur der Aufrichter brachte wenig (Spieler 92 → 83 % bzw. 92 → 86 %), mit Crusher sinkt die Siegquote des Spielers auf 58 % bzw. 44 %.
