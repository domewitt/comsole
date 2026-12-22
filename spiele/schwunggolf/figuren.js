// Sayaswing Golf: Köpfe und Brustbilder der Figuren.
// Grundsatz: Jede Frisur ist EIN durchgehender Umriss, keine angesetzten Zacken. Licht kommt immer von links oben,
// Linien sind fein, laufen spitz aus und haben die dunkle Farbe dessen, was sie umranden.
// Wird vor dem Spiel geladen und benutzt dessen Hilfen erst beim Aufruf.
'use strict';

const FEDER = '#2b1a2e';       // die dunkelste Linie: warm statt schwarz
const linieZu = (farbe, k) => farbMisch(farbe, '#1d0f2a', k === undefined ? 0.68 : k);

// Spitz auslaufender Federstrich: dick in der Mitte, an beiden Enden null
function federzug(x0, y0, cx, cy, x1, y1, dick) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d * dick, ny = dx / d * dick;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx + nx, cy + ny, x1, y1); g.quadraticCurveTo(cx - nx, cy - ny, x0, y0); g.closePath(); g.fill();
}

// ---------- Frisuren ----------
// Ein Umriss läuft im Uhrzeigersinn: [x, y, bauch]. bauch wölbt die Strecke dorthin nach außen (plus) oder innen (minus).
// vorn: Schopf mit Pony und Strähnen vor den Ohren. hinten: alles hinter dem Kopf (Liste von Umrissen).
const FRISUR = {
  // Ren: zerzaust, vom Wind nach rechts gelegt
  stachel: {
    vorn: [[-0.8, 0.5], [-0.98, -0.02, 0.1], [-1.2, 0.02, -0.08], [-1.08, -0.36, 0.14], [-1.36, -0.46, -0.1], [-1.06, -0.8, 0.16], [-1.2, -1.12, -0.1], [-0.72, -1.16, 0.16],
      [-0.66, -1.5, -0.14], [-0.2, -1.32, 0.14], [0.1, -1.66, -0.16], [0.4, -1.27, 0.2], [0.86, -1.46, -0.14], [0.84, -1.0, 0.2], [1.3, -0.98, -0.12], [1.05, -0.55, 0.18], [1.36, -0.34, -0.1], [1.0, -0.06, 0.14], [0.82, 0.48, 0.08],
      [0.74, -0.12, -0.06], [0.64, 0.1, 0.06], [0.5, -0.32, -0.12], [0.3, 0.02, 0.14], [0.14, -0.42, -0.14], [-0.04, 0.14, 0.16], [-0.24, -0.4, -0.12], [-0.46, 0.04, 0.14], [-0.6, -0.26, -0.08], [-0.7, 0.08, 0.08], [-0.76, -0.06, 0], [-0.8, 0.5, -0.04]],
    hinten: [[[-0.96, -0.3], [0.96, -0.3, 0.3], [1.1, 0.42, 0.06], [0.84, 0.36, -0.1], [0.82, 0.86, 0.1], [0.5, 0.7, -0.1], [-0.5, 0.7, 0], [-0.78, 0.9, -0.1], [-0.84, 0.4, 0.1], [-1.06, 0.46, -0.1], [-0.96, -0.3, 0.06]]],
  },
  // Hana: seitlicher Pony, hoher Pferdeschwanz
  zopf: {
    vorn: [[-0.88, 0.98], [-1.02, 0.1, 0.1], [-0.98, -0.6, 0.08], [-0.52, -1.18, 0.16], [0.1, -1.3, 0.1], [0.68, -1.12, 0.1], [1.0, -0.5, 0.16], [1.01, 0.15, 0.06], [0.84, 0.96, 0.12],
      [0.8, 0.2, -0.1], [0.72, -0.14, 0], [0.6, 0.08, 0.1], [0.42, -0.36, -0.14], [0.1, 0.03, 0.2], [-0.02, -0.42, -0.1], [-0.36, 0.02, 0.2], [-0.42, -0.34, -0.1], [-0.68, 0.12, 0.14], [-0.77, -0.02, 0], [-0.88, 0.98, -0.08]],
    hinten: [[[0.2, -1.12], [0.86, -1.5, 0.16], [1.68, -0.62, 0.26], [1.98, 1.1, 0.02], [1.68, 0.72, -0.12], [1.56, 1.42, 0.14], [1.32, 0.5, -0.14], [1.16, 0.86, 0.1], [1.16, -0.2, 0.14], [0.6, -0.86, -0.18], [0.2, -1.12, 0]],
      [[-0.96, -0.3], [0.96, -0.3, 0.3], [0.86, 0.6, 0.06], [0.6, 0.9, 0.1], [0.4, 0.7, -0.1], [-0.4, 0.7, 0], [-0.62, 0.9, -0.1], [-0.88, 0.6, 0.1], [-0.96, -0.3, 0.06]]],
  },
  // Yuki: glatt und lang, gerader Pony, Strähnen bis über das Kinn
  lang: {
    vorn: [[-0.86, 1.34], [-1.06, 0.2, 0.05], [-1.0, -0.6, 0.06], [-0.5, -1.2, 0.17], [0.06, -1.31, 0.09], [0.62, -1.16, 0.1], [1.01, -0.55, 0.16], [1.06, 0.2, 0.06], [0.86, 1.34, 0.05],
      [0.76, 0.3, -0.06], [0.75, -0.16, 0], [0.66, 0.06, 0.08], [0.5, -0.22, -0.08], [0.4, 0.02, 0.1], [0.22, -0.24, -0.08], [0.1, 0.03, 0.1], [-0.06, -0.24, -0.08], [-0.2, 0.02, 0.1], [-0.34, -0.22, -0.08], [-0.48, 0.03, 0.1], [-0.6, -0.18, -0.08], [-0.68, 0.06, 0.08], [-0.76, -0.1, 0], [-0.76, 0.3, 0], [-0.86, 1.34, -0.06]],
    hinten: [[[-1.0, -0.6], [1.0, -0.6, 0.36], [1.2, 0.8, 0.05], [1.4, 2.5, -0.03], [1.14, 2.3, -0.06], [1.04, 2.86, 0.08], [0.66, 2.5, -0.08], [-0.66, 2.5, 0], [-1.0, 2.86, -0.08], [-1.14, 2.3, 0.08], [-1.42, 2.5, -0.06], [-1.2, 0.8, -0.03], [-1.0, -0.6, 0.05]]],
  },
  // Kai: aus der Stirn gekämmt, zwei Strähnen fallen über das Stirnband
  wild: {
    vorn: [[-0.82, 0.4], [-0.98, -0.1, 0.1], [-1.34, -0.1, -0.08], [-1.1, -0.44, 0.14], [-1.56, -0.7, -0.1], [-1.1, -0.86, 0.14], [-1.36, -1.36, -0.12], [-0.78, -1.2, 0.16], [-0.8, -1.78, -0.12], [-0.26, -1.38, 0.18],
      [-0.02, -1.98, -0.14], [0.3, -1.4, 0.18], [0.76, -1.82, -0.12], [0.76, -1.2, 0.2], [1.34, -1.38, -0.12], [1.08, -0.84, 0.2], [1.58, -0.66, -0.1], [1.1, -0.42, 0.16], [1.34, -0.06, -0.08], [0.98, -0.08, 0.14], [0.82, 0.42, 0.08],
      [0.78, -0.24, -0.06], [0.56, -0.52, -0.1], [0.2, -0.66, -0.05], [-0.2, -0.66, -0.03], [-0.56, -0.52, -0.05], [-0.78, -0.24, -0.1], [-0.82, 0.4, -0.05]],
    ueber: [[[0.02, -1.12], [0.06, -0.6, 0.12], [-0.2, 0.08, 0.16], [-0.16, -0.5, -0.12], [0.02, -1.12, 0.08]], [[0.12, -1.06], [0.36, -0.62, 0.14], [0.34, -0.04, 0.1], [0.2, -0.54, -0.06], [0.12, -1.06, 0]], [[-0.06, -1.06], [-0.2, -0.6, 0], [-0.42, -0.16, 0.12], [-0.34, -0.6, -0.1], [-0.06, -1.06, 0.14]]],
    hinten: [[[-0.96, -0.3], [0.96, -0.3, 0.3], [1.3, 0.42, 0.06], [0.98, 0.4, -0.1], [1.06, 0.98, 0.1], [0.62, 0.78, -0.1], [-0.62, 0.78, 0], [-1.02, 1.0, -0.1], [-0.98, 0.42, 0.1], [-1.28, 0.46, -0.1], [-0.96, -0.3, 0.06]]],
  },
  // Mio: runder Pony, zwei schwingende Zöpfe
  zwei: {
    vorn: [[-0.86, 0.86], [-1.02, 0.1, 0.12], [-0.98, -0.6, 0.08], [-0.5, -1.18, 0.16], [0, -1.27, 0.09], [0.5, -1.18, 0.09], [0.98, -0.6, 0.16], [1.02, 0.1, 0.08], [0.86, 0.86, 0.12],
      [0.8, 0.2, -0.1], [0.75, -0.06, 0], [0.62, 0.1, 0.12], [0.46, -0.26, -0.12], [0.24, 0.04, 0.18], [0.1, -0.32, -0.12], [-0.12, 0.05, 0.18], [-0.22, -0.3, -0.12], [-0.42, 0.04, 0.18], [-0.54, -0.22, -0.1], [-0.68, 0.12, 0.14], [-0.77, -0.02, 0], [-0.86, 0.86, -0.1]],
    hinten: [[[0.7, -0.86], [1.2, -1.12, 0.14], [1.92, -0.3, 0.24], [2.06, 0.9, 0.1], [2.3, 1.56, -0.14], [1.82, 1.36, 0.1], [1.72, 1.9, 0.1], [1.42, 1.2, 0.02], [1.24, 1.44, 0.12], [1.2, 0.3, 0.08], [0.86, -0.4, -0.12], [0.7, -0.86, 0]],
      [[-0.7, -0.86], [-0.86, -0.4, 0], [-1.2, 0.3, -0.12], [-1.24, 1.44, 0.08], [-1.42, 1.2, 0.12], [-1.72, 1.9, 0.02], [-1.82, 1.36, 0.1], [-2.3, 1.56, 0.1], [-2.06, 0.9, -0.14], [-1.92, -0.3, 0.1], [-1.2, -1.12, 0.24], [-0.7, -0.86, 0.14]],
      [[-0.96, -0.3], [0.96, -0.3, 0.3], [0.84, 0.6, 0.08], [0.5, 0.76, 0.1], [-0.5, 0.76, 0], [-0.84, 0.6, 0.1], [-0.96, -0.3, 0.08]]],
  },
  // Taro: kurz unter der Kappe
  kurz: {
    vorn: [[-0.82, 0.42], [-1.0, 0.0, 0.1], [-1.12, 0.02, -0.05], [-1.0, -0.4, 0.12], [-0.9, -0.86, 0.1], [-0.4, -1.2, 0.14], [0.1, -1.26, 0.08], [0.62, -1.1, 0.1], [0.98, -0.6, 0.12], [1.14, -0.16, 0.02], [1.0, -0.04, 0.05], [0.82, 0.42, 0.1],
      [0.76, -0.1, -0.06], [0.64, 0.04, 0.08], [0.48, -0.26, -0.1], [0.3, -0.02, 0.12], [0.12, -0.3, -0.1], [-0.06, 0.02, 0.14], [-0.24, -0.3, -0.1], [-0.44, -0.02, 0.14], [-0.58, -0.22, -0.08], [-0.7, 0.04, 0.08], [-0.77, -0.06, 0], [-0.82, 0.42, -0.05]],
    hinten: [[[-0.96, -0.3], [0.96, -0.3, 0.3], [0.98, 0.36, 0.06], [0.76, 0.68, 0.06], [0.4, 0.6, -0.06], [-0.4, 0.6, 0], [-0.76, 0.68, -0.06], [-0.98, 0.36, 0.06], [-0.96, -0.3, 0.06]]],
  },
};
// Beim Superschlag lodert dieser Kranz hinter jedem Kopf auf
const GLUTKRANZ = [[-1.0, 0.3], [-1.5, 0.05, -0.12], [-1.12, -0.36, 0.14], [-1.75, -0.95, -0.12], [-1.06, -0.98, 0.14], [-1.4, -1.86, -0.12], [-0.66, -1.36, 0.16], [-0.56, -2.4, -0.12], [-0.06, -1.5, 0.18], [0.26, -2.62, -0.14], [0.52, -1.42, 0.18],
  [1.08, -2.12, -0.12], [0.98, -1.1, 0.18], [1.72, -1.22, -0.12], [1.12, -0.44, 0.18], [1.58, -0.16, -0.12], [1.0, 0.3, 0.14], [-1.0, 0.3, 0]];

// Stacheln: gerader geschwungen als weiches Haar, eine Seite bauchig, die andere hohl
for (const k of ['stachel', 'wild']) for (const P of [FRISUR[k].vorn, ...FRISUR[k].hinten]) P.forEach((p) => { if (p[2] && (Math.abs(p[0]) > 0.78 || p[1] < -0.8)) p[2] *= p[2] > 0 ? 0.3 : (p[0] < 0 ? 0.9 : 0.55); });
function haarPfad(P, glut, t, kranz) {
  const punkt = (p) => {
    let x = p[0], y = p[1];
    const los = klemme((Math.abs(x) - 0.8) * 1.2, 0, 1) * Math.max(0, y + 0.4) + Math.max(0, -y - 1.3) * 0.7;   // nur freie Enden bewegen sich
    x += Math.sin(t * 2.2 + y * 1.5) * 0.045 * los;
    if (kranz) { const k = 0.55 + 0.45 * glut + Math.sin(t * 15 + x * 7) * 0.04; x *= 0.7 + 0.3 * k; y = y < 0 ? y * k : y; }
    else if (glut > 0) {
      if (Math.abs(x) > 0.8 && y > 0.2) { const h = y - 0.2; y -= h * 0.3 * glut; x += Math.sign(x) * glut * h * (0.42 + 0.04 * Math.sin(t * 13 + y * 5)); }
      else if (y < -1.3) y -= glut * 0.35;
    }
    return [x, y];
  };
  let a = punkt(P[0]);
  g.beginPath(); g.moveTo(a[0], a[1]);
  for (let i = 1; i < P.length; i++) { const b = punkt(P[i]), dx = b[0] - a[0], dy = b[1] - a[1], w = P[i][2] || 0; g.quadraticCurveTo((a[0] + b[0]) / 2 + dy * w * 1.6, (a[1] + b[1]) / 2 - dx * w * 1.6, b[0], b[1]); a = b; }
  g.closePath();
}
// Ein Haarteil: Verlauf, Schattenkante rechts unten, feiner Rand
function haarMalen(P, F, glut, t, strich, dunkler, kranz) {
  const oben = farbMisch(F.haar, F.tief, dunkler), unten = farbMisch(F.haar, F.tief, Math.min(1, dunkler + 0.35)), tief = farbMisch(F.tief, F.rand, dunkler * 0.4);
  haarPfad(P, glut, t, kranz);
  g.strokeStyle = F.rand; g.lineWidth = strich * 2; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = tief; g.fill();
  g.save(); g.clip(); g.translate(-0.055, -0.065);
  const v = g.createLinearGradient(0, -1.3, 0, 1.4); v.addColorStop(0, oben); v.addColorStop(0.45, oben); v.addColorStop(1, unten);
  haarPfad(P, glut, t, kranz); g.fillStyle = v; g.fill(); g.restore();
}
function haarFarben(fig, glut) {
  const haar = farbMisch(fig.haar, '#ffe04a', glut);
  return { haar, tief: farbMisch(haar, glut > 0.5 ? '#f08a10' : '#24104a', glut > 0.5 ? 0.6 : 0.34), rand: glut > 0.5 ? '#9a4a00' : linieZu(fig.haar, 0.7), glanz: farbMisch(haar, '#ffffff', 0.5) };
}

// ---------- Gesicht ----------
// kinn: wie weit die Kinnlade fällt. Das ganze Gesicht wird länger, nicht nur der Mund.
function gesichtForm(fig, kinn) {
  const m = fig.frau ? 0 : 1, k = kinn || 0, b = 0.8, u = 1.03 + 0.05 * m + k;
  g.beginPath(); g.moveTo(-b, -0.3);
  g.bezierCurveTo(-b, -1.05, b, -1.05, b, -0.3);
  g.bezierCurveTo(b + 0.03, 0.12, b - 0.02, 0.36 + k * 0.4, 0.62 + 0.03 * m, 0.6 + 0.05 * m + k * 0.75);
  g.bezierCurveTo(0.47 + 0.05 * m, 0.8 + 0.06 * m + k, 0.2 + 0.05 * m, u, 0, u);
  g.bezierCurveTo(-0.2 - 0.05 * m, u, -0.47 - 0.05 * m, 0.8 + 0.06 * m + k, -0.62 - 0.03 * m, 0.6 + 0.05 * m + k * 0.75);
  g.bezierCurveTo(-b + 0.02, 0.36 + k * 0.4, -b - 0.03, 0.12, -b, -0.3);
  g.closePath();
}
// Ein Auge um seine Mitte, außen ist +x. seite: -1 links, 1 rechts (die Lichter sitzen auf beiden Augen gleich)
function zeichneAuge(fig, gesicht, glut, t, seite) {
  const dunkel = linieZu(fig.haar, 0.82), scharf = fig.augen === 'scharf';
  g.fillStyle = dunkel; g.strokeStyle = dunkel; g.lineCap = 'round'; g.lineJoin = 'round';
  if (gesicht === 'freude') {
    g.beginPath(); g.moveTo(-0.23, 0.1); g.bezierCurveTo(-0.12, -0.17, 0.12, -0.19, 0.25, 0.07); g.lineTo(0.33, 0.06); g.quadraticCurveTo(0.29, 0.12, 0.24, 0.13); g.bezierCurveTo(0.12, -0.09, -0.1, -0.08, -0.23, 0.1); g.closePath(); g.fill();
    if (fig.frau) { federzug(0.2, 0.0, 0.28, -0.03, 0.34, -0.06, 0.014); }
    return;
  }
  if (((gesicht === 'ernst' || gesicht === 'lachen') && ((t + 0.7) % 3.9) < 0.11)) {
    g.beginPath(); g.moveTo(-0.23, 0.06); g.bezierCurveTo(-0.1, 0.17, 0.12, 0.17, 0.26, 0.03); g.lineTo(0.32, 0.03); g.bezierCurveTo(0.15, 0.24, -0.12, 0.23, -0.23, 0.06); g.closePath(); g.fill(); return;
  }
  const weit = gesicht === 'schock' || gesicht === 'bang';
  let h = (scharf ? 0.72 : 1) * (gesicht === 'naja' ? 0.62 : gesicht === 'schrei' ? 0.92 : 1); if (weit) h = scharf ? 0.95 : 1.12;
  const aussen = scharf ? -0.09 : -0.03;       // scharfe Augen steigen nach außen an
  const form = () => {
    g.beginPath(); g.moveTo(-0.215, 0.07);
    g.bezierCurveTo(-0.18, -0.21 * h, 0.05, -0.35 * h, 0.235, aussen - 0.03 * h);
    g.bezierCurveTo(0.245, 0.1 * h, 0.19, 0.22 * h, 0.08, 0.245 * h);
    g.bezierCurveTo(-0.05, 0.27 * h, -0.17, 0.22 * h, -0.215, 0.07); g.closePath();
  };
  const farbe = glut > 0.5 ? '#25d8c4' : fig.auge;
  g.save(); form(); g.fillStyle = '#ffffff'; g.fill(); g.clip();
  const kl = gesicht === 'schock' ? 0.42 : gesicht === 'bang' ? 0.78 : 1, rx = 0.152 * kl, ry = (scharf ? 0.2 : 0.235) * kl, my = scharf ? -0.005 : 0.0;
  g.save(); g.translate(0.012, my);
  const v = g.createLinearGradient(0, -ry, 0, ry); v.addColorStop(0, farbMisch(farbe, '#120a34', 0.78)); v.addColorStop(0.42, farbMisch(farbe, '#120a34', 0.25)); v.addColorStop(0.72, farbe); v.addColorStop(1, farbMisch(farbe, '#ffffff', 0.5));
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, ZWEI_PI); g.fillStyle = farbMisch(farbe, '#120a34', 0.72); g.fill();
  g.beginPath(); g.ellipse(0, 0, rx - 0.018, ry - 0.018, 0, 0, ZWEI_PI); g.fillStyle = v; g.fill();
  if (kl > 0.6) {
    g.beginPath(); g.ellipse(0, 0, rx * 0.42, ry * 0.44, 0, 0, ZWEI_PI); g.fillStyle = '#120a28'; g.fill();
    g.beginPath(); g.ellipse(0, ry * 0.42, rx * 0.68, ry * 0.4, 0, 0.12, Math.PI - 0.12); g.ellipse(0, ry * 0.36, rx * 0.68, ry * 0.2, 0, Math.PI - 0.12, 0.12, true); g.closePath(); g.fillStyle = farbMisch(farbe, '#ffffff', 0.68); g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1;
  }
  g.restore();
  g.fillStyle = 'rgba(52,34,92,0.26)'; g.beginPath(); g.moveTo(-0.3, 0.1); g.bezierCurveTo(-0.18, -0.12 * h, 0.05, -0.23 * h, 0.3, aussen + 0.08 * h); g.lineTo(0.3, -0.5); g.lineTo(-0.3, -0.5); g.closePath(); g.fill();   // Lidschatten
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-0.062 * seite * kl + 0.012, my - ry * 0.42, 0.054 * kl + 0.006, 0.066 * kl + 0.006, 0.3 * seite, 0, ZWEI_PI); g.fill();
  if (kl > 0.6) { g.beginPath(); g.arc(0.068 * seite + 0.012, my + ry * 0.36, 0.024, 0, ZWEI_PI); g.fill(); }
  g.restore();
  // Oberlid: innen fein, außen kräftig, endet in einem Schwung
  g.fillStyle = dunkel; g.beginPath(); g.moveTo(-0.235, 0.09);
  g.bezierCurveTo(-0.19, -0.23 * h, 0.05, -0.42 * h, 0.25, aussen - 0.055 * h); g.lineTo(0.335, aussen - 0.07 * h);
  g.quadraticCurveTo(0.29, aussen + 0.03, 0.235, aussen + 0.02 * h); g.bezierCurveTo(0.08, -0.29 * h, -0.13, -0.19 * h, -0.205, 0.06); g.closePath(); g.fill();
  if (fig.frau) { federzug(0.2, aussen - 0.07 * h, 0.3, aussen - 0.12 * h, 0.35, aussen - 0.2 * h, 0.022); federzug(0.13, -0.17 * h, 0.2, aussen - 0.2 * h, 0.255, aussen - 0.27 * h, 0.016); }
  if (gesicht === 'naja') { g.beginPath(); g.moveTo(-0.23, -0.07); g.quadraticCurveTo(0, -0.12, 0.27, -0.09); g.lineTo(0.27, -0.04); g.quadraticCurveTo(0, -0.07, -0.23, -0.03); g.closePath(); g.fill(); }
  federzug(-0.13, -0.29 * h - 0.02, 0.06, -0.4 * h - 0.02, 0.24, aussen - 0.17 * h - 0.02, 0.009);           // Lidfalte
  federzug(0.22, 0.12 * h, 0.16, 0.265 * h, -0.02, 0.262 * h, 0.014);                                          // Unterlid
}
// Offener Mund als eine Form: Zähne und Zunge liegen darin, der Rand kommt zuletzt
function mundForm(oben, breit, hoch, art) {
  g.beginPath(); g.moveTo(-breit, oben);
  if (art === 'rund') { g.bezierCurveTo(-breit, oben - hoch * 0.34, breit, oben - hoch * 0.34, breit, oben + hoch * 0.2); g.bezierCurveTo(breit, oben + hoch * 1.12, -breit, oben + hoch * 1.12, -breit, oben); }
  else if (art === 'heul') { g.moveTo(-breit * 0.55, oben); g.quadraticCurveTo(0, oben - hoch * 0.3, breit * 0.55, oben); g.bezierCurveTo(breit * 0.9, oben + hoch * 0.3, breit * 1.1, oben + hoch * 0.8, breit * 0.95, oben + hoch); g.bezierCurveTo(breit * 0.5, oben + hoch * 0.72, -breit * 0.5, oben + hoch * 0.72, -breit * 0.95, oben + hoch); g.bezierCurveTo(-breit * 1.1, oben + hoch * 0.8, -breit * 0.9, oben + hoch * 0.3, -breit * 0.55, oben); }
  else { g.quadraticCurveTo(0, oben + 0.045, breit, oben); g.bezierCurveTo(breit * 0.96, oben + hoch * 0.72, breit * 0.5, oben + hoch, 0, oben + hoch); g.bezierCurveTo(-breit * 0.5, oben + hoch, -breit * 0.96, oben + hoch * 0.72, -breit, oben); }
  g.closePath();
}
function mundOffen(fig, oben, breit, hoch, art) {
  mundForm(oben, breit, hoch, art); g.fillStyle = '#7c2336'; g.fill();
  g.save(); g.clip();
  g.fillStyle = '#f58a94'; g.beginPath(); g.ellipse(0, oben + hoch * 1.02, breit * 0.72, hoch * 0.42, 0, 0, ZWEI_PI); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-breit * 0.86, oben - hoch * 0.4); g.lineTo(breit * 0.86, oben - hoch * 0.4); g.lineTo(breit * 0.78, oben + hoch * 0.17); g.quadraticCurveTo(0, oben + hoch * 0.25, -breit * 0.78, oben + hoch * 0.17); g.closePath(); g.fill();
  g.restore(); mundForm(oben, breit, hoch, art); g.strokeStyle = linieZu(fig.schatten, 0.72); g.lineWidth = 0.026; g.lineJoin = 'round'; g.stroke();
}

// Der Kopf von vorn um den Nullpunkt, Radius 1, y nach unten.
// gesicht: ernst | lachen | schrei | freude | schock | naja | bang oder eine Grimasse aus drama.js. glut 0 bis 1: goldenes Haar.
// teil: 'hinten' nur die Haare hinter dem Kopf, 'vorn' der Rest, ohne Angabe beides. fein: Linienstärke (kleine Köpfe brauchen mehr)
function zeichneKopf(fig, o) {
  const glut = o.glut || 0, t = o.t || 0, gesicht = o.gesicht || 'ernst', strich = o.fein || 0.024, S = FRISUR[fig.frisur], F = haarFarben(fig, glut);
  const hautRand = linieZu(fig.schatten, 0.62), grimasse = GRIMASSEN.has(gesicht), kinn = gesicht === 'entsetzt' ? 0.46 + 0.03 * Math.sin(t * 31) : gesicht === 'schrei' ? 0.05 : 0;
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (o.teil !== 'vorn') {
    if (glut > 0.15) { g.save(); g.shadowColor = '#fff2a0'; g.shadowBlur = 18 * glut; haarMalen(GLUTKRANZ, F, glut, t, strich, 0.25, true); g.restore(); }
    for (const P of S.hinten) haarMalen(P, F, glut, t, strich, 0.42);
    // lange Haare bekommen ein paar Strähnenlinien
    g.fillStyle = F.rand;
    if (fig.frisur === 'lang' && glut < 0.4) for (const s of [-1, 1]) { federzug(s * 1.02, 0.5, s * 1.06, 1.4, s * 1.2, 2.3, 0.02); federzug(s * 0.9, 1.2, s * 0.92, 1.9, s * 1.0, 2.6, 0.018); }
    if (fig.frisur === 'zwei' && glut < 0.4) for (const s of [-1, 1]) { federzug(s * 1.12, -0.78, s * 1.7, -0.1, s * 1.8, 1.2, 0.024); federzug(s * 1.04, -0.6, s * 1.45, 0.2, s * 1.46, 1.1, 0.02); }
    if (fig.frisur === 'zopf' && glut < 0.4) { federzug(0.86, -1.24, 1.5, -0.6, 1.68, 0.6, 0.024); federzug(0.84, -1.04, 1.3, -0.4, 1.36, 0.4, 0.02); }
    if (o.teil === 'hinten') return;
  }
  // Ohren
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(s * 0.77, 0.0); g.bezierCurveTo(s * 0.88, -0.12, s * 0.99, -0.02, s * 0.95, 0.16); g.bezierCurveTo(s * 0.93, 0.32, s * 0.83, 0.42, s * 0.75, 0.38); g.closePath();
    g.fillStyle = s < 0 ? fig.haut : farbMisch(fig.haut, fig.schatten, 0.7); g.fill(); g.strokeStyle = hautRand; g.lineWidth = strich; g.stroke();
    g.fillStyle = hautRand; federzug(s * 0.89, 0.03, s * 0.84, 0.12, s * 0.86, 0.26, 0.012);
  }
  // Gesicht: Haut, weiche Schattenkante rechts, Schatten der Haare
  gesichtForm(fig, kinn); g.fillStyle = fig.haut; g.fill();
  g.save(); g.clip();
  g.fillStyle = farbMisch(fig.haut, fig.schatten, 0.62);
  g.beginPath(); g.moveTo(1, -0.4); g.lineTo(0.72, -0.2); g.bezierCurveTo(0.72, 0.3 + kinn * 0.4, 0.62, 0.52 + kinn * 0.7, 0.3, 0.9 + kinn); g.quadraticCurveTo(0.15, 1.02 + kinn, -0.1, 1.2 + kinn); g.lineTo(1, 1.4 + kinn); g.closePath(); g.fill();
  g.save(); g.translate(0.035, 0.1); g.fillStyle = farbMisch(fig.haut, fig.schatten, 0.85); haarPfad(S.vorn, glut, t); g.fill(); if (S.ueber) for (const P of S.ueber) { haarPfad(P, 0, t); g.fill(); } g.restore();
  const rot = gesicht === 'freude' ? 0.5 : gesicht === 'lachen' ? 0.34 : fig.frau ? 0.26 : 0.14;
  if (gesicht !== 'stein') for (const s of [-1, 1]) {
    const w = g.createRadialGradient(s * 0.5, 0.5, 0, s * 0.5, 0.5, 0.25); w.addColorStop(0, `rgba(255,92,104,${rot})`); w.addColorStop(1, 'rgba(255,92,104,0)'); g.fillStyle = w; g.fillRect(s * 0.5 - 0.3, 0.2, 0.6, 0.6);
    if (gesicht === 'freude') { g.fillStyle = 'rgba(224,70,88,0.65)'; for (let k = -1; k <= 1; k++) federzug(s * 0.51 + k * 0.065 + 0.018, 0.45, s * 0.51 + k * 0.065, 0.5, s * 0.51 + k * 0.065 - 0.018, 0.55, 0.012); }
  }
  if (gesicht === 'schock' || gesicht === 'entsetzt' || gesicht === 'geist') {
    // der Schreck zieht die Farbe aus der Stirn
    const b = g.createLinearGradient(0, -0.6, 0, 0.5); b.addColorStop(0, 'rgba(86,96,190,0.62)'); b.addColorStop(1, 'rgba(86,96,190,0)'); g.fillStyle = b; g.fillRect(-1, -1, 2, 1.6);
  }
  g.restore();
  gesichtForm(fig, kinn); g.strokeStyle = hautRand; g.lineWidth = strich; g.stroke();
  // Augen
  const auge = fig.augen === 'scharf' ? 1.02 : 1.14;
  if (!grimasse) for (const s of [-1, 1]) { g.save(); g.translate(s * 0.385, 0.2); g.scale(s * auge, auge); zeichneAuge(fig, gesicht, glut, t, s); g.restore(); }
  // Nase: nur angedeutet
  g.fillStyle = hautRand;
  if (gesicht !== 'entsetzt') { if (fig.frau) federzug(0.005, 0.5, 0.045, 0.53, 0.0, 0.545, 0.012); else { federzug(0.03, 0.36, 0.055, 0.46, 0.06, 0.52, 0.01); federzug(0.065, 0.525, 0.02, 0.56, -0.03, 0.535, 0.014); } }
  // Mund
  const lippe = linieZu(fig.schatten, 0.72); g.fillStyle = lippe;
  if (grimasse) { /* kommt aus drama.js */ }
  else if (gesicht === 'schrei') mundOffen(fig, 0.66, 0.19, 0.34);
  else if (gesicht === 'freude') mundOffen(fig, 0.65, 0.2, 0.25);
  else if (gesicht === 'bang') mundOffen(fig, 0.75, 0.085, 0.16, 'rund');
  else if (gesicht === 'lachen') { if (fig.frau) mundOffen(fig, 0.69, 0.115, 0.115); else { federzug(-0.17, 0.7, 0.0, 0.83, 0.18, 0.67, 0.017); federzug(0.16, 0.65, 0.19, 0.67, 0.185, 0.7, 0.01); } }
  else if (gesicht === 'schock') { g.beginPath(); g.moveTo(-0.17, 0.76); g.quadraticCurveTo(-0.115, 0.68, -0.06, 0.75); g.quadraticCurveTo(0, 0.82, 0.06, 0.75); g.quadraticCurveTo(0.115, 0.68, 0.17, 0.76); g.strokeStyle = lippe; g.lineWidth = 0.03; g.stroke(); }
  else if (gesicht === 'naja') federzug(-0.13, 0.77, 0.0, 0.7, 0.14, 0.78, 0.017);
  else { federzug(-0.11, 0.74, 0.0, 0.775, 0.12, 0.735, 0.016); }
  if (!grimasse && gesicht !== 'schrei' && gesicht !== 'freude' && gesicht !== 'bang') { g.fillStyle = farbMisch(fig.haut, fig.schatten, 0.9); federzug(-0.06, 0.86, 0, 0.875, 0.06, 0.86, 0.012); }
  // Haare vorn
  if (glut > 0.3) { g.save(); g.shadowColor = '#fff2a0'; g.shadowBlur = 14 * glut; }
  haarMalen(S.vorn, F, glut, t, strich, 0);
  if (glut > 0.3) g.restore();
  // Strähnen: aus jedem Tal des Ponys läuft eine feine Linie zum Wirbel
  g.save(); haarPfad(S.vorn, glut, t); g.clip(); g.fillStyle = F.rand;
  const P = S.vorn;
  for (let i = 2; i < P.length - 1; i++) {
    const [x, y, b] = P[i]; if (!(b < 0)) continue;
    const vor = P[i - 1], tal = y < 0 && y > -0.7 && Math.abs(x) < 0.7;
    if (tal) federzug(x, y, x * 0.98 + 0.03, y - 0.32, misch(x, 0.05, 0.42), misch(y, -1.12, 0.62), 0.017);
    else if (y < -0.3 && vor && fig.frisur !== 'lang') federzug(P[i + 1][0], P[i + 1][1], P[i + 1][0] * 0.86, P[i + 1][1] * 0.88, P[i + 1][0] * 0.66, P[i + 1][1] * 0.8, 0.02);
  }
  // Glanz: ein Band mit gezackter Unterkante, das der Wölbung folgt
  g.fillStyle = F.glanz; g.globalAlpha = 0.75;
  if (!['schirm', 'band', 'kappe'].includes(fig.extra) || glut > 0.35) for (const [a, b, dick] of [[-1.0, -0.36, 0.15], [-0.26, -0.12, 0.09], [0.52, 0.92, 0.1]]) {
    const R = (w, q) => [Math.sin(w) * 0.86 * q, -0.12 - Math.cos(w) * 0.94 * q], p0 = R(a, 0.84), p1 = R(b, 0.84), m = (a + b) / 2, c0 = R(m, 0.93), z1 = R(misch(a, b, 0.7), 0.84 - dick), k1 = R(misch(a, b, 0.56), 0.83), z2 = R(misch(a, b, 0.36), 0.84 - dick * 1.3), k2 = R(misch(a, b, 0.22), 0.82);
    g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(c0[0], c0[1], p1[0], p1[1]); g.lineTo(z1[0], z1[1]); g.lineTo(k1[0], k1[1]); g.lineTo(z2[0], z2[1]); g.lineTo(k2[0], k2[1]); g.closePath(); g.fill();
  }
  g.globalAlpha = 1; g.restore();
  zeichneExtra(fig, glut, t, strich, F);
  if (S.ueber) for (const U of S.ueber) haarMalen(U, F, 0, t, strich, 0);
  // Brauen liegen im Anime über dem Haar
  if (gesicht !== 'alt' && gesicht !== 'geist') {
    g.fillStyle = farbMisch(linieZu(fig.haar, 0.6), '#9a4a00', glut);
    const innen = gesicht === 'schrei' ? 0.17 : gesicht === 'ernst' ? 0.07 : gesicht === 'naja' ? -0.02 : gesicht === 'heul' || gesicht === 'bang' || gesicht === 'schock' || gesicht === 'entsetzt' ? -0.12 : -0.02;
    const by = gesicht === 'entsetzt' ? -0.42 : gesicht === 'schock' || gesicht === 'bang' ? -0.27 : gesicht === 'freude' ? -0.21 : fig.augen === 'scharf' ? -0.1 : -0.19, dick = fig.frau ? 0.022 : 0.034;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.64, by + 0.03); g.quadraticCurveTo(s * 0.44, by - 0.075 - dick, s * 0.18, by + innen - dick); g.lineTo(s * 0.18, by + innen + dick * 0.8); g.quadraticCurveTo(s * 0.44, by - 0.075 + dick, s * 0.64, by + 0.03); g.closePath(); g.fill(); }
  }
  if (grimasse) zeichneGrimasse(fig, gesicht, t);
  if (gesicht === 'schock' || gesicht === 'naja' || gesicht === 'bang' || gesicht === 'entsetzt') {
    const y = -0.3 + ((t * 0.5) % 0.4), x = 0.9; g.beginPath(); g.moveTo(x + 0.03, y - 0.2); g.bezierCurveTo(x + 0.06, y - 0.06, x + 0.13, y, x + 0.11, y + 0.09); g.bezierCurveTo(x + 0.08, y + 0.19, x - 0.09, y + 0.18, x - 0.09, y + 0.07); g.bezierCurveTo(x - 0.09, y - 0.02, x, y - 0.08, x + 0.03, y - 0.2); g.closePath();
    g.fillStyle = '#c4ecff'; g.fill(); g.strokeStyle = '#2c6a9c'; g.lineWidth = strich; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 0.03, y + 0.06, 0.02, 0.045, 0.2, 0, ZWEI_PI); g.fill();
  }
}
// Schirm, Spange, Stirnband, Schleifen oder Kappe. Beim Superschlag fliegt die Kopfbedeckung weg.
function zeichneExtra(fig, glut, t, strich, F) {
  const weg = glut > 0.35, stoff = (farbe, k) => { const v = g.createLinearGradient(-1, 0, 1, 0); v.addColorStop(0, farbe); v.addColorStop(0.55, farbe); v.addColorStop(1, farbMisch(farbe, '#2a1450', k || 0.24)); g.fillStyle = v; g.fill(); g.strokeStyle = linieZu(farbe, 0.66); g.lineWidth = strich; g.stroke(); };
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (fig.extra === 'schirm') {
    // Haargummi
    g.save(); g.translate(0.56, -1.14); g.rotate(0.5); g.beginPath(); g.ellipse(0, 0, 0.075, 0.15, 0, 0, ZWEI_PI); stoff('#ffffff'); g.restore();
    if (weg) return;
    g.beginPath(); g.moveTo(-1.01, -0.42); g.bezierCurveTo(-0.72, -0.94, 0.72, -0.94, 1.01, -0.42); g.lineTo(0.98, -0.24); g.bezierCurveTo(0.7, -0.68, -0.7, -0.68, -0.98, -0.24); g.closePath(); stoff('#ffffff', 0.18);
    g.beginPath(); g.moveTo(-0.9, -0.36); g.bezierCurveTo(-0.62, -0.68, 0.62, -0.68, 0.9, -0.36); g.bezierCurveTo(0.74, -0.16, 0.36, -0.2, 0, -0.21); g.bezierCurveTo(-0.36, -0.2, -0.74, -0.16, -0.9, -0.36); g.closePath(); stoff(fig.hemd);
    g.fillStyle = 'rgba(255,255,255,0.6)'; federzug(-0.7, -0.4, -0.45, -0.56, -0.1, -0.56, 0.02);
  } else if (fig.extra === 'band') {
    for (const k of [1, 0]) { const f = Math.sin(t * 6 + k * 1.4) * 0.1; g.beginPath(); g.moveTo(0.94, -0.44); g.bezierCurveTo(1.2, -0.62 + k * 0.1 + f, 1.4, -0.3 + k * 0.2 + f, 1.74, -0.42 + k * 0.42 + f * 1.6); g.lineTo(1.66, -0.2 + k * 0.42 + f * 1.6); g.bezierCurveTo(1.36, -0.1 + k * 0.2 + f, 1.2, -0.36 + k * 0.12 + f, 0.94, -0.28); g.closePath(); stoff('#e8413a', k ? 0.45 : 0.24); }
    g.beginPath(); g.moveTo(-0.98, -0.4); g.bezierCurveTo(-0.7, -0.82, 0.7, -0.82, 0.98, -0.4); g.lineTo(0.96, -0.2); g.bezierCurveTo(0.68, -0.58, -0.68, -0.58, -0.96, -0.2); g.closePath(); stoff('#e8413a');
    g.beginPath(); g.ellipse(0.98, -0.34, 0.08, 0.12, 0.2, 0, ZWEI_PI); stoff('#e8413a', 0.4);
  } else if (fig.extra === 'spange' && !weg) {
    for (const k of [0, 1]) { g.save(); g.translate(0.68 - k * 0.03, -0.44 + k * 0.13); g.rotate(-0.42); g.beginPath(); g.rect(-0.15, -0.03, 0.3, 0.06); stoff('#ffe25a', 0.1); g.restore(); }
  } else if (fig.extra === 'schleife') {
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 0.86, -0.86); g.scale(s, 1); g.rotate(0.5);
      g.beginPath(); g.moveTo(0.02, 0.03); g.bezierCurveTo(0.1, 0.2, 0.06, 0.34, 0.14, 0.44); g.lineTo(0.22, 0.34); g.lineTo(0.3, 0.38); g.bezierCurveTo(0.24, 0.2, 0.2, 0.1, 0.06, 0); g.closePath(); stoff(fig.streif, 0.4);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * 0.1, -0.26, d * 0.36, -0.34, d * 0.42, -0.16); g.bezierCurveTo(d * 0.45, 0.02, d * 0.4, 0.2, d * 0.3, 0.19); g.bezierCurveTo(d * 0.18, 0.17, d * 0.08, 0.1, 0, 0); g.closePath(); stoff(fig.streif); g.fillStyle = linieZu(fig.streif, 0.5); federzug(d * 0.06, -0.02, d * 0.16, -0.05, d * 0.27, -0.02, 0.016); }
      g.beginPath(); g.ellipse(0, 0, 0.075, 0.095, 0, 0, ZWEI_PI); stoff(fig.streif, 0.1); g.restore();
    }
  } else if (fig.extra === 'kappe' && !weg) {
    g.beginPath(); g.moveTo(-1.03, -0.36); g.bezierCurveTo(-1.12, -1.0, -0.66, -1.46, 0, -1.46); g.bezierCurveTo(0.66, -1.46, 1.12, -1.0, 1.03, -0.36); g.bezierCurveTo(0.6, -0.62, -0.6, -0.62, -1.03, -0.36); g.closePath(); stoff(fig.hemd);
    g.save(); g.clip(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-0.44, -0.4); g.bezierCurveTo(-0.5, -1.0, -0.3, -1.34, 0, -1.36); g.bezierCurveTo(0.3, -1.34, 0.5, -1.0, 0.44, -0.4); g.closePath(); g.fill(); g.fillStyle = linieZu(fig.hemd, 0.35); federzug(-0.44, -0.5, -0.5, -1.1, 0, -1.42, 0.014); federzug(0.44, -0.5, 0.5, -1.1, 0, -1.42, 0.014);
    g.fillStyle = 'rgba(255,255,255,0.4)'; federzug(-0.9, -0.7, -0.84, -1.12, -0.5, -1.3, 0.04); g.restore();
    g.beginPath(); g.ellipse(0, -1.46, 0.09, 0.04, 0, 0, ZWEI_PI); stoff(fig.hemd);
    sternPfad(0, -0.87, 0.17, 5, 0.48, -Math.PI / 2); g.fillStyle = fig.streif; g.fill(); g.strokeStyle = linieZu(fig.hemd, 0.6); g.lineWidth = strich; g.stroke();
    g.beginPath(); g.moveTo(-1.0, -0.36); g.bezierCurveTo(-0.66, -0.66, 0.66, -0.66, 1.0, -0.36); g.bezierCurveTo(0.92, -0.12, 0.5, -0.2, 0, -0.21); g.bezierCurveTo(-0.5, -0.2, -0.92, -0.12, -1.0, -0.36); g.closePath(); stoff(farbMisch(fig.hemd, '#0a2a30', 0.24));
    g.fillStyle = 'rgba(255,255,255,0.35)'; federzug(-0.78, -0.4, -0.5, -0.55, -0.1, -0.555, 0.022);
  }
}

// ---------- Brustbild ----------
// Geballte Faust, Finger zum Betrachter
function faust(x, y, r, s, farbe, schatten) {
  g.save(); g.translate(x, y); g.scale(s * r, r); g.strokeStyle = linieZu(schatten, 0.62); g.lineWidth = 0.09; g.lineJoin = 'round';
  const form = () => { g.beginPath(); g.moveTo(-0.78, 0.9); g.bezierCurveTo(-1.02, 0.4, -1.02, -0.3, -0.86, -0.62); g.bezierCurveTo(-0.74, -0.94, -0.46, -0.92, -0.4, -0.78); g.bezierCurveTo(-0.3, -1.02, 0.02, -1.0, 0.06, -0.8); g.bezierCurveTo(0.16, -1.0, 0.46, -0.94, 0.48, -0.72); g.bezierCurveTo(0.62, -0.86, 0.9, -0.7, 0.9, -0.42); g.bezierCurveTo(1.04, 0.1, 0.94, 0.6, 0.72, 0.9); g.closePath(); };
  form(); g.fillStyle = farbe; g.fill(); g.save(); g.clip(); g.fillStyle = farbMisch(farbe, schatten, 0.6); g.beginPath(); g.ellipse(s * 0.9 + (s < 0 ? 0 : 0.1), 0.5, 0.6, 1.1, 0, 0, ZWEI_PI); g.fill(); g.restore(); form(); g.stroke();
  g.fillStyle = linieZu(schatten, 0.62); for (const k of [-0.4, 0.06, 0.48]) federzug(k, -0.76, k + 0.03, -0.4, k - 0.02, -0.02, 0.05);
  g.beginPath(); g.moveTo(-0.9, 0.3); g.bezierCurveTo(-0.7, -0.12, 0.1, -0.2, 0.34, 0.04); g.bezierCurveTo(0.46, 0.24, 0.2, 0.36, -0.1, 0.34); g.bezierCurveTo(-0.4, 0.4, -0.5, 0.6, -0.6, 0.8); g.fillStyle = farbe; g.fill(); g.stroke();
  g.restore();
}
// Kopf um den Nullpunkt (Radius 1, y nach unten), Hals und Schultern in einem Zug. o wie bei zeichneKopf, dazu jubel: Fäuste hoch
function zeichneBueste(fig, o) {
  const t = o.t || 0, strich = 0.026, b = fig.frau ? 0.84 : 1, weiss = fig.hemd === '#ffffff', hemdRand = linieZu(weiss ? '#a8a8c8' : fig.hemd, 0.62), hautRand = linieZu(fig.schatten, 0.62), hemdTief = weiss ? '#d3d3e8' : farbMisch(fig.hemd, '#3a1460', 0.26);
  const neigung = GRIMASSEN.has(o.gesicht) ? 0 : (fig.frau ? 0.05 : -0.035) + Math.sin(t * 1.3) * 0.012;
  const kopf = (teil) => { g.save(); g.translate(0, 0.9); g.rotate(neigung); g.translate(0, -0.9); zeichneKopf(fig, Object.assign({}, o, { teil })); g.restore(); };
  g.lineJoin = 'round'; g.lineCap = 'round';
  kopf('hinten');
  const rumpf = () => {
    g.beginPath(); g.moveTo(-0.4, 1.4); g.bezierCurveTo(-0.62 * b, 1.6, -0.94 * b, 1.6, -1.16 * b, 1.8); g.bezierCurveTo(-1.38 * b, 2.02, -1.42 * b, 2.6, -1.5 * b, 4);
    g.lineTo(1.5 * b, 4); g.bezierCurveTo(1.42 * b, 2.6, 1.38 * b, 2.02, 1.16 * b, 1.8); g.bezierCurveTo(0.94 * b, 1.6, 0.62 * b, 1.6, 0.4, 1.4); g.closePath();
  };
  const arm = (s) => { g.beginPath(); g.moveTo(s * 0.5 * b, 1.4); g.bezierCurveTo(s * 0.62 * b, 1.9, s * 0.86 * b, 2.3, s * 0.92 * b, 4); g.lineTo(s * 2.4, 4); g.lineTo(s * 2.4, 1.2); g.closePath(); };
  // Kragen hinter dem Hals
  g.beginPath(); g.moveTo(-0.4, 1.46); g.bezierCurveTo(-0.3, 1.1, 0.3, 1.1, 0.4, 1.46); g.closePath(); g.fillStyle = hemdTief; g.fill(); g.strokeStyle = hemdRand; g.lineWidth = strich; g.stroke();
  rumpf(); g.fillStyle = fig.hemd; g.fill();
  g.save(); g.clip();
  if (weiss) for (const s of [-1, 1]) { arm(s); g.fillStyle = fig.streif; g.fill(); }
  else { g.strokeStyle = fig.streif; for (const [y, w] of [[2.52, 0.13], [2.74, 0.05]]) { g.beginPath(); g.moveTo(-2, y - 0.16); g.quadraticCurveTo(0, y + 0.16, 2, y - 0.16); g.lineWidth = w; g.stroke(); } }
  // Schatten: rechte Seite, unter dem Kragen, Falten an der Achsel
  g.fillStyle = 'rgba(58,24,110,0.2)';
  g.beginPath(); g.moveTo(1.02 * b, 1.6); g.bezierCurveTo(1.12 * b, 2.1, 1.02 * b, 2.6, 1.16 * b, 4); g.lineTo(2, 4); g.lineTo(2, 1.4); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0.16, 4); g.bezierCurveTo(0.5, 3.3, 0.66 * b, 2.8, 0.84 * b, 2.36); g.bezierCurveTo(0.9 * b, 2.9, 0.9 * b, 3.4, 0.92 * b, 4); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-0.6, 1.5); g.bezierCurveTo(-0.5, 1.9, -0.3, 2.14, 0.06, 2.24); g.bezierCurveTo(0.5, 2.14, 0.72, 1.9, 0.76, 1.5); g.closePath(); g.fill();
  g.fillStyle = hemdRand;
  for (const s of [-1, 1]) { federzug(s * 0.56 * b, 1.6, s * 0.86 * b, 2.2, s * 0.9 * b, 4.2, 0.02); federzug(s * 0.9 * b, 2.5, s * 0.7 * b, 2.66, s * 0.56 * b, 2.92, 0.018); federzug(s * 0.92 * b, 2.3, s * 1.06 * b, 2.36, s * 1.16 * b, 2.3, 0.014); }
  g.restore();
  rumpf(); g.strokeStyle = hemdRand; g.lineWidth = strich; g.stroke();
  // Hals und Ausschnitt
  const hb = fig.frau ? 0.235 : 0.29;
  g.beginPath(); g.moveTo(-hb, 0.7); g.bezierCurveTo(-hb + 0.02, 1.15, -hb, 1.36, -0.42, 1.48); g.lineTo(0, 2.06); g.lineTo(0.42, 1.48); g.bezierCurveTo(hb, 1.36, hb - 0.02, 1.15, hb, 0.7); g.closePath();
  g.fillStyle = fig.haut; g.fill(); g.strokeStyle = hautRand; g.lineWidth = strich; g.stroke();
  g.save(); g.clip(); g.fillStyle = farbMisch(fig.haut, fig.schatten, 0.95); g.beginPath(); g.moveTo(-0.5, 0.6); g.lineTo(-0.5, 1.1); g.bezierCurveTo(-0.2, 1.22, 0.02, 1.4, 0.12, 1.62); g.lineTo(0.5, 1.5); g.lineTo(0.5, 0.6); g.closePath(); g.fill();
  g.fillStyle = hautRand; federzug(-0.3, 1.56, -0.18, 1.58, -0.05, 1.66, 0.01); federzug(0.3, 1.56, 0.18, 1.58, 0.05, 1.66, 0.01); g.restore();
  // Kragen und Knopfleiste
  const kragen = weiss ? '#ffffff' : farbMisch(fig.hemd, '#ffffff', 0.6);
  g.beginPath(); g.moveTo(-0.08, 1.98); g.lineTo(0.08, 1.98); g.lineTo(0.09, 2.56); g.lineTo(-0.07, 2.56); g.closePath(); g.fillStyle = kragen; g.fill(); g.strokeStyle = hemdRand; g.lineWidth = strich * 0.8; g.stroke();
  g.fillStyle = hemdRand; for (const y of [2.22, 2.42]) { g.beginPath(); g.arc(0.008, y, 0.024, 0, ZWEI_PI); g.fill(); }
  for (const s of [-1, 1]) {
    const k = () => { g.beginPath(); g.moveTo(s * (hb + 0.03), 1.24); g.bezierCurveTo(s * 0.46, 1.36, s * 0.6, 1.5, s * 0.66, 1.7); g.quadraticCurveTo(s * 0.54, 1.92, s * 0.38, 2.12); g.quadraticCurveTo(s * 0.16, 2.08, s * 0.005, 2.0); g.bezierCurveTo(s * 0.16, 1.76, s * 0.27, 1.5, s * (hb + 0.03), 1.24); g.closePath(); };
    k(); g.fillStyle = kragen; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(58,24,110,0.15)'; g.beginPath(); if (s > 0) { g.moveTo(0.7, 1.4); g.lineTo(0.5, 1.5); g.lineTo(0.3, 2.2); g.lineTo(0.8, 2.2); } else { g.moveTo(-0.2, 1.2); g.lineTo(-0.28, 1.6); g.lineTo(-0.06, 2.1); g.lineTo(0.1, 1.9); } g.closePath(); g.fill(); g.restore();
    k(); g.strokeStyle = hemdRand; g.lineWidth = strich; g.stroke();
  }
  kopf('vorn');
  if (o.jubel) for (const s of [-1, 1]) {
    // Siegerfaust: Ärmel, Unterarm, Faust, eine Silhouette
    const wipp = 0.09 * Math.sin(t * 9 + s), k = fig.frau ? 0.9 : 1, ex = s * 1.66 * k, ey = 2.12 + wipp, fx = s * 1.5 * k, fy = 0.92 + wipp * 1.6, aermel = weiss ? fig.streif : fig.hemd;
    kette([[s * 1.2 * k, 2.1, 0.24], [ex, ey, 0.225], [misch(ex, fx, 0.4), misch(ey, fy, 0.4), 0.215], [fx, fy, 0.15]], fig.haut, strich);
    // Ärmel: wächst ohne Naht aus der Schulter, vorn ein gerader Bund
    const vx = s * 1.5 * k, stoffPfad = (zu) => { g.beginPath(); g.moveTo(s * 0.86 * b, 1.635); g.bezierCurveTo(s * 1.1 * b, 1.64, s * 1.3 * k, 1.68, vx, 1.8 + wipp * 0.7); g.quadraticCurveTo(vx + s * 0.03, 2.1 + wipp, vx - s * 0.08, 2.42 + wipp * 0.7); g.bezierCurveTo(s * 1.2 * k, 2.46, s * 1.02 * b, 2.5, s * 0.93 * b, 2.72); if (zu) { g.lineTo(s * 0.72 * b, 2.3); g.closePath(); } };
    stoffPfad(true); g.fillStyle = aermel; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(58,24,110,0.18)'; g.beginPath(); g.moveTo(s * 0.7 * b, 2.5); g.bezierCurveTo(s * 1.0, 2.16, s * 1.3, 2.24, s * 1.8, 2.16); g.lineTo(s * 1.8, 3); g.lineTo(s * 0.7, 3); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(vx - s * 0.1, 1.7 + wipp * 0.7); g.quadraticCurveTo(vx - s * 0.06, 2.1 + wipp, vx - s * 0.18, 2.5 + wipp * 0.7); g.strokeStyle = weiss ? '#ffffff' : fig.streif; g.lineWidth = 0.05; g.stroke(); g.restore();
    stoffPfad(false); g.strokeStyle = hemdRand; g.lineWidth = strich; g.stroke();
    g.fillStyle = hemdRand; federzug(s * 0.94 * b, 2.66, s * 1.0 * b, 2.3, s * 1.14 * b, 2.12, 0.02);
    faust(fx, fy - 0.14, 0.25, s, s > 0 ? '#ffffff' : fig.haut, s > 0 ? '#c9c9e0' : fig.schatten);
  }
}
