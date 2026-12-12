// Das Siegel: Die CoMsole spielt nur Karten aus einer offiziellen Presse (siehe karten/FORMAT.md, „Siegel“).
// Jede Karte trägt eine siegel.json mit Prüfsummen aller Dateien und des Kartenbilds, unterschrieben (Ed25519)
// von ihrer Presse. Die Stammpresse unterschreibt direkt, andere Pressen brauchen ein Zertifikat der Stammpresse.
// Wird von der Seite und vom Service Worker benutzt, braucht zip.js.

const STAMM = '5AT0sUw79H0hJ0LFFuvACZXO+nG2bZBcREvQw38PQSE='; // öffentlicher Schlüssel der Stammpresse
const GESPERRT = []; // öffentliche Schlüssel gesperrter Pressen: ihre Karten spielen nicht mehr

const ausB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const alsHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha256 = async (blob) => alsHex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));

async function echtUnterschrieben(schluessel, signatur, text) {
  let k;
  try { k = await crypto.subtle.importKey('raw', ausB64(schluessel), { name: 'Ed25519' }, false, ['verify']); }
  catch (e) { if (e.name === 'NotSupportedError') throw new Error('Browser zu alt für das CoMsole-Siegel. Bitte aktualisieren.'); return false; }
  return crypto.subtle.verify({ name: 'Ed25519' }, k, ausB64(signatur), new TextEncoder().encode(text));
}

// Dieselben Texte wie in werkzeug/siegel.py
const presseText = (p) => `CoMsole-Presse 1\nname ${p.name}\nschluessel ${p.schluessel}\n`;
const siegelText = (s) => ['CoMsole-Siegel 1', 'presse ' + s.presse.schluessel, 'bild ' + s.bild,
  ...s.dateien.map(([p, h]) => `datei ${h} ${p}`)].join('\n') + '\n';

// Prüft eine Karte. Gibt den Namen der Presse zurück oder wirft einen Fehler mit kurzer Meldung.
async function pruefeSiegel(blob, eintraege) {
  const falsch = new Error('Keine offizielle CoMsole-Karte.');
  const e = eintraege.get('siegel.json');
  if (!e) throw falsch;
  let s;
  try { s = JSON.parse(await (await leseDatei(blob, e)).text()); } catch { throw falsch; }
  const p = s && s.presse;
  if (!p || typeof p.schluessel !== 'string' || !Array.isArray(s.dateien) || typeof s.bild !== 'string') throw falsch;
  if (GESPERRT.includes(p.schluessel)) throw new Error('Diese Presse ist gesperrt.');
  if (p.schluessel !== STAMM && !(p.zertifikat && await echtUnterschrieben(STAMM, p.zertifikat, presseText(p)))) throw falsch;
  if (!await echtUnterschrieben(p.schluessel, s.signatur || '', siegelText(s))) throw falsch;
  // Unterschrift echt, jetzt muss der Inhalt dazu passen: keine Datei mehr, keine weniger, keine verändert
  const namen = [...eintraege.keys()].filter((n) => n !== 'siegel.json' && !n.endsWith('/'));
  const liste = new Map(s.dateien);
  if (namen.length !== liste.size || namen.some((n) => !liste.has(n))) throw falsch;
  for (const n of namen) if (await sha256(await leseDatei(blob, eintraege.get(n))) !== liste.get(n)) throw falsch;
  // Das Kartenbild vorne (alles vor der ersten Datei des ZIP) gehört dazu. Fehlt es ganz (nur .spiel), ist das in Ordnung.
  const bildEnde = Math.min(...[...eintraege.values()].map((x) => x.lage));
  if (bildEnde > 0 && await sha256(blob.slice(0, bildEnde)) !== s.bild) throw falsch;
  return String(p.name || 'CoMsole');
}
