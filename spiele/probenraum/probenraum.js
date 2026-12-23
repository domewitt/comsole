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
   Ein Song hat je Stil eine Fassung: { transpo, tempo, art, instr, quelle, variante, laut }. Was fehlt, kommt aus dem Stil.
   ===================================================================================== */
const ZUEGE = [{ id: 'melodie', name: 'Gesang', stem: 3 }, { id: 'tasten', name: 'Begleitung', stem: 2 }, { id: 'bass', name: 'Bass', stem: 1 }, { id: 'drums', name: 'Schlagzeug', stem: 0 }];
let songs = lade('songs', []), song = null, f = null;   // f = die arrangierte Fassung, die gerade klingt und angezeigt wird
const speichere = () => { if (song && !song.demo) sichere('songs', songs); };
const stilVon = (s) => (Arrangeur.STILE[s.stil] ? s.stil : 'original');
const fassung = (s = song) => ((s.fass ||= {})[stilVon(s)] ||= { transpo: 0, tempo: 1 });
const hatSpuren = () => !!Spuren_.da && Spuren_.id === song.id;
const nurMix = () => !Spuren_.da && !!Spuren_.mix && Spuren_.id === song.id;   // noch nicht zerlegt: Das Original gibt es nur als Ganzes
const ziel = () => Spieler.kommt || (Spieler.laeuft ? Spieler.L.f : f);   // die gewünschte Fassung: Nach einem Wechsel klingt bis zur nächsten Eins noch die alte
// In einer anderen Taktart geht nur die Stimme mit (Silbe für Silbe umgesetzt), Begleitung, Bass und Schlagzeug spielt dort die Band
const geht = (spur, F = ziel()) => (nurMix() && !F?.wechsel) || hatSpuren() && (!F?.wechsel || spur === 'melodie') && Spuren_.klingt[ZUEGE.find((z) => z.id === spur).stem];
// Woher kommt eine Spur? Eigene Wahl zuerst. Sonst: Original spielt das Original, andere Stile lassen die echte Stimme über der neuen Band
function quelleVon(spur, F = ziel()) {
  const w = F.w.quelle?.[spur]; if (w === 'aus') return 'aus'; if (w && w !== 'original') return w;
  if ((w === 'original' || F.stil === 'original' || spur === 'melodie') && geht(spur, F)) return 'original';
  return 'band';
}
// Eine Fassung merkt sich Tempo und Tonart, mit denen sie gebaut ist. So rechnet eine laufende nie mit den Werten der nächsten
function baueFassung() {
  const w = fassung(); song.teile = Geruest.teile(song); const F = Arrangeur.baue(song, { stil: stilVon(song), transpo: w.transpo, art: w.art || undefined, instr: w.instr, variante: w.variante }), z = song.zeiten;
  Object.assign(F, { w, tempo: w.tempo, transpo: w.transpo, u: Arrangeur.uhr(song, F, w.tempo), seit: performance.now(), klang: false }); F.zeit = JSON.stringify([F.folgt, F.folgt ? 0 : F.bpm, F.mal, F.tempo, F.wechsel && [F.art, F.plan.form, [...F.plan.dicht]], z.length, z[0], z[z.length >> 1], z[z.length - 1], song.takte.map(taktSchritte).join('')]);
  Klaenge.bereite(F.instr, F.dazu).catch((e) => console.warn('Klänge', e)).finally(() => { F.klang = true; }); return F;
}
function arrangiere() { Spieler.kommt = null; f = baueFassung(); Spuren_.putze(f); setTimeout((F) => F === f && Spieler.bereit(F), 250, f); return f; }
const bpmJetzt = () => ziel().bpm * ziel().tempo;

/* =====================================================================================
   Die vier Originalspuren, auf Tempo und Tonart der Fassung gezogen
   ===================================================================================== */
const Spuren_ = {
  id: null, da: null, klingt: [], puffer: new Map(), pegel: 1,
  setze(id, spuren) {   // vier Tonspuren (oder [l, r]): Schlagzeug, Bass, Rest, Gesang
    this.leere(); this.id = id; this.da = spuren.map((x) => (x instanceof Tonspur ? x : Tonspur.von(x)));
    const kraft = this.da.map((t) => t.mass.kraft), summe = Math.hypot(...kraft);
    this.klingt = kraft.map((k) => k > 0.02 * summe); this.pegel = Math.min(6, 0.16 / Math.max(1e-4, summe));   // alle Songs gleich laut
    // Über der Band bekommt die Stimme eine feste Lautstärke, sonst geht sie dort unter
    this.stimme = Math.max(0.8, Math.min(3.5, 0.19 / Math.max(1e-4, this.da[3].mass.stimme * this.pegel)));
  },
  setzeMix(id, l, r) { this.leere(); this.id = id; this.mix = Tonspur.von([l, r]); this.pegel = Math.min(6, 0.16 / Math.max(1e-4, this.mix.mass.kraft)); },
  leere() { this.mix = null; for (const x of this.puffer.values()) this.loese(x); this.puffer.clear(); this.id = null; this.da = null; this.klingt = []; },
  loese(x) { x.d?.terminate(); x.aus = true; if (x.eigen) Ablage.vergiss(x.ton); },
  name: (q, F) => [q, F.folgt && F.tempo === 1 ? 'roh' : F.zeit, q === 0 ? 0 : F.transpo].join('|'),
  // Eine Spur in einer Fassung: { ton: Tonspur, ab: Vorlauf in Sekunden }, oder null (dann rechnet sie noch)
  hole(q, F, starte = true) {
    const ton = this.da ? this.da[q] : this.mix; if (!ton || (!this.da && q !== 'mix')) return null; const k = this.name(q, F), da = this.puffer.get(k); if (da) return da.ton ? da : null;
    const ht = q === 0 ? 0 : F.transpo, roh = F.folgt && F.tempo === 1; if (roh && ht === 0) { const x = { ton, ab: 0 }; this.puffer.set(k, x); return x; } if (!starte) return null;
    const karte = roh ? null : Arrangeur.karte(song, F, F.tempo), ab = karte ? Math.max(0, -karte[0][1]) : 0;
    this.puffer.set(k, { wartet: { blob: ton.blob, halbtoene: ht, art: q === 0 ? 'wsola' : 'pv', karte: karte && karte.map(([x, y]) => [x, y + ab]), toene: F.wechsel ? (song.mel || []).map((n) => Geruest.zeitBei(song.zeiten, n.p + (n.o || 0))) : undefined }, ab }); this.rechne();
    return null;
  },
  // Umrechnen braucht für lange Songs viel Speicher: am Handy eine Spur nach der anderen
  rechne() {
    let frei = (KLEIN ? 1 : 4) - [...this.puffer.values()].filter((x) => x.d).length;
    for (const [k, x] of this.puffer) {
      if (!x.wartet || frei-- <= 0) continue; const d = x.d = new Worker('dehnen.js'), auftrag = x.wartet; x.wartet = null;
      const fertig = (t) => { d.terminate(); x.d = null; if (!x.aus) { if (t) { x.ton = t; x.eigen = true; Ablage.aufPlatte(t); Spieler.originalDazu(); } else x.fehler = true; zeichnePult(); } this.rechne(); };
      d.onmessage = ({ data }) => { if (data.fehler) console.warn('Dehnen', data.fehler); fertig(data.fehler ? null : new Tonspur(data.blob, data.mass)); }; d.onerror = (e) => { console.warn('Dehnen', e.message); fertig(null); }; d.postMessage(auftrag);
    }
  },
  offen(q, F) { return !this.hole(q, F) && !this.puffer.get(this.name(q, F))?.fehler; },
  // Nur behalten, was eine klingende oder kommende Fassung braucht
  putze(...Fs) { const gilt = new Set(Fs.filter(Boolean).flatMap((F) => [0, 1, 2, 3, 'mix'].map((q) => this.name(q, F)))); for (const [k, x] of this.puffer) if (!gilt.has(k)) { this.loese(x); this.puffer.delete(k); } this.rechne(); },
};

/* =====================================================================================
   Der Spieler: eine Uhr für Original und Band. Gespielt wird in Runden (ein Durchgang der Schleife oder der ganze Song),
   geplant wird ein kleines Stück voraus auf der Uhr des AudioContext.
   ===================================================================================== */
// Solange im Hintergrund gehört wird oder die Seite verdeckt ist, wird weiter vorausgeplant, damit nichts stolpert
const voraus = () => (Hoeren.song || document.hidden ? 2 : 0.25);
// Hörzeit: was gerade aus dem Lautsprecher kommt. Die Uhr des AudioContext geht in Stufen und die gemeldete Verzögerung schwankt, darum geglättet
let bildzeit = 0;   // Zeitstempel des Bildes, das gerade gezeichnet wird: Damit läuft die Bahn gleichmäßig
const Hoerzeit = { d: null, n: 0, jetzt() { const p = performance.now() / 1000, x = ac.currentTime - (ac.outputLatency || 0) - p; if (this.d === null || Math.abs(x - this.d) > 0.06) { this.d = x; this.n = 1; } else this.d += (x - this.d) * Math.max(0.012, 1 / ++this.n); return (bildzeit ? bildzeit / 1000 : p) + this.d; } };
/* Ein Lauf ist eine Fassung, die klingt, mit eigenem Mischpult: { f, pult, orig, zug, runden, ab }.
   Ändert sich etwas, wird die neue Fassung vorbereitet (kommt), während die alte weiterspielt. Ist alles gerechnet, übernimmt sie genau auf
   der nächsten Eins. Bis dahin gehören Ton, Blatt und Anzeige zur alten Fassung. */
const Spieler = {
  laeuft: false, L: null, alt: null, kommt: null, schleife: null, start: 0, einzaehlen: lade('einzaehlen', true), klick: lade('klick', false),
  get pult() { return this.L?.pult; }, get orig() { return this.L?.orig; }, get aktiv() { return this.L?.aktiv; },
  grenzen(F = f) { const s = this.schleife; return s ? [F.plan.qVon(s.von * 16), s.bis >= song.takte.length ? F.ende : F.plan.qVon(s.bis * 16)] : [0, F.ende]; },
  lauf(F) {
    const a = audio(), L = { f: F, pult: Klaenge.pult(a, meister), orig: a.createGain(), zug: {}, runden: [], aktiv: {}, ab: 0 }; L.pult.instr = F.instr; L.pult.pumpt = F.pumpt; L.pult.band = F.pegel; L.orig.gain.value = Spuren_.pegel; L.orig.connect(meister);
    for (const q of [0, 1, 2, 3, 'mix']) { const g = a.createGain(); g.connect(L.orig); L.zug[q] = g; } return L;
  },
  // Ist alles da, was die Fassung zum Klingen braucht? Stößt das Rechnen an
  bereit(F) {
    if (nurMix()) { if (this.ganz(F) && Spuren_.offen('mix', F)) return false; } else if (hatSpuren()) { let da = true; for (const z of ZUEGE) if (quelleVon(z.id, F) === 'original' && Spuren_.offen(z.stem, F)) da = false; if (!da) return false; } return F.klang;
  },
  los(p = this.start, vorzaehlen = this.einzaehlen) {
    const vorher = f, wunsch = this.kommt, F = wunsch && this.bereit(wunsch) ? wunsch : this.laeuft ? this.L.f : f; this.halt(false); f = F; this.kommt = F === wunsch ? null : wunsch;
    const a = audio(), [qa, qe] = this.grenzen(); let q0 = f.plan.qVon(p); if (q0 < qa - 0.01 || q0 >= qe - 0.01) q0 = qa;
    const L = this.L = this.lauf(f); this.laeuft = true; this.schalte();
    const s = f.u(q0 + 1) - f.u(q0), n = vorzaehlen ? f.art : 0; let t0 = a.currentTime + (hatSpuren() || nurMix() ? 0.25 : 0.08); if (!n) t0 += 0.02;
    for (let i = 0; i < n; i++) L.pult.spiele({ s: 'klick', i: i ? 'zwei' : 'eins' }, t0 + i * s);
    L.ab = t0; this.runde(L, t0 + n * s, q0, qe, true); this.plane(); if (f !== vorher) uebernommen(vorher);
  },
  runde(L, t0, q0, q1, erste) {
    const F = L.f; let i = 0; while (i < F.ev.length && F.ev[i].q < q0 - 0.02) i++;
    const r = { t0, q0, q1, i, s0: F.u(q0), quellen: {}, k: Math.ceil(q0 - 0.01), erste }; r.ende = t0 + F.u(q1) - r.s0; L.runden.push(r); if (L.runden.length > 3) L.runden.shift();
    for (const z of ZUEGE) this.quelle(L, r, z.stem); this.quelle(L, r, 'mix'); return r;
  },
  // Originalspur in eine Runde einsetzen; mitten im Lauf steigt sie an der richtigen Stelle ein
  quelle(L, r, q) {
    const z = ZUEGE.find((x) => x.stem === q), F = L.f; if (r.quellen[q] || (q === 'mix' ? !this.ganz(F) : !hatSpuren() || !geht(z.id, F) || quelleVon(z.id, F) !== 'original')) return; const x = Spuren_.hole(q, F); if (!x) return;
    const jetzt = ac.currentTime + 0.03; let t = r.t0, o = r.s0 + x.ab; if (r.erste && r.q0 < 0.01) { const vor = Math.min(o, Math.max(0, r.t0 - jetzt)); t -= vor; o -= vor; }   // Auftakt vor dem ersten Schlag
    { const v = Math.min(0.012, o, Math.max(0, t - jetzt)); t -= v; o -= v; }   // kurz vorher einblenden, damit der erste Schlag voll da ist
    if (t < jetzt) { o += jetzt - t; t = jetzt; } const dauer = r.ende - t + (r.q1 >= F.ende - 0.01 ? 4 : 0); if (dauer < 0.02 || o >= x.ton.length / Trenner.SR || o < 0) return;
    const g = ac.createGain(); g.connect(L.zug[q]); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.008); g.gain.setValueAtTime(1, Math.max(t + 0.009, t + dauer - 0.012)); g.gain.linearRampToValueAtTime(0, Math.max(t + 0.01, t + dauer - 0.004));
    const Q = r.quellen[q] = { g, t, o, x, bis: Math.round(o * Trenner.SR), ende: Math.min(x.ton.length, Math.round((o + dauer + 0.02) * Trenner.SR)), erstes: true, srcs: new Set() }; this.nachschub(Q);
  },
  // Das Original wird in Stücken vom Gerät geholt, immer nur die nächsten Sekunden. Zwei Stücke überlappen 10 ms und blenden ineinander
  async nachschub(Q) {
    const SR = Trenner.SR, X = 441; if (Q.holt || Q.zu || Q.bis >= Q.ende || Q.t + Q.bis / SR - Q.o > ac.currentTime + 5) return; Q.holt = true;
    try {
      const a = Q.bis, n = Math.min(Q.ende - a, SR * (Q.erstes ? 1.5 : 4)), [l, r] = await Q.x.ton.stueck(a, n + X); if (Q.zu) return;
      const b = ac.createBuffer(2, l.length, SR), s = ac.createBufferSource(), h = ac.createGain(), t = Q.t + a / SR - Q.o, da = Math.max(t, ac.currentTime + 0.015), weg = da - t; b.copyToChannel(l, 0); b.copyToChannel(r, 1);
      if (weg < n / SR) {
        s.buffer = b; s.connect(h).connect(Q.g); if (!Q.erstes || weg) { h.gain.setValueAtTime(0, da); h.gain.linearRampToValueAtTime(1, da + X / SR); } if (l.length > n) { const e = t + n / SR; h.gain.setValueAtTime(1, Math.max(e, da + X / SR)); h.gain.linearRampToValueAtTime(0, Math.max(e, da + X / SR) + X / SR); }
        s.start(da, weg); Q.srcs.add(s); s.onended = () => { Q.srcs.delete(s); h.disconnect(); }; Q.stuecke = (Q.stuecke || 0) + 1; if (weg > 0.001 && !Q.erstes) Q.spaet = (Q.spaet || 0) + 1;
      }
      Q.bis = a + n; Q.erstes = false;
    } catch (e) { console.warn('Spur lesen', e); Q.zu = true; } finally { Q.holt = false; } if (Q.bis < Q.ende) this.nachschub(Q);
  },
  originalDazu() { if (this.laeuft) this.schalte(); },
  ganz: (F) => nurMix() && ZUEGE.every((z) => quelleVon(z.id, F) === 'original'),
  // Wer klingt? Eine Originalspur, die noch gerechnet wird, vertritt solange die Band
  wer(spur, F) { const w = quelleVon(spur, F); if (nurMix()) return w !== 'original' ? w : this.ganz(F) && Spuren_.hole('mix', F) ? 'original' : 'band'; return w === 'original' && !Spuren_.hole(ZUEGE.find((z) => z.id === spur).stem, F) ? 'band' : w; },
  schalte() {
    const L = this.L, F = L.f, um = (g, x) => g.gain.setTargetAtTime(x, ac.currentTime, 0.015), dazu = (q) => { for (const r of L.runden) if (r.ende > ac.currentTime) this.quelle(L, r, q); };
    for (const z of ZUEGE) if ((L.aktiv[z.id] = this.wer(z.id, F)) === 'original') dazu(z.stem); this.misch(L);
    const g = this.ganz(F); um(L.zug.mix, g ? 1 : 0); if (g) dazu('mix');
  },
  // Lautstärken: Regler je Spur, gleich für Original und Band. Wirkt sofort, nichts wird neu gerechnet
  misch(L = this.L) {
    const F = L.f, A = L.aktiv, vorn = A.tasten === 'band' && A.drums === 'band' ? Spuren_.stimme : 1;
    for (const z of ZUEGE) { const v = L.pult.laut[z.id] = Regler.faktor(F.w.laut?.[z.id]); L.pult.an(z.id, A[z.id] === 'band'); L.zug[z.stem].gain.setTargetAtTime(A[z.id] === 'original' ? v * (z.stem === 3 ? vorn : 1) : 0, ac.currentTime, 0.015); }
  },
  plane() {
    if (!this.laeuft) return; const jetzt = ac.currentTime, VORAUS = voraus(), bis = jetzt + VORAUS;
    if (this.alt && jetzt > this.L.ab + 0.4) { this.frei(this.alt); this.alt = null; Spuren_.putze(this.L.f, this.kommt); } if (this.kommt) this.wechsle(jetzt);
    for (const L of [this.alt, this.L]) if (L) for (const r of L.runden) {
      const F = L.f, schluss = L === this.alt ? this.L.ab - 0.005 : Infinity, zeit = (q) => r.t0 + F.u(q) - r.s0;
      for (; r.i < F.ev.length; r.i++) { const e = F.ev[r.i]; if (e.q >= r.q1 - 0.01) break; const t = zeit(e.q); if (t > bis || t > schluss) break; if (L.aktiv[e.s] !== 'band' || t < jetzt - 0.05) continue; L.pult.spiele(e, Math.max(t, jetzt), F.u(Math.min(e.q + e.d, r.q1)) - F.u(e.q)); }
      if (this.klick) for (; r.k < r.q1 - 0.01; r.k++) { const t = zeit(r.k); if (t > bis || t > schluss) break; if (t > jetzt) L.pult.spiele({ s: 'klick', i: F.takte.some((x) => Math.abs(x.q - r.k) < 0.01) ? 'eins' : 'zwei' }, t); }
    }
    for (const L of [this.alt, this.L]) if (L) for (const r of L.runden) if (r.ende > jetzt) for (const q in r.quellen) this.nachschub(r.quellen[q]);
    const L = this.L, l = L.runden[L.runden.length - 1];
    if (this.schleife && l.ende < jetzt + VORAUS + 0.4) { const [a, b] = this.grenzen(L.f); this.runde(L, l.ende, a, b); }
    else if (!this.schleife && jetzt > l.ende + 1.6) { this.halt(); this.start = 0; zeigeStand(); }
  },
  // Die vorbereitete Fassung übernimmt auf der nächsten Eins (oder am Ende des Einzählens, am Anfang der Schleife)
  wechsle(jetzt) {
    const N = this.kommt; if (this.alt || performance.now() - N.seit < 200 || (!this.bereit(N) && performance.now() - N.seit < 20000)) return;
    const L = this.L, F = L.f, fr = jetzt + (hatSpuren() || nurMix() ? 0.3 : 0.12); let r = L.runden[0]; for (const x of L.runden) if (x.t0 <= fr) r = x; let T, p;
    if (fr < r.t0) { T = r.t0; p = F.plan.pVonQ(r.q0); } else { p = (Math.floor(F.plan.pVonQ(this.qBei(F, r, fr)) / 16 + 1e-6) + 1) * 16; const q = p >= song.takte.length * 16 ? F.ende : F.plan.qVon(p); if (q >= r.q1 - 0.01) { if (this.schleife) p = this.schleife.von * 16; else if (r.q1 >= F.ende - 0.01) return; T = r.ende; } else T = r.t0 + F.u(q) - r.s0; }
    if (this.schleife && (p < this.schleife.von * 16 || p >= this.schleife.bis * 16)) p = this.schleife.von * 16;
    const [, qe] = this.grenzen(N); this.kommt = null; this.alt = L; L.pult.summe.gain.setTargetAtTime(0, T, 0.012); L.orig.gain.setTargetAtTime(0, T - 0.004, 0.005);
    const M = this.L = this.lauf(N); M.ab = T; this.schalte(); this.runde(M, T, N.plan.qVon(p), qe);
  },
  frei(L) { L.pult.frei(); L.orig.disconnect(); for (const r of L.runden) for (const k in r.quellen) { const Q = r.quellen[k]; Q.zu = true; for (const s of Q.srcs) try { s.stop(); } catch { /* schon aus */ } } },
  qBei(F, r, t) { const z = r.s0 + t - r.t0; return Math.min(r.q1 - 0.001, F.folgt ? F.plan.qVon(Geruest.posBei(song.zeiten, z * F.tempo)) : z * F.bpm * F.tempo / 60); },
  // Wo sind wir zur Zeit t? { F, q, p, vor: Viertel bis zum Ende des Einzählens }
  bei(t) {
    const L = this.alt && t < this.L.ab ? this.alt : this.L, F = L.f; let r = L.runden[0]; for (const x of L.runden) if (x.t0 <= t) r = x;
    if (t < r.t0) return { F, q: r.q0, p: F.plan.pVonQ(r.q0), vor: (r.t0 - t) / (F.u(r.q0 + 1) - r.s0) };
    const q = this.qBei(F, r, t); return { F, q, p: F.plan.pVonQ(q) };
  },
  jetzt() { return this.laeuft ? this.bei(Hoerzeit.jetzt()) : null; },
  halt(merke = true) {
    if (!this.laeuft) return; if (merke) { const j = this.jetzt(); this.start = this.schleife ? this.schleife.von * 16 : Math.floor(j.p / 16) * 16; }
    const alle = [this.alt, this.L].filter(Boolean), t = ac.currentTime, vorher = f; f = ziel(); this.laeuft = false; this.L = this.alt = this.kommt = null; for (const L of alle) for (const g of [L.pult.summe.gain, L.orig.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.02); }
    setTimeout(() => alle.forEach((L) => this.frei(L)), 150); if (merke && f !== vorher) uebernommen(vorher);
  },
  // Nach einer Änderung: vorbereiten, die nächste Eins übernimmt
  neu() { if (this.schleife && this.schleife.bis > song.takte.length) this.schleife = null; this.kommt = baueFassung(); Spuren_.putze(this.alt?.f, this.L.f, this.kommt); },
};
// Eine neue Fassung klingt jetzt: Anzeige nachziehen
function uebernommen(vorher) { if (!vorher || vorher.transpo !== f.transpo) zeichneBlatt(); zeichnePult(); }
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
      else { this.zeige('lädt den Mitschnitt', null); const mix = await Ablage.holeMix(s.id); if (!mix) throw new Error('kein Mitschnitt'); l = zuFloat(mix.l); r = zuFloat(mix.r); if (!s.takte.length) A = await this.taktUndAkkorde(s, l, r); }
      if (song === s && !Spuren_.da) { Spuren_.setzeMix(s.id, l, r); aufgefrischt(); }
      const sag = (t) => this.zeige(t.startsWith('lädt') ? 'lädt den Trenner (einmalig 90 MB)' : 'trennt die Spuren', this.prozent(t));
      const stems = await this.auftrag({ trenne: [l, r] }, sag).catch((e) => { if (e.message !== 'nur vorn') throw e; return Trenner.trenne(l, r, sag); });
      l = r = null; { const T = stems.map((x) => Tonspur.von(x)); if (song === s) Spuren_.setze(s.id, T); Ablage.legeSpuren(s.id, T); }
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
    Object.assign(s, { aufSchlag: 1, takte: a.takte, tonart: a.tonart, zeiten: z, art: R.art, echt: true, offen: true, bpm: Math.round(600 * R.laengen.reduce((x, y) => x + y, 0) / (z[z.length - 1] - z[0])) / 10 }); speichereSong(s); return { A, laengen: R.laengen };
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

/* ---------- Songkarte: der ganze Song als Bild zum Verschicken (songkarte.js) ---------- */
const FEHLER_KARTE = { 'nur Bild': 'Das ist nur ein Bild ohne Song. Lass dir die Songkarte als Datei schicken, nicht als Foto.', kaputt: 'Diese Songkarte ist beschädigt. Lass sie dir noch mal schicken.', 'zu neu': 'Diese Songkarte braucht einen neueren Probenraum.', 'zu groß': 'Diese Songkarte ist zu groß.' };
async function nimmDatei(datei) {
  if (!datei) return; let k; try { k = await Songkarte.lies(datei); } catch (e) { console.warn('Songkarte', e); return melde(FEHLER_KARTE[e.message] || 'Diese Songkarte lässt sich nicht lesen.', 6000); }
  return k ? legeEin(k) : ausDatei(datei);
}
async function legeEin({ id, song: s, ton }) {
  const da = songs.find((x) => x.id === id); if (da) { oeffne(da); return melde('Der Song liegt schon in deinem Regal.'); }
  s.id = id || neueId(); if (!Arrangeur.STILE[s.stil]) s.stil = 'original'; s.mix = true; s.wortZeit = 1; melde('Legt die Songkarte ein …', 20000);
  try { s.teile = Geruest.teile(s); Arrangeur.baue(s, { stil: 'original', transpo: 0 }); await Songkarte.entpackeSpuren({ mp3: ton.mp3.slice(0, 1), n: ton.n }); } catch (e) { console.warn('Songkarte', e); return melde(FEHLER_KARTE.kaputt, 6000); }
  for (const x of Object.values(s.fass || {})) for (const z of ZUEGE) if (x?.instr && !Klaenge.INSTRUMENTE[z.id].some(([i]) => i === String(x.instr[z.id]))) delete x.instr[z.id];
  try { await Ablage.lege(s.id + ':karte', ton); } catch (e) { console.warn('Songkarte', e); return melde('Auf dem Gerät ist kein Platz mehr. Lösch einen alten Song.', 6000); }
  songs.push(s); if (!sichere('songs', songs)) { songs.pop(); Ablage.weg(s.id); return; } navigator.storage?.persist?.().catch(() => {}); oeffne(s); melde('„' + s.titel + '“ liegt jetzt in deinem Regal.');
}
function oeffneSongkarte() {
  if (Hoeren.song === song) return melde('Erst fertig hören lassen.'); if (!hatSpuren()) return melde('Die Karte geht, sobald die Spuren getrennt sind.'); Spieler.halt();
  const s = song, stems = Spuren_.da; let foto = null, blob = null;
  oeffneLade((i) => {
    ladeKopf(i, 'Songkarte'); const w = el('div', 'songkarte'), c = el('canvas'), r = el('div', 'gruppe'), info = el('p', 'leise'), knoepfe = el('div', 'auswahl'), senden = el('button', 'haupt', 'Verschicken'), bild = el('button', '', 'Als Bild sichern'), cover = el('button', '', 'Eigenes Cover'), wahl = el('input'); w.append(c, r); r.append(info, knoepfe); knoepfe.append(senden, bild, cover, wahl); i.append(w);
    wahl.type = 'file'; wahl.accept = 'image/*'; wahl.hidden = true; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Cover von ' + s.titel); senden.disabled = bild.disabled = true;
    let kurven = null; const sek = Math.round(stems[0].length / Trenner.SR), zeile = [Blatt.tonartName(s.tonart).replace('-', ' '), Math.round(s.bpm) + ' BPM', `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`].filter(Boolean).join('  ·  ');
    let ton = null, lauf = 0; const baue = async () => { const n = ++lauf; senden.disabled = bild.disabled = true; kurven ||= await Songkarte.kurve(stems); Songkarte.zeichne(c, { titel: s.titel, zeile, kurven, ton: s.tonart, foto }); if (!ton) return; const png = await new Promise((ok) => c.toBlob(ok, 'image/png')), b = await Songkarte.schreibe(s, ton, png); if (n !== lauf) return; blob = b; senden.disabled = bild.disabled = false; info.textContent = `Der ganze Song steckt im Bild, ${(blob.size / 1048576).toFixed(1).replace('.', ',')} MB. Immer als Datei verschicken: Als Foto rechnen Messenger das Bild neu, dann ist der Song weg.`; };
    cover.onclick = () => wahl.click(); wahl.onchange = async () => { const d = wahl.files[0]; wahl.value = ''; if (!d) return; try { foto = await createImageBitmap(d); } catch { return melde('Dieses Bild kann der Browser nicht lesen.'); } cover.textContent = 'Anderes Cover'; baue(); };
    const name = (s.titel.replace(/[^\p{L}\p{N}\- ]+/gu, '').trim() || 'song'), sichern = (d) => { const a = el('a'); a.href = URL.createObjectURL(d); a.download = d.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }, geht = (d) => { try { return !!navigator.canShare?.({ files: [d] }); } catch { return false; } };
    const teile = async (d) => { try { await navigator.share({ files: [d] }); } catch (e) { if (e.name !== 'AbortError') { console.warn('Teilen', e); return false; } } return true; };
    // Als .song ist es für Messenger ein Dokument, daran rechnet keiner herum. Ohne passendes Teilen-Menü: herunterladen und anhängen
    senden.onclick = async () => { const d = new File([blob], name + '.song', { type: 'application/octet-stream' }); if (geht(d) && await teile(d)) return; const p = new File([blob], name + '.song.png', { type: 'image/png' }); sichern(p); melde('Gespeichert: ' + p.name + '. Als Datei anhängen, nicht als Foto.', 6000); };
    bild.onclick = async () => { const d = new File([blob], name + '.song.png', { type: 'image/png' }); if (matchMedia('(pointer: coarse)').matches && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && geht(d) && await teile(d)) return; sichern(d); melde('Gespeichert: ' + d.name); };
    info.textContent = 'Packt den Song …'; baue();
    (async () => { try { ton = await Ablage.hole(s.id + ':karte').catch(() => null); if (!ton) { ton = { mp3: await Songkarte.packeSpuren(stems, (x) => { info.textContent = `Packt den Song … ${Math.round(x * 100)} %`; }), n: stems[0].length }; Ablage.lege(s.id + ':karte', ton).catch((e) => console.warn('Songkarte nicht abgelegt', e)); } await baue(); } catch (e) { console.warn('Songkarte', e); info.textContent = 'Das Packen hat nicht geklappt. Schließ die Karte und versuch es noch mal.'; } })();
  });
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
    proz.onaudioprocess = (e) => { const x = e.inputBuffer.getChannelData(0), n = x.length / 2; for (let h = 0; h < n; h += 256) { ring.copyWithin(0, 256); for (let i = 0; i < 256; i++) { const k = 2 * (h + i); ring[ring.length - 256 + i] = (x[k] + x[k + 1]) / 2; } voll += 256; if (voll < ring.length) continue; let q = 0; for (const v of ring) q += v * v; const hz = Math.sqrt(q / ring.length) > 0.004 ? yin(ring, sr2, 1024, tauMin, tauMax) : null, j = Spieler.jetzt(); if (j && !j.vor) gehoert.push([j.p - 0.06 / ((j.F.u(j.q + 0.25) - j.F.u(j.q)) || 0.1), hz ? 69 + 12 * Math.log2(hz / 440) - j.F.transpo : null]); } };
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
  Spieler.halt(); Spieler.schleife = null; Spieler.start = 0; song = s; f = null; if (s.echt && s.takte?.length && !s.aufSchlag) { Geruest.aufSchlag(s.takte); delete s.teile; s.aufSchlag = 1; speichereSong(s); } if (!s.zeiten?.length && s.takte?.length) s.zeiten = Array.from({ length: s.takte.length * 4 + 1 }, (_, i) => i * 60 / s.bpm); if (Spuren_.id !== s.id) Spuren_.leere();
  $('#b-titel').textContent = s.titel; if (s.takte.length) arrangiere(); $('#blatt').scrollTop = 0; zeige('s-song'); aufgefrischt(); zeigeStil(false);
  if (s.mix && !s.demo && Hoeren.song !== s && !Spuren_.da) holeSpuren(s);
}
async function holeSpuren(s) {
  if (!Hoeren.song) Hoeren.zeige('holt die Spuren', null); const x = await Ablage.holeSpuren(s.id); if (song !== s) return; if (!Hoeren.song) Hoeren.zeige('', null);
  if (x && s.takte.length) { Spuren_.setze(s.id, x); aufgefrischt(); if (!s.laut && !Hoeren.song) Promise.all(x.map((y) => y.alles())).then((y) => Hoeren.noten(s, y)).then(() => { speichereSong(s); Hoeren.zeige('', null); if (song === s) aufgefrischt(); }).catch((e) => { console.warn(e); Hoeren.zeige('', null); });
    // Texte aus älteren Fassungen kennen nur Zeilenzeiten: die Wörter einmal nachmessen, dann stehen die Akkorde über der richtigen Silbe
    else if (!Hoeren.song && s.textAus === 'modell' && s.text?.length && !s.wortZeit && !s.text.some((z) => z.w)) { s.wortZeit = 1; Hoeren.song = s; x[3].alles().then((y) => Hoeren.text(s, y)).finally(() => { Hoeren.song = null; Hoeren.zeige('', null); }); } }
  else if (!Hoeren.song) Hoeren.lauf(s);
}
function aufgefrischt() { if (song.takte.length) { if (Spieler.laeuft) Spieler.neu(); else arrangiere(); } zeichneArbeit(); zeichneStile(); zeichneBlatt(); zeichnePult(); }

function zeichneArbeit() {
  if (!song) return; const h = Hoeren, dran = h.status && (!h.song || h.song === song), x = !dran && !!h.fehler && h.fehler.id === song.id; $('#arbeit').hidden = !dran && !x; $('#ar-text').textContent = dran ? h.status + (h.anteil !== null && h.anteil !== undefined ? ` · ${Math.round(h.anteil * 100)} %` : ' …') : x ? h.fehler.text : ''; $('#ar-balken').style.width = dran ? Math.round((h.anteil || 0) * 100) + '%' : '0'; $('#ar-nochmal').hidden = !x || !song.mix;
}
function zeichneStile() {
  // Die Reihe: das Original, dann alle Stile nach Fächern. Der Knopf davor zeigt sie als Übersicht.
  const l = $('#stile'), knopf = (id) => { const b = el('button', '', Arrangeur.STILE[id].name); b.dataset.stil = id; b.onclick = () => waehleStil(id); return b; };
  if (!l.children.length) { l.append(knopf('original')); for (const [g, name] of Arrangeur.GRUPPEN) { l.append(el('span', 'etikett', name)); for (const id in Arrangeur.STILE) if (id !== 'original' && Arrangeur.STILE[id].gruppe === g) l.append(knopf(id)); } $('#alle-stile').onclick = oeffneStile; }
  for (const b of l.querySelectorAll('[data-stil]')) { b.classList.toggle('an', b.dataset.stil === stilVon(song)); b.disabled = !song.takte.length; } zeichneVariationen(); $('#alle-stile').disabled = !song.takte.length;
}
/* Fünf Variationen: Sie klappen in der Stilreihe direkt hinter dem gewählten Stil auf. So brauchen sie keinen eigenen Platz und die Bühne bleibt, wo sie ist */
const varianteVon = () => Variationen.zahl(fassung().variante);
function variationsKnoepfe(id, danach) { return Variationen.namen(id).map((name, i) => { const b = el('button', '', name); b.dataset.variante = i + 1; b.setAttribute('aria-label', `Variation ${i + 1}: ${name}`); b.onclick = () => { waehleVariation(i + 1); danach?.(); }; return b; }); }
function markiereVariation(l) { for (const b of l.querySelectorAll('[data-variante]')) { const an = +b.dataset.variante === varianteVon(); b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); } }
function zeichneVariationen() {
  const l = $('#stile'), id = stilVon(song), da = l.querySelector('.nuancen'), zeigen = song.takte.length && Variationen.hat(id);
  if (da?.dataset.fuer !== id || !zeigen) { da?.remove(); if (zeigen) { const n = el('span', 'nuancen'); n.dataset.fuer = id; n.setAttribute('role', 'group'); n.setAttribute('aria-label', 'Variationen von ' + Arrangeur.STILE[id].name); n.append(...variationsKnoepfe(id)); l.querySelector(`[data-stil=${id}]`).after(n); } }
  markiereVariation(l);
}
function waehleVariation(n) { aendere({ variante: n > 1 ? n : undefined }); zeichneVariationen(); zeigeStil(); }
// Den gewählten Stil samt seinen Variationen ins Bild holen, die gewählte Variation zuerst
function zeigeStil(sanft = true) {
  const l = $('#stile'), b = l.querySelector('[data-stil].an'); if (!b) return;
  const wo = (e) => { const r = e.getBoundingClientRect(), a = r.left - l.getBoundingClientRect().left + l.scrollLeft; return [a, a + r.width]; }, n = l.querySelector('.nuancen'), v = n?.querySelector('.an'), breit = l.clientWidth; let x = l.scrollLeft;
  if (wo(b)[0] < x || wo(n || b)[1] > x + breit) x = wo(b)[0] - 4; if (v && wo(v)[1] > x + breit - 24) x = wo(v)[1] - breit + 24;
  if (Math.abs(x - l.scrollLeft) > 1) l.scrollTo({ left: x, behavior: sanft ? 'smooth' : 'auto' });
}
// Alle Stile auf einen Blick. Die Lade bleibt offen, damit man sich durchhören kann.
function oeffneStile() {
  oeffneLade((i) => {
    ladeKopf(i, 'Stil'); const alle = [], zeige = () => { const id = stilVon(song); alle.forEach((b) => b.classList.toggle('an', b.dataset.wahl === id)); if (nuancen.dataset.fuer !== id) { nuancen.dataset.fuer = id; nuancen.replaceChildren(...(Variationen.hat(id) ? variationsKnoepfe(id, zeige) : [el('span', 'leise', 'Das Original hat keine, die anderen Stile je fünf.')])); } markiereVariation(nuancen); }, knopf = (id) => { const b = el('button', '', Arrangeur.STILE[id].name); b.dataset.wahl = id; b.onclick = () => { waehleStil(id); zeige(); }; alle.push(b); return b; };
    const oben = gruppe(i, ''), w = el('button', '', 'Überrasch mich'); w.onclick = () => { const l = Object.keys(Arrangeur.STILE).filter((x) => x !== 'original' && x !== stilVon(song)); waehleStil(l[Math.floor(Math.random() * l.length)]); zeige(); alle.find((b) => b.classList.contains('an'))?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; oben.append(knopf('original'), w); const nuancen = gruppe(i, 'Variation', 'auswahl nuancenwahl');
    for (const [g, name] of Arrangeur.GRUPPEN) { const a = gruppe(i, name); for (const id in Arrangeur.STILE) if (id !== 'original' && Arrangeur.STILE[id].gruppe === g) a.append(knopf(id)); } zeige();
  });
}
function waehleStil(id) { song.stil = id; speichere(); zeichneStile(); if (Spieler.laeuft) Spieler.neu(); else arrangiere(); zeichnePult(); zeichneBlatt(); zeigeStil(); }
function aendere(w) { Object.assign(fassung(), w); speichere(); if (Spieler.laeuft) Spieler.neu(); else arrangiere(); zeichnePult(); }

/* ---------- Pult ---------- */
function bauePult() {
  for (const z of ZUEGE) {
    const d = el('div', 'zug'), o = el('div', 'oben'), i = el('button', 'instr'), w = el('div', 'dreier'); o.append(el('b', '', z.name), i); i.onclick = () => waehleInstrument(z);
    for (const [q, t] of [['original', 'Original'], ['band', 'Band'], ['aus', 'Aus']]) { const b = el('button', '', t); b.dataset.q = q; b.setAttribute('aria-label', `${z.name}: ${t}`); b.onclick = () => { fassung().quelle = { ...(fassung().quelle || {}), [z.id]: q }; speichere(); if (Spieler.laeuft) Spieler.schalte(); zeichnePult(); }; w.append(b); }
    const r = Regler.baue({ name: z.name, bei: (x, fertig) => { const l = { ...(fassung().laut || {}) }; if (x === Regler.NORMAL) delete l[z.id]; else l[z.id] = x; if (Object.keys(l).length) fassung().laut = l; else delete fassung().laut; if (Spieler.laeuft) Spieler.misch(); zeichneProzent(z); if (fertig) speichere(); } }), p = el('small', 'prozent'); o.firstChild.append(p);
    d.append(o, w, r.el); z.el = { d, i, w, r, p }; $('#zuege').append(d);
  }
}
const zeichneProzent = (z) => { const x = Regler.wert(fassung().laut?.[z.id]); z.el.p.textContent = x === Regler.NORMAL ? '' : x + ' %'; };
const instrName = (spur, id) => (Klaenge.INSTRUMENTE[spur].find(([x]) => x === String(id)) || [0, id])[1];
function zeichnePult() {
  const da = !!song.takte.length && f; for (const b of document.querySelectorAll('#pult button')) b.disabled = !da; if (!da) { $('#b-bpm').textContent = $('#b-tonart').textContent = '–'; $('#t-wert').textContent = $('#k-wert').textContent = '–'; $('#spielen').innerHTML = SYMBOL.spielen; for (const z of ZUEGE) z.el.i.textContent = '–'; return; }
  const F = ziel(), wartet = Spieler.kommt && Spieler.kommt !== Spieler.L.f, neu = (k) => !!wartet && F[k] !== Spieler.L.f[k];
  for (const b of $('#stile').querySelectorAll('button')) b.classList.toggle('rechnet', b.dataset.stil ? neu('stil') && b.dataset.stil === F.stil : (neu('stil') || neu('variante')) && +b.dataset.variante === F.variante); $('#t-wert').classList.toggle('rechnet', neu('tempo')); $('#k-wert').classList.toggle('rechnet', neu('transpo')); $('#taktart').classList.toggle('rechnet', neu('art') && !neu('stil'));
  for (const z of ZUEGE) {
    const q = quelleVon(z.id, F), og = geht(z.id, F), rechnet = q === 'original' && (nurMix() ? !Spieler.ganz(F) || !Spuren_.hole('mix', F, false) : !Spuren_.hole(z.stem, F, false)); z.el.i.textContent = instrName(z.id, F.instr[z.id]); z.el.i.style.visibility = q === 'band' ? '' : 'hidden';
    z.el.r.setze(F.w.laut?.[z.id], q === 'original' && nurMix() ? 'Geht, sobald die Spuren getrennt sind' : ''); z.el.d.classList.toggle('stumm', q === 'aus'); zeichneProzent(z);
    for (const b of z.el.w.children) { b.classList.toggle('an', b.dataset.q === q); if (b.dataset.q === 'original') { b.disabled = !og; b.classList.toggle('rechnet', rechnet); b.title = og ? '' : F.wechsel && z.id !== 'melodie' ? 'In einer anderen Taktart geht nur die Stimme mit' : song.demo ? 'Das Übungslied hat keine Aufnahme' : hatSpuren() ? 'In dieser Aufnahme nicht zu hören' : 'Kommt, sobald die Spuren getrennt sind'; } }
  }
  $('#t-wert').textContent = Math.round(bpmJetzt()) + ' BPM'; $('#k-wert').textContent = Blatt.tonartName(song.tonart, F.transpo).replace('-', ' ') || '–'; $('#b-bpm').textContent = Math.round(bpmJetzt()); $('#b-tonart').textContent = Blatt.tonartName(song.tonart, F.transpo); $('#b-takt').textContent = F.art + '/4';
  $('#taktart').textContent = F.art + '/4'; $('#taktart').classList.toggle('an', F.wechsel); zeigeStand();
}
function zeigeStand() { const an = Spieler.laeuft; $('#spielen').innerHTML = an ? SYMBOL.stopp : SYMBOL.spielen; $('#spielen').setAttribute('aria-label', an ? 'Stopp' : 'Spielen'); $('#b-lampe').classList.toggle('an', an); $('#blatt').classList.toggle('laeuft', an); $('#schleife').classList.toggle('an', !!Spieler.schleife); for (const k of document.querySelectorAll('.teilkopf button')) k.classList.toggle('an', !!Spieler.schleife && +k.dataset.von === Spieler.schleife.von); if (!an) mitlaufen(true); }
let wartet = false;
async function spielen(p) { if (!f || wartet) return; if (Spieler.laeuft && p === undefined) { Spieler.halt(); if (Vorsingen.an) Vorsingen.fertig(); } else { if (p !== undefined) Spieler.start = p; audio(); if (!Spieler.laeuft) { wartet = true; $('#spielen').classList.add('wartet'); for (const t = performance.now(); !Spieler.bereit(f) && performance.now() - t < 8000;) await new Promise((ok) => setTimeout(ok, 40)); wartet = false; $('#spielen').classList.remove('wartet'); if (ansicht !== 's-song') return; } Spieler.los(Spieler.start, p === undefined || !Spieler.laeuft ? Spieler.einzaehlen : false); } zeigeStand(); }
function schleife(t) { Spieler.schleife = Spieler.schleife && (!t || Spieler.schleife.von === t.von) ? null : { von: t.von, bis: t.bis }; if (Spieler.schleife) Spieler.start = t.von * 16; if (Spieler.laeuft) Spieler.kommt ||= Spieler.L.f; zeigeStand(); }
const teilBei = (p) => song.teile.find((t) => p < t.bis * 16) || song.teile[song.teile.length - 1];

/* ---------- Blatt ---------- */
let zeilen = [], zJetzt = -1, gerollt = -1, stelle = '';
const buehne = { a: null, p: 0 };   // der Akkord, der gerade auf der Bühne steht
function akkordKnopf(c) { const b = el('button', 'ak', Blatt.name(c.a, song.tonart, f.transpo)); b.dataset.p = c.p; b.onclick = (e) => { e.stopPropagation(); richte(c.p, b); }; return b; }
function zeichneBlatt() {
  const box = $('#blatt'), oben = box.scrollTop; box.replaceChildren(); zeilen = []; zJetzt = gerollt = -1; stelle = '';
  if (!song.takte.length) { box.append(el('p', 'leise', Hoeren.song === song ? 'Gleich steht hier das Akkordblatt.' : 'Hier gibt es noch nichts zu sehen.')); $('#jetzt').hidden = true; return; } $('#jetzt').hidden = false;
  for (const t of Blatt.aufbau(song)) {
    const d = el('div', 'teil'), k = el('div', 'teilkopf'), s = el('button', '', '↻ Schleife'); s.dataset.von = t.von; s.onclick = () => schleife(t); k.append(el('b', '', t.name), el('span', '', `Takt ${t.von + 1}–${t.bis}`), s); d.append(k);
    for (const z of t.zeilen) {
      const b = el('div', 'bz'), akk = [], worte = []; let felder = null; b.onclick = () => spielen(z.von >> 4 << 4);
      if (z.takte) { const r = el('div', 'reihe' + (z.takte.some((x) => x.w.length > 2) ? ' eng' : '')); felder = z.takte.map((x) => { const c = el('div'), u = el('u'); for (const w of x.w) { const a = akkordKnopf(w); akk.push({ e: a, p: w.p }); c.append(a); } c.append(u); c.onclick = (e) => { e.stopPropagation(); spielen(x.p); }; r.append(c); return { u, p: x.p, bis: x.bis }; }); b.append(r); }
      else { const tz = el('div', 'tz'), nw = z.x.split(/\s+/).filter(Boolean).length, zeiten = z.w && z.w.length === nw ? z.w : null; let i = 0; const stueck = (c, txt) => { const x = el('span', 'sb'); if (c) { const a = akkordKnopf(c); akk.push({ e: a, p: c.p }); x.append(a); } else x.append(el('span', 'ak kein', '')); const t = el('span', ''); if (zeiten) for (const m of (txt || ' ').match(/\s+|\S+\s*/g)) { const v = el('i', '', m); if (m.trim()) worte.push({ e: v, p: zeiten[worte.length] }); t.append(v); } else t.textContent = txt || ' '; x.append(t); tz.append(x); }; if (!z.akk.length || z.akk[0].i > 0) stueck(null, z.x.slice(0, z.akk[0]?.i ?? z.x.length)); z.akk.forEach((c, n) => { i = z.akk[n + 1]?.i ?? z.x.length; stueck(c, z.x.slice(c.i, i)); }); b.append(tz); }
      d.append(b); zeilen.push({ e: b, von: z.von, bis: z.gilt, akk, felder, worte });
    }
    box.append(d);
  }
  box.append(el('div', 'ende')); box.scrollTop = oben; zeigeStand();
}
/* ---------- Die Bühne: eine feste Stelle zum Hinschauen ----------
   Oben groß der Akkord von jetzt, rechts der nächste mit Countdown. Darunter läuft die Bahn durch eine feste rote Nadel:
   Ein Block ist ein Akkord, seine Breite ist seine Dauer, die Striche sind Schläge. Trifft eine Kante die Nadel, wird gewechselt. */
const GRIFFARTEN = [['gitarre', 'Gitarre'], ['ukulele', 'Ukulele'], ['klavier', 'Klavier'], ['toene', 'Töne'], ['aus', 'Aus']];
let griffArt = lade('griffbild', 'gitarre');
// Welche Lage du für einen Akkord greifst, gemerkt je Instrument und klingendem Akkord. Gilt in allen Songs
const griffWahl = lade('griffwahl', {});
const griffSchluessel = (a, tr) => [griffArt === 'toene' ? 'klavier' : griffArt, mod12(a.r + tr), a.q || (a.m ? 'm' : '')].join('|');
const lagen = (a, tr) => Blatt.lagenVon(griffArt, a, tr);
const lageJetzt = (a, tr) => { const l = lagen(a, tr), w = griffWahl[griffSchluessel(a, tr)]; return l.find((g) => g.join() === w) || l[0]; };
const akkordGross = (ziel_, a, tr) => { const t = Blatt.name(a, song.tonart, tr), m = /^([A-H][♯♭]?m?(?!aj))(.*)$/.exec(t) || [0, t, '']; if (ziel_.dataset.t === t) return; ziel_.dataset.t = t; ziel_.replaceChildren(m[1], el('small', '', m[2])); };
// Lange Namen (A♯m7♭5) kleiner, damit nichts ineinanderläuft
const passe = (e) => { const platz = e.parentElement.clientWidth; e.style.fontSize = ''; const b = e.getBoundingClientRect().width; if (platz && b > platz) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * platz / b + 'px'; };
const Bahn = {
  key: null, bloecke: [], breite: 0, je: 60, lang: 0,
  baue() {
    const b = $('#bahn'), [qa, qe] = Spieler.grenzen(f), s = Spieler.schleife, kopien = s ? [-1, 0, 1] : [0], band = $('#band'), teile = []; this.lang = s ? qe - qa : 0; this.breite = b.clientWidth; this.je = Math.max(26, Math.min(76, this.breite / (this.breite > 700 ? 15 : 10))) / Math.max(1, f.mal); this.bloecke = [];
    for (const k of kopien) {
      const ab = k * this.lang, fern = (q) => s && k && (k < 0 ? q < qe - 12 * f.mal : q > qa + 12 * f.mal);
      for (const h of f.harmonie) { const v = Math.max(h.q, qa), e = Math.min(h.bis, qe); if (e - v < 0.01 || fern(k < 0 ? e : v)) continue; const x = el('div', 'bl' + (h.a ? '' : ' still')); x.style.left = (v + ab) * this.je + 'px'; x.style.width = (e - v) * this.je - 3 + 'px'; x.append(el('b', '', Blatt.name(h.a, song.tonart, f.transpo))); this.bloecke.push({ e: x, q: v + ab, bis: e + ab, a: h.a }); teile.push(x); }
      for (const t of f.takte) for (let i = 0; i < t.l - 0.01; i++) { const q = t.q + i; if (q < qa - 0.01 || q >= qe - 0.01 || fern(q)) continue; const x = el('i', i ? '' : 'eins'); x.style.left = (q + ab) * this.je - 2 + 'px'; teile.push(x); }
    }
    this.bloecke.sort((x, y) => x.q - y.q); band.replaceChildren(...teile); this.i = -1;
  },
  // q: Stelle in Vierteln der Fassung, beim Einzählen noch vor dem Anfang
  zeige(q, hier, laeuft) {
    const s = Spieler.schleife, key = [f.seit, s && s.von, s && s.bis, $('#bahn').clientWidth, Blatt.o.international].join(); if (key !== this.key) { this.key = key; this.baue(); }
    $('#band').style.transform = `translate3d(${(-q * this.je).toFixed(2)}px,0,0)`; const B = this.bloecke; if (!B.length) return; let i = 0; while (i + 1 < B.length && B[i + 1].q <= hier + 0.02) i++;
    if (i !== this.i) { B[this.i]?.e.classList.remove('an'); B[i].e.classList.add('an'); this.i = i; } const n = B[i + 1]; return { a: B[i].a, n, i, rest: n ? n.q - hier : 0 };
  },
};
new ResizeObserver(() => { gerollt = -1; if (ansicht === 's-song') mitlaufen(true); }).observe($('#bahn'));
// Läuft mit: Bühne, Zeile, Wörter, Takt-Balken
function mitlaufen(still) {
  if (ansicht !== 's-song' || !f || !zeilen.length) return; const j = Spieler.jetzt(), p = j ? j.p : Spieler.start; let k = zeilen.findIndex((z) => p < z.bis); if (k < 0) k = zeilen.length - 1; const z = zeilen[k];
  if (k !== zJetzt) { const v = zeilen[zJetzt]; v?.e.classList.remove('jetzt'); for (const x of v?.felder || []) x.u.style.width = 0; for (const x of v?.akk || []) x.e.classList.remove('an'); for (const x of v?.worte || []) x.e.classList.remove('war'); z.e.classList.add('jetzt'); zJetzt = k; }
  if (!j) gerollt = -1; else if (gerollt !== k) { gerollt = k; rolle(z.e); }
  if (z.felder) for (const x of z.felder) x.u.style.width = (100 * Math.max(0, Math.min(1, (p - x.p) / (x.bis - x.p)))).toFixed(1) + '%';
  for (const w of z.worte) w.e.classList.toggle('war', !!j && !j.vor && p >= w.p + 1);
  let an = null; for (const a of z.akk) if (a.p <= p + 0.3) an = a; for (const a of z.akk) a.e.classList.toggle('an', a === an);
  const q = j ? j.q : f.plan.qVon(p), B = Bahn.zeige(q - (j?.vor || 0), q, !!j); if (!B) return; const tr = f.transpo;
  let t = 0; while (t + 1 < f.takte.length && f.takte[t + 1].q <= q + 0.01) t++; const schlag = !j ? -1 : j.vor ? f.art - Math.ceil(j.vor - 0.01) : Math.floor(q - f.takte[t].q + 0.01), rest = B.n ? Math.max(1, Math.ceil(B.rest - 0.02)) : 0, neu = [B.i, schlag, rest, tr, griffArt, f.seit, Blatt.o.international, !!j?.vor].join();
  buehne.a = B.a; buehne.p = an ? an.p : p;
  if (neu === stelle && !still) return; const akkNeu = !stelle || stelle.split(',')[0] !== String(B.i) || still; stelle = neu;
  akkordGross($('#j-akkord'), B.a, tr); $('#j-danach').style.visibility = B.n ? '' : 'hidden'; if (B.n) akkordGross($('#j-naechster'), B.n.a, tr); const bald = !!j && !j.vor && rest <= f.art * Math.max(1, f.mal); $('#j-in').textContent = !B.n ? '' : bald ? rest : ''; $('#j-danach').classList.toggle('bald', bald); $('#j-danach').classList.toggle('gleich', bald && rest <= Math.max(1, f.mal));
  const pk = $('#j-punkte'); if (pk.children.length !== f.art) pk.replaceChildren(...Array.from({ length: f.art }, (_, i) => el('i', i ? '' : 'eins'))); [...pk.children].forEach((x, i) => x.classList.toggle('an', i === schlag));
  if (akkNeu) { passe($('#j-akkord')); passe($('#j-naechster')); $('#j-griff').innerHTML = griffArt === 'aus' ? '<span class="etikett">Griffe</span>' : griffbild(B.a, tr); $('#j-griff2').innerHTML = griffArt === 'aus' || !B.n ? '' : griffbild(B.n.a, tr); }
}
// Die laufende Zeile steht immer an derselben Stelle direkt unter der Bühne, auch am Anfang und am Ende des Songs
function rolle(e) { const box = $('#blatt'), oben = parseFloat(getComputedStyle(box).fontSize) * 1.8; box.scrollTo({ top: e.offsetTop - oben, behavior: 'smooth' }); }
// Das Griffbild zu einem Akkord. Unter jeder Saite und auf jeder Taste steht ihr Ton, der Grundton ist weiß
function griffbild(a, tr, g = a && lageJetzt(a, tr)) {
  if (!a) return ''; const ton = (m) => Blatt.buchstabe(a, mod12(m), song.tonart, tr), grund = mod12(a.r + tr), text = (x, y, gr, farbe, t, mehr = '') => `<text x="${x}" y="${y}" font-size="${gr}" fill="${farbe}" text-anchor="middle" font-family="system-ui" ${mehr}>${t}</text>`;
  if (griffArt === 'toene') return `<svg class="toene" viewBox="0 0 ${g.length * 31 + 1} 34">${g.map((m, i) => { const an = mod12(m) === grund, t = ton(m); return `<rect x="${i * 31 + 1}" y="2" width="29" height="30" rx="7" fill="${an ? '#f5f5f3' : '#191919'}" stroke="${an ? '#f5f5f3' : '#6a6a67'}"/>` + text(i * 31 + 15.5, 23.5, t.length > 1 ? 16 : 19, an ? '#070707' : '#f5f5f3', t, 'font-weight="800"'); }).join('')}</svg>`;
  if (griffArt === 'klavier') {
    const T = new Set(g), w = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23], s = [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5], [13, 7], [15, 8], [18, 10], [20, 11], [22, 12]];
    return `<svg viewBox="0 0 142 62">${w.map((m, i) => `<rect x="${i * 10 + 1}" y="1" width="9.4" height="60" rx="1.5" fill="${T.has(m) ? '#ff3b30' : '#e9e9e6'}"/>` + (T.has(m) ? text(i * 10 + 5.7, 56, ton(m).length > 1 ? 6.5 : 8.5, '#fff', ton(m), 'font-weight="800"') : '')).join('')}${s.map(([m, i]) => `<rect x="${i * 10 + 7.6}" y="1" width="6.4" height="37" rx="1.2" fill="${T.has(m) ? '#ff3b30' : '#111'}"/>` + (T.has(m) ? text(i * 10 + 10.8, 34, 5.2, '#fff', ton(m), 'font-weight="800"') : '')).join('')}</svg>`;
  }
  const leer = Blatt.LEER[griffArt], n = leer.length, je = n > 4 ? 9 : 11, x0 = 9, x1 = x0 + (n - 1) * je, hoch = Math.max(...g), ab = hoch <= 4 ? 1 : Math.min(...g.filter((x) => x > 0)); let x = `<svg viewBox="-8 0 ${x1 + 15} 79">`;
  for (let i = 0; i < n; i++) x += `<path d="M${x0 + i * je} 12V67" stroke="#8b8b88" stroke-width="1"/>`; for (let i = 0; i <= 5; i++) x += `<path d="M${x0 - 0.5} ${12 + i * 11}H${x1 + 0.5}" stroke="#8b8b88" stroke-width="${i === 0 && ab === 1 ? 3 : 1}"/>`; if (ab > 1) x += text(ab > 9 ? -2.6 : -0.5, 20.8, ab > 9 ? 8.5 : 9, '#f5f5f3', ab);
  g.forEach((b, i) => { const X = x0 + i * je; x += b < 0 ? text(X, 8, 9, '#8b8b88', '×') : (b === 0 ? `<circle cx="${X}" cy="5.6" r="2.6" stroke="#f5f5f3" fill="none"/>` : `<circle cx="${X}" cy="${12 + (b - ab + 0.5) * 11}" r="3.9" fill="#f5f5f3"/>`) + text(X, 77.2, ton(leer[i] + b).length > 1 ? (n > 4 ? 6.8 : 7.8) : 9, mod12(leer[i] + b) === grund ? '#f5f5f3' : '#a5a5a1', ton(leer[i] + b), `font-weight="${mod12(leer[i] + b) === grund ? 900 : 600}"`); }); return x + '</svg>';
}
// Alle Lagen eines Akkords zum Antippen, in der Lade
function lagenReihe(i, a, tr, neu) {
  if (!a || griffArt === 'aus') return; const g = gruppe(i, griffArt === 'toene' || griffArt === 'klavier' ? 'Umkehrungen' : 'Lagen', 'auswahl lagen'), da = lageJetzt(a, tr);
  lagen(a, tr).forEach((l, n) => { const b = el('button', l === da ? 'an' : ''); b.setAttribute('aria-label', `Lage ${n + 1}: ${l.map((x) => (x < 0 ? 'x' : x)).join(' ')}`); b.innerHTML = griffbild(a, tr, l); b.onclick = () => { if (n) griffWahl[griffSchluessel(a, tr)] = l.join(); else delete griffWahl[griffSchluessel(a, tr)]; sichere('griffwahl', griffWahl); mitlaufen(true); vorspiel(a, tr, l); neu(); }; g.append(b); });
}
function setzeGriffArt(id) { griffArt = id; sichere('griffbild', id); mitlaufen(true); }
const artReihe = (i, neu) => { const g = gruppe(i, 'Anzeige'); for (const [id, n] of GRIFFARTEN) { const b = el('button', griffArt === id ? 'an' : '', n); b.onclick = () => { setzeGriffArt(id); neu(); }; g.append(b); } };
// Griffe zum Akkord, der gerade auf der Bühne steht
function oeffneGriffe(a = buehne.a, p = buehne.p) { const tr = f.transpo, bau = () => oeffneLade((i) => { ladeKopf(i, a ? `${Blatt.name(a, song.tonart, tr)} · ${Blatt.toene(a, song.tonart, tr).join(' ')}` : 'Griffe'); artReihe(i, bau); lagenReihe(i, a, tr, bau); if (a) { const w = gruppe(i, ''), b = el('button', '', 'Akkord variieren'); b.onclick = () => richte(p, $(`.ak[data-p="${p}"]`)); w.append(b); } }); bau(); }
// Einen Akkord kurz anschlagen, solange der Song steht. Läuft er, hört man ihn dort
let vorspielPult = null;
async function vorspiel(a, tr, l) {
  if (!a || Spieler.laeuft) return; const c = audio(); await Klaenge.bereite(f.instr, f.dazu); if (Spieler.laeuft) return; vorspielPult?.frei(); const P = vorspielPult = Klaenge.pult(c, meister); P.instr = f.instr;
  const m = Blatt.klang(griffArt, l || Blatt.umkehrungen(a, tr)[0], !l); P.spiele({ s: 'tasten', m: m[0], mit: m.slice(1), v: 0.75 }, c.currentTime + 0.03, 1.4); setTimeout(() => { if (vorspielPult === P) { P.frei(); vorspielPult = null; } }, 3500);
}

/* ---------- Laden von unten ---------- */
function oeffneLade(bau) { const i = $('#lade-innen'); i.replaceChildren(); bau(i); $('#lade').hidden = false; i.querySelector('button.an, button.haupt, button')?.focus({ preventScroll: true }); }
function schliesseLade() { if ($('#lade').hidden) return false; $('#lade').hidden = true; document.querySelectorAll('.ak.offen').forEach((x) => x.classList.remove('offen')); return true; }
const ladeKopf = (i, titel) => { const k = el('div', 'kopf'), z = el('button', 'rund', '×'); z.setAttribute('aria-label', 'Schließen'); z.onclick = schliesseLade; k.append(el('h2', '', titel), z); i.append(k); };
const gruppe = (i, name, klasse = 'auswahl') => { const g = el('div', 'gruppe'), a = el('div', klasse); if (name) g.append(el('span', 'etikett', name)); g.append(a); i.append(g); return a; };
function waehleInstrument(z) { oeffneLade((i) => { ladeKopf(i, z.name + ' der Band'); const alle = []; for (const [fach, ids] of Klaenge.FAECHER[z.id]) { const a = gruppe(i, fach); for (const id of ids) { const b = el('button', String(ziel().instr[z.id]) === id ? 'an' : '', instrName(z.id, id)); b.onclick = () => { aendere({ instr: { ...(fassung().instr || {}), [z.id]: id } }); alle.forEach((x) => x.classList.toggle('an', x === b)); }; alle.push(b); a.append(b); } } }); }

// Akkord richten: Vorschläge aus dem Gehör, sonst Grundton und Art. Wirkt hier, in allen gleichen Teilen oder überall, wo derselbe Akkord steht
let umfang = 'hier';
function richte(p, knopf) {
  const t = p >> 4, s = p & 15, tk = song.takte[t], i = Geruest.akkordIndex(tk, s), alt = tk.c[i], teil = teilBei(p), gleiche = song.teile.filter((x) => x.k === teil.k && x.name === teil.name); if (umfang === 'teil' && gleiche.length < 2) umfang = 'hier';
  document.querySelectorAll('.ak.offen').forEach((x) => x.classList.remove('offen')); knopf?.classList.add('offen'); let jetzt = alt; const tr = f.transpo;
  let war = null;   // der falsche Akkord, den es vielleicht noch öfter gibt
  const setze = (a, von) => {
    const vorher = von || jetzt, alle = von || umfang === 'alle', stellen_ = []; song.gerichtet = true;
    if (alle) song.takte.forEach((x, ti) => x.c.forEach((c, ci) => { if (Geruest.gleich(c, vorher)) stellen_.push([ti, ci]); })); else for (const x of umfang === 'teil' ? gleiche : [teil]) { const ti = x.von + t - teil.von, z = song.takte[ti]; if (z && ti < x.bis) stellen_.push([ti, Geruest.akkordIndex(z, s)]); }
    for (const [ti, ci] of stellen_) { const z = song.takte[ti]; z.c[ci] = a && { ...a }; if (z.w) z.w[ci] = ''; } war = alle || Geruest.gleich(vorher, a) ? null : war || vorher; jetzt = a; delete song.teile; speichere(); if (Spieler.laeuft) Spieler.neu(); else arrangiere(); const oben = $('#blatt').scrollTop; zeichneBlatt(); $('#blatt').scrollTop = oben; $(`.ak[data-p="${p}"]`)?.classList.add('offen'); if (stellen_.length > 1) melde(`An ${stellen_.length} Stellen geändert.`); vorspiel(a, tr); bau();
  };
  const bau = () => { const variationen = Blatt.variationen(jetzt, song.tonart); oeffneLade((l) => {
    ladeKopf(l, `Takt ${t + 1}: ${Blatt.name(jetzt, song.tonart, tr)}`); const v = gruppe(l, 'Klingt auch möglich', 'auswahl vorschlag'), liste = [...((tk.a && tk.a[i]) || [])]; if (alt && !liste.some((x) => Geruest.gleich(x, alt))) liste.unshift(alt);
    for (const a of liste.slice(0, 4)) { const b = el('button', Geruest.gleich(a, jetzt) ? 'an' : '', Blatt.name(a, song.tonart, tr)); b.onclick = () => setze(a); v.append(b); }
    const rest = war ? song.takte.reduce((n, x) => n + x.c.filter((c) => Geruest.gleich(c, war)).length, 0) : 0;
    if (rest) { const b = el('button', 'haupt', `Auch die anderen ${rest} ${Blatt.name(war, song.tonart, tr)} ändern`); b.onclick = () => setze(jetzt, war); v.append(b); }
    if (jetzt) { const w = gruppe(l, 'Variationen', 'auswahl variation'); for (const a of variationen) { const b = el('button', Geruest.gleich(a, jetzt) ? 'an' : ''); b.append(el('b', '', Blatt.name(a, song.tonart, tr)), el('span', '', Blatt.toene(a, song.tonart, tr).join(' '))); b.onclick = () => setze(a); w.append(b); } lagenReihe(l, jetzt, tr, bau); }
    const g = gruppe(l, 'Grundton'); for (let r = 0; r < 12; r++) { const b = el('button', jetzt && mod12(jetzt.r + tr) === r ? 'an' : '', Blatt.grundName({ r: mod12(r - tr), m: 0 }, song.tonart, tr)); b.onclick = () => setze({ ...(jetzt || { m: 0 }), r: mod12(r - tr) }); g.append(b); }
    const q = gruppe(l, 'Art'); for (const [name, m, k] of [['Dur', 0], ['Moll', 1], ['7', 0, '7'], ['m7', 1, 'min7'], ['maj7', 0, 'maj7'], ['sus4', 0, 'sus4'], ['sus2', 0, 'sus2'], ['dim', 1, 'dim'], ['Pause', null]]) { const b = el('button', m === null ? (jetzt ? '' : 'an') : jetzt && !!jetzt.m === !!m && (jetzt.q || '') === (k || '') ? 'an' : '', name); b.onclick = () => setze(m === null ? null : { r: (jetzt || alt || { r: 0 }).r, m, ...(k ? { q: k } : {}) }); q.append(b); }
    const u = gruppe(l, 'Gilt für'); for (const [id, name] of [['hier', 'nur hier'], ...(gleiche.length > 1 ? [['teil', `alle ${gleiche.length} Teile ${teil.name}`]] : []), ['alle', `jedes ${Blatt.name(jetzt, song.tonart, tr)}`]]) { const b = el('button', umfang === id ? 'an' : '', name); b.onclick = () => { umfang = id; bau(); }; u.append(b); }
    const w = gruppe(l, ''); const h = el('button', '', '▶ Ab hier'); h.onclick = () => spielen(t * 16); w.append(h); if (s % 16 === 0 || true) { const n = el('button', '', 'Wechsel in der Taktmitte'); const mitte = song.art === 3 ? 8 : 8; n.hidden = Geruest.lagen(tk).includes(mitte); n.onclick = () => { const k = Geruest.akkordIndex(tk, mitte) + 1; tk.p = Geruest.lagen(tk).slice(); tk.c.splice(k, 0, tk.c[k - 1] && { ...tk.c[k - 1], m: tk.c[k - 1].m ? 0 : 1, q: undefined }); tk.p.splice(k, 0, mitte); tk.a?.splice(k, 0, [...(tk.a[k - 1] || [])]); tk.w?.splice(k, 0, ''); song.gerichtet = true; speichere(); arrangiere(); zeichneBlatt(); richte(t * 16 + mitte, $(`.ak[data-p="${t * 16 + mitte}"]`)); }; w.append(n); if (i > 0) { const x = el('button', '', 'Wechsel entfernen'); x.onclick = () => { tk.p = Geruest.lagen(tk).slice(); for (const k of ['c', 'p', 'a', 'w']) tk[k]?.splice(i, 1); song.gerichtet = true; speichere(); if (Spieler.laeuft) Spieler.neu(); else arrangiere(); zeichneBlatt(); schliesseLade(); }; w.append(x); } }
  }); }; bau();
}
async function gibDatei(inhalt, endung, typ) {
  const d = new File([inhalt], (song.titel || 'song').replace(/[^\p{L}\p{N}\- ]+/gu, '').trim() + endung, { type: typ }); try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [d] })) return await navigator.share({ files: [d], title: d.name }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = el('a'); a.href = URL.createObjectURL(d); a.download = d.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function mehr() {
  oeffneLade((i) => {
    ladeKopf(i, 'Mehr'); if (!song.demo) { const b = el('button', 'haupt', 'Songkarte'); b.onclick = oeffneSongkarte; const g = gruppe(i, 'Song verschicken oder aufs Handy mitnehmen'); g.append(b); } const knopf = (g, name, tu, an) => { const b = el('button', an ? 'an' : '', name); b.onclick = tu; g.append(b); return b; }, um = (art, text) => () => { if (Hoeren.song === song) return melde('Erst fertig hören lassen.'); Spieler.halt(); Spieler.schleife = null; Spieler.start = 0; if (!Geruest.umlegen(song, art)) return melde('Dafür ist der Song zu kurz.'); song.gerichtet = true; speichere(); Spuren_.schluessel = ''; aufgefrischt(); melde(text); };
    const a = gruppe(i, 'Üben'); knopf(a, 'Einzählen', () => { Spieler.einzaehlen = !Spieler.einzaehlen; sichere('einzaehlen', Spieler.einzaehlen); mehr(); }, Spieler.einzaehlen); knopf(a, 'Klick', () => { Spieler.klick = !Spieler.klick; sichere('klick', Spieler.klick); mehr(); }, Spieler.klick); artReihe(i, mehr);
    const t = gruppe(i, 'Songtext und Melodie'); knopf(t, 'Songtext', oeffneText); if (song.text) { knopf(t, 'Text früher', () => schiebeText(-2)); knopf(t, 'Text später', () => schiebeText(2)); } knopf(t, 'Melodie einsingen', () => { schliesseLade(); Vorsingen.start(); });
    const r = gruppe(i, 'Takt richten, wenn er falsch gehört wurde'); knopf(r, 'Eins einen Schlag später', um('eins', 'Die Eins liegt jetzt einen Schlag später.')); knopf(r, 'Doppelt so schnell zählen', um('doppelt', 'Zählt jetzt doppelt so schnell.')); knopf(r, 'Halb so schnell zählen', um('halb', 'Zählt jetzt halb so schnell.')); knopf(r, `Song ist im ${song.art === 3 ? 4 : 3}/4-Takt`, um('taktart', 'Takte neu eingeteilt.'));
    const e = gruppe(i, 'Mitnehmen'); knopf(e, 'MIDI dieser Fassung', () => gibDatei(Blatt.midi(ziel(), ziel().tempo), ` ${[ziel().name, ziel().variation].filter(Boolean).join(' ')}.mid`, 'audio/midi')); knopf(e, 'Akkordblatt (ChordPro)', () => gibDatei(Blatt.chordpro(song, fassung().transpo), '.cho', 'text/plain'));
    const s = gruppe(i, 'Song'); knopf(s, 'Fassung zurücksetzen', () => { delete song.fass?.[stilVon(song)]; speichere(); schliesseLade(); aufgefrischt(); }); if (!song.demo) { knopf(s, 'Umbenennen', () => { const x = el('input'); x.type = 'text'; x.value = song.titel; const ok = () => { song.titel = x.value.trim() || song.titel; $('#b-titel').textContent = song.titel; speichere(); schliesseLade(); }; x.onkeydown = (k) => { if (k.key === 'Enter') ok(); }; const o = knopf(s, 'Übernehmen', ok); o.before(x); x.focus(); }); if (song.mix) knopf(s, 'Neu hören', () => { schliesseLade(); Spieler.halt(); if (Hoeren.song) return melde('Ein Song wird gerade noch gehört.'); song.takte = []; delete song.gerichtet; Spuren_.leere(); f = null; aufgefrischt(); Hoeren.lauf(song); }); }
  });
}
function schiebeText(d) { for (const z of song.text) { z.p = Math.max(0, z.p + d); if (z.w) z.w = z.w.map((p) => Math.max(0, p + d)); } speichere(); zeichneBlatt(); }

/* ---------- Songtext ---------- */
function oeffneText() { Spieler.halt(); $('#x-frage').value = Liedtext.frage(song); $('#x-feld').value = song.text ? song.text.map((z) => z.x).join('\n') : ''; $('#x-treffer').replaceChildren(); $('#x-info').textContent = song.textQuelle ? 'Jetzt: ' + song.textQuelle.replace(/^lrclib: /, '') : ''; $('#x-weg').hidden = !song.text; zeige('s-text'); }
function nimmText(roh, quelle, dauer) { const e = Liedtext.setze(song, roh, quelle, dauer); if (e.fehler) return melde(e.fehler); speichere(); zeige('s-song'); aufgefrischt(); melde(e.info + '.'); if (hatSpuren() && !Hoeren.song) { const s = song; Hoeren.song = s; Spuren_.da[3].alles().then((x) => Hoeren.text(s, x)).finally(() => { Hoeren.song = null; Hoeren.zeige('', null); }); } }
$('#x-such').onsubmit = async (e) => {
  e.preventDefault(); const frage = $('#x-frage').value.trim(), l = $('#x-treffer'); if (!frage) return; l.replaceChildren(); $('#x-info').textContent = 'Suche …'; let t; try { t = await Liedtext.suche(frage, song.dauer); } catch { $('#x-info').textContent = 'Die Suche ist gerade nicht erreichbar. Einfügen geht trotzdem.'; return; }
  $('#x-info').textContent = t.length ? 'Liedtexte von lrclib.net, den passenden antippen.' : 'Nichts gefunden. Anders schreiben oder Text einfügen.'; for (const x of t) { const z = el('div', 'song'), a = el('button'); a.append(el('span', '', `${x.artistName} – ${x.trackName}`), el('span', '', `${Math.floor(x.duration / 60)}:${String(Math.round(x.duration % 60)).padStart(2, '0')} · ${x.syncedLyrics ? 'mit Zeiten' : 'nur Text'}`)); a.onclick = () => nimmText(x.syncedLyrics || x.plainLyrics, `lrclib: ${x.artistName} – ${x.trackName}`, x.duration); z.append(a); l.append(z); }
};
$('#x-ok').onclick = () => { const roh = $('#x-feld').value; if (song.text && roh.trim() === song.text.map((z) => z.x).join('\n').trim()) return zeige('s-song'); nimmText(roh, 'eingefügt'); };
$('#x-weg').onclick = () => { for (const k of ['text', 'textQuelle', 'textRoh', 'textAus']) delete song[k]; speichere(); zeige('s-song'); aufgefrischt(); };
$('#x-zurueck').onclick = () => zeige('s-song');

/* ---------- Knöpfe ---------- */
$('#neu').onclick = zeigeNeu; $('#n-zurueck').onclick = zeigeStart; $('#link-form').onsubmit = (e) => { e.preventDefault(); ladeVideo(); }; $('#link').onpaste = () => setTimeout(() => videoId($('#link').value) && ladeVideo());
$('#datei-knopf').onclick = () => $('#datei').click(); $('#karte-knopf').onclick = () => $('#karte').click(); $('#karte').onchange = (e) => { nimmDatei(e.target.files[0]); e.target.value = ''; }; $('#datei').onchange = (e) => { nimmDatei(e.target.files[0]); e.target.value = ''; }; $('#los').onclick = () => Mitschnitt.start('tab'); $('#mikro').onclick = () => Mitschnitt.start('mikro'); $('#fertig').onclick = () => Mitschnitt.fertig();
$('#namen').onclick = () => { Blatt.o.international = !Blatt.o.international; sichere('international', Blatt.o.international); zeigeStart(); };
for (const d of Demo.liste) { const s = d(), b = el('button', '', s.titel.replace(/ \(.*/, '')); b.onclick = () => oeffne(d()); $('#demos').append(b); }
for (const typ of ['dragover', 'dragleave', 'drop']) addEventListener(typ, (e) => { e.preventDefault(); document.body.classList.toggle('abgelegt', typ === 'dragover'); if (typ === 'drop' && e.dataTransfer.files[0] && !Mitschnitt.an) nimmDatei(e.dataTransfer.files[0]); });
$('#b-zurueck').onclick = zeigeStart; $('#spielen').onclick = () => spielen(); $('#ar-nochmal').onclick = () => { Hoeren.fehler = null; Hoeren.lauf(song); };
const tempo = (d) => aendere({ tempo: Math.round(Math.max(0.5, Math.min(1.5, d ? fassung().tempo + d : 1)) * 100) / 100 }), tonart = (d) => { const t = d ? fassung().transpo + d : 0; aendere({ transpo: t > 6 ? t - 12 : t < -6 ? t + 12 : t }); zeichneBlatt(); };
$('#t-runter').onclick = () => tempo(-0.05); $('#t-hoch').onclick = () => tempo(0.05); $('#t-wert').onclick = () => tempo(0); $('#k-runter').onclick = () => tonart(-1); $('#k-hoch').onclick = () => tonart(1); $('#k-wert').onclick = () => tonart(0);
$('#taktart').onclick = () => { aendere({ art: ziel().art === 3 ? 4 : 3 }); melde(ziel().wechsel ? `Jetzt im ${ziel().art}/4-Takt, ${quelleVon('melodie') === 'original' ? 'die Stimme' : 'die Melodie'} wandert mit.` : 'Wieder im eigenen Takt.'); }; $('#schleife').onclick = () => schleife(teilBei(Spieler.jetzt()?.p ?? Spieler.start)); $('#mehr-knopf').onclick = mehr;
addEventListener('resize', () => { if (song && ansicht === 's-song') zeigeStil(false); });
$('#mischen').onclick = () => { const an = $('#pult').classList.toggle('mischt'); $('#mischen').classList.toggle('an', an); $('#mischen').setAttribute('aria-pressed', an); };
$('#j-griff').onclick = () => oeffneGriffe();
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
function fokussierbar() { const s = $('#lade').hidden ? document.getElementById(ansicht) : $('#lade'); return [...s.querySelectorAll('button, input, textarea, [role=slider]')].filter((e) => !e.disabled && e.tabIndex >= 0 && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden'); }
function springe(dx, dy) {
  if (dx && document.activeElement?.schiebe) return document.activeElement.schiebe(dx);   // auf einem Regler stellt links/rechts die Lautstärke
  const alle = fokussierbar(), hier = document.activeElement; if (!alle.includes(hier)) { alle[0]?.focus(); return; } const a = hier.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, wert = Infinity;
  const blatt = $('#blatt'), imBlatt = blatt.contains(hier), F = blatt.getBoundingClientRect();   // aus dem Pult heraus zählen nur sichtbare Zeilen
  for (const e of alle) { if (e === hier) continue; const b = e.getBoundingClientRect(); if (!imBlatt && blatt.contains(e) && (b.top < F.top - 2 || b.bottom > F.bottom + 2)) continue; const bx = b.left + b.width / 2, by = b.top + b.height / 2, vor = dx ? (bx - ax) * dx : (by - ay) * dy, quer = dx ? Math.abs(by - ay) : Math.abs(bx - ax); if (vor <= 4) continue; const w = vor + quer * 2.5; if (w < wert) { wert = w; best = e; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else if (imBlatt && dx) $('#spielen').focus({ preventScroll: true });   // vom Zeilenende zurück ans Pult
}
function zurueck() { if (schliesseLade()) return; if (ansicht === 's-menue') menueZu(); else if (ansicht === 's-text') zeige('s-song'); else menueAuf(); }
function taste(n) { if (n === 'A') return document.activeElement?.normal ? document.activeElement.normal() : document.activeElement?.click?.(); if (n === 'B') return zurueck(); if (n === 'START') return ansicht === 's-menue' ? menueZu() : menueAuf(); if (ansicht !== 's-song' || !f) return; ({ X: () => spielen(), Y: () => $('#schleife').click(), L: () => tempo(-0.05), R: () => tempo(0.05), LT: () => tonart(-1), RT: () => tonart(1) })[n]?.(); }
addEventListener('keydown', (e) => {
  const feld = /^(INPUT|TEXTAREA)$/.test(e.target.tagName); if (feld) { if (e.key === 'Escape') zurueck(); else if (e.target.tagName === 'INPUT' && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); springe(0, e.key === 'ArrowUp' ? -1 : 1); } return; }
  const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (r) { e.preventDefault(); return springe(...r); }
  if (e.key === 'Enter' && e.target.normal) return e.target.normal();
  if (e.key === ' ' && ansicht === 's-song') { e.preventDefault(); return spielen(); } if (e.key === 'Escape' && !e.shiftKey) return $('#lade').hidden ? taste('START') : schliesseLade(); if (e.key === 'Backspace') zurueck(); if (e.key === 'p') taste('X'); if (e.key === 'l') taste('Y');
});
const vorher = {}; let wiederholung = 0;
function pads(dt) {
  const pad = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected); if (!pad) return; const g = (i) => !!pad.buttons[i]?.pressed, K = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'L', 5: 'R', 6: 'LT', 7: 'RT', 9: 'START' }; for (const i in K) { const x = g(+i); if (x && !vorher[i]) taste(K[i]); vorher[i] = x; }
  const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0, dx = g(14) || sx < -0.5 ? -1 : g(15) || sx > 0.5 ? 1 : 0, dy = g(12) || sy < -0.5 ? -1 : g(13) || sy > 0.5 ? 1 : 0, r = `${dx},${dy}`; if (r === '0,0') { vorher.r = r; return; } if (r !== vorher.r) { wiederholung = 0.35; springe(dx, dx ? 0 : dy); } else if ((wiederholung -= dt) <= 0) { wiederholung = 0.12; springe(dx, dx ? 0 : dy); } vorher.r = r;
}
let letzte = performance.now();
function bild(jetzt) {
  const dt = Math.min(0.1, (jetzt - letzte) / 1000); letzte = bildzeit = jetzt; pads(dt); if (Spieler.laeuft) { Spieler.plane(); const j = Spieler.jetzt(); if (j && j.F !== f) { const vorher = f; f = j.F; uebernommen(vorher); } mitlaufen(); }
  if (Mitschnitt.an) { const s = Math.floor(Mitschnitt.zeit()); $('#a-zeit').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#pegel i').style.width = Math.min(100, Mitschnitt.spitze * 110) + '%'; $('#a-info').textContent = !Mitschnitt.laeuft ? 'wartet auf das Video' : Mitschnitt.spitze < 0.003 ? 'hört nichts' : 'schneidet mit'; }
  bildzeit = 0; requestAnimationFrame(bild);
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

if (ADRESSE.has('bild')) kartenbild(); else { bauePult(); if (ADRESSE.has('test')) oeffne(Demo.liste[1]()); else zeigeStart(); requestAnimationFrame(bild); Ablage.raeumeAuf(); setTimeout(() => Klaenge.Klang.lade().catch(() => {}), 400); }
// Für den Prüfstand
window.Probenraum = { Spieler, Hoeren, Spuren_, oeffne, ausDatei, nimmDatei, oeffneSongkarte, waehleStil, waehleVariation, aendere, get song() { return song; }, get f() { return f; }, get songs() { return songs; } };
