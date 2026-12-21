// Bilder aus der Prüfansicht (echter Spielcode, ohne Blender): node ansicht.cjs <ziel.png> "z=garten&k=…&t=12" [weiteres.png "…"]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = path.join(__dirname, '../..'), typ = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(W, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': typ[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (let i = 2; i < process.argv.length; i += 2) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), f = []; p.on('pageerror', (e) => f.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') f.push(m.text().slice(0, 900)); });
    await p.goto(`http://localhost:${srv.address().port}/werkzeug/fernlenker-raeume/ansicht.html?halt&${process.argv[i + 1] || ''}`);
    try { await p.waitForFunction('window.fertig', null, { timeout: 120000 }); } catch { f.push('nicht fertig geworden'); }
    await p.screenshot({ path: process.argv[i], timeout: 120000 }); console.log(process.argv[i], await p.textContent('#i'), f.length ? 'FEHLER ' + f.join('\n') : 'ok'); await p.close();
  }
  await b.close(); srv.close();
});
