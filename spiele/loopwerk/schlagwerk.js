// Loopwerk – Klänge aus dem Code: Schlagzeug, Percussion und Effekte (auch für Loops aus 0.5).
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

  // ---------- Percussion (für das Handy als Rassel, Tamburin & Co.) ----------
  const PERK = {
    rassel(ctx, z, t, v) { // Shaker: kurzes, weiches Rauschen
      const { g } = rauschStoss(ctx, z, t, v * 0.32, 0.09, 'bandpass', 6500, 1.2);
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.32, t + 0.025); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    },
    tamburin(ctx, z, t, v) { // Schellen: mehrere helle, leicht verstimmte Klingeltöne
      for (const f of [5100, 6230, 7410, 8800]) { const o = osz(ctx, 'square', f * (0.99 + Math.random() * 0.02), t, 0.3); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4000; o.connect(hp).connect(huelle(ctx, t, v * 0.035, 0.22)).connect(z); }
      rauschStoss(ctx, z, t, v * 0.25, 0.16, 'highpass', 6000);
    },
    hoelzer(ctx, z, t, v) { // Klanghölzer (Claves)
      const o = osz(ctx, 'sine', 2500, t, 0.08); o.connect(huelle(ctx, t, v * 0.6, 0.06, 0.0005)).connect(z);
    },
    kastagnetten(ctx, z, t, v) {
      for (const d of [0, 0.018]) { const o = osz(ctx, 'triangle', 1900, t + d, 0.04); o.connect(huelle(ctx, t + d, v * 0.35, 0.03, 0.0005)).connect(z); rauschStoss(ctx, z, t + d, v * 0.3, 0.02, 'bandpass', 3800, 2); }
    },
    kuhglocke(ctx, z, t, v) {
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 800; bp.Q.value = 2;
      const g = huelle(ctx, t, v * 0.25, 0.35, 0.001); bp.connect(g).connect(z);
      for (const f of [540, 800]) osz(ctx, 'square', f, t, 0.4).connect(bp);
    },
    triangel(ctx, z, t, v) {
      for (const [f, a] of [[4200, 1], [7300, 0.5], [10500, 0.3]]) osz(ctx, 'sine', f, t, 1.6).connect(huelle(ctx, t, v * 0.12 * a, 1.5, 0.001)).connect(z);
    },
    guiro(ctx, z, t, v) { // Ratschen: viele kleine Klicks
      for (let i = 0; i < 9; i++) rauschStoss(ctx, z, t + i * 0.022, v * 0.3, 0.015, 'bandpass', 2600, 3);
    },
    bongo(ctx, z, t, v) {
      const o = osz(ctx, 'sine', 420, t, 0.25); o.frequency.exponentialRampToValueAtTime(340, t + 0.12);
      o.connect(huelle(ctx, t, v * 0.7, 0.18, 0.001)).connect(z);
    },
    conga(ctx, z, t, v) {
      const o = osz(ctx, 'sine', 230, t, 0.35); o.frequency.exponentialRampToValueAtTime(190, t + 0.15);
      o.connect(huelle(ctx, t, v * 0.8, 0.28, 0.001)).connect(z);
      rauschStoss(ctx, z, t, v * 0.12, 0.02, 'bandpass', 1800);
    },
  };
  const PERKUSSION = [
    { id: 'rassel', name: 'Rassel', zeichen: '🪇' }, { id: 'tamburin', name: 'Tamburin', zeichen: '🔔' },
    { id: 'hoelzer', name: 'Klanghölzer', zeichen: '🥢' }, { id: 'kastagnetten', name: 'Kastagnetten', zeichen: '💃' },
    { id: 'kuhglocke', name: 'Kuhglocke', zeichen: '🐄' }, { id: 'triangel', name: 'Triangel', zeichen: '🔺' },
    { id: 'guiro', name: 'Guiro', zeichen: '〰' }, { id: 'bongo', name: 'Bongo', zeichen: '🪘' }, { id: 'conga', name: 'Conga', zeichen: '🥁' },
  ];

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
    const f = TROMMEL[id] || DJ[id] || PERK[id];
    if (f) f(ctx, ziel, t, v, dauer);
  }

  const SCHLAG = [...PADS.map((p) => ({ id: p.id, name: p.name.replace(/\u00AD/g, ''), art: p.art })), ...PERKUSSION.map((p) => ({ id: p.id, name: p.name, art: 'perk' }))];
  return { SCHLAG, spiele };
})();
