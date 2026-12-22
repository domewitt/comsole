// Der ganze Weg mit echten Dateien: zwei Songs wählen, zerlegen, das erste Mashup hören. Misst Zeit und Speicher.
//   PLAYWRIGHT=… node laden.js a.wav b.wav profilordner   Danach liegen beide Songs zerlegt im Profil, griffe.js und klang.js arbeiten damit weiter.
const seite = require('./seite.js'), { execFileSync } = require('child_process'), [a, b, profil] = process.argv.slice(2);
(async () => {
  const s = await seite({ profil }), p = s.pg, t0 = Date.now(), sek = () => ((Date.now() - t0) / 1000).toFixed(1) + ' s'; let spitze = 0;
  // Speicher aller Prozesse dieses Browsers, das zählt auch die Arbeiter und die Grafikkarte mit
  const mb = () => { try { return Math.round(execFileSync('ps', ['-axo', 'rss=,command=']).toString().split('\n').filter((z) => z.includes(profil) && /Helper/.test(z)).reduce((x, z) => x + parseInt(z), 0) / 1024); } catch { return 0; } };
  console.log('Speicher vorher', mb(), 'MB'); const wahl = p.waitForEvent('filechooser'); await p.click('#platz-a'); await (await wahl).setFiles([a, b]); let alt = '';
  for (;;) { await s.warte(500); spitze = Math.max(spitze, mb()); const x = await p.evaluate(() => [ansicht, platz.a?.text, platz.b?.text, $('#meldung.da')?.textContent, Spieler.laeuft].map((y) => y ?? '–').join(' | ')); if (x !== alt) console.log(sek(), alt = x, mb() + ' MB'); if (x.startsWith('s-mix') && x.endsWith('true')) break; if (Date.now() - t0 > 240000) break; }
  console.log('Spitze', spitze, 'MB'); await s.warte(3000); console.log('Beim Spielen', mb(), 'MB, Puffer', await p.evaluate(() => Zieher.mb()), 'MB');
  console.log(JSON.stringify(await p.evaluate(() => ({ urteil: $('#p-text').textContent, d: m.d, dauer: F.dauer, bpm: F.bpm, singt: m.singt, bloecke: m.bloecke, a: { bpm: L.a.bpm, art: L.a.art, ton: L.a.tonart, takte: L.a.takte.length, eins: L.a.zeiten[0], stimme: L.a.stimme, klingt: L.a.klingt, teile: L.a.teile }, b: { bpm: L.b.bpm, art: L.b.art, ton: L.b.tonart, takte: L.b.takte.length, eins: L.b.zeiten[0], stimme: L.b.stimme, klingt: L.b.klingt, teile: L.b.teile } })), null, 0)); await p.screenshot({ path: profil + '-mix.png' }); await s.ende(); process.exit(s.fehler.length ? 1 : 0);
})();
