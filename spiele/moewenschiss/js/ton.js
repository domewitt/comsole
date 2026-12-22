// Klang, alles gerechnet. Der Bildschirm macht Möwen, Meer und Treffer, das Handy spritzt und gluckert selbst.
const Ton = (() => {
  let ctx = null, haupt = null, rauschen = null, meer = null;
  function start() {
    if (ctx) { ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); haupt = ctx.createDynamicsCompressor(); haupt.threshold.value = -16; haupt.ratio.value = 6; haupt.connect(ctx.destination);
    rauschen = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ctx.resume();
  }
  const raum = (pan) => { if (!pan || !ctx.createStereoPanner) return haupt; const p = ctx.createStereoPanner(); p.pan.value = klemm(pan, -1, 1); p.connect(haupt); return p; };
  function pling(f, laut = .2, dauer = .8, wann = 0, art = 'sine', bis = 0, pan = 0) {
    const t = ctx.currentTime + wann, o = ctx.createOscillator(), g = ctx.createGain(); o.type = art; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dauer); o.connect(g); g.connect(raum(pan)); o.start(t); o.stop(t + dauer + .05);
  }
  function zisch(laut, dauer, von, bis, wann = 0, Q = .8, pan = 0) {
    const t = ctx.currentTime + wann, q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); q.buffer = rauschen; q.loop = true; f.type = 'bandpass'; f.Q.value = Q;
    f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dauer);
    q.connect(f); f.connect(g); g.connect(raum(pan)); q.start(t, Math.random()); q.stop(t + dauer + .05);
  }
  // Möwenschrei: ein sägender Ton, der hochschnappt und abfällt, durch einen engen Schnabel
  function kiau(laut, hoch = 1, wann = 0, pan = 0, dauer = .26) {
    const t = ctx.currentTime + wann, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 3.2;
    o.frequency.setValueAtTime(620 * hoch, t); o.frequency.exponentialRampToValueAtTime(1280 * hoch, t + dauer * .28); o.frequency.exponentialRampToValueAtTime(740 * hoch, t + dauer);
    f.frequency.setValueAtTime(1500 * hoch, t); f.frequency.linearRampToValueAtTime(2700 * hoch, t + dauer * .3); f.frequency.linearRampToValueAtTime(1300 * hoch, t + dauer);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .025); g.gain.setValueAtTime(laut, t + dauer * .6); g.gain.exponentialRampToValueAtTime(.0008, t + dauer); o.connect(f); f.connect(g); g.connect(raum(pan)); o.start(t); o.stop(t + dauer + .05);
  }
  function wellen(an) { // leises Meer im Hintergrund
    if (!ctx) return;
    if (!meer) { if (!an) return; meer = { q: ctx.createBufferSource(), f: ctx.createBiquadFilter(), g: ctx.createGain(), l: ctx.createOscillator(), lg: ctx.createGain() }; meer.q.buffer = rauschen; meer.q.loop = true; meer.f.type = 'lowpass'; meer.f.frequency.value = 620; meer.g.gain.value = 0; meer.l.frequency.value = .13; meer.lg.gain.value = 260; meer.l.connect(meer.lg); meer.lg.connect(meer.f.frequency); meer.q.connect(meer.f); meer.f.connect(meer.g); meer.g.connect(haupt); meer.q.start(); meer.l.start(); }
    meer.g.gain.setTargetAtTime(an ? .035 : 0, ctx.currentTime, .6);
  }
  // Schifferklavier fürs Ende: zwei leicht verstimmte Zungen
  const zunge = (n, wann, dauer, laut) => { for (const c of [-7, 7]) { const t = ctx.currentTime + wann, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 440 * 2 ** ((n - 69) / 12); o.detune.value = c; f.type = 'lowpass'; f.frequency.value = 2100; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .03); g.gain.setValueAtTime(laut, t + dauer * .8); g.gain.linearRampToValueAtTime(0, t + dauer); o.connect(f); f.connect(g); g.connect(haupt); o.start(t); o.stop(t + dauer + .02); } };
  const effekte = {
    spritz() { zisch(.34, .2, 2600, 900, 0, .7); pling(520, .12, .11, 0, 'triangle', 190); },
    kugel(l = 1) { zisch(.26 * l, .09, 2600, 500, 0, .6); pling(210, .2 * l, .07, 0, 'triangle', 60); }, schrot() { zisch(.42, .26, 1900, 240, 0, .5); pling(120, .34, .2, 0, 'triangle', 42); zisch(.1, .06, 3200, 3800, .3, 3); zisch(.1, .06, 2400, 1800, .4, 3); },
    fisch() { pling(170, .3, .18, 0, 'triangle', 60); zisch(.18, .14, 900, 300); }, wal() { pling(210, .16, .5, 0, 'sine', 90); }, flamme() { zisch(.13, .16, 700, 320, 0, .5); }, rakete() { zisch(.26, .4, 500, 2400, 0, .8); pling(110, .16, .15, 0, 'triangle', 60); },
    blitz() { zisch(.16, .11, 5200, 2200, 0, 3); pling(90, .08, .08, 0, 'square', 50); }, laser() { pling(1500, .045, .07, 0, 'square', 520); }, rail() { pling(2400, .1, .35, 0, 'sawtooth', 90); zisch(.3, .3, 4200, 400, 0, .7); }, saege() { pling(300, .06, .18, 0, 'sawtooth', 620); zisch(.12, .16, 3600, 2600, 0, 4); },
    saeule() { pling(980, .09, .35, 0, 'sawtooth', 110); zisch(.2, .35, 1800, 300); }, loch() { pling(260, .16, 1, 0, 'sine', 38); zisch(.12, .9, 1600, 120, 0, 1.5); }, sonne() { pling(330, .07, .6, 0, 'triangle', 495); }, loesch() { for (let i = 0; i < 3; i++) pling([1200, 700, 300][i], .05, .05, i * .05, 'square'); }, urknall() { pling(50, .3, .7, 0, 'sine', 170); zisch(.24, .7, 200, 3200, 0, .5); },
    bogen() { pling(880 + 220 * Math.floor(Math.random() * 4), .05, .12, 0, 'triangle', 1760); zisch(.06, .08, 4000, 2500); }, klavier(pan) { for (const f of [131, 139, 196, 208, 277]) pling(f * (1 + Math.random() * .03), .07, .7, 0, 'triangle', 0, pan); zisch(.2, .2, 900, 240, 0, .6, pan); },
    atom() { pling(75, .42, 1.8, 0, 'sine', 24); zisch(.42, 1.9, 700, 70, 0, .4); zisch(.2, .3, 3000, 600); }, knacks(pan) { zisch(.09, .1, 900, 260, 0, .7, pan); }, superwaffe() { pling(110, .16, .7, 0, 'sawtooth', 440); zisch(.34, 1.1, 300, 2600, 0, .5); pling(55, .3, 1.1, .3, 'sine', 35); },
    kreuz() { pling(220, .13, .3, 0, 'sawtooth', 880); pling(330, .1, .4, .08, 'triangle', 1320); zisch(.14, .3, 600, 4200, 0, 1.2); }, dampf() { zisch(.22, .4, 2600, 5200, 0, .6); }, allevoll() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => pling(f, .1, .4, i * .07, 'triangle')); }, mitreissen() { for (let i = 0; i < 5; i++) pling(i % 2 ? 988 : 784, .14, .14, i * .17, 'square'); },
    gemeinsam() { for (const f of [131, 196, 262, 330, 392]) pling(f, .1, 1.4, 0, 'sawtooth'); pling(48, .4, 1.6, 0, 'sine', 26); zisch(.4, 1.5, 200, 3200, 0, .5); }, aufprall() { pling(90, .45, .7, 0, 'sine', 28); zisch(.4, .5, 500, 90, 0, .5); },
    wechsel() { zisch(.12, .04, 3000, 3600, 0, 4); zisch(.14, .05, 1800, 1400, .07, 4); }, kiste() { [659, 880, 1319].forEach((f, i) => pling(f, .1, .28, i * .06, 'triangle')); }, hund() { for (const w of [0, .2]) { pling(420, .16, .11, w, 'sawtooth', 190); zisch(.12, .09, 900, 400, w); } },
    disko() { for (let i = 0; i < 16; i++) { if (i % 2 === 0) pling(120, .24, .16, i * .13, 'sine', 45); else zisch(.05, .05, 7000, 8000, i * .13, 2); if ([0, 3, 6, 8, 11, 14].includes(i)) pling([220, 262, 330, 294, 262, 392][[0, 3, 6, 8, 11, 14].indexOf(i)], .07, .16, i * .13, 'square'); } },
    bumm(pan, g) { pling(130, .16 + .1 * g, .3 + .2 * g, 0, 'sine', 38, pan); zisch(.16 + .1 * g, .25 + .25 * g, 1100, 180, 0, .6, pan); },
    helfer(art) { if (art === 'kugel' || art === 'strich') zisch(.045, .06, 2400, 900); else if (art === 'granate' || art === 'rakete' || art === 'salve' || art === 'napalm') zisch(.08, .2, 500, 1500); else if (art === 'katze') pling(520, .07, .25, 0, 'sawtooth', 880); else if (art === 'gott') [262, 330, 392].forEach((f) => pling(f, .04, .5, 0, 'triangle')); else if (art === 'turm') { pling(330, .05, 1.1, 0, 'triangle', 300); } else if (art === 'fisch') pling(120, .12, .2, 0, 'triangle', 50); else if (art === 'schaf') { pling(300, .1, .16, 0, 'sawtooth', 240); pling(180, .1, .2, 0, 'sine', 420); }  },
    topf() { pling(1320, .1, .5); pling(2090, .07, .4); }, blase() { pling(600, .14, .08, 0, 'sine', 1500); }, wund() { zisch(.05, .06, 1800, 900); },
    flutvoll() { [523, 659, 784, 1047].forEach((f, i) => pling(f, .09, .3, i * .05, 'triangle')); }, flut() { zisch(.5, 1.5, 260, 1500, 0, .5); zisch(.3, .9, 1500, 300, .7, .6); pling(70, .25, 1, 0, 'sine', 40); },
    kauf() { pling(988, .12, .1, 0, 'triangle'); pling(1319, .12, .4, .08, 'triangle'); zisch(.05, .1, 5000, 6000); }, nein() { pling(196, .12, .12, 0, 'triangle'); pling(165, .12, .2, .1, 'triangle'); },
    voll() { pling(784, .14, .2); pling(1175, .14, .35, .08); },
    geschafft() { [[67, 0, 1], [72, 1, 1], [76, 2, 1], [79, 3, 3]].forEach(([n, w, l]) => { zunge(n, w * .13, l * .15, .05); zunge(n - 12, w * .13, l * .15, .03); }); }, verloren() { [[64, 0], [60, 2], [57, 4], [52, 6]].forEach(([n, w]) => zunge(n, w * .14, .3, .05)); },
    treffer(pan, g) { zisch(.26, .22, 1500, 420, 0, .8, pan); pling(300, .2, .13, 0, 'triangle', 110, pan); kiau(.12, 1.5 - .5 * g, .03, pan, .2); kiau(.07, 1.3 - .5 * g, .2, pan, .3); },
    patsch(pan) { zisch(.26, .2, 1300, 380, 0, .8, pan); kiau(.16, .55, .02, pan, .3); },
    ding() { pling(988, .1, .25); pling(1480, .08, .4, .07); }, // Handy: getroffen
    super() { [784, 988, 1175, 1568].forEach((f, i) => pling(f, .1, .35, i * .06, 'triangle')); },
    platsch(pan, tiefe) { const l = [.05, .1, .17][tiefe]; zisch(l, .35, 900, 260, 0, .7, pan); pling(170, l * .7, .2, .02, 'sine', 70, pan); },
    schrei(pan, tiefe) { const l = [.025, .05, .085][tiefe], h = [1.35, 1.12, .95][tiefe]; for (let i = 0; i < 3; i++) kiau(l * (1 - i * .18), h * (1 - i * .03), i * .27, pan); },
    gross() { kiau(.24, .5, 0, 0, .55); kiau(.18, .46, .5, 0, .7); },
    pups() { pling(150, .16, .28, 0, 'sawtooth', 62); zisch(.05, .25, 500, 200); },
    klatsch() { zisch(.38, .28, 700, 180, 0, .6); pling(120, .25, .2, 0, 'sine', 48); },
    putz() { zisch(.14, .16, 3000, 1800, 0, 2); }, sauber() { pling(1200, .1, .14, 0, 'sine', 2100); pling(1500, .1, .18, .12, 'sine', 2600); },
    tuut() { for (const [f, l] of [[92, .2], [138, .14], [185, .08]]) { pling(f, l, 1.7, 0, 'sawtooth'); pling(f * 1.004, l, 1.7, 0, 'sawtooth'); } },
    boje() { pling(660, .16, 1.6); pling(1741, .07, 1.1); pling(655, .1, 1.4, .42); },
    rad() { zisch(.2, 1.2, 500, 2200, 0, 1.2); effekte.super(); },
    nacht() { [440, 415, 392, 370, 349].forEach((f, i) => pling(f / 2, .1, .5, i * .09, 'triangle')); },
    schaf() { const t = ctx.currentTime, o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(270, t + .7); m.frequency.value = 8.5; mg.gain.value = 34; m.connect(mg); mg.connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 1.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.26, t + .05); g.gain.setValueAtTime(.26, t + .5); g.gain.linearRampToValueAtTime(0, t + .75); o.connect(f); f.connect(g); g.connect(haupt); o.start(t); m.start(t); o.stop(t + .8); m.stop(t + .8); },
    geklaut() { pling(392, .13, .22, 0, 'triangle'); pling(294, .13, .4, .18, 'triangle'); },
    zaehl() { pling(587, .13, .16, 0, 'triangle'); }, los() { pling(880, .16, .5, 0, 'triangle'); kiau(.12, 1, .1); kiau(.1, 1.1, .35); },
  };
  // Dauerfeuer und Helfer lösen schnell aus: Derselbe Klang braucht eine kleine Pause
  const zuletzt = {}, PAUSE = { treffer: 80, wund: 90, platsch: 90, bumm: 110, helfer: 80, knacks: 90, saeule: 90, blitz: 80, klavier: 120, atom: 350, loch: 500, laser: 60, sonne: 600, kugel: 38, flamme: 90, kauf: 60, nein: 200, super: 200, ding: 90, schrei: 60, kreuz: 350, dampf: 200 };
  return { start, wellen, effekt(n, ...a) { if (!ctx || ctx.state !== 'running') return; const t = performance.now(); if (t - (zuletzt[n] || 0) < (PAUSE[n] || 45)) return; if (!effekte[n]) return; zuletzt[n] = t; effekte[n](...a); }, schuss(id) { const w = WAFFEN.find((q) => q.id === id) || WAFFEN[0]; this.effekt({ strahl: 'spritz', napalm: 'rakete', schwarm: 'rakete', orbital: 'saeule', atom: 'rakete' }[w.art] || w.art, w.id === 'minigun' ? .6 : 1); }, get an() { return !!ctx; } };
})();
