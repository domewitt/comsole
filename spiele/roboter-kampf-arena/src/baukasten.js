// Automatisch erzeugt aus kommentar/0*.md – nicht von Hand ändern, sondern die Texte dort bearbeiten und
//   node werkzeug/kommentar/baukasten-js.mjs
// laufen lassen. Vertont sind die Bausteine in stimme/elevenlabs/knolle und …/staubi (werkzeug/stimme/vertone-elevenlabs.mjs).
// Form: BAUKASTEN[ereignis][platz] = [[sprecher, text], …], sprecher 'A' (Knolle), 'B' (Staubi) oder '' (beide)
export const BAUKASTEN = {
 "ausruf": {
  "klein": [
   [
    "A",
    "Oh!"
   ],
   [
    "A",
    "Uh!"
   ],
   [
    "A",
    "Hoppla!"
   ],
   [
    "A",
    "Ui!"
   ],
   [
    "A",
    "Achtung!"
   ],
   [
    "A",
    "Oha!"
   ],
   [
    "A",
    "Da ist er!"
   ],
   [
    "A",
    "Huii!"
   ]
  ],
  "mittel": [
   [
    "A",
    "OH! OH!"
   ],
   [
    "A",
    "JAWOLL!"
   ],
   [
    "A",
    "UND DA KRACHT ES!"
   ],
   [
    "A",
    "WAS WAR DAS?!"
   ],
   [
    "A",
    "BOOM!"
   ],
   [
    "A",
    "WUMMS!"
   ],
   [
    "A",
    "HEILIGES BLECH!"
   ],
   [
    "A",
    "JUNGE, JUNGE!"
   ],
   [
    "A",
    "AUWEIA!"
   ],
   [
    "A",
    "DAS GIBT'S DOCH NICHT!"
   ]
  ],
  "gross": [
   [
    "A",
    "OH! OH! OHHHH!"
   ],
   [
    "A",
    "UNGLAUBLICH! UN-GLAUB-LICH!"
   ],
   [
    "A",
    "WAAAAHNSINN!"
   ],
   [
    "A",
    "ICH WERD VERRÜCKT! ICH WERD VERRÜCKT!"
   ],
   [
    "A",
    "JAAAAAAAAA!"
   ],
   [
    "A",
    "HALTET EURE HÜTE FEST!"
   ],
   [
    "A",
    "RUFT DEN SCHROTTHÄNDLER!"
   ]
  ]
 },
 "farbe": {
  "normal": [
   [
    "",
    "Blau!"
   ],
   [
    "",
    "Rot!"
   ],
   [
    "",
    "Grün!"
   ],
   [
    "",
    "Gelb!"
   ],
   [
    "",
    "Lila!"
   ],
   [
    "",
    "Orange!"
   ]
  ],
  "laut": [
   [
    "",
    "BLAU!"
   ],
   [
    "",
    "ROT!"
   ],
   [
    "",
    "GRÜN!"
   ],
   [
    "",
    "GELB!"
   ],
   [
    "",
    "LILA!"
   ],
   [
    "",
    "ORANGE!"
   ]
  ]
 },
 "zuspiel": {
  "frage-hast-du-gesehen": [
   [
    "A",
    "Partner, hast du DAS gesehen?!"
   ],
   [
    "A",
    "Hast du das gesehen?!"
   ],
   [
    "A",
    "Sag was! Sag irgendwas!"
   ],
   [
    "A",
    "Erklär mir das! Ich kann es nicht!"
   ],
   [
    "A",
    "Hilf mir! Was ist da gerade passiert?!"
   ],
   [
    "A",
    "Kneif mich mal! Ist das echt?!"
   ]
  ],
  "frage-einschaetzung": [
   [
    "A",
    "Was sagst du, Partner?"
   ],
   [
    "A",
    "Wie siehst du das?"
   ],
   [
    "A",
    "Wie lange hält der das noch durch?"
   ],
   [
    "A",
    "Kann der das noch drehen?"
   ],
   [
    "A",
    "Hand aufs Herz: Wer gewinnt das?"
   ],
   [
    "A",
    "Wie viel Schrott ist das in Kilo?"
   ]
  ],
  "mit-namen": [
   [
    "A",
    "Staubi! Hast du DAS gesehen?!"
   ],
   [
    "A",
    "Staubi, erklär mir das! Ich kann es nicht!"
   ],
   [
    "A",
    "Staubi! STAUBI! Bist du noch da?!"
   ],
   [
    "A",
    "Staubi, was sagst du?"
   ],
   [
    "A",
    "Staubi, kneif mich mal!"
   ]
  ]
 },
 "antwort": {
  "begeistert": [
   [
    "B",
    "Gesehen?! Ich hab es GEFÜHLT!"
   ],
   [
    "B",
    "Das war eine Lehrstunde in Zerstörung!"
   ],
   [
    "B",
    "Davon träume ich heute Nacht!"
   ],
   [
    "B",
    "Das war schön! Schmutzig, aber schön!"
   ],
   [
    "B",
    "Herrlich! Einfach herrlich!"
   ],
   [
    "B",
    "Das war kein Treffer, das war ein Statement!"
   ],
   [
    "B",
    "Ich liebe diesen Sport!"
   ],
   [
    "B",
    "Das hat geknallt wie Silvester!"
   ],
   [
    "B",
    "Ich bin sprachlos! Und ich bin NIE sprachlos!"
   ],
   [
    "B",
    "Mehr Schrott pro Sekunde geht nicht!"
   ]
  ],
  "mit-namen": [
   [
    "B",
    "Gesehen, Knolle? ICH HAB ES GEFÜHLT!"
   ],
   [
    "B",
    "Knolle, davon träume ich heute Nacht!"
   ],
   [
    "B",
    "Knolle, da möchte ich nicht drinstecken!"
   ]
  ],
  "schock": [
   [
    "B",
    "Oh, das tat weh! Das tat sogar MIR weh!"
   ],
   [
    "B",
    "Den Treffer spürt der noch nächste Woche!"
   ],
   [
    "B",
    "Uiuiui, das wird eine lange Nacht in der Werkstatt!"
   ],
   [
    "B",
    "Ich hab weggeschaut! Ich hab tatsächlich weggeschaut!"
   ],
   [
    "B",
    "Ach du dickes Blech!"
   ],
   [
    "B",
    "Der Mechaniker weint gerade!"
   ],
   [
    "B",
    "Den bringt keiner mehr gerade!"
   ],
   [
    "B",
    "Ich hab Mitleid! Kurz! Jetzt ist es weg!"
   ]
  ],
  "nuechtern": [
   [
    "B",
    "Das war sauber gefahren!"
   ],
   [
    "B",
    "Das war kein Glück, das war Absicht!"
   ],
   [
    "B",
    "Clever! Richtig clever!"
   ],
   [
    "B",
    "Eiskalt!"
   ],
   [
    "B",
    "Präzisionsarbeit!"
   ],
   [
    "B",
    "Da hat einer seine Hausaufgaben gemacht!"
   ]
  ],
  "lachen": [
   [
    "B",
    "Hahaha! Ich kann nicht mehr!"
   ],
   [
    "B",
    "Ich lach mich schief!"
   ],
   [
    "B",
    "Hahaha, der weiß gar nicht, wie ihm geschieht!"
   ],
   [
    "B",
    "Hahaha, Slapstick! Reinster Slapstick!"
   ],
   [
    "B",
    "Ha! Klassiker!"
   ]
  ]
 },
 "kette": {
  "hochschaukeln": [
   [
    "",
    "A: JA! / B: JAAA! / A: JAAAAAA!"
   ],
   [
    "",
    "A: Der fährt rein! / B: Der fährt REIN! / A: UND ES KRACHT!"
   ],
   [
    "",
    "A: Noch einer! / B: Und noch einer! / A: UND NOCH EINER!"
   ],
   [
    "",
    "A: Hör dir das an! / B: Dieses Knirschen! / A: DIESES WUNDERBARE KNIRSCHEN!"
   ],
   [
    "",
    "A: Der fliegt! / B: Der fliegt immer noch! / A: DER LANDET NIE WIEDER!"
   ],
   [
    "",
    "A: Kaputt! / B: Kaputter! / A: AM KAPUTTESTEN!"
   ],
   [
    "",
    "A: Schrott! / B: SCHROTT! / A: WUNDERSCHÖNER SCHROTT!"
   ]
  ],
  "mit-namen": [
   [
    "",
    "A: Staubi! / B: Knolle! / A: HAST DU DAS GESEHEN?! / B: ICH HAB ES GESEHEN!"
   ],
   [
    "",
    "A: Ruhig bleiben, Staubi! / B: RUHIG?! KNOLLE, WIE SOLL ICH DA RUHIG BLEIBEN?!"
   ],
   [
    "",
    "B: Knolle, wetten wir? / A: Worum? / B: Dass gleich was abfliegt! / A: Die Wette verlierst du nicht, Staubi!"
   ],
   [
    "",
    "B: Knolle! / A: Ich weiß! / B: Knolle!! / A: ICH WEISS! ICH HAB ES AUCH GESEHEN!"
   ],
   [
    "",
    "A: Staubi, sag was! / B: Ich kann nicht! / A: Sag irgendwas! / B: SCHROTT! WUNDERSCHÖNER SCHROTT!"
   ]
  ]
 },
 "echte-namen": {
  "kern": [
   [
    "B",
    "Knolle, nein, heute JENS KNOBLOCH! Das war ein Moment für den vollen Namen!"
   ],
   [
    "A",
    "Staubi, nein, heute STEFAN AUBMÜLLER! Für diesen Treffer!"
   ]
  ]
 },
 "hallo": {
  "auftakt": [
   [
    "A",
    "Hallo, Halle! Seid ihr bereit?!"
   ],
   [
    "A",
    "Die Motoren surren, die Halle kocht, und wir sind live!"
   ],
   [
    "A",
    "Leute! LEUTE! Es geht wieder los!"
   ],
   [
    "A",
    "Zwei Bots, eine Arena, null Gnade!"
   ],
   [
    "A",
    "Schnallt euch an! Es wird laut!"
   ]
  ],
  "uebergabe": [
   [
    "A",
    "Hier ist Knolle, und neben mir, wie immer viel zu laut: Staubi!"
   ],
   [
    "A",
    "Und an meiner Seite der Mann, der Schrott riechen kann: Staubi! Was riechst du?"
   ],
   [
    "A",
    "Knolle und Staubi, live aus der Halle! Staubi, wie ist die Stimmung?"
   ],
   [
    "A",
    "Ich bin Knolle, und ich hab schon jetzt keine Stimme mehr! Staubi?"
   ],
   [
    "A",
    "Partner, bist du bereit?"
   ]
  ],
  "antwort": [
   [
    "B",
    "Bereit?! Ich bin seit heute Morgen bereit!"
   ],
   [
    "B",
    "Ich rieche Öl, ich rieche Gummi, und ich rieche eine Abrissbirne!"
   ],
   [
    "B",
    "Die Stimmung? Die Halle kocht, und gleich kocht das Blech!"
   ],
   [
    "B",
    "Ich verspreche euch eins: Heute bleibt nicht alles am Bot dran!"
   ],
   [
    "B",
    "Wenn heute nichts kaputt geht, geb ich meine Lizenz ab!"
   ]
  ],
  "tschuess": [
   [
    "",
    "A: Das war's von Knolle… / B: …und Staubi! / A: Bis zum nächsten Krach!"
   ],
   [
    "",
    "B: Knolle, ich hab keine Stimme mehr! / A: Dann war es ein guter Abend, Staubi!"
   ],
   [
    "",
    "A: Staubi, wie war's? / B: Laut, kaputt, herrlich! / A: Besser kann man es nicht sagen!"
   ],
   [
    "",
    "B: Knolle, gleiche Zeit nächstes Mal? / A: Gleiche Zeit, gleiche Halle, mehr Schrott!"
   ]
  ]
 },
 "story": {
  "hallo": [
   [
    "A",
    "Willkommen zur Geschichte, Leute! Stufe für Stufe nach oben!"
   ],
   [
    "B",
    "Story-Kampf! Die nächste Stufe wartet!"
   ],
   [
    "A",
    "Weiter in der Geschichte! Wer gewinnt, steigt auf!"
   ],
   [
    "B",
    "Ein Sieg, und es geht eine Stufe höher!"
   ]
  ],
  "kampfname": [
   [
    "A",
    "In der blauen Ecke: | {kampfname}"
   ],
   [
    "A",
    "Für Blau am Steuer: | {kampfname}"
   ],
   [
    "A",
    "Und in Blau, meine Damen und Herren: | {kampfname}"
   ],
   [
    "A",
    "Blau fährt heute unter dem Namen | {kampfname}"
   ],
   [
    "A",
    "Hier kommt Blau! | {kampfname}"
   ]
  ],
  "sieger": [
   [
    "A",
    "Sieger ist | {kampfname}"
   ],
   [
    "A",
    "Und der Sieger ist | {kampfname}"
   ],
   [
    "A",
    "Gewonnen hat | {kampfname}"
   ],
   [
    "A",
    "Den Kampf gewinnt | {kampfname}"
   ],
   [
    "A",
    "Der Sieg geht an | {kampfname}"
   ],
   [
    "A",
    "Sieger dieses Kampfes: | {kampfname}"
   ],
   [
    "A",
    "Und gewonnen hat | {kampfname}"
   ],
   [
    "A",
    "Hier ist der Sieger: | {kampfname}"
   ]
  ],
  "liga/1": [
   [
    "A",
    "Hinterhof-Liga!"
   ],
   [
    "B",
    "Wir sind in der Hinterhof-Liga! Hier fängt jeder an!"
   ]
  ],
  "liga/2": [
   [
    "A",
    "Kreisliga!"
   ],
   [
    "B",
    "Wir sind in der Kreisliga! Die Gegner haben schon richtige Waffen!"
   ]
  ],
  "liga/3": [
   [
    "A",
    "Bezirksmeisterschaft!"
   ],
   [
    "B",
    "Bezirksmeisterschaft! Hier wird schon gepanzert!"
   ]
  ],
  "liga/4": [
   [
    "A",
    "Sägewerk-Pokal!"
   ],
   [
    "B",
    "Der Sägewerk-Pokal! Hier kommen Sägen aus dem Boden!"
   ]
  ],
  "liga/5": [
   [
    "A",
    "Landesmeisterschaft!"
   ],
   [
    "B",
    "Wir sind bei der Landesmeisterschaft!"
   ]
  ],
  "liga/6": [
   [
    "A",
    "Bundesliga!"
   ],
   [
    "B",
    "Bundesliga! Hier fährt keiner mehr mit Serienteilen!"
   ]
  ],
  "liga/7": [
   [
    "A",
    "Hausbot-Hölle!"
   ],
   [
    "B",
    "Hausbot-Hölle! In den Ecken warten die Hausbots!"
   ]
  ],
  "liga/8": [
   [
    "A",
    "Europatour!"
   ],
   [
    "B",
    "Europatour! Gegner aus allen Werkstätten!"
   ]
  ],
  "liga/9": [
   [
    "A",
    "WM-Qualifikation!"
   ],
   [
    "B",
    "Die WM-Qualifikation! Nur die Besten kommen weiter!"
   ]
  ],
  "liga/10": [
   [
    "A",
    "Weltfinale!"
   ],
   [
    "B",
    "Das Weltfinale! Höher geht es nicht!"
   ]
  ],
  "kapitel-start": [
   [
    "A",
    "Willkommen im neuen Kapitel! Hier weht ein rauerer Wind!"
   ],
   [
    "B",
    "Neues Kapitel, neue Liga! Die Gegner werden stärker!"
   ],
   [
    "A",
    "Erster Kampf in der neuen Liga!"
   ]
  ],
  "boss": [
   [
    "A",
    "Bosskampf! BOSSKAMPF, meine Damen und Herren!"
   ],
   [
    "B",
    "Der Boss dieser Liga! Wer den schlägt, steigt auf!"
   ],
   [
    "A",
    "Der Boss steht in der Arena!"
   ],
   [
    "B",
    "Bosskampf! Stärker gebaut als alles bisher in dieser Liga!"
   ]
  ],
  "legende": [
   [
    "A",
    "Ich glaube es nicht! Eine LEGENDE betritt die Arena! Gänsehaut!"
   ],
   [
    "A",
    "Eine Legende! Wer hier gewinnt, schreibt Geschichte!"
   ],
   [
    "B",
    "Eine Legende! Gebaut aus dem Besten, was die Werkstätten haben!"
   ]
  ],
  "rivale": [
   [
    "A",
    "Da ist er wieder! KRAWALLO!"
   ],
   [
    "A",
    "Krawallo! Ausgerechnet Krawallo!"
   ],
   [
    "A",
    "Krawallo ist zurück, und er hat aufgerüstet!"
   ],
   [
    "A",
    "Das ist persönlich, Leute! Das ist Krawallo!"
   ],
   [
    "B",
    "Krawallo steht gegenüber! Der kennt unsere Tricks!"
   ],
   [
    "B",
    "Wieder Krawallo! Diese Rechnung ist noch offen!"
   ]
  ],
  "herausforderung/funkstoerung-ohne-assistenz": [
   [
    "B",
    "Funkstörung! Heute fährt keiner mit Assistenz!"
   ]
  ],
  "herausforderung/ersatzteil-nicht-geliefert": [
   [
    "B",
    "Das Ersatzteil ist nicht gekommen! Heute wird mit dem gefahren, was da ist!"
   ],
   [
    "A",
    "Ein Ersatzteil fehlt! Gefahren wird ohne!"
   ]
  ],
  "herausforderung/strom-gedrosselt": [
   [
    "B",
    "Strom gedrosselt! Heute läuft alles auf Sparflamme!"
   ],
   [
    "A",
    "Notstrom in der Halle! Jeder Bot bekommt weniger Energie!"
   ]
  ],
  "herausforderung/transportschaden": [
   [
    "B",
    "Transportschaden! Der Bot kommt schon mit Beulen in die Arena!"
   ],
   [
    "A",
    "Der Bot kommt schon beschädigt in die Arena!"
   ]
  ],
  "herausforderung/knappe-sendezeit": [
   [
    "B",
    "Knappe Sendezeit! Heute muss es schnell gehen!"
   ],
   [
    "A",
    "Nur neunzig Sekunden Kampfzeit! Danach entscheidet die Jury!"
   ]
  ],
  "herausforderung/gegner-hat-nachgeruestet": [
   [
    "B",
    "Der Gegner hat nachgerüstet! Der ist stärker als erwartet!"
   ],
   [
    "A",
    "Der Gegner hat Panzer und Waffe nachgeschärft!"
   ]
  ],
  "herausforderung/1-gegen-2": [
   [
    "B",
    "Eins gegen zwei! Allein gegen eine Übermacht!"
   ],
   [
    "A",
    "Allein gegen zwei etwas schwächere Gegner!"
   ]
  ],
  "herausforderung/tag-team": [
   [
    "B",
    "Tag-Team! Heute wird zu zweit gekämpft!"
   ],
   [
    "A",
    "Zwei gegen zwei! Mit einem Computer-Partner!"
   ]
  ],
  "herausforderung/schiebewettbewerb": [
   [
    "B",
    "Schiebewettbewerb! Wer schiebt, gewinnt!"
   ],
   [
    "A",
    "Beide ohne Waffen, und das in der Grube!"
   ]
  ],
  "herausforderung/spinner-verboten": [
   [
    "B",
    "Spinner verboten! Heute dreht sich nichts!"
   ],
   [
    "A",
    "Keine Spinner und keine Trommeln heute!"
   ]
  ],
  "herausforderung/nur-eine-waffe": [
   [
    "B",
    "Nur eine Waffe erlaubt! Alles auf eine Karte!"
   ],
   [
    "A",
    "Nur eine Waffe! Keine Heckwaffe heute!"
   ]
  ],
  "herausforderung/leichtbau-tag": [
   [
    "B",
    "Leichtbau-Tag! Alles muss leicht sein!"
   ],
   [
    "A",
    "Heute nur leichte Panzerung!"
   ]
  ],
  "nachsatz": [
   [
    "B",
    "So kommt man in die Ruhmeshalle!"
   ],
   [
    "B",
    "Die Konkurrenz da oben schaut zu! Und schluckt!"
   ],
   [
    "B",
    "Genau so kämpft man sich nach oben!"
   ],
   [
    "B",
    "Krawallo, hörst du zu?!"
   ]
  ],
  "abschied": [
   [
    "B",
    "Stufe geschafft! Und morgen geht es weiter nach oben!"
   ],
   [
    "B",
    "Ab in die Werkstatt, Dellen raus, nächste Stufe!"
   ],
   [
    "B",
    "Für heute war es das! Aber die Story ist noch lange nicht fertig!"
   ],
   [
    "B",
    "Gewonnen! Die nächste Stufe ist frei!"
   ],
   [
    "B",
    "Eine Stufe höher! Weiter geht es!"
   ]
  ],
  "15 – Krawallo": [
   [
    "B",
    "Sag mal, Knolle, wann kommt eigentlich wieder Krawallo?"
   ],
   [
    "A",
    "Der lauert irgendwo da oben in der Story!"
   ],
   [
    "B",
    "Ich kann es kaum erwarten! Der hat noch eine Rechnung offen!"
   ],
   [
    "A",
    "Mehrere! Und die werden in Dellen bezahlt!"
   ],
   [
    "B",
    "Hahaha! In Dellen! Die Währung der Arena!"
   ]
  ]
 },
 "turnier": {
  "hallo": [
   [
    "A",
    "Es geht um den goldenen Schweißhelm, Leute!"
   ],
   [
    "B",
    "Turnierzeit! Am Ende gibt es den goldenen Schweißhelm!"
   ],
   [
    "A",
    "Willkommen zum Turnier!"
   ]
  ],
  "runde/gruppe": [
   [
    "B",
    "Gruppenphase! Die ersten zwei kommen weiter!"
   ]
  ],
  "runde/achtel": [
   [
    "A",
    "Achtelfinale! Ab jetzt gilt: Wer verliert, fliegt raus!"
   ],
   [
    "B",
    "Achtelfinale! Sechzehn Bots, acht kommen weiter!"
   ]
  ],
  "runde/viertel": [
   [
    "A",
    "Viertelfinale! Nur noch acht Bots im Turnier!"
   ],
   [
    "A",
    "Viertelfinale! Und das im Sägewerk! Achtet auf die Bodensägen!"
   ],
   [
    "B",
    "Viertelfinale! Der Sieger steht im Halbfinale!"
   ]
  ],
  "runde/halb": [
   [
    "A",
    "HALBFINALE! Ich krieg kaum Luft!"
   ],
   [
    "B",
    "Halbfinale in der Grube! Einer fällt, einer feiert!"
   ],
   [
    "A",
    "Halbfinale! Wer hier gewinnt, steht im Finale!"
   ]
  ],
  "runde/finale": [
   [
    "A",
    "DAS FINALE! Der goldene Schweißhelm wartet! Ich zittere!"
   ],
   [
    "B",
    "Das Finale! Ein Kampf noch bis zum goldenen Schweißhelm!"
   ],
   [
    "A",
    "Finale! Der Sieger nimmt den Helm mit nach Hause!"
   ]
  ],
  "runde/gruppe-gross": [
   [
    "A",
    "Gruppenphase! Die ersten zwei jeder Gruppe kommen ins Achtelfinale!"
   ],
   [
    "A",
    "Gruppenphase! Jetzt zählt jeder Sieg für das Achtelfinale!"
   ]
  ],
  "runde/gruppe-mittel": [
   [
    "A",
    "Gruppenphase! Die ersten zwei jeder Gruppe kommen ins Viertelfinale!"
   ],
   [
    "B",
    "Vier Gruppen, und nur die ersten zwei kommen ins Viertelfinale!"
   ]
  ],
  "runde/gruppe-klein": [
   [
    "A",
    "Gruppenphase! Die ersten zwei jeder Gruppe stehen im Halbfinale!"
   ],
   [
    "B",
    "Zwei Gruppen! Wer oben steht, ist direkt im Halbfinale!"
   ]
  ],
  "runde/liga": [
   [
    "A",
    "Ligaspiel! Drei Punkte sind zu holen!"
   ],
   [
    "B",
    "Nächster Spieltag in der Liga!"
   ],
   [
    "A",
    "Liga! Jeder Sieg zählt für die Tabelle!"
   ]
  ],
  "energie": [
   [
    "B",
    "Im Turnier begrenzt nur die Energie der Klasse den Bau!"
   ],
   [
    "B",
    "Gebaut wird frei, aber nur bis zur Energiegrenze!"
   ]
  ],
  "nachsatz": [
   [
    "B",
    "So spielt man sich ins Finale!"
   ],
   [
    "B",
    "Der goldene Helm rückt näher!"
   ],
   [
    "B",
    "Das spricht sich im Fahrerlager rum!"
   ],
   [
    "B",
    "So sieht ein Titelkandidat aus!"
   ],
   [
    "B",
    "Die Konkurrenz macht sich gerade Notizen!"
   ]
  ],
  "abschied": [
   [
    "B",
    "Weiter im Turnier! Die nächste Runde wartet schon!"
   ],
   [
    "B",
    "Der Turnierbaum wird kleiner!"
   ],
   [
    "B",
    "Schnell reparieren, die nächste Runde kommt sofort!"
   ],
   [
    "B",
    "Das Spiel ist durch! Weiter im Turnierplan!"
   ]
  ],
  "format/gross": [
   [
    "A",
    "Das große Turnier! Zweiunddreißig Bots, acht Gruppen!"
   ],
   [
    "A",
    "Turnier! Zweiunddreißig Bots, ein goldener Schweißhelm!"
   ],
   [
    "B",
    "Zweiunddreißig Bots! Erst Gruppen, dann K.-o. ab dem Achtelfinale!"
   ]
  ],
  "format/mittel": [
   [
    "A",
    "Sechzehn Bots im Turnier! Vier Gruppen!"
   ],
   [
    "B",
    "Sechzehn Bots! Erst Gruppen, dann K.-o. ab dem Viertelfinale!"
   ]
  ],
  "format/klein": [
   [
    "A",
    "Acht Bots, zwei Gruppen!"
   ],
   [
    "B",
    "Kleines Turnier! Aus zwei Gruppen geht es direkt ins Halbfinale!"
   ]
  ],
  "format/pokal": [
   [
    "A",
    "Pokal! Sechzehn Bots, sofort K.-o.!"
   ],
   [
    "B",
    "Pokalmodus! Keine Gruppen, wer verliert, ist raus!"
   ]
  ],
  "format/liga": [
   [
    "A",
    "Liga! Sechs Bots, jeder gegen jeden!"
   ],
   [
    "B",
    "Ligamodus! Drei Punkte für jeden Sieg, am Ende zählt die Tabelle!"
   ]
  ],
  "spieltag/erster": [
   [
    "B",
    "Erster Spieltag! Alles ist noch offen!"
   ],
   [
    "A",
    "Der erste Spieltag! Noch hat keiner Punkte!"
   ]
  ],
  "spieltag/letzter": [
   [
    "A",
    "Letzter Spieltag! Jetzt fällt die Entscheidung!"
   ],
   [
    "B",
    "Der letzte Spieltag! Danach steht die Tabelle fest!"
   ]
  ],
  "klasse/100": [
   [
    "B",
    "Klasse hundert! Wenig Energie, jedes Bauteil ist eine Entscheidung!"
   ],
   [
    "A",
    "Wir sind in der Klasse hundert!"
   ]
  ],
  "klasse/150": [
   [
    "B",
    "Klasse hundertfünfzig! Genug Energie für eine starke Waffe oder für Panzer!"
   ],
   [
    "A",
    "Wir sind in der Klasse hundertfünfzig!"
   ]
  ],
  "klasse/200": [
   [
    "B",
    "Klasse zweihundert! Waffe, Antrieb und Panzer gehen zusammen!"
   ],
   [
    "A",
    "Wir sind in der Klasse zweihundert!"
   ]
  ],
  "klasse/250": [
   [
    "B",
    "Klasse zweihundertfünfzig! Hier fahren die schweren Waffen!"
   ],
   [
    "A",
    "Wir sind in der Klasse zweihundertfünfzig!"
   ]
  ],
  "klasse/300": [
   [
    "B",
    "Klasse dreihundert! Fast alles passt auf einmal in den Bot!"
   ],
   [
    "A",
    "Wir sind in der Klasse dreihundert!"
   ]
  ],
  "klasse/offen": [
   [
    "B",
    "Offene Klasse! Keine Energiegrenze!"
   ],
   [
    "A",
    "Offene Klasse! Hier ist alles erlaubt!"
   ]
  ],
  "menschen": [
   [
    "A",
    "Mensch gegen Mensch! Zwei Fahrer am selben Tisch!"
   ],
   [
    "B",
    "Hier sitzen auf beiden Seiten Menschen am Steuer!"
   ],
   [
    "A",
    "Kein Computer heute! Zwei Spieler fahren gegeneinander!"
   ]
  ],
  "forschung": [
   [
    "B",
    "Turnier mit Forschung! Jeder Sieg bringt Forschungspunkte!"
   ],
   [
    "B",
    "Mit Turnierforschung! Wer gewinnt, kann zwischen den Runden aufrüsten!"
   ]
  ],
  "zweier": [
   [
    "A",
    "Zweierteams im Turnier! Zwei Bots pro Seite!"
   ],
   [
    "B",
    "Turnier im Doppel! Jedes Team bringt zwei Bots mit!"
   ]
  ],
  "20 – Der goldene Helm": [
   [
    "B",
    "Hast du den goldenen Schweißhelm schon mal aus der Nähe gesehen?"
   ],
   [
    "A",
    "Einmal! Der glänzt so sehr, man braucht eine Sonnenbrille!"
   ],
   [
    "B",
    "Und genau dafür hauen die sich gerade die Bleche ein!"
   ],
   [
    "A",
    "Für einen Helm!"
   ],
   [
    "B",
    "Für DEN Helm!"
   ]
  ]
 },
 "arena": {
  "hallo-duell": [
   [
    "A",
    "Arena-Zeit! Einfach nur zwei Bots und ganz viel Lärm!"
   ],
   [
    "B",
    "Freies Duell in der Arena! Keine Wertung, nur der Kampf!"
   ],
   [
    "A",
    "Eins gegen eins in der Arena!"
   ]
  ],
  "hallo-alle-gegen-alle": [
   [
    "A",
    "Alle gegen alle! Das wird ein Schrottplatz!"
   ],
   [
    "A",
    "Jeder gegen jeden! Keine Freunde, keine Gnade, nur Farben!"
   ],
   [
    "A",
    "Battle Royale! Wer als Letzter fährt, gewinnt!"
   ]
  ],
  "hallo-team": [
   [
    "A",
    "Teamkampf! Jetzt zählt Zusammenspiel!"
   ],
   [
    "A",
    "Teams in der Arena! Das wird taktisch, Leute!"
   ],
   [
    "B",
    "Teamkampf! Gewonnen hat, wer am Ende noch ein Team auf den Rädern hat!"
   ]
  ],
  "halle/hausbots": [
   [
    "B",
    "In den Ecken warten die Hausbots! Wer da reinfährt, ist selbst schuld!"
   ],
   [
    "A",
    "Hausbots in den Ecken! Nicht zu nah ran!"
   ]
  ],
  "halle/saegewerk": [
   [
    "B",
    "Das Sägewerk! Hier kommen Sägen aus dem Boden!"
   ],
   [
    "A",
    "Wir sind im Sägewerk! Achtet auf den Boden!"
   ]
  ],
  "halle/grube": [
   [
    "B",
    "Die Grube! Wer runterfällt, ist weg!"
   ],
   [
    "A",
    "Mit Grube heute! Wer reinfällt, verliert sofort!"
   ]
  ],
  "halle/bodensaege": [
   [
    "B",
    "Bodensägen in der Arena! Vorsicht, wo ihr hinfahrt!"
   ],
   [
    "A",
    "Heute mit Bodensägen! Drüberfahren kostet Panzerung!"
   ]
  ],
  "halle/werkhalle": [
   [
    "B",
    "Die Werkhalle! Viel Platz, nirgends kann man sich verstecken!"
   ],
   [
    "A",
    "Die Werkhalle! Keine Fallen, nur die Bande!"
   ]
  ],
  "nachsatz": [
   [
    "B",
    "Dafür kommen die Leute in die Halle!"
   ],
   [
    "B",
    "Kein Pokal, aber die Ehre!"
   ],
   [
    "B",
    "Das ist Arena, wie sie sein muss!"
   ],
   [
    "B",
    "Mehr davon! Einfach mehr davon!"
   ]
  ],
  "abschied": [
   [
    "B",
    "Schöne Show! Wer will noch mal?"
   ],
   [
    "B",
    "Gleich noch einen? Ich bin bereit!"
   ],
   [
    "B",
    "Danke, Halle! Das hat Spaß gemacht!"
   ]
  ],
  "27 – Hausbots": [
   [
    "A",
    "Siehst du die Hausbots da in der Ecke?"
   ],
   [
    "B",
    "Die sitzen da wie zwei Türsteher!"
   ],
   [
    "A",
    "Wer zu nah kommt, fliegt raus!"
   ],
   [
    "B",
    "Aber wer sich traut und einen erledigt…"
   ],
   [
    "A",
    "…bekommt Extrapunkte und meinen Respekt!"
   ],
   [
    "B",
    "Und meine Stimme ist dann ganz weg!"
   ]
  ]
 },
 "glueck": {
  "kern": [
   [
    "A",
    "GLÜCKSTREFFER! Ist das zu fassen?!"
   ],
   [
    "A",
    "Glückstreffer!"
   ],
   [
    "A",
    "Treffer wie aus dem Nichts! Hat das irgendwer kommen sehen?!"
   ],
   [
    "B",
    "Glückstreffer! Da hat der Zufall mitgeholfen!"
   ],
   [
    "B",
    "Das war mehr Glück als Plan!"
   ],
   [
    "A",
    "Glück gehabt! Der Treffer saß!"
   ],
   [
    "B",
    "Ein Glückstreffer! Zählt trotzdem voll!"
   ]
  ]
 },
 "krit": {
  "kern": [
   [
    "A",
    "KRITISCHER TREFFER! Da fliegen die Schrauben!"
   ],
   [
    "A",
    "Das SITZT!"
   ],
   [
    "A",
    "Genau auf die Schwachstelle! Wie ein Schlüssel ins Schloss!"
   ],
   [
    "A",
    "Da ist innen gerade etwas kaputtgegangen!"
   ],
   [
    "B",
    "Kritischer Treffer! Mehr Schaden als sonst!"
   ],
   [
    "B",
    "Volltreffer in eine Schwachstelle!"
   ],
   [
    "A",
    "Kritisch! Das kostet richtig!"
   ],
   [
    "B",
    "Der Treffer geht bis ins Innenleben!"
   ],
   [
    "B",
    "Genau an der dünnsten Stelle!"
   ]
  ]
 },
 "treffer": {
  "kern": [
   [
    "A",
    "Guter Treffer!"
   ],
   [
    "A",
    "Der bleibt dran!"
   ],
   [
    "A",
    "Und noch einer!"
   ],
   [
    "A",
    "Der setzt nach!"
   ],
   [
    "A",
    "Erwischt!"
   ],
   [
    "B",
    "Sauberer Treffer!"
   ],
   [
    "B",
    "Wieder getroffen!"
   ],
   [
    "A",
    "Treffer! Das zählt!"
   ],
   [
    "B",
    "Noch ein Treffer für die Wertung!"
   ],
   [
    "A",
    "Getroffen!"
   ],
   [
    "B",
    "Der findet die Lücke!"
   ]
  ]
 },
 "abprall": {
  "kern": [
   [
    "A",
    "Klonk! Die Panzerung hält!"
   ],
   [
    "A",
    "Klonk! Da prallt alles ab!"
   ],
   [
    "A",
    "Pling! Abgeprallt!"
   ],
   [
    "A",
    "Kein Kratzer! Nicht mal ein Kratzer!"
   ],
   [
    "B",
    "Abgeprallt! Zu schwach für diese Panzerung!"
   ],
   [
    "B",
    "Die Panzerung schluckt das!"
   ],
   [
    "A",
    "Prallt ab! Kein Schaden!"
   ],
   [
    "B",
    "Hartes Material! Da geht nichts durch!"
   ]
  ]
 },
 "ramm": {
  "kern": [
   [
    "A",
    "Frontal! Blech auf Blech!"
   ],
   [
    "A",
    "KOPF AN KOPF!"
   ],
   [
    "B",
    "Zusammenstoß in der Mitte!"
   ],
   [
    "A",
    "Rumms! Die zwei krachen zusammen!"
   ],
   [
    "B",
    "Frontal rein! Keiner weicht aus!"
   ],
   [
    "A",
    "Volle Fahrt ineinander!"
   ]
  ]
 },
 "wurf": {
  "kern": [
   [
    "A",
    "Was für ein Wurf!"
   ],
   [
    "A",
    "Und er HEBT AB!"
   ],
   [
    "A",
    "Der fliegt! DER FLIEGT!"
   ],
   [
    "B",
    "Hoch in die Luft! Jetzt zählt der Aufrichter!"
   ],
   [
    "B",
    "Der wird richtig hochgeschleudert!"
   ],
   [
    "A",
    "Abflug!"
   ],
   [
    "B",
    "Ein Wurf! Hoffentlich landet er auf den Rädern!"
   ]
  ]
 },
 "rueckschlag": {
  "kern": [
   [
    "A",
    "Rückschlag! Das ging nach hinten los!"
   ],
   [
    "A",
    "Eigentor! Der wirbelt sich selbst herum!"
   ],
   [
    "A",
    "Autsch! Selbst getroffen!"
   ],
   [
    "B",
    "Die eigene Waffe schlägt zurück!"
   ],
   [
    "B",
    "Rückstoß! Der hat sich selbst durchgeschüttelt!"
   ],
   [
    "A",
    "Das ging nach hinten los!"
   ]
  ]
 },
 "teamCombo": {
  "kern": [
   [
    "A",
    "DOPPELSCHLAG! Beide auf einmal!"
   ],
   [
    "A",
    "Sandwich! Der steckt in der Mitte!"
   ],
   [
    "B",
    "Zwei gegen einen! Der kriegt es von beiden Seiten!"
   ],
   [
    "A",
    "Von zwei Seiten gleichzeitig!"
   ],
   [
    "B",
    "Das Team schlägt zusammen zu!"
   ]
  ]
 },
 "combo": {
  "kern": [
   [
    "A",
    "Serie gesprengt! Der macht Schluss damit!"
   ],
   [
    "A",
    "Stopp! Die Serie ist vorbei!"
   ],
   [
    "B",
    "Die Trefferserie ist unterbrochen!"
   ],
   [
    "A",
    "Gekontert! Die Serie ist weg!"
   ],
   [
    "B",
    "Endlich eine Antwort! Serie beendet!"
   ]
  ]
 },
 "rausch": {
  "kern": [
   [
    "A",
    "Treffer, Treffer, Treffer!"
   ],
   [
    "A",
    "Der hört gar nicht mehr auf!"
   ],
   [
    "A",
    "Hagel! Ein Trefferhagel!"
   ],
   [
    "B",
    "Eine Trefferserie! Der Gegner kommt nicht weg!"
   ],
   [
    "B",
    "Treffer um Treffer! Der hat ihn im Griff!"
   ],
   [
    "A",
    "Schon wieder! Und wieder!"
   ],
   [
    "A",
    "Eine ganze Serie!"
   ]
  ]
 },
 "wand": {
  "kern": [
   [
    "A",
    "An die Bande!"
   ],
   [
    "A",
    "Der nagelt ihn an die Bande!"
   ],
   [
    "A",
    "Hebelt ihn aus!"
   ],
   [
    "B",
    "Gegen die Bande gedrückt!"
   ],
   [
    "B",
    "An der Wand eingeklemmt! Kein Platz zum Ausweichen!"
   ],
   [
    "A",
    "Ab in die Bande!"
   ],
   [
    "B",
    "Die Bande macht den Schaden mit!"
   ]
  ]
 },
 "klemm": {
  "kern": [
   [
    "A",
    "Fünf Sekunden! Loslassen!"
   ],
   [
    "A",
    "Auseinander, ihr zwei!"
   ],
   [
    "B",
    "Die zwei hängen ineinander! Der Schiedsrichter zählt!"
   ],
   [
    "A",
    "Verhakt! Loslassen!"
   ],
   [
    "B",
    "Festgefahren! Gleich wird getrennt!"
   ]
  ]
 },
 "befreit": {
  "kern": [
   [
    "A",
    "Steckt fest! Der Schiedsrichter hilft!"
   ],
   [
    "A",
    "Der kommt da allein nicht raus!"
   ],
   [
    "B",
    "Hängt fest! Der Schiedsrichter greift ein!"
   ],
   [
    "A",
    "Festgefahren! Hilfe kommt!"
   ],
   [
    "B",
    "Steckt fest! Ein Schubs vom Schiedsrichter!"
   ]
  ]
 },
 "saege": {
  "kern": [
   [
    "A",
    "Bodensäge! Funkenregen!"
   ],
   [
    "A",
    "Über die Bodensäge! Das kostet Panzerung!"
   ],
   [
    "B",
    "Bodensäge erwischt! Die schneidet von unten!"
   ],
   [
    "B",
    "Mitten über die Säge im Boden!"
   ],
   [
    "A",
    "Funken von unten!"
   ]
  ]
 },
 "boost": {
  "kern": [
   [
    "A",
    "Boost! Volle Leistung!"
   ],
   [
    "A",
    "Der zündet den Nachbrenner!"
   ],
   [
    "A",
    "Turbo an!"
   ],
   [
    "B",
    "Boost! Kurz alles, was der Akku hergibt!"
   ],
   [
    "A",
    "Sprint!"
   ],
   [
    "A",
    "Vollgas!"
   ],
   [
    "B",
    "Kurzer Sprint! Mit Anlauf trifft es härter!"
   ]
  ]
 },
 "hausbot": {
  "kern": [
   [
    "A",
    "Den Hausbot zerlegt! Bonuspunkte! Ich fass es nicht!"
   ],
   [
    "B",
    "Ein Hausbot ist erledigt!"
   ],
   [
    "A",
    "Hausbot ausgeschaltet!"
   ],
   [
    "B",
    "Den Hausbot gestoppt! Das gibt Extrapunkte!"
   ]
  ]
 },
 "nochDrei / nochZwei / teamAllein": {
  "nochDrei": [
   [
    "A",
    "Nur noch drei in der Arena! Jetzt wird es eng!"
   ],
   [
    "A",
    "Drei sind noch übrig! Wer macht den Fehler?!"
   ],
   [
    "B",
    "Drei Bots sind noch im Spiel!"
   ],
   [
    "A",
    "Noch drei!"
   ]
  ],
  "nochZwei": [
   [
    "A",
    "Nur noch zwei! Das ist der Showdown!"
   ],
   [
    "A",
    "Showdown! Einer bleibt übrig!"
   ],
   [
    "B",
    "Zwei sind übrig! Jetzt entscheidet sich alles!"
   ],
   [
    "A",
    "Eins gegen eins! Der Rest ist raus!"
   ]
  ],
  "teamAllein": [
   [
    "A",
    "Nur noch einer im Team! Jetzt allein gegen alle!"
   ],
   [
    "B",
    "Der Partner ist raus! Jetzt ganz allein!"
   ],
   [
    "A",
    "Ein Team ist nur noch zu einem!"
   ]
  ]
 },
 "zustand": {
  "zustand75": [
   [
    "B",
    "{farbe} | {p} | Erste Kratzer!"
   ],
   [
    "B",
    "{farbe} | {p} | Noch gut in Schuss!"
   ],
   [
    "B",
    "{farbe} | {p} | Ein paar Dellen, mehr nicht!"
   ]
  ],
  "zustand50": [
   [
    "B",
    "{farbe} | {p} | Die Hälfte ist weg!"
   ],
   [
    "B",
    "{farbe} | {p} | Da wackelt schon was!"
   ],
   [
    "B",
    "{farbe} | {p} | Halb zerlegt!"
   ]
  ],
  "zustand25": [
   [
    "B",
    "{farbe} | {p} | Ein Treffer noch, dann ist Feierabend!"
   ],
   [
    "B",
    "{farbe} | {p} | Das wird knapp!"
   ],
   [
    "B",
    "{farbe} | {p} | Fast am Ende!"
   ]
  ],
  "lage": [
   [
    "B",
    "Lagebericht! | {farbe} | {p} | {farbe} | {q}"
   ]
  ]
 },
 "tempo": {
  "tempo0": [
   [
    "A",
    "Die zwei tasten sich ab!"
   ],
   [
    "A",
    "Keiner traut sich als Erster!"
   ],
   [
    "B",
    "Beide halten Abstand!"
   ],
   [
    "B",
    "Keiner will den ersten Fehler machen!"
   ]
  ],
  "tempo2": [
   [
    "A",
    "Jetzt geht es HEISS her!"
   ],
   [
    "A",
    "Jetzt wird es ernst, Leute!"
   ],
   [
    "B",
    "Jetzt fliegen die Treffer hin und her!"
   ],
   [
    "B",
    "Das Tempo zieht an!"
   ]
  ],
  "tempo3": [
   [
    "A",
    "Treffer im Sekundentakt! Hier brennt die Luft!"
   ],
   [
    "B",
    "Ein Treffer nach dem anderen!"
   ],
   [
    "A",
    "Keiner lässt locker!"
   ]
  ],
  "tempoRuhe": [
   [
    "A",
    "Durchatmen! Beide sammeln sich!"
   ],
   [
    "A",
    "Kurze Verschnaufpause!"
   ],
   [
    "B",
    "Es wird ruhiger! Beide sortieren sich!"
   ],
   [
    "A",
    "Kurz Luft holen!"
   ]
  ]
 },
 "wende": {
  "kern": [
   [
    "A",
    "DIE WENDE! Unglaublich!"
   ],
   [
    "A",
    "Was für ein Comeback!"
   ],
   [
    "A",
    "Der dreht das Ding!"
   ],
   [
    "B",
    "Die Führung wechselt!"
   ],
   [
    "B",
    "Der lag hinten und ist jetzt vorne!"
   ],
   [
    "A",
    "Gedreht! Jetzt führt der andere!"
   ]
  ]
 },
 "zeit": {
  "minute": [
   [
    "A",
    "Noch eine Minute! Jetzt alles rein!"
   ],
   [
    "A",
    "Die letzte Minute läuft! Alles oder nichts!"
   ],
   [
    "A",
    "Eine Minute! Jetzt wird nicht mehr gespart!"
   ],
   [
    "B",
    "Noch eine Minute auf der Uhr!"
   ],
   [
    "B",
    "Die letzte Minute! Wer vorn liegt, muss nur noch halten!"
   ]
  ],
  "zehn": [
   [
    "A",
    "Zehn Sekunden! ZEHN!"
   ],
   [
    "A",
    "Zehn Sekunden! Ein letzter Schlag!"
   ],
   [
    "B",
    "Noch zehn Sekunden!"
   ],
   [
    "A",
    "Die letzten Sekunden!"
   ]
  ]
 },
 "ruhe": {
  "kern": [
   [
    "A",
    "Hier riecht es nach verbranntem Gummi! Herrlich!"
   ],
   [
    "A",
    "Ich hab Hunger! Auf Schrott!"
   ],
   [
    "A",
    "Kommt schon! Haut euch!"
   ],
   [
    "A",
    "Die Halle wartet! Und sie wartet nicht gern!"
   ],
   [
    "A",
    "Wer traut sich?!"
   ],
   [
    "A",
    "Gleich passiert was, ich spür das!"
   ],
   [
    "B",
    "Beide kreisen umeinander!"
   ],
   [
    "B",
    "Abstand halten, Lücke suchen!"
   ],
   [
    "B",
    "Beide suchen den richtigen Winkel!"
   ],
   [
    "A",
    "Noch wartet jeder auf den Fehler des anderen!"
   ]
  ],
  "an-den-partner": [
   [
    "A",
    "Partner, wetten wir? Gleich fliegt ein Teil!"
   ],
   [
    "A",
    "Partner, ich bin nervös! Bist du nervös?"
   ]
  ]
 },
 "prozent": {
  "kern": [
   [
    "B",
    "0 Prozent."
   ],
   [
    "B",
    "5 Prozent."
   ],
   [
    "B",
    "10 Prozent."
   ],
   [
    "B",
    "15 Prozent."
   ],
   [
    "B",
    "20 Prozent."
   ],
   [
    "B",
    "25 Prozent."
   ],
   [
    "B",
    "30 Prozent."
   ],
   [
    "B",
    "35 Prozent."
   ],
   [
    "B",
    "40 Prozent."
   ],
   [
    "B",
    "45 Prozent."
   ],
   [
    "B",
    "50 Prozent."
   ],
   [
    "B",
    "55 Prozent."
   ],
   [
    "B",
    "60 Prozent."
   ],
   [
    "B",
    "65 Prozent."
   ],
   [
    "B",
    "70 Prozent."
   ],
   [
    "B",
    "75 Prozent."
   ],
   [
    "B",
    "80 Prozent."
   ],
   [
    "B",
    "85 Prozent."
   ],
   [
    "B",
    "90 Prozent."
   ],
   [
    "B",
    "95 Prozent."
   ],
   [
    "B",
    "100 Prozent."
   ]
  ]
 },
 "sektion": {
  "kern": [
   [
    "A",
    "DA FLIEGT WAS AB!"
   ],
   [
    "A",
    "Panzerung abgesprengt!"
   ],
   [
    "B",
    "Ein Panzerteil ist ab!"
   ],
   [
    "B",
    "Da fehlt jetzt ein Stück Panzerung!"
   ],
   [
    "A",
    "Teil ab!"
   ]
  ],
  "deckel": [
   [
    "A",
    "Der Deckel ist weg! Jetzt liegt alles offen!"
   ],
   [
    "A",
    "Kein Dach mehr! Akku und Steuerung zum Anfassen!"
   ],
   [
    "B",
    "Deckel weg! Die Elektronik liegt frei!"
   ],
   [
    "A",
    "Der Deckel fliegt!"
   ]
  ],
  "front": [
   [
    "A",
    "Die Front ist ab! Bloß nicht die Nase zeigen!"
   ],
   [
    "B",
    "Die Frontplatte ist ab! Vorne ist er jetzt offen!"
   ],
   [
    "A",
    "Front weg!"
   ]
  ],
  "rad": [
   [
    "A",
    "Die Räder auf einer Seite sind weg! Der dreht sich im Kreis!"
   ],
   [
    "A",
    "Rad ab! Der fährt nur noch Kurven!"
   ],
   [
    "B",
    "Eine Radseite ist hin! Der zieht jetzt zur Seite!"
   ],
   [
    "A",
    "Räder ab auf einer Seite!"
   ]
  ],
  "heck": [
   [
    "A",
    "Das Heck ist ab! Bloß niemanden hinter sich lassen!"
   ],
   [
    "B",
    "Heckplatte ab! Von hinten ist er jetzt offen!"
   ],
   [
    "A",
    "Das Heck fliegt!"
   ]
  ],
  "waffe": [
   [
    "A",
    "Die Waffe ist weg! Jetzt hilft nur noch schieben!"
   ],
   [
    "A",
    "Entwaffnet! Komplett entwaffnet!"
   ],
   [
    "B",
    "Die Waffe ist zerstört! Ab jetzt nur noch schieben!"
   ],
   [
    "A",
    "Waffe kaputt!"
   ]
  ]
 },
 "raus": {
  "kern": [
   [
    "A",
    "Raus! Das war es!"
   ],
   [
    "A",
    "Aus und vorbei!"
   ],
   [
    "B",
    "Der ist raus aus dem Kampf!"
   ],
   [
    "A",
    "Ausgeschieden!"
   ],
   [
    "B",
    "Bewegt sich nicht mehr! Raus!"
   ]
  ]
 },
 "finisherAngebot": {
  "kern": [
   [
    "A",
    "Der rührt sich nicht mehr! Gib ihm den Rest! FINISHER!"
   ],
   [
    "A",
    "Er liegt da! Der Finisher wartet!"
   ],
   [
    "A",
    "Die Halle ruft es! FINISHER!"
   ],
   [
    "B",
    "Regungslos! Jetzt darf der Finisher kommen!"
   ],
   [
    "B",
    "Der Gegner bewegt sich nicht mehr! Finisher möglich!"
   ]
  ]
 },
 "finisher": {
  "kern": [
   [
    "A",
    "JETZT KOMMT DER FINISHER! Nicht hinsehen!"
   ],
   [
    "B",
    "Der Finisher läuft!"
   ],
   [
    "A",
    "Finisher! Jetzt gibt es keine Gnade!"
   ]
  ]
 },
 "finisher je Waffe": {
  "finisher_keine": [
   [
    "A",
    "Platt wie eine Flunder!"
   ],
   [
    "B",
    "An die Wand gedrückt, bis nichts mehr geht!"
   ]
  ],
  "finisher_vspinner": [
   [
    "A",
    "Salto! Und noch einer! Und NOCH einer!"
   ],
   [
    "B",
    "Die Scheibe wirft ihn immer wieder hoch!"
   ]
  ],
  "finisher_hspinner": [
   [
    "A",
    "Rasenmäher-Modus!"
   ],
   [
    "B",
    "Der Balken schlägt Stück für Stück ab!"
   ]
  ],
  "finisher_trommel": [
   [
    "A",
    "Was ist das für ein Haufen?! Das war mal ein Roboter!"
   ],
   [
    "B",
    "Die Trommel zerkleinert alles!"
   ]
  ],
  "finisher_saege": [
   [
    "A",
    "Durch! Mittendurch! Zwei Hälften!"
   ],
   [
    "B",
    "Die Säge geht einmal längs durch!"
   ]
  ],
  "finisher_flipper": [
   [
    "A",
    "Den sehen wir nie wieder!"
   ],
   [
    "B",
    "Raus über die Bande!"
   ]
  ],
  "finisher_crusher": [
   [
    "A",
    "Der Crusher zerdrückt ihn wie eine Getränkedose!"
   ],
   [
    "B",
    "Die Backe drückt durch bis auf den Boden!"
   ]
  ],
  "finisher_hammer": [
   [
    "A",
    "Gespalten! Wie Brennholz!"
   ],
   [
    "B",
    "Die Axt schlägt mitten durch!"
   ]
  ]
 },
 "sieg": {
  "kern": [
   [
    "A",
    "SIEG! Was für ein Kampf!"
   ],
   [
    "A",
    "Aus, aus, der Kampf ist aus!"
   ],
   [
    "A",
    "Und der Sieger ist | {farbe} | Was für ein Kampf!"
   ],
   [
    "A",
    "Verdient! Hochverdient!"
   ],
   [
    "B",
    "Der Kampf ist entschieden!"
   ],
   [
    "B",
    "Gewonnen hat | {farbe}"
   ],
   [
    "A",
    "Der Sieg ist perfekt!"
   ]
  ],
  "verloren": [
   [
    "A",
    "Kopf hoch! Ab in die Garage, Schweißgerät an, neu aufbauen!"
   ],
   [
    "A",
    "Das tut weh! Aber aus Niederlagen baut man bessere Bots!"
   ],
   [
    "B",
    "Verloren! Jetzt weiß man, wo die Schwachstelle ist!"
   ],
   [
    "B",
    "Niederlage! Zurück in die Garage!"
   ]
  ]
 },
 "siegKo": {
  "kern": [
   [
    "A",
    "K.O.! Der ist erledigt!"
   ],
   [
    "A",
    "Knockout! Und der Sieger ist | {farbe}"
   ],
   [
    "B",
    "K.O.! Der kommt nicht mehr hoch!"
   ],
   [
    "A",
    "Ausgeknockt!"
   ]
  ]
 },
 "siegFinisher": {
  "kern": [
   [
    "A",
    "Was für ein Ende! Was für ein ENDE!"
   ],
   [
    "B",
    "Der Finisher hat es beendet!"
   ],
   [
    "A",
    "Erledigt!"
   ]
  ]
 },
 "teamSieg": {
  "kern": [
   [
    "A",
    "Was für ein Zusammenspiel!"
   ],
   [
    "A",
    "Die haben zusammengehalten!"
   ],
   [
    "A",
    "Teamarbeit! So geht das!"
   ],
   [
    "B",
    "Das Team gewinnt!"
   ],
   [
    "A",
    "Gemeinsam gewonnen!"
   ]
  ]
 },
 "grube": {
  "kern": [
   [
    "A",
    "In die Grube! Weg ist er!"
   ],
   [
    "A",
    "Grube! Der Klassiker!"
   ],
   [
    "B",
    "Ab in die Grube! Das ist sofort vorbei!"
   ],
   [
    "A",
    "Weg! In der Grube!"
   ]
  ]
 },
 "jury": {
  "kern": [
   [
    "A",
    "Die Zeit ist um! Jetzt entscheidet die Jury!"
   ],
   [
    "A",
    "Abpfiff! Kein K.O., es geht nach Punkten!"
   ],
   [
    "A",
    "Nach Punkten vorn: | {farbe} | Knapp, aber verdient!"
   ],
   [
    "A",
    "Die Jury hat entschieden: | {farbe}"
   ],
   [
    "B",
    "Keiner ist ausgefallen! Die Jury entscheidet nach Punkten!"
   ],
   [
    "A",
    "Zeit um! Punktentscheidung!"
   ]
  ]
 },
 "aufgabe": {
  "kern": [
   [
    "A",
    "Das Handtuch fliegt!"
   ],
   [
    "A",
    "Der gibt auf! Weiße Fahne!"
   ],
   [
    "B",
    "Aufgegeben! Der Kampf ist vorbei!"
   ],
   [
    "A",
    "Aufgabe!"
   ]
  ]
 },
 "turnierWeiter": {
  "gruppe-sieg": [
   [
    "A",
    "Sieg in der Gruppe! Wichtige Punkte!"
   ],
   [
    "B",
    "Drei Punkte in der Gruppe!"
   ],
   [
    "A",
    "Gruppenspiel gewonnen!"
   ]
  ],
  "gruppe-niederlage": [
   [
    "A",
    "Niederlage in der Gruppe! Jetzt muss nachgelegt werden!"
   ],
   [
    "B",
    "Keine Punkte aus diesem Spiel!"
   ],
   [
    "A",
    "Gruppenspiel verloren!"
   ]
  ],
  "achtel-sieg": [
   [
    "A",
    "Ab ins Viertelfinale!"
   ],
   [
    "B",
    "Achtelfinale gewonnen! Weiter ins Viertelfinale!"
   ]
  ],
  "achtel-niederlage": [
   [
    "A",
    "Aus im Achtelfinale! Das Turnier ist vorbei!"
   ],
   [
    "B",
    "Raus im Achtelfinale!"
   ]
  ],
  "viertel-sieg": [
   [
    "A",
    "Ab ins Halbfinale!"
   ],
   [
    "B",
    "Das Halbfinale ist erreicht!"
   ]
  ],
  "viertel-niederlage": [
   [
    "A",
    "Viertelfinale, Endstation!"
   ],
   [
    "B",
    "Aus im Viertelfinale!"
   ]
  ],
  "halb-sieg": [
   [
    "A",
    "IM FINALE! Ich werd verrückt!"
   ],
   [
    "B",
    "Finale erreicht!"
   ]
  ],
  "halb-niederlage": [
   [
    "A",
    "Aus im Halbfinale! So knapp vor dem Finale!"
   ],
   [
    "B",
    "Das Halbfinale ist verloren! Kein Finale!"
   ]
  ],
  "finale-sieg": [
   [
    "A",
    "TURNIERSIEG! DER GOLDENE SCHWEISSHELM! Ich heul gleich!"
   ],
   [
    "A",
    "DER HELM GEHÖRT IHM! TURNIERSIEG!"
   ],
   [
    "B",
    "Turniersieg! Der goldene Schweißhelm ist gewonnen!"
   ]
  ],
  "finale-niederlage": [
   [
    "A",
    "Das Finale verloren! Aber Zweiter im Turnier ist auch was!"
   ],
   [
    "B",
    "Zweiter Platz! Das Finale ging verloren!"
   ]
  ],
  "liga-sieg": [
   [
    "A",
    "Drei Punkte für die Ligatabelle!"
   ],
   [
    "B",
    "Sieg in der Liga! Drei Punkte!"
   ]
  ],
  "liga-niederlage": [
   [
    "A",
    "Keine Punkte in der Liga!"
   ],
   [
    "B",
    "Niederlage in der Liga! Jetzt zählt der nächste Spieltag!"
   ]
  ],
  "preis/verlauf": [
   [
    "B",
    "Der Preis der Klasse: Farbverläufe für die Lackierung!"
   ]
  ],
  "preis/cfk": [
   [
    "B",
    "Der Preis der Klasse: Kohlefaser als Oberfläche!"
   ]
  ],
  "preis/chrom": [
   [
    "B",
    "Der Preis der Klasse: Spiegelchrom als Oberfläche!"
   ]
  ],
  "preis/heckwaffe": [
   [
    "B",
    "Der Preis der Klasse: ein zweiter Waffenplatz hinten!"
   ]
  ],
  "preis/leucht": [
   [
    "B",
    "Der Preis der Klasse: Leuchtlack!"
   ]
  ],
  "preis/gold": [
   [
    "B",
    "Der Preis der offenen Klasse: Echtgold als Oberfläche!"
   ]
  ]
 },
 "revanche / serie": {
  "revanche": [
   [
    "B",
    "Revanche! Gegen den hat er hier schon mal verloren!"
   ],
   [
    "A",
    "Revanche! Gegen diesen Gegner gab es schon eine Niederlage!"
   ]
  ],
  "revanche3": [
   [
    "B",
    "Schon wieder dieser Gegner! Heute muss es klappen!"
   ],
   [
    "A",
    "Wieder dieser Gegner! Drei Anläufe hat es schon gebraucht!"
   ]
  ],
  "serie_sieg": [
   [
    "B",
    "Auf einer Siegesserie!"
   ],
   [
    "A",
    "Mehrere Siege am Stück!"
   ]
  ],
  "serie_pech": [
   [
    "B",
    "Ein paar Niederlagen am Stück! Heute dreht sich das!"
   ],
   [
    "A",
    "Mehrere Niederlagen in Folge!"
   ]
  ]
 },
 "fakt_waffe": {
  "vspinner": [
   [
    "B",
    "Fährt einen Vertikalspinner! Die Scheibe schlägt von unten nach oben, da fliegt der Gegner gern eine Runde!"
   ],
   [
    "A",
    "Vertikalspinner! Der wirft den Gegner nach oben!"
   ]
  ],
  "hspinner": [
   [
    "B",
    "Hat einen Horizontalspinner! Riesige Reichweite, aber der Balken haut sich auch selbst ein bisschen kaputt!"
   ],
   [
    "A",
    "Horizontalspinner! Langer Balken, große Reichweite!"
   ]
  ],
  "trommel": [
   [
    "B",
    "Hat eine Trommel vorne! Kompakt, robust, kaum zu kontern!"
   ],
   [
    "A",
    "Trommel! Kompakter Rotor direkt vorne!"
   ]
  ],
  "saege": [
   [
    "B",
    "Hat eine Kreissäge! Die schneidet von oben direkt ins Innenleben!"
   ],
   [
    "A",
    "Kreissäge! Kaum Rückstoß, schneidet in Deckel und Elektronik!"
   ]
  ],
  "flipper": [
   [
    "B",
    "Fährt einen Flipper! Je länger er lädt, desto höher fliegt der Gegner!"
   ],
   [
    "A",
    "Flipper! Nach jedem Wurf muss die Druckluft nachfüllen!"
   ]
  ],
  "crusher": [
   [
    "B",
    "Hat einen Crusher! Die Backe sticht von oben und zerdrückt das Bauteil darunter!"
   ],
   [
    "A",
    "Crusher! Der muss erst von unten packen!"
   ]
  ],
  "hammer": [
   [
    "B",
    "Hat eine Axt! Die schlägt von oben bis zu Akku und Steuerung durch!"
   ],
   [
    "A",
    "Axt! Schlägt von oben, wo die Panzerung dünn ist!"
   ]
  ],
  "keine": [
   [
    "B",
    "Fährt ganz ohne Waffe! Nur schieben! Mutig!"
   ],
   [
    "A",
    "Keine Waffe! Der gewinnt nur über die Grube oder die Jury!"
   ]
  ]
 },
 "fakt_antrieb": {
  "standard": [
   [
    "B",
    "Standardantrieb! Nichts Besonderes, aber er fährt!"
   ],
   [
    "A",
    "Zwei Getriebemotoren! Solide Mitte!"
   ]
  ],
  "speed1": [
   [
    "B",
    "Der ist auf Tempo getrimmt! Schnell, aber kein Schieber!"
   ],
   [
    "A",
    "Sprinter-Antrieb! Doppeltes Tempo, weniger Kraft!"
   ]
  ],
  "speed2": [
   [
    "B",
    "Brushless! Mit Anlauf wird das richtig gefährlich!"
   ],
   [
    "A",
    "Bürstenlose Motoren! Schnell und kräftig!"
   ]
  ],
  "speed3": [
   [
    "B",
    "Rennmotoren an Bord! Der ist ein Geschoss!"
   ],
   [
    "A",
    "Brushless Pro! Zieht auch einen schweren Bot sauber weg!"
   ]
  ],
  "kraft1": [
   [
    "B",
    "Allrad! Der schiebt alles weg, was ihm im Weg steht!"
   ],
   [
    "A",
    "Allradantrieb! Doppelter Schub, und an der Wand macht das Schaden!"
   ]
  ],
  "kraft2": [
   [
    "B",
    "Allrad Sprint! Schnell UND stark! Gemein!"
   ],
   [
    "A",
    "Allrad Sprint! Vier schnelle Motoren!"
   ]
  ],
  "kraft3": [
   [
    "B",
    "Vier Brushless-Motoren! Das ist eine Planierraupe mit Turbo!"
   ],
   [
    "A",
    "Allrad Brushless! Tempo und Schub zusammen!"
   ]
  ],
  "kraft4": [
   [
    "B",
    "Der beste Antrieb im Spiel! Da wackelt die Halle beim Anfahren!"
   ],
   [
    "A",
    "Vier Rennmotoren! Der stärkste Antrieb, den es gibt!"
   ]
  ]
 },
 "fakt_material": {
  "alu": [
   [
    "B",
    "Aluminium! Nicht zu schwer, nicht zu weich, solide!"
   ],
   [
    "A",
    "Aluminium! Leicht und mittel robust!"
   ]
  ],
  "uhmw": [
   [
    "B",
    "Kunststoffpanzer! Federt Spinner weg, aber Sägen lieben das Zeug!"
   ],
   [
    "A",
    "Kunststoff! Treffer schleudern ihn nur halb so weit!"
   ]
  ],
  "stahl": [
   [
    "B",
    "Stahl! Da braucht man schon einen richtigen Hammer!"
   ],
   [
    "A",
    "Stahlpanzer! Schwache Treffer prallen ab, aber er ist langsamer!"
   ]
  ],
  "titan": [
   [
    "B",
    "Titan! Das Feinste vom Feinen! Und trotzdem wollen wir es kaputt sehen!"
   ],
   [
    "A",
    "Titan! Hart wie Stahl, aber ohne Tempoverlust!"
   ]
  ]
 },
 "fakt_front": {
  "keine": [
   [
    "B",
    "Nackte Front! Da kommt jeder Keil drunter!"
   ],
   [
    "A",
    "Ohne Front! Leichter, aber leicht zu unterfahren!"
   ]
  ],
  "kufen": [
   [
    "B",
    "Kufen drunter! Rutscht über alles drüber!"
   ],
   [
    "A",
    "Gleitkufen! Der bleibt an keiner Kante hängen!"
   ]
  ],
  "keil": [
   [
    "B",
    "Keil! Drunter, hoch, umkippen! Ganz einfach!"
   ],
   [
    "A",
    "Keil vorne! Der kommt unter jeden ohne Keil!"
   ]
  ],
  "gabel": [
   [
    "B",
    "Gabel! Die sticht sogar Keile aus!"
   ],
   [
    "A",
    "Gabel! Die kommt sogar unter einen Keil!"
   ]
  ]
 },
 "fakt_chassis": {
  "breit": [
   [
    "B",
    "Breit wie ein Schrank! Den wirft keiner um!"
   ],
   [
    "A",
    "Breites Chassis! Kippt fast nie, dreht aber langsamer!"
   ]
  ],
  "flach": [
   [
    "B",
    "Flach wie eine Flunder! Da kommt kaum einer drunter!"
   ],
   [
    "A",
    "Flachbau! Wird nur halb so hoch geworfen!"
   ]
  ],
  "invertierbar": [
   [
    "B",
    "Den umzuwerfen bringt nichts! Der fährt einfach andersrum weiter!"
   ],
   [
    "A",
    "Invertierbar! Fährt auch auf dem Rücken weiter!"
   ]
  ]
 },
 "fakt_akku": {
  "klein": [
   [
    "B",
    "Kleiner Akku! Wenn der nicht schnell gewinnt, geht ihm die Puste aus!"
   ],
   [
    "A",
    "Akku S! Wenig Spitzenleistung, und nach einer Minute lässt er nach!"
   ]
  ],
  "mittel": [
   [
    "B",
    "Mittlerer Akku! Reicht für einen ordentlichen Kampf!"
   ],
   [
    "A",
    "Akku M! Trägt fast jede Waffe mit jedem Antrieb!"
   ]
  ],
  "gross": [
   [
    "B",
    "Großer Akku! Der hat Saft bis zum Schluss!"
   ],
   [
    "A",
    "Akku L! Volle Kraft bis zum Schluss!"
   ]
  ]
 },
 "fakt_steuerung": {
  "basis": [
   [
    "B",
    "Basis-Funke! Ein dicker Treffer, und der fährt blind!"
   ],
   [
    "A",
    "Basis-Funke! Nach einem harten Treffer ist die Lenkung kurz weg!"
   ]
  ],
  "sport": [
   [
    "B",
    "Sport-Funke! Der reagiert auf jeden Daumenzucker!"
   ],
   [
    "A",
    "Sport-Funke! Nach einem Treffer nur kurz ohne Lenkung!"
   ]
  ],
  "kreisel": [
   [
    "B",
    "Kreisel drin! Der fährt immer geradeaus, egal was kommt!"
   ],
   [
    "A",
    "Kreisel-Regler! Die Lenkung fällt nie aus!"
   ]
  ],
  "vektor": [
   [
    "B",
    "Vektor-Regler! Präzision bis aufs letzte Rad!"
   ],
   [
    "A",
    "Vektor-Regler! Jedes Rad einzeln geregelt!"
   ]
  ],
  "renn": [
   [
    "B",
    "Renn-Elektronik! Der Bot denkt schneller, als der Gegner gucken kann!"
   ],
   [
    "A",
    "Renn-Elektronik! Dreht schneller als alle anderen!"
   ]
  ]
 },
 "fakt_radschutz": {
  "keine": [
   [
    "B",
    "Offene Räder! Ein gefundenes Fressen für jede Waffe!"
   ],
   [
    "A",
    "Offene Räder! Treffer dort richten viel mehr an!"
   ]
  ],
  "kasten": [
   [
    "B",
    "Radkästen dran! Die Räder sind in Sicherheit! Fast!"
   ],
   [
    "A",
    "Radkästen! Die Räder sind von oben geschützt!"
   ]
  ],
  "voll": [
   [
    "B",
    "Voll verkleidet! Da kommt keiner an die Räder!"
   ],
   [
    "A",
    "Vollverkleidung! Die Räder liegen hinter einer geschlossenen Wand!"
   ]
  ]
 },
 "fakt_aufrichter": {
  "keine": [
   [
    "B",
    "Ohne Aufrichter! Einmal umgedreht, und das war's!"
   ],
   [
    "A",
    "Kein Aufrichter! Auf dem Rücken hilft nur Glück!"
   ]
  ],
  "hebel": [
   [
    "B",
    "Ein Hebel zum Aufrichten! Daumen drücken!"
   ],
   [
    "A",
    "Hebel-Aufrichter! Langsam, und jeder zweite Versuch geht schief!"
   ]
  ],
  "doppel": [
   [
    "B",
    "Doppelhebel! Steht schneller wieder als er gefallen ist!"
   ],
   [
    "A",
    "Zwei Hebel zum Aufrichten! Klappt meistens beim ersten Mal!"
   ]
  ],
  "pneumatik": [
   [
    "B",
    "Druckluft-Aufrichter! Pfff, und wieder da!"
   ],
   [
    "A",
    "Pneumatischer Aufrichter! Nach einer halben Sekunde steht er wieder!"
   ]
  ],
  "katapult": [
   [
    "B",
    "Aufricht-Katapult! Steht auf und haut dabei noch einen weg!"
   ],
   [
    "A",
    "Katapult-Aufrichter! Steht sofort wieder und schleudert dabei!"
   ]
  ]
 },
 "fakt_magnet": {
  "magnet1": [
   [
    "B",
    "Magnete drunter! Der klebt am Boden!"
   ],
   [
    "A",
    "Haftmagnete! Mehr Schub, fliegt weniger weit!"
   ]
  ],
  "magnet2": [
   [
    "B",
    "Supermagnete! Den kriegt kein Flipper hoch!"
   ],
   [
    "A",
    "Starke Haftmagnete! Treffer schleudern ihn kaum noch weg!"
   ]
  ]
 },
 "fakt_assistent": {
  "as1": [
   [
    "B",
    "Zielhilfe an Bord! Der trifft öfter, als er sollte!"
   ],
   [
    "A",
    "Zielhilfe! Dreht die Waffe von selbst auf den Gegner!"
   ]
  ],
  "as2": [
   [
    "B",
    "Stabilisator drin! Der lässt sich nicht aus der Bahn werfen!"
   ],
   [
    "A",
    "Stabilisator! Fängt Schleudern ab und hilft an Grube und Säge vorbei!"
   ]
  ],
  "as3": [
   [
    "B",
    "Kopilot an Bord! Zwei Gehirne, eine Waffe!"
   ],
   [
    "A",
    "Kopilot! Meidet Grube und Bodensägen ganz!"
   ]
  ]
 },
 "fakt_pilot": {
  "1": [
   [
    "B",
    "Fahrschüler-KI! Die fährt manchmal einfach gegen die Wand!"
   ],
   [
    "A",
    "Eine Anfänger-KI fährt!"
   ]
  ],
  "2": [
   [
    "B",
    "Hobby-KI! Weiß, was sie will, kann es nur noch nicht!"
   ],
   [
    "A",
    "Eine Hobby-KI fährt!"
   ]
  ],
  "3": [
   [
    "B",
    "Vereinsfahrer am Steuer! Solide, aber schlagbar!"
   ],
   [
    "A",
    "Eine Vereins-KI fährt!"
   ]
  ],
  "4": [
   [
    "B",
    "Profi-KI! Die macht keine Geschenke!"
   ],
   [
    "A",
    "Eine Profi-KI fährt!"
   ]
  ],
  "5": [
   [
    "B",
    "Meister-KI am Steuer! Da hilft nur noch Mut und Wahnsinn!"
   ],
   [
    "A",
    "Eine Meister-KI fährt!"
   ]
  ],
  "mensch": [
   [
    "B",
    "Ein Mensch fährt! Mit Herz, mit Schweiß, mit Fehlern!"
   ],
   [
    "A",
    "Hier fährt ein Mensch!"
   ]
  ]
 },
 "duell": {
  "uhmw_wucht": [
   [
    "B",
    "Kunststoff gegen Rotor! Das federt! Vorteil Panzer!"
   ],
   [
    "A",
    "Kunststoff gegen Rotor! Der Kunststoff federt ab!"
   ]
  ],
  "uhmw_wurf": [
   [
    "B",
    "Der Kunststoff federt Würfe ab!"
   ],
   [
    "A",
    "Kunststoff gegen Wurfwaffe! Fliegt nur halb so weit!"
   ]
  ],
  "uhmw_schnitt": [
   [
    "B",
    "Kunststoff gegen Säge! Schlechte Nachrichten! Das wird Späne geben!"
   ],
   [
    "A",
    "Kunststoff gegen Säge! Schwach gegen Schnitt!"
   ]
  ],
  "uhmw_druck": [
   [
    "B",
    "Kunststoff gegen Crusher! Das wird weich!"
   ],
   [
    "A",
    "Kunststoff gegen Crusher! Das gibt nach!"
   ]
  ],
  "stahl_schnitt": [
   [
    "B",
    "Stahl gegen Säge! Die Säge hat es schwer!"
   ],
   [
    "A",
    "Stahl gegen Säge! Schwache Schnitte prallen ab!"
   ]
  ],
  "stahl_schlag": [
   [
    "B",
    "Stahl gegen Axt! Da prallt die Axt ab!"
   ],
   [
    "A",
    "Stahl gegen Axt! Hartes Material!"
   ]
  ],
  "stahl_druck": [
   [
    "B",
    "Stahl gegen Crusher! Das hält gut!"
   ],
   [
    "A",
    "Stahl gegen Crusher! Der muss sich anstrengen!"
   ]
  ],
  "titan_wucht": [
   [
    "B",
    "Titan gegen Rotor! Vorteil Titan!"
   ],
   [
    "A",
    "Titan gegen Rotor! Schwache Treffer prallen ab!"
   ]
  ],
  "titan_schnitt": [
   [
    "B",
    "Titan gegen Säge! Viele Funken, wenig Schnitt!"
   ],
   [
    "A",
    "Titan gegen Säge! Die Säge hat es schwer!"
   ]
  ],
  "titan_schlag": [
   [
    "B",
    "Titan gegen Axt! Das hält!"
   ],
   [
    "A",
    "Titan gegen Axt! Hart und trotzdem schnell!"
   ]
  ],
  "titan_druck": [
   [
    "B",
    "Titan gegen Crusher! Der beste Schutz, den es gibt!"
   ],
   [
    "A",
    "Titan gegen Crusher! Schwer zu knacken!"
   ]
  ]
 },
 "vorteil": {
  "tempo": [
   [
    "B",
    "Ist klar schneller! Das muss er ausnutzen!"
   ],
   [
    "A",
    "Hat das höhere Tempo!"
   ]
  ],
  "panzerung": [
   [
    "B",
    "Ist viel dicker gepanzert! Da muss man die offenen Stellen suchen!"
   ],
   [
    "A",
    "Hat die dickere Panzerung!"
   ]
  ],
  "angriff": [
   [
    "B",
    "Hat die stärkere Waffe! Jeder Treffer zählt richtig!"
   ],
   [
    "A",
    "Hat den stärkeren Angriff!"
   ]
  ],
  "wendigkeit": [
   [
    "B",
    "Ist der Wendigere! Ab hinter den Gegner!"
   ],
   [
    "A",
    "Dreht schneller als der Gegner!"
   ]
  ],
  "stabilitaet": [
   [
    "B",
    "Steht viel stabiler! Den kippt so schnell keiner um!"
   ],
   [
    "A",
    "Steht stabiler auf den Rädern!"
   ]
  ]
 },
 "stat": {
  "schaden": [
   [
    "B",
    "Klar vorne beim Schaden! Der Andere braucht eine Antwort!"
   ],
   [
    "A",
    "Hat mehr Schaden angerichtet!"
   ]
  ],
  "aggression": [
   [
    "B",
    "Der Aktivere! Die Jury zählt auch Aggression!"
   ],
   [
    "A",
    "Greift öfter an! Das sieht die Jury!"
   ]
  ],
  "treffer": [
   [
    "B",
    "So viele Treffer! Das Zählwerk raucht!"
   ],
   [
    "A",
    "Liegt bei den Treffern vorn!"
   ]
  ]
 },
 "fakt_fahrwerk": {
  "fw1": [
   [
    "B",
    "Sport-Fahrwerk! Mehr Antriebsmoment, mehr Lenkkraft!"
   ],
   [
    "A",
    "Sport-Fahrwerk drin!"
   ]
  ],
  "fw2": [
   [
    "B",
    "Renn-Fahrwerk! Deutlich mehr Grip und Lenkkraft!"
   ],
   [
    "A",
    "Renn-Fahrwerk drin!"
   ]
  ],
  "fw3": [
   [
    "B",
    "Profi-Fahrwerk! Doppelte Lenkkraft!"
   ],
   [
    "A",
    "Profi-Fahrwerk! Der dreht schnell!"
   ]
  ],
  "fw4": [
   [
    "B",
    "Werks-Fahrwerk! Auch ein schwerer Bot dreht wie ein leichter!"
   ],
   [
    "A",
    "Das beste Fahrwerk, das es gibt!"
   ]
  ]
 },
 "fakt_heckwaffe": {
  "vspinner": [
   [
    "B",
    "Hinten sitzt noch ein Vertikalspinner!"
   ]
  ],
  "hspinner": [
   [
    "B",
    "Hinten sitzt noch ein Horizontalspinner!"
   ]
  ],
  "trommel": [
   [
    "B",
    "Hinten sitzt noch eine Trommel!"
   ]
  ],
  "saege": [
   [
    "B",
    "Hinten sitzt noch eine Säge!"
   ]
  ],
  "flipper": [
   [
    "B",
    "Hinten sitzt noch ein Flipper!"
   ]
  ],
  "crusher": [
   [
    "B",
    "Hinten sitzt noch ein Crusher!"
   ]
  ],
  "hammer": [
   [
    "B",
    "Hinten sitzt noch eine Axt!"
   ]
  ]
 },
 "fakt_extras": {
  "buegel": [
   [
    "B",
    "Rammbügel hinten! Am Heck gibt es keine kritischen Treffer!"
   ],
   [
    "A",
    "Rammbügel dran! Rückwärts rammen macht Schaden!"
   ]
  ]
 },
 "allgemein": {
  "03 – Wetten": [
   [
    "A",
    "Wetten wir? Ich sag, in den nächsten zehn Sekunden fliegt ein Teil!"
   ],
   [
    "B",
    "Zehn Sekunden? Du bist ein Träumer! Fünf!"
   ],
   [
    "A",
    "Fünf?! Du bist ja noch schlimmer als ich!"
   ],
   [
    "B",
    "Ich bin Optimist! Ein Optimist der Zerstörung!"
   ],
   [
    "A",
    "Gut, und wer verliert, muss den Boden fegen!"
   ],
   [
    "B",
    "Abgemacht, Knolle! … Und jetzt macht endlich was kaputt, ich will nicht fegen!"
   ]
  ],
  "11 – Mitleid?": [
   [
    "A",
    "Staubi, hast du eigentlich manchmal Mitleid mit den Bots?"
   ],
   [
    "B",
    "Mitleid? Mit Blech?"
   ],
   [
    "A",
    "Ja, wenn die so daliegen und qualmen…"
   ],
   [
    "B",
    "Kurz. Eine Sekunde. Dann fliegt der nächste Deckel, und das Mitleid ist weg!"
   ],
   [
    "A",
    "Ehrlich gesagt, Staubi: bei mir auch!"
   ]
  ]
 }
};
