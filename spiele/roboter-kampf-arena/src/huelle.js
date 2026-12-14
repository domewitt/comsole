// Geschlossene Hülle: Wo Panzerung gewählt ist, soll der Bot dicht sein – auch neben einer schmalen Scheibe oder vor vier Rädern.
// Deckel, Stirnblech, Heckblech und Seitenwände werden deshalb nicht als feste Platten gesetzt, sondern aus einem Raster
// zusammengesetzt: Jede Zelle, in die ein Bauteil ragt oder durch die eine Waffe dreht bzw. schwenkt, bleibt frei. Die übrigen
// Zellen werden zu möglichst wenigen Rechtecken zusammengefasst – das sind dann die Bleche.
import { ARME, armRuhe } from './data.js';
import { teilQuader, armGeometrie, waffenGeometrie, istRotor, istArm } from './model.js';

const DEG = Math.PI / 180;
// Was selbst zur Hülle gehört oder außen am Bot hängt, ist kein Hindernis
const HUELLE = /^(grund|wand-|deckel|heckplatte|stirn|radschutz-|keil|gabel|kufe|magnet-|deko-|auge-|buegel)/;
const LUFT = { rotor: 5, arm: 0.5, teil: 1.5 };   // Abstand (mm), den ein Blech zu Waffe bzw. Bauteil hält

const kasten = (min, max, luft = 0) => ({ min: min.map((v) => v - luft), max: max.map((v) => v + luft) });
const ausQuader = (q, luft) => kasten(q.center.map((c, i) => c - q.ext[i] / 2), q.center.map((c, i) => c + q.ext[i] / 2), luft);

// Schwenkbereich eines Waffenarms: Arm von der Ruhelage bis zum Schlag in Schritten gedreht. Lange Teile werden vorher in kurze
// Stücke geteilt, sonst wäre der Hüllquader eines schräg stehenden Arms viel größer als der Arm selbst.
function armSchwenk(p) {
  const ruhe = armRuhe(p.form, p.dims), schlag = ARME[p.form].schlag(p.dims);
  const sgn = p.hinten ? -1 : 1;
  const stuecke = [];
  for (const t of armGeometrie(p)) {
    if (t.punkte) { stuecke.push(t.punkte); continue; }
    const lang = t.e.indexOf(Math.max(...t.e)), n = Math.max(1, Math.ceil(t.e[lang] / 12));
    for (let i = 0; i < n; i++) {
      const c = t.c.slice(), e = t.e.slice();
      e[lang] = t.e[lang] / n;
      c[lang] = t.c[lang] - t.e[lang] / 2 + (i + 0.5) * e[lang];
      stuecke.push([-1, 1].flatMap((sx) => [-1, 1].flatMap((sy) => [-1, 1].map((sz) => [c[0] + sx * e[0] / 2, c[1] + sy * e[1] / 2, c[2] + sz * e[2] / 2]))));
    }
  }
  const boxen = [], N = 16;
  for (let i = 0; i <= N; i++) {
    const w = sgn * (ruhe + (schlag - ruhe) * i / N) * DEG, co = Math.cos(w), si = Math.sin(w);
    for (const punkte of stuecke) {
      const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const [x, y, z] of punkte) {
        const v = [x, y * co - z * si, y * si + z * co];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k] + p.pos[k]); max[k] = Math.max(max[k], v[k] + p.pos[k]); }
      }
      boxen.push(kasten(min, max, LUFT.arm));
    }
  }
  return boxen;
}

// Alle Hindernisse eines Bauplans als Quader (mm). nurWaffen: nur Dreh- und Schwenkbereiche der Waffen – für die Seitenwände,
// an denen Motoren und Regler schon immer anliegen dürfen. eng: Bauteile ohne Luft – für Bleche, die bündig an ein Teil stoßen dürfen.
export function hindernisse(parts, kat, { nurWaffen = false, eng = false } = {}) {
  const boxen = [];
  for (const p of parts) {
    if (HUELLE.test(p.id) || p.art === 'deko' || p.form === 'zier') continue;
    if (nurWaffen && !istRotor(p) && !istArm(p)) continue;
    if (istRotor(p)) {
      // Drehbereich: Scheibe und Trommel drehen in ihrem eigenen Hüllquader, der Horizontalbalken überstreicht einen ganzen Kreis
      const { R, t } = waffenGeometrie(p);
      const h = p.waffe?.achse === 'quer' ? [t / 2, R, R] : [R, t / 2, R];
      boxen.push(kasten(p.pos.map((c, i) => c - h[i]), p.pos.map((c, i) => c + h[i]), LUFT.rotor));
    } else if (istArm(p)) {
      if (!nurWaffen) boxen.push(ausQuader(teilQuader(p, kat)[1], LUFT.arm));
      boxen.push(...armSchwenk(p));
    } else {
      for (const q of teilQuader(p, kat)) boxen.push(ausQuader(q, eng ? 0 : LUFT.teil));
    }
  }
  return boxen;
}

// Ein Blech in einer Ebene zerlegen. u, v: die beiden Achsen der Fläche (0 = x, 1 = y, 2 = z) mit ihrem Bereich [von, bis];
// n: Dickenachse mit Bereich. Liefert Rechtecke { u: [von, bis], v: [von, bis] } – das größte zuerst.
export function zerlege({ u, v, n, anker }, boxen, raster = 5, mindest = 8) {
  const [ua, ub] = u.bereich, [va, vb] = v.bereich, [na, nb] = n.bereich;
  if (ub - ua < mindest || vb - va < mindest) return [];
  const nu = Math.max(1, Math.round((ub - ua) / raster)), nv = Math.max(1, Math.round((vb - va) / raster));
  const du = (ub - ua) / nu, dv = (vb - va) / nv, EPS = 0.01;
  // Nur Hindernisse, die die Blechdicke überhaupt schneiden
  const relevant = boxen.filter((b) => b.max[n.achse] > na + EPS && b.min[n.achse] < nb - EPS
    && b.max[u.achse] > ua && b.min[u.achse] < ub && b.max[v.achse] > va && b.min[v.achse] < vb);
  const frei = Array.from({ length: nv }, (_, j) => Array.from({ length: nu }, (_, i) => {
    const u0 = ua + i * du, u1 = u0 + du, v0 = va + j * dv, v1 = v0 + dv;
    return !relevant.some((b) => b.max[u.achse] > u0 + EPS && b.min[u.achse] < u1 - EPS && b.max[v.achse] > v0 + EPS && b.min[v.achse] < v1 - EPS);
  }));
  // Immer das größte freie Rechteck zuerst nehmen (Histogramm je Zeile) – so wird z. B. der Deckel hinter einer Scheibe ein
  // großes Blech über die volle Breite und daneben zwei schmale Streifen, statt in lange Längsstreifen zu zerfallen
  const belegt = frei.map((z) => z.map(() => false));
  const rechtecke = [];
  for (;;) {
    let best = null;
    const hoehe = new Array(nu).fill(0);
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) hoehe[i] = frei[j][i] && !belegt[j][i] ? hoehe[i] + 1 : 0;
      const stapel = [];
      for (let i = 0; i <= nu; i++) {
        const h = i < nu ? hoehe[i] : 0;
        while (stapel.length && hoehe[stapel[stapel.length - 1]] >= h) {
          const hh = hoehe[stapel.pop()], links = stapel.length ? stapel[stapel.length - 1] + 1 : 0;
          const flaeche = hh * (i - links) * du * dv;
          if (hh && (!best || flaeche > best.flaeche)) best = { flaeche, i0: links, i1: i, j0: j - hh + 1, j1: j + 1 };
        }
        stapel.push(i);
      }
    }
    if (!best) break;
    for (let j = best.j0; j < best.j1; j++) for (let i = best.i0; i < best.i1; i++) belegt[j][i] = true;
    const r = { u: [ua + best.i0 * du, ua + best.i1 * du], v: [va + best.j0 * dv, va + best.j1 * dv] };
    if (r.u[1] - r.u[0] >= mindest - EPS && r.v[1] - r.v[0] >= mindest - EPS) rechtecke.push(r);
  }
  // Nur Bleche behalten, die irgendwo festgeschraubt sind: am Anker (Wand, Grundplatte) oder an einem Nachbarblech, das es ist
  const fest = anker ? rechtecke.filter((r) => anker(r)) : rechtecke.slice();
  const beruehrt = (a, b) => {
    const uu = Math.min(a.u[1], b.u[1]) - Math.max(a.u[0], b.u[0]), vv = Math.min(a.v[1], b.v[1]) - Math.max(a.v[0], b.v[0]);
    return (Math.abs(uu) < EPS && vv >= 10) || (Math.abs(vv) < EPS && uu >= 10);
  };
  for (let neu = true; neu;) {
    neu = false;
    for (const r of rechtecke) if (!fest.includes(r) && fest.some((f) => beruehrt(f, r))) { fest.push(r); neu = true; }
  }
  return fest.sort((a, b) => (b.u[1] - b.u[0]) * (b.v[1] - b.v[0]) - (a.u[1] - a.u[0]) * (a.v[1] - a.v[0]));
}

// Rechteck einer Fläche → Mittelpunkt und Kantenlängen in x, y, z
export function quaderAus(r, { u, v, n }) {
  const c = [0, 0, 0], e = [0, 0, 0];
  for (const [achse, [a, b]] of [[u.achse, r.u], [v.achse, r.v], [n.achse, n.bereich]]) { c[achse] = (a + b) / 2; e[achse] = b - a; }
  return { c, e };
}
