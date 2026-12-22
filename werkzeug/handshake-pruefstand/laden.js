// Der ganze Weg mit echten Dateien: Songs wählen, zerlegen, Wörter hören, Kette läuft. Misst Zeit und Speicher.
//   PLAYWRIGHT=… node laden.js profilordner a.wav b.wav …     Danach liegen die Songs zerlegt im Profil, die anderen Prüfungen arbeiten damit weiter.
const seite = require('./seite.js'), { execFileSync } = require('child_process'), [profil, ...dateien] = process.argv.slice(2);
(async () => {
  const s = await seite({ profil }), p = s.pg, t0 = Date.now(), sek = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s'; let spitze = 0, alt = '';
  // Speicher aller Prozesse dieses Browsers, das zählt auch die Arbeiter und die Grafikkarte mit
  const mb = () => { try { return Math.round(execFileSync('ps', ['-axo', 'rss=,command=']).toString().split('\n').filter((z) => z.includes(profil) && /Helper/.test(z)).reduce((x, z) => x + parseInt(z), 0) / 1024); } catch { return 0; } };
  console.log('Speicher vorher', mb(), 'MB'); const wahl = p.waitForEvent('filechooser'); await p.click('#einlegen'); await (await wahl).setFiles(dateien);
  for (;;) { await s.warte(500); spitze = Math.max(spitze, mb()); const x = await p.evaluate(() => [ansicht, m?.glieder.length, warte.map((w) => w.text).join('/'), Spieler.laeuft].join(' | ')); if (x !== alt) console.log(sek(), alt = x, mb() + ' MB'); if (await p.evaluate((n) => m?.glieder.length === n && Spieler.laeuft, dateien.length)) break; if (Date.now() - t0 > 100000 * dateien.length) break; }
  console.log('Spitze', spitze, 'MB'); await s.warte(20000); console.log('Beim Spielen', mb(), 'MB, Puffer', await p.evaluate(() => Zieher.mb()), 'MB');
  console.log(JSON.stringify(await p.evaluate(() => ({ dauer: F.dauer, ueber: m.ueber, urteil: F.ueber.map((x) => x.urteil), songs: m.glieder.map((g) => { const s = L[g.id]; return [s.titel, s.bpm, s.art, s.tonart, s.zeiten[0], s.textQuelle, s.woerter?.length]; }) })))); await p.screenshot({ path: profil + '-kette.png' }); await s.ende(); process.exit(s.fehler.length ? 1 : 0);
})();
