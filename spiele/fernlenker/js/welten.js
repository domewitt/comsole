// Die fünf Welten im Haus (Garten, Wohnzimmer, Küche, Spielzimmer, Badezimmer) mit je fünf Strecken und fünf Gegenständen.
// Die Strecken sind wie mit einer Schildkröte gezeichnet: ein Befehl nach dem anderen, ohne Bilddateien.
//   ['g', L]       Gerade der Länge L
//   ['k', grad, r] Kurve mit Radius r (positiv = links)
//   ['s', L, H]    Schanze: steigt auf H und bricht am Ende ab (Sprung)
//   ['h', L, H]    Hügel: rauf und wieder runter, ohne Abbruch
//   ['p', L, H]    Auffahrt oder Abfahrt auf die Höhe H, danach bleibt es dort (steile Abfahrt = Sprung nach unten)
//   ['r', L, H]    wie 'p', aber gleichmäßig geneigt mit weichem Anfang und Ende: für lange Gefälle, in der Mitte weniger steil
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
      } else if (x[0] === 'w') w += x[1] * RAD; // Schnecken drehen auch (vorher vergessen: Runden mit Schnecken liefen beim Schließen weg)
      else if ((x[0] === 'g' && x[1] > 4.01) || ((x[0] === 's' || x[0] === 'h') && x[1] > 14.01)) g.push([k, Math.cos(w), Math.sin(w)]); }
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
  const pkt = [[x, z, 0, 0]], marken = { kisten: [], turbos: [], tunnel: [], hindernisse: [], schnecken: [], kies: [] };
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
    else if (art === 'r') { const von = basis, e = 0.2, v = 1 / (1 - e); weiter(a, 0, (t) => (c - von) * (t < e ? v * t * t / (2 * e) : t > 1 - e ? 1 - v * (1 - t) * (1 - t) / (2 * e) : v * (t - e / 2))); basis = c; }
    else if (art === 'w') { const von = basis, h = b[3], sg = Math.sign(a); marken.schnecken.push([s + Math.abs(a) * RAD * c, x - Math.sin(w) * c * sg, z + Math.cos(w) * c * sg, c]); weiter(Math.abs(a) * RAD * c, a * RAD, (t) => (von - basis) + (h - von) * (0.5 - 0.5 * Math.cos(t * Math.PI))); basis = h; }
    else if (art === 'O') marken.hindernisse.push([s, a]);
    else if (art === 'T') { if (tunnel) marken.tunnel.push([tunnelAb, s]); else tunnelAb = s; tunnel = !tunnel; }
    else if (art === 'K') marken.kisten.push(s);
    else if (art === 'B') marken.turbos.push(s);
    else if (art === 'Z') marken.kies.push([s, s + a, c || 0]); // Kiesbett statt Bande: ab hier a lang, Seite c (+1 rechts, -1 links, 0 außen an der Kurve)
  }
  // Zusammenschließen: Fehler am Ende anteilig über den Weg verteilen
  const L = s, [ex, ez] = [-x, -z];
  const punkte = pkt.slice(0, -1).map(([px, pz, h, ps]) => [px + ex * (ps / L), pz + ez * (ps / L), h]);
  const anteil = (v) => v / L;
  return {
    punkte, fehler: Math.hypot(ex, ez), ex: x, ez: z, drehung: Math.round(w / RAD), hoeheEnde: basis,
    hindernisse: marken.hindernisse.map(([v, seite]) => [anteil(v), seite]),
    schnecken: marken.schnecken.map(([v, cx, cz, r]) => [cx + ex * (v / L), cz + ez * (v / L), r]),
    kisten: marken.kisten.map(anteil), turbos: marken.turbos.map((v) => [anteil(v), 0]), tunnel: marken.tunnel.map(([a, b]) => [anteil(a), anteil(b)]),
    kies: marken.kies.map(([a, b, seite]) => [anteil(a), anteil(b), seite]),
  };
}

const oval = (gerade, r, extra = {}) => ({
  befehle: [['g', gerade / 2], ['K'], ['g', 4], ['k', 180, r], ['g', gerade * 0.3], ['B'], ['g', gerade * 0.2], ['K'], ['g', gerade * 0.5], ['k', 180, r], ['g', gerade * 0.15], ['B'], ['g', gerade * 0.35 - 4]], ...extra,
});

// ---------- Die Welten ----------
export const WELTEN = [
  { id: 'garten', name: 'Garten', text: 'Draußen im Gras: Bretterbahn, Blumentöpfe, Teich und Maulwürfe', farbe: '#5aa83a',
    items: ['zwerg', 'hummel', 'schneckenhaus', 'schlauch', 'sprenger', 'schirm'] },
  { id: 'wohnzimmer', name: 'Wohnzimmer', text: 'Auf dem Teppich: Bücher als Bande, Couchtisch, Sessel und Fernseher', farbe: '#c77a3a',
    items: ['zwecke', 'dartpfeil', 'wolle', 'batterie', 'fernbedienung', 'kissen'] },
  { id: 'kueche', name: 'Küche', text: 'Fliesenboden, Dosen als Bande, rauf auf die Spüle und rein in den Kühlschrank', farbe: '#e0b23a',
    items: ['banane', 'korken', 'apfel', 'espresso', 'mixer', 'deckel'] },
  { id: 'spielzimmer', name: 'Spielzimmer', text: 'Puzzlematte, Bauklötze, Murmelbahn und Bällebad', farbe: '#3a8ce0',
    items: ['baustein', 'spielrakete', 'flummi', 'aufzieher', 'walkie', 'teddy'] },
  { id: 'bad', name: 'Badezimmer', text: 'Nasse Fliesen: rutschig! Handtücher als Bande, Schaum und Seife', farbe: '#3ac4c9',
    items: ['seife', 'ente', 'badekugel', 'brause', 'foehn', 'schaum'] },
];

// Strecken je Welt: Oval, Sprünge, Rennstrecke, Acht, Sonderstrecke (so ausgesucht am 20.12.2026)
// mitte: großer Gegenstand im Innenfeld · kreuz: was an der Brücke der Acht steht · ueber: Abweichungen vom Zimmer-Thema
const ROH = {
  garten: [
    { id: 'teichoval', name: 'Teich-Oval', text: 'Gehwegplatten rund um den Teich: Holzsteg-Buckel, Blumentopf im Weg, Tunnel durch die Kehre', breite: 11, mitte: 'teich', befehle: [['g', 30], ['O', 1], ['g', 20], ['K'], ['g', 6], ['k', 180, 26], ['g', 8], ['B'], ['h', 22, 1.6], ['g', 6], ['k', -35, 30], ['k', 70, 30], ['k', -35, 30], ['g', 10], ['K'], ['g', 4], ['T'], ['k', 180, 26], ['T'], ['g', 20]] },
    { id: 'maulwurf', name: 'Maulwurfshügel', text: 'Schanzen über Maulwurfshügel und ein Kreisel um den Gartenzwerg: oben springst du über die eigene Bahn', auge: 'gartenzwerg', breite: 10,
      befehle: [['g', 40], ['B'], ['s', 22, 2.4], ['g', 8], ['s', 22, 2.6], ['g', 10], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['g', 10], ['K'], ['s', 20, 2.4], ['g', 6], ['p', 50, 0], ['w', -270, 20, 8.6], ['p', 30, 8.6], ['s', 18, 2.2], ['p', 6, 8.6], ['p', 36, 0], ['g', 10], ['T'], ['g', 20], ['T'], ['g', 6], ['k', -45, 15], ['k', 90, 15], ['k', -45, 15], ['s', 22, 2.5], ['g', 10], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['g', 6], ['K'], ['k', -40, 16], ['k', 80, 16], ['k', -40, 16], ['g', 14], ['B'], ['g', 10], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 16]] },
    { id: 'kraeuterspirale', name: 'Kräuterspirale', text: 'Die Steinspirale hoch: einmal um den Rosmarin herum, über die eigene Bahn und wieder runter', auge: 'spirale', breite: 10, sockel: 'stein',
      befehle: [['g', 36], ['K'], ['g', 10], ['k', -45, 16], ['g', 4], ['k', 135, 15], ['g', 20], ['p', 26, 0], ['w', -360, 22, 8.6], ['p', 42, 8.6], ['p', 36, 0], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['B'], ['g', 10], ['k', -60, 14], ['k', 120, 15], ['k', -60, 14], ['T'], ['g', 20], ['T'], ['k', 90, 14], ['K'], ['g', 10], ['k', -50, 15], ['k', 100, 15], ['k', -50, 15], ['g', 10], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 10]] },
    { id: 'schlauchacht', name: 'Schlauch-Acht', text: 'Eine Acht, die Brücke führt über die Schlauchrolle', breite: 10, kreuz: 'schlauchrolle',
      befehle: [['g', 10], ['g', 70], ['g', 6], ['K'], ['k', -90, 22], ['k', 40, 16], ['k', -80, 16], ['g', 10], ['s', 20, 2.2], ['g', 6], ['k', -60, 18], ['k', -80, 20], ['g', 8], ['B'], ['g', 44], ['K'], ['k', 100, 20], ['k', -50, 14], ['k', 100, 16], ['g', 8], ['O', -1], ['g', 10], ['k', 60, 18], ['k', 60, 22], ['g', 6]] },
    { id: 'seerosenteich', name: 'Seerosenteich', text: 'Auf Brettern über den Teich, eine Schnecke um die Gießkanne: nass und rutschig', auge: 'giesskanne', breite: 10, grip: 0.86, teich: true,
      ueber: { fahrbahn: 'bretter', boden: 'teichboden', maehen: false },
      befehle: [['g', 20], ['K'], ['g', 6], ['k', -60, 13], ['k', 120, 13], ['k', -60, 13], ['g', 10], ['k', 90, 16], ['g', 10], ['p', 26, 0], ['w', -360, 20, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['g', 6], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['B'], ['s', 20, 2.2], ['g', 6], ['k', -60, 13], ['k', 120, 13], ['k', -60, 13], ['K'], ['g', 6], ['O', 1], ['g', 14], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['g', 20], ['k', 90, 18], ['B'], ['g', 14]] },
  ],
  wohnzimmer: [
    { id: 'couchtischoval', name: 'Couchtisch-Oval', text: 'Ein D rund um den Couchtisch: Zeitschriften-Schanze, Bücherstapel im Weg, Tunnel unterm Tisch', breite: 11, mitte: 'couchtisch', befehle: [['g', 34], ['K'], ['g', 6], ['s', 18, 1.6], ['g', 10], ['k', 90, 20], ['p', 34, 0], ['k', 90, 20], ['g', 30], ['B'], ['g', 20], ['O', -1], ['g', 20], ['K'], ['g', 6], ['T'], ['k', 180, 32], ['T'], ['g', 20]] },
    { id: 'zeitschriften', name: 'Zeitschriften-Rampen', text: 'Zeitschriften-Schanzen und ein Kreisel um den Bücherstapel mit Sprung über die eigene Bahn', auge: 'buchstapel', breite: 10,
      befehle: [['g', 36], ['B'], ['s', 14, 1.6], ['g', 3], ['s', 14, 1.8], ['g', 10], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['K'], ['s', 14, 1.7], ['g', 3], ['s', 14, 1.7], ['g', 6], ['p', 50, 0], ['w', -270, 19, 8.6], ['p', 30, 8.6], ['s', 18, 2], ['p', 6, 8.6], ['p', 36, 0], ['g', 6], ['T'], ['g', 18], ['T'], ['s', 14, 1.9], ['g', 3], ['s', 14, 2], ['K'], ['g', 30], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['k', -40, 16], ['k', 80, 16], ['k', -40, 16], ['g', 30], ['B'], ['g', 14], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 30]] },
    { id: 'kabelsalat', name: 'Kabelsalat', text: 'Kurve auf Kurve am Ladekabel entlang, in der Mitte eine Schnecke um das Wollknäuel', auge: 'wollknaeuel', breite: 10, kabel: true,
      befehle: [['g', 30], ['K'], ['g', 6], ['k', -70, 16], ['k', 140, 13], ['k', -70, 16], ['g', 10], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['k', -60, 14], ['k', 120, 14], ['k', -60, 14], ['g', 10], ['B'], ['g', 10], ['p', 26, 0], ['w', -360, 21, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['g', 16], ['k', 90, 16], ['T'], ['g', 18], ['T'], ['k', -70, 14], ['k', 140, 13], ['k', -70, 14], ['K'], ['g', 10], ['k', -90, 16], ['g', 4], ['k', 180, 13], ['k', -40, 16], ['k', 80, 16], ['k', -40, 16], ['g', 8], ['B'], ['g', 18], ['k', 90, 18], ['g', 10]] },
    { id: 'sesselacht', name: 'Sessel-Acht', text: 'Eine Acht: einmal übers Sitzpolster, einmal unter dem Sessel durch', breite: 10, kreuz: 'sessel', sockel: 'sofa',
      befehle: [['g', 8], ['g', 70], ['g', 8], ['K'], ['k', -100, 22], ['k', 50, 15], ['k', -100, 15], ['g', 8], ['s', 16, 1.8], ['g', 6], ['k', -120, 22], ['g', 6], ['B'], ['g', 40], ['K'], ['k', 120, 20], ['k', -60, 14], ['O', 1], ['T'], ['g', 16], ['T'], ['k', 130, 18], ['k', 80, 22], ['g', 6]] },
    { id: 'fernsehabend', name: 'Fernsehabend', text: 'Licht aus: aufs Sofa, eine Schnecke um die Teetasse und zurück vor den Fernseher', auge: 'tasse', breite: 10, nacht: true, mitte: 'fernseher',
      befehle: [['g', 24], ['B'], ['g', 6], ['p', 20, 3], ['g', 16], ['k', 90, 16], ['K'], ['k', -60, 14], ['k', 60, 14], ['g', 10], ['p', 14, 0], ['g', 24], ['p', 26, 0], ['w', -360, 20, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['T'], ['g', 20], ['T'], ['g', 10], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['K'], ['k', -40, 15], ['k', 80, 15], ['k', -40, 15], ['O', -1], ['g', 12], ['B'], ['g', 20], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 10]], sockel: 'sofa' },
  ],
  kueche: [
    { id: 'inseloval', name: 'Kücheninsel-Oval', text: 'Ein Ei rund um die Kücheninsel: Schneidebrett-Buckel und zwei Tassen im Weg', breite: 11, mitte: 'kuecheninsel', befehle: [['g', 24], ['O', 1], ['g', 24], ['K'], ['g', 6], ['k', 170, 22], ['g', 10], ['B'], ['h', 20, 1.4], ['g', 20], ['O', -1], ['g', 10], ['K'], ['g', 4], ['T'], ['k', 190, 32], ['T'], ['g', 16]] },
    { id: 'spuelbecken', name: 'Spülbecken-Sprung', text: 'Rauf auf die Spüle, übers Becken und ein Kreisel um die Zuckerdose mit Sprung oben drüber', auge: 'zucker', breite: 10, sockel: 'schrank', mitte: 'spuele',
      befehle: [['g', 20], ['B'], ['g', 6], ['p', 26, 5], ['g', 10], ['p', 4, 0], ['g', 10], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['K'], ['g', 4], ['s', 20, 2.4], ['g', 6], ['p', 50, 0], ['w', -270, 19, 8.6], ['p', 30, 8.6], ['s', 18, 2.2], ['p', 6, 8.6], ['p', 36, 0], ['g', 10], ['T'], ['g', 16], ['T'], ['s', 22, 2.8], ['g', 6], ['K'], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['k', -40, 15], ['k', 80, 15], ['k', -40, 15], ['g', 8], ['B'], ['g', 14], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 10]] },
    { id: 'gewuerzregal', name: 'Gewürzregal-Slalom', text: 'Slalom zwischen Gewürzgläsern, dann einmal hoch ums Gewürzkarussell', auge: 'glas', breite: 10, slalom: 'glas',
      befehle: [['g', 20], ['K'], ['g', 4], ['k', 50, 11], ['k', -100, 11], ['k', 100, 11], ['k', -100, 11], ['k', 50, 11], ['g', 8], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['g', 10], ['B'], ['g', 6], ['k', -50, 11], ['k', 100, 11], ['k', -100, 11], ['k', 100, 11], ['k', -50, 11], ['K'], ['g', 10], ['p', 26, 0], ['w', -360, 20, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['g', 10], ['O', 1], ['g', 20], ['k', -90, 16], ['g', 4], ['k', 180, 13], ['k', -60, 13], ['k', 120, 16], ['k', -60, 13], ['g', 10], ['B'], ['g', 14], ['k', 90, 16], ['g', 10]] },
    { id: 'toasteracht', name: 'Toaster-Acht', text: 'Eine Acht, die Brücke liegt auf zwei Toastern', breite: 10, kreuz: 'toaster',
      befehle: [['g', 8], ['g', 70], ['g', 6], ['K'], ['k', -120, 24], ['k', 60, 15], ['k', -120, 15], ['g', 10], ['s', 18, 2], ['g', 8], ['k', -90, 22], ['g', 20], ['K'], ['g', 12], ['B'], ['k', 110, 20], ['k', -50, 14], ['O', -1], ['g', 8], ['k', 110, 16], ['g', 8], ['k', 100, 22], ['g', 6]] },
    { id: 'kuehlschrank', name: 'Kühlschrank', text: 'Eisglatt zwischen Joghurt und Gurken, eine Schnecke um den Apfel hoch ins obere Fach', auge: 'apfel', breite: 10, grip: 0.7, kalt: true,
      ueber: { fahrbahn: 'eis', boden: 'kuehlfach', wand: 'joghurt', nebel: '#dcefff', himmel: ['#eaf6ff', '#c8e2f5'], sonne: { farbe: '#e8f4ff', staerke: 2.6, richtung: [0.2, 1, 0.4] }, glanz: 0.15 },
      befehle: [['g', 30], ['K'], ['g', 10], ['k', -45, 16], ['g', 4], ['k', 135, 15], ['k', -90, 14], ['k', 90, 14], ['g', 16], ['B'], ['g', 4], ['p', 26, 0], ['w', -360, 20, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['T'], ['g', 16], ['T'], ['g', 10], ['k', 90, 16], ['K'], ['g', 10], ['O', 1], ['g', 10], ['k', -60, 15], ['k', 120, 18], ['k', -60, 15], ['g', 10], ['B'], ['g', 14], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 10]] },
  ],
  spielzimmer: [
    { id: 'stadion', name: 'Bauklotz-Stadion', text: 'Das eckige Stadion aus Bauklötzen: Schanze, Würfel im Weg, Tunnel durch die Tribüne', breite: 11, mitte: 'stadion', befehle: [['g', 30], ['K'], ['g', 6], ['k', 90, 20], ['g', 20], ['s', 18, 1.8], ['g', 6], ['k', 90, 20], ['g', 24], ['B'], ['g', 26], ['O', 1], ['g', 16], ['k', 90, 20], ['g', 20], ['k', 90, 20], ['g', 4], ['T'], ['g', 14], ['T'], ['g', 10]] },
    { id: 'trampolin', name: 'Trampolin', text: 'Federnde Hügel und ein Kreisel um den Teddy: oben federt es über die eigene Bahn', auge: 'teddy', breite: 10, trampolin: true,
      befehle: [['g', 20], ['B'], ['h', 22, 3.4], ['g', 10], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['s', 20, 2.3], ['g', 6], ['k', -60, 14], ['k', 120, 15], ['k', -60, 14], ['K'], ['g', 6], ['T'], ['g', 16], ['T'], ['g', 6], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['p', 50, 0], ['w', -270, 19, 8.6], ['p', 30, 8.6], ['h', 20, 3], ['p', 6, 8.6], ['p', 36, 0], ['g', 6], ['h', 20, 3.6], ['g', 2], ['h', 20, 3.6], ['K'], ['g', 10], ['k', 90, 17], ['g', 6], ['B'], ['g', 14]] },
    { id: 'murmelbahn', name: 'Murmelbahn-Kurs', text: 'Die Murmelbahn: eine Schnecke um den Kreisel hoch, dann Rinne an Rinne wieder runter', auge: 'kreisel', breite: 10,
      befehle: [['g', 30], ['K'], ['g', 8], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['g', 10], ['p', 26, 0], ['w', -360, 20, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['k', -65, 14], ['k', 130, 14], ['k', -65, 14], ['g', 8], ['k', -40, 16], ['k', 80, 16], ['k', -40, 16], ['T'], ['g', 18], ['T'], ['k', -90, 16], ['g', 4], ['k', 180, 13], ['K'], ['g', 8], ['k', -60, 16], ['k', 120, 16], ['k', -60, 16], ['O', 1], ['g', 10], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 8], ['B'], ['g', 14]] },
    { id: 'murmelacht', name: 'Murmel-Acht', text: 'Eine Acht mit einer Brücke aus Bauklötzen', breite: 10, kreuz: 'kloetze',
      befehle: [['g', 8], ['g', 70], ['g', 8], ['K'], ['k', -80, 20], ['k', 60, 14], ['k', -110, 16], ['g', 6], ['s', 16, 2], ['g', 6], ['k', -140, 22], ['g', 6], ['B'], ['g', 40], ['K'], ['k', 90, 18], ['k', -45, 18], ['k', 90, 18], ['O', 1], ['g', 8], ['k', -60, 14], ['k', 195, 20], ['g', 6]] },
    { id: 'baellebad', name: 'Bällebad', text: 'Die Leiter hoch und die Rutsche hinunter ins Bällebad, die Bälle rollen dir vor die Räder', auge: 'ball', breite: 10, baelle: true, mitte: 'baellebad',
      befehle: [['g', 24], ['K'], ['g', 10], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 10], ['B'], ['g', 10], ['p', 34, 8], ['p', 30, 8], ['w', -360, 20, 0], ['p', 30, 0], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['T'], ['g', 18], ['T'], ['g', 10], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['K'], ['g', 8], ['O', -1], ['g', 10], ['k', -40, 15], ['k', 80, 15], ['k', -40, 15], ['g', 12], ['B'], ['k', 90, 20], ['g', 8]] },
  ],
  bad: [
    { id: 'waschbeckenoval', name: 'Waschbecken-Oval', text: 'Ein Dreieck rund um den Waschtisch: Buckel, Shampooflasche im Weg, Tunnel', breite: 11, mitte: 'waschtisch', befehle: [['g', 40], ['K'], ['g', 6], ['k', 120, 22], ['g', 30], ['O', 1], ['g', 20], ['B'], ['k', 120, 22], ['g', 20], ['h', 20, 1.4], ['g', 10], ['K'], ['k', 120, 22], ['T'], ['g', 16], ['T'], ['g', 10]] },
    { id: 'seifenrutsche', name: 'Seifenrutsche', text: 'Seifenschanzen und ein Kreisel um die Shampooflasche mit Sprung über die eigene Bahn', auge: 'shampoo', breite: 10,
      befehle: [['g', 20], ['B'], ['s', 22, 2.5], ['g', 10], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['K'], ['s', 20, 2.4], ['g', 6], ['p', 50, 0], ['w', -270, 19, 8.6], ['p', 30, 8.6], ['s', 18, 2.2], ['p', 6, 8.6], ['p', 36, 0], ['g', 6], ['T'], ['g', 16], ['T'], ['s', 22, 2.8], ['g', 4], ['s', 20, 2.6], ['K'], ['g', 6], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['k', -40, 15], ['k', 80, 15], ['k', -40, 15], ['g', 8], ['B'], ['g', 14], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 10]] },
    { id: 'rundumsklo', name: 'Rund ums Klo', text: 'Ums Klo, durchs Klopapier und eine Schnecke um die Quietscheente', auge: 'ente', breite: 10, mitte: 'klo',
      befehle: [['g', 30], ['K'], ['g', 8], ['k', -45, 16], ['g', 4], ['k', 135, 15], ['g', 8], ['k', -90, 14], ['k', 180, 13], ['k', -90, 14], ['g', 10], ['B'], ['g', 6], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['k', -60, 14], ['k', 120, 14], ['k', -60, 14], ['T'], ['g', 18], ['T'], ['K'], ['g', 10], ['p', 26, 0], ['w', -360, 20, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['g', 8], ['k', -45, 16], ['k', 90, 16], ['k', -45, 16], ['O', 1], ['g', 12], ['B'], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 14]] },
    { id: 'shampooacht', name: 'Shampoo-Acht', text: 'Eine Acht, die Brücke ruht auf Shampooflaschen', breite: 10, kreuz: 'shampoo',
      befehle: [['g', 8], ['g', 70], ['g', 6], ['K'], ['k', -100, 26], ['k', 50, 15], ['k', -110, 18], ['g', 6], ['s', 18, 2], ['g', 6], ['k', -110, 26], ['g', 8], ['B'], ['g', 30], ['K'], ['k', 120, 22], ['k', -60, 14], ['T'], ['g', 14], ['T'], ['O', 1], ['g', 8], ['k', 110, 18], ['k', 100, 22], ['g', 6]] },
    { id: 'schaumbad', name: 'Schaumbad', text: 'Über Schaumberge am Wannenrand, eine Schnecke um die Seife: rutschig', auge: 'seife', breite: 10, grip: 0.75, mitte: 'wanne', schaum: true,
      befehle: [['g', 28], ['K'], ['g', 8], ['k', 135, 15], ['g', 4], ['k', -45, 16], ['h', 20, 2.2], ['g', 6], ['k', -60, 14], ['k', 120, 14], ['k', -60, 14], ['h', 22, 2.6], ['g', 6], ['B'], ['k', 180, 13], ['g', 4], ['k', -90, 16], ['g', 10], ['p', 26, 0], ['w', -360, 20, 8.6], ['p', 40, 8.6], ['p', 36, 0], ['h', 20, 2.4], ['K'], ['k', 90, 16], ['k', -45, 16], ['k', 90, 16], ['k', -45, 16], ['O', -1], ['g', 10], ['h', 22, 2.2], ['B'], ['k', 45, 26], ['g', 8], ['k', 45, 26], ['g', 20]] },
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
