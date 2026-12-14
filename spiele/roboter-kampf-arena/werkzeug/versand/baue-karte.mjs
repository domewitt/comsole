// Baut den Inhalt der CoMsole-Karte: wie baue-web.mjs, aber in einen beliebigen Ordner und ohne Ton
// (den kodiert ../../presse.sh danach eigens klein). Aufruf: node baue-karte.mjs <zielordner>
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const wurzel = resolve(hier, '../..');
const ziel = resolve(process.argv[2] || '');
if (!process.argv[2]) throw new Error('Zielordner fehlt');
mkdirSync(ziel, { recursive: true });

// Alle Skripte samt three.js und Rapier in eine Datei: Die Karte soll ohne Internet laufen
await build({
  entryPoints: [join(wurzel, 'src/main.js')], bundle: true, format: 'iife', minify: true, target: 'es2022',
  outfile: join(ziel, 'spiel.js'), nodePaths: [join(hier, 'node_modules')],
  alias: { 'three/addons': 'three/examples/jsm' }, banner: { js: 'globalThis.BOTSCHMIEDE_VERSAND = true;' },
  legalComments: 'none', logLevel: 'warning',
});

// Seite: ohne Import-Map, ohne Modul-Skript, ohne Balance-Reiter
let html = readFileSync(join(wurzel, 'index.html'), 'utf8');
for (const [muster, neu] of [
  [/\s*<script type="importmap">[\s\S]*?<\/script>/, ''],
  [/\s*<button data-tab="admin"[^>]*>[\s\S]*?<\/button>/, ''],
  [/<script type="module" src="src\/main\.js"><\/script>/, '<script src="spiel.js"></script>'],
]) {
  if (!muster.test(html)) throw new Error('index.html hat sich geändert, Muster fehlt: ' + muster);
  html = html.replace(muster, neu);
}
writeFileSync(join(ziel, 'index.html'), html);
cpSync(join(wurzel, 'styles.css'), join(ziel, 'styles.css'));
cpSync(join(wurzel, 'runde.js'), join(ziel, 'runde.js'));
cpSync(join(wurzel, 'bilder'), join(ziel, 'bilder'), { recursive: true });
