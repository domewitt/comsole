#!/usr/bin/env node
// Vermisst die komponierten Stücke (siehe komponiere.mjs): echtes Tempo, Taktraster, Schleifenpunkte, Einsatz des
// Finishers und Lautstärke. Gibt die Zeilen für MUSIK_ARTEN in src/sound.js aus und schreibt werkzeug/musik/vermessen.json.
//
// Aufruf: node werkzeug/musik/vermesse.mjs [--art techno]
//
// Tempo und Raster: aus der Einsatzkurve (Pegelanstiege, getrennt für Bass und Höhen) – erst grob per
// Autokorrelation, dann fein per Kammfilter (Tempo und Phase zusammen). Das bestellte Tempo hält das Modell oft nicht:
// Angelehnte Stufen übernehmen weitgehend das Tempo der vorigen. Die Schleife beginnt
// am Rasterpunkt, der dem Ende des Anlaufs am nächsten liegt, und ist genau 32 Takte lang. Beim Finisher beginnt sie am
// Ausbruch und ist 16 Takte lang.
// Lautstärke: ffmpeg ebur128 über die Schleife; laut bringt die Stufen auf etwa -11,3 LUFS, den Finisher auf -10.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RICHTUNGEN } from './stuecke.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
const buch = JSON.parse(readFileSync(join(HIER, 'erzeugt.json'), 'utf8'));
const SR = 11025, HOP = 128, FPS = SR / HOP;
const wahl = process.argv.includes('--art') ? process.argv[process.argv.indexOf('--art') + 1] : null;

function lade(datei) {
  const roh = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', datei, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(roh.buffer, roh.byteOffset, roh.length / 4);
}

// Einsatzkurve: halbwellen-gleichgerichtete Zunahme der Log-Energie in zwei Bändern, je Band normiert
function einsatzKurve(x) {
  const n = Math.floor(x.length / HOP), tief = new Float32Array(n), hoch = new Float32Array(n);
  let lp = 0, lp2 = 0;
  const a = 1 - Math.exp(-2 * Math.PI * 150 / SR), b = 1 - Math.exp(-2 * Math.PI * 3000 / SR);
  for (let f = 0; f < n; f++) {
    let et = 0, eh = 0;
    for (let i = f * HOP; i < (f + 1) * HOP; i++) {
      lp += a * (x[i] - lp); lp2 += b * (x[i] - lp2);
      et += lp * lp; const h = x[i] - lp2; eh += h * h;
    }
    tief[f] = Math.log(1e-9 + et); hoch[f] = Math.log(1e-9 + eh);
  }
  const env = new Float32Array(n);
  for (const band of [tief, hoch]) {
    const d = new Float32Array(n);
    let s = 0;
    for (let f = 1; f < n; f++) { d[f] = Math.max(0, band[f] - band[f - 1]); s += d[f]; }
    const m = s / n || 1;
    for (let f = 0; f < n; f++) env[f] += d[f] / m;
  }
  return env;
}

// Wert der Kurve an einer Zeit (Sekunden), linear interpoliert, mit kleinem Fenster
const an = (env, t) => { const p = t * FPS, i = Math.floor(p), r = p - i; return i + 1 < env.length && i >= 0 ? env[i] * (1 - r) + env[i + 1] * r : 0; };

// Kammfilter: Summe der Kurve auf dem Raster phase + k·schlag im Bereich [von, bis]
function kamm(env, bpm, phase, von, bis) {
  const s = 60 / bpm;
  let sum = 0, k0 = Math.ceil((von - phase) / s);
  for (let t = phase + k0 * s; t < bis; t += s) sum += Math.max(an(env, t - 0.006), an(env, t), an(env, t + 0.006));
  return sum;
}

// Grobes Tempo per Autokorrelation (70–220 BPM, je mit 1–4 Schlägen Abstand). Gewählt wird die stärkste Spitze –
// außer eine fast gleich starke (≥ 97 %) liegt näher am bestellten Tempo. Über 180 BPM gilt das halbe Tempo (Metal
// spielt die heftigen Stufen in doppelter Zeit auf demselben Grundschlag).
function grobTempo(env, bestellt, von, bis) {
  const i0 = Math.floor(von * FPS), i1 = Math.min(env.length, Math.floor(bis * FPS)), n = i1 - i0;
  const e = new Float32Array(n);
  let m = 0;
  for (let k = 0; k < n; k++) m += env[i0 + k];
  m /= n;
  for (let k = 0; k < n; k++) e[k] = env[i0 + k] - m;
  const res = [];
  for (let bpm = 70; bpm <= 220; bpm += 0.5) {
    const lag = (60 / bpm) * FPS;
    let s = 0;
    for (let mult = 1; mult <= 4; mult++) {
      const L = lag * mult, j = Math.floor(L), fr = L - j;
      for (let k = 0; k + j + 1 < n; k++) s += e[k] * (e[k + j] * (1 - fr) + e[k + j + 1] * fr);
    }
    res.push([bpm, s]);
  }
  res.sort((p, q) => q[1] - p[1]);
  const spitzen = [];
  for (const r of res) { if (spitzen.every((t) => Math.abs(t[0] - r[0]) > 3)) spitzen.push(r); if (spitzen.length === 5) break; }
  let wahl = spitzen[0];
  for (const s of spitzen) if (s[1] >= 0.97 * spitzen[0][1] && Math.abs(s[0] - bestellt) < Math.abs(wahl[0] - bestellt)) wahl = s;
  return wahl[0] > 180 ? wahl[0] / 2 : wahl[0];
}

function tempo(env, bestellt, von, bis) {
  const mitte = grobTempo(env, bestellt, von, bis);
  let best = { wert: -1 };
  // Grob: Tempo ±1,5 % um die Autokorrelation in 0,02er-Schritten, Phase in 1/48 Schlag
  for (let bpm = mitte * 0.985; bpm <= mitte * 1.015; bpm += 0.02) {
    const s = 60 / bpm;
    for (let j = 0; j < 48; j++) {
      const w = kamm(env, bpm, (j / 48) * s, von, bis);
      if (w > best.wert) best = { wert: w, bpm, phase: (j / 48) * s };
    }
  }
  // Fein: ±0,06 BPM in 0,002er-Schritten, Phase ±10 ms in 1-ms-Schritten
  let fein = best;
  for (let bpm = best.bpm - 0.06; bpm <= best.bpm + 0.06; bpm += 0.002) {
    for (let dp = -0.01; dp <= 0.01; dp += 0.001) {
      const w = kamm(env, bpm, best.phase + dp, von, bis);
      if (w > fein.wert) fein = { wert: w, bpm, phase: best.phase + dp };
    }
  }
  // Schärfe: wie deutlich das Raster gegenüber einem um einen halben Schlag verschobenen ist
  const daneben = kamm(env, fein.bpm, fein.phase + 30 / fein.bpm, von, bis);
  return { ...fein, schaerfe: fein.wert / (daneben || 1) };
}

function lufsWert(datei, von, bis) {
  const r = (() => { try { return execFileSync('sh', ['-c', `ffmpeg -nostats -ss ${von} -to ${bis} -i "${datei}" -filter_complex ebur128 -f null - 2>&1`], { encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { return e.stdout ?? ''; } })();
  const m = [...r.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return m ? Number(m[1]) : NaN;
}

const r3 = (v) => Math.round(v * 1000) / 1000;
const ergebnis = {};
for (const [a, R] of Object.entries(RICHTUNGEN)) {
  if (wahl && wahl !== a) continue;
  ergebnis[a] = {};
  const zeilen = [];
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0]) {
    const n = k === 0 ? 'finisher' : `stufe${String(k).padStart(2, '0')}`, e = buch[a]?.[n];
    const datei = join(WURZEL, 'musik', R.ordner, `${n}.opus`);
    if (!e || !existsSync(datei)) { console.log(`${a} ${n}: fehlt`); continue; }
    const x = lade(datei), dauer = x.length / SR, env = einsatzKurve(x);
    const anlauf = e.plan[0] / 1000;
    const takte = k === 0 ? 16 : 32;
    const t = tempo(env, e.bpm, anlauf, dauer - 0.5);
    const schlag = 60 / t.bpm, taktS = 4 * schlag;
    // Rasterpunkt am nächsten zum Ende des Anlaufs (= Anfang der Schleife bzw. Ausbruch)
    let von = t.phase + Math.round((anlauf - t.phase) / schlag) * schlag;
    let bis = von + takte * taktS;
    // Passt die volle Länge nicht (das Stück ist langsamer als bestellt), so viele Takte wie gehen – in Vierergruppen
    if (bis > dauer - 0.05) { const weniger = Math.floor((dauer - 0.05 - von) / taktS / 4) * 4; bis = von + weniger * taktS; }
    const laengeTakte = Math.round((bis - von) / taktS);
    const L = k === 0 ? lufsWert(datei, von, Math.min(bis, von + 13)) : lufsWert(datei, von, bis);
    const laut = 0.9 * Math.pow(10, ((k === 0 ? -10 : -11.3) - L) / 20);
    const m = { datei: `musik/${R.ordner}/${n}.opus`, bpm: r3(t.bpm), bestellt: e.bpm, von: r3(von), bis: r3(bis), takte: laengeTakte, dauer: r3(dauer), lufs: L, laut: Math.round(laut * 100) / 100, schaerfe: Math.round(t.schaerfe * 100) / 100 };
    ergebnis[a][n] = m;
    console.log(`${a} ${n}: ${m.bpm} BPM (bestellt ${e.bpm}), Schleife ${m.von}–${m.bis} s = ${laengeTakte} Takte, ${L} LUFS → laut ${m.laut}, Raster-Schärfe ${m.schaerfe}`);
    if (k === 0) zeilen.push(`    finisher: { datei: '${m.datei}', bpm: ${m.bpm}, von: ${m.von}, bis: ${m.bis}, laut: ${m.laut} } },`);
    else zeilen.push(`['${n}.opus', ${m.bpm}, ${k}, { von: ${m.von}, bis: ${m.bis}, laut: ${m.laut} }]`);
  }
  console.log(`\n${a} für sound.js:\n${zeilen.join(',\n')}\n`);
}
writeFileSync(join(HIER, 'vermessen.json'), JSON.stringify(ergebnis, null, 2) + '\n');
