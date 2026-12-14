#!/usr/bin/env node
// Vertont Hildes Erzählung für den Planschrank (src/erzaehlung.js) mit ElevenLabs und legt die Clips nach stimme/hilde/.
//
// Aufruf (im Projektordner):
//   node werkzeug/stimme/erzaehle.mjs              zählt nur: wie viele Sätze fehlen, wie viele Zeichen (kostet nichts)
//   node werkzeug/stimme/erzaehle.mjs --los        vertont alles, was noch fehlt
//   node werkzeug/stimme/erzaehle.mjs --los --neu  alles neu (etwa nach einem Stimmenwechsel)
//   node werkzeug/stimme/erzaehle.mjs --los --nur Hausbot  nur Sätze mit diesem Wort neu (etwa nach einer Ausspracheregel)
//
// Schlüssel: ELEVENLABS_API_KEY in .env.local (siehe vertone-elevenlabs.mjs). Stimme: STIMME_HILDE, sonst die gespeicherte „Hilde“
// (entworfen mit entwerfe.mjs: ältere Werkstattmeisterin, warm, leicht rau, ruhiges Hörbuch-Tempo).
// Das Spiel liest stimme/hilde/liste.json (Schlüssel → Datei); fehlt ein Clip, läuft nur der Untertitel.
import { writeFileSync, readFileSync, mkdirSync, existsSync, unlinkSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { clipSchluessel, ERZAEHLUNG } from '../../src/erzaehlung.js';
import { alleHildeTexte, NACH_SIEG } from '../../src/hilde.js';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ENV = join(WURZEL, '.env.local');
if (!process.env.ELEVENLABS_API_KEY && existsSync(ENV)) process.loadEnvFile(ENV);
const ZIEL = join(WURZEL, 'stimme', 'hilde');
const LISTE = join(ZIEL, 'liste.json');
// Mit welchem Modell jeder Clip vertont ist – Clips eines anderen Modells werden neu vertont, damit Hilde gleich klingt
const MODELLE = join(ZIEL, 'modelle.json');
// Seit 10.12.2026 erzählt Dome (Dominiks Profi-Stimme) statt Hilde; die Clips liegen weiter in stimme/hilde/
const STIMME = process.env.STIMME_HILDE || 'FngP4E63bq5WYl6hjXTd';
// v4 Turbo kostet die Hälfte (seit Nov. 2026; die älteren Sätze sind noch mit v3 vertont)
const MODELL = process.env.STIMME_MODELL || 'eleven_v4_turbo';
const LAUTHEIT = -17; // LUFS – etwas leiser als der Kommentar, sie erzählt ja nur
const arg = (n) => process.argv.includes(n);

mkdirSync(ZIEL, { recursive: true });
const liste = existsSync(LISTE) && !arg('--neu') ? JSON.parse(readFileSync(LISTE, 'utf8')) : {};
const saetze = new Map(alleHildeTexte().map((t) => [clipSchluessel(t), t]));
const modelle = existsSync(MODELLE) && !arg('--neu') ? JSON.parse(readFileSync(MODELLE, 'utf8')) : {};
const nur = process.argv.includes('--nur') ? new RegExp(process.argv[process.argv.indexOf('--nur') + 1], 'i') : null;
const fehlt = [...saetze].filter(([k, t]) => (nur ? nur.test(t)
  : !liste[k] || !existsSync(join(WURZEL, liste[k])) || (modelle[k] || 'eleven_v3') !== MODELL));
// „Hausbot“ kommt sonst als „Hausboot“ heraus: kurzes o erzwingen, nur im gesendeten Text (der Clip-Schlüssel bleibt)
const sprechbar = (t) => t.replace(/([Hh]aus)bot(s?)(?!\p{L})/gu, '$1bott$2');
// Ohne eigene Regie bekommt ein Satz eine kurze Anweisung (v4 Turbo zählt sie mit, darum knapp)
const mitRegie = (t) => sprechbar(t.startsWith('[') ? t : `[calm] ${t}`);
const zeichen = fehlt.reduce((s, [, t]) => s + mitRegie(t).length, 0);
const faktor = /turbo|flash/.test(MODELL) ? 0.5 : 1;
console.log(`${saetze.size} Sätze, davon zu vertonen: ${fehlt.length} mit rund ${zeichen} Zeichen – mit ${MODELL} etwa ${Math.ceil(zeichen * faktor)} Credits.`);
if (!arg('--los')) { console.log('Nur gezählt. Zum Vertonen: node werkzeug/stimme/erzaehle.mjs --los'); process.exit(0); }

const elevenlabs = new ElevenLabsClient({ maxRetries: 3 });
let fertig = 0, fehler = 0;
async function vertone([k, text]) {
  const audio = await elevenlabs.textToSpeech.convert(STIMME, {
    // Regie für v3: ruhig erzählen, wie ein Hörbuch
    // Eigene Regie am Satzanfang hat Vorrang, sonst ruhig erzählen wie ein Hörbuch
    text: mitRegie(text),
    modelId: MODELL, languageCode: 'de', outputFormat: 'mp3_44100_128', voiceSettings: { stability: 0.5, similarityBoost: 0.8 }, // Dome bleibt ruhig – keine freiere Stufe zum Kapitelende
  });
  const mp3 = Buffer.from(await new Response(audio).arrayBuffer());
  const mess = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', 'pipe:0', '-af', 'ebur128', '-f', 'null', '-'], { input: mp3 }).stderr.toString();
  const ist = parseFloat(/Summary:[\s\S]*?I:\s+(-?[\d.]+) LUFS/.exec(mess)?.[1]);
  const pegel = Number.isFinite(ist) && ist > -40 ? `,volume=${(LAUTHEIT - ist).toFixed(1)}dB,alimiter=limit=0.95:level=false` : '';
  const datei = `stimme/hilde/${k}.opus`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'pipe:0', '-ac', '1', '-ar', '48000',
    '-af', `silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.25${pegel}`,
    '-c:a', 'libopus', '-b:a', '32k', '-fflags', '+bitexact', '-flags:a', '+bitexact', join(WURZEL, datei)], { input: mp3 });
  liste[k] = datei;
  modelle[k] = MODELL;
  fertig++;
  console.log(`[${fertig}/${fehlt.length}] ${text}`);
}

const warte = [...fehlt];
await Promise.all([0, 1, 2].map(async () => {
  while (warte.length) {
    const c = warte.shift();
    try { await vertone(c); } catch (e) { fehler++; console.error(`Fehler bei „${c[1]}“: ${e.message}`); }
  }
}));

// Aufräumen: Clips, die zu keinem Satz mehr gehören
for (const k of Object.keys(liste)) if (!saetze.has(k)) { const p = join(WURZEL, liste[k]); if (existsSync(p)) unlinkSync(p); delete liste[k]; }
for (const f of readdirSync(ZIEL)) if (f.endsWith('.opus') && !Object.values(liste).includes(`stimme/hilde/${f}`)) unlinkSync(join(ZIEL, f));
writeFileSync(LISTE, JSON.stringify(Object.fromEntries(Object.entries(liste).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n');
for (const k of Object.keys(modelle)) if (!liste[k]) delete modelle[k];
writeFileSync(MODELLE, JSON.stringify(Object.fromEntries(Object.entries(modelle).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n');
console.log(`\nFertig: ${fertig} vertont${fehler ? `, ${fehler} Fehler (einfach noch einmal starten)` : ''}. Liste: stimme/hilde/liste.json`);
