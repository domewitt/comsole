// Loopwerk – Klangrechnung ohne Bibliotheken
//
// Alle Quellen (Mikrofon, YouTube-Mitschnitt, Bibliothek, Datei) werden zu einem
// einzigen Format: mono, Float32, DSP.SR Abtastungen pro Sekunde.
// Daraus rechnet Loopwerk jede Spur passend zum Projekt:
//   Tempo  -> WSOLA-Streckung (Länge ändern, Tonhöhe bleibt)
//   Tonart -> Streckung + Umrechnen der Abtastrate (Tonhöhe ändern, Länge bleibt)
//   Autotune -> TD-PSOLA (jede Periode der Stimme einzeln auf den nächsten Ton der Tonleiter)
// Erkennen: Tempo (Einsatz-Hüllkurve + Autokorrelation), Tonart (Chroma + Krumhansl-Profile),
// Tonhöhe der Stimme (YIN).

const DSP = (() => {
  const SR = 32000;

  // ---------- Grundbausteine ----------

  const hannCache = new Map();
  function hann(n) {
    let w = hannCache.get(n);
    if (!w) {
      w = new Float32Array(n);
      for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
      if (hannCache.size > 64) hannCache.clear();
      hannCache.set(n, w);
    }
    return w;
  }

  // Abtastrate ändern. Beim Verkleinern erst mitteln (einfacher Tiefpass), damit nichts klirrt.
  function resample(x, srIn, srOut) {
    if (srIn === srOut) return x.slice();
    const ratio = srIn / srOut, n = Math.max(1, Math.floor(x.length / ratio));
    let src = x;
    if (ratio > 1.3) {
      const k = Math.floor(ratio), y = new Float32Array(x.length);
      let acc = 0;
      for (let i = 0; i < x.length; i++) { acc += x[i]; if (i >= k) acc -= x[i - k]; y[i] = acc / Math.min(i + 1, k); }
      src = y;
    }
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i * ratio, j = Math.floor(p), f = p - j;
      const a = src[j] || 0, b = src[j + 1] ?? a;
      out[i] = a + (b - a) * f;
    }
    return out;
  }

  // Wie resample, aber sauber gefiltert (gefensterter Sinc, 32 Stützstellen). Für das Herausrechnen des Echos:
  // dort dürfen keine Spiegeltöne entstehen, sonst passt Mikrofon nicht mehr zu Lautsprecher.
  function resampleFein(x, srIn, srOut) {
    if (srIn === srOut) return x.slice();
    const ratio = srIn / srOut, n = Math.max(1, Math.floor(x.length / ratio)), out = new Float32Array(n);
    const fc = Math.min(1, 1 / ratio) * 0.94, H = 16, T = 512, tab = new Float32Array((2 * H + 1) * T + 1);
    for (let i = 0; i < tab.length; i++) {
      const t = i / T - H, a = Math.PI * t * fc;
      tab[i] = (Math.abs(t) < 1e-9 ? 1 : Math.sin(a) / a) * fc * (0.5 + 0.5 * Math.cos((Math.PI * t) / H)) * (Math.abs(t) <= H ? 1 : 0);
    }
    for (let i = 0; i < n; i++) {
      const p = i * ratio, j = Math.floor(p), f = p - j; let acc = 0;
      for (let k = -H + 1; k <= H; k++) { const q = j + k; if (q < 0 || q >= x.length) continue; acc += x[q] * tab[Math.round((k - f + H) * T)]; }
      out[i] = acc;
    }
    return out;
  }

  // AudioBuffer -> mono Float32 mit SR
  function vonBuffer(buf, maxSek = 240) {
    const n = Math.min(buf.length, Math.floor(maxSek * buf.sampleRate));
    const m = new Float32Array(n), k = buf.numberOfChannels;
    for (let c = 0; c < k; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) m[i] += d[i] / k; }
    return resample(m, buf.sampleRate, SR);
  }

  function spitze(x) { let m = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > m) m = a; } return m; }

  // Leise Aufnahmen anheben (höchstens ×8), laute bis knapp unter 1 begrenzen
  function normalisiere(x, ziel = 0.89) {
    const p = spitze(x); if (p < 1e-4) return x;
    const g = Math.min(8, ziel / p);
    for (let i = 0; i < x.length; i++) x[i] *= g;
    return x;
  }

  // ---------- Tempo strecken: WSOLA ----------
  // Rahmen von 32 ms werden mit halber Überlappung neu gelegt. Jeder Rahmen wird im Eingang
  // dort gesucht, wo er am besten an den vorigen anschließt (±10 ms). So bleiben Schläge knackig.
  function strecke(x, lenOut) {
    lenOut = Math.max(1, Math.round(lenOut));
    if (Math.abs(lenOut - x.length) < 2) { const o = new Float32Array(lenOut); o.set(x.subarray(0, lenOut)); return o; }
    const N = 1024, Hs = N >> 1, w = hann(N), delta = 320;
    const pad = new Float32Array(x.length + 2 * N); pad.set(x, 0);
    const alpha = lenOut / x.length, Ha = Hs / alpha;
    const out = new Float32Array(lenOut + N), norm = new Float32Array(lenOut + N);
    const maxPos = Math.max(0, pad.length - N - 1);
    let prev = 0;
    for (let k = 0, o = 0; o < lenOut; k++, o += Hs) {
      const ziel = Math.round(k * Ha);
      let best = Math.min(ziel, maxPos);
      if (k > 0) {
        const nat = Math.min(prev + Hs, maxPos);
        let bestS = -Infinity;
        const lo = Math.max(0, ziel - delta), hi = Math.min(maxPos, ziel + delta);
        for (let c = lo; c <= hi; c += 2) {
          let s = 0, e = 1e-9;
          for (let j = 0; j < N; j += 4) { const v = pad[c + j]; s += v * pad[nat + j]; e += v * v; }
          s /= Math.sqrt(e);
          if (s > bestS) { bestS = s; best = c; }
        }
      }
      for (let j = 0; j < N; j++) { out[o + j] += pad[best + j] * w[j]; norm[o + j] += w[j]; }
      prev = best;
    }
    const r = new Float32Array(lenOut);
    for (let i = 0; i < lenOut; i++) r[i] = norm[i] > 0.05 ? out[i] / norm[i] : out[i];
    return r;
  }

  // Länge in Abtastungen (bei srOut) und Halbtöne: erst strecken, dann umrechnen.
  // Umrechnen mit Faktor r hebt den Ton um r und verkürzt um r – das Strecken gleicht die Länge aus.
  function wandle(x, lenOut, halbtoene, srOut) {
    const r = Math.pow(2, (halbtoene || 0) / 12), schritt = (r * SR) / srOut;
    const y = strecke(x, Math.round(lenOut * schritt));
    const out = new Float32Array(lenOut);
    for (let i = 0; i < lenOut; i++) {
      const p = i * schritt, j = Math.floor(p), f = p - j;
      const a = y[j] || 0, b = y[j + 1] ?? a;
      out[i] = a + (b - a) * f;
    }
    // weiche Kanten gegen Knacken an der Schleifenstelle
    const ein = Math.min(lenOut >> 2, Math.round(srOut * 0.002)), aus = Math.min(lenOut >> 2, Math.round(srOut * 0.006));
    for (let i = 0; i < ein; i++) out[i] *= i / ein;
    for (let i = 0; i < aus; i++) out[lenOut - 1 - i] *= i / aus;
    return out;
  }

  // ---------- Einsätze, Tempo, Taktanfang ----------
  const FR = 400; // Hüllkurve mit 400 Werten pro Sekunde

  function einsaetze(x) {
    const hop = Math.floor(SR / FR), n = Math.floor(x.length / hop);
    const a = Math.exp((-2 * Math.PI * 150) / SR);
    const eF = new Float32Array(n), eL = new Float32Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      let sf = 0, sl = 0; const o = i * hop;
      for (let j = 0; j < hop; j++) { const v = x[o + j]; lp = a * lp + (1 - a) * v; sf += v * v; sl += lp * lp; }
      eF[i] = Math.sqrt(sf / hop); eL[i] = Math.sqrt(sl / hop);
    }
    const mittel = (e) => { let m = 0; for (const v of e) m += v; return m / n || 1; };
    const mF = mittel(eF), mL = mittel(eL), on = new Float32Array(n);
    for (let i = 1; i < n; i++) on[i] = Math.max(0, (eF[i] - eF[i - 1]) / mF) + Math.max(0, (eL[i] - eL[i - 1]) / mL);
    // gleitenden Mittelwert abziehen: nur echte Spitzen bleiben
    const W = 24, loc = new Float32Array(n); let acc = 0;
    for (let i = 0; i < n; i++) { acc += on[i]; if (i >= W) acc -= on[i - W]; loc[i] = Math.max(0, on[i] - acc / Math.min(i + 1, W)); }
    return loc;
  }

  // Tempo in BPM (70–180) oder null. Bevorzugt Werte um 110.
  function tempo(x) {
    const s0 = x.length > SR * 70 ? Math.floor(SR * 10) : 0;
    const seg = x.subarray(s0, Math.min(x.length, s0 + SR * 60));
    if (seg.length < SR * 3) return null;
    const on = einsaetze(seg), n = on.length;
    const minL = Math.floor((60 * FR) / 182), maxL = Math.ceil((60 * FR) / 68);
    const acf = new Float32Array(maxL * 3 + 2);
    for (let L = minL; L <= maxL * 3 + 1 && L < n; L++) { let s = 0; for (let i = L; i < n; i++) s += on[i] * on[i - L]; acf[L] = s / (n - L); }
    let best = 0, bL = 0, sum = 0;
    for (let L = minL; L <= maxL; L++) {
      const bpm = (60 * FR) / L, wg = Math.exp(-0.5 * (Math.log2(bpm / 110) / 0.6) ** 2);
      const sc = (acf[L] + 0.5 * (acf[2 * L] || 0) + 0.33 * (acf[3 * L] || 0)) * wg;
      sum += sc;
      if (sc > best) { best = sc; bL = L; }
    }
    if (!bL || best < (sum / (maxL - minL + 1)) * 1.35) return null; // kein klarer Puls
    const y0 = acf[bL - 1], y1 = acf[bL], y2 = acf[bL + 1], den = y0 - 2 * y1 + y2;
    const off = den ? Math.max(-0.5, Math.min(0.5, (0.5 * (y0 - y2)) / den)) : 0;
    return Math.round(((60 * FR) / (bL + off)) * 10) / 10;
  }

  // Wo liegt der Schlag? Liefert die Sekunde des ersten starken Schlags (Phase des Beat-Rasters).
  function schlagPhase(x, bpm) {
    const on = einsaetze(x.subarray(0, Math.min(x.length, SR * 30)));
    const L = (60 * FR) / bpm; let best = 0, bp = 0;
    for (let p = 0; p < L; p++) {
      let s = 0; for (let k = 0; p + k * L < on.length; k++) s += on[Math.round(p + k * L)] || 0;
      if (s > best) { best = s; bp = p; }
    }
    return bp / FR;
  }

  // Stärkster Einsatz in der Nähe von sek (±fenster). Zum Einrasten des Loop-Anfangs.
  function naechsterEinsatz(x, sek, fenster = 0.08) {
    const a = Math.max(0, Math.floor((sek - fenster - 0.05) * SR)), b = Math.min(x.length, Math.ceil((sek + fenster + 0.05) * SR));
    if (b - a < 64) return sek;
    const on = einsaetze(x.subarray(a, b));
    let bi = -1, bv = 0;
    for (let i = 0; i < on.length; i++) {
      const t = a / SR + i / FR; if (Math.abs(t - sek) > fenster) continue;
      if (on[i] > bv) { bv = on[i]; bi = i; }
    }
    return bi < 0 ? sek : Math.max(0, a / SR + bi / FR - 0.004);
  }

  // Wie viele Takte stecken in d Sekunden? Liefert {takte, bpm}. Aus Erkennung oder Projekttempo.
  function taktePassend(d, bpmErk, bpmProjekt) {
    const kand = [1, 2, 3, 4, 6, 8, 12, 16];
    const basis = bpmErk || bpmProjekt;
    let best = 1, bf = Infinity;
    for (const t of kand) { const b = (240 * t) / d; const f = Math.abs(Math.log2(b / basis)); if (f < bf) { bf = f; best = t; } }
    return { takte: best, bpm: (240 * best) / d };
  }

  // ---------- FFT und Tonart ----------
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const a = i + j, b = a + len / 2;
          const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }

  const DUR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  const MOLL = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

  function korrelation(a, b) {
    const ma = a.reduce((s, v) => s + v, 0) / 12, mb = b.reduce((s, v) => s + v, 0) / 12;
    let s = 0, ea = 0, eb = 0;
    for (let i = 0; i < 12; i++) { const x = a[i] - ma, y = b[i] - mb; s += x * y; ea += x * x; eb += y * y; }
    return s / Math.sqrt(ea * eb || 1);
  }

  // Tonart: {grund 0–11 (0 = C), modus 'dur'|'moll', sicher 0–1} oder null bei Schlagzeug/Geräusch
  function tonart(x) {
    const N = 8192, w = hann(N), re = new Float64Array(N), im = new Float64Array(N);
    const chroma = new Float64Array(12);
    const frames = Math.floor((x.length - N) / (N / 2));
    if (frames < 1) return null;
    const schritt = Math.max(1, Math.floor(frames / 48));
    const bin2pc = new Int8Array(N / 2).fill(-1);
    for (let k = 1; k < N / 2; k++) {
      const f = (k * SR) / N; if (f < 60 || f > 2200) continue;
      bin2pc[k] = ((Math.round(12 * Math.log2(f / 440)) + 69) % 12 + 12) % 12;
    }
    for (let fr = 0; fr < frames; fr += schritt) {
      const o = (fr * N) / 2;
      for (let i = 0; i < N; i++) { re[i] = x[o + i] * w[i]; im[i] = 0; }
      fft(re, im);
      const c = new Float64Array(12); let tot = 0;
      for (let k = 1; k < N / 2; k++) { const pc = bin2pc[k]; if (pc < 0) continue; const m = Math.sqrt(re[k] * re[k] + im[k] * im[k]); c[pc] += m; tot += m; }
      if (tot > 1e-3) for (let i = 0; i < 12; i++) chroma[i] += c[i] / tot;
    }
    const mx = Math.max(...chroma), mean = chroma.reduce((s, v) => s + v, 0) / 12;
    if (!mean || mx / mean < 1.25) return null; // zu flach: kein Ton erkennbar
    let best = { r: -2 }, zweit = -2;
    for (let g = 0; g < 12; g++) for (const [modus, prof] of [['dur', DUR], ['moll', MOLL]]) {
      const rot = prof.map((_, i) => prof[(i - g + 12) % 12]);
      const r = korrelation(chroma, rot);
      if (r > best.r) { zweit = best.r; best = { grund: g, modus, r }; } else if (r > zweit) zweit = r;
    }
    if (best.r < 0.45) return null;
    return { grund: best.grund, modus: best.modus, sicher: Math.max(0, Math.min(1, best.r)) };
  }

  // Halbtöne, um Tonart a nach Tonart b zu bringen (kleinster Weg, −6…+5). Dur/Moll über die Paralleltonart.
  function abstand(a, b) {
    if (!a || !b) return 0;
    let ga = a.grund;
    if (a.modus !== b.modus) ga = a.modus === 'moll' ? (ga + 3) % 12 : (ga + 9) % 12;
    let d = (((b.grund - ga) % 12) + 12) % 12;
    if (d > 5) d -= 12;
    return d;
  }

  const LEITER = { dur: [0, 2, 4, 5, 7, 9, 11], moll: [0, 2, 3, 5, 7, 8, 10] };

  // ---------- Tonhöhe der Stimme (YIN) ----------
  // Liefert je 10 ms die Grundfrequenz in Hz oder 0 (stimmlos/leise).
  function tonhoehe(x) {
    const sr = SR / 2, y = new Float32Array(Math.floor(x.length / 2));
    for (let i = 0; i < y.length; i++) y[i] = 0.5 * (x[2 * i] + x[2 * i + 1]);
    const W = 400, hop = 160, tMin = Math.floor(sr / 1000), tMax = Math.ceil(sr / 70);
    const n = Math.max(0, Math.floor((y.length - W - tMax) / hop));
    const f0 = new Float32Array(n), rms = new Float32Array(n), d = new Float32Array(tMax + 1);
    let maxRms = 0;
    for (let k = 0; k < n; k++) { const o = k * hop; let e = 0; for (let j = 0; j < W; j++) e += y[o + j] * y[o + j]; rms[k] = Math.sqrt(e / W); if (rms[k] > maxRms) maxRms = rms[k]; }
    for (let k = 0; k < n; k++) {
      if (rms[k] < maxRms * 0.06) continue;
      const o = k * hop;
      d[0] = 1; let lauf = 0, tau = -1;
      for (let t = 1; t <= tMax; t++) {
        let s = 0; for (let j = 0; j < W; j++) { const v = y[o + j] - y[o + j + t]; s += v * v; }
        lauf += s; d[t] = lauf ? (s * t) / lauf : 1;
      }
      for (let t = tMin; t < tMax; t++) if (d[t] < 0.15) { while (t + 1 < tMax && d[t + 1] < d[t]) t++; tau = t; break; }
      if (tau < 0) continue;
      const a = d[tau - 1], b = d[tau], c = d[tau + 1], den = a - 2 * b + c;
      const ft = tau + (den ? (0.5 * (a - c)) / den : 0);
      f0[k] = sr / ft;
    }
    // Ausreißer glätten (Median aus 3)
    const g = f0.slice();
    for (let k = 1; k < n - 1; k++) if (f0[k]) { const v = [f0[k - 1], f0[k], f0[k + 1]].filter(Boolean).sort((p, q) => p - q); g[k] = v[v.length >> 1]; }
    return { f0: g, hopSek: hop / sr };
  }

  // ---------- Autotune (TD-PSOLA) ----------
  // staerke 1 = hart auf den Ton (Robo-Effekt), 0.6 = sanft. tonart bestimmt die Tonleiter.
  function autotune(x, tonartZiel, staerke) {
    if (!staerke || !tonartZiel) return x;
    const { f0, hopSek } = tonhoehe(x);
    const leiter = LEITER[tonartZiel.modus].map((s) => (s + tonartZiel.grund) % 12);
    const fAt = (i) => { const k = Math.min(f0.length - 1, Math.floor(i / SR / hopSek)); return k >= 0 ? f0[k] : 0; };
    const faktor = (f) => {
      const m = 69 + 12 * Math.log2(f / 440);
      let ziel = Math.round(m), best = 99;
      for (let z = Math.floor(m) - 2; z <= Math.ceil(m) + 2; z++) if (leiter.includes(((z % 12) + 12) % 12) && Math.abs(z - m) < best) { best = Math.abs(z - m); ziel = z; }
      return Math.pow(2, ((ziel - m) * staerke) / 12);
    };
    // Analyse-Marken: je eine pro Periode (stimmlos alle 5 ms)
    const marken = [];
    for (let t = 0; t < x.length;) {
      const f = fAt(t), T = f ? Math.round(SR / f) : Math.round(SR * 0.005);
      marken.push({ t, T, r: f ? faktor(f) : 1 }); t += T;
    }
    const out = new Float32Array(x.length), norm = new Float32Array(x.length);
    let mi = 0;
    for (let o = 0; o < x.length;) {
      while (mi + 1 < marken.length && Math.abs(marken[mi + 1].t - o) <= Math.abs(marken[mi].t - o)) mi++;
      const m = marken[mi], L = 2 * m.T, w = hann(L);
      for (let j = 0; j < L; j++) {
        const qi = m.t - m.T + j, zi = o - m.T + j;
        if (qi < 0 || zi < 0 || qi >= x.length || zi >= x.length) continue;
        out[zi] += x[qi] * w[j]; norm[zi] += w[j];
      }
      o += Math.max(8, Math.round(m.T / m.r));
    }
    for (let i = 0; i < x.length; i++) out[i] = norm[i] > 0.2 ? out[i] / norm[i] : out[i];
    return out;
  }

  // ---------- Übertragen und Speichern ----------
  const SR_NETZ = 24000;

  function zuText(x) {
    const y = resample(x, SR, SR_NETZ), b = new Int16Array(y.length);
    for (let i = 0; i < y.length; i++) b[i] = Math.max(-32768, Math.min(32767, Math.round(y[i] * 32767)));
    const u = new Uint8Array(b.buffer); let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function vonText(t) {
    const s = atob(t), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    const b = new Int16Array(u.buffer, 0, u.length >> 1), y = new Float32Array(b.length);
    for (let i = 0; i < b.length; i++) y[i] = b[i] / 32767;
    return resample(y, SR_NETZ, SR);
  }

  // AudioBuffer -> WAV (16 Bit)
  function wav(buf) {
    const k = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate;
    const ab = new ArrayBuffer(44 + n * k * 2), v = new DataView(ab);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * k * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, k, true); v.setUint32(24, sr, true);
    v.setUint32(28, sr * k * 2, true); v.setUint16(32, k * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * k * 2, true);
    const ch = []; for (let c = 0; c < k; c++) ch.push(buf.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) { v.setInt16(o, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true); o += 2; }
    return new Blob([ab], { type: 'audio/wav' });
  }

  // ---------- Summen → Noten ----------
  // Tonhöhe Rahmen für Rahmen, dann zu Noten zusammenfassen: ein neuer Ton beginnt bei einem
  // Sprung von mehr als ¾ Halbton (zwei Rahmen lang, damit Vibrato nicht zerhackt) oder nach einer Pause.
  // Ergebnis in Sechzehnteln: [[start, länge, midi, stärke]], auf die Tonleiter gezogen.
  const median = (a) => { const s = a.slice().sort((p, q) => p - q); return s[s.length >> 1]; };
  function toene(x) {
    const { f0, hopSek } = tonhoehe(x), roh = [];
    let lauf = null, weg = 0;
    const ende = (k) => { if (lauf && (k - lauf.k0) * hopSek >= 0.07) roh.push({ t0: lauf.k0 * hopSek, t1: k * hopSek, m: median(lauf.m) }); lauf = null; };
    for (let k = 0; k < f0.length; k++) {
      if (!f0[k]) { if (lauf && ++weg > 4) ende(k - weg + 1); continue; }
      weg = 0;
      const m = 69 + 12 * Math.log2(f0[k] / 440), ref = lauf ? median(lauf.m.slice(-6)) : m;
      const nf = k + 1 < f0.length && f0[k + 1] ? 69 + 12 * Math.log2(f0[k + 1] / 440) : m;
      if (lauf && Math.abs(m - ref) > 0.75 && Math.abs(nf - ref) > 0.75) ende(k);
      if (!lauf) lauf = { k0: k, m: [] };
      lauf.m.push(m);
    }
    ende(f0.length);
    return roh;
  }
  function aufLeiter(m, tonartZiel) {
    if (!tonartZiel) return Math.round(m);
    const leiter = LEITER[tonartZiel.modus].map((s) => (s + tonartZiel.grund) % 12);
    let best = Math.round(m), bd = 99;
    for (let z = Math.floor(m) - 2; z <= Math.ceil(m) + 2; z++) if (leiter.includes(((z % 12) + 12) % 12) && Math.abs(z - m) < bd) { bd = Math.abs(z - m); best = z; }
    return best;
  }
  function melodie(x, bpm, tonartZiel, schritte) {
    const sech = 15 / bpm, noten = [];
    for (const n of toene(x)) {
      const s = Math.round(n.t0 / sech); if (s >= schritte) continue;
      const len = Math.max(1, Math.min(schritte - s, Math.round((n.t1 - n.t0) / sech)));
      const midi = aufLeiter(n.m, tonartZiel), vor = noten[noten.length - 1];
      if (vor && vor[0] === s) { if (len > vor[1]) noten[noten.length - 1] = [s, len, midi, 0.85]; continue; }
      if (vor && vor[0] + vor[1] > s) vor[1] = s - vor[0];
      noten.push([s, len, midi, 0.85]);
    }
    return noten;
  }
  // Grundton eines kurzen Klangs (für das eigene Instrument), null bei Geräusch
  function grundton(x) {
    const { f0 } = tonhoehe(x), da = [...f0].filter(Boolean);
    if (da.length < 6) return null;
    return Math.round(69 + 12 * Math.log2(median(da) / 440));
  }

  // ---------- Ton im Takt einrasten ----------
  // Stellen (in Abtastungen), an denen etwas einsetzt: Schlag, Silbe, neuer Ton
  function einsatzStellen(x) {
    const on = einsaetze(x), n = on.length, hop = Math.floor(SR / FR);
    let mx = 0, sum = 0;
    for (let i = 0; i < n; i++) { sum += on[i]; if (on[i] > mx) mx = on[i]; }
    if (!mx) return [];
    const grenze = Math.max(mx * 0.18, (sum / n) * 4), abstand = Math.round(FR * 0.07), st = [];
    for (let i = 1; i < n - 1; i++) {
      if (on[i] < grenze || on[i] < on[i - 1] || on[i] < on[i + 1]) continue;
      const vor = st[st.length - 1];
      if (vor && i - vor.i < abstand) { if (on[i] > vor.v) { vor.i = i; vor.v = on[i]; } continue; }
      st.push({ i, v: on[i] });
    }
    return st.map((s) => s.i * hop);
  }

  // Schiebt jeden Einsatz auf die nächste Rasterlinie. zellen = wie viele Rasterfelder der Loop hat,
  // staerke 1 = genau drauf, 0.5 = halber Weg. Die Stücke dazwischen werden passend gestreckt
  // (Tonhöhe bleibt), an den Nähten 3 ms überblendet. Die Länge bleibt gleich.
  function rasteTon(x, zellen, staerke = 1) {
    const n = x.length, zelle = n / zellen, xf = Math.round(SR * 0.003), vor = Math.round(SR * 0.004), eng = SR * 0.03;
    if (!(zellen >= 1) || !staerke || n < SR * 0.2) return x;
    const b = [0], c = [0];
    for (const p of einsatzStellen(x)) {
      const q = Math.round(p / zelle) * zelle, a = Math.max(0, p - vor), z = Math.round(a + (q - p) * staerke);
      if (q > n - eng || z > n - eng || a - b[b.length - 1] < eng || z - c[c.length - 1] < eng) continue;
      b.push(a); c.push(z);
    }
    if (b.length < 2) return x;
    b.push(n); c.push(n);
    const out = new Float32Array(n);
    for (let k = 0; k + 1 < b.length; k++) {
      const letztes = k + 2 === b.length, ue = letztes ? 0 : xf;
      const src = x.subarray(b[k], Math.min(n, b[k + 1] + ue)), len = c[k + 1] - c[k] + ue;
      let y = src;
      if (Math.abs(len - src.length) > 1) {
        if (src.length >= 1024) y = strecke(src, len);
        else { y = new Float32Array(len); y.set(src.subarray(0, Math.min(len, src.length))); }
      }
      for (let j = 0; j < len && c[k] + j < n; j++) {
        let g = 1;
        if (k > 0 && j < xf) g = j / xf;
        if (!letztes && j >= len - xf) g = (len - j) / xf;
        out[c[k] + j] += (y[j] || 0) * g;
      }
    }
    return out;
  }

  // ---------- Laufende Spuren aus der Mikrofon-Aufnahme herausrechnen ----------
  // x = Mikrofon, r = was in derselben Zeit aus dem Lautsprecher kam (beide SR, gleich lang, gleiche Uhr).
  // 1. Verzug und Raumklang schätzen: das beste Filter h, mit dem r im Mikrofon ankommt (Wiener-Lösung,
  //    Gleichungssystem per Levinson). Die Stimme stört dabei nicht, weil sie nicht zu r passt.
  // 2. r * h abziehen.
  // 3. Was übrig bleibt (Lautsprecher verzerren), je Frequenz leiser drehen, wo fast nur Echo ist.
  // Liefert { y, db: wie viel leiser das Echo wurde, verzug: Sekunden vom Lautsprecher bis ins Mikrofon oder null }.
  function ifft(re, im) {
    const n = re.length;
    for (let i = 0; i < n; i++) im[i] = -im[i];
    fft(re, im);
    for (let i = 0; i < n; i++) { re[i] /= n; im[i] = -im[i] / n; }
  }
  const zweierPotenz = (n) => { let m = 1; while (m < n) m <<= 1; return m; };
  // Löst das Gleichungssystem mit der Matrix a[|i−j|] (Toeplitz) nach h auf
  function levinson(a, b, L) {
    const h = new Float64Array(L), p = new Float64Array(L + 1), tmp = new Float64Array(L + 1);
    let E = a[0]; h[0] = b[0] / E; p[0] = 1;
    for (let m = 1; m < L; m++) {
      let acc = 0; for (let j = 0; j < m; j++) acc += p[j] * a[m - j];
      const k = -acc / E;
      for (let j = 1; j < m; j++) tmp[j] = p[j] + k * p[m - j];
      for (let j = 1; j < m; j++) p[j] = tmp[j];
      p[m] = k; E *= 1 - k * k;
      if (!(E > 0)) break;
      let s = b[m]; for (let j = 0; j < m; j++) s -= h[j] * a[m - j];
      const q = s / E;
      for (let j = 0; j < m; j++) h[j] += q * p[m - j];
      h[m] = q;
    }
    return h;
  }
  const ECHO_L = 4096;
  // Bestes Filter (ECHO_L Werte ab Verzug d0), mit dem r in x steckt. Ohne d0 wird der Verzug gesucht.
  function echoFilter(x, r, nE, d0) {
    const L = ECHO_L, VOR = 96, MAXLAG = Math.round(SR * 0.45), M = zweierPotenz(nE + 32768);
    const xr = new Float64Array(M), xi = new Float64Array(M), rr = new Float64Array(M), ri = new Float64Array(M);
    for (let i = 0; i < nE; i++) { xr[i] = x[i]; rr[i] = r[i]; }
    fft(xr, xi); fft(rr, ri);
    const cr = new Float64Array(M), ci = new Float64Array(M), ar = new Float64Array(M), ai = new Float64Array(M);
    let pm = 0;
    for (let k = 0; k < M; k++) {
      cr[k] = xr[k] * rr[k] + xi[k] * ri[k]; ci[k] = xi[k] * rr[k] - xr[k] * ri[k]; // X · conj(R)
      ar[k] = rr[k] * rr[k] + ri[k] * ri[k]; pm += ar[k];
    }
    let scharf = 0;
    if (d0 == null) { // Verzug: grobe Entfaltung X/R, die Spitze ist der direkte Weg
      const eps = (pm / M) * 1e-2;
      for (let k = 0; k < M; k++) { const g = 1 / (ar[k] + eps); xr[k] = cr[k] * g; xi[k] = ci[k] * g; }
      ifft(xr, xi);
      let kp = 0, vp = 0, e2 = 0;
      for (let k = 0; k <= MAXLAG; k++) { const v = Math.abs(xr[k]); e2 += v * v; if (v > vp) { vp = v; kp = k; } }
      scharf = vp / Math.sqrt(e2 / (MAXLAG + 1) || 1e-12);
      d0 = Math.max(0, kp - VOR);
    }
    ifft(cr, ci); ifft(ar, ai); // Kreuz- und Autokorrelation
    const a = new Float64Array(L), b = new Float64Array(L);
    for (let i = 0; i < L; i++) { a[i] = ar[i]; b[i] = cr[d0 + i]; }
    a[0] *= 1.0003;
    return { h: levinson(a, b, L), d0, scharf };
  }
  // r * h ab Verzug d0, in Blöcken gefaltet
  function echoFalte(r, h, d0, n) {
    const B = 8192, F = 16384, hr = new Float64Array(F), hi = new Float64Array(F), e = new Float32Array(n);
    hr.set(h); fft(hr, hi);
    const br = new Float64Array(F), bi = new Float64Array(F);
    for (let o = 0; o < n; o += B) {
      br.fill(0); bi.fill(0);
      for (let i = 0; i < B && o + i < n; i++) br[i] = r[o + i];
      fft(br, bi);
      for (let k = 0; k < F; k++) { const u = br[k] * hr[k] - bi[k] * hi[k]; bi[k] = br[k] * hi[k] + bi[k] * hr[k]; br[k] = u; }
      ifft(br, bi);
      for (let i = 0; i < F; i++) { const z = o + d0 + i; if (z < n) e[z] += br[i]; }
    }
    return e;
  }
  function echoWeg(x, r, nurAbziehen) {
    const n = Math.min(x.length, r.length), nix = { y: x, db: 0, verzug: null };
    let er = 0; for (let i = 0; i < n; i++) er += r[i] * r[i];
    if (n < SR || er / n < 1e-8) return nix;
    const nE = Math.min(n, (1 << 19) - 32768); // schätzen auf höchstens 15 s (reicht, und bleibt schnell)
    let { h, d0, scharf } = echoFilter(x, r, nE);
    let e = echoFalte(r, h, d0, n);
    let ex = 0, ee = 0;
    for (let i = 0; i < n; i++) { ex += x[i] * x[i]; ee += e[i] * e[i]; }
    // Nichts gefunden (Kopfhörer, oder der Browser hat das Echo schon entfernt): Aufnahme bleibt, wie sie ist
    if (scharf < 8 || ee < ex * 0.002) return nix;
    // Zweiter Durchgang: dort genauer hinhören, wo gerade niemand singt (Einzählen, Atempausen).
    // Beide Signale werden mit derselben langsamen Kurve gewichtet: leise, wo der Rest (die Stimme) laut ist.
    {
      const W = Math.round(SR * 0.25), p = new Float32Array(nE); let acc = 0, mittel = 0;
      for (let i = 0; i < nE; i++) { const v = x[i] - e[i]; acc += v * v; if (i >= W) { const u = x[i - W] - e[i - W]; acc -= u * u; } p[i] = Math.max(0, acc) / Math.min(i + 1, W); mittel += p[i]; }
      mittel /= nE;
      const xw = new Float32Array(nE), rw = new Float32Array(nE);
      for (let i = 0; i < nE; i++) { const g = 1 / Math.sqrt(p[Math.min(nE - 1, i + (W >> 1))] + 0.02 * mittel + 1e-12); xw[i] = x[i] * g; rw[i] = r[i] * g; }
      const h2 = echoFilter(xw, rw, nE, d0).h, e2 = echoFalte(r, h2, d0, n);
      let ey1 = 0, ey2 = 0;
      for (let i = 0; i < n; i++) { const u = x[i] - e[i], v = x[i] - e2[i]; ey1 += u * u; ey2 += v * v; }
      if (ey2 < ey1 * 1.2) { h = h2; e = e2; } // nur nehmen, wenn es nicht schlechter wurde
    }
    const y = new Float32Array(n);
    for (let i = 0; i < n; i++) y[i] = x[i] - e[i];
    let hp = 0, hv = 0; for (let i = 0; i < ECHO_L; i++) if (Math.abs(h[i]) > hv) { hv = Math.abs(h[i]); hp = i; }
    const z = nurAbziehen ? y : restEcho(y, e);
    let ez = 0; for (let i = 0; i < n; i++) ez += z[i] * z[i];
    return { y: z, db: Math.round(10 * Math.log10((ex + 1e-12) / (ez + 1e-12)) * 10) / 10, verzug: (d0 + hp) / SR, scharf };
  }
  // Dasselbe für rohe Blöcke mit der Abtastrate des Geräts: erst sauber auf SR bringen
  function echoVonRoh(x, r, sr) { return echoWeg(resampleFein(x, sr, SR), resampleFein(r, sr, SR)); }
  // Rest-Echo: je Frequenz messen, wie viel vom Echo nach dem Abziehen typischerweise übrig ist
  // (Median über die Zeit, den hebt die Stimme kaum), und genau so viel herunterregeln.
  function restEcho(y, e) {
    const N = 1024, H = 256, K = N / 2 + 1, w = hann(N), n = y.length, frames = Math.max(0, Math.floor((n - N) / H) + 1);
    if (frames < 8) return y;
    const re = new Float64Array(N), im = new Float64Array(N), re2 = new Float64Array(N), im2 = new Float64Array(N);
    const leist = (sig, o, a, b) => { for (let i = 0; i < N; i++) { a[i] = sig[o + i] * w[i]; b[i] = 0; } fft(a, b); };
    // 1. Durchgang: Verhältnis Rest/Echo je Frequenz, aus höchstens 600 Rahmen
    const schritt = Math.max(1, Math.floor(frames / 600)), nF = Math.ceil(frames / schritt);
    const verh = new Float32Array(nF * K), eP = new Float32Array(nF * K), eMax = new Float32Array(K);
    for (let f = 0, j = 0; f < frames; f += schritt, j++) {
      leist(y, f * H, re, im); leist(e, f * H, re2, im2);
      for (let k = 0; k < K; k++) {
        const pe = re2[k] * re2[k] + im2[k] * im2[k], py = re[k] * re[k] + im[k] * im[k];
        eP[j * K + k] = pe; verh[j * K + k] = py / (pe + 1e-12); if (pe > eMax[k]) eMax[k] = pe;
      }
    }
    const kappa = new Float32Array(K), sp = [];
    for (let k = 0; k < K; k++) {
      sp.length = 0;
      for (let j = 0; j < nF; j++) if (eP[j * K + k] > eMax[k] * 0.003) sp.push(verh[j * K + k]);
      if (sp.length < 6) continue;
      sp.sort((p, q) => p - q);
      kappa[k] = Math.min(2, sp[sp.length >> 1] / 0.69);
    }
    // 2. Durchgang: regeln und wieder zusammensetzen
    const out = new Float32Array(n), norm = new Float32Array(n), g = new Float32Array(K), gVor = new Float32Array(K).fill(1), BODEN = 0.16;
    for (let f = 0; f < frames; f++) {
      const o = f * H;
      leist(y, o, re, im); leist(e, o, re2, im2);
      for (let k = 0; k < K; k++) {
        const pe = re2[k] * re2[k] + im2[k] * im2[k], py = re[k] * re[k] + im[k] * im[k];
        g[k] = Math.max(BODEN, 1 - (1.5 * kappa[k] * pe) / (py + 1e-12));
      }
      for (let k = 0; k < K; k++) {
        let v = (g[Math.max(0, k - 1)] + 2 * g[k] + g[Math.min(K - 1, k + 1)]) / 4;
        v = Math.max(v, gVor[k] * 0.7); gVor[k] = v; // nicht schlagartig zu: sonst zwitschert es
        re[k] *= v; im[k] *= v;
        if (k > 0 && k < N / 2) { re[N - k] *= v; im[N - k] *= v; }
      }
      ifft(re, im);
      for (let i = 0; i < N; i++) { out[o + i] += re[i] * w[i]; norm[o + i] += w[i] * w[i]; }
    }
    for (let i = 0; i < n; i++) out[i] = norm[i] > 0.05 ? out[i] / norm[i] : y[i];
    return out;
  }

  return { SR, resampleFein, einsatzStellen, rasteTon, echoWeg, echoVonRoh, melodie, grundton, aufLeiter, resample, vonBuffer, normalisiere, spitze, strecke, wandle, einsaetze, tempo, schlagPhase, naechsterEinsatz, taktePassend, tonart, abstand, LEITER, tonhoehe, autotune, zuText, vonText, wav };
})();

// Als Worker geladen (new Worker('dsp.js')): rechnet das Echo nebenher, damit der Takt nicht stolpert.
if (typeof document === 'undefined' && typeof importScripts === 'function') {
  self.onmessage = (e) => {
    const { id, x, r, sr } = e.data;
    let o; try { o = DSP.echoVonRoh(x, r, sr); } catch { o = { y: DSP.resample(x, sr, DSP.SR), db: 0, verzug: null }; }
    self.postMessage({ id, y: o.y, db: o.db, verzug: o.verzug, scharf: o.scharf });
  };
}
