/* Probenraum: das Gerüst eines Songs. Reine Rechnung ohne Browser, läuft auch im Prüfstand (Node).
   p = Takt · 16 + Schritt. Ein kurzer Takt (3/4, 2/4-Einschub) nutzt nur seine ersten takt.n Schritte. */
'use strict';
const Geruest = (() => {
const mod12 = (x) => ((x % 12) + 12) % 12;
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const AKK_ART = { '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dim: [0, 3, 6], aug: [0, 4, 8], sus2: [0, 2, 7], sus4: [0, 5, 7], dim7: [0, 3, 6, 9], hdim7: [0, 3, 6, 10], min6: [0, 3, 7, 9], maj6: [0, 4, 7, 9], minmaj7: [0, 3, 7, 11] };
// Farben, die nur von Hand gewählt werden. Das Gehör meldet sie nicht, darum stehen sie getrennt
const AKK_FARBE = { add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], '9': [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], min9: [0, 3, 7, 10, 14], '7sus4': [0, 5, 7, 10] };
const intervalle = (a) => (a.q && (AKK_ART[a.q] || AKK_FARBE[a.q])) || [0, a.m ? 3 : 4, 7];
const PROFIL_DUR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const PROFIL_MOLL = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
function korrelation(a, b) {
  const ma = a.reduce((s, x) => s + x, 0) / 12, mb = b.reduce((s, x) => s + x, 0) / 12; let z = 0, na = 0, nb = 0;
  for (let i = 0; i < 12; i++) { z += (a[i] - ma) * (b[i] - mb); na += (a[i] - ma) ** 2; nb += (b[i] - mb) ** 2; }
  return z / Math.sqrt(na * nb || 1);
}
function findeTonart(chroma) {
  let best = { r: 0, moll: false }, wert = -2;
  for (let r = 0; r < 12; r++) for (const moll of [false, true]) {
    const p = (moll ? PROFIL_MOLL : PROFIL_DUR).map((_, i) => (moll ? PROFIL_MOLL : PROFIL_DUR)[mod12(i - r)]);
    const k = korrelation(chroma, p); if (k > wert) { wert = k; best = { r, moll }; }
  }
  return best;
}
const letzterSchlag = (z) => { for (let i = z.length - 1; i > 0; i--) if (z[i] - z[i - 1] > 0.05) return z[i] - z[i - 1]; return 0.5; };
const zeitBei = (z, p) => { const i = Math.floor(p / 4), n = z.length - 1; return i >= n ? z[n] + (p / 4 - n) * letzterSchlag(z) : i < 0 ? z[0] + p / 4 * (z[1] - z[0]) : z[i] + (p / 4 - i) * (z[i + 1] - z[i]); };
const posBei = (z, t) => {
  const n = z.length - 1; if (t <= z[0]) return (t - z[0]) / (z[1] - z[0]) * 4; if (t >= z[n]) return (n + (t - z[n]) / letzterSchlag(z)) * 4;
  let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (z[m] <= t) a = m; else b = m; }
  return (a + (t - z[a]) / (z[a + 1] - z[a])) * 4;
};
const taktSchritte = (t) => t?.n || 16;
const aufSchritt = (takte, p) => { p = Math.round(p); const i = Math.floor(p / 16); return p - i * 16 >= taktSchritte(takte[i]) ? (i + 1) * 16 : p; };
const lagen = (t) => t.p || (t.c.length > 1 ? [0, 8] : [0]);
function akkordIndex(t, s) { const p = lagen(t); let i = 0; while (i + 1 < p.length && p[i + 1] <= s) i++; return i; }
function wechselNach(t, s) { for (const x of lagen(t)) if (x > s) return x; return 16; }
const RASTER = { kurz: 2.5, ohneEins: 0.35, falscheEins: 1, art: 1.15 };
function taktRaster(T, o = RASTER) {
  // Lücken füllen, Doppelschläge entfernen (Maß: mittlerer Abstand der Nachbarschaft)
  const roh = T.beats, ab = roh.slice(1).map((t, i) => t - roh[i]), b = [];
  const nah = (i) => median(ab.slice(Math.max(0, i - 8), i + 9));
  roh.forEach((t, i) => {
    if (i && t - b[b.length - 1] < 0.6 * nah(i - 1)) return;
    if (i) { const m = nah(i - 1), a = b[b.length - 1], k = Math.round((t - a) / m); if (k > 1 && k <= 8 && Math.abs((t - a) / k - m) < 0.2 * m) for (let j = 1; j < k; j++) b.push(a + (t - a) * j / k); }
    b.push(t);
  });
  const n = b.length, eins = new Uint8Array(n);
  let k = 0; for (const d of T.downbeats) { while (k + 1 < n && Math.abs(b[k + 1] - d) <= Math.abs(b[k] - d)) k++; if (Math.abs(b[k] - d) < 0.07) eins[k] = 1; }
  const versuche = (M) => {
    let vor = new Array(M).fill(0); const zur = [];
    for (let i = 0; i < n; i++) {
      const neu = new Array(M).fill(-1e9), z = new Int8Array(M);
      for (let q = 0; q < M; q++) {
        if (!i) { neu[q] = 0; z[q] = -1; }
        else if (q) { neu[q] = vor[q - 1]; z[q] = q - 1; }
        else for (let v = 0; v < M; v++) { const w = vor[v] - (v === M - 1 ? 0 : o.kurz); if (w > neu[0]) { neu[0] = w; z[0] = v; } }
        neu[q] += q ? (eins[i] ? -o.falscheEins : 0) : (eins[i] ? 1 : -o.ohneEins);
      }
      vor = neu; zur.push(z);
    }
    let q = vor.indexOf(Math.max(...vor)); const wert = vor[q], pos = new Int8Array(n);
    for (let i = n - 1; i >= 0; i--) { pos[i] = q; q = zur[i][q]; }
    return { wert, pos, M };
  };
  // Je Takt gewertet hätte 3/4 mehr Einsen zu holen: auf Schläge bezogen vergleichen, 4/4 leicht bevorzugt
  const v4 = versuche(4), v3 = versuche(3), erg = v3.wert * 3 > v4.wert * 4 * o.art ? v3 : v4;
  const an = []; for (let i = 0; i < n; i++) if (erg.pos[i] === 0) an.push(i);
  const zeiten = [], laengen = [], rund = (t) => Math.round(t * 1000) / 1000;
  for (let t = 0; t + 1 < an.length; t++) { const l = an[t + 1] - an[t]; laengen.push(l); for (let j = 0; j < 4; j++) zeiten.push(rund(b[Math.min(an[t] + j, an[t + 1])])); }
  if (an.length) zeiten.push(rund(b[an[an.length - 1]]));
  return { zeiten, laengen, art: erg.M };
}
const WURZEL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function ausHarte(v) {
  const m = /^([A-G])([#b]?):?([a-z0-9]*)/.exec(v || ''); if (!m) return null;
  const r = mod12(WURZEL[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)), q = m[3] || 'maj';
  const moll = /^(min|dim|hdim)/.test(q), a = { r, m: moll ? 1 : 0 };
  if (AKK_ART[q]) a.q = q;
  return a;
}
function leiterVon(tonart) { return new Set((tonart.moll ? [0, 2, 3, 5, 7, 8, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).map((x) => mod12(x + tonart.r))); }
const AKK_WAHL = { wdh: 0.8, fenster: 4, gewicht: 1, wechsel: 0.5, teil: 8, stelle: [0, 0, 0, 0], leiter: 0.15 };
function akkordeAusWahrsch(A, z, zahl, o = AKK_WAHL, laengen = null) {
  const NC = A.labels.length, T = A.wahrsch.length / NC, U = o.teil || 8, n8 = zahl * U, P = new Float32Array(n8 * NC);
  for (let j = 0; j < n8; j++) {
    const a = zeitBei(z, j * 16 / U) / A.frame, e = zeitBei(z, (j + 1) * 16 / U) / A.frame; let g = 0;
    for (let f = Math.max(0, Math.floor(a)); f < Math.min(T, Math.ceil(e)); f++) {
      const w = Math.min(e, f + 1) - Math.max(a, f); if (w <= 0) continue; g += w;
      for (let c = 0; c < NC; c++) P[j * NC + c] += w * A.wahrsch[f * NC + c];
    }
    if (g > 0) for (let c = 0; c < NC; c++) P[j * NC + c] /= g; else P[j * NC + NC - 1] = 1;
  }
  const klasse = A.labels.map((l) => { const a = ausHarte(l); return a ? a.r * 2 + a.m : -1; });
  const arg = (Q, j) => { let b = 0; for (let c = 1; c < NC; c++) if (Q[j * NC + c] > Q[j * NC + b]) b = c; return b; };
  let Q = P;
  if (o.wdh < 1 && zahl >= 2 * o.fenster) {
    const sig = Array.from({ length: n8 }, (_, j) => klasse[arg(P, j)]), F = o.fenster;
    const gilt = (t, q) => !laengen || q < U * laengen[t] / 4;
    const aehnlich = (i, k) => { let g = 0, m = 0; for (let t = 0; t < F; t++) for (let q = 0; q < U; q++) { const a = gilt(i + t, q), b = gilt(k + t, q); if (!a && !b) continue; m++; if (a && b && sig[(i + t) * U + q] === sig[(k + t) * U + q]) g++; } return g / m; };
    const passt = Array.from({ length: zahl }, () => new Set());
    for (let i = 0; i + F <= zahl; i++) for (let k = i + 1; k + F <= zahl; k++) if (aehnlich(i, k) >= o.wdh) for (let x = 0; x < F; x++) { passt[i + x].add(k + x); passt[k + x].add(i + x); }
    Q = new Float32Array(P);
    for (let t = 0; t < zahl; t++) {
      const mit = [...passt[t]]; if (!mit.length) continue;
      for (let q = 0; q < U; q++) { const j = t * U + q; for (let c = 0; c < NC; c++) { let m = 0; for (const k of mit) m += P[(k * U + q) * NC + c]; Q[j * NC + c] = P[j * NC + c] + o.gewicht * m / mit.length; } }
    }
  }
  // Tonart vorab: Akkorde aus der Tonleiter sind etwas wahrscheinlicher
  let fremd = null;
  if (o.leiter) {
    const ch = new Array(12).fill(0); for (let j = 0; j < n8; j++) for (let c = 0; c < NC; c++) { const w = Q[j * NC + c]; if (w > 0.05) { const a = ausHarte(A.labels[c]); if (a) for (const d of intervalle(a)) ch[mod12(a.r + d)] += w; } }
    const L = leiterVon(findeTonart(ch)); fremd = A.labels.map((l) => { const a = ausHarte(l); return a ? intervalle(a).filter((d) => !L.has(mod12(a.r + d))).length : 0; });
  }
  // Viterbi über die Achtel: log-Wahrscheinlichkeit, jeder Wechsel kostet o.wechsel, zwischen den Schlägen mehr als auf der Eins
  const kosten = Array.from({ length: U }, (_, q) => { const x = q * 8 / U; return o.wechsel + (o.stelle || [0, 0, 0, 0])[x === 0 ? 0 : x === 4 ? 1 : x % 2 === 0 ? 2 : 3]; });
  let vor = new Float32Array(NC); const zurueck = new Int16Array(n8 * NC);
  for (let j = 0; j < n8; j++) {
    let best = 0; for (let c = 1; c < NC; c++) if (vor[c] > vor[best]) best = c;
    const neu = new Float32Array(NC);
    for (let c = 0; c < NC; c++) {
      const bleiben = vor[c], wechseln = vor[best] - kosten[j % U], e = Math.log(Q[j * NC + c] + 1e-6) - (fremd ? o.leiter * fremd[c] : 0);
      if (j === 0 || bleiben >= wechseln) { neu[c] = bleiben + e; zurueck[j * NC + c] = c; } else { neu[c] = wechseln + e; zurueck[j * NC + c] = best; }
    }
    vor = neu;
  }
  let c = 0; for (let k = 1; k < NC; k++) if (vor[k] > vor[c]) c = k;
  const aus = new Array(n8); for (let j = n8 - 1; j >= 0; j--) { aus[j] = A.labels[c]; c = zurueck[j * NC + c]; }
  return aus;
}

/* ---------- Schlagzeiten glätten ----------
   Das Taktmodell rechnet in 20-ms-Schritten, die Schläge zittern deshalb. Eine Band, die dem Zittern folgt, klingt
   holprig. Je Schlag eine Ausgleichsgerade durch die Nachbarn; wo der Song wirklich schwankt (Rest groß), engeres Fenster. */
function glaette(b, weit = 8) {
  const n = b.length; if (n < 5) return b.slice();
  const an = (i, w) => {
    const a = Math.max(0, i - w), e = Math.min(n - 1, i + w); let g = new Array(e - a + 1).fill(1), s = 0, y = b[i], r = 0;
    for (let lauf = 0; lauf < 3; lauf++) {
      let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (let k = a; k <= e; k++) { const w0 = g[k - a] * (1 - Math.abs(k - i) / (w + 1)), x = k - i; sw += w0; sx += w0 * x; sy += w0 * b[k]; sxx += w0 * x * x; sxy += w0 * x * b[k]; }
      const d = sw * sxx - sx * sx; if (!d) return [b[i], 0]; s = (sw * sxy - sx * sy) / d; y = (sy - s * sx) / sw;
      const rest = []; for (let k = a; k <= e; k++) rest.push(Math.abs(b[k] - y - s * (k - i)));
      r = median(rest); const c = Math.max(0.012, 4 * r); g = rest.map((x) => (x < c ? (1 - (x / c) ** 2) ** 2 : 0));
    }
    return [y, r];
  };
  const aus = b.map((_, i) => { for (const w of [weit, 4, 2]) { const [y, r] = an(i, w); if (r < 0.011 && Math.abs(y - b[i]) < 0.03) return y; } return b[i]; });
  for (let i = 1; i < n; i++) if (aus[i] <= aus[i - 1] + 0.05) return b.slice();   // nie rückwärts
  return aus;
}
// Aus den Schlägen des Modells: Taktraster mit geglätteten Zeiten
// Das Taktnetz zählt manche Stellen halb oder doppelt so schnell wie den Rest. Der ganze Song bekommt eine Zählebene:
// die, in der die meiste Zeit gezählt wird. Zu weite Schläge werden geteilt, bei zu engen fällt jeder zweite (im 6/8: zwei von drei) weg.
function eineEbene(T) {
  const b = T.beats, n = b.length; if (n < 16) return T;
  const d = b.slice(1).map((t, i) => t - b[i]), lokal = d.map((_, i) => median(d.slice(Math.max(0, i - 4), i + 5)));
  let ref = 0, best = -1; for (const m of new Set(lokal.map((x) => Math.round(x * 50) / 50))) { let w = 0; for (let i = 0; i < d.length; i++) if (Math.abs(Math.log2(lokal[i] / m)) < 0.25) w += d[i]; if (m < 0.33) w *= 0.45; if (w > best) { best = w; ref = m; } }
  // stufe: > 1 = so oft teilen, < -1 = nur jeden wievielten behalten, 1 = passt
  let stufe = lokal.map((x) => { let g = 1, w = 0.2; for (const f of [1, 2, 3, 4]) for (const [q, wert] of [[f, f], [1 / f, -f]]) { const a = Math.abs(Math.log2(x / ref / q)); if (a < w) { w = a; g = f === 1 ? 1 : wert; } } return g; });
  // Kurze Ausreißer (unter vier Schlägen) sind kein Ebenenwechsel
  for (let i = 0; i < stufe.length;) { let e = i; while (e < stufe.length && stufe[e] === stufe[i]) e++; if (e - i < 4 && i) stufe.fill(stufe[i - 1], i, e); i = e; }
  if (stufe.every((x) => x === 1)) return T;
  const eins = new Set(T.downbeats.map((t) => { let k = 0; for (let i = 1; i < n; i++) if (Math.abs(b[i] - t) < Math.abs(b[k] - t)) k = i; return k; })), aus = [b[0]];
  for (let i = 0; i < stufe.length;) {
    let e = i; while (e < stufe.length && stufe[e] === stufe[i]) e++; const s = stufe[i];
    if (s > 0) for (let j = i; j < e; j++) { const k = s; for (let q = 1; q <= k; q++) aus.push(b[j] + (b[j + 1] - b[j]) * q / k); }
    else {   // jeden zweiten (dritten, vierten) behalten: die Lage, auf der die Einsen liegen und die an das Bisherige anschließt
      const k = -s, letzter = aus[aus.length - 1]; let o = 1, w = -1e9; for (let x = 1; x <= k; x++) { let g = -4 * Math.abs((b[Math.min(e, i + x)] - letzter) / ref - 1); for (let j = i + x; j <= e; j += k) if (eins.has(j)) g += 1; if (g > w) { w = g; o = x; } }
      for (let j = i + o; j <= e; j += k) aus.push(b[j]);
    }
    i = e;
  }
  const beats = aus.filter((t, i) => !i || t - aus[i - 1] > 0.05);
  return { ...T, beats, downbeats: T.downbeats.filter((t) => beats.some((x) => Math.abs(x - t) < 0.03)) };
}
function raster(T) {
  const R = taktRaster(eineEbene(T)), z = R.zeiten, echt = [0]; for (let i = 1; i < z.length; i++) if (z[i] - z[i - 1] > 0.05) echt.push(i);
  const g = glaette(echt.map((i) => z[i])); let k = 0; const neu = z.map((_, i) => { if (k + 1 < echt.length && echt[k + 1] <= i) k++; return Math.round(g[k] * 10000) / 10000; });
  // Schläge hinter dem Ende eines kurzen Takts tragen schon die Zeit der nächsten Eins
  for (let t = 0; t < R.laengen.length; t++) for (let j = R.laengen[t]; j < 4; j++) neu[t * 4 + j] = neu[t * 4 + 4];
  return { ...R, zeiten: neu };
}

/* ---------- Akkorde ---------- */
let toene = null; const TOENE = (labels) => toene || (toene = labels.map((l) => { const a = ausHarte(l); return a ? intervalle(a).map((d) => mod12(a.r + d)) : []; }));
const gleich = (x, y) => (!x && !y) || !!(x && y && x.r === y.r && !x.m === !y.m && (x.q || '') === (y.q || ''));
function akkorde(A, z, laengen, wahl = AKK_WAHL) {
  const U = wahl.teil, namen = akkordeAusWahrsch(A, z, laengen.length, wahl, laengen), achtel = namen.map(ausHarte), takte = [], NC = A.labels.length, T = A.wahrsch.length / NC;
  const chroma = new Array(12).fill(0);
  for (let t = 0; t < laengen.length; t++) {
    const c = [], p = [];
    for (let q = 0; q < U * laengen[t] / 4; q++) {
      const a = achtel[U * t + q]; if (!c.length || !gleich(a, c[c.length - 1])) { c.push(a); p.push(q * 16 / U); }
      if (a) for (const d of intervalle(a)) chroma[mod12(a.r + d)] += d === 0 ? 1.5 : 1;
    }
    const tk = { c, p }; if (laengen[t] < 4) tk.n = laengen[t] * 4;
    // Wie sicher ist jeder der zwölf Töne in diesem Akkord (0–9)? Die Band lässt unsichere Töne weg, z. B. eine Terz zwischen Dur und Moll
    tk.w = c.map((akk, i) => {
      if (!akk) return ''; const von = zeitBei(z, t * 16 + p[i]) / A.frame, bis = zeitBei(z, t * 16 + (p[i + 1] ?? laengen[t] * 4)) / A.frame, s = new Float64Array(12); let g = 0;
      for (let f = Math.max(0, Math.round(von)); f < Math.min(T, Math.max(Math.round(von) + 1, Math.round(bis))); f++) for (let k = 0; k < NC; k++) { const w = A.wahrsch[f * NC + k]; g += w; if (w > 0.005) for (const x of TOENE(A.labels)[k]) s[x] += w; }
      return Array.from(s, (x) => Math.min(9, Math.floor(10 * x / (g || 1)))).join('');
    });
    // Andere Möglichkeiten je Akkord: was das Modell an dieser Stelle sonst noch hört (für „Akkord antippen“)
    tk.a = c.map((akk, i) => {
      const von = zeitBei(z, t * 16 + p[i]) / A.frame, bis = zeitBei(z, t * 16 + (p[i + 1] ?? laengen[t] * 4)) / A.frame, s = new Map();
      for (let f = Math.max(0, Math.round(von)); f < Math.min(T, Math.max(Math.round(von) + 1, Math.round(bis))); f++) for (let k = 0; k < NC; k++) { const w = A.wahrsch[f * NC + k]; if (w > 0.01) s.set(k, (s.get(k) || 0) + w); }
      const je = new Map();   // nach Grundton und Geschlecht zusammenfassen, dabei die stärkste Art behalten
      for (const [k, w] of s) { const x = ausHarte(A.labels[k]); if (!x) continue; const id = x.r * 2 + x.m, v = je.get(id); if (!v) je.set(id, { x, w, best: w }); else { v.w += w; if (w > v.best) { v.best = w; v.x = x; } } }
      return [...je.values()].sort((x, y) => y.w - x.w).map((v) => v.x).filter((x) => !akk || x.r !== akk.r || x.m !== akk.m).slice(0, 3);
    });
    takte.push(tk);
  }
  return { takte: aufSchlag(takte), tonart: findeTonart(chroma) };
}
// Das Akkordnetz hört Wechsel gern ein Achtel vor oder nach dem Schlag (oft greift der Bass vor). Notiert und mitgespielt wird auf dem Schlag:
// Achtel vor der Eins oder der Mitte wandern vor, Achtel danach zurück. Gegen die Akkorde von Menschen: 38 → 48 % der Wechsel genau
function aufSchlag(takte) {
  const neu = takte.map(() => new Map());
  takte.forEach((t, i) => lagen(t).forEach((q, k) => {
    const n = taktSchritte(t); if (q >= n) return; let z = i, p = q; if (q % 4 === 2) { p = q === 2 || (q === 10 && n > 12) ? q - 2 : q + 2; if (p >= n) { z++; p = 0; } }
    if (neu[z]) { neu[z].delete(p); neu[z].set(p, { c: t.c[k], a: t.a?.[k] || [], w: t.w?.[k] || '' }); }
  }));
  takte.forEach((t, i) => { const l = [...neu[i]].sort((x, y) => x[0] - y[0]).filter(([p, x], k, L) => !k || !gleich(x.c, L[k - 1][1].c)); if (!l.length) return; t.p = l.map(([p]) => p); t.c = l.map(([, x]) => x.c); if (t.a) t.a = l.map(([, x]) => x.a); if (t.w) t.w = l.map(([, x]) => x.w); });
  return takte;
}
const akkordBei = (s, p) => { const t = s.takte[Math.floor(p / 16)]; return t ? t.c[akkordIndex(t, p % 16)] ?? null : null; };

/* ---------- Noten aufs Raster ----------
   Eine Stimme. o = wie weit neben dem Schritt (in Schritten), so bleibt das echte Timing erhalten. */
function lege(song, noten) {
  const z = song.zeiten, n16 = song.takte.length * 16, je = new Map();
  for (const n of noten) {
    const q = posBei(z, n.t), p = aufSchritt(song.takte, q); if (p < 0 || p >= n16) continue;
    const d = Math.max(1, aufSchritt(song.takte, posBei(z, n.t + n.d)) - p), v = je.get(p);
    if (!v || v.d < d) je.set(p, { p, d, m: n.m, v: Math.round(n.a * 100) / 100, o: Math.round(Math.max(-0.5, Math.min(0.5, q - p)) * 100) / 100 });
  }
  const l = [...je.values()].sort((a, b) => a.p - b.p); l.forEach((n, i) => { if (l[i + 1]) n.d = Math.min(n.d, l[i + 1].p - n.p); }); return l;
}

/* ---------- Melodie singbar machen ----------
   Das Mitgehörte enthält Anschleifer, Verzierungen und Hörfehler. Für ein Instrument bleibt die Linie, die man mitsingen würde:
   sehr leise kurze Töne weg, kleine Lücken zu. Oktaven rücken oder auf den Akkord ziehen macht es messbar schlechter. */

function singbar(song, mel = song.mel, leise = 0.5) {
  if (!mel || !mel.length) return [];
  const L = song.tonart ? leiterVon(song.tonart) : null, imAkk = (m, p) => { const a = akkordBei(song, p); return a ? intervalle(a).includes(mod12(m - a.r)) : false; };
  let l = mel.map((n) => ({ ...n }));
  const schmelze = (x) => { const r = []; for (const n of x) { const v = r[r.length - 1]; if (v && v.m === n.m && n.p - (v.p + v.d) <= 0 && (n.d < 2 || n.p % 4)) v.d = n.p + n.d - v.p; else r.push({ ...n }); } return r; };
  l = l.filter((n) => n.d >= 2 || (n.v ?? 1) > 0.25);
  // Nur kurze, leise Töne außerhalb von Akkord und Leiter gelten als Hörfehler. Was klar gesungen ist, bleibt, auch wenn es reibt.
  for (const n of l) { if (imAkk(n.m, n.p) || !L || L.has(mod12(n.m)) || n.d > 1 || (n.v ?? 1) > leise) continue; n.m = [n.m - 1, n.m + 1].find((m) => imAkk(m, n.p)) ?? [n.m - 1, n.m + 1].find((m) => L.has(mod12(m))) ?? n.m; }
  l = schmelze(l);
  l.forEach((n, i) => { const w = l[i + 1]; if (w) { const luecke = w.p - (n.p + n.d); if (luecke < 0) n.d = w.p - n.p; else if (luecke === 1) n.d++; } });
  return l.filter((n) => n.d > 0);
}

/* ---------- Basslinie aufräumen ----------
   Kurze Töne, die weder zum Akkord noch zur Leiter gehören, sind fast immer Hörfehler. Auf jedem Akkordwechsel muss ein Akkordton liegen. */
function bassLinie(song) {
  const L = song.tonart ? leiterVon(song.tonart) : null, aus = [], n16 = song.takte.length * 16;
  const passt = (m, a) => !a || intervalle(a).includes(mod12(m - a.r));
  let l = (song.bass || []).filter((n) => { const a = akkordBei(song, n.p); return passt(n.m, a) || (L && L.has(mod12(n.m)) && (n.d >= 2 || n.p % 4 !== 0)); }).map((n) => ({ ...n }));
  l.forEach((n, i) => { const w = l[i + 1], luecke = w ? w.p - n.p - n.d : 0; if (w && n.p + n.d > w.p) n.d = w.p - n.p; else if (luecke === 1) n.d++; });
  // Lange Töne enden am Akkordwechsel, wenn sie zum neuen Akkord nicht passen; dort setzt der Grundton ein
  for (const n of l) { const a = akkordBei(song, n.p); let e = n.p + n.d; for (let p = n.p + 1; p < e; p++) { const x = akkordBei(song, p); if (x && !gleich(x, a) && !passt(n.m, x)) { e = p; break; } } aus.push({ ...n, d: Math.max(1, e - n.p) }); }
  // Fehlt auf einem Wechsel der Bass ganz (halber Takt still, obwohl die Band spielt), füllt der Grundton
  const da = new Uint8Array(n16 + 16); for (const n of aus) for (let p = n.p; p < n.p + n.d; p++) da[p] = 1;
  const dicht = aus.length / song.takte.length; if (dicht >= 1) for (let t = 0; t < song.takte.length; t++) { const tk = song.takte[t], ls = lagen(tk); ls.forEach((s, i) => { const a = tk.c[i], bis = Math.min(ls[i + 1] ?? 16, taktSchritte(tk)); if (!a || bis - s < 4) return; let z = 0; for (let p = s; p < bis; p++) z += da[t * 16 + p]; if (z > 0) return; let m = 36 + mod12(a.r); if (m > 43) m -= 12; aus.push({ p: t * 16 + s, d: Math.min(8, bis - s), m, v: 0.6 }); }); }
  return aus.sort((x, y) => x.p - y.p);
}

/* ---------- Raster von Hand richten ----------
   Hat das Taktnetz die Eins verfehlt oder halb/doppelt gezählt, wird neu eingeteilt; alles Gehörte wandert über die Zeit mit. */
function schlaege(s) { const l = []; s.takte.forEach((t, i) => { for (let j = 0; j < taktSchritte(t) / 4; j++) l.push(s.zeiten[i * 4 + j]); }); l.push(s.zeiten[s.takte.length * 4]); return l; }
function umlegen(s, art) {
  const b = schlaege(s), alt = s.takte.map((t) => taktSchritte(t) / 4), M = s.art === 3 ? 3 : 4; let nb = b, len;
  if (art === 'eins') { nb = b.slice(1); len = alt.slice(); let g = len.reduce((x, y) => x + y, 0); while (g > nb.length - 1) g -= len.pop(); }
  else if (art === 'doppelt') { nb = []; b.forEach((t, i) => { nb.push(t); if (i + 1 < b.length) nb.push((t + b[i + 1]) / 2); }); len = alt.flatMap((l) => [l, l]); }
  else { const m = art === 'taktart' ? (M === 3 ? 4 : 3) : M; if (art === 'halb') nb = b.filter((_, i) => i % 2 === 0); len = new Array(Math.floor((nb.length - 1) / m)).fill(m); }
  if (len.length < 2) return false;
  const zeiten = []; let k = 0; for (const l of len) { for (let j = 0; j < 4; j++) zeiten.push(nb[Math.min(k + j, k + l)]); k += l; } zeiten.push(nb[k]);
  const n = len.length, leer = len.map((l) => (l < 4 ? { c: [], n: l * 4 } : { c: [] })), t0 = (p) => zeitBei(s.zeiten, p), neu = (t) => aufSchritt(leer, posBei(zeiten, t)), n16 = n * 16;
  const ein = []; s.takte.forEach((t, i) => lagen(t).forEach((q, j) => { if (q < taktSchritte(t)) ein.push({ t: t0(i * 16 + q), c: t.c[j], a: t.a && t.a[j], w: t.w && t.w[j] }); }));
  const an = (t) => { let x = null; for (const y of ein) if (y.t <= t + 0.06) x = y; else break; return x; };
  const takte = leer.map((l, i) => { const o = { c: [], p: [], a: [], w: [] }; if (l.n) o.n = l.n; let vor = null; for (let q = 0; q < (l.n || 16); q += 2) { const x = an(zeitBei(zeiten, i * 16 + q)); if (!x || (o.c.length && (x === vor || gleich(x.c, vor.c)))) continue; vor = x; o.c.push(x.c); o.p.push(q); o.a.push(x.a || []); o.w.push(x.w || ''); } if (!o.c.length) { o.c.push(null); o.p.push(0); o.a.push([]); o.w.push(''); } return o; });
  const um = (noten) => noten && noten.map((x) => { const p = neu(t0(x.p + (x.o || 0))); return { ...x, p, d: Math.max(1, neu(t0(x.p + x.d)) - p) }; }).filter((x) => x.p >= 0 && x.p < n16);
  const drums = s.drums && takte.map(() => [0, 0, 0]); if (drums) s.drums.forEach((d, i) => { for (let q = 0; q < taktSchritte(s.takte[i]); q++) for (let x = 0; x < 3; x++) if (d[x] >> q & 1) { const p = neu(t0(i * 16 + q)); if (p >= 0 && p < n16) drums[p >> 4][x] |= 1 << (p & 15); } });
  const laut = s.laut && takte.map((_, i) => { const j = Math.floor(posBei(s.zeiten, zeitBei(zeiten, i * 16 + (len[i] * 2))) / 16); return s.laut[Math.max(0, Math.min(s.laut.length - 1, j))]; });
  const text = s.text && s.text.map((z) => ({ ...z, p: Math.max(0, neu(t0(z.p))), ...(z.w ? { w: z.w.map((p) => Math.max(0, neu(t0(p)))) } : {}) })).filter((z) => z.p < n16);
  Object.assign(s, { takte, zeiten, bass: um(s.bass), mel: um(s.mel), drums, laut, text, art: len.filter((l) => l === 3).length > n / 2 ? 3 : 4, bpm: Math.round(600 * len.reduce((x, y) => x + y, 0) / (zeiten[zeiten.length - 1] - zeiten[0])) / 10 });
  delete s.teile; delete s.gesangSpur; delete s.anschlag; return true;
}

/* ---------- Songteile ----------
   laut = je Takt [Gesamt, Gesang] (0–1). Phrasen von vier Takten mit gleicher Akkordfolge gehören zusammen;
   Zusammengefasst wird nach Gesang, Lautstärke und Wiederholung. */
const TEIL = { innen: 1.2, zahl: 0.5, sprung: 1.2, wieder: 0.5, kurz: 0.6, lang: 3 };
function teile(s, laut = s.laut) {
  const n = s.takte.length, folge = (a, b) => { const f = []; for (let h = a * 2; h < b * 2; h++) { const c = akkordBei(s, h * 8); f.push(c ? c.r * 2 + (c.m ? 1 : 0) : -1); } return f; };
  let ab = 0, beste = -1e9;
  for (let o = 0; o < 4 && n >= 12; o++) {   // wo fängt die erste Phrase an? Wo sich am meisten wiederholt und die Lautstärke springt
    const zahl = {}; let w = -o * 0.3; for (let a = o; a + 4 <= n; a += 4) { const f = folge(a, a + 4).join(); zahl[f] = (zahl[f] || 0) + 1; if (laut && a) w += Math.abs(laut[a][0] - laut[a - 1][0]) + Math.abs(laut[a][1] - laut[a - 1][1]); }
    w += Object.values(zahl).reduce((x, y) => x + y - 1, 0); if (w > beste) { beste = w; ab = o; }
  }
  const ph = []; for (let a = ab ? ab - 4 : 0; a < n; a += 4) ph.push({ von: Math.max(0, a), bis: Math.min(n, a + 4) });
  if (ph.length > 1 && ph[ph.length - 1].bis - ph[ph.length - 1].von < 2) { ph[ph.length - 2].bis = n; ph.pop(); }
  const mittel = (p, k) => { if (!laut) return 0.5; let x = 0; for (let t = p.von; t < p.bis; t++) x += laut[t][k]; return x / (p.bis - p.von); };
  for (const p of ph) { p.f = folge(p.von, p.bis); p.l = mittel(p, 0); p.g = mittel(p, 1); p.singt = p.g > 0.22; }
  // Phrasen zu Teilen von 8 bis 16 Takten zusammenfassen: innen einheitlich, außen ein Sprung, und möglichst so, dass sich der Teil im Song wiederholt
  const N = ph.length, o = TEIL, passt = (i, k, len) => { if (k < 0 || k + len > N) return 0; let g = 0, m = 0; for (let x = 0; x < len; x++) { const f = ph[i + x].f, h = ph[k + x].f; for (let y = 0; y < Math.max(f.length, h.length); y++) { m++; if (f[y] === h[y]) g++; } if (ph[i + x].singt !== ph[k + x].singt) g -= 2; if (Math.abs(ph[i + x].l - ph[k + x].l) > 0.25) g -= 2; } return Math.max(0, g / m); };
  const wert = (i, e) => {
    const len = e - i; let l = 0, g = 0, inn = 0; for (let x = i; x < e; x++) { l += ph[x].l / len; g += ph[x].g / len; } for (let x = i; x < e; x++) inn += Math.abs(ph[x].l - l) + 0.7 * Math.abs(ph[x].g - g);
    let w = -o.innen * inn - o.zahl; if (i) w += o.sprung * (Math.abs(ph[i].l - ph[i - 1].l) + 0.7 * Math.abs(ph[i].g - ph[i - 1].g));
    let best = 0; for (let k = 0; k + len <= N; k++) if (Math.abs(k - i) >= len) best = Math.max(best, passt(i, k, len)); w += o.wieder * len * Math.max(0, best - 0.6); if (len === 1 && N > 4) w -= o.kurz; if (len === 3) w -= 0.2; return w;
  };
  const W = [0], Z = [0]; for (let e = 1; e <= N; e++) { W[e] = -1e9; for (let i = Math.max(0, e - o.lang); i < e; i++) { const w = W[i] + wert(i, e); if (w > W[e]) { W[e] = w; Z[e] = i; } } }
  const t = [], arten_ = []; for (let e = N; e > 0; e = Z[e]) t.unshift({ i: Z[e], e, von: ph[Z[e]].von, bis: ph[e - 1].bis });
  for (const x of t) { const len = x.e - x.i, m = (k) => { let y = 0; for (let j = x.i; j < x.e; j++) y += ph[j][k]; return y / len; }; x.l = m('l'); x.g = m('g'); x.singt = x.g > 0.22; let k = arten_.findIndex((y) => y.singt === x.singt && Math.abs(y.l - x.l) < 0.2 && passt(x.i, y.i, Math.min(len, y.e - y.i)) >= 0.7); if (k < 0) { arten_.push(x); k = arten_.length - 1; } x.k = k; }
  // Gesungene Teile heißen A, B, C …: gleiche Akkordfolge und Lautstärke = gleicher Buchstabe. „Strophe“ und „Refrain“ aus dem Ton zu raten
  // ging bei zwei von drei Teilen daneben, ein Buchstabe ist nie falsch. stark = der lauteste wiederkehrende Teil: Dort dreht die Band auf.
  const arten = {}; for (const x of t) { const a = (arten[x.k] ||= { mal: 0, l: 0, singt: x.singt }); a.mal++; a.l += x.l; }
  const laut_ = Object.entries(arten).filter(([, a]) => a.singt && a.mal > 1).sort((a, b) => b[1].l / b[1].mal + 0.03 * b[1].mal - a[1].l / a[1].mal - 0.03 * a[1].mal)[0], mehr = new Set(t.filter((x) => x.singt).map((x) => x.k)).size > 1;
  const erst = t.findIndex((x) => x.singt), letzt = t.length - 1 - [...t].reverse().findIndex((x) => x.singt), buchst = new Map();
  t.forEach((x, i) => {
    if (!x.singt && erst >= 0) x.name = x.art = i < erst ? 'Intro' : i > letzt ? 'Ende' : 'Instrumental';
    else { x.art = 'Teil'; if (!buchst.has(x.k)) buchst.set(x.k, buchst.size); const n = buchst.get(x.k); x.name = n < 26 ? String.fromCharCode(65 + n) : 'Teil ' + (n + 1); }
    x.stark = !!laut_ && mehr && x.k === +laut_[0]; x.l = Math.round(x.l * 100) / 100; delete x.i; delete x.e; delete x.g;
  });
  return t;
}
return { mod12, median, AKK_ART, AKK_FARBE, intervalle, findeTonart, letzterSchlag, zeitBei, posBei, taktSchritte, aufSchritt, lagen, akkordIndex, aufSchlag, wechselNach, taktRaster, ausHarte, leiterVon, AKK_WAHL, akkordeAusWahrsch,
  glaette, eineEbene, raster, gleich, akkorde, akkordBei, lege, singbar, bassLinie, umlegen, teile, TEIL };

})();
if (typeof module !== 'undefined') module.exports = Geruest;
