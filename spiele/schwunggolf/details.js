// Sayaswing Golf: alles, was den Platz lebendig macht. Blumen, Tiere, Publikum, Wahrzeichen, Funken, der Golddrache
// und die zusätzlichen Klänge. Nichts davon ändert das Spiel: Es ist Schmuck.
// Wird vor dem Spiel geladen und benutzt dessen Zeichenhilfen erst beim Aufruf.
'use strict';

// ---------- Schmuck am Boden ----------
// Je Platz sechs kleine Bilder: zwei Blumen, zwei Grasbüschel, Stein und eine Besonderheit
let zierBilder = null;
function zierBauen() {
  const n = 48, bild = (maler) => muster(n, (m) => { m.translate(n / 2, n / 2); m.lineJoin = 'round'; m.lineCap = 'round'; maler(m); });
  const tinte = '#1a2a20';
  const blume = (farbe, mitte, blaetter) => bild((m) => {
    m.strokeStyle = tinte; m.lineWidth = 6; m.beginPath(); m.moveTo(0, 4); m.quadraticCurveTo(-3, 14, 0, 21); m.stroke(); m.strokeStyle = '#2f9a4a'; m.lineWidth = 3; m.stroke();
    for (const lage of [0, 1]) for (let k = 0; k < blaetter; k++) { const w = k / blaetter * 6.283 - 1.57; m.beginPath(); m.ellipse(Math.cos(w) * 8, Math.sin(w) * 8 - 4, 7.5, 5.5, w, 0, 6.3); if (lage) { m.fillStyle = farbe; m.fill(); } else { m.strokeStyle = tinte; m.lineWidth = 4; m.stroke(); } }
    m.beginPath(); m.arc(0, -4, 4.5, 0, 6.3); m.fillStyle = mitte; m.fill(); m.strokeStyle = tinte; m.lineWidth = 1.5; m.stroke();
  });
  const busch = (hell, dunkel) => bild((m) => { for (const lage of [0, 1]) for (const [a, l] of [[-0.75, 17], [-0.35, 24], [0.05, 28], [0.42, 22], [0.8, 16]]) { m.beginPath(); m.moveTo(a * 9 - 4, 18); m.quadraticCurveTo(a * 12 - 2, 4, Math.sin(a) * l, 18 - Math.cos(a) * l * 1.15); m.quadraticCurveTo(a * 12 + 5, 6, a * 9 + 4, 18); m.closePath(); if (lage) { m.fillStyle = a > 0.2 ? dunkel : hell; m.fill(); } else { m.strokeStyle = tinte; m.lineWidth = 4; m.stroke(); } } });
  const stein = (hell, dunkel) => bild((m) => { m.beginPath(); m.moveTo(-18, 14); m.quadraticCurveTo(-20, -6, -5, -11); m.quadraticCurveTo(12, -14, 18, 2); m.quadraticCurveTo(21, 14, 12, 15); m.closePath(); m.fillStyle = dunkel; m.fill(); m.save(); m.clip(); m.fillStyle = hell; m.beginPath(); m.ellipse(-4, -5, 16, 12, 0.2, 0, 6.3); m.fill(); m.restore(); m.strokeStyle = tinte; m.lineWidth = 3; m.stroke(); });
  const pilz = bild((m) => { m.fillStyle = '#fff4dc'; m.strokeStyle = tinte; m.lineWidth = 3; m.beginPath(); m.moveTo(-6, 0); m.lineTo(-8, 18); m.lineTo(8, 18); m.lineTo(6, 0); m.closePath(); m.fill(); m.stroke(); m.beginPath(); m.moveTo(-19, 3); m.bezierCurveTo(-18, -24, 18, -24, 19, 3); m.quadraticCurveTo(0, 9, -19, 3); m.fillStyle = '#e8413a'; m.fill(); m.stroke(); m.fillStyle = '#fff'; for (const [x, y, r] of [[-8, -5, 4], [4, -11, 3.4], [10, -2, 3]]) { m.beginPath(); m.arc(x, y, r, 0, 6.3); m.fill(); } });
  const muschel = bild((m) => { m.beginPath(); m.moveTo(0, 16); for (let k = 0; k <= 6; k++) { const w = -2.7 + k / 6 * 2.26; m.quadraticCurveTo(Math.cos(w - 0.19) * 24, 14 + Math.sin(w - 0.19) * 24, Math.cos(w) * 20, 14 + Math.sin(w) * 20); } m.closePath(); m.fillStyle = '#ffc2b0'; m.fill(); m.strokeStyle = tinte; m.lineWidth = 3; m.stroke(); m.lineWidth = 1.5; for (let k = 1; k < 6; k++) { const w = -2.7 + k / 6 * 2.26; m.beginPath(); m.moveTo(0, 15); m.lineTo(Math.cos(w) * 18, 14 + Math.sin(w) * 18); m.stroke(); } });
  const laterne = bild((m) => { m.strokeStyle = tinte; m.lineWidth = 3; const t = (x, y, b, h, f) => { m.fillStyle = f; m.beginPath(); m.rect(x, y, b, h); m.fill(); m.stroke(); }; t(-10, 16, 20, 5, '#8d93a8'); t(-4, 4, 8, 12, '#a8aec2'); t(-9, -8, 18, 12, '#c3c8d8'); t(-4, -5, 8, 7, '#ffd84f'); m.beginPath(); m.moveTo(-17, -7); m.quadraticCurveTo(-5, -12, 0, -21); m.quadraticCurveTo(5, -12, 17, -7); m.closePath(); m.fillStyle = '#8d93a8'; m.fill(); m.stroke(); });
  zierBilder = [
    [blume('#ffffff', '#ffd23a', 7), blume('#ff8ab8', '#fff36b', 5), busch('#7ade58', '#3f9e44'), busch('#a4ea68', '#4fae3e'), stein('#c4cad8', '#848ca4'), pilz],
    [blume('#ffe36b', '#e8862a', 6), blume('#a8c8ff', '#ffffff', 5), busch('#d8dc7a', '#9aa03e'), busch('#b8d870', '#6f9a3c'), stein('#e8dcc4', '#a89474'), muschel],
    [blume('#ffb0d8', '#ffffff', 5), blume('#c8a0ff', '#ffe36b', 6), busch('#a0e888', '#4a9a58'), busch('#c4f090', '#5fae50'), stein('#d0ccdc', '#8a84a0'), laterne],
  ];
}
// Was an diesem Loch wo steht. Immer gleich, weil aus der Lochnummer gewürfelt.
function lochDetails(L) {
  if (L.details) return L.details;
  const zf = zufallsQuelle(L.nr * 733 + platzNr * 4099 + 17), zier = [], tiere = [], leute = [];
  const frei = (x, y, r) => L.baeume.every((b) => (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) > (b.r + r) * (b.r + r));
  for (let s = -25; s < L.total + 25; s += 4.5) for (const q0 of [-1, 1]) {
    const p = L.punktBei(s + zf() * 4, q0 * (L.fw / 2 + 2 + zf() * zf() * (L.korridor - L.fw / 2 - 2))), wahl = zf(), gr = 0.8 + zf() * 0.5;
    if (zf() < 0.22 || untergrund(L, p.x, p.y) !== 'rough' || !frei(p.x, p.y, 0)) continue;
    // Büschel in kleinen Gruppen, Blumen dazwischen, selten ein Stein oder die Besonderheit
    const art = wahl < 0.26 ? 2 : wahl < 0.52 ? 3 : wahl < 0.72 ? 0 : wahl < 0.88 ? 1 : wahl < 0.95 ? 4 : 5;
    zier.push({ x: p.x, y: p.y, art, gr });
    if (art < 4) for (let k = 0; k < 2; k++) { const x = p.x + (zf() - 0.5) * 7, y = p.y + (zf() - 0.5) * 7; if (untergrund(L, x, y) === 'rough' && frei(x, y, 0)) zier.push({ x, y, art: zf() < 0.5 ? art : 2, gr: gr * 0.8 }); }
  }
  for (let v = 0; v < 60 && tiere.length < 5; v++) {
    const p = L.punktBei(40 + zf() * Math.max(30, L.total - 60), (zf() < 0.5 ? -1 : 1) * (L.fw / 2 + 5 + zf() * 12));
    if (untergrund(L, p.x, p.y) === 'rough' && frei(p.x, p.y, 3)) tiere.push({ x: p.x, y: p.y, ph: zf() * 9, schreck: 0 });
  }
  // Publikum: im Bogen hinter und neben dem Grün
  const gr = L.gruen;
  for (let k = 0; k < 26; k++) {
    const w = -1.9 + k / 25 * 3.8 + (zf() - 0.5) * 0.06, reihe = k % 2, a = gr.a + 5.5 + reihe * 2.6, b = gr.b + 5.5 + reihe * 2.6;
    const vor = Math.cos(w) * b, quer = Math.sin(w) * a, x = gr.x + Math.cos(gr.w) * vor + Math.sin(gr.w) * quer, y = gr.y + Math.sin(gr.w) * vor - Math.cos(gr.w) * quer;
    const u = untergrund(L, x, y);
    if ((u === 'rough' || u === 'fairway') && frei(x, y, -1)) leute.push({ x, y, ph: zf() * 6.28, haar: ['#2b3470', '#f0742c', '#5a3420', '#ffd84f', '#8a6ad8', '#1c1530', '#ff86b6'][Math.floor(zf() * 7)], hemd: ['#ff5a5a', '#ffffff', '#5cc0ff', '#ffd84f', '#7dff8a', '#c86aff'][Math.floor(zf() * 6)], schild: zf() < 0.16 });
  }
  return (L.details = { zier, tiere, leute });
}
function zeichneZier() {
  if (!zierBilder) zierBauen();
  const bilder = zierBilder[platzNr], d = lochDetails(loch), klein = kam.z < 1.6;
  d.zier.forEach((z, k) => {
    if (klein && k % 2) return;
    const p = zuSchirm(z.x, z.y);
    if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) return;
    const s = klemme(kam.z * 2.2, 7, 34) * z.gr * (z.art > 3 ? 1.25 : 1);
    g.drawImage(bilder[z.art], p.x - s / 2, p.y - s / 2, s, s);
  });
}

// ---------- Tiere ----------
// Lindenhain: Schafe. Möwenklippe: Krabben. Kirschtal: Katzen. Fliegt ein Ball vorbei, erschrecken sie.
const TIER_RUF = [['MÄÄH?!', 'BÄÄH!'], ['ZWICK!', 'KLACK?!'], ['MIAU?!', 'FAUCH!']];
function zeichneTiere(zeit) {
  if (kam.z < 1.05) return;
  const ball = spieler[aktiv] && spieler[aktiv].ball, laut = zustand === 'flug' || zustand === 'rollen';
  lochDetails(loch).tiere.forEach((t, k) => {
    const wx = t.x + Math.sin(zeit * 0.22 + t.ph) * 3, wy = t.y + Math.cos(zeit * 0.17 + t.ph * 2) * 2.4, p = zuSchirm(wx, wy);
    if (laut && ball && t.schreck <= 0 && Math.hypot(ball.x - wx, ball.y - wy) < 13) { t.schreck = 1.4; tonExtra('tier' + platzNr); }
    if (t.schreck > 0) t.schreck -= 1 / 60;
    if (p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) return;
    const s = klemme(kam.z * 2.6, 9, 30), hoch = t.schreck > 0 ? Math.abs(Math.sin(t.schreck * 12)) * s * 0.7 : 0, blick = Math.cos(zeit * 0.22 + t.ph) > 0 ? 1 : -1;
    g.fillStyle = 'rgba(0,25,0,0.25)'; g.beginPath(); g.ellipse(p.x, p.y + s * 0.42, s * 0.6, s * 0.17, 0, 0, ZWEI_PI); g.fill();
    g.save(); g.translate(p.x, p.y - hoch); g.scale(s * blick, s); zeichneTier(platzNr, zeit + t.ph, t.schreck > 0); g.restore();
    if (t.schreck > 0) { comicText('!', p.x, p.y - s * 1.1 - hoch, s * 0.8, { oben: '#fff36b', unten: '#ff5a1f' }); if (t.schreck > 0.5) comicText(TIER_RUF[platzNr][k % 2], p.x, p.y - s * 1.9 - hoch, Math.min(20, s * 0.8), { oben: '#ffffff', unten: '#ffe9a8' }); }
  });
}
// zeichneTier und zeichneZuschauer stehen in tiere.js

// ---------- Publikum ----------
const publikum = { art: '', t: 9 };
function publikumRuf(art) { publikum.art = art; publikum.t = 0; tonExtra(art === 'jubel' ? 'menge' : art === 'ohh' ? 'ohh' : 'aah'); }
function zeichnePublikum(zeit) {
  if (kam.z < 1.05) return;
  const liste = [];
  for (const p of lochDetails(loch).leute) { const q = zuSchirm(p.x, p.y); if (q.x > -20 && q.x < W + 20 && q.y > -20 && q.y < H + 30) liste.push([p, q]); }
  liste.sort((a, b) => a[1].y - b[1].y);
  const s = klemme(kam.z * 2.6, 11, 30);
  for (const [p, q] of liste) zeichneZuschauer(p, q.x, q.y, s, zeit);
}

// ---------- Boden: Tiefe, Schaum, Harkspuren ----------
// Verschiebung nach unten auf dem Bildschirm, in Metern der Welt
function runterWelt(punkte) { const a = zuWelt(0, 0), b = zuWelt(0, punkte); return { x: b.x - a.x, y: b.y - a.y }; }
// Dunkle Kante unter einer Fläche: Sie hebt sich vom Boden ab
function kante(maler, punkte, farbe) { const r = runterWelt(punkte); g.save(); g.translate(r.x, r.y); maler(); g.fillStyle = farbe; g.fill(); g.restore(); }
function wasserDetails(zeit) {
  if (!loch.wasser.length) return;
  // Schaumring, der atmet: weißer Rand, darin wieder Wasser
  const e = 1.2 + Math.sin(zeit * 1.4) * 0.35, dick = 2 / kam.z;
  ellipsenPfad(loch.wasser, -e); g.fillStyle = 'rgba(235,252,255,0.8)'; g.fill(); ellipsenPfad(loch.wasser, -e - Math.max(0.3, dick)); g.fillStyle = '#4db6f0'; g.fill();
  ellipsenPfad(loch.wasser, -e - 4); g.fillStyle = '#63c6f7'; g.fill();
}
function wasserBewohner(zeit) {
  if (!loch.wasser.length || kam.z < 1.1) return;
  loch.wasser.forEach((w, i) => {
    if (w.a < 8) return;
    const zf = zufallsQuelle(Math.round(w.x * 3 + w.y * 7) + i);
    for (let k = 0; k < 3; k++) {
      // Seerosenblätter
      const p = zuSchirm(w.x + (zf() - 0.5) * w.a, w.y + (zf() - 0.5) * w.b), r = klemme(kam.z * 0.9, 4, 13), d = zf() * 6;
      g.beginPath(); g.moveTo(p.x, p.y); g.arc(p.x, p.y, r, d, d + 5.6); g.closePath(); g.fillStyle = '#3fae5a'; g.fill(); g.strokeStyle = '#123f4e'; g.lineWidth = 1.6; g.stroke();
      if (k === 0) { sternPfad(p.x, p.y, r * 0.6, 6, 0.5, zeit * 0.1); g.fillStyle = '#ffd0e4'; g.fill(); g.lineWidth = 1; g.stroke(); }
    }
    for (let k = 0; k < 2; k++) {
      // Koi: ein Fisch zieht seine Runde
      const ph = zeit * (0.25 + k * 0.1) + zf() * 6, rx = Math.min(w.a, w.b) * (0.4 + k * 0.12), p = zuSchirm(w.x + Math.cos(ph) * rx, w.y + Math.sin(ph) * rx), q = zuSchirm(w.x + Math.cos(ph + 0.1) * rx, w.y + Math.sin(ph + 0.1) * rx), s = klemme(kam.z * 0.9, 4, 12);
      g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(q.y - p.y, q.x - p.x)); g.globalAlpha = 0.85; g.fillStyle = k ? '#ffffff' : '#ff7a2a';
      g.beginPath(); g.ellipse(0, 0, s, s * 0.42, 0, 0, ZWEI_PI); g.fill(); const f = Math.sin(zeit * 9 + k) * s * 0.35; g.beginPath(); g.moveTo(-s * 0.8, 0); g.lineTo(-s * 1.6, -s * 0.45 + f); g.lineTo(-s * 1.6, s * 0.45 + f); g.closePath(); g.fill(); g.fillStyle = k ? '#ff5a2a' : '#ffffff'; g.beginPath(); g.ellipse(s * 0.2, 0, s * 0.32, s * 0.26, 0, 0, ZWEI_PI); g.fill(); g.restore();
    }
  });
}
function bunkerDetails() {
  g.save(); ellipsenPfad(loch.bunker, -0.6); g.clip();
  g.strokeStyle = 'rgba(170,125,50,0.35)'; g.lineWidth = Math.max(0.12, 1 / kam.z);
  for (const b of loch.bunker) for (let k = -4; k <= 4; k++) { g.beginPath(); g.ellipse(b.x + Math.cos(b.w) * k * 1.6, b.y + Math.sin(b.w) * k * 1.6, 1.2, b.a, b.w, -1.57, 1.57); g.stroke(); }
  g.restore();
}
// Schräge Sonnenbahnen über dem Platz
function zeichneSonnenbahnen(zeit) {
  g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 4; k++) { const x = W * (k * 0.34 - 0.1) + Math.sin(zeit * 0.13 + k * 2) * W * 0.06, b = W * (0.07 + 0.03 * (k % 2)), a = 0.035 + 0.02 * Math.sin(zeit * 0.4 + k); g.fillStyle = `rgba(255,246,190,${a})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + b, 0); g.lineTo(x + b - H * 0.32, H); g.lineTo(x - H * 0.32 - b, H); g.fill(); }
  g.restore();
}

// ---------- Wahrzeichen am Horizont (Sicht von unten) ----------
function zeichneWahrzeichen(hy, zeit) {
  let d = (1.35 + lochNr * 0.0 + (loch ? loch.richtung : 0) - 1.62 - pk.h) % ZWEI_PI; if (d > Math.PI) d -= ZWEI_PI; if (d < -Math.PI) d += ZWEI_PI;
  if (Math.abs(d) > 1.2) return;
  const x = pk.cx - Math.tan(d) * pk.focal, s = pk.focal * 0.13;
  g.save(); g.translate(x, hy); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = TINTE; g.lineWidth = 2.4 / s;
  const voll = (f) => { g.fillStyle = f; g.fill(); g.stroke(); };
  if (platzNr === 0) {
    // Das Schloss des Barons
    for (const [a, b, h] of [[-0.62, 0.26, 0.72], [0.36, 0.26, 0.86], [-0.22, 0.44, 1.05]]) { g.beginPath(); g.rect(a, -h, b, h); voll('#6a5a9a'); g.beginPath(); g.moveTo(a - 0.06, -h); g.lineTo(a + b / 2, -h - 0.42); g.lineTo(a + b + 0.06, -h); g.closePath(); voll('#8a1f45'); g.beginPath(); g.moveTo(a + b / 2, -h - 0.42); g.lineTo(a + b / 2, -h - 0.62); g.stroke(); g.beginPath(); g.moveTo(a + b / 2, -h - 0.62); g.lineTo(a + b / 2 + 0.17, -h - 0.56 + Math.sin(zeit * 6 + a) * 0.02); g.lineTo(a + b / 2, -h - 0.49); g.fillStyle = '#ffd84f'; g.fill(); g.fillStyle = '#ffe36b'; g.fillRect(a + b / 2 - 0.035, -h + 0.18, 0.07, 0.13); }
  } else if (platzNr === 1) {
    // Der Leuchtturm, sein Licht dreht sich
    g.beginPath(); g.moveTo(-0.2, 0); g.lineTo(-0.13, -1.15); g.lineTo(0.13, -1.15); g.lineTo(0.2, 0); g.closePath(); voll('#ffffff'); g.save(); g.clip(); g.fillStyle = '#e8413a'; for (let k = 0; k < 3; k++) g.fillRect(-0.3, -1.05 + k * 0.4, 0.6, 0.2); g.restore(); g.stroke();
    const l = Math.sin(zeit * 0.9); g.fillStyle = `rgba(255,246,170,${0.35 * Math.abs(l)})`; g.beginPath(); g.moveTo(0, -1.26); g.lineTo(l * 3, -1.65); g.lineTo(l * 3, -0.95); g.fill();
    g.beginPath(); g.rect(-0.1, -1.36, 0.2, 0.21); voll('#fff36b'); g.beginPath(); g.moveTo(-0.16, -1.36); g.lineTo(0, -1.56); g.lineTo(0.16, -1.36); g.closePath(); voll('#e8413a');
  } else {
    // Rotes Tor
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 0.44, 0); g.lineTo(k * 0.38, -0.98); g.lineTo(k * 0.28, -0.98); g.lineTo(k * 0.32, 0); g.closePath(); voll('#e8322a'); }
    g.beginPath(); g.rect(-0.52, -0.8, 1.04, 0.1); voll('#e8322a'); g.beginPath(); g.moveTo(-0.74, -1.16); g.quadraticCurveTo(0, -1.0, 0.74, -1.16); g.lineTo(0.66, -0.96); g.quadraticCurveTo(0, -0.86, -0.66, -0.96); g.closePath(); voll('#a81e28');
  }
  g.restore();
}

// ---------- Funken: Gras, Sand, Wasser, Sterne, Holz ----------
let funken = [];
const FUNKEN_ART = {
  gras: { farben: ['#7ade58', '#3f9e44', '#c4f090'], n: 12, v: 130, fall: 420, leben: 0.7 },
  sand: { farben: ['#fbeab0', '#d9bf78', '#fff8dc'], n: 24, v: 170, fall: 460, leben: 0.85 },
  wasser: { farben: ['#e8fbff', '#8fdcff', '#4db6f0'], n: 30, v: 230, fall: 560, leben: 1.0 },
  stern: { farben: ['#fff36b', '#ffffff', '#ff9a1f'], n: 16, v: 190, fall: 120, leben: 0.8 },
  holz: { farben: ['#8a5a2a', '#c48a4a', '#7ade58'], n: 20, v: 200, fall: 480, leben: 0.9 },
};
function funkenLos(art, x, y, mal) {
  const A = FUNKEN_ART[art];
  if (!A || BILD || funken.length > 180) return;
  for (let k = 0; k < A.n * (mal || 1); k++) { const w = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = A.v * (0.35 + Math.random() * 0.8); funken.push({ art, x, y, ox: 0, oy: 0, vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, dauer: A.leben * (0.6 + Math.random() * 0.6), farbe: A.farben[k % 3], gr: 2 + Math.random() * 3.6, w: Math.random() * 6 }); }
}
function funkenSchritt(dt) {
  if (!funken.length) return;
  for (const f of funken) { f.t += dt; f.vy += FUNKEN_ART[f.art].fall * dt; f.ox += f.vx * dt; f.oy += f.vy * dt; }
  funken = funken.filter((f) => f.t < f.dauer);
}
function zeichneFunken() {
  if (!funken.length) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineWidth = 1.3; g.strokeStyle = TINTE;
  for (const f of funken) {
    const p = schirmPunkt(f.x, f.y); if (!p) continue;
    const x = p.x + f.ox, y = p.y + f.oy, r = f.gr * (1 - f.t / f.dauer * 0.6);
    g.fillStyle = f.farbe;
    if (f.art === 'stern') { sternPfad(x, y, r * 1.8, 4, 0.3, f.w + f.t * 5); g.fill(); g.stroke(); }
    else if (f.art === 'wasser') { g.beginPath(); g.arc(x, y, r, 0, ZWEI_PI); g.fill(); g.stroke(); }
    else { g.save(); g.translate(x, y); g.rotate(f.w + f.t * 9); g.beginPath(); g.rect(-r, -r * 0.4, r * 2, r * 0.8); g.fill(); if (f.art !== 'sand') g.stroke(); g.restore(); }
  }
}

// ---------- Flugspur: Flammen (Rang A) und der Golddrache (Rang S) ----------
function zeichneFlammenSpur() {
  if (spur.length < 6 || zustand !== 'flug') return;
  const n = Math.min(spur.length, 46), ab = spur.length - n;
  for (const [farbe, m] of [['rgba(200,30,10,0.75)', 1.5], ['rgba(255,130,30,0.9)', 1], ['rgba(255,240,150,0.95)', 0.45]]) {
    const links = [], rechts = [];
    for (let i = 0; i < n; i++) {
      const a = ballBild(spur[ab + i]).ball, b = ballBild(spur[Math.min(spur.length - 1, ab + i + 1)]).ball, v = ballBild(spur[Math.max(0, ab + i - 1)]).ball, w = Math.atan2(b.y - v.y, b.x - v.x), k = i / n;
      const br = 13 * m * k * (1 + 0.55 * Math.sin(i * 1.9 - spielZeit * 30));
      links.push([a.x + Math.sin(w) * br, a.y - Math.cos(w) * br]); rechts.push([a.x - Math.sin(w) * br * (1 + 0.3 * Math.sin(i * 2.7 + spielZeit * 24)), a.y + Math.cos(w) * br]);
    }
    comicPfad(links.concat(rechts.reverse())); g.fillStyle = farbe; g.fill();
  }
}
function zeichneDrache() {
  if (spur.length < 4 || zustand !== 'flug') return;
  // Der Körper folgt der Flugbahn und schlängelt sich, der Kopf hält den Ball zwischen den Kiefern
  const n = Math.min(spur.length, 84), ab = spur.length - n, pk_ = [], gr = klemme(Math.min(W, H) * 0.036, 12, 24), t = spielZeit;
  for (let i = 0; i < n; i++) { const a = ballBild(spur[ab + i]).ball, b = ballBild(spur[Math.min(spur.length - 1, ab + i + 1)]).ball, v = ballBild(spur[Math.max(0, ab + i - 1)]).ball; let w = Math.atan2(b.y - v.y, b.x - v.x); const k = i / (n - 1), s = Math.sin(i * 0.24 - t * 13) * gr * 0.95 * (1 - Math.pow(k, 4)); pk_.push({ x: a.x - Math.sin(w) * s, y: a.y + Math.cos(w) * s, k }); }
  // Bei kurzem Flug noch kein langer Körper
  const br = (k) => gr * (0.12 + 0.75 * Math.pow(k, 0.7));
  const seite = (i) => { const a = pk_[Math.max(0, i - 1)], b = pk_[Math.min(n - 1, i + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); };
  const l = [], r = [];
  for (let i = 0; i < n; i++) { const w = seite(i), b = br(pk_[i].k); l.push([pk_[i].x + Math.sin(w) * b, pk_[i].y - Math.cos(w) * b]); r.push([pk_[i].x - Math.sin(w) * b, pk_[i].y + Math.cos(w) * b]); }
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,190,40,0.28)'; g.lineWidth = gr * 3.2; g.beginPath(); pk_.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); g.restore();
  // Rückenkamm
  g.fillStyle = '#ff5a1f'; g.strokeStyle = TINTE; g.lineWidth = 2;
  for (let i = 3; i < n - 3; i += 4) { const w = seite(i), b = br(pk_[i].k), x = l[i][0], y = l[i][1]; g.beginPath(); g.moveTo(x - Math.cos(w) * b * 0.6, y - Math.sin(w) * b * 0.6); g.lineTo(x + Math.sin(w) * b * 1.1 - Math.cos(w) * b * 0.9, y - Math.cos(w) * b * 1.1 - Math.sin(w) * b * 0.9); g.lineTo(x + Math.cos(w) * b * 0.6, y + Math.sin(w) * b * 0.6); g.closePath(); g.fill(); g.stroke(); }
  comicPfad(l.concat(r.slice().reverse())); g.fillStyle = '#ffc62a'; g.fill(); g.lineWidth = 3; g.stroke();
  // heller Bauch und Schuppen
  comicPfad(r.concat(pk_.map((p) => [p.x, p.y]).reverse())); g.fillStyle = '#fff2a8'; g.fill();
  g.strokeStyle = 'rgba(190,90,10,0.7)'; g.lineWidth = 1.5; for (let i = 4; i < n - 2; i += 3) { const w = seite(i), b = br(pk_[i].k) * 0.6; g.beginPath(); g.arc(pk_[i].x + Math.sin(w) * b * 0.7, pk_[i].y - Math.cos(w) * b * 0.7, b, w - 1.1, w + 1.1); g.stroke(); }
  // Kopf
  const e = pk_[n - 1], w = Math.atan2(e.y - pk_[Math.max(0, n - 7)].y, e.x - pk_[Math.max(0, n - 7)].x), auf = 0.25 + 0.08 * Math.sin(t * 20);
  g.translate(e.x, e.y); g.rotate(w); g.scale(gr * 1.75, gr * 1.75 * (Math.cos(w) < 0 ? -1 : 1)); g.strokeStyle = TINTE; g.lineWidth = 0.09;
  const voll = (f) => { g.fillStyle = f; g.fill(); g.stroke(); };
  for (let k = 0; k < 4; k++) { const f = Math.sin(t * 14 + k) * 0.12; g.beginPath(); g.moveTo(-0.5, -0.45 + k * 0.26); g.quadraticCurveTo(-1.2, -0.9 + k * 0.5 + f, -1.75, -0.7 + k * 0.5 + f * 2); g.quadraticCurveTo(-1.1, -0.45 + k * 0.42 + f, -0.4, -0.2 + k * 0.24); g.closePath(); voll('#ff5a1f'); }
  g.beginPath(); g.moveTo(-0.3, -0.5); g.quadraticCurveTo(-0.75, -1.15, -1.35, -1.2); g.quadraticCurveTo(-0.7, -0.85, -0.05, -0.55); g.closePath(); voll('#fff6e0');
  g.save(); g.rotate(auf); g.beginPath(); g.moveTo(-0.5, 0.15); g.lineTo(0.95, 0.2); g.quadraticCurveTo(0.9, 0.46, 0.4, 0.5); g.quadraticCurveTo(-0.2, 0.62, -0.6, 0.4); g.closePath(); voll('#ffb21f'); g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0.2 + k * 0.18, 0.2); g.lineTo(0.27 + k * 0.18, 0.02); g.lineTo(0.35 + k * 0.18, 0.2); g.fill(); } g.restore();
  g.save(); g.rotate(-auf * 0.7); g.beginPath(); g.moveTo(-0.65, 0.2); g.quadraticCurveTo(-0.75, -0.5, -0.1, -0.62); g.quadraticCurveTo(0.3, -0.62, 0.55, -0.36); g.quadraticCurveTo(0.95, -0.46, 1.15, -0.2); g.quadraticCurveTo(1.18, 0.02, 1.0, 0.08); g.lineTo(-0.2, 0.12); g.closePath(); voll('#ffc62a');
  g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0.3 + k * 0.19, 0.08); g.lineTo(0.38 + k * 0.19, 0.28); g.lineTo(0.46 + k * 0.19, 0.08); g.fill(); }
  g.beginPath(); g.ellipse(0.12, -0.3, 0.2, 0.13, 0.25, 0, ZWEI_PI); voll('#ffffff'); g.beginPath(); g.arc(0.18, -0.29, 0.07, 0, ZWEI_PI); g.fillStyle = '#e8141f'; g.fill(); g.beginPath(); g.moveTo(-0.14, -0.52); g.lineTo(0.4, -0.34); g.lineWidth = 0.13; g.stroke(); g.lineWidth = 0.07; g.beginPath(); g.arc(1.0, -0.2, 0.05, 0, ZWEI_PI); g.stroke();
  g.beginPath(); g.moveTo(1.0, -0.1); g.bezierCurveTo(0.9, -0.9 + Math.sin(t * 9) * 0.15, 0.0, -1.0, -0.6, -1.3 + Math.sin(t * 11) * 0.2); g.lineWidth = 0.12; g.stroke(); g.strokeStyle = '#fff2a8'; g.lineWidth = 0.055; g.stroke(); g.restore();
  g.restore();
}

// ---------- Klang ----------
// Ein künstlicher Hallraum macht große Momente groß. Alles entsteht im Code.
let hallBus = null;
function hall() {
  if (hallBus) return hallBus;
  const n = Math.floor(ac.sampleRate * 1.6), b = ac.createBuffer(2, n, ac.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
  const c = ac.createConvolver(); c.buffer = b;
  const nass = ac.createGain(); nass.gain.value = 0.42; hallBus = ac.createGain(); hallBus.connect(hauptLaut); hallBus.connect(c); c.connect(nass); nass.connect(hauptLaut);
  return hallBus;
}
// Ein Ton mit Gleiten: f0 nach f1. o: art, an (Einschwingen), filter, q, wann, trocken
function gleit(f0, f1, dauer, laut, o) {
  o = o || {}; const t = ac.currentTime + (o.wann || 0), osz = ac.createOscillator(), gn = ac.createGain();
  osz.type = o.art || 'sine'; osz.frequency.setValueAtTime(f0, t); osz.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dauer);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(laut, t + (o.an || 0.005)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  osz.connect(gn); let aus = gn;
  if (o.filter) { const fl = ac.createBiquadFilter(); fl.type = o.filterArt || 'lowpass'; fl.frequency.value = o.filter; fl.Q.value = o.q || 1; gn.connect(fl); aus = fl; }
  aus.connect(o.trocken ? hauptLaut : hall()); osz.start(t); osz.stop(t + dauer + 0.05);
}
function zisch(dauer, laut, art, f0, f1, o) {
  o = o || {}; const t = ac.currentTime + (o.wann || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), gn = ac.createGain();
  s.buffer = rauschen; s.loop = true; fl.type = art; fl.Q.value = o.q || 0.8; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dauer);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(laut, t + (o.an || 0.005)); gn.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(fl); fl.connect(gn); gn.connect(o.trocken ? hauptLaut : hall()); s.start(t, Math.random() * 0.5); s.stop(t + dauer + 0.05);
}
// Viele Stimmen auf einmal: verstimmte Sägen durch zwei Vokalfilter. vokal: 'o' oder 'a'
function chor(vokal, dauer, laut, f0, f1, wann) {
  const [a, b] = vokal === 'o' ? [430, 820] : [800, 1250];
  for (let k = 0; k < 7; k++) { const m = 0.72 + k * 0.13 + Math.random() * 0.05, v = (wann || 0) + Math.random() * 0.12, l = laut * 0.85; gleit(f0 * m, f1 * m, dauer * (0.8 + Math.random() * 0.3), l, { art: 'sawtooth', an: 0.12, filter: k % 2 ? a : b, filterArt: 'bandpass', q: 4, wann: v }); }
  zisch(dauer, laut * 0.8, 'bandpass', a * 1.4, a * 1.2, { an: 0.15, q: 1.5, wann });
}
function klatschen(dauer, laut, wann) { const n = Math.round(dauer * 26); for (let k = 0; k < n; k++) { const u = k / n; zisch(0.05, laut * (0.4 + Math.random() * 0.6) * Math.sin(Math.PI * Math.min(1, u * 1.6 + 0.15)), 'bandpass', 1100 + Math.random() * 1500, 1000, { q: 1.6, wann: (wann || 0) + u * dauer + Math.random() * 0.04 }); } }
function tonExtra(art) {
  if (!ac || STUMM) return;
  try {
    switch (art) {
      case 'kuller': for (let k = 0; k < 11; k++) gleit(190 - k * 5, 130 - k * 4, 0.05, 0.3, { art: 'triangle', wann: k * (0.05 + k * 0.004), trocken: 1 }); break;
      case 'grille': for (let k = 0; k < 9; k++) gleit(4300, 4200, 0.035, 0.12, { wann: Math.floor(k / 3) * 0.32 + (k % 3) * 0.05 }); break;
      case 'wind': zisch(1.0, 0.4, 'bandpass', 420, 1100, { an: 0.35, q: 2 }); break;
      case 'schnecke': [523, 659, 784, 659, 880, 784].forEach((f, k) => gleit(f, f, 0.1, 0.14, { art: 'square', filter: 1800, wann: k * 0.11 })); break;
      case 'hupe': for (const w of [0, 0.15]) gleit(392, 385, 0.11, 0.35, { art: 'sawtooth', filter: 1300, filterArt: 'bandpass', q: 1.5, wann: w }); break;
      case 'schreck': gleit(320, 1250, 0.55, 0.3, { art: 'sawtooth', an: 0.04, filter: 1500, filterArt: 'bandpass', q: 1.6 }); chor('a', 0.7, 0.24, 300, 420, 0.05); gleit(90, 40, 0.4, 0.5); break;
      case 'stein': gleit(130, 40, 0.5, 0.6, { art: 'triangle' }); zisch(0.25, 0.35, 'lowpass', 900, 200); break;
      case 'knacks': for (let k = 0; k < 6; k++) zisch(0.04, 0.6, 'bandpass', 1500 + Math.random() * 1800, 700, { q: 3, wann: k * 0.07 + Math.random() * 0.04 }); break;
      case 'geist': gleit(440, 990, 1.1, 0.14, { an: 0.2 }); gleit(446, 1000, 1.1, 0.1, { an: 0.2, wann: 0.05 }); break;
      case 'summ': for (let k = 0; k < 7; k++) gleit(185 + 45 * Math.sin(k * 1.7), 185 + 45 * Math.sin((k + 1) * 1.7), 0.15, 0.2, { art: 'sawtooth', an: 0.03, filter: 1300, wann: k * 0.12, trocken: 1 }); break;
      case 'rutsch': gleit(1300, 260, 0.35, 0.22, { art: 'triangle', an: 0.02 }); break;
      case 'plopp': gleit(260, 900, 0.09, 0.4); break;
      case 'ha': zisch(0.3, 0.45, 'bandpass', 600, 1700, { an: 0.12, q: 1.4 }); gleit(260, 420, 0.28, 0.16, { art: 'sawtooth', an: 0.08, filter: 1000, filterArt: 'bandpass', q: 2 }); break;
      case 'hatschi': zisch(0.4, 0.4, 'highpass', 1500, 4000); gleit(900, 300, 0.3, 0.28, { art: 'sawtooth', filter: 1700, filterArt: 'bandpass', q: 1.4 }); gleit(140, 45, 0.35, 0.6); break;
      case 'tröt': [[233, 0], [220, 0.16], [208, 0.32]].forEach(([f, w], k) => gleit(f, k === 2 ? f * 0.85 : f, k === 2 ? 0.45 : 0.14, 0.32, { art: 'sawtooth', filter: 900, wann: w })); break;
      case 'trippel': for (let k = 0; k < 14; k++) gleit(1500 + (k % 2) * 350, 1100, 0.025, 0.16, { art: 'triangle', wann: k * 0.05, trocken: 1 }); break;
      case 'kraehe': for (const w of [0, 0.2]) gleit(640, 430, 0.17, 0.5, { art: 'sawtooth', an: 0.02, filter: 1300, filterArt: 'bandpass', q: 2, wann: w }); break;
      case 'blubb': for (let k = 0; k < 6; k++) { const f = 220 + Math.random() * 260; gleit(f, f * 2.1, 0.09, 0.3, { wann: k * 0.11 + Math.random() * 0.05 }); } break;
      case 'klonk': gleit(420, 210, 0.2, 0.6, { art: 'triangle' }); gleit(1260, 1200, 0.25, 0.14); break;
      case 'schimpf': for (let k = 0; k < 9; k++) { const f = 900 + Math.random() * 700; gleit(f, f * 1.3, 0.055, 0.2, { art: 'square', filter: 2600, wann: k * 0.065, trocken: 1 }); } break;
      case 'pfiff': gleit(1900, 500, 0.95, 0.2, { an: 0.04 }); break;
      case 'pling': gleit(2637, 2630, 1.0, 0.2); gleit(3951, 3945, 0.8, 0.12, { wann: 0.06 }); break;
      case 'herz': gleit(75, 42, 0.13, 0.9, { trocken: 1 }); gleit(68, 38, 0.13, 0.6, { trocken: 1, wann: 0.15 }); break;
      case 'moewe': case 'tier1b': for (let k = 0; k < 3; k++) gleit(1150 - k * 70, 720 - k * 40, 0.26, 0.28, { art: 'sawtooth', an: 0.04, filter: 2100, filterArt: 'bandpass', q: 3, wann: k * 0.3 }); break;
      case 'tier0': gleit(420, 330, 0.5, 0.5, { art: 'sawtooth', an: 0.05, filter: 1100, filterArt: 'bandpass', q: 3 }); for (let k = 0; k < 6; k++) gleit(390, 360, 0.06, 0.16, { art: 'square', filter: 1200, wann: 0.08 + k * 0.07 }); break;
      case 'tier1': for (let k = 0; k < 4; k++) zisch(0.04, 0.9, 'bandpass', 2600, 2000, { q: 3, wann: k * 0.09 }); break;
      case 'tier2': gleit(520, 940, 0.18, 0.42, { art: 'sawtooth', an: 0.04, filter: 1700, filterArt: 'bandpass', q: 3 }); gleit(940, 480, 0.26, 0.42, { art: 'sawtooth', filter: 1400, filterArt: 'bandpass', q: 3, wann: 0.17 }); break;
      case 'menge': chor('a', 1.5, 0.3, 210, 260); klatschen(2.4, 0.6, 0.2); for (let k = 0; k < 2; k++) { gleit(1500, 2500, 0.14, 0.06, { wann: 0.5 + k * 0.7 }); gleit(2500, 1700, 0.22, 0.06, { wann: 0.64 + k * 0.7 }); } break;
      case 'ohh': chor('o', 1.2, 0.34, 230, 150); break;
      case 'aah': chor('a', 0.8, 0.22, 180, 215); break;
      case 'schwert': gleit(3100, 3000, 0.8, 0.07, { art: 'triangle' }); gleit(4700, 4600, 0.6, 0.045); zisch(0.12, 0.22, 'highpass', 5000, 8000); break;
      case 'drache': zisch(1.3, 0.75, 'bandpass', 260, 900, { an: 0.2, q: 1.4 }); gleit(95, 190, 0.5, 0.35, { art: 'sawtooth', an: 0.15, filter: 620 }); gleit(190, 60, 0.9, 0.4, { art: 'sawtooth', filter: 720, wann: 0.45 }); break;
    }
  } catch (e) { /* Ton ist Beiwerk */ }
}
// Der Treffer bekommt je nach Rang mehr Wucht: Peitsche, Metall, Tiefe, Echo
function klangTreffer(stufe, putt) {
  if (!ac || STUMM || putt) return;
  try {
    if (stufe === 0) { gleit(330, 120, 0.35, 0.25, { art: 'triangle' }); zisch(0.2, 0.25, 'lowpass', 900, 200); return; }
    if (stufe >= 2) { zisch(0.06, 0.5, 'highpass', 3600, 1800); gleit(1900, 1850, 0.35, 0.07 + 0.02 * stufe, { art: 'triangle' }); }
    if (stufe >= 3) { gleit(150, 30, 0.8, 0.55); zisch(0.7, 0.32, 'lowpass', 3000, 120); for (const w of [0.18, 0.36]) zisch(0.06, 0.24 - w * 0.35, 'highpass', 3000, 1600, { wann: w }); }
    if (stufe === 4) { gleit(92, 26, 1.8, 0.45); zisch(1.6, 0.3, 'lowpass', 1600, 60, { wann: 0.04 }); for (const f of [523, 659, 784, 1047]) gleit(f * 2, f * 2.01, 1.5, 0.045, { art: 'triangle', wann: 0.1 }); }
  } catch (e) { /* egal */ }
}
// Umgebung: einzelne Rufe und Wellen mit Pausen dazwischen, kein Dauerton
let umgebungZeit = 2;
function umgebung(dt) {
  if (!ac || STUMM || !musikAn || film || szene || spielMenueOffen() || !loch || !['zielen', 'intro', 'warte', 'rollen'].includes(zustand)) return;
  umgebungZeit -= dt;
  if (umgebungZeit > 0) return;
  umgebungZeit = 2.4 + Math.random() * 4.5;
  try {
    const z = Math.random();
    if (platzNr === 1) { if (z < 0.6) zisch(2.8, 0.09, 'lowpass', 500, 1500, { an: 1.1 }); else gleit(1000, 640, 0.3, 0.028, { art: 'sawtooth', an: 0.05, filter: 1900, filterArt: 'bandpass', q: 3 }); }
    else if (platzNr === 2) { if (z < 0.35) { gleit(620, 420, 0.09, 0.12, { art: 'triangle' }); gleit(300, 210, 0.12, 0.12, { art: 'triangle', wann: 0.03 }); } else { const l = [587, 659, 784, 880, 1175], n = 2 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) { const f = l[Math.floor(Math.random() * 5)] * 2; gleit(f, f * 0.998, 1.1, 0.022, { wann: k * (0.16 + Math.random() * 0.22) }); } } }
    else if (z < 0.2) for (const w of [0, 0.34]) gleit(w ? 560 : 700, w ? 555 : 690, 0.24, 0.05, { an: 0.03, wann: w }); else { const f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4); for (let k = 0; k < n; k++) gleit(f * (1 + (k % 2) * 0.16), f * (1.2 - (k % 2) * 0.2), 0.08, 0.034, { wann: k * 0.12 }); }
  } catch (e) { /* egal */ }
}
// Der Ball im Flug: ein Rauschen und ein Pfiff, deren Höhe der Flughöhe folgt. Endet mit der Landung.
let flugTon = null, zustandVorher = '';
function flugTonAn() {
  if (!ac || STUMM || flugTon) return;
  try {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(), o = ac.createOscillator(), b = ac.createGain();
    s.buffer = rauschen; s.loop = true; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.value = 700; a.gain.value = 0.0001; s.connect(f); f.connect(a); a.connect(hauptLaut); s.start();
    o.type = 'sine'; o.frequency.value = 900; b.gain.value = 0.0001; o.connect(b); b.connect(hall()); o.start(); flugTon = { s, f, a, o, b };
  } catch (e) { flugTon = null; }
}
function flugTonAus() { const f = flugTon; if (!f) return; flugTon = null; try { const t = ac.currentTime; f.a.gain.setTargetAtTime(0, t, 0.03); f.b.gain.setTargetAtTime(0, t, 0.03); f.s.stop(t + 0.3); f.o.stop(t + 0.3); } catch (e) { /* egal */ } }

// ---------- Jeden Schritt ----------
function detailSchritt(dt) {
  publikum.t += dt;
  funkenSchritt(dt);
  umgebung(dt);
  const fliegt = zustand === 'flug' && flug && spieler[aktiv] && !spielMenueOffen();
  if (fliegt) {
    if (zustandVorher !== 'flug' && schlagRang === 4) tonExtra('drache');
    if (!flugTon) flugTonAn();
    if (flugTon) { const u = flugAnteil(), h = 4 * u * (1 - u), t = ac.currentTime; flugTon.f.frequency.setTargetAtTime(500 + 1700 * h, t, 0.05); flugTon.a.gain.setTargetAtTime([0.03, 0.05, 0.08, 0.13, 0.17][schlagRang] * (0.5 + 0.5 * h), t, 0.06); flugTon.o.frequency.setTargetAtTime(1500 - 900 * u + (schlagRang ? 0 : 160 * Math.sin(spielZeit * 22)), t, 0.04); flugTon.b.gain.setTargetAtTime(u > 0.5 || !schlagRang ? 0.028 : 0.006, t, 0.1); }
  } else flugTonAus();
  zustandVorher = zustand;
}
