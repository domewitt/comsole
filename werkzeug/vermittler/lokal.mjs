// Der Vermittler zum Ausprobieren auf dem eigenen Rechner, ohne Cloudflare:
//   node werkzeug/vermittler/lokal.mjs [port]
// Dann in docs/runde.js bei VERMITTLER 'http://localhost:8787' eintragen (nur zum Testen, nicht committen).
import { createServer } from 'node:http';
import { bediene } from './worker.js';

const runden = new Map(), port = +process.argv[2] || 8787;
createServer(async (req, res) => {
  const teile = [];
  for await (const t of req) teile.push(t);
  const antwort = await bediene(runden, new Request(`http://${req.headers.host}${req.url}`,
    { method: req.method, headers: req.headers, body: teile.length ? Buffer.concat(teile) : undefined }));
  res.writeHead(antwort.status, Object.fromEntries(antwort.headers));
  res.end(Buffer.from(await antwort.arrayBuffer()));
}).listen(port, () => console.log(`Vermittler läuft auf http://localhost:${port}`));
