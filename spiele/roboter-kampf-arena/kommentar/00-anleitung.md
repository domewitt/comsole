# Kommentar-Baukasten – Arbeitsdokument

Zwei Moderatoren, deutsch, aber aufgedreht wie im amerikanischen Sportfernsehen. Keine Hintergrundgeschichte, keine
Privatleben-Details. Sie sind einfach laut, derb und lieben es, wenn es knallt, Teile fliegen und Bots zu Schrott werden.
Vor allem reden sie **miteinander**: Einer ruft, der andere fängt auf, dreht weiter und gibt zurück.

## Die zwei Stimmen

| Kürzel | Name | Rolle | So klingt er |
|---|---|---|---|
| **A** | **Knolle** | der Rufer | ruft die Aktion im Moment, kurz, schnell, laut, überschlägt sich |
| **B** | **Staubi** | der Einheizer | fängt auf, legt drauf, ordnet ein, frotzelt, brüllt mit, wenn es kracht |

Die meisten Bausteine können **beide** sagen. Nur wo es wirklich zu einer Rolle gehört, steht `A:` oder `B:` davor.
Sie sprechen sich mit den Spitznamen an, also Knolle sagt „Staubi!“ und Staubi sagt „Knolle!“. Daneben gehen
„Kollege“ und „Partner“. Die echten Namen (Knolle = **Jens Knobloch**, Staubi = **Stefan Aubmüller**) kommen nur ganz
selten vor, wenn es richtig groß wird (eigener Abschnitt in `01-verbindungen.md`).
Bausteine mit Namen sind immer an einen Sprecher gebunden: Wer „Staubi“ sagt, ist Knolle.

## Wie ein Kommentar entsteht

Das Spiel setzt kleine Bausteine zur Laufzeit zusammen. Jeder Platz ist optional:

```
[Ausruf]  [Farbe]  [Ereignis]  [Zuspiel]  →  [Antwort]  [Modus-Nachsatz]
  A         A         A           A            B             B
"OH! OH!" "BLAU!" "Volltreffer  "Partner,    "Gesehen? ICH   "So spielt man
                   in die        hast du DAS  HAB ES GESPÜRT!" sich ins Finale!"
                   Flanke!"      gesehen?!"
```

Bei acht Varianten pro Platz gibt es pro Ereignis mehrere tausend Kombinationen. Ein Gedächtnis sperrt, was gerade
erst lief.

Dazu kommen zwei Sorten längerer Stücke:
- **Ketten** (`kette`): kurze Hin-und-her-Wechsel, die als Ganzes funktionieren (Hochschaukeln, Widerspruch).
- **Plaudereien** (`06-plaudereien.md`): 20–40 Sekunden Gespräch für ruhige Kampfphasen.

## Die Dateien

| Datei | Inhalt |
|---|---|
| `01-verbindungen.md` | der Kitt: Ausrufe, Farben, Zuspiele, Antworten, Ketten, Brücken |
| `02-modus.md` | Story, Turnier, Arena: Begrüßung, Nachsätze, Abschied, Herausforderungen |
| `03-kampf.md` | alles, was im Kampf passiert: Treffer, Würfe, Tempo, Zeit, Wende |
| `04-zerstoerung-und-ende.md` | Teile ab, raus, Finisher je Waffe, Sieg, K.O., Turnier-Ausgang |
| `05-wissen.md` | Fakten zu Modulen, Material-Duelle, Vorteile, Statistik |
| `06-plaudereien.md` | längere Gespräche zwischen A und B |
| `behalten.md` | die alten Dome-Sprüche, die übernommen wurden (zur Übersicht) |

## Schreibregeln (zum Selbst-Erweitern)

- `## schluessel` ist das Ereignis im Spiel, `### platz` der Platz im Baukasten. Neue Zeilen einfach als `- Text` darunter.
- `★` am Ende = alter Dome-Spruch, übernommen.
- **Keine Bot-Namen, keine Farben im Ereignis-Text.** Alles wird vorab vertont, die Farbe kommt als eigener Baustein davor.
  Also „Der fliegt!“, nicht „Rot fliegt!“. Ausnahme: der Story-Rivale **Krawallo** darf beim Namen genannt werden.
- **Kurz.** Ein Baustein ist ein bis zwei Ausrufe, selten mehr als zwölf Wörter. Lange Sachen gehören in Ketten oder Plaudereien.
- **Jeder Baustein muss für sich stehen** – er wird mit fremden Teilen davor und danach kombiniert. Keine Bezüge wie
  „wie ich eben sagte“.
- **GROSSBUCHSTABEN** = brüllen. `!` = laut. `?!` = ungläubig. `…` = kurz Luft holen.
- „der“ ist der Bot, der handelt, „den“/„ihn“ der, den es trifft.
- Derb ja, fies gegen Menschen nein. Schadenfreude geht nur gegen Blech.
- `{p}` = Prozentzahl, `{farbe}` = Farbe, `{FARBE}` = Farbe in Großbuchstaben. Steht der Platzhalter allein zwischen
  zwei „ | “, ist er ein eigener Clip. Steht er mitten im Satz („{farbe} bei {p}!“), wird der Satz für jede Farbe
  (und jede Prozentzahl in Fünferschritten) einzeln vertont – das klingt flüssiger, kostet aber viele Clips.

## Offene Fragen für später

- Wie die Texte an ElevenLabs gehen: einzelne Clips je Baustein, Dialog-Funktion für Ketten und Plaudereien,
  v3-Tags wie `[shouting]` / `[laughs]` für die Stimmung.
- Wie viele Varianten pro Platz am Ende vertont werden (Credits).
