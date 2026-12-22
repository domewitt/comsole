// Tonmischpult des Spiels (Web Audio). Woraus die Klänge bestehen, steht in klaenge.js, Motor und Reifen in motor.js, die Musik in musik.js.
// Hier: abspielen mit Ort (links/rechts im Bild, leiser in der Ferne), Zimmerhall, Autos, fliegende Gegenstände.
// Die CoMsole schaltet Web Audio bei Pause und „stumm“ selbst ab.
import { KLAENGE, SCHLEIFEN, MOTOREN, motorSchleife, rendern, rauschSchleife, hall } from './klaenge.js';
import { Musik } from './musik.js';
import { Motor } from './motor.js';

const PROBEN = { motor: 'ton/motor.opus' }; // echter Elektromotor (ton/QUELLEN.md), surrt im Motorklang mit. Fehlt er, geht es ohne
const FASSUNGEN = 3; // so viele leicht verschiedene Fassungen hat jedes Geräusch
// Wie das Zimmer klingt: Dauer des Halls, wie hell er ist, wie viel davon zu hören ist
const RAUM = { garten: [0.5, 0.35, 0.16], wohnzimmer: [0.55, 0.3, 0.4], kueche: [0.8, 0.6, 0.55], spielzimmer: [0.5, 0.4, 0.42], bad: [1.5, 0.75, 0.8] };
// Woran man in jedem Zimmer stößt
const BANDE = { garten: 'bandeHolz', wohnzimmer: 'bandeBuch', kueche: 'bandeBlech', spielzimmer: 'bandePlastik', bad: 'bandeWeich' };
// Was unterwegs zu hören ist: [Schleife, Lautstärke, Tempo]. So hört man Geschosse kommen
const FLUG = { hummel: ['brumm', 0.5, 1], dartpfeil: ['sirr', 0.42, 1], korken: ['sprudel', 0.45, 1.2], spielrakete: ['zisch', 0.7, 1], ente: ['weichroll', 0.4, 1.5], schneckenhaus: ['roll', 0.5, 1.2], wolle: ['weichroll', 0.5, 1.2], apfel: ['roll', 0.5, 0.8], flummi: ['boing', 0.6, 1], badekugel: ['sprudel', 0.5, 0.9],
  maulwurf: ['grab', 0.75, 1.1], katze: ['galopp', 0.75, 1], kochloeffel: ['klapper', 0.6, 1], flieger: ['segel', 0.65, 1.2], zahnbuerste: ['surr', 0.6, 1], seifenblase: ['wabern', 0.45, 1], sprenger: ['sprenger', 0.5, 1], murmelsack: ['murmeln', 0.5, 1] };
const LIEGT = ['zwerg', 'zwecke', 'baustein'];

export class Ton {
  constructor(ctx = null) {
    this.ctx = null; this.vorgabe = ctx; this.motoren = new Map(); this.hoerer = []; this.proben = {}; this.puffer = new Map(); this.schleifen = new Map(); this.flug = new Map(); this.zuletzt = new Map(); this.stimmen = 0;
    this.musikAn = true; this.musikLaut = 0.6; this.spielLaut = 0.8; this.thema = 'wohnzimmer'; this.rechts = { x: 1, z: 0 }; this.weite = 45;
  }
  get bereit() { return !!this.ctx && (this.ctx.state === 'running' || !!this.vorgabe); }
  get musikLaeuft() { return !!this.musiker?.laeuft; }

  starten() {
    if (!this.ctx) {
      try { this.ctx = this.vorgabe || new (window.AudioContext || window.webkitAudioContext)(); this.aufbauen(); } catch (e) { console.warn('Ton', e); this.ctx = null; return; }
      this.probenLaden(); this.vorbereiten();
    }
    if (this.ctx.state === 'suspended' && !this.vorgabe) this.ctx.resume().catch(() => {});
  }
  aufbauen() {
    const c = this.ctx, g = (v, ziel) => { const n = c.createGain(); n.gain.value = v; n.connect(ziel); return n; };
    // Begrenzer ganz am Ende: fängt Spitzen ab, pumpt aber nicht
    const ende = c.createDynamicsCompressor(); ende.threshold.value = -7; ende.knee.value = 5; ende.ratio.value = 12; ende.attack.value = 0.002; ende.release.value = 0.12; ende.connect(c.destination);
    this.haupt = g(1.4, ende); this.spiel = g(1, this.haupt); this.fahr = g(1, this.spiel); this.musikBus = g(0, this.haupt); this.duck = g(1, this.musikBus);
    this.hallNode = c.createConvolver(); this.hallNode.normalize = true; this.hallAus = g(0.4, this.haupt); this.hallNode.connect(this.hallAus); this.hallEin = g(1, this.hallNode);
    this.rauschen = rauschSchleife(c); this.musiker = new Musik(c, this.duck); this.musiker.vornZiel = this.spiel; this.raum(this.thema, true); this.lautRegeln(0.01);
  }
  async probenLaden() {
    await Promise.all(Object.entries(PROBEN).map(async ([name, datei]) => { try { const r = await fetch(datei); if (r.ok) this.proben[name] = await this.ctx.decodeAudioData(await r.arrayBuffer()); } catch { /* dann eben nachgebaut */ } }));
    this.probenDa = true;
  }
  // Die Klänge entstehen nach und nach in kleinen Portionen, damit das Bild dabei nicht stockt
  vorbereiten() {
    const l = ['klick', 'ok', 'zu', ...Object.keys(KLAENGE)].filter((n, k, a) => a.indexOf(n) === k); let i = 0;
    const weiter = () => { const t = performance.now(); while (i < l.length * FASSUNGEN && performance.now() - t < 5) { this.klang(l[i % l.length], Math.floor(i / l.length)); i++; } if (i < l.length * FASSUNGEN) setTimeout(weiter, 40); else if (rest.length) { rest.shift()(); setTimeout(weiter, 40); } };
    const rest = [...Object.keys(MOTOREN).flatMap((m) => ['last', 'roll'].map((a) => () => this.schleife('motor' + m + a, () => motorSchleife(this.ctx, m, a === 'last')))), ...Object.keys(SCHLEIFEN).map((n) => () => this.schleife(n))];
    setTimeout(weiter, 60);
  }
  klang(name, nr) { const k = name + nr; let b = this.puffer.get(k); if (!b) this.puffer.set(k, (b = rendern(this.ctx, KLAENGE[name][2](), 1 + (nr - 1) * 0.028, KLAENGE[name][3]))); return b; }
  schleife(name, bau = () => SCHLEIFEN[name](this.ctx)) { let b = this.schleifen.get(name); if (!b) this.schleifen.set(name, (b = bau())); return b; }

  // ---- Mischung ----
  laut(musik, spiel) { this.musikLaut = musik; this.spielLaut = spiel; this.lautRegeln(0.08); }
  lautRegeln(zeit) { if (!this.ctx) return; const t = this.ctx.currentTime, k = (v) => v ** 1.5; this.musikBus.gain.setTargetAtTime(this.musikAn ? k(this.musikLaut) * 1.25 : 0, t, zeit); this.spiel.gain.setTargetAtTime(k(this.spielLaut) * 1.25, t, zeit); this.hallAus.gain.setTargetAtTime((RAUM[this.thema] || RAUM.wohnzimmer)[2] * Math.max(0.15, k(this.spielLaut)), t, zeit); }
  raum(thema, sofort = false) { if (!RAUM[thema] || (thema === this.thema && !sofort)) return; this.thema = thema; if (!this.ctx) return; const [d, h] = RAUM[thema]; this.hallNode.buffer = hall(this.ctx, d, h); this.lautRegeln(0.2); }
  // Was gerade los ist, bestimmt die Musik (siehe musik.js). zimmer: Menü eines anderen Zimmers, z. B. in der Bestenliste
  lage(l, zimmer = this.thema) { if (!this.musiker) return; this.musiker.raum(zimmer); this.musiker.lage(l); }
  // Wohin „rechts im Bild“ zeigt: daraus wird links/rechts im Kopfhörer
  blick(kamera) { const e = kamera.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1; this.rechts.x = e[0] / l; this.rechts.z = e[2] / l; this.mitte = kamera.position; }

  ort(o) { // Lautstärke und Seite, bezogen auf das nächste eigene Auto
    if (!o || !this.hoerer.length) return [1, 0];
    let d = 1e9, b = null; for (const h of this.hoerer) { const e = Math.hypot(h.x - o.x, h.z - o.z); if (e < d) { d = e; b = h; } }
    const s = ((o.x - b.x) * this.rechts.x + (o.z - b.z) * this.rechts.z) / this.weite; return [Math.max(0, 1 / (1 + (d / 20) ** 2) - 0.045), Math.max(-0.85, Math.min(0.85, s * 1.2))];
  }
  spiele(name, ort = null, { laut = 1, hoehe = 1, nach = 0, pause = 0.045 } = {}) {
    if (!this.bereit || !KLAENGE[name] || (ort && this.still)) return; const c = this.ctx, t = c.currentTime;
    if (nach === 0) { if (t - (this.zuletzt.get(name) ?? -9) < pause) return; this.zuletzt.set(name, t); }
    const [v, seite] = this.ort(ort), [grund, h] = KLAENGE[name], g0 = grund * laut * v; if (g0 < 0.012 || this.stimmen > 40) return;
    const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), hs = c.createGain();
    s.buffer = this.klang(name, Math.floor(Math.random() * FASSUNGEN)); s.playbackRate.value = hoehe * (0.98 + Math.random() * 0.04); g.gain.value = g0 * 0.62; if (p.pan) p.pan.value = seite; hs.gain.value = h * (1 + (1 - v) * 0.8);
    s.connect(g); g.connect(p); p.connect(this.spiel); g.connect(hs); hs.connect(this.hallEin); s.start(t + nach); this.stimmen++; s.onended = () => { this.stimmen--; p.disconnect(); hs.disconnect(); g.disconnect(); };
  }

  naechster(o) { let d = 1e9, b = null; for (const h of this.hoerer) { const e = Math.hypot(h.x - o.x, h.z - o.z); if (e < d) { d = e; b = h; } } return b; }
  // ---- Fahrgeräusch (motor.js): eigene Autos vorn, die Gegner von ihrer Seite ----
  motor(a, an, belag) {
    if (!this.bereit || !this.probenDa) return; let m = this.motoren.get(a.id); const vorn = !!a.mein, [v, seite] = vorn ? [1, this.hoerer.length > 1 ? this.ort(a)[1] : 0] : this.ort(a);
    if (!an || v < 0.05) { if (m && !m.still) m.ruhe(); return; }
    if (!m) { m = new Motor(this, a, vorn); this.motoren.set(a.id, m); }
    m.schritt(v, seite, belag, vorn ? null : this.naechster(a), Math.max(1, this.hoerer.length * 0.75));
  }
  motorenAus() { if (!this.ctx) return; for (const m of this.motoren.values()) m.aus(); this.motoren.clear(); this.geschosse([]); }
  // ---- Fliegende, rollende und sprühende Gegenstände: jeder hat seinen Laut und wird beim Näherkommen höher ----
  geschosse(liste) {
    if (!this.bereit) return; const c = this.ctx, t = c.currentTime, da = new Set();
    for (const g of this.still ? [] : liste) {
      const F = FLUG[g.aus]; if (!F || g.mech === 'falle') continue; let f = this.flug.get(g.id); const [v, seite] = this.ort(g); if (!f && (v < 0.05 || this.flug.size >= 7)) continue; da.add(g.id);
      if (!f) { const s = c.createBufferSource(), n = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); s.buffer = this.schleife(F[0]); s.loop = true; n.gain.value = 0; s.connect(n); n.connect(p); p.connect(this.spiel); s.start(0, Math.random() * s.buffer.duration); this.flug.set(g.id, (f = { s, n, p, t, d: null, dop: 1 })); }
      const h = this.naechster(g), dt = t - f.t; if (dt > 0.03 && h) { const d = Math.hypot(g.x - h.x, g.z - h.z); if (f.d !== null) f.dop += (1 / (1 + Math.max(-0.22, Math.min(0.22, (d - f.d) / dt / 170))) - f.dop) * 0.4; f.d = d; f.t = t; }
      f.s.playbackRate.setTargetAtTime(F[2] * f.dop, t, 0.05); f.n.gain.setTargetAtTime(F[1] * v * 0.62, t, 0.05); if (f.p.pan) f.p.pan.setTargetAtTime(seite, t, 0.06);
      if (g.aus === 'ente' && !(f.quak > t)) { f.quak = t + 0.55 + Math.random() * 0.3; this.spiele('ente', g, { laut: 0.55, hoehe: 1.15 + Math.random() * 0.2 }); }
    }
    for (const [id, f] of this.flug) if (!da.has(id)) { this.flug.delete(id); f.n.gain.setTargetAtTime(0, t, 0.03); f.s.stop(t + 0.2); f.s.onended = () => f.p.disconnect(); }
  }

  // ---- Geräusche ----
  schuss(mech, a, aus) { const e = { banane: 'platsch', seife: 'platsch', seifenblase: 'blase' }[aus]; if (!LIEGT.includes(aus)) this.spiele('wurf', a, { laut: 0.6, pause: 0.02 }); this.spiele(e || (KLAENGE[aus] ? aus : 'wurf'), a); if (a?.mein && ['lenk', 'spitze'].includes(mech)) this.ducken(0.7, 0.3); }
  schub(a, aus, stark) { this.spiele(stark ? 'turboStark' : 'turbo', a); if (['schlauch', 'batterie', 'espresso', 'aufzieher', 'brause'].includes(aus)) this.spiele(aus, a); if (a?.mein) this.ducken(0.65, 0.35); }
  schock(aus, a) { this.spiele(['giesskanne', 'lautsprecher', 'mixer', 'walkie'].includes(aus) ? aus : 'schock', a); this.spiele('welle', a, { nach: 0.08 }); this.ducken(0.5, 0.6); }
  // Ein Auto ist getroffen: der Schlag, das Ding selbst und das Schleudern
  getroffen(a, aus, mech) {
    const schwer = mech === 'lenk' || mech === 'spitze'; if (mech === 'blase') { this.spiele('blase', a); return; }
    if (mech === 'spitze') this.spiele('spitzenTreffer', a); else if (aus !== 'banane' && aus !== 'seife') this.spiele('treffer', a, { laut: schwer ? 1 : mech === 'murmeln' ? 0.45 : 0.75, hoehe: schwer ? 0.92 : 1.08 });
    if (mech === 'falle' && KLAENGE[aus]) this.spiele(aus, a); this.spiele('dreher', a, { nach: 0.06, hoehe: mech === 'spitze' ? 0.85 : 1 }); if (a.mein) this.ducken(0.3, 0.7, 0.45);
  }
  volltreffer() { this.spiele('volltreffer', null, { nach: 0.12 }); }
  driftTurbo(a) { this.spiele('driftTurbo', a); } turbo(a) { this.spiele('turbo', a); }
  kiste(a) { this.spiele('kiste', a); } schild(a) { this.spiele('schild', a); } halten(a) { this.spiele('halten', a); } nichts(a) { this.spiele('nichts', a, { pause: 0.25 }); }
  pfanne(a, getroffen) { this.spiele('schwung', a); if (getroffen) { this.spiele('pfanne', a, { nach: 0.12 }); this.ducken(0.4, 0.6); } }
  spulen(a) { this.spiele('spulen', a); } seil(a) { this.spiele('seil', a); } reisst(a) { this.spiele('reisst', a); } abgewehrt(a) { this.spiele('abgewehrt', a); } zurueckgeworfen(a) { this.spiele('zurueck', a); }
  blase(a) { this.spiele('blase', a); } plop(a) { this.spiele('plop', a); } quietsch(a) { this.spiele('ente', a); this.spiele('platsch', a, { laut: 0.7 }); } dumpf(o) { this.spiele('dumpf', o); } klirr(o) { this.spiele('klirr', o); } gestoert(o) { this.spiele('gestoert', o); } platsch(o) { this.spiele('platsch', o); } landung(o, wucht = 16) { this.spiele('landung', o, { laut: Math.min(1.2, 0.45 + wucht / 30), hoehe: 1.15 - Math.min(0.3, wucht / 90), pause: 0.12 }); } weg(a) { this.spiele('weg', a); }
  prall(o, aus) { this.spiele(aus === 'flummi' ? 'prallFlummi' : ['schneckenhaus', 'kochloeffel'].includes(aus) ? 'prallHolz' : 'prall', o, { hoehe: aus === 'wolle' ? 0.75 : 1 }); }
  // Anstoßen: ein Streifer klackert nur leise, ein harter Treffer rumst. Jedes Zimmer hat andere Banden
  bande(staerke, o) {
    const s = Math.min(1, staerke / 22); if (s < 0.05) return; this.spiele(BANDE[this.thema], o, { laut: 0.35 + s * 0.9, hoehe: 1.12 - s * 0.25, pause: 0.11 });
    if (s > 0.5) { this.spiele('stossHart', o, { laut: 0.5 + s * 0.5, pause: 0.16 }); this.ducken(0.6, 0.2); } else this.spiele('stoss', o, { laut: 0.2 + s * 0.8, hoehe: 1.15 - s * 0.3, pause: 0.11 });
  }
  // Auto gegen Auto: Je schwerer die beiden, desto tiefer. Wer hart gerammt wird, hupt manchmal
  rammen(staerke, a, b) {
    const s = Math.min(1, staerke / 24), schwer = ((a.typ?.masse || 1) + (b.typ?.masse || 1)) / 2, hoehe = Math.max(0.72, Math.min(1.25, 1.22 - schwer * 0.24)) * (1.06 - s * 0.12), o = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; if (s < 0.12) return;
    if (s > 0.6) { this.spiele('rammenHart', o, { laut: 0.65 + s * 0.4, hoehe, pause: 0.2 }); this.ducken(0.4, 0.4, 0.6); } else this.spiele('rammen', o, { laut: 0.4 + s * 0.9, hoehe, pause: 0.12 });
    const gegner = a.mein ? b : a; if (s > 0.35 && !gegner.mein && Math.random() < 0.35) this.spiele('hupe', gegner, { nach: 0.22, hoehe: 1.5 - (gegner.typ?.masse || 1) * 0.4, laut: 0.8 });
  }
  knall(staerke = 1, o) { this.spiele('knall', o, { laut: 0.55 + staerke * 0.45, hoehe: 1.12 - staerke * 0.12 }); this.ducken(0.35, 0.5, 0.65); }
  // Es kommt etwas angeflogen: Das Klopfen wird höher, je näher es ist. Der Spitzenjäger klopft doppelt
  warnung(a, sek, spitze) { const n = Math.max(0, 1 - sek / 3); this.spiele('warnung', a, { laut: 0.7 + n * 0.6, hoehe: 1 + n * 0.5 }); if (spitze) this.spiele('warnung', a, { laut: 0.6 + n * 0.5, hoehe: 0.75 + n * 0.37, nach: 0.08 }); }
  zaehlen(letzter) { this.spiele(letzter ? 'los' : 'zaehlen'); } runde(letzte) { this.spiele(letzte ? 'letzte' : 'runde'); } ziel() { this.spiele('ziel'); this.ducken(0.35, 1.3, 0.5); }
  klick() { this.spiele('klick'); } ok() { this.spiele('ok'); } zurueck() { this.spiele('zu'); }
  sieg() { this.ducken(0.06, 8); this.musiker?.fanfare(); }
  // Platz schaffen: Musik (und bei großen Schlägen auch die Motoren) treten kurz zurück
  ducken(auf, dauer, fahren = 1) { if (!this.bereit) return; const t = this.ctx.currentTime; for (const [g, v] of [[this.duck.gain, auf], [this.fahr.gain, fahren]]) { if (v === 1) continue; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, 0.02); g.setTargetAtTime(1, t + dauer, 0.25); } }
  musik(an) { this.musikAn = an; if (!this.ctx) return; if (an) this.musiker.los(); else this.musiker.halt(); this.lautRegeln(0.15); }
}
