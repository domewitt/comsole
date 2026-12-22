/* Probenraum: die Seite. Verbindet Aufnahme, Hören, Spielen, Blatt und Pult. */
'use strict';
const $ = (s) => document.querySelector(s);
const el = (typ, klasse, text) => { const e = document.createElement(typ); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };
const SYMBOL = {
  spielen: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  stopp: '<svg viewBox="0 0 24 24"><rect x="5.5" y="5.5" width="13" height="13" rx="2"/></svg>',
};
const melde = (() => { let t; return (text, dauer = 3500) => { const m = $('#meldung'); m.textContent = text; m.classList.add('da'); clearTimeout(t); t = setTimeout(() => m.classList.remove('da'), dauer); }; })();
const lade = (k, sonst) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : sonst; } catch { return sonst; } };
const sichere = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { melde('Der Speicher ist voll. Lösch einen alten Song, sonst geht dieser beim Schließen verloren.', 6000); return false; } };
const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const { mod12, median, intervalle, taktSchritte } = Geruest;
Blatt.o.international = lade('international', false);

/* =====================================================================================
   Ton
   ===================================================================================== */
let ac = null, meister = null;
function audio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); meister = Klaenge.meister(ac); if (STUMM) meister.aus.gain.value = 0; }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}

/* =====================================================================================
   Songs und Fassungen
   Ein Song hat je Stil eine Fassung: { transpo, tempo, art, instr, quelle }. Was fehlt, kommt aus dem Stil.
   ===================================================================================== */
const ZUEGE = [{ id: 'melodie', name: 'Gesang', stem: 3 }, { id: 'tasten', name: 'Begleitung', stem: 2 }, { id: 'bass', name: 'Bass', stem: 1 }, { id: 'drums', name: 'Schlagzeug', stem: 0 }];
let songs = lade('songs', []), song = null, f = null;   // f = die arrangierte Fassung, die gerade gilt
const speichere = () => { if (song && !song.demo) sichere('songs', songs); };
const stilVon = (s) => (Arrangeur.STILE[s.stil] ? s.stil : 'original');
const fassung = (s = song) => ((s.fass ||= {})[stilVon(s)] ||= { transpo: 0, tempo: 1 });
const hatSpuren = () => !!Spuren_.da && Spuren_.id === song.id;
const nurMix = () => !Spuren_.da && !!Spuren_.mix && Spuren_.id === song.id;   // noch nicht zerlegt: Das Original gibt es nur als Ganzes
const geht = (spur) => (nurMix() && !f?.wechsel) || hatSpuren() && !f?.wechsel && Spuren_.klingt[ZUEGE.find((z) => z.id === spur).stem];
// Woher kommt eine Spur? Eigene Wahl zuerst. Sonst: Original spielt das Original, andere Stile lassen die echte Stimme über der neuen Band
function quelleVon(spur) {
  const w = fassung().quelle?.[spur]; if (w === 'aus') return 'aus'; if (w && w !== 'original') return w;
  if ((w === 'original' || stilVon(song) === 'original' || spur === 'melodie') && geht(spur)) return 'original';
  return 'band';
}
function arrangiere() { const w = fassung(); song.teile = Geruest.teile(song); f = Arrangeur.baue(song, { stil: stilVon(song), transpo: w.transpo, art: w.art || undefined, instr: w.instr }); f.u = Arrangeur.uhr(song, f, w.tempo); return f; }
const bpmJetzt = () => f.bpm * fassung().tempo;

/* =====================================================================================
   Die vier Originalspuren, auf Tempo und Tonart der Fassung gezogen
   ===================================================================================== */
const Spuren_ = {
  id: null, da: null, klingt: [], puffer: {}, schluessel: '', arbeiter: {}, pegel: 1,
  setze(id, stems) {   // stems: [[l, r] Schlagzeug, Bass, Rest, Gesang]
    this.leere(); this.id = id; this.da = stems;
    const kraft = stems.map(([l, r]) => { let q = 0, n = 0; for (let i = 0; i < l.length; i += 11) { q += (l[i] * l[i] + r[i] * r[i]) / 2; n++; } return Math.sqrt(q / n); }), summe = Math.hypot(...kraft);
    this.klingt = kraft.map((k) => k > 0.02 * summe); this.pegel = Math.min(6, 0.16 / Math.max(1e-4, summe));   // alle Songs gleich laut
    // Wie laut ist die Stimme, wenn sie singt? Über der Band bekommt sie eine feste Lautstärke, sonst geht sie dort unter
    { const [l, r] = stems[3], w = []; for (let a = 0; a + 4410 <= l.length; a += 4410) { let q = 0; for (let i = a; i < a + 4410; i += 3) q += (l[i] * l[i] + r[i] * r[i]) / 2; w.push(Math.sqrt(q / 1470)); } w.sort((a, b) => b - a); const oben = w[Math.floor(w.length * 0.05)] || 0, an = w.filter((x) => x > 0.25 * oben), k = Math.sqrt(an.reduce((x, y) => x + y * y, 0) / (an.length || 1)); this.stimme = Math.max(0.8, Math.min(3.5, 0.19 / Math.max(1e-4, k * this.pegel))); }
  },
  setzeMix(id, l, r) { this.leere(); this.id = id; this.mix = [l, r]; let q = 0; for (let i = 0; i < l.length; i += 11) q += (l[i] * l[i] + r[i] * r[i]) / 2; this.pegel = Math.min(6, 0.16 / Math.max(1e-4, Math.sqrt(q / (l.length / 11)))); },
  leere() { this.mix = null; for (const k in this.arbeiter) this.arbeiter[k].terminate(); this.arbeiter = {}; this.id = null; this.da = null; this.puffer = {}; this.schluessel = ''; this.klingt = []; },
  key() { const w = fassung(); return JSON.stringify([f.folgt, f.folgt ? 0 : f.bpm, f.mal, w.tempo, w.transpo, song.zeiten.length, song.zeiten[0], song.zeiten[song.zeiten.length >> 1]]); },
  // Puffer für eine Spur in der jetzigen Fassung, oder null (dann rechnet sie noch)
  hole(q) {
    const ton = this.da ? this.da[q] : this.mix; if (!ton || (!this.da && q !== 'mix')) return null; const k = this.key();
    if (k !== this.schluessel) { this.schluessel = k; this.puffer = {}; for (const a in this.arbeiter) this.arbeiter[a].terminate(); this.arbeiter = {}; }
    if (this.puffer[q]) return this.puffer[q];
    const w = fassung(), ht = q === 0 ? 0 : w.transpo, a = audio(), lege = (l, r, ab) => { const b = a.createBuffer(2, l.length, Trenner.SR); b.copyToChannel(l, 0); b.copyToChannel(r, 1); this.puffer[q] = { b, ab }; return this.puffer[q]; };
    const roh = f.folgt && w.tempo === 1; if (roh && ht === 0) return lege(...ton, 0);
    if (this.arbeiter[q]) return null;
    const karte = roh ? null : Arrangeur.karte(song, f, w.tempo), ab = karte ? Math.max(0, -karte[0][1]) : 0, d = this.arbeiter[q] = new Worker('dehnen.js'), [l, r] = ton;
    d.onmessage = (e) => { d.terminate(); if (this.schluessel !== k) return; delete this.arbeiter[q]; lege(e.data.l, e.data.r, ab); Spieler.originalDazu(q); zeichnePult(); };
    d.onerror = (e) => { console.warn('Dehnen', e.message); d.terminate(); };
    d.postMessage({ id: q, l, r, halbtoene: ht, art: q === 0 ? 'wsola' : 'pv', karte: karte && karte.map(([x, y]) => [x, y + ab]) });
    return null;
  },
};

/* =====================================================================================
   Der Spieler: eine Uhr für Original und Band. Gespielt wird in Runden (ein Durchgang der Schleife oder der ganze Song),
   geplant wird ein kleines Stück voraus auf der Uhr des AudioContext.
   ===================================================================================== */
// Solange im Hintergrund gehört wird oder die Seite verdeckt ist, wird weiter vorausgeplant, damit nichts stolpert
const voraus = () => (Hoeren.song || document.hidden ? 2 : 0.25);
const Spieler = {
  laeuft: false, runden: [], pult: null, orig: null, schleife: null, start: 0, einzaehlen: lade('einzaehlen', true), klick: lade('klick', false), protokoll: null,
  grenzen() { const s = this.schleife; return s ? [f.plan.qVon(s.von * 16), s.bis >= song.takte.length ? f.ende : f.plan.qVon(s.bis * 16)] : [0, f.ende]; },
  los(p = this.start, vorzaehlen = this.einzaehlen) {
    this.halt(false); const a = audio(), [qa, qe] = this.grenzen(); let q0 = f.plan.qVon(p); if (q0 < qa - 0.01 || q0 >= qe - 0.01) q0 = qa;
    this.pult = Klaenge.pult(a, meister); this.pult.instr = f.instr; this.pult.pumpt = f.pumpt; this.orig = a.createGain(); this.orig.gain.value = Spuren_.pegel; this.orig.connect(meister); this.zug = {};
    for (const z of ZUEGE) { const g = a.createGain(); g.connect(this.orig); this.zug[z.stem] = g; } { const g = a.createGain(); g.connect(this.orig); this.zug.mix = g; }
    this.laeuft = true; this.schalte();
    const s = f.u(q0 + 1) - f.u(q0), n = vorzaehlen ? f.art : 0; let t0 = a.currentTime + 0.08; if (!n) t0 += 0.02;
    for (let i = 0; i < n; i++) this.pult.spiele({ s: 'klick', i: i ? 'zwei' : 'eins' }, t0 + i * s);
    this.vor = t0; this.runde(t0 + n * s, q0, qe, true); this.plane();
  },
  runde(t0, q0, q1, erste) {
    let i = 0; while (i < f.ev.length && f.ev[i].q < q0 - 0.02) i++;
    const r = { t0, q0, q1, i, s0: f.u(q0), quellen: {}, k: Math.ceil(q0 - 0.01), erste }; r.ende = t0 + f.u(q1) - r.s0; this.runden.push(r); if (this.runden.length > 3) this.runden.shift();
    for (const z of ZUEGE) this.quelle(r, z.stem); this.quelle(r, 'mix'); return r;
  },
  // Originalspur in eine Runde einsetzen; mitten im Lauf steigt sie an der richtigen Stelle ein
  quelle(r, q) {
    const z = ZUEGE.find((x) => x.stem === q); if (r.quellen[q] || (q === 'mix' ? !this.ganz() : !hatSpuren() || !geht(z.id) || quelleVon(z.id) !== 'original')) return; const x = Spuren_.hole(q); if (!x) return;
    const jetzt = ac.currentTime + 0.03; let t = r.t0, o = r.s0 + x.ab; if (r.erste && r.q0 < 0.01) { const vor = Math.min(o, Math.max(0, r.t0 - jetzt)); t -= vor; o -= vor; }   // Auftakt vor dem ersten Schlag
    { const v = Math.min(0.012, o, Math.max(0, t - jetzt)); t -= v; o -= v; }   // kurz vorher einblenden, damit der erste Schlag voll da ist
    if (t < jetzt) { o += jetzt - t; t = jetzt; } const dauer = r.ende - t + (r.q1 >= f.ende - 0.01 ? 4 : 0); if (dauer < 0.02 || o >= x.b.duration || o < 0) return;
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = x.b; src.connect(g).connect(this.zug[q]); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.008); g.gain.setValueAtTime(1, Math.max(t + 0.009, t + dauer - 0.012)); g.gain.linearRampToValueAtTime(0, Math.max(t + 0.01, t + dauer - 0.004));
    src.start(t, o, dauer + 0.02); r.quellen[q] = { src, g };
  },
  originalDazu(q) { if (!this.laeuft) return; for (const r of this.runden) if (r.ende > ac.currentTime) this.quelle(r, q); this.schalte(); },
  ganz: () => nurMix() && ZUEGE.every((z) => quelleVon(z.id) === 'original'),
  // Wer klingt? Eine Originalspur, die noch gerechnet wird, vertritt solange die Band
  wer(spur) { const w = quelleVon(spur); if (nurMix()) return w !== 'original' ? w : this.ganz() && Spuren_.hole('mix') ? 'original' : 'band'; return w === 'original' && !Spuren_.hole(ZUEGE.find((z) => z.id === spur).stem) ? 'band' : w; },
  schalte() { this.aktiv = {}; const wer = { tasten: this.wer('tasten'), drums: this.wer('drums') }; for (const z of ZUEGE) { const w = this.aktiv[z.id] = this.wer(z.id); if (!this.pult) continue; this.pult.an(z.id, w === 'band'); this.zug[z.stem].gain.setTargetAtTime(w === 'original' ? (z.stem === 3 && wer.tasten === 'band' && wer.drums === 'band' ? Spuren_.stimme : 1) : 0, ac.currentTime, 0.015); if (w === 'original') for (const r of this.runden) if (r.ende > ac.currentTime) this.quelle(r, z.stem); }
    if (this.pult) { const g = this.ganz(); this.zug.mix.gain.setTargetAtTime(g ? 1 : 0, ac.currentTime, 0.015); if (g) for (const r of this.runden) if (r.ende > ac.currentTime) this.quelle(r, 'mix'); } },
  plane() {
    if (!this.laeuft) return; const jetzt = ac.currentTime, VORAUS = voraus(), bis = jetzt + VORAUS;
    for (let n = 0; n < this.runden.length; n++) {
      const r = this.runden[n];
      for (; r.i < f.ev.length; r.i++) { const e = f.ev[r.i]; if (e.q >= r.q1 - 0.01) break; const t = r.t0 + f.u(e.q) - r.s0; if (t > bis) break; if (this.aktiv[e.s] !== 'band' || t < jetzt - 0.05) continue; this.pult.spiele(e, Math.max(t, jetzt), f.u(Math.min(e.q + e.d, r.q1)) - f.u(e.q)); }
      if (this.klick) for (; r.k < r.q1 - 0.01; r.k++) { const t = r.t0 + f.u(r.k) - r.s0; if (t > bis) break; if (t > jetzt) this.pult.spiele({ s: 'klick', i: f.takte.some((x) => Math.abs(x.q - r.k) < 0.01) ? 'eins' : 'zwei' }, t); }
    }
    const l = this.runden[this.runden.length - 1];
    if (this.schleife && l.ende < jetzt + VORAUS + 0.1) { const [a, b] = this.grenzen(); this.runde(l.ende, a, b); }
    else if (!this.schleife && jetzt > l.ende + 1.6) { this.halt(); this.start = 0; zeigeStand(); }
  },
  // Wo sind wir? { q, p, vor: noch beim Einzählen }
  jetzt() {
    if (!this.laeuft) return null; const t = ac.currentTime - (ac.outputLatency || 0); let r = this.runden[0]; for (const x of this.runden) if (x.t0 <= t) r = x;
    if (t < r.t0) return { q: r.q0, p: f.plan.pVonQ(r.q0), vor: true };
    const z = r.s0 + t - r.t0, tempo = fassung().tempo, q = Math.min(r.q1 - 0.001, f.folgt ? f.plan.qVon(Geruest.posBei(song.zeiten, z * tempo)) : z * f.bpm * tempo / 60); return { q, p: f.plan.pVonQ(q) };
  },
  halt(merke = true) {
    if (!this.laeuft) return; if (merke) { const j = this.jetzt(); if (j) this.start = this.schleife ? this.schleife.von * 16 : Math.floor(j.p / 16) * 16; }
    this.laeuft = false; const P = this.pult, O = this.orig, t = ac.currentTime; P.summe.gain.setTargetAtTime(0, t, 0.02); O.gain.setTargetAtTime(0, t, 0.02);
    const alle = this.runden.flatMap((r) => Object.values(r.quellen)); setTimeout(() => { P.frei(); O.disconnect(); for (const x of alle) try { x.src.stop(); } catch { /* schon aus */ } }, 150); this.runden = []; this.pult = null;
  },
  // Nach einer Änderung an derselben Stelle weiter
  neu() { const j = this.jetzt(); arrangiere(); if (this.schleife && this.schleife.bis > song.takte.length) this.schleife = null; bereiteKlaenge(); if (j) { const p = Math.floor(j.p); this.los(p, false); } },
};
const bereiteKlaenge = () => Klaenge.bereite(f.instr, [Arrangeur.STILE[f.stil].flaeche].filter(Boolean)).catch((e) => console.warn('Klänge', e));
setInterval(() => Spieler.plane(), 40);

/* =====================================================================================
   Hören: aus Ton wird ein Song. Ein Weg für Tab, Mikrofon und Datei.
   1. Takt und Akkorde (Blatt steht)  2. Spuren trennen (Original schaltbar)  3. Akkorde nachhören, Noten  4. Text
   ===================================================================================== */
const Hoeren = {
  song: null, modelle: null, fehler: null, status: '',
  zeige(text, anteil) { this.status = text; this.anteil = anteil; zeichneArbeit(); },
  async bytes(d) { const a = await fetch(d); if (!a.ok) throw new Error(d + ' fehlt'); return new Uint8Array(await a.arrayBuffer()); },
  // Auftrag an den Hintergrund-Arbeiter (Zerlegen, Text). Danach wird er geschlossen, das gibt den Speicher wieder frei
  auftrag(d, melde, weg = []) {
    return new Promise((ok, nein) => {
      const a = new Worker('hintergrund.js' + location.search), ende = (tu, x) => { a.terminate(); tu(x); };
      a.onmessage = ({ data: x }) => { if (x.ohneGpu && 'gpu' in navigator && d.trenne) return ende(nein, new Error('nur vorn')); if (x.melde) melde(...x.melde); else if (x.fehler) ende(nein, new Error(x.fehler)); else if (x.fertig) ende(ok, x.fertig); };
      a.onerror = (e) => ende(nein, new Error(e.message || 'Arbeiter')); a.postMessage(d, weg);
    });
  },
  mono: (...paare) => { const m = new Float32Array(paare[0][0].length); for (const [l, r] of paare) for (let i = 0; i < m.length; i++) m[i] += (l[i] + r[i]) / 2; return m; },
  prozent: (x) => { const m = /(\d+)\s*(?:\/\s*(\d+)|%)/.exec(x || ''); return m ? (m[2] ? m[1] / m[2] : m[1] / 100) : null; },
  async neu(l, r, info) {
    const s = { id: neueId(), titel: info.titel || 'Neuer Song', quelle: info.quelle, video: info.video, dauer: Math.round(l.length / Trenner.SR), echt: true, takte: [], zeiten: [], tonart: null, art: 4, bpm: 0, stil: 'original' };
    songs.push(s); await Ablage.lege(s.id, { l: zuInt16(l), r: zuInt16(r) }).then(() => { s.mix = true; }).catch((e) => console.warn('Mitschnitt nicht abgelegt', e)); sichere('songs', songs);
    oeffne(s); return this.lauf(s, l, r);
  },
  async lauf(s, l, r) {
    if (this.song) return melde('Ein Song wird gerade noch gehört.'); this.song = s; this.fehler = null;
    try {
      let A = null;
      if (l) { A = await this.taktUndAkkorde(s, l, r); if (song === s) { aufgefrischt(); if (!Spieler.laeuft) melde('Das Blatt steht. Die Spuren kommen gleich.'); } }
      else { this.zeige('lädt den Mitschnitt', null); const mix = await Ablage.hole(s.id); if (!mix) throw new Error('kein Mitschnitt'); l = zuFloat(mix.l); r = zuFloat(mix.r); if (!s.takte.length) A = await this.taktUndAkkorde(s, l, r); }
      if (song === s && !Spuren_.da) { Spuren_.setzeMix(s.id, l, r); aufgefrischt(); }
      const sag = (t) => this.zeige(t.startsWith('lädt') ? 'lädt den Trenner (einmalig 90 MB)' : 'trennt die Spuren', this.prozent(t));
      const stems = await this.auftrag({ trenne: [l, r] }, sag).catch((e) => { if (e.message !== 'nur vorn') throw e; return Trenner.trenne(l, r, sag); });
      l = r = null; Ablage.legeSpuren(s.id, stems); if (song === s) Spuren_.setze(s.id, stems);
      if (A) { this.zeige('hört die Akkorde genauer', null); await this.nachhoeren(s, A, stems).catch((e) => console.warn('Nachhören', e)); }
      if (A || !s.laut) await this.noten(s, stems);
      delete s.offen; speichereSong(s); if (song === s) { aufgefrischt(); melde('Fertig zerlegt. Jede Spur lässt sich jetzt umschalten.'); }
      if (s.textAus !== 'modell') await this.text(s, stems[3]);
    } catch (e) {
      console.warn('Hören', e);
      this.fehler = { id: s.id, text: { 'kein Modell': 'Der Trenner ist nicht erreichbar.', offline: 'Zum Trennen braucht die Karte einmal Internet.', 'Modell kaputt': 'Der Trenner kam kaputt an.', 'kein Mitschnitt': 'Der Mitschnitt fehlt. Hör den Song neu an.', 'keine Takte': 'Da war kein klarer Takt zu hören.' }[e.message] || 'Das Zerlegen hat nicht geklappt.' };
    } finally { this.song = null; Netze.schliesse(); this.modelle = null; this.zeige('', null); if (song === s) aufgefrischt(); }
  },
  async taktUndAkkorde(s, l, r) {
    this.zeige('lädt das Gehör', null); if (typeof Takt === 'undefined') await ladeSkript('takt.js'); if (typeof Akkord === 'undefined') await ladeSkript('akkord.js');
    this.modelle ||= (async () => { const [takt, akkord] = await Promise.all(['takt.onnx', 'akkord.onnx'].map(this.bytes)), s = await Netze.hole({ takt, akkord }); return [s.takt, s.akkord]; })().catch((e) => { this.modelle = null; throw e; });
    const [st, sa] = await this.modelle, m = this.mono([l, r]);
    this.zeige('hört den Takt', 0); const T = await Takt.analysiere(m, st, (x) => this.zeige('hört den Takt', this.prozent(x)));
    this.zeige('hört die Akkorde', 0); const A = await Akkord.analysiere(m, sa, (x) => this.zeige('hört die Akkorde', this.prozent(x)));
    if (T.beats.length < 12) throw new Error('keine Takte'); const R = Geruest.raster(T); if (R.laengen.length < 3) throw new Error('keine Takte');
    const z = R.zeiten, a = Geruest.akkorde(A, z, R.laengen);
    for (const k of ['bass', 'mel', 'drums', 'laut', 'anschlag', 'gesangSpur', 'melGenau']) delete s[k];
    Object.assign(s, { takte: a.takte, tonart: a.tonart, zeiten: z, art: R.art, echt: true, offen: true, bpm: Math.round(600 * R.laengen.reduce((x, y) => x + y, 0) / (z[z.length - 1] - z[0])) / 10 }); speichereSong(s); return { A, laengen: R.laengen };
  },
  // Nach dem Trennen noch einmal nur Bass und Begleitung hören und beide Eindrücke mitteln
  async nachhoeren(s, { A, laengen }, stems) {
    if (s.takte.length !== laengen.length || s.gerichtet) return; const [, sa] = await this.modelle, B = await Akkord.analysiere(this.mono(stems[1], stems[2]), sa, (x) => this.zeige('hört die Akkorde genauer', this.prozent(x)));
    const P = new Float32Array(A.wahrsch); for (let i = 0; i < P.length && i < B.wahrsch.length; i++) P[i] = (P[i] + B.wahrsch[i]) / 2; const a = Geruest.akkorde({ ...A, wahrsch: P }, s.zeiten, laengen); s.takte = a.takte; s.tonart = a.tonart;
  },
  async noten(s, stems) {
    this.zeige('schreibt die Noten mit', null); const n16 = s.takte.length * 16, z = s.zeiten, z16 = Float64Array.from({ length: n16 + 1 }, (_, p) => Geruest.zeitBei(z, p)), m = stems.map((x) => this.mono(x)), sr = Trenner.SR;
    // Lautstärke je Takt [alles, Gesang] und Gesang je Sechzehntel (für den Text)
    const rms = (x, a, b) => { a = Math.max(0, Math.round(a * sr)); b = Math.min(x.length, Math.round(b * sr)); let q = 0; for (let i = a; i < b; i += 2) q += x[i] * x[i]; return b > a ? Math.sqrt(2 * q / (b - a)) : 0; }, oben = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.95)] || 1, r2 = (x) => Math.round(Math.min(1, x) * 100) / 100;
    const je = m.map((x) => s.takte.map((_, t) => rms(x, z16[t * 16], z16[t * 16 + 16]))), ges = s.takte.map((_, t) => Math.hypot(...je.map((v) => v[t]))), og = oben(ges), ov = Math.max(oben(je[3]), 0.12 * og); s.laut = s.takte.map((_, t) => [r2(ges[t] / og), r2(je[3][t] / ov)]);
    const w = Array.from({ length: n16 }, (_, p) => rms(m[3], z16[p], z16[p + 1])), ow = oben(w.filter((v) => v > 0)); s.gesangSpur = w.map((v) => Math.min(9, Math.round(9 * v / (ow || 1)))).join('');
    const d = new Worker('spuren.js'), e = await new Promise((ok, nein) => { d.onmessage = (x) => ok(x.data); d.onerror = (x) => nein(new Error(x.message)); d.postMessage({ schlagzeug: m[0], bass: m[1], rest: m[2], gesang: m[3], z16, leiter: s.tonart ? [...Geruest.leiterVon(s.tonart)] : null }, m.map((x) => x.buffer)); }).finally(() => d.terminate());
    const bass = Geruest.lege(s, e.bass); if (bass.length >= s.takte.length / 2) s.bass = bass; s.mel = Geruest.lege(s, e.gesang);
    if (e.drumsDa) s.drums = s.takte.map((t, i) => [0, 1, 2].map((x) => { let b = 0; for (let q = 0; q < taktSchritte(t); q++) if (e.drums[x][i * 16 + q] >= e.schwelle[x]) b |= 1 << q; return b; }));
    const A = e.anschlag, voll = s.art === 3 ? 12 : 16, a = A.slice(0, voll), hoch = Math.max(...a), tief = Math.min(...a); if (hoch > 0) { const st = [...new Set([0, ...a.map((v, i) => (v - tief >= 0.3 * (hoch - tief) ? i : -1)).filter((i) => i >= 0 && i % 2 === 0)])].sort((x, y) => x - y); s.anschlag = st.map((x, i) => [x, (st[i + 1] ?? voll) - x]); }
    if (s.textRoh && s.textAus !== 'modell') Liedtext.setze(s, s.textRoh.roh, s.textRoh.quelle, s.textRoh.dauer);
  },
  async text(s, [l, r]) {
    try {
      this.zeige('lädt das Textgehör', null); const zeilen = (s.text || []).map((z) => z.x), sprache = s.sprache || textSprache(zeilen.join(' ')), name = { laden: 'lädt das Textgehör (einmalig 34 MB)', vorbereiten: 'hört auf den Text', erkennen: 'schreibt den Text mit', luecken: 'schreibt den Text mit', ausrichten: 'legt den Text an' };
      const m = this.mono([l, r]), e = await this.auftrag({ text: m, zeilen, sprache, rate: Trenner.SR }, (ph, x) => name[ph] && this.zeige(name[ph], x || 0), [m.buffer]), wo = {}; for (const w of e.woerter) if (w.zeile >= 0) (wo[w.zeile] ||= []).push(w);
      const n16 = s.takte.length * 16, pos = (t) => Math.max(0, Math.round(Geruest.posBei(s.zeiten, t)));
      const neu = e.zeilen.map((x, i) => { if (!x.text?.trim() || !isFinite(x.t)) return null; const p = pos(x.t), z = { p, x: x.text.trim() }, w = wo[i]; if (w && w.length === z.x.split(/\s+/).length) z.w = w.map((v) => Math.max(p, pos(v.t))); return p < n16 ? z : null; }).filter(Boolean);
      if (neu.length) { if (!zeilen.length) s.textQuelle = 'mitgehört'; s.text = neu.sort((a, b) => a.p - b.p); s.textAus = 'modell'; s.sprache = e.info?.sprache || sprache || null; speichereSong(s); if (song === s) { zeichneBlatt(); if (s.textQuelle === 'mitgehört') melde('Text mitgehört, oft mit Hörfehlern. Den richtigen findest du unter Mehr, Songtext.', 6000); } }
    } catch (e) { console.warn('Text', e); if (song === s) melde('Den Text konnte ich nicht mithören. Unter „Mehr“ kannst du ihn suchen oder einfügen.'); }
  },
};
const speichereSong = (s) => { if (!s.demo) sichere('songs', songs); };

// Datei oder Mitschnitt auf Stereo, 44,1 kHz bringen
async function ausDatei(datei) {
  if (!datei) return; if (Hoeren.song) return melde('Ein Song wird gerade noch gehört.'); melde('Öffne ' + datei.name + ' …'); audio();
  let b; try { b = await new OfflineAudioContext(2, 1, Trenner.SR).decodeAudioData(await datei.arrayBuffer()); } catch { return melde('Diese Datei kann der Browser nicht lesen. MP3, M4A und WAV gehen.'); }
  if (b.duration < 15) return melde('Das ist zu kurz, mindestens 15 Sekunden.'); if (b.duration > 720) return melde('Das ist zu lang, höchstens 12 Minuten.');
  const l = b.getChannelData(0), r = b.numberOfChannels > 1 ? b.getChannelData(1) : l; return Hoeren.neu(l, r, { titel: datei.name.replace(/\.[^.]+$/, '').replace(/_/g, ' '), quelle: 'datei' });
}

/* ---------- Mitschneiden: der Ton des Tabs oder das Mikrofon, an seine Stelle im Song gelegt ---------- */
let yt = null, ytBereit = false, ytApi = null;
const kannTab = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches;
const Mitschnitt = {
  an: false, stuecke: [], knoten: null, strom: null, quelle: null,
  async start(quelle) {
    if (this.an) return; if (Hoeren.song) return melde('Ein Song wird gerade noch gehört.'); const a = audio(), roh = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
    try { this.strom = quelle === 'tab' ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: roh, preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include' }) : await navigator.mediaDevices.getUserMedia({ audio: roh }); }
    catch { return melde(quelle === 'tab' ? 'Ohne Freigabe hört die Karte nichts. Probier eine Audiodatei.' : 'Kein Mikrofon erlaubt.'); }
    if (!this.strom.getAudioTracks().length) { this.strom.getTracks().forEach((t) => t.stop()); return melde('Da kam kein Ton mit. Nochmal starten und „Tab-Audio teilen“ anhaken.'); }
    this.strom.getAudioTracks()[0].onended = () => this.an && this.fertig(); this.quelle = quelle; this.stuecke = []; this.laeuft = false; this.spitze = 0;
    const ein = a.createMediaStreamSource(this.strom), proz = a.createScriptProcessor(4096, 2, 1), still = a.createGain(); still.gain.value = 0;
    proz.onaudioprocess = (e) => { if (!this.laeuft) return; const b = e.inputBuffer, l = b.getChannelData(0), r = b.numberOfChannels > 1 ? b.getChannelData(1) : l, s = this.stuecke[this.stuecke.length - 1]; s.l.push(zuInt16(l)); s.r.push(zuInt16(r)); s.n += l.length; let m = 0; for (let i = 0; i < l.length; i += 8) m = Math.max(m, Math.abs(l[i])); this.spitze = m; };
    ein.connect(proz).connect(still).connect(a.destination); this.knoten = { ein, proz }; this.an = true; $('#wege').hidden = $('#yt-start').hidden = true; $('#aufnahme').hidden = false;
    if (quelle === 'tab' && ytBereit) { yt.setPlaybackRate(1); yt.seekTo(0, true); yt.playVideo(); } else this.anker(0);   // beim Video ankert onStateChange
  },
  anker(t) { this.stuecke.push({ t0: t, l: [], r: [], n: 0 }); this.laeuft = true; },
  pause() { this.laeuft = false; },
  zeit() { const s = this.stuecke[this.stuecke.length - 1]; return s ? s.t0 + s.n / ac.sampleRate : 0; },
  stopp() { this.an = this.laeuft = false; if (this.knoten) { this.knoten.proz.onaudioprocess = null; this.knoten.ein.disconnect(); this.knoten.proz.disconnect(); this.knoten = null; } this.strom?.getTracks().forEach((t) => t.stop()); this.strom = null; if (ytBereit) yt.pauseVideo(); },
  async fertig() {
    if (!this.an) return; const titel = ytBereit && this.quelle === 'tab' ? yt.getVideoData?.().title : '', video = ytBereit && this.quelle === 'tab' ? yt.getVideoData?.().video_id : undefined; this.stopp(); const sr = ac.sampleRate, n = Math.ceil(Math.max(0, ...this.stuecke.map((s) => s.t0 + s.n / sr)) * sr);
    if (n < 15 * sr) { zeigeNeu(); return melde('Das war zu kurz. Lass den Song länger laufen.'); }
    const b = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: sr }), K = [b.getChannelData(0), b.getChannelData(1)]; let m = 0;
    for (const s of this.stuecke) [s.l, s.r].forEach((teile, c) => { let o = Math.round(s.t0 * sr); for (const t of teile) { for (let i = 0; i < t.length && o + i < n; i++) { K[c][o + i] = t[i] / 32768; if (i % 16 === 0) m = Math.max(m, Math.abs(t[i])); } o += t.length; } });
    this.stuecke = []; if (m < 60) { zeigeNeu(); return melde('Da war nur Stille. Beim Teilen „Tab-Audio“ anlassen.'); }
    const off = new OfflineAudioContext(2, Math.ceil(n * Trenner.SR / sr), Trenner.SR), q = off.createBufferSource(); q.buffer = b; q.connect(off.destination); q.start(); const x = await off.startRendering();
    return Hoeren.neu(x.getChannelData(0), x.getChannelData(1), { titel: titel || 'Aufnahme ' + new Date().toLocaleDateString('de-DE'), quelle: video ? 'video' : 'mikro', video });
  },
};
const videoId = (s) => { s = (s || '').trim(); const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/); return m ? m[1] : /^[\w-]{11}$/.test(s) ? s : null; };
function youtubeApi() { return ytApi || (ytApi = new Promise((ok, nein) => { if (!navigator.onLine) { ytApi = null; return nein(new Error('offline')); } window.onYouTubeIframeAPIReady = () => ok(); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytApi = null; nein(new Error('blockiert')); }; document.head.append(s); })); }
async function ladeVideo() {
  const id = videoId($('#link').value); if (!id) return melde('Das ist kein YouTube-Link.'); if (!kannTab) return melde('Auf diesem Gerät kann der Browser den Ton des Tabs nicht mitschneiden. Nimm eine Audiodatei oder das Mikrofon.', 5000);
  if (location.protocol === 'file:') return melde('YouTube spielt nur auf einer echten Web-Adresse. Steck die Karte in die CoMsole.');
  try { await youtubeApi(); } catch { return melde('YouTube ist gerade nicht erreichbar.'); }
  $('#video').hidden = false; $('#yt-start').hidden = false; $('#los').focus(); if (yt && ytBereit) return yt.cueVideoById(id);
  yt = new YT.Player('yt', { videoId: id, playerVars: { playsinline: 1, rel: 0 }, events: {
    onReady: () => { ytBereit = true; },
    onStateChange: (e) => { if (!Mitschnitt.an || Mitschnitt.quelle !== 'tab') return; if (e.data === 1) Mitschnitt.anker(yt.getCurrentTime()); else if (e.data === 0) Mitschnitt.fertig(); else Mitschnitt.pause(); },
    onError: (e) => melde(e.data === 150 || e.data === 101 ? 'Dieses Video darf nicht eingebettet werden. Nimm eine Lyric- oder Audio-Version.' : 'Das Video lädt nicht.'),
  } });
}

/* =====================================================================================
   Melodie einsingen: YIN hört die Stimme, der Spieler weiß, welcher Schritt gerade klang
   ===================================================================================== */
function yin(x, sr, fenster, tauMin, tauMax) {
  const d = new Float32Array(tauMax + 2); for (let tau = 1; tau <= tauMax + 1; tau++) { let s = 0; for (let j = 0; j < fenster; j++) { const u = x[j] - x[j + tau]; s += u * u; } d[tau] = s; }
  let summe = 0; d[0] = 1; for (let tau = 1; tau <= tauMax + 1; tau++) { summe += d[tau]; d[tau] = d[tau] * tau / (summe || 1); }
  for (let t = tauMin; t <= tauMax; t++) if (d[t] < 0.15) { while (t < tauMax && d[t + 1] < d[t]) t++; const a = d[t - 1], b = d[t], c = d[t + 1], z = a - 2 * b + c; return sr / (t + (z > 0 ? 0.5 * (a - c) / z : 0)); }
  return null;
}
const Vorsingen = {
  an: false,
  async start() {
    const a = audio(); try { this.strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }); } catch { return melde('Kein Mikrofon erlaubt.'); }
    const sr2 = a.sampleRate / 2, tauMax = Math.floor(sr2 / 70), tauMin = Math.floor(sr2 / 1100), ring = new Float32Array(1024 + tauMax + 2), gehoert = this.gehoert = []; let voll = 0;
    const ein = a.createMediaStreamSource(this.strom), proz = a.createScriptProcessor(1024, 1, 1), still = a.createGain(); still.gain.value = 0;
    proz.onaudioprocess = (e) => { const x = e.inputBuffer.getChannelData(0), n = x.length / 2; for (let h = 0; h < n; h += 256) { ring.copyWithin(0, 256); for (let i = 0; i < 256; i++) { const k = 2 * (h + i); ring[ring.length - 256 + i] = (x[k] + x[k + 1]) / 2; } voll += 256; if (voll < ring.length) continue; let q = 0; for (const v of ring) q += v * v; const hz = Math.sqrt(q / ring.length) > 0.004 ? yin(ring, sr2, 1024, tauMin, tauMax) : null, j = Spieler.jetzt(); if (j && !j.vor) gehoert.push([j.p - 0.06 / ((f.u(j.q + 0.25) - f.u(j.q)) || 0.1), hz ? 69 + 12 * Math.log2(hz / 440) - fassung().transpo : null]); } };
    ein.connect(proz).connect(still).connect(a.destination); this.knoten = { ein, proz }; this.an = true; this.war = fassung().quelle; fassung().quelle = { ...(this.war || {}), melodie: 'aus' };
    Spieler.halt(); Spieler.los(Spieler.start, true); zeigeStand(); melde('Sing oder spiel die Melodie mit. Stopp übernimmt sie.', 5000);
  },
  fertig() {
    this.an = false; this.knoten.proz.onaudioprocess = null; this.knoten.ein.disconnect(); this.strom.getTracks().forEach((t) => t.stop()); fassung().quelle = this.war;
    const je = new Map(); for (const [p, m] of this.gehoert) { const s = Math.floor(p), x = je.get(s) || { n: 0, t: [] }; x.n++; if (m !== null) x.t.push(m); je.set(s, x); }
    const alle = [...je.values()].flatMap((x) => x.t); if (alle.length < 8) return melde('Kaum Töne gehört. Lauter oder näher ans Mikrofon.');
    const stimmung = median(alle.map((m) => m - Math.round(m))), von = Math.min(...je.keys()), bis = Math.max(...je.keys()), neu = [];
    for (let p = von; p <= bis; p++) { const x = je.get(p), m = x && x.t.length * 2.5 >= x.n ? Math.round(median(x.t) - stimmung) : null, v = neu[neu.length - 1]; if (m === null) continue; if (v && v.m === m && v.p + v.d === p) v.d++; else neu.push({ p, d: 1, m, v: 0.8 }); }
    const gut = neu.filter((n) => n.d >= 2); song.mel = [...(song.mel || []).filter((n) => n.p + n.d <= von || n.p > bis), ...gut].sort((a, b) => a.p - b.p); song.melGenau = true; fassung().quelle = { ...(fassung().quelle || {}), melodie: 'band' }; speichere(); arrangiere(); aufgefrischt(); melde(`${gut.length} Töne übernommen.`);
  },
};

/* =====================================================================================
   Bildschirme
   ===================================================================================== */
let ansicht = 's-start';
function zeige(id) { schliesseLade(); for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id; ansicht = id; const x = id === 's-song' ? $('#spielen') : fokussierbar()[0]; x?.focus({ preventScroll: true }); }
function zeigeStart() {
  if (Vorsingen.an) Vorsingen.fertig(); Spieler.halt(); $('#namen').textContent = Blatt.o.international ? 'B' : 'H'; const l = $('#songs'); l.replaceChildren(); $('#meine').hidden = !songs.length;
  [...songs].reverse().forEach((s) => {
    const z = el('div', 'song'), a = el('button'), w = el('button', 'rund', '×'); a.append(el('span', '', s.titel), el('span', '', s.takte.length ? `${Math.round(s.bpm)} BPM · ${Blatt.tonartName(s.tonart)}` : 'noch nicht gehört')); a.onclick = () => oeffne(s); w.setAttribute('aria-label', 'Löschen: ' + s.titel);
    w.onclick = () => { if (!w.dataset.sicher) { w.dataset.sicher = 1; w.classList.remove('rund'); w.textContent = 'Löschen?'; return; } if (Hoeren.song === s) return melde('Der wird gerade noch gehört.'); Ablage.weg(s.id); songs = songs.filter((x) => x !== s); sichere('songs', songs); zeigeStart(); };
    z.append(a, w); l.append(z);
  });
  zeige('s-start');
}
function zeigeNeu() { Mitschnitt.stopp(); $('#wege').hidden = false; $('#aufnahme').hidden = true; $('#yt-start').hidden = $('#video').hidden = !(yt && ytBereit); if (!kannTab) $('#l-hinweis').textContent = 'Auf diesem Gerät kann der Browser den Ton eines Videos nicht mitschneiden. Am Computer in Chrome geht es, oder nimm eine Audiodatei.'; zeige('s-neu'); }

function oeffne(s) {
  Spieler.halt(); Spieler.schleife = null; Spieler.start = 0; song = s; f = null; if (!s.zeiten?.length && s.takte?.length) s.zeiten = Array.from({ length: s.takte.length * 4 + 1 }, (_, i) => i * 60 / s.bpm); if (Spuren_.id !== s.id) Spuren_.leere();
  $('#b-titel').textContent = s.titel; if (s.takte.length) { arrangiere(); bereiteKlaenge(); } $('#blatt').scrollTop = 0; zeige('s-song'); aufgefrischt();
  if (s.mix && !s.demo && Hoeren.song !== s && !Spuren_.da) holeSpuren(s);
}
async function holeSpuren(s) {
  if (!Hoeren.song) Hoeren.zeige('holt die Spuren', null); const x = await Ablage.holeSpuren(s.id); if (song !== s) return; if (!Hoeren.song) Hoeren.zeige('', null);
  if (x && s.takte.length) { Spuren_.setze(s.id, x); aufgefrischt(); if (!s.laut && !Hoeren.song) Hoeren.noten(s, x).then(() => { speichereSong(s); Hoeren.zeige('', null); if (song === s) aufgefrischt(); }).catch((e) => { console.warn(e); Hoeren.zeige('', null); }); }
  else if (!Hoeren.song) Hoeren.lauf(s);
}
function aufgefrischt() { if (song.takte.length) { if (Spieler.laeuft) Spieler.neu(); else { arrangiere(); bereiteKlaenge(); } } zeichneArbeit(); zeichneStile(); zeichneBlatt(); zeichnePult(); }

function zeichneArbeit() {
  if (!song) return; const h = Hoeren, dran = h.status && (!h.song || h.song === song), x = !dran && !!h.fehler && h.fehler.id === song.id; $('#arbeit').hidden = !dran && !x; $('#ar-text').textContent = dran ? h.status + (h.anteil !== null && h.anteil !== undefined ? ` · ${Math.round(h.anteil * 100)} %` : ' …') : x ? h.fehler.text : ''; $('#ar-balken').style.width = dran ? Math.round((h.anteil || 0) * 100) + '%' : '0'; $('#ar-nochmal').hidden = !x || !song.mix;
}
function zeichneStile() {
  const l = $('#stile'); if (!l.children.length) for (const id in Arrangeur.STILE) { const b = el('button', '', Arrangeur.STILE[id].name); b.dataset.stil = id; b.onclick = () => waehleStil(id); l.append(b); }
  for (const b of l.children) { b.classList.toggle('an', b.dataset.stil === stilVon(song)); b.disabled = !song.takte.length; }
}
function waehleStil(id) { song.stil = id; speichere(); zeichneStile(); if (Spieler.laeuft) Spieler.neu(); else { arrangiere(); bereiteKlaenge(); } zeichnePult(); zeichneBlatt(); $(`#stile [data-stil=${id}]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
function aendere(w) { Object.assign(fassung(), w); speichere(); if (Spieler.laeuft) Spieler.neu(); else { arrangiere(); bereiteKlaenge(); } zeichnePult(); }

/* ---------- Pult ---------- */
function bauePult() {
  for (const z of ZUEGE) {
    const d = el('div', 'zug'), o = el('div', 'oben'), i = el('button', 'instr'), w = el('div', 'dreier'); o.append(el('b', '', z.name), i); i.onclick = () => waehleInstrument(z);
    for (const [q, t] of [['original', 'Original'], ['band', 'Band'], ['aus', 'Aus']]) { const b = el('button', '', t); b.dataset.q = q; b.setAttribute('aria-label', `${z.name}: ${t}`); b.onclick = () => { fassung().quelle = { ...(fassung().quelle || {}), [z.id]: q }; speichere(); if (Spieler.laeuft) Spieler.schalte(); zeichnePult(); }; w.append(b); }
    d.append(o, w); z.el = { d, i, w }; $('#zuege').append(d);
  }
}
const instrName = (spur, id) => (Klaenge.INSTRUMENTE[spur].find(([x]) => x === String(id)) || [0, id])[1];
function zeichnePult() {
  const da = !!song.takte.length && f; for (const b of document.querySelectorAll('#pult button')) b.disabled = !da; if (!da) { $('#b-bpm').textContent = $('#b-tonart').textContent = '–'; $('#t-wert').textContent = $('#k-wert').textContent = '–'; $('#spielen').innerHTML = SYMBOL.spielen; for (const z of ZUEGE) z.el.i.textContent = '–'; return; }
  const w = fassung();
  for (const z of ZUEGE) {
    const q = quelleVon(z.id), og = geht(z.id), rechnet = q === 'original' && (nurMix() ? !Spieler.ganz() || !Spuren_.hole('mix') : !Spuren_.hole(z.stem)); z.el.i.textContent = instrName(z.id, f.instr[z.id]); z.el.i.style.visibility = q === 'band' ? '' : 'hidden';
    for (const b of z.el.w.children) { b.classList.toggle('an', b.dataset.q === q); if (b.dataset.q === 'original') { b.disabled = !og; b.classList.toggle('rechnet', rechnet); b.title = og ? '' : f.wechsel ? 'Im anderen Takt würde das Original leiern' : song.demo ? 'Das Übungslied hat keine Aufnahme' : hatSpuren() ? 'In dieser Aufnahme nicht zu hören' : 'Kommt, sobald die Spuren getrennt sind'; } }
  }
  $('#t-wert').textContent = Math.round(bpmJetzt()) + ' BPM'; $('#k-wert').textContent = Blatt.tonartName(song.tonart, w.transpo).replace('-', ' ') || '–'; $('#b-bpm').textContent = Math.round(bpmJetzt()); $('#b-tonart').textContent = Blatt.tonartName(song.tonart, w.transpo); $('#b-takt').textContent = f.art + '/4';
  $('#taktart').textContent = f.art + '/4'; $('#taktart').classList.toggle('an', f.wechsel); zeigeStand();
}
function zeigeStand() { const an = Spieler.laeuft; $('#spielen').innerHTML = an ? SYMBOL.stopp : SYMBOL.spielen; $('#spielen').setAttribute('aria-label', an ? 'Stopp' : 'Spielen'); $('#b-lampe').classList.toggle('an', an); $('#blatt').classList.toggle('laeuft', an); $('#schleife').classList.toggle('an', !!Spieler.schleife); for (const k of document.querySelectorAll('.teilkopf button')) k.classList.toggle('an', !!Spieler.schleife && +k.dataset.von === Spieler.schleife.von); if (!an) mitlaufen(true); }
let wartet = false;
async function spielen(p) { if (!f || wartet) return; if (Spieler.laeuft && p === undefined) { Spieler.halt(); if (Vorsingen.an) Vorsingen.fertig(); } else { if (p !== undefined) Spieler.start = p; audio(); if (!Spieler.laeuft) { wartet = true; $('#spielen').classList.add('wartet'); await Promise.race([bereiteKlaenge(), new Promise((ok) => setTimeout(ok, 4000))]); wartet = false; $('#spielen').classList.remove('wartet'); if (ansicht !== 's-song') return; } Spieler.los(Spieler.start, p === undefined || !Spieler.laeuft ? Spieler.einzaehlen : false); } zeigeStand(); }
function schleife(t) { Spieler.schleife = Spieler.schleife && (!t || Spieler.schleife.von === t.von) ? null : { von: t.von, bis: t.bis }; if (Spieler.schleife) Spieler.start = t.von * 16; if (Spieler.laeuft) { const j = Spieler.jetzt(); Spieler.los(j ? Math.floor(j.p) : Spieler.start, false); } zeigeStand(); }
const teilBei = (p) => song.teile.find((t) => p < t.bis * 16) || song.teile[song.teile.length - 1];

/* ---------- Blatt ---------- */
let zeilen = [], zJetzt = -1, stelle = '';
function akkordKnopf(c) { const b = el('button', 'ak', Blatt.name(c.a, song.tonart, fassung().transpo)); b.dataset.p = c.p; b.onclick = (e) => { e.stopPropagation(); richte(c.p, b); }; return b; }
function zeichneBlatt() {
  const box = $('#blatt'), oben = box.scrollTop; box.replaceChildren(); zeilen = []; zJetzt = -1; stelle = '';
  if (!song.takte.length) { box.append(el('p', 'leise', Hoeren.song === song ? 'Gleich steht hier das Akkordblatt.' : 'Hier gibt es noch nichts zu sehen.')); $('#jetzt').hidden = true; return; } $('#jetzt').hidden = false;
  for (const t of Blatt.aufbau(song)) {
    const d = el('div', 'teil'), k = el('div', 'teilkopf'), s = el('button', '', '↻ Schleife'); s.dataset.von = t.von; s.onclick = () => schleife(t); k.append(el('b', '', t.name), el('span', '', `Takt ${t.von + 1}–${t.bis}`), s); d.append(k);
    for (const z of t.zeilen) {
      const b = el('div', 'bz'), akk = []; let felder = null; b.onclick = () => spielen(z.von >> 4 << 4);
      if (z.takte) { const r = el('div', 'reihe' + (z.takte.some((x) => x.w.length > 2) ? ' eng' : '')); felder = z.takte.map((x) => { const c = el('div'), u = el('u'); for (const w of x.w) { const a = akkordKnopf(w); akk.push({ e: a, p: w.p }); c.append(a); } c.append(u); c.onclick = (e) => { e.stopPropagation(); spielen(x.p); }; r.append(c); return { u, p: x.p, bis: x.bis }; }); b.append(r); }
      else { const tz = el('div', 'tz'); let i = 0; const stueck = (c, txt) => { const x = el('span', 'sb'); if (c) { const a = akkordKnopf(c); akk.push({ e: a, p: c.p }); x.append(a); } else x.append(el('span', 'ak kein', '')); x.append(el('span', '', txt || ' ')); tz.append(x); }; if (!z.akk.length || z.akk[0].i > 0) stueck(null, z.x.slice(0, z.akk[0]?.i ?? z.x.length)); z.akk.forEach((c, n) => { i = z.akk[n + 1]?.i ?? z.x.length; stueck(c, z.x.slice(c.i, i)); }); b.append(tz); }
      d.append(b); zeilen.push({ e: b, von: z.von, bis: z.gilt, akk, felder });
    }
    box.append(d);
  }
  box.scrollTop = oben; zeigeStand();
}
// Läuft mit: Zeile, Akkord, Takt-Balken und die große Anzeige
let griffArt = lade('griffbild', 'gitarre');
function mitlaufen(still) {
  if (ansicht !== 's-song' || !f || !zeilen.length) return; const j = Spieler.jetzt(), p = j ? j.p : Spieler.start; let k = zeilen.findIndex((z) => p < z.bis); if (k < 0) k = zeilen.length - 1; const z = zeilen[k];
  if (k !== zJetzt) { zeilen[zJetzt]?.e.classList.remove('jetzt'); for (const x of zeilen[zJetzt]?.felder || []) x.u.style.width = 0; for (const x of zeilen[zJetzt]?.akk || []) x.e.classList.remove('an'); z.e.classList.add('jetzt'); zJetzt = k; if (j) { const box = $('#blatt'); box.scrollTop = z.e.offsetTop - box.clientHeight * 0.3; } }
  if (z.felder) for (const x of z.felder) x.u.style.width = (100 * Math.max(0, Math.min(1, (p - x.p) / (x.bis - x.p)))).toFixed(1) + '%';
  let an = null; for (const a of z.akk) if (a.p <= p + 0.3) an = a; for (const a of z.akk) a.e.classList.toggle('an', a === an);
  // Große Anzeige: Akkord, was als Nächstes kommt, Schläge
  const q = j ? j.q : f.plan.qVon(p); let h = 0; while (h + 1 < f.harmonie.length && f.harmonie[h + 1].q <= q + 0.02) h++; const a = f.harmonie[h], n = f.harmonie[h + 1], tr = fassung().transpo;
  let t = 0; while (t + 1 < f.takte.length && f.takte[t + 1].q <= q + 0.01) t++; const schlag = j && !j.vor ? Math.floor(q - f.takte[t].q + 0.01) : -1, rest = n ? Math.ceil(n.q - q - 0.02) : 0, neu = [h, schlag, rest, tr, griffArt, f.art, f.stil, Blatt.o.international].join();
  if (neu === stelle && !still) return; const akkNeu = !stelle || stelle.split(',')[0] !== String(h) || still; stelle = neu; $('#j-akkord').textContent = Blatt.name(a?.a, song.tonart, tr); $('#j-naechster').textContent = n ? `${rest <= 8 && j ? 'in ' + rest + ' ' : ''}→ ${Blatt.name(n.a, song.tonart, tr)}` : '';
  const pk = $('#j-punkte'); if (pk.children.length !== f.art) pk.replaceChildren(...Array.from({ length: f.art }, (_, i) => el('i', i ? '' : 'eins'))); [...pk.children].forEach((x, i) => x.classList.toggle('an', i === schlag));
  if (akkNeu) $('#j-griff').innerHTML = griffArt === 'aus' ? '<span class="etikett" style="align-self:center">Griffe</span>' : griffbild(a?.a, tr) + (n ? griffbild(n.a, tr) : '');
}
function griffbild(a, tr) {
  if (!a) return '';
  if (griffArt === 'klavier') { const T = new Set(Blatt.klavier(a, tr).map((x) => (x >= 24 ? x - 12 : x))), w = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23], s = [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5], [13, 7], [15, 8], [18, 10], [20, 11], [22, 12]]; return `<svg viewBox="0 0 142 62">${w.map((m, i) => `<rect x="${i * 10 + 1}" y="1" width="9.4" height="60" rx="1.5" fill="${T.has(m) ? '#ff3b30' : '#e9e9e6'}"/>`).join('')}${s.map(([m, i]) => `<rect x="${i * 10 + 7.6}" y="1" width="6.4" height="37" rx="1.2" fill="${T.has(m) ? '#ff3b30' : '#111'}"/>`).join('')}</svg>`; }
  const g = Blatt.gitarre(a, tr), hoch = Math.max(...g), ab = hoch <= 4 ? 1 : Math.min(...g.filter((x) => x > 0)); let x = `<svg viewBox="-4 0 64 74">`;
  for (let i = 0; i < 6; i++) x += `<path d="M${9 + i * 9} 14V69" stroke="#8b8b88" stroke-width="1"/>`; for (let i = 0; i <= 5; i++) x += `<path d="M9 ${14 + i * 11}H54" stroke="#8b8b88" stroke-width="${i === 0 && ab === 1 ? 3 : 1}"/>`; if (ab > 1) x += `<text x="-3" y="23" font-size="9" fill="#f5f5f3" font-family="system-ui">${ab}</text>`;
  g.forEach((b, i) => { x += b < 0 ? `<text x="${6.2 + i * 9}" y="9" font-size="9" fill="#8b8b88" font-family="system-ui">×</text>` : b === 0 ? `<circle cx="${9 + i * 9}" cy="7" r="2.6" stroke="#f5f5f3" fill="none"/>` : `<circle cx="${9 + i * 9}" cy="${14 + (b - ab + 0.5) * 11}" r="3.9" fill="#f5f5f3"/>`; }); return x + '</svg>';
}

/* ---------- Laden von unten ---------- */
function oeffneLade(bau) { const i = $('#lade-innen'); i.replaceChildren(); bau(i); $('#lade').hidden = false; i.querySelector('button.an, button.haupt, button')?.focus({ preventScroll: true }); }
function schliesseLade() { if ($('#lade').hidden) return false; $('#lade').hidden = true; document.querySelectorAll('.ak.offen').forEach((x) => x.classList.remove('offen')); return true; }
const ladeKopf = (i, titel) => { const k = el('div', 'kopf'), z = el('button', 'rund', '×'); z.setAttribute('aria-label', 'Schließen'); z.onclick = schliesseLade; k.append(el('h2', '', titel), z); i.append(k); };
const gruppe = (i, name, klasse = 'auswahl') => { const g = el('div', 'gruppe'), a = el('div', klasse); if (name) g.append(el('span', 'etikett', name)); g.append(a); i.append(g); return a; };
function waehleInstrument(z) { oeffneLade((i) => { ladeKopf(i, z.name + ' der Band'); const a = gruppe(i, ''); for (const [id, name] of Klaenge.INSTRUMENTE[z.id]) { const b = el('button', String(f.instr[z.id]) === id ? 'an' : '', name); b.onclick = () => { aendere({ instr: { ...(fassung().instr || {}), [z.id]: id } }); [...a.children].forEach((x) => x.classList.toggle('an', x === b)); }; a.append(b); } }); }

// Akkord richten: Vorschläge aus dem Gehör, sonst Grundton und Art. Wirkt hier, in allen gleichen Teilen oder überall, wo derselbe Akkord steht
let umfang = 'hier';
function richte(p, knopf) {
  const t = p >> 4, s = p & 15, tk = song.takte[t], i = Geruest.akkordIndex(tk, s), alt = tk.c[i], teil = teilBei(p), gleiche = song.teile.filter((x) => x.k === teil.k && x.name === teil.name); if (umfang === 'teil' && gleiche.length < 2) umfang = 'hier';
  document.querySelectorAll('.ak.offen').forEach((x) => x.classList.remove('offen')); knopf?.classList.add('offen'); let jetzt = alt; const tr = fassung().transpo;
  let war = null;   // der falsche Akkord, den es vielleicht noch öfter gibt
  const setze = (a, von) => {
    const vorher = von || jetzt, alle = von || umfang === 'alle', stellen_ = []; song.gerichtet = true;
    if (alle) song.takte.forEach((x, ti) => x.c.forEach((c, ci) => { if (Geruest.gleich(c, vorher)) stellen_.push([ti, ci]); })); else for (const x of umfang === 'teil' ? gleiche : [teil]) { const ti = x.von + t - teil.von, z = song.takte[ti]; if (z && ti < x.bis) stellen_.push([ti, Geruest.akkordIndex(z, s)]); }
    for (const [ti, ci] of stellen_) { const z = song.takte[ti]; z.c[ci] = a && { ...a }; if (z.w) z.w[ci] = ''; } war = alle || Geruest.gleich(vorher, a) ? null : war || vorher; jetzt = a; delete song.teile; speichere(); if (Spieler.laeuft) Spieler.neu(); else arrangiere(); const oben = $('#blatt').scrollTop; zeichneBlatt(); $('#blatt').scrollTop = oben; $(`.ak[data-p="${p}"]`)?.classList.add('offen'); if (stellen_.length > 1) melde(`An ${stellen_.length} Stellen geändert.`); bau();
  };
  const bau = () => oeffneLade((l) => {
    ladeKopf(l, `Takt ${t + 1}: ${Blatt.name(jetzt, song.tonart, tr)}`); const v = gruppe(l, 'Klingt auch möglich', 'auswahl vorschlag'), liste = [...((tk.a && tk.a[i]) || [])]; if (alt && !liste.some((x) => Geruest.gleich(x, alt))) liste.unshift(alt);
    for (const a of liste.slice(0, 4)) { const b = el('button', Geruest.gleich(a, jetzt) ? 'an' : '', Blatt.name(a, song.tonart, tr)); b.onclick = () => setze(a); v.append(b); }
    const rest = war ? song.takte.reduce((n, x) => n + x.c.filter((c) => Geruest.gleich(c, war)).length, 0) : 0;
    if (rest) { const b = el('button', 'haupt', `Auch die anderen ${rest} ${Blatt.name(war, song.tonart, tr)} ändern`); b.onclick = () => setze(jetzt, war); v.append(b); }
    const g = gruppe(l, 'Grundton'); for (let r = 0; r < 12; r++) { const b = el('button', jetzt && mod12(jetzt.r + tr) === r ? 'an' : '', Blatt.tonName(r, song.tonart && { ...song.tonart, r: mod12(song.tonart.r + tr) })); b.onclick = () => setze({ ...(jetzt || { m: 0 }), r: mod12(r - tr) }); g.append(b); }
    const q = gruppe(l, 'Art'); for (const [name, m, k] of [['Dur', 0], ['Moll', 1], ['7', 0, '7'], ['m7', 1, 'min7'], ['maj7', 0, 'maj7'], ['sus4', 0, 'sus4'], ['sus2', 0, 'sus2'], ['dim', 1, 'dim'], ['Pause', null]]) { const b = el('button', m === null ? (jetzt ? '' : 'an') : jetzt && !!jetzt.m === !!m && (jetzt.q || '') === (k || '') ? 'an' : '', name); b.onclick = () => setze(m === null ? null : { r: (jetzt || alt || { r: 0 }).r, m, ...(k ? { q: k } : {}) }); q.append(b); }
    const u = gruppe(l, 'Gilt für'); for (const [id, name] of [['hier', 'nur hier'], ...(gleiche.length > 1 ? [['teil', `alle ${gleiche.length} Teile ${teil.name}`]] : []), ['alle', `jedes ${Blatt.name(jetzt, song.tonart, tr)}`]]) { const b = el('button', umfang === id ? 'an' : '', name); b.onclick = () => { umfang = id; bau(); }; u.append(b); }
    const w = gruppe(l, ''); const h = el('button', '', '▶ Ab hier'); h.onclick = () => spielen(t * 16); w.append(h); if (s % 16 === 0 || true) { const n = el('button', '', 'Wechsel in der Taktmitte'); const mitte = song.art === 3 ? 8 : 8; n.hidden = Geruest.lagen(tk).includes(mitte); n.onclick = () => { const k = Geruest.akkordIndex(tk, mitte) + 1; tk.p = Geruest.lagen(tk).slice(); tk.c.splice(k, 0, tk.c[k - 1] && { ...tk.c[k - 1], m: tk.c[k - 1].m ? 0 : 1, q: undefined }); tk.p.splice(k, 0, mitte); tk.a?.splice(k, 0, [...(tk.a[k - 1] || [])]); tk.w?.splice(k, 0, ''); song.gerichtet = true; speichere(); arrangiere(); zeichneBlatt(); richte(t * 16 + mitte, $(`.ak[data-p="${t * 16 + mitte}"]`)); }; w.append(n); if (i > 0) { const x = el('button', '', 'Wechsel entfernen'); x.onclick = () => { tk.p = Geruest.lagen(tk).slice(); for (const k of ['c', 'p', 'a', 'w']) tk[k]?.splice(i, 1); song.gerichtet = true; speichere(); if (Spieler.laeuft) Spieler.neu(); else arrangiere(); zeichneBlatt(); schliesseLade(); }; w.append(x); } }
  }); bau();
}
async function gibDatei(inhalt, endung, typ) {
  const d = new File([inhalt], (song.titel || 'song').replace(/[^\p{L}\p{N}\- ]+/gu, '').trim() + endung, { type: typ }); try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [d] })) return await navigator.share({ files: [d], title: d.name }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = el('a'); a.href = URL.createObjectURL(d); a.download = d.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function mehr() {
  oeffneLade((i) => {
    ladeKopf(i, 'Mehr'); const knopf = (g, name, tu, an) => { const b = el('button', an ? 'an' : '', name); b.onclick = tu; g.append(b); return b; }, um = (art, text) => () => { if (Hoeren.song === song) return melde('Erst fertig hören lassen.'); Spieler.halt(); Spieler.schleife = null; Spieler.start = 0; if (!Geruest.umlegen(song, art)) return melde('Dafür ist der Song zu kurz.'); song.gerichtet = true; speichere(); Spuren_.schluessel = ''; aufgefrischt(); melde(text); };
    const a = gruppe(i, 'Üben'); knopf(a, 'Einzählen', () => { Spieler.einzaehlen = !Spieler.einzaehlen; sichere('einzaehlen', Spieler.einzaehlen); mehr(); }, Spieler.einzaehlen); knopf(a, 'Klick', () => { Spieler.klick = !Spieler.klick; sichere('klick', Spieler.klick); mehr(); }, Spieler.klick); for (const [id, n] of [['gitarre', 'Gitarrengriffe'], ['klavier', 'Klaviergriffe']]) knopf(a, n, () => { griffArt = griffArt === id ? 'aus' : id; sichere('griffbild', griffArt); mitlaufen(true); mehr(); }, griffArt === id);
    const t = gruppe(i, 'Songtext und Melodie'); knopf(t, 'Songtext', oeffneText); if (song.text) { knopf(t, 'Text früher', () => schiebeText(-2)); knopf(t, 'Text später', () => schiebeText(2)); } knopf(t, 'Melodie einsingen', () => { schliesseLade(); Vorsingen.start(); });
    const r = gruppe(i, 'Takt richten, wenn er falsch gehört wurde'); knopf(r, 'Eins einen Schlag später', um('eins', 'Die Eins liegt jetzt einen Schlag später.')); knopf(r, 'Doppelt so schnell zählen', um('doppelt', 'Zählt jetzt doppelt so schnell.')); knopf(r, 'Halb so schnell zählen', um('halb', 'Zählt jetzt halb so schnell.')); knopf(r, `Song ist im ${song.art === 3 ? 4 : 3}/4-Takt`, um('taktart', 'Takte neu eingeteilt.'));
    const e = gruppe(i, 'Mitnehmen'); knopf(e, 'MIDI dieser Fassung', () => gibDatei(Blatt.midi(f, fassung().tempo), ` ${f.name}.mid`, 'audio/midi')); knopf(e, 'Akkordblatt (ChordPro)', () => gibDatei(Blatt.chordpro(song, fassung().transpo), '.cho', 'text/plain'));
    const s = gruppe(i, 'Song'); knopf(s, 'Fassung zurücksetzen', () => { delete song.fass?.[stilVon(song)]; speichere(); schliesseLade(); aufgefrischt(); }); if (!song.demo) { knopf(s, 'Umbenennen', () => { const x = el('input'); x.type = 'text'; x.value = song.titel; const ok = () => { song.titel = x.value.trim() || song.titel; $('#b-titel').textContent = song.titel; speichere(); schliesseLade(); }; x.onkeydown = (k) => { if (k.key === 'Enter') ok(); }; const o = knopf(s, 'Übernehmen', ok); o.before(x); x.focus(); }); if (song.mix) knopf(s, 'Neu hören', () => { schliesseLade(); Spieler.halt(); if (Hoeren.song) return melde('Ein Song wird gerade noch gehört.'); song.takte = []; delete song.gerichtet; Spuren_.leere(); f = null; aufgefrischt(); Hoeren.lauf(song); }); }
  });
}
function schiebeText(d) { for (const z of song.text) { z.p = Math.max(0, z.p + d); if (z.w) z.w = z.w.map((p) => Math.max(0, p + d)); } speichere(); zeichneBlatt(); }

/* ---------- Songtext ---------- */
function oeffneText() { Spieler.halt(); $('#x-frage').value = Liedtext.frage(song); $('#x-feld').value = song.text ? song.text.map((z) => z.x).join('\n') : ''; $('#x-treffer').replaceChildren(); $('#x-info').textContent = song.textQuelle ? 'Jetzt: ' + song.textQuelle.replace(/^lrclib: /, '') : ''; $('#x-weg').hidden = !song.text; zeige('s-text'); }
function nimmText(roh, quelle, dauer) { const e = Liedtext.setze(song, roh, quelle, dauer); if (e.fehler) return melde(e.fehler); speichere(); zeige('s-song'); aufgefrischt(); melde(e.info + '.'); if (hatSpuren() && !Hoeren.song) { const s = song; Hoeren.song = s; Hoeren.text(s, Spuren_.da[3]).finally(() => { Hoeren.song = null; Hoeren.zeige('', null); }); } }
$('#x-such').onsubmit = async (e) => {
  e.preventDefault(); const frage = $('#x-frage').value.trim(), l = $('#x-treffer'); if (!frage) return; l.replaceChildren(); $('#x-info').textContent = 'Suche …'; let t; try { t = await Liedtext.suche(frage, song.dauer); } catch { $('#x-info').textContent = 'Die Suche ist gerade nicht erreichbar. Einfügen geht trotzdem.'; return; }
  $('#x-info').textContent = t.length ? 'Liedtexte von lrclib.net, den passenden antippen.' : 'Nichts gefunden. Anders schreiben oder Text einfügen.'; for (const x of t) { const z = el('div', 'song'), a = el('button'); a.append(el('span', '', `${x.artistName} – ${x.trackName}`), el('span', '', `${Math.floor(x.duration / 60)}:${String(Math.round(x.duration % 60)).padStart(2, '0')} · ${x.syncedLyrics ? 'mit Zeiten' : 'nur Text'}`)); a.onclick = () => nimmText(x.syncedLyrics || x.plainLyrics, `lrclib: ${x.artistName} – ${x.trackName}`, x.duration); z.append(a); l.append(z); }
};
$('#x-ok').onclick = () => { const roh = $('#x-feld').value; if (song.text && roh.trim() === song.text.map((z) => z.x).join('\n').trim()) return zeige('s-song'); nimmText(roh, 'eingefügt'); };
$('#x-weg').onclick = () => { for (const k of ['text', 'textQuelle', 'textRoh', 'textAus']) delete song[k]; speichere(); zeige('s-song'); aufgefrischt(); };
$('#x-zurueck').onclick = () => zeige('s-song');

/* ---------- Knöpfe ---------- */
$('#neu').onclick = zeigeNeu; $('#n-zurueck').onclick = zeigeStart; $('#link-form').onsubmit = (e) => { e.preventDefault(); ladeVideo(); }; $('#link').onpaste = () => setTimeout(() => videoId($('#link').value) && ladeVideo());
$('#datei-knopf').onclick = () => $('#datei').click(); $('#datei').onchange = (e) => { ausDatei(e.target.files[0]); e.target.value = ''; }; $('#los').onclick = () => Mitschnitt.start('tab'); $('#mikro').onclick = () => Mitschnitt.start('mikro'); $('#fertig').onclick = () => Mitschnitt.fertig();
$('#namen').onclick = () => { Blatt.o.international = !Blatt.o.international; sichere('international', Blatt.o.international); zeigeStart(); };
for (const d of Demo.liste) { const s = d(), b = el('button', '', s.titel.replace(/ \(.*/, '')); b.onclick = () => oeffne(d()); $('#demos').append(b); }
for (const typ of ['dragover', 'dragleave', 'drop']) addEventListener(typ, (e) => { e.preventDefault(); document.body.classList.toggle('abgelegt', typ === 'dragover'); if (typ === 'drop' && e.dataTransfer.files[0] && !Mitschnitt.an) ausDatei(e.dataTransfer.files[0]); });
$('#b-zurueck').onclick = zeigeStart; $('#spielen').onclick = () => spielen(); $('#ar-nochmal').onclick = () => { Hoeren.fehler = null; Hoeren.lauf(song); };
const tempo = (d) => aendere({ tempo: Math.round(Math.max(0.5, Math.min(1.5, d ? fassung().tempo + d : 1)) * 100) / 100 }), tonart = (d) => { const t = d ? fassung().transpo + d : 0; aendere({ transpo: t > 6 ? t - 12 : t < -6 ? t + 12 : t }); zeichneBlatt(); };
$('#t-runter').onclick = () => tempo(-0.05); $('#t-hoch').onclick = () => tempo(0.05); $('#t-wert').onclick = () => tempo(0); $('#k-runter').onclick = () => tonart(-1); $('#k-hoch').onclick = () => tonart(1); $('#k-wert').onclick = () => tonart(0);
$('#taktart').onclick = () => { aendere({ art: f.art === 3 ? 4 : 3 }); melde(f.wechsel ? `Jetzt im ${f.art}/4-Takt, die Melodie wandert mit.` : 'Wieder im eigenen Takt.'); }; $('#schleife').onclick = () => schleife(teilBei(Spieler.jetzt()?.p ?? Spieler.start)); $('#mehr-knopf').onclick = mehr;
$('#j-griff').onclick = () => { griffArt = { gitarre: 'klavier', klavier: 'aus', aus: 'gitarre' }[griffArt]; sichere('griffbild', griffArt); mitlaufen(true); };
$('#lade').addEventListener('click', (e) => { if (e.target.id === 'lade') schliesseLade(); });

/* =====================================================================================
   Menü und Steuerung. Steuerkreuz springt zum nächsten Knopf, A drückt, B zurück, X spielt, Y Schleife, L/R Tempo, LT/RT Tonart
   ===================================================================================== */
let vorMenue = null, menueP = null, menueVideo = false;
function menueAuf() { if (ansicht !== 's-song' && ansicht !== 's-neu') return; vorMenue = ansicht; menueP = Spieler.laeuft ? Math.floor(Spieler.jetzt().p) : null; Spieler.halt(); if (Vorsingen.an) Vorsingen.fertig(); menueVideo = Mitschnitt.an && ytBereit && yt.getPlayerState() === 1; if (menueVideo) yt.pauseVideo(); else if (Mitschnitt.an) Mitschnitt.pause(); delete $('#m-start').dataset.sicher; $('#m-start').textContent = 'Zur Songliste'; $('#m-titel').textContent = ansicht === 's-song' ? song.titel : 'Neuer Song'; zeigeStand_(); zeige('s-menue'); }
const zeigeStand_ = () => { if (song) zeigeStand(); };
function menueZu() { zeige(vorMenue); if (menueP !== null) Spieler.los(menueP, true); if (menueVideo) yt.playVideo(); else if (Mitschnitt.an) Mitschnitt.anker(Mitschnitt.zeit()); zeigeStand_(); }
$('#b-menue').onclick = $('#n-menue').onclick = menueAuf; $('#m-weiter').onclick = menueZu;
$('#m-neu').onclick = () => { if (vorMenue === 's-neu') return zeigeNeu(); zeige('s-song'); Spieler.start = 0; Spieler.los(0); zeigeStand(); };
$('#m-start').onclick = (e) => { const b = e.currentTarget; if (Mitschnitt.an && !b.dataset.sicher) { b.dataset.sicher = 1; b.textContent = 'Mitschnitt verwerfen?'; return; } Mitschnitt.stopp(); zeigeStart(); };
function fokussierbar() { const s = $('#lade').hidden ? document.getElementById(ansicht) : $('#lade'); return [...s.querySelectorAll('button, input, textarea')].filter((e) => !e.disabled && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden'); }
function springe(dx, dy) {
  const alle = fokussierbar(), hier = document.activeElement; if (!alle.includes(hier)) { alle[0]?.focus(); return; } const a = hier.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, wert = Infinity;
  const blatt = $('#blatt'), imBlatt = blatt.contains(hier), F = blatt.getBoundingClientRect();   // aus dem Pult heraus zählen nur sichtbare Zeilen
  for (const e of alle) { if (e === hier) continue; const b = e.getBoundingClientRect(); if (!imBlatt && blatt.contains(e) && (b.top < F.top - 2 || b.bottom > F.bottom + 2)) continue; const bx = b.left + b.width / 2, by = b.top + b.height / 2, vor = dx ? (bx - ax) * dx : (by - ay) * dy, quer = dx ? Math.abs(by - ay) : Math.abs(bx - ax); if (vor <= 4) continue; const w = vor + quer * 2.5; if (w < wert) { wert = w; best = e; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else if (imBlatt && dx) $('#spielen').focus({ preventScroll: true });   // vom Zeilenende zurück ans Pult
}
function zurueck() { if (schliesseLade()) return; if (ansicht === 's-menue') menueZu(); else if (ansicht === 's-text') zeige('s-song'); else menueAuf(); }
function taste(n) { if (n === 'A') return document.activeElement?.click?.(); if (n === 'B') return zurueck(); if (n === 'START') return ansicht === 's-menue' ? menueZu() : menueAuf(); if (ansicht !== 's-song' || !f) return; ({ X: () => spielen(), Y: () => $('#schleife').click(), L: () => tempo(-0.05), R: () => tempo(0.05), LT: () => tonart(-1), RT: () => tonart(1) })[n]?.(); }
addEventListener('keydown', (e) => {
  const feld = /^(INPUT|TEXTAREA)$/.test(e.target.tagName); if (feld) { if (e.key === 'Escape') zurueck(); else if (e.target.tagName === 'INPUT' && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); springe(0, e.key === 'ArrowUp' ? -1 : 1); } return; }
  const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (r) { e.preventDefault(); return springe(...r); }
  if (e.key === ' ' && ansicht === 's-song') { e.preventDefault(); return spielen(); } if (e.key === 'Escape' && !e.shiftKey) return $('#lade').hidden ? taste('START') : schliesseLade(); if (e.key === 'Backspace') zurueck(); if (e.key === 'p') taste('X'); if (e.key === 'l') taste('Y');
});
const vorher = {}; let wiederholung = 0;
function pads(dt) {
  const pad = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected); if (!pad) return; const g = (i) => !!pad.buttons[i]?.pressed, K = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'L', 5: 'R', 6: 'LT', 7: 'RT', 9: 'START' }; for (const i in K) { const x = g(+i); if (x && !vorher[i]) taste(K[i]); vorher[i] = x; }
  const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0, dx = g(14) || sx < -0.5 ? -1 : g(15) || sx > 0.5 ? 1 : 0, dy = g(12) || sy < -0.5 ? -1 : g(13) || sy > 0.5 ? 1 : 0, r = `${dx},${dy}`; if (r === '0,0') { vorher.r = r; return; } if (r !== vorher.r) { wiederholung = 0.35; springe(dx, dx ? 0 : dy); } else if ((wiederholung -= dt) <= 0) { wiederholung = 0.12; springe(dx, dx ? 0 : dy); } vorher.r = r;
}
let letzte = performance.now();
function bild(jetzt) {
  const dt = Math.min(0.1, (jetzt - letzte) / 1000); letzte = jetzt; pads(dt); if (Spieler.laeuft) { Spieler.plane(); mitlaufen(); }
  if (Mitschnitt.an) { const s = Math.floor(Mitschnitt.zeit()); $('#a-zeit').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#pegel i').style.width = Math.min(100, Mitschnitt.spitze * 110) + '%'; $('#a-info').textContent = !Mitschnitt.laeuft ? 'wartet auf das Video' : Mitschnitt.spitze < 0.003 ? 'hört nichts' : 'schneidet mit'; }
  requestAnimationFrame(bild);
}

/* =====================================================================================
   Kartenbild (?bild): ein Akkordblatt im Probenraum
   ===================================================================================== */
function kartenbild() {
  document.body.classList.add('bild'); const c = $('#bild-leinwand'), w = c.width = innerWidth, h = c.height = innerHeight, g = c.getContext('2d'); g.fillStyle = '#070707'; g.fillRect(0, 0, w, h);
  const ra = w / 26; for (let y = 0; y < h + ra; y += ra) for (let x = 0; x < w + ra; x += ra) { const n = g.createRadialGradient(x, y, 0, x, y, ra * 0.55); n.addColorStop(0, 'rgba(255,255,255,.07)'); n.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = n; g.fillRect(x - ra, y - ra, ra * 2, ra * 2); }
  const li = g.createRadialGradient(w / 2, -h * 0.15, 0, w / 2, -h * 0.15, h); li.addColorStop(0, 'rgba(255,255,255,.16)'); li.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = li; g.fillRect(0, 0, w, h);
  const rand = w * 0.08, sch = (px) => `800 ${px}px "SF Pro Display","Helvetica Neue","Arial Narrow",system-ui,sans-serif`; g.fillStyle = 'rgba(255,255,255,.55)'; g.font = `600 ${Math.round(w * 0.028)}px system-ui,sans-serif`; g.fillText('DEIN SONG, DEINE BAND', rand, h * 0.12);
  let px = Math.round(w * 0.16); g.font = sch(px); px = Math.floor(px * Math.min(1, (w - 2 * rand) / g.measureText('PROBENRAUM').width)); g.font = sch(px); g.fillStyle = '#f5f5f3'; g.fillText('PROBENRAUM', rand - px * 0.04, h * 0.12 + px * 0.95);
  // Zeilen eines Blatts: Akkorde über Textstrichen, eine Zeile läuft gerade
  const y0 = h * 0.37, zh = h * 0.115, br = w - 2 * rand; [[['C', 0], ['G7', 0.62]], [['C', 0], ['C7', 0.3], ['F', 0.7]], [['Fm', 0], ['C', 0.34], ['G7', 0.66]], [['C', 0], ['Am', 0.45]]].forEach((z, i) => {
    const y = y0 + i * zh, an = i === 1; if (an) { g.fillStyle = '#1c1c1c'; g.beginPath(); g.roundRect(rand - w * 0.03, y - zh * 0.42, br + w * 0.06, zh * 0.98, w * 0.02); g.fill(); g.fillStyle = '#ff3b30'; g.fillRect(rand - w * 0.03, y - zh * 0.3, w * 0.008, zh * 0.74); }
    g.font = `700 ${Math.round(w * 0.046)}px system-ui,sans-serif`; z.forEach(([a, x], k) => { const X = rand + x * br, b = g.measureText(a).width; if (an && k === 1) { g.fillStyle = '#f5f5f3'; g.beginPath(); g.roundRect(X - w * 0.014, y - zh * 0.34, b + w * 0.028, zh * 0.44, w * 0.012); g.fill(); g.fillStyle = '#070707'; } else g.fillStyle = an ? '#f5f5f3' : 'rgba(245,245,243,.75)'; g.fillText(a, X, y); });
    let X = rand; [0.16, 0.09, 0.2, 0.12, 0.17, 0.1].forEach((b, k) => { const q = b * br * (0.8 + ((i * 3 + k) % 4) * 0.13); if (X + q > w - rand) return; g.fillStyle = an ? 'rgba(245,245,243,.8)' : 'rgba(245,245,243,.28)'; g.beginPath(); g.roundRect(X, y + zh * 0.2, q, zh * 0.13, zh * 0.065); g.fill(); X += q + br * 0.025; });
  });
  // Vier Kanäle
  const ky = h * 0.875, kb = br / 4; ['Gesang', 'Akkorde', 'Bass', 'Drums'].forEach((n, i) => { const an = i === 0, x = rand + i * kb; g.fillStyle = an ? '#f5f5f3' : 'rgba(255,255,255,.08)'; g.beginPath(); g.roundRect(x, ky - h * 0.03, kb * 0.92, h * 0.055, w * 0.02); g.fill(); g.fillStyle = an ? '#070707' : '#f5f5f3'; g.font = `700 ${Math.round(w * 0.03)}px system-ui,sans-serif`; g.textAlign = 'center'; g.fillText(n, x + kb * 0.46, ky + h * 0.006); g.textAlign = 'left'; });
  g.fillStyle = '#ff3b30'; g.shadowColor = '#ff3b30'; g.shadowBlur = w * 0.02; g.beginPath(); g.arc(w - rand, h * 0.12 - w * 0.009, w * 0.011, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
}

if (ADRESSE.has('bild')) kartenbild(); else { bauePult(); if (ADRESSE.has('test')) oeffne(Demo.liste[1]()); else zeigeStart(); requestAnimationFrame(bild); setTimeout(() => Klaenge.Klang.lade().catch(() => {}), 400); }
// Für den Prüfstand
window.Probenraum = { Spieler, Hoeren, Spuren_, oeffne, ausDatei, waehleStil, aendere, get song() { return song; }, get f() { return f; }, get songs() { return songs; } };
