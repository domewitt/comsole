// Zeichnet Strecken aus Befehlen. Das Spiel selbst bekommt nur die fertigen Punkte (raeume.js, siehe exportiere.mjs).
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

