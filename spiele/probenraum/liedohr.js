// text.js — Liedtext zeitlich platzieren: Whisper tiny (ONNX Runtime Web) auf dem Gesangs-Stem.
// Ablauf: Erkennen mit Wort-Zeiten → Abgleich mit dem bekannten Text (Needleman-Wunsch + schwacher Zeit-Prior)
// → Lückenfüller (Abschnitte ohne Anker neu erkennen, erwarteter Text als Prompt) → Forced Alignment
// (bekannter Text, Cross-Attention-DTW, Fenster ≤20 s mit einer Zeile Kontext).
// Portiert aus der gemessenen Python/MLX-Pipeline (asr.py, luecken.py, zwangs.py, auswerten.py).
// Braucht das globale `ort` (onnxruntime-web 1.31). Keine Importe, kein DOM, läuft auch in Node.
// Modell: onnx-community/whisper-tiny_timestamped (Apache-2.0, aus openai/whisper-tiny).
const Liedohr = (() => {
  'use strict';
  const SR = 16000, NFFT = 400, HOP = 160, NMEL = 80, NFR = 3000, NS = 480000, NCTX = 448;
  const EOT = 50257, SOT = 50258, TRANSLATE = 50358, TRANSCRIBE = 50359, SOT_LM = 50360, SOT_PREV = 50361,
    NO_SPEECH = 50362, NO_TS = 50363, TS0 = 50364, NVOCAB = 51865;
  const LANGS = ['en', 'zh', 'de', 'es', 'ru', 'ko', 'fr', 'ja', 'pt', 'tr', 'pl', 'ca', 'nl', 'ar', 'sv', 'it', 'id', 'hi', 'fi', 'vi', 'he', 'uk', 'el', 'ms', 'cs', 'ro', 'da', 'hu', 'ta', 'no', 'th', 'ur', 'hr', 'bg', 'lt', 'la', 'mi', 'ml', 'cy', 'sk', 'te', 'fa', 'lv', 'bn', 'sr', 'az', 'sl', 'kn', 'et', 'mk', 'br', 'eu', 'is', 'hy', 'ne', 'mn', 'bs', 'kk', 'sq', 'sw', 'gl', 'mr', 'pa', 'si', 'km', 'sn', 'yo', 'so', 'af', 'oc', 'ka', 'be', 'tg', 'sd', 'gu', 'am', 'yi', 'lo', 'uz', 'fo', 'ht', 'ps', 'tk', 'nn', 'mt', 'sa', 'lb', 'my', 'bo', 'tl', 'mg', 'as', 'tt', 'haw', 'ln', 'ha', 'ba', 'jw', 'su'];
  const HEADS = [[2, 2], [3, 0], [3, 2], [3, 3], [3, 4], [3, 5]]; // Alignment-Heads whisper-tiny (Layer, Head)
  // Nicht-Sprach-Tokens (suppress_tokens "-1" aus config.json) + Steuer-Tokens, wie whisper DecodingTask
  const SUPPRESS = [1, 2, 7, 8, 9, 10, 14, 25, 26, 27, 28, 29, 31, 58, 59, 60, 61, 62, 63, 90, 91, 92, 93, 359, 503, 522, 542, 873, 893, 902, 918, 922, 931, 1350, 1853, 1982, 2460, 2627, 3246, 3253, 3268, 3536, 3846, 3961, 4183, 4667, 6585, 6647, 7273, 9061, 9383, 10428, 10929, 11938, 12033, 12331, 12562, 13793, 14157, 14635, 15265, 15618, 16553, 16604, 18362, 18956, 20075, 21675, 22520, 26130, 26161, 26435, 28279, 29464, 31650, 32302, 32470, 36865, 42863, 47425, 49870, 50254, 50258, 50358, 50359, 50360, 50361, 50362];
  const PUNCT_ASCII = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
  const PREPEND = '"\'“¿([{-', APPEND = '"\'.。,，!！?？:：”)]}、';
  const STD = { // Parameter der gemessenen Pipeline
    temperaturen: [0, 0.2, 0.4], kompression: 2.4, logprob: -1, stille: 0.6,
    lueckeWoerter: 6, lueckeSek: 5, promptWoerter: 120,
    span: 20, pre: 2, post: 3, ctx: 1, durchgaenge: 1, prior: 0.5, zuordnung: 'zeichen',
  };

  let ENC = null, DEC = null, TOK = null, opt = { ...STD };

  // ---------------------------------------------------------------- Tokenizer (byte-level BPE)
  function bauTokenizer(mergesText) {
    const bs = []; for (let i = 33; i <= 126; i++) bs.push(i); for (let i = 161; i <= 172; i++) bs.push(i); for (let i = 174; i <= 255; i++) bs.push(i);
    const cs = bs.slice(); let n = 0; for (let b = 0; b < 256; b++) if (!bs.includes(b)) { bs.push(b); cs.push(256 + n); n++; }
    const b2u = new Array(256), u2b = new Map(), id2s = [], s2id = new Map();
    for (let i = 0; i < 256; i++) { b2u[bs[i]] = String.fromCharCode(cs[i]); u2b.set(String.fromCharCode(cs[i]), bs[i]); }
    // Vokabular = 256 Byte-Tokens (in bytes_to_unicode-Reihenfolge) + ein Token je Merge (geprüft gegen vocab.json)
    for (let i = 0; i < 256; i++) { const s = String.fromCharCode(cs[i]); id2s.push(s); s2id.set(s, i); }
    const ranks = new Map(); const lines = mergesText.split('\n'); let r = 0;
    for (const l of lines) {
      if (!l || l.startsWith('#version')) continue;
      const sp = l.indexOf(' '); if (sp < 0) continue;
      ranks.set(l, r); const s = l.slice(0, sp) + l.slice(sp + 1); id2s.push(s); s2id.set(s, 256 + r); r++;
    }
    const cache = new Map();
    const pat = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
    const te = new TextEncoder(), td = new TextDecoder('utf-8', { fatal: false });
    function bpe(word) {
      if (cache.has(word)) return cache.get(word);
      let parts = Array.from(word);
      while (parts.length > 1) {
        let best = -1, bi = -1;
        for (let i = 0; i < parts.length - 1; i++) {
          const k = ranks.get(parts[i] + ' ' + parts[i + 1]);
          if (k !== undefined && (best < 0 || k < best)) { best = k; bi = i; }
        }
        if (bi < 0) break;
        const a = parts[bi], b = parts[bi + 1], np = [];
        for (let i = 0; i < parts.length;) {
          if (i < parts.length - 1 && parts[i] === a && parts[i + 1] === b) { np.push(a + b); i += 2; } else { np.push(parts[i]); i++; }
        }
        parts = np;
      }
      const ids = parts.map(p => s2id.get(p));
      cache.set(word, ids); return ids;
    }
    function encode(text) {
      const out = [];
      for (const m of text.matchAll(pat)) {
        const bytes = te.encode(m[0]); let u = ''; for (const b of bytes) u += b2u[b];
        for (const id of bpe(u)) out.push(id);
      }
      return out;
    }
    function special(id) {
      if (id === EOT) return '<|endoftext|>';
      if (id >= TS0) return '<|' + ((id - TS0) * 0.02).toFixed(2) + '|>';
      if (id >= 50259 && id < 50259 + LANGS.length) return '<|' + LANGS[id - 50259] + '|>';
      return ['<|startoftranscript|>'][id - SOT] || ({ 50358: '<|translate|>', 50359: '<|transcribe|>', 50360: '<|startoflm|>', 50361: '<|startofprev|>', 50362: '<|nocaptions|>', 50363: '<|notimestamps|>' })[id] || '';
    }
    // decode: Sondertokens als Text (wie decode_with_timestamps), Bytes als UTF-8 mit Ersatzzeichen
    function decode(ids, mitSonder) {
      let s = '', buf = [];
      const flush = () => { if (buf.length) { s += td.decode(new Uint8Array(buf)); buf = []; } };
      for (const id of ids) {
        if (id >= EOT) { if (mitSonder) { flush(); s += special(id); } continue; }
        const str = id2s[id]; if (str === undefined) continue;
        for (const ch of str) buf.push(u2b.get(ch));
      }
      flush(); return s;
    }
    return { encode, decode, n: id2s.length };
  }

  // ---------------------------------------------------------------- Audio: Resampler, Log-Mel
  function resample(x, von, nach) {
    if (von === nach) return x instanceof Float32Array ? x : Float32Array.from(x);
    // gemeinsamer Teiler → polyphase Fensterung-Sinc
    const g = (a, b) => b ? g(b, a % b) : a; const k = g(von, nach), L = nach / k, M = von / k;
    const fc = 0.5 * Math.min(1, nach / von) * 0.94; // Grenzfrequenz in Zyklen/Eingangssample
    const H = Math.ceil(16 / Math.min(1, nach / von)); // halbe Filterlänge in Eingangssamples
    const taps = 2 * H, out = new Float32Array(Math.floor(x.length * nach / von));
    const filt = new Float32Array(L * taps);
    for (let p = 0; p < L; p++) {
      const frac = (p * M % L) / L; let sum = 0;
      for (let t = 0; t < taps; t++) {
        const d = t - H + 1 - frac; const w = 0.5 + 0.5 * Math.cos(Math.PI * d / (H + 1));
        const s = d === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * d) / (Math.PI * d);
        filt[p * taps + t] = s * w; sum += s * w;
      }
      for (let t = 0; t < taps; t++) filt[p * taps + t] /= sum;
    }
    for (let n = 0; n < out.length; n++) {
      const p = n % L, base = Math.floor(n * M / L) - H + 1; let acc = 0; const o = p * taps;
      if (base >= 0 && base + taps <= x.length) for (let t = 0; t < taps; t++) acc += x[base + t] * filt[o + t];
      else for (let t = 0; t < taps; t++) { const i = base + t; if (i >= 0 && i < x.length) acc += x[i] * filt[o + t]; }
      out[n] = acc;
    }
    return out;
  }

  let MELF = null, WIN = null, TW = null;
  function melFilter() { // librosa.filters.mel(sr=16000, n_fft=400, n_mels=80), Slaney-Skala + Slaney-Norm
    const nb = NFFT / 2 + 1, f = new Float32Array(NMEL * nb);
    const fsp = 200 / 3, minLog = 1000, minLogMel = minLog / fsp, logstep = Math.log(6.4) / 27;
    const hz2mel = h => h >= minLog ? minLogMel + Math.log(h / minLog) / logstep : h / fsp;
    const mel2hz = m => m >= minLogMel ? minLog * Math.exp(logstep * (m - minLogMel)) : fsp * m;
    const mmax = hz2mel(SR / 2), pts = [];
    for (let i = 0; i < NMEL + 2; i++) pts.push(mel2hz(mmax * i / (NMEL + 1)));
    for (let m = 0; m < NMEL; m++) {
      const enorm = 2 / (pts[m + 2] - pts[m]);
      for (let k = 0; k < nb; k++) {
        const fr = k * SR / NFFT;
        const lo = (fr - pts[m]) / (pts[m + 1] - pts[m]), hi = (pts[m + 2] - fr) / (pts[m + 2] - pts[m + 1]);
        f[m * nb + k] = Math.max(0, Math.min(lo, hi)) * enorm;
      }
    }
    return f;
  }
  // FFT der Länge 400 (gemischte Radix 2/5), rekursiv
  function fft(xr, xi, n, s, xo, or, oi, o) {
    if (n === 1) { or[o] = xr[xo]; oi[o] = xi[xo]; return; }
    const p = n % 2 === 0 ? 2 : n % 5 === 0 ? 5 : n % 3 === 0 ? 3 : n, m = n / p, step = NFFT / n;
    for (let q = 0; q < p; q++) fft(xr, xi, m, s * p, xo + q * s, or, oi, o + q * m);
    const tr = new Float64Array(p), ti = new Float64Array(p);
    for (let k = 0; k < m; k++) {
      for (let q = 0; q < p; q++) { tr[q] = or[o + q * m + k]; ti[q] = oi[o + q * m + k]; }
      for (let u = 0; u < p; u++) {
        const kk = k + u * m; let ar = 0, ai = 0;
        for (let q = 0; q < p; q++) {
          const idx = (q * kk * step) % NFFT, c = TW[2 * idx], sn = TW[2 * idx + 1];
          ar += tr[q] * c - ti[q] * sn; ai += tr[q] * sn + ti[q] * c;
        }
        or[o + kk] = ar; oi[o + kk] = ai;
      }
    }
  }
  // log10-Mel aller Frames (Audio + 30 s Stille), Frame-weise [frames][80]; Normierung erst beim Fenster
  function logMel(a) {
    if (!MELF) {
      MELF = melFilter(); WIN = new Float64Array(NFFT); TW = new Float64Array(2 * NFFT);
      for (let i = 0; i < NFFT; i++) { WIN[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / NFFT); TW[2 * i] = Math.cos(-2 * Math.PI * i / NFFT); TW[2 * i + 1] = Math.sin(-2 * Math.PI * i / NFFT); }
    }
    const N = a.length + NS, x = new Float32Array(N + NFFT); const pad = NFFT / 2;
    x.set(a, pad);
    for (let i = 1; i <= pad; i++) x[pad - i] = a.length > i ? a[i] : 0; // Reflect-Padding vorn
    for (let i = 1; i <= pad; i++) x[pad + N - 1 + i] = 0; // hinten: Stille (Padding) reflektiert = 0
    const nf = Math.floor(N / HOP); // letzter Frame entfällt wie in Whisper
    const out = new Float32Array(nf * NMEL), nb = NFFT / 2 + 1;
    const xr = new Float64Array(NFFT), xi = new Float64Array(NFFT), or = new Float64Array(NFFT), oi = new Float64Array(NFFT), pw = new Float64Array(nb);
    for (let f = 0; f < nf; f++) {
      const o = f * HOP; let leer = true;
      for (let i = 0; i < NFFT; i++) { const v = x[o + i]; xr[i] = v * WIN[i]; xi[i] = 0; if (v !== 0) leer = false; }
      if (leer) { out.fill(-10, f * NMEL, (f + 1) * NMEL); continue; }
      fft(xr, xi, NFFT, 1, 0, or, oi, 0);
      for (let k = 0; k < nb; k++) pw[k] = or[k] * or[k] + oi[k] * oi[k];
      for (let m = 0; m < NMEL; m++) {
        let s = 0; const fo = m * nb; for (let k = 0; k < nb; k++) s += MELF[fo + k] * pw[k];
        out[f * NMEL + m] = Math.log10(Math.max(s, 1e-10));
      }
    }
    return { d: out, n: nf };
  }
  // Fenster [1,80,3000]: Frames f0..f0+len, max-8-Klemme mit `mx`, Rest mit 0 (normiert) aufgefüllt
  function fenster(L, f0, len, mx) {
    const t = new Float32Array(NMEL * NFR), lim = mx - 8;
    for (let f = 0; f < Math.min(len, NFR); f++) {
      const g = f0 + f; if (g >= L.n) break;
      for (let m = 0; m < NMEL; m++) { const v = L.d[g * NMEL + m]; t[m * NFR + f] = ((v > lim ? v : lim) + 4) / 4; }
    }
    return t;
  }
  function maxBereich(L, f0, f1) { let m = -Infinity; for (let i = f0 * NMEL; i < Math.min(f1, L.n) * NMEL; i++) if (L.d[i] > m) m = L.d[i]; return m; }

  // ---------------------------------------------------------------- Modell
  const LAYERS = 4, NH = 6, HD = 64;
  const ST = { enc: 0, encMs: 0, schritte: 0, schrittMs: 0, voll: 0, vollMs: 0 };
  async function encode(mel) {
    const t = Date.now();
    const r = await ENC.run({ input_features: new ort.Tensor('float32', mel, [1, NMEL, NFR]) });
    ST.enc++; ST.encMs += Date.now() - t;
    return r.last_hidden_state;
  }
  const leer = () => new ort.Tensor('float32', new Float32Array(0), [1, NH, 0, HD]);
  function ids(tokens) { return new ort.Tensor('int64', BigInt64Array.from(tokens.map(BigInt)), [1, tokens.length]); }
  // voller Durchlauf ohne Cache; fetches = gewünschte Ausgaben
  async function decVoll(tokens, encOut, fetches) {
    const feeds = { input_ids: ids(tokens), encoder_hidden_states: encOut, use_cache_branch: new ort.Tensor('bool', [false], [1]) };
    for (let l = 0; l < LAYERS; l++) for (const a of ['decoder', 'encoder']) for (const b of ['key', 'value']) feeds[`past_key_values.${l}.${a}.${b}`] = leer();
    const t = Date.now(); const r = await DEC.run(feeds, fetches); ST.voll++; ST.vollMs += Date.now() - t; return r;
  }
  const PRESENT = []; for (let l = 0; l < LAYERS; l++) for (const a of ['decoder', 'encoder']) for (const b of ['key', 'value']) PRESENT.push(`present.${l}.${a}.${b}`);
  const PRESENT_DEC = PRESENT.filter(n => n.includes('decoder'));

  // ---------------------------------------------------------------- Dekodieren (greedy/Sampling, Timestamp-Regeln wie mlx_whisper)
  let rng = 1;
  function zufall() { rng |= 0; rng = rng + 0x6D2B79F5 | 0; let t = Math.imul(rng ^ rng >>> 15, 1 | rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function logsumexp(x, a, b) { let m = -Infinity; for (let i = a; i < b; i++) if (x[i] > m) m = x[i]; if (m === -Infinity) return m; let s = 0; for (let i = a; i < b; i++) s += Math.exp(x[i] - m); return m + Math.log(s); }

  async function dekodiere(encOut, lang, prompt, temp, ohneTs) {
    const sot = [SOT, 50259 + LANGS.indexOf(lang), TRANSCRIBE]; if (ohneTs) sot.push(NO_TS);
    let init = sot.slice();
    if (prompt && prompt.length) init = [SOT_PREV, ...prompt.slice(-(NCTX / 2 - 1)), ...sot];
    const sampleBegin = init.length, sotIndex = init.indexOf(SOT), sampleLen = NCTX / 2;
    const tokens = init.slice(); let sum = 0, noSpeech = 0, kv = null, encKv = null;
    const logits = new Float32Array(NVOCAB);
    for (let step = 0; step < sampleLen; step++) {
      if (tokens.length > NCTX) break;
      let out;
      if (step === 0) {
        out = await decVoll(tokens, encOut, ['logits', ...PRESENT]);
        const L = out.logits.data, T = tokens.length;
        // no_speech-Wahrscheinlichkeit an der SOT-Position (ungefiltert)
        const o = sotIndex * NVOCAB; const lse = logsumexp(L, o, o + NVOCAB); noSpeech = Math.exp(L[o + NO_SPEECH] - lse);
        logits.set(L.subarray((T - 1) * NVOCAB, T * NVOCAB));
        encKv = {}; for (const n of PRESENT) if (n.includes('encoder')) encKv[n] = out[n];
      } else {
        const feeds = { input_ids: ids([tokens[tokens.length - 1]]), encoder_hidden_states: encOut, use_cache_branch: new ort.Tensor('bool', [true], [1]) };
        for (let l = 0; l < LAYERS; l++) for (const b of ['key', 'value']) {
          feeds[`past_key_values.${l}.decoder.${b}`] = kv[`present.${l}.decoder.${b}`];
          feeds[`past_key_values.${l}.encoder.${b}`] = encKv[`present.${l}.encoder.${b}`];
        }
        const t = Date.now(); out = await DEC.run(feeds, ['logits', ...PRESENT_DEC]); ST.schritte++; ST.schrittMs += Date.now() - t;
        logits.set(out.logits.data.subarray(0, NVOCAB));
      }
      kv = out;
      // Filter: SuppressBlank, SuppressTokens, ApplyTimestampRules
      if (tokens.length === sampleBegin) { logits[220] = -Infinity; logits[EOT] = -Infinity; }
      for (const s of SUPPRESS) logits[s] = -Infinity;
      if (!ohneTs) {
        const mask = new Uint8Array(NVOCAB); // 1 = -inf
        mask[NO_TS] = 1;
        const seq = tokens.slice(sampleBegin);
        const last = seq.length >= 1 && seq[seq.length - 1] >= TS0;
        const pen = seq.length < 2 || seq[seq.length - 2] >= TS0;
        if (last) { if (pen) mask.fill(1, TS0); else mask.fill(1, 0, EOT); }
        let lastTs = -1; for (let i = 0; i < seq.length; i++) if (seq[i] > TS0) lastTs = i;
        if (lastTs >= 0) { // (sic: Index statt Token, wie mlx_whisper)
          let lt = lastTs; if (!lt || pen) lt += 1; mask.fill(1, TS0, TS0 + lt);
        }
        if (tokens.length === sampleBegin) { mask.fill(1, 0, TS0); mask.fill(1, TS0 + 50 + 1); }
        const lse = logsumexp(logits, 0, NVOCAB);
        const tsl = logsumexp(logits, TS0, NVOCAB) - lse; let mt = -Infinity; for (let i = 0; i < TS0; i++) if (logits[i] > mt) mt = logits[i];
        if (tsl > mt - lse) mask.fill(1, 0, TS0);
        for (let i = 0; i < NVOCAB; i++) if (mask[i]) logits[i] = -Infinity;
      }
      let next;
      if (temp === 0) { let b = -Infinity; next = 0; for (let i = 0; i < NVOCAB; i++) if (logits[i] > b) { b = logits[i]; next = i; } }
      else {
        let m = -Infinity; for (let i = 0; i < NVOCAB; i++) if (logits[i] > m) m = logits[i];
        let s = 0; const p = new Float64Array(NVOCAB); for (let i = 0; i < NVOCAB; i++) { p[i] = Math.exp((logits[i] - m) / temp); s += p[i]; }
        let r = zufall() * s; next = NVOCAB - 1; for (let i = 0; i < NVOCAB; i++) { r -= p[i]; if (r <= 0) { next = i; break; } }
      }
      const lse = logsumexp(logits, 0, NVOCAB);
      sum += logits[next] - lse;
      tokens.push(next);
      if (next === EOT) break;
    }
    let res = tokens.slice(sampleBegin); const e = res.indexOf(EOT); if (e >= 0) res = res.slice(0, e);
    const text = TOK.decode(res).trim();
    return { tokens: res, text, avgLogprob: sum / (res.length + 1), noSpeech, temp, kompression: await kompression(text) };
  }
  async function kompression(text) {
    const b = new TextEncoder().encode(text); if (!b.length) return 0;
    if (typeof CompressionStream === 'undefined') return 1;
    const cs = new CompressionStream('deflate'); const w = cs.writable.getWriter(); w.write(b); w.close();
    const buf = await new Response(cs.readable).arrayBuffer(); return b.length / buf.byteLength;
  }
  async function mitRueckfall(encOut, lang, prompt) {
    let r = null;
    for (const t of opt.temperaturen) {
      r = await dekodiere(encOut, lang, prompt, t, false);
      let fb = false;
      if (r.kompression > opt.kompression) fb = true;
      if (r.avgLogprob < opt.logprob) fb = true;
      if (r.noSpeech > opt.stille) fb = false;
      if (!fb) break;
    }
    return r;
  }

  // ---------------------------------------------------------------- Wort-Zeiten: Cross-Attention + Medianfilter + DTW
  function median7(row, n, w) {
    const p = w >> 1; if (n <= p) return row.slice();
    const ext = new Float32Array(n + 2 * p);
    for (let i = 0; i < n; i++) ext[p + i] = row[i];
    for (let i = 1; i <= p; i++) { ext[p - i] = row[i]; ext[p + n - 1 + i] = row[n - 1 - i]; }
    const out = new Float32Array(n), win = new Float32Array(w);
    for (let i = 0; i < n; i++) { for (let k = 0; k < w; k++) win[k] = ext[i + k]; win.sort(); out[i] = win[p]; }
    return out;
  }
  function dtw(x, N, M) { // x: Kosten [N][M]
    const cost = new Float64Array((N + 1) * (M + 1)).fill(Infinity), tr = new Int8Array((N + 1) * (M + 1)).fill(-1), W = M + 1;
    cost[0] = 0;
    for (let j = 1; j <= M; j++) for (let i = 1; i <= N; i++) {
      const c0 = cost[(i - 1) * W + j - 1], c1 = cost[(i - 1) * W + j], c2 = cost[i * W + j - 1]; let c, t;
      if (c0 < c1 && c0 < c2) { c = c0; t = 0; } else if (c1 < c0 && c1 < c2) { c = c1; t = 1; } else { c = c2; t = 2; }
      cost[i * W + j] = x[(i - 1) * M + j - 1] + c; tr[i * W + j] = t;
    }
    for (let j = 0; j <= M; j++) tr[j] = 2; for (let i = 0; i <= N; i++) tr[i * W] = 1;
    let i = N, j = M; const ti = [], tj = [];
    while (i > 0 || j > 0) { ti.push(i - 1); tj.push(j - 1); const t = tr[i * W + j]; if (t === 0) { i--; j--; } else if (t === 1) i--; else j--; }
    return [ti.reverse(), tj.reverse()];
  }
  function teileWoerter(tokens, lang) { // split_tokens_on_spaces (bzw. unicode für zh/ja/…)
    const full = TOK.decode(tokens, true), R = '\ufffd'; const sw = [], st = []; let cur = [], off = 0;
    for (const t of tokens) {
      cur.push(t); const d = TOK.decode(cur, true); const ri = d.indexOf(R);
      if (ri < 0 || full[off + ri] === R) { sw.push(d); st.push(cur); cur = []; off += d.length; }
    }
    if (['zh', 'ja', 'th', 'lo', 'my', 'yue'].includes(lang)) return [sw, st];
    const w = [], wt = [];
    for (let k = 0; k < sw.length; k++) {
      const s = sw[k], special = st[k][0] >= EOT, sp = s.startsWith(' '), pu = PUNCT_ASCII.includes(s.trim());
      if (special || sp || pu || !w.length) { w.push(s); wt.push(st[k].slice()); } else { w[w.length - 1] += s; wt[wt.length - 1].push(...st[k]); }
    }
    return [w, wt];
  }
  // find_alignment: Text-Tokens gegen ein Fenster; liefert [{word,tokens,start,end,p}]
  async function findeAusrichtung(encOut, lang, textTokens, numFrames, mitProb) {
    if (!textTokens.length) return [];
    const sot = [SOT, 50259 + LANGS.indexOf(lang), TRANSCRIBE];
    const tokens = [...sot, NO_TS, ...textTokens, EOT], T = tokens.length;
    if (T > NCTX) return null;
    const layers = [...new Set(HEADS.map(h => h[0]))];
    const fetch = layers.map(l => `cross_attentions.${l}`); if (mitProb) fetch.push('logits');
    const out = await decVoll(tokens, encOut, fetch);
    let probs = null;
    if (mitProb) {
      const L = out.logits.data; probs = [];
      for (let k = 0; k < textTokens.length; k++) {
        const o = (sot.length + k) * NVOCAB; const lse = logsumexp(L, o, o + EOT); probs.push(Math.exp(L[o + textTokens[k]] - lse));
      }
    }
    const F = numFrames >> 1; if (F < 1) return null;
    const mat = new Float64Array(T * F);
    for (const [l, h] of HEADS) {
      const A = out[`cross_attentions.${l}`].data; // [1,6,T,1500], softmax über 1500
      const w = new Float32Array(T * F);
      for (let t = 0; t < T; t++) { // Softmax über die ersten F Frames = renormieren
        const o = (h * T + t) * 1500; let s = 0; for (let f = 0; f < F; f++) s += A[o + f];
        for (let f = 0; f < F; f++) w[t * F + f] = A[o + f] / s;
      }
      for (let f = 0; f < F; f++) { // Standardisieren über Tokens
        let m = 0; for (let t = 0; t < T; t++) m += w[t * F + f]; m /= T;
        let v = 0; for (let t = 0; t < T; t++) { const d = w[t * F + f] - m; v += d * d; } const sd = Math.sqrt(v / T);
        for (let t = 0; t < T; t++) w[t * F + f] = (w[t * F + f] - m) / sd;
      }
      for (let t = 0; t < T; t++) { const r = median7(w.subarray(t * F, (t + 1) * F), F, 7); for (let f = 0; f < F; f++) mat[t * F + f] += r[f] / HEADS.length; }
    }
    const N = T - sot.length - 1, x = new Float64Array(N * F);
    for (let i = 0; i < N; i++) for (let f = 0; f < F; f++) x[i * F + f] = -mat[(sot.length + i) * F + f];
    const [ti, tj] = dtw(x, N, F);
    const jt = []; for (let k = 0; k < ti.length; k++) if (k === 0 || ti[k] !== ti[k - 1]) jt.push(tj[k] / 50);
    const [words, wtoks] = teileWoerter([...textTokens, EOT], lang);
    if (wtoks.length <= 1) return [];
    const wb = [0]; for (let k = 0; k < wtoks.length - 1; k++) wb.push(wb[k] + wtoks[k].length);
    const res = [];
    for (let k = 0; k < wb.length - 1; k++) {
      let p = null; if (probs) { p = 0; for (let q = wb[k]; q < wb[k + 1]; q++) p += probs[q]; p /= (wb[k + 1] - wb[k]); }
      res.push({ word: words[k], tokens: wtoks[k], start: jt[wb[k]], end: jt[wb[k + 1]], p });
    }
    return res;
  }
  function median(a) { if (!a.length) return NaN; const s = Float64Array.from(a).sort(); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function mergePunct(al) {
    let i = al.length - 2, j = al.length - 1;
    while (i >= 0) {
      const a = al[i], b = al[j];
      if (a.word.startsWith(' ') && PREPEND.includes(a.word.trim())) { b.word = a.word + b.word; b.tokens = a.tokens.concat(b.tokens); a.word = ''; a.tokens = []; } else j = i;
      i--;
    }
    i = 0; j = 1;
    while (j < al.length) {
      const a = al[i], b = al[j];
      if (!a.word.endsWith(' ') && APPEND.includes(b.word)) { a.word = a.word + b.word; a.tokens = a.tokens.concat(b.tokens); b.word = ''; b.tokens = []; } else i = j;
      j++;
    }
  }
  async function wortZeiten(segs, encOut, lang, numFrames, lastSpeech) {
    if (!segs.length) return lastSpeech;
    const perSeg = segs.map(s => s.tokens.filter(t => t < EOT)), all = perSeg.flat();
    const al = (await findeAusrichtung(encOut, lang, all, numFrames, false)) || [];
    const durs = al.map(t => t.end - t.start).filter(d => d !== 0);
    let md = durs.length ? median(durs) : 0; md = Math.min(0.7, md); const maxd = md * 2;
    if (durs.length) {
      const se = '.。!！?？';
      for (let i = 1; i < al.length; i++) if (al[i].end - al[i].start > maxd) {
        if (se.includes(al[i].word)) al[i].end = al[i].start + maxd; else if (se.includes(al[i - 1].word)) al[i].start = al[i].end - maxd;
      }
    }
    mergePunct(al);
    const off = segs[0].seek * HOP / SR; let wi = 0;
    const r2 = x => Math.round(x * 100) / 100;
    for (let si = 0; si < segs.length; si++) {
      const seg = segs[si], tt = perSeg[si]; let saved = 0; const words = [];
      while (wi < al.length && saved < tt.length) {
        const t = al[wi]; if (t.word) words.push({ w: t.word, s: r2(off + t.start), e: r2(off + t.end) });
        saved += t.tokens.length; wi++;
      }
      if (words.length) {
        if (words[0].e - lastSpeech > md * 4 && (words[0].e - words[0].s > maxd || (words.length > 1 && words[1].e - words[0].s > maxd * 2))) {
          if (words.length > 1 && words[1].e - words[1].s > maxd) { const b = Math.max(words[1].e / 2, words[1].e - maxd); words[0].e = words[1].s = b; }
          words[0].s = Math.max(0, words[0].e - maxd);
        }
        if (seg.start < words[0].e && seg.start - 0.5 > words[0].s) words[0].s = Math.max(0, Math.min(words[0].e - md, seg.start)); else seg.start = words[0].s;
        const lw = words[words.length - 1];
        if (seg.end > lw.s && seg.end + 0.5 < lw.e) lw.e = Math.max(lw.s + md, seg.end); else seg.end = lw.e;
        lastSpeech = seg.end;
      }
      seg.words = words;
    }
    return lastSpeech;
  }

  // ---------------------------------------------------------------- Transkribieren (Schleife wie mlx_whisper.transcribe)
  async function transkribiere(L, lang, { clip = null, prompt = null, bedingt = false, melde = null, anteil = [0, 1] } = {}) {
    const content = L.n - NFR; const gmax = maxBereich(L, 0, L.n);
    let seek = 0, end = content;
    if (clip) { seek = Math.round(clip[0] * 100); end = Math.min(content, Math.round(clip[1] * 100)); }
    const start0 = seek;
    const allTokens = [], segments = []; let promptReset = 0, lastSpeech = 0;
    if (prompt) allTokens.push(...TOK.encode(' ' + prompt.trim()));
    while (seek < end) {
      const toff = seek * HOP / SR, size = Math.min(NFR, content - seek, end - seek);
      const mel = fenster(L, seek, size, gmax);
      const encOut = await encode(mel);
      const r = await mitRueckfall(encOut, lang, allTokens.slice(promptReset));
      if (r.noSpeech > opt.stille && !(r.avgLogprob > opt.logprob)) { seek += size; continue; }
      const toks = r.tokens, isTs = toks.map(t => t >= TS0);
      const single = isTs.length >= 2 ? (!isTs[isTs.length - 2] && isTs[isTs.length - 1]) : (isTs.length === 1 && isTs[0] && false);
      const cons = []; for (let k = 1; k < toks.length; k++) if (isTs[k - 1] && isTs[k]) cons.push(k);
      const cur = [];
      const neu = (s, e, tk) => ({ seek, start: s, end: e, tokens: tk, text: TOK.decode(tk.filter(t => t < EOT)), words: [], lp: r.avgLogprob });
      if (cons.length) {
        const sl = cons.slice(); if (single) sl.push(toks.length);
        let last = 0;
        for (const c of sl) { const st = toks.slice(last, c); cur.push(neu(toff + (st[0] - TS0) * 0.02, toff + (st[st.length - 1] - TS0) * 0.02, st)); last = c; }
        if (single) seek += size; else seek += (toks[last - 1] - TS0) * 2;
      } else {
        let dur = size * HOP / SR; const ts = toks.filter(t => t >= TS0);
        if (ts.length && ts[ts.length - 1] !== TS0) dur = (ts[ts.length - 1] - TS0) * 0.02;
        cur.push(neu(toff, toff + dur, toks)); seek += size;
      }
      lastSpeech = await wortZeiten(cur, encOut, lang, size, lastSpeech);
      if (!single) {
        let lwe = null; for (const s of cur) for (const w of s.words) lwe = w.e;
        if (lwe !== null && lwe > toff) seek = Math.round(lwe * 100);
      }
      { let lwe = null; for (const s of cur) for (const w of s.words) lwe = w.e; if (lwe !== null) lastSpeech = lwe; }
      for (const s of cur) if (s.start === s.end || !s.text.trim()) { s.text = ''; s.tokens = []; s.words = []; }
      segments.push(...cur);
      for (const s of cur) allTokens.push(...s.tokens);
      if (!bedingt || r.temp > 0.5) promptReset = allTokens.length;
      if (melde) melde('erkenne', anteil[0] + (anteil[1] - anteil[0]) * Math.min(1, (seek - start0) / Math.max(1, end - start0)));
    }
    return segments;
  }
  async function erkenneSprache(L, f0) {
    const mel = fenster(L, f0, Math.min(NFR, L.n - NFR - f0), maxBereich(L, 0, L.n));
    const encOut = await encode(mel);
    const out = await decVoll([SOT], encOut, ['logits']);
    const Lg = out.logits.data; let b = -Infinity, bi = 0;
    for (let i = 0; i < LANGS.length; i++) if (Lg[50259 + i] > b) { b = Lg[50259 + i]; bi = i; }
    return LANGS[bi];
  }

  // ---------------------------------------------------------------- Abgleich mit dem bekannten Text (auswerten.py)
  function norm(w) { return w.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]/g, ''); }
  function sim(a, b) {
    if (!a || !b) return 0; if (a === b) return 1;
    const la = a.length, lb = b.length, d = []; for (let j = 0; j <= lb; j++) d.push(j);
    for (let i = 1; i <= la; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= lb; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1] ? 1 : 0)); p = t; } }
    const r = 1 - d[lb] / Math.max(la, lb); return r >= 0.5 ? r : 0;
  }
  function align(ref, hyp, prior, htime, lam) {
    const n = ref.length, m = hyp.length; if (!n || !m) return [];
    const cache = new Map(), Sm = new Float64Array(n * m);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = ref[i] + '\u0000' + hyp[j]; let v = cache.get(k); if (v === undefined) { v = sim(ref[i], hyp[j]); cache.set(k, v); } Sm[i * m + j] = v; }
    const G = -0.3, W = m + 1, D = new Float64Array((n + 1) * W), B = new Int8Array((n + 1) * W);
    for (let i = 1; i <= n; i++) { D[i * W] = G * i; B[i * W] = 1; }
    for (let j = 1; j <= m; j++) { D[j] = G * j; B[j] = 2; }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const sv = Sm[(i - 1) * m + j - 1]; const P = lam ? lam * Math.min(Math.abs(htime[j - 1] - prior[i - 1]) / 30, 1) : 0;
      const c = D[(i - 1) * W + j - 1] + (sv > 0 ? (sv * 2 - 1) - P : -1), a = D[(i - 1) * W + j] + G, b = D[i * W + j - 1] + G;
      if (c >= a && c >= b) { D[i * W + j] = c; B[i * W + j] = 0; } else if (a >= b) { D[i * W + j] = a; B[i * W + j] = 1; } else { D[i * W + j] = b; B[i * W + j] = 2; }
    }
    let i = n, j = m; const pairs = [];
    while (i > 0 || j > 0) {
      const t = B[i * W + j];
      if (t === 0) { if (Sm[(i - 1) * m + j - 1] > 0) pairs.push([i - 1, j - 1]); i--; j--; } else if (t === 1) i--; else j--;
    }
    return pairs.reverse();
  }
  function perzentil(a, q) { const s = Float64Array.from(a).sort(); const p = (s.length - 1) * q / 100, lo = Math.floor(p), hi = Math.ceil(p); return s[lo] + (s[hi] - s[lo]) * (p - lo); }
  function aktiv(a) { // 50-ms-Frames, stimmaktiv = > p95 − 25 dB, um ±2 Frames geweitet
    const hop = 800, n = Math.floor(a.length / hop), db = new Float64Array(n);
    for (let f = 0; f < n; f++) { let s = 0; for (let i = f * hop; i < (f + 1) * hop; i++) s += a[i] * a[i]; db[f] = 10 * Math.log10(s / hop + 1e-10); }
    const thr = perzentil(db, 95) - 25, act = new Uint8Array(n), out = new Uint8Array(n);
    for (let f = 0; f < n; f++) act[f] = db[f] > thr ? 1 : 0;
    for (let f = 0; f < n; f++) { let s = 0; for (let k = -2; k <= 2; k++) { const g = f + k; if (g >= 0 && g < n) s += act[g]; } out[f] = s > 0 ? 1 : 0; }
    const tt = []; for (let f = 0; f < n; f++) if (out[f]) tt.push(f * 0.05);
    return tt;
  }
  function energieBaseline(tt, words, dur) {
    const ch = words.map(w => w.length + 1), tot = ch.reduce((a, b) => a + b, 0); const out = new Float64Array(words.length); let c = 0;
    for (let i = 0; i < words.length; i++) {
      const pos = c / tot; c += ch[i];
      out[i] = tt.length ? tt[Math.min(tt.length - 1, Math.max(0, Math.floor(pos * tt.length)))] : pos * dur;
    }
    return out;
  }
  function fillVad(words, anchors, tt) {
    const n = words.length, t = new Float64Array(n).fill(NaN);
    const idx = [...anchors.keys()].sort((a, b) => a - b), keep = [];
    for (const i of idx) if (!keep.length || anchors.get(i) >= anchors.get(keep[keep.length - 1])) keep.push(i);
    if (!keep.length) return t;
    for (const i of keep) t[i] = anchors.get(i);
    const ch = words.map(w => w.length + 1);
    const bounds = [[-1, null], ...keep.map(i => [i, anchors.get(i)]), [n, null]];
    for (let q = 0; q < bounds.length - 1; q++) {
      const ia = bounds[q][0], ib = bounds[q + 1][0]; let ta = bounds[q][1], tb = bounds[q + 1][1];
      if (ib - ia <= 1) continue;
      if (ta === null) ta = tb - 0.4 * (ib - ia) - 1;
      if (tb === null) tb = ta + 0.4 * (ib - ia) + 1;
      const seg = tt.filter(x => x >= ta && x < tb);
      const pos = [];
      if (ia >= 0) { let tot = 0; for (let i = ia; i < ib; i++) tot += ch[i]; let c = 0; for (let i = ia; i < ib - 1; i++) { c += ch[i]; pos.push(c / tot); } }
      else { let tot = 0; for (let i = ia + 1; i < ib; i++) tot += ch[i]; let c = 0; for (let i = ia + 1; i < ib; i++) { pos.push(c / tot); c += ch[i]; } }
      for (let k = 0; k < pos.length; k++) {
        const i = ia + 1 + k;
        t[i] = seg.length < 2 ? ta + pos[k] * (tb - ta) : seg[Math.min(seg.length - 1, Math.max(0, Math.floor(pos[k] * seg.length)))];
      }
    }
    return t;
  }
  function ausAsr(words, hyp, tt, dur) {
    const ref = words.map(norm), hw = hyp.filter(x => norm(x.w));
    const pairs = align(ref, hw.map(x => norm(x.w)), energieBaseline(tt, words, dur), hw.map(x => x.s), opt.prior);
    const anchors = new Map(); for (const [i, j] of pairs) anchors.set(i, hw[j].s);
    return { est: fillVad(words, anchors, tt), pairs };
  }

  // ---------------------------------------------------------------- Lückenfüller (luecken.py)
  async function lueckenFuellen(L, a16, words, hyp, tt, lang, melde) {
    const dur = a16.length / SR, ref = words.map(norm), hw = hyp.filter(x => norm(x.w));
    const pairs = align(ref, hw.map(x => norm(x.w)), energieBaseline(tt, words, dur), hw.map(x => x.s), opt.prior);
    const anc = [[-1, 0], ...pairs.map(([i, j]) => [i, hw[j].s]), [ref.length, dur]];
    const mono = [anc[0]]; for (const x of anc.slice(1)) if (x[1] >= mono[mono.length - 1][1]) mono.push(x);
    let neu = hw.slice(); let n = 0;
    const gaps = []; for (let k = 0; k < mono.length - 1; k++) { const [ia, ta] = mono[k], [ib, tb] = mono[k + 1]; if (ib - ia - 1 >= opt.lueckeWoerter && tb - ta >= opt.lueckeSek) gaps.push([ia, ta, ib, tb]); }
    for (const [ia, ta, ib, tb] of gaps) {
      const t0 = ta + (ia >= 0 ? 0.2 : 0), t1 = tb;
      let prompt = words.slice(ia + 1, ib); if (prompt.length > opt.promptWoerter) prompt = prompt.slice(0, opt.promptWoerter);
      const segs = await transkribiere(L, lang, { clip: [t0, t1], prompt: prompt.join(' '), bedingt: true });
      const nw = segs.flatMap(s => s.words).filter(x => t0 - 0.5 <= x.s && x.s <= t1 + 0.5);
      neu = neu.filter(x => !(t0 < x.s && x.s < t1)).concat(nw); n++;
      if (melde) melde('luecken', n / gaps.length);
    }
    neu.sort((x, y) => x.s - y.s);
    return { words: neu, luecken: gaps.length };
  }

  // ---------------------------------------------------------------- Forced Alignment (zwangs.py)
  // Python-Original: Wörter der DTW-Ausrichtung 1:1 den Liedtext-Wörtern zuordnen, sonst Fenster verwerfen
  function nachAnzahl(al, n) { al = al.filter(x => x.word.trim()); return al.length === n ? al : null; }
  // Neu: über Zeichenpositionen zuordnen (Whisper trennt „j'ai“, „pa'“, „(oh)“ anders als Leerzeichen) → Fenster gehen nicht verloren
  function nachZeichen(al, ws) {
    const ab = []; let pos = 0;
    for (const x of al) { ab.push([pos, pos + x.word.length]); pos += x.word.length; }
    const text = ' ' + ws.join(' '); if (pos !== text.length) return null;
    const out = []; let c = 0, k = 0;
    for (const w of ws) {
      const a = c + 1, e = a + w.length - 1; c = e + 1; // erstes/letztes Zeichen des Worts
      while (k < al.length && ab[k][1] <= a) k++;
      let m = k; while (m < al.length && ab[m][1] <= e) m++;
      if (k >= al.length) return null;
      const mm = Math.min(m, al.length - 1); let p = 0, n = 0;
      for (let q = k; q <= mm; q++) if (al[q].p !== null) { p += al[q].p; n++; }
      out.push({ start: al[k].start, end: al[mm].end, p: n ? p / n : null });
    }
    return out;
  }
  async function zwangsAusrichten(L, a16, words, lidx, est, lang, melde) {
    const dur = a16.length / SR, nl = lidx.length, ends = [...lidx.slice(1), words.length];
    let ende = new Float64Array(words.length).fill(NaN), prob = new Float64Array(words.length).fill(NaN), ok = new Uint8Array(words.length);
    let fenster_n = 0;
    for (let pass = 0; pass < opt.durchgaenge; pass++) {
      const res = Float64Array.from(est); let i = 0;
      ende.fill(NaN); prob.fill(NaN); ok.fill(0);
      while (i < nl) {
        const c = Math.max(0, i - opt.ctx); let j = i + 1;
        while (j < nl && (est[ends[j] - 1] + 1) - est[lidx[c]] <= opt.span) j++;
        const wc = lidx[c], w0 = lidx[i], w1 = ends[j - 1];
        const t0 = Math.max(0, est[wc] - opt.pre);
        let t1 = Math.min(dur, Math.max(est[w1 - 1] + 1, est[w0] + 1) + opt.post); t1 = Math.min(t1, t0 + 30);
        const f0 = Math.floor(Math.floor(t0 * SR) / HOP);
        const mel = fenster(L, f0, NFR, maxBereich(L, f0, f0 + NFR));
        const nf = Math.round((t1 - t0) * 100);
        const toks = TOK.encode(' ' + words.slice(wc, w1).join(' '));
        const encOut = await encode(mel); fenster_n++;
        let al = await findeAusrichtung(encOut, lang, toks, nf, true);
        if (al) {
          const toff = f0 * HOP / SR;
          const z = opt.zuordnung === 'anzahl' ? nachAnzahl(al, w1 - wc) : nachZeichen(al, words.slice(wc, w1));
          if (z) {
            const st = z.map(x => toff + x.start), en = z.map(x => toff + x.end);
            if (wc === w0 && w0 === 0) st[0] = Math.max(st[0], en[0] - 0.4);
            for (let k = w0; k < w1; k++) { res[k] = st[k - wc]; ende[k] = en[k - wc]; prob[k] = z[k - wc].p; ok[k] = 1; }
          }
        }
        if (melde) melde('ausrichten', (pass + i / nl) / opt.durchgaenge);
        i = j;
      }
      est = res;
    }
    return { est, ende, prob, ok, fenster: fenster_n };
  }

  // ---------------------------------------------------------------- Modell-Container (.liedohr): Graph + k-Bit-Gewichte → fp32
  function f16(h) {
    const s = h >> 15, e = (h >> 10) & 31, m = h & 1023;
    if (e === 0) return (s ? -1 : 1) * m * 5.960464477539063e-8;
    if (e === 31) return m ? NaN : (s ? -Infinity : Infinity);
    return (s ? -1 : 1) * (1 + m / 1024) * Math.pow(2, e - 15);
  }
  function entpacke(b) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), kl = dv.getUint32(4, true);
    const kopf = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + kl)));
    const g0 = 8 + kl, graph = b.subarray(g0, g0 + kopf.graph), d0 = g0 + kopf.graph;
    const w = new Uint8Array(kopf.wbin), wf = new Float32Array(w.buffer, 0, kopf.wbin >> 2);
    const tab = new Float32Array(65536); for (let i = 0; i < 65536; i++) tab[i] = f16(i);
    for (const t of kopf.tensoren) {
      if (t.art === 'roh') w.set(b.subarray(d0 + t.pos, d0 + t.pos + t.n), t.off);
      else if (t.art === 'kopie') w.copyWithin(t.off, t.von, t.von + t.n);
      else {
        const ng = Math.ceil(t.werte / t.g), p = d0 + t.pos, cb = p + 4 * ng, B = t.bits, mask = (1 << B) - 1, o = t.off >> 2;
        for (let gi = 0; gi < ng; gi++) {
          const lo = tab[b[p + 2 * gi] | b[p + 2 * gi + 1] << 8], st = tab[b[p + 2 * ng + 2 * gi] | b[p + 2 * ng + 2 * gi + 1] << 8];
          const i0 = gi * t.g, i1 = Math.min(t.werte, i0 + t.g);
          for (let i = i0; i < i1; i++) {
            const bp = i * B, by = cb + (bp >> 3), sh = bp & 7;
            const v = ((b[by] | b[by + 1] << 8 | b[by + 2] << 16) >> sh) & mask;
            wf[o + i] = v * st + lo;
          }
        }
      }
    }
    return { graph, w };
  }
  async function sitzung(b, so) {
    if (b[0] === 0x4C && b[1] === 0x44 && b[2] === 0x4F && b[3] === 0x48) { // 'LDOH'
      const { graph, w } = entpacke(b);
      return ort.InferenceSession.create(graph, { ...so, externalData: [{ path: 'w.bin', data: w }] });
    }
    return ort.InferenceSession.create(b, so);
  }

  // ---------------------------------------------------------------- Öffentliche API
  async function lade(holeDatei, optionen = {}) {
    opt = { ...STD, ...(optionen.parameter || {}) };
    const so = { executionProviders: ['wasm'], graphOptimizationLevel: 'all', ...(optionen.session || {}) };
    const bytes = async n => { const b = await holeDatei(n); return b instanceof Uint8Array ? b : new Uint8Array(b); };
    const enc = optionen.encoder || 'whisper-tiny-encoder.liedohr', dec = optionen.decoder || 'whisper-tiny-decoder.liedohr';
    ENC = await sitzung(await bytes(enc), so);
    DEC = await sitzung(await bytes(dec), so);
    const m = await bytes('whisper-merges.txt');
    TOK = bauTokenizer(new TextDecoder().decode(m));
    if (TOK.n !== 50256) throw new Error('Tokenizer: unerwartete Größe ' + TOK.n);
    return true;
  }

  // gesang: Float32Array mono; zeilen: Array von Strings (leer → nur erkennen); sprache: 'en'|… oder null
  // optionen: { rate: 44100, seed }
  async function ausrichten(gesang, zeilen, sprache, melde, optionen = {}) {
    if (!ENC) throw new Error('Liedohr.lade() zuerst');
    const t0 = Date.now(); rng = optionen.seed || 1; for (const k in ST) ST[k] = 0;
    const sag = (phase, anteil) => { if (melde) try { melde(phase, anteil); } catch (e) { } };
    sag('vorbereiten', 0);
    const a16 = resample(gesang, optionen.rate || 44100, SR);
    const dur = a16.length / SR;
    const L = logMel(a16), tt = aktiv(a16);
    let lang = sprache && LANGS.includes(sprache) ? sprache : null;
    if (!lang) lang = await erkenneSprache(L, Math.max(0, Math.min(L.n - 2 * NFR, Math.round((tt.length ? tt[0] : 0) * 100))));
    // 1. Erkennen
    const segs = await transkribiere(L, lang, { melde: (p, a) => sag('erkennen', a) });
    const hyp = segs.flatMap(s => s.words);
    const info = { sprache: lang, dauer: dur, erkannt: hyp.length };
    zeilen = (zeilen || []).map(z => String(z));
    const nichtLeer = zeilen.map((z, i) => [z.trim().split(/\s+/).filter(Boolean), i]).filter(([w]) => w.length);
    if (!nichtLeer.length) {
      info.sek = (Date.now() - t0) / 1000;
      const zl = zeilenAusSegmenten(segs);
      return {
        zeilen: zl.map(({ ws, lp }) => ({ text: ws.map(w => w.w).join(' '), t: r3(ws[0].s), ende: r3(ws[ws.length - 1].e), sicher: r3(Math.max(0, Math.min(1, Math.exp(lp || 0)))) })),
        woerter: zl.flatMap(({ ws }, zeile) => ws.map(w => ({ w: w.w, t: r3(w.s), ende: r3(w.e), zeile }))), info,
      };
    }
    const words = [], lidx = [], lnr = []; const zeileVon = [];
    for (const [ws, i] of nichtLeer) { lidx.push(words.length); lnr.push(i); for (const w of ws) { words.push(w); zeileVon.push(i); } }
    // 2. Lückenfüller
    sag('luecken', 0);
    const g = await lueckenFuellen(L, a16, words, hyp, tt, lang, (p, a) => sag('luecken', a));
    info.luecken = g.luecken;
    // 3. Abgleich → Schätzung
    let { est, pairs } = ausAsr(words, g.words, tt, dur);
    if (est.every(Number.isNaN)) est = energieBaseline(tt, words, dur);
    const s1 = Float64Array.from(est); const anker = new Uint8Array(words.length); for (const [i] of pairs) anker[i] = 1;
    info.treffer = pairs.length / words.length;
    // 4. Forced Alignment
    sag('ausrichten', 0);
    const fa = await zwangsAusrichten(L, a16, words, lidx, est, lang, (p, a) => sag('ausrichten', a));
    est = fa.est; info.fenster = fa.fenster;
    // Ergebnis
    const woerter = words.map((w, k) => {
      const nxt = k + 1 < words.length ? est[k + 1] : est[k] + 0.4;
      let e = Number.isFinite(fa.ende[k]) ? fa.ende[k] : Math.min(est[k] + 0.6, Math.max(est[k] + 0.1, nxt));
      if (e < est[k]) e = est[k];
      return { w, t: r3(est[k]), ende: r3(e), zeile: zeileVon[k] };
    });
    const out = [];
    for (let li = 0, q = 0; li < zeilen.length; li++) {
      if (q < lnr.length && lnr[q] === li) {
        const a = lidx[q], b = q + 1 < lidx.length ? lidx[q + 1] : words.length;
        out.push({ text: zeilen[li], t: r3(est[a]), ende: woerter[b - 1].ende, sicher: r3(sicherheit(a, b, fa, anker, s1, est)) });
        q++;
      } else out.push({ text: zeilen[li], t: null, ende: null, sicher: 0 });
    }
    // leere Zeilen: Zeit der nächsten Zeile übernehmen
    for (let i = out.length - 1; i >= 0; i--) if (out[i].t === null) { const n = out[i + 1]; out[i].t = n ? n.t : (out[i - 1] ? out[i - 1].ende : 0); out[i].ende = out[i].t; }
    info.sek = (Date.now() - t0) / 1000; info.profil = { ...ST };
    sag('fertig', 1);
    return { zeilen: out, woerter, info };
  }
  // Mitgehörter Text: Wortstücke zu Wörtern fügen, lange Abschnitte an der größten Atempause in singbare Zeilen teilen
  function zeilenAusSegmenten(segs) {
    const aus = [], laenge = ws => ws.reduce((n, w) => n + w.w.length + 1, -1);
    const teile = (ws, lp) => {
      let k = 0, best = -1;
      if (laenge(ws) > 46) for (let i = 1; i < ws.length; i++) {
        const l = laenge(ws.slice(0, i)) / laenge(ws); if (l < 0.25 || l > 0.75) continue;
        const wert = Math.max(0, ws[i].s - ws[i - 1].e) + (/[,.!?;:]$/.test(ws[i - 1].w) ? 0.5 : 0) - 0.3 * Math.abs(l - 0.5); if (!k || wert > best) { best = wert; k = i; }
      }
      if (!k) return aus.push({ ws, lp }); teile(ws.slice(0, k), lp); teile(ws.slice(k), lp);
    };
    for (const s of segs) {
      const ws = [];
      for (const w of s.words) { const t = w.w.trim(); if (!t) continue; const v = ws[ws.length - 1]; if (v && !/^\s/.test(w.w)) { v.w += t; v.e = w.e; } else ws.push({ w: t, s: w.s, e: w.e }); }
      if (ws.length) teile(ws, s.lp);
    }
    return aus;
  }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  // Zeilen-Sicherheit 0..1: FA-Fenster gelungen, Token-Wahrscheinlichkeit im FA, Anteil erkannter Wörter, Abstand Stufe 1 ↔ FA
  function sicherheit(a, b, fa, anker, s1, est) {
    if (!fa.ok[a]) return 0.1 * anteil(anker, a, b);
    let p = 0, n = 0; for (let k = a; k < b; k++) if (Number.isFinite(fa.prob[k])) { p += fa.prob[k]; n++; }
    p = n ? p / n : 0;
    const d = Math.abs(s1[a] - est[a]), nah = d < 0.5 ? 1 : d < 2 ? 0.6 : 0.3;
    return Math.max(0, Math.min(1, (0.5 * p + 0.5 * anteil(anker, a, b)) * nah));
  }
  function anteil(x, a, b) { let s = 0; for (let k = a; k < b; k++) s += x[k]; return (b - a) ? s / (b - a) : 0; }

  return { lade, ausrichten, intern: { transkribiere, ausAsr, lueckenFuellen, zwangsAusrichten, findeAusrichtung, encode, fenster, maxBereich, dekodiere, resample, logMel, melFilter, bauTokenizer: m => bauTokenizer(m), norm, align, fillVad, aktiv, energieBaseline, setzeTokenizer: t => { TOK = t; } } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Liedohr;
