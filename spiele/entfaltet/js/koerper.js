// Bewegung und Physik. Jede Gestalt hat ihre eigenen, festen Eigenschaften. Kein Zeichnen hier.
import { GESTALT, gestalt, spaeter } from './falten.js';
import { STRECKEN } from './level.js';
import { Dinge } from './dinge.js';
import { Schnipsel } from './schnipsel.js';
const G = 20, zu = (a, b, d) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), d);
// Läufer: Tempo, Absprung, Griff
const LAUF = { mensch: [4.4, 6.5, 40], klein: [3.4, 4.2, 40], frosch: [3.2, 11.6, 16], froschklein: [2.6, 8.2, 16], quatsch: [0, 0, 8], weiss: [4.4, 6.5, 40], kette: [2.4, 4.6, 30], himmel: [3, 6.2, 24], zungenfrosch: [3.2, 11.6, 16], froschfeder: [3.2, 15, 16] };
const BOOT = { boot: 1.3, bootklein: 1.1, motorboot: 5, segelboot: 1 }, FLUG = /^(flieger|fracht)$/, FROSCH = /frosch/;
// Dinge haben keine Beine: Am Boden bleiben sie liegen und rutschen nur aus
export const LAHM = /^(flieger|fracht|rakete|pfeil|querschlaeger|propeller|boot|bootklein|motorboot|segelboot)$/;
export class Koerper {
  constructor(strecke = STRECKEN[0]) { this.strecke = strecke; this.dinge = new Dinge(strecke); this.schnipsel = new Schnipsel(); this.fliesen = strecke.FLIESEN.map(f => ({ ...f, t: 0, vy: 0, dy: 0 })); this.rast = 0; this.kette = []; this.g = 'mensch'; this.setze(...strecke.RAST[0]); }
  setze(x, y) { Object.assign(this, { x, y, vx: 0, vy: 0, boden: true, luft: 0, puffer: 0, blick: 1, roll: 0, steckt: false, schuss: 0, munter: true, quer: true, brennt: 0, zuend: 0, benommen: 0, quatsch: 0, boden0: y, ereignis: [], zeit: this.zeit || 0, flattert: false, last: null, zunge: null, sitzt: null, prall: 0, nass: false, stemmt: 0, gespannt: false, wucht: 0 }); this.dinge.zurueck(); this.schnipsel.weg(); this.kette = []; this.g = 'mensch'; this.fliesen.forEach(f => { f.t = f.vy = f.dy = 0; }); }
  get m() { return GESTALT[this.g]; }
  alle() { const BLOECKE = this.strecke.BLOECKE.concat(this.dinge.fest(this.g)); return this.fliesen.some(f => f.t < .16) && this.x > 80 && this.x < 118 ? BLOECKE.concat(this.fliesen.filter(f => f.t < .16).map(f => [f.x, f.x + 1, f.y - .12, f.y, 'fliese', f])) : BLOECKE; }
  frei(x, y, m = this.m) { return !this.alle().some(b => x + m.b > b[0] + .001 && x - m.b < b[1] - .001 && y + m.h > b[2] + .001 && y < b[3] - .001); }
  // Platz für eine neue Gestalt suchen, notfalls ein Stück rücken
  platz(g) { const m = GESTALT[g], alt = this.m, r = Math.max(0, m.b - alt.b) + .02; for (const dy of [0, alt.h - m.h, .15, .3]) for (const dx of [0, r, -r]) if (this.frei(this.x + dx, this.y + dy, m)) return [this.x + dx, this.y + dy]; return null; }
  // Eine Technik anwenden. Dieselbe noch einmal nimmt die letzte Falte zurück
  falte(t) {
    if (this.quatsch > 0) return false; if (this.kette.at(-1) !== t && spaeter(this.g, t)) { this.ereignis.push('spaeter'); return false; } const k = this.kette.at(-1) === t ? this.kette.slice(0, -1) : [...this.kette, t]; return this.werde(gestalt(k), k);
  }
  entfalte() { return this.quatsch > 0 || this.g === 'mensch' ? false : this.werde('mensch', []); }
  werde(g, kette) {
    const vor = this.g; if (g === 'weiss' || vor === 'weiss') this.g = g; const p = this.platz(g); this.g = vor; if (!p) { this.ereignis.push('eng'); return false; } const steckte = this.steckt; [this.x, this.y] = p; this.g = g; this.kette = kette; this.steckt = false; this.schuss = 0; this.brennt = this.zuend = 0; this.benommen = 0; this.zunge = this.sitzt = null; this.gespannt = g === 'aufziehreifen'; if (this.last) { this.last.pause = .5; this.last = null; }
    if (g === 'quatsch') { this.quatsch = 1.15; this.kette = []; this.ereignis.push('quatsch'); return true; }
    if (steckte && g === 'mensch') { this.vy = 10; this.hopp = true; }
    if (g === 'rakete' && this.munter) this.zuend = .28; if (g === 'pfeil' && this.munter) this.schiesse();
    if (g === 'querschlaeger' && this.quer) { if (steckte) this.blick *= -1; this.schraeg(); } if (FLUG.test(g) && !this.boden) this.vx = this.blick * Math.max(Math.abs(this.vx), 5.5); this.ereignis.push('falten'); return true;
  }
  schiesse() { if (this.boden && this.frei(this.x, this.y + .45)) this.y += .45; this.boden = false; this.schuss = .85; this.munter = false; this.vx = this.blick * 18; this.vy = 0; this.ereignis.push('schuss'); }
  schraeg() { this.boden = false; this.schuss = 1.5; this.prall = 3; this.munter = this.quer = false; this.vx = this.blick * 13; this.vy = 9; this.ereignis.push('schuss'); }
  // Zunge: nächster Ring schräg vor mir, sonst eine Kugel
  lecke() {
    const X = this.x, Y = this.y + .4, r = this.dinge.alle('ring').map(d => ({ d, l: Math.hypot(d.x - X, d.y - Y) })).filter(q => q.l < 7 && q.d.y > Y - 1.5 && (q.d.x - X) * this.blick > -.8).sort((a, b) => a.l - b.l)[0]; if (r) { this.zunge = { x: r.d.x, y: r.d.y, l: r.l }; this.ereignis.push('klick'); return; }
    const k = this.dinge.alle('kugel').filter(d => (d.x - X) * this.blick > 0 && Math.hypot(d.x - X, d.y + .4 - Y) < 6)[0]; if (k) { this.zunge = { kugel: k, t: .5 }; this.ereignis.push('klick'); }
  }
  schritt(dt, e) {
    this.stemmt = Math.max(0, this.stemmt - dt); this.dinge.schritt(dt, e, this, this.schnipsel); this.schnipsel.schritt(dt, this, this.dinge); this.zeit += dt; const g = this.g; this.luft = this.boden ? 0 : this.luft + dt; this.puffer = e.sprungNeu ? .12 : this.puffer - dt; this.flattert = false;
    if (this.quatsch > 0 && (this.quatsch -= dt) <= 0) { this.quatsch = 0; const n = this.platz('mensch') ? 'mensch' : 'klein'; this.werde(n, n === 'klein' ? ['halbieren'] : []); }
    if (this.steckt) { if (e.sprungNeu) this.entfalte(); return; }
    const kann = this.puffer > 0 && (this.boden || this.luft < .1), los = v => { this.vy = v; this.boden = false; this.luft = 1; this.puffer = 0; this.ereignis.push('sprung'); }; let fall = G; if (this.vy <= 0) this.hopp = false;
    if (LAHM.test(g) && this.boden && e.x && !(BOOT[g] && this.dinge.wasser(this.x, this.y))) { if ((this.lahm = (this.lahm || 0) + dt) > .5) { this.lahm = -5; this.ereignis.push('lahm'); } } else if (this.lahm > 0) this.lahm = 0;
    const see = this.dinge.wasser(this.x, this.y), [wx, wy] = this.dinge.wind(this.x, this.y + .3); this.nass = !!see && !BOOT[g]; this.see = !!see; this.segel = wx;
    if (e.x && !FLUG.test(g) && g !== 'querschlaeger' && g !== 'pfeil' && g !== 'kranich' && g !== 'kranichklein') this.blick = Math.sign(e.x);
    if (LAUF[g]) { const [v, s, z] = LAUF[g]; this.vx = zu(this.vx, e.x * v, (this.boden ? z : z * .5) * dt); if (kann && s) los(s); if (this.vy > 3 && !e.sprung && !FROSCH.test(g) && !this.hopp) this.vy -= 22 * dt; }
    if (g === 'zungenfrosch') {
      const z = this.zunge; if (z?.kugel) { const q = z.kugel, d = this.x + this.blick * .75 - q.x; q.gezogen = true; q.vx = Math.max(-9, Math.min(9, d * 8)); q.vy = Math.max(q.vy, (this.y - q.y) * 6); if ((z.t -= dt) < 0 || Math.abs(d) < .15) { this.zunge = null; q.vx *= .1; } }
      else if (z) { if (e.sprungNeu) { this.zunge = null; this.vy = Math.max(this.vy, 0) + 5.5; this.hopp = true; this.ereignis.push('sprung'); this.puffer = 0; } else { z.l = Math.max(2.4, z.l - 2.2 * dt); this.vx += e.x * 7 * dt; } } else if (!this.boden && this.luft > .1 && e.sprungNeu) { this.lecke(); this.puffer = 0; }
    }
    if (g === 'aufziehreifen') { this.vx = zu(this.vx, e.x ? e.x * 6 : 0, (Math.abs(this.vx) > 6.2 ? 2.2 : e.x ? 10 : 1.4) * dt * (this.boden ? 1 : .2)); this.roll -= this.vx * dt / .4; if (kann && this.gespannt) { this.gespannt = false; this.puffer = 0; this.vx = this.blick * 17; this.ereignis.push('zuendung'); } }
    if (g === 'zahnrad') {
      const s = this.dinge.alle('getriebe').find(d => Math.abs(d.x - this.x) < .14 && Math.abs(d.y - this.y) < .1); if (this.sitzt) { this.x = this.sitzt.x; this.vx = 0; this.roll -= e.x * dt * 3; if (kann) { this.sitzt = null; this.frei_ = .8; los(5.6); } } else { if ((this.frei_ = Math.max(0, (this.frei_ || 0) - dt)) === 0 && s && this.boden) { this.sitzt = s; this.ereignis.push('klemmt'); }
        this.vx = zu(this.vx, e.x * 6.5, (e.x ? 12 : 4) * dt); this.roll -= (this.klettert ? this.blick * 4.4 : this.vx) * dt / .4; if (kann) los(5.6); if (this.klettert) { fall = 0; if (e.x === this.klettert) this.vy = 4.4; } } this.klettert = 0;
    }
    if (g === 'propeller') { this.vx = zu(this.vx, this.boden ? 0 : e.x * 2, 12 * dt); if (this.boden && wy) los(1); if (!this.boden) { if (wy) { this.vy = zu(this.vy, wy, 20 * dt); fall = 0; } else if (this.vy < -1.2) { this.vy = zu(this.vy, -1.2, 40 * dt); fall = 0; } } }
    if (BOOT[g]) {
      if (see) { const auf = see.y - .14 - this.y, w = g === 'segelboot' ? wx * e.x < -.2 ? -Math.sign(wx) * 2.2 : wx * 6.5 : (g === 'motorboot' ? wx * .4 : wx * 1.8) + e.x * BOOT[g]; this.vy = zu(this.vy, Math.max(-3, Math.min(3, auf * 9)), 30 * dt); fall = 0; this.vx = zu(this.vx, w, 6 * dt); this.y0 = see.y; } else { this.vx = zu(this.vx, 0, (this.boden ? 5 : .5) * dt); }
    }
    if (this.nass) { this.vx *= 1 - 2 * dt; if (this.vy < -1.4) { this.vy = zu(this.vy, -1.4, 50 * dt); fall = 0; } if (this.y > see.y - .6 && e.sprungNeu && LAUF[g]) los(LAUF[g][1]); if (this.y < see.y - 1.7) this.ereignis.push('sturz'); }
    if (g === 'querschlaeger') { if (this.schuss > 0) { this.schuss -= dt; fall = 0; } else { this.vx = zu(this.vx, 0, (this.boden ? 26 : 3) * dt); if (this.boden && e.x) this.blick = Math.sign(e.x); if (this.boden && e.sprungNeu) this.schraeg(); } }
    if (g === 'fracht' && this.last && e.sprungNeu && !this.boden) { this.last.pause = 1; this.last = null; this.ereignis.push('klack'); this.puffer = 0; }
    if (g === 'reifen') { this.vx = zu(this.vx, e.x ? e.x * 11 : 0, (e.x ? e.x * this.vx < 0 ? 22 : 13 : 1.4) * dt * (this.boden ? 1 : .4)); this.roll -= this.vx * dt / .4; if (kann) los(5.6); }
    if (FLUG.test(g)) { if (this.benommen > 0) this.benommen -= dt; if (this.boden) { this.vx = zu(this.vx, 0, 12 * dt); if (e.x) this.blick = Math.sign(e.x); }
      else if (this.benommen <= 0) { const v = 7 + (e.x * this.blick > 0 ? 1.2 : 0); if (e.x * this.blick < 0) { this.vx = zu(this.vx, -this.blick * v, 11 * dt); if (this.vx * this.blick < 0) this.blick *= -1; } else this.vx = zu(this.vx, this.blick * v, 9 * dt); if (this.vy < -1.6) { this.vy = zu(this.vy, -1.6, 34 * dt); fall = 0; } else fall = this.vy > 0 ? 16 : Math.min(8, (this.vy + 1.6) / dt); } }
    if (g === 'kranich' || g === 'kranichklein') { if (e.x) this.blick = Math.sign(e.x); if (this.boden) { this.vx = zu(this.vx, e.x * 2.2, 20 * dt); if (kann) los(4.6); }
      else { this.vx = zu(this.vx, e.x ? e.x * 5.2 : this.blick * 2, 9 * dt); const steigt = e.sprung && Math.abs(this.vx) > 2.6; this.flattert = e.sprung; this.vy = zu(this.vy, steigt ? 2.4 : e.sprung ? -.6 : -1.2, (this.vy > 2.4 ? 14 : 11) * dt); fall = 0; } }
    if (g === 'rakete') { this.vx = zu(this.vx, this.boden ? 0 : e.x * 3, (this.boden ? 30 : 9) * dt); if (this.boden && !this.zuend && !this.brennt && this.munter && e.sprungNeu) this.zuend = .28;
      if (this.zuend > 0) { this.vx = 0; if ((this.zuend -= dt) <= 0) { this.zuend = 0; this.brennt = .32; this.munter = false; this.boden = false; this.ereignis.push('zuendung'); } else if (!this.boden) this.vy = Math.max(this.vy, -1); } if (this.brennt > 0) { this.brennt -= dt; this.vy = 13; fall = 0; } }
    if (g === 'pfeil') { if (this.schuss > 0) { this.schuss -= dt; this.vy = -.5; fall = 0; } else { this.vx = zu(this.vx, 0, (this.boden ? 26 : 5) * dt); if (this.boden && e.x) this.blick = Math.sign(e.x); if (this.boden && e.sprungNeu) this.schiesse(); } }
    this.vy = Math.max(this.vy - fall * dt, -17);
    if (this.zunge?.l) { const z = this.zunge, X = this.x + this.vx * dt - z.x, Y = this.y + .4 + this.vy * dt - z.y, l = Math.hypot(X, Y); if (l > z.l) { const nx = X / l, ny = Y / l, v = this.vx * nx + this.vy * ny; if (v > 0) { this.vx -= v * nx; this.vy -= v * ny; } const zug = Math.min(6, (l - z.l) * 20); this.vx -= nx * zug * dt * 8; this.vy -= ny * zug * dt * 8; } }
    // Erst seitlich, dann senkrecht
    const m = this.m, bl = this.alle(), nx = this.x + this.vx * dt, stoss = bl.find(b => nx + m.b > b[0] + .001 && nx - m.b < b[1] - .001 && this.y + m.h > b[2] + .001 && this.y < b[3] - .001);
    if (!stoss) this.x = nx; else if (this.boden && stoss[3] - this.y < .13 && this.frei(nx, stoss[3])) { this.y = stoss[3]; this.x = nx; }
    else { const v = Math.abs(this.vx), s = Math.sign(this.vx); this.x = this.vx > 0 ? stoss[0] - m.b : stoss[1] + m.b; if (g === 'querschlaeger' && this.schuss > 0) { if (this.prall-- > 0) { this.vx *= -1; this.blick *= -1; this.ereignis.push('prall'); } else { this.steckt = true; this.schuss = 0; this.vx = this.vy = 0; this.ereignis.push('steckt'); return; } } else if (g === 'zahnrad' && stoss[4] === 'zahn' && e.x === s) { this.klettert = s; this.vx = s * .1; this.vy = Math.max(this.vy, 0); } else if (g === 'aufziehreifen' && v > 3) { this.vx *= -.4; this.ereignis.push('platsch'); } else if (g === 'pfeil' && this.schuss > 0) { this.steckt = true; this.schuss = 0; this.vx = this.vy = 0; this.ereignis.push('steckt'); return; } else if (FLUG.test(g) && v > 3) { this.benommen = .7; this.vy = Math.min(this.vy, 0); this.vx *= -.12; this.ereignis.push('platsch'); } else if (g === 'reifen' && v > 3) { this.vx *= -.4; this.ereignis.push('platsch'); } else this.vx = 0; }
    const ny = this.y + this.vy * dt, war = this.boden; this.boden = false; const t = bl.filter(b => this.x + m.b > b[0] + .001 && this.x - m.b < b[1] - .001);
    if (this.vy <= 0) { const u = t.filter(b => b[3] <= this.y + .03 && b[3] >= ny - .001).sort((a, b) => b[3] - a[3])[0]; if (u && g === 'querschlaeger' && this.schuss > 0 && this.prall-- > 0) { this.y = u[3]; this.vy *= -1; this.ereignis.push('prall'); } else if (u) { this.schuss = 0; if (!war && this.vy < -3.5) this.ereignis.push('landung'); this.y = u[3]; this.wucht = -this.vy; this.vy = 0; this.boden = true; this.munter = this.quer = true; this.boden0 = this.y; for (const b of t) if (b[5] && b[3] === u[3] && b[4] === 'fliese' && !b[5].t) { b[5].t = .0001; this.ereignis.push('bricht'); } } else this.y = ny; }
    else { const d = t.find(b => b[2] >= this.y + m.h - .03 && b[2] <= ny + m.h); if (d) { this.y = d[2] - m.h; if (g === 'querschlaeger' && this.schuss > 0 && this.prall-- > 0) { this.vy *= -1; this.ereignis.push('prall'); } else this.vy = 0; this.brennt = 0; } else this.y = ny; }
    for (const f of this.fliesen) if (f.t) { f.t += dt; if (f.t > .16) { f.vy -= 16 * dt; f.dy += f.vy * dt; } }
    if (this.boden) this.strecke.RAST.forEach(([x, y], i) => { if (i > this.rast && this.x > x - .8 && this.x < x + 7 && Math.abs(this.y - y) < .4) this.rast = i; }); if (this.y < this.boden0 - 10 || this.y < -7) this.ereignis.push('sturz');
  }
}
