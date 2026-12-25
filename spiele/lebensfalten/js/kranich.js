// Der Kranich, modular gefaltet: fünf Körperteile, jedes schlicht oder in einer von drei Faltungen.
// 4 × 4 × 4 × 4 × 4 = 1.024 Gestalten. Alles aus demselben Blatt: außen farbig, innen weiß.
import * as THREE from '../three.module.min.js';
import { Bogen, papier, mische, klemme, sanft } from './papier.js';

export const TEILE = {
  beine:   { name: 'Beine',   arten: [['Ohne', 'Der klassische Kranich. Er hüpft auf seiner Spitze.'], ['Feder', 'Zickzack gefaltet: springt doppelt so hoch.'], ['Stelzen', 'Lang und steif: steigt über Hindernisse.'], ['Krallen', 'Kurz und gespalten: hält sich an Wänden fest.']] },
  fluegel: { name: 'Flügel',  arten: [['Schlicht', 'Trägt ihn ein kleines Stück.'], ['Fächer', 'Gefältelt: gleitet weit und ruhig.'], ['Segel', 'Eine große Fläche: der Wind trägt ihn nach oben.'], ['Klinge', 'Doppelt gelegt und schmal: schneidet schnell durch die Luft.']] },
  leib:    { name: 'Leib',    arten: [['Schlicht', 'Leicht und unbeschwert.'], ['Panzer', 'Lagen übereinander: schwer, hält Schläge aus.'], ['Ballon', 'Aufgeblasen: federleicht, prallt ab.'], ['Grat', 'Gezackter Rücken: krallt sich im Sturm fest.']] },
  schwanz: { name: 'Schwanz', arten: [['Schlicht', 'Hält die Balance.'], ['Fächer', 'Bremst und schlägt noch einmal nach.'], ['Spirale', 'Ein gefalteter Streifen: federt Stürze ab.'], ['Gabel', 'Zwei Spitzen: schnell und wendig.']] },
  kopf:    { name: 'Kopf',    arten: [['Schlicht', 'Ein einzelner Knick.'], ['Keil', 'Stumpf und dick: faltet Papier zu Brücken.'], ['Haken', 'Lang gebogen: faltet Papier zu Federn.'], ['Krone', 'Kleiner Fächer: faltet Papier zu Segeln.']] },
};
export const ORTE = Object.keys(TEILE);
export const nummer = b => ORTE.reduce((s, o) => s * 4 + b[o], 0) + 1;
const G = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
const sp = p => [p[0], p[1], -p[2]];
const beide = (b, p, q, r, d, w) => b.tri(p, q, r, d, w).tri(sp(p), sp(q), sp(r), sp(d), w);

// Ziehharmonika-Fächer: ein Blatt, das um den Ursprung in Falten liegt. Zeigt entlang +z, geöffnet in der x/z-Ebene
function faecher(b, n, lang, von, bis, tief, form = () => 1) {
  const P = i => { const a = mische(von, bis, i / n), l = lang * form(i / n); return [Math.sin(a) * l, (i % 2 ? 1 : -1) * tief, Math.cos(a) * l]; }; for (let i = 0; i < n; i++) b.tri([0, 0, 0], P(i), P(i + 1), [0, 1, 0], .008); return b;
}
// Gefalteter Streifen im Zickzack nach unten
function zickzack(b, n, h, r, br, ende = 1) { for (let j = 0; j < n; j++) { const k = j / n, l = (j + 1) / n, x = (j % 2 ? r : -r) * mische(1, ende, k), x2 = (j % 2 ? -r : r) * mische(1, ende, l), w = br * mische(1, ende, k), w2 = br * mische(1, ende, l), d = [0, j % 2 ? -1 : 1, 0]; b.vier([x, -h * k, w], [x, -h * k, -w], [x2, -h * l, -w2], [x2, -h * l, w2], d, .008); } return b; }
// Längs gefalteter Stab: dreikantig, läuft spitz zu
function stab(b, h, w, oben = .3) { const m = -h * oben; for (const s of [1, -1]) { b.tri([0, .02, 0], [w, m, 0], [-w * .4, m, w * .9 * s], [1, 0, s], .01).tri([w, m, 0], [-w * .4, m, w * .9 * s], [0, -h, 0], [1, 0, s], .01); } return b.tri([0, .02, 0], [-w * .4, m, w * .9], [-w * .4, m, -w * .9], [-1, 0, 0], .01).tri([0, -h, 0], [-w * .4, m, w * .9], [-w * .4, m, -w * .9], [-1, 0, 0], .01); }

export class Kranich {
  constructor(farbe = '#b5301f') { this.wurzel = G(); this.papier = papier(farbe); this.kante = new THREE.LineBasicMaterial({ color: '#ffe9dc', transparent: true, opacity: .2 }); this.zeit = 0; this.weg = 0; this.gier = -.5; this.offen = this.klein = 0; this.p = {}; this.bau = { beine: 0, fluegel: 0, leib: 0, schwanz: 0, kopf: 0 }; this.auf = {}; this.t = {}; this.falte(this.bau, true); }
  netz(b) { return b.netz(this.papier, this.kante); }
  // Neu falten. Geänderte Teile klappen erst zu und dann in neuer Form auf
  falte(neu, sofort) { this.ziel = { ...this.bau, ...neu }; for (const o of ORTE) { if (sofort) { this.bau[o] = this.ziel[o]; this.auf[o] = 1; } else if (this.bau[o] !== this.ziel[o]) this.auf[o] = Math.min(this.auf[o], .999); } if (sofort) this.baue(); }
  baue() {
    this.wurzel.traverse(o => o.geometry?.dispose()); this.wurzel.clear(); const t = this.t = {}, B = this.bau, R = t.leib = G(); this.wurzel.add(R);
    // ---------- Leib: Raute mit Buckel
    const l = t.rumpf = G(); R.add(l); const b = new Bogen(3), F = [.31, .03, 0], H = [-.31, .03, 0], D = [0, -.24, 0], L = [0, .01, .125], T = [0, .19, 0];
    if (B.leib === 2) {                          // Ballon: die klassische Wasserbombe, prall
      const n = 8, r = .235, K = (j, i) => { const a = (i + (j % 2) * .5) / n * Math.PI * 2, y = [-.27, -.17, 0, .17, .25][j], q = [0, .72, 1.05, .74, 0][j]; return [Math.cos(a) * r * q * 1.12, y - .01, Math.sin(a) * r * q]; };
      for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n, d = K(2, i), g = j % 2; const q = [K(j, i), K(j, e), K(j + 1, i), K(j + 1, e)]; b.tri(q[0], q[1], g ? q[3] : q[2], [d[0], (j - 1.5) * .2, d[2]], .03).tri(g ? q[0] : q[1], q[2], q[3], [d[0], (j - 1.5) * .2, d[2]], .03); }
    } else { beide(b, F, L, D, [1, -1, 1]); beide(b, L, H, D, [-1, -1, 1]); beide(b, F, T, L, [1, 1, 1]); beide(b, T, H, L, [-1, 1, 1]); }
    if (B.leib === 1) for (let j = 0; j < 4; j++) { const x = .20 - j * .115, w = .15 + Math.sin((j + .6) / 4 * 3.1) * .035, y = .13 + Math.sin((j + .7) / 4 * 3.1) * .10, v = .10; beide(b, [x + .05, y, 0], [x - v, y + .035, 0], [x + .01, -.02, w], [.3, 1, 1], .02); beide(b, [x - v, y + .035, 0], [x + .01, -.02, w], [x - v * 1.05, -.03, w + .022], [-.2, 1, 1], .02); beide(b, [x + .01, -.02, w], [x - v * 1.05, -.03, w + .022], [x - .03, -.19, w * .42], [0, -.4, 1], .02); }
    if (B.leib === 3) for (let j = 0; j < 5; j++) { const x = .20 - j * .095, h = [.13, .20, .24, .20, .13][j], y = .19 - Math.abs(x) * .52; beide(b, [x + .055, y - .03, 0], [x - .055, y - .03, .032], [x - .07, y + h, 0], [0, 0, 1], .01); }
    l.add(this.netz(b));
    // ---------- Hals und Kopf
    t.hals = G(.18, .02, 0); R.add(t.hals); const h = new Bogen(17), hu = [.115, -.005, 0], hh = [-.075, .045, 0], hs = [.0, .01, .038], sz = [.30, .60, 0]; beide(h, hu, hs, sz, [1, -.5, 1], .012); beide(h, hh, hs, sz, [-1, .5, 1], .012); t.hals.add(this.netz(h));
    t.kopf = G(.285, .575, 0); t.hals.add(t.kopf); const k = new Bogen(19);
    if (B.kopf === 0) { beide(k, [-.03, -.045, .008], [.02, .035, 0], [.245, -.085, 0], [0, .6, 1], .01); beide(k, [-.03, -.045, .008], [.03, -.045, .012], [.245, -.085, 0], [0, -1, 1], .01); }
    if (B.kopf === 1) { beide(k, [-.04, -.05, .02], [.0, .06, 0], [.10, .03, .045], [0, 1, 1]); beide(k, [-.04, -.05, .02], [.10, .03, .045], [.085, -.075, .035], [0, -.3, 1]); beide(k, [0, .06, 0], [.10, .03, .045], [.185, .01, 0], [.4, 1, .5]); beide(k, [.10, .03, .045], [.185, .01, 0], [.085, -.075, .035], [1, 0, 1]); beide(k, [.185, .01, 0], [.085, -.075, .035], [.165, -.085, 0], [1, -.6, .5]); }
    if (B.kopf === 2) { beide(k, [-.03, -.045, .012], [.02, .04, 0], [.19, .045, .012], [0, .6, 1]); beide(k, [-.03, -.045, .012], [.04, -.03, .016], [.19, .045, .012], [0, -1, 1]); beide(k, [.17, .062, 0], [.19, .018, .014], [.345, -.12, 0], [.5, .8, 1], .01); beide(k, [.17, .062, 0], [.12, .02, .018], [.19, .018, .014], [0, .5, 1], .01); }
    if (B.kopf === 3) { beide(k, [-.03, -.045, .008], [.02, .035, 0], [.225, -.075, 0], [0, .6, 1], .01); beide(k, [-.03, -.045, .008], [.03, -.045, .012], [.225, -.075, 0], [0, -1, 1], .01); const f = new Bogen(5); faecher(f, 6, .20, -.62, .62, .014); const m = this.netz(f), g = G(.0, .02, 0); m.rotation.set(-Math.PI / 2, 0, 0); m.rotation.order = 'XYZ'; const q = G(); q.add(m); q.rotation.z = .55; q.rotation.y = 0; g.add(q); t.kopf.add(g); }
    t.kopf.add(this.netz(k));
    // ---------- Schwanz
    t.schwanz = G(-.18, .02, 0); R.add(t.schwanz); const s = new Bogen(29), spitze = (z, x, y, w) => { b2(s, [-.115, -.005, z * .2], [0, .01, .038 + z * .3], [x, y, z], w); b2(s, [.075, .045, z * .2], [0, .01, .038 + z * .3], [x, y, z], w); }, b2 = (q, a, c, d) => { q.tri(a, c, d, [a[0] * 5, 0, 1], .012); q.tri([a[0], a[1], -a[2]], [c[0], c[1], -.038], d, [a[0] * 5, 0, -1], .012); };
    if (B.schwanz === 0) spitze(0, -.40, .56); if (B.schwanz === 3) { for (const z of [1, -1]) { const a = [.02, .04, .0], c = [-.09, -.01, .0], m = [-.12, .10, .05 * z], e = [-.78, .30, .24 * z]; s.tri(a, m, e, [0, 1, z * .5], .01).tri(c, m, e, [-.2, -1, z * .5], .01); } }
    if (B.schwanz === 1) { faecher(s, 10, .60, -.95, .95, .022, u => 1 - Math.abs(u - .5) * .25); } if (B.schwanz === 2) { zickzack(s, 11, .62, .06, .062, .35); }
    const sm = this.netz(s), sg = G(); sg.add(sm); if (B.schwanz === 1) { sm.rotation.y = -Math.PI / 2; sg.rotation.z = -.55; } if (B.schwanz === 2) sg.rotation.z = -2.25; t.schwanz.add(sg);
    // ---------- Flügel
    for (const [N, z] of [['L', 1], ['R', -1]]) {
      const w = t['fl' + N] = G(0, .05, .035 * z), i = G(); i.scale.z = z; w.add(i); R.add(w); const c = new Bogen(37 + z), o = [0, 1, 0];
      if (B.fluegel === 0) c.vier([.26, 0, 0], [.0, .03, 0], [.02, .05, .46], [.17, .005, .42], o, .02).vier([.0, .03, 0], [-.26, 0, 0], [-.18, .005, .40], [.02, .05, .46], o, .02).tri([.17, .005, .42], [.02, .05, .46], [-.05, 0, .92], o, .012).tri([.02, .05, .46], [-.18, .005, .40], [-.05, 0, .92], o, .012);
      if (B.fluegel === 1) { const n = 9, P = (j, u) => { const v = j / n, x0 = mische(.26, -.27, v), a = mische(.08, -1.05, v), l = .98 - Math.abs(v - .38) * .32; return [x0 + Math.sin(a) * l * u, (j % 2 ? 1 : -1) * .026 * (.25 + u), Math.cos(a) * l * u]; }; for (let j = 0; j < n; j++) c.vier(P(j, 0), P(j + 1, 0), P(j + 1, 1), P(j, 1), o, .006); }
      if (B.fluegel === 2) { const A = [.28, 0, 0], E = [-.30, 0, 0], M = [.02, .03, 0], V = [.27, .0, .62], X = [-.42, -.01, .66], Y = [.0, .075, .70], Z1 = [.04, -.02, 1.22], Z2 = [-.30, -.03, 1.16]; c.vier(A, M, Y, V, o, .035).vier(M, E, X, Y, o, .035).tri(V, Y, Z1, o, .02).tri(Y, X, Z2, o, .02).tri(Y, Z1, Z2, o, .02); }
      if (B.fluegel === 3) { const q = (d, k) => { c.tri([.24, d, 0], [-.10, d + .03, .02], [-.02 - k, d + .035, .55], o, .008).tri([.24, d, 0], [-.02 - k, d + .035, .55], [.14 - k, d, .50], o, .008).tri([.14 - k, d, .50], [-.02 - k, d + .035, .55], [-.40 - k, d, 1.28], o, .008).tri([-.10, d + .03, .02], [-.20, d, .04], [-.02 - k, d + .035, .55], o, .008).tri([-.20, d, .04], [-.02 - k, d + .035, .55], [-.40 - k, d, 1.28], o, .006); }; q(.014, 0); q(-.012, .07); }
      i.add(this.netz(c));
    }
    // ---------- Beine
    if (B.beine) for (const [N, z] of [['L', 1], ['R', -1]]) {
      const [ob, un] = [, [.17, .30], [.36, .46], [.15, .17]][B.beine]; this.ober = ob; this.unter = un; const o = t['bein' + N] = G(-.02, -.13, .065 * z), q = new Bogen(43); R.add(o); stab(q, ob + .01, B.beine === 3 ? .055 : .038); o.add(this.netz(q)); const kn = t['knie' + N] = G(0, -ob, 0); o.add(kn);
      const u = new Bogen(47); if (B.beine === 1) zickzack(u, 9, un, .052, .034); else stab(u, un, B.beine === 3 ? .038 : .02, .15); const um = t['unter' + N] = this.netz(u); kn.add(um); const f = t['fuss' + N] = G(0, -un, 0), e = new Bogen(53); kn.add(f);
      if (B.beine === 3) for (const a of [-.6, 0, .6, Math.PI]) { const x = Math.cos(a), y = Math.sin(a), g = a > 3 ? .09 : .15; for (const s2 of [1, -1]) e.tri([0, .03, 0], [x * g * .6 - y * .022 * s2, .012, y * g * .6 + x * .022 * s2], [x * g, -.004, y * g], [-y * s2, .6, x * s2], .01); } else for (const s2 of [1, -1]) e.tri([-.045, .003, 0], [.0, .016, .045 * s2], [.135, .003, 0], [0, 1, 0], .01);
      f.add(this.netz(e));
    }
    this.hy = null;
  }
  // z: { boden, vx, vy, blick, offen, klein, stauch, dreh }
  bewege(dt, z) {
    this.zeit += dt; const zu = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), B = this.bau; let neu = false; // Falten: zu, tauschen, auf
    for (const o of ORTE) { if (B[o] !== this.ziel[o]) { this.auf[o] -= dt * 5; if (this.auf[o] <= 0) { this.auf[o] = 0; B[o] = this.ziel[o]; neu = true; } } else this.auf[o] = Math.min(1, this.auf[o] + dt * 3.2); } if (neu) this.baue();
    const t = this.t, A = o => Math.max(.02, sanft(this.auf[o])); this.offen = zu(this.offen, z.offen ? 1 : 0, 9); this.klein = zu(this.klein, z.klein ? 1 : 0, 12); const of = sanft(this.offen), kl = sanft(this.klein), v = Math.abs(z.vx || 0), lauf = klemme(v / 3), boden = z.boden !== false, st = klemme(z.stauch || 0), atem = Math.sin(this.zeit * 1.7); this.weg += v * dt * (B.beine === 2 ? 2 : B.beine ? 3.6 : 4.2); const s = Math.sin(this.weg), c = Math.cos(this.weg);
    const nah = Math.cos(this.gier), ruhe = [.62, .55, .60, .30][B.fluegel]; // Der nahe Flügel hängt tiefer, so sieht man seine Oberseite
    const Z = { flug: ruhe + atem * .025 - lauf * .1, hals: atem * .015 - lauf * .12, kopf: 0, leib: -lauf * .05, schw: 0, beinL: .34 + s * .6 * lauf, beinR: .34 - s * .6 * lauf, knieL: -.62 - klemme(c) * .8 * lauf, knieR: -.62 - klemme(-c) * .8 * lauf }; if (B.beine === 2) { Z.beinL -= .12; Z.beinR -= .12; Z.knieL += .2; Z.knieR += .2; }
    if (!boden) Object.assign(Z, { beinL: -.7, beinR: -.85, knieL: -.3, knieR: -.4, flug: z.vy > 0 ? .1 : .9 });
    Z.flug = mische(Z.flug, .16 + Math.sin(this.zeit * 2.6) * .05, of); Z.hals = mische(Z.hals, -.42, of); Z.kopf = mische(Z.kopf, .28, of); Z.schw = mische(Z.schw, .35, of);
    Z.flug = mische(Z.flug, -1.18, kl); Z.hals = mische(Z.hals, .95, kl); Z.kopf = mische(Z.kopf, -2.1, kl); Z.schw = mische(Z.schw, -.55, kl); for (const n of ['L', 'R']) { Z['bein' + n] = mische(Z['bein' + n], 1.25, kl); Z['knie' + n] = mische(Z['knie' + n], -2.4, kl); } if (st) { Z.beinL += st * .7; Z.beinR += st * .7; Z.knieL -= st * 1.3; Z.knieR -= st * 1.3; }
    const q = this.p; for (const k in Z) q[k] = q[k] == null ? Z[k] : zu(q[k], Z[k], 13); const as = .30 * (1 - of) * (1 - kl) * nah;
    for (const [N, z2] of [['L', 1], ['R', -1]]) { const w = t['fl' + N]; w.rotation.x = -(q.flug - as * z2) * z2; const e = A('fluegel'); w.scale.set(e, 1, mische(.3, 1, e) * mische(1, .72, kl)); }
    t.rumpf.scale.set(1, A('leib'), mische(.4, 1, A('leib'))); t.hals.rotation.z = q.hals; t.kopf.rotation.z = q.kopf - q.hals * .35; t.kopf.scale.setScalar(A('kopf')); t.schwanz.rotation.z = -q.schw; t.schwanz.scale.set(A('schwanz'), A('schwanz'), 1); t.leib.rotation.set(of * .30 * nah, 0, q.leib);
    let h = .24, hopp = 0; if (B.beine) { const de = A('beine') * (B.beine === 1 ? 1 - st * .5 + (boden ? 0 : klemme((z.vy || 0) * .03, 0, .4)) : 1), tief = (a, k) => .135 + this.ober * Math.cos(a) + this.unter * de * Math.cos(a + k); h = boden ? Math.max(.24, tief(q.beinL, q.knieL), tief(q.beinR, q.knieR)) : .5; for (const N of ['L', 'R']) { t['bein' + N].rotation.z = q['bein' + N] - q.leib; t['knie' + N].rotation.z = q['knie' + N]; t['unter' + N].scale.y = de; t['fuss' + N].position.y = -this.unter * de; t['fuss' + N].rotation.z = -(q['bein' + N] + q['knie' + N]); } } else hopp = Math.abs(s) * .13 * lauf;
    this.hy = this.hy == null ? h : zu(this.hy, h, 20); t.leib.position.y = this.hy + hopp; this.gier = zu(this.gier, z.dreh ?? (z.blick < 0 ? Math.PI + .5 : -.5), 11); this.wurzel.rotation.y = this.gier;
  }
}
