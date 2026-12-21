// Fernlenker 3.0: Die Küche. Eine große Wohnküche, in der alle fünf Strecken gleichzeitig stehen.
// Maßstab 1 Einheit = 2 cm. x nach rechts, z nach unten im Plan, oben (z = 0) die Wand mit Fenster und Tür.
// Aufbau in Ebenen: Fliesenboden (Oval, Kartbahn), Stühle und Bank (23), Esstisch (37), Kühlfach (30),
// Arbeitsplatten und Kücheninsel (44). Die Strecken liegen teils übereinander: Der Grand Prix fährt als
// Hochbahn über Oval und Kartbahn, die Bergstrecke kreuzt sich selbst, der Kühlschrank-Kurs fährt über seine eigene Ausfahrt.
export default {
  id: 'kueche', name: 'Küche', groesse: [380, 300], decke: 125,
  stimmung: 'Morgensonne durchs Fenster über der Spüle, weiße Fliesen mit grauen Fugen, Eichen-Arbeitsplatten, es riecht nach Kaffee. Tür oben rechts (x 300–345).',
  moebel: [
    // Küchenzeile in L-Form an der Fensterwand und der linken Wand
    { id: 'zeile_oben', name: 'Arbeitsplatte Fensterseite', art: 'block', x: 106, z: 16, b: 212, t: 32, h: 44, details: 'Unterschränke weiß, Eichenplatte; Spüle unterm Fenster, Wasserkocher, Schneidebrett, Kaffeemaschine' },
    { id: 'spuele', name: 'Spüle', art: 'block', x: 112, z: 16, b: 30, t: 22, h: 44, details: 'Edelstahlbecken in die Platte eingelassen (Rand h 44, Becken 10 tief), Wasserhahn hinten an der Wand' },
    { id: 'fensterbank', name: 'Fensterbank', art: 'block', x: 112, z: 3, b: 70, t: 6, h: 52, details: 'Fensterbank hinter der Spüle mit Kräutertöpfen (Basilikum, Schnittlauch), Fenster darüber bis h 110' },
    { id: 'zeile_links', name: 'Arbeitsplatte Kochseite', art: 'block', x: 16, z: 107, b: 32, t: 150, h: 44, details: 'Kochfeld mit zwei Töpfen bei z 95, Backofen darunter, Hängeschränke darüber (Unterkante h 72)' },
    { id: 'kuehlschrank', name: 'Kühlschrank', art: 'tisch', x: 233, z: 18, b: 46, t: 36, h: 92, details: 'French-Door-Kühlschrank 92 × 72 cm, beide Türen offen; Seitenwände und Rückwand, innen Glasböden bei h 15 / 30 / 46 / 62 / 78' },
    { id: 'kuehlfach', name: 'Kühlfach', art: 'tisch', x: 233, z: 19, b: 42, t: 32, h: 30, details: 'Glasboden in h 30, darauf fährt der Kühlschrank-Kurs (Joghurtbecher, Butter, Milch als Bande)' },
    { id: 'insel', name: 'Kücheninsel', art: 'block', x: 115, z: 88, b: 84, t: 34, h: 44, details: 'schmale Insel 168 × 68 cm, Eichenplatte, Obstschale und Brotkasten an den Enden' },
    { id: 'hochschrank', name: 'Vorratsschrank', art: 'block', x: 16, z: 266, b: 32, t: 64, h: 105, details: 'Hochschrank mit Vorräten, Besen daneben' },
    // Essplatz
    { id: 'esstisch', name: 'Esstisch', art: 'tisch', x: 295, z: 175, b: 90, t: 48, h: 37, details: 'Eichentisch 180 × 96 cm auf vier Beinen, Tischläufer, Kerze' },
    { id: 'bank', name: 'Sitzbank', art: 'block', x: 300, z: 217, b: 80, t: 22, h: 23, details: 'Bank ohne Lehne an der Tischseite, Sitzkissen' },
    { id: 'stuhl1', name: 'Stuhl', art: 'block', x: 275, z: 133, b: 22, t: 22, h: 23, details: 'Holzstuhl, Sitz h 23' },
    { id: 'lehne1', name: 'Lehne', art: 'block', x: 275, z: 120, b: 22, t: 3, h: 45, details: 'Stuhllehne' },
    { id: 'stuhl2', name: 'Stuhl', art: 'block', x: 325, z: 133, b: 22, t: 22, h: 23, details: 'Holzstuhl, Sitz h 23' },
    { id: 'lehne2', name: 'Lehne', art: 'block', x: 325, z: 120, b: 22, t: 3, h: 45, details: 'Stuhllehne' },
    { id: 'regal', name: 'Offenes Wandregal', art: 'tisch', x: 372, z: 175, b: 16, t: 90, h: 80, details: 'zwei Bretter an der Wand (h 62 und h 80): Gläser, Kochbücher, Gewürze' },
  ],
  strecken: [
    {
      id: 'inseloval', name: 'Kücheninsel-Oval', art: 'oval',
      text: 'Ein Ei rund um die Kücheninsel: Schneidebrett-Buckel und zwei Tassen im Weg',
      vorbild: 'Fernlenker 2.0',
      breite: 11, mitte: 'kuecheninsel',
      start: { x: 100, z: 62, richtung: 0, hoehe: 0 },
      befehle: [['g', 24], ['O', 1], ['g', 24], ['K'], ['g', 6], ['k', 170, 22], ['g', 10], ['B'], ['h', 20, 1.4], ['g', 20], ['O', -1], ['g', 10], ['K'], ['g', 4], ['T'], ['k', 190, 32], ['T'], ['g', 16]],
    },
    {
      id: 'arbeitsplatte', name: 'Arbeitsplatten-GP', art: 'gp',
      text: 'Grand Prix in Hüfthöhe: übers Spülbecken springen, am Herd vorbei, die Eau Rouge hinab und über die Kücheninsel, Reis, Zucker und Mehl als Kiesbett',
      vorbild: 'Spa-Francorchamps (La Source, Eau Rouge/Raidillon, Kemmel, Les Combes, Malmedy, Pouhon, Stavelot, Bus Stop)',
      breite: 10,
      start: { x: 172, z: 19, richtung: 180, hoehe: 44 },
      befehle: [
        ['g', 16], ['K'], ['g', 10], ['s', 22, 3], ['g', 12], ['O', 1], ['g', 79],   // Start und Spülbecken-Sprung
        ['k', -90, 14],                                                                 // La Source
        ['g', 20], ['O', -1], ['g', 30], ['T'], ['g', 30], ['T'], ['K'], ['g', 20], ['O', 1], ['g', 30], ['B'], ['g', 22], // am Herd vorbei, durch die Küchenrolle
        ['p', 12, -12], ['k', -90, 14], ['p', 48, 0],                                    // Eau Rouge und Raidillon
        ['B'], ['g', 10], ['K'], ['k', 90, 11], ['k', -90, 11], ['g', 10],               // Kemmel, Les Combes (rechts-links)
        ['k', -90, 11], ['k', 90, 11], ['g', 30],                                        // Malmedy (links-rechts)
        ['Z', 30], ['k', -90, 16],                                                             // Pouhon, außen Reis als Kiesbett
        ['g', 30], ['h', 24, 4], ['g', 36], ['Z', 26], ['k', -90, 14],                              // Kuppe, Stavelot mit Zucker-Kiesbett
        ['g', 20], ['K'], ['g', 40], ['O', -1], ['g', 30], ['Z', 70], ['k', 180, 22],               // über die Insel, Kehre mit Mehl-Kiesbett
        ['g', 20], ['k', -15, 40], ['k', 15, 40], ['g', 10], ['K'],                      // Blanchimont
        ['k', 90, 11], ['k', -180, 11], ['k', 90, 11], ['g', 7],                         // Bus Stop
        ['k', -180, 12.5], ['g', 17],
      ],
    },
    {
      id: 'fliesenkart', name: 'Fliesen-Kartbahn', art: 'kart',
      text: 'Verwinkelte Kartbahn auf den Bodenfliesen: Haken an Haken, zwei Kehren und eine Brücke über die eigene Bahn',
      vorbild: 'Kartbahn Kerpen (Erftlandring), als Acht mit Brücke wie in Suzuka',
      breite: 10,
      start: { x: 66, z: 274, richtung: 0, hoehe: 0 },
      befehle: [
        ['g', 33], ['K'], ['g', 74],                                  // Start und Ziel an der Fußleiste
        ['Z', 30], ['k', -90, 16],                                               // Kurve 1 mit Reis-Kiesbett
        ['g', 10], ['k', -90, 10], ['k', 90, 10], ['g', 6], ['k', 90, 10], ['k', -90, 10], ['B'], ['g', 47], // Kerpen-Schikane, unter dem Grand Prix durch
        ['Z', 40], ['k', -180, 12],                                              // Kehre am Oval, außen Kiesbett
        ['g', 20], ['k', 90, 12],
        ['p', 40, 10], ['g', 10], ['p', 40, 0],                       // Brücke über die eigene Bahn
        ['k', 90, 12], ['g', 10], ['k', 90, 12], ['g', 33], ['K'], ['k', 90, 12], // Schleife vorm Herd
        ['g', 40], ['O', 1], ['g', 31],                               // unter der Brücke durch
        ['k', 90, 12], ['g', 29], ['k', -90, 12], ['g', 3], ['k', -90, 11], // Schlangenlinie zurück
      ],
    },
    {
      id: 'esstischberg', name: 'Esstisch-Berg', art: 'berg',
      text: 'Vom Fliesenboden über die Stühle hinauf auf den Esstisch und in Schlangenlinien über die eigene Bahn zurück',
      vorbild: 'Mount Panorama Bathurst (Hell Corner, Mountain Straight, The Cutting, Skyline, The Esses, Forrest’s Elbow, Conrod Straight, The Chase)',
      breite: 10,
      start: { x: 320, z: 264, richtung: 180, hoehe: 0 },
      befehle: [
        ['g', 40], ['K'], ['g', 26],
        ['Z', 25], ['k', 90, 14],                 // Hell Corner mit Zucker-Kiesbett
        ['p', 98, 23],                 // Mountain Straight
        ['k', 90, 12],                 // Griffins Bend
        ['g', 92],                     // über beide Stuhlsitze
        ['w', 180, 18, 37],            // The Cutting: Steilkurve hinauf auf den Tisch
        ['g', 8], ['h', 18, 3], ['k', 90, 10], ['k', -90, 10], ['g', 4], ['k', -90, 10], ['k', 90, 10], ['g', 22], // Skyline: Kuppe und Haken über die Tischplatte
        ['k', -30, 14], ['p', 16, 31], ['k', 30, 14], ['k', -90, 12], ['p', 3, 21], ['g', 3], ['p', 26, 11], // The Esses, The Dipper (Sprung)
        ['k', -90, 12],                // Forrest’s Elbow, über die Mountain Straight
        ['g', 24], ['p', 40, 0], ['k', -25, 16], ['k', 50, 16], ['k', -25, 16], ['g', 20], // Conrod, The Chase
        ['Z', 38], ['k', 90, 10], ['g', 4], ['k', 90, 10], ['g', 15],  // Murray’s Corner
      ],
    },
    {
      id: 'kuehlschrank', name: 'Kühlschrank-Karussell', art: 'sonder',
      text: 'Eiskalt: über den Flugplatz, eineinhalb Runden das Karussell hinauf und auf dem Glasboden durch den offenen Kühlschrank',
      vorbild: 'Nürburgring-Nordschleife (Flugplatz, Schwalbenschwanz, Karussell, Hatzenbach, Pflanzgarten)',
      breite: 10, grip: 0.82, kalt: true,
      start: { x: 262, z: 100, richtung: 0, hoehe: 0 },
      befehle: [
        ['g', 6], ['K'], ['s', 20, 3], ['g', 8], ['Z', 20],          // Flugplatz
        ['k', -90, 10], ['k', 90, 10], ['g', 4], ['k', 90, 10], ['k', -90, 10], // Schwalbenschwanz: Haken links-rechts, rechts-links
        ['w', -540, 18, 30],                               // Karussell, eineinhalb Runden hinauf
        ['g', 16], ['B'], ['k', -90, 10], ['k', 90, 10], ['g', 8], ['k', 90, 10], ['k', -90, 10], ['g', 40], // Hochbahn mit Hatzenbach-Haken zum Kühlschrank
        ['k', 90, 14], ['g', 21.96], ['k', 180, 11], ['g', 10], // durch den Kühlschrank
        ['p', 3, 21], ['g', 16], ['p', 3, 11], ['g', 12], ['p', 3, 0], ['g', 11], ['Z', 26], ['k', -90, 14], ['g', 4], // Pflanzgarten: drei Sprünge hinab, unter der Hochbahn durch
      ],
    },
  ],
};
