// Balance ohne Grafik: Ein Bot baut nach festen Mustern und spielt alle Wellen.
// Aufruf: node werkzeug/runenwacht-pruefstand/pruefe.mjs
import * as S from '../../spiele/runenwacht/js/sim.js';
import { WEG, PLAETZE, LINIEN, HELDEN, STUFEN } from '../../spiele/runenwacht/js/daten.js';

// Plätze nach Nutzen: wie viel Weg liegt in Reichweite
const nutzen = PLAETZE.map(([x, z], i) => {
  let n = 0;
  for (let s = 0; s < S.WEGLAENGE; s += 0.2) { const p = S.punktAufWeg(s); if (Math.hypot(p.x - x, p.z - z) < 3.6) n++; }
  return [i, n];
}).sort((a, b) => b[1] - a[1]).map((q) => q[0]);

// Geometrie prüfen: kein Platz auf dem Weg, keine zwei übereinander
for (const [i, [x, z]] of PLAETZE.entries()) {
  let d = 99;
  for (let s = 0; s < S.WEGLAENGE; s += 0.1) { const p = S.punktAufWeg(s); d = Math.min(d, Math.hypot(p.x - x, p.z - z)); }
  if (d < 1.3) console.log('Platz', i, 'zu nah am Weg', d.toFixed(2));
  for (const [j, [a, b]] of PLAETZE.entries()) if (j > i && Math.hypot(a - x, b - z) < 1.6) console.log('Plätze zu nah', i, j);
}

function spiele(klasse, stufe, muster, ausbau = true) {
  const sp = S.neuesSpiel(klasse, stufe);
  let frei = 0, k = 0;
  const verlauf = [];
  for (let zeit = 0; zeit < 2400 && sp.phase !== 'ende'; zeit += 0.05) {
    // erst bis 7 Türme bauen, dann abwechselnd ausbauen und bauen
    const gebaut = sp.tuerme.filter(Boolean).length;
    if (gebaut < 7 || !ausbau) {
      if (frei < nutzen.length && S.bauen(sp, nutzen[frei], muster[k % muster.length])) { frei++; k++; }
    } else {
      const t = sp.tuerme.filter((q) => q && q.stufe < 3).sort((a, b) => a.stufe - b.stufe || nutzen.indexOf(a.platz) - nutzen.indexOf(b.platz))[0];
      if (t) { const a = S.ausbauten(t); S.ausbauen(sp, t.platz, a[t.platz % a.length].zweig); }
      if ((!t || gebaut < 6 + sp.welle) && frei < nutzen.length && S.bauen(sp, nutzen[frei], muster[k % muster.length])) { frei++; k++; }
    }
    if (sp.phase === 'bauen') S.welleRufen(sp);
    let ziel = sp.gegner[0];
    for (const g of sp.gegner) if (g.s > (ziel?.s || 0)) ziel = g;
    if (ziel) { S.heldGehe(sp, ziel.x, ziel.z); S.faehigkeit(sp, 0); S.faehigkeit(sp, 1); }
    const w = sp.welle;
    S.schritt(sp, 0.05);
    if (sp.welle !== w) verlauf.push(sp.herzen);
    sp.ereignisse.length = 0;
  }
  return { sieg: !!sp.sieg, welle: sp.welle, herzen: sp.herzen, gold: Math.round(sp.gold), held: sp.held.stufe, min: (sp.zeit / 60).toFixed(1), verlauf: verlauf.join(' ') };
}

const gemischt = ['bogen', 'frost', 'feuer', 'chaos', 'blitz'];
for (const stufe of [0, 1, 2]) for (const klasse of Object.keys(HELDEN)) console.log(STUFEN[stufe].name.padEnd(7), klasse.padEnd(14), JSON.stringify(spiele(klasse, stufe, gemischt)));
console.log('--- nur eine Linie (Normal) ---');
for (const l of Object.keys(LINIEN)) console.log(l.padEnd(7), JSON.stringify(spiele('magierin', 1, [l])));
console.log('--- ohne Ausbau ---');
console.log(JSON.stringify(spiele('magierin', 1, gemischt, false)));
