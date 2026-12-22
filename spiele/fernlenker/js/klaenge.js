// Klangwerkstatt: Alle Geräusche außer dem Motor werden beim Start aus drei Bausteinen berechnet und danach nur noch abgespielt.
//   K = angeschlagenes Ding (Holz, Glas, Blech, Plastik: jedes Material hat seine Obertöne und seine Ausklingzeit)
//   L = Luft (gefiltertes Rauschen: Zischen, Rascheln, Reifen, Aufprall)
//   T = Ton mit Tonhöhenverlauf (Pfeifen, Plopp, Quietschente)
// Jeder Klang entsteht in ein paar leicht verschiedenen Fassungen, damit sich nichts maschinengleich wiederholt.
const TAU = Math.PI * 2, zuf = (a, b) => a + Math.random() * (b - a);

const STOFF = { // Verhältnisse der Obertöne, Lautstärken, Ausklingzeiten (auf den Grundton bezogen)
  holz: [[1, 2.76, 5.4, 8.9], [1, 0.42, 0.18, 0.07], [1, 0.55, 0.3, 0.16]],
  plastik: [[1, 1.58, 2.24, 2.92, 4.1], [1, 0.7, 0.45, 0.3, 0.14], [1, 0.8, 0.6, 0.45, 0.3]],
  glas: [[1, 2.32, 4.25, 6.63], [1, 0.55, 0.3, 0.12], [1, 0.62, 0.36, 0.2]],
  blech: [[1, 1.51, 2.13, 2.98, 4.21, 5.6], [1, 0.8, 0.6, 0.42, 0.3, 0.16], [1, 0.85, 0.65, 0.5, 0.34, 0.22]],
  stab: [[1, 3.93, 9.2], [1, 0.22, 0.06], [1, 0.32, 0.12]], // Marimba, Xylophon
  glocke: [[1, 2.76, 5.4, 8.9], [1, 0.3, 0.16, 0.05], [1, 0.6, 0.35, 0.2]],
};
export const K = (stoff, f, dauer, a = 1, t = 0, hart = 0.25) => ({ art: 'K', stoff, f, dauer, a, t, hart });
export const L = (von, bis, dauer, a = 1, { t = 0, an = 0.002, q = 0.7, typ = 'tief', halten = 0, flattern = 0 } = {}) => ({ art: 'L', von, bis, dauer, a, t, an, q, typ, halten, flattern });
export const T = (von, bis, dauer, a = 1, { t = 0, an = 0.006, ober = [1, 0.12], halten = 0, zittern = 0, hz = 6 } = {}) => ({ art: 'T', von, bis, dauer, a, t, an, ober, halten, zittern, hz });

const huelle = (t, d, an, halten) => (t < an ? t / an : t < an + halten ? 1 : Math.exp((-5.5 * (t - an - halten)) / Math.max(0.01, d - an - halten)));
function schicht(aus, sr, s, streu) {
  const n0 = Math.floor(s.t * sr), n = Math.min(aus.length - n0, Math.floor(s.dauer * sr)); if (n <= 0) return; const ende = Math.min(n, sr * 0.006);
  if (s.art === 'K') {
    const [V, A, D] = STOFF[s.stoff];
    V.forEach((v, k) => { const f = s.f * v * (1 + (streu - 1) * 0.6 + zuf(-0.006, 0.006)); if (f > sr * 0.42) return; const w = (TAU * f) / sr, r = Math.exp(-6.9 / (s.dauer * D[k] * sr)), c = 2 * r * Math.cos(w), r2 = r * r; let y1 = 0, y2 = -Math.sin(w); const a = s.a * A[k];
      for (let i = 0; i < n; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; aus[n0 + i] += y * a * Math.min(1, i / 12) * Math.min(1, (n - i) / ende); } });
    let l = 0; const m = Math.min(n, sr * 0.012); for (let i = 0; i < m; i++) { l += (Math.random() * 2 - 1 - l) * 0.45; aus[n0 + i] += l * s.a * s.hart * (1 - i / m) ** 2; } // der Anschlag selbst
  } else if (s.art === 'L') {
    let b = 0, d = 0, w = 0; const R = 1 / s.q, u = Math.log(s.bis / s.von);
    for (let i = 0; i < n; i++) { const t = i / sr, g = Math.tan(Math.PI * Math.min(0.45, (s.von * Math.exp((u * i) / n) * streu) / sr)), x = Math.random() * 2 - 1, hp = (x - (R + g) * b - d) / (1 + g * (g + R)), bp = g * hp + b, tp = g * bp + d; b = g * hp + bp; d = g * bp + tp; // SVF
      w += (Math.random() * 2 - 1 - w) * 0.004; const f = s.flattern ? Math.max(0, 1 + w * 30 * s.flattern) : 1;
      aus[n0 + i] += (s.typ === 'tief' ? tp : s.typ === 'hoch' ? hp : bp * R * 1.6) * s.a * f * huelle(t, s.dauer, s.an, s.halten) * Math.min(1, (n - i) / ende); }
  } else {
    let p = zuf(0, 1); const u = Math.log(s.bis / s.von);
    for (let i = 0; i < n; i++) { const t = i / sr, f = s.von * Math.exp((u * i) / n) * streu * (1 + s.zittern * Math.sin(TAU * s.hz * t)); p += f / sr; let y = 0; for (let k = 0; k < s.ober.length; k++) if (s.ober[k]) y += s.ober[k] * Math.sin(TAU * p * (k + 1)); aus[n0 + i] += y * s.a * huelle(t, s.dauer, s.an, s.halten) * Math.min(1, (n - i) / ende); }
  }
}
export function rendern(ctx, schichten, streu = 1) {
  const sr = ctx.sampleRate, d = Math.max(...schichten.map((s) => s.t + s.dauer)), buf = ctx.createBuffer(1, Math.ceil(d * sr) + 8, sr), x = buf.getChannelData(0);
  for (const s of schichten) schicht(x, sr, s, streu);
  let m = 1e-6; for (let i = 0; i < x.length; i++) { x[i] = Math.tanh(x[i] * 0.9); m = Math.max(m, Math.abs(x[i])); } for (let i = 0; i < x.length; i++) x[i] *= 0.89 / m;
  return buf;
}
// Gezupfte Saite (Karplus-Strong): Ukulele und Zupfbass
export function saite(ctx, f, dauer, hell, daempfung) {
  const sr = ctx.sampleRate, n = Math.ceil(dauer * sr), buf = ctx.createBuffer(1, n, sr), x = buf.getChannelData(0), N = Math.floor(sr / f - 0.5), z = new Float32Array(N), bruch = sr / f - 0.5 - N; let l = 0;
  for (let i = 0; i < N; i++) { l += (Math.random() * 2 - 1 - l) * hell; z[i] = l; } for (let i = N - 1, a = Math.floor(N * 0.18); i >= a; i--) z[i] -= z[i - a] * 0.8; // Zupfstelle
  let m = 1e-6, alt = 0, ap = 0, vor = 0; for (let i = 0; i < n; i++) { const k = i % N, y = z[k]; const tp = (y + alt) * 0.5 * daempfung; alt = y; const c = (1 - bruch) / (1 + bruch), aus = c * (tp - ap) + vor; vor = tp; ap = aus; z[k] = aus; x[i] = y * Math.min(1, (n - i) / (sr * 0.03)); m = Math.max(m, Math.abs(y)); }
  for (let i = 0; i < n; i++) x[i] *= 0.89 / m; return buf;
}
// Rauschen, das etwas tiefer liegt als weißes (angenehmer) und nahtlos läuft
export function rauschSchleife(ctx, s = 3) {
  const n = Math.floor(ctx.sampleRate * s), u = Math.floor(n * 0.1), buf = ctx.createBuffer(1, n, ctx.sampleRate), x = buf.getChannelData(0), r = new Float32Array(n + u); let a = 0, b = 0;
  for (let i = 0; i < n + u; i++) { const w = Math.random() * 2 - 1; a = 0.985 * a + w * 0.09; b = 0.8 * b + w * 0.22; r[i] = (a + b + w * 0.16) * 0.6; }
  for (let i = 0; i < n; i++) x[i] = i < u ? r[i] * Math.sqrt(i / u) + r[n + i] * Math.sqrt(1 - i / u) : r[i]; return buf;
}
// Nachhall eines Zimmers: frühe Echos der Wände, dann ein Ausklang, der oben schneller verschwindet
export function hall(ctx, dauer, hell, dicht = 1) {
  const sr = ctx.sampleRate, n = Math.ceil(dauer * sr), buf = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) { const x = buf.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / n, k = hell * (1 - t * 0.75); l += (Math.random() * 2 - 1 - l) * k; x[i] = l * Math.exp(-6 * t) * dicht * Math.min(1, i / (sr * 0.012)); } for (let e = 0; e < 7; e++) x[Math.floor(sr * zuf(0.004, 0.035))] += zuf(-0.5, 0.5); }
  return buf;
}

// ---------- Die Klänge: [Lautstärke, Hallanteil, Schichten] ----------
const reihe = (n, f) => Array.from({ length: n }, (_, k) => f(k));
export const KLAENGE = {
  // Fahren
  stoss: [0.5, 0.25, () => [K('plastik', zuf(360, 430), 0.09, 0.8), L(420, 110, 0.12, 1.1)]],
  stossHart: [0.85, 0.35, () => [K('plastik', zuf(230, 280), 0.16, 0.9), K('plastik', zuf(620, 760), 0.09, 0.45, 0.018), L(900, 90, 0.2, 1.5), T(120, 52, 0.16, 0.9), ...reihe(3, (k) => K('plastik', zuf(900, 1700), 0.04, 0.2, 0.06 + k * zuf(0.03, 0.05)))]],
  landung: [0.6, 0.3, () => [T(120, 55, 0.15, 1), L(500, 120, 0.13, 0.8), K('plastik', zuf(300, 360), 0.07, 0.35, 0.02), K('plastik', zuf(420, 520), 0.05, 0.2, 0.07)]],
  driftTurbo: [0.55, 0.25, () => [L(700, 3600, 0.45, 1, { typ: 'band', q: 1.4, an: 0.05 }), T(330, 760, 0.28, 0.35, { an: 0.02, ober: [1, 0.3, 0.1] })]],
  turbo: [0.75, 0.3, () => [L(350, 3000, 0.75, 1.2, { typ: 'band', q: 1.1, an: 0.06, halten: 0.12 }), L(180, 90, 0.35, 0.9), T(180, 520, 0.6, 0.3, { an: 0.04, ober: [1, 0.45, 0.2, 0.08] })]],
  turboStark: [0.9, 0.35, () => [L(300, 4200, 1.1, 1.3, { typ: 'band', q: 1, an: 0.05, halten: 0.3 }), L(200, 80, 0.5, 1.1), T(150, 640, 0.9, 0.35, { an: 0.04, ober: [1, 0.5, 0.25, 0.1] }), ...[784, 988, 1319].map((f, k) => K('glocke', f, 0.5, 0.25, 0.05 + k * 0.07, 0.05))]],
  dreher: [0.6, 0.3, () => [L(1500, 700, 0.6, 1, { typ: 'band', q: 3, an: 0.03, flattern: 0.6 }), T(900, 330, 0.6, 0.28, { zittern: 0.08, hz: 9, ober: [1, 0.2] })]],
  // Kisten und Gegenstände
  kiste: [0.6, 0.35, () => [L(2600, 900, 0.09, 0.6), K('holz', 520, 0.07, 0.6), ...[784, 1047, 1319].map((f, k) => K('stab', f, 0.35, 0.65, 0.05 + k * 0.055, 0.12))]],
  schild: [0.55, 0.5, () => [523, 659, 784, 1047].map((f, k) => K('glas', f, 0.8, 0.5, k * 0.055, 0.06))],
  halten: [0.4, 0.15, () => [K('holz', 620, 0.06, 0.8), K('holz', 830, 0.06, 0.6, 0.07)]],
  nichts: [0.4, 0.1, () => [K('holz', 260, 0.06, 0.8), K('holz', 215, 0.07, 0.8, 0.11)]],
  abgewehrt: [0.7, 0.4, () => [K('glas', 940, 0.5, 0.8, 0, 0.3), K('glas', 705, 0.6, 0.6, 0.05, 0.1), L(1400, 300, 0.1, 0.7)]],
  zurueck: [0.65, 0.4, () => [784, 1047, 1319, 1568].map((f, k) => K('stab', f, 0.35, 0.6, k * 0.05, 0.12))],
  blase: [0.45, 0.35, () => [T(260, 820, 0.55, 0.8, { an: 0.08, zittern: 0.04, hz: 11, ober: [1, 0.05] }), L(900, 2200, 0.4, 0.15, { typ: 'band', q: 2, an: 0.1 })]],
  plop: [0.6, 0.3, () => [T(420, 1150, 0.06, 1, { an: 0.002, ober: [1, 0.08] }), L(3000, 1500, 0.03, 0.4)]],
  ente: [0.5, 0.25, () => [T(760, 1180, 0.13, 0.8, { an: 0.015, halten: 0.05, ober: [1, 0.7, 0.45, 0.3, 0.15] }), T(1120, 700, 0.16, 0.7, { t: 0.16, an: 0.015, halten: 0.04, ober: [1, 0.7, 0.45, 0.3, 0.15] }), L(2600, 2000, 0.3, 0.12, { typ: 'band', q: 1.5, an: 0.02 })]],
  dumpf: [0.65, 0.2, () => [L(480, 90, 0.2, 1.2), T(130, 60, 0.13, 0.7)]],
  klirr: [0.55, 0.45, () => [L(5000, 2500, 0.05, 0.6, { typ: 'hoch' }), ...reihe(7, (k) => K('glas', zuf(1500, 3600), zuf(0.12, 0.35), zuf(0.2, 0.5), k * zuf(0.012, 0.035), 0.1))]],
  knall: [1, 0.5, () => [L(2600, 70, 0.75, 2.2, { an: 0.001 }), T(110, 34, 0.45, 1.6, { an: 0.002, ober: [1, 0.3] }), L(900, 250, 1, 0.5, { t: 0.05, an: 0.03, flattern: 0.8 }), ...reihe(5, () => K('plastik', zuf(500, 1500), 0.07, 0.25, zuf(0.12, 0.6)))]],
  platsch: [0.6, 0.35, () => [L(1500, 350, 0.28, 1.1, { typ: 'band', q: 1.2, an: 0.004 }), T(210, 95, 0.12, 0.5), ...reihe(6, () => T(zuf(500, 900), zuf(1100, 1900), 0.05, 0.22, { t: zuf(0.05, 0.3), an: 0.004 }))]],
  sprengen: [0.28, 0.2, () => [L(5200, 3000, 0.16, 1, { typ: 'band', q: 0.9, an: 0.02 })]],
  gestoert: [0.42, 0.2, () => [...reihe(5, (k) => L(zuf(1600, 3200), zuf(1200, 2600), 0.045, zuf(0.5, 1), { typ: 'band', q: 3, t: k * zuf(0.05, 0.08) }))]],
  pfanne: [0.9, 0.5, () => [L(1100, 400, 0.05, 1), K('blech', zuf(400, 430), 1.5, 0.9, 0.004, 0.5)]],
  schwung: [0.5, 0.2, () => [L(500, 1900, 0.24, 1, { typ: 'band', q: 1.6, an: 0.09 })]],
  spulen: [0.45, 0.25, () => [...reihe(10, (k) => K('plastik', 1500 - k * 90, 0.035, 0.5, k * 0.06)), L(900, 3400, 0.7, 0.35, { typ: 'band', q: 2, an: 0.1 })]],
  seil: [0.55, 0.25, () => [L(700, 2600, 0.2, 0.8, { typ: 'band', q: 1.8, an: 0.06 }), K('holz', 760, 0.09, 0.9, 0.17)]],
  reisst: [0.6, 0.3, () => [T(210, 640, 0.09, 0.7, { ober: [1, 0.5, 0.3, 0.2] }), L(2400, 900, 0.16, 0.9, { t: 0.05, typ: 'band', q: 1.3 })]],
  weg: [0.45, 0.2, () => [L(1600, 500, 0.16, 0.8, { typ: 'band', q: 1.5, an: 0.03 }), K('holz', 300, 0.07, 0.5, 0.13)]],
  // Abwurf: jedes Ding klingt nach sich selbst
  wurf: [0.45, 0.2, () => [L(600, 1700, 0.16, 1, { typ: 'band', q: 1.4, an: 0.05 }), K('holz', 260, 0.05, 0.3)]],
  hummel: [0.4, 0.15, () => [T(172, 205, 1.2, 0.7, { an: 0.12, halten: 0.6, zittern: 0.05, hz: 13, ober: [1, 0.6, 0.4, 0.25, 0.12] }), L(500, 700, 1.1, 0.12, { typ: 'band', q: 1, an: 0.1, halten: 0.5 })]],
  dartpfeil: [0.55, 0.2, () => [K('holz', 900, 0.03, 0.4), L(1500, 4200, 0.28, 1, { typ: 'band', q: 2, an: 0.04 })]],
  korken: [0.8, 0.4, () => [T(380, 1300, 0.045, 1, { an: 0.001, ober: [1, 0.2] }), L(1800, 300, 0.07, 1.4, { an: 0.001 }), L(6000, 3800, 0.5, 0.25, { typ: 'hoch', t: 0.05, an: 0.03 })]],
  spielrakete: [0.7, 0.35, () => [L(3800, 700, 0.9, 1.1, { an: 0.02, halten: 0.25, flattern: 0.4 }), T(420, 1300, 0.8, 0.22, { an: 0.08, zittern: 0.02, ober: [1, 0.1] })]],
  schneckenhaus: [0.6, 0.25, () => [K('holz', 340, 0.12, 0.8), ...reihe(7, (k) => L(900 - k * 60, 500, 0.05, 0.45 - k * 0.05, { t: 0.1 + k * 0.055 }))]],
  wolle: [0.5, 0.15, () => [L(650, 260, 0.3, 1, { an: 0.03 }), L(420, 200, 0.12, 0.7, { t: 0.2 })]],
  apfel: [0.65, 0.2, () => [T(190, 90, 0.1, 0.9), L(900, 250, 0.09, 0.8), K('holz', 210, 0.08, 0.5)]],
  flummi: [0.6, 0.35, () => reihe(4, (k) => T(230 + k * 50, 540 + k * 120, 0.09, 0.9 - k * 0.17, { t: k * (0.13 - k * 0.012), an: 0.003, ober: [1, 0.25] }))],
  badekugel: [0.5, 0.3, () => [T(180, 90, 0.12, 0.8), L(7500, 5200, 0.9, 0.3, { typ: 'hoch', t: 0.06, an: 0.05, halten: 0.2, flattern: 0.8 })]],
  katze: [0.45, 0.35, () => [T(520, 760, 0.17, 0.6, { an: 0.04, halten: 0.08, ober: [1, 0.6, 0.45, 0.2, 0.1] }), T(760, 430, 0.36, 0.65, { t: 0.14, an: 0.03, halten: 0.06, zittern: 0.02, hz: 7, ober: [1, 0.65, 0.4, 0.2, 0.08] })]],
  maulwurf: [0.7, 0.15, () => reihe(7, (k) => L(zuf(420, 700), 110, 0.12, zuf(0.7, 1.1), { t: k * 0.095, an: 0.01 }))],
  kochloeffel: [0.6, 0.25, () => reihe(6, (k) => K('holz', 480 + k * 45, 0.07, 0.8 - k * 0.09, k * 0.075))],
  flieger: [0.5, 0.2, () => [L(4000, 2200, 0.05, 0.5, { typ: 'band' }), L(800, 2600, 0.8, 0.9, { typ: 'band', q: 1.5, an: 0.15, halten: 0.2, flattern: 0.5 })]],
  zahnbuerste: [0.4, 0.15, () => [T(230, 245, 0.9, 0.7, { an: 0.03, halten: 0.6, zittern: 0.03, hz: 31, ober: [1, 0.5, 0.45, 0.25, 0.2, 0.1] }), L(2400, 2600, 0.85, 0.12, { typ: 'band', q: 2, halten: 0.5 })]],
  sprenger: [0.5, 0.2, () => [T(170, 85, 0.1, 0.8), ...reihe(5, (k) => L(4800, 3000, 0.09, 0.8, { typ: 'band', q: 1, t: 0.06 + k * 0.1, an: 0.01 }))]],
  murmelsack: [0.55, 0.35, () => [L(1200, 600, 0.15, 0.4), ...reihe(15, (k) => K('glas', zuf(1500, 3000), zuf(0.06, 0.16), zuf(0.2, 0.55), 0.06 + k * 0.045 + zuf(0, 0.03), 0.3))]],
  zwecke: [0.4, 0.3, () => reihe(5, (k) => K('blech', zuf(2300, 3300), 0.09, 0.5, k * zuf(0.03, 0.055), 0.2))],
  baustein: [0.55, 0.25, () => reihe(4, (k) => K('plastik', zuf(650, 1050), 0.05, 0.8 - k * 0.15, k * zuf(0.05, 0.08), 0.5))],
  schlauch: [0.5, 0.25, () => [L(4500, 2600, 0.85, 1, { typ: 'band', q: 0.7, an: 0.03, halten: 0.3, flattern: 0.4 })]],
  batterie: [0.5, 0.25, () => [T(140, 620, 0.42, 0.7, { an: 0.03, ober: [1, 0.4, 0.3, 0.15] }), ...reihe(4, () => L(4200, 2000, 0.02, 0.8, { typ: 'band', q: 2, t: zuf(0.02, 0.4) }))]],
  espresso: [0.5, 0.25, () => [L(5200, 3400, 0.6, 0.8, { typ: 'band', q: 0.8, an: 0.02, halten: 0.2 }), ...reihe(5, (k) => T(300, 520, 0.05, 0.35, { t: 0.1 + k * 0.08 }))]],
  aufzieher: [0.45, 0.2, () => reihe(11, (k) => K('blech', 1700 + (k % 2) * 260, 0.03, 0.55, k * 0.04, 0.6))],
  brause: [0.45, 0.25, () => [L(6000, 5000, 0.7, 0.35, { typ: 'hoch', an: 0.03, halten: 0.2, flattern: 1 }), ...reihe(9, (k) => T(zuf(600, 1100), zuf(1300, 2100), 0.05, 0.3, { t: k * 0.06, an: 0.004 }))]],
  giesskanne: [0.7, 0.35, () => [L(3800, 1400, 1.1, 1, { an: 0.08, halten: 0.35, flattern: 0.4 }), ...reihe(10, () => T(zuf(500, 900), zuf(1000, 1800), 0.05, 0.25, { t: zuf(0.1, 0.9), an: 0.004 }))]],
  lautsprecher: [1, 0.35, () => reihe(4, (k) => T(105, 42, 0.2, 1.3, { t: k * 0.21, an: 0.002, ober: [1, 0.35, 0.12] }))],
  mixer: [0.55, 0.25, () => [T(110, 330, 1, 0.7, { an: 0.08, halten: 0.55, zittern: 0.02, hz: 24, ober: [1, 0.55, 0.4, 0.3, 0.2, 0.1] }), L(700, 1900, 1, 0.5, { typ: 'band', q: 1.2, an: 0.08, halten: 0.5 })]],
  walkie: [0.5, 0.15, () => [L(2300, 2100, 0.12, 0.8, { typ: 'band', q: 1.6 }), ...[988, 740, 988].map((f, k) => T(f, f, 0.12, 0.5, { t: 0.1 + k * 0.13, halten: 0.06, ober: [1, 0.2, 0.15] })), L(2300, 1900, 0.1, 0.8, { typ: 'band', q: 1.6, t: 0.5 })]],
  schock: [0.65, 0.35, () => [L(700, 2400, 0.9, 1, { typ: 'band', q: 1, an: 0.12, halten: 0.25, flattern: 0.4 }), T(200, 340, 0.8, 0.35, { an: 0.1, zittern: 0.05, hz: 8, ober: [1, 0.4, 0.2] })]],
  prall: [0.5, 0.25, () => [T(210, 110, 0.08, 0.9), L(800, 250, 0.06, 0.6)]],
  prallHolz: [0.5, 0.3, () => [K('holz', zuf(330, 390), 0.1, 0.9)]],
  prallFlummi: [0.55, 0.35, () => [T(260, 560, 0.09, 0.9, { an: 0.003, ober: [1, 0.25] })]],
  warnung: [0.42, 0.1, () => [K('stab', 880, 0.12, 0.9, 0, 0.15), K('stab', 1175, 0.1, 0.4, 0, 0.05)]],
  // Rennen und Menü
  zaehlen: [0.75, 0.35, () => [K('stab', 392, 0.5, 0.9, 0, 0.2), K('holz', 784, 0.1, 0.4), T(98, 82, 0.2, 0.5)]],
  los: [0.95, 0.45, () => [...[523, 659, 784, 1047].map((f) => K('stab', f, 0.9, 0.5, 0, 0.15)), K('glocke', 2093, 0.9, 0.18), T(110, 60, 0.25, 0.8), L(5000, 2500, 0.25, 0.35, { typ: 'hoch' })]],
  runde: [0.6, 0.35, () => [[784, 0], [1047, 0.09]].map(([f, t]) => K('stab', f, 0.5, 0.8, t, 0.12))],
  letzte: [0.7, 0.4, () => [[784, 0], [784, 0.1], [784, 0.2], [1175, 0.32]].map(([f, t]) => K('glocke', f, 0.5, 0.7, t, 0.1))],
  ziel: [0.8, 0.45, () => [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32], [784, 0.44], [1047, 0.56]].flatMap(([f, t]) => [K('stab', f, 0.7, 0.6, t, 0.12), K('glocke', f * 2, 0.5, 0.12, t, 0.02)])],
  klick: [0.32, 0.12, () => [K('holz', zuf(640, 680), 0.045, 1, 0, 0.3)]],
  ok: [0.45, 0.2, () => [K('stab', 659, 0.18, 0.8, 0, 0.15), K('stab', 988, 0.26, 0.8, 0.065, 0.12)]],
  zu: [0.4, 0.15, () => [K('stab', 587, 0.14, 0.8, 0, 0.15), K('stab', 440, 0.2, 0.7, 0.065, 0.12)]],
  klatscher: [0.22, 0.4, () => [L(zuf(1100, 1900), 900, 0.05, 1, { typ: 'band', q: 1.1, an: 0.001 })]],
};
