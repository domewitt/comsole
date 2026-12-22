// Prüft, dass niemand in eine Kurve fliegt: Fährt jede Strecke auf der Mittellinie mit der Flugphysik aus auto.js ab
// (Vollgas und dasselbe mit Turbo-Feldern) und meldet Flüge, in denen oder kurz nach denen die Bahn abbiegt.
// Aufruf: node werkzeug/fernlenker-zimmer/spruenge.mjs [strecke] [ohne]   (liest spiele/fernlenker/js/raeume.js, also vorher exportiere.mjs)
import { RAEUME } from '../../spiele/fernlenker/js/raeume.js';
import { geradeFeld, fallkraft } from '../../spiele/fernlenker/js/flug.js';
const VMAX = 29, TURBO = 43, BESCHL = 27, SCHWERE = 30, NACH = 8; // NACH: so viel gerade Bahn braucht man nach der Landung
const OHNE = process.argv.includes('ohne'), nur = process.argv.slice(2).find((x) => x !== 'ohne'); // ohne: nur die Strecken selbst, ohne die Landehilfe aus flug.js
 let schlecht = 0;
export function fluege(s, kl) {
  const P = s.punkte, n = P.length, S = [0]; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; S.push(S[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = S[n], N = Math.round(L), hoehe = [], kurs = []; let k = 0;
  for (let i = 0; i < N; i++) { const w = i * L / N; while (S[k + 1] < w) k++; const t = (w - S[k]) / (S[k + 1] - S[k] || 1), a = P[k], b = P[(k + 1) % n]; hoehe.push(a[2] + (b[2] - a[2]) * t); kurs.push(Math.atan2(b[1] - a[1], b[0] - a[0])); }
  const H = (w) => { const x = ((w % L) + L) % L * N / L, i = Math.floor(x) % N; return hoehe[i] + (hoehe[(i + 1) % N] - hoehe[i]) * (x - Math.floor(x)); };
  const dreh = (von, bis) => { let g = 0, mx = 0; for (let i = Math.floor(von); i < bis; i++) { const d = kurs[(i + 1) % N] - kurs[i % N]; g += Math.atan2(Math.sin(d), Math.cos(d)); mx = Math.max(mx, Math.abs(g)); } return mx * 180 / Math.PI; };
  const gerade = geradeFeld(kurs, Array.from({ length: N + 1 }, (_, i) => i * L / N), N);
  const enge = (w) => Math.abs(dreh(w, w + 9)) > 30; // in engen Kurven ist man langsamer
  const liste = []; const dt = 1 / 120; let w = 0, v = VMAX * kl, y = H(0), vy = 0, vor = y, turbo = 0, boden = true, flug = null;
  while (w < 2 * L) {
    const max = (turbo > 0 ? TURBO : enge(w) ? 24 : VMAX) * kl; turbo -= dt;
    if (boden) v += v < max ? BESCHL * kl * (turbo > 0 ? 1.8 : 1) * Math.max(0.08, 1 - (v / max) ** 2) * dt : -Math.min(v - max, ((v - max) * 1.8 + (enge(w) ? 25 : 4)) * dt);
    w += v * dt; const h = H(w), bv = (h - vor) / dt; vor = h; vy -= (OHNE ? SCHWERE : fallkraft(SCHWERE, gerade[Math.floor((w % L) * N / L) % N], v, vy, (weg) => y - H(w + weg))) * dt; y += vy * dt;
    if (y <= h) { if (flug) { if (w > L && flug.hoch > 0.35) liste.push({ ...flug, bis: w, kurve: dreh(flug.von, w), nach: dreh(flug.von, w + NACH) }); flug = null; } y = h; vy = Math.max(vy, Math.min(bv, 18)); boden = true; }
    else { boden = y - h < 0.06; if (!boden && !flug) flug = { von: w, v, turbo: turbo > 0, hoch: 0 }; if (flug) flug.hoch = Math.max(flug.hoch, y - h); }
    for (const t of s.turbos || []) if (boden && turbo < 0.7 && Math.abs(((w - t * L) % L + L) % L) < 2) turbo = 1.1;
  }
  return { L, liste };
}
for (const z of RAEUME) for (const s of z.strecken) {
  if (nur && s.id !== nur) continue;
  for (const [name, kl] of [['Normal', 1], ['Wahnsinn', 1.17]]) for (const f of fluege(s, kl).liste) {
    const L = fluege(s, kl).L, mies = f.kurve > 12 || f.nach > 25, von = f.von % L; if (mies) schlecht++;
    if (mies || nur) console.log(`${mies ? '✗' : '✓'} ${z.id}/${s.id} ${name}: Flug bei ${von.toFixed(0)}/${L.toFixed(0)}, ${(f.bis - f.von).toFixed(0)} weit, ${f.hoch.toFixed(1)} hoch${f.turbo ? ', mit Turbo' : ''}, Tempo ${f.v.toFixed(0)}, Kurve im Flug ${f.kurve.toFixed(0)}°, bis ${NACH} danach ${f.nach.toFixed(0)}°`);
  }
}
console.log(schlecht ? `${schlecht} Flüge enden in einer Kurve` : 'Alle Sprünge landen auf gerader Bahn');
