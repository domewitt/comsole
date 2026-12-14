// Baut die Web-Fassung für Netlify (oder jeden anderen statischen Webspeicher): ein Ordner mit index.html,
// den man hochlädt und im Browser spielt.
//
//   cd werkzeug/versand && npm install && node baue-web.mjs
//
// Ergebnis: versand/web/ (nicht im Repo). Diesen Ordner per Drag-and-drop auf https://app.netlify.com/drop ziehen –
// oder Netlify mit dem Repo verbinden, dann baut netlify.toml ihn bei jedem Push auf main selbst.
//
// Unterschiede zur ZIP-Fassung (baue.mjs): Die Seite läuft über HTTP, fetch() funktioniert also. Musik, Geräusche und
// Stimmen liegen deshalb als echte Dateien an ihren gewohnten Pfaden, ohne Base64-Umweg. Wie dort fehlen der Reiter
// „Balance (Dev)“ und der Entwicklermodus, und alle Skripte samt three.js und Rapier stecken in spiel.js.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const wurzel = resolve(hier, '../..');
const ziel = join(wurzel, 'versand', 'web');

rmSync(ziel, { recursive: true, force: true });
mkdirSync(ziel, { recursive: true });

// 1. Skripte bündeln
await build({
  entryPoints: [join(wurzel, 'src/main.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2022',
  outfile: join(ziel, 'spiel.js'),
  nodePaths: [join(hier, 'node_modules')],
  alias: { 'three/addons': 'three/examples/jsm' },
  banner: { js: 'globalThis.BOTSCHMIEDE_VERSAND = true;' },
  legalComments: 'none',
  logLevel: 'warning',
});

// 2. Seite: ohne Import-Map, ohne Modul-Skript, ohne Balance-Reiter
let html = readFileSync(join(wurzel, 'index.html'), 'utf8');
const ersetze = (muster, neu) => {
  if (!muster.test(html)) throw new Error(`index.html hat sich geändert – Muster nicht gefunden: ${muster}`);
  html = html.replace(muster, neu);
};
ersetze(/\s*<script type="importmap">[\s\S]*?<\/script>/, '');
ersetze(/\s*<button data-tab="admin"[^>]*>[\s\S]*?<\/button>/, '');
ersetze(/<script type="module" src="src\/main\.js"><\/script>/, '<script src="spiel.js"></script>');
writeFileSync(join(ziel, 'index.html'), html);
cpSync(join(wurzel, 'styles.css'), join(ziel, 'styles.css'));

// 3. Bilder, Musik, Geräusche und vertonter Kommentar: alles, was im Repo liegt, an denselben Pfaden
const dateien = execFileSync('git', ['ls-files', '-z', 'bilder', 'musik', 'geraeusche', 'stimme'], { cwd: wurzel, encoding: 'utf8' })
  .split('\0')
  .filter((d) => d && /\.(ogg|opus|mp3|wav|flac|json|svg|png|jpe?g|webp|md)$/i.test(d));
for (const d of dateien) {
  mkdirSync(dirname(join(ziel, d)), { recursive: true });
  cpSync(join(wurzel, d), join(ziel, d));
}

const groesse = Number(execFileSync('du', ['-sk', ziel], { encoding: 'utf8' }).split('\t')[0]) / 1024;
console.log(`Web-Fassung gebaut: ${ziel}
  ${dateien.length} Dateien, zusammen ${groesse.toFixed(0)} MB – Ordner auf https://app.netlify.com/drop ziehen`);
