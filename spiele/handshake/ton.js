/* Handshake: die Klangmaschine. Lager holt Stücke der Aufnahmen, Zieher bringt sie auf Tempo und Tonart, Spieler lässt Aufnahmen und Bands
   auf einer Uhr laufen, rechneMix() rechnet dasselbe als Datei. Die Kette kann lang sein: Im Speicher liegt immer nur, was bald klingt. */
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
  // Verlauf der Stimme für das Bild an der Übergabe: 100 Werte je Sekunde, 0 bis 1
  async huelle(id, von, bis) { const a = Math.max(0, von), [l, r] = await this.stueck(id, 3, a, bis), n = Math.max(1, Math.round((bis - von) * 100)), h = new Float32Array(n), v = Math.round((a - von) * 100); let sp = 0.02; for (let i = 0; i + v < n; i++) { let q = 0; for (let j = i * 441; j < (i + 1) * 441 && j < l.length; j += 3) q += (l[j] + r[j]) ** 2; h[i + v] = Math.sqrt(q / 147) / 2; sp = Math.max(sp, h[i + v]); } for (let i = 0; i < n; i++) h[i] = Math.min(1, h[i] / sp); return h; },
  // Ein Stück einer Spur, Sekunden von bis: [links, rechts]
  async stueck(id, q, von, bis) {
    const k = await Ablage.hole(id + ':' + q); if (!k) throw new Error('Spur fehlt'); const c = this.mono[q] ? 1 : 2, a = Math.max(0, Math.round(von * SR)), n = Math.max(0, Math.round(bis * SR) - a), x = new Int16Array(await k.slice(a * 2 * c, (a + n) * 2 * c).arrayBuffer()), l = new Float32Array(n), r = c === 1 ? l : new Float32Array(n);
    for (let i = 0; i < x.length / c; i++) { l[i] = x[i * c] / 32768; if (c === 2) r[i] = x[2 * i + 1] / 32768; } return [l, r];
  },
};

/* ---------- Ziehen: jedes Stück einmal, höchstens drei zugleich, immer das, was als Nächstes klingt ---------- */
const KLEIN = matchMedia('(pointer: coarse)').matches || navigator.deviceMemory < 8;
const Zieher = {
  puffer: new Map(), schlange: [], laeuft: 0, viele: Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 2)), grenze: KLEIN ? 60 : 400,   // MB über das hinaus, was gleich gebraucht wird
  hole(z) { return this.puffer.get(z.key)?.b || null; },
  fehlt(z) { const x = this.puffer.get(z.key); return !x || (!x.b && !x.fehler); },
  // Diese Stücke werden gebraucht, das dringendste zuerst. Anderes darf bleiben, solange Platz ist: Zurückschalten geht dann sofort
  brauche(liste) {
    const gilt = new Set(); this.schlange = []; for (const z of liste) { if (gilt.has(z.key)) continue; gilt.add(z.key); const x = this.puffer.get(z.key); if (!x) this.puffer.set(z.key, { z, zeit: 0 }); if (!x || (!x.b && !x.dran && !x.fehler)) this.schlange.push(z.key); }
    const alt = []; for (const [k, x] of this.puffer) if (!gilt.has(k)) { if (x.b) alt.push([k, x]); else if (!x.fehler) { x.weg?.(); x.d?.terminate(); this.puffer.delete(k); } else this.puffer.delete(k); }
    alt.sort((p, q) => q[1].zeit - p[1].zeit); let mb = 0; for (const [k, x] of alt) { mb += x.b.length * x.b.numberOfChannels * 4 / 1e6; if (mb > this.grenze) this.puffer.delete(k); } this.weiter();
  },
  weiter() {
    while (this.laeuft < this.viele && this.schlange.length) { const key = this.schlange.shift(), x = this.puffer.get(key); if (!x || x.b || x.dran) continue; x.dran = true; this.laeuft++; this.rechne(x).catch((e) => { if (e.message !== 'nicht mehr gebraucht') { console.warn('Ziehen', e); x.fehler = String(e.message || e); } }).finally(() => { this.laeuft--; this.weiter(); Spieler.nach(); }); }
  },
  async rechne(x) {
    const z = x.z; let [l, r] = await Lager.stueck(z.id, z.stem, z.von, z.bis); if (this.puffer.get(z.key) !== x) return;
    if (!z.roh) { const d = x.d = new Worker('dehnen.js'); try { [l, r] = await new Promise((ok, nein) => { d.onmessage = (e) => ok([e.data.l, e.data.r]); d.onerror = (e) => nein(new Error(e.message || 'Dehnen')); x.weg = () => nein(new Error('nicht mehr gebraucht')); d.postMessage({ l, r, halbtoene: z.ht, art: z.stem === 0 ? 'wsola' : 'pv', karte: z.karte, toene: z.toene }); }); } finally { d.terminate(); } }
    const eins = Lager.mono[z.stem], b = new AudioBuffer({ numberOfChannels: eins ? 1 : 2, length: Math.max(1, l.length), sampleRate: SR }); b.copyToChannel(l, 0); if (!eins) b.copyToChannel(r, 1); x.b = b; x.zeit = performance.now();
  },
  mb() { let m = 0; for (const x of this.puffer.values()) if (x.b) m += x.b.length * x.b.numberOfChannels * 4 / 1e6; return Math.round(m); },
  leere() { this.brauche([]); this.puffer.clear(); },
};
const imFenster = (F, a, b) => F.segs.filter((z) => z.sekZiel < b && z.sekZiel + z.dauer > a);

/* ---------- Ein Mischpult für einen Plan, live und beim Export gleich. Jede Band bekommt ihr eigenes Pult, erst wenn sie dran ist ---------- */
const SPUR_VON = { tasten: 'begleitung', bass: 'bass', drums: 'drums' };
function mischpult(ctx, ziel, F) {
  const orig = ctx.createGain(), aus = ctx.createGain(), pulte = new Map(); orig.connect(aus); aus.connect(ziel);
  const laut = (z) => { const s = z.s, g = z.l.g, ganz = Object.values(z.l.wer).every((w) => w === 'eigen'), band = Object.values(z.l.wer).includes('band'); return (s.pegel || 1) * (z.k === 'stimme' ? (ganz ? 1 : (s.stimme || 1) * (band ? 1.18 : 1)) * 2 ** ((g.laut || 0) / 3) : 1); };
  const band = (b) => { let P = pulte.get(b); if (P) return P; P = Klaenge.pult(ctx, aus); P.instr = b.B.instr; P.pumpt = b.B.pumpt; for (const [k, s] of [['begleitung', 'tasten'], ['bass', 'bass'], ['drums', 'drums']]) P.zug[s].raus.gain.value = b.wer[k] === 'band' ? Klaenge.MISCHUNG.pegel[s] : 0; P.zug.melodie.raus.gain.value = 0; pulte.set(b, P); return P; };
  return { aus, spiele: (b, e, t, d) => band(b).spiele(e, t, d), raeume(s) { for (const [b, P] of pulte) if (b.bis < s - 5) { P.frei(); pulte.delete(b); } }, frei() { for (const P of pulte.values()) P.frei(); pulte.clear(); orig.disconnect(); aus.disconnect(); },
    setze(z, b, t, von, bis) {   // Stück z klingt ab Uhrzeit t, gespielt wird von Sekunde von bis bis
      const a = Math.max(von, z.sekZiel), e = Math.min(bis, z.sekZiel + z.dauer); if (e - a < 0.02) return null; const st = z.k === 'stimme', vor = Math.min(0.01, z.kopf + a - z.sekZiel), nach = 0.014, src = ctx.createBufferSource(), g = ctx.createGain(), v = laut(z); let t0 = t + a - von - vor, o = z.kopf + a - z.sekZiel - vor; if (t0 < ctx.currentTime + 0.002) { o += ctx.currentTime + 0.002 - t0; t0 = ctx.currentTime + 0.002; } const t1 = t + e - von; if (t1 - t0 < 0.02 || o >= b.duration) return null;
      src.buffer = b; src.connect(g).connect(orig); const an = z.ein && a < z.sekZiel + z.ein ? t + z.sekZiel + z.ein - von : 0, ab = z.aus && e > z.sekZiel + z.dauer - z.aus ? t + z.sekZiel + z.dauer - z.aus - von : 0, start = an ? v * Math.max(0, (a - z.sekZiel) / z.ein) : v;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(start, t0 + 0.012); if (an > t0 + 0.02) g.gain.linearRampToValueAtTime(v, an); const l = Math.max(t0 + 0.013, an + 0.001, ab || t1 - (st ? 0.02 : 0.004)); if (l < t1) g.gain.setValueAtTime(v, l); g.gain.linearRampToValueAtTime(0, Math.max(l + 0.005, t1 + nach)); src.start(t0, o, t1 - t0 + nach + 0.03); src.onended = () => g.disconnect(); return src;
    } };
}

/* ---------- Der Spieler ----------
   Ein Lauf ist ein Plan, der klingt. Ändert sich etwas, rechnet der neue im Hintergrund und übernimmt genau auf der nächsten Eins,
   an derselben Stelle desselben Songs. In der Schleife an einer Übergabe beginnt er sofort von vorn, damit man das Feilen gleich hört. */
const Hoerzeit = { d: null, n: 0, jetzt() { const p = performance.now() / 1000, x = ac.currentTime - (ac.outputLatency || 0) - p; if (this.d === null || Math.abs(x - this.d) > 0.06) { this.d = x; this.n = 1; } else this.d += (x - this.d) * Math.max(0.012, 1 / ++this.n); return p + this.d; } };
const VORAUS = KLEIN ? 22 : 40;   // Sekunden, die vorbereitet werden
const Spieler = {
  F: null, laeuft: false, lauf: null, alt: null, kommt: null, schleife: null, start: 0, nach: () => {},   // start: Sekunde, schleife: Nummer des Übergangs
  bereit(F, s = this.dort(F)) { const e = Math.min(F.dauer, s + (this.laeuft ? 5 : 3.5)); return F.baender.every((b) => b.klang || b.von > e || b.bis < s) && imFenster(F, s, e).every((z) => !Zieher.fehlt(z)); },
  // Wo setzt ein Plan ein? In der Schleife vorn, sonst dort, wo der laufende gerade ist
  dort(F) { if (this.schleife !== null) return this.grenzen(F)[0]; if (!this.laeuft || this.F === F) return Math.min(this.laeuft ? this.jetzt().s : this.start, F.dauer - 0.5); return F.zeit(this.uebertrage(this.lauf.F, F, this.lauf.F.qVon(this.jetzt().s))); },
  uebertrage(F, N, q) { let i = F.lagen.findIndex((x) => q < x.ma - 0.01); if (i < 0) i = F.lagen.length - 1; const x = F.lagen[i], y = N.lagen.find((y) => y.g.uid === x.g.uid); if (!y) return N.lagen[Math.min(i, N.lagen.length - 1)].me; const p = q - x.off + y.off; return p >= y.me - 0.01 && p < y.ma - 0.5 ? p : y.me; },
  setze(F) {
    F.seit = performance.now(); F.baender.forEach((b) => { b.von = F.zeit(b.me); b.bis = F.zeit(b.ma); Klaenge.bereite(b.B.instr, b.B.dazu).catch((e) => console.warn('Klänge', e)).finally(() => { b.klang = true; this.nach(); }); });
    if (this.laeuft) this.kommt = F; else { if (this.F && this.schleife === null) this.start = F.zeit(this.uebertrage(this.F, F, this.F.qVon(this.start))); this.F = F; this.kommt = null; } this.sorge();
  },
  // Sagt dem Zieher, was als Nächstes gebraucht wird
  sorge() { const l = []; for (const F of [this.kommt, this.lauf?.F || this.F]) { if (!F) continue; const s = F === this.lauf?.F ? this.jetzt().s : this.dort(F), [a, b] = this.grenzen(F); l.push(...(this.schleife !== null ? imFenster(F, a, b) : imFenster(F, s - 1, s + VORAUS))); } if (this.alt) l.push(...imFenster(this.alt.F, this.jetzt().s - 2, this.jetzt().s + 6)); Zieher.brauche(l); this.gesorgt = performance.now(); },
  ziel() { return this.kommt || this.F; },
  grenzen(F) { const ü = this.schleife !== null && F.ueber[this.schleife]; if (!ü) return [0, F.dauer]; const w = 2 * F.art, a = Math.max(0, Math.min(ü.c, Math.floor(ü.qb)) - w); return [F.zeit(a), F.zeit(Math.min(F.n, a + 2 * w + (ü.qb - ü.c > F.art / 2 ? F.art : 0)))]; },
  neuerLauf(F, ab, von) { const l = { F, ...mischpult(audio(), meister, F), ab, runden: [] }; this.runde(l, ab, von, this.grenzen(F)[1]); return l; },
  los(s = this.start) { const F = this.kommt || this.F, a = audio(); this.halt(false); this.F = F; this.kommt = null; const [x, y] = this.grenzen(F); if (s < x - 0.01 || s >= y - 0.3) s = x; this.laeuft = true; this.lauf = this.neuerLauf(F, a.currentTime + 0.1, s); this.sorge(); this.plane(); this.nach(); },
  runde(l, t0, von, bis) { l.runden.push({ t0, von, bis, ende: t0 + bis - von, offen: imFenster(l.F, von, bis), src: [], i: l.F.baender.map((b) => { let i = 0; while (i < b.B.ev.length && b.zeit(b.B.ev[i].q) < von - 0.02) i++; return i; }) }); if (l.runden.length > 3) l.runden.shift(); },
  plane() {
    if (!this.laeuft) return; const jetzt = ac.currentTime, weit = jetzt + (document.hidden || Zieher.laeuft || Hoeren.dran ? 1.5 : 0.4); if (this.alt && jetzt > this.lauf.ab + 0.3) { this.alt.weg(); this.alt = null; } if (this.kommt) this.wechsle(jetzt); if (performance.now() - this.gesorgt > 1500) this.sorge();
    for (const l of [this.alt, this.lauf]) if (l) { const stopp = l === this.alt ? this.lauf.ab : Infinity; for (const r of l.runden) {
      r.offen = r.offen.filter((z) => { const t = r.t0 + z.sekZiel - r.von; if (t > weit) return true; if (t > stopp || t + z.dauer < jetzt) return false; const b = Zieher.hole(z); if (!b) return Zieher.fehlt(z); const s = l.setze(z, b, r.t0, r.von, r.bis); if (s) r.src.push(s); return false; });
      l.F.baender.forEach((B, k) => { const ev = B.B.ev; if (B.von > r.bis || r.t0 + B.von - r.von > weit) return; for (; r.i[k] < ev.length; r.i[k]++) { const e = ev[r.i[k]], s = B.zeit(e.q); if (s >= Math.min(r.bis, B.bis) - 0.01) break; const t = r.t0 + s - r.von; if (t > weit || t > stopp - 0.005) break; if (t < jetzt - 0.05 || B.wer[SPUR_VON[e.s]] !== 'band') continue; l.spiele(B, e, Math.max(t, jetzt), Math.min(B.zeit(e.q + e.d), r.bis, B.bis) - s); } });
    } }
    const l = this.lauf, r = l.runden[l.runden.length - 1]; if (this.schleife !== null && r.ende < jetzt + 0.6) { const [a, b] = this.grenzen(l.F); this.runde(l, r.ende, a, b); } else if (this.schleife === null) { l.raeume(this.jetzt().s); if (jetzt > r.ende + 1.2) { this.halt(false); this.start = 0; this.nach(); } }
  },
  wechsle(jetzt) {
    const N = this.kommt; if (this.alt || performance.now() - N.seit < 90 || !this.bereit(N)) return; const l = this.lauf, F = l.F; let r = l.runden[0], T, s; for (const x of l.runden) if (x.t0 <= jetzt + 0.15) r = x;
    if (this.schleife !== null) { T = jetzt + 0.06; s = this.grenzen(N)[0]; } else { const q = F.qVon(r.von + jetzt + 0.15 - r.t0), e = F.einsen.find((x) => x >= q); if (e === undefined || jetzt + 0.15 < r.t0) return; T = r.t0 + F.zeit(e) - r.von; s = N.zeit(this.uebertrage(F, N, e)); if (T > jetzt + 6) return; }
    this.kommt = null; this.alt = l; l.aus.gain.setTargetAtTime(0, T - 0.004, 0.006); l.weg = () => this.frei(l); this.F = N; this.lauf = this.neuerLauf(N, T, s); this.sorge(); this.nach();
  },
  frei(l) { for (const r of l.runden) for (const s of r.src) try { s.stop(); } catch { /* schon aus */ } l.frei(); },
  // Wo sind wir? { F, s: Sekunde im Mix }
  jetzt() { if (!this.laeuft) return { F: this.F, s: this.start }; const t = Hoerzeit.jetzt(), l = this.alt && t < this.lauf.ab ? this.alt : this.lauf; let r = l.runden[0]; for (const x of l.runden) if (x.t0 <= t) r = x; return { F: l.F, s: Math.max(r.von, Math.min(r.bis - 0.001, r.von + t - r.t0)) }; },
  halt(merke = true) { if (!this.laeuft) return; const j = this.jetzt(); if (merke) { const q = j.F.qVon(j.s), e = j.F.einsen.filter((x) => x <= q + 0.05).pop() ?? 0; this.start = j.F.zeit(e); } const alle = [this.alt, this.lauf].filter(Boolean), t = ac.currentTime; this.laeuft = false; this.lauf = this.alt = null; if (this.kommt) { this.start = this.kommt.zeit(this.uebertrage(j.F, this.kommt, j.F.qVon(this.start))); this.F = this.kommt; this.kommt = null; } for (const l of alle) { l.aus.gain.cancelScheduledValues(t); l.aus.gain.setTargetAtTime(0, t, 0.02); } setTimeout(() => alle.forEach((l) => this.frei(l)), 150); this.nach(); },
};
setInterval(() => Spieler.plane(), 40);

/* ---------- Als Datei: derselbe Plan ohne Lautsprecher gerechnet, WAV mit 16 Bit ---------- */
// Töne häppchenweise einplanen, während gerechnet wird: Tausende wartende Töne auf einmal machen den Browser sehr langsam
function rechneTon(c, toene, tu) {   // toene: [Zeit, …] aufsteigend
  let i = 0; const bis = (t) => { while (i < toene.length && toene[i][0] < t) tu(toene[i++]); }, ende = c.length / c.sampleRate, S = 2; if (!c.suspend) bis(Infinity); else { bis(S + 0.5); for (let t = S; t < ende; t += S) c.suspend(t).then(() => { try { bis(t + S + 0.5); } catch (e) { console.warn('Einplanen', e); } c.resume(); }); } return c.startRendering();
}
// Der Rechner hält alle vier Sekunden an, holt die nächsten Stücke und rechnet weiter. So passt auch eine Stunde Mix in den Speicher.
// nur: { f: Stück oder null (Band) → klingt es?, trocken } für den Prüfstand
async function rechneMix(F, zeige = () => {}, nur = null) {
  await Promise.all(F.baender.map(async (b) => { b.von = F.zeit(b.me); b.bis = F.zeit(b.ma); await Klaenge.bereite(b.B.instr, b.B.dazu).catch(() => {}); })); const c = new OfflineAudioContext(2, Math.ceil((F.dauer + 1.5) * SR), SR), M = mischpult(c, nur?.trocken ? c.destination : Klaenge.meister(c), F), t0 = 0.05, S = 4, segs = F.segs.filter((z) => !nur?.f || nur.f(z)), i = F.baender.map(() => 0); let k = 0;
  const bis = async (e) => {
    const neu = []; while (k < segs.length && segs[k].sekZiel < e) neu.push(segs[k++]); Zieher.brauche([...neu, ...segs.slice(k, k + 6)]); while (neu.some((z) => Zieher.fehlt(z))) await new Promise((ok) => setTimeout(ok, 25)); for (const z of neu) { const b = Zieher.hole(z); if (!b) throw new Error('Spur fehlt'); M.setze(z, b, t0, 0, F.dauer); }
    if (!nur?.f || nur.f(null)) F.baender.forEach((B, j) => { const ev = B.B.ev; if (B.von > e) return; for (; i[j] < ev.length; i[j]++) { const x = ev[i[j]], s = B.zeit(x.q); if (s >= e) break; if (s >= B.bis - 0.01) continue; if (B.wer[SPUR_VON[x.s]] === 'band' && s > B.von - 0.02) M.spiele(B, x, Math.max(0.01, t0 + s), Math.min(B.bis, B.zeit(x.q + x.d)) - s); } });
  };
  if (!c.suspend) await bis(Infinity); else { await bis(S + 0.5); let fehler = null; for (let t = S; t < c.length / SR; t += S) c.suspend(t).then(async () => { zeige(t / F.dauer); try { if (!fehler) await bis(t + S + 0.5); } catch (e) { fehler = e; } c.resume(); }); const b = await c.startRendering(); if (fehler) throw fehler; return b; } return c.startRendering();
}
function alsWav(b) {
  const l = b.getChannelData(0), r = b.getChannelData(1), n = l.length, a = new ArrayBuffer(44 + n * 4), v = new DataView(a), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; let sp = 0; for (let i = 0; i < n; i++) sp = Math.max(sp, Math.abs(l[i]), Math.abs(r[i])); const g = sp > 0.01 ? 0.94 / sp : 1;
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true); const x = new Int16Array(a, 44); for (let i = 0; i < n; i++) { x[2 * i] = l[i] * g * 32767; x[2 * i + 1] = r[i] * g * 32767; } return new Blob([a], { type: 'audio/wav' });
}
