/* Probenraum: der Arrangeur. Macht aus dem Gerüst eines Songs (geruest.js) eine Fassung in einem Stil.
   Was den Song ausmacht, bleibt: Melodie, Akkordfolge, Basstöne auf den Wechseln, Ablauf der Teile.
   Der Stil bringt Taktart, Rhythmus, Lagen, Klang und Steigerung.
   Alle Zeiten der Fassung stehen in Vierteln (q). Ereignis: { q, d, s: Spur, m: Ton | i: Trommel, v: 0–1, k: Klang }.
   Reine Rechnung ohne Browser, läuft auch im Prüfstand (Node). */
'use strict';
const Arrangeur = (() => {
const G = typeof Geruest !== 'undefined' ? Geruest : require('./geruest.js');
const Var = typeof Variationen !== 'undefined' ? Variationen : require('./variationen.js');
const { mod12, intervalle, taktSchritte, lagen, median } = G;

/* ---------- Stile ----------
   Muster stehen in Sechzehnteln je Takt, einmal für 4/4 und einmal für 3/4 (drei).
   Trommeln: k Kick, s Snare/Clap, h Hi-Hat, o offene Hi-Hat, r Rand/Perkussion. Zahl = Schritt, [Schritt, Lautstärke] = leiser.
   bass: [Schritt, Länge, Ton]: r Basston, q Quinte, o Oktave, d Terz, z Durchgang zum nächsten Akkord.
   griff: [Schritt, Länge, Lautstärke] oder { roll: Töne des Griffs der Reihe nach, schritt: Sechzehntel je Ton } für gebrochene Akkorde.
   k2, h2, bass2 …: Muster für jeden zweiten Takt. glanz: zweite Stimme der Begleitung ab Stufe „ab“, gerollt (roll) oder als Einwurf am Ende von zwei Takten (stoss).
   macht: Quintgriffe der E-Gitarre (blank = ohne Terz, die verzerrt schmutzig klingt). schlicht: keine Trommelwirbel. still: kein Schlagzeug. nurSchlag: Begleitung nur im Muster.
   gruppe: Fach in der Stil-Auswahl. bpm: Tempobereich. folgt: Band bleibt im schwankenden Tempo der Aufnahme. */
const v = (l, x) => l.map((s) => [s, x]), achtel = [0, 2, 4, 6, 8, 10, 12, 14], ach3 = [0, 2, 4, 6, 8, 10], sechz = [...Array(16).keys()], sech3 = [...Array(12).keys()];
const hh = (l) => l.map((s) => [s, s % 4 === 0 ? 0.9 : s % 2 === 0 ? 0.6 : 0.35]);
const STILE = {
  original: { gruppe: 'band', name: 'Original', folgt: true, original: true, bpm: [40, 260],
    vier: { k: [0, 8, 10], s: [4, 12], h: hh(achtel), bass: [[0, 6, 'r'], [6, 2, 'r'], [8, 6, 'r'], [14, 2, 'z']], griff: [[0, 6, 1], [6, 2, 0.7], [8, 6, 0.9], [14, 2, 0.7]] },
    drei: { k: [0], s: [[4, 0.6], [8, 0.6]], h: hh(ach3), bass: [[0, 8, 'r'], [8, 4, 'q']], griff: [[0, 4, 1], [4, 4, 0.7], [8, 4, 0.7]] },
    instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'klavier', melodie: 'floete' } },
  pop: { gruppe: 'band', name: 'Pop', bpm: [76, 132], mitBass: true,
    vier: { k: [0, 8, [10, 0.7]], s: [4, 12], h: hh(achtel), o: [[14, 0.5]], bass: [[0, 3, 'r'], [3, 3, 'r'], [6, 2, 'r'], [8, 3, 'r'], [11, 3, 'r'], [14, 2, 'z']], griff: [[0, 3, 1], [3, 3, 0.75], [6, 5, 0.85], [11, 3, 0.7], [14, 2, 0.7]] },
    drei: { k: [0, [6, 0.6]], s: [[8, 0.9]], h: hh(ach3), bass: [[0, 6, 'r'], [6, 2, 'r'], [8, 4, 'z']], griff: [[0, 4, 1], [4, 4, 0.75], [8, 4, 0.8]] },
    flaeche: 'streicher', instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'klavier', melodie: 'floete' } },
  rock: { gruppe: 'band', name: 'Rock', bpm: [92, 176], mitBass: true,
    vier: { k: [0, [6, 0.8], 8, [10, 0.7]], s: [4, 12], h: hh(achtel), bass: achtel.map((s) => [s, 1.8, s === 14 ? 'z' : 'r']), griff: [[0, 3.6, 1], [4, 1.8, 0.7], [6, 3.6, 0.9], [10, 1.8, 0.7], [12, 3.6, 0.85]] },
    drei: { k: [0, [6, 0.7]], s: [8], h: hh(ach3), bass: ach3.map((s) => [s, 1.8, s === 10 ? 'z' : 'r']), griff: [[0, 3.6, 1], [4, 3.6, 0.8], [8, 3.6, 0.9]] },
    macht: true, instr: { drums: 'rock', bass: 'bassplek', tasten: 'egitarre', melodie: 'lead' } },
  ballade: { gruppe: 'ruhig', name: 'Ballade', bpm: [56, 92], leise: true, mensch: 1,
    vier: { k: [0, [10, 0.5]], s: [[8, 0.6]], r: [[4, 0.35], [12, 0.35]], h: hh(achtel), bass: [[0, 8, 'r'], [8, 6, 'q'], [14, 2, 'z']], griff: 'arpeggio' },
    drei: { k: [0], s: [[8, 0.45]], h: hh(ach3), bass: [[0, 8, 'r'], [8, 4, 'z']], griff: 'arpeggio' },
    flaeche: 'streicher', instr: { drums: 'jazz', bass: 'fretless', tasten: 'klavier', melodie: 'geige' } },
  techno: { gruppe: 'elektro', name: 'Techno', bpm: [124, 138], elektro: true, pumpt: 0.75, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [[4, 0.8], [12, 0.8]], h: [[2, 0.5], [6, 0.5], [10, 0.5], [14, 0.5], [1, 0.22], [3, 0.22], [5, 0.22], [7, 0.22], [9, 0.22], [11, 0.22], [13, 0.22], [15, 0.28]], o: [2, 6, 10, 14], r: [[3, 0.4], [6, 0.35], [11, 0.4]], bass: [[1, 0.9, 'r'], [2, 0.9, 'r'], [3, 0.9, 'r'], [5, 0.9, 'r'], [6, 0.9, 'r'], [7, 0.9, 'o'], [9, 0.9, 'r'], [10, 0.9, 'r'], [11, 0.9, 'r'], [13, 0.9, 'r'], [14, 0.9, 'r'], [15, 0.9, 'o']], griff: [[0, 1.5, 1], [3, 1.5, 0.8], [6, 1.5, 0.9], [10, 1.5, 0.8], [13, 1.5, 0.7]] },
    drei: { k: [0, 4, 8], s: [[8, 0.8]], h: [[2, 0.5], [6, 0.5], [10, 0.5]], o: [2, 6, 10], bass: [[1, 0.9, 'r'], [2, 0.9, 'r'], [3, 0.9, 'r'], [5, 0.9, 'r'], [6, 0.9, 'r'], [7, 0.9, 'o'], [9, 0.9, 'r'], [10, 0.9, 'r'], [11, 0.9, 'o']], griff: [[0, 1.5, 1], [3, 1.5, 0.8], [6, 1.5, 0.9], [9, 1.5, 0.7]] },
    flaeche: 'pad', instr: { drums: '909', bass: 'analog', tasten: 'stab', melodie: 'lead' } },
  house: { gruppe: 'elektro', name: 'House', bpm: [116, 128], elektro: true, pumpt: 0.55, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [4, 12], h: v([1, 3, 5, 7, 9, 11, 13, 15], 0.25), o: [2, 6, 10, 14], r: [[7, 0.35], [10, 0.3]], bass: [[0, 2.6, 'r'], [3, 1.5, 'r'], [6, 1.5, 'o'], [10, 1.5, 'r'], [14, 1.5, 'z']], griff: [[0, 2.6, 1], [3, 2, 0.75], [6, 2, 0.8], [10, 2, 0.75], [12, 3, 0.7]] },
    drei: { k: [0, 4, 8], s: [[4, 0.8]], h: v([1, 3, 5, 7, 9, 11], 0.25), o: [2, 6, 10], bass: [[0, 1.5, 'r'], [3, 1.5, 'r'], [6, 1.5, 'o'], [10, 1.5, 'z']], griff: [[0, 2, 1], [3, 2, 0.85], [6, 2, 0.95], [9, 2, 0.8]] },
    flaeche: 'streicher', instr: { drums: '909', bass: 'synthbass', tasten: 'klavier', melodie: 'chor' } },
  disco: { gruppe: 'tanz', name: 'Disco', bpm: [108, 126], pumpt: 0.2, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [4, 12], h: hh([0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15]), o: [2, 6, 10, 14], bass: achtel.map((s) => [s, 1.7, s % 4 ? 'o' : 'r']), griff: [[0, 1.6, 1], [2, 1.2, 0.7], [3, 1, 0.5], [6, 1.2, 0.8], [10, 1.2, 0.8], [11, 1, 0.5], [14, 1.2, 0.8]] },
    drei: { k: [0, 4, 8], s: [[4, 0.7], [8, 0.7]], h: hh([0, 4, 8]), o: [2, 6, 10], bass: ach3.map((s) => [s, 1.7, s % 4 ? 'o' : 'r']), griff: [[2, 1.2, 0.9], [6, 1.2, 0.9], [10, 1.2, 0.9]] },
    flaeche: 'streicher', instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'egitarre', melodie: 'trompete' } },
  funk: { gruppe: 'band', name: 'Funk', bpm: [90, 116], schwung16: 0.1,
    vier: { k: [0, [3, 0.7], 10], s: [4, 12, [7, 0.25], [9, 0.25], [15, 0.25]], h: hh(sechz), bass: [[0, 1.5, 'r'], [3, 0.8, 'o'], [6, 1.5, 'r'], [8, 0.8, 'r'], [10, 1.5, 'q'], [13, 0.8, 'o'], [14, 1.5, 'z']], griff: [[0, 2, 1], [3, 0.8, 0.6], [6, 0.8, 0.8], [10, 0.8, 0.8], [11, 0.8, 0.5], [14, 0.8, 0.7]] },
    drei: { k: [0, [7, 0.7]], s: [[4, 0.9], [8, 0.9]], h: hh(sech3), bass: [[0, 1.5, 'r'], [3, 0.8, 'o'], [6, 1.5, 'q'], [10, 1.5, 'z']], griff: [[2, 0.8, 0.8], [6, 0.8, 0.9], [10, 0.8, 0.8]] },
    instr: { drums: 'rock', bass: 'slap', tasten: 'egitarre', melodie: 'trompete' } },
  hiphop: { gruppe: 'elektro', name: 'Hip-Hop', bpm: [80, 100], schwung16: 0.22,
    vier: { k: [0, [7, 0.75], 10], s: [4, 12], h: hh(achtel).concat([[15, 0.3]]), bass: [[0, 5, 'r'], [7, 2, 'r'], [10, 4, 'r'], [14, 2, 'z']], griff: [[0, 7, 1], [7, 3, 0.6], [10, 6, 0.8]] },
    drei: { k: [0, [6, 0.7]], s: [8], h: hh(ach3), bass: [[0, 5, 'r'], [6, 5, 'r']], griff: [[0, 6, 1], [6, 6, 0.7]] },
    instr: { drums: 'boombap', bass: 'bassfinger', tasten: 'epiano', melodie: 'sax' } },
  lofi: { gruppe: 'ruhig', name: 'Lo-Fi', bpm: [68, 88], schwung16: 0.25, leise: true, mensch: 1.4,
    vier: { k: [0, [7, 0.6], [10, 0.9]], s: [4, 12], h: hh(achtel), bass: [[0, 6, 'r'], [7, 3, 'r'], [10, 6, 'q']], griff: [[0, 9, 1], [10, 6, 0.65]] },
    drei: { k: [0, [6, 0.6]], s: [8], h: hh(ach3), bass: [[0, 6, 'r'], [6, 6, 'q']], griff: [[0, 8, 1], [8, 4, 0.6]] },
    farbe: true, instr: { drums: 'lofi', bass: 'fretless', tasten: 'epiano', melodie: 'kalimba' } },
  reggae: { gruppe: 'tanz', name: 'Reggae', bpm: [66, 88], schwung: 0.16,
    vier: { k: [8], s: [[8, 0.8]], h: hh(achtel), bass: [[0, 2.6, 'r'], [3, 1.6, 'r'], [6, 1.6, 'd'], [8, 3.4, 'q'], [14, 1.6, 'z']], griff: [[2, 1, 1], [6, 1, 0.9], [10, 1, 1], [14, 1, 0.9]] },
    drei: { k: [8], s: [[8, 0.8]], h: hh(ach3), bass: [[0, 2.6, 'r'], [4, 2.6, 'q'], [8, 3, 'r']], griff: [[2, 1, 1], [6, 1, 0.9], [10, 1, 0.9]] },
    instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'orgel', melodie: 'mundharmonika' } },
  bossa: { gruppe: 'ruhig', name: 'Bossa Nova', bpm: [108, 144], leise: true, mensch: 0.6,
    vier: { k: [0, [6, 0.6], 8, [14, 0.6]], r: [0, 3, 6, 10, 13], h: hh(achtel), bass: [[0, 5.5, 'r'], [6, 1.8, 'q'], [8, 5.5, 'q'], [14, 1.8, 'r']], griff: [[0, 2.5, 1], [3, 2.5, 0.8], [6, 3.5, 0.9], [10, 2.5, 0.8], [13, 2.5, 0.85]] },
    drei: { k: [0, [6, 0.6]], r: [0, 4, 7, 10], h: hh(ach3), bass: [[0, 5.5, 'r'], [6, 5.5, 'q']], griff: [[0, 3, 1], [4, 2.5, 0.8], [7, 2.5, 0.85], [10, 2, 0.8]] },
    farbe: true, instr: { drums: 'perkussion', bass: 'kontrabass', tasten: 'akustik', melodie: 'floete' } },
  swing: { gruppe: 'tanz', name: 'Swing', bpm: [112, 190], schwung: 1 / 3, leise: true, mensch: 0.8,
    vier: { k: v([0, 4, 8, 12], 0.3), s: [[14, 0.25]], h: [[0, 0.8], [4, 1], [6, 0.6], [8, 0.8], [12, 1], [14, 0.6]], bass: 'gehend', griff: [[0, 2.4, 1], [6, 1.4, 0.75]] , griff2: [[0, 1.6, 0.9], [6, 1.4, 0.7], [10, 1.4, 0.6]] },
    drei: { k: [[0, 0.4]], s: [[6, 0.2]], h: [[0, 0.8], [4, 1], [6, 0.6], [8, 0.9]], bass: 'gehend', griff: [[4, 1.6, 0.8], [6, 1.4, 0.9]] },
    farbe: true, instr: { drums: 'jazz', bass: 'kontrabass', tasten: 'klavier', melodie: 'sax' } },
  walzer: { gruppe: 'tanz', name: 'Walzer', bpm: [96, 184], art: 3, mensch: 0.8,
    drei: { k: [0], s: [[4, 0.35], [8, 0.35]], h: [[4, 0.35], [8, 0.35]], bass: [[0, 3.6, 'r']], bass2: [[0, 3.6, 'q']], griff: [[4, 2.4, 0.8], [8, 2.4, 0.7]] },
    flaeche: 'streicher', instr: { drums: 'akustik', bass: 'kontrabass', tasten: 'akkordeon', melodie: 'geige' } },
  /* --- Band --- */
  soul: { gruppe: 'band', name: 'Soul', bpm: [88, 128],
    vier: { k: [0, [6, 0.7], 8, [14, 0.5]], s: [4, 12], h: hh(achtel), r: v([0, 4, 8, 12], 0.4), bass: [[0, 2.6, 'r'], [3, 0.9, 'r'], [4, 1.8, 'q'], [6, 1.8, 'o'], [8, 2.6, 'r'], [11, 0.9, 'q'], [12, 1.8, 'o'], [14, 1.8, 'z']], griff: [[0, 3, 0.9], [4, 1.2, 0.8], [8, 3, 0.8], [12, 1.2, 0.8]] },
    drei: { k: [0, [6, 0.6]], s: [8], h: hh(ach3), bass: [[0, 2.6, 'r'], [4, 1.8, 'q'], [6, 1.8, 'o'], [8, 3.4, 'z']], griff: [[0, 3.4, 0.9], [4, 1.2, 0.7], [8, 1.2, 0.8]] },
    glanz: { k: 'blaeser', stoss: [[0, 1.2, 1], [6, 0.8, 0.8], [10, 2.4, 0.9]], stoss3: [[0, 1.2, 1], [6, 2, 0.8]], v: 0.42 }, instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'orgel', melodie: 'sax' } },
  blues: { gruppe: 'band', name: 'Blues', bpm: [72, 126], schwung: 1 / 3,
    vier: { k: [0, 8, [14, 0.4]], s: [4, 12], h: hh(achtel), bass: [[0, 1.8, 'r'], [2, 1.6, 'r'], [4, 1.8, 'd'], [6, 1.6, 'd'], [8, 1.8, 'q'], [10, 1.6, 'q'], [12, 1.8, 'o'], [14, 1.6, 'q']], griff: [[0, 1.6, 0.9], [6, 1.4, 0.8], [8, 1.6, 0.7], [14, 1.4, 0.8]] },
    drei: { k: [0], s: [[4, 0.6], [8, 0.8]], h: hh(ach3), bass: [[0, 1.8, 'r'], [2, 1.6, 'r'], [4, 1.8, 'd'], [6, 1.6, 'd'], [8, 1.8, 'q'], [10, 1.6, 'z']], griff: [[0, 1.6, 0.9], [6, 1.4, 0.8], [10, 1.4, 0.7]] },
    instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'honkytonk', melodie: 'mundharmonika' } },
  country: { gruppe: 'band', name: 'Country', bpm: [92, 144],
    vier: { k: [0, 8], s: [4, 12, [6, 0.25], [14, 0.25]], h: hh(achtel), bass: [[0, 3.4, 'r'], [8, 3.4, 'q'], [14, 1.8, 'z']], griff: [[0, 1.4, 0.7], [4, 2, 1], [6, 1.4, 0.55], [8, 1.4, 0.65], [12, 2, 1], [14, 1.4, 0.55]] },
    drei: { k: [0], s: [[4, 0.6], [8, 0.6]], h: hh(ach3), bass: [[0, 3.6, 'r']], bass2: [[0, 3.6, 'q']], griff: [[4, 2, 0.9], [8, 2, 0.8], [10, 1.4, 0.5]] },
    glanz: { k: 'banjo', roll: [0, 1, 2, 0, 1, 2, 0, 2], schritt: 2, okt: 0, v: 0.5, ab: 1.5 }, instr: { drums: 'akustik', bass: 'kontrabass', tasten: 'akustik', melodie: 'geige' } },
  folk: { gruppe: 'band', name: 'Lagerfeuer', bpm: [76, 132], mensch: 0.8, schlicht: true,
    vier: { k: [0, 8, [10, 0.6]], s: [[4, 0.8], [12, 0.8]], h: hh(achtel), bass: [[0, 6, 'r'], [8, 5, 'r'], [14, 1.8, 'z']], griff: [[0, 3.6, 1], [4, 1.8, 0.6], [6, 3.6, 0.75], [10, 1.8, 0.55], [12, 1.8, 0.8], [14, 1.8, 0.55]] },
    drei: { k: [0], s: [[4, 0.5], [8, 0.6]], h: hh(ach3), bass: [[0, 8, 'r'], [8, 3.6, 'q']], griff: [[0, 3.6, 1], [4, 1.8, 0.7], [6, 1.8, 0.5], [8, 1.8, 0.75], [10, 1.8, 0.5]] },
    instr: { drums: 'cajon', bass: 'kontrabass', tasten: 'akustik', melodie: 'mandoline' } },
  punk: { gruppe: 'band', name: 'Punk', bpm: [150, 196], mitBass: true,
    vier: { k: [0, [6, 0.8], 8, [10, 0.8]], s: [4, 12], h: hh(achtel), o: v([0, 4, 8, 12], 0.5), bass: achtel.map((s) => [s, 1.8, 'r']), griff: achtel.map((s) => [s, 1.7, s % 4 ? 0.8 : 1]) },
    drei: { k: [0, [6, 0.7]], s: [[4, 0.8], 8], h: hh(ach3), bass: ach3.map((s) => [s, 1.8, 'r']), griff: ach3.map((s) => [s, 1.7, s % 4 ? 0.8 : 1]) },
    macht: 'blank', instr: { drums: 'rock', bass: 'bassplek', tasten: 'zerre', melodie: 'zerre' } },
  metal: { gruppe: 'band', name: 'Metal', bpm: [100, 168], macht: 'blank',
    vier: { k: [0, [1, 0.8], 2, [4, 0.8], [6, 0.8], 8, [10, 0.8], [12, 0.8], [14, 0.7], [15, 0.7]], s: [4, 12], h: hh([0, 4, 8, 12]), o: v([0, 4, 8, 12], 0.7), bass: [[0, 0.9, 'r'], [1, 0.9, 'r'], [2, 1.8, 'r'], [4, 1.8, 'r'], [6, 1.8, 'r'], [8, 0.9, 'r'], [9, 0.9, 'r'], [10, 1.8, 'r'], [12, 1.8, 'r'], [14, 1.8, 'z']], griff: [[0, 0.8, 1], [1, 0.8, 0.8], [2, 1.6, 0.9], [4, 3.6, 1], [8, 1.6, 1], [10, 1.6, 0.85], [12, 3.6, 1]] },
    drei: { k: [0, 1, 2, [4, 0.8], 6, [8, 0.8], 10], s: [8], h: hh([0, 4, 8]), o: v([0, 4, 8], 0.7), bass: ach3.map((s) => [s, 1.8, 'r']), griff: [[0, 0.8, 1], [1, 0.8, 0.8], [2, 1.6, 0.9], [4, 3.6, 1], [8, 3.6, 1]] },
    instr: { drums: 'hart', bass: 'bassplek', tasten: 'zerre', melodie: 'zerre' } },
  /* --- Elektro --- */
  trance: { gruppe: 'elektro', name: 'Trance', bpm: [130, 142], elektro: true, pumpt: 0.7, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [[4, 0.8], [12, 0.8]], h: v([1, 3, 5, 7, 9, 11, 13, 15], 0.25), o: [2, 6, 10, 14], bass: [2, 3, 6, 7, 10, 11, 14, 15].map((s) => [s, 0.9, 'r']), griff: [[0, 2.6, 1], [3, 2.6, 0.85], [6, 1.7, 0.9], [8, 2.6, 0.95], [11, 2.6, 0.85], [14, 1.7, 0.9]] },
    drei: { k: [0, 4, 8], s: [[8, 0.8]], h: v([1, 3, 5, 7, 9, 11], 0.25), o: [2, 6, 10], bass: [2, 3, 6, 7, 10, 11].map((s) => [s, 0.9, 'r']), griff: [[0, 2.6, 1], [3, 2.6, 0.85], [6, 2.6, 0.9], [9, 2.6, 0.85]] },
    flaeche: 'pad', glanz: { k: 'zupf', roll: [0, 1, 2, 3, 2, 1, 2, 3], schritt: 1, okt: 12, v: 0.42, ab: 0 }, instr: { drums: '909', bass: 'analog', tasten: 'supersaw', melodie: 'supersaw' } },
  dnb: { gruppe: 'elektro', name: 'Drum & Bass', bpm: [160, 176], elektro: true, pumpt: 0.25, aufbau: true, flott: true,
    vier: { k: [0, 10], s: [4, 12, [7, 0.25], [9, 0.3], [15, 0.2]], h: hh(achtel), o: [[14, 0.5]], bass: [[0, 6, 'r'], [6, 3.6, 'r'], [10, 5.6, 'r']], griff: [[0, 3, 0.9], [6, 3, 0.7], [11, 3, 0.75]] },
    drei: { k: [0, 6], s: [4, 10, [9, 0.3]], h: hh(ach3), bass: [[0, 6, 'r'], [6, 5.6, 'r']], griff: [[0, 3, 0.9], [6, 3, 0.75]] },
    flaeche: 'pad', instr: { drums: 'breaks', bass: 'reese', tasten: 'epiano', melodie: 'supersaw' } },
  dubstep: { gruppe: 'elektro', name: 'Dubstep', bpm: [132, 146], elektro: true, pumpt: 0.45, aufbau: true,
    vier: { k: [0, [3, 0.6], [10, 0.8]], s: [8], h: hh(achtel), r: v([5, 11, 14], 0.35), bass: [[0, 3.8, 'r'], [4, 2.8, 'r'], [8, 5.8, 'r'], [14, 1.8, 'o']], griff: [[0, 1.6, 1], [3, 1.6, 0.8], [6, 1.6, 0.9], [11, 1.6, 0.8]] },
    drei: { k: [0, [3, 0.6]], s: [8], h: hh(ach3), bass: [[0, 3.8, 'r'], [4, 3.8, 'r'], [8, 3.8, 'r']], griff: [[0, 1.6, 1], [3, 1.6, 0.8], [6, 1.6, 0.9]] },
    flaeche: 'pad', instr: { drums: 'trap', bass: 'wobbel', tasten: 'stab', melodie: 'lead' } },
  trap: { gruppe: 'elektro', name: 'Trap', bpm: [126, 152], elektro: true, pumpt: 0.3,
    vier: { k: [0, [6, 0.7], [10, 0.8]], s: [8], h: hh(achtel).concat([[13, 0.4], [14.67, 0.4], [15.33, 0.4]]), h2: hh(achtel).concat([[5, 0.4], [6.5, 0.35], [7, 0.45], [7.5, 0.35]]), r: [[3, 0.3], [11, 0.3]], bass: [[0, 5.6, 'r'], [6, 3.6, 'r'], [10, 5.6, 'r']], griff: [[0, 7.6, 1], [8, 7.6, 0.8]] },
    drei: { k: [0, [6, 0.7]], s: [8], h: hh(ach3).concat([[9, 0.4], [10.67, 0.35], [11.33, 0.35]]), bass: [[0, 5.6, 'r'], [6, 5.6, 'r']], griff: [[0, 11, 1]] },
    glanz: { k: 'glocken', roll: [0, 2, 1, 3, 2, 1, 0, 2], schritt: 2, okt: 12, v: 0.3, ab: 1 }, instr: { drums: 'trap', bass: '808', tasten: 'pad', melodie: 'panfloete' } },
  synthwave: { gruppe: 'elektro', name: '80er-Synth', bpm: [88, 124], elektro: true, pumpt: 0.3, aufbau: true,
    vier: { k: [0, 8], s: [4, 12], h: hh(achtel), o: [[14, 0.5]], bass: achtel.map((s) => [s, 1.7, s % 8 === 6 ? 'o' : 'r']), griff: [[0, 5.6, 1], [6, 1.6, 0.8], [8, 7, 0.85]] },
    drei: { k: [0], s: [[4, 0.7], 8], h: hh(ach3), bass: ach3.map((s) => [s, 1.7, s === 10 ? 'o' : 'r']), griff: [[0, 7.6, 1], [8, 3.6, 0.8]] },
    glanz: { k: 'zupf', roll: [0, 1, 2, 3], schritt: 1, okt: 12, v: 0.34, ab: 1.5 }, instr: { drums: 'achtziger', bass: 'fmbass', tasten: 'synthblech', melodie: 'supersaw' } },
  chiptune: { gruppe: 'elektro', name: '8-Bit', bpm: [112, 160], elektro: true,
    vier: { k: [0, 8, [10, 0.7]], s: [4, 12], h: hh(achtel), bass: achtel.map((s) => [s, 1.5, s % 4 ? 'o' : 'r']), griff: { roll: [0, 1, 2, 3], schritt: 1 } },
    drei: { k: [0, [6, 0.7]], s: [[4, 0.7], 8], h: hh(ach3), bass: ach3.map((s) => [s, 1.5, s % 4 ? 'o' : 'r']), griff: { roll: [0, 1, 2, 3], schritt: 1 } },
    instr: { drums: 'chip', bass: 'chip', tasten: 'chip', melodie: 'chip' } },
  /* --- Tanz --- */
  reggaeton: { gruppe: 'tanz', name: 'Reggaeton', bpm: [86, 104], pumpt: 0.25, schlicht: true,
    vier: { k: [0, 4, 8, 12], s: [[3, 0.85], [6, 0.95], [11, 0.85], [14, 0.95]], h: v(achtel, 0.4), bass: [[0, 2.8, 'r'], [3, 2.8, 'r'], [6, 1.8, 'q'], [8, 2.8, 'r'], [11, 2.8, 'r'], [14, 1.8, 'z']], griff: [[0, 2.4, 1], [3, 2.4, 0.8], [6, 1.6, 0.85], [8, 2.4, 0.9], [11, 2.4, 0.8], [14, 1.6, 0.8]] },
    drei: { k: [0, 4, 8], s: [[3, 0.85], [6, 0.9], [10, 0.9]], h: v(ach3, 0.4), bass: [[0, 2.8, 'r'], [3, 2.8, 'r'], [6, 3.6, 'q'], [10, 1.8, 'z']], griff: [[0, 2.4, 1], [3, 2.4, 0.8], [6, 2.4, 0.85], [10, 1.6, 0.8]] },
    instr: { drums: '808', bass: 'sub', tasten: 'marimba', melodie: 'panfloete' } },
  salsa: { gruppe: 'tanz', name: 'Salsa', bpm: [150, 200], schlicht: true, flott: true,
    // Clave 2-3 über zwei Takte (perk), Tumbao im Bass: Er zieht den nächsten Akkord vor die Eins
    vier: { k: [[14, 0.8], [12, 0.8]], s: [[4, 0.7]], o: v([0, 4, 8, 12], 0.7), h: hh(achtel), r: [4, 8], r2: [0, 6, 12], bass: [[0, 5, 'r'], [6, 5.6, 'q'], [12, 3.6, 'o']], griff: [[0, 1.8, 1], [4, 1.6, 0.8], [6, 1.6, 0.9], [10, 1.6, 0.9], [14, 1.6, 0.9]], griff2: [[2, 1.6, 0.9], [6, 1.6, 0.9], [10, 1.6, 0.9], [14, 1.6, 0.9]] },
    drei: { k: [[8, 0.8], [10, 0.8]], s: [[4, 0.7]], o: v([0, 4, 8], 0.7), h: hh(ach3), r: [0, 6], bass: [[0, 5, 'r'], [6, 5.6, 'q']], griff: [[0, 1.8, 1], [4, 1.6, 0.8], [6, 1.6, 0.9], [10, 1.6, 0.9]] },
    glanz: { k: 'blaeser', stoss: [[0, 1.4, 1], [6, 1.2, 0.8]], stoss3: [[0, 1.4, 1]], v: 0.38 }, instr: { drums: 'latin', bass: 'kontrabass', tasten: 'klavier', melodie: 'trompete' } },
  samba: { gruppe: 'tanz', name: 'Samba', bpm: [92, 116], schlicht: true,
    vier: { k: [0, [4, 0.8], [8, 0.85], [12, 0.8], [15, 0.4]], s: [[0, 0.8], [3, 0.35], [4, 0.75], [6, 0.4], [8, 0.8], [11, 0.35], [12, 0.75], [14, 0.4]], h: hh(sechz), r: [0, 3, 6, 8, 11, 14], bass: [[0, 2.8, 'r'], [3, 0.9, 'r'], [4, 2.8, 'q'], [8, 2.8, 'r'], [11, 0.9, 'r'], [12, 2.8, 'q']], griff: [[0, 1.6, 1], [3, 0.9, 0.55], [4, 1.6, 0.8], [7, 0.9, 0.55], [8, 1.6, 0.95], [11, 0.9, 0.55], [12, 1.6, 0.8], [14, 1.6, 0.65]] },
    drei: { k: [[0, 0.6], 4, [8, 0.6]], s: [[3, 0.7], [6, 0.7], [10, 0.7]], h: hh(sech3), r: [0, 3, 5, 8, 10], bass: [[0, 2.8, 'r'], [3, 0.9, 'r'], [4, 2.8, 'q'], [8, 3.6, 'r']], griff: [[0, 1.6, 1], [3, 1.6, 0.8], [6, 1.6, 0.9], [9, 1.6, 0.8]] },
    instr: { drums: 'samba', bass: 'bassfinger', tasten: 'nylon', melodie: 'floete' } },
  ska: { gruppe: 'tanz', name: 'Ska', bpm: [116, 164],
    vier: { k: [0, 8], s: [4, 12], h: hh(achtel), bass: 'gehend', griff: [[2, 1, 1], [6, 1, 0.95], [10, 1, 1], [14, 1, 0.95]] },
    drei: { k: [0], s: [8], h: hh(ach3), bass: 'gehend', griff: [[2, 1, 1], [6, 1, 0.95], [10, 1, 0.95]] },
    glanz: { k: 'blaeser', stoss: [[0, 1.6, 1], [3, 0.8, 0.7], [6, 2.4, 0.9]], stoss3: [[0, 1.6, 1], [6, 1.6, 0.8]], v: 0.42 }, nurSchlag: true, instr: { drums: 'akustik', bass: 'bassplek', tasten: 'egitarre', melodie: 'trompete' } },
  afro: { gruppe: 'tanz', name: 'Afrobeats', bpm: [96, 116], schlicht: true, pumpt: 0.15,
    vier: { k: [0, [7, 0.7], [10, 0.8]], s: [[4, 0.6], [12, 0.9]], h: hh(sechz), r: [3, 6, 10, 12], bass: [[0, 2.8, 'r'], [3, 2.8, 'r'], [7, 2.6, 'q'], [10, 3.6, 'r'], [14, 1.8, 'z']], griff: [[0, 1.6, 0.9], [3, 1.6, 0.8], [6, 1.6, 0.9], [10, 1.6, 0.8], [12, 1.6, 0.7]] },
    drei: { k: [0, [6, 0.8]], s: [[8, 0.9]], h: hh(sech3), r: [3, 6, 10], bass: [[0, 2.8, 'r'], [3, 2.8, 'r'], [6, 3.6, 'q'], [10, 1.8, 'z']], griff: [[0, 1.6, 0.9], [3, 1.6, 0.8], [6, 1.6, 0.9], [9, 1.6, 0.8]] },
    instr: { drums: 'cajon', bass: 'sub', tasten: 'nylon', melodie: 'marimba' } },
  polka: { gruppe: 'tanz', name: 'Polka', bpm: [104, 136], schlicht: true, nurSchlag: true,
    vier: { k: [0, 4, 8, 12], s: v([2, 6, 10, 14], 0.7), h: v([2, 6, 10, 14], 0.4), bass: [[0, 1.8, 'r'], [4, 1.8, 'q'], [8, 1.8, 'r'], [12, 1.8, 'q']], griff: [[2, 1.2, 1], [6, 1.2, 0.9], [10, 1.2, 1], [14, 1.2, 0.9]] },
    drei: { k: [0], s: [[4, 0.6], [8, 0.6]], h: v([4, 8], 0.4), bass: [[0, 3.4, 'r']], bass2: [[0, 3.4, 'q']], griff: [[4, 1.8, 1], [8, 1.8, 0.9]] },
    instr: { drums: 'akustik', bass: 'tuba', tasten: 'akkordeon', melodie: 'klarinette' } },
  tango: { gruppe: 'tanz', name: 'Tango', bpm: [104, 134], schlicht: true, nurSchlag: true,
    vier: { k: [0, [4, 0.7], [8, 0.9], [12, 0.7]], s: [[14, 0.3], [15, 0.4]], h: [], bass: [[0, 2.4, 'r'], [4, 2, 'r'], [8, 2.4, 'q'], [12, 2, 'r'], [14, 1.4, 'z']], griff: [[0, 1.4, 1], [4, 1.4, 0.7], [8, 1.4, 0.9], [12, 1.4, 0.7]], griff2: [[0, 1.4, 1], [2, 1.8, 0.7], [4, 1.4, 0.75], [8, 1.4, 0.95], [12, 1.4, 0.75]] },
    drei: { k: [[0, 0.8], [4, 0.45], [8, 0.45]], s: [[10, 0.3], [11, 0.4]], h: [], bass: [[0, 2.4, 'r'], [4, 2, 'q'], [8, 2, 'r']], griff: [[0, 1.4, 1], [4, 1.4, 0.75], [8, 1.4, 0.75]] },
    flaeche: 'streichquartett', instr: { drums: 'besen', bass: 'kontrabass', tasten: 'akkordeon', melodie: 'geige' } },
  /* --- Ruhig --- */
  jazzbar: { gruppe: 'ruhig', name: 'Jazzbar', bpm: [74, 112], schwung: 1 / 3, leise: true, mensch: 1.2, farbe: true,
    vier: { k: [[0, 0.8], [4, 0.45], [8, 0.65], [12, 0.45]], s: v([4, 12], 0.9), h: [[0, 0.9], [4, 1], [6, 0.4], [8, 0.9], [12, 1], [14, 0.4]], bass: 'gehend', griff: [[0, 3.6, 1], [4, 3.6, 0.6], [8, 5.6, 0.8], [14, 1.6, 0.5]] },
    drei: { k: [[0, 0.7]], s: v([4, 8], 0.6), h: [[0, 0.9], [4, 1], [6, 0.4], [8, 0.9]], bass: 'gehend', griff: [[0, 3.6, 1], [4, 7, 0.65]] },
    instr: { drums: 'besen', bass: 'kontrabass', tasten: 'wurlitzer', melodie: 'sax' } },
  klassik: { gruppe: 'ruhig', name: 'Klassik', bpm: [66, 126], mensch: 1, still: true,
    vier: { bass: [[0, 7.6, 'r'], [8, 7.6, 'q']], griff: { roll: [0, 2, 1, 2], schritt: 2 } },
    drei: { bass: [[0, 11.4, 'r']], griff: { roll: [0, 1, 2, 3, 2, 1], schritt: 2 } },
    flaeche: 'streichquartett', immerFlaeche: true, instr: { drums: 'besen', bass: 'kontrabass', tasten: 'harfe', melodie: 'oboe' } },
  barock: { gruppe: 'ruhig', name: 'Barock', bpm: [72, 116], still: true, mensch: 0.5,
    vier: { bass: 'gehend', griff: [[0, 1.8, 1], [2, 1.6, 0.55], [4, 1.8, 0.85], [6, 1.6, 0.55], [8, 1.8, 0.95], [10, 1.6, 0.55], [12, 1.8, 0.85], [14, 1.6, 0.55]] },
    drei: { bass: 'gehend', griff: [[0, 1.8, 1], [4, 1.8, 0.8], [6, 1.6, 0.55], [8, 1.8, 0.8], [10, 1.6, 0.55]] },
    flaeche: 'streichquartett', immerFlaeche: true, instr: { drums: 'besen', bass: 'kontrabass', tasten: 'cembalo', melodie: 'geige' } },
  spieluhr: { gruppe: 'ruhig', name: 'Schlaflied', bpm: [60, 92], leise: true, mensch: 0.6, still: true,
    vier: { bass: [[0, 7.6, 'r'], [8, 7.6, 'q']], griff: { roll: [0, 1, 2, 3, 2, 1, 2, 1], schritt: 2 } },
    drei: { bass: [[0, 11.4, 'r']], griff: { roll: [0, 1, 2, 3, 2, 1], schritt: 2 } },
    flaeche: 'pad', immerFlaeche: true, instr: { drums: 'besen', bass: 'fretless', tasten: 'spieluhr', melodie: 'glocken' } },
  kirche: { gruppe: 'ruhig', name: 'Kirche', bpm: [60, 104], still: true,
    vier: { bass: 'gehend', griff: [[0, 3.7, 1], [4, 3.7, 0.85], [8, 3.7, 0.95], [12, 3.7, 0.85]] },
    drei: { bass: 'gehend', griff: [[0, 3.7, 1], [4, 3.7, 0.85], [8, 3.7, 0.85]] },
    instr: { drums: 'besen', bass: 'tuba', tasten: 'kirchenorgel', melodie: 'chor' } },
  weihnacht: { gruppe: 'ruhig', name: 'Weihnachten', bpm: [88, 152], schwung: 0.12,
    vier: { k: [0, 8, [10, 0.5]], s: [4, 12], h: hh(achtel), bass: [[0, 3.6, 'r'], [4, 3.4, 'q'], [8, 3.6, 'r'], [12, 1.8, 'q'], [14, 1.8, 'z']], griff: achtel.filter((s) => s % 4 === 0).map((s) => [s, 3, s ? 0.8 : 1]) },
    drei: { k: [0], s: [[4, 0.5], [8, 0.5]], h: hh(ach3), bass: [[0, 7, 'r'], [8, 3.6, 'q']], griff: [[0, 3, 1], [4, 3, 0.75], [8, 3, 0.75]] },
    flaeche: 'streicher', glanz: { k: 'glocken', roll: [3, 2, 1, 2, 3, 2, 1, 0], schritt: 2, okt: 12, v: 0.4, ab: 1.5 }, instr: { drums: 'schellen', bass: 'bassfinger', tasten: 'klavier', melodie: 'glocken' } },
  /* --- Elf Stile aus 0.26, in den Fächern Band, Elektro, Tanz und Ruhig --- */
  gospel: { gruppe: 'band', name: 'Gospel', bpm: [66, 104], schwung: 1 / 3, mensch: 0.7, farbe: true,
    vier: { k: [0, 8, [14, 0.4]], s: [4, 12], h: v([0, 4, 8, 12], 0.9).concat(v([6, 14], 0.45)), r: v([4, 12], 0.8), bass: [[0, 3.6, 'r'], [4, 3.4, 'q'], [8, 3.6, 'r'], [12, 1.8, 'q'], [14, 1.8, 'z']], griff: [[0, 3.6, 1], [4, 1.8, 0.7], [6, 1.8, 0.8], [8, 3.6, 0.9], [12, 1.8, 0.7], [14, 1.8, 0.85]] },
    drei: { k: [0, [6, 0.5]], s: [[4, 0.7], [8, 0.9]], h: hh(ach3), r: v([4, 8], 0.7), bass: [[0, 3.6, 'r'], [4, 3.6, 'q'], [8, 1.8, 'o'], [10, 1.8, 'z']], griff: [[0, 3.6, 1], [4, 1.8, 0.75], [6, 1.8, 0.7], [8, 3.4, 0.85]] },
    flaeche: 'orgel', immerFlaeche: true, instr: { drums: 'motown', bass: 'bassfinger', tasten: 'klavier', melodie: 'chor' } },
  motown: { gruppe: 'band', name: 'Motown', bpm: [104, 140],
    // Snare auf allen vier Schlägen, Tamburin dazu, der Bass läuft und singt
    vier: { k: [0, [6, 0.7], 8, [10, 0.7]], s: [[0, 0.7], 4, [8, 0.7], 12], h: hh([0, 4, 8, 12]), r: [[2, 0.4], [4, 0.9], [6, 0.4], [10, 0.4], [12, 0.9], [14, 0.4]], bass: [[0, 2.8, 'r'], [3, 0.9, 'r'], [4, 1.8, 'd'], [6, 1.8, 'q'], [8, 1.8, 'o'], [10, 0.9, 'q'], [11, 0.9, 'q'], [12, 1.8, 'd'], [14, 1.8, 'z']], griff: [[0, 1.6, 0.8], [4, 1.4, 1], [8, 1.6, 0.8], [12, 1.4, 1]] },
    drei: { k: [0, [6, 0.7]], s: [[0, 0.6], [4, 0.9], [8, 0.9]], h: hh([0, 4, 8]), r: [[2, 0.4], [4, 0.8], [6, 0.4], [8, 0.8], [10, 0.4]], bass: [[0, 2.8, 'r'], [3, 0.9, 'r'], [4, 1.8, 'd'], [6, 1.8, 'q'], [8, 1.8, 'o'], [10, 1.8, 'z']], griff: [[0, 1.6, 0.8], [4, 1.4, 1], [8, 1.4, 0.9]] },
    flaeche: 'streicher', glanz: { k: 'blaeser', stoss: [[0, 1.6, 1], [6, 0.9, 0.8], [8, 2.6, 0.9]], stoss3: [[0, 1.6, 1], [6, 2, 0.8]], v: 0.4 }, instr: { drums: 'motown', bass: 'bassfinger', tasten: 'klavier', melodie: 'sax' } },
  surf: { gruppe: 'band', name: 'Surf-Rock', bpm: [132, 176],
    vier: { k: [0, 8, [10, 0.8]], s: [4, [6, 0.75], 12], h: hh(achtel), bass: achtel.map((s) => [s, 1.7, s === 14 ? 'z' : s % 8 === 4 ? 'q' : 'r']), griff: [[0, 1.6, 1], [3, 1.6, 0.75], [6, 1.6, 0.9], [8, 1.6, 0.85], [11, 1.6, 0.7], [14, 1.6, 0.8]] },
    drei: { k: [0, [6, 0.7]], s: [[4, 0.8], 8, [10, 0.6]], h: hh(ach3), bass: ach3.map((s) => [s, 1.7, s === 10 ? 'z' : s === 4 ? 'q' : 'r']), griff: [[0, 1.6, 1], [3, 1.6, 0.75], [6, 1.6, 0.9], [9, 1.6, 0.75]] },
    instr: { drums: 'rock', bass: 'bassplek', tasten: 'egitarre', melodie: 'surfgitarre' } },
  bluegrass: { gruppe: 'band', name: 'Bluegrass', bpm: [88, 128], still: true, mensch: 0.4, nurSchlag: true,
    // ohne Schlagzeug: Der Bass gibt den Schlag, die Mandoline hackt dazwischen, das Banjo rollt durch
    vier: { bass: [[0, 3, 'r'], [4, 3, 'q'], [8, 3, 'r'], [12, 1.8, 'q'], [14, 1.8, 'z']], griff: [[0, 1.6, 0.8], [2, 0.7, 0.9], [4, 1.4, 0.5], [6, 0.7, 0.9], [8, 1.6, 0.7], [10, 0.7, 0.9], [12, 1.4, 0.5], [14, 0.7, 0.9]] },
    drei: { bass: [[0, 3.6, 'r'], [8, 3, 'q']], griff: [[0, 1.6, 0.8], [4, 0.8, 0.9], [8, 0.8, 0.85]] },
    glanz: { k: 'banjo', roll: [0, 2, 1, 2, 0, 2, 1, 3], schritt: 1, okt: 0, v: 0.6, ab: 0 }, instr: { drums: 'besen', bass: 'kontrabass', tasten: 'mandoline', melodie: 'geige' } },
  ukgarage: { gruppe: 'elektro', name: 'UK Garage', bpm: [126, 136], elektro: true, pumpt: 0.3, aufbau: true, schwung16: 0.2, flott: true,
    // Two-Step: Die Kick lässt die Drei aus, alles dazwischen schwingt
    vier: { k: [0, [10, 0.9]], k2: [0, [7, 0.6], [10, 0.9]], s: [4, 12], h: hh(sechz), o: [[2, 0.6], [6, 0.8], [14, 0.8]], r: [[7, 0.4], [9, 0.3], [15, 0.4]], bass: [[0, 2.6, 'r'], [3, 0.9, 'r'], [6, 2.4, 'o'], [10, 1.6, 'r'], [13, 0.9, 'r'], [14, 1.6, 'z']], griff: [[0, 1.2, 1], [3, 1, 0.8], [6, 1.2, 0.9], [11, 1, 0.8], [14, 1.2, 0.8]] },
    drei: { k: [0, [7, 0.8]], s: [4, [10, 0.8]], h: hh(sech3), o: [[2, 0.6], [6, 0.8]], bass: [[0, 2.6, 'r'], [3, 0.9, 'r'], [6, 2.4, 'o'], [10, 1.6, 'z']], griff: [[0, 1.2, 1], [3, 1, 0.8], [6, 1.2, 0.9], [9, 1.2, 0.8]] },
    flaeche: 'pad', farbe: true, instr: { drums: '909', bass: 'synthbass', tasten: 'orgel', melodie: 'zupf' } },
  amapiano: { gruppe: 'elektro', name: 'Amapiano', bpm: [106, 116], elektro: true, pumpt: 0.15, aufbau: true, schwung16: 0.08, farbe: true,
    vier: { k: v([0, 4, 8, 12], 0.75), s: [[4, 0.4], [12, 0.5]], h: hh(sechz), r: [[3, 0.6], [6, 0.7], [10, 0.6], [13, 0.7]], bass: [[0, 2.6, 'r'], [3, 1.8, 'r'], [6, 2.6, 'o'], [9, 0.9, 'r'], [10, 2.6, 'r'], [14, 1.8, 'q']], bass2: [[0, 2.6, 'r'], [5, 0.9, 'r'], [6, 1.8, 'o'], [8, 0.9, 'o'], [10, 1.8, 'r'], [12, 0.9, 'q'], [14, 1.8, 'z']], griff: [[0, 5.6, 1], [6, 3.6, 0.75], [10, 5.6, 0.85]] },
    drei: { k: v([0, 4, 8], 0.75), s: [[8, 0.5]], h: hh(sech3), r: [[3, 0.6], [6, 0.7], [10, 0.6]], bass: [[0, 2.6, 'r'], [3, 1.8, 'r'], [6, 2.6, 'o'], [10, 1.8, 'z']], griff: [[0, 5.6, 1], [6, 5.6, 0.8]] },
    flaeche: 'pad', instr: { drums: '909', bass: 'logdrum', tasten: 'epiano', melodie: 'sax' } },
  bigband: { gruppe: 'tanz', name: 'Big Band', bpm: [116, 196], schwung: 1 / 3, mensch: 0.5, farbe: true,
    vier: { k: v([0, 4, 8, 12], 0.45), s: [[4, 0.35], [12, 0.45]], h: [[0, 0.8], [4, 1], [6, 0.6], [8, 0.8], [12, 1], [14, 0.6]], o: v([4, 12], 0.6), bass: 'gehend', griff: v([0, 4, 8, 12], 0.7).map(([s, w]) => [s, 1.8, w]) },
    drei: { k: v([0, 4, 8], 0.4), s: [[8, 0.4]], h: [[0, 0.8], [4, 1], [6, 0.6], [8, 0.9]], o: [[4, 0.5]], bass: 'gehend', griff: [[0, 1.8, 0.8], [4, 1.8, 0.7], [8, 1.8, 0.7]] },
    glanz: { k: 'blaeser', stoss: [[0, 1.2, 0.9], [6, 1, 1], [10, 1, 0.8], [14, 1.8, 1]], stoss3: [[0, 1.2, 1], [6, 1.6, 0.9]], v: 0.55, ab: 1.5 }, instr: { drums: 'jazz', bass: 'kontrabass', tasten: 'klavier', melodie: 'trompete' } },
  flamenco: { gruppe: 'tanz', name: 'Flamenco', bpm: [92, 128], schlicht: true, mensch: 0.4,
    // Rumba: angeschlagen auf 3 + 3 + 2, die Hände klatschen dagegen
    vier: { k: [0, [6, 0.7], 8, [14, 0.6]], s: [4, [7, 0.4], 12, [15, 0.4]], h: [], r: [[2, 0.7], [3, 0.5], [6, 0.8], [10, 0.7], [11, 0.5], [14, 0.8]], bass: [[0, 5.4, 'r'], [6, 1.8, 'q'], [8, 5.4, 'r'], [14, 1.8, 'z']], griff: [[0, 2.6, 1], [3, 2.6, 0.85], [6, 1.6, 0.95], [8, 1.6, 0.8], [10, 0.9, 0.55], [11, 0.9, 0.6], [12, 1.6, 0.9], [14, 1.6, 0.7]] },
    drei: { k: [0, [6, 0.7]], s: [4, 8, [11, 0.4]], h: [], r: [[2, 0.7], [4, 0.8], [6, 0.6], [8, 0.8], [10, 0.7]], bass: [[0, 5.4, 'r'], [6, 5.4, 'q']], griff: [[0, 2.6, 1], [3, 0.9, 0.55], [4, 1.8, 0.85], [6, 1.8, 0.7], [8, 1.8, 0.9], [10, 0.9, 0.55], [11, 0.9, 0.6]] },
    instr: { drums: 'palmas', bass: 'fretless', tasten: 'nylon', melodie: 'nylon' } },
  cumbia: { gruppe: 'tanz', name: 'Cumbia', bpm: [84, 106], schlicht: true, nurSchlag: true,
    // Der Schaber macht lang-kurz-kurz, das Akkordeon sitzt zwischen den Schlägen
    vier: { k: [0, [4, 0.7], 8, [12, 0.7]], s: v([6, 14], 0.6), h: [0, 4, 8, 12].flatMap((s) => [[s, 1], [s + 2, 0.6], [s + 3, 0.6]]), o: v([0, 4, 8, 12], 0.5), bass: [[0, 6.6, 'r'], [8, 3.4, 'q'], [12, 3.4, 'r']], griff: [[2, 1.4, 1], [6, 1.4, 0.9], [10, 1.4, 1], [14, 1.4, 0.9]] },
    drei: { k: [0, [4, 0.6], [8, 0.6]], s: [[6, 0.6], [10, 0.6]], h: [0, 4, 8].flatMap((s) => [[s, 1], [s + 2, 0.6], [s + 3, 0.6]]), o: v([0, 4, 8], 0.5), bass: [[0, 3.6, 'r'], [4, 3.4, 'q'], [8, 3.4, 'r']], griff: [[2, 1.4, 1], [6, 1.4, 0.9], [10, 1.4, 0.95]] },
    instr: { drums: 'latin', bass: 'bassfinger', tasten: 'akkordeon', melodie: 'klarinette' } },
  schlager: { gruppe: 'tanz', name: 'Schlager', bpm: [112, 136], pumpt: 0.25, aufbau: true,
    vier: { k: [0, 4, 8, 12], s: [4, 12], h: hh(achtel), o: v([2, 6, 10, 14], 0.8), bass: [[0, 1.7, 'r'], [2, 1.7, 'r'], [4, 1.7, 'q'], [6, 1.7, 'r'], [8, 1.7, 'r'], [10, 1.7, 'r'], [12, 1.7, 'q'], [14, 1.7, 'z']], griff: [[0, 3.6, 1], [4, 1.6, 0.7], [6, 3.6, 0.85], [10, 1.6, 0.7], [12, 3.6, 0.8]] },
    drei: { k: [0, 4, 8], s: [[4, 0.7], [8, 0.8]], h: hh(ach3), o: v([2, 6, 10], 0.7), bass: [[0, 1.7, 'r'], [2, 1.7, 'r'], [4, 1.7, 'q'], [6, 1.7, 'r'], [8, 1.7, 'q'], [10, 1.7, 'z']], griff: [[0, 3.6, 1], [4, 3.6, 0.8], [8, 3.6, 0.8]] },
    flaeche: 'streicher', glanz: { k: 'synthblech', stoss: [[0, 1.4, 1], [3, 1.4, 0.8], [6, 1.8, 0.9]], stoss3: [[0, 1.4, 1], [6, 1.6, 0.8]], v: 0.4 }, instr: { drums: 'achtziger', bass: 'synthbass', tasten: 'klavier', melodie: 'supersaw' } },
  neosoul: { gruppe: 'ruhig', name: 'Neo-Soul', bpm: [68, 96], schwung16: 0.18, mensch: 1.6, farbe: true, leise: true,
    vier: { k: [0, [7, 0.7], [10, 0.8]], s: [4, 12, [15, 0.2]], h: hh(achtel).concat([[11, 0.3]]), bass: [[0, 2.6, 'r'], [3, 1.6, 'o'], [7, 2.6, 'r'], [10, 2.6, 'q'], [14, 1.8, 'z']], griff: [[0, 5.6, 1], [7, 2.6, 0.65], [10, 5.6, 0.8]] },
    drei: { k: [0, [7, 0.7]], s: [[4, 0.7], 8], h: hh(ach3), bass: [[0, 2.6, 'r'], [3, 2.6, 'o'], [7, 2.6, 'q'], [10, 1.8, 'z']], griff: [[0, 5.6, 1], [7, 4.6, 0.75]] },
    instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'epiano', melodie: 'vibra' } },
};

// Wohin wandern die Schläge bei anderer Taktart? Zwei Schläge werden ein Walzertakt (lang-kurz oder kurz-lang), drei Schläge werden zwei oder vier.
// Gewählt wird je Song die Form, die den Gesang am wenigsten staucht. Halbe Takte voller schneller Silben laufen gleichmäßig durch.
const RUHE = 0.93;   // etwas ruhiger als gleich lang: Vokale lassen sich leichter dehnen als stauchen
const FORMEN = { 4: [[2, 1], [1, 2]], halb: [[2, 2, 1, 1], [1, 1, 2, 2]], 3: [[0.5, 0.5, 1], [1, 0.5, 0.5]] };
function umbau(song, altArt, L, mal) {
  const an = new Set((song.mel || []).map((n) => n.p)); for (const z of song.text || []) for (const p of z.w || []) an.add(Math.round(p));
  const l = [...an].sort((x, y) => x - y), dicht = new Set(), wahl = FORMEN[altArt === 4 && mal === 0.5 ? 'halb' : altArt];
  if (altArt === 4 && mal !== 0.5) song.takte.forEach((tk, t) => { if (L[t] === 4) for (const h of [0, 1]) { let n = 0, z = 0; for (let i = 0; i < 8; i++) if (an.has(t * 16 + h * 8 + i)) { n++; z += i & 1; } if ((n >= 6 || (n >= 5 && z >= 2)) && !lagen(tk).some((s) => s > h * 8 && s < h * 8 + 8)) dicht.add(t * 2 + h); } });
  let best = wahl[0], wert = Infinity;
  wahl.forEach((form, k) => {
    const S = form.reduce((a, b) => a + b, 0), n = form.length, lage = (x) => { let a = 0; for (let i = 0; i < n; i++) { if (x <= i + 1) return a + (x - i) * form[i]; a += form[i]; } return S; }, wo = (p) => { const t = p >> 4, x = (p % 16) / 4, r = Math.floor(x / n); return (t * altArt / n + r) * S + lage(x - r * n); }; let w = 0, m = 0;
    for (let i = 0; i + 1 < l.length; i++) { const alt = ((l[i + 1] >> 4) - (l[i] >> 4)) * altArt + (l[i + 1] % 16 - l[i] % 16) / 4; if (alt <= 0 || alt > altArt || dicht.has(l[i] >> 3)) continue; const r = (wo(l[i + 1]) - wo(l[i])) / alt * n / S / RUHE; w += Math.max(0, Math.log2(0.95 / r)) / Math.max(0.5, alt) + 0.4 * Math.max(0, Math.log2(r / 1.2)); m++; }
    w = w / (m || 1) * (1 + 0.12 * k); if (w < wert) { wert = w; best = form; }
  });
  return [best, dicht];
}
/* ---------- Zeit: vom Song in die Fassung ----------
   Knoten [b, q]: b = Viertel im Song (nur gespielte), q = Viertel in der Fassung, dazwischen gerade Linien. */
function plan(song, stil, wunsch = {}) {
  const takte = song.takte, L = takte.map((t) => taktSchritte(t) / 4), altArt = song.art === 3 ? 3 : 4, art = wunsch.art || stil.art || altArt;
  const teile = song.teile || G.teile(song), grenze = new Set(teile.map((t) => t.von)), wechsel = art !== altArt, beginn = [0]; for (const l of L) beginn.push(beginn[beginn.length - 1] + l);
  // Tempo: der Song darf halb oder doppelt gezählt werden, damit er mit wenig Dehnen in den Bereich des Stils passt
  let mal = 1, bpm = song.bpm;
  const roh = song.bpm * (wechsel ? RUHE * (art === 3 ? 1.5 : 2 / 3) : 1), [tief, hoch] = stil.bpm;
  if (!stil.folgt || wechsel) {
    let best = Infinity;
    for (const m of [1, 2, 0.5]) { const x = roh * m, z = Math.min(hoch, Math.max(tief, x)), w = Math.abs(Math.log2(z / x)) + (m === 1 ? 0 : 0.12); if (w < best) { best = w; mal = m; bpm = z; } }
    bpm = Math.max(roh * mal * 0.72, Math.min(roh * mal * 1.34, bpm));   // weiter lässt sich eine Stimme nicht ziehen
  }
  if (wunsch.bpm) bpm = wunsch.bpm;
  // Je alter Takt eine Reihe von Stücken [Viertel alt, Viertel neu]
  const [form, dicht] = wechsel ? umbau(song, altArt, L, mal) : [], stuecke = (l, t) => (!wechsel ? [[l, l]] : art === 3
    ? (l === 4 ? (mal === 0.5 ? form.map((x) => [1, x]) : [0, 1].flatMap((h) => (dicht.has(t * 2 + h) ? [[2, 3]] : form.map((x) => [1, x])))) : l === 2 ? form.slice(0, 2).map((x) => [1, x]) : l === 3 ? [[1, 1], [1, 1], [1, 1]] : [[l, 3]])
    : (l === 3 ? form.map((x) => [1, x]) : [[l, l > 2 ? l : 2]])).map(([a, b]) => [a, b * mal]);
  const knoten = [[0, 0]], neu = []; let b = 0, q = 0, offen = null;
  const zu = () => { if (offen && offen.l > 0.01) neu.push(offen); offen = null; };
  L.forEach((l, t) => {
    if (grenze.has(t)) zu();
    let len = 0; for (const [a, c] of stuecke(l, t)) { b += a; q += c; len += c; knoten.push([b, q]); }
    let s = q - len, rest = len;
    while (rest > 0.01) { if (!offen) offen = { q: s, l: 0, alt: t }; const x = Math.min(rest, art - offen.l); offen.l += x; s += x; rest -= x; if (offen.l >= art - 0.01) zu(); }
  }); zu();
  const um = (x, i, j) => { let a = 0, e = knoten.length - 1; while (e - a > 1) { const m = (a + e) >> 1; if (knoten[m][i] <= x) a = m; else e = m; } const [k0, k1] = [knoten[a], knoten[e]]; return k0[j] + (x - k0[i]) * (k1[j] - k0[j]) / (k1[i] - k0[i] || 1); };
  const bVon = (p) => { const t = Math.floor(p / 16); return t >= takte.length ? beginn[takte.length] + (p / 16 - takte.length) * 4 : p < 0 ? p / 4 : beginn[t] + Math.min((p - t * 16) / 4, L[t]); };
  const pVon = (x) => { let a = 0, e = takte.length; while (e - a > 1) { const m = (a + e) >> 1; if (beginn[m] <= x) a = m; else e = m; } return a * 16 + Math.min(L[a], x - beginn[a]) * 4; };
  return { form, dicht, art, altArt, wechsel, mal, bpm, teile, takte: neu, ende: q, qVon: (p) => um(bVon(p), 0, 1), pVonQ: (x) => pVon(um(x, 1, 0)), qAusB: (x) => um(x, 0, 1), beginn };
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
function machtgriff(h, g, blank) { let r = 40 + mod12(h.a.r - 4); if (r > 47) r -= 0; const iv = intervalle(h.a), q = iv.find((i) => i >= 6 && i <= 8) ?? 7, t = g.map((m) => mod12(m - h.a.r)).find((i) => !blank && (i === 3 || i === 4)); return [r, r + q, r + 12, ...(t ? [r + 12 + t] : [])]; }

function baue(song, wunsch = {}) {
  const id = STILE[wunsch.stil] ? wunsch.stil : 'original', variante = Var.zahl(wunsch.variante), stil = Var.mit(id, STILE[id], variante), P = plan(song, stil, wunsch), art = P.art, H = harmonie(song, P), ev = [];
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
    if (echtDrums || stil.still) return;
    const zw = t % 2 ? (k) => M[k + '2'] || M[k] : (k) => M[k], setze = (l, i, f = 1) => { for (const x of l || []) { const [st, w] = Array.isArray(x) ? x : [x, 1]; if (st < n) ds(i, tk.q + st / 4, w * f * (st === 0 ? 1.1 : i === 'kick' || i === 'hat' ? 0.86 : 1)); } };
    const anfang = P.takte.findIndex((_, i) => teilIdx[i] === teilIdx[t]), vierter = (t - anfang) % 4 === 3, achter = (t - anfang) % 8 === 0 && t > anfang;
    const fuell = !stil.schlicht && letzter[t] && ganz && t < P.takte.length - 1 && !steigt[t], aufbau = steigt[t], halb = fuell ? n - 4 : n;
    if (aufbau) {   // Wirbel zum Refrain: erst Achtel, dann Sechzehntel, Kick setzt am Ende aus
      const zwei = letzter[t]; for (let st = 0; st < n; st += zwei ? 1 : 2) ds('snare', tk.q + st / 4, 0.25 + 0.55 * ((zwei ? n : 0) + st) / (2 * n));
      if (!zwei) setze(zw('k'), 'kick'); if (zwei) ds('rausch', tk.q, 0.8, { d: tk.l }); return;
    }
    const nur = (l) => (fuell && !stil.elektro ? (l || []).filter((x) => (Array.isArray(x) ? x[0] : x) < halb) : l);
    if (s > 1 || !stil.elektro) setze(zw('k'), 'kick', s <= 1 && !stil.elektro ? 0.8 : 1); else setze(zw('k'), 'kick', 0.9);
    if (s > 1) setze(nur(zw('s')), 'snare'); else if (!stil.elektro && M.s?.length) setze(nur(M.s), 'rand', 0.6);
    setze(nur(zw('h')), 'hat', s <= 1 ? 0.7 : 1); if (s >= 2) setze(nur(zw('o')), 'offen', s >= 3 ? 0.9 : 0.55); if (s >= 1.5) setze(nur(zw('r')), 'perk');
    if (fuell && s > 1) {
      if (stil.elektro) { ds('snare', tk.q + (n - 2) / 4, 0.5); ds('snare', tk.q + (n - 1) / 4, 0.7); }
      else if (stil.leise) { ds('snare', tk.q + (n - 2) / 4, 0.4); }
      else for (const [st, i, w] of [[4, 'snare', 0.7], [3, 'snare', 0.5], [2, 'tomh', 0.8], [1, 'tomt', 0.85]]) ds(i, tk.q + (n - st) / 4, w);
    }
    if (vierter && !fuell && !stil.schlicht && ganz && s >= 1.5) {   // kleiner Übergang: Vorschläge auf der Snare, die Hi-Hat geht auf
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
  // Gebrochener Akkord nach Muster: 3 = der Griff hat nur drei Töne, dann der tiefste eine Oktave höher
  const roll = (t, R, x, laut) => { const tk = P.takte[t], n = Math.round(tk.l * 4); for (let st = 0, i = 0; st < n; st += R.schritt, i++) { const q = tk.q + st / 4, h = akk(q); if (!h.a) continue; const g = gf(h), k = R.roll[i % R.roll.length], m = g[k % g.length] + 12 * Math.floor(k / g.length) + (R.okt || 0); add('tasten', schwing(q) + (mensch ? zufall() * mensch * 0.3 : 0), Math.min(R.schritt / 4 * (stil.elektro ? 0.9 : 1.6), Math.max(0.2, h.bis - q)), { m, v: laut * (st === 0 ? 1.15 : st % 4 === 0 ? 1 : 0.85) + zufall() * 0.04, ...x }); } };
  for (let t = 0; t < P.takte.length; t++) {
    const tk = P.takte[t], n = Math.round(tk.l * 4), s = stufe[t]; if (steigt[t] && letzter[t] && stil.elektro) continue;
    let mu = muster || (t % 2 && M.griff2 ? M.griff2 : M.griff);
    if (mu?.roll) roll(t, mu, {}, (stil.leise ? 0.6 : 0.72) * (s <= 1 ? 0.8 : 1));
    else if (mu === 'arpeggio') {   // gebrochener Akkord in Achteln, unten beginnend; der erste Ton trägt
      for (let st = 0; st < n; st += 2) { const q = tk.q + st / 4, h = akk(q); if (!h.a) continue; const g = gf(h), reihe = [0, 1, 2, 1, g.length > 3 ? 3 : 0, 2, 1, 2], seit = Math.round((q - Math.max(h.q, tk.q)) * 2), m = seit === 0 ? g[0] : g[reihe[seit % 8] % g.length] + (seit % 8 === 4 && g.length < 4 ? 12 : 0);
        add('tasten', q + (mensch ? zufall() * mensch * 0.4 : 0), Math.min(h.bis, tk.q + tk.l) - q, { m, v: (seit === 0 ? 0.8 : 0.5) + zufall() * 0.08 }); }
    } else {
      if (stil.elektro && s <= 1.5 && s > 0 && !stil.leise) mu = mu.filter((x, i) => i % 2 === 0);
      const da = new Set(), setze = (st, l, w, h) => { const q = tk.q + st / 4, e = Math.min(q + l / 4, h.bis, tk.q + tk.l); if (e - q < 0.1) return; da.add(st); const g = gf(h), tief = stil.macht ? machtgriff(h, g, stil.macht === 'blank') : g, neben = schwing(q) + (mensch ? zufall() * mensch * 0.3 : 0); for (const m of tief) add('tasten', neben, e - q, { m, v: w * (s <= 1 ? 0.75 : s >= 3 ? 1 : 0.88) * (stil.leise ? 0.75 : 0.9) }); };
      for (const [st, l, w] of mu) if (st < n) { const h = akk(tk.q + st / 4); if (h.a) setze(st, l, w, h); }
      if (!stil.elektro) for (const h of H) if (h.a && h.q >= tk.q - 0.01 && h.q < tk.q + tk.l - 0.3) { const st = Math.round((h.q - tk.q) * 4); if (!da.has(st) && !da.has(st + 1) && (st || !(stil.nurSchlag || ['reggae', 'walzer', 'swing', 'disco', 'funk'].includes(id)))) setze(st, 3, 0.75, h); }
    }
  }
  // Zweite Stimme der Begleitung: gerollte Akkorde oder kurze Einwürfe der Bläser, wo der Gesang meist Luft lässt
  const Z = stil.glanz; if (Z && instr.tasten !== Z.k) for (let t = 0; t < P.takte.length; t++) { if (stufe[t] < (Z.ab ?? 2) || steigt[t]) continue; if (Z.roll) roll(t, Z, { k: Z.k }, Z.v); else if (t % 2 || letzter[t]) for (const [st, l, w] of (art === 3 ? Z.stoss3 : Z.stoss)) { const tk = P.takte[t], q = tk.q + st / 4, h = akk(q); if (st >= tk.l * 4 || !h.a) continue; const e = Math.min(q + l / 4, h.bis, tk.q + tk.l); if (e - q > 0.15) for (const m of gf(h)) add('tasten', schwing(q), e - q, { m, v: Z.v * w, k: Z.k }); } }
  // Fläche: lange Töne darunter, im Refrain und Zwischenspiel (im Elektro-Stil auch im Intro)
  if (stil.flaeche && instr.tasten !== stil.flaeche) for (const h of H) { if (!h.a) continue; let a = h.q; while (a < h.bis - 0.01) { let t = 0; while (t + 1 < P.takte.length && P.takte[t + 1].q <= a + 0.01) t++; let e = Math.min(h.bis, P.ende), s = stufe[t]; const te = P.takte.findIndex((x, i) => i > t && teilIdx[i] !== teilIdx[t]); if (te > 0) e = Math.min(e, P.takte[te].q); if (s >= 2.5 || stil.immerFlaeche || (stil.elektro && s <= 1)) for (const m of gf(h).slice(0, 3)) add('tasten', a, e - a - 0.02, { m: m + (stil.elektro || stil.immerFlaeche ? 0 : 12), v: 0.3, k: stil.flaeche }); a = e; } }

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
  return { dazu: [stil.flaeche, stil.glanz?.k].filter(Boolean), stil: id, name: stil.name, variante: Var.hat(id) ? variante : 1, variation: stil.variation, pegel: stil.pegel || 1, art, bpm: Math.round(P.bpm * 10) / 10, mal: P.mal, wechsel: P.wechsel, folgt, original: !P.wechsel, plan: P, harmonie: H, takte: P.takte, teile: P.teile.map((x, i) => ({ ...x, stufe: St[i], q: P.qVon(x.von * 16) })), ende: P.ende, ev, instr, pumpt: stil.pumpt || 0 };
}
// Uhr einer Fassung: Viertel → Sekunde ab Beginn. „folgt“ übernimmt das Schwanken der Aufnahme, sonst festes Tempo.
function uhr(song, f, tempo = 1) { return f.folgt && song.zeiten ? (q) => G.zeitBei(song.zeiten, f.plan.pVonQ(q)) / tempo : (q) => q * 60 / f.bpm / tempo; }
// Zeitkarte für die Originalspuren: [[Sekunde in der Aufnahme, Sekunde in der Fassung], …], ein Anker je Schlag. Bei anderer Taktart je Achtel, der Dehner macht daraus Silben.
function karte(song, f, tempo = 1) {
  if (!song.zeiten) return null; const u = uhr(song, f, tempo), z = song.zeiten, l = [];
  for (let i = 0; i < z.length; i++) { if (i && z[i] - z[i - 1] < 0.05) continue; const b = u(f.plan.qVon(i * 4)); if (!l.length || b > l[l.length - 1][1] + 0.02) l.push([z[i], b]);
    if (f.wechsel && i + 1 < z.length && z[i + 1] - z[i] >= 0.05) { const h = u(f.plan.qVon(i * 4 + 2)); if (h > l[l.length - 1][1] + 0.02) l.push([(z[i] + z[i + 1]) / 2, h]); } }
  // Vor dem ersten Schlag (Auftakt) und hinter dem letzten im Tempo der Nachbarn weiter
  const [a, b] = l, r0 = (b[0] - a[0]) / (b[1] - a[1]), y = l[l.length - 1], x = l[l.length - 5] || a, r1 = (y[0] - x[0]) / (y[1] - x[1]), vor = Math.min(a[0], AUFTAKT * r0);
  l.unshift([a[0] - vor, a[1] - vor / r0]); l.push([y[0] + 6, y[1] + 6 / r1]);
  return l;
}
const AUFTAKT = 3;
const GRUPPEN = [['band', 'Band'], ['elektro', 'Elektro'], ['tanz', 'Tanz'], ['ruhig', 'Ruhig']];
return { SICHER, STILE, GRUPPEN, uhr, karte, plan, harmonie, griff, baue };
})();
if (typeof module !== 'undefined') module.exports = Arrangeur;
