#!/usr/bin/env node
// Vertont den Kommentar-Baukasten mit ElevenLabs – Knolle (A) und Staubi (B), Modell eleven_v4_turbo (halber Preis).
// Gegenstück zu vertone-lokal.mjs (Chatterbox). Standard ist die kleine Auswahl kommentar/auswahl-24k.
//
// Aufruf (im Projektordner):
//   node werkzeug/stimme/vertone-elevenlabs.mjs                 zählt nur: was fehlt, was es kostet, was frei ist
//   node werkzeug/stimme/vertone-elevenlabs.mjs --los           vertont alles, was fehlt (bricht ab, wenn die Credits nicht reichen)
//   … --los --max 10          nur 10 Clips, verteilt über alle Dateien (zum Probehören)
//   … --los --suche Schrott   nur Clips, in denen das Wort vorkommt
//   … --los --neu ID,ID       diese Clips neu (z. B. nach dem Abhören)
//   … --pruefe                hört alle Clips lokal mit Whisper ab (kostet nichts) → stimme/elevenlabs/pruefung.json
//   … --ordner kommentar      alle Texte statt der Auswahl (kostet rund 46.000 Credits)
//
// Ergebnis: stimme/elevenlabs/knolle/*.opus und …/staubi/*.opus, eigene Liste stimme/elevenlabs/liste.json, und
// stimme/baukasten.json (die liest das Spiel) zeigt danach auf diese Clips. Die alten Chatterbox-Clips sind gelöscht
// (Größe); wer sie zurück will, holt sie aus der Git-Geschichte oder vertont neu mit vertone-lokal.mjs.
// Schlüssel: ELEVENLABS_API_KEY in .env.local. Stimmen: gespeichert im Konto (entworfen mit entwerfe.mjs).
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir, tmpdir } from 'node:os';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { clipId, PROZENTE, FARBEN } from '../../src/saetze.js';
import { istVorlage, fuelle } from '../../src/regie.js';
import { alleDaten } from '../kommentar/umwandeln.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
const ENV = join(WURZEL, '.env.local');
if (!process.env.ELEVENLABS_API_KEY && existsSync(ENV)) process.loadEnvFile(ENV);
const ZIEL = join(WURZEL, 'stimme', 'elevenlabs');
const LISTE = join(ZIEL, 'liste.json');
const PRUEFUNG = join(ZIEL, 'pruefung.json');
const SPIEL = join(WURZEL, 'stimme', 'baukasten.json');
const MODELL = process.env.STIMME_MODELL || 'eleven_v4_turbo';
const FAKTOR = { eleven_v4_turbo: 0.5, eleven_v3_conversational: 0.5, eleven_flash_v2_5: 0.5 }[MODELL] ?? 1;
const SPRECHER = {
  A: { name: 'Knolle', ordner: 'knolle', stimme: process.env.STIMME_KNOLLE || 'Awz0EEq0tiWBazamdVlX' },
  B: { name: 'Staubi', ordner: 'staubi', stimme: process.env.STIMME_STAUBI || 'OZ50MVViyI0yCNHaJsBe' },
};
const PYTHON = process.env.STIMME_PYTHON || join(homedir(), '.cache', 'botschmiede-stimme', 'venv', 'bin', 'python');

const arg = (n) => process.argv.includes(n);
const wert = (n) => (arg(n) ? process.argv[process.argv.indexOf(n) + 1] : null);
const ordner = resolve(WURZEL, wert('--ordner') || 'kommentar/auswahl-24k');

// Was an die Stimme geht: Zahlen als Wort, lang gezogene Buchstaben gekürzt; Gebrüll und Lachen als v4-Regieanweisung.
// Untertitel und Clip-Schlüssel bleiben beim geschriebenen Text.
const EINER = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
  'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const zahlwort = (n) => {
  if (n < 20) return EINER[n];
  if (n < 100) return (n % 10 ? (n % 10 === 1 ? 'ein' : EINER[n % 10]) + 'und' : '') + ZEHNER[Math.floor(n / 10)];
  const h = Math.floor(n / 100), r = n % 100;
  return (h === 1 ? 'ein' : EINER[h]) + 'hundert' + (r ? zahlwort(r) : '');
};
const sprechbar = (t) => {
  const s = t.replace(/(\p{L})\1{3,}/gu, '$1$1$1').replace(/…/g, '...').replace(/\b\d{1,3}\b/g, (z) => zahlwort(+z))
    // „Bot“ kommt sonst als „Boot“ heraus (kurzes o erzwingen): Bot, Bots, Hausbot, Bot-Gulasch …
    .replace(/(\p{L}*)([Bb])ot(s?)(?!\p{L})/gu, (w, vor, b, s) => (/^(haus|kampf|)$/i.test(vor) ? `${vor}${b}ott${s}` : w));
  const buchst = s.match(/\p{L}/gu) || [], gross = s.match(/\p{Lu}/gu) || [];
  if (/^ha(ha)+|^hahaha/i.test(s)) return `[laughs] ${s}`;
  return buchst.length >= 4 && gross.length / buchst.length > 0.6 ? `[shouting] ${s}` : s;
};

// Alle Clips sammeln – wie vertone-lokal.mjs und werkzeug/kommentar/zeichen.mjs
const clips = new Map();
const dazu = (wer, text) => {
  text = text.trim();
  if (!text || /^\{(p|q|farbe|kampfname)\}$/.test(text)) return;
  if (istVorlage(text)) {
    for (const f of FARBEN) for (const n of /\{[pq]\}/.test(text) ? PROZENTE : [0]) dazu(wer, fuelle(text, f, n, n));
    return;
  }
  const id = clipId(wer, text);
  if (!clips.has(id)) clips.set(id, { id, wer, text, sprech: sprechbar(text) });
};
for (const d of alleDaten(ordner)) for (const b of d.bloecke) for (const z of b.zeilen) {
  if (/ \/ [AB]: /.test(z.t)) {
    for (const st of z.t.split(' / ')) { const m = /^([AB]): (.*)$/.exec(st.trim()); if (m) m[2].split(' | ').forEach((t) => dazu(m[1], t)); }
  } else for (const wer of z.s ? [z.s] : ['A', 'B']) z.t.split(' | ').forEach((t) => dazu(wer, t));
}

const lies = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {});
const liste = lies(LISTE), pruefung = lies(PRUEFUNG);
const datei = (c) => `stimme/elevenlabs/${SPRECHER[c.wer].ordner}/${c.id}.opus`;
const schreibe = (p, o) => writeFileSync(p, JSON.stringify(Object.fromEntries(Object.entries(o).sort()), null, 1) + '\n');
// Das Spiel liest stimme/baukasten.json: dort stehen nur die ElevenLabs-Clips des aktuellen Texts
const insSpiel = () => {
  schreibe(SPIEL, Object.fromEntries([...clips.keys()].filter((id) => liste[id]).map((id) => [id, liste[id]])));
};

// ---- Abhören mit Whisper (lokal, kostenlos) ----
if (arg('--pruefe')) {
  const norm = (t) => t.toLowerCase().replace(/\b\d{1,3}\b/g, (z) => zahlwort(+z)).replace(/\[[a-z ]+\]/g, '')
    .replace(/[^\p{L}\s]/gu, ' ').replace(/(\p{L})\1{2,}/gu, '$1').replace(/\s+/g, ' ').trim();
  const aehnlich = (a, b) => { // Levenshtein-Verhältnis
    const x = norm(a), y = norm(b);
    if (!x && !y) return 1;
    let v = Array.from({ length: y.length + 1 }, (_, i) => i);
    for (let i = 1; i <= x.length; i++) {
      const w = [i];
      for (let j = 1; j <= y.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      v = w;
    }
    return 1 - v[y.length] / Math.max(x.length, y.length);
  };
  const offen = [...clips.values()].filter((c) => liste[c.id] && (arg('--alle') || !pruefung[c.id]));
  const tmp = join(tmpdir(), `botschmiede-pruefe-${process.pid}`);
  mkdirSync(tmp, { recursive: true });
  for (let ab = 0; ab < offen.length; ab += 50) {
    const teil = offen.slice(ab, ab + 50);
    for (const c of teil) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(WURZEL, liste[c.id]), '-ar', '16000', '-ac', '1', join(tmp, `${c.id}.wav`)]);
    // Ein Python-Prozess je Paket, Modell einmal geladen; die Kommandozeile von mlx_whisper vertauscht bei mehreren Dateien die Namen
    execFileSync('nice', ['-n', '10', PYTHON, '-I', '-c', `import sys, mlx_whisper
for w in sys.argv[1:]:
    r = mlx_whisper.transcribe(w, path_or_hf_repo='mlx-community/whisper-large-v3-turbo', language='de', condition_on_previous_text=False)
    open(w[:-4] + '.txt', 'w').write(r['text'].strip())`, ...teil.map((c) => join(tmp, `${c.id}.wav`))], { stdio: 'ignore' });
    for (const c of teil) {
      const gehoert = existsSync(join(tmp, `${c.id}.txt`)) ? readFileSync(join(tmp, `${c.id}.txt`), 'utf8').trim() : '';
      pruefung[c.id] = { wer: SPRECHER[c.wer].name, text: c.text, gehoert, score: +aehnlich(c.text, gehoert).toFixed(3) };
    }
    schreibe(PRUEFUNG, pruefung);
    console.log(`abgehört: ${Math.min(ab + 50, offen.length)}/${offen.length}`);
  }
  rmSync(tmp, { recursive: true, force: true });
  const schlecht = Object.entries(pruefung).filter(([id, p]) => clips.has(id) && p.score < 0.8).sort((a, b) => a[1].score - b[1].score);
  console.log(`\n${schlecht.length} Clips klingen unsicher (unter 0,8):`);
  for (const [id, p] of schlecht) console.log(`  ${id}  ${p.score}  ${p.wer}: „${p.text}“  → gehört: „${p.gehoert}“`);
  process.exit(0);
}

// ---- Vertonen ----
const max = parseInt(wert('--max') || '0', 10);
const suche = wert('--suche')?.toLowerCase();
const neu = new Set((wert('--neu') || '').split(',').filter(Boolean));
let fehlt = [...clips.values()].filter((c) => (neu.size ? neu.has(c.id)
  : !liste[c.id] || !existsSync(join(WURZEL, liste[c.id]))) && (!suche || c.text.toLowerCase().includes(suche)));
if (max > 0 && fehlt.length > max) fehlt = Array.from({ length: max }, (_, i) => fehlt[Math.floor(i * fehlt.length / max)]);

const kosten = Math.ceil(fehlt.reduce((s, c) => s + c.sprech.length, 0) * FAKTOR);
const el = new ElevenLabsClient({ maxRetries: 3 });
const frei = async () => { const u = await el.user.subscription.get(); return u.characterLimit - u.characterCount; };
const freiVorher = await frei();
const je = (w) => [...clips.values()].filter((c) => c.wer === w).length;
console.log(`${clips.size} Clips (Knolle ${je('A')}, Staubi ${je('B')}) aus ${ordner.replace(WURZEL + '/', '')}, zu vertonen: ${fehlt.length}.`);
console.log(`Kosten mit ${MODELL}: etwa ${kosten} Credits. Frei im Konto: ${freiVorher}.`);
if (!arg('--los')) {
  if (max || suche) fehlt.forEach((c) => console.log(`  ${SPRECHER[c.wer].name}: ${c.sprech}`));
  console.log('Nur gezählt. Zum Vertonen: --los');
  process.exit(0);
}
if (kosten > freiVorher - 200) { console.error('Die Credits reichen nicht (mit 200 Puffer). Abbruch.'); process.exit(1); }
if (!fehlt.length) { insSpiel(); process.exit(0); }

const ROH = join(tmpdir(), `botschmiede-elevenlabs-${process.pid}`);
mkdirSync(ROH, { recursive: true });
// wie bei den anderen Clips: mono, Stille an den Rändern weg, auf −12 LUFS
const ZUSCHNITT = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-12:TP=-1';
let fertig = 0, fehler = 0, abbruch = false;
const eins = async (c) => {
  const s = await el.textToSpeech.convert(SPRECHER[c.wer].stimme, { text: c.sprech, modelId: MODELL, languageCode: 'de', outputFormat: 'mp3_44100_128' });
  const t = []; for await (const x of s) t.push(Buffer.from(x));
  const mp3 = join(ROH, `${c.id}.mp3`);
  writeFileSync(mp3, Buffer.concat(t));
  const ziel = join(WURZEL, datei(c));
  mkdirSync(dirname(ziel), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '48000', '-af', ZUSCHNITT,
    '-c:a', 'libopus', '-b:a', '32k', '-fflags', '+bitexact', '-flags:a', '+bitexact', ziel]);
  liste[c.id] = datei(c);
  delete pruefung[c.id];
};
// drei Anfragen gleichzeitig (der Creator-Tarif erlaubt mehr, so bleibt Luft)
const warteschlange = [...fehlt];
await Promise.all(Array.from({ length: 3 }, async () => {
  while (warteschlange.length && !abbruch) {
    const c = warteschlange.shift();
    try {
      await eins(c);
      fertig++;
      console.log(`[${fertig}/${fehlt.length}] ${SPRECHER[c.wer].name}: ${c.sprech}`);
      if (fertig % 20 === 0) { schreibe(LISTE, liste); schreibe(PRUEFUNG, pruefung); }
    } catch (e) {
      fehler++;
      console.error(`FEHLER bei ${c.id} (${c.text}): ${e.statusCode || ''} ${e.message?.slice(0, 200)}`);
      if (e.statusCode === 401 || e.statusCode === 402 || /quota|credits/i.test(e.message || '') || fehler > 10) abbruch = true;
    }
  }
}));
schreibe(LISTE, liste);
schreibe(PRUEFUNG, pruefung);
insSpiel();
rmSync(ROH, { recursive: true, force: true });
console.log(`Fertig: ${fertig} Clips${fehler ? `, ${fehler} Fehler` : ''}${abbruch ? ' – ABGEBROCHEN' : ''}. Frei laut Konto (bucht verzögert): ${await frei()}.`);
console.log('Abhören: node werkzeug/stimme/vertone-elevenlabs.mjs --pruefe');
