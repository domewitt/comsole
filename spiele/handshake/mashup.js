/* Handshake: die Rechnung hinter dem Mashup. Zwei Songgerüste (geruest.js) rein, ein Plan raus: Was klingt wann, woher, wie weit gezogen.
   Reine Rechnung ohne Browser, läuft auch im Prüfstand (Node).

   Ein Mashup ist eine Reihe von TEILEN. Jeder Teil zeigt auf eine Stelle in A und eine in B, beide auf einer Eins und gleich lang:
     { a: Takt in A, b: Takt in B, n: Länge in Takten des Mashups, s: 'a' | 'b' wer singt, still: hier singt niemand,
       hand: { a, b, wort } Sechzehntel ab Teilanfang: Dort liegt das gemeinsame Wort. Davor singt noch der andere, ab dann s }
   d ist der Abstand der Tonarten: um so viele Halbtöne rückt A gegenüber B. Wer ihn trägt, entscheidet toene().
   Darum darf jede Spur jederzeit zwischen A und B wechseln, ohne dass etwas aus dem Takt läuft.
   Die Musikspuren gelten für das ganze Mashup: spur = { begleitung, bass, drums }, je 'a' | 'b' | 'band' | 'aus'. */
'use strict';
const Mashup = (() => {
const G = typeof Geruest !== 'undefined' ? Geruest : require('./geruest.js'), A = typeof Arrangeur !== 'undefined' ? Arrangeur : require('./arrangeur.js');
const { mod12, intervalle, taktSchritte } = G;
const STEM = { drums: 0, bass: 1, begleitung: 2, stimme: 3 }, MUSIK = ['begleitung', 'bass', 'drums'], ANDERER = { a: 'b', b: 'a' };
const RUHE = 0.93;   // wie im Arrangeur: In anderer Taktart singt die Stimme etwas ruhiger
const artVon = (s) => (s.art === 3 ? 3 : 4);
// Tempo aus den Schlagzeiten, genauer als die gerundete Angabe am Song
function bpmVon(s) { if (s._bpm) return s._bpm; let n = 0; for (const t of s.takte) n += taktSchritte(t) / 4; const z = s.zeiten; Object.defineProperty(s, '_bpm', { value: 60 * n / (z[z.length - 1] - z[0]), configurable: true }); return s._bpm; }

/* ---------- Ein Song im Raster des Mashups ----------
   Der Plan des Arrangeurs legt die Schläge des Songs auf die Viertel des Mashups, auch halb oder doppelt gezählt und in anderer Taktart. */
const cache = new WeakMap();
function raster(s, art, bpm) {
  let m = cache.get(s); if (!m) cache.set(s, m = new Map()); const eff = (mal) => bpmVon(s) * (artVon(s) === art ? 1 : RUHE * (art === 3 ? 1.5 : 2 / 3)) * mal;
  let mal = 1, w = Infinity; for (const x of [1, 2, 0.5]) { const k = Math.abs(Math.log2(bpm / eff(x))) + (x === 1 ? 0 : 0.12); if (k < w) { w = k; mal = x; } }
  const key = art + '|' + mal; let R = m.get(key);
  if (!R) { const P = A.plan({ ...s, teile: s.teile || (s.teile = G.teile(s)) }, { bpm: [eff(mal), eff(mal)] }, { art }); R = { P, mal: P.mal, wechsel: P.wechsel, eff: eff(P.mal), q: (t) => P.qVon(t * 16), sek: (q) => G.zeitBei(s.zeiten, P.pVonQ(q)), feld: null }; m.set(key, R); }
  return R;
}
// Je Viertel: Akkordtöne (Bitmaske), gesungene Töne, Lautstärke, Gesang
function feld(s, R) {
  if (R.feld) return R.feld; const n = Math.ceil(R.P.ende), C = new Uint16Array(n), H = Array.from({ length: n }, () => null), laut = new Float32Array(n), singt = new Float32Array(n), eins = new Uint8Array(n);
  for (let q = 0; q < n; q++) { const p = R.P.pVonQ(q + 0.1), a = G.akkordBei(s, Math.floor(p)), t = Math.min(s.takte.length - 1, Math.floor(p / 16)); if (a) for (const i of intervalle(a)) C[q] |= 1 << mod12(a.r + i); laut[q] = s.laut ? s.laut[t][0] : 0.7; singt[q] = s.laut ? s.laut[t][1] : 0; }
  for (const x of s.mel || []) { const a = R.P.qVon(x.p), e = R.P.qVon(x.p + x.d); for (let q = Math.floor(a); q < e && q < n; q++) { const d = Math.min(e, q + 1) - Math.max(a, q); if (d > 0) (H[q] ||= new Float32Array(12))[mod12(x.m)] += d; } }
  s.takte.forEach((_, t) => { const q = R.q(t); if (Math.abs(q - Math.round(q)) < 0.01 && q < n) eins[Math.round(q)] = 1; });
  // Wie sehr ist der gehörten Melodie zu trauen? Liegt sie kaum in der eigenen Tonart, war es Sprechgesang oder verhört, dann zählen nur die Akkorde
  let drin = 0, alle = 0; const lt = s.tonart ? new Set(G.leiterVon(s.tonart)) : null; for (const x of s.mel || []) { alle += x.d; if (!lt || lt.has(mod12(x.m))) drin += x.d; } const treu = alle ? Math.max(0, Math.min(1, (drin / alle - 0.62) / 0.26)) : 0;
  return (R.feld = { n, C, H, laut, singt, eins, treu });
}
const dreh = (m, d) => { d = mod12(d); return ((m << d) | (m >> (12 - d))) & 4095; };
const zahl = (m) => { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; };
// Wie gut klingt die Stimme aus V ab qv über den Akkorden aus M ab qm, wenn V um d Halbtöne versetzt wird? 0 bis 1
function klang(FV, qv, FM, qm, len, d) {
  let akk = 0, na = 0, mel = 0, nm = 0; qv = Math.round(qv); qm = Math.round(qm);
  for (let i = 0; i < len; i++) {
    const cm = FM.C[qm + i], cv0 = FV.C[qv + i]; if (!cm) continue;
    if (cv0) { const cv = dreh(cv0, d), nur = cv & ~cm, reibt = zahl(nur & (dreh(cm, 1) | dreh(cm, 11))); akk += Math.max(0, zahl(cv & cm) / Math.min(zahl(cv), zahl(cm)) - 0.12 * reibt); na++; }
    const h = FV.H[qv + i]; if (h) for (let k = 0; k < 12; k++) if (h[k]) { const b = 1 << mod12(k + d); mel += h[k] * (cm & b ? 1 : b & (dreh(cm, 1) | dreh(cm, 11)) ? 0.1 : 0.5); nm += h[k]; }
  }
  if (!na) return 0.4; const w = nm > len * 0.15 ? 0.55 * FV.treu : 0; return (1 - w) * akk / na + (w ? w * mel / nm : 0);
}
// Anteil der Takte, deren Eins neben dem Raster des Teils liegt (eingeschobene 2/4-Takte)
function schief(F, q0, len, art, R) { let n = 0, x = 0; const je = Math.max(1, Math.round(Math.max(art, artVonPlan(R)))); q0 = Math.round(q0); for (let i = 0; i < len; i++) if (F.eins[q0 + i]) { n++; if (i % Math.min(je, art) && i % art) x++; } return n && R.mal !== 0.5 ? x / n : 0; }
const artVonPlan = (R) => R.P.art;

/* ---------- Tempo und Taktart ---------- */
const spurOrig = (m, k) => m.spur[k] === 'a' || m.spur[k] === 'b';
const hatStimme = (s) => !s.klingt || s.klingt[3];
const ersteStimme = (m) => (m.bloecke || []).find((b) => !b.still)?.s || m.singt || 'a';
function haupt(m) { for (const k of MUSIK) if (spurOrig(m, k)) return m.spur[k]; return null; }
const nurBand = (m) => !MUSIK.some((k) => spurOrig(m, k)), mitBand = (m) => MUSIK.some((k) => m.spur[k] === 'band');
function tempo(m, L) {
  const M = haupt(m) || ersteStimme(m), V = ersteStimme(m), stil = mitBand(m) ? A.STILE[m.stil] : null, art = m.art || (nurBand(m) && stil?.art) || artVon(L[M]);
  let T = raster(L[M], art, bpmVon(L[M]) * (artVon(L[M]) === art ? 1 : RUHE * (art === 3 ? 1.5 : 2 / 3))).eff; const natur = T;
  if (V !== M) { const r = Math.log2(raster(L[V], art, T).eff / T); if (Math.abs(r) > 0.12) T *= 2 ** (r * 0.35); }   // zu weit auseinander: beide kommen sich entgegen, die Stimme mehr
  if (stil && !m.bpm) {   // in den Bereich des Stils ziehen, so weit es die Aufnahmen vertragen
    const [tief, hoch] = stil.bpm, frei = nurBand(m), u = frei ? 0.76 : 0.92, o = frei ? 1.32 : 1.1; let w = Infinity, z = T;
    for (const x of [1, 2, 0.5]) { const y = Math.min(hoch, Math.max(tief, T * x)) / x, k = Math.abs(Math.log2(y / T)) + (x === 1 ? 0 : 0.12); if (k < w) { w = k; z = y; } } T = Math.max(natur * u, Math.min(natur * o, z));
  }
  return { art, bpm: m.bpm || T, auto: T };
}

/* ---------- Der Vorschlag ----------
   Die Stimme gibt den Ablauf vor: ihre gesungenen Teile der Reihe nach, in Stücken von acht Takten. Zu jedem Stück sucht sich die Musik
   die Stelle, die am besten darunter passt: Akkorde, Lautstärke und möglichst am Stück weiter (Viterbi). Vorn und hinten bleibt Musik allein. */
function stuecke(s, R, art, wer) {
  const aus = []; for (const t of s.teile) { if (!t.singt && s.laut) continue; let rest = Math.round((R.q(t.bis) - R.q(t.von)) / art), q = R.q(t.von);
    while (rest >= 2) { const n = rest >= 8 + 3 ? 8 : rest > 10 ? 8 : rest; let tk = t.von; while (tk + 1 < t.bis && R.q(tk + 1) <= q + 0.01) tk++; if (Math.abs(R.q(tk) - q) < 0.02) aus.push({ s: wer, t: tk, n, stark: t.stark, k: wer + t.k }); q += n * art; rest -= n; } }
  return aus;
}
function stellen(s, R, art) { const l = new Set(); for (const t of s.teile) for (let x = t.von; x < t.bis; x += R.mal === 0.5 ? 4 : R.mal === 2 ? 2 : 4) l.add(x); return [...l].sort((x, y) => x - y); }
function passe(chunks, L, R, F, art, d) {   // d = Halbtöne, um die A gegenüber B versetzt wird
  const mittel = (f, q, n) => { let x = 0, k = 0; for (let i = Math.round(q); i < q + n && i < f.length; i++) { x += f[i]; k++; } return k ? x / k : 0; };
  const reihen = chunks.map((c) => {
    const o = ANDERER[c.s], len = c.n * art, qv = R[c.s].q(c.t), lv = mittel(F[c.s].laut, qv, len), k = []; const hoch = L[o].teile;
    for (const t of c.o) { const qm = R[o].q(t); if (qm + len > R[o].P.ende + art * 0.5 && k.length) continue; const l = mittel(F[o].laut, qm, len), tl = hoch.find((x) => t < x.bis);
      const w = klang(F[c.s], qv, F[o], qm, len, c.s === 'a' ? d : -d); k.push({ t, qm, len, klang: w, w: w - 0.3 * Math.abs(l - lv) - (l < 0.15 ? 0.5 : 0) + (c.stark && tl?.stark ? 0.06 : 0) - 0.3 * schief(F[o], qm, len, art, R[o]) - (qm + len > R[o].P.ende + 0.01 ? 0.3 : 0) }); }
    return k;
  });
  let vor = null; const zur = []; reihen.forEach((k, i) => { const neu = k.map((x) => { let b = 0, z = -1; if (vor) { b = -1e9; vor.forEach((v, j) => { const y = reihen[i - 1][j], w = v + (Math.abs(y.qm + y.len - x.qm) < 0.02 ? 0.09 : y.t === x.t ? -0.05 : 0); if (w > b) { b = w; z = j; } }); } return [b + x.w, z]; }); vor = neu.map((x) => x[0]); zur.push(neu.map((x) => x[1])); });
  let j = vor.indexOf(Math.max(...vor)); const wert = vor[j] / chunks.length, wahl = []; for (let i = reihen.length - 1; i >= 0; i--) { wahl[i] = reihen[i][j]; j = zur[i][j]; }
  return { wert, wahl, klang: wahl.reduce((x, y) => x + y.klang, 0) / wahl.length };
}
// Den Abstand der Tonarten verteilen: bis drei Halbtöne trägt ihn die Stimme allein, darüber geht die Musik ein Stück entgegen
function toene(m) {
  const d = m.d || 0, h = haupt(m), v = ersteStimme(m), tr = m.tr || 0; if (!h && new Set(m.bloecke.filter((b) => !b.still).map((b) => b.s)).size < 2) return v === 'a' ? { a: tr, b: tr - d } : { a: tr + d, b: tr };   // nur Band und eine Stimme: Die Stimme bleibt, wo sie ist
  const x = verteile(d, ANDERER[h || ANDERER[v]]); return { a: x.ta + tr, b: x.tb + tr };
}
// Ändern sich Taktart oder Zählweise, bleibt der Inhalt jedes Teils gleich und seine Länge in Takten wächst oder schrumpft
function anpassen(m, L, art, R) { const x = m.bloecke[0].s, je = R[x].P.ende / L[x].takte.length / art; if (m.je && Math.abs(je / m.je - 1) > 0.1) { const f = 2 ** Math.round(Math.log2(je / m.je)); if (f !== 1) for (const b of m.bloecke) b.n = Math.max(1, Math.round(b.n * f)); m.je = je; } else m.je ||= je; }
function verteile(d, singt) { const v = Math.abs(d) <= 3 ? d : Math.sign(d) * Math.max(3, Math.abs(d) - 2), rest = d - v; return singt === 'a' ? { ta: v, tb: -rest } : { ta: rest, tb: -v }; }
/* wer: 'a' | 'b' | 'wechsel'. Schreibt bloecke, ta, tb in das Mashup. */
function vorschlag(m, L, wer = m.singt || 'a') {
  m.singt = wer; delete m.wort; m.bloecke = []; const erst = wer === 'wechsel' ? 'a' : wer; for (const k of MUSIK) if (!m.spur[k]) m.spur[k] = ANDERER[erst];
  m.bloecke = [{ s: erst, a: 0, b: 0, n: 4 }]; const { art, bpm } = tempo(m, L), R = { a: raster(L.a, art, bpm), b: raster(L.b, art, bpm) }, F = { a: feld(L.a, R.a), b: feld(L.b, R.b) };
  let chunks; const hol = (k) => { const l = stuecke(L[k], R[k], art, k); return l.length ? l : [0, 8, 16, 24].filter((t) => R[k].q(t) + 8 * art <= R[k].P.ende + 1).map((t) => ({ s: k, t, n: 8, k: k + t })); };
  if (wer === 'wechsel') { const x = hol('a'), y = hol('b'); chunks = []; for (let i = 0; i < Math.max(x.length, y.length); i++) { if (x[i]) chunks.push(x[i]); if (y[i]) chunks.push(y[i]); } } else chunks = hol(wer);
  const grenze = Math.max(24, Math.round(200 / (art * 60 / bpm))); let n = 0; chunks = chunks.filter((c) => (n += c.n) <= grenze); if (!chunks.length) chunks = hol(erst).slice(0, 1);
  const st = { a: stellen(L.a, R.a, art), b: stellen(L.b, R.b, art) }; for (const c of chunks) c.o = st[ANDERER[c.s]];
  let best = null; for (let d = -6; d <= 6; d++) { const x = passe(chunks, L, R, F, art, d); x.d = d; x.w = x.klang - 0.015 * Math.abs(d); if (!best || x.w > best.w) best = x; }
  m.d = best.d;
  const bl = chunks.map((c, i) => ({ [c.s]: c.t, [ANDERER[c.s]]: best.wahl[i].t, n: c.n, s: c.s, ...(c.stark ? { stark: 1 } : {}) }));
  // Vorspann führt in den ersten Teil hinein, Ausklang läuft aus dem letzten heraus
  const dav = (k, t, n) => { for (let x = t; x >= 0; x--) if (Math.abs(R[k].q(t) - R[k].q(x) - n * art) < 0.02) return x; return 0; }, dan = (k, t, n, l) => { const q = R[k].q(t) + n * art; for (let x = t; x < L[k].takte.length; x++) if (Math.abs(R[k].q(x) - q) < 0.02 && q + l * art <= R[k].P.ende + 0.5) return x; const z = L[k].teile[L[k].teile.length - 1]; return Math.max(0, Math.min(z.von, L[k].takte.length - 4)); };
  const v = bl[0], z = bl[bl.length - 1], nv = bpm / art > 34 ? 8 : 4; bl.unshift({ a: dav('a', v.a, nv), b: dav('b', v.b, nv), n: nv, s: v.s, still: 1 }); bl.push({ a: dan('a', z.a, z.n, 4), b: dan('b', z.b, z.n, 4), n: 4, s: z.s, still: 1 });
  m.bloecke = bl; delete m.eigen; m.je = R[bl[0].s].P.ende / L[bl[0].s].takte.length / art; return m;
}
// Alle Stellen, auf die ein Teil verschoben werden kann, für die Pfeile
function naechste(m, L, i, k, richtung) { const { art, bpm } = tempo(m, L), b = m.bloecke[i], R = raster(L[k], art, bpm), st = stellen(L[k], R, art).filter((t) => R.q(t) + b.n * art <= R.P.ende + art + 0.1); let j = st.findIndex((t) => t >= b[k]); if (j < 0) j = st.length; if (richtung < 0) j--; else if (st[j] === b[k]) j++; return st[(j + st.length) % st.length]; }
const teilName = (s, t) => { const x = s.teile.find((y) => t < y.bis) || s.teile[s.teile.length - 1]; return x.name; };

/* ---------- Gemeinsames Wort ----------
   A singt bis zum Wort, ab dem Wort singt B. Beide Takte liegen übereinander, das Wort liegt in beiden an fast derselben Stelle im Takt. */
const KLEIN = new Set('und oder der die das ein eine ist nicht ich du er sie es wir ihr mein dein so auf mit von zu im in an den dem the and you that this for are was with your all not but have just its dont got get like when what can will una que los las por con une les des est pas pour dans oh ooh yeah hey uh ah la na'.split(' '));
const norm = (w) => w.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]/gu, '');
function woerter(m, L) {
  const { art, bpm } = tempo({ ...m, bloecke: [{ s: 'a' }] }, L), ort = (k) => { const R = raster(L[k], art, bpm), w = new Map(); for (const x of L[k].woerter || []) { const n = norm(x.w); if (n.length < 3) continue; const p = G.posBei(L[k].zeiten, x.t), t = Math.floor(p / 16 + 1e-6); if (t < 1 || t >= L[k].takte.length - 2) continue; const q = R.P.qVon(p) - R.q(t); if (!w.has(n)) w.set(n, []); w.get(n).push({ t, p: p - t * 16, q, w: x.w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '') }); } return w; };
  const x = ort('a'), y = ort('b'), aus = []; for (const [n, l] of x) { if (!y.has(n)) continue; let best = null; for (const p of l) for (const r of y.get(n)) { const ab = Math.abs(p.q - r.q), w = ab + (p.t < 8 ? 0.4 : 0) + (r.t > L.b.takte.length - 12 ? 0.4 : 0); if (!best || w < best.wert) best = { wert: w, a: p, b: r, ab }; } aus.push({ wort: best.a.w, n, ...best, rang: best.ab + (KLEIN.has(n) ? 2 : 0) - Math.min(7, n.length) * 0.08 }); }
  return aus.filter((w) => w.ab <= 2).sort((p, q) => p.rang - q.rang).slice(0, 14);
}
function handschlag(m, L, w) {
  m.bloecke = [{ s: 'a', a: 0, b: 0, n: 4 }]; m.singt = 'wechsel'; const { art, bpm } = tempo(m, L), R = { a: raster(L.a, art, bpm), b: raster(L.b, art, bpm) }, zurueck = (k, t, n) => { const q = R[k].q(t) - n * art; for (let x = t; x >= 0; x--) if (Math.abs(R[k].q(x) - q) < 0.02) return x; return null; }, vorw = (k, t, n) => { const q = R[k].q(t) + n * art; for (let x = t; x <= L[k].takte.length; x++) if (Math.abs(R[k].q(x) - q) < 0.02) return x; return null; };
  // Vor dem Wort singt A, höchstens sechzehn Takte und möglichst ab einem Teilanfang
  const ta = [...L.a.teile].reverse().find((t) => t.von < w.a.t && t.singt), grund = ta ? Math.round((R.a.q(w.a.t) - R.a.q(ta.von)) / art) : 8; let n = grund < 4 ? grund + 8 : Math.min(16, grund); while (n > 1 && zurueck('a', w.a.t, n) === null) n--;
  const bl = [], teil = (von, len, s, x = {}) => bl.push({ a: von.a, b: von.b, n: len, s, ...x }), bei = (k, t, len) => { for (let y = len; y >= 0; y--) { const r = zurueck(k, t, y); if (r !== null) return r; } return 0; };
  for (let r = n; r > 0;) { const l = r > 10 ? r - 8 : r; teil({ a: bei('a', w.a.t, r), b: bei('b', w.b.t, r) }, l, 'a'); r -= l; }
  const tb = L.b.teile.find((t) => w.b.t < t.bis); let rest = Math.max(4, Math.round((R.b.q(tb.bis) - R.b.q(w.b.t)) / art)), ab = { a: w.a.t, b: w.b.t }, erst = true, gesamt = 0;
  while (rest >= 2 && gesamt < 40) { const l = rest > 10 ? 8 : rest; teil(ab, l, 'b', erst ? { hand: { a: w.a.p, b: w.b.p, wort: w.wort } } : {}); erst = false; gesamt += l; rest -= l; const nb = vorw('b', ab.b, l), na = vorw('a', ab.a, l); if (nb === null || nb >= L.b.takte.length - 1) break; if (rest < 2) { const t = L.b.teile.find((x) => x.von >= nb - 1 && x.singt); if (!t || gesamt >= 24) break; rest = Math.round((R.b.q(t.bis) - R.b.q(nb)) / art); } ab = { a: na === null || na > L.a.takte.length - 8 ? w.a.t : na, b: nb }; }
  const v = bl[0], z = bl[bl.length - 1]; bl.unshift({ a: bei('a', v.a, 4), b: bei('b', v.b, 4), n: 4, s: 'a', still: 1 }); const e = vorw('b', z.b, z.n), ea = vorw('a', z.a, z.n); if (e !== null && e + 2 < L.b.takte.length) bl.push({ a: ea ?? z.a, b: e, n: 4, s: 'b', still: 1 });
  m.bloecke = bl; m.wort = w.wort; m.eigen = 1; m.je = R.a.P.ende / L.a.takte.length / art; return m;
}

/* ---------- Von welchem Song kommen die Akkorde der Band? ----------
   Spielt Begleitung oder Bass aus einer Aufnahme, folgt die Band ihr. Sonst folgt sie der Stimme: Dann passt die Harmonie immer. */
function akkordQuelle(m, b) { if (spurOrig(m, 'begleitung')) return m.spur.begleitung; if (spurOrig(m, 'bass')) return m.spur.bass; return b.s; }
function gemisch(m, L, art, bpm, R) {
  const takte = [], zeiten = [], bass = [], laut = [], teile = [], sek = 60 / bpm; let t0 = 0;
  m.bloecke.forEach((b, i) => {
    const x = akkordQuelle(m, b), s = L[x], r = R[x], q0 = r.q(b[x]), ht = toene(m)[x], v = L[b.s], rv = R[b.s], qv = rv.q(b[b.s]);
    for (let j = 0; j < b.n; j++) {
      const c = [], p = [], w = []; for (let st = 0; st < art * 4; st += 2) { const q = q0 + j * art + st / 4; if (q >= r.P.ende - 0.01) { if (!c.length) { c.push(null); p.push(0); w.push(''); } break; } const ps = Math.floor(r.P.pVonQ(q + 0.05)), tk = s.takte[ps >> 4], k = tk ? G.akkordIndex(tk, ps & 15) : 0, a = tk ? tk.c[k] : null, n = a && { ...a, r: mod12(a.r + ht) }; if (c.length && G.gleich(n, c[c.length - 1])) continue; const g = a && tk.w?.[k]; c.push(n); p.push(st); w.push(g ? Array.from({ length: 12 }, (_, y) => g[mod12(y - ht)]).join('') : ''); }
      takte.push({ c, p, w, ...(art === 3 ? { n: 12 } : {}) }); for (let k = 0; k < 4; k++) zeiten.push(((t0 + j) * art + Math.min(k, art)) * sek);
      const ql = Math.floor(r.P.pVonQ(Math.min(r.P.ende - 0.1, q0 + j * art + 0.1)) / 16), qs = Math.floor(rv.P.pVonQ(Math.min(rv.P.ende - 0.1, qv + j * art + 0.1)) / 16); laut.push([s.laut?.[ql]?.[0] ?? 0.7, b.still ? 0 : v.laut?.[qs]?.[1] ?? 0.7]);
    }
    for (const n of s.bass || []) { const q = r.P.qVon(n.p) - q0, e = r.P.qVon(n.p + n.d) - q0; if (q < -0.01 || q >= b.n * art) continue; const z = (y) => { const tk = Math.floor(y / art + 1e-6); return (t0 + tk) * 16 + Math.round((y - tk * art) * 4); }; bass.push({ ...n, p: z(q), d: Math.max(1, z(Math.min(e, b.n * art)) - z(q)), m: n.m + ht }); }
    const letzter = i === m.bloecke.length - 1; teile.push({ von: t0, bis: t0 + b.n, k: i, name: String(i + 1), art: b.still ? (i === 0 ? 'Intro' : letzter ? 'Ende' : 'Instrumental') : 'Teil', singt: !b.still, stark: !!b.stark, l: 0.7 }); t0 += b.n;
  });
  zeiten.push(t0 * art * sek); const x = akkordQuelle(m, m.bloecke[0]), t = L[x].tonart || { r: 0, moll: false };
  return { titel: m.titel, art, bpm, takte, zeiten, bass, laut, teile, mel: [], tonart: { ...t, r: mod12(t.r + toene(m)[x]) } };
}

/* ---------- Die Fassung: was klingt wann ----------
   Aufnahmen werden in möglichst langen Zügen gezogen: Teile, die in der Aufnahme aneinander anschließen, bleiben am Stück. */
function fassung(m, L) {
  const { art, bpm, auto } = tempo(m, L), R = { a: raster(L.a, art, bpm), b: raster(L.b, art, bpm) }, sek = 60 / bpm, takt = art * sek, ton = toene(m); anpassen(m, L, art, R);
  let t = 0; const bl = m.bloecke.map((b) => { const x = { ...b, von: t }; if (b.hand) { const q = (k) => R[k].P.qVon(b[k] * 16 + b.hand[k]) - R[k].q(b[k]); x.hand = { ...b.hand, q: q(b.s), bis: Math.min(q('a'), q('b')) }; } t += b.n; return x; }), n = t;
  // In anderer Taktart geht nur die Stimme mit, dann übernimmt die Band
  const geht = (k, x) => !(k !== 'stimme' && R[x].wechsel) && (!L[x].klingt || L[x].klingt[STEM[k]]), wer = {}; for (const k of MUSIK) { const w = m.spur[k]; wer[k] = w === 'a' || w === 'b' ? (geht(k, w) ? w : R[w].wechsel ? 'band' : 'aus') : w; }
  const zuege = [], zug = (k, x, q0, q1, ziel) => { const v = zuege[zuege.length - 1]; if (v && v.k === k && v.x === x && Math.abs(v.q1 - q0) < 0.02 && Math.abs(v.ziel + v.q1 - v.q0 - ziel) < 0.02) v.q1 = q1; else if (q1 - q0 > 0.05) zuege.push({ k, x, q0, q1, ziel }); };
  for (const k of MUSIK) if (wer[k] === 'a' || wer[k] === 'b') for (const b of bl) { const x = wer[k], q = R[x].q(b[x]); zug(k, x, q, q + b.n * art, b.von * art); }
  if (!m.stimmeAus) for (const b of bl) { if (b.still) continue; const x = b.s, o = ANDERER[x], q = R[x].q(b[x]), h = b.hand; if (h) { if (geht('stimme', o)) zug('stimme', o, R[o].q(b[o]), R[o].q(b[o]) + h.bis, b.von * art); if (geht('stimme', x)) zug('stimme', x, q + h.q, q + b.n * art, b.von * art + h.q); } else if (geht('stimme', x)) zug('stimme', x, q, q + b.n * art, b.von * art); }
  const segs = zuege.map((z, i) => {
    const s = L[z.x], r = R[z.x], ht = z.k === 'drums' ? 0 : ton[z.x], ende = Math.min(z.q1, r.P.ende), hand = bl.find((b) => b.hand && Math.abs(b.von * art + b.hand.q - z.ziel) < 0.02 && b.s === z.x), handAus = bl.find((b) => b.hand && Math.abs(b.von * art + b.hand.bis - (z.ziel + z.q1 - z.q0)) < 0.02 && b.s !== z.x); let q0 = z.q0, q1 = ende, ziel = z.ziel;
    if (z.k === 'stimme') {   // Auftakt mitnehmen, angefangene Silben ausklingen lassen, Auftakte der nächsten Zeile weglassen
      const g = s.gesangSpur || '', singt = (q) => { const p = Math.round(r.P.pVonQ(q + 0.02)); return +(g[p] || 0) >= 2; };
      if (!hand) { let v = 0; while (v < 4 && singt(q0 - v - 0.25)) v += 0.25; if (v > 0 && v < 4 && ziel - v >= 0) { q0 -= v; ziel -= v; } }
      if (!handAus) { let v = 0; while (v < 2 && singt(q1 + v)) v += 0.25; if (v < 2) q1 = Math.min(r.P.ende, q1 + v); else { let w = 0; while (w < 2 && singt(q1 - w - 0.25)) w += 0.25; if (w < 2) q1 -= w; } }
      const w = zuege.slice(i + 1).find((y) => y.k === 'stimme'); if (w) q1 = Math.min(q1, q0 + w.ziel - ziel);
    }
    return { ...z, i, id: s.id, stem: STEM[z.k], ht, q0, q1, ziel };
  }).filter((z) => z.q1 - z.q0 > 0.05);
  // Beginnt der nächste Zug mit einem Auftakt, endet der vorige dort
  const st = segs.filter((z) => z.k === 'stimme'); st.forEach((z, i) => { const w = st[i + 1]; if (w && z.ziel + z.q1 - z.q0 > w.ziel) z.q1 = z.q0 + w.ziel - z.ziel; });
  for (const z of segs) karte(z, L[z.x], R[z.x], sek);
  let band = null; if (MUSIK.some((k) => wer[k] === 'band')) { const g = gemisch(m, L, art, bpm, R), stil = A.STILE[m.stil] ? m.stil : 'pop', mal = A.plan(g, A.STILE[stil], { art }).mal; band = A.baue(g, { stil, art, bpm: bpm * mal, instr: m.instr }); }
  return { art, bpm, auto, sek, takt, n, dauer: n * takt, bloecke: bl, segs, band, wer, R, ton, bandZeit: band ? (q) => q * 60 / band.bpm : null };
}
// Zeitkarte eines Zugs: ein Anker je Schlag (in anderer Taktart je Achtel). Läuft die Aufnahme schon genau im Tempo, bleibt sie unberührt.
function karte(z, s, r, sek) {
  const t0 = r.sek(z.q0), t1 = r.sek(z.q1), kopf = Math.min(t0, 0.03), l = [[t0, 0]], je = r.wechsel ? 2 : 4, p0 = Math.ceil(r.P.pVonQ(z.q0) / je + 0.02), p1 = r.P.pVonQ(z.q1) / je - 0.02;
  for (let i = p0; i < p1; i++) { const p = i * je; if ((p & 15) >= taktSchritte(s.takte[p >> 4])) continue; const a = G.zeitBei(s.zeiten, p), b = (r.P.qVon(p) - z.q0) * sek, v = l[l.length - 1]; if (a > v[0] + 0.03 && b > v[1] + 0.03) l.push([a, b]); }
  const v = l[l.length - 1], e = (z.q1 - z.q0) * sek; if (t1 > v[0] + 0.03) l.push([t1, e]); else if (l.length > 1) l[l.length - 1] = [t1, e];
  const roh = z.ht === 0 && !r.wechsel && l.every(([a, b]) => Math.abs(a - t0 - b) < 0.014); const f = roh ? 1 : (l[1][1] - l[0][1]) / (l[1][0] - l[0][0]), y = l[l.length - 2], w = l[l.length - 1], fe = roh ? 1 : (w[1] - y[1]) / (w[0] - y[0]);
  z.von = t0 - kopf; z.bis = t1 + 0.12; z.kopf = kopf * f; z.dauer = e; z.roh = roh; z.sekZiel = z.ziel * sek; z.zug = (t1 - t0) / e;
  z.karte = roh ? null : [[0, 0], ...l.map(([a, b]) => [a - z.von, b + z.kopf]), [z.bis - z.von, e + z.kopf + 0.12 * fe]].filter(([a, b], i, L) => !i || (a > L[i - 1][0] + 1e-4 && b > L[i - 1][1] + 1e-4));
  z.toene = r.wechsel ? (s.mel || []).map((n) => G.zeitBei(s.zeiten, n.p + (n.o || 0)) - z.von).filter((t) => t > 0 && t < z.bis - z.von) : undefined;
  z.key = [z.id, z.stem, z.von.toFixed(3), z.bis.toFixed(3), z.ht, roh ? 'roh' : `${(1 / sek).toFixed(5)}x${r.mal}${r.wechsel ? 'w' + r.P.art : ''}`].join('|');
}

/* ---------- Passt das? ----------
   Ehrliche Auskunft: wie gut die Stimme zu den Akkorden darunter passt und wie weit gezogen wird. */
const STUFE = { gut: 0.6, geht: 0.48 };
function bewerte(m, L, F = fassung(m, L)) {
  let k = 0, n = 0; const { art } = F; for (const b of F.bloecke) { if (b.still || m.stimmeAus) continue; const x = ['begleitung', 'bass'].map((y) => F.wer[y]).find((y) => y === 'a' || y === 'b') || b.s; const w = x === b.s ? 1 : klang(feld(L[b.s], F.R[b.s]), F.R[b.s].q(b[b.s]), feld(L[x], F.R[x]), F.R[x].q(b[x]), b.n * art, (b.s === 'a' ? 1 : -1) * (m.d || 0)); k += w * b.n; n += b.n; }
  const zieh = {}; for (const x of ['a', 'b']) { const da = F.segs.filter((z) => z.x === x); if (!da.length) continue; const tr = Math.max(...da.map((z) => (z.stem ? Math.abs(z.ht) : 0))), sg = da.find((z) => z.stem && Math.abs(z.ht) === tr); zieh[x] = { tempo: F.bpm / F.R[x].eff, ht: sg ? sg.ht : 0, stimme: da.some((z) => z.stem === 3), wechsel: F.R[x].wechsel, mal: F.R[x].mal }; }
  const h = n ? k / n : 1, weit = Math.max(0, ...Object.values(zieh).map((z) => Math.abs(Math.log2(z.tempo)))), hoch = Math.max(0, ...Object.values(zieh).map((z) => Math.abs(z.ht)));
  const stufe = h < STUFE.geht || weit > 0.36 || hoch > 5 ? 'schwer' : h < STUFE.gut || weit > 0.2 || hoch > 3 ? 'geht' : 'gut';
  return { stufe, klang: h, zieh, weit, hoch };
}
return { STEM, MUSIK, ANDERER, bpmVon, artVon, raster, feld, klang, tempo, vorschlag, naechste, teilName, woerter, handschlag, norm, akkordQuelle, gemisch, fassung, bewerte, toene, haupt, nurBand, mitBand, spurOrig, ersteStimme, hatStimme, STUFE };
})();
if (typeof module !== 'undefined') module.exports = Mashup;
