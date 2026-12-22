// Möwen, Krebs, Brötchen, Kleckse. Alle schauen nach rechts und sitzen um (0,0).
const TINTE = '#12324a', WEISS = '#fffaf0', GRAU = '#9fb6c1', DUNKEL = '#2a3f4d', SCHNABEL = '#f8b230', FUSS = '#f0803c';
function form(x, fuell, strich, pfad) { x.beginPath(); pfad(x); if (fuell) { x.fillStyle = fuell; x.fill(); } if (strich) { x.strokeStyle = TINTE; x.lineWidth = strich; x.lineJoin = x.lineCap = 'round'; x.stroke(); } }

function broetchen(x, s = 1) {
  x.save(); x.scale(s, s);
  form(x, '#c97a35', 4, (c) => c.roundRect(-34, 0, 68, 17, [4, 4, 14, 14]));
  form(x, '#7cc15a', 3, (c) => { c.moveTo(-38, 2); for (let i = 0; i < 6; i++) c.quadraticCurveTo(-32 + i * 13, 10, -25 + i * 13, 1); c.lineTo(36, -5); c.lineTo(-36, -5); c.closePath(); });
  form(x, '#cfe0e8', 3.5, (c) => { c.moveTo(-32, -7); c.quadraticCurveTo(4, -15, 36, -7); c.lineTo(52, -17); c.lineTo(49, -4); c.lineTo(53, 6); c.lineTo(37, -1); c.quadraticCurveTo(0, 4, -32, -1); c.closePath(); });
  form(x, '#eba651', 4, (c) => { c.moveTo(-34, -8); c.bezierCurveTo(-34, -36, 34, -36, 34, -8); c.closePath(); });
  x.fillStyle = '#fff3cf'; for (const [a, b] of [[-14, -21], [2, -25], [16, -19]]) { x.beginPath(); x.ellipse(a, b, 3.4, 1.8, -.4, 0, 7); x.fill(); }
  x.restore();
}
function fluegel(x, f, farbe, spitze) { // f: 1 = ganz oben, -1 = ganz unten
  const a = 1 - Math.abs(f), tx = -46 - 26 * a, ty = -12 - 128 * f, d = 13 * a;
  form(x, farbe, 5, (c) => { c.moveTo(24, -14); c.quadraticCurveTo(34, -14 - 48 * f - d, 12, -14 - 84 * f - d); c.quadraticCurveTo(-10, -12 - 122 * f - d, tx, ty); c.quadraticCurveTo(-44 - 12 * a, -10 - 84 * f, -36 - 10 * a, -10 - 52 * f); c.quadraticCurveTo(-34, -16 - 14 * f, -32, -8); c.closePath(); });
  form(x, spitze, 4, (c) => { c.moveTo(-7 - 9 * a, -12 - 104 * f - d); c.quadraticCurveTo(-22, -12 - 121 * f - d * .6, tx, ty); c.quadraticCurveTo(-46 - 12 * a, -10 - 96 * f, -41 - 12 * a, -10 - 78 * f); c.closePath(); });
}
function kopfTeile(x, o, augeX = 55, augeY = -37) {
  const s = klemm(o.schrei || 0, 0, 1);
  if (s > .05) form(x, '#a8322c', 0, (c) => { c.moveTo(66, -28); c.lineTo(100, -20); c.lineTo(94, -14 + 18 * s); c.lineTo(64, -16); c.closePath(); });
  form(x, '#eb9a1f', 4, (c) => { c.moveTo(64, -25); c.lineTo(96, -17 + 22 * s); c.quadraticCurveTo(80, -10 + 14 * s, 62, -13); c.closePath(); });
  form(x, SCHNABEL, 4, (c) => { c.moveTo(67, -41); c.quadraticCurveTo(94, -41, 110, -23); c.quadraticCurveTo(109, -11, 101, -17); c.quadraticCurveTo(86, -22, 66, -23); c.closePath(); });
  form(x, '#fff', 4, (c) => c.arc(augeX, augeY, 11, 0, 7));
  if (o.tot) { x.strokeStyle = TINTE; x.lineWidth = 4; x.beginPath(); for (const q of [-1, 1]) { x.moveTo(augeX - 5, augeY - 5 * q); x.lineTo(augeX + 5, augeY + 5 * q); } x.stroke(); }
  else { const b = o.blick || [1, 0]; form(x, o.rotauge ? '#ff2a1c' : TINTE, 0, (c) => c.arc(augeX + b[0] * 5, augeY + b[1] * 5, o.rotauge ? 7 : 5, 0, 7)); form(x, null, 5, (c) => { c.moveTo(augeX - 15, augeY - 14); c.lineTo(augeX + 9, augeY - 9); }); }
}
const RUMPF = (c) => { c.moveTo(-70, 2); c.bezierCurveTo(-50, -22, -10, -30, 22, -32); c.bezierCurveTo(28, -62, 72, -64, 75, -32); c.bezierCurveTo(76, -12, 60, -8, 51, -1); c.bezierCurveTo(42, 28, 0, 36, -30, 23); c.bezierCurveTo(-50, 17, -62, 10, -70, 2); c.closePath(); };
function rumpf(x, farbe = WEISS) {
  form(x, farbe, 5, (c) => { c.moveTo(-58, -6); c.lineTo(-106, -15); c.lineTo(-99, -3); c.lineTo(-107, 8); c.lineTo(-56, 13); });
  form(x, farbe, 0, RUMPF); x.save(); x.beginPath(); RUMPF(x); x.clip(); x.fillStyle = '#cddfe2'; x.beginPath(); x.ellipse(-2, 30, 76, 21, -.12, 0, 7); x.fill(); x.restore(); form(x, null, 5, RUMPF);
}
const gefieder = (l) => { for (const e of l) if (GEFIEDER[e]) return GEFIEDER[e]; return GEFIEDER.normal; };
function moeweFlug(x, o) { // o.extras = Liste der Ausrüstung, siehe putz()
  const l = o.extras || [], hat = (e) => l.includes(e), [bauch, schwinge, hinten] = gefieder(l), t = o.zeit || 0; if (hat('jet')) duese(x, t); if (hat('ur')) heiligenschein(x, t); if (hat('sense')) sense(x);
  fluegel(x, o.flap * .86, hinten, hat('zilla') ? '#2d5a38' : DUNKEL);
  if (hat('panzer')) panzerwanne(x, t); else for (const q of [0, 14]) { x.strokeStyle = FUSS; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-22 + q, 22); x.quadraticCurveTo(-40 + q, o.tot ? 6 : 32, -58 + q, 24); x.stroke(); }
  if (hat('kiste')) { form(x, null, 4, (c) => { c.moveTo(-12, 28); c.lineTo(-12, 62); }); x.save(); x.translate(-12, 88); kisteBild(x, t); x.restore(); }
  if (hat('hydra') || hat('hydraboss')) for (const w of hat('hydraboss') ? [-.95, .75] : [-.75]) { x.save(); x.translate(20, -10); x.rotate(w); form(x, bauch, 5, (c) => c.roundRect(0, -15, 84, 28, 12)); x.translate(26, 28); form(x, bauch, 5, (c) => c.arc(50, -36, 24, 0, 7)); kopfTeile(x, { ...o, schrei: .6 }); x.restore(); }
  rumpf(x, bauch); if (hat('zilla')) for (let i = 0; i < 5; i++) form(x, '#2d5a38', 4, (c) => { const a = -62 + i * 17; c.moveTo(a, -10 - i * 4); c.lineTo(a - 8, -36 - i * 5); c.lineTo(a + 14, -14 - i * 4); }); if (hat('ur')) for (let i = 0; i < 9; i++) funkel(x, -50 + (i * 37) % 96, -14 + (i * 23) % 34, 5 + 3 * Math.sin(t * 4 + i)); if (hat('weste')) weste(x);
  if (o.ladung) for (let i = 0; i < Math.min(3, +o.ladung || 1); i++) { x.save(); x.translate(102, i * 24); x.rotate(.25); broetchen(x, .95); x.restore(); }
  kopfTeile(x, { ...o, rotauge: hat('laser') }); for (const e of l) kopfputz(x, e, t); fluegel(x, o.flap, schwinge, hat('zilla') ? '#2d5a38' : DUNKEL);
  if (hat('jet')) form(x, '#d7dee2', 4.5, (c) => c.roundRect(-44, -34, 52, 22, 10)); if (hat('gold')) for (let i = 0; i < 4; i++) { const u = (t * .9 + i * .27) % 1, a = i * 2.1 + 1; funkel(x, Math.cos(a) * 88, Math.sin(a) * 60 - 10, 15 * Math.sin(u * Math.PI)); }
}
function moeweSitzt(x, o) { // Füße bei y = 0
  const l = o.extras || [], [bauch, schwinge] = gefieder(l); x.save(); x.translate(0, -48);
  x.strokeStyle = FUSS; x.lineWidth = 7; x.lineCap = 'round'; for (const q of [-12, 10]) { x.beginPath(); x.moveTo(q, 22); x.lineTo(q, 47); x.lineTo(q + 14, 48); x.stroke(); }
  x.rotate(-.1 + .1 * Math.sin((o.zeit || 0) * 2.4)); rumpf(x, bauch); if (l.includes('weste')) weste(x); kopfTeile(x, { ...o, rotauge: l.includes('laser') }); for (const e of l) kopfputz(x, e, o.zeit || 0);
  form(x, schwinge, 5, (c) => { c.moveTo(26, -14); c.bezierCurveTo(2, -30, -40, -20, -78, -2); c.bezierCurveTo(-46, 18, 4, 20, 26, -14); c.closePath(); });
  form(x, DUNKEL, 4, (c) => { c.moveTo(-52, -13); c.lineTo(-112, 6); c.quadraticCurveTo(-76, 14, -46, 9); c.closePath(); });
  x.restore();
}
function moeweGlotzt(x, o) { // von vorn, bildschirmgroß. (0,0) = Scheitel
  const s = klemm(o.schrei, 0, 1), p = o.blick, K = (c) => { c.moveTo(-190, 470); c.bezierCurveTo(-190, 300, -142, 250, -132, 150); c.bezierCurveTo(-124, -46, 124, -46, 132, 150); c.bezierCurveTo(142, 250, 190, 300, 190, 470); c.closePath(); };
  form(x, WEISS, 0, K); x.save(); x.beginPath(); K(x); x.clip(); x.fillStyle = '#cddfe2'; x.beginPath(); x.ellipse(120, 330, 90, 270, .1, 0, 7); x.fill(); x.restore(); form(x, null, 9, K);
  form(x, null, 7, (c) => { c.moveTo(-14, -2); c.quadraticCurveTo(-26, -34, -8, -44); c.moveTo(6, -2); c.quadraticCurveTo(12, -38, 34, -36); });
  for (const q of [-1, 1]) { form(x, '#fff', 8, (c) => c.arc(q * 56, 92, 55, 0, 7)); form(x, SCHNABEL, 0, (c) => c.arc(q * 56 + p[0] * 24, 92 + p[1] * 24, 27, 0, 7)); form(x, TINTE, 0, (c) => c.arc(q * 56 + p[0] * 26, 92 + p[1] * 26, 17, 0, 7)); form(x, '#fff', 0, (c) => c.arc(q * 56 + p[0] * 26 - 6, 92 + p[1] * 26 - 7, 5, 0, 7)); }
  form(x, null, 13, (c) => { c.moveTo(-118, 26); c.lineTo(-22, 58); c.moveTo(118, 26); c.lineTo(22, 58); });
  if (s > .03) form(x, '#a8322c', 7, (c) => c.ellipse(0, 196, 48, 14 + 50 * s, 0, 0, 7));
  if (s > .03) form(x, '#ef7d72', 0, (c) => c.ellipse(0, 212 + 28 * s, 26, 6 + 15 * s, 0, 0, 7));
  form(x, SCHNABEL, 8, (c) => { c.moveTo(-62, 164); c.quadraticCurveTo(0, 98, 62, 164); c.quadraticCurveTo(34, 206 - 14 * s, 0, 226 - 26 * s); c.quadraticCurveTo(-34, 206 - 14 * s, -62, 164); c.closePath(); });
  form(x, TINTE, 0, (c) => { c.ellipse(-16, 152, 4, 8, .4, 0, 7); c.ellipse(16, 152, 4, 8, -.4, 0, 7); });
}
function krebs(x, t) {
  const w = Math.sin(t * 22) * 5; x.strokeStyle = TINTE; x.lineCap = 'round'; for (const [farbe, br] of [[TINTE, 9], ['#e2492f', 4]]) { x.strokeStyle = farbe; x.lineWidth = br; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(q * 20, -10); x.lineTo(q * (38 + i * 5), -16 + i * 6); x.lineTo(q * (44 + i * 5), 2 + (i % 2 ? w : -w)); x.stroke(); } }
  for (const q of [-1, 1]) { form(x, '#f26a4a', 4, (c) => { c.moveTo(q * 26, -24); c.quadraticCurveTo(q * 46, -34, q * 40, -50 + w); c.lineTo(q * 48, -42 + w); c.lineTo(q * 56, -52 + w); c.quadraticCurveTo(q * 62, -28, q * 34, -20); c.closePath(); }); form(x, TINTE, 4, (c) => { c.moveTo(q * 9, -28); c.lineTo(q * 10, -42); }); form(x, '#fff', 3.5, (c) => c.arc(q * 10, -45, 7, 0, 7)); form(x, TINTE, 0, (c) => c.arc(q * 10 + 2, -45, 3, 0, 7)); }
  form(x, '#f26a4a', 5, (c) => c.ellipse(0, -16, 32, 19, 0, 0, 7));
}
function schafsfigur(x, nass, t) {
  x.strokeStyle = TINTE; x.lineWidth = 6; x.lineCap = 'round'; for (const q of [-14, -5, 9, 17]) { x.beginPath(); x.moveTo(q, -10); x.lineTo(q, 4); x.stroke(); }
  const B = (c) => { for (const [a, b, r] of [[-20, -20, 13], [-8, -30, 14], [9, -30, 14], [21, -20, 13], [0, -16, 20]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); } };
  form(x, null, 7, B); form(x, nass > .1 ? '#c4dce6' : WEISS, 0, B); form(x, DUNKEL, 3, (c) => c.ellipse(31, -28 + Math.sin(t) * 1.5, 11, 8, .5, 0, 7)); form(x, '#fff', 0, (c) => c.arc(33, -31 + Math.sin(t) * 1.5, 2.6, 0, 7));
}
const KLECKS = new Map();
function klecksPfad(samen) { // unregelmäßiger Fladen mit Nasen, einmal würfeln und merken
  if (KLECKS.has(samen)) return KLECKS.get(samen); let z = samen; const w = () => ((z = (z * 16807 + 11) % 2147483647) / 2147483647); w(); w();
  const n = 15, p = new Path2D(), r = Array.from({ length: n }, (_, i) => (i % 2 ? .66 + w() * .16 : .82 + w() * .28)), q = (i) => { const a = (i % n) / n * 6.283; return [Math.cos(a) * r[i % n], Math.sin(a) * r[i % n]]; };
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(q(n - 1), q(0)); p.moveTo(...s); for (let i = 0; i < n; i++) { s = m(q(i), q(i + 1)); p.quadraticCurveTo(...q(i), ...s); } p.closePath();
  for (let i = 0; i < 6; i++) { const a = w() * 6.283, d = 1.12 + w() * .3, g = .04 + w() * .07; p.moveTo(Math.cos(a) * d + g, Math.sin(a) * d); p.arc(Math.cos(a) * d, Math.sin(a) * d, g, 0, 7); }
  const f = { p, nasen: Array.from({ length: 4 }, () => [w() * 1.1 - .55, .3 + w() * .35, .055 + w() * .05]) }; if (KLECKS.size > 30) KLECKS.clear(); KLECKS.set(samen, f); return f;
}

// ---------- Aufgerüstete Möwen ----------
const GEFIEDER = { normal: [WEISS, GRAU, '#7f98a6'], gold: ['#ffe27a', '#f2b430', '#cf8f1c'], robo: ['#c9d6dc', '#8fa3ae', '#6d828e'], koenigin: ['#ffe9f2', '#c99bd8', '#a57ab8'], zilla: ['#7fbf6a', '#58964f', '#3f7440'], zombie: ['#b9d38c', '#8aa565', '#6b8450'], cthul: ['#7fae9c', '#5a8a86', '#416a6e'], sense: ['#3a3f52', '#2b2f40', '#20222f'], ur: ['#2a1c5c', '#4a3199', '#34227a'], hydraboss: ['#f2b8a0', '#d07a62', '#a65a48'], tarn: ['#a9c3c4', '#8dabae', '#73949a'], ninja: ['#4b5563', '#374151', '#273040'], quant: ['#d6c8ff', '#a893ee', '#836cd0'], general: ['#dfe3c8', '#8b9668', '#6d7850'] };
const funkel = (x, a, b, r) => form(x, '#ffffff', 0, (c) => { for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, q = i % 2 ? r * .28 : r; c.lineTo(a + Math.cos(w) * q, b + Math.sin(w) * q); } });
function duese(x, t) { for (const [f, l, d] of [['#ff7a2e', 78, 13], ['#ffd24a', 48, 8]]) form(x, f, 0, (c) => { c.moveTo(-42, -23 - d); c.quadraticCurveTo(-60 - l * .5, -23 - d, -46 - l * (1 + .25 * Math.sin(t * 50)), -20); c.quadraticCurveTo(-60 - l * .5, -23 + d, -42, -23 + d); c.closePath(); }); }
function kopfputz(x, was, t) {
  if (was === 'topf') { form(x, '#8fa3ae', 4.5, (c) => { c.moveTo(18, -53); c.lineTo(22, -88); c.lineTo(76, -92); c.lineTo(82, -57); c.closePath(); }); form(x, '#aebfc8', 0, (c) => c.rect(30, -84, 10, 26)); form(x, '#6d828e', 4.5, (c) => c.roundRect(10, -61, 80, 10, 5)); form(x, null, 6, (c) => { c.moveTo(18, -72); c.quadraticCurveTo(-8, -80, -16, -66); }); }
  else if (was === 'kapitaen') { form(x, '#1c3f6e', 4, (c) => { c.moveTo(16, -58); c.quadraticCurveTo(8, -92, 48, -94); c.quadraticCurveTo(86, -92, 82, -62); c.closePath(); }); form(x, '#fffaf0', 3.5, (c) => c.ellipse(48, -88, 38, 11, 0, 0, 7)); form(x, TINTE, 3, (c) => { c.moveTo(62, -62); c.quadraticCurveTo(90, -66, 102, -55); c.quadraticCurveTo(84, -53, 62, -56); c.closePath(); }); form(x, '#ffc531', 3, (c) => c.arc(56, -72, 7, 0, 7)); form(x, '#f5f1e4', 3.5, (c) => { c.moveTo(38, -14); c.quadraticCurveTo(44, 16, 62, 22); c.quadraticCurveTo(78, 8, 74, -10); c.closePath(); }); }
  else if (was === 'robo') { form(x, '#6d828e', 3.5, (c) => { c.moveTo(46, -62); c.lineTo(42, -92); }); form(x, Math.sin(t * 8) > 0 ? '#ff3b2f' : '#8a2a24', 3.5, (c) => c.arc(42, -95, 7, 0, 7)); form(x, '#ff3b2f', 4, (c) => c.arc(56, -37, 13, 0, 7)); form(x, '#ffd0c8', 0, (c) => c.arc(56 + 6 * Math.sin(t * 5), -37, 4, 0, 7)); for (const [a, b] of [[-30, -8], [-8, 14], [18, -20], [30, 10]]) form(x, '#6d828e', 2, (c) => c.arc(a, b, 3.6, 0, 7)); }
  else if (was === 'weste') {} else if (was === 'ninja') { form(x, '#20222f', 4, (c) => { c.moveTo(22, -46); c.quadraticCurveTo(48, -70, 76, -44); c.lineTo(76, -26); c.lineTo(66, -26); c.lineTo(66, -44); c.lineTo(40, -44); c.lineTo(28, -24); c.closePath(); }); form(x, '#e2492f', 3, (c) => { c.moveTo(26, -48); c.lineTo(-14, -62 + 6 * Math.sin(t * 9)); c.lineTo(-10, -48 + 6 * Math.sin(t * 9)); c.closePath(); }); }
  else if (was === 'heiler') { form(x, '#fff', 4, (c) => { c.moveTo(20, -56); c.lineTo(26, -84); c.lineTo(76, -84); c.lineTo(80, -56); c.closePath(); }); form(x, '#e2492f', 0, (c) => { c.rect(45, -82, 9, 24); c.rect(38, -74, 24, 8); }); }
  else if (was === 'klon') { form(x, null, 4, (c) => { c.moveTo(38, -60); c.lineTo(30, -84); c.moveTo(56, -61); c.lineTo(62, -86); }); for (const [a, b] of [[30, -88], [62, -90]]) form(x, '#7be04b', 3, (c) => c.arc(a, b, 7, 0, 7)); }
  else if (was === 'zombie') { form(x, '#7e9a5a', 0, (c) => { c.ellipse(-20, 4, 12, 7, .3, 0, 7); c.ellipse(14, -16, 8, 5, 0, 0, 7); }); form(x, null, 3, (c) => { c.moveTo(28, -50); c.lineTo(44, -56); for (let i = 0; i < 3; i++) { c.moveTo(31 + i * 5, -56 - i); c.lineTo(33 + i * 5, -47 - i); } }); }
  else if (was === 'laser') { form(x, '#ff3b2f', 0, (c) => c.arc(55, -37, 5 + 2 * Math.sin(t * 20), 0, 7)); x.strokeStyle = '#ff3b2f88'; x.lineWidth = 4; x.beginPath(); x.arc(55, -37, 16 + 4 * Math.sin(t * 12), 0, 7); x.stroke(); }
  else if (was === 'quant') { x.strokeStyle = '#a765ff'; x.lineWidth = 3.5; for (const w of [0, 1.05, 2.1]) { x.beginPath(); x.ellipse(0, -8, 104, 32, w + t, 0, 7); x.stroke(); } }
  else if (was === 'koenig') { form(x, '#ffc531', 4, (c) => { c.moveTo(26, -58); c.lineTo(22, -86); c.lineTo(38, -72); c.lineTo(50, -92); c.lineTo(62, -72); c.lineTo(78, -86); c.lineTo(74, -58); c.closePath(); }); x.strokeStyle = '#ffe27a90'; x.lineWidth = 5; x.beginPath(); x.arc(0, -8, 122 + 5 * Math.sin(t * 5), 0, 7); x.stroke(); }
  else if (was === 'koch') { form(x, '#fff', 4, (c) => { c.moveTo(28, -58); c.lineTo(28, -76); c.bezierCurveTo(4, -82, 16, -108, 36, -100); c.bezierCurveTo(46, -116, 70, -112, 68, -98); c.bezierCurveTo(90, -98, 88, -76, 72, -76); c.lineTo(72, -58); c.closePath(); }); }
  else if (was === 'general') { form(x, '#5f7a4a', 4.5, (c) => { c.moveTo(12, -54); c.quadraticCurveTo(14, -98, 50, -98); c.quadraticCurveTo(88, -96, 88, -54); c.closePath(); }); funkel(x, 52, -76, 15); for (let i = 0; i < 4; i++) { form(x, i % 2 ? '#ffc531' : '#e2492f', 3, (c) => c.rect(6 + i * 12, -6, 9, 10)); form(x, '#ffe27a', 2.5, (c) => c.arc(10 + i * 12, 11, 6, 0, 7)); } form(x, TINTE, 0, (c) => c.ellipse(80, -10, 16, 5, .3, 0, 7)); }
  else if (was === 'cthul') { for (const [f, w] of [[TINTE, 15], ['#5a8a86', 9]]) { x.strokeStyle = f; x.lineWidth = w; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(62 + i * 8, -16); x.quadraticCurveTo(56 + i * 12 + 10 * Math.sin(t * 3 + i), 14, 58 + i * 15 + 14 * Math.sin(t * 3 + i + 1), 44 - Math.abs(i - 2) * 6); x.stroke(); } } for (const [a, b] of [[34, -44], [44, -54], [70, -52]]) form(x, '#ffe14a', 3, (c) => c.arc(a, b, 5.5, 0, 7)); }
  else if (was === 'sense') { form(x, '#20222f', 5, (c) => { c.moveTo(78, -66); c.quadraticCurveTo(38, -104, 8, -58); c.quadraticCurveTo(-14, -24, -4, 4); c.quadraticCurveTo(24, -10, 34, -24); c.quadraticCurveTo(30, -56, 78, -66); }); form(x, '#ff3b2f', 0, (c) => c.arc(56, -37, 6, 0, 7)); }
  else if (was === 'steuer') { form(x, null, 4.5, (c) => { c.arc(56, -37, 16, 0, 7); c.moveTo(40, -38); c.lineTo(22, -42); }); form(x, '#20222f', 4, (c) => { c.moveTo(20, -58); c.lineTo(84, -62); c.lineTo(72, -66); c.lineTo(70, -96); c.lineTo(34, -94); c.lineTo(34, -63); c.closePath(); }); form(x, '#e2492f', 3.5, (c) => { c.moveTo(48, -6); c.lineTo(58, 2); c.lineTo(52, 32); c.lineTo(42, 30); c.closePath(); }); form(x, '#8a5a3c', 4.5, (c) => c.roundRect(-56, 40, 74, 50, 6)); form(x, null, 5, (c) => c.arc(-19, 40, 13, Math.PI, 0)); x.fillStyle = '#ffe27a'; x.font = '800 30px "Avenir Next Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.fillText('§', -19, 76); }
  else if (was === 'ur') { form(x, '#ffe14a', 3, (c) => c.arc(55, -37, 7, 0, 7)); }
  else if (was === 'koenigin') { form(x, '#ffc531', 4, (c) => { c.moveTo(22, -57); c.lineTo(14, -92); c.lineTo(34, -76); c.lineTo(48, -102); c.lineTo(62, -76); c.lineTo(84, -92); c.lineTo(76, -57); c.closePath(); }); for (const [a, b, f] of [[14, -94, '#e2492f'], [48, -104, '#5ad1ff'], [84, -94, '#e2492f']]) form(x, f, 3, (c) => c.arc(a, b, 5.5, 0, 7)); }
}
function weste(x) { x.save(); x.beginPath(); RUMPF(x); x.clip(); form(x, '#4f5f6b', 4, (c) => c.rect(-36, -40, 66, 90)); for (const a of [-28, -6, 14]) form(x, '#73848f', 3, (c) => c.roundRect(a, 0, 15, 15, 3)); x.restore(); }
function panzerwanne(x, t) { form(x, '#5f7a4a', 5, (c) => { c.moveTo(-84, 14); c.lineTo(64, 14); c.lineTo(80, 40); c.lineTo(-92, 40); c.closePath(); }); form(x, '#5f7a4a', 5, (c) => c.roundRect(56, 16, 74, 13, 4)); form(x, '#2a3f4d', 5, (c) => c.roundRect(-94, 38, 176, 34, 17)); for (let i = 0; i < 5; i++) { form(x, '#8fa3ae', 3, (c) => c.arc(-72 + i * 33, 55, 11, 0, 7)); form(x, null, 3, (c) => { const w = t * 6 + i; c.moveTo(-72 + i * 33, 55); c.lineTo(-72 + i * 33 + Math.cos(w) * 9, 55 + Math.sin(w) * 9); }); } }
function heiligenschein(x, t) { for (let i = 0; i < 3; i++) { x.strokeStyle = ['#ff7ad1', '#5ad1ff', '#ffe14a'][i]; x.lineWidth = 6; x.globalAlpha = .75; x.beginPath(); x.ellipse(0, -10, 138 + i * 18, 58 + i * 26, t * (.5 + i * .3) + i, 0, 7); x.stroke(); } x.globalAlpha = 1; }
function sense(x) { form(x, null, 9, (c) => { c.moveTo(-30, 92); c.lineTo(26, -120); }); form(x, '#cfd9de', 5, (c) => { c.moveTo(24, -122); c.quadraticCurveTo(-60, -150, -104, -78); c.quadraticCurveTo(-50, -112, 20, -100); c.closePath(); }); }
function todesei(x, t, schrei) { form(x, '#aab7be', 6, (c) => { c.moveTo(0, -84); c.bezierCurveTo(72, -74, 80, 62, 0, 64); c.bezierCurveTo(-80, 62, -72, -74, 0, -84); }); form(x, null, 5, (c) => { c.moveTo(-60, 4); c.quadraticCurveTo(0, 20, 60, 4); }); for (let i = 0; i < 14; i++) form(x, (i + (t * 5 | 0)) % 4 ? '#6d828e' : '#ffe27a', 0, (c) => c.rect(-44 + (i * 29) % 86, -50 + (i * 17) % 96, 8, 5)); form(x, '#6d828e', 5, (c) => c.arc(24, -30, 21, 0, 7)); form(x, schrei > .2 ? '#fff' : '#58d65b', 0, (c) => c.arc(24, -30, 8 + 2 * Math.sin(t * 6), 0, 7)); for (const [a, b, r] of [[-26, 86, -.2], [26, 86, .2]]) form(x, FUSS, 4, (c) => { c.moveTo(a * .5, 62); c.lineTo(a, b); c.lineTo(a + 14, b + 2); }); }
function zeppelin(x, t) { form(x, '#8b6647', 5, (c) => c.roundRect(-46, 46, 92, 28, 8)); for (const a of [-26, 0, 26]) form(x, '#ffe9a3', 3, (c) => c.arc(a, 60, 6, 0, 7)); form(x, '#e2492f', 5, (c) => { c.moveTo(-112, -8); c.lineTo(-156, -52); c.lineTo(-150, 0); c.lineTo(-156, 48); c.lineTo(-112, 10); }); form(x, '#fffaf0', 6, (c) => c.ellipse(0, 0, 140, 50, 0, 0, 7)); x.save(); x.beginPath(); x.ellipse(0, 0, 137, 47, 0, 0, 7); x.clip(); x.fillStyle = '#e2492f'; for (const a of [-92, -20, 52]) x.fillRect(a, -52, 34, 104); x.restore(); form(x, null, 6, (c) => c.ellipse(0, 0, 140, 50, 0, 0, 7)); }
function untertasse(x, t, strahl) { // unter der UFO-Möwe
  if (strahl) { x.fillStyle = `rgba(150,255,190,${.28 + .1 * Math.sin(t * 20)})`; x.beginPath(); x.moveTo(-40, 40); x.lineTo(40, 40); x.lineTo(90, 330); x.lineTo(-90, 330); x.fill(); }
  form(x, '#8fd6c8', 5, (c) => c.ellipse(0, 24, 118, 26, 0, 0, 7)); form(x, '#4f9d92', 4, (c) => { c.moveTo(-70, 42); c.quadraticCurveTo(0, 66, 70, 42); c.quadraticCurveTo(0, 50, -70, 42); }); for (let i = 0; i < 5; i++) form(x, (i + Math.floor(t * 6)) % 3 ? '#ffe27a' : '#ff5a3c', 2.5, (c) => c.arc(-80 + i * 40, 26 - 5 * Math.cos((i - 2) * .6), 7, 0, 7));
}
function seifenblase(x, r, staerke) { x.fillStyle = 'rgba(170,225,255,.22)'; x.beginPath(); x.arc(0, -8, r, 0, 7); x.fill(); x.strokeStyle = ['#ff9ad5', '#9fe0ff', '#ffffff'][staerke - 1] || '#fff'; x.lineWidth = 3 + staerke * 2; x.stroke(); x.strokeStyle = '#ffffffc0'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(0, -8, r * .8, 3.6, 4.5); x.stroke(); }
// ---------- Geschosse ----------
function hering(x) { form(x, '#8fb8cc', 4.5, (c) => { c.moveTo(-34, 0); c.quadraticCurveTo(0, -24, 40, -2); c.quadraticCurveTo(0, 22, -34, 4); c.lineTo(-54, 18); c.lineTo(-48, 0); c.lineTo(-54, -16); c.closePath(); }); form(x, '#e8f3f6', 0, (c) => { c.moveTo(-26, 5); c.quadraticCurveTo(4, 17, 32, 2); c.quadraticCurveTo(0, 6, -26, 5); }); form(x, '#fff', 2.5, (c) => c.arc(25, -4, 5, 0, 7)); form(x, TINTE, 0, (c) => c.arc(26, -4, 2.4, 0, 7)); }
function wal(x) {
  form(x, '#3f7fa6', 8, (c) => { c.moveTo(150, 10); c.bezierCurveTo(150, -110, -40, -120, -120, -30); c.quadraticCurveTo(-150, -10, -178, -26); c.quadraticCurveTo(-228, -90, -250, -58); c.quadraticCurveTo(-238, -26, -206, -8); c.quadraticCurveTo(-246, 14, -240, 44); c.quadraticCurveTo(-196, 46, -170, 14); c.bezierCurveTo(-110, 110, 140, 110, 150, 10); c.closePath(); });
  form(x, '#d9edf2', 5, (c) => { c.moveTo(148, 24); c.bezierCurveTo(90, 40, 0, 50, -100, 48); c.bezierCurveTo(-30, 96, 130, 92, 148, 24); c.closePath(); }); form(x, '#2f658a', 6, (c) => { c.moveTo(20, 44); c.quadraticCurveTo(-6, 96, -56, 104); c.quadraticCurveTo(-46, 66, -14, 40); c.closePath(); }); form(x, '#fff', 4, (c) => c.arc(92, -8, 13, 0, 7)); form(x, TINTE, 0, (c) => c.arc(95, -4, 6.5, 0, 7));
}
function spritzkrabbe(x, t, zuck) { x.save(); x.rotate(-.2 + .04 * Math.sin(t * 3)); form(x, '#3c8fb0', 4.5, (c) => c.roundRect(-9, -98 + zuck * 12, 18, 58, 6)); form(x, '#ffc531', 4, (c) => c.roundRect(-13, -106 + zuck * 12, 26, 14, 5)); x.restore(); krebs(x, t * .15); }
const feder = (x, r) => { form(x, WEISS, 3, (k) => { k.moveTo(-r, r * .5); k.quadraticCurveTo(-r * .5, -r * .8, r, -r * .7); k.quadraticCurveTo(r * .7, r * .5, -r, r * .5); }); form(x, null, 2.5, (k) => { k.moveTo(-r * 1.3, r * .75); k.lineTo(r * .5, -r * .35); }); };
