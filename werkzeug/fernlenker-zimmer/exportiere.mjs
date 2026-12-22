// Rechnet alle Zimmer aus und schreibt vorschau/daten.json für die 3D-Vorschau (vorschau/index.html).
// Aufruf: node werkzeug/fernlenker-zimmer/exportiere.mjs
import { pruefeZimmer } from './pruefe.mjs';
import { stuetzen } from './stuetzen.mjs';
import { absperrungen } from './absperrung.mjs';
import { readdirSync, writeFileSync, mkdirSync, copyFileSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const REIHE = ['garten', 'wohnzimmer', 'kueche', 'spielzimmer', 'bad'];
const da = readdirSync(HIER).filter((f) => f.endsWith('.zimmer.mjs')).map((f) => f.replace('.zimmer.mjs', ''));
const namen = [...REIHE.filter((n) => da.includes(n)), ...da.filter((n) => !REIHE.includes(n))];
// Erst fertig schreiben, dann umbenennen: Wer gleichzeitig liest, sieht nie eine halbe Datei
const ablegen = (datei, text) => { const t = `${datei}.${process.pid}.tmp`; writeFileSync(t, text); renameSync(t, datei); };
const r1 = (v) => Math.round(v * 10) / 10;
const zimmer = [];
for (const n of namen) {
  const z = (await import(pathToFileURL(join(HIER, `${n}.zimmer.mjs`)).href)).default;
  const { fehler, ber } = pruefeZimmer(z);
  const st = stuetzen(z, ber), sp = absperrungen(z, ber);
  zimmer.push({
    id: z.id, name: z.name, groesse: z.groesse, decke: z.decke, stimmung: z.stimmung || '', fehler: fehler.length,
    moebel: z.moebel.map((m) => (sp[m.id] ? { ...m, sperren: sp[m.id] } : m)), // sperren: siehe absperrung.mjs
    strecken: ber.map(({ s, r }) => ({
      id: s.id, name: s.name, text: s.text || '', vorbild: s.vorbild || '', art: s.art, breite: s.breite || 10, ...(s.teppich ? { teppich: s.teppich } : {}), L: Math.round(r.L),
      pk: r.pk.map((p) => [r1(p[0]), r1(p[1]), r1(p[2])]),
      tunnel: r.tunnel, hindernisse: r.hindernisse, kisten: r.kisten, turbos: r.turbos.map((t) => t[0]), kies: r.kies.map((k) => [k.a, k.b, k.seite]),
      stuetzen: st[s.id].liste, // [x, z, unten, oben, kx, kz], siehe stuetzen.mjs
    })),
  });
}
// Kistenreihen auffüllen: höchstens 210 Einheiten (rund 7 Sekunden) bis zur nächsten, auf geraden, ebenen Stücken,
// mit Abstand zu Start, Turbo-Feldern und Hindernissen. Die von Hand gesetzten Reihen ('K') bleiben.
function kistenreihen(s) {
  const P = s.pk, N = P.length, L = [0]; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const ges = L[N], reihen = (s.kisten || []).map((k) => k * ges).sort((a, b) => a - b), rund = (a, b) => { const d = Math.abs(a - b); return Math.min(d, ges - d); };
  const kurs = (i) => { const a = P[(i + N) % N], b = P[(i + 1 + N) % N]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const gut = []; for (let i = 0; i < N; i++) {
    let dreh = 0, steil = 0; for (let k = -2; k < 2; k++) { const d = kurs(i + k + 1) - kurs(i + k); dreh += Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); steil = Math.max(steil, Math.abs(P[(i + k + 1 + N) % N][2] - P[(i + k + N) % N][2])); }
    const w = L[i]; if (steil > 0.5 || rund(w, 0) < 26 || (s.turbos || []).some((t) => rund(w, t * ges) < 14) || (s.hindernisse || []).some(([t]) => rund(w, t * ges) < 16)) continue; gut.push([w, dreh]);
  }
  for (let runde = 0; runde < 12; runde++) {
    let von = 0, weit = reihen.length ? 0 : ges; reihen.forEach((r, k) => { const d = ((reihen[(k + 1) % reihen.length] - r + ges) % ges) || ges; if (d > weit) { weit = d; von = r; } });
    if (weit <= 210) break; const n = Math.ceil(weit / 200), ziel = (von + weit / n) % ges;
    const best = gut.filter(([w]) => reihen.every((r) => rund(w, r) > 70)).map(([w, d]) => [w, rund(w, ziel) + d * 60]).sort((a, b) => a[1] - b[1])[0]; if (!best) break;
    reihen.push(best[0]); reihen.sort((a, b) => a - b);
  }
  return reihen.map((r) => r / ges);
}
for (const z of zimmer) for (const s of z.strecken) s.kisten = kistenreihen(s);
// Dieselben Daten für das Spiel, ohne alles, was es nicht braucht
const r4 = (v) => Math.round(v * 1e4) / 1e4, tief = (a) => a.map((v) => (Array.isArray(v) ? tief(v) : r4(v)));
const spiel = zimmer.map((z) => ({ id: z.id, name: z.name, groesse: z.groesse, decke: z.decke,
  platten: z.moebel.filter((m) => m.art !== 'flach' && m.h > 8).map((m) => [m.x, m.z, m.b, m.t, m.h]), // Möbel, die Autos verdecken können (Guckloch)
  orte: z.moebel.map((m) => [m.id, m.x, m.z, m.b, m.t, m.h]), // worauf ein Streckenabschnitt liegt, entscheidet, woraus er gebaut ist (bahnbau.js)
  strecken: z.strecken.map((s) => ({
  id: s.id, name: s.name, text: s.text, vorbild: s.vorbild, art: s.art, breite: s.breite, ...(s.teppich ? { teppich: true } : {}),
  punkte: s.pk, tunnel: tief(s.tunnel || []), /* Hindernisse kommen seit 3.4 nicht mehr ins Spiel */ kisten: tief(s.kisten || []), turbos: tief(s.turbos || []), kies: tief(s.kies || []), stuetzen: s.stuetzen,
})) }));
ablegen(join(HIER, '../../spiele/fernlenker/js/raeume.js'), `// Erzeugt von werkzeug/fernlenker-zimmer/exportiere.mjs aus den Zimmerdateien. Nicht von Hand ändern.\nexport const RAEUME = ${JSON.stringify(spiel)};\n`);
mkdirSync(join(HIER, 'vorschau'), { recursive: true });
ablegen(join(HIER, 'vorschau', 'daten.json'), JSON.stringify(zimmer));
copyFileSync(join(HIER, '../../spiele/fernlenker/three.module.min.js'), join(HIER, 'vorschau', 'three.module.min.js'));
console.log(`${zimmer.length} Zimmer: ${zimmer.map((z) => `${z.name} (${z.strecken.length} Strecken, ${z.fehler} Fehler)`).join(', ')}`);
