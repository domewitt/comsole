/* Handshake: zwei Lieder zum Ausprobieren, ohne Internet und fremde Musik. Links die „Ode an die Freude“ (Beethoven, gemeinfrei),
   rechts eine eigene Nummer. Beide sind nur Noten; ihre vier Spuren spielt die Band beim Öffnen ein, den Gesang ein Chor. */
'use strict';
const Demo = (() => {
const MOLL = 1, k = (r, m = 0) => ({ r, m });
function lied({ id, titel, bpm, r, stil, form, stimme }) {
  const takte = [], mel = [], laut = [], teile = [], woerter = []; let t = 0;
  for (const [name, akk, noten, l, stark, text] of form) {
    const silben = (text || '').split(' ').flatMap((w) => w.split('-').map((x, i) => (x === '~' ? null : { w: i ? null : w.replace(/-~?/g, '') })));   // ~ zieht die Silbe über eine weitere Note
    let si = 0;
    teile.push({ von: t, bis: t + akk.length, k: name === 'Intro' ? 9 : name === 'Ende' ? 8 : name.charCodeAt(0) - 65, name, art: name.length > 1 ? name : 'Teil', singt: !!noten, stark: !!stark, l }); let q = t * 4;
    for (const c of akk) { takte.push({ c: [k((c[0] + r) % 12, c[1])], p: [0], a: [[]] }); laut.push([l, noten ? 0.8 : 0]); }
    if (noten) for (const [m, d] of noten) { if (m !== null) { mel.push({ p: q * 4, d: d * 4, m: m + r + (stimme || 60), v: 0.85 }); const x = silben[si++]; if (x?.w) woerter.push({ w: x.w, t: q * 60 / bpm }); } q += d; } t += akk.length;
  }
  const zeiten = Array.from({ length: t * 4 + 1 }, (_, i) => i * 60 / bpm), g = new Array(t * 16).fill(0); for (const n of mel) for (let i = 0; i < n.d; i++) g[n.p + i] = 7;
  return { id, titel, demo: stil, bpm, art: 4, tonart: { r, moll: false }, takte, zeiten, mel, laut, teile, woerter, textQuelle: 'Beispiel', gesangSpur: g.join(''), dauer: Math.round(t * 240 / bpm), klingt: [true, true, true, true] };
}
function ode() {
  const I = [0], V = [7], IV = [5], a = [[4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [0, 1], [2, 1], [4, 1]], A1 = [...a, [4, 1.5], [2, 0.5], [2, 2]], A2 = [...a, [2, 1.5], [0, 0.5], [0, 2]];
  const B = [[2, 1], [2, 1], [4, 1], [0, 1], [2, 1], [4, 0.5], [5, 0.5], [4, 1], [0, 1], [2, 1], [4, 0.5], [5, 0.5], [4, 1], [2, 1], [0, 1], [2, 1], [-5, 2]], ha = [I, V, I, V], hb = [I, V, I, [7]], h2 = [V, I, V, V];
  const T1 = 'Freu-de schö-ner Göt-ter-fun-ken Toch-ter aus E-ly-si-um Wir be-tre-ten feu-er-trun-ken Himm-li-sche dein Hei-lig-tum', T2 = 'Dei-ne Zau-ber bin-~-den wie-der was die-~ Mo-de streng ge-teilt Al-le Men-schen wer-den Brü-der wo dein sanf-ter Flü-gel weilt';
  return lied({ id: 'demo-ode', titel: 'Ode an die Freude', bpm: 108, r: 2, stil: 'klassik', form: [['Intro', [...ha, I, V, I, V], null, 0.5], ['A', [...ha, ...hb], [...A1, ...A2], 0.65, 0, T1], ['B', [...h2, ...hb], [...B, ...A2], 0.85, 1, T2], ['A', [...ha, ...hb], [...A1, ...A2], 0.7, 0, T1], ['B', [...h2, ...hb], [...B, ...A2], 0.95, 1, T2], ['Ende', [I, V, I, I], null, 0.5]] });
}
function nacht() {   // eigene Nummer: I–V–vi–IV
  const I = [0], V = [7], vi = [9, MOLL], IV = [5], a = [I, V, vi, IV], b = [IV, I, V, vi], S = [[null, 1], [7, 0.5], [7, 0.5], [9, 1], [7, 1], [null, 0.5], [7, 0.5], [7, 1], [5, 1], [2, 1], [null, 1], [4, 0.5], [4, 0.5], [7, 1], [4, 1], [2, 1.5], [0, 0.5], [0, 2]], R = [[9, 1.5], [9, 0.5], [12, 1], [9, 1], [7, 1.5], [7, 0.5], [4, 2], [7, 1.5], [7, 0.5], [11, 1], [7, 1], [9, 3], [null, 1]];
  const T1 = 'Al-le Lich-ter an der Stra-ße und die Welt wird hell und weit ', T2 = 'Freu-de ist ein gan-zes Lied Al-le sin-gen mit ';
  return lied({ id: 'demo-nacht', titel: 'Nachtlinie', bpm: 116, r: 4, stil: 'synthwave', stimme: 48, form: [['Intro', [...a, ...a], null, 0.6], ['A', [...a, ...a], [...S, ...S], 0.65, 0, (T1 + T1).trim()], ['B', [...b, ...b], [...R, ...R], 0.95, 1, (T2 + T2).trim()], ['A', [...a, ...a], [...S, ...S], 0.7, 0, (T1 + T1).trim()], ['B', [...b, ...b], [...R, ...R], 1, 1, (T2 + T2).trim()], ['Ende', [...a], null, 0.6]] });
}
// Die vier Spuren einspielen: [Schlagzeug, Bass, Begleitung, Gesang], je Kanäle verschränkt mit 16 Bit
async function spiele(s) {
  const F = Arrangeur.baue(s, { stil: s.demo, bpm: s.bpm, instr: { melodie: 'chor' } }), n = Math.ceil((s.zeiten[s.zeiten.length - 1] + 2) * 44100), u = (q) => q * 60 / F.bpm; await Klaenge.bereite(F.instr, F.dazu);
  const spur = async (id) => {
    const c = new OfflineAudioContext(2, n, 44100), P = Klaenge.pult(c, c.destination); P.instr = F.instr; for (const x of Klaenge.SPUREN) if (x !== id) P.zug[x].raus.gain.value = 0;
    if (id === 'melodie') { P.summe.disconnect(); const v = c.createBiquadFilter(), w = c.createBiquadFilter(), g = c.createGain(); v.type = w.type = 'peaking'; v.Q.value = w.Q.value = 2.2; v.gain.value = w.gain.value = 9; g.gain.value = 0.7; P.summe.connect(v).connect(w).connect(g).connect(c.destination);   // Vokale: die Klangfarbe wandert von Silbe zu Silbe
      const VOKAL = [[760, 1250], [480, 1900], [420, 820], [330, 2200]]; F.ev.filter((e) => e.s === id).forEach((e, i) => { const [x, y] = VOKAL[(i * 7 + (i >> 2)) % 4]; v.frequency.setTargetAtTime(x, Math.max(0, u(e.q) - 0.02), 0.03); w.frequency.setTargetAtTime(y, Math.max(0, u(e.q) - 0.02), 0.03); }); }
    const b = await rechneTon(c, F.ev.filter((e) => e.s === id).map((e) => [Math.max(0.012, u(e.q)), e]).sort((x, y) => x[0] - y[0]), ([t, e]) => P.spiele(e, t, u(e.q + e.d) - u(e.q))); return verschraenke(b.getChannelData(0), b.getChannelData(1));
  };
  return Promise.all(['drums', 'bass', 'tasten', 'melodie'].map(spur));
}
return { liste: [ode, nacht], spiele };
})();
if (typeof module !== 'undefined') module.exports = Demo;
