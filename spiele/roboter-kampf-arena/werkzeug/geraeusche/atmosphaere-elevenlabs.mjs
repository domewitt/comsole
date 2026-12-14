// Publikums-Atmosphären je Hallengröße mit den Sound Effects von ElevenLabs.
//
// Aufruf:  node werkzeug/geraeusche/atmosphaere-elevenlabs.mjs [klang …] [--neu]
//   ohne klang: alle vier (garage, halle, arena, stadion); --neu erzeugt auch schon vorhandene Dateien noch einmal.
// Braucht ffmpeg und ELEVENLABS_API_KEY (in .env.local des Repos – auch aus einem Worktree heraus gefunden).
//
// Ergebnis: geraeusche/publikum_<art>_<klang>/*.opus und Einträge in geraeusche/liste.json. Das Spiel nimmt sie
// automatisch, sobald die Liga diesen Klang hat (src/ligen.js → ton.setzeHalle, src/sound.js → hallenArt).
// Jede Datei wird auf den Pegel der bisherigen Freesound-Aufnahme derselben Art gebracht, damit die Mischung stimmt.
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, '..', '..');
for (const ort of [WURZEL, (() => { try { return dirname(execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: WURZEL }).toString().trim()); } catch { return null; } })()]) {
  const env = ort && join(ort, '.env.local');
  if (!process.env.ELEVENLABS_API_KEY && env && existsSync(env)) process.loadEnvFile(env);
}
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('ELEVENLABS_API_KEY fehlt (.env.local)'); process.exit(1); }
const LISTE = join(WURZEL, 'geraeusche', 'liste.json');
const API = 'https://api.elevenlabs.io/v1';

// Wer sitzt in der Halle, und wie klingt der Raum?
const RAUM = {
  garage: 'about twenty people standing in a small private garage at night, close and intimate, dry small room, no reverb',
  halle: 'a few hundred spectators in a school sports hall, wooden bleachers, noticeable gym reverb',
  arena: 'several thousand fans in a large indoor arena, big reverberant hall, professional sports event atmosphere',
  stadion: 'a sold-out stadium with fifty thousand fans, massive open-air roar, huge distant echo, world championship final',
};
// Arten: Dauer in Sekunden, Anzahl, Schleife, Beschreibung
const ARTEN = {
  murmeln: { dauer: 22, zahl: 1, schleife: true, text: (r) => `Ambient crowd background of ${r}. Steady murmur and chatter, waiting for a robot fight to continue, no cheering, no music, no announcer.` },
  jubel: { dauer: 3.5, zahl: 2, text: (r) => `Crowd cheering loudly after a big hit in a robot fight: ${r}. Short excited burst of cheers and whoops, no music, no announcer.` },
  johlen: { dauer: 7, zahl: 1, text: (r) => `Crowd erupting into wild celebration, screaming, whistling and clapping for the winner: ${r}. No music, no announcer.` },
  uuh: { dauer: 2, zahl: 1, text: (r) => `Crowd reacting with a collective surprised "ooooh!" as a robot part flies off: ${r}. No music.` },
  ohh: { dauer: 2.5, zahl: 1, text: (r) => `Crowd groaning in disappointment, a collective "awww": ${r}. No music.` },
  applaus: { dauer: 4.5, zahl: 1, text: (r) => `Crowd applauding warmly as the fighters are introduced: ${r}. Clapping and a few cheers, no music, no announcer.` },
};

const args = process.argv.slice(2);
const neu = args.includes('--neu');
const klaenge = args.filter((a) => !a.startsWith('--'));
const auswahl = klaenge.length ? klaenge : Object.keys(RAUM);

async function credits() {
  const r = await fetch(`${API}/user/subscription`, { headers: { 'xi-api-key': KEY } });
  if (!r.ok) return null;
  const d = await r.json();
  return d.character_limit - d.character_count;
}

async function erzeuge(text, dauer, schleife) {
  for (let versuch = 1; versuch <= 3; versuch++) {
    const r = await fetch(`${API}/sound-generation?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, duration_seconds: dauer, prompt_influence: 0.45, loop: !!schleife, model_id: 'eleven_text_to_sound_v2' }),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const fehler = await r.text();
    if (r.status < 500 && r.status !== 429) throw new Error(`${r.status}: ${fehler.slice(0, 300)}`);
    await new Promise((ok) => setTimeout(ok, 3000 * versuch));
  }
  throw new Error('ElevenLabs antwortet nicht');
}

// Pegel messen: mittlere und höchste Lautstärke in dB (ffmpeg schreibt sie nach stderr)
function messe(datei) {
  const text = spawnSync('ffmpeg', ['-hide_banner', '-i', datei, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString();
  return { mittel: +(/mean_volume: (-?[\d.]+)/.exec(text)?.[1] ?? -20), spitze: +(/max_volume: (-?[\d.]+)/.exec(text)?.[1] ?? -1) };
}

const liste = JSON.parse(readFileSync(LISTE, 'utf8'));
// Zielpegel: Schleifen nach mittlerer Lautstärke, Reaktionen nach der Spitze der vorhandenen Aufnahme
const ziel = {};
for (const art of Object.keys(ARTEN)) {
  const vorhanden = liste[`publikum_${art}`]?.[0];
  const m = vorhanden ? messe(join(WURZEL, vorhanden.datei)) : { mittel: -24, spitze: -1 };
  ziel[art] = ARTEN[art].schleife ? { mittel: m.mittel } : { spitze: Math.min(-0.5, m.spitze) };
}

const vorher = await credits();
console.log(`Credits übrig: ${vorher ?? 'unbekannt'}`);
const tmp = join(tmpdir(), `atmo-${process.pid}`);
mkdirSync(tmp, { recursive: true });
let erzeugt = 0;
for (const klang of auswahl) {
  if (!RAUM[klang]) { console.warn(`unbekannter Klang: ${klang}`); continue; }
  for (const [art, A] of Object.entries(ARTEN)) {
    const name = `publikum_${art}_${klang}`, ordner = join(WURZEL, 'geraeusche', name);
    mkdirSync(ordner, { recursive: true });
    const eintraege = [];
    for (let i = 1; i <= A.zahl; i++) {
      const rel = `geraeusche/${name}/${name}_${String(i).padStart(2, '0')}.opus`, datei = join(WURZEL, rel);
      const text = A.text(RAUM[klang]);
      if (!neu && existsSync(datei)) { eintraege.push(liste[name]?.find((e) => e.datei === rel) || { datei: rel, dauer: A.dauer, schleife: !!A.schleife, quelle: `ElevenLabs Sound Effects: ${text}` }); continue; }
      process.stdout.write(`${name} ${i} … `);
      const mp3 = join(tmp, `${name}_${i}.mp3`);
      try {
        writeFileSync(mp3, await erzeuge(text + (i > 1 ? ' Different take.' : ''), A.dauer, A.schleife));
      } catch (e) {
        // Kontingent leer o. Ä.: Bisheriges bleibt eingetragen, ein neuer Aufruf macht an dieser Stelle weiter
        console.log(`abgebrochen – ${e.message}`);
        if (eintraege.length) { liste[name] = eintraege; writeFileSync(LISTE, JSON.stringify(liste, null, 1) + '\n'); }
        rmSync(tmp, { recursive: true, force: true });
        process.exit(1);
      }
      const m = messe(mp3);
      const gain = A.schleife ? ziel[art].mittel - m.mittel : ziel[art].spitze - m.spitze;
      // Reaktionen bekommen kurze Blenden, Schleifen bleiben unberührt (ElevenLabs macht sie nahtlos)
      const blenden = A.schleife ? '' : `,afade=t=in:d=0.04,afade=t=out:st=${(A.dauer - 0.6).toFixed(2)}:d=0.6`;
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '48000', '-af', `volume=${gain.toFixed(2)}dB${blenden}`, '-c:a', 'libopus', '-b:a', '64k', datei]);
      eintraege.push({ datei: rel, dauer: A.dauer, schleife: !!A.schleife, quelle: `ElevenLabs Sound Effects: ${text}` });
      erzeugt++;
      console.log(`ok (${gain >= 0 ? '+' : ''}${gain.toFixed(1)} dB)`);
    }
    liste[name] = eintraege;
    writeFileSync(LISTE, JSON.stringify(liste, null, 1) + '\n');
  }
}
rmSync(tmp, { recursive: true, force: true });
const nachher = await credits();
console.log(`${erzeugt} Dateien erzeugt. Credits übrig: ${nachher ?? 'unbekannt'}${vorher != null && nachher != null ? ` (verbraucht: ${vorher - nachher})` : ''}`);
