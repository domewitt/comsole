// Sayaswing Golf: alle Nebendarsteller. Dieselbe Machart wie figuren.js: durchgehende weiche Umrisse,
// farbige feine Linien, Licht von links oben. Wird vor dem Spiel geladen, benutzt dessen Hilfen erst beim Aufruf.
'use strict';

// Weiche geschlossene Form: Die Punkte ziehen den Umriss an wie Magnete
function rundPfad(P) {
  const n = P.length, m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
  g.beginPath(); let a = m(n - 1); g.moveTo(a[0], a[1]);
  for (let i = 0; i < n; i++) { a = m(i); g.quadraticCurveTo(P[i][0], P[i][1], a[0], a[1]); }
  g.closePath();
}
const ovalPfad = (x, y, a, b, w) => { g.beginPath(); g.ellipse(x, y, a, b, w || 0, 0, ZWEI_PI); };
let tierLinie = 0.036;
// Fläche mit Schattenkante unten rechts und Rand in der eigenen Farbe. innen malt Muster, bevor der Rand kommt.
function flaeche(pfad, farbe, tiefe, innen) {
  const d = tiefe === undefined ? 0.07 : tiefe;
  pfad(); g.fillStyle = farbMisch(farbe, '#4a1a6a', 0.27); g.fill();
  g.save(); g.clip(); g.save(); g.translate(-d, -d); pfad(); g.fillStyle = farbe; g.fill(); g.restore(); if (innen) innen(); g.restore();
  pfad(); g.strokeStyle = linieZu(farbe === '#ffffff' ? '#9a98c0' : farbe, 0.66); g.lineWidth = tierLinie; g.stroke();
}
const fuellen = (pfad, farbe) => { pfad(); g.fillStyle = farbe; g.fill(); };
// Knopfauge: große dunkle Iris, zwei Lichter. o.weit: Schreck, o.zu: geschlossen, o.boese: Lid schräg
function knopfAuge(x, y, r, o) {
  o = o || {}; g.fillStyle = FEDER;
  if (o.zu) { federzug(x - r, y - r * 0.1, x, y + r * 0.9, x + r, y - r * 0.1, r * 0.28); return; }
  ovalPfad(x, y, r, r * 1.12); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = FEDER; g.lineWidth = Math.min(tierLinie, r * 0.22); g.stroke();
  const i = o.weit ? 0.3 : 0.74; fuellen(() => ovalPfad(x + r * 0.12, y + r * 0.06, r * i, r * i * 1.14), FEDER);
  if (!o.weit) { fuellen(() => ovalPfad(x + r * 0.12, y + r * 0.5, r * 0.42, r * 0.28), 'rgba(150,130,220,0.75)'); fuellen(() => ovalPfad(x - r * 0.16, y - r * 0.34, r * 0.25, r * 0.29), '#ffffff'); fuellen(() => ovalPfad(x + r * 0.42, y + r * 0.34, r * 0.11, r * 0.11), '#ffffff'); }
  if (o.boese) { g.fillStyle = FEDER; const s = o.boese; g.beginPath(); g.moveTo(x - r * 1.2, y - r * (1.0 - 0.5 * s)); g.lineTo(x + r * 1.2, y - r * (1.0 + 0.5 * s)); g.lineTo(x + r * 1.2, y - r * (0.72 + 0.5 * s)); g.lineTo(x - r * 1.2, y - r * (0.6 - 0.5 * s)); g.closePath(); g.fill(); }
}
const wange = (x, y, r) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, 'rgba(255,90,110,0.55)'); v.addColorStop(1, 'rgba(255,90,110,0)'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); };

// ---------- Darsteller der Filme (Größe 1, y nach unten, Füße bei y = 0, Blick nach rechts) ----------
function maleTier(art, x, y, s, t, o) {
  o = o || {}; tierLinie = klemme(1.6 / s, 0.03, 0.06);
  g.save(); g.translate(x, y); g.scale(s * (o.links ? -1 : 1), s); g.rotate(o.dreh || 0); g.lineJoin = 'round'; g.lineCap = 'round';
  TIER_BILD[art](t, o); g.restore();
}
const TIER_BILD = {
  schnecke(t) {
    const w = Math.sin(t * 9) * 0.03;
    // Band hinten, flattert im Fahrtwind
    for (const k of [0, 1]) flaeche(() => { const f = Math.sin(t * 13 + k) * 0.05; g.beginPath(); g.moveTo(0.5, -0.76); g.bezierCurveTo(0.3, -0.92 + f + k * 0.12, 0.16, -0.74 + k * 0.14, -0.06, -0.96 + k * 0.24 + f); g.lineTo(-0.02, -0.82 + k * 0.24 + f); g.bezierCurveTo(0.18, -0.64 + k * 0.1, 0.34, -0.78 + k * 0.12, 0.5, -0.66); g.closePath(); }, '#e8413a', 0.03);
    for (const k of [0.62, 0.82]) { g.strokeStyle = linieZu('#ffd9a0', 0.6); g.lineWidth = 0.1; g.beginPath(); g.moveTo(k, -0.78); g.quadraticCurveTo(k + 0.02, -0.96, k + 0.07, -1.06); g.stroke(); g.strokeStyle = '#ffd9a0'; g.lineWidth = 0.1 - tierLinie * 1.6; g.stroke(); }
    flaeche(() => rundPfad([[-1.2, 0.02], [-0.7, -0.12], [-0.1, -0.24], [0.34, -0.2], [0.42, -0.6], [0.5, -0.92], [0.9, -0.94], [1.04, -0.62], [0.9, -0.34], [0.94 + w, 0.02], [0.3, 0.02], [-0.6, 0.02]]), '#ffd9a0', 0.06, () => { fuellen(() => rundPfad([[-1.2, 0.05], [0, -0.1], [0.6, -0.12], [1, 0.06]]), 'rgba(255,255,255,0.4)'); g.fillStyle = 'rgba(150,80,60,0.35)'; for (let k = 0; k < 6; k++) federzug(-0.6 + k * 0.24, -0.02, -0.56 + k * 0.24, -0.06, -0.55 + k * 0.24, -0.12, 0.012); });
    flaeche(() => rundPfad([[-0.72, -0.3], [-0.7, -0.92], [-0.2, -1.18], [0.32, -0.92], [0.36, -0.42], [0.08, -0.12], [-0.42, -0.1]]), '#e8743a', 0.09, () => { fuellen(() => ovalPfad(-0.38, -0.88, 0.16, 0.07, -0.6), 'rgba(255,255,255,0.6)'); });
    g.fillStyle = linieZu('#e8743a', 0.6); let q = null;
    for (let k = 0; k <= 30; k++) { const a = 1.9 + k * 0.42, r = 0.4 * (1 - k / 31), p = [-0.13 + Math.cos(a) * r, -0.58 + Math.sin(a) * r]; if (q) federzug(q[0], q[1], (q[0] + p[0]) / 2 + Math.cos(a - 0.2) * 0.012, (q[1] + p[1]) / 2 + Math.sin(a - 0.2) * 0.012, p[0], p[1], 0.014); q = p; }
    g.strokeStyle = g.fillStyle; g.lineWidth = tierLinie * 0.9; g.beginPath(); for (let k = 0; k <= 30; k++) { const a = 1.9 + k * 0.42, r = 0.4 * (1 - k / 31); g.lineTo(-0.13 + Math.cos(a) * r, -0.58 + Math.sin(a) * r); } g.stroke();
    flaeche(() => { g.beginPath(); g.moveTo(0.46, -0.78); g.quadraticCurveTo(0.72, -0.84, 0.97, -0.74); g.lineTo(0.96, -0.63); g.quadraticCurveTo(0.72, -0.72, 0.45, -0.66); g.closePath(); }, '#e8413a', 0.03);
    knopfAuge(0.69, -1.12, 0.1, { boese: -0.6 }); knopfAuge(0.91, -1.12, 0.1, { boese: 0.6 });
    wange(0.72, -0.5, 0.11); g.fillStyle = FEDER; federzug(0.76, -0.47, 0.88, -0.4, 0.95, -0.52, 0.018);
  },
  fliege(t) {
    const f = Math.sin(t * 60);
    for (const k of [-1, 1]) { g.save(); g.translate(-0.08, -0.5); g.rotate(k * 0.5 - 0.35 + f * 0.25); g.globalAlpha = 0.8; flaeche(() => rundPfad([[-0.03, 0], [-0.26, -0.4], [-0.16, -0.76], [0.14, -0.74], [0.22, -0.36], [0.05, 0]]), '#d8f2ff', 0.05); g.globalAlpha = 0.6; g.fillStyle = '#6aa0c0'; federzug(0, -0.05, -0.06, -0.3, -0.02, -0.62, 0.012); g.restore(); }
    g.globalAlpha = 1; g.strokeStyle = linieZu('#4a5a86', 0.7); g.lineWidth = tierLinie * 1.3; for (const k of [-0.22, 0, 0.2]) { g.beginPath(); g.moveTo(k, -0.14); g.quadraticCurveTo(k + 0.08, -0.06, k + 0.02, 0.03); g.stroke(); }
    flaeche(() => rundPfad([[-0.62, -0.3], [-0.42, -0.6], [0.1, -0.64], [0.36, -0.36], [0.12, -0.08], [-0.42, -0.06]]), '#4a5a86', 0.06, () => { g.fillStyle = 'rgba(160,200,255,0.4)'; for (const k of [-0.36, -0.2]) federzug(k, -0.56, k - 0.08, -0.34, k, -0.1, 0.03); });
    flaeche(() => ovalPfad(0.34, -0.42, 0.26, 0.25), '#5a6c9c', 0.05); knopfAuge(0.28, -0.5, 0.15); knopfAuge(0.52, -0.48, 0.13); g.fillStyle = FEDER; federzug(0.36, -0.29, 0.44, -0.23, 0.52, -0.3, 0.014);
  },
  maulwurf(t, o) {
    const nx = o.nase || 0, haar = '#6d5b78';
    flaeche(() => rundPfad([[-0.74, 0.34], [-0.66, -0.4], [-0.52, -1.02], [0, -1.3], [0.5, -1.04], [0.64, -0.4], [0.74, 0.34]]), haar, 0.09, () => { fuellen(() => rundPfad([[-0.3, 0.4], [-0.3, -0.3], [0.05, -0.56], [0.42, -0.3], [0.46, 0.4]]), '#a592ae'); g.fillStyle = linieZu(haar, 0.45); for (const [a, b] of [[-0.5, -0.5], [-0.46, -0.24], [0.5, -0.12], [-0.42, -0.72]]) federzug(a, b, a + 0.03, b + 0.07, a + 0.01, b + 0.14, 0.014); });
    // Schnauze mit Nase, darunter Mund
    if (o.offen) { fuellen(() => rundPfad([[-0.04, -0.6], [0.36, -0.58], [0.34, -0.22], [0.14, -0.14], [-0.04, -0.26]]), '#7c2336'); fuellen(() => ovalPfad(0.16, -0.26, 0.12, 0.08), '#f58a94'); }
    flaeche(() => rundPfad([[-0.24, -0.66], [-0.06, -0.86], [0.3 + nx, -0.86], [0.5 + nx, -0.68], [0.34 + nx, -0.5], [-0.06, -0.48]]), '#e6c4ca', 0.05);
    flaeche(() => rundPfad([[0.24 + nx, -0.74], [0.3 + nx, -0.86], [0.5 + nx, -0.84], [0.54 + nx, -0.7], [0.42 + nx, -0.6], [0.28 + nx, -0.62]]), '#ff6a8a', 0.03, () => fuellen(() => ovalPfad(0.34 + nx, -0.78, 0.04, 0.025, -0.4), '#ffffff'));
    g.fillStyle = 'rgba(255,255,255,0.75)'; for (const k of [-0.03, 0.03]) federzug(0.02, -0.62 + k, -0.2, -0.6 + k * 2, -0.36, -0.58 + k * 4, 0.009);
    if (o.zu) { g.fillStyle = FEDER; for (const k of [-0.16, 0.18]) { federzug(k - 0.1, -1.0, k, -0.97, k + 0.09, -0.92, 0.022); federzug(k + 0.09, -0.92, k, -0.9, k - 0.1, -0.85, 0.022); } }
    else { for (const k of [-0.17, 0.2]) { flaeche(() => ovalPfad(k, -0.94, 0.15, 0.15), '#cdeeff', 0.02); fuellen(() => ovalPfad(k + 0.03, -0.93, 0.042, 0.052), FEDER); g.fillStyle = 'rgba(255,255,255,0.9)'; federzug(k - 0.1, -0.94, k - 0.09, -1.03, k, -1.05, 0.018); } g.fillStyle = FEDER; federzug(-0.02, -0.95, 0.015, -0.98, 0.05, -0.95, 0.014); }
    // Hände mit Krallen
    for (const s of [-1, 1]) { g.save(); g.translate(s * 0.56, -0.2); g.scale(s, 1); g.rotate(-0.25); for (const k of [-0.09, 0, 0.09]) flaeche(() => { g.beginPath(); g.moveTo(0.14, k - 0.035); g.quadraticCurveTo(0.28, k - 0.02, 0.32, k + 0.03); g.quadraticCurveTo(0.22, k + 0.045, 0.14, k + 0.035); g.closePath(); }, '#fff6e4', 0.01); flaeche(() => rundPfad([[-0.2, -0.1], [0.02, -0.2], [0.24, -0.14], [0.24, 0.14], [0.02, 0.2], [-0.2, 0.1]]), '#ffc0c8', 0.04); g.restore(); }
    // Grubenhelm
    flaeche(() => { g.beginPath(); g.moveTo(-0.56, -1.06); g.bezierCurveTo(-0.52, -1.62, 0.52, -1.62, 0.56, -1.06); g.quadraticCurveTo(0, -1.24, -0.56, -1.06); g.closePath(); }, '#ffcf2a', 0.07, () => { g.fillStyle = 'rgba(255,255,255,0.6)'; federzug(-0.42, -1.18, -0.36, -1.4, -0.14, -1.47, 0.035); });
    flaeche(() => { g.beginPath(); g.moveTo(-0.64, -1.03); g.quadraticCurveTo(0, -1.28, 0.66, -1.03); g.quadraticCurveTo(0.68, -0.96, 0.6, -0.97); g.quadraticCurveTo(0, -1.16, -0.58, -0.97); g.quadraticCurveTo(-0.68, -0.96, -0.64, -1.03); g.closePath(); }, '#f0b41a', 0.02);
    flaeche(() => ovalPfad(0.06, -1.3, 0.13, 0.13), '#9aa4bc', 0.02); fuellen(() => ovalPfad(0.06, -1.3, 0.085, 0.085), '#fffbd0'); fuellen(() => ovalPfad(0.03, -1.33, 0.03, 0.03), '#ffffff');
  },
  ameise(t, o) {
    const l = Math.sin(t * 22 + (o.ph || 0)) * 0.1, f = '#b0482c', r = linieZu(f, 0.7);
    g.strokeStyle = r; g.lineWidth = tierLinie * 1.5; for (const k of [-0.12, 0.02, 0.16]) { const v = l * (k === 0.02 ? -1 : 1); g.beginPath(); g.moveTo(k, -0.28); g.quadraticCurveTo(k + v - 0.12 + (k > 0.1 ? 0.24 : 0), -0.3, k + v * 1.4 + (k < 0 ? -0.1 : k > 0.1 ? 0.1 : 0), 0); g.stroke(); }
    for (const k of [-0.05, 0.1]) { g.beginPath(); g.moveTo(k, -0.4); g.quadraticCurveTo(k - 0.12, -0.6, k * 1.4, -0.86); g.stroke(); }   // Arme tragen
    flaeche(() => rundPfad([[-0.86, -0.36], [-0.68, -0.64], [-0.28, -0.6], [-0.14, -0.36], [-0.32, -0.16], [-0.7, -0.14]]), f, 0.05, () => { g.fillStyle = 'rgba(80,20,10,0.35)'; federzug(-0.5, -0.6, -0.6, -0.38, -0.5, -0.16, 0.03); fuellen(() => ovalPfad(-0.6, -0.5, 0.08, 0.035, -0.5), 'rgba(255,255,255,0.55)'); });
    flaeche(() => ovalPfad(0.02, -0.36, 0.17, 0.13), farbMisch(f, '#ffffff', 0.08), 0.04);
    g.strokeStyle = r; g.lineWidth = tierLinie; for (const k of [0, 0.12]) { g.beginPath(); g.moveTo(0.34 + k, -0.62); g.quadraticCurveTo(0.36 + k, -0.86, 0.52 + k, -0.86 + l * 0.3); g.stroke(); fuellen(() => ovalPfad(0.53 + k, -0.86 + l * 0.3, 0.035, 0.035), r); }
    flaeche(() => rundPfad([[0.12, -0.46], [0.22, -0.72], [0.56, -0.72], [0.66, -0.46], [0.48, -0.26], [0.24, -0.26]]), f, 0.05); knopfAuge(0.34, -0.52, 0.09); knopfAuge(0.53, -0.51, 0.08); g.fillStyle = FEDER; federzug(0.38, -0.36, 0.46, -0.31, 0.54, -0.37, 0.014);
  },
  kraehe(t) {
    const f = Math.sin(t * 10), k1 = '#3d3560', k2 = '#53487e';
    const fluegel = (farbe, w, k) => { g.save(); g.translate(0.12, -0.36); g.rotate(w); g.scale(k, k);
      flaeche(() => { g.beginPath(); g.moveTo(0.16, 0.04); g.bezierCurveTo(0.06, -0.24, -0.4, -0.34, -1.06, -0.2); g.quadraticCurveTo(-0.98, -0.1, -0.86, -0.08); g.quadraticCurveTo(-0.86, 0.02, -0.68, 0.04); g.quadraticCurveTo(-0.64, 0.14, -0.46, 0.13); g.quadraticCurveTo(-0.38, 0.22, -0.2, 0.18); g.quadraticCurveTo(0.06, 0.2, 0.16, 0.04); g.closePath(); }, farbe, 0.05, () => { g.fillStyle = linieZu(farbe, 0.5); for (const q of [[-0.86, -0.1], [-0.68, 0.02], [-0.46, 0.11]]) federzug(q[0], q[1], q[0] * 0.6, q[1] * 0.5 - 0.06, -0.12, -0.02, 0.014); }); g.restore(); };
    fluegel('#2f2850', 0.75 + f * 0.75, 0.86);
    // Rumpf, Schwanz und Kopf in einem Zug
    flaeche(() => rundPfad([[-1.3, -0.3], [-0.8, -0.38], [-0.3, -0.62], [0.2, -0.6], [0.34, -0.9], [0.72, -0.92], [0.86, -0.62], [0.66, -0.3], [0.36, 0.02], [-0.16, 0.08], [-0.6, -0.08], [-1.2, -0.1]]), k1, 0.07, () => { g.fillStyle = 'rgba(150,140,220,0.4)'; federzug(0.36, -0.72, 0.5, -0.84, 0.66, -0.78, 0.03); g.fillStyle = linieZu(k1, 0.5); for (const q of [0, 0.1]) federzug(-1.1, -0.2 + q * 0.4, -0.8, -0.22 + q, -0.5, -0.24 + q, 0.012); });
    const auf = 0.05 + 0.13 * Math.abs(Math.sin(t * 8));
    flaeche(() => { g.beginPath(); g.moveTo(0.7, -0.52); g.quadraticCurveTo(0.92, -0.46 + auf, 1.12, -0.42 + auf); g.quadraticCurveTo(0.9, -0.34 + auf, 0.68, -0.4); g.closePath(); }, '#e8901a', 0.02);
    flaeche(() => { g.beginPath(); g.moveTo(0.7, -0.74); g.bezierCurveTo(0.96, -0.78, 1.14, -0.66, 1.26, -0.5); g.quadraticCurveTo(0.96, -0.54, 0.7, -0.5); g.closePath(); }, '#ffb52a', 0.03);
    knopfAuge(0.58, -0.68, 0.11, { boese: -0.5 });
    fluegel(k2, 0.35 + f * 0.85, 1);
  },
  hoernchen(t) {
    const f = '#e67a3c', w = Math.sin(t * 6) * 0.03, creme = '#fff0d6';
    flaeche(() => rundPfad([[-0.16, 0.02], [-0.6, 0.06], [-1.06, -0.24], [-1.16 + w, -0.86], [-0.94 + w, -1.5], [-0.46 + w, -1.7], [-0.14 + w, -1.42], [-0.3 + w, -1.14], [-0.52 + w, -1.12], [-0.56, -0.86], [-0.34, -0.5], [-0.1, -0.3]]), f, 0.1, () => { g.fillStyle = farbMisch(f, '#ffffff', 0.35); federzug(-0.82, -0.4, -1.0 + w, -0.96, -0.62 + w, -1.42, 0.07); g.fillStyle = linieZu(f, 0.45); federzug(-0.5, -0.24, -0.86, -0.6, -0.8 + w, -1.08, 0.018); });
    // Körper, Kopf und Ohren sind ein Umriss
    flaeche(() => { g.beginPath(); g.moveTo(-0.2, 0); g.bezierCurveTo(-0.34, -0.3, -0.2, -0.52, -0.1, -0.64); g.bezierCurveTo(-0.3, -0.76, -0.28, -1.06, -0.1, -1.18); g.quadraticCurveTo(-0.14, -1.38, -0.04, -1.56); g.quadraticCurveTo(0.12, -1.42, 0.14, -1.26); g.quadraticCurveTo(0.22, -1.28, 0.3, -1.26); g.quadraticCurveTo(0.36, -1.44, 0.52, -1.54); g.quadraticCurveTo(0.58, -1.34, 0.5, -1.16); g.bezierCurveTo(0.66, -1.02, 0.64, -0.76, 0.42, -0.64); g.bezierCurveTo(0.5, -0.44, 0.5, -0.2, 0.4, 0); g.closePath(); }, f, 0.07, () => {
      fuellen(() => rundPfad([[0, 0.08], [-0.02, -0.4], [0.2, -0.6], [0.4, -0.38], [0.36, 0.08]]), creme); fuellen(() => rundPfad([[-0.12, -0.76], [0.06, -0.9], [0.24, -0.84], [0.42, -0.9], [0.58, -0.76], [0.42, -0.6], [0.04, -0.6]]), creme);
      g.fillStyle = '#ff9a8a'; federzug(0.0, -1.44, 0.0, -1.3, 0.05, -1.24, 0.04); federzug(0.48, -1.42, 0.46, -1.3, 0.4, -1.24, 0.04); });
    wange(0.0, -0.78, 0.12); wange(0.52, -0.78, 0.12);
    knopfAuge(0.08, -0.97, 0.115, { boese: -0.9 }); knopfAuge(0.4, -0.97, 0.115, { boese: 0.9 });
    fuellen(() => rundPfad([[0.19, -0.87], [0.3, -0.87], [0.245, -0.79]]), FEDER);
    const m = 0.05 + 0.045 * Math.abs(Math.sin(t * 14)); fuellen(() => rundPfad([[0.13, -0.77], [0.36, -0.77], [0.34, -0.72 + m], [0.15, -0.72 + m]]), '#7c2336'); fuellen(() => { g.beginPath(); g.rect(0.21, -0.765, 0.075, 0.06); }, '#ffffff');
    for (const s of [-1, 1]) flaeche(() => rundPfad([[0.2 + s * 0.24, -0.5], [0.2 + s * 0.32, -0.36], [0.24 + s * 0.12, -0.2], [0.24 + s * 0.04, -0.28], [0.2 + s * 0.14, -0.4]]), f, 0.03);
    for (const s of [-1, 1]) flaeche(() => rundPfad([[0.1 + s * 0.3, -0.12], [0.24 + s * 0.3, -0.1], [0.3 + s * 0.26, 0.04], [0.0 + s * 0.3, 0.04]]), creme, 0.02);
    // Beule mit Pflaster
    flaeche(() => rundPfad([[0.08, -1.2], [0.06, -1.44], [0.2, -1.56], [0.34, -1.44], [0.32, -1.2], [0.2, -1.16]]), '#ff8f96', 0.05, () => fuellen(() => ovalPfad(0.15, -1.42, 0.035, 0.05), 'rgba(255,255,255,0.7)'));
    g.fillStyle = '#fff36b'; for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.09; sternPfad(0.2 + Math.cos(a) * 0.4, -1.62 + Math.sin(a) * 0.1, 0.075, 5, 0.45, a); g.fillStyle = '#ffe25a'; g.fill(); g.strokeStyle = '#a86a00'; g.lineWidth = tierLinie * 0.7; g.stroke(); }
  },
  koi(t, o) {
    const f = Math.sin(t * 8), w = '#fff6ee';
    flaeche(() => rundPfad([[-0.6, 0], [-0.86, -0.16 + f * 0.1], [-1.32, -0.52 + f * 0.24], [-1.4, -0.24 + f * 0.24], [-1.14, f * 0.2], [-1.4, 0.3 + f * 0.24], [-1.28, 0.54 + f * 0.24], [-0.86, 0.16 + f * 0.1]]), '#ff9a55', 0.05, () => { g.fillStyle = 'rgba(200,70,20,0.4)'; for (const k of [-1, 1]) federzug(-0.8, k * 0.04, -1.0, k * 0.16 + f * 0.14, -1.26, k * 0.34 + f * 0.22, 0.014); });
    flaeche(() => rundPfad([[-0.36, -0.3], [-0.2, -0.66], [0.16, -0.62], [0.26, -0.34]]), '#ff9a55', 0.04);
    flaeche(() => rundPfad([[-0.86, 0.02], [-0.4, -0.36], [0.2, -0.52], [0.74, -0.34], [0.98, 0.06], [0.7, 0.36], [0.1, 0.46], [-0.46, 0.28]]), w, 0.08, () => {
      fuellen(() => rundPfad([[-0.66, -0.4], [-0.1, -0.6], [0.02, -0.2], [-0.24, 0.04], [-0.56, -0.02]]), '#ff7a35'); fuellen(() => rundPfad([[0.3, -0.6], [0.8, -0.5], [0.74, -0.16], [0.46, -0.18]]), '#ff7a35');
      g.strokeStyle = 'rgba(180,120,120,0.35)'; g.lineWidth = tierLinie * 0.7; for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-0.44 + i * 0.17 + (k % 2) * 0.08, -0.12 + k * 0.14, 0.08, -1.1, 1.1); g.stroke(); }
      g.fillStyle = 'rgba(120,60,90,0.5)'; federzug(0.4, -0.26, 0.28, 0.02, 0.38, 0.28, 0.016); });
    g.save(); g.translate(0.16, 0.16); g.rotate(0.5 + f * 0.25); flaeche(() => rundPfad([[0, -0.06], [-0.2, 0.02], [-0.4, 0.2], [-0.28, 0.28], [-0.04, 0.14]]), '#ffb070', 0.03); g.restore();
    knopfAuge(0.6, -0.08, 0.14, { weit: o.schreck }); wange(0.62, 0.16, 0.12);
    g.strokeStyle = linieZu('#ff9a55', 0.5); g.lineWidth = tierLinie; for (const k of [0, 1]) { g.beginPath(); g.moveTo(0.84 - k * 0.08, 0.2 + k * 0.04); g.quadraticCurveTo(0.96 - k * 0.06, 0.32, 0.9 - k * 0.12, 0.44 + f * 0.02); g.stroke(); }
    flaeche(() => ovalPfad(0.9, 0.1, 0.06, 0.06 + 0.03 * Math.sin(t * 9)), '#ff8f96', 0.01); fuellen(() => ovalPfad(0.915, 0.1, 0.025, 0.03 + 0.02 * Math.sin(t * 9)), '#7c2336');
  },
};

// ---------- Tiere auf dem Platz: 0 Schaf, 1 Krabbe, 2 Katze. Mitte bei (0, 0), Füße bei y = 0.44 ----------
function zeichneTier(art, t, schreck) {
  const m = g.getTransform(); tierLinie = klemme(1.3 / Math.max(1, Math.hypot(m.a, m.b) / dpr), 0.026, 0.06);
  g.lineJoin = 'round'; g.lineCap = 'round'; const gang = Math.sin(t * 5) * 0.06;
  if (art === 0) {
    for (const [x, s] of [[-0.3, 1], [-0.14, -1], [0.14, 1], [0.28, -1]]) flaeche(() => { const v = gang * s; g.beginPath(); g.moveTo(x - 0.05, 0.12); g.lineTo(x - 0.045 + v, 0.44); g.lineTo(x + 0.045 + v, 0.44); g.lineTo(x + 0.05, 0.12); g.closePath(); }, '#5a4e6a', 0.02);
    const wolle = () => { const n = 11; g.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * ZWEI_PI, b = (k + 1) / n * ZWEI_PI, c = (a + b) / 2, P = (w, r) => [-0.02 + Math.cos(w) * 0.44 * r, -0.04 + Math.sin(w) * 0.31 * r]; const p = P(a, 1), q = P(b, 1), z = P(c, 1.5); if (!k) g.moveTo(p[0], p[1]); g.quadraticCurveTo(z[0], z[1], q[0], q[1]); } g.closePath(); };
    flaeche(wolle, '#ffffff', 0.07, () => { g.fillStyle = 'rgba(120,110,170,0.5)'; for (const [a, b] of [[-0.24, -0.1], [0.04, -0.16], [-0.06, 0.08], [-0.32, 0.08]]) federzug(a - 0.07, b, a, b + 0.1, a + 0.07, b, 0.016); });
    flaeche(() => rundPfad([[0.24, -0.3], [0.44, -0.4], [0.68, -0.3], [0.74, -0.02], [0.6, 0.14], [0.4, 0.1], [0.28, -0.08]]), '#6a5c7c', 0.04);
    flaeche(() => rundPfad([[0.36, -0.28], [0.22, -0.34], [0.12, -0.24], [0.22, -0.16], [0.36, -0.18]]), '#6a5c7c', 0.02);
    flaeche(() => rundPfad([[0.3, -0.34], [0.32, -0.5], [0.46, -0.54], [0.6, -0.48], [0.62, -0.34], [0.46, -0.3]]), '#ffffff', 0.03);
    knopfAuge(0.47, -0.14, schreck ? 0.09 : 0.065, { weit: schreck }); knopfAuge(0.64, -0.13, schreck ? 0.08 : 0.058, { weit: schreck });
    if (schreck) fuellen(() => ovalPfad(0.6, 0.02, 0.05, 0.06), '#7c2336'); else { g.fillStyle = '#ffc0cc'; federzug(0.54, 0.02, 0.6, 0.07, 0.67, 0.01, 0.012); }
  } else if (art === 1) {
    const f = '#ff6f4a', r = linieZu(f, 0.62);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) { const v = gang * (k % 2 ? 1 : -1); for (const [w, c] of [[0.1, r], [0.1 - tierLinie * 1.5, '#f05a38']]) { g.beginPath(); g.moveTo(s * 0.28, 0.16 + k * 0.05); g.quadraticCurveTo(s * (0.6 + k * 0.01), 0.04 + k * 0.1 + v, s * (0.64 - k * 0.05), 0.32 + k * 0.07 + v * 0.4); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }
      for (const [w, c] of [[0.14, r], [0.14 - tierLinie * 1.5, f]]) { g.beginPath(); g.moveTo(s * 0.34, 0.02); g.quadraticCurveTo(s * 0.58, -0.02, s * 0.6, -0.2); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
      const zu = schreck ? 0.05 : 0.16 + 0.06 * Math.sin(t * 4 + s);
      g.save(); g.translate(s * 0.6, -0.26); g.scale(s, 1); flaeche(() => { g.beginPath(); g.moveTo(-0.08, 0.1); g.bezierCurveTo(-0.28, -0.02, -0.26, -0.32, -0.02 - zu, -0.42); g.quadraticCurveTo(-0.06, -0.24, 0.0, -0.14); g.quadraticCurveTo(0.08, -0.24, 0.06 + zu, -0.38); g.bezierCurveTo(0.26, -0.26, 0.24, 0.02, 0.08, 0.1); g.closePath(); }, f, 0.05, () => fuellen(() => ovalPfad(-0.13, -0.18, 0.03, 0.07, 0.3), 'rgba(255,255,255,0.6)')); g.restore();
    }
    for (const s of [-1, 1]) for (const [w, c] of [[0.09, r], [0.09 - tierLinie * 1.5, f]]) { g.beginPath(); g.moveTo(s * 0.13, -0.08); g.lineTo(s * 0.15, -0.28); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    flaeche(() => rundPfad([[-0.5, 0.06], [-0.36, -0.2], [0, -0.26], [0.36, -0.2], [0.5, 0.06], [0.34, 0.36], [0, 0.44], [-0.34, 0.36]]), f, 0.06, () => { fuellen(() => rundPfad([[-0.36, 0.3], [0, 0.18], [0.36, 0.3], [0.2, 0.5], [-0.2, 0.5]]), '#ffd2b0'); fuellen(() => ovalPfad(-0.24, -0.06, 0.09, 0.035, -0.5), 'rgba(255,255,255,0.6)'); });
    knopfAuge(-0.15, -0.34, 0.11, { weit: schreck }); knopfAuge(0.15, -0.34, 0.11, { weit: schreck }); wange(-0.26, 0.12, 0.1); wange(0.26, 0.12, 0.1);
    if (schreck) fuellen(() => ovalPfad(0, 0.16, 0.05, 0.07), '#7c2336'); else fuellen(() => { g.beginPath(); g.moveTo(-0.11, 0.09); g.quadraticCurveTo(0, 0.12, 0.11, 0.09); g.quadraticCurveTo(0.08, 0.24, 0, 0.24); g.quadraticCurveTo(-0.08, 0.24, -0.11, 0.09); g.closePath(); }, '#7c2336');
  } else {
    const f = '#ffb765', r = linieZu(f, 0.62), hoch = schreck ? -0.74 : -0.46;
    for (const [w, c] of [[0.17, r], [0.17 - tierLinie * 1.7, f]]) { g.beginPath(); g.moveTo(-0.32, 0.3); g.bezierCurveTo(-0.78, 0.28, -0.72, -0.14 + gang * 2, -0.56 + gang, hoch); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    fuellen(() => ovalPfad(-0.565 + gang, hoch + 0.03, 0.055, 0.075), '#ffffff');
    flaeche(() => rundPfad([[-0.5, 0.48], [-0.52, 0.1], [-0.28, -0.16], [0.1, -0.2], [0.4, 0.02], [0.44, 0.48], [0, 0.46]]), f, 0.06, () => { fuellen(() => rundPfad([[0.0, 0.5], [0.02, 0.06], [0.3, 0.04], [0.36, 0.5]]), '#fff6e8'); g.fillStyle = '#e88a3a'; for (const k of [0, 0.13, 0.26]) federzug(-0.5, 0.06 + k, -0.36, 0.06 + k, -0.24, 0.0 + k, 0.03); });
    for (const x of [0.06, 0.28]) flaeche(() => rundPfad([[x - 0.09, 0.36], [x, 0.32], [x + 0.1, 0.36], [x + 0.1, 0.46], [x - 0.09, 0.46]]), '#fff6e8', 0.015);
    // Kopf mit Ohren, ein Umriss
    flaeche(() => { g.beginPath(); g.moveTo(-0.16, -0.24); g.quadraticCurveTo(-0.2, -0.56, -0.1, -0.76); g.quadraticCurveTo(0.04, -0.68, 0.1, -0.56); g.quadraticCurveTo(0.22, -0.59, 0.34, -0.56); g.quadraticCurveTo(0.4, -0.68, 0.54, -0.76); g.quadraticCurveTo(0.64, -0.56, 0.6, -0.24); g.bezierCurveTo(0.6, 0.12, -0.16, 0.12, -0.16, -0.24); g.closePath(); }, f, 0.05, () => { fuellen(() => rundPfad([[0.0, -0.1], [0.22, -0.22], [0.44, -0.1], [0.4, 0.08], [0.04, 0.08]]), '#fff6e8'); g.fillStyle = '#e88a3a'; for (const k of [0.12, 0.22, 0.32]) federzug(k, -0.6, k + 0.005, -0.5, k, -0.42, 0.022); g.fillStyle = '#ff9aa4'; federzug(-0.09, -0.68, -0.09, -0.54, -0.03, -0.48, 0.04); federzug(0.53, -0.68, 0.53, -0.54, 0.47, -0.48, 0.04); });
    const e = schreck ? 0.11 : 0.09; knopfAuge(0.07, -0.26, e, { weit: schreck }); knopfAuge(0.37, -0.26, e, { weit: schreck }); wange(-0.03, -0.12, 0.09); wange(0.48, -0.12, 0.09);
    fuellen(() => rundPfad([[0.17, -0.16], [0.27, -0.16], [0.22, -0.1]]), '#ff7a8a'); g.fillStyle = FEDER;
    if (schreck) fuellen(() => ovalPfad(0.22, -0.02, 0.05, 0.06), '#7c2336'); else { federzug(0.22, -0.11, 0.18, -0.03, 0.12, -0.08, 0.011); federzug(0.22, -0.11, 0.26, -0.03, 0.32, -0.08, 0.011); }
    for (const s of [-1, 1]) for (const k of [0, 0.06]) federzug(0.22 + s * 0.26, -0.12 + k, 0.22 + s * 0.4, -0.14 + k * 1.4, 0.22 + s * 0.5, -0.13 + k * 2, 0.006);
  }
}

// ---------- Ein Zuschauer, stehend, Füße bei (x, y), Höhe s ----------
function zeichneZuschauer(p, x, y, s, zeit) {
  const froh = publikum.art === 'jubel' && publikum.t < 3.2, ohh = publikum.art === 'ohh' && publikum.t < 1.8, spannt = zustand === 'flug' || zustand === 'rollen';
  const hoch = froh ? Math.abs(Math.sin(zeit * 9 + p.ph)) * s * 0.42 : Math.abs(Math.sin(zeit * 1.6 + p.ph)) * s * 0.03, haut = '#ffdcbc', nah = s > 15;
  g.fillStyle = 'rgba(0,20,0,0.25)'; g.beginPath(); g.ellipse(x, y, s * 0.3, s * 0.09, 0, 0, ZWEI_PI); g.fill();
  g.save(); g.translate(x, y - hoch); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; tierLinie = klemme(1.1 / s, 0.024, 0.07);
  const hemd = p.hemd, rand = linieZu(hemd === '#ffffff' ? '#9a98c0' : hemd, 0.66), hose = p.haar === '#1c1530' ? '#3d4a7c' : '#5a4a6a';
  const lang = Math.abs(Math.round(p.ph * 10)) % 2 === 1;   // jeder Zweite trägt die Haare lang
  if (lang) flaeche(() => rundPfad([[-0.3, -0.66], [-0.28, -0.98], [0.28, -0.98], [0.3, -0.66], [0.28, -0.36], [-0.28, -0.36]]), farbMisch(p.haar, '#120a34', 0.25), 0.03);
  for (const k of [-1, 1]) flaeche(() => { g.beginPath(); g.moveTo(k * 0.01, -0.2); g.lineTo(k * 0.03, -0.01); g.quadraticCurveTo(k * 0.12, 0.03, k * 0.17, -0.01); g.lineTo(k * 0.17, -0.2); g.closePath(); }, hose, 0.02);
  flaeche(() => { g.beginPath(); g.moveTo(-0.08, -0.5); g.bezierCurveTo(-0.22, -0.48, -0.22, -0.3, -0.19, -0.14); g.quadraticCurveTo(0, -0.1, 0.19, -0.14); g.bezierCurveTo(0.22, -0.3, 0.22, -0.48, 0.08, -0.5); g.closePath(); }, hemd, 0.04);
  const kopf = () => {
    flaeche(() => rundPfad([[-0.27, -0.7], [-0.22, -0.98], [0.22, -0.98], [0.27, -0.7], [0.14, -0.46], [-0.14, -0.46]]), haut, 0.03);
    if (nah) {
      if (froh) { g.fillStyle = FEDER; for (const k of [-1, 1]) federzug(k * 0.1 - 0.05, -0.65, k * 0.1, -0.73, k * 0.1 + 0.05, -0.65, 0.016); } else for (const k of [-1, 1]) knopfAuge(k * 0.1, -0.67, ohh ? 0.062 : 0.048, { weit: ohh || spannt });
      wange(-0.17, -0.58, 0.06); wange(0.17, -0.58, 0.06);
      if (froh || ohh) fuellen(() => ovalPfad(0, -0.555, ohh ? 0.045 : 0.06, ohh ? 0.06 : 0.045), '#7c2336'); else { g.fillStyle = FEDER; federzug(-0.04, -0.57, 0, -0.545, 0.04, -0.57, 0.01); }
    } else { g.fillStyle = FEDER; for (const k of [-1, 1]) { ovalPfad(k * 0.1, -0.66, 0.035, 0.045); g.fill(); } if (froh || ohh) fuellen(() => ovalPfad(0, -0.55, 0.055, 0.055), '#7c2336'); }
    flaeche(() => { g.beginPath(); g.moveTo(-0.26, -0.6); g.bezierCurveTo(-0.36, -1.1, 0.36, -1.1, 0.26, -0.6); g.quadraticCurveTo(0.22, -0.7, 0.2, -0.78); g.quadraticCurveTo(0.12, -0.72, 0.08, -0.76); g.quadraticCurveTo(0.02, -0.82, 0.02, -0.84); g.quadraticCurveTo(-0.04, -0.72, -0.12, -0.75); g.quadraticCurveTo(-0.18, -0.76, -0.2, -0.8); g.quadraticCurveTo(-0.22, -0.7, -0.26, -0.6); g.closePath(); }, p.haar, 0.03, nah ? () => { g.fillStyle = 'rgba(255,255,255,0.4)'; federzug(-0.18, -0.86, -0.1, -0.95, 0.02, -0.95, 0.022); } : null);
  };
  const oben = froh ? 0.92 + Math.sin(zeit * 14 + p.ph) * 0.08 : ohh ? 0.56 : 0.16;
  const arme = () => { for (const k of [-1, 1]) { const ex = k * (froh ? 0.36 : ohh ? 0.17 : 0.28); for (const [w, c] of [[0.12, rand], [0.12 - tierLinie * 1.7, hemd]]) { g.beginPath(); g.moveTo(k * 0.16, -0.41); g.quadraticCurveTo(k * (froh ? 0.36 : 0.32), froh ? -0.5 : -0.32, ex, -oben); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } flaeche(() => ovalPfad(ex, -oben, 0.06, 0.06), haut, 0.015); } };
  if (ohh) { kopf(); arme(); } else { arme(); kopf(); }
  if (p.schild && !ohh) { g.strokeStyle = '#9a6a3a'; g.lineWidth = 0.045; g.beginPath(); g.moveTo(0.33, -oben); g.lineTo(0.33, -1.16); g.stroke(); flaeche(() => { g.beginPath(); g.rect(0.05, -1.44, 0.56, 0.34); }, '#ffffff', 0.02); g.fillStyle = '#ff4f62'; sternPfad(0.33, -1.27, 0.13, 5, 0.45, -1.57); g.fill(); }
  g.restore();
}
