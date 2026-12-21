// Fernlenker 3.0, Zimmer 5: das Badezimmer. Großes Familienbad, alle fünf Strecken stehen gleichzeitig darin.
// Prüfen und Plan zeichnen: node werkzeug/fernlenker-zimmer/pruefe.mjs bad (Regeln und Maßstab in LIESMICH.md, 1 Einheit = 2 cm).
export default {
  id: 'bad', name: 'Badezimmer', groesse: [380, 300], decke: 125,
  stimmung: 'Familienbad am Morgen: Licht durchs Milchglasfenster über der Wanne, weiße Fliesen mit Wasserperlen, beschlagener Spiegel, Duft nach Shampoo',
  moebel: [
    // x, z = Mitte; b = Breite (x), t = Tiefe (z), h = Höhe der Oberseite. Oben (z = 0) die Fensterwand mit Tür.
    { id: 'wanne', name: 'Badewanne', art: 'block', x: 73, z: 53, b: 130, t: 90, h: 27, details: '' },
    { id: 'klo', name: 'Klo', art: 'block', x: 165, z: 14, b: 19, t: 28, h: 20, details: '' },
    { id: 'korb', name: 'Wäschekorb', art: 'block', x: 268, z: 16, b: 24, t: 24, h: 30, details: '' },
    { id: 'regal', name: 'Handtuchregal', art: 'block', x: 345, z: 14, b: 50, t: 20, h: 60, details: '' },
    { id: 'waschtisch', name: 'Doppelwaschtisch', art: 'tisch', x: 364, z: 150, b: 28, t: 84, h: 43, details: '' },
    { id: 'hocker', name: 'Hocker', art: 'block', x: 300, z: 110, b: 16, t: 16, h: 22, details: '' },
    { id: 'heizung', name: 'Handtuchheizkörper', art: 'block', x: 4, z: 160, b: 6, t: 34, h: 60, details: '' },
    { id: 'dusche', name: 'Dusche', art: 'flach', x: 40, z: 258, b: 64, t: 68, h: 0.5, details: '' },
  ],
  strecken: [
    { id: 'wannenrandoval', name: 'Wannenrand-Oval', art: 'oval', breite: 11, start: { x: 36, z: 22, richtung: 0, hoehe: 27 },
      befehle: [['g', 20], ['K'], ['g', 20], ['O', 1], ['g', 34], ['k', 90, 14], ['g', 14], ['B'], ['g', 20], ['k', 90, 14], ['g', 30], ['h', 20, 1.4], ['g', 24], ['K'], ['k', 90, 14], ['T'], ['g', 34], ['T'], ['k', 90, 14]] },
    { id: 'fliesenkart', name: 'Fliesen-Kart', art: 'kart', breite: 10, start: { x: 190, z: 280, richtung: 0, hoehe: 0 },
      befehle: [['g', 40], ['K'], ['g', 40], ['B'], ['g', 70], ['k', -90, 16], ['T'], ['g', 153.43], ['T'], ['k', -180, 10], ['g', 10],
        ['k', 90, 10], ['g', 6], ['k', -90, 10], ['g', 6], ['k', 90, 10], ['g', 6], ['k', -90, 10], ['g', 6], ['k', 90, 10], ['g', 6], ['k', -90, 10], ['g', 6],
        ['k', 90, 11], ['g', 40], ['k', -180, 11], ['O', 1], ['g', 90], ['k', 180, 12], ['g', 111.66], ['k', -180, 12], ['g', 5]] },
    { id: 'wannenring', name: 'Wannen-Ring', art: 'gp', breite: 10, start: { x: 40, z: 115, richtung: 0, hoehe: 10 },
      befehle: [['g', 20], ['B'], ['p', 40, -10], ['g', 108.13], ['k', 90, 11], ['g', 13], ['k', 90, 11], ['g', 28], ['k', -90, 11], ['g', 8], ['k', -90, 11], ['g', 28],
        ['k', 90, 10], ['g', 2], ['k', 90, 10], ['g', 30], ['s', 18, 2.5], ['g', 32], ['k', 90, 11], ['g', 18], ['k', -90, 11], ['g', 28], ['k', -90, 11], ['g', 18], ['k', 90, 11], ['g', 16],
        ['k', 90, 11], ['g', 12.15], ['p', 40, 0], ['g', 13], ['k', 90, 11]] },
    { id: 'waschtischberg', name: 'Waschtisch-Berg', art: 'berg', breite: 10, start: { x: 200, z: 35, richtung: 0, hoehe: 0 },
      befehle: [['g', 10], ['p', 70, 18], ['w', 360, 22, 30], ['g', 50], ['w', 90, 25, 38], ['p', 22, 43], ['g', 20], ['h', 24, 3], ['K'], ['g', 30], ['k', 90, 11], ['g', 8], ['p', 6, 31],
        ['w', -90, 12, 27], ['g', 6], ['w', 90, 12, 23], ['g', 6], ['w', 90, 12, 20], ['g', 10], ['w', -90, 12, 17], ['g', 46.77], ['k', 90, 14], ['B'], ['g', 20], ['k', -90, 12], ['g', 6], ['k', 90, 12], ['g', -0.08], ['p', 55, 0], ['k', 90, 15]] },
    { id: 'duschacht', name: 'Dusch-Acht', art: 'sonder', breite: 10, start: { x: 120, z: 255, richtung: -45, hoehe: 0 },
      befehle: [['g', 6], ['p', 38, 9.5], ['k', 45, 12], ['g', 10], ['k', 90, 10], ['k', -90, 10], ['g', 30], ['k', 90, 12], ['g', 20], ['k', 90, 12], ['g', 40], ['k', 90, 10], ['k', -90, 10], ['g', 20], ['k', 45, 12], ['g', 10],
        ['g', 10], ['p', 36, 0], ['k', -45, 12], ['g', 10], ['k', -90, 10], ['k', 90, 10], ['g', 10], ['k', -90, 12], ['s', 16, 2.5], ['g', 4], ['k', -90, 12], ['g', 30], ['k', -45, 12], ['g', 10]] },
  ],
};
