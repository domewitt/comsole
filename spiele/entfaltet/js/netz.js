// Zu zweit an zwei Geräten: Der Gastgeber (Platz 0, Rot) rechnet verbindlich. Der Gast (Gelb) rechnet dasselbe sofort
// bei sich, damit nichts verzögert wirkt, und gleicht seinen Stand laufend mit dem des Gastgebers ab.
import { Band } from './band.js';
export const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], sende() {}, funke() {} }; // ohne CoMsole: allein
export const inRunde = !!window.CoMsoleRunde, istGast = runde.ich > 0;
const FELDER = ['x', 'y', 'vx', 'vy', 'blick', 'boden', 'g', 'kette', 'quatsch', 'schuss', 'brennt', 'zuend', 'steckt', 'ruhe', 'luft', 'boden0', 'nassZeit'], ruhig = { x: 0, sprung: false, sprungNeu: false };
const pack = k => FELDER.map(f => typeof k[f] === 'number' ? Math.round(k[f] * 1000) / 1000 : k[f]), lege = (k, p, ohne = []) => FELDER.forEach((f, i) => { if (!ohne.includes(f)) k[f] = p[i]; });
export const mitspieler = () => runde.ich ? 0 : (runde.spieler || []).find(p => p !== 0);
export class Netz {
  constructor(paar) { this.paar = paar; this.ein = { ...ruhig }; this.zaehler = this.letzter = 0; this.taten = 0; this.bis = 0; this.t = 0; this.rot = { ...ruhig }; this.verlauf = []; this.gehoert = performance.now(); }
  // ---------- Gastgeber
  gastEingabe(d) { if (d.z < this.bis) return; this.bis = d.z; this.ein.x = d.e[0]; this.ein.sprung = !!d.e[1]; if (d.n !== this.letzter) { this.letzter = d.n; this.ein.sprungNeu = true; } this.gehoert = performance.now(); }
  // Wer nichts mehr von sich hören lässt, bleibt stehen
  get gast() { if (performance.now() - this.gehoert > 900) this.ein = { ...ruhig }; return this.ein; }
  stand(dt, eigene, gelernt) {
    if ((this.t += dt) < .05) return; this.t = 0; const P = this.paar; runde.funke({ a: 's', z: this.bis, n: this.taten, p: P.leute.map(pack), v: P.vorn ? P.leute.indexOf(P.vorn) : -1, e: [eigene.x, eigene.sprung ? 1 : 0], r: P.rast, l: gelernt, b: P.band ? P.band.zug || 1 : 0, w: P.leute.map(k => k.auf ? 1 : 0), u: P.leute[0].zunge && !P.leute[0].zunge.kugel ? P.leute[0].zunge : P.leute[0].zunge ? 1 : 0, d: P.dinge.l.map(d => d.typ === 'tor' ? [Math.round(d.p * 100) / 100, d.immer ? 1 : 0] : 0) });
  }
  // ---------- Gast
  melde(dt, e) {
    const z = Math.round(performance.now()), [, k] = this.paar.leute; if (e.sprungNeu) this.zaehler++; this.verlauf.push({ z, w: !!k.auf, x: k.x, y: k.y, g: k.g, v: this.paar.vorn ? this.paar.leute.indexOf(this.paar.vorn) : -1 }); if (this.verlauf.length > 200) this.verlauf.shift();
    if ((this.t += dt) >= .033 || e.sprungNeu) { this.t = 0; runde.funke({ a: 'e', z, e: [e.x, e.sprung ? 1 : 0], n: this.zaehler }); }
  }
  tat(d) { this.taten++; runde.sende(d); }
  gleiche(s) {
    const P = this.paar, [r, g] = P.leute, V = this.verlauf; if (s.z < this.bis) return; this.bis = s.z; this.gehoert = performance.now(); while (V.length > 1 && V[1].z <= s.z) V.shift(); const h = V[0], [pr, pg] = s.p, jetzt = P.vorn ? P.leute.indexOf(P.vorn) : -1, ruhigDran = s.n === this.taten;
    if (s.v !== jetzt && ruhigDran && (!h || h.v !== s.v)) { P.vorn = s.v < 0 ? null : P.leute[s.v]; lege(g, pg); lege(r, pr); }
    if (ruhigDran) { if (!s.b) P.band = null; else { P.band ||= new Band(P); P.band.zug = s.b === 1 ? null : P.band.zug || s.b; } }
    // Rot: übernehmen, kleine Abweichungen sanft ausgleichen
    const x = r.x, y = r.y, weit = Math.hypot(pr[0] - x, pr[1] - y) > 1.3; lege(r, pr, weit ? [] : ['x', 'y']); if (!weit) { r.x += (pr[0] - x) * .3; r.y += (pr[1] - y) * .3; } if (!P.vorn && s.w[1] && g.auf) { g.x += r.x - x; g.y += r.y - y; }
    r.zunge = !s.u ? null : s.u === 1 ? r.zunge || { kugel: g, freund: true, t: 2 } : s.u;
    // Gelb, das bin ich: mit dem vergleichen, wo ich zu diesem Zeitpunkt war, und nur den Fehler ausgleichen
    if (h && !P.vorn && s.w[1] && pg[6] === g.g && (g.auf || !h.w)) { // Ich stehe auf Rot: Dann zählt nur, wo ich auf Rot stehe
      const x = r.x + pg[0] - pr[0], y = r.y + pg[1] - pr[1], f = g.auf ? .3 : 1; if (g.frei(x, y)) { g.x += (x - g.x) * f; g.y += (y - g.y) * f; g.vy = r.vy; V.length = 0; }
    } else if (h && !P.vorn) {
      const X = pg[0] - h.x, Y = pg[1] - h.y; if (ruhigDran && pg[6] !== h.g && pg[6] !== g.g) { lege(g, pg); V.length = 0; } else if (Math.hypot(X, Y) > 1.3) { lege(g, pg, ruhigDran ? [] : ['g', 'kette', 'quatsch']); V.length = 0; }
      else { const a = X * .2, b = Y * .2; if (Math.abs(X) + Math.abs(Y) > .02 && g.frei(g.x + a, g.y + b)) { g.x += a; g.y += b; for (const q of V) { q.x += a; q.y += b; } } }
    }
    P.rast = Math.max(P.rast, s.r); s.d.forEach((d, i) => { if (d) { P.dinge.l[i].p = d[0]; P.dinge.l[i].immer = !!d[1]; } });
  }
}
