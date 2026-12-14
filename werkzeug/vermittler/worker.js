// Vermittler für den Zahlencode der Runde (Cloudflare Worker, siehe README.md daneben).
//
// Zwei CoMsolen müssen beim Koppeln einmal zwei kurze Texte tauschen: Einladung und Antwort (docs/runde.js).
// Mit Kamera geht das per QR-Code ganz ohne Internet. Ohne Kamera legt der Gastgeber die Einladung hier ab und
// bekommt dafür eine vierstellige Zahl. Der Gast tippt die Zahl ein, holt die Einladung und legt seine Antwort dazu.
// Mehr tut der Vermittler nicht: Er sieht keine Spiele und keine Spieldaten, die laufen direkt zwischen den Geräten.
// Gemerkt wird nur im Arbeitsspeicher und höchstens 15 Minuten.
//
//   POST   /runde                {einladung}         -> {zahl, schluessel}   neue Runde
//   PUT    /runde/<zahl>         {einladung}   (S)   -> 204                  nächste Einladung, die alte Antwort ist damit weg
//   GET    /runde/<zahl>                             -> {einladung}
//   POST   /runde/<zahl>/antwort {antwort}           -> 204, oder 409: Für diese Einladung gibt es schon eine Antwort
//   GET    /runde/<zahl>/antwort               (S)   -> {antwort} oder 204: noch keine
//   DELETE /runde/<zahl>                       (S)   -> 204
// (S) = nur der Gastgeber, mit „Authorization: Bearer <schluessel>“.

const DAUER = 15 * 60 * 1000, MEISTE = 3000, LANG = 700;
const KOPF = {
  'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store',
};
const sage = (status, daten) => new Response(daten ? JSON.stringify(daten) : null,
  { status, headers: daten ? { ...KOPF, 'Content-Type': 'application/json' } : KOPF });
const gueltig = (text, art) => typeof text === 'string' && text.length <= LANG && text.startsWith('CR1|' + art);

export async function bediene(runden, anfrage) {
  if (anfrage.method === 'OPTIONS') return sage(204);
  const jetzt = Date.now();
  for (const [z, r] of runden) if (r.bis < jetzt) runden.delete(z);
  const [, wurzel, zahl, rest] = new URL(anfrage.url).pathname.split('/');
  if (wurzel !== 'runde') return sage(404, { fehler: 'Hier ist nur der Vermittler der CoMsole.' });
  let daten = {};
  if (anfrage.method === 'POST' || anfrage.method === 'PUT') {
    try { daten = JSON.parse((await anfrage.text()).slice(0, LANG + 100)) || {}; } catch { return sage(400, { fehler: 'Kein JSON.' }); }
  }

  if (!zahl) {
    if (anfrage.method !== 'POST') return sage(405);
    if (!gueltig(daten.einladung, 'o')) return sage(400, { fehler: 'Das ist keine Einladung.' });
    if (runden.size >= MEISTE) return sage(503, { fehler: 'Gerade sind zu viele Runden offen.' });
    let neu;
    do { neu = String(crypto.getRandomValues(new Uint16Array(1))[0] % 10000).padStart(4, '0'); } while (runden.has(neu));
    const schluessel = crypto.randomUUID();
    runden.set(neu, { einladung: daten.einladung, antwort: null, schluessel, bis: jetzt + DAUER });
    return sage(200, { zahl: neu, schluessel });
  }

  const r = runden.get(zahl);
  if (!r) return sage(404, { fehler: 'Diese Runde gibt es nicht (mehr).' });
  const gastgeber = anfrage.headers.get('Authorization') === 'Bearer ' + r.schluessel;
  if (!rest) {
    if (anfrage.method === 'GET') return sage(200, { einladung: r.einladung });
    if (!gastgeber) return sage(403);
    if (anfrage.method === 'DELETE') { runden.delete(zahl); return sage(204); }
    if (anfrage.method === 'PUT') {
      if (!gueltig(daten.einladung, 'o')) return sage(400, { fehler: 'Das ist keine Einladung.' });
      r.einladung = daten.einladung; r.antwort = null; r.bis = jetzt + DAUER;
      return sage(204);
    }
  } else if (rest === 'antwort') {
    if (anfrage.method === 'POST') {
      if (!gueltig(daten.antwort, 'a')) return sage(400, { fehler: 'Das ist keine Antwort.' });
      if (r.antwort) return sage(409, { fehler: 'Gerade kommt schon jemand herein.' });
      r.antwort = daten.antwort;
      return sage(204);
    }
    if (anfrage.method === 'GET') {
      if (!gastgeber) return sage(403);
      r.bis = jetzt + DAUER; // solange der Gastgeber nachfragt, bleibt die Runde offen
      return r.antwort ? sage(200, { antwort: r.antwort }) : sage(204);
    }
  }
  return sage(405);
}

// Alle Runden liegen in einem einzigen Durable Object, damit Gastgeber und Gast sicher dieselben Daten sehen
export class Vermittler {
  constructor() { this.runden = new Map(); }
  fetch(anfrage) { return bediene(this.runden, anfrage); }
}

export default {
  fetch(anfrage, env) {
    if (anfrage.method === 'OPTIONS') return sage(204);
    return env.VERMITTLER.get(env.VERMITTLER.idFromName('alle')).fetch(anfrage);
  },
};
