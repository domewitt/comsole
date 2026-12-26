/* Probenraum: große Modelle und Speicher.
   Trenner zerlegt einen Song in vier Spuren (Demucs, siehe trenner.LIZENZ.txt), Ablage behält Mitschnitt und Spuren auf dem Gerät,
   ORT ist die gemeinsame Laufzeit für alle Netze. Nichts davon verlässt das Gerät. */
'use strict';
// Das Modell (90 MB) passt nicht in eine Karte (höchstens 30 MB). Es liegt auf der CoMsole-Seite, in drei Teilen,
// wird beim ersten Trennen einmal geladen, an der Prüfsumme erkannt und im Browser behalten.
const MODELL = {
  name: 'htdemucs-1', teile: 3, groesse: 90561274, sha256: 'a2dca63f06fe4a9a5a9cc04116283b3fc78ac9effc7852fbfe76deaab1836cfb',
  // In der CoMsole liegt die Karte unter …/spiel/<id>/, die Seite selbst eine Ebene über „spiel“; beim Entwickeln im Repo unter /docs/
  basis() { const h = location.href; for (const k of ['/spiel/', '/presse-vorschau/']) if (h.includes(k)) return h.split(k)[0] + '/modelle/'; return new URL('/docs/modelle/', h).href; },
  // Test: ?modell=<Adresse einer ganzen .onnx-Datei>
  adressen() { const a = ADRESSE.get('modell'); return a ? [a] : Array.from({ length: this.teile }, (_, i) => this.basis() + `${this.name}.teil${i + 1}`); },
};
// Text-Modelle (Whisper tiny), liegen wie der Trenner auf der CoMsole-Seite und werden einmal geladen
const TEXTMODELL = {
  'whisper-tiny-encoder.liedohr': { groesse: 8845478, sha256: '20d243b97b9a38a194d687a03afa6c0e82ea6d3df9cdd4f0b61d23ff418245a7' },
  'whisper-tiny-decoder.liedohr': { groesse: 24472201, sha256: '13e3b674b528afc5f14725e44c7259cfa951d510fb90c602864ad05bf56a9cd1' },
  'whisper-merges.txt': { groesse: 493869, sha256: '2df2990a395e35e8dfbc7511e08c12d56018d8d04691e0133e5d63b21e154dc6' },
};
async function holeModellDatei(name, melde) {
  const d = TEXTMODELL[name], schluessel = new URL(`probenraum-${name}`, location.href).href;
  let speicher = null; try { speicher = await caches.open('probenraum-modelle'); } catch { /* kein Cache erlaubt */ }
  if (speicher) { const da = await speicher.match(schluessel); if (da) return new Uint8Array(await da.arrayBuffer()); }
  if (!navigator.onLine) throw new Error('offline');
  const a = await fetch(MODELL.basis() + name); if (!a.ok) throw new Error('kein Modell');
  const bytes = new Uint8Array(d.groesse), leser = a.body.getReader(); let da = 0;
  for (;;) { const { done, value } = await leser.read(); if (done) break; if (da + value.length > bytes.length) throw new Error('Modell kaputt'); bytes.set(value, da); da += value.length; melde(da / d.groesse); }
  const summe = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (x) => x.toString(16).padStart(2, '0')).join('');
  if (da !== d.groesse || summe !== d.sha256) throw new Error('Modell kaputt');
  if (speicher) try { await speicher.put(schluessel, new Response(bytes)); } catch (e) { console.warn('Modell nicht abgelegt', e); }
  return bytes;
}
// Sprache eines Liedtexts grob an häufigen Wörtern erkennen (sonst rät das Modell selbst)
function textSprache(text) {
  const w = (text.toLowerCase().match(/[a-zäöüßéèàñíóúç']+/g) || []), z = { de: 0, en: 0, es: 0, fr: 0 };
  const L = { de: 'ich du und der die das nicht ist ein mir mich dich wir', en: 'the you and i to me my it is in your that', es: 'el la que y de no me te yo tu es en', fr: 'le la les je tu et de que pas un une est' };
  for (const k in L) { const m = new Set(L[k].split(' ')); for (const x of w) if (m.has(x)) z[k]++; }
  const best = Object.keys(z).sort((a, b) => z[b] - z[a])[0];
  return w.length > 20 && z[best] > w.length * 0.08 ? best : null;
}
const KLEIN = matchMedia('(pointer: coarse)').matches;   // Handy und Tablet: wenig Speicher, eins nach dem anderen
const Ablage = {
  db: null,
  oeffne() { return this.db || (this.db = new Promise((ok, nein) => { const r = indexedDB.open('probenraum', 1); r.onupgradeneeded = () => r.result.createObjectStore('mix'); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); })); },
  async tu(modus, f) { const db = await this.oeffne(); return new Promise((ok, nein) => { const tx = db.transaction('mix', modus), r = f(tx.objectStore('mix')); tx.oncomplete = () => ok(r.result); tx.onerror = tx.onabort = () => nein(tx.error || new Error('Speicher')); }); },
  lege(id, v) { return this.tu('readwrite', (x) => x.put(v, id)); },
  hole(id) { return this.tu('readonly', (x) => x.get(id)); },
  weg(id) { return Promise.all([this.tu('readwrite', (x) => x.delete(id)), this.tu('readwrite', (x) => x.delete(id + ':spuren')), this.tu('readwrite', (x) => x.delete(id + ':karte'))]).catch(() => {}); },
  // Zerlegte Spuren sind groß (rund 40 MB je Minute): Behalten werden sie für die letzten Songs, ältere entstehen neu aus dem Mitschnitt
  async legeSpuren(id, spuren, behalte = KLEIN ? 2 : 6) {
    try {
      const k = (await this.tu('readonly', (x) => x.getAllKeys())).filter((x) => String(x).endsWith(':spuren') && x !== id + ':spuren'); let zeiten = {}; try { zeiten = JSON.parse(localStorage.getItem('spurenZeit') || '{}'); } catch { /* egal */ }
      k.sort((x, y) => (zeiten[x] || 0) - (zeiten[y] || 0)); while (k.length >= behalte) await this.tu('readwrite', (x) => x.delete(k.shift()));
      await this.lege(id + ':spuren', spuren.map((t) => ({ blob: t.blob, mass: t.mass }))); this.benutzt(id);
      // Aus der Datenbank zurückgeholt liegt ein Blob auf der Platte statt im Speicher
      const x = await this.hole(id + ':spuren'); spuren.forEach((t, q) => { t.blob = x[q].blob; });
    } catch (e) { console.warn('Spuren nicht abgelegt', e); }
    return spuren;
  },
  // Umgerechnete Fassungen einer Spur, gelten nur bis zum Schließen
  async aufPlatte(t) { const k = 'kurz:' + Math.random().toString(36).slice(2); try { await this.lege(k, t.blob); t.blob = await this.hole(k); t.kurz = k; } catch (e) { console.warn('Fassung bleibt im Speicher', e); } if (t.weg) this.vergiss(t); },
  vergiss(t) { t.weg = true; if (t.kurz) { const k = t.kurz; t.kurz = null; this.tu('readwrite', (x) => x.delete(k)).catch(() => {}); } },
  raeumeAuf() { return this.tu('readwrite', (x) => x.delete(IDBKeyRange.bound('kurz:', 'kurz:\uffff'))).catch(() => {}); },
  benutzt(id) { try { const z = JSON.parse(localStorage.getItem('spurenZeit') || '{}'); z[id + ':spuren'] = Date.now(); localStorage.setItem('spurenZeit', JSON.stringify(z)); } catch { /* egal */ } },
  // Gibt vier Tonspuren zurück. Bis 0.27 lagen sie als Zahlenreihen ab, die werden einmal umgelegt
  async holeSpuren(id) {
    const x = await this.hole(id + ':spuren').catch(() => null); if (x?.[0]?.blob) { this.benutzt(id); return x.map((t) => new Tonspur(t.blob, t.mass)); }
    if (x) { const aus = []; while (x.length) aus.push(Tonspur.von(x.shift().map(zuFloat))); return this.legeSpuren(id, aus); }
    const k = await this.hole(id + ':karte').catch(() => null); if (!k) return null;
    try { return await this.legeSpuren(id, await Songkarte.entpackeSpuren(k)); } catch (e) { console.warn('Songkarte', e); return null; }
  },
  // Der ganze Song: der Mitschnitt, bei einer eingelegten Songkarte die Summe ihrer Spuren
  async holeMix(id) {
    const m = await this.hole(id); if (m) return m; const st = await this.holeSpuren(id); if (!st) return null;
    const l = new Float32Array(st[0].length), r = new Float32Array(l.length); for (const p of st) { const [x, y] = await p.alles(); for (let i = 0; i < l.length; i++) { l[i] += x[i]; r[i] += y[i]; } } return { l: zuInt16(l), r: zuInt16(r) };
  },
};
const zuInt16 = (x) => { const y = new Int16Array(x.length); for (let i = 0; i < y.length; i++) y[i] = Math.max(-1, Math.min(1, x[i])) * 32767; return y; };
const zuFloat = (x) => { const y = new Float32Array(x.length); for (let i = 0; i < y.length; i++) y[i] = x[i] / 32768; return y; };
const skripte = {}; const ladeSkript = (d) => skripte[d] || (skripte[d] = new Promise((ok, nein) => { const x = document.createElement('script'); x.src = d; x.onload = ok; x.onerror = () => { delete skripte[d]; nein(new Error(d + ' fehlt')); }; document.head.append(x); }));
// ONNX-Laufzeit (für Trenner, Takt-, Akkord- und Textmodell), einmal geladen
const ORT = {
  bereit: null,
  laden() {
    return this.bereit || (this.bereit = (async () => {
      if (!window.ort) await ladeSkript('ort.webgpu.min.js');
      ort.env.wasm.wasmPaths = new URL('./', location.href).href;
      // Die Laufzeit liegt gezippt bei (7 statt 29 MB) und wird hier entpackt
      const w = await fetch('ort-wasm-simd-threaded.asyncify.wasm.gz'); if (!w.ok) throw new Error('keine Laufzeit');
      ort.env.wasm.wasmBinary = this.wasm = await new Response(w.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
    })().catch((e) => { this.bereit = null; throw e; }));
  },
  async sitzung(bytes, name, nurWasm) {
    await this.laden();
    for (const ep of [!nurWasm && 'gpu' in navigator ? 'webgpu' : null, 'wasm'].filter(Boolean)) {
      try { return await ort.InferenceSession.create(bytes, { executionProviders: [ep], graphOptimizationLevel: 'all' }); } catch (e) { console.warn(name, ep, e); }
    }
    throw new Error('keine Rechenart');
  },
};
// Kleine Netze auf mehrere Hintergrund-Arbeiter verteilt. Sieht nach außen aus wie eine ORT-Sitzung, nimmt aber mehrere Stücke zugleich.
const Netze = {
  arbeiter: null, nr: 0, offen: new Map(),
  frage(a, d) { return new Promise((ok, nein) => { const id = ++this.nr; this.offen.set(id, { ok, nein }); a.postMessage({ ...d, id }); }); },
  async hole(modelle) {   // { name: bytes } → { name: sitzung }
    await ORT.laden(); const zahl = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 2, navigator.deviceMemory && navigator.deviceMemory < 4 ? 1 : 4));
    try {
      this.arbeiter = Array.from({ length: zahl }, () => { const a = new Worker('netz.js'); a.onmessage = (e) => { const x = this.offen.get(e.data.id); this.offen.delete(e.data.id); if (x) e.data.fehler ? x.nein(new Error(e.data.fehler)) : x.ok(e.data); }; a.onerror = (e) => { for (const x of this.offen.values()) x.nein(new Error(e.message || 'Arbeiter')); this.offen.clear(); }; return a; });
      const s = {}; for (const name in modelle) s[name] = { viele: zahl };
      await Promise.all(this.arbeiter.map(async (a) => { await this.frage(a, { wasm: ORT.wasm }); for (const name in modelle) { const r = await this.frage(a, { netz: name, modell: modelle[name] }); s[name].inputNames = r.ein; s[name].outputNames = r.aus; } }));
      const frei = [...this.arbeiter], wartend = [];
      for (const name in s) s[name].run = async (ein) => { const x = Object.values(ein)[0], a = frei.pop() || await new Promise((ok) => wartend.push(ok)); try { return (await this.frage(a, { netz: name, daten: x.data, form: x.dims })).aus; } finally { const n = wartend.shift(); n ? n(a) : frei.push(a); } };
      return s;
    } catch (e) { console.warn('Arbeiter', e); this.schliesse(); const s = {}; for (const name in modelle) s[name] = await ORT.sitzung(modelle[name], name, true); return s; }
  },
  schliesse() { this.arbeiter?.forEach((a) => a.terminate()); this.arbeiter = null; this.offen.clear(); },
};
const Trenner = (() => {
  const SR = 44100, N = 4096, HOP = 1024, BINS = 2048, L = 343980, LE = Math.ceil(L / HOP);
  const rev = new Uint32Array(N), cos = new Float64Array(N / 2), sin = new Float64Array(N / 2);
  { const b = Math.log2(N); for (let i = 0; i < N; i++) { let r = 0; for (let k = 0; k < b; k++) r |= ((i >> k) & 1) << (b - 1 - k); rev[i] = r; }
    for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N); } }
  function fft(re, im, invers) {
    for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    const vz = invers ? 1 : -1;
    for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, st = N / len;
      for (let i = 0; i < N; i += len) for (let k = 0; k < h; k++) { const wr = cos[k * st], wi = vz * sin[k * st], a = i + k, b = a + h;
        const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  }
  const FENSTER = Float64Array.from({ length: N }, (_, n) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n / N));
  const spiegeln = (x, links, rechts) => { const n = x.length, y = new Float32Array(n + links + rechts); for (let i = 0; i < y.length; i++) { let j = i - links; if (j < 0) j = -j; if (j >= n) j = 2 * (n - 1) - j; y[i] = x[j]; } return y; };
  // Spektrum wie Demucs: [4][2048][336], Kanal 0 Re/Im, Kanal 1 Re/Im
  function spek(kanaele) {
    const aus = new Float32Array(4 * BINS * LE), re = new Float64Array(N), im = new Float64Array(N), norm = 1 / Math.sqrt(N);
    kanaele.forEach((x, c) => {
      const pad = HOP / 2 * 3, y = spiegeln(spiegeln(x, pad, pad + LE * HOP - x.length), N / 2, N / 2);
      for (let t = 0; t < LE; t++) { const a = (t + 2) * HOP;
        for (let n = 0; n < N; n++) { re[n] = y[a + n] * FENSTER[n]; im[n] = 0; }
        fft(re, im, false);
        for (let k = 0; k < BINS; k++) { aus[((c * 2) * BINS + k) * LE + t] = re[k] * norm; aus[((c * 2 + 1) * BINS + k) * LE + t] = im[k] * norm; } }
    });
    return aus;
  }
  // Spektrum einer Quelle und eines Kanals zurück in den Ton
  function ispek(sp, s, c) {
    const T = LE + 4, pad = HOP / 2 * 3, gesamt = (T - 1) * HOP + N, y = new Float64Array(gesamt), wsum = new Float64Array(gesamt);
    const re = new Float64Array(N), im = new Float64Array(N), basis = s * 4 * BINS * LE, skal = Math.sqrt(N) / N;
    for (let f = 0; f < T; f++) {
      const t = f - 2;
      if (t >= 0 && t < LE) {
        re.fill(0); im.fill(0);
        for (let k = 0; k < BINS; k++) { re[k] = sp[basis + ((c * 2) * BINS + k) * LE + t]; im[k] = sp[basis + ((c * 2 + 1) * BINS + k) * LE + t]; }
        for (let k = 1; k < N / 2; k++) { re[N - k] = re[k]; im[N - k] = -im[k]; }
        im[0] = 0; re[N / 2] = 0; im[N / 2] = 0;
        fft(re, im, true);
        for (let n = 0; n < N; n++) y[f * HOP + n] += re[n] * skal * FENSTER[n];
      }
      for (let n = 0; n < N; n++) wsum[f * HOP + n] += FENSTER[n] * FENSTER[n];
    }
    const aus = new Float32Array(L);
    for (let i = 0; i < L; i++) { const j = N / 2 + pad + i, w = wsum[j]; aus[i] = w > 1e-11 ? y[j] / w : 0; }
    return aus;
  }
  let sitzung = null;
  return {
    SR,
    // Modell aus dem Browser-Speicher, sonst einmal laden (mit Internet) und ablegen
    async modell(melde) {
      const test = !!ADRESSE.get('modell'), schluessel = new URL(`probenraum-${MODELL.name}`, location.href).href;
      let speicher = null; try { speicher = await caches.open('probenraum-modelle'); } catch { /* kein Cache erlaubt */ }
      if (speicher && !test) { const da = await speicher.match(schluessel); if (da) return new Uint8Array(await da.arrayBuffer()); }
      if (!navigator.onLine) throw new Error('offline');
      melde('lädt Trenner 0 %');
      const bytes = new Uint8Array(test ? 0 : MODELL.groesse), teile = []; let da = 0;
      for (const adresse of MODELL.adressen()) {
        const a = await fetch(adresse); if (!a.ok) throw new Error('kein Modell');
        const leser = a.body.getReader();
        for (;;) {
          const { done, value } = await leser.read(); if (done) break;
          if (test) teile.push(value); else { if (da + value.length > bytes.length) throw new Error('Modell kaputt'); bytes.set(value, da); }
          da += value.length; if (!test) melde(`lädt Trenner ${Math.round(da / MODELL.groesse * 100)} %`);
        }
      }
      if (test) { const b = new Uint8Array(da); let o = 0; for (const t of teile) { b.set(t, o); o += t.length; } return b; }
      const summe = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (x) => x.toString(16).padStart(2, '0')).join('');
      if (da !== MODELL.groesse || summe !== MODELL.sha256) throw new Error('Modell kaputt');
      if (speicher) try { await speicher.put(schluessel, new Response(bytes)); } catch (e) { console.warn('Modell nicht abgelegt', e); }
      return bytes;
    },
    sitzung(melde) {
      return sitzung || (sitzung = (async () => ORT.sitzung(await this.modell(melde), 'Trenner'))().catch((e) => { sitzung = null; throw e; }));
    },
    // Stereo-Ton (44,1 kHz) in vier Spuren zerlegen: [[l, r] Schlagzeug, Bass, Rest, Gesang]
    async trenne(kl, kr, melde) {
      const s = await this.sitzung(melde), n = kl.length, kan = [kl, kr];
      let summe = 0, quad = 0; for (let i = 0; i < n; i++) { const v = (kl[i] + kr[i]) / 2; summe += v; quad += v * v; }
      const mittel = summe / n, std = Math.sqrt(quad / n - mittel * mittel) || 1;
      const aus = [0, 1, 2, 3].map(() => [new Float32Array(n), new Float32Array(n)]), gew = new Float32Array(n);
      const rampe = new Float32Array(L); for (let i = 0; i < L; i++) rampe[i] = i < L / 2 ? i + 1 : L - i; const rmax = L / 2; for (let i = 0; i < L; i++) rampe[i] /= rmax;
      const schritt = Math.floor(L * 0.75), zahl = Math.max(1, Math.ceil(Math.max(0, n - L) / schritt) + 1);
      for (let a = 0, nr = 0; ; a += schritt, nr++) {
        melde(`zerlegt ${Math.round(nr / zahl * 100)} %`);
        await new Promise((weiter) => setTimeout(weiter));
        const l = Math.min(L, n - a), stueck = kan.map((x) => { const y = new Float32Array(L); for (let i = 0; i < l; i++) y[i] = (x[a + i] - mittel) / std; return y; });
        const mag = spek(stueck), mix = new Float32Array(2 * L); mix.set(stueck[0]); mix.set(stueck[1], L);
        const r = await s.run({ mix: new ort.Tensor('float32', mix, [1, 2, L]), mag: new ort.Tensor('float32', mag, [1, 4, BINS, LE]) });
        const sp = await r.spek.getData(), zeit = await r.zeit.getData();
        r.spek.dispose?.(); r.zeit.dispose?.();
        for (let q = 0; q < 4; q++) for (let c = 0; c < 2; c++) {
          const y = ispek(sp, q, c), zz = zeit.subarray((q * 2 + c) * L, (q * 2 + c + 1) * L), z = aus[q][c];
          for (let i = 0; i < l; i++) z[a + i] += (y[i] + zz[i]) * rampe[i];
        }
        for (let i = 0; i < l; i++) gew[a + i] += rampe[i];
        if (a + L >= n) break;
      }
      for (const q of aus) for (const z of q) for (let i = 0; i < n; i++) z[i] = z[i] / (gew[i] || 1) * std + mittel;
      return aus;
    },
  };
})();
