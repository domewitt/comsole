// Organischer Stil: Der Rumpf wird nicht aus einzelnen Platten gezeichnet, sondern als eine Hülle mit großen Fasen – keine
// 90°-Kanten mehr, sondern 30°- und 45°-Schrägen und weiche Übergänge.
// 1. Alle Rumpfteile (Wände, Deckel, Bleche, Radschutz) werden zu einem Distanzfeld vereinigt; wo zwei Teile aneinanderstoßen,
//    füllt eine 45°-Fase die Innenecke.
// 2. Der Rumpf wird mit seinem eigenen Hüllquader verschnitten, der oben 30°-Fasen und an den senkrechten Ecken 45°-Fasen hat.
//    Wo eine Fase die dünnen Bleche anschneidet, schließt eine Schrägplatte die Lücke – aber nie im Dreh- oder Schwenkbereich
//    einer Waffe.
// 3. Anbauten (Keil, Waffenträger, Kufen) setzen mit einer 45°-Fase an den Rumpf an.
// 4. Die Fläche wird mit „Surface Nets“ vernetzt und dann Dreieck für Dreieck dem Bauteil zugeordnet, dem sie am nächsten liegt.
//    So passt alles nahtlos zusammen, und trotzdem kann im Kampf jedes Teil einzeln abfliegen.
import * as THREE from 'three';

const MM = 0.001;
const RASTER = 2.5;     // mm je Gitterzelle (gröber gibt Treppchen auf der Keilschräge)
const KEHLE = 10;       // 45°-Fase in Innenecken zwischen Rumpfteilen (mm)
const ANSATZ = 12;      // 45°-Fase, mit der Anbauten am Rumpf ansetzen (mm)
const STEIL = 1.73;     // obere Fasen: Lauf / Fall = 30° gegen die Waagerechte
const SCHRAEG = 4;      // Dicke der Schrägplatten, die angeschnittene Bleche schließen (mm)
const MIN_DICKE = 7;    // dünne Bleche werden für die Optik nach innen aufgedickt, damit die Fasen Fleisch haben
const SQ = Math.SQRT1_2;

// Quader mit 45°-Fasen an allen Kanten (Fase f.fase); Keil = Quader, oben schräg abgeschnitten
function formDistanz(f, x, y, z) {
  if (f.bogen) return bogenDistanz(f, x, y, z);
  const px = x - f.c[0], py = y - f.c[1], pz = z - f.c[2];
  const qx = Math.abs(px) - f.h[0], qy = Math.abs(py) - f.h[1], qz = Math.abs(pz) - f.h[2];
  const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, oz = qz > 0 ? qz : 0, innen = qx > qy ? (qx > qz ? qx : qz) : (qy > qz ? qy : qz);
  let d = Math.sqrt(ox * ox + oy * oy + oz * oz) + (innen < 0 ? innen : 0);
  const c = f.fase;
  if (c > 0) {
    const a = (qx + qy + c) * SQ, b = (qx + qz + c) * SQ, e = (qy + qz + c) * SQ;
    if (a > d) d = a; if (b > d) d = b; if (e > d) d = e;
  }
  // Schräge des Keils: steigt von vorne unten (-z) nach hinten oben (+z)
  if (f.keil) { const k = (py * f.h[2] - pz * f.h[1]) / f.keilN; if (k > d) d = k; }
  return d;
}

// Wange unter einem Kotflügel: Scheibe in der z-y-Ebene (Kreis um die Radachse, unten bei y0 abgeschnitten, nur im
// Winkelbereich a0…a1 des Bogenstücks), in x so dick wie die Form. Bewusst ohne Fase: eine Kante, eine Naht
function bogenDistanz(f, x, y, z) {
  const b = f.bogen, dz = z - b.cz, dy = y - b.cy;
  const qx = Math.abs(x - f.c[0]) - f.h[0], kreis = Math.sqrt(dz * dz + dy * dy) - b.r;
  let d = qx > kreis ? qx : kreis;
  const unten = b.y0 - y; if (unten > d) d = unten;
  const w0 = -(b.c0 * dy - b.s0 * dz), w1 = b.c1 * dy - b.s1 * dz;
  if (w0 > d) d = w0; if (w1 > d) d = w1;
  return d;
}

// Vereinigung mit 45°-Fase in der Innenecke
const fasenUnion = (a, b, r) => Math.min(a, b, (a + b - r) * SQ);

// Hüllquader mit Fasen: oben 30° (Fall F, Lauf STEIL·F), senkrechte Ecken 45° (F), unten klein. Liefert auch die Abstände
// zu Kasten und Fasenebenen getrennt (für die Schrägplatten).
function huellquader(k) {
  const { Fx, Fz, V } = k, Rx = STEIL * Fx, Rz = STEIL * Fz, U = 2.5;
  const nx = Math.hypot(1 / Rx, 1 / Fx), nz = Math.hypot(1 / Rz, 1 / Fz), nV = Math.SQRT2 / V, nU = Math.SQRT2 / U;
  const ergebnis = { d: 0, kasten: 0, fase: 0 };   // wiederverwendet, damit je Punkt nichts angelegt wird
  return (x, y, z) => {
    const qx = Math.abs(x - k.c[0]) - k.h[0], qz = Math.abs(z - k.c[2]) - k.h[2];
    const qyo = (y - k.c[1]) - k.h[1], qyu = -(y - k.c[1]) - k.h[1];
    let kasten = qx > qz ? qx : qz; if (qyo > kasten) kasten = qyo; if (qyu > kasten) kasten = qyu;
    let fase = (qx / Rx + qyo / Fx + 1) / nx, t = (qz / Rz + qyo / Fz + 1) / nz;
    if (t > fase) fase = t; t = (qx / V + qz / V + 1) / nV; if (t > fase) fase = t;
    t = (qx / U + qyu / U + 1) / nU; if (t > fase) fase = t; t = (qz / U + qyu / U + 1) / nU; if (t > fase) fase = t;
    ergebnis.kasten = kasten; ergebnis.fase = fase; ergebnis.d = kasten > fase ? kasten : fase;
    return ergebnis;
  };
}

function bauFeld(formen, frei, raeder) {
  const rumpf = formen.filter((f) => !f.anbau), anbau = formen.filter((f) => f.anbau);
  const min = [0, 1, 2].map((a) => Math.min(...rumpf.map((f) => f.c[a] - f.h[a])));
  const max = [0, 1, 2].map((a) => Math.max(...rumpf.map((f) => f.c[a] + f.h[a])));
  const h = [0, 1, 2].map((a) => (max[a] - min[a]) / 2), c = min.map((v, a) => v + h[a]);
  const F = Math.max(8, Math.min(22, h[1] * 0.9));
  // Räder unter der Verkleidung dürfen nicht durch die Fasen schauen: jede Fase so klein, dass sie 2 mm über jedem Radpunkt bleibt
  let Fx = F, Fz = F, V = F;
  for (const r of raeder) {
    for (const sx of [-1, 1]) for (let w = 0; w < 24; w++) {
      const a = w / 24 * Math.PI * 2;
      const qx = Math.abs(r.c[0] + sx * r.b / 2 - c[0]) - h[0], qyo = r.c[1] + r.r * Math.sin(a) - c[1] - h[1], qz = Math.abs(r.c[2] + r.r * Math.cos(a) - c[2]) - h[2];
      if (qx > 0 || qyo > 0 || qz > 0) continue;            // Rad liegt außerhalb der Hülle (offene Räder) – egal
      Fx = Math.min(Fx, -(qx / STEIL + qyo) - 2);
      Fz = Math.min(Fz, -(qz / STEIL + qyo) - 2);
      V = Math.min(V, -(qx + qz) - 2);
    }
  }
  const clip = huellquader({ c, h, Fx: Math.max(2.5, Fx), Fz: Math.max(2.5, Fz), V: Math.max(2.5, V) });
  const naeher = (liste, x, y, z, r, union) => {
    let d = Infinity;
    for (const f of liste) {
      // Grobe Abschätzung über den Hüllquader: liegt die Form weiter weg als die Fase, trägt sie nichts bei
      const ax = Math.abs(x - f.c[0]) - f.h[0], ay = Math.abs(y - f.c[1]) - f.h[1], az = Math.abs(z - f.c[2]) - f.h[2];
      if (ax > d + r || ay > d + r || az > d + r) continue;
      d = union(d, formDistanz(f, x, y, z), r);
    }
    return d;
  };
  const feld = (x, y, z) => {
    const dU = naeher(rumpf, x, y, z, KEHLE, fasenUnion);
    const k = clip(x, y, z);
    let d = Math.max(dU, k.d);
    // Schrägplatte entlang der Fase (innerhalb des Hüllquaders), nur wo vorher Blech war und nie im Bereich einer Waffe.
    // Alles über max() – so bleibt das Feld stetig und das Netz bekommt keine Löcher.
    if (dU < F + 4 + 2 * RASTER) {
      let platte = Math.max(k.fase, -(k.fase + SCHRAEG), k.kasten, dU - F - 4);
      if (platte < d) {
        for (const b of frei) {
          const fx = Math.abs(x - b.c[0]) - b.h[0]; if (fx >= SCHRAEG) continue;
          const fy = Math.abs(y - b.c[1]) - b.h[1]; if (fy >= SCHRAEG) continue;
          const fz = Math.abs(z - b.c[2]) - b.h[2]; if (fz >= SCHRAEG) continue;
          const fd = fx > fy ? (fx > fz ? fx : fz) : (fy > fz ? fy : fz);
          if (-fd > platte) platte = -fd;
          if (platte >= d) break;
        }
        d = Math.min(d, platte);
      }
    }
    return anbau.length ? fasenUnion(d, naeher(anbau, x, y, z, ANSATZ, (a, b) => Math.min(a, b)), ANSATZ) : d;
  };
  feld.roh = feld;
  return feld;
}

// Rumpfteile → Formen. Dünne Bleche werden zur Bot-Mitte hin aufgedickt; jede Kante bekommt eine kleine 45°-Fase.
function formenAus(huelle) {
  return huelle.filter((t) => !t.frei && !t.rad).map((t) => {
    if (t.bogen) {
      const g = t.bogen, rad = Math.PI / 180;
      return { id: t.id, c: t.c.slice(), h: t.e.map((v) => v / 2), anbau: true,
        bogen: { ...g, c0: Math.cos(g.a0 * rad), s0: Math.sin(g.a0 * rad), c1: Math.cos(g.a1 * rad), s1: Math.sin(g.a1 * rad) } };
    }
    const c = t.c.slice(), e = t.e.slice();
    for (let a = 0; a < 3; a++) {
      if (e[a] < MIN_DICKE && e[a] === Math.min(...e)) {
        const mehr = MIN_DICKE - e[a], vz = c[a] > 0 ? -1 : 1;
        c[a] += vz * mehr / 2; e[a] = MIN_DICKE;
      }
    }
    const h = e.map((v) => v / 2);
    return { id: t.id, c, h, fase: Math.min(...h) * 0.7, keil: t.keil, keilN: Math.hypot(h[1], h[2]), anbau: t.anbau };
  });
}

// Vernetzung (Dual Contouring): je Gitterzelle mit Vorzeichenwechsel ein Punkt, je geschnittener Kante ein Viereck.
// Bewusst ohne Arrays je Zelle – hier laufen einige hunderttausend Zellen durch.
const ECKEN = [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1];
const KANTEN = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
function vernetze(feld, min, max) {
  const nx = Math.ceil((max[0] - min[0]) / RASTER) + 1, ny = Math.ceil((max[1] - min[1]) / RASTER) + 1, nz = Math.ceil((max[2] - min[2]) / RASTER) + 1;
  const sx = 1, sy = nx, sz = nx * ny;
  const wert = new Float32Array(nx * ny * nz);
  // Grobes Vorgitter (jeder 4. Punkt): Fein gerechnet wird nur, wo die Oberfläche in der Nähe sein kann
  const G = 4, gx = Math.ceil((nx - 1) / G) + 1, gy = Math.ceil((ny - 1) / G) + 1, gz = Math.ceil((nz - 1) / G) + 1;
  const grob = new Float32Array(gx * gy * gz);
  for (let k = 0; k < gz; k++) for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) grob[i + gx * (j + gy * k)] = feld(min[0] + i * G * RASTER, min[1] + j * G * RASTER, min[2] + k * G * RASTER);
  const band = G * RASTER * 1.1 + SCHRAEG;  // nah genug, dass auch die dünnen Schrägplatten fein gerechnet werden
  for (let k = 0; k < nz; k++) {
    const ck = Math.min(gz - 2, (k / G) | 0), fz = k / G - ck;
    for (let j = 0; j < ny; j++) {
      const cj = Math.min(gy - 2, (j / G) | 0), fy = j / G - cj;
      for (let i = 0; i < nx; i++) {
        const ci = Math.min(gx - 2, (i / G) | 0), fx = i / G - ci;
        const o = ci + gx * (cj + gy * ck), ox = 1, oy = gx, oz = gx * gy;
        const w000 = grob[o], w100 = grob[o + ox], w010 = grob[o + oy], w110 = grob[o + ox + oy];
        const w001 = grob[o + oz], w101 = grob[o + ox + oz], w011 = grob[o + oy + oz], w111 = grob[o + ox + oy + oz];
        const nah = Math.abs(w000) < band || Math.abs(w100) < band || Math.abs(w010) < band || Math.abs(w110) < band
          || Math.abs(w001) < band || Math.abs(w101) < band || Math.abs(w011) < band || Math.abs(w111) < band;
        wert[i + sy * j + sz * k] = nah ? feld(min[0] + i * RASTER, min[1] + j * RASTER, min[2] + k * RASTER)
          : ((w000 * (1 - fx) + w100 * fx) * (1 - fy) + (w010 * (1 - fx) + w110 * fx) * fy) * (1 - fz)
          + ((w001 * (1 - fx) + w101 * fx) * (1 - fy) + (w011 * (1 - fx) + w111 * fx) * fy) * fz;
      }
    }
  }
  const cx = nx - 1, cxy = (nx - 1) * (ny - 1);
  const punkt = new Int32Array(cxy * (nz - 1)).fill(-1);
  const pos = [], nor = [];
  const v = new Float32Array(8), off = new Int32Array(8);
  for (let c = 0; c < 8; c++) off[c] = ECKEN[3 * c] * sx + ECKEN[3 * c + 1] * sy + ECKEN[3 * c + 2] * sz;
  // Normale an einem Kantenschnitt: Gradient des Felds (zentrale Differenzen), je Gitterkante nur einmal gerechnet
  const kantenNormale = new Map(), E = 0.04;   // klein, damit die Differenz nicht über eine Kante hinweg mittelt
  const normaleBei = (schluessel, x, y, z) => {
    let n = kantenNormale.get(schluessel);
    if (!n) {
      const gx = feld(x + E, y, z) - feld(x - E, y, z), gy = feld(x, y + E, z) - feld(x, y - E, z), gz = feld(x, y, z + E) - feld(x, y, z - E);
      const l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
      n = [gx / l, gy / l, gz / l];
      kantenNormale.set(schluessel, n);
    }
    return n;
  };
  const kantenAchse = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const basis = i + sy * j + sz * k;
    let innen = 0;
    for (let c = 0; c < 8; c++) { v[c] = wert[basis + off[c]]; if (v[c] < 0) innen++; }
    if (innen === 0 || innen === 8) continue;
    // Dual Contouring: Punkt, der am besten auf allen Tangentialebenen der Kantenschnitte liegt (QEF) – trifft Ebenen,
    // Kanten und Ecken genau, dadurch bleiben Fasen eben und Kanten scharf
    let mx = 0, my = 0, mz = 0, m = 0;
    let a00 = 0, a01 = 0, a02 = 0, a11 = 0, a12 = 0, a22 = 0, b0 = 0, b1 = 0, b2 = 0, snx = 0, sny = 0, snz = 0;
    for (let e = 0; e < 24; e += 2) {
      const a = KANTEN[e], b = KANTEN[e + 1];
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      const lx = ECKEN[3 * a] + (ECKEN[3 * b] - ECKEN[3 * a]) * t;
      const ly = ECKEN[3 * a + 1] + (ECKEN[3 * b + 1] - ECKEN[3 * a + 1]) * t;
      const lz = ECKEN[3 * a + 2] + (ECKEN[3 * b + 2] - ECKEN[3 * a + 2]) * t;
      const ax = kantenAchse[e >> 1];
      const schluessel = (basis + off[a]) * 3 + ax;
      const n = normaleBei(schluessel, min[0] + (i + lx) * RASTER, min[1] + (j + ly) * RASTER, min[2] + (k + lz) * RASTER);
      const d = n[0] * lx + n[1] * ly + n[2] * lz;
      a00 += n[0] * n[0]; a01 += n[0] * n[1]; a02 += n[0] * n[2]; a11 += n[1] * n[1]; a12 += n[1] * n[2]; a22 += n[2] * n[2];
      b0 += n[0] * d; b1 += n[1] * d; b2 += n[2] * d;
      mx += lx; my += ly; mz += lz; snx += n[0]; sny += n[1]; snz += n[2]; m++;
    }
    mx /= m; my /= m; mz /= m;
    // Leicht zum Mittelpunkt der Schnitte ziehen, damit das System auf ebenen Flächen lösbar bleibt
    const L = 0.05;
    const c00 = a00 + L, c11 = a11 + L, c22 = a22 + L;
    const r0 = b0 + L * mx, r1 = b1 + L * my, r2 = b2 + L * mz;
    const det = c00 * (c11 * c22 - a12 * a12) - a01 * (a01 * c22 - a12 * a02) + a02 * (a01 * a12 - c11 * a02);
    let px = mx, py = my, pz = mz;
    if (Math.abs(det) > 1e-9) {
      const qx = (r0 * (c11 * c22 - a12 * a12) - a01 * (r1 * c22 - a12 * r2) + a02 * (r1 * a12 - c11 * r2)) / det;
      const qy = (c00 * (r1 * c22 - a12 * r2) - r0 * (a01 * c22 - a12 * a02) + a02 * (a01 * r2 - r1 * a02)) / det;
      const qz = (c00 * (c11 * r2 - r1 * a12) - a01 * (a01 * r2 - r1 * a02) + r0 * (a01 * a12 - c11 * a02)) / det;
      // In der Zelle halten (mit etwas Spiel) – sonst entstehen Spitzen
      const k3 = (w) => (w < -0.2 ? -0.2 : w > 1.2 ? 1.2 : w);
      px = k3(qx); py = k3(qy); pz = k3(qz);
    }
    const l = Math.sqrt(snx * snx + sny * sny + snz * snz) || 1;
    punkt[i + cx * j + cxy * k] = pos.length / 3;
    pos.push(min[0] + (i + px) * RASTER, min[1] + (j + py) * RASTER, min[2] + (k + pz) * RASTER);
    nor.push(snx / l, sny / l, snz / l);
  }
  // Vierecke um jede Gitterkante mit Vorzeichenwechsel
  const quads = [];
  const C = (i, j, k) => punkt[i + cx * j + cxy * k];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const basis = i + sy * j + sz * k, w0 = wert[basis] < 0;
    if (w0 !== (wert[basis + sx] < 0)) quads.push(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k));
    if (w0 !== (wert[basis + sy] < 0)) quads.push(C(i - 1, j, k - 1), C(i, j, k - 1), C(i, j, k), C(i - 1, j, k));
    if (w0 !== (wert[basis + sz] < 0)) quads.push(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k));
  }
  return { pos, nor, quads };
}

const cache = new Map();
const MAX_CACHE = 12;

// Schweißnähte: entlang jeder Fuge eine Raupe aus dicht gesetzten, flachen Tropfen (leicht unregelmäßig wie von Hand gezogen).
// Liefert je Teil eine Liste von 4×4-Lagematrizen (Spaltenform; Größe in m, Lage noch in mm und Bot-Koordinaten).
const RAUPE = 1.5, SCHRITT = 1.7;
const KNICK = Math.cos(16 * Math.PI / 180);   // ab diesem Winkel zwischen zwei Flächen ist es eine Kante mit Naht
function schweissnaehte(pos0, nor, fugen) {
  const proTeil = new Map();
  let zufall = 7;
  const rnd = () => { zufall = (zufall * 16807) % 2147483647; return zufall / 2147483647; };
  // Die Fugen folgen dem Raster und laufen im Zickzack. Nahtpunkte mit genau zwei Nachbarn deshalb ein paarmal zur Mitte
  // ihrer Nachbarn ziehen – so wird daraus eine gezogene Linie, Ecken und Enden bleiben stehen.
  const nachbarn = new Map();
  const dazu = (u, w) => { (nachbarn.get(u) || nachbarn.set(u, []).get(u)).push(w); };
  for (let f = 0; f < fugen.length; f += 3) { dazu(fugen[f], fugen[f + 1]); dazu(fugen[f + 1], fugen[f]); }
  const pos = new Float32Array(pos0);
  for (let runde = 0; runde < 6; runde++) {
    const neu = new Map();
    for (const [u, nb] of nachbarn) {
      if (nb.length !== 2) continue;
      const a = 3 * nb[0], b = 3 * nb[1], o = 3 * u;
      neu.set(u, [0.5 * pos[o] + 0.25 * (pos[a] + pos[b]), 0.5 * pos[o + 1] + 0.25 * (pos[a + 1] + pos[b + 1]), 0.5 * pos[o + 2] + 0.25 * (pos[a + 2] + pos[b + 2])]);
    }
    for (const [u, p] of neu) { pos[3 * u] = p[0]; pos[3 * u + 1] = p[1]; pos[3 * u + 2] = p[2]; }
  }
  for (let f = 0; f < fugen.length; f += 3) {
    const a = 3 * fugen[f], b = 3 * fugen[f + 1], teil = fugen[f + 2];
    const dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (len < 0.2) continue;
    // Normale: Mittel der beiden Punktnormalen; Richtung entlang der Fuge; dritte Achse quer dazu
    let nx = nor[a] + nor[b], ny = nor[a + 1] + nor[b + 1], nz = nor[a + 2] + nor[b + 2];
    let l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
    let tx = dx / len, ty = dy / len, tz = dz / len;
    const dot = tx * nx + ty * ny + tz * nz;
    tx -= dot * nx; ty -= dot * ny; tz -= dot * nz;
    l = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1; tx /= l; ty /= l; tz /= l;
    const qx = ny * tz - nz * ty, qy = nz * tx - nx * tz, qz = nx * ty - ny * tx;
    const liste = proTeil.get(teil) || proTeil.set(teil, []).get(teil);
    const n = Math.max(1, Math.round(len / SCHRITT));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, r = RAUPE * (0.85 + 0.3 * rnd());
      const sl = r * 1.25 * MM, sh = r * 0.5 * MM, sb = r * MM;   // länglich entlang der Fuge, flach zur Fläche hin (in m)
      const x = pos[a] + dx * t + nx * 0.2, y = pos[a + 1] + dy * t + ny * 0.2, z = pos[a + 2] + dz * t + nz * 0.2;
      liste.push(tx * sl, ty * sl, tz * sl, 0, nx * sh, ny * sh, nz * sh, 0, qx * sb, qy * sb, qz * sb, 0, x, y, z, 1);
    }
  }
  return proTeil;
}

// Mindestabstand zwischen Nähten: Die Knickkanten werden zu Nahtzügen verbunden (von Kreuzung zu Kreuzung). Die Züge mit dem
// stärksten Knick kommen zuerst; ein Zug, der überwiegend näher als NAHT_ABSTAND neben einer schon gesetzten Naht herläuft,
// fällt ganz weg. Seine Enden zählen dabei nicht – dort darf er an eine andere Naht stoßen (Ecke, Abzweig).
const NAHT_ABSTAND = 8;
function nahtAbstand(pos, kandidaten) {
  const nb = new Map(), kante = new Map(), ANZ = pos.length / 3 + 1;
  for (const k of kandidaten) {
    const [u, w] = k;
    (nb.get(u) || nb.set(u, []).get(u)).push(w); (nb.get(w) || nb.set(w, []).get(w)).push(u);
    kante.set(u < w ? u * ANZ + w : w * ANZ + u, k);
  }
  const besucht = new Set(), zuege = [];
  const schluessel = (u, w) => (u < w ? u * ANZ + w : w * ANZ + u);
  const lauf = (start, nach) => {
    const kn = [start], ka = [];
    let vor = start, jetzt = nach;
    for (;;) {
      const s = schluessel(vor, jetzt);
      if (besucht.has(s)) break;
      besucht.add(s); ka.push(kante.get(s)); kn.push(jetzt);
      const weiter = nb.get(jetzt);
      if (weiter.length !== 2) break;
      const n = weiter[0] === vor ? weiter[1] : weiter[0];
      vor = jetzt; jetzt = n;
    }
    if (ka.length) zuege.push({ kn, ka, knick: ka.reduce((s, k) => s + (1 - k[3]), 0) / ka.length });
  };
  for (const [u, liste] of nb) if (liste.length !== 2) for (const w of liste) lauf(u, w);
  for (const [u, liste] of nb) for (const w of liste) lauf(u, w);   // geschlossene Ringe
  zuege.sort((a, b) => b.knick - a.knick || b.ka.length - a.ka.length);
  const Z = NAHT_ABSTAND, gitter = new Map(), D2 = Z * Z, fugen = [];
  const P = (v) => [pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]];
  const abst2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
  for (const zug of zuege) {
    const ende0 = P(zug.kn[0]), ende1 = P(zug.kn[zug.kn.length - 1]);
    let geprueft = 0, nah = 0;
    for (const v of zug.kn) {
      const p = P(v);
      if (abst2(p, ende0) < D2 || abst2(p, ende1) < D2) continue;
      geprueft++;
      const ix = Math.floor(p[0] / Z), iy = Math.floor(p[1] / Z), iz = Math.floor(p[2] / Z);
      suche: for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        for (const q of gitter.get(`${ix + i},${iy + j},${iz + k}`) || []) if (abst2(p, q) < D2) { nah++; break suche; }
      }
    }
    if (geprueft && nah > geprueft * 0.3) continue;
    for (const k of zug.ka) fugen.push(k[0], k[1], k[2]);
    for (const v of zug.kn) {
      const p = P(v), key = `${Math.floor(p[0] / Z)},${Math.floor(p[1] / Z)},${Math.floor(p[2] / Z)}`;
      (gitter.get(key) || gitter.set(key, []).get(key)).push(p);
    }
  }
  return fugen;
}

// Geometrie aller Rumpfteile, je Teil-ID (in Metern, relativ zur Teilposition)
function huelleBauen(huelle) {
  const formen = formenAus(huelle);
  const min = [0, 1, 2].map((a) => Math.min(...formen.map((f) => f.c[a] - f.h[a])) - ANSATZ - 2 * RASTER);
  const max = [0, 1, 2].map((a) => Math.max(...formen.map((f) => f.c[a] + f.h[a])) + ANSATZ + 2 * RASTER);
  const feld = bauFeld(formen, huelle.filter((t) => t.frei).map((t) => ({ c: t.c, h: t.e.map((v) => v / 2) })), huelle.filter((t) => t.rad));
  const { pos, nor, quads } = vernetze(feld, min, max);
  const proTeil = new Map(formen.map((f) => [f.id, []]));
  const kante = new Map(), kandidaten = [], ANZ = pos.length / 3 + 1;
  for (let n = 0; n < quads.length; n += 4) {
    const q0 = quads[n], q1 = quads[n + 1], q2 = quads[n + 2], q3 = quads[n + 3];
    if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) continue;
    const a = 3 * q0, b = 3 * q1, c = 3 * q2, d = 3 * q3;
    // Umlaufsinn so, dass die Fläche nach außen zeigt
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    const ok = (uy * wz - uz * wy) * nor[a] + (uz * wx - ux * wz) * nor[a + 1] + (ux * wy - uy * wx) * nor[a + 2] > 0;
    // Zum nächstliegenden Teil
    const mx = (pos[a] + pos[b] + pos[c] + pos[d]) / 4, my = (pos[a + 1] + pos[b + 1] + pos[c + 1] + pos[d + 1]) / 4, mz = (pos[a + 2] + pos[b + 2] + pos[c + 2] + pos[d + 2]) / 4;
    let best = null, bd = Infinity;
    for (const f of formen) { const dd = formDistanz(f, mx, my, mz); if (dd < bd) { bd = dd; best = f.id; } }
    const liste = proTeil.get(best);
    if (ok) liste.push(q0, q1, q2, q0, q2, q3); else liste.push(q0, q3, q2, q0, q2, q1);
    // Schweißnähte liegen auf den Knickkanten: wo die Fläche ihre Richtung sprunghaft ändert (Fase, Kehle, Ansatz), nicht
    // auf Teilgrenzen mitten in einer glatten Fläche und nicht auf Rundungen (dort ändert sich die Richtung nur in kleinen Schritten)
    let fx = (pos[c + 1] - pos[a + 1]) * (pos[d + 2] - pos[b + 2]) - (pos[c + 2] - pos[a + 2]) * (pos[d + 1] - pos[b + 1]);
    let fy = (pos[c + 2] - pos[a + 2]) * (pos[d] - pos[b]) - (pos[c] - pos[a]) * (pos[d + 2] - pos[b + 2]);
    let fz = (pos[c] - pos[a]) * (pos[d + 1] - pos[b + 1]) - (pos[c + 1] - pos[a + 1]) * (pos[d] - pos[b]);
    const fl = Math.sqrt(fx * fx + fy * fy + fz * fz);
    if (fl < 1e-6) continue;
    const vz = fx * (nor[a] + nor[c]) + fy * (nor[a + 1] + nor[c + 1]) + fz * (nor[a + 2] + nor[c + 2]) < 0 ? -1 / fl : 1 / fl;
    fx *= vz; fy *= vz; fz *= vz;
    for (const [u, w] of [[q0, q1], [q1, q2], [q2, q3], [q3, q0]]) {
      const key = u < w ? u * ANZ + w : w * ANZ + u, vorher = kante.get(key);
      if (vorher === undefined) kante.set(key, [fx, fy, fz, best]);
      else if (vorher) {
        const dot = vorher[0] * fx + vorher[1] * fy + vorher[2] * fz;
        if (dot < KNICK) kandidaten.push([u, w, vorher[3] < best ? vorher[3] : best, dot]);
        kante.set(key, null);
      }
    }
  }
  const naehte = schweissnaehte(pos, nor, nahtAbstand(pos, kandidaten));
  const geos = new Map();
  for (const t of huelle.filter((x) => !x.frei && !x.rad)) {
    const liste = proTeil.get(t.id) || [];
    if (!liste.length) { geos.set(t.id, null); continue; }
    const p = new Float32Array(liste.length * 3), n = new Float32Array(liste.length * 3);
    for (let i = 0; i < liste.length; i++) {
      const v = liste[i];
      for (let a = 0; a < 3; a++) p[3 * i + a] = (pos[3 * v + a] - t.pos[a]) * MM;
    }
    // Flach schattiert: jedes Dreieck mit seiner eigenen Normale – so liest sich jede Fase als ebene Facette mit harter Kante
    for (let i = 0; i < liste.length; i += 3) {
      const o = 3 * i;
      const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2];
      const wx = p[o + 6] - p[o], wy = p[o + 7] - p[o + 1], wz = p[o + 8] - p[o + 2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (l > 0) { nx /= l; ny /= l; nz /= l; } else { const v = 3 * liste[i]; nx = nor[v]; ny = nor[v + 1]; nz = nor[v + 2]; }
      for (let e = 0; e < 3; e++) { n[o + 3 * e] = nx; n[o + 3 * e + 1] = ny; n[o + 3 * e + 2] = nz; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
    // Schweißraupen dieses Teils (Lagematrizen, relativ zur Teilposition)
    const raupe = naehte.get(t.id);
    if (raupe) {
      for (let i = 0; i < raupe.length; i += 16) for (let a = 0; a < 3; a++) raupe[i + 12 + a] = (raupe[i + 12 + a] - t.pos[a]) * MM;
      g.userData.naht = new Float32Array(raupe);
    }
    geos.set(t.id, g);
  }
  // Ganze Hülle in einem Stück (absolute Meter) – Aufkleber werden darauf projiziert, damit sie über Teilgrenzen und Fasen laufen
  const alle = [];
  for (const liste of proTeil.values()) for (const v of liste) alle.push(v);
  if (alle.length) {
    const p = new Float32Array(alle.length * 3);
    for (let i = 0; i < alle.length; i++) for (let a = 0; a < 3; a++) p[3 * i + a] = pos[3 * alle[i] + a] * MM;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.computeVertexNormals();
    geos.ganz = g;
  }
  return geos;
}

// Die ganze gewachsene Hülle, verschoben in die Koordinaten eines Teils (für Aufkleber), oder null
export function organischeHuelleGanz(part) {
  const huelle = part.huelle;
  if (!Array.isArray(huelle)) return null;
  const geos = cache.get(JSON.stringify(huelle));
  if (!geos?.ganz) return null;
  return { geo: geos.ganz, versatz: part.pos.map((v) => -v * MM) };
}

// Geometrie für ein Rumpfteil im organischen Stil (oder null, dann zeichnet meshes.js wie gewohnt)
export function organischeGeometrie(part) {
  const huelle = part.huelle;
  if (!Array.isArray(huelle) || !huelle.some((t) => t.id === part.id)) return null;
  const schluessel = JSON.stringify(huelle);
  let geos = cache.get(schluessel);
  if (!geos) {
    geos = huelleBauen(huelle);
    cache.set(schluessel, geos);
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
  }
  const g = geos.get(part.id);
  if (!g) return null;
  const kopie = g.clone();
  kopie.userData = { naht: g.userData.naht };
  return kopie;
}
