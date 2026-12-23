// Balance ohne Grafik: Ein Bot baut nach festen Mustern und spielt alle Wellen, jede Zeile ist ein Mittel aus mehreren Spielen.
// Aufruf: node werkzeug/runenwacht-pruefstand/pruefe.mjs [Spiele je Zeile]
import * as S from '../../spiele/runenwacht/js/sim.js';
import { PLAETZE, LINIEN, HELDEN, STUFEN, WELLEN } from '../../spiele/runenwacht/js/daten.js';
const N = +(process.argv[2] || 6);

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

/** art: 'breit' baut nur Stufe 1, 'mischen' erst 7 Türme und dann reihum, 'spitze' immer den teuersten Ausbau am besten Platz */
function spiele(klasse, stufe, muster, art, zweig = null) {
  const sp = S.neuesSpiel(klasse, stufe);
  let k = 0, voll = 0;
  const baue = () => { const p = nutzen.find((i) => !sp.tuerme[i]); if (p !== undefined && S.bauen(sp, p, muster[k % muster.length])) { k++; return true; } return false; };
  for (let zeit = 0; zeit < 3000 && sp.phase !== 'ende'; zeit += 0.05) {
    const da = sp.tuerme.filter(Boolean), soll = art === 'breit' ? 26 : art === 'spitze' ? 5 + sp.welle * 0.4 : 7 + sp.welle * 0.6;
    if (da.length < soll) baue();
    else {
      const offen = da.filter((q) => q.stufe < 3), rang = (q) => nutzen.indexOf(q.platz);
      const t = offen.sort((a, b) => (art === 'spitze' ? b.stufe - a.stufe : a.stufe - b.stufe) || rang(a) - rang(b))[0];
      if (t) { const a = S.ausbauten(t); S.ausbauen(sp, t.platz, a[zweig ?? t.platz % a.length]?.zweig ?? a[0].zweig); } else baue();
    }
    // Ein Mensch nutzt die Pause zwischen den Wellen etwa zur Hälfte
    if (sp.phase === 'bauen' && (sp.countdown < 9)) S.welleRufen(sp);
    let ziel = sp.gegner[0];
    for (const g of sp.gegner) if (g.s > (ziel?.s || 0)) ziel = g;
    if (ziel) { S.heldGehe(sp, ziel.x, ziel.z); if (sp.gegner.length > 3 || ziel.leben > 600) { S.faehigkeit(sp, 0); S.faehigkeit(sp, 1); } }
    const w = sp.welle;
    S.schritt(sp, 0.05);
    if (sp.welle !== w && sp.herzen === STUFEN[stufe].herzen) voll = sp.welle;
    sp.ereignisse.length = 0;
  }
  return { sieg: sp.sieg ? 1 : 0, welle: sp.sieg ? WELLEN.length : sp.welle, herzen: sp.herzen, voll, held: sp.held.stufe, min: sp.zeit / 60 };
}
function zeile(name, ...a) {
  const m = {}; for (let i = 0; i < N; i++) for (const [k, v] of Object.entries(spiele(...a))) m[k] = (m[k] || 0) + v / N;
  console.log(name.padEnd(26), `Siege ${Math.round(m.sieg * 100)} %`.padEnd(12), `geschaffte Wellen ${m.welle.toFixed(1)}`.padEnd(24), `ohne Verlust bis ${m.voll.toFixed(1)}`.padEnd(23), `Leben ${m.herzen.toFixed(1)}`.padEnd(12), `Held ${m.held.toFixed(0)}  ${m.min.toFixed(1)} min`);
}
const gemischt = ['bogen', 'frost', 'feuer', 'chaos', 'blitz'];
for (const stufe of [0, 1, 2]) for (const klasse of Object.keys(HELDEN)) zeile(`${STUFEN[stufe].name} ${klasse}`, klasse, stufe, gemischt, 'mischen');
console.log('--- Schwer, gut gespielt (wenige Türme, voll ausgebaut) ---');
for (const klasse of Object.keys(HELDEN)) zeile(`Schwer ${klasse}`, klasse, 2, gemischt, 'spitze');
console.log('--- Bauweise (Normal, Magierin) ---');
for (const art of ['breit', 'mischen', 'spitze']) zeile(art, 'magierin', 1, gemischt, art);
console.log('--- nur eine Linie (Normal, Magierin) ---');
for (const l of Object.keys(LINIEN)) for (const z of [0, 1]) zeile(l + ' ' + LINIEN[l].zweige[z], 'magierin', 1, [l], 'mischen', z);
