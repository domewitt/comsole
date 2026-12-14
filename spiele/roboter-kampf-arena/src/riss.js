// Hildes Risse: Draufsicht und Seitenansicht eines Gegners, gezeichnet aus seinem echten 3D-Modell – denselben Meshes,
// die in der Arena fahren (buildPartObject je Bauteil). Der Kantenriss (src/kantenriss.js) liefert jede sichtbare Körperkante
// und jeden Umriss mit Verdeckung; hier kommen die zeichnerischen Zutaten dazu: Mittellinien, Drehrichtung, Flugkreis,
// Schlagstellung der Gelenkwaffen (Strich-Zweipunkt) und die Elektrik unter dem Deckel als verdeckte Kante.
//
// Bot-Koordinaten (mm): x = rechts, y = oben, z = hinten (vorn ist −z).
// Draufsicht: Front nach rechts, linke Seite oben. Seitenansicht: von rechts gesehen, Front nach rechts, Boden unten.
import * as THREE from 'three';
import { buildKatalog, waffenGeometrie, istRotor, istArm } from './model.js';
import { ARME, armRuhe } from './data.js';
import { buildPartObject } from './meshes.js';
import { sammleDreiecke, riss } from './kantenriss.js';

let KAT = null;
const kat = () => (KAT ||= buildKatalog());
const DEG = Math.PI / 180;
const r1 = (v) => Math.round(v * 10) / 10;

const INNEN = /^(akku|empfaenger|schalter|regler|waffenmotor|tank)/;
const FEIN = 4.5;   // Meshes unter diesem Radius (mm) – Schrauben, Nieten, Kabel – bekommen die feine Linie
const kreisPfad = (cx, cy, r) => `M${r1(cx + r)} ${r1(cy)} A${r1(r)} ${r1(r)} 0 1 0 ${r1(cx - r)} ${r1(cy)} A${r1(r)} ${r1(r)} 0 1 0 ${r1(cx + r)} ${r1(cy)}`;

// Das 3D-Modell eines Bauplans, zerlegt in Dreiecke je Teil (mit „|fein“ für Kleinteile), dazu die Gelenkwaffen in
// Schlagstellung. Einmal je Bauplan gebaut; die Meshes werden danach wieder freigegeben.
const CACHE = new WeakMap();
function modell(bp) {
  if (CACHE.has(bp)) return CACHE.get(bp);
  const wurzel = new THREE.Group(), schlag = new THREE.Group();
  for (const p of bp.parts) {
    const o = buildPartObject(p, kat());
    o.userData.teil = p.id;
    wurzel.add(o);
    const arm = ARME[p.form];
    if (istArm(p) && arm && Math.abs(arm.schlag(p.dims) - armRuhe(p.form, p.dims)) > 3) {
      const o2 = buildPartObject(p, kat());
      if (o2.userData.arm) {
        o2.userData.teil = p.id;
        o2.userData.arm.rotation.x = (p.hinten ? -1 : 1) * arm.schlag(p.dims) * DEG;
        if (o2.userData.gehaeuse) o2.remove(o2.userData.gehaeuse);
        schlag.add(o2);
      }
    }
  }
  const teilVon = (o) => {
    let id = '?';
    for (let q = o; q; q = q.parent) if (q.userData.teil) { id = q.userData.teil; break; }
    const geo = o.geometry;
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    const r = geo.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() * 1000;
    return r < FEIN ? `${id}|fein` : id;
  };
  const gruppen = sammleDreiecke(wurzel, teilVon);
  const schlagGruppen = sammleDreiecke(schlag, (o) => { for (let q = o; q; q = q.parent) if (q.userData.teil) return q.userData.teil; return '?'; });
  const frei = (w) => w.traverse((o) => o.geometry?.dispose?.());
  frei(wurzel); frei(schlag);
  const m = { gruppen, schlagGruppen };
  CACHE.set(bp, m);
  return m;
}

const grenzenVon = (gruppen, filter = () => true) => {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const [k, listen] of gruppen) {
    if (!filter(k)) continue;
    for (const t of listen) for (let i = 0; i < t.length; i += 3) for (let a = 0; a < 3; a++) {
      if (t[i + a] < min[a]) min[a] = t[i + a];
      if (t[i + a] > max[a]) max[a] = t[i + a];
    }
  }
  return { min, max };
};

// Abmessungen des Bots aus dem 3D-Modell (mm) – für Maßstab, Lage auf dem Blatt und Bemaßung
export function rissMasse(bp) {
  const { gruppen, schlagGruppen } = modell(bp);
  const { min, max } = grenzenVon(gruppen, (k) => !INNEN.test(k));
  const rumpf = grenzenVon(gruppen, (k) => /^(grund|wand|deckel|stirn|heckplatte)/.test(k));
  const r = Number.isFinite(rumpf.min[0]) ? rumpf : { min, max };
  // Seitenansicht mit Schlagstellung der Gelenkwaffen: braucht oft mehr Platz nach vorn oder oben
  const sg = grenzenVon(schlagGruppen);
  const zMin = Math.min(min[2], sg.min[2]), zMax = Math.max(max[2], sg.max[2]), yMax = Math.max(max[1], sg.max[1]);
  const seite = { zMin, zMax, L: zMax - zMin, H: yMax - min[1] };
  return { min, max, L: max[2] - min[2], W: max[0] - min[0], H: max[1] - min[1], rumpf: r, seite };
}

// Genormte Maßstäbe; ein Blatt hat 3 px je mm (A3). Liefert den größten, bei dem der Bot in den Platz passt.
export function rissMassstab(M, platzL, platzW, platzH, seiteL = platzL, seiteH = platzH) {
  for (const [name, f] of [['1:1', 1], ['1:1,5', 1.5], ['1:2', 2], ['1:2,5', 2.5], ['1:3', 3], ['1:4', 4], ['1:5', 5]]) {
    const s = 3 / f;
    if (M.L * s <= platzL && M.W * s <= platzW && M.H * s <= platzH && M.seite.L * s <= seiteL && M.seite.H * s <= seiteH) return { name, s };
  }
  return { name: '1:6', s: 0.5 };
}

// Linien eines Risses als Pfade aufs Blatt: je Teil ein Pfad (so zeichnet Hildes Stift Teil für Teil), Kleinteile fein,
// Elektrik unter dem Deckel gestrichelt. Reihenfolge wie im Bauplan: Rahmen, Räder, Waffe, Deko.
function linienZeichnen(z, bp, ergebnis, abb) {
  const pfad = (segs) => segs.map((s) => { const [a, b] = abb(s[0], s[1]), [c, d] = abb(s[2], s[3]); return `M${r1(a)} ${r1(b)}L${r1(c)} ${r1(d)}`; }).join('');
  const reihe = [...bp.parts.map((p) => p.id), '?'];
  const innen = [];
  for (const id of reihe) {
    for (const k of [id, `${id}|fein`]) {
      const e = ergebnis.get(k);
      if (!e) continue;
      if (INNEN.test(id)) { innen.push(e); if (e.sichtbar.length) z.P(pfad(e.sichtbar), 'n'); continue; }
      if (e.sichtbar.length) z.P(pfad(e.sichtbar), k.endsWith('|fein') ? 'n' : 'w');
    }
  }
  const verdeckt = innen.flatMap((e) => e.verdeckt);
  if (verdeckt.length) z.P(pfad(verdeckt), 'v');
}

const istInnen = (k) => INNEN.test(k);

// =====================================================================
// Draufsicht. hx = Bildschirm-x des Hecks (z max), ym = Bildschirm-y der Mittellinie (x = 0).
// =====================================================================
export function rissOben(z, bp, M, hx, ym, s) {
  const { L, P, K } = z;
  const X = (bz) => hx + (M.max[2] - bz) * s, Y = (bx) => ym + bx * s;
  const { gruppen } = modell(bp);
  const erg = riss(gruppen, 'oben', { res: Math.max(1.5, s * 1.6), verdeckt: istInnen });
  // Ansicht oben: u = −z, v = x
  linienZeichnen(z, bp, erg, (u, v) => [X(-u), Y(v)]);
  // Mittellinie und Radachsen
  L(X(M.max[2]) - 14, ym, X(M.min[2]) + 14, ym, 'm');
  for (const p of bp.parts.filter((q) => q.art === 'antrieb')) {
    const rad = kat().get(p.radId)?.specs;
    if (rad) L(X(p.pos[2]), Y(p.pos[0] - rad.breite / 2) - 6, X(p.pos[2]), Y(p.pos[0] + rad.breite / 2) + 6, 'm');
  }
  for (const p of bp.parts.filter(istRotor)) {
    const { R: rr, t } = waffenGeometrie(p);
    if (p.waffe?.achse === 'quer') L(X(p.pos[2]), Y(p.pos[0] - t / 2) - 10, X(p.pos[2]), Y(p.pos[0] + t / 2) + 10, 'm');
    else {
      // Horizontaler Spinner: Flugkreis als Strich-Zweipunkt, Drehrichtung
      const cx = X(p.pos[2]), cy = Y(p.pos[0]);
      P(kreisPfad(cx, cy, rr * s), 'z');
      P(z.bogen(cx, cy, (rr + 9) * s, -60, -20), 'n');
      z.pfeil(cx + Math.cos(-20 * DEG) * (rr + 9) * s, cy + Math.sin(-20 * DEG) * (rr + 9) * s, Math.sin(20 * DEG), Math.cos(20 * DEG), 'f', 7, 2);
      L(cx - 6, cy, cx + 6, cy, 'm'); L(cx, cy - 6, cx, cy + 6, 'm');
    }
  }
  void K;
  return { X, Y };
}

// =====================================================================
// Seitenansicht (von rechts). hx = Bildschirm-x des Hecks, yb = Bildschirm-y des Bodens (y min).
// =====================================================================
export function rissSeite(z, bp, M, hx, yb, s) {
  const { L, P } = z;
  const X = (bz) => hx + (M.max[2] - bz) * s, Y = (by) => yb - (by - M.min[1]) * s;
  const { gruppen, schlagGruppen } = modell(bp);
  // Boden mit Schraffur
  const xl = X(Math.max(M.max[2], M.seite.zMax)) - 30, xr = X(Math.min(M.min[2], M.seite.zMin)) + 30;
  L(xl, yb, xr, yb);
  let sch = '';
  for (let x = xl + 4; x < xr; x += 9) sch += `M${r1(x)} ${r1(yb + 1)} L${r1(x - 6)} ${r1(yb + 8)} `;
  P(sch, 'n');
  const erg = riss(gruppen, 'seite', { res: Math.max(1.5, s * 1.6), verdeckt: istInnen });
  // Ansicht seite: u = −z, v = −y
  linienZeichnen(z, bp, erg, (u, v) => [X(-u), Y(-v)]);
  // Radachsen
  for (const p of bp.parts.filter((q) => q.art === 'antrieb' && q.pos[0] > 0)) {
    const r = (kat().get(p.radId)?.specs?.durchmesser || 60) / 2 * s, cx = X(p.pos[2]), cy = Y(p.pos[1]);
    L(cx - r - 6, cy, cx + r + 6, cy, 'm'); L(cx, cy - r - 6, cx, cy + r + 6, 'm');
  }
  // Rotoren: Achskreuz und Drehrichtung (oben nach vorn)
  for (const p of bp.parts.filter(istRotor)) {
    const { R: rr, t } = waffenGeometrie(p);
    const cx = X(p.pos[2]), cy = Y(p.pos[1]);
    if (p.waffe?.achse === 'quer') {
      L(cx - rr * s - 8, cy, cx + rr * s + 8, cy, 'm'); L(cx, cy - rr * s - 8, cx, cy + rr * s + 8, 'm');
      P(z.bogen(cx, cy, rr * s + 9, 215, 290), 'n');
      z.pfeil(cx + Math.cos(290 * DEG) * (rr * s + 9), cy + Math.sin(290 * DEG) * (rr * s + 9), 0.94, 0.34, 'f', 7, 2);
    } else L(cx, cy - (t / 2) * s - 14 * s, cx, yb + 4, 'm');
  }
  // Schlagstellung der Gelenkwaffen als Strich-Zweipunkt, mit Schwenkbogen
  if (schlagGruppen.size) {
    const sErg = riss(schlagGruppen, 'seite', { res: Math.max(1.5, s * 1.6) });
    const pf = [];
    for (const { sichtbar } of sErg.values()) for (const q of sichtbar) pf.push(`M${r1(X(q[0] * -1))} ${r1(Y(-q[1]))}L${r1(X(-q[2]))} ${r1(Y(-q[3]))}`);
    // Umrisse der Schlagstellung als Strich-Zweipunkt (je Stück ein Pfad, sonst wird das Muster unruhig)
    if (pf.length) P(pf.join(''), 'z');
    for (const p of bp.parts.filter(istArm)) {
      const arm = ARME[p.form];
      if (!arm) continue;
      const ruhe = armRuhe(p.form, p.dims), schlag = arm.schlag(p.dims);
      if (Math.abs(ruhe - schlag) < 3) continue;
      const cx = X(p.pos[2]), cy = Y(p.pos[1]), rr = Math.max(20, (p.dims.laenge || 60) * 0.7) * s;
      const w = (deg) => (p.hinten ? 180 + deg : -deg);   // Bildschirmwinkel: vorn = 0°, oben = −90°
      const a = w(ruhe), b = w(schlag);
      P(z.bogen(cx, cy, rr, Math.min(a, b), Math.max(a, b)), 'n');
      const e = b * DEG, rich = b > a ? 1 : -1;
      z.pfeil(cx + Math.cos(e) * rr, cy + Math.sin(e) * rr, -Math.sin(e) * rich, Math.cos(e) * rich, 'f', 7, 2);
    }
  }
  return { X, Y, oben: Y(M.max[1]) };
}
