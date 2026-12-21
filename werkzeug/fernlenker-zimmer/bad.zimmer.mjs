// Fernlenker 3.0, Zimmer 5: das Badezimmer. Großes Familienbad, alle fünf Strecken stehen gleichzeitig darin.
// Prüfen und Plan zeichnen: node werkzeug/fernlenker-zimmer/pruefe.mjs bad (Regeln und Maßstab in LIESMICH.md, 1 Einheit = 2 cm).
export default {
  id: 'bad', name: 'Badezimmer', groesse: [360, 280], decke: 125,
  stimmung: 'Familienbad am Morgen: Licht durchs Milchglasfenster über der Wanne, weiße Fliesen mit Wasserperlen, beschlagener Spiegel, Duft nach Shampoo',
  moebel: [
    // x, z = Mitte; b = Breite (x), t = Tiefe (z), h = Höhe der Oberseite. Oben (z = 0) die Fensterwand mit Tür.
    { id: 'wanne', name: 'Badewanne', art: 'block', x: 53, z: 29, b: 90, t: 42, h: 27, details: 'Acryl, 180 × 84 cm, Rand 27; innen Wasser mit Schaumbergen und Quietscheente; der Länge nach liegt ein Wannenbrett auf 27 über dem Wasser, darauf fährt der Wannen-Ring; Milchglasfenster darüber' },
    { id: 'klo', name: 'Klo', art: 'block', x: 150, z: 14, b: 19, t: 28, h: 20, details: 'Wand-WC an der Fensterwand, Deckel zu, Klopapierhalter mit Ersatzrollen, Drückerplatte' },
    { id: 'korb', name: 'Wäschekorb', art: 'block', x: 250, z: 16, b: 24, t: 24, h: 30, details: 'geflochtene Weide mit Deckel, ein Handtuchzipfel hängt heraus; rechts daneben die Tür' },
    { id: 'regal', name: 'Handtuchregal', art: 'block', x: 325, z: 14, b: 50, t: 20, h: 60, details: 'Holzregal, Fächer bei 15, 30 und 45 mit gerollten Handtüchern, oben Körbchen mit Badekugeln' },
    { id: 'waschtisch', name: 'Doppelwaschtisch', art: 'tisch', x: 344, z: 140, b: 28, t: 84, h: 43, details: 'wandhängend, Unterschrank von 15 bis 43, darunter frei; Platte aus Marmor mit zwei Becken, Zahnputzbechern und Seifenspender, großer Spiegel darüber' },
    { id: 'matte2', name: 'Badematte', art: 'flach', x: 312, z: 140, b: 22, t: 50, h: 1, details: 'Hochflor, hellblau, vor dem Waschtisch' },
    { id: 'hocker', name: 'Hocker', art: 'block', x: 292, z: 114, b: 16, t: 16, h: 22, details: 'Holz, darauf ein gefaltetes Handtuch' },
    { id: 'kinderbecken', name: 'Kinder-Waschbecken', art: 'block', x: 215, z: 121, b: 22, t: 18, h: 32, details: 'freistehendes Standwaschbecken auf einer Säule, niedrig für die Kinder; Zahnputzbecher mit Kinderzahnbürsten' },
    { id: 'heizung', name: 'Handtuchheizkörper', art: 'block', x: 4, z: 120, b: 6, t: 34, h: 60, details: 'weiße Leiter an der Wand, ein Badetuch hängt darüber' },
    { id: 'matte1', name: 'Badematte', art: 'flach', x: 53, z: 68, b: 50, t: 24, h: 1, details: 'Baumwolle, vor der Wanne, ein bisschen nass' },
    { id: 'dusche', name: 'Dusche', art: 'flach', x: 40, z: 238, b: 64, t: 68, h: 0.5, details: 'bodengleich, graue Steinfliesen mit Rinne, Glaswand zur Wand hin, Regenbrause; Boden nass und voller Schaum' },
  ],
  strecken: [
    { id: 'waschbeckenoval', name: 'Waschbecken-Oval', art: 'oval', text: 'Ein Dreieck rund um den Waschtisch: Buckel, Shampooflasche im Weg, Tunnel', breite: 11, mitte: 'waschtisch',
      start: { x: 205, z: 85, richtung: 0, hoehe: 0 }, // auf den Fliesen um das Kinder-Waschbecken in der Zimmermitte
      befehle: [['g', 40], ['K'], ['g', 6], ['k', 120, 22], ['g', 30], ['O', 1], ['g', 20], ['B'], ['k', 120, 22], ['g', 20], ['h', 20, 1.4], ['g', 10], ['K'], ['k', 120, 22], ['T'], ['g', 16], ['T'], ['g', 10]] },
    { id: 'fliesenkart', name: 'Fliesen-Kart', art: 'kart', text: 'Nasse Fliesen, Haarnadel an Haarnadel und im Tunnel unter dem Doppelwaschtisch durch', breite: 10, grip: 0.85,
      vorbild: 'Kartbahn Genk: lange Gerade, Spitzkehre und Schlangenlinien im Infield', start: { x: 205, z: 254, richtung: 0, hoehe: 0 },
      befehle: [['g', 30], ['K'], ['g', 50], ['B'], ['g', 30], ['k', -90, 16], ['T'], ['g', 130], ['T'], ['k', -180, 11], ['g', 8], ['h', 16, 1.2], ['g', 15.71], ['k', 90, 12], ['g', 6], ['k', -90, 12], ['g', 6], ['k', 90, 12], ['O', 1], ['g', 28], ['k', -180, 11], ['g', 28], ['k', 180, 12], ['g', 66.86], ['k', -180, 9], ['g', 5]] },
    { id: 'wannenring', name: 'Wannen-Ring', art: 'gp', text: 'Die Rampe hoch auf die Wanne, Absprung auf die Brücke und zweimal unter der eigenen Bahn hindurch', breite: 10, auge: 'ente',
      vorbild: 'Spa-Francorchamps: Raidillon bergauf, Kemmel-Gerade, La Source, Bus-Stop-Schikane', start: { x: 32, z: 29, richtung: 0, hoehe: 27 },
      befehle: [['g', 48], ['B'], ['g', 24], ['p', 6, -12], ['k', 90, 16], ['g', 36], ['p', 44, -27], ['K'], ['k', 180, 12], ['g', 33], ['k', 90, 12], ['g', 22], ['k', -180, 12], ['g', 75.95], ['k', -90, 12],
        ['g', 20], ['k', -30, 14], ['k', 60, 14], ['k', -30, 14], ['g', 6], ['s', 18, 2.5], ['g', 20], ['k', 180, 14], ['p', 107, 0], ['g', 12], ['k', 90, 12]] },
    { id: 'waschtischberg', name: 'Waschtisch-Berg', art: 'berg', text: 'Die Spirale hoch auf den Doppelwaschtisch, über die Kuppe vorm Spiegel, Sprung in die Senke und auf Stelzen übers Oval zurück', breite: 10,
      vorbild: 'Mount Panorama Bathurst: Mountain Straight, Skyline, The Dipper, Conrod mit The Chase', start: { x: 190, z: 35, richtung: 0, hoehe: 0 },
      befehle: [['g', 10], ['p', 70, 18], ['w', 360, 22, 30], ['g', 44], ['w', 90, 28, 38], ['p', 22, 43], ['g', 20], ['h', 24, 3], ['K'], ['g', 34], ['k', 90, 11], ['g', 8], ['p', 6, 31], ['w', -40, 20, 27], ['w', 80, 20, 21], ['w', -40, 20, 17],
        ['g', 76.51], ['k', 90, 14], ['B'], ['g', 20], ['k', -35, 18], ['k', 70, 18], ['k', -35, 18], ['g', 20.65], ['p', 28, 0], ['k', 90, 15]] },
    { id: 'duschacht', name: 'Dusch-Acht', art: 'sonder', text: 'Eine Acht durch die nasse Dusche: Schaum, Seifenschanze und eine Brücke aus Shampooflaschen quer über die Kartbahn', breite: 10, grip: 0.75, schaum: true, kreuz: 'shampoo',
      vorbild: 'Suzuka: Acht mit Kreuzungsbrücke, S-Kurven, Degner, Spoon', start: { x: 125, z: 238, richtung: -45, hoehe: 0 },
      befehle: [['g', 6], ['p', 38, 9.5], ['k', 45, 30], ['K'], ['g', 10], ['k', -20, 25], ['k', 40, 25], ['k', -20, 25], ['g', 20], ['B'], ['k', 90, 16], ['g', 32.26], ['k', 90, 16], ['g', 79.39], ['k', 45, 30], ['g', 16],
        ['g', 14], ['p', 36, 0], ['k', -45, 30], ['g', 10], ['k', -90, 16], ['s', 18, 2.5], ['g', 2], ['k', -45, 14], ['g', 8], ['k', -45, 14], ['g', 30], ['k', -45, 30], ['g', 10]] },
  ],
};
