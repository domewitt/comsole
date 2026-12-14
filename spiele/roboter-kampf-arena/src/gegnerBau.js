// Von Hand gebaute Gegner der Leiter: je Stufe ein eigener Entwurf aus Grundformen, Teilfarben, Rumpf, Keil- und Radform.
// Konzept: werkzeug/galerie/gegner-konzept.md – jedes Motiv nur einmal, nichts schwebt, nichts steckt in Rad oder Waffe.
// Prüfen: werkzeug/galerie/pruef.html?n=1,2,3 (vier Blickwinkel je Bot).
//
// Lage der Grundformen (mm):
//   oben   u quer (+ rechts), v längs (− vorne), n Abstand über dem Deckel; Höhe h zeigt nach oben
//   vorne  u quer, v Höhe ab Wandmitte, n Abstand vor der Stirn; h zeigt nach vorn
//   hinten u quer (gespiegelt), v Höhe ab Wandmitte, n Abstand hinter dem Heck; h zeigt nach hinten
//   seite  u längs (− vorne), v Höhe ab Wandmitte, n Abstand außen; beidseitig gespiegelt (seite: 'rechts'/'links' für eine)
//   waffe  dreht und schlägt mit. Spinner/Säge/Trommel: u Abstand von der Achse, v Versatz entlang der Achse, n Winkel, anzahl
//          Kopien rundum. Arme (Hammer, Flipper, Crusher): u quer, v längs (Kopf bei v = −laenge), n hoch – der Hammer liegt in
//          Ruhe umgeklappt nach hinten, dort zeigt n < 0 nach oben
//   rad    sitzt auf jeder Radflanke und dreht mit
// Teilfarben (teile): waende, deckel, stirn, radschutz, front, waffe, heckwaffe, traeger, grund, reifen, felgen, nabe, zaehne
// Waffenformen (wf): vspinner Schwungscheibe/Schlagbalken/Dreistern/Schlagring/Schwerscheibe · hspinner Balken/Scheibe/Sichel/
//   Dreiflügel · trommel Zahntrommel/Eierschläger/Schaufelrad/Nockenwalze · saege Kreissäge/Hakenzahn/Trennscheibe/Wellenschliff ·
//   flipper Schaufel/Baggerschaufel/Rundschaufel/Gabel/Klassiker · crusher Wangenarm/Hydraulik/Fachwerk/Doppeldorn/Stachel ·
//   hammer Axt/Vorschlaghammer/Eispickel/Doppelaxt/Morgenstern
// Keil: Auffahrkeil/Schaufel/Pflug/Rammkeil/Schild · Rad: Profil/Stollen/Slick/Vollgummi/Speiche/Walzenrad ·
//   Felge: Zum Reifen/Vollscheibe/Fünfspeiche/Dreispeiche/Stern/Lochfelge/Turbine/Vielspeiche/Kreuz

const F = (art, ort, w) => ({ typ: `form-${art}`, ort, finish: 'glanz', u: 0, v: 0, n: 0, rx: 0, ry: 0, rz: 0, ...(ort === 'seite' ? { seite: 'beide' } : {}), ...w });
export const O = (art, w) => F(art, 'oben', w);
export const VO = (art, w) => F(art, 'vorne', w);
export const HI = (art, w) => F(art, 'hinten', w);
export const SE = (art, w) => F(art, 'seite', w);
export const AW = (art, w) => F(art, 'waffe', { waffe: 'haupt', anzahl: 1, finish: 'metall', ...w });
export const AR = (art, w) => F(art, 'rad', { anzahl: 1, finish: 'metall', ...w });
// Glied auf dem Deck: Zylinder von Punkt a nach b, je [u, v, n] im Rahmen „oben“ (n = Höhe der Mittellinie über dem Deckel);
// für Beine, Arme, Rüssel und Fühler. Kette: glieder([p0, p1, p2 …], [d0, d1 …], w) mit Gelenkkugeln dazwischen.
const r1 = (x) => Math.round(x * 10) / 10;
export const GL = (a, b, d, w) => {
  const [du, dv, dn] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(du, dv, dn);
  return O('zylinder', { b: d, h: r1(L), t: d, u: r1((a[0] + b[0]) / 2), v: r1((a[1] + b[1]) / 2), n: r1((a[2] + b[2]) / 2 - L / 2),
    rz: r1(-Math.asin(du / L) * 180 / Math.PI), rx: r1(Math.atan2(dv, dn) * 180 / Math.PI), ...w });
};
export const glieder = (p, d, w) => p.slice(1).flatMap((b, i) => [GL(p[i], b, d[i], w),
  ...(i < p.length - 2 ? [O('kugel', { b: d[i], h: d[i], t: d[i], u: b[0], v: b[1], n: b[2] - d[i] / 2, ...w })] : [])]);

// Häufige Töne
export const C = {
  weiss: '#f5f5f0', schwarz: '#16181b', chrom: '#d5d9de~chrom', gold: '#e0b23a~gold', stahl: '#9aa0a8', dunkelstahl: '#4a4f57',
  holz: '#8a5a33', dunkelholz: '#5a3a22', rot: '#c8322b', gelb: '#ffbe0b', orange: '#ff8a1f', gruen: '#3f8f3a', blau: '#2f6fbf',
  rosa: '#f4acb7', creme: '#f3ead8', braun: '#6b4226', grau: '#8d9096',
};

export const BAU = {
  // 1 Rhino – Nashorn: graue, runde Haut, ein großes Horn vorn, ein kleines dahinter, Ohren hinten
  1: { farbe: '#7d807c', akzent: '#5c5f5b', stil: 'organisch', keil: 3, rad: 1, felge: 1,
    teile: { waende: '#7d807c', deckel: '#868985', stirn: '#7d807c', radschutz: '#6f726e', front: '#5c5f5b', reifen: '#2a2b2a', felgen: '#5c5f5b', nabe: '#4a4c49' },
    deko: [
      O('kegel', { b: 34, h: 70, t: 40, v: -58, rx: -18, farbe: '#d9d2bf', finish: 'matt' }),
      O('kegel', { b: 20, h: 30, t: 22, v: -22, rx: -12, farbe: '#cfc7b2', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        O('kugel', { b: 8, h: 30, t: 20, u: s * 38, v: 56, n: -3, rz: -s * 25, farbe: '#6f726e', finish: 'matt' }),
        O('kugel', { b: 3, h: 22, t: 13, u: s * 37, v: 52, n: 0, rz: -s * 25, farbe: '#c9a3a3', finish: 'matt' })]),
      SE('kugel', { b: 9, h: 5, t: 9, u: -50, v: 8, farbe: C.schwarz }),
      HI('zylinder', { b: 6, h: 26, t: 6, v: 4, farbe: '#5c5f5b', finish: 'matt' }),
    ] },
  // 2 Madame Porcelaine – Porzellan: weiß, rosa Rand, Goldkante, nur eine Teetasse auf der Untertasse
  2: { farbe: C.weiss, akzent: '#d4a64a', stil: 'organisch', keil: 0, rad: 4, felge: 7,
    teile: { waende: C.weiss, deckel: C.weiss, stirn: '#f4c2cc', radschutz: '#f4c2cc', front: C.gold, waffe: C.gold, traeger: C.weiss, reifen: C.weiss, felgen: C.gold, nabe: C.gold, zaehne: C.gold },
    deko: [
      O('zylinder', { b: 74, h: 4, t: 74, v: 15, farbe: C.weiss }),
      O('ring', { b: 76, h: 3, t: 76, v: 15, n: 2, farbe: C.gold, finish: 'metall' }),
      O('zylinder', { b: 42, h: 30, t: 42, v: 15, n: 4, farbe: C.weiss }),
      O('ring', { b: 44, h: 3, t: 44, v: 15, n: 31, farbe: C.gold, finish: 'metall' }),
      O('zylinder', { b: 36, h: 2, t: 36, v: 15, n: 32, farbe: '#7a4a2a' }),
      O('ring', { b: 22, h: 5, t: 22, u: 23, v: 15, n: 16, rx: 90, farbe: C.weiss }),
      SE('kugel', { b: 14, h: 3, t: 14, u: -20, v: 2, farbe: '#e86f8a' }), SE('kugel', { b: 10, h: 3, t: 10, u: -5, v: -6, farbe: '#7fb069' }),
    ] },
  // 3 Plowboy – grüner Trecker: Motorhaube vorn, Kabine hinten, Auspuff, gelbe Felgen und Ladegabel
  3: { farbe: '#3f8f3a', akzent: C.gelb, stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#3f8f3a', deckel: '#3f8f3a', stirn: '#2f6e2c', radschutz: '#2f6e2c', front: C.gelb, reifen: '#1d1e1d', felgen: C.gelb, nabe: C.gelb },
    deko: [
      O('quader', { b: 62, h: 30, t: 76, v: -50, farbe: '#3f8f3a' }),
      O('quader', { b: 50, h: 18, t: 4, v: -89, n: 6, farbe: C.schwarz }),
      O('zylinder', { b: 9, h: 46, t: 9, u: 20, v: -60, n: 30, farbe: C.schwarz, finish: 'matt' }),
      O('zylinder', { b: 12, h: 6, t: 12, u: 20, v: -60, n: 76, farbe: C.schwarz, finish: 'matt' }),
      ...[[-38, 14], [38, 14], [-38, 76], [38, 76]].map(([u, v]) => O('quader', { b: 6, h: 62, t: 6, u, v, farbe: C.schwarz, finish: 'matt' })),
      O('quader', { b: 92, h: 6, t: 74, v: 45, n: 62, farbe: C.weiss }),
      O('quader', { b: 24, h: 6, t: 20, v: 100, n: -6, farbe: C.schwarz, finish: 'metall' }),
    ] },
  // 4 Hoopla – Zirkus-Wurfbude: rot-weiß gestreift, blaue Radkästen, Gold an Schaufelkante und Naben
  4: { farbe: '#d62839', akzent: C.gold, stil: 'eckig', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#d62839', deckel: C.weiss, stirn: C.weiss, radschutz: '#1d4e89', front: C.gold, waffe: '#d62839', reifen: C.weiss, felgen: '#1d4e89', nabe: C.gold },
    deko: [
      ...[-45, -15, 15, 45].map((u) => SE('quader', { b: 12, h: 2, t: 22, u, v: 0, farbe: C.weiss, finish: 'matt' })),
    ] },
  // 5 Sargnagel – Sarg mit Kreuz und einem Nagel, Totenkopf auf dem Hammerkopf, alles in Grau und Holz
  5: { farbe: '#4a4d52', akzent: '#8d9096', stil: 'eckig', keil: 0, rad: 0, felge: 1, wf: 1,
    teile: { waende: '#3a3d42', deckel: '#4a4d52', stirn: '#3a3d42', radschutz: '#3a3d42', front: '#8d9096', waffe: '#8d9096', traeger: '#5a3a22', reifen: '#1d1e1d', felgen: '#4a4d52', nabe: '#8d9096' },
    deko: [
      O('quader', { b: 42, h: 14, t: 100, u: -36, v: 15, farbe: '#4b2e1c', finish: 'matt' }),
      O('quader', { b: 38, h: 4, t: 94, u: -36, v: 15, n: 14, farbe: '#6b4226', finish: 'matt' }),
      O('quader', { b: 7, h: 3, t: 46, u: -36, v: 12, n: 18, farbe: C.gold, finish: 'metall' }),
      O('quader', { b: 26, h: 3, t: 7, u: -36, v: 0, n: 18, farbe: C.gold, finish: 'metall' }),
      O('zylinder', { b: 8, h: 58, t: 8, u: 38, v: 30, farbe: C.stahl, finish: 'metall' }),
      O('zylinder', { b: 22, h: 6, t: 22, u: 38, v: 30, n: 58, farbe: C.stahl, finish: 'metall' }),
      AW('kugel', { b: 30, h: 28, t: 30, u: 0, v: -128, n: -58, farbe: '#efe9dc', finish: 'matt' }),
      AW('kugel', { b: 8, h: 6, t: 8, u: -7, v: -142, n: -50, farbe: C.schwarz, finish: 'matt' }),
      AW('kugel', { b: 8, h: 6, t: 8, u: 7, v: -142, n: -50, farbe: C.schwarz, finish: 'matt' }),
    ] },
  // 6 Glasscutter – Kristall: violett-eisblau, eine Druse aus vielen schrägen Kristallspitzen hinten, Facetten an den Seiten
  6: { farbe: '#b9a7ff', akzent: '#e8f4ff', stil: 'eckig', keil: 3, rad: 2, felge: 4,
    teile: { waende: '#9d86f0', deckel: '#c9bbff', stirn: '#8b72e8', radschutz: '#8b72e8', front: '#e0ecff~chrom', waffe: '#e8f4ff~chrom', traeger: '#9d86f0', reifen: '#2a2440', felgen: '#c9bbff', nabe: '#e8f4ff~chrom' },
    deko: [
      ...[[0, 40, 0, 70, 22, 0, 0], [-22, 30, 0, 52, 18, 14, -18], [22, 34, 0, 48, 18, -12, 20], [-34, 52, 0, 36, 14, -8, -30], [30, 58, 0, 40, 15, -20, 26],
        [-10, 60, 0, 30, 12, -26, -8], [12, 18, 0, 34, 13, 22, 8], [-40, 8, 0, 26, 11, 18, -34], [40, 6, 0, 30, 12, 16, 34]]
        .map(([u, v, n, h, b, rx, rz], i) => O('pyramide', { b, h, t: b, u, v, n, rx, rz, ry: i * 23, farbe: ['#e3d9ff', '#b9e6ff', '#d4c4ff'][i % 3] })),
      ...[-40, 0, 40].map((u) => SE('pyramide', { b: 22, h: 10, t: 22, u, v: 2, ry: 45, farbe: '#d4c4ff' })),
      HI('pyramide', { b: 30, h: 16, t: 30, v: 4, ry: 45, farbe: '#b9e6ff' }),
    ] },
  // 7 Buzzkill – Biene: gelb mit schwarzen Bändern, zwei große Flügel, Fühler an der Stirn, Stachel hinten
  7: { farbe: '#ffc31f', akzent: C.schwarz, stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#ffc31f', deckel: '#ffc31f', stirn: C.schwarz, radschutz: C.schwarz, waffe: '#2b2b2b', traeger: C.schwarz, reifen: C.schwarz, felgen: '#ffc31f', nabe: C.schwarz },
    deko: [
      ...[-2, 28, 58].map((v) => O('quader', { b: 92, h: 2, t: 12, v, farbe: C.schwarz, finish: 'matt' })),
      O('kugel', { b: 50, h: 5, t: 90, u: -38, v: 30, n: 6, rz: 18, ry: -25, farbe: '#eaf6ff' }),
      O('kugel', { b: 50, h: 5, t: 90, u: 38, v: 30, n: 6, rz: -18, ry: 25, farbe: '#eaf6ff' }),
      O('zylinder', { b: 10, h: 12, t: 10, v: 30, farbe: C.schwarz }),
      O('zylinder', { b: 4, h: 44, t: 4, u: -14, v: -6, n: -2, rx: -28, rz: 14, farbe: C.schwarz }),
      O('zylinder', { b: 4, h: 44, t: 4, u: 14, v: -6, n: -2, rx: -28, rz: -14, farbe: C.schwarz }),
      O('kugel', { b: 9, h: 9, t: 9, u: -20, v: -18, n: 36, farbe: C.schwarz }),
      O('kugel', { b: 9, h: 9, t: 9, u: 20, v: -18, n: 36, farbe: C.schwarz }),
      HI('kegel', { b: 18, h: 44, t: 18, v: 2, farbe: C.schwarz }),
    ] },
  // 8 Shellshock – Schildkröte: hoher grüner Panzer mit Schildplatten, Kopf vorn auf dem Deckel, kurzer Schwanz
  8: { farbe: '#4f7a3a', akzent: '#8a6a3a', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#3f6a2e', deckel: '#3f6a2e', stirn: '#3f6a2e', radschutz: '#35592a', front: '#4f7a3a', waffe: '#8a6a3a', traeger: '#6b8f4e', reifen: '#2b3020', felgen: '#a7c957', nabe: '#3f6a2e' },
    deko: [
      O('halbkugel', { b: 118, h: 46, t: 118, v: 12, farbe: '#3f6a2e', finish: 'matt' }),
      O('halbkugel', { b: 34, h: 6, t: 34, v: 12, n: 40, farbe: '#5a8a3e', finish: 'matt' }),
      ...[0, 60, 120, 180, 240, 300].map((w) => O('halbkugel', { b: 30, h: 8, t: 30, u: Math.round(Math.sin(w * Math.PI / 180) * 34), v: 12 + Math.round(Math.cos(w * Math.PI / 180) * 34), n: 26, rx: Math.round(-Math.cos(w * Math.PI / 180) * 34), rz: Math.round(Math.sin(w * Math.PI / 180) * 34), farbe: '#5a8a3e', finish: 'matt' })),
      O('kugel', { b: 34, h: 30, t: 40, v: -56, n: 2, farbe: '#8fae6a', finish: 'matt' }),
      O('kugel', { b: 7, h: 7, t: 7, u: -10, v: -70, n: 20, farbe: C.schwarz }), O('kugel', { b: 7, h: 7, t: 7, u: 10, v: -70, n: 20, farbe: C.schwarz }),
      HI('kegel', { b: 14, h: 22, t: 14, v: -4, farbe: '#8fae6a', finish: 'matt' }),
    ] },
  // 9 Kneifzwerg – Hummer: knallrot, Augen auf Stielen, lange Fühler nach vorn, Schwanzfächer hinten; die Zange ist die Schere
  9: { farbe: '#c8322b', akzent: '#e04a3a', stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#c8322b', deckel: '#d8443a', stirn: '#b02a24', radschutz: '#b02a24', front: '#e04a3a', waffe: '#e04a3a', traeger: '#b02a24', zaehne: '#f3ead8', reifen: '#3a1512', felgen: '#e04a3a', nabe: '#f3ead8' },
    deko: [
      ...[-42, 42].flatMap((u) => [O('zylinder', { b: 5, h: 26, t: 5, u, v: -50, farbe: '#b02a24' }), O('kugel', { b: 12, h: 12, t: 12, u, v: -50, n: 24, farbe: C.schwarz })]),
      O('zylinder', { b: 5, h: 70, t: 5, u: -30, v: -62, n: -30, rx: -62, rz: 12, farbe: '#b02a24' }),
      O('zylinder', { b: 5, h: 70, t: 5, u: 30, v: -62, n: -30, rx: -62, rz: -12, farbe: '#b02a24' }),
      ...[20, 42, 62].map((v, i) => O('halbzylinder', { b: 100 - i * 14, h: 10, t: 18, v, u: 0, rx: 0, farbe: '#b02a24', finish: 'glanz' })).map((d) => ({ ...d, u: d.u })),
      O('kugel', { b: 84, h: 6, t: 44, v: 86, n: -4, farbe: '#d8443a' }),
      ...[-24, 0, 24].map((u) => O('quader', { b: 2, h: 7, t: 22, u, v: 94, n: -4.5, ry: u / 2, farbe: '#b02a24', finish: 'matt' })),
    ] },
  // 11 Laundromat – Waschmaschine: weiß, Bullauge mit Chromring und Wäsche dahinter, Bedienblende mit Knöpfen hinten
  11: { farbe: C.weiss, akzent: '#9aa0a8', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: C.weiss, deckel: C.weiss, stirn: '#e8e9e4', radschutz: '#e8e9e4', front: '#9aa0a8', waffe: '#c9ced6~chrom', traeger: '#e8e9e4', reifen: '#3a3d42', felgen: C.weiss, nabe: '#9aa0a8' },
    deko: [
      O('zylinder', { b: 70, h: 3, t: 70, v: 10, farbe: '#5aa9e6' }),
      O('ring', { b: 78, h: 8, t: 78, v: 10, n: 1, farbe: C.chrom, finish: 'metall' }),
      O('halbkugel', { b: 30, h: 5, t: 22, u: -12, v: 4, n: 3, farbe: '#ff5d8f', finish: 'matt' }),
      O('halbkugel', { b: 26, h: 5, t: 20, u: 12, v: 18, n: 3, farbe: '#ffd60a', finish: 'matt' }),
      O('quader', { b: 100, h: 16, t: 16, v: 60, farbe: '#e8e9e4' }),
      O('zylinder', { b: 14, h: 5, t: 14, u: -30, v: 60, n: 16, farbe: C.chrom, finish: 'metall' }),
      O('quader', { b: 24, h: 2, t: 8, u: 8, v: 58, n: 16, farbe: '#3a86ff' }),
      O('kugel', { b: 6, h: 6, t: 6, u: 34, v: 60, n: 15, farbe: '#80ed99' }),
    ] },
  // 10 Der Schrotthändler – rostiger Schieber mit einem Schrotthaufen obendrauf: Bleche, Altreifen, Rohr, Radkappe; Krone vorn
  10: { farbe: '#6e4a2e', akzent: '#8d9096', stil: 'eckig', keil: 0, rad: 1, felge: 5, krone: { v: -58 },
    teile: { waende: '#6e4a2e', deckel: '#7d5a3a', stirn: '#5a3a22', radschutz: '#4a4f57', front: '#8d9096', reifen: '#1d1e1d', felgen: '#a0522d', nabe: '#4a4f57' },
    deko: [
      O('quader', { b: 64, h: 8, t: 54, u: -8, v: 30, rz: 6, rx: -5, farbe: '#8b4513', finish: 'matt' }),
      O('quader', { b: 42, h: 5, t: 40, u: 16, v: 14, n: 6, rz: -12, ry: 30, farbe: '#5f6b73', finish: 'metall' }),
      O('ring', { b: 42, h: 12, t: 42, u: -30, v: 56, n: 2, rx: 70, farbe: '#222222', finish: 'matt' }),
      O('zylinder', { b: 12, h: 76, t: 12, u: 24, v: 44, n: -28, rx: 90, ry: 25, farbe: '#9aa0a8', finish: 'metall' }),
      O('quader', { b: 26, h: 22, t: 26, u: 34, v: 72, rz: 5, farbe: '#b5651d', finish: 'matt' }),
      O('zylinder', { b: 30, h: 3, t: 30, u: -18, v: 8, n: 9, rx: 18, rz: -10, farbe: C.chrom, finish: 'metall' }),
      O('quader', { b: 8, h: 30, t: 8, u: 4, v: 34, n: 8, rz: 25, rx: 15, farbe: '#7a7f86', finish: 'metall' }),
    ] },
  // 12 Pagliaccio – Clown: rot-gelb-blau, oben frei; Clownsgesicht mit roter Nase am Heck, orange Haarbüschel daneben, Tupfen an den Seiten
  12: { farbe: '#e63946', akzent: '#ffd60a', stil: 'organisch', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#e63946', deckel: '#ffd60a', stirn: '#1d4e89', radschutz: '#1d4e89', front: '#ffd60a', waffe: '#ffd60a', traeger: '#1d4e89', reifen: C.weiss, felgen: '#e63946', nabe: '#ffd60a' },
    deko: [
      HI('zylinder', { b: 32, h: 3, t: 32, v: 0, farbe: C.weiss, finish: 'matt' }),
      HI('kugel', { b: 6, h: 4, t: 6, u: -7, v: 6, n: 3, farbe: C.schwarz }), HI('kugel', { b: 6, h: 4, t: 6, u: 7, v: 6, n: 3, farbe: C.schwarz }),
      HI('kugel', { b: 11, h: 10, t: 11, v: -1, n: 4, farbe: '#d00000' }),
      HI('quader', { b: 16, h: 2, t: 3, v: -9, n: 3, farbe: '#d00000', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [HI('kugel', { b: 16, h: 12, t: 14, u: s * 24, v: 6, farbe: '#ff7b00', finish: 'matt' }), HI('kugel', { b: 13, h: 10, t: 12, u: s * 28, v: -5, farbe: '#ff9f1c', finish: 'matt' })]),
      SE('zylinder', { b: 14, h: 2, t: 14, u: -8, v: 4, farbe: C.weiss, finish: 'matt' }), SE('zylinder', { b: 10, h: 2, t: 10, u: 12, v: -6, farbe: '#ffd60a', finish: 'matt' }),
    ] },
  // 13 Forktongue – Drache mit zwei Köpfen: violette Schuppen, türkiser Rückenkamm, Hörner und Augen an beiden Enden, Flügel seitlich
  13: { farbe: '#5a3fd6', akzent: '#3ee0d0', stil: 'organisch', keil: 0, rad: 2, felge: 6,
    teile: { waende: '#4a2fc0', deckel: '#5a3fd6', stirn: '#3e25a8', radschutz: '#3e25a8', waffe: '#c9ced6~chrom', heckwaffe: '#c9ced6~chrom', traeger: '#3e25a8', reifen: '#1b1530', felgen: '#3ee0d0', nabe: '#3e25a8' },
    deko: [
      ...[-24, -8, 8, 24].map((v, i) => O('kegel', { b: 12, h: 18 - Math.abs(i - 1.5) * 3, t: 12, u: 0, v, farbe: '#3ee0d0' })),
      ...[-1, 1].flatMap((e) => [-1, 1].flatMap((s) => [
        O('kegel', { b: 8, h: 20, t: 8, u: s * 20, v: e * 30, rx: e * 30, rz: -s * 20, farbe: '#efe6d0', finish: 'matt' }),
        O('kugel', { b: 9, h: 7, t: 9, u: s * 13, v: e * 36, farbe: '#ffe14d' })])),
      SE('prisma', { b: 50, h: 3, t: 30, u: 0, v: 18, rz: 0, farbe: '#3ee0d0' }),
    ] },
  // 14 Rostfrei – Edelstahlspüle: alles gebürsteter Stahl, ein Becken mit Abfluss, Wasserhahn mit Hebel; der Hammer ist der Fleischklopfer
  14: { farbe: '#b9bec4', akzent: '#e0e3e6', stil: 'eckig', keil: 3, rad: 3, felge: 1, wf: 1,
    teile: { waende: '#a9aeb4', deckel: '#c3c7cc', stirn: '#a9aeb4', radschutz: '#9aa0a8', front: '#c3c7cc~chrom', waffe: '#d5d9de~chrom', traeger: '#a9aeb4', reifen: '#202224', felgen: '#c3c7cc', nabe: '#d5d9de~chrom' },
    deko: [
      O('quader', { b: 40, h: 4, t: 70, u: -36, v: 10, farbe: '#d5d9de', finish: 'metall' }),
      O('quader', { b: 32, h: 2, t: 62, u: -36, v: 10, n: 3, farbe: '#7d838a', finish: 'metall' }),
      O('zylinder', { b: 9, h: 1, t: 9, u: -36, v: 24, n: 5, farbe: '#2b2e33' }),
      O('zylinder', { b: 12, h: 4, t: 12, u: 38, v: 34, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 7, h: 40, t: 7, u: 38, v: 34, n: 4, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 7, h: 26, t: 7, u: 38, v: 23, n: 29, rx: 90, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 7, h: 10, t: 7, u: 38, v: 10, n: 32, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('quader', { b: 4, h: 4, t: 16, u: 38, v: 44, n: 30, rx: -30, farbe: C.schwarz, finish: 'matt' }),
    ] },
  // 15 Short Fuse – Comic-Bombe: schwarz und rund, Kappe, kurze Zündschnur mit sprühendem Funken, ein Glanzpunkt
  15: { farbe: '#1b1c1f', akzent: '#ff8a1f', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#1b1c1f', deckel: '#232428', stirn: '#1b1c1f', radschutz: '#2b2d31', waffe: '#4a4f57', traeger: '#2b2d31', reifen: '#141516', felgen: '#3a3d42', nabe: '#ff8a1f' },
    deko: [
      O('halbkugel', { b: 84, h: 38, t: 84, v: 22, farbe: '#1f2024' }),
      O('zylinder', { b: 20, h: 10, t: 20, v: 22, n: 34, farbe: '#5f646b', finish: 'metall' }),
      O('zylinder', { b: 4, h: 24, t: 4, v: 22, n: 44, rx: 15, farbe: '#d9c39a', finish: 'matt' }),
      O('kugel', { b: 11, h: 11, t: 11, v: 25, n: 66, farbe: '#ff8a1f' }),
      ...[[-50, 0], [50, 0], [0, 50], [0, -50], [-30, 30]].map(([rx, rz]) => O('kegel', { b: 4, h: 13, t: 4, v: 25, n: 62, rx, rz, farbe: '#ffd60a' })),
      O('kugel', { b: 12, h: 8, t: 16, u: -20, v: 8, n: 30, rx: 30, rz: 30, farbe: '#f5f5f0' }),
    ] },
  // 16 Matador – Stierkämpfer: schwarzer Anzug mit goldenen Tressen, das rote Tuch ist die Flipperschaufel, Montera-Hut am Heck, vorn an den Flanken die Hörner des Stiers
  16: { farbe: '#16181b', akzent: C.gold, stil: 'eckig', keil: 0, rad: 2, felge: 4,
    teile: { waende: '#16181b', deckel: '#16181b', stirn: '#16181b', radschutz: '#c9a227', front: '#c1121f', waffe: '#c1121f', reifen: '#16181b', felgen: '#e0b23a', nabe: '#e0b23a~gold' },
    deko: [
      AW('quader', { b: 116, h: 2, t: 8, u: 0, v: -100, n: 2, farbe: C.gold }),
      HI('halbzylinder', { b: 46, h: 10, t: 16, v: 4, farbe: '#111111', finish: 'matt' }),
      HI('kugel', { b: 13, h: 10, t: 13, u: -24, v: 6, farbe: '#111111', finish: 'matt' }), HI('kugel', { b: 13, h: 10, t: 13, u: 24, v: 6, farbe: '#111111', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        SE('zylinder', { b: 14, h: 40, t: 14, u: -30, v: 4, seite: s > 0 ? 'rechts' : 'links', farbe: '#3d2b1f', finish: 'matt' }),
        SE('kegel', { b: 13, h: 44, t: 13, u: -30, v: 4, n: 40, seite: s > 0 ? 'rechts' : 'links', farbe: '#efe6cf', finish: 'matt' })]),
    ] },
  // 17 Sawcula – Vampir: schwarz mit blutrotem Futter, hoher Umhangkragen hinten, rote Augen und weiße Eckzähne an der Stirn
  17: { farbe: '#1a1a22', akzent: '#8b0000', stil: 'eckig', keil: 0, rad: 2, felge: 4,
    teile: { waende: '#1a1a22', deckel: '#22222c', stirn: '#1a1a22', radschutz: '#5c0a14', front: '#22222c', waffe: '#c9ced6~chrom', traeger: '#2b2b36', reifen: '#111114', felgen: '#8b0000', nabe: '#c9ced6~chrom' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        O('quader', { b: 52, h: 60, t: 4, u: s * 28, v: 62, n: -4, rx: -12, rz: -s * 16, farbe: '#1a1a22', finish: 'matt' }),
        O('quader', { b: 46, h: 54, t: 2, u: s * 27, v: 58, n: -3, rx: -12, rz: -s * 16, farbe: '#8b0000' }),
      ]),
      O('quader', { b: 70, h: 3, t: 40, v: 30, farbe: '#5c0a14', finish: 'matt' }),
      VO('kugel', { b: 8, h: 4, t: 8, u: -24, v: 8, farbe: '#ff1a1a' }), VO('kugel', { b: 8, h: 4, t: 8, u: 24, v: 8, farbe: '#ff1a1a' }),
      ...[-1, 1].map((s) => VO('kegel', { b: 10, h: 26, t: 10, u: s * 12, v: -2, n: 1, rx: 90, farbe: C.weiss, finish: 'glanz' })),
    ] },
  // 18 Chopper – Hubschrauber in Oliv: der Rotor ist die Waffe, Glaskanzel oben auf dem Rumpfblock hinter dem Rotorkreis, Triebwerk, Heckausleger mit Leitwerk und Heckrotor
  18: { farbe: '#4b5320', akzent: '#2b2b2b', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#4b5320', deckel: '#5a6330', stirn: '#4b5320', radschutz: '#3a3f1f', waffe: '#2b2b2b', traeger: '#3a3f1f', reifen: '#16181b', felgen: '#5a6330', nabe: '#2b2b2b' },
    deko: [
      O('quader', { b: 44, h: 14, t: 40, v: 42, farbe: '#3a3f1f', finish: 'matt' }),
      O('halbkugel', { b: 40, h: 26, t: 36, v: 40, n: 14, farbe: '#8ecae6~chrom' }),
      O('zylinder', { b: 10, h: 12, t: 10, u: -16, v: 62, n: 8, rx: 90, farbe: C.dunkelstahl, finish: 'metall' }),
      HI('zylinder', { b: 12, h: 70, t: 12, v: 8, farbe: '#4b5320' }),
      HI('quader', { b: 3, h: 14, t: 26, v: 18, n: 56, farbe: '#4b5320' }),
      HI('zylinder', { b: 26, h: 2, t: 26, u: 6, v: 16, n: 62, rz: 90, farbe: '#2b2b2b', finish: 'metall' }),
      SE('quader', { b: 30, h: 2, t: 14, u: -20, v: 4, farbe: '#ffffff', finish: 'matt' }),
    ] },
  // 19 Totem – Totempfahl: Holzbraun mit Türkis, Rot und Gelb; geschnitzte Köpfe am Hammerstiel, Donnervogel-Schwingen an den Seiten
  19: { farbe: '#7a4a2a', akzent: '#2a9d8f', stil: 'eckig', keil: 0, rad: 1, felge: 1, wf: 0,
    teile: { waende: '#7a4a2a', deckel: '#8a5a33', stirn: '#6a3e22', radschutz: '#2a9d8f', front: '#2a9d8f', waffe: '#5a3a22', traeger: '#8a5a33', reifen: '#1d1e1d', felgen: '#e9c46a', nabe: '#c1121f' },
    deko: [
      ...[[-38, '#2a9d8f'], [-74, '#c1121f'], [-110, '#e9c46a']].flatMap(([v, f]) => [
        AW('quader', { b: 26, h: 22, t: 30, u: 0, v, n: -11, farbe: f, finish: 'matt' }),
        AW('kugel', { b: 7, h: 5, t: 7, u: -6, v: v - 6, n: -14, farbe: C.schwarz }), AW('kugel', { b: 7, h: 5, t: 7, u: 6, v: v - 6, n: -14, farbe: C.schwarz }),
        AW('quader', { b: 12, h: 3, t: 4, u: 0, v: v + 8, n: -13, farbe: C.weiss })]),
      ...[-1, 1].map((s) => O('prisma', { b: 30, h: 4, t: 70, u: s * 42, v: 0, rz: s * 8, farbe: '#2a9d8f', finish: 'matt' })),
      ...[-1, 1].map((s) => O('prisma', { b: 18, h: 3, t: 50, u: s * 44, v: 0, n: 3, rz: s * 8, farbe: '#c1121f', finish: 'matt' })),
    ] },
  // 20 Eiserne Lady – eiserne Burgherrin: Eisengrau mit Nieten, aufrechtes Wappenschild in Rot und Gold hinten, Krone frei davor
  20: { farbe: '#4a4f57', akzent: C.gold, stil: 'eckig', keil: 4, rad: 0, felge: 1, krone: { v: -15 },
    teile: { waende: '#3d4148', deckel: '#4a4f57', stirn: '#3d4148', radschutz: '#2e3136', front: '#6b7178', waffe: '#9aa0a8', zaehne: '#c9ced6', traeger: '#3d4148', reifen: '#16181b', felgen: '#6b7178', nabe: C.gold },
    deko: [
      O('quader', { b: 70, h: 62, t: 4, v: 58, farbe: C.gold, finish: 'metall' }),
      O('quader', { b: 62, h: 54, t: 6, v: 58, n: 4, farbe: '#8b1e1e' }),
      O('quader', { b: 8, h: 54, t: 7, v: 57, n: 4, farbe: C.gold, finish: 'metall' }),
      O('quader', { b: 62, h: 8, t: 7, v: 57, n: 34, farbe: C.gold, finish: 'metall' }),
      ...[-30, -10, 10, 30].map((u) => SE('kugel', { b: 7, h: 4, t: 7, u, v: 9, farbe: '#9aa0a8', finish: 'metall' })),
    ] },
  // 21 Plankwalker – Piratenschiff: Holzrumpf, Mast mit Segel und schwarzer Totenkopfflagge, zwei Kanonen an den Bordwänden
  21: { farbe: '#6b4226', akzent: '#16181b', stil: 'eckig', keil: 0, rad: 1, felge: 2,
    teile: { waende: '#6b4226', deckel: '#8a5a33', stirn: '#5a3a22', radschutz: '#5a3a22', front: '#3a3d42', waffe: '#4a4f57', traeger: '#5a3a22', reifen: '#1d1e1d', felgen: '#8a5a33', nabe: C.gold },
    deko: [
      O('zylinder', { b: 7, h: 96, t: 7, u: 0, v: 22, farbe: '#4b2e1c', finish: 'matt' }),
      O('quader', { b: 62, h: 4, t: 4, u: 0, v: 22, n: 72, farbe: '#4b2e1c', finish: 'matt' }),
      O('quader', { b: 58, h: 42, t: 2, u: 0, v: 24, n: 28, rx: -6, farbe: '#f3ead8', finish: 'matt' }),
      O('quader', { b: 36, h: 24, t: 1, u: 20, v: 22, n: 72, farbe: C.schwarz, finish: 'matt' }),
      ...[-1, 1].flatMap((e) => [
        O('kugel', { b: 10, h: 9, t: 3, u: 20, v: 22 + e * 1.5, n: 82, farbe: C.weiss, finish: 'matt' }),
        ...[-1, 1].map((a) => O('kugel', { b: 3, h: 3, t: 1, u: 20 + a * 2.5, v: 22 + e * 3, n: 85, farbe: C.schwarz })),
        ...[-1, 1].map((a) => O('quader', { b: 18, h: 2, t: 1, u: 20, v: 22 + e * 1, n: 76, rz: a * 32, farbe: C.weiss, finish: 'matt' }))]),
      ...[-1, 1].flatMap((s) => [O('zylinder', { b: 11, h: 26, t: 11, u: s * 54, v: -20, n: -2, rz: 90, farbe: '#202224', finish: 'metall' }), O('quader', { b: 14, h: 6, t: 16, u: s * 50, v: -20, farbe: '#4b2e1c', finish: 'matt' })]),
      ...[-24, 0, 24].map((u) => HI('quader', { b: 12, h: 2, t: 10, u, v: 6, farbe: '#ffd166', finish: 'glanz' })),
    ] },
  // 22 Casse-Noisette – Nussknacker: rote Uniform mit Goldknöpfen, hinten der Kopf mit weißem Bart und hohem schwarzem Tschako; die Zange ist der Kiefer
  22: { farbe: '#c1121f', akzent: C.gold, stil: 'eckig', keil: 4, rad: 2, felge: 4,
    teile: { waende: '#c1121f', deckel: '#c1121f', stirn: '#1d3557', radschutz: '#16181b', front: C.gold, waffe: '#e0b23a~gold', traeger: '#1d3557', zaehne: C.weiss, reifen: '#16181b', felgen: C.gold, nabe: C.gold },
    deko: [
      ...[-30, -10, 10].map((v) => O('kugel', { b: 9, h: 6, t: 9, u: 0, v, farbe: C.gold, finish: 'metall' })),
      O('quader', { b: 150, h: 3, t: 12, u: 0, v: 22, farbe: C.weiss, finish: 'matt' }),
      O('quader', { b: 46, h: 26, t: 40, u: 0, v: 58, farbe: '#f1c9a5', finish: 'matt' }),
      O('quader', { b: 48, h: 12, t: 6, u: 0, v: 37, n: 2, farbe: C.weiss, finish: 'matt' }),
      O('quader', { b: 20, h: 3, t: 2, u: 0, v: 37, n: 8, farbe: '#16181b' }),
      O('kugel', { b: 7, h: 7, t: 4, u: -10, v: 38, n: 19, farbe: C.schwarz }), O('kugel', { b: 7, h: 7, t: 4, u: 10, v: 38, n: 19, farbe: C.schwarz }),
      O('kugel', { b: 8, h: 8, t: 8, u: 0, v: 37, n: 14, farbe: '#e5989b' }),
      O('zylinder', { b: 46, h: 50, t: 46, u: 0, v: 58, n: 26, farbe: '#16181b' }),
      O('ring', { b: 48, h: 5, t: 48, u: 0, v: 58, n: 30, farbe: C.gold, finish: 'metall' }),
      O('kugel', { b: 12, h: 18, t: 10, u: 0, v: 36, n: 62, farbe: C.gold, finish: 'metall' }),
    ] },
  // 23 Ringout – Sumo-Ringer: hautfarbener runder Körper, dunkelblauer Mawashi-Gürtel rundum, Kopf mit Haarknoten vorn auf dem Deckel
  23: { farbe: '#e8b48f', akzent: '#1b1b2f', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#e8b48f', deckel: '#efc19c', stirn: '#e8b48f', radschutz: '#1b1b2f', front: '#9aa0a8', reifen: '#1b1b2f', felgen: '#efc19c', nabe: '#1b1b2f' },
    deko: [
      SE('quader', { b: 180, h: 3, t: 12, u: 0, v: 0, farbe: '#1b1b2f', finish: 'matt' }),
      HI('quader', { b: 110, h: 3, t: 12, v: 0, farbe: '#1b1b2f', finish: 'matt' }),
      ...[-30, -10, 10, 30].map((u) => HI('quader', { b: 6, h: 2, t: 16, u, v: -12, farbe: '#f5f5f0', finish: 'matt' })),
      O('kugel', { b: 54, h: 40, t: 50, v: -42, farbe: '#efc19c', finish: 'matt' }),
      O('halbkugel', { b: 56, h: 18, t: 50, v: -38, n: 22, farbe: '#16181b', finish: 'matt' }),
      O('zylinder', { b: 10, h: 18, t: 10, v: -28, n: 36, rx: 60, farbe: '#16181b', finish: 'matt' }),
      O('kugel', { b: 7, h: 6, t: 6, u: -10, v: -66, n: 24, farbe: C.schwarz }), O('kugel', { b: 7, h: 6, t: 6, u: 10, v: -66, n: 24, farbe: C.schwarz }),
      O('quader', { b: 9, h: 3, t: 3, u: -10, v: -66, n: 31, rz: 12, farbe: C.schwarz }), O('quader', { b: 9, h: 3, t: 3, u: 10, v: -66, n: 31, rz: -12, farbe: C.schwarz }),
      O('zylinder', { b: 110, h: 2, t: 110, v: 30, farbe: '#f5f5f0', finish: 'matt' }),
    ] },
  // 24 Eightfold – Krake: der ganze Bot ist der Krake – weinroter Rumpf, darauf der hohe Kopfmantel mit großen Augen und Schlitzpupillen; acht dicke Arme fließen vom Mantel übers Deck, über die Kanten und an den Flanken bis auf den Boden und rollen sich dort ein
  24: { farbe: '#a4243b', akzent: '#f4acb7', stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#a4243b', deckel: '#b8324a', stirn: '#8e1f33', radschutz: '#8e1f33', waffe: '#c9ced6~chrom', heckwaffe: '#c9ced6~chrom', traeger: '#8e1f33', reifen: '#2a1016', felgen: '#f4acb7', nabe: '#8e1f33' },
    deko: [
      O('kugel', { b: 92, h: 96, t: 84, v: 16, rx: -12, farbe: '#b8324a' }),
      ...[-1, 1].flatMap((s) => [
        O('kugel', { b: 22, h: 22, t: 16, u: s * 30, v: -12, n: 24, ry: s * 30, farbe: '#f3ead8' }),
        O('quader', { b: 10, h: 3, t: 3, u: s * 34, v: -17, n: 33, ry: s * 30, farbe: C.schwarz })]),
      ...[-1, 1].flatMap((s) => [
        [[20, -12, 8], [46, -60, 6], [54, -96, -12], [56, -108, -46], [48, -118, -56]],
        [[32, -2, 10], [62, -12, 4], [76, -14, -28], [80, -10, -54], [72, -4, -58]],
        [[32, 30, 10], [58, 52, 2], [72, 66, -28], [76, 72, -54], [70, 82, -58]],
        [[20, 42, 10], [58, 80, 4], [64, 100, -20], [66, 108, -50], [58, 116, -58]],
      ].flatMap((p, k) => glieder(p.map(([u, v, n]) => [s * u, v, n]), [14, 11, 8, 5], { farbe: k % 2 ? '#c43a55' : '#b8324a' }))),
    ] },
  // 25 Dampfhammer – Dampfmaschine: liegender Kupferkessel mit Messingbändern, ein hoher Schornstein, Manometer; Vorschlaghammer
  25: { farbe: '#3a2a1e', akzent: '#b87333', stil: 'eckig', keil: 4, rad: 4, felge: 7, wf: 1,
    teile: { waende: '#3a2a1e', deckel: '#4a3a2a', stirn: '#b87333', radschutz: '#3a2a1e', front: '#b87333', waffe: '#4a4f57', traeger: '#c9a227', reifen: '#1d1e1d', felgen: '#c9a227', nabe: '#b87333' },
    deko: [
      O('zylinder', { b: 32, h: 92, t: 32, u: -38, v: 6, n: -30, rx: 90, farbe: '#b87333~chrom', finish: 'metall' }),
      ...[-24, 6, 36].map((v) => O('ring', { b: 36, h: 4, t: 36, u: -38, v, n: 14, rx: 90, farbe: '#c9a227', finish: 'metall' })),
      O('zylinder', { b: 16, h: 56, t: 16, u: 38, v: 32, farbe: '#202224', finish: 'metall' }),
      O('zylinder', { b: 22, h: 6, t: 22, u: 38, v: 32, n: 56, farbe: '#202224', finish: 'metall' }),
      O('zylinder', { b: 18, h: 4, t: 18, u: 38, v: -26, farbe: '#c9a227', finish: 'metall' }),
      O('zylinder', { b: 14, h: 1, t: 14, u: 38, v: -26, n: 4, farbe: '#f3ead8', finish: 'matt' }),
      O('quader', { b: 2, h: 1, t: 6, u: 38, v: -28, n: 5, rz: 0, ry: 30, farbe: '#c1121f' }),
    ] },
  // 26 Toastmaster – Toaster: alles Chrom, zwei Toastscheiben stehen in den Schlitzen auf der Schaufel, Hebel und Drehknopf an der Seite
  26: { farbe: '#d5d9de', akzent: '#16181b', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#d5d9de~chrom', deckel: '#d5d9de~chrom', stirn: '#d5d9de~chrom', radschutz: '#c3c7cc~chrom', front: '#d5d9de~chrom', waffe: '#c9ced6~chrom', reifen: '#16181b', felgen: '#2b2b2b', nabe: '#2b2b2b' },
    deko: [
      ...[-26, 26].flatMap((u) => [
        AW('quader', { b: 54, h: 2, t: 14, u, v: -52, n: 1, farbe: '#16181b', finish: 'matt' }),
        AW('quader', { b: 46, h: 38, t: 8, u, v: -52, n: 2, farbe: '#d9a35b', finish: 'matt' }),
        AW('halbzylinder', { b: 46, h: 8, t: 8, u, v: -52, n: 40, farbe: '#a86b32', finish: 'matt' })]),
      SE('quader', { b: 10, h: 6, t: 22, u: 30, v: 2, seite: 'rechts', farbe: '#16181b', finish: 'glanz' }),
      SE('zylinder', { b: 14, h: 6, t: 14, u: -30, v: 0, seite: 'rechts', farbe: '#16181b', finish: 'glanz' }),
      SE('quader', { b: 2, h: 7, t: 6, u: -30, v: 4, seite: 'rechts', farbe: C.weiss, finish: 'matt' }),
      HI('quader', { b: 60, h: 3, t: 8, v: -8, farbe: '#2b2b2b', finish: 'matt' }),
    ] },
  // 27 Sawfin – Hai: blaugrau oben, weißer Bauch vorn, Rückenflosse hinter der Säge, Schwanzflosse hinten, Kiemen und Augen
  27: { farbe: '#5c7c99', akzent: C.weiss, stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#5c7c99', deckel: '#6c8aa3', stirn: '#eef2f5', radschutz: '#5c7c99', front: '#5c7c99', waffe: '#d5d9de~chrom', traeger: '#4a6680', reifen: '#1d2a36', felgen: '#eef2f5', nabe: '#5c7c99' },
    deko: [
      O('prisma', { b: 6, h: 46, t: 56, u: 0, v: 30, farbe: '#5c7c99' }),
      HI('prisma', { b: 6, h: 40, t: 50, u: 0, v: 8, rz: 0, farbe: '#5c7c99' }),
      ...[-36, -28, -20].map((v) => O('quader', { b: 2, h: 2, t: 14, u: -34, v, n: -1, farbe: '#2f4357' })),
      ...[-36, -28, -20].map((v) => O('quader', { b: 2, h: 2, t: 14, u: 34, v, n: -1, farbe: '#2f4357' })),
      VO('kugel', { b: 8, h: 4, t: 8, u: -34, v: 9, n: -2, farbe: C.schwarz }), VO('kugel', { b: 8, h: 4, t: 8, u: 34, v: 9, n: -2, farbe: C.schwarz }),
    ] },
  // 28 Mähdrescher – Mähdrescher: grüne Maschine, verglaste Kabine mit Dach, seitliches Abtankrohr, Auspuff; der Rotor ist das gelbe Schneidwerk mit roten Zinken
  28: { farbe: '#3a7d44', akzent: '#e9c46a', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#3a7d44', deckel: '#3a7d44', stirn: '#2d6136', radschutz: '#2d6136', waffe: '#e9c46a', traeger: '#2d6136', reifen: '#1d1e1d', felgen: '#e9c46a', nabe: '#c1121f' },
    deko: [
      O('quader', { b: 46, h: 34, t: 40, u: -22, v: 40, farbe: '#bde0fe~chrom', finish: 'glanz' }),
      ...[[-44, 21], [0, 21], [-44, 59], [0, 59]].map(([u, v]) => O('quader', { b: 4, h: 34, t: 4, u, v, farbe: '#2d6136' })),
      O('quader', { b: 52, h: 4, t: 46, u: -22, v: 40, n: 34, farbe: '#3a7d44' }),
      O('quader', { b: 36, h: 22, t: 40, u: 28, v: 46, farbe: '#3a7d44' }),
      O('zylinder', { b: 9, h: 70, t: 9, u: 50, v: 50, n: -8, rz: -80, farbe: '#e9c46a', finish: 'metall' }),
      O('zylinder', { b: 7, h: 26, t: 7, u: 20, v: 22, farbe: '#202224', finish: 'metall' }),
      AW('kegel', { b: 6, h: 14, t: 6, u: 104, v: 2, anzahl: 10, farbe: '#c1121f', finish: 'glanz' }),
      HI('zylinder', { b: 8, h: 14, t: 8, v: -6, farbe: '#202224', finish: 'metall' }),
      HI('ring', { b: 12, h: 4, t: 12, v: -6, n: 14, rx: 90, farbe: '#202224', finish: 'metall' }),
    ] },
  // 29 Itsy Bitsy – Schwarze Witwe: der ganze Bot ist die Spinne – schwarzer Rumpf, großer runder Hinterleib mit roter Sanduhr über dem Heck, Vorderleib mit acht Augen und Giftklauen; acht lange Beine wachsen aus dem Vorderleib, knicken hoch über die Radkästen und stehen vor, zwischen und hinter den Rädern auf dem Boden
  29: { farbe: '#0d0d0f', akzent: '#c1121f', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#0d0d0f', deckel: '#141417', stirn: '#0d0d0f', radschutz: '#0d0d0f', heckplatte: '#0d0d0f', waffe: '#c1121f', traeger: '#0d0d0f', reifen: '#0d0d0f', felgen: '#c1121f', nabe: '#0d0d0f' },
    deko: [
      O('kugel', { b: 120, h: 72, t: 116, v: 50, farbe: '#111214', finish: 'glanz' }),
      O('kegel', { b: 24, h: 17, t: 7, v: 41, n: 63, rx: 90, farbe: '#d00000' }),
      O('kegel', { b: 24, h: 17, t: 7, v: 59, n: 63, rx: -90, farbe: '#d00000' }),
      O('kugel', { b: 76, h: 40, t: 64, v: -8, farbe: '#16181b', finish: 'glanz' }),
      ...[[-6, 0], [6, 0], [-14, 4], [14, 4], [-5, 7], [5, 7], [-12, 10], [12, 10]].map(([u, d], i) => O('kugel', { b: i < 2 ? 7 : 5, h: i < 2 ? 7 : 5, t: 5, u, v: -30 + d, n: 24 + d * 0.6 - (i < 2 ? 1 : 0), farbe: i < 2 ? '#c1121f' : '#3a0a0f', finish: 'glanz' })),
      ...[-1, 1].map((s) => O('kegel', { b: 8, h: 16, t: 8, u: s * 8, v: -38, n: 6, rx: 160, farbe: '#3a0a0f', finish: 'glanz' })),
      ...[-1, 1].flatMap((s) => [
        [[30, -26, 16], [64, -96, 58], [86, -150, -63]],
        [[32, -16, 18], [80, -20, 62], [114, -24, -63]],
        [[32, -4, 18], [80, 16, 62], [114, 22, -63]],
        [[30, 8, 16], [64, 96, 58], [86, 150, -63]],
      ].flatMap((p) => glieder(p.map(([u, v, n]) => [s * u, v, n]), [6, 4.5], { farbe: '#16181b', finish: 'glanz' }))),
    ] },
  // 30 Kesselmeister Krupp – Dampfkessel: liegender, genieteter Kessel mit Messingbändern auf der rechten Deckhälfte, vorn die glühende Feuertür, oben Dampfdom, Manometer und Pfeife, hinten der hohe Schornstein mit Dampfwolke; links ein Kohlehaufen, die Axt ist sein Dampfhammer
  30: { farbe: '#2b2d31', akzent: '#c9a227', stil: 'eckig', keil: 0, rad: 0, felge: 6, krone: { u: -34, v: -18 },
    teile: { waende: '#2b2d31', deckel: '#3a3d42', stirn: '#2b2d31', radschutz: '#3a3d42', front: '#6b7178', waffe: '#4a4f57', traeger: '#3a3d42', reifen: '#16181b', felgen: '#c9a227', nabe: '#ff6b1a' },
    deko: [
      O('zylinder', { b: 54, h: 96, t: 54, u: 34, v: 42, n: -21, rx: 90, farbe: '#3a2a22', finish: 'metall' }),
      ...[4, 30, 56, 82].map((v) => O('ring', { b: 56, h: 4, t: 56, u: 34, v, n: 25, rx: 90, farbe: '#c9a227', finish: 'metall' })),
      ...[-1, 1].flatMap((s) => [14, 42, 70].map((v) => O('kugel', { b: 4, h: 4, t: 4, u: 34 + s * 26, v, n: 25, farbe: '#5a4636', finish: 'metall' }))),
      O('ring', { b: 26, h: 3, t: 26, u: 34, v: -6.5, n: 24, rx: 90, farbe: '#c9a227', finish: 'metall' }),
      O('zylinder', { b: 20, h: 2, t: 20, u: 34, v: -6.5, n: 25, rx: 90, farbe: '#ff6b1a' }),
      O('halbkugel', { b: 22, h: 12, t: 22, u: 34, v: 32, n: 52, farbe: '#c9a227', finish: 'metall' }),
      O('zylinder', { b: 3, h: 10, t: 3, u: 34, v: 6, n: 50, farbe: '#c9a227', finish: 'metall' }),
      O('zylinder', { b: 16, h: 3, t: 16, u: 34, v: 6, n: 60.5, rx: 90, farbe: '#f5f0e6', finish: 'glanz' }),
      O('ring', { b: 18, h: 2, t: 18, u: 34, v: 6, n: 61, rx: 90, farbe: '#c9a227', finish: 'metall' }),
      O('quader', { b: 1, h: 7, t: 1, u: 33, v: 4.2, n: 62, rz: 35, farbe: '#d00000' }),
      O('zylinder', { b: 5, h: 12, t: 5, u: 34, v: 52, n: 52, farbe: '#c9a227', finish: 'metall' }),
      O('zylinder', { b: 16, h: 44, t: 16, u: 34, v: 74, n: 50, farbe: '#202224', finish: 'metall' }),
      O('ring', { b: 22, h: 4, t: 22, u: 34, v: 74, n: 92, farbe: '#c9a227', finish: 'metall' }),
      O('kugel', { b: 24, h: 18, t: 24, u: 34, v: 74, n: 94, farbe: '#e9ecef', finish: 'matt' }),
      O('kugel', { b: 18, h: 14, t: 18, u: 38, v: 70, n: 108, farbe: '#f1f3f5', finish: 'matt' }),
      ...[[-40, 50, 0], [-28, 60, 0], [-48, 66, 0], [-36, 72, 0], [-38, 60, 10], [-30, 50, 8], [-44, 58, 6]].map(([u, v, n], i) => O('kugel', { b: 14 - (i % 3) * 2, h: 11, t: 13, u, v, n, ry: i * 40, farbe: '#16181b', finish: 'matt' })),
    ] },
  // 31 Stardust – Raumschiff: weiß und blau, Glaskuppel weit hinten, gepfeilte Flügel mit Positionslichtern, zwei glühende Düsen am Heck
  31: { farbe: '#f1f3f5', akzent: '#2f6fbf', stil: 'organisch', keil: 0, rad: 2, felge: 6,
    teile: { waende: '#f1f3f5', deckel: '#f1f3f5', stirn: '#2f6fbf', radschutz: '#c9ced6', waffe: '#c9ced6~chrom', traeger: '#2f6fbf', zaehne: '#2f6fbf', reifen: '#202533', felgen: '#2f6fbf', nabe: '#c9ced6~chrom' },
    deko: [
      O('halbkugel', { b: 50, h: 28, t: 52, v: 26, farbe: '#7fd1ff~chrom' }),
      O('quader', { b: 6, h: 2, t: 70, u: -22, v: -8, farbe: '#2f6fbf', finish: 'matt' }), O('quader', { b: 6, h: 2, t: 70, u: 22, v: -8, farbe: '#2f6fbf', finish: 'matt' }),
      SE('quader', { b: 44, h: 30, t: 4, u: -28, v: 2, ry: 0, rx: 0, farbe: '#f1f3f5' }),
      SE('quader', { b: 30, h: 4, t: 5, u: -36, v: 2, n: 26, farbe: '#2f6fbf' }),
      SE('kugel', { b: 7, h: 7, t: 7, u: -40, v: 2, n: 29, farbe: '#ff3b3b' }),
      ...[-1, 1].flatMap((s) => [HI('zylinder', { b: 22, h: 14, t: 22, u: s * 24, v: 0, farbe: '#3a3f48', finish: 'metall' }), HI('zylinder', { b: 15, h: 2, t: 15, u: s * 24, v: 0, n: 13, farbe: '#ffb703' })]),
    ] },
  // 32 Plattfuß – Ente: quietschgelb, runder Kopf mit blauen Augen und orangem Schnabel, Flügel seitlich, Bürzel hinten; die orange Gabel sind die Plattfüße
  32: { farbe: '#ffd60a', akzent: '#ff9f1c', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#ffd60a', deckel: '#ffe14d', stirn: '#ffd60a', radschutz: '#f4c20d', front: '#ff9f1c', waffe: '#ff9f1c', traeger: '#f4c20d', reifen: '#3a2f0a', felgen: '#ff9f1c', nabe: '#ff9f1c' },
    deko: [
      O('kugel', { b: 44, h: 42, t: 44, v: 14, farbe: '#ffe14d' }),
      O('kegel', { b: 18, h: 18, t: 10, v: -12, n: 8, rx: -90, farbe: '#ff9f1c' }),
      ...[-1, 1].flatMap((s) => [O('kugel', { b: 11, h: 11, t: 8, u: s * 11, v: -6, n: 22, farbe: C.weiss }), O('kugel', { b: 6, h: 6, t: 4, u: s * 11, v: -9, n: 25, farbe: '#1d4ed8' })]),
      SE('halbkugel', { b: 44, h: 7, t: 24, u: -20, v: 2, farbe: '#f4c20d' }),
      HI('kegel', { b: 24, h: 20, t: 12, v: 10, rx: 35, farbe: '#ffe14d' }),
    ] },
  // 33 Icebreaker – Eisbrecher: eisblau und weiß, über und über mit Stahldornen besetzt, Dornen auch an den Flanken
  33: { farbe: '#7fb8d6', akzent: '#d5d9de', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#7fb8d6', deckel: '#bfe3f2', stirn: '#5e9fc4', radschutz: '#5e9fc4', front: '#d5d9de~chrom', reifen: '#1d2a36', felgen: '#e8f4ff', nabe: '#d5d9de~chrom' },
    deko: [
      ...[-45, -15, 15, 45].flatMap((u) => [-75, -45, -15, 15, 45, 75].map((v) => O('kegel', { b: 11, h: 20, t: 11, u, v: v + (u % 30 ? 0 : 15) * 0, farbe: '#d5d9de~chrom', finish: 'metall' }))),
      ...[-30, 0, 30].map((u) => SE('kegel', { b: 9, h: 14, t: 9, u, v: 2, farbe: '#d5d9de~chrom', finish: 'metall' })),
      ...[-36, 0, 36].map((u) => HI('kegel', { b: 9, h: 14, t: 9, u, v: 2, farbe: '#d5d9de~chrom', finish: 'metall' })),
    ] },
  // 34 Cara o Cruz – Münzwurf: Gold und Silber; rechts eine goldene Kopfseite, links eine silberne Kreuzseite, Münzstapel auf dem Deck
  34: { farbe: '#e0b23a', akzent: '#c9ced6', stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#e0b23a~gold', deckel: '#c9ced6~chrom', stirn: '#e0b23a~gold', radschutz: '#c9ced6~chrom', waffe: '#c9ced6~chrom', heckwaffe: '#e0b23a~gold', traeger: '#c9ced6', reifen: '#1d1e1d', felgen: '#e0b23a', nabe: '#c9ced6~chrom' },
    deko: [
      SE('zylinder', { b: 34, h: 4, t: 34, u: -24, v: 0, seite: 'rechts', farbe: '#e0b23a~gold', finish: 'metall' }),
      SE('ring', { b: 34, h: 2, t: 34, u: -24, v: 0, n: 3, seite: 'rechts', farbe: '#b8901f', finish: 'metall' }),
      SE('kugel', { b: 14, h: 4, t: 16, u: -24, v: 1, n: 3, seite: 'rechts', farbe: '#b8901f', finish: 'metall' }),
      SE('zylinder', { b: 34, h: 4, t: 34, u: -24, v: 0, seite: 'links', farbe: '#c9ced6~chrom', finish: 'metall' }),
      SE('ring', { b: 34, h: 2, t: 34, u: -24, v: 0, n: 3, seite: 'links', farbe: '#8d9096', finish: 'metall' }),
      SE('quader', { b: 6, h: 2, t: 20, u: -24, v: 0, n: 3, seite: 'links', farbe: '#8d9096', finish: 'metall' }),
      SE('quader', { b: 20, h: 2, t: 6, u: -24, v: 2, n: 3, seite: 'links', farbe: '#8d9096', finish: 'metall' }),
      ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => O('zylinder', { b: 26, h: 4, t: 26, u: s * 40 + (i % 2) * 2, v: 10 + (i % 3), n: i * 4, farbe: (i + (s > 0 ? 0 : 1)) % 2 ? '#c9ced6~chrom' : '#e0b23a~gold', finish: 'metall' }))),
    ] },
  // 35 Prickly Pear – Feigenkaktus: der ganze Bot ist Kaktus, grün mit Rippen; drei zusammenhängende Kaktusohren auf dem Deck, überall weiße Stacheln – auf den Ohren, auf dem Deck und an den Flanken
  35: { farbe: '#3f8f5f', akzent: '#f5f5f0', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#3f8f5f', deckel: '#4c956c', stirn: '#3f8f5f', radschutz: '#2d6a4f', front: '#3f8f5f', waffe: '#4c956c', zaehne: C.weiss, traeger: '#2d6a4f', reifen: '#1b4332', felgen: '#2d6a4f', nabe: '#4c956c' },
    deko: [
      O('kugel', { b: 54, h: 66, t: 18, v: 24, farbe: '#4c956c', finish: 'matt' }),
      O('kugel', { b: 36, h: 44, t: 14, u: -30, v: 24, n: 22, rz: 38, farbe: '#5aa679', finish: 'matt' }),
      O('kugel', { b: 36, h: 44, t: 14, u: 30, v: 24, n: 18, rz: -38, farbe: '#5aa679', finish: 'matt' }),
      ...[[-12, 20], [10, 30], [-8, 44], [12, 52], [0, 12], [-2, 34], [14, 14], [-16, 32]].flatMap(([u, h]) => [
        O('kegel', { b: 4, h: 9, t: 4, u, v: 13, n: h - 4, rx: -90, farbe: '#fdf6e3', finish: 'matt' }),
        O('kegel', { b: 4, h: 9, t: 4, u: -u, v: 35, n: h - 4, rx: 90, farbe: '#fdf6e3', finish: 'matt' })]),
      ...[[-38, 40], [-26, 52], [38, 36], [26, 50], [-44, 30], [44, 26]].flatMap(([u, h]) => [
        O('kegel', { b: 4, h: 8, t: 4, u, v: 15, n: h - 4, rx: -90, farbe: '#fdf6e3', finish: 'matt' }),
        O('kegel', { b: 4, h: 8, t: 4, u, v: 33, n: h - 4, rx: 90, farbe: '#fdf6e3', finish: 'matt' })]),
      ...[-50, -30, -10, 10, 30, 50].flatMap((u, i) => [-40, -10, 60, 85].map((v, j) => O('kegel', { b: 4, h: 10, t: 4, u: u + (j % 2) * 8, v, farbe: '#fdf6e3', finish: 'matt' }))),
      ...[-50, -30, -10, 10, 30, 50].flatMap((u, i) => [-8, 6].map((v, j) => SE('kegel', { b: 4, h: 9, t: 4, u: u + j * 10, v, farbe: '#fdf6e3', finish: 'matt' }))),
      ...[-1, 1].flatMap((s) => [0, 40].map((u) => VO('kegel', { b: 4, h: 9, t: 4, u: s * (40 + u / 4), v: 8, n: -1, farbe: '#fdf6e3', finish: 'matt' }))),
    ] },
  // 36 Root Canal – Zahnarzt: rosa Zahnfleisch-Rumpf, weiße Zahnreihe als Keil, an der Flanke der Zahnarztspiegel
  36: { farbe: '#e07a8f', akzent: '#f5f5f0', stil: 'organisch', keil: 4, rad: 3, felge: 1,
    teile: { waende: '#e07a8f', deckel: '#f2a0b0', stirn: '#e07a8f', radschutz: '#c45c74', front: '#f5f5f0', waffe: '#d5d9de~chrom', traeger: '#c45c74', zaehne: C.weiss, reifen: '#3a1d24', felgen: C.weiss, nabe: '#d5d9de~chrom' },
    deko: [
      O('zylinder', { b: 5, h: 84, t: 5, u: -62, v: 4, n: -40, rx: 90, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 22, h: 3, t: 22, u: -62, v: -46, n: 2, rx: 25, farbe: '#e8f4ff~chrom', finish: 'metall' }),
    ] },
  // 37 Pounce – Kater: rot getigert, das Katzengesicht sitzt auf der Schaufel (Ohren, grüne Augen, rosa Nase, Schnurrhaare), Ringelschwanz hinten
  37: { farbe: '#e07a1f', akzent: '#7a3e0f', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#e07a1f', deckel: '#f0a04b', stirn: '#e07a1f', radschutz: '#c96a16', front: '#f0a04b', waffe: '#f0a04b', reifen: '#2a1a0a', felgen: '#f3ead8', nabe: '#c96a16' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        AW('pyramide', { b: 24, h: 24, t: 10, u: s * 34, v: -14, n: 2, farbe: '#e07a1f', finish: 'matt' }),
        AW('pyramide', { b: 13, h: 14, t: 4, u: s * 34, v: -20, n: 2, farbe: '#f4acb7', finish: 'matt' }),
        AW('kugel', { b: 16, h: 5, t: 12, u: s * 22, v: -42, n: 2, farbe: '#8ac926' }),
        AW('quader', { b: 2, h: 2, t: 9, u: s * 22, v: -42, n: 6, farbe: C.schwarz }),
        AW('quader', { b: 36, h: 1, t: 1, u: s * 24, v: -66, n: 3, rz: 0, ry: s * 12, farbe: C.weiss, finish: 'matt' }),
        AW('quader', { b: 36, h: 1, t: 1, u: s * 24, v: -72, n: 3, ry: -s * 4, farbe: C.weiss, finish: 'matt' })]),
      AW('kugel', { b: 10, h: 5, t: 8, u: 0, v: -62, n: 2, farbe: '#f4acb7' }),
      ...[-40, -30, -20].map((u) => SE('quader', { b: 4, h: 2, t: 20, u, v: 0, farbe: '#7a3e0f', finish: 'matt' })),
      HI('zylinder', { b: 9, h: 34, t: 9, v: 4, rx: 40, farbe: '#e07a1f', finish: 'matt' }),
    ] },
  // 38 Railgrinder – Dampflok: schwarz mit roter Pufferbohle, liegender Kessel mit Messingbändern, Schornstein, Führerhaus hinten, Stirnlampe
  38: { farbe: '#1b1c1f', akzent: '#c1121f', stil: 'eckig', keil: 0, rad: 4, felge: 3,
    teile: { waende: '#1b1c1f', deckel: '#2b2d31', stirn: '#c1121f', radschutz: '#c1121f', front: '#c9ced6~chrom', waffe: '#d5d9de~chrom', traeger: '#2b2d31', reifen: '#16181b', felgen: '#c1121f', nabe: C.gold },
    deko: [
      O('zylinder', { b: 50, h: 56, t: 50, v: -6, n: -3, rx: 90, farbe: '#202226', finish: 'glanz' }),
      ...[-24, 12].map((v) => O('ring', { b: 54, h: 4, t: 54, v, n: 23, rx: 90, farbe: C.gold, finish: 'metall' })),
      O('zylinder', { b: 16, h: 26, t: 16, v: -18, n: 44, farbe: '#202226' }),
      O('kegel', { b: 26, h: 12, t: 26, v: -18, n: 68, rx: 180, farbe: '#202226' }),
      O('quader', { b: 74, h: 44, t: 24, v: 32, farbe: '#1b1c1f' }),
      O('quader', { b: 80, h: 4, t: 30, v: 32, n: 44, farbe: '#c1121f' }),
      SE('quader', { b: 14, h: 2, t: 14, u: 32, v: 22, farbe: '#ffd166', finish: 'glanz' }),
      O('kugel', { b: 12, h: 12, t: 12, v: -36, n: 36, farbe: '#ffd166' }),
    ] },
  // 39 Sideways – Drift-Auto: weiß mit roter Startnummer, flache Kabine mit dunklen Scheiben, großer Heckflügel auf zwei Stützen, Chrom-Endrohre
  39: { farbe: '#f5f5f0', akzent: '#e63946', stil: 'organisch', keil: 0, rad: 2, felge: 4,
    teile: { waende: '#f5f5f0', deckel: '#f5f5f0', stirn: '#e63946', radschutz: '#16181b', waffe: '#16181b', traeger: '#e63946', reifen: '#16181b', felgen: '#b08d57', nabe: '#b08d57' },
    deko: [
      O('quader', { b: 60, h: 16, t: 34, v: 38, farbe: '#f5f5f0' }),
      O('quader', { b: 54, h: 12, t: 4, v: 21, n: 8, rx: 35, farbe: '#1f2933~chrom' }),
      SE('quader', { b: 26, h: 2, t: 10, u: -2, v: 14, farbe: '#1f2933', finish: 'glanz' }),
      O('zylinder', { b: 26, h: 2, t: 26, u: 0, v: 38, n: 16, farbe: '#e63946', finish: 'matt' }),
      O('zylinder', { b: 16, h: 1, t: 16, u: 0, v: 38, n: 18, farbe: C.weiss, finish: 'matt' }),
      ...[-1, 1].map((s) => O('quader', { b: 4, h: 22, t: 6, u: s * 32, v: 68, farbe: '#16181b' })),
      O('quader', { b: 110, h: 4, t: 18, v: 68, n: 22, farbe: '#16181b' }),
      ...[-1, 1].map((s) => O('quader', { b: 3, h: 16, t: 22, u: s * 55, v: 68, n: 16, farbe: '#e63946' })),
      HI('zylinder', { b: 9, h: 10, t: 9, u: 22, v: -6, farbe: '#d5d9de~chrom', finish: 'metall' }), HI('zylinder', { b: 9, h: 10, t: 9, u: 34, v: -6, farbe: '#d5d9de~chrom', finish: 'metall' }),
    ] },
  // 40 Der Hausmeister – nur der graue Kittel, die Krone und die zwei dicken gelben Walzen vorn und hinten
  40: { farbe: '#5c6b7a', akzent: '#e9c46a', stil: 'eckig', keil: 0, rad: 3, felge: 1, krone: { v: 0 },
    teile: { waende: '#4a5a6a', deckel: '#5c6b7a', stirn: '#3a4a5a', radschutz: '#3a4a5a', waffe: '#e9c46a', heckwaffe: '#e9c46a', zaehne: '#3a3d42', traeger: '#3a4a5a', reifen: '#16181b', felgen: '#e9c46a', nabe: '#3a4a5a' },
    deko: [] },
  // 41 Mooncalf – Mondfahrzeug: Goldfolie und Weiß, Drahtspeichenräder, oben frei; Parabolantenne rechts, Stabantenne links, Solarpaneel am Heck
  41: { farbe: '#d4a95a', akzent: '#e8e9ea', stil: 'eckig', keil: 0, rad: 4, felge: 7,
    teile: { waende: '#e8e9ea', deckel: '#d4a95a~gold', stirn: '#c9ced6', radschutz: '#e8e9ea', waffe: '#c9ced6~chrom', traeger: '#9aa0a8', reifen: '#9aa0a8', felgen: '#c9ced6', nabe: '#d4a95a' },
    deko: [
      SE('zylinder', { b: 6, h: 8, t: 6, u: 0, v: 0, seite: 'rechts', farbe: '#9aa0a8', finish: 'metall' }),
      SE('halbkugel', { b: 32, h: 10, t: 32, u: 0, v: 0, n: 6, rx: 180, seite: 'rechts', farbe: C.weiss }),
      SE('zylinder', { b: 3, h: 14, t: 3, u: 0, v: 0, n: 8, seite: 'rechts', farbe: '#9aa0a8', finish: 'metall' }),
      SE('zylinder', { b: 4, h: 8, t: 4, u: 0, v: -4, seite: 'links', farbe: '#9aa0a8', finish: 'metall' }),
      SE('zylinder', { b: 3, h: 40, t: 3, u: 0, v: 12, n: 0, rx: 0, rz: 0, ry: 0, seite: 'links', farbe: '#c9ced6', finish: 'metall' }),
      HI('quader', { b: 84, h: 3, t: 24, v: 0, farbe: '#1d3557', finish: 'glanz' }),
      ...[-28, 0, 28].map((u) => HI('quader', { b: 2, h: 4, t: 24, u, v: 0, farbe: '#c9ced6', finish: 'metall' })),
    ] },
  // 42 Gusseisen – gusseiserne Pfanne: rund und eisenschwarz, hoher Pfannenrand ums Deck, langer Stiel mit Aufhängeloch nach hinten
  42: { farbe: '#2a2a2c', akzent: '#4a4a4c', stil: 'organisch', keil: 0, rad: 3, felge: 1, wf: 1,
    teile: { waende: '#2a2a2c', deckel: '#333336', stirn: '#2a2a2c', radschutz: '#222224', front: '#3a3a3c', waffe: '#4a4a4c', traeger: '#2a2a2c', reifen: '#16181b', felgen: '#3a3a3c', nabe: '#4a4a4c' },
    deko: [
      O('ring', { b: 126, h: 12, t: 150, v: 0, farbe: '#2a2a2c', finish: 'metall' }),
      HI('quader', { b: 16, h: 60, t: 8, v: 0, n: -4, farbe: '#2a2a2c', finish: 'metall' }),
      HI('ring', { b: 14, h: 9, t: 14, v: 0, n: 40, rx: 90, farbe: '#16181b', finish: 'metall' }),
      ...[-1, 1].map((s) => O('quader', { b: 18, h: 10, t: 10, u: s * 58, v: -76, rz: s * 20, farbe: '#2a2a2c', finish: 'metall' })),
    ] },
  // 43 Nitro – Dragster: Bonbonrot mit zwei weißen Rallyestreifen, Chrom-Kompressor mit Lufthutze, vier Chrom-Auspuffe nach hinten, Chromembleme
  43: { farbe: '#b80c09', akzent: C.weiss, stil: 'organisch', keil: 0, rad: 2, felge: 2,
    teile: { waende: '#b80c09', deckel: '#c8160f', stirn: '#b80c09', radschutz: '#16181b', waffe: '#d5d9de~chrom', traeger: '#16181b', zaehne: '#16181b', reifen: '#16181b', felgen: '#d5d9de~chrom', nabe: '#d5d9de~chrom' },
    deko: [
      ...[-14, 14].map((u) => O('quader', { b: 10, h: 1, t: 108, u, v: 0, farbe: C.weiss, finish: 'glanz' })),
      O('quader', { b: 36, h: 16, t: 30, v: 18, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('quader', { b: 26, h: 14, t: 22, v: 16, n: 16, farbe: '#16181b' }),
      O('quader', { b: 22, h: 2, t: 2, v: 5, n: 24, farbe: '#d5d9de~chrom', finish: 'metall' }),
      ...[-34, -20, 20, 34].map((u) => HI('zylinder', { b: 11, h: 26, t: 11, u, v: 6, farbe: '#d5d9de~chrom', finish: 'metall' })),
      SE('zylinder', { b: 16, h: 2, t: 16, u: -30, v: 4, farbe: '#d5d9de~chrom', finish: 'metall' }),
    ] },
  // 44 Glacier – Gletscher: Eisblau und Weiß, schräg gekippte Eisschollen mit Schneekappen, an den Flanken Eiszapfen
  44: { farbe: '#a9def9', akzent: C.weiss, stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#a9def9', deckel: '#e8f8ff', stirn: '#7cc6ee', radschutz: '#7cc6ee', front: '#dff6ff', reifen: '#1d2a36', felgen: C.weiss, nabe: '#7cc6ee' },
    deko: [
      O('quader', { b: 42, h: 30, t: 36, u: -26, v: 22, rz: 8, ry: 20, farbe: '#dff6ff~chrom' }),
      O('halbkugel', { b: 40, h: 10, t: 34, u: -27, v: 22, n: 28, rz: 8, ry: 20, farbe: C.weiss, finish: 'matt' }),
      O('quader', { b: 32, h: 42, t: 30, u: 22, v: 44, rz: -6, ry: -15, farbe: '#a9def9~chrom' }),
      O('halbkugel', { b: 30, h: 8, t: 28, u: 23, v: 44, n: 40, rz: -6, ry: -15, farbe: C.weiss, finish: 'matt' }),
      O('quader', { b: 28, h: 22, t: 30, u: 12, v: -30, ry: 35, farbe: '#c4ecff~chrom' }),
      O('quader', { b: 34, h: 16, t: 30, u: -30, v: -50, ry: -10, farbe: '#dff6ff~chrom' }),
      ...[-30, -10, 10, 30].map((u, i) => SE('kegel', { b: 8, h: 6, t: 8, u, v: -14 - (i % 2) * 2, rx: 0, farbe: '#dff6ff~chrom' })),
    ] },
  // 45 Couch Potato – Sofa mit Kartoffel: weinroter Samt, hohe Rückenlehne mit Polsterwulst, gerollte Armlehnen, zwei Sitzkissen; auf dem rechten Kissen lümmelt eine Kartoffel mit Fernbedienung, links die Chipsschale
  45: { farbe: '#8d2b2b', akzent: '#e0b23a', stil: 'eckig', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#8d2b2b', deckel: '#7a2424', stirn: '#5e1b1b', radschutz: '#5e1b1b', front: '#5e1b1b', waffe: '#3a2416', zaehne: '#9aa0a8', traeger: '#5e1b1b', reifen: '#2b1a10', felgen: '#e0b23a', nabe: '#5e1b1b' },
    deko: [
      O('quader', { b: 116, h: 30, t: 20, v: 80, farbe: '#a33a3a', finish: 'matt' }),
      O('zylinder', { b: 22, h: 116, t: 22, v: 80, n: -28, rz: 90, farbe: '#b84545', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        O('quader', { b: 18, h: 20, t: 104, u: s * 50, v: 22, farbe: '#a33a3a', finish: 'matt' }),
        O('zylinder', { b: 20, h: 124, t: 20, u: s * 50, v: 22, n: -42, rx: 90, farbe: '#b84545', finish: 'matt' }),
        O('quader', { b: 38, h: 10, t: 104, u: s * 20, v: 26, farbe: '#c04a4a', finish: 'matt' }),
        O('kugel', { b: 5, h: 3, t: 5, u: s * 20, v: 26, n: 9, farbe: '#7a2424', finish: 'matt' })]),
      O('kugel', { b: 42, h: 32, t: 36, u: 18, v: 50, n: 9, rx: 15, farbe: '#b08550', finish: 'matt' }),
      ...[[6, 44, 34], [32, 58, 28], [24, 40, 40], [8, 62, 30]].map(([u, v, n]) => O('kugel', { b: 4, h: 3, t: 4, u, v, n, farbe: '#7a5a32', finish: 'matt' })),
      ...[-1, 1].flatMap((e) => [
        O('kugel', { b: 8, h: 8, t: 5, u: 18 + e * 8, v: 32, n: 24, farbe: C.weiss, finish: 'glanz' }),
        O('kugel', { b: 4, h: 4, t: 3, u: 18 + e * 8, v: 30, n: 26, farbe: C.schwarz })]),
      O('quader', { b: 7, h: 3, t: 18, u: 22, v: 22, n: 10, ry: -10, farbe: '#1d1f22', finish: 'matt' }),
      O('kugel', { b: 3, h: 2, t: 3, u: 22, v: 16, n: 13, farbe: '#d00000' }),
      O('halbkugel', { b: 24, h: 10, t: 24, u: -20, v: 16, n: 10, rx: 180, farbe: '#3a86ff' }),
      ...[[-24, 14], [-17, 18], [-21, 22], [-15, 11], [-26, 20]].map(([u, v], i) => O('kugel', { b: 7, h: 2, t: 6, u, v, n: 20 + (i % 2), ry: i * 37, rx: 15, farbe: '#ffd166', finish: 'matt' })),
      O('quader', { b: 26, h: 24, t: 7, u: -24, v: 64, n: 8, rx: 18, rz: 12, farbe: '#e0b23a', finish: 'matt' }),
    ] },
  // 46 Thunderclap – Donnergott: sturmgrau, Wikingerhörner vorn, gelbe Blitze an den Flanken; der Vorschlaghammer mit Lederwicklung ist Mjölnir
  46: { farbe: '#3a4a5c', akzent: '#ffd60a', stil: 'eckig', keil: 0, rad: 1, felge: 4, wf: 1,
    teile: { waende: '#3a4a5c', deckel: '#4a5a6c', stirn: '#3a4a5c', radschutz: '#2a3440', front: '#9aa0a8', waffe: '#b0b6be~chrom', traeger: '#5a3a22', reifen: '#16181b', felgen: '#ffd60a', nabe: '#9aa0a8' },
    deko: [
      ...[-1, 1].map((s) => O('kegel', { b: 18, h: 44, t: 18, u: s * 48, v: -54, rz: -s * 38, rx: -12, farbe: '#efe6d0', finish: 'matt' })),
      ...[-1, 1].map((s) => O('zylinder', { b: 24, h: 8, t: 24, u: s * 44, v: -54, farbe: '#9aa0a8', finish: 'metall' })),
      AW('quader', { b: 16, h: 16, t: 48, u: 0, v: -40, n: -8, farbe: '#6b4226', finish: 'matt' }),
      ...[[-26, 8, -25], [-20, 0, 25], [-14, -8, -25]].map(([u, v, rx]) => SE('quader', { b: 6, h: 2, t: 14, u, v, rx, farbe: '#ffd60a', finish: 'glanz' })),
    ] },
  // 47 Hellmouth – Teufelsschlund: glutrot, schwarze geschwungene Hörner, gelbe Schlitzaugen, Flammen an den hinteren Ecken; die Zange ist das Maul mit weißen Zähnen
  47: { farbe: '#9d0208', akzent: '#f48c06', stil: 'organisch', keil: 0, rad: 2, felge: 4,
    teile: { waende: '#9d0208', deckel: '#b5170e', stirn: '#6a040f', radschutz: '#370617', front: '#6a040f', waffe: '#370617', traeger: '#370617', zaehne: '#f5f5f0', reifen: '#16181b', felgen: '#dc2f02', nabe: '#f48c06' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        O('kegel', { b: 18, h: 44, t: 18, u: s * 52, v: -34, rz: -s * 24, rx: 10, farbe: '#2b0a0a' }),
        O('kugel', { b: 16, h: 8, t: 12, u: s * 26, v: -58, farbe: '#ffd60a' }),
        O('quader', { b: 2, h: 3, t: 9, u: s * 26, v: -58, n: 6, farbe: C.schwarz }),
        O('kegel', { b: 18, h: 34, t: 18, u: s * 58, v: 60, farbe: '#f48c06' }),
        O('kegel', { b: 11, h: 22, t: 11, u: s * 58, v: 58, n: 2, farbe: '#ffd60a' })]),
      O('kegel', { b: 14, h: 26, t: 14, u: 0, v: 66, farbe: '#dc2f02' }),
    ] },
  // 48 La Ola – Brandungswelle: Meerblau, eine sich brechende Welle mit weißer Gischt, daneben ein gelbes Surfbrett mit rotem Streifen
  48: { farbe: '#0077b6', akzent: '#ffd60a', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#0077b6', deckel: '#00b4d8', stirn: '#023e8a', radschutz: '#023e8a', front: '#ffd60a', waffe: '#90e0ef', traeger: '#023e8a', reifen: '#03045e', felgen: '#90e0ef', nabe: '#ffd60a' },
    deko: [
      O('halbzylinder', { b: 64, h: 30, t: 40, u: -24, v: 22, farbe: '#00b4d8' }),
      O('halbzylinder', { b: 64, h: 18, t: 24, u: -24, v: 12, n: 18, rx: -30, farbe: '#48cae4' }),
      ...[-48, -36, -24, -12, 0].map((u, i) => O('kugel', { b: 14, h: 12, t: 14, u, v: 6 + (i % 2) * 4, n: 30 - (i % 2) * 3, farbe: C.weiss, finish: 'matt' })),
      O('kugel', { b: 20, h: 5, t: 76, u: 40, v: 8, farbe: '#ffd60a' }),
      O('quader', { b: 4, h: 1, t: 66, u: 40, v: 8, n: 4, farbe: '#e63946', finish: 'matt' }),
    ] },
  // 49 Wisp – Fliegende Untertasse: silbern, der Ring mit Positionslichtern und die Glaskuppel sitzen auf der drehenden Scheibe
  49: { farbe: '#8d99ae', akzent: '#4cc9f0', stil: 'organisch', keil: 0, rad: 2, felge: 6, wf: 1,
    teile: { waende: '#8d99ae', deckel: '#adb5bd', stirn: '#6c757d', radschutz: '#6c757d', waffe: '#c9ced6~chrom', traeger: '#6c757d', reifen: '#212529', felgen: '#4cc9f0', nabe: '#4cc9f0' },
    deko: [
      AW('ring', { b: 130, h: 8, t: 130, u: 0, v: 6, rx: 90, farbe: '#d5d9de~chrom' }),
      AW('halbkugel', { b: 54, h: 26, t: 54, u: 0, v: 6, rx: 90, farbe: '#7fd1ff~chrom', finish: 'glanz' }),
      AW('kugel', { b: 9, h: 9, t: 9, u: 72, v: 8, anzahl: 8, farbe: '#ffd60a', finish: 'glanz' }),
      O('zylinder', { b: 30, h: 4, t: 30, v: 38, farbe: '#6c757d', finish: 'metall' }),
      O('kugel', { b: 8, h: 8, t: 8, v: 38, n: 4, farbe: '#4cc9f0' }),
    ] },
  // 51 Commuter – S-Bahn-Triebwagen: rot mit weißem Streifen, graues Dach mit Scherenstromabnehmer, dunkles Fensterband, Türen, Lichter an beiden Enden
  51: { farbe: '#d62828', akzent: C.weiss, stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#d62828', deckel: '#9aa0a8', stirn: '#d62828', radschutz: '#2b2d31', waffe: '#9aa0a8', heckwaffe: '#9aa0a8', zaehne: '#3a3d42', traeger: '#2b2d31', reifen: '#16181b', felgen: '#9aa0a8', nabe: '#3a3d42' },
    deko: [
      O('quader', { b: 22, h: 4, t: 38, v: 0, farbe: '#3a3d42', finish: 'metall' }),
      O('zylinder', { b: 4, h: 34, t: 4, v: -8, n: 2, rx: 30, farbe: '#3a3d42', finish: 'metall' }),
      O('zylinder', { b: 4, h: 34, t: 4, v: 8, n: 2, rx: -30, farbe: '#3a3d42', finish: 'metall' }),
      O('quader', { b: 60, h: 4, t: 6, v: 0, n: 29, farbe: '#16181b', finish: 'metall' }),
      SE('quader', { b: 110, h: 2, t: 10, u: 0, v: 9, farbe: '#16181b', finish: 'glanz' }),
      SE('quader', { b: 120, h: 1, t: 4, u: 0, v: -4, farbe: C.weiss, finish: 'matt' }),
      SE('quader', { b: 12, h: 3, t: 24, u: 0, v: 2, farbe: '#3a3d42', finish: 'glanz' }),
      ...[-1, 1].flatMap((s) => [HI('kugel', { b: 9, h: 4, t: 9, u: s * 40, v: 8, farbe: '#fff3b0' }), HI('kugel', { b: 7, h: 4, t: 7, u: s * 40, v: -2, farbe: '#ff2020' })]),
    ] },
  // 52 Safety Net – Feuerwehr: Feuerwehrrot, auf der Schaufel das gelbe Sprungtuch mit rotem Ring, Steckleiter an den Flanken, Blaulichter am Heck
  52: { farbe: '#c1121f', akzent: '#ffd60a', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#c1121f', deckel: '#c1121f', stirn: '#c1121f', radschutz: '#16181b', front: '#d5d9de~chrom', waffe: '#c1121f', reifen: '#16181b', felgen: '#d5d9de~chrom', nabe: '#c1121f' },
    deko: [
      AW('zylinder', { b: 96, h: 3, t: 96, u: 0, v: -55, n: 2, farbe: '#ffd60a', finish: 'matt' }),
      AW('ring', { b: 60, h: 2, t: 60, u: 0, v: -55, n: 4, farbe: '#c1121f', finish: 'matt' }),
      AW('zylinder', { b: 16, h: 2, t: 16, u: 0, v: -55, n: 4, farbe: '#c1121f', finish: 'matt' }),
      ...[-6, 6].map((v) => SE('quader', { b: 96, h: 2, t: 3, u: 0, v, farbe: '#d5d9de', finish: 'metall' })),
      ...[-40, -28, -16, -4, 8, 20, 32, 44].map((u) => SE('quader', { b: 2, h: 2, t: 12, u, v: 0, farbe: '#d5d9de', finish: 'metall' })),
      HI('quader', { b: 60, h: 4, t: 8, v: 9, farbe: '#3a3d42', finish: 'metall' }),
      ...[-1, 1].map((s) => HI('kugel', { b: 12, h: 8, t: 10, u: s * 22, v: 9, n: 2, farbe: '#3a86ff' })),
    ] },
  // 53 Dam Buster – Biber: braunes Fell, die orange Säge sind die Nagezähne, Augen und Ohren vorn, flache Biberkelle hinten, ein angenagter Ast auf dem Rücken
  53: { farbe: '#7a4a2a', akzent: '#ff8c1a', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#7a4a2a', deckel: '#8a5a33', stirn: '#6a3e22', radschutz: '#5a3a22', front: '#6a3e22', waffe: '#ff8c1a', zaehne: '#ff8c1a', traeger: '#5a3a22', reifen: '#2a1a0e', felgen: '#ff8c1a', nabe: '#5a3a22' },
    deko: [
      ...[-1, 1].flatMap((s) => [O('kugel', { b: 9, h: 9, t: 9, u: s * 24, v: -26, farbe: C.schwarz }), O('halbkugel', { b: 16, h: 8, t: 10, u: s * 36, v: -14, rx: -20, farbe: '#5a3a22', finish: 'matt' })]),
      HI('kugel', { b: 46, h: 50, t: 10, v: -12, farbe: '#3b2414', finish: 'matt' }),
      ...[-10, 0, 10].map((u) => HI('quader', { b: 1, h: 40, t: 11, u, v: -12, n: 4, farbe: '#2a180c', finish: 'matt' })),
      O('zylinder', { b: 14, h: 76, t: 14, u: 0, v: 26, n: -31, rz: 90, ry: 15, farbe: '#a87b4f', finish: 'matt' }),
      O('zylinder', { b: 15, h: 2, t: 15, u: -37, v: 16, n: 6, rz: 90, ry: 15, farbe: '#e8d3a9', finish: 'matt' }),
      O('kugel', { b: 16, h: 10, t: 12, u: 30, v: 34, n: 8, farbe: '#4f7a3a', finish: 'matt' }),
    ] },
  // 54 Kipplaster – Kipper: die gelbe Mulde sitzt auf dem Hammerarm und kippt beim Schlag nach vorn; Fahrerhaus und Auspuff seitlich, dunkles Fahrgestell
  54: { farbe: '#3a3d42', akzent: '#ffbe0b', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#3a3d42', deckel: '#4a4f57', stirn: '#ffbe0b', radschutz: '#2b2d31', front: '#ffbe0b', waffe: '#ffbe0b', traeger: '#2b2d31', reifen: '#16181b', felgen: '#ffbe0b', nabe: '#2b2d31' },
    deko: [
      AW('quader', { b: 76, h: 3, t: 84, u: 0, v: -96, n: -12, farbe: '#ffbe0b', finish: 'matt' }),
      ...[-1, 1].map((s) => AW('quader', { b: 3, h: 24, t: 84, u: s * 37, v: -96, n: -36, farbe: '#ffbe0b', finish: 'matt' })),
      AW('quader', { b: 76, h: 30, t: 3, u: 0, v: -54, n: -42, farbe: '#ffbe0b', finish: 'matt' }),
      O('quader', { b: 40, h: 34, t: 34, u: -40, v: -48, farbe: '#ffbe0b' }),
      O('quader', { b: 36, h: 12, t: 2, u: -40, v: -66, n: 18, farbe: '#16181b', finish: 'glanz' }),
      O('zylinder', { b: 8, h: 44, t: 8, u: 42, v: -50, farbe: '#d5d9de~chrom', finish: 'metall' }),
    ] },
  // 55 Icicle – Eiszapfen: frostweiß und eisblau, rundum hängen Eiszapfen von den Kanten, eine Schneeflocke auf dem Deck
  55: { farbe: '#bfe3f2', akzent: '#e8f4ff', stil: 'organisch', keil: 0, rad: 2, felge: 6,
    teile: { waende: '#bfe3f2', deckel: '#e8f8ff', stirn: '#a9def9', radschutz: '#a9def9', waffe: '#e8f4ff~chrom', traeger: '#a9def9', zaehne: '#e8f4ff', reifen: '#1d2a36', felgen: C.weiss, nabe: '#a9def9' },
    deko: [
      ...[-44, -30, -18, 18, 30, 44].map((u, i) => O('kegel', { b: 8, h: 18 + (i % 3) * 6, t: 8, u, v: -56, n: -(18 + (i % 3) * 6) - 4, rx: 180, farbe: '#5fb4e8~chrom' })),
      ...[-44, -26, -8, 10, 28, 44].map((u, i) => O('kegel', { b: 8, h: 16 + (i % 2) * 8, t: 8, u, v: 56, n: -(16 + (i % 2) * 8) - 4, rx: 180, farbe: '#5fb4e8~chrom' })),
      ...[0, 60, 120].map((w) => O('quader', { b: 4, h: 2, t: 50, u: 0, v: 14, ry: w, farbe: C.weiss, finish: 'glanz' })),
      ...[0, 60, 120, 180, 240, 300].map((w) => O('kugel', { b: 7, h: 4, t: 7, u: Math.round(Math.sin(w * Math.PI / 180) * 25), v: 14 + Math.round(Math.cos(w * Math.PI / 180) * 25), farbe: C.weiss })),
    ] },
  // 56 Thickskin – Elefant: der ganze Bot ist der Elefant – graue Haut, vorn der große Kopf mit Fächerohren, kleinen Augen und einem Rüssel, der zwischen den Stoßzähnen (Gabelzinken) bis zum Boden hängt; vier dicke Säulenbeine mit hellen Zehennägeln an den Flanken, runder Rücken, kurzer Schwanz mit Quaste
  56: { farbe: '#7c7f83', akzent: '#efe6d0', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#7c7f83', deckel: '#84878b', stirn: '#74777b', radschutz: '#74777b', heckplatte: '#74777b', front: '#efe6d0', reifen: '#3a3b3d', felgen: '#74777b', nabe: '#6e7175' },
    deko: [
      O('kugel', { b: 118, h: 30, t: 180, v: 4, farbe: '#84878b', finish: 'matt' }),
      VO('kugel', { b: 120, h: 60, t: 96, v: 20, n: -20, farbe: '#84878b', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        VO('kugel', { b: 72, h: 8, t: 92, u: s * 92, v: 20, n: 1.5, farbe: '#7c7f83', finish: 'matt' }),
        VO('kugel', { b: 52, h: 4, t: 70, u: s * 94, v: 20, n: 7, farbe: '#b89a9a', finish: 'matt' }),
        VO('kugel', { b: 12, h: 8, t: 10, u: s * 34, v: 36, n: 23, farbe: '#f3ead8', finish: 'matt' }),
        VO('kugel', { b: 6, h: 4, t: 6, u: s * 34, v: 36, n: 29, farbe: C.schwarz }),
        O('zylinder', { b: 34, h: 54, t: 34, u: s * 116.5, v: -72, n: -57, farbe: '#7c7f83', finish: 'matt' }),
        O('zylinder', { b: 34, h: 54, t: 34, u: s * 116.5, v: 72, n: -57, farbe: '#7c7f83', finish: 'matt' }),
        ...[-72, 72].flatMap((v) => [-10, 0, 10].map((d) => O('kugel', { b: 9, h: 8, t: 6, u: s * (116.5 + d), v: v - 16, n: -57, farbe: '#efe6d0', finish: 'matt' })))]),
      ...glieder([[0, -128, 6], [0, -146, -16], [0, -154, -38], [0, -164, -50], [0, -172, -42]], [24, 19, 15, 11], { farbe: '#84878b', finish: 'matt' }),
      ...glieder([[0, 99, -12], [0, 110, -34]], [5], { farbe: '#74777b', finish: 'matt' }),
      O('kugel', { b: 10, h: 14, t: 10, v: 112, n: -44, farbe: '#3a3b3d', finish: 'matt' }),
    ] },
  // 57 Armadillo – Gürteltier: sandbrauner Bandpanzer aus Querschienen, spitzer Kopf mit Ohren vorn, langer Schwanz hinten
  57: { farbe: '#8b7d6b', akzent: '#b5a48c', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#8b7d6b', deckel: '#a39380', stirn: '#7a6c5a', radschutz: '#6b5e4e', front: '#8b7d6b', waffe: '#9aa0a8', zaehne: '#6b5e4e', traeger: '#6b5e4e', reifen: '#2a241c', felgen: '#a39380', nabe: '#6b5e4e' },
    deko: [
      ...[-36, -14, 8, 30, 52].map((v, i) => O('halbzylinder', { b: 118, h: 10, t: 20, v, farbe: i % 2 ? '#8b7a63' : '#a08f76', finish: 'glanz' })),
      O('kugel', { b: 30, h: 22, t: 34, v: -62, farbe: '#b5a48c', finish: 'matt' }),
      O('kegel', { b: 14, h: 22, t: 14, v: -80, n: -4, rx: -90, farbe: '#b5a48c', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [O('kegel', { b: 10, h: 14, t: 6, u: s * 11, v: -56, n: 16, rz: -s * 15, farbe: '#9c8b74', finish: 'matt' }), O('kugel', { b: 5, h: 5, t: 5, u: s * 9, v: -72, n: 13, farbe: C.schwarz })]),
      HI('kegel', { b: 14, h: 52, t: 14, v: -4, farbe: '#9c8b74', finish: 'matt' }),
    ] },
  // 58 Hatchet Jack – Holzfäller: rot-schwarz kariertes Flanellhemd an den Flanken, Brennholzstapel seitlich auf dem Deck, die Axt ist die Waffe
  58: { farbe: '#b3001b', akzent: '#16181b', stil: 'eckig', keil: 0, rad: 1, felge: 1, wf: 0,
    teile: { waende: '#b3001b', deckel: '#3a2a1e', stirn: '#16181b', radschutz: '#16181b', front: '#5a3a22', waffe: '#9aa0a8', traeger: '#a87b4f', reifen: '#16181b', felgen: '#b3001b', nabe: '#16181b' },
    deko: [
      ...[-36, -12, 12, 36].flatMap((u, i) => [SE('quader', { b: 12, h: 1, t: 12, u, v: i % 2 ? 6 : -6, farbe: '#16181b', finish: 'matt' })]),
      SE('quader', { b: 96, h: 1, t: 2, u: 0, v: 0, farbe: '#16181b', finish: 'matt' }),
      ...[[-48, -26, 0], [-34, -26, 0], [-41, -26, 13]].map(([u, nn, h2]) => O('zylinder', { b: 14, h: 76, t: 14, u, v: 10, n: nn - 5 + h2, rx: 90, farbe: '#8a5a33', finish: 'matt' })),
      ...[[-48, 0], [-34, 0], [-41, 13]].map(([u, h2]) => O('zylinder', { b: 12, h: 2, t: 12, u, v: -28, n: -1 + h2 - 6, rx: 90, farbe: '#e8d3a9', finish: 'matt' })),
      O('zylinder', { b: 40, h: 16, t: 40, u: 42, v: 36, farbe: '#8a5a33', finish: 'matt' }),
      O('zylinder', { b: 36, h: 1, t: 36, u: 42, v: 36, n: 16, farbe: '#e8d3a9', finish: 'matt' }),
    ] },
  // 59 Cheeseburger – Burger: Brötchen oben und unten, an den Flanken Käse mit Tropfen, Salat und Tomate; oben frei
  59: { farbe: '#d4913d', akzent: '#ffc300', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#6b3b1f', deckel: '#d4913d', stirn: '#d4913d', radschutz: '#c9822f', waffe: '#6b3b1f', traeger: '#6b3b1f', zaehne: '#6b3b1f', reifen: '#3a1f0e', felgen: '#ffc300', nabe: '#6b3b1f' },
    deko: [
      SE('quader', { b: 140, h: 3, t: 9, u: 0, v: 8, farbe: '#ffc300', finish: 'glanz' }),
      ...[-40, -10, 20, 45].map((u) => SE('pyramide', { b: 10, h: 2, t: 10, u, v: 2, rz: 0, farbe: '#ffc300', finish: 'glanz' })),
      SE('quader', { b: 140, h: 2, t: 5, u: 0, v: -4, farbe: '#70a83b', finish: 'matt' }),
      ...[-48, -24, 0, 24, 48].map((u) => SE('kugel', { b: 18, h: 4, t: 10, u, v: -6, farbe: '#70a83b', finish: 'matt' })),
      SE('quader', { b: 140, h: 2, t: 4, u: 0, v: -11, farbe: '#d62828', finish: 'glanz' }),
      VO('quader', { b: 110, h: 2, t: 6, v: 7, farbe: '#ffc300', finish: 'glanz' }), HI('quader', { b: 110, h: 2, t: 6, v: 7, farbe: '#ffc300', finish: 'glanz' }),
      HI('quader', { b: 110, h: 2, t: 5, v: -4, farbe: '#70a83b', finish: 'matt' }),
    ] },
  // 61 Truffle Hog – Keiler: der ganze Bot ist das Wildschwein – dunkelbraunes Fell, hoher Buckel mit schwarzem Borstenkamm, vorn Ohren, kleine Augen unter dicken Brauen und zwei weiße Hauer, die aus der Stirn nach oben biegen; vier kurze Beine mit Hufen an den Flanken, Ringelschwanz
  61: { farbe: '#4a3426', akzent: '#efe6d0', stil: 'organisch', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#4a3426', deckel: '#5b3a1e', stirn: '#3a281c', radschutz: '#3a281c', heckplatte: '#3a281c', front: '#3a281c', waffe: '#9aa0a8', traeger: '#3a281c', reifen: '#1d140e', felgen: '#5a4030', nabe: '#3a281c' },
    deko: [
      O('kugel', { b: 156, h: 66, t: 120, v: 36, n: -26, farbe: '#5b3a1e', finish: 'matt' }),
      ...[0, 12, 24, 36, 48, 60, 72].map((v) => O('kegel', { b: 10, h: 20, t: 8, v, n: Math.round(7 + 33 * Math.sqrt(1 - ((v - 36) / 60) ** 2)) - 8, farbe: '#1d140e', finish: 'matt' })),
      ...[-1, 1].flatMap((s) => [
        O('pyramide', { b: 18, h: 22, t: 8, u: s * 42, v: -62, rz: -s * 18, farbe: '#3a281c', finish: 'matt' }),
        O('kugel', { b: 22, h: 12, t: 18, u: s * 30, v: -40, farbe: '#3a281c', finish: 'matt' }),
        O('kugel', { b: 6, h: 6, t: 6, u: s * 30, v: -49, n: 3, farbe: '#1b1410' }),
        ...glieder([[s * 28, -84, -14], [s * 34, -100, 0], [s * 30, -104, 14]], [8, 6], { farbe: '#efe6d0' }),
        ...[-60, 72].flatMap((v) => [
          O('zylinder', { b: 16, h: 46, t: 16, u: s * 79, v, n: -58, farbe: '#3a281c', finish: 'matt' }),
          O('kugel', { b: 18, h: 8, t: 20, u: s * 79, v: v - 1, n: -60, farbe: '#1d140e', finish: 'matt' })])]),
      ...glieder([[0, 84, -16], [0, 94, -10], [0, 99, -20], [0, 93, -24]], [4, 4, 4], { farbe: '#3a281c', finish: 'matt' }),
    ] },
  // 62 Toolbox – Werkzeugkasten: der ganze Bot ein roter Kasten mit Deckelfuge, Tragegriffen an den Flanken, Chromverschlüssen und einem Schraubenzieher obenauf
  62: { farbe: '#c1121f', akzent: '#d5d9de', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#c1121f', deckel: '#c1121f', stirn: '#a50f1a', radschutz: '#16181b', waffe: '#d5d9de~chrom', heckwaffe: '#9aa0a8', traeger: '#16181b', reifen: '#16181b', felgen: '#c1121f', nabe: '#d5d9de~chrom' },
    deko: [
      SE('quader', { b: 120, h: 1, t: 2, u: 0, v: 10, farbe: '#5a0a10', finish: 'matt' }),
      ...[-1, 1].map((s) => SE('quader', { b: 4, h: 8, t: 4, u: -30 + s * 12, v: 4, farbe: '#16181b' })),
      SE('quader', { b: 28, h: 4, t: 4, u: -30, v: 4, n: 8, farbe: '#16181b' }),
      ...[-1, 1].flatMap((s) => [O('quader', { b: 12, h: 4, t: 6, u: s * 42, v: -36, farbe: '#d5d9de~chrom', finish: 'metall' }), O('quader', { b: 12, h: 4, t: 6, u: s * 42, v: 36, farbe: '#d5d9de~chrom', finish: 'metall' })]),
      O('zylinder', { b: 12, h: 28, t: 12, u: 44, v: 14, n: -8, rx: 90, farbe: '#ffd60a' }),
      O('zylinder', { b: 4, h: 34, t: 4, u: 44, v: -17, n: -15, rx: 90, farbe: '#d5d9de~chrom', finish: 'metall' }),
    ] },
  // 63 Molino – Windmühle: weiß verputztes Mühlenhaus mit rotem Spitzdach und Holzflügelkreuz vorn, Wiese als Deck; der Rotor ist aus Holz
  63: { farbe: '#e9dcc9', akzent: '#8a5a33', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#e9dcc9', deckel: '#5a8a3a', stirn: '#c9b79c', radschutz: '#8a5a33', waffe: '#8a5a33', traeger: '#5a3a22', reifen: '#2a1d12', felgen: '#8a5a33', nabe: '#5a3a22' },
    deko: [
      O('quader', { b: 48, h: 42, t: 40, v: 40, farbe: '#f3ead8', finish: 'matt' }),
      O('pyramide', { b: 58, h: 28, t: 50, v: 40, n: 42, farbe: '#a63d2a', finish: 'matt' }),
      O('quader', { b: 10, h: 16, t: 2, v: 19, farbe: '#5a3a22', finish: 'matt' }),
      ...[45, -45].flatMap((rz) => [O('quader', { b: 5, h: 84, t: 3, v: 17, n: -6, rz, farbe: '#5a3a22', finish: 'matt' })]),
      ...[[45, 1, 1], [45, -1, -1], [-45, 1, -1], [-45, -1, 1]].map(([rz, a, b]) => O('quader', { b: 12, h: 32, t: 2, u: a * 15, v: 15, n: 21 + b * 15 - 16, rz, farbe: '#efe6d0', finish: 'matt' })),
      O('kugel', { b: 10, h: 10, t: 6, v: 14, n: 31, farbe: '#3a281c' }),
    ] },
  // 64 Wake-Up Call – Wecker: rotes Gehäuse, das Zifferblatt mit Zeigern ist die Flipperschaufel, zwei Chromglocken an den Flanken, Füßchen hinten
  64: { farbe: '#e63946', akzent: '#d5d9de', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#e63946', deckel: '#e63946', stirn: '#e63946', radschutz: '#c1121f', front: '#d5d9de~chrom', waffe: '#f5f5f0', reifen: '#16181b', felgen: '#d5d9de~chrom', nabe: '#c1121f' },
    deko: [
      AW('ring', { b: 96, h: 5, t: 96, u: 0, v: -58, n: 2, farbe: '#d5d9de~chrom' }),
      ...[0, 90, 180, 270].map((w) => AW('quader', { b: 4, h: 2, t: 10, u: Math.round(Math.sin(w * Math.PI / 180) * 38), v: -58 - Math.round(Math.cos(w * Math.PI / 180) * 38), n: 2, ry: w, farbe: '#16181b', finish: 'matt' })),
      AW('quader', { b: 4, h: 2, t: 30, u: 0, v: -72, n: 4, farbe: '#16181b', finish: 'matt' }),
      AW('quader', { b: 5, h: 2, t: 22, u: 9, v: -53, n: 5, ry: 60, farbe: '#16181b', finish: 'matt' }),
      AW('kugel', { b: 8, h: 4, t: 8, u: 0, v: -58, n: 4, farbe: '#c1121f' }),
      SE('halbkugel', { b: 30, h: 14, t: 30, u: -32, v: 6, farbe: '#d5d9de~chrom', finish: 'metall' }),
      SE('kugel', { b: 7, h: 7, t: 7, u: -32, v: 6, n: 12, farbe: '#d5d9de~chrom', finish: 'metall' }),
      ...[-1, 1].map((s) => HI('kugel', { b: 12, h: 8, t: 12, u: s * 40, v: -14, farbe: '#d5d9de~chrom', finish: 'metall' })),
    ] },
  // 65 Scorpio – Skorpion: der ganze Bot ist der Skorpion – flache gepanzerte Leibringe über das ganze Deck, vorn zwei große Scheren auf Armen über den Keilen, an den Flanken je vier Beine bis zum Boden; der gegliederte Schwanz steigt hinten hoch auf und biegt sich mit Giftblase und Stachel über den Rücken nach vorn
  65: { farbe: '#2b1d0e', akzent: '#c77d1a', stil: 'organisch', keil: 0, rad: 2, felge: 4, wf: 4,
    teile: { waende: '#2b1d0e', deckel: '#3d2a14', stirn: '#2b1d0e', radschutz: '#1b1208', heckplatte: '#2b1d0e', front: '#3d2a14', waffe: '#c77d1a', traeger: '#3d2a14', zaehne: '#f5d08a', reifen: '#120c05', felgen: '#c77d1a', nabe: '#3d2a14' },
    deko: [
      O('kugel', { b: 130, h: 18, t: 54, v: -46, farbe: '#3d2a14' }),
      ...[-10, 16, 42, 68].map((v, i) => O('kugel', { b: 150 - i * 8, h: 16, t: 34, v, farbe: i % 2 ? '#3d2a14' : '#4d3519' })),
      ...[-1, 1].map((s) => O('kugel', { b: 7, h: 7, t: 7, u: s * 10, v: -62, n: 12, farbe: '#120c05' })),
      ...glieder([[0, 78, 6], [0, 100, 30], [0, 106, 62], [0, 96, 92], [0, 72, 112], [0, 46, 118]], [26, 23, 20, 17, 14], { farbe: '#4d3519' }),
      O('kugel', { b: 24, h: 22, t: 28, v: 34, n: 106, farbe: '#c77d1a' }),
      O('kegel', { b: 8, h: 22, t: 8, v: 18, n: 98, rx: -120, farbe: '#f5d08a' }),
      ...[-1, 1].flatMap((s) => [
        ...glieder([[s * 52, -62, 6], [s * 74, -84, 10], [s * 80, -110, 8]], [12, 10], { farbe: '#4d3519' }),
        O('kugel', { b: 30, h: 18, t: 40, u: s * 80, v: -124, n: 0, farbe: '#c77d1a' }),
        O('kegel', { b: 10, h: 30, t: 10, u: s * 72, v: -150, n: -4, rx: -90, rz: s * 10, farbe: '#c77d1a' }),
        O('kegel', { b: 10, h: 28, t: 10, u: s * 88, v: -150, n: -4, rx: -90, rz: -s * 10, farbe: '#c77d1a' }),
        ...[[-20, -24], [0, 0], [20, 24]].flatMap(([v, f]) => glieder([[s * 70, v, 4], [s * 100, v, 22], [s * 128, f, -58]], [5, 4], { farbe: '#2b1d0e' })),
        ...glieder([[s * 68, 84, 4], [s * 96, 108, 22], [s * 110, 128, -58]], [5, 4], { farbe: '#2b1d0e' })]),
    ] },
  // 66 Pirouette – Ballerina: Zartrosa, eine kleine Tänzerin mit Tutu und erhobenen Armen auf dem Deck, Spitzenschuhbänder über Kreuz an den Flanken
  66: { farbe: '#f7c6d0', akzent: '#f4acb7', stil: 'organisch', keil: 0, rad: 3, felge: 7,
    teile: { waende: '#f7c6d0', deckel: '#fbe3e8', stirn: '#f4acb7', radschutz: '#f4acb7', waffe: '#d5d9de~chrom', traeger: '#f4acb7', zaehne: '#f4acb7', reifen: '#e5989b', felgen: '#fbe3e8', nabe: '#d5d9de~chrom' },
    deko: [
      O('zylinder', { b: 90, h: 4, t: 80, v: 16, n: 14, farbe: '#ffd1dc', finish: 'matt' }),
      O('zylinder', { b: 74, h: 4, t: 66, v: 16, n: 18, farbe: '#ffb3c6', finish: 'matt' }),
      O('zylinder', { b: 8, h: 16, t: 8, u: -5, v: 16, farbe: '#f3d5c0', finish: 'matt' }), O('zylinder', { b: 8, h: 16, t: 8, u: 5, v: 16, farbe: '#f3d5c0', finish: 'matt' }),
      O('zylinder', { b: 20, h: 22, t: 16, v: 16, n: 18, farbe: '#ff8fab' }),
      O('kugel', { b: 16, h: 16, t: 16, v: 16, n: 40, farbe: '#f3d5c0', finish: 'matt' }),
      O('kugel', { b: 9, h: 9, t: 9, v: 20, n: 53, farbe: '#5a3a22', finish: 'matt' }),
      O('zylinder', { b: 4, h: 30, t: 4, u: -14, v: 16, n: 36, rz: 30, farbe: '#f3d5c0', finish: 'matt' }),
      O('zylinder', { b: 4, h: 30, t: 4, u: 14, v: 16, n: 36, rz: -30, farbe: '#f3d5c0', finish: 'matt' }),
      ...[-1, 1].map((s) => SE('quader', { b: 3, h: 1, t: 40, u: -24, v: 0, rx: s * 40, farbe: '#ff8fab', finish: 'glanz' })),
    ] },
  // 67 Warlord – Samurai: schwarzer Lack mit Gold, Kabuto-Helm mit nur einem goldenen Helmkamm, rote Schnürung und Lamellen an den Flanken
  67: { farbe: '#16181b', akzent: '#e0b23a', stil: 'eckig', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#16181b', deckel: '#1f2024', stirn: '#8b0000', radschutz: '#16181b', front: '#1f2024', waffe: '#2b2d31', zaehne: '#e0b23a', traeger: '#16181b', reifen: '#16181b', felgen: '#e0b23a', nabe: '#8b0000' },
    deko: [
      O('halbkugel', { b: 64, h: 32, t: 60, v: 26, farbe: '#16181b', finish: 'glanz' }),
      ...[0, 1, 2].map((i) => O('halbzylinder', { b: 84 - i * 6, h: 12, t: 12, v: 52 - i * 2, n: -2 + i * 7, farbe: i % 2 ? '#2b2d31' : '#16181b' })),
      O('quader', { b: 4, h: 42, t: 30, v: 0, n: 22, rx: 18, farbe: '#e0b23a~gold', finish: 'metall' }),
      O('zylinder', { b: 10, h: 4, t: 10, v: -4, n: 26, rx: 90, farbe: '#e0b23a~gold', finish: 'metall' }),
      ...[-6, 2, 10].map((v) => SE('quader', { b: 100, h: 2, t: 5, u: 0, v, farbe: '#2b2d31', finish: 'glanz' })),
      ...[-30, 0, 30].map((u) => SE('quader', { b: 3, h: 2, t: 22, u, v: 2, n: 1, farbe: '#8b0000', finish: 'matt' })),
    ] },
  // 68 Kratzbürste – Wurzelbürste: helles Holz mit Maserung, Borstenbüschel unten an den Flanken (vorn deckt sie der Keil), Stiel mit Aufhängeloch hinten
  68: { farbe: '#c8a165', akzent: '#efe0b9', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#c8a165', deckel: '#d4b07a', stirn: '#b88f55', radschutz: '#a87b4f', front: '#b88f55', waffe: '#d5d9de~chrom', traeger: '#a87b4f', reifen: '#3a2a1a', felgen: '#c8a165', nabe: '#a87b4f' },
    deko: [
      ...[-44, -34, -24, -14, -4].map((u) => SE('quader', { b: 6, h: 4, t: 14, u, v: -16, farbe: '#efe0b9', finish: 'matt' })),
      HI('zylinder', { b: 16, h: 66, t: 16, v: 4, farbe: '#b88f55', finish: 'matt' }),
      HI('ring', { b: 12, h: 6, t: 12, v: 4, n: 56, rx: 90, farbe: '#5a3a22', finish: 'matt' }),
      ...[-20, 0, 20].map((u) => O('quader', { b: 2, h: 1, t: 70, u, v: 6, farbe: '#a87b4f', finish: 'matt' })),
    ] },
  // 69 Güllefass – Güllefass: grünes liegendes Fass mit dunklen Endböden, Domdeckel, Pumpe vorn, aufgerollter schwarzer Schlauch, rote Felgen
  69: { farbe: '#2d6a4f', akzent: '#c1121f', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#2d6a4f', deckel: '#1f4d38', stirn: '#2d6a4f', radschutz: '#1f4d38', front: '#2d6a4f', waffe: '#9aa0a8', zaehne: '#3a3d42', traeger: '#1f4d38', reifen: '#16181b', felgen: '#c1121f', nabe: '#1f4d38' },
    deko: [
      O('zylinder', { b: 74, h: 112, t: 74, v: 14, n: -19, rx: 90, farbe: '#2d6a4f' }),
      ...[-41, 69].map((v) => O('zylinder', { b: 70, h: 4, t: 70, v, n: 35, rx: 90, farbe: '#1f4d38' })),
      O('zylinder', { b: 22, h: 8, t: 22, v: 14, n: 72, farbe: '#1f4d38', finish: 'metall' }),
      O('quader', { b: 28, h: 20, t: 18, u: 0, v: -58, farbe: '#c1121f' }),
      O('zylinder', { b: 8, h: 36, t: 8, u: 10, v: -58, n: -8, rx: 90, farbe: '#16181b' }),
      O('ring', { b: 36, h: 8, t: 36, u: 50, v: -50, farbe: '#16181b', finish: 'matt' }),
    ] },
  // 71 Kehrwoche – Kehrmaschine: Kommunal-Orange mit weißem Streifen, zwei Tellerbesen vorn, Fahrerkabine hinten mit Rundumleuchte, Schmutzbehälter
  71: { farbe: '#ff7f11', akzent: C.weiss, stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#ff7f11', deckel: '#ff8c26', stirn: '#e86f0a', radschutz: '#3a3d42', front: '#3a3d42', reifen: '#16181b', felgen: C.weiss, nabe: '#3a3d42' },
    deko: [
      ...[-1, 1].flatMap((s) => [O('zylinder', { b: 38, h: 6, t: 38, u: s * 42, v: -76, farbe: '#3a3d42', finish: 'matt' }), O('ring', { b: 44, h: 5, t: 44, u: s * 42, v: -76, farbe: '#d4a017', finish: 'matt' }), O('zylinder', { b: 8, h: 10, t: 8, u: s * 42, v: -76, n: 4, farbe: '#9aa0a8', finish: 'metall' })]),
      O('quader', { b: 56, h: 40, t: 44, u: 0, v: 56, farbe: '#ff7f11' }),
      O('quader', { b: 50, h: 18, t: 2, u: 0, v: 33, n: 16, farbe: '#1f2933~chrom' }),
      O('quader', { b: 2, h: 16, t: 36, u: 28, v: 56, n: 18, farbe: '#1f2933~chrom' }),
      O('zylinder', { b: 12, h: 4, t: 12, u: 0, v: 56, n: 40, farbe: '#3a3d42' }), O('kugel', { b: 12, h: 12, t: 12, u: 0, v: 56, n: 42, farbe: '#ffb703' }),
      O('quader', { b: 70, h: 22, t: 44, u: 0, v: 0, farbe: '#e86f0a' }),
      SE('quader', { b: 180, h: 1, t: 6, u: 0, v: 0, farbe: C.weiss, finish: 'matt' }),
    ] },
  // 72 Stagger – Hirschkäfer: der ganze Bot ist der Käfer – zwei große glänzende Flügeldecken links und rechts vom Hammer, davor der breite Halsschild, vorn die mächtigen Geweihzangen über dem Keil; je drei Beine an den Flanken bis zum Boden, kurze geknickte Fühler
  72: { farbe: '#3b1f14', akzent: '#7a3b1f', stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#2a160e', deckel: '#3b1f14', stirn: '#2a160e', radschutz: '#2a160e', heckplatte: '#2a160e', front: '#2a160e', waffe: '#4a2a18', traeger: '#2a160e', reifen: '#120a06', felgen: '#7a3b1f', nabe: '#2a160e' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        O('kugel', { b: 54, h: 34, t: 136, u: s * 37, v: 30, farbe: '#4a2414~chrom' }),
        O('kugel', { b: 50, h: 24, t: 46, u: s * 36, v: -52, farbe: '#3b1f14~chrom' }),
        O('kugel', { b: 36, h: 18, t: 28, u: s * 32, v: -84, farbe: '#2a160e' }),
        O('kugel', { b: 8, h: 7, t: 8, u: s * 44, v: -90, n: 8, farbe: '#d9a066' }),
        ...glieder([[s * 34, -94, 8], [s * 54, -120, 14], [s * 52, -148, 18], [s * 34, -166, 16]], [12, 10, 7], { farbe: '#7a3b1f' }),
        O('kegel', { b: 6, h: 12, t: 6, u: s * 52, v: -136, n: 14, rz: s * 90, farbe: '#7a3b1f' }),
        ...glieder([[s * 40, -96, 10], [s * 52, -104, 22], [s * 60, -116, 22]], [3, 3], { farbe: '#2a160e' }),
        ...glieder([[s * 56, -56, 4], [s * 78, -96, 28], [s * 80, -125, -17]], [6, 5], { farbe: '#2a160e' }),
        ...glieder([[s * 60, -4, 4], [s * 84, -10, 30], [s * 112, -14, -57]], [6, 5], { farbe: '#2a160e' }),
        ...glieder([[s * 60, 22, 4], [s * 84, 20, 30], [s * 112, 24, -57]], [6, 5], { farbe: '#2a160e' })]),
    ] },
  // 73 Inkblot – Tintenklecks: Tintenblau und Schwarz, an beiden Flanken derselbe spiegelgleiche Klecks wie beim Rorschachtest, Tropfen am Heck; oben frei
  73: { farbe: '#14213d', akzent: '#2541b2', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#14213d', deckel: '#0b1020', stirn: '#14213d', radschutz: '#0b1020', waffe: '#2541b2', traeger: '#0b1020', zaehne: '#2541b2', reifen: '#0b1020', felgen: '#2541b2', nabe: '#0b1020' },
    deko: [
      ...[[0, 2, 34, 26], [-16, 8, 18, 14], [16, 8, 18, 14], [-24, -6, 14, 10], [24, -6, 14, 10], [0, -10, 12, 12], [-34, 4, 8, 8], [34, 4, 8, 8]]
        .map(([u, v, b, t]) => SE('kugel', { b, h: 3, t, u, v, farbe: '#2541b2', finish: 'glanz' })),
      ...[-30, 0, 30].map((u, i) => HI('kugel', { b: 10 - i * 2, h: 3, t: 14 - i * 2, u, v: -6 - i * 3, farbe: '#2541b2', finish: 'glanz' })),
    ] },
  // 74 Bicorn – Zweihorn: schiefergrau, sonst nur zwei große elfenbeinfarbene Hörner mit Ringen vorn auf dem Deck
  74: { farbe: '#3d405b', akzent: '#efe6d0', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#3d405b', deckel: '#4a4e6d', stirn: '#2f3248', radschutz: '#2f3248', waffe: '#9aa0a8', heckwaffe: '#9aa0a8', zaehne: '#2f3248', traeger: '#2f3248', reifen: '#16181b', felgen: '#efe6d0', nabe: '#2f3248' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        O('kegel', { b: 22, h: 64, t: 22, u: s * 20, v: -14, rx: -24, rz: -s * 12, farbe: '#efe6d0', finish: 'glanz' }),
        O('zylinder', { b: 26, h: 6, t: 26, u: s * 20, v: -14, farbe: '#cbbf9f', finish: 'matt' })]),
    ] },
  // 77 Timber – Holzstapel: auf der Schaufel liegen drei Baumstämme mit hellen Schnittflächen; Rumpf in Rinde und Waldgrün
  77: { farbe: '#6b4226', akzent: '#3a5a2a', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#6b4226', deckel: '#3a5a2a', stirn: '#5a3a22', radschutz: '#3a5a2a', front: '#5a3a22', waffe: '#8a5a33', reifen: '#1d1e1d', felgen: '#6b4226', nabe: '#3a5a2a' },
    deko: [
      ...[[-34, 0], [-60, 0], [-47, 14]].flatMap(([v, h2]) => [
        AW('zylinder', { b: 22, h: 104, t: 22, u: 0, v, n: -52 + 11 + h2 + 2, rz: 90, farbe: '#6b4226', finish: 'matt' }),
        ...[-1, 1].map((s) => AW('zylinder', { b: 20, h: 2, t: 20, u: s * 52, v, n: -1 + 11 + h2 + 2, rz: 90, farbe: '#e8c99b', finish: 'matt' }))]),
      ...[-36, -24, -12].map((u) => SE('quader', { b: 3, h: 1, t: 22, u, v: 0, farbe: '#4a2e1a', finish: 'matt' })),
    ] },
  // 78 Piece of Cake – Tortenstück: Biskuit mit Sahne- und Marmeladenschichten an den Flanken, weißer Guss, Sahnetupfen und eine Erdbeere obenauf
  78: { farbe: '#f4d19b', akzent: '#d62839', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#f4d19b', deckel: '#fff8e7', stirn: '#f4d19b', radschutz: '#e8b878', front: '#e8b878', waffe: '#d5d9de~chrom', traeger: '#e8b878', reifen: '#6b3b1f', felgen: '#fff8e7', nabe: '#d62839' },
    deko: [
      SE('quader', { b: 100, h: 2, t: 5, u: 0, v: 6, farbe: '#fff8e7', finish: 'matt' }),
      SE('quader', { b: 100, h: 2, t: 4, u: 0, v: -2, farbe: '#d62839', finish: 'glanz' }),
      SE('quader', { b: 100, h: 2, t: 5, u: 0, v: -9, farbe: '#fff8e7', finish: 'matt' }),
      ...[-40, -20, 0, 20, 40].map((u) => O('kugel', { b: 14, h: 12, t: 14, u, v: 40, farbe: '#fff8e7', finish: 'matt' })),
      O('kugel', { b: 26, h: 30, t: 26, u: 30, v: 10, n: 2, farbe: '#e5383b' }),
      ...[0, 120, 240].map((w) => O('pyramide', { b: 10, h: 4, t: 6, u: 30 + Math.round(Math.sin(w * Math.PI / 180) * 6), v: 10 + Math.round(Math.cos(w * Math.PI / 180) * 6), n: 29, ry: w, farbe: '#38a169' })),
      ...[[24, 4, 14], [34, 14, 20], [28, 18, 8]].map(([u, v, n]) => O('kugel', { b: 3, h: 4, t: 3, u, v, n, farbe: '#ffd60a' })),
    ] },
  // 79 Quills – Stachelschwein: dunkelbraun, beidseits des Hammers dicht an dicht schräg nach hinten gerichtete helle Stacheln mit dunklen Spitzen
  79: { farbe: '#3b2a1e', akzent: '#e8dcc0', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#3b2a1e', deckel: '#3b2a1e', stirn: '#2a1d14', radschutz: '#2a1d14', front: '#2a1d14', waffe: '#4a3a2a', traeger: '#2a1d14', reifen: '#16120e', felgen: '#e8dcc0', nabe: '#2a1d14' },
    deko: [
      ...[-1, 1].flatMap((s) => [24, 38, 52].flatMap((u, j) => [-50, -28, -6, 16, 38, 60].map((v, i) =>
        O('kegel', { b: 6, h: 46 - j * 4, t: 6, u: s * (u + (i % 2) * 4), v: v + j * 6, n: -14, rx: 52, rz: -s * (8 + j * 8), farbe: i % 3 ? '#e8dcc0' : '#d4c6a2', finish: 'glanz' })))),
      ...[-30, -10, 10, 30].map((u) => SE('kegel', { b: 5, h: 22, t: 5, u, v: 6, rx: 60, farbe: '#e8dcc0', finish: 'glanz' })),
    ] },
  // 81 Betonkopf – Betonmischer: weiße Kabine vorn, schräg liegende orange Mischtrommel mit grauen Spiralringen und Einfülltrichter hinten
  81: { farbe: '#f8f9fa', akzent: '#f8961e', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#f8f9fa', deckel: '#495057', stirn: '#f8f9fa', radschutz: '#343a40', front: '#495057', waffe: '#adb5bd', zaehne: '#495057', traeger: '#343a40', reifen: '#16181b', felgen: '#adb5bd', nabe: '#343a40' },
    deko: [
      O('zylinder', { b: 62, h: 72, t: 62, v: 14, n: -3, rx: 70, farbe: '#f8961e' }),
      O('kegel', { b: 62, h: 30, t: 62, v: 61, n: 36, rx: 70, farbe: '#f8961e' }),
      ...[-22, 0, 22].map((d) => O('ring', { b: 66, h: 4, t: 66, v: 14 + Math.round(d * 0.94), n: 32 + Math.round(d * 0.34) - 2, rx: 70, rz: d / 2, farbe: '#6c757d', finish: 'metall' })),
      O('quader', { b: 70, h: 40, t: 32, v: -58, farbe: '#f8f9fa' }),
      O('quader', { b: 62, h: 16, t: 2, v: -74, n: 18, farbe: '#1f2933~chrom' }),
      O('kugel', { b: 9, h: 9, t: 9, u: 28, v: -58, n: 40, farbe: '#ff9f1c' }),
    ] },
  // 82 Sparkler – Wunderkerze: nachtblau, hinten ein grauer Draht mit sprühendem goldenen Funkenkranz, kleine Funken an den Flanken; die Säge sprüht mit goldenen Zähnen
  82: { farbe: '#1d2d50', akzent: '#ffd60a', stil: 'organisch', keil: 0, rad: 2, felge: 4,
    teile: { waende: '#1d2d50', deckel: '#14213d', stirn: '#1d2d50', radschutz: '#14213d', front: '#14213d', waffe: '#d5d9de~chrom', zaehne: '#ffd60a', traeger: '#14213d', reifen: '#0b1020', felgen: '#ffd60a', nabe: '#ffd60a' },
    deko: [
      O('zylinder', { b: 4, h: 60, t: 4, u: 16, v: 28, n: -2, rx: 70, rz: -20, farbe: '#8d9096', finish: 'metall' }),
      O('kugel', { b: 16, h: 16, t: 16, u: 4, v: 2, n: 12, farbe: '#fff3b0' }),
      ...[[0, 0], [0, 60], [0, -60], [60, 0], [-60, 0], [45, 45], [-45, 45], [45, -45], [-45, -45], [0, 90], [90, 0]].map(([rx, rz], i) =>
        O('zylinder', { b: 2, h: 34, t: 2, u: 4, v: 2, n: 3, rx, rz, farbe: i % 2 ? '#ffd60a' : '#ff9f1c', finish: 'glanz' })),
      ...[-30, -6, 18].map((u, i) => SE('kugel', { b: 6, h: 3, t: 6, u, v: 4 - i * 4, farbe: '#ffd60a' })),
    ] },
  // 83 Cart Attack – Einkaufswagen: Drahtkorb aus Chromstreben auf dem Deck, roter Schiebegriff hinten, rote Gabel als Stoßfänger
  83: { farbe: '#adb5bd', akzent: '#c1121f', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#adb5bd', deckel: '#ced4da', stirn: '#adb5bd', radschutz: '#6c757d', front: '#c1121f', reifen: '#16181b', felgen: '#6c757d', nabe: '#c1121f' },
    deko: [
      ...[[-52, -78], [52, -78], [-52, 78], [52, 78]].map(([u, v]) => O('zylinder', { b: 4, h: 46, t: 4, u, v, farbe: '#d5d9de~chrom', finish: 'metall' })),
      ...[16, 44].flatMap((n) => [
        ...[-78, 78].map((v) => O('quader', { b: 108, h: 3, t: 3, v, n, farbe: '#d5d9de~chrom', finish: 'metall' })),
        ...[-52, 52].map((u) => O('quader', { b: 3, h: 3, t: 158, u, n, farbe: '#d5d9de~chrom', finish: 'metall' }))]),
      ...[-56, -34, -12, 12, 34, 56].flatMap((v) => [-52, 52].map((u) => O('quader', { b: 2, h: 46, t: 2, u, v, farbe: '#d5d9de~chrom', finish: 'metall' }))),
      ...[-30, -10, 10, 30].flatMap((u) => [-78, 78].map((v) => O('quader', { b: 2, h: 46, t: 2, u, v, farbe: '#d5d9de~chrom', finish: 'metall' }))),
      ...[-1, 1].map((s) => O('quader', { b: 3, h: 22, t: 3, u: s * 52, v: 86, n: 40, rx: 30, farbe: '#d5d9de~chrom', finish: 'metall' })),
      O('zylinder', { b: 9, h: 116, t: 9, v: 92, n: -4, rz: 90, farbe: '#c1121f' }),
    ] },
  // 84 Paparazzi – Spiegelreflexkamera: schwarzer Body auf dem Deck, großes Objektiv mit Chromringen nach vorn, Blitzgerät obenauf, roter Auslöser
  84: { farbe: '#16181b', akzent: '#c9ced6', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#16181b', deckel: '#202226', stirn: '#16181b', radschutz: '#2b2d31', waffe: '#9aa0a8', zaehne: '#2b2d31', traeger: '#2b2d31', reifen: '#16181b', felgen: '#c9ced6', nabe: '#2b2d31' },
    deko: [
      O('quader', { b: 80, h: 34, t: 36, v: 14, farbe: '#202226' }),
      O('zylinder', { b: 34, h: 30, t: 34, u: 24, v: -19, n: 4, rx: -90, farbe: '#16181b' }),
      O('ring', { b: 36, h: 4, t: 36, u: 24, v: -28, n: 17, rx: 90, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 26, h: 2, t: 26, u: 24, v: -35, n: 18, rx: -90, farbe: '#4361ee~chrom' }),
      O('quader', { b: 26, h: 14, t: 14, u: -14, v: 14, n: 34, farbe: '#202226' }),
      O('quader', { b: 22, h: 10, t: 2, u: -14, v: 6, n: 36, farbe: '#f8f9fa' }),
      O('zylinder', { b: 8, h: 4, t: 8, u: -32, v: 22, n: 34, farbe: '#d00000' }),
      O('quader', { b: 16, h: 8, t: 12, u: 24, v: 14, n: 34, farbe: '#2b2d31' }),
    ] },
  // 85 Masquerade – Theatermasken auf rotem Samt: links die weiße lachende, rechts die schwarze weinende Maske, Goldrand, Seiten in Schwarz und Weiß
  85: { farbe: '#7b1e2b', akzent: '#c9a227', stil: 'organisch', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#5c0f1b', deckel: '#7b1e2b', stirn: '#c9a227', radschutz: '#3a0a12', waffe: '#c9a227', heckwaffe: '#c9a227', traeger: '#3a0a12', zaehne: '#3a0a12', reifen: '#16181b', felgen: '#c9a227', nabe: '#3a0a12' },
    deko: [
      ...[[-26, '#f5f5f0', C.schwarz, 1], [26, '#16181b', '#f5f5f0', -1]].flatMap(([u, f, a, l]) => [
        O('kugel', { b: 40, h: 10, t: 46, u, v: 4, farbe: f, finish: 'matt' }),
        ...[-1, 1].map((s) => O('kugel', { b: 10, h: 4, t: 7, u: u + s * 9, v: -6, n: 6 + (l < 0 ? 0 : 0), rz: s * l * 15, farbe: a })),
        O('halbzylinder', { b: 18, h: 5, t: 6, u, v: 16, n: 6, rx: l > 0 ? 180 : 0, farbe: a })]),
      SE('quader', { b: 60, h: 2, t: 26, u: 0, v: 0, seite: 'rechts', farbe: '#16181b', finish: 'matt' }),
      SE('quader', { b: 60, h: 2, t: 26, u: 0, v: 0, seite: 'links', farbe: '#f5f5f0', finish: 'matt' }),
    ] },
  // 86 Guillotine – Schafott: dunkles Holz, das breite Gerüst mit hängender Klinge steht ganz hinten, dunkelbrauner Keil; die Axt ist das Henkersbeil
  86: { farbe: '#5a3a22', akzent: '#c9ced6', stil: 'eckig', keil: 0, rad: 1, felge: 1, wf: 0,
    teile: { waende: '#5a3a22', deckel: '#6b4226', stirn: '#5a3a22', radschutz: '#3a2a1e', front: '#5a3a22', waffe: '#c9ced6~chrom', traeger: '#6b4226', reifen: '#16181b', felgen: '#3a2a1e', nabe: '#8a5a33' },
    deko: [
      ...[-1, 1].map((s) => HI('quader', { b: 8, h: 8, t: 92, u: s * 36, v: 30, farbe: '#6b4226', finish: 'matt' })),
      HI('quader', { b: 88, h: 8, t: 8, v: 74, farbe: '#6b4226', finish: 'matt' }),
      HI('quader', { b: 62, h: 3, t: 18, v: 50, rz: 14, farbe: '#d5d9de~chrom', finish: 'metall' }),
      HI('quader', { b: 2, h: 3, t: 10, v: 63, farbe: '#3a2a1e', finish: 'matt' }),
      HI('quader', { b: 66, h: 6, t: 12, v: 16, farbe: '#5a3a22', finish: 'matt' }),
      HI('ring', { b: 12, h: 7, t: 12, v: 16, farbe: '#2a1d14', finish: 'matt' }),
    ] },
  // 87 French Press – Kaffeepresse: kaffeebrauner Rumpf, hinten die Glaskanne mit Kaffee, Chromrahmen, Deckel und Stempel mit schwarzem Knauf, Henkel
  87: { farbe: '#5a3a22', akzent: '#d5d9de', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#5a3a22', deckel: '#3e2a1a', stirn: '#5a3a22', radschutz: '#2a1d14', front: '#3e2a1a', waffe: '#d5d9de~chrom', traeger: '#2a1d14', zaehne: '#9aa0a8', reifen: '#16120e', felgen: '#d5d9de~chrom', nabe: '#2a1d14' },
    deko: [
      O('zylinder', { b: 58, h: 36, t: 58, v: 30, farbe: '#3b2212' }),
      O('zylinder', { b: 58, h: 22, t: 58, v: 30, n: 36, farbe: '#cfe8ef~chrom' }),
      ...[0, 28, 56].map((n) => O('ring', { b: 62, h: 4, t: 62, v: 30, n, farbe: '#d5d9de~chrom', finish: 'metall' })),
      O('zylinder', { b: 62, h: 6, t: 62, v: 30, n: 58, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 5, h: 22, t: 5, v: 30, n: 64, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('kugel', { b: 14, h: 14, t: 14, v: 30, n: 84, farbe: '#16181b' }),
      O('ring', { b: 34, h: 9, t: 40, u: 36, v: 30, n: 24, rx: 90, farbe: '#16181b', finish: 'glanz' }),
      O('kegel', { b: 10, h: 10, t: 10, u: -30, v: 30, n: 52, rz: 60, farbe: '#d5d9de~chrom', finish: 'metall' }),
    ] },
  // 88 Lasso – Cowboy: Sattelleder mit Fransen, breiter Cowboyhut auf dem Deck; das Lasso ist der Rotor, die Schlinge dreht am Ende mit
  88: { farbe: '#8b5a2b', akzent: '#c9a66b', stil: 'organisch', keil: 0, rad: 1, felge: 4,
    teile: { waende: '#8b5a2b', deckel: '#a0693a', stirn: '#6b4226', radschutz: '#6b4226', waffe: '#c9a66b', traeger: '#6b4226', reifen: '#2a1a0e', felgen: '#c9a227', nabe: '#6b4226' },
    deko: [
      AW('ring', { b: 46, h: 6, t: 46, u: 110, v: 4, rx: 90, farbe: '#c9a66b', finish: 'matt' }),
      O('zylinder', { b: 78, h: 3, t: 58, v: 50, farbe: '#5a3a22', finish: 'matt' }),
      O('zylinder', { b: 40, h: 22, t: 34, v: 50, n: 3, farbe: '#5a3a22', finish: 'matt' }),
      O('ring', { b: 42, h: 5, t: 36, v: 50, n: 5, farbe: '#16181b', finish: 'matt' }),
      O('quader', { b: 4, h: 4, t: 20, v: 50, n: 24, farbe: '#4a2e1a', finish: 'matt' }),
      ...[-36, -26, -16, -6, 4, 14, 24, 34].map((u) => SE('quader', { b: 3, h: 2, t: 14, u, v: -10, farbe: '#c9a66b', finish: 'matt' })),
    ] },
  // 89 Yo-Yo – Jo-Jo: die großen roten Räder mit weißen Ringen sind die beiden Scheiben, gelbe Achse dazwischen, am Heck die Schnur mit Schlaufe; oben frei
  89: { farbe: '#ffd60a', akzent: '#e63946', stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#ffd60a', deckel: '#e63946', stirn: '#e63946', radschutz: '#e63946', waffe: '#ffd60a', traeger: '#e63946', zaehne: '#e63946', reifen: '#e63946', felgen: '#e63946', nabe: '#ffd60a' },
    deko: [
      AR('ring', { b: 36, h: 3, t: 36, farbe: C.weiss, finish: 'glanz' }),
      AR('zylinder', { b: 12, h: 3, t: 12, farbe: '#ffd60a', finish: 'glanz' }),
      HI('zylinder', { b: 3, h: 50, t: 3, v: 0, farbe: C.weiss, finish: 'matt' }),
      HI('ring', { b: 16, h: 3, t: 16, v: 0, n: 50, rx: 90, farbe: C.weiss, finish: 'matt' }),
    ] },
  // 92 Mausoleum – Grabtempel: grauer Stein, Säulenportal mit Giebeldach auf einem Sockel, dunkle Tür, grauer Keil
  92: { farbe: '#8a8a84', akzent: '#9a9a94', stil: 'eckig', keil: 4, rad: 3, felge: 1,
    teile: { waende: '#8a8a84', deckel: '#7d7d78', stirn: '#8a8a84', radschutz: '#6e6e69', front: '#8d9096', waffe: '#5a5a56', zaehne: '#3a3a38', traeger: '#6e6e69', reifen: '#2b2b2a', felgen: '#9a9a94', nabe: '#6e6e69' },
    deko: [
      O('quader', { b: 96, h: 6, t: 92, v: 18, farbe: '#a5a59e', finish: 'matt' }),
      O('quader', { b: 104, h: 3, t: 100, v: 18, farbe: '#b5b5ae', finish: 'matt' }),
      ...[-33, -11, 11, 33].map((u) => O('zylinder', { b: 10, h: 38, t: 10, u, v: -16, n: 6, farbe: '#c9c9c2', finish: 'matt' })),
      O('quader', { b: 84, h: 38, t: 44, v: 34, n: 6, farbe: '#9a9a94', finish: 'matt' }),
      O('quader', { b: 18, h: 26, t: 2, v: 11, n: 6, farbe: '#2b2b2a', finish: 'matt' }),
      O('quader', { b: 98, h: 6, t: 70, v: 18, n: 44, farbe: '#b5b5ae', finish: 'matt' }),
      O('prisma', { b: 98, h: 16, t: 70, v: 18, n: 50, farbe: '#a5a59e', finish: 'matt' }),
    ] },
  // 93 Riot Act – Punk: schwarzes Leder mit Chromnieten, neonpinker Irokesenkamm, grüne Felgen, Kettenglieder und Sicherheitsnadeln an den Flanken
  93: { farbe: '#16181b', akzent: '#ff2e88', stil: 'eckig', keil: 0, rad: 2, felge: 4,
    teile: { waende: '#16181b', deckel: '#202226', stirn: '#16181b', radschutz: '#ff2e88', front: '#16181b', waffe: '#d5d9de~chrom', zaehne: '#ff2e88', traeger: '#202226', reifen: '#16181b', felgen: '#39ff14', nabe: '#ff2e88' },
    deko: [
      ...[-12, 2, 16, 30, 42].map((v, i) => O('kegel', { b: 10, h: [30, 40, 44, 38, 28][i], t: 16, u: 0, v, farbe: '#ff2e88' })),
      ...[-40, -20, 0, 20, 40].flatMap((v) => [-1, 1].map((s) => O('kegel', { b: 6, h: 8, t: 6, u: s * 54, v, farbe: '#d5d9de~chrom', finish: 'metall' }))),
      ...[-36, -26, -16, -6].map((u, i) => SE('ring', { b: 10, h: 2, t: 7, u, v: 2, rz: i % 2 ? 90 : 0, farbe: '#d5d9de~chrom', finish: 'metall' })),
      SE('quader', { b: 18, h: 2, t: 2, u: -30, v: -8, rz: 0, farbe: '#d5d9de~chrom', finish: 'metall' }),
      SE('kugel', { b: 5, h: 3, t: 5, u: -39, v: -8, farbe: '#d5d9de~chrom', finish: 'metall' }),
    ] },
  // 94 Kickflip – Skateboard: orange und himmelblau, obendrauf ein Board mit schwarzem Griptape, Achsen und Rollen; bunte Aufkleber an den Flanken
  94: { farbe: '#ff6b35', akzent: '#00a6fb', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#ff6b35', deckel: '#00a6fb', stirn: '#ff6b35', radschutz: '#16181b', front: '#ffd60a', waffe: '#d5d9de~chrom', traeger: '#16181b', reifen: '#16181b', felgen: '#f5f5f0', nabe: '#ff6b35' },
    deko: [
      ...[4, 70].flatMap((v) => [
        ...[-1, 1].map((s) => O('zylinder', { b: 10, h: 8, t: 10, u: s * 16, v, n: 1, rz: 90, farbe: '#f5f5f0', finish: 'matt' })),
        O('quader', { b: 26, h: 5, t: 8, v, n: 8, farbe: '#9aa0a8', finish: 'metall' })]),
      O('kugel', { b: 38, h: 4, t: 96, v: 37, n: 13, farbe: '#16181b', finish: 'matt' }),
      O('kugel', { b: 30, h: 3, t: 22, v: -8, n: 15, rx: -18, farbe: '#16181b', finish: 'matt' }),
      SE('quader', { b: 22, h: 1, t: 12, u: -30, v: 4, ry: 0, rx: 10, farbe: '#ffd60a', finish: 'glanz' }),
      SE('zylinder', { b: 14, h: 1, t: 14, u: -10, v: -2, farbe: '#00a6fb', finish: 'glanz' }),
      SE('quader', { b: 12, h: 1, t: 8, u: 6, v: 6, rx: -12, farbe: '#39ff14', finish: 'glanz' }),
    ] },
  // 95 Halo – Engel: weiß und gold, kleiner Kopf mit Heiligenschein auf einem Goldstab, große Federflügel an den Flanken, goldene Walze
  95: { farbe: '#f8f9fa', akzent: '#e0b23a', stil: 'organisch', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#f8f9fa', deckel: '#fffdf5', stirn: '#e0b23a~gold', radschutz: '#f1e3b0', waffe: '#e0b23a~gold', traeger: '#f1e3b0', zaehne: '#f8f9fa', reifen: '#f1e3b0', felgen: '#e0b23a', nabe: '#f8f9fa' },
    deko: [
      O('kugel', { b: 28, h: 28, t: 28, v: 22, farbe: '#fbe7d5', finish: 'matt' }),
      O('zylinder', { b: 3, h: 30, t: 3, v: 36, n: 12, farbe: '#e0b23a~gold', finish: 'metall' }),
      O('ring', { b: 42, h: 5, t: 42, v: 22, n: 38, rx: -8, farbe: '#ffd60a~gold', finish: 'metall' }),
      ...[0, 1, 2].map((i) => SE('kugel', { b: 70 - i * 16, h: 5, t: 30 - i * 6, u: -14 - i * 6, v: 10 + i * 6, n: i * 2, rx: -12, farbe: i % 2 ? '#fffdf5' : '#f1f3f5', finish: 'matt' })),
    ] },
  // 96 Rollator – Gehwagen: gedecktes Pflegegrün, silbernes Rohrgestell mit schrägen Vorderbeinen, Sitzbrett, Drahtkorb, Griffe mit schwarzen Hörnchen
  96: { farbe: '#7a9e9f', akzent: '#9aa0a8', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#7a9e9f', deckel: '#8fb3b4', stirn: '#6a8e8f', radschutz: '#4f6d6e', front: '#9aa0a8', reifen: '#2b2d31', felgen: '#c9ced6', nabe: '#4f6d6e' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        O('zylinder', { b: 6, h: 62, t: 6, u: s * 50, v: 62, farbe: '#c9ced6', finish: 'metall' }),
        O('zylinder', { b: 6, h: 84, t: 6, u: s * 50, v: 6, n: -10, rx: 38, farbe: '#c9ced6', finish: 'metall' }),
        O('zylinder', { b: 6, h: 26, t: 6, u: s * 50, v: 75, n: 47, rx: 90, farbe: '#c9ced6', finish: 'metall' }),
        O('zylinder', { b: 9, h: 14, t: 9, u: s * 50, v: 82, n: 53, rx: 90, farbe: '#16181b', finish: 'matt' })]),
      O('quader', { b: 108, h: 4, t: 34, v: 40, n: 30, farbe: '#4f6d6e', finish: 'matt' }),
      O('quader', { b: 70, h: 18, t: 30, v: 40, n: 4, farbe: '#c9ced6', finish: 'metall' }),
      ...[-24, -8, 8, 24].map((u) => O('quader', { b: 2, h: 18, t: 32, u, v: 40, n: 5, farbe: '#7a9e9f', finish: 'matt' })),
    ] },
  // 97 Waldschrat – Waldgeist: Rinde und Moos, Moospolster, zwei Fliegenpilze, knorrige Zweige als Geweih vorn, glimmende Augen
  97: { farbe: '#4a3a26', akzent: '#3a5a2a', stil: 'organisch', keil: 0, rad: 1, felge: 1, wf: 0,
    teile: { waende: '#4a3a26', deckel: '#3a5a2a', stirn: '#4a3a26', radschutz: '#2f4a22', front: '#5a4a30', waffe: '#6b5a3a', traeger: '#5a3a22', reifen: '#1d1a12', felgen: '#7a9a4a', nabe: '#4a3a26' },
    deko: [
      ...[[-40, 20, 30], [-34, -30, 24], [40, 40, 26], [36, -10, 20]].map(([u, v, b]) => O('kugel', { b, h: b / 2, t: b, u, v, farbe: '#4f7a2e', finish: 'matt' })),
      ...[[-40, 44, 22], [42, -40, 18]].flatMap(([u, v, b]) => [
        O('zylinder', { b: b / 3, h: b * 0.8, t: b / 3, u, v, farbe: '#f3ead8', finish: 'matt' }),
        O('halbkugel', { b, h: b / 2, t: b, u, v, n: b * 0.8, farbe: '#d00000' }),
        ...[0, 120, 240].map((w) => O('kugel', { b: 3, h: 3, t: 3, u: u + Math.round(Math.sin(w * Math.PI / 180) * b / 4), v: v + Math.round(Math.cos(w * Math.PI / 180) * b / 4), n: b * 0.8 + b / 2 - 2, farbe: C.weiss, finish: 'matt' }))]),
      ...[-1, 1].flatMap((s) => [O('zylinder', { b: 5, h: 40, t: 5, u: s * 46, v: -60, rz: -s * 25, farbe: '#5a3a22', finish: 'matt' }), O('zylinder', { b: 4, h: 18, t: 4, u: s * 52, v: -60, n: 26, rz: s * 30, farbe: '#5a3a22', finish: 'matt' })]),
      ...[-1, 1].map((s) => VO('kugel', { b: 9, h: 4, t: 9, u: s * 30, v: 6, farbe: '#d4ff3a' })),
    ] },
  // 98 Bear Trap – Bärenfalle: dunkler Stahl, oben ein Fangring mit nach oben gerichteten Zähnen und Trittplatte, eine Kette nach hinten zum Erdpflock
  98: { farbe: '#4a4f57', akzent: '#c9ced6', stil: 'eckig', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#4a4f57', deckel: '#3a3d42', stirn: '#4a4f57', radschutz: '#2b2d31', front: '#6b7178', waffe: '#6b7178', traeger: '#2b2d31', zaehne: '#c9ced6', reifen: '#16181b', felgen: '#6b7178', nabe: '#8b4513' },
    deko: [
      O('ring', { b: 100, h: 8, t: 100, v: 10, farbe: '#6b7178', finish: 'metall' }),
      ...Array.from({ length: 14 }, (_, i) => i * 360 / 14).map((w) => O('kegel', { b: 7, h: 14, t: 7, u: Math.round(Math.sin(w * Math.PI / 180) * 47), v: 10 + Math.round(Math.cos(w * Math.PI / 180) * 47), n: 6, farbe: '#c9ced6', finish: 'metall' })),
      O('zylinder', { b: 36, h: 4, t: 36, v: 10, farbe: '#8b4513', finish: 'metall' }),
      ...[0, 1, 2, 3].map((i) => O('ring', { b: 14, h: 4, t: 10, u: 0, v: 62 + i * 9, n: i % 2 ? -3 : 0, rx: i % 2 ? 90 : 0, farbe: '#9aa0a8', finish: 'metall' })),
      O('zylinder', { b: 6, h: 30, t: 6, u: 0, v: 96, farbe: '#5a3a22', finish: 'matt' }),
    ] },
  // 99 Merry-Go-Round – Karussell: rot-weißes Zeltdach mit goldener Spitze sitzt auf dem Rotor, an den Enden zwei Pferdchen auf Goldstangen
  99: { farbe: '#e63946', akzent: '#e0b23a', stil: 'organisch', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#e63946', deckel: '#f1faee', stirn: '#e63946', radschutz: '#457b9d', waffe: '#e0b23a~gold', traeger: '#457b9d', reifen: '#16181b', felgen: '#ffd60a', nabe: '#e63946' },
    deko: [
      AW('kegel', { b: 90, h: 30, t: 90, u: 0, v: 22, rx: 90, farbe: '#e63946' }),
      AW('kegel', { b: 70, h: 24, t: 70, u: 0, v: 26, rx: 90, n: 45, farbe: '#f1faee' }),
      AW('kugel', { b: 10, h: 10, t: 10, u: 0, v: 40, farbe: '#e0b23a~gold' }),
      AW('zylinder', { b: 4, h: 40, t: 4, u: 100, v: 18, rx: 90, anzahl: 2, farbe: '#e0b23a~gold' }),
      AW('kugel', { b: 28, h: 12, t: 13, u: 114, v: 16, anzahl: 2, farbe: C.weiss, finish: 'matt' }),
      AW('kugel', { b: 10, h: 9, t: 13, u: 115, v: 25, n: 6, anzahl: 2, farbe: C.weiss, finish: 'matt' }),
      AW('kugel', { b: 6, h: 5, t: 10, u: 117, v: 18, n: -7, anzahl: 2, farbe: '#e0b23a', finish: 'matt' }),
      AW('quader', { b: 10, h: 13, t: 2, u: 113, v: 23, anzahl: 2, farbe: '#e63946', finish: 'glanz' }),
      SE('quader', { b: 100, h: 2, t: 4, u: 0, v: 2, farbe: '#ffd60a', finish: 'glanz' }),
    ] },
  // 101 Code Red – Krankenwagen: weiß mit roter Leuchtstreifen-Flanke und rotem Kreuz an den Seiten, zwei Blaulichter vorn auf dem Dach
  101: { farbe: '#f8f9fa', akzent: '#d00000', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#f8f9fa', deckel: '#f8f9fa', stirn: '#d00000', radschutz: '#d00000', waffe: '#9aa0a8', heckwaffe: '#9aa0a8', traeger: '#6c757d', zaehne: '#6c757d', reifen: '#16181b', felgen: '#f8f9fa', nabe: '#d00000' },
    deko: [
      SE('quader', { b: 120, h: 1, t: 6, u: 0, v: -10, farbe: '#d00000', finish: 'glanz' }),
      SE('quader', { b: 22, h: 2, t: 7, u: -26, v: 6, farbe: '#d00000', finish: 'glanz' }), SE('quader', { b: 7, h: 2, t: 22, u: -26, v: 6, farbe: '#d00000', finish: 'glanz' }),
      ...[-1, 1].flatMap((s) => [O('zylinder', { b: 14, h: 4, t: 14, u: s * 40, v: -30, farbe: '#3a3d42' }), O('kugel', { b: 13, h: 14, t: 13, u: s * 40, v: -30, n: 3, farbe: '#3a86ff' })]),
      ...[-1, 1].map((s) => HI('quader', { b: 8, h: 2, t: 14, u: s * 44, v: 6, farbe: '#ff2020' })),
    ] },
  // 102 Slapshot – Eishockey-Puck: der ganze Bot schwarzer Hartgummi mit weißem Ring, an den Flanken je ein Holzschläger mit weißem Tape; oben frei
  102: { farbe: '#1b1c1f', akzent: '#d4a373', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#1b1c1f', deckel: '#232428', stirn: '#1b1c1f', radschutz: '#232428', waffe: '#9aa0a8', traeger: '#232428', zaehne: '#3a3d42', reifen: '#1b1c1f', felgen: '#f5f5f0', nabe: '#1b1c1f' },
    deko: [
      SE('quader', { b: 60, h: 3, t: 5, u: -6, v: 2, rx: 12, farbe: '#d4a373', finish: 'matt' }),
      SE('quader', { b: 20, h: 3, t: 8, u: 28, v: -3, rx: -18, farbe: '#d4a373', finish: 'matt' }),
      SE('quader', { b: 10, h: 4, t: 6, u: 20, v: -1, farbe: C.weiss, finish: 'matt' }),
      SE('quader', { b: 12, h: 4, t: 6, u: -32, v: 7, farbe: C.schwarz, finish: 'matt' }),
      ...[-1, 1].map((s) => VO('quader', { b: 20, h: 1, t: 3, u: s * 42, v: 4, farbe: C.weiss, finish: 'matt' })),
      HI('quader', { b: 110, h: 1, t: 3, v: 4, farbe: C.weiss, finish: 'matt' }),
    ] },
  // 103 Vesuvio – Vulkan (fast so groß wie der Bot): dunkles Basaltgestein, auf der Schaufel ein Vulkankegel mit glühendem Krater und Lavaströmen
  103: { farbe: '#2b2b2b', akzent: '#ff5400', stil: 'organisch', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#2b2b2b', deckel: '#333333', stirn: '#2b2b2b', radschutz: '#3a2a22', front: '#3a2a22', waffe: '#3a2a22', reifen: '#141414', felgen: '#ff5400', nabe: '#2b2b2b' },
    deko: [
      AW('kegel', { b: 128, h: 72, t: 118, u: 0, v: -56, n: 2, farbe: '#3d342e', finish: 'matt' }),
      AW('zylinder', { b: 38, h: 24, t: 38, u: 0, v: -56, n: 51, farbe: '#2b2522', finish: 'matt' }),
      AW('zylinder', { b: 30, h: 2, t: 30, u: 0, v: -56, n: 75, farbe: '#ff5400' }),
      AW('kugel', { b: 16, h: 8, t: 16, u: 0, v: -56, n: 73, farbe: '#ffb703' }),
      ...[[-17, -62, 50], [-20, -65, 45], [-23, -66, 41], [-28, -66, 36], [-33, -64, 32], [-37, -65, 27], [-40, -68, 23], [-42, -73, 18], [-45, -76, 14], [-50, -75, 9], [14, -67, 50], [18, -68, 45], [21, -70, 41], [23, -73, 36], [24, -78, 32], [27, -81, 27], [31, -82, 23], [37, -81, 18], [41, -82, 14], [43, -86, 9], [3, -40, 50], [2, -36, 45], [2, -32, 41], [5, -29, 36], [9, -26, 32], [10, -22, 27], [9, -18, 23], [5, -14, 18], [4, -10, 14], [7, -7, 9], [-14, -45, 50], [-18, -44, 45], [-21, -42, 41], [-23, -39, 36], [-24, -34, 32], [-27, -31, 27], [-31, -30, 23], [-37, -31, 18], [-41, -30, 14], [-43, -26, 9]].map(([u, v, n], i) => AW('kugel', { b: 11 - (i % 10) / 3, h: 6, t: 11 - (i % 10) / 3, u, v, n, farbe: i % 10 < 6 ? '#ff7b00' : '#d00000' })),
      ...[-30, -10, 10].map((u, i) => SE('quader', { b: 4, h: 1, t: 16, u, v: -4 + i * 2, rx: 20, farbe: '#ff5400', finish: 'glanz' })),
    ] },
  // 104 Strongman – Gewichtheber: Leopardenfell-Deck, schwarze Flanken, eine Langhantel mit zwei großen Scheiben quer obendrauf, Zwirbelbart vorn
  104: { farbe: '#e9c46a', akzent: '#2b2d31', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#2b2d31', deckel: '#e9c46a', stirn: '#2b2d31', radschutz: '#2b2d31', front: '#2b2d31', waffe: '#9aa0a8', zaehne: '#2b2d31', traeger: '#2b2d31', reifen: '#16181b', felgen: '#e9c46a', nabe: '#2b2d31' },
    deko: [
      ...[[-40, -50], [-20, -30], [30, -45], [-35, 50], [10, 45], [40, 60], [0, -20], [-45, 5], [45, 0]].map(([u, v]) => O('kugel', { b: 10, h: 2, t: 8, u, v, farbe: '#3a2a1e', finish: 'matt' })),
      O('zylinder', { b: 8, h: 150, t: 8, v: 14, n: -45, rz: 90, farbe: '#d5d9de~chrom', finish: 'metall' }),
      ...[-1, 1].flatMap((s) => [O('zylinder', { b: 60, h: 12, t: 60, u: s * 54, v: 14, n: 24, rz: 90, farbe: '#16181b' }), O('zylinder', { b: 44, h: 8, t: 44, u: s * 44, v: 14, n: 18, rz: 90, farbe: '#c1121f' })]),
      ...[-1, 1].map((s) => VO('halbzylinder', { b: 26, h: 6, t: 6, u: s * 16, v: 6, rz: -s * 20, farbe: '#16181b', finish: 'matt' })),
    ] },
  // 105 Longship – Wikinger-Langboot: Holzrumpf, bunte Rundschilde an beiden Bordkanten, Riemen an den Flanken, Drachenkopf auf geschwungenem Steven am Heck
  105: { farbe: '#7a4a2a', akzent: '#c1121f', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#7a4a2a', deckel: '#8a5a33', stirn: '#6a3e22', radschutz: '#5a3a22', front: '#5a3a22', waffe: '#4a4f57', traeger: '#5a3a22', reifen: '#1d1e1d', felgen: '#8a5a33', nabe: '#4a4f57' },
    deko: [
      ...[-1, 1].flatMap((s) => [-36, -18, 0, 18, 36].map((v, i) => O('zylinder', { b: 18, h: 3, t: 18, u: s * 62, v, n: 6, rz: 90, farbe: ['#c1121f', '#ffd60a', '#1d4e89', '#f5f5f0', '#2a9d8f'][i] }))),
      ...[-1, 1].flatMap((s) => [-36, -18, 0, 18, 36].map((v) => O('kugel', { b: 6, h: 6, t: 6, u: s * 64, v, n: 13, farbe: '#9aa0a8', finish: 'metall' }))),
      O('zylinder', { b: 12, h: 60, t: 12, v: 60, n: -3, rx: 25, farbe: '#5a3a22', finish: 'matt' }),
      O('kugel', { b: 20, h: 20, t: 34, v: 80, n: 48, farbe: '#5a3a22', finish: 'matt' }),
      O('kugel', { b: 12, h: 10, t: 14, v: 96, n: 49, farbe: '#5a3a22', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        O('kugel', { b: 4, h: 5, t: 5, u: s * 9, v: 82, n: 53, farbe: '#ffd60a' }),
        O('kegel', { b: 6, h: 18, t: 6, u: s * 6, v: 72, n: 60, rx: 25, farbe: '#efe6d0', finish: 'matt' })]),
      ...[-40, -24, -8].map((u) => SE('zylinder', { b: 4, h: 30, t: 4, u, v: -10, n: -6, rx: -50, farbe: '#a87b4f', finish: 'matt' })),
    ] },
  // 106 Sparkplug – Zündkerze: stahlgrau, oben steht die Kerze: Sechskant, weißer Keramik-Isolator mit Rippen, Anschlussklemme; ein gelber Funke an der Elektrode vorn
  106: { farbe: '#6c757d', akzent: '#f8f9fa', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#6c757d', deckel: '#adb5bd', stirn: '#6c757d', radschutz: '#495057', waffe: '#d5d9de~chrom', traeger: '#495057', zaehne: '#495057', reifen: '#16181b', felgen: '#f8f9fa', nabe: '#495057' },
    deko: [
      O('zylinder', { b: 42, h: 12, t: 42, v: 18, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 26, h: 52, t: 26, v: 18, n: 12, farbe: '#f8f9fa' }),
      ...[22, 32, 42, 52].map((n) => O('ring', { b: 30, h: 4, t: 30, v: 18, n, farbe: '#f8f9fa' })),
      O('zylinder', { b: 12, h: 12, t: 12, v: 18, n: 64, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 16, h: 4, t: 16, v: 18, n: 76, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('quader', { b: 4, h: 4, t: 14, v: -10, n: 0, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('kugel', { b: 8, h: 8, t: 8, v: -18, n: 2, farbe: '#ffd60a' }),
    ] },
  // 107 Piggy Bank – Sparschwein: rosa und rund, Schlappohren und Augen vorn, die Walze ist der Rüssel, Münzschlitz mit steckender Goldmünze, Ringelschwanz
  107: { farbe: '#f4a3b5', akzent: '#e0b23a', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#f4a3b5', deckel: '#f7b8c6', stirn: '#f4a3b5', radschutz: '#e07a92', front: '#f4a3b5', waffe: '#f4a3b5', zaehne: '#c95f7a', traeger: '#e07a92', reifen: '#e07a92', felgen: '#f7b8c6', nabe: '#c95f7a' },
    deko: [
      ...[-1, 1].flatMap((s) => [O('pyramide', { b: 24, h: 22, t: 10, u: s * 34, v: -52, rx: -20, rz: -s * 12, farbe: '#e07a92', finish: 'matt' }), O('kugel', { b: 9, h: 8, t: 9, u: s * 18, v: -62, n: -3, farbe: C.schwarz })]),
      O('quader', { b: 40, h: 2, t: 5, v: 16, farbe: '#3a1d24', finish: 'matt' }),
      O('zylinder', { b: 32, h: 4, t: 32, v: 16, n: 0, rx: 90, farbe: '#e0b23a~gold', finish: 'metall' }),
      HI('ring', { b: 14, h: 4, t: 14, v: 6, n: 4, rx: 90, farbe: '#e07a92' }),
      HI('zylinder', { b: 4, h: 6, t: 4, v: 6, farbe: '#e07a92' }),
    ] },
  // 108 Siegebreaker – Belagerungsrammbock: ein dicker Holzbalken mit eisernem Rammkopf hängt unter einem Giebeldach auf vier Pfosten
  108: { farbe: '#6b4226', akzent: '#4a4f57', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#6b4226', deckel: '#5a3a22', stirn: '#4a4f57', radschutz: '#3a2a1e', front: '#4a4f57', reifen: '#1d1e1d', felgen: '#6b4226', nabe: '#4a4f57' },
    deko: [
      O('zylinder', { b: 26, h: 170, t: 26, v: 6, n: -60, rx: 90, farbe: '#7a4a2a', finish: 'matt' }),
      O('zylinder', { b: 34, h: 18, t: 34, v: -84, n: 16, rx: 90, farbe: '#4a4f57', finish: 'metall' }),
      ...[-40, 50].map((v) => O('ring', { b: 30, h: 5, t: 30, v, n: 22, rx: 90, farbe: '#4a4f57', finish: 'metall' })),
      ...[[-48, -60], [48, -60], [-48, 70], [48, 70]].map(([u, v]) => O('zylinder', { b: 7, h: 56, t: 7, u, v, farbe: '#5a3a22', finish: 'matt' })),
      ...[-30, 40].map((v) => O('zylinder', { b: 2, h: 20, t: 2, v, n: 36, farbe: '#c9a66b', finish: 'matt' })),
      O('quader', { b: 104, h: 4, t: 150, v: 5, n: 56, farbe: '#5a3a22', finish: 'matt' }),
      O('prisma', { b: 108, h: 22, t: 150, v: 5, n: 60, farbe: '#8a5a33', finish: 'matt' }),
    ] },
  // 109 Jammer – E-Gitarre: schwarzer Rumpf, oben ein roter Gitarrenkorpus mit Tonabnehmern, der Hals ragt mit Kopfplatte und Wirbeln nach hinten
  109: { farbe: '#16181b', akzent: '#c1121f', stil: 'organisch', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#16181b', deckel: '#202226', stirn: '#16181b', radschutz: '#202226', front: '#16181b', waffe: '#d5d9de~chrom', zaehne: '#c1121f', traeger: '#202226', reifen: '#16181b', felgen: '#c1121f', nabe: '#d5d9de~chrom' },
    deko: [
      O('kugel', { b: 76, h: 8, t: 44, u: 0, v: -6, farbe: '#c1121f' }),
      O('kugel', { b: 60, h: 8, t: 34, u: 0, v: 24, farbe: '#c1121f' }),
      O('quader', { b: 12, h: 5, t: 96, u: 0, v: 60, n: 2, farbe: '#5a3a22', finish: 'matt' }),
      O('quader', { b: 22, h: 5, t: 28, u: 0, v: 118, n: 2, farbe: '#16181b' }),
      ...[-1, 1].flatMap((s) => [110, 120, 128].map((v) => O('kugel', { b: 5, h: 5, t: 5, u: s * 13, v, n: 3, farbe: '#d5d9de~chrom', finish: 'metall' }))),
      ...[-6, 10].map((v) => O('quader', { b: 30, h: 3, t: 7, u: 0, v, n: 6, farbe: '#16181b' })),
      ...[-3, -1, 1, 3].map((u) => O('quader', { b: 1, h: 1, t: 130, u, v: 50, n: 8, farbe: '#e8e9ea', finish: 'metall' })),
    ] },
  // 112 Strickliesel – Strickliesel: bemalte Holzspule mit vier Nägeln und roter Wolle, hinten kommt der bunte Strickschlauch heraus, ein Wollknäuel daneben
  112: { farbe: '#e9c46a', akzent: '#e76f51', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#e9c46a', deckel: '#f4e3b2', stirn: '#e76f51', radschutz: '#264653', waffe: '#d5d9de~chrom', heckwaffe: '#9aa0a8', traeger: '#264653', zaehne: '#264653', reifen: '#264653', felgen: '#e76f51', nabe: '#264653' },
    deko: [
      O('zylinder', { b: 40, h: 36, t: 40, v: 4, farbe: '#d4a373', finish: 'matt' }),
      O('zylinder', { b: 42, h: 10, t: 42, v: 4, n: 14, farbe: '#2a6f97', finish: 'glanz' }),
      O('kugel', { b: 24, h: 18, t: 24, v: 4, n: 34, farbe: '#d4a373', finish: 'matt' }),
      ...[0, 90, 180, 270].map((w) => O('zylinder', { b: 3, h: 10, t: 3, u: Math.round(Math.sin(w * Math.PI / 180) * 14), v: 4 + Math.round(Math.cos(w * Math.PI / 180) * 14), n: 44, farbe: '#d5d9de~chrom', finish: 'metall' })),
      O('ring', { b: 34, h: 5, t: 34, v: 4, n: 46, farbe: '#e63946', finish: 'matt' }),
      ...[0, 1, 2].map((i) => HI('zylinder', { b: 14, h: 12, t: 14, v: -4, n: i * 12, farbe: ['#e63946', '#ffd60a', '#2a9d8f'][i], finish: 'matt' })),
      O('kugel', { b: 26, h: 26, t: 26, u: 38, v: 8, n: -4, farbe: '#2a9d8f', finish: 'matt' }),
      O('ring', { b: 28, h: 3, t: 28, u: 38, v: 8, n: 8, rx: 60, farbe: '#21867a', finish: 'matt' }),
    ] },
  // 115 Joey – Boxendes Känguru: der ganze Bot ist das Känguru – sandbraun, kräftige Oberschenkel über den Radkästen, lange Hinterfüße am Boden, ein dicker Schwanz stützt hinten bis zum Boden; der Kopf mit langen Ohren sitzt am Katapult und schnellt beim Schlag mit hoch, vorn unten der Beutel mit dem Kleinen
  115: { farbe: '#b5835a', akzent: '#7a4f2e', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#b5835a', deckel: '#c4946a', stirn: '#a47148', radschutz: '#a47148', heckplatte: '#a47148', front: '#c4946a', waffe: '#c4946a', reifen: '#2a1a0e', felgen: '#7a4f2e', nabe: '#a47148' },
    deko: [
      AW('kugel', { b: 54, h: 42, t: 48, v: -14, n: 0, farbe: '#b5835a', finish: 'matt' }),
      AW('kugel', { b: 26, h: 20, t: 28, v: -36, n: 4, farbe: '#c4946a', finish: 'matt' }),
      AW('kugel', { b: 9, h: 6, t: 6, v: -49, n: 14, farbe: C.schwarz }),
      ...[-1, 1].flatMap((s) => [
        AW('kugel', { b: 14, h: 44, t: 8, u: s * 14, v: -6, n: 26, rz: -s * 12, farbe: '#a47148', finish: 'matt' }),
        AW('kugel', { b: 8, h: 30, t: 4, u: s * 15, v: -9, n: 32, rz: -s * 12, farbe: '#d9b48f', finish: 'matt' }),
        AW('kugel', { b: 7, h: 7, t: 7, u: s * 12, v: -30, n: 22, farbe: C.schwarz }),
        O('kugel', { b: 46, h: 54, t: 86, u: s * 76, v: 50, n: -16, farbe: '#b5835a', finish: 'matt' }),
        GL([s * 96, 60, 10], [s * 108, 66, -38], 16, { farbe: '#b5835a', finish: 'matt' }),
        O('kugel', { b: 24, h: 12, t: 110, u: s * 111, v: 40, n: -46, farbe: '#a47148', finish: 'matt' })]),
      O('kugel', { b: 146, h: 58, t: 96, v: 72, n: -16, farbe: '#b5835a', finish: 'matt' }),
      ...glieder([[0, 100, 4], [0, 118, -12], [0, 142, -30], [0, 168, -40]], [28, 22, 15], { farbe: '#a47148', finish: 'matt' }),
      VO('halbkugel', { b: 54, h: 12, t: 26, v: -4, farbe: '#d9b48f', finish: 'matt' }),
      VO('kugel', { b: 18, h: 14, t: 16, v: 4, n: 4, farbe: '#c4946a', finish: 'matt' }),
      ...[-1, 1].map((s) => VO('kugel', { b: 6, h: 4, t: 10, u: s * 6, v: 12, n: 6, farbe: '#a47148', finish: 'matt' })),
    ] },
  // 117 Jalapeño – Chilischote: eine große glänzend rote Schote liegt auf dem Rücken, grüner Stiel mit Kelch vorn; Rumpf weinrot, Walze grün
  117: { farbe: '#9b2226', akzent: '#2b9348', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#9b2226', deckel: '#ae2012', stirn: '#2b9348', radschutz: '#2b9348', waffe: '#2b9348', traeger: '#1b5e20', zaehne: '#1b5e20', reifen: '#1d0e06', felgen: '#2b9348', nabe: '#9b2226' },
    deko: [
      O('kugel', { b: 56, h: 40, t: 100, v: 4, farbe: '#d00000' }),
      O('kegel', { b: 40, h: 46, t: 30, v: 62, n: -9, rx: 100, farbe: '#d00000' }),
      O('halbkugel', { b: 34, h: 10, t: 34, v: -42, n: 12, rx: -80, farbe: '#2b9348' }),
      O('zylinder', { b: 8, h: 24, t: 8, v: -52, n: 14, rx: -60, farbe: '#2b9348' }),
      O('kugel', { b: 10, h: 6, t: 20, u: -12, v: -6, n: 34, rx: 10, farbe: '#ff8080' }),
    ] },
  // 118 Doghouse – Hundehütte: Holzhütte mit rotem Satteldach und dunklem Rundbogeneingang auf grünem Rasen, davor ein Knochen und ein Napf
  118: { farbe: '#d4a373', akzent: '#c1121f', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#d4a373', deckel: '#7fb069', stirn: '#c1121f', radschutz: '#c1121f', front: '#c1121f', waffe: '#9aa0a8', traeger: '#8a5a33', zaehne: '#6b4226', reifen: '#16181b', felgen: '#d4a373', nabe: '#c1121f' },
    deko: [
      O('quader', { b: 70, h: 40, t: 70, v: 26, farbe: '#d4a373', finish: 'matt' }),
      O('prisma', { b: 84, h: 28, t: 82, v: 26, n: 40, farbe: '#c1121f' }),
      O('quader', { b: 22, h: 18, t: 2, v: -10, n: 0, farbe: '#2a1a0e', finish: 'matt' }),
      O('zylinder', { b: 22, h: 2, t: 22, v: -10, n: 8, rx: 90, farbe: '#2a1a0e', finish: 'matt' }),
      O('quader', { b: 26, h: 6, t: 2, v: -10, n: 32, farbe: '#f5f5f0', finish: 'matt' }),
      O('zylinder', { b: 7, h: 30, t: 7, u: -28, v: -48, n: -12, rz: 90, farbe: '#f5f5f0', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [-1, 1].map((e) => O('kugel', { b: 9, h: 9, t: 9, u: -28 + s * 16, v: -48 + e * 4, farbe: '#f5f5f0', finish: 'matt' }))),
      O('zylinder', { b: 26, h: 8, t: 26, u: 34, v: -50, farbe: '#3a86ff' }),
      O('zylinder', { b: 20, h: 2, t: 20, u: 34, v: -50, n: 7, farbe: '#8a5a33', finish: 'matt' }),
    ] },
  // 113 Shuriken – Ninja: tiefschwarz, rotes Stirnband rund um den Rumpf mit flatternden Enden, weiße Augenschlitze, ein Katana auf dem Rücken; der Rotor ist der Wurfstern
  113: { farbe: '#111214', akzent: '#c1121f', stil: 'organisch', keil: 0, rad: 2, felge: 1, wf: 3,
    teile: { waende: '#111214', deckel: '#1b1c1f', stirn: '#111214', radschutz: '#1b1c1f', waffe: '#9aa0a8', traeger: '#111214', reifen: '#111214', felgen: '#c1121f', nabe: '#111214' },
    deko: [
      SE('quader', { b: 130, h: 2, t: 8, u: 0, v: 2, farbe: '#c1121f', finish: 'matt' }),
      VO('quader', { b: 110, h: 2, t: 8, v: 2, farbe: '#c1121f', finish: 'matt' }), HI('quader', { b: 110, h: 2, t: 8, v: 2, farbe: '#c1121f', finish: 'matt' }),
      HI('kugel', { b: 12, h: 9, t: 6, v: 2, n: -2, farbe: '#c1121f', finish: 'matt' }),
      ...[-1, 1].map((s) => HI('quader', { b: 6, h: 18, t: 2, u: s * 7, v: -8, n: -1, rz: s * 22, farbe: '#c1121f', finish: 'matt' })),
      ...[-1, 1].flatMap((s) => [O('quader', { b: 16, h: 2, t: 5, u: s * 16, v: 26, farbe: C.weiss, finish: 'glanz' }), O('kugel', { b: 4, h: 3, t: 4, u: s * 14, v: 26, n: 1, farbe: C.schwarz })]),
      O('quader', { b: 5, h: 2, t: 40, u: 30, v: 38, ry: 20, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('quader', { b: 14, h: 3, t: 3, u: 38, v: 59, ry: 20, farbe: '#e0b23a', finish: 'metall' }),
      O('quader', { b: 6, h: 4, t: 14, u: 41, v: 66, ry: 20, farbe: '#c1121f', finish: 'matt' }),
    ] },
  // 114 Hot Iron – Schmied: rußschwarzes Deck, Lederschürze als Keil, seitlich ein großer blanker Amboss mit glühendem Hufeisen, gegenüber die Esse mit heller Glut und Blasebalg; Vorschlaghammer
  114: { farbe: '#2b2d31', akzent: '#ff6b1a', stil: 'eckig', keil: 4, rad: 1, felge: 1, wf: 1,
    teile: { waende: '#2b2d31', deckel: '#3a3d42', stirn: '#6b4226', radschutz: '#2b2d31', front: '#6b4226', waffe: '#4a4f57', traeger: '#8a5a33', reifen: '#16181b', felgen: '#ff6b1a', nabe: '#2b2d31' },
    deko: [
      O('quader', { b: 24, h: 16, t: 30, u: -40, v: 20, farbe: '#5a3a22', finish: 'matt' }),
      O('quader', { b: 18, h: 10, t: 24, u: -40, v: 20, n: 16, farbe: '#8d939b', finish: 'metall' }),
      O('quader', { b: 34, h: 12, t: 50, u: -40, v: 20, n: 26, farbe: '#b8bec6~chrom', finish: 'metall' }),
      O('kegel', { b: 18, h: 26, t: 12, u: -40, v: -18, n: 19, rx: -90, farbe: '#b8bec6~chrom', finish: 'metall' }),
      O('ring', { b: 26, h: 4, t: 30, u: -40, v: 26, n: 38, farbe: '#ff8c1a' }),
      O('zylinder', { b: 50, h: 20, t: 50, u: 38, v: 32, farbe: '#1d1f22', finish: 'metall' }),
      ...[[-10, -6], [8, 4], [0, 12], [-8, 8], [10, -8], [0, -2]].map(([du, dv]) => O('kugel', { b: 14, h: 10, t: 14, u: 38 + du, v: 32 + dv, n: 16, farbe: du % 4 ? '#ffb703' : '#ff5400' })),
      O('prisma', { b: 26, h: 12, t: 30, u: 40, v: -14, ry: 90, farbe: '#6b4226', finish: 'matt' }),
      O('kegel', { b: 6, h: 18, t: 6, u: 40, v: 10, n: -3, rx: 90, farbe: '#4a4f57', finish: 'metall' }),
    ] },
  // 116 Roach – Kakerlake: der ganze Bot ist die Schabe – glänzend kastanienbraun, breiter gewölbter Halsschild vorn, zwei lange Flügeldecken mit Naht hinten, zwei lange geschwungene Fühler; je drei Stachelbeine wachsen unter Schild und Flügeln hervor und stehen vor, neben und hinter dem Rad auf dem Boden
  116: { farbe: '#6b3a1e', akzent: '#3a1d0e', stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#4a2512', deckel: '#6b3a1e~chrom', stirn: '#3a1d0e', radschutz: '#3a1d0e', heckplatte: '#3a1d0e', front: '#3a1d0e', waffe: '#9aa0a8', traeger: '#3a1d0e', reifen: '#1d0e06', felgen: '#6b3a1e', nabe: '#3a1d0e' },
    deko: [
      O('halbkugel', { b: 120, h: 18, t: 48, v: 0, farbe: '#8a4a22~chrom' }),
      ...[-1, 1].map((s) => O('halbkugel', { b: 58, h: 12, t: 86, u: s * 29, v: 56, farbe: '#7a3f1c~chrom' })),
      O('quader', { b: 2, h: 12, t: 84, v: 56, farbe: '#2a1208', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        ...glieder([[s * 30, -20, 2], [s * 46, -52, 30], [s * 64, -112, 40]], [3, 2.5], { farbe: '#2a1208' }),
        ...[[[44, -14, 3], [84, -30, 18], [100, -52, -58]], [[44, 12, 3], [90, 10, 24], [118, 14, -58]], [[44, 62, 3], [84, 74, 18], [100, 96, -58]]].flatMap((p) => [
          ...glieder(p.map(([u, v, n]) => [s * u, v, n]), [5, 4], { farbe: '#2a1208' }),
          O('kegel', { b: 3, h: 8, t: 3, u: s * (p[1][0] + p[2][0]) / 2, v: (p[1][1] + p[2][1]) / 2, n: (p[1][2] + p[2][2]) / 2, rz: -s * 60, farbe: '#2a1208' })])]),
    ] },
  // 119 Emperor – Römischer Kaiser: Purpur und Gold, weiße Toga mit Purpurschärpe als Deck, goldener Lorbeerkranz (zwei Zweige, vorn offen, Schleife hinten), goldene Gabel
  119: { farbe: '#5b1a5b', akzent: '#e0b23a', stil: 'eckig', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#5b1a5b', deckel: '#f5f0e6', stirn: '#5b1a5b', radschutz: '#e0b23a~gold', front: '#e0b23a~gold', reifen: '#16181b', felgen: '#e0b23a', nabe: '#5b1a5b' },
    deko: [
      O('quader', { b: 22, h: 2, t: 210, u: 0, v: 0, ry: 28, farbe: '#5b1a5b', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => Array.from({ length: 8 }, (_, i) => 30 + i * 18).flatMap((w) => {
        const u = Math.round(s * Math.sin(w * Math.PI / 180) * 40), v = 20 - Math.round(Math.cos(w * Math.PI / 180) * 40);
        return [-1, 1].map((e) => O('kugel', { b: 7, h: 4, t: 22, u: u + Math.round(s * e * Math.cos(w * Math.PI / 180) * 5), v: v + Math.round(e * Math.sin(w * Math.PI / 180) * 5), n: 2, ry: -s * w + e * 30, farbe: '#e0b23a~gold', finish: 'metall' }));
      })),
      ...[-1, 1].map((s) => O('quader', { b: 6, h: 2, t: 26, u: s * 8, v: 70, n: 2, ry: s * 25, farbe: '#5b1a5b', finish: 'matt' })),
    ] },
  // 111 Flytrap – Venusfliegenfalle: dunkelgrüner Rumpf, die Zange ist das Fangmaul; auf dem Deck eine große, weit offene Falle auf kurzem Stiel: dunkelgrüne Klappen, leuchtend rotes Inneres, weiße Wimpern am Rand
  111: { farbe: '#2d6a4f', akzent: '#d00000', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#2d6a4f', deckel: '#40916c', stirn: '#1b4332', radschutz: '#1b4332', front: '#40916c', waffe: '#74c69d', traeger: '#1b4332', zaehne: '#d8f3dc', reifen: '#10241b', felgen: '#d00000', nabe: '#1b4332' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        O('kugel', { b: 12, h: 90, t: 140, u: s * 62, v: 20, n: -3, rz: -s * 30, farbe: '#2d6a4f' }),
        O('kugel', { b: 3, h: 80, t: 126, u: s * 56, v: 20, n: 2, rz: -s * 30, farbe: '#e5383b' }),
        O('quader', { b: 18, h: 6, t: 120, u: s * 44, v: 20, farbe: '#1b4332', finish: 'matt' }),
        ...[[78, -40, 61], [84, -25, 71], [87, -10, 76], [88, 5, 79], [89, 20, 80], [88, 35, 79], [87, 50, 76], [84, 65, 71], [78, 80, 61]].map(([u, v, n]) => O('kegel', { b: 3, h: 16, t: 3, u: s * u, v, n, rz: -s * 30, farbe: '#f1faee', finish: 'matt' }))]),
      ...[-30, 0, 30].map((v) => O('kegel', { b: 2, h: 12, t: 2, v: 20 + v, farbe: '#f1faee', finish: 'matt' })),
    ] },
  // 121 Mow Down – Rasenmäher: rotes Gehäuse, schwarzer Motor mit Zugstartgriff, Schiebebügel nach hinten, grüner Fangkorb, seitlich spritzen Grasbüschel heraus; das Sägeblatt ist das Messer
  121: { farbe: '#d62828', akzent: '#2b9348', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#d62828', deckel: '#e63946', stirn: '#1d1f22', radschutz: '#1d1f22', waffe: '#c0c6cd', traeger: '#1d1f22', reifen: '#1d1f22', felgen: '#f5f5f0', nabe: '#d62828' },
    deko: [
      O('zylinder', { b: 40, h: 22, t: 40, v: 4, farbe: '#2b2d31', finish: 'metall' }),
      O('zylinder', { b: 30, h: 8, t: 30, v: 4, n: 22, farbe: '#d62828' }),
      O('quader', { b: 16, h: 6, t: 6, u: 22, v: -10, n: 10, farbe: '#2b2d31', finish: 'matt' }),
      ...[-1, 1].map((s) => O('zylinder', { b: 6, h: 70, t: 6, u: s * 40, v: 64, n: -13, rx: 50, farbe: '#9aa0a8', finish: 'metall' })),
      O('zylinder', { b: 7, h: 88, t: 7, v: 92, n: 2, rz: 90, farbe: '#1d1f22', finish: 'matt' }),
      HI('quader', { b: 80, h: 34, t: 30, v: 2, farbe: '#2b9348', finish: 'matt' }),
      HI('quader', { b: 70, h: 2, t: 22, v: 2, n: 34, farbe: '#80b918', finish: 'matt' }),
      ...[[-20, 0, 30], [-10, 6, 50], [0, -2, 40], [10, 8, 60], [-28, 10, 20]].map(([u, v, r]) => SE('kegel', { b: 6, h: 20, t: 6, u, v, rx: r - 40, farbe: '#55a630', finish: 'matt' })),
    ] },
  // 122 Windup – Blechspielzeug-Roboter: silberblaues Blech mit roten Streifen und Nieten, rundes Glotzauge-Gesicht vorn, rote Ohrbolzen, großer Aufziehschlüssel hinten; der Hammer schlägt wie ein Spielzeugarm
  122: { farbe: '#8fb3d9', akzent: '#d62828', stil: 'eckig', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#8fb3d9~chrom', deckel: '#a9c6e3~chrom', stirn: '#8fb3d9~chrom', radschutz: '#d62828', waffe: '#d62828', traeger: '#4a6a8a', reifen: '#1d1f22', felgen: '#d62828', nabe: '#8fb3d9' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        VO('zylinder', { b: 26, h: 4, t: 26, u: s * 26, v: 4, farbe: C.weiss, finish: 'glanz' }),
        VO('zylinder', { b: 12, h: 2, t: 12, u: s * 24, v: 4, n: 4, farbe: C.schwarz }),
        SE('zylinder', { b: 22, h: 6, t: 22, u: -10, v: 2, farbe: '#d62828' }),
        SE('kugel', { b: 8, h: 6, t: 8, u: -10, v: 2, n: 6, farbe: '#e0b23a', finish: 'metall' }),
        O('quader', { b: 10, h: 2, t: 130, u: s * 50, v: 0, farbe: '#d62828' }),
        ...[-60, -30, 0, 30, 60].map((v) => O('kugel', { b: 5, h: 3, t: 5, u: s * 60, v, farbe: '#4a6a8a', finish: 'metall' }))]),
      VO('quader', { b: 50, h: 2, t: 8, v: -12, farbe: '#4a6a8a', finish: 'metall' }),
      ...[-18, -6, 6, 18].map((u) => VO('quader', { b: 2, h: 3, t: 8, u, v: -12, farbe: '#1d1f22', finish: 'matt' })),
      HI('zylinder', { b: 10, h: 30, t: 10, v: 2, farbe: '#e0b23a~gold', finish: 'metall' }),
      ...[-1, 1].map((e) => HI('kugel', { b: 8, h: 14, t: 38, v: 2 + e * 21, n: 26, farbe: '#e0b23a~gold', finish: 'metall' })),
    ] },
  // 123 Pincushion – Tomaten-Nadelkissen: dicke rote Tomate mit Segmentfurchen und grünem Blattkelch auf dem Deck, Stecknadeln mit bunten Köpfen stecken schräg drin
  123: { farbe: '#c1121f', akzent: '#2b9348', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#9b2226', deckel: '#c1121f', stirn: '#2b9348', radschutz: '#2b9348', waffe: '#c0c6cd', heckwaffe: '#c0c6cd', traeger: '#1b5e20', zaehne: '#1b5e20', reifen: '#1d0e06', felgen: '#2b9348', nabe: '#9b2226' },
    deko: [
      O('kugel', { b: 96, h: 40, t: 64, v: -2, farbe: '#e5383b' }),
      ...[-30, -10, 10, 30].map((u) => O('kugel', { b: 3, h: 38, t: 64, u, v: -2, n: 1, farbe: '#9b2226', finish: 'matt' })),
      ...[0, 72, 144, 216, 288].map((w) => O('kugel', { b: 10, h: 4, t: 26, u: Math.round(Math.sin(w * Math.PI / 180) * 10), v: -2 + Math.round(Math.cos(w * Math.PI / 180) * 10), n: 38, ry: w, farbe: '#2b9348', finish: 'matt' })),
      O('zylinder', { b: 5, h: 8, t: 5, v: -2, n: 40, farbe: '#1b5e20', finish: 'matt' }),
      ...[[-34, -12, 30, 0, '#ffd60a'], [-18, 16, 20, 30, '#3a86ff'], [22, -16, -25, -20, '#f1faee'], [36, 8, -35, 10, '#ffd60a'], [6, 22, 5, 35, '#3a86ff'], [-6, -24, -10, -35, '#2b9348']].flatMap(([u, v, rz, rx, f]) => [
        O('zylinder', { b: 2, h: 34, t: 2, u, v, n: 8, rz, rx, farbe: '#d5d9de~chrom', finish: 'metall' }),
        O('kugel', { b: 8, h: 8, t: 8, u: u - Math.round(Math.sin(rz * Math.PI / 180) * 17), v: v + Math.round(Math.sin(rx * Math.PI / 180) * Math.cos(rz * Math.PI / 180) * 17),
          n: 25 + Math.round(Math.cos(rz * Math.PI / 180) * Math.cos(rx * Math.PI / 180) * 17) - 4, farbe: f })]),
    ] },
  // 124 Domino – Dominostein: tiefschwarzer Quader, weiße Mittellinie, oben eine Fünf und eine Drei als flache Augen (Oberseite bleibt glatt fürs Aufstehen), an den Flanken je eine Zwei
  124: { farbe: '#141414', akzent: '#f5f5f0', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#141414', deckel: '#1b1b1b', stirn: '#141414', radschutz: '#141414', waffe: '#f5f5f0', traeger: '#141414', zaehne: '#141414', reifen: '#0d0d0d', felgen: '#f5f5f0', nabe: '#141414' },
    deko: [
      O('quader', { b: 120, h: 3, t: 6, v: 0, farbe: '#f5f5f0', finish: 'glanz' }),
      ...[[-30, -60], [30, -60], [0, -38], [-30, -16], [30, -16], [-30, 16], [0, 38], [30, 60]].map(([u, v]) => O('zylinder', { b: 26, h: 3, t: 26, u, v, farbe: '#f5f5f0', finish: 'glanz' })),
      ...[-1, 1].flatMap((s) => [[-30, 6], [30, -6]].map(([u, v]) => SE('zylinder', { b: 16, h: 2, t: 16, u, v, farbe: '#f5f5f0', finish: 'glanz' }))),
    ] },
  // 125 Staple Gun – Bürotacker: matt schwarzer, langer gewölbter Oberarm mit grauer Druckfläche, verchromtes Magazin seitlich, Gelenkbolzen hinten, Klammerstreifen auf dem Deck; die Zange ist das Tackermaul
  125: { farbe: '#1d1f22', akzent: '#9aa0a8', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#2b2d31', deckel: '#3a3d42', stirn: '#1d1f22', radschutz: '#1d1f22', front: '#9aa0a8', waffe: '#1d1f22', traeger: '#9aa0a8', zaehne: '#d5d9de', reifen: '#111214', felgen: '#9aa0a8', nabe: '#1d1f22' },
    deko: [
      O('kugel', { b: 60, h: 26, t: 150, v: 6, farbe: '#1d1f22', finish: 'matt' }),
      O('kugel', { b: 40, h: 6, t: 44, v: 40, n: 20, farbe: '#8d939b', finish: 'matt' }),
      O('zylinder', { b: 18, h: 84, t: 18, v: 70, n: -33, rz: 90, farbe: '#b8bec6~chrom', finish: 'metall' }),
      ...[-1, 1].map((s) => O('quader', { b: 6, h: 10, t: 120, u: s * 34, v: 6, farbe: '#d5d9de~chrom', finish: 'metall' })),
      ...[-56, -50, -44, -38].map((u) => O('quader', { b: 4, h: 3, t: 40, u, v: -30, farbe: '#d5d9de~chrom', finish: 'metall' })),
    ] },
  // 126 Ricochet – Billardtisch: grüner Filz als Deck, Holzbande als Wände, schwarze Taschen an den Ecken, bunte Kugeln im Dreieck, ein Queue längs; der Balkenrotor ist das Holz
  126: { farbe: '#6b3a1e', akzent: '#0a7a3d', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#6b3a1e', deckel: '#0a7a3d', stirn: '#6b3a1e', radschutz: '#4a2512', waffe: '#c49a6c', traeger: '#4a2512', reifen: '#1d0e06', felgen: '#e0b23a', nabe: '#4a2512' },
    deko: [
      ...[-1, 1].flatMap((s) => [-1, 1].map((e) => O('zylinder', { b: 12, h: 1, t: 12, u: s * 56, v: 50 + e * 27, farbe: '#0d0d0d', finish: 'matt' }))),
      ...[[0, 42, '#ffd60a'], [-6, 51, '#3a86ff'], [6, 51, '#d00000'], [-12, 60, '#7b2cbf'], [0, 60, '#141414'], [12, 60, '#f77f00']].map(([u, v, f]) => O('kugel', { b: 11, h: 11, t: 11, u: u + 20, v, n: -1, farbe: f })),
      O('kugel', { b: 11, h: 11, t: 11, u: -26, v: 50, n: -1, farbe: '#f5f5f0' }),
      O('zylinder', { b: 4, h: 84, t: 4, u: -18, v: 36, n: -40, rz: 90, ry: 8, farbe: '#c49a6c' }),
      O('zylinder', { b: 4, h: 6, t: 4, u: 26, v: 30, n: -1, rz: 90, ry: 8, farbe: '#3a86ff' }),
    ] },
  // 127 Summit – Bergsteiger: Signalorange, an den Flanken ein grauer Gipfelgrat mit Schneekappen, hinten der Rucksack mit Isomatte, auf dem Deck eine Seilrolle und Karabiner; der Hammer ist der Eispickel
  127: { farbe: '#f77f00', akzent: '#3a86ff', stil: 'eckig', keil: 0, rad: 1, felge: 1, wf: 2,
    teile: { waende: '#f77f00', deckel: '#f5f5f0', stirn: '#f77f00', radschutz: '#495057', waffe: '#6c757d', traeger: '#3a86ff', reifen: '#1d1f22', felgen: '#3a86ff', nabe: '#f77f00' },
    deko: [
      ...[-1, 1].flatMap((s) => [[-46, 30, 34], [-6, 44, 40], [36, 28, 32]].flatMap(([v, h, b]) => [
        O('pyramide', { b: 30, h, t: b, u: s * 46, v, farbe: '#6c757d', finish: 'matt' }),
        O('pyramide', { b: 12, h: Math.round(h * 0.4), t: Math.round(b * 0.4), u: s * 46, v, n: Math.round(h * 0.6), farbe: '#f5f5f0', finish: 'matt' })])),
      HI('quader', { b: 70, h: 26, t: 34, v: 6, farbe: '#3a86ff', finish: 'matt' }),
      HI('zylinder', { b: 18, h: 78, t: 18, v: 32, n: -26, rz: 90, farbe: '#80b918', finish: 'matt' }),
    ] },
  // 128 Escargot – Weinbergschnecke: hellbrauner Schneckenkörper als Rumpf, hinten das große Spiralhaus in Karamell mit dunklen Windungen auf beiden Seiten, vorn zwei Fühler mit Augen, glänzende Schleimspur am Heck
  128: { farbe: '#a68a64', akzent: '#6f4518', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#8a826e', deckel: '#9c9481', stirn: '#a68a64', radschutz: '#8c7354', waffe: '#c0c6cd', traeger: '#8c7354', reifen: '#3b2a1a', felgen: '#d4a373', nabe: '#6f4518' },
    deko: [
      O('zylinder', { b: 76, h: 42, t: 76, v: 44, n: 17, rz: 90, farbe: '#c68b4e', finish: 'glanz' }),
      ...[-1, 1].flatMap((s) => [
        ...[[62, 44, 38], [44, 40, 41], [28, 45, 44]].map(([d, v, h]) => O('ring', { b: d, h: 4, t: d, u: s * 21, v, n: h - 2, rz: 90, farbe: '#6f4518', finish: 'matt' })),
        O('kugel', { b: 4, h: 10, t: 10, u: s * 21, v: 42, n: 40, farbe: '#6f4518', finish: 'matt' }),
        O('zylinder', { b: 6, h: 46, t: 6, u: s * 40, v: -50, n: -2, rx: -15, rz: -s * 15, farbe: '#9c9481', finish: 'matt' }),
        O('kugel', { b: 12, h: 12, t: 12, u: s * 46, v: -56, n: 37, farbe: '#9c9481', finish: 'matt' }),
        O('kugel', { b: 6, h: 6, t: 4, u: s * 46, v: -62, n: 40, farbe: C.schwarz }),
        VO('kegel', { b: 4, h: 10, t: 4, u: s * 30, v: -6, rx: 90, farbe: '#9c9481', finish: 'matt' })]),
      HI('quader', { b: 50, h: 2, t: 6, v: -12, farbe: '#cfe8c9', finish: 'glanz' }),
    ] },
  // 129 Jukebox – Musikbox: hinten auf dem Deck das hohe Gehäuse mit Rundbogen und Leuchtbögen in Orange, Gelb und Pink, Lautsprechergitter, davor eine Schallplatte; Chromrumpf, die Walze in Kirschrot
  129: { farbe: '#c0c6cd', akzent: '#ff006e', stil: 'eckig', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#c0c6cd~chrom', deckel: '#6a040f', stirn: '#c0c6cd~chrom', radschutz: '#6a040f', waffe: '#d00000', traeger: '#c0c6cd', zaehne: '#c0c6cd', reifen: '#1d1f22', felgen: '#c0c6cd', nabe: '#6a040f' },
    deko: [
      O('quader', { b: 84, h: 40, t: 30, v: 40, farbe: '#6a040f' }),
      O('zylinder', { b: 84, h: 30, t: 84, v: 40, n: 25, rx: 90, farbe: '#3a0a0f' }),
      ...[[94, '#ff7b00'], [80, '#ffd60a'], [66, '#ff006e']].map(([d, f], i) => O('ring', { b: d, h: 4, t: d, v: 23 - i, n: 38, rx: 90, farbe: f })),
      ...[-24, -12, 0, 12, 24].map((u) => O('quader', { b: 3, h: 26, t: 2, u, v: 24, n: 4, farbe: '#c0c6cd~chrom', finish: 'metall' })),
      O('zylinder', { b: 44, h: 2, t: 44, v: -20, farbe: '#141414' }),
      O('zylinder', { b: 14, h: 1, t: 14, v: -20, n: 2, farbe: '#ff006e' }),
    ] },
  // 131 Salto Mortale – Stuntfahrer: die Schaufel ist die Sprungrampe mit gelb-schwarzer Warnkante, darauf ein brennender Reifen zum Durchspringen; weißer Stunthelm mit rotem Streifen und blauem Visier dahinter, Flammen an den Flanken
  131: { farbe: '#f5f5f0', akzent: '#d62828', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#1d3557', deckel: '#f5f5f0', stirn: '#1d3557', radschutz: '#d62828', front: '#d62828', waffe: '#f5f5f0', reifen: '#1d1f22', felgen: '#d62828', nabe: '#1d3557' },
    deko: [
      ...[-50, -30, -10, 10, 30, 50].map((u, i) => AW('quader', { b: 20, h: 1, t: 10, u, v: -104, n: 2, farbe: i % 2 ? '#1d1f22' : '#ffd60a', finish: 'matt' })),
      AW('ring', { b: 64, h: 5, t: 64, v: -78, n: 30, rx: 90, farbe: '#ff7b00' }),
      ...[-24, -10, 0, 12, 24].map((u, i) => AW('kegel', { b: 10, h: 14 + (i % 2) * 6, t: 8, u, v: -78, n: 58 - Math.abs(u) / 2.2, farbe: i % 2 ? '#ffd60a' : '#ff4800' })),
      AW('halbkugel', { b: 44, h: 26, t: 44, v: -26, n: 2, farbe: '#f5f5f0' }),
      AW('quader', { b: 8, h: 2, t: 44, v: -26, n: 26, farbe: '#d62828' }),
      AW('kugel', { b: 30, h: 10, t: 8, v: -46, n: 10, farbe: '#3a86ff~chrom' }),
      ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => SE('kegel', { b: 10, h: 26 - i * 6, t: 8, u: 10 - i * 12, v: 0, rx: 65, farbe: ['#ff4800', '#ff7b00', '#ffd60a'][i] }))),
    ] },
  // 132 Barbiere – Barbier: weißer Kittel-Rumpf, hinten die rot-weiß-blaue Barbierstange mit Chromkappen, vorn ein schwarzer Zwirbelbart, auf dem Deck ein aufgeklapptes Rasiermesser und ein Rasierpinsel
  132: { farbe: '#f5f5f0', akzent: '#d62828', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#f5f5f0', deckel: '#e9ecef', stirn: '#1d3557', radschutz: '#1d3557', waffe: '#d5d9de', traeger: '#1d3557', reifen: '#1d1f22', felgen: '#d62828', nabe: '#1d3557' },
    deko: [
      ...[0, 1, 2, 3, 4, 5].map((i) => O('zylinder', { b: 18, h: 10, t: 18, u: -42, v: 30, n: i * 10, rz: i % 2 ? 6 : -6, farbe: ['#d62828', '#f5f5f0', '#1d3557'][i % 3] })),
      O('kugel', { b: 22, h: 14, t: 22, u: -42, v: 30, n: 60, farbe: '#c0c6cd~chrom', finish: 'metall' }),
      O('zylinder', { b: 24, h: 4, t: 24, u: -42, v: 30, farbe: '#c0c6cd~chrom', finish: 'metall' }),
      ...[-1, 1].flatMap((s) => [
        VO('kugel', { b: 34, h: 8, t: 12, u: s * 30, v: -8, rz: s * 12, farbe: '#1d1f22', finish: 'matt' }),
        VO('kugel', { b: 12, h: 8, t: 12, u: s * 48, v: -2, farbe: '#1d1f22', finish: 'matt' })]),
      O('quader', { b: 8, h: 2, t: 40, u: 34, v: 4, ry: 30, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('quader', { b: 6, h: 4, t: 36, u: 26, v: 34, ry: -10, farbe: '#1d1f22' }),
      O('zylinder', { b: 12, h: 14, t: 12, u: 42, v: 40, farbe: '#8a5a33' }),
      O('kugel', { b: 16, h: 16, t: 16, u: 42, v: 40, n: 12, farbe: '#f5f5f0', finish: 'matt' }),
    ] },
  // 134 Repo Man – Abschleppwagen: feuerrot, vorn die Fahrerkabine mit dunkler Scheibe und Chromgrill, hinten der gelbe Kranarm mit Seil und Haken, gelb-schwarze Warnstreifen am Heck
  134: { farbe: '#c1121f', akzent: '#ffd60a', stil: 'eckig', keil: 0, rad: 3, felge: 4,
    teile: { waende: '#c1121f', deckel: '#9b2226', stirn: '#c1121f', radschutz: '#1d1f22', waffe: '#9aa0a8', traeger: '#1d1f22', zaehne: '#1d1f22', reifen: '#1d1f22', felgen: '#c0c6cd', nabe: '#c1121f' },
    deko: [
      O('quader', { b: 100, h: 32, t: 42, v: -38, farbe: '#c1121f' }),
      O('quader', { b: 90, h: 14, t: 2, v: -60, n: 14, farbe: '#1d3557~chrom' }),
      ...[-1, 1].map((s) => O('quader', { b: 2, h: 12, t: 30, u: s * 51, v: -36, n: 15, farbe: '#1d3557~chrom' })),
      O('quader', { b: 70, h: 3, t: 4, v: -40, n: 32, farbe: '#ffd60a' }),
      O('quader', { b: 30, h: 22, t: 30, v: 26, farbe: '#ffd60a' }),
      O('quader', { b: 12, h: 80, t: 12, v: 44, n: 8, rx: 50, farbe: '#ffd60a' }),
      O('zylinder', { b: 2, h: 28, t: 2, v: 74, n: 34, farbe: '#1d1f22', finish: 'metall' }),
      O('ring', { b: 14, h: 3, t: 14, v: 74, n: 26, rx: 90, farbe: '#c0c6cd~chrom', finish: 'metall' }),
      ...[-45, -15, 15, 45].map((u, i) => HI('quader', { b: 30, h: 2, t: 14, u, v: 6, farbe: i % 2 ? '#1d1f22' : '#ffd60a', finish: 'matt' })),
    ] },
  // 135 Steamroller – Straßenwalze: Signalgelb, vorn quer die schwere graue Glattwalze, dahinter die Fahrerkabine mit Dach auf vier Stützen und Lenkrad, schwarzer Auspuff
  135: { farbe: '#ffc300', akzent: '#1d1f22', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#ffc300', deckel: '#ffd60a', stirn: '#1d1f22', radschutz: '#1d1f22', front: '#6c757d', reifen: '#1d1f22', felgen: '#ffc300', nabe: '#1d1f22' },
    deko: [
      O('zylinder', { b: 56, h: 116, t: 56, v: -58, n: -40, rz: 90, farbe: '#6c757d', finish: 'metall' }),
      ...[-1, 1].map((s) => O('zylinder', { b: 30, h: 4, t: 30, u: s * 59, v: -58, n: 0, rz: 90, farbe: '#ffc300' })),
      O('quader', { b: 80, h: 26, t: 60, v: 40, farbe: '#ffc300' }),
      ...[-1, 1].flatMap((s) => [-1, 1].map((e) => O('zylinder', { b: 4, h: 34, t: 4, u: s * 36, v: 40 + e * 26, n: 26, farbe: '#1d1f22' }))),
      O('quader', { b: 86, h: 4, t: 66, v: 40, n: 60, farbe: '#ffc300' }),
      O('zylinder', { b: 18, h: 3, t: 18, v: 22, n: 32, rx: -50, farbe: '#1d1f22' }),
      O('zylinder', { b: 8, h: 50, t: 8, u: -46, v: 82, n: 0, farbe: '#1d1f22', finish: 'metall' }),
    ] },
  // 136 Melonball – Wassermelonenscheibe: die Flanken sind die grün gestreifte Schale, das Deck ist rotes Fruchtfleisch mit weißem Rindenrand und schwarzen Kernen; oben flach fürs Aufstehen
  136: { farbe: '#2b9348', akzent: '#ef233c', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#2b9348', deckel: '#ef233c', stirn: '#1b5e20', radschutz: '#1b5e20', waffe: '#2b9348', traeger: '#1b5e20', reifen: '#10241b', felgen: '#ef233c', nabe: '#1b5e20' },
    deko: [
      ...[-1, 1].flatMap((s) => [O('quader', { b: 6, h: 2, t: 128, u: s * 60, v: 0, farbe: '#f1faee', finish: 'matt' }), O('quader', { b: 120, h: 2, t: 6, u: 0, v: s * 62, farbe: '#f1faee', finish: 'matt' })]),
      ...[[-34, -36], [-8, -44], [22, -30], [32, -6], [-32, 6], [-14, -10], [14, 8], [-30, 34], [4, 38], [32, 30]].map(([u, v], i) => O('kugel', { b: 6, h: 2, t: 10, u, v, ry: i * 37, farbe: '#141414' })),
      ...[-1, 1].flatMap((s) => [-44, -22, 0, 22, 44].map((u) => SE('quader', { b: 8, h: 2, t: 30, u, v: 0, rz: (u / 22) % 2 ? 8 : -8, farbe: '#1b5e20', finish: 'matt' }))),
      ...[-40, -16, 16, 40].map((u) => HI('quader', { b: 8, h: 2, t: 30, u, v: 0, farbe: '#1b5e20', finish: 'matt' })),
    ] },
  // 137 Break Fast – Spiegelei mit zwei Dottern: über das ganze Deck läuft das gewellte Eiweiß mit gebräunter Spitzenkante, darauf zwei glänzende Dotter; Rumpf in Eierschalenbeige
  137: { farbe: '#f2e8cf', akzent: '#ffb703', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#e9dcc0', deckel: '#f2e8cf', stirn: '#ffb703', radschutz: '#d4a373', waffe: '#c0c6cd', heckwaffe: '#c0c6cd', traeger: '#d4a373', reifen: '#2a1a0e', felgen: '#ffb703', nabe: '#d4a373' },
    deko: [
      O('kugel', { b: 116, h: 4, t: 150, v: 0, farbe: '#fffdf5', finish: 'glanz' }),
      ...[[-46, -40, 50], [44, 30, 46], [-40, 44, 40], [40, -44, 44]].map(([u, v, d]) => O('kugel', { b: d, h: 4, t: d, u, v, farbe: '#fffdf5', finish: 'glanz' })),
      ...[[-58, -10], [56, 0], [-30, 70], [24, -72], [-56, 30], [58, -40]].map(([u, v]) => O('kugel', { b: 14, h: 2, t: 10, u, v, n: 1, farbe: '#c68b59', finish: 'matt' })),
      ...[-34, 34].map((v) => O('halbkugel', { b: 38, h: 14, t: 38, v, n: 2, farbe: '#ffb703' })),
      ...[-34, 34].map((v) => O('kugel', { b: 8, h: 3, t: 6, u: -8, v: v - 8, n: 14, farbe: '#ffe066' })),
    ] },
  // 138 Deadline – Schreibmaschine: schwarzer Lack mit Goldlinie, drei versetzte Reihen runder Tasten mit weißen Kappen, Chrom-Leertaste vorn; dahinter die rot-schwarzen Farbbandspulen, hinten die Walze mit Drehknöpfen, eingespanntes Blatt mit Zeilen, Wagenrücklaufhebel links
  138: { farbe: '#1d1f22', akzent: '#e0b23a', stil: 'eckig', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#1d1f22', deckel: '#26282c', stirn: '#1d1f22', radschutz: '#16181b', waffe: '#c0c6cd~chrom', traeger: '#16181b', reifen: '#16181b', felgen: '#c0c6cd', nabe: '#1d1f22' },
    deko: [
      O('quader', { b: 122, h: 3, t: 102, v: -31, n: -1, farbe: '#26282c', finish: 'glanz' }),
      ...[[-58, 0], [-42, 6], [-26, 0]].flatMap(([v, du]) => [-45, -32, -19, -6, 7, 20, 33].flatMap((u) => [
        O('zylinder', { b: 11, h: 6, t: 11, u: u + du, v, farbe: '#3a3d42', finish: 'metall' }),
        O('zylinder', { b: 9, h: 1, t: 9, u: u + du, v, n: 6, farbe: C.weiss, finish: 'glanz' })])),
      O('quader', { b: 60, h: 4, t: 7, v: -73, farbe: '#d5d9de~chrom', finish: 'metall' }),
      SE('quader', { b: 100, h: 2, t: 2, v: 4, farbe: '#e0b23a', finish: 'metall' }),
      ...[-1, 1].flatMap((s) => [
        O('zylinder', { b: 22, h: 4, t: 22, u: s * 34, v: -2, farbe: '#16181b', finish: 'matt' }),
        O('zylinder', { b: 18, h: 2, t: 18, u: s * 34, v: -2, n: 4, farbe: '#d00000', finish: 'matt' }),
        O('zylinder', { b: 5, h: 3, t: 5, u: s * 34, v: -2, n: 6, farbe: '#d5d9de~chrom', finish: 'metall' })]),
      O('halbzylinder', { b: 40, h: 12, t: 12, v: 4, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('zylinder', { b: 16, h: 116, t: 16, v: 34, n: -50, rz: 90, farbe: '#16181b', finish: 'matt' }),
      ...[-1, 1].map((s) => O('zylinder', { b: 14, h: 8, t: 14, u: s * 61, v: 34, n: -3, rz: 90, farbe: '#3a3d42', finish: 'metall' })),
      O('quader', { b: 72, h: 50, t: 1, v: 41, n: 12, farbe: '#fafaf7', finish: 'matt' }),
      ...[28, 34, 40, 46, 52].map((h, i) => O('quader', { b: i === 4 ? 30 : 58 - i * 4, h: 1, t: 1, u: i === 4 ? -13 : -i * 2, v: 40, n: h, farbe: '#16181b', finish: 'matt' })),
      O('quader', { b: 3, h: 3, t: 20, u: -50, v: 26, n: 18, farbe: '#d5d9de~chrom', finish: 'metall' }),
      O('kugel', { b: 6, h: 6, t: 6, u: -50, v: 16, n: 17, farbe: '#d5d9de~chrom', finish: 'metall' }),
    ] },
  // 139 Big Bang – Feuerwerksbatterie: ein Pappkasten voller Raketen auf dem Deck, rote und goldene Hülsen mit Spitzkappen, eine Zündschnur läuft von Rakete zu Rakete bis zum Heck
  139: { farbe: '#9d0208', akzent: '#ffd60a', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#9d0208', deckel: '#370617', stirn: '#ffd60a', radschutz: '#370617', waffe: '#ffd60a', traeger: '#370617', zaehne: '#370617', reifen: '#1d1f22', felgen: '#ffd60a', nabe: '#9d0208' },
    deko: [
      O('quader', { b: 86, h: 14, t: 74, v: 12, farbe: '#c9a66b', finish: 'matt' }),
      ...[-28, 0, 28].flatMap((u, i) => [-12, 12, 36].map((v, j) => [u, v, (i + j) % 2])).flatMap(([u, v, g]) => [
        O('zylinder', { b: 16, h: 30, t: 16, u, v: v - 12 + 12, n: 14, farbe: g ? '#e0b23a~gold' : '#d00000' }),
        O('kegel', { b: 16, h: 14, t: 16, u, v, n: 44, farbe: g ? '#d00000' : '#e0b23a~gold' })]),
      ...[-28, 0, 28].map((u) => O('zylinder', { b: 2, h: 56, t: 2, u: u + 9, v: 12, n: -7, rx: 90, farbe: '#1d1f22', finish: 'matt' })),
      O('zylinder', { b: 2, h: 60, t: 2, v: 50, n: -14, rz: 90, farbe: '#1d1f22', finish: 'matt' }),
      O('kugel', { b: 8, h: 8, t: 8, u: 30, v: 50, n: 13, farbe: '#ffb703' }),
    ] },
  // 133 Crêpe – Crêpes: zwei goldbraun gerollte Crêpes liegen quer auf dem Deck, Schokoladenstreifen darüber, obenauf Bananenscheiben und ein Sahnetupfen; Rumpf in Teigbeige
  133: { farbe: '#e9c46a', akzent: '#5a2d0c', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#d4a373', deckel: '#f4e3b2', stirn: '#5a2d0c', radschutz: '#5a2d0c', front: '#5a2d0c', waffe: '#c0c6cd', traeger: '#5a2d0c', reifen: '#2a1a0e', felgen: '#e9c46a', nabe: '#5a2d0c' },
    deko: [
      ...[-8, 24].flatMap((v) => [
        O('zylinder', { b: 30, h: 110, t: 30, v, n: -40, rz: 90, farbe: '#e0a85a', finish: 'matt' }),
        ...[-1, 1].map((s) => O('ring', { b: 22, h: 2, t: 22, u: s * 55, v, n: 14, rz: 90, farbe: '#a0612a', finish: 'matt' })),
        ...[[-30, 4], [6, -5], [36, 3]].map(([u, dv]) => O('zylinder', { b: 10, h: 1, t: 8, u, v: v + dv, n: 30, farbe: '#a0612a', finish: 'matt' }))]),
      ...[-40, -16, 8, 32].map((u, i) => O('quader', { b: 5, h: 3, t: 60, u, v: 8, n: 29, ry: i % 2 ? 20 : -20, farbe: '#3d1f0a' })),
      ...[-28, -2, 24].map((u) => O('zylinder', { b: 14, h: 3, t: 14, u, v: 24, n: 31, farbe: '#fff3b0', finish: 'matt' })),
      O('kugel', { b: 22, h: 14, t: 22, u: 10, v: -8, n: 28, farbe: '#fffaf0', finish: 'matt' }),
      O('kegel', { b: 10, h: 8, t: 10, u: 10, v: -8, n: 40, farbe: '#fffaf0', finish: 'matt' }),
    ] },
  // 141 Woodpecker – Buntspecht: der ganze Bot ist der Vogel – schwarzes Gefieder, zwei gefaltete Flügel links und rechts vom Hammer mit weißen Schulterflecken und Querbändern, steife Schwanzfedern stützen hinten bis zum Boden, roter Steiß; der Hammer ist Hals und Kopf mit roter Kappe und weißer Wange, die Klinge ist der Schnabel, der hackt
  141: { farbe: '#1d1f22', akzent: '#d62828', stil: 'organisch', keil: 0, rad: 1, felge: 1,
    teile: { waende: '#1d1f22', deckel: '#1d1f22', stirn: '#1d1f22', radschutz: '#1d1f22', heckplatte: '#1d1f22', front: '#2b2d31', waffe: '#1d1f22', zaehne: '#9aa0a8', traeger: '#1d1f22', reifen: '#111214', felgen: '#d62828', nabe: '#1d1f22' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        O('kugel', { b: 56, h: 30, t: 140, u: s * 37, v: 26, farbe: '#16181b' }),
        O('kugel', { b: 48, h: 22, t: 44, u: s * 36, v: -56, farbe: '#16181b' }),
        O('kugel', { b: 30, h: 10, t: 46, u: s * 40, v: -10, n: 20, farbe: '#f5f5f0', finish: 'matt' }),
        ...[[30, 24], [50, 22], [70, 17]].map(([v, n]) => O('kugel', { b: 34, h: 6, t: 8, u: s * 40, v, n, farbe: '#f5f5f0', finish: 'matt' }))]),
      ...[-14, 0, 14].map((u) => O('kugel', { b: 12, h: 6, t: 74, u, v: 118, n: -22, rx: -35, farbe: '#16181b' })),
      HI('kugel', { b: 26, h: 10, t: 16, v: -6, farbe: '#d62828' }),
      AW('kugel', { b: 46, h: 42, t: 50, v: -126, n: -24, farbe: '#16181b', finish: 'matt' }),
      AW('halbkugel', { b: 36, h: 14, t: 38, v: -126, n: -34, rx: 180, farbe: '#d62828' }),
      ...[-1, 1].flatMap((s) => [
        AW('kugel', { b: 3, h: 22, t: 28, u: s * 23, v: -130, n: -22, farbe: '#f5f5f0', finish: 'matt' }),
        AW('kugel', { b: 4, h: 8, t: 8, u: s * 22, v: -138, n: -24, farbe: C.schwarz })]),
    ] },
  // 142 Leapfrog – Frosch: grasgrün mit dunklen Tupfen, auf der Schaufel zwei große Glupschaugen und ein breites Froschmaul; hinten die angewinkelten Sprungbeine, gelbe Bauchseite
  142: { farbe: '#38b000', akzent: '#ffd60a', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#38b000', deckel: '#70e000', stirn: '#ffd60a', radschutz: '#007200', front: '#ffd60a', waffe: '#38b000', reifen: '#10241b', felgen: '#ffd60a', nabe: '#007200' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        AW('kugel', { b: 32, h: 28, t: 32, u: s * 30, v: -24, n: 2, farbe: '#38b000' }),
        AW('kugel', { b: 26, h: 20, t: 18, u: s * 30, v: -34, n: 6, farbe: '#f5f5f0' }),
        AW('kugel', { b: 12, h: 10, t: 6, u: s * 30, v: -42, n: 10, farbe: '#141414' }),
        HI('kugel', { b: 34, h: 16, t: 26, u: s * 40, v: -4, n: -6, rz: s * 20, farbe: '#007200', finish: 'matt' }),
        HI('kugel', { b: 26, h: 10, t: 8, u: s * 58, v: -18, n: 0, farbe: '#ffd60a', finish: 'matt' })]),
      AW('quader', { b: 86, h: 2, t: 3, v: -96, n: 2, farbe: '#9d0208', finish: 'matt' }),
      ...[[-40, -70], [36, -64], [-8, -84], [14, -50], [-30, -54]].map(([u, v]) => AW('zylinder', { b: 10, h: 1, t: 10, u, v, n: 2, farbe: '#007200', finish: 'matt' })),
    ] },
  // 143 Pizza Cutter – Pizzaschneider: auf dem Deck eine ganze Pizza mit Rand, Tomatensoße, Käse, Salami und Basilikum, in Stücke geschnitten; das Sägeblatt ist das Schneiderad mit Holzgriff-Trägern
  143: { farbe: '#c1121f', akzent: '#e9c46a', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#9d0208', deckel: '#f4e3b2', stirn: '#8a5a33', radschutz: '#8a5a33', waffe: '#d5d9de~chrom', traeger: '#8a5a33', reifen: '#1d1f22', felgen: '#e9c46a', nabe: '#8a5a33' },
    deko: [
      O('zylinder', { b: 120, h: 6, t: 120, v: 8, farbe: '#d4a05a', finish: 'matt' }),
      O('zylinder', { b: 104, h: 2, t: 104, v: 8, n: 5, farbe: '#c1121f', finish: 'matt' }),
      ...[[-20, -10], [18, 18], [26, -22], [-30, 26], [0, 4], [-6, -34], [34, 4]].map(([u, v], i) => O('kugel', { b: 22, h: 2, t: 16, u, v: v + 8, n: 7, ry: i * 40, farbe: '#ffe066', finish: 'matt' })),
      ...[[-30, -16], [10, -26], [32, 20], [-12, 26], [16, 6], [-36, 12], [-4, -6]].map(([u, v]) => O('zylinder', { b: 16, h: 2, t: 16, u, v: v + 8, n: 8, farbe: '#9d0208' })),
      ...[[22, -6], [-22, 4], [4, 30]].map(([u, v], i) => O('kugel', { b: 6, h: 2, t: 12, u, v: v + 8, n: 9, ry: 30 + i * 50, farbe: '#2b9348', finish: 'matt' })),
      ...[0, 60, 120].map((w) => O('quader', { b: 1, h: 2, t: 104, v: 8, n: 9, ry: w, farbe: '#8a5a33', finish: 'matt' })),
    ] },
  // 144 Hamster Wheel – Hamsterkäfig: Gitterstäbe an beiden Längsseiten, in der Mitte das große Laufrad mit Speichen auf einem Ständer, unten im Rad ein goldbrauner Hamster; Käfigboden mit Streu
  144: { farbe: '#3a86ff', akzent: '#f4a261', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#3a86ff', deckel: '#f4e3b2', stirn: '#3a86ff', radschutz: '#1d3557', waffe: '#c0c6cd', traeger: '#1d3557', zaehne: '#1d3557', reifen: '#1d1f22', felgen: '#f4a261', nabe: '#1d3557' },
    deko: [
      ...[-1, 1].flatMap((s) => [
        ...[-64, -48, -32, -16, 0, 16, 32, 48, 64].map((v) => O('zylinder', { b: 3, h: 56, t: 3, u: s * 58, v, farbe: '#c0c6cd~chrom', finish: 'metall' })),
        O('zylinder', { b: 4, h: 134, t: 4, u: s * 58, v: 0, n: -11, rx: 90, farbe: '#c0c6cd~chrom', finish: 'metall' }),
        O('quader', { b: 4, h: 50, t: 10, u: s * 16, v: 6, farbe: '#ff006e' })]),
      O('ring', { b: 92, h: 10, t: 92, v: 6, n: 46, rz: 90, farbe: '#ff006e' }),
      ...[45, -45].map((r) => O('quader', { b: 2, h: 86, t: 4, v: 6, n: 7, rx: r, farbe: '#ff006e' })),
      O('zylinder', { b: 6, h: 36, t: 6, v: 6, n: 32, rz: 90, farbe: '#c0c6cd~chrom', finish: 'metall' }),
      O('kugel', { b: 22, h: 20, t: 30, v: 6, n: 7, farbe: '#e9a55a', finish: 'matt' }),
      ...[-1, 1].map((s) => O('kugel', { b: 7, h: 7, t: 4, u: s * 7, v: -2, n: 24, farbe: '#d08a45', finish: 'matt' })),
      ...[[-34, -40], [30, -50], [-30, 50], [34, 44], [-20, -60], [20, 60]].map(([u, v]) => O('kugel', { b: 14, h: 3, t: 10, u, v, farbe: '#e9c46a', finish: 'matt' })),
    ] },
  // 145 Doormat – Fußmatte: Kokosfaser-Deck mit dunklem Rand, quer darauf groß das Wort WELCOME in schwarzen Balkenbuchstaben; Rumpf in Hausbraun
  145: { farbe: '#8a5a33', akzent: '#1d1f22', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#6b4226', deckel: '#c49a6c', stirn: '#4a2512', radschutz: '#4a2512', front: '#4a2512', waffe: '#9aa0a8', traeger: '#4a2512', reifen: '#1d1f22', felgen: '#c49a6c', nabe: '#4a2512' },
    deko: [
      ...[-1, 1].flatMap((s) => [O('quader', { b: 6, h: 2, t: 96, u: s * 66, v: 0, farbe: '#4a2512', finish: 'matt' }), O('quader', { b: 132, h: 2, t: 6, u: 0, v: s * 46, farbe: '#4a2512', finish: 'matt' })]),
      ...(() => {
        const B = { W: [[0, 16, 2, 0], [2, 0, 5, 8], [5, 8, 8, 0], [8, 0, 10, 16]], E: [[0, 0, 0, 16], [0, 16, 9, 16], [0, 8, 7, 8], [0, 0, 9, 0]], L: [[0, 0, 0, 16], [0, 0, 9, 0]], C: [[0, 0, 0, 16], [0, 16, 9, 16], [0, 0, 9, 0]], O: [[0, 0, 0, 16], [0, 16, 10, 16], [10, 16, 10, 0], [10, 0, 0, 0]], M: [[0, 0, 0, 16], [0, 16, 5, 6], [5, 6, 10, 16], [10, 16, 10, 0]] };
        const k = 0.95, x0 = 59, y0 = -8;
        return [...'WELCOME'].flatMap((ch, i) => B[ch].map(([a, b, c, d]) => {
          const ua = x0 - (i * 17 + a) * k, va = y0 + b * k, ub = x0 - (i * 17 + c) * k, vb = y0 + d * k;
          return O('quader', { b: 3, h: 2, t: Math.round(Math.hypot(ub - ua, vb - va)) + 3, u: Math.round((ua + ub) / 2), v: Math.round((va + vb) / 2), ry: Math.round(Math.atan2(ub - ua, vb - va) * 180 / Math.PI), farbe: '#1d1f22', finish: 'matt' });
        }));
      })(),
    ] },
  // 147 Kickcan – Getränkedose: Aluminium-Rumpf, rundum ein rotes Etikett mit weißer Welle, oben der Dosendeckel mit Falzring und Aufreißlasche, flach fürs Aufstehen
  147: { farbe: '#d5d9de', akzent: '#c1121f', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#c1121f', deckel: '#d5d9de~chrom', stirn: '#c1121f', radschutz: '#9aa0a8', waffe: '#d5d9de', traeger: '#9aa0a8', reifen: '#1d1f22', felgen: '#d5d9de', nabe: '#c1121f' },
    deko: [
      O('ring', { b: 118, h: 3, t: 118, v: 0, farbe: '#b8bec6~chrom', finish: 'metall' }),
      O('ring', { b: 26, h: 2, t: 38, u: 0, v: -18, farbe: '#b8bec6~chrom', finish: 'metall' }),
      O('zylinder', { b: 6, h: 2, t: 6, u: 0, v: -4, farbe: '#9aa0a8', finish: 'metall' }),
      O('kugel', { b: 22, h: 1, t: 30, u: 0, v: -42, farbe: '#9aa0a8', finish: 'metall' }),
      ...[-1, 1].flatMap((s) => [-48, -24, 0, 24, 48].map((u, i) => SE('quader', { b: 26, h: 2, t: 5, u, v: i % 2 ? 4 : -4, rx: 0, ry: 0, rz: i % 2 ? 14 : -14, farbe: '#f5f5f0', finish: 'glanz' }))),
      ...[-48, -24, 0, 24, 48].map((u, i) => HI('quader', { b: 26, h: 2, t: 5, u, v: i % 2 ? 4 : -4, farbe: '#f5f5f0', finish: 'glanz' })),
    ] },
  // 149 Pushmi-Pullyu – Lama mit zwei Köpfen: wolliger cremefarbener Rumpf mit bunter Webdecke in der Mitte, vorn links und hinten rechts je ein langer Hals mit Lamakopf, Bananenohren und Augen
  149: { farbe: '#f1e3c8', akzent: '#e63946', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#e9dcc0', deckel: '#f1e3c8', stirn: '#d4a373', radschutz: '#d4a373', waffe: '#c0c6cd', heckwaffe: '#c0c6cd', traeger: '#d4a373', reifen: '#2a1a0e', felgen: '#e63946', nabe: '#d4a373' },
    deko: [
      ...[[-20, -40], [20, -36], [-22, 36], [22, 40], [0, -60], [0, 62]].map(([u, v]) => O('kugel', { b: 34, h: 18, t: 34, u, v, farbe: '#fff8e7', finish: 'matt' })),
      ...[['#e63946', -12], ['#2a9d8f', -4], ['#ffd60a', 4], ['#e63946', 12]].map(([f, v]) => O('quader', { b: 70, h: 3, t: 8, v, n: 1, farbe: f, finish: 'matt' })),
      ...[[-1, -1], [1, 1]].flatMap(([s, e]) => [
        O('zylinder', { b: 16, h: 54, t: 16, u: s * 34, v: e * 72, n: -1, rx: e * 18, farbe: '#fff8e7', finish: 'matt' }),
        O('kugel', { b: 22, h: 20, t: 34, u: s * 34, v: e * 86, n: 42, farbe: '#fff8e7', finish: 'matt' }),
        O('kugel', { b: 12, h: 10, t: 12, u: s * 34, v: e * 100, n: 45, farbe: '#d4a373', finish: 'matt' }),
        ...[-1, 1].flatMap((o) => [
          O('kegel', { b: 6, h: 16, t: 5, u: s * 34 + o * 6, v: e * 80, n: 60, rz: o * 12, farbe: '#fff8e7', finish: 'matt' }),
          O('kugel', { b: 5, h: 5, t: 5, u: s * 34 + o * 11, v: e * 90, n: 52, farbe: '#141414' })])]),
    ] },
  // 146 Bull Moose – Elch: der ganze Bot ist der Elch – dunkelbrauner Rumpf mit Schulterbuckel, vorn der lange Elchkopf mit dicker Hängenase und Bart, darüber zwei mächtige Schaufelgeweihe; vier schlanke Beine mit dunklen Hufen an den Flanken, Stummelschwanz; die Gabel schiebt er wie einen Schneepflug
  146: { farbe: '#4a2c17', akzent: '#d9c3a0', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#4a2c17', deckel: '#5c3a21', stirn: '#3a2212', radschutz: '#3a2212', heckplatte: '#3a2212', front: '#9aa0a8', reifen: '#1d0e06', felgen: '#d9c3a0', nabe: '#3a2212' },
    deko: [
      O('kugel', { b: 112, h: 40, t: 100, v: -36, farbe: '#3a2212', finish: 'matt' }),
      VO('kugel', { b: 56, h: 90, t: 54, v: 30, n: -30, farbe: '#5c3a21', finish: 'matt' }),
      VO('kugel', { b: 46, h: 40, t: 46, v: 20, n: 28, farbe: '#4a2c17', finish: 'matt' }),
      VO('kegel', { b: 10, h: 6, t: 30, v: -10, n: -20, farbe: '#3a2212', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        VO('kugel', { b: 7, h: 5, t: 7, u: s * 10, v: 22, n: 65, farbe: '#1d0e06' }),
        VO('kugel', { b: 8, h: 6, t: 8, u: s * 25, v: 38, n: -3, farbe: '#141414' }),
        VO('kugel', { b: 10, h: 8, t: 22, u: s * 26, v: 58, n: -20, rz: -s * 40, farbe: '#4a2c17', finish: 'matt' }),
        ...glieder([[s * 14, -106, 30], [s * 34, -104, 44], [s * 48, -100, 52]], [9, 8], { farbe: '#d9c3a0', finish: 'matt' }),
        O('kugel', { b: 60, h: 8, t: 46, u: s * 74, v: -100, n: 50, rz: s * 25, farbe: '#d9c3a0', finish: 'matt' }),
        ...[-16, -5, 6, 17].map((d) => { const r = Math.round(25 * Math.sqrt(1 - (d / 24) ** 2)); return O('kegel', { b: 6, h: 16, t: 6, u: s * (74 + Math.round(r * 0.906) + 4), v: -100 + d, n: 50 + Math.round(r * 0.423) - 1, rz: -s * 30, farbe: '#d9c3a0', finish: 'matt' }); }),
        ...[-78, 78].flatMap((v) => [
          O('zylinder', { b: 18, h: 50, t: 18, u: s * 108.5, v, n: -50, farbe: '#3a2212', finish: 'matt' }),
          O('kugel', { b: 22, h: 10, t: 26, u: s * 108.5, v: v - 2, n: -56, farbe: '#141414', finish: 'matt' })])]),
      ...glieder([[0, 99, -8], [0, 106, -18]], [8], { farbe: '#3a2212', finish: 'matt' }),
    ] },
  // 148 Eiserne Jungfrau – eiserne Jungfrau: dunkles Eisen mit Rostspuren; hinten auf dem Deck steht der hohe Eisenkasten mit strengem Gesicht oben, die beiden Türen weit aufgeklappt, innen voller Dornen; die Zange ist das Maul
  148: { farbe: '#3d405b', akzent: '#8a4b2a', stil: 'eckig', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#3d405b', deckel: '#4a4e69', stirn: '#2b2d42', radschutz: '#2b2d42', front: '#4a4e69', waffe: '#3d405b', traeger: '#2b2d42', zaehne: '#c0c6cd', reifen: '#111214', felgen: '#8a4b2a', nabe: '#2b2d42' },
    deko: [
      O('quader', { b: 50, h: 70, t: 30, v: 44, farbe: '#5c6080', finish: 'metall' }),
      O('kugel', { b: 40, h: 26, t: 30, v: 44, n: 58, farbe: '#5c6080', finish: 'metall' }),
      O('quader', { b: 40, h: 56, t: 2, v: 28, n: 4, farbe: '#141414', finish: 'matt' }),
      O('kugel', { b: 24, h: 28, t: 8, v: 29, n: 50, farbe: '#8d93ab', finish: 'metall' }),
      ...[-1, 1].map((s) => O('quader', { b: 7, h: 2, t: 3, u: s * 6, v: 25, n: 67, rz: s * 10, farbe: '#141414', finish: 'matt' })),
      O('quader', { b: 10, h: 2, t: 3, v: 25, n: 57, farbe: '#141414', finish: 'matt' }),
      ...[-1, 1].flatMap((s) => [
        O('zylinder', { b: 5, h: 64, t: 5, u: s * 25, v: 29, farbe: '#2b2d42', finish: 'metall' }),
        O('quader', { b: 25, h: 60, t: 3, u: s * 31, v: 18, ry: s * 60, farbe: '#4a4e69', finish: 'metall' }),
        O('quader', { b: 3, h: 40, t: 3, u: s * 18, v: 29, n: 20, farbe: '#8a4b2a', finish: 'matt' }),
        ...[-6, 5].flatMap((t) => [14, 30, 46].map((h) => O('kegel', { b: 4, h: 12, t: 4, u: Math.round(s * 31 + s * 0.5 * t - s * 0.866 * 7.5), v: Math.round(18 - 0.866 * t - 0.5 * 7.5), n: h - 6, rz: -90, ry: 90 + s * 60, farbe: '#d5d9de~chrom', finish: 'metall' })))]),
    ] },
  // 75 Burnout – Formel-Rennwagen über die ganze Decklänge: schmales Petrol-Monocoque mit spitzer Nase und Startnummer, breiter gelber Frontflügel mit Endplatten, Seitenkästen, gelber Fahrerhelm mit Visier im Halo-Bügel, Airbox, Motorabdeckung, hoher Heckflügel auf zwei Stützen, Auspuff
  75: { farbe: '#00a6a6', akzent: '#ffd60a', stil: 'organisch', keil: 0, rad: 2, felge: 1,
    teile: { waende: '#16181b', deckel: '#1d1f22', stirn: '#16181b', radschutz: '#16181b', waffe: '#16181b', traeger: '#16181b', reifen: '#16181b', felgen: '#ffd60a', nabe: '#00a6a6' },
    deko: [
      O('quader', { b: 122, h: 2, t: 100, v: -31, n: -1, farbe: '#1d1f22', finish: 'matt' }),
      O('quader', { b: 28, h: 9, t: 100, v: 0, farbe: '#00a6a6' }),
      O('kegel', { b: 24, h: 40, t: 10, v: -62, n: -15, rx: -90, farbe: '#00a6a6' }),
      O('zylinder', { b: 15, h: 1, t: 15, v: -40, n: 9, farbe: C.weiss, finish: 'matt' }),
      O('quader', { b: 2, h: 1, t: 9, v: -40, n: 10, farbe: C.schwarz, finish: 'matt' }),
      O('quader', { b: 112, h: 3, t: 14, v: -76, farbe: '#ffd60a' }),
      ...[-1, 1].flatMap((s) => [
        O('quader', { b: 3, h: 12, t: 18, u: s * 56, v: -76, farbe: '#00a6a6' }),
        O('halbzylinder', { b: 22, h: 11, t: 56, u: s * 27, v: 8, farbe: '#00a6a6' }),
        O('quader', { b: 22, h: 1, t: 4, u: s * 27, v: -18, n: 9, farbe: '#ffd60a' }),
        O('quader', { b: 3, h: 28, t: 6, u: s * 16, v: 54, farbe: '#16181b' }),
        O('quader', { b: 3, h: 16, t: 20, u: s * 48, v: 54, n: 16, farbe: '#00a6a6' })]),
      O('kugel', { b: 17, h: 17, t: 18, v: -12, n: 6, farbe: '#ffd60a' }),
      O('quader', { b: 12, h: 4, t: 2, v: -21, n: 13, farbe: '#16181b' }),
      O('zylinder', { b: 3, h: 16, t: 3, v: -27, n: 9, farbe: '#16181b' }),
      O('ring', { b: 26, h: 3, t: 30, v: -12, n: 23, farbe: '#16181b' }),
      O('quader', { b: 14, h: 22, t: 18, v: 6, farbe: '#00a6a6' }),
      O('quader', { b: 18, h: 13, t: 34, v: 32, farbe: '#00a6a6' }),
      O('quader', { b: 96, h: 3, t: 18, v: 54, n: 28, farbe: '#00a6a6' }),
      O('quader', { b: 96, h: 1, t: 5, v: 48, n: 31, farbe: '#ffd60a' }),
      HI('zylinder', { b: 8, h: 8, t: 8, v: 8, farbe: '#4a4f57', finish: 'metall' }),
    ] },
  // 76 Snapdragon – Drache: grasgrün mit orangem Rückenkamm, zusammengefaltete Flügel an den Seiten, gelbe Augen und kleine Hörner; die Zange ist das Maul
  76: { farbe: '#2b9348', akzent: '#f77f00', stil: 'organisch', keil: 0, rad: 2, felge: 4,
    teile: { waende: '#2b9348', deckel: '#3aa655', stirn: '#80b918', radschutz: '#1f6f35', front: '#80b918', waffe: '#2b9348', traeger: '#1f6f35', zaehne: C.weiss, reifen: '#132a13', felgen: '#f77f00', nabe: '#1f6f35' },
    deko: [
      ...[-24, -4, 16, 36, 56].map((v, i) => O('kegel', { b: 14, h: 22 - Math.abs(i - 2) * 3, t: 14, u: 0, v, farbe: '#f77f00' })),
      ...[-1, 1].flatMap((s) => [
        O('quader', { b: 4, h: 50, t: 60, u: s * 58, v: 22, n: -6, rz: -s * 50, farbe: '#55a630' }),
        O('kugel', { b: 14, h: 10, t: 12, u: s * 30, v: -60, farbe: '#ffd60a' }),
        O('quader', { b: 2, h: 3, t: 8, u: s * 30, v: -60, n: 8, farbe: C.schwarz }),
        O('kegel', { b: 9, h: 18, t: 9, u: s * 34, v: -46, rx: 30, rz: -s * 20, farbe: '#f77f00' })]),
    ] },
  // 91 Tuxedo – Pinguin im Frack: schwarz mit weißer Hemdbrust und roter Fliege am Heck, Frackschöße; die Flipperschaufel ist der orange Schnabel mit Augen dahinter
  91: { farbe: '#16181b', akzent: '#ff9f1c', stil: 'organisch', keil: 0, rad: 3, felge: 1,
    teile: { waende: '#16181b', deckel: '#16181b', stirn: '#16181b', radschutz: '#202226', front: '#ff9f1c', waffe: '#ff9f1c', reifen: '#16181b', felgen: '#f5f5f0', nabe: '#ff9f1c' },
    deko: [
      ...[-1, 1].flatMap((s) => [AW('kugel', { b: 18, h: 6, t: 16, u: s * 26, v: -12, n: 2, farbe: C.weiss }), AW('kugel', { b: 8, h: 4, t: 8, u: s * 26, v: -14, n: 6, farbe: C.schwarz })]),
      AW('quader', { b: 100, h: 2, t: 3, u: 0, v: -70, n: 2, farbe: '#e07f0e', finish: 'matt' }),
      HI('quader', { b: 46, h: 2, t: 30, v: 0, farbe: C.weiss, finish: 'matt' }),
      ...[-4, -12].map((v) => HI('kugel', { b: 4, h: 3, t: 4, v, n: 2, farbe: C.schwarz })),
      ...[-1, 1].map((s) => HI('pyramide', { b: 10, h: 4, t: 10, u: s * 6, v: 9, n: 2, rz: s * 90, farbe: '#c1121f' })),
      ...[-1, 1].map((s) => HI('quader', { b: 16, h: 4, t: 26, u: s * 36, v: -4, rx: 25, farbe: '#16181b' })),
    ] },
};
