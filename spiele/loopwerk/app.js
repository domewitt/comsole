// Loopwerk – Loop-Studio für die CoMsole
//
// Aufbau dieser Datei:
//   1. Grundlagen (Adressen, Runde, Speicher)
//   2. Projekt: Tempo, Tonart, Spuren, Teile, Folge
//   3. Ton: Knoten, Spuren rechnen (Tempo, Tonart, Autotune)
//   4. Transport: Taktgeber, der Loops, Beat, Pads und Auto-Effekte plant (auch fürs Speichern als WAV)
//   5. Aufnehmen: Mikrofon im Takt, Mitschnitt von YouTube/SoundCloud/Bibliothek
//   6. Quellen: YouTube, SoundCloud, freie Musik (Openverse, Internet Archive), Datei, Starter-Klänge
//   7. Zuschnitt: Ausschnitt wählen, auf Takte einrasten
//   8. Blätter: Spur bearbeiten, Tonart, Teil anfügen, Menü
//   9. Oberfläche zeichnen
//  10. Runde: bis zu 4 Leute bauen gemeinsam
//  11. Bedienung: Controller, Tastatur, Touch
//  12. Kartenbild (?bild) und Start
//
// Netzprotokoll der Runde (Platz 0 = Gastgeber rechnet den Takt):
//   alle → alle      sende { t:'set', p:[pfad], v, d }   eine Änderung am Projekt (d:1 = löschen)
//   alle → alle      sende { t:'q', id, i, n, d }        Ton einer Spur in Stücken (base64, 24 kHz mono)
//   Gast → Gastgeber sende { t:'hallo' }                 bitte Stand schicken
//   Gastgeber → Gast sende { t:'stand', S }              ganzes Projekt (ohne Ton)
//   Gast → Gastgeber sende { t:'tr', a, m, c }           Play/Stopp
//   Gast → Gastgeber sende { t:'pad', p, v, rec }        ein Pad-Schlag
//   Gastgeber → alle funke { t:'pos', l, i, s, m }       wo der Song gerade ist (5× pro Sekunde)
'use strict';

// ================= 1. Grundlagen =================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const SUCHE = new URLSearchParams(location.search);
const BILD = SUCHE.has('bild'), TEST = SUCHE.has('test'), STUMM = SUCHE.has('stumm');
const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], namen: {}, sende() {}, funke() {} };
const NETZ = !!window.CoMsoleRunde;
const GAST = () => NETZ && runde.ich !== 0;
const SPIELERFARBEN = ['#ff4f8b', '#4dd6ff', '#ffcf4d', '#8cff6b'];
const SPURFARBEN = ['#ff5a5a', '#ffb340', '#ffe14d', '#8cff6b', '#3dffc8', '#5ad1ff', '#7b8cff', '#d36bff', '#ff5ac8'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const neueId = () => Math.random().toString(36).slice(2, 8) + runde.ich;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NOTEN = ['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'B', 'H'];
const tonartName = (t) => (t ? (t.modus === 'moll' ? NOTEN[t.grund].toLowerCase() + '-Moll' : NOTEN[t.grund] + '-Dur') : 'Tonart ?');

let hinweisZeit = null;
function hinweis(text, ms = 3400) {
  const h = $('#hinweis'); h.textContent = text; h.classList.add('da');
  clearTimeout(hinweisZeit); hinweisZeit = setTimeout(() => h.classList.remove('da'), ms);
}

const lies = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Speicher voll oder gesperrt */ } };

// Ton der Spuren ist zu groß für localStorage: IndexedDB „comsole-loopwerk“ (laut REGELN erlaubt)
const DB = (() => {
  let db = null;
  const auf = () => db || (db = new Promise((ok, no) => {
    const r = indexedDB.open('comsole-loopwerk', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('quellen');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const tx = async (modus, f) => {
    const d = await auf();
    return new Promise((ok, no) => { const t = d.transaction('quellen', modus); const r = f(t.objectStore('quellen')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); });
  };
  return {
    hol: (id) => tx('readonly', (s) => s.get(id)).catch(() => null),
    leg: (id, x) => tx('readwrite', (s) => s.put(x, id)).catch(() => {}),
    weg: (id) => tx('readwrite', (s) => s.delete(id)).catch(() => {}),
  };
})();

// ================= 2. Projekt =================
const TEILARTEN = {
  intro: { name: 'Intro', takte: 4, stufe: 1 },
  strophe: { name: 'Strophe', takte: 8, stufe: 2 },
  refrain: { name: 'Refrain', takte: 8, stufe: 2 },
  bridge: { name: 'Bridge', takte: 4, stufe: 1 },
  ende: { name: 'Ende', takte: 4, stufe: 1 },
};
const LAENGEN = [1, 2, 4, 8, 12, 16];

function neuerTeil(art) { return { id: neueId(), art, takte: TEILARTEN[art].takte, stufe: TEILARTEN[art].stufe, loops: {}, pads: [] }; }
function neuesProjekt() {
  const t = ['intro', 'strophe', 'refrain', 'ende'].map(neuerTeil), teile = {};
  for (const x of t) teile[x.id] = x;
  const [i, s, r, e] = t.map((x) => x.id);
  return { v: 1, bpm: 100, tonart: null, stil: 'boombap', autoFx: true, loops: {}, teile, folge: [i, s, r, s, r, e] };
}
let S = (!GAST() && lies('stand', null)) || neuesProjekt();
function heile() {
  S.loops = S.loops || {}; S.teile = S.teile || {};
  S.folge = (S.folge || []).filter((id) => S.teile[id]);
  if (!S.folge.length) { const n = neuerTeil('strophe'); S.teile[n.id] = n; S.folge = [n.id]; }
  for (const t of Object.values(S.teile)) { t.loops = t.loops || {}; t.pads = t.pads || []; }
  cur = clamp(cur, 0, S.folge.length - 1);
}
let cur = 0; // gewählte Stelle in der Folge
heile();
const teilJetzt = () => S.teile[S.folge[clamp(cur, 0, S.folge.length - 1)]];
const einst = Object.assign({ metronom: false, tonHier: false, raster: true, latenz: 0, einzaehlen: 1, aufLaenge: 2 }, lies('einst', {}));
const merkEinst = () => schreib('einst', einst);

// Name eines Teils: „Strophe“, bei zwei verschiedenen Strophen „Strophe A“ und „Strophe B“
function teilName(teil) {
  const gleich = [...new Set(S.folge)].filter((id) => S.teile[id].art === teil.art);
  const n = TEILARTEN[teil.art].name;
  return gleich.length > 1 ? `${n} ${'ABCDEFGH'[gleich.indexOf(teil.id)] || ''}` : n;
}

// Jede Änderung am Projekt geht hier durch: anwenden, speichern, an die Runde schicken
function setzePfad(pfad, wert, loeschen) {
  let o = S;
  for (let i = 0; i < pfad.length - 1; i++) { if (o[pfad[i]] == null || typeof o[pfad[i]] !== 'object') o[pfad[i]] = {}; o = o[pfad[i]]; }
  const k = pfad[pfad.length - 1];
  if (loeschen) delete o[k]; else o[k] = wert;
}
let speicherZeit = null;
function speichern() { if (GAST()) return; clearTimeout(speicherZeit); speicherZeit = setTimeout(() => schreib('stand', S), 300); }
function setze(pfad, wert) {
  const weg = wert === undefined;
  setzePfad(pfad, weg ? null : JSON.parse(JSON.stringify(wert)), weg);
  nachAenderung(pfad);
  if (NETZ) runde.sende({ t: 'set', p: pfad, v: weg ? null : wert, d: weg ? 1 : 0 });
}
function nachAenderung(pfad) {
  heile(); speichern(); pruefeRender(); zeichneSpaeter();
  const tippt = pfad[pfad.length - 1] === 'name' || pfad[pfad.length - 1] === 'vol';
  if (blattSpurEl && spurId && !tippt) { if (S.loops[spurId]) inhalt(blattSpurEl, spurHtml()); }
  if (blattTeilEl && pfad[0] !== 'bpm') blattTeil();
  if (pfad[0] === 'bpm') tempoAnzeigen();
  if (pfad[0] === 'bpm') tempoGeaendert();
}

// ================= 3. Ton =================
let ac = null, G = null;
function audio() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) { hinweis('Dieser Browser kann keinen Ton.'); return null; }
    ac = new C({ latencyHint: 'interactive' });
    G = baueKnoten(ac, ac.destination);
    pruefeRender(true);
  }
  try { if (navigator.audioSession && !mikStrom) navigator.audioSession.type = 'playback'; } catch { /* egal */ }
  if (ac.state !== 'running' && !STUMM) ac.resume().catch(() => {});
  iphoneWach();
  return ac;
}
// iPhone: ein stummes, laufendes <audio> schaltet die Seite auf Medienwiedergabe,
// sonst schluckt der Stummschalter Beats und Loops (Kniff aus Handshake)
let iosWach = null;
function iphoneWach() {
  if (iosWach) return;
  try {
    const sr = 8000, n = sr / 2, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
    const w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    iosWach = document.createElement('audio'); iosWach.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
    iosWach.loop = true; iosWach.setAttribute('playsinline', ''); iosWach.volume = 0.01;
    const p = iosWach.play(); if (p && p.catch) p.catch(() => { iosWach = null; });
  } catch { iosWach = null; }
}

// Knoten: Loops → Filter (Intro) → Musik (Ende blendet aus) → Master → Kompressor
function baueKnoten(ctx, ziel) {
  const master = ctx.createGain(); master.gain.value = 0.85;
  const komp = ctx.createDynamicsCompressor();
  komp.threshold.value = -12; komp.ratio.value = 4; komp.attack.value = 0.004; komp.release.value = 0.2;
  master.connect(komp).connect(ziel);
  const musik = ctx.createGain(); musik.connect(master);
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 20000; filter.Q.value = 0.8;
  const loops = ctx.createGain(); loops.connect(filter).connect(musik);
  const trommeln = ctx.createGain(); trommeln.gain.value = 0.8; trommeln.connect(musik);
  const fx = ctx.createGain(); fx.gain.value = 0.75; fx.connect(master);
  const klick = ctx.createGain(); klick.gain.value = 0.6; klick.connect(ziel);
  return { ctx, master, musik, filter, loops, trommeln, fx, klick, aktiv: new Map() };
}

const QUELLE = new Map();  // id → Float32Array (DSP.SR, mono): der Ausschnitt mit etwas Rand
const FERTIG = new Map();  // id → { buf, bpm, schl, welle }: fertig gerechnet fürs Projekt
const RECHNET = new Set();

// Halbtöne, um die eine Spur verschoben wird: Tonart angleichen + eigene Verschiebung
function wirkHalb(l) { return (l.anpassen && l.tonart && S.tonart ? DSP.abstand(l.tonart, S.tonart) : 0) + (l.halb || 0); }
function schluessel(l) { return [S.bpm, l.a, l.b, l.ziel, wirkHalb(l), l.autotune, S.tonart ? S.tonart.grund + S.tonart.modus : '-'].join('|'); }

let rechenZeit = null;
function pruefeRender(sofort) { clearTimeout(rechenZeit); rechenZeit = setTimeout(rechneNaechste, sofort ? 0 : 350); }
function rechneNaechste() {
  if (!ac) return; // erst nach der ersten Eingabe
  for (const l of Object.values(S.loops)) {
    const f = FERTIG.get(l.id);
    if (!QUELLE.has(l.id) || (f && f.schl === schluessel(l))) continue;
    RECHNET.add(l.id); zeichneSpaeter();
    setTimeout(() => {
      try { rechne(l); } catch (e) { console.error('Spur rechnen', e); }
      RECHNET.delete(l.id); zeichneSpaeter(); rechenZeit = setTimeout(rechneNaechste, 10);
    }, 30);
    return;
  }
}
function rechne(l) {
  const q = QUELLE.get(l.id); if (!q) return;
  let seg = q.subarray(clamp(Math.round(l.a * DSP.SR), 0, q.length - 1), clamp(Math.round(l.b * DSP.SR), 1, q.length));
  const halb = wirkHalb(l);
  if (l.autotune) {
    const ziel = S.tonart || l.tonart || { grund: 0, modus: 'dur' };
    seg = DSP.autotune(seg, { grund: (((ziel.grund - halb) % 12) + 12) % 12, modus: ziel.modus }, l.autotune);
  }
  const len = Math.max(64, Math.round(((l.ziel * 240) / S.bpm) * ac.sampleRate));
  const d = DSP.wandle(seg, len, halb, ac.sampleRate);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  buf.getChannelData(0).set(d);
  FERTIG.set(l.id, { buf, bpm: S.bpm, schl: schluessel(l), welle: wellenform(d, 48) });
}
function wellenform(d, n) {
  const w = new Float32Array(n), st = d.length / n;
  for (let i = 0; i < n; i++) { let m = 0; for (let j = Math.floor(i * st); j < Math.floor((i + 1) * st); j += 8) m = Math.max(m, Math.abs(d[j])); w[i] = m; }
  return w;
}
function tempoGeaendert() {
  // Laufende Loops sofort mitziehen (klingt kurz etwas höher/tiefer), neu gerechnet wird gleich danach
  if (G) for (const [id, a] of G.aktiv) { const f = FERTIG.get(id); if (f) a.src.playbackRate.setValueAtTime(S.bpm / f.bpm, ac.currentTime); }
}

// ================= 4. Transport =================
const T = { laeuft: false, modus: 'teil', k: 0, kBasis: 0, startPos: 0, tNaechst: 0, verlauf: [], skip: new Set(), wechsel: null, fertig: false, endeBei: 0 };
const schrittDauer = () => 15 / S.bpm; // ein Sechzehntel

// Wo im Song ist Schritt k? → { i: Stelle in der Folge, teil, s: Schritt im Teil }
function wo(k) {
  if (T.modus === 'teil') {
    const i = clamp(T.startPos, 0, S.folge.length - 1), teil = S.teile[S.folge[i]], L = teil.takte * 16;
    return { i, teil, s: ((k % L) + L) % L };
  }
  let rest = k;
  for (let i = T.startPos; i < S.folge.length; i++) { const teil = S.teile[S.folge[i]], L = teil.takte * 16; if (rest < L) return { i, teil, s: rest }; rest -= L; }
  return null;
}

// Plant einen Schritt: Loops starten/stoppen, Beat, eingetrommelte Pads, Auto-Effekte.
// Z sind die Knoten (live oder beim Speichern), song: im Song-Modus (Ende blendet aus, Riser vor dem Refrain).
function plane(Z, pos, t, d, song, live) {
  const ctx = Z.ctx, teil = pos.teil, s = pos.s, L = teil.takte * 16;
  if (s === 0) {
    Z.filter.frequency.cancelScheduledValues(t); Z.musik.gain.cancelScheduledValues(t);
    if (S.autoFx && teil.art === 'intro') { Z.filter.frequency.setValueAtTime(420, t); Z.filter.frequency.exponentialRampToValueAtTime(18000, t + L * d); }
    else Z.filter.frequency.setValueAtTime(20000, t);
    if (S.autoFx && song && teil.art === 'ende') { Z.musik.gain.setValueAtTime(1, t); Z.musik.gain.linearRampToValueAtTime(0.0001, t + L * d); }
    else Z.musik.gain.setValueAtTime(1, t);
    if (S.autoFx && teil.art === 'refrain' && teil.stufe) KLANG.spiele(ctx, Z.trommeln, 'becken', t, 0.6);
  }
  if (S.autoFx && song && pos.naechste && pos.naechste.art === 'refrain' && pos.naechste !== teil && s === L - 16) KLANG.spiele(ctx, Z.fx, 'riser', t, 0.55, 16 * d);

  for (const l of Object.values(S.loops)) {
    const f = FERTIG.get(l.id), an = !!teil.loops[l.id], akt = Z.aktiv.get(l.id);
    if (!an || !f) { if (akt && akt.bis > t + 0.001) stoppeQuelle(akt, t); if (akt) Z.aktiv.delete(l.id); continue; }
    const LL = Math.max(1, Math.round(l.ziel * 16)), im = s % LL;
    const laeuftNoch = akt && akt.bis > t + 0.001 && akt.teil === teil.id;
    if (im === 0) { if (akt && akt.bis > t + 0.001) stoppeQuelle(akt, t); starteQuelle(Z, l, f, t, 0, Math.min(LL, L - s) * d, teil.id); }
    else if (!laeuftNoch) starteQuelle(Z, l, f, t, im * d, Math.min(LL - im, L - s) * d, teil.id);
  }

  const swing = s % 2 === 1 ? (KLANG.STILE[S.stil]?.swing || 0) * d * 2 : 0;
  for (const [pad, v] of KLANG.beatSchritt(S.stil, teil.stufe, s)) KLANG.spiele(ctx, Z.trommeln, pad, t + swing, v);
  for (const h of teil.pads) {
    if (Math.floor(h[0]) !== s) continue;
    if (live && T.skip.delete(teil.id + ':' + s + ':' + h[1])) continue;
    const dj = KLANG.PADS.find((p) => p.id === h[1])?.art === 'dj';
    KLANG.spiele(ctx, dj ? Z.fx : Z.trommeln, h[1], t + (h[0] - s) * d, h[2]);
  }
}
function starteQuelle(Z, l, f, t, offset, dauer, teilId) {
  const ctx = Z.ctx, src = ctx.createBufferSource(), g = ctx.createGain(), rate = S.bpm / f.bpm;
  src.buffer = f.buf; src.playbackRate.value = rate; g.gain.value = l.vol ?? 0.9;
  src.connect(g).connect(Z.loops);
  const v = (l.versatz || 0) / 1000;
  let t0 = t, off = offset * rate;
  if (v > 0) t0 += v; else off += -v * rate;
  try { src.start(t0, Math.max(0, Math.min(off, f.buf.duration - 0.001))); src.stop(t + dauer + 0.005); } catch { /* zu spät */ }
  Z.aktiv.set(l.id, { src, g, bis: t + dauer, teil: teilId });
}
function stoppeQuelle(a, t) {
  try { a.g.gain.setTargetAtTime(0, t, 0.006); a.src.stop(t + 0.05); } catch { /* schon aus */ }
  a.bis = t;
}

// Taktgeber: plant immer 120 ms im Voraus (läuft weiter, wenn die Bildschleife pausiert)
function takt() {
  if (!ac) return;
  if (A.aktiv && A.ende && ac.currentTime > A.ende + latenz() + 0.2) aufnahmeFertig();
  if (A.aktiv && !A.frei && !A.ende && ac.currentTime - latenz() > A.start + 16 * 16 * schrittDauer()) aufnahmeStopp();
  if (!T.laeuft) return;
  if (T.fertig) { if (ac.currentTime > T.endeBei + 0.2) stoppe(); return; }
  const d = schrittDauer();
  while (T.tNaechst < ac.currentTime + 0.12) {
    const k = T.k;
    if (k < 0) {
      if (k % 4 === 0) KLANG.klick(ac, G.klick, T.tNaechst, k % 16 === 0);
      T.verlauf.push({ k, t: T.tNaechst, i: T.startPos, s: k, L: 16 });
    } else {
      let pos = wo(k - T.kBasis);
      if (pos && T.modus === 'teil' && T.wechsel != null && pos.s % 16 === 0) {
        T.startPos = T.wechsel; T.wechsel = null; T.kBasis = k; pos = wo(0);
      }
      if (!pos) { T.fertig = true; T.endeBei = T.tNaechst; break; }
      pos.naechste = T.modus === 'song' ? S.teile[S.folge[pos.i + 1]] : null;
      plane(G, pos, T.tNaechst, d, T.modus === 'song', true);
      if ((einst.metronom || A.aktiv) && pos.s % 4 === 0) KLANG.klick(ac, G.klick, T.tNaechst, pos.s % 16 === 0);
      T.verlauf.push({ k, t: T.tNaechst, i: pos.i, s: pos.s, L: pos.teil.takte * 16 });
    }
    if (T.verlauf.length > 80) T.verlauf.shift();
    T.tNaechst += d; T.k++;
  }
}
setInterval(takt, 25);

const hoerVerzug = () => (ac ? ac.outputLatency || ac.baseLatency || 0.01 : 0);
// Wo ist der Song in dem Moment, den man gerade hört?
function posJetzt() {
  if (!T.laeuft || !ac) return null;
  const t = ac.currentTime - hoerVerzug();
  for (let j = T.verlauf.length - 1; j >= 0; j--) {
    const e = T.verlauf[j];
    if (e.t <= t) return { ...e, f: e.s + (t - e.t) / schrittDauer() };
  }
  return null;
}

// vorzaehlen: so viele Takte Klicks vor dem eigentlichen Anfang
function starte(modus, vorzaehlen = 0, ab = cur, schritt = 0) {
  if (!audio()) return;
  if (T.laeuft) stoppe(true);
  Object.assign(T, { modus, startPos: ab, kBasis: 0, k: vorzaehlen ? -16 * vorzaehlen : Math.floor(schritt), tNaechst: ac.currentTime + 0.06, verlauf: [], wechsel: null, fertig: false, laeuft: true });
  if (schritt % 1) { T.k = Math.ceil(schritt); T.tNaechst += (T.k - schritt) * schrittDauer(); }
  T.skip.clear();
  pruefeRender(true); zeichneSpaeter(); netzPos(true);
}
function stoppe(still) {
  T.laeuft = false; T.fertig = false;
  if (ac && G) {
    const t = ac.currentTime;
    for (const a of G.aktiv.values()) stoppeQuelle(a, t);
    G.aktiv.clear();
    G.filter.frequency.cancelScheduledValues(t); G.filter.frequency.setValueAtTime(20000, t);
    G.musik.gain.cancelScheduledValues(t); G.musik.gain.setValueAtTime(1, t);
  }
  if (A.aktiv && !A.frei && !still) {
    if (ac && ac.currentTime - latenz() > A.start + 0.5) { if (!A.ende) aufnahmeStopp(); aufnahmeFertig(); } else aufnahmeAbbrechen('Aufnahme abgebrochen.');
  }
  zeichneSpaeter(); netzPos(true);
}
function playTaste() {
  audio();
  if (GAST()) { runde.sende({ t: 'tr', a: HP.l ? 'stopp' : 'play', m: T.modus, c: cur }, 0); return; }
  if (T.laeuft) stoppe(); else starte(T.modus);
}
function modusWahl(m) {
  if (GAST()) { T.modus = m; runde.sende({ t: 'tr', a: 'modus', m, c: cur }, 0); zeichneSpaeter(); return; }
  const lief = T.laeuft; T.modus = m;
  if (lief) starte(m);
  zeichneSpaeter();
}
// Teil wählen: im Teil-Modus wechselt die Wiedergabe am nächsten Takt, im Song-Modus springt sie hin
function waehleTeil(i) {
  cur = clamp(i, 0, S.folge.length - 1);
  if (!GAST() && T.laeuft) { if (T.modus === 'teil') T.wechsel = cur; else starte('song'); }
  zeichneSpaeter();
  const el = $(`#teile [data-i="${cur}"]`); if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// Song als WAV: derselbe Plan im OfflineAudioContext
async function songSpeichern() {
  if (!audio()) return;
  for (const l of Object.values(S.loops)) { const f = FERTIG.get(l.id); if (QUELLE.has(l.id) && (!f || f.schl !== schluessel(l))) rechne(l); }
  const d = schrittDauer();
  let schritte = 0; for (const id of S.folge) schritte += S.teile[id].takte * 16;
  const sr = ac.sampleRate, off = new OfflineAudioContext(2, Math.ceil((schritte * d + 2.5) * sr), sr);
  const Zo = baueKnoten(off, off.destination);
  let t = 0.05;
  for (let i = 0; i < S.folge.length; i++) {
    const teil = S.teile[S.folge[i]], L = teil.takte * 16;
    for (let s = 0; s < L; s++) { plane(Zo, { i, teil, s, naechste: S.teile[S.folge[i + 1]] }, t, d, true, false); t += d; }
  }
  hinweis('Song wird gemischt …', 8000);
  const buf = await off.startRendering();
  await sichern(DSP.wav(buf), 'loopwerk-song.wav');
}
async function sichern(blob, name) {
  const datei = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [datei] })) {
    try { await navigator.share({ files: [datei], title: name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try {
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 8000); hinweis('Gespeichert: ' + name);
  } catch { hinweis('Speichern geht hier nicht.'); }
}

// ================= 5. Aufnehmen =================
// A: eine laufende Aufnahme. Im Takt (Mikrofon, startet am nächsten Takt, endet am Taktende)
// oder frei (Mitschnitt von YouTube, SoundCloud, Bibliothek, danach Zuschnitt).
const A = { aktiv: false, frei: false, start: 0, ende: null, takte: 0, bloecke: [], knoten: null, teilI: 0, quelle: null, spieler: null };
let mikStrom = null, tabStrom = null;
const latenz = () => hoerVerzug() + 0.015 + (einst.latenz || 0) / 1000;

async function mikrofon(roh) {
  const art = roh ? 'roh' : 'singen';
  try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch { /* egal */ }
  if (mikStrom && mikStrom.art === art && mikStrom.s.active) return mikStrom.s;
  if (mikStrom) mikStrom.s.getTracks().forEach((t) => t.stop());
  // Singen: Echo-Unterdrückung an (der Beat aus dem Lautsprecher bleibt draußen).
  // Mitschneiden über Lautsprecher: aus, sonst löscht der Browser genau die Musik.
  const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !roh, noiseSuppression: false, autoGainControl: false } });
  mikStrom = { art, s }; return s;
}
const kannTab = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !matchMedia('(pointer: coarse)').matches;
async function tabTon() {
  if (tabStrom && tabStrom.getAudioTracks().some((t) => t.readyState === 'live')) return tabStrom;
  const s = await navigator.mediaDevices.getDisplayMedia({
    video: true, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include', surfaceSwitching: 'exclude',
  });
  if (!s.getAudioTracks().length) { s.getTracks().forEach((t) => t.stop()); throw new Error('ohne Ton'); }
  tabStrom = s; return s;
}

function mitschnittStart(strom) {
  const src = ac.createMediaStreamSource(strom), node = ac.createScriptProcessor(2048, 1, 1), still = ac.createGain();
  still.gain.value = 0; A.bloecke = [];
  node.onaudioprocess = (e) => {
    const d = e.inputBuffer.getChannelData(0), n = d.length / ac.sampleRate;
    // Der Block wurde ungefähr zwei Blocklängen vor seiner Abspielzeit aufgenommen
    const t = e.playbackTime != null ? e.playbackTime - 2 * n : ac.currentTime - n;
    A.bloecke.push({ t, d: d.slice() });
    if (A.frei && A.bloecke.length % 8 === 0) zeigeBand();
  };
  src.connect(node).connect(still).connect(ac.destination);
  A.knoten = { src, node, still };
}
function mitschnittEnde() {
  if (!A.knoten) return;
  try { A.knoten.src.disconnect(); A.knoten.node.disconnect(); A.knoten.still.disconnect(); } catch { /* egal */ }
  A.knoten.node.onaudioprocess = null; A.knoten = null;
}
function mitschnittDaten(von, bis) {
  const sr = ac.sampleRate, n = Math.max(1, Math.round((bis - von) * sr)), out = new Float32Array(n);
  for (const b of A.bloecke) {
    const o = Math.round((b.t - von) * sr);
    for (let j = 0; j < b.d.length; j++) { const i = o + j; if (i >= 0 && i < n) out[i] = b.d[j]; }
  }
  return out;
}
function zeigeBand() {
  const b = $('#aufnahmeBand');
  if (!A.aktiv) { b.hidden = true; return; }
  b.hidden = false;
  if (A.frei) { const sek = A.bloecke.length * 2048 / ac.sampleRate; b.innerHTML = `● Mitschnitt ${sek.toFixed(0)} s<br><small>hier tippen: fertig</small>`; return; }
  const jetzt = ac.currentTime - latenz(), tk = schrittDauer() * 16;
  let html;
  if (jetzt < A.start) html = `<b>${Math.ceil((A.start - jetzt) / (schrittDauer() * 4))}</b>einzählen …`;
  else {
    const t = Math.min(Math.floor((jetzt - A.start) / tk) + 1, A.takte || 99);
    html = A.takte ? `<b>${t} / ${A.takte}</b>● Aufnahme · hier tippen: Stopp` : `<b>${t}</b>● Takt ${t} · hier tippen: Stopp am Taktende`;
  }
  if (b.innerHTML !== html) b.innerHTML = html;
}

// Die rote Taste: läuft eine Aufnahme, stoppt sie. Sonst kommt das Blatt mit Einzählen und Länge.
function recTaste() {
  if (A.aktiv) return A.frei ? freiStopp() : aufnahmeStopp();
  blattAufnahme();
}
// Im Takt einsingen oder einspielen: einst.einzaehlen Takte vorzählen, einst.aufLaenge Takte lang (0 = bis Stopp)
async function aufnahme() {
  if (!audio() || A.aktiv) return;
  let s; try { s = await mikrofon(false); } catch { return hinweis('Kein Mikrofon – bitte im Browser erlauben.'); }
  if (GAST()) { // Gäste: frei aufnehmen, dann auf das Tempo zuschneiden
    A.quelle = { art: 'mikro', titel: 'Aufnahme' };
    mitschnittStart(s); Object.assign(A, { aktiv: true, frei: true, spieler: null }); zeigeBand(); zeichneSpaeter();
    return;
  }
  mitschnittStart(s);
  const n = einst.einzaehlen, d = schrittDauer(), tk = 16 * d;
  Object.assign(A, { aktiv: true, frei: false, ende: null, takte: 0, teilI: cur });
  if (!T.laeuft) { starte('teil', n); A.start = T.tNaechst + n * tk; }
  else { // am nächsten Taktanfang, plus die Takte zum Einzählen
    const e = T.verlauf[T.verlauf.length - 1];
    if (!e) A.start = T.tNaechst + tk;
    else { const bis = e.k < 0 ? -e.k : 16 - (e.s % 16); A.start = e.t + bis * d; A.teilI = e.k < 0 ? T.startPos : e.i; }
    A.start += n * tk;
  }
  if (einst.aufLaenge) { A.takte = einst.aufLaenge; A.ende = A.start + A.takte * tk; }
  zeigeBand(); zeichneSpaeter();
}
function aufnahmeStopp() {
  const tk = schrittDauer() * 16, jetzt = ac.currentTime - latenz();
  if (jetzt < A.start + 0.25) return aufnahmeAbbrechen('Aufnahme abgebrochen.');
  const e = (jetzt - A.start) / tk;
  // Länge = so viele Takte, wie man aufgenommen hat. Knapp über einen Takt hinaus zählt nicht.
  A.takte = clamp(e < 1 ? 1 : e - Math.floor(e) < 0.3 ? Math.floor(e) : Math.ceil(e), 1, 16);
  A.ende = A.start + A.takte * tk;
  zeigeBand();
}
function aufnahmeAbbrechen(text) {
  mitschnittEnde(); A.aktiv = false; A.ende = null; zeigeBand(); zeichneSpaeter();
  if (text) hinweis(text);
}
function aufnahmeFertig() {
  if (!A.ende) { // 16 Takte voll oder Transport gestoppt
    A.takte = 16; A.ende = A.start + 16 * schrittDauer() * 16;
  }
  const lat = latenz(), x = mitschnittDaten(A.start + lat, A.ende + lat);
  mitschnittEnde(); A.aktiv = false; zeigeBand();
  const y = DSP.normalisiere(DSP.resample(x, ac.sampleRate, DSP.SR));
  if (DSP.spitze(x) < 0.003) { hinweis('Da war nichts zu hören – ist das Mikrofon an?'); A.ende = null; zeichneSpaeter(); return; }
  const n = Object.values(S.loops).filter((l) => l.quelle?.art === 'mikro').length + 1;
  const l = neueSpur({ x: y, a: 0, b: y.length / DSP.SR, takte: A.takte, quelle: { art: 'mikro', titel: 'Eigene Aufnahme' }, name: 'Aufnahme ' + n, teilI: A.teilI, tempoBekannt: true });
  A.ende = null;
  hinweis(`${l.name}: ${A.takte} ${A.takte === 1 ? 'Takt' : 'Takte'} – läuft schon mit.`);
}

// Freier Mitschnitt (Quelle spielt, wir hören mit) → danach Zuschnitt
async function freiStart(weg, spieler, quelle) {
  if (!audio()) return;
  if (A.aktiv) return;
  if (T.laeuft && !GAST()) stoppe(); // sonst nimmt der Mitschnitt den eigenen Beat mit auf
  let s;
  try { s = weg === 'tab' ? await tabTon() : await mikrofon(true); }
  catch (e) {
    if (weg === 'tab') { hinweis('Tab-Ton nicht freigegeben – ich nehme das Mikrofon. (Beim Teilen „Tab-Audio teilen“ anhaken.)', 5000); return freiStart('mikro', spieler, quelle); }
    return hinweis('Kein Mikrofon – bitte im Browser erlauben.');
  }
  mitschnittStart(s);
  Object.assign(A, { aktiv: true, frei: true, quelle, spieler });
  try { spieler && spieler.play(); } catch { /* manche Spieler wollen einen eigenen Tipp */ }
  zeigeBand(); zeichneSpaeter(); zeichneNetzKnoepfe();
}
function freiStopp() {
  const x = A.bloecke.length ? mitschnittDaten(A.bloecke[0].t, A.bloecke[A.bloecke.length - 1].t + 2048 / ac.sampleRate) : new Float32Array(1);
  mitschnittEnde(); A.aktiv = false; zeigeBand();
  try { A.spieler && A.spieler.pause(); } catch { /* egal */ }
  if (DSP.spitze(x) < 0.003) { hinweis('Im Mitschnitt war nichts zu hören.'); zeichneSpaeter(); zeichneNetzKnoepfe(); return; }
  zuschnitt(DSP.resample(x, ac.sampleRate, DSP.SR), A.quelle || { art: 'mikro', titel: 'Mitschnitt' });
}

// Legt eine Spur an. x = ganze Quelle (DSP.SR), a/b = Loop darin in Sekunden, takte = Länge des Loops
function neueSpur({ x, a, b, takte, quelle, name, tonart, teilI, tempoBekannt }) {
  const rand = 3, c0 = Math.max(0, a - rand), c1 = Math.min(x.length / DSP.SR, b + rand);
  const q = x.slice(Math.floor(c0 * DSP.SR), Math.ceil(c1 * DSP.SR));
  if (tonart === undefined) {
    const seg = x.subarray(Math.floor(a * DSP.SR), Math.ceil(b * DSP.SR));
    tonart = DSP.tonart(seg.length > DSP.SR * 2 ? seg : q);
  }
  const erste = !Object.keys(S.loops).length, id = neueId();
  if (erste && !tempoBekannt) {
    let bpm = (takte * 240) / (b - a);
    if (bpm >= 55 && bpm <= 190) { setze(['bpm'], Math.round(bpm)); hinweis(`Tempo übernommen: ${Math.round(bpm)} BPM`); }
  }
  if (!S.tonart && tonart) { setze(['tonart'], { grund: tonart.grund, modus: tonart.modus }); setTimeout(() => hinweis(`Tonart erkannt: ${tonartName(tonart)} – alle Spuren passen sich an.`), 1500); }
  const l = {
    id, name: name || quelle.titel || 'Spur', farbe: SPURFARBEN[Object.keys(S.loops).length % SPURFARBEN.length], von: runde.ich, quelle,
    a: a - c0, b: b - c0, takte, ziel: takte, tonart: tonart ? { grund: tonart.grund, modus: tonart.modus } : null, anpassen: !!tonart, halb: 0, autotune: 0, vol: 0.9, versatz: 0,
  };
  QUELLE.set(id, q); DB.leg(id, q);
  setze(['loops', id], l);
  // Die erste Spur spielt überall, jede weitere erst im gewählten Teil
  const teile = erste ? Object.keys(S.teile) : [S.folge[clamp(teilI ?? cur, 0, S.folge.length - 1)]];
  for (const tid of teile) setze(['teile', tid, 'loops', id], true);
  if (NETZ) sendeQuelle(id);
  pruefeRender(true);
  return l;
}
function spurWeg(id) {
  for (const t of Object.values(S.teile)) if (t.loops[id]) setze(['teile', t.id, 'loops', id], undefined);
  setze(['loops', id], undefined);
  QUELLE.delete(id); FERTIG.delete(id); DB.weg(id);
}

// ================= 6. Quellen =================
function dekodiere(ab) {
  return new Promise((ok, no) => { const p = audio().decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });
}
function ytId(s) {
  s = (s || '').trim();
  const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(s) ? s : null;
}
const istSC = (s) => /soundcloud\.com\//i.test(s || '') || /on\.soundcloud\.com/i.test(s || '');
const istDatei = (s) => /^https?:\/\/\S+\.(mp3|ogg|oga|wav|m4a|flac|opus|webm)(\?|$)/i.test(s || '');

function ladeSkript(src, fertig) {
  return new Promise((ok, no) => {
    if (fertig()) return ok();
    const s = document.createElement('script'); s.src = src;
    s.onload = () => { const warte = () => (fertig() ? ok() : setTimeout(warte, 50)); warte(); };
    s.onerror = () => no(new Error('netz'));
    document.head.appendChild(s);
  });
}
let ytLaden = null;
function ladeYT() {
  if (!ytLaden) ytLaden = new Promise((ok, no) => {
    if (window.YT && window.YT.Player) return ok();
    const vorher = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (vorher) vorher(); ok(); };
    ladeSkript('https://www.youtube.com/iframe_api', () => !!(window.YT && window.YT.Player)).catch((e) => { ytLaden = null; no(e); });
  });
  return ytLaden;
}
const ladeSC = () => ladeSkript('https://w.soundcloud.com/player/api.js', () => !!(window.SC && window.SC.Widget));

// Ein Spieler im Blatt „Aus dem Netz“: { play(), pause(), titel }
let netzSpieler = null;
async function netzLaden(link) {
  const box = $('#netzBox'); if (!box) return;
  netzSpieler = null; box.hidden = false; box.className = 'spieler-box'; box.innerHTML = '';
  if (!navigator.onLine) { hinweis('Kein Internet – YouTube und SoundCloud brauchen Netz.'); return; }
  if (istDatei(link)) { box.hidden = true; return dateiVonNetz(link, { art: 'link', titel: link.split('/').pop(), link }); }
  const id = ytId(link);
  if (id) {
    const ziel = document.createElement('div'); box.appendChild(ziel);
    try { await ladeYT(); } catch { return hinweis('YouTube lädt nicht. Ist Internet da?'); }
    const yt = new YT.Player(ziel, {
      videoId: id, playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: { onError: (e) => hinweis(e.data === 150 || e.data === 101 ? 'Dieses Video darf nicht eingebettet werden – nimm eine Lyric- oder Audio-Version.' : 'Video lässt sich nicht abspielen.', 5000) },
    });
    netzSpieler = { art: 'yt', link: 'https://youtu.be/' + id, play: () => yt.playVideo(), pause: () => yt.pauseVideo(), titel: () => { try { return yt.getVideoData().title; } catch { return 'YouTube'; } } };
  } else if (istSC(link)) {
    box.classList.add('sc');
    const f = document.createElement('iframe');
    f.allow = 'autoplay'; f.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(link) + '&auto_play=false&hide_related=true&show_comments=false&show_reposts=false&visual=false';
    box.appendChild(f);
    try { await ladeSC(); } catch { return hinweis('SoundCloud lädt nicht. Ist Internet da?'); }
    const w = window.SC.Widget(f); let titel = 'SoundCloud';
    w.bind(window.SC.Widget.Events.READY, () => w.getCurrentSound((s) => { if (s) titel = `${s.title} – ${s.user && s.user.username}`; }));
    netzSpieler = { art: 'sc', link, play: () => w.play(), pause: () => w.pause(), titel: () => titel };
  } else { box.hidden = true; hinweis('Das ist kein YouTube- oder SoundCloud-Link.'); }
  zeichneNetzKnoepfe();
}

// Freie Musik: Openverse (Jamendo, Freesound, ccMixter, Wikimedia …) und Internet Archive
async function bibliothekSuche(wo, frage) {
  const liste = $('#treffer'); if (!liste) return;
  if (!navigator.onLine) { liste.innerHTML = '<p class="leise">Kein Internet – die Bibliothek braucht Netz.</p>'; return; }
  liste.innerHTML = '<p class="leise">Suche …</p>';
  try {
    let t = [];
    if (wo === 'ov') {
      const r = await (await fetch('https://api.openverse.org/v1/audio/?page_size=20&q=' + encodeURIComponent(frage))).json();
      t = (r.results || []).filter((x) => x.url).map((x) => ({
        titel: x.title || 'ohne Titel', urheber: x.creator || '', lizenz: ((x.license || '').toUpperCase() + ' ' + (x.license_version || '')).trim(),
        lizenzUrl: x.license_url, link: x.foreign_landing_url || x.url, url: x.url, dauer: x.duration ? x.duration / 1000 : 0, art: 'ov', woher: x.provider || x.source,
      }));
    } else {
      const q = `(${frage}) AND mediatype:audio`;
      const r = await (await fetch('https://archive.org/advancedsearch.php?rows=20&output=json&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=licenseurl&q=' + encodeURIComponent(q))).json();
      t = ((r.response && r.response.docs) || []).map((x) => ({
        titel: [].concat(x.title || 'ohne Titel')[0], urheber: [].concat(x.creator || '')[0], lizenz: x.licenseurl ? 'CC' : 'siehe Archiv', lizenzUrl: x.licenseurl,
        link: 'https://archive.org/details/' + x.identifier, ia: x.identifier, art: 'ia', woher: 'Internet Archive',
      }));
    }
    BIB.treffer = t;
    liste.innerHTML = t.length ? t.map((x, i) => `<div><button data-a="bibHoer" data-i="${i}" aria-label="Anhören">▶</button><span>${esc(x.titel)}<small>${esc(x.urheber)}${x.urheber ? ' · ' : ''}${esc(x.lizenz)}${x.dauer ? ' · ' + Math.round(x.dauer) + ' s' : ''} · ${esc(x.woher || '')}</small></span><button data-a="bibNimm" data-i="${i}" class="akz">Nehmen</button></div>`).join('') : '<p class="leise">Nichts gefunden. Anderes Wort?</p>';
  } catch { liste.innerHTML = '<p class="leise">Die Suche klappt gerade nicht. Ist Internet da?</p>'; }
}
const BIB = { wo: 'ov', treffer: [], hoer: null };
async function bibUrl(x) {
  if (x.url) return x.url;
  const m = await (await fetch('https://archive.org/metadata/' + encodeURIComponent(x.ia))).json();
  const f = (m.files || []).find((d) => /mp3$/i.test(d.name) && !/_64kb|sample/i.test(d.name)) || (m.files || []).find((d) => /\.(mp3|ogg)$/i.test(d.name));
  if (!f) throw new Error('keine Tondatei');
  x.url = 'https://archive.org/download/' + encodeURIComponent(x.ia) + '/' + f.name.split('/').map(encodeURIComponent).join('/');
  return x.url;
}
async function bibHoeren(i) {
  const x = BIB.treffer[i]; if (!x) return;
  if (!BIB.hoer) { BIB.hoer = new Audio(); BIB.hoer.setAttribute('playsinline', ''); }
  try {
    const u = await bibUrl(x);
    if (BIB.hoer.src === u && !BIB.hoer.paused) { BIB.hoer.pause(); return; }
    BIB.hoer.src = u; await BIB.hoer.play();
  } catch { hinweis('Lässt sich nicht abspielen.'); }
}
async function bibNehmen(i) {
  const x = BIB.treffer[i]; if (!x) return;
  if (BIB.hoer) BIB.hoer.pause();
  const quelle = { art: x.art, titel: x.titel, urheber: x.urheber, lizenz: x.lizenz, lizenzUrl: x.lizenzUrl, link: x.link };
  try { await dateiVonNetz(await bibUrl(x), quelle); }
  catch { hinweis('Keine Tondatei gefunden.'); }
}
// Direkt laden und zerlegen. Sperrt der Server das (CORS), wird beim Abspielen mitgeschnitten.
async function dateiVonNetz(url, quelle) {
  hinweis('Lade …', 15000);
  try {
    const r = await fetch(url); if (!r.ok) throw new Error(r.status);
    const buf = await dekodiere(await r.arrayBuffer());
    hinweis('Geladen.', 800);
    zuschnitt(DSP.vonBuffer(buf), quelle);
  } catch {
    hinweis('Direkt laden geht hier nicht – ich schneide beim Abspielen mit.', 5000);
    const el = new Audio(url); el.setAttribute('playsinline', '');
    freiStart(kannTab() ? 'tab' : 'mikro', { play: () => el.play(), pause: () => el.pause() }, quelle);
  }
}
async function dateiWaehlen(datei) {
  if (!datei || !audio()) return;
  hinweis('Lade ' + datei.name + ' …', 15000);
  try { const buf = await dekodiere(await datei.arrayBuffer()); hinweis('Geladen.', 800); zuschnitt(DSP.vonBuffer(buf), { art: 'datei', titel: datei.name.replace(/\.[^.]+$/, '') }); }
  catch { hinweis('Diese Datei kann ich nicht lesen.'); }
}
async function starterHolen(ids, verteilen) {
  if (!audio()) return;
  if (!S.tonart) setze(['tonart'], { grund: 9, modus: 'moll' });
  const neu = {};
  for (const id of ids) {
    const st = KLANG.STARTER.find((s) => s.id === id);
    const x = await KLANG.starter(id, S.tonart, S.bpm, DSP.SR);
    neu[id] = neueSpur({ x, a: 0, b: x.length / DSP.SR, takte: 4, quelle: { art: 'starter', titel: 'Starter-Klang' }, name: st.name, tonart: S.tonart, tempoBekannt: true }).id;
  }
  if (verteilen) { // ein Song, der sofort nach etwas klingt
    const plan = { intro: ['flaeche', 'akkorde'], strophe: ['akkorde', 'bass'], refrain: ['akkorde', 'bass', 'melodie', 'flaeche'], bridge: ['flaeche', 'melodie'], ende: ['flaeche', 'akkorde'] };
    for (const t of Object.values(S.teile)) for (const [sid, lid] of Object.entries(neu)) setze(['teile', t.id, 'loops', lid], plan[t.art].includes(sid) ? true : undefined);
  }
}

// ================= 7. Zuschnitt =================
const Z = { x: null, quelle: null, bpm: null, phase: 0, takte: 2, frei: false, a: 0, b: 1, sicht: [0, 1], src: null, puf: null, hoeren: true, zieh: null };
function zuschnitt(x, quelle) {
  if (!audio()) return;
  // Stille am Anfang und Ende weg
  const p = DSP.spitze(x), schwelle = p * 0.03;
  let i0 = 0, i1 = x.length - 1;
  while (i0 < i1 && Math.abs(x[i0]) < schwelle) i0++;
  while (i1 > i0 && Math.abs(x[i1]) < schwelle) i1--;
  x = DSP.normalisiere(x.slice(Math.max(0, i0 - DSP.SR * 0.05), Math.min(x.length, i1 + DSP.SR * 0.1)));
  const dauer = x.length / DSP.SR;
  Object.assign(Z, { x, quelle, bpm: DSP.tempo(x), frei: false, hoeren: true });
  if (!Z.bpm && Object.keys(S.loops).length && dauer > 1) Z.bpm = S.bpm; // kein Takt erkannt: Projekttempo als Raster
  if (Z.bpm) {
    const beat = 60 / Z.bpm;
    Z.phase = DSP.schlagPhase(x, Z.bpm);
    Z.takte = 2; while (Z.takte > 0.5 && Z.phase + Z.takte * 4 * beat > dauer) Z.takte /= 2;
    if (Z.phase + Z.takte * 4 * beat > dauer) { Z.frei = true; Z.a = 0; Z.b = dauer; }
    else { Z.a = Z.phase; Z.b = Z.a + Z.takte * 4 * beat; }
  } else { Z.frei = true; Z.a = 0; Z.b = dauer; }
  Z.sicht = [0, Math.min(dauer, Math.max(8, (Z.b - Z.a) * 4))];
  if (Z.b > Z.sicht[1]) Z.sicht = [Math.max(0, Z.a - 1), Math.min(dauer, Z.b + 2)];
  Z.puf = ac.createBuffer(1, x.length, DSP.SR); Z.puf.getChannelData(0).set(x);
  blattZuschnitt();
  vorhoeren();
}
const zBeat = () => 60 / (Z.bpm || S.bpm);
function zLaenge(takte) {
  if (takte === 'frei') { Z.frei = true; blattZuschnittZeichnen(); return; }
  Z.frei = false; Z.takte = takte;
  if (!Z.bpm) Z.bpm = S.bpm;
  const dauer = Z.x.length / DSP.SR, len = takte * 4 * zBeat();
  if (len > dauer) { hinweis('So lang ist der Mitschnitt nicht.'); return; }
  Z.b = Z.a + len; if (Z.b > dauer) { Z.b = dauer; Z.a = dauer - len; }
  zSichtAnpassen(); blattZuschnittZeichnen(); vorhoeren();
}
function zSchiebe(sek) {
  const dauer = Z.x.length / DSP.SR, len = Z.b - Z.a;
  Z.a = clamp(Z.a + sek, 0, dauer - len); Z.b = Z.a + len;
  zSichtAnpassen(); blattZuschnittZeichnen(); vorhoeren();
}
function zSichtAnpassen() {
  const [v0, v1] = Z.sicht, w = v1 - v0;
  if (Z.a < v0 || Z.b > v1) { const m = (Z.a + Z.b) / 2, nw = Math.max(w, (Z.b - Z.a) * 1.3); const dauer = Z.x.length / DSP.SR; let a = m - nw / 2; a = clamp(a, 0, Math.max(0, dauer - nw)); Z.sicht = [a, Math.min(dauer, a + nw)]; }
}
function zZoom(f) {
  const dauer = Z.x.length / DSP.SR, m = (Z.a + Z.b) / 2, w = clamp((Z.sicht[1] - Z.sicht[0]) * f, Math.max(0.5, (Z.b - Z.a) * 1.05), dauer);
  const a = clamp(m - w / 2, 0, Math.max(0, dauer - w)); Z.sicht = [a, a + w]; blattZuschnittZeichnen();
}
function zRaste(t) { // auf den Schlag-Raster der Quelle
  if (Z.frei || !Z.bpm) return t;
  const b = zBeat(); return Z.phase + Math.round((t - Z.phase) / b) * b;
}
let vorZeit = null;
function vorhoeren() {
  clearTimeout(vorZeit);
  vorZeit = setTimeout(() => {
    if (Z.src) { try { Z.src.stop(); } catch { /* egal */ } Z.src = null; }
    if (!Z.hoeren || !Z.puf || !$('#welle')) return;
    const s = ac.createBufferSource(); s.buffer = Z.puf; s.loop = true; s.loopStart = Z.a; s.loopEnd = Z.b;
    s.connect(G.master); s.start(ac.currentTime + 0.02, Z.a); Z.src = s; Z.srcStart = ac.currentTime + 0.02;
  }, 120);
}
function zuschnittZu() { clearTimeout(vorZeit); if (Z.src) { try { Z.src.stop(); } catch { /* egal */ } Z.src = null; } }
function zuschnittNehmen() {
  let takte = Z.takte;
  if (Z.frei) takte = DSP.taktePassend(Z.b - Z.a, Z.bpm, S.bpm).takte;
  const q = Z.quelle;
  zuschnittZu(); schliesseAlle();
  const l = neueSpur({ x: Z.x, a: Z.a, b: Z.b, takte, quelle: q, name: kurzName(q.titel) });
  hinweis(`${l.name}: ${takte < 1 ? '½ Takt' : takte + (takte === 1 ? ' Takt' : ' Takte')} – tipp die Kachel, um sie an- oder auszuschalten.`, 4500);
  if (!T.laeuft && !GAST()) starte('teil');
}
const kurzName = (t) => { t = String(t || 'Spur').replace(/\s*[\(\[].*?[\)\]]\s*/g, ' ').trim(); return t.length > 22 ? t.slice(0, 21) + '…' : t; };

// ================= 8. Blätter =================
const BL = []; // offene Blätter, oben das letzte
function oeffne(html, zu) {
  const el = document.createElement('div'); el.className = 'blatt'; el.innerHTML = `<div role="dialog">${html}</div>`;
  el.addEventListener('pointerdown', (e) => { if (e.target === el) schliesse(); });
  $('#blaetter').appendChild(el); BL.push({ el, zu });
  setTimeout(() => fokusErstes(el), 30);
  return el;
}
function schliesse() { const b = BL.pop(); if (!b) return; b.el.remove(); if (b.zu) b.zu(); fokusErstes(); }
function schliesseAlle() { while (BL.length) schliesse(); }
function inhalt(el, html) {
  const fid = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fid : null;
  el.firstElementChild.innerHTML = html;
  if (fid) { const f = el.querySelector(`[data-fid="${CSS.escape(fid)}"]`); if (f) f.focus(); }
}
const kopf = (titel) => `<h3>${titel}<button data-a="zu" aria-label="Schließen">✕</button></h3>`;

// --- Neue Spur ---
let blattNeuEl = null;
function blattNeu(art) {
  if (art) blattNeu.art = art;
  const a = blattNeu.art || 'start';
  const html = (() => {
    if (a === 'netz') return `${kopf('Aus YouTube oder SoundCloud')}
      <div class="reihe"><input type="text" id="netzLink" placeholder="Link einfügen: youtube.com/… oder soundcloud.com/…" value="${esc(blattNeu.link || '')}"><button data-a="einfuegen" data-fid="einf">Einfügen</button><button data-a="netzLaden" class="akz" data-fid="laden">Laden</button></div>
      <div id="netzBox" class="spieler-box" hidden></div>
      <div id="netzKnoepfe"></div>
      <small>So geht's: Video laden, <b>● Mitschneiden</b> drücken und die Stelle abspielen, die du willst. Danach <b>■ Fertig</b> – gleich danach schneidest du genau zu.
      Offizielle Musikvideos sperren das Einbetten oft; dann eine Lyric- oder Audio-Version nehmen.</small>
      <button data-a="neuZurueck">‹ Andere Quelle</button>`;
    if (a === 'bib') return `${kopf('Freie Musik')}
      <div class="chips">${[['ov', 'Openverse (Jamendo, Freesound, ccMixter …)'], ['ia', 'Internet Archive']].map(([k, n]) => `<button data-a="bibWo" data-w="${k}" class="${BIB.wo === k ? 'an' : ''}">${n}</button>`).join('')}</div>
      <div class="reihe"><input type="search" id="bibFrage" placeholder="z. B. drum loop, piano, guitar, vocal" value="${esc(BIB.frage || '')}"><button data-a="bibSuche" class="akz">Suchen</button></div>
      <div class="chips">${['drum loop', 'piano', 'guitar', 'bass', 'vocal', 'synth', 'funk', 'lofi', 'strings', 'ambient'].map((w) => `<button data-a="bibWort" data-w="${w}">${w}</button>`).join('')}</div>
      <div class="treffer" id="treffer"></div>
      <small>Alles mit Creative-Commons-Lizenz. Urheber und Lizenz merkt sich Loopwerk und zeigt sie unter ☰ → Quellen.</small>
      <button data-a="neuZurueck">‹ Andere Quelle</button>`;
    if (a === 'starter') return `${kopf('Starter-Klänge')}
      <p class="leise" style="margin:0">Vier Takte in der Tonart des Songs (${tonartName(S.tonart || { grund: 9, modus: 'moll' })}), im Code erzeugt.</p>
      <div class="quellen">${KLANG.STARTER.map((s) => `<button data-a="starter" data-w="${s.id}"><b>${s.name}</b><small>4 Takte</small></button>`).join('')}</div>
      <button data-a="starterAlle" class="akz gross">Alle vier, auf die Teile verteilt</button>
      <button data-a="neuZurueck">‹ Andere Quelle</button>`;
    return `${kopf('Neue Spur')}
      <div class="quellen">
       <button data-a="neuMikro" class="akz"><b>🎤 Einsingen</b><small>Mikrofon, im Takt. Länge = so lang du singst.</small></button>
       <button data-a="neuArt" data-w="netz"><b>▶ YouTube / SoundCloud</b><small>Link einfügen, Stelle mitschneiden</small></button>
       <button data-a="neuArt" data-w="bib"><b>♫ Freie Musik</b><small>Openverse, Internet Archive</small></button>
       <button data-a="neuDatei"><b>📁 Datei</b><small>eigene Aufnahme oder Song</small></button>
       <button data-a="neuArt" data-w="starter"><b>✨ Starter-Klänge</b><small>Akkorde, Bass, Melodie, Fläche</small></button>
       <button data-a="neuFrei"><b>🔴 Mitschnitt</b><small>alles, was gerade läuft (Tab oder Mikro)</small></button>
      </div>
      <input type="file" id="datei" accept="audio/*,video/*" hidden>`;
  })();
  if (blattNeuEl && BL.some((b) => b.el === blattNeuEl)) inhalt(blattNeuEl, html);
  else blattNeuEl = oeffne(html, () => { blattNeuEl = null; blattNeu.art = 'start'; if (BIB.hoer) BIB.hoer.pause(); if (netzSpieler) { try { netzSpieler.pause(); } catch { /* egal */ } } netzSpieler = null; });
  if (a === 'netz') { netzSpieler = null; zeichneNetzKnoepfe(); }
  if (a === 'bib') bibSuche();
  const d = $('#datei'); if (d) d.onchange = () => { const f = d.files[0]; schliesseAlle(); dateiWaehlen(f); };
}
function zeichneNetzKnoepfe() {
  const k = $('#netzKnoepfe'); if (!k) return;
  if (!netzSpieler) { k.innerHTML = ''; return; }
  const weg = blattNeu.weg || (kannTab() ? 'tab' : 'mikro');
  k.innerHTML = A.aktiv && A.frei
    ? `<button data-a="freiStopp" class="rot gross" style="width:100%">■ Fertig – jetzt zuschneiden</button>`
    : `<div class="reihe"><span class="leise">Mitschneiden über:</span>${kannTab() ? `<button data-a="weg" data-w="tab" class="${weg === 'tab' ? 'an' : ''}">Diesen Tab (genau)</button>` : ''}<button data-a="weg" data-w="mikro" class="${weg === 'mikro' ? 'an' : ''}">Mikrofon (Lautsprecher laut)</button></div>
       <button data-a="netzMitschnitt" class="akz gross" style="width:100%;margin-top:8px">● Mitschneiden</button>`;
}
function bibSuche() { BIB.frage = ($('#bibFrage') || {}).value || BIB.frage || 'drum loop'; bibliothekSuche(BIB.wo, BIB.frage); }

// --- Zuschnitt ---
let blattZEl = null;
function blattZuschnitt() {
  const html = `${kopf('Zuschneiden')}<div id="zInhalt"></div>`;
  schliesseAlle();
  blattZEl = oeffne(html, () => { zuschnittZu(); blattZEl = null; });
  blattZuschnittZeichnen();
}
function blattZuschnittZeichnen() {
  const box = $('#zInhalt'); if (!box) return;
  const laenge = Z.b - Z.a, passt = Z.frei ? DSP.taktePassend(laenge, Z.bpm, S.bpm) : { takte: Z.takte, bpm: (Z.takte * 240) / laenge };
  const proz = Math.round((S.bpm / passt.bpm - 1) * 100);
  const html = `
   <small>${esc(Z.quelle?.titel || '')}</small>
   <canvas id="welle"></canvas>
   <div class="reihe"><span class="leise">Länge:</span>${[0.5, 1, 2, 4, 8].map((t) => `<button data-a="zLaenge" data-w="${t}" data-fid="zl${t}" class="${!Z.frei && Z.takte === t ? 'an' : ''}">${t === 0.5 ? '½' : t} ${t > 1 ? 'Takte' : 'Takt'}</button>`).join('')}<button data-a="zLaenge" data-w="frei" data-fid="zlf" class="${Z.frei ? 'an' : ''}">Frei</button></div>
   <div class="reihe"><button data-a="zSchiebe" data-w="-1" data-fid="zs1">◀◀ Schlag</button><button data-a="zSchiebe" data-w="-0.02" data-fid="zs2">◀ fein</button><button data-a="zSchiebe" data-w="0.02" data-fid="zs3">fein ▶</button><button data-a="zSchiebe" data-w="1" data-fid="zs4">Schlag ▶▶</button>
     <button data-a="zZoom" data-w="1.6" data-fid="zz1" aria-label="weiter weg">−</button><button data-a="zZoom" data-w="0.6" data-fid="zz2" aria-label="näher ran">＋</button></div>
   <div class="reihe"><span class="leise">${Z.bpm ? `Tempo der Quelle: <b>${Z.bpm.toFixed(1)} BPM</b>` : 'Kein fester Takt erkannt – schneide frei.'}</span>${Z.bpm ? `<button data-a="zTempo" data-w="0.5" data-fid="zt1">÷2</button><button data-a="zTempo" data-w="2" data-fid="zt2">×2</button>` : ''}</div>
   <div class="leise" id="zInfo">${passt.takte < 1 ? '½ Takt' : passt.takte + (passt.takte === 1 ? ' Takt' : ' Takte')} · ${Math.abs(proz) < 2 ? 'passt genau ins Tempo' : `wird ${Math.abs(proz)} % ${proz > 0 ? 'schneller' : 'langsamer'} (Tonhöhe bleibt)`}</div>
   <div class="reihe"><button data-a="zHoeren" data-fid="zh" class="${Z.hoeren ? 'an' : ''}">${Z.hoeren ? '■ Anhören' : '▶ Anhören'}</button><button data-a="zNehmen" data-fid="zn" class="akz gross" style="flex:1">✓ Als Spur nehmen</button></div>
   <small>Fenster auf der Welle ziehen. ${Z.frei ? 'Ränder ziehen ändert die Länge.' : 'Es rastet auf die Schläge ein.'}</small>`;
  const fid = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fid : null;
  box.innerHTML = html;
  if (fid) { const f = box.querySelector(`[data-fid="${fid}"]`); if (f) f.focus(); }
  const c = $('#welle');
  c.addEventListener('pointerdown', zDruck); c.addEventListener('pointermove', zZieh);
  const los = () => { if (Z.zieh) { Z.zieh = null; blattZuschnittZeichnen(); } };
  c.addEventListener('pointerup', los); c.addEventListener('pointercancel', los);
  welleZeichnen();
}
function welleZeichnen() {
  const c = $('#welle'); if (!c || !Z.x) return;
  const dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
  const [v0, v1] = Z.sicht, X = (t) => ((t - v0) / (v1 - v0)) * w;
  g.fillStyle = 'rgba(255,79,139,.18)'; g.fillRect(X(Z.a), 0, X(Z.b) - X(Z.a), h);
  if (Z.bpm) {
    const b = zBeat(); let n = Math.ceil((v0 - Z.a) / b);
    for (let t = Z.a + n * b; t < v1; t += b, n++) { g.fillStyle = n % 4 === 0 ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.08)'; g.fillRect(Math.round(X(t)), 0, 1, h); }
  }
  const sr = DSP.SR, i0 = Math.floor(v0 * sr), st = ((v1 - v0) * sr) / w;
  g.fillStyle = '#e9e6f5';
  for (let px = 0; px < w; px++) {
    let m = 0; const a = i0 + Math.floor(px * st), e = i0 + Math.floor((px + 1) * st);
    for (let j = a; j < e; j += Math.max(1, (st / 64) | 0)) m = Math.max(m, Math.abs(Z.x[j] || 0));
    const y = m * h * 0.46; g.fillRect(px, h / 2 - y, 1, Math.max(1, 2 * y));
  }
  g.fillStyle = '#ff4f8b'; g.fillRect(X(Z.a) - 1, 0, 3, h); g.fillRect(X(Z.b) - 2, 0, 3, h);
  if (Z.frei) { g.fillRect(X(Z.a) - 8, h / 2 - 16, 16, 32); g.fillRect(X(Z.b) - 8, h / 2 - 16, 16, 32); }
  if (Z.src && ac) { const p = ((ac.currentTime - Z.srcStart) % (Z.b - Z.a) + (Z.b - Z.a)) % (Z.b - Z.a); g.fillStyle = '#fff'; g.fillRect(X(Z.a + p), 0, 2, h); }
}
function zDruck(e) {
  const c = e.currentTarget, r = c.getBoundingClientRect(), [v0, v1] = Z.sicht, t = v0 + ((e.clientX - r.left) / r.width) * (v1 - v0);
  const px = (s) => ((s - v0) / (v1 - v0)) * r.width + r.left;
  c.setPointerCapture(e.pointerId);
  if (Z.frei && Math.abs(e.clientX - px(Z.a)) < 18) Z.zieh = { art: 'a' };
  else if (Z.frei && Math.abs(e.clientX - px(Z.b)) < 18) Z.zieh = { art: 'b' };
  else if (t >= Z.a && t <= Z.b) Z.zieh = { art: 'ganz', ab: t - Z.a };
  else { Z.zieh = { art: 'ganz', ab: 0 }; zZieh(e); }
}
function zZieh(e) {
  if (!Z.zieh) return;
  const r = e.currentTarget.getBoundingClientRect(), [v0, v1] = Z.sicht, dauer = Z.x.length / DSP.SR;
  const t = clamp(v0 + ((e.clientX - r.left) / r.width) * (v1 - v0), 0, dauer);
  if (Z.zieh.art === 'a') Z.a = clamp(t, 0, Z.b - 0.1);
  else if (Z.zieh.art === 'b') Z.b = clamp(t, Z.a + 0.1, dauer);
  else { const len = Z.b - Z.a; Z.a = clamp(zRaste(t - Z.zieh.ab), 0, dauer - len); Z.b = Z.a + len; }
  welleZeichnen(); vorhoeren();
  const info = $('#zInfo'); if (info) info.textContent = `${(Z.b - Z.a).toFixed(2)} s – loslassen zum Übernehmen`;
}

// --- Spur bearbeiten ---
let blattSpurEl = null, spurId = null;
function blattSpur(id) {
  spurId = id;
  const html = spurHtml();
  if (!html) return;
  if (blattSpurEl && BL.some((b) => b.el === blattSpurEl)) inhalt(blattSpurEl, html);
  else blattSpurEl = oeffne(html, () => { blattSpurEl = null; });
}
function spurHtml() {
  const l = S.loops[spurId]; if (!l) return '';
  const halb = wirkHalb(l), q = l.quelle || {};
  const teile = [...new Set(S.folge)].map((id) => S.teile[id]);
  const taktTxt = (t) => (t < 1 ? '½' : t);
  return `${kopf(`<span style="color:${l.farbe}">●</span> ${esc(l.name)}`)}
   <div class="zeile"><span>Name</span><input type="text" id="spurName" data-fid="sn" value="${esc(l.name)}" maxlength="24"></div>
   <h4>Länge</h4>
   <div class="reihe"><span class="leise">Aufgenommen: ${taktTxt(l.takte)} ${l.takte > 1 ? 'Takte' : 'Takt'} · spielt über</span>
    ${[0.5, 1, 2, 3, 4, 8, 16].map((t) => `<button data-a="spurZiel" data-w="${t}" data-fid="sz${t}" class="${l.ziel === t ? 'an' : ''}">${taktTxt(t)}</button>`).join('')}</div>
   <small>Mehr Takte = langsamer gestreckt (Tonhöhe bleibt), weniger = schneller.</small>
   <h4>Tonlage</h4>
   <div class="reihe"><span class="leise">${l.tonart ? `Erkannt: ${tonartName(l.tonart)}` : 'Keine Tonart (Schlagzeug/Geräusch)'}</span>
    ${l.tonart ? `<button data-a="spurAnpassen" data-fid="sa" class="${l.anpassen ? 'an' : ''}">An Song-Tonart anpassen</button>` : ''}</div>
   <div class="reihe"><button data-a="spurHalb" data-w="-1" data-fid="sh1">− Halbton</button><b>${halb > 0 ? '+' : ''}${halb} Halbtöne</b><button data-a="spurHalb" data-w="1" data-fid="sh2">＋ Halbton</button><button data-a="spurHalb" data-w="-12" data-fid="sh3">−Oktave</button><button data-a="spurHalb" data-w="12" data-fid="sh4">＋Oktave</button></div>
   <h4>Autotune <small>(für Gesang: zieht jeden Ton auf die Tonleiter des Songs)</small></h4>
   <div class="chips">${[[0, 'Aus'], [0.6, 'Sanft'], [1, 'Hart (Robo)']].map(([v, n]) => `<button data-a="spurAuto" data-w="${v}" data-fid="sat${v}" class="${(l.autotune || 0) === v ? 'an' : ''}">${n}</button>`).join('')}</div>
   <h4>Lautstärke und Versatz</h4>
   <div class="zeile"><span>Lautstärke</span><input type="range" id="spurVol" min="0" max="1.4" step="0.05" value="${l.vol ?? 0.9}" data-fid="sv"></div>
   <div class="reihe"><span class="leise">Versatz ${l.versatz || 0} ms</span><button data-a="spurVersatz" data-w="-10" data-fid="sv1">◀ früher</button><button data-a="spurVersatz" data-w="10" data-fid="sv2">später ▶</button></div>
   <h4>Spielt in</h4>
   <div class="chips">${teile.map((t) => `<button data-a="spurTeil" data-w="${t.id}" data-fid="st${t.id}" class="${t.loops[l.id] ? 'an' : ''}">${esc(teilName(t))}</button>`).join('')}<button data-a="spurUeberall" data-fid="stall">Überall</button></div>
   <small>Quelle: ${esc(q.titel || '–')}${q.urheber ? ' · ' + esc(q.urheber) : ''}${q.lizenz ? ' · ' + esc(q.lizenz) : ''}</small>
   <div class="reihe"><button data-a="spurNeuSchneiden" data-fid="sns">✂ Neu zuschneiden</button><button data-a="spurWeg" data-fid="sw" class="rot">Spur löschen</button><button data-a="zu" class="akz" style="margin-left:auto">Fertig</button></div>`;
}

// --- Tonart ---
function blattTonart() {
  const t = S.tonart;
  oeffne(`${kopf('Tonart des Songs')}
   <p class="leise" style="margin:0">Alle Spuren mit „An Song-Tonart anpassen“ wandern mit. Erkannt wird sie aus der ersten Spur mit Tönen.</p>
   <div class="chips"><button data-a="modus" data-w="dur" class="${t && t.modus === 'dur' ? 'an' : ''}">Dur (fröhlich)</button><button data-a="modus" data-w="moll" class="${!t || t.modus === 'moll' ? 'an' : ''}">Moll (traurig, cool)</button></div>
   <div class="tonarten">${NOTEN.map((n, i) => `<button data-a="grund" data-w="${i}" class="${t && t.grund === i ? 'an' : ''}">${n}</button>`).join('')}</div>
   <div class="reihe"><button data-a="transp" data-w="-1">− Halbton (alles)</button><button data-a="transp" data-w="1">＋ Halbton (alles)</button></div>`);
}
function setzeTonart(neu) { setze(['tonart'], neu); schliesse(); blattTonart(); }

// --- Aufnahme: Einzählen und Länge ---
let blattAufEl = null;
function blattAufnahme() {
  const html = `${kopf('🎤 Aufnehmen')}
   <h4>Einzählen</h4>
   <div class="wahlen">${[[0, 'Ohne'], [1, '1 Takt'], [2, '2 Takte']].map(([v, n]) => `<button data-a="aufEin" data-w="${v}" data-fid="ae${v}" class="${einst.einzaehlen === v ? 'an' : ''}">${n}</button>`).join('')}</div>
   <h4>Länge</h4>
   <div class="wahlen">${[1, 2, 4, 8].map((v) => `<button data-a="aufLang" data-w="${v}" data-fid="al${v}" class="${einst.aufLaenge === v ? 'an' : ''}">${v} ${v === 1 ? 'Takt' : 'Takte'}</button>`).join('')}<button data-a="aufLang" data-w="0" data-fid="al0" class="${!einst.aufLaenge ? 'an' : ''}">Bis Stopp</button></div>
   <small>${einst.aufLaenge ? `Nimmt genau ${einst.aufLaenge} ${einst.aufLaenge === 1 ? 'Takt' : 'Takte'} auf und hört von selbst auf.` : 'Nimmt auf, bis du nochmal ● tippst, und hört am Taktende auf.'}
   ${T.laeuft ? ' Der Song läuft schon: es geht am nächsten Takt los.' : ''} Danach kannst du die Spur über mehr Takte strecken.</small>
   <button data-a="aufLos" data-fid="alos" class="rot gross">● Los</button>`;
  if (blattAufEl && BL.some((b) => b.el === blattAufEl)) inhalt(blattAufEl, html);
  else { blattAufEl = oeffne(html, () => { blattAufEl = null; }); setTimeout(() => { const l = $('[data-a="aufLos"]', blattAufEl); if (l) l.focus(); }, 40); }
}

// --- Teil bearbeiten ---
let blattTeilEl = null, teilLoeschFrage = false;
function blattTeil() {
  const t = teilJetzt(), wie = S.folge.filter((id) => id === t.id).length;
  const html = `${kopf(`<span style="color:var(--${t.art})">■</span> ${esc(teilName(t))}`)}
   <h4>Art</h4>
   <div class="wahlen">${Object.entries(TEILARTEN).map(([k, v]) => `<button data-a="teilArtSetz" data-w="${k}" data-fid="ta${k}" class="${t.art === k ? 'an' : ''}">${v.name}</button>`).join('')}</div>
   <h4>Länge</h4>
   <div class="wahlen">${LAENGEN.map((v) => `<button data-a="teilTakte" data-w="${v}" data-fid="tt${v}" class="${t.takte === v ? 'an' : ''}">${v} T</button>`).join('')}</div>
   <h4>Beat in diesem Teil</h4>
   <div class="wahlen">${[[0, 'Aus'], [1, 'Leicht'], [2, 'Voll']].map(([v, n]) => `<button data-a="teilStufe" data-w="${v}" data-fid="ts${v}" class="${t.stufe === v ? 'an' : ''}">${n}</button>`).join('')}</div>
   <h4>Stelle im Song <small>(${cur + 1} von ${S.folge.length})</small></h4>
   <div class="wahlen"><button data-a="teilSchieb" data-w="-1" data-fid="tsl" ${cur === 0 ? 'disabled' : ''}>◀ Früher</button><button data-a="teilSchieb" data-w="1" data-fid="tsr" ${cur === S.folge.length - 1 ? 'disabled' : ''}>Später ▶</button><button data-a="teilKopie" data-fid="tk">Kopie dahinter</button></div>
   ${wie > 1 ? `<small>Dieser Teil kommt ${wie}× im Song vor. Änderungen gelten überall, löschen entfernt nur diese Stelle.</small>` : ''}
   <button data-a="teilWeg" data-fid="tw" class="rot gross">${teilLoeschFrage ? 'Wirklich löschen? Nochmal tippen' : '🗑 Teil löschen'}</button>
   <button data-a="zu" class="gross">Fertig</button>`;
  if (blattTeilEl && BL.some((b) => b.el === blattTeilEl)) inhalt(blattTeilEl, html);
  else { teilLoeschFrage = false; blattTeilEl = oeffne(html.replace('Wirklich löschen? Nochmal tippen', '🗑 Teil löschen'), () => { blattTeilEl = null; teilLoeschFrage = false; }); }
}

// --- Tempo ---
let blattTempoEl = null, taps = [];
function blattTempo() {
  blattTempoEl = oeffne(`${kopf('Tempo')}
   <div class="zahl" id="tempoZahl">${S.bpm}<small>BPM</small></div>
   <div class="wahlen">${[-5, -1, 1, 5].map((v) => `<button data-a="tempo" data-w="${v}">${v > 0 ? '+' : '−'}${Math.abs(v)}</button>`).join('')}</div>
   <input type="range" id="tempoRegler" min="50" max="200" step="1" value="${S.bpm}" aria-label="Tempo">
   <button data-a="tap" class="gross akz">TAP – im Takt tippen</button>
   <small>Alle Spuren werden mitgestreckt, die Tonhöhe bleibt.</small>`, () => { blattTempoEl = null; });
}
function tempoAnzeigen() {
  if (!blattTempoEl) return;
  $('#tempoZahl').innerHTML = `${S.bpm}<small>BPM</small>`;
  const r = $('#tempoRegler'); if (r && document.activeElement !== r) r.value = S.bpm;
}

// --- Teil anfügen ---
function blattTeilNeu() {
  const da = [...new Set(S.folge)].map((id) => S.teile[id]);
  oeffne(`${kopf('Teil anfügen')}
   <h4>Neu</h4><div class="quellen">${Object.entries(TEILARTEN).map(([k, v]) => `<button data-a="teilArt" data-w="${k}" style="border-left:6px solid var(--${k})"><b>${v.name}</b><small>${v.takte} Takte</small></button>`).join('')}</div>
   <h4>Nochmal (gleicher Inhalt)</h4><div class="chips">${da.map((t) => `<button data-a="teilNochmal" data-w="${t.id}" style="border-left:6px solid var(--${t.art})">${esc(teilName(t))}</button>`).join('')}</div>`);
}

// --- Menü ---
function blattMenue() {
  oeffne(`${kopf('Loopwerk')}
   <div class="quellen">
    <button data-a="speichern" class="akz"><b>💾 Song als WAV</b><small>ganzer Song mit allen Teilen</small></button>
    <button data-a="credits"><b>© Quellen</b><small>Urheber und Lizenzen</small></button>
    <button data-a="hilfe"><b>? So geht's</b><small>kurz erklärt</small></button>
    ${GAST() ? '' : '<button data-a="neuProjekt"><b>✚ Neuer Song</b><small>alles leeren</small></button>'}
   </div>
   <h4>Einstellungen</h4>
   <div class="chips">
    <button data-a="autoFx" class="${S.autoFx ? 'an' : ''}">Auto-Effekte (Intro-Filter, Becken, Riser, Ausblenden)</button>
    <button data-a="metronom" class="${einst.metronom ? 'an' : ''}">Metronom</button>
    ${GAST() ? `<button data-a="tonHier" class="${einst.tonHier ? 'an' : ''}">Ton auch auf diesem Gerät</button>` : ''}
   </div>
   <div class="reihe"><span class="leise">Aufnahme-Versatz ${einst.latenz} ms</span><button data-a="latenz" data-w="-10">◀ früher</button><button data-a="latenz" data-w="10">später ▶</button></div>
   <small>${NETZ ? `Runde: ${runde.spieler.length} ${runde.spieler.length === 1 ? 'Gerät' : 'Geräte'}. ${GAST() ? 'Der Gastgeber gibt den Takt vor.' : 'Du gibst den Takt vor.'}` : 'Mit Freunden: in der CoMsole über MULTIPLAYER eine Runde aufmachen, dann Loopwerk starten (bis 4 Leute).'}</small>`);
}
function blattCredits() {
  const l = Object.values(S.loops);
  oeffne(`${kopf('Quellen')}<div class="credits">${l.length ? l.map((x) => { const q = x.quelle || {}; return `<div><b>${esc(x.name)}</b>: ${esc(q.titel || '')}${q.urheber ? ' von ' + esc(q.urheber) : ''}${q.lizenz ? ` · ${q.lizenzUrl ? `<a href="${esc(q.lizenzUrl)}" target="_blank" rel="noopener">${esc(q.lizenz)}</a>` : esc(q.lizenz)}` : ''}${q.link ? ` · <a href="${esc(q.link)}" target="_blank" rel="noopener">Link</a>` : ''}</div>`; }).join('') : 'Noch keine Spuren.'}</div>
   <small>Mitschnitte aus YouTube oder SoundCloud sind nur für dich und deine Runde. Zum Veröffentlichen eigene Aufnahmen, Starter-Klänge oder freie Musik nehmen und die Urheber nennen.</small>`);
}
function blattHilfe() {
  oeffne(`${kopf("So geht's")}<div class="credits">
   <p><b>▶</b> spielt den gewählten <b>Teil</b> in Schleife, im Modus <b>Song</b> alle Teile nacheinander.</p>
   <p><b>● Aufnehmen</b> fragt, wie viele Takte eingezählt werden (ohne, 1, 2) und wie lang die Aufnahme wird (1, 2, 4, 8 Takte oder bis Stopp). Danach lässt sich die Spur über mehr Takte strecken.</p>
   <p><b>Kachel antippen</b> schaltet die Spur im gewählten Teil an oder aus. <b>⚙</b> öffnet Länge, Tonlage, Autotune.</p>
   <p><b>Teile</b> oben antippen zum Wechseln (beim Spielen am nächsten Takt). Den gewählten Teil nochmal antippen: Art, Länge, Beat, Stelle, Kopie und Löschen. <b>＋ Teil</b> fügt Intro, Strophe, Refrain, Bridge oder Ende an.</p>
   <p><b>Pads</b> spielen sofort. Mit <b>● Pads aufnehmen</b> landen sie im Teil, im Takt eingerastet.</p>
   <p>Controller: Steuerkreuz wählt, A drückt, B zurück, X Play/Stopp, Y Aufnahme, LB/RB Teil wechseln, LT/RT Tempo.
   Tastatur: Pfeile, Enter, Leertaste Play, M Aufnahme, 1–8 und Q–I Pads.</p></div>`);
}

// ================= 9. Oberfläche =================
let zeichneGeplant = false;
function zeichneSpaeter() { if (zeichneGeplant) return; zeichneGeplant = true; requestAnimationFrame(() => { zeichneGeplant = false; zeichne(); }); }
function zeichne() {
  const fid = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fid : null;
  const laeuft = GAST() ? HP.l : T.laeuft;
  document.body.classList.toggle('laeuft', !!laeuft);
  $('#play').textContent = laeuft ? '■' : '▶';
  $('#rec').classList.toggle('an', A.aktiv);
  $('#rec').setAttribute('aria-label', A.aktiv ? 'Aufnahme stoppen' : 'Aufnehmen mit Mikrofon');
  $('#bpmKnopf').innerHTML = `${S.bpm} <small>BPM</small>`;
  $('#tonart').textContent = tonartName(S.tonart);
  $('#modusTeil').classList.toggle('an', T.modus === 'teil'); $('#modusSong').classList.toggle('an', T.modus === 'song');
  $('#spieler').innerHTML = NETZ ? runde.spieler.slice(0, 4).map((p) => `<span style="background:${SPIELERFARBEN[p % 4]}" title="${esc((runde.namen || {})[p] || 'Platz ' + (p + 1))}">${esc(((runde.namen || {})[p] || String(p + 1)).slice(0, 1).toUpperCase())}</span>`).join('') : '';

  // Teile
  $('#teile').innerHTML = S.folge.map((id, i) => { const t = S.teile[id]; return `<button class="teil ${i === cur ? 'wahl' : ''}" data-a="teil" data-i="${i}" data-fid="t${i}" style="--c:var(--${t.art})"><b>${esc(teilName(t))}</b><small>${t.takte} Takte</small><i class="lauf"></i></button>`; }).join('') +
    `<button class="teil neu" data-a="teilNeuBlatt" data-fid="tneu"><b>＋</b><small>Teil</small></button>`;
  const tj = teilJetzt();
  for (const b of $$('#stufe button')) b.classList.toggle('an', +b.dataset.s === tj.stufe);
  $('#stufeInfo').textContent = `Beat in ${teilName(tj)}${tj.pads.length ? ` · ${tj.pads.length} Pads` : ''}`;

  // Spuren
  const L = Object.values(S.loops);
  $('#spurInfo').textContent = `in: ${teilName(tj)}`;
  $('#spuren').innerHTML = (L.length ? '' : `<div class="leer">Noch keine Spur. So entsteht ein Song:<ol><li>Bei <b>Beat &amp; Pads</b> einen Stil wählen</li><li><b>＋ Spur</b>: einsingen, aus YouTube/SoundCloud oder freier Musik ausschneiden</li><li>Oben Teile anfügen (＋ Teil), Spuren je Teil antippen, <b>Song</b> und ▶</li></ol></div>`) +
    L.map((l) => {
      const an = !!tj.loops[l.id], ziel = l.ziel < 1 ? '½' : l.ziel;
      return `<button class="spur ${an ? 'an' : ''} ${RECHNET.has(l.id) || !FERTIG.has(l.id) ? 'rechnet' : ''}" style="--c:${l.farbe}" data-a="spur" data-w="${l.id}" data-fid="s${l.id}">
        <b>${esc(l.name)}</b><small>${ziel} ${l.ziel > 1 ? 'Takte' : 'Takt'}${l.autotune ? ' · Autotune' : ''}${wirkHalb(l) ? ` · ${wirkHalb(l) > 0 ? '+' : ''}${wirkHalb(l)}` : ''}</small>
        <canvas data-welle="${l.id}"></canvas><i class="ring" data-ring="${l.id}"></i>${NETZ ? `<i class="wer" style="background:${SPIELERFARBEN[(l.von || 0) % 4]}"></i>` : ''}
        <span class="zahn" role="button" tabindex="-1" data-a="spurEdit" data-w="${l.id}" aria-label="Spur bearbeiten">⚙</span></button>`;
    }).join('') + `<button class="spur neu" data-a="neu" data-fid="neu"><b>＋</b>Spur</button>`;
  for (const c of $$('#spuren canvas')) {
    const f = FERTIG.get(c.dataset.welle); if (!f) continue;
    const w = (c.width = c.clientWidth || 100), h = (c.height = c.clientHeight || 30), g = c.getContext('2d');
    g.fillStyle = 'currentColor'; g.fillStyle = getComputedStyle(c.parentElement).color;
    const bw = w / f.welle.length;
    f.welle.forEach((v, i) => { const y = Math.min(1, v * 1.2) * h; g.fillRect(i * bw, h - y, Math.max(1, bw - 1), y); });
  }

  // Beat und Pads
  $('#stile').innerHTML = `<button data-a="stil" data-w="" class="${!S.stil ? 'an' : ''}" data-fid="stil-">Kein Beat</button>` + Object.entries(KLANG.STILE).map(([k, v]) => `<button data-a="stil" data-w="${k}" data-fid="stil${k}" class="${S.stil === k ? 'an' : ''}">${v.name}</button>`).join('');
  $('#padRec').classList.toggle('an', padRec);
  $('#padRaster').classList.toggle('an', einst.raster);
  if (fid) { const f = document.querySelector(`#app [data-fid="${CSS.escape(fid)}"]`); if (f && !BL.length) f.focus(); }
}
function padsBauen() {
  $('#pads').innerHTML = KLANG.PADS.map((p) => `<button class="pad ${p.art === 'dj' ? 'dj' : ''}" data-pad="${p.id}" data-fid="p${p.id}">${p.name}<small>${p.taste.toUpperCase()}</small></button>`).join('');
  for (const b of $$('#pads .pad')) b.addEventListener('pointerdown', (e) => { e.preventDefault(); padHau(b.dataset.pad); });
}
function blink(id) {
  const el = $(`#pads [data-pad="${id}"]`); if (!el) return;
  el.classList.add('hau'); setTimeout(() => el.classList.remove('hau'), 90);
}

let padRec = false;
const padVerlauf = [];
function padHau(id, v = 0.9, vonNetz) {
  if (!audio()) return;
  const pad = KLANG.PADS.find((p) => p.id === id); if (!pad) return;
  blink(id);
  if (GAST() && !vonNetz) { runde.sende({ t: 'pad', p: id, v, rec: padRec }, 0); if (!einst.tonHier) return; }
  KLANG.spiele(ac, pad.art === 'dj' ? G.fx : G.trommeln, id, ac.currentTime, v);
  const rec = vonNetz ? vonNetz.rec : padRec;
  if (!rec || GAST() || !T.laeuft) return;
  const p = posJetzt(); if (!p || p.k < 0) return;
  const teil = S.teile[S.folge[p.i]], L = teil.takte * 16;
  let q = einst.raster ? Math.round(p.f) : Math.round(p.f * 100) / 100;
  if (q >= L) q -= L;
  const dk = (Math.floor(q) - p.s + L) % L, kq = p.k + (dk <= L / 2 ? dk : dk - L);
  if (kq >= T.k) T.skip.add(teil.id + ':' + Math.floor(q) + ':' + id); // ist schon live erklungen
  padVerlauf.push({ teil: teil.id, n: teil.pads.length });
  setze(['teile', teil.id, 'pads'], [...teil.pads, [q, id, Math.round(v * 100) / 100]]);
}

// Bildschleife: Fortschritt, Controller
let letzteNetzPos = 0;
function bild() {
  requestAnimationFrame(bild);
  pad();
  if (A.aktiv && !A.frei) zeigeBand();
  if (blattZEl && Z.src) welleZeichnen();
  let p = null;
  if (GAST()) { if (HP.l) { const d = (performance.now() - HP.at) / 1000 / schrittDauer(); p = { i: HP.i, s: Math.floor(HP.s + d), f: HP.s + d, L: S.teile[S.folge[HP.i]] ? S.teile[S.folge[HP.i]].takte * 16 : 16 }; } }
  else p = posJetzt();
  for (const el of $$('#teile .lauf')) el.style.width = '0';
  for (const el of $$('#spuren .ring')) el.style.width = '0';
  if (p && p.k !== undefined && p.k < 0) return;
  if (p) {
    if (!GAST() && T.modus === 'song' && p.i !== cur) { cur = p.i; zeichneSpaeter(); }
    const lauf = $(`#teile [data-i="${p.i}"] .lauf`); if (lauf) lauf.style.width = `${Math.min(100, (100 * (p.f % p.L)) / p.L)}%`;
    const teil = S.teile[S.folge[p.i]];
    if (teil && p.i === cur) for (const el of $$('#spuren .ring')) {
      const l = S.loops[el.dataset.ring]; if (!l || !teil.loops[l.id]) continue;
      const LL = Math.max(1, l.ziel * 16); el.style.width = `${(100 * ((p.f % p.L) % LL)) / LL}%`;
    }
  }
  if (!GAST() && NETZ && performance.now() - letzteNetzPos > 200) netzPos();
}

// ================= 10. Runde =================
// Gastgeber (Platz 0) gibt den Takt vor. Änderungen am Projekt schickt jeder selbst an alle.
const HP = { l: false, i: 0, s: 0, m: 'teil', at: 0 }; // beim Gast: wo der Gastgeber gerade ist
const EMPFANG = new Map();
let standDa = false;
function sendeQuelle(id, platz) {
  const q = QUELLE.get(id); if (!q) return;
  const t = DSP.zuText(q), N = 12000, n = Math.ceil(t.length / N);
  for (let i = 0; i < n; i++) {
    const daten = { t: 'q', id, i, n, d: t.slice(i * N, (i + 1) * N) };
    if (platz == null) runde.sende(daten); else runde.sende(daten, platz);
  }
}
function sendeStand(platz) {
  runde.sende({ t: 'stand', S }, platz);
  for (const id of Object.keys(S.loops)) sendeQuelle(id, platz);
  netzPos(true);
}
function netzPos(sofort) {
  if (!NETZ || GAST()) return;
  letzteNetzPos = performance.now();
  const p = posJetzt();
  const daten = { t: 'pos', l: T.laeuft && !!p && p.k >= 0, i: p ? p.i : cur, s: p ? p.f : 0, m: T.modus };
  if (sofort) runde.sende(daten); else runde.funke(daten);
}
runde.beiDaten = (d, von) => {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'set' && Array.isArray(d.p)) { setzePfad(d.p, d.v, d.d); nachAenderung(d.p); }
  else if (d.t === 'q') {
    let e = EMPFANG.get(d.id); if (!e) EMPFANG.set(d.id, (e = { teile: [], da: 0 }));
    if (e.teile[d.i] == null) { e.teile[d.i] = d.d; e.da++; }
    if (e.da === d.n) { EMPFANG.delete(d.id); const q = DSP.vonText(e.teile.join('')); QUELLE.set(d.id, q); DB.leg(d.id, q); FERTIG.delete(d.id); pruefeRender(true); zeichneSpaeter(); }
  } else if (d.t === 'hallo' && !GAST()) sendeStand(von);
  else if (d.t === 'stand' && GAST()) { standDa = true; S = d.S; heile(); FERTIG.clear(); pruefeRender(true); zeichneSpaeter(); hinweis('Projekt vom Gastgeber da.'); }
  else if (d.t === 'tr' && !GAST()) {
    if (d.a === 'play') { T.modus = d.m || T.modus; starte(T.modus, false, clamp(d.c ?? cur, 0, S.folge.length - 1)); }
    else if (d.a === 'stopp') stoppe();
    else if (d.a === 'modus') modusWahl(d.m);
  } else if (d.t === 'pad' && !GAST()) padHau(d.p, d.v || 0.9, { rec: !!d.rec });
  else if (d.t === 'pos' && GAST()) gastFolgt(d);
};
runde.beiSpielern = () => zeichneSpaeter();
// Gast mit „Ton auch hier“: eigener Taktgeber, der dem Gastgeber folgt
function gastFolgt(d) {
  const war = HP.l;
  Object.assign(HP, { l: d.l, i: d.i, s: d.s, m: d.m, at: performance.now() });
  if (war !== d.l || (d.l && d.i !== cur && d.m === 'song')) { if (d.m === 'song') cur = d.i; zeichneSpaeter(); }
  if (!einst.tonHier || !ac) { if (T.laeuft) stoppe(true); return; }
  if (!d.l) { if (T.laeuft) stoppe(true); return; }
  const p = posJetzt();
  const weg = !T.laeuft || !p || p.i !== d.i || Math.abs(p.f - d.s) > 1.5;
  if (weg) { T.modus = d.m; starte(d.m, false, d.i, d.s + 0.06 / schrittDauer()); }
}

// ================= 11. Bedienung =================
const AKTION = {
  zu: () => schliesse(),
  neu: () => blattNeu('start'),
  neuArt: (b) => blattNeu(b.dataset.w),
  neuZurueck: () => blattNeu('start'),
  neuMikro: () => { schliesseAlle(); blattAufnahme(); },
  neuDatei: () => $('#datei').click(),
  neuFrei: () => { schliesseAlle(); freiStart(kannTab() ? 'tab' : 'mikro', null, { art: 'mitschnitt', titel: 'Mitschnitt' }); },
  einfuegen: async () => { try { const t = await navigator.clipboard.readText(); $('#netzLink').value = t; blattNeu.link = t; netzLaden(t); } catch { hinweis('Einfügen geht hier nicht – lange auf das Feld drücken.'); } },
  netzLaden: () => { blattNeu.link = $('#netzLink').value; netzLaden(blattNeu.link); },
  weg: (b) => { blattNeu.weg = b.dataset.w; zeichneNetzKnoepfe(); },
  netzMitschnitt: () => { if (!netzSpieler) return; const s = netzSpieler; freiStart(blattNeu.weg || (kannTab() ? 'tab' : 'mikro'), s, { art: s.art, titel: s.titel(), link: s.link }); },
  freiStopp: () => freiStopp(),
  bibWo: (b) => { BIB.wo = b.dataset.w; BIB.treffer = []; blattNeu('bib'); },
  bibSuche: () => bibSuche(),
  bibWort: (b) => { $('#bibFrage').value = b.dataset.w; bibSuche(); },
  bibHoer: (b) => bibHoeren(+b.dataset.i),
  bibNimm: (b) => bibNehmen(+b.dataset.i),
  starter: (b) => { schliesseAlle(); starterHolen([b.dataset.w]); },
  starterAlle: () => { schliesseAlle(); starterHolen(KLANG.STARTER.map((s) => s.id), true); },
  zLaenge: (b) => zLaenge(b.dataset.w === 'frei' ? 'frei' : +b.dataset.w),
  zSchiebe: (b) => { const w = +b.dataset.w; zSchiebe(Math.abs(w) === 1 ? w * zBeat() : w); },
  zZoom: (b) => zZoom(+b.dataset.w),
  zTempo: (b) => { Z.bpm = clamp(Z.bpm * +b.dataset.w, 40, 240); if (!Z.frei) zLaenge(Z.takte); else blattZuschnittZeichnen(); },
  zHoeren: () => { Z.hoeren = !Z.hoeren; if (!Z.hoeren) zuschnittZu(); else vorhoeren(); blattZuschnittZeichnen(); },
  zNehmen: () => zuschnittNehmen(),
  spur: (b, e) => {
    if (e && e.target.closest('.zahn')) return blattSpur(b.dataset.w);
    const tj = teilJetzt(), id = b.dataset.w;
    setze(['teile', tj.id, 'loops', id], tj.loops[id] ? undefined : true);
    if (!T.laeuft && !GAST() && tj.loops[id]) starte('teil');
  },
  spurEdit: (b) => blattSpur(b.dataset.w),
  spurZiel: (b) => setze(['loops', spurId, 'ziel'], +b.dataset.w),
  spurAnpassen: () => setze(['loops', spurId, 'anpassen'], !S.loops[spurId].anpassen),
  spurHalb: (b) => setze(['loops', spurId, 'halb'], clamp((S.loops[spurId].halb || 0) + +b.dataset.w, -24, 24)),
  spurAuto: (b) => setze(['loops', spurId, 'autotune'], +b.dataset.w),
  spurVersatz: (b) => setze(['loops', spurId, 'versatz'], clamp((S.loops[spurId].versatz || 0) + +b.dataset.w, -250, 250)),
  spurTeil: (b) => { const t = S.teile[b.dataset.w]; setze(['teile', t.id, 'loops', spurId], t.loops[spurId] ? undefined : true); },
  spurUeberall: () => { for (const id of Object.keys(S.teile)) setze(['teile', id, 'loops', spurId], true); },
  spurNeuSchneiden: () => { const l = S.loops[spurId], q = QUELLE.get(spurId); if (!q) return; spurWeg(spurId); schliesseAlle(); zuschnitt(q, l.quelle); },
  spurWeg: () => { const n = S.loops[spurId]?.name; spurWeg(spurId); schliesseAlle(); hinweis(`${n} gelöscht.`); },
  teil: (b) => (+b.dataset.i === cur ? blattTeil() : waehleTeil(+b.dataset.i)),
  modus: (b) => setzeTonart({ grund: S.tonart ? S.tonart.grund : 9, modus: b.dataset.w }),
  grund: (b) => setzeTonart({ grund: +b.dataset.w, modus: S.tonart ? S.tonart.modus : 'moll' }),
  transp: (b) => setzeTonart({ grund: ((((S.tonart ? S.tonart.grund : 9) + +b.dataset.w) % 12) + 12) % 12, modus: S.tonart ? S.tonart.modus : 'moll' }),
  teilArt: (b) => { const t = neuerTeil(b.dataset.w); setze(['teile', t.id], t); teilEinfuegen(t.id); schliesse(); hinweis(`${teilName(t)} angefügt – antippen zum Ändern oder Löschen.`); },
  teilNochmal: (b) => { teilEinfuegen(b.dataset.w); schliesse(); hinweis(`${teilName(S.teile[b.dataset.w])} wiederholt.`); },
  teilNeuBlatt: () => blattTeilNeu(),
  teilArtSetz: (b) => setze(['teile', teilJetzt().id, 'art'], b.dataset.w),
  teilTakte: (b) => setze(['teile', teilJetzt().id, 'takte'], +b.dataset.w),
  teilStufe: (b) => setze(['teile', teilJetzt().id, 'stufe'], +b.dataset.w),
  teilSchieb: (b) => { const j = cur + +b.dataset.w; if (j < 0 || j >= S.folge.length) return; const f = S.folge.slice(); [f[cur], f[j]] = [f[j], f[cur]]; cur = j; setze(['folge'], f); },
  teilKopie: () => { const t = JSON.parse(JSON.stringify(teilJetzt())); t.id = neueId(); setze(['teile', t.id], t); teilEinfuegen(t.id); hinweis('Kopie angelegt – ändere sie, ohne das Original anzufassen.'); },
  teilWeg: () => {
    if (S.folge.length < 2) return hinweis('Ein Teil muss bleiben.');
    if (!teilLoeschFrage) { teilLoeschFrage = true; blattTeil(); return; }
    const f = S.folge.slice(), [id] = f.splice(cur, 1), name = teilName(S.teile[id]);
    cur = clamp(cur - 1, 0, f.length - 1);
    setze(['folge'], f);
    if (!f.includes(id)) setze(['teile', id], undefined);
    schliesse(); hinweis(`${name} gelöscht.`);
  },
  aufEin: (b) => { einst.einzaehlen = +b.dataset.w; merkEinst(); blattAufnahme(); },
  aufLang: (b) => { einst.aufLaenge = +b.dataset.w; merkEinst(); blattAufnahme(); },
  aufLos: () => { schliesseAlle(); aufnahme(); },
  tempo: (b) => setze(['bpm'], clamp(S.bpm + +b.dataset.w, 50, 200)),
  tap: () => {
    const t = performance.now(); taps = taps.filter((x) => t - x < 2500); taps.push(t);
    if (taps.length >= 3) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); setze(['bpm'], clamp(Math.round(60000 / d), 50, 200)); }
    else hinweis('Weiter tippen …', 900);
  },
  stil: (b) => { const st = b.dataset.w || null; setze(['stil'], st); if (st && !Object.keys(S.loops).length) setze(['bpm'], KLANG.STILE[st].bpm); if (!T.laeuft && !GAST() && st) starte(T.modus); },
  speichern: () => { schliesseAlle(); songSpeichern(); },
  credits: () => blattCredits(),
  hilfe: () => blattHilfe(),
  neuProjekt: () => { if (!confirm('Wirklich alles leeren?')) return; stoppe(); for (const id of Object.keys(S.loops)) { DB.weg(id); QUELLE.delete(id); FERTIG.delete(id); } S = neuesProjekt(); cur = 0; heile(); speichern(); if (NETZ) runde.sende({ t: 'stand', S }); schliesseAlle(); zeichne(); },
  autoFx: () => { setze(['autoFx'], !S.autoFx); schliesse(); blattMenue(); },
  metronom: () => { einst.metronom = !einst.metronom; merkEinst(); schliesse(); blattMenue(); },
  tonHier: () => { einst.tonHier = !einst.tonHier; merkEinst(); audio(); if (!einst.tonHier) stoppe(true); schliesse(); blattMenue(); },
  latenz: (b) => { einst.latenz = clamp(einst.latenz + +b.dataset.w, -300, 300); merkEinst(); schliesse(); blattMenue(); },
};
function teilEinfuegen(id) { const f = S.folge.slice(); f.splice(cur + 1, 0, id); setze(['folge'], f); cur++; zeichneSpaeter(); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const f = AKTION[b.dataset.a]; if (f) { audio(); f(b, e); }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'spurVol') setze(['loops', spurId, 'vol'], +e.target.value);
  if (e.target.id === 'spurName') setze(['loops', spurId, 'name'], e.target.value.slice(0, 24));
  if (e.target.id === 'netzLink') blattNeu.link = e.target.value;
  if (e.target.id === 'tempoRegler') setze(['bpm'], +e.target.value);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'netzLink') AKTION.netzLaden(); if (e.key === 'Enter' && e.target.id === 'bibFrage') bibSuche(); });

// Live-Ton der Lautstärke ohne Neurechnen
function lautJetzt(id) { const a = G && G.aktiv.get(id); if (a) a.g.gain.setTargetAtTime(S.loops[id].vol, ac.currentTime, 0.02); }
document.addEventListener('change', (e) => { if (e.target.id === 'spurVol') lautJetzt(spurId); });

// Kopf, Transport, Pads
function knoepfe() {
  $('#play').onclick = playTaste;
  $('#rec').onclick = recTaste;
  $('#bpmKnopf').onclick = blattTempo;
  $('#tonart').onclick = () => blattTonart();
  $('#menue').onclick = () => blattMenue();
  $('#modusTeil').onclick = () => modusWahl('teil');
  $('#modusSong').onclick = () => modusWahl('song');
  for (const b of $$('#stufe button')) b.onclick = () => setze(['teile', teilJetzt().id, 'stufe'], +b.dataset.s);
  $('#padRec').onclick = () => { padRec = !padRec; if (padRec && !T.laeuft && !GAST()) starte(T.modus); hinweis(padRec ? 'Pads landen jetzt im Teil – einfach mittrommeln.' : 'Pads spielen nur noch live.'); zeichneSpaeter(); };
  $('#padRaster').onclick = () => { einst.raster = !einst.raster; merkEinst(); zeichneSpaeter(); };
  $('#padZurueck').onclick = () => { const v = padVerlauf.pop(); if (!v || !S.teile[v.teil]) return; setze(['teile', v.teil, 'pads'], S.teile[v.teil].pads.slice(0, v.n)); };
  $('#padLeer').onclick = () => { const t = teilJetzt(); setze(['teile', t.id, 'pads'], []); };
  const reiter = (w) => { $('#fSpuren').classList.toggle('sicht', w === 's'); $('#fPads').classList.toggle('sicht', w === 'p'); $('#rSpuren').classList.toggle('an', w === 's'); $('#rPads').classList.toggle('an', w === 'p'); };
  $('#rSpuren').onclick = () => reiter('s');
  $('#rPads').onclick = () => reiter('p');
}

// --- Fokus mit Steuerkreuz und Pfeilen ---
function ebene() { return BL.length ? BL[BL.length - 1].el : !$('#start').hidden ? $('#start') : $('#app'); }
function fokusbar(el) {
  return $$('button, input, [data-a]', el || ebene()).filter((x) => !x.disabled && x.offsetParent !== null && x.type !== 'file');
}
function fokusErstes(el) {
  const l = fokusbar(el);
  const f = (el && l.find((x) => x.classList.contains('akz'))) || l.find((x) => x.id === 'play') || l[0];
  if (f && (el || !document.activeElement || document.activeElement === document.body)) f.focus({ preventScroll: true });
}
function bewege(dx, dy) {
  const ak = document.activeElement, l = fokusbar();
  if (!ak || !l.includes(ak)) { fokusErstes(ebene()); return; }
  if (ak.type === 'range' && dx) { ak.value = +ak.value + dx * +ak.step; ak.dispatchEvent(new Event('input', { bubbles: true })); ak.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const r = ak.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let best = null, bs = Infinity;
  for (const el of l) {
    if (el === ak) continue;
    const q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2;
    const vor = dx ? (x - cx) * dx : (y - cy) * dy, quer = dx ? Math.abs(y - cy) : Math.abs(x - cx);
    if (vor <= 4) continue;
    const s = vor + quer * 2.2;
    if (s < bs) { bs = s; best = el; }
  }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
function druecke() {
  const ak = document.activeElement; if (!ak || ak === document.body) return fokusErstes();
  if (ak.dataset.pad) return padHau(ak.dataset.pad);
  if (ak.tagName === 'INPUT' && ak.type === 'text') return;
  ak.click();
}
function zurueck() { if (BL.length) schliesse(); }

document.addEventListener('keydown', (e) => {
  const tippt = e.target.tagName === 'INPUT' && (e.target.type === 'text' || e.target.type === 'search');
  if (e.key === 'Escape' && !e.shiftKey) { e.preventDefault(); zurueck(); return; }
  if (tippt) return;
  const k = e.key.toLowerCase();
  if (e.key === 'ArrowLeft') { e.preventDefault(); bewege(-1, 0); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); bewege(1, 0); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); bewege(0, -1); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); bewege(0, 1); }
  else if (e.key === 'Enter') { e.preventDefault(); druecke(); }
  else if (e.key === ' ') { e.preventDefault(); playTaste(); }
  else if (e.key === 'Backspace') { e.preventDefault(); zurueck(); }
  else if (k === 'm' && !e.repeat) recTaste();
  else if (!e.repeat && !e.metaKey && !e.ctrlKey) { const p = KLANG.PADS.find((x) => x.taste === k); if (p) padHau(p.id); }
});

// --- Controller ---
const vorher = [];
let stickZeit = 0;
function pad() {
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected) : null;
  if (!gp) return;
  const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), neu = (i) => b(i) && !vorher[i];
  if (neu(0)) { audio(); druecke(); }
  if (neu(1)) zurueck();
  if (neu(2)) playTaste();
  if (neu(3)) recTaste();
  if (neu(4)) waehleTeil(cur - 1);
  if (neu(5)) waehleTeil(cur + 1);
  if (neu(6)) setze(['bpm'], clamp(S.bpm - 2, 50, 200));
  if (neu(7)) setze(['bpm'], clamp(S.bpm + 2, 50, 200));
  if (neu(12)) bewege(0, -1); if (neu(13)) bewege(0, 1); if (neu(14)) bewege(-1, 0); if (neu(15)) bewege(1, 0);
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, jetzt = performance.now();
  if ((Math.abs(ax) > 0.6 || Math.abs(ay) > 0.6) && jetzt > stickZeit) {
    if (Math.abs(ax) > Math.abs(ay)) bewege(Math.sign(ax), 0); else bewege(0, Math.sign(ay));
    stickZeit = jetzt + (stickZeit && jetzt - stickZeit < 60 ? 120 : 260);
  } else if (Math.abs(ax) < 0.3 && Math.abs(ay) < 0.3) stickZeit = 0;
  for (let i = 0; i < gp.buttons.length; i++) vorher[i] = b(i);
}

// ================= 12. Kartenbild und Start =================
function bildZeichnen() {
  const c = $('#bild'); c.hidden = false; $('#app').hidden = true;
  const w = (c.width = innerWidth), h = (c.height = innerHeight), g = c.getContext('2d');
  const hg = g.createRadialGradient(w / 2, h * 0.3, 10, w / 2, h * 0.3, h);
  hg.addColorStop(0, '#3a1840'); hg.addColorStop(1, '#0c0c12'); g.fillStyle = hg; g.fillRect(0, 0, w, h);
  // Ringe der Loops
  const cx = w / 2, cy = h * 0.33;
  SPURFARBEN.slice(0, 6).forEach((f, i) => {
    const r = Math.min(w, h) * (0.1 + i * 0.045), anteil = [0.8, 0.55, 0.95, 0.4, 0.7, 0.62][i];
    g.lineWidth = Math.min(w, h) * 0.026; g.lineCap = 'round'; g.strokeStyle = f; g.shadowColor = f; g.shadowBlur = 18;
    g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2 + i * 0.7, -Math.PI / 2 + i * 0.7 + anteil * Math.PI * 2); g.stroke();
  });
  g.shadowBlur = 0;
  // Kacheln
  const kw = w * 0.2, kh = h * 0.12, gap = w * 0.03, x0 = (w - 4 * kw - 3 * gap) / 2, y0 = h * 0.6;
  for (let r = 0; r < 2; r++) for (let s = 0; s < 4; s++) {
    const f = SPURFARBEN[(r * 4 + s) % SPURFARBEN.length], an = (r + s) % 3 !== 1, x = x0 + s * (kw + gap), y = y0 + r * (kh + gap);
    g.fillStyle = an ? f : '#1e1e26'; g.shadowColor = f; g.shadowBlur = an ? 24 : 0;
    g.beginPath(); g.roundRect ? g.roundRect(x, y, kw, kh, 14) : g.rect(x, y, kw, kh); g.fill();
    g.shadowBlur = 0; g.fillStyle = an ? 'rgba(0,0,0,.35)' : f;
    for (let i = 0; i < 14; i++) { const v = Math.abs(Math.sin(i * 1.7 + r * 3 + s)) * kh * 0.4 + 3; g.fillRect(x + 8 + i * ((kw - 16) / 14), y + kh - 8 - v, (kw - 16) / 14 - 2, v); }
  }
}

async function ladeQuellen() {
  for (const id of Object.keys(S.loops)) { const q = await DB.hol(id); if (q) QUELLE.set(id, q); }
  pruefeRender(true); zeichneSpaeter();
}

function los() {
  if (BILD) { bildZeichnen(); addEventListener('resize', bildZeichnen); return; }
  padsBauen(); knoepfe(); zeichne(); ladeQuellen();
  $('#aufnahmeBand').onclick = () => { if (A.aktiv) recTaste(); };
  requestAnimationFrame(bild);
  if (GAST()) {
    const frag = () => { if (standDa) return; runde.sende({ t: 'hallo' }, 0); setTimeout(frag, 2500); };
    frag(); hinweis('Warte auf das Projekt vom Gastgeber …');
  }
  else if (!TEST && !Object.keys(S.loops).length && !lies('gesehen', false)) {
    $('#start').hidden = false;
    setTimeout(() => $('#startStarter').focus(), 50);
    $('#startStarter').onclick = async () => { schreib('gesehen', true); $('#start').hidden = true; audio(); setze(['bpm'], 92); await starterHolen(KLANG.STARTER.map((s) => s.id), true); starte('teil'); $('#play').focus(); };
    $('#startLeer').onclick = () => { schreib('gesehen', true); $('#start').hidden = true; audio(); $('#play').focus(); };
  }
  // Ohne Netz: sagen, was fehlt
  addEventListener('offline', () => hinweis('Kein Internet: YouTube, SoundCloud und freie Musik gehen gerade nicht. Aufnehmen, Pads und Starter-Klänge schon.', 5000));
  // Ton freischalten bei der ersten Berührung
  addEventListener('pointerdown', () => audio(), { once: true });
}
los();
