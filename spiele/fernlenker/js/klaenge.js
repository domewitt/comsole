// Klangwerkstatt: Alle Geräusche werden beim Start aus fünf Bausteinen berechnet und danach nur noch abgespielt.
//   K = angeschlagenes Ding (Holz, Glas, Blech, Plastik: jedes Material hat seine Obertöne und seine Ausklingzeit)
//   L = Luft (gefiltertes Rauschen: Zischen, Rascheln, Reifen, Aufprall)
//   T = Ton mit Tonhöhenverlauf (Pfeifen, Plopp, Quietschente)
//   F = schwingt gegeneinander (Frequenzmodulation: Strom, Funk, Schleifgeräusche, Hupen)
//   G = Körner (viele winzige Splitter: Kies, Krachen, Scherben, Regen)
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

export const F = (von, bis, dauer, a = 1, { t = 0, an = 0.004, mal = 1.41, tief = 3, tiefBis = tief, halten = 0, zittern = 0, hz = 6 } = {}) => ({ art: 'F', von, bis, dauer, a, t, an, mal, tief, tiefBis, halten, zittern, hz });
export const G = (von, bis, dauer, a = 1, { t = 0, zahl = 40, korn = 0.006, q = 4, ab = 2 } = {}) => ({ art: 'G', von, bis, dauer, a, t, zahl, korn, q, ab }); // ab: wie schnell es dünner wird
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
  } else if (s.art === 'F') {
    let p = 0, m = zuf(0, 1); const u = Math.log(s.bis / s.von);
    for (let i = 0; i < n; i++) { const t = i / sr, f = s.von * Math.exp((u * i) / n) * streu * (1 + s.zittern * Math.sin(TAU * s.hz * t)), tief = s.tief + ((s.tiefBis - s.tief) * i) / n; p += f / sr; m += (f * s.mal) / sr; aus[n0 + i] += Math.sin(TAU * p + tief * Math.sin(TAU * m)) * s.a * huelle(t, s.dauer, s.an, s.halten) * Math.min(1, (n - i) / ende); }
  } else if (s.art === 'G') {
    for (let k = 0; k < s.zahl; k++) { const o = n0 + Math.floor((Math.random() ** s.ab) * (n - 8)), f = zuf(s.von, s.bis) * streu, l = Math.floor(sr * s.korn * zuf(0.6, 2)), a = s.a * zuf(0.25, 1) * (1 - 0.6 * (o - n0) / n), w = (TAU * Math.min(f, sr * 0.42)) / sr, r = Math.exp(-w / (2 * s.q)), c = 2 * r * Math.cos(w), r2 = r * r; let y1 = 0, y2 = 0; for (let i = 0; i < l && o + i < aus.length; i++) { const x = i < 14 ? (Math.random() * 2 - 1) * 0.6 : 0, y = x + c * y1 - r2 * y2; y2 = y1; y1 = y; aus[o + i] += y * a * Math.min(1, (l - i) / 40); } }
  } else {
    let p = zuf(0, 1); const u = Math.log(s.bis / s.von);
    for (let i = 0; i < n; i++) { const t = i / sr, f = s.von * Math.exp((u * i) / n) * streu * (1 + s.zittern * Math.sin(TAU * s.hz * t)); p += f / sr; let y = 0; for (let k = 0; k < s.ober.length; k++) if (s.ober[k]) y += s.ober[k] * Math.sin(TAU * p * (k + 1)); aus[n0 + i] += y * s.a * huelle(t, s.dauer, s.an, s.halten) * Math.min(1, (n - i) / ende); }
  }
}
// druck: wie hart das Ganze am Ende verdichtet und angezerrt wird (1 = gar nicht extra, 3 = es kracht)
export function rendern(ctx, schichten, streu = 1, druck = 1) {
  const sr = ctx.sampleRate, d = Math.max(...schichten.map((s) => s.t + s.dauer)), buf = ctx.createBuffer(1, Math.ceil(d * sr) + 8, sr), x = buf.getChannelData(0);
  for (const s of schichten) schicht(x, sr, s, streu);
  let m = 1e-6; for (let i = 0; i < x.length; i++) { x[i] = Math.tanh(x[i] * 0.9 * druck); m = Math.max(m, Math.abs(x[i])); } for (let i = 0; i < x.length; i++) x[i] *= 0.89 / m;
  return buf;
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

// ---------- Die Klänge: [Lautstärke, Hallanteil, Schichten, Druck] ----------
const reihe = (n, f) => Array.from({ length: n }, (_, k) => f(k));
// Ein Schlag mit Gewicht: tiefer Körper, Druckluft, Kontakt. Grundlage für alles, was rummst
const wumms = (tief, a = 1, t = 0) => [T(tief * 3.2, tief, 0.22, a * 1.2, { t, an: 0.001, ober: [1, 0.35, 0.12] }), L(1800, 120, 0.13, a * 1.1, { t, an: 0.001 })];
const scheppern = (n, von, bis, ab, dauer, a = 0.25) => reihe(n, () => K('plastik', zuf(von, bis), zuf(0.03, 0.07), a * zuf(0.5, 1.2), ab + zuf(0, dauer), 0.5));
const perlen = (n, von, bis, ab, dauer, a = 0.25) => reihe(n, () => T(zuf(von, bis), zuf(von, bis) * 2, 0.05, a, { t: ab + zuf(0, dauer), an: 0.004 }));
export const KLAENGE = {
  // ----- Fahren -----
  stoss: [0.5, 0.2, () => [K('plastik', zuf(330, 420), 0.1, 0.9, 0, 0.6), T(170, 90, 0.08, 0.8, { an: 0.001 }), L(1400, 260, 0.07, 0.9), ...scheppern(2, 800, 1500, 0.02, 0.05, 0.25)], 1.4],
  stossHart: [0.85, 0.35, () => [...wumms(58), K('plastik', zuf(210, 260), 0.2, 1, 0, 0.8), K('plastik', zuf(560, 720), 0.12, 0.6, 0.008), G(900, 4200, 0.22, 0.7, { zahl: 30, ab: 2.4 }), ...scheppern(6, 700, 2000, 0.05, 0.22)], 2],
  bandeHolz: [0.6, 0.3, () => [K('holz', zuf(190, 240), 0.2, 1, 0, 0.6), K('holz', zuf(420, 520), 0.12, 0.6, 0.012), G(1200, 3400, 0.12, 0.35, { zahl: 12 })], 1.5],
  bandeBuch: [0.6, 0.12, () => [T(140, 62, 0.13, 1, { an: 0.001 }), L(750, 180, 0.12, 1.2), L(2600, 1200, 0.16, 0.35, { typ: 'band', q: 0.8, t: 0.02, flattern: 0.8 })], 1.4],
  bandeBlech: [0.55, 0.45, () => [K('blech', zuf(330, 400), 0.55, 0.9, 0, 0.7), K('blech', zuf(720, 900), 0.3, 0.5, 0.01), T(150, 80, 0.08, 0.7)], 1.4],
  bandePlastik: [0.6, 0.25, () => [...reihe(5, (k) => K('plastik', zuf(520, 1150), 0.07, 0.9 - k * 0.12, k * zuf(0.012, 0.035), 0.6)), T(180, 90, 0.07, 0.6)], 1.5],
  bandeWeich: [0.6, 0.12, () => [L(520, 110, 0.18, 1.3, { an: 0.004 }), T(120, 55, 0.14, 0.9), L(2200, 900, 0.2, 0.18, { typ: 'band', t: 0.02 })], 1.2],
  // Auto gegen Auto: Karosserie auf Karosserie, dann scheppert alles, was lose ist
  rammen: [0.85, 0.3, () => [...wumms(66, 0.9), K('plastik', zuf(260, 330), 0.16, 1, 0, 1), K('plastik', zuf(470, 600), 0.12, 0.7, 0.006, 0.6), F(210, 120, 0.14, 0.6, { mal: 1.73, tief: 5, tiefBis: 0.5 }), G(1200, 5200, 0.2, 0.8, { zahl: 34, ab: 2 }), ...scheppern(7, 800, 2300, 0.05, 0.26, 0.28)], 2.2],
  rammenHart: [1.05, 0.45, () => [...wumms(44, 1.3), L(5000, 160, 0.3, 1.5, { an: 0.001 }), K('blech', zuf(170, 210), 0.5, 0.8, 0.003, 1), K('plastik', zuf(200, 250), 0.22, 1.1, 0, 1), F(160, 70, 0.3, 0.8, { mal: 1.47, tief: 7, tiefBis: 1 }), G(900, 6500, 0.55, 1, { zahl: 90, ab: 2.2, korn: 0.008 }), ...scheppern(14, 500, 2400, 0.1, 0.55, 0.35), K('blech', zuf(900, 1200), 0.3, 0.3, zuf(0.25, 0.4))], 3],
  hupe: [0.4, 0.3, () => [T(415, 408, 0.13, 0.7, { an: 0.008, halten: 0.09, ober: [1, 0.8, 0.65, 0.5, 0.35, 0.2] }), T(523, 516, 0.13, 0.6, { an: 0.008, halten: 0.09, ober: [1, 0.8, 0.6, 0.4, 0.2] }), T(415, 405, 0.24, 0.7, { t: 0.18, an: 0.008, halten: 0.18, ober: [1, 0.8, 0.65, 0.5, 0.35, 0.2] }), T(523, 512, 0.24, 0.6, { t: 0.18, an: 0.008, halten: 0.18, ober: [1, 0.8, 0.6, 0.4, 0.2] })], 1.6],
  vorbei: [0.6, 0.2, () => [L(500, 2400, 0.22, 0.8, { typ: 'band', q: 1.1, an: 0.17 }), L(2400, 380, 0.4, 1, { typ: 'band', q: 1.1, t: 0.2, an: 0.02 }), T(330, 190, 0.5, 0.25, { an: 0.2, ober: [1, 0.6, 0.4, 0.25] })]],
  landung: [0.75, 0.3, () => [...wumms(48), K('plastik', zuf(240, 300), 0.12, 0.6, 0.012, 0.6), F(95, 60, 0.12, 0.5, { mal: 2.7, tief: 3 }), ...scheppern(6, 400, 1300, 0.04, 0.16, 0.3), T(260, 420, 0.09, 0.22, { t: 0.07, ober: [1, 0.4, 0.3] }), T(400, 250, 0.1, 0.16, { t: 0.15, ober: [1, 0.4, 0.3] })], 1.9],
  absprung: [0.4, 0.2, () => [L(500, 2600, 0.42, 1, { typ: 'band', q: 0.9, an: 0.12 }), T(210, 330, 0.12, 0.25, { ober: [1, 0.5, 0.3] })]],
  schalten: [0.36, 0.1, () => [K('plastik', zuf(700, 820), 0.035, 0.8, 0, 0.8), L(3800, 900, 0.11, 0.9, { typ: 'band', q: 1.1, t: 0.012, an: 0.004 }), T(190, 95, 0.05, 0.7)], 1.6],
  runter: [0.26, 0.1, () => [K('plastik', zuf(520, 620), 0.04, 0.8, 0, 0.6), T(150, 210, 0.07, 0.5, { ober: [1, 0.5, 0.3] })], 1.4],
  patsch: [0.5, 0.4, () => [L(2200, 180, 0.075, 1.6, { an: 0.0008 }), T(240, 75, 0.06, 1.1, { an: 0.0008, ober: [1, 0.5, 0.2] }), G(1500, 4500, 0.05, 0.5, { zahl: 6 })], 2.6],
  bremsen: [0.34, 0.2, () => [F(1650, 1280, 0.3, 0.5, { mal: 1.007, tief: 0.8, an: 0.05, halten: 0.12, zittern: 0.012, hz: 27 }), L(2300, 1200, 0.32, 0.8, { typ: 'band', q: 1.3, an: 0.03, halten: 0.1 })]],
  // Drift lädt den Turbo auf: drei Stufen, jede höher und voller (dieselben Stufen wie die Farben der Funken)
  ladung1: [0.42, 0.2, () => [F(392, 784, 0.2, 0.7, { mal: 2, tief: 1.4, tiefBis: 0.2, an: 0.01 }), K('glocke', 1175, 0.4, 0.5, 0.05, 0.05), G(3500, 8000, 0.22, 0.3, { zahl: 16, ab: 1 })]],
  ladung2: [0.5, 0.25, () => [F(494, 988, 0.22, 0.8, { mal: 2, tief: 2, tiefBis: 0.3, an: 0.01 }), K('glocke', 1480, 0.5, 0.5, 0.05, 0.05), K('glocke', 1865, 0.45, 0.35, 0.09, 0.05), G(3500, 9000, 0.3, 0.45, { zahl: 28, ab: 1 })]],
  ladung3: [0.6, 0.35, () => [F(622, 1244, 0.26, 0.9, { mal: 2, tief: 2.6, tiefBis: 0.4, an: 0.01 }), ...[1865, 2349, 2794].map((f, k) => K('glocke', f, 0.7, 0.45, 0.05 + k * 0.045, 0.05)), G(3000, 9500, 0.45, 0.6, { zahl: 50, ab: 1 }), T(98, 98, 0.3, 0.5, { an: 0.02 })]],
  driftWeg: [0.4, 0.2, () => [F(620, 140, 0.32, 0.8, { mal: 1.5, tief: 2.5, tiefBis: 0.5 }), L(1800, 300, 0.3, 0.7, { typ: 'band', q: 1.2 })], 1.3],
  driftTurbo: [0.75, 0.3, () => [L(900, 5200, 0.6, 1.2, { typ: 'band', q: 1, an: 0.02, halten: 0.1 }), ...wumms(60, 0.7), F(220, 880, 0.35, 0.6, { mal: 1.005, tief: 2, tiefBis: 0.6, an: 0.01 }), G(2500, 7000, 0.4, 0.4, { zahl: 26, ab: 1.4 })], 1.6],
  turbo: [0.85, 0.3, () => [L(260, 3800, 0.4, 1.4, { typ: 'band', q: 0.9, an: 0.02 }), L(4200, 900, 0.7, 1, { typ: 'band', q: 0.7, t: 0.16, an: 0.03, halten: 0.15, flattern: 0.3 }), ...wumms(46, 1), F(130, 640, 0.5, 0.6, { mal: 1.01, tief: 3, tiefBis: 1, an: 0.02 })], 1.8],
  turboStark: [1, 0.4, () => [L(220, 5200, 0.45, 1.5, { typ: 'band', q: 0.8, an: 0.02 }), L(5200, 700, 1.2, 1.2, { typ: 'band', q: 0.6, t: 0.2, an: 0.03, halten: 0.4, flattern: 0.4 }), ...wumms(38, 1.4), T(60, 42, 0.8, 0.8, { t: 0.05, an: 0.02 }), F(110, 990, 0.7, 0.7, { mal: 1.01, tief: 4, tiefBis: 1, an: 0.02 }), ...[784, 988, 1319, 1568].map((f, k) => K('glocke', f, 0.6, 0.35, 0.08 + k * 0.06, 0.05))], 2.2],
  dreher: [0.75, 0.3, () => [F(1050, 420, 0.75, 0.55, { mal: 1.012, tief: 1.6, an: 0.03, halten: 0.2, zittern: 0.09, hz: 8 }), F(1420, 610, 0.7, 0.35, { mal: 1.02, tief: 1.2, an: 0.04, halten: 0.15, zittern: 0.07, hz: 9.5 }), L(2100, 700, 0.75, 1, { typ: 'band', q: 1.4, an: 0.03, halten: 0.2, flattern: 0.7 }), ...scheppern(5, 600, 1500, 0.1, 0.5, 0.25)], 1.5],
  // ----- Kisten und Gegenstände -----
  kiste: [0.7, 0.35, () => [...wumms(95, 0.6), L(3200, 700, 0.12, 0.8), K('holz', 430, 0.09, 0.7, 0, 0.5), G(800, 2600, 0.18, 0.5, { zahl: 16 }), ...[784, 1047, 1319, 1568].map((f, k) => K('stab', f, 0.4, 0.7, 0.07 + k * 0.05, 0.15)), G(5000, 9500, 0.4, 0.25, { t: 0.12, zahl: 24, ab: 1 })], 1.3],
  schild: [0.65, 0.5, () => [F(180, 540, 0.4, 0.7, { mal: 1.5, tief: 2.2, tiefBis: 0.4, an: 0.03 }), L(500, 3800, 0.35, 0.7, { typ: 'band', q: 1.4, an: 0.08 }), ...[523, 784, 1047, 1568].map((f, k) => K('glas', f, 0.9, 0.5, 0.06 + k * 0.05, 0.06)), T(131, 131, 0.7, 0.35, { t: 0.1, an: 0.08, halten: 0.2, ober: [1, 0.5, 0.3] })]],
  halten: [0.45, 0.15, () => [K('holz', 620, 0.06, 0.8, 0, 0.5), K('holz', 830, 0.07, 0.7, 0.065, 0.4), L(1200, 2600, 0.12, 0.4, { typ: 'band', q: 2, an: 0.04 })]],
  nichts: [0.45, 0.1, () => [F(196, 185, 0.09, 0.7, { mal: 1, tief: 1.5, halten: 0.05 }), F(156, 147, 0.14, 0.7, { t: 0.12, mal: 1, tief: 1.5, halten: 0.08 })]],
  abgewehrt: [0.85, 0.45, () => [...wumms(80, 0.8), K('glas', 940, 0.7, 0.9, 0, 0.6), K('glas', 705, 0.8, 0.7, 0.02, 0.2), F(1400, 300, 0.25, 0.5, { mal: 1.4, tief: 4, tiefBis: 0 }), G(2500, 7500, 0.4, 0.6, { zahl: 34, ab: 1.6 })], 1.6],
  zurueck: [0.8, 0.4, () => [...wumms(90, 0.6), F(300, 1500, 0.22, 0.7, { mal: 2, tief: 2, tiefBis: 0.4 }), ...[784, 1047, 1319, 1568, 2093].map((f, k) => K('stab', f, 0.45, 0.6, 0.05 + k * 0.045, 0.15)), L(900, 4500, 0.3, 0.8, { typ: 'band', q: 1.4, an: 0.05 })], 1.3],
  volltreffer: [0.55, 0.3, () => [K('glocke', 1319, 0.5, 0.8, 0, 0.1), K('glocke', 1976, 0.7, 0.8, 0.075, 0.1), K('stab', 659, 0.25, 0.6, 0, 0.2), K('stab', 988, 0.3, 0.6, 0.075, 0.2)]],
  blase: [0.6, 0.4, () => [T(170, 620, 0.7, 0.9, { an: 0.08, halten: 0.2, zittern: 0.06, hz: 9, ober: [1, 0.12] }), T(340, 1240, 0.6, 0.25, { an: 0.1, zittern: 0.05, hz: 11 }), L(600, 2600, 0.6, 0.35, { typ: 'band', q: 2, an: 0.12 }), ...perlen(8, 500, 1000, 0.1, 0.6)]],
  plop: [0.75, 0.35, () => [T(320, 1350, 0.07, 1.2, { an: 0.001, ober: [1, 0.15] }), L(4500, 1200, 0.05, 0.8, { an: 0.0008 }), ...perlen(9, 700, 1500, 0.04, 0.35, 0.22)], 1.3],
  ente: [0.7, 0.3, () => [T(680, 1240, 0.13, 0.8, { an: 0.012, halten: 0.05, zittern: 0.03, hz: 30, ober: [1, 0.8, 0.6, 0.45, 0.3, 0.2] }), T(1180, 640, 0.18, 0.8, { t: 0.15, an: 0.012, halten: 0.05, zittern: 0.03, hz: 26, ober: [1, 0.8, 0.6, 0.45, 0.3, 0.2] }), L(2900, 1900, 0.32, 0.25, { typ: 'band', q: 1.5, an: 0.02 })], 1.5],
  dumpf: [0.8, 0.2, () => [...wumms(52, 0.9), L(650, 110, 0.26, 1.3), L(2600, 1500, 0.35, 0.18, { typ: 'band', t: 0.05, an: 0.05, flattern: 0.6 })], 1.5],
  klirr: [0.7, 0.45, () => [L(6500, 2400, 0.06, 0.9, { typ: 'hoch' }), ...wumms(110, 0.5), ...reihe(12, () => K('glas', zuf(1300, 3900), zuf(0.12, 0.45), zuf(0.2, 0.5), zuf(0, 0.3) ** 1.6, 0.15)), G(3000, 8500, 0.5, 0.5, { zahl: 50, ab: 1.8 })], 1.3],
  knall: [1.15, 0.6, () => [L(7000, 90, 0.5, 2.4, { an: 0.0008 }), T(190, 30, 0.6, 2, { an: 0.001, ober: [1, 0.4, 0.15] }), L(420, 70, 1.3, 1.2, { t: 0.04, an: 0.03, flattern: 0.9 }), F(140, 45, 0.3, 0.9, { mal: 1.37, tief: 8, tiefBis: 1 }), G(700, 5500, 0.95, 0.8, { t: 0.06, zahl: 80, ab: 1.7, korn: 0.008 }), ...scheppern(9, 400, 1700, 0.2, 0.75, 0.3)], 3],
  platsch: [0.75, 0.35, () => [L(2600, 380, 0.3, 1.4, { typ: 'band', q: 0.8, an: 0.002 }), T(260, 80, 0.14, 0.9, { an: 0.001 }), L(5500, 2600, 0.4, 0.4, { typ: 'band', q: 0.8, t: 0.04, an: 0.04, flattern: 0.7 }), ...perlen(12, 450, 1100, 0.04, 0.4, 0.28)], 1.4],
  gestoert: [0.6, 0.2, () => [...reihe(8, (k) => F(zuf(300, 2400), zuf(200, 1800), 0.06, zuf(0.4, 0.9), { mal: zuf(0.7, 3.3), tief: zuf(3, 8), t: k * zuf(0.055, 0.085) })), L(2400, 1700, 0.6, 0.5, { typ: 'band', q: 1.2, halten: 0.3, flattern: 1 }), T(620, 110, 0.6, 0.35, { ober: [1, 0.6, 0.4, 0.2] })], 1.8],
  pfanne: [1.1, 0.6, () => [...wumms(75, 1.1), L(2600, 500, 0.06, 1.2), K('blech', zuf(300, 325), 2, 1.1, 0.002, 0.8), K('glocke', zuf(610, 640), 1.6, 0.6, 0.004)], 1.8],
  schwung: [0.6, 0.2, () => [L(380, 2600, 0.24, 1.2, { typ: 'band', q: 1.2, an: 0.13 }), T(120, 260, 0.2, 0.25, { an: 0.1 })]],
  spulen: [0.65, 0.3, () => [...reihe(16, (k) => F(1900 - k * 85, 1500 - k * 60, 0.045, 0.6, { mal: 0.5, tief: 2.5, t: k * 0.042 })), L(3600, 700, 0.75, 0.6, { typ: 'band', q: 1.6, an: 0.05, flattern: 0.8 }), K('plastik', 380, 0.07, 0.9, 0.72, 0.8)], 1.4],
  seil: [0.7, 0.25, () => [L(700, 4200, 0.22, 1, { typ: 'band', q: 1.4, an: 0.08 }), ...reihe(5, (k) => K('holz', 900 + k * 60, 0.03, 0.35, k * 0.035)), K('blech', 1050, 0.25, 0.8, 0.2, 0.7), T(110, 165, 0.25, 0.6, { t: 0.2, ober: [1, 0.6, 0.4, 0.25] })], 1.4],
  reisst: [0.8, 0.3, () => [T(160, 820, 0.09, 0.9, { ober: [1, 0.6, 0.4, 0.3, 0.2] }), L(6000, 900, 0.12, 1.4, { t: 0.07, an: 0.0008 }), T(300, 95, 0.12, 0.8, { t: 0.07, an: 0.001 }), L(900, 3600, 0.3, 0.7, { t: 0.1, typ: 'band', q: 1.2, an: 0.03 })], 1.9],
  weg: [0.5, 0.2, () => [L(2200, 500, 0.2, 1, { typ: 'band', q: 1.2, an: 0.03 }), K('holz', 300, 0.08, 0.7, 0.16, 0.5), K('holz', 410, 0.05, 0.4, 0.24, 0.5)]],
  // Getroffen: kurzer, harter Schlag, dazu kommt das Ding selbst und der Dreher
  treffer: [1, 0.4, () => [...wumms(50, 1.3), K('plastik', zuf(230, 290), 0.2, 1, 0, 1), F(320, 90, 0.22, 0.8, { mal: 1.6, tief: 6, tiefBis: 0.5 }), G(900, 5500, 0.35, 0.8, { zahl: 46, ab: 2 }), ...scheppern(7, 600, 1900, 0.06, 0.3, 0.3)], 2.6],
  spitzenTreffer: [1.15, 0.6, () => [L(8000, 80, 0.8, 2.4, { an: 0.0008 }), T(240, 27, 0.9, 2.2, { an: 0.001, ober: [1, 0.4, 0.2] }), F(900, 60, 0.6, 1, { mal: 1.37, tief: 9, tiefBis: 1 }), G(600, 6000, 1.1, 0.9, { t: 0.05, zahl: 110, ab: 1.6 }), ...[196, 185, 175].map((f, k) => T(f, f * 0.97, 0.22, 0.6, { t: 0.32 + k * 0.17, an: 0.01, halten: 0.08, ober: [1, 0.8, 0.6, 0.5, 0.3, 0.2] }))], 3],
  // ----- Abwurf: jedes Ding klingt nach sich selbst -----
  wurf: [0.6, 0.2, () => [L(420, 2600, 0.2, 1.3, { typ: 'band', q: 1.1, an: 0.05 }), T(150, 330, 0.1, 0.7, { an: 0.003 }), K('holz', 260, 0.06, 0.5, 0, 0.5)], 1.3],
  hummel: [0.65, 0.2, () => [T(120, 215, 0.35, 0.9, { an: 0.02, halten: 0.15, zittern: 0.06, hz: 14, ober: [1, 0.8, 0.6, 0.4, 0.3, 0.2] }), T(215, 190, 0.8, 0.7, { t: 0.3, an: 0.03, halten: 0.3, zittern: 0.05, hz: 12, ober: [1, 0.8, 0.6, 0.4, 0.3, 0.2] }), L(700, 2200, 0.2, 0.6, { typ: 'band', q: 1.2, an: 0.05 })], 1.4],
  dartpfeil: [0.75, 0.25, () => [T(520, 170, 0.06, 0.9, { an: 0.001 }), K('holz', 900, 0.04, 0.6, 0, 0.7), L(1400, 6500, 0.16, 1.2, { typ: 'band', q: 1.8, an: 0.03 }), T(2300, 1500, 0.4, 0.12, { t: 0.08, an: 0.05, zittern: 0.04, hz: 38 }), L(5200, 2400, 0.35, 0.5, { typ: 'band', q: 2.5, t: 0.12 })], 1.3],
  korken: [1, 0.5, () => [T(290, 1500, 0.05, 1.4, { an: 0.0008, ober: [1, 0.3] }), ...wumms(95, 1), L(5500, 400, 0.09, 1.6, { an: 0.0008 }), L(6500, 4200, 0.8, 0.45, { typ: 'hoch', t: 0.05, an: 0.03, halten: 0.2, flattern: 0.7 }), ...perlen(10, 900, 1700, 0.08, 0.6, 0.16)], 1.9],
  spielrakete: [0.95, 0.4, () => [G(1500, 5000, 0.18, 0.8, { zahl: 22, ab: 0.8 }), L(500, 5200, 0.3, 1.3, { typ: 'band', q: 0.8, t: 0.1, an: 0.03 }), L(3200, 500, 1.1, 1.6, { t: 0.18, an: 0.02, halten: 0.3, flattern: 0.6 }), T(380, 1700, 0.9, 0.35, { t: 0.15, an: 0.05, zittern: 0.02, hz: 18, ober: [1, 0.3, 0.1] }), T(95, 60, 0.7, 0.8, { t: 0.14, an: 0.02 })], 2.2],
  schneckenhaus: [0.75, 0.3, () => [T(190, 95, 0.1, 0.9), K('holz', 340, 0.16, 1, 0, 0.6), K('holz', 610, 0.1, 0.5, 0.01), ...reihe(9, (k) => K('holz', 420 + (k % 3) * 45, 0.05, 0.5 - k * 0.045, 0.1 + k * 0.05, 0.6)), L(400, 1500, 0.2, 0.6, { typ: 'band', an: 0.06 })], 1.4],
  wolle: [0.65, 0.15, () => [L(420, 1300, 0.16, 1, { typ: 'band', an: 0.06 }), T(150, 85, 0.12, 0.8), L(1000, 260, 0.4, 0.9, { an: 0.05, flattern: 0.8 })]],
  apfel: [0.75, 0.2, () => [T(230, 90, 0.12, 1.1), L(500, 1900, 0.16, 0.8, { typ: 'band', an: 0.05 }), K('holz', 210, 0.09, 0.7, 0, 0.6), G(1200, 3000, 0.1, 0.4, { zahl: 9 }), ...reihe(4, (k) => T(150, 95, 0.05, 0.4 - k * 0.07, { t: 0.16 + k * 0.07 }))], 1.4],
  flummi: [0.8, 0.4, () => [L(500, 2000, 0.12, 0.6, { typ: 'band', an: 0.04 }), ...reihe(5, (k) => T(190 + k * 45, 620 + k * 130, 0.1, 1 - k * 0.17, { t: k * (0.13 - k * 0.012), an: 0.002, zittern: 0.05, hz: 34, ober: [1, 0.4, 0.15] }))], 1.3],
  badekugel: [0.7, 0.3, () => [T(210, 80, 0.14, 1), L(500, 1800, 0.15, 0.7, { typ: 'band', an: 0.05 }), L(8000, 5000, 1.1, 0.5, { typ: 'hoch', t: 0.06, an: 0.05, halten: 0.35, flattern: 1 }), G(3500, 9000, 1, 0.35, { t: 0.08, zahl: 60, ab: 1 }), ...perlen(7, 600, 1200, 0.1, 0.7, 0.2)]],
  katze: [0.7, 0.4, () => [L(3200, 5200, 0.22, 0.7, { typ: 'band', q: 1, an: 0.05 }), T(430, 820, 0.2, 0.7, { t: 0.12, an: 0.04, halten: 0.08, zittern: 0.025, hz: 24, ober: [1, 0.8, 0.7, 0.45, 0.3, 0.15] }), T(820, 390, 0.5, 0.75, { t: 0.29, an: 0.03, halten: 0.12, zittern: 0.03, hz: 9, ober: [1, 0.85, 0.65, 0.4, 0.25, 0.12] })], 1.7],
  maulwurf: [0.9, 0.2, () => [...reihe(9, (k) => L(zuf(480, 850), 100, 0.14, zuf(0.8, 1.3), { t: k * 0.085, an: 0.008 })), G(700, 2600, 0.85, 0.9, { zahl: 70, ab: 1, korn: 0.01 }), T(75, 48, 0.8, 0.8, { an: 0.05, halten: 0.3, zittern: 0.2, hz: 12 }), T(620, 900, 0.09, 0.3, { t: 0.7, ober: [1, 0.6, 0.3] })], 1.9],
  kochloeffel: [0.8, 0.3, () => [L(400, 2400, 0.22, 0.9, { typ: 'band', an: 0.08 }), ...reihe(9, (k) => K('holz', 440 + (k % 2) * 150 + k * 22, 0.09, 1 - k * 0.07, k * 0.062, 0.6)), T(140, 260, 0.5, 0.4, { an: 0.1, zittern: 0.1, hz: 16 })], 1.5],
  flieger: [0.7, 0.3, () => [L(5000, 2400, 0.06, 0.8, { typ: 'band' }), L(600, 3600, 1, 1.3, { typ: 'band', q: 1.2, an: 0.2, halten: 0.3, flattern: 0.7 }), T(700, 1250, 0.9, 0.16, { an: 0.2, zittern: 0.03, hz: 7 })]],
  zahnbuerste: [0.65, 0.2, () => [K('plastik', 900, 0.03, 0.6, 0, 0.8), T(150, 262, 0.25, 0.8, { an: 0.02, halten: 0.1, ober: [1, 0.8, 0.7, 0.5, 0.35, 0.2] }), T(262, 255, 0.9, 0.8, { t: 0.2, an: 0.03, halten: 0.6, zittern: 0.04, hz: 33, ober: [1, 0.8, 0.7, 0.5, 0.35, 0.2] }), L(3200, 3500, 1, 0.25, { typ: 'band', q: 1.5, halten: 0.6, flattern: 0.6 })], 1.7],
  sprenger: [0.7, 0.25, () => [T(210, 75, 0.12, 1), K('blech', 780, 0.14, 0.6, 0, 0.7), ...reihe(7, (k) => L(6500, 2600, 0.085, 1.1, { typ: 'band', q: 0.8, t: 0.08 + k * 0.095, an: 0.004 }))], 1.4],
  murmelsack: [0.75, 0.4, () => [L(1600, 500, 0.2, 0.7), ...reihe(28, (k) => K('glas', zuf(1300, 3300), zuf(0.05, 0.16), zuf(0.2, 0.6), 0.05 + k * 0.03 + zuf(0, 0.03), 0.4)), ...reihe(8, (k) => K('holz', zuf(300, 520), 0.05, 0.35, 0.1 + k * 0.09))], 1.3],
  zwerg: [0.65, 0.35, () => [K('glas', 640, 0.16, 0.8, 0, 0.6), K('holz', 410, 0.1, 0.8, 0.01, 0.6), T(150, 80, 0.09, 0.8), T(330, 392, 0.09, 0.35, { t: 0.12, halten: 0.04, ober: [1, 0.7, 0.4, 0.2] }), T(494, 440, 0.13, 0.35, { t: 0.22, halten: 0.05, ober: [1, 0.7, 0.4, 0.2] })], 1.3],
  zwecke: [0.6, 0.35, () => [...reihe(11, () => K('blech', zuf(2100, 3900), zuf(0.06, 0.16), 0.5, zuf(0, 0.32), 0.4)), L(900, 2400, 0.12, 0.5, { typ: 'band' })]],
  baustein: [0.7, 0.3, () => [T(190, 100, 0.07, 0.7), ...reihe(7, (k) => K('plastik', zuf(600, 1250), 0.06, 0.95 - k * 0.11, k * zuf(0.04, 0.065), 0.7))], 1.5],
  schlauch: [0.75, 0.25, () => [K('blech', 620, 0.1, 0.5, 0, 0.6), L(900, 6200, 0.16, 1.1, { typ: 'band', q: 0.8, an: 0.05 }), L(5200, 2300, 1.1, 1.4, { typ: 'band', q: 0.55, t: 0.1, an: 0.03, halten: 0.5, flattern: 0.5 }), L(500, 300, 1, 0.8, { t: 0.1, an: 0.03, halten: 0.4, flattern: 0.6 })], 1.5],
  batterie: [0.75, 0.3, () => [F(90, 1300, 0.5, 0.9, { mal: 1.01, tief: 3, tiefBis: 1.2, an: 0.02 }), ...reihe(10, () => F(zuf(1500, 5200), zuf(900, 3000), 0.025, 0.8, { mal: zuf(1.3, 4), tief: 6, t: zuf(0, 0.55) })), T(100, 100, 0.5, 0.5, { an: 0.01, halten: 0.3, ober: [1, 0.6, 0.5, 0.4, 0.3, 0.2] })], 1.9],
  espresso: [0.7, 0.3, () => [L(7000, 3800, 0.9, 1.2, { typ: 'band', q: 0.6, an: 0.02, halten: 0.4, flattern: 0.4 }), T(2100, 2450, 0.55, 0.2, { t: 0.1, an: 0.08, halten: 0.2, zittern: 0.015, hz: 19, ober: [1, 0.2] }), ...reihe(9, (k) => T(180, 420, 0.055, 0.6, { t: 0.05 + k * 0.075 })), L(300, 180, 0.8, 0.8, { an: 0.03, halten: 0.3, flattern: 1 })], 1.4],
  aufzieher: [0.7, 0.25, () => [...reihe(14, (k) => K('blech', 1500 + (k % 2) * 330 + k * 26, 0.035, 0.75, k * 0.036, 0.9)), T(200, 1500, 0.55, 0.4, { t: 0.42, an: 0.02, zittern: 0.06, hz: 30, ober: [1, 0.5, 0.3] }), K('blech', 900, 0.25, 0.6, 0.5, 0.6)], 1.5],
  brause: [0.7, 0.3, () => [T(300, 1100, 0.06, 1), L(7500, 5200, 1, 0.8, { typ: 'hoch', an: 0.02, halten: 0.45, flattern: 1 }), G(3000, 9500, 1, 0.4, { zahl: 80, ab: 1 }), ...perlen(16, 550, 1300, 0.03, 0.8, 0.28)]],
  // ----- Schockwellen -----
  giesskanne: [0.9, 0.4, () => [L(5200, 900, 1.3, 1.5, { an: 0.06, halten: 0.4, flattern: 0.5 }), ...wumms(55, 0.8), L(900, 250, 1.1, 0.9, { t: 0.1, an: 0.1, halten: 0.3, flattern: 0.8 }), ...perlen(18, 420, 1100, 0.1, 1, 0.26)], 1.6],
  lautsprecher: [1.2, 0.4, () => [...reihe(4, (k) => T(150, 38, 0.24, 1.6, { t: k * 0.21, an: 0.001, ober: [1, 0.5, 0.25, 0.1] })), ...reihe(4, (k) => L(3200, 600, 0.05, 0.9, { t: k * 0.21, an: 0.0008 })), F(55, 49, 0.85, 0.7, { mal: 2, tief: 2.5, halten: 0.6 }), ...reihe(3, (k) => K('blech', 1900, 0.05, 0.3, 0.105 + k * 0.21, 0.7))], 2.4],
  mixer: [0.85, 0.3, () => [T(70, 420, 0.35, 0.8, { an: 0.03, ober: [1, 0.8, 0.6, 0.5, 0.4, 0.3, 0.2] }), T(420, 405, 0.85, 0.8, { t: 0.3, an: 0.02, halten: 0.5, zittern: 0.02, hz: 31, ober: [1, 0.8, 0.6, 0.5, 0.4, 0.3, 0.2] }), L(1200, 2800, 1.1, 0.8, { typ: 'band', q: 0.8, an: 0.05, halten: 0.6, flattern: 0.6 }), G(700, 2600, 0.9, 0.7, { t: 0.15, zahl: 46, ab: 1 })], 2],
  walkie: [0.7, 0.2, () => [L(2500, 2200, 0.16, 1, { typ: 'band', q: 1.4, an: 0.002, halten: 0.1, flattern: 0.8 }), ...[988, 740, 1319, 988].map((f, k) => F(f, f, 0.12, 0.7, { t: 0.14 + k * 0.12, mal: 1, tief: 1.4, halten: 0.07 })), F(300, 2600, 0.35, 0.6, { t: 0.62, mal: 2.3, tief: 5 }), L(2500, 1900, 0.4, 1, { typ: 'band', q: 1.2, t: 0.62, halten: 0.2, flattern: 1 })], 1.8],
  schock: [0.85, 0.35, () => [T(90, 520, 0.4, 0.7, { an: 0.03, ober: [1, 0.7, 0.5, 0.35, 0.2] }), T(520, 480, 0.8, 0.6, { t: 0.36, an: 0.02, halten: 0.4, zittern: 0.015, hz: 40, ober: [1, 0.7, 0.5, 0.35, 0.2] }), L(700, 3200, 1.1, 1.6, { typ: 'band', q: 0.7, an: 0.12, halten: 0.5, flattern: 0.5 }), ...wumms(60, 0.6)], 1.7],
  welle: [0.6, 0.4, () => [F(70, 260, 0.6, 1, { mal: 1.01, tief: 2, an: 0.03 }), L(250, 2000, 0.6, 0.9, { typ: 'band', q: 1, an: 0.15 })], 1.4],
  prall: [0.65, 0.3, () => [T(260, 100, 0.09, 1.1, { an: 0.001 }), L(1600, 260, 0.07, 0.9), K('holz', 260, 0.07, 0.5, 0, 0.6)], 1.5],
  prallHolz: [0.7, 0.35, () => [K('holz', zuf(310, 390), 0.13, 1, 0, 0.8), K('holz', zuf(640, 780), 0.07, 0.4, 0.008), T(170, 90, 0.07, 0.7)], 1.6],
  prallFlummi: [0.75, 0.4, () => [T(220, 700, 0.11, 1.1, { an: 0.001, zittern: 0.06, hz: 36, ober: [1, 0.45, 0.2] }), L(1500, 500, 0.04, 0.6)], 1.4],
  warnung: [0.5, 0.08, () => [F(880, 880, 0.075, 0.8, { mal: 2, tief: 1.1, halten: 0.05 }), F(1175, 1175, 0.075, 0.5, { mal: 1, tief: 1, halten: 0.045 }), T(220, 220, 0.07, 0.4, { halten: 0.04 })], 1.4],
  // ----- Rennen und Menü -----
  zaehlen: [0.85, 0.35, () => [K('stab', 392, 0.6, 1, 0, 0.3), F(392, 392, 0.28, 0.5, { mal: 1, tief: 1.2, halten: 0.14 }), ...wumms(70, 0.7), K('blech', 1300, 0.08, 0.25, 0, 0.6)], 1.4],
  los: [1.05, 0.45, () => [...wumms(48, 1.2), ...[392, 523, 659, 784, 1047].map((f) => F(f, f, 0.75, 0.32, { mal: 1, tief: 1.5, tiefBis: 0.4, an: 0.006, halten: 0.3 })), K('glocke', 2093, 1, 0.25), K('stab', 784, 0.8, 0.5), L(900, 7000, 0.45, 0.7, { typ: 'band', q: 0.7, an: 0.03 }), L(7500, 3500, 0.7, 0.4, { typ: 'hoch' })], 1.6],
  runde: [0.7, 0.35, () => [[784, 0], [1047, 0.08], [1568, 0.16]].flatMap(([f, t]) => [K('stab', f, 0.5, 0.8, t, 0.2), F(f, f, 0.18, 0.2, { t, mal: 2, tief: 1 })])],
  letzte: [0.9, 0.4, () => [[784, 0], [784, 0.11], [784, 0.22], [1047, 0.33], [1319, 0.46]].flatMap(([f, t], k) => [K('glocke', f, 0.6, 0.7, t, 0.2), F(f / 2, f / 2, k > 3 ? 0.5 : 0.1, 0.45, { t, mal: 1, tief: 1.8, tiefBis: 0.8, halten: k > 3 ? 0.25 : 0.05 })]), 1.4],
  ziel: [1, 0.5, () => [...wumms(50, 0.9), ...[[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32], [784, 0.46], [1047, 0.58], [1319, 0.7]].flatMap(([f, t], k) => [K('stab', f, 0.8, 0.6, t, 0.2), F(f, f, k > 5 ? 0.8 : 0.13, 0.3, { t, mal: 1, tief: 1.6, tiefBis: 0.6, halten: k > 5 ? 0.35 : 0.06 }), K('glocke', f * 2, 0.6, 0.14, t, 0.02)]), G(4500, 9500, 1, 0.3, { t: 0.5, zahl: 60, ab: 1 })], 1.3],
  klick: [0.34, 0.12, () => [K('holz', zuf(640, 680), 0.045, 1, 0, 0.3), K('glocke', 1960, 0.06, 0.12)]],
  ok: [0.5, 0.25, () => [K('stab', 659, 0.2, 0.8, 0, 0.2), K('stab', 988, 0.3, 0.8, 0.06, 0.15), K('glocke', 1976, 0.4, 0.2, 0.06, 0.02), L(900, 3200, 0.14, 0.25, { typ: 'band', an: 0.05 })]],
  zu: [0.45, 0.15, () => [K('stab', 587, 0.16, 0.8, 0, 0.2), K('stab', 440, 0.22, 0.7, 0.06, 0.15), L(2400, 700, 0.14, 0.25, { typ: 'band', an: 0.03 })]],
};

// ---------- Schleifen: laufen, solange etwas dauert, Tempo und Klang regelt das Mischpult ----------
// Jede ist nahtlos: Was über das Ende hinausklingt, klingt am Anfang weiter.
const kreis = (ctx, dauer, l, druck = 1) => { const sr = ctx.sampleRate, n = Math.floor(dauer * sr), lang = new Float32Array(n * 2), buf = ctx.createBuffer(1, n, sr), x = buf.getChannelData(0); for (const s of l) schicht(lang, sr, s, 1); let m = 1e-6; for (let i = 0; i < n; i++) { x[i] = Math.tanh((lang[i] + lang[i + n]) * druck); m = Math.max(m, Math.abs(x[i])); } for (let i = 0; i < n; i++) x[i] *= 0.85 / m; return buf; };
// Durchgehendes Rauschen oder Tönen im Kreis: die letzten 15 % werden in den Anfang übergeblendet
const dauernd = (ctx, dauer, l, druck = 1) => { const sr = ctx.sampleRate, n = Math.floor(dauer * sr), u = Math.floor(n * 0.15), lang = new Float32Array(n + u), buf = ctx.createBuffer(1, n, sr), x = buf.getChannelData(0); for (const s of l((n + u) / sr + 0.05)) schicht(lang, sr, s, 1); let m = 1e-6; for (let i = 0; i < n; i++) { const w = i / u, y = i < u ? lang[i] * Math.sqrt(w) + lang[n + i] * Math.sqrt(1 - w) : lang[i]; x[i] = Math.tanh(y * druck); m = Math.max(m, Math.abs(x[i])); } for (let i = 0; i < n; i++) x[i] *= 0.85 / m; return buf; };
const H = (d) => ({ halten: d, an: 0.0001 });
export const SCHLEIFEN = {
  quietsch: (c) => dauernd(c, 2.6, (d) => [F(900, 900, d, 0.7, { ...H(d), mal: 1.004, tief: 1.5, zittern: 0.045, hz: 3.1 }), F(1235, 1235, d, 0.4, { ...H(d), mal: 0.502, tief: 0.9, zittern: 0.06, hz: 4.3 }), F(905, 905, d, 0.3, { ...H(d), mal: 0.09, tief: 2.4, zittern: 0.03, hz: 2.3 }), L(1500, 1500, d, 0.55, { ...H(d), typ: 'band', q: 1.6, flattern: 0.7 })], 1.3),
  nass: (c) => dauernd(c, 2.2, (d) => [L(2400, 2400, d, 1, { ...H(d), typ: 'band', q: 0.6, flattern: 1 }), L(500, 500, d, 0.6, { ...H(d), flattern: 1 }), ...perlen(26, 500, 1300, 0, 2.1, 0.22)], 1.2),
  kies: (c) => kreis(c, 1.6, [G(700, 4200, 1.6, 1, { zahl: 260, ab: 1, korn: 0.007, q: 3 }), G(250, 700, 1.6, 1.2, { zahl: 60, ab: 1, korn: 0.012, q: 3 })], 1.4),
  schramm: (c) => dauernd(c, 1.8, (d) => [L(1700, 1700, d, 1, { ...H(d), typ: 'band', q: 1.2, flattern: 1 }), F(310, 310, d, 0.4, { ...H(d), mal: 1.31, tief: 4, zittern: 0.1, hz: 11 }), G(1200, 4800, 1.7, 0.8, { zahl: 120, ab: 1 })], 1.8),
  duese: (c) => dauernd(c, 2.4, (d) => [L(1500, 1500, d, 1, { ...H(d), typ: 'band', q: 0.5, flattern: 0.5 }), L(260, 260, d, 1.4, { ...H(d), flattern: 0.9 }), F(640, 640, d, 0.22, { ...H(d), mal: 1.003, tief: 2, zittern: 0.01, hz: 23 })], 1.5),
  // Fugen und Bretter: acht Stöße je Schleife, das Abspieltempo folgt dem Auto
  fugen: (c) => kreis(c, 0.8, reihe(8, (k) => [T(210, 120, 0.035, zuf(0.6, 1), { t: k * 0.1, an: 0.001 }), K('plastik', zuf(620, 760), 0.03, 0.3, k * 0.1, 0.7), T(190, 110, 0.03, 0.5, { t: k * 0.1 + 0.03, an: 0.001 })]).flat()),
  bretter: (c) => kreis(c, 0.8, reihe(8, (k) => [K('holz', zuf(130, 190), 0.07, zuf(0.7, 1), k * 0.1, 0.5), K('holz', zuf(120, 170), 0.06, 0.6, k * 0.1 + 0.032, 0.4)]).flat(), 1.2),
  // Unterwegs: was fliegt, rollt und gräbt
  brumm: (c) => dauernd(c, 1.5, (d) => [T(196, 196, d, 0.8, { ...H(d), zittern: 0.06, hz: 12, ober: [1, 0.8, 0.6, 0.45, 0.3, 0.2] }), T(203, 203, d, 0.4, { ...H(d), zittern: 0.05, hz: 9, ober: [1, 0.7, 0.5, 0.3] })], 1.4),
  zisch: (c) => dauernd(c, 1.6, (d) => [L(1900, 1900, d, 1.2, { ...H(d), typ: 'band', q: 0.5, flattern: 0.8 }), L(320, 320, d, 1, { ...H(d), flattern: 1 }), T(900, 900, d, 0.15, { ...H(d), zittern: 0.03, hz: 17 })], 1.5),
  sirr: (c) => dauernd(c, 1.4, (d) => [L(3600, 3600, d, 1, { ...H(d), typ: 'band', q: 3, flattern: 0.5 }), T(1650, 1650, d, 0.22, { ...H(d), zittern: 0.03, hz: 34 })]),
  sprudel: (c) => dauernd(c, 1.8, (d) => [L(6200, 6200, d, 0.7, { ...H(d), typ: 'hoch', flattern: 1 }), ...perlen(34, 600, 1500, 0, 1.75, 0.35)]),
  roll: (c) => kreis(c, 0.9, reihe(9, (k) => [K('holz', zuf(230, 300), 0.09, zuf(0.6, 1), k * 0.1, 0.5), L(500, 200, 0.09, 0.6, { t: k * 0.1, an: 0.02 })]).flat(), 1.3),
  weichroll: (c) => kreis(c, 0.9, reihe(6, (k) => [L(600, 190, 0.15, zuf(0.7, 1), { t: k * 0.15, an: 0.03 }), T(110, 70, 0.08, 0.5, { t: k * 0.15 })]).flat()),
  boing: (c) => kreis(c, 0.7854, reihe(2, (k) => T(210, 640, 0.12, 1, { t: k * 0.3927, an: 0.002, zittern: 0.05, hz: 35, ober: [1, 0.4, 0.15] })), 1.2),
  galopp: (c) => kreis(c, 0.74, reihe(2, (k) => [0, 0.07, 0.17].flatMap((t, j) => [T(180 - j * 15, 85, 0.06, 0.9 - j * 0.15, { t: k * 0.37 + t, an: 0.001 }), L(1100, 300, 0.04, 0.6, { t: k * 0.37 + t })])).flat(), 1.3),
  grab: (c) => kreis(c, 0.84, [...reihe(6, (k) => L(zuf(500, 800), 110, 0.15, zuf(0.8, 1.2), { t: k * 0.14, an: 0.01 })), G(600, 2600, 0.84, 1, { zahl: 90, ab: 1, korn: 0.01 }), T(62, 62, 0.84, 0.5, { halten: 0.8, zittern: 0.15, hz: 7.14 })], 1.6),
  klapper: (c) => kreis(c, 0.72, reihe(12, (k) => K('holz', 430 + (k % 3) * 120, 0.07, 1 - (k % 3) * 0.2, k * 0.06, 0.7)), 1.2),
  surr: (c) => dauernd(c, 1.3, (d) => [T(262, 262, d, 0.8, { ...H(d), zittern: 0.035, hz: 33, ober: [1, 0.8, 0.7, 0.5, 0.35, 0.2] }), L(3300, 3300, d, 0.3, { ...H(d), typ: 'band', q: 1.4, flattern: 0.8 })], 1.5),
  segel: (c) => dauernd(c, 2, (d) => [L(1300, 1300, d, 1, { ...H(d), typ: 'band', q: 1.2, flattern: 1 }), T(840, 840, d, 0.1, { ...H(d), zittern: 0.05, hz: 2.5 })]),
  wabern: (c) => dauernd(c, 2, (d) => [T(300, 300, d, 0.7, { ...H(d), zittern: 0.12, hz: 3.5, ober: [1, 0.2] }), T(452, 452, d, 0.3, { ...H(d), zittern: 0.1, hz: 5 })]),
  sprenger: (c) => kreis(c, 0.8, [...reihe(8, (k) => L(6500, 2700, 0.09, zuf(0.8, 1.1), { typ: 'band', q: 0.8, t: k * 0.1, an: 0.004 })), ...reihe(8, (k) => K('blech', 1500, 0.025, 0.3, k * 0.1, 0.6)), L(2800, 2800, 0.8, 0.25, { typ: 'band', halten: 0.7, flattern: 0.5 })]),
  murmeln: (c) => kreis(c, 1.4, [...reihe(44, () => K('glas', zuf(1300, 3300), zuf(0.04, 0.12), zuf(0.15, 0.5), zuf(0, 1.38), 0.4)), ...reihe(24, () => K('holz', zuf(260, 480), 0.05, zuf(0.2, 0.5), zuf(0, 1.38), 0.4))], 1.2),
};

// ---------- Motoren ----------
// Jede Zündung stößt den Auspuff an, der klingt nach. Die Reihenfolge der Zündungen macht den Charakter:
// gleichmäßig = Kart und Flitzer, holprig = Achtzylinder. „last“ klingt nach Vollgas, „roll“ nach Rollen ohne Gas.
//   hz: Zündungen je Sekunde bei Abspieltempo 1, takt: Stärken einer Umdrehung, versatz: Holprigkeit, rohr: Klang des Auspuffs [Hz, Güte, Stärke]
export const MOTOREN = {
  buggy: { hz: 112, takt: [1, 0.82], versatz: 0.05, rohr: [[240, 2.2, 1], [820, 2.5, 0.75], [2100, 2, 0.4]], rau: 0.5 },
  pfeil: { hz: 176, takt: [1, 0.93, 0.97, 0.9], versatz: 0.015, rohr: [[380, 2.5, 0.9], [1250, 3, 0.7], [3000, 2.5, 0.45]], rau: 0.28 },
  kart: { hz: 138, takt: [1], versatz: 0.02, rohr: [[300, 1.8, 0.8], [1050, 2.2, 1], [2600, 2, 0.6]], rau: 0.65 },
  schlitten: { hz: 96, takt: [1, 0.6, 0.85, 0.7], versatz: 0.12, rohr: [[170, 2.4, 1.1], [560, 2.4, 0.8], [1500, 2, 0.35]], rau: 0.4 },
  brummer: { hz: 74, takt: [1, 0.55, 0.9, 0.5, 0.95, 0.7, 0.45, 0.8], versatz: 0.17, rohr: [[95, 2.2, 1.3], [330, 2, 0.9], [1050, 1.8, 0.4]], rau: 0.55 },
};
export function motorSchleife(ctx, typ, last) {
  const m = MOTOREN[typ] || MOTOREN.buggy, sr = ctx.sampleRate, Z = Math.round((m.hz * 1.5) / m.takt.length) * m.takt.length, per = sr / m.hz, n = Math.round(Z * per), roh = new Float32Array(n), buf = ctx.createBuffer(1, n, sr), x = buf.getChannelData(0);
  for (let z = 0; z < Z; z++) { const k = z % m.takt.length, o = Math.round((z + (k % 2 ? m.versatz : -m.versatz * 0.3) + zuf(-0.012, 0.012) * (last ? 1 : 2.4)) * per), a = m.takt[k] * zuf(last ? 0.88 : 0.6, 1.06), l = per * (last ? 0.42 : 0.6);
    for (let i = 0; i < l; i++) { const t = i / l, puls = last ? (t < 0.08 ? t / 0.08 : (1 - t) ** 2.4) : Math.sin(Math.PI * t) ** 2; roh[(((o + i) % n) + n) % n] += a * (puls + (Math.random() * 2 - 1) * m.rau * (last ? 1 : 0.35) * (1 - t) ** 2); } }
  let mi = 0; for (const v of roh) mi += v; mi /= n;
  const F = m.rohr.map(([f, q, g]) => ({ g: g * (last ? 1 : f > 700 ? 0.4 : 1), w: Math.tan((Math.PI * f) / sr), R: 1 / q, b: 0, d: 0 })); let tp = 0;
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const v = roh[i] - mi; let y = v * (last ? 0.5 : 0.35); for (const f of F) { const hp = (v - (f.R + f.w) * f.b - f.d) / (1 + f.w * (f.w + f.R)), bp = f.w * hp + f.b; const t = f.w * bp + f.d; f.b = f.w * hp + bp; f.d = f.w * bp + t; y += bp * f.g * 1.6; } tp += (y - tp) * (last ? 0.75 : 0.3); if (r) x[i] = Math.tanh(tp * (last ? 2.1 : 1.1)); }
  let q = 0; for (const v of x) q += v * v; const g = 0.3 / Math.sqrt(q / n); for (let i = 0; i < n; i++) x[i] = Math.max(-1, Math.min(1, x[i] * g)); return buf;
}
