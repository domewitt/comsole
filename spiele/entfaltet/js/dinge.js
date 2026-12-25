// Die beweglichen Dinge: Kugeln, Blöcke, Tore, Platten, lose Platten, Räder, dazu Wind, Wasser und Stege.
// Jedes hat feste Regeln, die immer gelten. Lösungen sind nirgends einprogrammiert. Kein Zeichnen hier.
const zu = (a, b, d) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), d);
export const trifft = (o, b, x = o.x, y = o.y) => x + o.b > b[0] + .001 && x - o.b < b[1] - .001 && y + o.h > b[2] + .001 && y < b[3] - .001;
// Bewegt einen Kasten gegen feste Kästen. Kleine Kanten nimmt er mit
export function schiebe(o, dt, bl) {
  let an = null; const nx = o.x + o.vx * dt, s = bl.find(b => trifft(o, b, nx)); if (!s) o.x = nx; else if (s[3] - o.y < .11 && !bl.some(b => trifft(o, b, nx, s[3]))) { o.x = nx; o.y = s[3]; } else { an = s; o.x = o.vx > 0 ? s[0] - o.b : s[1] + o.b; o.vx *= -.2; }
  const ny = o.y + o.vy * dt, v = bl.find(b => trifft(o, b, o.x, ny)); o.boden = false; if (!v) o.y = ny; else if (o.vy <= 0) { o.y = v[3]; o.boden = true; o.vy = 0; } else { o.y = v[2] - o.h; o.vy = 0; } return an;
}
export class Dinge {
  constructor(strecke) { this.plan = strecke.DINGE; this.bloecke = strecke.BLOECKE; this.stuecke = []; this.leute = []; this.zurueck(); }
  zurueck() { this.zeit = 0; this.knalle = []; this.an = {}; this.l = this.plan.map(p => { const d = { ...p }; if (d.typ === 'kugel') Object.assign(d, { b: .4, h: .8, vx: 0, vy: 0, x0: d.x, y0: d.y, roll: 0, ruhe: 0 }); if (d.typ === 'block') Object.assign(d, { vx: 0, vy: 0, rad: false }); if (d.typ === 'tor') Object.assign(d, { p: 0, offen: d.offen ?? d.h - .1 }); if (d.typ === 'latte') Object.assign(d, { h: .12, w: 0, v: 0, f: 1, dreh: d.x2, t: 0 }); if (d.typ === 'getriebe') d.dreh = 0; if (d.typ === 'klappe') Object.assign(d, { w: 1, v: 0, t: 0, gelenk: 0 }); if (d.typ === 'sensor' || d.typ === 'platte') d.t = 0; if (d.typ === 'hauch') d.t = 0; return d; }); }
  // Die Schnipsel, die liegen, und die, auf denen man stehen kann
  get liegende() { return this.stuecke.filter(s => s.zu === 'liegt'); }
  get bretter() { return this.stuecke.filter(s => s.traegt()); }
  alle(typ) { return this.l.filter(d => d.typ === typ); }
  // Feste Kästen. wer: 'ding' passt durch Gitter und kennt keine Stege, sonst die Gestalt
  fest(wer, ohne, farbe = 'rot') { // farbe: die Vorderseite dessen, der fragt. Ein Steg ist nur für seine eigene Farbe fest
    const r = []; for (const d of this.l) { if (d === ohne) continue; if (d.typ === 'tor' && !(d.gitter && wer === 'ding')) r.push([d.x1, d.x2, d.y + d.p, d.oben ?? d.y + d.h + 1, 'tor', d]); else if (d.typ === 'latte') { if (d.w < .07) r.push([d.x1, d.x2, d.y, d.y + d.h, 'latte', d]); } else if (d.typ === 'block') r.push([d.x - d.b, d.x + d.b, d.y, d.y + d.h, 'block', d]); else if (d.typ === 'gitter' && wer !== 'ding') r.push([d.x1, d.x2, d.y1, d.y2, 'gitter', d]); else if (d.typ === 'steg' && wer !== 'ding' && d.farbe === (wer === 'weiss' ? 'weiss' : farbe)) r.push([d.x1, d.x2, d.y - .16, d.y + (d.h || 0), 'steg', d]); else if (d.typ === 'hauch' && d.t <= 0) r.push([d.x1, d.x2, d.y - .05, d.y, 'hauch', d]); else if (d.typ === 'bruch' && !d.weg) r.push([d.x1, d.x2, d.y, d.y + d.h, 'bruch', d]); else if (d.typ === 'klappe') { if (d.w > .35) r.push([d.x - .12, d.x + .12, d.y, d.y + d.l, 'klappe', d]); else r.push([d.x, d.x + d.l, d.y - .16, d.y, 'klappe', d]); } }
    for (const s of this.bretter) if (s !== ohne) r.push(...s.kaesten()); return r;
  }
  // Alles, wogegen ein Ding stößt
  waende(ohne) { return this.bloecke.concat(this.fest('ding', ohne)); }
  wind(x, y) { let vx = 0, vy = 0; for (const w of this.l) if (w.typ === 'wind' && x > w.x1 && x < w.x2 && y > w.y1 && y < w.y2) { vy += w.aus?.some(i => this.an[i]) ? 0 : w.vy || 0; vx += (w.vx || 0) * this.richtung(w); } return [vx, vy]; }
  richtung(w) { return w.aus?.some(i => this.an[i]) ? 0 : w.per ? Math.max(-1, Math.min(1, Math.sin(this.zeit / w.per * Math.PI * 2 + .9) * 4)) : 1; }
  wasser(x, y) { return this.l.find(w => w.typ === 'wasser' && x > w.x1 && x < w.x2 && y < w.y + .02 && y > w.unten - .1); }
  schalte(id, j, k) { if (!!this.an[id] !== j) { this.an[id] = j; k.ereignis.push(j ? 'klick' : 'klack'); } }
  // Ein Knall schiebt alles in der Nähe. Dünnes Papier reißt, Sensoren und Klappen spüren ihn
  knall(x, y, r, k) {
    this.knalle.push({ x, y, r, t: 0 }); k.ereignis.push('knall');
    for (const d of this.l) {
      if (d.typ === 'bruch' && !d.weg && Math.hypot(Math.max(d.x1 - x, 0, x - d.x2), Math.max(d.y - y, 0, y - d.y - d.h)) < r * .5) { d.weg = true; k.ereignis.push('bruch'); }
      if (d.typ === 'sensor' && Math.hypot(d.x - x, d.y - y) < r) d.t = d.nach || .9; if (d.typ === 'klappe' && d.gelenk && Math.hypot(d.x - x, d.y + 1 - y) < r + 1) d.stoss = true;
      if (d.typ === 'kugel' && !this.leute.some(q => q.last === d)) { const X = d.x - x, Y = d.y + .4 - y, l = Math.hypot(X, Y); if (l < r) { const s = 1.4 - l / r; d.vx += (X >= 0 ? 1 : -1) * 8 * s; d.vy += 4 * s; } }
      if (d.typ === 'block' && d.rad && Math.abs(d.x - x) < r + d.b) d.vx += Math.sign(d.x - x) * 5;
    }
    for (const s of this.liegende) if (/faehre|schlepper/.test(s.g) && Math.abs(s.x - x) < r) s.vx += Math.sign(s.x - x) * 3;
    for (const k of this.leute) { const X = k.x - x, Y = k.y + .5 - y, l = Math.hypot(X, Y); if (k.g !== 'knaller' && l < r * .8 && l > .05) { const s = 13 * (1.1 - l / r); k.vx += X / l * s; k.vy = Math.max(k.vy, k.freund ? Y / l * 14.5 : Y / l * s * .6 + 3); k.auf = null; k.boden = false; k.flug = .3; k.hopp = true; } }
  }
  // Alle, die gerade mitspielen, mit ihrer Eingabe. Bei Dingen, die nur einer bewegen kann, zählt der Nächste
  schritt(dt, ein) {
    const leute = ein.map(q => q[0]), traegt = o => leute.some(k => k.last === o); let [k, e] = ein[0];
    this.zeit += dt; for (const q of this.knalle) q.t += dt; this.knalle = this.knalle.filter(q => q.t < .7); const L = this.liegende;
    for (const d of this.l) {
      if (ein.length > 1) { const x = d.x ?? (d.x1 + d.x2) / 2, y = d.y ?? 0; [k, e] = ein.find(q => q[0].last === d) || [...ein].sort((a, b) => Math.abs(a[0].x - x) + Math.abs(a[0].y - y) - Math.abs(b[0].x - x) - Math.abs(b[0].y - y))[0]; } const m = k.m, drin = k => k.x + k.m.b > d.x1 + .01 && k.x - k.m.b < d.x2 - .01;
      if (d.typ === 'platte') { const druck = (o, b = o.b) => o.x + b * .6 > d.x1 && o.x - b * .6 < d.x2 && Math.abs(o.y - d.y) < .35; const an = leute.some(k => k.gewicht > .45 && druck(k, k.g === 'kette' ? 3 : k.m.b) && (k.boden || d.see && k.see)) || this.l.some(o => (o.typ === 'kugel' || o.typ === 'block') && !traegt(o) && druck(o)); d.t = an ? d.nach || 0 : d.t - dt; this.schalte(d.id, an || d.t > 0, k); }
      else if (d.typ === 'sensor') { d.t -= dt; this.schalte(d.id, d.t > 0, k); }
      else if (d.typ === 'griff') this.schalte(d.id, leute.some(k => k.g === 'himmel' && Math.hypot(k.x - d.x, k.y + .3 - d.y) < .8) || L.some(s => s.an === d), k);
      else if (d.typ === 'klappe') this.klappe(d, dt, e, k, L);
      else if (d.typ === 'ziel') { if (!this.an[d.id] && this.l.some(o => o.typ === 'kugel' && Math.hypot(o.x - d.x, o.y + o.b - d.y) < d.r + o.b) || !this.an[d.id] && k.g === 'pfeil' && k.schuss > 0 && Math.hypot(k.x + k.blick * .4 - d.x, k.y + .08 - d.y) < d.r) this.schalte(d.id, true, k); }
      else if (d.typ === 'tor') {
        let auf = d.auf?.every(i => this.an[i]) || !!d.oder && this.an[d.oder], z = auf ? d.offen : 0, rauf = d.rauf || 6, runter = d.runter || 9; if (d.bleibt && auf) d.immer = true; if (d.immer) z = d.offen; if (d.takt) { const t = this.zeit % 2.1; z = t > 1.2 && t < 1.85 ? .84 : 0; rauf = 4; runter = 7; }
        // Was darunter klemmt, hält es offen
        let halt = 0; for (const sn of L) if ((sn.g === 's_keil' || sn.g === 's_saeule') && Math.abs(sn.y - d.y) < .1 && sn.x > d.x1 - 1 && sn.x < d.x2 + 1) { const H = sn.h, unter = sn.x > d.x1 && sn.x < d.x2; if (unter && d.p >= H - .06) { halt = Math.max(halt, H); if (d.schwer && sn.g === 's_keil' && d.p <= H + .02 && !auf) { sn.hol(k); k.ereignis.push('schwach'); halt = 0; } } else if (!unter && sn.g === 's_keil' && d.p >= H + .03) { sn.x = sn.x < d.x1 ? d.x1 + sn.b + .02 : d.x2 - sn.b - .02; halt = H; k.ereignis.push('klemmt'); } }
        d.p = z > d.p ? Math.min(z, d.p + rauf * dt) : Math.max(z, halt, d.p - runter * dt); for (const k of leute) if (drin(k) && k.y < d.y + d.h && k.y + k.m.h > d.y + d.p + .001 && k.y >= d.y - .3) { if (d.hart) k.ereignis.push('platt'); else d.p = Math.min(d.offen, k.y + k.m.h - d.y); }
      } else if (d.typ === 'hauch') { // Hauchdünn: trägt nur, wer leicht genug ist. Sonst reißt es sofort und ist kurz darauf wieder da
        const da = k.x + m.b > d.x1 && k.x - m.b < d.x2 && k.y < d.y + .03 && k.y + m.h > d.y - .3; if (d.t > 0) { if ((d.t -= dt) <= 0 && da) d.t = .1; } else if (da && k.gewicht > .45) { d.t = 1.6; d.riss = k.x; k.boden = false; k.ereignis.push('bruch', 'hauch'); }
      } else if (d.typ === 'latte') this.latte(d, dt, k, L);
      else if (d.typ === 'getriebe') { const q = ein.find(([k, e]) => k.g === 'zahnrad' && k.sitzt === d && e.x !== 0), j = !!q; if (j) d.dreh += q[1].x * dt * 2.4; this.schalte(d.id, j, k); }
      else if (d.typ === 'kugel') this.kugel(d, dt, k, L); else if (d.typ === 'block') this.block(d, dt, e, k, ein);
    }
  }
  // Fester Boden unter einer Stelle: dort hinein kann ein Nagel
  grund(x, y) { return this.bloecke.some(b => Math.abs(b[3] - y) < .02 && x > b[0] + .05 && x < b[1] - .05); }
  // Eine lose Platte kippt über die Kante, sobald außen mehr Gewicht liegt als innen. Ein Nagel verbindet sie mit dem Boden darunter
  latte(d, dt, k, liegend) {
    const auf = this.bloecke.filter(b => Math.abs(b[3] - d.y) < .02 && b[1] > d.x1 && b[0] < d.x2), li = Math.max(d.x1, Math.min(...auf.map(b => b[0]))), re = Math.min(d.x2, Math.max(...auf.map(b => b[1]))), L = d.x2 - d.x1, oben = d.y + d.h, drauf = o => Math.abs(o.y - oben) < .08 && o.x > d.x1 - .1 && o.x < d.x2 + .1;
    d.fest = liegend.some(s => s.an === d && s.tief >= 1);
    if (!d.kippt) {
      if (d.w > 0) { if (d.w > .15 || !(k.x + k.m.b > d.x1 && k.x - k.m.b < d.x2 && k.y < oben && k.y + k.m.h > d.y)) d.w = Math.max(0, d.w - 1.6 * dt); return; } if (d.fest) return;
      const last = [[d.x1 + L / 2, L * .12]]; for (const q of this.leute) if (q.boden && drauf(q)) last.push([q.x, q.gewicht]); for (const o of this.l) if ((o.typ === 'kugel' || o.typ === 'block') && o !== k.last && drauf(o)) last.push([o.x, o.typ === 'block' ? 4 : .8]);
      const M = r => last.reduce((s, [x, m]) => s + m * (x - r), 0), r = M(re), l = -M(li); if (r > 0 || l > 0) { d.kippt = true; d.f = r > 0 ? 1 : -1; d.dreh = r > 0 ? re : li; d.v = .5 + Math.max(r, l) * 2.5; d.t = 0; k.ereignis.push('latte'); }
    } else { d.v += (14 + 110 * Math.max(0, d.w < .1 ? (k.x - d.dreh) * d.f : 0)) * dt; d.w = Math.min(1.15, d.w + d.v * dt); if ((d.t += dt) > 1.1) { d.kippt = false; d.v = 0; } }
  }
  kugel(d, dt, k, liegend) {
    if (k.last === d) { d.x = k.x; d.y = k.y + (k.g === 'kanone' ? .1 : k.g === 'lastrakete' ? .85 : -.02) + (k.g === 'himmel' ? .3 : 0); d.vx = k.vx; d.vy = k.vy; return; } const m = k.m; d.ruhe = Math.max(0, d.ruhe - dt); d.pause = Math.max(0, (d.pause || 0) - dt);
    if ((k.g === 'himmel' || k.g === 'kanone' || k.g === 'lastrakete' && k.zuend > 0) && !k.last && !d.rollt && !d.pause && Math.hypot(d.x - k.x, d.y + .4 - k.y - .1) < (k.g === 'himmel' ? .85 : 1.2)) { k.last = d; k.ereignis.push('klick'); return; }
    d.vy = Math.max(d.vy - 10 * dt, -12); if (d.rollt && d.boden && !d.ruhe) d.vx = zu(d.vx, d.rollt, 30 * dt); else if (d.boden && !d.rollt) d.vx = zu(d.vx, 0, 1.1 * dt);
    if (d.ruhe > 1.75) d.x += (d.spitze - d.x) * Math.min(1, dt * 11);
    // Anschubsen
    if (!d.rollt && !d.gezogen && Math.abs(d.x - k.x) < d.b + m.b && k.y < d.y + d.h - .1 && k.y + m.h > d.y + .05) { const s = Math.sign(d.x - k.x) || 1; if (k.vx * s > .2) d.vx = s * Math.max(d.vx * s, Math.abs(k.vx) * 1.12); }
    if (liegend.some(s => s.an === d)) { d.vx = d.vy = 0; return; } if ((d.scharf = (d.scharf || 0) - dt) > 0) for (const q of this.l) if (q.typ === 'bruch' && !q.weg && d.x + .55 > q.x1 && d.x - .55 < q.x2 && d.y < q.y + q.h && d.y + .8 > q.y) { q.weg = true; k.ereignis.push('bruch'); }
    // Ein Keil lenkt nach oben, was schnell genug ankommt
    for (const sn of liegend) if (sn.g === 's_keil' && !d.ruhe && Math.abs(d.vx) > 1.5 && (sn.x - d.x) * d.vx > 0 && Math.abs(d.x - sn.x) < .5 && Math.abs(d.y - sn.y) < .4) { d.vy = Math.abs(d.vx); d.vx = 0; d.spitze = sn.x; d.ruhe = 2.2; d.boden = false; k.ereignis.push('klick'); }
    // Kugeln schwimmen, kommen aber allein nicht wieder heraus
    const see = this.wasser(d.x, d.y); if (see && !this.bretter.some(s => Math.abs(d.x - s.x) < 1.2 && d.y > see.y - .2)) { d.vy += ((see.y - .35 - d.y) * 30 - d.vy * 6 + 10) * dt; if ((d.nass = (d.nass || 0) + dt) > 3.5) { Object.assign(d, { x: d.x0, y: d.y0 + .5, vx: 0, vy: 0, nass: 0 }); k.ereignis.push('platsch'); return; } } else d.nass = 0;
    const v = d.x; schiebe(d, dt, this.waende(d)); d.roll -= (d.x - v) / d.b; d.gezogen = false; if (d.y < -8 || d.y < d.y0 - 11) Object.assign(d, { x: d.x0, y: d.y0, vx: 0, vy: 0, ruhe: 0 });
  }
  // Eine Klappe steht hoch. Mit Scharnier fällt sie um, wenn man sie anstößt, und schwingt zurück. Der Antrieb hält sie unten
  klappe(d, dt, e, k, liegend) {
    const sn = liegend.find(sn => /scharnier|antrieb/.test(sn.g) && Math.abs(sn.x - d.x) < 1.1 && Math.abs(sn.y - d.y) < .4); d.gelenk = sn ? sn.g === 's_antrieb' ? 2 : 1 : 0; const nah = Math.abs(d.x - k.x) < k.m.b + .2 && e.x > 0 && k.y < d.y + d.l && k.y > d.y - .2 && d.w > .9;
    if (nah && !d.gelenk) k.klemmt = .2; if (d.gelenk === 1 && (nah || d.stoss) && !d.schwer && d.t <= 0) d.t = 2.5; d.stoss = false; if (d.gelenk === 1 && nah && d.schwer) k.klemmt = .2; d.t -= dt;
    const zuBoden = d.gelenk === 2 || (d.gelenk && d.t > 0), alt = d.w; d.w = Math.max(0, Math.min(1, d.w + (zuBoden ? -2.4 : 1.2) * dt)); if (alt > 0 && !d.w) k.ereignis.push('wumm'); if (alt < 1 && d.w === 1) k.ereignis.push('klack');
  }
  // Zu schwer für einen. Zu zweit lässt er sich auch ohne Räder schieben
  block(d, dt, e, k, ein = []) {
    const m = k.m, w = this.waende(d), s = Math.sign(d.x - k.x), nah = Math.abs(Math.abs(d.x - k.x) - d.b - m.b) < .07 && k.y < d.y + d.h - .05 && k.y + m.h > d.y + .1; if (d.rad && d.motor > 0) { d.motor -= dt; if (d.motor < 4.6) d.vx = d.f * 3; } else if (d.rad) d.vx = nah && e.x === s ? zu(d.vx, s * 2.4, 9 * dt) : zu(d.vx, 0, 1.6 * dt); else { const wer = ein.filter(([q, f]) => q.boden && f.x === s && /^(mensch|weiss)$/.test(q.g) && Math.abs(Math.abs(d.x - q.x) - d.b - q.m.b) < .09 && Math.sign(d.x - q.x) === s && Math.abs(q.y - d.y) < .3); d.vx = wer.length > 1 ? zu(d.vx, s * 1.7, 9 * dt) : 0; }
    if (nah && e.x === s && !d.rad && !d.vx && k.boden) k.stemmt = .2; d.vy = Math.max(d.vy - 20 * dt, -14); const war = d.boden, y = d.vy; schiebe(d, dt, w); if (!war && d.boden && y < -3) { k.ereignis.push('wumm'); if (d.rad) { d.rad = false; this.stuecke.find(s => s.block === d)?.hol(k); } }
  }
}
