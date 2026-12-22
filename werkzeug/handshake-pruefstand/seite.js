// Gemeinsames für die Seitentests: kleiner Server auf das Repo, echtes Chrome über Playwright. SPIEL=… wählt eine andere Karte.
// profil = Ordner: Zerlegte Songs bleiben zwischen zwei Läufen liegen (dann immer dieselbe Adresse, sonst wäre es eine andere Seite).
// Für Läufe nebeneinander das Profil vorher kopieren: cp -Rc profil profil2
const fs = require('fs'), http = require('http'), path = require('path'), { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
module.exports = async ({ breite = 1280, hoehe = 800, url = '?stumm', handy = false, spiel = process.env.SPIEL || 'handshake', profil = null, mitschnitt = false } = {}) => {
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
  const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(__dirname, '../..', p.endsWith('/') ? p + 'index.html' : p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(p === '/favicon.ico' ? 204 : 404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0); await new Promise((ok) => srv.on('listening', ok)); const port = profil ? 8917 : srv.address().port;
  // Stumm geschaltet nähme der Mitschnitt nur Stille auf, darum dort ein Ton ohne Ausgang
  const start = { channel: 'chrome', headless: true, ...(mitschnitt ? { ignoreDefaultArgs: ['--mute-audio'] } : {}), args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-webgpu', '--enable-gpu', ...(mitschnitt ? ['--disable-audio-output', '--auto-select-tab-capture-source-by-title=' + (mitschnitt === true ? 'Handshake' : mitschnitt)] : ['--mute-audio']), ...(profil ? [`--host-resolver-rules=MAP localhost:8917 127.0.0.1:${srv.address().port}`] : []), '--use-angle=metal', '--enable-precise-memory-info'] };
  const fenster = { viewport: { width: breite, height: hoehe }, hasTouch: handy, isMobile: handy, deviceScaleFactor: handy ? 2 : 1, acceptDownloads: true }, br = profil ? await chromium.launchPersistentContext(profil, { ...start, ...fenster }) : await chromium.launch(start), kx = profil ? br : await br.newContext(fenster), pg = await kx.newPage(), fehler = []; pg.setDefaultTimeout(8000);
  pg.on('pageerror', (e) => { fehler.push(e.message + ' ' + (e.stack || '').split('\n')[1]); console.log('FEHLER', fehler.at(-1)); });
  pg.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 300)); });
  const basis = `http://localhost:${port}/spiele/${spiel}/`; await pg.goto(basis + url);
  return { pg, br, basis, fehler, warte: (ms) => new Promise((r) => setTimeout(r, ms)), ende: async () => { await br.close(); srv.close(); } };
};
