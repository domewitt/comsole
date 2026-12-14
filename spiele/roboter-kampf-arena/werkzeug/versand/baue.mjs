// Baut die Versandfassung: einen Ordner samt ZIP, den man weitergeben kann. Entpacken, „Spiel starten.html“ doppelklicken,
// spielen – ohne Server, ohne Installation. Der Spielstand liegt im Browser des Empfängers (localStorage).
//
//   cd werkzeug/versand && npm install && node baue.mjs
//
// Ergebnis: versand/Roboterkampf-Arena/ und versand/Roboterkampf-Arena.zip (beides nicht im Repo).
//
// Was anders ist als in der Entwicklerversion (aus dem Repo mit server.py gestartet):
// - Der Reiter „Balance (Dev)“ und der Entwicklermodus fehlen (BOTSCHMIEDE_VERSAND, siehe src/main.js).
// - Alle Skripte samt three.js und Rapier stecken in einer Datei (spiel.js) – Browser laden von der Festplatte
//   (file://) keine Module nach, und so läuft das Spiel auch ohne Internet.
// - Musik und Geräusche liegen als Skript-Dateien in daten/ (Inhalt Base64). Von der Festplatte darf eine Seite
//   nichts per fetch() holen, Skripte aber schon; ein kleiner Ersatz für fetch() lädt sie bei Bedarf nach.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const wurzel = resolve(hier, '../..');
const NAME = 'Roboterkampf-Arena';
const ziel = join(wurzel, 'versand', NAME);
const zip = join(wurzel, 'versand', `${NAME}.zip`);

rmSync(ziel, { recursive: true, force: true });
rmSync(zip, { force: true });
mkdirSync(join(ziel, 'daten'), { recursive: true });

// Ersatz für fetch(): Dateien des Spiels (relative Pfade) kommen aus daten/<pfad>.js, alles andere geht ans echte fetch()
const VORSPANN = `globalThis.BOTSCHMIEDE_VERSAND = true;
(() => {
  const echt = globalThis.fetch ? globalThis.fetch.bind(globalThis) : null;
  const wartend = new Map();
  globalThis.__botDatei = (pfad, b64) => { const w = wartend.get(pfad); if (w) w(b64); };
  const hole = (pfad) => new Promise((fertig) => {
    const s = document.createElement('script');
    const ende = (b64) => { wartend.delete(pfad); s.remove(); fertig(b64); };
    wartend.set(pfad, ende);
    s.onerror = () => ende(null);
    s.onload = () => { if (wartend.has(pfad)) ende(null); };
    s.src = 'daten/' + pfad.split('/').map(encodeURIComponent).join('/') + '.js';
    document.head.append(s);
  });
  globalThis.fetch = async (ziel, ...rest) => {
    if (typeof ziel !== 'string' || /^[a-z][a-z0-9+.-]*:|^\\/\\//i.test(ziel)) return echt(ziel, ...rest);
    const b64 = await hole(ziel.replace(/^\\.\\//, ''));
    if (b64 == null) return new Response(null, { status: 404 });
    const roh = atob(b64), bytes = new Uint8Array(roh.length);
    for (let i = 0; i < roh.length; i++) bytes[i] = roh.charCodeAt(i);
    return new Response(bytes, { status: 200 });
  };
})();`;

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
  banner: { js: VORSPANN },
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
writeFileSync(join(ziel, 'Spiel starten.html'), html);
cpSync(join(wurzel, 'styles.css'), join(ziel, 'styles.css'));
// Bilder (Logo, Mutter-Kopf, Favicon …) liegen als echte Dateien daneben – <img src> darf auch von der Festplatte laden
for (const d of execFileSync('git', ['ls-files', '-z', 'bilder'], { cwd: wurzel, encoding: 'utf8' }).split('\0').filter(Boolean)) {
  mkdirSync(dirname(join(ziel, d)), { recursive: true });
  cpSync(join(wurzel, d), join(ziel, d));
}

// 3. Musik, Geräusche und vertonter Kommentar: alles, was im Repo liegt (ohne Quellenangaben-Texte), als Skript mit Base64-Inhalt
const dateien = execFileSync('git', ['ls-files', '-z', 'musik', 'geraeusche', 'stimme'], { cwd: wurzel, encoding: 'utf8' }).split('\0')
  .filter((d) => d && /\.(ogg|opus|mp3|wav|flac|json)$/i.test(d));
let roh = 0;
for (const d of dateien) {
  const inhalt = readFileSync(join(wurzel, d));
  roh += inhalt.length;
  const aus = join(ziel, 'daten', `${d}.js`);
  mkdirSync(dirname(aus), { recursive: true });
  writeFileSync(aus, `__botDatei(${JSON.stringify(d)},"${inhalt.toString('base64')}");\n`);
}
// Herkunft und Lizenzen der Aufnahmen gehören dazu
for (const q of ['musik/QUELLEN.md', 'geraeusche/QUELLEN.md']) {
  if (existsSync(join(wurzel, q))) cpSync(join(wurzel, q), join(ziel, 'daten', q.replace('/', '-')));
}

writeFileSync(join(ziel, 'LIESMICH.txt'), `ROBOTERKAMPF ARENA
==================

Starten: Doppelklick auf „Spiel starten.html“. Das Spiel läuft im Browser (Chrome, Edge, Firefox oder Safari,
jeweils eine aktuelle Version) – ohne Installation und ohne Internet.

Wichtig: Den Ordner erst vollständig entpacken und nichts daraus verschieben. Die HTML-Datei braucht
„spiel.js“, „styles.css“ und die Ordner „bilder“ und „daten“ neben sich.

Spielstand: Der Browser merkt sich den Stand von selbst. Über den Knopf „Spielstand“ oben rechts lässt er sich
als Datei speichern und wieder laden – zum Sichern, für einen anderen Rechner oder wenn der Ordner umzieht
(der Browser bindet den Stand an den Speicherort des Ordners).

Ohne Internet fehlen nur die Zierschriften der Tattoos; sie erscheinen dann in einer Ersatzschrift.

Steuerung und Regeln erklärt das Spiel selbst. Viel Spaß!
`);

// 4. ZIP
execFileSync('zip', ['-r', '-q', '-X', zip, NAME, '-x', '*.DS_Store'], { cwd: join(wurzel, 'versand') });
const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
console.log(`Versandfassung gebaut:
  Ordner  ${ziel}
  ZIP     ${zip} (${mb(statSync(zip).size)})
  Spiel   ${mb(statSync(join(ziel, 'spiel.js')).size)} Skript, ${dateien.length} Ton-Dateien (${mb(roh)})`);
