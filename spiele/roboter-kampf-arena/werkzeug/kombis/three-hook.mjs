// Node kennt die Import-Map des Browsers nicht: „three“ zeigt hier auf eine lokale Kopie (werkzeug/versand/node_modules).
// In einem Worktree liegt sie meist nur im Haupt-Checkout – dann wird dort gesucht.
import { pathToFileURL, fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { resolve as pfad } from 'node:path';
const hier = fileURLToPath(new URL('.', import.meta.url));
const kandidaten = [pfad(hier, '../versand/node_modules/three/'), pfad(hier, '../../../../../werkzeug/versand/node_modules/three/')];
const T = kandidaten.map((k) => k + '/').find((k) => existsSync(k + 'package.json'));
export async function resolve(spec, ctx, next) {
  if (!T && (spec === 'three' || spec.startsWith('three/'))) throw new Error('three.js fehlt: in werkzeug/versand „npm install“ ausführen');
  if (spec === 'three') return { url: pathToFileURL(T + 'build/three.module.js').href, shortCircuit: true };
  if (spec.startsWith('three/addons/')) return { url: pathToFileURL(T + 'examples/jsm/' + spec.slice(13)).href, shortCircuit: true };
  return next(spec, ctx);
}
