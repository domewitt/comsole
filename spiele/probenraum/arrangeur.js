/* Probenraum: der Arrangeur. Macht aus dem Gerüst eines Songs (geruest.js) eine Fassung in einem Stil.
   Was den Song ausmacht, bleibt: Melodie, Akkordfolge, Basstöne auf den Wechseln, Ablauf der Teile.
   Der Stil bringt Taktart, Rhythmus, Lagen, Klang und Steigerung.
   Alle Zeiten der Fassung stehen in Vierteln (q). Ereignis: { q, d, s: Spur, m: Ton | i: Trommel, v: 0–1, k: Klang }.
   Reine Rechnung ohne Browser, läuft auch im Prüfstand (Node). */
'use strict';
const Arrangeur = (() => {
const G = typeof Geruest !== 'undefined' ? Geruest : require('./geruest.js');
const { mod12, intervalle, taktSchritte, lagen, median } = G;

/* ---------- Stile ----------
   Muster stehen in Sechzehnteln je Takt, einmal für 4/4 und einmal für 3/4 (drei).
   Trommeln: k Kick, s Snare/Clap, h Hi-Hat, o offene Hi-Hat, r Rand/Perkussion. Zahl = Schritt, [Schritt, Lautstärke] = leiser.
   bass: [Schritt, Länge, Ton]: r Basston, q Quinte, o Oktave, d Terz, z Durchgang zum nächsten Akkord.
   griff: [Schritt, Länge, Lautstärke]. bpm: Tempobereich. folgt: Band bleibt im schwankenden Tempo der Aufnahme. */
const v = (l, x) => l.map((s) => [s, x]), achtel = [0, 2, 4, 6, 8, 10, 12, 14], ach3 = [0, 2, 4, 6, 8, 10], sechz = [...Array(16).keys()], sech3 = [...Array(12).keys()];
const hh = (l) => l.map((s) => [s, s % 4 === 0 ? 0.9 : s % 2 === 0 ? 0.6 : 0.35]);
const STILE = {
  original: { name: 'Original', folgt: true, original: true, bpm: [40, 260],
    vier: { k: [0, 8, 10], s: [4, 12], h: hh(achtel), bass: [[0, 6, 'r'], [6, 2, 'r'], [8, 6, 'r'], [14, 2, 'z']], griff: [[0, 6, 1], [6, 2, 0.7], [8, 6, 0.9], [14, 2, 0.7]] },
    drei: { k: [0], s: [[4, 0.6], [8, 0.6]], h: hh(ach3), bass: [[0, 8, 'r'], [8, 4, 'q']], griff: [[0, 4, 1], [4, 4, 0.7], [8, 4, 0.7]] },
    instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'klavier', melodie: 'floete' } },
  pop: { name: 'Pop', bpm: [76, 132], mitBass: true,
    vier: { k: [0, 8, [10, 0.7]], s: [4, 12], h: hh(achtel), o: [[14, 0.5]], bass: [[0, 3, 'r'], [3, 3, 'r'], [6, 2, 'r'], [8, 3, 'r'], [11, 3, 'r'], [14, 2, 'z']], griff: [[0, 3, 1], [3, 3, 0.75], [6, 5, 0.85], [11, 3, 0.7], [14, 2, 0.7]] },
    drei: { k: [0, [6, 0.6]], s: [[8, 0.9]], h: hh(ach3), bass: [[0, 6, 'r'], [6, 2, 'r'], [8, 4, 'z']], griff: [[0, 4, 1], [4, 4, 0.75], [8, 4, 0.8]] },
    flaeche: 'streicher', instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'klavier', melodie: 'floete' } },
  rock: { name: 'Rock', bpm: [92, 176], mitBass: true,
    vier: { k: [0, [6, 0.8], 8, [10, 0.7]], s: [4, 12], h: hh(achtel), bass: achtel.map((s) => [s, 1.8, s === 14 ? 'z' : 'r']), griff: [[0, 3.6, 1], [4, 1.8, 0.7], [6, 3.6, 0.9], [10, 1.8, 0.7], [12, 3.6, 0.85]] },
    drei: { k: [0, [6, 0.7]], s: [8], h: hh(ach3), bass: ach3.map((s) => [s, 1.8, s === 10 ? 'z' : 'r']), griff: [[0, 3.6, 1], [4, 3.6, 0.8], [8, 3.6, 0.9]] },
    macht: true, instr: { drums: 'rock', bass: 'bassplek', tasten: 'egitarre', melodie: 'lead' } },
  ballade: { name: 'Ballade', bpm: [56, 92], leise: true, mensch: 1,
    vier: { k: [0, [10, 0.5]], s: [[8, 0.6]], r: [[4, 0.35], [12, 0.35]], h: hh(achtel), bass: [[0, 8, 'r'], [8, 6, 'q'], [14, 2, 'z']], griff: 'arpeggio' },
    drei: { k: [0], s: [[8, 0.45]], h: hh(ach3), bass: [[0, 8, 'r'], [8, 4, 'z']], griff: 'arpeggio' },
    flaeche: 'streicher', instr: { drums: 'jazz', bass: 'fretless', tasten: 'klavier', melodie: 'geige' } },
  techno: { name: 'Techno', bpm: [124, 138], elektro: true, pumpt: 0.75, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [[4, 0.8], [12, 0.8]], h: [[2, 0.5], [6, 0.5], [10, 0.5], [14, 0.5], [1, 0.22], [3, 0.22], [5, 0.22], [7, 0.22], [9, 0.22], [11, 0.22], [13, 0.22], [15, 0.28]], o: [2, 6, 10, 14], r: [[3, 0.4], [6, 0.35], [11, 0.4]], bass: [[1, 0.9, 'r'], [2, 0.9, 'r'], [3, 0.9, 'r'], [5, 0.9, 'r'], [6, 0.9, 'r'], [7, 0.9, 'o'], [9, 0.9, 'r'], [10, 0.9, 'r'], [11, 0.9, 'r'], [13, 0.9, 'r'], [14, 0.9, 'r'], [15, 0.9, 'o']], griff: [[0, 1.5, 1], [3, 1.5, 0.8], [6, 1.5, 0.9], [10, 1.5, 0.8], [13, 1.5, 0.7]] },
    drei: { k: [0, 4, 8], s: [[8, 0.8]], h: [[2, 0.5], [6, 0.5], [10, 0.5]], o: [2, 6, 10], bass: [[1, 0.9, 'r'], [2, 0.9, 'r'], [3, 0.9, 'r'], [5, 0.9, 'r'], [6, 0.9, 'r'], [7, 0.9, 'o'], [9, 0.9, 'r'], [10, 0.9, 'r'], [11, 0.9, 'o']], griff: [[0, 1.5, 1], [3, 1.5, 0.8], [6, 1.5, 0.9], [9, 1.5, 0.7]] },
    flaeche: 'pad', perle: 'lead', instr: { drums: '909', bass: 'analog', tasten: 'stab', melodie: 'lead' } },
  house: { name: 'House', bpm: [116, 128], elektro: true, pumpt: 0.55, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [4, 12], h: v([1, 3, 5, 7, 9, 11, 13, 15], 0.25), o: [2, 6, 10, 14], r: [[7, 0.35], [10, 0.3]], bass: [[0, 2.6, 'r'], [3, 1.5, 'r'], [6, 1.5, 'o'], [10, 1.5, 'r'], [14, 1.5, 'z']], griff: [[0, 2.6, 1], [3, 2, 0.75], [6, 2, 0.8], [10, 2, 0.75], [12, 3, 0.7]] },
    drei: { k: [0, 4, 8], s: [[4, 0.8]], h: v([1, 3, 5, 7, 9, 11], 0.25), o: [2, 6, 10], bass: [[0, 1.5, 'r'], [3, 1.5, 'r'], [6, 1.5, 'o'], [10, 1.5, 'z']], griff: [[0, 2, 1], [3, 2, 0.85], [6, 2, 0.95], [9, 2, 0.8]] },
    flaeche: 'streicher', instr: { drums: '909', bass: 'synthbass', tasten: 'klavier', melodie: 'chor' } },
  disco: { name: 'Disco', bpm: [108, 126], pumpt: 0.2, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [4, 12], h: hh([0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15]), o: [2, 6, 10, 14], bass: achtel.map((s) => [s, 1.7, s % 4 ? 'o' : 'r']), griff: [[0, 1.6, 1], [2, 1.2, 0.7], [3, 1, 0.5], [6, 1.2, 0.8], [10, 1.2, 0.8], [11, 1, 0.5], [14, 1.2, 0.8]] },
    drei: { k: [0, 4, 8], s: [[4, 0.7], [8, 0.7]], h: hh([0, 4, 8]), o: [2, 6, 10], bass: ach3.map((s) => [s, 1.7, s % 4 ? 'o' : 'r']), griff: [[2, 1.2, 0.9], [6, 1.2, 0.9], [10, 1.2, 0.9]] },
    flaeche: 'streicher', instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'egitarre', melodie: 'trompete' } },
  funk: { name: 'Funk', bpm: [90, 116], schwung16: 0.1,
    vier: { k: [0, [3, 0.7], 10], s: [4, 12, [7, 0.25], [9, 0.25], [15, 0.25]], h: hh(sechz), bass: [[0, 1.5, 'r'], [3, 0.8, 'o'], [6, 1.5, 'r'], [8, 0.8, 'r'], [10, 1.5, 'q'], [13, 0.8, 'o'], [14, 1.5, 'z']], griff: [[0, 2, 1], [3, 0.8, 0.6], [6, 0.8, 0.8], [10, 0.8, 0.8], [11, 0.8, 0.5], [14, 0.8, 0.7]] },
    drei: { k: [0, [7, 0.7]], s: [[4, 0.9], [8, 0.9]], h: hh(sech3), bass: [[0, 1.5, 'r'], [3, 0.8, 'o'], [6, 1.5, 'q'], [10, 1.5, 'z']], griff: [[2, 0.8, 0.8], [6, 0.8, 0.9], [10, 0.8, 0.8]] },
    instr: { drums: 'rock', bass: 'slap', tasten: 'egitarre', melodie: 'trompete' } },
  hiphop: { name: 'Hip-Hop', bpm: [80, 100], schwung16: 0.22,
    vier: { k: [0, [7, 0.75], 10], s: [4, 12], h: hh(achtel).concat([[15, 0.3]]), bass: [[0, 5, 'r'], [7, 2, 'r'], [10, 4, 'r'], [14, 2, 'z']], griff: [[0, 7, 1], [7, 3, 0.6], [10, 6, 0.8]] },
    drei: { k: [0, [6, 0.7]], s: [8], h: hh(ach3), bass: [[0, 5, 'r'], [6, 5, 'r']], griff: [[0, 6, 1], [6, 6, 0.7]] },
    instr: { drums: 'boombap', bass: 'bassfinger', tasten: 'epiano', melodie: 'sax' } },
  lofi: { name: 'Lo-Fi', bpm: [68, 88], schwung16: 0.25, leise: true, mensch: 1.4,
    vier: { k: [0, [7, 0.6], [10, 0.9]], s: [4, 12], h: hh(achtel), bass: [[0, 6, 'r'], [7, 3, 'r'], [10, 6, 'q']], griff: [[0, 9, 1], [10, 6, 0.65]] },
    drei: { k: [0, [6, 0.6]], s: [8], h: hh(ach3), bass: [[0, 6, 'r'], [6, 6, 'q']], griff: [[0, 8, 1], [8, 4, 0.6]] },
    farbe: true, instr: { drums: 'lofi', bass: 'fretless', tasten: 'epiano', melodie: 'kalimba' } },
  reggae: { name: 'Reggae', bpm: [66, 88], schwung: 0.16,
    vier: { k: [8], s: [[8, 0.8]], h: hh(achtel), bass: [[0, 2.6, 'r'], [3, 1.6, 'r'], [6, 1.6, 'd'], [8, 3.4, 'q'], [14, 1.6, 'z']], griff: [[2, 1, 1], [6, 1, 0.9], [10, 1, 1], [14, 1, 0.9]] },
    drei: { k: [8], s: [[8, 0.8]], h: hh(ach3), bass: [[0, 2.6, 'r'], [4, 2.6, 'q'], [8, 3, 'r']], griff: [[2, 1, 1], [6, 1, 0.9], [10, 1, 0.9]] },
    instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'orgel', melodie: 'mundharmonika' } },
  bossa: { name: 'Bossa Nova', bpm: [108, 144], leise: true, mensch: 0.6,
    vier: { k: [0, [6, 0.6], 8, [14, 0.6]], r: [0, 3, 6, 10, 13], h: hh(achtel), bass: [[0, 5.5, 'r'], [6, 1.8, 'q'], [8, 5.5, 'q'], [14, 1.8, 'r']], griff: [[0, 2.5, 1], [3, 2.5, 0.8], [6, 3.5, 0.9], [10, 2.5, 0.8], [13, 2.5, 0.85]] },
    drei: { k: [0, [6, 0.6]], r: [0, 4, 7, 10], h: hh(ach3), bass: [[0, 5.5, 'r'], [6, 5.5, 'q']], griff: [[0, 3, 1], [4, 2.5, 0.8], [7, 2.5, 0.85], [10, 2, 0.8]] },
    farbe: true, instr: { drums: 'perkussion', bass: 'kontrabass', tasten: 'akustik', melodie: 'floete' } },
  swing: { name: 'Swing', bpm: [112, 190], schwung: 1 / 3, leise: true, mensch: 0.8,
    vier: { k: v([0, 4, 8, 12], 0.3), s: [[14, 0.25]], h: [[0, 0.8], [4, 1], [6, 0.6], [8, 0.8], [12, 1], [14, 0.6]], bass: 'gehend', griff: [[0, 2.4, 1], [6, 1.4, 0.75]] , griff2: [[0, 1.6, 0.9], [6, 1.4, 0.7], [10, 1.4, 0.6]] },
    drei: { k: [[0, 0.4]], s: [[6, 0.2]], h: [[0, 0.8], [4, 1], [6, 0.6], [8, 0.9]], bass: 'gehend', griff: [[4, 1.6, 0.8], [6, 1.4, 0.9]] },
    farbe: true, instr: { drums: 'jazz', bass: 'kontrabass', tasten: 'klavier', melodie: 'sax' } },
  walzer: { name: 'Walzer', bpm: [96, 184], art: 3, mensch: 0.8,
    drei: { k: [0], s: [[4, 0.35], [8, 0.35]], h: [[4, 0.35], [8, 0.35]], bass: [[0, 3.6, 'r']], bass2: [[0, 3.6, 'q']], griff: [[4, 2.4, 0.8], [8, 2.4, 0.7]] },
    flaeche: 'streicher', instr: { drums: 'akustik', bass: 'kontrabass', tasten: 'akkordeon', melodie: 'geige' } },
};

/* ---------- Zeit: vom Song in die Fassung ----------
   Knoten [b, q]: b = Viertel im Song (nur gespielte), q = Viertel in der Fassung, dazwischen gerade Linien. */
function plan(song, stil, wunsch = {}) {
  const takte = song.takte, L = takte.map((t) => taktSchritte(t) / 4), altArt = song.art === 3 ? 3 : 4, art = wunsch.art || stil.art || altArt;
  const teile = song.teile || G.teile(song), grenze = new Set(teile.map((t) => t.von)), wechsel = art !== altArt, beginn = [0]; for (const l of L) beginn.push(beginn[beginn.length - 1] + l);
  // Tempo: der Song darf halb oder doppelt gezählt werden, damit er mit wenig Dehnen in den Bereich des Stils passt
  let mal = 1, bpm = song.bpm;
  const roh = song.bpm * (wechsel ? (art === 3 ? 1.5 : 2 / 3) : 1), [tief, hoch] = stil.bpm;
  if (!stil.folgt || wechsel) {
    let best = Infinity;
    for (const m of [1, 2, 0.5]) { const x = roh * m, z = Math.min(hoch, Math.max(tief, x)), w = Math.abs(Math.log2(z / x)) + (m === 1 ? 0 : 0.12); if (w < best) { best = w; mal = m; bpm = z; } }
    bpm = Math.max(roh * mal * 0.72, Math.min(roh * mal * 1.34, bpm));   // weiter lässt sich eine Stimme nicht ziehen
  }
  if (wunsch.bpm) bpm = wunsch.bpm;
  // Je alter Takt eine Reihe von Stücken [Viertel alt, Viertel neu]
  const stuecke = (l) => (!wechsel ? [[l, l * mal]] : art === 3
    ? (l === 4 ? [[1, 2], [1, 1], [1, 2], [1, 1]] : l === 2 ? [[1, 2], [1, 1]] : l === 3 ? [[1, 1], [1, 1], [1, 1]] : [[l, 3]]).map(([a, b]) => [a, b * mal])
    : (l === 3 ? [[2, 1], [1, 1]] : [[l, l > 2 ? l : 2]]).map(([a, b]) => [a, b * mal]));
  const knoten = [[0, 0]], neu = []; let b = 0, q = 0, offen = null;
  const zu = () => { if (offen && offen.l > 0.01) neu.push(offen); offen = null; };
  L.forEach((l, t) => {
    if (grenze.has(t)) zu();
    let len = 0; for (const [a, c] of stuecke(l)) { b += a; q += c; len += c; knoten.push([b, q]); }
    let s = q - len, rest = len;
    while (rest > 0.01) { if (!offen) offen = { q: s, l: 0, alt: t }; const x = Math.min(rest, art - offen.l); offen.l += x; s += x; rest -= x; if (offen.l >= art - 0.01) zu(); }
  }); zu();
  const um = (x, i, j) => { let a = 0, e = knoten.length - 1; while (e - a > 1) { const m = (a + e) >> 1; if (knoten[m][i] <= x) a = m; else e = m; } const [k0, k1] = [knoten[a], knoten[e]]; return k0[j] + (x - k0[i]) * (k1[j] - k0[j]) / (k1[i] - k0[i] || 1); };
  const bVon = (p) => { const t = Math.floor(p / 16); return t >= takte.length ? beginn[takte.length] + (p / 16 - takte.length) * 4 : p < 0 ? p / 4 : beginn[t] + Math.min((p - t * 16) / 4, L[t]); };
  const pVon = (x) => { let a = 0, e = takte.length; while (e - a > 1) { const m = (a + e) >> 1; if (beginn[m] <= x) a = m; else e = m; } return a * 16 + Math.min(L[a], x - beginn[a]) * 4; };
  return { art, altArt, wechsel, mal, bpm, teile, takte: neu, ende: q, qVon: (p) => um(bVon(p), 0, 1), pVonQ: (x) => pVon(um(x, 1, 0)), qAusB: (x) => um(x, 0, 1), beginn };
}

/* ---------- Harmonie der Fassung ----------
   Akkorde als Strecken in q. Sehr kurze (unter einem Schlag des Songs) gehen im Nachbarn auf: Das ist fast immer ein Hörfehler
   oder ein Durchgang, und ein Stil mit eigenem Rhythmus stolpert darüber. */
// Die Terz entscheidet über Dur und Moll. Sie klingt, wenn sie sicher ist oder zur Tonart passt und die andere Terz klar schwächer ist.
const SICHER = { ton: 7, leiter: 4, mal: 2, sieben: 6 };
// Sicherheit eines Akkords in der Fassung: Mittel über alle Stellen, an denen er so gehört wurde und die hier zusammengelegt sind
function sicher(x, roh) { return x.w || null; }
function harmonie(song, P) {
  const roh = []; for (let t = 0; t < song.takte.length; t++) { const tk = song.takte[t]; lagen(tk).forEach((s, i) => { if (s < taktSchritte(tk)) roh.push({ p: t * 16 + s, a: tk.c[i], w: tk.w && tk.w[i] }); }); }
  const l = roh.map((x) => ({ q: P.qVon(x.p), a: x.a, w: x.w }));
  const zus = () => { for (let i = l.length - 1; i > 0; i--) if (G.gleich(l[i].a, l[i - 1].a)) l.splice(i, 1); };
  zus(); const bis = (i) => (l[i + 1] ? l[i + 1].q : P.ende), kurz = 0.99 * P.mal * (P.wechsel && P.art === 4 ? 0.5 : 1);
  for (let i = l.length - 1; i >= 0 && l.length > 1; i--) if (bis(i) - l[i].q < kurz) { if (i === 0) { l[1].q = l[0].q; l.shift(); } else if (l[i + 1] && l[i].q % P.art === 0) { l[i + 1].q = l[i].q; l.splice(i, 1); } else l.splice(i, 1); }
  zus();
  const h = l.map((x, i) => ({ q: Math.round(x.q * 4) / 4, bis: 0, a: x.a, w: sicher(x, roh, P) })); h.forEach((x, i) => { x.bis = h[i + 1] ? h[i + 1].q : P.ende; });
  return h.filter((x) => x.bis > x.q);
}

/* ---------- Griffe ----------
   Umkehrung mit der kleinsten Bewegung zum vorigen Griff, unter der Melodie, ohne enge Sekunden. */
function griff(a, vorher, mitte = 60, farbe = false, w = null, L = null) {
  let iv = intervalle(a); if (w) { const s = (d) => +w[mod12(a.r + d)], f = iv.filter((d, i) => i === 0 || (i >= 3 ? s(d) >= SICHER.sieben : (d !== 3 && d !== 4) || s(d) >= SICHER.ton || (s(d) >= (L && L.has(mod12(a.r + d)) ? SICHER.leiter : SICHER.leiter + 2) && s(d) >= SICHER.mal * s(7 - d)))); iv = f.length > 1 ? f : [0, 7]; farbe = farbe && iv.length > 2; } if (farbe && iv.length === 3 && !a.q) iv = iv.concat(a.m ? 10 : 14); if (iv.length > 3 && iv.includes(7)) iv = iv.filter((i) => i !== 7);
  const pc = [...new Set(iv.map((i) => mod12(a.r + i)))]; let best = null, wert = Infinity;
  for (let tief = mitte - 9; tief <= mitte + 2; tief++) {
    if (!pc.includes(mod12(tief))) continue;
    const g = pc.map((x) => tief + mod12(x - tief)).sort((x, y) => x - y), m = g.reduce((x, y) => x + y, 0) / g.length; let w = Math.abs(m - mitte) * 0.5;
    if (vorher) for (const x of g) w += Math.min(...vorher.map((y) => Math.abs(x - y)));
    for (let i = 1; i < g.length; i++) if (g[i] - g[i - 1] === 1) w += 6;
    if (w < wert) { wert = w; best = g; }
  }
  return best;
}
const naheTon = (pc, ziel, von, bis) => { let b = null; for (let m = von; m <= bis; m++) if (mod12(m) === mod12(pc) && (b === null || Math.abs(m - ziel) < Math.abs(b - ziel))) b = m; return b; };

/* ---------- Steigerung ----------
   Jeder Teil bekommt eine Stufe 0–3: wie viel spielt mit. der lauteste wiederkehrende Teil voll, Intro und erster gesungener Teil schlanker. */
function stufen(P, song) {
  const l = P.teile.map((t) => { const x = song.laut ? song.laut.slice(t.von, t.bis).reduce((a, b) => a + b[0], 0) / (t.bis - t.von) : 0.7; return x; }), hoch = Math.max(...l, 0.01);
  let gesungen = 0;
  return P.teile.map((t, i) => { const r = l[i] / hoch; if (t.stark) return 3; if (t.art === 'Intro') return 1; if (t.art === 'Ende') return i === P.teile.length - 1 ? 1 : 2; if (t.art === 'Instrumental') return r > 0.6 ? 2.5 : 1.5; return gesungen++ === 0 && r < 0.9 ? 1.5 : r < 0.6 ? 1 : r > 0.97 ? 2.5 : 2; });
}

// Rock: Grundton, Quinte, Oktave tief auf der Gitarre, dazu die Terz oben, wenn der Griff eine hat
function machtgriff(h, g) { let r = 40 + mod12(h.a.r - 4); if (r > 47) r -= 0; const iv = intervalle(h.a), q = iv.find((i) => i >= 6 && i <= 8) ?? 7, t = g.map((m) => mod12(m - h.a.r)).find((i) => i === 3 || i === 4); return [r, r + q, r + 12, ...(t ? [r + 12 + t] : [])]; }

function baue(song, wunsch = {}) {
  const id = STILE[wunsch.stil] ? wunsch.stil : 'original', stil = STILE[id], P = plan(song, stil, wunsch), art = P.art, H = harmonie(song, P), ev = [];
  const voll = art * 4, M = stil[art === 3 ? 'drei' : 'vier'] || stil.drei, St = stufen(P, song), instr = { ...stil.instr, ...(wunsch.instr || {}) }, r2 = (x) => Math.round(x * 1000) / 1000;
  const akk = (q) => { let a = 0, e = H.length; while (e - a > 1) { const m = (a + e) >> 1; if (H[m].q <= q + 1e-6) a = m; else e = m; } return H[a]; };
  const add = (s, q, d, x) => ev.push({ s, q: r2(q), d: r2(d), ...x });
  const schwing = (q) => { const f = q % 1; if (stil.schwung && Math.abs(f - 0.5) < 0.02) return q + stil.schwung * 0.5; if (stil.schwung16 && (Math.abs(f - 0.25) < 0.02 || Math.abs(f - 0.75) < 0.02)) return q + stil.schwung16 * 0.25; return q; };
  // Gleichmäßiger Zufall: dieselbe Fassung klingt bei jedem Abspielen gleich
  let saat = 7; const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647 - 0.5; }, mensch = (stil.mensch || (stil.elektro ? 0 : 0.4)) * 0.012 * P.bpm / 60;
  const teilVon = (t) => { let k = 0; while (k + 1 < P.teile.length && P.teile[k + 1].von <= t) k++; return k; };
  // Gehörte Basstöne: je Strecke der Ton, der am längsten klingt (nur wenn er zum Akkord passt, sonst der Grundton)
  const bassQ = (song.bass || []).map((n) => ({ q: P.qVon(n.p), bis: P.qVon(n.p + n.d), m: n.m }));
  const basston = (h, von, bis) => {
    const z = {}; for (const n of bassQ) { if (n.q >= bis) break; const u = Math.min(n.bis, bis) - Math.max(n.q, von); if (u > 0) z[mod12(n.m)] = (z[mod12(n.m)] || 0) + u; }
    const b = Object.entries(z).sort((x, y) => y[1] - x[1])[0]; if (!b || b[1] < 0.55 * (bis - von)) return h.a.r; const pc = +b[0];
    return intervalle(h.a).slice(1, 3).some((i) => mod12(h.a.r + i) === pc) && !stil.elektro ? pc : h.a.r;
  };
  const leiter = song.tonart ? G.leiterVon(song.tonart) : null;
  const teilIdx = P.takte.map((t) => teilVon(t.alt)), stufe = teilIdx.map((k) => St[k]), letzter = P.takte.map((_, i) => i === P.takte.length - 1 || teilIdx[i + 1] !== teilIdx[i]), erster = P.takte.map((_, i) => i === 0 || teilIdx[i - 1] !== teilIdx[i]);
  const steigt = P.takte.map((_, i) => stil.aufbau && (letzter[i] || letzter[i + 1]) && St[teilIdx[i] + 1] === 3 && stufe[i] < 3 && (!erster[i] || letzter[i + 1]));

  /* Schlagzeug */
  const echtDrums = stil.original && !P.wechsel && song.drums && song.drums.some((t) => t[0] | t[1]);
  const ds = (i, q, vv, x) => add('drums', schwing(q) + (mensch ? zufall() * mensch * 0.5 : 0), 0.25, { i, v: Math.max(0.05, Math.min(1, vv * (stil.leise ? 0.65 : 0.9) * (1 + (stil.elektro ? 0 : zufall() * 0.15)))), ...x });
  P.takte.forEach((tk, t) => {
    const n = Math.round(tk.l * 4), s = stufe[t], ganz = n === voll;
    if (echtDrums) return;
    const setze = (l, i, f = 1) => { for (const x of l || []) { const [st, w] = Array.isArray(x) ? x : [x, 1]; if (st < n) ds(i, tk.q + st / 4, w * f * (st === 0 ? 1.1 : i === 'kick' || i === 'hat' ? 0.86 : 1)); } };
    const anfang = P.takte.findIndex((_, i) => teilIdx[i] === teilIdx[t]), vierter = (t - anfang) % 4 === 3, achter = (t - anfang) % 8 === 0 && t > anfang;
    const fuell = letzter[t] && ganz && t < P.takte.length - 1 && !steigt[t], aufbau = steigt[t], halb = fuell ? n - 4 : n;
    if (aufbau) {   // Wirbel zum Refrain: erst Achtel, dann Sechzehntel, Kick setzt am Ende aus
      const zwei = letzter[t]; for (let st = 0; st < n; st += zwei ? 1 : 2) ds('snare', tk.q + st / 4, 0.25 + 0.55 * ((zwei ? n : 0) + st) / (2 * n));
      if (!zwei) setze(M.k, 'kick'); if (zwei) ds('rausch', tk.q, 0.8, { d: tk.l }); return;
    }
    const nur = (l) => (fuell && !stil.elektro ? (l || []).filter((x) => (Array.isArray(x) ? x[0] : x) < halb) : l);
    if (s > 1 || !stil.elektro) setze(M.k, 'kick', s <= 1 && !stil.elektro ? 0.8 : 1); else setze(M.k, 'kick', 0.9);
    if (s > 1) setze(nur(M.s), 'snare'); else if (!stil.elektro && M.s?.length) setze(nur(M.s), 'rand', 0.6);
    setze(nur(M.h), 'hat', s <= 1 ? 0.7 : 1); if (s >= 2) setze(nur(M.o), 'offen', s >= 3 ? 0.9 : 0.55); if (s >= 1.5) setze(nur(M.r), 'perk');
    if (fuell && s > 1) {
      if (stil.elektro) { ds('snare', tk.q + (n - 2) / 4, 0.5); ds('snare', tk.q + (n - 1) / 4, 0.7); }
      else if (stil.leise) { ds('snare', tk.q + (n - 2) / 4, 0.4); }
      else for (const [st, i, w] of [[4, 'snare', 0.7], [3, 'snare', 0.5], [2, 'tomh', 0.8], [1, 'tomt', 0.85]]) ds(i, tk.q + (n - st) / 4, w);
    }
    if (vierter && !fuell && ganz && s >= 1.5) {   // kleiner Übergang: Vorschläge auf der Snare, die Hi-Hat geht auf
      if (stil.elektro) { ds(id === 'house' ? 'snare' : 'perk', tk.q + (n - 1) / 4, 0.4); ds('kick', tk.q + (n - 1) / 4, 0.45); }
      else { ds('snare', tk.q + (n - 1) / 4, 0.35); if (!stil.leise && id !== 'reggae') { ds('snare', tk.q + (n - 3) / 4, 0.3); ds('offen', tk.q + (n - 2) / 4, 0.5); } }
    }
    if (achter && s >= 1.5 && (stil.elektro || id === 'disco')) ds('becken', tk.q, 0.45);
    if (erster[t] && t && s >= 2) ds('becken', tk.q, stil.leise ? 0.4 : 0.75);
  });
  if (echtDrums) song.drums.forEach((d, t) => { for (let st = 0; st < taktSchritte(song.takte[t]); st++) ['kick', 'snare', 'hat'].forEach((i, x) => { if (d[x] >> st & 1) add('drums', P.qVon(t * 16 + st), 0.25, { i, v: x === 2 ? (st % 4 ? 0.5 : 0.7) : 0.85 }); }); });

  /* Bass */
  const lage = stil.elektro ? 38 : 36, unten = 28, oben = 48; let bv = lage;
  const nutzt = (stil.original || stil.mitBass) && !P.wechsel && P.mal === 1 && bassQ.length >= song.takte.length;
  if (nutzt) {
    const E = G.bassLinie(song); for (const n of E) { const q = P.qVon(n.p), e = P.qVon(n.p + n.d); if (e > q) { let m = n.m; while (m > 50) m -= 12; while (m < 26) m += 12; add('bass', stil.original ? q + (n.o || 0) * 0.25 * 0.6 : q, Math.max(0.2, e - q - 0.03), { m, v: 0.65 + 0.35 * (n.v ?? 0.8) }); } }
  } else for (let t = 0; t < P.takte.length; t++) {
    const tk = P.takte[t], n = Math.round(tk.l * 4), s = stufe[t]; if (stil.elektro && s <= 1 && P.teile.length > 2) continue; if (steigt[t] && letzter[t]) continue;
    let mu = t % 2 && M.bass2 ? M.bass2 : M.bass;
    if (mu === 'gehend') {   // Viertel: Grundton auf dem Wechsel, dann Akkord- und Leitertöne auf den nächsten Grundton zu
      for (let st = 0; st < n; st += 4) {
        const q = tk.q + st / 4, h = akk(q); if (!h.a) continue; const naechst = akk(Math.min(P.ende - 0.01, h.bis)), neuA = q - h.q < 0.99 || st === 0;
        let m; if (neuA) m = naheTon(basston(h, q, Math.min(h.bis, q + 1)), Math.abs(bv - 38) > 8 ? 38 : bv, unten, oben);
        else if (h.bis - q <= 1.01 && naechst.a && naechst !== h) { const z = naheTon(naechst.a.r, bv, unten, oben), k = [z - 1, z + 1, z - 2, z + 2].filter((x) => intervalle(h.a).includes(mod12(x - h.a.r)) || (leiter && leiter.has(mod12(x)))); m = k.sort((x, y) => Math.abs(x - bv) - Math.abs(y - bv))[0] ?? z + 1; }
        else { const k = []; for (let x = unten; x <= oben; x++) if (intervalle(h.a).includes(mod12(x - h.a.r)) && x !== bv) k.push(x); m = k.sort((x, y) => Math.abs(x - bv - (st % 8 ? 3 : -3)) - Math.abs(y - bv - (st % 8 ? 3 : -3)))[0]; }
        bv = m; add('bass', q + (mensch ? zufall() * mensch * 0.4 : 0), 0.92, { m, v: (st === 0 ? 0.95 : 0.7) + zufall() * 0.08 });
      }
      continue;
    }
    const gespielt = new Set(), spiele = (st, l, ton, h) => {
      const q = tk.q + st / 4, ende = Math.min(q + l / 4, h.bis, tk.q + tk.l), naechst = akk(Math.min(P.ende - 0.01, h.bis)); if (gespielt.has(st)) return; gespielt.add(st);
      const g = basston(h, h.q, Math.min(h.bis, h.q + 2)); let m = naheTon(g, lage - 1, unten, 40);
      if (ton === 'q' && !['dim', 'aug', 'dim7', 'hdim7'].includes(h.a.q)) m = naheTon(h.a.r + 7, m, unten, 45); else if (ton === 'o') m += 12; else if (ton === 'd') m = naheTon(h.a.r + (intervalle(h.a)[1]), m + 2, unten, 45);
      else if (ton === 'z' && naechst.a && naechst !== h && Math.abs(h.bis - (tk.q + tk.l)) < 0.01 && leiter) { const z = naheTon(naechst.a.r, m, unten, 45), k = [z - 1, z - 2, z + 2, z + 1].filter((x) => leiter.has(mod12(x))); m = k[0] ?? m; }
      add('bass', schwing(q), Math.max(0.1, ende - q - (stil.elektro ? 0.02 : 0.04)), { m, v: st === 0 ? 1 : st % 4 === 0 ? 0.82 : 0.7 });
    };
    for (const [st, l, ton] of mu) { if (st >= n) continue; const h = akk(tk.q + st / 4); if (h.a) spiele(st, l, ton, h); }
    for (const h of H) if (h.a && h.q > tk.q + 0.01 && h.q < tk.q + tk.l - 0.24) { const st = Math.round((h.q - tk.q) * 4); if (!mu.some(([x]) => x === st || (stil.elektro && Math.abs(x - st) <= 1))) spiele(st, 2, 'r', h); }   // jeder Wechsel bekommt seinen Basston
  }

  /* Begleitung */
  let gv = null; const kl = (x) => (x ? { k: x } : {}), griffe = new Map(), gf = (h) => { if (!griffe.has(h)) { gv = griff(h.a, gv, stil.macht ? 57 : 60, stil.farbe, h.w, leiter); griffe.set(h, gv); } return griffe.get(h); };
  const muster = stil.original && song.anschlag && !P.wechsel ? song.anschlag.map(([st, l]) => [st, l, st === 0 ? 1 : st % 4 === 0 ? 0.85 : 0.7]) : null;
  for (let t = 0; t < P.takte.length; t++) {
    const tk = P.takte[t], n = Math.round(tk.l * 4), s = stufe[t]; if (steigt[t] && letzter[t] && stil.elektro) continue;
    let mu = muster || (t % 2 && M.griff2 ? M.griff2 : M.griff);
    if (mu === 'arpeggio') {   // gebrochener Akkord in Achteln, unten beginnend; der erste Ton trägt
      for (let st = 0; st < n; st += 2) { const q = tk.q + st / 4, h = akk(q); if (!h.a) continue; const g = gf(h), reihe = [0, 1, 2, 1, g.length > 3 ? 3 : 0, 2, 1, 2], seit = Math.round((q - Math.max(h.q, tk.q)) * 2), m = seit === 0 ? g[0] : g[reihe[seit % 8] % g.length] + (seit % 8 === 4 && g.length < 4 ? 12 : 0);
        add('tasten', q + (mensch ? zufall() * mensch * 0.4 : 0), Math.min(h.bis, tk.q + tk.l) - q, { m, v: (seit === 0 ? 0.8 : 0.5) + zufall() * 0.08 }); }
    } else {
      if (stil.elektro && s <= 1.5 && s > 0 && !stil.leise) mu = mu.filter((x, i) => i % 2 === 0);
      const da = new Set(), setze = (st, l, w, h) => { const q = tk.q + st / 4, e = Math.min(q + l / 4, h.bis, tk.q + tk.l); if (e - q < 0.1) return; da.add(st); const g = gf(h), tief = stil.macht ? machtgriff(h, g) : g, neben = schwing(q) + (mensch ? zufall() * mensch * 0.3 : 0); for (const m of tief) add('tasten', neben, e - q, { m, v: w * (s <= 1 ? 0.75 : s >= 3 ? 1 : 0.88) * (stil.leise ? 0.75 : 0.9) }); };
      for (const [st, l, w] of mu) if (st < n) { const h = akk(tk.q + st / 4); if (h.a) setze(st, l, w, h); }
      if (!stil.elektro) for (const h of H) if (h.a && h.q >= tk.q - 0.01 && h.q < tk.q + tk.l - 0.3) { const st = Math.round((h.q - tk.q) * 4); if (!da.has(st) && !da.has(st + 1) && (st || !['reggae', 'walzer', 'swing', 'disco', 'funk'].includes(id))) setze(st, 3, 0.75, h); }
    }
  }
  // Fläche: lange Töne darunter, im Refrain und Zwischenspiel (im Elektro-Stil auch im Intro)
  if (stil.flaeche && instr.tasten !== stil.flaeche) for (const h of H) { if (!h.a) continue; let a = h.q; while (a < h.bis - 0.01) { let t = 0; while (t + 1 < P.takte.length && P.takte[t + 1].q <= a + 0.01) t++; let e = Math.min(h.bis, P.ende), s = stufe[t]; const te = P.takte.findIndex((x, i) => i > t && teilIdx[i] !== teilIdx[t]); if (te > 0) e = Math.min(e, P.takte[te].q); if (s >= 2.5 || (stil.elektro && s <= 1)) for (const m of gf(h).slice(0, 3)) add('tasten', a, e - a - 0.02, { m: m + (stil.elektro ? 0 : 12), v: 0.42, k: stil.flaeche }); a = e; } }

  /* Melodie */
  const mel = stil.original ? (song.melGenau ? song.mel : G.singbar(song)) : G.singbar(song), fein = P.wechsel ? 0.5 : 0.25, L = [];
  for (const n of mel || []) {
    let q = P.qVon(n.p), e = P.qVon(n.p + n.d); if (!stil.original) { const f = (e - q) < 0.45 ? 0.25 : fein; q = Math.round(q / f) * f; e = Math.max(q + 0.25, Math.round(e / 0.25) * 0.25); }
    const w = L[L.length - 1]; if (w && q <= w.q + 0.01) { if (e - q > w.e - w.q) { w.m = n.m; w.e = e; } continue; } if (w && w.e > q) w.e = q; L.push({ q, e, m: n.m, v: n.v, o: n.o });
  }
  // Nach dem Verschieben liegt mancher Ton über einem anderen Akkord: lange betonte Töne, die dort reiben, rücken auf den Akkord
  if (P.wechsel || P.mal !== 1) for (const n of L) { const h = akk(n.q); if (h.a && n.e - n.q >= 0.9 && intervalle(h.a).some((i) => Math.abs(mod12(n.m - h.a.r - i + 6) - 6) === 1) && !intervalle(h.a).includes(mod12(n.m - h.a.r))) n.m = [n.m - 1, n.m + 1].find((m) => intervalle(h.a).includes(mod12(m - h.a.r))) ?? n.m; }
  // Lage: die Melodie als Ganzes in die gute Lage des Instruments, über die Begleitung
  if (L.length) { const m0 = median(L.map((n) => n.m)), sch = m0 < 62 ? 12 * Math.ceil((62 - m0) / 12) : m0 > 79 ? -12 : 0; for (const n of L) add('melodie', stil.original ? n.q + (n.o || 0) * 0.15 : schwing(n.q), Math.max(0.15, n.e - n.q - 0.03), { m: n.m + sch, v: 0.7 + 0.3 * (n.v ?? 0.7) }); }

  // Ein Tonarten-Wunsch verschiebt alles außer den Trommeln
  if (wunsch.transpo) for (const e of ev) if (e.m !== undefined) e.m += wunsch.transpo;
  ev.sort((a, b) => a.q - b.q);
  // Zusammen angeschlagene Töne sind ein Griff (mit = die übrigen Töne): Gitarren streichen ihn an, die Lautstärke stimmt
  const buendel = []; let griff_ = null; for (const e of ev) { if (e.s === 'tasten') { if (griff_ && griff_.q === e.q && griff_.d === e.d && griff_.k === e.k) { (griff_.mit ||= []).push(e.m); continue; } griff_ = e; } buendel.push(e); }
  ev.splice(0, ev.length, ...buendel);
  // Schwankt die Aufnahme so stark, dass ein festes Tempo die Stimme verzerren würde, folgt die Band der Aufnahme
  let folgt = !!stil.folgt && !P.wechsel;
  if (!folgt && !P.wechsel && song.zeiten && song.echt) { const z = song.zeiten; let n = 0, weit = 0; for (let i = 1; i < z.length; i++) { const d = z[i] - z[i - 1]; if (d < 0.05) continue; n++; const v = d * P.bpm / 60 / P.mal; if (v < 0.72 || v > 1.4) weit++; } if (weit > 0.05 * n) { folgt = true; P.bpm = song.bpm * P.mal; } }
  return { stil: id, name: stil.name, art, bpm: Math.round(P.bpm * 10) / 10, mal: P.mal, wechsel: P.wechsel, folgt, original: !P.wechsel, plan: P, harmonie: H, takte: P.takte, teile: P.teile.map((x, i) => ({ ...x, stufe: St[i], q: P.qVon(x.von * 16) })), ende: P.ende, ev, instr, pumpt: stil.pumpt || 0 };
}
// Uhr einer Fassung: Viertel → Sekunde ab Beginn. „folgt“ übernimmt das Schwanken der Aufnahme, sonst festes Tempo.
function uhr(song, f, tempo = 1) { return f.folgt && song.zeiten ? (q) => G.zeitBei(song.zeiten, f.plan.pVonQ(q)) / tempo : (q) => q * 60 / f.bpm / tempo; }
// Zeitkarte für die Originalspuren: [[Sekunde in der Aufnahme, Sekunde in der Fassung], …], ein Anker je Schlag. Nur ohne Taktwechsel.
function karte(song, f, tempo = 1) {
  if (f.wechsel || !song.zeiten) return null; const u = uhr(song, f, tempo), z = song.zeiten, l = [];
  for (let i = 0; i < z.length; i++) { if (i && z[i] - z[i - 1] < 0.05) continue; const b = u(f.plan.qVon(i * 4)); if (!l.length || b > l[l.length - 1][1] + 0.02) l.push([z[i], b]); }
  // Vor dem ersten Schlag (Auftakt) und hinter dem letzten im Tempo der Nachbarn weiter
  const [a, b] = l, r0 = (b[0] - a[0]) / (b[1] - a[1]), y = l[l.length - 1], x = l[l.length - 5] || a, r1 = (y[0] - x[0]) / (y[1] - x[1]), vor = Math.min(a[0], AUFTAKT * r0);
  l.unshift([a[0] - vor, a[1] - vor / r0]); l.push([y[0] + 6, y[1] + 6 / r1]);
  return l;
}
const AUFTAKT = 3;
return { SICHER, STILE, uhr, karte, plan, harmonie, griff, baue };
})();
if (typeof module !== 'undefined') module.exports = Arrangeur;
