// Klang aus dem Code: Geräusche und eine kleine Laute mit Trommeln. Keine Dateien.
let ac = null, haupt, musikBus, klangBus, hall, rausch;
const einst = { ton: true, musik: true };
const stumm = new URLSearchParams(location.search).has('stumm');
const zuletzt = {};

export function wecke() {
  if (stumm) return;
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const druck = ac.createDynamicsCompressor(); druck.threshold.value = -16; druck.ratio.value = 5; druck.connect(ac.destination);
    haupt = ac.createGain(); haupt.gain.value = 0.8; haupt.connect(druck);
    musikBus = ac.createGain(); klangBus = ac.createGain(); musikBus.connect(haupt); klangBus.connect(haupt);
    const l = ac.sampleRate; rausch = ac.createBuffer(1, l, l); const d = rausch.getChannelData(0); for (let i = 0; i < l; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, l * 1.8, l); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3; }
    hall = ac.createConvolver(); hall.buffer = ir; const hg = ac.createGain(); hg.gain.value = 0.3; hall.connect(hg); hg.connect(haupt);
    stelleEin({});
  }
  if (ac.state === 'suspended') ac.resume();
}
export function stelleEin(n) { Object.assign(einst, n); if (!ac) return; klangBus.gain.value = einst.ton ? 0.9 : 0; musikBus.gain.value = einst.musik ? 0.5 : 0; }

function ton(f0, f1, dauer, laut, form = 'sine', ab = 0) {
  const t = ac.currentTime + ab, o = ac.createOscillator(), g = ac.createGain();
  o.type = form; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g); g.connect(klangBus); o.start(t); o.stop(t + dauer + 0.02);
}
function zisch(f0, f1, dauer, laut, art = 'bandpass', q = 1, ab = 0) {
  const t = ac.currentTime + ab, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = rausch; s.loop = true; f.type = art; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  s.connect(f); f.connect(g); g.connect(klangBus); s.start(t, Math.random()); s.stop(t + dauer + 0.02);
}
const zwischen = (a, b) => a + Math.random() * (b - a);
// name: [Mindestabstand in Sekunden, Klang]
const KLANG = {
  klick: [0.03, () => { ton(520, 380, 0.06, 0.12, 'triangle'); }],
  nein: [0.15, () => { ton(190, 140, 0.16, 0.16, 'square'); }],
  gebaut: [0.05, () => { ton(150, 70, 0.18, 0.5); zisch(900, 300, 0.12, 0.35); [392, 587, 784].forEach((f, i) => ton(f, f, 0.35, 0.09, 'triangle', 0.05 + i * 0.05)); }],
  verkauft: [0.05, () => { [880, 1175, 1568].forEach((f, i) => ton(f, f, 0.12, 0.09, 'square', i * 0.05)); }],
  bogen: [0.07, () => { zisch(2600, 900, 0.07, 0.1); ton(zwischen(300, 360), 160, 0.06, 0.07, 'triangle'); }],
  feuer: [0.09, () => { zisch(500, 1300, 0.24, 0.16, 'bandpass', 0.7); }],
  frost: [0.09, () => { ton(zwischen(1500, 1900), 2600, 0.12, 0.04); zisch(5000, 7000, 0.1, 0.05, 'highpass'); }],
  chaos: [0.09, () => { ton(zwischen(180, 240), 420, 0.13, 0.08); }],
  blitz: [0.08, () => { zisch(4200, 700, 0.13, 0.2, 'bandpass', 2.2); ton(1100, 120, 0.1, 0.06, 'sawtooth'); }],
  flamme: [0.11, () => { zisch(700, 500, 0.2, 0.07, 'bandpass', 0.6); }],
  strahl: [0.12, () => { ton(1900, 180, 0.35, 0.13, 'sawtooth'); zisch(3500, 400, 0.3, 0.2); }],
  summ: [0.13, () => { ton(240, 260, 0.18, 0.04, 'sawtooth'); }],
  puls: [0.15, () => { ton(130, 60, 0.35, 0.2); zisch(900, 2600, 0.25, 0.06); }],
  glocke: [0.3, () => { [311, 622, 935, 1310].forEach((f, i) => ton(f, f * 0.995, 1.3 - i * 0.25, 0.13 / (i + 1))); }],
  knall: [0.08, () => { ton(150, 38, 0.28, 0.32); zisch(1300, 120, 0.3, 0.3, 'lowpass'); }],
  atom: [0.3, () => { ton(95, 24, 1.6, 0.85); zisch(1800, 60, 1.7, 0.7, 'lowpass'); }],
  tot: [0.06, () => { ton(zwischen(210, 300), 90, 0.13, 0.1, 'sawtooth'); ton(1250, 1700, 0.07, 0.035, 'square', 0.04); }],
  bossTot: [0.3, () => { ton(120, 30, 1.1, 0.7); zisch(1500, 80, 1, 0.45, 'lowpass'); [392, 523, 659, 784].forEach((f, i) => ton(f, f, 0.6, 0.12, 'triangle', 0.25 + i * 0.1)); }],
  gefroren: [0.12, () => { [2100, 2700, 3300].forEach((f, i) => ton(f, f, 0.14, 0.04, 'sine', i * 0.025)); }],
  kombo: [0.2, () => { zisch(3200, 1200, 0.18, 0.2); [659, 988].forEach((f, i) => ton(f, f, 0.22, 0.09, 'triangle', i * 0.06)); }],
  durch: [0.15, () => { ton(330, 110, 0.4, 0.3, 'sawtooth'); ton(110, 55, 0.5, 0.35); }],
  hieb: [0.1, () => { zisch(1800, 5200, 0.09, 0.16); }],
  heldschuss: [0.1, () => { zisch(2200, 1000, 0.08, 0.07); }],
  heilung: [0.4, () => { [523, 659].forEach((f, i) => ton(f, f, 0.3, 0.04, 'sine', i * 0.08)); }],
  aufstieg: [0.3, () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, f, 0.4, 0.12, 'triangle', i * 0.08)); }],
  kraft: [0.1, () => { ton(200, 700, 0.3, 0.13, 'sawtooth'); zisch(400, 3000, 0.35, 0.22); }],
  pfeile: [0.12, () => { zisch(4000, 1200, 0.12, 0.1); }],
  sturm: [0.3, () => { zisch(5000, 200, 0.9, 0.5, 'lowpass'); ton(90, 30, 0.9, 0.4); }],
  horn: [1, () => { for (const [f, ab, d] of [[147, 0, 0.5], [220, 0.42, 1.1]]) { ton(f, f, d, 0.2, 'sawtooth', ab); ton(f * 1.005, f, d, 0.14, 'sawtooth', ab); ton(f / 2, f / 2, d, 0.2, 'triangle', ab); } }],
  geschafft: [1, () => { [294, 370, 440, 587].forEach((f, i) => ton(f, f, 0.7, 0.13, 'triangle', i * 0.11)); }],
  sieg: [2, () => { [294, 294, 392, 440, 587, 740, 880].forEach((f, i) => { ton(f, f, 0.8, 0.16, 'triangle', i * 0.16); ton(f / 2, f / 2, 0.7, 0.08, 'sawtooth', i * 0.16); }); }],
  verloren: [2, () => { [294, 262, 220, 147].forEach((f, i) => ton(f, f * 0.98, 1, 0.18, 'sawtooth', i * 0.32)); }],
};
export function spiele(name) {
  if (!ac || !einst.ton || !KLANG[name]) return;
  const t = ac.currentTime; if (t - (zuletzt[name] ?? -9) < KLANG[name][0]) return;
  zuletzt[name] = t; KLANG[name][1]();
}
const VON = { gebaut: 'gebaut', verkauft: 'verkauft', knall: 'knall', atom: 'atom', gefroren: 'gefroren', kombo: 'kombo', durch: 'durch', hieb: 'hieb', heldschuss: 'heldschuss', heilung: 'heilung', aufstieg: 'aufstieg', faehigkeit: 'kraft', pfeile: 'pfeile', meteor: 'atom', sturm: 'sturm', heldblitz: 'blitz', wurzeln: 'puls', beben: 'atom', rang: 'aufstieg', welteffekt: 'horn', welle: 'horn', geschafft: 'geschafft' };
export function ereignis(e, boss) {
  if (e.was === 'schuss') spiele(e.linie);
  else if (e.was === 'blitz') spiele('blitz');
  else if (e.was === 'strahl') spiele(!e.kurz ? 'strahl' : e.flamme ? 'flamme' : 'summ');
  else if (e.was === 'puls') spiele(e.linie === 'blitz' ? 'glocke' : 'puls');
  else if (e.was === 'tot') spiele(boss ? 'bossTot' : 'tot');
  else if (VON[e.was]) spiele(VON[e.was]);
}

// ---------- Musik: Laute in d-dorisch, in der Welle kommen Trommeln dazu, beim Boss tiefe Hörner ----------
const saiten = new Map();
function saite(midi) { // gezupft, nach Karplus und Strong einmal vorgerechnet
  if (!saiten.has(midi)) {
    const sr = ac.sampleRate, n = Math.round(sr / (440 * 2 ** ((midi - 69) / 12))), l = Math.round(sr * 1.7), b = ac.createBuffer(1, l, sr), d = b.getChannelData(0), ring = new Float32Array(n);
    let v = 0; for (let i = 0; i < n; i++) { v = v * 0.45 + (Math.random() * 2 - 1) * 0.55; ring[i] = v; }
    for (let i = 0; i < l; i++) { const k = i % n, a = ring[k]; ring[k] = (a + ring[(k + 1) % n]) * 0.4985; d[i] = a * (1 - i / l); }
    saiten.set(midi, b);
  }
  return saiten.get(midi);
}
function zupfe(midi, t, laut) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = saite(midi); g.gain.value = laut; s.connect(g); g.connect(musikBus); g.connect(hall); s.start(t); }
function flaeche(midi, t, dauer, laut, grenze) { for (const v of [-4, 4]) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.detune.value = v; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); f.type = 'lowpass'; f.frequency.value = grenze; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + dauer * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dauer); o.connect(f); f.connect(g); g.connect(musikBus); o.start(t); o.stop(t + dauer); } }
function trommel(t, laut, tief) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(tief ? 110 : 190, t); o.frequency.exponentialRampToValueAtTime(tief ? 45 : 95, t + 0.16); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (tief ? 0.4 : 0.18)); o.connect(g); g.connect(musikBus); g.connect(hall); o.start(t); o.stop(t + 0.45); }
const AKKORDE = [[50, 57, 62, 65], [48, 55, 60, 64], [55, 59, 62, 67], [50, 57, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64], [45, 57, 60, 64], [50, 57, 62, 65]];
const MUSTER = [0, 2, 3, 2, 1, 3, 2, 3], WEISE = [74, 0, 0, 77, 76, 0, 74, 0, 72, 0, 0, 74, 76, 0, 0, 0, 74, 0, 71, 0, 67, 0, 71, 0, 74, 0, 0, 0, 0, 0, 69, 72, 77, 0, 0, 76, 74, 0, 72, 0, 76, 0, 0, 74, 72, 0, 67, 0, 69, 0, 72, 0, 76, 0, 74, 72, 74, 0, 0, 0, 0, 0, 0, 0];
let naechste = 0, takt = 0;
/** Jedes Bild aufrufen. lage: 'ruhe' | 'welle' | 'boss' */
export function musik(lage) {
  if (!ac || !einst.musik || ac.state !== 'running') return;
  const achtel = lage === 'ruhe' ? 0.3 : lage === 'welle' ? 0.25 : 0.225;
  if (naechste < ac.currentTime - 0.3) naechste = ac.currentTime + 0.05;
  while (naechste < ac.currentTime + 0.25) {
    const i = takt % 8, a = AKKORDE[Math.floor(takt / 8) % 8], t = naechste;
    zupfe(a[MUSTER[i]] + (i === 0 ? -12 : 0), t, i === 0 ? 0.55 : 0.33);
    const w = WEISE[takt % 64]; if (w && Math.floor(takt / 64) % 2 === 1) zupfe(w, t + 0.01, 0.42);
    if (i === 0) { flaeche(a[0], t, achtel * 8.4, 0.045, lage === 'boss' ? 700 : 420); flaeche(a[1], t, achtel * 8.4, 0.03, 500); }
    if (lage !== 'ruhe') { if (i === 0 || i === 3 || i === 6) trommel(t, 0.65, true); else if (i % 2 === 0 || Math.random() < 0.3) trommel(t, 0.2); if (lage === 'boss' && i % 2 === 0) flaeche(a[0] - 12, t, achtel * 1.6, 0.13, 380); }
    naechste += achtel; takt++;
  }
}
