// Tonmischpult des Spiels (Web Audio). Woraus die Klänge bestehen, steht in klaenge.js, die Musik in musik.js.
// Hier: abspielen mit Ort (links/rechts im Bild, leiser in der Ferne), Zimmerhall, Motoren und Reifen aller Autos.
// Die Elektromotoren kommen von echten Aufnahmen unter ton/ (siehe ton/QUELLEN.md), die Tonhöhe folgt dem Tempo.
// Fehlt eine Aufnahme, surrt ein nachgebauter Motor. Die CoMsole schaltet Web Audio bei Pause und „stumm“ selbst ab.
import { KLAENGE, rendern, rauschSchleife, hall, T, L } from './klaenge.js';
import { Musik } from './musik.js';

const PROBEN = { motor: 'ton/motor.opus', motorHoch: 'ton/motor-hoch.opus' };
const FASSUNGEN = 3; // so viele leicht verschiedene Fassungen hat jedes Geräusch
// Wie das Zimmer klingt: Dauer des Halls, wie hell er ist, wie viel davon zu hören ist
const RAUM = { garten: [0.5, 0.35, 0.16], wohnzimmer: [0.55, 0.3, 0.4], kueche: [0.8, 0.6, 0.55], spielzimmer: [0.5, 0.4, 0.42], bad: [1.5, 0.75, 0.8] };
const MOTOR = { buggy: 1, pfeil: 1.12, kart: 1.26, schlitten: 1.05, brummer: 0.72 };

export class Ton {
  constructor(ctx = null) {
    this.ctx = null; this.vorgabe = ctx; this.motoren = new Map(); this.hoerer = []; this.proben = {}; this.puffer = new Map(); this.zuletzt = new Map(); this.stimmen = 0;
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
    this.rauschen = rauschSchleife(c); this.musiker = new Musik(c, this.duck, this.hallEin); this.musiker.vornZiel = this.spiel; this.raum(this.thema, true); this.lautRegeln(0.01);
  }
  async probenLaden() {
    await Promise.all(Object.entries(PROBEN).map(async ([name, datei]) => { try { const r = await fetch(datei); if (r.ok) this.proben[name] = await this.ctx.decodeAudioData(await r.arrayBuffer()); } catch { /* dann eben nachgebaut */ } }));
    this.probenDa = true;
  }
  // Die Klänge entstehen nach und nach in kleinen Portionen, damit das Bild dabei nicht stockt
  vorbereiten() {
    const l = ['klick', 'ok', 'zu', ...Object.keys(KLAENGE)].filter((n, k, a) => a.indexOf(n) === k); let i = 0;
    const weiter = () => { const t = performance.now(); while (i < l.length * FASSUNGEN && performance.now() - t < 5) { this.klang(l[i % l.length], Math.floor(i / l.length)); i++; } if (i < l.length * FASSUNGEN) setTimeout(weiter, 40); };
    setTimeout(weiter, 60);
  }
  klang(name, nr) { const k = name + nr; let b = this.puffer.get(k); if (!b) this.puffer.set(k, (b = rendern(this.ctx, KLAENGE[name][2](), 1 + (nr - 1) * 0.028))); return b; }

  // ---- Mischung ----
  laut(musik, spiel) { this.musikLaut = musik; this.spielLaut = spiel; this.lautRegeln(0.08); }
  lautRegeln(zeit) { if (!this.ctx) return; const t = this.ctx.currentTime, k = (v) => v ** 1.5; this.musikBus.gain.setTargetAtTime(this.musikAn ? k(this.musikLaut) * 0.75 : 0, t, zeit); this.spiel.gain.setTargetAtTime(k(this.spielLaut) * 1.25, t, zeit); this.hallAus.gain.setTargetAtTime((RAUM[this.thema] || RAUM.wohnzimmer)[2] * Math.max(0.15, k(this.spielLaut)), t, zeit); }
  raum(thema, sofort = false) { if (!RAUM[thema] || (thema === this.thema && !sofort)) return; this.thema = thema; if (!this.ctx) return; const [d, h] = RAUM[thema]; this.hallNode.buffer = hall(this.ctx, d, h); this.musiker.raum(thema); this.lautRegeln(0.2); }
  // Was gerade los ist, bestimmt die Musik: 'menue', 'rennen', 'finale' (letzte Runde), 'pause'
  lage(l) { this.musiker?.lage(l); }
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

  // ---- Fahrgeräusch: Motor (Aufnahme) und Reifen, eigene Autos vorn, die Gegner leise von ihrer Seite ----
  motor(a, an) {
    if (!this.bereit || !this.probenDa) return; const c = this.ctx, t = c.currentTime; let m = this.motoren.get(a.id); const [v, seite] = a.mein ? [1, this.hoerer.length > 1 ? this.ort(a)[1] : 0] : this.ort(a);
    if (!an || v < 0.06) { if (m) m.g.gain.setTargetAtTime(0, t, 0.08); return; }
    if (!m) { m = this.motorBauen(a); this.motoren.set(a.id, m); }
    const tempo = Math.max(0, Math.min(1.35, (a.tempo || 0) / 34)), zug = Math.max(0, Math.min(1, (a.laengs || 0) / 22)), last = Math.min(1.3, zug + (a.turbo > 0 ? 0.8 : 0)), s = m.s; s.last += (last - s.last) * 0.14; s.wackel += (Math.random() - 0.5 - s.wackel * 0.2) * 0.2;
    const hoehe = (MOTOR[a.typ?.id] || 1) * s.eigen * (0.5 + tempo * 0.82 + s.last * 0.13 + (a.boden === false ? 0.2 : 0) - (a.drift || 0) * 0.05 + s.wackel * 0.012), n = Math.max(1, this.hoerer.length * 0.75), mix = Math.max(0, Math.min(1, (tempo - 0.35) / 0.6));
    m.a.playbackRate.setTargetAtTime(hoehe, t, 0.06); m.b.playbackRate.setTargetAtTime(hoehe * 0.8, t, 0.06); m.ag.gain.setTargetAtTime(1 - mix * 0.85, t, 0.1); m.bg.gain.setTargetAtTime(mix * 0.9, t, 0.1);
    // Beim Gasgeben hell und kräftig, beim Dahinrollen zurückhaltend: So nervt das Surren nicht auf langen Geraden
    m.f.frequency.setTargetAtTime(700 + tempo * 1500 + s.last * 2100, t, 0.09); m.mg.gain.setTargetAtTime((0.05 + Math.min(1, tempo * 1.4) * 0.09 + s.last * 0.1) / n, t, 0.09);
    if (m.rg) { m.rf.frequency.setTargetAtTime(160 + tempo * 620, t, 0.1); m.rg.gain.setTargetAtTime(a.boden ? (Math.min(1, tempo * 1.2) ** 1.4 * 0.2) / n : 0, t, 0.05); }
    if (m.p.pan) m.p.pan.setTargetAtTime(seite, t, 0.12); m.g.gain.setTargetAtTime(a.mein ? 1 : v * 0.42, t, 0.12);
  }
  motorBauen(a) {
    const c = this.ctx, G = (v, z) => { const n = c.createGain(); n.gain.value = v; n.connect(z); return n; }, m = { s: { last: 0, wackel: 0, eigen: a.mein ? 1 : 0.94 + Math.random() * 0.12 } };
    if (!this.proben.motor) this.proben.motor = this.proben.motorHoch = this.nachbau(); if (!this.proben.motorHoch) this.proben.motorHoch = this.proben.motor;
    m.p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); m.p.connect(this.fahr); m.g = G(0, m.p); m.mg = G(0, m.g);
    const mitte = c.createBiquadFilter(); mitte.type = 'peaking'; mitte.frequency.value = 2700; mitte.Q.value = 0.8; mitte.gain.value = -7; mitte.connect(m.mg); // nimmt das Schrille heraus
    m.f = c.createBiquadFilter(); m.f.type = 'lowpass'; m.f.Q.value = 0.4; m.f.connect(mitte); m.ag = G(1, m.f); m.bg = G(0, m.f);
    const quelle = (b, z) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(z); s.start(0, Math.random() * b.duration); return s; };
    m.a = quelle(this.proben.motor, m.ag); m.b = quelle(this.proben.motorHoch, m.bg); m.alle = [m.a, m.b];
    if (a.mein) { m.rg = G(0, m.g); m.rf = c.createBiquadFilter(); m.rf.type = 'bandpass'; m.rf.Q.value = 0.6; m.rf.connect(m.rg); m.alle.push(quelle(this.rauschen, m.rf));
      // Rutschende Reifen: breites Scharren, darüber zwei wandernde Töne, die erst bei starkem Rutschen kommen
      m.qg = G(0, m.g); m.qf = c.createBiquadFilter(); m.qf.type = 'bandpass'; m.qf.Q.value = 0.9; m.qf.connect(m.qg); const q = quelle(this.rauschen, m.qf); m.alle.push(q); m.pf = [0, 1].map(() => { const f = c.createBiquadFilter(), g = G(0, m.g); f.type = 'bandpass'; f.Q.value = 22; f.connect(g); q.connect(f); return { f, g }; }); m.pfeif = 0; }
    return m;
  }
  quietschen(a, staerke) {
    const m = this.motoren.get(a.id); if (!m?.qg || !this.bereit) return; const t = this.ctx.currentTime, n = Math.max(1, this.hoerer.length * 0.75), s = Math.max(0, staerke - 0.22) / 0.78; m.pfeif += (Math.random() - 0.5) * 0.24 - m.pfeif * 0.1;
    m.qf.frequency.setTargetAtTime(760 + s * 900, t, 0.06); m.qg.gain.setTargetAtTime((s * 0.34) / n, t, s > 0 ? 0.05 : 0.09);
    m.pf.forEach((p, k) => { p.f.frequency.setTargetAtTime((k ? 1130 : 830) * (1 + m.pfeif * 0.12 + s * 0.08), t, 0.05); p.g.gain.setTargetAtTime((Math.max(0, s - 0.35) * (k ? 0.35 : 0.6)) / n, t, 0.07); });
  }
  nachbau() { return rendern(this.ctx, [T(210, 210, 2, 0.8, { halten: 1.98, ober: [1, 0.5, 0.35, 0.3, 0.16, 0.1] }), L(1800, 1800, 2, 0.15, { typ: 'band', halten: 1.98 })]); }
  motorenAus() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const m of this.motoren.values()) { try { m.g.gain.setTargetAtTime(0, t, 0.05); for (const s of m.alle) s.stop(t + 0.3); m.alle[0].onended = () => m.p.disconnect(); } catch { /* schon aus */ } } this.motoren.clear(); }

  // ---- Geräusche ----
  schuss(mech, a, aus) { const e = { ente: 'ente', banane: 'platsch', seife: 'platsch', seifenblase: 'blase' }[aus]; this.spiele(e || (aus !== 'schock' && KLAENGE[aus] ? aus : 'wurf'), a); }
  schub(a, aus, stark) { this.spiele(stark ? 'turboStark' : 'turbo', a); if (['schlauch', 'batterie', 'espresso', 'aufzieher', 'brause'].includes(aus)) this.spiele(aus, a); this.ducken(0.75, 0.35); }
  schock(aus, a) { this.spiele(['giesskanne', 'lautsprecher', 'mixer', 'walkie'].includes(aus) ? aus : 'schock', a); this.ducken(0.6, 0.5); }
  driftTurbo(a) { this.spiele('driftTurbo', a); } turbo(a) { this.spiele('turbo', a); }
  kiste(a) { this.spiele('kiste', a); } schild(a) { this.spiele('schild', a); } halten(a) { this.spiele('halten', a); } nichts(a) { this.spiele('nichts', a, { pause: 0.25 }); }
  pfanne(a, getroffen) { this.spiele('schwung', a); if (getroffen) this.spiele('pfanne', a, { nach: 0.12 }); }
  spulen(a) { this.spiele('spulen', a); } seil(a) { this.spiele('seil', a); } reisst(a) { this.spiele('reisst', a); } abgewehrt(a) { this.spiele('abgewehrt', a); } zurueckgeworfen(a) { this.spiele('zurueck', a); }
  blase(a) { this.spiele('blase', a); } plop(a) { this.spiele('plop', a); } quietsch(a) { this.spiele('ente', a); } dumpf(o) { this.spiele('dumpf', o); } klirr(o) { this.spiele('klirr', o); } sprengen(o) { this.spiele('sprengen', o, { pause: 0.09 }); } gestoert(o) { this.spiele('gestoert', o); } platsch(o) { this.spiele('platsch', o); } dreher(o) { this.spiele('dreher', o); } landung(o) { this.spiele('landung', o, { pause: 0.12 }); } weg(a) { this.spiele('weg', a); }
  prall(o, aus) { this.spiele(aus === 'flummi' ? 'prallFlummi' : ['schneckenhaus', 'kochloeffel'].includes(aus) ? 'prallHolz' : 'prall', o, { hoehe: aus === 'wolle' ? 0.75 : 1 }); }
  // Anstoßen: ein Streifer klackert nur leise, ein harter Treffer rumst
  bande(staerke, o) { const s = Math.min(1, staerke / 22); if (s < 0.05) return; if (s > 0.55) this.spiele('stossHart', o, { laut: 0.55 + s * 0.45, pause: 0.16 }); else this.spiele('stoss', o, { laut: 0.3 + s * 1.2, hoehe: 1.15 - s * 0.3, pause: 0.11 }); }
  knall(staerke = 1, o) { this.spiele('knall', o, { laut: 0.55 + staerke * 0.45, hoehe: 1.12 - staerke * 0.12 }); this.ducken(0.35, 0.5); }
  // Es kommt etwas angeflogen: Das Klopfen wird höher, je näher es ist. Der Spitzenjäger klopft doppelt
  warnung(a, sek, spitze) { const n = Math.max(0, 1 - sek / 3); this.spiele('warnung', a, { laut: 0.7 + n * 0.6, hoehe: 1 + n * 0.5 }); if (spitze) this.spiele('warnung', a, { laut: 0.6 + n * 0.5, hoehe: 0.75 + n * 0.37, nach: 0.08 }); }
  zaehlen(letzter) { this.spiele(letzter ? 'los' : 'zaehlen'); } runde(letzte) { this.spiele(letzte ? 'letzte' : 'runde'); } ziel() { this.spiele('ziel'); this.ducken(0.4, 1.1); }
  klick() { this.spiele('klick'); } ok() { this.spiele('ok'); } zurueck() { this.spiele('zu'); }
  sieg() { this.ducken(0.1, 4.5); this.musiker?.fanfare(); if (this.bereit) for (let i = 0; i < 90; i++) this.spiele('klatscher', null, { nach: 2.1 + Math.random() * 2.8, laut: 0.5 + Math.random() * 0.7, hoehe: 0.8 + Math.random() * 0.5 }); }
  ducken(auf, dauer) { if (!this.bereit) return; const t = this.ctx.currentTime, g = this.duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(auf, t, 0.02); g.setTargetAtTime(1, t + dauer, 0.25); }
  musik(an) { this.musikAn = an; if (!this.ctx) return; if (an) this.musiker.los(); else this.musiker.halt(); this.lautRegeln(0.15); }
}
