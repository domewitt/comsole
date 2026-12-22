// Bausteine der Hallen (ligen.js): Zuschauerkessel mit Treppen, Toren und zweitem Rang, rechteckige Hallen mit gemalten Wänden,
// Gitterträger, Bodenbeläge rund um den Ring und Requisiten am Ring. Alles wird je Material zu einem Netz zusammengefasst,
// damit eine Halle voller Kleinkram trotzdem nur wenige Zeichenaufrufe kostet.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2, M = 0.42;
const SITZ = 0.27, TIEFE = 0.36, STEIG = 0.19;
const zufallAus = (saat) => { let s = saat >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const mat = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.7, metalness: 0.2, ...o });
const leucht = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
export function leinwand(w, h, malen) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Sammelt Körper je Material und setzt sie am Ende als ein Netz in die Gruppe
export function sammler(g) {
  const nach = new Map(), m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), eins = new THREE.Vector3(1, 1, 1);
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const k = geo.index ? geo.toNonIndexed() : geo;
    k.applyMatrix4(m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), eins));
    (nach.get(m) || nach.set(m, []).get(m)).push(k);
  };
  return {
    box: (w, h, d, m, x, y, z, ry = 0, rx = 0, rz = 0) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz),
    zyl: (r0, r1, h, m, x, y, z, rx = 0, rz = 0, n = 14) => add(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z, rx, 0, rz),
    kugel: (r, m, x, y, z, sy = 1) => add(new THREE.SphereGeometry(r, 10, 7).scale(1, sy, 1), m, x, y, z),
    ring: (r, d, m, x, y, z, rx = Math.PI / 2) => add(new THREE.TorusGeometry(r, d, 6, 20), m, x, y, z, rx),
    // Balken zwischen zwei Punkten
    stab(a, b, d, m) {
      const v = new THREE.Vector3().subVectors(b, a), l = v.length(), k = new THREE.BoxGeometry(d, d, l).toNonIndexed();
      const mm = new THREE.Matrix4().lookAt(new THREE.Vector3(), v, Math.abs(v.y) > l * 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0));
      mm.setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      k.applyMatrix4(mm);
      (nach.get(m) || nach.set(m, []).get(m)).push(k);
    },
    fertig(schatten = false) {
      for (const [m, liste] of nach) { const n = new THREE.Mesh(mergeGeometries(liste), m); n.receiveShadow = schatten; g.add(n); }
      nach.clear();
    },
  };
}

// ---------- Boden rund um den Ring ----------
// Kachel von 2 × 2 m; Farbe und Muster je Halle
export function belag(art) {
  const z = zufallAus(art.length * 31 + 5);
  const t = leinwand(512, 512, (x, w, h) => {
    const flecken = (n, farbe, r0, r1) => { for (let i = 0; i < n; i++) { const px = z() * w, py = z() * h, r = r0 + z() * r1, f = x.createRadialGradient(px, py, 1, px, py, r); f.addColorStop(0, farbe); f.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = f; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.save(); x.translate(ox, oy); x.fillRect(px - r, py - r, 2 * r, 2 * r); x.restore(); } } };
    if (art === 'parkett' || art === 'dielen') {
      const n = art === 'parkett' ? 16 : 8, D = h / n, F = art === 'parkett' ? [176, 124, 70] : [112, 78, 46];
      for (let j = 0; j < n; j++) {
        const stoss = Math.floor(z() * w);
        for (const [a, b] of [[stoss - w, w], [stoss, w]]) { const v = 0.82 + z() * 0.3; x.fillStyle = `rgb(${F.map((c) => Math.round(c * v))})`; x.fillRect(a, j * D, b, D - 1.5); }
        x.fillStyle = 'rgba(30,14,4,0.55)'; x.fillRect(0, (j + 1) * D - 1.5, w, 1.5); x.fillRect(stoss, j * D, 2, D);
        for (let k = 0; k < 6; k++) { x.strokeStyle = 'rgba(50,24,8,0.14)'; const y = (j + z()) * D; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
      }
      if (art === 'dielen') flecken(26, 'rgba(214,176,110,0.32)', 10, 60);      // Sägemehl
    } else if (art === 'beton') {
      x.fillStyle = '#4a453e'; x.fillRect(0, 0, w, h);
      flecken(40, 'rgba(120,112,98,0.25)', 20, 80); flecken(16, 'rgba(12,10,8,0.5)', 8, 46);
      x.strokeStyle = 'rgba(15,12,9,0.7)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h);
    } else if (art === 'gummi') {
      x.fillStyle = '#27313d'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { x.fillStyle = '#2f3b4a'; x.fillRect(i * 256, j * 256, 256, 256); }
      for (let i = 0; i < 2200; i++) { x.fillStyle = z() < 0.5 ? 'rgba(150,180,210,0.14)' : 'rgba(0,0,0,0.2)'; x.fillRect(z() * w, z() * h, 2, 2); }
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 2; for (const k of [0, 256]) { x.strokeRect(k, 0, 256, h); x.strokeRect(0, k, w, 256); }
    } else if (art === 'blech') {
      // Riffelblech
      x.fillStyle = '#2b2523'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.save(); x.translate(i * 32 + 16, j * 32 + 16); x.rotate((i + j) % 2 ? 0.785 : -0.785); x.fillStyle = 'rgba(190,150,130,0.2)'; x.fillRect(-10, -2.5, 20, 5); x.restore(); }
      flecken(20, 'rgba(0,0,0,0.5)', 20, 90); flecken(8, 'rgba(150,50,14,0.2)', 14, 60);
    } else {
      // Bühnenboden: dunkle Platten mit feinen Fugen
      x.fillStyle = '#1a1e26'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 0.85 + z() * 0.4; x.fillStyle = `rgb(${Math.round(27 * v)},${Math.round(32 * v)},${Math.round(41 * v)})`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.5, 0.5);
  return t;
}

// ---------- Zuschauerkessel ----------
// Abgerundetes Rechteck um den Ring; hinten dichter dran als vorn, wo die Kamera steht. Jeder Punkt kennt seine Richtung
// nach außen – eine Reihe ist einfach derselbe Pfad, um d nach außen geschoben.
export function pfad(hx, z0, z1, r, ecke = 7, fein = 0.45) {
  const p = [], gerade = (x0, zz0, x1, zz1, nx, nz, seite) => { const l = Math.hypot(x1 - x0, zz1 - zz0), n = Math.max(1, Math.round(l / fein)); for (let i = 0; i < n; i++) p.push({ x: x0 + (x1 - x0) * i / n, z: zz0 + (zz1 - zz0) * i / n, nx, nz, seite }); };
  const bogen = (cx, cz, w0, seite) => { for (let i = 0; i < ecke; i++) { const w = w0 + i / ecke * Math.PI / 2; p.push({ x: cx + Math.sin(w) * r, z: cz + Math.cos(w) * r, nx: Math.sin(w), nz: Math.cos(w), seite }); } };
  // gegen den Uhrzeigersinn von vorn (+z) über rechts nach hinten
  gerade(-hx + r, z1, hx - r, z1, 0, 1, 's'); bogen(hx - r, z1 - r, 0, 'so');
  gerade(hx, z1 - r, hx, z0 + r, 1, 0, 'o'); bogen(hx - r, z0 + r, Math.PI / 2, 'no');
  gerade(hx - r, z0, -hx + r, z0, 0, -1, 'n'); bogen(-hx + r, z0 + r, Math.PI, 'nw');
  gerade(-hx, z0 + r, -hx, z1 - r, -1, 0, 'w'); bogen(-hx + r, z1 - r, Math.PI * 1.5, 'sw');
  return p;
}
const an = (p, d) => [p.x + p.nx * d, p.z + p.nz * d];

// Senkrechtes Band entlang des Pfads (Brüstung, LED-Ring). innen: Vorderseite zeigt zum Ring. u läuft in Metern / uvM
export function pfadBand(g, P, d, y0, y1, m, uvM = 4, nur = () => true) {
  const pos = [], uv = [];
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const [ax, az] = an(P[i], d), [bx, bz] = an(P[(i + 1) % P.length], d), l = Math.hypot(bx - ax, bz - az);
    if (!nur(P[i])) { s += l; continue; }
    pos.push(ax, y0, az, bx, y1, bz, bx, y0, bz, ax, y0, az, ax, y1, az, bx, y1, bz);
    const u0 = -s / uvM, u1 = -(s + l) / uvM;
    uv.push(u0, 0, u1, 1, u1, 0, u0, 0, u0, 1, u1, 1);
    s += l;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  m.side = THREE.DoubleSide;
  const b = new THREE.Mesh(geo, m);
  g.add(b);
  return b;
}

// Der Kessel. offen: Seiten ohne Zuschauer (Bühne). raenge: Reihen je Rang; zwischen den Rängen springt die Tribüne um `sprung` hoch.
// tore: [{ x, farbe }] Einfahrten auf der Stirnseite. Gibt Sitzplätze und die Lage der Rangkanten zurück.
export function kessel(g, { hx, z0, z1, r = 0.9, raenge, sprung = 1.15, sockel = 0.42, farbe = '#1d2026', stuhl = null, kante, dichte = 0.93, gang = 3, tore = [], offen = [], saat = 1 }) {
  const P = pfad(hx, z0, z1, r), zufall = zufallAus(saat * 97 + 11), plaetze = [];
  const profil = [[0, 0], [0, sockel], [0.07, sockel], [0.07, STEIG]], reihen = [], kanten = [];
  let d = 0.07, y = 0;
  raenge.forEach((n, k) => {
    if (k) { profil.push([d, y + sprung]); kanten.push({ d, y0: y, y1: y + sprung }); profil.push([d + 0.07, y + sprung], [d + 0.07, y + sprung - 0.2]); d += 0.07; y += sprung - 0.2 - STEIG; }
    for (let i = 0; i < n; i++) { y += STEIG; profil.push([d, y], [d + TIEFE, y]); reihen.push({ d: d + TIEFE / 2, y, rang: k }); d += TIEFE; }
  });
  profil.push([d, y + 0.5], [d + 0.12, y + 0.5], [d + 0.12, 0]);
  const zu = (p) => !offen.includes(p.seite);
  const pos = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    if (!zu(a)) continue;
    for (let k = 1; k < profil.length; k++) {
      const [d0, y0] = profil[k - 1], [d1, y1] = profil[k], [ax, az] = an(a, d0), [bx, bz] = an(b, d0), [cx, cz] = an(a, d1), [ex, ez] = an(b, d1);
      pos.push(ax, y0, az, ex, y1, ez, bx, y0, bz, ax, y0, az, cx, y1, cz, ex, y1, ez);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, mat(farbe, { roughness: 0.92, metalness: 0.05, side: THREE.DoubleSide })));
  // Aufgänge: alle paar Meter eine Treppe mit beleuchteten Stufen
  let s = 0;
  const gaenge = [];
  let naechster = gang / 2;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b.x - a.x, b.z - a.z); s += l; if (s >= naechster) { naechster += gang; if (zu(a) && !tore.some((t) => a.nz < -0.1 && Math.abs(a.x - t.x) < 1.1)) gaenge.push(a); } }
  const stufen = [];
  for (const p of gaenge) for (const R of reihen) stufen.push({ p, R });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.02, 0.03), kante || leucht(1.5, 1.4, 1.2), stufen.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), hoch = new THREE.Vector3(0, 1, 0), eins = new THREE.Vector3(1, 1, 1);
  stufen.forEach(({ p, R }, i) => { const [x, z] = an(p, R.d - TIEFE / 2 + 0.02); im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, R.y + 0.008, z), q.setFromAxisAngle(hoch, Math.atan2(p.nx, p.nz)), eins)); });
  g.add(im);
  // Sitze: gleichmäßig entlang des verschobenen Pfads; Treppen und Tore bleiben frei
  const frei = [];
  for (const R of reihen) {
    let rest = SITZ / 2;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], [ax, az] = an(a, R.d), [bx, bz] = an(b, R.d), l = Math.hypot(bx - ax, bz - az);
      for (; rest < l; rest += SITZ) {
        const t = rest / l, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        if (!zu(a)) continue;
        if (gaenge.some((p) => (x - p.x) * p.nx + (z - p.z) * p.nz > 0 && Math.abs((x - p.x) * p.nz - (z - p.z) * p.nx) < 0.24)) continue;
        if (tore.some((k) => a.nz < -0.1 && Math.abs(x - k.x) < 0.85 && R.y < 1.5)) continue;
        if (zufall() > dichte) { frei.push([x, R.y, z, Math.atan2(a.nx, a.nz)]); continue; }
        plaetze.push({ x: x + (zufall() - 0.5) * 0.05, y: R.y - 0.5 * M, z: z + (zufall() - 0.5) * 0.05, seite: a.seite });
      }
      rest -= l;
    }
  }
  // Leere Plätze zeigen ihre Schalensitze
  if (stuhl && frei.length) {
    const sg = mergeGeometries([new THREE.BoxGeometry(0.19, 0.025, 0.16).translate(0, 0.11, 0), new THREE.BoxGeometry(0.19, 0.16, 0.025).translate(0, 0.2, 0.09)]);
    const st = new THREE.InstancedMesh(sg, mat(stuhl, { roughness: 0.55 }), frei.length);
    frei.forEach(([x, yy, z, w], i) => st.setMatrixAt(i, m4.compose(new THREE.Vector3(x, yy, z), q.setFromAxisAngle(hoch, w), eins)));
    g.add(st);
  }
  for (const t of tore) tor(g, t.x, z0, t.farbe);
  if (kante) pfadBand(g, P, -0.012, sockel - 0.035, sockel, kante, 4, zu);
  return { plaetze, pfad: P, kanten, aussen: d, oben: y };
}

// Einfahrt in der Stirntribüne: Betonrahmen, dunkler Gang, Leuchtrahmen in der Farbe der Ecke
export function tor(g, x, z, farbe) {
  const S = sammler(g), beton = mat('#262a31', { roughness: 0.85 }), licht = leucht(...farbe), B = 0.62, H = 1.15;
  for (const vz of [-1, 1]) { S.box(0.16, H, 1.5, beton, x + vz * (B + 0.08), H / 2, z - 0.7); S.box(0.03, H - 0.06, 0.03, licht, x + vz * (B - 0.02), H / 2, z + 0.06); }
  S.box(2 * B + 0.32, 0.18, 1.5, beton, x, H + 0.09, z - 0.7);
  S.box(2 * B, 0.03, 0.03, licht, x, H - 0.03, z + 0.06);
  S.box(2 * B, H, 0.05, new THREE.MeshBasicMaterial({ color: '#020203' }), x, H / 2, z - 0.6);
  // Lauflichter im Gang
  for (let i = 0; i < 4; i++) for (const vz of [-1, 1]) S.box(0.02, 0.02, 0.1, licht, x + vz * (B - 0.03), 0.04, z - 0.08 - i * 0.14);
  S.fertig();
}

// ---------- Rechteckige Halle mit gemalten Wänden ----------
export function rechteckhalle(g, hw, hd, h, malen, deckenFarbe = '#0a0b0d') {
  const tex = (l, nr) => leinwand(Math.min(2048, Math.round(l * 150)), Math.min(1024, Math.round(h * 150)), (x, w, hh) => { x.save(); x.scale(w / l, hh / h); malen(x, l, h, nr); x.restore(); });
  [[0, -hd, 0, 2 * hw], [-hw, 0, Math.PI / 2, 2 * hd], [hw, 0, -Math.PI / 2, 2 * hd], [0, hd, Math.PI, 2 * hw]].forEach(([x, z, ry, l], nr) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: tex(l, nr) })); // nur von innen sichtbar
    w.position.set(x, h / 2 - 0.05, z); w.rotation.y = ry;
    g.add(w);
  });
  const decke = new THREE.Mesh(new THREE.PlaneGeometry(2 * hw, 2 * hd), new THREE.MeshBasicMaterial({ color: deckenFarbe }));
  decke.rotation.x = Math.PI / 2; decke.position.y = h - 0.05;
  g.add(decke);
}

// Wandbilder: x in Metern, y von oben
const schatten = (x, l, h, oben, unten) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(0,0,0,${oben})`); g.addColorStop(0.45, 'rgba(0,0,0,0.08)'); g.addColorStop(1, `rgba(0,0,0,${unten})`); x.fillStyle = g; x.fillRect(0, 0, l, h); };
export const WAND = {
  turnhalle(x, l, h, nr) {
    x.fillStyle = '#8fa39a'; x.fillRect(0, 0, l, h);
    const holz = h - 1.5;
    x.fillStyle = '#a87c4c'; x.fillRect(0, holz, l, 1.5);
    for (let i = 0; i < l / 0.14; i++) { x.fillStyle = i % 3 ? 'rgba(60,32,10,0.10)' : 'rgba(255,220,160,0.10)'; x.fillRect(i * 0.14, holz, 0.12, 1.5); }
    x.fillStyle = '#5e4226'; x.fillRect(0, holz - 0.05, l, 0.07);
    // hohe Fenster mit Abendlicht
    const n = Math.floor(l / 1.5), b = l / n;
    for (let i = 0; i < n; i++) {
      const g = x.createLinearGradient(0, 0.3, 0, 1.35); g.addColorStop(0, '#ffe9bd'); g.addColorStop(1, '#ffc777');
      x.fillStyle = '#3d4a46'; x.fillRect(i * b + 0.14, 0.28, b - 0.28, 1.1);
      x.fillStyle = g; for (const k of [0, 1]) x.fillRect(i * b + 0.18 + k * (b - 0.32) / 2, 0.32, (b - 0.4) / 2, 1.02);
    }
    // Sprossenwand (Stirnseite), Uhr
    if (nr !== 3) for (let i = 0; i < (nr ? 3 : 2); i++) {
      const sx = nr ? l * (0.2 + i * 0.3) - 0.5 : i ? l - 1.7 : 0.4;
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(sx - 0.03, holz - 0.75, 1.36, 2.1);
      x.fillStyle = '#d3a56a'; for (const k of [0, 0.62, 1.24]) x.fillRect(sx + k, holz - 0.75, 0.06, 2.1);
      for (let k = 0; k < 13; k++) x.fillRect(sx, holz - 0.68 + k * 0.155, 1.3, 0.04);
    }
    if (!nr) { x.fillStyle = '#f4f4ee'; x.beginPath(); x.arc(l * 0.5 + 1.5, 1.75, 0.2, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 0.025; x.stroke(); x.beginPath(); x.moveTo(l * 0.5 + 1.5, 1.62); x.lineTo(l * 0.5 + 1.5, 1.75); x.lineTo(l * 0.5 + 1.6, 1.78); x.stroke(); }
    schatten(x, l, h, 0.35, 0.35);
  },
  sporthalle(x, l, h) {
    x.fillStyle = '#39424e'; x.fillRect(0, 0, l, h);
    for (let i = 0; i < l / 0.25; i++) { x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(i * 0.25, 0, 0.09, h); x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(i * 0.25 + 0.09, 0, 0.03, h); }
    x.fillStyle = '#b8323a'; x.fillRect(0, h * 0.42, l, 0.5); x.fillStyle = '#e8e4da'; x.fillRect(0, h * 0.42 + 0.56, l, 0.09);
    // Oberlichtband
    for (let i = 0; i < l / 1.1; i++) { x.fillStyle = i % 5 === 3 ? '#7f97ad' : '#bcd2e6'; x.fillRect(i * 1.1 + 0.06, 0.35, 0.98, 0.7); }
    schatten(x, l, h, 0.45, 0.6);
  },
  saegewerk(x, l, h) {
    const z = zufallAus(77);
    for (let i = 0; i < l / 0.24; i++) { const v = 0.75 + z() * 0.45; x.fillStyle = `rgb(${Math.round(104 * v)},${Math.round(70 * v)},${Math.round(40 * v)})`; x.fillRect(i * 0.24, 0, 0.225, h); x.fillStyle = 'rgba(255,214,150,0.5)'; if (z() < 0.12) x.fillRect(i * 0.24 + 0.225, h * 0.1, 0.015, h * 0.6); }
    for (const y of [h * 0.3, h * 0.72]) { x.fillStyle = '#3a2414'; x.fillRect(0, y, l, 0.2); }
    // Sprossenfenster mit warmem Abendlicht
    for (let i = 0; i < l / 3.4; i++) { const wx = i * 3.4 + 1, wy = h * 0.4; x.fillStyle = '#2c1a0e'; x.fillRect(wx - 0.08, wy - 0.08, 1.36, 1.16); const g = x.createLinearGradient(0, wy, 0, wy + 1); g.addColorStop(0, '#ffb45e'); g.addColorStop(1, '#ff7f3a'); x.fillStyle = g; for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) x.fillRect(wx + a * 0.41, wy + b * 0.51, 0.37, 0.47); }
    schatten(x, l, h, 0.5, 0.45);
  },
  garage(x, l, h, nr) {
    const z = zufallAus(5 + nr);
    x.fillStyle = '#2c211b'; x.fillRect(0, 0, l, h);
    for (let j = 0; j < h / 0.1; j++) for (let i = -1; i < l / 0.26; i++) { const v = 0.75 + z() * 0.5; x.fillStyle = `rgb(${Math.round(134 * v)},${Math.round(70 * v)},${Math.round(50 * v)})`; x.fillRect(i * 0.26 + (j % 2) * 0.13, j * 0.1, 0.245, 0.086); }
    if (nr) {
      // Graffiti
      x.save(); x.translate(l * 0.55, h * 0.56); x.rotate(-0.06); x.font = '900 0.62px "Arial Black", Impact, sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round';
      const s = nr === 1 ? 'SCHROTT!' : 'RKA 4EVER';
      x.lineWidth = 0.16; x.strokeStyle = '#0c0c10'; x.strokeText(s, 0, 0); x.lineWidth = 0.07; x.strokeStyle = nr === 1 ? '#2ad0c0' : '#ff4f9a'; x.strokeText(s, 0, 0); x.fillStyle = nr === 1 ? '#f2e04a' : '#ffffff'; x.fillText(s, 0, 0); x.restore();
    }
    schatten(x, l, h, 0.55, 0.45);
  },
};

// ---------- Tragwerk ----------
// Gitterträger: vier Gurte und Diagonalen – wie echte Bühnentraversen
export function traeger(S, m, von, bis, b = 0.26) {
  const v = new THREE.Vector3().subVectors(bis, von), l = v.length(), e = v.clone().divideScalar(l), hoch = new THREE.Vector3(0, 1, 0), quer = new THREE.Vector3().crossVectors(e, hoch).normalize().multiplyScalar(b / 2), auf = hoch.clone().multiplyScalar(b / 2);
  const ecken = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => quer.clone().multiplyScalar(i).addScaledVector(auf, j));
  for (const o of ecken) S.stab(von.clone().add(o), bis.clone().add(o), b * 0.13, m);
  const n = Math.max(2, Math.round(l / (b * 1.6)));
  for (let i = 0; i < n; i++) { const p = von.clone().addScaledVector(e, i / n * l), q = von.clone().addScaledVector(e, (i + 1) / n * l); for (let k = 0; k < 4; k++) S.stab(p.clone().add(ecken[(k + i) % 4]), q.clone().add(ecken[(k + i + 1) % 4]), b * 0.08, m); }
}

// Lichtrig über dem Ring: Rahmen aus Traversen mit Scheinwerfern, die auf den Ring zeigen
export function lichtrig(g0, { breite, tiefe, hoehe, lampen = 5, farbe = '#23272e', glas = leucht(3.2, 2.9, 2.3), streben = 1 }) {
  const g = new THREE.Group(), S = sammler(g), m = mat(farbe, { metalness: 0.75, roughness: 0.4 }), topf = mat('#101216', { metalness: 0.5 });
  g.userData.ueberKopf = hoehe - 0.3;
  const v = (x, z) => new THREE.Vector3(x, hoehe, z), X = breite / 2, Z = tiefe / 2;
  const zeilen = Array.from({ length: streben + 2 }, (_, i) => -Z + i * 2 * Z / (streben + 1));
  for (const z of zeilen) traeger(S, m, v(-X, z), v(X, z));
  for (const x of [-X, X]) traeger(S, m, v(x, -Z), v(x, Z));
  for (const z of zeilen) for (let i = 0; i < lampen; i++) {
    const x = -X * 0.86 + i * 1.72 * X / Math.max(1, lampen - 1), rx = Math.atan2(z, hoehe) , rz = -Math.atan2(x, hoehe);
    S.zyl(0.09, 0.13, 0.2, topf, x, hoehe - 0.28, z, rx, rz);
    S.zyl(0.115, 0.115, 0.012, glas, x - Math.sin(-rz) * 0.1, hoehe - 0.385, z - Math.sin(rx) * 0.1, rx, rz);
  }
  S.fertig();
  g0.add(g);
  return g;
}

// ---------- Am Ring ----------
// Ecktürme hinten: Lichtsäulen, vorn nur niedrige Poller (die Kamera schaut darüber)
export function ecktuerme(g, a, farbe, { hoch = 1.7, dunkel = '#14171c', spitze = null } = {}) {
  const S = sammler(g), m = mat(dunkel, { metalness: 0.6, roughness: 0.4 }), l = leucht(...farbe), d = a + 0.3;
  for (const [vx, vz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const h = vz < 0 ? hoch : 0.42, x = vx * d, z = vz * d;
    S.box(0.3, 0.1, 0.3, m, x, 0.05, z); S.box(0.16, h, 0.16, m, x, h / 2, z);
    for (const [ox, oz] of [[0.085, 0], [-0.085, 0], [0, 0.085], [0, -0.085]]) S.box(ox ? 0.012 : 0.05, h - 0.16, oz ? 0.012 : 0.05, l, x + ox, h / 2 + 0.02, z + oz);
    S.box(0.24, 0.05, 0.24, m, x, h + 0.02, z);
    if (spitze && vz < 0) spitze(S, x, h + 0.05, z, m, l);
  }
  S.fertig();
}

// Jurytisch an der Stirnseite: drei Monitore, Mikrofone, Wasserflaschen
export function jurytisch(g, a, tex, farbe) {
  const S = sammler(g), z = -(a + 0.78), tisch = mat('#1b1f27', { roughness: 0.6 }), l = leucht(...farbe), schwarz = mat('#0b0c0f');
  S.box(1.9, 0.03, 0.3, tisch, 0, 0.32, z); S.box(1.9, 0.3, 0.03, tisch, 0, 0.16, z + 0.14); S.box(1.9, 0.012, 0.012, l, 0, 0.3, z + 0.16);
  for (const x of [-0.6, 0, 0.6]) { S.box(0.26, 0.16, 0.02, schwarz, x, 0.43, z + 0.05); S.box(0.03, 0.1, 0.03, schwarz, x, 0.36, z + 0.04); S.zyl(0.006, 0.006, 0.12, schwarz, x + 0.2, 0.39, z); S.kugel(0.016, schwarz, x + 0.2, 0.46, z); S.zyl(0.014, 0.014, 0.07, mat('#8fd0f0', { roughness: 0.2 }), x - 0.2, 0.37, z); }
  S.fertig();
  const m = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.1, 1.1, 1.1) });
  for (const x of [-0.6, 0, 0.6]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.135), m); s.position.set(x, 0.43, z + 0.039); s.rotation.y = Math.PI; g.add(s); }
}

// Boxengasse links und rechts: Werkbank mit Ersatzrädern, Werkzeugkiste und Akkus in der Farbe der Ecke
export function boxengasse(g, a, links = '#c8323c', rechts = '#2f6fd0') {
  const S = sammler(g), alu = mat('#8d949e', { metalness: 0.7, roughness: 0.4 }), gummi = mat('#121315', { roughness: 0.95 }), dunkel = mat('#23272e');
  for (const [vx, f] of [[-1, links], [1, rechts]]) {
    const x = vx * (a + 0.76), m = mat(f, { roughness: 0.5 });
    S.box(0.3, 0.025, 0.9, alu, x, 0.33, -0.3); for (const oz of [-0.7, 0.1]) S.box(0.26, 0.32, 0.03, alu, x, 0.16, oz);
    S.box(0.2, 0.13, 0.34, m, x, 0.41, -0.5); S.box(0.03, 0.03, 0.16, dunkel, x, 0.49, -0.5);
    for (let i = 0; i < 3; i++) S.zyl(0.06, 0.06, 0.04, gummi, x, 0.365 + i * 0.042, -0.12);
    S.box(0.09, 0.05, 0.13, mat('#2a6fd0'), x, 0.37, 0.05);
    S.box(0.26, 0.4, 0.3, m, x, 0.2, 0.55); for (let i = 0; i < 4; i++) S.box(0.01, 0.012, 0.22, alu, x - vx * 0.135, 0.09 + i * 0.09, 0.55);
    S.ring(0.075, 0.032, gummi, x, 0.43, 0.55); 
  }
  S.fertig();
}

// Absperrgitter vor den Rängen
export function absperrung(g, P, d, m, hoch = 0.4) {
  const S = sammler(g);
  for (let i = 0; i < P.length; i++) { const [ax, az] = an(P[i], d), [bx, bz] = an(P[(i + 1) % P.length], d); const A = (y) => new THREE.Vector3(ax, y, az), B = (y) => new THREE.Vector3(bx, y, bz); S.stab(A(hoch), B(hoch), 0.016, m); S.stab(A(hoch * 0.45), B(hoch * 0.45), 0.01, m); S.stab(A(0), A(hoch), 0.014, m); }
  S.fertig();
}

// Glühende Rinne rund um den Ring (Hausbot-Hölle): Lava mit wanderndem Muster unter Gitterrost
export function lavarinne(g, a, upd) {
  const t = leinwand(512, 128, (x, w, h) => {
    const z = zufallAus(9);
    x.fillStyle = '#4a0c02'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const px = z() * w, py = z() * h, r = 8 + z() * 34, f = x.createRadialGradient(px, py, 0, px, py, r); f.addColorStop(0, z() < 0.4 ? 'rgba(255,220,90,0.9)' : 'rgba(255,110,20,0.8)'); f.addColorStop(1, 'rgba(120,20,0,0)'); x.fillStyle = f; for (const o of [-w, 0, w]) x.fillRect(px - r + o, py - r, 2 * r, 2 * r); }
    x.strokeStyle = 'rgba(20,4,0,0.8)'; for (let i = 0; i < 40; i++) { x.lineWidth = 2 + z() * 5; let px = z() * w, py = z() * h; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) x.lineTo(px += (z() - 0.5) * 70, py += (z() - 0.5) * 50); x.stroke(); }
  });
  t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(2.2, 1.7, 1.4) }), S = sammler(g), rost = mat('#171212', { metalness: 0.7, roughness: 0.6 });
  const i0 = a + 0.14, i1 = a + 0.44, l = 2 * i1;
  for (const [ry, s] of [[0, 1], [Math.PI / 2, 1], [Math.PI, 1], [-Math.PI / 2, 1]]) {
    const p = new THREE.PlaneGeometry(l, i1 - i0); p.attributes.uv.array.forEach((v, k, arr) => { if (k % 2 === 0) arr[k] = v * l * s; });
    p.rotateX(-Math.PI / 2).translate(0, -0.03, (i0 + i1) / 2).rotateY(ry);
    g.add(new THREE.Mesh(p, m));
  }
  for (const d of [i0, i1]) for (const vz of [-1, 1]) { S.box(2 * d, 0.05, 0.03, rost, 0, -0.01, vz * d); S.box(0.03, 0.05, 2 * d, rost, vz * d, -0.01, 0); }
  for (let k = 0; k * 0.3 < 2 * i0; k++) for (const vz of [-1, 1]) { const u = -i0 + k * 0.3; S.box(0.014, 0.02, i1 - i0, rost, u, -0.005, vz * (i0 + i1) / 2); S.box(i1 - i0, 0.02, 0.014, rost, vz * (i0 + i1) / 2, -0.005, u); }
  S.fertig();
  upd.push((dt, z, ctx) => { t.offset.x = (t.offset.x + dt * 0.04) % 1; const h = 1.7 + Math.sin(z * 2.1) * 0.2 + ctx.jubel * 0.9; m.color.setRGB(h * 1.3, h, h * 0.8); });
}

// Feuertonne (Hinterhof)
export function feuertonne(g, x, z, upd) {
  const S = sammler(g);
  S.zyl(0.12, 0.12, 0.36, mat('#5a2f1c', { metalness: 0.5, roughness: 0.8 }), x, 0.18, z); for (const y of [0.1, 0.24]) S.ring(0.122, 0.006, mat('#2a1a12'), x, y, z);
  S.fertig();
  const f = new THREE.Group(), geo = new THREE.ConeGeometry(0.1, 0.34, 9, 1, true).translate(0, 0.17, 0);
  for (const [k, c] of [[1, [2.6, 0.9, 0.15]], [0.55, [3, 2.2, 0.7]]]) { const n = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); n.scale.setScalar(k); f.add(n); }
  f.position.set(x, 0.34, z); g.add(f);
  upd.push((dt, t) => { f.scale.set(1 + Math.sin(t * 13 + x) * 0.12, 1 + Math.sin(t * 19 + z) * 0.25, 1 + Math.cos(t * 11) * 0.12); });
}

// Runder Schein am Boden (Feuertonne, Tor, Lampe): billiger als echtes Licht
export function schein(g, x, z, r, farbe, deck = 0.5) {
  const t = leinwand(64, 64, (c) => { const f = c.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = f; c.fillRect(0, 0, 64, 64); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), new THREE.MeshBasicMaterial({ map: t, color: farbe, transparent: true, opacity: deck, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, -0.044, z);
  g.add(m);
}
