// Die Musik: ein kleines Spielzeugorchester (Xylophon, Pfeife, Melodica, Ukulele, Zupfbass, Holz und Schüttelei).
// Ein Stück in 32 Takten (A A' B A'), das jedes Zimmer anders besetzt. Im Menü läuft es gemütlich, in der letzten Runde schneller und voller.
import { rendern, saite, K, L, T } from './klaenge.js';

// Je Takt: Akkord und acht Achtel Melodie (MIDI-Noten, 0 = Pause)
const A = [['C', [76, 0, 79, 0, 81, 79, 76, 0]], ['E7', [80, 0, 76, 0, 74, 0, 71, 74]], ['Am', [72, 0, 76, 0, 81, 0, 79, 76]], ['F', [77, 0, 81, 0, 79, 77, 76, 74]],
  ['C', [76, 0, 79, 0, 84, 0, 79, 76]], ['A7', [73, 0, 76, 0, 81, 0, 79, 76]], ['D7', [78, 0, 81, 0, 78, 76, 74, 0]], ['G7', [79, 0, 77, 0, 74, 0, 71, 0]]];
const A2 = [...A.slice(0, 6), ['D7', [78, 81, 78, 74, 71, 74, 77, 79], 'G7'], ['C', [72, 0, 79, 0, 84, 0, 0, 0]]];
const B = [['F', [81, 0, 0, 77, 0, 0, 72, 0]], ['Fm', [80, 0, 0, 77, 0, 0, 72, 0]], ['C', [79, 0, 0, 76, 0, 0, 72, 0]], ['A7', [76, 73, 76, 79, 81, 0, 79, 0]],
  ['D7', [78, 0, 0, 74, 0, 0, 78, 0]], ['D7', [81, 78, 81, 84, 81, 0, 78, 0]], ['G7', [79, 0, 0, 83, 0, 0, 79, 0]], ['G7', [77, 79, 77, 74, 71, 0, 67, 0]]];
const STUECK = [...A, ...A2, ...B, ...A2];
const AKKORD = { C: [36, 43, [60, 64, 67, 72]], E7: [40, 47, [59, 62, 68, 71]], Am: [45, 40, [60, 64, 69, 72]], F: [41, 36, [60, 65, 69, 72]], A7: [45, 40, [61, 64, 67, 73]], D7: [38, 45, [60, 66, 69, 74]], G7: [43, 38, [59, 65, 67, 71]], Fm: [41, 36, [60, 65, 68, 72]] };
// Besetzung je Zimmer: Tonhöhe, Tempo, erste und zweite Melodiestimme, was klopft
const BESETZUNG = { garten: [0, 132, 'pfeife', 'xylo', 'holz'], wohnzimmer: [-2, 128, 'melodica', 'xylo', 'holz'], kueche: [2, 138, 'xylo', 'pfeife', 'topf'], spielzimmer: [0, 142, 'glocke', 'melodica', 'holz'], bad: [-3, 130, 'xylo', 'melodica', 'tropfen'] };
const LAUT = { xylo: 0.5, glocke: 0.3, pfeife: 0.26, melodica: 0.24, uke: 0.2, bass: 0.62, kick: 0.6, besen: 0.24, schuettel: 0.11, klatsch: 0.26, holz: 0.2, topf: 0.16, tropfen: 0.2 };

export class Musik {
  constructor(ctx, ziel, hall) { Object.assign(this, { ctx, laeuft: false, inst: new Map(), zimmer: 'wohnzimmer', art: 'menue', nr: 0 }); this.aus = ctx.createGain(); this.aus.gain.value = 0.5; this.aus.connect(ziel); this.hall = ctx.createGain(); this.hall.gain.value = 0.18; ziel.connect(this.hall); this.hall.connect(hall); }
  // Instrumente: Probe und die Note, auf die sie gestimmt ist
  probe(n, note) {
    const c = this.ctx, hz = (m) => 440 * 2 ** ((m - 69) / 12), lage = n === 'uke' ? Math.round(note / 4) * 4 : n === 'bass' ? Math.round(note / 5) * 5 : ['xylo', 'glocke'].includes(n) ? Math.round(note / 7) * 7 : { pfeife: 76, melodica: 74 }[n] ?? 0, k = n + lage;
    if (!this.inst.has(k)) { const f = hz(lage); this.inst.set(k, [lage, {
      xylo: () => rendern(c, [K('stab', f, 0.75, 0.9, 0, 0.12)]), glocke: () => rendern(c, [K('glocke', f, 1.3, 0.8, 0, 0.03)]), uke: () => saite(c, f, 0.9, 0.55, 0.994), bass: () => saite(c, f, 1.2, 0.16, 0.998),
      pfeife: () => rendern(c, [T(f, f, 1.6, 0.9, { an: 0.05, halten: 1.5, zittern: 0.007, hz: 5.4, ober: [1, 0.09, 0.02] }), L(f, f, 1.6, 0.1, { typ: 'band', q: 3, an: 0.04, halten: 1.5 })]),
      melodica: () => rendern(c, [T(f, f, 1.6, 0.6, { an: 0.03, halten: 1.5, zittern: 0.004, hz: 5, ober: [1, 0.5, 0.42, 0.2, 0.16, 0.07, 0.05] }), T(f * 1.003, f * 1.003, 1.6, 0.3, { an: 0.04, halten: 1.5, ober: [1, 0.4, 0.3, 0.1] })]),
      kick: () => rendern(c, [T(125, 48, 0.2, 1.2, { an: 0.002 }), L(700, 150, 0.05, 0.6)]), besen: () => rendern(c, [L(2600, 2100, 0.13, 1, { typ: 'band', q: 0.7, an: 0.004 }), T(190, 150, 0.06, 0.4)]), schuettel: () => rendern(c, [L(6200, 7000, 0.055, 1, { typ: 'band', q: 1, an: 0.014 })]),
      klatsch: () => rendern(c, [0, 0.011, 0.024].map((t) => L(1500, 1100, t > 0.02 ? 0.12 : 0.02, 1, { typ: 'band', q: 1.1, t, an: 0.001 }))), holz: () => rendern(c, [K('holz', 880, 0.08, 1)]), topf: () => rendern(c, [K('blech', 640, 0.22, 1)]), tropfen: () => rendern(c, [T(520, 1250, 0.06, 1, { an: 0.002 })]),
    }[n]()]); }
    return this.inst.get(k);
  }
  note(n, t, note = 0, laut = 1, dauer = 0, seite = 0) {
    const c = this.ctx, [lage, buf] = this.probe(n, note), s = c.createBufferSource(), g = c.createGain(), v = LAUT[n] * laut; s.buffer = buf; if (note) s.playbackRate.value = 2 ** ((note - lage) / 12);
    g.gain.setValueAtTime(v, t); if (dauer) { g.gain.setValueAtTime(v, t + dauer * 0.8); g.gain.linearRampToValueAtTime(0, t + dauer + 0.05); }
    let z = g; if (seite && c.createStereoPanner) { z = c.createStereoPanner(); z.pan.value = seite; g.connect(z); } s.connect(g); z.connect(this.aus); s.start(t); if (dauer) s.stop(t + dauer + 0.07); s.onended = () => z.disconnect();
  }
  raum(zimmer) { if (BESETZUNG[zimmer]) this.zimmer = zimmer; }
  lage(l) { if (l === this.art) return; const frisch = l === 'rennen' && this.art !== 'finale' && this.art !== 'pause'; this.art = l; if (frisch) { this.nr = 0; } this.aus.gain.setTargetAtTime(l === 'pause' ? 0.2 : 0.5, this.ctx.currentTime, 0.15); }
  los() { if (this.laeuft) return; this.laeuft = true; this.zeit = this.ctx.currentTime + 0.12; this.nr = 0; this.uhr(); }
  halt() { this.laeuft = false; clearTimeout(this.wecker); }
  uhr() { if (!this.laeuft) return; const jetzt = this.ctx.currentTime; if (this.zeit < jetzt - 0.05) this.zeit = jetzt + 0.05; this.plane(jetzt + 0.45); this.wecker = setTimeout(() => this.uhr(), 90); }
  plane(bis) { while (this.zeit < bis) { this.achtel(this.zeit); const menue = this.art === 'menue', d = 30 / (BESETZUNG[this.zimmer][1] * (menue ? 0.78 : this.art === 'finale' ? 1.09 : 1)); this.zeit += d * (this.nr % 2 ? 0.88 : 1.12); this.nr++; } } // leicht geschaukelte Achtel
  achtel(t) {
    const n = this.nr, k = n % 8, takt = Math.floor(n / 8), T32 = takt % 32, runde = Math.floor(takt / 32), menue = this.art === 'menue', voll = this.art === 'finale', [ton, bpm, eins, zwei, klopf] = BESETZUNG[this.zimmer], [name, mel, halb] = STUECK[T32], [b1, b2, griff] = AKKORD[halb && k >= 4 ? halb : name], achtel = 30 / (bpm * (menue ? 0.78 : 1)), teil = Math.floor(T32 / 8), rnd = () => 0.88 + Math.random() * 0.24;
    const leise = !menue && !voll && runde % 3 === 2 && teil === 2; // ab und zu nur Bass und Klatschen: Dann kommt das Thema umso schöner zurück
    // Melodie: Die Stimmen wechseln sich ab, in der letzten Runde spielen beide
    const m = mel[k]; if (m && !leise) { let d = 1; while (k + d < 8 && !mel[k + d]) d++; const st = (teil + runde) % 2 ? zwei : eins, l = Math.min(d, 3) * achtel * 0.92; const spiel = (wer, h, v) => this.note(wer, t, h + ton - (wer === 'pfeife' || wer === 'melodica' ? 0 : 0), v * rnd(), wer === 'xylo' || wer === 'glocke' ? 0 : l, wer === eins ? -0.18 : 0.2); spiel(st, m, menue ? 0.8 : 1); if (voll) spiel(st === eins ? zwei : eins, m - 12, 0.7); else if (teil === 2 && !menue && k % 4 === 0) spiel(st === eins ? zwei : eins, griff[2], 0.55); }
    if (k === 0) this.note('bass', t, b1 + ton, 1, achtel * 3); if (k === 4) this.note('bass', t, b2 + ton, 0.9, achtel * 2.6); if (!menue && k === 7 && takt % 2) this.note('bass', t, b2 + ton + 2, 0.7, achtel * 0.9);
    if ((k % 4 === 2 || (!menue && k % 4 === 3)) && !leise) griff.forEach((g, i) => this.note('uke', t + (k % 4 === 2 ? i : 3 - i) * 0.011, g + ton, (k % 4 === 2 ? 1 : 0.55) * rnd(), menue ? 0 : achtel * 0.9, 0.3));
    if (menue) { if (k % 2) this.note('schuettel', t, 0, 0.7 * rnd()); if (k === 4) this.note(klopf, t, 0, 0.6); return; }
    if (k === 0 || k === 4 || (voll && k % 2 === 0)) this.note('kick', t, 0, k % 4 ? 0.7 : 1); if (k % 4 === 2) this.note(leise || voll ? 'klatsch' : 'besen', t, 0, rnd()); this.note('schuettel', t, 0, (k % 2 ? 1 : 0.55) * rnd(), 0, -0.3);
    if ([3, 6].includes(k) && takt % 2) this.note(klopf, t, 0, rnd(), 0, 0.35); if (T32 % 8 === 7 && k >= 4) this.note(k % 2 ? klopf : 'besen', t, 0, 0.8 + (k - 4) * 0.1, 0, 0.1);
  }
  // Siegerfeier: dieselbe Kapelle spielt einen Tusch
  fanfare() { const t = this.ctx.currentTime + 0.05; for (const [n, z, d] of [[67, 0, 0.16], [67, 0.18, 0.16], [67, 0.36, 0.16], [72, 0.54, 0.5], [76, 1.1, 0.2], [74, 1.32, 0.2], [76, 1.54, 0.2], [79, 1.76, 1.4]]) for (const [w, h, v] of [['melodica', 0, 2.4], ['xylo', 12, 1.4], ['pfeife', 12, 1.2]]) this.direkt(w, t + z, n + h, v, w === 'xylo' ? 0 : d); for (const [g, z] of [['F', 0.54], ['G7', 1.1], ['C', 1.76]]) { AKKORD[g][2].forEach((x, i) => this.direkt('uke', t + z + i * 0.018, x, 2.2, 0)); this.direkt('bass', t + z, AKKORD[g][0], 1.6, 0); this.direkt('kick', t + z, 0, 1.6, 0); } }
  direkt(...a) { const alt = this.aus; if (!this.vorn) { this.vorn = this.ctx.createGain(); this.vorn.gain.value = 0.55; this.vorn.connect(this.vornZiel || this.ctx.destination); } this.aus = this.vorn; this.note(...a); this.aus = alt; }
}
