// Service Worker der CoMsole:
// 1. hält die CoMsole selbst offline vor (Hülle),
// 2. liefert dem Spiel seine Dateien direkt aus der Karte (spiel/<karten-id>/<pfad>),
// 3. nimmt Karten an, die auf Android über „Teilen → CoMsole“ kommen (POST an ./teilen),
// 4. zeigt der Handy-Presse das Spiel, das sie gerade presst (presse-vorschau/<pfad>), damit sie das Kartenbild machen kann.
importScripts('zip.js', 'siegel.js');

const VERSION = 'comsole-32';
const HUELLE = ['./', 'index.html', 'zip.js', 'siegel.js', 'pixelschrift.js', 'qr.js', 'runde.js', 'im-spiel.js', 'manifest.webmanifest', 'platine.svg',
  'symbole/symbol-192.png', 'symbole/symbol-512.png', 'symbole/symbol-maskable-512.png', 'symbole/apple-touch-icon.png'];
// Die Presse lädt nicht jeder: Ihre Teile kommen erst in den Speicher, wenn jemand sie einmal öffnet
const PRESSE = ['presse.html', 'presse/hinten.png', 'presse/vorne.png', 'presse/REGELN.md', 'presse/lcd.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(HUELLE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('comsole-') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

const offen = new Map(); // id -> { blob, eintraege }
async function holeKarte(id) {
  if (offen.has(id)) return offen.get(id);
  const satz = await ablage('readonly', (s) => s.get(id));
  if (!satz) return null;
  const karte = { blob: satz.datei, eintraege: await leseVerzeichnis(satz.datei) };
  // Nur Karten mit Siegel bekommen ihre Dateien ausgeliefert
  try { await pruefeSiegel(karte.blob, karte.eintraege); } catch (e) { karte.fehlt = e.message; }
  offen.set(id, karte);
  return karte;
}
self.addEventListener('message', (e) => { if (e.data && e.data.vergiss) offen.delete(e.data.vergiss); });

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // Schriften usw. von außen: normal laden
  const pfad = url.pathname;
  const wurzel = new URL('./', self.registration.scope).pathname;
  if (pfad.startsWith(wurzel + 'spiel/')) return e.respondWith(liefere(pfad.slice((wurzel + 'spiel/').length)));
  if (pfad.startsWith(wurzel + 'presse-vorschau/')) return e.respondWith(vorschau(pfad.slice((wurzel + 'presse-vorschau/').length)));
  if (pfad === wurzel + 'teilen' && e.request.method === 'POST') return e.respondWith(nimmGeteilte(e.request));
  if (e.request.method !== 'GET') return;
  // Hülle: erst Netz (frisch), bei keinem Netz aus dem Speicher
  e.respondWith((async () => {
    try {
      const antwort = await fetch(e.request, { cache: 'no-cache' }); // immer beim Server nachfragen, sonst bleibt Altes hängen
      if (antwort.ok && [...HUELLE, ...PRESSE].some((h) => new URL(h, self.registration.scope).pathname === pfad)) {
        const kopie = antwort.clone();
        caches.open(VERSION).then((c) => c.put(e.request, kopie));
      }
      return antwort;
    } catch {
      return (await caches.match(e.request, { ignoreSearch: true })) ||
        (e.request.mode === 'navigate' && (await caches.match('./'))) || Response.error();
    }
  })());
});

async function liefere(rest) {
  const schnitt = rest.indexOf('/');
  const id = decodeURIComponent(schnitt < 0 ? rest : rest.slice(0, schnitt));
  let pfad = schnitt < 0 ? '' : decodeURIComponent(rest.slice(schnitt + 1));
  if (pfad === '' || pfad.endsWith('/')) pfad += 'index.html';
  const karte = await holeKarte(id);
  if (!karte || !karte.eintraege) return new Response('Karte nicht gefunden', { status: 404 });
  if (karte.fehlt) return new Response(karte.fehlt, { status: 403, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const eintrag = karte.eintraege.get(pfad);
  if (!eintrag) return new Response('', { status: 404 });
  let inhalt = await leseDatei(karte.blob, eintrag);
  if (/\.html?$/i.test(pfad)) inhalt = mitKonsole(await inhalt.text());
  return new Response(inhalt, {
    headers: { 'Content-Type': dateityp(pfad), 'Cache-Control': 'no-store' },
  });
}

// Das Spiel in der Handy-Presse, noch ohne Siegel. Nur auf Geräten mit freigegebener Presse:
// sonst ließen sich hierüber ungesiegelte Spiele spielen.
async function vorschau(rest) {
  let pfad = decodeURIComponent(rest);
  if (pfad === '' || pfad.endsWith('/')) pfad += 'index.html';
  const nein = (text, status) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  try {
    const p = await presseAblage('readonly', (s) => s.get('schluessel'));
    const f = p && p.freigabe;
    if (!f || f.schluessel !== p.oeffentlich || !await echtUnterschrieben(STAMM, f.zertifikat || '', presseText(f))) return nein('Keine freigegebene Presse auf diesem Gerät', 403);
    const entwurf = await presseAblage('readonly', (s) => s.get('entwurf'));
    const d = entwurf && entwurf.dateien.find(([n]) => n === pfad);
    if (!d) return nein('', 404);
    return new Response(d[1], { headers: { 'Content-Type': dateityp(pfad), 'Cache-Control': 'no-store' } });
  } catch (e) { return nein(String(e && e.message || e), 500); }
}

// Vor allen Skripten des Spiels läuft im-spiel.js: eigener Speicher je Karte, Pause, Touch-Steuerung
function mitKonsole(html) {
  const tag = `<script src="${new URL('im-spiel.js', self.registration.scope).pathname}?${VERSION}"></script>`;
  const kopf = html.match(/<head[^>]*>/i);
  if (kopf) return html.replace(kopf[0], kopf[0] + tag);
  const start = html.match(/<html[^>]*>/i);
  return start ? html.replace(start[0], start[0] + tag) : tag + html;
}

// Geteilte Dateien in den Eingang legen, die Seite holt sie beim Öffnen ab
async function nimmGeteilte(anfrage) {
  try {
    const form = await anfrage.formData();
    const c = await caches.open('comsole-eingang');
    let n = 0;
    for (const d of form.getAll('karten')) {
      if (!(d instanceof File)) continue;
      await c.put(`eingang/${Date.now()}-${n++}`, new Response(d, { headers: { 'X-Name': encodeURIComponent(d.name), 'Content-Type': d.type || 'application/octet-stream' } }));
    }
  } catch { /* nichts Lesbares geteilt */ }
  return Response.redirect(new URL('./?eingang', self.registration.scope).href, 303);
}
