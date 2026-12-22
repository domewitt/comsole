// Liga-Optik: Jede Liga der Story (src/story.js) hat ihre eigene Halle – vom Hinterhof mit zwanzig Leuten bis zum
// Stadion des Weltfinales. Der Boden trägt den Namen der Liga, Bande, Licht und Nebel ändern sich, und drumherum wird
// es Stufe für Stufe professioneller: mehr Publikum, Tribünen, Traversen, Kameras, LED-Banden, Videowürfel, Lichtkegel,
// Flammen, Feuerwerk. Zum Kampfbeginn fährt die Kamera von außen in die Halle (Arena.introKamera).
// Das Publikum ist ein InstancedMesh: Tausende Leute kosten fast nichts. Gewippt wird im Shader (gl_InstanceID).
import * as THREE from 'three';
import { kapitelFuer } from './story.js';
import { istBoss } from './leiter.js';
import { KLASSEN } from './klassen.js';
import { baueMenge } from './publikum.js';
import { sammler, belag, kessel, pfadBand, rechteckhalle, WAND, traeger, lichtrig, ecktuerme, jurytisch, boxengasse, absperrung, lavarinne, feuertonne, schein } from './hallenbau.js';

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
    intro: { r: 6.6, h: 4.4, schwenk: 1.35, dauer: 4.8, blickH: 0.3 }, fern: 32,
    ton: { laut: 0.72, klang: 'halle', hall: 0.4 } },
  { name: 'Sägewerk-Pokal', halle: 'saegewerk',
    boden: { art: 'holz', grund: [112, 84, 56], streu: 0.18, kratzer: 380, linie: 'rgba(30,18,8,0.55)', schrift: '#2a1606', brand: true, akzent: '#d9772b' },
    bande: { sockel: '#4a3320', rahmen: '#1c1d1f', pfosten: '#d9772b' },
    nebel: ['#120d09', 6, 16], licht: { hemi: ['#f4dcc0', '#2a1e14', 0.48], haupt: ['#ffd9a8', 2.0], spots: ['#ffcf98', '#ffe0b8'], spotStark: 6.5 },
    publikum: { farben: ['#7a4a2a', '#3c5a3a', '#c9b48a', '#2f3640', '#a53a2a', '#2a9d8f', '#d9772b'] },
    intro: { r: 6.4, h: 4.0, schwenk: -1.45, dauer: 5, blickH: 0.3 }, fern: 32,
    ton: { laut: 0.78, klang: 'halle', hall: 0.45 } },
  { name: 'Landesmeisterschaft', halle: 'tv',
    boden: { art: 'stahl', grund: [52, 57, 66], streu: 0.14, kratzer: 380, linie: 'rgba(120,170,255,0.55)', schrift: '#ffffff', akzent: '#3a86ff' },
    bande: { sockel: '#2c323b', rahmen: '#1a1d22', pfosten: '#3a86ff', led: true },
    nebel: ['#0b0e13', 7, 21], licht: { hemi: ['#dfe8f5', '#1d1f24', 0.5], haupt: ['#fff6ea', 2.2], spots: ['#bcd4ff', '#ffe6c8'], spotStark: 8 },
    publikum: { farben: ['#3a86ff', '#e63946', '#f1faee', '#1d3557', '#2b2f36', '#ffb703', '#6a994e'] },
    intro: { r: 7.4, h: 4.6, schwenk: 1.15, dauer: 5.4, blickH: 0.3 }, fern: 45,
    ton: { laut: 0.85, klang: 'arena', hall: 0.5 } },
  { name: 'Bundesliga', halle: 'arena',
    boden: { art: 'stahl', grund: [40, 43, 49], streu: 0.1, kratzer: 260, linie: 'rgba(255,255,255,0.6)', schrift: '#ffffff', akzent: '#e63946', glanz: true },
    bande: { sockel: '#22262c', rahmen: '#121418', pfosten: '#e63946', led: true },
    nebel: ['#0a0c10', 8, 27], licht: { hemi: ['#e6edf7', '#191b20', 0.5], haupt: ['#ffffff', 2.3], spots: ['#d4e2ff', '#ffe9d0'], spotStark: 9 },
    publikum: { farben: ['#e63946', '#f1faee', '#1d3557', '#457b9d', '#2b2f36', '#ffb703', '#e63946'] },
    intro: { r: 9.6, h: 7, schwenk: -1.5, dauer: 5.8, blickH: 0.4 }, fern: 60, wuerfel: true,
    ton: { laut: 0.92, klang: 'arena', hall: 0.55 } },
  { name: 'Hausbot-Hölle', halle: 'show',
    boden: { art: 'stahl', grund: [46, 30, 30], streu: 0.12, kratzer: 420, linie: 'rgba(255,90,40,0.55)', schrift: '#ff4b1f', akzent: '#ffb000', glut: true },
    bande: { sockel: '#1a1414', rahmen: '#0c0a0a', pfosten: '#ff4b1f', led: true },
    nebel: ['#150607', 7, 25], licht: { hemi: ['#ffd0c4', '#200808', 0.42], haupt: ['#ffe2d2', 2.0], spots: ['#ff5a3a', '#b04dff'], spotStark: 10 },
    publikum: { farben: ['#1b1b1f', '#8a1c1c', '#3a1a4a', '#2b2f36', '#ff4b1f', '#151515', '#5a2020'] },
    intro: { r: 8.8, h: 5.6, schwenk: 0.95, dauer: 5.8, blickH: 0.4 }, fern: 60, wuerfel: true,
    ton: { laut: 0.95, klang: 'arena', hall: 0.6 } },
  { name: 'Europatour', halle: 'europa',
    boden: { art: 'stahl', grund: [38, 44, 58], streu: 0.08, kratzer: 220, linie: 'rgba(255,214,90,0.6)', schrift: '#ffffff', akzent: '#ffd65a', sterne: true, glanz: true },
    bande: { sockel: '#1f2533', rahmen: '#10131a', pfosten: '#ffd65a', led: true },
    nebel: ['#0a0d14', 9, 33], licht: { hemi: ['#e6edfa', '#171a22', 0.5], haupt: ['#ffffff', 2.3], spots: ['#d0dcff', '#fff0d0'], spotStark: 10 },
    publikum: { farben: ['#1d3c8f', '#ffd65a', '#e63946', '#f1faee', '#2a9d8f', '#2b2f36', '#ff8c1a'] },
    intro: { r: 11.5, h: 9, schwenk: -1.6, dauer: 6.2, blickH: 0.5 }, fern: 80, wuerfel: true,
    ton: { laut: 1, klang: 'arena', hall: 0.6 } },
  { name: 'WM-Qualifikation', halle: 'wm',
    boden: { art: 'stahl', grund: [26, 32, 44], streu: 0.06, kratzer: 160, linie: 'rgba(60,220,255,0.65)', schrift: '#ffffff', akzent: '#3ce0ff', glanz: true },
    bande: { sockel: '#151b26', rahmen: '#0a0d12', pfosten: '#3ce0ff', led: true },
    nebel: ['#070a12', 10, 42], licht: { hemi: ['#e2ecfa', '#12151c', 0.5], haupt: ['#ffffff', 2.4], spots: ['#a8e8ff', '#ffffff'], spotStark: 11 },
    publikum: { farben: ['#3ce0ff', '#f1faee', '#1d3557', '#e63946', '#2b2f36', '#ffd65a', '#7b2cbf'] },
    intro: { r: 13, h: 11, schwenk: 1.7, dauer: 6.5, blickH: 0.5 }, fern: 100, wuerfel: true,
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
    // Lichtinsel: zur Bande hin dunkler – der Blick bleibt in der Mitte, wo gekämpft wird
    const insel = x.createRadialGradient(N / 2, N / 2, N * 0.2, N / 2, N / 2, N * 0.72);
    insel.addColorStop(0, 'rgba(0,0,0,0)');
    insel.addColorStop(0.6, 'rgba(0,0,0,0.2)');
    insel.addColorStop(1, 'rgba(0,0,0,0.62)');
    x.fillStyle = insel;
    x.fillRect(0, 0, N, N);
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
    if (art === 'show') {
      x.fillStyle = '#1a0d0c'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#241210' : '#1d100e'; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); x.fillStyle = 'rgba(255,150,100,0.12)'; for (const [a, b] of [[8, 8], [54, 8], [8, 54], [54, 54]]) x.fillRect(i * 64 + a, j * 64 + b, 3, 3); }
      g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.6, 'rgba(120,20,0,0.2)'); g.addColorStop(1, 'rgba(255,70,10,0.5)');
    } else {
      x.fillStyle = '#1a2029'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 256; i += 32) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(i, 0, 12, h); x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(i + 12, 0, 4, h); }
      g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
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
  kegelAlpha ||= (() => { const t = leinwand(4, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, '#777'); gr.addColorStop(0.92, '#000'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }); t.colorSpace = THREE.NoColorSpace; return t; })();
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
  const boden = (r, farbe, art = null, glanz = 0.95) => {
    const form = new THREE.Shape([new THREE.Vector2(-r, -r), new THREE.Vector2(r, -r), new THREE.Vector2(r, r), new THREE.Vector2(-r, r)]);
    form.holes.push(new THREE.Path([new THREE.Vector2(-a, -a), new THREE.Vector2(-a, a), new THREE.Vector2(a, a), new THREE.Vector2(a, -a)]));
    const b = new THREE.Mesh(new THREE.ShapeGeometry(form), new THREE.MeshStandardMaterial({ color: farbe, map: art ? belag(art) : null, roughness: glanz, metalness: 0, envMapIntensity: glanz < 0.6 ? 0.5 : 0.1 }));
    b.rotation.x = -Math.PI / 2;
    b.position.y = -0.051;
    b.receiveShadow = true;
    g.add(b);
  };
  const sponsoren = [titel.toUpperCase(), 'KOLBE SCHRAUBENWERK', 'BOTSCHMIEDE', 'HILDES WERKSTATT', 'VOLLGAS-ÖL', titel.toUpperCase(), 'ZAHNRAD & SÖHNE'];
  const s = LIGA_STILE.indexOf(stil);

  const v3 = (x, y, z) => new V(x, y, z);
  const ROT = [3.2, 0.5, 0.35], BLAU = [0.4, 1.3, 3.4]; // rote und blaue Ecke
  const heiz = mat('#c9ced6', { metalness: 0.7, roughness: 0.35 }), schwarz = mat('#14161a', { metalness: 0.5, roughness: 0.5 });
  // Kessel um den Ring: hinten und seitlich dicht dran, vorn bleibt Platz für die Kampfkamera
  const ring = a + 1.15;
  const rund = (o) => { const k = kessel(g, { hx: ring, z0: -ring, z1: a + 3.2, ...o }); leute.push(...k.plaetze); return k; };
  const hell2 = (tex) => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.3, 1.3, 1.3) });
  // Laufband mit Text am Rang (wandert)
  const rangband = (K, k, texte, farbe) => {
    const t = leinwand(2048, 64, (x, w, h) => {
      x.fillStyle = '#05070b'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'; x.font = '900 42px "Arial Black", Impact, sans-serif';
      let px = 20, i = 0;
      while (px < w - 80) { const q = texte[i++ % texte.length]; x.fillStyle = i % 2 ? '#ffffff' : farbe; const b = x.measureText(q).width; if (px + b > w) break; x.fillText(q, px, h / 2 + 2); px += b + 70; }
      x.fillStyle = 'rgba(0,0,0,0.35)'; for (let q = 0; q < w; q += 4) x.fillRect(q, 0, 1, h);
    });
    t.wrapS = THREE.RepeatWrapping;
    pfadBand(g, K.pfad, k.d - 0.02, k.y0 + 0.66, k.y1 - 0.05, hell2(t), 14);
    upd.push((dt) => { t.offset.x = (t.offset.x + dt * 0.02) % 1; });
  };

  switch (stil.halle) {
    case 'garage': {
      // Hinterhof: offene Backsteingarage unter freiem Himmel, Feuertonnen, Werkbank, Lichterketten, zwanzig Leute
      boden(20, '#ffffff', 'beton');
      himmel(g, '#0a1024', '#2a2038');
      const W = 4.2, H = 2.3;
      const wand = (nr, l) => new THREE.MeshLambertMaterial({ map: leinwand(1024, Math.round(1024 * H / l), (x, w, h) => { x.scale(w / l, h / H); WAND.garage(x, l, H, nr); }) });
      g.add(box(2 * W, H, 0.2, wand(0, 2 * W), 0, H / 2, -W));
      g.add(box(0.2, H, 2 * W, wand(1, 2 * W), -W, H / 2, 0), box(0.2, H, 2 * W, wand(2, 2 * W), W, H / 2, 0));
      // Dach nur hinten, hinter der Arena: Die Spielkamera steht bei weitem Zoom bis gut 3 m hoch – ein Dach über der
      // ganzen Garage (2,3 m) lag dann zwischen Kamera und Bots, und zum Start sah man nur die Dachplatte
      const dachVorn = -(a + 0.4), dachTief = W + dachVorn, S = sammler(g);
      const blech = mat('#3a3431', { metalness: 0.4, roughness: 0.8 }), holz = mat('#6b4a2b', { roughness: 0.9 }), stahl = mat('#5a5f66', { metalness: 0.5 });
      S.box(2 * W + 0.3, 0.06, dachTief, blech, 0, H, -W + dachTief / 2);
      for (let i = 0; i < 34; i++) S.box(0.05, 0.05, dachTief, blech, -W + i * 0.255, H + 0.04, -W + dachTief / 2);
      for (let i = 0; i < 6; i++) S.box(0.1, 0.14, dachTief, holz, -W + 0.5 + i * 1.48, H - 0.1, -W + dachTief / 2);
      S.box(2 * W, 0.16, 0.08, holz, 0, H - 0.1, dachVorn);
      // Rolltor halb offen, Neonröhren, Werkzeugwand
      for (let i = 0; i < 9; i++) S.box(1.5, 0.1, 0.03, i % 2 ? stahl : mat('#6d737b', { metalness: 0.5 }), 3.05, 1.75 - i * 0.105, -W + 0.13);
      for (const x of [2.26, 3.84]) S.box(0.06, 1.9, 0.08, mat('#c9a227'), x, 0.95, -W + 0.14);
      for (const x of [-1.9, 1.9]) { S.box(1.1, 0.04, 0.1, stahl, x, H - 0.2, -W + 0.9); S.zyl(0.018, 0.018, 1, leucht(2.8, 3, 2.6), x, H - 0.24, -W + 0.9, 0, Math.PI / 2, 8); }
      const k = (w, h, d, m, x, y, z) => S.box(w * M, h * M, d * M, m, x, y * M, z);
      k(3, 0.1, 0.7, holz, -2.6, 0.95, -W + 0.4); for (const x of [-3.15, -2.05]) k(0.1, 0.9, 0.6, holz, x, 0.45, -W + 0.4);
      k(3, 1.1, 0.04, mat('#3f4a3c'), -2.6, 1.85, -W + 0.13);
      for (let i = 0; i < 9; i++) k(0.05 + (i % 3) * 0.02, 0.3 + (i * 7 % 4) * 0.12, 0.04, i % 2 ? stahl : mat('#b8402a'), -3.12 + i * 0.13, 1.95, -W + 0.16);
      k(0.5, 0.3, 0.35, mat('#b8322a'), -2.9, 1.15, -W + 0.4); k(0.35, 0.22, 0.3, stahl, -2.3, 1.12, -W + 0.4);
      for (let i = 0; i < 4; i++) k(1.7, 0.05, 0.45, stahl, 1.4, 0.5 + i * 0.55, -W + 0.3);
      for (let i = 0; i < 12; i++) k(0.28 + (i % 3) * 0.08, 0.28, 0.3, mat(['#a33', '#3a6', '#c93', '#357'][i % 4]), 1.12 + (i % 4) * 0.18, 0.67 + Math.floor(i / 4) * 0.55, -W + 0.3);
      for (let i = 0; i < 4; i++) S.ring(0.3 * M, 0.11 * M, mat('#151515', { roughness: 0.95 }), 3.7, (0.11 + i * 0.22) * M, -1.3);
      for (const [x, z, r] of [[-3.75, 0.9, 0.3], [-3.7, 1.35, 1.1]]) for (let i = 0; i < 3; i++) k(0.8, 0.12, 0.8, holz, x, 0.07 + i * 0.16, z + r * 0);
      S.fertig(true);
      fass(g, -3.7, -2.7, '#2a5a8a'); fass(g, -3.45, -2.95, '#8a2a2a'); fass(g, 3.7, -2.6, '#4a6a2a');
      for (const [x, z] of [[-3.1, -(a + 1.15)], [3.05, -(a + 1.1)]]) { feuertonne(g, x, z, upd); schein(g, x, z, 1.3, '#ff7a24', 0.55); }
      // Lichterketten nur unterm Dach: Eine vorn vor der Arena hing der Kamera direkt vor der Linse und verdeckte den eigenen Bot
      lichterkette(g, new V(-W, H - 0.15, -W + 0.3), new V(W, H - 0.15, dachVorn + 0.1), 0.3, 40);
      lichterkette(g, new V(-W, H - 0.15, dachVorn + 0.1), new V(W, H - 0.15, -W + 0.3), 0.35, 40);
      lichterkette(g, new V(-W, H - 0.15, dachVorn + 0.1), new V(W, H - 0.15, dachVorn + 0.1), 0.3, 40);
      baustrahler(g, new V(-2.9, 0.85, -2.9), new V(0, 0, 0));
      baustrahler(g, new V(2.9, 0.75, -3.0), new V(0, 0, 0));
      transparent(g, titel, 2.6, 0.5, new V(0, 1.55, -W + 0.12), '#7a1c1c', '#f2c230');
      leute.push(...stehend(30, a + 0.4, a + 1.9, 11, 0.7, W - 0.25));
      // ein paar sitzen auf Kisten
      for (const [x, z] of [[-(a + 0.9), -(a + 0.6)], [a + 0.8, -(a + 0.3)], [-(a + 1.1), 0.6]]) { g.add(box(0.5 * M, 0.45 * M, 0.5 * M, mat('#7a5a3a'), x, 0.22 * M, z)); leute.push({ x, y: 0.2 * M, z }); }
      break;
    }
    case 'turnhalle': {
      // Kreisliga: Schulturnhalle mit Parkett, Spielfeldlinien, Sprossenwand, Fensterband und Sportgeräten
      boden(9, '#ffffff', 'parkett', 0.45);
      rechteckhalle(g, 6.4, 6.2, 4.4, WAND.turnhalle, '#4d5a55');
      const S = sammler(g), weiss = mat('#e8eef2'), blau = mat('#2f5fa8', { roughness: 0.9 }), leder = mat('#8a4a24', { roughness: 0.8 }), holz = mat('#b98a52'), linie = (f) => new THREE.MeshBasicMaterial({ color: f });
      // Linien auf dem Parkett
      for (const [f, r] of [['#d8d2c4', 4.9], ['#b8402a', 4.2]]) for (const vz of [-1, 1]) { S.box(2 * r, 0.004, 0.045, linie(f), 0, -0.047, vz * r); S.box(0.045, 0.004, 2 * r, linie(f), vz * r, -0.047, 0); }
      // Leimbinder und Leuchten unter der Decke
      for (const z of [-4.8, -1.6, 1.6, 4.8]) S.box(12.8, 0.34, 0.16, holz, 0, 4.15, z);
      for (const z of [-3.2, 0, 3.2]) for (const x of [-3, 0, 3]) { S.box(1.3, 0.05, 0.22, weiss, x, 3.95, z); S.box(1.2, 0.02, 0.14, leucht(2.8, 2.9, 2.8), x, 3.915, z); }
      // Basketballkörbe, Taue, Matten, Kasten, Bälle
      S.box(1.8 * M, 1.05 * M, 0.04, weiss, 0, 5.4 * M, -5.7); S.box(0.6 * M, 0.45 * M, 0.05, mat('#c8402a'), 0, 5.2 * M, -5.69); S.box(0.5 * M, 0.35 * M, 0.06, weiss, 0, 5.2 * M, -5.69);
      S.box(0.06, 0.06, 0.5, schwarz, 0, 5.4 * M, -5.95); S.ring(0.23 * M, 0.013, mat('#e05a1a'), 0, 4.95 * M, -5.55);
      for (let i = 0; i < 5; i++) S.zyl(0.018, 0.018, 3, mat('#c9b48a', { roughness: 1 }), -5.9 + i * 0.28, 2.6, -5.5);
      for (let i = 0; i < 5; i++) S.box(1.2, 0.07, 0.75, blau, 5.3, 0.0 + i * 0.075, -5.3, 0.04 * (i % 3));
      for (let i = 0; i < 4; i++) S.box(0.8 - i * 0.05, 0.13, 0.34, holz, -5.4, 0.03 + i * 0.135, 3.6); S.box(0.62, 0.08, 0.3, leder, -5.4, 0.55, 3.6);
      for (let i = 0; i < 6; i++) S.kugel(0.052, mat(['#d9702a', '#e8e4da', '#d9702a'][i % 3]), 4.4 + (i % 3) * 0.13, 0.0, -5.7 + Math.floor(i / 3) * 0.13);
      S.fertig(true);
      transparent(g, titel, 2.6, 0.5, new V(-3, 2.55, -5.9), '#2f5fa8');
      transparent(g, 'Kolbe Schraubenwerk', 2.6, 0.42, new V(3, 2.55, -5.9), '#2a9d8f');
      rund({ raenge: [5], dichte: 0.82, farbe: '#a87e4e', stuhl: '#c49a62', offen: ['s', 'so', 'sw'], sockel: 0.2, saat: 2, kante: mat('#5e4226') });
      boxengasse(g, a);
      break;
    }
    case 'sporthalle': {
      // Bezirksmeisterschaft: Mehrzweckhalle mit Trapezblech, Oberlichtband, Tribünenkessel und Anzeigetafel
      boden(14, '#ffffff', 'gummi', 0.8);
      rechteckhalle(g, 9.6, 9.6, 7.2, WAND.sporthalle, '#1a1f26');
      const S = sammler(g), gelb = mat('#d6a531', { metalness: 0.4 });
      for (const z of [-7, -3.5, 0, 3.5, 7]) { traeger(S, heiz, v3(-9.6, 6.5, z), v3(9.6, 6.5, z), 0.5); }
      for (const x of [-6.4, 6.4]) S.zyl(0.28, 0.28, 19, mat('#8f98a3', { metalness: 0.7, roughness: 0.4 }), x, 5.8, 0, Math.PI / 2);
      for (const z of [-5.2, -1.8, 1.8, 5.2]) for (const x of [-4.4, 4.4]) { S.zyl(0.09, 0.3, 0.26, gelb, x, 5.7, z); S.zyl(0.25, 0.25, 0.02, leucht(3, 3, 3.2), x, 5.56, z); }
      S.fertig();
      lichtrig(g, { breite: 2 * a + 1.6, tiefe: 2 * a + 1.2, hoehe: 3.7, lampen: 4 });
      const K = rund({ raenge: [8], dichte: 0.86, farbe: '#3a4049', stuhl: '#c83a3a', kante: leucht(2.6, 0.5, 0.45), tore: [{ x: -1.15, farbe: ROT }, { x: 1.15, farbe: BLAU }], saat: 3 });
      absperrung(g, K.pfad, -0.1, heiz, 0.36);
      bildschirm(g, bildschirmTextur(titel, unter, akzent), 2.8, 1.575, v3(0, 4.3, -8.6));
      transparent(g, 'Kolbe Schraubenwerk', 3.4, 0.6, new V(-5, 3.6, -9.1), '#2a9d8f');
      transparent(g, 'Botschmiede', 3.4, 0.6, new V(5, 3.6, -9.1), '#264653', '#e9c46a');
      boxengasse(g, a); jurytisch(g, a, bildschirmTextur(titel, unter, akzent), [2.6, 0.5, 0.45]);
      break;
    }
    case 'saegewerk': {
      // Sägewerk-Pokal: Bretterhalle mit Fachwerk, Abendlicht durch die Fenster, Sägegatter, Stämme und Sägemehl
      boden(14, '#ffffff', 'dielen');
      rechteckhalle(g, 9.2, 8.8, 7.4, WAND.saegewerk, '#1c120a');
      const S = sammler(g), balken = mat('#5a3a20', { roughness: 0.95 }), rinde = mat('#4a3020', { roughness: 1 }), schnitt = mat('#d8ac72', { roughness: 0.9 }), eisen = mat('#3a3d42', { metalness: 0.7, roughness: 0.5 }), rot = mat('#a8321f', { roughness: 0.6 });
      for (const x of [-6.9, 6.9]) for (const z of [-6.6, -2.2, 2.2, 6.6]) { S.box(0.34, 5.6, 0.34, balken, x, 2.8, z); const vz = -Math.sign(x); S.stab(v3(x, 4.1, z), v3(x + vz * 1.5, 5.6, z), 0.22, balken); }
      for (const z of [-6.6, -2.2, 2.2, 6.6]) {
        S.box(17, 0.34, 0.32, balken, 0, 5.7, z); S.box(0.26, 1.5, 0.26, balken, 0, 6.5, z);
        for (const vz of [-1, 1]) { S.stab(v3(vz * 8.6, 5.7, z), v3(0, 7.35, z), 0.26, balken); S.stab(v3(vz * 4.2, 5.8, z), v3(0, 6.3, z), 0.18, balken); }
      }
      for (const x of [-4.4, 0, 4.4]) S.box(0.2, 0.2, 17.6, balken, x, 5.95, 0);
      // alte Emaillelampen
      for (const z of [-4.4, 0, 4.4]) for (const x of [-3.6, 3.6]) { S.box(0.012, 1.4, 0.012, eisen, x, 5, z); S.zyl(0.05, 0.36, 0.24, mat('#2f5a46', { side: THREE.DoubleSide }), x, 4.3, z); S.kugel(0.09, leucht(4, 2.8, 1.3), x, 4.2, z); }
      // Stammstapel und Schnittholz in den Ecken
      for (const [cx, cz] of [[-7.6, -7], [7.6, -7]]) for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) { const x = cx + (i - (3 - j) / 2) * 0.62, y = 0.28 + j * 0.54; S.zyl(0.3, 0.3, 2.4, rinde, x, y, cz, Math.PI / 2); S.zyl(0.27, 0.27, 0.03, schnitt, x, y, cz + 1.21, Math.PI / 2); }
      // Gattersäge über dem Eingang der Stirnseite
      S.box(3.6, 0.3, 0.5, rot, 0, 5, -8.1); for (const x of [-1.75, 1.75]) S.box(0.22, 2.9, 0.5, rot, x, 3.6, -8.1);
      S.fertig(true);
      const zaehne = new THREE.Shape(); for (let i = 0; i <= 72; i++) { const w = i / 72 * TAU, r = i % 2 ? 1.12 : 1.3; zaehne[i ? 'lineTo' : 'moveTo'](Math.cos(w) * r, Math.sin(w) * r); }
      zaehne.holes.push(new THREE.Path().absarc(0, 0, 0.16, 0, TAU, true));
      const blatt = new THREE.Mesh(new THREE.ExtrudeGeometry(zaehne, { depth: 0.05, bevelEnabled: false }), mat('#c9ced4', { metalness: 0.75, roughness: 0.35 }));
      const deckel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24).rotateX(Math.PI / 2), rot); blatt.add(deckel);
      blatt.position.set(0, 3.5, -8); g.add(blatt);
      upd.push((dt, z, ctx) => { blatt.rotation.z -= dt * (0.5 + ctx.jubel * 9); });
      transparent(g, 'Kolbe Schraubenwerk', 3.6, 0.66, new V(-4.4, 3.4, -8.1), '#2a9d8f');
      transparent(g, titel, 3.6, 0.66, new V(4.4, 3.4, -8.1), '#d9772b', '#1a0f05');
      rund({ raenge: [7], dichte: 0.9, farbe: '#7a5430', stuhl: '#a87a48', kante: mat('#d8ac72'), tore: [{ x: 0, farbe: [3.4, 1.6, 0.4] }], saat: 4, r: 0.5 });
      boxengasse(g, a, '#b8452a', '#2a7d72');
      break;
    }
    case 'tv': {
      // Landesmeisterschaft: Fernsehstudio – hinten eine große LED-Bühne statt Tribüne, Kameras, Kräne, Leuchtboden
      boden(16, '#ffffff', 'buehne', 0.35);
      rechteckhalle(g, 9.8, 9.4, 7.6, (x, l, h) => {
        const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#05070c'); v.addColorStop(1, '#12203a'); x.fillStyle = v; x.fillRect(0, 0, l, h);
        for (let i = 0; i < l / 0.4; i++) { x.fillStyle = i % 2 ? 'rgba(90,130,210,0.06)' : 'rgba(0,0,0,0.25)'; x.fillRect(i * 0.4, 0, 0.2, h); }
      }, '#05070a');
      rund({ raenge: [9], dichte: 0.94, farbe: '#1c2433', kante: leucht(0.5, 1.4, 3.4), offen: ['n', 'no', 'nw'], saat: 6 });
      // LED-Bühne: fünf Tafeln im Bogen, bewegtes Streifenlicht, Einlauftor in der Mitte
      const tex = bildschirmTextur(titel, unter, akzent), wz = -(a + 2.5), S = sammler(g), licht = leucht(0.5, 1.5, 3.6), weiss = leucht(3, 3, 3.2);
      const muster = leinwand(256, 512, (x, w, h) => { const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#071a44'); v.addColorStop(1, '#0a3f9c'); x.fillStyle = v; x.fillRect(0, 0, w, h); x.lineWidth = 22; for (let i = 0; i < 4; i++) { x.strokeStyle = i % 2 ? '#3a86ff' : '#0f5ce0'; x.beginPath(); x.moveTo(-20, i * 128 + 90); x.lineTo(w / 2, i * 128 + 20); x.lineTo(w + 20, i * 128 + 90); x.stroke(); } x.fillStyle = 'rgba(0,0,0,0.3)'; for (let q = 0; q < h; q += 4) x.fillRect(0, q, w, 1); });
      muster.wrapT = THREE.RepeatWrapping;
      upd.push((dt) => { muster.offset.y = (muster.offset.y - dt * 0.12 + 1) % 1; });
      const tafel = (w, h, x, y, z, ry, t) => { const r = new THREE.Group(); r.add(box(w + 0.1, h + 0.1, 0.12, schwarz, 0, 0, -0.07)); r.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), hell2(t))); r.position.set(x, y, z); r.rotation.y = ry; g.add(r); };
      tafel(4.4, 2.475, 0, 2.75, wz, 0, tex);
      for (const vz of [-1, 1]) { tafel(1.2, 3.4, vz * 3.05, 1.9, wz + 0.22, -vz * 0.35, muster); tafel(1, 2.8, vz * 4.2, 1.6, wz + 0.8, -vz * 0.65, muster); }
      S.box(7.6, 0.16, 1.5, schwarz, 0, 0.03, wz + 0.45); S.box(7.6, 0.03, 0.03, weiss, 0, 0.1, wz + 1.21);
      for (let i = 0; i < 5; i++) S.box(1.7 - i * 0.02, 0.02, 0.04, licht, 0, 0.12, wz + 0.2 + i * 0.22);
      for (const x of [-1.1, 1.1]) S.box(0.06, 1.4, 0.06, licht, x, 0.75, wz + 0.1);
      S.box(2.2, 1.36, 0.04, new THREE.MeshBasicMaterial({ color: '#02040a' }), 0, 0.74, wz + 0.02);
      for (const y of [6.6]) for (const z of [-6, -2, 2, 6]) traeger(S, schwarz, v3(-9.6, y, z), v3(9.6, y, z), 0.36);
      S.fertig();
      lichtrig(g, { breite: 2 * a + 2.2, tiefe: 2 * a + 1.8, hoehe: 3.9, lampen: 5 });
      lichtkegel(g, [-3.4, -1.7, 1.7, 3.4].map((x) => v3(x, 5.6, wz + 0.6)), ['#3a86ff', '#bcd4ff'], upd, { laenge: 6, breit: 0.6, staerke: 0.09 });
      ledBanden(g, a, sponsoren, akzent, upd);
      for (const [x, z] of [[-a - 1.0, -a - 0.8], [a + 1.0, -a - 0.8], [-a - 0.9, a + 1.5], [a + 0.9, a + 1.5]]) fernsehkamera(g, new V(x, 0, z));
      kran(g, new V(-a - 2.0, 0, -a - 1.6), upd); kran(g, new V(a + 2.0, 0, -a - 1.6), upd);
      break;
    }
    case 'arena': {
      // Bundesliga: zweirangige Arena, LED-Ring am Oberrang, Einlauftore in Rot und Blau, Videowürfel
      boden(22, '#ffffff', 'buehne', 0.4);
      const K = rund({ raenge: [8, 9], farbe: '#262b34', stuhl: '#c8323c', kante: leucht(3, 0.55, 0.6), tore: [{ x: -1.15, farbe: ROT }, { x: 1.15, farbe: BLAU }], saat: 7 });
      hallenwand(g, 16, 12.5, 'trapez');
      for (const k of K.kanten) rangband(K, k, [titel.toUpperCase(), '•', 'BOTSCHMIEDE', '•', 'VOLLGAS-ÖL', '•'], akzent);
      const S = sammler(g);
      // Dachtragwerk: Sternträger zum Mittelring
      for (let i = 0; i < 12; i++) { const w = (i + 0.5) / 12 * TAU; traeger(S, mat('#3a4049', { metalness: 0.6 }), v3(Math.sin(w) * 3, 10.8, Math.cos(w) * 3), v3(Math.sin(w) * 16, 10, Math.cos(w) * 16), 0.55); }
      S.fertig();
      const reif = new THREE.Mesh(new THREE.TorusGeometry(3, 0.09, 8, 64), leucht(3, 0.6, 0.65)); reif.rotation.x = Math.PI / 2; reif.position.y = 10.6; g.add(reif);
      lichtrig(g, { breite: 2 * a + 2.4, tiefe: 2 * a + 2, hoehe: 4.1, lampen: 6 });
      videowuerfel(g, bildschirmTextur(titel, unter, akzent), 6.6, 2.6);
      ledBanden(g, a, sponsoren, akzent, upd);
      lichtkegel(g, [-6, -2, 2, 6].map((x) => v3(x, 9.4, -4)), ['#ffffff', akzent], upd, { laenge: 11, staerke: 0.06 });
      boxengasse(g, a); jurytisch(g, a, bildschirmTextur(titel, unter, akzent), [3, 0.55, 0.6]);
      for (const [x, z] of [[-a - 0.9, a + 0.9], [a + 0.9, a + 0.9]]) fernsehkamera(g, new V(x, 0, z));
      break;
    }
    case 'show': {
      // Hausbot-Hölle: Stahlkessel mit Lavarinne, glühender Riesenfratze, Ketten, Flammenwerfern
      boden(20, '#ffffff', 'blech', 0.8);
      hallenwand(g, 15, 12, 'show');
      const K = rund({ raenge: [8, 7], farbe: '#2a1a18', kante: leucht(3.4, 0.9, 0.2), tore: [{ x: 0, farbe: [3.6, 0.9, 0.15] }], saat: 8, r: 1.4 });
      for (const k of K.kanten) rangband(K, k, ['HAUSBOT-HÖLLE', '✖', 'KEIN ENTKOMMEN', '✖', 'SCHROTT ODER RUHM', '✖'], '#ff6a1f');
      lavarinne(g, a, upd);
      schein(g, 0, -(a + 0.4), 2.4, '#ff4a12', 0.35);
      const S = sammler(g), rost = mat('#4a2a1e', { metalness: 0.65, roughness: 0.7 }), kette = mat('#6a6460', { metalness: 0.85, roughness: 0.4 }), glut = leucht(4, 1.1, 0.2);
      // Fratze eines Hausbots über der Stirntribüne
      const fz = -(a + 5.2), fy = 4.7, F = sammler(g);
      F.box(3.6, 2.1, 0.7, rost, 0, fy, fz); F.box(2.9, 0.6, 0.8, mat('#33201a', { metalness: 0.7 }), 0, fy - 1.25, fz + 0.1);
      F.box(3.9, 0.34, 0.9, mat('#33201a', { metalness: 0.7 }), 0, fy + 0.95, fz + 0.06);
      for (const vz of [-1, 1]) { F.box(1.05, 0.42, 0.1, glut, vz * 0.88, fy + 0.3, fz + 0.36, 0, 0, vz * 0.32); F.stab(v3(vz * 1.6, fy + 0.8, fz), v3(vz * 2.7, fy + 1.6, fz + 0.2), 0.36, rost); F.stab(v3(vz * 2.65, fy + 1.5, fz + 0.2), v3(vz * 2.75, fy + 2.7, fz + 0.4), 0.22, kette); F.zyl(0.22, 0.22, 0.4, kette, vz * 1.95, fy - 0.3, fz, 0, Math.PI / 2); }
      for (let i = 0; i < 9; i++) F.box(0.2, 0.5, 0.12, i % 2 ? kette : glut, -1.2 + i * 0.3, fy - 0.75, fz + 0.4);
      F.fertig();
      // Ketten, Stahlpfeiler mit Stacheln, Käfigbögen
      for (const [x, z] of [[-6.5, -5], [6.5, -5]]) { S.box(0.5, 8, 0.5, rost, x, 4, z); for (let k = 0; k < 5; k++) S.box(0.62, 0.08, 0.62, kette, x, 1.6 + k * 1.4, z); }
      for (const x of [-4.4, -3, 3, 4.4]) for (let k = 0; k < 26; k++) S.box(k % 2 ? 0.05 : 0.13, 0.17, k % 2 ? 0.13 : 0.05, kette, x, 10.5 - k * 0.15, -5 + Math.abs(x) * 0.3);
      for (const z of [-6, 0, 6]) traeger(S, rost, v3(-13, 9.6, z), v3(13, 9.6, z), 0.6);
      S.fertig();
      ecktuerme(g, a + 0.3, [3.6, 0.9, 0.15], { hoch: 1.5, dunkel: '#241a18' });
      flammen(g, [[-1, -1], [1, -1]].map(([x, z]) => v3(x * (a + 0.95), 0, z * (a + 0.5))).concat([[-1, 1], [1, 1]].map(([x, z]) => v3(x * (a + 0.95), 0, z * (a + 0.3)))), upd);
      lichtrig(g, { breite: 2 * a + 2, tiefe: 2 * a + 1.8, hoehe: 4.2, lampen: 5, farbe: '#33211c', glas: leucht(3.6, 1.7, 0.9) });
      lichtkegel(g, [-5, -2, 2, 5].map((x) => v3(x, 9, -4)), ['#ff3a1a', '#b04dff'], upd, { laenge: 11, staerke: 0.1 });
      break;
    }
    case 'europa': {
      // Europatour: blaue Konzerthalle mit goldenem Sternenkranz über dem Ring, Flaggen und Lichtvorhang
      boden(24, '#c9d6ff', 'buehne', 0.35);
      hallenwand(g, 18, 14, 'trapez');
      const gold = leucht(3.4, 2.5, 0.7), K = rund({ raenge: [8, 8, 6], farbe: '#1c2947', stuhl: '#2a4db0', kante: gold, tore: [{ x: -1.15, farbe: [0.5, 1.2, 3.6] }, { x: 1.15, farbe: [3.4, 2.4, 0.6] }], saat: 9, r: 1.6 });
      for (const k of K.kanten) rangband(K, k, ['EUROPATOUR', '★', 'BERLIN', '★', 'PARIS', '★', 'WIEN', '★', 'ROM', '★', 'MADRID', '★'], '#ffd65a');
      // Zwölf Sterne im Kreis
      const kranz = new THREE.Group(), form = new THREE.Shape(); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.17 : 0.42; form[i ? 'lineTo' : 'moveTo'](Math.cos(w) * r, Math.sin(w) * r); }
      const sg = new THREE.ExtrudeGeometry(form, { depth: 0.08, bevelEnabled: false }).translate(0, 0, -0.04);
      for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, st = new THREE.Mesh(sg, gold); st.position.set(Math.sin(w) * 4.6, 0, Math.cos(w) * 4.6); st.rotation.y = w; kranz.add(st); }
      for (const r of [4.25, 4.95]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 80), mat('#c9a64a', { metalness: 0.8, roughness: 0.3 })); t.rotation.x = Math.PI / 2; t.position.y = 0.55; kranz.add(t); }
      kranz.position.y = 6.4; kranz.userData.ueberKopf = 5.9; g.add(kranz);
      upd.push((dt) => { kranz.rotation.y += dt * 0.06; });
      fahnen(g, 11.5, 10.6, 14, upd);
      lichtrig(g, { breite: 2 * a + 2.6, tiefe: 2 * a + 2, hoehe: 4.2, lampen: 6 });
      videowuerfel(g, bildschirmTextur(titel, unter, akzent), 9, 3);
      ledBanden(g, a, sponsoren, akzent, upd);
      ecktuerme(g, a + 0.32, [3.4, 2.5, 0.7], { hoch: 1.4, dunkel: '#1a2440' });
      lichtkegel(g, Array.from({ length: 8 }, (_, i) => { const w = (i + 0.5) / 8 * TAU; return v3(Math.sin(w) * 8, 11.5, Math.cos(w) * 8); }), ['#4a78ff', '#ffd65a'], upd, { laenge: 13, staerke: 0.07 });
      boxengasse(g, a, '#2a4db0', '#c9a227'); jurytisch(g, a, bildschirmTextur(titel, unter, akzent), [3.4, 2.5, 0.7]);
      for (const [x, z] of [[-a - 0.9, a + 1], [a + 0.9, a + 1]]) fernsehkamera(g, new V(x, 0, z));
      kran(g, new V(-a - 1.1, 0, a + 2.2), upd);
      break;
    }
    case 'wm': {
      // WM-Qualifikation: Hightech-Arena in Schwarz und Cyan – Sechseck-Lichtringe, Hologramm-Globus, Lichtlinien im Boden
      boden(28, '#b8d4e8', 'buehne', 0.3);
      hallenwand(g, 21, 17, 'trapez');
      const cyan = leucht(0.5, 2.8, 3.6), weiss = leucht(2.6, 3, 3.2), K = rund({ raenge: [9, 9, 8], farbe: '#121a26', kante: cyan, tore: [{ x: -1.15, farbe: ROT }, { x: 1.15, farbe: BLAU }], saat: 10, r: 1.8 });
      for (const k of K.kanten) rangband(K, k, ['WM-QUALIFIKATION', '///', 'NUR EINER FÄHRT HIN', '///', titel.toUpperCase(), '///'], '#3ce0ff');
      // Lichtlinien laufen vom Ring nach außen
      const S = sammler(g), glas = mat('#0c131c', { metalness: 0.8, roughness: 0.25 });
      for (const vz of [-1, 1]) for (const u of [-0.7, -0.35, 0, 0.35, 0.7]) { S.box(0.02, 0.004, 0.5, cyan, u * a, -0.046, vz * (a + 0.86)); S.box(0.5, 0.004, 0.02, cyan, vz * (a + 0.86), -0.046, u * a); }
      // Lichtsäulen an der Rückwand der Ränge
      for (let i = 0; i < 20; i++) { const w = (i + 0.5) / 20 * TAU; S.box(0.7, 15, 0.7, glas, Math.sin(w) * 19.5, 7.5, Math.cos(w) * 19.5, w); S.box(0.1, 13, 0.1, i % 2 ? cyan : weiss, Math.sin(w) * 19, 7.5, Math.cos(w) * 19, w); }
      S.fertig();
      // Drei Sechsecke über dem Ring, gegeneinander drehend
      [[3.2, 5.2, cyan], [4.6, 7, weiss], [6.2, 9, cyan]].forEach(([r, y, m], i) => {
        const h = new THREE.Group(), H = sammler(h), e = Array.from({ length: 6 }, (_, k) => v3(Math.sin(k / 6 * TAU) * r, 0, Math.cos(k / 6 * TAU) * r));
        e.forEach((p, k) => { const q = e[(k + 1) % 6]; H.stab(p.clone().setY(0.08), q.clone().setY(0.08), 0.2, glas); H.stab(p.clone().setY(-0.05), q.clone().setY(-0.05), 0.07, m); });
        H.fertig(); h.position.y = y; h.userData.ueberKopf = y - 0.2; g.add(h);
        upd.push((dt, z, ctx) => { h.rotation.y += dt * (i % 2 ? -0.1 : 0.12) * (1 + ctx.jubel); });
      });
      // Hologramm-Globus
      const globus = new THREE.Group(); globus.userData.ueberKopf = 6.2;
      globus.add(new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.8, 2.4), wireframe: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })));
      globus.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 14), new THREE.MeshBasicMaterial({ color: '#0a3a52', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })));
      globus.position.y = 7.8; globus.rotation.z = 0.4; g.add(globus);
      upd.push((dt) => { globus.rotation.y += dt * 0.3; });
      lichtrig(g, { breite: 2 * a + 2.6, tiefe: 2 * a + 2.2, hoehe: 4.3, lampen: 6, glas: leucht(2.4, 3.2, 3.6) });
      const tex = bildschirmTextur(titel, unter, akzent);
      for (const vz of [-1, 1]) bildschirm(g, tex, 5.2, 2.925, v3(vz * 8.4, 8.6, -9.2));
      ledBanden(g, a, sponsoren, akzent, upd);
      ecktuerme(g, a + 0.32, [0.5, 2.8, 3.6], { hoch: 1.7 });
      lichtkegel(g, Array.from({ length: 10 }, (_, i) => { const w = i / 10 * TAU; return v3(Math.sin(w) * 9, 13.5, Math.cos(w) * 9); }), ['#3ce0ff', '#ffffff'], upd, { laenge: 15, staerke: 0.07, tempo: 0.5 });
      jurytisch(g, a, tex, [0.5, 2.8, 3.6]); boxengasse(g, a, '#c8323c', '#1f8fb0');
      for (const [x, z] of [[-a - 0.9, a + 1], [a + 0.9, a + 1]]) fernsehkamera(g, new V(x, 0, z));
      kran(g, new V(-a - 1.1, 0, a + 2.2), upd); kran(g, new V(a + 1.1, 0, a + 2.2), upd);
      break;
    }
    case 'stadion': {
      // Weltfinale: offenes Stadion unter dem Nachthimmel – Schüssel, Dachring, Flutlichtmasten, Riesenleinwände, Feuerwerk
      const gold = s === 10;
      boden(150, '#07080a');
      const ton = gold ? [2.6, 1.3, 3.8] : [3.6, 2.5, 0.7];
      himmel(g, gold ? '#140a26' : '#050a1c', gold ? '#2a1640' : '#101a36');
      // Bühnenfläche um die Arena: dunkler Spiegelboden mit Lichtrand
      const buehnenForm = new THREE.Shape().absarc(0, 0, 9, 0, Math.PI * 2, false);
      buehnenForm.holes.push(new THREE.Path([new THREE.Vector2(-a, -a), new THREE.Vector2(-a, a), new THREE.Vector2(a, a), new THREE.Vector2(a, -a)]));
      const buehne = new THREE.Mesh(new THREE.ShapeGeometry(buehnenForm, 64), new THREE.MeshStandardMaterial({ color: '#101216', metalness: 0.6, roughness: 0.25 }));
      buehne.rotation.x = -Math.PI / 2; buehne.position.y = -0.045; g.add(buehne);
      const rand = new THREE.Mesh(new THREE.RingGeometry(8.9, 9.05, 96), leucht(...(gold ? [3.2, 1.6, 4] : [3.4, 2.6, 0.8])));
      rand.rotation.x = -Math.PI / 2; rand.position.y = -0.04; g.add(rand);
      // Strahlen im Bühnenboden, Podeste, Siegerpokal vor der Stirnseite; in der Ruhmeshalle eine Säulenreihe mit goldenen Bots
      const S = sammler(g), strahl = leucht(...ton), goldMat = mat('#f0b93a', { metalness: 0.95, roughness: 0.22 }), stein = mat(gold ? '#3a2f4c' : '#20242c', { metalness: 0.3, roughness: 0.5 });
      for (let i = 0; i < 24; i++) { const w = (i + 0.5) / 24 * TAU; S.box(0.05, 0.006, 2.4, strahl, Math.sin(w) * 7.4, -0.038, Math.cos(w) * 7.4, w); }
      const pokal = (x, y, z, k) => { S.zyl(0.34 * k, 0.4 * k, 0.16 * k, goldMat, x, y + 0.08 * k, z, 0, 0, 24); S.zyl(0.07 * k, 0.2 * k, 0.5 * k, goldMat, x, y + 0.4 * k, z, 0, 0, 20); S.zyl(0.46 * k, 0.14 * k, 0.7 * k, goldMat, x, y + 0.98 * k, z, 0, 0, 24); S.ring(0.46 * k, 0.03 * k, goldMat, x, y + 1.33 * k, z); for (const vz of [-1, 1]) S.ring(0.2 * k, 0.035 * k, goldMat, x + vz * 0.52 * k, y + 1.02 * k, z, 0); };
      const heldenBot = (x, y, z, vz) => { S.box(0.6, 0.2, 0.7, goldMat, x, y + 0.2, z, vz); S.box(0.5, 0.12, 0.3, goldMat, x + Math.sin(vz) * 0.4, y + 0.14, z + Math.cos(vz) * 0.4, vz, 0.4); for (const q of [-1, 1]) for (const e of [-0.22, 0.22]) S.zyl(0.13, 0.13, 0.1, goldMat, x + Math.cos(vz) * q * 0.36 + Math.sin(vz) * e, y + 0.13, z - Math.sin(vz) * q * 0.36 + Math.cos(vz) * e, 0, Math.PI / 2); S.zyl(0.2, 0.2, 0.05, goldMat, x, y + 0.42, z, 0, 0, 16); };
      const pz = -(a + 3.4);
      for (let i = 0; i < 3; i++) { S.zyl(1.5 - i * 0.32, 1.6 - i * 0.32, 0.2, stein, 0, 0.06 + i * 0.2, pz, 0, 0, 48); S.ring(1.5 - i * 0.32, 0.016, strahl, 0, 0.17 + i * 0.2, pz); }
      pokal(0, 0.56, pz, 1.15);
      if (gold) for (let i = 0; i < 12; i++) { const w = (i + 0.5) / 12 * TAU; if (Math.cos(w) > 0.8 || Math.cos(w) < -0.94) continue; const x = Math.sin(w) * 7.2, z = Math.cos(w) * 7.2; S.zyl(0.42, 0.46, 0.14, stein, x, 0.03, z, 0, 0, 20); S.zyl(0.26, 0.3, 1.5, stein, x, 0.8, z, 0, 0, 14); S.zyl(0.44, 0.32, 0.16, goldMat, x, 1.62, z, 0, 0, 20); S.ring(0.33, 0.02, strahl, x, 0.14, z); heldenBot(x, 1.68, z, w + Math.PI); }
      else for (const [vz, k] of [[-1, 0.3], [1, 0.3]]) for (let i = 0; i < 3; i++) { const x = vz * (2.2 + i * 1.1); S.box(0.16, 2.6 - i * 0.5, 0.16, stein, x, 1.3 - i * 0.25, pz + i * k); S.box(0.04, 2.4 - i * 0.5, 0.04, strahl, x, 1.3 - i * 0.25, pz + i * k + 0.09); }
      S.fertig(true);
      ecktuerme(g, a + 0.32, ton, { hoch: 1.7, dunkel: gold ? '#241c30' : '#16181d' });
      jurytisch(g, a, bildschirmTextur(titel, unter, akzent), ton); boxengasse(g, a);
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
      // Dachbinder: Stahlfächer vom Außenring zur Dachkante
      const D = sammler(g), dachY = (reihen + 1) * steig + 5;
      for (let i = 0; i < 36; i++) { const w = i / 36 * TAU, e = (r, y) => v3(Math.sin(w) * r, y, Math.cos(w) * r); D.stab(e(aussen + 6, dachY - 0.3), e(aussen - 4, dachY - 0.2), 0.35, heiz); D.stab(e(aussen + 6, dachY + 5), e(aussen - 3, dachY), 0.14, heiz); D.stab(e(aussen + 6, dachY - 1), e(aussen + 6, dachY + 5), 0.4, heiz); }
      D.fertig();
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
