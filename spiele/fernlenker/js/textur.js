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
  if (NEU_FAHRBAHN[art]) return NEU_FAHRBAHN[art]();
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
  if (NEU_BODEN[art]) return NEU_BODEN[art]();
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

// ---------- Haus: Bastel-Oberflächen (Fernlenker 2.0) ----------
// Alles sieht aus wie gebastelt: Bretter, Malerkrepp auf Pappe, Backpapier, Spielteppich, Fliesen.
const NEU_FAHRBAHN = {
  // Garten: Holzbretter quer, Nägel, Kreidelinie
  bretter() {
    const b = 512, zz = zufallsquelle(911), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    hg.fillStyle = '#9a9a9a'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < b; y += 64) {
      const ton = 0.07 + zz() * 0.03, l = 0.5 + zz() * 0.12;
      g.fillStyle = `hsl(${ton * 360},45%,${l * 100}%)`; g.fillRect(0, y, b, 64);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(70,40,15,${0.08 + zz() * 0.12})`; g.lineWidth = 1 + zz() * 2; g.beginPath(); const yy = y + 4 + zz() * 56; g.moveTo(0, yy); g.bezierCurveTo(b * 0.3, yy + (zz() - 0.5) * 8, b * 0.7, yy + (zz() - 0.5) * 8, b, yy); g.stroke(); }
      if (zz() < 0.5) { const x = zz() * b; g.fillStyle = 'rgba(70,40,15,0.45)'; g.beginPath(); g.ellipse(x, y + 32, 10, 5, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(30,15,5,0.7)'; g.fillRect(0, y, b, 3); hg.fillStyle = '#000'; hg.fillRect(0, y, b, 4);
      for (const x of [26, b - 26]) for (const dy of [18, 46]) { g.fillStyle = '#4a4a4f'; g.beginPath(); g.arc(x, y + dy, 3.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x - 1.5, y + dy - 2, 1.5, 1.5); }
    }
    g.fillStyle = 'rgba(250,250,240,0.85)';
    for (let y = 0; y < b; y += 4) { g.fillRect(48 + (zz() - 0.5) * 3, y, 8, 4); g.fillRect(b - 56 + (zz() - 0.5) * 3, y, 8, 4); }
    for (let y = 20; y < b; y += 128) for (let k = 0; k < 60; k++) g.fillRect(b / 2 - 4 + (zz() - 0.5) * 3, y + k, 8, 1);
    return { map: alsTextur(c), normalMap: relief(hc, 3) };
  },
  // Wohnzimmer: Wellpappe, Ränder aus Malerkrepp, Mittellinie mit Filzstift
  krepp() {
    const b = 512, zz = zufallsquelle(912), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    rauschen(g, b, b, '#b48d5d', 0.12, zz, 30000, 2);
    hg.fillStyle = '#808080'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < b; y += 16) { g.fillStyle = 'rgba(90,60,30,0.12)'; g.fillRect(0, y, b, 6); hg.fillStyle = 'rgba(0,0,0,0.35)'; hg.fillRect(0, y, b, 7); }
    flecken(g, b, b, ['rgba(120,80,40,0.25)', 'rgba(230,200,150,0.2)'], 20, 20, 70, zz);
    for (const x0 of [10, b - 70]) {
      g.fillStyle = 'rgba(236,220,170,0.96)'; g.fillRect(x0, 0, 60, b);
      for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(160,140,90,${zz() * 0.18})`; g.fillRect(x0 + zz() * 60, zz() * b, 2, 6); }
      g.fillStyle = 'rgba(120,100,60,0.35)'; for (let y = 0; y < b; y += 3) { g.fillRect(x0 - 1 + Math.sin(y * 0.7) * 1.2, y, 2, 3); g.fillRect(x0 + 59 + Math.sin(y * 0.9) * 1.2, y, 2, 3); }
      hg.fillStyle = '#a8a8a8'; hg.fillRect(x0, 0, 60, b);
    }
    g.strokeStyle = 'rgba(25,25,40,0.85)'; g.lineWidth = 7; g.lineCap = 'round';
    for (let y = 30; y < b; y += 128) { g.beginPath(); g.moveTo(b / 2 + (zz() - 0.5) * 4, y); g.lineTo(b / 2 + (zz() - 0.5) * 4, y + 62); g.stroke(); }
    return { map: alsTextur(c), normalMap: relief(hc, 2) };
  },
  // Küche: Backpapier mit Knicken, Ränder aus gepunktetem Klebeband
  backpapier() {
    const b = 512, zz = zufallsquelle(913), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    rauschen(g, b, b, '#efe4cc', 0.06, zz, 20000, 2);
    hg.fillStyle = '#808080'; hg.fillRect(0, 0, b, b);
    for (let k = 0; k < 14; k++) { const x = zz() * b, y = zz() * b, w = zz() * 3; const dx = Math.cos(w) * 300, dy = Math.sin(w) * 300; g.strokeStyle = 'rgba(160,130,90,0.22)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke(); hg.strokeStyle = zz() < 0.5 ? '#fff' : '#000'; hg.globalAlpha = 0.4; hg.lineWidth = 3; hg.beginPath(); hg.moveTo(x - dx, y - dy); hg.lineTo(x + dx, y + dy); hg.stroke(); hg.globalAlpha = 1; }
    flecken(g, b, b, ['rgba(200,160,100,0.2)', 'rgba(255,255,255,0.4)'], 30, 20, 80, zz);
    for (const x0 of [8, b - 58]) {
      g.fillStyle = '#e8453c'; g.fillRect(x0, 0, 50, b);
      g.fillStyle = '#fff'; for (let y = 6; y < b; y += 22) for (const dx of [12, 37]) { g.beginPath(); g.arc(x0 + dx, y + (dx > 20 ? 11 : 0), 5, 0, 7); g.fill(); }
      hg.fillStyle = '#a0a0a0'; hg.fillRect(x0, 0, 50, b);
    }
    g.fillStyle = 'rgba(200,60,50,0.75)';
    for (let y = 40; y < b; y += 128) { g.beginPath(); g.moveTo(b / 2 - 22, y + 30); g.lineTo(b / 2, y); g.lineTo(b / 2 + 22, y + 30); g.lineTo(b / 2 + 10, y + 30); g.lineTo(b / 2, y + 16); g.lineTo(b / 2 - 10, y + 30); g.fill(); }
    return { map: alsTextur(c), normalMap: relief(hc, 2) };
  },
  // Spielzimmer: die gedruckte Straße vom Spielteppich (Stoff)
  spielstrasse() {
    const b = 512, zz = zufallsquelle(914), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    g.fillStyle = '#5a5f6e'; g.fillRect(0, 0, b, b);
    hg.fillStyle = '#808080'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < b; y += 3) for (let x = (y / 3) % 2 ? 0 : 1.5; x < b; x += 3) { const v = zz() * 0.12; g.fillStyle = `rgba(255,255,255,${v})`; g.fillRect(x, y, 1.5, 1.5); hg.fillStyle = v > 0.06 ? '#9a9a9a' : '#6a6a6a'; hg.fillRect(x, y, 1.5, 1.5); }
    g.fillStyle = '#ffd23f'; g.fillRect(20, 0, 14, b); g.fillRect(b - 34, 0, 14, b);
    g.fillStyle = '#ffffff'; for (let y = 16; y < b; y += 128) g.fillRect(b / 2 - 8, y, 16, 70);
    g.fillStyle = '#3a9a3a'; g.fillRect(0, 0, 14, b); g.fillRect(b - 14, 0, 14, b);
    return { map: alsTextur(c), normalMap: relief(hc, 1.5) };
  },
  // Bad: kleine Mosaikfliesen, nass und glänzend
  mosaik() {
    const b = 512, zz = zufallsquelle(915), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    g.fillStyle = '#c9d3d6'; g.fillRect(0, 0, b, b); hg.fillStyle = '#000'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < b; y += 32) for (let x = 0; x < b; x += 32) {
      const rand = x < 64 || x >= b - 64, l = 88 + zz() * 8;
      g.fillStyle = rand ? `hsl(205,60%,${30 + zz() * 8}%)` : `hsl(195,${22 + zz() * 15}%,${l - 22}%)`; g.fillRect(x + 2, y + 2, 28, 28);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 4, y + 4, 10, 3);
      hg.fillStyle = '#b0b0b0'; hg.fillRect(x + 3, y + 3, 26, 26);
    }
    flecken(g, b, b, ['rgba(255,255,255,0.35)', 'rgba(120,170,190,0.2)'], 25, 20, 60, zz);
    return { map: alsTextur(c), normalMap: relief(hc, 2) };
  },
};
const NEU_BODEN = {
  // Kühlschrank: weiße Kunststoffwanne mit Rillen
  kuehlfach() {
    const b = 512, zz = zufallsquelle(925), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    g.fillStyle = '#eef4f8'; g.fillRect(0, 0, b, b); hg.fillStyle = '#808080'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < b; y += 32) { g.fillStyle = 'rgba(160,190,210,0.25)'; g.fillRect(0, y, b, 6); hg.fillStyle = '#404040'; hg.fillRect(0, y, b, 6); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${zz() * 0.5})`; g.beginPath(); g.arc(zz() * b, zz() * b, 2 + zz() * 6, 0, 7); g.fill(); }
    return { map: alsTextur(c), normalMap: relief(hc, 1.5) };
  },
  // Teich: dunkles Wasser mit Algenflecken (die Bretter liegen darauf)
  teichboden() {
    const b = 512, zz = zufallsquelle(926), [c, g] = leinwand(b, b);
    rauschen(g, b, b, '#285f74', 0.12, zz, 30000, 2);
    flecken(g, b, b, ['rgba(60,120,60,0.35)', 'rgba(120,190,210,0.25)'], 30, 20, 90, zz);
    return { map: alsTextur(c), normalMap: relief(hoehenRauschen(b, b, zz, 900, 8, 60), 3) };
  },
  // Wohnzimmer: Wollteppich mit Rauten
  teppich() {
    const b = 512, zz = zufallsquelle(921), [c, g] = leinwand(b, b);
    rauschen(g, b, b, '#9b3a2e', 0.16, zz, 70000, 1.5);
    g.strokeStyle = 'rgba(240,200,120,0.5)'; g.lineWidth = 10;
    for (let k = -2; k < 6; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 256, 256); g.lineTo(k * 128, 512); g.stroke(); }
    g.fillStyle = 'rgba(30,40,80,0.45)'; for (let y = 64; y < b; y += 128) for (let x = 0; x < b; x += 128) { g.beginPath(); g.moveTo(x + 64, y - 30); g.lineTo(x + 94, y); g.lineTo(x + 64, y + 30); g.lineTo(x + 34, y); g.fill(); }
    rauschen(g, b, b, 'rgba(0,0,0,0)', 0.12, zz, 40000, 1.5);
    return { map: alsTextur(c), normalMap: relief(hoehenRauschen(b, b, zz, 90000, 1.4, 0), 2) };
  },
  // Küche: helle und rote Fliesen im Schachbrett
  fliesen() { // Küche: große Steinzeugfliesen, ruhig, sandfarben mit feinen Fugen
    const b = 512, zz = zufallsquelle(922), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    g.fillStyle = '#9a8f80'; g.fillRect(0, 0, b, b); hg.fillStyle = '#000'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      g.fillStyle = `hsl(34,${18 + zz() * 6}%,${72 + zz() * 5}%)`; g.fillRect(x * 256 + 3, y * 256 + 3, 250, 250);
      hg.fillStyle = '#b4b4b4'; hg.fillRect(x * 256 + 4, y * 256 + 4, 248, 248);
    }
    flecken(g, b, b, ['rgba(255,255,255,0.15)', 'rgba(120,90,60,0.08)'], 24, 30, 110, zz);
    return { map: alsTextur(c), normalMap: relief(hc, 2) };
  },
  // Spielzimmer: bunte Puzzlematten aus Schaumstoff
  puzzle() {
    const b = 512, zz = zufallsquelle(923), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    const farben = ['#e7a7a0', '#9fc3e6', '#f2dc94', '#a9d6a6', '#c9b2e2', '#f4c09a'];
    hg.fillStyle = '#000'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      g.fillStyle = farben[(x + y * 2 + (y ? 2 : 0)) % farben.length]; g.fillRect(x * 256, y * 256, 256, 256);
      hg.fillStyle = '#909090'; hg.fillRect(x * 256 + 3, y * 256 + 3, 250, 250);
    }
    // Puzzle-Zacken an den Rändern
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.35)';
    for (let k = 0; k <= 2; k++) for (let j = 0; j < 8; j++) {
      const t = j * 64 + 32, a = k * 256;
      g.beginPath(); g.moveTo(a, t - 14); g.lineTo(a + (j % 2 ? 12 : -12), t - 14); g.lineTo(a + (j % 2 ? 12 : -12), t + 14); g.lineTo(a, t + 14); g.stroke();
      g.beginPath(); g.moveTo(t - 14, a); g.lineTo(t - 14, a + (j % 2 ? -12 : 12)); g.lineTo(t + 14, a + (j % 2 ? -12 : 12)); g.lineTo(t + 14, a); g.stroke();
    }
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${zz() < 0.5 ? '255,255,255' : '0,0,0'},${zz() * 0.08})`; g.fillRect(zz() * b, zz() * b, 2, 2); }
    return { map: alsTextur(c), normalMap: relief(hc, 2) };
  },
  // Bad: große helle Fliesen
  badfliesen() {
    const b = 512, zz = zufallsquelle(924), [c, g] = leinwand(b, b), [hc, hg] = leinwand(b, b);
    g.fillStyle = '#a7b9be'; g.fillRect(0, 0, b, b); hg.fillStyle = '#000'; hg.fillRect(0, 0, b, b);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.fillStyle = `hsl(182,${30 + zz() * 8}%,${52 + zz() * 5}%)`; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
      const gr = g.createLinearGradient(x * 128, y * 128, x * 128 + 128, y * 128 + 128); gr.addColorStop(0, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
      hg.fillStyle = '#b8b8b8'; hg.fillRect(x * 128 + 4, y * 128 + 4, 120, 120);
    }
    return { map: alsTextur(c), normalMap: relief(hc, 2) };
  },
};
// Seitenwände erhöhter Stücke: woraus die Rampe gebaut ist. u längs (4 Einheiten), v hoch
export function sockel(art) {
  const [c, g] = leinwand(256, 256), zz = zufallsquelle(art.length * 31 + 9);
  if (art === 'holz') { rauschen(g, 256, 256, '#a87a48', 0.15, zz, 8000, 2); for (let k = 0; k < 30; k++) { g.strokeStyle = 'rgba(80,45,15,0.25)'; g.lineWidth = 1 + zz() * 2; g.beginPath(); const y = zz() * 256; g.moveTo(0, y); g.bezierCurveTo(90, y + 8, 160, y - 8, 256, y); g.stroke(); } for (let y = 0; y < 256; y += 64) { g.fillStyle = 'rgba(40,20,5,0.6)'; g.fillRect(0, y, 256, 3); } }
  else if (art === 'buecher') { let x = 0; while (x < 256) { const w = 14 + zz() * 22; g.fillStyle = `hsl(${zz() * 360},${35 + zz() * 30}%,${30 + zz() * 25}%)`; g.fillRect(x, 0, w - 1, 256); g.fillStyle = 'rgba(255,230,150,0.7)'; g.fillRect(x + 3, 40 + zz() * 30, w - 7, 4); g.fillRect(x + 3, 180 + zz() * 20, w - 7, 4); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w - 3, 0, 2, 256); x += w; } }
  else if (art === 'stein') { g.fillStyle = '#6a6258'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 42) for (let x = (y / 42) % 2 ? -30 : 0; x < 256; x += 64) { g.fillStyle = `hsl(30,${8 + zz() * 10}%,${48 + zz() * 18}%)`; g.beginPath(); g.ellipse(x + 32, y + 21, 29, 18, (zz() - 0.5) * 0.3, 0, 7); g.fill(); } }
  else if (art === 'sofa') { rauschen(g, 256, 256, '#3f6f8f', 0.14, zz, 20000, 1.5); g.strokeStyle = 'rgba(20,40,60,0.6)'; g.setLineDash([6, 5]); g.lineWidth = 3; for (const y of [40, 216]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } for (const x of [0, 128]) { g.beginPath(); g.moveTo(x + 2, 0); g.lineTo(x + 2, 256); g.stroke(); } }
  else if (art === 'schrank') { g.fillStyle = '#f2efe8'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 0, 3, 256); g.fillRect(126, 0, 3, 256); g.fillStyle = '#8a8f99'; g.fillRect(100, 110, 6, 40); g.fillRect(150, 110, 6, 40); g.fillStyle = '#7a5530'; g.fillRect(0, 0, 256, 24); }
  else if (art === 'bauklotz') { const f = ['#e8453c', '#3a8ce0', '#ffd23f', '#3aaa4a']; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = f[(x + y * 3) % 4]; g.fillRect(x * 128 + 2, y * 128 + 2, 124, 124); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x * 128 + 6, y * 128 + 6, 116, 8); } }
  else { g.fillStyle = '#9fb4b8'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.fillStyle = `hsl(185,25%,${82 + zz() * 6}%)`; g.fillRect(x + 2, y + 2, 60, 60); } }
  return alsTextur(c);
}
// Wand eines Zimmers: Tapete mit Streifen oder Muster, unten Fußleiste. u quer (eine Kachel = 16 Einheiten)
export function tapete(grund, muster, leiste = '#f4f1ea') {
  const [c, g] = leinwand(256, 256), zz = zufallsquelle(grund.length * 5 + muster.length);
  g.fillStyle = grund; g.fillRect(0, 0, 256, 256);
  g.fillStyle = muster; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 230);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${zz() * 0.05})`; g.fillRect(zz() * 256, zz() * 256, 2, 2); }
  g.fillStyle = leiste; g.fillRect(0, 230, 256, 26); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 230, 256, 3);
  return alsTextur(c);
}
// Pappkarton mit Fragezeichen in Filzstift, oben ein Streifen Paketband
export function kartonKiste() {
  const [c, g] = leinwand(128, 128), zz = zufallsquelle(77);
  rauschen(g, 128, 128, '#c9965a', 0.12, zz, 3000, 1.5);
  g.fillStyle = 'rgba(230,200,140,0.75)'; g.fillRect(0, 52, 128, 24);
  g.strokeStyle = '#2a1a3a'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(44, 40); g.bezierCurveTo(44, 16, 86, 14, 86, 38); g.bezierCurveTo(86, 54, 64, 54, 64, 72); g.stroke();
  g.beginPath(); g.arc(64, 96, 5, 0, 7); g.fillStyle = '#2a1a3a'; g.fill();
  g.strokeStyle = 'rgba(80,50,20,0.5)'; g.lineWidth = 3; g.strokeRect(3, 3, 122, 122);
  return alsTextur(c, false);
}
export function stoffTupfen(grund, punkt) {
  const [c, g] = leinwand(128, 128), zz = zufallsquelle(grund.length * 13);
  rauschen(g, 128, 128, grund, 0.1, zz, 6000, 1.5);
  g.fillStyle = punkt; for (let y = 8; y < 128; y += 24) for (let x = (y / 24) % 2 ? 20 : 8; x < 128; x += 24) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  return alsTextur(c);
}
// Pappschild mit Filzstift-Schrift (Starttor)
export function pappSchild(text) {
  const [c, g] = leinwand(512, 64), zz = zufallsquelle(text.length);
  rauschen(g, 512, 64, '#c9965a', 0.1, zz, 4000, 1.5);
  g.fillStyle = 'rgba(240,225,180,0.9)'; g.fillRect(0, 0, 40, 64); g.fillRect(472, 0, 40, 64);
  g.font = 'bold 44px "Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#1a1a2a'; g.fillText(text, 256, 35);
  return alsTextur(c, false);
}

// Randsteine aus Gegenständen. u quer (Breite des Randsteins), v längs (eine Kachel = 3 Einheiten)
export function kerbeArt(art) {
  const [c, g] = leinwand(128, 128), zz = zufallsquelle(art.length * 17);
  if (art === 'ziegel') { // Ziegelsteine mit Fugen
    g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 128; x += 64) { g.fillStyle = `hsl(10,${45 + zz() * 15}%,${36 + zz() * 10}%)`; g.fillRect(x + 3, y + 3, 58, 26); }
  } else if (art === 'lineal') { // gelbes Holzlineal mit Zentimeter-Strichen
    g.fillStyle = '#f2c94a'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#1a1a1a'; for (let y = 0; y < 128; y += 4.27) { const lang = Math.round(y / 4.27) % 10 === 0 ? 70 : Math.round(y / 4.27) % 5 === 0 ? 50 : 30; g.fillRect(128 - lang, y, lang, 1.6); }
    g.font = 'bold 18px sans-serif'; g.save(); g.translate(30, 0); g.rotate(Math.PI / 2); for (let k = 0; k < 3; k++) g.fillText(String(k + 1), k * 42.7 + 4, 0); g.restore();
    g.fillStyle = 'rgba(120,80,20,0.25)'; g.fillRect(0, 0, 6, 128);
  } else if (art === 'karo') { // rot-weiß kariertes Geschirrtuch
    for (let y = 0; y < 128; y += 16) for (let x = 0; x < 128; x += 16) { g.fillStyle = ((x + y) / 16) % 2 ? '#ffffff' : '#d8382c'; g.fillRect(x, y, 16, 16); }
    g.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 0; y < 128; y += 16) g.fillRect(0, y + 6, 128, 4);
  } else if (art === 'noppen') { // Bausteinplatte: Noppen in wechselnden Farben
    const f = ['#e8453c', '#ffd23f', '#3a8ce0', '#3aaa4a'];
    for (let y = 0; y < 4; y++) { g.fillStyle = f[y % 4]; g.fillRect(0, y * 32, 128, 32); for (let x = 0; x < 4; x++) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x * 32 + 17, y * 32 + 18, 10, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(x * 32 + 15, y * 32 + 15, 9, 0, 7); g.fill(); g.fillStyle = f[y % 4]; g.beginPath(); g.arc(x * 32 + 16, y * 32 + 16, 8, 0, 7); g.fill(); } }
  } else { // Zahnpasta: weiß mit roten und blauen Streifen
    g.fillStyle = '#f8fbfc'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 64) { g.fillStyle = '#e8453c'; g.fillRect(0, y + 8, 128, 14); g.fillStyle = '#2d7fd0'; g.fillRect(0, y + 36, 128, 14); }
  }
  return alsTextur(c);
}
// Oberfläche von Rampen und Brücken: Brett, Buchdeckel, Schneidebrett, Bausteinplatte, Seife. u quer, v längs (4 Einheiten)
export function rampe(art) {
  const [c, g] = leinwand(256, 256), zz = zufallsquelle(art.length * 29);
  if (art === 'brett') {
    rauschen(g, 256, 256, '#c8935a', 0.12, zz, 9000, 2);
    for (let k = 0; k < 26; k++) { g.strokeStyle = 'rgba(90,50,20,0.25)'; g.lineWidth = 1 + zz() * 2; g.beginPath(); const x = zz() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 90, x - 8, 170, x, 256); g.stroke(); }
    g.fillStyle = 'rgba(40,20,5,0.55)'; g.fillRect(0, 0, 4, 256); g.fillRect(252, 0, 4, 256);
    for (const x of [16, 240]) for (const y of [30, 226]) { g.fillStyle = '#55585e'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  } else if (art === 'buchdeckel') {
    g.fillStyle = '#7a1f22'; g.fillRect(0, 0, 256, 256); rauschen(g, 256, 256, 'rgba(0,0,0,0)', 0.12, zz, 8000, 1.5);
    g.strokeStyle = '#e0b24a'; g.lineWidth = 5; g.strokeRect(18, 18, 220, 220); g.lineWidth = 2; g.strokeRect(30, 30, 196, 196);
    g.fillStyle = '#e0b24a'; g.font = 'bold 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('ROMAN', 128, 138);
  } else if (art === 'schneidebrett') {
    rauschen(g, 256, 256, '#e2c08a', 0.08, zz, 8000, 2);
    for (let k = 0; k < 18; k++) { g.strokeStyle = 'rgba(120,80,40,0.18)'; g.lineWidth = 1.5; g.beginPath(); const x = zz() * 256; g.moveTo(x, 0); g.lineTo(x + (zz() - 0.5) * 10, 256); g.stroke(); }
    for (let k = 0; k < 30; k++) { g.strokeStyle = 'rgba(90,60,30,0.3)'; g.lineWidth = 1; g.beginPath(); const x = zz() * 256, y = zz() * 256, w = zz() * 3; g.moveTo(x, y); g.lineTo(x + Math.cos(w) * 30, y + Math.sin(w) * 30); g.stroke(); }
    g.fillStyle = 'rgba(80,50,20,0.5)'; g.fillRect(0, 0, 5, 256); g.fillRect(251, 0, 5, 256);
  } else if (art === 'grundplatte') {
    g.fillStyle = '#3aaa4a'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * 32 + 16, cy = y * 32 + 16; g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(cx + 1.5, cy + 2, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.arc(cx - 1, cy - 1, 8.5, 0, 7); g.fill(); g.fillStyle = '#3aaa4a'; g.beginPath(); g.arc(cx, cy, 7.5, 0, 7); g.fill(); }
  } else {
    const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#e88aa8'); gr.addColorStop(0.5, '#f8c8d6'); gr.addColorStop(1, '#e88aa8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(255,255,255,${0.25 + zz() * 0.4})`; g.beginPath(); g.arc(zz() * 256, zz() * 256, 3 + zz() * 10, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(160,60,90,0.4)'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('SEIFE', 128, 140);
  }
  return alsTextur(c);
}

// Oberflächen der Möbel und Gegenstände, auf denen die Strecke liegt (eine Kachel = 24 Einheiten)
export function platte(art) {
  const [c, g] = leinwand(256, 256), zz = zufallsquelle(art.length * 41 + 3);
  const maserung = (grund, linie, n = 34) => { rauschen(g, 256, 256, grund, 0.1, zz, 9000, 2); for (let k = 0; k < n; k++) { g.strokeStyle = linie; g.lineWidth = 1 + zz() * 2.5; g.beginPath(); const y = zz() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + (zz() - 0.5) * 20, 170, y + (zz() - 0.5) * 20, 256, y); g.stroke(); } };
  if (art === 'holz') maserung('#b07a46', 'rgba(90,50,20,0.22)');
  else if (art === 'holzdunkel') maserung('#5a3a22', 'rgba(20,10,0,0.3)');
  else if (art === 'sperrholz') { maserung('#e0c08a', 'rgba(150,100,50,0.18)', 20); g.fillStyle = 'rgba(120,80,40,0.25)'; g.fillRect(0, 126, 256, 3); }
  else if (art === 'latten') { maserung('#9a6a3a', 'rgba(60,30,10,0.25)'); for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(20,10,0,0.75)'; g.fillRect(0, y, 256, 4); } }
  else if (art === 'arbeitsplatte') { rauschen(g, 256, 256, '#3a3c40', 0.35, zz, 26000, 2.2); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(230,220,200,${zz() * 0.5})`; g.fillRect(zz() * 256, zz() * 256, 2, 2); } }
  else if (art === 'marmor') { g.fillStyle = '#f1efea'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(120,120,130,${0.1 + zz() * 0.2})`; g.lineWidth = 1 + zz() * 2; g.beginPath(); let x = zz() * 256, y = 0; g.moveTo(x, y); while (y < 256) { x += (zz() - 0.5) * 30; y += 10 + zz() * 20; g.lineTo(x, y); } g.stroke(); } }
  else if (art === 'keramik') { const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e6eef2'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  else if (art === 'sofastoff') { rauschen(g, 256, 256, '#3f6f8f', 0.14, zz, 24000, 1.5); g.strokeStyle = 'rgba(20,40,60,0.55)'; g.setLineDash([6, 5]); g.lineWidth = 3; g.strokeRect(6, 6, 244, 244); g.fillStyle = 'rgba(20,40,60,0.6)'; g.beginPath(); g.arc(128, 128, 6, 0, 7); g.fill(); }
  else if (art === 'sesselstoff') { rauschen(g, 256, 256, '#a8484a', 0.14, zz, 24000, 1.5); g.fillStyle = 'rgba(60,10,10,0.5)'; for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } g.strokeStyle = 'rgba(60,10,10,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 64); g.lineTo(192, 192); g.moveTo(192, 64); g.lineTo(64, 192); g.stroke(); }
  else if (art === 'polsterrand') { for (let x = 0; x < 256; x += 64) { g.fillStyle = ['#e8453c', '#ffd23f', '#3a8ce0', '#3aaa4a'][x / 64]; g.fillRect(x, 0, 64, 256); } rauschen(g, 256, 256, 'rgba(0,0,0,0)', 0.08, zz, 6000, 1.5); }
  else if (art === 'spieltisch') { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 18; k++) { g.strokeStyle = ['#e8453c', '#3a8ce0', '#3aaa4a', '#ffb020'][k % 4]; g.globalAlpha = 0.35; g.lineWidth = 2 + zz() * 3; g.beginPath(); const x = zz() * 256, y = zz() * 256; g.moveTo(x, y); g.bezierCurveTo(x + 30, y - 20, x + 40, y + 30, x + 70 * (zz() - 0.3), y + 50 * (zz() - 0.3)); g.stroke(); } g.globalAlpha = 1; }
  else if (art === 'trampolin') { g.fillStyle = '#1c1e22'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 1; for (let k = 0; k < 256; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); } }
  else if (art === 'flausch') { rauschen(g, 256, 256, '#8fc8d8', 0.25, zz, 30000, 3); }
  else if (art === 'erde') { rauschen(g, 256, 256, '#5a3e26', 0.3, zz, 20000, 3); for (let k = 0; k < 60; k++) { g.fillStyle = `hsl(100,${40 + zz() * 20}%,${25 + zz() * 15}%)`; g.beginPath(); g.ellipse(zz() * 256, zz() * 256, 3 + zz() * 5, 1.5, zz() * 3, 0, 7); g.fill(); } }
  else if (art === 'steinplatten') { g.fillStyle = '#7a756c'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.fillStyle = `hsl(35,${6 + zz() * 8}%,${58 + zz() * 12}%)`; g.fillRect(x + 3, y + 3, 58, 58); } }
  else { g.fillStyle = '#cfe8f0'; g.fillRect(0, 0, 256, 256); }
  return alsTextur(c);
}
