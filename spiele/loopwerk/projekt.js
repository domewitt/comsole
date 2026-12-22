/* Loopwerk: das Projekt. Ein Song besteht aus Loops (was klingt) und einer Folge von Teilen (wann es klingt).
   Alles Kleine liegt in S (localStorage), der Ton der Loops und die zerlegten Songs in der Datenbank comsole-loopwerk. */
'use strict';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const BILD = ADRESSE.has('bild');
const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], namen: {}, sende() {}, funke() {} };
const NETZ = !!window.CoMsoleRunde, GAST = NETZ && runde.ich !== 0;   // der Gastgeber spielt den Ton, Gäste spielen und nehmen mit auf
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const mod12 = Geruest.mod12;
const neueId = () => Math.random().toString(36).slice(2, 8) + runde.ich;
const lies = (k, sonst) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : sonst; } catch { return sonst; } };
const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const NOTEN = ['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'B', 'H'];
const tonName = (t) => (t ? (t.moll ? NOTEN[t.r].toLowerCase() + '-Moll' : NOTEN[t.r] + '-Dur') : 'Tonart offen');
const FARBEN = ['#ff6b5e', '#ffb14a', '#ffe45c', '#9be564', '#4fe0c0', '#5cc8ff', '#8e9bff', '#cf7bff', '#ff74c4'];
const mitZahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const takteText = (n) => (n < 1 ? '½ Takt' : mitZahl(n, 'Takt', 'Takte'));

/* ---------- Datenbank ---------- */
const DB = {
  db: null,
  auf() {
    return this.db || (this.db = new Promise((ok, nein) => {
      const r = indexedDB.open('comsole-loopwerk', 2);   // 1: nur „quellen“ (bis 0.5)
      r.onupgradeneeded = () => { for (const n of ['quellen', 'lieder', 'spuren']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); };
      r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; r.onerror = () => nein(r.error);
    }));
  },
  async tu(fach, modus, f) { const d = await this.auf(); return new Promise((ok, nein) => { const t = d.transaction(fach, modus), r = f(t.objectStore(fach)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nein(t.error || new Error('Speicher')); }); },
  hol(fach, id) { return this.tu(fach, 'readonly', (s) => s.get(id)).catch(() => null); },
  leg(fach, id, x) { return this.tu(fach, 'readwrite', (s) => s.put(x, id)); },
  weg(fach, id) { return this.tu(fach, 'readwrite', (s) => s.delete(id)).catch(() => {}); },
  namen(fach) { return this.tu(fach, 'readonly', (s) => s.getAllKeys()).catch(() => []); },
};
// Ton eines Loops: { sr, l, r } mit Int16. Mono hat r === null. Bis 0.5 lag dort ein nacktes Float32Array (mono, 32 kHz)
const QUELLE = new Map();
const zuInt = (x) => { const y = new Int16Array(x.length); for (let i = 0; i < y.length; i++) y[i] = Math.max(-1, Math.min(1, x[i])) * 32767; return y; };
const zuKomma = (x) => { if (x instanceof Float32Array) return x; const y = new Float32Array(x.length); for (let i = 0; i < y.length; i++) y[i] = x[i] / 32768; return y; };
const alsQuelle = (q) => (q instanceof Float32Array ? { sr: DSP.SR, l: q, r: null } : q);

/* ---------- Teile ---------- */
const TEILE = { intro: 'Intro', strophe: 'Strophe', refrain: 'Refrain', bridge: 'Bridge', ende: 'Ende' };
const NACH = { intro: 'strophe', strophe: 'refrain', refrain: 'strophe', bridge: 'refrain', ende: 'ende' };
const BANDSPUREN = [['drums', 'Schlagzeug'], ['bass', 'Bass'], ['tasten', 'Begleitung']];
const neuerTeil = (art, takte = 8) => ({ id: neueId(), art, takte, band: { drums: 1, bass: 1, tasten: 1 }, loops: {} });
function neuesProjekt() {
  const t = neuerTeil('strophe', 8);
  return { v: 3, name: '', bpm: 100, art: 4, tonart: null, stil: 'pop', instr: {}, akk: 0, loops: {}, instrumente: {}, teile: { [t.id]: t }, folge: [t.id] };
}
// Akkordfolgen, wenn noch kein Loop Akkorde mitbringt: Stufen in Halbtönen, [Grundton, Moll]
const FOLGEN = [
  ['Pop', [[0], [7], [9, 1], [5]], [[0, 1], [8], [3], [10]]],
  ['Ruhig', [[0], [9, 1], [5], [7]], [[0, 1], [5, 1], [8], [7, 1]]],
  ['Offen', [[5], [0], [7], [9, 1]], [[8], [10], [0, 1], [0, 1]]],
  ['Zwei Akkorde', [[0], [5]], [[0, 1], [10]]],
  ['Soul', [[2, 1], [7], [0], [9, 1]], [[5, 1], [10], [3], [0, 1]]],
];

/* ---------- Alte Projekte ---------- */
const ALTSTIL = { boombap: 'hiphop', pop: 'pop', house: 'house', trap: 'trap', reggaeton: 'reggaeton', rock: 'rock', lofi: 'lofi', funk: 'funk' };
const ALTKLANG = { piano: 'melodie/klavier', synth: 'melodie/lead', bass: 'bass/synthbass', glocke: 'melodie/glocken', flaeche: 'tasten/pad', orgel: 'melodie/orgel', gitarre: 'tasten/akustik', zupfbass: 'bass/bassfinger' };
const ausAlt = (t) => (t ? { r: t.grund, moll: t.modus === 'moll' } : null), zuAlt = (t) => (t ? { grund: t.r, modus: t.moll ? 'moll' : 'dur' } : null);
const gleichmaessig = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
function vonFrueher(A) {
  const N = neuesProjekt(); Object.assign(N, { bpm: +A.bpm || 100, tonart: ausAlt(A.tonart), stil: ALTSTIL[A.stil] || null, instrumente: A.instrumente || {}, teile: {}, folge: [] });
  for (const l of Object.values(A.loops || {})) {
    const takte = Math.max(0.5, +(l.art === 'noten' ? l.takte : l.ziel || l.takte) || 1), n = Math.max(1, Math.round(takte * 4));
    const neu = { id: l.id, art: l.art === 'noten' ? 'noten' : 'ton', name: l.name || 'Loop', farbe: l.farbe, von: l.von || 0, n, tonart: l.anpassen === false ? null : ausAlt(l.tonart), halb: l.halb || 0, vol: l.vol ?? 0.9, q: l.q || 0, qs: l.qs ?? 1, stumm: !!l.stumm, alt: true };
    if (neu.art === 'noten') { neu.noten = l.noten || []; neu.klang = l.klang === 'drums' ? 'drums' : ALTKLANG[l.klang] || (N.instrumente[l.klang] ? l.klang : 'melodie/klavier'); if (l.q == null) neu.q = neu.noten.length && neu.noten.every((x) => Number.isInteger(x[0])) ? 1 : 0; }
    else { const v = (l.versatz || 0) / 1000; neu.schl = gleichmaessig(+l.a || 0, +l.b || 1, n); neu.versatz = v ? Math.round(v * 1000) : 0; neu.autotune = l.autotune || 0; neu.trommel = !l.tonart; }
    N.loops[l.id] = neu;
  }
  for (const id of A.folge || []) {
    const t = (A.teile || {})[id]; if (!t) continue; N.folge.push(id); if (N.teile[id]) continue; const an = (t.stufe ?? 2) > 0 ? 1 : 0, loops = {};
    for (const k in t.loops || {}) { const m = t.loops[k] === true ? '1' : String(t.loops[k]); if (N.loops[k] && /1/.test(m)) loops[k] = m; }
    const neu = N.teile[id] = { id, art: TEILE[t.art] ? t.art : 'strophe', takte: +t.takte || 4, band: { drums: an, bass: 0, tasten: 0 }, loops };   // die alten Beats waren nur Schlagzeug
    if (t.pads && t.pads.length) {   // getrommelte Pads lagen am Teil, jetzt sind sie ein Loop wie jeder andere
      const l = { id: 'p' + id, art: 'noten', name: 'Pads', farbe: FARBEN[Object.keys(N.loops).length % FARBEN.length], von: 0, n: neu.takte * 4, tonart: null, halb: 0, vol: 0.9, q: 0, qs: 1, klang: 'drums', alt: true };
      l.noten = t.pads.map(([s, p, v]) => [+s, 1, KLANG.SCHLAG.findIndex((x) => x.id === p), v || 0.9]).filter((x) => x[2] >= 0); if (l.noten.length) { N.loops[l.id] = l; loops[l.id] = '1'; }
    }
  }
  return N;
}
function heile(P) {
  if (!P || typeof P !== 'object') return neuesProjekt(); if ((P.v || 0) < 3) P = vonFrueher(P); const N = neuesProjekt(); for (const k in N) if (P[k] === undefined && k !== 'teile' && k !== 'folge') P[k] = N[k];
  P.bpm = klemme(+P.bpm || 100, 50, 200); P.art = P.art === 3 ? 3 : 4; if (P.stil && (!Arrangeur.STILE[P.stil] || P.stil === 'original')) P.stil = 'pop'; P.teile ||= {}; P.folge = (P.folge || []).filter((id) => P.teile[id]);
  for (const id in P.loops) { const l = P.loops[id]; if (!l || !(l.n > 0) || (l.art === 'ton' ? !(l.schl?.length > 1) : !Array.isArray(l.noten))) delete P.loops[id]; }
  for (const t of Object.values(P.teile)) { t.band ||= { drums: 1, bass: 1, tasten: 1 }; t.loops ||= {}; t.takte = klemme(Math.round(t.takte) || 4, 1, 32); for (const k in t.loops) if (!P.loops[k]) delete t.loops[k]; }
  if (!P.folge.length) { P.teile = N.teile; P.folge = N.folge; } return P;
}

let S, kamVonFrueher = false, hier = 0;   // hier: der gewählte Teil in der Folge
{ const roh = GAST ? null : lies('stand', null); kamVonFrueher = !!roh && (roh.v || 0) < 3; if (kamVonFrueher) { schreib('stand-0.5', roh); if (!Array.isArray(roh.folge) || typeof roh.teile !== 'object') kamVonFrueher = 'kaputt'; } try { S = heile(roh); } catch (e) { console.warn('Projekt', e); S = neuesProjekt(); kamVonFrueher = 'kaputt'; } }
const teilHier = () => S.teile[S.folge[hier = klemme(hier, 0, S.folge.length - 1)]];
const einst = Object.assign({ klick: false, echoWeg: true, latenz: 0, latMess: null, tonHier: false }, lies('einst', {}));
const merkEinst = () => schreib('einst', einst);
const loopListe = () => Object.values(S.loops);
const tonLoops = () => loopListe().filter((l) => l.art === 'ton');

/* ---------- Ändern: anwenden, sichern, an die Runde schicken ---------- */
let sicherUhr = null;
function sichere() { if (GAST) return; clearTimeout(sicherUhr); sicherUhr = setTimeout(sichereJetzt, 250); }
function sichereJetzt() { clearTimeout(sicherUhr); if (!GAST && !schreib('stand', S)) melde('Der Speicher ist voll. Sichere den Song als Datei und lösch alte.', 6000); }
addEventListener('pagehide', sichereJetzt);
function setzePfad(pfad, wert) {
  let o = S; if (!pfad.length || pfad.some((k) => k === '__proto__' || k === 'constructor' || k === 'prototype')) return;
  for (const k of pfad.slice(0, -1)) { if (typeof o[k] !== 'object' || !o[k]) return; o = o[k]; }
  const k = pfad[pfad.length - 1]; if (wert === undefined || wert === null && pfad[0] !== 'tonart' && pfad[0] !== 'stil') delete o[k]; else o[k] = wert;
}
function setze(pfad, wert) { setzePfad(pfad, wert); if (NETZ) runde.sende({ t: 'set', p: pfad, v: wert === undefined ? null : wert }); geaendert(); }
function geaendert() { sichere(); Spieler.neu(); zeichneBald(); }
// Rückgängig: der ganze Stand vor jeder Änderung, die man selbst angestoßen hat
const SPUR = [];
function merke() { SPUR.push(JSON.stringify(S)); if (SPUR.length > 40) SPUR.shift(); }
function zurueckNehmen() { const alt = SPUR.pop(); if (!alt) return melde('Nichts zum Zurücknehmen.'); S = JSON.parse(alt); if (NETZ) runde.sende({ t: 'stand', S }); geaendert(); }
function tausche(P) { S = heile(P); hier = 0; if (NETZ) runde.sende({ t: 'stand', S }); }

/* ---------- Mehrere Songs auf dem Gerät ---------- */
const Regal = {
  liste: () => lies('regal', []),
  leer: (P = S) => !Object.keys(P.loops).length,
  ablegen() { if (this.leer()) return; const l = this.liste().filter((x) => x.id !== S.regal); S.regal ||= neueId(); l.unshift({ id: S.regal, name: S.name || 'Song vom ' + new Date().toLocaleDateString('de-DE'), zeit: Date.now(), S }); schreib('regal', l.slice(0, 30)); },
  neu() { this.ablegen(); SPUR.length = 0; tausche(neuesProjekt()); sichereJetzt(); },
  async hole(id) { const x = this.liste().find((y) => y.id === id); if (!x) return; this.ablegen(); SPUR.length = 0; tausche(x.S); sichereJetzt(); await ladeQuellen(); },
  weg(id) { schreib('regal', this.liste().filter((x) => x.id !== id)); },
};
async function ladeQuellen() {
  let fehlt = 0; for (const id of [...tonLoops().map((l) => l.id), ...Object.keys(S.instrumente)]) if (!QUELLE.has(id)) { const q = await DB.hol('quellen', id); if (q) QUELLE.set(id, alsQuelle(q)); else fehlt++; }
  return fehlt;
}
// Ton, den kein Song mehr braucht, wird beim nächsten Öffnen weggeräumt (nicht gleich beim Löschen: sonst ginge Rückgängig nicht)
async function raeumeAuf() {
  const da = new Set(); for (const P of [S, ...Regal.liste().map((x) => x.S), lies('stand-0.5', null)]) if (P) for (const k of [...Object.keys(P.loops || {}), ...Object.keys(P.instrumente || {})]) da.add(k);
  for (const id of await DB.namen('quellen')) if (!da.has(id)) DB.weg('quellen', id);
}
