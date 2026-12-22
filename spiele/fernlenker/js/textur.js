// Alle Texturen malt das Spiel selbst auf Canvas: keine Bilddateien, die Karte bleibt klein.
import * as THREE from 'three';

let anisotropie = 4;
export const setzeAnisotropie = (n) => { anisotropie = n; };

// Kleiner Zufall mit Startwert, damit jede Textur bei jedem Start gleich aussieht
export function zufallsquelle(start = 1) {
  let s = start >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export function leinwand(b, h = b) {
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
// Hauswand mit Fenstern; leuchten = Karte nur mit den hellen Fenstern (für die Nacht)
// Himmel als Verlauf (oben dunkler)
export function himmel(oben, unten) {
  const [c, g] = leinwand(4, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256); grad.addColorStop(0, oben); grad.addColorStop(1, unten);
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const t = alsTextur(c, false); return t;
}

// Startnummer und Zeichen auf der Motorhaube
export function startNummer(n, farbe) {
  const [c, g] = leinwand(128, 128);
  g.fillStyle = '#15161a'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#fbf7ec'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
  g.strokeStyle = farbe; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 49, 0, 7); g.stroke();
  g.fillStyle = '#121316'; g.font = 'italic 900 74px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 61, 68, 82);
  return alsTextur(c, false);
}

// ---------- Ab hier: Texturen für die Gesamtansicht (mit Relief) ----------

// Wand eines Zimmers: Tapete mit Streifen oder Muster, unten Fußleiste. u quer (eine Kachel = 16 Einheiten)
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
// Pappschild mit Filzstift-Schrift (Starttor)
export function pappSchild(text) {
  const [c, g] = leinwand(512, 64), zz = zufallsquelle(text.length);
  rauschen(g, 512, 64, '#c9965a', 0.1, zz, 4000, 1.5);
  g.fillStyle = 'rgba(240,225,180,0.9)'; g.fillRect(0, 0, 40, 64); g.fillRect(472, 0, 40, 64);
  g.font = 'bold 44px "Comic Sans MS", "Chalkboard SE", "Marker Felt", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#1a1a2a'; g.fillText(text, 256, 35);
  return alsTextur(c, false);
}

// Oberfläche von Rampen und Brücken: Brett, Buchdeckel, Schneidebrett, Bausteinplatte, Seife. u quer, v längs (4 Einheiten)
// Oberflächen der Möbel und Gegenstände, auf denen die Strecke liegt (eine Kachel = 24 Einheiten)
