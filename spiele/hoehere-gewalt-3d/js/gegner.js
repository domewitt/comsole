// Störer: Krabbler, Brummer, Große und der Störsender. Jeder hat einen Eigenton und damit eine Farbe.
// Trifft ihn sein Ton, schaukelt er sich auf, bekommt Risse und zerspringt. Die Sender stimmen sich selbst ein (stimmeEin in welt.js).
const ARTEN = {
  k: { r: .75, zeit: .7, tempo: 6.6, schrott: 1 }, b: { r: .8, zeit: 1.15, tempo: 5, schrott: 2 }, g: { r: 1.7, zeit: 2.4, tempo: 3, schrott: 6 },
};
function neuerGegner(w, art, x, z) { const a = ARTEN[art], f = TOENE[Math.floor(Math.random() * 4)]; return { id: w.nr++, art, x, y: gelaende(x, z) + (art === 'b' ? 7 : 0), z, r: a.r, f, f2: art === 'g' ? TOENE[(TOENE.indexOf(f) + 1 + Math.floor(Math.random() * 3)) % 4] : 0, riss: 0, vx: 0, vy: 0, vz: 0, uhr: 1 + Math.random() * 2, dreh: 0, lager: -1, zittert: 0 }; }
function ueberfall(w, x, z, wer) { for (const a of wer) { const u = Math.random() * 6.28, g = neuerGegner(w, a, x + Math.cos(u) * 9, z + Math.sin(u) * 9); g.y += 6; g.lager = -2; w.gegner.push(g); } w.ereignisse.push(['kommen']); }
// Wie gut passt der Ton? 1 = genau
const passt = (w, f, g) => { const d = Math.log2(f / g) / .075; return Math.exp(-d * d); };
// Wirkung aller Sender auf ein Ziel. Zwei mit gleichem Ton: doppelter Druck, vierfache Wirkung
function wirkung(w, aktiv, id, f, energie) {
  let menschen = 0; const l = []; for (const s of aktiv) { const e = energie(s); if (e < .12) continue; const p = passt(w, s.f, f); if (s.ziel === id) { s.delta = p > .35 ? 0 : null; if (p > .35) s.fang = 0; s.gut = p > .35; } if (p > .1) l.push(Math.min(1.2, e) * p); if (p > .1 && !s.bot) menschen++; }
  let summe = l.reduce((a, b) => a + b, 0); if (menschen > 1) { summe *= 1.7; w.gemeinsam = w.zeit; } return summe * (1 + .35 * stufeVon(w, 'kraft'));
}
function zerspringt(w, g) {
  w.kills++; w.ereignisse.push(['peng', kurz(g.x), kurz(g.y + g.r), kurz(g.z), g.f, g.r]); w.kam.ruck = Math.max(w.kam.ruck, g.art === 'g' ? .6 : .22);
  const n = ARTEN[g.art].schrott; for (let i = 0; i < n; i++) w.teile.push({ x: g.x, y: g.y + g.r, z: g.z, vx: (Math.random() - .5) * 8, vy: 5 + Math.random() * 4, vz: (Math.random() - .5) * 8, art: 0, alt: 0 });
  if (Math.random() < (w.mulm.hp <= 2 ? .3 : .1)) w.teile.push({ x: g.x, y: g.y + g.r, z: g.z, vx: 0, vy: 7, vz: 0, art: 1, alt: 0 });
  if (g.lager >= 0) { const l = w.lager[g.lager]; l.rest = l.rest.replace(g.art, ''); if (!l.rest) w.ereignisse.push(['frei']); }
}
function bassSchlag(w) {
  const m = w.mulm, n = stufeVon(w, 'bass'), weit = 8 + n * 1.5; m.bass = 4 * .72 ** n; w.kam.ruck = .5; w.ereignisse.push(['bass', kurz(m.x), kurz(m.y), kurz(m.z), weit]);
  for (const g of w.gegner) { const dx = g.x - m.x, dz = g.z - m.z, d = Math.hypot(dx, g.y - m.y, dz); if (d > weit + g.r) continue; const v = (g.art === 'g' ? 8 : 19) * (1.2 - d / (weit + 2)); g.vx = dx / (d || 1) * v; g.vz = dz / (d || 1) * v; g.vy = g.art === 'g' ? 2 : 7; g.taub = g.art === 'g' ? .7 : 1.3; g.riss = Math.min(.95, g.riss + (g.art === 'g' ? .1 : .3)); }
  w.kugeln = w.kugeln.filter((q) => Math.hypot(q.x - m.x, q.z - m.z) > weit);
}

function gegnerSchritt(w, dt, aktiv) {
  const m = w.mulm, lebt = !w.sturz;
  w.lager.forEach((l, i) => { // Lager wachen auf, wenn Mulm kommt, und schlafen ein, wenn er weit weg ist
    const o = LAGER[i], d = Math.hypot(m.x - o.x, m.z - o.z); if (!l.wach && l.rest && d < o.weck && w.stufe > 0 && !w.boss) { l.wach = true; [...l.rest].forEach((a, j) => { const u = j * 2.4, r = 1.5 + Math.sqrt(j) * 1.9, g = neuerGegner(w, a, o.x + Math.cos(u) * r, o.z + Math.sin(u) * r); g.lager = i; w.gegner.push(g); }); }
    else if (l.wach && d > 62) { l.wach = false; w.gegner = w.gegner.filter((g) => g.lager !== i); } });
  const leute = [...w.sender.values()].filter((s) => !s.bot && !s.versteckt).length, zaeh = 1 + .3 * (leute - 1), sprung = stufeVon(w, 'band'), getroffen = sprung ? w.gegner.filter((g) => aktiv.some((s) => s.ziel === g.id)) : [];
  w.gegner = w.gegner.filter((g) => {
    const a = ARTEN[g.art], dx = m.x - g.x, dz = m.z - g.z, d = Math.hypot(dx, dz) || .1, dy = m.y - g.y; g.taub = Math.max(0, (g.taub || 0) - dt); g.uhr -= dt;
    // Resonanz
    let e = wirkung(w, aktiv, g.id, g.f, (s) => (s.ziel === g.id || s.breite > 18 ? treffer(w, s, g.x, g.y + g.r * .8, g.z, g.r, 38) : 0)); g.von = 0; if (sprung && e < .3) { const h = getroffen.find((q) => q !== g && Math.hypot(q.x - g.x, q.y - g.y, q.z - g.z) < 6 + sprung); if (h) { e = Math.max(e, .3 * sprung); g.von = h.id; } } g.zittert = Math.min(1, e);
    if (e > .08) { g.riss += e * dt / (a.zeit * zaeh); g.taub = Math.max(g.taub, g.art === 'g' ? 0 : .1); } else g.riss = Math.max(0, g.riss - dt * .35 / (1 + 2 * stufeVon(w, 'hall')));
    if (g.riss >= 1) { if (g.f2) { w.ereignisse.push(['schale', kurz(g.x), kurz(g.y + g.r), kurz(g.z), g.f]); g.f = g.f2; g.f2 = 0; g.riss = 0; g.vx = -dx / d * 7; g.vz = -dz / d * 7; g.taub = .8; } else { zerspringt(w, g); return false; } }
    // Bewegung
    let zx = 0, zz = 0; const wach = lebt && d < 40;
    if (!g.taub && wach) {
      if (g.art === 'k') { const u = Math.sin(w.zeit * 2 + g.id * 1.7) * .5; zx = (dx / d * Math.cos(u) - dz / d * Math.sin(u)) * a.tempo; zz = (dz / d * Math.cos(u) + dx / d * Math.sin(u)) * a.tempo; if (d < 4.2 && g.uhr < 0 && g.y - gelaende(g.x, g.z) < .1) { g.uhr = 1.7 + Math.random(); g.vy = 6.5; g.vx = dx / d * 12; g.vz = dz / d * 12; g.taub = .45; } }
      else if (g.art === 'b') { const s = g.id % 2 ? 1 : -1, r = klemm((d - 12) / 4, -1, 1); zx = (dx / d * r - dz / d * s * .6) * a.tempo; zz = (dz / d * r + dx / d * s * .6) * a.tempo; if (g.uhr < 0 && d < 28) { g.uhr = 2.6 + Math.random() * 1.4; const l = Math.hypot(d, dy - g.r) || 1; w.kugeln.push({ x: g.x, y: g.y, z: g.z, vx: dx / l * 11, vy: (dy + .7) / l * 11, vz: dz / l * 11, f: g.f, alt: 0 }); w.ereignisse.push(['schuss']); } }
      else { zx = dx / d * a.tempo; zz = dz / d * a.tempo; if (d < 9 && g.uhr < 0) { g.uhr = 3.6; g.holt = .8; } if (g.holt > 0) { zx = zz = 0; g.holt -= dt; if (g.holt <= 0) { w.ringe.push({ x: g.x, y: g.y, z: g.z, r: 1.5, bis: 15 }); w.ereignisse.push(['stampf']); } } }
    }
    const traeg = Math.min(1, dt * (g.taub > .15 ? 2 : 6)); g.vx += (zx - g.vx) * traeg; g.vz += (zz - g.vz) * traeg;
    for (const h of w.gegner) if (h !== g) { const ax = g.x - h.x, az = g.z - h.z, q = Math.hypot(ax, az), ab = g.r + h.r; if (q < ab && q > .01 && Math.abs(g.y - h.y) < 2) { g.vx += ax / q * dt * 26; g.vz += az / q * dt * 26; } }
    const nx = g.x + g.vx * dt, nz = g.z + g.vz * dt, geht = (x, z) => { const h = gelaende(x, z); return g.art === 'b' || (h > -3 && h < g.y + 1.1 && !KLOETZE.some((k) => k.y1 > g.y + .6 && k.y0 < g.y + 1 && imKlotz(k, x, z, g.r * .7)) && !sperren(w).some((k) => imKlotz(k, x, z, g.r))); };
    if (geht(nx, g.z)) g.x = nx; else g.vx *= -.3; if (geht(g.x, nz)) g.z = nz; else g.vz *= -.3;
    if (g.art === 'b') { const h = Math.max(gelaende(g.x, g.z), m.y - 1) + 4 + Math.sin(w.zeit * 1.7 + g.id) * .8; g.vy += ((h - g.y) * 2.5 - g.vy) * Math.min(1, dt * 3); g.y += g.vy * dt; } else { g.vy -= 24 * dt; g.y += g.vy * dt; const h = gelaende(g.x, g.z); if (g.y < h) { g.y = h; g.vy = 0; } }
    if (d > .3) g.dreh = Math.atan2(dx, dz);
    if (lebt && g.zittert < .4 && Math.hypot(dx, dy + (g.art === 'b' ? .8 : 0), dz) < g.r + .65) verletze(w, 1, g.x, g.z);
    return g.y > -14;
  });
  // Kugeln aus Lärm: ausweichen, wegbassen oder mit ihrem eigenen Ton auslöschen
  w.kugeln = w.kugeln.filter((q) => {
    q.alt += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.alt > 4 || gelaende(q.x, q.z) > q.y) return false;
    for (const s of aktiv) if (!s.bot && treffer(w, s, q.x, q.y, q.z, .6, 30) > .45) { w.ereignisse.push(['still', kurz(q.x), kurz(q.y), kurz(q.z), q.f]); return false; }
    if (lebt && Math.hypot(q.x - m.x, q.y - m.y - .9, q.z - m.z) < 1) { verletze(w, 1, q.x - q.vx, q.z - q.vz); return false; } return true; });
  w.ringe = w.ringe.filter((q) => { q.r += dt * 12; if (lebt && Math.abs(Math.hypot(m.x - q.x, m.z - q.z) - q.r) < .6 && Math.abs(m.y - q.y) < .75) verletze(w, 1, q.x, q.z); return q.r < q.bis; });
  // Schrott und Herzen
  const zug = 6 + 3 * stufeVon(w, 'magnet');
  const greifer = [...w.sender.values()].filter((s) => !s.eigen && !s.bot && s.da); // Drohnen holen Schrott und Herzen, auf die sie zeigen
  w.teile = w.teile.filter((t) => { t.alt += dt; if (!t.zug && greifer.some((s) => treffer(w, s, t.x, t.y, t.z, .6, 40) > .6)) t.zug = true; const dx = m.x - t.x, dy = m.y + .8 - t.y, dz = m.z - t.z, d = Math.hypot(dx, dy, dz); if ((t.zug || d < zug || (t.alt > 3 && d < 40 && !t.art)) && t.alt > .5 && lebt) { const v = (15 + 6 * t.alt) * dt / (d || 1); t.x += dx * v; t.y += dy * v; t.z += dz * v; } else { t.vy -= 20 * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt; const h = gelaende(t.x, t.z) + .35; if (t.y < h) { t.y = h; t.vy = 0; t.vx *= .8; t.vz *= .8; } }
    if (d < 1.1 && t.alt > .4 && lebt) { if (t.art) { m.hp = Math.min(m.max, m.hp + 1); w.ereignisse.push(['bake']); } else { w.schrott++; w.ereignisse.push(['schrott']); } return false; } return t.alt < 40 && t.y > -12; });
  if (w.boss) bossSchritt(w, dt, aktiv);
}

// ---------- Der Störsender ----------
const BOSS_TON = 440;
function neuerBoss() { return { x: 0, y: 11, z: -12, a: 0, uhr: 4, dreh: 0, art: 0, arme: TOENE.map((f) => ({ f, riss: 0, weg: false })), kern: 0, phase: 0, zeit: 0, tot: 0 }; }
const armOrt = (b, i) => { const a = b.dreh + i * Math.PI / 2; return { x: b.x + Math.cos(a) * 3.6, y: b.y + .6, z: b.z + Math.sin(a) * 3.6 }; };
function bossZiele(b) { if (b.tot) return []; const l = b.arme.map((q, i) => (q.weg ? null : { id: 'arm' + i, ...armOrt(b, i), r: 1.1 })).filter(Boolean); return l.length ? l : [{ id: 'kern', x: b.x, y: b.y, z: b.z, r: 2.4 }]; }
function bossSchritt(w, dt, aktiv) {
  const b = w.boss, m = w.mulm; b.zeit += dt;
  if (b.tot) { b.tot += dt; b.y -= dt * 1.5; if (b.tot > 3 && !w.fertig) { w.fertig = true; w.stufe = 4; w.ereignisse.push(['fertig']); } return; }
  b.leute = Math.max(b.leute || 1, aktiv.filter((s) => !s.bot).length); const zaeh = 1 + 1.15 * (b.leute - 1); // mehr Sender, zäherer Störsender
  const rest = b.arme.filter((q) => !q.weg).length, wild = 1 + (4 - rest) * .18 + (b.leute - 1) * .08; b.a += dt * .16 * wild; b.dreh += dt * .5 * wild;
  const zx = Math.cos(b.a - Math.PI / 2) * 12, zz = Math.sin(b.a - Math.PI / 2) * 12; b.x += (zx - b.x) * dt; b.z += (zz - b.z) * dt; b.y += (gelaende(b.x, b.z) + (rest ? 6.5 : 4.6) + Math.sin(b.zeit) * .6 - b.y) * dt * 1.5;
  b.arme.forEach((q, i) => { if (q.weg) return; const o = armOrt(b, i), e = wirkung(w, aktiv, 'arm' + i, q.f, (s) => (s.ziel === 'arm' + i ? s.energie['arm' + i] : 0)); q.zittert = Math.min(1, e); q.riss = klemm(q.riss + (e > .08 ? e * dt / (4 * zaeh) : -dt * .06), 0, 1); if (q.riss >= 1) { q.weg = true; w.kam.ruck = 1; w.ereignisse.push(['peng', kurz(o.x), kurz(o.y), kurz(o.z), q.f, 2]); for (let j = 0; j < 4; j++) w.teile.push({ ...o, vx: (Math.random() - .5) * 9, vy: 4, vz: (Math.random() - .5) * 9, art: j ? 0 : 1, alt: 0 }); sage(w, rest > 1 ? 'Eine Antenne weniger!' : 'Der Kern liegt frei! Er brummt mit 440 Hz. Halt genau dagegen, bis er verstummt.'); } });
  if (!rest) { b.still = 0; for (const s of aktiv) if (s.ziel === 'kern') { const d = s.f - BOSS_TON; s.delta = d; if (Math.abs(d) < 5) { s.delta = 0; s.fang = BOSS_TON; b.still += Math.min(1, s.energie.kern) * (1 + .35 * stufeVon(w, 'kraft')); } } b.kern = klemm(b.kern + (b.still ? b.still * dt / (9 * zaeh) : -dt * .015), 0, 1); if (b.kern >= 1) { b.tot = .01; w.kam.ruck = 1; w.kugeln = []; w.ringe = []; w.gegner.forEach((g) => zerspringt(w, g)); w.gegner = []; w.ereignisse.push(['bosstot']); sage(w, 'Stille. Und … Moment. Ich habe EMPFANG!'); return; } }
  if ((b.uhr -= dt) < 0 && !w.sturz) {
    b.art = (b.art + 1) % 3; b.uhr = 2.7 / wild; const y = gelaende(b.x, b.z);
    if (b.art === 0) { w.ringe.push({ x: b.x, y: 5, z: b.z, r: 2, bis: 30 }); if (rest < 3) w.ringe.push({ x: b.x, y: 5, z: b.z, r: -5, bis: 30 }); w.ereignisse.push(['stampf']); }
    else if (b.art === 1) { const n = 5 + (4 - rest); for (let i = 0; i < n; i++) { const dx = m.x - b.x, dy = m.y + .8 - b.y, dz = m.z - b.z, l = Math.hypot(dx, dy, dz), u = (i - (n - 1) / 2) * .17; w.kugeln.push({ x: b.x, y: b.y, z: b.z, vx: (dx * Math.cos(u) - dz * Math.sin(u)) / l * 12, vy: dy / l * 12, vz: (dz * Math.cos(u) + dx * Math.sin(u)) / l * 12, f: TOENE[i % 4], alt: 0 }); } w.ereignisse.push(['schuss']); }
    else if (w.gegner.length < 5) ueberfall(w, b.x, b.z, (rest > 2 ? 'kkk' : 'kkb') + (b.leute > 1 ? 'b' : ''));
  }
}
