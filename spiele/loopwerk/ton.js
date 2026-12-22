/* Loopwerk: der Ton. Aus dem Projekt wird eine Fassung (Band + fertig gerechnete Loops, alles in Sekunden).
   Ändert sich etwas, wird die nächste Fassung nebenher gebaut und übernimmt genau auf der nächsten Eins. */
'use strict';
const SR = 44100, VOR = 0.012, NAHT = 0.008;   // jeder fertige Loop hat etwas Vorlauf und Nachlauf, damit Wiederholungen ohne Lücke ineinander gehen
let ac = null, meister = null;
function audio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); meister = Klaenge.meister(ac); if (STUMM) meister.aus.gain.value = 0; }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  iphoneWach(); return ac;
}
// iPhone: ein stummes, laufendes <audio> schaltet die Seite auf Wiedergabe, sonst schluckt der Stummschalter die Musik
let wach = null;
function iphoneWach() {
  if (wach || !/iP(hone|ad|od)/.test(navigator.userAgent)) return;
  try { const b = new AudioBuffer({ length: 4000, sampleRate: 8000, numberOfChannels: 1 }); wach = document.createElement('audio'); wach.src = URL.createObjectURL(DSP.wav(b)); wach.loop = true; wach.setAttribute('playsinline', ''); wach.volume = 0.01; wach.play()?.catch(() => { wach = null; }); } catch { wach = null; }
}

/* ---------- Rechnen im Hintergrund ---------- */
const Rechner = {
  a: null, nr: 0, offen: new Map(),
  tu(tu, daten, weg = []) {
    if (!this.a) { this.a = new Worker('rechner.js'); this.a.onmessage = ({ data: d }) => { const x = this.offen.get(d.id); this.offen.delete(d.id); if (x) d.fehler ? x.nein(new Error(d.fehler)) : x.ok(d); }; this.a.onerror = (e) => { for (const x of this.offen.values()) x.nein(new Error(e.message || 'Rechner')); this.offen.clear(); this.a = null; }; }
    return new Promise((ok, nein) => { const id = ++this.nr; this.offen.set(id, { ok, nein }); this.a.postMessage({ ...daten, tu, id }, weg); });
  },
};
const dehne = (d) => new Promise((ok, nein) => { const a = new Worker('dehnen.js'); a.onmessage = (e) => { a.terminate(); ok(e.data); }; a.onerror = (e) => { a.terminate(); nein(new Error(e.message)); }; a.postMessage(d); });
const mono = (l, r) => { if (!r || r === l) return l; const m = new Float32Array(l.length); for (let i = 0; i < m.length; i++) m[i] = (l[i] + r[i]) / 2; return m; };
// Wie laut sind die Stellen, an denen etwas klingt? Danach bekommen alle Loops dieselbe Grundlautstärke
function klangpegel(l, r = l, sr = SR) {
  const H = Math.round(sr / 10), w = []; for (let a = 0; a + H <= l.length; a += H) { let q = 0; for (let i = a; i < a + H; i += 3) q += (l[i] * l[i] + r[i] * r[i]) / 2; w.push(Math.sqrt(q / (H / 3))); }
  w.sort((x, y) => y - x); const oben = w[Math.floor(w.length * 0.05)] || 0, an = w.filter((x) => x > 0.25 * oben); return Math.sqrt(an.reduce((s, x) => s + x * x, 0) / (an.length || 1));
}

/* ---------- Ein Loop, fertig fürs Projekt ---------- */
const sekSchlag = (P = S) => 60 / P.bpm;
const halbVon = (l) => (l.trommel || l.klang === 'drums' ? 0 : (l.tonart && S.tonart ? DSP.abstand(zuAlt(l.tonart), zuAlt(S.tonart)) : 0) + (l.halb || 0));
const trommelnVon = () => (S.instr.drums || (S.stil && Arrangeur.STILE[S.stil].instr.drums) || 'akustik');
const FERTIG = new Map();   // Loop → [{ k, buf, welle }], die letzten zwei: der klingende und der kommende
const RECHNET = new Map();
function schluessel(l) {
  const x = [sekSchlag(), l.n, halbVon(l), l.q || 0, l.qs ?? 1]; if (l.art === 'ton' && !l.als) x.push(l.schl[0], l.schl[l.schl.length - 1], l.autotune || 0, l.autotune ? S.tonart : 0, l.trommel, l.versatz || 0);
  else { const n = l.noten || []; x.push(l.als || l.klang, n.length, n.reduce((a, b) => a * 31 % 1e9 + b[0] * 7 + b[1] * 3 + b[2] + b[3], 7)); if (l.klang === 'drums') x.push(trommelnVon()); } return JSON.stringify(x);
}
const fertig = (l) => FERTIG.get(l.id)?.find((x) => x.k === schluessel(l));
// Stößt das Rechnen an und sagt, ob der Loop schon da ist (auch „geht nicht“ zählt als da, sonst wartet die Band ewig)
function loopDa(l) {
  if (fertig(l)) return true; const k = schluessel(l), kk = l.id + k; if (l.art === 'ton' && !QUELLE.has(l.id)) return true;
  if (!RECHNET.has(kk)) RECHNET.set(kk, (l.art === 'ton' && !l.als ? rechneTon(l) : rechneNoten(l)).then((buf) => {
    const alt = (FERTIG.get(l.id) || []).filter((x) => x.k !== k).slice(-1); FERTIG.set(l.id, [...alt, { k, buf, welle: huellkurve(buf, l.n) }]); RECHNET.delete(kk); zeichneBald(); Spieler.plane();
  }).catch((e) => { console.warn('Loop', l.name, e); FERTIG.set(l.id, [...(FERTIG.get(l.id) || []).slice(-1), { k, buf: null, welle: null }]); RECHNET.delete(kk); }));
  return false;
}
const rechnetNoch = (l) => { const v = l.id; for (const k of RECHNET.keys()) if (k.startsWith(v)) return true; return false; };
function huellkurve(buf, n) {
  const N = Math.min(720, Math.round(n * 24)), d = buf.getChannelData(0), a = Math.round(VOR * SR), st = (d.length - 2 * a) / N, w = new Float32Array(N); let hoch = 0;
  for (let i = 0; i < N; i++) { let m = 0; for (let j = Math.floor(a + i * st); j < a + (i + 1) * st; j += 6) m = Math.max(m, Math.abs(d[j])); w[i] = m; hoch = Math.max(hoch, m); } if (hoch) for (let i = 0; i < N; i++) w[i] /= hoch; return w;
}
async function rechneTon(l) {
  const q = QUELLE.get(l.id), sb = sekSchlag(), n = l.n, ht = halbVon(l), z = l.schl.map((t) => t - (l.versatz || 0) / 1000), lang = n * sb;
  let L = zuKomma(q.l), R = q.r ? zuKomma(q.r) : L; if (q.sr !== SR) { const h = await Rechner.tu('hoch', { l: L, r: q.r ? R : null, sr: q.sr }); L = h.l; R = h.r; }
  // Ausschnitt mit einer Viertelsekunde Rand
  const rand = 0.25, a = z[0] - rand, len = Math.round((z[n] - z[0] + 2 * rand) * SR), schnitt = (x) => { const y = new Float32Array(len), o = Math.round(a * SR); for (let i = Math.max(0, -o); i < len && o + i < x.length; i++) y[i] = x[o + i]; return y; };
  const einkanal = L === R; L = schnitt(L); R = einkanal ? L : schnitt(R);
  if (l.autotune) { L = R = (await Rechner.tu('autotune', { x: mono(L, R), sr: SR, tonart: zuAlt(l.tonart || S.tonart), staerke: l.autotune })).y; }
  let karte = [[0, 0], ...z.slice(0, n + 1).map((t, i) => [t - a, rand + i * sb]), [z[n] - a + rand, rand + lang + rand]];
  if (l.q) {   // Im Takt: jeder Einsatz wandert auf die nächste Rasterlinie, dazwischen wird gedehnt
    const { t } = await Rechner.tu('einsaetze', { x: mono(L, R), sr: SR }), feld = l.q / 4 * sb, wo = (x) => { let i = 0; while (i < karte.length - 2 && karte[i + 1][0] <= x) i++; const [x0, y0] = karte[i], [x1, y1] = karte[i + 1]; return y0 + (x - x0) * (y1 - y0) / (x1 - x0); }, neu = [karte[0], karte[1]];
    for (const x of t) { const y = wo(x), s = rand + Math.round((y - rand) / feld) * feld, ziel = y + (s - y) * (l.qs ?? 1), vor = neu[neu.length - 1]; if (y < rand + 0.03 || x - 0.004 - vor[0] < 0.045 || ziel - vor[1] < 0.045 || ziel > rand + lang - 0.045) continue; neu.push([x - 0.004, ziel - 0.004]); }
    karte = [...neu, karte[n + 1], karte[n + 2]].filter((p, i, A) => !i || (p[0] - A[i - 1][0] > 0.02 && p[1] - A[i - 1][1] > 0.02));
  }
  if (ht || karte.some(([x, y]) => Math.abs(x - y) > 0.0015)) {
    let e = await dehne({ id: 0, l: L, r: R, halbtoene: ht, art: l.trommel ? 'wsola' : 'pv', karte }); L = e.l; R = e.r;
  }
  const N = Math.round((lang + 2 * VOR) * SR), o = Math.round((rand - VOR) * SR), buf = new AudioBuffer({ numberOfChannels: 2, length: N, sampleRate: SR }), g = l.pegel || 1;
  [L, R].forEach((x, c) => { const d = buf.getChannelData(c); for (let i = 0; i < N; i++) d[i] = (x[o + i] || 0) * g; }); return buf;
}
const KIT = { kick: 'kick', snare: 'snare', hat: 'hat', openhat: 'offen', becken: 'becken', tom: 'tomh' };
const instrVon = (klang) => { const [s, i] = String(klang).split('/'); return { drums: trommelnVon(), bass: 'bassfinger', tasten: 'klavier', melodie: 'floete', ...(i ? { [s]: i } : {}) }; };
function spieleKlang(ctx, pult, klang, midi, t, d, v) {
  if (klang === 'drums') { const id = KLANG.SCHLAG[midi]?.id; if (!id) return; if (KIT[id]) { pult.instr = instrVon('drums'); return pult.spiele({ s: 'drums', i: KIT[id], v }, t, d); } return KLANG.spiele(ctx, pult.zug.drums.ein, id, t, v * 0.8); }
  const eigen = S.instrumente[klang]; if (eigen) { const q = QUELLE.get(klang); if (!q) return; const b = new AudioBuffer({ length: q.l.length, sampleRate: q.sr }); b.copyToChannel(zuKomma(q.l), 0); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = 2 ** ((midi - (eigen.grund ?? 60)) / 12); g.gain.setValueAtTime(v * 0.6, t); g.gain.setTargetAtTime(0, t + d, 0.05); s.connect(g).connect(pult.zug.melodie.ein); s.start(t); s.stop(t + d + 0.4); return; }
  const [s] = klang.split('/'); pult.instr = instrVon(klang); pult.spiele({ s, m: midi, v }, t, d);
}
const gerastet = (s, l) => { const q = l.q || 0; return q ? s + (Math.round(s / q) * q - s) * (l.qs ?? 1) : s; };
async function rechneNoten(l) {
  const klang = l.als || l.klang, sb = sekSchlag(), lang = l.n * sb, s16 = sb / 4, L16 = l.n * 4, ht = halbVon(l); await Klaenge.bereite(instrVon(klang));
  // Zwei Runden rechnen und die zweite nehmen: So klingt der Schluss in den Anfang hinein
  const vorlauf = lang + 0.05, ctx = new OfflineAudioContext(2, Math.ceil((vorlauf + lang + 0.1) * SR), SR), pult = Klaenge.pult(ctx, ctx.destination);
  for (const runde_ of [0, 1, 2]) for (const [s, d, m, v] of l.noten) { const p = ((gerastet(s, l) % L16) + L16) % L16, t = 0.05 + runde_ * lang + p * s16; if (t < vorlauf + lang + 0.05) spieleKlang(ctx, pult, klang, klang === 'drums' ? m : m + ht, t, Math.max(0.06, d * s16 * 0.97), v ?? 0.85); }
  const x = await ctx.startRendering(), N = Math.round((lang + 2 * VOR) * SR), o = Math.round((vorlauf - VOR) * SR), buf = new AudioBuffer({ numberOfChannels: 2, length: N, sampleRate: SR });
  for (const c of [0, 1]) buf.getChannelData(c).set(x.getChannelData(c).subarray(o, o + N)); return buf;
}

/* ---------- Harmonie: wonach sich die Band richtet ---------- */
const runden = (l, art = S.art) => Math.ceil(l.n / art - 1e-6) * art;   // so viele Schläge, bis der Loop wieder anfängt
function fuehrer(t) {
  const alle = loopListe().filter((l) => l.akk?.some(Boolean)); if (S.akkAus) return null;
  return (S.fuehrt && alle.find((l) => l.id === S.fuehrt)) || alle.find((l) => t.loops[l.id]) || alle[0] || null;
}
const akkPlus = (a, h) => (a ? { ...a, r: mod12(a.r + h) } : null);
function akkordeVon(t) {   // je Schlag des Teils ein Akkord
  const n = t.takte * S.art, l = fuehrer(t), T = S.tonart || { r: 0, moll: false };
  if (l) { const P = runden(l), h = halbVon(l) - (l.halb || 0), aus = []; let letzter = l.akk.find(Boolean); for (let b = 0; b < n; b++) { const a = l.akk[(((b - (l.ph || 0)) % P) + P) % P]; if (a) letzter = a; aus.push(akkPlus(letzter, h)); } return aus; }
  const f = FOLGEN[S.akk % FOLGEN.length][T.moll ? 2 : 1]; return Array.from({ length: n }, (_, b) => { const [r, m] = f[Math.floor(b / S.art) % f.length]; return { r: mod12(T.r + r), m: !!m }; });
}
const gleichAkk = (a, b) => Geruest.gleich(a, b);
function geruest(teile) {
  const takte = [], T = []; for (const t of teile) {
    const a = akkordeVon(t); T.push({ von: takte.length, bis: takte.length + t.takte, art: { intro: 'Intro', ende: 'Ende' }[t.art] || (t.art === 'bridge' ? 'Instrumental' : 'Teil'), stark: t.art === 'refrain' });
    for (let k = 0; k < t.takte; k++) { const c = [], p = []; for (let b = 0; b < S.art; b++) { const x = a[k * S.art + b]; if (!b || !gleichAkk(x, c[c.length - 1])) { c.push(x); p.push(b * 4); } } takte.push({ c, p, ...(S.art === 3 ? { n: 12 } : {}) }); }
  }
  const sb = sekSchlag(); return { takte, art: S.art, bpm: S.bpm, tonart: S.tonart || { r: 0, moll: false }, teile: T, mel: [], zeiten: S.art === 4 ? Array.from({ length: takte.length * 4 + 1 }, (_, i) => i * sb) : takte.flatMap((_, t) => [0, 1, 2, 3].map((b) => (t * 3 + Math.min(b, 3)) * sb)).concat(takte.length * 3 * sb) };
}

/* ---------- Fassung ---------- */
const fassungsText = (modus, i) => JSON.stringify([modus, modus === 'song' ? S.folge : S.folge[i], modus === 'song' ? S.folge.map((id) => S.teile[id]) : S.teile[S.folge[i]], S.bpm, S.art, S.tonart, S.stil, S.instr, S.akk, S.fuehrt, S.akkAus, loopListe().map((l) => [l.id, l.ph, l.halb, l.akk, schluessel(l)])]);
function baueFassung(modus = Spieler.modus, i = hier) {
  const k = fassungsText(modus, i), sb = sekSchlag(), st = sb * S.art, teile = modus === 'song' ? S.folge.map((id) => S.teile[id]) : [0, 1, 2].map(() => S.teile[S.folge[i]]), F = { k, modus, i, sb, st, art: S.art, takte: [], ev: [], tn: [], instr: {}, dazu: [], pumpt: 0, seit: performance.now(), klang: true, loops: new Set() };
  teile.forEach((t, j) => { for (let b = 0; b < t.takte; b++) F.takte.push({ id: t.id, j: modus === 'song' ? j : i, b, n: t.takte }); }); F.n = F.takte.length; [F.a, F.e] = modus === 'song' ? [0, F.n] : [teile[0].takte, teile[0].takte * 2];
  const wach_ = teile.some((t) => t.band.drums || t.band.bass || t.band.tasten);
  if (S.stil && wach_) {
    const song = geruest(teile), stil = Arrangeur.STILE[S.stil], mal = Arrangeur.plan(song, stil, { art: S.art }).mal, B = Arrangeur.baue(song, { stil: S.stil, art: S.art, bpm: S.bpm * mal, instr: S.instr }), sq = 60 / (S.bpm * mal);
    for (const e of B.ev) { const t = e.q * sq, x = F.takte[klemme(Math.floor((t + 0.03) / st), 0, F.n - 1)]; if (S.teile[x.id].band[e.s]) F.ev.push({ t, d: e.d * sq, e }); }
    F.ev.sort((x, y) => x.t - y.t); F.instr = B.instr; F.dazu = B.dazu; F.pumpt = B.pumpt; F.klang = false; Klaenge.bereite(B.instr, B.dazu).catch((x) => console.warn('Klänge', x)).finally(() => { F.klang = true; Spieler.plane(); });
  }
  let start = 0; for (const t of teile) {
    const n = t.takte * S.art; for (const id in t.loops) { const l = S.loops[id]; if (!l) continue; F.loops.add(id); const P = runden(l), m = t.loops[id];
      for (let r = l.ph ? -1 : 0; r * P + (l.ph || 0) < n; r++) { if (m[((r % m.length) + m.length) % m.length] !== '1') continue; const a = r * P + (l.ph || 0), von = Math.max(0, a), bis = Math.min(n, a + l.n); if (bis > von) F.tn.push({ t: (start + von) * sb, off: (von - a) * sb, d: (bis - von) * sb, id, k: schluessel(l) }); } }
    start += n;
  }
  F.tn.sort((x, y) => x.t - y.t); return F;
}
const lautVon = (l) => (l.stumm ? 0 : (l.vol ?? 0.9) * 1.1);

/* ---------- Pult: eine klingende Fassung, live oder beim Speichern ---------- */
function neuerLauf(ctx, F, ziel) {
  const L = { F, ctx, pult: Klaenge.pult(ctx, ziel), summe: ctx.createGain(), zug: {}, quellen: new Set(), runden: [], ab: 0 }; L.pult.instr = F.instr.drums ? F.instr : instrVon(''); L.pult.pumpt = F.pumpt; L.summe.connect(ziel);
  for (const id of F.loops) { const g = L.zug[id] = ctx.createGain(); g.gain.value = S.loops[id] ? lautVon(S.loops[id]) : 0; g.connect(L.summe); } return L;
}
function setzeLoop(L, x, t, off, dauer) {   // x: Eintrag aus F.tn, ab Stelle off, zur Zeit t
  const b = FERTIG.get(x.id)?.find((y) => y.k === x.k)?.buf; if (!b || dauer < 0.02) return; const c = L.ctx, jetzt = c.currentTime; let v = Math.min(NAHT, Math.max(0, t - jetzt)), a = VOR + off - v;
  const s = c.createBufferSource(), g = c.createGain(), t0 = t - v, ende = t + dauer; s.buffer = b; s.connect(g).connect(L.zug[x.id]);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + NAHT); g.gain.setValueAtTime(1, Math.max(t0 + NAHT, ende - NAHT)); g.gain.linearRampToValueAtTime(0, ende); s.start(t0, a, ende - t0 + 0.002); L.quellen.add(s); s.onended = () => { L.quellen.delete(s); g.disconnect(); };
}
// Plant alles, was in der Runde r bis zur Zeit „bis“ anfängt
function planeRunde(L, r, bis, schluss = Infinity, frueh = 0) {
  const F = L.F, zeit = (s) => r.t0 + s - r.s0;
  for (; r.i < F.ev.length; r.i++) { const x = F.ev[r.i]; if (x.t >= r.s1 - 0.012) break; const t = zeit(x.t); if (t > bis || t > schluss) break; if (t < frueh - 0.05) continue; L.pult.spiele(x.e, Math.max(t, frueh), Math.min(x.d, r.s1 - x.t + 0.05)); }
  for (; r.j < F.tn.length; r.j++) { const x = F.tn[r.j]; if (x.t >= r.s1 - 0.005) break; if (x.t + x.d <= r.s0 + 0.01) continue; const s = Math.max(x.t, r.s0), t = zeit(s); if (t > bis || t > schluss) break; const sp = Math.max(t, frueh); setzeLoop(L, x, sp, s - x.t + (sp - t), Math.min(x.t + x.d, r.s1) - s - (sp - t)); }
}
function neueRunde(L, t0, s0, s1) { const F = L.F; let i = 0; while (i < F.ev.length && F.ev[i].t < s0 - 0.03) i++; const r = { t0, s0, s1, i, j: 0, ende: t0 + s1 - s0, k: Math.ceil(s0 / F.sb - 0.01) }; L.runden.push(r); if (L.runden.length > 3) L.runden.shift(); return r; }

/* ---------- Spieler ---------- */
const Hoerzeit = { d: null, n: 0, jetzt() { const p = performance.now() / 1000, x = ac.currentTime - (ac.outputLatency || ac.baseLatency || 0) - p; if (this.d === null || Math.abs(x - this.d) > 0.06) { this.d = x; this.n = 1; } else this.d += (x - this.d) * Math.max(0.012, 1 / ++this.n); return p + this.d; } };
const Spieler = {
  laeuft: false, modus: 'teil', L: null, alt: null, kommt: null,
  // Vor dem ersten Ton: alles rechnen, was die Fassung braucht
  bereit(F) { let da = F.klang; for (const id of F.loops) if (S.loops[id] && !loopDa(S.loops[id])) da = false; return da; },
  async los({ takt = null, vor = false, um = 0, mit = null } = {}) {   // mit: liefert erst beim Start die Stelle (Gast folgt dem Gastgeber)
    audio(); const nr = this.anlauf = (this.anlauf || 0) + 1, F = baueFassung(); this.wartet = true; zeichneBald();
    for (let i = 0; i < 400 && !this.bereit(F); i++) { await new Promise((ok) => setTimeout(ok, 50)); if (this.anlauf !== nr) return; } this.wartet = false; if (this.laeuft) this.halt(true);
    if (F.k !== fassungsText(this.modus, hier)) return this.los({ takt, vor, um, mit });
    if (mit) { const p = mit(0.1); if (!p) return zeichneBald(); takt = p.b; um = p.im * F.st; }
    const L = this.L = neuerLauf(ac, F, meister), b = F.a + (takt ?? 0), n = vor ? F.art : 0, t0 = ac.currentTime + 0.1; for (let i = 0; i < n; i++) L.pult.spiele({ s: 'klick', i: i ? 'zwei' : 'eins' }, t0 + i * F.sb);
    this.laeuft = true; this.kommt = null; L.ab = t0; neueRunde(L, t0 + n * F.sb, b * F.st + um, F.e * F.st); this.plane(); zeichneBald(); Zusammen.lage(true); return true;
  },
  halt(still) { this.anlauf = (this.anlauf || 0) + 1; this.wartet = false; if (!this.laeuft) return zeichneBald(); const alle = [this.alt, this.L].filter(Boolean), t = ac.currentTime; this.laeuft = false; this.L = this.alt = this.kommt = null; for (const L of alle) for (const g of [L.pult.summe.gain, L.summe.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.02); } setTimeout(() => alle.forEach((L) => this.frei(L)), 180); if (!still) { zeichneBald(); Zusammen.lage(true); } },
  frei(L) { L.pult.frei(); L.summe.disconnect(); for (const s of L.quellen) try { s.stop(); } catch { /* schon aus */ } },
  um() { return this.laeuft || this.wartet ? this.halt() : this.los(); },
  neu() {   // etwas hat sich geändert
    if (!this.laeuft) { if (ac) for (const id in teilHier().loops) if (S.loops[id]) loopDa(S.loops[id]); return; }
    const F = this.L.F; for (const id in this.L.zug) this.L.zug[id].gain.setTargetAtTime(S.loops[id] ? lautVon(S.loops[id]) : 0, ac.currentTime, 0.015);
    const k = fassungsText(this.modus, hier); if (k === F.k) { this.kommt = null; return; } if (k !== this.kommt?.k) { this.kommt = baueFassung(); this.bereit(this.kommt); }
  },
  plane() {
    if (!this.laeuft) return; const jetzt = ac.currentTime, weit = document.hidden ? 1.6 : 0.22, bis = jetzt + weit;
    if (this.alt && jetzt > this.L.ab + 0.3) { this.frei(this.alt); this.alt = null; } if (this.kommt && !Aufnahme.an) this.wechsle(jetzt);
    for (const L of [this.alt, this.L]) if (L) for (const r of L.runden) { const schluss = L === this.alt ? this.L.ab - 0.004 : Infinity; planeRunde(L, r, bis, schluss, jetzt); if (einst.klick || Aufnahme.klick) for (; r.k * L.F.sb < r.s1 - 0.01; r.k++) { const t = r.t0 + r.k * L.F.sb - r.s0; if (t > bis || t > schluss) break; if (t > jetzt) L.pult.spiele({ s: 'klick', i: r.k % L.F.art ? 'zwei' : 'eins' }, t); } }
    const L = this.L, F = L.F, l = L.runden[L.runden.length - 1]; if (F.modus !== 'song') { if (l.ende < bis + 0.1) neueRunde(L, l.ende, F.a * F.st, F.e * F.st); } else if (jetzt > l.ende + 1.6) this.halt();
  },
  wechsle(jetzt) {
    const N = this.kommt; if (this.alt || !this.bereit(N) && performance.now() - N.seit < 20000) return; const L = this.L, F = L.F, fr = jetzt + 0.1; let r = L.runden[0]; for (const x of L.runden) if (x.t0 <= fr) r = x;
    let T, b; if (fr < r.t0) { T = r.t0; b = Math.round(r.s0 / F.st); } else { b = Math.floor((r.s0 + fr - r.t0) / F.st + 1e-6) + 1; if (b * F.st >= r.s1 - 0.01) { if (F.modus === 'song') return; T = r.ende; b = F.a; } else T = r.t0 + b * F.st - r.s0; }
    // Dieselbe Stelle in der neuen Fassung; ein anderer Teil fängt vorne an
    const alt = F.takte[b]; let nb = N.a; if (alt) { if (N.modus === 'song') { const x = N.takte.findIndex((y) => y.j === (F.modus === 'song' ? alt.j : N.i) && (F.modus !== 'song' ? y.b === 0 : y.id === alt.id && y.b === alt.b % y.n)); nb = x < 0 ? 0 : x; } else if (N.takte[0].id === alt.id) nb = N.a + alt.b % N.takte[0].n; }
    this.kommt = null; this.alt = L; L.pult.summe.gain.setTargetAtTime(0, T, 0.012); L.summe.gain.setValueAtTime(1, Math.max(jetzt, T - NAHT)); L.summe.gain.linearRampToValueAtTime(0, T); const M = this.L = neuerLauf(ac, N, meister); M.ab = T; neueRunde(M, T, nb * N.st, N.e * N.st); zeichneBald(); Zusammen.lage(true);
  },
  // Wo sind wir? s Sekunden in der Fassung, takt = Eintrag aus F.takte, vor = Schläge bis zum Ende des Einzählens
  bei(t) {
    const L = this.alt && t < this.L.ab ? this.alt : this.L, F = L.F; let r = L.runden[0]; for (const x of L.runden) if (x.t0 <= t) r = x; const s = Math.min(r.s1 - 1e-4, r.s0 + Math.max(0, t - r.t0)), b = klemme(Math.floor(s / F.st + 1e-6), 0, F.n - 1), x = F.takte[b];
    return { F, s, x, j: x.j, b: x.b, im: s / F.st - b, vor: t < r.t0 ? (r.t0 - t) / F.sb : 0, st: F.st, sb: F.sb, art: F.art };
  },
  jetzt() { return this.laeuft ? this.bei(Hoerzeit.jetzt()) : null; },
  // Die nächste Eins, frühestens in „frueh“ Sekunden: { t, x }
  naechsteEins(frueh = 0.05) { const t = ac.currentTime + frueh, L = this.L, F = L.F; let r = L.runden[0]; for (const x of L.runden) if (x.t0 <= t) r = x; if (t <= r.t0) return { t: r.t0, x: F.takte[Math.round(r.s0 / F.st)] }; const b = Math.floor((r.s0 + t - r.t0) / F.st + 1e-6) + 1; return { t: r.t0 + b * F.st - r.s0, x: b * F.st >= r.s1 - 0.01 ? F.takte[F.a] : F.takte[b] }; },
};
setInterval(() => Spieler.plane(), 40);

/* ---------- Live gespielte Töne ---------- */
// Ein kleiner Vorrat an Stimmen, jede mit eigenem Pult: Loslassen blendet nur diese eine aus
const Stimmen = {
  da: [], an: new Map(),
  spiele(key, klang, midi, v, dauer = null) {
    audio(); this.aus(key); let s = this.da.find((x) => x.frei < ac.currentTime); if (!s) { if (this.da.length < 10) this.da.push((s = { pult: Klaenge.pult(ac, meister) })); else s = this.da.reduce((a, b) => (a.frei < b.frei ? a : b)); }
    const g = s.pult.summe.gain, t = ac.currentTime + 0.004, d = dauer ?? 5; g.cancelScheduledValues(t); g.setValueAtTime(1, t); spieleKlang(ac, s.pult, klang, midi, t, d, v); s.frei = t + d + 0.6; if (dauer === null) this.an.set(key, s);
  },
  aus(key) { const s = this.an.get(key); if (!s) return; this.an.delete(key); const t = ac.currentTime; s.pult.summe.gain.setTargetAtTime(0, t, 0.06); s.frei = t + 0.5; },
};

/* ---------- Song speichern ---------- */
async function rechneSong(sag = () => {}) {
  const F = baueFassung('song', 0); for (let i = 0; i < 2400 && !Spieler.bereit(F); i++) await new Promise((ok) => setTimeout(ok, 50));
  const dauer = F.n * F.st, rand = 0.05, ctx = new OfflineAudioContext(2, Math.ceil((dauer + rand + 2.5) * SR), SR), M = Klaenge.meister(ctx), L = neuerLauf(ctx, F, M), r = neueRunde(L, rand, 0, dauer), SCHRITT = 4;
  // In Stücken planen: spart Speicher und zeigt, wie weit es ist
  planeRunde(L, r, SCHRITT + 0.5); for (let t = SCHRITT; t < dauer; t += SCHRITT) ctx.suspend(t).then(() => { planeRunde(L, r, t + SCHRITT + 0.5, Infinity, t); sag(t / dauer); ctx.resume(); });
  return ctx.startRendering();
}
async function alsMp3(buf, sag = () => {}) {
  if (!window.lamejs) await ladeSkript('lame.min.js'); const enc = new window.lamejs.Mp3Encoder(2, buf.sampleRate, 192), L = buf.getChannelData(0), R = buf.getChannelData(1), B = 1152, raus = [], ganz = (a, i, n) => { const r = new Int16Array(n); for (let j = 0; j < n; j++) r[j] = Math.max(-1, Math.min(1, a[i + j])) * 32767; return r; };
  for (let i = 0, k = 0; i < L.length; i += B, k++) { const n = Math.min(B, L.length - i), d = enc.encodeBuffer(ganz(L, i, n), ganz(R, i, n)); if (d.length) raus.push(new Uint8Array(d)); if (k % 300 === 0) { sag(i / L.length); await new Promise((ok) => setTimeout(ok)); } }
  const e = enc.flush(); if (e.length) raus.push(new Uint8Array(e)); return new Blob(raus, { type: 'audio/mpeg' });
}
async function gibDatei(blob, name) {
  const datei = new File([blob], name, { type: blob.type }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [datei] })) { try { await navigator.share({ files: [datei], title: name }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  const u = URL.createObjectURL(blob), a = el('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); melde('Gespeichert: ' + name);
}
