// Fernlenker 3.0: das Spielzimmer mit allen fünf Strecken.
// Maßstab 1 Einheit = 2 cm. Fenster (über dem Schreibtisch) und Tür sind in der oberen Wand (z = 0).
// Aufbau in Ebenen: Boden (Kart, GP-Start), Spielplatte 27 (Oval), Schreibtisch 37 (Berg), Hochbett 50 (Hochbett-Express).
export default {
  id: 'spielzimmer', name: 'Spielzimmer', groesse: [380, 300], decke: 125,
  stimmung: 'Helles Kinderzimmer am Vormittag: Sonne durchs Fenster über dem Schreibtisch, bunte Puzzlematte, Bauklötze, Holzspielzeug und ein Hochbett mit Rutsche ins Bällebad',
  moebel: [
    // x, z = Mitte; b = Breite (x), t = Tiefe (z), h = Höhe der Oberseite
    { id: 'schreibtisch', name: 'Schreibtisch', art: 'tisch', x: 90, z: 30, b: 66, t: 32, h: 37, details: 'Kinderschreibtisch 130 × 65 cm unter dem Fenster, Buche, Schreibtischlampe und Stiftebecher hinten links; Murmelbahn-Berg startet auf der Platte' },
    { id: 'murmelbahn', name: 'Murmelbahn', art: 'block', x: 150, z: 52, b: 24, t: 18, h: 44, details: 'Holz-Murmelturm 88 cm hoch mit Zickzack-Rinnen, Glocke oben; die Bergstrecke schraubt sich als Karussell um ihn herum' },
    { id: 'regal', name: 'Spielzeugregal', art: 'block', x: 10, z: 100, b: 20, t: 72, h: 74, details: 'Würfelregal hochkant an der linken Wand, 2 × 4 Fächer mit Stoffkisten, Brettspielen und Kuscheltieren' },
    { id: 'strassenteppich', name: 'Straßenteppich', art: 'flach', x: 95, z: 100, b: 110, t: 100, h: 1, details: 'Spielteppich mit aufgedruckter Stadt, Straßen und Zebrastreifen; darauf die Haarnadeln der Kartbahn' },
    { id: 'spielplatte', name: 'Spielplatte', art: 'tisch', x: 85, z: 228, b: 128, t: 92, h: 27, details: 'Große Bauplatte 256 × 184 cm auf Holzböcken (55 cm), obendrauf das Bauklotz-Stadion; darunter fährt die Kartbahn im Tunnel' },
    { id: 'burg', name: 'Bauklotz-Burg', art: 'block', x: 85, z: 228, b: 40, t: 22, h: 47, details: 'Burg aus Holzbauklötzen mitten im Stadion, steht auf der Spielplatte (40 cm hoch über der Platte), Türme mit Fähnchen' },
    { id: 'truhe', name: 'Spielzeugtruhe', art: 'block', x: 190, z: 193, b: 30, t: 30, h: 27, details: 'Holztruhe 60 × 60 cm, Deckel zu, bemalt mit Sternen; der Hochbett-Express fährt über den Deckel' },
    { id: 'puzzlematte', name: 'Puzzlematte', art: 'flach', x: 270, z: 150, b: 120, t: 120, h: 1, details: 'Schaumstoff-Puzzlematte 4 × 4 Teile in Rot, Gelb, Blau, Grün; das Feld des Grand Prix' },
    { id: 'trampolin', name: 'Trampolin', art: 'block', x: 250, z: 263, b: 42, t: 42, h: 12, details: 'Rundes Kindertrampolin Ø 85 cm, blaues Sprungtuch, gepolsterter Rand; Haltegriff abgebaut' },
    { id: 'sitzsack', name: 'Sitzsack', art: 'block', x: 300, z: 255, b: 20, t: 20, h: 20, details: 'Knautschiger orangefarbener Sitzsack zwischen Trampolin und Bällebad' },
    { id: 'kiste', name: 'Bausteinkiste', art: 'block', x: 205, z: 291, b: 30, t: 14, h: 15, details: 'Offene Kiste voller Holzbauklötze an der unteren Wand, ein paar Klötze liegen daneben' },
    { id: 'hochbett', name: 'Hochbett', art: 'tisch', x: 351, z: 66, b: 46, t: 104, h: 50, details: 'Halbhohes Hochbett 90 × 200 cm, Liegefläche mit Matratze 100 cm hoch, Rausfallschutz, Bettdecke mit Autos; darunter die Spielecke' },
    { id: 'leiter', name: 'Leiter', art: 'block', x: 326, z: 25, b: 4, t: 14, h: 50, details: 'Sprossenleiter an der Stirnseite des Hochbetts' },
    { id: 'spieltisch', name: 'Kinderspieltisch', art: 'tisch', x: 351, z: 80, b: 40, t: 60, h: 27, details: 'Kleiner Spieltisch 80 × 120 cm, 55 cm hoch, steht unter dem Hochbett; darauf die Haarnadel des Grand Prix' },
    { id: 'hocker1', name: 'Hocker', art: 'block', x: 365, z: 28, b: 14, t: 14, h: 15, details: 'Pilzhocker, rot mit weißen Punkten, unter dem Hochbett' },
    { id: 'hocker2', name: 'Hocker', art: 'block', x: 364, z: 130, b: 14, t: 14, h: 15, details: 'Pilzhocker, gelb, neben der Rutsche' },
    { id: 'rutsche', name: 'Rutsche', art: 'flach', x: 344, z: 149, b: 18, t: 62, h: 1, details: 'Kunststoffrutsche vom Hochbett: oben 50 hoch, unten 13 am Rand des Bällebads (im Plan flach, weil die Strecke darauf fährt)' },
    { id: 'baellebad', name: 'Bällebad', art: 'block', x: 349, z: 222, b: 48, t: 46, h: 12, details: 'Faltbares Bällebad 95 × 90 cm, Polsterrand 24 cm, randvoll mit bunten Bällen; die Strecke führt auf einem Steg darüber' },
  ],
  strecken: [
    // 1: das Oval aus Fernlenker 2.0, unverändert, jetzt auf der Spielplatte
    { id: 'stadion', name: 'Bauklotz-Stadion', art: 'oval', text: 'Das eckige Stadion aus Bauklötzen: Schanze, Würfel im Weg, Tunnel durch die Tribüne', breite: 11, mitte: 'stadion',
      vorbild: 'Oval aus Fernlenker 2.0 (unverändert)',
      start: { x: 82, z: 192, richtung: 0, hoehe: 27 },
      befehle: [['g', 30], ['K'], ['g', 6], ['k', 90, 20], ['g', 20], ['s', 18, 1.8], ['g', 6], ['k', 90, 20], ['g', 24], ['B'], ['g', 26], ['O', 1], ['g', 16], ['k', 90, 20], ['g', 20], ['k', 90, 20], ['g', 4], ['T'], ['g', 14], ['T'], ['g', 10]] },

    // 2: Kartbahn am Boden: lange Gerade, Tunnel unter der Spielplatte, Schikane, zwei Haarnadeln auf dem Straßenteppich, Tunnel unter dem Schreibtisch
    { id: 'teppichkart', name: 'Teppich-Kartbahn', art: 'kart', text: 'Flach und verwinkelt: unter dem Stadion durch, Haarnadeln auf dem Straßenteppich und ein Tunnel unter dem Schreibtisch', breite: 10,
      vorbild: 'Kartbahn Kerpen (Erftlandring): lange Gerade, enge Haarnadeln, Schikane',
      start: { x: 168, z: 105, richtung: 90, hoehe: 0 },
      befehle: [['g', 40], ['B'], ['g', 70], ['K'], ['g', 40], ['k', 90, 14], ['T'], ['g', 80.16], ['k', 90, 14], ['g', 73], ['T'], ['g', 20],
        ['k', -30, 12], ['O', 1], ['k', 60, 12], ['k', -30, 12], ['g', 73.5], ['k', 180, 10], ['g', 30], ['K'], ['g', 40], ['k', -180, 10], ['g', 40], ['O', -1], ['g', 46],
        ['k', 90, 14], ['T'], ['g', 40], ['k', 90, 14], ['T'], ['g', 56.57]] },

    // 3: Grand Prix auf der Puzzlematte und unter dem Hochbett
    { id: 'puzzlegp', name: 'Puzzle-Grand-Prix', art: 'gp', text: 'Haarnadel, dann die Eau-Rouge-Steigung hinauf, Haarnadel auf dem Spieltisch unterm Hochbett und unter der eigenen Brücke zurück', breite: 10,
      vorbild: 'Spa-Francorchamps: La Source, Eau Rouge/Raidillon, Kemmel-Gerade, Les Combes, Bruxelles, Pouhon, Bus-Stop',
      start: { x: 235, z: 232, richtung: 0, hoehe: 0 },
      befehle: [['g', 20], ['K'], ['g', 30], ['k', -180, 10], ['g', 15], ['w', 90, 15, 4], ['w', -25, 30, 7], ['w', 25, 30, 10], ['p', 70, 27], ['B'], ['g', 30],
        ['k', 90, 12], ['g', 40], ['K'], ['g', 52], ['k', 180, 10], ['g', 27], ['w', -45, 25, 20], ['g', 10], ['w', -45, 25, 12], ['p', 25, 0], ['k', 90, 15], ['g', 4],
        ['k', -30, 12], ['O', -1], ['k', 60, 12], ['k', -30, 12], ['T'], ['g', 21.21], ['T'], ['k', -90, 15], ['g', 50.27], ['k', -90, 15], ['g', 5]] },

    // 4: Bergstrecke vom Schreibtisch: Karussell um die Murmelbahn, Sprung, Abfahrt, Anstieg am Regal
    { id: 'murmelberg', name: 'Murmelberg', art: 'berg', text: 'Vom Schreibtisch im Karussell um die Murmelbahn hinauf, Sprung und steile Abfahrt, dann am Regal entlang wieder hoch', breite: 10,
      vorbild: 'Nürburgring-Nordschleife: Karussell, Hohe Acht, Flugplatz, Fuchsröhre, Adenauer Forst, Kesselchen',
      start: { x: 70, z: 30, richtung: 0, hoehe: 37 },
      befehle: [['g', 30], ['K'], ['g', 48], ['w', 180, 24, 15], ['k', -90, 15], ['s', 19.97, 4], ['w', -15, 30, 9], ['w', 15, 30, 3], ['p', 20, -7], ['k', 90, 15],
        ['g', 13.62], ['k', -30, 12], ['O', 1], ['k', 60, 12], ['k', -30, 12], ['p', 40.93, -25], ['w', 90, 15, -21], ['p', 34, -16], ['K'], ['w', 20, 30, -14], ['w', -20, 30, -12], ['p', 49, 0], ['k', 90, 15], ['B'], ['g', 25]] },

    // 5: Sonderstrecke: übers Trampolin, die Truhe hinauf aufs Hochbett, die Rutsche hinunter und übers Bällebad
    { id: 'hochbettexpress', name: 'Hochbett-Express', art: 'sonder', text: 'Übers Trampolin, den Berg hinauf aufs Hochbett, die Rutsche hinunter und auf dem Steg übers Bällebad', breite: 10, trampolin: true, baelle: true,
      vorbild: 'Mount Panorama Bathurst: Mountain Straight, The Cutting, Skyline, The Esses, The Dipper, Conrod Straight, The Chase',
      start: { x: 326, z: 276, richtung: 180, hoehe: 0 },
      befehle: [['g', 4], ['K'], ['p', 48, 12], ['h', 16, 3], ['h', 16, 3], ['g', 35], ['w', 90, 16, 16], ['p', 50, 27], ['g', 34], ['p', 50, 36],
        ['w', 30, 25, 39], ['w', -60, 25, 45], ['w', 30, 25, 48], ['p', 20, 50], ['k', 90, 15], ['g', 30], ['h', 24, 3], ['K'], ['g', 69], ['k', 90, 15], ['g', 18.19],
        ['k', -25, 20], ['k', 50, 20], ['k', -25, 20], ['g', 10], ['p', 62, 13], ['g', 16], ['g', 52], ['p', 14, 0], ['k', 90, 14], ['B'], ['g', 4]] },
  ],
};
