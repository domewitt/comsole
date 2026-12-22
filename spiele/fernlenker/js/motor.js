// Fahrgeräusche eines Autos. Der Motor wird nicht nur lauter und höher, er arbeitet: Er dreht hoch, schaltet, zieht unter Last,
// bullert beim Gaswegnehmen und heult auf, wenn die Räder in der Luft hängen. Dazu kommen beim eigenen Auto Reifen, Untergrund,
// Fahrtwind, Drift, Schrammen und die Düse. Gegner haben nur den Motor, dafür mit Dopplereffekt beim Vorbeifahren.
import { motorSchleife } from './klaenge.js';
const klemme = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// gaenge: bis zu welchem Anteil des Höchsttempos jeder Gang reicht. surr: Anteil der echten Elektromotor-Aufnahme. koerper: feste Resonanz der Karosse
const ART = {
  buggy: { gaenge: [0.27, 0.5, 0.76, 1.16], hoehe: 1, surr: 0.55, koerper: [420, 4], laut: 1 },
  pfeil: { gaenge: [1.12], hoehe: 1.08, surr: 0.95, koerper: [1500, 4], laut: 0.86 },
  kart: { gaenge: [0.42, 0.72, 1.14], hoehe: 1.05, surr: 0.35, koerper: [900, 4], laut: 0.9 },
  schlitten: { gaenge: [0.3, 0.55, 0.8, 1.18], hoehe: 0.95, surr: 0.35, koerper: [260, 5], laut: 1.05 },
  brummer: { gaenge: [0.36, 0.68, 1.12], hoehe: 0.88, surr: 0.18, koerper: [130, 6], laut: 1.2 },
};
// Untergrund: [Stoßart, Abstand der Fugen, wie laut, Klang der Reifen in Hz, wie sehr es quietscht, wie nass]
const HART = ['fugen', 2.6, 0.8, 900, 1, 0], WEICH = [null, 1, 0, 380, 0.4, 0];
const BELAG = { platten: ['fugen', 3.2, 1, 700, 0.7, 0], kreide: ['fugen', 3.6, 0.7, 850, 0.9, 0], bretter: ['bretter', 1.7, 1, 520, 0.75, 0], latten: ['bretter', 1.3, 1, 560, 0.7, 0], buecher: ['bretter', 3.4, 0.8, 480, 0.6, 0], schneidebretter: ['bretter', 3.2, 0.8, 600, 0.9, 0], zeitschriften: ['fugen', 3, 0.5, 1300, 0.6, 0], rost: ['bretter', 0.9, 0.9, 1100, 0.9, 0], schienen: ['bretter', 1.4, 0.9, 750, 0.8, 0], bauplatte: ['fugen', 1.1, 0.8, 1000, 1, 0], puzzle: ['fugen', 3.8, 0.7, 600, 1, 0], matten: ['fugen', 4.2, 0.6, 480, 0.8, 0.2], knaecke: ['fugen', 1.5, 0.9, 1300, 0.5, 0], lineal: ['fugen', 1.2, 0.5, 1000, 1, 0], marmor: ['fugen', 5, 0.5, 1100, 1.1, 0], nass: ['fugen', 2.8, 0.6, 1300, 0.55, 1], seifen: ['fugen', 2.8, 0.5, 1200, 0.45, 0.8], eis: [null, 1, 0, 1700, 0.3, 0.35], schneespur: [null, 1, 0, 700, 0.15, 0.25], film: [null, 1, 0, 1000, 0.9, 0], pfad: [null, 1, 0, 420, 0.25, 0], mehl: [null, 1, 0, 520, 0.2, 0], klebeband: ['fugen', 6, 0.4, 460, 0.6, 0], decke: WEICH, steppdecke: ['fugen', 2.4, 0.4, 330, 0.3, 0], rinne: HART };
export const LADESTUFEN = [0.7, 1.2, 1.8];

export class Motor {
  constructor(ton, a, vorn) {
    const c = ton.ctx, G = (v, z) => { const n = c.createGain(); n.gain.value = v; n.connect(z); return n; }, F = (typ, f, q, z, db) => { const n = c.createBiquadFilter(); n.type = typ; n.frequency.value = f; n.Q.value = q; if (db) n.gain.value = db; n.connect(z); return n; };
    const quelle = (b, z, tempo = 1) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = tempo; s.connect(z); s.start(0, Math.random() * b.duration); this.quellen.push(s); return s; };
    Object.assign(this, { ton, a, vorn, quellen: [], art: ART[a.typ?.id] || ART.buggy, dreh: 0.22, last: 0, gang: 0, gas: 0, stufe: 0, luft: 0, schaltet: 0, eigen: vorn ? 1 : 0.95 + Math.random() * 0.1, zeit: c.currentTime, nah: 9, pfeif: 0 });
    const id = a.typ?.id || 'buggy'; this.p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); this.p.connect(ton.fahr); this.g = G(0, this.p); this.mg = G(0, this.g);
    const [kf, kd] = this.art.koerper; this.f = F('lowpass', 900, 0.6, F('peaking', kf, 0.9, F('peaking', 3000, 0.8, this.mg, -5), kd));
    const loop = (art) => ton.schleife('motor' + id + art, () => motorSchleife(c, id, art === 'last'));
    this.lg = G(0, this.f); this.rg = G(0.6, this.f); this.ml = quelle(loop('last'), this.lg); this.mr = quelle(loop('roll'), this.rg);
    if (ton.proben.motor) { this.sg = G(0, F('peaking', 2700, 0.8, this.mg, -8)); this.ms = quelle(ton.proben.motor, this.sg); }
    if (!vorn) return;
    const S = (n) => ton.schleife(n);
    this.wg = G(0, this.g); this.wf = F('bandpass', 700, 0.5, this.wg); quelle(ton.rauschen, this.wf);            // Fahrtwind
    this.rog = G(0, this.g); this.rof = F('bandpass', 300, 0.7, this.rog); quelle(ton.rauschen, this.rof, 0.8);     // Reifen
    this.fg = G(0, this.g); this.fs = quelle(S('fugen'), this.fg); this.bg = G(0, this.g); this.bs = quelle(S('bretter'), this.bg);
    this.kg = G(0, this.g); this.ks = quelle(S('kies'), this.kg);
    this.qg = G(0, this.g); this.qf = F('lowpass', 2500, 0.5, this.qg); this.qs = quelle(S('quietsch'), this.qf); this.scg = G(0, this.g); this.scf = F('bandpass', 1100, 0.8, this.scg); quelle(ton.rauschen, this.scf, 1.2);
    this.ng = G(0, this.g); this.ns = quelle(S('nass'), this.ng); this.sg2 = G(0, this.g); this.ss = quelle(S('schramm'), F('peaking', 900, 0.8, this.sg2, 3)); this.dg = G(0, this.g); this.df = F('lowpass', 3000, 0.6, this.dg); this.ds = quelle(S('duese'), this.df);
    this.ladeG = G(0, this.g); this.lade = [1, 1.5].map((v, k) => { const o = c.createOscillator(); o.type = k ? 'sine' : 'triangle'; o.frequency.value = 220 * v; o.connect(this.ladeG); o.start(); this.quellen.push(o); return o; });
  }
  aus(zeit = 0.05) { const t = this.ton.ctx.currentTime; this.g.gain.setTargetAtTime(0, t, zeit); for (const s of this.quellen) try { s.stop(t + zeit * 6); } catch { /* schon aus */ } this.quellen[0].onended = () => this.p.disconnect(); }
  ruhe() { this.g.gain.setTargetAtTime(0, this.ton.ctx.currentTime, 0.08); this.still = true; }

  // laut und seite kommen vom Mischpult, belag ist der Name des Untergrunds, hoerer das nächste eigene Auto
  schritt(laut, seite, belag, hoerer, n) {
    const { ton, a, art } = this, c = ton.ctx, t = c.currentTime, dt = klemme(t - this.zeit, 0, 0.1); if (dt < 0.024) return; this.zeit = t; const an = (p, v, z = 0.06) => p.setTargetAtTime(v, t, z), weich = (x, y, z) => x + (y - x) * (1 - Math.exp(-dt / z));
    const v = klemme((a.tempo || 0) / (29 * (a.klasse || 1) * (a.typ?.vmax || 1)), 0, 1.6), turbo = a.turbo > 0, luft = a.boden === false && !(a.blase > 0), gas = a.dreh > 0 || a.fertig ? 0 : turbo ? 1 : klemme(a.gas ?? ((a.laengs || 0) > -3 ? 0.8 : 0.1)), drift = a.drift || 0, zug = klemme((a.laengs || 0) / 20);
    // Getriebe: Beim Hochschalten fällt die Drehzahl, kurz ist kein Zug da
    const G = art.gaenge; if (v > G[this.gang] * 0.985 && this.gang < G.length - 1 && !luft) { this.gang++; this.schaltet = 0.09; if (this.vorn && v > 0.2) ton.spiele('schalten', a, { laut: 0.6 + gas * 0.5, pause: 0.12 }); } else if (this.gang && v < G[this.gang - 1] * 0.82) { this.gang--; if (this.vorn && gas < 0.5 && v > 0.12) ton.spiele('runter', a, { pause: 0.15 }); }
    this.schaltet = Math.max(0, this.schaltet - dt);
    let ziel = Math.max(0.22 + gas * (v < 0.04 ? 0.72 : 0.3), v / G[this.gang]); if (v < 0.04 && gas > 0.5) ziel += Math.sin(t * 46) * 0.035; // im Stand am Begrenzer
    if (luft) ziel += 0.24 * gas; ziel += drift * gas * 0.1 + (turbo ? 0.12 : 0); this.dreh = weich(this.dreh, klemme(ziel, 0.2, 1.4), ziel > this.dreh ? (v < 0.04 ? 0.13 : 0.055) : 0.085);
    // Last: volle Kraft beim Beschleunigen, auf langen Geraden nimmt sich der Motor zurück
    const last = this.schaltet > 0 ? 0.1 : turbo ? 1.15 : gas * (luft ? 0.45 : 0.56 + 0.44 * Math.max(zug, drift * 0.8, v < 0.3 ? 1 : 0)); this.last = weich(this.last, last, last > this.last ? 0.035 : 0.06);
    if (this.vorn && this.gas > 0.6 && gas < 0.25 && this.dreh > 0.6 && !(a.dreh > 0) && t - (this.knallt || 0) > 0.9) { this.knallt = t; const z = 2 + Math.floor(Math.random() * 3); for (let k = 0; k < z; k++) ton.spiele('patsch', a, { nach: 0.05 + k * (0.07 + Math.random() * 0.08), laut: (0.75 - k * 0.14) * (art.laut), hoehe: (id2hoehe[a.typ?.id] || 1) * (0.85 + Math.random() * 0.3) }); }
    this.gas = gas; this.wackel = weich(this.wackel || 0, Math.random() - 0.5, 0.05);
    let doppler = 1; if (!this.vorn && hoerer) { const dx = a.x - hoerer.x, dz = a.z - hoerer.z, d = Math.hypot(dx, dz) || 1, r = ((a.vx - hoerer.vx) * dx + (a.vz - hoerer.vz) * dz) / d; doppler = 1 / (1 + klemme(r / 190, -0.16, 0.16)); const rel = Math.hypot(a.vx - hoerer.vx, a.vz - hoerer.vz); if (d < 4.6 && this.nah >= 4.6 && rel > 8) ton.spiele('vorbei', a, { laut: klemme(rel / 26, 0.25, 1), hoehe: 0.85 + rel * 0.012, pause: 0.25 }); this.nah = d; }
    const h = art.hoehe * this.eigen * doppler * (0.4 + this.dreh * 1.2) * (1 + this.wackel * 0.018), blase = a.blase > 0, stoer = a.stoer > 0 ? (Math.sin(t * 61) + Math.sin(t * 37) > 0 ? 1 : 0.12) : 1;
    an(this.ml.playbackRate, h, 0.025); an(this.mr.playbackRate, h, 0.025); an(this.lg.gain, this.last * 0.95, 0.03); an(this.rg.gain, 0.75 - Math.min(1, this.last) * 0.55, 0.05); if (this.ms) { an(this.ms.playbackRate, art.hoehe * this.eigen * doppler * (0.5 + v * 0.85 + this.dreh * 0.25), 0.04); an(this.sg.gain, art.surr * (0.1 + Math.min(1, v) * 0.55 + this.last * 0.2), 0.08); }
    an(this.f.frequency, blase ? 380 : 480 + this.dreh * 1500 + this.last * 3400, 0.045); an(this.mg.gain, (art.laut * stoer * (0.075 + this.dreh * 0.075 + this.last * 0.13)) / n, stoer < 1 ? 0.008 : 0.05);
    if (this.p.pan) an(this.p.pan, seite, 0.1); an(this.g.gain, this.vorn ? 1 : laut * 0.62, this.still ? 0.03 : 0.1); this.still = false; if (!this.vorn) return;

    // ---- Nur beim eigenen Auto ----
    const [stoss, abstand, sl, rf, quietsch, nass] = BELAG[belag] || WEICH, boden = a.boden && !blase, neben = boden && a.aufStrasse === false, rollt = boden ? Math.min(1.2, v) : 0, N = (x) => x / n;
    an(this.wf.frequency, 420 + v * 1100, 0.1); an(this.wg.gain, N(v ** 2 * 0.11 + (luft ? 0.06 : 0)), 0.12);
    an(this.rof.frequency, rf * (0.55 + v * 0.75), 0.08); an(this.rog.gain, N(rollt ** 1.3 * 0.17 * (neben ? 0.4 : 1)), 0.05);
    const takt = klemme((a.tempo || 0) / abstand / 10, 0.25, 2.1), sv = neben ? 0 : N(Math.min(1, rollt * 1.6) * sl * 0.15); an(this.fs.playbackRate, takt, 0.05); an(this.bs.playbackRate, takt, 0.05); an(this.fg.gain, stoss === 'fugen' ? sv : 0, 0.05); an(this.bg.gain, stoss === 'bretter' ? sv * 1.15 : 0, 0.05);
    an(this.ks.playbackRate, 0.6 + v * 0.8, 0.06); an(this.kg.gain, N(neben ? Math.min(1, v * 2.4) * 0.4 : 0), 0.05);
    // Rutschen: erst scharren die Stollen, dann quietschen sie. Je schneller es quer geht, desto höher. Nass zischt es statt zu quietschen
    const quer = Math.abs(a.seitlich || 0), bremst = boden && !drift && (a.laengs || 0) < -30 && a.tempo > 9, r = boden && a.tempo > 6 ? Math.max(klemme((quer - 1.4) / 8), a.dreh > 0 ? 0.75 : 0, bremst ? 0.45 : 0, drift > 0.4 && v > 0.3 ? 0.3 : 0) : 0; this.pfeif += (Math.random() - 0.5) * 0.3 - this.pfeif * 0.12;
    an(this.qs.playbackRate, (0.72 + r * 0.42 + v * 0.12) * (1 + this.pfeif * 0.09) * (a.dreh > 0 ? 1.12 : 1), 0.045); an(this.qf.frequency, 1300 + r * 4200, 0.05); an(this.qg.gain, N(klemme((r - 0.16) * 1.4) * 0.2 * (neben ? 0 : quietsch)), r > 0.16 ? 0.05 : 0.07);
    an(this.scf.frequency, 650 + r * 1000, 0.05); an(this.scg.gain, N(r * 0.32 * (nass > 0.5 ? 0.4 : 1)), 0.045); an(this.ns.playbackRate, 0.75 + v * 0.4, 0.1); an(this.ng.gain, N(nass * (rollt * 0.09 + r * 0.34)), 0.05);
    an(this.ss.playbackRate, 0.55 + v * 0.75, 0.05); an(this.sg2.gain, N((a.schrammt || 0) * Math.min(1, v * 1.6) * 0.27), 0.03); an(this.ds.playbackRate, 0.85 + v * 0.35, 0.08); an(this.df.frequency, 1500 + klemme(a.turbo || 0) * 5500, 0.1); an(this.dg.gain, N(turbo && !a.amSeil ? 0.12 + klemme(a.turbo) * 0.16 : 0), turbo ? 0.03 : 0.14);
    // Drift lädt: ein Ton steigt mit, an jeder Stufe klingt es (wie die Farbe der Funken)
    const z = a.driftZeit || 0, st = LADESTUFEN.filter((s) => z >= s).length; if (st > this.stufe) ton.spiele('ladung' + st, a); else if (this.stufe && !z && a.driftHin && !turbo) ton.spiele('driftWeg', a, { pause: 0.4 }); this.stufe = z ? st : 0;
    const lf = 150 * 2 ** (Math.min(2.2, z) * 0.62 + st * 0.18); an(this.lade[0].frequency, lf, 0.05); an(this.lade[1].frequency, lf * 1.5 * (1 + Math.sin(t * 30) * 0.008), 0.05); an(this.ladeG.gain, N(z > 0.3 && drift > 0.4 ? (0.018 + st * 0.011) * (0.7 + 0.3 * Math.sin(t * (14 + st * 9))) : 0), 0.04);
    // Abheben und kräftig bremsen
    if (luft && !this.luft && a.vy > 5 && v > 0.3) ton.spiele('absprung', a, { pause: 0.4 }); this.luft = luft; if (bremst && !this.bremst) ton.spiele('bremsen', a, { laut: 0.6 + v * 0.5, pause: 0.35 }); this.bremst = bremst;
  }
}
const id2hoehe = { buggy: 1.1, pfeil: 1.35, kart: 1.25, schlitten: 0.95, brummer: 0.7 };
