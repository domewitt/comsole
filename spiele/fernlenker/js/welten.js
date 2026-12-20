// Die fünf Welten im Haus (Garten, Wohnzimmer, Küche, Spielzimmer, Badezimmer) mit je fünf Strecken und fünf Gegenständen.
// Die Strecken sind wie mit einer Schildkröte gezeichnet: ein Befehl nach dem anderen, ohne Bilddateien.
//   ['g', L]       Gerade der Länge L
//   ['k', grad, r] Kurve mit Radius r (positiv = links)
//   ['s', L, H]    Schanze: steigt auf H und bricht am Ende ab (Sprung)
//   ['h', L, H]    Hügel: rauf und wieder runter, ohne Abbruch
//   ['p', L, H]    Auffahrt oder Abfahrt auf die Höhe H, danach bleibt es dort (steile Abfahrt = Sprung nach unten)
//   ['T']          Tunnel an/aus · ['K'] Kistenreihe · ['B'] Turbo-Feld
// Was am Ende nicht ganz zusammenpasst, wird gleichmäßig über die Strecke verteilt, so schließt sich jeder Rundkurs.
// Diese Datei braucht kein three.js (so lässt sie sich auch ohne Browser prüfen).

const RAD = Math.PI / 180;

// Erst messen, dann die Geraden so verlängern oder kürzen, dass die Runde genau zusammenpasst
// (kleinste Änderung, keine Gerade kürzer als 4). Kurven, Schanzen und Hügel bleiben, wie sie sind.
export function zeichne(befehle, schritt = 3) {
  let b = befehle.map((x) => [...x]);
  for (let runde = 0; runde < 12; runde++) {
    const r = roh(b, schritt);
    if (r.fehler < 0.05) break;
    // Richtung jeder Geraden
    let w = 0; const g = [];
    for (const [k, x] of b.entries()) {
      if (x[0] === 'k') { // weite Kurven dürfen auch ihren Radius ändern: Das verschiebt quer zu den Geraden
        const t = x[1] * RAD, sg = Math.sign(t);
        if (Math.abs(x[1]) >= 90 && x[2] > 12.01) {
          const lx = Math.sin(Math.abs(t)), lz = sg * (1 - Math.cos(t));
          g.push([k, lx * Math.cos(w) - lz * Math.sin(w), lx * Math.sin(w) + lz * Math.cos(w), true]);
        }
        w += t;
      } else if ((x[0] === 'g' && x[1] > 4.01) || ((x[0] === 's' || x[0] === 'h') && x[1] > 14.01)) g.push([k, Math.cos(w), Math.sin(w)]); }
    if (g.length < 2) break;
    // δ = Dᵀ (D Dᵀ)⁻¹ e  mit e = nötige Verschiebung
    let a = 0, bb = 0, c = 0; for (const [, dx, dz] of g) { a += dx * dx; bb += dx * dz; c += dz * dz; }
    const det = a * c - bb * bb; if (Math.abs(det) < 1e-6) break;
    const [ex, ez] = [-r.ex, -r.ez], u = (c * ex - bb * ez) / det, v = (a * ez - bb * ex) / det;
    for (const [k, dx, dz, radius] of g) {
      if (radius) b[k][2] = Math.max(12, b[k][2] + dx * u + dz * v);
      else b[k][1] = Math.max(b[k][0] === 'g' ? 4 : 14, b[k][1] + dx * u + dz * v);
    }
  }
  return roh(b, schritt);
}
function roh(befehle, schritt) {
  let x = 0, z = 0, w = 0, basis = 0, s = 0, tunnel = false, tunnelAb = 0;
  const pkt = [[x, z, 0, 0]], marken = { kisten: [], turbos: [], tunnel: [] };
  const weiter = (d, dw, hoehe) => { // d Länge, dw Drehung gesamt, hoehe(t) für t in 0..1 (zusätzlich zur Basis)
    const n = Math.max(1, Math.round(d / schritt));
    for (let k = 1; k <= n; k++) {
      w += dw / n;
      x += Math.cos(w - dw / n / 2) * (d / n); z += Math.sin(w - dw / n / 2) * (d / n); s += d / n;
      pkt.push([x, z, basis + hoehe(k / n), s]);
    }
  };
  for (const b of befehle) {
    const [art, a, c] = b;
    if (art === 'g') weiter(a, 0, () => 0);
    else if (art === 'k') weiter(Math.abs(a) * RAD * c, a * RAD, () => 0);
    else if (art === 's') weiter(a, 0, (t) => (t < 0.78 ? c * Math.sin((t / 0.78) * Math.PI / 2) : t < 0.86 ? c : 0));
    else if (art === 'h') weiter(a, 0, (t) => c * 0.5 * (1 - Math.cos(t * Math.PI * 2)));
    else if (art === 'p') { const von = basis; weiter(a, 0, (t) => (von - basis) + (c - von) * (0.5 - 0.5 * Math.cos(t * Math.PI))); basis = c; }
    else if (art === 'T') { if (tunnel) marken.tunnel.push([tunnelAb, s]); else tunnelAb = s; tunnel = !tunnel; }
    else if (art === 'K') marken.kisten.push(s);
    else if (art === 'B') marken.turbos.push(s);
  }
  // Zusammenschließen: Fehler am Ende anteilig über den Weg verteilen
  const L = s, [ex, ez] = [-x, -z];
  const punkte = pkt.slice(0, -1).map(([px, pz, h, ps]) => [px + ex * (ps / L), pz + ez * (ps / L), h]);
  const anteil = (v) => v / L;
  return {
    punkte, fehler: Math.hypot(ex, ez), ex: x, ez: z, drehung: Math.round(w / RAD),
    kisten: marken.kisten.map(anteil), turbos: marken.turbos.map((v) => [anteil(v), 0]), tunnel: marken.tunnel.map(([a, b]) => [anteil(a), anteil(b)]),
  };
}

const oval = (gerade, r, extra = {}) => ({
  befehle: [['g', gerade / 2], ['K'], ['g', 4], ['k', 180, r], ['g', gerade * 0.3], ['B'], ['g', gerade * 0.2], ['K'], ['g', gerade * 0.5], ['k', 180, r], ['g', gerade * 0.15], ['B'], ['g', gerade * 0.35 - 4]], ...extra,
});

// ---------- Die Welten ----------
export const WELTEN = [
  { id: 'garten', name: 'Garten', text: 'Draußen im Gras: Bretterbahn, Blumentöpfe, Teich und Maulwürfe', farbe: '#5aa83a',
    items: ['schlauch', 'zapfen', 'hummel', 'zwerg', 'matsch'] },
  { id: 'wohnzimmer', name: 'Wohnzimmer', text: 'Auf dem Teppich: Bücher als Bande, Couchtisch, Sessel und Fernseher', farbe: '#c77a3a',
    items: ['batterie', 'dartpfeil', 'fernbedienung', 'murmeln', 'kissen'] },
  { id: 'kueche', name: 'Küche', text: 'Fliesenboden, Dosen als Bande, rauf auf die Spüle und rein in den Kühlschrank', farbe: '#e0b23a',
    items: ['espresso', 'erbsen', 'korken', 'banane', 'honig'] },
  { id: 'spielzimmer', name: 'Spielzimmer', text: 'Puzzlematte, Bauklötze, Murmelbahn und Bällebad', farbe: '#3a8ce0',
    items: ['aufzieher', 'flummi', 'spielrakete', 'baustein', 'feder'] },
  { id: 'bad', name: 'Badezimmer', text: 'Nasse Fliesen: rutschig! Handtücher als Bande, Schaum und Seife', farbe: '#3ac4c9',
    items: ['brause', 'ente', 'foehn', 'seife', 'schaum'] },
];

// Strecken je Welt: Oval, Sprünge, Rennstrecke, Acht, Sonderstrecke (so ausgesucht am 20.12.2026)
// mitte: großer Gegenstand im Innenfeld · kreuz: was an der Brücke der Acht steht · ueber: Abweichungen vom Zimmer-Thema
const ROH = {
  garten: [
    { id: 'teichoval', name: 'Teich-Oval', text: 'Gehwegplatten rund um den Gartenteich: zwei Geraden, zwei Kehren', breite: 11, mitte: 'teich', ...oval(92, 26) },
    { id: 'maulwurf', name: 'Maulwurfshügel', text: 'Fünf Schanzen über Erdhaufen und ein Tonröhren-Tunnel', breite: 10,
      befehle: [['g', 14], ['B'], ['s', 20, 2.4], ['g', 6], ['k', 120, 16], ['k', -90, 14], ['K'], ['s', 22, 2.4], ['g', 4], ['k', 150, 14], ['g', 8], ['T'], ['g', 18], ['T'], ['k', -60, 16], ['k', 120, 15], ['s', 20, 2.6], ['g', 4], ['k', 90, 16], ['K'], ['k', -40, 16], ['k', 70, 18], ['g', 10], ['B'], ['g', 16]] },
    { id: 'kraeuterspirale', name: 'Kräuterspirale', text: 'Die Steinspirale hoch, oben um den Rosmarin und wieder runter', breite: 10, sockel: 'stein', mitte: 'spirale',
      befehle: [['g', 30], ['K'], ['g', 10], ['k', 90, 16], ['p', 20, 2.2], ['k', 90, 15], ['g', 8], ['p', 14, 4.2], ['k', 180, 13], ['g', 10], ['p', 18, 1.6], ['k', -180, 14], ['B'], ['p', 14, 0], ['k', 90, 22], ['T'], ['g', 24], ['T'], ['K'], ['g', 22], ['k', 90, 18], ['g', 14], ['k', -80, 14], ['k', 80, 14], ['g', 10], ['B'], ['g', 24]] },
    { id: 'schlauchacht', name: 'Schlauch-Acht', text: 'Eine Acht, die Brücke führt über die Schlauchrolle', breite: 10, kreuz: 'schlauchrolle',
      befehle: [['g', 10], ['g', 66], ['g', 6], ['K'], ['k', -90, 22], ['k', 40, 16], ['k', -80, 16], ['g', 10], ['k', -140, 22], ['g', 8], ['B'], ['g', 40], ['K'], ['k', 100, 20], ['k', -50, 14], ['k', 100, 16], ['g', 8], ['k', 120, 22], ['g', 6]] },
    { id: 'seerosenteich', name: 'Seerosenteich', text: 'Auf Brettern über den Teich, von Seerosenblatt zu Seerosenblatt: nass und rutschig', breite: 10, grip: 0.86, teich: true,
      ueber: { fahrbahn: 'bretter', boden: 'teichboden', maehen: false },
      befehle: [['g', 14], ['K'], ['g', 6], ['k', 60, 13], ['k', -120, 13], ['k', 120, 13], ['k', -60, 13], ['g', 6], ['k', 120, 16], ['k', -60, 13], ['k', 120, 16], ['g', 8], ['B'], ['s', 20, 2.2], ['g', 6], ['k', -60, 13], ['k', 120, 13], ['k', -120, 13], ['k', 60, 13], ['K'], ['g', 6], ['k', 90, 16], ['k', -60, 14], ['k', 150, 18], ['B'], ['g', 14]] },
  ],
  wohnzimmer: [
    { id: 'couchtischoval', name: 'Couchtisch-Oval', text: 'Rund um den Couchtisch: zwei Geraden, zwei Kehren', breite: 11, mitte: 'couchtisch', ...oval(100, 24) },
    { id: 'zeitschriften', name: 'Zeitschriften-Rampen', text: 'Viele kleine Sprünge über Zeitschriftenstapel', breite: 10,
      befehle: [['g', 10], ['B'], ['s', 14, 1.6], ['g', 3], ['s', 14, 1.8], ['k', 90, 16], ['k', -90, 14], ['k', 150, 14], ['K'], ['s', 14, 1.7], ['g', 3], ['s', 14, 1.7], ['k', 60, 18], ['T'], ['g', 18], ['T'], ['k', -70, 15], ['k', 130, 15], ['s', 14, 1.9], ['g', 3], ['s', 14, 2], ['K'], ['k', 50, 16], ['k', -40, 16], ['k', 80, 18], ['g', 8], ['B'], ['g', 14]] },
    { id: 'kabelsalat', name: 'Kabelsalat', text: 'Lauter Kurven, immer am Ladekabel entlang', breite: 10, kabel: true,
      befehle: [['g', 24], ['K'], ['g', 6], ['k', 70, 16], ['k', -110, 13], ['k', 150, 13], ['g', 6], ['k', -70, 14], ['k', -60, 14], ['k', 170, 13], ['g', 10], ['B'], ['g', 6], ['k', 50, 18], ['T'], ['g', 18], ['T'], ['k', -90, 14], ['k', 160, 13], ['K'], ['g', 10], ['k', -50, 15], ['k', 100, 15], ['k', -30, 16], ['k', 70, 18], ['g', 8], ['B'], ['g', 18]] },
    { id: 'sesselacht', name: 'Sessel-Acht', text: 'Eine Acht: einmal übers Sitzpolster, einmal unter dem Sessel durch', breite: 10, kreuz: 'sessel', sockel: 'sofa',
      befehle: [['g', 8], ['g', 66], ['g', 8], ['K'], ['k', -100, 22], ['k', 50, 15], ['k', -100, 15], ['g', 8], ['k', -120, 22], ['g', 6], ['B'], ['g', 40], ['K'], ['k', 120, 20], ['k', -60, 14], ['T'], ['g', 16], ['T'], ['k', 130, 18], ['k', 80, 22], ['g', 6]] },
    { id: 'fernsehabend', name: 'Fernsehabend', text: 'Licht aus, nur der Fernseher leuchtet: ums Sofa im Dunkeln', breite: 10, nacht: true, mitte: 'fernseher',
      befehle: [['g', 14], ['B'], ['g', 6], ['p', 20, 3], ['k', 90, 16], ['K'], ['k', -60, 14], ['k', 60, 14], ['g', 10], ['k', 120, 14], ['g', 6], ['p', 10, 0], ['k', -80, 14], ['k', 140, 14], ['T'], ['g', 20], ['T'], ['k', 60, 16], ['K'], ['k', -40, 15], ['k', 70, 18], ['B'], ['g', 20]], sockel: 'sofa' },
  ],
  kueche: [
    { id: 'inseloval', name: 'Kücheninsel-Oval', text: 'Rund um die Kücheninsel: zwei Geraden, zwei weite Kehren', breite: 11, mitte: 'kuecheninsel', ...oval(84, 28) },
    { id: 'spuelbecken', name: 'Spülbecken-Sprung', text: 'Rauf auf die Spüle und in einem Satz übers Becken', breite: 10, sockel: 'schrank', mitte: 'spuele',
      befehle: [['g', 12], ['B'], ['g', 6], ['p', 26, 5], ['g', 10], ['p', 4, 0], ['g', 4], ['k', 150, 16], ['k', -60, 14], ['K'], ['g', 4], ['s', 20, 2.4], ['g', 4], ['k', 120, 15], ['k', -80, 14], ['T'], ['g', 16], ['T'], ['k', 140, 15], ['s', 22, 2.8], ['K'], ['k', -40, 15], ['k', 130, 18], ['g', 8], ['B'], ['g', 14]] },
    { id: 'gewuerzregal', name: 'Gewürzregal-Slalom', text: 'Slalom zwischen Gewürzgläsern, dazwischen Vollgas', breite: 10, slalom: 'glas',
      befehle: [['g', 16], ['K'], ['g', 4], ['k', 50, 11], ['k', -100, 11], ['k', 100, 11], ['k', -100, 11], ['k', 50, 11], ['g', 6], ['k', 120, 16], ['k', -60, 13], ['k', 120, 16], ['g', 10], ['B'], ['g', 6], ['k', -50, 11], ['k', 100, 11], ['k', -100, 11], ['k', 100, 11], ['k', -50, 11], ['K'], ['g', 6], ['k', 90, 16], ['k', -90, 14], ['k', 180, 15], ['g', 10], ['B'], ['g', 14]] },
    { id: 'toasteracht', name: 'Toaster-Acht', text: 'Eine Acht, die Brücke liegt auf zwei Toastern', breite: 10, kreuz: 'toaster',
      befehle: [['g', 8], ['g', 66], ['g', 6], ['K'], ['k', -120, 24], ['k', 60, 15], ['k', -120, 15], ['g', 10], ['k', -90, 22], ['g', 20], ['K'], ['g', 12], ['B'], ['k', 110, 20], ['k', -50, 14], ['k', 110, 16], ['g', 8], ['k', 100, 22], ['g', 6]] },
    { id: 'kuehlschrank', name: 'Kühlschrank', text: 'Drinnen im Kühlschrank: eisglatt zwischen Joghurt und Gurken', breite: 10, grip: 0.7, kalt: true,
      ueber: { fahrbahn: 'eis', boden: 'kuehlfach', wand: 'joghurt', nebel: '#dcefff', himmel: ['#eaf6ff', '#c8e2f5'], sonne: { farbe: '#e8f4ff', staerke: 2.6, richtung: [0.2, 1, 0.4] }, glanz: 0.15 },
      befehle: [['g', 26], ['K'], ['g', 10], ['k', 90, 16], ['k', -90, 14], ['k', 90, 14], ['g', 16], ['B'], ['g', 4], ['k', 170, 13], ['g', 12], ['k', -80, 16], ['T'], ['g', 16], ['T'], ['k', 110, 16], ['K'], ['g', 10], ['k', -60, 15], ['k', 130, 18], ['g', 10], ['B'], ['g', 14]] },
  ],
  spielzimmer: [
    { id: 'stadion', name: 'Bauklotz-Stadion', text: 'Das Stadion aus Bauklötzen: zwei Geraden, zwei Kehren, Teddys auf der Tribüne', breite: 11, mitte: 'stadion', ...oval(96, 25) },
    { id: 'trampolin', name: 'Trampolin', text: 'Federnde Hügel schleudern dich hoch hinaus', breite: 10, trampolin: true,
      befehle: [['g', 10], ['B'], ['h', 22, 3.4], ['g', 4], ['k', 120, 16], ['s', 20, 2.3], ['k', -70, 14], ['k', 130, 15], ['K'], ['g', 6], ['T'], ['g', 16], ['T'], ['k', -60, 14], ['k', 150, 14], ['h', 20, 3.6], ['g', 2], ['h', 20, 3.6], ['K'], ['k', -40, 15], ['k', 130, 17], ['g', 6], ['B'], ['g', 14]] },
    { id: 'murmelbahn', name: 'Murmelbahn-Kurs', text: 'In der Rinne der Murmelbahn: Kurve auf Kurve', breite: 10,
      befehle: [['g', 26], ['K'], ['g', 8], ['k', 130, 15], ['g', 6], ['k', -130, 13], ['g', 4], ['k', 160, 13], ['g', 10], ['B'], ['g', 6], ['k', -40, 16], ['k', 80, 16], ['T'], ['g', 18], ['T'], ['k', -70, 14], ['k', -50, 14], ['k', 190, 14], ['K'], ['g', 8], ['k', 60, 16], ['k', -50, 15], ['k', 80, 18], ['g', 8], ['B'], ['g', 14]] },
    { id: 'murmelacht', name: 'Murmel-Acht', text: 'Eine Acht mit einer Brücke aus Bauklötzen', breite: 10, kreuz: 'kloetze',
      befehle: [['g', 8], ['g', 66], ['g', 8], ['K'], ['k', -80, 20], ['k', 60, 14], ['k', -110, 16], ['g', 6], ['k', -140, 22], ['g', 6], ['B'], ['g', 40], ['K'], ['k', 90, 18], ['k', -45, 18], ['k', 90, 18], ['g', 8], ['k', -60, 14], ['k', 195, 20], ['g', 6]] },
    { id: 'baellebad', name: 'Bällebad', text: 'Mitten durchs Bällebad: die Bälle rollen dir vor die Räder', breite: 10, baelle: true, mitte: 'baellebad',
      befehle: [['g', 22], ['K'], ['k', 110, 22], ['g', 10], ['k', -70, 15], ['k', 130, 18], ['B'], ['g', 14], ['k', 80, 16], ['T'], ['g', 18], ['T'], ['k', -90, 15], ['k', 120, 15], ['K'], ['g', 8], ['k', -40, 15], ['k', 120, 20], ['g', 12], ['B'], ['g', 8]] },
  ],
  bad: [
    { id: 'waschbeckenoval', name: 'Waschbecken-Oval', text: 'Rund um den Waschtisch: zwei Geraden, zwei rutschige Kehren', breite: 11, mitte: 'waschtisch', ...oval(86, 24) },
    { id: 'seifenrutsche', name: 'Seifenrutsche', text: 'Schanzen aus Seifenstücken, Tunnel aus Klopapier', breite: 10,
      befehle: [['g', 10], ['B'], ['s', 22, 2.5], ['g', 6], ['k', 130, 18], ['k', -50, 14], ['K'], ['s', 20, 2.4], ['g', 4], ['k', 100, 16], ['T'], ['g', 16], ['T'], ['k', -70, 14], ['k', 160, 14], ['s', 22, 2.8], ['g', 4], ['s', 20, 2.6], ['K'], ['k', -40, 15], ['k', 130, 18], ['g', 8], ['B'], ['g', 14]] },
    { id: 'rundumsklo', name: 'Rund ums Klo', text: 'Enge Kehre ums Klo, dann schnell an der Wand entlang', breite: 10, mitte: 'klo',
      befehle: [['g', 28], ['K'], ['g', 8], ['k', 90, 18], ['g', 8], ['k', 90, 14], ['k', -180, 13], ['k', 90, 14], ['g', 10], ['B'], ['g', 6], ['k', 60, 16], ['k', -60, 14], ['k', 120, 18], ['T'], ['g', 18], ['T'], ['K'], ['k', -50, 15], ['k', 110, 15], ['g', 8], ['k', -45, 16], ['k', 135, 20], ['g', 12], ['B'], ['g', 14]] },
    { id: 'shampooacht', name: 'Shampoo-Acht', text: 'Eine Acht, die Brücke ruht auf Shampooflaschen', breite: 10, kreuz: 'shampoo',
      befehle: [['g', 8], ['g', 66], ['g', 6], ['K'], ['k', -100, 26], ['k', 50, 15], ['k', -110, 18], ['g', 6], ['k', -110, 26], ['g', 8], ['B'], ['g', 26], ['K'], ['k', 120, 22], ['k', -60, 14], ['T'], ['g', 14], ['T'], ['k', 110, 18], ['k', 100, 22], ['g', 6]] },
    { id: 'schaumbad', name: 'Schaumbad', text: 'Durch die Schaumberge neben der vollen Wanne', breite: 10, grip: 0.75, mitte: 'wanne', schaum: true,
      befehle: [['g', 24], ['K'], ['g', 8], ['k', 90, 15], ['h', 20, 2.2], ['k', 60, 15], ['k', -60, 14], ['k', 90, 15], ['h', 22, 2.6], ['g', 6], ['B'], ['k', -50, 14], ['k', 140, 15], ['h', 20, 2.4], ['K'], ['k', -45, 16], ['k', 135, 18], ['h', 22, 2.2], ['B'], ['g', 20]] },
  ],
};

// Acht: Wo sich die Strecke selbst kreuzt, kommt eine Brücke hin (beim ersten Überfahren, 6,5 hoch).
// Oben ist sie ±24 lang flach, die Rampen sind 18 lang: So bleibt die untere Fahrbahn überall frei.
function bruecke(r) {
  const P = r.punkte, N = P.length;
  const L = []; let s = 0; for (let i = 0; i < N; i++) { L.push(s); const a = P[i], b = P[(i + 1) % N]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const ges = s;
  let best = 1e9, bi = 0;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const ds = Math.min(L[j] - L[i], ges - (L[j] - L[i]));
    if (ds < 60) continue;
    const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
    if (d < best) { best = d; bi = i; }
  }
  const mitte = L[bi], oben = 24, rampe = 18;
  for (let i = 0; i < N; i++) {
    let d = Math.abs(L[i] - mitte); d = Math.min(d, ges - d);
    const t = d <= oben ? 1 : d >= oben + rampe ? 0 : 1 - (d - oben) / rampe;
    P[i][2] += 6.5 * t * t * (3 - 2 * t);
  }
}

// Worauf die Strecke liegt: echte Gegenstände statt Deko in der Mitte. tiefe = wie weit der Zimmerboden darunter liegt
const UNTERBAU = {
  teichoval: { art: 'mauer', top: 'steinplatten', tiefe: 3, loch: 'wasser' },
  maulwurf: { art: 'beet', top: 'erde', tiefe: 4 },
  kraeuterspirale: { art: 'mauer', top: 'erde', tiefe: 3 },
  schlauchacht: { art: 'tisch', top: 'latten', tiefe: 14 },
  couchtischoval: { art: 'tisch', top: 'holz', tiefe: 12, loch: 'glas' },
  zeitschriften: { art: 'polster', top: 'sofastoff', tiefe: 9 },
  kabelsalat: { art: 'schrank', top: 'holzdunkel', tiefe: 14 },
  sesselacht: { art: 'polster', top: 'sesselstoff', tiefe: 10 },
  fernsehabend: { art: 'schrank', top: 'holzdunkel', tiefe: 10 },
  inseloval: { art: 'schrank', top: 'arbeitsplatte', tiefe: 16 },
  spuelbecken: { art: 'schrank', top: 'arbeitsplatte', tiefe: 16 },
  gewuerzregal: { art: 'schrank', top: 'arbeitsplatte', tiefe: 16 },
  toasteracht: { art: 'schrank', top: 'arbeitsplatte', tiefe: 16 },
  kuehlschrank: { art: 'regal', top: 'glas', tiefe: 12 },
  stadion: { art: 'tisch', top: 'spieltisch', tiefe: 9 },
  trampolin: { art: 'trampolin', top: 'trampolin', tiefe: 7 },
  murmelbahn: { art: 'tisch', top: 'sperrholz', tiefe: 8 },
  murmelacht: { art: 'tisch', top: 'sperrholz', tiefe: 8 },
  baellebad: { art: 'wanne', top: 'polsterrand', tiefe: 6, loch: 'baelle' },
  waschbeckenoval: { art: 'schrank', top: 'marmor', tiefe: 14, loch: 'becken' },
  seifenrutsche: { art: 'wanne', top: 'keramik', tiefe: 10, loch: 'wasser' },
  rundumsklo: { art: 'matte', top: 'flausch', tiefe: 0.8 },
  shampooacht: { art: 'regal', top: 'glas', tiefe: 14 },
  schaumbad: { art: 'wanne', top: 'keramik', tiefe: 10, loch: 'schaum' },
};
// Diese Mittelstücke ersetzt jetzt der Unterbau (man fährt auf ihnen)
const STATT_MITTE = ['teichoval', 'couchtischoval', 'inseloval', 'baellebad', 'waschbeckenoval', 'schaumbad'];

export const STRECKEN = [];
for (const [wn, welt] of WELTEN.entries()) {
  for (const [k, r] of ROH[welt.id].entries()) {
    const def = { ...r, thema: welt.id, welt: wn, art: ['oval', 'sprung', 'rennen', 'acht', 'sonder'][k] };
    if (r.befehle) Object.assign(def, zeichne(r.befehle));
    if (def.art === 'acht') bruecke(def);
    delete def.befehle;
    if (UNTERBAU[def.id]) def.unterbau = UNTERBAU[def.id];
    if (STATT_MITTE.includes(def.id)) delete def.mitte;
    STRECKEN.push(def);
  }
}
export const weltVon = (nr) => WELTEN[Math.floor(nr / 5)] || WELTEN[0];
