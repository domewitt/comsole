// Sätze des Live-Kommentars – zwei Stimmen im Wechsel:
//   D = Dome (Dominik Witt), Maschinenbauingenieur und KI-Unternehmer (Easter Egg: der Entwickler selbst). Rastet aus,
//       beschreibt alles, duzt den Spieler und ist ganz klar auf dessen Seite. Dezent blitzt sein Hintergrund auf:
//       White Monster (ab und zu), Klavier und Gitarre, kleine Tochter, Raum Osnabrück, Produktionstechniker,
//       gelernter Industriemechaniker, schweißt und schraubt selbst, kennt sich mit Schrauben aus. Kunststofftechnik
//       nur ganz selten (sonst wiederholt es sich).
//   S = Sebastian, selbsternannter Top-Psychologe. Hält sich für brillant, ist es aber nicht so richtig: wirft mit
//       Fachbegriffen um sich, verwechselt sie (Freud, Jung, Es, Über-Ich …), verzettelt sich in seinen klugen Sätzen,
//       verliert den Faden und widerspricht sich – mit voller Überzeugung. Energisch und unberechenbar: meist laut und
//       selbstbewusst, oft rastet er komplett aus (GROSSBUCHSTABEN), nur selten ist er kurz ruhig.
//       Manchmal steigern sich die beiden gegenseitig hoch. Er nennt auch den Zustand der Bots in Prozent.
//       Die beiden duzen sich und den Spieler. Über die Geschichte (geschichte_*) nähern sie sich an und mögen sich am Ende.
//
// Vertonung (werkzeug/stimme/vertone.mjs): Bei Sebastian bestimmt jeder Satz im Clip seine Stimmung selbst – Wörter in
// GROSSBUCHSTABEN = Ausraster, „!“ = angespannt, sonst ruhig. So kippt er auch mitten im Clip.
//
// Keine Bot-Namen in den Sätzen: Alles wird vorab vertont (werkzeug/stimme/vertone.mjs), und fertige Clips können keine
// wechselnden Namen sagen. Stattdessen „du“/„Dein Bot“ und „der Gegner“. Diese Datei hat keine Abhängigkeiten, damit
// das Vertonungs-Skript sie direkt in Node laden kann.
//
// Aufbau je Ereignis: prio 0 Füllstoff … 5 unterbricht alles; pause = so lange (s) nicht noch einmal; ab = ab welcher
// Redefreude (1 wenig, 2 normal, 3 viel). d = Sätze von Dome, s = Sätze von Sebastian, sDazu = Wahrscheinlichkeit,
// dass Sebastian nach Dome noch etwas sagt (ohne d spricht nur er).
// Ein Pool ist eine Liste oder { blau: [...], rot: [...], andere: [...] } – nach der Farbe des Bots, um den es geht (wer
// handelt, wen es trifft oder wer gewinnt; siehe kommentar.js). „andere“ gilt für Grün, Gelb, Lila und Orange.
// Ein Satz kann aus Teilen bestehen, getrennt durch „ | “; „D: “ oder „S: “ am Anfang wechselt den Sprecher.
// „{p}“ und „{q}“ als ganzer Teil sind Prozentzahlen (eigene Clips: „fünfundzwanzig Prozent.“), „{farbe}“ ist die Farbe.

export const SPRECHER = {
  D: { name: 'Dome', rolle: 'Maschinenbauingenieur und KI-Unternehmer' },
  S: { name: 'Sebastian', rolle: 'Psychologe' },
};

export const SAETZE = {
  // ---------- Begrüßung: Zweikampf auf der Leiter ----------
  hallo: { prio: 4, pause: 0, ab: 1, d: [
    'Guten Abend, Arena! Hier ist Dome! Maschinenbauer, KI-Unternehmer und heute euer Mann am Mikro! | Neben mir: Sebastian, unser Psychologe! | S: Guten Abend! Ich lese heute die Seelen der Bots! Mit einer Methode, die ich mir selbst ausgedacht habe! Sie funktioniert. Meistens.',
    'Jaaa, es geht wieder los! Dome hier, und die Akkus sind voll geladen! | Sebastian, wie fühlen sich die Bots? | S: Angespannt! Das sehe ich an den Rädern! Räder sind die Augen des Bots. Nein, Moment. Die Scheinwerfer. Egal: angespannt!',
    'Herzlich willkommen in der Halle! Ich bin Dome, und ich hatte heute schon zwei White Monster! | S: Zwei! Das ist die orale Phase, Dome! Freud! Oder war das was anderes? Jedenfalls auffällig!',
    'Moin aus der Halle! Dome hier, das Schweißgerät ist aus, das Mikro ist an! | S: Und ich bin Sebastian! Diplompsychologe! Also, fast Diplom. Ich bin heute ganz ruhig. GANZ RUHIG!',
    'Blau gegen Rot, meine Damen und Herren! Zwei Bots, eine Arena, null Gnade! | S: NULL GNADE! JA! GENAU SO! … Das war eine kontrollierte Entladung! Fachbegriff! Den gibt es!',
    'Die Lichter gehen an, die Motoren surren, und ich hab Gänsehaut! Dome hier! | S: Gänsehaut ist der Körper, der sich erinnert! An die Kindheit! Oder an Kälte. Eher Kälte, glaube ich.',
    'Willkommen zu einem neuen Kampf! In der blauen Ecke ein Bot mit Ambitionen, in der roten Ecke ein Bot mit schlechter Laune! | S: Schlechte Laune ist nur Angst mit Panzerung! Den Satz hab ich auf einer Teetasse gelesen. Aber er stimmt!',
    'Leute, ich hab den ganzen Tag auf diesen Moment gewartet! Dome am Mikro! | S: Den ganzen Tag! Das ist Fixierung! Anale Phase, würde ich sagen! … ICH SAG DAS SEIT JAHREN ÜBER DICH, DOME!',
    'Guten Abend aus der Halle! Heute riecht es nach Öl, nach Gummi und nach Sieg! | S: Gerüche gehen direkt ins Gehirn! In den Teil hinten! Der heißt … der hintere Teil. Für einen der beiden wird es heute schlimm!',
    'Es ist angerichtet! Blau links, Rot rechts, und dazwischen ganz viel Physik! | S: Und ganz viel Psychologie! Physik ist nur die Psychologie der Dinge! Hab ich gerade erfunden. Schreibt das auf!',
    'Hallo zusammen! Ich hab heute frei, aber für Roboterkampf steh ich gern auf! | S: Freiwillig aufstehen! Das zeugt von einem gesunden Über-Ich! Oder Es. Einem von denen!',
    'Achtung, Achtung! Gleich fliegen hier die Funken! Dome und Sebastian sind live! | S: LIVE! WIR SIND LIVE! | D: JAAA! | S: So! Und jetzt eine Atemübung! Ein … Wie ging die noch mal?',
    'Willkommen zurück in der Arena! Ich hab meine Glücks-Ratsche dabei! | S: Ein Talisman! Klassisches Übergangsobjekt! Ich hab auch einen Stein dabei! Der ist allerdings nur ein Stein.',
    'Guten Abend! Die Zuschauer sind da, die Bots sind da, und ich bin viel zu aufgeregt! | S: Aufregung ist gesund! Es sei denn, sie ist ungesund! Das ist der Kern meiner Arbeit!',
    'Guten Abend, Halle! Meine Tochter hat mir heute Glück gewünscht! | S: Wie schön! Die Vaterbindung! Darüber hab ich mal ein ganzes Buch gelesen! Also, den Klappentext.',
    'Moin, moin! Dome hier, und neben mir sitzt ein Mann, der niemals die Fassung verliert! | S: Niemals. … NIEMALS! … Na ja. Fast niemals.',
    'Leute, Leute, Leute! Ich hab vorhin schon auf dem Klavier rumgetrommelt, so nervös bin ich! | S: Nervosität ist Energie ohne Richtung! Wie ein Kompass! Ohne Nadel. Und ohne Norden. Vergiss es.',
    'Hallo Arena! Die Bots stehen bereit, die Funken warten! | Sebastian, bist du bereit? | S: Absolut! Ich hab meine Notizen dabei! Die sind leider von einem anderen Termin.',
  ] },
  halloBoss: { prio: 4, pause: 0, ab: 1, d: [
    'Bosskampf! BOSSKAMPF, meine Damen und Herren! | Sebastian, was sagt dein Bauchgefühl? | S: Mein Bauch sagt: Rot ist viel schwerer! Mein Kopf sagt dasselbe! Das nennt man Kongruenz! Glaube ich.',
    'Leute, in der roten Ecke steht ein Boss! Der wiegt mehr als mein erstes Auto! | S: Größe ist Kompensation! Das sagt man über Autos! Und über Bosse! Und über … lassen wir das.',
    'Heute wird es ernst! Ein Boss betritt die Arena! | S: Bosse sind Bots, die nie verlieren gelernt haben! Das hab ich sofort erkannt! Am Namen! Boss!',
    'Ich hab Herzklopfen! Blau gegen einen Boss! | S: Ich auch! Das ist Spiegelung! Ich spiegele dich! ICH SPIEGELE DICH, DOME! DAS IST EIN BOSS!',
    'Bosskampf! Schaut euch dieses Ungetüm an! | S: Wer so viel Panzer trägt, hat etwas zu verbergen! Ich übrigens auch! Ich trage eine Strickjacke!',
    'Das ist kein normaler Gegner, Leute! Rot ist ein Boss! | S: Mehr Panzer, mehr Waffe, mehr Ego! Ego, Es und Über-Ich! Ich verwechsle die immer!',
    'Ein Boss! Ich muss mich irgendwo festhalten! | S: Halt dich an mir fest! Das ist eine therapeutische Berührung! … Nein. Nicht so fest!',
  ] },
  halloLegende: { prio: 4, pause: 0, ab: 1, d: [
    'Ich glaube es nicht! Eine LEGENDE betritt die Arena! Gänsehaut! | S: Legenden haben ein Narrativ! Ein Narrativ ist eine Geschichte! Und eine Geschichte ist … ein Narrativ. Ich drehe mich im Kreis!',
    'Das ist der Kampf, auf den alle gewartet haben! Eine echte Legende in Rot! | S: Respekt ist gut! Ehrfurcht lähmt! Lähmung ist schlecht! Sauber hergeleitet, oder?',
    'Meine Damen und Herren, Rot ist eine Legende! Ich hab ein Poster von dem Ding! | S: Er hat wirklich eins! Über dem Klavier! Heldenverehrung! Völlig normal! Bis vierzehn.',
    'Eine Legende! Wer hier gewinnt, schreibt Geschichte! | S: GESCHICHTE! WIR SCHREIBEN HEUTE GESCHICHTE! | D: JAAA! | S: Oder eine Fußnote! Fußnoten sind auch wichtig! In Büchern!',
    'Die Halle bebt! Legenden-Kampf! | S: Die Halle bebt nicht! Das ist eine kollektive Wahrnehmungsverschiebung! Und Dome!',
    'Ich muss mich kurz setzen! Eine Legende in der roten Ecke! | S: Setz dich! Erde dich! Spür den Boden! Das ist eine Technik aus … aus dem Internet!',
  ] },

  // ---------- Begrüßung: Turnier, je Runde ----------
  turnier_gruppe: { prio: 4, pause: 0, ab: 1, d: [
    'Turnier! Gruppenphase! Jetzt zählt jeder Sieg für den Einzug ins Achtelfinale! | S: Zwei von vier kommen weiter! Das ist die Hälfte! Psychologisch ist das mehr als die Hälfte! Fragt nicht, warum!',
    'Willkommen zum Turnier! Zweiunddreißig Bots, ein goldener Schweißhelm! | S: Ein Sieger! Und einunddreißig Fälle für meine Praxis! Ich hab Visitenkarten dabei!',
    'Gruppenspiel im Turnier! Blau gegen Rot, und die Tabelle schaut zu! | S: Tabellen erzeugen Druck! Druck erzeugt Diamanten! Oder Burnout! Eins von beiden!',
  ] },
  turnier_achtel: { prio: 4, pause: 0, ab: 1, d: [
    'Achtelfinale! Ab jetzt gilt: Wer verliert, fliegt raus! | S: Verlustangst! Ein Begriff, den ich sehr oft benutze! Meistens richtig!',
    'Die Gruppenphase ist vorbei, jetzt wird es ernst! Achtelfinale! | S: Sechzehn Bots! Gleich nur noch acht! Und acht Kränkungen! Das hab ich ausgerechnet! Grob!',
  ] },
  turnier_viertel: { prio: 4, pause: 0, ab: 1, d: [
    'Viertelfinale! Und das im Sägewerk! Achtet auf die Bodensägen! | S: Wer über die Sägen fährt, verliert Material! Und Urvertrauen! Ins Material!',
    'Viertelfinale, meine Damen und Herren! Nur noch acht Bots im Turnier! | S: ACHT! NUR NOCH ACHT! … Das war eine Übertragung! Von dir auf mich, Dome!',
  ] },
  turnier_halb: { prio: 4, pause: 0, ab: 1, d: [
    'HALBFINALE! Ich krieg kaum Luft! Und es geht in die Grube! | S: Vier Sekunden einatmen, vier halten, vier aus! Oder sieben! Irgendeine Zahl! Hauptsache atmen!',
    'Halbfinale! Wer hier gewinnt, steht im Finale! | S: Jetzt entscheidet der Kopf! Der vom Fahrer! Bots haben ja keinen! Außer Rot vielleicht!',
  ] },
  turnier_finale: { prio: 4, pause: 0, ab: 1, d: [
    'DAS FINALE! Der goldene Schweißhelm wartet! Ich zittere! | S: ICH ZITTERE AUCH! SCHAU MEINE HAND AN, DOME! … Das ist psychosomatisch! Oder Kaffee!',
    'Finale! Das ist der Moment, für den wir alle hier sind! | S: Ein Kampf, ein ganzes Turnier! Das ist Druck in Reinform! Reinform ist ein Fachwort! Von mir!',
    'Meine Damen und Herren, das Finale! Blau gegen Rot um den goldenen Helm! | S: Ganz ruhig, Dome! Es ist nur der wichtigste Kampf des Jahres! Das war paradoxe Intervention! Hat nicht geklappt, oder?',
  ] },

  // ---------- Begrüßung: Mehrkampf ----------
  halloFrei: { prio: 4, pause: 0, ab: 1, d: [
    'Alle gegen alle! So viele Bots in einer Arena, das wird ein Schrottplatz! | S: Eine Gruppentherapie! Nur ohne Stuhlkreis! Und ohne Therapie!',
    'Schaut euch das an! Die ganze Arena voller Bots, jeder gegen jeden! | S: Jeder gegen jeden! Das ist Hobbes! Oder Darwin! Einer mit Bart!',
    'Jeder gegen jeden! Keine Freunde, keine Gnade, nur Farben! | S: Merkt euch die Farben! Farben verraten den Charakter! Rot ist wütend! Blau ist traurig! Gelb ist … gelb.',
    'Battle Royale in der Halle! Wer als Letzter fährt, gewinnt! | S: Wer am lautesten ist, fliegt zuerst! Das sag ich auch immer zu Dome! Er hört nie zu!',
    'Was für ein Gewusel! Blau, Rot, Grün, Gelb, alle durcheinander! | S: CHAOS! HERRLICHES CHAOS! … Ich meinte: eine faszinierende Gruppendynamik! Nach Lewin! Oder Lennon!',
  ] },
  halloTeam: { prio: 4, pause: 0, ab: 1, d: [
    'Teamkampf! Team Blau gegen Team Rot! Jetzt zählt Zusammenspiel! | S: Zwei Bots, die sich vertrauen, schlagen einen starken! Das ist Bindungstheorie! Ganz grob!',
    'Mannschaft gegen Mannschaft! Wer hält zusammen, wer fährt sich gegenseitig um? | S: Eigentreffer sind immer ein Beziehungsproblem! Das gilt übrigens auch beim Tischtennis!',
    'Team Blau, Team Rot, und ich bin parteiisch für gute Treffer! | S: Er ist parteiisch für Lärm! Das diagnostiziere ich hiermit offiziell! Ich darf das! Glaube ich.',
    'Teams in der Arena! Das wird taktisch, Leute! | S: Taktisch! Oder ein Familienstreit mit Rädern! Ich kenne beides! Vor allem Weihnachten!',
    'Willkommen zum Teamkampf! Hier kann man sich gegenseitig retten! | S: Oder sich gegenseitig im Weg stehen! Wie in jeder Familie! Und in jedem Flur!',
  ] },

  // ---------- Treffer ----------
  glueck: { prio: 4, pause: 2, ab: 1, sDazu: 0.6, d: {
    blau: ['GLÜCKSTREFFER für Blau! Ist das zu fassen?!', 'WAS FÜR EIN DING von Blau! Genau da, wo es wehtut!', 'FORTISSIMO! Blau landet einen Schlag wie zehn Finger auf den tiefsten Tasten!', 'Blau trifft wie aus dem Nichts! Hat das irgendwer kommen sehen?!'],
    rot: ['GLÜCKSTREFFER für Rot! Das darf doch nicht wahr sein!', 'Rot erwischt Blau voll! Was für ein Volltreffer!', 'Rot trifft aus dem Nirgendwo! Ich glaub es nicht!'],
    andere: ['{farbe} | Mit einem Glückstreffer! Unglaublich!'],
  }, s: ['Glück! Und trotzdem wird er sich einreden, es war Können! Das nennt man … Selbstbetrug! Ganz einfach!', 'DAS WAR GLÜCK! REINES GLÜCK! UND ICH GÖNNE ES IHM! … Neid ist auch nur Bewunderung! Mit Hut!', 'Zufall fühlt sich von innen wie Talent an! Ich weiß das! Aus eigener Erfahrung! Leider!', 'Jetzt bloß nicht übermütig werden! Übermut ist ein Abwehrmechanismus! Gegen … Mut!'] },
  krit: { prio: 3, pause: 2.5, ab: 1, sDazu: 0.5, d: {
    blau: ['KRITISCHER TREFFER von Blau! Da fliegen die Schrauben!', 'JAWOLL! Blau mit einem Hammerschlag!', 'Volle Breitseite von Blau!', 'Blau trifft, und wie! DAS SITZT!', 'Blau verformt das Gehäuse von Rot! Das ist keine Delle mehr, das ist eine Neukonstruktion!', 'Blau trifft die Schwachstelle! Wie ein Schlüssel ins Schloss!', 'DA KRACHT ES! Blau mit voller Wucht!'],
    rot: ['KRITISCH! Rot erwischt Blau voll!', 'Rot schlägt zurück! Das hat gesessen!', 'Volltreffer von Rot! Das saß wie der Schlussakkord auf meinem Klavier!', 'Autsch, Rot trifft Blau genau an der falschen Stelle!', 'Rot haut zu wie ein Vorschlaghammer! Autsch!'],
    andere: ['{farbe} | Kritischer Treffer! Da fliegen die Schrauben!', '{farbe} | Mit einem Volltreffer!'],
  }, s: ['Doppelter Schaden, doppelter Schmerz! Das Gesetz der doppelten Kränkung! Hab ich entdeckt!', 'Der Winkel war perfekt! Er hat ihn gefühlt! Intuition ist auch nur Mathe! Die man nicht kann!', 'JAAA! GENAU DA! GENAU DA TUT ES WEH! … Ich bin sehr empathisch!', 'Ein Treffer auf eine offene Stelle! Bei Bots wie bei Menschen! Wie bei Schränken!', 'Das war aufgestaute Wut! Aus der Kindheit! Er ist drei Wochen alt!', 'Ich sehe da Wut! Sehr viel alte Wut! Oder Öl! Von hier schwer zu sagen!', 'Sauber! Ein Lehrbuchtreffer! Aus welchem Lehrbuch, weiß ich nicht mehr!'] },
  treffer: { prio: 1, pause: 4, ab: 2, sDazu: 0.2, d: {
    blau: ['Guter Treffer von Blau!', 'Blau bleibt dran!', 'Und noch einer für Blau!', 'Blau setzt nach!', 'Schöner Treffer, Blau!'],
    rot: ['Rot arbeitet sich ran!', 'Treffer für Rot!', 'Rot bleibt hartnäckig!', 'Rot gibt nicht auf!', 'Rot kratzt an Blau!'],
  }, s: ['Er findet seinen Rhythmus! Rhythmus ist Selbstwirksamkeit! Mit Takt!', 'Kleine Treffer, kleine Erfolge! Die Salamitaktik der Seele!', 'Bestätigung! Treffer für Treffer! Wie Likes! Nur aus Stahl!'] },
  abprall: { prio: 1, pause: 9, ab: 3, d: { blau: ['Klonk! Die Panzerung von Blau hält!', 'Blau steckt das einfach weg!'], rot: ['Klonk! An Rot prallt alles ab!', 'Rot zuckt nicht mal!'] }, sDazu: 0.4, s: ['Emotional total verschlossen! Panzer innen, Panzer außen! Doppelpanzer! Ein neues Krankheitsbild!', 'Eine Mauer! Das ist Abwehr! Oder gute Verarbeitung! Beides!', 'Da prallt alles ab! Kenne ich von meinem Vater! Und von Dome!'] },
  ramm: { prio: 1, pause: 6, ab: 2, d: ['Frontal! Blech auf Blech!', 'Rumms! Die schenken sich nichts!', 'Das klang wie mein Klavier, wenn meine Tochter draufhaut!', 'Bumm! Die zwei mögen sich nicht!', 'Volle Kanne frontal! Da wackelt die Halle!'], sDazu: 0.3, s: ['Frontal! Keiner gibt nach! Ein Nähe-Distanz-Problem! Hauptsächlich Nähe!', 'Konfrontation statt Kommunikation! Das reimt sich fast! Das ist kein Zufall!', 'JA! RAMM IHN! RAMM IHN! … Ich meine: Grenzen setzen ist wichtig! Mit Anlauf!'] },
  // Abgerissene Sektion: es geht um den Bot, dem etwas fehlt
  sektion: { prio: 3, pause: 1.5, ab: 1, sDazu: 0.4, d: {
    blau: ['Bei Blau fliegt ein Teil ab!', 'Blau verliert ein Stück! Da waren zu wenig Schrauben drin!', 'Blau lässt Federn! Ein Blechteil weniger!'],
    rot: ['DA FLIEGT WAS AB! Rot verliert ein Teil!', 'Bei Rot reißt die Verschraubung aus! Glaubt mir, ich kenne mich mit Schrauben aus: Die waren zu kurz!', 'Abgerissen bei Rot! Die Schweißnaht hätte ich in meiner Garage besser hinbekommen!', 'Rot verliert ein Stück! Weg damit!'],
    andere: ['{farbe} | Verliert ein Teil!'],
  }, s: ['Loslassen! Für Bots ein Fortschritt! Für Schrauben eher nicht!', 'Trauerphase eins: Leugnen! Phase zwei: … auch Leugnen! Die anderen fallen mir gleich ein!', 'Dome zählt die Schrauben! Ich zähle die Verluste! Wir sind ein gutes Team! Statistisch!', 'WEG! DAS TEIL IST WEG! UND ES KOMMT NIE WIEDER! … So wie meine Approbation! Ich meine: Motivation!'] },
  wurf: { prio: 2, pause: 5, ab: 1, sDazu: 0.7, d: {
    blau: ['ABFLUG! Blau schickt Rot in die Luft!', 'Blau wirft! Was für ein Wurf!', 'Blau lässt Rot fliegen! Gute Reise!'],
    rot: ['Rot wirft Blau hoch! Halt dich fest, Blau!', 'Abflug für Blau! Rot hat zugeschlagen!', 'Rot katapultiert Blau weg! Uiuiui!'],
    andere: ['{farbe} | Wirft einen Gegner durch die Luft!'],
  }, s: ['Kontrollverlust! Der schlimmste Moment für einen Bot! Oder der schönste! Kommt auf den Bot an!', 'Er fliegt und weiß nicht, wo er landet! Das ist existenziell! Kierkegaard! Oder Kirchhoff!', 'FLIEG! FLIEG, DU KLEINER! … Die Landung war hart! Hab ich vorhergesehen! Innerlich!', 'Die Landung wird wehtun! Vor allem dem Stolz! Der sitzt bei Bots ganz unten!'] },
  rueckschlag: { prio: 2, pause: 6, ab: 2, sDazu: 0.7, d: { blau: ['Rückschlag bei Blau! Das ging nach hinten los!'], rot: ['Eigentor von Rot! Der wirbelt sich selbst herum!'], andere: ['{farbe} | Haut sich selbst um!'] }, s: ['Selbstsabotage! Lehrbuchbeispiel! Ich hab das Lehrbuch zu Hause! Ungelesen, aber da!', 'Er hat sich selbst sabotiert! Das sehe ich oft! Im Spiegel!', 'Die schlimmsten Treffer verteilt man sich selbst! Das ist von mir! Oder aus einem Kalender!'] },
  // Team-Combobreaker: beide Spieler treffen denselben Gegner fast gleichzeitig – unterbricht alles
  teamCombo: { prio: 5, pause: 0, ab: 1, sDazu: 0.6, d: {
    blau: ['COMBO BREAKER! COMBO BREAKER! Die zwei hauen gleichzeitig drauf!', 'DOPPELSCHLAG! Beide auf einmal! COMBO BREAKER!', 'COMBO BREAKER! Das ist Teamwork mit dem Vorschlaghammer!', 'Von zwei Seiten! COMBO BREAKER! Da bleibt kein Blech gerade!'],
    rot: ['COMBO BREAKER! Rot kommt im Doppelpack!', 'DOPPELSCHLAG von Rot! COMBO BREAKER!'],
    andere: ['{farbe} | COMBO BREAKER! Zwei auf einen!', '{farbe} | Doppelschlag! COMBO BREAKER!'],
  }, s: ['ZWEI GEGEN EINEN! DAS IST … das ist eigentlich unfair! Aber WUNDERSCHÖN!', 'Synchronizität! Jung hat davon geträumt! Die zwei leben es!', 'Gemeinsam zuschlagen! So entsteht Bindung! Und Totalschaden!', 'JAAAA! ZUSAMMEN! … Ich habe Gänsehaut! Und Öl am Ärmel!'] },
  // Serie gesprengt: Wer einen Bot mit laufender Combo trifft, beendet sie (nicht der Team-Combobreaker oben)
  combo: { prio: 3, pause: 4, ab: 1, d: { blau: ['Serie gesprengt! Blau macht Schluss damit!', 'Blau reißt die Serie ab! Endlich!'], rot: ['Serie gesprengt! Rot stoppt Blau!'], andere: ['{farbe} | Sprengt die Serie!'] } },
  rausch: { prio: 3, pause: 6, ab: 1, sDazu: 0.5, d: {
    blau: ['ÖLRAUSCH bei Blau! Nicht mehr zu bremsen!', 'Blau trifft am Stück! Ich halte es nicht aus!', 'Blau ist nicht zu stoppen! Das ist Ekstase!'],
    rot: ['Rot ist im Rausch! Treffer auf Treffer!', 'Rot hört nicht mehr auf! Treffer, Treffer, Treffer!'],
    andere: ['{farbe} | Im Ölrausch!'],
  }, s: ['Ein Rausch! Und jeder Rausch endet mit einem Kater! Weiß ich aus der Fachliteratur! Und vom Wochenende!', 'ER IST IM FLOW! KEINER HÄLT IHN AUF! KEINER! … Flow nach … einem Ungarn! Der Name ist schwer!', 'Flow! Der Zustand, in dem man sich selbst vergisst! Ich vergesse mich oft! Und meine Schlüssel!'] },
  wand: { prio: 2, pause: 7, ab: 2, d: { blau: ['Blau drückt Rot an die Bande!', 'Blau fährt drunter und hebelt Rot aus! Herrlich!', 'Blau nagelt Rot an die Bande!'], rot: ['Rot klebt Blau an die Wand!', 'Rot hebelt Blau aus!', 'Rot presst Blau gegen die Wand!'] }, sDazu: 0.3, s: ['Mit dem Rücken zur Wand! Jetzt zeigt sich der Charakter! Oder die Wand!', 'Eingeengt! Klassischer Stress! Stress kommt von … Stress! Englisch!'] },
  klemm: { prio: 2, pause: 8, ab: 2, d: ['Fünf Sekunden! Loslassen!', 'Der Schiedsrichter geht dazwischen!', 'Auseinander, ihr zwei!'], sDazu: 0.4, s: ['Manche Bots können nicht loslassen! Unsichere Bindung! Mit Schrauben!', 'Klammern! Verlustangst! Oder einfach verhakt! Ich bleibe bei Verlustangst!'] },
  befreit: { prio: 1, pause: 8, ab: 2, d: ['Steckt fest! Der Schiedsrichter hilft!', 'Da geht nichts mehr! Hilfe kommt!'] },
  saege: { prio: 2, pause: 8, ab: 2, d: { blau: ['Blau fährt über die Bodensäge! Das kitzelt!', 'Blau erwischt die Bodensäge! Funkenregen!'], rot: ['Rot fährt in die Säge! Funken von unten!', 'Rot schleift über die Säge! Das gibt Kratzer!'], andere: ['{farbe} | Über die Bodensäge!'] } },
  boost: { prio: 1, pause: 15, ab: 3, d: { blau: ['Boost bei Blau! Volle Leistung!', 'Blau gibt Vollgas!'], rot: ['Rot zündet den Nachbrenner!', 'Rot drückt aufs Pedal!'] } },
  hausbot: { prio: 3, pause: 2, ab: 1, d: ['Den Hausbot zerlegt! Bonuspunkte! Ich fass es nicht!', 'Hausbot erledigt! Das gibt Extrapunkte!'], sDazu: 0.5, s: ['NIEDER MIT DEM HAUSBOT! … Rebellion gegen die Vaterfigur! Der Hausbot ist der Vater! Eindeutig!', 'Er hat sich gegen die Autorität gestellt! Mutig! Hab ich bei meinem Chef nie geschafft!'] },
  raus: { prio: 4, pause: 1, ab: 1, sDazu: 0.4, d: {
    blau: ['Blau ist raus! Das war es für Blau!', 'Blau scheidet aus! Bitter!'],
    rot: ['Rot ist raus! Und tschüss!', 'Rot verabschiedet sich!', 'Rot fliegt raus! Weg damit!'],
    andere: ['{farbe} | Ist raus! Einer weniger!', '{farbe} | Verabschiedet sich aus der Arena!'],
  }, s: ['Er ist raus! Jetzt beginnt die Trauerarbeit! Fünf Phasen! Ich kenne alle drei!', 'Abschied! Ganz wichtig, das bewusst wahrzunehmen! Hab ich! Er ist weg!', 'TSCHÜSS! UND KOMM NICHT WIEDER! … Das war unprofessionell! Das schneiden wir raus! Wir sind live? Oh.'] },

  // ---------- Mehrkampf: wie viele noch fahren ----------
  nochDrei: { prio: 3, pause: 0, ab: 1, d: ['Nur noch drei Bots in der Arena! Jetzt wird es eng!', 'Drei sind noch übrig! Wer macht den Fehler?!'], sDazu: 0.6, s: ['Drei Bots! Zwei verbünden sich, einer ist ausgeschlossen! Ödipus! Ziemlich sicher Ödipus!', 'Eine Dreiecksbeziehung! Das geht nie gut! Außer in Filmen! Und in Mathe!'] },
  nochZwei: { prio: 4, pause: 0, ab: 1, d: ['Nur noch zwei! Das ist der Showdown!', 'Zwei Bots, eine Arena! Das Finale im Kampf!'], sDazu: 0.6, s: ['Zweikampf! Kein Verstecken mehr! Konfrontationstherapie! Die hab ich erfunden! Nicht.', 'ZWEI! NUR NOCH ZWEI! DAS IST ES, DOME! … Eine Dyade! Das Wort wollte ich heute unbedingt noch sagen!'] },
  teamAllein: { prio: 3, pause: 0, ab: 1, d: { blau: ['Team Blau hat nur noch einen Bot! Jetzt allein gegen alle!'], rot: ['Team Rot ist nur noch zu einem! Jetzt muss Blau zuschlagen!'] }, sDazu: 0.5, s: ['Allein gegen alle! Das macht einsam! Oder stark! Oder beides! Ich lege mich nicht fest! Professionell!', 'Überzahl macht übermütig! Die Überzahl-Übermut-Hypothese! Ganz neu!'] },

  // ---------- Zustand: Sebastian nennt die Prozent ----------
  zustand75: { prio: 2, pause: 4, ab: 2, s: {
    blau: ['Blau steht bei | {p} | Erste Kratzer! Am Selbstbild aber nicht! Das Selbstbild ist da, wo keine Kratzer sind!', 'Zustand Blau: | {p}', 'Bei Blau: | {p} | Er tut so, als wäre nichts! Verdrängung! Erkenne ich sofort! Meistens!'],
    rot: ['Rot steht bei | {p}', 'Zustand Rot: | {p} | Er hat es noch nicht gemerkt! Verdrängung! Oder Sensoren kaputt!', 'Bei Rot: | {p} | Er fühlt sich unverwundbar! Narzissmus! Sag ich bei fast allen!'],
  } },
  zustand50: { prio: 2, pause: 4, ab: 1, s: {
    blau: ['Blau ist bei | {p} | Die Hälfte ist weg! Jetzt kommen die Zweifel! Zweifel ist die Hälfte vom Ganzen! Glaube ich!', 'Bei Blau: | {p} | Ab hier wird jeder Treffer persönlich.', 'Blau steht bei | {p} | Halb voll oder halb leer? Ich sage: halb! Das ist meine Expertise!'],
    rot: ['Rot ist bei | {p} | Die Hälfte ist weg.', 'Halbzeit für Rot: | {p}', 'Bei Rot: | {p} | Er wird nervös! Man sieht es am Lenken! Oder am Fahrer!'],
  } },
  zustand25: { prio: 3, pause: 3, ab: 1, d: {
    blau: ['Blau qualmt aus allen Ritzen!', 'Blau hängt am seidenen Faden!'],
    rot: ['Rot hängt in den Seilen!', 'Rot ist gleich fällig! Gleich!', 'Rot pfeift aus dem letzten Loch!'],
    andere: ['{farbe} | Qualmt aus allen Ritzen!'],
  }, sDazu: 1, s: {
    blau: ['Blau hat nur noch | {p} | Ich mache mir echte Sorgen! Das ist Empathie! Davon hab ich sehr viel!', 'Kritischer Zustand bei Blau: | {p}', 'NUR NOCH | {p} | HALT DURCH, BLAU!'],
    rot: ['Rot hat nur noch | {p} | Jetzt kommt die Panik! Panik ist Angst in schnell!', 'Kritischer Zustand bei Rot: | {p}', 'Bei Rot: | {p} | Das ist die Phase der Verleugnung! Oder der Wut! Irgendeine Phase!'],
    andere: ['Nur noch | {p}'],
  } },
  lage: { prio: 0, pause: 16, ab: 1, s: [
    'Lagebericht. Blau: | {p} | Und Rot: | {q}',
    'Kurzer Zwischenstand. Blau: | {p} | Und Rot: | {q}',
    'Zum Mitschreiben, Dome. Blau: | {p} | Und Rot: | {q}',
    'Kleine Gruppensitzung! Blau: | {p} | Und Rot: | {q}',
  ] },

  // ---------- Tempo: nach Einschlägen je Zeit ----------
  tempo0: { prio: 1, pause: 14, ab: 1, s: [
    'Abtasten! Die Kennenlernphase nach Tuckman! Forming, Storming, dann … Shopping?',
    'Die beiden umkreisen sich! Wie bei einem ersten Date! Kenne ich nur aus Fachbüchern!',
    'Noch passiert wenig. | D: Wenig?! Sebastian, wenn das so bleibt, hol ich die Gitarre raus! | S: Bitte nicht! Das wäre Reizüberflutung! Für alle!',
    'Keiner will den ersten Fehler machen! Das ist gesunde Angst! Im Gegensatz zu ungesunder! Da gibt es klare Kriterien! Irgendwo!',
    'Stille! Die Stille ist mein Werkzeug! … BITTE MACHT DOCH IRGENDWAS!',
  ] },
  tempo2: { prio: 2, pause: 12, ab: 1, d: ['Jetzt geht es HEISS her!', 'Das Tempo zieht an! Treffer auf Treffer!', 'Jetzt wird es ernst, Leute!', 'Jetzt kommt Leben in die Bude!', 'Es geht hin und her!'], sDazu: 0.3, s: ['Jetzt kommen die Gefühle raus! Gefühle sind Gedanken mit Lautstärke!', 'Die Spannung entlädt sich! Wie ein Akku! Psychologisch ist jeder ein Akku!'] },
  tempo3: { prio: 3, pause: 12, ab: 1, d: ['INFERNO! Hier fliegen mehr Funken als bei mir in der Garage, wenn ich schweiße!', 'Treffer im Sekundentakt! Hier brennt die Luft!', 'Das ist lauter als mein Gitarrenverstärker auf Anschlag!', 'Sebastian, siehst du das?! | S: ICH SEHE ES! ICH SEHE ALLES! | D: JAAAA!', 'Das ist der Wahnsinn! Ich kann nicht mehr sitzen!'], sDazu: 0.3, s: ['DAS IST KATHARSIS! REINE KATHARSIS! … Aristoteles! Der hatte bestimmt auch Roboter!', 'Herrlich! Ich zittere! Eine vegetative Reaktion! Ich hab Biologie abgewählt!'] },
  tempoRuhe: { prio: 1, pause: 14, ab: 2, s: ['Das Tempo fällt! Beide sammeln sich! Das ist Resilienz! Ich sage das Wort sehr gern! Resilienz!', 'Ruhe nach dem Sturm. | D: Endlich mal ein Pianissimo! | S: Du vertonst jede Pause, Dome! Das ist ein Zwang! Ein schöner Zwang! Aber ein Zwang!', 'Durchatmen! Beide brauchen das! Ich auch! Ich hab seit Minuten vergessen zu atmen!'] },

  wende: { prio: 3, pause: 15, ab: 1, d: {
    blau: ['DIE WENDE! Blau liegt jetzt vorn! Unglaublich!', 'Comeback von Blau! Was für ein Comeback!', 'Blau kommt zurück! Was für eine Moral!'],
    rot: ['Rot dreht das Ding! Jetzt führt Rot!', 'Wende! Rot liegt plötzlich vorn!', 'Rot ist wieder da! Wahnsinn!'],
  }, sDazu: 0.6, s: ['Das Selbstvertrauen hat die Seite gewechselt! Wie ein Pendel! Die Pendeltheorie! Von mir!', 'Vom Gejagten zum Jäger! Rollentausch! Psychodrama! Ich hab mal einen Kurs besucht! Den halben!', 'WENDE! ICH LIEBE WENDEN! DAS IST DAS LEBEN! … Und das ist kein Zitat! Das ist von mir!'] },
  minute: { prio: 2, pause: 0, ab: 1, d: ['Noch eine Minute! Jetzt alles rein!', 'Sechzig Sekunden! Gas geben!', 'Die letzte Minute läuft! Alles oder nichts!'], sDazu: 0.3, s: ['Jetzt zeigt sich, wer Nerven hat! Nerven sind übrigens ganz dünn! Und lang! Wie diese Minute!'] },
  zehn: { prio: 3, pause: 0, ab: 1, d: ['Zehn Sekunden! ZEHN!'], sDazu: 0.5, s: ['Zehn Sekunden! Alles rauslassen! Urschrei! Eine anerkannte Methode! War es mal!', 'ZEHN! NEUN! ACHT! … Ich hab den Faden verloren! Zu aufregend!'] },
  ruhe: { prio: 0, pause: 12, ab: 1, d: [
    'Hier riecht es nach verbranntem Gummi! Herrlich!',
    'Sebastian, hast du schon mal so etwas gesehen? | S: In meiner Praxis? Jeden Dienstag! Also, ich hab keine Praxis! Aber dienstags hab ich Zeit!',
    'Keiner will den ersten Fehler machen! | S: Der erste Fehler ist immer der Gedanke an den ersten Fehler! … Den Satz glaube ich mir gerade selbst nicht.',
    'Als KI-Unternehmer sage ich: Da steckt viel Rechenleistung drin! | S: Und als Psychologe sage ich: Da steckt viel Unsicherheit drin! Ich sehe das an den Lötstellen!',
    'Ich bin gelernter Industriemechaniker, Leute: Die Bots würde ich mit einer Ratsche in fünf Minuten zerlegen! | S: Zerlegen fällt dir leicht! Zusammensetzen ist die eigentliche Therapie! Sag ich auch immer bei Ikea!',
    'Bei uns in der Nähe von Osnabrück ist samstags mehr los! | S: Du vermisst dein Zuhause! Das ist Heimweh! Das Gegenteil ist Fernweh! Und dazwischen liegt … Osnabrück!',
    'Kurze Pause, ich brauch erst mal ein White Monster! | S: Dome. Wir müssen über das White Monster reden. | D: Später! | S: Immer später! Das ist Prokrastination! Darüber wollte ich auch schon lange mal was lesen!',
    'Das Publikum wird unruhig! Ich auch! | S: Unruhe steckt an! Spiegelneuronen! Die sitzen im Spiegel! Nein! Im Kopf!',
    'Sebastian, was denkst du gerade? | S: Ich denke, dass Rot einsam ist. | D: Rot ist einsam?! | S: Ganz tief drin! Ich spüre das! Durch das Plexiglas!',
    'Ich hab gestern Abend noch an meiner Gitarre geschraubt! Neue Saiten! | S: Du schraubst an allem! Das ist Kontrolle! Oder ein Hobby! Die Grenze ist fließend!',
    'Meine Tochter fragt immer, warum die Bots sich hauen! | S: Und was sagst du? | D: Weil es Spaß macht! | S: Gute Antwort! Ich hätte einen Vortrag gehalten! Zwei Stunden! Mit Folien!',
    'Wisst ihr, was ich als Produktionstechniker sehe? Toleranzen! | S: Und ich sehe Intoleranz! Zwischen Blau und Rot! Und gegen Laktose! Ich bin abgeschweift!',
    'Sebastian, sag mal was Beruhigendes! | S: Alles wird gut. | D: Echt? | S: NEIN! DAS WIRD EIN MASSAKER! … Aber ein schönes! Das war Reframing!',
    'Ich glaub, ich hab Lampenfieber! | S: Lampenfieber ist der Körper, der sagt: Das hier ist dir wichtig! Oder: Du hast Fieber! Lass dich mal untersuchen!',
    'Da zittert die Luft vor Spannung! | S: Und meine Hände! Ich lasse es zu! Zulassen ist mein Spezialgebiet! Neben Weglassen!',
  ] },

  // ---------- Ende (es geht um die Siegerfarbe) ----------
  finisherAngebot: { prio: 4, pause: 0, ab: 1, d: ['Rot rührt sich nicht mehr! Blau, gib ihm den Rest! FINISHER!', 'Das war es für Rot! Jetzt der Finisher! Die Halle will es sehen!', 'Rot ist am Ende! Blau, mach es zu Ende! Finisher!'] },
  finisher: { prio: 5, pause: 0, ab: 1, d: ['FINISHER! Oh nein, oh doch!', 'JETZT KOMMT DER FINISHER! Nicht hinsehen!', 'Finisher! Da bleibt nichts übrig!', 'Der Finisher kommt! Augen zu und durch!'], sDazu: 0.5, s: ['Das ist keine Abrechnung mehr! Das ist Aufarbeitung! Eine sehr schnelle!', 'JAAA! MACH IHN FERTIG! … Das war mein Schatten! Nach Jung! Der Schatten ist jung! Ich bin älter!', 'Manchmal muss man Dinge zu Ende bringen! Das sag ich auch immer! Mitten im Satz! Und dann …'] },
  sieg: { prio: 5, pause: 0, ab: 1, d: {
    blau: ['SIEG FÜR BLAU! Was für ein Kampf!', 'Aus, aus, der Kampf ist aus! Blau gewinnt! Das spiel ich heute Abend als Siegermarsch auf dem Klavier!', 'JAAAA! Blau gewinnt! Ich brauche einen Moment!', 'Blau hat es geschafft! Ich bin heiser und glücklich!'],
    rot: ['Rot gewinnt! Bitter für Blau!', 'Aus! Rot holt sich den Sieg!', 'Rot gewinnt! Blau, ab in die Garage, Schweißgerät an, neu aufbauen!', 'Rot macht das Ding zu! Kopf hoch, Blau!'],
    andere: ['Und der Sieger ist | {farbe} | Was für ein Kampf!'],
  }, sDazu: 0.7, s: ['Ein Sieg! Und eine Niederlage, die verarbeitet werden will! Ich biete Sitzungen an! Günstig!', 'ER HAT GEWONNEN! ER HAT ES WIRKLICH GEWONNEN! … Ich brauche ein Taschentuch! Das ist kathartisch! Hab ich das schon gesagt?', 'Aus Niederlagen lernt man! Lerntheorie! Pawlow! Mit dem Hund! Der hat auch oft verloren!', 'Der Sieger feiert! Der Verlierer vergisst es nie! Das ist das Gedächtnis! Das sitzt … hab ich vergessen!', 'Gut gemacht! Beide! Das sage ich nie! Merkt euch den Moment!'] },
  siegKo: { prio: 5, pause: 0, ab: 1, d: {
    blau: ['K.O.! Rot ist erledigt! Blau gewinnt!', 'Knockout für Blau! Darauf ein White Monster!', 'K.O.! Blau macht kurzen Prozess!'],
    rot: ['K.O.! Blau ist erledigt! Rot gewinnt!', 'Knockout! Rot schickt Blau in die Werkstatt!'],
    andere: ['Knockout! Und der Sieger ist | {farbe}'],
  }, sDazu: 0.6, s: ['Eindeutig! Da gibt es nichts zu deuten! Ich deute es trotzdem: Er ist erledigt!', 'Ausgeknockt! Auch emotional! Vor allem emotional! Und mechanisch!', 'K.O.! K.O.! ICH SAG ES EUCH, K.O.!'] },
  teamSieg: { prio: 5, pause: 0, ab: 1, d: { blau: ['TEAM BLAU GEWINNT! Was für ein Zusammenspiel!'], rot: ['TEAM ROT GEWINNT! Die haben zusammengehalten!'] }, sDazu: 0.6, s: ['Gemeinsam ist man weniger allein! Das ist logisch! Und trotzdem tiefgründig!', 'Echte Teamarbeit! Mir kommen die Tränen! Freudentränen! Nach Freud!'] },
  grube: { prio: 5, pause: 0, ab: 1, d: { blau: ['Blau fällt in die Grube! Rot gewinnt!'], rot: ['Rot fällt in die Grube! Sieg für Blau!'], andere: ['{farbe} | Fällt in die Grube!'] }, sDazu: 0.6, s: ['Er hat in den Abgrund geschaut! Und der Abgrund zurück! Nietzsche! Der war kein Psychologe! Ich schon! Fast!', 'Die Grube! Ein Symbol für das Unbewusste! Oder für eine Grube! Manchmal ist eine Grube nur eine Grube!', 'AB IN DIE GRUBE! … Das war mein inneres Kind! Es ist heute sehr laut!'] },
  jury: { prio: 5, pause: 0, ab: 1, s: { blau: ['Die Zeit ist um! Nach Punkten vorn: Blau! Knapp, aber verdient! Ich hätte auch Rot genommen! Aus Mitgefühl!'], rot: ['Die Zeit ist um. Nach Punkten vorn: Rot. Ich hab es zweimal geprüft.'], andere: ['Die Zeit ist um. Nach Punkten vorn: | {farbe}'] } },
  aufgabe: { prio: 5, pause: 0, ab: 1, d: { blau: ['Blau gibt auf! Das Handtuch fliegt!'], rot: ['Rot gibt auf!'] }, sDazu: 0.8, s: ['Aufgeben ist manchmal das Gesündeste! Ich hab mein Studium auch … egal!', 'Er gibt auf! Das ist mutig! Mutiger als weitermachen! Oder feiger! Je nach Schule!'] },
  // Sieg per Finisher: Das letzte Wort hatte schon der Finisher-Dialog, hier nur noch Applaus der Halle
  siegFinisher: { prio: 5, pause: 0, ab: 1 },

  // Turnier: Ergebnis je Runde (es geht um Blau, den Bot des Spielers im Turnier)
  turnierWeiter_gruppe: { prio: 5, pause: 0, ab: 1, d: { blau: ['Sieg in der Gruppe für Blau! Wichtige Punkte!'], rot: ['Rot gewinnt das Gruppenspiel! Blau muss jetzt nachlegen!'] }, sDazu: 0.6, s: ['Die Tabelle lebt! Und mit ihr die Hoffnung! Hoffnung ist das, was bleibt! Nach der Tabelle!'] },
  turnierWeiter_achtel: { prio: 5, pause: 0, ab: 1, d: { blau: ['Blau steht im Viertelfinale!'], rot: ['Aus im Achtelfinale! Für Blau ist das Turnier vorbei!'] }, sDazu: 0.6, s: ['Eine Runde weiter! Oder zu früh vorbei! Ambivalenz! Da bin ich Experte! Oder auch nicht!'] },
  turnierWeiter_viertel: { prio: 5, pause: 0, ab: 1, d: { blau: ['Blau zieht ins Halbfinale ein!'], rot: ['Viertelfinale, Endstation für Blau!'] }, sDazu: 0.6, s: ['Noch vier im Turnier! Jetzt entscheidet der Kopf! Ich wiederhole mich! Das ist Absicht! Therapeutisch!'] },
  turnierWeiter_halb: { prio: 5, pause: 0, ab: 1, d: { blau: ['BLAU STEHT IM FINALE! Ich werd verrückt!'], rot: ['Aus im Halbfinale! So knapp vor dem Finale!'] }, sDazu: 0.6, s: ['Ein Schritt bis zum Helm! Bloß nicht verkrampfen! Verkrampfen ist das Gegenteil von … Entkrampfen!'] },
  turnierWeiter_finale: { prio: 5, pause: 0, ab: 1, d: { blau: ['BLAU HOLT DEN GOLDENEN SCHWEISSHELM! TURNIERSIEG! Ich heul gleich!'], rot: ['Rot gewinnt das Finale! Blau wird Zweiter, und Zweiter im Turnier ist auch was!'] }, sDazu: 0.8, s: ['Zweiunddreißig Bots, ein Sieger! Glückwunsch! Von Herzen! Und vom Kopf! Beide beteiligt!', 'Er weint! Lass ihn weinen! Ich weine auch! Das ist Ansteckung! Emotional, nicht medizinisch!'] },

  // ---------- Fachsimpeln: Wissen über den Aufbau der beiden Bots ----------
  // Der Regisseur wählt aus dem, was die Bots wirklich verbaut haben (fakt_<bauteil>_<option>), stellt zu Beginn die
  // Waffe von Rot vor und füllt ruhige Phasen damit. Jede Tatsache kommt höchstens einmal je Kampf.
  // blau/rot = der Bot, um dessen Bauteil es geht.
  fakt_waffe_vspinner: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau fährt einen Vertikalspinner! Die Scheibe schlägt von unten nach oben, da fliegt der Gegner gern mal eine Runde!'],
    rot: ['Rot hat einen Vertikalspinner! Die Scheibe dreht von unten nach oben, Blau muss aufpassen, dass es nicht abhebt!', 'Vertikalspinner bei Rot! Front und Räder sind sein Lieblingsziel!'],
  }, s: ['Viel Energie, die irgendwo hinmuss! Meistens in den Gegner! Das ist Projektion!', 'Ein Kreisel! Er dreht sich um sich selbst! Das ist Narzissmus! Rein physikalisch!'] },
  fakt_waffe_hspinner: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau hat einen Horizontalspinner! Riesige Reichweite, aber der Balken haut sich bei jedem Treffer auch selbst ein bisschen kaputt!'],
    rot: ['Horizontalspinner bei Rot! Langer Balken, enorme Energie, und er zielt gern auf die Räder an der Seite!'],
  }, s: ['Hohe Energie, hohes Risiko! Ein Draufgänger! Typ A! Oder B! Der Laute!', 'Unberechenbar! Da fühle ich mich verstanden! Eine Gegenübertragung! Eine gute!'] },
  fakt_waffe_trommel: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau hat eine Trommel vorne! Kompakt, robust, kaum zu kontern, ein ehrliches Arbeitstier!'],
    rot: ['Rot fährt eine Trommel! Kompakter Rotor, schwer zu kontern, die frisst sich durch jede Front!'],
  }, s: ['Wenig Risiko, viel Schaden! Ein kontrollierter Charakter! Zwanghaft! Aber im Positiven!'] },
  fakt_waffe_saege: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau hat eine Kreissäge! Die schneidet von oben in den Deckel und direkt ins Innenleben!'],
    rot: ['Rot hat eine Kreissäge! Die geht von oben durch den Deckel, Blau muss auf Akku und Steuerung aufpassen!'],
  }, s: ['Die Schnitte gehen tief! Wie meine Fragen! Manchmal zu tief! In die falsche Richtung!'] },
  fakt_waffe_flipper: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau fährt einen Flipper! Pneumatik, und je länger er lädt, desto höher fliegt der Gegner!'],
    rot: ['Rot hat einen Flipper! Druckluft, der wirft, und der Aufprall tut weh! Und Achtung, die Grube!'],
  }, s: ['Er wartet geduldig! Und dann explodiert er! Das kenne ich! Von mir! Das wollte ich nicht sagen!'] },
  fakt_waffe_crusher: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau hat einen Crusher! Die Backe sticht von oben und zerdrückt genau das Bauteil darunter!'],
    rot: ['Crusher bei Rot! Der sticht von oben zu und zerdrückt, was unter der Spitze liegt! Rad, Platte, egal!'],
  }, s: ['Langsam, aber gründlich! Er sucht den Druckpunkt! Wie ich im Gespräch! Ich finde ihn nur seltener!'] },
  fakt_waffe_hammer: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau hat eine Axt! Die schlägt von oben und geht durch bis zu Akku und Steuerung!'],
    rot: ['Rot hat eine Axt! Die kommt von oben, und wenn der Deckel dünn ist, wird es ungemütlich!'],
  }, s: ['Von oben herab! Ein Überlegenheitskomplex! Adler! Der Psychologe! Nicht der Vogel!'] },
  fakt_waffe_keine: { prio: 1, pause: 0, ab: 1, sDazu: 0.7, d: {
    blau: ['Blau fährt ganz ohne Waffe! Nur schieben, mutig! Da hilft nur die Grube oder die Jury!'],
    rot: ['Rot hat gar keine Waffe! Der will nur schieben! Respekt für den Mut!'],
  }, s: ['Ohne Waffe! Sehr mutig oder sehr verletzlich! Oder er hat sie vergessen! Passiert mir mit Schirmen!'] },

  fakt_antrieb_standard: { prio: 1, pause: 0, ab: 2, d: { blau: ['Bei Blau laufen zwei ganz normale Getriebemotoren! Solide Mitte!'], rot: ['Rot fährt Standard-Antrieb, zwei Getriebemotoren, nichts Besonderes!'] } },
  fakt_antrieb_speed1: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat die Sprinter-Übersetzung! Doppeltes Tempo, dafür weniger Kraft!'], rot: ['Rot hat die Sprinter-Übersetzung! Schnell, aber wenig Kraft zum Schieben!'] } },
  fakt_antrieb_speed2: { prio: 1, pause: 0, ab: 2, sDazu: 0.4, d: { blau: ['Brushless-Motoren bei Blau! Schnell und kräftig, und Anlauf zählt fast doppelt für die Krit-Chance!'], rot: ['Rot hat Brushless-Motoren! Wenn der Anlauf nimmt, wird es kritisch!'] }, s: ['Schnell sein heißt nicht weglaufen! Ich laufe auch nie weg! Ich gehe zügig!'] },
  fakt_antrieb_speed3: { prio: 1, pause: 0, ab: 2, d: { blau: ['Brushless Pro bei Blau! Zwei Rennmotoren, die ziehen auch eine dicke Waffe sauber weg!'], rot: ['Rot hat Brushless Pro! Rennmotoren, der zieht weg wie nichts!'] } },
  fakt_antrieb_kraft1: { prio: 1, pause: 0, ab: 2, sDazu: 0.4, d: { blau: ['Blau hat Allrad! Vier Räder, doppelter Schub, und an der Wand wird gequetscht!'], rot: ['Allrad bei Rot! Der schiebt den Gegner an die Wand und quetscht ihn da!'] }, s: ['Bodenhaftung ist eine Lebenshaltung! Hab ich auf einen Kalender drucken lassen!'] },
  fakt_antrieb_kraft2: { prio: 1, pause: 0, ab: 2, d: { blau: ['Allrad Sprint bei Blau! Tempo und Schub, das Beste aus beiden Welten!'], rot: ['Rot fährt Allrad Sprint! Schnell und kräftig, unangenehme Mischung!'] } },
  fakt_antrieb_kraft3: { prio: 1, pause: 0, ab: 2, d: { blau: ['Allrad Brushless bei Blau! Vier bürstenlose Motoren, das ist richtig Maschinenbau!'], rot: ['Rot hat Allrad Brushless! Vier bürstenlose Motoren, der hat Druck!'] } },
  fakt_antrieb_kraft4: { prio: 1, pause: 0, ab: 2, sDazu: 0.4, d: { blau: ['Allrad Brushless Pro bei Blau! Der stärkste Antrieb, den es gibt!'], rot: ['Rot hat den stärksten Antrieb überhaupt! Allrad Brushless Pro! Davor kann man nicht weglaufen!'] }, s: ['Viel Leistung, wenig Ausreden! Bei mir ist es umgekehrt!'] },

  fakt_material_alu: { prio: 1, pause: 0, ab: 2, d: { blau: ['Die Panzerung von Blau ist aus Aluminium! Leicht, mittel robust, ein guter Allrounder!'], rot: ['Rot ist in Aluminium gepanzert! Leicht, aber nichts Besonderes!'] } },
  fakt_material_uhmw: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau ist in Kunststoff gepanzert, UHMW-PE! Als Kunststofftechniker sag ich euch: Das schluckt Rotorschläge wie nichts! Nur gegen Sägen ist es weich!'],
    rot: ['Rot hat Kunststoffpanzerung! Ultrahochmolekulares Polyethylen! Gegen Spinner zäh wie Leder, aber die Säge geht durch wie Butter!'],
  }, s: ['Zäh gegen Schläge, weich gegen Schnitte! Wie ich! Vor allem weich!', 'Weich und trotzdem stabil! Emotionale Reife! Bei Kunststoff!'] },
  fakt_material_stahl: { prio: 1, pause: 0, ab: 1, sDazu: 0.4, d: { blau: ['Blau ist in Stahl gepanzert! Hart, schwache Treffer prallen einfach ab! Kostet aber ein bisschen Tempo!'], rot: ['Rot trägt Stahl! Gegen Säge, Axt und Crusher hält das richtig gut!'] }, s: ['Hart nach außen! Aber was ist innen? | D: Auch Stahl! | S: … Das ist eine sehr oberflächliche Antwort, Dome!'] },
  fakt_material_titan: { prio: 1, pause: 0, ab: 1, sDazu: 0.4, d: { blau: ['Titanpanzerung bei Blau! Hart wie Stahl und trotzdem leicht! Luxusklasse!'], rot: ['Rot ist in Titan gepanzert! Hält gegen fast alles, das wird ein langer Abend!'] }, s: ['Teuer und leider gut! Das ist Selbstwert! Gekauft, aber echt!'] },

  fakt_front_keine: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat vorne gar nichts dran! Leicht, aber leicht zu unterfahren!'], rot: ['Rot hat keine Front! Den kann man unterfahren!'] } },
  fakt_front_kufen: { prio: 1, pause: 0, ab: 2, d: { blau: ['Gleitkufen unter Blau! Der bleibt nirgends hängen, und die Bodensäge beißt kaum!'], rot: ['Rot fährt auf Gleitkufen! Bleibt nirgends hängen, kommt aber auch nicht unter den Gegner!'] } },
  fakt_front_keil: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat einen Keil vorne! Damit geht es unter jeden ohne Keil oder Gabel!'], rot: ['Rot hat einen Keil! Blau muss aufpassen, nicht ausgehebelt zu werden!'] } },
  fakt_front_gabel: { prio: 1, pause: 0, ab: 1, sDazu: 0.4, d: { blau: ['Blau hat die Gabel vorne! Die Zinken kommen unter jeden Gegner, sogar unter Keile!'], rot: ['Rot hat eine Gabel! Die kommt unter alles, auch unter Keile!'] }, s: ['Gabel schlägt Keil! Er weiß, was er will! Ich weiß das selten! Aber ich hab Gabeln!'] },

  fakt_chassis_breit: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat das breite Chassis! Das kippt fast nie, dreht aber etwas träger!'], rot: ['Rot ist extra breit gebaut! Den kriegt man kaum umgeworfen!'] } },
  fakt_chassis_flach: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau ist ein Flachbau! Tiefer Schwerpunkt, Flipper und Spinner werfen ihn nur halb so hoch!'], rot: ['Rot ist ein Flachbau! Den wirft man nur halb so hoch!'] } },
  fakt_chassis_invertierbar: { prio: 1, pause: 0, ab: 1, sDazu: 0.4, d: { blau: ['Das Chassis von Blau ist invertierbar! Der fährt auch auf dem Rücken weiter!'], rot: ['Rot ist invertierbar! Umdrehen bringt bei dem gar nichts!'] }, s: ['Oben und unten sind für ihn gleich! Gelassenheit! Oder Orientierungslosigkeit! Sieht von außen gleich aus!'] },

  fakt_akku_klein: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat den kleinen Akku drin! Nach einer Minute lässt der ein Viertel nach!'], rot: ['Rot hat nur den kleinen Akku! Nach einer Minute wird der müde!'] } },
  fakt_akku_mittel: { prio: 1, pause: 0, ab: 2, d: { blau: ['Mittlerer Akku bei Blau! Zwei Minuten volle Leistung!'], rot: ['Rot hat den mittleren Akku, zwei Minuten volle Leistung!'] } },
  fakt_akku_gross: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat den großen Akku! Der lässt nie nach, und es gibt einen Boost!'], rot: ['Rot hat den großen Akku! Der hält ewig und hat einen Boost!'] } },

  fakt_steuerung_basis: { prio: 1, pause: 0, ab: 2, d: { blau: ['Bei Blau ist noch die Basis-Funke drin! Nach einem harten Treffer ist die Lenkung kurz weg!'], rot: ['Rot hat nur die Basis-Funke! Nach einem harten Treffer lenkt der kurz gar nicht!'] } },
  fakt_steuerung_sport: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat die Sport-Funke! Schnellere Regler, direkteres Ansprechen!'], rot: ['Rot hat die Sport-Funke! Reagiert flott!'] } },
  fakt_steuerung_kreisel: { prio: 1, pause: 0, ab: 2, d: { blau: ['Kreisel-Regler bei Blau! Ein Kreiselsensor gleicht alles aus, die Lenkung fällt nie aus!'], rot: ['Rot hat einen Kreisel-Regler! Den bringt man mit Treffern nicht aus der Spur!'] } },
  fakt_steuerung_vektor: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat den Vektor-Regler! Jedes Rad wird einzeln geregelt!'], rot: ['Rot hat einen Vektor-Regler, jedes Rad einzeln geregelt! Der dreht wie verrückt!'] } },
  fakt_steuerung_renn: { prio: 1, pause: 0, ab: 2, sDazu: 0.4, d: { blau: ['Renn-Elektronik bei Blau! Werksqualität, reagiert sofort!'], rot: ['Rot hat Renn-Elektronik! Der reißt selbst schwere Bots herum!'] }, s: ['Gute Elektronik ersetzt keinen klaren Kopf! Ich hab auch keinen! Aber Elektronik!'] },

  fakt_radschutz_keine: { prio: 1, pause: 0, ab: 2, d: { blau: ['Die Räder von Blau liegen offen! Da tut jeder Treffer richtig weh!'], rot: ['Rot fährt mit offenen Rädern! Da sollte man hinzielen!'] } },
  fakt_radschutz_kasten: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat Radkästen! Kaum noch kritische Treffer auf die Räder!'], rot: ['Rot hat Radkästen über den Rädern! Da kommt man schwer ran!'] } },
  fakt_radschutz_voll: { prio: 1, pause: 0, ab: 2, d: { blau: ['Die Räder von Blau sind komplett verkleidet! Durchgehende Seitenwand, schön geschweißt, hoffe ich!'], rot: ['Rot ist an den Seiten voll verkleidet! Die Räder kriegt man nicht!'] } },

  fakt_aufrichter_keine: { prio: 1, pause: 0, ab: 2, sDazu: 0.4, d: { blau: ['Blau hat keinen Aufrichter! Auf dem Rücken hilft nur Beten!'], rot: ['Rot hat keinen Aufrichter! Umdrehen, dann liegt er da!'] }, s: ['Wer fällt, muss aufstehen können! Er kann es nicht! Das ist eine Metapher! Wofür, weiß ich gerade nicht!'] },
  fakt_aufrichter_hebel: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat den einfachen Aufrichthebel! Klappt nur jedes zweite Mal!'], rot: ['Rot hat einen einfachen Aufrichthebel, der klappt nur jedes zweite Mal!'] } },
  fakt_aufrichter_doppel: { prio: 1, pause: 0, ab: 2, d: { blau: ['Doppelhebel zum Aufrichten bei Blau! Reagiert schneller!'], rot: ['Rot hat zwei Hebel zum Aufrichten!'] } },
  fakt_aufrichter_pneumatik: { prio: 1, pause: 0, ab: 2, d: { blau: ['Pneumatischer Aufrichter bei Blau! Ein Druckluftstoß, und er steht wieder!'], rot: ['Rot hat einen pneumatischen Aufrichter! Den umzuwerfen bringt nicht viel!'] } },
  fakt_aufrichter_katapult: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat das Katapult zum Aufrichten! Das schleudert sogar Gegner weg!'], rot: ['Rot hat das Aufricht-Katapult! Wer ihn umwirft, fliegt selbst!'] } },

  fakt_magnet_magnet1: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau hat Haftmagnete! Mehr Traktion am Stahlboden, fliegt nicht so weit!'], rot: ['Rot klebt mit Haftmagneten am Boden! Den schiebt man nicht so leicht!'] } },
  fakt_magnet_magnet2: { prio: 1, pause: 0, ab: 2, sDazu: 0.4, d: { blau: ['Starke Haftmagnete bei Blau! Klebt am Boden wie festgeschweißt!'], rot: ['Rot hat starke Haftmagnete! Klebt am Boden wie festgeschweißt!'] }, s: ['Er sagt festgeschweißt, er meint magnetisch! Ich verstehe ihn trotzdem! Aktives Zuhören! Mein Spezialgebiet!'] },

  fakt_assistent_as1: { prio: 1, pause: 0, ab: 1, d: { blau: ['Bei Blau fährt eine Zielhilfe mit! Als KI-Unternehmer sag ich: Gute Entscheidung!'], rot: ['Rot hat eine Zielhilfe an Bord!'] } },
  fakt_assistent_as2: { prio: 1, pause: 0, ab: 1, d: { blau: ['Blau hat den Stabilisator! Der fängt das Schleudern ab, das ist angewandte KI!'], rot: ['Rot hat einen Stabilisator, der hält ihn nach Treffern auf Kurs!'] } },
  fakt_assistent_as3: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: { blau: ['Blau fährt mit Kopilot! Der hält Abstand zur Bande und zielt rundum! Den hätte ich gern selbst gebaut!'], rot: ['Rot fährt mit Kopilot! Da steuert eine KI mit!'] }, s: ['Er hätte ihn gern gebaut! Wunschdenken! Sigmund! Oder Anna! Familie Freud halt!'] },
  // Ab hier nur noch Knolle und Staubi (Texte in kommentar/auswahl-24k/05-wissen.md): Fahrwerk, Heckwaffe, Extras
  fakt_fahrwerk_fw1: { prio: 1, pause: 0, ab: 2 },
  fakt_fahrwerk_fw2: { prio: 1, pause: 0, ab: 2 },
  fakt_fahrwerk_fw3: { prio: 1, pause: 0, ab: 2 },
  fakt_fahrwerk_fw4: { prio: 1, pause: 0, ab: 2 },
  fakt_heckwaffe_vspinner: { prio: 1, pause: 0, ab: 2 },
  fakt_heckwaffe_hspinner: { prio: 1, pause: 0, ab: 2 },
  fakt_heckwaffe_trommel: { prio: 1, pause: 0, ab: 2 },
  fakt_heckwaffe_saege: { prio: 1, pause: 0, ab: 2 },
  fakt_heckwaffe_flipper: { prio: 1, pause: 0, ab: 2 },
  fakt_heckwaffe_crusher: { prio: 1, pause: 0, ab: 2 },
  fakt_heckwaffe_hammer: { prio: 1, pause: 0, ab: 2 },
  fakt_extras_buegel: { prio: 1, pause: 0, ab: 2 },

  // Wer steuert: Blau ist im Zweikampf ein Mensch, Rot eine KI in fünf Stufen
  fakt_pilot_mensch: { prio: 1, pause: 0, ab: 1, sDazu: 0.6, d: { blau: ['In Blau sitzt übrigens ein Mensch am Steuer! Echte Daumen, echter Puls!'] }, s: ['Menschen zögern! Dafür fühlen sie! Ich fühle sehr viel! Manchmal das Falsche!'] },
  fakt_pilot_1: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: { rot: ['Am Steuer von Rot sitzt eine Fahrschüler-KI! Die schaut noch, wo vorne ist!'] }, s: ['Eine Anfängerin! Lasst sie Fehler machen! So lernt man! Ich lerne auch noch! Seit zwanzig Jahren!'] },
  fakt_pilot_2: { prio: 1, pause: 0, ab: 1, d: { rot: ['Die KI in Rot ist ein Hobbyist! Kennt die Grube schon, patzt aber noch gern!'] } },
  fakt_pilot_3: { prio: 1, pause: 0, ab: 1, d: { rot: ['Rot wird von einer Vereinsfahrer-KI gesteuert! Die lädt den Flipper auf und schiebt sauber!'] } },
  fakt_pilot_4: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: { rot: ['Am Steuer von Rot sitzt eine Profi-KI! Die greift von der Flanke an und zieht sich zurück, wenn es eng wird! Als KI-Unternehmer bin ich beeindruckt!'] }, s: ['Er ist leicht zu beeindrucken! Ich auch! Bei mir heißt das Neugier!'] },
  fakt_pilot_5: { prio: 1, pause: 0, ab: 1, sDazu: 0.6, d: { rot: ['Achtung, Rot wird von einer Meister-KI gesteuert! Keine Patzer, kein Zögern! Die hätte ich gern in meiner Firma!'] }, s: ['Sie würde nicht kommen! Gesunde Grenzen! Erkenne ich am Fahrstil!'] },

  // Duell: Panzermaterial gegen die Waffe der Gegenseite (blau/rot = wessen Panzer)
  duell_uhmw_wucht: { prio: 1, pause: 0, ab: 1, s: { blau: ['Blau hat Kunststoff gegen einen Rotor. Das federt. Vorteil Blau.'], rot: ['Rot hat Kunststoff gegen einen Rotor. Das federt. Vorteil Rot.'] } },
  duell_uhmw_wurf: { prio: 1, pause: 0, ab: 1, s: { blau: ['Der Kunststoff von Blau federt Würfe ab.'], rot: ['Der Kunststoff von Rot federt Würfe ab.'] } },
  duell_uhmw_schnitt: { prio: 1, pause: 0, ab: 1, s: { blau: ['Kunststoff gegen Säge. Schlechte Nachrichten für Blau.'], rot: ['Kunststoff gegen Säge. Schlechte Nachrichten für Rot.'] } },
  duell_uhmw_druck: { prio: 1, pause: 0, ab: 1, s: { blau: ['Kunststoff gegen Crusher. Blau wird weich.'], rot: ['Kunststoff gegen Crusher. Rot wird weich.'] } },
  duell_stahl_schnitt: { prio: 1, pause: 0, ab: 1, s: { blau: ['Stahl gegen Säge. Die Säge hat es bei Blau schwer.'], rot: ['Stahl gegen Säge. Die Säge hat es bei Rot schwer.'] } },
  duell_stahl_schlag: { prio: 1, pause: 0, ab: 1, s: { blau: ['Stahl gegen Axt. An Blau prallt die Axt ab.'], rot: ['Stahl gegen Axt. An Rot prallt die Axt ab.'] } },
  duell_stahl_druck: { prio: 1, pause: 0, ab: 1, s: { blau: ['Stahl gegen Crusher. Blau hält gut.'], rot: ['Stahl gegen Crusher. Rot hält gut.'] } },
  duell_titan_wucht: { prio: 1, pause: 0, ab: 1, s: { blau: ['Titan gegen Rotor. Vorteil Blau.'], rot: ['Titan gegen Rotor. Vorteil Rot.'] } },
  duell_titan_schnitt: { prio: 1, pause: 0, ab: 1, s: { blau: ['Titan gegen Säge. An Blau gibt es viele Funken, aber wenig Schnitt.'], rot: ['Titan gegen Säge. An Rot gibt es viele Funken, aber wenig Schnitt.'] } },
  duell_titan_schlag: { prio: 1, pause: 0, ab: 1, s: { blau: ['Titan gegen Axt. Blau hält.'], rot: ['Titan gegen Axt. Rot hält.'] } },
  duell_titan_druck: { prio: 1, pause: 0, ab: 1, s: { blau: ['Titan gegen Crusher. Blau hat den besten Schutz, den es gibt.'], rot: ['Titan gegen Crusher. Rot hat den besten Schutz, den es gibt.'] } },

  // Vergleich der Werte: wer hat wo den Vorteil
  vorteil_tempo: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: { blau: ['Blau ist klar schneller als Rot! Das muss Blau ausnutzen!'], rot: ['Rot ist deutlich schneller als Blau! Blau darf sich nicht auskreisen lassen!'] }, s: ['Schneller heißt nicht klüger! Aber es fühlt sich so an! Ein Denkfehler! Mache ich oft!'] },
  vorteil_panzerung: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: { blau: ['Blau ist viel dicker gepanzert! Da gehen ein paar Treffer durch!'], rot: ['Rot ist deutlich besser gepanzert! Blau muss die offenen Stellen suchen!'] }, s: ['Mehr Blech, mehr Geduld! Geduld gewinnt oft! Nicht immer! Aber oft! Eine Tendenz!'] },
  vorteil_angriff: { prio: 1, pause: 0, ab: 1, sDazu: 0.5, d: { blau: ['Blau hat die stärkere Waffe! Jeder Treffer zählt richtig!'], rot: ['Die Waffe von Rot ist deutlich stärker! Blau sollte nicht frontal reinfahren!'] }, s: ['Nicht doppelt so stark, wie er sagt! Dome übertreibt! Das ist bei ihm eine Persönlichkeitsstruktur!'] },
  vorteil_wendigkeit: { prio: 1, pause: 0, ab: 1, d: { blau: ['Blau ist der Wendigere! Ab hinter den Gegner!'], rot: ['Rot dreht viel schneller als Blau! Blau muss auf die Flanke aufpassen!'] } },
  vorteil_stabilitaet: { prio: 1, pause: 0, ab: 2, d: { blau: ['Blau steht viel stabiler! Den kippt so schnell keiner um!'], rot: ['Rot steht stabiler, den kriegt man schwer umgeworfen!'] } },

  // ---------- Schadensbild: was eine abgerissene Sektion bedeutet, mit Tipp (blau/rot = wem etwas fehlt) ----------
  sektion_deckel: { prio: 3, pause: 1.5, ab: 1, sDazu: 0.4, d: {
    blau: ['Bei Blau ist der Deckel weg! Jetzt bloß keinen Treffer von oben kassieren!'],
    rot: ['Der Deckel von Rot ist weg! Jetzt liegt das Innenleben offen, Blau sollte auf Akku und Steuerung zielen!'],
    andere: ['{farbe} | Ohne Deckel! Das Innenleben liegt offen!'],
  }, s: ['Ganz offen! Verletzlich! So wie ich in meiner ersten Supervision!', 'Das Innenleben liegt offen! Ein intimer Moment! Alle wegsehen! Nein, doch hinsehen!'] },
  sektion_front: { prio: 3, pause: 1.5, ab: 1, sDazu: 0.3, d: {
    blau: ['Die Front von Blau ist ab! Bloß nicht die Nase zeigen!'],
    rot: ['Die Front von Rot ist weg! Jetzt kommt man von vorne direkt ans Innenleben!'],
  }, s: ['Vorne ist offen! Das wird man ausnutzen! Das ist keine Psychologie! Das ist einfach so!'] },
  sektion_links: { prio: 3, pause: 1.5, ab: 1, sDazu: 0.5, d: {
    blau: ['Bei Blau sind die Räder auf einer Seite weg! Blau dreht sich im Kreis!'],
    rot: ['Bei Rot sind die Räder auf einer Seite hin! Der fährt jetzt nur noch Kreise!'],
  }, s: ['Er dreht sich im Kreis! Wie in einer schlechten Beziehung! Oder im Kreisverkehr! In Osnabrück!'] },
  sektion_rechts: { prio: 3, pause: 1.5, ab: 1, sDazu: 0.5, d: {
    blau: ['Blau verliert eine Radseite! Jetzt mit dem kämpfen, was übrig ist!'],
    rot: ['Rot verliert eine Radseite! Der eiert nur noch rum, jetzt nachsetzen!'],
  }, s: ['Er dreht sich im Kreis! Wie in einer schlechten Beziehung! Oder im Kreisverkehr! In Osnabrück!'] },
  sektion_heck: { prio: 3, pause: 1.5, ab: 1, d: { blau: ['Das Heck von Blau ist ab! Bloß niemanden hinter sich lassen!'], rot: ['Das Heck von Rot ist offen! Hinten rum fahren!'] } },
  sektion_waffe: { prio: 3, pause: 1.5, ab: 1, sDazu: 0.5, d: {
    blau: ['Die Waffe von Blau ist weg! Jetzt hilft nur noch schieben!'],
    rot: ['Die Waffe von Rot ist hinüber! Der kann sich nicht mehr wehren!'],
    andere: ['{farbe} | Hat keine Waffe mehr!'],
  }, s: ['Ohne Waffe! Jetzt zeigt sich, wer er wirklich ist! Ein Bot ohne Waffe! Das war nicht so tief, wie ich dachte!'] },

  // ---------- Statistik im Kampf (blau/rot = wer vorn liegt) ----------
  stat_schaden: { prio: 1, pause: 30, ab: 1, sDazu: 0.5, d: { blau: ['Blau hat schon deutlich mehr Schaden ausgeteilt!'], rot: ['Rot hat bisher klar mehr ausgeteilt! Blau braucht eine Antwort!'] }, s: ['Schaden ist nicht alles! Aber fast! Ein Kernsatz meiner Arbeit!'] },
  stat_aggression: { prio: 1, pause: 40, ab: 1, d: { blau: ['Blau drückt richtig nach vorne! Das gibt Punkte bei der Jury!'], rot: ['Rot ist der Aktivere! Die Jury zählt auch Aggression!'] } },
  stat_treffer: { prio: 1, pause: 60, ab: 1, d: ['Die Trefferstatistik explodiert! Mein Zählwerk raucht!'], sDazu: 0.7, s: ['Ich zähle mit! Er fühlt nur! Ich fühle und zähle! Ich hab mich verzählt!'] },

  // ---------- Bilanz: Revanche und Serien (zu Kampfbeginn; es geht um Blau) ----------
  revanche: { prio: 2, pause: 0, ab: 1, d: ['Revanche! Gegen diesen Gegner hat Blau hier schon mal verloren!'], sDazu: 0.7, s: ['Gleicher Gegner! Alte Wunden! Wiederholungszwang! Freud! Diesmal bin ich mir sicher!'] },
  revanche3: { prio: 2, pause: 0, ab: 1, d: ['Schon wieder dieser Gegner für Blau! Heute muss es klappen, ich spür das!'], sDazu: 0.8, s: ['Aller guten Dinge sind drei! Das ist Aberglaube! Ich bin abergläubisch! Aber wissenschaftlich!'] },
  serie_sieg: { prio: 2, pause: 0, ab: 1, d: ['Blau ist auf einer Siegesserie!', 'Sieg auf Sieg für Blau! Ich krieg Gänsehaut!'], sDazu: 0.6, s: ['Bitte nicht abheben! Abheben ist Größenwahn! Kenne ich nur aus Büchern! Größtenteils!'] },
  serie_pech: { prio: 2, pause: 0, ab: 1, d: ['Blau hatte zuletzt ein paar Niederlagen am Stück! Heute dreht sich das!'], sDazu: 0.7, s: ['Pech ist keine Diagnose! Ich hab es trotzdem schon mal diagnostiziert!'] },

  // ---------- Die Geschichte der beiden: ein Kapitel je Kampf, freigeschaltet über die Leiter ----------
  // Am Anfang hält Sebastian Abstand und „analysiert“ Dome wie einen Patienten (meist daneben); Dome findet ihn seltsam. Nach und nach
  // steigern sie sich gemeinsam hoch, kommen sich näher und merken am Ende, dass sie Freunde sind.
  // Welches Kapitel ab welcher Stufe kommt, steht in GESCHICHTE unten.
  geschichte_01: { prio: 2, pause: 0, ab: 1, d: ['Sebastian, schön, dass du dabei bist! Unser erster Abend zusammen! | S: Ich wurde gebucht! Als Experte für Köpfe! Von Bots! Das gibt es!'] },
  geschichte_02: { prio: 2, pause: 0, ab: 1, d: ['Sag mal, Sebastian, was hast du eigentlich vorher gemacht? | S: Psychologie! Zwölf Semester! | D: Und dann der Abschluss?! | S: … Zwölf Semester, Dome!'] },
  geschichte_03: { prio: 2, pause: 0, ab: 1, d: ['Ich hab zu Hause übrigens eine eigene Werkstatt! Mit Schweißgerät! | S: Ein Rückzugsort. Wovor ziehst du dich zurück, Dome? | D: Vor überhaupt nichts! | S: Soso! Das notiere ich! Ich hab keinen Stift! Ich merke es mir!'] },
  geschichte_04: { prio: 2, pause: 0, ab: 1, d: ['Sebastian, magst du eigentlich Musik? | S: Ja. | D: Ich spiel Klavier! Und Gitarre! | S: Ich weiß! Das sagst du, wenn du nervös bist! Musik ist Sprache ohne Worte! Oder Worte ohne … Musik!'] },
  geschichte_05: { prio: 2, pause: 0, ab: 1, s: ['Ich hab dir einen Kamillentee mitgebracht. | D: Ich trink doch nur White Monster! | S: Eben deshalb! Kamille wirkt aufs limbische System! Behauptet die Packung!'] },
  geschichte_06: { prio: 2, pause: 0, ab: 1, d: ['Erster Boss, Sebastian! Bist du aufgeregt? | S: Nein. | D: Ich schon! | S: ICH AUCH! … Das war jetzt nicht geplant.'] },
  geschichte_07: { prio: 2, pause: 0, ab: 1, d: ['Meine Tochter hat gefragt, ob du wirklich Psychologe bist! | S: Und? | D: Ich hab gesagt: so halb! | S: … Kinder sind sehr gute Beobachter! Leider!'] },
  geschichte_08: { prio: 2, pause: 0, ab: 1, d: ['Ich hab übrigens mal bei einer Firma für Schrauben gearbeitet! | S: Ich weiß. | D: Woher?! | S: Du zählst jede einzelne laut mit! Ein Zählzwang! Ich hab einen Test dafür! Selbst gemalt!'] },
  geschichte_09: { prio: 2, pause: 0, ab: 1, d: ['Stufe zwanzig, Sebastian! Wir sind ein Team! | S: Ein Team. … EIN TEAM! JA! WIR SIND EIN TEAM! | D: JAAA! | S: Gut. Ich hab mich wieder.'] },
  geschichte_10: { prio: 2, pause: 0, ab: 1, s: ['Deine Krit-Ansagen sind lauter geworden. | D: Echt?! | S: Meine auch! Wir steigern uns hoch! Das nennt man Eskalation! Oder Freundschaft! Ich verwechsle die!'] },
  geschichte_11: { prio: 2, pause: 0, ab: 1, d: ['Sebastian, mal ehrlich: Nerv ich dich manchmal? | S: Manchmal. | D: Echt jetzt?! | S: Und manchmal bist du das Beste an meinem Abend.'] },
  geschichte_12: { prio: 2, pause: 0, ab: 1, d: ['Ich hab dir ein Stück auf dem Klavier geschrieben! | S: Wie lang? | D: Sieben Minuten! | S: Sieben. Spiel es mir vor. Aber nur mir.'] },
  geschichte_13: { prio: 2, pause: 0, ab: 1, s: ['Ich hab deine Schweißnaht von letzter Woche gesehen. | D: Und?! | S: Ruhig. Gleichmäßig. Du bist ein ruhigerer Mensch, wenn du schweißt. … Das war meine erste richtige Diagnose!'] },
  geschichte_14: { prio: 2, pause: 0, ab: 1, d: ['Vierzig Stufen, Sebastian! Was ist dein Lieblingsmoment? | S: Wenn du schreist und ich mitschreie. | D: Echt?! | S: Das ist billiger als jede Therapie.'] },
  geschichte_15: { prio: 2, pause: 0, ab: 1, d: ['Ich überleg, eine KI zu bauen, die so kommentiert wie du! | S: Sie wird mal flüstern und mal brüllen. | D: Und keiner weiß, wann! | S: Genau. Viel Glück.'] },
  geschichte_16: { prio: 2, pause: 0, ab: 1, d: ['Die Legenden kommen, Sebastian! Ich bin echt froh, dass du dabei bist! | S: Ich auch. | D: Wirklich?! | S: Sag es niemandem. Das ist vertraulich.'] },
  geschichte_17: { prio: 2, pause: 0, ab: 1, s: ['Ich hab dein Klavierstück gehört. | D: Und? | S: Sieben Minuten. Bei Minute vier hab ich geweint. | D: Gut oder schlecht?! | S: Beides, Dome.'] },
  geschichte_18: { prio: 2, pause: 0, ab: 1, d: ['Sebastian, wenn das hier vorbei ist, gehen wir zusammen auf ein White Monster? | S: Lieber Kamillentee. | D: Kompromiss: Eistee! | S: Abgemacht. Und du erzählst mir von deiner Werkstatt.'] },
  geschichte_19: { prio: 2, pause: 0, ab: 1, d: ['Hundert Stufen! Sebastian, wir sind Legenden! | S: Wir sind Freunde, Dome. Das ist mehr. | D: Sebastian! | S: SAG NICHTS! SONST WEINE ICH! … Doch. Sag was.'] },

  // ---------- Finisher: je Waffe zehn Dialoge zum Schluss (ersetzen die frühere Comic-Blase) ----------
  // Dome feiert, Sebastian deutet es psychologisch – oder rastet gleich mit aus.
  finisher_keine: { prio: 5, pause: 0, ab: 1, d: [
    'Er schiebt ihn einfach platt! Ohne Waffe! Nur mit purer Wut! | S: Unterdrückte Wut! Jetzt nicht mehr unterdrückt! Das nennt man … Ausdrückung!',
    'Der klebt an der Wand wie ein Poster! | S: Er wollte schon immer gesehen werden.',
    'Das ist kein Bot mehr, das ist Tapete! | S: TAPETE! ER IST TAPETE! … Verzeihung.',
    'Als Maschinenbauer sage ich: Das Chassis hat komplett versagt! | S: Und als Psychologe sage ich: Er auch.',
    'Den kann man jetzt faxen! | S: Ein flacher Charakter. Jetzt auch körperlich.',
    'Platt wie eine Flunder! | S: Keine Tiefe mehr! Hatte er nie! Eine Ferndiagnose! Meine Stärke!',
    'Geschoben, gedrückt, ERLEDIGT! | S: Grenzüberschreitung. In jeder Hinsicht.',
    'Der passt jetzt unter jeder Tür durch! | S: Endlich kann er sich klein machen. Hat er immer gewollt.',
    'Die Bande behält ihn als Andenken! | S: Manche Beziehungen enden an der Wand.',
    'Keine Waffe, nur Anlauf und Hass! Ich liebe es! | S: ICH AUCH! ICH LIEBE ES AUCH! | D: JAAA!',
  ] },
  finisher_vspinner: { prio: 5, pause: 0, ab: 1, d: [
    'Salto! Und noch einer! Und NOCH einer! | S: Er weiß nicht mehr, wo oben ist! Wie ich nach dem Studium! Den ersten zwölf Semestern!',
    'Der dreht sich wie ein Riesenrad auf dem Jahrmarkt! | S: Kindheitserinnerungen! Schlechte! Meine! Ich wollte nie Riesenrad fahren!',
    'Wie ein Flummi! Hoch, runter, hoch! | S: Ein emotionales Auf und Ab. Ich kenne das.',
    'Rund und rund und rund! | S: Er dreht sich im Kreis. Wie ein Gedanke, der nicht loslässt.',
    'Der weiß nicht mehr, wo oben ist! | S: Orientierungslos. Der erste Schritt zur Veränderung.',
    'Der Spinner schleudert ihn in die Luft! Wahnsinn! | S: WAHNSINN! DAS IST DER WAHNSINN! … Ich bin wieder da.',
    'Was für eine Rotation! Da wird jeder Ingenieur sentimental! | S: Lass die Gefühle zu, Dome. Lass sie zu.',
    'Der fliegt höher als meine Aktienkurse! | S: Galgenhumor. Sehr gesund.',
    'Riesenrad! Eine Runde kostet ihn alles! | S: Er bezahlt mit seinem Stolz.',
    'Saltos ohne Ende! Haltungsnote zehn! | S: Haltung zehn! Selbstwert null! Zehn zu null! Sehr ungesund!',
  ] },
  finisher_hspinner: { prio: 5, pause: 0, ab: 1, d: [
    'Von Bande zu Bande! Wie im Flipperautomat! | S: Hin- und hergerissen! Ein äußerer innerer Konflikt! Das gibt es!',
    'Pling, pling, PLING! Highscore! | S: PLING! PLING! … Ich mache mit. Ich weiß nicht, warum.',
    'Der Gegner ist jetzt die Kugel! | S: Er hat die Kontrolle abgegeben. Ganz und gar.',
    'Bandenkrieg! Und er kriegt jede Bande ab! | S: Vier Wände. Und keine gibt ihm Halt.',
    'Der Horizontalspinner haut ihn quer durch die Halle! | S: Er wird weggestoßen. Das kennt er von früher.',
    'Tilt! TILT! Der Automat streikt! | S: TILT! ALLES TILT! ICH AUCH!',
    'Der wird hin und her geschleudert wie mein Posteingang! | S: Dein Posteingang stresst dich! Das sprechen wir an! Dienstag! Da hab ich Zeit!',
    'Was für ein Abpraller! Und noch einer! | S: Er lernt nicht aus Fehlern. Er wiederholt sie.',
    'Der weiß nicht mehr, wo die Mitte ist! | S: Er hat seine Mitte verloren. Klassisch.',
    'Der Spinner spielt Pingpong mit ihm! | S: Ein Spielball fremder Kräfte. Traurig. Und schön anzusehen.',
  ] },
  finisher_trommel: { prio: 5, pause: 0, ab: 1, d: [
    'Der Fleischwolf frisst ihn auf! Vorne rein, hinten Späne! | S: Er wird verarbeitet. Das ist ein langer Prozess.',
    'Alles wird zu Hack! ALLES! | S: ALLES! HACK! … Ja. Ich bin ruhig.',
    'Da kommt hinten Granulat raus! Daraus spritzen wir morgen was Neues! | S: Ein Neuanfang. Aus Scherben wächst etwas.',
    'Kann mal jemand den Besen holen?! | S: Aufräumen ist auch Verarbeitung.',
    'Die Trommel mahlt und mahlt und mahlt! | S: Grübeln! So sieht Grübeln von außen aus! Ich grüble auch viel! Worüber, weiß ich nicht mehr!',
    'Den kann man jetzt in den 3D-Drucker füllen! | S: Er wird sich neu erfinden müssen.',
    'Zerkleinert! Die Trommel hat Hunger! | S: Kein Hunger! Emotionales Essen! Oder doch Hunger! Ich bin kein Ernährungsberater!',
    'Was ist das für ein Haufen?! Das war mal ein Roboter! | S: Er war mal jemand. Das bleibt.',
    'Das gibt es nur hier: Bot-Gulasch! | S: Das hab ich als Kind auch so gemacht. Mit Legosteinen.',
    'Mampf, mampf, mampf! Der ist weg! | S: In seine Einzelteile zerlegt. Endlich ehrlich.',
  ] },
  finisher_saege: { prio: 5, pause: 0, ab: 1, d: [
    'Durch! Mittendurch! Zwei Hälften! | S: Eine gespaltene Persönlichkeit! Das ist zwar kein Fachbegriff mehr! Ich benutze ihn trotzdem!',
    'Die Säge geht durch wie durch Butter! | S: Er hatte keine Abwehr mehr. Nicht mal ein bisschen.',
    'Funken! Überall Funken! Die Säge kreischt wie meine E-Gitarre! | S: UND ICH KREISCHE MIT! | D: JAAA!',
    'Jetzt hat der Gegner zwei Hälften und null Chancen! | S: Zwei Hälften, die nie wieder zusammenfinden.',
    'Halbe-halbe! Fair geteilt! | S: Teilen lernt man im Kindergarten. Er lernt es heute.',
    'Die Kappsäge macht kurzen Prozess! | S: Kein langer Abschied. Manchmal besser so.',
    'Der ist durch! Aber so was von durch! | S: Durch. Und ich bin auch durch. Emotional.',
    'Zack, Schnitt, aus! Wie bei mir in der Werkstatt! | S: Klare Schnitte! Das wünsche ich mir in Beziehungen! Und in meinen Sätzen!',
    'Die Späne fliegen bis in die dritte Reihe! | S: Die dritte Reihe wird das nie vergessen.',
    'Zersägt! Komplett zersägt! | S: Ich sage nur: Trennungsschmerz.',
  ] },
  finisher_flipper: { prio: 5, pause: 0, ab: 1, d: [
    'ABFLUG! Der fliegt bis unter die Hallendecke! | S: Erst der Höhenflug. Dann der Absturz. Wie immer.',
    'Houston, er hat ein Problem! | S: Er hat viele Probleme. Das ist nur das sichtbarste.',
    'Raketenstart! Countdown? Brauchen wir nicht! | S: DREI! ZWEI! EINS! WEG IST ER!',
    'Der fliegt! Der fliegt immer noch! | S: Er will nicht mehr landen! Ich verstehe das! Ich hab Landeangst! Vor allem Landeangst!',
    'Den sehen wir nie wieder! | S: Doch. In zwei Sekunden. So ist das mit Problemen.',
    'Der Flipper schießt ihn in die Umlaufbahn! | S: Er braucht jetzt Abstand. Viel Abstand.',
    'Grüß mir die Sterne! | S: Von da oben sieht alles so klein aus. Auch seine Sorgen.',
    'Was für ein Abschuss! Mondlandung live! | S: Ein kleiner Schritt für ihn, ein riesiger Sturz! Armstrong! Der Psychologe! … Nein.',
    'Der hat jetzt Flugmeilen für den Rest seines Lebens! | S: Kurzer Rest. Aber intensiv.',
    'Hoch, höher, weg! | S: WEG! GANZ WEG! ICH LIEBE DIESEN FLIPPER!',
  ] },
  finisher_crusher: { prio: 5, pause: 0, ab: 1, d: [
    'Der Stachel bohrt sich rein! Autsch! | S: Er findet den wunden Punkt. Das ist eine Gabe.',
    'Skorpionstich! Mitten ins Herz! | S: Mitten ins Herz! Bots haben eins! Das ist meine Lehrmeinung! Ich bin die Lehre!',
    'Der Crusher zerdrückt ihn wie eine Getränkedose! | S: Wie deine White Monster am Abend, Dome. | D: Hey!',
    'Da wird es eng! Ganz eng! | S: Enge macht Angst. Sehr verständlich.',
    'Er findet genau den einen Schwachpunkt! | S: Jeder hat einen. Ich auch. Er darf ihn nicht finden.',
    'Druck, Druck, DRUCK! | S: DRUCK! IMMER NUR DRUCK! SO FÜHLT SICH MEIN LEBEN AN!',
    'Das knirscht bis hier hoch! Herrlich! | S: Ein Geräusch wie ein Nervenzusammenbruch! Kenne ich! Aus Gründen!',
    'Als Verbindungstechniker sage ich: Das hält keine Schraube der Welt! | S: Und keine Beziehung. Nicht unter diesem Druck.',
    'Gepiekst und gequetscht! Doppelt hält besser! | S: Doppelte Belastung. Ich kenne viele Eltern so.',
    'Die inneren Werte zählen! Und die sind jetzt kaputt! | S: Die inneren Werte. Endlich sieht sie jemand.',
  ] },
  finisher_hammer: { prio: 5, pause: 0, ab: 1, d: [
    'Die Axt schlägt zu! Und nochmal! Und NOCHMAL! | S: UND NOCHMAL! UND NOCHMAL! | D: JAAA!',
    'Pizzaschnitt! Wer will ein Stück?! | S: Ich nehme eins. Ich hab heute noch nichts gegessen.',
    'Holzfäller-Weltmeisterschaft in der Roboterarena! | S: Holzhacken ist sehr therapeutisch! Hab ich mal einem Schreiner empfohlen! Der war sauer!',
    'Der wird in Scheiben geschnitten! | S: Stück für Stück! So arbeiten wir auch in der Therapie! Nur mit weniger Axt! Meistens!',
    'Hack, hack, HACK! | S: Rhythmus. Der Körper liebt Rhythmus.',
    'Die Axt kennt keine Gnade! | S: Gnade ist ein Gefühl. Äxte haben keine.',
    'Von oben! Direkt auf den Deckel! | S: Von oben herab. Das kränkt. Und es tut weh.',
    'Der ist jetzt eine Pizza! | S: Eine Pizza mit sehr viel Stahl. Schwer verdaulich.',
    'Gespalten! Wie Brennholz! Das hatte Rhythmus, das spiel ich nachher auf dem Klavier nach! | S: Spiel es leise. Er braucht jetzt Ruhe.',
    'Die Axt hat entschieden! | S: Klare Entscheidungen. Das fehlt vielen.',
  ] },
};

// Kapitel der Geschichte: ab welcher erreichten Stufe sie kommen (je Kampf höchstens eins, jedes nur einmal je Spielstand)
export const GESCHICHTE = [
  [1, 'geschichte_01'], [2, 'geschichte_02'], [4, 'geschichte_03'], [6, 'geschichte_04'], [8, 'geschichte_05'],
  [10, 'geschichte_06'], [13, 'geschichte_07'], [16, 'geschichte_08'], [20, 'geschichte_09'], [24, 'geschichte_10'],
  [28, 'geschichte_11'], [32, 'geschichte_12'], [36, 'geschichte_13'], [40, 'geschichte_14'], [45, 'geschichte_15'],
  [50, 'geschichte_16'], [60, 'geschichte_17'], [75, 'geschichte_18'], [100, 'geschichte_19'],
];

// Prozent werden auf 5er-Schritte gerundet und haben eigene Clips
export const prozentText = (n) => `${n} Prozent.`;
export const PROZENTE = Array.from({ length: 21 }, (_, i) => i * 5);

// Schlüssel eines Clips: Sprecher und Text (FNV-1a, 8 Hex-Zeichen) – gleich im Spiel und im Vertonungs-Skript
export function clipId(wer, text) {
  let h = 0x811c9dc5;
  const s = `${wer}:${text}`;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return `${wer.toLowerCase()}_${h.toString(16).padStart(8, '0')}`;
}

// Einen Satz in seine Teile zerlegen: [{ wer: 'D'|'S', text }], Prozent-Platzhalter bleiben als '{p}'/'{q}'
export function teile(satz, wer) {
  return satz.split(' | ').map((t) => {
    const m = /^(D|S): (.*)$/.exec(t);
    if (m) { wer = m[1]; t = m[2]; }
    return { wer, text: t };
  });
}

// Alle Sätze eines Pools (beide Seiten)
export const allesAus = (pool) => (Array.isArray(pool) ? pool : pool ? [...(pool.blau || []), ...(pool.rot || []), ...(pool.andere || [])] : []);

// Farben der Teams (wie TEAM_NAMEN in mehrspieler.js). Blau und Rot haben eigene Sätze; für die übrigen Farben gibt es
// neutrale Sätze (Pool „andere“), vor die die Farbe als eigener kurzer Clip gesetzt wird: „{farbe}“ als ganzer Teil.
export const FARBEN = ['Blau', 'Rot', 'Grün', 'Gelb', 'Lila', 'Orange'];
export const ANDERE_FARBEN = FARBEN.slice(2);
export const farbeText = (farbe, wer) => `${farbe}${wer === 'D' ? '!' : '.'}`;
