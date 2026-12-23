/* Probenraum: Klänge und Mischpult. Läuft in jedem AudioContext, auch offline (Prüfstand).
   Klaenge.pult(ctx, ziel) baut ein Mischpult mit einem Zug je Spur; pult.spiele(e, t, dauer) lässt ein Ereignis des Arrangeurs klingen. */
'use strict';
const Klaenge = (() => {
const Gerechnet = typeof Rechenklang !== 'undefined' ? Rechenklang : {};
let ac = null, wahl = {}, staerke = 0.8;   // gilt immer nur für den laufenden Aufruf
const instr = (spur) => wahl[spur];
const lf = (spur) => LAUT[spur][instr(spur)] ?? 1;
let rauschen = null;
function rauschPuffer() {
  if (!rauschen) { rauschen = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return rauschen;
}
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
function huelle(g, t, a, spitze, d, halt, ende) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(spitze, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, spitze * halt), t + a + d);
  g.gain.setValueAtTime(Math.max(0.0001, spitze * halt), Math.max(t + a + d, ende - 0.03));
  g.gain.exponentialRampToValueAtTime(0.0001, ende + 0.08);
}
/* =====================================================================================
   Klänge: aufgenommene Einzeltöne (klang.js, aus dem Soundfont FluidR3_GM, siehe klang.LIZENZ.txt)
   und gerechnete Instrumente. Eine Aufnahme wird erst entpackt,
   wenn ihr Instrument gewählt ist; bis dahin (oder ohne klang.js) spielt ein gerechneter Ersatz.
   Zwischen den aufgenommenen Tönen wird gezogen (schneller oder langsamer abgespielt).
   ===================================================================================== */
const HALTEN = new Set(['orgel', 'streicher', 'akkordeon', 'chor', 'floete', 'trompete', 'sax', 'geige', 'klarinette', 'mundharmonika', 'pfeifen']);   // Töne, die so lange klingen, wie man hält
const Klang = {
  puffer: {}, roh: null, laedt: null, bereitet: {},
  lade() {
    if (this.laedt) return this.laedt;
    return (this.laedt = (async () => {
      if (!window.PROBENRAUM_KLANG) await new Promise((ok, fehler) => { const s = document.createElement('script'); s.src = (window.KLANG_PFAD || '') + 'klang.js'; s.onload = ok; s.onerror = fehler; document.head.appendChild(s); });
      if (!window.PROBENRAUM_KLANG2) await new Promise((ok, fehler) => { const s = document.createElement('script'); s.src = (window.KLANG_PFAD || '') + 'klang2.js'; s.onload = ok; s.onerror = fehler; document.head.appendChild(s); });
      this.roh = { ...window.PROBENRAUM_KLANG, ...window.PROBENRAUM_KLANG2 }; delete window.PROBENRAUM_KLANG; delete window.PROBENRAUM_KLANG2;
    })().catch(() => { this.laedt = null; }));
  },
  an(instr) { return !!this.puffer[instr]; },
  bereite(instr) {
    if (!instr || this.puffer[instr]) return Promise.resolve();
    return this.bereitet[instr] || (this.bereitet[instr] = (async () => {
      const a = ac || new OfflineAudioContext(1, 1, 44100), P = {}, G = Gerechnet[instr];
      if (G) {   // gerechnetes Instrument (rechenklang.js): Ton für Ton, dazwischen Luft für die Anzeige
        let spitze = 0; for (const m of G.tasten) { const { x, schleife } = G.ton(hz(m), 44100), buf = a.createBuffer(1, x.length, 44100); buf.copyToChannel(x, 0); for (const v of x) if (Math.abs(v) > spitze) spitze = Math.abs(v); P[m] = { buf, ab: 0, schleife }; await new Promise((ok) => setTimeout(ok, 0)); }
        for (const m of G.tasten) P[m].g = 0.6 / spitze; P.tasten = G.tasten; this.puffer[instr] = P; return;
      }
      await this.lade(); const roh = this.roh?.[instr]; if (!roh) return;
      const lies = async (b64, ist) => {
        const bin = atob(b64), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const buf = await a.decodeAudioData(bytes.buffer), x = buf.getChannelData(0), sr = buf.sampleRate;
        let spitze = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > spitze) spitze = v; }
        // MP3 beginnt mit etwas Stille: den Anfang des Tons suchen, sonst käme jeder Schlag zu spät
        let i0 = 0; while (i0 < x.length && Math.abs(x[i0]) < spitze * 0.02) i0++;
        const p = { buf, ab: Math.max(0, i0 / sr - 0.002), spitze };
        if (ist) {   // Schleife im ruhigen Teil, an aufsteigenden Nulldurchgängen (sonst knackt es)
          const null_ = (t) => { let i = Math.floor(t * sr); while (i < x.length - 1 && !(x[i] <= 0 && x[i + 1] > 0)) i++; return i / sr; };
          const von = null_(0.8), bis = null_(Math.min(2.2, buf.duration - 0.3)); if (bis - von > 0.3) p.schleife = [von, bis];
        }
        return p;
      };
      // Eine Taste ist eine Aufnahme oder [leise … laut], jede Stufe eine Liste von Varianten. Alle sind schon beim Bauen gleich laut gemacht: Wie laut es wird,
      // entscheidet allein der Anschlag, die Stufe bringt nur seine Klangfarbe mit
      await Promise.all(Object.keys(roh).map(async (m) => {
        if (typeof roh[m] === 'string') { P[m] = await lies(roh[m], HALTEN.has(instr)); return; }
        const stufen = await Promise.all(roh[m].map((l) => Promise.all(l.map((x) => lies(x, false)))));
        P[m] = { stufen, spitze: Math.max(...stufen.flat().map((x) => x.spitze)) };
      }));
      // Die Aufnahmen sind leise: auf gleiche Spitze bringen. Töne eines Instruments gemeinsam (das Verhältnis bleibt), Trommeln einzeln.
      const alle = Object.keys(roh), hoechste = Math.max(...alle.map((m) => P[m].spitze));
      for (const m of alle) P[m].g = 0.6 / Math.max(1e-4, instr === 'schlagzeug' ? P[m].spitze : hoechste);
      for (const m of alle) for (const x of P[m].stufen?.flat() || []) x.g = 0.6 / Math.max(1e-4, instr === 'set' ? P[m].spitze : hoechste);
      P.tasten = alle.map(Number).sort((x, y) => x - y);
      this.puffer[instr] = P;
    })().catch(() => { delete this.bereitet[instr]; }));
  },
  // Ton spielen: nächstgelegene Aufnahme, auf die Tonhöhe gezogen. aus: Ausklingzeit, anschlag: Einschwingzeit
  // Bei mehreren Stufen wählt der Anschlag die Aufnahme, nie zweimal hintereinander dieselbe Variante
  dran: {},
  aufnahme(instr, k) {
    const p = this.puffer[instr][k]; if (!p.stufen) return p; const n = p.stufen.length, s = p.stufen[Math.max(0, Math.min(n - 1, Math.floor((staerke - 0.3) / 0.65 * n)))], w = instr + k; this.dran[w] = ((this.dran[w] ?? -1) + 1) % 12; return s[this.dran[w] % s.length];
  },
  ton(instr, ziel, t, midi, dauer, laut = 1, aus = 0.12, anschlag = 0, filter = 0) {
    const P = this.puffer[instr]; let k = P.tasten[0]; for (const m of P.tasten) if (Math.abs(m - midi) < Math.abs(k - midi)) k = m;
    const q = ac.createBufferSource(), g = ac.createGain(), p = this.aufnahme(instr, k);
    q.buffer = p.buf; q.playbackRate.value = 2 ** ((midi - k) / 12);
    laut *= p.g;
    if (anschlag) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + anschlag); } else g.gain.setValueAtTime(laut, t);
    if (dauer !== null) {
      g.gain.setValueAtTime(laut, Math.max(t + anschlag, t + dauer)); g.gain.setTargetAtTime(0.0001, t + dauer, aus / 3);
      if (p.schleife && dauer * q.playbackRate.value > p.schleife[1] - p.ab - 0.1) { q.loop = true; q.loopStart = p.schleife[0]; q.loopEnd = p.schleife[1]; }
    }
    let kette = q;
    if (filter) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; kette = q.connect(f); }
    kette.connect(g).connect(ziel); q.start(t, p.ab); if (dauer !== null) q.stop(t + dauer + aus * 2 + 0.05);
  },
};

// Instrumente je Spur: [id, Name]. Aufgenommene stehen in klang.js unter ihrer id.
const INSTRUMENTE = {
  drums: [['akustik', 'Akustik'], ['rock', 'Rock'], ['jazz', 'Jazz-Becken'], ['808', '808'], ['909', '909'], ['boombap', 'Boom-Bap'], ['lofi', 'Lo-Fi'], ['elektro', 'Elektro'], ['perkussion', 'Perkussion'], ['synth', 'Synth'], ['besen', 'Besen'], ['cajon', 'Cajón'], ['latin', 'Congas & Glocke'], ['samba', 'Samba'], ['breaks', 'Breakbeat'], ['trap', 'Trap'], ['achtziger', '80er'], ['hart', 'Metal'], ['schellen', 'Schellen'], ['motown', 'Mit Tamburin'], ['palmas', 'Cajón & Klatschen'], ['chip', '8-Bit']],
  bass: [['bassfinger', 'E-Bass'], ['bassplek', 'Plektrum'], ['slap', 'Slap'], ['kontrabass', 'Kontrabass'], ['fretless', 'Fretless'], ['synthbass', 'Synth-Bass'], ['808', '808'], ['sub', 'Sub'], ['analog', 'Analog'], ['acid', 'Acid'], ['reese', 'Reese'], ['wobbel', 'Wobbel'], ['fmbass', '80er-Bass'], ['logdrum', 'Log Drum'], ['tuba', 'Tuba'], ['chip', '8-Bit']],
  tasten: [['klavier', 'Klavier'], ['epiano', 'E-Piano'], ['orgel', 'Orgel'], ['akustik', 'Akustikgitarre'], ['egitarre', 'E-Gitarre'], ['streicher', 'Streicher'], ['pad', 'Pad'], ['stab', 'Synth-Stab'], ['vibra', 'Vibraphon'], ['akkordeon', 'Akkordeon'], ['nylon', 'Konzertgitarre'], ['zerre', 'Verzerrte Gitarre'], ['banjo', 'Banjo'], ['ukulele', 'Ukulele'], ['mandoline', 'Mandoline'], ['harfe', 'Harfe'], ['wurlitzer', 'Wurlitzer'], ['clavinet', 'Clavinet'], ['honkytonk', 'Kneipenklavier'], ['cembalo', 'Cembalo'], ['kirchenorgel', 'Kirchenorgel'], ['blaeser', 'Bläsersatz'], ['streichquartett', 'Streichquartett'], ['marimba', 'Marimba'], ['steeldrum', 'Steel Drum'], ['spieluhr', 'Spieluhr'], ['glocken', 'Glockenspiel'], ['supersaw', 'Supersaw'], ['synthblech', 'Synth-Blech'], ['zupf', 'Synth-Zupf'], ['chip', '8-Bit']],
  melodie: [['floete', 'Flöte'], ['chor', 'Chor'], ['trompete', 'Trompete'], ['sax', 'Saxophon'], ['geige', 'Geige'], ['klarinette', 'Klarinette'], ['mundharmonika', 'Mundharmonika'], ['pfeifen', 'Pfeifen'], ['lead', 'Synth-Lead'], ['zupf', 'Synth-Zupf'], ['kalimba', 'Kalimba'], ['klavier', 'Klavier'], ['zerre', 'Verzerrte Gitarre'], ['egitarre', 'E-Gitarre'], ['surfgitarre', 'Surf-Gitarre'], ['nylon', 'Konzertgitarre'], ['sitar', 'Sitar'], ['mandoline', 'Mandoline'], ['banjo', 'Banjo'], ['panfloete', 'Panflöte'], ['oboe', 'Oboe'], ['dudelsack', 'Dudelsack'], ['blaeser', 'Bläsersatz'], ['akkordeon', 'Akkordeon'], ['orgel', 'Orgel'], ['vibra', 'Vibraphon'], ['marimba', 'Marimba'], ['steeldrum', 'Steel Drum'], ['spieluhr', 'Spieluhr'], ['glocken', 'Glockenspiel'], ['supersaw', 'Supersaw'], ['theremin', 'Theremin'], ['chip', '8-Bit']],
};
// Fächer für die Auswahl
const FAECHER = {
  drums: [['Echt', ['akustik', 'rock', 'motown', 'hart', 'jazz', 'besen', 'breaks', 'boombap', 'lofi']], ['Maschine', ['808', '909', 'trap', 'achtziger', 'elektro', 'synth', 'chip']], ['Welt', ['cajon', 'palmas', 'perkussion', 'latin', 'samba', 'schellen']]],
  bass: [['Saiten und Blech', ['bassfinger', 'bassplek', 'slap', 'fretless', 'kontrabass', 'tuba']], ['Synth', ['synthbass', 'analog', '808', 'sub', 'acid', 'reese', 'wobbel', 'fmbass', 'logdrum', 'chip']]],
  tasten: [['Tasten', ['klavier', 'honkytonk', 'epiano', 'wurlitzer', 'clavinet', 'cembalo', 'orgel', 'kirchenorgel', 'akkordeon']], ['Saiten', ['akustik', 'nylon', 'egitarre', 'zerre', 'ukulele', 'banjo', 'mandoline', 'harfe', 'streicher', 'streichquartett']], ['Klingend und Bläser', ['vibra', 'marimba', 'steeldrum', 'spieluhr', 'glocken', 'blaeser']], ['Synth', ['pad', 'stab', 'supersaw', 'synthblech', 'zupf', 'chip']]],
  melodie: [['Bläser und Stimme', ['floete', 'panfloete', 'pfeifen', 'klarinette', 'oboe', 'sax', 'trompete', 'blaeser', 'mundharmonika', 'dudelsack', 'chor']], ['Saiten und Tasten', ['geige', 'egitarre', 'surfgitarre', 'zerre', 'nylon', 'sitar', 'mandoline', 'banjo', 'klavier', 'orgel', 'akkordeon']], ['Klingend', ['vibra', 'marimba', 'kalimba', 'steeldrum', 'spieluhr', 'glocken']], ['Synth', ['lead', 'supersaw', 'zupf', 'theremin', 'chip']]],
};
// Lautstärke je Instrument, gemessen: gleiche mittlere Lautstärke wie das Standard-Instrument der Spur
const LAUT = {
  drums: { motown: 0.86, palmas: 1.13, akustik: 0.85, 808: 0.55, 909: 0.88, boombap: 0.81, elektro: 1.2, jazz: 1.39, lofi: 0.95, perkussion: 1.2, rock: 0.98, synth: 0.94, besen: 2.06, cajon: 1.2, latin: 1.42, samba: 0.81, breaks: 0.87, trap: 0.95, achtziger: 0.96, hart: 0.8, schellen: 1.4, chip: 2.13 },
  bass: { logdrum: 0.77, bassfinger: 1.86, 808: 0.5, acid: 1.7, analog: 0.73, bassplek: 1.14, fretless: 0.96, kontrabass: 0.86, slap: 1.9, sub: 0.5, synthbass: 0.8, reese: 0.53, wobbel: 0.63, fmbass: 0.81, tuba: 0.68, chip: 0.61 },
  tasten: { klavier: 1.36, akkordeon: 0.95, akustik: 0.75, egitarre: 1.04, epiano: 0.27, orgel: 0.6, streicher: 0.7, stab: 2.5, vibra: 0.85, nylon: 1.1, zerre: 0.38, banjo: 1.34, ukulele: 1.56, mandoline: 1.52, harfe: 0.95, wurlitzer: 0.38, clavinet: 0.72, honkytonk: 1.81, cembalo: 1.38, kirchenorgel: 0.8, blaeser: 1.04, streichquartett: 1.16, marimba: 0.77, steeldrum: 0.86, spieluhr: 0.66, glocken: 0.68, supersaw: 1.01, synthblech: 0.73, zupf: 3.46, chip: 4.19 },
  melodie: { egitarre: 1.9, surfgitarre: 1.32, chor: 1.45, geige: 1.8, kalimba: 2.0, klarinette: 0.9, lead: 1.7, mundharmonika: 1.6, pfeifen: 1.05, sax: 1.25, trompete: 1.8, klavier: 2.08, zerre: 0.32, nylon: 1.5, sitar: 0.93, mandoline: 1.46, banjo: 1.58, panfloete: 0.6, oboe: 0.63, dudelsack: 0.62, blaeser: 1.26, akkordeon: 1.25, orgel: 0.88, vibra: 1.34, marimba: 1.09, steeldrum: 1.08, spieluhr: 0.8, glocken: 0.83, supersaw: 1.1, theremin: 0.49, chip: 1.24 },
};
// Gerechnete Trommeln
function boom(ziel, t, v, f0, f1, ab, d, klick = 0) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + ab);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(ziel); o.start(t); o.stop(t + d + 0.02);
  if (klick) zisch(ziel, t, klick, 'highpass', 3000, 0.7, 0.012);
}
function zisch(ziel, t, v, typ, f, q, d) {
  const r = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain();
  r.buffer = rauschPuffer(); fi.type = typ; fi.frequency.value = f; fi.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  r.connect(fi).connect(g).connect(ziel); r.start(t, Math.random() * 0.5); r.stop(t + d + 0.02);
}
function pieps(ziel, t, v, f0, f1, d, art) { const o = ac.createOscillator(), g = ac.createGain(); o.type = art; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(ziel); o.start(t); o.stop(t + d + 0.01); }
function klatsch(ziel, t, v, f = 1100) { for (const [o, l] of [[0, 0.012], [0.011, 0.012], [0.022, 0.16]]) zisch(ziel, t + o, v, 'bandpass', f, 0.9, l); }
// Kits: probe = Aufnahme, dann je Teil [Ton, Lautstärke] (oder mehrere); sonst Funktionen
const KITS = {
  akustik: { probe: 'set', kick: [36, 1.5], snare: [38, 1.25], hat: [42, 0.6], offen: [46, 0.5], becken: [49, 0.5], rand: [37, 0.8], tomh: [48, 1.1], tomt: [43, 1.2] },
  rock: { probe: 'set', kick: [[36, 1.2], [35, 0.7, 'schlagzeug']], snare: [[38, 1.2], [40, 0.6, 'schlagzeug']], hat: [42, 0.75], offen: [46, 0.65], becken: [49, 0.65], rand: [37, 0.8], tomh: [48, 1.3], tomt: [43, 1.4] },
  jazz: { probe: 'set', kick: [36, 0.7], snare: [38, 0.6], hat: [51, 0.55], offen: [44, 0.45], becken: [49, 0.35], rand: [37, 0.6], tomh: [48, 0.8], tomt: [43, 0.9] },
  motown: { probe: 'set', kick: [36, 1.5], snare: [38, 1.2], hat: [42, 0.55], offen: [46, 0.5], becken: [49, 0.5], rand: [37, 0.8], perk: [[54, 0.55, 'schlagzeug']], tomh: [48, 1.1], tomt: [43, 1.2] },
  boombap: { probe: 'schlagzeug', filter: 5000, kick: [[36, 1.6], [35, 0.6]], snare: [[40, 1.0], [39, 0.8]], hat: [42, 0.5], offen: [46, 0.35], becken: [49, 0.3] },
  lofi: { probe: 'schlagzeug', filter: 1700, kick: [36, 1.7], snare: [38, 1.2], hat: [42, 0.55], offen: [46, 0.35], becken: [49, 0.25] },
  perkussion: { probe: 'schlagzeug', kick: [64, 1.2], snare: [[60, 1.0], [37, 0.4]], hat: [70, 0.55], offen: [54, 0.45], becken: [56, 0.35] },
  808: {
    kick: (z, t, v) => boom(z, t, v * 1.2, 125, 46, 0.08, 0.9, 0.1),
    snare: (z, t, v) => klatsch(z, t, v * 0.8),
    hat: (z, t, v) => zisch(z, t, v * 0.32, 'highpass', 9000, 0.7, 0.035),
    offen: (z, t, v) => zisch(z, t, v * 0.25, 'highpass', 8000, 0.7, 0.22),
    becken: (z, t, v) => zisch(z, t, v * 0.25, 'highpass', 6000, 0.5, 1.0),
  },
  909: {
    kick: (z, t, v) => boom(z, t, v * 1.1, 230, 52, 0.05, 0.34, 0.25),
    snare: (z, t, v) => { zisch(z, t, v * 0.75, 'bandpass', 3000, 0.6, 0.2); boom(z, t, v * 0.4, 200, 170, 0.05, 0.08); klatsch(z, t, v * 0.35, 1400); },
    hat: (z, t, v) => zisch(z, t, v * 0.3, 'highpass', 8500, 0.8, 0.05),
    offen: (z, t, v) => zisch(z, t, v * 0.28, 'highpass', 7500, 0.8, 0.3),
    becken: (z, t, v) => zisch(z, t, v * 0.25, 'highpass', 5500, 0.5, 1.2),
  },
  elektro: {
    kick: (z, t, v) => boom(z, t, v, 400, 65, 0.03, 0.2, 0.15),
    snare: (z, t, v) => zisch(z, t, v * 0.7, 'highpass', 2000, 0.7, 0.11),
    hat: (z, t, v) => zisch(z, t, v * 0.3, 'highpass', 10000, 0.7, 0.025),
    offen: (z, t, v) => zisch(z, t, v * 0.25, 'highpass', 9000, 0.7, 0.14),
    becken: (z, t, v) => zisch(z, t, v * 0.22, 'highpass', 7000, 0.5, 0.7),
  },
  synth: null,   // die ursprünglichen gerechneten Trommeln
  // Mischungen aus Aufnahme und Rechnung. rand und perk: eigene kleine Zutaten des Kits
  besen: { probe: 'schlagzeug', kick: [35, 0.55], snare: (z, t, v) => { zisch(z, t, v * 0.6, 'bandpass', 2600, 0.5, 0.08); zisch(z, t, v * 0.22, 'highpass', 4500, 0.5, 0.2); }, hat: [51, 0.55], offen: [44, 0.4], becken: [49, 0.25], rand: (z, t, v) => zisch(z, t, v * 0.4, 'bandpass', 3800, 0.5, 0.13) },
  cajon: { probe: 'schlagzeug', kick: (z, t, v) => { boom(z, t, v * 1.0, 105, 68, 0.05, 0.22); zisch(z, t, v * 0.25, 'lowpass', 900, 0.7, 0.03); }, snare: (z, t, v) => { boom(z, t, v * 0.35, 260, 190, 0.03, 0.09); zisch(z, t, v * 0.6, 'bandpass', 2600, 0.6, 0.09); }, hat: [70, 0.45], offen: [54, 0.35], becken: [49, 0.25], perk: [54, 0.3], rand: (z, t, v) => zisch(z, t, v * 0.5, 'bandpass', 1800, 1, 0.05) },
  palmas: { probe: 'schlagzeug', kick: (z, t, v) => { boom(z, t, v * 1.0, 105, 68, 0.05, 0.22); zisch(z, t, v * 0.25, 'lowpass', 900, 0.7, 0.03); }, snare: (z, t, v) => { boom(z, t, v * 0.35, 260, 190, 0.03, 0.09); zisch(z, t, v * 0.6, 'bandpass', 2600, 0.6, 0.09); }, hat: [70, 0.4], offen: [54, 0.35], becken: [49, 0.25], perk: (z, t, v) => { for (const o of [0, 0.009, 0.017]) zisch(z, t + o * (0.6 + Math.random() * 0.8), v * 0.5, 'bandpass', 1500 + Math.random() * 900, 1.6, 0.035); }, rand: (z, t, v) => zisch(z, t, v * 0.5, 'bandpass', 1800, 1, 0.05) },
  latin: { probe: 'schlagzeug', kick: [[64, 1.1], [36, 0.5]], snare: [[62, 0.9], [60, 0.35]], hat: [69, 0.4], offen: [56, 0.4], becken: [49, 0.35], perk: [75, 0.7], rand: [63, 0.8] },
  samba: { probe: 'schlagzeug', kick: (z, t, v) => boom(z, t, v * 1.1, 92, 58, 0.09, 0.42, 0.05), snare: [38, 0.55], hat: [70, 0.5], offen: [54, 0.45], becken: [49, 0.35], perk: [56, 0.4], rand: [38, 0.4] },
  breaks: { probe: 'schlagzeug', kick: [[36, 1.4], [35, 0.6]], snare: [[40.45, 1.1], [38.45, 0.7]], hat: [42.4, 0.6], offen: [46, 0.4], becken: [49, 0.45], perk: [37, 0.4] },
  hart: { probe: 'schlagzeug', kick: (z, t, v) => { Klang.an('schlagzeug') && Klang.ton('schlagzeug', z, t, 36, null, v * 1.1); boom(z, t, v * 0.6, 130, 55, 0.04, 0.14, 0.55); }, snare: [[40, 1.7], [38, 1.1]], hat: [42, 0.9], offen: [46, 0.9], becken: [49, 0.7] },
  schellen: { probe: 'schlagzeug', kick: [36, 1.0], snare: [[38, 0.6], [39, 0.35]], hat: (z, t, v) => { for (const f of [5200, 6900, 8800, 10400]) zisch(z, t + Math.random() * 0.012, v * 0.3, 'bandpass', f, 14, 0.13); Klang.an('schlagzeug') && Klang.ton('schlagzeug', z, t, 54, null, v * 0.3); }, offen: [54, 0.5], becken: [49, 0.4], perk: [54, 0.3] },
  trap: {
    kick: (z, t, v) => boom(z, t, v * 1.1, 170, 48, 0.05, 0.3, 0.3),
    snare: (z, t, v) => { klatsch(z, t, v * 0.7, 1500); zisch(z, t, v * 0.4, 'highpass', 4200, 0.7, 0.13); boom(z, t, v * 0.3, 240, 190, 0.03, 0.06); },
    hat: (z, t, v) => zisch(z, t, v * 0.36, 'highpass', 10500, 1, 0.028),
    offen: (z, t, v) => zisch(z, t, v * 0.26, 'highpass', 8800, 0.8, 0.26),
    becken: (z, t, v) => zisch(z, t, v * 0.25, 'highpass', 6000, 0.5, 1.1),
  },
  achtziger: {   // Snare mit abgeschnittenem Hall, wie auf Platten der Achtziger
    kick: (z, t, v) => boom(z, t, v * 1.1, 180, 55, 0.05, 0.26, 0.35),
    snare: (z, t, v) => { boom(z, t, v * 0.5, 230, 175, 0.05, 0.14); zisch(z, t, v * 0.6, 'bandpass', 2300, 0.5, 0.12); const r = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); r.buffer = rauschPuffer(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.4; g.gain.setValueAtTime(v * 0.34, t + 0.01); g.gain.linearRampToValueAtTime(v * 0.22, t + 0.19); g.gain.linearRampToValueAtTime(0, t + 0.215); r.connect(f).connect(g).connect(z); r.start(t + 0.01, Math.random() * 0.5); r.stop(t + 0.23); },
    hat: (z, t, v) => zisch(z, t, v * 0.3, 'highpass', 9000, 0.8, 0.045),
    offen: (z, t, v) => zisch(z, t, v * 0.26, 'highpass', 7800, 0.8, 0.24),
    becken: (z, t, v) => zisch(z, t, v * 0.26, 'highpass', 5500, 0.5, 1.2),
  },
  chip: {
    kick: (z, t, v) => pieps(z, t, v * 0.5, 220, 45, 0.11, 'square'),
    snare: (z, t, v) => { zisch(z, t, v * 0.55, 'highpass', 1200, 0.3, 0.1); pieps(z, t, v * 0.18, 330, 160, 0.05, 'square'); },
    hat: (z, t, v) => zisch(z, t, v * 0.3, 'highpass', 7000, 0.3, 0.022),
    offen: (z, t, v) => zisch(z, t, v * 0.25, 'highpass', 6000, 0.3, 0.1),
    becken: (z, t, v) => zisch(z, t, v * 0.3, 'highpass', 3000, 0.3, 0.5),
  },
};
const verzerrung = (() => { let k = null; return () => { if (k) return k; k = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; k[i] = Math.tanh(2.2 * x); } return k; }; })();

// Kleine Bauteile, die mehrere Spuren benutzen
const HOCH = { spieluhr: 12, glocken: 12 }, AUSKLANG = { kalimba: 0.3, klavier: 0.25, nylon: 0.3, sitar: 0.5, banjo: 0.25, vibra: 0.5, marimba: 0.6, steeldrum: 0.4, spieluhr: 1.4, glocken: 1.4 };
function zupfton(ziel, t, midi, dauer, lm) {   // kurzer, heller Synth-Ton, dessen Filter schnell zufällt
  const f = ac.createBiquadFilter(), g = ac.createGain(), l = Math.min(dauer, 0.35);
  f.type = 'lowpass'; f.Q.value = 4; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.22);
  huelle(g, t, 0.003, 0.2 * lm, 0.22, 0.25, t + l); f.connect(g).connect(ziel);
  for (const x of [-7, 7]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(midi); o.detune.value = x; o.connect(f); o.start(t); o.stop(t + l + 0.12); }
}
function rechteck(ziel, t, midi, dauer, l) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = hz(midi); huelle(g, t, 0.002, 0.13 * l, 0.12, 0.55, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.12); }
// Verzerrte Gitarre: alle Saiten des Griffs gehen gemeinsam durch den Verstärker (erst das macht den Klang), dann durch die Box
const uebersteuert = (() => { let k = null; return () => { if (k) return k; k = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1; k[i] = Math.tanh(14 * x + 0.8) - Math.tanh(0.8); } return k; }; })();
const verstaerker = new WeakMap();   // je Zug des Mischpults einer, wie bei einer echten Gitarre
function zerre(ziel, t, toene, dauer, laut, solo = false) {
  let A = verstaerker.get(ziel);
  if (!A) {
    const vor = ac.createGain(), hp = ac.createBiquadFilter(), w = ac.createWaveShaper(), box = ac.createBiquadFilter(), biss = ac.createBiquadFilter(), dc = ac.createBiquadFilter(), g = ac.createGain();
    hp.type = 'highpass'; hp.frequency.value = solo ? 250 : 110; w.curve = uebersteuert(); w.oversample = '2x'; box.type = 'lowpass'; box.frequency.value = solo ? 3400 : 3900; box.Q.value = 0.6; biss.type = 'peaking'; biss.frequency.value = solo ? 1400 : 2300; biss.gain.value = 4; dc.type = 'highpass'; dc.frequency.value = 70; g.gain.value = 0;
    vor.connect(hp).connect(w).connect(box).connect(biss).connect(dc).connect(g).connect(ziel); A = { vor, g }; verstaerker.set(ziel, A);
  }
  A.g.gain.setTargetAtTime(laut, t, 0.002); const l = Math.max(0.05, dauer - 0.015), k = solo ? 0.8 : 1.1 / Math.sqrt(toene.length);   // kleine Lücke, damit jeder Anschlag neu beißt
  toene.forEach((m, i) => Klang.ton('stahl', A.vor, t + (solo ? 0 : i * 0.005), m, l, k, 0.02));
}

const INSTRUMENT = {
  // Trommeln: Teil des gewählten Kits; ohne Aufnahme oder bei „Synth“ die gerechneten
  trommel(teil, ziel, t, v) {
    const k = KITS[instr('drums')]; v *= lf('drums');
    if (typeof k?.[teil] === 'function') { k[teil](ziel, t, v); return true; }
    if (k?.probe && !k[teil]) return false;
    if (k?.probe && Klang.an(k.probe)) {
      const liste = Array.isArray(k[teil][0]) ? k[teil] : [k[teil]];
      for (const [m, l, andere] of liste) if (!andere || Klang.an(andere)) Klang.ton(andere || k.probe, ziel, t, m, null, v * l, 0.12, 0, k.filter || 0);
      return true;
    }
    return false;
  },
  kick(ziel, t, v) {
    if (this.trommel('kick', ziel, t, v)) return;
    v *= lf('drums');
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    o.connect(g).connect(ziel); o.start(t); o.stop(t + 0.4);
  },
  snare(ziel, t, v) {
    if (this.trommel('snare', ziel, t, v)) return;
    v *= lf('drums');
    const r = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    r.buffer = rauschPuffer(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7;
    g.gain.setValueAtTime(v * 0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    r.connect(f).connect(g).connect(ziel); r.start(t, Math.random() * 0.5); r.stop(t + 0.2);
    const o = ac.createOscillator(), g2 = ac.createGain(); o.type = 'triangle'; o.frequency.value = 190;
    g2.gain.setValueAtTime(v * 0.5, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g2).connect(ziel); o.start(t); o.stop(t + 0.1);
  },
  hihat(ziel, t, v, offen) {
    if (this.trommel(offen ? 'offen' : 'hat', ziel, t, v)) return;
    v *= lf('drums');
    const r = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), d = offen ? 0.25 : 0.045;
    r.buffer = rauschPuffer(); f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(v * 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    r.connect(f).connect(g).connect(ziel); r.start(t, Math.random() * 0.5); r.stop(t + d + 0.02);
  },
  becken(ziel, t, v) { if (!this.trommel('becken', ziel, t, v)) this.hihat(ziel, t, v * 1.4, true); },
  bass(ziel, t, midi, dauer, laut = 1) {
    const id = instr('bass'); laut *= lf('bass');
    if (Klang.an(id)) return Klang.ton(id, ziel, t, midi, dauer, laut * (id === 'kontrabass' ? 1.3 : 1.1), 0.1);
    if (id === 'reese' || id === 'wobbel') {   // verstimmte Sägezähne; beim Wobbel öffnet und schließt das Filter im Takt der Tonlänge
      const f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.createOscillator(), sg = ac.createGain(), O = [s];
      f.type = 'lowpass'; s.frequency.value = hz(midi); sg.gain.value = 0.7; s.connect(sg).connect(g);
      if (id === 'reese') { f.Q.value = 1; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(900, t + Math.max(0.05, dauer * 0.6)); f.frequency.linearRampToValueAtTime(380, t + Math.max(0.1, dauer)); }
      else { f.Q.value = 7; const n = Math.max(1, Math.round(dauer / 0.2)), d = dauer / n; for (let i = 0; i < n; i++) { f.frequency.setValueAtTime(170, t + i * d); f.frequency.exponentialRampToValueAtTime(1900, t + (i + 0.45) * d); f.frequency.exponentialRampToValueAtTime(170, t + (i + 0.98) * d); } }
      for (const x of id === 'reese' ? [-14, 13] : [-6, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(midi + (id === 'wobbel' ? 12 : 0)); o.detune.value = x; o.connect(f); O.push(o); }
      huelle(g, t, 0.006, 0.36 * laut, 0.2, 0.85, t + dauer); f.connect(g).connect(ziel); for (const o of O) { o.start(t); o.stop(t + dauer + 0.12); } return;
    }
    if (id === 'fmbass') {   // Frequenzmodulation: knackiger Anschlag, wie Tasteninstrumente der Achtziger
      const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), f = hz(midi); o.frequency.value = f; m.frequency.value = f;
      mg.gain.setValueAtTime(f * 5 * laut, t); mg.gain.exponentialRampToValueAtTime(f * 0.9, t + 0.14); mg.gain.exponentialRampToValueAtTime(f * 0.4, t + 0.6); m.connect(mg).connect(o.frequency);
      huelle(g, t, 0.003, 0.55 * laut, 0.35, 0.55, t + dauer); o.connect(g).connect(ziel); for (const x of [o, m]) { x.start(t); x.stop(t + dauer + 0.12); } return;
    }
    if (id === 'logdrum') {   // hölzerner Schlag, der in einen runden, angezerrten Ton fällt
      const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), w = ac.createWaveShaper(), g = ac.createGain(), f = hz(midi), l = Math.min(dauer, 0.6);
      o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.045); m.frequency.value = f * 2; mg.gain.setValueAtTime(f * 3.2 * laut, t); mg.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.11); m.connect(mg).connect(o.frequency);
      w.curve = verzerrung(); huelle(g, t, 0.003, 0.6 * laut, 0.22, 0.45, t + l); o.connect(w).connect(g).connect(ziel); for (const x of [o, m]) { x.start(t); x.stop(t + l + 0.12); } return;
    }
    if (id === 'chip') { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(midi); huelle(g, t, 0.002, 0.6 * laut, 0.1, 0.9, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.12); return; }
    if (id === '808') {   // Sinus mit kurzem Fall in den Ton, leicht angezerrt
      const o = ac.createOscillator(), w = ac.createWaveShaper(), g = ac.createGain(), f = hz(midi);
      o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      w.curve = verzerrung(); huelle(g, t, 0.004, 0.55 * laut, 0.4, 0.75, t + dauer);
      o.connect(w).connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.12); return;
    }
    if (id === 'sub') {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), g = ac.createGain();
      o.frequency.value = hz(midi); o2.type = 'triangle'; o2.frequency.value = hz(midi) * 2; g2.gain.value = 0.15;
      huelle(g, t, 0.01, 0.6 * laut, 0.3, 0.85, t + dauer);
      o.connect(g); o2.connect(g2).connect(g); g.connect(ziel); for (const x of [o, o2]) { x.start(t); x.stop(t + dauer + 0.12); } return;
    }
    if (id === 'acid') {   // Sägezahn durch ein stark resonantes Filter, das schnell zufällt
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = hz(midi); f.type = 'lowpass'; f.Q.value = 14;
      f.frequency.setValueAtTime(600 + 2600 * laut, t); f.frequency.exponentialRampToValueAtTime(260, t + 0.16);
      huelle(g, t, 0.003, 0.32 * laut, 0.15, 0.5, t + Math.min(dauer, 0.35));
      o.connect(f).connect(g).connect(ziel); o.start(t); o.stop(t + Math.min(dauer, 0.35) + 0.12); return;
    }
    // Analog: Sägezahn und Sinus, gezupft (auch Ersatz, solange eine Aufnahme lädt)
    const o = ac.createOscillator(), s = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; s.type = 'sine'; o.frequency.value = s.frequency.value = hz(midi);
    f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500 + 1300 * laut, t); f.frequency.exponentialRampToValueAtTime(220, t + 0.18);
    huelle(g, t, 0.004, 0.5 * laut, 0.5, 0.4, t + dauer);
    const sg = ac.createGain(); sg.gain.value = 0.8;
    o.connect(f); s.connect(sg).connect(f); f.connect(g).connect(ziel);
    o.start(t); s.start(t); o.stop(t + dauer + 0.12); s.stop(t + dauer + 0.12);
  },
  // E-Piano (FM): Ersatz, solange eine Aufnahme lädt
  epiano(ziel, t, midi, dauer, laut = 1) {
    const f = hz(midi), tr = ac.createOscillator(), mod = ac.createOscillator(), tiefe = ac.createGain(), g = ac.createGain();
    const glocke = ac.createOscillator(), gg = ac.createGain();
    tr.frequency.value = f; mod.frequency.value = f; glocke.frequency.value = f * 4;
    const hell = Math.min(1, 1200 / f);
    tiefe.gain.setValueAtTime(f * 1.6 * laut * hell, t); tiefe.gain.exponentialRampToValueAtTime(f * 0.25 * hell + 0.001, t + 0.35);
    mod.connect(tiefe).connect(tr.frequency);
    const spitze = 0.2 * laut, ende = t + dauer;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(spitze, t + 0.005);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, spitze * 0.12), t + Math.max(0.3, Math.min(dauer, 2.5)));
    g.gain.cancelScheduledValues(Math.max(t + 0.02, ende)); g.gain.setTargetAtTime(0.0001, Math.max(t + 0.02, ende), 0.05);
    gg.gain.setValueAtTime(0.035 * laut * hell, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    tr.connect(g).connect(ziel); glocke.connect(gg).connect(ziel);
    for (const o of [tr, mod, glocke]) { o.start(t); o.stop(ende + 0.4); }
  },
  tasten(ziel, t, toene, dauer, flaeche, laut = 1) {
    const id = instr('tasten'), viele = toene.length > 1; laut *= lf('tasten');
    if (id === 'zerre' && Klang.an('stahl')) return zerre(ziel, t, toene, dauer, 0.34 * laut);
    if (id === 'honkytonk' && Klang.an('klavier')) { toene.forEach((m) => { for (const x of [-0.11, 0.1]) Klang.ton('klavier', ziel, t + (x > 0 ? 0.006 : 0), m + x, dauer, laut * (viele ? 0.7 : 0.95), 0.25); }); return; }
    if (id === 'chip' || id === 'zupf') { for (const m of toene) (id === 'chip' ? rechteck : zupfton)(ziel, t, m, Math.min(dauer, id === 'chip' ? 0.25 : 9), laut * (viele ? 0.5 : 0.9)); return; }
    if (Klang.an(id)) {
      const art = { akustik: [0.014, 0.25, 0, 1.1], egitarre: [0.01, 0.2, 0, 1.1], streicher: [0, 0.35, 0.12, 1.0], orgel: [0, 0.08, 0.01, 0.9], akkordeon: [0, 0.1, 0.03, 0.9], vibra: [0, 0.5, 0, 1.2],
        nylon: [0.016, 0.3, 0, 1.1], banjo: [0.012, 0.25, 0, 1.1], ukulele: [0.014, 0.2, 0, 1.1], mandoline: [0.01, 0.15, 0, 1.1], harfe: [0.022, 1.2, 0, 1.1], cembalo: [0.006, 0.12, 0, 1.1], clavinet: [0, 0.06, 0, 1.1], marimba: [0, 0.6, 0, 1.2], steeldrum: [0, 0.4, 0, 1.2], spieluhr: [0.012, 1.4, 0, 1.2], glocken: [0, 1.4, 0, 1.2],
        kirchenorgel: [0, 0.16, 0, 0.9], blaeser: [0, 0.07, 0, 1], streichquartett: [0, 0.18, 0, 1], supersaw: [0, 0.12, 0, 1], synthblech: [0, 0.14, 0, 1] }[id] || [0, 0.3, 0, 1.2];
      toene.forEach((m, i) => Klang.ton(id, ziel, t + i * art[0], m + (HOCH[id] || 0), dauer, laut * art[3] * (viele ? 1 : 1.35), art[1], art[2]));   // Gitarren: angeschlagen, Ton für Ton
      return;
    }
    if (id === 'stab') {   // kurzer Synth-Akkord, wie im House und Techno
      const f = ac.createBiquadFilter(), g = ac.createGain(), l = Math.min(dauer, 0.3);
      f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(3500, t); f.frequency.exponentialRampToValueAtTime(500, t + l);
      huelle(g, t, 0.003, 0.14 * laut, 0.2, 0.3, t + l); f.connect(g).connect(ziel);
      for (const m of toene) for (const verstimmt of [-8, 8]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = verstimmt; o.connect(f); o.start(t); o.stop(t + l + 0.15); }
      return;
    }
    if (id !== 'pad' && !flaeche) { for (const m of toene) this.epiano(ziel, t, m, dauer, laut * (viele ? 0.75 : 1)); return; }
    // Pad: weiche Fläche aus verstimmten Dreiecken
    const f = ac.createBiquadFilter(), g = ac.createGain(), aus = ac.createGain(); aus.gain.value = laut; aus.connect(ziel); ziel = aus;
    f.type = 'lowpass'; f.frequency.value = 1600;
    huelle(g, t, 0.18, 0.16, 0.3, 0.8, t + dauer);
    f.connect(g).connect(ziel);
    for (const m of toene) for (const verstimmt of [-4, 4]) {
      const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = verstimmt;
      o.connect(f); o.start(t); o.stop(t + dauer + 0.15);
    }
  },
  melodie(ziel, t, midi, dauer, laut = 1) {
    const id = instr('melodie'), lm = lf('melodie') * laut;
    if (id === 'zupf') return zupfton(ziel, t, midi, dauer, lm);
    if (id === 'chip') return rechteck(ziel, t, midi, dauer, lm);
    if (id === 'zerre' && Klang.an('stahl')) return zerre(ziel, t, [midi], dauer, 0.3 * lm, true);
    if (id === 'surfgitarre' && Klang.an('egitarre')) {   // schnell hin und her gezupft, wie auf den Platten der Sechziger
      const n = dauer > 0.3 ? Math.round(dauer / 0.09) : 1, d = dauer / n; for (let i = 0; i < n; i++) Klang.ton('egitarre', ziel, t + i * d, midi, d, 0.55 * lm * (i ? 0.66 + 0.12 * (i % 2) : 1), i === n - 1 ? 0.3 : 0.07); return;
    }
    if (id === 'theremin') {   // Sinus, der in den Ton gleitet und bebt
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), f = hz(midi); g2.gain.value = 0.12; v.frequency.value = 5.8; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(28, t + 0.25);
      for (const [x, k] of [[o, 1], [o2, 2]]) { x.frequency.setValueAtTime(f * k * 0.965, t); x.frequency.exponentialRampToValueAtTime(f * k, t + 0.07); vg.connect(x.detune); } v.connect(vg);
      huelle(g, t, 0.05, 0.3 * lm, 0.1, 0.9, t + dauer); o.connect(g); o2.connect(g2).connect(g); g.connect(ziel); for (const x of [o, o2, v]) { x.start(t); x.stop(t + dauer + 0.12); } return;
    }
    if (id === 'mandoline' && Klang.an(id) && dauer > 0.42) {   // lange Töne: Tremolo
      const n = Math.round(dauer / 0.085), d = dauer / n; for (let i = 0; i < n; i++) Klang.ton(id, ziel, t + i * d, midi, d, 0.55 * lm * (i ? 0.62 + 0.14 * (i % 2) : 1), 0.06); return;
    }
    if (Klang.an(id)) return Klang.ton(id, ziel, t, midi + (HOCH[id] || 0), dauer, 0.55 * lm, AUSKLANG[id] || 0.12, ['geige', 'chor'].includes(id) ? 0.04 : 0);
    const o = ac.createOscillator(), vib = ac.createOscillator(), vg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = hz(midi); vib.frequency.value = 5.5; vg.gain.value = 6;
    vib.connect(vg).connect(o.detune);
    f.type = 'lowpass'; f.frequency.value = 2200;
    huelle(g, t, 0.02, 0.13 * lm, 0.15, 0.7, t + dauer);
    o.connect(f).connect(g).connect(ziel); o.start(t); vib.start(t); o.stop(t + dauer + 0.12); vib.stop(t + dauer + 0.12);
  },
  // Kleine Zutaten: Rand der Trommel, Perkussion, Toms, Rauschen, das vor dem Höhepunkt anschwillt
  rand(ziel, t, v) { if (KITS[instr('drums')]?.rand && this.trommel('rand', ziel, t, v)) return; if (Klang.an('schlagzeug')) return Klang.ton('schlagzeug', ziel, t, 37, null, v * 0.7); zisch(ziel, t, v * 0.3, 'bandpass', 2200, 3, 0.03); },
  perk(ziel, t, v) { if (KITS[instr('drums')]?.perk && this.trommel('perk', ziel, t, v)) return; if (Klang.an('schlagzeug')) return Klang.ton('schlagzeug', ziel, t, KITS[instr('drums')]?.probe ? 37 : 75, null, v * 0.55); zisch(ziel, t, v * 0.25, 'bandpass', 3200, 4, 0.04); },
  tomh(ziel, t, v) { if (KITS[instr('drums')]?.tomh && this.trommel('tomh', ziel, t, v)) return; boom(ziel, t, v * 0.8, 210, 130, 0.12, 0.32, 0.08); },
  tomt(ziel, t, v) { if (KITS[instr('drums')]?.tomt && this.trommel('tomt', ziel, t, v)) return; boom(ziel, t, v * 0.9, 150, 85, 0.14, 0.42, 0.08); },
  rausch(ziel, t, v, dauer) {
    const r = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); r.buffer = rauschPuffer(); r.loop = true;
    f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(8000, t + dauer);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * v, t + dauer * 0.97); g.gain.linearRampToValueAtTime(0, t + dauer);
    r.connect(f).connect(g).connect(ziel); r.start(t); r.stop(t + dauer + 0.02);
  },
  klick(ziel, t, betont) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = betont ? 1600 : 1100;
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    o.connect(g).connect(ziel); o.start(t); o.stop(t + 0.05);
  },
};

const SPUREN = ['drums', 'bass', 'tasten', 'melodie'];
// Pegel und Raum je Spur, so dass die Mischung ohne Zutun stimmt (Prüfstand: Pegel.js)
const MISCHUNG = { pegel: { drums: 0.85, bass: 0.8, tasten: 0.62, melodie: 0.9, klick: 0.9 }, hall: { drums: 0.06, bass: 0, tasten: 0.16, melodie: 0.22, klick: 0 } };
function raum(ctx) {   // kurzer, selbst erzeugter Hall: abklingendes Rauschen
  const n = Math.floor(ctx.sampleRate * 1.6), puls = ctx.createBuffer(2, n, ctx.sampleRate); let saat = 1; const z = () => { saat = (saat * 16807) % 2147483647; return saat / 1073741823.5 - 1; };
  for (let k = 0; k < 2; k++) { const x = puls.getChannelData(k); let a = 0; for (let i = 0; i < n; i++) { a = 0.6 * a + 0.4 * z(); x[i] = a * Math.exp(-i / ctx.sampleRate / 0.34) * Math.min(1, i / (ctx.sampleRate * 0.012)); } }
  const c = ctx.createConvolver(); c.buffer = puls; return c;
}
// Letzte Stufe: fasst die Mischung zusammen und fängt Spitzen ab. Band und Originalspuren laufen hier durch.
function meister(ctx, ziel = ctx.destination) {
  const ein = ctx.createGain(), leim = ctx.createDynamicsCompressor(), zu = ctx.createGain(), stopp = ctx.createDynamicsCompressor(), aus = ctx.createGain();
  leim.threshold.value = -16; leim.ratio.value = 2.5; leim.attack.value = 0.012; leim.release.value = 0.18; leim.knee.value = 10; zu.gain.value = 0.5;
  stopp.threshold.value = -4; stopp.ratio.value = 20; stopp.attack.value = 0.001; stopp.release.value = 0.08; stopp.knee.value = 0; aus.gain.value = 0.8;
  ein.connect(leim).connect(zu).connect(stopp).connect(aus).connect(ziel); ein.aus = aus; return ein;
}
function pult(ctx, ziel) {
  const summe = ctx.createGain(), h = raum(ctx), zug = {}; summe.connect(ziel); h.connect(summe);
  for (const s of [...SPUREN, 'klick']) { const ein = ctx.createGain(), pumpe = ctx.createGain(), raus = ctx.createGain(), in_ = ctx.createGain(); raus.gain.value = MISCHUNG.pegel[s]; in_.gain.value = MISCHUNG.hall[s]; ein.connect(pumpe).connect(raus).connect(summe); raus.connect(in_).connect(h); zug[s] = { ein, pumpe, raus }; }
  const P = {
    summe, zug, instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'klavier', melodie: 'floete' }, pumpt: 0,
    laut: {}, band: 1,   // laut: Faktor je Spur (Regler), band: Ausgleich der Variation für alles außer der Melodie
    an(spur, ja, t = ctx.currentTime) { const g = zug[spur].raus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(ja ? MISCHUNG.pegel[spur] * (P.laut[spur] ?? 1) * (spur === 'melodie' ? 1 : P.band) : 0, t, 0.015); },
    spiele(e, t, dauer) {
      ac = ctx; wahl = P.instr; const v = staerke = e.v ?? 0.8;
      if (e.s === 'klick') return INSTRUMENT.klick(zug.klick.ein, t, e.i === 'eins');
      if (e.s === 'drums') {
        const z = zug.drums.ein;
        if (e.i === 'kick') { INSTRUMENT.kick(z, t, v); if (P.pumpt) for (const s of ['bass', 'tasten', 'melodie']) { const g = zug[s].pumpe.gain, tief = 1 - P.pumpt * (s === 'melodie' ? 0.35 : 1); g.setValueAtTime(1, Math.max(ctx.currentTime, t - 0.001)); g.linearRampToValueAtTime(tief, t + 0.012); g.linearRampToValueAtTime(1, t + 0.22); } return; }
        if (e.i === 'snare') return INSTRUMENT.snare(z, t, v); if (e.i === 'hat') return INSTRUMENT.hihat(z, t, v, false); if (e.i === 'offen') return INSTRUMENT.hihat(z, t, v, true); if (e.i === 'becken') return INSTRUMENT.becken(z, t, v);
        return INSTRUMENT[e.i]?.(z, t, v, dauer);
      }
      if (e.s === 'bass') return INSTRUMENT.bass(zug.bass.ein, t, e.m, dauer, v);
      if (e.s === 'melodie') return INSTRUMENT.melodie(zug.melodie.ein, t, e.m, dauer, v);
      if (e.k) { wahl = { ...P.instr, tasten: e.k }; INSTRUMENT.tasten(zug.tasten.ein, t, [e.m, ...(e.mit || [])], dauer, e.k === 'pad', v); wahl = P.instr; return; }
      // einzeln = kein zweiter Ton zur gleichen Zeit (gebrochener Akkord): etwas kräftiger
      INSTRUMENT.tasten(zug.tasten.ein, t, [e.m, ...(e.mit || [])], dauer, false, v);
    },
    frei() { summe.disconnect(); },
  };
  return P;
}
const LEIHT = { zerre: 'stahl', honkytonk: 'klavier', surfgitarre: 'egitarre' };
const aufnahmeFuer = (spur, id) => (spur === 'drums' ? 'schlagzeug' : LEIHT[id] || (Gerechnet[id] || Klang.roh?.[id] ? id : null));
async function bereite(instr, dazu = []) { await Klang.lade(); await Promise.all([...(KITS[instr.drums]?.probe === 'set' ? [Klang.bereite('set')] : []), ...SPUREN.map((s) => Klang.bereite(aufnahmeFuer(s, instr[s]))), ...dazu.map((id) => Klang.bereite(aufnahmeFuer('tasten', id)))]); }
return { INSTRUMENTE, FAECHER, KITS, MISCHUNG, SPUREN, pult, meister, bereite, Klang, raum };
})();
