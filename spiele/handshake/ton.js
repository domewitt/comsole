/* Handshake: die Klangmaschine. Lager holt Stücke der Aufnahmen, Zieher bringt sie auf Tempo und Tonart, Spieler lässt Aufnahmen und Band
   auf einer Uhr laufen, exportiere() rechnet dasselbe als Datei. */
'use strict';
let ac = null, meister = null;
function audio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); meister = Klaenge.meister(ac); if (STUMM) meister.aus.gain.value = 0; }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
const SR = 44100;
const Lager = {
  mono: { 1: true },   // Der Bass liegt einkanalig, das spart ein Achtel
  // Vier Spuren ablegen. Liefert, was der Song sich merkt: Lautstärke, wer überhaupt klingt, wie laut die Stimme ist, wenn sie singt
  async lege(id, spuren) {
    const kraft = spuren.map((x) => { let q = 0, n = 0; for (let i = 0; i < x.length; i += 22) { q += (x[i] * x[i] + x[i + 1] * x[i + 1]) / 2; n++; } return Math.sqrt(q / (n || 1)) / 32768; }), summe = Math.hypot(...kraft) || 1e-4, pegel = Math.min(6, 0.16 / summe);
    const v = spuren[3], w = []; for (let a = 0; a + 8820 <= v.length; a += 8820) { let q = 0; for (let i = a; i < a + 8820; i += 6) q += (v[i] * v[i] + v[i + 1] * v[i + 1]) / 2; w.push(Math.sqrt(q / 1470) / 32768); } w.sort((a, b) => b - a); const oben = w[Math.floor(w.length * 0.05)] || 0, an = w.filter((x) => x > 0.25 * oben), k = Math.sqrt(an.reduce((x, y) => x + y * y, 0) / (an.length || 1));
    let sicher = true; for (let q = 0; q < 4; q++) { let x = spuren[q]; if (this.mono[q]) { const y = new Int16Array(x.length / 2); for (let i = 0; i < y.length; i++) y[i] = (x[2 * i] + x[2 * i + 1]) / 2; x = y; } sicher = await Ablage.legeSicher(id + ':' + q, new Blob([x])) && sicher; }
    return { klingt: kraft.map((x) => x > 0.02 * summe), pegel, stimme: Math.max(0.8, Math.min(3.5, 0.21 / Math.max(1e-4, k * pegel))), sicher };
  },
  // Ein Stück einer Spur, Sekunden von bis: [links, rechts]
  async stueck(id, q, von, bis) {
    const k = await Ablage.hole(id + ':' + q); if (!k) throw new Error('Spur fehlt'); const c = this.mono[q] ? 1 : 2, a = Math.max(0, Math.round(von * SR)), n = Math.max(0, Math.round(bis * SR) - a), x = new Int16Array(await k.slice(a * 2 * c, (a + n) * 2 * c).arrayBuffer()), l = new Float32Array(n), r = c === 1 ? l : new Float32Array(n);
    for (let i = 0; i < x.length / c; i++) { l[i] = x[i * c] / 32768; if (c === 2) r[i] = x[2 * i + 1] / 32768; } return [l, r];
  },
};

/* ---------- Ziehen: jedes Stück einmal, höchstens drei zugleich ---------- */
const Zieher = {
  puffer: new Map(), schlange: [], laeuft: 0, viele: Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 2)),
  hole(z) { return this.puffer.get(z.key)?.b || null; },
  fehlt(z) { const x = this.puffer.get(z.key); return !x || (!x.b && !x.fehler); },
  fordere(F) { for (const z of F.segs) if (!this.puffer.has(z.key)) { this.puffer.set(z.key, { z }); this.schlange.push(z.key); } this.weiter(); },
  weiter() {
    while (this.laeuft < this.viele && this.schlange.length) { const key = this.schlange.shift(), x = this.puffer.get(key); if (!x || x.b || x.dran) continue; x.dran = true; this.laeuft++; this.rechne(x).catch((e) => { if (e.message !== 'nicht mehr gebraucht') console.warn('Ziehen', e); x.fehler = String(e.message || e); }).finally(() => { this.laeuft--; this.weiter(); Spieler.dazu(); }); }
  },
  async rechne(x) {
    const z = x.z; let [l, r] = await Lager.stueck(z.id, z.stem, z.von, z.bis); if (this.puffer.get(z.key) !== x) return;
    if (!z.roh) { const d = x.d = new Worker('dehnen.js'); try { [l, r] = await new Promise((ok, nein) => { d.onmessage = (e) => ok([e.data.l, e.data.r]); d.onerror = (e) => nein(new Error(e.message || 'Dehnen')); x.weg = () => nein(new Error('nicht mehr gebraucht')); d.postMessage({ l, r, halbtoene: z.ht, art: z.stem === 0 ? 'wsola' : 'pv', karte: z.karte, toene: z.toene }); }); } finally { d.terminate(); } }
    const eins = Lager.mono[z.stem], b = new AudioBuffer({ numberOfChannels: eins ? 1 : 2, length: Math.max(1, l.length), sampleRate: SR }); b.copyToChannel(l, 0); if (!eins) b.copyToChannel(r, 1); x.b = b; x.zeit = performance.now();
  },
  // Behalten, was klingt oder gleich klingt, dazu die jüngsten Stücke, solange sie zusammen unter der Grenze bleiben: Zurückschalten geht dann sofort
  putze(...Fs) {
    const gilt = new Set(Fs.filter(Boolean).flatMap((F) => F.segs.map((z) => z.key))), alt = []; for (const [k, x] of this.puffer) if (!gilt.has(k)) { if (x.b) alt.push([k, x]); else { x.weg?.(); x.d?.terminate(); this.puffer.delete(k); } }
    alt.sort((p, q) => q[1].zeit - p[1].zeit); let mb = 0; const grenze = matchMedia('(pointer: coarse)').matches || navigator.deviceMemory < 8 ? 0 : 250; for (const [k, x] of alt) { mb += x.b.length * x.b.numberOfChannels * 4 / 1e6; if (mb > grenze) this.puffer.delete(k); }
  },
  mb() { let m = 0; for (const x of this.puffer.values()) if (x.b) m += x.b.length * x.b.numberOfChannels * 4 / 1e6; return Math.round(m); },
  leere() { this.schlange = []; for (const x of this.puffer.values()) { x.weg?.(); x.d?.terminate(); } this.puffer.clear(); },
};

/* ---------- Ein Mischpult für eine Fassung, live und beim Export gleich ---------- */
function mischpult(ctx, ziel, F, L, m) {
  const P = Klaenge.pult(ctx, ziel), orig = ctx.createGain(); orig.connect(ziel); if (F.band) { P.instr = F.band.instr; P.pumpt = F.band.pumpt; for (const [k, s] of [['begleitung', 'tasten'], ['bass', 'bass'], ['drums', 'drums']]) P.zug[s].raus.gain.value = F.wer[k] === 'band' ? Klaenge.MISCHUNG.pegel[s] : 0; } P.zug.melodie.raus.gain.value = 0;
  const laut = (z) => { const s = L[z.x]; return (s.pegel || 1) * (z.k === 'stimme' ? (s.stimme || 1) * (F.band ? 1.18 : 1) * 2 ** ((m.stimmeLaut || 0) / 3) : 1); };
  return { P, orig, setze(z, b, t, von, bis) {   // Zug z klingt ab Uhrzeit t von Sekunde von bis bis (Zeit der Fassung)
    const a = Math.max(von, z.sekZiel), e = Math.min(bis, z.sekZiel + z.dauer); if (e - a < 0.02) return null; const vor = Math.min(0.01, z.kopf + a - z.sekZiel), aus = z.k === 'stimme' ? 0.05 : 0.014, src = ctx.createBufferSource(), g = ctx.createGain(), v = laut(z); let t0 = t + a - von - vor, o = z.kopf + a - z.sekZiel - vor; if (t0 < ctx.currentTime + 0.002) { o += ctx.currentTime + 0.002 - t0; t0 = ctx.currentTime + 0.002; } const t1 = t + e - von; if (t1 - t0 < 0.02 || o >= b.duration) return null;
    src.buffer = b; src.connect(g).connect(orig); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.012); g.gain.setValueAtTime(v, Math.max(t0 + 0.013, t1 - 0.004)); g.gain.linearRampToValueAtTime(0, Math.max(t0 + 0.02, t1 + aus)); src.start(t0, o, t1 - t0 + aus + 0.02); return src; } };
}
const SPUR_VON = { tasten: 'begleitung', bass: 'bass', drums: 'drums' };

/* ---------- Der Spieler ----------
   Ein Lauf ist eine Fassung, die klingt. Ändert sich etwas, rechnet die neue im Hintergrund und übernimmt genau auf der nächsten Eins. */
const Hoerzeit = { d: null, n: 0, jetzt() { const p = performance.now() / 1000, x = ac.currentTime - (ac.outputLatency || 0) - p; if (this.d === null || Math.abs(x - this.d) > 0.06) { this.d = x; this.n = 1; } else this.d += (x - this.d) * Math.max(0.012, 1 / ++this.n); return p + this.d; } };
const Spieler = {
  F: null, L: null, m: null, laeuft: false, lauf: null, alt: null, kommt: null, schleife: null, start: 0, nach: () => {},   // start: Takt
  bereit(F) { return F.klang && F.segs.every((z) => !Zieher.fehlt(z)); },
  anteil(F) { const n = F.segs.length; return n ? F.segs.filter((z) => !Zieher.fehlt(z)).length / n : 1; },
  // Neue Fassung vorbereiten. Läuft gerade etwas, wartet sie auf die nächste Eins
  setze(F, L, m) {
    Object.assign(F, { L, m, klang: !F.band, seit: performance.now() }); if (F.band) Klaenge.bereite(F.band.instr, F.band.dazu).catch((e) => console.warn('Klänge', e)).finally(() => { F.klang = true; this.nach(); });
    if (this.laeuft) this.kommt = F; else { this.F = F; this.kommt = null; } Zieher.putze(this.alt?.F, this.lauf?.F, this.F, F); Zieher.fordere(F);
  },
  ziel() { return this.kommt || this.F; },
  dazu() { this.nach(); },
  grenzen(F) { const b = this.schleife !== null && F.bloecke[this.schleife]; return b ? [b.von, b.von + b.n] : [0, F.n]; },
  neuerLauf(F, ab) { const l = { F, ...mischpult(audio(), meister, F, F.L, F.m), ab, runden: [] }; return l; },
  los(takt = this.start) {
    const F = this.kommt && this.bereit(this.kommt) ? this.kommt : this.F, a = audio(); this.halt(false); this.F = F; this.kommt = null; const [x, y] = this.grenzen(F); if (takt < x || takt >= y) takt = x;
    this.laeuft = true; this.lauf = this.neuerLauf(F, a.currentTime + 0.12); this.runde(this.lauf, this.lauf.ab, takt, y); this.plane(); this.nach();
  },
  runde(l, t0, von, bis) { const F = l.F, r = { t0, von: von * F.takt, bis: bis * F.takt, i: 0, src: [] }; r.ende = t0 + r.bis - r.von; if (F.band) while (r.i < F.band.ev.length && F.bandZeit(F.band.ev[r.i].q) < r.von - 0.02) r.i++; for (const z of F.segs) { const b = Zieher.hole(z); if (b) { const s = l.setze(z, b, t0, r.von, r.bis); if (s) r.src.push(s); } } l.runden.push(r); if (l.runden.length > 3) l.runden.shift(); },
  plane() {
    if (!this.laeuft) return; const jetzt = ac.currentTime, weit = jetzt + (document.hidden || Zieher.laeuft ? 1.5 : 0.3); if (this.alt && jetzt > this.lauf.ab + 0.3) { this.frei(this.alt); this.alt = null; Zieher.putze(this.lauf.F, this.kommt); } if (this.kommt) this.wechsle(jetzt);
    for (const l of [this.alt, this.lauf]) if (l && l.F.band) for (const r of l.runden) { const B = l.F.band, aus = l === this.alt ? this.lauf.ab - 0.005 : Infinity; for (; r.i < B.ev.length; r.i++) { const e = B.ev[r.i], s = l.F.bandZeit(e.q); if (s >= r.bis - 0.01) break; const t = r.t0 + s - r.von; if (t > weit || t > aus) break; if (t < jetzt - 0.05 || l.F.wer[SPUR_VON[e.s]] !== 'band') continue; l.P.spiele(e, Math.max(t, jetzt), Math.min(l.F.bandZeit(e.q + e.d), r.bis) - s); } }
    const l = this.lauf, r = l.runden[l.runden.length - 1]; if (this.schleife !== null && r.ende < jetzt + 0.5) { const [a, b] = this.grenzen(l.F); this.runde(l, r.ende, a, b); } else if (this.schleife === null && jetzt > r.ende + 1.2) { this.halt(false); this.start = 0; this.nach(); }
  },
  wechsle(jetzt) {
    const N = this.kommt; if (this.alt || !this.bereit(N) || performance.now() - N.seit < 120) return; const l = this.lauf, F = l.F, fr = jetzt + 0.15; let r = l.runden[0]; for (const x of l.runden) if (x.t0 <= fr) r = x; if (fr < r.t0) return;
    let takt = Math.floor((r.von + fr - r.t0) / F.takt + 1e-6) + 1, T = r.t0 + takt * F.takt - r.von; if (takt * F.takt >= r.bis - 0.01) { if (this.schleife === null) return; T = r.ende; takt = this.grenzen(F)[0]; } if (N.n !== F.n) takt = N.anfang ?? Math.round(takt * (N.art !== F.art || N.R.a.mal !== F.R.a.mal ? N.n / F.n : 1)); const [x, y] = this.grenzen(N); if (takt < x || takt >= y) takt = x;
    this.kommt = null; this.alt = l; l.P.summe.gain.setTargetAtTime(0, T, 0.012); l.orig.gain.setTargetAtTime(0, T - 0.004, 0.005); this.F = N; this.lauf = this.neuerLauf(N, T); this.runde(this.lauf, T, takt, y); this.nach();
  },
  frei(l) { l.P.frei(); l.orig.disconnect(); for (const r of l.runden) for (const s of r.src) try { s.stop(); } catch { /* schon aus */ } },
  // Wo sind wir? { F, takt: Takt mit Bruchteil }
  jetzt() { if (!this.laeuft) return { F: this.F, takt: this.start }; const t = Hoerzeit.jetzt(), l = this.alt && t < this.lauf.ab ? this.alt : this.lauf; let r = l.runden[0]; for (const x of l.runden) if (x.t0 <= t) r = x; return { F: l.F, takt: Math.max(r.von, Math.min(r.bis - 0.001, r.von + t - r.t0)) / l.F.takt }; },
  halt(merke = true) { if (!this.laeuft) return; if (merke) this.start = Math.floor(this.jetzt().takt + 1e-3); const alle = [this.alt, this.lauf].filter(Boolean), t = ac.currentTime; this.laeuft = false; this.lauf = this.alt = null; if (this.kommt) { this.F = this.kommt; this.kommt = null; } for (const l of alle) for (const g of [l.P.summe.gain, l.orig.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.02); } setTimeout(() => alle.forEach((l) => this.frei(l)), 150); this.nach(); },
};
setInterval(() => Spieler.plane(), 40);

/* ---------- Als Datei: dieselbe Fassung ohne Lautsprecher gerechnet, WAV mit 16 Bit ---------- */
// Töne häppchenweise einplanen, während gerechnet wird: Tausende wartende Töne auf einmal machen den Browser sehr langsam
function rechneTon(c, toene, tu) {   // toene: [Zeit, …] aufsteigend
  let i = 0; const bis = (t) => { while (i < toene.length && toene[i][0] < t) tu(toene[i++]); }, ende = c.length / c.sampleRate, S = 2; if (!c.suspend) bis(Infinity); else { bis(S + 0.5); for (let t = S; t < ende; t += S) c.suspend(t).then(() => { try { bis(t + S + 0.5); } catch (e) { console.warn('Einplanen', e); } c.resume(); }); } return c.startRendering();
}
async function rechneMix(F, L, m, nur) {
  while (!Spieler.bereit(F)) { if (F.segs.some((z) => !Zieher.puffer.has(z.key))) Zieher.fordere(F); await new Promise((ok) => setTimeout(ok, 60)); }
  const c = new OfflineAudioContext(2, Math.ceil((F.dauer + 1.5) * SR), SR), M = mischpult(c, nur?.trocken ? c.destination : Klaenge.meister(c), F, L, m), t0 = 0.05;
  for (const z of F.segs) if (!nur?.k || nur.k.includes(z.k)) { const b = Zieher.hole(z); if (b) M.setze(z, b, t0, 0, F.dauer); } const toene = []; if (F.band) for (const e of F.band.ev) { const k = SPUR_VON[e.s], s = F.bandZeit(e.q); if (F.wer[k] !== 'band' || (nur?.k && !nur.k.includes(k)) || s >= F.dauer - 0.01) continue; toene.push([t0 + s, e, Math.min(F.dauer, F.bandZeit(e.q + e.d)) - s]); }
  return rechneTon(c, toene.sort((x, y) => x[0] - y[0]), ([t, e, d]) => M.P.spiele(e, t, d));
}
function alsWav(b) {
  const l = b.getChannelData(0), r = b.getChannelData(1), n = l.length, a = new ArrayBuffer(44 + n * 4), v = new DataView(a), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; let sp = 0; for (let i = 0; i < n; i++) sp = Math.max(sp, Math.abs(l[i]), Math.abs(r[i])); const g = sp > 0.01 ? 0.94 / sp : 1;
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true); const x = new Int16Array(a, 44); for (let i = 0; i < n; i++) { x[2 * i] = l[i] * g * 32767; x[2 * i + 1] = r[i] * g * 32767; } return new Blob([a], { type: 'audio/wav' });
}
