/* Handshake: die Rechnung hinter der Kette. Songgerüste (geruest.js) rein, ein Plan raus: Was klingt wann, woher, wie weit gezogen.
   Reine Rechnung ohne Browser, läuft auch im Prüfstand (Node).

   Eine Kette m = { glieder: [G, …], ueber: [Ü, …], laenge, tempo, tr }, ein Übergang zwischen je zwei Gliedern.
   G = { uid, id: Song, spur: { begleitung, bass, drums } je 'eigen' | 'partner' | 'band' | 'aus', partner: Song, stil, stumm, laut, tr }
   Ü = { art: 'wort' | 'ineinander' | 'schnitt',
         ta: Sekunde in A, an der A aufhört, tb: Sekunde in B, an der B einsetzt (frei verschiebbar, wa und wb sind nur die Wörter dazu),
         xa, xb: die beiden Takte, die übereinander liegen, v: B kommt um so viele Schläge früher,
         musik: so viele Takte nach dem Wort wechselt die Musik (negativ = B spielt schon unter A), beide: A singt das Wort mit, fest: von Hand gewählt }

   Jedes Glied ist eine Schicht: Sein Viertel q liegt im Mix auf q + off. Alles, was ein Song spielt, hängt an diesem einen Versatz.
   Darum bleibt auch beim Ineinanderlaufen jede Spur im Takt. */
'use strict';
const Kette = (() => {
const G = typeof Geruest !== 'undefined' ? Geruest : require('./geruest.js'), A = typeof Arrangeur !== 'undefined' ? Arrangeur : require('./arrangeur.js');
const { mod12, intervalle, taktSchritte } = G;
const STEM = { drums: 0, bass: 1, begleitung: 2, stimme: 3 }, MUSIK = ['begleitung', 'bass', 'drums'];
const RUHE = 0.93;   // wie im Arrangeur: In anderer Taktart singt die Stimme etwas ruhiger
const artVon = (s) => (s.art === 3 ? 3 : 4), klemme = (x, a, b) => Math.max(a, Math.min(b, x)), hatStimme = (s) => !s.klingt || s.klingt[3];
// Tempo aus den Schlagzeiten, genauer als die gerundete Angabe am Song
function bpmVon(s) { if (s._bpm) return s._bpm; let n = 0; for (const t of s.takte) n += taktSchritte(t) / 4; const z = s.zeiten; Object.defineProperty(s, '_bpm', { value: 60 * n / (z[z.length - 1] - z[0]), configurable: true }); return s._bpm; }

/* ---------- Ein Song im Raster des Mixes ----------
   Der Plan des Arrangeurs legt die Schläge des Songs auf die Viertel des Mixes, auch halb oder doppelt gezählt und in anderer Taktart. */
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


/* ---------- Raster aller Glieder: eine Taktart für alle, jeder Song so gezählt (halb, doppelt), dass er zum vorigen passt ---------- */
function rasterAlle(m, L) {
  const S = m.glieder.map((g) => L[g.id]), drei = S.filter((s) => artVon(s) === 3).length, art = m.art || (drei * 2 > S.length ? 3 : 4); let bpm = null;
  const R = S.map((s) => { const r = raster(s, art, bpm || bpmVon(s) * (artVon(s) === art ? 1 : RUHE * (art === 3 ? 1.5 : 2 / 3))); bpm = r.eff; return r; }); return { art, S, R };
}
const qBei = (s, r, t) => r.P.qVon(G.posBei(s.zeiten, t));   // Sekunde im Song → Viertel im Raster
const taktBei = (s, r, t) => klemme(Math.floor((G.posBei(s.zeiten, t) + 1.2) / 16), 0, s.takte.length - 1);   // kurz vor der Eins zählt schon zum neuen Takt

/* ---------- Zwei Stellen aufeinanderlegen ----------
   Egal welche: Takt auf Takt, wenn beide ungefähr am selben Schlag liegen. Sonst rückt B um ganze Schläge, damit Wort auf Wort fällt. */
function stelle(ta, tb, SA, RA, SB, RB, art) {
  const xa = taktBei(SA, RA, ta), qa = qBei(SA, RA, ta) - RA.q(xa); let xb = taktBei(SB, RB, tb), ab = qBei(SB, RB, tb) - RB.q(xb) - qa;
  if (ab > art / 2 && xb + 1 < SB.takte.length) { ab -= RB.q(xb + 1) - RB.q(xb); xb++; } else if (ab < -art / 2 && xb > 0) { ab += RB.q(xb) - RB.q(xb - 1); xb--; }
  const v = Math.abs(ab) <= 1.05 ? 0 : Math.round(ab); return { ta, tb, xa, xb, v, ab: ab - v };
}

/* ---------- Wörter vergleichen ---------- */
const KLEIN = new Set('und oder der die das ein eine einen ist nicht ich du er sie es wir ihr mein dein so auf mit von zu im in an den dem für am bei uns mir dir the and you that this for are was with your all not but have just its dont got get like when what can will una que los las por con une les des est pas pour dans oh ooh yeah hey uh ah la na im me my to of on it is be we he she do no if at up or as'.split(' '));
const norm = (w) => w.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]/gu, ''), blank = (w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
// Wie es ungefähr klingt, für deutsche und englische Wörter grob gleich
const LAUT = [[/sch|sh|ch(?=[ei])/g, 'S'], [/ch|gh/g, 'x'], [/ck|q|c(?![eiy])/g, 'k'], [/ph|v|w(?=h)|pf/g, 'f'], [/th/g, 's'], [/tz|z|c/g, 's'], [/ß/g, 's'], [/eu|äu|oy|oi/g, '1'], [/ei|ai|ay|ey|igh|y$/g, '2'], [/au|ou|ow/g, '3'], [/ie|ee|ea|ih/g, 'i'], [/oo|uh/g, 'u'], [/ä/g, 'e'], [/ö/g, 'e'], [/[üy]/g, 'i'], [/([aeiou])h/g, '$1'], [/d(?=$)/g, 't'], [/b(?=$)/g, 'p'], [/g(?=$)/g, 'k'], [/e(?=[rnlm]?$)/g, ''], [/(.)\1+/g, '$1']];
const klangbild = (w) => LAUT.reduce((x, [a, b]) => x.replace(a, b), norm(w));
function gleichklang(x, y) {   // 0 bis 1
  const a = klangbild(x), b = klangbild(y); if (!a || !b) return 0; if (a === b) return 1; let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const z = [i]; for (let j = 1; j <= b.length; j++) z[j] = Math.min(v[j] + 1, z[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = z; }
  const nah = 1 - v[b.length] / Math.max(a.length, b.length), ende = (w) => /[aeiou123][^aeiou123]*$/.exec(w)?.[0] || '', ra = ende(a), reim = ra.length > 1 && ra === ende(b) ? 0.62 + 0.08 * Math.min(4, ra.length) : 0; return Math.max(nah, reim);
}

/* ---------- Übergänge finden ---------- */
function wortListe(s, r) {   // jedes Wort mit Stelle, Pausen davor und danach
  const w = s.woerter || []; return w.map((x, i) => ({ w: blank(x.w), n: norm(x.w), t: x.t, e: x.e || (w[i + 1] ? Math.min(w[i + 1].t, x.t + 0.6) : x.t + 0.5), vor: i ? x.t - (w[i - 1].e || w[i - 1].t + 0.3) : 9, nach: w[i + 1] ? w[i + 1].t - (x.e || x.t + 0.3) : 9 })).filter((x) => { const p = G.posBei(s.zeiten, x.t) / 16; return x.n && p > 0.5 && p < s.takte.length - 1; });
}
const ueberlapp = (FA, qa, FB, qb, art) => { let b = 0, w = 0; const n = 4 * art, a0 = Math.max(0, qa - n), b0 = qb - (qa - a0); if (b0 < 0) return { w: 0.4, d: 0 }; for (let d = -4; d <= 4; d++) { const k = (klang(FA, a0, FB, b0, n, -d) + klang(FB, qb, FA, qa, n, d)) / 2 - 0.02 * Math.abs(d); if (k > b) { b = k; w = d; } } return { w: b, d: w }; };   // d: B um so viel versetzt
function werte(k, m) { return 1.1 - 0.55 * Math.abs(k.ab) - (k.v ? 0.45 : 0) - (KLEIN.has(k.A.n) || KLEIN.has(k.B.n) ? 0.8 : 0) + Math.min(0.3, 0.05 * k.A.n.length) + (k.B.vor > 0.3 ? 0.25 : 0) + (k.A.nach > 0.3 ? 0.1 : 0) - 1.1 * (1 - k.gleich); }
/* Alle guten Wortpaare zwischen Glied i und i + 1. aehnlich: auch Reime und ähnlicher Klang statt nur gleicher Wörter */
function paare(m, L, i, { aehnlich = false, X = rasterAlle(m, L) } = {}) {
  const { art, S, R } = X, wa = wortListe(S[i], R[i]), wb = wortListe(S[i + 1], R[i + 1]), je = new Map(); for (const b of wb) { if (!je.has(b.n)) je.set(b.n, []); je.get(b.n).push(b); }
  const aus = [], paar = (a, b, gleich) => { const k = { ...stelle(a.t, b.t, S[i], R[i], S[i + 1], R[i + 1], art), A: a, B: b, wa: a.w, wb: b.w, gleich }; k.wert = werte(k, m); return k; }, nimm = (l) => l.sort((x, y) => y.wert - x.wert).slice(0, 8);
  const na = [...new Set(wa.map((x) => x.n))]; for (const n of na) for (const [nb, bl] of je) { const g = n === nb ? 1 : aehnlich && n.length > 2 && nb.length > 2 && !KLEIN.has(n) && !KLEIN.has(nb) ? gleichklang(n, nb) : 0; if (aehnlich ? g < 0.68 || n === nb : g < 1) continue; aus.push(...nimm(wa.filter((x) => x.n === n).flatMap((a) => bl.map((b) => paar(a, b, g))))); }
  aus.sort((x, y) => y.wert - x.wert); const oben = aus.slice(0, 90), FA = feld(S[i], R[i]), FB = feld(S[i + 1], R[i + 1]); for (const k of oben) { const o = ueberlapp(FA, R[i].q(k.xa), FB, R[i + 1].q(k.xb), art); k.klang = o.w; k.wert += 0.6 * (o.w - 0.5); } return oben.sort((x, y) => y.wert - x.wert);
}
function nahtstellen(X, i) {   // ohne Wort: A endet mit einem Teil, B beginnt mit einem
  const { art, S, R } = X, FA = feld(S[i], R[i]), FB = feld(S[i + 1], R[i + 1]), aus = []; const T = (s) => s.teile || (s.teile = G.teile(s)), ea = T(S[i]).filter((t) => t.singt && t.bis < S[i].takte.length).map((t) => t.bis), eb = T(S[i + 1]).filter((t) => t.singt).map((t) => t.von);
  for (const xa of ea.length ? ea : [Math.floor(S[i].takte.length / 2)]) for (const xb of eb.length ? eb : [0]) { const o = ueberlapp(FA, R[i].q(xa), FB, R[i + 1].q(xb), art); aus.push({ art: 'ineinander', xa, xb, v: 0, ab: 0, ta: G.zeitBei(S[i].zeiten, xa * 16), tb: G.zeitBei(S[i + 1].zeiten, xb * 16), klang: o.w, wert: 0.3 + 0.6 * (o.w - 0.5) }); } return aus;
}
const ZIEL = { kurz: 16, mittel: 28, lang: 48 };
const anfang = (s) => { const t = (s.teile || (s.teile = G.teile(s))).find((x) => x.singt), v = t ? t.von : 0; return v <= 8 ? 0 : v - 4; };
/* Die Kette vorschlagen: alle Übergänge zusammen so wählen, dass jedes Wort gut sitzt und jeder Song genug Zeit bekommt (Viterbi).
   Von Hand gewählte Übergänge (fest) bleiben. */
function schlageVor(m, L) {
  const n = m.glieder.length; m.ueber.length = Math.max(0, n - 1); if (n < 2) return m; const X = rasterAlle(m, L), { S } = X, ziel = ZIEL[m.laenge] || 28; let vor = null; const zur = [], wahl = [];
  const kosten = (a, b, s) => { const l = b - a; return l < 4 ? 9 : l < 8 ? 2.5 : 0.55 * ((l - ziel) / ziel) ** 2 + (b > s.takte.length - 2 ? 0.5 : 0); };
  for (let i = 0; i < n - 1; i++) {
    const ü = m.ueber[i]; let k; if (ü?.fest) k = [{ ...ü, wert: 2 }]; else { const alle = paare(m, L, i, { X }).filter((x) => x.wert > 0.55); k = [...alle.map((x) => ({ ...x, art: 'wort' })), ...nahtstellen(X, i)]; } wahl.push(k);
    const neu = k.map((x) => { if (!vor) return [x.wert - kosten(m.glieder[0].von ?? anfang(S[0]), x.xa, S[0]), -1]; let b = -1e9, z = 0; vor.forEach((v, j) => { const w = v - kosten(wahl[i - 1][j].xb, x.xa, S[i]); if (w > b) { b = w; z = j; } }); return [b + x.wert, z]; }); vor = neu.map((x) => x[0]); zur.push(neu.map((x) => x[1]));
  }
  let j = vor.map((v, k) => v - (S[n - 1].takte.length - wahl[n - 2][k].xb < 10 ? 2 : 0)).reduce((b, v, k, l) => (v > l[b] ? k : b), 0); for (let i = n - 2; i >= 0; i--) { if (!m.ueber[i]?.fest) m.ueber[i] = ausPaar(m, X, i, wahl[i][j]); j = zur[i][j]; } return m;
}
// Aus einem Paar wird ein Übergang. Klingen beide Songs dort zusammen, laufen sie vier Takte ineinander, sonst wechselt die Musik mit dem Wort
function ausPaar(m, X, i, k) { const nah = (k.klang ?? 0) >= 0.66, ü = { art: k.art || 'wort', xa: k.xa, xb: k.xb, v: k.v, ta: k.ta, tb: k.tb, musik: k.v ? 0 : k.art === 'ineinander' ? (k.xb >= 4 ? -4 : 0) : nah && k.xb >= 4 ? -4 : 0 }; buendig(ü, X, i); if (k.wa) { ü.wa = k.wa; ü.wb = k.wb; } return ü; }
// Setzt B schon vor dem Wort von A ein, hört A genau dann auf: kein Doppeltsingen
function buendig(ü, X, i) { const [sa, sb, ra, rb] = [X.S[i], X.S[i + 1], X.R[i], X.R[i + 1]], qb = qBei(sb, rb, ü.tb) - rb.q(ü.xb) + ra.q(ü.xa) - ü.v; if (qb < qBei(sa, ra, ü.ta)) ü.ta = ra.sek(qb); }
/* Eine Seite von Hand auf eine Stelle setzen. Mit Wort: beide Stellen werden neu aufeinandergelegt.
   Ohne (Ziehen, kleine Schritte): Solange die Stellen weniger als gut einen halben Schlag auseinander liegen, bleiben beide Songs, wie sie sind, nur der Schnitt wandert. */
function setze(m, L, i, seite, t, wort) {
  const X = rasterAlle(m, L), ü = m.ueber[i], S = X.S[i + (seite === 'b')], alt = ü['w' + seite]; t = klemme(t, S.zeiten[0], S.zeiten[S.zeiten.length - 1] - 1); ü['t' + seite] = t; const qa = qBei(X.S[i], X.R[i], ü.ta) - X.R[i].q(ü.xa), qb = qBei(X.S[i + 1], X.R[i + 1], ü.tb) - X.R[i + 1].q(ü.xb) - ü.v;
  if (wort || Math.abs(qb - qa) > 0.6) { const { xa, xb, v } = stelle(ü.ta, ü.tb, X.S[i], X.R[i], X.S[i + 1], X.R[i + 1], X.art); Object.assign(ü, { xa, xb, v }); if (wort) buendig(ü, X, i); } const w = wort || wortListe(X.S[i + (seite === 'b')], X.R[i + (seite === 'b')]).find((x) => Math.abs(x.t - t) < 0.3)?.w; ü['w' + seite] = w || ''; if (alt && !w) ü['w' + seite] = ''; ü.fest = 1; return ü;
}
/* Nach Umsortieren, Hinzufügen, Entfernen: Übergänge zwischen denselben Nachbarn bleiben, neue werden vorgeschlagen */
const paarId = (m, i) => m.glieder[i].uid + '>' + m.glieder[i + 1].uid;
function ordne(m, L, neu = false) { const da = new Map((m.ueber || []).filter(Boolean).map((ü) => [ü.paar, ü])), war = []; m.ueber = m.glieder.slice(1).map((_, i) => { const ü = da.get(paarId(m, i)); return ü && (!neu || ü.fest) ? ü : undefined; }); m.ueber.forEach((ü) => { if (ü && !ü.fest) { ü.fest = 1; war.push(ü); } }); schlageVor(m, L); for (const ü of war) delete ü.fest; m.ueber.forEach((ü, i) => { ü.paar = paarId(m, i); }); return m; }
function nimmPaar(m, L, i, k) { m.ueber[i] = { ...ausPaar(m, rasterAlle(m, L), i, k), fest: 1, paar: paarId(m, i) }; return m.ueber[i]; }

/* ---------- Tonarten ----------
   Jeder Song darf bis zu drei Halbtöne rücken, damit er zum Nachbarn passt. Unverändert klingt er am besten, darum kostet jeder Halbton. */
function toene(m, X, spannen) {
  const { S, R, art } = X, n = S.length, D = [-3, -2, -1, 0, 1, 2, 3], hand = m.glieder.map((g) => g.tr); let vor = D.map((d) => (hand[0] === undefined ? 0.05 * Math.abs(d) : d ? 9 : 0)); const zur = [];
  for (let i = 1; i < n; i++) { const ü = m.ueber[i - 1], FA = feld(S[i - 1], R[i - 1]), FB = feld(S[i], R[i]), qa = R[i - 1].q(ü.xa), qb = R[i].q(ü.xb), k = 4 * art, a0 = Math.max(0, qa - k), b0 = Math.max(0, qb - k), je = new Map(), gew = ü.musik ? 0.9 : 0.35, h = (d) => { if (!je.has(d)) je.set(d, 1 - (klang(FA, a0, FB, b0, k, -d) + klang(FB, qb, FA, qa, k, d)) / 2); return je.get(d); }, neu = D.map((d) => { let b = 1e9, z = 0; D.forEach((e, j) => { const w = vor[j] + gew * h(d - e); if (w < b) { b = w; z = j; } }); return [b + (hand[i] === undefined ? 0.05 * Math.abs(d) : d ? 9 : 0), z]; }); vor = neu.map((x) => x[0]); zur.push(neu.map((x) => x[1])); }
  let j = vor.indexOf(Math.min(...vor)); const t = []; for (let i = n - 1; i >= 0; i--) { t[i] = D[j]; if (i) j = zur[i - 1][j]; } return t.map((x, i) => (hand[i] ?? x) + (m.tr || 0));
}

/* ---------- Musik eines anderen Songs unter diese Stimme legen ----------
   In Stücken von acht Takten die Stellen suchen, deren Akkorde und Lautstärke passen, möglichst am Stück weiter. */
const pcache = new WeakMap();
function partnerWege(s, r, qs, n, t, p, art) {
  let c = pcache.get(s); if (!c) pcache.set(s, c = new Map()); const key = [p.id, p.v || 0, qs, n, t, art].join('|'); if (c.has(key)) return c.get(key); const rp = raster(p, art, r.eff), FS = feld(s, r), FP = feld(p, rp), T = p.teile || (p.teile = G.teile(p)), stellen = []; for (const x of T) for (let a = x.von; a < x.bis; a += 4) stellen.push(a);
  const st = []; for (let b = 0; b < n; b += 8) st.push({ b, n: Math.min(8, n - b) }); const mittel = (f, q, l) => { let x = 0, k = 0; for (let i = Math.max(0, Math.round(q)); i < q + l && i < f.length; i++) { x += f[i]; k++; } return k ? x / k : 0; }; let best = null;
  for (let tp = -6; tp <= 6; tp++) {
    let vor = null; const zur = [], reihen = st.map((k) => { const l = k.n * art, qv = qs + k.b * art, lv = mittel(FS.laut, qv, l); return stellen.map((a) => { const q = rp.q(a), la = mittel(FP.laut, q, l), w = klang(FS, qv, FP, q, l, t - tp); return { a, q, l, k: w, w: w - 0.25 * Math.abs(la - lv) - (la < 0.15 ? 0.5 : 0) - 0.3 * schief(FP, q, l, art, rp) - (q + l > rp.P.ende + 0.01 ? 0.6 : 0) }; }); });
    reihen.forEach((z, i) => { const neu = z.map((x) => { let b = 0, w = -1; if (vor) { b = -1e9; vor.forEach((v, j) => { const y = reihen[i - 1][j], u = v + (Math.abs(y.q + y.l - x.q) < 0.02 ? 0.09 : y.a === x.a ? -0.05 : 0); if (u > b) { b = u; w = j; } }); } return [b + x.w, w]; }); vor = neu.map((x) => x[0]); zur.push(neu.map((x) => x[1])); });
    let j = vor.indexOf(Math.max(...vor)); const wert = vor[j] / st.length - 0.015 * Math.abs(tp); if (best && wert <= best.wert) continue; const w = []; for (let i = st.length - 1; i >= 0; i--) { w[i] = { ...reihen[i][j], b: st[i].b, n: st[i].n }; j = zur[i][j]; } best = { wert, tp, stuecke: w, klang: w.reduce((x, y) => x + y.k, 0) / w.length };
  }
  best.r = rp; c.set(key, best); return best;
}

/* ---------- Die Band ----------
   Aus den Akkorden, die gerade gelten, wird ein kleiner Song, den der Arrangeur in jedem Stil spielt. */
function gemisch(quellen, s, r, qs, n, art, titel) {   // quellen: [{ s, r, q, b: ab Takt, n: Takte, t: Halbtöne }]
  const takte = [], zeiten = [], bass = [], laut = [], sek = 60 / r.eff;
  for (const x of quellen) {
    for (let j = 0; j < x.n; j++) {
      const c = [], p = [], w = []; for (let st = 0; st < art * 4; st += 2) { const q = x.q + j * art + st / 4; if (q >= x.r.P.ende - 0.01 || q < 0) { if (!c.length) { c.push(null); p.push(0); w.push(''); } continue; } const ps = Math.floor(x.r.P.pVonQ(q + 0.05)), tk = x.s.takte[ps >> 4], k = tk ? G.akkordIndex(tk, ps & 15) : 0, a = tk ? tk.c[k] : null, y = a && { ...a, r: mod12(a.r + x.t) }; if (c.length && G.gleich(y, c[c.length - 1])) continue; const g = a && tk.w?.[k]; c.push(y); p.push(st); w.push(g ? Array.from({ length: 12 }, (_, z) => g[mod12(z - x.t)]).join('') : ''); }
      takte.push({ c, p, w, ...(art === 3 ? { n: 12 } : {}) }); for (let k = 0; k < 4; k++) zeiten.push(((x.b + j) * art + Math.min(k, art)) * sek);
      const ort = (R, q) => Math.floor(R.P.pVonQ(klemme(q + 0.1, 0, R.P.ende - 0.1)) / 16), l1 = ort(x.r, x.q + j * art), l2 = ort(r, qs + (x.b + j) * art); laut.push([x.s.laut?.[l1]?.[0] ?? 0.7, s.laut?.[l2]?.[1] ?? 0.7]);
    }
    for (const y of x.s.bass || []) { const q = x.r.P.qVon(y.p) - x.q, e = x.r.P.qVon(y.p + y.d) - x.q; if (q < -0.01 || q >= x.n * art) continue; const z = (u) => { const tk = Math.floor(u / art + 1e-6); return (x.b + tk) * 16 + Math.round((u - tk * art) * 4); }; bass.push({ ...y, p: z(q), d: Math.max(1, z(Math.min(e, x.n * art)) - z(q)), m: y.m + x.t }); }
  }
  zeiten.push(n * art * sek); const teile = []; for (let b = 0; b < n; b += 8) { const e = n - b < 12 ? n : b + 8, l = laut.slice(b, e).reduce((x, y) => x + y[0], 0) / (e - b); teile.push({ von: b, bis: e, k: teile.length, name: String(teile.length + 1), art: 'Teil', singt: true, stark: l > 0.8, l }); if (e === n) break; }
  const t = quellen[0].s.tonart || { r: 0, moll: false }; return { titel, art, bpm: r.eff, takte, zeiten, bass, laut, teile, mel: [], tonart: { ...t, r: mod12(t.r + quellen[0].t) } };
}

/* ---------- Der Plan: was klingt wann ---------- */
const schicht = new WeakMap();
// Geglättete Sekunden je Viertel: Der Mix folgt dem Song, nicht dem Zittern des Gehörs
function puls(s, r) { if (schicht.has(r)) return schicht.get(r); const n = Math.floor(r.P.ende), x = Float64Array.from({ length: n + 1 }, (_, q) => r.sek(q)), y = x.map((_, q) => { const h = Math.min(4, q, n - q); let a = 0; for (let j = -h; j <= h; j++) a += x[q + j]; return a / (2 * h + 1); }), d = 60 / r.eff, f = (q) => { q = Math.floor(q); return q >= 0 && q < n ? y[q + 1] - y[q] : d; }; schicht.set(r, f); return f; }
function plan(m, L) {
  const X = rasterAlle(m, L), { art, S, R } = X, n = S.length, t = toene(m, X), off = [], c = [], G4 = 4 * art; if (!n) return null;
  // Schichten aneinanderlegen
  const von0 = klemme(m.glieder[0].von ?? anfang(S[0]), 0, S[0].takte.length - 2); off[0] = -R[0].q(von0); for (let i = 1; i < n; i++) { const ü = m.ueber[i - 1]; c[i] = off[i - 1] + R[i - 1].q(ü.xa); off[i] = c[i] - R[i].q(ü.xb) - ü.v; }
  const letzt = n - 1, ab = letzt ? m.ueber[letzt - 1].xb : von0, bisAuto = (() => { const z = ab + Math.max(16, (ZIEL[m.laenge] || 28) * (n === 1 ? 2.5 : 1.3)), T = S[letzt].teile || (S[letzt].teile = G.teile(S[letzt])), e = T.map((x) => x.bis).filter((x) => x > ab + 7); return e.reduce((b, x) => (Math.abs(x - z) < Math.abs(b - z) ? x : b), S[letzt].takte.length); })(), bis = klemme(m.glieder[letzt].bis ?? bisAuto, ab + 2, S[letzt].takte.length), ende = off[letzt] + R[letzt].q(bis);
  // Wo wechseln Musik und Stimme?
  const lagen = m.glieder.map((g, i) => ({ i, g, s: S[i], r: R[i], off: off[i], t: t[i] })); lagen[0].me = lagen[0].ve = 0; lagen[letzt].ma = lagen[letzt].va = ende;
  for (let i = 1; i < n; i++) {
    const ü = m.ueber[i - 1], x = lagen[i - 1], y = lagen[i]; let k = ü.musik || 0; while (k < 0 && (ü.xb + k < 0 || c[i] - ü.v + k * art < (i > 1 ? x.me : 0) + art)) k++; while (k > 0 && ü.xa + k > S[i - 1].takte.length) k--; ü.geht = k; y.me = x.ma = off[i] + R[i].q(ü.xb) + k * art;
    const qa = off[i - 1] + qBei(S[i - 1], R[i - 1], ü.ta), qb = off[i] + qBei(S[i], R[i], ü.tb); y.ve = qb; if (ü.beide) { const w = wortListe(S[i - 1], R[i - 1]).find((w) => Math.abs(w.t - ü.ta) < 0.35); x.va = off[i - 1] + qBei(S[i - 1], R[i - 1], w ? w.e : ü.ta + 0.5); } else x.va = qa; ü.qa = qa; ü.qb = qb; ü.c = c[i];
  }
  // Kommt ein Song zu kurz, weil Übergaben zu dicht liegen, bleibt er still statt rückwärts zu laufen
  for (let i = 0; i < n; i++) { const x = lagen[i]; x.ma = Math.max(x.me, x.ma); x.va = Math.max(x.ve, x.va); if (lagen[i + 1]) lagen[i + 1].me = Math.max(lagen[i + 1].me, x.ma); }
  // Tempo: Jeder Song läuft in seinem eigenen, um die Übergabe herum gleitet es über acht Takte
  const N = Math.ceil(ende) + 2 * G4, Z = new Float64Array(N + 1), P = lagen.map((x) => puls(x.s, x.r)), schub = m.tempo || 1, gleit = []; for (let i = 1; i < n; i++) { const g = Math.min(G4, Math.max(art, (c[i] - (c[i - 1] ?? 0)) / 2), Math.max(art, ((c[i + 1] ?? ende) - c[i]) / 2)); gleit[i] = [c[i] - g, c[i] + g]; }
  for (let q = 0; q < N; q++) { let i = 0; while (i + 1 < n && q >= gleit[i + 1][1]) i++; let d = P[i](q - off[i]); if (i + 1 < n && q >= gleit[i + 1][0]) { const w = (q + 0.5 - gleit[i + 1][0]) / (gleit[i + 1][1] - gleit[i + 1][0]); d += w * (P[i + 1](q - off[i + 1]) - d); } Z[q + 1] = Z[q] + d / schub; }
  const zeit = (q) => { if (q <= 0) return q * (Z[1] - Z[0]); const j = Math.min(N - 1, Math.floor(q)); return Z[j] + (q - j) * (Z[j + 1] - Z[j]); }, qVon = (s) => { let a = 0, b = N; if (s <= 0) return s / (Z[1] - Z[0]); while (b - a > 1) { const h = (a + b) >> 1; if (Z[h] <= s) a = h; else b = h; } return a + (s - Z[a]) / (Z[a + 1] - Z[a]); };
  const F = { art, n: ende, zeit, qVon, dauer: zeit(ende), lagen, ueber: m.ueber.map((ü) => ({ ...ü })), segs: [], baender: [], einsen: [], schub };
  for (const x of lagen) { const q1 = x.i === letzt ? ende : lagen[x.i + 1].me; for (let k = 0; k < x.s.takte.length; k++) { const q = x.off + x.r.q(k); if (q >= x.me - 0.01 && q < q1 - 0.01 && Math.abs(q - Math.round(q)) < 0.02) F.einsen.push(Math.round(q)); } }
  // Musik
  const kanten = gleit.filter(Boolean).flat(), zuege = [], zug = (z) => { if (z.q1 - z.q0 > 0.05) zuege.push(z); };
  for (const x of lagen) {
    if (x.ma - x.me < 0.1) { x.wer = { begleitung: 'aus', bass: 'aus', drums: 'aus' }; continue; } const g = x.g, p = g.partner && L[g.partner], wer = x.wer = {}; for (const k of MUSIK) { let w = g.spur?.[k] || 'eigen'; if (w === 'eigen' && x.r.wechsel) w = 'band'; if (w === 'partner' && (!p || raster(p, art, x.r.eff).wechsel)) w = 'band'; if ((w === 'eigen' && x.s.klingt && !x.s.klingt[STEM[k]]) || (w === 'partner' && p.klingt && !p.klingt[STEM[k]])) w = 'aus'; wer[k] = w; }
    const nT = Math.max(1, Math.ceil((x.ma - x.me) / art - 0.01)), qs = x.me - x.off, W = MUSIK.some((k) => wer[k] === 'partner') ? partnerWege(x.s, x.r, qs, nT, x.t, p, art) : null; x.weg = W;
    const ü0 = m.ueber[x.i - 1], ü1 = m.ueber[x.i], weich = (ü, k) => (ü?.art === 'ineinander' && k === 'begleitung' ? 2 * art : 0), vorn = (k) => Math.min(weich(ü0, k), qs, x.me), hinten = (k) => Math.min(weich(ü1, k), Math.max(0, x.r.P.ende - (x.ma - x.off)));
    for (const k of MUSIK) if (wer[k] === 'eigen') zug({ k, l: x, s: x.s, r: x.r, q0: qs - vorn(k), q1: x.ma - x.off + hinten(k), ziel: x.me - vorn(k), ein: 2 * vorn(k), aus: 2 * hinten(k), t: x.t, uid: g.uid }); else if (wer[k] === 'partner') for (const w of W.stuecke) zug({ k, l: x, s: p, r: W.r, q0: w.q, q1: Math.min(W.r.P.ende, w.q + Math.min(w.l, x.ma - x.me - w.b * art)), ziel: x.me + w.b * art, t: W.tp + (m.tr || 0), uid: g.uid });
    if (MUSIK.some((k) => wer[k] === 'band')) { const fremd = W && (wer.begleitung === 'partner' || wer.bass === 'partner'), Q = fremd ? W.stuecke.map((w) => ({ s: p, r: W.r, q: w.q, b: w.b, n: w.n, t: W.tp + (m.tr || 0) })) : [{ s: x.s, r: x.r, q: qs, b: 0, n: nT, t: x.t }], stil = A.STILE[g.stil] ? g.stil : 'pop', B0 = gemisch(Q, x.s, x.r, qs, nT, art, x.s.titel), mal = A.plan(B0, A.STILE[stil], { art }).mal, B = A.baue(B0, { stil, art, bpm: x.r.eff * mal }); F.baender.push({ i: x.i, uid: g.uid, B, wer, stil, me: x.me, ma: x.ma, zeit: (q) => zeit(x.me + q / B.mal), key: [g.uid, stil].join() }); }
  }
  // Stimmen: an einer Übergabe genau dort schneiden, wo die Stellen liegen. Sonst Auftakt mitnehmen und Silben ausklingen lassen
  for (const x of lagen) {
    if (x.g.stumm || !hatStimme(x.s) || x.va - x.ve < 0.1) continue; const s = x.s, r = x.r, gs = s.gesangSpur || '', singt = (q) => +(gs[Math.round(r.P.pVonQ(q + 0.02))] || 0) >= 2, frei = (ü) => ü && ü.art !== 'wort'; let q0 = x.ve - x.off, q1 = x.va - x.off;
    if (frei(m.ueber[x.i - 1])) { let v = 0; while (v < art && singt(q0 - v - 0.25)) v += 0.25; if (v < art && q0 - v > 0) q0 -= v; } if (frei(m.ueber[x.i])) { let v = 0; while (v < 2 && singt(q1 + v)) v += 0.25; if (v < 2) q1 = Math.min(r.P.ende, q1 + v); }
    x.stimme = [q0 + x.off, q1 + x.off]; zug({ k: 'stimme', l: x, s, r, q0: Math.max(0, q0), q1: Math.min(r.P.ende, q1), ziel: Math.max(0, q0) + x.off, t: x.t, uid: x.g.uid, singt });
  }
  // In handliche Stücke teilen: an den Kanten des Gleitens (dazwischen bleibt die Aufnahme unberührt) und spätestens nach sechzehn Takten
  for (const z of zuege) {
    const e = z.ziel + z.q1 - z.q0, st = kanten.filter((k) => k > z.ziel + art && k < e - art).sort((a, b) => a - b), alle = [z.ziel]; for (const k of [...st, e]) { let a = alle[alle.length - 1]; while (k - a > 24 * art) alle.push(a += 16 * art); if (k < e) alle.push(k); }
    // Die Stimme nur in Pausen teilen
    const kt = z.singt ? alle.slice(1).map((k) => { const q = k - z.ziel + z.q0; for (let d = 0; d <= 2 * art; d += 0.25) for (const y of [q - d, q + d]) if (!z.singt(y) && !z.singt(y - 0.25)) return k + y - q; return null; }).filter((k) => k !== null) : alle.slice(1), G_ = [z.ziel, ...kt.filter((k, i, l) => k > (i ? l[i - 1] : z.ziel) + 1 && k < e - 1), e];
    for (let i = 0; i + 1 < G_.length; i++) { const y = { ...z, q0: z.q0 + G_[i] - z.ziel, q1: z.q0 + G_[i + 1] - z.ziel, ziel: G_[i], ein: i ? 0 : z.ein || 0, aus: i + 2 < G_.length ? 0 : z.aus || 0, id: z.s.id, stem: STEM[z.k], ht: z.k === 'drums' ? 0 : z.t }; delete y.singt; karte(y, F); F.segs.push(y); }
  }
  F.segs.sort((a, b) => a.sekZiel - b.sekZiel); F.ueber.forEach((ü, i) => { ü.urteil = urteil(F, m, i, X); }); return F;
}
// Zeitkarte eines Stücks: ein Anker je Schlag (in anderer Taktart je Achtel). Läuft die Aufnahme schon im Tempo des Mixes, bleibt sie unberührt.
function karte(z, F) {
  const { s, r } = z, Z0 = F.zeit(z.ziel), t0 = r.sek(z.q0), t1 = r.sek(z.q1), kopf = Math.min(t0, 0.03), l = [[t0, 0]], je = r.wechsel ? 2 : 4, p0 = Math.ceil(r.P.pVonQ(z.q0) / je + 0.02), p1 = r.P.pVonQ(z.q1) / je - 0.02;
  for (let i = p0; i < p1; i++) { const p = i * je; if ((p & 15) >= taktSchritte(s.takte[p >> 4])) continue; const a = G.zeitBei(s.zeiten, p), b = F.zeit(z.ziel + r.P.qVon(p) - z.q0) - Z0, v = l[l.length - 1]; if (a > v[0] + 0.03 && b > v[1] + 0.03) l.push([a, b]); }
  const v = l[l.length - 1], e = F.zeit(z.ziel + z.q1 - z.q0) - Z0; if (t1 > v[0] + 0.03) l.push([t1, e]); else if (l.length > 1) l[l.length - 1] = [t1, e]; else l.push([t0 + 0.03, 0.03]);
  const roh = z.ht === 0 && !r.wechsel && l.every(([a, b]) => Math.abs(a - t0 - b) < 0.018), f = roh ? 1 : (l[1][1] - l[0][1]) / (l[1][0] - l[0][0]), y = l[l.length - 2], w = l[l.length - 1], fe = roh ? 1 : (w[1] - y[1]) / (w[0] - y[0]);
  z.von = t0 - kopf; z.bis = t1 + 0.12; z.kopf = kopf * f; z.dauer = e; z.roh = roh; z.sekZiel = Z0; z.zug = (t1 - t0) / e; if (z.ein) z.ein = F.zeit(z.ziel + z.ein) - Z0; if (z.aus) z.aus = e - (F.zeit(z.ziel + z.q1 - z.q0 - z.aus) - Z0);
  z.karte = roh ? null : [[0, 0], ...l.map(([a, b]) => [a - z.von, b + z.kopf]), [z.bis - z.von, e + z.kopf + 0.12 * fe]].filter(([a, b], i, K) => !i || (a > K[i - 1][0] + 1e-4 && b > K[i - 1][1] + 1e-4));
  z.toene = r.wechsel ? (s.mel || []).map((n) => G.zeitBei(s.zeiten, n.p + (n.o || 0)) - z.von).filter((t) => t > 0 && t < z.bis - z.von) : undefined; let h = 0; for (const [, b] of z.karte || []) h = (h * 31 + Math.round(b * 2000)) | 0; z.key = [z.id, s.v || 0, z.stem, z.von.toFixed(3), z.bis.toFixed(3), z.ht, roh ? 'roh' : h].join('|');
}

/* ---------- Passt das? Ehrliche Auskunft je Übergang ---------- */
function urteil(F, m, i, X) {
  const ü = m.ueber[i], x = F.lagen[i], y = F.lagen[i + 1], { art } = X, FA = feld(x.s, x.r), FB = feld(y.s, y.r), qa = x.r.q(ü.xa), qb = y.r.q(ü.xb), k = Math.max(1, Math.abs(ü.geht)) * art, d = y.t - x.t, h = ü.geht < 0 ? klang(FA, Math.max(0, qa - k), FB, Math.max(0, qb - k), k, -d) : ü.geht > 0 ? klang(FB, qb, FA, qa, k, d) : null, tempo = y.r.eff / x.r.eff, luecke = F.zeit(ü.qb) - F.zeit(ü.qa);
  const kurz = [x, y].find((l) => l.va - l.ve < 4 * art), g = []; if (kurz) g.push(`„${kurz.s.titel}“ singt hier nur kurz`); if (Math.abs(Math.log2(tempo)) > 0.22) g.push(`Tempo springt von ${Math.round(x.r.eff)} auf ${Math.round(y.r.eff)}`); if (h !== null && h < 0.5) g.push('die Harmonien reiben sich'); if (ü.art === 'wort' && luecke > 0.9) g.push(`${luecke.toFixed(1).replace('.', ',')} s Pause vor dem Einsatz`); if (ü.art === 'wort' && !ü.beide && luecke < -0.6) g.push(`beide singen ${(-luecke).toFixed(1).replace('.', ',')} s zugleich`);
  return { stufe: g.length > 1 || kurz ? 'schwer' : g.length ? 'geht' : 'gut', gruende: g, klang: h, tempo, d, luecke };
}
return { STEM, MUSIK, ZIEL, bpmVon, artVon, hatStimme, raster, rasterAlle, feld, klang, norm, gleichklang, wortListe, paare, stelle, setze, ordne, nimmPaar, schlageVor, plan, qBei, taktBei };
})();
if (typeof module !== 'undefined') module.exports = Kette;
