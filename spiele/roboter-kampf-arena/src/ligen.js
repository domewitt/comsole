// Liga-Optik: Jede Liga der Story (src/story.js) hat ihre eigene Halle – vom Hinterhof mit zwanzig Leuten bis zum
// Stadion des Weltfinales. Der Boden trägt den Namen der Liga, Bande, Licht und Nebel ändern sich, und drumherum wird
// es Stufe für Stufe professioneller: mehr Publikum, Tribünen, Traversen, Kameras, LED-Banden, Videowürfel, Lichtkegel,
// Flammen, Feuerwerk. Zum Kampfbeginn fährt die Kamera von außen in die Halle (Arena.introKamera).
// Das Publikum ist ein InstancedMesh: Tausende Leute kosten fast nichts. Gewippt wird im Shader (gl_InstanceID).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kapitelFuer } from './story.js';
import { istBoss } from './leiter.js';
import { KLASSEN } from './klassen.js';
import { baueMenge } from './publikum.js';

const V = THREE.Vector3;
const TAU = Math.PI * 2;
// Maßstab der Menschen und Requisiten: Die Bots sind klein, die Arena wirkt erst groß, wenn die Leute drumherum es auch sind
const M = 0.42;
const SITZ = 0.27, TIEFE = 0.36, STEIG = 0.19; // Platz je Zuschauer, Tiefe und Höhe einer Tribünenreihe

// ---------- Die elf Hallen ----------
// stufe 0–10: Kapitel 1–10 und die Ruhmeshalle. boden.art: beton | holz | stahl.
// ton: wie groß und laut das Publikum klingt (src/sound.js setzeHalle) – klang wählt die passende Aufnahme, falls vorhanden.
export const LIGA_STILE = [
  { name: 'Hinterhof-Liga', halle: 'garage',
    boden: { art: 'beton', grund: [92, 88, 80], streu: 0.12, kratzer: 700, linie: 'rgba(240,225,190,0.35)', schrift: '#f2c230', spray: true, oel: 24 },
    bande: { gitter: true, sockel: '#5d4127', rahmen: '#3b3f44', pfosten: '#8d9096' },
    nebel: ['#0e0c0a', 4.5, 12], licht: { hemi: ['#f3dcb8', '#2a2218', 0.42], haupt: ['#ffdcae', 1.7], spots: ['#ffd6a0', '#ffc27a'], spotStark: 5 },
    publikum: { farben: ['#3d4652', '#5a4a3a', '#6b6f75', '#2f3a2c', '#7a3a2a', '#283850', '#8a7d64'] },
    intro: { r: 3.5, h: 1.3, schwenk: 1.7, dauer: 4.2, blickH: 0.1 }, fern: 30,
    ton: { laut: 0.45, klang: 'garage', hall: 0.2 } },
  { name: 'Kreisliga', halle: 'turnhalle',
    boden: { art: 'stahl', grund: [74, 78, 84], streu: 0.2, kratzer: 600, linie: 'rgba(235,240,246,0.45)', schrift: '#f4f6f8' },
    bande: { sockel: '#4a4f57', rahmen: '#262a30', pfosten: '#e0b23a' },
    nebel: ['#0f1114', 6, 15], licht: { hemi: ['#e8eef6', '#25231f', 0.5], haupt: ['#fff3df', 2.0], spots: ['#e6eeff', '#fff0d8'], spotStark: 6 },
    publikum: { farben: ['#3a5a8c', '#7a2e2e', '#d8d2c4', '#3c6e47', '#2b2f36', '#c48a2a', '#5b4a7a'] },
    intro: { r: 6.6, h: 3.2, schwenk: -1.3, dauer: 4.5, blickH: 0.3 }, fern: 30,
    ton: { laut: 0.6, klang: 'halle', hall: 0.35 } },
  { name: 'Bezirksmeisterschaft', halle: 'sporthalle',
    boden: { art: 'stahl', grund: [62, 66, 72], streu: 0.2, kratzer: 520, linie: 'rgba(235,240,246,0.5)', schrift: '#ffffff', akzent: '#e63946' },
    bande: { sockel: '#3a3e44', rahmen: '#23262b', pfosten: '#e63946' },
    nebel: ['#0f1114', 6.5, 17], licht: { hemi: ['#dfe8f5', '#23201c', 0.5], haupt: ['#fff3df', 2.1], spots: ['#cfe0ff', '#ffe2c2'], spotStark: 7 },
    publikum: { farben: ['#c83a3a', '#2f5fa8', '#e8e4da', '#2b2f36', '#3c6e47', '#d6a531', '#6a3d7a'] },
    intro: { r: 8.5, h: 4.6, schwenk: 1.35, dauer: 4.8, blickH: 0.3 }, fern: 32,
    ton: { laut: 0.72, klang: 'halle', hall: 0.4 } },
  { name: 'Sägewerk-Pokal', halle: 'saegewerk',
    boden: { art: 'holz', grund: [112, 84, 56], streu: 0.18, kratzer: 380, linie: 'rgba(30,18,8,0.55)', schrift: '#2a1606', brand: true, akzent: '#d9772b' },
    bande: { sockel: '#4a3320', rahmen: '#1c1d1f', pfosten: '#d9772b' },
    nebel: ['#120d09', 6, 16], licht: { hemi: ['#f4dcc0', '#2a1e14', 0.48], haupt: ['#ffd9a8', 2.0], spots: ['#ffcf98', '#ffe0b8'], spotStark: 6.5 },
    publikum: { farben: ['#7a4a2a', '#3c5a3a', '#c9b48a', '#2f3640', '#a53a2a', '#2a9d8f', '#d9772b'] },
    intro: { r: 8, h: 4.2, schwenk: -1.45, dauer: 5, blickH: 0.3 }, fern: 32,
    ton: { laut: 0.78, klang: 'halle', hall: 0.45 } },
  { name: 'Landesmeisterschaft', halle: 'tv',
    boden: { art: 'stahl', grund: [52, 57, 66], streu: 0.14, kratzer: 380, linie: 'rgba(120,170,255,0.55)', schrift: '#ffffff', akzent: '#3a86ff' },
    bande: { sockel: '#2c323b', rahmen: '#1a1d22', pfosten: '#3a86ff', led: true },
    nebel: ['#0b0e13', 7, 21], licht: { hemi: ['#dfe8f5', '#1d1f24', 0.5], haupt: ['#fff6ea', 2.2], spots: ['#bcd4ff', '#ffe6c8'], spotStark: 8 },
    publikum: { farben: ['#3a86ff', '#e63946', '#f1faee', '#1d3557', '#2b2f36', '#ffb703', '#6a994e'] },
    intro: { r: 11, h: 6, schwenk: 1.5, dauer: 5.4, blickH: 0.3 }, fern: 45,
    ton: { laut: 0.85, klang: 'arena', hall: 0.5 } },
  { name: 'Bundesliga', halle: 'arena',
    boden: { art: 'stahl', grund: [40, 43, 49], streu: 0.1, kratzer: 260, linie: 'rgba(255,255,255,0.6)', schrift: '#ffffff', akzent: '#e63946', glanz: true },
    bande: { sockel: '#22262c', rahmen: '#121418', pfosten: '#e63946', led: true },
    nebel: ['#0a0c10', 8, 27], licht: { hemi: ['#e6edf7', '#191b20', 0.5], haupt: ['#ffffff', 2.3], spots: ['#d4e2ff', '#ffe9d0'], spotStark: 9 },
    publikum: { farben: ['#e63946', '#f1faee', '#1d3557', '#457b9d', '#2b2f36', '#ffb703', '#e63946'] },
    intro: { r: 14, h: 8, schwenk: -1.5, dauer: 5.8, blickH: 0.4 }, fern: 60, wuerfel: true,
    ton: { laut: 0.92, klang: 'arena', hall: 0.55 } },
  { name: 'Hausbot-Hölle', halle: 'show',
    boden: { art: 'stahl', grund: [46, 30, 30], streu: 0.12, kratzer: 420, linie: 'rgba(255,90,40,0.55)', schrift: '#ff4b1f', akzent: '#ffb000', glut: true },
    bande: { sockel: '#1a1414', rahmen: '#0c0a0a', pfosten: '#ff4b1f', led: true },
    nebel: ['#150607', 7, 25], licht: { hemi: ['#ffd0c4', '#200808', 0.42], haupt: ['#ffe2d2', 2.0], spots: ['#ff5a3a', '#b04dff'], spotStark: 10 },
    publikum: { farben: ['#1b1b1f', '#8a1c1c', '#3a1a4a', '#2b2f36', '#ff4b1f', '#151515', '#5a2020'] },
    intro: { r: 13, h: 7, schwenk: 1.7, dauer: 5.8, blickH: 0.4 }, fern: 60, wuerfel: true,
    ton: { laut: 0.95, klang: 'arena', hall: 0.6 } },
  { name: 'Europatour', halle: 'europa',
    boden: { art: 'stahl', grund: [38, 44, 58], streu: 0.08, kratzer: 220, linie: 'rgba(255,214,90,0.6)', schrift: '#ffffff', akzent: '#ffd65a', sterne: true, glanz: true },
    bande: { sockel: '#1f2533', rahmen: '#10131a', pfosten: '#ffd65a', led: true },
    nebel: ['#0a0d14', 9, 33], licht: { hemi: ['#e6edfa', '#171a22', 0.5], haupt: ['#ffffff', 2.3], spots: ['#d0dcff', '#fff0d0'], spotStark: 10 },
    publikum: { farben: ['#1d3c8f', '#ffd65a', '#e63946', '#f1faee', '#2a9d8f', '#2b2f36', '#ff8c1a'] },
    intro: { r: 18, h: 10, schwenk: -1.6, dauer: 6.2, blickH: 0.5 }, fern: 80, wuerfel: true,
    ton: { laut: 1, klang: 'arena', hall: 0.6 } },
  { name: 'WM-Qualifikation', halle: 'wm',
    boden: { art: 'stahl', grund: [26, 32, 44], streu: 0.06, kratzer: 160, linie: 'rgba(60,220,255,0.65)', schrift: '#ffffff', akzent: '#3ce0ff', glanz: true },
    bande: { sockel: '#151b26', rahmen: '#0a0d12', pfosten: '#3ce0ff', led: true },
    nebel: ['#070a12', 10, 42], licht: { hemi: ['#e2ecfa', '#12151c', 0.5], haupt: ['#ffffff', 2.4], spots: ['#a8e8ff', '#ffffff'], spotStark: 11 },
    publikum: { farben: ['#3ce0ff', '#f1faee', '#1d3557', '#e63946', '#2b2f36', '#ffd65a', '#7b2cbf'] },
    intro: { r: 22, h: 12, schwenk: 1.7, dauer: 6.5, blickH: 0.5 }, fern: 100, wuerfel: true,
    ton: { laut: 1.08, klang: 'arena', hall: 0.65 } },
  { name: 'Weltfinale', halle: 'stadion',
    boden: { art: 'stahl', grund: [20, 22, 26], streu: 0.05, kratzer: 120, linie: 'rgba(255,200,80,0.75)', schrift: '#ffd36b', akzent: '#ffd36b', gold: true, glanz: true, globus: true },
    bande: { sockel: '#14161a', rahmen: '#0a0b0d', pfosten: '#ffd36b', led: true },
    nebel: ['#070a14', 30, 170], licht: { hemi: ['#e8eefc', '#14161c', 0.55], haupt: ['#ffffff', 2.4], spots: ['#e0e8ff', '#fff2d8'], spotStark: 12 },
    publikum: { farben: ['#ffd36b', '#f1faee', '#3a86ff', '#e63946', '#2b2f36', '#2a9d8f', '#ff8c1a', '#9d4edd'] },
    intro: { r: 95, h: 42, schwenk: 1.5, dauer: 7.2, blickH: 0.6 }, fern: 320, wuerfel: true,
    ton: { laut: 1.2, klang: 'stadion', hall: 0.75 } },
  { name: 'Ruhmeshalle', halle: 'stadion',
    boden: { art: 'stahl', grund: [24, 20, 30], streu: 0.05, kratzer: 120, linie: 'rgba(255,200,80,0.75)', schrift: '#ffd36b', akzent: '#c77dff', gold: true, glanz: true, globus: true },
    bande: { sockel: '#17121c', rahmen: '#0b090d', pfosten: '#c77dff', led: true },
    nebel: ['#0a0714', 30, 170], licht: { hemi: ['#efe6fc', '#16121c', 0.55], haupt: ['#ffffff', 2.4], spots: ['#e8d8ff', '#fff2d8'], spotStark: 12 },
    publikum: { farben: ['#ffd36b', '#c77dff', '#f1faee', '#3a86ff', '#2b2f36', '#7b2cbf', '#ff8c1a'] },
    intro: { r: 95, h: 42, schwenk: -1.5, dauer: 7.2, blickH: 0.6 }, fern: 320, wuerfel: true,
    ton: { laut: 1.2, klang: 'stadion', hall: 0.75 } },
];

// ---------- Welche Liga gilt gerade? ----------
// Story und Arena-Duell: das Kapitel der Stufe. Turnier: die Klasse bestimmt die Halle, das Finale zieht ins Größere.
// Mehrspieler: die Liga, in der man in der Story gerade steht. Probefahrt: Hinterhof.
const TURNIER_BASIS = [1, 2, 4, 5, 7, 8];
const RUNDEN_PLUS = { gruppe: 0, achtel: 0, viertel: 1, halb: 1, finale: 2 };
const RUNDEN_TEXT = { gruppe: 'Gruppenphase', achtel: 'Achtelfinale', viertel: 'Viertelfinale', halb: 'Halbfinale', finale: 'Finale' };

export function ligaFuer(art, spiel, stufe) {
  const kap = (n) => kapitelFuer(Math.max(1, n || 1));
  const ausKapitel = (n, unter) => { const k = kap(n); return { stufe: Math.min(10, k.nr - 1), titel: k.name, unter, kapitel: k.nr }; };
  if (art === 'tutorial') return { stufe: 0, titel: 'Hinterhof-Liga', unter: 'Probefahrt' };
  if (art === 'turnier' && spiel.turnier) {
    const t = spiel.turnier, G = KLASSEN[t.grad] || KLASSEN[0];
    const s = Math.min(t.grad === KLASSEN.length - 1 && t.runde === 'finale' ? 10 : 9, (TURNIER_BASIS[t.grad] ?? 4) + (RUNDEN_PLUS[t.runde] || 0));
    return { stufe: s, titel: G.name, unter: `Turnier · ${RUNDEN_TEXT[t.runde] || ''}${t.zweier ? ' · Zweierteams' : ''}` };
  }
  if (art === 'frei') return ausKapitel(stufe, `Arena-Duell · Stufe ${stufe}`);
  if (art === 'mehr') return ausKapitel(spiel.stufe, 'Mehrspieler');
  const n = stufe || spiel.stufe || 1;
  return ausKapitel(n, `Stufe ${n}${istBoss(n) ? ' · Boss' : ''}`);
}

// ---------- Hilfen ----------
function leinwand(w, h, malen) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function zufallAus(saat) {
  let s = saat >>> 0 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const mat = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.7, metalness: 0.2, ...o });
const leucht = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) }); // heller als Weiß: glüht im Bloom
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); return k; };
const glatt = (u) => u * u * u * (u * (u * 6 - 15) + 10); // smootherstep

// Schriftzug passend in eine Breite setzen
function schrift(x, text, cx, cy, maxB, groesse, { farbe = '#fff', font = '900 {g}px "Arial Black", Impact, sans-serif', rand = null, randB = 0, glow = null, sperren = 0 } = {}) {
  let g = groesse;
  const setz = () => { x.font = font.replace('{g}', g); if ('letterSpacing' in x) x.letterSpacing = `${sperren * g}px`; };
  setz();
  while (x.measureText(text).width > maxB && g > 8) { g *= 0.94; setz(); }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if (glow) { x.shadowColor = glow; x.shadowBlur = g * 0.35; }
  if (rand) { x.lineWidth = randB * g; x.strokeStyle = rand; x.lineJoin = 'round'; x.strokeText(text, cx, cy); }
  x.fillStyle = farbe;
  x.fillText(text, cx, cy);
  x.shadowBlur = 0;
  if ('letterSpacing' in x) x.letterSpacing = '0px';
  return g;
}

// ---------- Boden ----------
// Grundplatte je Art (ohne Schrift), wird je Stil zwischengespeichert; die Schrift kommt pro Kampf obendrauf
const grundCache = new Map();
function bodenGrund(stil) {
  if (grundCache.has(stil.name)) return grundCache.get(stil.name);
  const B = stil.boden, N = 2048, c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d'), zufall = zufallAus(7 + stil.name.length * 31);
  const [r0, g0, b0] = B.grund, farbe = (h) => `rgb(${Math.round(r0 * h)},${Math.round(g0 * h)},${Math.round(b0 * h)})`;
  x.fillStyle = farbe(0.85);
  x.fillRect(0, 0, N, N);
  if (B.art === 'stahl') {
    const P = N / 6;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      x.fillStyle = farbe(1 - B.streu / 2 + zufall() * B.streu);
      x.fillRect(i * P + 3, j * P + 3, P - 6, P - 6);
      x.fillStyle = 'rgba(0,0,0,0.45)';
      for (const [a, b] of [[14, 14], [P - 14, 14], [14, P - 14], [P - 14, P - 14]]) { x.beginPath(); x.arc(i * P + a, j * P + b, 4, 0, 7); x.fill(); }
    }
    x.strokeStyle = 'rgba(0,0,0,0.55)';
    x.lineWidth = 4;
    for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(i * P, 0); x.lineTo(i * P, N); x.moveTo(0, i * P); x.lineTo(N, i * P); x.stroke(); }
  } else if (B.art === 'holz') {
    // Dielen quer zur Blickrichtung, jede mit eigener Maserung und versetzten Stößen
    const D = N / 18;
    for (let j = 0; j < 18; j++) {
      let px = -zufall() * 400;
      while (px < N) {
        const l = 300 + zufall() * 500;
        x.fillStyle = farbe(1 - B.streu / 2 + zufall() * B.streu);
        x.fillRect(px + 2, j * D + 2, l - 4, D - 4);
        for (let k = 0; k < 9; k++) {
          x.strokeStyle = `rgba(40,22,8,${0.08 + zufall() * 0.12})`;
          x.lineWidth = 1 + zufall() * 2;
          const y = j * D + 6 + zufall() * (D - 12);
          x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + l * 0.3, y + (zufall() - 0.5) * 10, px + l * 0.6, y + (zufall() - 0.5) * 10, px + l, y + (zufall() - 0.5) * 6); x.stroke();
        }
        x.fillStyle = 'rgba(20,10,4,0.7)';
        x.fillRect(px, j * D, 3, D);
        px += l;
      }
      x.fillStyle = 'rgba(20,10,4,0.75)';
      x.fillRect(0, j * D, N, 3);
    }
  } else {
    // Beton: fleckig, mit Rissen und Dehnfugen
    for (let i = 0; i < 260; i++) {
      const px = zufall() * N, py = zufall() * N, g = 40 + zufall() * 220, f = x.createRadialGradient(px, py, 2, px, py, g);
      const h = 0.75 + zufall() * 0.4;
      f.addColorStop(0, `rgba(${Math.round(r0 * h)},${Math.round(g0 * h)},${Math.round(b0 * h)},0.35)`); f.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = f; x.fillRect(px - g, py - g, g * 2, g * 2);
    }
    x.strokeStyle = 'rgba(20,18,15,0.6)';
    x.lineWidth = 5;
    for (const t of [N / 3, 2 * N / 3]) { x.beginPath(); x.moveTo(t, 0); x.lineTo(t, N); x.moveTo(0, t); x.lineTo(N, t); x.stroke(); }
    for (let i = 0; i < 26; i++) {
      let px = zufall() * N, py = zufall() * N;
      x.strokeStyle = `rgba(15,13,10,${0.3 + zufall() * 0.4})`; x.lineWidth = 1 + zufall() * 1.5;
      x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 8; k++) { px += (zufall() - 0.5) * 90; py += (zufall() - 0.5) * 90; x.lineTo(px, py); }
      x.stroke();
    }
  }
  // Ölflecken (Hinterhof)
  for (let i = 0; i < (B.oel || 0); i++) {
    const px = zufall() * N, py = zufall() * N, g = 30 + zufall() * 120, f = x.createRadialGradient(px, py, 2, px, py, g);
    f.addColorStop(0, 'rgba(10,8,6,0.55)'); f.addColorStop(0.6, 'rgba(14,12,10,0.25)'); f.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = f; x.fillRect(px - g, py - g, g * 2, g * 2);
  }
  // Kratzer und Schleifspuren
  for (let i = 0; i < B.kratzer; i++) {
    const px = zufall() * N, py = zufall() * N, w = zufall() * TAU, l = 20 + zufall() * 150;
    x.strokeStyle = zufall() < 0.5 ? `rgba(215,232,250,${0.03 + zufall() * 0.07})` : `rgba(4,8,14,${0.08 + zufall() * 0.14})`;
    x.lineWidth = 0.6 + zufall() * 1.8;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(w) * l * 0.5 + (zufall() - 0.5) * 30, py + Math.sin(w) * l * 0.5 + (zufall() - 0.5) * 30, px + Math.cos(w) * l, py + Math.sin(w) * l); x.stroke();
  }
  // Glut: Risse, durch die es rot schimmert (Hausbot-Hölle)
  if (B.glut) {
    x.shadowColor = '#ff3a10'; x.shadowBlur = 18;
    for (let i = 0; i < 14; i++) {
      let px = zufall() * N, py = zufall() * N;
      x.strokeStyle = `rgba(255,${80 + Math.round(zufall() * 60)},20,0.5)`; x.lineWidth = 2 + zufall() * 2;
      x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 6; k++) { px += (zufall() - 0.5) * 140; py += (zufall() - 0.5) * 140; x.lineTo(px, py); }
      x.stroke();
    }
    x.shadowBlur = 0;
  }
  // Linien: Rand, Mittelkreis, Mittellinie, Maßkreuze
  x.strokeStyle = B.linie;
  x.lineWidth = 3;
  for (const [cx, cy] of [[N / 4, N / 4], [3 * N / 4, N / 4], [N / 4, 3 * N / 4], [3 * N / 4, 3 * N / 4]]) { x.beginPath(); x.moveTo(cx - 26, cy); x.lineTo(cx + 26, cy); x.moveTo(cx, cy - 26); x.lineTo(cx, cy + 26); x.stroke(); }
  x.lineWidth = 9;
  x.beginPath(); x.arc(N / 2, N / 2, N * 0.115, 0, 7); x.stroke();
  if (B.akzent) {
    x.strokeStyle = B.akzent;
    x.lineWidth = 6;
    x.beginPath(); x.arc(N / 2, N / 2, N * 0.13, 0, 7); x.stroke();
    x.strokeRect(40, 40, N - 80, N - 80);
  }
  x.strokeStyle = B.linie;
  x.lineWidth = 5;
  x.setLineDash([36, 26]);
  x.beginPath(); x.moveTo(0, N / 2); x.lineTo(N / 2 - N * 0.115, N / 2); x.moveTo(N / 2 + N * 0.115, N / 2); x.lineTo(N, N / 2); x.stroke();
  x.setLineDash([]);
  // Sternenkranz (Europatour) bzw. Globus (Weltfinale) im Mittelkreis
  if (B.sterne) {
    x.fillStyle = B.akzent;
    for (let i = 0; i < 12; i++) {
      const w = i / 12 * TAU, sx = N / 2 + Math.cos(w) * N * 0.085, sy = N / 2 + Math.sin(w) * N * 0.085;
      x.beginPath();
      for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = k / 10 * TAU - Math.PI / 2; x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
      x.fill();
    }
  }
  if (B.globus) {
    x.strokeStyle = B.akzent; x.lineWidth = 4;
    const R = N * 0.085;
    x.beginPath(); x.arc(N / 2, N / 2, R, 0, 7); x.stroke();
    for (const f of [0.35, 0.7]) { x.beginPath(); x.ellipse(N / 2, N / 2, R * f, R, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(N / 2, N / 2, R, R * f, 0, 0, 7); x.stroke(); }
  }
  // Zum Rand hin dunkler: lenkt den Blick in die Mitte
  const g = x.createRadialGradient(N / 2, N / 2, N * 0.3, N / 2, N / 2, N * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${B.art === 'beton' ? 0.45 : 0.35})`);
  x.fillStyle = g;
  x.fillRect(0, 0, N, N);
  grundCache.set(stil.name, c);
  return c;
}

// Boden mit Ligaschriftzug: oben (hinten in der Arena, zur Kamera lesbar) groß der Name, vorne kleiner der Zusatz
export function bodenTextur(stil, titel, unter) {
  const grund = bodenGrund(stil), N = grund.width, B = stil.boden;
  return leinwand(N, N, (x) => {
    x.drawImage(grund, 0, 0);
    const T = titel.toUpperCase(), U = (unter || '').toUpperCase();
    if (B.spray) {
      // Gesprüht: weiche Kanten, etwas schief, Farbnebel drumherum
      x.save();
      x.translate(N / 2, N * 0.27);
      x.rotate(-0.035);
      x.globalAlpha = 0.85;
      x.filter = 'blur(2px)';
      schrift(x, T, 0, 0, N * 0.8, 190, { farbe: B.schrift, font: '900 {g}px "Arial Black", Impact, sans-serif', glow: 'rgba(242,194,48,0.55)' });
      x.filter = 'none';
      x.globalAlpha = 0.6;
      x.rotate(0.05);
      schrift(x, U, 0, N * 0.49, N * 0.55, 92, { farbe: '#e8e4da', font: '700 {g}px "Courier New", monospace', glow: 'rgba(255,255,255,0.3)' });
      x.restore();
      return;
    }
    x.globalAlpha = B.brand ? 0.8 : 0.92;
    const gold = B.gold ? (() => { const g = x.createLinearGradient(0, N * 0.2, 0, N * 0.34); g.addColorStop(0, '#fff1b8'); g.addColorStop(0.5, '#ffc941'); g.addColorStop(1, '#b07a10'); return g; })() : B.schrift;
    schrift(x, T, N / 2, N * 0.27, N * 0.84, 200, { farbe: gold, rand: B.brand ? null : 'rgba(0,0,0,0.55)', randB: 0.08, glow: B.brand ? null : B.akzent ? `${B.akzent}aa` : null, sperren: 0.04 });
    if (B.akzent && !B.brand) {
      x.fillStyle = B.akzent;
      x.fillRect(N * 0.2, N * 0.355, N * 0.6, 8);
    }
    x.globalAlpha = 0.75;
    schrift(x, U, N / 2, N * 0.76, N * 0.6, 96, { farbe: B.brand ? B.schrift : '#ffffff', font: '800 {g}px "Arial", sans-serif', sperren: 0.12, rand: B.brand ? null : 'rgba(0,0,0,0.5)', randB: 0.06 });
    x.globalAlpha = 1;
  });
}

// Rauheit und Relief des Bodens je Art: Stahlplatten mit Fugen und Schrauben, Dielen oder Beton mit Rissen
const reliefCache = new Map();
export function bodenRelief(art) {
  if (reliefCache.has(art)) return reliefCache.get(art);
  const N = 1024, P = N / 6, zufall = zufallAus(23);
  const neu = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const [cr, r] = neu(), [ch, h] = neu();
  r.fillStyle = '#c8c8c8'; r.fillRect(0, 0, N, N);
  h.fillStyle = '#808080'; h.fillRect(0, 0, N, N);
  if (art === 'stahl') {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      const v = Math.round(165 + zufall() * 80), e = Math.round(120 + zufall() * 16);
      r.fillStyle = `rgb(${v},${v},${v})`; r.fillRect(i * P + 2, j * P + 2, P - 4, P - 4);
      h.fillStyle = `rgb(${e},${e},${e})`; h.fillRect(i * P + 2, j * P + 2, P - 4, P - 4);
      for (const [a, b] of [[7, 7], [P - 7, 7], [7, P - 7], [P - 7, P - 7]]) { h.fillStyle = '#d8d8d8'; h.beginPath(); h.arc(i * P + a, j * P + b, 2.6, 0, 7); h.fill(); r.fillStyle = '#707070'; r.beginPath(); r.arc(i * P + a, j * P + b, 2.6, 0, 7); r.fill(); }
    }
  } else if (art === 'holz') {
    const D = N / 18;
    for (let j = 0; j < 18; j++) { h.fillStyle = '#404040'; h.fillRect(0, j * D, N, 2); r.fillStyle = '#f0f0f0'; r.fillRect(0, j * D, N, 2); }
    for (let i = 0; i < 1400; i++) { const y = zufall() * N, x0 = zufall() * N; h.strokeStyle = `rgba(${zufall() < 0.5 ? '60,60,60' : '200,200,200'},0.25)`; h.beginPath(); h.moveTo(x0, y); h.lineTo(x0 + 30 + zufall() * 80, y + (zufall() - 0.5) * 2); h.stroke(); }
  } else {
    for (let i = 0; i < 4000; i++) { const v = Math.round(100 + zufall() * 60); h.fillStyle = `rgb(${v},${v},${v})`; h.fillRect(zufall() * N, zufall() * N, 2 + zufall() * 3, 2 + zufall() * 3); }
  }
  for (let i = 0; i < 70; i++) {
    const x = zufall() * N, y = zufall() * N, g = 30 + zufall() * 110, f = r.createRadialGradient(x, y, 2, x, y, g);
    f.addColorStop(0, `rgba(70,70,70,${0.25 + zufall() * 0.3})`); f.addColorStop(1, 'rgba(70,70,70,0)');
    r.fillStyle = f; r.fillRect(x - g, y - g, g * 2, g * 2);
  }
  for (let i = 0; i < 900; i++) {
    const x = zufall() * N, y = zufall() * N, w = zufall() * TAU, l = 10 + zufall() * 90;
    r.strokeStyle = `rgba(60,60,60,${0.2 + zufall() * 0.4})`; r.lineWidth = 0.5 + zufall();
    r.beginPath(); r.moveTo(x, y); r.lineTo(x + Math.cos(w) * l, y + Math.sin(w) * l); r.stroke();
  }
  if (art === 'stahl') {
    h.strokeStyle = '#303030'; h.lineWidth = 3; r.strokeStyle = '#f4f4f4'; r.lineWidth = 3;
    for (let i = 0; i <= 6; i++) for (const k of [h, r]) { k.beginPath(); k.moveTo(i * P, 0); k.lineTo(i * P, N); k.moveTo(0, i * P); k.lineTo(N, i * P); k.stroke(); }
  }
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
  const erg = { rau: tex(cr), hoehe: tex(ch) };
  reliefCache.set(art, erg);
  return erg;
}

// Maschendraht für die Bande im Hinterhof
let gitterTex = null;
export function gitterTextur() {
  if (gitterTex) return gitterTex;
  gitterTex = leinwand(64, 64, (x) => {
    x.clearRect(0, 0, 64, 64);
    x.strokeStyle = '#b9bec4'; x.lineWidth = 2.2;
    x.beginPath(); x.moveTo(0, 32); x.lineTo(32, 0); x.lineTo(64, 32); x.lineTo(32, 64); x.closePath(); x.stroke();
  });
  gitterTex.wrapS = gitterTex.wrapT = THREE.RepeatWrapping;
  return gitterTex;
}

// ---------- Publikum ----------
// Die Leute selbst baut src/publikum.js (Comicfiguren, Fanblöcke in Botfarben, Requisiten, Choreo, Konfetti).
// Hier entstehen nur die Plätze: Tribünen, Stadionschüssel und Stehpublikum.

// Tribünen an geraden Seiten: n = hinten (−z, gegenüber der Kamera), s = vorn, w/o = links/rechts.
// Gibt die Stufenblöcke und die Sitzplätze zurück. dichte < 1 lässt Lücken.
function tribuenen(g, seiten, { ab, reihen, tiefe = TIEFE, steig = STEIG, dichte = 1, farbe = '#2a2d33', sAb = 0, rand = 0.8, saat = 1 }) {
  const zufall = zufallAus(saat * 97 + reihen), plaetze = [];
  const m = mat(farbe, { roughness: 0.9, metalness: 0.1 });
  for (const s of seiten) {
    const abS = ab + (s === 's' ? sAb : 0);
    for (let r = 0; r < reihen; r++) {
      const d = abS + r * tiefe + tiefe / 2, hoch = (r + 1) * steig, laenge = 2 * (d - rand);
      const blk = new THREE.Mesh(new THREE.BoxGeometry(laenge, hoch, tiefe), m);
      const quer = s === 'w' || s === 'o';
      const vz = s === 'n' || s === 'w' ? -1 : 1;
      if (quer) { blk.rotation.y = Math.PI / 2; blk.position.set(vz * d, hoch / 2, 0); } else blk.position.set(0, hoch / 2, vz * d);
      blk.receiveShadow = false;
      g.add(blk);
      const zahl = Math.floor(laenge / SITZ);
      for (let k = 0; k < zahl; k++) {
        if (zufall() > dichte) continue;
        const t = -laenge / 2 + (k + 0.5) * laenge / zahl + (zufall() - 0.5) * 0.05;
        const tief = d + (zufall() - 0.5) * 0.06;
        plaetze.push(quer ? { x: vz * tief, y: hoch - 0.5 * M, z: t, seite: s } : { x: t, y: hoch - 0.5 * M, z: vz * tief, seite: s });
      }
    }
  }
  return plaetze;
}

// Runde Schüssel fürs Stadion: Stufenprofil gedreht, Sitzplätze auf Kreisen
function schuessel(g, { r0, reihen, tiefe = TIEFE, steig = STEIG, dichte = 0.95, farbe = '#1c1f26' }) {
  const profil = [new THREE.Vector2(r0, 0)];
  for (let r = 0; r < reihen; r++) {
    profil.push(new THREE.Vector2(r0 + r * tiefe, (r + 1) * steig), new THREE.Vector2(r0 + (r + 1) * tiefe, (r + 1) * steig));
  }
  profil.push(new THREE.Vector2(r0 + reihen * tiefe + 0.5, (reihen + 1) * steig + 1.2), new THREE.Vector2(r0 + reihen * tiefe + 0.6, 0));
  const schale = new THREE.Mesh(new THREE.LatheGeometry(profil, 96), mat(farbe, { roughness: 0.95, metalness: 0.05, side: THREE.DoubleSide }));
  g.add(schale);
  const plaetze = [], zufall = zufallAus(reihen * 13);
  for (let r = 0; r < reihen; r++) {
    const rad = r0 + r * tiefe + tiefe * 0.5, zahl = Math.floor(TAU * rad / SITZ);
    for (let k = 0; k < zahl; k++) {
      if (zufall() > dichte) continue;
      // Treppenaufgänge: alle 30° eine Lücke
      const w = k / zahl * TAU;
      if ((w % (Math.PI / 6)) < 0.03) continue;
      plaetze.push({ x: Math.sin(w) * rad, y: (r + 1) * steig - 0.5 * M, z: Math.cos(w) * rad });
    }
  }
  // Leuchtband an der Brüstung jeder fünften Reihe
  for (let r = 9; r < reihen; r += 10) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r0 + (r + 1) * tiefe, r0 + (r + 1) * tiefe, 0.08, 96, 1, true), leucht(1.6, 1.5, 1.3));
    ring.position.y = (r + 1) * steig + 0.05;
    g.add(ring);
  }
  return plaetze;
}

// Stehpublikum im lockeren Ring um die quadratische Arena – vorne (Kamera) bleibt frei.
// rMin/rMax sind Abstände vom Quadrat (größte Koordinate), nicht vom Mittelpunkt: Ein runder Ring um ein Quadrat
// schneidet die Ecken, und dann standen in Hinterhof und Kreisliga Leute mitten in der Arena.
// wand: optionale Grenze (Garagenwände), über die niemand hinaus soll.
function stehend(n, rMin, rMax, saat, frei = 0.75, wand = Infinity) {
  const zufall = zufallAus(saat), p = [];
  for (let i = 0; i < n * 3 && p.length < n; i++) {
    const w = zufall() * TAU;
    if (Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < frei) continue; // w=0 zeigt nach +z (Kamera)
    const r = rMin + zufall() * (rMax - rMin);
    const sx = Math.sin(w), sz = Math.cos(w), k = r / Math.max(Math.abs(sx), Math.abs(sz));
    const x = Math.max(-wand, Math.min(wand, sx * k)), z = Math.max(-wand, Math.min(wand, sz * k));
    if (Math.max(Math.abs(x), Math.abs(z)) < rMin) continue;
    p.push({ x, y: 0, z });
  }
  return p;
}

// ---------- Bauteile der Hallen ----------
function wandTextur(art) {
  const t = leinwand(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    if (art === 'ziegel') {
      x.fillStyle = '#3a2a22'; x.fillRect(0, 0, w, h);
      const zufall = zufallAus(5);
      for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) {
        const v = 0.7 + zufall() * 0.4;
        x.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(48 * v)},${Math.round(36 * v)})`;
        x.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14);
      }
      g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.6, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
    } else if (art === 'holz') {
      x.fillStyle = '#3a2716'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#43301d' : '#35241a'; x.fillRect(i * 32 + 1, 0, 30, h); }
      g.addColorStop(0, 'rgba(0,0,0,0.8)'); g.addColorStop(0.6, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
    } else if (art === 'turnhalle') {
      x.fillStyle = '#7d8f86'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#9a7a52'; x.fillRect(0, h * 0.62, w, h * 0.38);
      for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(i * 16, h * 0.62, 1, h * 0.38); }
      x.fillStyle = '#c9d8e6'; for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 8, h * 0.08, 48, h * 0.18);
      g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.4)');
    } else if (art === 'show') {
      x.fillStyle = '#0a0607'; x.fillRect(0, 0, w, h);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.8, 'rgba(120,10,0,0.25)'); g.addColorStop(1, 'rgba(255,60,10,0.45)');
    } else {
      x.fillStyle = '#121519'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 256; i += 32) { x.fillStyle = 'rgba(0,0,0,0.28)'; x.fillRect(i, 0, 12, h); x.fillStyle = 'rgba(255,255,255,0.03)'; x.fillRect(i + 12, 0, 4, h); }
      g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
    }
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

function hallenwand(g, r, h, art) {
  const t = wandTextur(art);
  t.repeat.set(Math.round(r * 2.2), 1);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide }));
  w.position.y = h / 2 - 0.05;
  g.add(w);
  // Nur von unten sichtbar: Zoomt die Kamera bei vielen Bots über die Decke hinaus, sieht sie hindurch statt auf Schwarz
  const decke = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: '#060708' }));
  decke.rotation.x = Math.PI / 2;
  decke.position.y = h - 0.05;
  g.add(decke);
}

// Deckentechnik über dem Kampffeld (Traversen, Videowürfel) trägt userData.ueberKopf = Unterkante; baueUmgebung blendet sie aus,
// sobald die Kampfkamera beim Herauszoomen in ihre Höhe kommt – sonst hängen Lampen und Stangen mitten im Bild.
function traversen(g0, { zeilen, hoehe, breite, lampen, farbe = '#15171a' }) {
  const g = new THREE.Group();
  g.userData.ueberKopf = hoehe - 0.2;
  g0.add(g);
  const tm = mat(farbe, { metalness: 0.7, roughness: 0.5 }), glas = leucht(3.2, 2.9, 2.3);
  for (const z of zeilen) {
    g.add(box(breite, 0.07, 0.07, tm, 0, hoehe, z));
    for (const x of lampen) {
      const topf = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.16, 16, 1, true), tm);
      topf.position.set(x, hoehe - 0.11, z);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.105, 16), glas);
      gl.rotation.x = Math.PI / 2;
      gl.position.set(x, hoehe - 0.18, z);
      g.add(topf, gl);
    }
  }
}

// Laufschrift-Bande rund um die Arena (Sponsoren, Liganame) – die Textur wandert
function ledBanden(g, a, texte, farbe, upd) {
  const t = leinwand(2048, 64, (x, w, h) => {
    x.fillStyle = '#05070b'; x.fillRect(0, 0, w, h);
    let px = 0, i = 0;
    while (px < w) {
      const s = texte[i++ % texte.length];
      x.font = '900 40px "Arial Black", Impact, sans-serif';
      x.fillStyle = i % 2 ? farbe : '#ffffff';
      x.textBaseline = 'middle';
      x.fillText(s, px + 30, h / 2 + 2);
      px += x.measureText(s).width + 90;
    }
    // LED-Raster
    x.fillStyle = 'rgba(0,0,0,0.35)';
    for (let k = 0; k < w; k += 4) x.fillRect(k, 0, 1, h);
    for (let k = 0; k < h; k += 4) x.fillRect(0, k, w, 1);
  });
  t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.25, 1.25, 1.25) });
  const d = a + 0.55, hoch = 0.28;
  for (const [x, z, ry] of [[0, -d, 0], [0, d, Math.PI], [-d, 0, Math.PI / 2], [d, 0, -Math.PI / 2]]) {
    const geo = new THREE.PlaneGeometry(2 * d, hoch);
    const tafel = new THREE.Mesh(geo, m);
    tafel.position.set(x, hoch / 2 + 0.02, z);
    tafel.rotation.y = ry;
    const ruecken = box(2 * d, hoch, 0.04, mat('#0b0c0e'), x, hoch / 2 + 0.02, z);
    ruecken.rotation.y = ry;
    ruecken.translateZ(-0.03);
    g.add(ruecken, tafel);
  }
  t.repeat.set(2.2, 1);
  upd.push((dt) => { t.offset.x = (t.offset.x + dt * 0.03) % 1; });
}

// Bildschirm mit Ligaschriftzug
function bildschirmTextur(titel, unter, akzent) {
  return leinwand(512, 288, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0b1424'); g.addColorStop(1, '#04060c');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = akzent; x.fillRect(0, h - 26, w, 26);
    schrift(x, titel.toUpperCase(), w / 2, h * 0.42, w * 0.88, 64, { farbe: '#ffffff', glow: akzent });
    schrift(x, unter.toUpperCase(), w / 2, h * 0.68, w * 0.8, 26, { farbe: akzent, font: '800 {g}px Arial, sans-serif', sperren: 0.15 });
    x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(28, 26, 9, 0, 7); x.fill();
    x.font = '800 20px Arial'; x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText('LIVE', 44, 27);
  });
}

function bildschirm(g, tex, w, h, pos, blickZu = new V(0, pos.y, 0)) {
  const s = new THREE.Group();
  s.add(box(w + 0.2, h + 0.2, 0.2, mat('#0d0e10', { metalness: 0.6 }), 0, 0, -0.11));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.3, 1.3, 1.3) }));
  s.add(f);
  s.position.copy(pos);
  s.lookAt(blickZu);
  g.add(s);
}

function videowuerfel(g, tex, hoehe, groesse) {
  const w = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.3, 1.3, 1.3) });
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse * 0.5625), m);
    f.rotation.y = i * Math.PI / 2;
    f.translateZ(groesse / 2 + 0.01);
    w.add(f);
  }
  w.add(box(groesse, groesse * 0.5625 + 0.1, groesse, mat('#0c0d10', { metalness: 0.6 })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(groesse * 0.72, 0.04, 6, 48), leucht(2.2, 2.2, 2.4));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -groesse * 0.33;
  w.add(ring);
  w.position.y = hoehe;
  w.userData.ueberKopf = hoehe - groesse * 0.4;
  for (const [x, z] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) {
    const seil = box(0.02, 4, 0.02, mat('#222'), x * groesse * 0.4, groesse * 0.3 + 2, z * groesse * 0.4);
    w.add(seil);
  }
  g.add(w);
  return w;
}

function fernsehkamera(g, pos, ziel = new V(0, 0.3, 0)) {
  const k = new THREE.Group(), dunkel = mat('#1a1b1e', { metalness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const bein = box(0.025, 1.3, 0.025, dunkel, Math.sin(i * TAU / 3) * 0.2, 0.62, Math.cos(i * TAU / 3) * 0.2);
    bein.rotation.set(Math.cos(i * TAU / 3) * 0.16, 0, -Math.sin(i * TAU / 3) * 0.16);
    k.add(bein);
  }
  const kopf = new THREE.Group();
  kopf.add(box(0.2, 0.22, 0.42, mat('#2a2c31', { metalness: 0.4 })));
  const linse = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.22, 16), dunkel);
  linse.rotation.x = Math.PI / 2;
  linse.position.z = 0.3;
  kopf.add(linse);
  const tally = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), leucht(4, 0.2, 0.15));
  tally.position.set(0, 0.14, 0.15);
  kopf.add(tally);
  kopf.position.y = 1.35;
  k.add(kopf);
  k.position.copy(pos);
  k.scale.setScalar(M);
  g.add(k);
  kopf.lookAt(ziel);
}

function kran(g, pos, upd) {
  const k = new THREE.Group(), m = mat('#22252b', { metalness: 0.6 });
  k.add(box(0.5, 0.2, 0.5, m, 0, 0.1, 0), box(0.12, 1.6, 0.12, m, 0, 0.9, 0));
  const arm = new THREE.Group();
  arm.position.y = 1.7;
  arm.add(box(4.2, 0.08, 0.08, m, 1.2, 0, 0), box(0.3, 0.3, 0.3, mat('#555a62'), -0.9, -0.1, 0));
  const kopf = box(0.18, 0.2, 0.3, mat('#2a2c31'), 3.3, -0.15, 0);
  arm.add(kopf);
  k.add(arm);
  k.position.copy(pos);
  k.lookAt(0, pos.y, 0);
  k.rotateY(-Math.PI / 2);
  k.scale.setScalar(M * 1.4);
  g.add(k);
  upd.push((dt, z) => { arm.rotation.z = 0.25 + Math.sin(z * 0.23) * 0.12; arm.rotation.y = Math.sin(z * 0.17) * 0.35; });
}

// Lichtkegel, die durch den Dunst schwenken: offene Kegel mit Verlauf, additiv
let kegelAlpha = null;
function lichtkegel(g, orte, farben, upd, { laenge = 9, breit = 0.9, staerke = 0.07, tempo = 0.4 } = {}) {
  kegelAlpha ||= (() => { const t = leinwand(4, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#fff'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }); t.colorSpace = THREE.NoColorSpace; return t; })();
  const geo = new THREE.ConeGeometry(breit, laenge, 24, 1, true).translate(0, -laenge / 2, 0);
  orte.forEach((p, i) => {
    const kopf = new THREE.Group();
    kopf.position.copy(p);
    const m = new THREE.MeshBasicMaterial({ color: farben[i % farben.length], alphaMap: kegelAlpha, transparent: true, opacity: staerke, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const kegel = new THREE.Mesh(geo, m);
    kopf.add(kegel);
    const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), leucht(4, 4, 4));
    kopf.add(lampe);
    g.add(kopf);
    const ph = i * 1.7;
    upd.push((dt, z) => { kopf.rotation.x = Math.sin(z * tempo + ph) * 0.55; kopf.rotation.z = Math.cos(z * tempo * 0.8 + ph * 1.3) * 0.55; });
  });
}

// Flammenschalen: Feuerkegel, die flackern – beim Jubel schießen sie hoch
function flammen(g, orte, upd, farbe = [3.2, 1.0, 0.15]) {
  const geo = new THREE.ConeGeometry(0.11, 0.5, 12, 1, true).translate(0, 0.25, 0);
  const schale = mat('#1a1a1a', { metalness: 0.8 });
  orte.forEach((p, i) => {
    g.add(box(0.26, 0.24, 0.26, schale, p.x, 0.12, p.z));
    const f = new THREE.Group();
    f.position.set(p.x, 0.24, p.z);
    const aussen = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(...farbe), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
    const innen = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 0.9), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    innen.scale.set(0.5, 0.6, 0.5);
    f.add(aussen, innen);
    g.add(f);
    upd.push((dt, z, ctx) => {
      const n = Math.sin(z * 17 + i * 3) * 0.5 + Math.sin(z * 29 + i) * 0.3;
      const h = 1 + n * 0.25 + ctx.jubel * 2.2;
      f.scale.set(1 + n * 0.1, h, 1 + n * 0.1);
    });
  });
}

function fahnen(g, r, hoehe, anzahl, upd) {
  const zufall = zufallAus(77);
  const paletten = [['#1d3c8f', '#ffffff', '#e63946'], ['#000000', '#e63946', '#ffd65a'], ['#2a9d8f', '#ffffff', '#ff8c1a'], ['#e63946', '#ffffff', '#e63946'], ['#ffd65a', '#1d3c8f', '#ffd65a'], ['#3c8f3a', '#ffffff', '#e63946'], ['#ffffff', '#e63946', '#ffffff'], ['#1d3c8f', '#ffd65a', '#1d3c8f']];
  for (let i = 0; i < anzahl; i++) {
    const p = paletten[i % paletten.length], quer = zufall() < 0.5;
    const t = leinwand(96, 64, (x, w, h) => { p.forEach((c, k) => { x.fillStyle = c; if (quer) x.fillRect(0, k * h / 3, w, h / 3 + 1); else x.fillRect(k * w / 3, 0, w / 3 + 1, h); }); });
    const geo = new THREE.PlaneGeometry(2.4, 1.6, 8, 1);
    const f = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
    const w = (i + 0.5) / anzahl * TAU;
    f.position.set(Math.sin(w) * r, hoehe, Math.cos(w) * r);
    f.lookAt(0, hoehe, 0);
    g.add(f);
    const pos = geo.attributes.position, basis = Float32Array.from(pos.array);
    upd.push((dt, z) => {
      for (let k = 0; k < pos.count; k++) pos.setZ(k, basis[k * 3 + 2] + Math.sin(z * 2 + basis[k * 3] * 2 + i) * 0.08 * (basis[k * 3] + 1.2));
      pos.needsUpdate = true;
    });
  }
}

function himmel(g, oben, unten) {
  const t = leinwand(1024, 512, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, oben); gr.addColorStop(0.5, unten); gr.addColorStop(1, '#000');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const zufall = zufallAus(99);
    for (let i = 0; i < 900; i++) { const y = zufall() * h * 0.5; x.fillStyle = `rgba(255,255,255,${0.2 + zufall() * 0.7})`; x.fillRect(zufall() * w, y, zufall() < 0.1 ? 2 : 1, zufall() < 0.1 ? 2 : 1); }
  });
  const kugel = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }));
  g.add(kugel);
}

function flutlicht(g, orte) {
  const m = mat('#2a2d33', { metalness: 0.6 }), glas = leucht(5, 4.8, 4.4);
  for (const p of orte) {
    const mast = new THREE.Group();
    mast.add(box(0.6, p.y, 0.6, m, 0, p.y / 2, 0));
    const kopf = new THREE.Group();
    kopf.position.y = p.y;
    kopf.add(box(5, 3, 0.4, m));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), glas);
      l.position.set(-1.8 + i * 1.2, -0.95 + j * 0.95, 0.21);
      kopf.add(l);
    }
    mast.add(kopf);
    mast.position.set(p.x, 0, p.z);
    g.add(mast);
    kopf.lookAt(0, 0, 0);
  }
}

// Feuerwerk über dem Stadion: Bursts aus Leuchtpunkten mit Schwerkraft
function feuerwerk(g, upd, hoch = 32, weit = 30) {
  const N = 1400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = new Float32Array(N * 3), leben = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  p.frustumCulled = false;
  g.add(p);
  let naechster = 0, frei = 0, warte = 0;
  const farben = [[4, 3, 1], [4, 1, 0.6], [1, 2.5, 4], [3, 1, 4], [1.5, 4, 1.5], [4, 4, 4]];
  upd.push((dt, z, ctx) => {
    warte -= dt;
    if (ctx.feuerwerk && warte <= 0) {
      warte = 0.25 + Math.random() * 0.35;
      const c = farben[Math.floor(Math.random() * farben.length)], w = Math.random() * TAU, r = weit * (0.3 + Math.random() * 0.7);
      const mx = Math.sin(w) * r, my = hoch + Math.random() * 14, mz = Math.cos(w) * r;
      for (let k = 0; k < 110; k++) {
        const i = naechster++ % N;
        const a = Math.random() * TAU, b = Math.acos(Math.random() * 2 - 1), v = 6 + Math.random() * 3;
        pos.set([mx, my, mz], i * 3);
        vel.set([Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v], i * 3);
        col.set(c, i * 3);
        leben[i] = 1.4 + Math.random() * 0.6;
      }
      frei = 3;
    }
    if (frei <= 0) return;
    frei -= dt;
    for (let i = 0; i < N; i++) {
      if (leben[i] <= 0) continue;
      leben[i] -= dt;
      vel[i * 3 + 1] -= 4 * dt;
      for (let k = 0; k < 3; k++) { vel[i * 3 + k] *= 1 - dt * 0.9; pos[i * 3 + k] += vel[i * 3 + k] * dt; }
      const f = leben[i] > 0 ? Math.min(1, leben[i]) : 0;
      for (let k = 0; k < 3; k++) col[i * 3 + k] *= f < 1 ? 0.97 : 1;
      if (leben[i] <= 0) col.fill(0, i * 3, i * 3 + 3);
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  });
}

function lichterkette(g, von, bis, durchhang, n) {
  const kabel = [], m = leucht(3.4, 2.4, 1.2);
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = new V().lerpVectors(von, bis, t);
    p.y -= Math.sin(t * Math.PI) * durchhang;
    kabel.push(p);
    if (i % 2 === 0 && i > 0 && i < n) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), m); b.position.copy(p).y -= 0.04; g.add(b); }
  }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(kabel), new THREE.LineBasicMaterial({ color: '#111' })));
}

function baustrahler(g, pos, ziel) {
  const m = mat('#2b2b2b', { metalness: 0.5 }), k = new THREE.Group();
  k.add(box(0.02, pos.y, 0.02, mat('#c9a227'), 0, pos.y / 2, 0));
  const kopf = new THREE.Group();
  kopf.position.y = pos.y;
  kopf.add(box(0.16, 0.12, 0.07, m));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.1), leucht(4, 3.6, 2.6));
  gl.position.z = 0.036;
  kopf.add(gl);
  k.add(kopf);
  k.position.set(pos.x, 0, pos.z);
  g.add(k);
  kopf.lookAt(ziel);
}

function fass(g, x, z, farbe) {
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.29 * M, 0.29 * M, 0.88 * M, 18), mat(farbe, { metalness: 0.5, roughness: 0.6 }));
  f.position.set(x, 0.44 * M, z);
  g.add(f);
}

function holzstapel(g, x, z, ry) {
  const s = new THREE.Group(), m = mat('#8a6440', { roughness: 0.95 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) s.add(box(2.4, 0.18, 0.18, m, 0, 0.09 + j * 0.18, (i - (5 - j) / 2) * 0.2));
  s.position.set(x, 0, z);
  s.rotation.y = ry;
  s.scale.setScalar(M * 1.5);
  g.add(s);
}

function transparent(g, text, breite, hoehe, pos, farbe = '#e63946', textFarbe = '#fff') {
  const t = leinwand(512, Math.round(512 * hoehe / breite), (x, w, h) => {
    x.fillStyle = farbe; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.15)'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
    schrift(x, text.toUpperCase(), w / 2, h / 2 + 2, w * 0.9, h * 0.6, { farbe: textFarbe });
  });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(breite, hoehe), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
  b.position.copy(pos);
  b.lookAt(0, pos.y, 0);
  g.add(b);
}

// ---------- Umgebung je Halle ----------
// Gibt die Gruppe und eine update(dt, zeit, ctx)-Funktion zurück. ctx: { jubel 0–1+, feuerwerk true/false }
export function baueUmgebung(stil, a, liga) {
  const g = new THREE.Group(), upd = [];
  const uni = { uZeit: { value: 0 }, uJubel: { value: 0 } };
  const leute = [];
  const titel = liga.titel, unter = liga.unter || '';
  const akzent = stil.boden.akzent || '#ffc857';
  // Hallenboden rund um die Arena. Unter der Arena selbst bleibt er offen: Er lag sonst 5 cm unter der Arena quer über
  // dem Grubenloch, und wer in die Grube fiel, verschwand unter einer dunklen Platte.
  const boden = (r, farbe) => {
    const form = new THREE.Shape([new THREE.Vector2(-r, -r), new THREE.Vector2(r, -r), new THREE.Vector2(r, r), new THREE.Vector2(-r, r)]);
    form.holes.push(new THREE.Path([new THREE.Vector2(-a, -a), new THREE.Vector2(-a, a), new THREE.Vector2(a, a), new THREE.Vector2(a, -a)]));
    const b = new THREE.Mesh(new THREE.ShapeGeometry(form), new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.95, metalness: 0, envMapIntensity: 0.1 }));
    b.rotation.x = -Math.PI / 2;
    b.position.y = -0.051;
    b.receiveShadow = true;
    g.add(b);
  };
  const sponsoren = [titel.toUpperCase(), 'KOLBE SCHRAUBENWERK', 'BOTSCHMIEDE', 'HILDES WERKSTATT', 'VOLLGAS-ÖL', titel.toUpperCase(), 'ZAHNRAD & SÖHNE'];
  const s = LIGA_STILE.indexOf(stil);

  switch (stil.halle) {
    case 'garage': {
      // Hinterhof: Garage mit Ziegelwänden, vorn offen zur Kamera; Lichterkette, zwei Baustrahler, zwanzig Leute
      boden(20, '#151311');
      const ziegel = wandTextur('ziegel');
      ziegel.wrapS = THREE.RepeatWrapping; ziegel.repeat.set(4, 1);
      const wm = new THREE.MeshLambertMaterial({ map: ziegel });
      const W = 4.2, H = 2.3;
      g.add(box(2 * W, H, 0.2, wm, 0, H / 2, -W));
      for (const x of [-W, W]) g.add(box(0.2, H, 2 * W, wm, x, H / 2, 0));
      // Dach nur hinten, hinter der Arena: Die Spielkamera steht bei weitem Zoom bis gut 3 m hoch – ein Dach über der
      // ganzen Garage (2,3 m) lag dann zwischen Kamera und Bots, und zum Start sah man nur die Dachplatte
      const dachVorn = -(a + 0.4), dachTief = W + dachVorn;
      g.add(box(2 * W, 0.12, dachTief, mat('#1b1714'), 0, H, -W + dachTief / 2));
      g.add(box(2 * W - 0.2, 0.12, 0.1, mat('#4a3a2a'), 0, H - 0.12, dachVorn + 0.05));
      // Werkbank, Regal, Fässer, Reifenstapel – alles im Maßstab der Leute
      const k = (w, h, d, m, x, y, z) => g.add(box(w * M, h * M, d * M, m, x, y * M, z));
      k(2.4, 0.08, 0.7, mat('#6b4a2b'), -1.6, 0.9, -W + 0.4);
      k(2.3, 0.86, 0.06, mat('#3a2a1c'), -1.6, 0.45, -W + 0.2);
      for (let i = 0; i < 4; i++) k(1.6, 0.04, 0.45, mat('#5a5f66', { metalness: 0.5 }), 1.8, 0.5 + i * 0.55, -W + 0.3);
      for (let i = 0; i < 9; i++) k(0.3 + (i % 3) * 0.1, 0.25, 0.3, mat(['#a33', '#3a6', '#c93', '#357'][i % 4]), 1.55 + (i % 3) * 0.22, 0.65 + Math.floor(i / 3) * 0.55, -W + 0.3);
      fass(g, -3.6, -3.5, '#2a5a8a'); fass(g, -3.3, -3.75, '#8a2a2a'); fass(g, 3.7, -2.6, '#4a6a2a');
      for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3 * M, 0.11 * M, 8, 20), mat('#151515', { roughness: 0.95 })); r.rotation.x = Math.PI / 2; r.position.set(3.7, (0.11 + i * 0.22) * M, -1.3); g.add(r); }
      // Lichterketten nur unterm Dach: Eine vorn vor der Arena hing der Kamera direkt vor der Linse und verdeckte den eigenen Bot
      lichterkette(g, new V(-W, H - 0.15, -W + 0.3), new V(W, H - 0.15, dachVorn + 0.1), 0.3, 40);
      lichterkette(g, new V(-W, H - 0.15, dachVorn + 0.1), new V(W, H - 0.15, -W + 0.3), 0.35, 40);
      lichterkette(g, new V(-W, H - 0.15, dachVorn + 0.1), new V(W, H - 0.15, dachVorn + 0.1), 0.3, 40);
      baustrahler(g, new V(-2.9, 0.85, -2.9), new V(0, 0, 0));
      baustrahler(g, new V(2.9, 0.75, -3.0), new V(0, 0, 0));
      transparent(g, titel, 2.6, 0.5, new V(0, 1.55, -W + 0.12), '#7a1c1c', '#f2c230');
      leute.push(...stehend(26, a + 0.4, a + 1.9, 11, 0.7, W - 0.25));
      // ein paar sitzen auf Kisten
      for (const [x, z] of [[-(a + 0.9), -(a + 0.6)], [a + 0.8, -(a + 0.3)], [-(a + 1.1), 0.6]]) { k(0.5, 0.45, 0.5, mat('#7a5a3a'), x, 0.22, z); leute.push({ x, y: 0.2 * M, z }); }
      break;
    }
    case 'turnhalle': {
      boden(20, '#3a2c1c');
      hallenwand(g, 7.5, 4.2, 'turnhalle');
      for (const z of [-3.5, 0, 3.5]) for (const x of [-2.6, 0, 2.6]) g.add(box(1.2, 0.05, 0.1, leucht(3, 3.1, 3.2), x, 3.7, z));
      // Basketballkorb an der Stirnseite
      g.add(box(1.8 * M, 1.05 * M, 0.04, mat('#e8eef2'), 0, 3.4 * M, -7.2));
      const korb = new THREE.Mesh(new THREE.TorusGeometry(0.23 * M, 0.015, 6, 24), mat('#e05a1a', { metalness: 0.5 }));
      korb.rotation.x = Math.PI / 2; korb.position.set(0, 3.05 * M, -7.05); g.add(korb);
      transparent(g, titel, 3, 0.55, new V(-3.6, 2.2, -6.4), '#2f5fa8');
      transparent(g, 'Kolbe Schraubenwerk', 2.4, 0.4, new V(3.6, 2.2, -6.4), '#2a9d8f');
      leute.push(...tribuenen(g, ['n', 'w', 'o'], { ab: a + 0.7, reihen: 4, dichte: 0.6, farbe: '#6d5233', saat: 2 }));
      leute.push(...stehend(24, a + 2.3, a + 3.3, 5, 1.0));
      break;
    }
    case 'sporthalle': {
      boden(24, '#121417');
      hallenwand(g, 11, 7, 'trapez');
      traversen(g, { zeilen: [-2.7, 0, 2.7], hoehe: 3.6, breite: 9, lampen: [-3.2, -1.1, 1.1, 3.2] });
      transparent(g, titel, 6, 0.9, new V(0, 3.6, -9.5), '#c83a3a');
      transparent(g, 'Kolbe Schraubenwerk', 4, 0.6, new V(-7.5, 3.2, -6.5), '#2a9d8f');
      transparent(g, 'Botschmiede', 4, 0.6, new V(7.5, 3.2, -6.5), '#264653', '#e9c46a');
      leute.push(...tribuenen(g, ['n', 'w', 'o'], { ab: a + 0.9, reihen: 10, dichte: 0.8, farbe: '#2a2d33', saat: 3 }));
      break;
    }
    case 'saegewerk': {
      boden(24, '#1a120b');
      hallenwand(g, 10.5, 7.5, 'holz');
      const balken = mat('#3a2718', { roughness: 0.95 });
      // Pfosten und Dachbinder aus Holz
      for (const x of [-5.5, 5.5]) for (const z of [-6, -2, 2, 6]) g.add(box(0.3, 6, 0.3, balken, x, 3, z));
      for (const z of [-6, -2, 2, 6]) {
        g.add(box(11.3, 0.3, 0.3, balken, 0, 5.8, z));
        for (const sx of [-1, 1]) { const st = box(6.2, 0.22, 0.22, balken, sx * 2.75, 6.6, z); st.rotation.z = -sx * 0.3; g.add(st); }
      }
      // alte Emaillelampen
      for (const z of [-4, 0, 4]) for (const x of [-2.5, 2.5]) {
        const schirm = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 16, 1, true), mat('#2f4a3a', { side: THREE.DoubleSide }));
        schirm.position.set(x, 3.7, z);
        const birne = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), leucht(4, 3, 1.6));
        birne.position.set(x, 3.6, z);
        g.add(schirm, birne, box(0.01, 2, 0.01, mat('#111'), x, 4.8, z));
      }
      // große alte Säge an der Wand
      const blatt = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.05, 40), mat('#9aa0a6', { metalness: 0.8, roughness: 0.4 }));
      blatt.rotation.x = Math.PI / 2; blatt.position.set(0, 3.8, -9.8); g.add(blatt);
      upd.push((dt) => { blatt.rotation.y += dt * 0.2; });
      holzstapel(g, -7.5, -3, 0.3); holzstapel(g, 7.2, -4, -0.4); holzstapel(g, -7.8, 3, -0.2);
      transparent(g, 'Kolbe Schraubenwerk', 5, 0.8, new V(-4, 2.9, -8.8), '#2a9d8f');
      transparent(g, titel, 5, 0.8, new V(4, 2.9, -8.8), '#d9772b', '#1a0f05');
      leute.push(...tribuenen(g, ['n', 'w', 'o'], { ab: a + 0.9, reihen: 9, dichte: 0.88, farbe: '#5a3d24', saat: 4 }));
      break;
    }
    default: {
      // Große Hallen: Landesmeisterschaft bis WM-Qualifikation – je Stufe mehr Reihen, mehr Technik
      const grad = { tv: 0, arena: 1, show: 1, europa: 2, wm: 3 }[stil.halle] ?? 0;
      const reihen = [12, 18, 24, 30][grad], tiefe = TIEFE;
      const aussen = a + 1 + 2.2 + reihen * tiefe;
      const r = Math.max(11, aussen * 1.45 + 1.5), hoch = 6 + reihen * STEIG + 2;
      boden(r + 2, '#0c0d10');
      hallenwand(g, r, hoch, stil.halle === 'show' ? 'show' : 'trapez');
      leute.push(...tribuenen(g, ['n', 'w', 'o', 's'], { ab: a + 1, sAb: 2.2, reihen, tiefe, dichte: 0.93 - grad * 0.01, farbe: stil.halle === 'show' ? '#1a1214' : '#1d2026', saat: 6 + grad }));
      // Leuchtkanten an den Tribünen
      const kante = leucht(...(stil.halle === 'show' ? [3, 0.6, 0.2] : grad >= 3 ? [0.6, 2.6, 3.2] : [1.6, 1.6, 1.8]));
      for (const [x, z, w, d] of [[0, -(a + 1), 2 * (a + 1), 0.04], [-(a + 1), 0, 0.04, 2 * (a + 1)], [a + 1, 0, 0.04, 2 * (a + 1)]]) g.add(box(w, 0.04, d, kante, x, 0.44, z));
      traversen(g, { zeilen: [-2.7, 0, 2.7], hoehe: 3.6, breite: 9, lampen: [-3.2, -1.1, 1.1, 3.2] });
      if (grad >= 1) traversen(g, { zeilen: [-6, 6], hoehe: 6.5, breite: 16, lampen: [-6, -3, 0, 3, 6] });
      ledBanden(g, a, sponsoren, akzent, upd);
      for (const [x, z] of [[-a - 1.1, -a - 0.6], [a + 1.1, -a - 0.6], [-a - 1.3, a + 0.8], [a + 1.3, a + 0.8]]) fernsehkamera(g, new V(x, 0, z));
      const tex = bildschirmTextur(titel, unter, akzent);
      if (stil.wuerfel) videowuerfel(g, tex, 6.2 + grad * 0.6, 2.2 + grad * 0.3);
      else bildschirm(g, tex, 3.2, 1.8, new V(0, 4.6, -aussen + 0.5));
      if (grad >= 3) { bildschirm(g, tex, 5.3, 3, new V(-aussen * 0.7, 6.5, -aussen * 0.7)); bildschirm(g, tex, 5.3, 3, new V(aussen * 0.7, 6.5, -aussen * 0.7)); }
      if (stil.halle === 'show') {
        flammen(g, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => new V(x * (a + 0.5), 0, z * (a + 0.5))), upd);
        lichtkegel(g, [-5, -2, 2, 5].map((x) => new V(x, 7.5, -3)), ['#ff3a1a', '#b04dff'], upd, { laenge: 10, staerke: 0.09 });
        for (const x of [-4, -1.5, 1.5, 4]) for (let k = 0; k < 10; k++) g.add(box(0.06, 0.1, 0.04, mat('#3a3a3a', { metalness: 0.9 }), x, 9.5 - k * 0.12, -aussen + 1));
      }
      if (grad >= 2) { fahnen(g, r * 0.72, hoch - 3, 12, upd); kran(g, new V(-a - 2.6, 0, a + 1.4), upd); }
      if (grad >= 1 && stil.halle !== 'show') lichtkegel(g, [-6, -2, 2, 6].map((x) => new V(x, hoch - 2, -4)), grad >= 3 ? ['#3ce0ff', '#ffffff'] : ['#ffffff', akzent], upd, { laenge: hoch, staerke: 0.05 + grad * 0.01 });
      if (grad >= 3) lichtkegel(g, [-6, -2, 2, 6].map((x) => new V(x, hoch - 2, 5)), ['#ffffff', '#3ce0ff'], upd, { laenge: hoch, staerke: 0.06, tempo: 0.55 });
      break;
    }
    case 'stadion': {
      // Weltfinale: offenes Stadion unter dem Nachthimmel – Schüssel, Dachring, Flutlichtmasten, Riesenleinwände, Feuerwerk
      const gold = s === 10;
      boden(150, '#07080a');
      himmel(g, gold ? '#140a26' : '#050a1c', gold ? '#2a1640' : '#101a36');
      // Bühnenfläche um die Arena: dunkler Spiegelboden mit Lichtrand
      const buehnenForm = new THREE.Shape().absarc(0, 0, 9, 0, Math.PI * 2, false);
      buehnenForm.holes.push(new THREE.Path([new THREE.Vector2(-a, -a), new THREE.Vector2(-a, a), new THREE.Vector2(a, a), new THREE.Vector2(a, -a)]));
      const buehne = new THREE.Mesh(new THREE.ShapeGeometry(buehnenForm, 64), new THREE.MeshStandardMaterial({ color: '#101216', metalness: 0.6, roughness: 0.25 }));
      buehne.rotation.x = -Math.PI / 2; buehne.position.y = -0.045; g.add(buehne);
      const rand = new THREE.Mesh(new THREE.RingGeometry(8.9, 9.05, 96), leucht(...(gold ? [3.2, 1.6, 4] : [3.4, 2.6, 0.8])));
      rand.rotation.x = -Math.PI / 2; rand.position.y = -0.04; g.add(rand);
      const r0 = 9.5, reihen = 55, tiefe = TIEFE, steig = STEIG, aussen = r0 + reihen * tiefe;
      leute.push(...schuessel(g, { r0, reihen, tiefe, steig, farbe: '#1a1d24' }));
      // Dachring mit Lichtband
      const dach = new THREE.Mesh(new THREE.RingGeometry(aussen - 4, aussen + 6, 96), mat('#16181d', { metalness: 0.4 })); // nur von unten: die Einlauffahrt kommt von oben
      dach.rotation.x = Math.PI / 2; dach.position.y = (reihen + 1) * steig + 5; g.add(dach);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(aussen - 4, aussen - 4, 0.25, 96, 1, true), leucht(3, 3, 3.2));
      band.position.y = (reihen + 1) * steig + 4.85; g.add(band);
      // Fassade: Außenhaut mit Lichtbändern, wie Stadien nachts leuchten
      const hFass = (reihen + 1) * steig + 1.2;
      const fassade = new THREE.Mesh(new THREE.CylinderGeometry(aussen + 0.7, aussen + 1.6, hFass, 96, 1, true), mat('#1d2028', { metalness: 0.5, roughness: 0.5 }));
      fassade.position.y = hFass / 2; g.add(fassade);
      for (const [f, farbe] of [[0.25, gold ? [3, 1.4, 3.8] : [0.8, 1.8, 3.6]], [0.55, [3, 3, 3.2]], [0.85, gold ? [3.6, 2.6, 0.8] : [3.6, 2.4, 0.6]]]) {
        const r = aussen + 1.6 - 0.9 * f + 0.04;
        const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.18, 96, 1, true), leucht(...farbe));
        b.position.y = hFass * f; g.add(b);
      }
      const unten = new THREE.Mesh(new THREE.RingGeometry(aussen - 4, aussen + 6, 96), leucht(0.5, 0.5, 0.6));
      unten.rotation.x = Math.PI / 2; unten.position.y = (reihen + 1) * steig + 4.95; g.add(unten);
      for (let i = 0; i < 24; i++) { const w = i / 24 * TAU; g.add(box(0.4, (reihen + 1) * steig + 5, 0.4, mat('#202329'), Math.sin(w) * (aussen + 5), ((reihen + 1) * steig + 5) / 2, Math.cos(w) * (aussen + 5))); }
      flutlicht(g, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ x: x * (aussen + 4), y: 32, z: z * (aussen + 4) })));
      const tex = bildschirmTextur(titel, unter, akzent);
      const schirmH = (reihen + 1) * steig + 3.5;
      bildschirm(g, tex, 9, 5.06, new V(-aussen * 0.66, schirmH, -aussen * 0.66));
      bildschirm(g, tex, 9, 5.06, new V(aussen * 0.66, schirmH, -aussen * 0.66));
      videowuerfel(g, tex, 9, 3.4);
      ledBanden(g, a, sponsoren, akzent, upd);
      for (const [x, z] of [[-a - 1.1, -a - 0.6], [a + 1.1, -a - 0.6], [-a - 1.3, a + 0.8], [a + 1.3, a + 0.8], [0, -a - 1.4]]) fernsehkamera(g, new V(x, 0, z));
      kran(g, new V(-a - 2.8, 0, a + 1.6), upd);
      kran(g, new V(a + 2.8, 0, -a - 1.6), upd);
      flammen(g, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => new V(x * (a + 0.5), 0, z * (a + 0.5))), upd, gold ? [2.2, 1.0, 3.6] : [3.6, 2.2, 0.4]);
      lichtkegel(g, Array.from({ length: 10 }, (_, i) => { const w = i / 10 * TAU; return new V(Math.sin(w) * (aussen - 3), (reihen + 1) * steig + 4.5, Math.cos(w) * (aussen - 3)); }), gold ? ['#c77dff', '#ffd36b'] : ['#ffffff', '#ffd36b', '#3a86ff'], upd, { laenge: 30, breit: 2, staerke: 0.05, tempo: 0.3 });
      feuerwerk(g, upd, (reihen + 1) * steig + 14, aussen);
      break;
    }
  }

  // Die größten Hallen (WM-Qualifikation, Weltfinale, Ruhmeshalle) bleiben im Dunkeln: Man sieht nur Lichtkanten,
  // Handylichter und Blitze. Die großen Hallen davor zeigen beim Einlauf eine Kartenchoreo auf der Stirnseite.
  const dunkel = stil.halle === 'stadion' || stil.halle === 'wm' ? (s === 10 ? '#b79cff' : '#7fa6ff') : null;
  const choreo = ['tv', 'arena', 'show', 'europa'].includes(stil.halle);
  const menge = baueMenge(leute, uni, upd, { M, dunkel, choreo, ligaFarben: stil.publikum.farben });
  if (menge) g.add(menge.gruppe);
  // Ausblenden ab 1,6 m unter der Unterkante, wieder einblenden erst 0,5 m tiefer (kein Flackern beim Zoomen).
  // Nur über dem Feld: die Einlauffahrt kommt von weit draußen und soll die Technik zeigen.
  const oben = g.children.filter((o) => o.userData.ueberKopf);
  const ueberKopf = (kam) => {
    const nah = Math.hypot(kam.position.x, kam.position.z) < 10;
    for (const o of oben) {
      const h = o.userData.ueberKopf, y = kam.position.y;
      if (o.visible && nah && y > h - 1.6) o.visible = false;
      else if (!o.visible && (!nah || y < h - 2.1)) o.visible = true;
    }
  };
  return {
    gruppe: g,
    anzahl: leute.length,
    // Fanblöcke in Botfarben (src/arena.js beim Kampfstart) und große Momente (Krit, Glückstreffer, Sieg)
    fans: (teams, heim) => menge?.fans(teams, heim),
    treffer: (nr, art) => menge?.treffer(nr, art),
    update(dt, zeit, ctx) {
      uni.uZeit.value = zeit;
      uni.uJubel.value = Math.min(1.3, ctx.jubel);
      for (const f of upd) f(dt, zeit, ctx);
      if (ctx.kamera && oben.length) ueberKopf(ctx.kamera);
    },
    entsorgen() {
      g.traverse((o) => {
        o.geometry?.dispose?.();
        for (const m of [].concat(o.material || [])) { m.map?.dispose?.(); m.dispose?.(); }
      });
    },
  };
}

// ---------- Kamerafahrt ----------
// Position auf der Fahrt: Start weit draußen und hoch, auf einer Kurve um die Halle in die Kampfkamera hinein.
// ende/blick: die Kampfkamera, wie kameraUpdate sie gerade setzt – am Ende stimmt die Fahrt genau damit überein.
export function introPose(stil, u, ende, blick) {
  const I = stil.intro, e = glatt(Math.min(1, Math.max(0, u)));
  const r1 = Math.hypot(ende.x, ende.z), th1 = Math.atan2(ende.x, ende.z);
  const r = I.r + (r1 - I.r) * e, th = th1 + I.schwenk * (1 - e);
  const eh = e ** 1.5; // die Höhe hält sich länger – so fliegt die Kamera übers Dach hinein statt hindurch
  const h = I.h + (ende.y - I.h) * eh;
  const pos = new V(Math.sin(th) * r, h, Math.cos(th) * r);
  const ziel = new V(0, I.blickH, 0).lerp(blick, e);
  return { pos, ziel };
}
