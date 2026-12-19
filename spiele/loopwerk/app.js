// Loopwerk – Loop-Station für die CoMsole
//
// Man fängt an wie an einer Loop-Station: tippen, singen, tippen. Aus der Länge werden Takte und Tempo.
// Jede weitere Aufnahme kommt als neue Zeile obendrauf. Eine Spur ist Ton (Aufnahme, Ausschnitt)
// oder Noten (gesummt, auf Tasten gespielt), Noten klingen mit eingebauten Klängen oder einem eigenen Instrument.
// In der Zeitleiste ist jedes Feld eine Wiederholung einer Spur: an oder aus, je Abschnitt.
//
// Aufbau dieser Datei:
//   1. Grundlagen (Adressen, Runde, Speicher)
//   2. Projekt: Tempo, Tonart, Spuren, Muster, Abschnitte, Folge
//   3. Ton: Knoten, Spuren rechnen (Tempo, Tonart, Autotune), eigene Instrumente
//   4. Transport: Taktgeber, der Loops, Noten, Beat, Pads und Auto-Effekte plant (auch fürs Speichern als WAV)
//   5. Aufnehmen: erster Loop frei, weitere im Takt, Summen → Noten, eigenes Instrument, Mitschnitt
//  5b. Tasten und MIDI
//   6. Quellen: YouTube, SoundCloud, freie Musik (Openverse, Internet Archive), Datei, Starter-Klänge
//   7. Zuschnitt: Ausschnitt wählen, auf Takte einrasten
//   8. Blätter: Spur bearbeiten, Aufnehmen, Tasten, Tonart, Abschnitt, Menü
//   9. Oberfläche: Zeitleiste, Pads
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
//   Gast → Gastgeber sende { t:'ton', m, k, v, klang, an } eine Taste gedrückt (an:1) oder losgelassen (an:0)
//   Gastgeber → alle funke { t:'pos', l, i, s, m }       wo der Song gerade ist (5× pro Sekunde)
'use strict';

// ================= 1. Grundlagen =================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const SUCHE = new URLSearchParams(location.search);
const BILD = SUCHE.has('bild'), TEST = SUCHE.has('test'), STUMM = SUCHE.has('stumm');
const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], namen: {}, sende() {}, funke() {} };
const NETZ = !!window.CoMsoleRunde;
// Eigene Ecke: ein Gast spielt für sich, mit eigenem Takt und eigenem Ton (am besten Kopfhörer).
// Solange schickt sein Gerät nichts in die Runde. Neue Spuren gibt er danach in die Session.
const ECKE = { an: false, vorher: new Set(), teileVorher: new Set() };
const GASTGERAET = () => NETZ && runde.ich !== 0;
const GAST = () => GASTGERAET() && !ECKE.an; // in der eigenen Ecke ist das Gerät sein eigener Gastgeber
{
  const sende = runde.sende.bind(runde), funke = runde.funke.bind(runde);
  runde.sende = (d, platz) => { if (!ECKE.an) sende(d, platz); };
  runde.funke = (d, platz) => { if (!ECKE.an) funke(d, platz); };
}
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
// Ein neuer Song ist wie eine leere Loop-Station: ein Abschnitt, keine Spur, kein Beat.
// Die erste Aufnahme bestimmt Länge und Tempo.
function neuesProjekt() {
  const t = neuerTeil('strophe'); t.takte = 4;
  return { v: 2, bpm: 100, tonart: null, stil: null, autoFx: true, loops: {}, instrumente: {}, teile: { [t.id]: t }, folge: [t.id] };
}
let S = (!GAST() && lies('stand', null)) || neuesProjekt();
function heile() {
  S.loops = S.loops || {}; S.teile = S.teile || {}; S.instrumente = S.instrumente || {}; S.rollen = S.rollen || {}; S.ecke = S.ecke || {};
  S.folge = (S.folge || []).filter((id) => S.teile[id]);
  if (!S.folge.length) { const n = neuerTeil('strophe'); S.teile[n.id] = n; S.folge = [n.id]; }
  for (const l of Object.values(S.loops)) {
    l.art = l.art || 'ton';
    if (l.art !== 'noten') continue;
    l.noten = l.noten || []; l.ziel = l.takte;
    // Spuren von früher: beim Einspielen fest auf Sechzehntel gerastet
    if (l.q == null) l.q = l.noten.length && l.noten.every((n) => Number.isInteger(n[0])) ? 1 : 0;
  }
  for (const t of Object.values(S.teile)) {
    t.loops = t.loops || {}; t.pads = t.pads || [];
    for (const id of Object.keys(t.loops)) { if (t.loops[id] === true) t.loops[id] = '1'; if (!S.loops[id] || !/1/.test(t.loops[id])) delete t.loops[id]; }
  }
  cur = clamp(cur, 0, S.folge.length - 1);
}
let cur = 0; // gewählte Stelle in der Folge
heile();
const teilJetzt = () => S.teile[S.folge[clamp(cur, 0, S.folge.length - 1)]];
const einst = Object.assign({ metronom: false, tonHier: false, raster: true, rasterQ: 1, latenz: 0, einzaehlen: 1, aufFaktor: 1, aufArt: 'ton', echoWeg: true, browserEcho: true, latMess: null }, lies('einst', {}));
const merkEinst = () => schreib('einst', einst);

// Muster einer Spur in einem Abschnitt: '1' = jede Wiederholung, '0001' = nur jede vierte,
// '1000' = einmal am Anfang. Es wiederholt sich, wenn der Abschnitt länger ist. Fehlt es: Spur aus.
const musterAn = (p, j) => !!p && p[j % p.length] === '1';
function musterVoll(p, n) { let r = ''; for (let j = 0; j < n; j++) r += musterAn(p, j) ? '1' : '0'; return r; }
const schritteVon = (l) => Math.max(1, Math.round((l.art === 'noten' ? l.takte : l.ziel) * 16)); // Länge einer Wiederholung
const slotsIn = (teil, l) => Math.max(1, Math.ceil((teil.takte * 16) / schritteVon(l) - 1e-6));
const MUSTER = [['1', 'Immer'], ['10', 'Jede 2.'], ['0001', 'Jede 4.'], ['einmal', 'Nur 1×']];
function musterAus(art, teil, l) { return art === 'einmal' ? '1' + '0'.repeat(slotsIn(teil, l) - 1) : art; }
// Raster einer Spur: l.q = Feldgröße in Sechzehnteln (0 = aus), l.qs = wie stark (1 = genau, 0.5 = halber Weg).
// Noten bleiben so gespeichert, wie sie gespielt wurden; das Raster wirkt beim Abspielen und Zeichnen
// und lässt sich jederzeit umstellen. Ton-Spuren werden damit neu gerechnet (DSP.rasteTon).
const RASTER = [[0, 'Aus'], [4, '¼'], [2, '⅛'], [1, '1⁄16'], [4 / 3, 'Triolen']];
const rasterVon = (l) => RASTER.find((r) => Math.abs(r[0] - (l.q || 0)) < 0.01) || RASTER[0];
function rasterStelle(pos, l, LL) {
  if (!l.q) return pos;
  let p = pos + (Math.round(pos / l.q) * l.q - pos) * (l.qs ?? 1);
  if (p >= LL - 0.005) p -= LL;
  return p < 0 ? 0 : p;
}
// Noten einer Spur, wie sie klingen: [stelle, länge, midi, stärke, nummer in l.noten]
const NOTENQ = new Map();
function notenVon(l) {
  const LL = schritteVon(l), k = `${l.q || 0}|${l.qs ?? 1}|${LL}`, alt = NOTENQ.get(l.id);
  if (alt && alt.noten === l.noten && alt.k === k) return alt.r;
  const r = l.noten.map((n, i) => [rasterStelle(n[0], l, LL), n[1], n[2], n[3], i]);
  NOTENQ.set(l.id, { noten: l.noten, k, r });
  return r;
}
// Wie lang die erste Spur ist: das Grundmaß der Loop-Station
const basisTakte = () => { const l = Object.values(S.loops)[0]; return l ? Math.max(1, l.art === 'noten' ? l.takte : l.ziel) : teilJetzt().takte; };
const istLeer = () => !Object.keys(S.loops).length;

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
  if (blattSpurEl && spurId && !tippt) { if (S.loops[spurId]) { inhalt(blattSpurEl, spurHtml()); rolleZeichnen(); } else schliesse(); }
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
  const aus = ctx.createGain(); aus.connect(ziel); // alles, was aus dem Lautsprecher kommt (fürs Herausrechnen beim Aufnehmen)
  master.connect(komp).connect(aus);
  const musik = ctx.createGain(); musik.connect(master);
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 20000; filter.Q.value = 0.8;
  const loops = ctx.createGain(); loops.connect(filter).connect(musik);
  const trommeln = ctx.createGain(); trommeln.gain.value = 0.8; trommeln.connect(musik);
  const fx = ctx.createGain(); fx.gain.value = 0.75; fx.connect(master);
  const klick = ctx.createGain(); klick.gain.value = 0.6; klick.connect(aus);
  const kratz = ctx.createGain(); kratz.connect(master); // Scratch-Teller
  return { ctx, master, aus, musik, filter, loops, trommeln, fx, klick, kratz, aktiv: new Map() };
}

const QUELLE = new Map();  // id → Float32Array (DSP.SR, mono): der Ausschnitt mit etwas Rand
const FERTIG = new Map();  // id → { buf, bpm, schl, welle }: fertig gerechnet fürs Projekt
const RECHNET = new Set();

// Halbtöne, um die eine Spur verschoben wird: Tonart angleichen + eigene Verschiebung
function wirkHalb(l) { if (l.klang === 'drums') return 0; return (l.anpassen && l.tonart && S.tonart ? DSP.abstand(l.tonart, S.tonart) : 0) + (l.halb || 0); }
function schluessel(l) { return [S.bpm, l.a, l.b, l.ziel, wirkHalb(l), l.autotune, S.tonart ? S.tonart.grund + S.tonart.modus : '-', l.q || 0, l.qs ?? 1].join('|'); }

let rechenZeit = null;
function pruefeRender(sofort) { clearTimeout(rechenZeit); rechenZeit = setTimeout(rechneNaechste, sofort ? 0 : 350); }
function rechneNaechste() {
  if (!ac) return; // erst nach der ersten Eingabe
  samplerVorbereiten();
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
  if (l.q) seg = DSP.rasteTon(seg, (l.ziel * 16) / l.q, l.qs ?? 1);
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

// Eigenes Instrument: der aufgenommene Klang, je Halbton einmal umgerechnet (Länge bleibt, kein Mickey-Maus-Tempo)
const SAMPLE = new Map(); // 'id|halbtöne' → AudioBuffer
function sampleBuf(instId, midi) {
  const inst = S.instrumente[instId], q = QUELLE.get(instId); if (!inst || !q || !ac) return null;
  const halb = clamp(Math.round(midi - inst.grund), -30, 30), k = instId + '|' + halb;
  let b = SAMPLE.get(k);
  if (!b) {
    const d = DSP.wandle(q, Math.round((q.length / DSP.SR) * ac.sampleRate), halb, ac.sampleRate);
    b = ac.createBuffer(1, d.length, ac.sampleRate); b.getChannelData(0).set(d); SAMPLE.set(k, b);
  }
  return b;
}
function sampleVergessen(id) { for (const k of [...SAMPLE.keys()]) if (k.startsWith(id + '|')) SAMPLE.delete(k); }
// Eine Note mit eingebautem Klang oder eigenem Instrument. dauer = null: bis stop(t).
function spieleTon(ctx, ziel, klang, midi, t, dauer, v) {
  if (klang === 'drums') { const p = KLANG.SCHLAG[midi]; if (p) KLANG.spiele(ctx, ziel, p.id, t, v); return { stop() {} }; }
  if (!S.instrumente[klang]) return KLANG.note(ctx, ziel, KLANG.TOENE.some((x) => x.id === klang) ? klang : 'piano', midi, t, dauer, v);
  const b = sampleBuf(klang, midi); if (!b) return null;
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; g.gain.value = v;
  src.connect(g).connect(ziel); src.start(t);
  let aus = false;
  const stop = (te) => { if (aus) return; aus = true; te = Math.max(te, t + 0.02); g.gain.setValueAtTime(v, te); g.gain.setTargetAtTime(0, te, 0.03); try { src.stop(te + 0.25); } catch { /* egal */ } };
  if (dauer != null) stop(t + dauer);
  return { stop };
}
// Vorher umrechnen, damit beim Spielen nichts hakt
function samplerVorbereiten() {
  if (!ac) return;
  for (const l of Object.values(S.loops)) if (l.art === 'noten' && S.instrumente[l.klang]) for (const n of l.noten) sampleBuf(l.klang, n[2] + wirkHalb(l));
}
const notenName = (m) => NOTEN[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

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
    const LL = schritteVon(l), im = s % LL, an = !l.stumm && musterAn(teil.loops[l.id], Math.floor(s / LL));
    if (l.art === 'noten') {
      if (!an) continue;
      for (const n of notenVon(l)) {
        if (Math.floor(n[0]) !== im) continue;
        if (live && T.skip.delete(`n:${l.id}:${teil.id}:${s}:${n[2]}`)) continue;
        spieleTon(ctx, Z.loops, l.klang, n[2] + wirkHalb(l), t + (n[0] - im) * d, Math.min(n[1], L - s) * d, (n[3] || 0.85) * (l.vol ?? 0.9));
      }
      continue;
    }
    const f = FERTIG.get(l.id), akt = Z.aktiv.get(l.id);
    if (!an || !f) { if (akt && akt.bis > t + 0.001) stoppeQuelle(akt, t); if (akt) Z.aktiv.delete(l.id); continue; }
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
  if (A.aktiv && A.ende && ac.currentTime > A.ende + Math.max(latenz(), A.ref ? 0.3 : 0) + 0.2) aufnahmeFertig();
  if (A.aktiv && A.instrument && ac.currentTime - A.start > 4) instrumentStopp();
  if (A.aktiv && A.basis && ac.currentTime - A.start > 40) basisStopp();
  if (A.aktiv && !A.frei && !A.basis && !A.instrument && !A.ende && ac.currentTime - latenz() > A.start + 16 * 16 * schrittDauer()) aufnahmeStopp();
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
  if (A.aktiv && !A.frei && !A.basis && !A.instrument && !still) {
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
  const el = $(`#zeit .zab[data-i="${cur}"]`); if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// Song als MP3 oder WAV: derselbe Plan im OfflineAudioContext
async function songSpeichern(format = 'mp3') {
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
  if (format === 'wav') return sichern(DSP.wav(buf), 'loopwerk-song.wav');
  try { await sichern(await alsMp3(buf), 'loopwerk-song.mp3'); }
  catch { hinweis('MP3 ging nicht – ich speichere als WAV.'); await sichern(DSP.wav(buf), 'loopwerk-song.wav'); }
}
// MP3 mit lamejs (LGPL, liegt der Karte bei: lame.min.js). Wird erst geladen, wenn man es braucht.
async function alsMp3(buf) {
  await ladeSkript('lame.min.js', () => !!window.lamejs);
  hinweis('MP3 wird gepresst …', 8000);
  const enc = new window.lamejs.Mp3Encoder(2, buf.sampleRate, 160), L = buf.getChannelData(0), R = buf.getChannelData(1), BLK = 1152, raus = [];
  const ganz = (a, i0, n) => { const r = new Int16Array(n); for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, a[i0 + i])); r[i] = v < 0 ? v * 32768 : v * 32767; } return r; };
  for (let i = 0, k = 0; i < L.length; i += BLK, k++) {
    const n = Math.min(BLK, L.length - i), d = enc.encodeBuffer(ganz(L, i, n), ganz(R, i, n));
    if (d.length) raus.push(new Uint8Array(d));
    if (k % 300 === 0) await new Promise((ok) => setTimeout(ok)); // Bildschirm nicht einfrieren
  }
  const e = enc.flush(); if (e.length) raus.push(new Uint8Array(e));
  return new Blob(raus, { type: 'audio/mpeg' });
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
// basis: der erste Loop, frei wie bei einer Loop-Station (tippen, singen, tippen). instrument: ein Klang für die Tasten.
// art: 'ton' wird eine Ton-Spur, 'summen' eine Noten-Spur.
const A = { aktiv: false, frei: false, basis: false, instrument: false, art: 'ton', start: 0, ende: null, takte: 0, bloecke: [], ref: false, knoten: null, teilI: 0, quelle: null, spieler: null };
let mikStrom = null, tabStrom = null;
// Verzug zwischen „klingt aus dem Lautsprecher“ und „steht in der Aufnahme“. Sobald beim Aufnehmen einmal
// die laufenden Spuren im Mikrofon gefunden wurden, ist er gemessen (einst.latMess), vorher geschätzt.
const latenz = () => hoerVerzug() + (einst.latMess ?? 0.015) + (einst.latenz || 0) / 1000;
function latenzGemessen(verzug) {
  const neu = clamp(verzug - hoerVerzug(), 0, 0.4);
  einst.latMess = einst.latMess != null && Math.abs(einst.latMess - neu) < 0.03 ? (einst.latMess + neu) / 2 : neu;
  merkEinst();
}

async function mikrofon(roh) {
  const art = roh ? 'roh' : einst.browserEcho ? 'singen' : 'singenOhne';
  try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch { /* egal */ }
  if (mikStrom && mikStrom.art === art && mikStrom.s.active) return mikStrom.s;
  if (mikStrom) mikStrom.s.getTracks().forEach((t) => t.stop());
  // Singen: Echo-Filter des Browsers an (abschaltbar im Menü). Verlassen kann man sich darauf nicht, deshalb
  // rechnet Loopwerk die laufenden Spuren nach der Aufnahme selbst heraus (DSP.echoWeg).
  // Mitschneiden über Lautsprecher: aus, sonst löscht der Browser genau die Musik.
  const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !roh && !!einst.browserEcho, noiseSuppression: false, autoGainControl: false } });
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

// mitRef: neben dem Mikrofon wird mitgeschrieben, was gerade aus dem Lautsprecher kommt (gleiche Uhr,
// gleiche Blöcke). Damit lassen sich die laufenden Spuren nachher aus der Aufnahme herausrechnen.
function mitschnittStart(strom, mitRef) {
  const src = strom instanceof AudioNode ? strom : ac.createMediaStreamSource(strom), still = ac.createGain();
  const ref = !!(mitRef && einst.echoWeg && G.aus), node = ac.createScriptProcessor(2048, ref ? 2 : 1, 1);
  let weiche = null;
  still.gain.value = 0; A.bloecke = []; A.ref = ref;
  const bloecke = A.bloecke;
  node.onaudioprocess = (e) => {
    const d = e.inputBuffer.getChannelData(0), n = d.length / ac.sampleRate;
    // Der Block wurde ungefähr zwei Blocklängen vor seiner Abspielzeit aufgenommen
    const t = e.playbackTime != null ? e.playbackTime - 2 * n : ac.currentTime - n;
    bloecke.push({ t, d: d.slice(), r: ref ? e.inputBuffer.getChannelData(1).slice() : null });
    if (A.frei && bloecke.length % 8 === 0) zeigeBand();
  };
  if (ref) { weiche = ac.createChannelMerger(2); src.connect(weiche, 0, 0); G.aus.connect(weiche, 0, 1); weiche.connect(node); }
  else src.connect(node);
  node.connect(still).connect(ac.destination);
  A.knoten = { src, node, still, weiche };
}
function mitschnittEnde() {
  if (!A.knoten) return;
  try { A.knoten.src.disconnect(A.knoten.weiche || A.knoten.node); A.knoten.node.disconnect(); A.knoten.still.disconnect(); if (A.knoten.weiche) { G.aus.disconnect(A.knoten.weiche); A.knoten.weiche.disconnect(); } } catch { /* egal */ }
  A.knoten.node.onaudioprocess = null; A.knoten = null;
}
function mitschnittDaten(von, bis, kanal = 'd', bloecke = A.bloecke) {
  const sr = ac.sampleRate, n = Math.max(1, Math.round((bis - von) * sr)), out = new Float32Array(n);
  // Die Blöcke hängen lückenlos aneinander: nur der erste wird nach seiner Zeit gesetzt, die anderen direkt dahinter.
  // (Jeden einzeln zu runden verschiebt mal einen um eine Abtastung – das stört beim Herausrechnen des Echos.)
  // Erst bei einem echten Aussetzer (mehr als ein halber Block daneben) wird neu angesetzt.
  let o = null;
  for (const b of bloecke) {
    const q = b[kanal], soll = (b.t - von) * sr;
    if (o == null || Math.abs(soll - o) > b.d.length / 2) o = Math.round(soll);
    if (q && o < n && o + q.length > 0) for (let j = Math.max(0, -o); j < q.length && o + j < n; j++) out[o + j] = q[j];
    o += b.d.length;
  }
  return out;
}
// Echo herausrechnen: nebenher in einem Worker (dsp.js lädt sich dort selbst), damit der Takt nicht stolpert.
// Geht kein Worker, rechnet die Seite selbst.
let echoArbeiter = null, echoNr = 0;
const echoWarten = new Map();
function echoRechnen(x, r, sr) {
  return new Promise((ok) => {
    const nix = () => ok({ y: DSP.resample(x, sr, DSP.SR), db: 0, verzug: null });
    const selbst = () => { try { ok(DSP.echoVonRoh(x, r, sr)); } catch { nix(); } };
    if (echoArbeiter === false) return selbst();
    try {
      if (!echoArbeiter) {
        echoArbeiter = new Worker('dsp.js');
        echoArbeiter.onmessage = (e) => { const f = echoWarten.get(e.data.id); echoWarten.delete(e.data.id); if (f) f(e.data); };
        echoArbeiter.onerror = () => { echoArbeiter = false; const alle = [...echoWarten.values()]; echoWarten.clear(); for (const f of alle) f(null); };
      }
      const id = ++echoNr;
      const uhr = setTimeout(() => { if (echoWarten.delete(id)) nix(); }, 20000);
      echoWarten.set(id, (d) => { clearTimeout(uhr); if (d) ok(d); else selbst(); });
      echoArbeiter.postMessage({ id, x, r, sr });
    } catch { echoArbeiter = false; selbst(); }
  });
}
function zeigeBand() {
  const b = $('#aufnahmeBand');
  if (!A.aktiv) { b.hidden = true; return; }
  b.hidden = false;
  if (A.frei) { const sek = A.bloecke.length * 2048 / ac.sampleRate; b.innerHTML = `● Mitschnitt ${sek.toFixed(0)} s<br><small>hier tippen: fertig</small>`; return; }
  if (A.basis || A.instrument) {
    const sek = Math.max(0, ac.currentTime - A.start).toFixed(1).replace('.', ',');
    const html = A.basis ? `<b>${sek} s</b>● ${A.art === 'summen' ? 'Summen' : 'Erster Loop'} · tippen, wenn die Schleife rund ist` : `<b>${sek} s</b>● Dein Klang · tippen: fertig (höchstens 4 s)`;
    if (b.innerHTML !== html) b.innerHTML = html;
    return;
  }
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
  if (A.aktiv) return A.frei ? freiStopp() : A.basis ? basisStopp() : A.instrument ? instrumentStopp() : aufnahmeStopp();
  if (basisFrei()) return basisStart('ton');
  blattAufnahme();
}
// Der erste Loop geht frei, solange nichts den Takt vorgibt (kein Beat, kein Metronom)
const basisFrei = () => istLeer() && !GAST() && !T.laeuft && !S.stil && !einst.metronom;

async function basisStart(art) {
  if (!audio() || A.aktiv) return;
  let s; try { s = await mikrofon(false); } catch { return hinweis('Kein Mikrofon – bitte im Browser erlauben.'); }
  mitschnittStart(s);
  Object.assign(A, { aktiv: true, frei: false, basis: true, instrument: false, art, start: ac.currentTime + 0.03, ende: null });
  zeigeBand(); zeichneSpaeter();
}
// Aus der Länge des ersten Loops werden Takte und Tempo: die Taktzahl, deren Tempo am besten
// zum erkannten Puls passt (ohne Puls: am nächsten an 100 BPM)
function basisTakt(y, dauer) {
  const erk = DSP.tempo(y);
  let best = null;
  for (const n of [1, 2, 3, 4, 6, 8, 12, 16]) {
    const bpm = (n * 240) / dauer; if (bpm < 60 || bpm > 180) continue;
    const fehler = (erk ? Math.min(...[0.5, 1, 2].map((k) => Math.abs(Math.log2(bpm / (erk * k))))) : 0) + 0.15 * Math.abs(Math.log2(bpm / 100));
    if (!best || fehler < best.fehler) best = { takte: n, bpm, fehler };
  }
  if (!best) { const n = clamp(Math.round((dauer * 100) / 240), 1, 16); best = { takte: n, bpm: (n * 240) / dauer }; }
  return { takte: best.takte, bpm: clamp(Math.round(best.bpm), 50, 200) };
}
function basisStopp() {
  const lat = latenz(), bis = ac.currentTime, dauer = bis - A.start;
  if (dauer < 0.5) return aufnahmeAbbrechen('Zu kurz – tippen, singen, nochmal tippen.');
  const x = mitschnittDaten(A.start + lat, bis + lat);
  mitschnittEnde(); A.aktiv = false; A.basis = false; zeigeBand();
  if (DSP.spitze(x) < 0.003) { hinweis('Da war nichts zu hören – ist das Mikrofon an?'); zeichneSpaeter(); return; }
  const y = DSP.normalisiere(DSP.resample(x, ac.sampleRate, DSP.SR));
  const { takte, bpm } = basisTakt(y, dauer);
  setze(['bpm'], bpm);
  setze(['teile', teilJetzt().id, 'takte'], takte);
  const l = A.art === 'summen'
    ? notenAusSummen(y, takte, cur)
    : neueSpur({ x: y, a: 0, b: y.length / DSP.SR, takte, quelle: { art: 'mikro', titel: 'Eigene Aufnahme' }, name: 'Loop 1', teilI: cur, tempoBekannt: true });
  if (!l) return;
  starte('teil');
  hinweis(`${l.name}: ${takte} ${takte === 1 ? 'Takt' : 'Takte'} bei ${bpm} BPM. Mit ● kommt die nächste Spur obendrauf.`, 5000);
}

// Eigenes Instrument: einen kurzen Klang aufnehmen („Aaah“, „Dum“, Klatschen), danach spielen ihn die Tasten
async function instrumentStart() {
  if (!audio() || A.aktiv) return;
  let s; try { s = await mikrofon(false); } catch { return hinweis('Kein Mikrofon – bitte im Browser erlauben.'); }
  mitschnittStart(s);
  Object.assign(A, { aktiv: true, frei: false, basis: false, instrument: true, start: ac.currentTime + 0.03, ende: null });
  zeigeBand(); zeichneSpaeter();
}
function instrumentStopp() {
  const lat = latenz(), x = mitschnittDaten(A.start + lat, ac.currentTime + lat);
  mitschnittEnde(); A.aktiv = false; A.instrument = false; zeigeBand(); zeichneSpaeter();
  const peak = DSP.spitze(x);
  if (peak < 0.003) return hinweis('Da war nichts zu hören – ist das Mikrofon an?');
  let y = DSP.resample(x, ac.sampleRate, DSP.SR);
  // Stille vorne und hinten weg, sanft ein- und ausblenden
  const grenze = DSP.spitze(y) * 0.06;
  let a = 0, e = y.length - 1;
  while (a < e && Math.abs(y[a]) < grenze) a++;
  while (e > a && Math.abs(y[e]) < grenze) e--;
  y = DSP.normalisiere(y.slice(Math.max(0, a - DSP.SR * 0.005), Math.min(y.length, e + DSP.SR * 0.06)), 0.8);
  const ein = Math.min(y.length, DSP.SR * 0.004), aus = Math.min(y.length, DSP.SR * 0.04);
  for (let i = 0; i < ein; i++) y[i] *= i / ein;
  for (let i = 0; i < aus; i++) y[y.length - 1 - i] *= i / aus;
  if (y.length < DSP.SR * 0.05) return hinweis('Zu kurz – nochmal, etwas länger.');
  const g = DSP.grundton(y), id = neueId(), n = Object.keys(S.instrumente).length + 1;
  QUELLE.set(id, y); DB.leg(id, y);
  setze(['instrumente', id], { id, name: 'Ich ' + n, grund: g ?? 60, gestimmt: g != null, von: runde.ich });
  if (NETZ) sendeQuelle(id);
  TASTEN.klang = id;
  hinweis(g != null ? `Dein Instrument „Ich ${n}“ (Grundton ${notenName(g)}) – spiel es auf den Tasten.` : `„Ich ${n}“ hat keinen klaren Ton – klingt trotzdem in allen Tonhöhen.`, 4500);
  blattTasten();
}
// Im Takt einsingen oder einspielen: einst.einzaehlen Takte vorzählen, Länge = einst.aufFaktor × erster Loop (0 = bis Stopp)
async function aufnahme(intern) {
  if (!audio() || A.aktiv) return;
  let s = null;
  if (intern) A.intern = intern; // ein Knoten im Spiel (Scratch-Teller), kein Mikrofon
  else { A.intern = null; try { s = await mikrofon(false); } catch { return hinweis('Kein Mikrofon – bitte im Browser erlauben.'); } }
  if (GAST() && !intern) { // Gäste: frei aufnehmen, dann auf das Tempo zuschneiden
    A.quelle = { art: 'mikro', titel: 'Aufnahme' };
    mitschnittStart(s); Object.assign(A, { aktiv: true, frei: true, spieler: null }); zeigeBand(); zeichneSpaeter();
    return;
  }
  mitschnittStart(intern || s, !intern);
  const n = einst.einzaehlen, d = schrittDauer(), tk = 16 * d;
  const takte = einst.aufFaktor ? aufTakte(einst.aufFaktor) : 0;
  Object.assign(A, { aktiv: true, frei: false, basis: false, instrument: false, art: einst.aufArt === 'summen' ? 'summen' : 'ton', ende: null, takte: 0, teilI: cur });
  if (!T.laeuft) { starte('teil', n); A.start = T.tNaechst + n * tk; }
  else {
    const e = T.verlauf[T.verlauf.length - 1];
    if (!e) A.start = T.tNaechst + tk + n * tk;
    else if (e.k < 0) { A.start = e.t + -e.k * d + n * tk; A.teilI = T.startPos; }
    else {
      // Los geht's dort, wo eine Spur dieser Länge im Abschnitt anfängt (mindestens n Takte weg),
      // damit die neue Spur genau auf den Loops darunter sitzt
      const LL = takte ? Math.min(takte * 16, e.L) : 16;
      let bis = LL - (e.s % LL);
      if (e.s + bis > e.L) bis = e.L - e.s;
      while (bis < n * 16 + 1) bis += LL;
      A.start = e.t + bis * d; A.teilI = e.i;
    }
  }
  if (takte) { A.takte = takte; A.ende = A.start + A.takte * tk; }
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
  mitschnittEnde(); Object.assign(A, { aktiv: false, ende: null, basis: false, instrument: false }); zeigeBand(); zeichneSpaeter();
  if (text) hinweis(text);
}
function aufnahmeFertig() {
  if (!A.ende) { // 16 Takte voll oder Transport gestoppt
    A.takte = 16; A.ende = A.start + 16 * schrittDauer() * 16;
  }
  const { start: von, ende: bis, takte, art, teilI, intern, bloecke, ref } = A;
  mitschnittEnde(); A.aktiv = false; A.ende = null; A.intern = null; zeigeBand(); zeichneSpaeter();
  // y: der Loop als Ton (DSP.SR). echo: ob die laufenden Spuren herausgerechnet wurden.
  const fertig = (y, echo) => {
    if (DSP.spitze(y) < (echo && echo.db > 12 ? 0.02 : 0.003)) return hinweis(echo ? 'Außer den laufenden Spuren war nichts zu hören – ist das Mikrofon nah genug?' : 'Da war nichts zu hören – ist das Mikrofon an?', 4500);
    y = DSP.normalisiere(y);
    if (art === 'summen') { const l = notenAusSummen(y, takte, teilI); if (l) hinweis(`${l.name}: ${l.noten.length} Noten erkannt – Klang, Raster und einzelne Noten unter ⚙.`, 4500); return; }
    const n = Object.keys(S.loops).length + 1;
    const l = neueSpur({ x: y, a: 0, b: y.length / DSP.SR, takte, quelle: { art: 'mikro', titel: intern ? 'Scratch' : 'Eigene Aufnahme' }, name: (intern ? 'Scratch ' : 'Loop ') + n, teilI, tempoBekannt: true });
    hinweis(`${l.name}: ${takte} ${takte === 1 ? 'Takt' : 'Takte'} – läuft schon mit.${echo ? ' Die laufenden Spuren sind herausgerechnet.' : ''}`, echo ? 4500 : 3400);
  };
  if (intern || !ref || !bloecke.length) {
    const lat = intern ? 0 : latenz();
    return fertig(DSP.resample(mitschnittDaten(von + lat, bis + lat, 'd', bloecke), ac.sampleRate, DSP.SR), false);
  }
  // Mit Vorlauf (Einzählen: da singt noch niemand, das Echo ist allein zu hören) und etwas Nachlauf
  const t0 = Math.max(bloecke[0].t, von - 4), t1 = bis + 0.7;
  echoRechnen(mitschnittDaten(t0, t1, 'd', bloecke), mitschnittDaten(t0, t1, 'r', bloecke), ac.sampleRate).then((o) => {
    const da = o.verzug != null;
    if (da && o.verzug > 0.004 && o.verzug < 0.42) latenzGemessen(o.verzug);
    letztesEcho = da ? { db: o.db, ms: Math.round(o.verzug * 1000) } : null;
    const lat = latenz(), i0 = Math.round((von + lat - t0) * DSP.SR), len = Math.round((bis - von) * DSP.SR), y = new Float32Array(len);
    y.set(o.y.subarray(clamp(i0, 0, o.y.length), clamp(i0 + len, 0, o.y.length)), Math.max(0, -i0));
    fertig(y, da ? o : null);
  });
}
let letztesEcho = null; // was die letzte Aufnahme ergab (steht im Menü)
// Aufnahme-Länge: ein Vielfaches des ersten Loops (höchstens 16 Takte)
const aufTakte = (faktor) => clamp(istLeer() ? 4 * faktor : basisTakte() * faktor, 1, 16);

// Gesummte Melodie → Noten-Spur
function notenAusSummen(y, takte, teilI) {
  if (!S.tonart) { const t = DSP.tonart(y); if (t) setze(['tonart'], { grund: t.grund, modus: t.modus }); }
  const noten = DSP.melodie(y, S.bpm, S.tonart, takte * 16);
  if (!noten.length) { hinweis('Keine Töne erkannt – deutlich summen, ein Ton nach dem anderen.', 4500); return null; }
  const insts = Object.keys(S.instrumente);
  const n = Object.values(S.loops).filter((l) => l.art === 'noten').length + 1;
  return neueNotenSpur({ takte, noten, name: 'Melodie ' + n, klang: insts.length ? insts[insts.length - 1] : 'piano', teilI, q: 1 });
}
function neueNotenSpur({ takte, noten, name, klang, teilI, q }) {
  const erste = istLeer(), id = neueId();
  const l = {
    id, art: 'noten', name, farbe: SPURFARBEN[Object.keys(S.loops).length % SPURFARBEN.length], von: runde.ich, quelle: { art: 'noten', titel: 'Noten' },
    takte, ziel: takte, noten, klang, tonart: S.tonart ? { ...S.tonart } : null, anpassen: true, halb: 0, vol: 0.9,
    q: q ?? (einst.raster ? einst.rasterQ || 1 : 0), qs: 1,
  };
  setze(['loops', id], l);
  spurEinsetzen(id, teilI, erste);
  samplerVorbereiten();
  return l;
}
// Neue Spur: die erste spielt überall, jede weitere im Abschnitt, in dem sie entstand.
// Ist sie länger als der Abschnitt, wächst der Abschnitt mit.
function spurEinsetzen(id, teilI, erste) {
  const l = S.loops[id], teil = S.teile[S.folge[clamp(teilI ?? cur, 0, S.folge.length - 1)]];
  const takte = l.art === 'noten' ? l.takte : l.ziel;
  if (takte > teil.takte) setze(['teile', teil.id, 'takte'], Math.ceil(takte));
  for (const tid of erste ? Object.keys(S.teile) : [teil.id]) setze(['teile', tid, 'loops', id], '1');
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
    id, art: 'ton', name: name || quelle.titel || 'Spur', farbe: SPURFARBEN[Object.keys(S.loops).length % SPURFARBEN.length], von: runde.ich, quelle,
    a: a - c0, b: b - c0, takte, ziel: takte, tonart: tonart ? { grund: tonart.grund, modus: tonart.modus } : null, anpassen: !!tonart, halb: 0, autotune: 0, vol: 0.9, versatz: 0, q: 0, qs: 1,
  };
  QUELLE.set(id, q); DB.leg(id, q);
  setze(['loops', id], l);
  spurEinsetzen(id, teilI, erste);
  if (NETZ) sendeQuelle(id);
  pruefeRender(true);
  return l;
}
function spurWeg(id) {
  for (const t of Object.values(S.teile)) if (t.loops[id]) setze(['teile', t.id, 'loops', id], undefined);
  setze(['loops', id], undefined);
  QUELLE.delete(id); FERTIG.delete(id); DB.weg(id);
  if (TASTEN.spur === id) TASTEN.spur = null;
}

// ================= 5b. Tasten und MIDI =================
// Tasten spielen nur Töne der Song-Tonart, so passt alles. Mit „● Aufnehmen“ landen die Noten
// in einer neuen Noten-Spur (Länge wie der erste Loop), solange man spielt, Runde für Runde obendrauf.
// Ein MIDI-Keyboard spielt alle Töne (Chrome am Computer und Android; am iPhone kann der Browser kein MIDI).
const TASTEN = { klang: 'piano', oktave: 0, rec: false, spur: null, neu: false, instr: 'tasten', ziel: null, verlauf: [], an: new Map() };
// Was man spielt → Name der neuen Spur und fester Klang (Tasten: frei wählbar)
const SPIELART = { tasten: ['Tasten', null], gitarre: ['Gitarre', 'gitarre'], bass: ['Bass', 'zupfbass'], drums: ['Drums', 'drums'], perk: ['Percussion', 'drums'] };
const spielKlang = (instr = TASTEN.instr) => (SPIELART[instr] || SPIELART.tasten)[1] || TASTEN.klang;
// Nach jeder Änderung: Tasten-Blatt und Bühne neu zeichnen (nur was offen ist)
function tastenUI() { if (blattTastenEl) blattTasten(); if (window.BUEHNE) window.BUEHNE.neu(); zeichneSpaeter(); }
const TASTENKEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k'];
function tastenToene() {
  const t = S.tonart || { grund: 9, modus: 'moll' }, grund = 60 + t.grund - (t.grund > 6 ? 12 : 0) + 12 * TASTEN.oktave;
  return [...DSP.LEITER[t.modus], 12].map((x) => grund + x);
}
// Wo der Song gerade ist (Gastgeber: eigener Takt, Gast: geschätzt aus dem, was der Gastgeber funkt)
function posGerade() {
  if (!GAST()) { const p = posJetzt(); return p && p.k >= 0 ? p : null; }
  if (!HP.l) return null;
  const teil = S.teile[S.folge[HP.i]]; if (!teil) return null;
  const L = teil.takte * 16, f = HP.s + (performance.now() - HP.at) / 1000 / schrittDauer();
  return { i: HP.i, f: HP.m === 'teil' ? f % L : f, L };
}
function tonAn(midi, key, v = 0.85, vonNetz, klangWahl) {
  if (!audio() || TASTEN.an.has(key)) return;
  const klang = vonNetz ? vonNetz.klang : klangWahl || TASTEN.klang;
  const hier = !GAST() || einst.tonHier || vonNetz;
  const h = hier ? spieleTon(ac, G.loops, klang, midi, ac.currentTime, null, v) : null;
  TASTEN.an.set(key, { h, midi, v, p: !vonNetz && TASTEN.rec ? posGerade() : null });
  if (!vonNetz) { tasteLeuchtet(midi, true); if (GAST()) runde.sende({ t: 'ton', m: midi, k: key, v, klang, an: 1 }, 0); }
}
function tonAus(key, vonNetz) {
  const e = TASTEN.an.get(key); if (!e) return;
  TASTEN.an.delete(key);
  if (e.h && ac) e.h.stop(ac.currentTime);
  if (vonNetz) return;
  tasteLeuchtet(e.midi, false);
  if (GAST()) runde.sende({ t: 'ton', k: key, an: 0 }, 0);
  if (e.p) notiere(e);
}
function tasteLeuchtet(midi, an) { const b = $(`#tasten [data-ton="${midi}"]`); if (b) b.classList.toggle('hau', an); }
// Aufnahme an: neue Noten-Spur anlegen, Song starten (mit einem Takt Einzählen, wenn er stand)
function tastenRec(instr) {
  if (TASTEN.rec) {
    TASTEN.rec = false;
    const l = S.loops[TASTEN.spur];
    if (l && !l.noten.length && TASTEN.neu) { spurWeg(l.id); hinweis('Nichts gespielt – Spur wieder weg.'); }
    else if (l) hinweis(`${l.name}: ${l.noten.length} ${l.klang === 'drums' ? 'Schläge' : 'Noten'}.`);
    TASTEN.spur = null; TASTEN.ziel = null; tastenUI(); return;
  }
  if (instr) TASTEN.instr = instr;
  if (!GAST() && !T.laeuft) starte('teil', 1);
  if (GAST() && !HP.l) return hinweis('Erst ▶ drücken – dann spielst du in den laufenden Song.');
  const klang = spielKlang(), dr = klang === 'drums';
  // „Dazuspielen“: in eine vorhandene Spur, wenn sie passt (Schlagzeug nur zu Schlagzeug)
  const z = S.loops[TASTEN.ziel];
  if (z && z.art === 'noten' && (z.klang === 'drums') === dr) {
    TASTEN.spur = z.id; TASTEN.neu = false; TASTEN.rec = true; tastenUI();
    return hinweis(`Spiel los – kommt obendrauf in „${z.name}“.`, 3500);
  }
  const [name] = SPIELART[TASTEN.instr] || SPIELART.tasten;
  const n = Object.values(S.loops).filter((l) => l.name.startsWith(name)).length + 1;
  const takte = clamp(istLeer() ? teilJetzt().takte : basisTakte(), 1, 16);
  const l = neueNotenSpur({ takte, noten: [], name: `${name} ${n}`, klang, teilI: cur });
  TASTEN.spur = l.id; TASTEN.neu = true; TASTEN.rec = true; tastenUI();
  hinweis(`Spiel los – alles landet in „${l.name}“ (${takte} ${takte === 1 ? 'Takt' : 'Takte'})${l.q ? `, eingerastet auf ${rasterVon(l)[1]}` : ', frei ohne Raster'}. Raster später ändern: ⚙ der Spur.`, 4500);
}
// Ein einzelner Schlag oder gezupfter Ton: sofort hören, beim Aufnehmen mit fester Länge notieren
function schlag(midi, v, klang) {
  if (!audio()) return;
  const hier = !GAST() || einst.tonHier;
  if (hier) { const h = spieleTon(ac, klang === 'drums' ? G.trommeln : G.loops, klang, midi, ac.currentTime, klang === 'drums' ? null : 1.5, v); if (h && klang === 'drums') h.stop(0); }
  if (GAST()) runde.sende({ t: 'schlag', m: midi, v, klang }, 0);
  if (TASTEN.rec && S.loops[TASTEN.spur] && (S.loops[TASTEN.spur].klang === 'drums') === (klang === 'drums')) {
    const p = posGerade(); if (p) notiere({ p, midi, v, len: klang === 'drums' ? 1 : 2 });
  }
}
// Eine gespielte Note in die Spur schreiben: so, wie sie gespielt wurde. Das Raster der Spur zieht sie beim Abspielen zurecht.
function notiere(e) {
  const l = S.loops[TASTEN.spur], p1 = posGerade(); if (!l || !p1) return;
  const p0 = e.p, LL = schritteVon(l), L = p0.L;
  const roh = Math.round(p0.f * 100) / 100;
  let len = p1.f - p0.f; if (len < 0) len += L;
  len = e.len || Math.max(l.q ? 1 : 0.25, l.q ? Math.round(len) : Math.round(len * 4) / 4);
  const stelle = ((roh % LL) + LL) % LL, midi = e.midi - wirkHalb(l);
  // Schon live gehört: nicht in derselben Runde nochmal spielen
  if (!GAST() && p0.k != null) {
    let schub = rasterStelle(stelle, l, LL) - stelle; if (schub > LL / 2) schub -= LL; else if (schub < -LL / 2) schub += LL;
    const teil = S.teile[S.folge[p0.i]], s = ((Math.floor(roh + schub) % L) + L) % L;
    const dk = (s - p0.s + L) % L, kq = p0.k + (dk <= L / 2 ? dk : dk - L);
    if (teil && kq >= T.k) T.skip.add(`n:${l.id}:${teil.id}:${s}:${midi}`);
  }
  TASTEN.verlauf.push({ id: l.id, n: l.noten.length });
  setze(['loops', l.id, 'noten'], [...l.noten, [stelle, Math.min(len, LL), midi, Math.round(e.v * 100) / 100]]);
}
let midiZugang = null;
async function midiAn() {
  if (!navigator.requestMIDIAccess) return hinweis('MIDI geht in diesem Browser nicht (am iPhone nie). Chrome am Computer oder auf Android nehmen.', 5000);
  try {
    midiZugang = midiZugang || await navigator.requestMIDIAccess();
    const verbinde = (sagen) => {
      let n = 0;
      for (const e of midiZugang.inputs.values()) { e.onmidimessage = midiNachricht; n++; }
      if (sagen) hinweis(n ? `MIDI: ${n} ${n === 1 ? 'Gerät' : 'Geräte'} verbunden – einfach spielen.` : 'Kein MIDI-Gerät gefunden. Anstecken und nochmal tippen.');
    };
    midiZugang.onstatechange = () => verbinde(false);
    verbinde(true);
  } catch { hinweis('MIDI wurde nicht erlaubt.'); }
}
function midiNachricht(e) {
  const [st, no, ve] = e.data, typ = st & 0xf0;
  if (typ === 0x90 && ve > 0) tonAn(no, 'm' + no, 0.3 + (ve / 127) * 0.65);
  else if (typ === 0x80 || typ === 0x90) tonAus('m' + no);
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
       <button data-a="neuMikro" class="akz"><b>🎤 Einsingen</b><small>Mikrofon, im Takt auf den Loops</small></button>
       <button data-a="neuSummen"><b>🎵 Melodie summen</b><small>wird zu Noten – mit Piano, Synth oder deiner Stimme</small></button>
       <button data-a="tasten"><b>🎹 Tasten</b><small>spielen und aufnehmen, auch mit MIDI-Keyboard</small></button>
       <button data-a="spielen" data-w="gitarre"><b>🎸 Gitarre</b><small>Akkord wählen, über die Saiten wischen</small></button>
       <button data-a="spielen" data-w="bass"><b>🎸 Bass</b><small>Saiten zupfen</small></button>
       <button data-a="spielen" data-w="drums"><b>🥁 Schlagzeug</b><small>Pads trommeln</small></button>
       <button data-a="spielen" data-w="perk"><b>🪇 Percussion</b><small>Rassel, Tamburin … auch durch Schütteln</small></button>
       <button data-a="spielen" data-w="scratch"><b>💿 Scratch-Teller</b><small>Platte drehen wie ein DJ</small></button>
       <button data-a="instNeu"><b>🗣 Eigenes Instrument</b><small>„Aaah“ aufnehmen, dann auf den Tasten spielen</small></button>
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
  if (id !== spurId || !blattSpurEl) Object.assign(ROLLE, { wahl: null, zieh: null, links: 0, bereich: null });
  spurId = id;
  const html = spurHtml();
  if (!html) return;
  if (blattSpurEl && BL.some((b) => b.el === blattSpurEl)) inhalt(blattSpurEl, html);
  else blattSpurEl = oeffne(html, () => { blattSpurEl = null; });
  rolleZeichnen();
}
function spurHtml() {
  const l = S.loops[spurId]; if (!l) return '';
  const halb = wirkHalb(l), q = l.quelle || {}, tj = teilJetzt(), p = tj.loops[l.id];
  const taktTxt = (t) => (t < 1 ? '½' : t);
  const noten = l.art === 'noten';
  const musterTeil = `<h4>In ${esc(teilName(tj))} <small>(oder in der Zeitleiste die Felder antippen)</small></h4>
   <div class="wahlen">${MUSTER.map(([k, n]) => { const m = musterAus(k, tj, l); return `<button data-a="muster" data-w="${k}" data-fid="mu${k}" class="${p && musterVoll(p, slotsIn(tj, l)) === musterVoll(m, slotsIn(tj, l)) ? 'an' : ''}">${n}</button>`; }).join('')}<button data-a="muster" data-w="" data-fid="mu-" class="${!p ? 'an' : ''}">Aus</button></div>
   <div class="reihe"><button data-a="musterUeberall" data-fid="muall">So in allen Abschnitten</button><button data-a="spurStumm" data-w="${l.id}" data-fid="stu" class="${l.stumm ? 'an' : ''}">${l.stumm ? '🔇 Stumm' : '🔈 Stumm schalten'}</button></div>`;
  const tonlage = `<h4>Tonlage</h4>
   <div class="reihe"><button data-a="spurHalb" data-w="-12" data-fid="sh3">− Oktave</button><button data-a="spurHalb" data-w="-1" data-fid="sh1">− Halbton</button><b>${halb > 0 ? '+' : ''}${halb}</b><button data-a="spurHalb" data-w="1" data-fid="sh2">＋ Halbton</button><button data-a="spurHalb" data-w="12" data-fid="sh4">＋ Oktave</button></div>`;
  const kopfzeilen = `${kopf(`<span style="color:${l.farbe}">●</span> ${esc(l.name)}`)}
   <div class="zeile"><span>Name</span><input type="text" id="spurName" data-fid="sn" value="${esc(l.name)}" maxlength="24"></div>`;
  const laut = `<div class="zeile"><span>Lautstärke</span><input type="range" id="spurVol" min="0" max="1.4" step="0.05" value="${l.vol ?? 0.9}" data-fid="sv"></div>`;
  const rasterTeil = `<h4>Im Takt einrasten <small>(${noten ? 'zieht jede Note aufs Raster – jederzeit umstellbar, nichts geht verloren' : 'schiebt jeden Schlag und jede Silbe aufs Raster – für Beatbox, Klopfen, Schlagzeug'})</small></h4>
   <div class="chips">${RASTER.map(([q, n], i) => `<button data-a="spurRaster" data-w="${q}" data-fid="sr${i}" class="${rasterVon(l)[0] === q ? 'an' : ''}">${n}</button>`).join('')}${l.q ? `<button data-a="spurRasterStark" data-fid="srs" class="${(l.qs ?? 1) < 1 ? 'an' : ''}">Nur halb (lockerer)</button>` : ''}</div>`;
  const rolleTeil = (was) => `<h4>${was} <small>(${l.noten.length} in ${l.takte} ${l.takte === 1 ? 'Takt' : 'Takten'})</small></h4>
   <div class="rollwand" id="rollwand"><canvas id="rolle" class="rolle"></canvas><i id="rollLinie"></i></div>
   ${notenKnoepfe(l)}`;
  const andere = Object.values(S.loops).filter((x) => x.id !== l.id && x.art === 'noten' && (x.klang === 'drums') === (l.klang === 'drums'));
  const kopieren = `<h4>Kopieren</h4>
   <div class="reihe"><button data-a="spurKopie" data-fid="kop">⧉ Spur verdoppeln</button>${noten && l.noten.length ? andere.map((x) => `<button data-a="notenIn" data-w="${x.id}" data-fid="ni${x.id}">→ in „${esc(x.name)}“</button>`).join('') : ''}</div>
   <small>Tipp: In der Zeitleiste am Griff ⟩ eines Loops ziehen, um ihn über mehr Felder zu kopieren.</small>`;
  if (noten && l.klang === 'drums') {
    return `${kopfzeilen}${musterTeil}
     ${rolleTeil('Schläge')}
     ${rasterTeil}
     <div class="reihe"><span class="leise">Länge</span>${[1, 2, 4, 8].map((t) => `<button data-a="notenTakte" data-w="${t}" data-fid="nt${t}" class="${l.takte === t ? 'an' : ''}">${t} T</button>`).join('')}<button data-a="notenLeer" data-fid="nl">Leeren</button></div>
     ${laut}${kopieren}
     <div class="reihe"><button data-a="spielenFuer" data-w="drums" data-fid="tf">🥁 Dazutrommeln</button><button data-a="spielenFuer" data-w="perk" data-fid="tf2">🪇 Percussion dazu</button><button data-a="spurWeg" data-fid="sw" class="rot">Spur löschen</button><button data-a="zu" class="akz" style="margin-left:auto">Fertig</button></div>`;
  }
  if (noten) {
    const insts = Object.values(S.instrumente);
    return `${kopfzeilen}${musterTeil}
     <h4>Klang</h4>
     <div class="chips">${KLANG.TOENE.map((t) => `<button data-a="spurKlang" data-w="${t.id}" data-fid="sk${t.id}" class="${l.klang === t.id ? 'an' : ''}">${t.name}</button>`).join('')}${insts.map((i) => `<button data-a="spurKlang" data-w="${i.id}" data-fid="sk${i.id}" class="${l.klang === i.id ? 'an' : ''}">🗣 ${esc(i.name)}</button>`).join('')}<button data-a="instNeu" data-fid="skneu">＋ Eigenes</button></div>
     ${tonlage}
     ${rolleTeil('Noten')}
     ${rasterTeil}
     <div class="reihe"><span class="leise">Länge</span>${[1, 2, 4, 8].map((t) => `<button data-a="notenTakte" data-w="${t}" data-fid="nt${t}" class="${l.takte === t ? 'an' : ''}">${t} T</button>`).join('')}<button data-a="notenLeer" data-fid="nl">Noten leeren</button></div>
     ${laut}${kopieren}
     <div class="reihe"><button data-a="tastenFuer" data-fid="tf">🎹 Mit Tasten dazuspielen</button><button data-a="spurWeg" data-fid="sw" class="rot">Spur löschen</button><button data-a="zu" class="akz" style="margin-left:auto">Fertig</button></div>`;
  }
  return `${kopfzeilen}${musterTeil}
   <h4>Länge</h4>
   <div class="reihe"><span class="leise">Aufgenommen: ${taktTxt(l.takte)} ${l.takte > 1 ? 'Takte' : 'Takt'} · spielt über</span>
    ${[0.5, 1, 2, 3, 4, 8, 16].map((t) => `<button data-a="spurZiel" data-w="${t}" data-fid="sz${t}" class="${l.ziel === t ? 'an' : ''}">${taktTxt(t)}</button>`).join('')}</div>
   <small>Mehr Takte = langsamer gestreckt (Tonhöhe bleibt), weniger = schneller.</small>
   ${rasterTeil}
   ${tonlage}
   <div class="reihe"><span class="leise">${l.tonart ? `Erkannt: ${tonartName(l.tonart)}` : 'Keine Tonart (Schlagzeug/Geräusch)'}</span>
    ${l.tonart ? `<button data-a="spurAnpassen" data-fid="sa" class="${l.anpassen ? 'an' : ''}">An Song-Tonart anpassen</button>` : ''}</div>
   <h4>Autotune <small>(für Gesang: zieht jeden Ton auf die Tonleiter des Songs)</small></h4>
   <div class="chips">${[[0, 'Aus'], [0.6, 'Sanft'], [1, 'Hart (Robo)']].map(([v, n]) => `<button data-a="spurAuto" data-w="${v}" data-fid="sat${v}" class="${(l.autotune || 0) === v ? 'an' : ''}">${n}</button>`).join('')}</div>
   <h4>Lautstärke und Versatz</h4>
   ${laut}
   <div class="reihe"><span class="leise">Versatz ${l.versatz || 0} ms</span><button data-a="spurVersatz" data-w="-10" data-fid="sv1">◀ früher</button><button data-a="spurVersatz" data-w="10" data-fid="sv2">später ▶</button></div>
   ${kopieren}
   <small>Quelle: ${esc(q.titel || '–')}${q.urheber ? ' · ' + esc(q.urheber) : ''}${q.lizenz ? ' · ' + esc(q.lizenz) : ''}</small>
   <div class="reihe"><button data-a="spurNeuSchneiden" data-fid="sns">✂ Neu zuschneiden</button><button data-a="spurWeg" data-fid="sw" class="rot">Spur löschen</button><button data-a="zu" class="akz" style="margin-left:auto">Fertig</button></div>`;
}
// --- Klavierrolle: Noten ansehen und einzeln ändern ---
// Tippen auf eine leere Stelle setzt eine Note, Tippen auf eine Note wählt sie. Ziehen verschiebt sie
// (Zeit und Tonhöhe), am rechten Ende ziehen ändert die Länge. Leere Stelle ziehen blättert.
// Für Controller und Tastatur gibt es dieselben Schritte als Knöpfe unter der Rolle.
const ROLLE = { wahl: null, zieh: null, links: 0, bereich: null };
const rolleRaster = (l) => l.q || 0.25; // Schrittweite beim Schieben
const rund2 = (v) => Math.round(v * 100) / 100;
function rolleMass(l) {
  const dr = l.klang === 'drums', LL = schritteVon(l);
  let reihen = [];
  if (dr) {
    const da = new Set(l.noten.map((n) => n[2])), perk = [...da].some((m) => KLANG.SCHLAG[m] && KLANG.SCHLAG[m].art === 'perk');
    reihen = KLANG.SCHLAG.map((x, i) => i).filter((i) => da.has(i) || (perk ? KLANG.SCHLAG[i].art === 'perk' : KLANG.SCHLAG[i].art !== 'perk' && KLANG.SCHLAG[i].art !== 'dj'));
  } else {
    const ms = l.noten.map((n) => n[2]), m0 = ms.length ? Math.min(...ms) : 60 - wirkHalb(l), m1 = ms.length ? Math.max(...ms) : m0 + 7;
    // Der Ausschnitt wächst mit, springt aber beim Bearbeiten nicht wieder zusammen
    const b = ROLLE.bereich && ROLLE.bereich.id === l.id ? ROLLE.bereich : (ROLLE.bereich = { id: l.id, lo: m0 - 3, hi: Math.max(m1 + 3, m0 + 11) });
    b.lo = Math.max(0, Math.min(b.lo, m0 - 3)); b.hi = Math.min(127, Math.max(b.hi, m1 + 3));
    for (let m = b.hi; m >= b.lo; m--) reihen.push(m);
  }
  const wand = $('#rollwand'), breit = wand ? wand.clientWidth : 320, LW = 46, zh = dr ? 24 : 17, px = Math.max(14, (breit - LW) / LL);
  return { dr, LL, reihen, LW, zh, px, w: Math.round(LW + LL * px), h: reihen.length * zh };
}
function notenKnoepfe(l) {
  const n = l.noten[ROLLE.wahl];
  if (!n) return `<small>Leere Stelle tippen: ${l.klang === 'drums' ? 'Schlag setzen. Schlag ziehen: verschieben.' : 'Note setzen. Note ziehen: verschieben. Am rechten Ende ziehen: Länge.'} Leere Stelle ziehen: blättern.</small>
   ${l.noten.length ? '<div class="reihe"><button data-a="noteWahl" data-w="1" data-fid="nw2">Erste Note wählen ›</button></div>' : ''}`;
  const dr = l.klang === 'drums', name = dr ? (KLANG.SCHLAG[n[2]] || {}).name || '?' : notenName(n[2] + wirkHalb(l));
  return `<div class="reihe noteknopf"><button data-a="noteWahl" data-w="-1" data-fid="nw1" aria-label="vorige Note">‹</button><b>${esc(name)}</b><button data-a="noteWahl" data-w="1" data-fid="nw2" aria-label="nächste Note">›</button>
    <button data-a="noteZeit" data-w="-1" data-fid="nz1" aria-label="früher">◀</button><button data-a="noteZeit" data-w="1" data-fid="nz2" aria-label="später">▶</button>
    <button data-a="noteHoehe" data-w="-1" data-fid="nh1" aria-label="tiefer">▼</button><button data-a="noteHoehe" data-w="1" data-fid="nh2" aria-label="höher">▲</button>
    ${dr ? '' : '<button data-a="noteLang" data-w="-1" data-fid="nl1">kürzer</button><button data-a="noteLang" data-w="1" data-fid="nl2">länger</button>'}
    <button data-a="noteWeg" data-fid="nweg" class="rot" aria-label="Note löschen">🗑</button></div>`;
}
function rolleZeichnen(entwurf) {
  const c = $('#rolle'), wand = $('#rollwand'), l0 = S.loops[spurId]; if (!c || !wand || !l0 || l0.art !== 'noten') return;
  const l = entwurf ? { ...l0, id: l0.id + '~', noten: entwurf } : l0, M = rolleMass(l0);
  if (!c.dataset.da) {
    c.dataset.da = '1';
    c.addEventListener('pointerdown', rolleDruck); c.addEventListener('pointermove', rolleZieh);
    c.addEventListener('pointerup', rolleLos); c.addEventListener('pointercancel', () => { ROLLE.zieh = null; rolleZeichnen(); });
    c.style.width = M.w + 'px'; c.style.height = M.h + 'px';
    wand.scrollLeft = ROLLE.links;
    wand.addEventListener('scroll', () => { ROLLE.links = wand.scrollLeft; rolleZeichnen(ROLLE.zieh && ROLLE.zieh.entwurf); });
  }
  const dpr = Math.min(2, devicePixelRatio || 1), { LL, LW, zh, px, reihen } = M;
  c.style.width = M.w + 'px'; c.style.height = M.h + 'px';
  c.width = M.w * dpr; c.height = M.h * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const halb = wirkHalb(l0), leiter = S.tonart ? DSP.LEITER[S.tonart.modus].map((x) => (x + S.tonart.grund) % 12) : null;
  reihen.forEach((m, i) => {
    const pc = (((m + halb) % 12) + 12) % 12;
    g.fillStyle = M.dr ? (i % 2 ? '#101018' : '#0b0b0f') : leiter && !leiter.includes(pc) ? '#08080b' : pc === (S.tonart ? S.tonart.grund : 0) ? '#1c1c2c' : '#12121a';
    g.fillRect(0, i * zh, M.w, zh - 1);
  });
  for (let st = 0; st <= LL; st++) { g.fillStyle = st % 16 === 0 ? 'rgba(255,255,255,.34)' : st % 4 === 0 ? 'rgba(255,255,255,.15)' : 'rgba(255,255,255,.05)'; g.fillRect(Math.round(LW + st * px), 0, 1, M.h); }
  for (const n of notenVon(l)) {
    const i = reihen.indexOf(n[2]); if (i < 0) continue;
    const x = LW + n[0] * px, w = Math.max(5, (M.dr ? Math.min(n[1], 1) : n[1]) * px - 1), wahl = n[4] === ROLLE.wahl;
    g.globalAlpha = 0.45 + 0.55 * Math.min(1, n[3] || 0.85); g.fillStyle = l0.farbe; g.fillRect(x + 0.5, i * zh + 1, w, zh - 3); g.globalAlpha = 1;
    if (wahl) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x + 0.5, i * zh + 1, w, zh - 3); if (!M.dr) { g.fillStyle = '#fff'; g.fillRect(x + w - 4, i * zh + 3, 3, zh - 7); } }
  }
  // Namen am linken Rand, bleiben beim Blättern stehen
  const x0 = wand.scrollLeft;
  g.fillStyle = 'rgba(11,11,15,.9)'; g.fillRect(x0, 0, LW - 2, M.h);
  g.textBaseline = 'middle';
  reihen.forEach((m, i) => {
    const pc = (((m + halb) % 12) + 12) % 12, c0 = !M.dr && pc === 0;
    g.font = `${c0 ? 700 : 500} ${M.dr ? 11 : 10}px system-ui, sans-serif`;
    g.fillStyle = M.dr || !leiter || leiter.includes(pc) ? '#d8d5e8' : '#66647a';
    g.fillText(M.dr ? String((KLANG.SCHLAG[m] || {}).name || '').slice(0, 7) : notenName(m + halb), x0 + 4, i * zh + zh / 2);
  });
}
function rolleStelle(e, M) {
  const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  return { x, y, st: (x - M.LW) / M.px, zeile: clamp(Math.floor(y / M.zh), 0, M.reihen.length - 1) };
}
function rolleProbe(l, midi, v = 0.8) { if (audio() && !GAST()) spieleTon(ac, l.klang === 'drums' ? G.trommeln : G.loops, l.klang, midi + wirkHalb(l), ac.currentTime, l.klang === 'drums' ? null : 0.3, v * (l.vol ?? 0.9)); }
function rolleDruck(e) {
  const l = S.loops[spurId]; if (!l) return;
  const M = rolleMass(l), p = rolleStelle(e, M), midi = M.reihen[p.zeile];
  e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
  const treffer = [...notenVon(l)].reverse().find((n) => n[2] === midi && p.st >= n[0] - 3 / M.px && p.st <= n[0] + Math.max(M.dr ? 1 : n[1], 6 / M.px) + 3 / M.px);
  if (!treffer) { ROLLE.zieh = { art: 'leer', x0: e.clientX, links: $('#rollwand').scrollLeft, weg: false, p }; return; }
  const breit = treffer[1] * M.px, amEnde = !M.dr && p.x > M.LW + (treffer[0] + treffer[1]) * M.px - Math.max(10, Math.min(18, breit * 0.35)) && breit > 12;
  ROLLE.wahl = treffer[4];
  ROLLE.zieh = { art: amEnde ? 'lang' : 'schieb', i: treffer[4], ab: p.st - treffer[0], x0: e.clientX, y0: e.clientY, weg: false, entwurf: null };
  rolleProbe(l, midi, treffer[3]);
  rolleZeichnen();
}
function rolleZieh(e) {
  const z = ROLLE.zieh, l = S.loops[spurId]; if (!z || !l) return;
  if (z.art === 'leer') { const dx = e.clientX - z.x0; if (Math.abs(dx) > 6) z.weg = true; if (z.weg) $('#rollwand').scrollLeft = z.links - dx; return; }
  if (!z.weg && Math.hypot(e.clientX - z.x0, e.clientY - z.y0) < 5) return;
  z.weg = true;
  const M = rolleMass(l), p = rolleStelle(e, M), q = rolleRaster(l), alt = l.noten[z.i]; if (!alt) return;
  const neu = l.noten.map((n) => n.slice()), n = neu[z.i];
  if (z.art === 'lang') n[1] = rund2(clamp(Math.round((p.st - rasterStelle(alt[0], l, M.LL)) / q) * q, q, M.LL));
  else {
    n[0] = rund2(clamp(Math.round((p.st - z.ab) / q) * q, 0, M.LL - q));
    const midi = M.reihen[p.zeile];
    if (midi !== (z.entwurf ? z.entwurf[z.i][2] : alt[2])) rolleProbe(l, midi, n[3]);
    n[2] = midi;
  }
  z.entwurf = neu; rolleZeichnen(neu);
}
function rolleLos() {
  const z = ROLLE.zieh, l = S.loops[spurId]; ROLLE.zieh = null; if (!z || !l) return;
  if (z.art === 'leer') {
    if (z.weg) return;
    const M = rolleMass(l), q = l.q || 1, st = rund2(Math.floor(z.p.st / q + 1e-6) * q), midi = M.reihen[z.p.zeile];
    if (z.p.st < 0 || st >= M.LL) return;
    if (ROLLE.wahl != null) { ROLLE.wahl = null; spurNeu(); return; } // erst abwählen, dann setzt der nächste Tipp eine Note
    ROLLE.wahl = l.noten.length;
    rolleProbe(l, midi);
    setze(['loops', l.id, 'noten'], [...l.noten, [st, M.dr ? 1 : Math.max(1, rund2(q)), midi, 0.85]]);
    return;
  }
  if (z.weg && z.entwurf) setze(['loops', l.id, 'noten'], z.entwurf); else spurNeu();
}
function spurNeu() { if (blattSpurEl && S.loops[spurId]) { inhalt(blattSpurEl, spurHtml()); rolleZeichnen(); } }
// Die gewählte Note ändern (Knöpfe unter der Rolle)
function noteAendern(f) {
  const l = S.loops[spurId]; if (!l || !l.noten[ROLLE.wahl]) return;
  const neu = l.noten.map((n) => n.slice()), n = neu[ROLLE.wahl], LL = schritteVon(l);
  if (l.q) n[0] = rund2(rasterStelle(n[0], { q: l.q, qs: 1 }, LL)); // ab jetzt liegt sie dort, wo man sie sieht
  if (f(n, l, LL) === false) return;
  setze(['loops', l.id, 'noten'], neu);
  const wand = $('#rollwand'), M = rolleMass(l);
  if (wand) { const x = M.LW + n[0] * M.px; if (x < wand.scrollLeft + M.LW || x > wand.scrollLeft + wand.clientWidth - 30) wand.scrollLeft = x - M.LW - 40; }
}
function notenBild(g, l, w, h, raster) {
  const LL = schritteVon(l), ms = l.noten.map((n) => n[2]), dr = l.klang === 'drums';
  const lo = dr ? -1 : Math.min(...ms, 60) - 1, hi = dr ? Math.max(...ms, 7) + 1 : Math.max(...ms, lo + 12) + 1, zh = h / (hi - lo + 1);
  if (raster) for (let s = 0; s <= LL; s += 4) { g.fillStyle = s % 16 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.22)'; g.fillRect(Math.round((s / LL) * w), 0, 1, h); }
  g.fillStyle = raster ? l.farbe : 'rgba(0,0,0,.55)';
  for (const n of notenVon(l)) g.fillRect((n[0] / LL) * w + 0.5, h - (n[2] - lo + 1) * zh, Math.max(2, (n[1] / LL) * w - 1), Math.max(2, zh - 1));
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
  const art = einst.aufArt, leer = istLeer();
  const tt = (n) => `${n} ${n === 1 ? 'Takt' : 'Takte'}`;
  const faktoren = [1, 2, 4].filter((f, i, a) => i === 0 || aufTakte(f) !== aufTakte(a[i - 1])).map((f) => [f, tt(aufTakte(f))]);
  const html = `${kopf('● Aufnehmen')}
   <h4>Was?</h4>
   <div class="wahlen">${[['ton', '🎤 Ton'], ['summen', '🎵 Summen → Noten'], ['instrument', '🗣 Eigenes Instrument']].map(([v, n]) => `<button data-a="aufArt" data-w="${v}" data-fid="aa${v}" class="${art === v ? 'an' : ''}">${n}</button>`).join('')}</div>
   ${art === 'instrument' ? `<small>Sing einen Ton („Aaah“), mach ein Geräusch oder klatsch – höchstens 4 Sekunden. Danach spielst du ihn auf den Tasten in allen Tonhöhen.</small>` : `
   <h4>Einzählen</h4>
   <div class="wahlen">${[[0, 'Ohne'], [1, '1 Takt'], [2, '2 Takte']].map(([v, n]) => `<button data-a="aufEin" data-w="${v}" data-fid="ae${v}" class="${einst.einzaehlen === v ? 'an' : ''}">${n}</button>`).join('')}</div>
   <h4>Länge</h4>
   <div class="wahlen">${faktoren.map(([v, n]) => `<button data-a="aufLang" data-w="${v}" data-fid="al${v}" class="${einst.aufFaktor === v ? 'an' : ''}">${n}</button>`).join('')}<button data-a="aufLang" data-w="0" data-fid="al0" class="${!einst.aufFaktor ? 'an' : ''}">Bis Stopp</button></div>
   <small>${einst.aufFaktor ? `Nimmt ${tt(aufTakte(einst.aufFaktor))} auf${leer ? '' : einst.aufFaktor === 1 ? ' (so lang wie Loop 1)' : ` (${einst.aufFaktor}× Loop 1)`} und hört von selbst auf.` : 'Nimmt auf, bis du nochmal ● tippst, und hört am Taktende auf.'}
   ${T.laeuft ? ' Es geht los, wenn die Loops wieder von vorn anfangen.' : ''}${art === 'summen' ? ' Summ deutlich, ein Ton nach dem anderen – daraus werden Noten in der Tonart des Songs.' : ''}</small>`}
   <button data-a="aufLos" data-fid="alos" class="rot gross">● Los</button>`;
  if (blattAufEl && BL.some((b) => b.el === blattAufEl)) inhalt(blattAufEl, html);
  else { blattAufEl = oeffne(html, () => { blattAufEl = null; }); setTimeout(() => { const l = $('[data-a="aufLos"]', blattAufEl); if (l) l.focus(); }, 40); }
}

// Aufnahme-Wahl geändert: das Blatt neu zeichnen, oder die Mikrofon-Bühne
function aufWahlNeu() { if (!blattAufEl && window.BUEHNE && window.BUEHNE.auf()) window.BUEHNE.neu(true); else blattAufnahme(); }

// --- Tasten ---
let blattTastenEl = null;
function blattTasten() {
  const insts = Object.values(S.instrumente), toene = tastenToene();
  if (!S.instrumente[TASTEN.klang] && !KLANG.TOENE.some((t) => t.id === TASTEN.klang)) TASTEN.klang = 'piano';
  const html = `${kopf('🎹 Tasten')}
   <div class="chips">${KLANG.TOENE.map((t) => `<button data-a="tastKlang" data-w="${t.id}" data-fid="tk${t.id}" class="${TASTEN.klang === t.id ? 'an' : ''}">${t.name}</button>`).join('')}${insts.map((i) => `<button data-a="tastKlang" data-w="${i.id}" data-fid="tk${i.id}" class="${TASTEN.klang === i.id ? 'an' : ''}">🗣 ${esc(i.name)}</button>`).join('')}<button data-a="instNeu" data-fid="tkneu">＋ Eigenes</button></div>
   <div id="tasten" class="tasten">${toene.map((m, i) => `<button data-ton="${m}" data-fid="tt${i}"><b>${NOTEN[m % 12]}</b><small>${TASTENKEYS[i].toUpperCase()}</small></button>`).join('')}</div>
   <div class="wahlen"><button data-a="tastOkt" data-w="-1" data-fid="to1">− Oktave</button><button data-a="tastOkt" data-w="1" data-fid="to2">＋ Oktave</button>
    <button data-a="tastRec" data-fid="trec" class="${TASTEN.rec ? 'rot' : ''}">${TASTEN.rec ? '■ Stopp' : '● Rec'}</button></div>
   <small>Nur Töne aus ${tonartName(S.tonart || { grund: 9, modus: 'moll' })} – es passt immer. ${TASTEN.rec ? 'Jede Runde kommt obendrauf.' : '„● Rec“ legt eine neue Noten-Spur an, so lang wie der erste Loop.'}</small>
   <button data-a="midi" data-fid="midi">🎛 MIDI-Keyboard verbinden</button>`;
  if (blattTastenEl && BL.some((b) => b.el === blattTastenEl)) inhalt(blattTastenEl, html);
  else blattTastenEl = oeffne(html, () => { blattTastenEl = null; for (const k of [...TASTEN.an.keys()]) if (!k.startsWith('m')) tonAus(k); if (TASTEN.rec && !(window.BUEHNE && window.BUEHNE.auf())) tastenRec(); });
  for (const b of $$('#tasten [data-ton]')) {
    const m = +b.dataset.ton;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); tonAn(m, 'p' + e.pointerId); });
    const los = (e) => tonAus('p' + e.pointerId);
    b.addEventListener('pointerup', los); b.addEventListener('pointercancel', los);
  }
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
   <h4>Neu <small>(fängt mit den Spuren an, die gerade laufen)</small></h4><div class="quellen">${Object.entries(TEILARTEN).map(([k, v]) => `<button data-a="teilArt" data-w="${k}" style="border-left:6px solid var(--${k})"><b>${v.name}</b><small>${v.takte} Takte</small></button>`).join('')}</div>
   <h4>Nochmal (gleicher Inhalt)</h4><div class="chips">${da.map((t) => `<button data-a="teilNochmal" data-w="${t.id}" style="border-left:6px solid var(--${t.art})">${esc(teilName(t))}</button>`).join('')}</div>`);
}

// --- Menü ---
function blattMenue() {
  oeffne(`${kopf('Loopwerk')}
   <div class="quellen">
    <button data-a="speichern" data-w="mp3" class="akz"><b>💾 Song als MP3</b><small>klein, zum Teilen</small></button>
    <button data-a="speichern" data-w="wav"><b>💾 Song als WAV</b><small>beste Qualität, groß</small></button>
    ${NETZ ? '<button data-a="rollen"><b>🎸 Was ist dieses Gerät?</b><small>Studio, Bildschirm, Mikro oder ein Instrument</small></button>' : '<button data-a="rollen"><b>🎸 Bühne</b><small>Gerät wird ein Instrument: Gitarre, Bass, Drums …</small></button>'}
    <button data-a="credits"><b>© Quellen</b><small>Urheber und Lizenzen</small></button>
    <button data-a="hilfe"><b>? So geht's</b><small>kurz erklärt</small></button>
    ${GASTGERAET() ? eckeKnoepfe() : '<button data-a="neuProjekt"><b>✚ Neuer Song</b><small>alles leeren</small></button>'}
   </div>
   <h4>Einstellungen</h4>
   <div class="chips">
    <button data-a="autoFx" class="${S.autoFx ? 'an' : ''}">Auto-Effekte (Intro-Filter, Becken, Riser, Ausblenden)</button>
    <button data-a="metronom" class="${einst.metronom ? 'an' : ''}">Metronom</button>
    ${GAST() ? `<button data-a="tonHier" class="${einst.tonHier ? 'an' : ''}">Ton auch auf diesem Gerät</button>` : ''}
   </div>
   <h4>Mikrofon <small>(beim Aufnehmen über Lautsprecher)</small></h4>
   <div class="chips">
    <button data-a="echoWeg" class="${einst.echoWeg ? 'an' : ''}">Laufende Spuren herausrechnen</button>
    <button data-a="browserEcho" class="${einst.browserEcho ? 'an' : ''}">Echo-Filter des Browsers</button>
   </div>
   <small>${einst.echoWeg ? 'Loopwerk merkt sich, was beim Aufnehmen aus dem Lautsprecher kam, und zieht es danach aus der Aufnahme ab.' : 'Aus: die Aufnahme bleibt, wie das Mikrofon sie hört.'}${letztesEcho ? ` Letzte Aufnahme: ${letztesEcho.db} dB leiser, Weg Lautsprecher → Mikrofon ${letztesEcho.ms} ms.` : ''} Klingt die Stimme dumpf oder abgehackt: den Echo-Filter des Browsers ausschalten.</small>
   <div class="reihe"><span class="leise">Aufnahme-Versatz ${einst.latenz} ms${einst.latMess != null ? ` · Gerät gemessen: ${Math.round((hoerVerzug() + einst.latMess) * 1000)} ms` : ' · Gerät noch nicht gemessen'}</span><button data-a="latenz" data-w="-10">◀ früher</button><button data-a="latenz" data-w="10">später ▶</button></div>
   <small>${NETZ ? `Runde: ${runde.spieler.length} ${runde.spieler.length === 1 ? 'Gerät' : 'Geräte'}. ${GAST() ? 'Der Gastgeber gibt den Takt vor.' : 'Du gibst den Takt vor.'}` : 'Mit Freunden: in der CoMsole über MULTIPLAYER eine Runde aufmachen, dann Loopwerk starten (bis 4 Leute).'}</small>`);
}
// ---- Eigene Ecke ----
const eckeNeu = () => Object.keys(S.loops).filter((id) => !ECKE.vorher.has(id));
function eckeKnoepfe() {
  if (!ECKE.an) return '<button data-a="eckeAn"><b>🎧 Für mich spielen</b><small>eigener Takt und Ton, danach in die Session geben</small></button>';
  const n = eckeNeu().length;
  return `<button data-a="eckeTeilen" class="akz"><b>⤴ In die Session geben</b><small>${n ? `${n} neue ${n === 1 ? 'Spur' : 'Spuren'}` : 'noch keine neue Spur'}</small></button>
    <button data-a="eckeAus"><b>✕ Zurück ohne Teilen</b><small>deine neuen Spuren verwerfen</small></button>`;
}
function eckeAn() {
  if (!GASTGERAET() || ECKE.an) return;
  setze(['ecke', String(runde.ich)], 1); // die anderen sehen 🎧 an deinem Bläschen
  if (T.laeuft) stoppe(true);
  ECKE.an = true; ECKE.vorher = new Set(Object.keys(S.loops)); ECKE.teileVorher = new Set(S.folge);
  einst.tonHierVorher = einst.tonHier;
  schliesseAlle(); zeichneSpaeter();
  hinweis('Deine Ecke: eigener Takt, eigener Ton – Kopfhörer auf. Neue Spuren hören die anderen erst, wenn du sie in die Session gibst.', 5000);
}
function eckeAus(teilen) {
  if (!ECKE.an) return;
  const neu = eckeNeu().filter((id) => S.loops[id]);
  if (!teilen && neu.length && !confirm(`${neu.length} neue ${neu.length === 1 ? 'Spur' : 'Spuren'} verwerfen?`)) return;
  if (T.laeuft) stoppe(true);
  if (TASTEN.rec) tastenRec();
  const kopie = JSON.parse(JSON.stringify(S));
  ECKE.an = false;
  if (teilen) {
    // Nur neue Spuren gehen raus, mit ihren Feldern in Abschnitten, die es in der Session gibt.
    // Änderungen an Spuren der anderen, Tempo usw. bleiben in der Ecke.
    const erster = [...ECKE.teileVorher][0];
    for (const id of neu) {
      const l = kopie.loops[id];
      if (l.art === 'noten' && kopie.instrumente[l.klang]) { setze(['instrumente', l.klang], kopie.instrumente[l.klang]); sendeQuelle(l.klang); }
      setze(['loops', id], l);
      if (l.art !== 'noten') sendeQuelle(id);
      let irgendwo = false;
      for (const tid of ECKE.teileVorher) { const t = kopie.teile[tid]; if (t && t.loops[id]) { setze(['teile', tid, 'loops', id], t.loops[id]); irgendwo = true; } }
      if (!irgendwo && erster) setze(['teile', erster, 'loops', id], '1');
    }
  }
  setze(['ecke', String(runde.ich)], undefined);
  // Zurück zum Stand der Session (ohne allen Ton nochmal zu schicken)
  standDa = false;
  const frag = (n) => { if (standDa || n > 3 || ECKE.an) return; runde.sende({ t: 'hallo', leicht: 1 }, 0); setTimeout(() => frag(n + 1), 2500); };
  frag(0);
  schliesseAlle(); zeichneSpaeter();
  hinweis(teilen ? (neu.length ? `${neu.length} ${neu.length === 1 ? 'Spur ist' : 'Spuren sind'} jetzt in der Session.` : 'Zurück in der Session.') : 'Zurück in der Session.', 3500);
}

function blattCredits() {
  const l = Object.values(S.loops).filter((x) => x.art !== 'noten');
  oeffne(`${kopf('Quellen')}<div class="credits">${l.length ? l.map((x) => { const q = x.quelle || {}; return `<div><b>${esc(x.name)}</b>: ${esc(q.titel || '')}${q.urheber ? ' von ' + esc(q.urheber) : ''}${q.lizenz ? ` · ${q.lizenzUrl ? `<a href="${esc(q.lizenzUrl)}" target="_blank" rel="noopener">${esc(q.lizenz)}</a>` : esc(q.lizenz)}` : ''}${q.link ? ` · <a href="${esc(q.link)}" target="_blank" rel="noopener">Link</a>` : ''}</div>`; }).join('') : 'Noch keine Spuren.'}</div>
   <small>Mitschnitte aus YouTube oder SoundCloud sind nur für dich und deine Runde. Zum Veröffentlichen eigene Aufnahmen, Starter-Klänge oder freie Musik nehmen und die Urheber nennen.</small>`);
}
function blattHilfe() {
  oeffne(`${kopf("So geht's")}<div class="credits">
   <p><b>Wie eine Loop-Station:</b> ● tippen, singen oder beatboxen, nochmal ● tippen, wenn die Schleife rund ist. Daraus werden Takte und Tempo, und der Loop läuft.</p>
   <p><b>● Aufnehmen</b> legt die nächste Spur obendrauf: als Ton, als gesummte Melodie (wird zu Noten) oder als eigenes Instrument. Länge: wie Loop 1, doppelt, vierfach oder bis Stopp.</p>
   <p><b>Zeitleiste:</b> Jede Zeile ist eine Spur, jedes Feld eine Wiederholung. Feld antippen schaltet es an oder aus – so spielt eine Spur immer, abwechselnd, nur jede 4. Runde oder einmal. Name antippen: stumm. ⚙: Klang, Länge, Tonlage, Autotune, Muster.</p>
   <p><b>Abschnitte</b> oben (Strophe, Refrain …) antippen zum Wechseln, nochmal antippen zum Ändern oder Löschen. ▶ im Modus <b>Teil</b> spielt den gewählten Abschnitt in Schleife, <b>Song</b> alle nacheinander.</p>
   <p><b>Raster und Noten:</b> ⚙ einer Noten-Spur zeigt die Klavierrolle. „Im Takt einrasten“ zieht alle Noten auf ¼, ⅛, 1⁄16 oder Triolen – umstellen oder ausschalten geht jederzeit. In der Rolle: leere Stelle tippen setzt eine Note, Note ziehen verschiebt sie, am rechten Ende ziehen ändert die Länge, 🗑 löscht. Ton-Spuren (Beatbox, Klopfen) lassen sich genauso einrasten.</p>
   <p><b>Über Lautsprecher aufnehmen:</b> Loopwerk rechnet die laufenden Spuren aus der Mikrofon-Aufnahme heraus und misst dabei, wie lange der Ton vom Lautsprecher bis ins Mikrofon braucht. Mit Kopfhörern ist die Aufnahme trotzdem am saubersten.</p>
   <p><b>🎹 Tasten</b> spielen nur Töne der Song-Tonart, mit Piano, Synth & Co. oder deiner eigenen Stimme. MIDI-Keyboard: in Chrome am Computer oder auf Android.</p>
   <p><b>Beat &amp; Pads</b>: Stil wählen, Pads reintrommeln, mit ● Rec landen sie im Takt in einer Schlagzeug-Spur.</p>
   <p><b>Bühne:</b> ☰ → Bühne (in der Runde: „Was ist dieses Gerät?“) macht das Gerät zu einem Instrument: Keyboard, Gitarre (Akkord oben, über die Saiten wischen), Bass, Schlagzeug, Percussion (auch durch Schütteln), Scratch-Teller, Mikrofon – oder zum großen Bildschirm. ● Rec oben nimmt im Takt in eine neue Spur auf.</p>
   <p><b>🎧 Für mich spielen</b> (Gäste in einer Runde, ☰): eigener Takt und Ton, die anderen hören nichts davon. Danach „⤴ In die Session“ – deine neuen Spuren landen bei allen.</p>
   <p><b>Kopieren:</b> Am Griff ⟩ eines Feldes nach rechts ziehen kopiert den Loop über die nächsten Felder. ⚙ → „⧉ Spur verdoppeln“ oder Noten in eine andere Spur einfügen.</p>
   <p>Controller: Steuerkreuz wählt, A drückt, B zurück, X Play/Stopp, Y Aufnahme, LB/RB Abschnitt, LT/RT Tempo.
   Tastatur: Pfeile, Enter, Leertaste Play, M Aufnahme, 1–8 und Q–I Pads, A–K Tasten (bei offenem Tasten-Blatt).</p></div>`);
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
  $('#spieler').innerHTML = NETZ ? runde.spieler.slice(0, 4).map((p) => `<span style="background:${SPIELERFARBEN[p % 4]}" title="${esc((runde.namen || {})[p] || 'Platz ' + (p + 1))}">${esc(((runde.namen || {})[p] || String(p + 1)).slice(0, 1).toUpperCase())}${S.ecke[p] ? '<i>🎧</i>' : S.rollen[p] && window.BUEHNE ? `<i>${window.BUEHNE.zeichen(S.rollen[p])}</i>` : ''}</span>`).join('') : '';

  const tj = teilJetzt();
  for (const b of $$('#stufe button')) b.classList.toggle('an', +b.dataset.s === tj.stufe);
  $('#stufeInfo').textContent = `Beat in ${teilName(tj)}${tj.pads.length ? ` · ${tj.pads.length} Pads` : ''}`;
  zeitleiste();

  // Beat und Pads
  $('#stile').innerHTML = `<button data-a="stil" data-w="" class="${!S.stil ? 'an' : ''}" data-fid="stil-">Kein Beat</button>` + Object.entries(KLANG.STILE).map(([k, v]) => `<button data-a="stil" data-w="${k}" data-fid="stil${k}" class="${S.stil === k ? 'an' : ''}">${v.name}</button>`).join('');
  $('#padRec').classList.toggle('an', !!padRecAn());
  const eb = $('#eckeBand'), n = ECKE.an ? eckeNeu().length : 0;
  const eh = ECKE.an ? `<span>🎧 Deine Ecke${n ? ` · ${n} neu` : ''}</span><button data-a="eckeTeilen">⤴ In die Session</button><button data-a="eckeAus" aria-label="Ecke verlassen">✕</button>` : '';
  eb.hidden = !ECKE.an || A.aktiv; if (eb.dataset.h !== eh) { eb.dataset.h = eh; eb.innerHTML = eh; }
  $('#padRaster').classList.toggle('an', einst.raster);
  if (fid) { const f = document.querySelector(`#app [data-fid="${CSS.escape(fid)}"]`); if (f && !BL.length) f.focus(); }
}
// --- Zeitleiste: oben die Abschnitte, darunter je Spur eine Zeile, jedes Feld eine Wiederholung ---
const ZL = { nw: 120, bw: 60, starts: [], takte: 0 };
const WELLBILD = new Map(); // id → { k, url }: kleines Bild einer Wiederholung für die Felder
function wellBild(l) {
  const f = FERTIG.get(l.id), k = l.art === 'noten' ? JSON.stringify(l.noten) + l.takte + '|' + (l.q || 0) + '|' + (l.qs ?? 1) : f ? f.schl : null;
  if (!k) return '';
  const alt = WELLBILD.get(l.id); if (alt && alt.k === k) return alt.url;
  const c = document.createElement('canvas'); c.width = 240; c.height = 60;
  const g = c.getContext('2d');
  if (l.art === 'noten') { if (l.noten.length) notenBild(g, l, 240, 60, false); }
  else {
    g.fillStyle = 'rgba(0,0,0,.45)'; const bw = 240 / f.welle.length;
    f.welle.forEach((v, i) => { const y = Math.min(1, v * 1.15) * 54; g.fillRect(i * bw, 60 - y, Math.max(1, bw - 1), y); });
  }
  const url = c.toDataURL(); WELLBILD.set(l.id, { k, url }); return url;
}
function zeitleiste() {
  const box = $('#zeit'), L = Object.values(S.loops);
  if (!L.length) {
    const zustand = A.aktiv ? 'auf' : 'leer';
    if (box.dataset.leer === zustand) return;
    box.dataset.leer = zustand;
    box.innerHTML = `<div class="zleer">
      <button data-a="ersterLoop" data-fid="erst" class="rot riesig">${A.aktiv ? '■ Fertig – Schleife schließen' : '● Ersten Loop aufnehmen'}</button>
      <p>Tippen, singen, beatboxen oder klopfen – nochmal tippen, wenn die Schleife rund ist. Daraus werden Takte und Tempo, dann legst du Spur um Spur obendrauf.</p>
      <div class="quellen klein">
       <button data-a="ersterSummen" data-fid="ersum"><b>🎵 Melodie summen</b><small>wird zu Noten</small></button>
       <button data-a="tasten" data-fid="ertast"><b>🎹 Tasten</b><small>Piano, Synth, MIDI</small></button>
       <button data-a="spielen" data-w="drums" data-fid="erdr"><b>🥁 Schlagzeug</b><small>oder Gitarre, Bass, Scratch …</small></button>
       <button data-a="instNeu" data-fid="erinst"><b>🗣 Eigenes Instrument</b><small>deine Stimme als Klang</small></button>
       <button data-a="neu" data-fid="erneu"><b>＋ Andere Quelle</b><small>YouTube, SoundCloud, freie Musik, Datei, Starter</small></button>
      </div></div>`;
    return;
  }
  box.dataset.leer = '';
  const breit = box.clientWidth || 320;
  ZL.nw = breit < 500 ? 112 : 150;
  ZL.starts = []; ZL.takte = 0;
  for (const id of S.folge) { ZL.starts.push(ZL.takte); ZL.takte += S.teile[id].takte; }
  ZL.bw = clamp(Math.floor((breit - ZL.nw - 60) / Math.max(1, ZL.takte)), 44, 180);
  const bw = ZL.bw, nw = ZL.nw, voll = nw + ZL.takte * bw + 60;
  const band = S.folge.map((id, i) => {
    const t = S.teile[id];
    return `<button class="zab ${i === cur ? 'wahl' : ''}" data-a="teil" data-i="${i}" data-fid="t${i}" style="left:${nw + ZL.starts[i] * bw}px;width:${t.takte * bw - 4}px;--c:var(--${t.art})"><b>${esc(teilName(t))}</b><small>${t.takte} T</small><i class="lauf"></i></button>`;
  }).join('') + `<button class="zab neu" data-a="teilNeuBlatt" data-fid="tneu" style="left:${nw + ZL.takte * bw}px" aria-label="Abschnitt anfügen">＋</button>`;
  const zeilen = L.map((l) => {
    const bild = wellBild(l), rechnet = l.art !== 'noten' && (RECHNET.has(l.id) || !FERTIG.has(l.id));
    const lang = l.art === 'noten' ? l.takte : l.ziel, LL = schritteVon(l), rund = (LL * bw) / 16;
    const zellen = S.folge.map((id, i) => {
      const t = S.teile[id], n = slotsIn(t, l), p = t.loops[l.id], x00 = ZL.starts[i] * bw, xe = x00 + t.takte * bw;
      let h = '';
      for (let j = 0; j < n; j++) {
        const x0 = x00 + j * rund, x1 = Math.min(xe, x0 + rund), an = musterAn(p, j);
        h += `<button class="zf ${an ? 'an' : ''}" data-a="zelle" data-l="${l.id}" data-i="${i}" data-j="${j}" data-fid="z${l.id}_${i}_${j}" style="left:${x0 + 2}px;width:${Math.max(6, x1 - x0 - 4)}px;${bild ? `background-image:url(${bild});background-size:${rund - 4}px 100%` : ''}" aria-label="${esc(l.name)}, ${esc(teilName(t))}, Runde ${j + 1}: ${an ? 'an' : 'aus'}">${an ? '<i class="griff" aria-hidden="true">⟩</i>' : ''}</button>`;
      }
      return h;
    }).join('');
    const info = `${lang < 1 ? '½' : lang} T${l.art === 'noten' ? ' · ♪' : ''}${l.autotune ? ' · AT' : ''}${rechnet ? ' · …' : ''}`;
    return `<div class="zz ${l.stumm ? 'stumm' : ''}" style="--c:${l.farbe}">
      <button class="zn" data-a="spurStumm" data-w="${l.id}" data-fid="n${l.id}" aria-label="${esc(l.name)} ${l.stumm ? 'einschalten' : 'stumm schalten'}"><b>${l.stumm ? '🔇 ' : ''}${esc(l.name)}</b><small>${info}</small>${NETZ ? `<i class="wer" style="background:${SPIELERFARBEN[(l.von || 0) % 4]}"></i>` : ''}</button>
      <button class="zahn" data-a="spurEdit" data-w="${l.id}" data-fid="e${l.id}" aria-label="${esc(l.name)} bearbeiten">⚙</button>
      <div class="zb">${zellen}</div></div>`;
  }).join('');
  box.innerHTML = `<div class="zinnen" style="width:${voll}px;--nw:${nw}px;--bw:${bw}px">
    <div class="zband"><div class="zecke">${ZL.takte} Takte</div>${band}</div>
    <div class="zwahl" style="left:${nw + ZL.starts[cur] * bw}px;width:${S.teile[S.folge[cur]].takte * bw}px"></div>
    ${zeilen}
    <div class="zz zneu"><button class="zn" data-a="neu" data-fid="neu"><b>＋ Spur</b><small>neu</small></button></div>
    <i id="kopfLinie"></i></div>`;
}

// Loop langziehen: am Griff ⟩ nach rechts ziehen schaltet die folgenden Felder derselben Spur an,
// zurückziehen nimmt sie wieder weg. So kopiert man einen Loop über mehrere Runden und Abschnitte.
let zugEben = false;
document.addEventListener('pointerdown', (e) => {
  const g = e.target.closest('#zeit .griff'); if (!g) return;
  const start = g.closest('.zf'), zeile = start.closest('.zb'), felder = [...zeile.querySelectorAll('.zf')], i0 = felder.indexOf(start);
  const vorher = felder.map((f) => f.classList.contains('an'));
  e.preventDefault(); e.stopPropagation(); g.setPointerCapture(e.pointerId);
  let bis = i0;
  const zieh = (ev) => {
    const x = ev.clientX; let k = i0;
    felder.forEach((f, i) => { if (i > i0 && f.getBoundingClientRect().left < x) k = i; });
    bis = k;
    felder.forEach((f, i) => f.classList.toggle('an', i > i0 && i <= bis ? true : vorher[i]));
    const box = $('#zeit'), r = box.getBoundingClientRect(); // am Rand weiterscrollen
    if (x > r.right - 30) box.scrollLeft += 12; else if (x < r.left + ZL.nw + 10) box.scrollLeft -= 12;
  };
  const los = () => {
    g.removeEventListener('pointermove', zieh); g.removeEventListener('pointerup', los); g.removeEventListener('pointercancel', los);
    if (bis === i0) return; // nur getippt: normales Umschalten
    zugEben = true; setTimeout(() => { zugEben = false; }, 400);
    const id = start.dataset.l, l = S.loops[id];
    for (const [i, idTeil] of S.folge.entries()) {
      const t = S.teile[idTeil], n = slotsIn(t, l), m = felder.filter((f) => +f.dataset.i === i);
      if (!m.length || !m.some((f, j) => (f.classList.contains('an')) !== musterAn(t.loops[id], j))) continue;
      const neu = m.map((f) => (f.classList.contains('an') ? '1' : '0')).join('').padEnd(n, '0');
      setze(['teile', t.id, 'loops', id], !/1/.test(neu) ? undefined : /^1+$/.test(neu) ? '1' : neu);
    }
    hinweis(`${S.loops[id].name}: ${bis - i0} ${bis - i0 === 1 ? 'Feld' : 'Felder'} dazu.`);
  };
  g.addEventListener('pointermove', zieh); g.addEventListener('pointerup', los); g.addEventListener('pointercancel', los);
}, true);

function padsBauen() {
  $('#pads').innerHTML = KLANG.PADS.map((p) => `<button class="pad ${p.art === 'dj' ? 'dj' : ''}" data-pad="${p.id}" data-fid="p${p.id}">${p.name}<small>${p.taste.toUpperCase()}</small></button>`).join('');
  for (const b of $$('#pads .pad')) b.addEventListener('pointerdown', (e) => { e.preventDefault(); padHau(b.dataset.pad); });
}
function blink(id) {
  const el = $(`#pads [data-pad="${id}"]`); if (!el) return;
  el.classList.add('hau'); setTimeout(() => el.classList.remove('hau'), 90);
}

const padRecAn = () => TASTEN.rec && S.loops[TASTEN.spur] && S.loops[TASTEN.spur].klang === 'drums';
// Letzten eingespielten Schlag oder Ton wieder weg
function notenZurueck() { const v = TASTEN.verlauf.pop(); const l = v && S.loops[v.id]; if (l) setze(['loops', l.id, 'noten'], l.noten.slice(0, v.n)); }
function padHau(id, v = 0.9, vonNetz) {
  if (!audio()) return;
  const pad = KLANG.PADS.find((p) => p.id === id); if (!pad) return;
  blink(id);
  if (!vonNetz && padRecAn()) { const p = posGerade(); if (p) notiere({ p, midi: KLANG.SCHLAG.findIndex((x) => x.id === id), v, len: 1 }); }
  if (GAST() && !vonNetz) { runde.sende({ t: 'pad', p: id, v }, 0); if (!einst.tonHier) return; }
  KLANG.spiele(ac, pad.art === 'dj' ? G.fx : G.trommeln, id, ac.currentTime, v);
}

// Bildschleife: Fortschritt, Controller
let letzteNetzPos = 0, zeitAnfass = false;
function bild() {
  requestAnimationFrame(bild);
  pad();
  if (A.aktiv && !A.frei) zeigeBand();
  if (blattZEl && Z.src) welleZeichnen();
  let p = null;
  if (GAST()) { if (HP.l) { const d = (performance.now() - HP.at) / 1000 / schrittDauer(); p = { i: HP.i, s: Math.floor(HP.s + d), f: HP.s + d, L: S.teile[S.folge[HP.i]] ? S.teile[S.folge[HP.i]].takte * 16 : 16 }; } }
  else p = posJetzt();
  rollLinie(p);
  for (const el of $$('#zeit .lauf')) el.style.width = '0';
  const linie = $('#kopfLinie');
  if (p && p.k !== undefined && p.k < 0) { if (linie) linie.style.display = 'none'; return; }
  if (linie) linie.style.display = p ? 'block' : 'none';
  if (p && S.teile[S.folge[p.i]]) {
    if (!GAST() && T.modus === 'song' && p.i !== cur) { cur = p.i; zeichneSpaeter(); }
    const lauf = $(`#zeit .zab[data-i="${p.i}"] .lauf`); if (lauf) lauf.style.width = `${Math.min(100, (100 * (p.f % p.L)) / p.L)}%`;
    if (linie && ZL.starts[p.i] != null) {
      const x = ZL.nw + (ZL.starts[p.i] + (p.f % p.L) / 16) * ZL.bw;
      linie.style.transform = `translateX(${x}px)`;
      const z = $('#zeit');
      if (z && !zeitAnfass && (x < z.scrollLeft + ZL.nw || x > z.scrollLeft + z.clientWidth - 20)) z.scrollLeft = x - ZL.nw - 30;
    }
  }
  if (!GAST() && NETZ && performance.now() - letzteNetzPos > 200) netzPos();
}

// Spielkopf in der Klavierrolle
function rollLinie(p) {
  const el = $('#rollLinie'); if (!el) return;
  const l = S.loops[spurId];
  if (!p || !l || l.art !== 'noten' || (p.k !== undefined && p.k < 0)) { el.style.display = 'none'; return; }
  const M = rolleMass(l);
  el.style.display = 'block'; el.style.transform = `translateX(${M.LW + ((p.f % p.L) % M.LL) * M.px}px)`;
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
  for (const id of [...Object.keys(S.loops), ...Object.keys(S.instrumente)]) sendeQuelle(id, platz);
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
    if (e.da === d.n) { EMPFANG.delete(d.id); const q = DSP.vonText(e.teile.join('')); QUELLE.set(d.id, q); DB.leg(d.id, q); FERTIG.delete(d.id); sampleVergessen(d.id); pruefeRender(true); zeichneSpaeter(); }
  } else if (d.t === 'hallo' && !GAST() && !ECKE.an) { if (d.leicht) { runde.sende({ t: 'stand', S }, von); netzPos(true); } else sendeStand(von); }
  else if (d.t === 'stand' && GAST()) { standDa = true; S = d.S; heile(); FERTIG.clear(); pruefeRender(true); zeichneSpaeter(); hinweis('Projekt vom Gastgeber da.'); if (window.BUEHNE) window.BUEHNE.vielleichtFragen(); }
  else if (d.t === 'tr' && !GAST()) {
    if (d.a === 'play') { T.modus = d.m || T.modus; starte(T.modus, false, clamp(d.c ?? cur, 0, S.folge.length - 1)); }
    else if (d.a === 'stopp') stoppe();
    else if (d.a === 'modus') modusWahl(d.m);
  } else if (d.t === 'pad' && !GAST()) padHau(d.p, d.v || 0.9, {});
  else if (d.t === 'schlag' && !GAST()) { if (audio()) spieleTon(ac, d.klang === 'drums' ? G.trommeln : G.loops, d.klang, +d.m, ac.currentTime, d.klang === 'drums' ? null : 1.5, +d.v || 0.85); }
  else if ((d.t === 'kr' || d.t === 'krRec') && !GAST() && window.BUEHNE) window.BUEHNE.netz(d, von);
  else if (d.t === 'ton' && !GAST()) { const k = 'g' + von + ':' + d.k; if (d.an) tonAn(+d.m, k, +d.v || 0.85, { klang: d.klang }); else tonAus(k, true); }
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
  neuMikro: () => { schliesseAlle(); einst.aufArt = 'ton'; merkEinst(); blattAufnahme(); },
  neuSummen: () => { schliesseAlle(); einst.aufArt = 'summen'; merkEinst(); if (basisFrei()) basisStart('summen'); else blattAufnahme(); },
  ersterLoop: () => recTaste(),
  ersterSummen: () => AKTION.neuSummen(),
  tasten: () => { schliesseAlle(); blattTasten(); },
  tastenFuer: () => { const l = S.loops[spurId]; if (l) { TASTEN.klang = l.klang; TASTEN.ziel = l.id; } TASTEN.instr = 'tasten'; schliesseAlle(); blattTasten(); },
  spielenFuer: (b) => { TASTEN.ziel = spurId; schliesseAlle(); if (window.BUEHNE) window.BUEHNE.zeige(b.dataset.w); },
  spielen: (b) => { schliesseAlle(); if (window.BUEHNE) window.BUEHNE.zeige(b.dataset.w); },
  rollen: () => window.BUEHNE && window.BUEHNE.rollenBlatt(),
  eckeAn: () => eckeAn(),
  eckeTeilen: () => eckeAus(true),
  eckeAus: () => eckeAus(false),
  spurKopie: () => {
    const l = S.loops[spurId]; if (!l) return;
    const id = neueId(), k = JSON.parse(JSON.stringify(l));
    Object.assign(k, { id, name: (l.name + ' ²').slice(0, 24), von: runde.ich, farbe: SPURFARBEN[Object.keys(S.loops).length % SPURFARBEN.length] });
    if (l.art !== 'noten') { const q = QUELLE.get(l.id); if (!q) return hinweis('Der Ton dieser Spur ist noch nicht da.'); QUELLE.set(id, q); DB.leg(id, q); }
    setze(['loops', id], k);
    for (const t of Object.values(S.teile)) if (t.loops[l.id]) setze(['teile', t.id, 'loops', id], t.loops[l.id]);
    if (NETZ && l.art !== 'noten') sendeQuelle(id);
    pruefeRender(true); schliesseAlle(); blattSpur(id);
    hinweis(`„${k.name}“ ist eine Kopie – ändere sie, ohne das Original anzufassen.`, 3500);
  },
  notenIn: (b) => {
    const q = S.loops[spurId], z = S.loops[b.dataset.w]; if (!q || !z) return;
    const LQ = schritteVon(q), LZ = schritteVon(z), neu = [...z.noten], halb = wirkHalb(q) - wirkHalb(z);
    for (let o = 0; o < LZ; o += LQ) for (const n of q.noten) { const st = n[0] + o; if (st < LZ) neu.push([st, Math.min(n[1], LZ - st), n[2] + halb, n[3]]); }
    TASTEN.verlauf.push({ id: z.id, n: z.noten.length });
    setze(['loops', z.id, 'noten'], neu);
    hinweis(`Noten aus „${q.name}“ stecken jetzt auch in „${z.name}“.`, 3500);
  },
  instNeu: () => { schliesseAlle(); instrumentStart(); },
  tastKlang: (b) => { TASTEN.klang = b.dataset.w; blattTasten(); const t = tastenToene(); tonAn(t[0], 'probe', 0.7); setTimeout(() => tonAus('probe'), 350); },
  tastOkt: (b) => { TASTEN.oktave = clamp(TASTEN.oktave + +b.dataset.w, -2, 2); blattTasten(); },
  tastRec: () => tastenRec(TASTEN.rec ? null : 'tasten'),
  midi: () => midiAn(),
  aufArt: (b) => { einst.aufArt = b.dataset.w; merkEinst(); aufWahlNeu(); },
  zelle: (b) => {
    const l = S.loops[b.dataset.l], teil = S.teile[S.folge[+b.dataset.i]]; if (!l || !teil) return;
    const n = slotsIn(teil, l), j = +b.dataset.j, m = musterVoll(teil.loops[l.id], n).split('');
    m[j] = m[j] === '1' ? '0' : '1';
    const neu = m.join('');
    setze(['teile', teil.id, 'loops', l.id], !/1/.test(neu) ? undefined : /^1+$/.test(neu) ? '1' : neu);
    if (!T.laeuft && !GAST() && m[j] === '1') { cur = +b.dataset.i; starte('teil'); }
  },
  spurStumm: (b) => { const l = S.loops[b.dataset.w]; if (l) setze(['loops', l.id, 'stumm'], !l.stumm); },
  muster: (b) => { const l = S.loops[spurId], tj = teilJetzt(); if (!l) return; setze(['teile', tj.id, 'loops', l.id], b.dataset.w ? musterAus(b.dataset.w, tj, l) : undefined); },
  musterUeberall: () => { const p = teilJetzt().loops[spurId]; for (const id of Object.keys(S.teile)) setze(['teile', id, 'loops', spurId], p || undefined); hinweis('In allen Abschnitten gleich.'); },
  spurKlang: (b) => { setze(['loops', spurId, 'klang'], b.dataset.w); samplerVorbereiten(); },
  notenTakte: (b) => { const l = S.loops[spurId], t = +b.dataset.w; setze(['loops', spurId, 'noten'], l.noten.filter((n) => n[0] < t * 16).map((n) => [n[0], Math.min(n[1], t * 16 - n[0]), n[2], n[3]])); setze(['loops', spurId, 'takte'], t); setze(['loops', spurId, 'ziel'], t); spurEinsetzenLaenge(spurId); },
  notenLeer: () => { ROLLE.wahl = null; setze(['loops', spurId, 'noten'], []); },
  spurRaster: (b) => { const q = +b.dataset.w; if (q && S.loops[spurId] && S.loops[spurId].art === 'noten') { einst.rasterQ = q; merkEinst(); } setze(['loops', spurId, 'q'], q); },
  spurRasterStark: () => setze(['loops', spurId, 'qs'], (S.loops[spurId].qs ?? 1) < 1 ? 1 : 0.5),
  noteWahl: (b) => {
    const l = S.loops[spurId]; if (!l || !l.noten.length) return;
    const folge = notenVon(l).slice().sort((x, y) => x[0] - y[0] || x[2] - y[2]).map((n) => n[4]), i = folge.indexOf(ROLLE.wahl);
    ROLLE.wahl = folge[i < 0 ? 0 : (i + +b.dataset.w + folge.length) % folge.length];
    const n = l.noten[ROLLE.wahl]; rolleProbe(l, n[2], n[3]); spurNeu();
    const wand = $('#rollwand'), M = rolleMass(l), x = M.LW + notenVon(l)[ROLLE.wahl][0] * M.px;
    if (wand && (x < wand.scrollLeft + M.LW || x > wand.scrollLeft + wand.clientWidth - 30)) wand.scrollLeft = x - M.LW - 40;
  },
  noteZeit: (b) => noteAendern((n, l, LL) => { const q = rolleRaster(l); n[0] = rund2((((n[0] + +b.dataset.w * q) % LL) + LL) % LL); if (n[0] > LL - q / 2) n[0] = 0; }),
  noteHoehe: (b) => noteAendern((n, l) => {
    if (l.klang !== 'drums') { n[2] = clamp(n[2] + +b.dataset.w, 12, 108); rolleProbe(l, n[2], n[3]); return; }
    const r = rolleMass(l).reihen, i = r.indexOf(n[2]) - +b.dataset.w; if (i < 0 || i >= r.length) return false;
    n[2] = r[i]; rolleProbe(l, n[2], n[3]);
  }),
  noteLang: (b) => noteAendern((n, l, LL) => { const q = rolleRaster(l) < 1 ? 1 : rolleRaster(l); n[1] = rund2(clamp(n[1] + +b.dataset.w * q, Math.min(q, 1), LL)); }),
  noteWeg: () => { const l = S.loops[spurId], i = ROLLE.wahl; if (!l || !l.noten[i]) return; ROLLE.wahl = null; setze(['loops', l.id, 'noten'], l.noten.filter((n, j) => j !== i)); },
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
  spurEdit: (b) => blattSpur(b.dataset.w),
  spurZiel: (b) => { setze(['loops', spurId, 'ziel'], +b.dataset.w); spurEinsetzenLaenge(spurId); },
  spurAnpassen: () => setze(['loops', spurId, 'anpassen'], !S.loops[spurId].anpassen),
  spurHalb: (b) => setze(['loops', spurId, 'halb'], clamp((S.loops[spurId].halb || 0) + +b.dataset.w, -24, 24)),
  spurAuto: (b) => setze(['loops', spurId, 'autotune'], +b.dataset.w),
  spurVersatz: (b) => setze(['loops', spurId, 'versatz'], clamp((S.loops[spurId].versatz || 0) + +b.dataset.w, -250, 250)),
  spurNeuSchneiden: () => { const l = S.loops[spurId], q = QUELLE.get(spurId); if (!q) return; spurWeg(spurId); schliesseAlle(); zuschnitt(q, l.quelle); },
  spurWeg: () => { const n = S.loops[spurId]?.name; spurWeg(spurId); schliesseAlle(); hinweis(`${n} gelöscht.`); },
  teil: (b) => (+b.dataset.i === cur ? blattTeil() : waehleTeil(+b.dataset.i)),
  modus: (b) => setzeTonart({ grund: S.tonart ? S.tonart.grund : 9, modus: b.dataset.w }),
  grund: (b) => setzeTonart({ grund: +b.dataset.w, modus: S.tonart ? S.tonart.modus : 'moll' }),
  transp: (b) => setzeTonart({ grund: ((((S.tonart ? S.tonart.grund : 9) + +b.dataset.w) % 12) + 12) % 12, modus: S.tonart ? S.tonart.modus : 'moll' }),
  teilArt: (b) => { const t = neuerTeil(b.dataset.w); t.loops = { ...teilJetzt().loops }; t.takte = Math.max(t.takte, ...Object.keys(t.loops).map((id) => Math.ceil(S.loops[id].art === 'noten' ? S.loops[id].takte : S.loops[id].ziel))); setze(['teile', t.id], t); teilEinfuegen(t.id); schliesse(); hinweis(`${teilName(t)} angefügt – antippen zum Ändern oder Löschen.`); },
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
  aufEin: (b) => { einst.einzaehlen = +b.dataset.w; merkEinst(); aufWahlNeu(); },
  aufLang: (b) => { einst.aufFaktor = +b.dataset.w; merkEinst(); aufWahlNeu(); },
  aufLos: () => { schliesseAlle(); if (einst.aufArt === 'instrument') return instrumentStart(); if (basisFrei()) return basisStart(einst.aufArt === 'summen' ? 'summen' : 'ton'); aufnahme(); },
  tempo: (b) => setze(['bpm'], clamp(S.bpm + +b.dataset.w, 50, 200)),
  tap: () => {
    const t = performance.now(); taps = taps.filter((x) => t - x < 2500); taps.push(t);
    if (taps.length >= 3) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); setze(['bpm'], clamp(Math.round(60000 / d), 50, 200)); }
    else hinweis('Weiter tippen …', 900);
  },
  stil: (b) => { const st = b.dataset.w || null; setze(['stil'], st); if (st && !Object.keys(S.loops).length) setze(['bpm'], KLANG.STILE[st].bpm); if (!T.laeuft && !GAST() && st) starte(T.modus); },
  speichern: (b) => { schliesseAlle(); songSpeichern(b.dataset.w || 'mp3'); },
  credits: () => blattCredits(),
  hilfe: () => blattHilfe(),
  neuProjekt: () => { if (!confirm('Wirklich alles leeren?')) return; stoppe(); for (const id of [...Object.keys(S.loops), ...Object.keys(S.instrumente)]) { DB.weg(id); QUELLE.delete(id); FERTIG.delete(id); sampleVergessen(id); } TASTEN.spur = null; TASTEN.rec = false; S = neuesProjekt(); cur = 0; heile(); speichern(); if (NETZ) runde.sende({ t: 'stand', S }); schliesseAlle(); zeichne(); },
  autoFx: () => { setze(['autoFx'], !S.autoFx); schliesse(); blattMenue(); },
  metronom: () => { einst.metronom = !einst.metronom; merkEinst(); schliesse(); blattMenue(); },
  tonHier: () => { einst.tonHier = !einst.tonHier; merkEinst(); audio(); if (!einst.tonHier) stoppe(true); schliesse(); blattMenue(); },
  echoWeg: () => { einst.echoWeg = !einst.echoWeg; merkEinst(); schliesse(); blattMenue(); },
  browserEcho: () => { einst.browserEcho = !einst.browserEcho; merkEinst(); schliesse(); blattMenue(); },
  latenz: (b) => { einst.latenz = clamp(einst.latenz + +b.dataset.w, -300, 300); merkEinst(); schliesse(); blattMenue(); },
};
// Spur länger gemacht: der Abschnitt, in dem sie läuft, wächst mit
function spurEinsetzenLaenge(id) {
  const l = S.loops[id]; if (!l) return;
  const t = Math.ceil(l.art === 'noten' ? l.takte : l.ziel);
  for (const teil of Object.values(S.teile)) if (teil.loops[id] && teil.takte < t) setze(['teile', teil.id, 'takte'], t);
}
function teilEinfuegen(id) { const f = S.folge.slice(); f.splice(cur + 1, 0, id); setze(['folge'], f); cur++; zeichneSpaeter(); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (zugEben && b.dataset.a === 'zelle') { zugEben = false; return; }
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
  $('#padRec').onclick = () => { if (TASTEN.rec) tastenRec(); else tastenRec('drums'); };
  $('#padRaster').onclick = () => { einst.raster = !einst.raster; merkEinst(); const l = TASTEN.rec && S.loops[TASTEN.spur]; if (l) setze(['loops', l.id, 'q'], einst.raster ? einst.rasterQ || 1 : 0); zeichneSpaeter(); };
  $('#padZurueck').onclick = () => notenZurueck();
  $('#padLeer').onclick = () => { const t = teilJetzt(); setze(['teile', t.id, 'pads'], []); };
  const reiter = (w) => { $('#fSpuren').classList.toggle('sicht', w === 's'); $('#fPads').classList.toggle('sicht', w === 'p'); $('#rSpuren').classList.toggle('an', w === 's'); $('#rPads').classList.toggle('an', w === 'p'); };
  $('#rSpuren').onclick = () => reiter('s');
  $('#rPads').onclick = () => reiter('p');
}

// --- Fokus mit Steuerkreuz und Pfeilen ---
function ebene() { return BL.length ? BL[BL.length - 1].el : $('#app'); }
function fokusbar(el) {
  return $$('button, input, [data-a]', el || ebene()).filter((x) => !x.disabled && x.offsetParent !== null && x.type !== 'file');
}
function fokusErstes(el) {
  const l = fokusbar(el);
  const f = (el && l.find((x) => x.classList.contains('akz'))) || l.find((x) => x.dataset.a === 'ersterLoop') || l.find((x) => x.id === 'play') || l[0];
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
  if (ak.dataset.ton) { const m = +ak.dataset.ton; tonAn(m, 'pad'); setTimeout(() => tonAus('pad'), 300); return; }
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
  else if (blattTastenEl && TASTENKEYS.includes(k)) { e.preventDefault(); if (!e.repeat) tonAn(tastenToene()[TASTENKEYS.indexOf(k)], 'k' + k); }
  else if (k === 'm' && !e.repeat) recTaste();
  else if (!e.repeat && !e.metaKey && !e.ctrlKey) { const p = KLANG.PADS.find((x) => x.taste === k); if (p) padHau(p.id); }
});

document.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (TASTENKEYS.includes(k)) tonAus('k' + k); });
// Beim Wischen in der Zeitleiste nicht zurückspringen
addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('#zeit')) zeitAnfass = true; }, true);
addEventListener('pointerup', () => { setTimeout(() => { zeitAnfass = false; }, 1500); }, true);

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
  const cx = w / 2, cy = h * 0.27;
  SPURFARBEN.slice(0, 6).forEach((f, i) => {
    const r = Math.min(w, h) * (0.08 + i * 0.04), anteil = [0.8, 0.55, 0.95, 0.4, 0.7, 0.62][i];
    g.lineWidth = Math.min(w, h) * 0.026; g.lineCap = 'round'; g.strokeStyle = f; g.shadowColor = f; g.shadowBlur = 18;
    g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2 + i * 0.7, -Math.PI / 2 + i * 0.7 + anteil * Math.PI * 2); g.stroke();
  });
  g.shadowBlur = 0;
  // Zeitleiste: Zeilen mit Feldern, manche an, manche aus
  const x0 = w * 0.08, bx = w * 0.84, y0 = h * 0.58, zh = h * 0.075, gap = h * 0.018;
  const muster = ['11111111', '10101010', '00000010', '01110111'], laenge = [1, 1, 2, 1];
  muster.forEach((m, r) => {
    const f = SPURFARBEN[[0, 3, 5, 7][r]], n = 8 / laenge[r], fw = bx / n;
    for (let j = 0; j < n; j++) {
      const an = m[j * laenge[r]] === '1', x = x0 + j * fw + 3, y = y0 + r * (zh + gap);
      g.fillStyle = an ? f : 'rgba(255,255,255,.05)'; g.shadowColor = f; g.shadowBlur = an ? 18 : 0;
      g.beginPath(); g.roundRect ? g.roundRect(x, y, fw - 6, zh, 10) : g.rect(x, y, fw - 6, zh); g.fill();
      g.shadowBlur = 0;
      if (!an) { g.strokeStyle = f; g.globalAlpha = 0.45; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    }
  });
  g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 10; g.fillRect(x0 + bx * 0.37, y0 - gap, 3, 4 * (zh + gap) + gap); g.shadowBlur = 0;
}

async function ladeQuellen() {
  for (const id of [...Object.keys(S.loops), ...Object.keys(S.instrumente)]) { const q = await DB.hol(id); if (q) QUELLE.set(id, q); }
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
  // Ohne Netz: sagen, was fehlt
  addEventListener('offline', () => hinweis('Kein Internet: YouTube, SoundCloud und freie Musik gehen gerade nicht. Aufnehmen, Pads und Starter-Klänge schon.', 5000));
  // Ton freischalten bei der ersten Berührung
  addEventListener('pointerdown', () => audio(), { once: true });
}
los();
