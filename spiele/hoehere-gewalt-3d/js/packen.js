// Die ganze Welt als kleines Paket: für die anderen Bildschirme, zum Weitergeben von Mulm und für den Spielstand.
const kurz = (v, s = 100) => Math.round(v * s) / s;
const bits = (l) => l.reduce((a, b, i) => a + (b ? 2 ** i : 0), 0), vonBits = (n, l) => l.map((_, i) => Math.floor(n / 2 ** i) % 2 === 1);
const gleise = (o, namen) => namen.map((n) => (typeof o[n] === 'number' ? kurz(o[n]) : o[n] === undefined ? null : o[n]));
const zurueck = (o, namen, l) => namen.forEach((n, i) => (o[n] = l[i]));
const P = {
  m: ['x', 'y', 'z', 'vx', 'vy', 'vz', 'blick', 'boden', 'lauf', 'hp', 'max', 'heil', 'dash', 'bass', 'geweht', 'auf'], k: ['x', 'y', 'z', 'yaw', 'pitch', 'ruck', 'sicht', 'lock'],
  st: ['stufe', 'fertig', 'sturz', 'stuerze', 'schrott', 'naechster', 'offen', 'bake', 'kills', 'g1', 'grueckweg'], gl: ['a', 'riss', 'kaputt'], tr: ['f', 'k', 'live'], we: ['fest', 'vers', 'sp', 'trieb', 'delta', 'kraft'],
  la: ['phase', 'summe', 'fang', 'hall', 'aus'], to: ['f', 'auf', 'offen', 'phase', 'klang'], fl: ['x', 'y', 'z', 'f', 'fest', 'delta', 'echo'],
  g: ['id', 'art', 'x', 'y', 'z', 'r', 'f', 'f2', 'riss', 'dreh', 'zittert', 'holt', 'lager', 'uhr', 'von'], q: ['x', 'y', 'z', 'vx', 'vy', 'vz', 'f', 'alt'], ri: ['x', 'y', 'z', 'r', 'bis'], te: ['x', 'y', 'z', 'art', 'alt'],
  b: ['x', 'y', 'z', 'a', 'uhr', 'dreh', 'art', 'kern', 'phase', 'zeit', 'tot'], s: ['id', 'px', 'py', 'pz', 'ziel', 'delta', 'fang', 'laut', 'f'],
};
function packe(w) {
  return {
    t: kurz(w.zeit, 1000), m: gleise(w.mulm, P.m), k: gleise(w.kam, P.k), st: gleise(w, P.st), gl: gleise(w.glas, P.gl), tr: gleise(w.trichter, P.tr), we: gleise(w.welle, P.we), la: gleise(w.laerm, P.la), to: gleise(w.tor, P.to), fl: gleise(w.floss, P.fl),
    fu: bits(w.funken), ba: bits(w.bakenAn), ke: bits(w.kennt), ro: w.roehren, bau: w.bau, wahl: w.wahl, lg: w.lager.map((l) => [l.rest, l.wach ? 1 : 0]),
    g: w.gegner.map((g) => gleise(g, P.g)), q: w.kugeln.map((q) => gleise(q, P.q)), ri: w.ringe.map((q) => gleise(q, P.ri)), te: w.teile.slice(-40).map((q) => gleise(q, P.te)),
    b: w.boss ? [...gleise(w.boss, P.b), w.boss.arme.map((a) => [a.f, kurz(a.riss), a.weg ? 1 : 0, kurz(a.zittert || 0)])] : 0, s: [...w.sender.values()].filter((s) => !s.versteckt).map((s) => gleise(s, P.s)),
  };
}
const aus = (namen, l) => { const o = {}; zurueck(o, namen, l); return o; };
// a = früherer Stand, b = späterer, u = wo dazwischen (1 = ganz b)
function entpacke(w, b, a = b, u = 1) {
  const m = w.mulm, k = w.kam, nah = Math.hypot(a.m[0] - b.m[0], a.m[2] - b.m[2]) < 6, gleite = (o, p, q, i, ...n) => n.forEach((name, j) => (o[name] = misch(p[i + j], q[i + j], u))), dreh = (p, q) => p + winkelNah(q - p) * u;
  zurueck(m, P.m, b.m); zurueck(k, P.k, b.k); if (nah) { gleite(m, a.m, b.m, 0, 'x', 'y', 'z'); m.blick = dreh(a.m[6], b.m[6]); m.lauf = misch(a.m[8], b.m[8], u); gleite(k, a.k, b.k, 0, 'x', 'y', 'z'); k.yaw = dreh(a.k[3], b.k[3]); k.pitch = misch(a.k[4], b.k[4], u); }
  zurueck(w, P.st, b.st); zurueck(w.glas, P.gl, b.gl); zurueck(w.trichter, P.tr, b.tr); zurueck(w.welle, P.we, b.we); gleite(w.welle, a.we, b.we, 0, 'fest', 'vers', 'sp'); zurueck(w.laerm, P.la, b.la); zurueck(w.tor, P.to, b.to); w.tor.klang = [...b.to[4]];
  zurueck(w.floss, P.fl, b.fl); if (a.fl[4] > .05) gleite(w.floss, a.fl, b.fl, 0, 'x', 'y', 'z'); w.floss.vx = w.floss.vx || 0; w.floss.vz = w.floss.vz || 0; w.floss.echo = b.fl[6] && { ...b.fl[6] };
  w.funken = vonBits(b.fu, FUNKEN); w.bakenAn = vonBits(b.ba, BAKEN); w.kennt = vonBits(b.ke, BAKEN); w.roehren = [...b.ro]; w.bau = { ...b.bau }; w.wahl = [...b.wahl]; w.lager = b.lg.map(([rest, wach]) => ({ rest, wach: !!wach }));
  const vor = new Map(a.g.map((g) => [g[0], g])); w.gegner = b.g.map((l) => { const g = aus(P.g, l), v = vor.get(g.id); if (v) { gleite(g, v, l, 2, 'x', 'y', 'z'); g.dreh = dreh(v[9], l[9]); } g.vx = g.vy = g.vz = 0; return g; }); w.nr = Math.max(w.nr, ...w.gegner.map((g) => g.id + 1));
  const vorweg = a === b ? 0 : -(1 - u) * (b.t - a.t); w.kugeln = b.q.map((l) => { const q = aus(P.q, l); q.x += q.vx * vorweg; q.y += q.vy * vorweg; q.z += q.vz * vorweg; return q; });
  w.ringe = b.ri.map((l) => { const q = aus(P.ri, l); q.r += 12 * vorweg; return q; }); w.teile = b.te.map((l) => ({ ...aus(P.te, l), vx: 0, vy: 0, vz: 0 }));
  if (b.b) { const o = aus(P.b, b.b); if (a.b) { gleite(o, a.b, b.b, 0, 'x', 'y', 'z'); o.dreh = misch(a.b[5], b.b[5], u); } o.arme = b.b[P.b.length].map(([f, riss, weg, zittert]) => ({ f, riss, weg: !!weg, zittert })); w.boss = o; } else w.boss = null;
  for (const s of w.sender.values()) s.da = false;
  for (const l of b.s) { let s = w.sender.get(l[0]); if (!s && String(l[0])[0] === 'b') w.sender.set(l[0], s = neuerBegleiter(l[0])); if (!s) continue; const v = nah && a.s.find((q) => q[0] === l[0]); zurueck(s, P.s, l); if (v) gleite(s, v, l, 1, 'px', 'py', 'pz'); s.da = true; if (s.bot) s.an = s.ziel !== null; }
  return b.k;
}
