#!/usr/bin/env node
// Vertont den Kommentar-Baukasten (kommentar/0*.md) lokal und kostenlos mit Chatterbox – Knolle (A) und Staubi (B).
// Ersatz für vertone.mjs (ElevenLabs). Jeder Take wird mit Whisper abgehört; ist er unsauber, gibt es neue Takes.
//
// Aufruf (im Projektordner):
//   node werkzeug/stimme/vertone-lokal.mjs                  zählt nur: wie viele Bausteine fehlen
//   node werkzeug/stimme/vertone-lokal.mjs --los            vertont alles, was noch fehlt (dauert Stunden, läuft nebenbei)
//   … --los --nur A                                         nur Knolle (B = Staubi)
//   … --los --max 10                                        nur 10 Bausteine, verteilt über alle Dateien
//   … --los --suche Schrott                                 nur Bausteine, in denen das Wort vorkommt
//   … --los --neu                                           alles neu, auch was schon da ist
//   … --los --schwach                                       nur die neu, die beim letzten Mal schlecht abgehört wurden
//                                                           (andere Startwerte, mehr Takes; der alte Clip bleibt, wenn der neue nicht besser ist)
//   … --test ORDNER                                         schreibt lesbare .m4a nach ORDNER, lässt stimme/ in Ruhe
//
// Einmalig: Python-Umgebung ~/.cache/botschmiede-stimme/venv mit chatterbox-tts, mlx-whisper und "setuptools<81"
//   uv venv --python 3.11 ~/.cache/botschmiede-stimme/venv
//   VIRTUAL_ENV=~/.cache/botschmiede-stimme/venv uv pip install chatterbox-tts mlx-whisper "setuptools<81"
// Die Modelle (rund 5 GB) lädt der erste Lauf selbst herunter. Andere Umgebung: STIMME_PYTHON=/pfad/zu/python
//
// Stimmen: werkzeug/stimme/lokal-referenz/knolle.wav und staubi.wav (per Beschreibung mit Qwen3-TTS entworfen).
// Ergebnis: stimme/knolle/*.opus, stimme/staubi/*.opus, Liste stimme/baukasten.json (Schlüssel = clipId wie im Spiel),
// Prüfprotokoll stimme/baukasten-pruefung.json (was Whisper gehört hat, wie viele Takes).
// Platzhalter {p}, {q}, {farbe} allein werden nicht mitvertont; mitten im Satz („{farbe} bei {p}!“) wird der Satz für
// jede Farbe und Prozentzahl einzeln vertont (src/regie.js: istVorlage, fuelle).
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync, rmSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir, tmpdir } from 'node:os';
import { createInterface } from 'node:readline';
import { clipId, PROZENTE, FARBEN } from '../../src/saetze.js';
import { istVorlage, fuelle } from '../../src/regie.js';
import { alleDaten } from '../kommentar/umwandeln.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
const LISTE = join(WURZEL, 'stimme', 'baukasten.json');
const PRUEFUNG = join(WURZEL, 'stimme', 'baukasten-pruefung.json');
const PYTHON = process.env.STIMME_PYTHON || join(homedir(), '.cache', 'botschmiede-stimme', 'venv', 'bin', 'python');
const SPRECHER = { A: { name: 'Knolle', ordner: 'knolle' }, B: { name: 'Staubi', ordner: 'staubi' } };
const REFERENZ = { A: join(HIER, 'lokal-referenz', 'knolle.wav'), B: join(HIER, 'lokal-referenz', 'staubi.wav') };

const arg = (n) => process.argv.includes(n);
const wert = (n) => (arg(n) ? process.argv[process.argv.indexOf(n) + 1] : null);

// Nur fürs Sprechen: lang gezogene Buchstaben kürzen (bei „OHHHHH“ ufert Chatterbox aus), „…“ als drei Punkte.
// Untertitel und Clip-Schlüssel bleiben beim geschriebenen Text.
// Ziffern liest Chatterbox oft falsch („95“ → „fünfundfünfzig“), darum als Wort: 0 bis 999.
const EINER = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
  'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const zahlwort = (n) => {
  if (n < 20) return EINER[n];
  if (n < 100) return (n % 10 ? (n % 10 === 1 ? 'ein' : EINER[n % 10]) + 'und' : '') + ZEHNER[Math.floor(n / 10)];
  const h = Math.floor(n / 100), r = n % 100;
  return (h === 1 ? 'ein' : EINER[h]) + 'hundert' + (r ? zahlwort(r) : '');
};
const sprechbar = (t) => t.replace(/(\p{L})\1{3,}/gu, '$1$1$1').replace(/…/g, '...')
  .replace(/\b\d{1,3}\b/g, (z) => zahlwort(+z));

// Alle Clips sammeln: jede Zeile zerfällt in Teile (getrennt mit „ | “), Ketten zusätzlich in Sprecher (getrennt mit „ / “).
// Zeilen ohne Sprecher sagen beide.
const clips = new Map();
const dazu = (wer, text, quelle) => {
  text = text.trim();
  if (!text || /^\{(p|q|farbe)\}$/.test(text)) return;
  // Vorlage („{farbe} bei {p}!“): je Farbe und Prozentzahl ein eigener Clip
  if (istVorlage(text)) {
    for (const f of FARBEN) for (const n of /\{[pq]\}/.test(text) ? PROZENTE : [0]) dazu(wer, fuelle(text, f, n, n), quelle);
    return;
  }
  const id = clipId(wer, text);
  if (!clips.has(id)) clips.set(id, { id, wer, text, quelle });
};
for (const d of alleDaten()) {
  for (const b of d.bloecke) {
    for (const z of b.zeilen) {
      const quelle = `${d.datei} › ${b.titel}`;
      if (/ \/ [AB]: /.test(z.t)) {
        for (const stueck of z.t.split(' / ')) {
          const m = /^([AB]): (.*)$/.exec(stueck.trim());
          if (m) for (const teil of m[2].split(' | ')) dazu(m[1], teil, quelle);
        }
        continue;
      }
      for (const wer of z.s ? [z.s] : ['A', 'B']) for (const teil of z.t.split(' | ')) dazu(wer, teil, quelle);
    }
  }
}

const liste = existsSync(LISTE) ? JSON.parse(readFileSync(LISTE, 'utf8')) : {};
const pruefung = existsSync(PRUEFUNG) ? JSON.parse(readFileSync(PRUEFUNG, 'utf8')) : {};
const datei = (c) => `stimme/${SPRECHER[c.wer].ordner}/${c.id}.opus`;
const test = wert('--test');
const nur = wert('--nur');
const suche = wert('--suche')?.toLowerCase();
const max = parseInt(wert('--max') || '0', 10);
const schwach = arg('--schwach');

let fehlt = [...clips.values()].filter((c) =>
  (!nur || c.wer === nur) && (!suche || c.text.toLowerCase().includes(suche)) &&
  (!schwach || (pruefung[c.id] && pruefung[c.id].score < 0.85)) &&
  (test || arg('--neu') || schwach || !liste[c.id] || !existsSync(join(WURZEL, liste[c.id]))));
if (max > 0 && fehlt.length > max) fehlt = Array.from({ length: max }, (_, i) => fehlt[Math.floor(i * fehlt.length / max)]);

const jeSprecher = (w) => [...clips.values()].filter((c) => c.wer === w).length;
console.log(`${clips.size} Clips im Baukasten (Knolle ${jeSprecher('A')}, Staubi ${jeSprecher('B')}), zu vertonen: ${fehlt.length}.`);
console.log(`Grobe Dauer: ${Math.round(fehlt.length * 13 / 60)} Minuten (≈ 13 s je Baustein inkl. Prüfung).`);

// Aufräumen: Clips, die nicht mehr im Baukasten stehen, nur bei einem vollen Lauf entfernen
if (arg('--los') && !test && !nur && !suche && !max && !schwach) {
  for (const id of Object.keys(liste)) {
    if (clips.has(id)) continue;
    const pfad = join(WURZEL, liste[id]);
    if (existsSync(pfad)) unlinkSync(pfad);
    delete liste[id]; delete pruefung[id];
    console.log(`entfernt (nicht mehr im Text): ${id}`);
  }
}

if (!arg('--los') && !test) {
  if (max || suche) for (const c of fehlt) console.log(`  ${SPRECHER[c.wer].name}: ${c.text}`);
  console.log('Nur gezählt. Zum Vertonen: node werkzeug/stimme/vertone-lokal.mjs --los');
  process.exit(0);
}
if (!fehlt.length) process.exit(0);
if (!existsSync(PYTHON)) { console.error(`Python-Umgebung fehlt: ${PYTHON} – siehe Kopf der Datei`); process.exit(1); }

const ROH = join(tmpdir(), `botschmiede-vertonung-${process.pid}`);
mkdirSync(ROH, { recursive: true });

// WAV → Opus wie bei den anderen Clips: mono, Stille an den Rändern weg, auf −12 LUFS gebracht
const ZUSCHNITT = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-12:TP=-1';
const speichere = () => {
  if (test) return;
  writeFileSync(LISTE, JSON.stringify(Object.fromEntries(Object.entries(liste).sort()), null, 1) + '\n');
  writeFileSync(PRUEFUNG, JSON.stringify(Object.fromEntries(Object.entries(pruefung).sort()), null, 1) + '\n');
};
const nachId = new Map(fehlt.map((c) => [c.id, c]));
let fertig = 0;
const start = Date.now();

// Chatterbox wird auf dem Mac über Stunden immer langsamer (nach 400 Clips 30 s statt 12 s je Clip).
// Darum bekommt jedes Paket von PAKET Clips einen frischen Python-Prozess.
const PAKET = 150;
for (let ab = 0; ab < fehlt.length; ab += PAKET) {
  const auftrag = join(ROH, 'auftrag.json');
  writeFileSync(auftrag, JSON.stringify({
    referenz: REFERENZ,
    jobs: fehlt.slice(ab, ab + PAKET).map((c) => ({ id: c.id, wer: c.wer, text: c.text, sprech: sprechbar(c.text), ziel: join(ROH, `${c.id}.wav`) })),
  }));
  const py = spawn(PYTHON, ['-I', join(HIER, 'vertone_lokal.py'), auftrag], {
    env: { ...process.env, PYTORCH_ENABLE_MPS_FALLBACK: '1', TRANSFORMERS_VERBOSITY: 'error',
      ...(schwach ? { STIMME_SEED: '1000', STIMME_TAKES: '8', STIMME_KURZ_TAKES: '5' } : {}) },
  });
  const fehlerText = [];
  py.stderr.on('data', (d) => { fehlerText.push(d.toString()); if (fehlerText.length > 200) fehlerText.shift(); });
  for await (const zeile of createInterface({ input: py.stdout })) {
    if (!zeile.startsWith('{')) continue;
    const r = JSON.parse(zeile);
    const c = nachId.get(r.id);
    const wav = join(ROH, `${c.id}.wav`);
    const lesbar = `${SPRECHER[c.wer].name} - ${c.text.replace(/[\\/:*?"<>|!]/g, '').slice(0, 60)}.m4a`;
    const alt = pruefung[c.id];
    if (schwach && !test && alt && alt.score >= r.score && existsSync(join(WURZEL, datei(c)))) {
      unlinkSync(wav);
      fertig++;
      console.log(`[${fertig}/${fehlt.length}] ${SPRECHER[c.wer].name}: ${c.text}  (${r.takes} Takes, ${r.score} – nicht besser als ${alt.score}, alter Clip bleibt)`);
      continue;
    }
    const ziel = test ? join(test, lesbar) : join(WURZEL, datei(c));
    mkdirSync(dirname(ziel), { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-ac', '1', '-ar', '48000', '-af', ZUSCHNITT,
      ...(test ? ['-c:a', 'aac', '-b:a', '128k'] : ['-c:a', 'libopus', '-b:a', '32k', '-fflags', '+bitexact', '-flags:a', '+bitexact']), ziel]);
    unlinkSync(wav);
    if (!test) {
      liste[c.id] = datei(c);
      pruefung[c.id] = { wer: SPRECHER[c.wer].name, text: c.text, gehoert: r.gehoert, score: r.score, takes: r.takes };
    }
    fertig++;
    const rest = Math.round((Date.now() - start) / fertig * (fehlt.length - fertig) / 60000);
    console.log(`[${fertig}/${fehlt.length}] ${SPRECHER[c.wer].name}: ${c.text}  (${r.takes} Take${r.takes > 1 ? 's' : ''}, ${r.score}${r.score < 0.85 ? ' ⚠ hört sich falsch an: „' + r.gehoert + '“' : ''})  · noch ≈ ${rest} min`);
    if (fertig % 10 === 0) speichere();
  }
  const code = await new Promise((ok) => (py.exitCode !== null || py.signalCode !== null ? ok(py.exitCode ?? py.signalCode) : py.on('close', (c, sig) => ok(c ?? sig))));
  speichere();
  if (code) {
    rmSync(ROH, { recursive: true, force: true });
    console.error(`Python ist abgebrochen (${code}):\n${fehlerText.join('').split('\n').slice(-25).join('\n')}`);
    process.exit(1);
  }
}
rmSync(ROH, { recursive: true, force: true });
const unsicher = Object.values(pruefung).filter((p) => p.score < 0.85).length;
console.log(`Fertig: ${fertig} Clips.${unsicher ? ` ${unsicher} klingen unsicher – nochmal mit --schwach.` : ''}`);
