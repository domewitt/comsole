/* Probenraum: Klänge und Mischpult. Läuft in jedem AudioContext, auch offline (Prüfstand).
   Klaenge.pult(ctx, ziel) baut ein Mischpult mit einem Zug je Spur; pult.spiele(e, t, dauer) lässt ein Ereignis des Arrangeurs klingen. */
'use strict';
const Klaenge = (() => {
let ac = null, wahl = {};   // gilt immer nur für den laufenden Aufruf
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
      this.roh = window.PROBENRAUM_KLANG; delete window.PROBENRAUM_KLANG;
    })().catch(() => { this.laedt = null; }));
  },
  an(instr) { return !!this.puffer[instr]; },
  bereite(instr) {
    if (!instr || this.puffer[instr]) return Promise.resolve();
    return this.bereitet[instr] || (this.bereitet[instr] = (async () => {
      await this.lade(); const roh = this.roh?.[instr]; if (!roh) return;
      const a = ac || new OfflineAudioContext(1, 1, 44100), P = {};
      await Promise.all(Object.keys(roh).map(async (m) => {
        const bin = atob(roh[m]), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const buf = await a.decodeAudioData(bytes.buffer), x = buf.getChannelData(0), sr = buf.sampleRate;
        let spitze = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > spitze) spitze = v; }
        // MP3 beginnt mit etwas Stille: den Anfang des Tons suchen, sonst käme jeder Schlag zu spät
        let i0 = 0; while (i0 < x.length && Math.abs(x[i0]) < spitze * 0.02) i0++;
        const p = { buf, ab: Math.max(0, i0 / sr - 0.002), spitze };
        if (HALTEN.has(instr)) {   // Schleife im ruhigen Teil, an aufsteigenden Nulldurchgängen (sonst knackt es)
          const null_ = (t) => { let i = Math.floor(t * sr); while (i < x.length - 1 && !(x[i] <= 0 && x[i + 1] > 0)) i++; return i / sr; };
          const von = null_(0.8), bis = null_(Math.min(2.2, buf.duration - 0.3)); if (bis - von > 0.3) p.schleife = [von, bis];
        }
        P[m] = p;
      }));
      // Die Aufnahmen sind leise: auf gleiche Spitze bringen. Töne eines Instruments gemeinsam (das Verhältnis bleibt), Trommeln einzeln.
      const alle = Object.keys(roh), hoechste = Math.max(...alle.map((m) => P[m].spitze));
      for (const m of alle) P[m].g = 0.6 / Math.max(1e-4, instr === 'schlagzeug' ? P[m].spitze : hoechste);
      P.tasten = alle.map(Number).sort((x, y) => x - y);
      this.puffer[instr] = P;
    })().catch(() => { delete this.bereitet[instr]; }));
  },
  // Ton spielen: nächstgelegene Aufnahme, auf die Tonhöhe gezogen. aus: Ausklingzeit, anschlag: Einschwingzeit
  ton(instr, ziel, t, midi, dauer, laut = 1, aus = 0.12, anschlag = 0, filter = 0) {
    const P = this.puffer[instr]; let k = P.tasten[0]; for (const m of P.tasten) if (Math.abs(m - midi) < Math.abs(k - midi)) k = m;
    const q = ac.createBufferSource(), g = ac.createGain(), p = P[k];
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
  drums: [['akustik', 'Akustik'], ['rock', 'Rock'], ['jazz', 'Jazz-Becken'], ['808', '808'], ['909', '909'], ['boombap', 'Boom-Bap'], ['lofi', 'Lo-Fi'], ['elektro', 'Elektro'], ['perkussion', 'Perkussion'], ['synth', 'Synth']],
  bass: [['bassfinger', 'E-Bass'], ['bassplek', 'Plektrum'], ['slap', 'Slap'], ['kontrabass', 'Kontrabass'], ['fretless', 'Fretless'], ['synthbass', 'Synth-Bass'], ['808', '808'], ['sub', 'Sub'], ['analog', 'Analog'], ['acid', 'Acid']],
  tasten: [['klavier', 'Klavier'], ['epiano', 'E-Piano'], ['orgel', 'Orgel'], ['akustik', 'Akustikgitarre'], ['egitarre', 'E-Gitarre'], ['streicher', 'Streicher'], ['pad', 'Pad'], ['stab', 'Synth-Stab'], ['vibra', 'Vibraphon'], ['akkordeon', 'Akkordeon']],
  melodie: [['floete', 'Flöte'], ['chor', 'Chor'], ['trompete', 'Trompete'], ['sax', 'Saxophon'], ['geige', 'Geige'], ['klarinette', 'Klarinette'], ['mundharmonika', 'Mundharmonika'], ['pfeifen', 'Pfeifen'], ['lead', 'Synth-Lead'], ['zupf', 'Synth-Zupf'], ['kalimba', 'Kalimba']],
};
// Lautstärke je Instrument, gemessen: gleiche mittlere Lautstärke wie das Standard-Instrument der Spur
const LAUT = {
  drums: { 808: 0.55, 909: 0.88, boombap: 0.81, elektro: 1.2, jazz: 1.6, lofi: 0.95, perkussion: 1.2, rock: 0.83, synth: 0.94 },
  bass: { 808: 0.5, acid: 1.7, analog: 0.73, bassplek: 1.14, fretless: 0.96, kontrabass: 0.86, slap: 1.9, sub: 0.5, synthbass: 0.8 },
  tasten: { akkordeon: 0.95, akustik: 0.96, egitarre: 1.7, epiano: 0.27, orgel: 0.6, streicher: 0.7, stab: 2.5, vibra: 0.85 },
  melodie: { chor: 1.45, geige: 1.8, kalimba: 2.0, klarinette: 0.9, lead: 1.7, mundharmonika: 1.6, pfeifen: 1.05, sax: 1.25, trompete: 1.8 },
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
function klatsch(ziel, t, v, f = 1100) { for (const [o, l] of [[0, 0.012], [0.011, 0.012], [0.022, 0.16]]) zisch(ziel, t + o, v, 'bandpass', f, 0.9, l); }
// Kits: probe = Aufnahme, dann je Teil [Ton, Lautstärke] (oder mehrere); sonst Funktionen
const KITS = {
  akustik: { probe: 'schlagzeug', kick: [36, 1.5], snare: [38, 1.25], hat: [42, 0.7], offen: [46, 0.5], becken: [49, 0.45] },
  rock: { probe: 'schlagzeug', kick: [[35, 1.3], [36, 0.8]], snare: [40, 1.4], hat: [42, 0.8], offen: [46, 0.6], becken: [49, 0.6] },
  jazz: { probe: 'schlagzeug', kick: [35, 0.7], snare: [38, 0.55], hat: [51, 0.55], offen: [44, 0.45], becken: [49, 0.3] },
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
};
const verzerrung = (() => { let k = null; return () => { if (k) return k; k = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; k[i] = Math.tanh(2.2 * x); } return k; }; })();

const INSTRUMENT = {
  // Trommeln: Teil des gewählten Kits; ohne Aufnahme oder bei „Synth“ die gerechneten
  trommel(teil, ziel, t, v) {
    const k = KITS[instr('drums')]; v *= lf('drums');
    if (k?.probe && Klang.an(k.probe)) {
      const liste = Array.isArray(k[teil][0]) ? k[teil] : [k[teil]];
      for (const [m, l] of liste) Klang.ton(k.probe, ziel, t, m, null, v * l, 0.12, 0, k.filter || 0);
      return true;
    }
    if (k && !k.probe) { k[teil](ziel, t, v); return true; }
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
    if (Klang.an(id)) {
      const art = { akustik: [0.014, 0.25, 0, 1.1], egitarre: [0.01, 0.2, 0, 1.1], streicher: [0, 0.35, 0.12, 1.0], orgel: [0, 0.08, 0.01, 0.9], akkordeon: [0, 0.1, 0.03, 0.9], vibra: [0, 0.5, 0, 1.2] }[id] || [0, 0.3, 0, 1.2];
      toene.forEach((m, i) => Klang.ton(id, ziel, t + i * art[0], m, dauer, laut * art[3] * (viele ? 1 : 1.35), art[1], art[2]));   // Gitarren: angeschlagen, Ton für Ton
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
    if (id === 'zupf') {   // kurzer, heller Synth-Ton, dessen Filter schnell zufällt
      const f = ac.createBiquadFilter(), g = ac.createGain(), l = Math.min(dauer, 0.35);
      f.type = 'lowpass'; f.Q.value = 4; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.22);
      huelle(g, t, 0.003, 0.2 * lm, 0.22, 0.25, t + l); f.connect(g).connect(ziel);
      for (const x of [-7, 7]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(midi); o.detune.value = x; o.connect(f); o.start(t); o.stop(t + l + 0.12); }
      return;
    }
    if (Klang.an(id)) return Klang.ton(id, ziel, t, midi, dauer, 0.55 * lm, id === 'kalimba' ? 0.3 : 0.12, ['geige', 'chor'].includes(id) ? 0.04 : 0);
    const o = ac.createOscillator(), vib = ac.createOscillator(), vg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = hz(midi); vib.frequency.value = 5.5; vg.gain.value = 6;
    vib.connect(vg).connect(o.detune);
    f.type = 'lowpass'; f.frequency.value = 2200;
    huelle(g, t, 0.02, 0.13 * lm, 0.15, 0.7, t + dauer);
    o.connect(f).connect(g).connect(ziel); o.start(t); vib.start(t); o.stop(t + dauer + 0.12); vib.stop(t + dauer + 0.12);
  },
  // Kleine Zutaten: Rand der Trommel, Perkussion, Toms, Rauschen, das vor dem Höhepunkt anschwillt
  rand(ziel, t, v) { if (Klang.an('schlagzeug')) return Klang.ton('schlagzeug', ziel, t, 37, null, v * 0.7); zisch(ziel, t, v * 0.3, 'bandpass', 2200, 3, 0.03); },
  perk(ziel, t, v) { if (Klang.an('schlagzeug')) return Klang.ton('schlagzeug', ziel, t, KITS[instr('drums')]?.probe ? 37 : 75, null, v * 0.55); zisch(ziel, t, v * 0.25, 'bandpass', 3200, 4, 0.04); },
  tomh(ziel, t, v) { boom(ziel, t, v * 0.8, 210, 130, 0.12, 0.32, 0.08); },
  tomt(ziel, t, v) { boom(ziel, t, v * 0.9, 150, 85, 0.14, 0.42, 0.08); },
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
    an(spur, ja, t = ctx.currentTime) { const g = zug[spur].raus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(ja ? MISCHUNG.pegel[spur] * (P.laut?.[spur] ?? 1) : 0, t, 0.015); },
    spiele(e, t, dauer) {
      ac = ctx; wahl = P.instr; const v = e.v ?? 0.8;
      if (e.s === 'klick') return INSTRUMENT.klick(zug.klick.ein, t, e.i === 'eins');
      if (e.s === 'drums') {
        const z = zug.drums.ein;
        if (e.i === 'kick') { INSTRUMENT.kick(z, t, v); if (P.pumpt) for (const s of ['bass', 'tasten', 'melodie']) { const g = zug[s].pumpe.gain, tief = 1 - P.pumpt * (s === 'melodie' ? 0.35 : 1); g.setValueAtTime(1, Math.max(ctx.currentTime, t - 0.001)); g.linearRampToValueAtTime(tief, t + 0.012); g.linearRampToValueAtTime(1, t + 0.22); } return; }
        if (e.i === 'snare') return INSTRUMENT.snare(z, t, v); if (e.i === 'hat') return INSTRUMENT.hihat(z, t, v, false); if (e.i === 'offen') return INSTRUMENT.hihat(z, t, v, true); if (e.i === 'becken') return INSTRUMENT.becken(z, t, v);
        return INSTRUMENT[e.i]?.(z, t, v, dauer);
      }
      if (e.s === 'bass') return INSTRUMENT.bass(zug.bass.ein, t, e.m, dauer, v);
      if (e.s === 'melodie') return INSTRUMENT.melodie(zug.melodie.ein, t, e.m, dauer, v);
      if (e.k) { wahl = { ...P.instr, tasten: e.k }; INSTRUMENT.tasten(zug.tasten.ein, t, [e.m], dauer, e.k === 'pad', v); wahl = P.instr; return; }
      // einzeln = kein zweiter Ton zur gleichen Zeit (gebrochener Akkord): etwas kräftiger
      INSTRUMENT.tasten(zug.tasten.ein, t, [e.m, ...(e.mit || [])], dauer, false, v);
    },
    frei() { summe.disconnect(); },
  };
  return P;
}
const aufnahmeFuer = (spur, id) => (spur === 'drums' ? 'schlagzeug' : Klang.roh ? (Klang.roh[id] ? id : null) : ['808', 'sub', 'analog', 'acid', 'pad', 'stab', 'lead', 'zupf'].includes(id) ? null : id);
async function bereite(instr, dazu = []) { await Klang.lade(); await Promise.all([...SPUREN.map((s) => Klang.bereite(aufnahmeFuer(s, instr[s]))), ...dazu.map((id) => Klang.bereite(aufnahmeFuer('tasten', id)))]); }
return { INSTRUMENTE, KITS, MISCHUNG, SPUREN, pult, meister, bereite, Klang, raum };
})();
