// Der Schnipsel: abreißen, falten, benutzen, zurückholen. Eine Taste führt durch alle Schritte.
import { GESTALT, s_gestalt } from './falten.js';
import { schiebe, trifft } from './dinge.js';
export class Schnipsel {
  constructor() { this.weg(); }
  weg() { Object.assign(this, { zu: 'weg', g: 's_blatt', kette: [], x: 0, y: 0, vx: 0, vy: 0, f: 1, boden: false, zeit: 0, roll: 0, an: null, block: null, quatsch: 0, kippt: 0 }); }
  get b() { return GESTALT[this.g].b; } get h() { return GESTALT[this.g].h; }
  get tut() { return this.zu === 'weg' ? 'Abreißen' : this.zu !== 'hand' ? 'Holen' : !this.kette.length ? 'Einstecken' : /pfeil|nagel|flieger/.test(this.g) ? 'Schießen' : 'Hinlegen'; }
  kasten() { return this.g === 's_brett' ? [this.x - this.b, this.x + this.b, this.y, this.y + this.h, 'brett', this] : [this.x - .42, this.x + .42, this.y, this.y + .1, 'nagel', this]; }
  traegt() { return this.zu === 'liegt' && (this.g === 's_brett' || this.g === 's_nagel' && !!this.an); }
  falte(t, k) { if (this.zu !== 'hand' || this.quatsch > 0) return; this.kette = this.kette.at(-1) === t ? this.kette.slice(0, -1) : [...this.kette, t]; this.g = s_gestalt(this.kette); if (this.g === 's_quatsch') { this.quatsch = 1; this.kette = []; k.ereignis.push('s_quatsch'); } else k.ereignis.push('s_falten'); }
  zurueckfalten(k) { if (this.quatsch > 0) return; if (this.kette.length) { this.kette = []; this.g = 's_blatt'; k.ereignis.push('s_falten'); } else this.weg(); }
  hol(k) { if (this.zu === 'weg' || this.zu === 'hand') return; if (this.block) this.block.rad = false; if (this.an?.typ === 'kolben') this.an.fest = false; this.block = this.an = null; this.zu = 'zurueck'; this.zeit = 0; k.ereignis.push('s_hol'); }
  // Wohin er käme: x, y und ob dort Platz ist
  platz(k, D) {
    const m = k.m, f = k.blick, w = D.waende(this), y = k.y, frei = (x, yy = y) => !w.some(b => trifft({ b: this.b, h: this.h }, b, x, yy)), x0 = k.x + f * (this.g === 's_brett' ? .05 + this.b : m.b + this.b + .05);
    if (this.g === 's_saeule') { const t = D.alle('tor').find(t => t.schwer && Math.abs(t.y - y) < .2 && (f > 0 ? t.x1 - k.x > -.3 && t.x1 - k.x < 1.7 : k.x - t.x2 > -.3 && k.x - t.x2 < 1.7)); if (t) { const x = Math.max(t.x1 + .35, Math.min(t.x2 - .35, x0)); return { x, y, ok: frei(x) }; } }
    for (const yy of [y, y + .1]) for (let r = 0; r <= (this.g === 's_brett' ? 1.6 : .9); r += .1) if (frei(x0 - f * r, yy)) return { x: x0 - f * r, y: yy, ok: true }; return { x: x0, y, ok: false };
  }
  druck(k, D) {
    if (this.quatsch > 0) return; if (this.zu === 'weg') { this.zu = 'hand'; this.f = k.blick; k.ereignis.push('riss'); return; } if (this.zu !== 'hand') return this.hol(k); if (!this.kette.length) { this.weg(); k.ereignis.push('s_hol'); return; }
    this.f = k.blick; this.zeit = this.kippt = 0; this.vx = this.vy = 0; this.boden = false;
    if (/pfeil|nagel|flieger/.test(this.g)) { this.zu = 'fliegt'; this.x = k.x; this.y = k.y + k.m.h * .55; this.vx = this.f * (this.g === 's_flieger' ? 6 : 20); k.ereignis.push('schuss'); return; }
    if (this.g === 's_rad') { const b = D.alle('block').find(b => (b.x - k.x) * this.f > 0 && Math.abs(b.x - k.x) < b.b + k.m.b + 1 && Math.abs(b.y - k.y) < .3); if (b) { b.rad = true; this.block = b; this.zu = 'liegt'; k.ereignis.push('klemmt'); return; } }
    const p = this.platz(k, D); if (!p.ok) { k.ereignis.push('eng'); return; } this.x = p.x; this.y = p.y; this.zu = 'liegt'; if (this.g === 's_rad') this.vx = this.f * 2.5; k.ereignis.push('s_legen');
  }
  schritt(dt, k, D) {
    this.zeit += dt; if (this.quatsch > 0 && (this.quatsch -= dt) <= 0) { this.g = 's_blatt'; this.quatsch = 0; k.ereignis.push('s_falten'); }
    if (this.zu === 'hand') { this.f = k.blick; this.x = k.x + k.blick * (k.m.b + .38); this.y = k.y + k.m.h * .45; }
    else if (this.zu === 'zurueck') { const q = Math.min(1, dt * 14); this.x += (k.x - this.x) * q; this.y += (k.y + .4 - this.y) * q; if (this.zeit > .34) this.weg(); }
    else if (this.zu === 'fliegt') {
      if (this.g === 's_flieger') this.vy = -.7; else this.vy -= (this.zeit > .9 ? 14 : 0) * dt; const w = D.waende(), n = Math.max(1, Math.ceil(Math.abs(this.vx) * dt / .1));
      for (let i = 0; i < n && this.zu === 'fliegt'; i++) { this.x += this.vx * dt / n; this.y += this.vy * dt / n; const z = this.g !== 's_flieger' && D.alle('ziel').find(z => Math.hypot(z.x - this.x - this.f * .25, z.y - this.y) < z.r); if (z) { this.zu = 'liegt'; this.an = z; D.schalte(z.id, true, k); k.ereignis.push('steckt'); break; }
        const b = w.find(b => this.x + this.f * .3 > b[0] && this.x + this.f * .3 < b[1] && this.y + .06 > b[2] && this.y + .06 < b[3]); if (b) { this.zu = 'liegt'; if (this.g === 's_flieger') { this.x -= this.f * .1; break; } this.an = b[5] || b; this.dy = this.y - (b[5]?.typ === 'kolben' ? b[3] : 0); if (b[5]?.typ === 'kolben' && this.g === 's_nagel') b[5].fest = true; k.ereignis.push('s_steckt'); } }
      if (this.zeit > 4) this.hol(k);
    } else if (this.zu === 'liegt') {
      if (this.block) { this.x = this.block.x; this.y = this.block.y; } else if (this.an) { if (this.an.typ === 'kolben') this.y = this.an.y + this.an.top + this.dy; }
      else if (this.g === 's_brett') { const w = D.waende(this).filter(b => Math.abs(b[3] - this.y) < .02 && b[1] > this.x - this.b && b[0] < this.x + this.b), li = w.some(b => b[0] < this.x), re = w.some(b => b[1] > this.x); if (this.kippt || (w.length && !(li && re))) { this.kippt = (this.kippt || 0) + dt; this.vy -= 18 * dt; this.y += this.vy * dt; if (this.kippt > .45) { this.hol(k); k.ereignis.push('kippt'); } } else if (w.length) this.vy = 0; else { this.vy -= 18 * dt; schiebe(this, dt, D.waende(this)); } }
      else { this.vy -= 18 * dt; if (this.g === 's_rad') this.roll -= this.vx * dt / .28; else this.vx = 0; schiebe(this, dt, D.waende(this)); }
      // Ein Stoß von der Seite wirft die Säule um
      if (this.g === 's_saeule' && Math.abs(k.vx) > 6 && Math.abs(k.x - this.x) < .5 && Math.abs(k.y - this.y) < 1.5) { this.hol(k); k.ereignis.push('platsch'); } if (this.y < k.boden0 - 9 || this.y < -8) this.hol(k);
    }
    D.brett = this.traegt() ? this : null;
  }
}
