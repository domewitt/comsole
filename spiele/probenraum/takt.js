// takt.js – Beat This! (small0) im Browser: Beats und Takt-Einsen aus Mono-Audio.
// Braucht ONNX Runtime Web als globales `ort` und eine Sitzung aus takt.onnx.
//   const sitzung = await ort.InferenceSession.create(bytes, {executionProviders: ['wasm']});
//   const {beats, downbeats} = await Takt.analysiere(mono44 /* Float32Array, 44100 Hz */, sitzung, text => …);
// Nachbau von beat_this 1.1.0: LogMelSpect (torchaudio), split_predict_aggregate, Postprocessor("minimal").
const Takt = (() => {
  'use strict';
  const SR = 22050, NFFT = 1024, HALB = 512, HOP = 441, BAENDER = 128, FPS = 50;
  const STUECK = 1500, RAND = 6;

  // ---- Resampler 44100 -> 22050: symmetrischer FIR (Kaiser-gefenstertes sinc), Faktor 2 ----
  function besselI0(x) {
    let s = 1, t = 1;
    for (let k = 1; k < 50; k++) { t *= (x / (2 * k)) * (x / (2 * k)); s += t; if (t < 1e-12 * s) break; }
    return s;
  }
  // fc: Grenzfrequenz in Hz (bei 44100), M: Abgriffe je Seite, beta: Kaiser-Parameter
  function baueFilter(fc = 10450, M = 80, beta = 9) {
    const h = new Float64Array(M + 1), w = 2 * fc / 44100, i0b = besselI0(beta);
    let summe = 0;
    for (let k = 0; k <= M; k++) {
      const sinc = k === 0 ? w : Math.sin(Math.PI * w * k) / (Math.PI * k);
      const r = k / (M + 1);
      h[k] = sinc * besselI0(beta * Math.sqrt(1 - r * r)) / i0b;
      summe += k === 0 ? h[k] : 2 * h[k];
    }
    for (let k = 0; k <= M; k++) h[k] /= summe; // Gleichanteil 1
    return h;
  }
  let FILTER = baueFilter();
  function halbiere(x, h = FILTER) {
    const N = x.length, M = h.length - 1, n2 = (N + 1) >> 1, y = new Float32Array(n2);
    for (let n = 0; n < n2; n++) {
      const c = 2 * n;
      let s = h[0] * x[c];
      if (c - M >= 0 && c + M < N) {
        for (let k = 1; k <= M; k++) s += h[k] * (x[c - k] + x[c + k]);
      } else {
        for (let k = 1; k <= M; k++) {
          const a = c - k >= 0 ? x[c - k] : 0, b = c + k < N ? x[c + k] : 0;
          s += h[k] * (a + b);
        }
      }
      y[n] = s;
    }
    return y;
  }

  // ---- FFT: 1024 reell über 512 komplex ----
  const N2 = NFFT / 2;
  const fenster = new Float64Array(NFFT);
  for (let n = 0; n < NFFT; n++) fenster[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / NFFT); // periodisches Hann
  const umkehr = new Uint16Array(N2);
  for (let i = 0, bits = Math.log2(N2); i < N2; i++) {
    let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
    umkehr[i] = r;
  }
  const cos512 = new Float64Array(N2 / 2), sin512 = new Float64Array(N2 / 2);
  for (let k = 0; k < N2 / 2; k++) { cos512[k] = Math.cos(2 * Math.PI * k / N2); sin512[k] = Math.sin(2 * Math.PI * k / N2); }
  const cos1024 = new Float64Array(N2 + 1), sin1024 = new Float64Array(N2 + 1);
  for (let k = 0; k <= N2; k++) { cos1024[k] = Math.cos(2 * Math.PI * k / NFFT); sin1024[k] = Math.sin(2 * Math.PI * k / NFFT); }
  const re = new Float64Array(N2), im = new Float64Array(N2), rahmen = new Float64Array(NFFT), betrag = new Float64Array(N2 + 1);

  function fft512() {
    for (let i = 0; i < N2; i++) { const j = umkehr[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= N2; len <<= 1) {
      const h = len >> 1, schritt = N2 / len;
      for (let i = 0; i < N2; i += len) {
        for (let k = 0; k < h; k++) {
          const c = cos512[k * schritt], s = sin512[k * schritt], a = i + k, b = a + h;
          const tr = re[b] * c + im[b] * s, ti = im[b] * c - re[b] * s; // * e^{-i..}
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        }
      }
    }
  }
  // |X[k]| für k=0..512 aus rahmen[0..1023]
  function spektrum() {
    for (let n = 0; n < N2; n++) { re[n] = rahmen[2 * n]; im[n] = rahmen[2 * n + 1]; }
    fft512();
    for (let k = 0; k <= N2; k++) {
      const a = k % N2, b = (N2 - k) % N2;
      const ar = re[a], ai = im[a], br = re[b], bi = im[b];
      const fer = (ar + br) / 2, fei = (ai - bi) / 2, forr = (ai + bi) / 2, foi = -(ar - br) / 2;
      const c = cos1024[k], s = sin1024[k];
      const xr = fer + c * forr + s * foi, xi = fei + c * foi - s * forr;
      betrag[k] = Math.sqrt(xr * xr + xi * xi);
    }
  }

  // ---- Mel-Filterbank (torchaudio melscale_fbanks, slaney, norm=None), dünn gespeichert ----
  const hzMel = f => f < 1000 ? 3 * f / 200 : 15 + Math.log(f / 1000) / (Math.log(6.4) / 27);
  const melHz = m => m < 15 ? 200 * m / 3 : 1000 * Math.exp((Math.log(6.4) / 27) * (m - 15));
  const fbVon = new Int32Array(BAENDER), fbBis = new Int32Array(BAENDER), fbGew = [];
  {
    const mMin = hzMel(30), mMax = hzMel(11000), fp = new Float64Array(BAENDER + 2);
    for (let i = 0; i < BAENDER + 2; i++) fp[i] = melHz(mMin + (mMax - mMin) * i / (BAENDER + 1));
    for (let m = 0; m < BAENDER; m++) {
      const g = []; let von = -1;
      for (let k = 0; k <= N2; k++) {
        const f = k * (SR / 2) / N2;
        const ab = (f - fp[m]) / (fp[m + 1] - fp[m]), auf = (fp[m + 2] - f) / (fp[m + 2] - fp[m + 1]);
        const w = Math.max(0, Math.min(ab, auf));
        if (w > 0) { if (von < 0) von = k; g[k - von] = w; }
      }
      fbVon[m] = von; fbBis[m] = von + g.length; fbGew.push(Float64Array.from(g, v => v || 0));
    }
  }

  // Log-Mel [T,128] (Float32Array, zeilenweise) aus Mono 22050 Hz
  function mel(x) {
    const N = x.length, T = 1 + Math.floor(N / HOP), out = new Float32Array(T * BAENDER);
    const skal = 1 / Math.sqrt(NFFT);
    for (let t = 0; t < T; t++) {
      const p0 = t * HOP - HALB;
      if (p0 >= 0 && p0 + NFFT <= N) for (let n = 0; n < NFFT; n++) rahmen[n] = x[p0 + n] * fenster[n];
      else for (let n = 0; n < NFFT; n++) {
        let j = p0 + n;
        if (j < 0) j = -j; else if (j >= N) j = 2 * (N - 1) - j;   // reflect-Rand
        rahmen[n] = (j >= 0 && j < N ? x[j] : 0) * fenster[n];
      }
      spektrum();
      const o = t * BAENDER;
      for (let m = 0; m < BAENDER; m++) {
        const g = fbGew[m], von = fbVon[m];
        let s = 0;
        for (let k = 0; k < g.length; k++) s += g[k] * betrag[von + k];
        out[o + m] = Math.log1p(1000 * s * skal);
      }
    }
    return out;
  }

  // ---- Modell stückweise (1500 Rahmen, Rand 6, frühere Stücke gewinnen) ----
  async function logits(spek, sitzung, melde) {
    const T = spek.length / BAENDER, schritt = STUECK - 2 * RAND;
    const starts = [];
    for (let s = -RAND; s < T - RAND; s += schritt) starts.push(s);
    if (T > schritt) starts[starts.length - 1] = T - (STUECK - RAND);
    const beat = new Float32Array(T).fill(-1000), eins = new Float32Array(T).fill(-1000);
    const ein = sitzung.inputNames[0];
    let gefuellt = 0; // keep_first: nur Rahmen ab hier schreiben
    // Mehrere Stücke zugleich, wenn die Sitzung das kann (viele); eingesetzt wird danach der Reihe nach
    const ergs = [], laenge = []; let naechstes = 0, fertig = 0;
    await Promise.all(Array.from({ length: Math.min(sitzung.viele || 1, starts.length) }, async () => { while (naechstes < starts.length) {
      const i = naechstes++, st = starts[i], a = Math.max(st, 0), e = Math.min(st + STUECK, T);
      const links = Math.max(0, -st), rechts = Math.max(0, Math.min(RAND, st + STUECK - T));
      const n = links + (e - a) + rechts;
      const daten = new Float32Array(n * BAENDER);
      daten.set(spek.subarray(a * BAENDER, e * BAENDER), links * BAENDER);
      if (melde) melde(`Takt ${fertig}/${starts.length}`);
      laenge[i] = n; ergs[i] = await sitzung.run({ [ein]: new ort.Tensor('float32', daten, [1, n, BAENDER]) });
      fertig++;
    } }));
    for (let i = 0; i < starts.length; i++) {
      const st = starts[i], n = laenge[i], erg = ergs[i], b = erg.beat.data, d = erg.downbeat.data;
      const von = Math.max(st + RAND, gefuellt), bis = Math.min(st + n - RAND, T);
      for (let f = von; f < bis; f++) { beat[f] = b[f - st]; eins[f] = d[f - st]; }
      if (bis > gefuellt) gefuellt = bis;
      for (const k in erg) if (erg[k].dispose) erg[k].dispose();
    }
    return { beat, eins };
  }

  // ---- Spitzen: Maximum über ±3 Rahmen und > 0, benachbarte zusammenfassen (wie deduplicate_peaks) ----
  function spitzen(l) {
    const T = l.length, roh = [];
    for (let t = 0; t < T; t++) {
      const v = l[t]; if (!(v > 0)) continue;
      let ok = true;
      for (let k = Math.max(0, t - 3), e = Math.min(T - 1, t + 3); k <= e; k++) if (l[k] > v) { ok = false; break; }
      if (ok) roh.push(t);
    }
    const out = [];
    if (!roh.length) return out;
    let p = roh[0], c = 1;
    for (let i = 1; i < roh.length; i++) {
      const p2 = roh[i];
      if (p2 - p <= 1) { c++; p += (p2 - p) / c; } else { out.push(p); p = p2; c = 1; }
    }
    out.push(p);
    return out.map(f => f / FPS);
  }
  function nachbearbeite(beatL, einsL) {
    const beats = spitzen(beatL);
    let downbeats = spitzen(einsL);
    if (beats.length) {
      downbeats = downbeats.map(d => {
        let bi = 0, bd = Infinity;
        for (let i = 0; i < beats.length; i++) { const a = Math.abs(beats[i] - d); if (a < bd) { bd = a; bi = i; } }
        return beats[bi];
      });
      downbeats = [...new Set(downbeats)].sort((a, b) => a - b);
    }
    return { beats, downbeats };
  }

  async function analysiere(mono44, sitzung, melde) {
    if (melde) melde('Spektrum');
    const x22 = halbiere(mono44);
    if (x22.length < NFFT) return { beats: [], downbeats: [] };
    const spek = mel(x22);
    const { beat, eins } = await logits(spek, sitzung, melde);
    return nachbearbeite(beat, eins);
  }

  return { analysiere, _halbiere: halbiere, _baueFilter: baueFilter, _setzeFilter: h => { FILTER = h; }, _mel: mel, _logits: logits, _nachbearbeite: nachbearbeite };
})();
if (typeof module === 'object' && module.exports) module.exports = Takt;
