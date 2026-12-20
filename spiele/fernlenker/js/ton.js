// Töne im Browser (Web Audio): Knalle, Kisten-Klingeln und eine kleine Musik entstehen hier.
// Die Elektromotoren kommen von echten Aufnahmen unter ton/ (siehe ton/QUELLEN.md), die Tonhöhe folgt dem Tempo.
// Fehlt eine Aufnahme oder lässt sie sich nicht lesen, surrt ein nachgebauter Motor wie bis Version 1.6.
// Die CoMsole schaltet Web Audio bei Pause und „stumm“ selbst ab.

// Aufnahmen: Name -> Datei. Die Schleifen sind schon nahtlos übergeblendet und laufen ganz durch.
const PROBEN = { motor: 'ton/motor.opus', motorHoch: 'ton/motor-hoch.opus' };

export class Ton {
  constructor() {
    this.ctx = null; this.motoren = new Map(); this.hoerer = []; this.musikAn = true; this.musikLaeuft = false; this.proben = {};
  }
  async probenLaden() {
    if (this.probenGeladen) return; this.probenGeladen = true;
    await Promise.all(Object.entries(PROBEN).map(async ([name, datei]) => {
      try {
        const r = await fetch(datei); if (!r.ok) return;
        this.proben[name] = await this.ctx.decodeAudioData(await r.arrayBuffer());
      } catch { /* dann eben nachgebaut */ }
    }));
  }
  starten() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.haupt = this.ctx.createGain(); this.haupt.gain.value = 0.8;
        const komp = this.ctx.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 4;
        this.haupt.connect(komp); komp.connect(this.ctx.destination);
        this.musikBus = this.ctx.createGain(); this.musikBus.gain.value = 0.22; this.musikBus.connect(this.haupt);
        const len = this.ctx.sampleRate;
        this.rauschen = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.rauschen.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch { this.ctx = null; return; }
      this.probenLaden();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  get bereit() { return this.ctx && this.ctx.state === 'running'; }

  // Lautstärke nach Abstand zum nächsten eigenen Auto
  naehe(ort) {
    if (!ort || !this.hoerer.length) return 1;
    let d = 1e9; for (const h of this.hoerer) d = Math.min(d, Math.hypot(h.x - ort.x, h.z - ort.z));
    return Math.max(0, Math.min(1, 1.3 - d / 70));
  }

  ton(freq, dauer, { typ = 'square', laut = 0.15, bis = null, nach = 0, ort = null } = {}) {
    if (!this.bereit) return;
    const v = laut * this.naehe(ort); if (v < 0.005) return;
    const t = this.ctx.currentTime + nach, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = typ; o.frequency.setValueAtTime(freq, t);
    if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(this.haupt); o.start(t); o.stop(t + dauer + 0.02);
  }
  geraeusch(dauer, { laut = 0.3, von = 2000, bis = 200, nach = 0, ort = null, q = 0.7, typ = 'lowpass' } = {}) {
    if (!this.bereit) return;
    const v = laut * this.naehe(ort); if (v < 0.005) return;
    const t = this.ctx.currentTime + nach, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.rauschen; s.loop = true;
    f.type = typ; f.Q.value = q; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, bis), t + dauer);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    s.connect(f); f.connect(g); g.connect(this.haupt); s.start(t, Math.random()); s.stop(t + dauer + 0.05);
  }

  // ---- Motor: je eigenem Auto ein kleiner Elektromotor ----
  // Weiches Surren (Dreieck + leiser Oberton), dazu ein Hauch Zahnrad-Rauschen. Im Stand fast still,
  // die Tonhöhe folgt dem Tempo, unter Last (Gas) etwas lauter und heller. Kein Rechteck, kein Sägezahn: die klangen hart.
  motor(auto, an) {
    if (!this.bereit) return;
    let m = this.motoren.get(auto.id);
    if (!an) { if (m) { m.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08); } return; }
    // Lief der nachgebaute Motor schon, bevor die Aufnahme geladen war, bleibt er für dieses Rennen
    if (this.proben.motor && (!m || m.echt)) { this.motorEcht(auto, m); return; }
    const c = this.ctx;
    if (!m) {
      m = { o1: c.createOscillator(), o2: c.createOscillator(), og: c.createGain(), lfo: c.createOscillator(), lfoG: c.createGain(),
        f: c.createBiquadFilter(), n: c.createBufferSource(), nf: c.createBiquadFilter(), ng: c.createGain(), g: c.createGain(), alt: 0 };
      m.o1.type = 'triangle'; m.o2.type = 'sine'; m.og.gain.value = 0.18;
      m.lfo.frequency.value = 7; m.lfoG.gain.value = 4; m.lfo.connect(m.lfoG); m.lfoG.connect(m.o1.frequency);
      m.f.type = 'lowpass'; m.f.Q.value = 0.5;
      m.n.buffer = this.rauschen; m.n.loop = true; m.nf.type = 'bandpass'; m.nf.Q.value = 6; m.ng.gain.value = 0;
      m.o1.connect(m.f); m.o2.connect(m.og); m.og.connect(m.f); m.f.connect(m.g);
      m.n.connect(m.nf); m.nf.connect(m.ng); m.ng.connect(m.g);
      m.g.gain.value = 0; m.g.connect(this.haupt);
      m.o1.start(); m.o2.start(); m.lfo.start(); m.n.start();
      this.motoren.set(auto.id, m);
    }
    const t = c.currentTime, v = Math.min(1.6, Math.abs(auto.vorwaerts) / 23);
    const last = Math.max(0, Math.min(1, (auto.laengs || 0) / 25)) + (auto.turbo > 0 ? 0.6 : 0);
    m.alt += (last - m.alt) * 0.15;
    const f = 210 + v * 520 + m.alt * 40 + (auto.boden ? 0 : 90);
    m.o1.frequency.setTargetAtTime(f, t, 0.09); m.o2.frequency.setTargetAtTime(f * 2, t, 0.09);
    m.f.frequency.setTargetAtTime(900 + v * 1400 + m.alt * 800, t, 0.1);
    m.nf.frequency.setTargetAtTime(f * 3.2, t, 0.1);
    m.ng.gain.setTargetAtTime(0.05 + m.alt * 0.12, t, 0.1);
    const laut = (Math.min(1, v * 1.4) * 0.03 + m.alt * 0.012) / Math.max(1, this.hoerer.length * 0.8);
    m.g.gain.setTargetAtTime(laut, t, 0.1);
  }
  // Echter Elektromotor: Aufnahme in der Schleife, schneller abgespielt = höher. Zwei Lagen (gemütlich und
  // hochgedreht) werden nach Tempo überblendet. Jeder Autotyp hat seine eigene Grundhöhe.
  motorEcht(auto, m) {
    const c = this.ctx;
    if (!m) {
      const lage = (buf) => {
        const s = c.createBufferSource(); s.buffer = buf; s.loop = true;
        const g = c.createGain(); g.gain.value = 0; s.connect(g); s.start(c.currentTime, Math.random() * buf.duration * 0.5);
        return { s, g };
      };
      m = { echt: true, f: c.createBiquadFilter(), g: c.createGain(), alt: 0, a: lage(this.proben.motor) };
      m.b = this.proben.motorHoch ? lage(this.proben.motorHoch) : null;
      m.f.type = 'lowpass'; m.f.Q.value = 0.7;
      m.a.g.connect(m.f); if (m.b) m.b.g.connect(m.f);
      m.f.connect(m.g); m.g.gain.value = 0; m.g.connect(this.haupt);
      this.motoren.set(auto.id, m);
    }
    const t = c.currentTime, v = Math.min(1.7, Math.abs(auto.vorwaerts) / 29);
    const last = Math.max(0, Math.min(1, (auto.laengs || 0) / 25)) + (auto.turbo > 0 ? 0.6 : 0);
    m.alt += (last - m.alt) * 0.15;
    const grund = { buggy: 1, pfeil: 1.12, kart: 1.28, schlitten: 1.05, brummer: 0.72 }[auto.typ?.id] || 1;
    const rate = grund * (0.55 + v * 0.9 + m.alt * 0.12 + (auto.boden ? 0 : 0.18) + (auto.drift || 0) * 0.08);
    m.a.s.playbackRate.setTargetAtTime(rate, t, 0.07);
    if (m.b) {
      m.b.s.playbackRate.setTargetAtTime(rate * 0.8, t, 0.07);
      const mix = Math.max(0, Math.min(1, (v - 0.35) / 0.6));
      m.a.g.gain.setTargetAtTime(1 - mix * 0.8, t, 0.1); m.b.g.gain.setTargetAtTime(mix, t, 0.1);
    } else m.a.g.gain.setTargetAtTime(1, t, 0.1);
    m.f.frequency.setTargetAtTime(1400 + v * 3200 + m.alt * 1500, t, 0.1);
    const laut = (0.05 + Math.min(1, v * 1.3) * 0.16 + m.alt * 0.06) / Math.max(1, this.hoerer.length * 0.8);
    m.g.gain.setTargetAtTime(laut, t, 0.1);
  }
  motorenAus() {
    for (const m of this.motoren.values()) {
      try { if (m.quietsch) m.n.stop(); else if (m.echt) { m.a.s.stop(); if (m.b) m.b.s.stop(); } else { m.o1.stop(); m.o2.stop(); m.lfo.stop(); m.n.stop(); } m.g.disconnect(); } catch { /* schon aus */ }
    }
    this.motoren.clear();
  }
  driftTurbo(a) { this.geraeusch(0.5, { laut: 0.3, von: 800, bis: 4000, typ: 'bandpass', q: 2, ort: a }); this.ton(500, 0.3, { typ: 'triangle', bis: 1400, laut: 0.07, ort: a }); }
  // Quietschen beim Driften: schmales Rauschband, lauter je querer
  quietschen(auto, staerke) {
    if (!this.bereit) return;
    let q = this.motoren.get(auto.id + '#q');
    const c = this.ctx, t = c.currentTime;
    if (!q) {
      q = { n: c.createBufferSource(), f: c.createBiquadFilter(), g: c.createGain(), echt: false, quietsch: true };
      q.n.buffer = this.rauschen; q.n.loop = true; q.f.type = 'bandpass'; q.f.Q.value = 9; q.f.frequency.value = 2300;
      q.g.gain.value = 0; q.n.connect(q.f); q.f.connect(q.g); q.g.connect(this.haupt); q.n.start();
      this.motoren.set(auto.id + '#q', q);
    }
    q.f.frequency.setTargetAtTime(1900 + staerke * 900, t, 0.05);
    q.g.gain.setTargetAtTime(Math.max(0, staerke - 0.35) * 0.09 / Math.max(1, this.hoerer.length * 0.8), t, 0.06);
  }

  // ---- Geräusche ----
  kiste(a) { [880, 1175, 1568].forEach((f, i) => this.ton(f, 0.12, { typ: 'triangle', laut: 0.12, nach: i * 0.05, ort: a })); }
  turbo(a) { this.geraeusch(0.7, { laut: 0.35, von: 400, bis: 3500, typ: 'bandpass', q: 2, ort: a }); this.ton(220, 0.5, { typ: 'sawtooth', bis: 880, laut: 0.08, ort: a }); }
  schild(a) { [523, 659, 784, 1046].forEach((f, i) => this.ton(f, 0.25, { typ: 'sine', laut: 0.1, nach: i * 0.06, ort: a })); }
  schuss(art, a, aus) {
    if (aus === 'hummel') { this.ton(160, 1.2, { typ: 'sawtooth', bis: 190, laut: 0.05, ort: a }); return; }
    if (aus === 'ente') { this.ton(1200, 0.18, { typ: 'square', bis: 1600, laut: 0.08, ort: a }); this.ton(1500, 0.15, { typ: 'square', bis: 1000, laut: 0.07, nach: 0.18, ort: a }); return; }
    if (aus === 'korken') { this.ton(600, 0.08, { typ: 'sine', bis: 1800, laut: 0.25, ort: a }); this.geraeusch(0.3, { laut: 0.2, von: 5000, bis: 2000, ort: a }); return; }
    if (aus === 'flummi') { this.ton(300, 0.3, { typ: 'sine', bis: 900, laut: 0.14, ort: a }); return; }
    if (aus === 'dartpfeil') { this.geraeusch(0.35, { laut: 0.25, von: 2500, bis: 6000, typ: 'bandpass', q: 3, ort: a }); return; }
    if (art === 'rakete') { this.geraeusch(0.9, { laut: 0.4, von: 3000, bis: 400, ort: a }); this.ton(300, 0.6, { typ: 'sawtooth', bis: 120, laut: 0.06, ort: a }); }
    else if (art === 'kugel') this.ton(1400, 0.25, { typ: 'square', bis: 200, laut: 0.09, ort: a });
    else if (art === 'panzer') { this.ton(220, 0.3, { typ: 'triangle', bis: 90, laut: 0.18, ort: a }); this.geraeusch(0.4, { laut: 0.15, von: 900, bis: 300, ort: a }); }
    else this.ton(180, 0.2, { typ: 'triangle', bis: 90, laut: 0.12, ort: a });
  }
  knall(staerke = 1, ort) { this.geraeusch(0.8 * staerke + 0.3, { laut: 0.7 * staerke, von: 1800, bis: 60, ort }); this.ton(90, 0.5, { typ: 'sine', bis: 35, laut: 0.4 * staerke, ort }); }
  dreher(ort) { this.ton(700, 0.6, { typ: 'triangle', bis: 180, laut: 0.1, ort }); this.geraeusch(0.5, { laut: 0.2, von: 4000, bis: 1500, typ: 'bandpass', q: 4, ort }); }
  bande(staerke, ort) { this.geraeusch(0.18, { laut: Math.min(0.4, staerke / 40), von: 900, bis: 120, ort }); }
  huepf(ort) { this.ton(260, 0.3, { typ: 'triangle', bis: 900, laut: 0.12, ort }); }
  platsch(ort) { this.geraeusch(0.3, { laut: 0.25, von: 700, bis: 150, typ: 'bandpass', q: 3, ort }); this.ton(160, 0.25, { typ: 'sine', bis: 70, laut: 0.15, ort }); }
  blitz() { this.geraeusch(0.9, { laut: 0.45, von: 6000, bis: 200 }); this.ton(1800, 0.4, { typ: 'sawtooth', bis: 120, laut: 0.06 }); }
  landung(ort) { this.ton(110, 0.2, { typ: 'sine', bis: 50, laut: 0.25, ort }); }
  stoer() { for (let i = 0; i < 6; i++) this.ton(400 + Math.random() * 1400, 0.09, { typ: 'square', laut: 0.06, nach: i * 0.07 }); }
  gestoert(ort) { this.geraeusch(0.4, { laut: 0.18, von: 3000, bis: 2500, typ: 'bandpass', q: 8, ort }); }
  zaehlen(letzter) { this.ton(letzter ? 1046 : 523, letzter ? 0.6 : 0.25, { typ: 'square', laut: 0.12 }); }
  runde() { [784, 988].forEach((f, i) => this.ton(f, 0.15, { typ: 'triangle', laut: 0.12, nach: i * 0.1 })); }
  ziel() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.ton(f, 0.22, { typ: 'square', laut: 0.08, nach: i * 0.11 })); }
  // Siegerfanfare am Ende der Meisterschaft: Trompetenmelodie über Akkorden, Pauke, dann Applaus
  sieg() {
    const mel = [[523, 0, 0.16], [523, 0.18, 0.16], [523, 0.36, 0.16], [698, 0.54, 0.5], [880, 1.1, 0.2], [784, 1.32, 0.2], [880, 1.54, 0.2], [1046, 1.76, 1.2]];
    for (const [f, t, d] of mel) { this.ton(f, d + 0.1, { typ: 'sawtooth', laut: 0.07, nach: t }); this.ton(f * 2, d, { typ: 'square', laut: 0.025, nach: t }); }
    for (const [akk, t, d] of [[[349, 440, 523], 0.54, 0.55], [[392, 494, 587], 1.1, 0.65], [[523, 659, 784], 1.76, 1.4]]) for (const f of akk) this.ton(f / 2, d, { typ: 'triangle', laut: 0.08, nach: t });
    for (const t of [0, 0.18, 0.36, 0.54, 1.1, 1.76]) this.ton(110, 0.35, { typ: 'sine', bis: 45, laut: 0.35, nach: t });
    this.geraeusch(0.6, { laut: 0.25, von: 8000, bis: 3000, typ: 'highpass', nach: 1.76 });
    for (let i = 0; i < 40; i++) this.geraeusch(0.05, { laut: 0.08 + Math.random() * 0.06, von: 2500 + Math.random() * 2000, bis: 1500, typ: 'bandpass', q: 1.5, nach: 2.2 + Math.random() * 2.4 });
  }
  klick() { this.ton(660, 0.05, { typ: 'square', laut: 0.06 }); }
  ok() { this.ton(880, 0.08, { typ: 'square', laut: 0.07 }); this.ton(1320, 0.12, { typ: 'square', laut: 0.06, nach: 0.06 }); }
  weg(a) { this.ton(520, 0.16, { typ: 'triangle', bis: 180, laut: 0.1, ort: a }); }
  zurueck() { this.ton(440, 0.1, { typ: 'square', laut: 0.06, bis: 330 }); }

  // ---- Musik: kleiner Elektro-Loop, 16 Schritte, rechnet immer ein Stück voraus ----
  musik(an) {
    this.musikAn = an;
    if (!this.ctx) return;
    this.musikBus.gain.setTargetAtTime(an ? 0.22 : 0, this.ctx.currentTime, 0.2);
    if (an && !this.musikLaeuft) { this.musikLaeuft = true; this.schrittZeit = this.ctx.currentTime + 0.1; this.schrittNr = 0; this.takt(); }
  }
  takt() {
    if (!this.musikLaeuft || !this.ctx) return;
    const c = this.ctx, bpm = 132, s = 60 / bpm / 4;
    const bass = [0, 0, 12, 0, 0, 0, 10, 0, 0, 0, 12, 0, 7, 0, 10, 0];
    const folge = [0, 0, 0, 0, 5, 5, 3, 3]; // Akkordwechsel je Takt
    while (this.schrittZeit < c.currentTime + 0.25) {
      const n = this.schrittNr, t = this.schrittZeit, takt = Math.floor(n / 16) % folge.length, k = n % 16;
      const grund = 45 + folge[takt];
      if (this.musikAn) {
        const note = (m) => 440 * 2 ** ((m - 69) / 12);
        if (bass[k] !== 0 || k % 4 === 0) this.stimme(note(grund + bass[k] - 12), t, s * 0.9, 'sawtooth', 0.16, 600);
        if (k % 4 === 0) { this.trommel(t, 'kick'); }
        if (k % 8 === 4) this.trommel(t, 'snare');
        if (k % 2 === 1) this.trommel(t, 'hat');
        if ([0, 3, 6, 10, 12].includes(k) && takt % 2 === 1) this.stimme(note(grund + 24 + [0, 3, 7, 10, 7][[0, 3, 6, 10, 12].indexOf(k)]), t, s * 1.5, 'square', 0.05, 2400);
      }
      this.schrittZeit += s; this.schrittNr++;
    }
    setTimeout(() => this.takt(), 60);
  }
  stimme(f, t, d, typ, laut, filter) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = typ; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = filter; fl.Q.value = 4;
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(this.musikBus); o.start(t); o.stop(t + d + 0.02);
  }
  trommel(t, art) {
    const c = this.ctx, g = c.createGain();
    g.connect(this.musikBus);
    if (art === 'kick') {
      const o = c.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g); o.start(t); o.stop(t + 0.22);
    } else {
      const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = this.rauschen;
      f.type = art === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = art === 'hat' ? 7000 : 1800;
      const d = art === 'hat' ? 0.04 : 0.14;
      g.gain.setValueAtTime(art === 'hat' ? 0.12 : 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      s.connect(f); f.connect(g); s.start(t, Math.random()); s.stop(t + d + 0.02);
    }
  }
}
