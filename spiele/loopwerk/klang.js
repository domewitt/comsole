// Loopwerk – Klänge aus dem Code: Schlagzeug, DJ-Effekte, Beat-Stile und Starter-Loops.
// Jede Klangfunktion bekommt (Kontext, Ziel-Knoten, Startzeit, Stärke). So klingt sie live
// im AudioContext genauso wie beim Speichern des Songs im OfflineAudioContext.

const KLANG = (() => {
  const rauschen = new WeakMap();
  function rausch(ctx) {
    let b = rauschen.get(ctx);
    if (!b) {
      b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      rauschen.set(ctx, b);
    }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; return s;
  }
  function huelle(ctx, t, spitze, abkling, a = 0.002) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(spitze, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + abkling);
    return g;
  }
  function osz(ctx, typ, f, t, dauer) { const o = ctx.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dauer + 0.05); return o; }
  function rauschStoss(ctx, ziel, t, v, dauer, filterTyp, f, q = 0.8) {
    const n = rausch(ctx), fl = ctx.createBiquadFilter(); fl.type = filterTyp; fl.frequency.value = f; fl.Q.value = q;
    const g = huelle(ctx, t, v, dauer);
    n.connect(fl).connect(g).connect(ziel); n.start(t, Math.random()); n.stop(t + dauer + 0.05);
    return { n, fl, g };
  }

  // ---------- Schlagzeug ----------
  const TROMMEL = {
    kick(ctx, z, t, v) {
      const o = osz(ctx, 'sine', 150, t, 0.5); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      const g = huelle(ctx, t, v * 1.1, 0.42, 0.001); o.connect(g).connect(z);
      rauschStoss(ctx, z, t, v * 0.25, 0.012, 'highpass', 2500);
    },
    snare(ctx, z, t, v) {
      const o = osz(ctx, 'triangle', 220, t, 0.2); o.frequency.exponentialRampToValueAtTime(160, t + 0.08);
      o.connect(huelle(ctx, t, v * 0.5, 0.11)).connect(z);
      rauschStoss(ctx, z, t, v * 0.6, 0.2, 'bandpass', 2200, 0.6);
    },
    clap(ctx, z, t, v) {
      for (const d of [0, 0.011, 0.023]) rauschStoss(ctx, z, t + d, v * 0.55, d > 0.02 ? 0.18 : 0.025, 'bandpass', 1300, 1.1);
    },
    hat(ctx, z, t, v) { rauschStoss(ctx, z, t, v * 0.32, 0.045, 'highpass', 7800); },
    openhat(ctx, z, t, v) { rauschStoss(ctx, z, t, v * 0.28, 0.32, 'highpass', 7000); },
    becken(ctx, z, t, v) {
      rauschStoss(ctx, z, t, v * 0.35, 1.6, 'highpass', 5200, 0.5);
      rauschStoss(ctx, z, t, v * 0.18, 0.7, 'bandpass', 3400, 0.7);
    },
    tom(ctx, z, t, v) {
      const o = osz(ctx, 'sine', 210, t, 0.4); o.frequency.exponentialRampToValueAtTime(95, t + 0.3);
      o.connect(huelle(ctx, t, v * 0.8, 0.34)).connect(z);
    },
    rim(ctx, z, t, v) {
      const o = osz(ctx, 'square', 1700, t, 0.05); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700;
      o.connect(bp).connect(huelle(ctx, t, v * 0.35, 0.035)).connect(z);
      rauschStoss(ctx, z, t, v * 0.2, 0.02, 'highpass', 4000);
    },
  };

  // ---------- DJ-Effekte ----------
  const DJ = {
    horn(ctx, z, t, v) {
      for (const [ab, d] of [[0, 0.16], [0.2, 0.16], [0.4, 0.55]]) for (const f of [415, 622]) {
        const o = osz(ctx, 'sawtooth', f, t + ab, d); o.frequency.linearRampToValueAtTime(f * 0.97, t + ab + d);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + ab); g.gain.linearRampToValueAtTime(v * 0.13, t + ab + 0.02); g.gain.setValueAtTime(v * 0.13, t + ab + d - 0.04); g.gain.linearRampToValueAtTime(0.0001, t + ab + d);
        o.connect(lp).connect(g).connect(z);
      }
    },
    riser(ctx, z, t, v, dauer = 2) {
      const { fl, g } = rauschStoss(ctx, z, t, v * 0.3, dauer, 'bandpass', 300, 3);
      fl.frequency.exponentialRampToValueAtTime(9000, t + dauer);
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.35, t + dauer * 0.95); g.gain.linearRampToValueAtTime(0.0001, t + dauer);
      const o = osz(ctx, 'sawtooth', 110, t, dauer); o.frequency.exponentialRampToValueAtTime(880, t + dauer);
      const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(v * 0.06, t + dauer * 0.95); og.gain.linearRampToValueAtTime(0.0001, t + dauer);
      o.connect(og).connect(z);
    },
    laser(ctx, z, t, v) {
      const o = osz(ctx, 'square', 2400, t, 0.3); o.frequency.exponentialRampToValueAtTime(120, t + 0.28);
      o.connect(huelle(ctx, t, v * 0.16, 0.28)).connect(z);
    },
    scratch(ctx, z, t, v) {
      // vor und zurück: Bandpass rauscht hoch und runter
      for (let i = 0; i < 4; i++) {
        const a = t + i * 0.09, { fl } = rauschStoss(ctx, z, a, v * 0.5, 0.08, 'bandpass', i % 2 ? 2400 : 700, 4);
        fl.frequency.exponentialRampToValueAtTime(i % 2 ? 600 : 2600, a + 0.08);
      }
    },
    rueck(ctx, z, t, v) {
      const { fl, g } = rauschStoss(ctx, z, t, v * 0.5, 0.8, 'bandpass', 3000, 2);
      fl.frequency.setValueAtTime(3000, t); fl.frequency.exponentialRampToValueAtTime(200, t + 0.8);
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v * 0.5, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.8);
    },
    boom(ctx, z, t, v) {
      const o = osz(ctx, 'sine', 90, t, 1.4); o.frequency.exponentialRampToValueAtTime(30, t + 1.2);
      o.connect(huelle(ctx, t, v * 1.2, 1.3, 0.005)).connect(z);
      rauschStoss(ctx, z, t, v * 0.4, 0.6, 'lowpass', 400);
    },
    sirene(ctx, z, t, v) {
      const o = osz(ctx, 'square', 600, t, 1.2), lfo = osz(ctx, 'sine', 5, t, 1.2), lg = ctx.createGain(); lg.gain.value = 250;
      lfo.connect(lg).connect(o.frequency);
      const g = ctx.createGain(); g.gain.setValueAtTime(v * 0.1, t); g.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      o.connect(g).connect(z);
    },
    reverse(ctx, z, t, v) {
      const { g } = rauschStoss(ctx, z, t, v * 0.4, 1.2, 'highpass', 4000, 0.5);
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.4, t + 1.15); g.gain.linearRampToValueAtTime(0.0001, t + 1.2);
    },
  };

  const PADS = [
    { id: 'kick', name: 'Kick', taste: '1', art: 'trommel' },
    { id: 'snare', name: 'Snare', taste: '2', art: 'trommel' },
    { id: 'clap', name: 'Clap', taste: '3', art: 'trommel' },
    { id: 'hat', name: 'Hi-Hat', taste: '4', art: 'trommel' },
    { id: 'openhat', name: 'Offen', taste: '5', art: 'trommel' },
    { id: 'becken', name: 'Becken', taste: '6', art: 'trommel' },
    { id: 'tom', name: 'Tom', taste: '7', art: 'trommel' },
    { id: 'rim', name: 'Rim', taste: '8', art: 'trommel' },
    { id: 'horn', name: 'Horn', taste: 'q', art: 'dj' },
    { id: 'scratch', name: 'Scratch', taste: 'w', art: 'dj' },
    { id: 'riser', name: 'Riser', taste: 'e', art: 'dj' },
    { id: 'laser', name: 'Laser', taste: 'r', art: 'dj' },
    { id: 'rueck', name: 'Rück\u00ADspul', taste: 't', art: 'dj' },
    { id: 'boom', name: 'Boom', taste: 'z', art: 'dj' },
    { id: 'sirene', name: 'Si\u00ADrene', taste: 'u', art: 'dj' },
    { id: 'reverse', name: 'Re\u00ADverse', taste: 'i', art: 'dj' },
  ];

  function spiele(ctx, ziel, id, t, v = 0.9, dauer) {
    const f = TROMMEL[id] || DJ[id];
    if (f) f(ctx, ziel, t, v, dauer);
  }

  // ---------- Beat-Stile ----------
  // 16 Schritte = 1 Takt. X betont, x normal, o leise. „leicht“ spielt nur Kick und Hi-Hat.
  const STILE = {
    boombap: { name: 'Boom Bap', bpm: 90, swing: 0.1, kick: 'X......x..X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.xo' },
    pop: { name: 'Pop', bpm: 110, swing: 0, kick: 'X.....x.X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
    house: { name: 'House', bpm: 124, swing: 0, kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.', openhat: '..x...x...x...x.' },
    trap: { name: 'Trap', bpm: 140, swing: 0, kick: 'X......X..X.....', snare: '........X.......', hat: 'x.x.x.x.x.xxx.xx' },
    reggaeton: { name: 'Reggaeton', bpm: 95, swing: 0, kick: 'X...X...X...X...', snare: '...x..x....x..x.', hat: 'o.o.o.o.o.o.o.o.' },
    rock: { name: 'Rock', bpm: 120, swing: 0, kick: 'X.......X.X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
    lofi: { name: 'Lo-Fi', bpm: 80, swing: 0.16, kick: 'X..x......X.....', snare: '....X.......X..o', hat: 'x.ox.ox.x.ox.ox.' },
    funk: { name: 'Funk', bpm: 105, swing: 0.06, kick: 'X..x..X...X..x..', snare: '....X..o.o..X..o', hat: 'xxxxxxxxxxxxxxxx' },
  };
  const LEICHT = new Set(['kick', 'hat']);
  const STAERKE = { X: 1, x: 0.72, o: 0.38 };

  // Liefert die Schläge eines Schritts: [[pad, stärke], …]
  function beatSchritt(stilId, stufe, schritt) {
    const st = STILE[stilId]; if (!st || !stufe) return [];
    const r = [], s = schritt % 16;
    for (const pad of ['kick', 'snare', 'clap', 'hat', 'openhat']) {
      const muster = st[pad]; if (!muster) continue;
      if (stufe === 1 && !LEICHT.has(pad)) continue;
      const c = muster[s]; if (STAERKE[c]) r.push([pad, STAERKE[c] * (stufe === 1 ? 0.8 : 1)]);
    }
    return r;
  }

  function klick(ctx, ziel, t, betont) {
    const o = osz(ctx, 'sine', betont ? 1760 : 1180, t, 0.05);
    o.connect(huelle(ctx, t, 0.3, 0.04, 0.001)).connect(ziel);
  }

  // ---------- Starter-Loops ----------
  // Vier Takte in der Tonart des Projekts, gerechnet mit SR mono. Damit gelingt sofort ein Song.
  const STARTER = [
    { id: 'akkorde', name: 'Akkorde' },
    { id: 'bass', name: 'Bass' },
    { id: 'melodie', name: 'Melodie' },
    { id: 'flaeche', name: 'Fläche' },
  ];

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // Stufen der Folge (in Halbtönen über dem Grundton) und ob der Akkord Moll ist
  function folge(tonart) {
    return tonart.modus === 'moll'
      ? [[0, 'm'], [8, ''], [3, ''], [10, '']]        // i – VI – III – VII
      : [[0, ''], [7, ''], [9, 'm'], [5, '']];        // I – V – vi – IV
  }

  async function starter(id, tonart, bpm, sr) {
    const takt = 240 / bpm, len = Math.round(takt * 4 * sr);
    const ctx = new OfflineAudioContext(1, len, sr);
    const out = ctx.createGain(); out.gain.value = 0.8; out.connect(ctx.destination);
    const basis = 48 + tonart.grund; // C3 + Grundton
    const achtel = takt / 8, sech = takt / 16;
    const ton = (f, t, d, typ, v, cut, att = 0.005) => {
      const o = osz(ctx, typ, f, t, d), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att);
      g.gain.exponentialRampToValueAtTime(v * 0.4, t + Math.min(d, 0.3)); g.gain.linearRampToValueAtTime(0.0001, t + d);
      o.connect(lp).connect(g).connect(out);
    };
    folge(tonart).forEach(([stufe, art], b) => {
      const t0 = b * takt, r = basis + stufe, drei = art === 'm' ? 3 : 4;
      const akk = [r + 12, r + 12 + drei, r + 19];
      if (id === 'akkorde') {
        for (const [ab, d] of [[0, 3], [3, 1.5], [6, 2]]) for (const m of akk) {
          ton(midiHz(m), t0 + ab * achtel, d * achtel, 'triangle', 0.16, 2600);
          ton(midiHz(m) * 2.003, t0 + ab * achtel, d * achtel * 0.6, 'sine', 0.04, 4000);
        }
      } else if (id === 'bass') {
        const muster = [[0, 1.6, 0], [2, 0.8, 0], [3, 0.8, 12], [4, 1.6, 0], [6, 0.8, 7], [7, 0.8, 0]];
        for (const [ab, d, plus] of muster) ton(midiHz(r - 12 + plus), t0 + ab * achtel, d * achtel, 'sawtooth', 0.32, 420, 0.004);
      } else if (id === 'melodie') {
        const arp = [akk[0] + 12, akk[1] + 12, akk[2] + 12, akk[1] + 12];
        for (let i = 0; i < 16; i += 2) ton(midiHz(arp[(i / 2) % 4]), t0 + i * sech, sech * 1.6, 'square', 0.07, 3200, 0.002);
      } else if (id === 'flaeche') {
        for (const m of akk) for (const verst of [-0.08, 0.08]) {
          const o = osz(ctx, 'sawtooth', midiHz(m) * Math.pow(2, verst / 12), t0, takt), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
          const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.045, t0 + takt * 0.3); g.gain.setValueAtTime(0.045, t0 + takt * 0.85); g.gain.linearRampToValueAtTime(0.0001, t0 + takt);
          o.connect(lp).connect(g).connect(out);
        }
      }
    });
    const buf = await ctx.startRendering();
    return buf.getChannelData(0).slice();
  }

  // ---------- Instrumente für Noten-Spuren und Tasten ----------
  const TOENE = [
    { id: 'piano', name: 'Piano' },
    { id: 'synth', name: 'Synth' },
    { id: 'bass', name: 'Bass' },
    { id: 'glocke', name: 'Glocke' },
    { id: 'flaeche', name: 'Fläche' },
    { id: 'orgel', name: 'Orgel' },
  ];

  // Spielt eine Note. dauer = null: klingt, bis stop(t) kommt (gehaltene Taste).
  // Zwei Hüllen: „form“ ist der Klang (Anschlag, Abklingen), „frei“ das Loslassen.
  function note(ctx, ziel, klang, midi, t, dauer, v = 0.8) {
    const f = midiHz(midi), form = ctx.createGain(), frei = ctx.createGain(), quellen = [];
    form.connect(frei).connect(ziel);
    const o = (typ, fr, g, nach = form) => {
      const x = ctx.createOscillator(); x.type = typ; x.frequency.value = fr;
      const gg = ctx.createGain(); gg.gain.value = g; x.connect(gg).connect(nach); x.start(t); quellen.push(x); return x;
    };
    const tief = (cut, q = 0.7) => { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = q; lp.connect(form); return lp; };
    const g = form.gain; g.setValueAtTime(0.0001, t);
    let los = 0.12;
    if (klang === 'synth') {
      const lp = tief(2400, 2); lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 0.4);
      o('sawtooth', f * 0.997, 0.5, lp); o('sawtooth', f * 1.003, 0.5, lp);
      g.linearRampToValueAtTime(v * 0.42, t + 0.01); g.setTargetAtTime(v * 0.3, t + 0.05, 0.2);
    } else if (klang === 'bass') {
      const lp = tief(600, 1.2); o('sawtooth', f, 0.55, lp); o('sine', f / 2, 0.7);
      g.linearRampToValueAtTime(v * 0.75, t + 0.006); g.setTargetAtTime(v * 0.45, t + 0.03, 0.3); los = 0.08;
    } else if (klang === 'glocke') {
      o('sine', f, 0.6); o('sine', f * 2.76, 0.22); o('sine', f * 5.4, 0.08);
      g.linearRampToValueAtTime(v * 0.55, t + 0.003); g.exponentialRampToValueAtTime(v * 0.02, t + 2.2); los = 0.4;
    } else if (klang === 'flaeche') {
      const lp = tief(1300); for (const d of [-0.12, 0, 0.12]) o('sawtooth', f * Math.pow(2, d / 12), 0.33, lp);
      g.linearRampToValueAtTime(v * 0.28, t + 0.35); los = 0.6;
    } else if (klang === 'orgel') {
      o('sine', f, 0.5); o('sine', f * 2, 0.3); o('sine', f * 3, 0.15); o('sine', f * 4, 0.08);
      g.linearRampToValueAtTime(v * 0.42, t + 0.01); los = 0.06;
    } else { // Piano
      o('triangle', f, 0.55); o('sine', f * 2, 0.2); o('sine', f * 3.01, 0.05);
      g.linearRampToValueAtTime(v * 0.6, t + 0.004); g.exponentialRampToValueAtTime(v * 0.18, t + 0.5); g.exponentialRampToValueAtTime(v * 0.04, t + 3);
    }
    let aus = false;
    const stop = (te) => {
      if (aus) return; aus = true;
      te = Math.max(te, t + 0.02);
      frei.gain.setValueAtTime(1, te); frei.gain.setTargetAtTime(0, te, los / 3);
      for (const x of quellen) x.stop(te + los + 0.1);
    };
    if (dauer != null) stop(t + dauer);
    return { stop };
  }

  return { PADS, spiele, STILE, beatSchritt, klick, STARTER, starter, TOENE, note, midiHz };
})();
