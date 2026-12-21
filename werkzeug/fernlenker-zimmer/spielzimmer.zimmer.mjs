// Fernlenker 3.0: das Spielzimmer mit allen fünf Strecken.
// Maßstab 1 Einheit = 2 cm. Fenster (über dem Schreibtisch) und Tür sind in der oberen Wand (z = 0).
// Aufbau in Ebenen: Boden (Kart, GP-Start), Spielplatte 27 (Oval), Schreibtisch 37 (Berg), Hochbett 50 (Hochbett-Express).
export default {
  id: 'spielzimmer', name: 'Spielzimmer', groesse: [380, 300], decke: 125,
  stimmung: 'Helles Kinderzimmer am Vormittag: Sonne durchs Fenster über dem Schreibtisch, bunte Puzzlematte, Bauklötze, Holzspielzeug und ein Hochbett mit Rutsche ins Bällebad',
  moebel: [
    // x, z = Mitte; b = Breite (x), t = Tiefe (z), h = Höhe der Oberseite
    { id: 'schreibtisch', name: 'Schreibtisch', art: 'tisch', x: 90, z: 30, b: 66, t: 32, h: 37, details: 'Kinderschreibtisch 130 × 65 cm unter dem Fenster, Buche, Schreibtischlampe und Stiftebecher hinten links; Murmelbahn-Berg startet auf der Platte' },
    { id: 'murmelbahn', name: 'Murmelbahn', art: 'block', x: 192, z: 78, b: 13, t: 13, h: 44, details: 'Holz-Murmelturm 32 × 32 cm, 88 cm hoch, mit Zickzack-Rinnen und Glocke oben; die Bergstrecke schraubt sich als Karussell um ihn herum' },
    { id: 'regal', name: 'Spielzeugregal', art: 'block', x: 10, z: 100, b: 20, t: 72, h: 74, details: 'Würfelregal hochkant an der linken Wand, 2 × 4 Fächer mit Stoffkisten, Brettspielen und Kuscheltieren' },
    { id: 'strassenteppich', name: 'Straßenteppich', art: 'flach', x: 103, z: 127, b: 158, t: 162, h: 0.3, details: 'Normaler Spielteppich 3,2 × 3,2 m mit aufgedruckter Hafenstadt: Straßennetz mit Kreuzungen, Zebrastreifen und Kreisverkehr, Häuser, Casino, Park, Hafenbecken, Schwimmbad. Rot-weiße Absperrungen auf den Seitenstraßen machen daraus den Stadtkurs',
      strassen: [[37, 46, 37, 208], [62, 46, 62, 208], [84, 46, 84, 132], [104, 108, 104, 208], [168, 46, 168, 208], // senkrecht im Plan
        [24, 58, 182, 58], [24, 84, 182, 84], [24, 108, 182, 108], [24, 132, 182, 132], [62, 164, 182, 164], [24, 196, 182, 196]], // waagrecht
      kreisel: [[104, 164, 12]] }, // Mitte und Radius der Fahrspur
    { id: 'spielplatte', name: 'Spielplatte', art: 'tisch', x: 85, z: 228, b: 128, t: 92, h: 27, details: 'Große Bauplatte 256 × 184 cm auf Holzböcken (55 cm), obendrauf das Bauklotz-Stadion; darunter liegt der Tunnel des Straßenteppich-Kurses' },
    { id: 'burg', name: 'Bauklotz-Burg', art: 'block', x: 85, z: 228, b: 40, t: 22, h: 47, details: 'Burg aus Holzbauklötzen mitten im Stadion, steht auf der Spielplatte (40 cm hoch über der Platte), Türme mit Fähnchen' },
    { id: 'truhe', name: 'Spielzeugtruhe', art: 'block', x: 211, z: 193, b: 28, t: 30, h: 27, details: 'Holztruhe 60 × 60 cm, Deckel zu, bemalt mit Sternen; der Hochbett-Express fährt über den Deckel' },
    { id: 'puzzlematte', name: 'Puzzlematte', art: 'flach', x: 270, z: 150, b: 120, t: 120, h: 0.3, details: 'Schaumstoff-Puzzlematte 4 × 4 Teile in Rot, Gelb, Blau, Grün; das Feld des Grand Prix' },
    { id: 'trampolin', name: 'Trampolin', art: 'block', x: 250, z: 263, b: 42, t: 42, h: 12, details: 'Rundes Kindertrampolin Ø 85 cm, blaues Sprungtuch, gepolsterter Rand; Haltegriff abgebaut' },
    { id: 'sitzsack', name: 'Sitzsack', art: 'block', x: 300, z: 255, b: 20, t: 20, h: 20, details: 'Knautschiger orangefarbener Sitzsack zwischen Trampolin und Bällebad' },
    { id: 'kiste', name: 'Bausteinkiste', art: 'block', x: 205, z: 291, b: 30, t: 14, h: 15, details: 'Offene Kiste voller Holzbauklötze an der unteren Wand, ein paar Klötze liegen daneben' },
    { id: 'hochbett', name: 'Hochbett', art: 'tisch', x: 351, z: 66, b: 46, t: 104, h: 50, details: 'Halbhohes Hochbett 90 × 200 cm, Liegefläche mit Matratze 100 cm hoch, Rausfallschutz, Bettdecke mit Autos; darunter die Spielecke' },
    { id: 'leiter', name: 'Leiter', art: 'block', x: 326, z: 25, b: 4, t: 14, h: 50, details: 'Sprossenleiter an der Stirnseite des Hochbetts' },
    { id: 'spieltisch', name: 'Kinderspieltisch', art: 'tisch', x: 351, z: 80, b: 40, t: 60, h: 27, details: 'Kleiner Spieltisch 80 × 120 cm, 55 cm hoch, steht unter dem Hochbett; darauf die Haarnadel des Grand Prix' },
    { id: 'hocker1', name: 'Hocker', art: 'block', x: 365, z: 28, b: 14, t: 14, h: 15, details: 'Pilzhocker, rot mit weißen Punkten, unter dem Hochbett' },
    { id: 'hocker2', name: 'Hocker', art: 'block', x: 364, z: 130, b: 14, t: 14, h: 15, details: 'Pilzhocker, gelb, neben der Rutsche' },
    { id: 'rutsche', name: 'Rutsche', traegt: true, art: 'flach', x: 344, z: 153, b: 18, t: 70, h: 1, details: 'Kunststoffrutsche vom Hochbett: oben 50 hoch, unten 14 am Rand des Bällebads (im Plan flach, weil die Strecke darauf fährt)' },
    { id: 'baellebad', name: 'Bällebad', art: 'block', x: 349, z: 213, b: 48, t: 46, h: 12, details: 'Faltbares Bällebad 95 × 90 cm, Polsterrand 24 cm, randvoll mit bunten Bällen; die Strecke führt auf einem Steg darüber' },
  ],
  strecken: [
    // 1: das Oval aus Fernlenker 2.0, unverändert, jetzt auf der Spielplatte
    { id: 'stadion', name: 'Bauklotz-Stadion', art: 'oval', text: 'Das eckige Stadion aus Bauklötzen: Schanze, Würfel im Weg, Tunnel durch die Tribüne', breite: 11, mitte: 'stadion',
      vorbild: 'Oval aus Fernlenker 2.0 (unverändert)',
      start: { x: 82, z: 192, richtung: 0, hoehe: 27 },
      befehle: [['g', 30], ['K'], ['g', 6], ['k', 90, 20], ['g', 20], ['s', 18, 1.8], ['g', 6], ['k', 90, 20], ['g', 24], ['B'], ['g', 26], ['O', 1], ['g', 16], ['k', 90, 20], ['g', 20], ['k', 90, 20], ['g', 4], ['T'], ['g', 14], ['T'], ['g', 10]] },

    // 2: Stadtkurs wie am Rennwochenende: Der Teppich ist ein ganz normaler Straßenteppich, die Seitenstraßen sind abgesperrt.
    //    Der Kurs folgt den Straßen in 'strassen' beim Möbel strassenteppich; die Sperren rechnet absperrung.mjs.
    { id: 'teppichkart', name: 'Straßenteppich-Kurs', art: 'kart', text: 'Rennwochenende in der Teppichstadt: Absperrungen machen aus normalen Straßen einen Stadtkurs, am Casino vorbei, durch die enge Haarnadel, den Tunnel unter dem Stadion, um den Kreisverkehr und am Hafen zurück; Auslaufzonen aus Legosteinen', breite: 10, teppich: 'strassenteppich',
      vorbild: 'Stadtkurs von Monaco: Sainte-Dévote, Casino, Mirabeau, Haarnadel, Portier, Tunnel, Tabac, Schwimmbad, Rascasse',
      start: { x: 37, z: 150, richtung: -90, hoehe: 0 },
      befehle: [['g', 20], ['K'], ['g', 24], ['Z', 30], ['g', 10], ['k', 90, 12],     // Start und Ziel, erste Kreuzung rechts mit Lego-Auslauf
        ['g', 3], ['k', -90, 10], ['g', 4], ['k', 90, 12],                            // links, rechts hinauf zum Casino
        ['g', 24], ['B'], ['g', 30], ['O', 1], ['g', 18], ['Z', 26], ['g', 10], ['k', 90, 12], ['g', 2], ['k', 90, 12], // Casino-Gerade, zweimal rechts
        ['g', 30], ['K'], ['g', 30], ['k', -180, 12],                                 // die Haarnadel
        ['g', 30], ['O', -1], ['g', 30], ['k', 90, 12], ['g', 64], ['k', 90, 12],     // Uferstraße
        ['g', 4], ['T'], ['g', 32], ['T'], ['g', 4], ['k', 90, 12],                   // Tunnel unter der Spielplatte
        ['g', 0.4], ['k', 62.96, 10], ['k', -125.93, 12], ['k', 62.97, 10], ['g', 0.4], ['k', -90, 12], // halb um den Kreisverkehr
        ['g', 9], ['K'], ['g', 9], ['k', -90, 12],
        ['g', 14], ['O', 1], ['g', 26], ['k', 90, 12],                                // am Schwimmbad und Hafen entlang
        ['g', 1], ['k', 90, 12], ['B'], ['g', 34]] },                                 // letzte Spitzkehre, zurück auf die Zielgerade

    // 3: Grand Prix auf der Puzzlematte und unter dem Hochbett
    { id: 'puzzlegp', name: 'Puzzle-Grand-Prix', art: 'gp', text: 'La Source, die Eau Rouge hinauf, Haarnadel auf dem Spieltisch unterm Hochbett, Pouhon über die eigene Bahn und im Zickzack zurück; Kiesbetten aus Sandkastensand', breite: 10,
      vorbild: 'Spa-Francorchamps: La Source, Eau Rouge/Raidillon, Kemmel-Gerade, Bruxelles, Pouhon, Bus-Stop',
      start: { x: 242, z: 232, richtung: 0, hoehe: 0 },
      befehle: [['g', 28.5], ['K'], ['g', 28.5], ['Z', 28], ['g', 6], ['k', -90, 10], ['g', 1], ['g', 1], ['k', -90, 10], ['g', 1.5],
        ['g', 1.5], ['w', 90, 12, 4], ['g', 5], ['p', 76, 23], ['g', 5], ['w', 90, 12, 27], ['B'], ['g', 40], ['k', -90, 10], ['g', 4],
        ['g', 4], ['k', -90, 10], ['g', 8], ['K'], ['g', 8], ['w', -90, 12, 19], ['p', 20, 17], ['g', 68], ['Z', 28], ['g', 6],
        ['w', 90, 12, 16], ['g', 30], ['w', 90, 10, 12], ['p', 30, 0], ['k', -90, 10], ['O', -1], ['g', 10], ['k', -90, 10], ['g', 29], ['T'],
        ['g', 14], ['T'], ['g', 29], ['k', -90, 10]] },

    // 4: Bergstrecke vom Schreibtisch: Hochbahn über der Kartbahn, Karussell um die Murmelbahn
    { id: 'murmelberg', name: 'Murmelberg', art: 'berg', text: 'Vom Schreibtisch hinunter, im Zickzack durch den Adenauer Forst über der Kartbahn, im Karussell um die Murmelbahn hinauf und über die eigene Bahn; Auslauf in losen Bauklötzen', breite: 10,
      vorbild: 'Nürburgring-Nordschleife: Flugplatz, Fuchsröhre, Adenauer Forst, Karussell, Hohe Acht',
      start: { x: 122, z: 30, richtung: 180, hoehe: 37 },
      befehle: [['g', 21.33], ['K'], ['g', 21.33], ['B'], ['g', 21.33], ['Z', 28], ['g', 6], ['k', -90, 12], ['s', 16, 4], ['g', 19.5],
        ['r', 72.5, -20], ['k', -90, 12], ['g', 4], ['g', 4], ['k', -90, 10], ['g', 1], ['g', 1], ['k', 90, 10],
        ['g', 3], ['O', 1], ['g', 3], ['k', 90, 10], ['g', 1], ['g', 1], ['k', -90, 10], ['k', -90, 10], ['g', 1], ['g', 1],
        ['k', 90, 10], ['g', 2], ['g', 2], ['k', 90, 10], ['g', 1], ['g', 1], ['k', -90, 10], ['g', 14],
        ['w', -90, 12, -17], ['g', 1], ['p', 70, -1], ['Z', 26], ['g', 1], ['w', 90, 16, 3], ['w', 90, 16, 7], ['w', 90, 16, 11], ['g', 23], ['g', 23],
        ['w', 90, 12, 15], ['s', 12, 4], ['g', 4], ['r', 24, 4], ['w', -90, 12, 0]] },

    // 5: Sonderstrecke: übers Trampolin, die Truhe hinauf im Zickzack aufs Hochbett, die Rutsche hinunter und übers Bällebad
    { id: 'hochbettexpress', name: 'Hochbett-Express', art: 'sonder', text: 'Übers Trampolin, im Zickzack über die Truhe hinauf aufs Hochbett, die Rutsche hinunter und übers Bällebad; wer abfliegt, landet in Bällebad-Bällen', breite: 10, trampolin: true, baelle: true,
      vorbild: 'Mount Panorama Bathurst: Conrod Straight, Murray-Kurve, The Cutting, Skyline, The Esses, The Dipper',
      start: { x: 330, z: 276, richtung: 180, hoehe: 0 },
      befehle: [['g', 4], ['K'], ['p', 48, 12], ['h', 16, 3], ['h', 16, 3], ['g', 18], ['w', 90, 16, 16], ['p', 45, 27], ['g', 37], ['w', 90, 12, 29],
        ['g', 4], ['g', 4], ['w', -90, 12, 31], ['g', 3], ['g', 3], ['w', 90, 12, 34], ['g', 4], ['g', 4], ['w', -90, 12, 37], ['g', 6],
        ['g', 6], ['w', -90, 12, 40], ['g', 6], ['g', 6], ['w', 90, 12, 43], ['g', 17], ['g', 17], ['w', 90, 14, 48], ['h', 16, 3], ['Z', 26],
        ['g', 3], ['w', 90, 12, 50], ['k', -90, 12], ['g', 16.5], ['K'], ['g', 16.5], ['k', 90, 14], ['g', 40], ['r', 75, 13.5],
        ['g', 42], ['r', 26, 0], ['Z', 26], ['B'], ['g', 1], ['k', 90, 14]] },
  ],
};
