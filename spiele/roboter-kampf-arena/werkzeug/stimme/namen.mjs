// Vertont die Kampfnamen der Namens-Walze (src/namenWalze.js) für Dome und Knolle: jedes Wort aus Vorsilbe + Kern
// als ganzes Wort (je Sprache Vorsilben × Kerne). Dome ruft es nach dem Kampf am Ende des Prüfblatts aus
// (nach einer energischen Anrede, src/hilde.js NAME_AUSRUF), Knolle in der Story-Kampfansage.
// Schon vertonte Wörter bleiben, nur neue kosten Credits; Clips, die zu keinem Wort mehr gehören, räumt --los weg.
//   node werkzeug/stimme/namen.mjs                  zählt nur (Zeichen, geschätzte Credits)
//   node werkzeug/stimme/namen.mjs --los            vertont, was fehlt
//   node werkzeug/stimme/namen.mjs --pruefe         hört alles lokal mit Whisper ab → stimme/namen/pruefung.json
//   … --nur dome|knolle                             nur eine Stimme
// Ergebnis: stimme/namen/<wer>/<schlüssel>.opus und stimme/namen/<wer>.json (clipSchluessel(Text) → Datei)
import { writeFileSync, readFileSync, mkdirSync, existsSync, unlinkSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { clipSchluessel } from '../../src/erzaehlung.js';
import { WOERTER } from '../../src/namenWalze.js';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ENV = join(WURZEL, '.env.local');
if (!process.env.ELEVENLABS_API_KEY && existsSync(ENV)) process.loadEnvFile(ENV);
const MODELL = process.env.STIMME_MODELL || 'eleven_v4_turbo';
const PYTHON = process.env.STIMME_PYTHON || join(homedir(), '.cache', 'botschmiede-stimme', 'venv', 'bin', 'python');
const arg = (n) => process.argv.includes(n);
const wert = (n) => (arg(n) ? process.argv[process.argv.indexOf(n) + 1] : null);

// Dome erzählt ruhig (wie stimme/hilde, −17 LUFS), Knolle ruft die Namen aus wie ein Hallensprecher (wie der Kommentar, −12 LUFS)
const STIMMEN = {
  dome: { stimme: 'FngP4E63bq5WYl6hjXTd', lufs: -17, ende: '.', einstellung: { stability: 0.5, similarityBoost: 0.8 } },
  knolle: { stimme: 'Awz0EEq0tiWBazamdVlX', lufs: -12, ende: '!', einstellung: undefined },
};

// Alle Texte: { text (so steht er im Spiel), sprech (so geht er an die Stimme), sprache }
const texte = [];
for (const [sprache, [vor, kern]] of Object.entries(WOERTER)) {
  for (const v of vor) for (const k of kern) texte.push({ text: v + k, sprech: v + k, sprache });
}

const PRUEFUNG = join(WURZEL, 'stimme', 'namen', 'pruefung.json');
const lies = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {});
const schreibe = (p, o) => writeFileSync(p, JSON.stringify(o, null, 1) + '\n');
const wer = wert('--nur') ? [wert('--nur')] : Object.keys(STIMMEN);

if (arg('--pruefe')) {
  const pruefung = lies(PRUEFUNG);
  const norm = (t) => t.toLowerCase().replace(/[^\p{L}\d\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const aehnlich = (a, b) => {
    const x = norm(a), y = norm(b);
    let v = Array.from({ length: y.length + 1 }, (_, i) => i);
    for (let i = 1; i <= x.length; i++) {
      const w = [i];
      for (let j = 1; j <= y.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      v = w;
    }
    return 1 - v[y.length] / Math.max(x.length, y.length, 1);
  };
  const tmp = join(tmpdir(), `botschmiede-namen-${process.pid}`);
  mkdirSync(tmp, { recursive: true });
  for (const w of wer) {
    const liste = lies(join(WURZEL, 'stimme', 'namen', `${w}.json`));
    const offen = texte.filter((t) => liste[clipSchluessel(t.text)] && !pruefung[`${w}:${t.text}`]);
    for (let ab = 0; ab < offen.length; ab += 100) {
      const teil = offen.slice(ab, ab + 100);
      const wav = (t) => join(tmp, `${clipSchluessel(t.text)}.wav`);
      for (const t of teil) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(WURZEL, liste[clipSchluessel(t.text)]), '-ar', '16000', '-ac', '1', wav(t)]);
      // Sprache je Datei mitgeben: Whisper rät bei einzelnen Wörtern sonst oft falsch
      execFileSync('nice', ['-n', '10', PYTHON, '-I', '-c', `import sys, mlx_whisper
a = sys.argv[1:]
for w, l in zip(a[0::2], a[1::2]):
    r = mlx_whisper.transcribe(w, path_or_hf_repo='mlx-community/whisper-large-v3-turbo', language=l, condition_on_previous_text=False)
    open(w[:-4] + '.txt', 'w').write(r['text'].strip())`, ...teil.flatMap((t) => [wav(t), t.sprache])], { stdio: 'ignore' });
      for (const t of teil) {
        const p = wav(t).replace(/\.wav$/, '.txt'), gehoert = existsSync(p) ? readFileSync(p, 'utf8') : '';
        pruefung[`${w}:${t.text}`] = { gehoert, score: +aehnlich(t.sprech, gehoert).toFixed(3) };
      }
      schreibe(PRUEFUNG, pruefung);
      console.log(`${w}: abgehört ${Math.min(ab + 100, offen.length)}/${offen.length}`);
    }
  }
  rmSync(tmp, { recursive: true, force: true });
  const schlecht = Object.entries(pruefung).filter(([, p]) => p.score < 0.8).sort((a, b) => a[1].score - b[1].score);
  console.log(`\n${schlecht.length} unsicher (unter 0,8):`);
  for (const [k, p] of schlecht) console.log(`  ${k}  ${p.score}  → „${p.gehoert}“`);
  process.exit(0);
}

const el = new ElevenLabsClient({ maxRetries: 3 });
const frei = async () => { const u = await el.user.subscription.get(); return u.characterLimit - u.characterCount; };
const auftraege = [];
for (const w of wer) {
  const liste = lies(join(WURZEL, 'stimme', 'namen', `${w}.json`));
  const neu = new Set((wert('--neu') || '').split(',').filter(Boolean));
  for (const t of texte) {
    const k = clipSchluessel(t.text);
    if (neu.has(t.text) || !liste[k] || !existsSync(join(WURZEL, liste[k]))) auftraege.push({ w, ...t, k });
  }
}
const zeichen = auftraege.reduce((s, a) => s + a.sprech.length + 1, 0);
console.log(`${texte.length} Texte je Stimme, zu vertonen: ${auftraege.length} mit ${zeichen} Zeichen (${MODELL}, etwa ${Math.ceil(zeichen * 0.5)} Credits laut Tarif, real bisher eher ein Drittel davon). Frei: ${await frei()}.`);
if (!arg('--los')) { console.log('Nur gezählt. Zum Vertonen: --los'); process.exit(0); }

const listen = Object.fromEntries(wer.map((w) => [w, lies(join(WURZEL, 'stimme', 'namen', `${w}.json`))]));
let fertig = 0, fehler = 0, abbruch = false;
async function eins(a) {
  const s = STIMMEN[a.w];
  const audio = await el.textToSpeech.convert(s.stimme, {
    text: a.sprech + s.ende, modelId: MODELL, languageCode: a.sprache, outputFormat: 'mp3_44100_128',
    ...(s.einstellung ? { voiceSettings: s.einstellung } : {}),
  });
  const mp3 = Buffer.from(await new Response(audio).arrayBuffer());
  const datei = `stimme/namen/${a.w}/${a.k}.opus`;
  mkdirSync(join(WURZEL, 'stimme', 'namen', a.w), { recursive: true });
  // Ränder sehr knapp abschneiden: der Name folgt im Spiel dicht auf die Ansage
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'pipe:0', '-ac', '1', '-ar', '48000',
    '-af', `silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.04,loudnorm=I=${s.lufs}:TP=-1`,
    '-c:a', 'libopus', '-b:a', '32k', '-fflags', '+bitexact', '-flags:a', '+bitexact', join(WURZEL, datei)], { input: mp3 });
  listen[a.w][a.k] = datei;
}
const warte = [...auftraege];
await Promise.all([0, 1, 2].map(async () => {
  while (warte.length && !abbruch) {
    const a = warte.shift();
    try {
      await eins(a);
      fertig++;
      if (fertig % 50 === 0) { for (const w of wer) schreibe(join(WURZEL, 'stimme', 'namen', `${w}.json`), listen[w]); console.log(`[${fertig}/${auftraege.length}] ${a.w}: ${a.text}`); }
    } catch (e) {
      fehler++;
      console.error(`FEHLER ${a.w} „${a.text}“: ${e.statusCode || ''} ${e.message?.slice(0, 200)}`);
      if (e.statusCode === 401 || e.statusCode === 402 || /quota|credits/i.test(e.message || '') || fehler > 10) abbruch = true;
    }
  }
}));
for (const w of wer) {
  schreibe(join(WURZEL, 'stimme', 'namen', `${w}.json`), listen[w]);
  // Aufräumen: Clips, die zu keinem Text der Walze mehr gehören
  const gueltig = new Set(texte.map((t) => clipSchluessel(t.text)));
  for (const k of Object.keys(listen[w])) if (!gueltig.has(k)) { const p = join(WURZEL, listen[w][k]); if (existsSync(p)) unlinkSync(p); delete listen[w][k]; }
  schreibe(join(WURZEL, 'stimme', 'namen', `${w}.json`), listen[w]);
  const ordner = join(WURZEL, 'stimme', 'namen', w);
  if (existsSync(ordner)) for (const f of readdirSync(ordner)) if (!Object.values(listen[w]).includes(`stimme/namen/${w}/${f}`)) unlinkSync(join(ordner, f));
}
console.log(`Fertig: ${fertig} vertont${fehler ? `, ${fehler} Fehler` : ''}${abbruch ? ' – ABGEBROCHEN' : ''}. Frei laut Konto (bucht verzögert): ${await frei()}.`);
