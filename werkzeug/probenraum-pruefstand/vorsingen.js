// Prüft das Vorsingen: synthetische Singstimme (Vibrato, Anschleifen, etwas zu tief, unpünktlich, mit Raumrauschen)
const datei = process.argv[2] || require('path').resolve(__dirname, '../../spiele/probenraum/index.html');
// singt die Demo-Melodie über einen Zeitplan der Band; YIN + Auswertung sollen die Melodie zurückliefern.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto('file://' + datei + '?stumm'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const { yin, Vorsingen, demoSong } = window.Probenraum, song = demoSong(), sr2 = 24000;
    let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = [];
    for (const [name, oktave, verstimmt, rauschen] of [['klar', 0, -0.2, 0.01], ['Männerstimme, Oktave tiefer', -12, 0.15, 0.03], ['laut gerauscht', 0, -0.3, 0.08]]) {
      const bpm = 96, d = 60 / bpm / 4, start = 2, schritte = 128;
      const plan = []; for (let s = 0; s < schritte; s++) plan.push([start + s * d, s, d]);
      const len = Math.ceil((start + schritte * d + 1) * sr2), x = new Float32Array(len);
      for (const n of song.mel.filter(n => n.p < schritte)) {
        const t0 = start + n.p * d + (rnd() - 0.5) * 0.06, dauer = n.d * d * 0.9, s0 = Math.floor(t0 * sr2); let ph = 0;
        for (let i = 0; i < dauer * sr2; i++) {
          const u = i / sr2, scoop = u < 0.06 ? -0.7 * (1 - u / 0.06) : 0, vib = u > 0.12 ? 0.3 * Math.sin(2 * Math.PI * 5.2 * u) : 0;
          const f = 440 * Math.pow(2, (n.m + oktave + verstimmt + scoop + vib - 69) / 12); ph += 2 * Math.PI * f / sr2;
          const e = Math.min(1, u / 0.03) * Math.min(1, (dauer - u) / 0.04);
          let v = 0; for (let h = 1; h <= 10; h++) v += Math.sin(ph * h) * Math.exp(-(((f * h - 600) / 500) ** 2)) / h + Math.sin(ph * h) * 0.1 / h;
          if (s0 + i < len) x[s0 + i] += v * 0.15 * e;
        }
      }
      for (let i = 0; i < len; i++) x[i] += (rnd() * 2 - 1) * rauschen;
      // wie in der Karte: alle 256 Werte eine Messung über das Fenster
      const fenster = 1024, tauMax = Math.floor(sr2 / 70), tauMin = Math.floor(sr2 / 1100), L = fenster + tauMax + 2, gehoert = [];
      for (let e = L; e < len; e += 256) {
        const w = x.subarray(e - L, e); let rms = 0; for (const v of w) rms += v * v; rms = Math.sqrt(rms / L);
        const m = rms > 0.004 ? yin(w, sr2, fenster, tauMin, tauMax) : null;
        gehoert.push([(e - L / 2) / sr2, m && m.sicher > 0.8 ? 69 + 12 * Math.log2(m.f / 440) : null]);
      }
      const erg = Vorsingen.auswerten(plan, gehoert, song.tonart);
      const wahr = new Array(schritte).fill(null), erk = new Array(schritte).fill(null);
      for (const n of song.mel) for (let i = n.p; i < n.p + n.d && i < schritte; i++) wahr[i] = n.m;
      for (const n of erg.neu || []) for (let i = n.p; i < n.p + n.d && i < schritte; i++) erk[i] = n.m;
      let ok = 0, okOkt = 0, V = 0, VD = 0; for (let i = 0; i < schritte; i++) { if (wahr[i] === erk[i]) ok++; if (wahr[i] !== null) { V++; if (erk[i] !== null) { VD++; if ((wahr[i] - erk[i]) % 12 === 0) okOkt++; } } }
      out.push({ name, gesamt: +(ok / schritte).toFixed(2), gefunden: +(VD / V).toFixed(2), tonOktavfrei: +(okOkt / VD).toFixed(2), noten: (erg.neu || []).length, soll: song.mel.filter(n => n.p < schritte).length });
    }
    return out;
  });
  console.table(r); if (fehler.length) console.log(fehler);
  await b.close();
})();
