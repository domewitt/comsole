// Story-Ökonomie: FP-Einkommen je Stufe (mit Prämien, Härte-Zuschlag, Hausbots, Aufträgen) gegen Energie und Forschung.
// node storyoeko.mjs <projektordner>   (Spielertyp: wenige Niederlagen früh, 1,5 je Stufe ab 60; Prämie klappt in 60 %)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const ordner = process.argv[2];
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await (await browser.newContext()).newPage();
page.on('pageerror', (e) => console.error('ERR', String(e.stack || e).slice(0, 300)));
await page.route('http://spiel.test/**', (route) => {
  let p = decodeURIComponent(new URL(route.request().url()).pathname); if (p === '/') p = '/index.html';
  const d = path.join(ordner, path.normalize(p));
  if (!fs.existsSync(d) || fs.statSync(d).isDirectory()) return route.fulfill({ status: 404, body: '' });
  route.fulfill({ status: 200, contentType: TYP[path.extname(d)] || 'application/octet-stream', body: fs.readFileSync(d) });
});
await page.goto('http://spiel.test/?stumm');
await page.waitForTimeout(3000);
const r = await page.evaluate(async () => {
  const F = await import('/src/forschung.js'), L = await import('/src/leiter.js'), Q = await import('/src/quests.js'), S = await import('/src/story.js');
  const K = F.KNOTEN;
  const reaktor = K.filter((k) => k.energie);
  const nichtReaktor = K.filter((k) => !k.energie && !/assistent/.test(k.id)).reduce((a, k) => a + k.kosten, 0);
  // Spielertyp: Niederlagen je Stufe (früh wenig, später mehr), Prämie klappt in 60 %, Hausbot-Arena: im Schnitt ×3 in jedem zweiten Sieg
  const niederlagen = (n) => (n <= 10 ? 0.3 : n <= 30 ? 0.6 : n <= 60 ? 1 : 1.5);
  const quest = (id) => Q.questById.get(id)?.fp || 0;
  const sonst = Q.QUESTS.filter((q) => ['kampf', 'arena', 'werkstatt'].includes(q.gruppe)).reduce((a, q) => a + q.fp, 0);
  let fp = 0, siege = 0, herausf = 0, kuer = 0, rivale = 0, bosse = 0;
  const zeilen = [];
  for (let n = 1; n <= 100; n++) {
    const st = S.storyStufe(n);
    const haus = st.arena === 'hausbots' ? 2 : 1; // Erwartungswert des Multiplikators (×1 / ×3)
    fp += L.belohnung(n, true) * haus + niederlagen(n) * L.belohnung(n, false) * haus;
    siege++;
    if (st.ereignis) { herausf++; if (S.EREIGNISSE[st.ereignis].haerte) fp += S.haerteLohn(n); }
    if (st.kuer) { fp += 0.6 * S.kuerLohn(n); kuer += 0.6; }
    if (st.rivale) rivale++;
    if (L.istBoss(n)) bosse++;
    // Aufträge
    for (const [z, id] of [[5, 'stufe5'], [10, 'stufe10'], [15, 'stufe15'], [20, 'stufe20'], [30, 'stufe30'], [40, 'stufe40'], [50, 'stufe50'], [75, 'stufe75'], [100, 'weltmeister']]) if (n === z) fp += quest(id);
    for (const z of [3, 10, 25, 50, 100]) if (siege === z) fp += quest(`siege${z}`);
    for (const z of [1, 3, 5]) if (bosse === z && L.istBoss(n)) fp += quest(`boss${z}`);
    for (const z of [5, 10]) if (n === z * 2) fp += quest(`serie${z}`);
    for (const z of [3, 10, 25, 50]) if (herausf === z && st.ereignis) fp += quest(`herausf${z}`);
    for (const z of [3, 10, 25]) if (Math.floor(kuer) === z && Math.floor(kuer - 0.6) < z) fp += quest(`kuer${z}`);
    if (st.rivale && rivale === 1) fp += quest('rivale1');
    if (st.rivale && rivale === 7) fp += quest('rivale7');
    if (n <= 50) fp += sonst * 0.8 / 50; // 80 % der übrigen Aufträge bis Stufe 50
    // Halbe Einnahmen in Reaktoren – sobald der Bauteilbaum bezahlt ist, geht alles Weitere zu 80 % in Reaktoren
    const fuerE = fp * 0.5 >= nichtReaktor ? fp - nichtReaktor - 0.2 * (fp - 2 * nichtReaktor) : fp * 0.5;
    let e = F.START_ENERGIE, ausgegeben = 0;
    for (const k of reaktor) { if (ausgegeben + k.kosten > fuerE) break; ausgegeben += k.kosten; e += k.energie; }
    if ([1, 3, 5, 8, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100].includes(n)) {
      zeilen.push({ n, fp: Math.round(fp), sieg: L.belohnung(n, true), budget: L.gegnerBudget(n), e, quote: +(e / L.gegnerBudget(n)).toFixed(2), rest: Math.round(fp - ausgegeben), anteilTeile: Math.round(Math.min(1, (fp - ausgegeben) / nichtReaktor) * 100) });
    }
  }
  return { zeilen, nichtReaktor, reaktorSumme: reaktor.reduce((a, k) => a + k.kosten, 0), auftraege: Q.QUESTS.reduce((a, q) => a + q.fp, 0) };
});
console.log(`Bauteile+Waffen (ohne Reaktoren, Assistent): ${r.nichtReaktor} FP | Reaktoren ${r.reaktorSumme} | Aufträge ${r.auftraege}`);
console.log('Stufe | FP/Sieg | FP kumuliert | Gegner-Budget | Spieler-Energie (50 % in Reaktoren) | Verhältnis | Rest-FP | davon Bauteilbaum');
for (const z of r.zeilen) console.log(String(z.n).padStart(5), String(z.sieg).padStart(7), String(z.fp).padStart(9), String(z.budget).padStart(7), String(z.e).padStart(7), String(z.quote).padStart(7), String(z.rest).padStart(8), `${z.anteilTeile} %`.padStart(7));
await browser.close();
