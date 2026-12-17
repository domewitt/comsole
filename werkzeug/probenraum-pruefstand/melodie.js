// Melodie-Prüfstand für die Karte Probenraum. Aufruf: node werkzeug/probenraum-pruefstand/melodie.js
// Braucht Playwright mit Chromium. FAELLE=[[tempo,stereo,bpm,transpo],...] und MELSET={...} (Stellschrauben aus MEL) als Umgebung.
// Melodie-Prüfstand: realistischerer Testsong (Stereo), Wahrheit je Sechzehntel, Kennzahlen
const { chromium } = require('playwright');
const datei = process.argv[2] || require('path').resolve(__dirname, '../../spiele/probenraum/index.html');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.goto('file://' + datei + '?stumm'); await p.waitForTimeout(300);
  await p.evaluate((m) => Object.assign(window.Probenraum.MEL, m), JSON.parse(process.env.MELSET || '{}'));
  await p.evaluate((f) => { window.FAELLE = f; }, JSON.parse(process.env.FAELLE || '[[1,true,100,0],[2,true,100,0],[1,false,100,0],[2,false,100,0],[2,true,128,5],[2,false,128,5]]'));
  const res = await p.evaluate(async () => {
    const sr = 48000;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const PHRASE = [[0,4,69],[4,2,72],[6,2,71],[8,4,69],[12,4,64],[16,6,65],[22,2,67],[24,4,69],[28,2,72],[30,2,71],[32,8,67],[40,2,64],[42,2,65],[44,4,67],[48,6,71],[54,2,74],[56,8,71],[64,2,76],[66,2,74],[68,4,72],[72,4,71],[76,4,69],[80,4,72],[84,4,69],[88,8,65],[96,4,64],[100,4,67],[104,4,72],[108,4,74],[112,12,71]];
    const MEL = [...PHRASE, ...PHRASE.map(([s,d,m]) => [s+128,d,m])];
    function song(bpm, rate, stereo, tr = 0) {
      seed = 7;
      const prog = [[9,1],[5,0],[0,0],[7,0]], takte = 16, beat = 60/bpm/rate, t0 = 0.5;
      const len = Math.ceil((t0 + takte*4*beat + 1) * sr), L = new Float32Array(len), R = new Float32Array(len);
      const f = m => 440 * Math.pow(2, (m-69)/12);
      const add = (s, v, pan) => { if (s < 0 || s >= len) return; L[s] += v * (1-pan); R[s] += v * pan; };
      // Klavier: Obertöne klingen ab
      const klavier = (t, d, m, amp, pan) => { const s0 = Math.floor(t*sr), fr = f(m); for (let n = 0; n < (d+0.3)*sr; n++) { const u = n/sr, e = Math.exp(-u*2.2) * (u > d ? Math.exp(-(u-d)*20) : 1); if (e < 1e-4) break; let v = 0; for (let h = 1; h <= 8; h++) v += Math.sin(2*Math.PI*fr*h*u*(1+0.0004*h)) * Math.exp(-u*h*0.8) / h; add(s0+n, v*amp*e, pan); } };
      // Gesang: Sägezahn-Obertöne mit Formanten, Vibrato, Anschleifen, etwas Atem
      const gesang = (t, d, m, amp) => { const s0 = Math.floor(t*sr); let ph = 0; for (let n = 0; n < d*sr; n++) { const u = n/sr, scoop = u < 0.05 ? -0.5*(1-u/0.05) : 0, vib = u > 0.15 ? 0.25*Math.sin(2*Math.PI*5.5*u) : 0; const fr = f(m + scoop + vib); ph += 2*Math.PI*fr/sr; const e = Math.min(1, u/0.03) * Math.min(1, (d-u)/0.05); let v = 0; for (let h = 1; h <= 14; h++) { const fh = fr*h, form = Math.exp(-(((fh-700)/350)**2)) + 0.6*Math.exp(-(((fh-1200)/300)**2)) + 0.3*Math.exp(-(((fh-2600)/500)**2)) + 0.15; v += Math.sin(ph*h) * form / Math.sqrt(h); } v += (rnd()*2-1)*0.05; add(s0+n, v*amp*e, 0.5); } };
      const bass = (t, d, m) => { const s0 = Math.floor(t*sr), fr = f(m); for (let n = 0; n < d*sr; n++) { const u = n/sr, e = Math.min(1,u/0.005)*Math.exp(-u*1.5)*Math.min(1,(d-u)/0.02); let v = 0; for (let h=1;h<=4;h++) v += Math.sin(2*Math.PI*fr*h*u)/h; add(s0+n, v*0.35*e, 0.5); } };
      const kick = t => { const s0 = Math.floor(t*sr); for (let n = 0; n < 0.25*sr; n++) { const u = n/sr; add(s0+n, Math.sin(2*Math.PI*(50+110*Math.exp(-u*30))*u)*0.9*Math.exp(-u*14), 0.5); } };
      const snare = t => { const s0 = Math.floor(t*sr); for (let n = 0; n < 0.2*sr; n++) { const u = n/sr; add(s0+n, ((rnd()*2-1)*0.45 + Math.sin(2*Math.PI*190*u)*0.3)*Math.exp(-u*22), 0.5); } };
      const hat = t => { const s0 = Math.floor(t*sr); let pv = 0; for (let n = 0; n < 0.05*sr; n++) { const x = rnd()*2-1, hp = x - pv; pv = x; add(s0+n, hp*0.12*Math.exp(-n/sr*80), 0.3); } };
      for (let b = 0; b < takte; b++) {
        const [r0, m] = prog[b%4], r = (r0 + tr) % 12, tb = t0 + b*4*beat, toene = [0, m?3:4, 7].map(i => 60 + ((r+i)%12));
        for (const k of [0, 1.5, 2, 3.5]) toene.forEach((tn, i) => klavier(tb + k*beat, beat*1.4, tn, 0.11, [0.15, 0.85, 0.3][i]));
        for (let k = 0; k < 4; k++) bass(tb + k*beat, beat*0.9, 36 + r);
        kick(tb); kick(tb + 2*beat); kick(tb + 2.5*beat); snare(tb + beat); snare(tb + 3*beat);
        for (let k = 0; k < 8; k++) hat(tb + k*beat/2);
      }
      for (const [s, d, m] of MEL) gesang(t0 + s*beat/4 + (rnd()-0.5)*0.03/rate, d*beat/4*0.95, m + tr, 0.09);
      if (!stereo) for (let i = 0; i < len; i++) L[i] = R[i] = (L[i] + R[i]) / 2;
      return { L, R };
    }
    // Wahrheit je Sechzehntel
    
    const out = [];
    const FAELLE = window.FAELLE;
    for (const [rate, stereo, bpm0, tr] of FAELLE) {
      const wahr = new Array(256).fill(null); for (const [s, d, m] of MEL) for (let i = s; i < s + d; i++) wahr[i] = m + tr;
      const { L, R } = song(bpm0, rate, stereo, tr), { Ohr, werteAus } = window.Probenraum;
      Ohr.vorbereiten(sr); Ohr.ankern(0, rate); Ohr.laeuft = true;
      const t1 = performance.now();
      for (let i = 0; i + 2048 <= L.length; i += 2048) {
        const l = L.slice(i, i + 2048), r = R.slice(i, i + 2048);
        if (Ohr.messe) Ohr.fuettere(l, r); else Ohr.fuettere(l.map((x, k) => (x + r[k]) / 2));
      }
      const dauer = performance.now() - t1;
      const s = werteAus('x');
      if (!s) { out.push({ rate, stereo, fehler: 'nichts erkannt' }); continue; }
      const akk = s.takte.map(t => t.c.map(c => c ? c.r + (c.m ? 'm' : '') : '-').join('/')).join(' ');
      let best = null;
      for (const vers of [-32, -16, 0, 16, 32]) {        // ganze Takte versetzt? bestes nehmen
        const erk = new Array(256).fill(null);
        for (const n of s.mel) for (let i = n.p + vers; i < n.p + vers + n.d; i++) if (i >= 0 && i < 256) erk[i] = n.m;
        let V = 0, D = 0, VD = 0, ton = 0, klasse = 0, richtig = 0; const hist = {};
        for (let i = 0; i < 256; i++) {
          const w = wahr[i], e = erk[i];
          if (w !== null) V++; if (e !== null) D++;
          if (w !== null && e !== null) { VD++; hist[e - w] = (hist[e - w] || 0) + 1; if (w === e) ton++; if ((w - e) % 12 === 0) klasse++; }
          if ((w === null && e === null) || (w !== null && w === e)) richtig++;
        }
        const k = { vers, recall: +(VD / V).toFixed(2), praez: +(VD / (D || 1)).toFixed(2), tonGenau: +(ton / (VD || 1)).toFixed(2), tonOktavfrei: +(klasse / (VD || 1)).toFixed(2), gesamt: +(richtig / 256).toFixed(2), hist: JSON.stringify(hist) };
        if (!best || k.gesamt > best.gesamt) best = k;
      }
      out.push({ rate, stereo, tr, bpm: s.bpm, akkordeOk: tr ? akk : (akk === '9m 5 0 7 9m 5 0 7 9m 5 0 7 9m 5 0 7' ? 'ok' : akk), ...best, noten: s.mel.length, msProSekunde: +(dauer / (L.length / sr)).toFixed(1) });
    }
    return out;
  });
  console.table(res); if (fehler.length) console.log(fehler);
  await b.close();
})();
