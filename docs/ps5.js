// CoMsole für PS5 (Versuch): Der Browser der PS5 kann keine Dateien laden, und ob er Service Worker kann, ist offen.
// Diese Seite holt sich die Karten deshalb selbst aus dem Katalog, entpackt sie und steckt alles in eine einzige
// HTML-Seite. Das geht nur bei Karten, deren Dateien klassische Skripte sind. Karten mit Modulen, WebAssembly oder
// nachgeladenen Bildern und Tönen stehen darum nicht in der Liste.
const GEHT = ['burn-rate', 'fotopuzzle', 'kraxelschlange', 'luftkissen', 'malzeit', 'moewenschiss', 'ruinenlauf',
  'schwunggolf', 'sortierbecher', 'stapelturm', 'teekesselchen', 'tiefenangel', 'wort-trow', 'wortbruecke',
  'wortschwall', 'zookeeper'];

const $ = (s) => document.querySelector(s);
const melde = (t) => { $('#meldung').textContent = t; };

// ---------- Entpacken (DEFLATE, RFC 1951). Selbst gemacht, weil DecompressionStream auf der PS5 fehlen kann ----------
function entpacke(ein) {
  const aus = [];
  let pos = 0, puffer = 0, anzahl = 0;
  const bits = (n) => {
    while (anzahl < n) {
      if (pos >= ein.length) throw new Error('Karte ist beschädigt');
      puffer |= ein[pos++] << anzahl; anzahl += 8;
    }
    const w = puffer & ((1 << n) - 1);
    puffer >>>= n; anzahl -= n;
    return w;
  };
  const baum = (laengen) => {
    const je = new Array(16).fill(0), erste = [0];
    for (const l of laengen) je[l]++;
    je[0] = 0;
    for (let l = 1; l < 16; l++) erste[l] = erste[l - 1] + je[l - 1];
    const zeichen = [];
    laengen.forEach((l, z) => { if (l) zeichen[erste[l]++] = z; });
    return { je, zeichen };
  };
  const lies = ({ je, zeichen }) => {
    let code = 0, erster = 0, index = 0;
    for (let l = 1; l < 16; l++) {
      code |= bits(1);
      if (code - erster < je[l]) return zeichen[index + code - erster];
      index += je[l]; erster = (erster + je[l]) << 1; code <<= 1;
    }
    throw new Error('Karte ist beschädigt');
  };
  const LAENGE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LAENGE_MEHR = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const WEITE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const WEITE_MEHR = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let letzter = 0;
  while (!letzter) {
    letzter = bits(1);
    const art = bits(2);
    if (art === 0) { // ungepackt
      puffer = 0; anzahl = 0;
      const n = ein[pos] | (ein[pos + 1] << 8);
      pos += 4;
      for (let i = 0; i < n; i++) aus.push(ein[pos++]);
      continue;
    }
    if (art === 3) throw new Error('Karte ist beschädigt');
    let zeichenBaum, weitenBaum;
    if (art === 1) {
      zeichenBaum = baum(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)));
      weitenBaum = baum(new Array(30).fill(5));
    } else {
      const nz = bits(5) + 257, nw = bits(5) + 1, nc = bits(4) + 4;
      const c = new Array(19).fill(0);
      [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15].slice(0, nc).forEach((i) => { c[i] = bits(3); });
      const codeBaum = baum(c), l = [];
      while (l.length < nz + nw) {
        const z = lies(codeBaum);
        if (z < 16) { l.push(z); continue; }
        const wert = z === 16 ? l[l.length - 1] : 0;
        let oft = z === 16 ? 3 + bits(2) : z === 17 ? 3 + bits(3) : 11 + bits(7);
        while (oft--) l.push(wert);
      }
      zeichenBaum = baum(l.slice(0, nz));
      weitenBaum = baum(l.slice(nz));
    }
    for (let z = lies(zeichenBaum); z !== 256; z = lies(zeichenBaum)) {
      if (z < 256) { aus.push(z); continue; }
      let n = LAENGE[z - 257] + bits(LAENGE_MEHR[z - 257]);
      const w = lies(weitenBaum);
      let von = aus.length - WEITE[w] - bits(WEITE_MEHR[w]);
      while (n--) aus.push(aus[von++]);
    }
  }
  return new Uint8Array(aus);
}

// ---------- Karte zu einer einzigen Seite machen ----------
async function alsSeite(id, datei) {
  const eintraege = await leseVerzeichnis(datei);
  if (!eintraege) throw new Error('Das ist keine Spielkarte.');
  const text = async (name) => {
    const e = eintraege.get(name);
    if (!e) throw new Error('Der Karte fehlt ' + name);
    const kopf = new DataView(await datei.slice(e.lage, e.lage + 30).arrayBuffer());
    const start = e.lage + 30 + kopf.getUint16(26, true) + kopf.getUint16(28, true);
    const roh = new Uint8Array(await datei.slice(start, start + e.gepackt).arrayBuffer());
    return new TextDecoder().decode(e.art === 0 ? roh : entpacke(roh));
  };
  const skript = (code) => '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</scr' + 'ipt>';
  let html = await text('index.html');
  const muster = /<script\s+src=["']([^"':]+)["']\s*>\s*<\/script>/gi;
  const teile = new Map();
  for (const [, name] of html.matchAll(muster)) teile.set(name, await text(name));
  html = html.replace(muster, (_, name) => skript(teile.get(name)));
  const bruecke = await (await fetch('im-spiel.js', { cache: 'no-cache' })).text();
  const vorweg = skript('window.CoMsoleKarte = ' + JSON.stringify(id) + ';') + skript(bruecke);
  const kopf = html.match(/<head[^>]*>/i);
  return kopf ? html.replace(kopf[0], () => kopf[0] + vorweg) : vorweg + html;
}

// ---------- Regal und Spiel ----------
let laeuft = null, zuletzt = null, laedt = false;

async function starte(id, karte, knopf) {
  if (laedt || laeuft) return;
  laedt = true; melde('Lade ' + karte.titel + ' …');
  try {
    const antwort = await fetch(karte.url, { cache: 'no-cache' });
    if (!antwort.ok) throw new Error('Download fehlgeschlagen (' + antwort.status + ')');
    const seite = await alsSeite(id, await antwort.blob());
    laeuft = document.createElement('iframe');
    laeuft.allow = 'gamepad; autoplay; fullscreen';
    laeuft.srcdoc = seite;
    laeuft.onload = () => laeuft && laeuft.focus();
    $('#spiel').append(laeuft);
    $('#spiel').hidden = false; $('#menue').hidden = true;
    zuletzt = knopf; melde('');
  } catch (e) { melde(karte.titel + ': ' + e.message); }
  laedt = false;
}

function beende() {
  if (!laeuft) return;
  try { laeuft.contentWindow.CoMsoleSpiel.schliessen(); } catch (e) { /* egal */ }
  laeuft.remove(); laeuft = null;
  $('#spiel').hidden = true; $('#menue').hidden = false;
  window.focus(); if (zuletzt) zuletzt.focus();
}
$('#zurueck').onclick = beende;

// ---------- Controller ----------
let vorher = {}, haltStart = 0;
function takt() {
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean);
  if (p) {
    const gedrueckt = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
    const jetzt = { ja: gedrueckt(0), hoch: gedrueckt(12) || p.axes[1] < -.6, runter: gedrueckt(13) || p.axes[1] > .6,
      links: gedrueckt(14) || p.axes[0] < -.6, rechts: gedrueckt(15) || p.axes[0] > .6 };
    const neu = (k) => jetzt[k] && !vorher[k];
    if (laeuft) {
      if (!gedrueckt(9)) haltStart = 0;
      else if (!haltStart) haltStart = Date.now();
      else if (Date.now() - haltStart > 1000) { haltStart = 0; beende(); }
    } else {
      const knoepfe = [...$('#regal').children];
      const i = knoepfe.indexOf(document.activeElement);
      const spalten = knoepfe.filter((k) => k.offsetTop === (knoepfe[0] && knoepfe[0].offsetTop)).length;
      const schritt = neu('links') ? -1 : neu('rechts') ? 1 : neu('hoch') ? -spalten : neu('runter') ? spalten : 0;
      const ziel = i < 0 ? knoepfe[0] : knoepfe[i + schritt];
      if (schritt && ziel) ziel.focus();
      if (neu('ja') && i >= 0) knoepfe[i].click();
    }
    vorher = jetzt;
  }
  requestAnimationFrame(takt);
}

// ---------- Was kann dieser Browser? Zum Abfotografieren, wenn etwas nicht geht ----------
function pruefe() {
  const kann = {
    Controller: !!navigator.getGamepads, 'Service Worker': 'serviceWorker' in navigator, Speicher: (() => { try { return !!localStorage; } catch (e) { return false; } })(),
    Ton: !!(window.AudioContext || window.webkitAudioContext), WebGL: !!document.createElement('canvas').getContext('webgl'),
    WebAssembly: typeof WebAssembly === 'object', Entpacker: typeof DecompressionStream === 'function',
  };
  const stand = () => {
    const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean);
    $('#pruefung').textContent = 'Browser-Check: ' + Object.keys(kann).map((k) => k + (kann[k] ? ' ✓' : ' ✗')).join(' · ')
      + ' · Controller erkannt: ' + (p ? p.id : 'noch nicht (eine Taste drücken)') + ' · ' + navigator.userAgent;
  };
  stand(); setInterval(stand, 1000);
}

(async () => {
  pruefe();
  try {
    const katalog = await (await fetch('katalog.json', { cache: 'no-cache' })).json();
    for (const id of GEHT) {
      const karte = katalog.karten[id];
      if (!karte) continue;
      const knopf = document.createElement('button');
      knopf.textContent = karte.titel;
      knopf.onclick = () => starte(id, karte, knopf);
      $('#regal').append(knopf);
    }
    melde('');
    if ($('#regal').firstChild) $('#regal').firstChild.focus();
  } catch (e) { melde('Katalog nicht geladen: ' + e.message); }
  requestAnimationFrame(takt);
})();
