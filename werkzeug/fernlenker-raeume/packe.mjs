// Macht aus den GLB-Dateien von raum.py kleine Spieldateien: spiele/fernlenker/zimmer/<id>.glb (meshopt, etwa ein Drittel).
// Aufruf: NODE_PATH_WERKZEUG=<Ordner mit node_modules> node packe.mjs [zimmer …]   oder  node packe.mjs --autos
// Braucht @gltf-transform/core, @gltf-transform/extensions, @gltf-transform/functions und meshoptimizer (nur zum Packen, nicht im Spiel).
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, statSync, existsSync } from 'node:fs';
const HIER = dirname(fileURLToPath(import.meta.url)), wz = process.env.NODE_PATH_WERKZEUG || HIER;
const holen = (n) => import(pathToFileURL(createRequire(join(wz, 'x.js')).resolve(n)).href);
const [{ NodeIO }, { ALL_EXTENSIONS }, fn, mo] = await Promise.all(['@gltf-transform/core', '@gltf-transform/extensions', '@gltf-transform/functions', 'meshoptimizer'].map(holen));
await mo.MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': mo.MeshoptEncoder });
const ZIEL = join(HIER, '../../spiele/fernlenker/zimmer'); mkdirSync(ZIEL, { recursive: true });
if (process.argv.includes('--autos')) { // die Fahrzeugmodelle, Knoten bleiben unverändert (Räder und Antenne drehen sich um ihren Ursprung)
  const Z = join(HIER, '../../spiele/fernlenker/autos'); mkdirSync(Z, { recursive: true });
  for (const n of ['buggy', 'pfeil', 'kart', 'schlitten', 'brummer']) {
    const von = join(HIER, '../fernlenker-autos', `${n}.glb`), doc = await io.read(von);
    for (const k of doc.getRoot().listNodes()) if (k.getMesh()) { const kind = doc.createNode(k.getName() + '_m').setMesh(k.getMesh()); k.setMesh(null); k.addChild(kind); }
    await doc.transform(fn.dedup(), fn.weld(), fn.prune({ keepLeaves: true }), fn.meshopt({ encoder: mo.MeshoptEncoder, level: 'high', quantizePosition: 14 }));
    await io.write(join(Z, `${n}.glb`), doc); console.log(n, (statSync(von).size / 1024).toFixed(0), 'KB →', (statSync(join(Z, `${n}.glb`)).size / 1024).toFixed(0), 'KB');
  }
  process.exit(0);
}
for (const n of process.argv.slice(2).length ? process.argv.slice(2) : ['garten', 'wohnzimmer', 'kueche', 'spielzimmer', 'bad']) {
  const von = join(HIER, `${n}.glb`); if (!existsSync(von)) continue;
  const doc = await io.read(von);
  // Das Packen verschiebt die Punkte eines Objekts und gleicht das am Knoten aus. Bei Lebendigem ist der Knoten aber der Drehpunkt:
  // Dort wandert das Modell deshalb in einen eigenen Kindknoten.
  for (const k of doc.getRoot().listNodes()) if (k.getExtras().leben && k.getMesh()) { const kind = doc.createNode(k.getName() + '_m').setMesh(k.getMesh()); k.setMesh(null); k.addChild(kind); }
  await doc.transform(fn.dedup(), fn.weld(), fn.prune({ keepLeaves: true, keepExtras: true }), fn.meshopt({ encoder: mo.MeshoptEncoder, level: 'high', quantizePosition: 16, quantizeNormal: 10 }));
  const nach = join(ZIEL, `${n}.glb`); await io.write(nach, doc);
  console.log(n, (statSync(von).size / 1024).toFixed(0), 'KB →', (statSync(nach).size / 1024).toFixed(0), 'KB');
}
