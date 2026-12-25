// Das Band zwischen zwei Mitspielern. Es kennt seinen Weg um die Ecken der Welt: Trifft es auf eine Kante, knickt es dort,
// und schwingt jemand zurück, löst sich der Knick wieder. Straff ist es bei LANG Metern, um Ecken gemessen.
export const LANG = 6.6, NAH = 1.7;
const DICK = .13, KLEIN = .03, laenge = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), dreh = (a, b, c) => (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
// Schneidet die Strecke von a nach b das Innere des Blocks q?
function trifft(a, b, q) {
  let u = 0, o = 1; for (const [s, d, l, r] of [[a.x, b.x - a.x, q[0] + KLEIN, q[1] - KLEIN], [a.y, b.y - a.y, q[2] + KLEIN, q[3] - KLEIN]]) { if (Math.abs(d) < 1e-9) { if (s <= l || s >= r) return false; continue; } const t1 = (l - s) / d, t2 = (r - s) / d; u = Math.max(u, Math.min(t1, t2)); o = Math.min(o, Math.max(t1, t2)); if (u >= o) return false; } return true;
}
const drin = (p, q, m = 0) => p.x > q[0] - m && p.x < q[1] + m && p.y > q[2] - m && p.y < q[3] + m;
export class Band {
  constructor(paar) { this.bloecke = paar.strecke.BLOECKE; this.zug = null; this.weg = []; this.punkte = []; this.l = 0; }
  // Den Weg an die neuen Orte der beiden anpassen
  lege(a, b) {
    const A = { x: a.x, y: a.y + .4 }, B = { x: b.x, y: b.y + .4 }, W = this.weg, P = () => [A, ...W, B]; let p = P();
    for (let i = 1; i < p.length - 1; i++) if (dreh(p[i - 1], p[i], p[i + 1]) * p[i].s <= 0) { W.splice(i - 1, 1); p = P(); i = 0; }
    for (let n = 0; n < 8; n++) {
      let neu = null; p = P(); for (let i = 0; i < p.length - 1 && !neu; i++) for (const q of this.bloecke) { if (!trifft(p[i], p[i + 1], q)) continue;
        const e = [[q[0] - DICK, q[3] + DICK], [q[1] + DICK, q[3] + DICK], [q[0] - DICK, q[2] - DICK], [q[1] + DICK, q[2] - DICK]].map(([x, y]) => ({ x, y })).filter(c => !this.bloecke.some(o => drin(c, o)) && laenge(c, p[i]) > .02 && laenge(c, p[i + 1]) > .02).sort((c, d) => laenge(p[i], c) + laenge(c, p[i + 1]) - laenge(p[i], d) - laenge(d, p[i + 1]))[0]; if (e) { e.s = Math.sign(dreh(p[i], e, p[i + 1])) || 1; neu = [i, e]; break; } }
      if (!neu) break; W.splice(neu[0], 0, neu[1]);
    }
    p = this.punkte = P(); this.l = 0; for (let i = 1; i < p.length; i++) this.l += laenge(p[i - 1], p[i]);
  }
  // Wohin das Band an Platz i zieht, und wie viel davon bis zur nächsten Ecke übrig ist
  ende(i) { const p = this.punkte, n = p.length - 1, [k, z] = i ? [p[n], p[n - 1]] : [p[0], p[1]]; return { x: z.x, y: z.y, l: Math.max(.35, LANG - this.l + laenge(k, z)), ecke: n > 1 }; }
}
