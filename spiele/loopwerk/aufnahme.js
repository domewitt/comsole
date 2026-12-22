/* Loopwerk: aufnehmen und hinhören. Aus dem Mikrofon wird ein Loop, der im Takt sitzt; danach hört Loopwerk
   Tonart und Akkorde heraus, damit die Band dazu passt. */
'use strict';
const hoerVerzug = () => (ac ? ac.outputLatency || ac.baseLatency || 0.01 : 0);
// Verzug zwischen „klingt aus dem Lautsprecher“ und „steht in der Aufnahme“: geschätzt, bis er einmal aus dem Echo gemessen ist
const latenz = () => (GAST && !Spieler.laeuft ? 0 : hoerVerzug()) + (einst.latMess ?? 0.015) + (einst.latenz || 0) / 1000;

/* ---------- Das Gehör: Takt- und Akkordnetz aus dem Probenraum ---------- */
const Gehoer = {
  modelle: null, nutzer: 0, uhr: null,
  async bytes(d) { const a = await fetch(d); if (!a.ok) throw new Error(d + ' fehlt'); return new Uint8Array(await a.arrayBuffer()); },
  async mit(f) {
    this.nutzer++; clearTimeout(this.uhr);
    try { if (typeof Takt === 'undefined') await ladeSkript('takt.js'); if (typeof Akkord === 'undefined') await ladeSkript('akkord.js'); this.modelle ||= Promise.all(['takt.onnx', 'akkord.onnx'].map(this.bytes)).then(([takt, akkord]) => Netze.hole({ takt, akkord })).catch((e) => { this.modelle = null; throw e; }); return await f(await this.modelle); }
    finally { if (!--this.nutzer) this.uhr = setTimeout(() => { Netze.schliesse(); this.modelle = null; }, 45000); }   // danach den Speicher wieder freigeben
  },
};
const gekachelt = (x, mind) => { const k = Math.max(1, Math.ceil(mind * SR / x.length)), y = new Float32Array(x.length * k); for (let i = 0; i < k; i++) y.set(x, i * x.length); return [y, k]; };
async function monoVon(l) { const q = QUELLE.get(l.id), a = l.schl[0], z = l.schl[l.n]; let x = mono(zuKomma(q.l), q.r && zuKomma(q.r)); if (q.sr !== SR) x = (await Rechner.tu('hoch', { l: x, r: null, sr: q.sr })).l; return x.slice(Math.max(0, Math.round(a * SR)), Math.round(z * SR)); }
// Schläge je Minute einer kurzen Aufnahme, die rund läuft
async function pulsVon(x) {
  const [y] = gekachelt(x, 18), grob = () => Rechner.tu('tempo', { x, sr: SR }).then((d) => d.bpm).catch(() => null);
  try { const T = await Promise.race([Gehoer.mit((m) => Takt.analysiere(y, m.takt, () => {})), new Promise((ok, nein) => setTimeout(() => nein(new Error('dauert')), 9000))]); const d = T.beats.slice(1).map((b, i) => b - T.beats[i]); return d.length >= 8 ? 60 / Geruest.median(d) : grob(); } catch (e) { console.warn('Puls', e); return grob(); }
}
// Aus der Länge des ersten Loops werden Takte und Tempo: die Taktzahl, die am besten zum gehörten Puls passt
function basisTakt(puls, dauer) {
  let best = null; for (const n of [1, 2, 4, 8, 16, 3, 6, 12]) { const bpm = n * S.art * 60 / dauer; if (bpm < 58 || bpm > 184) continue; const f = (puls ? Math.min(...[0.5, 1, 2].map((k) => Math.abs(Math.log2(bpm / (puls * k))) + (k === 1 ? 0 : 0.08))) * 2 : 0) + 0.15 * Math.abs(Math.log2(bpm / 100)) + (n % 3 ? 0 : 0.1); if (!best || f < best.f) best = { takte: n, bpm, f }; }
  if (!best) { const n = klemme(Math.round(dauer * 100 / 60 / S.art), 1, 16); best = { takte: n, bpm: n * S.art * 60 / dauer }; } return best;
}
// Akkorde zu einer einstimmigen Melodie: je Takt der leitereigene Dreiklang, der die meisten Töne trägt
function harmonisiere(noten, T, n) {
  const st = T.moll ? [[0, 1], [3], [5, 1], [7, 1], [8], [10]] : [[0], [2, 1], [4, 1], [5], [7], [9, 1]], aus = [], B = S.art; let vor = null;
  for (let b = 0; b < n; b += B) {
    let best = null; for (const [r, m] of st) { const a = { r: mod12(T.r + r), m: !!m }, set = [0, m ? 3 : 4, 7].map((x) => mod12(a.r + x)); let p = (b === 0 && r === 0 ? 1.2 : 0) + (b + B >= n && n > B && (r === 7 || r === 5) ? 0.8 : 0) + (r === 0 || r === 5 || r === 7 ? 0.4 : 0) - (vor && vor.r === a.r ? 0.7 : 0); for (const [s, d, k] of noten) { const u = Math.min(s + d, (b + B) * 4) - Math.max(s, b * 4); if (u > 0) p += u * (set.includes(mod12(k)) ? 0.5 : -0.35) * (Math.max(s, b * 4) % 4 < 0.6 ? 1.3 : 1); } if (!best || p > best.p) best = { p, a }; }
    for (let i = 0; i < B && b + i < n; i++) aus.push(best.a); vor = best.a;
  } return aus;
}
// Einen aufgenommenen Loop anhören: Trommel oder Ton? Tonart? Akkorde?
async function hoereLoop(id, sag = true) {
  let l = S.loops[id]; if (!l || l.art !== 'ton' || !QUELLE.has(id)) return; l.hoert = true; zeichneBald();
  try {
    const x = await monoVon(l), n = l.n, dauer = x.length / SR, B = S.art, { noten } = await Rechner.tu('melodie', { x, sr: SR, bpm: n * 60 / dauer, tonart: null, schritte: n * 4 });
    const gesungen = noten.reduce((a, b) => a + b[1], 0) / (n * 4); let akk = null, T = null, keine = 1;
    if (n % B === 0) await Gehoer.mit(async (m) => {
      const [y, k] = gekachelt(x, 24), A = await Akkord.analysiere(y, m.akkord, () => {}), takte = n / B * k, z = []; for (let t = 0; t < takte; t++) for (let b = 0; b < 4; b++) z.push((t * B + Math.min(b, B)) * dauer / n); z.push(takte * B * dauer / n);
      const G = Geruest.akkorde(A, z, Array(takte).fill(B)), s = { takte: G.takte }, ab = Math.floor(k / 2) * n / B; akk = Array.from({ length: n }, (_, b) => Geruest.akkordBei(s, (ab + Math.floor(b / B)) * 16 + b % B * 4)); T = G.tonart; keine = akk.filter((a) => !a).length / n;
    }).catch((e) => console.warn('Akkorde', e));
    l = S.loops[id]; if (!l) return; const neu = { trommel: false }, chroma = new Float64Array(12); for (const [, d, m] of noten) chroma[mod12(m)] += d;
    if (gesungen < 0.15 && keine > 0.4) Object.assign(neu, { trommel: true, tonart: undefined, akk: undefined });
    else { if (keine > 0.5 || !T) { const t = zuNeu(Geruest.findeTonart(chroma)); T = S.tonart && passtIn(chroma, S.tonart) ? S.tonart : t; akk = harmonisiere(noten, T, n); } Object.assign(neu, { tonart: T, akk }); if (!S.tonart) setzePfad(['tonart'], T); }
    for (const k in neu) if (neu[k] === undefined) delete l[k]; else l[k] = neu[k]; delete l.hoert; if (NETZ) { runde.sende({ t: 'set', p: ['tonart'], v: S.tonart }); runde.sende({ t: 'set', p: ['loops', id], v: l }); } geaendert();
    if (sag && !l.trommel && fuehrer(teilHier())?.id === id && S.stil) melde(`Die Band spielt jetzt in ${tonName(S.tonart)} dazu.`);
  } catch (e) { console.warn('Hinhören', e); } finally { if (S.loops[id]) delete S.loops[id].hoert; zeichneBald(); }
}
const zuNeu = (t) => (t && t.r !== undefined ? { r: t.r, moll: !!t.moll } : { r: 0, moll: false });
const passtIn = (chroma, T) => { const L = Geruest.leiterVon({ ...T }); let a = 0, z = 0; chroma.forEach((v, i) => { z += v; if (L.has(i)) a += v; }); return z > 0 && a / z > 0.88; };

/* ---------- Ein neuer Loop kommt auf die Bühne ---------- */
function neuerLoop(l, q) {
  merke(); const id = l.id || neueId(), nr = loopListe().length, erster = !nr; l = { id, farbe: FARBEN[nr % FARBEN.length], von: runde.ich, halb: 0, vol: 0.9, q: 0, qs: 1, ...l };
  if (q) { const L = zuKomma(q.l), a = Math.round(l.schl[0] * q.sr), z = Math.round(l.schl[l.n] * q.sr), p = klangpegel(L.subarray(a, z), q.r ? zuKomma(q.r).subarray(a, z) : undefined, q.sr); l.pegel = Math.round(klemme((l.stimme ? 0.19 : 0.15) / Math.max(1e-4, p), 0.05, 12) * 1000) / 1000; delete l.stimme; QUELLE.set(id, q); DB.leg('quellen', id, q).catch(() => melde('Der Speicher ist voll: Dieser Loop ist nach dem Schließen weg.', 6000)); if (NETZ) Zusammen.schickeTon(id); }
  setzePfad(['loops', id], l); const ziele = erster ? Object.keys(S.teile) : [teilHier().id]; for (const t of ziele) setzePfad(['teile', t, 'loops', id], '1');
  if (NETZ) { runde.sende({ t: 'set', p: ['loops', id], v: l }); for (const t of ziele) runde.sende({ t: 'set', p: ['teile', t, 'loops', id], v: '1' }); }
  geaendert(); return S.loops[id];
}
const naechsterName = (w) => { let i = 1; const da = new Set(loopListe().map((l) => l.name)); while (da.has(`${w} ${i}`)) i++; return `${w} ${i}`; };

/* ---------- Mikrofon ---------- */
const Mikro = {
  strom: null, knoten: null, bloecke: [],
  async hole() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch { /* egal */ }
    if (this.strom?.active) return this.strom; return (this.strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }));
  },
  // ref: neben dem Mikrofon wird mitgeschrieben, was aus dem Lautsprecher kommt. Damit lassen sich die laufenden Loops herausrechnen
  start(ref) {
    const src = ac.createMediaStreamSource(this.strom), still = ac.createGain(), node = ac.createScriptProcessor(2048, ref ? 2 : 1, 1), B = this.bloecke = []; let weiche = null; still.gain.value = 0; this.ref = ref; this.pegel = 0;
    node.onaudioprocess = (e) => { const d = e.inputBuffer.getChannelData(0), n = d.length / ac.sampleRate, t = e.playbackTime != null ? e.playbackTime - 2 * n : ac.currentTime - n; let m = 0; for (let i = 0; i < d.length; i += 8) m = Math.max(m, Math.abs(d[i])); this.pegel = Math.max(m, this.pegel * 0.8); B.push({ t, d: d.slice(), r: ref ? e.inputBuffer.getChannelData(1).slice() : null }); };
    if (ref) { weiche = ac.createChannelMerger(2); src.connect(weiche, 0, 0); meister.aus.connect(weiche, 0, 1); weiche.connect(node); } else src.connect(node); node.connect(still).connect(ac.destination); this.knoten = { src, node, still, weiche };
  },
  ende() { const k = this.knoten; if (!k) return this.bloecke; this.knoten = null; k.node.onaudioprocess = null; try { k.src.disconnect(); k.node.disconnect(); k.still.disconnect(); if (k.weiche) { meister.aus.disconnect(k.weiche); k.weiche.disconnect(); } } catch { /* egal */ } return this.bloecke; },
  aus() { this.ende(); this.strom?.getTracks().forEach((t) => t.stop()); this.strom = null; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* egal */ } },
  // Die Blöcke hängen lückenlos aneinander: nur der erste wird nach seiner Zeit gesetzt, erst ein echter Aussetzer setzt neu an
  daten(von, bis, kanal = 'd', B = this.bloecke) { const sr = ac.sampleRate, n = Math.max(1, Math.round((bis - von) * sr)), y = new Float32Array(n); let o = null; for (const b of B) { const q = b[kanal], soll = (b.t - von) * sr; if (o === null || Math.abs(soll - o) > b.d.length / 2) o = Math.round(soll); if (q && o < n && o + q.length > 0) for (let j = Math.max(0, -o); j < q.length && o + j < n; j++) y[o + j] = q[j]; o += b.d.length; } return y; },
};
const spitze = (x) => { let m = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > m) m = a; } return m; };

/* ---------- Aufnahme ----------
   Steht noch nichts, bestimmt die Länge der Aufnahme Takte und Tempo (tippen, singen, tippen). Sonst zählt Loopwerk einen Takt ein,
   nimmt ab der nächsten Eins auf und schließt nach dem Tippen am Taktende. */
const Aufnahme = {
  an: null, klick: false, von: 0, bis: null, x: null, uhr: null,   // an: 'frei' | 'takt' | 'noten' | 'rechnet'
  async knopf() { if (this.an === 'takt' || this.an === 'noten') return this.stopp(); if (this.an === 'frei') return this.freiFertig(); if (!this.an) return this.los(); },
  async mikro() { audio(); try { await Mikro.hole(); return true; } catch { melde('Ohne Mikrofon geht es nicht. Erlaub es im Browser, oder nimm einen Song oder ein Instrument.', 5000); return false; } },
  async los() {
    if (!loopListe().length && !Spieler.laeuft && !GAST) { this.an = 'wartet'; if (!await this.mikro()) { this.an = null; return zeichneBald(); } Mikro.start(false); this.an = 'frei'; this.von = ac.currentTime + 0.02; return zeichneBald(); }
    if (GAST && !Zusammen.lief()) return melde('Der Gastgeber muss erst abspielen, dann nimmst du im Takt auf.');
    this.an = 'wartet'; zeichneBald(); if (!await this.mikro()) { this.an = null; return zeichneBald(); } await this.imTakt('takt'); if (this.an === 'takt') Mikro.start(einst.echoWeg && !(GAST && !Spieler.laeuft));
  },
  // Gemeinsam für Mikrofon und Instrumente: die nächste Eins suchen, wenn nötig vorher starten und einzählen
  async imTakt(art) {
    this.an = 'wartet'; let e; if (GAST && !Spieler.laeuft) e = Zusammen.naechsteEins(0.7); else if (!Spieler.laeuft) { if (!await Spieler.los({ vor: true })) { this.an = null; return zeichneBald(); } e = { t: Spieler.L.runden[0].t0, x: Spieler.L.F.takte[Spieler.L.F.a] }; if (Spieler.modus === 'song') e.x = Spieler.L.F.takte[0]; } else e = Spieler.naechsteEins(0.6);
    Object.assign(this, { an: art, von: e.t, x: e.x, bis: null, klick: art && !S.stil }); zeichneBald(); clearInterval(this.uhr); this.uhr = setInterval(() => this.pruefe(), 60);
  },
  st: () => 60 / S.bpm * S.art,
  stopp() { const t = ac.currentTime, st = this.st(); if (this.bis) return; if (t < this.von + 0.15 * st) return this.abbruch(); const k = (t - hoerVerzug() - this.von) / st, takte = klemme(k > 1 && k % 1 < 0.3 ? Math.floor(k) : Math.ceil(k), 1, 16); this.bis = this.von + takte * st; zeichneBald(); this.pruefe(); },
  pruefe() { if (this.an !== 'takt' && this.an !== 'noten') return clearInterval(this.uhr); const t = ac.currentTime, st = this.st(); if (!this.bis && t > this.von + 16 * st) this.bis = this.von + 16 * st; if (!GAST && !Spieler.laeuft) { const k = Math.floor((t - this.von) / st); if (k < 1) return this.abbruch(); this.bis = Math.min(this.bis || Infinity, this.von + k * st); } if (this.bis && t > this.bis + (this.an === 'takt' ? latenz() + 0.75 : 0.12)) { clearInterval(this.uhr); this.an === 'takt' ? this.fertig() : Spielen.fertig(); } },
  abbruch() { clearInterval(this.uhr); const war = this.an; this.an = null; this.klick = false; Mikro.aus(); if (war === 'noten') Spielen.verwirf(); Spieler.neu(); zeichneBald(); },
  async freiFertig() {
    const ende = ac.currentTime, lat = einst.latMess ?? 0.015, dauer = ende - this.von; if (dauer < 0.8) { this.abbruch(); return melde('Zu kurz. Tippen, spielen, im Takt nochmal tippen.'); }
    this.an = 'rechnet'; zeichneBald(); await new Promise((ok) => setTimeout(ok, 380)); Mikro.ende(); const x = Mikro.daten(this.von + lat - 0.3, ende + lat + 0.3); Mikro.aus();
    if (spitze(x) < 0.004) { this.an = null; zeichneBald(); return melde('Da war nichts zu hören. Ist das richtige Mikrofon an?', 4500); }
    let y = x.slice(Math.round(0.3 * ac.sampleRate), Math.round((0.3 + dauer) * ac.sampleRate)); if (ac.sampleRate !== SR) y = (await Rechner.tu('hoch', { l: y, r: null, sr: ac.sampleRate })).l;
    const { takte, bpm } = basisTakt(await pulsVon(y), dauer); this.an = null; merke(); SPUR.pop(); setzePfad(['bpm'], Math.round(bpm * 100) / 100); const t = teilHier(); if (t.takte % takte) setzePfad(['teile', t.id, 'takte'], Math.max(takte, Math.ceil(t.takte / takte) * takte)); if (NETZ) runde.sende({ t: 'stand', S });
    const n = takte * S.art, l = neuerLoop({ art: 'ton', name: naechsterName('Aufnahme'), n, schl: gleichmaessig(0.3, 0.3 + dauer, n) }, { sr: ac.sampleRate, l: zuInt(x), r: null }); melde(`${takteText(takte)} bei ${Math.round(bpm)} BPM. Hört gerade die Akkorde …`); await hoereLoop(l.id); if (!Spieler.laeuft) Spieler.los();
  },
  async fertig() {
    const { von, bis, x: wo } = this, st = this.st(), takte = Math.round((bis - von) / st), B = Mikro.ende(), ref = Mikro.ref; Mikro.aus(); this.an = 'rechnet'; this.klick = false; Spieler.neu(); zeichneBald(); let q, lat = latenz(), a = 0.3; const vor = 0.3, nach = 0.3;
    if (ref && B.length) {   // mit Vorlauf: Beim Einzählen singt noch niemand, da ist das Echo allein zu hören
      const t0 = Math.max(B[0].t, von - 4), t1 = bis + 0.7, o = await Rechner.tu('echo', { x: Mikro.daten(t0, t1, 'd', B), r: Mikro.daten(t0, t1, 'r', B), sr: ac.sampleRate });
      if (o.verzug != null && o.verzug > 0.004 && o.verzug < 0.42) { const neu = klemme(o.verzug - hoerVerzug(), 0, 0.4); einst.latMess = einst.latMess != null && Math.abs(einst.latMess - neu) < 0.03 ? (einst.latMess + neu) / 2 : neu; merkEinst(); lat = latenz(); }
      if (o.verzug != null) { const i0 = Math.round((von + lat - vor - t0) * DSP.SR), y = new Float32Array(Math.round((bis - von + vor + nach) * DSP.SR)); for (let i = Math.max(0, -i0); i < y.length && i0 + i < o.y.length; i++) y[i] = o.y[i0 + i]; q = { sr: DSP.SR, l: y, r: null }; }
    }
    q ||= { sr: ac.sampleRate, l: Mikro.daten(von + lat - vor, bis + lat + nach, 'd', B), r: null }; this.an = null; if (spitze(q.l) < 0.006) { zeichneBald(); return melde('Außer der Musik war nichts zu hören. Geh näher ans Mikrofon.', 4500); }
    q.l = zuInt(q.l); const n = takte * S.art, l = neuerLoop({ art: 'ton', name: naechsterName('Aufnahme'), n, schl: gleichmaessig(a, a + bis - von, n), ph: phase(wo.b, takte) }, q); hoereLoop(l.id);
  },
};
// Aufgenommen ab Takt b des Teils: Der Loop fängt auch dort an, nicht am Anfang
const phase = (b, takte) => (b % takte) * S.art;
