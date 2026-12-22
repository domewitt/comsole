// Die Musik: ein Titelthema, dazu je Zimmer ein Rennstück und ein ruhigeres Menüstück (Dateien unter ton/musik/).
// Komponiert und ausgerechnet in werkzeug/fernlenker-ton. Hier: laden, nahtlos schleifen, überblenden.
//   lage 'titel'   Titelthema            lage 'menue'   Menüstück des gewählten Zimmers
//   lage 'start'   Stille vor der Ampel  lage 'rennen'  Rennstück, beginnt mit dem Startschuss von vorn
//   lage 'finale'  letzte Runde: einen Halbton höher und schneller      lage 'pause'   dumpf und leise weiter
const RAUMSTUECKE = ['garten', 'wohnzimmer', 'kueche', 'spielzimmer', 'bad'], FINALE = 2 ** (1 / 12), VORRAT = 3;
let laengen = null; // je Stück [Beginn der Schleife, Länge] in Sekunden
const laengenLaden = () => (laengen ||= fetch('ton/musik/laengen.json').then((r) => r.json()).catch(() => { laengen = null; return {}; }));

export class Musik {
  constructor(ctx, ziel) {
    Object.assign(this, { ctx, laeuft: false, zimmer: 'wohnzimmer', art: 'titel', puffer: new Map(), jetzt: null, vornZiel: ziel });
    this.dumpf = ctx.createBiquadFilter(); this.dumpf.type = 'lowpass'; this.dumpf.frequency.value = 20000; this.dumpf.Q.value = 0.3; this.dumpf.connect(ziel);
  }
  // Fertig entpackte Stücke sind groß: Es bleiben nur die letzten paar im Speicher
  hole(name) {
    let p = this.puffer.get(name); if (p) { this.puffer.delete(name); this.puffer.set(name, p); return p; }
    p = (async () => { const [l, r] = await Promise.all([laengenLaden(), fetch(`ton/musik/${name}.m4a`)]); if (!r.ok) throw new Error(name + ' fehlt'); return { b: await this.ctx.decodeAudioData(await r.arrayBuffer()), l: l[name] || [0, 0] }; })();
    p.catch((e) => { console.warn('Musik', e); if (this.puffer.get(name) === p) this.puffer.delete(name); });
    this.puffer.set(name, p); for (const k of this.puffer.keys()) { if (this.puffer.size <= VORRAT) break; if (k !== this.jetzt?.name && k !== name) this.puffer.delete(k); }
    return p;
  }
  get soll() { return !this.laeuft || this.art === 'start' ? null : this.art === 'titel' ? 'titel' : this.art === 'menue' ? this.zimmer + '-menue' : this.art === 'pause' ? this.jetzt?.name ?? null : this.zimmer; }
  raum(zimmer) { if (!RAUMSTUECKE.includes(zimmer) || zimmer === this.zimmer) return; this.zimmer = zimmer; this.stellen(); }
  lage(l) {
    if (l === this.art) return; const alt = this.art; this.art = l; const t = this.ctx.currentTime;
    this.dumpf.frequency.setTargetAtTime(l === 'pause' ? 650 : 20000, t, l === 'pause' ? 0.08 : 0.2);
    if (alt === 'start' && l === 'rennen') this.frisch = true;
    if (this.jetzt) this.jetzt.s.playbackRate.setTargetAtTime(l === 'finale' ? FINALE : l === 'pause' ? this.jetzt.s.playbackRate.value : 1, t, 0.25);
    this.stellen(); if (this.laeuft && (l === 'menue' || l === 'start')) this.hole(this.zimmer).catch(() => {}); // das Rennstück liegt dann beim Startschuss bereit
  }
  los() { if (this.laeuft) return; this.laeuft = true; this.stellen(); }
  halt() { this.laeuft = false; this.stellen(); }
  // Bringt das Stück zum Klingen, das jetzt dran ist. Das alte blendet aus
  async stellen() {
    const name = this.soll; if (name === (this.jetzt?.name ?? null) && !this.frisch) { this.kommt = name; return; }
    const frisch = this.frisch; this.frisch = false; this.kommt = name; if (!name || frisch) this.weg(this.art === 'start' ? 0.35 : 0.2); if (!name) return;
    let d; try { d = await this.hole(name); } catch { if (this.kommt === name) this.weg(0.4); return; }
    if (this.kommt !== name || this.soll !== name || (this.jetzt?.name === name && !frisch)) return;
    this.weg(0.35); const c = this.ctx, t = c.currentTime + 0.02, s = c.createBufferSource(), g = c.createGain(); s.buffer = d.b; s.loop = true; if (d.l[1]) { s.loopStart = d.l[0]; s.loopEnd = d.l[0] + d.l[1]; } s.playbackRate.value = this.art === 'finale' ? FINALE : 1;
    g.gain.setValueAtTime(frisch ? 1 : 0, t); if (!frisch) g.gain.linearRampToValueAtTime(1, t + 0.5); s.connect(g); g.connect(this.dumpf); s.start(t, d.l[0]); this.jetzt = { name, s, g };
  }
  weg(zeit) { const j = this.jetzt; if (!j) return; this.jetzt = null; const t = this.ctx.currentTime; j.g.gain.cancelScheduledValues(t); j.g.gain.setTargetAtTime(0, t, zeit); j.s.stop(t + zeit * 6); j.s.onended = () => j.g.disconnect(); }
  // Siegerfeier: der Tusch läuft einmal, die Musik darunter tritt zurück (ton.js)
  async fanfare() { try { const { b } = await this.hole('sieg'), s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = 0.8; s.buffer = b; s.connect(g); g.connect(this.vornZiel); s.start(); s.onended = () => g.disconnect(); } catch { /* dann ohne Tusch */ } }
}
