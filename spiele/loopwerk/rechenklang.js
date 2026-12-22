/* Probenraum: gerechnete Instrumente. Statt Aufnahmen entstehen die Töne aus der Physik des Instruments:
   Saiten (Karplus-Strong), Stäbe und Bleche (abklingende Teiltöne), Bläser und Pfeifen (Obertöne mit Schleife).
   Rechenklang[id] = { tasten: [gerechnete Töne], ton(f, sr) → { x: Float32Array, schleife?: [von, bis] in Sekunden } }.
   Nichts davon ist aufgenommen oder kopiert, alles selbst gerechnet. Läuft auch im Prüfstand (Node). */
'use strict';
const Rechenklang = (() => {
const zufall = (saat) => () => { saat = (saat * 16807) % 2147483647; return saat / 1073741823.5 - 1; };
const reihe = (von, bis, schritt) => { const l = []; for (let m = von; m <= bis; m += schritt) l.push(m); return l; };
// Ende weich auf null, damit nichts knackt
function auslauf(x, sr, d = 0.08) { const n = Math.floor(sr * d); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; }

/* Saite: Rauschen läuft im Kreis und wird bei jeder Runde etwas dumpfer.
   t60 Ausklingzeit, dumpf 0–1 je Runde, weich 0–1 Anschlag mit Fingerkuppe statt Plektrum, zupf Stelle der Saite (0–0,5) */
function saite(f, sr, sek, { t60 = 3, dumpf = 0.3, weich = 0, zupf = 0.15, saat = 7 } = {}) {
  const n = Math.floor(sek * sr), x = new Float32Array(n), s = Math.min(0.9, dumpf) * 0.5, L = sr / f - s, N = Math.floor(L - 0.1), rest = L - N, ap = (1 - rest) / (1 + rest);
  const rho = Math.pow(10, -3 / (f * t60)), z = zufall(saat), an = new Float32Array(N); let a = 0, mittel = 0;
  for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { a = weich * a + (1 - weich) * z(); an[i] = a; } for (const v of an) mittel += v / N;
  const p = Math.max(1, Math.round(N * zupf)), kreis = Float32Array.from(an, (v, i) => v - an[(i + N - p) % N]);
  let i0 = 0, lp = 0, ax = 0, ay = 0;
  for (let i = 0; i < n; i++) { const y = kreis[i0]; x[i] = y; lp = (1 - s) * y + s * lp; const w = rho * lp, o = ap * w + ax - ap * ay; ax = w; ay = o; kreis[i0] = o; if (++i0 === N) i0 = 0; }
  let sp = 0; for (const v of x) sp = Math.max(sp, Math.abs(v)); for (let i = 0; i < n; i++) x[i] /= sp || 1; return auslauf(x, sr);
}
// Resonanz des Korpus: [Hz, Güte, Anteil] dazugemischt
function korpus(x, sr, l) {
  const y = Float32Array.from(x); for (const [f, q, g] of l) { const w = 2 * Math.PI * f / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * (x[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] += g * v; } } return y;
}
function tief(x, sr, f) { const k = 1 - Math.exp(-2 * Math.PI * f / sr); let a = 0; for (let i = 0; i < x.length; i++) { a += k * (x[i] - a); x[i] = a; } return x; }
function hoch(x, sr, f) { const k = 1 - Math.exp(-2 * Math.PI * f / sr); let a = 0; for (let i = 0; i < x.length; i++) { a += k * (x[i] - a); x[i] -= a; } return x; }
const dazu = (x, y, g) => { const n = Math.min(x.length, y.length); for (let i = 0; i < n; i++) x[i] += g * y[i]; return x; };

/* Stab, Platte, Glocke: Teiltöne [Verhältnis, Stärke, Ausklingzeit], dazu ein kurzer Anschlag */
function stab(f, sr, sek, teile, schlag = 0, schlagHz = 2000) {
  const n = Math.floor(sek * sr), x = new Float32Array(n);
  for (const [v, g, t] of teile) { const h = f * v; if (h > sr * 0.42) continue; const w = 2 * Math.PI * h / sr, d = Math.pow(10, -3 / (t * sr)), c = 2 * d * Math.cos(w), d2 = d * d; let y1 = 0, y2 = -g * Math.sin(w) / d; for (let i = 0; i < n; i++) { const y = c * y1 - d2 * y2; x[i] += y1; y2 = y1; y1 = i ? y : g * d * Math.sin(w); } }
  if (schlag) { const z = zufall(11), m = Math.floor(sr * 0.02), r = new Float32Array(m); for (let i = 0; i < m; i++) r[i] = z() * Math.exp(-i / sr / 0.004); tief(r, sr, schlagHz); dazu(x, r, schlag); }
  return auslauf(x, sr);
}

/* Gehaltener Ton: Obertöne stark(h), mehrere Stimmen [Verstimmung in Cent, Stärke]. Alle Frequenzen gehen genau in die Schleife, darum knackt sie nicht.
   an(h) = Einschwingzeit des Obertons (Blech wird erst nach dem Ansatz hell), hauch = Anteil Atemgeräusch */
function halte(f, sr, { stark, stimmen = [[0, 1]], an = () => 0.02, hoechst = 40, hauch = 0, hauchHz = 2500, beben = 0 }) {
  const runde = Math.round(1.6 * f) / f, von = 0.5, n = Math.floor((von + runde + 0.12) * sr), x = new Float32Array(n);
  for (const [cent, g] of stimmen) for (let h = 1; h <= hoechst; h++) {
    const a = g * stark(h); let hz = f * h * 2 ** (cent / 1200); hz = Math.round(hz * runde) / runde; if (hz > sr * 0.4) break; if (Math.abs(a) < 0.002) continue;
    const w = 2 * Math.PI * hz / sr, ph = (h * h * 0.7 + cent * 0.37) % 6.283, c = 2 * Math.cos(w), k = Math.exp(-1 / (an(h) * sr)); let y1 = Math.sin(ph), y2 = Math.sin(ph - w), e = 1;
    for (let i = 0; i < n; i++) { x[i] += a * (1 - e) * y1; const y = c * y1 - y2; y2 = y1; y1 = y; e *= k; }
  }
  if (beben) { const w = 2 * Math.PI * Math.round(5.4 * runde) / runde / sr; for (let i = 0; i < n; i++) x[i] *= 1 + beben * Math.min(1, i / sr / 0.4) * Math.sin(w * i); }
  if (hauch) { const L = Math.round(runde * sr), z = zufall(5), r = Float32Array.from({ length: L }, z), y = new Float32Array(3 * L); for (let i = 0; i < y.length; i++) y[i] = r[i % L]; hoch(tief(y, sr, hauchHz), sr, hauchHz * 0.4); for (let i = 0; i < n; i++) x[i] += hauch * y[L + i] * (1 + 2.5 * Math.exp(-i / sr / 0.03)) * Math.min(1, i / sr / 0.004); }
  return { x, schleife: [von, von + runde] };
}
const saege = (h) => 1 / h, zaehler = (l) => (h) => l[h - 1] || 0;
const mitte = reihe(40, 88, 4), oben = reihe(55, 95, 4), unten = reihe(28, 64, 4);

const R = {
  /* gezupft */
  nylon: { tasten: mitte, ton: (f, sr) => ({ x: korpus(saite(f, sr, 2.4, { t60: 2.6, dumpf: 0.55, weich: 0.72, zupf: 0.28 }), sr, [[110, 3, 0.7], [220, 4, 0.5], [420, 4, 0.3]]) }) },
  ukulele: { tasten: mitte, ton: (f, sr) => ({ x: korpus(saite(f, sr, 1.5, { t60: 1.1, dumpf: 0.5, weich: 0.55, zupf: 0.3 }), sr, [[280, 3, 0.9], [560, 4, 0.5]]) }) },
  banjo: { tasten: mitte, ton: (f, sr) => ({ x: hoch(korpus(saite(f, sr, 1.4, { t60: 0.9, dumpf: 0.12, weich: 0.1, zupf: 0.09 }), sr, [[420, 2.5, 1.1], [850, 3, 0.9], [1700, 3, 0.5]]), sr, 170) }) },
  mandoline: { tasten: oben, ton: (f, sr) => ({ x: korpus(dazu(saite(f * 1.0015, sr, 1.4, { t60: 1.2, dumpf: 0.18, weich: 0.2, zupf: 0.12 }), saite(f / 1.0015, sr, 1.4, { t60: 1.2, dumpf: 0.18, weich: 0.2, zupf: 0.12, saat: 19 }), 0.9), sr, [[330, 3, 0.7], [700, 4, 0.4]]) }) },
  harfe: { tasten: mitte.concat(92, 96), ton: (f, sr) => ({ x: korpus(saite(f, sr, 2.8, { t60: 4, dumpf: 0.42, weich: 0.6, zupf: 0.42 }), sr, [[180, 2, 0.4], [360, 2, 0.3]]) }) },
  cembalo: { tasten: mitte, ton: (f, sr) => ({ x: hoch(dazu(saite(f, sr, 2.2, { t60: 2.4, dumpf: 0.07, zupf: 0.08 }), saite(f * 2, sr, 2.2, { t60: 1.8, dumpf: 0.08, zupf: 0.1, saat: 23 }), 0.45), sr, 120) }) },
  clavinet: { tasten: mitte, ton: (f, sr) => { const x = saite(f, sr, 1.6, { t60: 1.5, dumpf: 0.16, weich: 0.35, zupf: 0.06 }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(2.2 * x[i]) * 0.6; return { x: korpus(hoch(x, sr, 150), sr, [[900, 1.6, 0.9], [2200, 2, 0.4]]) }; } },
  sitar: { tasten: oben, ton: (f, sr) => { const x = saite(f, sr, 2.4, { t60: 3, dumpf: 0.2, weich: 0.3, zupf: 0.11 }), y = Float32Array.from(x, (v, i) => Math.tanh(9 * v) * Math.exp(-i / sr / 0.9)); hoch(y, sr, 1500); dazu(x, y, 0.38); dazu(x, saite(f * 2.003, sr, 2.4, { t60: 4, dumpf: 0.3, weich: 0.6, saat: 31 }), 0.12); return { x: korpus(x, sr, [[600, 3, 0.4]]) }; } },
  stahl: { tasten: reihe(28, 88, 4), ton: (f, sr) => ({ x: tief(saite(f, sr, 2.8, { t60: 5, dumpf: 0.22, weich: 0.35, zupf: 0.17 }), sr, 5000) }) },   // Saite für die verzerrten Gitarren
  /* geschlagen */
  marimba: { tasten: mitte, ton: (f, sr) => ({ x: stab(f, sr, 1.4, [[1, 1, 1.5 * Math.min(1.3, 260 / f)], [3.95, 0.28, 0.35], [9.6, 0.1, 0.1]], 0.35, 900) }) },
  glocken: { tasten: reihe(60, 100, 4), ton: (f, sr) => ({ x: stab(f, sr, 2.4, [[1, 1, 3.2], [2.756, 0.2, 0.9], [5.404, 0.12, 0.35], [8.93, 0.06, 0.15]], 0.2, 7000) }) },
  spieluhr: { tasten: reihe(60, 100, 4), ton: (f, sr) => ({ x: stab(f, sr, 2.2, [[1, 1, 2.2], [2.003, 0.16, 1.5], [6.27, 0.1, 0.15], [17.5, 0.05, 0.05]], 0.28, 5000) }) },
  steeldrum: { tasten: mitte, ton: (f, sr) => ({ x: stab(f, sr, 1.8, [[1, 1, 1.4], [1.004, 0.35, 1.1], [2.002, 0.75, 1.1], [2.99, 0.3, 0.7], [4.02, 0.22, 0.5], [5.3, 0.08, 0.2]], 0.22, 1800) }) },
  wurlitzer: { tasten: mitte, ton: (f, sr) => { const n = Math.floor(sr * 2.6), x = new Float32Array(n), w = 2 * Math.PI * f / sr; for (let i = 0; i < n; i++) { const t = i / sr, e = Math.exp(-t / (1.1 * Math.min(1.6, 300 / f + 0.3))), s = Math.sin(w * i); x[i] = e * Math.min(1, t / 0.002) * (s + (0.55 * e + 0.12) * (Math.abs(s) * s) * 1.1 + 0.32 * e * Math.sin(2 * w * i + 0.4) + 0.16 * e * e * Math.sin(3 * w * i)) + 0.12 * Math.exp(-t / 0.02) * Math.sin(7.1 * w * i); } return { x: auslauf(x, sr) }; } },
  /* gehalten */
  kirchenorgel: { tasten: mitte, halten: true, ton: (f, sr) => halte(f, sr, { stark: zaehler([1, 0.75, 0.42, 0.5, 0.08, 0.3, 0, 0.32, 0, 0.05, 0, 0.18, 0, 0, 0, 0.12]), stimmen: [[0, 1], [4, 0.35]], an: (h) => 0.035 / Math.sqrt(h), hauch: 0.03, hauchHz: 3000 }) },
  blaeser: { tasten: mitte, halten: true, ton: (f, sr) => { const g = 1500; return halte(f, sr, { stark: (h) => (h < 3 ? 0.8 : 1) / (h ** 0.55) / (1 + (f * h / g) ** 2.2), stimmen: [[-9, 0.8], [0, 1], [8, 0.8]], an: (h) => 0.012 + 0.0035 * h }); } },
  supersaw: { tasten: mitte, halten: true, ton: (f, sr) => halte(f, sr, { stark: (h) => saege(h) / (1 + (f * h / 6000) ** 2), stimmen: [[-19, 0.6], [-11, 0.8], [-4, 1], [3, 1], [12, 0.8], [20, 0.6]], an: () => 0.004, hoechst: 26 }) },
  synthblech: { tasten: mitte, halten: true, ton: (f, sr) => halte(f, sr, { stark: (h) => saege(h) / (1 + (f * h / 2600) ** 2.5), stimmen: [[-7, 1], [7, 1]], an: (h) => 0.006 + 0.004 * h, hoechst: 26 }) },
  panfloete: { tasten: oben, halten: true, ton: (f, sr) => halte(f, sr, { stark: zaehler([1, 0.06, 0.2, 0.02, 0.05]), an: () => 0.03, hauch: 0.5, hauchHz: 2600, beben: 0.1 }) },
  oboe: { tasten: oben, halten: true, ton: (f, sr) => halte(f, sr, { stark: (h) => { const x = f * h; return (0.25 + Math.exp(-(((x - 1150) / 420) ** 2)) + 0.55 * Math.exp(-(((x - 2900) / 600) ** 2))) / h ** 0.35 / (1 + (x / 4500) ** 4); }, an: (h) => 0.018 + 0.001 * h, beben: 0.09, hauch: 0.015 }) },
  dudelsack: { tasten: oben, halten: true, ton: (f, sr) => halte(f, sr, { stark: (h) => { const x = f * h; return (0.5 + 1.3 * Math.exp(-(((x - 1500) / 700) ** 2))) / h ** 0.45 / (1 + (x / 5000) ** 4); }, an: () => 0.006, stimmen: [[0, 1], [5, 0.3]] }) },
  tuba: { tasten: unten, halten: true, ton: (f, sr) => halte(f, sr, { stark: (h) => 1 / h ** 0.5 / (1 + (f * h / 420) ** 2.4), an: (h) => 0.018 + 0.005 * h, hoechst: 20 }) },
  streichquartett: { tasten: mitte, halten: true, ton: (f, sr) => halte(f, sr, { stark: (h) => { const x = f * h; return (0.6 + 0.8 * Math.exp(-(((x - 480) / 160) ** 2)) + 0.5 * Math.exp(-(((x - 2600) / 900) ** 2))) / h ** 0.8 / (1 + (x / 5500) ** 4); }, stimmen: [[-5, 0.7], [0, 1], [6, 0.7]], an: (h) => 0.045 + 0.001 * h, beben: 0.06, hauch: 0.03, hauchHz: 4000 }) },
};
return R;
})();
if (typeof module !== 'undefined') module.exports = Rechenklang;
