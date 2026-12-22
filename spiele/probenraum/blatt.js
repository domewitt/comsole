/* Probenraum: das Akkordblatt als Daten (Teile, Zeilen, Akkorde über der richtigen Silbe), Griffbilder und Export.
   Reine Rechnung ohne Seite, läuft auch im Prüfstand. */
'use strict';
if (typeof module !== 'undefined') globalThis.Geruest = require('./geruest.js');
const Blatt = (() => {
const { mod12, intervalle, taktSchritte, lagen, akkordBei, gleich } = Geruest;
/* ---------- Namen. Deutsch: H und B, international: B und Bb. Kreuz oder Be nach Tonart ---------- */
const NAMEN = { de: [['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'H'], ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B', 'H']], en: [['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']] };
const ZUSATZ = { '7': '7', maj7: 'maj7', min7: '7', dim: 'dim', aug: '+', sus2: 'sus2', sus4: 'sus4', dim7: 'dim7', hdim7: '7♭5', min6: '6', maj6: '6', minmaj7: 'maj7' };
const mitBe = (t) => [5, 10, 3, 8, 1, 6].includes(mod12(t.r + (t.moll ? 3 : 0)));
const o = { international: false };
const tonName = (pc, tonart) => NAMEN[o.international ? 'en' : 'de'][tonart && mitBe(tonart) ? 1 : 0][mod12(pc)];
const verschoben = (t, tr) => t && { ...t, r: mod12(t.r + tr) };
function name(a, tonart, tr = 0) { if (!a) return '–'; const ohneM = ['dim', 'dim7', 'hdim7', 'aug'].includes(a.q); return tonName(a.r + tr, verschoben(tonart, tr)) + ((a.m && !ohneM) || a.q === 'hdim7' ? 'm' : '') + (a.q ? ZUSATZ[a.q] || '' : ''); }
const tonartName = (t, tr = 0) => (t ? `${tonName(t.r + tr, verschoben(t, tr))}-${t.moll ? 'Moll' : 'Dur'}` : '');

/* ---------- Aufbau ---------- */
// Akkordwechsel in [von, bis): [{p, a}]. Fällt im selben Takt nur die Septime wieder weg (Fm7 Fm), bleibt es ein Akkord. Der erste Eintrag ist der Akkord, der am Anfang schon klingt.
function wechsel(s, von, bis) { const w = []; let vor; for (let p = von; p < bis; p++) { if (p % 16 >= taktSchritte(s.takte[p >> 4])) continue; const a = akkordBei(s, p); if (!w.length || !gleich(a, vor)) { const l = w[w.length - 1]; if (!(l && a && l.a && l.a.q && !a.q && l.a.r === a.r && !l.a.m === !a.m && l.p >> 4 === p >> 4)) w.push({ p, a }); } vor = a; } return w; }
// An welchem Zeichen der Textzeile steht der Akkord? Mit Wortzeiten genau, sonst nach Anteil. Immer am Wortanfang.
function stellen(z, w) {
  const x = z.x, wo = [...x.matchAll(/\S+/g)].map((m) => m.index), st = w.map((c) => {
    let k = 0; if (z.w && z.w.length === wo.length) z.w.forEach((q, i) => { if (q <= c.p + 1) k = i; }); else { const c0 = (c.p - z.von) / Math.max(1, z.bis - z.von) * x.length; wo.forEach((i, j) => { if (i <= c0 + 1) k = j; }); }
    return { ...c, k };
  });
  // Zwei Wechsel am selben Wort: der spätere rückt ans nächste, nach dem letzten Wort stehen sie dahinter
  for (let i = 1; i < st.length; i++) if (st[i].k <= st[i - 1].k) st[i].k = st[i - 1].k + 1;
  return st.map((c) => ({ p: c.p, a: c.a, i: wo[c.k] ?? x.length }));
}
// Der Song als Blatt: [{ name, art, von, bis (Takte), zeilen: [{ von, bis (Schritte), x?, akk: [{p, a, i}], takte?: [{p, bis, w}] }] }]
function aufbau(s) {
  const n16 = s.takte.length * 16, teile = (s.teile || Geruest.teile(s)).map((t) => ({ ...t, zeilen: [] })), text = [...(s.text || [])].filter((z) => z.x && z.p < n16).sort((a, b) => a.p - b.p);
  const zeilen = text.map((t, i) => { const letztes = t.w && t.w.length ? t.w[t.w.length - 1] + 6 : t.p + 40, bis = Math.min(n16, text[i + 1] ? text[i + 1].p : n16, Math.max(t.p + 12, letztes, text[i + 1] && text[i + 1].p - t.p <= 72 ? text[i + 1].p : 0)); return { von: t.p, bis, x: t.x, w: t.w }; });
  // Eine Zeile mit Auftakt gehört zu dem Teil, in dem ihr größter Teil klingt
  const teilVon = (z) => { const t = teile.findIndex((x) => z.von < x.bis * 16); const n = teile[t + 1]; return n && n.von * 16 - z.von <= 12 && z.bis > n.von * 16 + 8 ? t + 1 : t; };
  const ohneText = (t, a, b) => {   // Takte ohne Text: vier je Zeile, ganze Takte
    let i = Math.ceil(a / 16 - 0.26); const e = Math.floor(b / 16 + 0.26); for (; i < e; i += 4) { const bis = Math.min(e, i + 4), l = []; for (let k = Math.max(0, i); k < bis; k++) l.push({ p: k * 16, bis: k * 16 + taktSchritte(s.takte[k]), w: wechsel(s, k * 16, k * 16 + 16) }); if (l.length) t.zeilen.push({ von: l[0].p, bis: bis * 16, takte: l }); }
  };
  let pos = 0, k = 0;
  const fuelle = (bis) => { while (k < teile.length && pos < bis) { const t = teile[k], e = Math.min(bis, t.bis * 16); if (e > pos) ohneText(t, pos, e); pos = Math.max(pos, e); if (pos >= t.bis * 16) k++; else break; } };
  for (const z of zeilen) { const t = teilVon(z); if (z.von - pos >= 14) fuelle(z.von); if (t > k) k = t; z.akk = stellen(z, wechsel(s, z.von, z.bis)); teile[Math.max(0, t)].zeilen.push(z); pos = Math.max(pos, z.bis); }
  fuelle(n16);
  // Lückenlos: Jede Zeile gilt bis zur nächsten, so findet der Mitlauf immer eine
  const alle = teile.flatMap((t) => t.zeilen); alle.forEach((z, i) => { z.gilt = i + 1 < alle.length ? alle[i + 1].von : n16; });
  return teile;
}

/* ---------- Griffbilder ---------- */
// Gitarre: Bünde der sechs Saiten von tief nach hoch, -1 = nicht spielen. Offene Griffe zuerst, sonst verschiebbare Formen.
const OFFEN = { '0': 'x32010', '2': 'xx0232', '4': '022100', '7': '320003', '9': 'x02220', '5': '133211', '2m': 'xx0231', '4m': '022000', '9m': 'x02210',
  '0.7': 'x32310', '2.7': 'xx0212', '4.7': '020100', '7.7': '320001', '9.7': 'x02020', '11.7': 'x21202', '2.min7': 'xx0211', '4.min7': '020000', '9.min7': 'x02010', '0.maj7': 'x32000', '2.maj7': 'xx0222', '5.maj7': 'xx3210', '7.maj7': '320002', '9.maj7': 'x02120', '4.maj7': '021100',
  '2.sus4': 'xx0233', '4.sus4': '022200', '9.sus4': 'x02230', '2.sus2': 'xx0230', '9.sus2': 'x02200' };
const X = null, FORM = {   // [Form mit Grundton auf der tiefen E-Saite, auf der A-Saite]
  '': [[0, 2, 2, 1, 0, 0], [X, 0, 2, 2, 2, 0]], m: [[0, 2, 2, 0, 0, 0], [X, 0, 2, 2, 1, 0]], '7': [[0, 2, 0, 1, 0, 0], [X, 0, 2, 0, 2, 0]], min7: [[0, 2, 0, 0, 0, 0], [X, 0, 2, 0, 1, 0]], maj7: [[0, X, 1, 1, 0, X], [X, 0, 2, 1, 2, 0]],
  sus4: [[0, 2, 2, 2, 0, 0], [X, 0, 2, 2, 3, 0]], sus2: [null, [X, 0, 2, 2, 0, 0]], dim: [null, [X, 0, 1, 2, 1, X]], dim7: [null, [X, 0, 1, -1, 1, X]], hdim7: [null, [X, 0, 1, 0, 1, X]], maj6: [null, [X, 0, 2, 2, 2, 2]], min6: [null, [X, 0, X, -1, 1, 0]], aug: [null, [X, 0, 3, 2, 2, X]], minmaj7: [null, [X, 0, 2, 1, 1, 0]] };
function gitarre(a, tr = 0) {
  const r = mod12(a.r + tr), k = a.q ? `${r}.${a.q}` : r + (a.m ? 'm' : ''); if (OFFEN[k]) return [...OFFEN[k]].map((c) => (c === 'x' ? -1 : +c));
  const [e, h] = FORM[a.q && FORM[a.q] ? a.q : a.m ? 'm' : ''], tief = (f) => (Math.min(0, ...f.filter((x) => x !== X)) < 0 ? 1 : 0);
  const lege = (f, leer) => { if (!f) return null; let b = mod12(r - leer); if (b < tief(f)) b += 12; return { b, g: f.map((x) => (x === X ? -1 : x + b)) }; };
  const x = lege(e, 4), y = lege(h, 9); return (!x ? y : !y ? x : x.b <= y.b ? x : y).g;
}
const klavier = (a, tr = 0) => intervalle(a).map((i) => mod12(a.r + tr) + i);

/* ---------- Export ---------- */
function chordpro(s, tr = 0) {
  const z = [`{title: ${s.titel || 'Song'}}`, `{key: ${s.tonart ? tonName(s.tonart.r + tr, verschoben(s.tonart, tr)) + (s.tonart.moll ? 'm' : '') : ''}}`, `{tempo: ${Math.round(s.bpm || 0)}}`, `{time: ${s.art === 3 ? '3/4' : '4/4'}}`, ''], n = (a) => name(a, s.tonart, tr).replace('♯', '#').replace('♭', 'b').replace('–', 'N.C.');
  for (const t of aufbau(s)) {
    z.push(`{comment: ${t.name}}`);
    for (const l of t.zeilen) if (l.takte) z.push('| ' + l.takte.map((b) => b.w.map((w) => `[${n(w.a)}]`).join(' ')).join(' | ') + ' |'); else { let x = '', i = 0; for (const c of l.akk) { x += l.x.slice(i, c.i) + (c.i >= l.x.length ? ' ' : '') + `[${n(c.a)}]`; i = c.i; } z.push(x + l.x.slice(i)); }
    z.push('');
  }
  return z.join('\n');
}
// Die Fassung als Standard-MIDI-Datei (Typ 1): genau das, was die Band spielt, auf festem Raster
const GM = { klavier: 0, epiano: 4, vibra: 11, orgel: 18, akkordeon: 21, akustik: 25, egitarre: 27, streicher: 48, pad: 89, stab: 62, kontrabass: 32, bassfinger: 33, bassplek: 34, fretless: 35, slap: 36, synthbass: 38, analog: 38, acid: 38, sub: 39, 808: 39, floete: 73, chor: 53, trompete: 56, sax: 65, geige: 40, klarinette: 71, mundharmonika: 22, pfeifen: 78, lead: 81, zupf: 84, kalimba: 108 };
const TROMMEL = { kick: 36, snare: 38, hat: 42, offen: 46, becken: 49, rand: 37, perk: 75, tomh: 48, tomt: 43 };
function midi(f, tempo = 1) {
  const T = 480, vlq = (n) => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; };
  const spur = (titel, ev) => { ev.sort((a, b) => a.t - b.t || a.ein - b.ein); const d = [0, 0xff, 3, titel.length, ...[...titel].map((c) => c.charCodeAt(0) & 127)]; let jetzt = 0; for (const e of ev) { d.push(...vlq(e.t - jetzt), ...e.b); jetzt = e.t; } d.push(0, 0xff, 0x2f, 0); return [0x4d, 0x54, 0x72, 0x6b, d.length >>> 24, (d.length >> 16) & 255, (d.length >> 8) & 255, d.length & 255, ...d]; };
  const us = Math.round(60e6 / (f.bpm * tempo)), kopf = [{ t: 0, ein: 0, b: [0xff, 0x51, 3, us >> 16, (us >> 8) & 255, us & 255] }]; let vor = 0;
  for (const t of f.takte) { const z = Math.max(1, Math.round(t.l)); if (z !== vor) kopf.push({ t: Math.round(t.q * T), ein: 0, b: [0xff, 0x58, 4, z, 2, 24, 8] }); vor = z; }
  const KANAL = { tasten: 0, bass: 1, melodie: 2, drums: 9 }, je = { tasten: [], bass: [], melodie: [], drums: [] };
  for (const s of ['tasten', 'bass', 'melodie']) je[s].push({ t: 0, ein: 0, b: [0xc0 | KANAL[s], GM[f.instr[s]] ?? 0] });
  for (const e of f.ev) { const l = je[e.s]; if (!l) continue; for (const m of e.s === 'drums' ? [TROMMEL[e.i]] : [e.m, ...(e.mit || [])]) { if (!(m >= 0 && m < 128)) continue; const a = Math.max(0, Math.round(e.q * T)), b = Math.max(a + 10, Math.round((e.q + e.d) * T) - 1), k = KANAL[e.s]; l.push({ t: a, ein: 1, b: [0x90 | k, m, Math.max(1, Math.min(127, Math.round(e.v * 115)))] }, { t: b, ein: 0, b: [0x80 | k, m, 0] }); } }
  const sp = [spur('Takt', kopf), spur('Begleitung', je.tasten), spur('Bass', je.bass), spur('Melodie', je.melodie), spur('Schlagzeug', je.drums)];
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, sp.length, T >> 8, T & 255, ...sp.flat()]);
}
return { o, name, tonName, tonartName, wechsel, aufbau, gitarre, klavier, chordpro, midi };
})();
if (typeof module !== 'undefined') module.exports = Blatt;
