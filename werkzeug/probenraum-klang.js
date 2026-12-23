/* Baut aus den geladenen Aufnahmen die Datei spiele/probenraum/klang2.js.
   Aufruf: node werkzeug/probenraum-klang.js <Ordner mit aufnahmen/>   (braucht ffmpeg)
   Quellen stehen in spiele/probenraum/klang.LIZENZ.txt, die Aufnahmen selbst liegen nicht im Repo.
   Jeder Ton: Anfang gesucht, gekürzt, ausgeblendet, alle Stufen auf gleiche Lautheit, dann MP3. Je Taste [leise … laut], je Stufe die Varianten. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const Q = process.argv[2], SR = 44100, N = { c: 0, db: 1, d: 2, eb: 3, e: 4, f: 5, gb: 6, g: 7, ab: 8, a: 9, bb: 10, b: 11 };
const lauf = (arg, ein) => new Promise((ok, nein) => { const p = spawn('ffmpeg', ['-v', 'error', ...arg]), t = []; p.stdout.on('data', (d) => t.push(d)); p.stderr.on('data', (d) => process.stderr.write(d)); p.on('close', (c) => (c ? nein(new Error('ffmpeg ' + arg.join(' '))) : ok(Buffer.concat(t)))); if (ein) p.stdin.end(ein); else p.stdin.end(); });
const auftraege = [];
const dazu = (i, m, stufe, dateien, o) => auftraege.push({ i, m, stufe, dateien, ...o });
const K = Q + '/SalamanderGrandPiano/Samples/', PN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
for (const m of [24, 30, 36, 42, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 84, 90, 96]) [4, 9, 13].forEach((v, s) => dazu('klavier', m, s, [[`${K}${PN[m % 12]}${Math.floor(m / 12) - 1}v${v}.flac`, 1]], { lang: m < 48 ? 4.2 : m < 66 ? 3.6 : m < 80 ? 2.8 : 2, kanaele: 2, kbit: 96 }));
const saiten = (id, ordner, stufen, versatz, von, bis, lang) => { for (const d of fs.readdirSync(ordner)) { const t = /^([a-g]b?)(\d)_(\w+)_rr(\d)\.wav$/.exec(d); if (!t) continue; const m = N[t[1]] + 12 * (+t[2] + 1) + versatz, s = stufen.indexOf(t[3]); if (s >= 0 && m >= von && m <= bis) dazu(id, m, s, [[`${ordner}/${d}`, 1]], { lang, kanaele: 1, kbit: 64 }); } };
saiten('bassfinger', Q + '/karoryfer.growlybass/sustain', ['p', 'f', 'ff'], -12, 25, 52, 2.6);
saiten('egitarre', Q + '/karoryfer.emilyguitar/notes', ['p', 'mf', 'f'], 0, 40, 80, 2.6);
{ const o = Q + '/Discord-SFZ-GM-Bank/Discord GM/Melodic/026-Acoustic Guitar (steel)/'; for (const d of fs.readdirSync(o)) { const t = /_(\d{3})_/.exec(d); if (t) dazu('akustik', +t[1], 0, [[o + d, 1]], { lang: 3.2, kanaele: 1, kbit: 80 }); } }
const T = Q + '/virtuosity_drums/Samples/', nah = (teil, name, a, b) => { const x = `${teil}/`; const nr = { kick: 'kickmic', snare: 'snaremic' }[teil], l = [[`${T}mid/${x}mid_${name}.flac`, a]]; if (nr) l.push([`${T}${nr}/${x}${nr}_${name}.flac`, b]); return l; };
const tr = (m, s, teil, name, lang, a = 1, b = 0) => dazu('set', m, s, nah(teil, name, a, b), { lang, kanaele: 2, kbit: 96, trommel: true });
for (const s of [0, 1, 2]) for (const r of [1, 2, 3]) {
  tr(36, s, 'kick', `kick_snon_vl${s + 2}_rr${r}`, 0.7, 0.8, 1); tr(38, s, 'snare', `snare_center_vl${[3, 15, 27][s] + r * 3}`, 0.7, 0.8, 0.8);
  tr(42, s, 'hh', `hh_closed_vl${s + 2}_rr${r}`, 0.4); tr(51, s, 'ride', `ride_ride_vl${s + 1}_rr${r}`, 2);
  if (r < 3) { tr(46, s, 'hh', `hh_open_vl${s + 2}_rr${r}`, 1.2); tr(49, s, 'crash', `crash_crash_vl${s + 1}_rr${r}`, 2.6); tr(44, s, 'hh', `hh_pedal_vl${s + 1}_rr${r}`, 0.4); }
  if (r < 3) { tr(37, s, 'snare', `snare_crossstick_vl${[4, 9, 14][s] + r - 1}`, 0.4, 0.8, 0.8); for (const [m, w] of [[48, 'htom'], [43, 'ltom']]) tr(m, s, w, `${w}_center_vl${[5, 10, 14][s] + r - 1}`, 1.1); }
}
// Grundton über die Periode: passt die Aufnahme zur Taste?
function tonhoehe(x, m) { const n = 8192, ab = Math.floor(0.25 * SR), f0 = 440 * 2 ** ((m - 69) / 12); let best = [0, -1]; for (let c = -120; c <= 120; c += 3) { const p = SR / (f0 * 2 ** (c / 1200)), i0 = Math.floor(p), fr = p - i0; let a = 0, b = 0, q = 0; for (let i = ab; i < ab + n && i + i0 + 1 < x.length; i++) { const y = x[i + i0] * (1 - fr) + x[i + i0 + 1] * fr; a += x[i] * y; b += x[i] * x[i]; q += y * y; } const r = a / Math.sqrt(b * q || 1); if (r > best[1]) best = [c, r]; } return best; }
async function eins(a) {
  const c = a.kanaele, teile = await Promise.all(a.dateien.map(([d]) => lauf(['-i', d, '-t', '6', '-f', 'f32le', '-ac', c, '-ar', SR, '-'])));
  const n = Math.min(...teile.map((b) => b.length >> 2)), x = new Float32Array(n); teile.forEach((b, k) => { for (let i = 0; i < n; i++) x[i] += b.readFloatLE(i * 4) * a.dateien[k][1]; });
  let sp = 0; for (const v of x) sp = Math.max(sp, Math.abs(v)); let i0 = 0; while (Math.abs(x[i0]) < sp * 0.03) i0++; i0 = Math.max(0, Math.floor(i0 / c) - Math.round(0.001 * SR));
  const l = Math.min(Math.floor(n / c) - i0, Math.round(a.lang * SR)), y = x.slice(i0 * c, (i0 + l) * c), aus = Math.round(l * (a.trommel ? 0.3 : 0.4)); for (let i = l - aus; i < l; i++) for (let k = 0; k < c; k++) y[i * c + k] *= ((l - i) / aus) ** 1.5; for (let i = 0; i < 30; i++) for (let k = 0; k < c; k++) y[i * c + k] *= i / 30;
  let e = 0, spitze = 0; const f = Math.min(l, Math.round((a.trommel ? 0.12 : 0.6) * SR)) * c; for (let i = 0; i < f; i++) e += y[i] * y[i]; for (const v of y) spitze = Math.max(spitze, Math.abs(v)); a.y = y; a.rms = Math.sqrt(e / f); a.spitze = spitze;
  // Stark gezupfte Saiten klingen zu hoch: auf die Taste ziehen, danach noch einmal messen
  const stimme = () => { const mono = c === 1 ? a.y : a.y.filter((_, i) => i % 2 === 0); return tonhoehe(mono, a.m); };
  if (!a.trommel) { a.ton = stimme(); if (Math.abs(a.ton[0]) >= 6 && a.ton[1] > 0.7) { const v = 2 ** (-a.ton[0] / 1200), m = Math.floor((l - 2) / v), z = new Float32Array(m * c); for (let i = 0; i < m; i++) { const p = i * v, j = Math.floor(p), f = p - j; for (let k = 0; k < c; k++) { const g = (q) => a.y[Math.max(0, Math.min(l - 1, q)) * c + k], A = g(j - 1), B = g(j), C = g(j + 1), D = g(j + 2); z[i * c + k] = B + 0.5 * f * (C - A + f * (2 * A - 5 * B + 4 * C - D + f * (3 * (B - C) + D - A))); } } a.y = z; a.ton = stimme(); } }
}
async function schlange(l, tu, n = Math.min(6, os.cpus().length - 2)) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < l.length) await tu(l[i++]); })); }
(async () => {
  await schlange(auftraege, eins); const gr = {}; for (const a of auftraege) (gr[a.trommel ? a.i + a.m : a.i] ||= []).push(a);
  // Zupfspitzen sanft abrunden (wie ein Kompressor im Studio), sonst bleibt der Ton dahinter zu leise. MAL = Spitze gegen mittlere Lautheit
  const MAL = { bassfinger: 4.2, egitarre: 4.5, klavier: 4.2, akustik: 4.2 }; for (const a of auftraege) if (MAL[a.i]) { const d = MAL[a.i] * a.rms, k = d * 0.6; let e = 0, sp = 0; const f = Math.min(a.y.length, Math.round(0.6 * SR) * a.kanaele); for (let i = 0; i < a.y.length; i++) { const v = Math.abs(a.y[i]); if (v > k) a.y[i] = Math.sign(a.y[i]) * (k + (d - k) * Math.tanh((v - k) / (d - k))); sp = Math.max(sp, Math.abs(a.y[i])); if (i < f) e += a.y[i] ** 2; } a.gedrueckt = 20 * Math.log10(a.spitze / sp); a.rms = Math.sqrt(e / f); a.spitze = sp; }
  for (const i in MAL) { const l = auftraege.filter((a) => a.i === i).map((a) => a.gedrueckt).sort((x, y) => x - y); console.log(i, 'Spitzen gedämpft um', l[l.length >> 1].toFixed(1), 'dB, höchstens', l[l.length - 1].toFixed(1)); }
  for (const g of Object.values(gr)) { const faktor = Math.min(...g.map((a) => a.rms / a.spitze)) * 0.9; for (const a of g) for (let i = 0; i < a.y.length; i++) a.y[i] *= faktor / a.rms; }   // gleiche Lautheit, nichts übersteuert
  for (const a of auftraege) if (a.ton && (Math.abs(a.ton[0]) > 24 || a.ton[1] < 0.8)) console.log('TON?', a.i, a.m, a.stufe, a.ton[0] + ' Cent', a.ton[1].toFixed(2));
  await schlange(auftraege, async (a) => { a.mp3 = await lauf(['-f', 'f32le', '-ar', SR, '-ac', a.kanaele, '-i', '-', '-c:a', 'libmp3lame', '-b:a', a.kbit + 'k', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', '-f', 'mp3', '-'], Buffer.from(a.y.buffer, a.y.byteOffset, a.y.byteLength)); });
  const alles = {}, groesse = {}, mb = {}; for (const a of auftraege) { (((alles[a.i] ||= {})[a.m] ||= [])[a.stufe] ||= []).push(a.mp3.toString('base64')); groesse[a.i] = (groesse[a.i] || 0) + a.mp3.length; mb[a.i] = (mb[a.i] || 0) + a.y.length * 4; }
  const ziel = path.join(__dirname, '../spiele/probenraum/klang2.js'); fs.writeFileSync(ziel, '// Aufnahmen in mehreren Anschlagstärken: Klavier, E-Bass, E-Gitarre, Westerngitarre, Schlagzeug. Gebaut mit werkzeug/probenraum-klang.js, Lizenzen: klang.LIZENZ.txt\nwindow.PROBENRAUM_KLANG2 = ' + JSON.stringify(alles) + ';\n');
  for (const i in groesse) console.log(i.padEnd(11), Object.keys(alles[i]).length, 'Tasten', (groesse[i] / 1e6).toFixed(2), 'MB, entpackt', Math.round(mb[i] / 1e6), 'MB'); console.log('Datei', (fs.statSync(ziel).size / 1e6).toFixed(1), 'MB');
})();
