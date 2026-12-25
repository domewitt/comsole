// Der Schnipsel: abreißen, falten, benutzen, zurückholen. Eine Taste führt durch alle Schritte.
import { GESTALT, s_gestalt } from './falten.js';
import { schiebe, trifft } from './dinge.js';
const SCHUSS = /pfeil|flieger|harpune/, WURF = /granate|zwillinge|fern|klebe/, BRETT = /brett/, BOOT = /faehre|schlepper/;
export { SCHUSS, WURF };
export class Schnipsel {
  constructor() { this.weg(); }
  weg() { Object.assign(this, { zu: 'weg', g: 's_blatt', kette: [], x: 0, y: 0, vx: 0, vy: 0, f: 1, boden: false, zeit: 0, roll: 0, an: null, block: null, quatsch: 0, kippt: 0, zieht: 0, klebt: null, zw: null, hoch: 1.6, wipp: 0, fahrt: 0, lade: 0, nr: this.nr || 0 }); }
  get b() { return GESTALT[this.g].b; } get h() { return this.g === 's_treppe' ? this.hoch : GESTALT[this.g].h; }
  get tut() { return this.zu === 'liegt' && this.g === 's_fern' ? 'Zünden' : this.zu === 'weg' ? 'Abreißen' : this.zu !== 'hand' ? 'Holen' : !this.kette.length ? 'Einstecken' : WURF.test(this.g) ? 'Werfen' : SCHUSS.test(this.g) ? 'Schießen' : this.g === 's_nagel' ? 'Nageln' : 'Hinlegen'; }
  // Feste Kästen, auf denen man stehen kann
  kaesten() {
    if (this.g === 's_brett' || this.g === 's_sprungbrett') return [[this.x - this.b, this.x + this.b, this.y, this.y + this.h, this.g === 's_brett' ? 'brett' : 'sprung', this]]; if (BOOT.test(this.g)) return [[this.x - this.b, this.x + this.b, this.y, this.y + this.h, 'boot', this]];
    if (this.g === 's_treppe') return Array.from({ length: 5 }, (_, i) => { const w = this.b * 2 / 5, l = this.f > 0 ? this.x - this.b + i * w : this.x + this.b - (i + 1) * w; return [l, l + w, this.y, this.y + this.hoch * (i + 1) / 5, 'stufe', this]; });
    return [];
  }
  traegt() { return this.zu === 'liegt' && !(this.kippt > .07) && (BRETT.test(this.g) || BOOT.test(this.g) || this.g === 's_treppe'); }
  falte(t, k) { if (this.zu !== 'hand' || this.quatsch > 0) return; this.kette = this.kette.at(-1) === t ? this.kette.slice(0, -1) : [...this.kette, t]; this.g = s_gestalt(this.kette); if (this.g === 's_quatsch') { this.quatsch = 1; this.kette = []; k.ereignis.push('s_quatsch'); } else k.ereignis.push('s_falten'); }
  zurueckfalten(k) { if (this.quatsch > 0) return; if (this.kette.length) { this.kette = []; this.g = 's_blatt'; k.ereignis.push('s_falten'); } else this.weg(); }
  hol(k) { if (this.zu === 'weg' || this.zu === 'hand') return; if (this.block) { this.block.rad = false; this.block.motor = 0; } this.zieht = 0; this.klebt = this.zw = null; this.block = this.an = null; this.zu = 'zurueck'; this.zeit = 0; k.ereignis.push('s_hol'); }
  // Wohin er käme: x, y und ob dort Platz ist
  platz(k, D) {
    const m = k.m, f = k.blick, w = D.waende(this), y = k.y; if (this.g === 's_klammer') { const q = [...D.alle('griff'), ...D.alle('kugel')].find(q => (q.typ === 'griff' || q.typ === 'kugel' && q !== k.last && !q.rollt) && Math.abs(q.x - k.x) < 1.6 && Math.abs(q.y - y - .3) < 1.2 && !D.liegende.some(s => s.an === q)); if (q) return { x: q.x, y: q.typ === 'griff' ? q.y - .5 : q.y + 1.16, ok: true, an: q }; }
    if (this.g === 's_treppe') { const z = w.filter(b => b[3] > y + .4 && b[3] < y + 3.6 && b[2] < y + .3 && (f > 0 ? b[0] > k.x && b[0] < k.x + 3.4 : b[1] < k.x && b[1] > k.x - 3.4)).sort((a, b) => f > 0 ? a[0] - b[0] : b[1] - a[1])[0]; this.hoch = z ? z[3] - y : 1.6; const x = z ? f > 0 ? z[0] - this.b : z[1] + this.b : k.x + f * (m.b + this.b + .05); return { x, y, ok: !w.some(b => trifft({ b: this.b - .02, h: .3 }, b, x, y)) }; }
    if (BOOT.test(this.g)) { const q = D.l.find(q => q.typ === 'wasser' && q.y > y - 1.5 && q.y < y + .5 && (f > 0 ? q.x1 - k.x < 1.6 && q.x2 > k.x : k.x - q.x2 < 1.6 && q.x1 < k.x)); if (q) { const x = Math.max(q.x1 + this.b + .02, Math.min(q.x2 - this.b - .02, k.x + f * (m.b + this.b + .05))); return { x, y: q.y - .3, ok: !w.some(b => trifft({ b: this.b, h: this.h }, b, x, q.y - .3)) }; } }
    const frei = (x, yy = y) => !w.some(b => trifft({ b: this.b, h: this.h }, b, x, yy)), x0 = k.x + f * (BRETT.test(this.g) ? .05 + this.b : m.b + this.b + .05);
    if (this.g === 's_saeule') { const t = D.alle('tor').find(t => t.schwer && Math.abs(t.y - y) < .2 && (f > 0 ? t.x1 - k.x > -.3 && t.x1 - k.x < 1.7 : k.x - t.x2 > -.3 && k.x - t.x2 < 1.7)); if (t) { const x = Math.max(t.x1 + .35, Math.min(t.x2 - .35, x0)); return { x, y, ok: frei(x) }; } }
    for (const yy of [y, y + .1]) for (let r = 0; r <= (BRETT.test(this.g) ? 1.6 : .9); r += .1) if (frei(x0 - f * r, yy)) return { x: x0 - f * r, y: yy, ok: true }; return { x: x0, y, ok: false };
  }
  druck(k, D) {
    if (this.quatsch > 0) return; if (this.zu === 'weg') { this.zu = 'hand'; this.f = k.blick; k.ereignis.push('riss'); return; } if (this.zu !== 'hand') { if (this.g === 's_fern' && this.zu === 'liegt') return this.zuende(k, D); return this.hol(k); } if (!this.kette.length) { this.weg(); k.ereignis.push('s_hol'); return; }
    this.f = k.blick; this.zeit = this.kippt = 0; this.vx = this.vy = 0; this.boden = false;
    if (WURF.test(this.g)) { this.zu = 'fliegt'; this.x = k.x; this.y = k.y + k.m.h * .6; this.vx = this.f * 7.5 + k.vx * .3; this.vy = 5.5; this.lunte = this.g === 's_klebe' ? 3.2 : 1.5; if (this.g === 's_zwillinge') this.zw = { x: k.x, y: this.y, vx: -this.f * 7.5, vy: 5.5, b: this.b, h: this.h }; k.ereignis.push('sprung'); return; }
    if (SCHUSS.test(this.g)) { this.zu = 'fliegt'; this.ring = this.g === 's_harpune' && D.alle('ring').filter(q => (q.x - k.x) * this.f > .5 && Math.hypot(q.x - k.x, q.y - k.y) < 13).sort((a, b) => Math.abs(a.x - k.x) - Math.abs(b.x - k.x))[0]; this.x = k.x; this.y = k.y + k.m.h * .55; this.vx = this.f * (this.g === 's_flieger' ? 6 : 20); if (this.ring) { const l = Math.hypot(this.ring.x - this.x, this.ring.y - this.y); this.vx = (this.ring.x - this.x) / l * 20; this.vy = (this.ring.y - this.y) / l * 20; } k.ereignis.push('schuss'); return; }
    if (/s_(feder)?rad$/.test(this.g)) { const b = D.alle('block').find(b => !b.rad && (b.x - k.x) * this.f > 0 && Math.abs(b.x - k.x) < b.b + k.m.b + 1 && Math.abs(b.y - k.y) < .3); if (b) { b.rad = true; if (this.g === 's_federrad') { b.motor = 6; b.f = this.f; } this.block = b; this.zu = 'liegt'; k.ereignis.push('klemmt'); return; } }
    if (this.g === 's_nagel') return this.nagle(k, D);
    const p = this.platz(k, D); if (!p.ok) { k.ereignis.push('eng'); return; } this.x = p.x; this.y = p.y; this.an = p.an || null; this.fahrt = 10; this.zu = 'liegt'; if (/s_(feder)?rad$/.test(this.g)) this.vx = this.f * 2.5; k.ereignis.push('s_legen');
  }
  // Der Nagel wird dort eingeschlagen, wo man steht: von oben durch eine lose Platte in den Boden darunter
  nagle(k, D) {
    if (!k.boden) return k.ereignis.push('eng'); const x = k.x + k.blick * (k.m.b + .28), d = D.alle('latte').find(d => d.w < .1 && x > d.x1 + .08 && x < d.x2 - .08 && Math.abs(k.y - d.y) < .3), y = d ? d.y : k.y;
    // Auch das Brett eines anderen Schnipsels ist etwas Loses
    const s = !d && D.liegende.find(s => /brett/.test(s.g) && !s.kippt && Math.abs(x - s.x) < s.b - .08 && Math.abs(k.y - s.y - (Math.abs(k.x - s.x) < s.b + k.m.b ? s.h : 0)) < .16), u = d || s;
    if (!D.grund(x, s ? s.y : y)) return k.ereignis.push(u ? 'leer' : 'eng'); this.x = x; this.y = u ? u.y + u.h : y; this.an = u || null; this.zeit = this.tief = 0; this.zu = 'liegt'; if (!u) k.ereignis.push('bloss');
  }
  zuende(k, D) { const q = this.zw; D.knall(this.x, this.y + .15, this.g === 's_zwillinge' ? 2.4 : 3, k); if (q) D.knall(q.x, q.y + .15, 2.4, k); this.hol(k); }
  // Geworfenes fliegt im Bogen, prallt ab und knallt. Klebendes bleibt an allem hängen
  wurf(dt, k, D) {
    for (const o of [this, this.zw]) { if (!o) continue; if (o.klebt) { const n = !o.klebt.o.typ && D.alle('kugel').find(q => Math.hypot(q.x - o.x, q.y + .4 - o.y - .15) < .62); if (n) o.klebt = { o: n, x: o.x - n.x, y: o.y - n.y }; const q = o.klebt.o; o.x = q.x + o.klebt.x; o.y = q.y + (q.p || 0) + o.klebt.y; continue; } o.vy -= 17 * dt;
      if (this.g === 's_klebe') { const q = D.alle('kugel').find(q => Math.hypot(q.x - o.x, q.y + .4 - o.y - .15) < .62); if (q) { this.klebt = { o: q, x: o.x - q.x, y: o.y - q.y }; k.ereignis.push('s_steckt'); continue; } }
      const vor = [o.vx, o.vy], an = schiebe(o, dt, D.waende(this));
      if (this.g === 's_klebe' && (an || o.boden)) { this.klebt = { o: an?.[5]?.y !== undefined ? an[5] : { x: 0, y: 0 }, x: 0, y: 0 }; const q = this.klebt.o; this.klebt.x = o.x - (q.x ?? (q.x = 0)); this.klebt.y = o.y - q.y - (q.p || 0); k.ereignis.push('s_steckt'); } else if (o.boden) { if (vor[1] < -3) { o.vy = -vor[1] * .3; o.vx *= .5; } else o.vx *= 1 - Math.min(1, 6 * dt); } }
    if (this.g === 's_fern') { if (this.boden && Math.abs(this.vx) < .3) this.zu = 'liegt'; } else if ((this.lunte -= dt) <= 0) this.zuende(k, D); if (this.zu !== 'zurueck' && this.y < k.boden0 - 9) this.hol(k);
  }
  schritt(dt, k, D) {
    this.zeit += dt; this.wipp *= Math.exp(-dt * 6); if (this.quatsch > 0 && (this.quatsch -= dt) <= 0) { this.g = 's_blatt'; this.quatsch = 0; k.ereignis.push('s_falten'); }
    if (this.zu === 'hand') { this.f = k.blick; this.x = k.x + k.blick * (k.m.b + .38); this.y = k.y + k.m.h * .45; }
    else if (this.zu === 'zurueck') { const q = Math.min(1, dt * 14); this.x += (k.x - this.x) * q; this.y += (k.y + .4 - this.y) * q; if (this.zeit > .34) this.weg(); }
    else if (this.zu === 'fliegt' && WURF.test(this.g)) this.wurf(dt, k, D);
    else if (this.zu === 'fliegt') {
      if (this.ring && Math.hypot(this.ring.x - this.x, this.ring.y - this.y) < .5) { this.an = this.ring; this.zu = 'liegt'; this.zieht = .01; k.ereignis.push('s_steckt'); return; }
      if (this.g === 's_flieger') this.vy = -.7; else this.vy -= (this.zeit > .9 ? 14 : 0) * dt; const w = D.waende(), n = Math.max(1, Math.ceil(Math.abs(this.vx) * dt / .1));
      for (let i = 0; i < n && this.zu === 'fliegt'; i++) { this.x += this.vx * dt / n; this.y += this.vy * dt / n; const z = this.g !== 's_flieger' && D.alle('ziel').find(z => Math.hypot(z.x - this.x - this.f * .25, z.y - this.y) < z.r); if (z) { this.zu = 'liegt'; this.an = z; D.schalte(z.id, true, k); k.ereignis.push('s_steckt'); if (this.g === 's_sprengpfeil') this.zuende(k, D); break; }
        const b = w.find(b => this.x + this.f * .3 > b[0] && this.x + this.f * .3 < b[1] && this.y + .06 > b[2] && this.y + .06 < b[3]); if (b) { this.zu = 'liegt'; if (this.g === 's_flieger') { this.x -= this.f * .1; break; } this.an = b[5] || b; k.ereignis.push('s_steckt'); if (this.g === 's_sprengpfeil') this.zuende(k, D); if (this.g === 's_harpune') this.zieht = .01; } }
      if (this.zeit > 4) this.hol(k);
    } else if (this.zu === 'liegt') {
      if (this.g === 's_nagel') { const alt = this.tief; this.tief = [.1, .3, .5].reduce((s, t) => s + Math.max(0, Math.min(1, (this.zeit - t) / .05)), 0) / 3; if (Math.floor(alt * 3 + .01) < Math.floor(this.tief * 3 + .01)) k.ereignis.push('schlag'); if (this.an?.zu && this.an.zu !== 'liegt') this.hol(k); return; }
      if (this.block) { this.x = this.block.x; this.y = this.block.y; } else if (this.an) { if (this.an.typ === 'kugel') { this.x = this.an.x; this.y = this.an.y + 1.16; } }
      else if (BOOT.test(this.g)) this.schwimm(dt, k, D);
      else if (BRETT.test(this.g)) { const w = D.waende(this).filter(b => Math.abs(b[3] - this.y) < .02 && b[1] > this.x - this.b && b[0] < this.x + this.b), li = Math.max(this.x - this.b, Math.min(...w.map(b => b[0]))), re = Math.min(this.x + this.b, Math.max(...w.map(b => b[1])));
        // Wie eine lose Platte: Liegt außen mehr Gewicht als innen, kippt es. Ein Nagel hält es am Boden
        this.fest = D.liegende.some(s => s.an === this && s.tief >= 1); const last = [[this.x, .3]], drauf = o => Math.abs(o.y - this.y - this.h) < .08 && Math.abs(o.x - this.x) < this.b + .1; if (k.boden && drauf(k)) last.push([k.x, k.gewicht]); for (const o of D.l) if (o.typ === 'kugel' && o !== k.last && drauf(o)) last.push([o.x, .8]); const M = r => last.reduce((s, [x, m]) => s + m * (x - r), 0);
        if (this.kippt || (w.length && !this.fest && (M(re) > .001 || M(li) < -.001))) { this.kippt = (this.kippt || 0) + dt; this.vy -= 18 * dt; this.y += this.vy * dt; if (this.kippt > .45) { this.hol(k); k.ereignis.push('kippt'); } } else if (w.length) this.vy = 0; else { this.vy -= 18 * dt; schiebe(this, dt, D.waende(this)); } }
      else { this.vy -= 18 * dt; if (/rad$/.test(this.g)) this.roll -= this.vx * dt / .28; else this.vx = 0; schiebe(this, dt, D.waende(this)); }
      // Ein Stoß von der Seite wirft die Säule um
      if (this.g === 's_saeule' && Math.abs(k.vx) > 6 && Math.abs(k.x - this.x) < .5 && Math.abs(k.y - this.y) < 1.5) { this.hol(k); k.ereignis.push('platsch'); } if (this.y < k.boden0 - 9 || this.y < -8) this.hol(k);
    }
    if (this.zu === 'liegt' && this.g === 's_kanone') this.lader(dt, k, D);
  }
  // Fähre und Schlepper: Leer liegen sie still, beladen treiben oder fahren sie
  schwimm(dt, k, D) {
    const see = D.wasser(this.x, this.y), oben = this.y + this.h, auf = (o, b) => Math.abs(o.y - oben) < .08 && Math.abs(o.x - this.x) < this.b + b * .5, ich = k.boden && auf(k, k.m.b), l = D.l.filter(o => (o.typ === 'kugel' || o.typ === 'block') && o !== k.last && auf(o, 0)), y = this.y;
    if (see) { this.vy += ((see.y - .3 - this.y) * 40 - this.vy * 9) * dt; let v = 0; if (ich || l.length) { v = see.strom || 0; if (this.g === 's_schlepper' && this.fahrt > 0) { this.fahrt -= dt; v += this.f * 2.8; } } this.vx += (v - this.vx) * Math.min(1, dt * 1.5); } else this.vy -= 18 * dt;
    const x = this.x, w = D.bloecke.concat(D.fest('ding').filter(b => b[5] !== this && b[4] !== 'block')); schiebe(this, dt, w); const dx = this.x - x, dy = this.y - y; if (ich) { if (k.frei(k.x + dx, k.y + dy + .01)) k.x += dx; k.y += dy; } for (const o of l) { o.x += dx; o.y += dy; if (o.typ === 'kugel') o.vx *= 1 - Math.min(1, dt * 8); }
  }
  // Schnipselkanone: Wer klein genug ist, wird im hohen Bogen verschossen
  lader(dt, k, D) {
    this.pause = Math.max(0, (this.pause || 0) - dt); if (this.pause) return; if (k.boden && k.g === 'klein' && Math.abs(k.x - this.x) < .32 && Math.abs(k.y - this.y) < .3) { k.x = this.x; k.vx = 0; if ((this.lade += dt) > .45) { this.lade = 0; this.pause = 1.2; k.boden = false; k.y += .3; k.vx = this.f * 13; k.vy = 12; k.flug = 1.1; k.hopp = true; k.ereignis.push('kanone'); } } else this.lade = 0;
    const q = D.alle('kugel').find(q => q !== k.last && Math.abs(q.x - this.x) < .4 && Math.abs(q.y - this.y) < .3); if (q) { this.pause = 1; Object.assign(q, { y: q.y + .3, vx: this.f * 13, vy: 9, scharf: 1.5 }); k.ereignis.push('kanone'); }
  }
}
