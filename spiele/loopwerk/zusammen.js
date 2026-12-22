/* Loopwerk: zusammen in einer Runde. Platz 0 (Gastgeber) spielt den Ton und gibt den Takt vor. Alle sehen und ändern denselben Song,
   jedes Gerät kann mitspielen oder aufnehmen. Der Ton neuer Loops reist in Stücken zu allen. */
'use strict';
const zuText = (b) => { const u = new Uint8Array(b.buffer, b.byteOffset, b.byteLength); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const vonText = (t) => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Int16Array(u.buffer, 0, u.length >> 1); };
const Zusammen = {
  HP: { l: false }, teile: new Map(), rollen: {}, letzte: 0, da: !GAST,   // HP: wo der Gastgeber gerade ist
  /* Ton verschicken: über Funk reichen 32 kHz */
  async schickeTon(id, platz) {
    if (!this.mehrere()) return;   // allein gibt es niemanden, der ihn braucht
    let q = QUELLE.get(id); if (!q) return; if (q.sr > DSP.SR) { const w = (x) => zuInt(DSP.resample(zuKomma(x), q.sr, DSP.SR)); q = { sr: DSP.SR, l: w(q.l), r: q.r ? w(q.r) : null }; }
    const I = (x) => (x instanceof Int16Array ? x : zuInt(x)), t = zuText(I(q.l)) + (q.r ? '|' + zuText(I(q.r)) : ''), N = 12000, n = Math.ceil(t.length / N);
    for (let i = 0; i < n; i++) { const d = { t: 'q', id, i, n, sr: q.sr, d: t.slice(i * N, (i + 1) * N) }; platz === undefined ? runde.sende(d) : runde.sende(d, platz); if (i % 12 === 11) await new Promise((ok) => setTimeout(ok, 15)); }
  },
  stand(platz) { runde.sende({ t: 'stand', S }, platz); (async () => { for (const l of tonLoops()) await this.schickeTon(l.id, platz); for (const id in S.instrumente) await this.schickeTon(id, platz); })(); this.lage(true); },
  lage(sofort) {
    if (!NETZ || GAST) return; const t = performance.now(); if (!sofort && t - this.letzte < 220) return; this.letzte = t; const p = Spieler.jetzt(), d = { t: 'pos', l: !!p && !p.vor, w: !!p?.vor, m: Spieler.modus, h: hier, ...(p ? { j: p.j, b: p.b, im: Math.round(p.im * 1e4) / 1e4, n: p.x.n, id: p.x.id } : {}) }; sofort ? runde.sende(d) : runde.funke(d);
  },
  st: () => 60 / S.bpm * S.art,
  lief() { return this.HP.l && performance.now() - this.HP.at < 3000; },
  // Stelle des Gastgebers in „vor“ Sekunden: { b, im, n, id, j }
  pos(vor = 0) { const H = this.HP; if (!this.lief()) return null; const x = H.im + ((performance.now() - H.at) / 1000 + vor) / this.st(), k = Math.floor(x); return { b: H.m === 'song' ? H.b + k : (H.b + k) % H.n, im: x - k, n: H.n, id: H.id, j: H.j }; },
  naechsteEins(frueh) { const p = this.pos(0), st = this.st(); let k = 1, w = (1 - p.im) * st; while (w < frueh) { w += st; k++; } return { t: ac.currentTime + w, x: { b: (p.b + k) % p.n, n: p.n, id: p.id } }; },
  // Gast mit „Ton auch hier“: der eigene Spieler läuft mit und rückt nach, wenn er zu weit weg ist
  folge() {
    if (!einst.tonHier) return; const H = this.HP; if (!H.l) { if (Spieler.laeuft) Spieler.halt(); return; } if (Spieler.wartet || Aufnahme.an) return; const start = () => { this.nach = performance.now(); Spieler.los({ mit: (v) => { const p = this.pos(v); return p && (H.m === 'song' ? { b: S.folge.slice(0, p.j).reduce((a, id) => a + S.teile[id].takte, 0) + p.b, im: p.im } : p); } }); };
    if (!Spieler.laeuft) return start(); const p = Spieler.jetzt(), q = this.pos(0); if (!q || Spieler.kommt) return; const weg = p.x.id !== q.id ? 9 : Math.abs(((p.b + p.im - q.b - q.im + 1.5 * q.n) % q.n) - q.n / 2) * this.st(); if (weg > 0.09 && performance.now() - (this.nach || 0) > 2500) start();
  },
  sag(d) { runde.sende(d, 0); },
  rolle(r) { if (!NETZ) return; if (r) this.rollen[runde.ich] = r; else delete this.rollen[runde.ich]; runde.sende({ t: 'rolle', r: r || null }); zeichneBald(); },
  mehrere: () => NETZ && runde.spieler.length > 1,
  leute() { return this.mehrere() ? runde.spieler.map((p) => ({ p, name: (runde.namen || {})[p] || (p ? 'Platz ' + (p + 1) : 'Gastgeber'), rolle: this.rollen[p] })) : []; },
};
runde.beiDaten = (d, von) => {
  if (!d || typeof d !== 'object') return; const Z = Zusammen;
  if (d.t === 'set' && Array.isArray(d.p)) { setzePfad(d.p.map(String), d.v); if (d.p[0] === 'loops' && d.p.length === 2 && d.v) delete S.loops[d.p[1]]?.hoert; geaendert(); }
  else if (d.t === 'stand' && (GAST || Z.da)) { S = heile(d.S); if (GAST && !Z.da) { Z.da = true; melde('Du bist dabei. Tippe auf „Spielen“ oder nimm etwas auf.', 5000); } geaendert(); }
  else if (d.t === 'hallo' && !GAST) Z.stand(von);
  else if (d.t === 'q') { let e = Z.teile.get(d.id); if (!e) Z.teile.set(d.id, (e = { x: [], da: 0 })); if (e.x[d.i] === undefined) { e.x[d.i] = d.d; e.da++; } if (e.da === d.n) { Z.teile.delete(d.id); const [l, r] = e.x.join('').split('|'), q = { sr: +d.sr || DSP.SR, l: vonText(l), r: r ? vonText(r) : null }; QUELLE.set(d.id, q); if (!GAST) DB.leg('quellen', d.id, q).catch(() => {}); FERTIG.delete(d.id); geaendert(); } }
  else if (d.t === 'pos' && GAST) { const war = Z.HP; Z.HP = { ...d, at: performance.now() }; if (d.m !== Spieler.modus || d.h !== hier || war.l !== d.l) { Spieler.modus = d.m; hier = klemme(d.h, 0, S.folge.length - 1); zeichneBald(); } Z.folge(); }
  else if (d.t === 'tr' && !GAST) { if (d.a === 'um') Buehne.play(); else if (d.a === 'teil') Buehne.teil(+d.i || 0); else if (d.a === 'song') Buehne.song(); }
  else if (d.t === 'ton' && !GAST) { const key = 'g' + von + ':' + d.k; if (!ac) return; d.an ? Stimmen.spiele(key, String(d.klang), +d.m, klemme(+d.v || 0.8, 0, 1), d.d || null) : Stimmen.aus(key); }
  else if (d.t === 'rolle') { if (d.r) Z.rollen[von] = String(d.r).slice(0, 20); else delete Z.rollen[von]; zeichneBald(); }
};
runde.beiSpielern = () => zeichneBald();
if (GAST) { const frag = () => { if (Zusammen.da) return; runde.sende({ t: 'hallo' }, 0); setTimeout(frag, 2500); }; setTimeout(frag, 200); }
setInterval(() => Spieler.laeuft && Zusammen.lage(), 230);
