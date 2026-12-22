// Klang. Stille ist der Normalfall: Dinge klopfen ihren Ton nur ab und zu an („ruf“).
// Gehaltene Töne („Stimmen“) gibt es nur, solange jemand sendet, und sie verstummen, sobald es passt.
// Das Wummern zweier fast gleicher Töne wird nicht nachgemacht: Es entsteht von selbst, wenn beide Töne laufen.
const PULS = .12; // Abstand der Tonpulse in Sekunden
const Ton = (() => {
  let ctx = null, haupt = null, welleForm = null, rauschen = null;
  const stimmen = new Map();
  function start() {
    if (ctx) { ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A();
    haupt = ctx.createDynamicsCompressor(); haupt.threshold.value = -14; haupt.connect(ctx.destination);
    // Etwas Oberton, damit auch kleine Handy-Lautsprecher die tiefen Töne schaffen
    welleForm = ctx.createPeriodicWave(new Float32Array([0, 0, 0, 0]), new Float32Array([0, 1, .16, .05]));
    rauschen = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ctx.resume();
  }
  // wunsch: { name: [frequenz, lautstärke 0…1] }. Was fehlt, klingt aus.
  function stelle(wunsch) {
    if (!ctx) return;
    const t = ctx.currentTime;
    for (const [n, [f, g]] of Object.entries(wunsch)) {
      let s = stimmen.get(n);
      if (!s) {
        if (g < .003) continue;
        s = { o: ctx.createOscillator(), g: ctx.createGain(), leer: 0 };
        s.o.setPeriodicWave(welleForm); s.o.frequency.value = f; s.g.gain.value = 0;
        s.o.connect(s.g); s.g.connect(haupt); s.o.start(); stimmen.set(n, s);
      }
      s.o.frequency.setTargetAtTime(f, t, .012); s.g.gain.setTargetAtTime(g * .15, t, .07); s.leer = 0;
    }
    for (const [n, s] of stimmen) if (!wunsch[n] || wunsch[n][1] < .003) {
      s.g.gain.setTargetAtTime(0, t, .1);
      if (++s.leer > 60) { s.o.stop(); s.g.disconnect(); stimmen.delete(n); }
    }
  }
  function pling(f, laut = .2, dauer = .8, wann = 0, art = 'sine') {
    if (!ctx) return;
    const t = ctx.currentTime + wann, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = art; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dauer);
    o.connect(g); g.connect(haupt); o.start(t); o.stop(t + dauer + .05);
  }
  function zisch(laut, dauer, von, bis, wann = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + wann, q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    q.buffer = rauschen; q.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.0008, t + dauer);
    q.connect(f); f.connect(g); g.connect(haupt); q.start(t); q.stop(t + dauer + .05);
  }
  let luft = null; // leises Rauschen für den Sturm aus dem Lärmhorn
  function wind(staerke) {
    if (!ctx) return;
    if (!luft) { if (staerke < .01) return; luft = { q: ctx.createBufferSource(), f: ctx.createBiquadFilter(), g: ctx.createGain() }; luft.q.buffer = rauschen; luft.q.loop = true; luft.f.type = 'bandpass'; luft.f.Q.value = .7; luft.g.gain.value = 0; luft.q.connect(luft.f); luft.f.connect(luft.g); luft.g.connect(haupt); luft.q.start(); }
    luft.f.frequency.setTargetAtTime(260 + 420 * staerke, ctx.currentTime, .15); luft.g.gain.setTargetAtTime(staerke * .09, ctx.currentTime, .15);
  }
  const effekte = {
    ruf(f, laut) { pling(f, .1 * laut, 1.5); pling(f * 2, .022 * laut, .8); pling(f * 4, .01 * laut, .25); },
    sprung() { zisch(.05, .16, 500, 1400); },
    puls(f, laut, trifft) { pling(f * 2, .075 * laut, .09, 0, 'triangle'); pling(f, .06 * laut, .11, 0, 'square'); zisch(.03 * laut, .05, 2400, 900); if (trifft) pling(f * 4, .03 * laut, .05, .03); },
    drohne() { zisch(.12, .5, 300, 1600); pling(520, .06, .18, .1, 'triangle'); pling(780, .06, .25, .22, 'triangle'); },
    schritt() { zisch(.022, .06, 900, 400); },
    landung() { zisch(.06, .12, 420, 160); },
    fang() { pling(1320, .06, .5); pling(1980, .035, .6, .05); },
    klirr() { zisch(.35, .7, 3200, 6500); for (let i = 0; i < 16; i++) pling(1500 + Math.random() * 3800, .05, .5 + Math.random() * .8, Math.random() * .5); },
    lampe(i) { pling([528, 660, 792][i] || 528, .16, 1.4); },
    tor() { [264, 330, 396, 528, 660, 792].forEach((f, i) => pling(f, .13, 3, i * .09, 'triangle')); zisch(.12, 1.6, 120, 420, .3); },
    aus() { pling(180, .2, .7, 0, 'sawtooth'); pling(90, .2, 1, .1, 'sawtooth'); },
    rohr() { zisch(.2, 1.1, 300, 2600); },
    sturz() { zisch(.12, .4, 700, 200); },
    peng(f, r) { pling(f, .16, .5, 0, 'triangle'); pling(f * 2, .1, .35, .02); pling(f * 3, .05, .3, .04); zisch(.16 + .05 * r, .35, 2600, 5200); if (r > 1.2) zisch(.3, .7, 200, 60); },
    schale(f) { pling(f / 2, .2, .5, 0, 'triangle'); zisch(.2, .4, 1800, 700); },
    bass() { if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(32, t + .4); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.connect(g); g.connect(haupt); o.start(t); o.stop(t + .6); zisch(.2, .4, 300, 70); },
    dash() { zisch(.12, .22, 900, 2600); }, autsch() { pling(220, .18, .25, 0, 'sawtooth'); pling(155, .18, .3, .06, 'sawtooth'); },
    schrott() { pling(1250 + Math.random() * 500, .05, .16); }, funke() { [660, 880, 1320].forEach((f, i) => pling(f, .1, .7, i * .07)); },
    schuss() { pling(300, .06, .25, 0, 'square'); zisch(.05, .2, 1500, 500); }, stampf() { zisch(.35, .5, 260, 50); pling(55, .4, .5); }, still() { pling(1500, .06, .3); },
    kommen() { pling(150, .12, .5, 0, 'sawtooth'); pling(142, .12, .5, .1, 'sawtooth'); }, bake() { [392, 523, 784].forEach((f, i) => pling(f, .09, .8, i * .06)); }, entdeckt() { [330, 440, 660].forEach((f, i) => pling(f, .1, 1.6, i * .14, 'triangle')); },
    feder() { if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(520, t + .28); g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g); g.connect(haupt); o.start(t); o.stop(t + .45); },
    roehre() { [440, 554, 659, 880].forEach((f, i) => pling(f, .14, 1.6, i * .11, 'triangle')); }, steckt(i) { pling([330, 415, 494, 659][i], .2, 2, i * .25, 'triangle'); zisch(.12, .4, 400, 1800, i * .25); },
    boss() { [70, 74, 98].forEach((f, i) => pling(f, .4, 2.2, i * .15, 'sawtooth')); zisch(.4, 1.8, 90, 500); }, bosstot() { zisch(.5, 2.4, 3000, 60); [880, 660, 440, 330].forEach((f, i) => pling(f, .15, 1, i * .18)); },
    trommel(i) { if (i % 4 === 0) { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.24, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g); g.connect(haupt); o.start(t); o.stop(t + .25); } if (i % 8 === 4) zisch(.07, .13, 1400, 2200); if (i % 2) zisch(.018, .04, 6000, 7000); if (i % 16 === 11) pling(98, .1, .18, 0, 'triangle'); },
    flucht() { for (let i = 0; i < 7; i++) pling(900 + Math.random() * 700, .05, .14, i * .06, 'square'); },
  };
  return { start, stelle, wind, effekt(n, ...a) { if (ctx && ctx.state === 'running') effekte[n](...a); }, get an() { return !!ctx; } };
})();
