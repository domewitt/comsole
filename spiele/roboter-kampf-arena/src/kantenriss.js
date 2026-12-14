// Kantenriss: macht aus dem echten 3D-Modell eines Bots (dieselben Meshes wie in der Arena) eine Strichzeichnung in
// Draufsicht oder Seitenansicht – mit Körperkanten, Umrissen gewölbter Flächen und Verdeckung wie in einer CAD-Zeichnung.
//
// Verfahren: Alle Dreiecke werden parallel projiziert und in einen Tiefenpuffer gerastert. Kanten sind Ränder offener
// Flächen, Knicke ab KNICK Grad und Umrisse (eine Nachbarfläche zeigt zum Betrachter, die andere weg). Jede Kante wird
// abgetastet; was hinter dem Tiefenpuffer liegt, ist verdeckt.
//
// Bot-Koordinaten in mm: x = rechts, y = oben, z = hinten. Ansichten liefern (u, v, tiefe) in mm:
//   oben:  u = −z (vorn rechts), v = x (links oben), tiefe = y
//   seite: u = −z,               v = −y (Boden unten), tiefe = x (von rechts gesehen)
import * as THREE from 'three';

const KNICK = 38;          // ab diesem Winkel zwischen zwei Flächen ist es eine Körperkante
const KNICK_COS = Math.cos((KNICK * Math.PI) / 180);
export const ANSICHT = {
  oben: { p: (v) => [-v.z, v.x, v.y], blick: new THREE.Vector3(0, 1, 0) },
  seite: { p: (v) => [-v.z, -v.y, v.x], blick: new THREE.Vector3(1, 0, 0) },
};

// Dreiecke eines Objekts in Weltkoordinaten (mm), nach Teil gruppiert. teilVon(obj) liefert den Schlüssel.
export function sammleDreiecke(wurzel, teilVon, nimm = () => true) {
  wurzel.updateMatrixWorld(true);
  const gruppen = new Map();
  const v = new THREE.Vector3(), m = new THREE.Matrix4(), im = new THREE.Matrix4();
  wurzel.traverse((o) => {
    if (!o.isMesh || !o.visible || o.userData.kontur || !nimm(o)) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (mat?.transparent && mat.map) return;   // Aufkleber und Tattoos: Bild, keine Form
    if (mat?.visible === false || (mat?.opacity ?? 1) < 0.05) return;
    // unsichtbar geschaltete Eltern (z. B. Platzhalter) zählen nicht
    for (let p = o.parent; p; p = p.parent) if (!p.visible) return;
    const geo = o.geometry, pos = geo.attributes.position;
    if (!pos) return;
    const idx = geo.index ? geo.index.array : null;
    const n = idx ? idx.length : pos.count;
    const mats = o.isInstancedMesh ? Array.from({ length: o.count }, (_, i) => { o.getMatrixAt(i, im); return new THREE.Matrix4().multiplyMatrices(o.matrixWorld, im); }) : [o.matrixWorld];
    const schluessel = teilVon(o);
    if (!gruppen.has(schluessel)) gruppen.set(schluessel, []);
    const liste = gruppen.get(schluessel);
    for (const mw of mats) {
      m.copy(mw);
      const tri = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(pos, idx ? idx[i] : i).applyMatrix4(m);
        tri[i * 3] = v.x * 1000; tri[i * 3 + 1] = v.y * 1000; tri[i * 3 + 2] = v.z * 1000;
      }
      liste.push(tri);
    }
  });
  return gruppen;
}

// Kanten einer Dreiecksliste für eine Blickrichtung: [[ax,ay,az,bx,by,bz, art], …], art 0 = Umriss/Rand/scharfer Knick
function kantenVon(tri, blick) {
  const q = (a) => Math.round(a * 50);           // 0,02 mm Raster zum Verschweißen
  const ids = new Map(), punkte = [];
  const id = (i) => {
    const k = `${q(tri[i])},${q(tri[i + 1])},${q(tri[i + 2])}`;
    let j = ids.get(k);
    if (j === undefined) { j = punkte.length / 3; ids.set(k, j); punkte.push(tri[i], tri[i + 1], tri[i + 2]); }
    return j;
  };
  const nf = tri.length / 9, normalen = new Float32Array(nf * 3), kanten = new Map();
  for (let f = 0; f < nf; f++) {
    const o = f * 9;
    const ax = tri[o + 3] - tri[o], ay = tri[o + 4] - tri[o + 1], az = tri[o + 5] - tri[o + 2];
    const bx = tri[o + 6] - tri[o], by = tri[o + 7] - tri[o + 1], bz = tri[o + 8] - tri[o + 2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) continue;
    nx /= l; ny /= l; nz /= l;
    normalen[f * 3] = nx; normalen[f * 3 + 1] = ny; normalen[f * 3 + 2] = nz;
    const e = [id(o), id(o + 3), id(o + 6)];
    for (let k = 0; k < 3; k++) {
      const a = e[k], b = e[(k + 1) % 3];
      if (a === b) continue;
      const key = a < b ? a * 1e7 + b : b * 1e7 + a;
      const eintrag = kanten.get(key);
      if (eintrag) eintrag.push(f); else kanten.set(key, [f]);
    }
  }
  const aus = [];
  for (const [key, fs] of kanten) {
    let art = -1;
    if (fs.length === 1) art = 0;
    else {
      const f1 = fs[0] * 3;
      // Doppelseitige Flächen (gleiche Fläche zweimal) zählen als Rand
      let alleGleich = true, knick = false, umriss = false;
      const d1 = normalen[f1] * blick.x + normalen[f1 + 1] * blick.y + normalen[f1 + 2] * blick.z;
      for (let i = 1; i < fs.length; i++) {
        const f2 = fs[i] * 3;
        const c = normalen[f1] * normalen[f2] + normalen[f1 + 1] * normalen[f2 + 1] + normalen[f1 + 2] * normalen[f2 + 2];
        if (Math.abs(c) < 0.999) alleGleich = false;
        if (c < KNICK_COS && c > -0.999) knick = true;
        const d2 = normalen[f2] * blick.x + normalen[f2 + 1] * blick.y + normalen[f2 + 2] * blick.z;
        // Umriss: eine Fläche zeigt zum Betrachter, die andere nicht (auch genau seitlich – wichtig für Kugeln,
        // deren Äquator mitten in einem Flächenring liegt)
        if ((d1 > 1e-3) !== (d2 > 1e-3) || (d1 < -1e-3) !== (d2 < -1e-3)) umriss = true;
      }
      if (knick || umriss || (alleGleich && fs.length === 2 && fs.length > 1 && false)) art = 0;
    }
    if (art < 0) continue;
    const a = Math.floor(key / 1e7), b = key % 1e7;
    aus.push(punkte[a * 3], punkte[a * 3 + 1], punkte[a * 3 + 2], punkte[b * 3], punkte[b * 3 + 1], punkte[b * 3 + 2]);
  }
  return aus;
}

// Tiefenpuffer in der Bildebene (u, v in mm), Auflösung res Zellen je mm
class Tiefe {
  constructor(u0, v0, u1, v1, res) {
    this.u0 = u0; this.v0 = v0; this.res = res;
    this.w = Math.ceil((u1 - u0) * res) + 2; this.h = Math.ceil((v1 - v0) * res) + 2;
    this.d = new Float32Array(this.w * this.h).fill(-Infinity);
  }
  dreieck(a, b, c) {
    const r = this.res;
    const ax = (a[0] - this.u0) * r, ay = (a[1] - this.v0) * r, bx = (b[0] - this.u0) * r, by = (b[1] - this.v0) * r, cx = (c[0] - this.u0) * r, cy = (c[1] - this.v0) * r;
    const fl = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(fl) < 1e-9) return;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(this.w - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(this.h - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / fl;
        const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / fl;
        const w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
        const i = y * this.w + x;
        if (z > this.d[i]) this.d[i] = z;
      }
    }
  }
  // Größte Tiefe (= nächste Fläche) in der Zelle und den direkten Nachbarn: gegen Rasterfehler an Kanten
  bei(u, v) {
    const x = Math.floor((u - this.u0) * this.res), y = Math.floor((v - this.v0) * this.res);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return -Infinity;
    return this.d[y * this.w + x];
  }
  min3(u, v) {
    const x = Math.floor((u - this.u0) * this.res), y = Math.floor((v - this.v0) * this.res);
    let m = Infinity;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
      m = Math.min(m, this.d[yy * this.w + xx]);
    }
    return m;
  }
}

// Riss einer Ansicht: liefert je Teil { sichtbar: [[u1,v1,u2,v2], …], verdeckt: […] } in mm der Bildebene.
// zusatz: weitere Teile, die nur gezeichnet, aber nicht verdecken sollen (z. B. Schlagstellung) – als eigene Gruppen
export function riss(gruppen, ansicht, { res = 2, toleranz = 0.6, verdeckt = () => false, schatten = new Map() } = {}) {
  const A = ANSICHT[ansicht];
  let u0 = Infinity, v0 = Infinity, u1 = -Infinity, v1 = -Infinity;
  const proj = new Map();
  for (const [teil, listen] of gruppen) {
    const pl = listen.map((tri) => {
      const p = new Float32Array(tri.length);
      for (let i = 0; i < tri.length; i += 3) {
        const [u, v, t] = A.p({ x: tri[i], y: tri[i + 1], z: tri[i + 2] });
        p[i] = u; p[i + 1] = v; p[i + 2] = t;
        if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
      }
      return p;
    });
    proj.set(teil, pl);
  }
  const T = new Tiefe(u0 - 2, v0 - 2, u1 + 2, v1 + 2, res);
  for (const [teil, pl] of proj) {
    if (schatten.get(teil) === false) continue;   // zeichnet, verdeckt aber nichts
    for (const p of pl) for (let i = 0; i < p.length; i += 9) T.dreieck([p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]]);
  }
  const schritt = 0.5 / res;
  const aus = new Map();
  for (const [teil, listen] of gruppen) {
    const sicht = [], weg = [];
    const mitVerdeckt = verdeckt(teil);
    for (const tri of listen) {
      const k = kantenVon(tri, A.blick);
      for (let i = 0; i < k.length; i += 6) {
        const a = A.p({ x: k[i], y: k[i + 1], z: k[i + 2] }), b = A.p({ x: k[i + 3], y: k[i + 4], z: k[i + 5] });
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < 0.05) continue;   // Kante zeigt auf den Betrachter
        const n = Math.max(1, Math.ceil(len / schritt));
        let lauf = null, art = null;
        const ende = (t) => {
          if (lauf === null) return;
          const seg = [a[0] + (b[0] - a[0]) * lauf, a[1] + (b[1] - a[1]) * lauf, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          if (Math.hypot(seg[2] - seg[0], seg[3] - seg[1]) > 0.15) (art ? sicht : weg).push(seg);
          lauf = null;
        };
        for (let j = 0; j <= n; j++) {
          const t = j / n, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t;
          const tol = toleranz + 0.02 * len / n;
          const s = z + tol >= T.min3(u, v) || z + tol >= T.bei(u, v);
          if (!s && !mitVerdeckt) { if (lauf !== null && art) ende(t); continue; }
          if (lauf === null) { lauf = t; art = s; }
          else if (art !== s) { ende(t); lauf = t; art = s; }
        }
        ende(1);
      }
    }
    aus.set(teil, { sichtbar: verbinde(sicht), verdeckt: verbinde(weg) });
  }
  return aus;
}

// Kollineare, aneinanderstoßende Stücke zusammenfassen (weniger Pfadpunkte, ruhigere Striche)
function verbinde(segs) {
  if (segs.length < 2) return segs;
  const out = [];
  const key = (x, y) => `${Math.round(x * 20)},${Math.round(y * 20)}`;
  const anfang = new Map();
  segs.forEach((s, i) => { const k = key(s[0], s[1]); (anfang.get(k) || anfang.set(k, []).get(k)).push(i); });
  const benutzt = new Uint8Array(segs.length);
  for (let i = 0; i < segs.length; i++) {
    if (benutzt[i]) continue;
    benutzt[i] = 1;
    const s = segs[i].slice();
    for (;;) {
      const kand = anfang.get(key(s[2], s[3]));
      const dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy);
      const j = kand?.find((m) => !benutzt[m] && (() => { const t = segs[m]; const ex = t[2] - t[0], ey = t[3] - t[1], lm = Math.hypot(ex, ey); return Math.abs(dx * ey - dy * ex) / (l * lm) < 0.002 && dx * ex + dy * ey > 0; })());
      if (j === undefined) break;
      benutzt[j] = 1; s[2] = segs[j][2]; s[3] = segs[j][3];
    }
    out.push(s);
  }
  return out;
}
