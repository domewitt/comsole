#!/usr/bin/env node
// Schreibt den Kommentar-Baukasten (kommentar/0*.md) als src/baukasten.js, damit das Spiel ihn ohne Umweg laden kann.
// Nach jeder Änderung an den Texten einmal laufen lassen (und danach vertonen):
//   node werkzeug/kommentar/baukasten-js.mjs
//   node werkzeug/stimme/vertone-lokal.mjs --los
// Mit --ordner kommentar/auswahl-24k kommt statt aller Texte nur die kleine Auswahl ins Spiel.
//
// Form: BAUKASTEN[ereignis][platz] = [[sprecher, text], …]   sprecher 'A' | 'B' | '' (beide)
// Schlüssel sind die Überschriften ohne Erklärung in Klammern: „## glueck (Glückstreffer)“ → glueck,
// „### frage (ungläubig)“ → frage. Unterpunkte (####) bekommen den Schlüssel „platz/unterpunkt“.
import { writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alleDaten } from './umwandeln.mjs';

const ZIEL = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'baukasten.js');
const schluessel = (titel) => titel.replace(/\s*\(.*\)\s*$/, '').trim();

const bk = {};
const i = process.argv.indexOf('--ordner');
const ordner = i > 0 ? resolve(process.argv[i + 1]) : undefined;
for (const d of alleDaten(ordner)) {
  let ereignis = null, platz = null;
  for (const b of d.bloecke) {
    const k = schluessel(b.titel);
    if (b.ebene === 2) { ereignis = k; platz = null; bk[ereignis] ||= {}; continue; }
    if (!ereignis) continue;
    const name = b.ebene === 3 ? (platz = k) : `${platz}/${k}`;
    const zeilen = b.zeilen.map((z) => [z.s, z.t.trim()]).filter(([, t]) => t);
    if (zeilen.length) bk[ereignis][name] = zeilen;
  }
}

const kopf = `// Automatisch erzeugt aus kommentar/0*.md – nicht von Hand ändern, sondern die Texte dort bearbeiten und
//   node werkzeug/kommentar/baukasten-js.mjs
// laufen lassen. Vertont sind die Bausteine in stimme/elevenlabs/knolle und …/staubi (werkzeug/stimme/vertone-elevenlabs.mjs).
// Form: BAUKASTEN[ereignis][platz] = [[sprecher, text], …], sprecher 'A' (Knolle), 'B' (Staubi) oder '' (beide)
`;
writeFileSync(ZIEL, `${kopf}export const BAUKASTEN = ${JSON.stringify(bk, null, 1)};\n`);
const n = Object.values(bk).reduce((s, e) => s + Object.values(e).reduce((t, l) => t + l.length, 0), 0);
console.log(`src/baukasten.js: ${Object.keys(bk).length} Ereignisse, ${n} Zeilen`);
