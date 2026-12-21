// Fernlenker 3.0 · Zimmer GARTEN: ein Stück Garten hinterm Haus, ohne Wände und Decke.
// Maßstab 1 Einheit = 2 cm. Oben im Plan (z = 0) steht das Haus, davor die Holzterrasse.
// Prüfen: node werkzeug/fernlenker-zimmer/pruefe.mjs garten
export default {
  id: 'garten', name: 'Garten', groesse: [380, 300], decke: 400,
  stimmung: 'Später Sommernachmittag: tiefe Sonne von links, frisch gemähter Rasen, Holzdielen warm, Seerosen auf dem Teich, Hummeln über den Kräutern',
  moebel: [
    // x, z = Mitte; b = Breite (x), t = Tiefe (z), h = Höhe der Oberseite
    { id: 'terrasse', name: 'Terrasse', art: 'block', x: 117, z: 62, b: 210, t: 100, h: 8,
      details: 'Holzdeck aus Lärchendielen (4,2 × 2 m), 16 cm über dem Rasen, Dielen in x-Richtung, Stufenkante vorne' },
    { id: 'tisch', name: 'Gartentisch', art: 'tisch', x: 95, z: 55, b: 80, t: 45, h: 45,
      details: 'Teakholztisch 160 × 90 cm, 75 cm hoch, steht auf der Terrasse; Lattenplatte mit Fugen, vier Vierkantbeine an den Ecken' },
    { id: 'stuhl1', name: 'Stuhl', art: 'tisch', x: 75, z: 19, b: 22, t: 20, h: 31,
      details: 'Klappstuhl aus Teak, Sitz 46 cm über der Terrasse, Lehne bis h 53 nach Norden (Hausseite)' },
    { id: 'stuhl2', name: 'Stuhl', art: 'tisch', x: 117, z: 19, b: 22, t: 20, h: 31,
      details: 'Klappstuhl aus Teak, Lehne bis h 53 nach Norden' },
    { id: 'stuhl3', name: 'Stuhl', art: 'tisch', x: 75, z: 92, b: 22, t: 20, h: 31,
      details: 'Klappstuhl aus Teak, Lehne bis h 53 nach Süden (Rasenseite), zurückgeschoben' },
    { id: 'stuhl4', name: 'Stuhl', art: 'tisch', x: 117, z: 92, b: 22, t: 20, h: 31,
      details: 'Klappstuhl aus Teak, Lehne bis h 53 nach Süden' },
    { id: 'kuebel', name: 'Kübel', art: 'block', x: 211, z: 22, b: 20, t: 20, h: 32,
      details: 'Terrakotta-Kübel (40 cm) mit Oleander auf der Terrassenecke, Pflanze ragt bis h 80' },
    { id: 'regentonne', name: 'Regentonne', art: 'block', x: 275, z: 41, b: 18, t: 18, h: 42,
      details: 'grüne Regentonne 100 l (Ø 36 cm, 84 cm hoch) mit Deckel, Fallrohr vom Gerätehaus' },
    { id: 'haus', name: 'Gerätehaus', art: 'block', x: 340, z: 45, b: 70, t: 62, h: 110,
      details: 'Holz-Gerätehaus 1,4 × 1,25 m, Satteldach bis h 125, Tür nach Süden, Rechen und Spaten lehnen daneben' },
    { id: 'plattenweg', name: 'Plattenweg', art: 'flach', x: 262, z: 104, b: 80, t: 14, h: 1,
      details: 'Gehwegplatten 30 × 30 cm in Splitt, von der Terrassenstufe zur Gerätehaus-Tür' },
    { id: 'hochbeet', name: 'Hochbeet', art: 'block', x: 350, z: 162, b: 40, t: 106, h: 36,
      details: 'Hochbeet aus Lärchenbohlen 2,1 × 0,8 m, 72 cm hoch, oben Erde mit Salat, Kohlrabi und Ringelblumen' },
    { id: 'kraeuterspirale', name: 'Kräuterspirale', art: 'block', x: 318, z: 252, b: 16, t: 16, h: 40,
      details: 'Kern der Kräuterspirale aus Natursteinen (80 cm hoch) mit Rosmarin oben; die Bahn ist der Steinweg, der sich zweimal herumwindet' },
    { id: 'komposter', name: 'Komposter', art: 'block', x: 360, z: 272, b: 24, t: 24, h: 40,
      details: 'Holz-Komposter 50 × 50 cm, 80 cm hoch, oben offen' },
    { id: 'teich', name: 'Teich', art: 'flach', x: 119, z: 226, b: 100, t: 30, h: 1,
      details: 'Folienteich 2 × 0,6 m mit Seerosen und Schilfrand, rundum Gehwegplatten (das Teich-Oval)' },
    { id: 'vogeltraenke', name: 'Vogeltränke', art: 'block', x: 251, z: 205, b: 12, t: 12, h: 30,
      details: 'Vogeltränke aus Stein auf Säule (60 cm), steht in der Rasenmitte zwischen Eau Rouge und Fagnes' },
  ],
  strecken: [
    // 1: das Oval aus Fernlenker 2.0, unverändert, jetzt rund um den Teich
    { id: 'teichoval', name: 'Teich-Oval', art: 'oval',
      text: 'Gehwegplatten rund um den Teich: Holzsteg-Buckel, Blumentopf im Weg, Tunnel durch die Kehre',
      vorbild: 'Fernlenker 2.0 (unverändert)',
      breite: 11, mitte: 'teich',
      start: { x: 95, z: 195, richtung: 0, hoehe: 0 },
      befehle: [['g', 30], ['O', 1], ['g', 20], ['K'], ['g', 6], ['k', 180, 26], ['g', 8], ['B'], ['h', 22, 1.6], ['g', 6], ['k', -35, 30], ['k', 70, 30], ['k', -35, 30], ['g', 10], ['K'], ['g', 4], ['T'], ['k', 180, 26], ['T'], ['g', 20]] },

    // 2: Kartbahn auf den Terrassendielen, zweimal unter dem Gartentisch und den Stühlen durch
    { id: 'terrassenkart', name: 'Terrassen-Kartbahn', art: 'kart',
      text: 'Verwinkelte Kartbahn auf den Terrassendielen: Haarnadeln, Schikane und zweimal unter Tisch und Stühlen durch',
      vorbild: 'Kartbahn Genk (Haarnadel-Tasche, Schikane auf der Gegengeraden) und Kerpen (enge Kehren)',
      breite: 10,
      start: { x: 50, z: 100, richtung: 0, hoehe: 8 },
      befehle: [['g', 32.05], ['B'], ['h', 20, 1.5], ['g', 60], ['k', -90, 14], ['g', 5.98], ['k', -90, 12], ['g', 20], ['k', 180, 10], ['g', 20], ['k', -90, 12], ['k', -90, 14],
        ['g', 30], ['K'], ['k', -30, 15], ['k', 60, 15], ['k', -30, 15], ['g', 62], ['k', -90, 12], ['g', 10], ['k', -90, 12], ['g', 62], ['k', 180, 11], ['g', 20], ['O', 1], ['g', 32], ['k', -90, 11], ['k', -90, 11]] },

    // 3: großer Rasenkurs um den Teich, die Kemmel-Gerade ist ein Holzsteg quer über Teich und Oval
    { id: 'rasengp', name: 'Rasen-GP', art: 'gp',
      text: 'Schneller Grand Prix über den Rasen: Eau Rouge hinauf auf den Holzsteg und quer über den Teich',
      vorbild: 'Spa-Francorchamps (La Source, Eau Rouge/Raidillon, Kemmel, Les Combes, Pouhon, Bus Stop)',
      breite: 11,
      start: { x: 50, z: 142, richtung: 0, hoehe: 0 },
      befehle: [['g', 30], ['K'], ['g', 100],
        ['k', 40, 26], ['k', -25, 20], ['w', 85, 34, 8], ['w', 80, 34, 14],   // Eau Rouge / Raidillon
        ['B'], ['g', 145],                                                    // Kemmel: Steg über den Teich
        ['k', -60, 22], ['k', -120, 32], ['p', 44, 0],                        // Les Combes, bergab
        ['g', 40], ['k', -30, 16], ['k', 60, 16], ['k', -30, 16], ['g', 70],  // Malmedy-Schikane
        ['k', -45, 24], ['k', -45, 24],                                       // Pouhon
        ['g', 30], ['K'], ['k', 25, 20], ['k', -50, 20], ['k', 25, 20], ['g', 50.18], // Fagnes
        ['k', -90, 18], ['g', 150.37],                                        // Blanchimont
        ['B'], ['k', 40, 12], ['k', -80, 12], ['k', 40, 12], ['g', 20],       // Bus Stop
        ['k', -180, 10]] },                                                   // La Source

    // 4: zwei Runden die Kräuterspirale hinauf, über das Hochbeet und den Berg hinunter
    { id: 'hochbeetberg', name: 'Hochbeet-Berg', art: 'berg',
      text: 'Zweimal die Kräuterspirale hinauf, Esses über das Hochbeet und mit Sprung die Conrod-Gerade hinunter',
      vorbild: 'Mount Panorama Bathurst (Mountain, Skyline, The Esses, Conrod, The Chase) mit Nordschleifen-Karussell',
      breite: 10,
      start: { x: 300, z: 170, richtung: 90, hoehe: 0 },
      befehle: [['g', 15], ['k', -25, 15], ['k', 50, 15], ['k', -25, 15], ['g', 10],  // The Chase
        ['k', -90, 14], ['g', 4],                                              // Murray's Corner
        ['K'], ['w', 720, 18, 34],                                             // Kräuterspirale: zweimal herum, 34 hoch
        ['g', 18], ['w', -90, 12, 36],                                         // aufs Hochbeet
        ['g', 10], ['k', -20, 20], ['k', 40, 20], ['k', -20, 20], ['g', 10], ['k', 20, 20], ['k', -40, 20], ['k', 20, 20], // The Esses
        ['B'], ['g', 16], ['h', 20, 2], ['g', 10],                             // Skyline-Kuppe
        ['w', -90, 14, 30], ['p', 20, 24], ['w', -90, 14, 16],                 // The Dipper, Forrest's Elbow
        ['p', 40, 0], ['s', 18, 3], ['g', 10.38]] },                           // Conrod mit Sprung

    // 5: Sonderstrecke hoch über der Terrasse: auf dem Gartentisch, eine Acht mit Kreuzung über sich selbst
    { id: 'tischflug', name: 'Gartentisch-Flug', art: 'sonder',
      text: 'Haarnadel auf dem Gartentisch, Sturzflug über die Kartbahn und die Spirale um die Regentonne wieder hinauf',
      vorbild: 'Suzuka (Acht mit Überführung) und Macau (enge Melco-Haarnadel, Bergab-Passage)',
      breite: 10, auge: 'regentonne',
      start: { x: 130, z: 70, richtung: 180, hoehe: 45 },
      befehle: [['g', 20], ['s', 16, 3], ['g', 14], ['K'], ['k', 180, 12],       // Tisch: Sprung über die Fuge, Melco-Haarnadel
        ['g', 58], ['p', 90, -32],                                             // Sturzflug über die Kartbahn
        ['k', 30, 30], ['g', 16], ['k', -30, 30], ['g', 6],
        ['B'], ['w', -360, 21, 0],                                             // Spirale um die Regentonne, unter sich selbst durch
        ['g', 6], ['k', 180, 14], ['g', 20], ['k', 45, 24], ['g', 8.44], ['k', -45, 24], ['g', 93.94]] },
  ],
};
