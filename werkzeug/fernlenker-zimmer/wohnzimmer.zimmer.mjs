// Wohnzimmer für Fernlenker 3.0: ein Raum, fünf Strecken gleichzeitig.
// Oben (z = 0) die Fensterwand mit Sitzfensterbank, links der Fernseher, unten das Sofa, rechts der Essplatz.
// Mitte: Teppich mit Couchtisch und dem Oval. Der Sofa-Ring fliegt als Brücke darüber, der Fernsehabend fährt
// unter dem Sofa-Ring und unter dem Esstisch-Berg durch, das Stuhlbein-Kart liegt unter dem Esstisch, über ihr das Karussell.
// Prüfen: node werkzeug/fernlenker-zimmer/pruefe.mjs wohnzimmer
export default {
  id: 'wohnzimmer', name: 'Wohnzimmer', groesse: [380, 290], decke: 125,
  stimmung: 'Später Nachmittag: Abendsonne fällt durchs große Fenster auf Eichenparkett und Wollteppich, warmes Holz, Bücher, Pflanzen; abends nur das Flimmern des Fernsehers',
  moebel: [
    // Fensterwand (oben)
    { id: 'fensterbank', name: 'Sitzfensterbank', art: 'block', x: 285, z: 14, b: 110, t: 28, h: 43, details: 'Breite Holz-Fensterbank unter dem großen Sprossenfenster, zwei Kissen an den Enden, darunter die Heizung' },
    { id: 'monstera', name: 'Monstera', art: 'block', x: 362, z: 24, b: 26, t: 26, h: 65, details: 'Großblättrige Monstera im Terrakottatopf in der Ecke' },
    { id: 'stehlampe', name: 'Stehlampe', art: 'block', x: 170, z: 50, b: 10, t: 10, h: 80, details: 'Messing-Stehlampe mit Stoffschirm am Fenster, runder Marmorfuß; im Fernsehabend das Casino-Licht' },
    // Fernsehecke (links)
    { id: 'lowboard', name: 'Fernsehboard', art: 'block', x: 12, z: 120, b: 24, t: 120, h: 25, details: 'Langes Lowboard aus Nussbaum, Spielkonsole, Fernbedienungen und Ladekabel' },
    { id: 'fernseher', name: 'Fernseher', art: 'block', x: 4, z: 120, b: 4, t: 66, h: 64, details: 'Flachbildfernseher (55 Zoll) auf dem Lowboard, Kabelsalat dahinter' },
    // Sitzecke (Mitte und unten)
    { id: 'teppich', name: 'Teppich', art: 'flach', x: 125, z: 150, b: 160, t: 104, h: 1, ecken: 10, details: 'Großer Wollteppich mit Rautenmuster und abgerundeten Ecken; das Couchtisch-Oval rahmt ihn genau ein, die Innenbande ist die Teppichkante' },
    { id: 'couchtisch', name: 'Couchtisch', art: 'tisch', x: 125, z: 150, b: 60, t: 30, h: 22, details: 'Couchtisch aus Eiche mit Glaseinsatz, Teetasse und Fernsehzeitung' },
    { id: 'sessel', name: 'Sessel', art: 'block', x: 180, z: 150, b: 34, t: 34, h: 22, details: 'Senfgelber Ohrensessel auf dem Teppich neben dem Couchtisch, Sitz h 22, Rückenlehne h 40 zum Essplatz, Wolldecke über der Lehne' },
    { id: 'pouf', name: 'Pouf', art: 'block', x: 70, z: 150, b: 24, t: 24, h: 18, details: 'Runder Strickpouf auf dem Teppich, darauf ein Stapel Zeitschriften' },
    { id: 'sofa', name: 'Sofa', art: 'block', x: 115, z: 253, b: 130, t: 34, h: 22, details: 'Dreisitzer-Sofa in Petrol, Sitzpolster h 22, drei Kissen' },
    { id: 'armlinks', name: 'Armlehne links', art: 'block', x: 45, z: 253, b: 10, t: 34, h: 30, details: 'Gepolsterte Armlehne' },
    { id: 'armrechts', name: 'Armlehne rechts', art: 'block', x: 185, z: 253, b: 10, t: 34, h: 30, details: 'Gepolsterte Armlehne, darauf eine Fernbedienung' },
    { id: 'lehne', name: 'Sofalehne', art: 'block', x: 115, z: 276, b: 150, t: 12, h: 40, details: 'Rückenlehne an der Wand, darüber Bilderrahmen' },
    { id: 'ficus', name: 'Ficus', art: 'block', x: 22, z: 268, b: 26, t: 26, h: 80, details: 'Ficus im Korbtopf neben dem Sofa' },
    // Essplatz (rechts)
    { id: 'esstisch', name: 'Esstisch', art: 'tisch', x: 305, z: 125, b: 90, t: 50, h: 37, details: 'Massiver Esstisch (180 × 100 cm), Tischläufer und Obstschale in der Mitte' },
    { id: 'stuhl1', name: 'Stuhl', art: 'tisch', x: 289, z: 82, b: 22, t: 22, h: 23, details: 'Holzstuhl, Sitz h 23, Lehne h 45 zur Wand' },
    { id: 'stuhl2', name: 'Stuhl', art: 'tisch', x: 328, z: 81, b: 22, t: 22, h: 23, details: 'Holzstuhl, Sitz h 23, Lehne h 45 zur Wand' },
    { id: 'stuhl3', name: 'Stuhl', art: 'tisch', x: 281, z: 169, b: 22, t: 22, h: 23, details: 'Holzstuhl, Sitz h 23, Lehne h 45 zum Raum' },
    { id: 'stuhl4', name: 'Stuhl', art: 'tisch', x: 317, z: 160, b: 22, t: 22, h: 23, details: 'Holzstuhl, Sitz h 23, Lehne h 45 zum Raum' },
    { id: 'stuhl5', name: 'Stuhl', art: 'tisch', x: 249, z: 125, b: 22, t: 22, h: 23, details: 'Stuhl an der Stirnseite, Sitz h 23, Lehne h 45' },
    { id: 'regal', name: 'Bücherregal', art: 'block', x: 371, z: 235, b: 18, t: 90, h: 100, details: 'Hohes Bücherregal, Fächer auf 15 / 30 / 45 / 60 / 80, Bücher, Brettspiele, Pokal' },
    { id: 'kommode', name: 'Kommode', art: 'block', x: 280, z: 278, b: 100, t: 22, h: 40, details: 'Kommode mit Plattenspieler und Schallplatten' },
    { id: 'korb', name: 'Zeitschriftenkorb', art: 'block', x: 243, z: 252, b: 16, t: 16, h: 16, details: 'Weidenkorb voller Zeitschriften' },
    { id: 'vase', name: 'Bodenvase', art: 'block', x: 324, z: 234, b: 12, t: 12, h: 45, details: 'Hohe Bodenvase mit Pampasgras, die Schnecke des Esstisch-Bergs windet sich um sie' },
  ],
  strecken: [
    // 1 Das Oval, jetzt genau um den Teppich herum (Innenbande = Teppichkante), auf dem Parkett
    { id: 'couchtischoval', name: 'Teppich-Oval', art: 'oval', breite: 11, mitte: 'teppich',
      text: 'Einmal rund um den Teppich: Zeitschriften-Schanze, Bücherstapel im Weg, Kiesbett aus Popcorn in der Fensterkurve, Tunnel unter dem umgeschlagenen Teppichzipfel',
      vorbild: 'Oval aus Fernlenker 2.0, der Teppichform angepasst',
      start: { x: 55.3, z: 91.3, richtung: 0, hoehe: 0 },
      befehle: [['g', 20], ['K'], ['g', 10], ['s', 18, 1.6], ['g', 30], ['O', -1], ['g', 30], ['B'], ['g', 31.4], ['k', 90, 17], ['g', 83.4],
        ['Z', 26.7], ['k', 90, 17], ['g', 40], ['K'], ['g', 40], ['O', 1], ['g', 59.4], ['T'], ['k', 90, 17], ['T'], ['g', 83.4], ['k', 90, 17]] },

    // 2 Kartbahn auf dem Parkett unter dem Esstisch: Ecke an Ecke, zwei Haarnadel-Finger zwischen den Stuhlbeinen und eine Kehre unterm Tisch
    { id: 'stuhlbeinkart', name: 'Stuhlbein-Kart', art: 'kart', breite: 10,
      text: 'Kartbahn unterm Esstisch: Ecke an Ecke, zwei Haarnadel-Finger zwischen den Stuhlbeinen und eine Kehre unter der Tischplatte',
      vorbild: 'Erftlandring Kerpen (Haarnadeln, Kurve an Kurve) und Lonato (enge Kehren)',
      start: { x: 334, z: 190, richtung: 180, hoehe: 0 },
      befehle: [
        ['g', 8], ['K'], ['k', 90, 9], ['g', 12], ['k', -180, 9], ['g', 12], ['k', 90, 9], // untere Haarnadel zwischen den Stühlen
        ['g', 28], ['k', 90, 12], // Ecke unter dem Stirnstuhl
        ['g', 40], ['s', 16, 1.6], ['g', 58], ['Z', 18], ['k', 90, 12], // Gegengerade mit Kabelkante-Sprung, Kiesbett außen in der Fensterecke
        ['g', 18], ['k', 90, 9], ['g', 12], ['k', -180, 9], ['g', 12], ['k', 90, 9], ['g', 18], // obere Haarnadel
        ['B'], ['k', 90, 12], ['g', 22], ['h', 18, 2], ['g', 4], ['k', 90, 12], // Kuppe am Fenster-Ende
        ['g', 54], ['k', -180, 10], ['g', 26], ['K'], ['g', 28], // Kehre unter der Tischplatte
        ['Z', 18], ['k', 90, 12], ['g', 26], ['k', 90, 12], ['g', 0.5]] },

    // 3 Grand Prix übers Sofa, über das Oval und den Couchtisch, am Fernseher vorbei (eine Acht: die Brücke kreuzt die Startgerade)
    { id: 'sofaring', name: 'Sofa-Ring', art: 'gp', breite: 10,
      text: 'Haarnadel hoch auf die Armlehne, Sprung aufs Polster, Brücke über das Oval auf den Couchtisch und am Fernseher entlang',
      vorbild: 'Spa-Francorchamps: Bus-Stop, La Source, Eau Rouge/Raidillon, Kemmel, Les Combes, Pouhon',
      start: { x: 60, z: 229, richtung: 0, hoehe: 0 },
      befehle: [
        ['g', 10], ['K'], ['g', 10], ['k', -20, 12], ['k', 40, 12], ['k', -20, 12], ['g', 21.58], // Start-Ziel zwischen Oval und Sofa, Bus-Stop-Schikane (weg vom Sofa)
        ['p', 84, 21], ['Z', 20], ['w', 180, 12, 30], // La Source: Haarnadel bergauf, Kiesbett außen
        ['g', 28], ['p', 3, 22], // über die Armlehne, Sprung aufs Sitzpolster
        ['g', 10], ['B'], ['g', 11], ['k', 90, 13], // über die Sitzkissen
        ['w', -90, 12, 26], ['w', 90, 12, 30], // Eau Rouge / Raidillon: links-rechts bergauf, Brücke über die Startgerade
        ['g', 18], ['p', 3, 22], ['g', 33], // über das Oval, Sprung auf den Couchtisch
        ['p', 20, 25], ['g', 51], // Kemmel: Brücke über das Oval und den Fernsehabend
        ['k', -90, 12], ['g', 8], ['k', 90, 12], ['g', 4], ['k', -90, 12], ['g', 8], ['k', 90, 12], ['g', 4], ['k', -90, 12], // Les Combes, Malmedy, Rivage: Treppe über dem Fernsehabend
        ['K'], ['g', 6], ['k', -90, 14],
        ['g', 38], ['h', 24, 3], ['g', 31.18], ['s', 20, 3], ['g', 33], // Lowboard: Kuppe und Zeitschriften-Schanze vor dem Fernseher
        ['p', 3, 13], // Sprung vom Lowboard
        ['Z', 30], ['w', -90, 25, 0], // Pouhon: weiter Linksbogen bergab, Kiesbett außen
        ['B'], ['g', 16]] },

    // 4 Bergstrecke: Schnecke um die Bodenvase, Karussell auf dem Esstisch, Skyline auf der Fensterbank, Esses hinunter
    { id: 'esstischberg', name: 'Esstisch-Berg', art: 'berg', breite: 10,
      text: 'Die Schnecke um die Bodenvase hoch, das Karussell auf dem Esstisch, oben die Fensterbank und die Esses hinunter',
      vorbild: 'Mount Panorama Bathurst (Conrod, The Chase, Mountain Straight, Skyline, The Esses, The Dipper) mit dem Karussell der Nordschleife',
      start: { x: 262, z: 210, richtung: 0, hoehe: 0 },
      befehle: [
        ['g', 4], ['B'], ['g', 4], ['k', 90, 10], ['g', 4], ['Z', 15], ['k', -90, 10], ['k', -90, 10], ['g', 4], ['k', 90, 10], ['K'], ['g', 14], // The Chase: rechts-links-links-rechts, Kiesbett außen
        ['w', 270, 24, 28], // Schnecke um die Bodenvase, oben über die eigene Bahn
        ['p', 70, 37], ['g', 39], // Mountain Straight über das Stuhlbein-Kart auf den Esstisch
        ['w', 360, 14, 46], // Karussell auf dem Esstisch, um die Obstschale, über die eigene Einfahrt
        ['g', 40], ['p', 30, 43], ['g', 26], ['k', -90, 12], // zwischen den Stuhllehnen hinüber zur Fensterbank
        ['g', 20], ['K'], ['g', 32], ['k', -90, 12], // Skyline am Fenster
        ['p', 30, 34], ['k', 90, 10], ['g', 6], ['k', -90, 10], ['g', 6], ['k', -90, 10], ['g', 11], ['k', 90, 10], // The Esses: Zickzack über dem Fernsehabend
        ['g', 4], ['p', 3, 22], ['g', 6], ['p', 60, 9], // The Dipper: Sprung, dann als Brücke neben dem Oval hinunter
        ['g', 10], ['k', -90, 14], ['p', 24, 0]] }, // Forrest's Elbow, auf die Conrod-Gerade

    // 5 Stadtkurs bei Nacht zwischen Fernseher, Fenster und Stehlampe, unter Sofa-Ring und Esstisch-Berg durch
    { id: 'fernsehabend', name: 'Fernsehabend', art: 'sonder', breite: 10, nacht: true, kabel: true,
      text: 'Licht aus, nur der Fernseher leuchtet: hoch zum Casino an der Stehlampe, Haarnadel, Tunnel unter dem Sofa-Ring, Hafenschikane',
      vorbild: 'Monaco: Schwimmbad, Sainte Devote, Beau Rivage, Casino, Mirabeau, Loews-Haarnadel, Tunnel, Hafenschikane, Rascasse',
      start: { x: 90, z: 70, richtung: 0, hoehe: 0 },
      befehle: [
        ['g', 10], ['K'], ['g', 10], ['k', -20, 15], ['k', 40, 15], ['k', -20, 15], ['O', 1], // Schwimmbad-Schlenker
        ['p', 60, 14], ['g', 18], ['Z', 20], ['w', -90, 13, 16], ['g', 19.09], // Beau Rivage bergauf, Sainte Devote mit Kiesbett
        ['k', -90, 12], ['g', 22], ['B'], ['g', 22], // Casino an der Stehlampe
        ['p', 24, 8], ['w', -90, 10, 4], ['g', 6], ['w', 180, 9, 0], ['g', 6], ['k', -90, 10], // Mirabeau und Loews-Haarnadel bergab
        ['T'], ['g', 4], ['k', -90, 9], ['k', 90, 9], ['g', 16], ['k', 90, 9], ['k', -90, 9], ['T'], // Tunnel-Schikane unter dem Sofa-Ring
        ['g', 6], ['k', -90, 12], ['g', 4], ['k', -90, 9], ['K'], ['k', 90, 9], // Hafenschikane
        ['k', -90, 10], ['g', 28.69]] }, // Rascasse vor dem Fernseher
  ],
};
