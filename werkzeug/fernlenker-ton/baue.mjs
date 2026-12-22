// Rechnet die Musik des Fernlenkers aus und legt sie als AAC nach spiele/fernlenker/ton/musik/ (braucht ffmpeg).
//   node werkzeug/fernlenker-ton/baue.mjs            alle Stücke
//   node werkzeug/fernlenker-ton/baue.mjs bad titel  nur diese
// Vor und hinter der Schleife liegt je ein Stück ihrer selbst (RAND). So darf der Kodierer am Rand ungenau sein,
// das Spiel schleift dazwischen und es knackt nicht. Die Längen stehen danach in ton/musik/laengen.json.
import { writeFileSync, mkdirSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STUECKE } from './stuecke.mjs';
import { SR } from './instrumente.mjs';
const hier = dirname(fileURLToPath(import.meta.url)), ziel = join(hier, '../../spiele/fernlenker/ton/musik'), RAND = 0.25; mkdirSync(ziel, { recursive: true });
const liste = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(STUECKE), datei = join(ziel, 'laengen.json'), laengen = existsSync(datei) ? JSON.parse(readFileSync(datei)) : {};
const LUFS = (n) => (n === 'sieg' ? -14 : n.endsWith('-menue') ? -19 : n === 'titel' ? -17 : -16);
const wav = (pfad, L, R, g) => { const n = L.length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * g * 32767))), 44 + i * 4); b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * g * 32767))), 46 + i * 4); } writeFileSync(pfad, b); };
const messen = (pfad) => { const t = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', pfad, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, z = (r) => +(t.slice(t.lastIndexOf('Summary')).match(r) || [])[1]; return { I: z(/I:\s+(-?[\d.]+)/), LRA: z(/LRA:\s+(-?[\d.]+)/), TP: z(/Peak:\s+(-?[\d.]+)/) }; };
for (const n of liste) {
  const t0 = Date.now(), [L, R] = STUECKE[n](), N = L.length, einmal = n === 'sieg', r = einmal ? 0 : Math.round(RAND * SR), rund = (x) => { const y = new Float32Array(N + 2 * r); for (let i = 0; i < y.length; i++) y[i] = x[(i - r + N) % N]; return y; };
  const w = process.env.WAV ? join(process.env.WAV, n + '.wav') : join(tmpdir(), `fl-${process.pid}-${n}.wav`); wav(w, rund(L), rund(R), 1); let m = messen(w); const g = Math.min(10 ** ((LUFS(n) - m.I) / 20), 10 ** ((-1.2 - m.TP) / 20)); wav(w, rund(L), rund(R), g);
  execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-i', w, '-map_metadata', '-1', '-c:a', 'aac_at', '-b:a', '80k', '-movflags', '+faststart', join(ziel, n + '.m4a')]); m = messen(w); if (!process.env.WAV) rmSync(w);
  laengen[n] = einmal ? [0, 0] : [RAND, +(N / SR).toFixed(6)]; console.log(n.padEnd(18), (N / SR).toFixed(1) + ' s', JSON.stringify(m), ((Date.now() - t0) / 1000).toFixed(1) + ' s Rechenzeit');
}
writeFileSync(datei, JSON.stringify(laengen));
