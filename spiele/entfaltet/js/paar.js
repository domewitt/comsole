// Zu zweit: zwei Papiermännchen in derselben Welt. Jeder lernt eigene Falten, und jeder kann den anderen benutzen:
// auf ihm stehen, sich tragen, ziehen oder hochwerfen lassen. Manche Gestalten entstehen nur aus zwei Blättern.
import { Koerper } from './koerper.js';
import { geht } from './falten.js';
import { Band, LANG, NAH } from './band.js';
// Wer schon so gefaltet ist + womit der andere dazukommt = gemeinsame Gestalt
export const GEMEINSAM = { flieger: { sicke: 'grosskranich' } };
// Das Band braucht Hände: Nur wer Mensch ist, auch klein oder mit der weißen Seite, kann es halten
const HAENDE = /^(mensch|klein|weiss)$/;
const RUHE = { x: 0, sprung: false, sprungNeu: false };
export class Paar {
  constructor(strecke) {
    const a = new Koerper(strecke), b = new Koerper(strecke, a.dinge); this.strecke = strecke; this.leute = [a, b]; this.dinge = a.dinge; a.freund = b; b.freund = a; b.farbe = 'gelb'; b.fliesen = a.fliesen; a.dinge.leute = this.leute; this.rast = 0; this.vorn = this.band = null; this.zurueck(); }
  // Beide zurück an den letzten Halt. Gewertet wird er erst, wenn ihn beide erreicht haben
  zurueck() { const [x, y] = this.strecke.RAST[this.rast]; this.vorn = this.band = null; this.leute.forEach((k, i) => { k.setze(x + (i ? -.45 : .35), y); k.rast = this.rast; k.auf = null; }); }
  // Wer abstürzt, faltet sich am letzten Halt wieder auf. Der andere darf bleiben, wo er ist
  heim(i) { const beide = !!this.vorn, [x, y] = this.strecke.RAST[this.rast]; this.vorn = this.band = null; this.leute.forEach((k, j) => { if (beide || j === i) { k.heim(x + (j ? -.45 : .35), y); if (k.freund.zunge?.freund) k.freund.zunge = null; } }); }
  // Was jeder bis hierher gelernt hat. Rot und Gelb lernen Verschiedenes
  kann(i, gelernt) { return this.strecke.folge.slice(0, gelernt).map(q => Array.isArray(q) ? q[i] : q).filter(Boolean); }
  get abstand() { const [a, b] = this.leute; return Math.hypot(a.x - b.x, a.y - b.y); }
  get haende() { return this.leute.every(k => HAENDE.test(k.g)); }
  // Was die Band-Taste gerade tut
  get bandTut() { return this.vorn || !this.haende ? '' : !this.band ? 'Verbinden' : this.abstand < NAH ? 'Lösen' : 'Holen'; }
  // Beieinander: verbinden oder lösen. Auseinander: den anderen heranholen
  ziehe(i) {
    const k = this.leute[i], f = k.freund, tut = this.bandTut; if (this.vorn || k.quatsch > 0) return; if (!tut) { k.ereignis.push('haende'); return; } if (!this.band) { if (this.abstand > NAH) k.ereignis.push('fern'); else { this.band = new Band(this); k.ereignis.push('band'); } return; } if (this.band.zug) return; if (tut === 'Lösen') { this.band = null; k.ereignis.push('los'); return; }
    // Der Leichtere fliegt zum Schwereren, und wer sich festhält, bleibt. Bei Gleichstand kommt der andere zu mir
    const fest = k => k.zunge || k.sitzt || k.steckt ? 9 : k.gewicht, wer = fest(f) > fest(k) ? k : f; if (fest(wer) === 9) return; this.band.zug = { i: this.leute.indexOf(wer), t: 0, schwung: this.abstand > LANG * .68 && !wer.boden && !this.band.weg.length }; k.ereignis.push('zieh');
  }
  bandSchritt(dt) {
    const [a, b] = this.leute, B = this.band; a.seil = b.seil = null; if (!B) return; if (!this.haende) { this.band = null; (HAENDE.test(a.g) ? b : a).ereignis.push('los', 'handlos'); return; } B.lege(a, b); if (B.l > LANG + 5) { this.band = null; a.ereignis.push('los'); return; } const z = B.zug;
    if (z) {
      const q = this.leute[z.i], h = q.freund, c = B.ende(z.i), X = c.x - q.x, Y = c.y - q.y - .4, l = Math.hypot(X, Y) || 1; z.t += dt; q.zunge = null; q.steckt = false; q.auf = null; q.boden = false; q.hopp = true; q.flug = .06; q.boden0 = Math.max(q.y, h.y);
      if (z.schwung && !c.ecke && l < 1.1) { q.vx = Math.sign(X || q.vx) * 11; q.vy = 7.5; q.flug = .5; B.zug = null; return; }
      // Angekommen ist es erst, wenn die Füße auf der Höhe des anderen sind, sonst fiele es an der Kante zurück
      if ((!c.ecke && l < .75 && ((Y < .05 && !(z.hoch > 0)) || !h.boden)) || z.t > 2.2) { q.vx *= .1; q.vy = Math.min(3, Math.max(q.vy, 0)); B.zug = null; return; }
      // Es geht dem Band nach. An einer Wand erst senkrecht, dann um die Ecke
      const klebt = Math.abs(q.x - z.x) < .02 && Math.abs(X) > .05; z.x = q.x; if (klebt) { z.hoch = .1; z.r = Y > -.45 ? 1 : -1; } if (z.r > 0 && q.y > c.y - .1) z.hoch = 0; if ((z.hoch = (z.hoch || 0) - dt) > 0) { q.vy = 10 * z.r; q.vx = Math.sign(X) * 2; } else { q.vx = X / l * 13; q.vy = Y / l * 13 + .2; } return;
    }
    // Straff: Wer steht oder sich festhält, hält den anderen. Sonst zieht es beide
    if (B.l < LANG) return; const haelt = (k, f) => (k.boden || k.zunge || k.steckt) && !f.boden && (k.zunge || k.steckt || k.gewicht >= f.gewicht); [a, b].forEach((k, i) => { if (!haelt(k, k.freund)) { k.seil = B.ende(i); if (!k.boden) k.boden0 = Math.max(k.boden0, k.y + 1); } });
  }
  // Führt diese Technik gerade weiter, allein oder mit dem anderen zusammen?
  geht(i, t) { const k = this.leute[i], f = k.freund; if (this.vorn) return false; return geht(k.kette, t) || !!GEMEINSAM[f.g]?.[t] && k.g === 'mensch' && Math.hypot(k.x - f.x, k.y - f.y) < 1.5; }
  falte(i, t) {
    const k = this.leute[i], f = k.freund; if (this.vorn || k.quatsch > 0) return; const z = GEMEINSAM[f.g]?.[t], nah = Math.hypot(k.x - f.x, k.y - f.y) < 1.5;
    if (z && k.g === 'mensch' && nah) return this.verbinde(f, k, z); return k.falte(t);
  }
  // Aus zwei Blättern wird eine Gestalt. Wer zuerst gefaltet war, lenkt, der andere gibt die Kraft
  verbinde(f, k, g) {
    const p = f.platz(g); if (!p) { k.ereignis.push('eng'); return; } this.band = null; [f.x, f.y] = p; f.g = k.g = g; this.vorn = f; f.kette = [...f.kette, '+']; k.kette = ['+']; k.auf = f.auf = null; k.zunge = f.zunge = null; for (const q of this.leute) q.ereignis.push('falten', 'zusammen');
  }
  entfalte(i) {
    const k = this.leute[i]; if (!this.vorn) return k.entfalte(); const f = this.vorn, h = f.freund; this.vorn = null; for (const q of [f, h]) { q.g = 'mensch'; q.kette = []; q.x = f.x; q.y = f.y; q.vx = f.vx; q.vy = f.vy; q.boden = f.boden; q.ereignis.push('falten'); } for (const [q, d] of [[f, .3], [h, -.3]]) if (q.frei(q.x + d, q.y)) q.x += d;
  }
  schritt(dt, ein) {
    const L = this.leute; this.dinge.schritt(dt, L.map((k, i) => [k, ein[i] || RUHE])); this.bandSchritt(dt);
    if (this.vorn) {
      const f = this.vorn, h = f.freund, ef = ein[L.indexOf(f)] || RUHE, eh = ein[L.indexOf(h)] || RUHE; f.schritt(dt, { x: ef.x, sprung: eh.sprung, sprungNeu: eh.sprungNeu });
      for (const n of ['x', 'y', 'vx', 'vy', 'blick', 'boden', 'flattert', 'boden0', 'wucht']) h[n] = f[n]; h.rast = f.rast; if (f.g !== h.g) { this.vorn = null; h.werde('mensch', []); }
    } else {
      // Erst der Träger, dann wer auf ihm steht. So wird der Obere überall mitgenommen
      const o = L.find(k => k.auf), reihe = o ? [o.freund, o] : L; for (const k of reihe) {
        const x = k.x; k.schritt(dt, ein[L.indexOf(k)] || RUHE); const r = k.freund; if (r.auf === k) { const nx = r.x + k.x - x, ny = k.y + k.m.h; if (r.frei(nx, ny)) { r.x = nx; r.y = ny; } else if (r.frei(r.x, ny)) r.y = ny; r.boden0 = Math.min(r.boden0, r.y); }
      }
    }
    // Sitzen beide in einer Grube, aus der nur der andere helfen könnte, geht es am letzten Halt weiter
    const G = this.strecke.GRUBEN?.find(([a, b, o]) => L.every(k => k.boden && k.x > a && k.x < b && k.y < o)); if ((this.fest = G ? (this.fest || 0) + dt : 0) > 2) { this.fest = 0; for (const k of L) k.ereignis.push('sturz'); }
    this.rast = Math.max(this.rast, Math.min(L[0].rast, L[1].rast));
  }
  get amZiel() { const Z = this.strecke.ziel; return this.leute.every(k => k.x > Z.x - 1.2 && k.y > Z.y - .5 && k.boden); }
}
