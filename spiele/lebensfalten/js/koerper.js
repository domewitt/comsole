// Bewegung und Physik des Kranichs. Jede Faltung ändert Gewicht, Fläche oder Federkraft. Kein Zeichnen hier.
import { BLOECKE, PLATTE, WIPPE, BOEEN, BLAETTER } from './welt.js';
import { klemme } from './papier.js';
const HOCH = [.74, .95, 1.25, .8], KLEIN = .6, B = .22;
export class Koerper {
  constructor(welt) { this.w = welt; this.setze(0, 0); }
  setze(x, y) { Object.assign(this, { x, y, vx: 0, vy: 0, boden: true, luft: 0, puffer: 0, blick: 1, offen: false, klein: false, stauch: 0, schub: 0, stoss: 0, sausen: 2, schlag: 1, sprang: false, wand: 0, hart: 0, zeit: 0, ereignis: null }); }
  frei(x, y, h) { return !BLOECKE.some(b => x + B > b[0] && x - B < b[1] && y + h > b[2] + .001 && y < b[3] - .001) && !(this.w.ganz && x + B > PLATTE.x1 && x - B < PLATTE.x2 && y < PLATTE.y - .001 && y + h > PLATTE.y - .1); }
  // Flächen, auf denen man steht, ohne seitlich anzustoßen: Wippe und gefaltete Weltblätter
  flaechen() { const w = this.w, r = [], c = Math.cos(w.winkel) * WIPPE.halb, s = Math.sin(w.winkel) * WIPPE.halb; r.push({ a: [WIPPE.x - c, WIPPE.y - s], b: [WIPPE.x + c, WIPPE.y + s], wippe: true }); w.blatt.forEach((g, i) => { if (g.form === 1) { const q = w.rampe(i); r.push({ a: [q[0], q[1]], b: [q[2], q[3]] }); if (i) r.push({ a: [q[2] - .1, 6.62], b: [118.4, 6.62] }); } if (g.form === 2) { const f = w.feder(i); r.push({ a: [f[0], BLAETTER[i].y + .63], b: [f[1], BLAETTER[i].y + .63], feder: i + 1 }); } }); return r; }
  // e: { x: -1..1, sprung, sprungNeu, klein }
  schritt(dt, e, bau) {
    this.zeit += dt; this.ereignis = null; const w = this.w, { beine, fluegel, leib, schwanz } = bau, hoch = HOCH[beine]; if (e.sprungNeu) this.puffer = .13; else this.puffer -= dt; this.luft = this.boden ? 0 : this.luft + dt;
    this.klein = e.klein || (this.klein && !this.frei(this.x, this.y + .01, hoch)); const h = this.klein ? KLEIN : hoch, auf = w.imAufwind(this.x, this.y + .3); this.offen = !this.boden && e.sprung && !this.klein && (this.vy < 1.5 || !!auf); if (e.x) this.blick = Math.sign(e.x);
    // Seitlich, mit Böen
    let tempo = 4.7 * [1, 1, 1.1, 1][beine] * (schwanz === 3 ? 1.25 : 1) * (leib === 1 ? .93 : 1) * (this.klein && this.boden ? .5 : 1), ziel = e.x * tempo, zug = this.boden ? 42 : schwanz === 1 ? 26 : 17; const drin = this.x > BOEEN.x1 && this.x < BOEEN.x2 && this.y > BOEEN.y1 - .1 && this.y < BOEEN.y2, schutz = this.x > BOEEN.schutz[0] && this.x < BOEEN.schutz[1]; this.wind = 0;
    if (drin && !schutz) { this.wind = -9 * w.boee(w.zeit) * (leib === 1 ? .12 : this.klein ? leib === 3 ? 0 : .35 : leib === 2 ? 1.25 : 1); ziel += this.wind; if (this.wind) zug = 30; } if (this.schub) ziel = this.schub * (e.x < 0 ? .3 : 1);
    if (this.stoss > 0) { this.stoss -= dt; this.vx = this.blick * 13; this.vy = 0; } else { const d = ziel - this.vx; this.vx += Math.sign(d) * Math.min(Math.abs(d), zug * dt); }
    // Senkrecht
    if (this.stoss <= 0) { this.vy -= (this.klein ? 34 : 20) * dt; let grenze = this.klein ? 22 : 14; if (this.offen) { grenze = [3.6, 1.6, 1.3, 3.2][fluegel] * (leib === 2 ? .75 : leib === 1 ? 1.35 : 1); if (auf && (leib !== 1 || auf.blatt != null)) this.vy += (Math.min(7.5, fluegel === 2 ? 7 : 5.5) - this.vy) * Math.min(1, dt * 5); } this.vy = Math.max(this.vy, -grenze); }
    // Springen, Sausen, Flügelschlag, Wand
    if (this.puffer > 0 && !this.klein) { const los = v => { this.vy = v; this.boden = false; this.luft = 1; this.puffer = 0; this.sprang = true; this.ereignis = 'sprung'; };
      if (this.boden || this.luft < .1) los([7.2, 11.4, 8.2, 7.6][beine] * (leib === 1 ? .96 : 1)); else if (beine === 3 && this.wand) los(7.6); else if (e.sprungNeu && fluegel === 3 && this.sausen > 0 && this.vy < 4) { this.sausen--; this.stoss = .2; this.puffer = 0; this.ereignis = 'sausen'; } else if (e.sprungNeu && schwanz === 1 && this.schlag > 0 && this.vy < 4) { this.schlag--; los(7.4); this.sprang = false; } }
    if (this.sprang && !e.sprung && this.vy > 4) { this.vy *= .6; this.sprang = false; } if (this.vy < 0) this.sprang = false;
    // Bewegen: erst seitlich, dann senkrecht
    this.wand = 0; let nx = this.x + this.vx * dt; if (this.frei(nx, this.y, h)) this.x = nx; else { const s = Math.sign(this.vx), b = BLOECKE.find(b => nx + B > b[0] && nx - B < b[1] && this.y + h > b[2] && this.y < b[3] - .001); if (b && this.y >= b[3] - .12 && this.boden) this.y = b[3]; else { if (b && e.x === s && s) { this.wand = s; const rest = b[3] - this.y; if (beine === 2 && rest <= 1.35 && !this.klein) this.vy = Math.max(this.vy, 5); if (beine === 3 && !this.klein) this.vy = Math.max(this.vy, -1); } this.vx = 0; } }
    const alt = this.y, war = this.boden; let ny = this.y + this.vy * dt; const fall = -this.vy; this.boden = false; this.aufWippe = false;
    if (this.vy <= 0 || war) for (const f of this.flaechen()) { if (this.x < f.a[0] || this.x > f.b[0]) continue; const y = f.a[1] + (f.b[1] - f.a[1]) * (this.x - f.a[0]) / (f.b[0] - f.a[0]); if (this.vy <= 0.01 && alt >= y - (f.feder ? .7 : .22) && ny <= y + (war ? .16 : 0)) { if (f.feder) { const zwei = f.feder === 2; this.vy = zwei ? 15.8 : 13; this.schub = zwei ? 0 : 10.5; if (!zwei) this.vx = 10.5; this.sprang = false; this.luft = 1; this.y = y + .01; this.ereignis = 'feder'; this.lande(8); return; } ny = y; this.boden = true; this.aufWippe = !!f.wippe; } }
    if (this.boden) { this.y = ny; this.vy = 0; } else if (this.frei(this.x, ny, h)) this.y = ny; else if (this.vy <= 0) { const tops = BLOECKE.filter(b => this.x + B > b[0] && this.x - B < b[1] && b[3] <= alt + .05).map(b => b[3]), pl = w.ganz && this.x + B > PLATTE.x1 && this.x - B < PLATTE.x2 && alt >= PLATTE.y - .05; if (pl) tops.push(PLATTE.y); this.y = Math.max(...tops.filter(t => t <= alt + .05)); this.boden = true;
      if (pl && this.y === PLATTE.y && this.x > PLATTE.x1 && this.x < PLATTE.x2 && this.klein && fall > 6) { w.ganz = false; this.boden = false; this.ereignis = 'bruch'; this.vy = -fall * .5; } } else this.vy = 0;
    if (this.boden) { if (!war) { this.schub = 0; this.lande(fall); if (this.klein && fall > 5 && (schwanz === 2 || leib === 2)) { this.vy = Math.min(13, fall * (schwanz === 2 ? .95 : .6)); this.boden = false; this.luft = 1; this.ereignis = 'feder'; } } this.sausen = 2; this.schlag = 1; } this.stauch = Math.max(0, this.stauch - dt * 4.5);
    // Wippe: zusammengefaltet ist der Kranich schwerer als der Stein, aufgefaltet leichter
    const m = this.aufWippe ? this.klein ? 3.4 : leib === 1 ? 1.5 : 1 : 0, arm = this.x - WIPPE.x; w.dreh += ((2.1 * 2.1 - m * arm) * 2.4 - w.dreh * 1.2) * dt; w.winkel += w.dreh * dt; if (Math.abs(w.winkel) >= WIPPE.max) { const schnell = w.dreh; w.winkel = klemme(w.winkel, -WIPPE.max, WIPPE.max); w.dreh = 0; if (schnell > 1.2 && this.aufWippe && arm > .9) { this.vy = 16; this.boden = false; this.luft = 1; this.y += .05; this.sprang = false; this.ereignis = 'feder'; } }
  }
  // Ein Weltblatt faltet sich unter dem Kranich auf und hebt ihn mit
  hebe(i) { for (const f of this.flaechen()) if (!f.wippe && !f.feder && this.x >= f.a[0] && this.x <= f.b[0]) this.y = Math.max(this.y, f.a[1] + (f.b[1] - f.a[1]) * (this.x - f.a[0]) / (f.b[0] - f.a[0])); }
  lande(fall) { this.stauch = Math.max(this.stauch, klemme(fall / 13)); this.hart = fall; if (!this.ereignis && fall > 3) this.ereignis = 'landung'; }
}
