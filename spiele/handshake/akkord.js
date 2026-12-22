/* Akkord: ChordMini-Akkorderkennung (ChordNet 2E1D, 170 Klassen) im Browser / in Node.
   Nachbau der Python-Referenz: librosa.cqt(sr 22050, hop 2048, fmin C1, 144 Bins, 24/Okt.,
   Hann-Wavelets, L1-Norm, Sparsity 0.01, scale=True, rekursives Halbieren), log(|C|+1e-6),
   Fenster à 108 Frames ohne Überlappung, Gruppen à 16, 9-Frame-Mittelung der Logits je Fenster, argmax.
   Eingang: Float32Array mono 44100 Hz, Downmix als arithmetisches Mittel (L+R)/2.
   Ausgabe: { segmente:[{t,d,v}], wahrsch: Float32Array(T*170), frame, labels }.
   Abhängigkeit: eine ort.InferenceSession (onnxruntime-web), Eingang [16,108,144], Ausgang [16,108,170]. */
const Akkord = (() => {
  const SR = 22050, HOP = 2048, NB = 144, BPO = 24, SEQ = 108, GRP = 16, K = 9, NC = 170;
  const FMIN = 32.70319566257483, FD = HOP / SR;
  const WURZ = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const QUAL = ['min', 'maj', 'dim', 'aug', 'min6', 'maj6', 'min7', 'minmaj7', 'maj7', '7', 'dim7', 'hdim7', 'sus2', 'sus4'];
  const labels = [];
  for (const r of WURZ) for (const q of QUAL) labels.push(r + ':' + q);
  labels.push('X', 'N');

  /* Halbband-FIR (Kaiser-gefenstertes sinc), 129 Taps, DC-Verstärkung 1, nullphasig. */
  const HB = (() => {
    const P = 32, M = 2 * P - 1, beta = 9;
    const i0 = x => { let s = 1, t = 1; for (let k = 1; k < 40; k++) { t *= (x / (2 * k)) ** 2; s += t; } return s; };
    const h = new Float64Array(P); let sum = 0;
    for (let j = 0; j < P; j++) {
      const m = 2 * j + 1, r = m / (M + 1);
      h[j] = Math.sin(Math.PI * m / 2) / (Math.PI * m) * i0(beta * Math.sqrt(1 - r * r)) / i0(beta);
      sum += 2 * h[j];
    }
    for (let j = 0; j < P; j++) h[j] *= 0.5 / sum;
    return h;
  })();
  // x -> Länge ceil(n/2), Ausgang k entspricht Eingang 2k; gain: 1 (librosa.load) bzw. √2 (cqt, scale=True)
  function halbiere(x, gain) {
    const n = x.length, m = (n + 1) >> 1, y = new Float32Array(m), P = HB.length, g = gain;
    for (let k = 0; k < m; k++) {
      const c = 2 * k; let s = 0.5 * x[c];
      if (c - 2 * P + 1 >= 0 && c + 2 * P - 1 < n) {
        for (let j = 0; j < P; j++) { const d = 2 * j + 1; s += HB[j] * (x[c - d] + x[c + d]); }
      } else {
        for (let j = 0; j < P; j++) { const d = 2 * j + 1, a = c - d, b = c + d; s += HB[j] * ((a >= 0 ? x[a] : 0) + (b < n ? x[b] : 0)); }
      }
      y[k] = s * g;
    }
    return y;
  }

  /* FFT (Radix 2, komplex, in place) */
  function fftPlan(n) {
    const lg = Math.log2(n) | 0, rev = new Uint32Array(n), cs = new Float64Array(n / 2), sn = new Float64Array(n / 2);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < lg; b++) r |= ((i >> b) & 1) << (lg - 1 - b); rev[i] = r; }
    for (let i = 0; i < n / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / n); sn[i] = -Math.sin(2 * Math.PI * i / n); }
    return (re, im) => {
      for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
      for (let len = 2; len <= n; len <<= 1) {
        const half = len >> 1, st = n / len;
        for (let i = 0; i < n; i += len) for (let j = 0; j < half; j++) {
          const wr = cs[j * st], wi = sn[j * st], a = i + j, b = a + half;
          const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
      }
    };
  }

  /* CQT-Basis je Oktave wie librosa.vqt/__vqt_filter_fft (gamma=0, hann, norm=1, sparsity=0.01) */
  const ALPHA = (2 ** (2 / BPO) - 1) / (2 ** (2 / BPO) + 1), Q = 1 / ALPHA;
  const SR0 = SR / 2, NOKT = NB / BPO; // ein frühes Halbieren (22050 -> 11025, Hop 1024)
  const freq = k => FMIN * 2 ** (k / BPO);
  let BASIS = null;
  function basis() {
    if (BASIS) return BASIS;
    const okt = [];
    for (let o = 0; o < NOKT; o++) {
      const sr = SR0 / 2 ** o, b0 = NB - BPO * (o + 1);
      const len = []; for (let k = 0; k < BPO; k++) len.push(Q * sr / freq(b0 + k));
      const nfft = 2 ** Math.ceil(Math.log2(Math.max(...len))), fft = fftPlan(nfft), nh = nfft / 2 + 1;
      const zeilen = [];
      for (let k = 0; k < BPO; k++) {
        const L = len[k], f = freq(b0 + k), a = Math.floor(-L / 2), n = Math.ceil(Math.floor(L / 2) - a);
        const re = new Float64Array(nfft), im = new Float64Array(nfft), lp = Math.floor((nfft - n) / 2);
        let wsum = 0; for (let i = 0; i < n; i++) wsum += 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n);
        const sc = L / nfft / wsum;
        for (let i = 0; i < n; i++) {
          const w = (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)) * sc, ph = 2 * Math.PI * f / sr * (a + i);
          re[lp + i] = w * Math.cos(ph); im[lp + i] = w * Math.sin(ph);
        }
        fft(re, im);
        const mag = new Float64Array(nh); let norm = 0;
        for (let j = 0; j < nh; j++) { mag[j] = Math.hypot(re[j], im[j]); norm += mag[j]; }
        const srt = Float64Array.from(mag).sort(); let cum = 0, thr = srt[nh - 1];
        for (let j = 0; j < nh; j++) { cum += srt[j] / norm; if (cum >= 0.01) { thr = srt[j]; break; } }
        const g = Math.sqrt(SR0 / sr), idx = [], br = [], bi = [];
        for (let j = 0; j < nh; j++) if (mag[j] >= thr) { idx.push(j); br.push(re[j] * g); bi.push(im[j] * g); }
        zeilen.push({ idx: Int32Array.from(idx), re: Float64Array.from(br), im: Float64Array.from(bi), skal: 1 / Math.sqrt(Q * SR0 / freq(b0 + k)) });
      }
      okt.push({ nfft, fft, zeilen, b0 });
    }
    return (BASIS = okt);
  }

  /* log-CQT [T,144] aus mono 22050 Hz */
  function merkmale(y22) {
    const okt = basis();
    let y = halbiere(y22, Math.SQRT2), hop = HOP / 2;
    const resp = [];
    for (let o = 0; o < NOKT; o++) {
      const { nfft, fft, zeilen, b0 } = okt[o], n = y.length, T = 1 + Math.floor(n / hop), h = nfft / 2;
      const C = new Float32Array(T * BPO), re = new Float64Array(nfft), im = new Float64Array(nfft);
      for (let t = 0; t < T; t++) {
        const s = t * hop - h;
        for (let i = 0; i < nfft; i++) { const p = s + i; re[i] = p >= 0 && p < n ? y[p] : 0; im[i] = 0; }
        fft(re, im);
        for (let k = 0; k < BPO; k++) {
          const z = zeilen[k]; let ar = 0, ai = 0;
          for (let q = 0; q < z.idx.length; q++) { const j = z.idx[q]; ar += z.re[q] * re[j] - z.im[q] * im[j]; ai += z.re[q] * im[j] + z.im[q] * re[j]; }
          C[t * BPO + k] = Math.log(Math.hypot(ar, ai) * z.skal + 1e-6);
        }
      }
      resp.push({ C, T, b0 });
      if (o < NOKT - 1) { y = halbiere(y, Math.SQRT2); hop /= 2; }
    }
    const T = Math.min(...resp.map(r => r.T)), F = new Float32Array(T * NB);
    for (const { C, b0 } of resp) for (let t = 0; t < T; t++) for (let k = 0; k < BPO; k++) F[t * NB + b0 + k] = C[t * BPO + k];
    return { F, T };
  }

  async function analysiere(mono44, sitzung, melde) {
    const sag = melde || (() => {});
    sag('Resampling');
    const y22 = halbiere(mono44, 1);
    sag('CQT');
    const { F, T } = merkmale(y22);
    // Zweimal hören, das zweite Mal um ein halbes Fenster versetzt: Am Fensterrand fehlt dem Netz der Zusammenhang.
    // Gemittelt werden die Wahrscheinlichkeiten, die Fenstermitte zählt mehr.
    const laeufe = [0, 0.5], WL = SEQ * NB, ein = sitzung.inputNames[0], aus = sitzung.outputNames[0];
    const Tm = Math.max(0, Math.min(T, Math.floor((y22.length / SR) / FD))) || T, P = new Float32Array(Tm * NC), G = new Float32Array(Tm), s = new Float64Array(NC);
    let leise = Infinity; for (let i = 0; i < F.length; i++) if (F[i] < leise) leise = F[i];
    const stuecke = laeufe.reduce((x, f) => x + Math.ceil((Math.ceil((T + (f ? SEQ : 0)) / SEQ)) / GRP), 0); let nr = 0;
    for (const fenster of laeufe) {
      const vor = Math.round(fenster * SEQ), nW = Math.ceil((T + vor) / SEQ), nG = Math.ceil(nW / GRP), L = new Float32Array(nW * SEQ * NC);
      let naechstes = 0; await Promise.all(Array.from({ length: Math.min(sitzung.viele || 1, nG) }, async () => { while (naechstes < nG) {
        const g = naechstes++; sag(`Modell ${nr++}/${stuecke}`);
        const X = new Float32Array(GRP * WL), w0 = g * GRP, nw = Math.min(GRP, nW - w0);
        for (let i = 0; i < GRP * SEQ; i++) { const t = w0 * SEQ + i - vor; if (t < 0 || t >= T) { if (vor) X.fill(leise, i * NB, i * NB + NB); continue; }
          X.set(F.subarray(t * NB, t * NB + NB), i * NB); }
        const r = await sitzung.run({ [ein]: new ort.Tensor('float32', X, [GRP, SEQ, NB]) });
        L.set(r[aus].data.subarray(0, nw * SEQ * NC), w0 * SEQ * NC);
      } }));
      for (let t = 0; t < Tm; t++) {
        const tv = t + vor, w = Math.floor(tv / SEQ), u = tv - w * SEQ, a = Math.max(0, u - 4), b = Math.min(SEQ - 1, u + 4), gew = 0.15 + Math.min(u, SEQ - 1 - u) / (SEQ / 2);
        s.fill(0); for (let v = a; v <= b; v++) { const q = (w * SEQ + v) * NC; for (let c = 0; c < NC; c++) s[c] += L[q + c]; }
        let mx = -Infinity; for (let c = 0; c < NC; c++) { s[c] /= K; if (s[c] > mx) mx = s[c]; }
        let z = 0; for (let c = 0; c < NC; c++) { s[c] = Math.exp(s[c] - mx); z += s[c]; }
        for (let c = 0; c < NC; c++) P[t * NC + c] += gew * s[c] / z; G[t] += gew;
      }
    }
    const pred = new Int32Array(Tm);
    for (let t = 0; t < Tm; t++) { let am = 0; for (let c = 0; c < NC; c++) { P[t * NC + c] /= G[t]; if (P[t * NC + c] > P[t * NC + am]) am = c; } pred[t] = am; }
    const segmente = [], rd = x => Math.round(x * 1e4) / 1e4;
    for (let i = 1, st = 0; i <= Tm; i++) if (i === Tm || pred[i] !== pred[st]) {
      segmente.push({ t: rd(st * FD), d: rd((i - st) * FD), v: labels[pred[st]] }); st = i;
    }
    sag('fertig');
    return { segmente, wahrsch: P, frame: FD, labels };
  }

  return { analysiere, merkmale, halbiere, labels };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Akkord;
