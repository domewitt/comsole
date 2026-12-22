/* Handshake: eine kleine Singstimme, ganz gerechnet, für das Beispiel. Kein Sprecher, keine Aufnahme:
   Ein Stimmton und Rauschen laufen durch fünf Resonanzen, die von Laut zu Laut wandern (Formantsynthese nach Klatt).
   Eine Silbe ist ein Wort in Lautschrift, z. B. "f R OY": Mitlaute vor dem Selbstlaut liegen vor dem Schlag, der Selbstlaut trägt die Note. */
'use strict';
const Singstimme = (() => {
// Selbstlaute: Resonanzen in Hertz, bei Doppellauten Anfang und Ende
const V = { a: [[730, 1250, 2550]], A: [[760, 1180, 2550]], e: [[380, 2150, 2750]], E: [[560, 1800, 2550]], i: [[280, 2250, 3000]], I: [[380, 1950, 2600]], o: [[390, 780, 2500]], O: [[560, 980, 2500]], u: [[300, 720, 2350]], U: [[390, 950, 2350]], '@': [[480, 1500, 2500]], '6': [[620, 1250, 2500]], y: [[280, 1700, 2150]], '2': [[380, 1500, 2200]], '9': [[540, 1450, 2350]], aI: [[740, 1250, 2550], [380, 2000, 2650]], aU: [[740, 1200, 2550], [400, 850, 2400]], OY: [[540, 900, 2450], [360, 1900, 2500]] };
// Mitlaute: Dauer, Resonanzen, Stimme, Hauch durch die Resonanzen, Zischen [Mitte, Breite, Stärke]
const K = { m: [0.095, [250, 1050, 2200], 0.6], n: [0.08, [260, 1550, 2550], 0.6], N: [0.07, [270, 2000, 2700], 0.7], l: [0.065, [340, 1250, 2700], 0.6], R: [0.07, [450, 1150, 2100], 0.55, 0.1], v: [0.06, [270, 950, 2250], 0.32, 0, [6000, 5000, 0.05]], j: [0.06, [270, 2250, 2950], 0.5], z: [0.075, [280, 1500, 2550], 0.28, 0, [6800, 2600, 0.16]],
  s: [0.11, [320, 1550, 2550], 0, 0, [7200, 2600, 0.34]], S: [0.12, [320, 1700, 2450], 0, 0, [3300, 1600, 0.42]], f: [0.12, [320, 1100, 2300], 0, 0.1, [7500, 6000, 0.3]], C: [0.09, [300, 2150, 2900], 0, 0, [4000, 1500, 0.26]], x: [0.09, [560, 1150, 2400], 0, 0.42, [1500, 700, 0.12]], h: [0.055, null, 0, 0.3] };
// Verschlusslaute: Pause, Knall [Mitte, Breite, Stärke], Hauch danach, Ort der Resonanzen, stimmhaft
const P = { p: [0.06, [900, 900, 0.5], 0.035, [300, 850, 2200]], t: [0.055, [4600, 2600, 0.6], 0.04, [320, 1750, 2700]], k: [0.055, [2000, 1000, 0.65], 0.045, [320, 1900, 2350]], b: [0.05, [800, 800, 0.3], 0, [280, 850, 2200], 1], d: [0.045, [3800, 2200, 0.32], 0, [300, 1700, 2650], 1], g: [0.05, [1800, 900, 0.35], 0, [300, 1850, 2350], 1] };
const SR = 44100, zerlege = (s) => s.split(' ').flatMap((x) => (x === 'ts' ? ['t', 's'] : x === 'pf' ? ['p', 'f'] : [x]));
/* silben: [{ t: Sekunden des Schlags, d: Dauer, hz, laute: 'f R OY', ende: true = danach Luft }] → { ton: Float32Array, von: [Beginn jeder Silbe] } */
function singe(silben, dauer, { groesse = 1, hauch = 0.05, vibrato = 0.012 } = {}) {
  const n = Math.ceil(dauer * SR), aus = new Float32Array(n), R = 220, m = Math.ceil(n / R) + 2, von = [];
  // Steuerkurven alle 5 ms: Resonanzen, Stimme, Hauch, Zischen
  const F = [0, 1, 2].map(() => new Float32Array(m)), st = new Float32Array(m), ha = new Float32Array(m), zi = new Float32Array(m), zm = new Float32Array(m).fill(5000), zb = new Float32Array(m).fill(2000), hz = new Float32Array(m), da = new Uint8Array(m);
  const setze = (a, b, f0, f1, s, h, z, ton) => { for (let i = Math.max(0, Math.round(a * SR / R)); i < b * SR / R && i < m; i++) { const u = b > a ? Math.max(0, Math.min(1, (i * R / SR - a) / (b - a))) : 0; for (let k = 0; k < 3; k++) F[k][i] = f0[k] + (f1[k] - f0[k]) * u; st[i] = s; ha[i] = h || 0; zi[i] = z ? z[2] : 0; if (z) { zm[i] = z[0]; zb[i] = z[1]; } hz[i] = ton; da[i] = 1; } };
  const lang = (x) => (P[x] ? P[x][0] + 0.012 + P[x][2] : V[x] ? 0.08 : K[x][0]);
  silben.forEach((s, si) => {
    const l = zerlege(s.laute), vi = l.findIndex((x) => V[x]), vok = V[l[vi]], vor = l.slice(0, vi), nach = l.slice(vi + 1), w = silben[si + 1], grenze = w ? w.t - zerlege(w.laute).slice(0, zerlege(w.laute).findIndex((x) => V[x])).reduce((a, x) => a + lang(x), 0) : dauer;
    let ende = Math.min(s.t + s.d * (s.ende ? 0.86 : 1), grenze), t = s.t - vor.reduce((a, x) => a + lang(x), 0); von.push(t); const nl = nach.reduce((a, x) => a + lang(x), 0), ve = Math.max(s.t + 0.06, ende - nl);
    const mit = (x, ort) => { if (V[x]) { setze(t, t + 0.08, ort, V[x][0], 0.85, hauch, null, s.hz); t += 0.08; } else if (P[x]) { const [p, kn, h, f, laut] = P[x]; setze(t, t + p, f, f, laut ? 0.12 : 0, 0, null, s.hz); setze(t + p, t + p + 0.012, f, f, laut ? 0.2 : 0, 0, kn, s.hz); if (h) setze(t + p + 0.012, t + p + 0.012 + h, f, ort, 0, 0.3, null, s.hz); t += p + 0.012 + h; } else { const [d, f, laut, h, z] = K[x]; setze(t, t + d, f || ort, f || ort, laut, h, z, s.hz); t += d; } };
    for (const x of vor) mit(x, vok[0]); const f0 = vok[0], f1 = vok[1]; if (f1) { const k = Math.max(t + 0.05, ve - 0.16); setze(t, k, f0, f0, 1, hauch, null, s.hz); setze(k, ve, f0, f1, 1, hauch, null, s.hz); } else setze(t, ve, f0, f0, 1, hauch, null, s.hz); t = ve; for (const x of nach) mit(x, f1 || f0);
  });
  // Lücken: Resonanzen halten, Stimme schweigt. Dann glätten, damit die Laute ineinander gleiten
  let h0 = 0; for (let i = 0; i < m; i++) if (da[i]) h0 = i; else { for (const f of F) f[i] = f[h0] || 500; hz[i] = hz[h0] || 200; zm[i] = zm[h0]; zb[i] = zb[h0]; }
  const f = F.map((x) => { const y = Float32Array.from(x); for (let i = 0; i < m; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 4); j <= Math.min(m - 1, i + 4); j++) { s += x[j]; c++; } y[i] = s / c * groesse; } return y; }), weich = (x, k) => { const y = new Float32Array(m); for (let i = 0; i < m; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(m - 1, i + k); j++) { s += x[j]; c++; } y[i] = s / c; } return y; }, S = weich(st, 2), Ha = weich(ha, 1), Zi = weich(zi, 1), H = weich(hz, 5);
  // Resonanzen hintereinander, Zischen daneben
  const res = () => ({ a: 0, b: 0, c: 0, y1: 0, y2: 0 }), stelle = (r, fr, bw) => { r.c = -Math.exp(-2 * Math.PI * bw / SR); r.b = 2 * Math.exp(-Math.PI * bw / SR) * Math.cos(2 * Math.PI * fr / SR); r.a = 1 - r.b - r.c; }, lauf = (r, x) => { const y = r.a * x + r.b * r.y1 + r.c * r.y2; r.y2 = r.y1; r.y1 = y; return y; }, k = [res(), res(), res(), res(), res()], zisch = res(); stelle(k[3], 3500 * groesse, 250); stelle(k[4], 4500 * groesse, 300);
  let ph = 0, vorig = 0, tief = 0, zufall = 1, alt = 0; const rausch = () => { zufall = (zufall * 16807) % 2147483647; return zufall / 1073741823.5 - 1; };
  for (let i = 0; i < n; i++) {
    const j = (i / R) | 0, u = i / R - j, g = (x) => x[j] + (x[j + 1] - x[j]) * u; if (i % 32 === 0) { stelle(k[0], g(f[0]), 80); stelle(k[1], g(f[1]), 80); stelle(k[2], g(f[2]), 110); stelle(zisch, zm[j], zb[j]); }
    const ton = g(H) * (1 + vibrato * Math.sin(i / SR * 2 * Math.PI * 5.3) * Math.min(1, g(S))); ph += ton / SR; if (ph >= 1) ph -= 1; const o = 0.62, p = ph < o ? (ph / o) ** 2 * (1 - ph / o) * 6.75 : 0, puls = p - alt; alt = p;   // Ableitung des Luftstroms zwischen den Stimmlippen
    const r = rausch(); tief += (r - tief) * 0.5; let x = puls * 9 * g(S) + r * 0.18 * g(Ha) * (ph < o ? 1 : 0.5); for (const q of k) x = lauf(q, x); const hell = x - 0.72 * vorig; vorig = x; aus[i] = hell * 0.7 + lauf(zisch, r) * g(Zi) * 0.3;
  }
  let sp = 0; for (const x of aus) sp = Math.max(sp, Math.abs(x)); if (sp) for (let i = 0; i < n; i++) aus[i] *= 0.7 / sp; return { ton: aus, von };
}
// Wann beginnt jede Silbe? Die Mitlaute liegen vor dem Schlag
const dauerVon = (x) => (P[x] ? P[x][0] + 0.012 + P[x][2] : V[x] ? 0.08 : K[x][0]), beginn = (silben) => silben.map((s) => { const l = zerlege(s.laute); return s.t - l.slice(0, l.findIndex((x) => V[x])).reduce((a, x) => a + dauerVon(x), 0); });
return { singe, beginn };
})();
if (typeof module !== 'undefined') module.exports = Singstimme;
