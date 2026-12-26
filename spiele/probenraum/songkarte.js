/* Songkarte: ein Song als Bild. Vorne das Cover (PNG), hinten dran ein ZIP mit song.json und den vier Spuren als MP3.
   Dieselbe Bauart wie eine Spielkarte, aber ohne Programm darin: Eine Songkarte enthält nur Daten und braucht kein Siegel.
   Aufbau und Gründe stehen in IDEE.md. */
'use strict';
const Songkarte = (() => {
const SR = 44100, FORMAT = 1, MB = 1048576, GRENZE = 80 * MB;
const SPUREN = [['schlagzeug.mp3', 128], ['bass.mp3', 128], ['begleitung.mp3', 128], ['gesang.mp3', 128]];   // Reihenfolge wie die Spuren des Trenners. Unter 128 kbit/s rechnet LAME auf 32 kHz herunter, dann passt der Prüfton nicht mehr

/* ---------- Prüfton: Jeder Browser schneidet am Anfang einer MP3 anders viel ab. Vor jeder Spur liegt darum ein kurzer Ton,
   an dem sie auf das Sample genau ausgerichtet wird. Er fällt beim Einlegen weg. ---------- */
const VOR = 8192, TON_AB = 2048, TON_N = 1024;
const PRUEFTON = Float32Array.from({ length: TON_N }, (_, i) => { const t = i / SR, T = TON_N / SR; return 0.5 * Math.sin(Math.PI * i / TON_N) ** 2 * Math.sin(2 * Math.PI * (600 * t + (5400 / T) * t * t / 2)); });
const mitVorlauf = (x) => { const y = new Float32Array(x.length + VOR + 2304); y.set(PRUEFTON, TON_AB); y.set(x, VOR); return y; };
function anfang(x) {   // wo beginnt der Song in der entpackten Spur?
  let best = -1, wo = 0, laut = 0; for (let i = 0; i < TON_N; i++) laut += PRUEFTON[i] ** 2;
  for (let a = 0; a < Math.min(x.length - TON_N, VOR); a++) { let s = 0, e = 0; for (let i = 0; i < TON_N; i++) { s += x[a + i] * PRUEFTON[i]; e += x[a + i] ** 2; } const k = s / Math.sqrt(laut * e + 1e-9); if (s > 0.3 * laut && k > best) { best = k; wo = a; } }
  if (best < 0.8) throw new Error('kaputt'); return wo - TON_AB + VOR;
}

/* ---------- Packen ---------- */
async function packeSpuren(spuren, melde = () => {}) {
  const anteil = [0, 0, 0, 0], arbeiter = [], packe = async (t, q) => {
    const [l, r] = await t.alles(); return new Promise((ok, nein) => {
      const a = new Worker('mp3.js'); arbeiter.push(a); a.onerror = (e) => nein(new Error(e.message || 'mp3'));
      a.onmessage = ({ data }) => { if (data.fertig) ok(data.fertig); else { anteil[q] = data.anteil; melde(anteil.reduce((x, y) => x + y, 0) / 4); } };
      const L = mitVorlauf(l), R = mitVorlauf(r); a.postMessage({ l: L, r: R, kbps: SPUREN[q][1] }, [L.buffer, R.buffer]);
    });
  };
  try { if (!KLEIN) return await Promise.all(spuren.map(packe)); const aus = []; for (let q = 0; q < 4; q++) { aus.push(await packe(spuren[q], q)); arbeiter[q].terminate(); } return aus; } finally { arbeiter.forEach((a) => a.terminate()); }
}
const dekodiere = async (u) => { let b; try { b = await new OfflineAudioContext(2, 1, SR).decodeAudioData(u.slice().buffer); } catch { throw new Error('kaputt'); } const l = b.getChannelData(0); return [l, b.numberOfChannels > 1 ? b.getChannelData(1) : l]; };
/* Eine ganze Spur entpackt sind bei 7 Minuten 155 MB. Darum geht es in Stücken von 40 Sekunden. Wie viel ein Browser am Anfang eines Stücks
   verschluckt, ist verschieden: Jedes Stück überlappt das vorige, und gleiche MP3-Rahmen ergeben gleiche Zahlen, daran wird es angelegt.
   Passt etwas nicht genau, wird die Spur am Stück entpackt. */
const RAHMEN = 1152, JE = 1531, UEBER = 24;
function rahmen(m) { const o = []; let p = 0; while (p + 4 <= m.length) { if (m[p] !== 255 || (m[p + 1] & 0xfe) !== 0xfa || m[p + 2] >> 4 !== 9 || (m[p + 2] & 12)) return null; o.push(p); p += 417 + (m[p + 2] >> 1 & 1); } o.push(m.length); return o; }
const VERSATZ = {};   // wo das vorige Stück im nächsten endet: ist je Browser fest, nach dem ersten Stück vielleicht anders
async function inStuecken(m, n) {
  const F = rahmen(m), l = [], r = []; if (!F) return null; const N = F.length - 1; let da = 0, ende = null; const spur = [];
  const nimm = (x, y, a, b) => { spur.push(Tonspur.packe(x.subarray(a, b), y.subarray(a, b))); da += b - a; };
  for (let f = 0; f < N && da < n; f += JE) {
    const von = Math.max(0, f - UEBER), [x, y] = await dekodiere(m.subarray(F[von], F[Math.min(N, f + JE)])); let a;
    if (!f) a = anfang(x);
    else {   // ende: die letzten Sekundenteile des vorigen Stücks, 4096 Werte bis zur Stelle „da“
      const M = ende.length, passt = (v) => { if (v < 0 || v + M > x.length) return Infinity; let e = 0; for (let i = 0; i < M; i += 3) { const d = x[v + i] - ende[i]; e += d * d; if (e > 1e-3) return Infinity; } return e; };
      const art = f === JE ? 'erst' : 'dann', versatz = VERSATZ[art] ?? null; let best = versatz === null ? Infinity : passt(versatz), wo = versatz; if (best > 1e-6) for (let v = 0; v < UEBER * RAHMEN + RAHMEN; v++) { const e = passt(v); if (e < best) { best = e; wo = v; } }
      if (best > 1e-4 || (versatz !== null && wo !== versatz)) return null; if (versatz === null) { if (!ende.some((v) => Math.abs(v) > 1e-3)) return null; VERSATZ[art] = wo; } a = wo + M;
    }
    // die letzten Rahmen eines Stücks sind noch nicht fertig überblendet, sie kommen aus dem nächsten
    const letztes = f + JE >= N, b = Math.min(a + n - da, letztes ? x.length : x.length - 4 * RAHMEN); if (!letztes && b - a < 8192) return null; nimm(x, y, a, b); ende = x.slice(b - 4096, b);
  }
  if (da < n) { const s = new Float32Array(n - da); if (s.length > 2 * RAHMEN) return null; spur.push(Tonspur.packe(s, s)); }
  return spur;
}
async function entpackeSpuren({ mp3, n }) {
  const aus = [];
  for (const q of [3, 2, 1, 0]) {   // nacheinander, der Gesang zuerst: Eine lange still beginnende Spur verrät nicht, wie der Browser schneidet
    if (!mp3[q]) continue; const m = mp3[q];
    const st = await inStuecken(m, n).catch((e) => { console.warn('In Stücken entpacken', e); return null; });
    if (st) { aus[q] = await Tonspur.ausTeilen(st); continue; }
    console.warn('Spur am Stück entpackt'); const [l, r] = await dekodiere(m), ab = anfang(l), nimm = (x) => { if (x.length >= ab + n) return x.subarray(ab, ab + n); const y = new Float32Array(n); y.set(x.subarray(ab)); return y; };
    aus[q] = Tonspur.von([nimm(l), nimm(r)]);
  }
  return aus;
}
/* ---------- ZIP, nur abgelegt (MP3 ist schon gepackt) ---------- */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = (u) => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(dateien, versatz) {   // versatz: so lang ist das Bild davor
  const teile = [], liste = []; let o = versatz;
  const kopf = (n, felder) => { const u = new Uint8Array(n), d = new DataView(u.buffer); for (const [ab, lang, w] of felder) lang === 4 ? d.setUint32(ab, w, true) : d.setUint16(ab, w, true); return u; };
  for (const [name, u] of dateien) {
    const nm = new TextEncoder().encode(name), c = crc(u), gem = (ab) => [[ab, 2, 20], [ab + 2, 2, 0x800], [ab + 8, 2, 0x21], [ab + 10, 4, c], [ab + 14, 4, u.length], [ab + 18, 4, u.length], [ab + 22, 2, nm.length]];
    teile.push(kopf(30, [[0, 4, 0x04034b50], ...gem(4)]), nm, u); liste.push(kopf(46, [[0, 4, 0x02014b50], [4, 2, 20], ...gem(6), [42, 4, o]]), nm); o += 30 + nm.length + u.length;
  }
  const lang = liste.reduce((n, x) => n + x.length, 0); return [...teile, ...liste, kopf(22, [[0, 4, 0x06054b50], [8, 2, dateien.length], [10, 2, dateien.length], [12, 4, lang], [16, 4, o]])];
}
function liesZip(u) {
  const d = new DataView(u.buffer, u.byteOffset, u.length); let e = u.length - 22; const tief = Math.max(0, e - 65535); while (e >= tief && d.getUint32(e, true) !== 0x06054b50) e--; if (e < tief || e < 0) return null;
  const n = d.getUint16(e + 10, true), lang = d.getUint32(e + 12, true), ab = e - lang, schub = ab - d.getUint32(e + 16, true), aus = new Map(); let p = ab; if (ab < 0) return null;
  for (let i = 0; i < n && p + 46 <= e; i++) {
    if (d.getUint32(p, true) !== 0x02014b50) return null; const art = d.getUint16(p + 10, true), summe = d.getUint32(p + 16, true), g = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), wo = d.getUint32(p + 42, true) + schub, name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
    if (wo >= 0 && wo + 30 <= u.length) { const start = wo + 30 + d.getUint16(wo + 26, true) + d.getUint16(wo + 28, true); aus.set(name, { art, summe, daten: u.subarray(start, start + g), ganz: start + g <= u.length }); }
    p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  return aus;
}

/* ---------- Songdaten: Eine Karte kommt von fremden Leuten. Übernommen werden nur bekannte Felder mit harmlosem Inhalt. ---------- */
const FELDER = ['titel', 'quelle', 'dauer', 'echt', 'takte', 'zeiten', 'tonart', 'art', 'bpm', 'stil', 'fass', 'aufSchlag', 'gerichtet', 'laut', 'gesangSpur', 'bass', 'mel', 'melGenau', 'drums', 'anschlag', 'text', 'textQuelle', 'textRoh', 'textAus', 'sprache'];
const FREI = new Set(['titel', 'x', 'textQuelle', 'roh', 'w', 'quelle']);   // Freitext, landet immer nur als Text auf der Seite
function sauber(v, name, tiefe = 0) {
  if (v === null || typeof v === 'boolean') return v; if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'string') return FREI.has(name) ? v.slice(0, name === 'roh' ? 60000 : 400) : /^[\w#+\-./ ]{0,20000}$/.test(v) ? v : undefined;
  if (tiefe > 7 || typeof v !== 'object') return undefined; if (Array.isArray(v)) return v.slice(0, 20000).map((x) => { const y = sauber(x, name, tiefe + 1); return y === undefined ? null : y; });
  const o = {}; for (const k of Object.keys(v).slice(0, 200)) { if (!/^[\w-]{1,40}$/.test(k) || k in Object.prototype) continue; const y = sauber(v[k], k, tiefe + 1); if (y !== undefined) o[k] = y; } return o;
}
// Fassungen je Stil: Tempo, Tonart, Instrumente, wer spielt, Variation, Lautstärken. Was nicht stimmt, fällt weg, dann gilt der normale Wert
function pruefeFass(roh) {
  const ding = (x) => x && typeof x === 'object' && !Array.isArray(x), SPUR = ['melodie', 'tasten', 'bass', 'drums'], je = (x, ok) => { const o = {}; if (ding(x)) for (const k of SPUR) if (ok(x[k])) o[k] = x[k]; return Object.keys(o).length ? o : undefined; }, aus = {};
  if (ding(roh)) for (const id in roh) {
    const x = roh[id]; if (!ding(x)) continue;
    const y = { transpo: Number.isInteger(x.transpo) && Math.abs(x.transpo) <= 12 ? x.transpo : 0, tempo: x.tempo >= 0.5 && x.tempo <= 1.5 ? x.tempo : 1 }; if (x.art === 3 || x.art === 4) y.art = x.art;
    if (Number.isInteger(x.variante) && x.variante > 1 && x.variante <= 5) y.variante = x.variante;
    const f = { instr: je(x.instr, (v) => typeof v === 'string' || typeof v === 'number'), quelle: je(x.quelle, (v) => ['original', 'band', 'aus'].includes(v)), laut: je(x.laut, (v) => typeof v === 'number' && v >= 0 && v <= 200) }; for (const k in f) if (f[k]) y[k] = f[k];
    aus[id] = y;
  }
  return aus;
}
function pruefeSong(roh) {
  const s = {}; for (const k of FELDER) if (roh[k] !== undefined) { const y = sauber(roh[k], k); if (y !== undefined) s[k] = y; }
  const zahl = (x) => typeof x === 'number', akkord = (c) => c === null || (c && Number.isInteger(c.r) && c.r >= 0 && c.r < 12);
  if (typeof s.titel !== 'string' || !Array.isArray(s.takte) || !s.takte.length || s.takte.length > 3000 || !s.takte.every((t) => t && Array.isArray(t.c) && t.c.length && t.c.every(akkord) && (t.p === undefined || (Array.isArray(t.p) && t.p.every(zahl))))) throw new Error('kaputt');
  if (!Array.isArray(s.zeiten) || s.zeiten.length < 2 || !s.zeiten.every((z, i) => zahl(z) && (!i || z >= s.zeiten[i - 1])) || ![3, 4].includes(s.art) || !(s.bpm > 20 && s.bpm < 400)) throw new Error('kaputt');
  if (s.tonart && !(Number.isInteger(s.tonart.r) && s.tonart.r >= 0 && s.tonart.r < 12)) throw new Error('kaputt');
  if (s.fass !== undefined) s.fass = pruefeFass(s.fass); s.titel = s.titel.trim() || 'Song'; s.echt = true; return s;
}

/* ---------- Karte schreiben und lesen ---------- */
async function schreibe(song, ton, bild) {   // ton: { mp3: [4], n }, bild: PNG
  const s = {}; for (const k of FELDER) if (song[k] !== undefined) s[k] = song[k];
  const png = new Uint8Array(await bild.arrayBuffer()), kopf = { format: FORMAT, art: 'songkarte', id: song.id, laenge: ton.n, song: s };
  return new Blob([png, ...zip([['song.json', new TextEncoder().encode(JSON.stringify(kopf))], ...SPUREN.map(([name], i) => [name, ton.mp3[i]])], png.length)], { type: 'image/png' });
}
// Gibt { id, song, ton } zurück, oder null, wenn es gar keine Songkarte ist. Beschädigte Karten werfen einen Fehler.
async function lies(datei) {
  if (/^(audio|video)\//.test(datei.type)) return null; if (datei.size > GRENZE) { if (/\.song(\.png)?$/i.test(datei.name)) throw new Error('zu groß'); return null; }
  const u = new Uint8Array(await datei.arrayBuffer()), z = liesZip(u), j = z?.get('song.json'); if (!j) { if (/\.song(\.png)?$/i.test(datei.name) || datei.type === 'image/png') throw new Error('nur Bild'); return null; }
  for (const n of ['song.json', ...SPUREN.map((x) => x[0])]) { const e = z.get(n); if (!e || e.art !== 0 || !e.ganz || crc(e.daten) !== e.summe) throw new Error('kaputt'); }
  let k; try { k = JSON.parse(new TextDecoder().decode(j.daten)); } catch { throw new Error('kaputt'); } if (k.art !== 'songkarte' || !k.song) throw new Error('kaputt'); if (k.format > FORMAT) throw new Error('zu neu');
  if (!Number.isInteger(k.laenge) || k.laenge < SR || k.laenge > 13 * 60 * SR) throw new Error('kaputt');
  return { id: /^[a-z0-9]{6,24}$/.test(k.id) ? k.id : null, song: pruefeSong(k.song), ton: { mp3: SPUREN.map(([n]) => z.get(n).daten.slice()), n: k.laenge } };
}

/* ---------- Cover: Jeder Song zeichnet sein eigenes Bild. Vier Ringe, innen Schlagzeug, außen Gesang, einmal herum ist der ganze Song. ---------- */
async function kurve(spuren, N = 240) {
  const aus = []; for (const t of spuren) {
    const n = t.length, v = []; for (let i = 0; i < N; i += 24) { const von = Math.floor(i * n / N), [l, r] = await t.stueck(von, Math.floor((i + 24) * n / N) - von); for (let j = i; j < i + 24; j++) { const a = Math.floor(j * n / N) - von, b = Math.floor((j + 1) * n / N) - von; let q = 0, z = 0; for (let k = a; k < b; k += 17) { q += l[k] * l[k] + r[k] * r[k]; z++; } v.push(Math.sqrt(q / (2 * z || 1))); } }
    const oben = [...v].sort((a, b) => a - b)[Math.floor(N * 0.97)] || 0; aus.push(v.map((x) => (oben > 1e-3 ? Math.min(1, x / oben) : 0)));
  } return aus;
}
const B = 1000, H = 1400;
function zeichne(c, { titel, zeile, kurven, ton, foto }) {
  c.width = B; c.height = H; const g = c.getContext('2d'), R = 64, F = 56, S = B - 2 * F, schrift = (w, px) => `${w} ${px}px "SF Pro Display","Helvetica Neue","Arial Narrow",system-ui,sans-serif`;
  g.beginPath(); g.roundRect(0, 0, B, H, R); g.clip(); g.fillStyle = '#070707'; g.fillRect(0, 0, B, H);
  const farbe = (h, l = 60, a = 1) => `hsla(${h}, 78%, ${l}%, ${a})`, h0 = ((ton?.r ?? 0) * 7 % 12) * 30 + (ton?.moll ? 200 : 10);   // Nachbarn im Quintenzirkel haben ähnliche Farben
  g.save(); g.beginPath(); g.roundRect(F, F, S, S, 36); g.clip();
  if (foto) { const k = Math.max(S / foto.width, S / foto.height), w = foto.width * k, h = foto.height * k; g.drawImage(foto, F + (S - w) / 2, F + (S - h) / 2, w, h); }
  else {
    const m = F + S / 2, v = g.createRadialGradient(m, m, 40, m, m, S * 0.72); v.addColorStop(0, farbe(h0, 24)); v.addColorStop(1, farbe(h0 + 40, 7)); g.fillStyle = v; g.fillRect(F, F, S, S); g.lineCap = 'round';
    kurven.forEach((k, q) => { const innen = 108 + q * 80; g.strokeStyle = farbe(h0 + q * 28, 58 + q * 5); g.lineWidth = Math.max(3.2, innen * 2 * Math.PI / k.length * 0.56); k.forEach((x, i) => { const w = (i / k.length) * 2 * Math.PI - Math.PI / 2, d = 1 + x * 64; g.globalAlpha = 0.35 + 0.65 * x; g.beginPath(); g.moveTo(m + Math.cos(w) * innen, m + Math.sin(w) * innen); g.lineTo(m + Math.cos(w) * (innen + d), m + Math.sin(w) * (innen + d)); g.stroke(); }); });
    g.globalAlpha = 1; g.fillStyle = '#f5f5f3'; g.beginPath(); g.arc(m, m, 20, 0, 7); g.fill();
  }
  g.restore();
  // Titel: eine oder zwei Zeilen, so groß es geht
  const breite = B - 2 * F, brich = (px) => { g.font = schrift(800, px); const z = ['']; for (const w of titel.split(/\s+/)) { const t = (z[z.length - 1] + ' ' + w).trim(); if (g.measureText(t).width <= breite || !z[z.length - 1]) z[z.length - 1] = t; else z.push(w); } return z; };
  let px = 104, z = brich(px); while (px > 46 && (z.length > 2 || z.some((x) => g.measureText(x).width > breite) || (z.length === 2 && px > 84))) z = brich(px -= 4);
  z = z.slice(0, 2).map((x, i, a) => { const mehr = i === 1 && brich(px).length > 2; let t = x; if (mehr) t += ' …'; while (g.measureText(t).width > breite && t.length > 3) t = t.replace(/ …$/, '').slice(0, -1) + ' …'; return t; });
  g.fillStyle = '#f5f5f3'; g.textBaseline = 'alphabetic'; const unten = 1232; z.forEach((x, i) => g.fillText(x, F - px * 0.04, unten - (z.length - 1 - i) * px * 1.02));
  g.font = schrift(600, 36); g.fillStyle = 'rgba(245,245,243,.66)'; g.fillText(zeile, F, 1290);
  g.font = schrift(700, 27); g.letterSpacing = '3px'; g.fillStyle = farbe(h0, 66); g.fillText('SONGKARTE', F, 1348); g.letterSpacing = '0px'; g.textAlign = 'right'; g.font = schrift(600, 27); g.fillStyle = 'rgba(245,245,243,.5)'; g.fillText('Im Probenraum der CoMsole einlegen', B - F, 1348); g.textAlign = 'left';
}
return { packeSpuren, entpackeSpuren, schreibe, lies, kurve, zeichne };
})();
