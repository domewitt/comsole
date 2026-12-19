// Alle Texturen malt das Spiel selbst auf Canvas: keine Bilddateien, die Karte bleibt klein.
import * as THREE from 'three';

let anisotropie = 4;
export const setzeAnisotropie = (n) => { anisotropie = n; };

// Kleiner Zufall mit Startwert, damit jede Textur bei jedem Start gleich aussieht
export function zufallsquelle(start = 1) {
  let s = start >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

function leinwand(b, h = b) {
  const c = document.createElement('canvas');
  c.width = b; c.height = h;
  return [c, c.getContext('2d')];
}

function alsTextur(c, wiederholen = true, farbig = true) {
  const t = new THREE.CanvasTexture(c);
  if (farbig) t.colorSpace = THREE.SRGBColorSpace;
  if (wiederholen) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = anisotropie;
  t.needsUpdate = true;
  return t;
}

// Körniges Rauschen in einer Grundfarbe
function rauschen(g, b, h, farbe, staerke, zz, punkte = 9000, groesse = 2) {
  g.fillStyle = farbe; g.fillRect(0, 0, b, h);
  for (let i = 0; i < punkte; i++) {
    const hell = zz() < 0.5;
    g.fillStyle = hell ? `rgba(255,255,255,${zz() * staerke})` : `rgba(0,0,0,${zz() * staerke})`;
    const s = 1 + zz() * groesse;
    g.fillRect(zz() * b, zz() * h, s, s);
  }
}

// Flecken (Gras-Büschel, Ölflecken, Schneewehen)
function flecken(g, b, h, farben, anzahl, rmin, rmax, zz) {
  for (let i = 0; i < anzahl; i++) {
    const x = zz() * b, y = zz() * h, r = rmin + zz() * (rmax - rmin);
    const f = farben[Math.floor(zz() * farben.length)];
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, f); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    for (const dx of [-b, 0, b]) for (const dy of [-h, 0, h]) { g.save(); g.translate(dx, dy); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  }
}

// Fahrbahn: u läuft quer (0 = links, 1 = rechts), v längs. Eine Kachel = 8 Einheiten Strecke.
export function fahrbahn(art) {
  const [c, g] = leinwand(256, 256), zz = zufallsquelle(art.length * 77 + 3);
  if (art === 'asphalt' || art === 'nacht') {
    rauschen(g, 256, 256, art === 'nacht' ? '#2b2d33' : '#45474c', 0.18, zz, 14000, 1.5);
    flecken(g, 256, 256, ['rgba(20,20,24,0.35)', 'rgba(90,90,95,0.18)'], 14, 10, 40, zz);
    // Randlinien und gestrichelte Mitte
    g.fillStyle = art === 'nacht' ? '#e8e3d0' : '#e9e9e2';
    g.fillRect(8, 0, 5, 256); g.fillRect(243, 0, 5, 256);
    g.fillStyle = art === 'nacht' ? '#f2c94c' : '#f3f3ea';
    g.fillRect(125, 0, 6, 128);
  } else if (art === 'sand') {
    rauschen(g, 256, 256, '#c79a5b', 0.22, zz, 16000, 2);
    flecken(g, 256, 256, ['rgba(150,105,55,0.35)', 'rgba(235,205,150,0.3)'], 26, 8, 30, zz);
    // Reifenspuren
    g.strokeStyle = 'rgba(110,75,40,0.28)'; g.lineWidth = 9;
    for (const x of [70, 96, 160, 186]) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, 80, x - 8, 170, x, 256); g.stroke(); }
  } else if (art === 'erde') {
    rauschen(g, 256, 256, '#8a6844', 0.25, zz, 16000, 2.5);
    flecken(g, 256, 256, ['rgba(70,50,30,0.4)', 'rgba(170,140,100,0.25)'], 30, 6, 26, zz);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${150 + zz() * 60},${140 + zz() * 50},${120 + zz() * 40},0.8)`; g.fillRect(zz() * 256, zz() * 256, 2 + zz() * 3, 2 + zz() * 3); }
    g.strokeStyle = 'rgba(55,38,22,0.35)'; g.lineWidth = 10;
    for (const x of [74, 182]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  } else if (art === 'eis') {
    rauschen(g, 256, 256, '#cfe2ee', 0.12, zz, 9000, 2);
    flecken(g, 256, 256, ['rgba(150,190,220,0.45)', 'rgba(255,255,255,0.6)'], 30, 12, 46, zz);
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1;
    for (let i = 0; i < 30; i++) { g.beginPath(); const x = zz() * 256, y = zz() * 256; g.moveTo(x, y); g.lineTo(x + (zz() - 0.5) * 60, y + (zz() - 0.5) * 60); g.stroke(); }
    g.fillStyle = 'rgba(40,90,170,0.55)'; g.fillRect(8, 0, 5, 256); g.fillRect(243, 0, 5, 256);
  }
  return alsTextur(c);
}

// Boden neben der Strecke, eine Kachel = 24 Einheiten
export function boden(art) {
  const [c, g] = leinwand(512, 512), zz = zufallsquelle(art.length * 31 + 9);
  if (art === 'gras') {
    rauschen(g, 512, 512, '#4f8a35', 0.22, zz, 40000, 2);
    flecken(g, 512, 512, ['rgba(40,90,25,0.45)', 'rgba(140,180,70,0.35)', 'rgba(95,80,40,0.25)'], 60, 14, 60, zz);
    for (let i = 0; i < 2500; i++) { g.strokeStyle = `rgba(${30 + zz() * 60},${100 + zz() * 80},${20 + zz() * 30},0.8)`; const x = zz() * 512, y = zz() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (zz() - 0.5) * 3, y - 3 - zz() * 4); g.stroke(); }
  } else if (art === 'duene') {
    rauschen(g, 512, 512, '#ddb878', 0.16, zz, 30000, 2);
    g.strokeStyle = 'rgba(160,115,60,0.18)'; g.lineWidth = 4;
    for (let y = 0; y < 512; y += 18) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x / 40 + y) * 5); g.stroke(); }
    flecken(g, 512, 512, ['rgba(250,230,180,0.35)', 'rgba(170,120,70,0.25)'], 40, 20, 70, zz);
  } else if (art === 'kies') {
    rauschen(g, 512, 512, '#9b8466', 0.25, zz, 40000, 3);
    flecken(g, 512, 512, ['rgba(90,70,50,0.4)', 'rgba(190,175,150,0.3)'], 50, 14, 50, zz);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${140 + zz() * 90},${130 + zz() * 80},${110 + zz() * 70},0.9)`; g.beginPath(); g.arc(zz() * 512, zz() * 512, 1 + zz() * 2.5, 0, 7); g.fill(); }
  } else if (art === 'schnee') {
    rauschen(g, 512, 512, '#eef4fa', 0.08, zz, 20000, 2);
    flecken(g, 512, 512, ['rgba(180,205,230,0.45)', 'rgba(255,255,255,0.7)'], 60, 20, 80, zz);
  } else if (art === 'pflaster') {
    g.fillStyle = '#23252c'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) {
      const v = 38 + zz() * 16; g.fillStyle = `rgb(${v},${v + 2},${v + 8})`; g.fillRect(x + 2, y + 2, 28, 28);
    }
    flecken(g, 512, 512, ['rgba(0,0,0,0.4)', 'rgba(80,90,120,0.2)'], 30, 20, 70, zz);
  }
  return alsTextur(c);
}

// Randsteine (Kerbs): Streifen quer, eine Kachel = 4 Einheiten
export function kerbe(f1, f2) {
  const [c, g] = leinwand(64, 64);
  g.fillStyle = f1; g.fillRect(0, 0, 64, 32);
  g.fillStyle = f2; g.fillRect(0, 32, 64, 32);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, 4, 64);
  return alsTextur(c);
}

// Bande: Reifenstapel, Betonklötze, Schneewall, Leuchtbande. u längs (eine Kachel = 4 Einheiten), v hoch
export function bande(art) {
  const [c, g] = leinwand(256, 128), zz = zufallsquelle(5);
  if (art === 'reifen') {
    g.fillStyle = '#16171a'; g.fillRect(0, 0, 256, 128);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
      const x = i * 64 + (r % 2) * 32 + 32, y = 22 + r * 42;
      g.fillStyle = '#26272b'; g.beginPath(); g.ellipse(x, y, 30, 20, 0, 0, 7); g.fill();
      g.fillStyle = '#0c0c0e'; g.beginPath(); g.ellipse(x, y, 13, 8, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 3, 26, 15, 0, 3.6, 5.8); g.stroke();
    }
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 56, 256, 10); g.fillStyle = '#d43c2f'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 56, 32, 10);
  } else if (art === 'beton') {
    g.fillStyle = '#a9a7a1'; g.fillRect(0, 0, 256, 128);
    rauschen(g, 256, 128, '#a9a7a1', 0.15, zz, 5000, 2);
    for (let x = 0; x < 256; x += 64) { g.fillStyle = (x / 64) % 2 ? '#f0c419' : '#1c1c1c'; }
    for (let i = -2; i < 12; i++) { g.fillStyle = i % 2 ? '#f0c419' : '#1c1c1c'; g.beginPath(); g.moveTo(i * 28, 80); g.lineTo(i * 28 + 28, 80); g.lineTo(i * 28 + 8, 128); g.lineTo(i * 28 - 20, 128); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = 0; x < 256; x += 128) g.fillRect(x, 0, 3, 128);
  } else if (art === 'schnee') {
    rauschen(g, 256, 128, '#f4f8fc', 0.1, zz, 4000, 3);
    const grad = g.createLinearGradient(0, 0, 0, 128); grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(1, 'rgba(120,150,190,0.45)');
    g.fillStyle = grad; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#d23b3b'; for (let x = 0; x < 256; x += 64) g.fillRect(x + 28, 10, 8, 50);
  } else if (art === 'neon') {
    g.fillStyle = '#121320'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#ff3fa4'; g.fillRect(0, 18, 256, 12);
    g.fillStyle = '#2fe6ff'; g.fillRect(0, 92, 256, 8);
    g.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 128);
  } else if (art === 'holz') {
    rauschen(g, 256, 128, '#9a6a3a', 0.2, zz, 4000, 2);
    for (let y = 0; y < 128; y += 32) { g.fillStyle = 'rgba(40,20,5,0.55)'; g.fillRect(0, y, 256, 3); }
    g.strokeStyle = 'rgba(60,30,10,0.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); const y = zz() * 128; g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 160, y - 4, 256, y); g.stroke(); }
  }
  return alsTextur(c);
}

// Leuchtmuster (für die Nacht): dieselbe Bande, nur die hellen Streifen
export function bandeLeuchten() {
  const [c, g] = leinwand(256, 128);
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#ff3fa4'; g.fillRect(0, 18, 256, 12);
  g.fillStyle = '#2fe6ff'; g.fillRect(0, 92, 256, 8);
  return alsTextur(c);
}

export function schachbrett() {
  const [c, g] = leinwand(128, 32);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; g.fillRect(x * 8, y * 8, 8, 8); }
  return alsTextur(c, false);
}

export function turboPfeile() {
  const [c, g] = leinwand(128, 256);
  g.fillStyle = '#1a1030'; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 3; i++) {
    const y = 200 - i * 70;
    const grad = g.createLinearGradient(0, y, 0, y - 60); grad.addColorStop(0, '#ff8a00'); grad.addColorStop(1, '#ffe14a');
    g.fillStyle = grad;
    g.beginPath(); g.moveTo(14, y); g.lineTo(64, y - 50); g.lineTo(114, y); g.lineTo(90, y); g.lineTo(64, y - 24); g.lineTo(38, y); g.fill();
  }
  g.strokeStyle = '#ffe14a'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 250);
  return alsTextur(c, false);
}

export function kistenSeite() {
  const [c, g] = leinwand(128, 128);
  const grad = g.createLinearGradient(0, 0, 128, 128); grad.addColorStop(0, '#ffc21a'); grad.addColorStop(1, '#ff4d0a');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#fff6c8'; g.lineWidth = 8; g.strokeRect(6, 6, 116, 116);
  g.fillStyle = '#ffffff'; g.font = 'bold 92px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(120,40,0,0.7)'; g.shadowBlur = 6; g.fillText('?', 64, 70);
  return alsTextur(c, false);
}

// Weicher runder Schatten unter Autos und Dingen
export function schattenFleck() {
  const [c, g] = leinwand(64, 64);
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)'); grad.addColorStop(0.6, 'rgba(0,0,0,0.3)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return alsTextur(c, false, false);
}

// Rundes weiches Licht für Funken, Rauch, Explosionen
export function leuchtPunkt() {
  const [c, g] = leinwand(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,0.7)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return alsTextur(c, false, false);
}

export function rauchWolke() {
  const [c, g] = leinwand(64, 64), zz = zufallsquelle(17);
  for (let i = 0; i < 9; i++) {
    const x = 18 + zz() * 28, y = 18 + zz() * 28, r = 10 + zz() * 12;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.5)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  }
  return alsTextur(c, false, false);
}

// Reifenprofil fürs Rad (läuft einmal rundherum)
export function reifenProfil() {
  const [c, g] = leinwand(128, 32);
  g.fillStyle = '#1b1b1d'; g.fillRect(0, 0, 128, 32);
  g.fillStyle = '#2c2c30';
  for (let x = 0; x < 128; x += 8) { g.fillRect(x, 2, 5, 12); g.fillRect(x + 4, 18, 5, 12); }
  return alsTextur(c, true);
}

// Hauswand mit Fenstern; leuchten = Karte nur mit den hellen Fenstern (für die Nacht)
export function hausFassade(nacht, leuchten = false) {
  const [c, g] = leinwand(128, 256), zz = zufallsquelle(nacht ? 41 : 42);
  if (leuchten) { g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256); }
  else rauschen(g, 128, 256, nacht ? '#2a2d3a' : '#c9b9a3', 0.12, zz, 3000, 2);
  for (let y = 10; y < 250; y += 26) for (let x = 10; x < 120; x += 28) {
    const an = nacht ? zz() < 0.45 : false;
    if (leuchten) { if (an) { g.fillStyle = zz() < 0.5 ? '#ffd98a' : '#9fe8ff'; g.fillRect(x, y, 16, 16); } continue; }
    g.fillStyle = nacht ? (an ? '#ffd98a' : '#141621') : '#5d7690';
    g.fillRect(x, y, 16, 16);
    if (!nacht) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 2, y + 2, 5, 12); }
  }
  return alsTextur(c, true);
}

// Himmel als Verlauf (oben dunkler)
export function himmel(oben, unten) {
  const [c, g] = leinwand(4, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256); grad.addColorStop(0, oben); grad.addColorStop(1, unten);
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const t = alsTextur(c, false); return t;
}

// Startnummer und Zeichen auf der Motorhaube
export function startNummer(n, farbe) {
  const [c, g] = leinwand(64, 64);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill();
  g.strokeStyle = farbe; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#111'; g.font = 'bold 36px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 32, 34);
  return alsTextur(c, false);
}

// ---------- Ab hier: Texturen für die Gesamtansicht (mit Relief) ----------

// Reliefkarte (Normal Map) aus einer Höhenkarte: helle Stellen stehen hoch
export function relief(hoehe, staerke = 2) {
  const b = hoehe.width, h = hoehe.height;
  const quelle = hoehe.getContext('2d').getImageData(0, 0, b, h).data;
  const [c, g] = leinwand(b, h);
  const ziel = g.createImageData(b, h);
  const H = (x, y) => quelle[(((y + h) % h) * b + ((x + b) % b)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * staerke, dy = (H(x, y + 1) - H(x, y - 1)) * staerke;
    const l = Math.hypot(dx, dy, 1), k = (y * b + x) * 4;
    ziel.data[k] = (-dx / l * 0.5 + 0.5) * 255; ziel.data[k + 1] = (dy / l * 0.5 + 0.5) * 255; ziel.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; ziel.data[k + 3] = 255;
  }
  g.putImageData(ziel, 0, 0);
  return alsTextur(c, true, false);
}

export function hoehenRauschen(b, h, zz, koerner = 30000, groesse = 2.5, flecken2 = 0) {
  const [c, g] = leinwand(b, h);
  g.fillStyle = '#808080'; g.fillRect(0, 0, b, h);
  for (let i = 0; i < koerner; i++) { const v = Math.floor(zz() * 255); g.fillStyle = `rgba(${v},${v},${v},0.55)`; const s = 0.6 + zz() * groesse; g.fillRect(zz() * b, zz() * h, s, s); }
  if (flecken2) flecken(g, b, h, ['rgba(0,0,0,0.35)', 'rgba(255,255,255,0.3)'], flecken2, 8, 40, zz);
  return c;
}

// Fahrbahn mit Relief. u quer, v längs; eine Kachel = 8 Einheiten
export function fahrbahnSatz(art) {
  const b = 512, zz = zufallsquelle(art.length * 131 + 7);
  const [c, g] = leinwand(b, b);
  let hoehe;
  if (art === 'asphalt' || art === 'nacht') {
    rauschen(g, b, b, art === 'nacht' ? '#24262d' : '#4a4c52', 0.2, zz, 60000, 1.6);
    flecken(g, b, b, ['rgba(15,15,18,0.35)', 'rgba(110,110,115,0.15)'], 26, 14, 70, zz);
    // Flicken und Fugen
    g.strokeStyle = 'rgba(15,15,18,0.5)'; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { g.beginPath(); let x = zz() * b, y = zz() * b; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (zz() - 0.5) * 60; y += zz() * 50; g.lineTo(x, y); } g.stroke(); }
    // Fahrspur dunkler (abgefahren)
    for (const x of [150, 362]) { const gr = g.createLinearGradient(x - 50, 0, x + 50, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 50, 0, 100, b); }
    g.fillStyle = art === 'nacht' ? '#e8e2cc' : '#efefe8'; g.fillRect(14, 0, 9, b); g.fillRect(b - 23, 0, 9, b);
    g.fillStyle = art === 'nacht' ? '#f4c541' : '#f2f2ea'; g.fillRect(b / 2 - 5, 0, 10, b / 2);
    hoehe = hoehenRauschen(b, b, zz, 70000, 1.6, 20);
  } else if (art === 'sand') {
    rauschen(g, b, b, '#c99c5c', 0.24, zz, 70000, 2.2);
    flecken(g, b, b, ['rgba(150,105,55,0.35)', 'rgba(240,210,160,0.3)'], 50, 10, 50, zz);
    g.strokeStyle = 'rgba(105,70,38,0.3)'; g.lineWidth = 16;
    for (const x of [150, 200, 312, 362]) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, 160, x - 14, 340, x, b); g.stroke(); }
    hoehe = hoehenRauschen(b, b, zz, 50000, 3, 40);
    const hg = hoehe.getContext('2d'); hg.strokeStyle = 'rgba(0,0,0,0.5)'; hg.lineWidth = 14;
    for (const x of [150, 200, 312, 362]) { hg.beginPath(); hg.moveTo(x, 0); hg.bezierCurveTo(x + 14, 160, x - 14, 340, x, b); hg.stroke(); }
  } else if (art === 'erde') {
    rauschen(g, b, b, '#86663f', 0.26, zz, 70000, 2.6);
    flecken(g, b, b, ['rgba(60,42,25,0.45)', 'rgba(170,140,100,0.25)'], 60, 8, 40, zz);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgb(${130 + zz() * 80},${120 + zz() * 70},${100 + zz() * 60})`; g.beginPath(); g.arc(zz() * b, zz() * b, 1 + zz() * 3, 0, 7); g.fill(); }
    // Profilspuren von Baggerketten
    for (const x of [120, 392]) for (let y = 0; y < b; y += 14) { g.fillStyle = 'rgba(50,34,20,0.4)'; g.fillRect(x - 28, y, 56, 6); }
    hoehe = hoehenRauschen(b, b, zz, 60000, 3.5, 40);
    const hg = hoehe.getContext('2d'); for (const x of [120, 392]) for (let y = 0; y < b; y += 14) { hg.fillStyle = 'rgba(0,0,0,0.6)'; hg.fillRect(x - 28, y, 56, 6); }
  } else if (art === 'eis') {
    const gr = g.createLinearGradient(0, 0, b, b); gr.addColorStop(0, '#8fb9dc'); gr.addColorStop(1, '#a9cbe6');
    g.fillStyle = gr; g.fillRect(0, 0, b, b);
    flecken(g, b, b, ['rgba(120,170,210,0.4)', 'rgba(255,255,255,0.7)'], 60, 20, 80, zz);
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.2;
    for (let i = 0; i < 80; i++) { g.beginPath(); let x = zz() * b, y = zz() * b; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (zz() - 0.5) * 50; y += (zz() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
    // Kufen- und Reifenspuren
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 6;
    for (const x of [160, 352]) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20, 170, x - 20, 340, x, b); g.stroke(); }
    g.fillStyle = 'rgba(30,80,170,0.6)'; g.fillRect(14, 0, 8, b); g.fillRect(b - 22, 0, 8, b);
    hoehe = hoehenRauschen(b, b, zz, 8000, 2, 10);
  }
  return { map: alsTextur(c), normalMap: relief(hoehe, art === 'eis' ? 1 : 3) };
}

// Boden um die Strecke, eine Kachel = 16 Einheiten
export function bodenSatz(art) {
  const b = 512, zz = zufallsquelle(art.length * 57 + 3);
  const [c, g] = leinwand(b, b);
  let hoehe;
  if (art === 'gras') {
    rauschen(g, b, b, '#4d8a34', 0.2, zz, 50000, 2);
    flecken(g, b, b, ['rgba(35,85,20,0.4)', 'rgba(150,190,80,0.3)'], 50, 14, 60, zz);
    for (let i = 0; i < 9000; i++) { g.strokeStyle = `rgba(${30 + zz() * 70},${100 + zz() * 90},${20 + zz() * 30},0.85)`; const x = zz() * b, y = zz() * b; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (zz() - 0.5) * 3, y - 2 - zz() * 5); g.stroke(); }
    hoehe = hoehenRauschen(b, b, zz, 60000, 2, 20);
  } else if (art === 'duene') {
    rauschen(g, b, b, '#e0bb7b', 0.15, zz, 40000, 2);
    flecken(g, b, b, ['rgba(250,230,180,0.35)', 'rgba(170,120,70,0.25)'], 50, 20, 70, zz);
    hoehe = leinwand(b, b)[0]; const hg = hoehe.getContext('2d'); hg.fillStyle = '#808080'; hg.fillRect(0, 0, b, b);
    for (let y = -10; y < b + 10; y += 10) { hg.strokeStyle = `rgba(255,255,255,0.5)`; hg.lineWidth = 3; hg.beginPath(); for (let x = 0; x <= b; x += 8) hg.lineTo(x, y + Math.sin((x / b) * Math.PI * 4 + y * 0.3) * 4); hg.stroke(); }
    g.strokeStyle = 'rgba(150,105,55,0.16)'; g.lineWidth = 3;
    for (let y = -10; y < b + 10; y += 10) { g.beginPath(); for (let x = 0; x <= b; x += 8) g.lineTo(x, y + 2 + Math.sin((x / b) * Math.PI * 4 + y * 0.3) * 4); g.stroke(); }
  } else if (art === 'kies') {
    rauschen(g, b, b, '#9a8366', 0.22, zz, 50000, 3);
    flecken(g, b, b, ['rgba(90,70,50,0.4)', 'rgba(200,185,160,0.3)'], 60, 14, 60, zz);
    hoehe = leinwand(b, b)[0]; const hg = hoehe.getContext('2d'); hg.fillStyle = '#404040'; hg.fillRect(0, 0, b, b);
    for (let i = 0; i < 6000; i++) {
      const x = zz() * b, y = zz() * b, r = 1.5 + zz() * 3.5, v = 130 + zz() * 100;
      g.fillStyle = `rgb(${v},${v * 0.92},${v * 0.8})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      const gr = hg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#404040'); hg.fillStyle = gr; hg.beginPath(); hg.arc(x, y, r, 0, 7); hg.fill();
    }
  } else if (art === 'schnee') {
    rauschen(g, b, b, '#eef4fa', 0.06, zz, 20000, 2);
    flecken(g, b, b, ['rgba(170,200,230,0.45)', 'rgba(255,255,255,0.8)'], 70, 20, 90, zz);
    hoehe = hoehenRauschen(b, b, zz, 4000, 3, 80);
  } else if (art === 'pflaster') {
    g.fillStyle = '#2b2e37'; g.fillRect(0, 0, b, b);
    hoehe = leinwand(b, b)[0]; const hg = hoehe.getContext('2d'); hg.fillStyle = '#000'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < b; y += 64) for (let x = 0; x < b; x += 64) {
      const v = 42 + zz() * 14; g.fillStyle = `rgb(${v},${v + 2},${v + 9})`; g.fillRect(x + 2, y + 2, 60, 60);
      hg.fillStyle = '#9a9a9a'; hg.fillRect(x + 3, y + 3, 58, 58);
    }
    rauschen(g, b, b, 'rgba(0,0,0,0)', 0.12, zz, 30000, 2);
    flecken(g, b, b, ['rgba(0,0,0,0.4)', 'rgba(90,100,140,0.2)'], 30, 20, 70, zz);
  }
  return { map: alsTextur(c), normalMap: relief(hoehe, 2) };
}

// Gemähte Streifen im Rasen (große Fläche, wird nicht gekachelt)
export function maehStreifen(n = 14) {
  const [c, g] = leinwand(512, 512);
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.05)'; g.fillRect((i * 512) / n, 0, 512 / n + 1, 512); }
  const t = alsTextur(c, false); return t;
}

// Werbebanden mit ausgedachten Marken
const MARKEN = [['FUNKWERK', '#ff5a1a', '#fff'], ['AKKU+', '#1fa34a', '#fff'], ['SERVO·TEC', '#2a6cf4', '#fff'], ['ANTENNA', '#ffd23f', '#1a1a1a'], ['KURVENKÖNIG', '#c0392b', '#fff'], ['VOLTAX', '#7d3c98', '#fff'], ['STOLLI', '#111', '#ffd23f']];
export function werbung(n) {
  const [c, g] = leinwand(512, 64);
  const [name, grund, schrift] = MARKEN[n % MARKEN.length];
  g.fillStyle = grund; g.fillRect(0, 0, 512, 64);
  g.fillStyle = schrift; g.font = 'italic 900 46px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(name, 256, 34);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 0, 512, 6);
  return alsTextur(c, false);
}

// Fahrbahnmarkierungen auf dem Parkdeck
export function parkdeck() {
  const [c, g] = leinwand(512, 512);
  g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(240,240,230,0.75)'; g.lineWidth = 5;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 200); g.moveTo(x, 312); g.lineTo(x, 472); g.stroke(); }
  return alsTextur(c, true);
}

// Laub- und Blütentupfen für Baumkronen
export function blattwerk(farbe) {
  const [c, g] = leinwand(128, 128), zz = zufallsquelle(farbe.length * 3);
  g.fillStyle = farbe; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 500; i++) { g.fillStyle = zz() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.22)'; g.beginPath(); g.arc(zz() * 128, zz() * 128, 2 + zz() * 5, 0, 7); g.fill(); }
  return alsTextur(c, true);
}
