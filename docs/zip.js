// Liest Spielkarten: ein ZIP, das hinten an einem Bild hängen darf (.spiel.png) oder allein steht (.spiel).
// Ohne Bibliothek: Inhaltsverzeichnis vom Dateiende her lesen, gepackte Dateien mit DecompressionStream entpacken.
// Wird von der Seite und vom Service Worker benutzt.

async function leseVerzeichnis(blob) {
  const ende = Math.max(0, blob.size - 65557);
  const b = new DataView(await blob.slice(ende, blob.size).arrayBuffer());
  let p = -1;
  for (let i = b.byteLength - 22; i >= 0; i--) if (b.getUint32(i, true) === 0x06054b50) { p = i; break; }
  if (p < 0) return null; // kein ZIP drin, z. B. als Foto statt als Datei verschickt
  const anzahl = b.getUint16(p + 10, true);
  const cdGroesse = b.getUint32(p + 12, true);
  const cdOffset = b.getUint32(p + 16, true);
  const cdStart = ende + p - cdGroesse;
  const versatz = cdStart - cdOffset; // Bild davor verschiebt alle Positionen
  const cd = new DataView(await blob.slice(cdStart, cdStart + cdGroesse).arrayBuffer());
  const text = new TextDecoder();
  const eintraege = new Map();
  let q = 0;
  for (let k = 0; k < anzahl && cd.getUint32(q, true) === 0x02014b50; k++) {
    const nl = cd.getUint16(q + 28, true), el = cd.getUint16(q + 30, true), kl = cd.getUint16(q + 32, true);
    const name = text.decode(new Uint8Array(cd.buffer, q + 46, nl));
    eintraege.set(name, {
      art: cd.getUint16(q + 10, true),
      gepackt: cd.getUint32(q + 20, true),
      lage: cd.getUint32(q + 42, true) + versatz,
    });
    q += 46 + nl + el + kl;
  }
  return eintraege;
}

async function leseDatei(blob, e) {
  const kopf = new DataView(await blob.slice(e.lage, e.lage + 30).arrayBuffer());
  const start = e.lage + 30 + kopf.getUint16(26, true) + kopf.getUint16(28, true);
  const teil = blob.slice(start, start + e.gepackt);
  if (e.art === 0) return teil;
  if (e.art === 8) return new Response(teil.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
  throw new Error('Unbekannte Packart ' + e.art);
}

const DATEITYP = {
  html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json',
  md: 'text/markdown; charset=utf-8', txt: 'text/plain; charset=utf-8', svg: 'image/svg+xml', png: 'image/png',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', opus: 'audio/ogg', ogg: 'audio/ogg',
  mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm', glb: 'model/gltf-binary',
  wasm: 'application/wasm', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf',
};
const dateityp = (pfad) => DATEITYP[pfad.split('.').pop().toLowerCase()] || 'application/octet-stream';

// Ablage der Karten im Browser (IndexedDB), damit sie offline und nach dem Neuladen da sind
function oeffneAblage() {
  return new Promise((ok, nein) => {
    const r = indexedDB.open('kartenleser', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('karten');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => nein(r.error);
  });
}
async function ablage(modus, tun) {
  const db = await oeffneAblage();
  return new Promise((ok, nein) => {
    const t = db.transaction('karten', modus);
    const r = tun(t.objectStore('karten'));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = () => nein(t.error);
  });
}

// Die Handy-Presse (presse.html): ihr Schlüssel ('schluessel') und das Spiel, das gerade gepresst wird ('entwurf')
function oeffnePresse() {
  return new Promise((ok, nein) => {
    const r = indexedDB.open('presse', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('presse');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => nein(r.error);
  });
}
async function presseAblage(modus, tun) {
  const db = await oeffnePresse();
  return new Promise((ok, nein) => {
    const t = db.transaction('presse', modus);
    const r = tun(t.objectStore('presse'));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = () => nein(t.error);
  });
}
