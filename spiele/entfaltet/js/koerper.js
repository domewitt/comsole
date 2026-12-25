// Bewegung und Physik. Jede Gestalt hat ihre eigenen, festen Eigenschaften. Kein Zeichnen hier.
import { GESTALT, gestalt } from './falten.js';
import { STRECKEN } from './level.js';
import { Dinge } from './dinge.js';
import { Schnipsel } from './schnipsel.js';
const G = 20, zu = (a, b, d) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), d);
// Läufer: Tempo, Absprung, Griff
const LAUF = { mensch: [4.4, 6.5, 40], klein: [3.4, 4.2, 40], frosch: [3.2, 11.6, 16], froschklein: [2.6, 8.2, 16], quatsch: [0, 0, 8], weiss: [4.4, 6.5, 40], kette: [2.4, 4.6, 30], himmel: [3, 6.2, 24], zungenfrosch: [3.2, 11.6, 16], froschfeder: [3.2, 15, 16] };
const BOOT = { boot: 1.3, bootklein: 1.1, motorboot: 5, segelboot: 1, uboot: 1 }, FLUG = /^flieger$/, RAKETE = /rakete/, FROSCH = /frosch/;
// Dinge haben keine Beine: Am Boden bleiben sie liegen und rutschen nur aus
export const LAHM = /^(flieger|rakete|lastrakete|pfeil|propeller|boot|bootklein|motorboot|segelboot|uboot|knaller|kanone)$/;
export class Koerper {
  constructor(strecke = STRECKEN[0], dinge = null) { this.strecke = strecke; this.gast = !!dinge; this.dinge = dinge || new Dinge(strecke); if (!dinge) this.dinge.leute = [this]; this.farbe = 'rot'; this.freund = this.auf = null; this.stuecke = Array.from({ length: strecke.stuecke || 1 }, () => new Schnipsel()); if (!dinge) this.dinge.stuecke = this.stuecke; this.wahl = 0; this.folgeNr = 0; this.fliesen = strecke.FLIESEN.map(f => ({ ...f, t: 0, vy: 0, dy: 0 })); this.rast = 0; this.kette = []; this.g = 'mensch'; this.setze(...strecke.RAST[0]); }
  // Nur ich zurück zum Halt, die Welt bleibt, wie sie ist (zu zweit)
  heim(x, y) { const g = this.gast; this.gast = true; this.setze(x, y); this.gast = g; this.auf = null; }
  setze(x, y) { Object.assign(this, { x, y, vx: 0, vy: 0, boden: true, luft: 0, puffer: 0, blick: 1, roll: 0, steckt: false, schuss: 0, munter: true, brennt: 0, zuend: 0, benommen: 0, quatsch: 0, boden0: y, ereignis: [], zeit: this.zeit || 0, flattert: false, last: null, zunge: null, sitzt: null, nass: false, nassZeit: 0, triefend: false, flug: 0, ruhe: 0, stemmt: 0, gespannt: false, wucht: 0 }); this.seil = null; if (!this.gast) this.dinge.zurueck(); this.stuecke.forEach(s => s.weg()); this.halb = null; this.kette = []; this.g = 'mensch'; this.fliesen.forEach(f => { f.t = f.vy = f.dy = 0; }); }
  get m() { return GESTALT[this.g]; }
  get klein() { return /klein/.test(this.g); }
  // Der Schnipsel, um den es gerade geht: der in der Hand, sonst der zuletzt benutzte
  get schnipsel() { const S = this.stuecke; return S.find(s => s.zu === 'hand') || (S[this.wahl].zu !== 'weg' ? S[this.wahl] : S.find(s => s.zu !== 'weg')) || S[0]; }
  // Was von mir fehlt, fehlt mir beim Falten: Ab dem zweiten Stück geht nur noch eine Falte, ab dem dritten keine
  get fehlt() { return this.stuecke.reduce((n, s) => n + (s.zu !== 'weg' && s.zu !== 'zurueck'), 0); }
  get grenze() { return this.fehlt < 2 ? 9 : 3 - this.fehlt; }
  get gewicht() { return (/klein/.test(this.g) ? .5 : 1) * (this.fehlt < 2 ? 1 : .4); }
  // Eine Taste für alles: benutzen, was in der Hand ist, sonst abreißen, sonst den zurückholen, der am längsten weg ist
  reisse() {
    const S = this.stuecke, hand = S.find(s => s.zu === 'hand'); if (hand) return hand.druck(this, this.dinge); const neu = S.find(s => s.zu === 'weg'); if (!neu) return this.ruf(S.indexOf([...S].sort((a, b) => a.nr - b.nr)[0]));
    const max = this.fehlt < 1 ? 9 : 2 - this.fehlt; if (this.kette.length > max) { const k = this.kette.slice(0, max); if (this.quatsch > 0 || !this.werde(gestalt(k), k)) return; } this.wahl = S.indexOf(neu); neu.nr = ++this.folgeNr; neu.druck(this, this.dinge);
  }
  // Einen bestimmten Schnipsel zurückholen. Der Fernzünder zündet dabei erst
  ruf(i) { const s = this.stuecke[i]; if (s && s.zu !== 'weg' && s.zu !== 'hand') { this.wahl = i; s.druck(this, this.dinge); } }
  alle() { const BLOECKE = this.strecke.BLOECKE.concat(this.dinge.fest(this.g, null, this.farbe)); return this.fliesen.some(f => f.t < .16) ? BLOECKE.concat(this.fliesen.filter(f => f.t < .16).map(f => [f.x, f.x + 1, f.y - .12, f.y, 'fliese', f])) : BLOECKE; }
  frei(x, y, m = this.m) { return !this.alle().some(b => x + m.b > b[0] + .001 && x - m.b < b[1] - .001 && y + m.h > b[2] + .001 && y < b[3] - .001); }
  // Platz für eine neue Gestalt suchen, notfalls ein Stück rücken
  platz(g) { const m = GESTALT[g], alt = this.m, r = Math.max(0, m.b - alt.b) + .02; for (const dy of [0, alt.h - m.h, .15, .3]) for (const dx of [0, r, -r]) if (this.frei(this.x + dx, this.y + dy, m)) return [this.x + dx, this.y + dy]; return null; }
  // Eine Technik anwenden. Dieselbe noch einmal nimmt die letzte Falte zurück
  falte(t) {
    if (this.quatsch > 0) return false; const k = this.kette.at(-1) === t ? this.kette.slice(0, -1) : [...this.kette, t]; const g = gestalt(k); if (k.length > this.grenze && g !== 'quatsch') { if (!this.werde('quatsch', [])) return false; this.halb = g; this.ereignis.push('knapp'); return true; } return this.werde(g, k);
  }
  // Was der Greifer gerade im Maul hat oder gleich schnappen will. Nur fürs Bild
  get greift() {
    if (this.g !== 'himmel') return null; if (this.last) return { was: 'kugel', x: 0, y: 1 }; if (this.zunge) return { was: 'griff', x: (this.zunge.x - this.x) * this.blick, y: this.zunge.y - this.y }; const X = this.x, Y = this.y + .1; let n = null, w = 2.1;
    for (const d of this.dinge.l) if (d.typ === 'griff' || d.typ === 'kugel' || d.typ === 'ring') { const l = Math.hypot(d.x - X, d.y - Y); if (l < w) { w = l; n = d; } } return n && { was: n.typ === 'griff' && this.dinge.an[n.id] && w < .8 ? 'griff' : 'sucht', x: (n.x - X) * this.blick, y: n.y + (n.typ === 'kugel' ? .4 : 0) - this.y, nah: 1 - w / 2.1 };
  }
  entfalte() { return this.quatsch > 0 || this.g === 'mensch' ? false : this.werde('mensch', []); }
  werde(g, kette) {
    const vor = this.g; if (g === 'weiss' || vor === 'weiss') this.g = g; const p = this.platz(g); this.g = vor; if (!p) { this.ereignis.push('eng'); return false; } const steckte = this.steckt; [this.x, this.y] = p; this.g = g; this.kette = kette; this.steckt = false; this.schuss = 0; this.brennt = this.zuend = 0; this.benommen = 0; this.zunge = this.sitzt = null; this.gespannt = g === 'aufziehreifen'; if (this.last) { this.last.pause = .5; this.last.vx *= .25; this.last = null; }
    if (g === 'quatsch') { this.quatsch = 1.15; this.kette = []; this.ereignis.push('quatsch'); return true; }
    if (steckte && g === 'mensch') { this.vy = 10; this.hopp = true; }
    if (RAKETE.test(g) && this.munter) this.zuend = .28; if (g === 'pfeil' && this.munter) this.schiesse();
    if (FLUG.test(g) && !this.boden) this.vx = this.blick * Math.max(Math.abs(this.vx), 5.5); this.ereignis.push('falten'); return true;
  }
  schiesse() { if (this.boden && this.frei(this.x, this.y + .45)) this.y += .45; this.boden = false; this.schuss = .85; this.munter = false; this.vx = this.blick * 18; this.vy = 0; this.ereignis.push('schuss'); }
  // Zunge: nächster Ring schräg vor mir, sonst eine Kugel
  lecke() {
    const X = this.x, Y = this.y + .4, r = this.dinge.alle('ring').map(d => ({ d, l: Math.hypot(d.x - X, d.y - Y) })).filter(q => q.l < 7 && q.d.y > Y - 1.5 && (q.d.x - X) * this.blick > -.8).sort((a, b) => a.l - b.l)[0]; const f = this.freund; if (f && f.g === 'klein' && (f.x - X) * this.blick > -.2 && Math.hypot(f.x - X, f.y - Y) < 11 && (!r || Math.abs(f.x - X) > 2.5)) { this.zunge = { kugel: f, freund: true, t: 2 }; this.ereignis.push('klick'); return; }
    if (r) { this.zunge = { x: r.d.x, y: r.d.y, l: r.l }; this.ereignis.push('klick'); return; }
    const k = this.dinge.alle('kugel').filter(d => (d.x - X) * this.blick > 0 && Math.hypot(d.x - X, d.y + .4 - Y) < 6)[0]; if (k) { this.zunge = { kugel: k, t: .5 }; this.ereignis.push('klick'); }
  }
  schritt(dt, e) {
    this.stemmt = Math.max(0, this.stemmt - dt); this.klemmt = Math.max(0, (this.klemmt || 0) - dt); if (!this.freund) this.dinge.schritt(dt, [[this, e]]); for (const s of this.stuecke) s.schritt(dt, this, this.dinge); this.flug = Math.max(0, this.flug - dt); this.ruhe = Math.max(0, this.ruhe - dt); this.zeit += dt; const g = this.g; this.luft = this.boden ? 0 : this.luft + dt; this.puffer = e.sprungNeu ? .12 : this.puffer - dt; this.flattert = false;
    if (this.quatsch > 0 && (this.quatsch -= dt) <= 0) { this.quatsch = 0; this.halb = null; const n = this.platz('mensch') ? 'mensch' : 'klein'; this.werde(n, n === 'klein' ? ['halbieren'] : []); }
    if (this.steckt) { if (e.sprungNeu) this.entfalte(); return; }
    const kann = this.puffer > 0 && (this.boden || this.luft < .1), last = this.freund?.auf === this && !/klein/.test(this.freund.g), los = v => { this.vy = last ? v * .55 : v; this.boden = false; this.luft = 1; this.puffer = 0; this.ereignis.push('sprung'); }; let fall = G; if (this.vy <= 0) this.hopp = false;
    if (LAHM.test(g) && this.boden && e.x && !(BOOT[g] && this.dinge.wasser(this.x, this.y))) { if ((this.lahm = (this.lahm || 0) + dt) > .5) { this.lahm = -5; this.ereignis.push('lahm'); } } else if (this.lahm > 0) this.lahm = 0;
    const see = this.dinge.wasser(this.x, this.y), [wx, wy] = this.dinge.wind(this.x, this.y + .3); this.nass = !!see && !BOOT[g]; this.see = !!see; this.segel = wx;
    if (e.x && !this.zunge && !FLUG.test(g) && g !== 'pfeil' && g !== 'kranich' && g !== 'kranichklein') this.blick = Math.sign(e.x);
    if (LAUF[g]) { const [v, s, z] = LAUF[g]; // Wer am Band hängt, pendelt und kann Schwung holen
      this.haengt = this.seil && !this.boden ? .15 : Math.max(0, (this.haengt || 0) - dt); if (this.haengt && !this.boden) this.vx = this.vx * (1 - .4 * dt) + e.x * 7 * dt; else if (!this.flug) this.vx = zu(this.vx, e.x * v, (this.boden ? z : z * .5) * dt); if (kann && s) los(s); if (this.vy > 3 && !e.sprung && !FROSCH.test(g) && !this.hopp && !this.flug) this.vy -= 22 * dt; }
    if (g === 'zungenfrosch') {
      const z = this.zunge; if (z?.freund) { // Den kleinen Mitspieler heranziehen, auch über eine Kante hinauf
        const q = z.kugel, X = this.x - q.x, Y = this.y + .55 - q.y, l = Math.hypot(X, Y) || 1; if (l < .5 || (z.t -= dt) < 0 || q.g !== 'klein') { this.zunge = null; q.vx = 0; q.vy = Math.min(q.vy, 2); } else { q.auf = null; q.boden = false; q.flug = .06; q.hopp = true; q.vx = X / l * 9; q.vy = Y / l * 9 + .4; if (Y > .3 && Math.abs(X) < 1.2) q.vy = 7; } }
      else if (z?.kugel) { const q = z.kugel, d = this.x + this.blick * .75 - q.x; q.gezogen = true; q.vx = Math.max(-9, Math.min(9, d * 8)); q.vy = Math.max(q.vy, Math.min(5, (this.y - q.y) * 6)); if ((z.t -= dt) < 0 || Math.abs(d) < .15) { this.zunge = null; q.vx *= .1; } }
      else if (z) { if (e.sprungNeu) { this.zunge = null; if (Math.abs(this.vx) > .5) this.blick = Math.sign(this.vx); this.vy = Math.max(this.vy, 0) + 5.5; this.hopp = true; this.ereignis.push('sprung'); this.puffer = 0; } else { z.l = Math.max(2.4, z.l - 2.2 * dt); this.vx += e.x * 7 * dt; } } else if (!this.boden && this.luft > .1 && e.sprungNeu) { this.lecke(); this.puffer = 0; }
    }
    // Auch der Greifer hält sich an jedem Ring fest, wenn er im Flug nah genug herankommt
    if (g === 'himmel') { if (this.zunge) { if (e.sprungNeu) { this.zunge = null; this.ruhe = .5; this.puffer = 0; this.vy = 6; this.hopp = true; this.ereignis.push('sprung'); } } else if (!this.boden && !this.last && !this.ruhe) { const r = this.dinge.alle('ring').find(d => Math.hypot(d.x - this.x, d.y - this.y - .4) < .85); if (r) { this.zunge = { x: r.x, y: r.y, l: .25, hand: true }; this.ereignis.push('klick'); } } }
    if (g === 'aufziehreifen') { this.vx = zu(this.vx, e.x ? e.x * 6 : 0, (Math.abs(this.vx) > 6.2 ? 2.2 : e.x ? 10 : 1.4) * dt * (this.boden ? 1 : .2)); this.roll -= this.vx * dt / .4; if (kann && this.gespannt) { this.gespannt = false; this.puffer = 0; this.vx = this.blick * 17; this.ereignis.push('zuendung'); } }
    if (g === 'zahnrad') {
      const s = this.dinge.alle('getriebe').find(d => Math.abs(d.x - this.x) < .14 && Math.abs(d.y - this.y) < .1); if (this.sitzt) { this.x = this.sitzt.x; this.vx = 0; this.roll -= e.x * dt * 3; if (kann) { this.sitzt = null; this.frei_ = .8; los(5.6); } } else { if ((this.frei_ = Math.max(0, (this.frei_ || 0) - dt)) === 0 && s && this.boden) { this.sitzt = s; this.ereignis.push('klemmt'); }
        this.vx = zu(this.vx, e.x * 6.5, (e.x ? 12 : 4) * dt); this.roll -= (this.klettert ? this.blick * 4.4 : this.vx) * dt / .4; if (kann) los(5.6); if (this.klettert) { fall = 0; if (e.x === this.klettert) this.vy = 4.4; } } this.klettert = 0;
    }
    if (g === 'propeller') { this.vx = zu(this.vx, this.boden ? 0 : e.x * 2, 12 * dt); if (this.boden && wy) los(1); if (!this.boden) { if (wy) { this.vy = zu(this.vy, wy, 20 * dt); fall = 0; } else if (this.vy < -1.2) { this.vy = zu(this.vy, -1.2, 40 * dt); fall = 0; } } }
    if (g === 'uboot' && see) { fall = 0; const oben = see.y - .3; this.vx = zu(this.vx, e.x * 3.2 + (see.strom || 0), 7 * dt); this.vy = zu(this.vy, e.sprung ? this.y < oben ? 2.4 : 0 : this.boden ? 0 : -1.7, 9 * dt); }
    else if (BOOT[g]) {
      if (see) { const auf = see.y - .14 - this.y; let w = g === 'segelboot' ? wx * e.x < -.2 ? -Math.sign(wx) * 2.2 : wx * 9 : (g === 'motorboot' ? wx * .4 : wx * 1.8) + e.x * BOOT[g]; w += (see.strom || 0) * (g === 'motorboot' ? .4 : 1.8); this.vy = zu(this.vy, Math.max(-3, Math.min(3, auf * 9)), 30 * dt); fall = 0; this.vx = zu(this.vx, w, (g === 'segelboot' && wx ? 14 : 6) * dt); this.y0 = see.y; } else { this.vx = zu(this.vx, 0, (this.boden ? 5 : .5) * dt); }
    }
    if (this.boden && !this.nass) this.nassZeit = 0; if (this.boden && !this.nass) this.triefend = false;
    // Papier hält kurz oben, dann saugt es sich voll. Vom Rand aus kommt man noch hinaus
    if (this.nass) { this.nassZeit += dt; this.vx = Math.max(-1.7, Math.min(1.7, this.vx)); const tief = see.y - .5; if (!(this.triefend && this.vy > 0)) fall = 0, this.vy = zu(this.vy, this.nassZeit < 1.3 ? Math.max(-2, Math.min(2, (tief - this.y) * 8)) : -1.6, 60 * dt); if (this.puffer > 0 && this.y > see.y - 1 && LAUF[g] && LAUF[g][1]) { los(Math.max(6.2, LAUF[g][1] * .8)); this.triefend = this.hopp = true; this.nassZeit += .6; } if (this.nassZeit > 1.9) this.ereignis.push('sturz'); } else if (this.triefend) this.vx = Math.max(-2, Math.min(2, this.vx));
    if (g === 'knaller' || g === 'kanone') { this.vx = zu(this.vx, 0, (this.boden ? 30 : 2) * dt); if (e.sprungNeu && !this.ruhe) { this.puffer = 0; const F = this.freund; if (g === 'kanone' && !this.last && F?.g === 'klein' && Math.hypot(F.x - this.x, F.y - this.y) < 1.1) { // Der kleine Mitspieler steigt ein und wird hinübergeschossen
          F.auf = null; F.zunge = null; F.y = Math.max(F.y, this.y + .5); if (!F.frei(F.x, F.y)) F.y = this.y; Object.assign(F, { boden: false, vx: this.blick * 14.8, vy: 11, flug: 1.3, hopp: true, blick: this.blick }); this.ruhe = .4; this.ereignis.push('kanone'); this.vx = -this.blick * 3; }
        else if (g === 'knaller') { this.ruhe = .7; this.dinge.knall(this.x, this.y + .4, 3.4, this); this.vy = 3.5; this.boden = false; } else if (this.last) { const q = this.last; this.last = null; Object.assign(q, { x: this.x + this.blick * .5, y: this.y + .5, vx: this.blick * 13, vy: 7, pause: 1.2, scharf: 1.5 }); if (!this.frei(q.x + this.blick * .4, q.y, { b: .1, h: .1 })) q.x = this.x; this.ruhe = .4; this.ereignis.push('kanone'); this.vx = -this.blick * 3; } } }
    if (g === 'reifen') { this.vx = zu(this.vx, e.x ? e.x * 11 : 0, (e.x ? e.x * this.vx < 0 ? 22 : 13 : 1.4) * dt * (this.boden ? 1 : .4)); this.roll -= this.vx * dt / .4; if (kann) los(5.6); }
    if (FLUG.test(g)) { if (this.benommen > 0) this.benommen -= dt; if (this.boden) { this.vx = zu(this.vx, 0, 12 * dt); if (e.x) this.blick = Math.sign(e.x); }
      else if (this.benommen <= 0 && !last) { const v = 7 + (e.x * this.blick > 0 ? 1.2 : 0); if (e.x * this.blick < 0) { this.vx = zu(this.vx, -this.blick * v, 11 * dt); if (this.vx * this.blick < 0) this.blick *= -1; } else this.vx = zu(this.vx, this.blick * v, 9 * dt); if (this.vy < -1.6) { this.vy = zu(this.vy, -1.6, 34 * dt); fall = 0; } else fall = this.vy > 0 ? 16 : Math.min(8, (this.vy + 1.6) / dt); } }
    if (g === 'kranich' || g === 'kranichklein' || g === 'grosskranich') { if (e.x) this.blick = Math.sign(e.x); if (this.boden) { this.vx = zu(this.vx, e.x * 2.2, 20 * dt); if (kann) los(4.6); }
      else { this.vx = zu(this.vx, e.x ? e.x * 5.2 : this.blick * 2, 9 * dt); const steigt = e.sprung && Math.abs(this.vx) > 2.6 && wx > -.5; this.flattert = e.sprung; this.vy = zu(this.vy, steigt ? 2.4 : e.sprung ? -.6 : -1.2, (this.vy > 2.4 ? 14 : 11) * dt); fall = 0; } }
    if (RAKETE.test(g)) { if (this.last && (e.sprungNeu && !this.boden || !this.boden && this.vy < -2)) { const q = this.last; this.last = null; Object.assign(q, { pause: 1, vx: this.blick * 2.2, vy: 1, x: this.x, y: this.y + .1 }); this.ereignis.push('klack'); } this.vx = zu(this.vx, this.boden ? 0 : e.x * 3, (this.boden ? 30 : 9) * dt); if (this.boden && !this.zuend && !this.brennt && this.munter && e.sprungNeu) this.zuend = .28;
      if (this.zuend > 0) { this.vx = 0; if ((this.zuend -= dt) <= 0) { this.zuend = 0; this.brennt = .32; this.munter = false; this.boden = false; this.ereignis.push('zuendung'); } else if (!this.boden) this.vy = Math.max(this.vy, -1); } if (this.brennt > 0) { this.brennt -= dt; this.vy = this.last ? 10.5 : 13; fall = 0; } }
    if (g === 'pfeil') { if (this.schuss > 0) { this.schuss -= dt; this.vy = -.5; fall = 0; } else { this.vx = zu(this.vx, 0, (this.boden ? 26 : 5) * dt); if (this.boden && e.x) this.blick = Math.sign(e.x); if (this.boden && e.sprungNeu) this.schiesse(); } }
    // Gegenwind drückt zurück, was Flügel hat
    if (wx && !this.boden && /^(flieger|kranich|kranichklein|pfeil|rakete)$/.test(g)) { this.vx = zu(this.vx, wx * this.blick > 0 ? wx * 9 : wx * 5, 26 * dt); if (wx * this.blick < 0 && (this.weht = (this.weht || 0) + dt) > .35) { this.weht = -6; this.ereignis.push('weht'); } }
    // Die Harpune zieht mich hinterher
    const zug = this.stuecke.find(s => s.zieht); if (zug) { const X = zug.x - zug.f * .45 - this.x, Y = zug.y - .5 - this.y, l = Math.hypot(X, Y) || 1; fall = 0; this.vx = X / l * 15; this.vy = Y / l * 15; this.boden = false; if (l < .5 || (zug.zieht += dt) > 1.6 || (zug.zieht > 1.15 && Math.abs(this.x - this.zx) < .02)) { this.vy = 6.5; this.vx = zug.f * 7; this.flug = .25; this.hopp = true; zug.hol(this); this.ereignis.push('sprung'); } this.zx = this.x; }
    this.vy = Math.max(this.vy - fall * dt, -17);
    for (const z of [this.zunge, this.seil]) if (z?.l) { const X = this.x + this.vx * dt - z.x, Y = this.y + .4 + this.vy * dt - z.y, l = Math.hypot(X, Y); if (l > z.l) { const nx = X / l, ny = Y / l, v = this.vx * nx + this.vy * ny; if (v > 0) { this.vx -= v * nx; this.vy -= v * ny; } const zug = Math.min(6, (l - z.l) * 20); this.vx -= nx * zug * dt * 8; this.vy -= ny * zug * dt * 8; } }
    // Erst seitlich, dann senkrecht
    const m = this.m, bl = this.alle(), nx = this.x + this.vx * dt, stoss = bl.find(b => nx + m.b > b[0] + .001 && nx - m.b < b[1] - .001 && this.y + m.h > b[2] + .001 && this.y < b[3] - .001);
    if (!stoss) this.x = nx; else if ((this.boden || stoss[4] === 'stufe') && stoss[3] - this.y < (stoss[4] === 'stufe' && !LAHM.test(g) ? .75 : .13) && this.frei(nx, stoss[3])) { this.y = stoss[3]; this.x = nx; }
    else { const v = Math.abs(this.vx), s = Math.sign(this.vx); const drin = this.x + m.b > stoss[0] + .001 && this.x - m.b < stoss[1] - .001; /* Hat sich etwas in mich hineingeschoben, geht es zur näheren Seite hinaus */ this.x = (drin ? this.x < (stoss[0] + stoss[1]) / 2 : this.vx > 0) ? stoss[0] - m.b : stoss[1] + m.b; if (g === 'zahnrad' && stoss[4] === 'zahn' && e.x === s) { this.klettert = s; this.vx = s * .1; this.vy = Math.max(this.vy, 0); } else if (g === 'aufziehreifen' && v > 3) { this.vx *= -.4; this.ereignis.push('platsch'); } else if (g === 'pfeil' && this.schuss > 0) { this.steckt = true; this.schuss = 0; this.vx = this.vy = 0; this.ereignis.push('steckt'); return; } else if (FLUG.test(g) && v > 3) { this.benommen = .7; this.vy = Math.min(this.vy, 0); this.vx *= -.12; this.ereignis.push('platsch'); } else if (g === 'reifen' && v > 3) { this.vx *= -.4; this.ereignis.push('platsch'); } else this.vx = 0; }
    const ny = this.y + this.vy * dt, war = this.boden; this.boden = false; const t = bl.filter(b => this.x + m.b > b[0] + .001 && this.x - m.b < b[1] - .001), F = this.freund; this.auf = null;
    // Auf dem Mitspieler kann man stehen, von oben kommend
    if (F && F.auf !== this && F.g !== 'quatsch' && this.vy <= 0 && Math.abs(F.x - this.x) < Math.max(.3, F.m.b) + m.b * .6) { const o = F.y + F.m.h; t.push([F.x - .3, F.x + .3, F.y, o > this.y && o - this.y < .22 ? this.y : o, 'freund', F]); }
    if (this.vy <= 0) { const u = t.filter(b => b[3] <= this.y + .03 && b[3] >= ny - .001).sort((a, b) => b[3] - a[3])[0]; const sn = this.vy < -1 && this.stuecke.find(s => s.zu === 'liegt' && s.g === 's_feder' && Math.abs(this.x - s.x) < .6 && this.y >= s.y + .3 && ny <= s.y + .45), feder = !!sn; if (feder) { this.y = Math.max(this.y, sn.y + .45); this.vy = 9 + .75 * (LAUF[g]?.[1] || 4); this.hopp = true; this.munter = true; sn.wipp = 1; this.ereignis.push('feder'); } else if (u && u[4] === 'sprung' && this.puffer > 0 && this.vy < -3) { this.y = u[3]; this.vy = Math.min(17, 2.6 - this.vy); this.hopp = true; this.puffer = 0; this.munter = true; u[5].wipp = 1; this.ereignis.push('feder'); } else if (u) { this.schuss = 0; if (!war && this.vy < -3.5) this.ereignis.push('landung'); this.y = u[3]; if (u[4] === 'freund') this.auf = F; this.wucht = -this.vy; this.vy = 0; this.boden = true; this.munter = true; if (u[4] !== 'freund') this.boden0 = this.y; for (const b of t) if (b[5] && b[3] === u[3] && b[4] === 'fliese' && !b[5].t) { b[5].t = .0001; this.ereignis.push('bricht'); } } else this.y = ny; }
    else { const d = t.find(b => b[2] >= this.y + m.h - .03 && b[2] <= ny + m.h); if (d) { this.y = d[2] - m.h; this.vy = 0; this.brennt = 0; } else this.y = ny; }
    if (!this.gast) for (const f of this.fliesen) if (f.t) { f.t += dt; if (f.t > .16) { f.vy -= 16 * dt; f.dy += f.vy * dt; } }
    if (this.boden && !this.auf) this.strecke.RAST.forEach(([x, y], i) => { if (i > this.rast && this.x > x - .8 && this.x < x + 7 && Math.abs(this.y - y) < .4) this.rast = i; }); if (this.y < this.boden0 - 10 || this.y < -7) this.ereignis.push('sturz');
  }
}
