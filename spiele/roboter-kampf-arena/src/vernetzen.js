// Netz aus einem Distanzfeld (negativ = innen): Punkte, Normalen und Vierecke. Genutzt von der Karosserie (karosserie.js).
// Vernetzung (Dual Contouring): je Gitterzelle mit Vorzeichenwechsel ein Punkt, je geschnittener Kante ein Viereck.
// Bewusst ohne Arrays je Zelle – hier laufen einige hunderttausend Zellen durch.
const ECKEN = [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1];
const KANTEN = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
export function vernetze(feld, min, max, RASTER = 2.5) {
  const nx = Math.ceil((max[0] - min[0]) / RASTER) + 1, ny = Math.ceil((max[1] - min[1]) / RASTER) + 1, nz = Math.ceil((max[2] - min[2]) / RASTER) + 1;
  const sx = 1, sy = nx, sz = nx * ny;
  const wert = new Float32Array(nx * ny * nz);
  // Grobes Vorgitter (jeder 4. Punkt): Fein gerechnet wird nur, wo die Oberfläche in der Nähe sein kann
  const G = 4, gx = Math.ceil((nx - 1) / G) + 1, gy = Math.ceil((ny - 1) / G) + 1, gz = Math.ceil((nz - 1) / G) + 1;
  const grob = new Float32Array(gx * gy * gz);
  for (let k = 0; k < gz; k++) for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) grob[i + gx * (j + gy * k)] = feld(min[0] + i * G * RASTER, min[1] + j * G * RASTER, min[2] + k * G * RASTER);
  const band = G * RASTER * 1.1 + 4;  // nah genug, dass auch die dünnen Schrägplatten fein gerechnet werden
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
