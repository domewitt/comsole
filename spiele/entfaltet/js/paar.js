// Zu zweit: zwei Papiermännchen in derselben Welt. Jeder lernt eigene Falten, und jeder kann den anderen benutzen:
// auf ihm stehen, sich tragen, ziehen oder hochwerfen lassen. Manche Gestalten entstehen nur aus zwei Blättern.
import { Koerper } from './koerper.js';
// Wer schon so gefaltet ist + womit der andere dazukommt = gemeinsame Gestalt
export const GEMEINSAM = { flieger: { sicke: 'grosskranich' } };
const RUHE = { x: 0, sprung: false, sprungNeu: false };
export class Paar {
  constructor(strecke) {
    const a = new Koerper(strecke), b = new Koerper(strecke, a.dinge); this.strecke = strecke; this.leute = [a, b]; this.dinge = a.dinge; a.freund = b; b.freund = a; b.fliesen = a.fliesen; a.dinge.leute = this.leute; this.rast = 0; this.vorn = null; this.zurueck(); }
  // Beide zurück an den letzten Halt. Gewertet wird er erst, wenn ihn beide erreicht haben
  zurueck() { const [x, y] = this.strecke.RAST[this.rast]; this.vorn = null; this.leute.forEach((k, i) => { k.setze(x + (i ? -.45 : .35), y); k.rast = this.rast; k.auf = null; }); }
  // Wer abstürzt, faltet sich am letzten Halt wieder auf. Der andere darf bleiben, wo er ist
  heim(i) { const beide = !!this.vorn, [x, y] = this.strecke.RAST[this.rast]; this.vorn = null; this.leute.forEach((k, j) => { if (beide || j === i) { k.heim(x + (j ? -.45 : .35), y); if (k.freund.zunge?.freund) k.freund.zunge = null; } }); }
  // Was jeder bis hierher gelernt hat. Rot und Gelb lernen Verschiedenes
  kann(i, gelernt) { return this.strecke.folge.slice(0, gelernt).map(q => q[i]).filter(Boolean); }
  falte(i, t) {
    const k = this.leute[i], f = k.freund; if (this.vorn || k.quatsch > 0) return; const z = GEMEINSAM[f.g]?.[t], nah = Math.hypot(k.x - f.x, k.y - f.y) < 1.5;
    if (z && k.g === 'mensch' && nah) return this.verbinde(f, k, z); return k.falte(t);
  }
  // Aus zwei Blättern wird eine Gestalt. Wer zuerst gefaltet war, lenkt, der andere gibt die Kraft
  verbinde(f, k, g) {
    const p = f.platz(g); if (!p) { k.ereignis.push('eng'); return; } [f.x, f.y] = p; f.g = k.g = g; this.vorn = f; f.kette = [...f.kette, '+']; k.kette = ['+']; k.auf = f.auf = null; k.zunge = f.zunge = null; for (const q of this.leute) q.ereignis.push('falten', 'zusammen');
  }
  entfalte(i) {
    const k = this.leute[i]; if (!this.vorn) return k.entfalte(); const f = this.vorn, h = f.freund; this.vorn = null; for (const q of [f, h]) { q.g = 'mensch'; q.kette = []; q.x = f.x; q.y = f.y; q.vx = f.vx; q.vy = f.vy; q.boden = f.boden; q.ereignis.push('falten'); } for (const [q, d] of [[f, .3], [h, -.3]]) if (q.frei(q.x + d, q.y)) q.x += d;
  }
  schritt(dt, ein) {
    const L = this.leute; this.dinge.schritt(dt, L.map((k, i) => [k, ein[i] || RUHE]));
    if (this.vorn) {
      const f = this.vorn, h = f.freund, ef = ein[L.indexOf(f)] || RUHE, eh = ein[L.indexOf(h)] || RUHE; f.schritt(dt, { x: ef.x, sprung: eh.sprung, sprungNeu: eh.sprungNeu });
      for (const n of ['x', 'y', 'vx', 'vy', 'blick', 'boden', 'flattert', 'boden0', 'wucht']) h[n] = f[n]; h.rast = f.rast; if (f.g !== h.g) { this.vorn = null; h.werde('mensch', []); }
    } else {
      // Erst der Träger, dann wer auf ihm steht. So wird der Obere überall mitgenommen
      const o = L.find(k => k.auf), reihe = o ? [o.freund, o] : L; for (const k of reihe) {
        const x = k.x; k.schritt(dt, ein[L.indexOf(k)] || RUHE); const r = k.freund; if (r.auf === k) { const nx = r.x + k.x - x, ny = k.y + k.m.h; if (r.frei(nx, ny)) { r.x = nx; r.y = ny; } else if (r.frei(r.x, ny)) r.y = ny; r.boden0 = Math.min(r.boden0, r.y); }
      }
    }
    this.rast = Math.max(this.rast, Math.min(L[0].rast, L[1].rast));
  }
  get amZiel() { const Z = this.strecke.ziel; return this.leute.every(k => k.x > Z.x - 1.2 && k.y > Z.y - .5 && k.boden); }
}
