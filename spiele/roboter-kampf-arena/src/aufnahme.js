// Replay-Aufnahme: Während des Kampfes läuft im Hintergrund eine Aufnahme mit, die immer nur die letzten 60 Sekunden
// behält. Bild: Die Arena wird 30-mal pro Sekunde in ein festes Format (bis 1080p) kopiert und sofort als H.264
// codiert (WebCodecs) – im Speicher liegen nur die fertigen Pakete, ab einem Schlüsselbild alle 1 s. Ton: Der Ausgang
// des Spiels wird über ein AudioWorklet roh mitgeschnitten und erst beim Speichern zu AAC. Pause zählt nicht mit –
// die 60 Sekunden sind Kampfzeit (die Schlussszene mit dem Jubel zählt mit). Gespeichert wird eine MP4-Datei, die auch QuickTime und das Handy abspielen.

const BEHALTEN = 60; // Sekunden
const FPS = 30;
const SCHLUESSEL = 1; // Sekunden zwischen Schlüsselbildern

// H.264-Profile in der Reihenfolge, in der wir sie probieren (Constrained Baseline: keine B-Bilder, kein ctts nötig)
const CODECS = ['avc1.42e028', 'avc1.42e01f', 'avc1.4d0028'];

export const AUFNAHME_MOEGLICH = typeof window !== 'undefined' && 'VideoEncoder' in window && 'VideoFrame' in window;

// Läuft im Audio-Thread: sammelt den Ausgang in Paketen zu 2048 Frames und schickt sie hinüber
const WORKLET = `
class Mitschnitt extends AudioWorkletProcessor {
  constructor() { super(); this.n = 0; this.l = new Float32Array(2048); this.r = new Float32Array(2048); }
  process(ein) {
    const k = ein[0];
    if (!k || !k.length) return true;
    const l = k[0], r = k[1] || k[0];
    for (let i = 0; i < l.length; i++) {
      this.l[this.n] = l[i]; this.r[this.n] = r[i];
      if (++this.n === 2048) { this.port.postMessage([this.l, this.r], [this.l.buffer, this.r.buffer]); this.l = new Float32Array(2048); this.r = new Float32Array(2048); this.n = 0; }
    }
    return true;
  }
}
registerProcessor('mitschnitt', Mitschnitt);`;

export class Aufnahme {
  constructor() {
    this.bilder = []; // { t (µs), key, daten }
    this.ton = []; // { t (µs), l, r }
    this.uhr = 0; // Aufnahmezeit in s (läuft nur, solange aufgenommen wird)
    this.tonFrames = 0;
    this.laeuft = false;
    this.fehler = null;
  }

  // Sekunden, die gerade im Puffer liegen (höchstens 60)
  get dauer() { return this.bilder.length ? Math.min(BEHALTEN, (this.bilder[this.bilder.length - 1].t - this.bilder[0].t) / 1e6) : 0; }

  // Neuer Kampf: Puffer leeren, Encoder für die aktuelle Fenstergröße einrichten
  async neu(quelle, tonCtx, tonAusgang) {
    if (!AUFNAHME_MOEGLICH) return;
    this.schliessen();
    this.bilder = []; this.ton = [];
    this.uhr = 0; this.letztesBild = -1; this.letzteNr = -1; this.letzterSchluessel = -99; this.tonFrames = 0;
    this.beschreibung = null;
    // Format: Seitenverhältnis des Fensters, höchstens 1080 Zeilen, gerade Maße
    const h = Math.min(1080, Math.max(360, quelle.height || 720)) & ~1;
    const w = Math.min(1920, Math.round(h * (quelle.width || 16) / (quelle.height || 9))) & ~1;
    this.w = w; this.h = h;
    this.leinwand = new OffscreenCanvas(w, h);
    this.zeichner = this.leinwand.getContext('2d', { alpha: false });
    const nr = (this.nr = (this.nr || 0) + 1);
    let konfig = null;
    for (const codec of CODECS) {
      const k = { codec, width: w, height: h, bitrate: h >= 1000 ? 9e6 : 6e6, framerate: FPS, avc: { format: 'avc' }, latencyMode: 'realtime' };
      try { if ((await VideoEncoder.isConfigSupported(k)).supported) { konfig = k; break; } } catch { /* nächstes Profil */ }
    }
    if (nr !== this.nr) return; // schon wieder neu gestartet
    if (!konfig) { this.fehler = 'Dein Browser kann kein H.264 aufnehmen'; return; }
    this.codec = konfig.codec;
    this.encoder = new VideoEncoder({
      output: (chunk, meta) => this.paket(chunk, meta),
      error: (e) => { this.fehler = String(e?.message || e); this.laeuft = false; },
    });
    this.encoder.configure(konfig);
    this.fehler = null;
    this.tonAnschliessen(tonCtx, tonAusgang);
  }

  // Ton einmal pro Audio-Kontext anzapfen (der Kontext lebt das ganze Spiel über)
  async tonAnschliessen(ctx, ausgang) {
    if (!ctx || !ausgang || !ctx.audioWorklet || !('AudioEncoder' in window)) return;
    if (this.tonCtx === ctx) return;
    this.tonCtx = ctx;
    try {
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
      await ctx.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      const knoten = new AudioWorkletNode(ctx, 'mitschnitt', { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit' });
      knoten.port.onmessage = (e) => this.tonPaket(e.data[0], e.data[1]);
      ausgang.connect(knoten);
      this.tonRate = ctx.sampleRate;
      this.tonKnoten = knoten;
    } catch (e) { console.warn('Replay: Ton lässt sich nicht mitschneiden', e); this.tonCtx = null; }
  }

  tonPaket(l, r) {
    if (!this.laeuft || !this.encoder) return;
    this.ton.push({ t: this.tonFrames / this.tonRate * 1e6, l, r });
    this.tonFrames += l.length;
    // Ältestes weg, sobald es vor dem ältesten Bild liegt
    const ab = this.bilder.length ? this.bilder[0].t : this.ton[this.ton.length - 1].t - (BEHALTEN + 2) * 1e6;
    while (this.ton.length > 1 && this.ton[1].t <= ab) this.ton.shift();
  }

  // Ein Bild der Arena (nach dem Rendern aufrufen). echt: vergangene Echtzeit in s. malen(ctx, w, h): Einblendungen darüber
  bild(quelle, echt, malen) {
    if (!this.laeuft || !this.encoder || this.encoder.state !== 'configured') return;
    this.uhr += echt;
    if (this.uhr - this.letztesBild < 1 / FPS - 0.004) return;
    if (this.encoder.encodeQueueSize > 3) return; // Encoder hinkt hinterher: lieber ein Bild auslassen als ruckeln
    // Zeitstempel auf das 30-fps-Raster legen – jedes Rasterfeld höchstens einmal
    const nr = Math.round(this.uhr * FPS);
    if (nr <= this.letzteNr) return;
    this.letzteNr = nr;
    this.letztesBild = this.uhr;
    // „cover“: Fenster füllt das Format, Überstand wird abgeschnitten
    const qw = quelle.width, qh = quelle.height;
    if (!qw || !qh) return;
    const s = Math.max(this.w / qw, this.h / qh);
    const sw = this.w / s, sh = this.h / s;
    const z = this.zeichner;
    z.drawImage(quelle, (qw - sw) / 2, (qh - sh) / 2, sw, sh, 0, 0, this.w, this.h);
    try { malen?.(z, this.w, this.h, { x: (qw - sw) / 2, y: (qh - sh) / 2, s }); } catch { /* Einblendung ist Beiwerk */ }
    const t = Math.round(nr * 1e6 / FPS);
    const frame = new VideoFrame(this.leinwand, { timestamp: t, duration: Math.round(1e6 / FPS) });
    const key = this.uhr - this.letzterSchluessel >= SCHLUESSEL;
    if (key) this.letzterSchluessel = this.uhr;
    this.encoder.encode(frame, { keyFrame: key });
    frame.close();
  }

  paket(chunk, meta) {
    if (meta?.decoderConfig?.description) this.beschreibung = bytes(meta.decoderConfig.description);
    const daten = new Uint8Array(chunk.byteLength);
    chunk.copyTo(daten);
    this.bilder.push({ t: chunk.timestamp, key: chunk.type === 'key', daten });
    if (chunk.type !== 'key') return;
    // Bei jedem Schlüsselbild aufräumen: vorne bleibt das letzte Schlüsselbild, das noch ≥ 60 s zurückreicht
    const grenze = chunk.timestamp - BEHALTEN * 1e6;
    let ab = 0;
    for (let i = 0; i < this.bilder.length; i++) if (this.bilder[i].key && this.bilder[i].t <= grenze) ab = i;
    if (ab > 0) this.bilder.splice(0, ab);
  }

  // Die letzten Sekunden (Standard: alle 60) als MP4 (Blob). Wirft, wenn nichts da ist.
  async alsVideo(sekunden = BEHALTEN) {
    if (!this.encoder) throw new Error(this.fehler || 'Keine Aufnahme');
    await this.encoder.flush();
    const alle = this.bilder.slice();
    if (alle.length < 2 || !this.beschreibung) throw new Error('Noch nichts aufgenommen');
    const ende = alle[alle.length - 1].t;
    let ab = alle.findIndex((b) => b.key);
    for (let i = 0; i < alle.length; i++) if (alle[i].key && alle[i].t <= ende - sekunden * 1e6) ab = i;
    const bilder = alle.slice(ab);
    const start = bilder[0].t;
    const ton = await this.tonCodieren(start, ende + 1e6 / FPS).catch((e) => { console.warn('Replay ohne Ton', e); return null; });
    return new Blob([mp4({ bilder, start, w: this.w, h: this.h, avcC: this.beschreibung, ton })], { type: 'video/mp4' });
  }

  // Roh-Ton ab start (µs) bis ende als AAC codieren
  async tonCodieren(start, ende) {
    if (!this.ton.length || !this.tonRate) return null;
    const rate = this.tonRate;
    const konfig = { codec: 'mp4a.40.2', sampleRate: rate, numberOfChannels: 2, bitrate: 160000 };
    if (!(await AudioEncoder.isConfigSupported(konfig)).supported) return null;
    const pakete = [];
    let asc = null;
    const enc = new AudioEncoder({
      output: (chunk, meta) => {
        if (meta?.decoderConfig?.description) asc = bytes(meta.decoderConfig.description);
        const d = new Uint8Array(chunk.byteLength); chunk.copyTo(d); pakete.push(d);
      },
      error: (e) => console.warn('Replay-Ton', e),
    });
    enc.configure(konfig);
    // Ab dem Bildanfang schneiden; fehlt vorne Ton (Kampf eben erst los), mit Stille auffüllen
    const erstes = this.ton[0].t;
    let pos = 0;
    const stille = Math.max(0, Math.round((erstes - start) / 1e6 * rate));
    const gesamt = Math.round((ende - start) / 1e6 * rate);
    const schreib = (l, r) => {
      const n = l.length, puffer = new Float32Array(n * 2);
      puffer.set(l, 0); puffer.set(r, n);
      enc.encode(new AudioData({ format: 'f32-planar', sampleRate: rate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(pos / rate * 1e6), data: puffer }));
      pos += n;
    };
    for (let rest = Math.min(stille, gesamt); rest > 0; rest -= 2048) { const n = Math.min(2048, rest); schreib(new Float32Array(n), new Float32Array(n)); }
    for (const p of this.ton) {
      if (pos >= gesamt) break;
      let von = 0;
      if (p.t < start) von = Math.round((start - p.t) / 1e6 * rate);
      if (von >= p.l.length) continue;
      const bis = Math.min(p.l.length, von + (gesamt - pos));
      schreib(p.l.subarray(von, bis), p.r.subarray(von, bis));
    }
    await enc.flush();
    enc.close();
    if (!asc || !pakete.length) return null;
    return { pakete, rate, asc };
  }

  schliessen() {
    try { if (this.encoder && this.encoder.state !== 'closed') this.encoder.close(); } catch { /* egal */ }
    this.encoder = null;
  }
}

// Kopie von ArrayBuffer oder Ansicht darauf
const bytes = (d) => (d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)));

// ---------- MP4 schreiben (ftyp, mdat, moov; ein Paket je Chunk) ----------
function mp4({ bilder, start, w, h, avcC, ton }) {
  const VT = 90000; // Zeitbasis Video
  const vDauern = bilder.map((b, i) => Math.max(1, Math.round(((i + 1 < bilder.length ? bilder[i + 1].t : b.t + 1e6 / FPS) - b.t) * VT / 1e6)));
  const vDauer = vDauern.reduce((a, b) => a + b, 0);
  const ftyp = box('ftyp', str('isom'), u32(512), str('isom'), str('iso2'), str('avc1'), str('mp41'));
  // mdat: erst alle Bilder, dann der Ton
  const proben = [...bilder.map((b) => b.daten), ...(ton ? ton.pakete : [])];
  const mdatGroesse = 8 + proben.reduce((a, p) => a + p.length, 0);
  let off = ftyp.length + 8;
  const vOff = bilder.map((b) => { const o = off; off += b.daten.length; return o; });
  const aOff = ton ? ton.pakete.map((p) => { const o = off; off += p.length; return o; }) : [];
  const filmDauer = Math.round(vDauer / VT * 1000);
  const spuren = [spurVideo(1, w, h, avcC, bilder, vDauern, vOff, VT, filmDauer)];
  if (ton) spuren.push(spurTon(2, ton, aOff, Math.min(filmDauer, Math.round(ton.pakete.length * 1024 / ton.rate * 1000))));
  const moov = box('moov', mvhd(filmDauer, spuren.length + 1), ...spuren);
  const kopf = new Uint8Array(8); new DataView(kopf.buffer).setUint32(0, mdatGroesse); kopf.set(str('mdat'), 4);
  return verbinde([ftyp, kopf, ...proben, moov]);
}

function spurVideo(id, w, h, avcC, bilder, dauern, offs, zeitbasis, filmDauer) {
  const eintrag = box('avc1', new Uint8Array(6), u16(1), new Uint8Array(16), u16(w), u16(h), u32(0x00480000), u32(0x00480000), u32(0), u16(1), new Uint8Array(32), u16(0x18), u16(0xffff), box('avcC', avcC));
  const schluessel = bilder.map((b, i) => (b.key ? i + 1 : 0)).filter(Boolean);
  const stbl = box('stbl', voll('stsd', 0, u32(1), eintrag), stts(dauern), voll('stss', 0, u32(schluessel.length), ...schluessel.map(u32)), stsc(), stsz(bilder.map((b) => b.daten.length)), stco(offs));
  const minf = box('minf', voll('vmhd', 1, new Uint8Array(8)), dinf(), stbl);
  const vDauer = dauern.reduce((a, b) => a + b, 0);
  return box('trak', tkhd(id, filmDauer, w, h, 0), box('mdia', mdhd(zeitbasis, vDauer), hdlr('vide', 'Botschmiede Bild'), minf));
}

function spurTon(id, ton, offs, filmDauer) {
  const asc = ton.asc;
  const dsi = desk(5, asc);
  const dcd = desk(4, verbinde([new Uint8Array([0x40, 0x15, 0, 0, 0]), u32(160000), u32(160000), dsi]));
  const es = desk(3, verbinde([u16(0), new Uint8Array([0]), dcd, desk(6, new Uint8Array([2]))]));
  const eintrag = box('mp4a', new Uint8Array(6), u16(1), new Uint8Array(8), u16(2), u16(16), u16(0), u16(0), u32(ton.rate << 16 >>> 0), voll('esds', 0, es));
  const n = ton.pakete.length;
  const stbl = box('stbl', voll('stsd', 0, u32(1), eintrag), stts(new Array(n).fill(1024)), stsc(), stsz(ton.pakete.map((p) => p.length)), stco(offs));
  const minf = box('minf', voll('smhd', 0, u32(0)), dinf(), stbl);
  return box('trak', tkhd(id, filmDauer, 0, 0, 0x0100), box('mdia', mdhd(ton.rate, n * 1024), hdlr('soun', 'Botschmiede Ton'), minf));
}

const MATRIX = [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000];
const mvhd = (dauer, naechste) => voll('mvhd', 0, u32(0), u32(0), u32(1000), u32(dauer), u32(0x00010000), u16(0x0100), new Uint8Array(10), ...MATRIX.map(u32), new Uint8Array(24), u32(naechste));
const tkhd = (id, dauer, w, h, laut) => voll('tkhd', 3, u32(0), u32(0), u32(id), u32(0), u32(dauer), new Uint8Array(8), u16(0), u16(0), u16(laut), u16(0), ...MATRIX.map(u32), u32(w << 16 >>> 0), u32(h << 16 >>> 0));
const mdhd = (zeitbasis, dauer) => voll('mdhd', 0, u32(0), u32(0), u32(zeitbasis), u32(dauer), u16(0x55c4), u16(0));
const hdlr = (art, name) => voll('hdlr', 0, u32(0), str(art), new Uint8Array(12), new TextEncoder().encode(name + '\0'));
const dinf = () => box('dinf', voll('dref', 0, u32(1), voll('url ', 1)));
const stsc = () => voll('stsc', 0, u32(1), u32(1), u32(1), u32(1));
const stsz = (groessen) => voll('stsz', 0, u32(0), u32(groessen.length), ...groessen.map(u32));
const stco = (offs) => voll('stco', 0, u32(offs.length), ...offs.map(u32));
function stts(dauern) {
  const laeufe = [];
  for (const d of dauern) { const l = laeufe[laeufe.length - 1]; if (l && l[1] === d) l[0]++; else laeufe.push([1, d]); }
  return voll('stts', 0, u32(laeufe.length), ...laeufe.flatMap(([n, d]) => [u32(n), u32(d)]));
}
// MPEG-4-Deskriptor (Länge immer in 4 Bytes, das verstehen alle Abspieler)
function desk(tag, inhalt) {
  const n = inhalt.length;
  return verbinde([new Uint8Array([tag, 0x80 | ((n >> 21) & 0x7f), 0x80 | ((n >> 14) & 0x7f), 0x80 | ((n >> 7) & 0x7f), n & 0x7f]), inhalt]);
}

function box(typ, ...teile) {
  const inhalt = verbinde(teile);
  const b = new Uint8Array(8 + inhalt.length);
  new DataView(b.buffer).setUint32(0, b.length);
  b.set(str(typ), 4);
  b.set(inhalt, 8);
  return b;
}
const voll = (typ, flags, ...teile) => box(typ, u32(flags & 0xffffff), ...teile); // Version 0
function u32(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0); return b; }
function u16(n) { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, n & 0xffff); return b; }
const str = (s) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));
function verbinde(teile) {
  const n = teile.reduce((a, t) => a + t.length, 0), aus = new Uint8Array(n);
  let o = 0;
  for (const t of teile) { aus.set(t, o); o += t.length; }
  return aus;
}

// Blob als Datei herunterladen
export function herunterladen(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
