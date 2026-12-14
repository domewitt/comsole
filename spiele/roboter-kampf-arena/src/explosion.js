// Explosionszeichnung für die Forschung: ein aufwendig gezeichneter Kampfbot in Isometrie, in seine Baugruppen zerlegt.
// Er muss keinem echten Bot entsprechen – er soll zeigen, woraus so ein Ding besteht, und dabei gut aussehen:
// Wanne mit Rahmen, vier Antriebe mit Getriebe, Profilräder mit Naben, Akku mit Zellen, Platine mit Kühlkörper,
// genieteter Deckel, gezahnter Rotor auf Türmen mit Riemenantrieb, Keil mit Rippen, Heckbügel mit Antenne.
// Gezeichnet wird von hinten nach vorn (Reihenfolge im Code = Reihenfolge auf dem Blatt); strichpunktierte Achsen
// zeigen, wohin jede Baugruppe gehört. Liefert das Bild und je Baugruppe den Ansatzpunkt der Hinweislinie (0..1).
export function explosionsZeichnung() {
  const ns = 'http://www.w3.org/2000/svg';
  const C = Math.cos(Math.PI / 6), S = Math.sin(Math.PI / 6);
  const P = (x, y, z) => [(x - z) * C, (x + z) * S - y];   // vorne (+z) liegt links unten, rechts (+x) rechts unten
  const teile = [];                                         // { art, pts, klasse } in Zeichenreihenfolge
  const fl = (pts, klasse) => teile.push({ art: 'polygon', pts: pts.map((p) => P(...p)), klasse });
  const linie = (pts, klasse = 'detail') => teile.push({ art: 'polyline', pts: pts.map((p) => P(...p)), klasse });
  const achse = (a, b) => linie([a, b], 'achse');
  const TAU = Math.PI * 2;
  // Quader: sichtbar sind rechte Seite (+x), Front (+z) und Deckfläche
  const quader = (x0, x1, y0, y1, z0, z1, k = '') => {
    fl([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], `seite ${k}`);
    fl([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], `front ${k}`);
    fl([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], `oben ${k}`);
  };
  // Kreise in den drei Ebenen (Niete, Bohrung, Nabe …)
  const kreisX = (x, y, z, r, k = 'niete', n = 14) => fl(Array.from({ length: n }, (_, i) => [x, y + Math.sin(i / n * TAU) * r, z + Math.cos(i / n * TAU) * r]), k);
  const kreisY = (x, y, z, r, k = 'niete', n = 14) => fl(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y, z + Math.sin(i / n * TAU) * r]), k);
  // Zylinder mit Achse in x (Rad, Motor, Welle): Mantel als Band, vordere Stirn als Vieleck
  const zylX = (x0, x1, y, z, r, k = '', n = 32) => {
    const kreis = (x) => Array.from({ length: n }, (_, i) => [x, y + Math.sin(i / n * TAU) * r, z + Math.cos(i / n * TAU) * r]);
    fl(kreis(x0).concat(kreis(x1).reverse()), `mantel ${k}`);
    fl(kreis(x1), `stirn ${k}`);
  };
  // Stehender Zylinder (Schraube, Kondensator)
  const zylY = (x, z, y0, y1, r, k = '', n = 16) => {
    const kreis = (y) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y, z + Math.sin(i / n * TAU) * r]);
    fl(kreis(y0).concat(kreis(y1).reverse()), `mantel ${k}`);
    fl(kreis(y1), `oben ${k}`);
  };
  // Profilrad: Reifen mit Stollen auf der sichtbaren Mantelhälfte, Felge, Nabe und Radbolzen
  const rad = (x0, x1, y, z, r) => {
    zylX(x0, x1, y, z, r, 'rad');
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * TAU;
      if (Math.sin(a) + Math.cos(a) > 0.12) linie([[x0, y + Math.sin(a) * r, z + Math.cos(a) * r], [x1, y + Math.sin(a) * r, z + Math.cos(a) * r]], 'profil');
    }
    kreisX(x1, y, z, r * 0.68, 'felge', 26);
    kreisX(x1, y, z, r * 0.24, 'nabe', 14);
    for (let i = 0; i < 5; i++) kreisX(x1, y + Math.sin(i / 5 * TAU) * r * 0.45, z + Math.cos(i / 5 * TAU) * r * 0.45, 2.1, 'niete', 8);
  };
  // Gezahnte Rotorscheibe mit Erleichterungsbohrungen
  const rotor = (x0, x1, y, z, r, zaehne = 8, hoch = 10) => {
    const n = 96;
    const rand = (x) => Array.from({ length: n }, (_, i) => {
      const a = i / n * TAU, phase = (a / (TAU / zaehne)) % 1;
      const rr = r + (phase < 0.16 ? hoch : phase < 0.3 ? hoch * (0.3 - phase) / 0.14 : 0);
      return [x, y + Math.sin(a) * rr, z + Math.cos(a) * rr];
    });
    fl(rand(x0).concat(rand(x1).reverse()), 'mantel rotor');
    fl(rand(x1), 'stirn rotor');
    kreisX(x1, y, z, r * 0.74, 'rille', 30);
    for (let i = 0; i < 6; i++) kreisX(x1, y + Math.sin(i / 6 * TAU) * r * 0.5, z + Math.cos(i / 6 * TAU) * r * 0.5, r * 0.13, 'loch', 12);
    kreisX(x1, y, z, r * 0.2, 'nabe', 14);
  };

  // ---------- 1 · Bodenraster: gibt dem Blatt Tiefe ----------
  const BODEN = -92;
  for (let i = -3; i <= 3; i++) linie([[i * 60, BODEN, -180], [i * 60, BODEN, 300]], 'boden');
  for (let j = -3; j <= 5; j++) linie([[-180, BODEN, j * 60], [180, BODEN, j * 60]], 'boden');

  // ---------- 2 · Achsen: wohin gehört was (liegen hinter den Teilen) ----------
  for (const x of [-48, 48]) for (const z of [-76, 44]) achse([x, 16, z], [x, 118, z]);       // Deckelschrauben
  achse([-128, 22, 0], [-64, 22, 0]); achse([64, 22, 0], [128, 22, 0]);                         // Seitenpanzer
  for (const z of [-40, 40]) { achse([-186, 16, z], [-52, 16, z]); achse([52, 16, z], [186, 16, z]); } // Radachsen
  achse([-18, 16, -34], [-18, 56, -34]); achse([32, 16, -38], [32, 52, -38]);                   // Akku, Platine
  achse([0, 30, 92], [0, 30, 150]);                                                             // Waffe
  achse([0, 8, 92], [0, -24, 250]);                                                             // Keil
  achse([0, 16, -150], [0, 16, -92]);                                                           // Heck

  // ---------- 3 · Heck: Rammbügel, Hauptschalter, Antenne ----------
  quader(-70, 70, 10, 22, -162, -152, 'buegel');
  quader(-70, -60, 10, 22, -152, -126, 'buegel'); quader(60, 70, 10, 22, -152, -126, 'buegel');
  quader(34, 54, 22, 31, -162, -152, 'schalter');
  linie([[-46, 22, -157], [-46, 104, -157]], 'antenne'); kreisY(-46, 104, -157, 3.2, 'kugel', 10);

  // ---------- 4 · Linke Räder und linker Seitenpanzer ----------
  rad(-210, -186, 16, -40, 30); rad(-210, -186, 16, 40, 30);
  quader(-134, -128, 2, 44, -96, 96, 'wand');
  for (const z of [-80, -40, 0, 40, 80]) for (const y of [10, 36]) kreisX(-128, y, z, 2, 'niete', 8);
  linie([[-128, 6, -90], [-128, 40, -30], [-128, 6, 30], [-128, 40, 90]], 'detail');

  // ---------- 5 · Wanne: Bodenplatte, Rahmen hinten und links, darin die Antriebe ----------
  quader(-64, 64, 0, 5, -92, 92, 'grund');
  for (const [x, z] of [[-26, -6], [26, -6], [0, 54]]) kreisY(x, 5.1, z, 9, 'loch', 18);
  quader(-64, -56, 5, 16, -92, 92, 'rahmen');
  quader(-56, 56, 5, 13, -92, -84, 'rahmen');
  // Antriebe: Motor (liegender Zylinder) am Getriebeblock, von hinten links nach vorn rechts
  const antrieb = (seite, z) => {
    if (seite < 0) { quader(-52, -32, 5, 27, z - 12, z + 12, 'getriebe'); zylX(-32, -6, 16, z, 9, 'motor'); }
    else { zylX(6, 32, 16, z, 9, 'motor'); quader(32, 52, 5, 27, z - 12, z + 12, 'getriebe'); kreisX(52, 16, z, 5, 'nabe', 12); }
  };
  antrieb(-1, -40); antrieb(1, -40); antrieb(-1, 40); antrieb(1, 40);
  // Kabelbaum von den Motoren zur Mitte
  linie([[-6, 18, -40], [0, 12, -34], [0, 12, 34], [-6, 18, 40]], 'kabel');
  linie([[6, 18, -40], [2, 12, -30], [2, 12, 30], [6, 18, 40]], 'kabel rot');
  quader(56, 64, 5, 16, -92, 92, 'rahmen');
  quader(-56, 56, 5, 13, 84, 92, 'rahmen');
  for (const z of [-80, -40, 0, 40, 80]) { kreisY(-60, 16.1, z, 2, 'niete', 8); kreisY(60, 16.1, z, 2, 'niete', 8); }

  // ---------- 6 · Rechter Seitenpanzer und rechte Räder ----------
  quader(128, 134, 2, 44, -96, 96, 'wand');
  for (const z of [-80, -40, 0, 40, 80]) for (const y of [10, 36]) kreisX(134, y, z, 2, 'niete', 8);
  linie([[134, 6, -90], [134, 40, -30], [134, 6, 30], [134, 40, 90]], 'detail');
  rad(186, 210, 16, -40, 30); rad(186, 210, 16, 40, 30);

  // ---------- 7 · Akku: Zellenpaket mit Polen und Spanngurt ----------
  quader(-42, 6, 56, 78, -62, -6, 'akku');
  for (const z of [-48, -34, -20]) linie([[-42, 78.1, z], [6, 78.1, z], [6, 56, z]], 'zelle');
  linie([[-20, 56, -6], [-20, 78.1, -6], [-20, 78.1, -62]], 'gurt'); linie([[-14, 56, -6], [-14, 78.1, -6], [-14, 78.1, -62]], 'gurt');
  quader(-36, -28, 78, 84, -16, -8, 'pol'); quader(-8, 0, 78, 84, -16, -8, 'pol rot');

  // ---------- 8 · Steuerung: Platine mit Chips, Kühlkörper und Kondensatoren ----------
  quader(12, 52, 52, 55, -64, -12, 'platine');
  linie([[16, 55.1, -60], [16, 55.1, -16], [48, 55.1, -16]], 'bahn'); linie([[22, 55.1, -60], [22, 55.1, -44], [48, 55.1, -44]], 'bahn');
  quader(18, 32, 55, 59, -40, -24, 'chip');
  for (let i = 0; i < 5; i++) quader(36 + i * 3.2, 37.6 + i * 3.2, 55, 66, -40, -20, 'kuehler');
  zylY(22, -54, 55, 67, 3.6, 'kondensator'); zylY(31, -54, 55, 67, 3.6, 'kondensator'); zylY(42, -54, 55, 63, 2.8, 'kondensator');

  // ---------- 9 · Deckelschrauben, schwebend auf ihren Achsen ----------
  for (const x of [-48, 48]) for (const z of [-76, 44]) { zylY(x, z, 88, 100, 2.2, 'schraube', 10); zylY(x, z, 100, 103, 4.6, 'schraube', 10); }

  // ---------- 10 · Waffe: Rotor zwischen zwei Türmen, Welle, Motor mit Riemen ----------
  quader(-28, -17, 5, 64, 150, 198, 'traeger');
  fl([[-17, 5, 150], [-17, 5, 198], [-17, 64, 186], [-17, 64, 162]], 'seite traeger');
  zylX(-38, -28, 44, 174, 4.5, 'welle', 14);
  rotor(-6, 6, 44, 174, 46);
  zylX(6, 17, 44, 174, 4.5, 'welle', 14);
  quader(17, 28, 5, 64, 150, 198, 'traeger');
  kreisX(28, 44, 174, 7, 'nabe', 14);
  zylX(28, 56, 18, 174, 10, 'motor');
  linie([[42, 28, 174], [42, 44, 181], [42, 51, 174]], 'riemen'); linie([[42, 8, 174], [42, 44, 167]], 'riemen');

  // ---------- 11 · Deckel: genietete Platte mit Wartungsklappe und Lüftungsschlitzen ----------
  quader(-64, 64, 118, 122, -92, 60, 'deckel');
  for (const z of [-84, -48, -12, 24, 52]) { kreisY(-58, 122.1, z, 2, 'niete', 8); kreisY(58, 122.1, z, 2, 'niete', 8); }
  for (const x of [-30, 0, 30]) { kreisY(x, 122.1, -86, 2, 'niete', 8); kreisY(x, 122.1, 54, 2, 'niete', 8); }
  linie([[-44, 122.1, -72], [4, 122.1, -72], [4, 122.1, -22], [-44, 122.1, -22], [-44, 122.1, -72]], 'detail');
  linie([[-38, 122.1, -47], [-2, 122.1, -47]], 'detail');
  for (let i = 0; i < 5; i++) linie([[20, 122.1, -70 + i * 9], [46, 122.1, -70 + i * 9]], 'detail');
  linie([[-44, 122.1, 4], [44, 122.1, 4], [44, 122.1, 40], [-44, 122.1, 40], [-44, 122.1, 4]], 'detail fein');

  // ---------- 12 · Keil: schräge Platte mit Rippen, weit nach vorn unten gezogen ----------
  const KY = -44;
  fl([[64, KY, 250], [64, KY + 34, 250], [64, KY, 326]], 'seite keil');
  fl([[-64, KY + 34, 250], [64, KY + 34, 250], [64, KY, 326], [-64, KY, 326]], 'oben keil');
  fl([[-64, KY, 326], [64, KY, 326], [64, KY - 4, 326], [-64, KY - 4, 326]], 'front keil');
  for (const x of [-40, -14, 14, 40]) linie([[x, KY + 34, 250], [x, KY, 326]], 'detail');
  for (const x of [-52, 52]) kreisY(x, KY + 30, 259, 2.2, 'niete', 8);

  // ---------- zeichnen ----------
  const alle = teile.filter((t) => t.klasse !== 'boden').flatMap((t) => t.pts); // das Raster darf über den Rand laufen
  const xs = alle.map((p) => p[0]), ys = alle.map((p) => p[1]);
  const x0 = Math.min(...xs) - 12, y0 = Math.min(...ys) - 12, w = Math.max(...xs) - x0 + 12, h = Math.max(...ys) - y0 + 12;
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`);
  svg.setAttribute('class', 'explosions-zeichnung');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = teile.map((t) => `<${t.art} class="${t.klasse}" points="${t.pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}"/>`).join('');
  const an = (x, y, z) => { const p = P(x, y, z); return [(p[0] - x0) / w, (p[1] - y0) / h]; };
  return { bild: svg, anker: { waffe: an(6, 92, 174), front: an(-34, -24, 290), deckel: an(-40, 122, -60), rechts: an(210, 34, 40), akku: an(-30, 78, -34), steuerung: an(40, 62, -30) } };
}
