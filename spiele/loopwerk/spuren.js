/* Probenraum: Noten und Schlagzeug aus den getrennten Spuren (Bass, Gesang, Schlagzeug, Rest).
   Läuft als Worker, damit die Seite dabei nicht stockt. Eingang: Spuren mit 44,1 kHz und das Taktraster,
   Ausgang: Noten auf Sechzehnteln, mit Versatz (o) und Lautstärke (v).
   Tonhöhe: YIN je Rahmen liefert Kandidaten, ein Viterbi über Halbtöne und Pause sucht die ruhigste Linie. */
'use strict';
const Spuren = (() => {
  const SR = 44100;
  // Tiefpass (Fenster-Sinc) und jede D-te Probe behalten
  function weniger(x, D) {
    const N = 16 * D + 1, M = N >> 1, fc = 0.42 / D, h = new Float32Array(N); let s = 0;
    for (let i = 0; i < N; i++) { const k = i - M; h[i] = (k ? Math.sin(2 * Math.PI * fc * k) / (Math.PI * k) : 2 * fc) * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (N - 1))); s += h[i]; }
    for (let i = 0; i < N; i++) h[i] /= s;
    const n = Math.floor(x.length / D), y = new Float32Array(n);
    for (let j = 0; j < n; j++) { let v = 0; const c = j * D - M, a = Math.max(0, -c), e = Math.min(N, x.length - c); for (let i = a; i < e; i++) v += x[c + i] * h[i]; y[j] = v; }
    return y;
  }
  // Einstellungen je Spur: D Teiler, W Fenster, H Schritt, Tonumfang, Kosten im Viterbi
  const ART = {
    bass: { D: 8, W: 384, H: 64, von: 26, bis: 62, wechsel: 1.5, sprung: 0.03, pause: 1, still: 0.12, leise: 0.04, kurz: 0.07, neu: 1.2 },
    gesang: { D: 3, W: 640, H: 160, von: 41, bis: 86, wechsel: 2, sprung: 0.05, pause: 1, still: 0.12, leise: 0.04, kurz: 0.09, neu: 1.8 },
  };
  function linie(mono, art, o) {
    const e = { ...ART[art], ...o }, x = weniger(mono, e.D), sr = SR / e.D, { W, H } = e;
    const hz = (m) => 440 * 2 ** ((m - 69) / 12), tMin = Math.max(2, Math.floor(sr / hz(e.bis + 1))), tMax = Math.ceil(sr / hz(e.von - 1));
    const n = Math.max(0, Math.floor((x.length - W - tMax) / H)), K = e.bis - e.von + 1;
    const laut = new Float32Array(n), kand = new Array(n), d = new Float32Array(tMax + 2);
    for (let f = 0; f < n; f++) { let q = 0; const a = f * H; for (let i = 0; i < W; i++) q += x[a + i] * x[a + i]; laut[f] = Math.sqrt(q / W); }
    const sortiert = Float32Array.from(laut).sort(), oben = sortiert[Math.floor(n * 0.95)] || 1, tief = e.leise * oben;
    for (let f = 0; f < n; f++) {
      const l = kand[f] = []; if (laut[f] < tief) continue;
      const a = f * H; let summe = 0; d[0] = 1;
      for (let t = 1; t <= tMax + 1; t++) {
        let s = 0; for (let i = 0; i < W; i += 2) { const v = x[a + i] - x[a + i + t]; s += v * v; }
        summe += s; d[t] = summe ? s * t / summe : 1;
      }
      for (let t = tMin; t <= tMax; t++) if (d[t] < d[t - 1] && d[t] <= d[t + 1] && d[t] < 0.6) {
        const nen = d[t - 1] - 2 * d[t] + d[t + 1], dt = nen ? 0.5 * (d[t - 1] - d[t + 1]) / nen : 0;
        l.push([69 + 12 * Math.log2(sr / (t + dt) / 440), d[t]]);
      }
      if (!l.length) continue;
      // Vielfache der Periode sehen gleich gut aus: der kürzeren den Vorzug geben
      l.sort((p, q) => p[1] - q[1]); if (l.length > 6) l.length = 6;
      for (const k of l) k[2] = Math.max(0, 1 - k[1]) - 0.02 * (Math.max(...l.map((z) => z[0])) - k[0]) / 12;
    }
    // Gesamtstimmung: gewichteter Kreis-Mittelwert der Abweichung vom Halbton
    let cx = 0, cy = 0; for (const l of kand) if (l.length) { const w = 2 * Math.PI * l[0][0]; cx += Math.cos(w) * l[0][2]; cy += Math.sin(w) * l[0][2]; }
    const stimmung = Math.atan2(cy, cx) / (2 * Math.PI);
    // Viterbi: Zustand 0..K-1 Halbton, K Pause
    let vor = new Float32Array(K + 1); const zur = new Uint8Array(n * (K + 1)), neu = new Float32Array(K + 1), em = new Float32Array(K);
    for (let f = 0; f < n; f++) {
      em.fill(0);
      for (const [m, , g] of kand[f]) { const r = m - stimmung - e.von, u = Math.round(r); for (let k = u - 1; k <= u + 1; k++) if (k >= 0 && k < K) { const ab = r - k, w = g * Math.exp(-ab * ab / 0.32) - (e.leiter && !e.leiter.includes((k + e.von) % 12) ? e.fremd || 0 : 0); if (w > em[k]) em[k] = w; } }
      let b = 0; for (let k = 1; k <= K; k++) if (vor[k] > vor[b]) b = k;
      for (let k = 0; k <= K; k++) {
        let w = vor[k], z = k;
        if (k < K) { for (let j = Math.max(0, k - 12); j <= Math.min(K - 1, k + 12); j++) { const v = vor[j] - e.wechsel - e.sprung * Math.abs(j - k); if (v > w) { w = v; z = j; } } const p = vor[K] - e.pause; if (p > w) { w = p; z = K; } }
        else { for (let j = 0; j < K; j++) if (vor[j] - e.pause > w) { w = vor[j] - e.pause; z = j; } }
        neu[k] = w + (k < K ? em[k] : e.still); zur[f * (K + 1) + k] = z;
      }
      const m = neu[b]; for (let k = 0; k <= K; k++) vor[k] = neu[k] - m;
    }
    const pfad = new Int16Array(n); let k = 0; for (let j = 1; j <= K; j++) if (vor[j] > vor[k]) k = j;
    for (let f = n - 1; f >= 0; f--) { pfad[f] = k; k = zur[f * (K + 1) + k]; }
    // Noten: gleicher Zustand am Stück; ein neuer Anschlag desselben Tons trennt (Lautstärke steigt deutlich)
    const dt = H / sr, t0 = W / 2 / sr, noten = []; let a = 0;
    const lege = (von, bis) => { if ((bis - von) * dt < e.kurz) return; let s = 0; for (let f = von; f < bis; f++) s += laut[f]; noten.push({ t: von * dt + t0, d: (bis - von) * dt, m: pfad[von] + e.von, a: Math.min(1, s / (bis - von) / oben) }); };
    const weit = Math.max(2, Math.round(0.035 / dt));
    for (let f = 1; f <= n; f++) {
      const ende = f === n || pfad[f] !== pfad[a];
      const anschlag = !ende && f - a >= 2 * weit && f + weit < n && laut[f + weit] > e.neu * Math.max(tief, laut[f - weit]) && laut[f + weit] >= laut[f + weit - 1] && laut[f + weit] >= laut[Math.min(n - 1, f + weit + 1)];
      if (ende || anschlag) { if (pfad[a] < K) lege(a, f); a = f; }
    }
    return { noten, stimmung, dt, t0, pfad: Array.from(pfad, (p) => (p < K ? p + e.von : 0)) };
  }
  // Fourier-Betrag eines Fensters (N = 1024)
  const FN = 1024, COS = Float32Array.from({ length: FN / 2 }, (_, i) => Math.cos(2 * Math.PI * i / FN)), SIN = Float32Array.from({ length: FN / 2 }, (_, i) => Math.sin(2 * Math.PI * i / FN));
  const HANN = Float32Array.from({ length: FN }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / FN)), UM = Uint16Array.from({ length: FN }, (_, i) => { let r = 0; for (let b = 0; b < 10; b++) if (i >> b & 1) r |= 1 << (9 - b); return r; });
  function betrag(x, a, aus) {
    const re = new Float32Array(FN), im = new Float32Array(FN);
    for (let i = 0; i < FN; i++) re[UM[i]] = (x[a + i] || 0) * HANN[i];
    for (let l = 2; l <= FN; l <<= 1) { const h = l >> 1, st = FN / l; for (let i = 0; i < FN; i += l) for (let k = 0; k < h; k++) { const c = COS[k * st], s = -SIN[k * st], u = i + k, v = u + h, tr = re[v] * c - im[v] * s, ti = re[v] * s + im[v] * c; re[v] = re[u] - tr; im[v] = im[u] - ti; re[u] += tr; im[u] += ti; } }
    for (let i = 0; i < aus.length; i++) aus[i] = Math.hypot(re[i], im[i]);
  }
  /* Schlagzeug: Anstieg in drei Bändern je Sechzehntel. Kick unten; Snare in der Mitte mit Rauschen; Becken oben.
     z16: Songzeit jedes Sechzehntels (mit einem mehr am Ende). Ergebnis: Stärke 0–1 je Instrument und Sechzehntel. */
  const TROMMEL = { kick: [30, 110], snare: [350, 3200], hat: [7000, 15000] };
  const DR = { kick: 0.45, snare: 0.5, hat: 0.13, blut: 1, q: 0.97 };
  function schlagzeug(mono, z16, o) {
    const e = { ...DR, ...o }, H = 256, n = Math.max(0, Math.floor((mono.length - FN) / H)), m = new Float32Array(360), alt = [new Float32Array(360), new Float32Array(360), new Float32Array(360)];
    const band = Object.values(TROMMEL).map(([a, b]) => [Math.max(1, Math.round(a * FN / SR)), Math.min(359, Math.round(b * FN / SR))]), fluss = band.map(() => new Float32Array(n));
    for (let f = 0; f < n; f++) {
      betrag(mono, f * H, m); const v = alt[f % 3];
      band.forEach(([a, b], x) => { let s = 0; for (let i = a; i <= b; i++) s += Math.max(0, Math.sqrt(m[i]) - Math.sqrt(v[i])); fluss[x][f] = s / (b - a + 1); });
      v.set(m);
    }
    const N = z16.length - 1, st = fluss.map(() => new Float32Array(N));
    for (let k = 0; k < N; k++) {
      const l = z16[k + 1] - z16[k]; if (l < 0.02) continue;
      const a = Math.max(0, Math.round((z16[k] - l * 0.5) * SR / H) - 2), b = Math.min(n, Math.round((z16[k] + l * 0.5) * SR / H) - 2);
      for (let x = 0; x < 3; x++) for (let f = a; f < b; f++) { const w = fluss[x][f]; if (w > st[x][k] && w >= (fluss[x][f - 1] || 0) && w >= (fluss[x][f + 1] || 0)) st[x][k] = w; }
    }
    for (const s of st) { const q = Array.from(s).filter((v) => v > 0).sort((x, y) => x - y), g = q[Math.floor(q.length * e.q)] || 1; for (let k = 0; k < N; k++) s[k] = Math.min(1, s[k] / g); }
    // Die Kick klingt auch in der Mitte: nur was darüber hinausgeht, ist die Snare
    for (let k = 0; k < N; k++) st[1][k] = Math.max(0, st[1][k] - e.blut * st[0][k] * (1 - st[1][k]));
    return { kick: st[0], snare: st[1], hat: st[2], schwelle: e };
  }
  return { linie, weniger, schlagzeug, ART, DR };
})();
if (typeof module !== 'undefined') module.exports = Spuren;
else self.onmessage = ({ data: d }) => {
  const laut = (x) => { let q = 0; for (let i = 0; i < x.length; i += 7) q += x[i] * x[i]; return Math.sqrt(q * 7 / x.length); };
  const da = (x) => laut(x) > 0.004, dr = Spuren.schlagzeug(d.schlagzeug, d.z16), re = Spuren.schlagzeug(d.rest, d.z16, { blut: 0 });
  const anschlag = new Array(16).fill(0); for (let p = 0; p + 1 < d.z16.length; p++) anschlag[p % 16] += re.snare[p];
  self.postMessage({
    bass: da(d.bass) ? Spuren.linie(d.bass, 'bass').noten : [], gesang: da(d.gesang) ? Spuren.linie(d.gesang, 'gesang', { leiter: d.leiter, fremd: 0.1 }).noten : [],
    drums: [dr.kick, dr.snare, dr.hat], schwelle: [dr.schwelle.kick, dr.schwelle.snare, dr.schwelle.hat], drumsDa: da(d.schlagzeug), anschlag,
  });
};
