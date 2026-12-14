#!/usr/bin/env node
// Entwirft eine neue Stimme in ElevenLabs per Beschreibung (Voice Design) und legt die Vorschauen zum Anhören ab.
//
// Aufruf (im Projektordner):
//   node werkzeug/stimme/entwerfe.mjs ORDNER                 drei Vorschauen nach ORDNER (Vorschau-1.mp3 …)
//   node werkzeug/stimme/entwerfe.mjs ORDNER --speichern 2 --name Sebastian
//                                                            speichert Vorschau 2 des letzten Entwurfs (ORDNER/entwurf.json)
//                                                            als Stimme im Konto, ohne neu zu entwerfen
// Die Beschreibung steht unten (BESCHREIBUNG, oder STIMME_BESCHREIBUNG / STIMME_TEXT als Umgebungsvariable); die gespeicherte Stimmen-ID kommt danach in vertone.mjs (REGIE).
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ENV = join(WURZEL, '.env.local');
if (!process.env.ELEVENLABS_API_KEY && existsSync(ENV)) process.loadEnvFile(ENV);
if (!process.env.ELEVENLABS_API_KEY) { console.error('Schlüssel fehlt: ELEVENLABS_API_KEY in .env.local'); process.exit(1); }

const ordner = process.argv[2];
if (!ordner || ordner.startsWith('--')) { console.error('Ordner fehlt: node werkzeug/stimme/entwerfe.mjs ORDNER'); process.exit(1); }
const opt = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null);

// Sebastian: der Psychologe am Mikro – mal sanft wie in der Therapiestunde, mal komplett außer sich
const BESCHREIBUNG = process.env.STIMME_BESCHREIBUNG || 'A German man in his early forties, a psychologist working as a sports commentator. '
  + 'Native German speaker with a standard German accent. Warm, soft, slightly breathy baritone with a calm, analytical, '
  + 'therapist-like delivery when relaxed, but highly unpredictable: he can suddenly explode into loud, raw, unhinged shouting '
  + 'and then drop back to a near whisper. Very expressive and dynamic, clear studio-quality recording.';
const TEXT = process.env.STIMME_TEXT || 'Interessant. Sehr interessant. Siehst du, wie ruhig der rote Bot wartet? Das ist Verdrängung, ganz klassisch. '
  + 'Er will es nicht wahrhaben. … UND JETZT? JETZT IST ER WEG! ICH HAB ES GEWUSST! … Entschuldigung. Atmen. '
  + 'Wir atmen gemeinsam. Ein. Und aus. Alles gut. Wirklich.';

const elevenlabs = new ElevenLabsClient({ maxRetries: 3 });
const nr = opt('--speichern');
if (nr) {
  const ids = JSON.parse(readFileSync(join(ordner, 'entwurf.json'), 'utf8'));
  const id = ids[Number(nr) - 1];
  if (!id) { console.error(`Vorschau ${nr} gibt es nicht`); process.exit(1); }
  const v = await elevenlabs.textToVoice.create({ voiceName: opt('--name') || 'Sebastian', voiceDescription: BESCHREIBUNG, generatedVoiceId: id });
  console.log(`Gespeichert: ${v.voiceId}  ${v.name}`);
  process.exit(0);
}
const { previews } = await elevenlabs.textToVoice.design({
  voiceDescription: BESCHREIBUNG, text: TEXT, modelId: 'eleven_ttv_v3', outputFormat: 'mp3_44100_128', guidanceScale: 5,
  ...(opt('--seed') ? { seed: Number(opt('--seed')) } : {}),
});
mkdirSync(ordner, { recursive: true });
previews.forEach((p, i) => {
  writeFileSync(join(ordner, `Vorschau-${i + 1}.mp3`), Buffer.from(p.audioBase64, 'base64'));
  console.log(`Vorschau ${i + 1}: ${join(ordner, `Vorschau-${i + 1}.mp3`)}  (${p.generatedVoiceId})`);
});

writeFileSync(join(ordner, 'entwurf.json'), JSON.stringify(previews.map((p) => p.generatedVoiceId)));
console.log('Speichern: --speichern NR --name Sebastian');
