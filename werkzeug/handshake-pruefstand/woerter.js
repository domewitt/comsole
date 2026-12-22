// Gemeinsames Wort mit echten Dateien: Texte suchen oder mithören, Wort wählen, Übergabe prüfen.
//   PLAYWRIGHT=… node woerter.js profilordner a.json b.json
const seite = require('./seite.js'), fs = require('fs'), [profil, ja, jb] = process.argv.slice(2), wahr = [ja, jb].map((x) => JSON.parse(fs.readFileSync(x)));
(async () => {
  const s = await seite({ profil }), p = s.pg, t0 = Date.now(); await p.click('#songs .song >> nth=1 >> button >> nth=0'); await p.click('#songs .song >> nth=0 >> button >> nth=0'); await p.waitForFunction(() => ansicht === 's-mix'); await p.click('#wort'); await p.click('#lade >> text=Wörter suchen'); await p.waitForFunction(() => L.a.woerter && L.b.woerter && document.querySelector('#lade .auswahl'), null, { timeout: 200000 });
  console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', await p.evaluate(() => [L.a, L.b].map((x) => x.titel + ' · ' + x.textQuelle + ' · ' + x.woerter.length + ' Wörter: ' + x.woerter.slice(0, 14).map((w) => w.w).join(' ')).join('\n'))); console.log('Auswahl:', await p.evaluate(() => [...document.querySelectorAll('#lade .auswahl button')].map((b) => b.textContent).join(', '))); await p.screenshot({ path: profil + '-wort2.png' });
  const da = await p.$('#lade .auswahl button'); if (da) { await da.click(); console.log(await p.evaluate(() => { const b = F.bloecke.find((x) => x.hand); return JSON.stringify({ wort: m.wort, hand: b.hand, a: Geruest.zeitBei(L.a.zeiten, b.a * 16 + b.hand.a), b: Geruest.zeitBei(L.b.zeiten, b.b * 16 + b.hand.b), bloecke: m.bloecke.map((x) => [x.a, x.b, x.n, x.s].join()) }); })); }
  await s.ende();
})().catch((e) => { console.log('ABBRUCH', e.message.slice(0, 500)); process.exit(1); });
