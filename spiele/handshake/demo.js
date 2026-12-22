/* Handshake: drei Lieder als Beispiel, ohne Internet und fremde Musik. Die „Ode an die Freude“ (Beethoven und Schiller, gemeinfrei) und zwei
   eigene Nummern. Alles sind Noten: Die Band spielt sie beim Öffnen ein, eine gerechnete Stimme (stimme.js) singt die Wörter.
   Die Lieder geben sich an „Freude“ und „Himmel“ die Hand. */
'use strict';
const Demo = (() => {
const k = (r, m = 0) => ({ r, m });
// Wörter in Lautschrift, Silben mit | getrennt
const LAUTE = { Freude: 'f R OY|d @', schöner: 'S 2|n 6', Götterfunken: 'g 9|t 6|f U N|k @ n', Tochter: 't O x|t 6', aus: 'aU s', Elysium: 'e|l y|z i|U m', Wir: 'v i 6', betreten: 'b @|t R e|t @ n', feuertrunken: 'f OY|6|t R U N|k @ n', Himmlische: 'h I m|l I|S @', dein: 'd aI n', Heiligtum: 'h aI|l I C|t u m', Deine: 'd aI|n @', Zauber: 'ts aU|b 6', binden: 'b I n|d @ n', wieder: 'v i|d 6', was: 'v a s', die: 'd i', Mode: 'm o|d @', streng: 'S t R E N', geteilt: 'g @|t aI l t', Alle: 'a|l @', Menschen: 'm E n|S @ n', werden: 'v e 6|d @ n', Brüder: 'b R y|d 6', wo: 'v o', sanfter: 'z a n f|t 6', Flügel: 'f l y|g @ l', weilt: 'v aI l t',
  Lichter: 'l I C|t 6', an: 'a n', der: 'd e 6', Straße: 'S t R a|s @', und: 'U n t', Welt: 'v E l t', wird: 'v I 6 t', hell: 'h E l', weit: 'v aI t', ist: 'I s t', ein: 'aI n', ganzes: 'g a n|ts @ s', Lied: 'l i t', singen: 'z I|N @ n', mit: 'm I t', Himmel: 'h I|m @ l', über: 'y|b 6', uns: 'U n s', so: 'z o', klar: 'k l a', am: 'a m', Morgen: 'm O 6|g @ n', kommt: 'k O m t', leise: 'l aI|z @', ich: 'I C', bin: 'b I n', da: 'd a', trägt: 't R E k t', durch: 'd U 6 C', Nacht: 'n a x t', Tag: 't a k', bleib: 'b l aI p', bei: 'b aI', mir: 'm i 6' };
function lied({ id, titel, bpm, r, stil, form, lage, stimme }) {
  const takte = [], mel = [], laut = [], teile = [], silben = [], woerter = []; let t = 0; const s4 = 60 / bpm;
  for (const [name, akk, noten, l, stark, text] of form) {
    // Ein Wort ist eine Silbenfolge; ~ zieht die Silbe davor über eine weitere Note
    const folge = (text || '').split(' ').flatMap((w) => (w === '~' ? [null] : (LAUTE[w] || '').split('|').map((x, i) => ({ x, w: i ? null : w })))); let si = 0;
    teile.push({ von: t, bis: t + akk.length, k: name === 'Intro' ? 9 : name === 'Ende' ? 8 : name.charCodeAt(0) - 65, name, art: name.length > 1 ? name : 'Teil', singt: !!noten, stark: !!stark, l }); let q = t * 4;
    for (const c of akk) { takte.push({ c: [k((c[0] + r) % 12, c[1])], p: [0], a: [[]] }); laut.push([l, noten ? 0.8 : 0]); }
    (noten || []).forEach(([m, d], ni) => { if (m !== null) { mel.push({ p: q * 4, d: d * 4, m: m + r + lage, v: 0.85 }); const x = folge[si++], hz = 440 * 2 ** ((m + r + lage - 69) / 12); if (x) { silben.push({ t: q * s4, d: d * s4, hz, laute: x.x, ende: !noten[ni + 1] || noten[ni + 1][0] === null || d >= 2, w: x.w }); } else if (silben.length) silben[silben.length - 1].d += d * s4; } q += d; }); t += akk.length;
  }
  const zeiten = Array.from({ length: t * 4 + 1 }, (_, i) => i * s4), g = new Array(t * 16).fill(0); for (const n of mel) for (let i = 0; i < n.d; i++) g[n.p + i] = 7;
  const von = Singstimme.beginn(silben); silben.forEach((x, i) => { if (x.w) woerter.push({ w: x.w, t: von[i] }); if (woerter.length) woerter[woerter.length - 1].e = x.t + x.d * 0.9; });
  return { id, titel, demo: stil, bpm, art: 4, tonart: { r, moll: false }, takte, zeiten, mel, laut, teile, woerter, silben, singt: stimme, textQuelle: 'Beispiel', gesangSpur: g.join(''), dauer: Math.round(t * 4 * s4), klingt: [true, true, true, true] };
}
function ode() {
  const I = [0], V = [7], a = [[4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [0, 1], [2, 1], [4, 1]], A1 = [...a, [4, 1.5], [2, 0.5], [2, 2]], A2 = [...a, [2, 1.5], [0, 0.5], [0, 2]];
  const B = [[2, 1], [2, 1], [4, 1], [0, 1], [2, 1], [4, 0.5], [5, 0.5], [4, 1], [0, 1], [2, 1], [4, 0.5], [5, 0.5], [4, 1], [2, 1], [0, 1], [2, 1], [-5, 2]], ha = [I, V, I, V], hb = [I, V, I, V], h2 = [V, I, V, V];
  const T1 = 'Freude schöner Götterfunken Tochter aus Elysium Wir betreten feuertrunken Himmlische dein Heiligtum', T2 = 'Deine Zauber binden ~ wieder was die ~ Mode streng geteilt Alle Menschen werden Brüder wo dein sanfter Flügel weilt';
  return lied({ id: 'demo-ode2', titel: 'Ode an die Freude', bpm: 108, r: 2, lage: 48, stimme: { groesse: 1 }, stil: 'klassik', form: [['Intro', ha, null, 0.5], ['A', [...ha, ...hb], [...A1, ...A2], 0.65, 0, T1], ['B', [...h2, ...hb], [...B, ...A2], 0.85, 1, T2], ['A', [...ha, ...hb], [...A1, ...A2], 0.7, 0, T1], ['B', [...h2, ...hb], [...B, ...A2], 0.95, 1, T2], ['Ende', [I, V, I, I], null, 0.5]] });
}
function nacht() {   // eigene Nummer: I–V–vi–IV
  const I = [0], V = [7], vi = [9, 1], IV = [5], a = [I, V, vi, IV], b = [IV, I, V, vi], S = [[null, 1], [7, 0.5], [7, 0.5], [9, 1], [7, 1], [null, 0.5], [7, 0.5], [7, 1], [5, 1], [2, 1], [null, 1], [4, 0.5], [4, 0.5], [7, 1], [4, 1], [2, 1.5], [0, 0.5], [0, 2]], R = [[9, 1.5], [9, 0.5], [12, 1], [9, 1], [7, 1.5], [7, 0.5], [4, 2], [7, 1.5], [7, 0.5], [11, 1], [7, 1], [9, 3], [null, 1]];
  const T1 = 'Alle Lichter an der Straße und die Welt wird hell und weit', T2 = 'Freude ist ein ganzes Lied Himmel über uns so', T3 = 'Freude ist ein ganzes Lied Alle singen mit';
  return lied({ id: 'demo-nacht2', titel: 'Nachtlinie', bpm: 116, r: 4, lage: 48, stimme: { groesse: 1.13, hauch: 0.09 }, stil: 'synthwave', form: [['Intro', a, null, 0.6], ['A', [...a, ...a], [...S, ...S], 0.65, 0, T1 + ' ' + T1], ['B', [...b, ...b], [...R, ...R], 0.95, 1, T3 + ' ' + T2.replace(' so', '')], ['A', [...a, ...a], [...S, ...S], 0.7, 0, T1 + ' ' + T1], ['B', [...b, ...b], [...R, ...R], 1, 1, T3 + ' ' + T2.replace(' so', '')], ['Ende', a, null, 0.6]] });
}
function morgen() {   // eigene Nummer: vi–IV–I–V
  const I = [0], V = [7], vi = [9, 1], IV = [5], a = [vi, IV, I, V], S = [[0, 1], [0, 1], [2, 1], [4, 1], [5, 1.5], [4, 0.5], [2, 2], [4, 1], [4, 1], [2, 1], [0, 1], [2, 3], [null, 1]], R = [[7, 1.5], [4, 0.5], [7, 1], [7, 1], [9, 1.5], [7, 0.5], [5, 2], [7, 1], [7, 1], [4, 1], [2, 1], [0, 3], [null, 1]];
  const T1 = 'Morgen kommt und wird so weit ich bin da bei mir', T2 = 'Himmel trägt uns durch die Nacht bleib bei mir so klar', T3 = 'Himmel über uns ist weit Freude trägt uns mit';
  return lied({ id: 'demo-morgen2', titel: 'Morgenweit', bpm: 104, r: 7, lage: 48, stimme: { groesse: 1.05, hauch: 0.06 }, stil: 'soul', form: [['Intro', a, null, 0.5], ['A', [...a, ...a], [...S, ...S], 0.65, 0, T1 + ' ' + T1], ['B', [...a, ...a], [...R, ...R], 0.95, 1, T2 + ' ' + T3], ['A', [...a, ...a], [...S, ...S], 0.7, 0, T1 + ' ' + T1], ['B', [...a, ...a], [...R, ...R], 1, 1, T2 + ' ' + T3], ['Ende', [IV, V, I, I], null, 0.5]] });
}
// Die vier Spuren einspielen: [Schlagzeug, Bass, Begleitung, Gesang], je Kanäle verschränkt mit 16 Bit
async function spiele(s) {
  const F = Arrangeur.baue(s, { stil: s.demo, bpm: s.bpm }), n = Math.ceil((s.zeiten[s.zeiten.length - 1] + 2) * 44100), u = (q) => q * 60 / F.bpm; await Klaenge.bereite(F.instr, F.dazu);
  const spur = async (id) => { const c = new OfflineAudioContext(2, n, 44100), P = Klaenge.pult(c, c.destination); P.instr = F.instr; for (const x of Klaenge.SPUREN) if (x !== id) P.zug[x].raus.gain.value = 0; const b = await rechneTon(c, F.ev.filter((e) => e.s === id).map((e) => [Math.max(0.012, u(e.q)), e]).sort((x, y) => x[0] - y[0]), ([t, e]) => P.spiele(e, t, u(e.q + e.d) - u(e.q))); return verschraenke(b.getChannelData(0), b.getChannelData(1)); };
  const gesang = async () => {   // trocken gerechnet, dann ein wenig Raum
    const { ton } = Singstimme.singe(s.silben, n / 44100, s.singt), c = new OfflineAudioContext(2, n, 44100), q = c.createBufferSource(), g = c.createGain(), h = c.createGain(), b = c.createBuffer(1, n, 44100); b.copyToChannel(ton, 0); q.buffer = b; g.gain.value = 0.42; h.gain.value = 0.1; q.connect(g).connect(c.destination); q.connect(h).connect(Klaenge.raum(c)).connect(c.destination); q.start(); const x = await c.startRendering(); return verschraenke(x.getChannelData(0), x.getChannelData(x.numberOfChannels - 1)); };
  return Promise.all([spur('drums'), spur('bass'), spur('tasten'), gesang()]);
}
return { liste: [ode, nacht, morgen], spiele, lied, LAUTE };
})();
if (typeof module !== 'undefined') module.exports = Demo;
