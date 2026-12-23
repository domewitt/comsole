// Vermittler für den Zahlencode der Runde (Cloudflare Worker, siehe README.md daneben).
//
// Zwei CoMsolen müssen beim Koppeln einmal zwei kurze Texte tauschen: Einladung und Antwort (docs/runde.js).
// Mit Kamera geht das per QR-Code ganz ohne Internet. Ohne Kamera legt der Gastgeber die Einladung hier ab und
// bekommt dafür eine vierstellige Zahl. Der Gast tippt die Zahl ein, holt die Einladung und legt seine Antwort dazu.
// Mehr tut der Vermittler nicht: Er sieht keine Spiele und keine Spieldaten, die laufen direkt zwischen den Geräten.
// Gemerkt wird nur im Arbeitsspeicher und höchstens 15 Minuten.
//
// Runde übers Internet: Der Gastgeber holt sich zuerst eine sechsstellige Zahl (POST mit {lang: true}, noch ohne
// Einladung), dann für sich und seine Gäste die Verbindungshelfer (/eis: STUN und, wenn eingerichtet, TURN von
// Cloudflare), und legt erst danach seine Einladung ab. Die Zahl reist als Link: …/comsole/?runde=123456
//
//   POST   /runde                {einladung}         -> {zahl, schluessel}   neue Runde (vier Ziffern, im WLAN)
//   POST   /runde                {lang: true}        -> {zahl, schluessel}   neue Runde übers Internet (sechs Ziffern)
//   PUT    /runde/<zahl>         {einladung}   (S)   -> 204                  nächste Einladung, die alte Antwort ist damit weg
//   GET    /runde/<zahl>                             -> {einladung}, oder 204: Einladung kommt gleich
//   GET    /runde/<zahl>/eis                         -> {iceServers}         Verbindungshelfer für diese Runde
//   POST   /runde/<zahl>/antwort {antwort}           -> 204, oder 409: schon beantwortet, oder die Einladung ist eine neuere
//   GET    /runde/<zahl>/antwort               (S)   -> {antwort} oder 204: noch keine
//   DELETE /runde/<zahl>                       (S)   -> 204
// (S) = nur der Gastgeber, mit „Authorization: Bearer <schluessel>“.
// Zu viele neue Runden, Fehlgriffe (unbekannte Zahl) oder Helfer-Abrufe von einer Adresse -> 429 (siehe GRENZEN).

const DAUER = 15 * 60 * 1000, MEISTE = 3000, LANG = 1200;
const KOPF = {
  'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store',
};
const sage = (status, daten) => new Response(daten ? JSON.stringify(daten) : null,
  { status, headers: daten ? { ...KOPF, 'Content-Type': 'application/json' } : KOPF });
// Schutz vor Missbrauch: Pro Adresse (IP) und Viertelstunde nur so viele neue Runden, Fehlgriffe auf unbekannte
// Zahlen (sonst ließen sich die Zahlen durchprobieren) und Helfer-Abrufe (TURN-Zugänge kosten). Normales Spielen
// bleibt weit darunter. Gezählt wird nur im Arbeitsspeicher, nach 15 Minuten ist alles vergessen.
const GRENZEN = { neu: 30, fehlgriff: 30, eis: 30 }, FENSTER = 15 * 60 * 1000;
const zaehler = new Map(); // "art|adresse" -> { n, bis }
function zuViel(art, adresse, jetzt) {
  if (zaehler.size > 20000) for (const [k, z] of zaehler) if (z.bis < jetzt) zaehler.delete(k);
  const k = art + '|' + adresse;
  let z = zaehler.get(k);
  if (!z || z.bis < jetzt) zaehler.set(k, (z = { n: 0, bis: jetzt + FENSTER }));
  return ++z.n > GRENZEN[art];
}
const langsam = () => sage(429, { fehler: 'Zu viele Versuche. Bitte in ein paar Minuten noch einmal.' });
const gueltig = (text, art) => typeof text === 'string' && text.length <= LANG && text.startsWith('CR1|' + art);

// STUN ist frei für alle. TURN (für Netze, in denen sich zwei Geräte nicht direkt erreichen, oft im Mobilfunk) gibt
// es nur mit einem TURN-Schlüssel von Cloudflare (README): Er gibt kurzlebige Zugangsdaten nur an offene Runden.
const STUN = [{ urls: ['stun:stun.cloudflare.com:3478'] }];
async function eis(env) {
  // Was schiefgeht, landet im Log (npx wrangler tail), nie beim Spieler und nie mit dem Token
  if (!env || !env.TURN_ID || !env.TURN_TOKEN) { console.log('TURN: Geheimnis fehlt', { id: !!env?.TURN_ID, token: !!env?.TURN_TOKEN }); return STUN; }
  try {
    const a = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_ID}/credentials/generate-ice-servers`, {
      method: 'POST', headers: { Authorization: 'Bearer ' + env.TURN_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ ttl: 6 * 3600 }),
    });
    if (!a.ok) { console.log('TURN: Cloudflare sagt', a.status, (await a.text()).slice(0, 300)); return STUN; }
    const { iceServers } = await a.json();
    // Adressen auf Port 53 blockieren Browser: weglassen
    const liste = (Array.isArray(iceServers) ? iceServers : [iceServers]).map((s) => ({ ...s, urls: [].concat(s.urls).filter((u) => !/:53(\?|$)/.test(u)) }));
    console.log('TURN: ok', liste.map((x) => [].concat(x.urls).length).join('+'), 'Adressen');
    return liste.length ? liste : STUN;
  } catch (f) { console.log('TURN: Fehler', String(f).slice(0, 200)); return STUN; }
}

export async function bediene(runden, anfrage, env) {
  if (anfrage.method === 'OPTIONS') return sage(204);
  const jetzt = Date.now();
  for (const [z, r] of runden) if (r.bis < jetzt) runden.delete(z);
  const [, wurzel, zahl, rest] = new URL(anfrage.url).pathname.split('/');
  const adresse = anfrage.headers.get('CF-Connecting-IP') || 'lokal';
  if (wurzel !== 'runde') return sage(404, { fehler: 'Hier ist nur der Vermittler der CoMsole.' });
  let daten = {};
  if (anfrage.method === 'POST' || anfrage.method === 'PUT') {
    try { daten = JSON.parse((await anfrage.text()).slice(0, LANG + 100)) || {}; } catch { return sage(400, { fehler: 'Kein JSON.' }); }
  }

  if (!zahl) {
    if (anfrage.method !== 'POST') return sage(405);
    const lang = daten.lang === true;
    if (!lang && !gueltig(daten.einladung, 'o')) return sage(400, { fehler: 'Das ist keine Einladung.' });
    if (zuViel('neu', adresse, jetzt)) return langsam();
    if (runden.size >= MEISTE) return sage(503, { fehler: 'Gerade sind zu viele Runden offen.' });
    let neu;
    do {
      neu = lang ? String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0')
        : String(crypto.getRandomValues(new Uint16Array(1))[0] % 10000).padStart(4, '0');
    } while (runden.has(neu));
    const schluessel = crypto.randomUUID();
    runden.set(neu, { einladung: lang ? null : daten.einladung, antwort: null, schluessel, bis: jetzt + DAUER });
    return sage(200, { zahl: neu, schluessel });
  }

  const r = runden.get(zahl);
  if (!r && zuViel('fehlgriff', adresse, jetzt)) return langsam();
  if (!r) return sage(404, { fehler: 'Diese Runde gibt es nicht (mehr).' });
  const gastgeber = anfrage.headers.get('Authorization') === 'Bearer ' + r.schluessel;
  if (!rest) {
    if (anfrage.method === 'GET') return r.einladung ? sage(200, { einladung: r.einladung }) : sage(204);
    if (!gastgeber) return sage(403);
    if (anfrage.method === 'DELETE') { runden.delete(zahl); return sage(204); }
    if (anfrage.method === 'PUT') {
      if (!gueltig(daten.einladung, 'o')) return sage(400, { fehler: 'Das ist keine Einladung.' });
      r.einladung = daten.einladung; r.antwort = null; r.bis = jetzt + DAUER;
      return sage(204);
    }
  } else if (rest === 'eis') {
    // Helfer (mit TURN) nur für Runden übers Internet (sechs Ziffern); im WLAN braucht niemand sie
    if (anfrage.method === 'GET') {
      if (zahl.length !== 6) return sage(404, { fehler: 'Helfer gibt es nur für Runden übers Internet.' });
      if (zuViel('eis', adresse, jetzt)) return langsam();
      return sage(200, { iceServers: await eis(env) });
    }
  } else if (rest === 'antwort') {
    if (anfrage.method === 'POST') {
      if (!gueltig(daten.antwort, 'a')) return sage(400, { fehler: 'Das ist keine Antwort.' });
      if (!r.einladung) return sage(409, { fehler: 'Die Einladung kommt erst noch.' });
      // Die Antwort nennt am Ende die Kennung ihrer Einladung. Gehört sie zu einer älteren, würde sie die Runde blockieren.
      if (daten.antwort.trim().split('|')[6] !== r.einladung.split('|')[2]) return sage(409, { fehler: 'Inzwischen gilt eine neue Einladung.' });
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

// Alle Runden liegen in einem einzigen Durable Object, damit Gastgeber und Gast sicher dieselben Daten sehen.
// Cloudflare legt ein Durable Object schlafen, wenn eine Weile niemand fragt (etwa während Gastgeber und Gast sich
// verbinden). Damit dabei keine Runde verloren geht, liegt jede Runde zusätzlich als eigener Eintrag („r:<zahl>“) in
// seinem Speicher. Einzeln, weil ein einziger Wert für alle Runden zusammen zu groß werden kann.
export class Vermittler {
  constructor(state, env) { this.state = state; this.env = env; this.runden = null; this.gesichert = new Map(); }
  async lade() {
    const speicher = this.state.storage;
    this.runden = new Map([...(await speicher.list({ prefix: 'r:' }))].map(([k, r]) => [k.slice(2), r]));
    const alt = await speicher.get('runden'); // frühere Fassung: alle Runden in einem Wert
    if (alt) {
      for (const [z, r] of Object.entries(alt)) if (!this.runden.has(z)) { this.runden.set(z, r); await speicher.put('r:' + z, r); }
      await speicher.delete('runden');
    }
  }
  async fetch(anfrage) {
    if (!this.runden) await this.lade();
    const vorher = new Set(this.runden.keys());
    const antwort = await bediene(this.runden, anfrage, this.env);
    const jetzt = Date.now(), pfad = new URL(anfrage.url).pathname, zahl = pfad.split('/')[2];
    const aendert = anfrage.method !== 'GET' && anfrage.method !== 'OPTIONS';
    // Weg sind abgelaufene und gelöschte Runden, neu ist höchstens eine. Die Runde aus der Adresse wird bei jeder
    // Änderung gesichert, beim Nachfragen des Gastgebers (verlängert nur die Frist) höchstens einmal pro Minute.
    const weg = [...vorher].filter((z) => !this.runden.has(z));
    const sichern = [...this.runden.keys()].filter((z) => !vorher.has(z));
    if (zahl && this.runden.has(zahl) && (aendert || (/\/antwort$/.test(pfad) && jetzt - (this.gesichert.get(zahl) || 0) > 60000))) sichern.push(zahl);
    for (let i = 0; i < weg.length; i += 128) await this.state.storage.delete(weg.slice(i, i + 128).map((z) => 'r:' + z));
    for (const z of weg) this.gesichert.delete(z);
    if (sichern.length) {
      await this.state.storage.put(Object.fromEntries(sichern.map((z) => ['r:' + z, this.runden.get(z)])));
      for (const z of sichern) this.gesichert.set(z, jetzt);
    }
    return antwort;
  }
}

export default {
  fetch(anfrage, env) {
    if (anfrage.method === 'OPTIONS') return sage(204);
    return env.VERMITTLER.get(env.VERMITTLER.idFromName('alle')).fetch(anfrage);
  },
};
