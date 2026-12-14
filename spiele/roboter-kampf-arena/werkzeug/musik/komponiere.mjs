#!/usr/bin/env node
// Komponiert die Kampfmusik mit ElevenLabs Music: je Richtung (Techno, Metal) zehn Stufen von ruhig bis Vollgas und
// ein Finisher-Stück. Die Rohfassungen (MP3) landen in musik/neu/ (von Git ignoriert), die Spielfassungen als Opus in
// musik/<richtung>/. Was schon da ist, wird übersprungen.
//
// Aufruf (im Projektordner):
//   node werkzeug/musik/komponiere.mjs                    zeigt nur den Plan (kostet nichts)
//   node werkzeug/musik/komponiere.mjs --los              komponiert alles, was fehlt
//   node werkzeug/musik/komponiere.mjs --los --art metal  nur eine Richtung
//   node werkzeug/musik/komponiere.mjs --los --nur 3      nur Stufe 3 (0 = Finisher) – mit --neu auch neu
//
// Damit ein Krit wie Aufdrehen klingt und nicht wie ein neues Lied, lehnt sich jede Stufe an die vorige an
// (conditioningRef auf deren Song-ID): gleiche Tonart, gleiches Motiv, nur härter und etwas schneller. Der Finisher
// lehnt sich an Stufe 10 an. Die Song-IDs stehen in werkzeug/musik/erzeugt.json.
//
// Aufbau jedes Stücks: 1 Takt Anlauf, 32 Takte Schleife, 2 Takte Überhang (damit die Schleife nicht im Ausklang
// endet). Der Finisher: 8 Takte Aufbau, dann der Ausbruch über 16 Takte. Tempo, Schleifenpunkte, Einsatz und
// Lautstärke misst danach werkzeug/musik/vermesse.mjs.
//
// SDK und Schlüssel wie beim Vertonen: werkzeug/stimme (npm install), ELEVENLABS_API_KEY in .env.local.
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { RICHTUNGEN } from './stuecke.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
const ENV = join(WURZEL, '.env.local');
if (!process.env.ELEVENLABS_API_KEY && existsSync(ENV)) process.loadEnvFile(ENV);
const ROH = join(WURZEL, 'musik', 'neu');
const BUCH = join(HIER, 'erzeugt.json');
const MODELL = process.env.MUSIK_MODELL || 'music_v2_5';

const arg = (n) => process.argv.includes(n);
const wert = (n) => (arg(n) ? process.argv[process.argv.indexOf(n) + 1] : null);


const takt = (bpm) => (60 / bpm) * 4 * 1000; // ms
const OHNE = ['vocals', 'singing', 'spoken words', 'fade out', 'silence', 'ending', 'outro', 'lo-fi'];

// Kompositionsplan einer Stufe (k = 1…10) oder des Finishers (k = 0)
function plan(R, k, vorher) {
  const ref = vorher ? { conditioningRef: { songId: vorher.songId, range: vorher.range }, conditionStrength: 'medium' } : {};
  if (k === 0) {
    const { bpm, aufbau, ausbruch } = R.finisher, T = takt(bpm);
    return { bpm, chunks: [
      { text: '[Build-up]', durationMs: Math.round(8 * T), positiveStyles: [...R.stil, `${bpm} BPM`, R.tonart, aufbau], negativeStyles: OHNE, ...ref },
      { text: '[Drop]', durationMs: Math.round(16 * T), positiveStyles: [...R.stil, `${bpm} BPM`, R.tonart, ausbruch, 'full power from the first beat'], negativeStyles: OHNE, contextAdherence: 'medium' },
    ] };
  }
  const [bpm, was] = R.stufen[k - 1], T = takt(bpm);
  const stil = [...R.stil, `${bpm} BPM`, R.tonart, `intensity ${k} of 10`, was];
  return { bpm, chunks: [
    { text: '[Lead-in]', durationMs: Math.round(Math.ceil(3000 / T) * T), positiveStyles: [...stil, 'drums start immediately on the downbeat'], negativeStyles: [...OHNE, 'intro'], ...ref },
    { text: '[Main groove]', durationMs: Math.round(32 * T), positiveStyles: [...stil, 'constant energy, loopable, no breakdown'], negativeStyles: [...OHNE, 'breakdown', 'intro'], contextAdherence: 'high' },
    { text: '[Main groove continues]', durationMs: Math.round(Math.max(2, Math.ceil(3000 / T)) * T), positiveStyles: stil, negativeStyles: [...OHNE, 'breakdown'], contextAdherence: 'high' },
  ] };
}

const name = (R, k) => (k === 0 ? `finisher` : `stufe${String(k).padStart(2, '0')}`);

// ---------- Ablauf ----------
const buch = existsSync(BUCH) ? JSON.parse(readFileSync(BUCH, 'utf8')) : {};
const arten = wert('--art') ? [wert('--art')] : Object.keys(RICHTUNGEN);
const nur = wert('--nur') !== null ? Number(wert('--nur')) : null;
const reihe = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];

if (!arg('--los')) {
  for (const a of arten) {
    const R = RICHTUNGEN[a];
    console.log(`\n${a}:`);
    for (const k of reihe) {
      const p = plan(R, k, null), s = p.chunks.reduce((x, c) => x + c.durationMs, 0) / 1000;
      const da = buch[a]?.[name(R, k)] ? 'da' : 'fehlt';
      console.log(`  ${name(R, k).padEnd(9)} ${String(p.bpm).padStart(3)} BPM  ${s.toFixed(1).padStart(6)} s  ${da}`);
    }
  }
  console.log('\nMit --los wird komponiert.');
  process.exit(0);
}

if (!process.env.ELEVENLABS_API_KEY) { console.error('Schlüssel fehlt: ELEVENLABS_API_KEY in .env.local'); process.exit(1); }
const require = createRequire(join(WURZEL, 'werkzeug', 'stimme', 'package.json'));
const { ElevenLabsClient } = await import(require.resolve('@elevenlabs/elevenlabs-js'));
const client = new ElevenLabsClient({ maxRetries: 3, timeoutInSeconds: 600 });
mkdirSync(ROH, { recursive: true });

const speichere = () => writeFileSync(BUCH, JSON.stringify(buch, null, 2) + '\n');

async function komponiere(a) {
  const R = RICHTUNGEN[a];
  buch[a] ??= {};
  let vorher = null;
  for (const k of reihe) {
    const n = name(R, k), eintrag = buch[a][n];
    const roh = join(ROH, `${a}_${n}.mp3`), ziel = join(WURZEL, 'musik', R.ordner, `${n}.opus`);
    const neu = arg('--neu') && (nur === null || nur === k);
    if (eintrag && existsSync(roh) && !neu) {
      vorher = eintrag;
    } else if (nur !== null && nur !== k) {
      vorher = eintrag ?? vorher;
      continue;
    } else {
      // Der Finisher lehnt sich an Stufe 10 an, jede Stufe an die vorige
      const bezug = k === 0 ? buch[a][name(R, 10)] : vorher;
      const p = plan(R, k, bezug);
      const t0 = Date.now();
      process.stdout.write(`${a} ${n}: komponiere (${p.bpm} BPM${bezug ? ', angelehnt' : ''}) … `);
      const { data, rawResponse } = await client.music.compose({ compositionPlan: { chunks: p.chunks }, modelId: MODELL, storeForInpainting: true, outputFormat: 'mp3_48000_192' }).withRawResponse();
      const teile = [];
      for await (const s of data) teile.push(Buffer.from(s));
      writeFileSync(roh, Buffer.concat(teile));
      const songId = rawResponse.headers.get('song-id') ?? rawResponse.headers.get('x-song-id');
      if (!songId) console.log('\n  Keine Song-ID in den Kopfzeilen:', [...rawResponse.headers.keys()].join(', '));
      const dauer = p.chunks.reduce((x, c) => x + c.durationMs, 0);
      // Bezug für die nächste Stufe: die Hauptschleife (ab Takt 2, höchstens 30 s)
      const ab = p.chunks[0].durationMs;
      buch[a][n] = { songId, bpm: p.bpm, plan: p.chunks.map((c) => c.durationMs), range: { startMs: ab, endMs: Math.min(dauer, ab + 30000) }, modell: MODELL };
      speichere();
      console.log(`fertig in ${Math.round((Date.now() - t0) / 1000)} s`);
      vorher = buch[a][n];
      if (!songId && k !== 0) vorher = null;
    }
    // Spielfassung: Opus wie die übrigen Stücke
    if (!existsSync(ziel) || neu) {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', roh, '-ac', '2', '-ar', '48000', '-c:a', 'libopus', '-b:a', '96k', '-fflags', '+bitexact', '-flags:a', '+bitexact', ziel]);
    }
  }
}

// Beide Richtungen gleichzeitig, innerhalb einer Richtung der Reihe nach (jede Stufe braucht die vorige)
const fehler = [];
await Promise.all(arten.map((a) => komponiere(a).catch((e) => fehler.push(`${a}: ${e?.message ?? e}${e?.body ? ' ' + JSON.stringify(e.body) : ''}`))));
if (fehler.length) { console.error('\nFehler:\n' + fehler.join('\n')); process.exit(1); }
console.log('\nAlles komponiert. Jetzt: node werkzeug/musik/vermesse.mjs');
