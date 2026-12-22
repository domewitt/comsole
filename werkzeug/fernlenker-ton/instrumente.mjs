// Instrumente für die Musik im Fernlenker. Alles wird berechnet, es gibt keine Aufnahmen und keine fremden Rechte.
// Jedes Instrument ist eine Funktion (Note, Dauer in s, Anschlag 0..1) => Float32Array (mono, SR).
export const SR = 44100;
const TAU = Math.PI * 2;
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let saat = 7; export const saeen = (n) => { saat = n >>> 0 || 1; };
export const zz = () => { saat ^= saat << 13; saat >>>= 0; saat ^= saat >>> 17; saat ^= saat << 5; saat >>>= 0; return saat / 4294967296; };
const zu = (a, b) => a + zz() * (b - a), r1 = () => zz() * 2 - 1;
const leer = (s) => new Float32Array(Math.max(1, Math.ceil(s * SR)));
const kl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Bausteine ----------
// Zweipoliger Filter (RBJ)
export function biquad(typ, f, q = 0.7, db = 0) {
  const w = TAU * kl(f, 10, SR * 0.46) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (db / 40); let b0, b1, b2, a0, a1, a2;
  if (typ === 'tief') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (typ === 'hoch') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (typ === 'band') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (typ === 'glocke') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  else { const k = 2 * Math.sqrt(A) * al, h = typ === 'hochregal' ? 1 : -1; b0 = A * (A + 1 + h * (A - 1) * c + k); b1 = -2 * h * A * (A - 1 + h * (A + 1) * c); b2 = A * (A + 1 + h * (A - 1) * c - k); a0 = A + 1 - h * (A - 1) * c + k; a1 = 2 * h * (A - 1 - h * (A + 1) * c); a2 = A + 1 - h * (A - 1) * c - k; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let z1 = 0, z2 = 0;
  return (x) => { const y = b0 * x + z1; z1 = b1 * x - a1 * y + z2; z2 = b2 * x - a2 * y; return y; };
}
export const durch = (x, ...f) => { for (let i = 0; i < x.length; i++) { let v = x[i]; for (const g of f) v = g(v); x[i] = v; } return x; };
// Wandernder Filter: f(t) in Hz
function svf(x, f, q, typ = 'tief') { let b = 0, d = 0; const R = 1 / q; for (let i = 0; i < x.length; i++) { const g = Math.tan(Math.PI * kl(f(i / SR), 20, SR * 0.45) / SR), hp = (x[i] - (R + g) * b - d) / (1 + g * (g + R)), bp = g * hp + b, tp = g * bp + d; b = g * hp + bp; d = g * bp + tp; x[i] = typ === 'tief' ? tp : typ === 'band' ? bp * R : hp; } return x; }
const norm = (x, v = 0.9) => { let m = 1e-9; for (const s of x) m = Math.max(m, Math.abs(s)); for (let i = 0; i < x.length; i++) x[i] *= v / m; return x; };
const mische = (...l) => { const x = new Float32Array(Math.max(...l.map(([b]) => b.length))); for (const [b, v = 1] of l) for (let i = 0; i < b.length; i++) x[i] += b[i] * v; return x; };
// Ein- und Ausblenden gegen Knackser: an, dann halten bis d, dann aus
const huelle = (x, an, d, aus) => { for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= Math.min(1, t / an) * (t > d ? Math.max(0, 1 - (t - d) / aus) ** 2 : 1); } return x; };
const rausch = (s) => { const x = leer(s); for (let i = 0; i < x.length; i++) x[i] = r1(); return x; };
// Sägezahn und Puls ohne Spiegelfrequenzen (PolyBLEP)
const blep = (p, dp) => (p < dp ? ((p /= dp), p + p - p * p - 1) : p > 1 - dp ? ((p = (p - 1) / dp), p * p + p + p + 1) : 0);
function saege(s, f, phase = zz()) { const x = leer(s); let p = phase; for (let i = 0; i < x.length; i++) { const d = f(i / SR) / SR; x[i] = 2 * p - 1 - blep(p, d); p += d; if (p >= 1) p -= 1; } return x; }
function puls(s, f, breite = 0.5, phase = 0) { const x = leer(s); let p = phase; for (let i = 0; i < x.length; i++) { const t = i / SR, d = f(t) / SR, b = typeof breite === 'function' ? breite(t) : breite, p2 = (p + 1 - b) % 1; x[i] = (p < b ? 1 : -1) + blep(p, d) - blep(p2, d) - (2 * b - 1); p += d; if (p >= 1) p -= 1; } return x; }
function obertoene(s, f, ober) { const x = leer(s), P = ober.map(() => zz()); for (let i = 0; i < x.length; i++) { const g = f(i / SR); let y = 0; for (let k = 0; k < ober.length; k++) { P[k] += (g * (k + 1)) / SR; if (ober[k] && g * (k + 1) < SR * 0.45) y += ober[k] * Math.sin(TAU * P[k]); } x[i] = y; } return x; }
function moden(s, f, l, hart = 0.2, hartF = 3000) { // angeschlagenes Ding: [Verhältnis, Lautstärke, Ausklingzeit]
  const x = leer(s); for (const [v, a, t60] of l) { const w = (TAU * f * v) / SR; if (w > 2.8) continue; const r = Math.exp(-6.9 / (t60 * SR)), c = 2 * r * Math.cos(w), r2 = r * r; let y1 = 0, y2 = -Math.sin(w); for (let i = 0; i < x.length; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; x[i] += y * a; } }
  if (hart) { const lp = biquad('tief', hartF); for (let i = 0; i < SR * 0.012 && i < x.length; i++) x[i] += lp(r1()) * hart * 2 * Math.exp(-i / (SR * 0.002)); } return x; }
// Gezupfte Saite (Karplus-Strong mit Zupfstelle und genauer Stimmung)
function saite(f, s, { t60 = 2, dumpf = 0.5, hell = 0.7, stelle = 0.15 } = {}) {
  const x = leer(s), lang = SR / f - dumpf, N = Math.floor(lang - 0.3), b = lang - N, c = (1 - b) / (1 + b), g = 10 ** (-3 / (f * t60)), z = new Float32Array(N); let l = 0;
  for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { l += (r1() - l) * hell; z[i] = l; } const roh = z.slice(), a = Math.max(1, Math.round(N * stelle)); for (let i = 0; i < N; i++) z[i] = roh[i] - roh[(i + N - a) % N] * 0.9; let m = 0; for (const v of z) m += v; m /= N; for (let i = 0; i < N; i++) z[i] -= m;
  let alt = 0, ax = 0, ay = 0, k = 0; for (let i = 0; i < x.length; i++) { const y = z[k], tp = ((1 - dumpf) * y + dumpf * alt) * g; alt = y; ay = c * (tp - ay) + ax; ax = tp; z[k] = ay; x[i] = y; if (++k >= N) k = 0; } return x;
}
const zerr = (x, d) => { const n = Math.tanh(d); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * d + 0.12) / n - 0.1; return durch(x, biquad('hoch', 30)); };
const vib = (f, tiefe, h, ab = 0.25, rein = 0) => { const p = zz(); return (t) => f * (1 + tiefe * kl((t - ab) / 0.3, 0, 1) * Math.sin(TAU * (h * t + p)) - rein * Math.exp(-t / 0.035)); };

// ---------- Melodische Instrumente ----------
export const I = {
  // Zupfinstrumente
  gitarre: (n, d, v) => { const f = hz(n), x = saite(f, d + 0.25, { t60: 2.6 - (n - 40) * 0.03, dumpf: 0.42 - v * 0.12, hell: 0.35 + v * 0.45, stelle: 0.19 }); durch(x, biquad('glocke', 110, 1.6, 5), biquad('glocke', 220, 2, 4), biquad('glocke', 2600, 1, 3), biquad('hoch', 75)); return huelle(norm(x), 0.001, d, 0.2); },
  nylon: (n, d, v) => { const x = saite(hz(n), d + 0.3, { t60: 2.2, dumpf: 0.5, hell: 0.18 + v * 0.22, stelle: 0.3 }); durch(x, biquad('glocke', 105, 1.6, 5), biquad('glocke', 240, 2, 3), biquad('tief', 5200)); return huelle(norm(x), 0.002, d, 0.28); },
  banjo: (n, d, v) => { const f = hz(n), x = saite(f, d + 0.12, { t60: 0.85, dumpf: 0.2, hell: 0.95, stelle: 0.07 }), y = x.slice(); durch(y, biquad('band', 720, 1.6)); const z = mische([x, 0.7], [y, 1.4]); durch(z, biquad('hoch', 190), biquad('glocke', 3100, 1.2, 5)); return huelle(norm(z), 0.0008, d, 0.1); },
  uke: (n, d, v) => { const x = saite(hz(n), d + 0.15, { t60: 0.9, dumpf: 0.45, hell: 0.45, stelle: 0.25 }); durch(x, biquad('glocke', 380, 1.5, 5), biquad('hoch', 160), biquad('tief', 6500)); return huelle(norm(x), 0.001, d, 0.12); },
  // Elektrische Gitarren
  twang: (n, d, v) => { const x = saite(hz(n), d + 0.1, { t60: 2, dumpf: 0.22, hell: 0.9, stelle: 0.06 }); durch(x, biquad('hoch', 95), biquad('glocke', 2700, 0.9, 6), biquad('glocke', 480, 1, -3)); zerr(norm(x), 1.7 + v); durch(x, biquad('tief', 5600, 0.8)); return huelle(norm(x), 0.0008, d, 0.07); },
  funk: (n, d, v) => { const x = saite(hz(n), d + 0.06, { t60: 1, dumpf: 0.25, hell: 0.85, stelle: 0.12 }); durch(x, biquad('hoch', 260), biquad('glocke', 2200, 1, 4)); return huelle(norm(x), 0.0008, d, 0.045); },
  crunch: (n, d, v) => { const f = hz(n), x = mische([saite(f, d + 0.1, { t60: 3, dumpf: 0.3, hell: 0.8, stelle: 0.1 })], [saite(f * 1.4983, d + 0.1, { t60: 3, dumpf: 0.3, hell: 0.8, stelle: 0.1 }), 0.8], [saite(f * 2, d + 0.1, { t60: 2.5, dumpf: 0.3, hell: 0.8, stelle: 0.1 }), 0.5]); zerr(durch(norm(x), biquad('hoch', 110)), 9); durch(x, biquad('tief', 4200, 0.8), biquad('tief', 5200), biquad('glocke', 2300, 1, 4), biquad('glocke', 420, 1, -3)); return huelle(norm(x), 0.001, d, 0.06); },
  // Bässe
  bass: (n, d, v) => { const f = hz(n), x = saite(f, d + 0.1, { t60: 2.4, dumpf: 0.55, hell: 0.3 + v * 0.3, stelle: 0.16 }), s = obertoene(d + 0.1, () => f, [1, 0.25]); durch(x, biquad('tief', 2600)); const y = mische([norm(x), 0.75], [huelle(s, 0.006, d, 0.09), 0.4]); return huelle(norm(zerr(y, 1.3)), 0.002, d, 0.07); },
  slap: (n, d, v) => { const f = hz(n), x = saite(f, d + 0.08, { t60: 1.6, dumpf: 0.3, hell: 0.95, stelle: 0.06 }), s = obertoene(d + 0.08, () => f, [1, 0.3]), k = moden(0.05, 1900, [[1, 1, 0.03], [1.7, 0.6, 0.02]], 0.6); durch(x, biquad('glocke', 750, 0.8, -7), biquad('glocke', 3000, 1, 4), biquad('tief', 7000)); return huelle(norm(zerr(mische([norm(x), 0.7], [huelle(s, 0.004, d, 0.07), 0.5], [k, 0.22 * v]), 1.4)), 0.001, d, 0.06); },
  kontrabass: (n, d, v) => { const f = hz(n), x = saite(f, d + 0.15, { t60: 1.3, dumpf: 0.6, hell: 0.35, stelle: 0.22 }), s = obertoene(d + 0.15, (t) => f * (1 + 0.02 * Math.exp(-t / 0.02)), [1, 0.35, 0.1]); durch(x, biquad('glocke', 130, 1.4, 4), biquad('glocke', 850, 1.2, 4), biquad('tief', 3200)); for (let i = 0; i < s.length; i++) s[i] *= Math.exp(-i / SR / 0.45); return huelle(norm(mische([norm(x), 0.8], [s, 0.45])), 0.003, d, 0.12); },
  synthbass: (n, d, v) => { const f = hz(n), x = mische([saege(d + 0.06, () => f), 0.6], [puls(d + 0.06, () => f * 1.004, 0.4), 0.5]); svf(x, (t) => 160 + f + (900 + 2600 * v) * Math.exp(-t / 0.09), 1.6); return huelle(norm(zerr(mische([norm(x), 0.8], [obertoene(d + 0.06, () => f, [1]), 0.5]), 1.6)), 0.002, d, 0.05); },
  // Stabspiele, Glocken, Spielzeug
  marimba: (n, d, v) => norm(moden(1, hz(n), [[1, 1, 0.75], [3.93, 0.25 * v + 0.05, 0.22], [9.2, 0.08 * v, 0.07]], 0.12, 1800)),
  xylo: (n, d, v) => norm(moden(0.7, hz(n), [[1, 1, 0.45], [3, 0.4, 0.16], [6.1, 0.2 * v, 0.07]], 0.35, 5000)),
  vibra: (n, d, v) => { const x = moden(Math.min(3, d + 0.9), hz(n), [[1, 1, 3], [3.98, 0.16 * v + 0.03, 0.8], [9.9, 0.05 * v, 0.2]], 0.06, 1500), p = zz(); for (let i = 0; i < x.length; i++) x[i] *= 1 - 0.28 * (0.5 + 0.5 * Math.sin(TAU * (5.2 * i / SR + p))); return huelle(norm(x), 0.001, d, 0.8); },
  glocke: (n, d, v) => norm(moden(1.7, hz(n), [[1, 1, 1.6], [2.76, 0.35, 0.7], [5.4, 0.22 * v, 0.3], [8.9, 0.08, 0.12]], 0.08, 7000)),
  spieluhr: (n, d, v) => { const x = moden(2, hz(n), [[1, 1, 1.9], [1.003, 0.3, 1.5], [5.8, 0.2, 0.3], [6.27, 0.12 * v, 0.16]], 0.14, 6000); return norm(x); },
  toypiano: (n, d, v) => norm(moden(0.9, hz(n), [[1, 1, 0.8], [2.02, 0.45, 0.4], [4.4, 0.3 * v, 0.2], [7.1, 0.25 * v, 0.1], [11.2, 0.1, 0.05]], 0.45, 4000)),
  steelpan: (n, d, v) => { const x = moden(1.2, hz(n), [[1, 1, 0.8], [2.003, 0.65, 0.55], [2.99, 0.28 * v, 0.35], [4.1, 0.22 * v, 0.2], [5.03, 0.1, 0.12]], 0.1, 2500); for (let i = 0; i < x.length; i++) x[i] *= 1 + 0.18 * Math.sin(TAU * 6.5 * i / SR) * Math.exp(-i / SR / 0.4); return norm(x); },
  kalimba: (n, d, v) => { const x = moden(1.3, hz(n), [[1, 1, 1.1], [5.9, 0.16 * v, 0.12], [2.01, 0.07, 0.4]], 0.2, 1400); return norm(x); },
  tropfen: (n, d, v) => { const f = hz(n), x = leer(0.16); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; p += (f * (1 + 0.9 * Math.min(1, t / 0.05) ** 2)) / SR; x[i] = Math.sin(TAU * p) * Math.min(1, t / 0.002) * Math.exp(-t / 0.028); } return norm(x); },
  // Tasten
  rhodes: (n, d, v) => { const f = hz(n), x = leer(d + 0.35), p = zz(); for (let i = 0; i < x.length; i++) { const t = i / SR, m = (0.25 + v * 1.5) * Math.exp(-t / 0.55) * Math.min(1, 700 / f), tine = 0.55 * v * Math.exp(-t / 0.05); x[i] = (Math.sin(TAU * f * t + m * Math.sin(TAU * f * t)) + 0.3 * Math.sin(TAU * f * t * 2 + tine * Math.sin(TAU * f * 14 * t))) * Math.exp(-t / (1.8 - n * 0.008)) * (1 - 0.2 * Math.sin(TAU * (4.6 * t + p))); } return huelle(norm(zerr(x, 1.1)), 0.002, d, 0.3); },
  clavinet: (n, d, v) => { const x = saite(hz(n), d + 0.05, { t60: 1.4, dumpf: 0.18, hell: 0.95, stelle: 0.1 }); svf(x, (t) => 700 + 3600 * v * Math.exp(-t / 0.11), 2.2); return huelle(norm(zerr(norm(x), 1.8)), 0.0008, d, 0.035); },
  orgel: (n, d, v) => { const f = hz(n), p = zz(), l = [[0.5, 0.8], [1, 1], [1.5, 0.55], [2, 0.6], [3, 0.3], [4, 0.25], [6, 0.1]], x = leer(d + 0.06); for (const [r, a] of l) { let ph = zz(); for (let i = 0; i < x.length; i++) { ph += (f * r * (1 + 0.0035 * Math.sin(TAU * (6.4 * i / SR + p)))) / SR; x[i] += a * Math.sin(TAU * ph); } } for (let i = 0; i < x.length; i++) x[i] *= 1 + 0.16 * Math.sin(TAU * (6.4 * i / SR + p + 0.25)); return huelle(norm(zerr(norm(x), 1.5)), 0.004, d, 0.04); },
  farfisa: (n, d, v) => { const f = hz(n), x = mische([puls(d + 0.05, vib(f, 0.006, 6.2, 0), 0.5), 0.6], [puls(d + 0.05, vib(f * 2, 0.006, 6.2, 0), 0.5), 0.35], [saege(d + 0.05, vib(f, 0.006, 6.2, 0)), 0.3]); durch(x, biquad('tief', 4800), biquad('hoch', 180)); return huelle(norm(x), 0.005, d, 0.03); },
  akkordeon: (n, d, v) => { const f = hz(n), o = [1, 0.55, 0.62, 0.35, 0.3, 0.2, 0.17, 0.1, 0.08, 0.05], x = mische([obertoene(d + 0.1, () => f, o)], [obertoene(d + 0.1, () => f * 1.0052, o), 0.75], [obertoene(d + 0.1, () => f * 0.9955, o), 0.55]); durch(x, biquad('glocke', 1500, 0.9, 4), biquad('tief', 5600), biquad('hoch', 150)); for (let i = 0; i < x.length; i++) x[i] *= 0.82 + 0.18 * Math.min(1, i / SR / 0.12); return huelle(norm(x), 0.018, d, 0.07); },
  // Bläser und Streicher
  pfeife: (n, d, v) => { const f = hz(n), g = vib(f, 0.011, 5.6, 0.18, 0.035), x = obertoene(d + 0.1, g, [1, 0.05, 0.015]), l = rausch(d + 0.1); svf(l, () => f, 14, 'band'); return huelle(norm(mische([x, 1], [l, 0.55])), 0.035, d, 0.08); },
  floete: (n, d, v) => { const f = hz(n), x = obertoene(d + 0.1, vib(f, 0.007, 5.1, 0.2, 0.012), [1, 0.42, 0.2, 0.07, 0.03]), l = rausch(d + 0.1); svf(l, () => f * 2, 3, 'band'); for (let i = 0; i < l.length; i++) l[i] *= 0.4 + 1.6 * Math.exp(-i / SR / 0.04); return huelle(norm(mische([x, 1], [l, 0.42])), 0.03, d, 0.08); },
  klarinette: (n, d, v) => { const f = hz(n), h = 0.4 + v * 0.6, x = obertoene(d + 0.08, vib(f, 0.006, 5.2, 0.22, 0.03), [1, 0.04, 0.62 * h, 0.05, 0.36 * h, 0.05, 0.2 * h, 0.05, 0.12 * h, 0, 0.06 * h]); durch(x, biquad('glocke', 1400, 1, 3), biquad('tief', 5200)); return huelle(norm(x), 0.016, d, 0.06); },
  geige: (n, d, v) => { const f = hz(n), x = mische([saege(d + 0.12, vib(f, 0.009, 5.7, 0.12, 0.02))], [saege(d + 0.12, vib(f * 1.003, 0.008, 5.3, 0.15, 0.015)), 0.5]), l = rausch(d + 0.12); svf(l, () => 3000, 1, 'band'); for (let i = 0; i < l.length; i++) l[i] *= 0.12 + Math.exp(-i / SR / 0.025); const y = mische([x], [l, 0.3]); durch(y, biquad('glocke', 290, 2, 4), biquad('glocke', 480, 2, 4), biquad('glocke', 1100, 1.2, -4), biquad('glocke', 2700, 1.2, 5), biquad('tief', 6800), biquad('hoch', 190)); return huelle(norm(y), 0.02, d, 0.09); },
  streicher: (n, d, v) => { const f = hz(n), x = mische(...[-0.0065, -0.002, 0.0025, 0.007].map((e) => [saege(d + 0.4, vib(f * (1 + e), 0.004, zu(4.8, 5.8), 0.2))])); durch(x, biquad('tief', 3400), biquad('hoch', 170), biquad('glocke', 400, 1, 2)); return huelle(norm(x), 0.11, d, 0.35); },
  blech: (n, d, v) => { const f = hz(n), x = mische(...[-0.004, 0.0005, 0.0045].map((e) => [saege(d + 0.1, vib(f * (1 + e), 0.005, 5.2, 0.3, 0.03))])); svf(x, (t) => f * 1.2 + (1200 + 3800 * v) * Math.min(1, t / 0.035) * (0.5 + 0.5 * Math.exp(-t / 0.18)), 1.1); durch(x, biquad('glocke', 1300, 1, 3), biquad('hoch', 140)); return huelle(norm(zerr(norm(x), 1.4)), 0.012, d, 0.07); },
  // Chips
  chip: (n, d, v) => { const f = hz(n), x = puls(d + 0.03, vib(f, 0.008, 6.5, 0.16), 0.25); for (let i = 0; i < x.length; i++) x[i] *= 0.65 + 0.35 * Math.exp(-i / SR / 0.09); return huelle(norm(durch(x, biquad('tief', 9000))), 0.001, d, 0.02); },
  chip50: (n, d, v) => { const f = hz(n), x = puls(d + 0.03, vib(f, 0.007, 6, 0.2), 0.5); for (let i = 0; i < x.length; i++) x[i] *= Math.exp(-i / SR / 0.35); return huelle(norm(durch(x, biquad('tief', 6000))), 0.001, d, 0.02); },
  dreieck: (n, d, v) => { const f = hz(n), x = leer(d + 0.03); let p = 0; for (let i = 0; i < x.length; i++) { p = (p + f / SR) % 1; x[i] = Math.round((4 * Math.abs(p - 0.5) - 1) * 7.5) / 7.5; } return huelle(norm(durch(x, biquad('tief', 5000))), 0.002, d, 0.02); },
  supersaege: (n, d, v) => { const f = hz(n), x = mische(...[-0.011, -0.006, 0, 0.0055, 0.0105].map((e) => [saege(d + 0.12, () => f * (1 + e))])); svf(x, (t) => 700 + 3800 * v * Math.exp(-t / 0.3), 0.9); return huelle(norm(durch(x, biquad('hoch', 160))), 0.006, d, 0.1); },
};

// ---------- Schlagzeug, Haushalt, Umgebung: (Anschlag) => Klang ----------
const fell = (s, von, bis, zeit, aus, klick = 0.3, kf = 3000) => { const x = leer(s), lp = biquad('tief', kf); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; p += (bis + (von - bis) * Math.exp(-t / zeit)) / SR; x[i] = Math.sin(TAU * p) * Math.exp(-t / aus) * Math.min(1, t / 0.0008) + lp(r1()) * klick * Math.exp(-t / 0.004); } return x; };
const luft = (s, typ, f, q, aus, an = 0.0006) => { const x = rausch(s), g = biquad(typ, f, q), h = biquad(typ, f, q); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = h(g(x[i])) * Math.min(1, t / an) * Math.exp(-t / aus); } return x; };
const becken = (s, aus, hoch, v) => { const x = leer(s), F = [205.3, 304.4, 369.6, 522.7, 540, 800, 1047, 1361].map((f) => f * 1.62), P = F.map(() => zz()); for (let i = 0; i < x.length; i++) { let y = 0; for (let k = 0; k < F.length; k++) { P[k] = (P[k] + F[k] / SR) % 1; y += P[k] < 0.5 ? 1 : -1; } x[i] = y * 0.13 + r1() * 0.75; } const a = biquad('hoch', hoch), b = biquad('hoch', hoch), c = biquad('glocke', 9000, 1, 3); for (let i = 0; i < x.length; i++) x[i] = c(b(a(x[i]))) * Math.exp(-i / SR / aus) * Math.min(1, i / 20); return x; };
export const S = {
  kick: () => norm(zerr(mische([fell(0.4, 165, 49, 0.028, 0.13, 0.5, 4000)], [luft(0.06, 'tief', 400, 0.7, 0.015), 0.5]), 1.8)),
  kickrund: () => norm(fell(0.35, 110, 52, 0.03, 0.1, 0.15, 1200)),
  kickelektro: () => norm(zerr(fell(0.4, 260, 47, 0.03, 0.16, 0.4, 6000), 2.2)),
  stampf: () => norm(mische([fell(0.3, 95, 58, 0.04, 0.07, 0.25, 700)], [luft(0.15, 'tief', 260, 0.7, 0.03), 0.8], [moden(0.12, 180, [[1, 1, 0.1], [1.7, 0.6, 0.07], [2.6, 0.4, 0.05]], 0.3, 900), 0.5])),
  snare: (v) => norm(zerr(mische([moden(0.25, 192, [[1, 1, 0.16], [1.72, 0.6, 0.11], [2.4, 0.3, 0.07]], 0.4), 0.75], [luft(0.32, 'hoch', 1500, 0.6, 0.055 + v * 0.03), 0.8], [luft(0.2, 'band', 3400, 0.8, 0.04), 0.9]), 1.5)),
  geist: () => norm(mische([moden(0.12, 210, [[1, 1, 0.08]], 0.2), 0.3], [luft(0.12, 'band', 3200, 0.6, 0.02), 0.9])),
  rand: () => norm(moden(0.09, 1700, [[1, 1, 0.05], [0.41, 0.8, 0.05], [1.62, 0.5, 0.03]], 0.6, 6000)),
  besen: () => norm(luft(0.25, 'band', 3600, 0.5, 0.06, 0.008)), wisch: () => { const x = luft(0.5, 'band', 4200, 0.6, 9, 0.12); return norm(huelle(x, 0.14, 0.3, 0.2)); },
  hihat: (v) => norm(becken(0.1, 0.016 + v * 0.012, 6800)), offen: () => norm(becken(0.45, 0.13, 6200)),
  ride: () => norm(mische([becken(1, 0.3, 5200), 0.5], [moden(0.9, 3150, [[1, 1, 0.6], [1.48, 0.6, 0.5], [2.09, 0.4, 0.3]], 0.3, 9000), 0.32])),
  crash: () => norm(mische([becken(2.2, 0.6, 3400)], [luft(2, 'hoch', 4500, 0.6, 0.45), 0.6])),
  tomh: () => norm(zerr(fell(0.4, 235, 165, 0.05, 0.13, 0.3), 1.3)), tomm: () => norm(zerr(fell(0.45, 180, 122, 0.05, 0.15, 0.3), 1.3)), tomt: () => norm(zerr(fell(0.55, 130, 82, 0.06, 0.19, 0.3), 1.4)),
  klatsch: () => { const x = leer(0.3); for (const [t, a] of [[0, 0.7], [0.011, 0.8], [0.021, 0.7], [0.03, 1]]) { const y = luft(0.25, 'band', zu(1100, 1700), 0.9, t > 0.025 ? 0.05 : 0.006), o = Math.floor(t * SR); for (let i = 0; i < y.length && i + o < x.length; i++) x[i + o] += y[i] * a; } return norm(x); },
  schuettel: () => norm(huelle(luft(0.09, 'hoch', 5200, 0.8, 0.028, 0.012), 0.01, 0.06, 0.03)), schelle: () => norm(mische([becken(0.28, 0.06, 7400)], [moden(0.25, 6100, [[1, 1, 0.16], [1.21, 0.8, 0.13], [1.43, 0.6, 0.1]], 0), 0.5])),
  conga: () => norm(mische([fell(0.3, 230, 205, 0.02, 0.09, 0.35, 2000)], [moden(0.12, 420, [[1, 0.3, 0.08]], 0), 0.6])), congat: () => norm(fell(0.35, 170, 152, 0.02, 0.12, 0.25, 1500)), congas: () => norm(mische([fell(0.1, 420, 330, 0.01, 0.025, 0.9, 5000)], [luft(0.07, 'band', 2300, 1, 0.012), 0.8])),
  bongo: () => norm(fell(0.18, 430, 390, 0.012, 0.05, 0.4, 3500)), holz: () => norm(moden(0.12, 1050, [[1, 1, 0.07], [2.6, 0.35, 0.03]], 0.3)), holzt: () => norm(moden(0.14, 690, [[1, 1, 0.09], [2.6, 0.35, 0.03]], 0.3)), kuh: () => norm(moden(0.35, 562, [[1, 1, 0.22], [1.503, 0.9, 0.2], [2.9, 0.35, 0.08], [4.2, 0.2, 0.05]], 0.4)),
  topf: () => norm(moden(0.6, 415, [[1, 1, 0.5], [1.58, 0.8, 0.4], [2.34, 0.7, 0.35], [3.4, 0.5, 0.25], [4.9, 0.4, 0.14]], 0.5)), deckel: () => norm(mische([moden(0.8, 880, [[1, 0.8, 0.6], [1.41, 0.9, 0.5], [2.03, 0.8, 0.5], [2.77, 0.6, 0.35], [3.9, 0.5, 0.25]], 0.6, 7000)], [becken(0.4, 0.09, 5000), 0.5])), glas: () => norm(moden(0.7, 2050, [[1, 1, 0.6], [2.32, 0.5, 0.35], [4.25, 0.25, 0.15]], 0.2, 6000)), besteck: () => norm(mische(...[0, 1, 2].map(() => [moden(0.25, zu(3000, 5200), [[1, 1, 0.12], [1.6, 0.7, 0.1]], 0.3, 9000), zu(0.4, 1)]))),
  waschbrett: () => { const x = leer(0.11); for (let k = 0; k < 7; k++) { const y = moden(0.02, zu(2600, 3800), [[1, 1, 0.014]], 0.6, 7000), o = Math.floor(k * 0.012 * SR); for (let i = 0; i < y.length && i + o < x.length; i++) x[i + o] += y[i] * (1 - k * 0.08); } return norm(x); },
  chipkick: () => { const x = fell(0.16, 420, 60, 0.018, 0.06, 0); for (let i = 0; i < x.length; i++) x[i] = Math.round(x[i] * 7) / 7; return norm(x); }, chipsnare: () => { const x = leer(0.16); let h = 0; for (let i = 0; i < x.length; i++) { if (i % 5 === 0) h = r1(); x[i] = h * Math.exp(-i / SR / 0.045); } return norm(x); }, chiphat: () => { const x = leer(0.04); let h = 0; for (let i = 0; i < x.length; i++) { if (i % 2 === 0) h = r1(); x[i] = h * Math.exp(-i / SR / 0.01); } return norm(durch(x, biquad('hoch', 5000))); },
  ratsche: () => { const x = leer(0.5); for (let k = 0; k < 12; k++) { const y = moden(0.03, k % 2 ? 2100 : 1700, [[1, 1, 0.02], [1.9, 0.6, 0.012]], 0.6, 6000), o = Math.floor(k * 0.038 * SR); for (let i = 0; i < y.length && i + o < x.length; i++) x[i + o] += y[i]; } return norm(x); },
  // Umgebung
  vogel: () => { const n = 2 + Math.floor(zz() * 4), x = leer(n * 0.16 + 0.2), b = zu(2700, 4300), art = zz(); for (let k = 0; k < n; k++) { let p = 0; const o = Math.floor(k * zu(0.11, 0.16) * SR), d = zu(0.05, 0.11), h = zu(0.7, 1.25); for (let i = 0; i < d * SR; i++) { const t = i / SR / d; p += (b * h * (1 + (art < 0.5 ? 0.3 * t : 0.22 * Math.sin(t * 9)))) / SR; if (o + i < x.length) x[o + i] += Math.sin(TAU * p) * Math.sin(Math.PI * t) ** 1.3; } } return norm(x); },
  biene: () => { const x = leer(3.2); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; p += (178 + 22 * Math.sin(t * 2.1) + 7 * Math.sin(t * 11)) / SR; x[i] = (((p % 1) * 2 - 1) * 0.7 + Math.sin(TAU * p * 2) * 0.4) * Math.sin((Math.PI * t) / 3.2) ** 2; } return norm(durch(x, biquad('tief', 1500), biquad('hoch', 150))); },
  grille: () => { const x = leer(0.5); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = Math.sin(TAU * 4550 * t) * Math.max(0, Math.sin(TAU * 27 * t)) * Math.sin((Math.PI * t) / 0.5); } return norm(x); },
  tick: () => norm(moden(0.06, 2300, [[1, 1, 0.025], [0.52, 0.6, 0.03]], 0.5, 5000)), tack: () => norm(moden(0.07, 1750, [[1, 1, 0.03], [0.52, 0.6, 0.035]], 0.5, 4000)),
  knistern: () => { const x = leer(2); for (let k = 0; k < 26; k++) { const o = Math.floor(zz() * (x.length - 60)), a = zz() ** 3; for (let i = 0; i < 40; i++) x[o + i] += r1() * a * Math.exp(-i / 7); } return norm(durch(x, biquad('hoch', 900))); },
  blubber: () => { const x = leer(1.4); for (let k = 0; k < 11; k++) { const y = I.tropfen(zu(50, 68), 0, 1), o = Math.floor(zz() * 1.2 * SR), a = zu(0.3, 1); for (let i = 0; i < y.length && i + o < x.length; i++) x[o + i] += y[i] * a; } return norm(x); },
  welle: () => { const x = rausch(4.5); svf(x, (t) => 350 + 1500 * Math.sin((Math.PI * t) / 4.5) ** 2, 0.7); return norm(huelle(x, 2, 2.2, 2.2)); }, dampf: () => { const x = luft(1.6, 'band', 5200, 0.6, 0.6, 0.15); return norm(x); },
  aufwaerts: () => { const x = rausch(1.7); svf(x, (t) => 500 * 2 ** (t * 2.4), 1.4, 'band'); for (let i = 0; i < x.length; i++) x[i] *= (i / x.length) ** 2; return norm(huelle(x, 0.01, 1.66, 0.04)); },
  jubel: () => { const x = leer(4.5); for (let k = 0; k < 380; k++) { const y = luft(0.05, 'band', zu(900, 2300), 1, 0.007), o = Math.floor((zz() ** 0.8) * 4.2 * SR), a = zu(0.2, 1); for (let i = 0; i < y.length && o + i < x.length; i++) x[o + i] += y[i] * a; } const r = rausch(4.5); svf(r, (t) => 900 + 200 * Math.sin(t * 5), 1.2, 'band'); for (let i = 0; i < x.length; i++) x[i] = x[i] * 0.5 + r[i] * 0.4; return norm(huelle(x, 0.5, 2.6, 1.8)); },
};
