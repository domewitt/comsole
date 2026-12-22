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
    { id: 'stuhl1', name: 'Stuhl', art: 'tisch', x: 70, z: 22, b: 22, t: 20, h: 31,
      details: 'Klappstuhl aus Teak, Sitz 46 cm über der Terrasse, Lehne bis h 53 nach Norden (Hausseite)' },
    { id: 'stuhl2', name: 'Stuhl', art: 'tisch', x: 115, z: 19, b: 22, t: 20, h: 31,
      details: 'Klappstuhl aus Teak, Lehne bis h 53 nach Norden' },
    { id: 'stuhl3', name: 'Stuhl', art: 'tisch', x: 75, z: 101, b: 22, t: 20, h: 31,
      details: 'Klappstuhl aus Teak, Lehne bis h 53 nach Süden (Rasenseite), zurückgeschoben' },
    { id: 'stuhl4', name: 'Stuhl', art: 'tisch', x: 117, z: 85, b: 22, t: 20, h: 31,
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
    { id: 'kraeuterspirale', name: 'Kräuterspirale', art: 'block', x: 340, z: 258, b: 16, t: 16, h: 40,
      details: 'Kern der Kräuterspirale aus Natursteinen (80 cm hoch) mit Rosmarin oben; die Bahn ist der Steinweg, der sich zweimal herumwindet' },
    { id: 'teich', name: 'Teich', art: 'flach', x: 119, z: 226, b: 106, t: 26, h: 1, ecken: 13,
      details: 'Folienteich in Stadionform 2,1 × 0,5 m mit Seerosen und Schilfrand; das Teich-Oval rahmt ihn genau ein, die Innenbande ist der Teichrand' },
    { id: 'vogeltraenke', name: 'Vogeltränke', art: 'block', x: 225, z: 175, b: 12, t: 12, h: 30,
      details: 'Vogeltränke aus Stein auf Säule (60 cm), steht in der Rasenmitte zwischen Raidillon und Blanchimont' },
  ],
  strecken: [
    // 1: das Oval, jetzt genau um den Teich herum (Innenbande = Teichrand)
    { id: 'teichoval', name: 'Teich-Oval', art: 'oval',
      text: 'Gehwegplatten genau um den Teich: Holzsteg-Buckel, Tunnel durch die Kehre, Kiesbett in der Ostkehre',
      vorbild: 'Oval aus Fernlenker 2.0, der Teichform angepasst',
      breite: 11, mitte: 'teich',
      start: { x: 79, z: 206, richtung: 0, hoehe: 0 },
      befehle: [['g', 16], ['K'], ['g', 14], ['O', 1], ['g', 20], ['B'], ['g', 30], ['Z', 50], ['k', 180, 20],
        ['g', 10], ['h', 22, 1.6], ['g', 18], ['K'], ['g', 30], ['T'], ['k', 180, 20], ['T']] },

    // 2: Kartbahn auf den Terrassendielen, nur 90°-Ecken, unter dem Gartentisch und den Stühlen durch
    { id: 'terrassenkart', name: 'Terrassen-Kartbahn', art: 'kart',
      text: 'Eckige Drift-Kartbahn auf den Terrassendielen: zwölf 90°-Kurven, Haken unter den Stühlen und ein Labyrinth unter dem Gartentisch',
      vorbild: 'Kartbahn Lonato und Genk (eckige 90°-Folgen, Haken nach dem Start) und Kerpen (enge Kehren)',
      breite: 10,
      start: { x: 34, z: 102, richtung: 0, hoehe: 8 },
      befehle: [['g', 6], ['k', -90, 10], ['g', 2], ['k', 90, 10], ['g', 7], ['k', 90, 10], ['g', 2], ['k', -90, 10],
        ['g', 30], ['h', 20, 1.5], ['g', 14], ['Z', 36], ['g', 16], ['k', -90, 14], ['g', 52], ['k', -90, 14],
        ['g', 20], ['K'], ['k', -90, 10], ['g', 20], ['k', 90, 10], ['g', 24], ['k', 90, 10], ['g', 20], ['k', -90, 10],
        ['g', 44], ['k', -90, 12], ['O', 1], ['B'], ['g', 56], ['k', -90, 12]] },

    // 3: großer Rasenkurs um den Teich, die Kemmel-Gerade ist ein Holzsteg quer über Teich und Oval
    { id: 'rasengp', name: 'Rasen-GP', art: 'gp',
      text: 'Schneller Grand Prix über den Rasen: Eau Rouge hinauf auf den Holzsteg und quer über den Teich',
      vorbild: 'Spa-Francorchamps (La Source, Eau Rouge/Raidillon, Kemmel, Les Combes, Pouhon, Bus Stop)',
      breite: 11,
      start: { x: 50, z: 142, richtung: 0, hoehe: 0 },
      befehle: [['g', 25], ['K'], ['g', 70],
        ['k', 30, 18], ['k', -30, 18], ['w', 90, 22, 7], ['p', 38, 12], ['w', 90, 22, 14],    // Eau Rouge / Raidillon
        ['B'], ['g', 120],                                                       // Kemmel: Steg über den Teich
        ['k', -60, 22], ['k', -120, 28], ['p', 44, 0],                           // Les Combes, bergab
        ['g', 95], ['k', -90, 12], ['g', 8], ['k', 90, 12], ['g', 6], ['k', 90, 12], ['g', 8], ['k', -90, 12], // Malmedy und Rivage
        ['g', 4], ['k', -45, 22], ['k', -45, 22],                                // Pouhon
        ['g', 40], ['K'], ['Z', 18], ['k', -90, 10], ['k', 90, 10], ['g', 50],             // Fagnes / Stavelot
        ['Z', 34], ['k', -90, 18], ['g', 140],                                              // Blanchimont
        ['B'], ['k', 40, 12], ['k', -80, 12], ['k', 40, 12], ['g', 20],          // Bus Stop
        ['k', -180, 10]] },                                                   // La Source

    // 4: zwei Runden die Kräuterspirale hinauf, über das Hochbeet und den Berg hinunter
    { id: 'hochbeetberg', name: 'Hochbeet-Berg', art: 'berg',
      text: 'Zweimal die Kräuterspirale hinauf, eckige Esses über das Hochbeet und mit Sprung die Conrod-Gerade hinunter',
      vorbild: 'Mount Panorama Bathurst (Mountain, Skyline, The Esses, Conrod, The Chase) mit Nordschleifen-Karussell',
      breite: 10,
      start: { x: 300, z: 170, richtung: 90, hoehe: 0 },
      befehle: [['g', 6], ['k', -90, 10], ['g', 2], ['k', 90, 10], ['g', 16], ['Z', 34], ['g', 14],              // The Chase: Haken nach links
        ['k', -90, 14], ['g', 4],                                              // Murray's Corner
        ['K'], ['w', 720, 18, 34],                                             // Kräuterspirale: zweimal herum, 34 hoch
        ['g', 8], ['w', -90, 12, 36],                                          // Mountain: aufs Hochbeet
        ['g', 26], ['k', -90, 10], ['k', 90, 10], ['g', 24], ['k', 90, 10], ['k', -90, 10], // The Esses: zwei Haken über das Beet
        ['g', 30],                                                             // Skyline (eben: gleich danach geht es in die Kurve)
        ['w', -90, 14, 30], ['r', 32, 17], ['w', -90, 14, 9],                 // The Dipper, Forrest's Elbow
        ['p', 30, 0], ['s', 14, 1.5], ['g', 18]] },                           // Conrod mit Sprung

    // 5: Sonderstrecke hoch über der Terrasse: auf dem Gartentisch, eine Acht mit Kreuzung über sich selbst
    { id: 'tischflug', name: 'Gartentisch-Flug', art: 'sonder',
      text: 'Haarnadel auf dem Gartentisch, Sturzflug über die Kartbahn, Spirale um die Regentonne und eine Treppe aus Haken zurück',
      vorbild: 'Suzuka (Acht mit Überführung) und Macau (enge Melco-Haarnadel, Bergab-Passage)',
      breite: 10, auge: 'regentonne',
      start: { x: 130, z: 70, richtung: 180, hoehe: 45 },
      befehle: [['g', 4], ['s', 14, 1.5], ['g', 24], ['K'], ['k', 90, 11], ['g', 2], ['k', 90, 11],    // Tisch: Sprung über die Fuge, Melco-Haarnadel in zwei Ecken
        ['g', 61], ['p', 100, -32],                                             // Sturzflug über die Kartbahn
        ['k', 90, 10], ['k', -90, 10], ['g', 6],                              // Haken zur Regentonne
        ['B'], ['w', -360, 21, 0],                                             // Spirale um die Regentonne, unter sich selbst durch
        ['g', 6], ['k', 90, 14], ['g', 4], ['k', 90, 14], ['g', 28], ['Z', 18],           // Wende vor dem Gerätehaus
        ['k', 90, 10], ['g', 8], ['k', -90, 10], ['g', 16], ['k', -90, 10], ['k', 90, 10], ['g', 16], ['k', 90, 10], ['k', -90, 10], // Treppe über die Terrasse
        ['g', 30.8]] },
  ],
};
