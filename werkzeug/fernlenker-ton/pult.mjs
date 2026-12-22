// Mischpult: Spuren auf einer Schleife. Alles läuft im Kreis: Was über das Ende hinaus klingt, klingt am Anfang weiter,
// auch Hall, Echo und Kompressor. So hört man die Nahtstelle nicht.
import { SR, I, S, biquad, zz } from './instrumente.mjs';
const TAU = Math.PI * 2;
// Grundbalance nach Messung: Schlagzeug und Bass zurück, damit Melodie und Begleitung auch aus kleinen Lautsprechern tragen
export const BALANCE = { drums: 0.6, stampf: 0.85, bass: 0.62, tief: 0.8, hat: 1.6, perc: 1.6, topf: 1.8, kueche: 1.5, blechtief: 1.4, git: 1.7, gitarre: 1.35, banjo: 2, uke: 1.6, wah: 1.4, clav: 1.2, rhythm: 1.4, orgel: 1.25, sax: 1.35, twang: 1.15, streicher: 1.3, glocke: 1.7, piano: 1.8, akk: 1.25, blech: 1.15, spiel: 1.6, saege: 1.3, vibra: 1.3, kalimba: 1.5, pan: 1.7, natur: 1.4, wasser: 1.5, uhr: 1.1, platte: 1.8 };
export class Pult {
  constructor({ bpm, takte, schlaege = 4, schwung = 0.5, hall = 1.4, hallHell = 0.5, feder = false }) {
    Object.assign(this, { bpm, takte, schlaege, schwung, hallZeit: hall, hallHell, feder }); this.beat = 60 / bpm; this.N = Math.round(takte * schlaege * this.beat * SR); this.spuren = new Map(); this.puffer = new Map();
  }
  // Schwung verschiebt die Achtel (oder Sechzehntel, wenn schwung16 gesetzt ist) nach hinten
  zeit(b) { const r = this.schwung16 ? 0.5 : 1, g = Math.floor(b / r + 1e-6) * r, q = (b - g) / r, s = this.schwung; return (g + r * (q < 0.5 ? q * 2 * s : s + (q - 0.5) * 2 * (1 - s))) * this.beat; }
  spur(name, o = {}) { const s = { name, laut: 1, pan: 0, hall: 0.12, echo: 0, breit: 0, tief: 0, eq: [], druck: 0, mensch: 0.006, ...o, L: new Float32Array(this.N), R: new Float32Array(this.N) }; this.spuren.set(name, s); return s; }
  setze(s, t, x, v, pan = 0) { const p = Math.max(-1, Math.min(1, s.pan + pan)), l = v * Math.cos((p + 1) * Math.PI / 4), r = v * Math.sin((p + 1) * Math.PI / 4), N = this.N; let o = Math.round(t * SR) % N; if (o < 0) o += N; for (let i = 0; i < x.length; i++) { s.L[o] += x[i] * l; s.R[o] += x[i] * r; if (++o >= N) o = 0; } }
  note(name, inst, b, n, d, v = 0.8, pan = 0) {
    const s = this.spuren.get(name), t0 = this.zeit(b), sek = Math.max(0.03, this.zeit(b + d) - t0), a = Math.max(0.05, Math.min(1, v * (0.93 + zz() * 0.14))), k = `${inst}|${n}|${Math.round(sek * 200)}|${Math.round(a * 8)}|${Math.floor(zz() * 2)}`; let x = this.puffer.get(k); if (!x) this.puffer.set(k, (x = I[inst](n, sek, Math.round(a * 8) / 8)));
    this.setze(s, t0 + (zz() - 0.5) * 2 * s.mensch, x, a, pan);
  }
  schlag(name, was, b, v = 0.8, pan = 0) { const s = this.spuren.get(name), a = Math.max(0.03, v * (0.9 + zz() * 0.2)), k = `${was}|${a > 0.6 ? 1 : 0}|${Math.floor(zz() * 4)}`; let x = this.puffer.get(k); if (!x) this.puffer.set(k, (x = S[was](a))); this.setze(s, this.zeit(b) + (zz() - 0.5) * s.mensch, x, a, pan); }
  // ---- Abmischen ----
  mix(ziel = 1) {
    const N = this.N, L = new Float32Array(N), R = new Float32Array(N), hl = new Float32Array(N), hr = new Float32Array(N), el = new Float32Array(N), er = new Float32Array(N);
    for (const s of this.spuren.values()) {
      for (const [x, k] of [[s.L, 0], [s.R, 1]]) { const f = [...(s.tief ? [biquad('hoch', s.tief), biquad('hoch', s.tief)] : []), ...s.eq.map((e) => biquad(...e))]; if (!f.length) continue; for (let r = 0; r < 2; r++) for (let i = r ? 0 : Math.max(0, N - SR); i < N; i++) { let v = x[i]; for (const g of f) v = g(v); if (r) x[i] = v; } void k; }
      if (s.druck) this.druecken(s.L, s.R, s.druck, 0.004, 0.09);
      if (s.wah) this.wah(s); if (s.breit) this.chor(s);
      if (s.weg) this.ducken(s, s.weg);
      const g = s.laut * (BALANCE[s.name] ?? 1); for (let i = 0; i < N; i++) { const l = s.L[i] * g, r = s.R[i] * g; L[i] += l; R[i] += r; hl[i] += l * s.hall; hr[i] += r * s.hall; el[i] += l * s.echo; er[i] += r * s.echo; }
    }
    this.echo(el, er, L, R, hl, hr); this.hall(hl, hr, L, R); this.meistern(L, R, ziel); return [L, R];
  }
  druecken(L, R, st, an, aus) { const N = this.N, a = Math.exp(-1 / (an * SR)), b = Math.exp(-1 / (aus * SR)), sch = 0.18; let e = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); e = p > e ? a * e + (1 - a) * p : b * e + (1 - b) * p; if (r) { const g = e > sch ? (e / sch) ** (-st * 0.75) : 1, m = 1 + st * 0.7; L[i] *= g * m; R[i] *= g * m; } } }
  wah(s) { for (const x of [s.L, s.R]) { let b = 0, d = 0; const per = this.beat * s.wah, R = 0.32; for (let i = 0; i < x.length; i++) { const f = 480 + 1900 * (0.5 - 0.5 * Math.cos(TAU * ((i / SR) / per))) ** 1.4, g = Math.tan(Math.PI * f / SR), hp = (x[i] - (R + g) * b - d) / (1 + g * (g + R)), bp = g * hp + b, tp = g * bp + d; b = g * hp + bp; d = g * bp + tp; x[i] = bp * 0.75 + x[i] * 0.2; } } }
  chor(s) { const N = this.N, l = s.L.slice(), r = s.R.slice(), D = 0.016 * SR; for (let i = 0; i < N; i++) { const w = TAU * Math.round(0.7 * N / SR) * i / N, a = i - D * (1 + 0.28 * Math.sin(w)) + N, b = i - D * (1.25 + 0.28 * Math.cos(w)) + N, h = (x, p) => { const k = Math.floor(p), f = p - k; return x[k % N] * (1 - f) + x[(k + 1) % N] * f; }; s.L[i] = l[i] * 0.8 + h(r, a) * s.breit; s.R[i] = r[i] * 0.8 + h(l, b) * s.breit; } }
  ducken(s, l) { for (const b of l) { const o = Math.round(this.zeit(b) * SR); for (let i = 0; i < SR * 0.22; i++) { const g = 1 - 0.65 * Math.exp(-i / (SR * 0.07)), k = (o + i) % this.N; s.L[k] *= g; s.R[k] *= g; } } }
  echo(l, r, L, R, hl, hr) { const N = this.N, D = Math.round(this.beat * 0.75 * SR), a = new Float32Array(N), b = new Float32Array(N); let f1 = 0, f2 = 0; for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const j = (i - D + N) % N; f1 += (b[j] - f1) * 0.35; f2 += (a[j] - f2) * 0.35; a[i] = l[i] + r[i] * 0.3 + f1 * 0.42; b[i] = f2 * 0.8; } for (let i = 0; i < N; i++) { const j = (i - D + N) % N, x = a[j] * 0.75, y = b[(i - 2 * D + 2 * N) % N] * 0.9 + r[j] * 0.3; L[i] += x; R[i] += y; hl[i] += x * 0.25; hr[i] += y * 0.25; } }
  // Hall: acht verkoppelte Verzögerungen; als Federhall (Surf) mit kurzem Flattern davor
  hall(hl, hr, L, R) {
    const N = this.N, D = [1327, 1523, 1759, 1949, 2203, 2459, 2683, 2999], Z = D.map((d) => new Float32Array(d)), P = D.map(() => 0), lp = D.map(() => 0), g = D.map((d) => 10 ** ((-3 * d) / (this.hallZeit * SR))), y = new Float32Array(8), vor = Math.round(0.018 * SR), dampf = 0.25 + this.hallHell * 0.6;
    const ap = [[142, 0], [107, 1], [379, 0], [277, 1]].map(([d, c]) => ({ z: new Float32Array(d), p: 0, c })); const feder = this.feder ? Array.from({ length: 28 }, () => [0, 0]) : null, tl = biquad('hoch', 220), tr = biquad('hoch', 220);
    for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) {
      let a = hl[(i - vor + N) % N], b = hr[(i - vor + N) % N]; if (feder) { let m = (a + b) * 0.7; for (const f of feder) { const o = -0.62 * m + f[0]; f[0] = m + 0.62 * o; m = o; } a = a * 0.4 + m * 0.8; b = b * 0.4 + m * 0.8; }
      for (const q of ap) { let v = q.c ? b : a; const o = q.z[q.p], w = v + o * 0.6; q.z[q.p] = w; v = o - w * 0.6; if (++q.p >= q.z.length) q.p = 0; if (q.c) b = v; else a = v; }
      let sum = 0; for (let k = 0; k < 8; k++) { y[k] = Z[k][P[k]]; sum += y[k]; } sum *= 0.25;
      for (let k = 0; k < 8; k++) { lp[k] += ((y[k] - sum) * g[k] - lp[k]) * dampf; Z[k][P[k]] = (k % 2 ? b : a) + lp[k]; if (++P[k] >= D[k]) P[k] = 0; }
      if (r) { L[i] += tl(y[0] + y[2] - y[4] + y[6]) * 0.42; R[i] += tr(y[1] - y[3] + y[5] + y[7]) * 0.42; } else { tl(y[0]); tr(y[1]); }
    }
  }
  meistern(L, R, ziel) { // sanfter Kleber, Sättigung, Begrenzer mit Vorausschau
    const N = this.N; let q = 0; for (let i = 0; i < N; i++) q += L[i] ** 2 + R[i] ** 2; const g0 = (0.13 * ziel) / Math.sqrt(q / N / 2 + 1e-12); for (let i = 0; i < N; i++) { L[i] *= g0; R[i] *= g0; }
    for (const x of [L, R]) { const f = [biquad('hoch', 32), biquad('tiefregal', 90, 0.7, -0.5), biquad('glocke', 350, 0.8, -1.2), biquad('hochregal', 7500, 0.7, 1.8)]; for (let r = 0; r < 2; r++) for (let i = r ? 0 : N - SR; i < N; i++) { let v = x[i]; for (const g of f) v = g(v); if (r) x[i] = v; } }
    this.druecken(L, R, 0.22, 0.02, 0.18); for (const x of [L, R]) for (let i = 0; i < N; i++) x[i] = Math.tanh(x[i] * 1.15) / 1.02;
    const V = 220, g = new Float32Array(N); for (let i = 0; i < N; i++) g[i] = Math.min(1, 0.84 / Math.max(1e-6, Math.abs(L[i]), Math.abs(R[i]))); let h = 1; const m = new Float32Array(N); for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) { let z = 1; if (h < 1 || g[(i + V) % N] < 1) for (let k = 0; k <= V; k += 4) z = Math.min(z, g[(i + k) % N]); h = z < h ? h + (z - h) * 0.03 : h + (z - h) * 0.0006; m[i] = h; } for (let i = 0; i < N; i++) { L[i] = Math.max(-0.92, Math.min(0.92, L[i] * m[i])); R[i] = Math.max(-0.92, Math.min(0.92, R[i] * m[i])); }
  }
}
// ---------- Notenschrift ----------
const STUFE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (s) => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) throw new Error('Note? ' + s); return STUFE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
// „E5 G5:1 r“: Note und Dauer in Schlägen (ohne Angabe ein halber), | trennt Takte und wird geprüft
export function weise(text, takt = 4) { const l = []; let b = 0; text.split('|').forEach((t, k) => { const a = b; for (const w of t.trim().split(/\s+/)) { if (!w) continue; const [n, d = '.5'] = w.split(':'); if (n !== 'r') l.push([b, midi(n), +d]); b += +d; } if (Math.abs(b - a - takt) > 1e-6) throw new Error(`Takt ${k + 1} hat ${b - a} Schläge: ${t}`); }); return l; }
const ART = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 9: [0, 4, 10, 14], m9: [0, 3, 10, 14], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], sus: [0, 5, 7], dim: [0, 3, 6, 9] };
export function akkord(name) { const m = /^([A-G][#b]?)(.*)$/.exec(name), g = midi(m[1] + '2') ; return { grund: g > 43 ? g - 12 : g, art: ART[m[2]] || (() => { throw new Error('Akkord? ' + name); })() }; }
// Griff in einer Lage: alle Töne zwischen „mitte - 6“ und „mitte + 6“
export const griff = (name, mitte = 62, zahl = 9) => { const { grund, art } = akkord(name); return [...new Set(art.map((i) => { let n = grund + i; while (n < mitte - 6) n += 12; while (n > mitte + 6) n -= 12; return n; }))].sort((a, b) => a - b).slice(0, zahl); };
