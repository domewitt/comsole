#!/usr/bin/env node
// Komponiert die Hintergrundmusik für Hildes Planschrank mit ElevenLabs Music: ein Stück je Liga (Kapitel 1–10).
// Hinterhof-Liga ist eine leise, warme Werkstatt-Melodie; bis zum Weltfinale wird daraus Liga für Liga ein volles,
// strahlendes Thema – aber immer melodisch (eine singbare Hauptmelodie, wechselnde Akkorde, Gegenstimmen) statt eines
// stehenden Ostinatos, und immer so, dass Hildes Stimme klar darüber liegt. Jede Liga lehnt sich an die vorige an
// (conditioningRef): gleiche Tonart, gleiche Melodie, nur mehr Instrumente und mehr Glanz.
//
// Spielfassungen als Opus nach musik/planschrank/ligaNN.opus, Rohfassungen (MP3) nach musik/neu/ (von Git ignoriert),
// Song-IDs nach werkzeug/musik/planschrank.json. Das Spiel lässt jedes Stück endlos laufen (weiche Überblendung).
//
// Aufruf (im Projektordner):
//   node werkzeug/musik/planschrank.mjs                  zeigt nur den Plan (kostet nichts)
//   node werkzeug/musik/planschrank.mjs --los            komponiert, was fehlt
//   node werkzeug/musik/planschrank.mjs --los --nur 4    nur Liga 4 (mit --neu auch neu)
//
// SDK und Schlüssel wie beim Vertonen: werkzeug/stimme (npm install), ELEVENLABS_API_KEY in .env.local.
// Kosten: ElevenLabs rechnet nach Länge ab (2026-11-26 gemessen: siehe musik/QUELLEN.md).
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
const ENV = join(WURZEL, '.env.local');
if (!process.env.ELEVENLABS_API_KEY && existsSync(ENV)) process.loadEnvFile(ENV);
const MODELL = process.env.MUSIK_MODELL || 'music_v2_5';
const BUCH = join(HIER, 'planschrank.json');
const arg = (n) => process.argv.includes(n);
const wert = (n) => (arg(n) ? process.argv[process.argv.indexOf(n) + 1] : null);

// Länge je Stück (zwei Hälften: Melodie A, Melodie B – damit die Schleife nicht auf einer Stelle tritt)
const HAELFTE = 24000;
const GRUND = [
  'instrumental underscore for a warm storyteller narrating over hand-drawn technical drawings in a workshop',
  'D major home key', 'one memorable, singable main melody carried by a lead instrument',
  'the chords keep moving (I–vi–IV–V and variations), countermelodies answer the main melody',
  'leaves space in the mid frequencies for a speaking voice', 'loopable, no ending',
];
const OHNE = ['vocals', 'singing', 'choir', 'spoken words', 'fade out', 'silence', 'ending', 'outro', 'lo-fi', 'repetitive ostinato', 'one-chord drone', 'monotonous'];
// [BPM, LUFS, Liga, Beschreibung] – die Lautheit steigt mit, bleibt aber unter der Stimme (-17)
const LIGEN = [
  [76, -24, 'Hinterhof-Liga', 'intimate and tender, the melody on felt piano, a nylon guitar answers, soft warm strings underneath, no drums, garage door open on a summer evening'],
  [80, -23.5, 'Kreisliga', 'warm and hopeful, the melody on clarinet over piano and guitar, light brushed percussion, a walking pizzicato bass'],
  [84, -23, 'Bezirksmeisterschaft', 'curious and adventurous, the melody on oboe and glockenspiel, piano arpeggios, soft drums with a gentle groove'],
  [88, -22.5, 'Sägewerk-Pokal', 'rustic and lively, the melody on fiddle and acoustic guitar, warm cello countermelody, folk percussion, a bit of grit'],
  [92, -22, 'Landesmeisterschaft', 'proud and bright, the melody on French horn, string section swelling, steady drums, first sense of a big stage'],
  [96, -21.5, 'Bundesliga', 'confident and driving, the melody on strings in octaves, brass answers, full drum kit with toms, energetic but melodic'],
  [100, -21, 'Hausbot-Hölle', 'dramatic and theatrical, the melody in minor colour on low strings and trombones, then turning back to major, timpani, a dash of danger'],
  [112, -20, 'Europatour', 'big and driving, soaring violins carry the melody, brass answering every phrase, full drum kit with orchestral percussion, building energy all the way through'],
  [124, -19.5, 'WM-Qualifikation', 'epic and intense action, horns blast the melody over racing strings, huge taiko and snare drums, rising tension in every bar, powerful and urgent'],
  [134, -19, 'Weltfinale', 'massive triumphant cinematic anthem at full power, the whole orchestra plays the main melody with brass fanfares, big hybrid drums and electric guitars doubling the low strings, goosebumps, maximum energy, still leaving room for a voice'],
];

const buch = existsSync(BUCH) ? JSON.parse(readFileSync(BUCH, 'utf8')) : {};
const nur = wert('--nur') !== null ? Number(wert('--nur')) : null;
const nn = (k) => String(k).padStart(2, '0');
const ziel = (k) => join(WURZEL, 'musik', 'planschrank', `liga${nn(k)}.opus`);
const roh = (k) => join(WURZEL, 'musik', 'neu', `planschrank_liga${nn(k)}.mp3`);
const schluessel = (k) => `liga${nn(k)}`;

function plan(k, vorher) {
  const [bpm, , , was] = LIGEN[k - 1];
  const stil = [...GRUND, `${bpm} BPM`, `intensity ${k} of 10`, was];
  const ref = vorher?.songId ? { conditioningRef: { songId: vorher.songId, range: vorher.range }, conditionStrength: k >= 8 ? 'low' : 'medium' } : {};
  return [
    { text: '[Main melody]', durationMs: HAELFTE, positiveStyles: [...stil, 'starts directly with the melody at this intensity'], negativeStyles: [...OHNE, 'long intro'], ...ref },
    { text: '[Second melody, answering the first, leading back to the start]', durationMs: HAELFTE, positiveStyles: [...stil, 'new melodic phrase, different chords, same energy'], negativeStyles: [...OHNE, 'breakdown'], contextAdherence: 'high' },
  ];
}

if (!arg('--los')) {
  LIGEN.forEach(([bpm, lufs, name, was], i) => console.log(`Liga ${String(i + 1).padStart(2)}  ${name.padEnd(21)} ${bpm} BPM  ${lufs} LUFS  ${existsSync(ziel(i + 1)) ? 'da   ' : 'fehlt'}  ${was.slice(0, 60)}`));
  console.log(`\nJe Stück ${(2 * HAELFTE) / 1000} s. Mit --los wird komponiert.`);
  process.exit(0);
}

const { ElevenLabsClient } = createRequire(join(WURZEL, 'werkzeug', 'stimme', 'package.json'))('@elevenlabs/elevenlabs-js');
const client = new ElevenLabsClient({ maxRetries: 0, timeoutInSeconds: 900 });
mkdirSync(join(WURZEL, 'musik', 'planschrank'), { recursive: true });
mkdirSync(join(WURZEL, 'musik', 'neu'), { recursive: true });

let vorher = null;
for (let k = 1; k <= 10; k++) {
  const neu = arg('--neu') && (nur === null || nur === k);
  const s = schluessel(k);
  if (buch[s] && existsSync(roh(k)) && !neu) { vorher = buch[s]; }
  else if (nur !== null && nur !== k) { vorher = buch[s] ?? vorher; continue; }
  else {
    const t0 = Date.now();
    process.stdout.write(`Liga ${k}: komponiere${vorher ? ' (angelehnt an die vorige)' : ''} … `);
    const { data, rawResponse } = await client.music.compose({ compositionPlan: { chunks: plan(k, vorher) }, modelId: MODELL, storeForInpainting: true, outputFormat: 'mp3_48000_192' }).withRawResponse();
    const teile = [];
    for await (const x of data) teile.push(Buffer.from(x));
    writeFileSync(roh(k), Buffer.concat(teile));
    const songId = rawResponse.headers.get('song-id') ?? rawResponse.headers.get('x-song-id');
    buch[s] = { songId, liga: LIGEN[k - 1][2], bpm: LIGEN[k - 1][0], range: { startMs: 10000, endMs: 40000 }, modell: MODELL };
    writeFileSync(BUCH, JSON.stringify(buch, null, 2) + '\n');
    console.log(`fertig in ${Math.round((Date.now() - t0) / 1000)} s${songId ? '' : ' (ohne Song-ID – nächste Liga nicht angelehnt)'}`);
    vorher = songId ? buch[s] : null;
  }
  if (!existsSync(ziel(k)) || neu) {
    const lufs = LIGEN[k - 1][1];
    const mess = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', roh(k), '-af', 'ebur128', '-f', 'null', '-']).stderr.toString();
    const ist = parseFloat(/Summary:[\s\S]*?I:\s+(-?[\d.]+) LUFS/.exec(mess)?.[1]);
    const pegel = Number.isFinite(ist) ? `volume=${(lufs - ist).toFixed(1)}dB,alimiter=limit=0.9:level=false` : 'anull';
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', roh(k), '-ac', '2', '-ar', '48000', '-af', pegel, '-c:a', 'libopus', '-b:a', '80k', '-fflags', '+bitexact', '-flags:a', '+bitexact', ziel(k)]);
  }
  if (nur !== null && nur === k) break;
}
console.log('\nFertig. Musik: musik/planschrank/liga01–10.opus');
