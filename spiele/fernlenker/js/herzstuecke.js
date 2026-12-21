// Herzstücke: große Einzelstücke, die einer Strecke ihren Ort geben und nicht aus dem Zimmermodell kommen.
// Spielzimmer: der Hafen neben der Teppichstadt (Monaco). Küche: kalter Nebel, der aus dem offenen Kühlschrank über den Boden kriecht.
import * as THREE from 'three';
import { teil, ding, quader, dreh, zyl, kugel } from './dinge.js';
import { pappSchild, zufallsquelle, leinwand as neueLeinwand } from './textur.js';

const verz = (g, f) => { const P = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { f(v.fromBufferAttribute(P, i)); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
// Rumpf: von oben eine Mandel mit geradem Heck, unten schmaler. Bug zeigt nach +z
function rumpf(l, b, h, f) {
  const n = f ? 14 : 7, p = [], idx = [], ring = (y, k) => { for (let i = 0; i <= n * 2; i++) { const t = i <= n ? i / n : 2 - i / n, s = i <= n ? 1 : -1, q = Math.pow(Math.sin(Math.min(1, (1 - t) * 1.25 + 0.0001) * Math.PI / 2), 0.8); p.push(s * (b / 2) * q * k, y, -l / 2 + t * l * (0.9 + 0.1 * k)); } };
  ring(0, 0.62); ring(h * 0.55, 0.9); ring(h, 1); const m = n * 2 + 1;
  for (let r = 0; r < 2; r++) for (let i = 0; i < m; i++) { const j = (i + 1) % m, a = r * m; idx.push(a + i, a + i + m, a + j, a + j, a + i + m, a + j + m); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function deck(l, b, y, f) { const n = f ? 14 : 7, s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const t = i <= n ? i / n : 2 - i / n, v = i <= n ? 1 : -1, x = v * (b / 2) * Math.pow(Math.sin(Math.min(1, (1 - t) * 1.25 + 0.0001) * Math.PI / 2), 0.8), z = -l / 2 + t * l; if (i) s.lineTo(x, -z); else s.moveTo(x, -z); } return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, y, 0); }

// Motorjacht aus Klötzchen und Segelboot mit Papiersegel; die Farbe des Streifens und des Segels wechselt je Kopie
const jacht = (f) => ding([teil(rumpf(8.4, 2.9, 1.25, f), '#fbfaf4', { rauh: 0.25 }), teil(rumpf(8.46, 2.96, 0.3, f).translate(0, 0.62, 0), null, { rauh: 0.3 }), teil(deck(8.1, 2.7, 1.2, f), '#cf9a5c', { mu: 'latten', f2: '#a8713a', rauh: 0.6 }),
  teil(quader(1.9, 0.85, 3.6, 0.2, f).translate(0, 1.6, -0.7), '#ffffff', { rauh: 0.25 }), teil(quader(1.94, 0.34, 3.2, 0, 0).translate(0, 1.72, -0.6), '#22303c', { rauh: 0.08 }), teil(quader(1.4, 0.62, 1.8, 0.16, f).translate(0, 2.3, -1.0), '#ffffff', { rauh: 0.25 }), teil(quader(1.44, 0.26, 1.5, 0, 0).translate(0, 2.36, -0.9), '#22303c', { rauh: 0.08 }),
  teil(zyl(0.05, 1.5, 5).translate(0, 2.5, -1.5), '#d8dde2', { rauh: 0.3, metall: 0.8 }), teil(quader(0.04, 0.4, 0.75, 0, 0).translate(0, 3.7, -1.9), null, { rauh: 0.8 }), ...[-1, 1].flatMap((x) => [-2.4, -0.4, 1.4].map((z) => teil(kugel(0.17, f ? 8 : 5, f ? 6 : 4).scale(0.7, 1, 1).translate(x * 1.5 * (z > 1 ? 0.86 : 1), 0.75, z), '#2f7fd1', { rauh: 0.4 })))], 0);
const segler = (f) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 6.2); s.quadraticCurveTo(2.0, 2.6, 3.0, 0); s.lineTo(0, 0); const v = new THREE.Shape(); v.moveTo(0, 0); v.lineTo(0, 4.8); v.quadraticCurveTo(-1.0, 2.0, -1.9, 0); v.lineTo(0, 0);
  const tuch = (sh, tief) => verz(new THREE.ShapeGeometry(sh, f ? 10 : 4), (p) => { p.z = Math.sin(Math.min(1, Math.abs(p.x) / 3) * Math.PI) * tief * (1 - p.y / 7); }).rotateY(Math.PI / 2);
  return ding([teil(dreh([[0, 0], [0.9, 0.12], [1.45, 0.6], [1.6, 1.2], [1.45, 1.24]], f ? 18 : 9).scale(0.85, 1, 1.75), '#a9713c', { mu: 'latten', f2: '#7d4d24', rauh: 0.7 }), teil(new THREE.CircleGeometry(1.42, f ? 18 : 9).rotateX(-Math.PI / 2).scale(0.85, 1, 1.75).translate(0, 1.08, 0), '#5f3b1d', { rauh: 1 }),
    teil(zyl(0.08, 7.6, 6).translate(0, 0.8, 0.3), '#ecd3a0', { rauh: 0.8 }), teil(tuch(s, 0.5).translate(0.05, 1.8, 0.2), '#fbf6ea', { rauh: 0.95 }), teil(tuch(v, 0.35).translate(0.05, 1.9, 0.45), null, { rauh: 0.95 }), teil(quader(0.05, 0.5, 0.9, 0, 0).translate(0, 8.1, -0.2), null, { rauh: 0.9 })], 0); };
function palme(f, h, neig, saat) {
  const T = [], n = f ? 8 : 4; for (let i = 0; i < n; i++) { const t = i / n; T.push(teil(zyl(0.42 - t * 0.14, h / n + 0.1, f ? 8 : 5, 0.5 - t * 0.14).translate(neig * t * t * 3, t * h, 0), i % 2 ? '#a8743e' : '#94622f', { rauh: 0.95 })); }
  for (let i = 0; i < 8; i++) { const l = 3.3 + ((i * 3 + saat) % 4) * 0.25, g = new THREE.PlaneGeometry(1.15, l, 2, f ? 7 : 3).rotateX(-Math.PI / 2).translate(0, 0, l / 2); verz(g, (p) => { const t = p.z / l, br = Math.sin(Math.min(1, t * 1.1 + 0.12) * Math.PI) * (1 - t * 0.35); p.x *= br; p.y = 0.9 * t - 2.6 * t * t - Math.abs(p.x) * 0.5; }); T.push(teil(g.rotateY((i / 8) * 6.283 + saat).translate(neig * 3, h + 0.1, 0), i % 2 ? '#3f9a45' : '#57b04a', { mu: 'latten', f2: '#2f7d38', rauh: 0.7 })); }
  for (const w of [0.4, 2.5, 4.4]) T.push(teil(kugel(0.33, f ? 9 : 5, f ? 7 : 4).translate(neig * 3 + Math.cos(w) * 0.42, h - 0.15, Math.sin(w) * 0.42), '#7a4a22', { rauh: 0.8 })); return T;
}

function hafen(st, mat, grafik) {
  const X = 208, Z = 123, hx = 21, hz = 23, U = 0.72, f = grafik > 0, T = [], zz = zufallsquelle(41), kloetze = ['#e23b30', '#ffffff'], an = (l, x, y, z, w = 0) => l.map((g) => { g.rotateY(w); g.translate(x, y, z); return g; });
  // Wasser: ein blaues Tuch mit Falten. Das Becken steht um U höher, weil darunter Puzzlematte, Bilder und Stifte liegen
  const w = new THREE.PlaneGeometry(2 * hx - 1, 2 * hz - 1, f ? 44 : 14, f ? 48 : 15).rotateX(-Math.PI / 2);
  verz(w, (p) => { const rand = Math.min(1, (hx - Math.abs(p.x)) / 3, (hz - Math.abs(p.z)) / 3); p.y = 0.34 + rand * (Math.sin(p.x * 0.55 + Math.sin(p.z * 0.31) * 1.6) * 0.13 + Math.sin(p.z * 0.8 + p.x * 0.23) * 0.09); }); T.push(teil(w, '#1f86bd', { mu: 'wasser', f2: '#7fd0ea', rauh: 0.12 }));
  // Kaimauer aus Klötzen: vorn (zur Strecke) und hinten breit und hell, an den Seiten rot-weiß
  for (let z = -hz; z < hz - 1; z += 4.6) T.push(teil(quader(5.4, 1.25 + U, 4.5, 0.12, f).translate(-hx - 0.6, 0.62 - U / 2, z + 2.3), zz() < 0.5 ? '#efe0bd' : '#e6d3a8', { mu: 'latten', f2: '#d8c08e', rauh: 0.75 }));
  for (const s of [-1, 1]) for (let x = -hx + 2.1, k = 0; x < hx; x += 3.5, k++) T.push(teil(quader(3.4, 1.05 + U, 1.7, 0.12, f).translate(x + 1.7, 0.52 - U / 2, s * hz), kloetze[k % 2], { rauh: 0.4 }));
  for (let z = -hz + 0.9, k = 0; z < hz; z += 3.5, k++) T.push(teil(quader(1.7, 1.05 + U, 3.4, 0.12, f).translate(hx, 0.52 - U / 2, z + 1.7), kloetze[(k + 1) % 2], { rauh: 0.4 }));
  // Stege aus Eisstielen auf Korken
  const stiel = (l) => quader(0.98, 0.17, l, 0.06, f);
  for (const [z, l] of [[-12.5, 23], [1.5, 26], [14.5, 20]]) { for (let x = 0; x < l; x += 1.06) T.push(teil(stiel(3.6).rotateY((zz() - 0.5) * 0.05).translate(-hx + 2.4 + x, 1.32, z), ['#ecc88e', '#e2b97a', '#f1d5a2'][Math.floor(zz() * 3)], { mu: 'latten', f2: '#cf9f5c', rauh: 0.8 })); for (let x = 3; x < l; x += 6) for (const s of [-1, 1]) T.push(teil(zyl(0.42, 2.1, f ? 10 : 6).translate(-hx + 2.4 + x, 0, z + s * 1.75), '#c99d68', { mu: 'koernig', rauh: 1 }), teil(zyl(0.44, 0.22, f ? 10 : 6).translate(-hx + 2.4 + x, 2.0, z + s * 1.75), '#f6f1e6')); }
  for (const [z, h, n, s] of [[-19.5, 8.2, 0.3, 0], [-5.5, 9.4, -0.25, 2], [8, 8.6, 0.35, 5], [20.5, 9, -0.2, 3]]) { T.push(teil(dreh([[0, 0], [1.05, 0], [1.25, 1.0], [1.05, 1.05], [0.98, 0.85], [0, 0.85]], f ? 16 : 8).translate(-hx - 1.5, 1.2, z), '#d8563c', { rauh: 0.85 })); T.push(...an(palme(f, h, n, s), -hx - 1.5, 2, z)); }
  for (const [x, z, c] of [[14, -17, '#e23b30'], [16, 8, '#f7c52b'], [9, 19, '#e23b30'], [15, -5, '#3fae56']]) T.push(teil(dreh([[0, 0], [0.62, 0], [0.7, 0.3], [0.28, 1.25], [0.12, 1.3], [0, 1.6]], f ? 12 : 6).translate(x, 0.35, z), c, { rauh: 0.35 }), teil(dreh([[0.5, 0.62], [0.42, 0.9]], f ? 12 : 6).translate(x, 0.36, z).scale(1, 1, 1), '#ffffff', { rauh: 0.4 }));
  // Zuschauer-Kissen und Seilrollen am Kai
  for (const z of [-14, 2, 15]) T.push(teil(new THREE.TorusGeometry(0.62, 0.2, 6, f ? 14 : 8).rotateX(Math.PI / 2).translate(-hx + 1.1, 1.4, z + 2.2), '#d9b36c', { mu: 'ringel', f2: '#b48a48', rauh: 1 }), teil(new THREE.TorusGeometry(0.5, 0.18, 6, f ? 14 : 8).rotateX(Math.PI / 2).translate(-hx + 1.1, 1.7, z + 2.2), '#d9b36c', { mu: 'ringel', f2: '#b48a48', rauh: 1 }));
  const fest = new THREE.Mesh(ding(T, 0), mat); fest.name = 'hafen'; fest.position.set(X, U, Z); fest.castShadow = f; fest.receiveShadow = true; st.gruppe.add(fest);
  // Schild aus Pappe, zur Strecke gedreht
  const schild = new THREE.Mesh(new THREE.BoxGeometry(12, 2.4, 0.16), [0, 0, 0, 0, 1, 1].map((k) => new THREE.MeshStandardMaterial({ color: k ? '#ffffff' : '#b48d5d', map: k ? pappSchild('PORT TEPPICH') : null, roughness: 0.9 }))); schild.position.set(X - hx - 1.6, 4.4 + U, Z + 14); schild.rotation.y = -Math.PI / 2; schild.castShadow = f; st.gruppe.add(schild);
  // Boote: liegen an den Stegen und schaukeln
  const boote = [[jacht, ['#1f5fa8', '#d8382c', '#1f8f7a', '#f0a92c', '#5a3f9a'], [[-9, -8.2, 1.57], [2, -16.9, 1.57], [-6, 5.9, 1.57], [7, -3, 1.57], [-3, 18.8, 1.57]]], [segler, ['#e8453c', '#3a8ce0', '#ffd23f', '#3aaa6a'], [[15.5, 15, 0.5], [11.5, -10.5, -0.7], [15, 2.2, 2.5], [6, 10.4, 1.9]]]];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), eins = new THREE.Vector3(1, 1, 1), c = new THREE.Color(), im = boote.map(([bau, farben, orte], b) => { const o = new THREE.InstancedMesh(bau(f), mat, orte.length); orte.forEach((_, i) => o.setColorAt(i, c.set(farben[i % farben.length]))); o.castShadow = f; o.receiveShadow = true; o.frustumCulled = false; st.gruppe.add(o); return (t) => { orte.forEach(([x, z, w], i) => { const p = i * 1.7 + b * 2.3; e.set(Math.sin(t * 1.1 + p) * 0.035, w + Math.sin(t * 0.5 + p) * 0.03, Math.sin(t * 0.9 + p * 1.3) * (b ? 0.07 : 0.04), 'YXZ'); o.setMatrixAt(i, m4.compose(v.set(X + x, U + 0.12 + Math.sin(t * 1.3 + p) * 0.1, Z + z), q.setFromEuler(e), eins)); }); o.instanceMatrix.needsUpdate = true; }; });
  st.animiert.push((t) => im.forEach((g) => g(t))); im.forEach((g) => g(0));
}

// Kalter Nebel vor dem Kühlschrank: weiche Schwaden, die herausfallen und über den Boden davonziehen
function kaelte(st, grafik) {
  if (!grafik) return;
  const [flaeche, g] = neueLeinwand(64), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,0.55)'); r.addColorStop(0.5, 'rgba(255,255,255,0.2)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const bild = new THREE.CanvasTexture(flaeche);
  const ort = (st.raum.orte || []).find((o) => o[0] === 'kuehlfach') || ['', 235, 20, 40, 30, 20], zz = zufallsquelle(9);
  for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bild, color: '#dff1ff', transparent: true, opacity: 0, depthWrite: false })), a = zz(), b = zz(), d = zz() * 10; st.gruppe.add(s);
    st.animiert.push((t) => { const u = ((t + d) / 10) % 1, h = ort[5] * Math.pow(1 - Math.min(1, u * 1.8), 1.6); s.position.set(ort[1] + (a - 0.5) * ort[3] * (0.8 + u), h + 1.6 + b * 1.5, ort[2] + ort[4] * 0.45 + u * 46); s.scale.set(16 + u * 26, 7 + u * 7, 1); s.material.opacity = Math.sin(u * Math.PI) * 0.34; }); }
}

export function herzstuecke(st, mat, grafik) {
  const id = st.raum.id; if (id === 'spielzimmer') hafen(st, mat, grafik); if (id === 'kueche' && st.def.id === 'kuehlschrank') kaelte(st, grafik);
}
