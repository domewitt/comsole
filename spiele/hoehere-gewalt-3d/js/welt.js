// Die Regeln der Welt. Alles hier rechnet nur der Bildschirm, der Mulm steuert.
//
// Jeder Sender schickt einen Ton mit Richtung, Fokus (Breite), Stärke und Frequenz.
//   gleiche Töne von zwei Seiten → stehende Welle: Sand sammelt sich an den Knoten
//   der Eigenton eines Dings     → Resonanz, es zerspringt. Das gilt auch für alle Störer
//   gleicher Ton im Gegentakt    → Auslöschung, es wird still
//   einfache Zahlenverhältnisse  → Harmonie (Quarte 4:3, Quinte 3:2, Oktave 2:1)
//   zwei Sender mit gleichem Ton → doppelter Druck, vierfache Wirkung
const F_MIN = 220, F_MAX = 880, STUFEN_MASS = SCHALL / 2 * METER;
const tonFarbe = (f) => Math.log2(klemm(f, F_MIN, F_MAX) / F_MIN) / 2 * 285; // tief = rot, hoch = violett, wie beim Licht
const TOENE = [240, 350, 555, 820]; // die vier Eigentöne der Störer: orange, grün, blau, violett
const PLATZ_FARBEN = ['#ffc45c', '#4fd8ff', '#ff7ab0', '#9be564', '#c79bff', '#ff8f4a', '#7de8c8', '#f2f2f2'];
const TOR_TON = 264, KLAENGE = [{ name: 'Quarte', r: 4 / 3, text: '4:3' }, { name: 'Quinte', r: 3 / 2, text: '3:2' }, { name: 'Oktave', r: 2, text: '2:1' }];
const SICHT = 60 * Math.PI / 180; // Öffnung der Kamera von oben nach unten

const BAUSTEINE = {
  kraft: ['Verstärker', 'Dein Strahl wirkt 35 % stärker.'], band: ['Überschlag', 'Dein Strahl springt auf Störer in der Nähe über.'], drohne: ['Begleitdrohne', 'Eine kleine Drohne aus dem Rucksack schießt von selbst mit.'],
  herz: ['Herzröhre', 'Ein Herz mehr, und alle werden voll.'], feder: ['Sprungfeder', 'Spring in der Luft noch einmal.'],
  bass: ['Tiefbass', 'Der Bass-Schlag lädt schneller und reicht weiter.'], hall: ['Nachhall', 'Risse in Störern heilen viel langsamer.'],
  magnet: ['Magnetspule', 'Schrott fliegt von weiter her zu dir.'], sohle: ['Flinke Sohlen', 'Du läufst 12 % schneller.'],
};

function neueWelt() {
  const start = auf(0, 90), w = {
    zeit: 0, stufe: 0, fertig: false, sturz: 0, stuerze: 0, schrott: 0, naechster: 8, offen: 0, wahl: [], bau: {}, funken: FUNKEN.map(() => true), kills: 0,
    mulm: { ...start, vx: 0, vy: 0, vz: 0, blick: Math.PI, boden: true, lauf: 0, hp: 5, max: 5, heil: 0, dash: 0, dashUhr: 0, bass: 0, luft: 0, auf: null, zuletztBoden: 0 },
    kam: { x: 0, y: 6, z: 100, yaw: 0, pitch: -.16, a: 16 / 9, ruck: 0 },
    bake: 0, bakenAn: BAKEN.map((_, i) => i === 0), kennt: BAKEN.map((_, i) => i === 0),
    glas: { x: 0, y: gelaende(0, 65) + 3, z: 65, f: 440, a: 0, riss: 0, kaputt: false },
    trichter: { ...auf(56.5, -3.4, 1.8), f: 330, k: 0, live: false }, kiste: { ...auf(79, -3.4, 1.8), f: 330 },
    welle: { x1: 59.8, y1: 3, z1: 0, x2: 76, y2: 5, z2: 0, fest: 0, vers: .35, sp: STUFEN_MASS / 330, trieb: 0, delta: null, kraft: 0 },
    laerm: { ...auf(0, -98, 5), f: 392, phase: 0, summe: 1, fang: false, hall: 0, aus: false },
    tor: { ...auf(-70, 0), sx: -65, sy: gelaende(-65, -7) + 3.4, sz: -7, f: 0, klang: [0, 0, 0], auf: 0, offen: false, phase: 0 },
    floss: { x: -60, y: 3, z: -60, f: 330, fest: 0, delta: null, vx: 0, vz: 0, echo: null },
    roehren: ROEHREN.map(() => 0), // 0 = liegt noch da, 1 = bei Mulm, 2 = steckt im Mast
    lager: LAGER.map((l) => ({ rest: l.wer, wach: false })), gegner: [], kugeln: [], ringe: [], teile: [], nr: 1, boss: null,
    sender: new Map(), ereignisse: [],
  };
  w.welle.L = Math.hypot(w.welle.x2 - w.welle.x1, w.welle.y2 - w.welle.y1); return w;
}
function neuerSender(id, name, farbe) { return { id, name, farbe, ax: .5, ay: .5, zx: .5, zy: .5, breite: 18, f: 350, hand: 350, s: 1, an: false, px: 0, py: 0, pz: 0, wx: 0, wy: 0, wz: 0, rx: 0, ry: 0, rz: -1, energie: {}, ziel: null, delta: null, laut: 1, fang: 0, zuletzt: 0 }; }
const stufeVon = (w, n) => w.bau[n] || 0;

// Knoten der stehenden Welle: dort liegen die Stufen
function knoten(s) { const l = []; for (let d = (((s.vers % 1) + 1) % 1) * s.sp; d < s.L; d += s.sp) if (d > .3 && d < s.L - .2) l.push({ d, x: misch(s.x1, s.x2, d / s.L), y: misch(s.y1, s.y2, d / s.L), z: misch(s.z1, s.z2, d / s.L) }); return l; }

// ---------- Kamera und Zielen ----------
function kameraSchritt(w, dt, ein, sofort) {
  const k = w.kam, m = w.mulm; k.yaw = winkelNah(k.yaw - (ein.dyaw || 0)); k.pitch = klemm(k.pitch - (ein.dpitch || 0), -1.1, .55); k.a = ein.a || k.a;
  const c = Math.cos(k.pitch), r = Math.cos(k.yaw), t = -Math.sin(k.yaw); // t, r: nach rechts
  k.zoom = klemm((k.zoom || 0) + (ein.zielen ? dt : -dt) * 6, 0, 1); k.sicht = misch(SICHT, SICHT * .7, sanft(0, 1, k.zoom)); // Zielen: näher ran, über die Schulter
  const weit = misch(m.auf === 'floss' ? 11 : 7.4, 4.6, k.zoom), mx = m.x + r * 1.5, mz = m.z + t * 1.5, my = m.y + 2.2; let d = weit;
  for (let i = 1; i <= 8; i++) { const e = weit * i / 8, x = mx + Math.sin(k.yaw) * c * e, y = my - Math.sin(k.pitch) * e, z = mz + Math.cos(k.yaw) * c * e; if (gelaende(x, z) > y - .35 || KLOETZE.some((q) => q.art !== 'antenne' && y < q.y1 + .3 && y > q.y0 && (q.r ? Math.hypot(x - q.x, z - q.z) < q.r + .3 : Math.abs(x - q.x) < q.hx + .3 && Math.abs(z - q.z) < q.hz + .3))) { d = Math.max(2, weit * (i - 1) / 8); break; } }
  k.d = sofort || k.d === undefined ? d : k.d + (d - k.d) * Math.min(1, dt * (d < k.d ? 16 : 4));
  k.fy = sofort || k.fy === undefined || Math.abs(my - k.fy) > 9 ? my : k.fy + (my - k.fy) * Math.min(1, dt * 11);
  k.x = mx + Math.sin(k.yaw) * c * k.d; k.y = Math.max(k.fy - Math.sin(k.pitch) * k.d, gelaende(mx + Math.sin(k.yaw) * c * k.d, mz + Math.cos(k.yaw) * c * k.d) + .4); k.z = mz + Math.cos(k.yaw) * c * k.d;
}
function strahlVon(k, ax, ay) { // Bildpunkt (0…1) → Richtung in der Welt
  const h = Math.tan((k.sicht || SICHT) / 2), u = (ax * 2 - 1) * h * k.a, v = (1 - ay * 2) * h, sy = Math.sin(k.yaw), cy = Math.cos(k.yaw), sp = Math.sin(k.pitch), cp = Math.cos(k.pitch);
  const x = -sy * cp + cy * u + sy * sp * v, y = sp + cp * v, z = -cy * cp - sy * u + cy * sp * v, l = Math.hypot(x, y, z); return [x / l, y / l, z / l];
}
function zieleSender(s, dt, w) { // rechnet jeder Bildschirm selbst, damit Zielen sofort wirkt
  const k = w.kam; if (s.bot) { const z = zielOrt(w, s.ziel) || { x: k.x - Math.sin(k.yaw) * 30, y: k.y, z: k.z - Math.cos(k.yaw) * 30 }, l = Math.hypot(z.x - k.x, z.y - k.y, z.z - k.z) || 1; s.wx = z.x; s.wy = z.y; s.wz = z.z; s.rx = (z.x - k.x) / l; s.ry = (z.y - k.y) / l; s.rz = (z.z - k.z) / l; return; }
  s.ax += (s.zx - s.ax) * Math.min(1, dt * 20); s.ay += (s.zy - s.ay) * Math.min(1, dt * 20);
  [s.rx, s.ry, s.rz] = strahlVon(k, s.ax, s.ay);
  let t = 4; for (; t < 60; t += t < 20 ? .7 : 1.6) if (gelaende(k.x + s.rx * t, k.z + s.rz * t) > k.y + s.ry * t) break;
  s.wx = k.x + s.rx * t; s.wy = k.y + s.ry * t; s.wz = k.z + s.rz * t;
  s.wach = s.an ? 4 : Math.max(0, (s.wach || 0) - dt); s.versteckt = !!s.maus && !s.eigen && !s.wach;
}
// Wie viel vom Ton kommt an? Eng gebündelt ist stark und reicht weit, breit trifft viele
function treffer(w, s, x, y, z, r = .8, reich = 46) {
  const k = w.kam, dx = x - k.x, dy = y - k.y, dz = z - k.z, l = Math.hypot(dx, dy, dz), weit = Math.hypot(x - w.mulm.x, y - w.mulm.y, z - w.mulm.z); if (weit > reich || l < .5) return 0;
  const d = Math.max(0, Math.acos(klemm((dx * s.rx + dy * s.ry + dz * s.rz) / l, -1, 1)) - Math.atan(r / l)), halb = Math.max(s.breite / 2, 4) * Math.PI / 180;
  return s.s * klemm(16 / s.breite, .34, 1.3) * Math.exp(-((d / halb) ** 2) * .9) * (1 - .4 * weit / reich);
}
function freieSicht(w, x, y, z) { const m = w.mulm; for (let i = 1; i < 8; i++) { const u = i / 8; if (gelaende(misch(m.x, x, u), misch(m.z, z, u)) > misch(m.y + 1.5, y, u) + .3) return false; } return true; }

// Im Kampf stimmt sich der Sender selbst ein: Er hört den Eigenton des Störers und gleitet dorthin. An Rätseln gilt der Ton von Hand.
function stimmeEin(w, s, dt) { const z = istStoerer(s.ziel) && zielOrt(w, s.ziel); if (z && z.f) s.f *= Math.pow(z.f / s.f, Math.min(1, dt * 15)); else s.f = s.hand; }
function ziele(w) {
  const l = [], t = w.trichter; l.push({ id: 'trichter', x: t.x, y: t.y, z: t.z });
  if (!w.glas.kaputt) l.push({ id: 'glas', x: w.glas.x, y: w.glas.y, z: w.glas.z, r: 3 });
  if (!w.laerm.aus) l.push({ id: 'laerm', x: w.laerm.x, y: w.laerm.y, z: w.laerm.z, r: 2, reich: 62 });
  if (!w.tor.offen) l.push({ id: 'tor', x: w.tor.sx, y: w.tor.sy, z: w.tor.sz, r: 1.6 });
  return l;
}

const istStoerer = (id) => typeof id === 'number' || String(id).startsWith('arm');
function zielOrt(w, id) { // Wo ist dieses Ziel gerade?
  if (typeof id === 'number') { const g = w.gegner.find((q) => q.id === id); return g ? { x: g.x, y: g.y + g.r * .9, z: g.z, r: g.r, f: g.f } : null; }
  if (id && w.boss) { const z = bossZiele(w.boss).find((q) => q.id === id); if (z) return { ...z, f: id === 'kern' ? 0 : w.boss.arme[+id[3]].f }; }
  return id ? ziele(w).find((q) => q.id === id) || null : null;
}
// Zielhilfe: Das Fadenkreuz rastet am nächsten Ziel nahe der Bildmitte ein. Wer schnell wegschaut, reißt sich los.
function zielhilfe(w, dt, ein, sendet) {
  const k = w.kam, m = w.mulm, tempo = Math.hypot(ein.dyaw || 0, ein.dpitch || 0) / Math.max(dt, .001); k.tempo = (k.tempo || 0) + (tempo - (k.tempo || 0)) * Math.min(1, dt * 14); k.los = Math.max(0, (k.los || 0) - dt);
  if (k.tempo > 3.2) { k.los = .3; k.lock = null; } const cp = Math.cos(k.pitch), vx = -Math.sin(k.yaw) * cp, vy = Math.sin(k.pitch), vz = -Math.cos(k.yaw) * cp, eng = ein.zielen ? .3 : .19;
  let best = 1, nun = null, ziel = null; const pruef = (id, o, weit) => { const dx = o.x - k.x, dy = o.y - k.y, dz = o.z - k.z, l = Math.hypot(dx, dy, dz), d = Math.hypot(o.x - m.x, o.z - m.z); if (d > weit || l < 1) return; const a = Math.max(0, Math.acos(klemm((dx * vx + dy * vy + dz * vz) / l, -1, 1)) - Math.atan(o.r / l) * .5), wert = a / eng * (id === k.lock ? .55 : 1) + d / weit * .25; if (a < eng && wert < best && freieSicht(w, o.x, o.y + .4, o.z)) { best = wert; nun = id; ziel = { ...o, a, l }; } };
  if (!k.los) { for (const g of w.gegner) pruef(g.id, { x: g.x, y: g.y + g.r * .9, z: g.z, r: g.r }, 34); if (w.boss) for (const z of bossZiele(w.boss)) pruef(z.id, z, 48); if (nun === null) for (const z of ziele(w)) pruef(z.id, { ...z, r: z.r || .8 }, z.reich || 40); }
  k.lock = nun; k.trifft = !!ziel && istStoerer(nun) && ziel.a < .1;
  if (ziel && ein.hilfe && (sendet || ein.zielen || (ein.auto && istStoerer(nun)))) { const u = Math.min(1, dt * ein.hilfe) * (1 - .85 * Math.min(1, k.tempo / 1.6)); k.yaw = winkelNah(k.yaw + winkelNah(Math.atan2(k.x - ziel.x, k.z - ziel.z) - k.yaw) * u); k.pitch = klemm(k.pitch + (Math.atan2(ziel.y - k.y, Math.hypot(ziel.x - k.x, ziel.z - k.z)) - k.pitch) * u, -1.1, .55); }
}
// Begleitdrohnen: Sender ohne Mensch, suchen sich den nächsten Störer selbst
function begleiter(w) {
  const m = w.mulm, n = stufeVon(w, 'drohne'); for (let i = 0; i < 2; i++) { const id = 'b' + i; let s = w.sender.get(id); if (i >= n) { if (s) w.sender.delete(id); continue; } if (!s) w.sender.set(id, s = neuerBegleiter(id)); s.s = .5;
    let d0 = 24, z = null; const andere = [...w.sender.values()].filter((q) => q.bot && q !== s).map((q) => q.ziel); for (const g of w.gegner) { const d = Math.hypot(g.x - m.x, g.z - m.z) + (andere.includes(g.id) ? 9 : 0) - (s.ziel === g.id ? 4 : 0); if (d < d0 && freieSicht(w, g.x, g.y + g.r, g.z)) { d0 = d; z = g.id; } } if (z === null && w.boss && !w.boss.tot) { const l = bossZiele(w.boss).filter((q) => q.id !== 'kern'); if (l.length) z = l[i % l.length].id; } s.ziel = z; s.an = z !== null; }
}
function neuerBegleiter(id) { const s = neuerSender(id, '', '#e9f2f4'); s.bot = true; s.breite = 9; return s; }

function weltSchritt(w, dt, ein) {
  w.zeit += dt; w.ereignisse.length = 0; const m = w.mulm, k = w.kam;
  zielhilfe(w, dt, ein, [...w.sender.values()].some((s) => s.eigen && s.an)); kameraSchritt(w, dt, ein); begleiter(w); k.ruck = Math.max(0, k.ruck - dt * 2.2);
  let nr = 0; const cy = Math.cos(k.yaw), sy = Math.sin(k.yaw);
  for (const s of w.sender.values()) {
    zieleSender(s, dt, w);
    if (s.versteckt) s.da = false;
    else if (s.eigen) { s.px = m.x + Math.sin(m.blick) * .5; s.py = m.y + 1.5; s.pz = m.z + Math.cos(m.blick) * .5; }
    else { // Handys sind Drohnen: Sie starten aus dem Rucksack und fliegen ihrem eigenen Strahl nach
      if (!s.da || Math.hypot(s.px - m.x, s.pz - m.z) > 26) { s.da = true; s.flug = 0; s.px = m.x - Math.sin(m.blick) * .5; s.py = m.y + 1.2; s.pz = m.z - Math.cos(m.blick) * .5; w.ereignisse.push(['drohne', kurz(s.px), kurz(s.py), kurz(s.pz), s.farbe]); }
      s.flug = Math.min(1, (s.flug || 0) + dt / .9); const seite = nr % 2 ? -1 : 1, reihe = 2.5 + (nr >> 1) * 1.5, dx = s.wx - m.x, dz = s.wz - m.z, l = Math.hypot(dx, dz) || 1, vor = Math.min(s.an ? 3.6 : 1.6, l * .3) * s.flug;
      const zx = m.x + cy * reihe * seite * s.flug + dx / l * vor, zz = m.z - sy * reihe * seite * s.flug + dz / l * vor, zy = Math.max(m.y + 1.4 + 2.1 * sanft(0, .6, s.flug) + (nr >> 1) * .7, gelaende(zx, zz) + 1.6) + Math.sin(w.zeit * 2.1 + nr * 2) * .15, v = Math.min(1, dt * (s.flug < 1 ? 5 : 6.5));
      s.px += (zx - s.px) * v; s.py += (zy - s.py) * v; s.pz += (zz - s.pz) * v; nr++;
    }
    s.energie = {}; if (!s.bot) s.ziel = null; s.delta = null; s.laut = 1; s.fang = 0;
  }
  const aktiv = [...w.sender.values()].filter((s) => s.an && !w.sturz), alle = ziele(w);
  for (const s of w.sender.values()) { // auch wer nicht sendet, sieht, was er im Visier hat
    if (s.versteckt) continue; if (s.bot) { const z = zielOrt(w, s.ziel); if (z && w.boss) s.energie[s.ziel] = treffer(w, s, z.x, z.y, z.z, z.r, 50); stimmeEin(w, s, dt); continue; }
    let best = .2;
    for (const z of alle) { const e = treffer(w, s, z.x, z.y, z.z, z.r, z.reich); if (e > .05) s.energie[z.id] = e; if (e > best) { best = e; s.ziel = z.id; } }
    for (const g of w.gegner) { const e = treffer(w, s, g.x, g.y + g.r * .8, g.z, g.r, 38) * 1.15; if (e > best && freieSicht(w, g.x, g.y + g.r, g.z)) { best = e; s.ziel = g.id; } }
    if (w.boss) for (const z of bossZiele(w.boss)) { const e = treffer(w, s, z.x, z.y, z.z, z.r, 50); if (e > .05) s.energie[z.id] = e; if (e > best) { best = e; s.ziel = z.id; } }
    stimmeEin(w, s, dt);
  }
  const staerkster = (id, ab) => { let b = null; for (const s of aktiv) if (s.ziel === id && s.energie[id] > ab && (!b || s.energie[id] > b.energie[id])) b = s; return b; };

  // --- Sandschlucht: Trichter merkt sich den Ton, gegenüber summt die Kiste ---
  { const t = w.trichter, s = staerkster('trichter', .2), q = w.welle;
    if (s) { let f = s.f; s.delta = f - w.kiste.f; if (Math.abs(s.delta) < 1.5) { f = s.fang = w.kiste.f; s.delta = 0; } if (s.fang && !t.gefangen) w.ereignisse.push(['fang']); t.gefangen = !!s.fang; t.f = f; t.k = 1; t.live = true; }
    else { t.live = t.gefangen = false; t.k = Math.max(0, t.k - dt / (18 + 6 * stufeVon(w, 'hall'))); }
    const d = t.f - w.kiste.f; q.delta = t.k > 0 ? d : null; q.kraft = t.k; q.trieb = 0;
    q.fest += klemm((t.k > 0 ? klemm((8 - Math.abs(d)) / 5, 0, 1) * klemm(t.k * 8, 0, 1) : 0) - q.fest, -dt * 1.5, dt * 1.1);
    if (t.k > 0) { q.sp += (STUFEN_MASS / ((t.f + w.kiste.f) / 2) - q.sp) * Math.min(1, dt * 9); const v = klemm(d, -10, 10); q.vers += v * dt; q.trieb = v * q.sp; } }
  // --- Glas ---
  { const g = w.glas; if (!g.kaputt) { const s = staerkster('glas', .05); let a = 0; if (s) { a = Math.min(1.3, s.energie.glas * 1.3) / (1 + ((s.f - g.f) / 11) ** 2); s.delta = Math.abs(s.f - g.f) < 40 ? s.f - g.f : null; }
    g.a += (a - g.a) * Math.min(1, dt * 5); g.riss = klemm(g.riss + (g.a > .45 ? dt / 1.5 : -dt * .25), 0, 1);
    if (g.riss >= 1) { g.kaputt = true; k.ruck = .8; w.ereignisse.push(['klirr', g.x, g.y, g.z]); } } }
  // --- Windkanal: Lärm auslöschen ---
  { const l = w.laerm; if (!l.aus) { const s = staerkster('laerm', .22); let summe = 1;
    if (s) {
      const d = s.f - l.f; s.delta = d; l.phase += klemm(d, -14, 14) * dt; const p = ((l.phase % 1) + 1) % 1;
      if (Math.abs(d) < 2.2 && Math.abs(p - .5) < .1) { if (!l.fang) w.ereignisse.push(['fang']); l.fang = true; }
      if (Math.abs(d) > 2.2) l.fang = false; if (l.fang) { l.phase = .5; s.fang = l.f; s.delta = 0; l.hall = 9 + 3 * stufeVon(w, 'hall'); }
      const a = Math.min(1, s.energie.laerm * 1.8); summe = l.fang ? 0 : Math.sqrt(Math.max(0, 1 + a * a + 2 * a * Math.cos(2 * Math.PI * l.phase))) / (1 + a) * 1.25; s.laut = l.fang ? .05 : klemm(summe, .1, 1);
    } else { l.hall = Math.max(0, l.hall - dt); l.fang = l.hall > 0; if (l.hall > 0) summe = l.hall < 2 ? 1 - l.hall / 2 : 0; }
    l.summe += (summe - l.summe) * Math.min(1, dt * 14);
    if (Math.abs(m.x) < 10 && m.z < -91 && m.boden) { l.aus = true; l.summe = 0; w.ereignisse.push(['aus'], ['sagt', 'Hier hinten ist es windstill. Ich zieh dem Horn den Stecker.']); } } }
  // --- Harmonietor ---
  { const t = w.tor; if (!t.offen) { const s = staerkster('tor', .2); t.f = 0;
    if (s) {
      t.f = s.f; let i = 0, d = 1e9; KLAENGE.forEach((q, j) => { const e = s.f - q.r * TOR_TON; if (Math.abs(e) < Math.abs(d)) { d = e; i = j; } });
      s.delta = Math.abs(d) < 14 ? d : null; t.phase += klemm(d, -30, 30) * dt; if (Math.abs(d) < 2) { s.fang = t.f = KLAENGE[i].r * TOR_TON; s.delta = 0; }
      if (Math.abs(d) < 4 && t.klang[i] < 1) { t.klang[i] = Math.min(1, t.klang[i] + dt / 1.2); if (t.klang[i] >= 1) { w.ereignisse.push(['lampe', i]); ueberfall(w, -58, 0, i ? 'kkb' : 'kk'); } }
    }
    KLAENGE.forEach((q, i) => { if (t.klang[i] < 1 && (!s || Math.abs(s.f - q.r * TOR_TON) >= 4)) t.klang[i] = Math.max(0, t.klang[i] - dt * .5); });
    if (t.klang.every((q) => q >= 1)) { t.offen = true; k.ruck = .5; w.ereignisse.push(['tor']); }
  } else t.auf = Math.min(1, t.auf + dt * .6); }

  flossSchritt(w, dt, aktiv);
  gegnerSchritt(w, dt, aktiv);
  mulmSchritt(w, dt, ein);
  aufgabenSchritt(w, dt);
}

// ---------- Tonfloß ----------
// Zwei Strahlen mit gleichem Ton auf demselben Punkt über dem Abgrund: Dort trägt die Luft, und das Floß fährt dem Punkt nach.
// Wer loslässt, hinterlässt ein Echo. Es zählt als zweiter Strahl, sein Ton sinkt aber langsam. So geht es auch allein.
const ECHO_DAUER = 12, ECHO_SINKT = 1.2, FLOSS_Y = 3.2, flossHalb = (f) => klemm(900 / f, 1.6, 3.2), flossTempo = (f) => 4 + f * .006;
const ueberGrube = (x, z) => { const d = Math.hypot(x - GRUBEN[1].x, z - GRUBEN[1].z); return d < GRUBEN[1].r + 3 && d > 6; };
function flossSchritt(w, dt, aktiv) {
  const m = w.mulm, q = w.floss, k = w.kam; if (Math.hypot(m.x - GRUBEN[1].x, m.z - GRUBEN[1].z) > 48) { q.fest = 0; q.echo = null; q.delta = null; return; }
  const punkt = (s) => { if (s.ry > -.02) return null; const t = (FLOSS_Y - k.y) / s.ry; let x = k.x + s.rx * t, z = k.z + s.rz * t; const d = Math.hypot(x - m.x, z - m.z); if (t < 0) return null; if (d > 22) { x = m.x + (x - m.x) / d * 22; z = m.z + (z - m.z) / d * 22; } return ueberGrube(x, z) || (m.auf === 'floss') ? { s, x, z, f: s.f } : null; };
  const p = []; for (const s of w.sender.values()) { const h = punkt(s); if (s.an && !s.bot && h && (s.ziel === null || q.fest > .2)) { p.push(h); s.ort = h; } else { if (s.ort && !s.an) q.echo = { x: s.ort.x, z: s.ort.z, f: s.ort.f, rest: ECHO_DAUER }; s.ort = null; } }
  if (q.echo) { q.echo.rest -= dt; q.echo.f = Math.max(F_MIN, q.echo.f - ECHO_SINKT * dt); if (q.echo.rest <= 0) q.echo = null; }
  let paar = null; const pruefe = (a, b) => { const weit = Math.hypot(a.x - b.x, a.z - b.z), d = Math.abs(a.f - b.f); if (weit < (q.fest < .2 ? 5 : 12) && d < 60 && (!paar || weit + d < paar.wert)) paar = { a, b, wert: weit + d }; };
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) pruefe(p[i], p[j]); if (!paar && q.echo) for (const a of p) pruefe(a, q.echo);
  let soll = 0, zx = q.x, zz = q.z; q.delta = null;
  if (paar) {
    const { a, b } = paar; let d = a.f - b.f; if (!b.s) { b.x += (a.x - b.x) * Math.min(1, dt * 7); b.z += (a.z - b.z) * Math.min(1, dt * 7); }
    a.s.ziel = 'floss'; if (b.s) b.s.ziel = 'floss'; if (Math.abs(d) < 1.5) { d = 0; a.s.fang = b.f; if (b.s) b.s.fang = b.f; } a.s.delta = d; if (b.s) b.s.delta = -d;
    q.delta = d; soll = klemm((14 - Math.abs(d)) / 6, 0, 1); zx = (a.x + b.x) / 2; zz = (a.z + b.z) / 2;
    if (q.fest < .06) { q.x = zx; q.z = zz; q.vx = q.vz = 0; q.f = b.f; } q.f += ((a.f + b.f) / 2 - q.f) * Math.min(1, dt * 6);
  } else for (const a of p) if (a.s.ziel === null) a.s.ziel = 'floss';
  const alt = q.fest; q.fest = klemm(q.fest + klemm(soll - q.fest, -dt * .7, dt * 1.8), 0, 1); if (alt < .5 && q.fest >= .5) w.ereignisse.push(['fang']);
  const dx = zx - q.x, dz = zz - q.z, l = Math.hypot(dx, dz) || 1, v = Math.min(l * 1.6, flossTempo(q.f)) / l;
  q.vx += (dx * v - q.vx) * Math.min(1, dt * 4); q.vz += (dz * v - q.vz) * Math.min(1, dt * 4);
  const nx = q.x + q.vx * dt, nz = q.z + q.vz * dt, frei = (x, z) => gelaende(x, z) < FLOSS_Y + .1; const ax = q.x, az = q.z;
  if (frei(nx, q.z)) q.x = nx; else q.vx = 0; if (frei(q.x, nz)) q.z = nz; else q.vz = 0;
  q.y = FLOSS_Y + (q.delta ? Math.sin(w.zeit * 9) * .12 * Math.min(1, Math.abs(q.delta) / 5) : 0); if (m.auf === 'floss' && q.fest > .3) { m.x += q.x - ax; m.z += q.z - az; }
}

// ---------- Mulm ----------
const HOCH = 1.7, DICK = .5;
function sperren(w) { // bewegliche Wände
  const l = []; if (!w.glas.kaputt) l.push({ x: w.glas.x, z: w.glas.z, hx: 8, hz: .4, y0: -5, y1: 16 }); if (w.tor.auf < .7) l.push({ x: w.tor.x, z: w.tor.z, hx: .8, hz: 7, y0: -5, y1: 16 }); return l;
}
const imKlotz = (k, x, z, r) => (k.r ? Math.hypot(x - k.x, z - k.z) < k.r + r : Math.abs(x - k.x) < k.hx + r && Math.abs(z - k.z) < k.hz + r);
function boden(w, x, z, fuss) { // höchste Fläche, auf der man hier stehen könnte
  let y = gelaende(x, z), was = null; for (const k of KLOETZE) if (k.y1 > y && k.y1 <= fuss + .5 && imKlotz(k, x, z, .25)) { y = k.y1; was = k; }
  const q = w.welle; if (q.fest > .6) for (const n of knoten(q)) if (Math.abs(x - n.x) < 1.2 && Math.abs(z - n.z) < 1.9 && n.y > y && n.y <= fuss + .5) { y = n.y; was = 'sand'; }
  const f = w.floss; if (f.fest > .3 && Math.hypot(x - f.x, z - f.z) < flossHalb(f.f) + .3 && f.y > y && f.y <= fuss + .6) { y = f.y; was = 'floss'; }
  return [y, was];
}
function verletze(w, n, x, z) {
  const m = w.mulm; if (m.heil > 0 || m.dash > 0 || w.sturz > 0 || w.fertig) return; m.hp -= n; m.heil = 1.2; const d = Math.hypot(m.x - x, m.z - z) || 1; m.vx = (m.x - x) / d * 11; m.vz = (m.z - z) / d * 11; m.vy = Math.max(m.vy, 4); m.boden = false; w.kam.ruck = .6;
  w.ereignisse.push(['autsch']); if (m.hp <= 0) stirb(w);
}
function stirb(w) { w.sturz = 1.6; w.stuerze++; w.mulm.hp = Math.max(0, w.mulm.hp); w.ereignisse.push(['sturz']); }
function mulmSchritt(w, dt, ein) {
  const m = w.mulm, k = w.kam;
  if (w.sturz > 0) {
    w.sturz -= dt; if (w.sturz > 0) return; w.sturz = 0; const ganz = m.hp <= 0, o = ganz || !m.sicher ? BAKEN[w.bake] : m.sicher; m.x = o.x; m.z = o.z; m.y = o.y + .1; m.vx = m.vy = m.vz = 0; m.heil = 2; m.auf = null;
    if (ganz) { m.hp = m.max; if (w.boss) w.boss.uhr = 3; w.kugeln.length = w.ringe.length = 0; w.gegner = []; w.lager.forEach((l) => (l.wach = false)); } k.fy = undefined; return;
  }
  m.heil = Math.max(0, m.heil - dt); m.dashUhr = Math.max(0, m.dashUhr - dt); m.bass = Math.max(0, m.bass - dt);
  const cy = Math.cos(k.yaw), sy = Math.sin(k.yaw), tempo = 9 * (ein.zielen ? .6 : 1) * (1 + .12 * stufeVon(w, 'sohle')); let lx = (cy * ein.x + sy * -ein.y), lz = (-sy * ein.x + cy * -ein.y); const l = Math.hypot(lx, lz); if (l > 1) { lx /= l; lz /= l; }
  if (ein.dash && m.dashUhr <= 0) { m.dash = .2; m.dashUhr = .9; const b = l > .1 ? Math.atan2(lx, lz) : m.blick; m.vx = Math.sin(b) * 27; m.vz = Math.cos(b) * 27; m.vy = Math.max(0, m.vy); w.ereignisse.push(['dash']); }
  if (m.dash > 0) m.dash -= dt; else { const g = Math.min(1, dt * (m.boden ? 13 : 4.5)); m.vx += (lx * tempo - m.vx) * g; m.vz += (lz * tempo - m.vz) * g; }
  const la = w.laerm; m.geweht = !la.aus && Math.abs(m.x) < 10 && m.z < -46 && m.z > -91 && la.summe > .2 ? la.summe : 0; let schub = 0;
  if (m.geweht) { const deckung = KLOETZE.some((q) => q.art === 'panzer' && Math.abs(m.x - q.x) < q.hx + .3 && m.z > q.z && m.z < q.z + 4.5); if (!deckung) schub = 15 * m.geweht; }
  const zielen = ein.zielen || [...w.sender.values()].some((s) => s.eigen && s.an), soll = zielen ? k.yaw + Math.PI : l > .15 ? Math.atan2(lx, lz) : m.blick; m.blick = winkelNah(m.blick + winkelNah(soll - m.blick) * Math.min(1, dt * 14));
  // springen
  if (m.boden) { m.zuletztBoden = w.zeit; m.luft = stufeVon(w, 'feder'); } if (ein.sprung) m.wunsch = w.zeit;
  if (w.zeit - (m.wunsch ?? -9) < .13) { const vomBoden = w.zeit - m.zuletztBoden < .12; if (vomBoden || m.luft > 0) { if (!vomBoden) m.luft--; m.vy = 10.5; m.boden = false; m.zuletztBoden = m.wunsch = -9; w.ereignisse.push(['sprung']); } }
  if (!ein.halten && m.vy > 4 && !m.geworfen) m.vy -= 26 * dt; m.vy = Math.max(-30, m.vy - (m.dash > 0 ? 0 : 25) * dt);
  // Bass-Schlag: ein Druckstoß rundum
  if (ein.bass && m.bass <= 0) bassSchlag(w);
  if (m.auf === 'sand') { m.x += w.welle.trieb * dt * (w.welle.x2 - w.welle.x1) / w.welle.L; }
  // seitlich, jede Achse für sich, damit man an Wänden entlangrutscht
  const waende = [...KLOETZE, ...sperren(w)], frei = (x, z) => {
    const h = gelaende(x, z), hier = gelaende(m.x, m.z), weg = Math.hypot(x - m.x, z - m.z) || 1; if (h > m.y + .1 && (h - hier) / weg > 1.25) return false; if (h > m.y + 1.2) return false;
    return !waende.some((q) => q.y1 > m.y + .5 && q.y0 < m.y + HOCH && imKlotz(q, x, z, DICK) && !imKlotz(q, m.x, m.z, DICK - .02));
  };
  const nx = m.x + m.vx * dt, nz = m.z + (m.vz + schub) * dt; if (frei(nx, m.z)) m.x = nx; else m.vx = 0; if (frei(m.x, nz)) m.z = nz; else m.vz = 0;
  for (const q of waende) if (q.y1 > m.y + .5 && q.y0 < m.y + HOCH && imKlotz(q, m.x, m.z, DICK - .02)) { // steckt drin: hinaus
    if (q.r) { const d = Math.hypot(m.x - q.x, m.z - q.z) || .1; m.x = q.x + (m.x - q.x) / d * (q.r + DICK); m.z = q.z + (m.z - q.z) / d * (q.r + DICK); } else { const a = q.hx + DICK - Math.abs(m.x - q.x), b = q.hz + DICK - Math.abs(m.z - q.z); if (a < b) m.x += Math.sign(m.x - q.x || 1) * a; else m.z += Math.sign(m.z - q.z || 1) * b; } }
  // hoch und runter
  const war = m.boden, alt = m.y; m.y += m.vy * dt; const [b, was] = boden(w, m.x, m.z, Math.max(alt, m.y)); m.boden = false; m.auf = null;
  if (m.y <= b || (war && m.vy <= 0 && m.y - b < .45)) {
    if (was && was.feder && m.vy < -2) { m.y = b; m.vy = 19; m.geworfen = true; w.ereignisse.push(['feder', m.x, m.y, m.z]); }
    else { m.y = b; if (!war && m.vy < -6) w.ereignisse.push(['landung']); m.vy = 0; m.boden = true; m.geworfen = false; m.auf = typeof was === 'string' ? was : null; if (!was && b > 0 && Math.abs(gelaende(m.x + 1.6, m.z) - b) < 1 && Math.abs(gelaende(m.x - 1.6, m.z) - b) < 1 && Math.abs(gelaende(m.x, m.z + 1.6) - b) < 1 && Math.abs(gelaende(m.x, m.z - 1.6) - b) < 1) m.sicher = { x: m.x, y: b, z: m.z }; }
  }
  if (m.boden && !m.auf && Math.abs(m.y - gelaende(m.x, m.z)) < .05) { // zu steil zum Stehen: abrutschen, auch nicht hochhüpfen
    const gx = (gelaende(m.x + .5, m.z) - gelaende(m.x - .5, m.z)), gz = (gelaende(m.x, m.z + .5) - gelaende(m.x, m.z - .5)), g = Math.hypot(gx, gz);
    if (g > 1.25) { m.boden = false; m.zuletztBoden = -9; m.luft = 0; const v = 9 * dt; m.x -= gx / g * v; m.z -= gz / g * v; m.vx = -gx / g * 5; m.vz = -gz / g * 5; m.y = Math.max(m.y - 9 * dt, gelaende(m.x, m.z)); m.vy = -2; }
  }
  if (m.y < -9) { m.hp--; stirb(w); }
  const v = Math.hypot(m.vx, m.vz); if (m.boden && v > 1) { const a = m.lauf; m.lauf += v * dt * 1.15; if (Math.floor(a / Math.PI) !== Math.floor(m.lauf / Math.PI)) w.ereignisse.push(['schritt']); }
}

// ---------- Aufgaben: kommen nach und nach ----------
function sage(w, t) { w.ereignisse.push(['sagt', t]); }
const HINWEISE = [null, null, 'Drüben summt eine Kiste mit 330 Hz. Triffst du im Trichter denselben Ton, trägt dich der Sand.', 'Das Horn bläst mich weg! Gleicher Ton im Gegentakt löscht den Lärm aus. Hinter den Platten ist Windschatten.', 'Das Tor will drei Klänge zum Grundton 264 Hz: mal 4/3, mal 3/2 und mal 2.', 'Ein Abgrund. Zwei gleiche Töne auf einem Punkt tragen mich. Allein: senden, loslassen, nochmal auf dieselbe Stelle.', 'Die Membranen da federn noch. Draufspringen!', 'Alte Schüsseln. Von ganz oben sieht man bestimmt was.', 'Ein Wald aus Antennen. Hier rauscht es ganz schön.'];
function aufgabenSchritt(w, dt) {
  const m = w.mulm, spaeter = (id, ab, t) => { if (!w['g' + id] && w.zeit > ab) { w['g' + id] = 1; sage(w, t); } };
  if (w.stufe === 0) { spaeter(1, 1.2, 'Der Mast ist tot und die Tür ist aus Glas. Jedes Glas hat einen Eigenton. Such ihn!'); if (w.glas.kaputt && m.z < 63) { w.stufe = 1; sage(w, 'Frei! Aber da draußen rauscht es … Störer. Draufhalten! Mein Sender findet ihren Eigenton von selbst, bis sie zerspringen.'); } }
  if (w.stufe === 1 && Math.hypot(m.x, m.z) < 21) { w.stufe = 2; sage(w, 'Dem Mast fehlen vier Verstärkerröhren. Ich empfange vier Signale, ganz schwach. Schau auf den Kompass.'); }
  BAKEN.forEach((b, i) => { const d = Math.hypot(m.x - b.x, m.z - b.z); if (!w.kennt[i] && d < 17) { w.kennt[i] = true; w.ereignisse.push(['entdeckt', b.name]); if (HINWEISE[i]) sage(w, HINWEISE[i]); } if (d < 3 && Math.abs(m.y - b.y) < 3 && (w.bake !== i || m.hp < m.max)) { if (!w.bakenAn[i] || m.hp < m.max) w.ereignisse.push(['bake']); w.bakenAn[i] = true; w.bake = i; m.hp = m.max; } });
  ROEHREN.forEach((r, i) => { if (w.roehren[i] === 0 && Math.hypot(m.x - r.x, m.y + 1 - r.y, m.z - r.z) < 2) { w.roehren[i] = 1; w.ereignisse.push(['roehre']); const n = w.roehren.filter((q) => !q).length; sage(w, n ? `Eine Röhre! Noch ${n === 1 ? 'eine' : n}. Steck sie in den Mast oder such gleich weiter.` : 'Das war die letzte Röhre. Zurück zum Mast!'); if (i === 0) { w.trichter.k = 1; w.trichter.f = 330; } } });
  if (w.stufe === 2 && Math.hypot(m.x, m.z) < 11) { w.roehren.forEach((r, i) => { if (r === 1) { w.roehren[i] = 2; w.ereignisse.push(['steckt', i]); } }); if (w.roehren.every((r) => r === 2)) { w.stufe = 3; w.boss = neuerBoss(); w.gegner = []; w.kam.ruck = 1; w.ereignisse.push(['boss']); sage(w, 'DER STÖRSENDER! Zerleg seine vier Antennen! Über die Druckwellen springen!'); } }
  FUNKEN.forEach((f, i) => { if (w.funken[i] && Math.hypot(m.x - f.x, m.y + 1 - f.y, m.z - f.z) < 1.8) { w.funken[i] = false; w.offen++; w.ereignisse.push(['funke', w.funken.filter((q) => !q).length]); } });
  // Rückweg aus der Sandschlucht: Mit der Röhre in der Hand bleibt die Treppe stehen
  if (w.roehren[0] > 0 && m.x > 57) { w.trichter.k = Math.max(w.trichter.k, .5); w.trichter.f = 330; }
  if (w.roehren[3] > 0 && Math.hypot(m.x - GRUBEN[1].x, m.z - GRUBEN[1].z) < 6 && !w.grueckweg) { w.grueckweg = 1; sage(w, 'Zurück geht es wieder mit dem Floß. Oder ihr schaut, wie weit man springen kann.'); }
  if (w.schrott >= w.naechster) { w.schrott -= w.naechster; w.naechster += 5; w.offen++; }
  if (w.offen > 0 && !w.wahl.length && !w.sturz) { w.wahl = Object.keys(BAUSTEINE).filter((b) => stufeVon(w, b) < (b === 'feder' ? 1 : b === 'drohne' ? 2 : b === 'band' ? 3 : 4)).sort(() => Math.random() - .5).sort((a, b) => (w.naechster < 14 && !stufeVon(w, 'drohne') ? (b === 'drohne') - (a === 'drohne') : 0)).slice(0, 3); /* die erste Auswahl hat immer die Drohne dabei */ if (w.wahl.length) w.ereignisse.push(['wahl']); else w.offen = 0; }
}
function nimmBaustein(w, i) { const b = w.wahl[i]; if (!b) return; w.bau[b] = stufeVon(w, b) + 1; if (b === 'herz') { w.mulm.max++; w.mulm.hp = w.mulm.max; } w.wahl = []; w.offen--; }
