// Balance ohne Grafik: Ein Bot baut nach festen Mustern und spielt alle Wellen, jede Zeile ist ein Mittel aus mehreren Spielen.
// Aufruf: node werkzeug/runenwacht-pruefstand/pruefe.mjs [Spiele je Zeile] [kurz]
import * as S from '../../spiele/runenwacht/js/sim.js';
import { WELTEN, LINIEN, HELDEN, STUFEN, WELLENZAHL, MEISTER, TALENTE } from '../../spiele/runenwacht/js/daten.js';
const N = +(process.argv[2] || 2);

// Geometrie prüfen: kein Platz auf dem Weg, keine zwei übereinander. Und Plätze nach Nutzen ordnen.
const nutzen = WELTEN.map((w, welt) => {
  const k = S.karte(welt), proben = [];
  for (const weg of k.wege) for (let s = 0; s < weg.laenge; s += 0.2) proben.push(S.punktAuf(weg, s));
  console.log(w.name.padEnd(14), `Wege ${k.wege.map((q) => q.laenge.toFixed(0)).join(' + ')}`, ` Plätze ${k.plaetze.length}`);
  return k.plaetze.map(([x, z], i) => {
    let n = 0, d = 99;
    for (const p of proben) { const q = Math.hypot(p.x - x, p.z - z); d = Math.min(d, q); if (q < 3.8) n++; }
    if (d < 1.3) console.log('  Platz', i, 'zu nah am Weg', d.toFixed(2));
    return [i, n];
  }).sort((a, b) => b[1] - a[1]).map((q) => q[0]);
});

/** art: 'breit' baut viele kleine Türme, 'mischen' erst 7 und dann reihum, 'spitze' wenige voll ausgebaute */
function spiele(welt, klasse, stufe, muster, art, zweig = null) {
  const sp = S.neuesSpiel(klasse, stufe, welt);
  let k = 0, n = 0, verloren = 0;
  const reihe = nutzen[welt];
  const baue = () => { const p = reihe.find((i) => !sp.tuerme[i]); if (p !== undefined && S.bauen(sp, p, muster[k % muster.length])) { k++; return true; } return false; };
  for (let zeit = 0; zeit < 7000 && sp.phase !== 'ende'; zeit += 0.05) {
    if (n++ % 10 === 0) {
      // Held: Ränge kaufen, sobald genug Reserve da ist, Talente gleichmäßig
      const r = S.rangWahl(sp)[0];
      if (r && sp.welle >= [0, 4, 10, 18, 28][sp.held.rang]) S.befoerdere(sp, r.weg || Object.keys(HELDEN[klasse].wege)[welt % 2]);
      for (const t of ['k0', 'macht', 'k2', 'k1', 'fuehrung', 'eile']) S.lerne(sp, t);
      const da = sp.tuerme.filter(Boolean), soll = art === 'breit' ? 44 : art === 'spitze' ? 6 + sp.welle * 0.3 : 8 + sp.welle * 0.6;
      if (da.length < soll && da.length < reihe.length) baue();
      else {
        const offen = da.filter((q) => S.ausbauten(q).length), rang = (q) => reihe.indexOf(q.platz);
        const t = offen.sort((a, b) => (art === 'spitze' ? b.stufe - a.stufe : a.stufe - b.stufe || a.schliff - b.schliff) || rang(a) - rang(b))[0];
        if (t) { const a = S.ausbauten(t); S.ausbauen(sp, t.platz, a[zweig ?? t.platz % a.length]?.zweig ?? a[0].zweig); } else if (da.length < reihe.length) baue();
      }
      // Ein Mensch nutzt die Pause zwischen den Wellen etwa zur Hälfte
      if (sp.phase === 'bauen' && sp.countdown < 10) S.welleRufen(sp);
    }
    let ziel = null;
    for (const g of sp.gegner) if (!ziel || g.rest < ziel.rest) ziel = g;
    if (ziel) { S.heldGehe(sp, ziel.x, ziel.z); if (sp.gegner.length > 5 || ziel.leben > 900) for (let i = 0; i < 3; i++) S.faehigkeit(sp, i); }
    const w = sp.welle, h = sp.herzen;
    S.schritt(sp, 0.05);
    if (!verloren && sp.herzen < h) verloren = w + 1;
    sp.ereignisse.length = 0;
  }
  const da = sp.tuerme.filter(Boolean);
  return { sieg: sp.sieg ? 1 : 0, welle: sp.sieg ? WELLENZAHL : sp.welle, herzen: sp.herzen, verlust: verloren || 41, held: sp.held.stufe, tuerme: da.length, meister: da.filter((t) => t.stufe === MEISTER).length, gold: sp.gold, min: sp.zeit / 60 };
}
function zeile(name, ...a) {
  const m = {}; for (let i = 0; i < N; i++) for (const [k, v] of Object.entries(spiele(...a))) m[k] = (m[k] || 0) + v / N;
  console.log(name.padEnd(28), `Siege ${Math.round(m.sieg * 100)} %`.padEnd(12), `Wellen ${m.welle.toFixed(1)}`.padEnd(13), `1. Verlust ${m.verlust.toFixed(0)}`.padEnd(15), `Leben ${m.herzen.toFixed(0)}`.padEnd(9), `Held ${m.held.toFixed(0)}`.padEnd(9), `Türme ${m.tuerme.toFixed(0)}/${m.meister.toFixed(0)} M`.padEnd(14), `Gold ${m.gold.toFixed(0)}`.padEnd(11), `${m.min.toFixed(0)} min`);
}
const gemischt = ['bogen', 'frost', 'feuer', 'chaos', 'blitz'], helden = Object.keys(HELDEN);
for (const [i, w] of WELTEN.entries()) {
  console.log(`--- ${w.name} ---`);
  zeile('Leicht breit', i, helden[i % 4], 0, gemischt, 'breit');
  zeile('Normal mischen', i, helden[i % 4], 1, gemischt, 'mischen');
  zeile('Normal spitze', i, helden[(i + 1) % 4], 1, gemischt, 'spitze');
  zeile('Schwer mischen', i, helden[(i + 2) % 4], 2, gemischt, 'mischen');
  zeile('Schwer spitze', i, helden[(i + 2) % 4], 2, gemischt, 'spitze');
}
if (!process.argv[3]) {
  console.log('--- nur eine Linie (Wurzeltal, Normal) ---');
  for (const l of Object.keys(LINIEN)) for (const z of [0, 1]) zeile(l + ' ' + LINIEN[l].zweige[z], 0, 'magierin', 1, [l], 'mischen', z);
}
