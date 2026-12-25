// Klang: leise Musik im Hintergrund, davor das Papier. Alles entsteht im Code, es gibt keine Tondateien.
const { random, max, min } = Math, HZ = n => 440 * 2 ** ((n - 69) / 12), aus = l => l[random() * l.length | 0];
// Vier ruhige Akkorde: Bass, Fläche und die Töne, aus denen die Melodie wählt
const AKKORDE = [[38, [57, 61, 66], [69, 73, 74, 78, 81]], [35, [54, 57, 62], [66, 69, 71, 74, 78]], [43, [55, 59, 66], [67, 71, 74, 78, 81]], [40, [55, 59, 62], [66, 67, 71, 74, 76]]], LANG = 11;
export class Klang {
  constructor(ctx, musik = true) {
    this.c = ctx; const g = v => { const q = ctx.createGain(); q.gain.value = v; return q; }, ende = ctx.createDynamicsCompressor(); ende.threshold.value = -14; ende.ratio.value = 5; ende.release.value = .3; // Der Knall und die Knicke haben kurze Spitzen. Eine weiche Kurve hält sie unter der Grenze, ohne zu knacken
    const laut = g(1.5), weich = ctx.createWaveShaper(), kurve = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; kurve[i] = Math.tanh(x * 3) * .95 / Math.tanh(3); } weich.curve = kurve; const drittel = g(1 / 3); ende.connect(laut).connect(drittel).connect(weich).connect(ctx.destination);
    // Hall: ein stiller, großer Raum
    const n = ctx.sampleRate * 3.2 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { l += ((random() * 2 - 1) - l) * .35; d[i] = l * (1 - i / n) ** 3.2; } } const hall = ctx.createConvolver(); hall.buffer = b;
    this.musik = g(musik ? 1.05 : 0); this.papier = g(1.25); const mh = g(.55), ph = g(.16); this.musik.connect(ende); this.musik.connect(mh).connect(hall); this.papier.connect(ende); this.papier.connect(ph).connect(hall); hall.connect(ende); this.t = ctx.currentTime + .1; this.i = 0; this.ton = this.t + .4; this.letzt = 74;
  }
  schalte(an) { this.musik.gain.setTargetAtTime(an ? 1.05 : 0, this.c.currentTime, .4); }
  // Weicher Anschlag, wie ein Klavier mit Filz
  taste(n, t, laut, ziel = this.musik) { const c = this.c, g = c.createGain(), d = 3.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .018); g.gain.exponentialRampToValueAtTime(.0004, t + d); g.connect(ziel); for (const [m, v] of [[1, 1], [2, .22], [3.01, .05]]) { const o = c.createOscillator(), h = c.createGain(); o.frequency.value = HZ(n) * m; h.gain.value = v; o.connect(h).connect(g); o.start(t); o.stop(t + d); } }
  flaeche(n, t, d, laut) { const c = this.c, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + d * .4); g.gain.linearRampToValueAtTime(0, t + d * 1.35); f.connect(g).connect(this.musik); for (const v of [-4, 4]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = HZ(n); o.detune.value = v; o.connect(f); o.start(t); o.stop(t + d * 1.4); } }
  // Schreibt die Musik bis zum Zeitpunkt bis. Wird in jedem Bild kurz aufgerufen
  plane(bis) {
    const jetzt = this.c.currentTime; if (this.t < jetzt - 1) this.t = this.ton = jetzt + .1;
    while (this.t < bis) { const [b, f] = this.a = AKKORDE[this.i++ % 4]; this.flaeche(b, this.t, LANG, .06); this.flaeche(b + 12, this.t, LANG, .035); for (const n of f) this.flaeche(n, this.t, LANG, .028); this.taste(b + 12, this.t + .1, .09); this.wechsel = this.t; this.t += LANG; }
    while (this.ton < min(bis, this.t)) { const nah = this.a[2].filter(n => n !== this.letzt && Math.abs(n - this.letzt) < 9); this.letzt = aus(nah.length ? nah : this.a[2]); if (random() < .8) this.taste(this.letzt, this.ton, .07 + random() * .05); this.ton += aus([.69, 1.38, 1.38, 2.06, 2.75, 4.1]); }
  }
  // Papier: Rauschen, das in kleinen Knistern zerfällt. von und bis sind die Klangfarbe am Anfang und Ende, dicht 0..1
  knister(ab, d, von, bis, laut, dicht = .3, hart = false) {
    const c = this.c, n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), w = b.getChannelData(0); let k = 0, z = 0; for (let i = 0; i < n; i++) { if (--z < 0) { z = 20 + random() * 260; k = random() < dicht ? .35 + random() * .65 : .06; } k *= .9985; const u = i / n; w[i] = (random() * 2 - 1) * k * (hart ? (1 - u) ** 2 : Math.sin(u * 3.14) ** .7); }
    const t = c.currentTime + ab, q = c.createBufferSource(), f = c.createBiquadFilter(), h = c.createBiquadFilter(), g = c.createGain(); q.buffer = b; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + d); h.type = 'lowpass'; h.frequency.value = 7500; g.gain.value = laut; q.connect(f).connect(h).connect(g).connect(this.papier); q.start(t);
  }
  // Ein Knick: der Finger fährt die Kante entlang, dann schnappt sie um
  knick(ab, laut = 1, hell = 1) { this.knister(ab, .13, 1700 * hell, 4600 * hell, 1.1 * laut, .75); this.knister(ab + .11, .05, 3400 * hell, 1500 * hell, 2.2 * laut, 1, true); }
  // Verwandeln: Blatt anheben, dann so viele Knicke, wie die Gestalt braucht
  falten(knicke = 3) { this.knister(0, .24, 900, 2600, 1.1, .5); for (let i = 0; i < knicke; i++) this.knick(.07 + i * .115 + random() * .02, .8 + random() * .3, .85 + i * .09 + random() * .1); this.knister(.1 + knicke * .115, .3, 2300, 800, .55, .3); }
  entfalten() { this.knister(0, .4, 2600, 800, 1.3, .6); this.knick(.09, .7, .8); this.knister(.34, .1, 600, 350, 1.4, .9, true); }
  quatsch() { this.knister(0, .75, 1300, 2600, 1.9, .8); for (let i = 0; i < 6; i++) this.knick(.05 + i * .13, .5 + random() * .5, .6 + random() * .8); this.knister(.95, .3, 2400, 700, 1, .5); }
  // Knall: ein kurzer, satter Papierknall, danach rieselt es
  knall(hell = 1) { const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(170 * hell, t); o.frequency.exponentialRampToValueAtTime(45, t + .22); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(this.papier); o.start(t); o.stop(t + .32); this.knister(0, .09, 2600 * hell, 700, 3, 1, true); this.knister(.05, .5, 1800, 500, .9, .35); }
  // Feder: ein weiches Boing aus gefaltetem Papier
  feder() { const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(420, t + .16); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(this.papier); o.start(t); o.stop(t + .32); this.knister(0, .16, 900, 2600, 1.1, .8, true); }
  lernen() { const t = this.c.currentTime; [66, 69, 74, 78].forEach((n, i) => this.taste(n, t + i * .16, .07, this.papier)); this.knister(0, .5, 1200, 2800, .7, .35); }
}
