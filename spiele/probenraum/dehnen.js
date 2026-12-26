// Läuft als Worker: Tempo und Tonhöhe einer Spur (Stereo, 44,1 kHz) ändern, ohne das andere mitzuziehen.
// Nachricht: { blob, tempo, halbtoene, art: 'pv' | 'wsola', karte? } → Antwort { blob, mass } (siehe tonspur.js)
// karte: [[Sekunde im Original, Sekunde im Ergebnis], …] zieht jeden Schlag einzeln auf seinen Platz (statt eines festen tempo).
// pv: Phase-Vocoder mit Phasenkopplung an den Spitzen (für Töne), danach auf die Tonhöhe umgetastet.
// wsola: Stücke im Original suchen, die nahtlos passen (für Schlagzeug: Anschläge bleiben scharf, Tonhöhe bleibt).
'use strict';
const N = 2048, HS = 512;
const FENSTER = new Float64Array(N); for (let n = 0; n < N; n++) FENSTER[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N);
const REV = new Uint32Array(N), COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2);
{ const b = Math.log2(N); for (let i = 0; i < N; i++) { let r = 0; for (let k = 0; k < b; k++) r |= ((i >> k) & 1) << (b - 1 - k); REV[i] = r; }
  for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = Math.sin(2 * Math.PI * i / N); } }
function fft(re, im, invers) {
  for (let i = 0; i < N; i++) { const j = REV[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  const vz = invers ? 1 : -1;
  for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, st = N / len;
    for (let i = 0; i < N; i += len) for (let k = 0; k < h; k++) { const wr = COS[k * st], wi = vz * SIN[k * st], a = i + k, b = a + h;
      const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
}
const ZWEIPI = 2 * Math.PI, INV = 1 / ZWEIPI;

const SR = 44100;
// Woher kommt Ausgabe-Sample o? Mit fester Dehnung oder über die Karte (gerade Linien zwischen den Ankern).
// v: Die Ausgabe wird danach um v umgetastet, ist hier also v-mal so lang.
function wegVon(faktor, karte, n, v = 1) {
  if (!karte) return { pos: (o) => o / faktor, laenge: Math.round(n * faktor) };
  const K = karte.map(([a, b]) => [a * SR, b * SR * v]); let i = 0;
  return { laenge: Math.round(K[K.length - 1][1]), pos: (o) => { while (i > 0 && K[i][1] > o) i--; while (i < K.length - 2 && K[i + 1][1] <= o) i++; const [a0, b0] = K[i], [a1, b1] = K[i + 1]; return a0 + (o - b0) * (a1 - a0) / (b1 - b0 || 1); } };
}
/* Gesang in eine andere Taktart: Die Karte sagt nur, wo die Schläge hinwandern. Würde man stur danach dehnen, zöge es auch Konsonanten
   und Anschläge in die Länge und mitten im Ton änderte sich die Geschwindigkeit. Darum: Jeder Silbenanfang kommt an seinen neuen Platz,
   dazwischen geben zuerst Pausen und gehaltene Vokale nach, Silbenanfänge und Zischlaute kaum. */
const HOP = 256;
function silben(l, r, toene = []) {
  const n = Math.floor(l.length / HOP), mitte = new Float32Array(n), hoch = new Float32Array(n), c = (f) => 1 - Math.exp(-2 * Math.PI * f / SR), c1 = c(300), c2 = c(3200), c3 = c(4500); let a = 0, b = 0, b2 = 0, d = 0, d2 = 0;
  for (let i = 0; i < n; i++) { let m = 0, h = 0; for (let j = i * HOP; j < (i + 1) * HOP; j++) { const x = (l[j] + r[j]) / 2; a += (x - a) * c1; b += (x - a - b) * c2; b2 += (b - b2) * c2; d += (x - d) * c3; d2 += (x - d - d2) * c3; const y = x - d - d2; m += b2 * b2; h += y * y; } mitte[i] = m / HOP; hoch[i] = h / HOP; }
  const glatt = (x) => x.map((_, i) => 10 * Math.log10(((x[i - 1] || 0) + 2 * x[i] + (x[i + 1] || 0)) / 4 + 1e-10)), M = glatt(mitte), H = glatt(hoch), laut = Float32Array.from(M).sort()[Math.floor(n * 0.95)] || -100, still = laut - 34;
  const steigt = M.map((_, i) => Math.max(M[Math.min(n - 1, i + 4)], still) - Math.max(M[Math.max(0, i - 4)], still)), an = [];
  for (let i = 4; i < n - 4; i++) { if (steigt[i] < 5 || M[Math.min(n - 1, i + 8)] < laut - 26) continue; let top = true; for (let k = i - 14; k <= i + 14 && top; k++) if (steigt[k] > steigt[i] || (steigt[k] === steigt[i] && k < i)) top = false; if (top) an.push(i); }
  // Gebundene Töne haben keinen Anschlag, aber einen neuen Ton: dort zählt die gehörte Note
  for (const t of toene) { const i = Math.round(t * SR / HOP); if (i > 4 && i < n - 4 && M[i] > still && !an.some((x) => Math.abs(x - i) < 22)) an.push(i); } an.sort((x, y) => x - y);
  const weich = new Float32Array(n); for (let i = 0; i < n; i++) weich[i] = M[i] < still && H[i] < still ? 4 : H[i] > M[i] - 4 ? 0.3 : 1 / (1 + Math.abs(steigt[i]) / 5);
  for (const i of an) for (let k = Math.max(0, i - 9); k < Math.min(n, i + 9); k++) weich[k] = Math.min(weich[k], 0.15);
  return { an: an.map((i) => (i + 0.5) * HOP / SR), weich, steigt };
}
function silbenkarte(l, r, karte, toene) {
  const { an, weich } = silben(l, r, toene), dt = HOP / SR; let k = 0;
  const ziel = (t) => { while (k > 0 && karte[k][0] > t) k--; while (k < karte.length - 2 && karte[k + 1][0] <= t) k++; const [a0, b0] = karte[k], [a1, b1] = karte[k + 1]; return b0 + (t - a0) * (b1 - b0) / (a1 - a0 || 1); };
  const A = [karte[0][0], ...an.filter((t) => t > karte[0][0] + 0.03 && t < karte[karte.length - 1][0] - 0.03), karte[karte.length - 1][0]], aus = [[A[0], ziel(A[0])]];
  for (let j = 1; j < A.length; j++) {
    const von = A[j - 1], bis = A[j], b0 = aus[aus.length - 1][1], soll = Math.max(0.01, ziel(bis) - b0), i0 = Math.floor(von / dt), i1 = Math.max(i0 + 1, Math.floor(bis / dt)), teil = (i) => Math.min(bis, (i + 1) * dt) - Math.max(von, i * dt);
    const tempo = (i, x) => { const w = weich[i] ?? 4; return Math.max(w > 2 ? 0.1 : 0.5, Math.min(w > 2 ? 12 : 3.2, 1 + x * (x < 0 && w < 0.5 ? w + 0.25 : w))); }, summe = (x) => { let s = 0; for (let i = i0; i <= i1; i++) { const t = teil(i); if (t > 0) s += t * tempo(i, x); } return s; };
    let u = -7, o = 40; for (let i = 0; i < 30; i++) { const m = (u + o) / 2; if (summe(m) < soll) u = m; else o = m; } const f = soll / summe(o); let s = b0, vor = null;
    for (let i = i0; i <= i1; i++) { const t = teil(i); if (t <= 0) continue; const v = tempo(i, o) * f; s += t * v; const e = Math.max(von, i * dt) + t; if (vor !== null && Math.abs(v - vor) < 0.004) aus.pop(); aus.push([e, s]); vor = v; }
    aus[aus.length - 1] = [bis, b0 + soll];
  }
  return aus;
}
// Phase-Vocoder: beide Kanäle in einer komplexen FFT (links real, rechts imaginär)
function vocoder(l, r, weg) {
  const n = l.length, soll = weg.laenge, frames = Math.ceil(soll / HS) + 1; let posAlt = 0;
  const L = new Float32Array(soll), R = new Float32Array(soll), ol = new Float64Array(N), or = new Float64Array(N), wsum = new Float64Array(N);   // Fenster, das mitwandert: Vorne Fertiges geht gleich in L und R
  const raus = (o, zahl) => { for (let j = 0; j < zahl; j++) { const i = o + j - N / 2; if (i < 0 || i >= soll) continue; const w = wsum[j] > 1e-6 ? wsum[j] : 1; L[i] = ol[j] / w; R[i] = or[j] / w; } for (const x of [ol, or, wsum]) { x.copyWithin(0, zahl); x.fill(0, N - zahl); } };
  const re = new Float64Array(N), im = new Float64Array(N), B = N / 2 + 1;
  const mag = [new Float64Array(B), new Float64Array(B)], ph = [new Float64Array(B), new Float64Array(B)];
  const alt = [new Float64Array(B), new Float64Array(B)], syn = [new Float64Array(B), new Float64Array(B)], aus = [new Float64Array(B), new Float64Array(B)];
  const spitze = new Int32Array(B), sp = new Int32Array(B); let erster = true;
  for (let m = 0; m < frames; m++) {
    const mitte = Math.round(weg.pos(m * HS)), pos = mitte - N / 2;
    for (let i = 0; i < N; i++) { const j = pos + i, w = FENSTER[i]; re[i] = j >= 0 && j < n ? l[j] * w : 0; im[i] = j >= 0 && j < n ? r[j] * w : 0; }
    fft(re, im, false);
    for (let k = 0; k < B; k++) {   // die beiden Kanäle auseinandernehmen
      const k2 = (N - k) % N, xr = re[k], xi = im[k], yr = re[k2], yi = -im[k2];
      const lr = (xr + yr) / 2, li = (xi + yi) / 2, rr = (xi - yi) / 2, ri = -(xr - yr) / 2;
      mag[0][k] = Math.sqrt(lr * lr + li * li); ph[0][k] = Math.atan2(li, lr); mag[1][k] = Math.sqrt(rr * rr + ri * ri); ph[1][k] = Math.atan2(ri, rr);
    }
    const haEcht = Math.max(1, mitte - posAlt); posAlt = mitte;
    for (let c = 0; c < 2; c++) {
      const M = mag[c], P = ph[c], A = alt[c], S = syn[c], O = aus[c];
      if (erster) { for (let k = 0; k < B; k++) S[k] = P[k]; }
      else for (let k = 0; k < B; k++) { const w = ZWEIPI * k / N; let d = P[k] - A[k] - w * haEcht; d -= ZWEIPI * Math.round(d * INV); let x = S[k] + (w + d / haEcht) * HS; S[k] = x - ZWEIPI * Math.round(x * INV); }
      // Phasenkopplung: jedes Fach folgt der Spitze, zu der es gehört (klingt weniger hallig)
      let zahl = 0; for (let k = 1; k < B - 1; k++) if (M[k] > M[k - 1] && M[k] >= M[k + 1]) sp[zahl++] = k;
      if (!zahl) spitze.fill(-1);
      else for (let j = 0, von = 0; j < zahl; j++) { const bis = j + 1 < zahl ? (sp[j] + sp[j + 1] + 1) >> 1 : B; for (let k = von; k < bis; k++) spitze[k] = sp[j]; von = bis; }   // Einflussbereich: bis zur Mitte zwischen zwei Spitzen
      for (let k = 0; k < B; k++) { const q = spitze[k]; O[k] = q < 0 || q === k ? S[k] : S[q] + (P[k] - P[q]); }
      for (let k = 0; k < B; k++) A[k] = P[k];
    }
    erster = false;
    // wieder zusammensetzen: Y = L + i·R
    for (let k = 0; k < B; k++) {
      const lr = mag[0][k] * Math.cos(aus[0][k]), li = mag[0][k] * Math.sin(aus[0][k]), rr = mag[1][k] * Math.cos(aus[1][k]), ri = mag[1][k] * Math.sin(aus[1][k]);
      re[k] = lr - ri; im[k] = li + rr;
      if (k > 0 && k < N / 2) { re[N - k] = lr + ri; im[N - k] = -li + rr; }
    }
    fft(re, im, true);
    const o = m * HS;
    for (let i = 0; i < N; i++) { const w = FENSTER[i]; ol[i] += re[i] / N * w; or[i] += im[i] / N * w; wsum[i] += w * w; }
    raus(o, HS);
  }
  raus(frames * HS, N);
  return [L, R];
}

// WSOLA: Ausgabe in Stücken von 1024, jedes Stück dort im Original genommen, wo es am besten an das vorige anschließt
function wsola(l, r, weg) {
  const n = l.length, F = 1024, H = F / 2, TOL = 256, soll = weg.laenge, frames = Math.ceil(soll / H) + 2;
  const L = new Float32Array(soll), R = new Float32Array(soll), ol = new Float64Array(F), or = new Float64Array(F), wsum = new Float64Array(F);
  const raus = (o, zahl) => { for (let j = 0; j < zahl && o + j < soll; j++) { const s = wsum[j] > 1e-6 ? wsum[j] : 1; L[o + j] = ol[j] / s; R[o + j] = or[j] / s; } for (const x of [ol, or, wsum]) { x.copyWithin(0, zahl); x.fill(0, F - zahl); } };
  const w = new Float64Array(F); for (let i = 0; i < F; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / F);
  const mono = new Float32Array(n); for (let i = 0; i < n; i++) mono[i] = l[i] + r[i];
  let vorher = 0;
  for (let m = 0; m < frames; m++) {
    const nominal = Math.round(weg.pos(m * H)); let best = nominal;
    if (m > 0) {   // das natürliche Weiterlaufen des vorigen Stücks soll zum neuen Stück passen
      const ziel = vorher + H; let bestWert = -Infinity;
      for (let d = -TOL; d <= TOL; d += 2) {
        const p = nominal + d; if (p < 0 || p + F > n) continue;
        let s = 0; for (let i = 0; i < H; i += 2) s += mono[p + i] * (ziel + i < n ? mono[ziel + i] : 0);
        if (s > bestWert) { bestWert = s; best = p; }
      }
    }
    const o = m * H;
    for (let i = 0; i < F; i++) { const j = best + i; if (j < 0 || j >= n) continue; ol[i] += l[j] * w[i]; or[i] += r[j] * w[i]; wsum[i] += w[i]; }
    raus(o, H); vorher = best;
  }
  raus(frames * H, F);
  return [L, R];
}

// Umtasten (kubisch): Länge geteilt durch v, Tonhöhe mal v
function umtasten(x, v) {
  const n = Math.floor(x.length / v), y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i * v, j = Math.floor(t), f = t - j, a = x[j - 1] ?? x[j], b = x[j], c = x[j + 1] ?? b, d = x[j + 2] ?? c;
    y[i] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  }
  return y;
}

function ziehe({ l, r, tempo = 1, halbtoene = 0, art, karte, toene }) {
  if (toene) karte = silbenkarte(l, r, karte, toene);
  const v = art === 'wsola' ? 1 : 2 ** (halbtoene / 12);
  if (!karte && tempo === 1 && v === 1) return [l, r];
  const weg = () => wegVon(v / tempo, karte, l.length, v);
  if (art === 'wsola') return wsola(l, r, weg());
  let [L, R] = vocoder(l, r, weg()); if (v !== 1) { L = umtasten(L, v); R = umtasten(R, v); }
  return [L, R];
}
if (typeof module !== 'undefined') module.exports = { ziehe, silben, silbenkarte };
else { importScripts('tonspur.js'); self.onmessage = async ({ data }) => { try { /* 16-Bit-Zahlen statt Kommazahlen sparen die Hälfte; die Verfahren rechnen damit genau dasselbe, nur 32768-mal so laut */ const voll = data.toene ? 1 : 32768, [l, r] = await (data.toene ? Tonspur.lies(data.blob) : Tonspur.roh(data.blob)), t = Tonspur.von(ziehe({ ...data, l, r }), { voll }); self.postMessage({ blob: t.blob, mass: t.mass }); } catch (e) { self.postMessage({ fehler: String(e && e.message) }); } }; }
