// Rechnet alle Zimmer aus und schreibt vorschau/daten.json für die 3D-Vorschau (vorschau/index.html).
// Aufruf: node werkzeug/fernlenker-zimmer/exportiere.mjs
import { pruefeZimmer } from './pruefe.mjs';
import { stuetzen } from './stuetzen.mjs';
import { absperrungen } from './absperrung.mjs';
import { readdirSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const REIHE = ['garten', 'wohnzimmer', 'kueche', 'spielzimmer', 'bad'];
const da = readdirSync(HIER).filter((f) => f.endsWith('.zimmer.mjs')).map((f) => f.replace('.zimmer.mjs', ''));
const namen = [...REIHE.filter((n) => da.includes(n)), ...da.filter((n) => !REIHE.includes(n))];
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
      tunnel: r.tunnel, kisten: r.kisten, turbos: r.turbos.map((t) => t[0]), kies: r.kies.map((k) => [k.a, k.b, k.seite]),
      stuetzen: st[s.id].liste, // [x, z, unten, oben, kx, kz], siehe stuetzen.mjs
    })),
  });
}
mkdirSync(join(HIER, 'vorschau'), { recursive: true });
writeFileSync(join(HIER, 'vorschau', 'daten.json'), JSON.stringify(zimmer));
copyFileSync(join(HIER, '../../spiele/fernlenker/three.module.min.js'), join(HIER, 'vorschau', 'three.module.min.js'));
console.log(`${zimmer.length} Zimmer: ${zimmer.map((z) => `${z.name} (${z.strecken.length} Strecken, ${z.fehler} Fehler)`).join(', ')}`);
