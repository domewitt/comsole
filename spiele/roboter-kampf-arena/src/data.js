// Stammdaten: Klasse, Materialien, Steckteile, Waffen, Deko, Conrad-Katalog, Normteile, Piloten, Gegner.
// Einheiten: Maße in mm, Masse in g, Preise in €, Dichte in kg/m³.

export const KLASSE = {
  id: 'beetle',
  name: 'Beetleweight',
  maxMasse: 1360,
  budget: 400,
  bauraum: [350, 200, 350], // x (Breite), y (Höhe), z (Länge)
};

export const RASTER = 10; // Lochabstand des Stecksystems in mm

// hpProG: Lebenspunkte pro Gramm, biss: Wirkung als Waffenmaterial, daempfung: schluckt Treffer
export const MATERIALIEN = {
  s235:    { name: 'Baustahl S235',          dichte: 7850, preisKg: 2.5, bearb: 1.0, hpProG: 0.55, biss: 1.0,  daempfung: 0,    farbe: '#8b9098', metall: true },
  hardox:  { name: 'Verschleißstahl 500 HB', dichte: 7850, preisKg: 6,   bearb: 2.0, hpProG: 0.6,  biss: 1.25, daempfung: 0,    farbe: '#6e6457', metall: true },
  alu6061: { name: 'Aluminium 6061',         dichte: 2700, preisKg: 9,   bearb: 0.8, hpProG: 0.75, biss: 0.65, daempfung: 0,    farbe: '#c8cdd4', metall: true },
  alu7075: { name: 'Aluminium 7075',         dichte: 2810, preisKg: 18,  bearb: 0.9, hpProG: 0.95, biss: 0.8,  daempfung: 0,    farbe: '#dde1e7', metall: true },
  titan:   { name: 'Titan Grade 5',          dichte: 4430, preisKg: 55,  bearb: 2.8, hpProG: 1.15, biss: 1.1,  daempfung: 0,    farbe: '#9aa4b8', metall: true },
  uhmw:    { name: 'UHMW-PE',                dichte: 940,  preisKg: 14,  bearb: 0.6, hpProG: 1.0,  biss: 0.25, daempfung: 0.35, farbe: '#eeeee4' },
  pc:      { name: 'Polycarbonat',           dichte: 1200, preisKg: 16,  bearb: 0.7, hpProG: 0.9,  biss: 0.3,  daempfung: 0.25, farbe: '#a9d8ff', transparent: true },
  tpu:     { name: 'TPU (3D-Druck)',         dichte: 1210, preisKg: 35,  bearb: 0.5, hpProG: 1.1,  biss: 0.2,  daempfung: 0.45, farbe: '#e4572e' },
};

export const GRUPPEN = {
  platten: 'Platten & Streifen',
  profile: 'Profile & Rohre',
  verbinder: 'Verbinder',
  panzerung: 'Panzerung & Fahrwerk',
  rotor: 'Waffe: Rotoren',
  arm: 'Waffe: Gelenkwaffen',
};

// params: [min, max, schritt, standard, beschriftung]
// bearb: Fertigungs-Grundpreis in €, rotor: drehende Waffe, arm: Gelenkwaffe, materialFest: nur dieses Material
export const FORMEN = {
  lochplatte:   { gruppe: 'platten', name: 'Lochplatte', info: 'Standardplatte im 10-mm-Lochraster – günstig, überall verschraubbar.', bearb: 1.5, loecher: true,
    params: { laenge: [20, 350, 10, 150, 'Breite X'], breite: [20, 350, 10, 130, 'Länge Z'], dicke: [1.5, 10, 0.5, 3, 'Dicke'] } },
  platte:       { gruppe: 'platten', name: 'Zuschnittplatte', info: 'Frei zugeschnitten, millimetergenau – teurer als Lochplatten.', bearb: 3,
    params: { laenge: [10, 350, 1, 150, 'Breite X'], breite: [10, 350, 1, 150, 'Länge Z'], dicke: [1, 20, 0.5, 4, 'Dicke'] } },
  lochstreifen: { gruppe: 'platten', name: 'Lochstreifen', info: 'Schmaler Flachstab mit Löchern – zum Versteifen und Verbinden.', bearb: 1, loecher: true,
    params: { laenge: [20, 350, 10, 100, 'Länge X'], breite: [10, 30, 10, 10, 'Breite Z'], dicke: [1.5, 6, 0.5, 3, 'Dicke'] } },
  block:        { gruppe: 'platten', name: 'Block', info: 'Massiver Quader, z. B. als Waffenträger oder Ballast.', bearb: 5,
    params: { laenge: [3, 300, 1, 40, 'Breite X'], hoehe: [3, 150, 1, 30, 'Höhe Y'], breite: [3, 300, 1, 40, 'Länge Z'] } },

  vierkantrohr: { gruppe: 'profile', name: 'Vierkantrohr', info: 'Leicht und steif – ideal für Rahmen.', bearb: 2,
    params: { laenge: [20, 350, 10, 150, 'Länge X'], kante: [10, 30, 5, 15, 'Kante'], wand: [1, 3, 0.5, 1.5, 'Wandstärke'] } },
  nutprofil:    { gruppe: 'profile', name: 'Nutprofil 20er', info: 'Alu-Strebenprofil 20 × 20 oder 20 × 40, Nut auf allen Seiten.', bearb: 2, materialFest: 'alu6061',
    params: { laenge: [20, 350, 10, 150, 'Länge X'], hoehe: [20, 40, 20, 20, 'Höhe (20/40)'] } },
  u_profil:     { gruppe: 'profile', name: 'U-Profil', info: 'Offenes Profil, gut als Seitenwand oder Schiene.', bearb: 2.5,
    params: { laenge: [20, 350, 10, 150, 'Länge X'], breite: [10, 60, 5, 30, 'Breite Z'], hoehe: [10, 60, 5, 20, 'Höhe Y'], dicke: [1, 5, 0.5, 2, 'Dicke'] } },
  rohr:         { gruppe: 'profile', name: 'Rohr / Rundstab', info: 'Rund, Wandstärke ≥ Radius ergibt einen Vollstab.', bearb: 3,
    params: { laenge: [10, 350, 1, 120, 'Länge X'], durchmesser: [4, 80, 1, 16, 'Durchmesser'], wand: [0.5, 40, 0.5, 2, 'Wandstärke'] } },

  winkel:       { gruppe: 'verbinder', name: 'Winkel / Winkelverbinder', info: 'L-Profil – kurz als Eckverbinder, lang als Kantenschutz.', bearb: 1.5,
    params: { laenge: [10, 350, 5, 20, 'Länge X'], schenkel: [8, 60, 1, 20, 'Schenkel'], dicke: [1, 8, 0.5, 3, 'Dicke'] } },
  abstandsbolzen: { gruppe: 'verbinder', name: 'Abstandsbolzen', info: 'Hält zwei Platten auf Abstand – für Sandwich-Chassis.', bearb: 0.5,
    params: { hoehe: [5, 80, 1, 20, 'Höhe Y'], durchmesser: [6, 12, 1, 8, 'Durchmesser'] } },

  keil:         { gruppe: 'panzerung', name: 'Keil (Blech)', info: 'Schräges Blech vorne – schiebt unter den Gegner.', bearb: 7,
    params: { breite: [30, 350, 5, 200, 'Breite X'], laenge: [20, 200, 5, 70, 'Länge Z'], hoehe: [5, 120, 1, 30, 'Höhe Y'], dicke: [1, 12, 0.5, 3, 'Blechdicke'] } },
  gabel:        { gruppe: 'panzerung', name: 'Gabel (Zinken)', info: 'Flache Zinken vor dem Keil – kommen besonders tief unter den Gegner.', bearb: 5,
    params: { anzahl: [2, 5, 1, 3, 'Zinken'], laenge: [30, 150, 5, 60, 'Länge Z'], breite: [8, 30, 1, 14, 'Zinkenbreite'], abstand: [20, 120, 5, 50, 'Abstand'], dicke: [2, 8, 0.5, 4, 'Dicke'] } },
  kufe:         { gruppe: 'panzerung', name: 'Gleitkufe', info: 'Angeschrägter Gleiter unten – der Bot rutscht über Kanten statt aufzusitzen.', bearb: 2,
    params: { breite: [8, 60, 2, 16, 'Breite X'], hoehe: [3, 30, 1, 8, 'Höhe Y'], laenge: [20, 200, 5, 60, 'Länge Z'] } },
  rammbuegel:   { gruppe: 'panzerung', name: 'Rammbügel', info: 'Gebogenes Rohr vorne oder hinten – fängt Stöße ab.', bearb: 6,
    params: { breite: [60, 350, 10, 200, 'Breite X'], tiefe: [20, 150, 5, 50, 'Tiefe Z'], durchmesser: [6, 20, 1, 12, 'Rohr-Ø'] } },

  scheibe:      { gruppe: 'rotor', name: 'Spinner-Scheibe', rotor: true, bearb: 10, info: 'Scheibe mit Zähnen – Vertikal- oder Horizontalspinner.',
    params: { durchmesser: [40, 250, 1, 100, 'Durchmesser'], dicke: [2, 20, 0.5, 5, 'Dicke'], zaehne: [1, 4, 1, 2, 'Zähne'] } },
  balken:       { gruppe: 'rotor', name: 'Spinner-Balken', rotor: true, bearb: 7, info: 'Langer Balken – hohe Reichweite, viel Energie.',
    params: { laenge: [60, 340, 1, 200, 'Länge'], breite: [10, 60, 1, 25, 'Breite'], dicke: [3, 20, 0.5, 6, 'Dicke'] } },
  trommel:      { gruppe: 'rotor', name: 'Trommel', rotor: true, bearb: 18, info: 'Kompakter Zylinder mit Zähnen – robust, schlägt nach oben.',
    params: { laenge: [20, 200, 1, 70, 'Länge'], durchmesser: [20, 100, 1, 45, 'Durchmesser'], wand: [2, 50, 0.5, 8, 'Wandstärke'], zaehne: [1, 4, 1, 2, 'Zähne'] } },

  flipper:      { gruppe: 'arm', name: 'Flipper', arm: 'flipper', bearb: 8, info: 'Arm schnellt nach oben und schleudert den Gegner. Mit Lippe als Keil nutzbar.',
    params: { laenge: [60, 200, 5, 120, 'Armlänge Z'], breite: [40, 250, 5, 140, 'Breite X'], dicke: [2, 8, 0.5, 4, 'Dicke'], lippe: [0, 50, 1, 20, 'Lippe (Höhe)'], hub: [40, 140, 5, 100, 'Hubwinkel °'] } },
  hammer:       { gruppe: 'arm', name: 'Hammer / Axt', arm: 'hammer', bearb: 9, info: 'Schwingt von hinten über den Bot und schlägt vorne von oben zu.',
    params: { laenge: [60, 220, 5, 150, 'Stiellänge'], kopf: [15, 50, 1, 28, 'Kopfgröße'], dicke: [6, 20, 1, 10, 'Stieldicke'] } },
  heber:        { gruppe: 'arm', name: 'Heber / Gabel', arm: 'heber', bearb: 7, info: 'Gabel hebt den Gegner langsam an – Kontrolle statt Schaden.',
    params: { laenge: [50, 180, 5, 100, 'Gabellänge Z'], breite: [40, 250, 5, 140, 'Breite X'], dicke: [2, 8, 0.5, 4, 'Dicke'], tiefe: [0, 80, 1, 40, 'Absenkung zum Boden'], hub: [20, 90, 5, 55, 'Hubwinkel °'] } },
  klemme:       { gruppe: 'arm', name: 'Klemme / Crusher', arm: 'klemme', bearb: 8, info: 'Obere Backe drückt auf den Gegner – hält fest oder quetscht.',
    params: { laenge: [50, 180, 5, 110, 'Backenlänge Z'], breite: [30, 200, 5, 100, 'Breite X'], dicke: [3, 10, 0.5, 5, 'Dicke'], oeffnung: [20, 80, 5, 50, 'Öffnung °'] } },
};

// Gelenkwaffen: Ruhe- und Schlagwinkel um die Querachse (positiv = Spitze nach oben), erlaubte Antriebe
// schaden: Anteil der Armenergie, der als Schaden ankommt (Hämmer konzentrieren die Energie auf eine kleine Fläche)
export const ARME = {
  flipper: { ruhe: 0, schlag: (d) => d.hub, antriebe: ['pneumatik', 'servo'], standard: 'pneu-16', ausloesen: 'stoss', schaden: 0.3 },
  hammer:  { ruhe: 180, schlag: () => 0, antriebe: ['stellmotor', 'servo'], standard: 'bl-axt', ausloesen: 'stoss', schaden: 2.5 },
  heber:   { ruhe: 0, schlag: (d) => d.hub, antriebe: ['servo', 'stellmotor'], standard: 'servo-25kg', ausloesen: 'halten', schaden: 0.1 },
  klemme:  { ruhe: null, schlag: () => -6, antriebe: ['servo', 'stellmotor'], standard: 'servo-60kg', ausloesen: 'halten', schaden: 0.2 },
};
export const armRuhe = (form, d) => (form === 'klemme' ? d.oeffnung : ARME[form].ruhe);

// Deko wird 3D-gedruckt (TPU, 25 % Füllung), zählt zum Gewicht, hat keine Kollision.
export const DEKO = {
  kugel:   { name: 'Kugel / Auge',     farbe: '#ffffff', params: { durchmesser: [5, 60, 1, 18, 'Durchmesser'] } },
  kegel:   { name: 'Horn / Stachel',   farbe: '#f2c14e', params: { durchmesser: [4, 60, 1, 14, 'Durchmesser'], hoehe: [5, 120, 1, 35, 'Höhe'] } },
  antenne: { name: 'Antenne',          farbe: '#222222', params: { hoehe: [20, 200, 1, 80, 'Höhe'] } },
  flosse:  { name: 'Flosse / Spoiler', farbe: '#e4572e', params: { laenge: [20, 200, 1, 60, 'Länge'], hoehe: [10, 100, 1, 30, 'Höhe'] } },
  ring:    { name: 'Ring',             farbe: '#3a86ff', params: { durchmesser: [10, 120, 1, 40, 'Durchmesser'] } },
  zier:    { name: 'Zierteil',         farbe: '#ffffff', params: { groesse: [5, 20, 1, 10, 'Größe'] } },
};

export const FINISHES = { matt: 'Matt', glanz: 'Glänzend', metall: 'Metallic' };

export const QUELLE_BEISPIEL = 'Beispieldaten, plausibel nach Conrad-Sortiment (nicht verifiziert)';

export const KATEGORIEN = {
  antriebsmotor: 'Antriebsmotor',
  rad: 'Rad',
  waffenmotor: 'Waffenmotor',
  servo: 'Servo',
  stellmotor: 'Stellmotor',
  pneumatik: 'Pneumatikzylinder',
  gastank: 'Gastank',
  regler: 'Regler',
  akku: 'Akku',
  empfaenger: 'Empfänger',
  schalter: 'Hauptschalter',
};

// Kategorien, die als eigenes Teil in den Bot eingebaut werden (Aktoren stecken in der Gelenkwaffe)
export const EINBAU_KATEGORIEN = ['akku', 'regler', 'empfaenger', 'schalter', 'waffenmotor', 'gastank'];

// mass: Abmessungen [x, y, z] in mm (bei Motoren liegt die Welle in x)
export const KATALOG = [
  { id: 'gm-n20-100', kat: 'antriebsmotor', name: 'Mini-Getriebemotor 12 mm, 1:100', masse: 10, mass: [34, 12, 12], preis: 7.95, hp: 25,
    specs: { spannung: 12, drehzahl: 300, moment: 0.2, strom: 1.2, buerstenlos: false } },
  { id: 'gm-25-21', kat: 'antriebsmotor', name: 'Getriebemotor 25 mm, 1:21', masse: 90, mass: [60, 25, 25], preis: 19.95, hp: 45,
    specs: { spannung: 12, drehzahl: 480, moment: 0.6, strom: 2.5, buerstenlos: false } },
  { id: 'gm-25-9', kat: 'antriebsmotor', name: 'Getriebemotor 25 mm, 1:9,7 (schnell)', masse: 85, mass: [56, 25, 25], preis: 19.95, hp: 45,
    specs: { spannung: 12, drehzahl: 1000, moment: 0.3, strom: 2.8, buerstenlos: false } },
  { id: 'bgm-22-16', kat: 'antriebsmotor', name: 'Brushless-Getriebemotor 22 mm, Planeten 1:12', masse: 55, mass: [48, 22, 22], preis: 39.95, hp: 40,
    specs: { spannung: 12, drehzahl: 1350, moment: 0.45, strom: 4, buerstenlos: true } },
  { id: 'bgm-28-10', kat: 'antriebsmotor', name: 'Brushless-Getriebemotor 28 mm, Planeten 1:10 (Rennmotor)', masse: 75, mass: [52, 25, 25], preis: 59.95, hp: 50,
    specs: { spannung: 12, drehzahl: 1550, moment: 0.8, strom: 6, buerstenlos: true } },

  { id: 'rad-schaum-50', kat: 'rad', name: 'Schaumstoffrad Ø50 mm', masse: 9, preis: 3.95, specs: { durchmesser: 50, breite: 20, grip: 0.9 } },
  { id: 'rad-gummi-40', kat: 'rad', name: 'Gummirad Ø40 mm', masse: 12, preis: 3.5, specs: { durchmesser: 40, breite: 18, grip: 1.0 } },
  { id: 'rad-gummi-60', kat: 'rad', name: 'Gummirad Ø60 mm', masse: 28, preis: 5.95, specs: { durchmesser: 60, breite: 25, grip: 1.1 } },
  { id: 'rad-gummi-75', kat: 'rad', name: 'Gummirad Ø75 mm, breit', masse: 42, preis: 7.95, specs: { durchmesser: 75, breite: 30, grip: 1.15 } },
  { id: 'rad-moos-90', kat: 'rad', name: 'Moosgummirad Ø90 mm', masse: 30, preis: 8.95, specs: { durchmesser: 90, breite: 25, grip: 1.0 } },

  { id: 'bl-2212-1400', kat: 'waffenmotor', name: 'Brushless-Außenläufer 2212, 1400 kV', masse: 50, mass: [28, 26, 28], preis: 15.95, hp: 30,
    specs: { kv: 1400, leistung: 150, strom: 15 } },
  { id: 'bl-2830-1000', kat: 'waffenmotor', name: 'Brushless-Außenläufer 2830, 1000 kV', masse: 70, mass: [28, 30, 28], preis: 22.95, hp: 35,
    specs: { kv: 1000, leistung: 180, strom: 18 } },
  { id: 'bl-3536-1250', kat: 'waffenmotor', name: 'Brushless-Außenläufer 3536, 1250 kV', masse: 105, mass: [35, 36, 35], preis: 34.95, hp: 45,
    specs: { kv: 1250, leistung: 400, strom: 35 } },

  // Aktoren für Gelenkwaffen; sitzen am Gelenk, mass = Gehäuse hinter dem Gelenk
  { id: 'servo-25kg', kat: 'servo', name: 'Digital-Servo 25 kg·cm, Metallgetriebe', masse: 65, mass: [40, 40, 20], preis: 29.95, hp: 30,
    specs: { moment: 2.45, stellzeit: 0.13, strom: 3 } },
  { id: 'servo-60kg', kat: 'servo', name: 'Hochvolt-Servo 60 kg·cm, Stahlgetriebe', masse: 155, mass: [60, 50, 30], preis: 69.95, hp: 40,
    specs: { moment: 5.9, stellzeit: 0.17, strom: 6 } },
  { id: 'gm-37-150', kat: 'stellmotor', name: 'Getriebemotor 37 mm, 1:150 (hohes Moment)', masse: 180, mass: [50, 37, 37], preis: 24.95, hp: 45,
    specs: { spannung: 12, drehzahl: 60, moment: 4, strom: 3, buerstenlos: false } },
  { id: 'bl-axt', kat: 'stellmotor', name: 'Brushless-Getriebemotor 36 mm, 1:5 (Axtantrieb)', masse: 160, mass: [45, 36, 36], preis: 54.95, hp: 45,
    specs: { spannung: 12, drehzahl: 3000, moment: 1.8, strom: 25, buerstenlos: true } },
  { id: 'bl-axt-2', kat: 'stellmotor', name: 'Brushless-Getriebemotor 42 mm, 1:6 (Axtantrieb)', masse: 210, mass: [50, 42, 42], preis: 69.95, hp: 50,
    specs: { spannung: 12, drehzahl: 2600, moment: 2.8, strom: 32, buerstenlos: true } },
  { id: 'bl-axt-3', kat: 'stellmotor', name: 'Brushless-Getriebemotor 50 mm, 1:7 (Axtantrieb)', masse: 270, mass: [55, 50, 50], preis: 89.95, hp: 55,
    specs: { spannung: 12, drehzahl: 2200, moment: 4.0, strom: 38, buerstenlos: true } },
  { id: 'pneu-16', kat: 'pneumatik', name: 'Pneumatikzylinder Ø16, Hub 25 mm, mit Ventil', masse: 75, mass: [30, 25, 90], preis: 49.95, hp: 35,
    specs: { kraft: 160, hebel: 22, verbrauch: 1 } },
  { id: 'pneu-20', kat: 'pneumatik', name: 'Pneumatikzylinder Ø20, Hub 32 mm, mit Ventil', masse: 110, mass: [35, 30, 105], preis: 59.95, hp: 40,
    specs: { kraft: 250, hebel: 25, verbrauch: 1.5 } },
  { id: 'co2-12', kat: 'gastank', name: 'CO₂-Tank 12 g mit Druckregler', masse: 85, mass: [22, 22, 100], preis: 24.95, hp: 15,
    specs: { schuesse: 14 } },
  { id: 'co2-25', kat: 'gastank', name: 'CO₂-Tank 25 g mit Druckregler', masse: 150, mass: [28, 28, 130], preis: 32.95, hp: 18,
    specs: { schuesse: 30 } },

  { id: 'esc-bl-20', kat: 'regler', name: 'Brushless-Regler 20 A', masse: 18, mass: [45, 8, 22], preis: 14.95, hp: 15, specs: { typ: 'buerstenlos', strom: 20 } },
  { id: 'esc-bl-40', kat: 'regler', name: 'Brushless-Regler 40 A', masse: 35, mass: [55, 10, 28], preis: 24.95, hp: 18, specs: { typ: 'buerstenlos', strom: 40 } },
  { id: 'esc-dual-5', kat: 'regler', name: 'Doppel-Fahrtregler 2 × 5 A (bürstenbehaftet)', masse: 15, mass: [40, 10, 30], preis: 19.95, hp: 15, specs: { typ: 'doppel', strom: 5 } },

  { id: 'lipo-3s-450', kat: 'akku', name: 'LiPo-Akku 3S 450 mAh 65C', masse: 40, mass: [60, 18, 30], preis: 14.95, hp: 15, specs: { zellen: 3, kapazitaet: 450, c: 65 } },
  { id: 'lipo-3s-850', kat: 'akku', name: 'LiPo-Akku 3S 850 mAh 50C', masse: 72, mass: [70, 20, 35], preis: 19.95, hp: 18, specs: { zellen: 3, kapazitaet: 850, c: 50 } },
  { id: 'lipo-4s-650', kat: 'akku', name: 'LiPo-Akku 4S 650 mAh 75C', masse: 90, mass: [70, 28, 35], preis: 27.95, hp: 20, specs: { zellen: 4, kapazitaet: 650, c: 75 } },

  { id: 'rx-24-6', kat: 'empfaenger', name: 'Empfänger 2,4 GHz, 6 Kanäle', masse: 9, mass: [40, 12, 22], preis: 24.95, hp: 10, specs: { kanaele: 6 } },
  { id: 'sw-haupt', kat: 'schalter', name: 'Hauptschalter mit Sicherungsbrücke', masse: 6, mass: [20, 15, 20], preis: 7.95, hp: 12, specs: {} },
];

export const NORMTEILE = {
  'iso4762-m4x12': { name: 'Zylinderkopfschraube M4 × 12, 12.9', norm: 'ISO 4762', masse: 2.0, preis: 0.3 },
  'iso4032-m4':    { name: 'Sechskantmutter M4, Kl. 10',         norm: 'ISO 4032', masse: 0.8, preis: 0.08 },
  'iso4762-m3x10': { name: 'Zylinderkopfschraube M3 × 10, 12.9', norm: 'ISO 4762', masse: 1.0, preis: 0.15 },
  'lager-6900':    { name: 'Rillenkugellager 6900-2RS (10 × 22 × 6)', norm: 'ISO 15', masse: 9, preis: 3.2 },
  'welle-10':      { name: 'Welle Ø10 h6, gehärtet',             norm: 'DIN 7', masse: 25, preis: 4.5 },
  'din705-10':     { name: 'Stellring Ø10',                      norm: 'DIN 705', masse: 6, preis: 1.2 },
  'htd3m-9':       { name: 'Zahnriemen HTD 3M, 9 mm',            norm: 'ISO 13050', masse: 5, preis: 6 },
  'scheibe-htd3m': { name: 'Zahnriemenscheibe HTD 3M, 15 Z.',    norm: 'ISO 13050', masse: 7.5, preis: 4 },
  'halter-motor':  { name: 'Motorhalter (Blechwinkel)',          norm: 'Werksnorm', masse: 8, preis: 2 },
  'gelenk-8':      { name: 'Gelenkbolzen Ø8 mit Gleitlagern',    norm: 'ISO 2338', masse: 14, preis: 3.5 },
};

// Haltekraft einer M4-Verschraubung im Spiel (Lebenspunkte, bevor sie bei einem Treffer ausreißt)
export const LP_PRO_SCHRAUBE = 30;

export const PILOT_STUFEN = [
  { name: 'Fahrschüler',   delay: 0.8,  rauschen: 0.7,  maxGas: 0.55, lenk: 1.0, patzer: 0.75, patzerDauer: 1.6, steckZeit: 2.4, grube: false, flanke: false, rueckzug: false, aufladen: false, schieben: false, waffeDist: 99,  zoegern: 0.25, ausloeseFehler: 0.5 },
  { name: 'Hobbyist',      delay: 0.4,  rauschen: 0.32, maxGas: 0.75, lenk: 1.6, patzer: 0.28, patzerDauer: 1.25, steckZeit: 1.5, grube: true,  flanke: false, rueckzug: false, aufladen: false, schieben: false, waffeDist: 0.9, zoegern: 0.12, ausloeseFehler: 0.3 },
  { name: 'Vereinsfahrer', delay: 0.2,  rauschen: 0.14, maxGas: 0.9,  lenk: 2.2, patzer: 0.06, steckZeit: 0.9, grube: true,  flanke: false, rueckzug: false, aufladen: true,  schieben: true,  waffeDist: 1.1, zoegern: 0.04, ausloeseFehler: 0.15 },
  { name: 'Profi',         delay: 0.1,  rauschen: 0.07, maxGas: 1.0,  lenk: 2.8, patzer: 0.015, steckZeit: 0.7, grube: true,  flanke: true,  rueckzug: true,  aufladen: true,  schieben: true,  waffeDist: 1.3, zoegern: 0,    ausloeseFehler: 0.05 },
  { name: 'Meister',       delay: 0.04, rauschen: 0.03, maxGas: 1.0,  lenk: 3.4, patzer: 0,    steckZeit: 0.5, grube: true,  flanke: true,  rueckzug: true,  aufladen: true,  schieben: true,  waffeDist: 99,  zoegern: 0,    ausloeseFehler: 0 },
];

export const GEGNER = [
  { id: 'tuerstopper', nr: 1,  name: 'Türstopper',   typ: 'Keil / Schieber',      lernziel: 'Fahren, Schieben, die Grube',      verfuegbar: true },
  { id: 'rasenmaeher', nr: 2,  name: 'Rasenmäher',   typ: 'Horizontaler Spinner', lernziel: 'Energie schlucken, Keile',         verfuegbar: true },
  { id: 'gabelstapler', nr: 3, name: 'Gabelstapler', typ: 'Heber',                lernziel: 'Bodenfreiheit, nicht unterfahren lassen', verfuegbar: true },
  { id: 'nussknacker', nr: 4,  name: 'Nussknacker',  typ: 'Klemme / Crusher',     lernziel: 'Panzerung von oben',               verfuegbar: true },
  { id: 'klappspaten', nr: 5,  name: 'Klappspaten',  typ: 'Flipper',              lernziel: 'Schwerpunkt, Invertierbarkeit',    verfuegbar: true },
  { id: 'holzfaeller', nr: 6,  name: 'Holzfäller',   typ: 'Hammer / Axt',         lernziel: 'Timing, Treffer von oben',         verfuegbar: true },
  { id: 'kaffeemuehle', nr: 7, name: 'Kaffeemühle',  typ: 'Trommel',              lernziel: 'kompakte Kraft, Kreiseleffekt',    verfuegbar: false },
  { id: 'kreissaege', nr: 8,   name: 'Kreissäge',    typ: 'Vertikaler Spinner',   lernziel: 'Aufwärtsschläge, Rückstoß',        verfuegbar: false },
  { id: 'kreisel', nr: 9,      name: 'Kreisel',      typ: 'Ganzkörper-Spinner',   lernziel: 'Ausdauer, Ausweichen',             verfuegbar: false },
  { id: 'chef', nr: 10,        name: 'Der Chef',     typ: 'Hybrid',               lernziel: 'alles',                            verfuegbar: false },
];
