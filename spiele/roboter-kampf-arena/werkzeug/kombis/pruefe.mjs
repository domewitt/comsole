// Baut jede Kombination aus Chassis, Radschutz, Antrieb, Front, Waffe, Heckwaffe, Aufrichter, Stil und misst, ob sich Teile im Weg
// sind: Waffe dreht/schwenkt durch Rad, Radschutz, Front, Kufen, Aufrichter; feste Teile stecken sichtbar ineinander; beim
// invertierbaren Chassis ragt etwas über die Räder. Aufruf: node werkzeug/kombis/pruefe.mjs   (Rückgabe 1, wenn etwas gefunden wird)
// Was nur meshes.js/organisch.js zeichnet (Bauformen, Rundungen), sieht diese Prüfung nicht – das gehört in die Garage.
import { register } from 'node:module';
register('./three-hook.mjs', import.meta.url);
const SRC = new URL('../../src/', import.meta.url).href;
const { generiereBot, STANDARD_KONFIG, KAT, KOMBI_REGELN, bereinige } = await import(SRC + 'module.js');
const { teilQuader, istRotor, istArm, waffenGeometrie } = await import(SRC + 'model.js');
const { hindernisse } = await import(SRC + 'huelle.js');

const box = (q) => ({ min: q.center.map((c, i) => c - q.ext[i] / 2), max: q.center.map((c, i) => c + q.ext[i] / 2) });
const schnitt = (a, b, tol) => [0, 1, 2].every((i) => a.max[i] - tol > b.min[i] && b.max[i] - tol > a.min[i]);
const gruppe = (id) => /^rad-/.test(id) ? 'Rad' : /^radschutz/.test(id) ? 'Radschutz' : /^(keil|gabel)/.test(id) ? 'Front' : /^kufe/.test(id) ? 'Kufen'
  : /^buegel/.test(id) ? 'Rammbügel' : /^aufrichter/.test(id) ? 'Aufrichter' : /^magnet/.test(id) ? 'Magnet' : /^(rotor|flipper|backe|axt|unterbacke)/.test(id) ? 'Waffe' : null;
const PAARE = new Set(['Rad|Radschutz', 'Radschutz|Waffe', 'Rad|Waffe', 'Front|Rad', 'Front|Radschutz', 'Front|Waffe', 'Kufen|Radschutz', 'Kufen|Rad', 'Kufen|Waffe',
  'Aufrichter|Waffe', 'Aufrichter|Radschutz', 'Aufrichter|Rad', 'Radschutz|Rammbügel', 'Rad|Rammbügel', 'Rammbügel|Waffe', 'Magnet|Rad']);
// Sichtbare Hülle eines Teils: Reifen ohne Motor, Gelenkwaffe in Ruhelage
const huelle = (p) => p.art === 'antrieb' ? [box(teilQuader(p, KAT)[0])] : istArm(p) ? [box(teilQuader(p, KAT)[2])] : teilQuader(p, KAT).map(box);
// Dreh-/Schwenkbereich ohne den Sicherheitsabstand, den huelle.js für Bleche lässt; der Horizontalbalken als Kreis
function trifftSchwenk(w, b) {
  const sweep = hindernisse([w], KAT, { nurWaffen: true }).map((s) => (istRotor(w) ? { min: s.min.map((v) => v + 5), max: s.max.map((v) => v - 5) } : s));
  if (!sweep.some((s) => schnitt(s, b, 2))) return false;
  if (!(istRotor(w) && w.waffe?.achse === 'vertikal')) return true;
  const dx = Math.max(b.min[0] - w.pos[0], 0, w.pos[0] - b.max[0]), dz = Math.max(b.min[2] - w.pos[2], 0, w.pos[2] - b.max[2]);
  return Math.hypot(dx, dz) < waffenGeometrie(w).R - 2;
}

const W = ['keine', 'vspinner', 'hspinner', 'trommel', 'flipper', 'crusher', 'hammer', 'saege'];
const fund = new Map(), melde = (key, kombi) => { if (!fund.has(key)) fund.set(key, new Set()); fund.get(key).add(kombi); };
const gesehen = new Set();
let n = 0;
for (const chassis of ['standard', 'breit', 'flach', 'invertierbar']) for (const radschutz of ['keine', 'kasten', 'voll']) for (const antrieb of ['standard', 'kraft1'])
for (const front of ['keine', 'kufen', 'keil', 'gabel']) for (const wt of W) for (const hk of W) for (const st of [1, 3]) for (const aufrichter of ['keine', 'hebel'])
for (const extras of [[], ['buegel']]) for (const magnet of ['keine', 'magnet2']) {
  if (hk !== 'keine' && (front !== 'keil' || extras.length || magnet !== 'keine')) continue;
  const k0 = { ...STANDARD_KONFIG, deko: [], chassis, radschutz, antrieb, front, aufrichter, extras, magnet, waffe: wt === 'keine' ? 'keine' : wt + st, heckwaffe: hk === 'keine' ? 'keine' : hk + st };
  // Was die Regeln ohnehin verbieten, baut generiereBot gar nicht erst – solche Kombinationen nur einmal (bereinigt) prüfen
  const k = { ...k0 }; bereinige(k);
  const sig = JSON.stringify(k); if (gesehen.has(sig)) continue; gesehen.add(sig);
  const bp = generiereBot(k); n++;
  const kombi = `${k.chassis} · ${k.radschutz} · ${k.antrieb === 'kraft1' ? '4WD' : '2WD'} · ${k.front} · ${k.waffe}${k.heckwaffe !== 'keine' ? ' + Heck ' + k.heckwaffe : ''}${k.aufrichter !== 'keine' ? ' · Aufrichter' : ''}${extras.length ? ' · Bügel' : ''}${magnet !== 'keine' ? ' · Magnete' : ''}`;
  const parts = bp.parts.filter((p) => p.art !== 'deko' && p.form !== 'zier');
  for (const w of parts.filter((p) => istRotor(p) || istArm(p))) for (const p of parts) {
    if (p === w || istRotor(p) || istArm(p)) continue;
    const g = gruppe(p.id); if (!g || g === 'Waffe') continue;
    if (huelle(p).some((b) => trifftSchwenk(w, b))) melde(`${w.waffe?.typ || w.form} (${w.id}) dreht/schwenkt durch ${g} ${p.id}`, kombi);
  }
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
    const a = parts[i], b = parts[j]; if (istRotor(a) || istRotor(b)) continue;
    const ga = gruppe(a.id), gb = gruppe(b.id); if (!ga || !gb) continue;
    const g = [ga, gb].sort().join('|'); if (!PAARE.has(g)) continue;
    if (huelle(a).some((x) => huelle(b).some((y) => schnitt(x, y, 2)))) melde(`steckt ineinander: ${a.id} ↔ ${b.id}`.replace(/-\d+(?=-|\b)/g, ''), kombi);
  }
  // Innenteile (Akku, Regler, Empfänger, Schalter, Gasflasche, Waffenmotor) müssen im Rumpf bleiben – sonst schauen sie durch Wand,
  // Deckel oder Stirnblech
  const { L, B, oben } = bp.zonen;
  // Ausnahme: Der Nabenmotor eines Horizontalspinners sitzt gewollt außen am Ausleger direkt unter dem Balken
  const nabenmotor = (p) => parts.some((r) => r.waffe?.motorId === p.id && r.waffe.achse === 'vertikal');
  for (const p of parts.filter((x) => /^(akku|regler-|empfaenger|schalter|tank|waffenmotor)/.test(x.id) && !nabenmotor(x))) {
    const b = huelle(p)[0];
    // Seitlich und nach vorn/hinten zählt jeder Millimeter; nach oben schaut ein Motor gewollt durch den Deckel (der wird
    // um ihn herum ausgeschnitten), die Gasflasche aber nicht
    const seitlich = Math.max(b.max[0] - B / 2, -B / 2 - b.min[0], b.max[2] - L / 2, -L / 2 - b.min[2]);
    // Ein Buckel im Deckel darüber deckt die Flasche ab
    const gedeckt = parts.some((x) => /^deckel-buckel/.test(x.id) && huelle(x).some((d) => d.min[0] <= b.min[0] + 1 && d.max[0] >= b.max[0] - 1 && d.max[1] >= b.max[1]));
    const raus = Math.max(seitlich, /^tank/.test(p.id) && !gedeckt ? b.max[1] - oben : -Infinity);
    if (raus > 1) melde(`${p.id} ragt ${Math.round(raus)} mm ${seitlich > 1 ? 'seitlich' : 'oben'} aus dem Rumpf`.replace(/-\d+(?=-|\b)/g, ''), kombi);
  }
  if (k.chassis === 'invertierbar') {
    const raeder = parts.filter((p) => p.art === 'antrieb');
    const radOben = Math.max(...raeder.map((p) => p.pos[1] + KAT.get(p.radId).specs.durchmesser / 2));
    for (const p of parts) {
      if (p.art === 'antrieb') continue;
      const top = Math.max(...(istRotor(p) ? hindernisse([p], KAT, { nurWaffen: true }).map((s) => s.max[1] - 5) : huelle(p).map((b) => b.max[1])));
      if (top > radOben + 1) melde(`Rücken: ${p.id} ragt ${Math.round(top - radOben)} mm über die Räder`.replace(/-\d+(?=-|\b)/g, ''), kombi);
    }
  }
}
console.log(`${n} Bots gebaut (${KOMBI_REGELN.length} Regeln aktiv)`);
for (const [key, l] of [...fund].sort((a, b) => b[1].size - a[1].size)) console.log(`■ ${key}  (${l.size}×)\n   ${[...l].slice(0, 6).join('\n   ')}${l.size > 6 ? `\n   … ${l.size - 6} weitere` : ''}`);
if (!fund.size) console.log('Keine Konflikte.');
process.exitCode = fund.size ? 1 : 0;
