// Wirtschaftsmodell: Einkommen an Forschungspunkten je Leiterstufe gegen Forschungskosten und Gegner-Budget.  node oeko.mjs <projekt>
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const ordner = process.argv[2];
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await (await browser.newContext()).newPage();
page.on('pageerror', (e) => console.error('ERR', String(e.stack || e).slice(0, 300)));
await page.route('http://spiel.test/**', (route) => {
  let p = new URL(route.request().url()).pathname; if (p === '/') p = '/index.html';
  const d = path.join(ordner, path.normalize(p));
  if (!fs.existsSync(d)) return route.fulfill({ status: 404, body: '' });
  route.fulfill({ status: 200, contentType: TYP[path.extname(d)] || 'application/octet-stream', body: fs.readFileSync(d) });
});
await page.goto('http://spiel.test/');
await page.waitForFunction(() => window.botschmiede, null, { timeout: 30000 });
const r = await page.evaluate(async () => {
  const F = await import('/src/forschung.js'), L = await import('/src/leiter.js'), Q = await import('/src/quests.js'), M = await import('/src/module.js');
  const K = F.KNOTEN;
  const summe = (f) => K.filter(f).reduce((a, k) => a + k.kosten, 0);
  const reaktor = K.filter((k) => k.energie).map((k) => ({ id: k.id, kosten: k.kosten, energie: k.energie }));
  const gruppen = {};
  for (const k of K) { const g = k.energie ? 'Energie (Reaktoren)' : /assistent/.test(k.id) ? 'Fahrassistent' : F.ZWEIGE[k.zweig] || k.zweig; gruppen[g] = (gruppen[g] || 0) + k.kosten; }
  // Auftrags-Prämien, die allein am Leiterfortschritt hängen
  const stufenQ = Q.QUESTS.filter((q) => /^stufe\d/.test(q.id)).map((q) => [q.ziel, q.fp]);
  const siegeQ = Q.QUESTS.filter((q) => /^siege\d/.test(q.id)).map((q) => [q.ziel, q.fp]);
  const bossQ = Q.QUESTS.filter((q) => /^boss\d/.test(q.id)).map((q) => [q.ziel, q.fp]);
  const sonst = Q.QUESTS.filter((q) => !/^(stufe|siege|boss)\d/.test(q.id)).reduce((a, q) => a + q.fp, 0);
  const zeilen = [];
  let fp = 0;
  for (let n = 1; n <= 80; n++) {
    fp += L.belohnung(n, true) + L.belohnung(n, false); // je Stufe ein Sieg und im Schnitt eine Niederlage
    for (const [z, p] of stufenQ) if (z === n) fp += p;
    for (const [z, p] of siegeQ) if (z === n) fp += p;
    for (const [z, p] of bossQ) if (z * 10 === n) fp += p;
    // übrige Aufträge (Kampfkunst, Arena, Werkstatt): gleichmäßig bis Stufe 40 eingesammelt
    if (n <= 40) fp += sonst / 40;
    // Was kostet es, mit dem Gegner-Budget mitzuhalten? Reaktoren bis zum Budget der Stufe n
    let e = F.START_ENERGIE, kostenE = 0;
    for (const k of reaktor) { if (e >= L.gegnerBudget(n)) break; e += k.energie; kostenE += k.kosten; }
    if ([1, 3, 5, 8, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80].includes(n)) zeilen.push({ n, einkommen: Math.round(fp), sieg: L.belohnung(n, true), gegnerBudget: L.gegnerBudget(n), reaktorKosten: kostenE, erreichbar: e, anteil: +(kostenE / fp).toFixed(2), rest: Math.round(fp - kostenE) });
  }
  const waffeV = (t) => [1, 2, 3, 4, 5].map((s) => K.find((k) => k.id === `${t}${s}`)?.kosten || 0);
  return { gruppen, gesamt: summe(() => true), reaktorSumme: reaktor.reduce((a, k) => a + k.kosten, 0), maxEnergie: F.START_ENERGIE + reaktor.reduce((a, k) => a + k.energie, 0), auftraege: Q.QUESTS.reduce((a, q) => a + q.fp, 0), zeilen, waffen: Object.fromEntries(Object.keys(M.WAFFEN).filter((t) => t !== 'keine').map((t) => [t, waffeV(t)])), tuning: [1, 2, 3, 5, 8].map((s) => F.tuningKosten?.(s - 1)) };
});
console.log('Forschungskosten je Gruppe:', r.gruppen);
console.log('gesamt', r.gesamt, '| Reaktoren', r.reaktorSumme, '→ max Energie', r.maxEnergie, '| Aufträge gesamt', r.auftraege);
console.log('Waffenstufen (Kosten I–V):', JSON.stringify(r.waffen));
console.log('Feinschliff-Kosten Stufe 1,2,3,5,8:', r.tuning);
console.log('Stufe | FP je Sieg | Einkommen kumuliert | Gegner-Budget | Reaktorkosten bis dahin | Anteil am Einkommen | übrig für alles andere');
for (const z of r.zeilen) console.log(String(z.n).padStart(5), String(z.sieg).padStart(6), String(z.einkommen).padStart(10), String(z.gegnerBudget).padStart(8), `${z.reaktorKosten} (→${z.erreichbar}E)`.padStart(18), `${Math.round(z.anteil * 100)} %`.padStart(7), String(z.rest).padStart(9));
await browser.close();
