// Sayaswing Golf: die Comic-Dramatik. Bälle, die endlos rollen, entsetzte Gesichter und alberne Auflösungen.
// Nichts davon ändert, wo der Ball landet: Der Ausgang steht fest, hier wird er nur maßlos übertrieben.
// Wird vor dem Spiel geladen und benutzt dessen Zeichenhilfen erst beim Aufruf.
'use strict';

function comicPfad(p) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
const malVoll = (farbe) => { g.fillStyle = farbe; g.fill(); g.stroke(); };
const malOval = (x, y, a, b, farbe, w) => { g.beginPath(); g.ellipse(x, y, a, b, w || 0, 0, ZWEI_PI); malVoll(farbe); };
const wahl = (liste, v) => liste[Math.floor((v | 0) / 3) % liste.length];
// Anteil des Flugs, 0 bis 1. Das zweite Gerät kennt die Flugzeit nicht und schätzt aus dem Weg.
function flugAnteil() {
  if (!flug || !spieler[aktiv]) return 0;
  if (typeof flug.t === 'number') return Math.min(1, flug.t / flug.T);
  const b = spieler[aktiv].ball;
  return klemme(Math.hypot(b.x - flug.x0, b.y - flug.y0) / Math.max(1, flug.carry), 0, 1);
}

// ---------- Beim Aufladen des Superschlags: Name der Technik und ein Messgerät, das nicht mitkommt ----------
const TECHNIK = {
  Ren: 'HIMMELSDRACHEN-HIEB', Hana: 'SONNENBLUMEN-SUPERNOVA', Yuki: 'MONDSCHEIN-GUILLOTINE',
  Kai: 'TSUNAMI-HANDKANTE', Mio: 'ZUCKERWATTE-APOKALYPSE', Taro: 'OMAS BRATPFANNEN-BLITZ',
};
function zeichneTechnik(z) {
  const t = z.t, bis = z.plan.treffer;
  if (t < 0.2 || t > bis) return;
  const gr = Math.min(W * 0.078, H * 0.05), y = H * 0.86, name = TECHNIK[figurVon(z.i).name] || 'NAMENLOSE TECHNIK', n = Math.floor((t - 0.2) * 26);
  comicText('VERBOTENE TECHNIK', W * 0.5, y - gr * 1.05, gr * 0.55, { oben: '#ffffff', unten: '#ffffff', dreh: -0.03 });
  comicText(name.slice(0, Math.max(1, n)), W * 0.5, y, gr, { dreh: -0.03, breit: W * 0.94, gross: 1 + 0.03 * Math.sin(t * 40) });
  const u = weich((t - 0.3) / (bis - 0.75)), kaputt = u >= 1;
  comicText(kaputt ? 'MESSGERÄT KAPUTT' : `KAMPFKRAFT ${Math.floor(Math.pow(u, 3) * 999999).toLocaleString('de-DE')}`, W * 0.5, y + gr * 1.15, gr * 0.6, { oben: '#ffffff', unten: kaputt ? '#ff5a4a' : '#8fffb0', dreh: kaputt ? Math.sin(t * 60) * 0.02 : 0, breit: W * 0.9 });
}

// ---------- Grimassen ----------
// Gesichter jenseits der Anatomie. zeichneKopf lässt für sie Augen und Mund weg und ruft am Ende zeichneGrimasse.
const GRIMASSEN = new Set(['entsetzt', 'stein', 'geist', 'heul', 'sterne', 'pusten', 'alt']);
const maskenLager = {};
// Versteinert und uralt: dieselbe Figur in anderen Farben
function maske(fig, gesicht) {
  if (gesicht !== 'stein' && gesicht !== 'alt') return fig;
  const k = fig.name + gesicht;
  if (!maskenLager[k]) maskenLager[k] = Object.assign({}, fig, gesicht === 'stein'
    ? { haar: '#8d939e', haut: '#c3c8cf', schatten: '#9aa0aa', auge: '#8d939e', hemd: '#a4aab4', streif: '#b6bcc6' }
    : { haar: '#e6e8f0', schatten: farbMisch(fig.schatten, '#b0a0a0', 0.3) });
  return maskenLager[k];
}
function zeichneGrimasse(fig, art, t) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = FEDER; g.lineWidth = 0.03;
  const linie_ = (p, dick, farbe) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = dick; g.strokeStyle = farbe || FEDER; g.stroke(); };
  if (art === 'entsetzt') {
    // Das Gesicht ist schon länger geworden (figuren.js), hier kommen aufgerissene Augen und der Schrei
    mundOffen(fig, 0.68, 0.27, 0.68 + 0.03 * Math.sin(t * 31), 'rund');
    const rand = linieZu(fig.haar, 0.82);
    for (const s of [-1, 1]) {
      const x = s * 0.39, y = 0.15 + 0.012 * Math.sin(t * 57 + s);
      g.strokeStyle = rand; g.lineWidth = 0.03; malOval(x, y, 0.29, 0.35, '#ffffff');
      g.fillStyle = 'rgba(52,34,92,0.16)'; g.beginPath(); g.ellipse(x, y, 0.275, 0.335, 0, Math.PI, 0); g.ellipse(x, y + 0.02, 0.275, 0.24, 0, 0, Math.PI, true); g.closePath(); g.fill();
      g.fillStyle = '#e86a78'; for (const [w, k] of [[0.4, 1], [2.6, 1.2], [3.8, 0.8], [5.7, 1.1]]) { const c = Math.cos(w), q = Math.sin(w); federzug(x + c * 0.27, y + q * 0.33, x + c * 0.2 + 0.02, y + q * 0.22, x + c * (0.27 - 0.12 * k), y + q * (0.33 - 0.14 * k), 0.01); }
      const px = x + 0.018 * Math.sin(t * 41), py = y + 0.02 + 0.018 * Math.cos(t * 37); g.beginPath(); g.arc(px, py, 0.075, 0, ZWEI_PI); g.fillStyle = farbMisch(fig.auge, '#120a34', 0.3); g.fill(); g.beginPath(); g.arc(px, py, 0.036, 0, ZWEI_PI); g.fillStyle = '#120a28'; g.fill(); g.beginPath(); g.arc(px - 0.025, py - 0.03, 0.02, 0, ZWEI_PI); g.fillStyle = '#ffffff'; g.fill();
      g.fillStyle = rand; g.beginPath(); g.ellipse(x, y, 0.3, 0.37, 0, Math.PI * 1.08, Math.PI * 1.92); g.ellipse(x, y + 0.03, 0.29, 0.345, 0, Math.PI * 1.92, Math.PI * 1.08, true); g.closePath(); g.fill();
    }
  } else if (art === 'stein') {
    for (const s of [-1, 1]) { g.lineWidth = 0.03; g.strokeStyle = FEDER; malOval(s * 0.385, 0.18, 0.24, 0.27, '#eef0f4'); }
    linie_([[-0.24, 0.74], [-0.12, 0.66], [0, 0.75], [0.12, 0.66], [0.24, 0.74]], 0.05);
    const n = Math.min(3, Math.floor(t * 2.2));   // die Risse werden mehr
    [[[-0.2, -1.1], [-0.08, -0.7], [-0.26, -0.45], [-0.1, -0.1], [-0.2, 0.3]], [[0.95, 0.0], [0.7, 0.2], [0.74, 0.42], [0.5, 0.6]], [[-0.9, 0.35], [-0.66, 0.5], [-0.6, 0.75], [-0.35, 0.9]]].slice(0, n).forEach((r) => { linie_(r, 0.055); linie_(r.map(([x, y]) => [x + 0.03, y + 0.02]), 0.02, '#ffffff'); });
  } else if (art === 'geist') {
    // Die Seele verlässt den Körper
    for (const s of [-1, 1]) { g.lineWidth = 0.03; g.strokeStyle = FEDER; malOval(s * 0.385, 0.2, 0.23, 0.25, '#ffffff'); }
    malOval(0, 0.74, 0.12, 0.15, '#6a1524');
    const h = Math.min(1, t / 0.9), y = 0.7 - h * 1.5, x = 0.55 * h + Math.sin(t * 4) * 0.12, w = 0.42 * (0.4 + 0.6 * h);
    g.globalAlpha = 0.92; g.beginPath(); g.moveTo(0.02, 0.74); g.bezierCurveTo(0.35, 0.6, x - w * 1.3, y + w * 2, x - w, y + w * 0.3); g.bezierCurveTo(x - w, y - w * 1.3, x + w, y - w * 1.3, x + w, y + w * 0.3); g.bezierCurveTo(x + w * 1.1, y + w * 1.8, 0.5, 0.9, 0.02, 0.74); g.closePath(); g.lineWidth = 0.03; malVoll('#f2f8ff');
    g.fillStyle = FEDER; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * w * 0.35, y, w * 0.1, w * 0.18, 0, 0, ZWEI_PI); g.fill(); } g.beginPath(); g.ellipse(x, y + w * 0.42, w * 0.13, w * 0.1, 0, 0, ZWEI_PI); g.fill();
    g.beginPath(); g.ellipse(x, y - w * 1.25, w * 0.55, w * 0.16, 0, 0, ZWEI_PI); g.lineWidth = 0.12; g.stroke(); g.strokeStyle = '#ffd84f'; g.lineWidth = 0.06; g.stroke();
  } else if (art === 'heul') {
    // Zwei Wasserfälle
    mundOffen(fig, 0.64, 0.26, 0.3 + 0.03 * Math.sin(t * 19), 'heul');
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 0.24, 0.16); g.lineTo(s * 0.64, 0.16);
      for (let k = 1; k <= 8; k++) g.lineTo(s * (0.7 + 0.05 * k + 0.05 * Math.sin(k * 2 - t * 16)), 0.16 + k * 0.34);
      for (let k = 8; k >= 1; k--) g.lineTo(s * (0.28 + 0.045 * k + 0.05 * Math.sin(k * 2 + 1 - t * 16)), 0.16 + k * 0.34);
      g.closePath(); g.strokeStyle = FEDER; g.lineWidth = 0.03; malVoll('#8fdcff');
      for (let k = 0; k < 4; k++) { const y = 0.3 + ((k * 0.62 + t * 3.4) % 2.4); linie_([[s * (0.46 + y * 0.12), y], [s * (0.5 + y * 0.12), y + 0.26]], 0.06, '#ffffff'); }
      g.beginPath(); g.moveTo(s * 0.17, 0.05); g.quadraticCurveTo(s * 0.42, 0.24, s * 0.7, 0.2); g.strokeStyle = FEDER; g.lineWidth = 0.08; g.stroke();
    }
  } else if (art === 'sterne') {
    for (const s of [-1, 1]) { sternPfad(s * 0.385, 0.17, 0.3 + 0.04 * Math.sin(t * 12), 5, 0.48, -1.57 + Math.sin(t * 5) * 0.15); g.strokeStyle = FEDER; g.lineWidth = 0.035; malVoll('#ffd21f'); g.beginPath(); g.arc(s * 0.43 - 0.08, 0.04, 0.05, 0, ZWEI_PI); g.fillStyle = '#fff'; g.fill(); }
    malVollMund(0.55, 0.36, 0.36);
  } else if (art === 'pusten') {
    for (const s of [-1, 1]) { linie_([[s * 0.66, -0.02], [s * 0.3, 0.14], [s * 0.66, 0.3]], 0.075); g.strokeStyle = FEDER; g.lineWidth = 0.03; malOval(s * 0.62, 0.62, 0.32 + 0.03 * Math.sin(t * 40), 0.3, '#ff9a8a'); }
    malOval(0, 0.7, 0.1, 0.12, '#6a1524');
  } else if (art === 'alt') {
    // Der Bart ist beim Warten gewachsen
    for (const s of [-1, 1]) { linie_([[s * 0.2, 0.16], [s * 0.64, 0.12]], 0.07); linie_([[s * 0.24, 0.28], [s * 0.42, 0.34], [s * 0.6, 0.28]], 0.03, fig.schatten); }
    const l = Math.min(2.6, 0.7 + t * 2.1);
    g.beginPath(); g.moveTo(-0.72, 0.42); for (let k = 0; k <= 6; k++) { const x = -0.72 + k * 0.24; g.quadraticCurveTo(x - 0.16, 0.5 + l * (1 - Math.abs(k - 3) * 0.16), x, 0.5 + l * (1 - Math.abs(k - 3) * 0.2) * (k % 2 ? 1 : 0.86)); } g.quadraticCurveTo(0.84, 0.7, 0.72, 0.42); g.quadraticCurveTo(0.3, 0.72, 0, 0.6); g.quadraticCurveTo(-0.3, 0.72, -0.72, 0.42); g.closePath(); g.strokeStyle = FEDER; g.lineWidth = 0.03; malVoll('#f4f5fa');
    malOval(0, 0.74, 0.1, 0.05 + 0.03 * Math.sin(t * 9), '#6a1524');
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0.56); g.quadraticCurveTo(s * 0.3, 0.46, s * 0.62, 0.7); g.quadraticCurveTo(s * 0.26, 0.76, 0, 0.56); g.closePath(); malVoll('#ffffff'); }
  }
  g.restore();
}
function malVollMund(oben, breit, hoch) { mundOffen({ schatten: '#c98a78' }, oben, breit * 0.85, hoch * 0.95); }
// Brustbild mit Grimasse, um (x, y) mit Kopfradius r
function zeichneFratze(fig, gesicht, x, y, r, t, o) {
  g.save(); g.translate(x, y); g.scale(r, r); zeichneBueste(maske(fig, gesicht), Object.assign({ gesicht, t }, o)); g.restore();
}
// Welche Fratze zu welchem Ausgang passt
const FRATZEN = { super: ['sterne', 'freude'], jubel: ['freude', 'sterne'], gloom: ['heul', 'geist', 'stein'], knapp: ['entsetzt', 'stein', 'heul'], nass: ['heul', 'geist', 'entsetzt'], aus: ['geist', 'stein', 'heul'], baum: ['entsetzt', 'heul'], sand: ['stein', 'heul', 'geist'], staun: ['entsetzt'] };
const fratze = (art, v, sonst) => (FRATZEN[art] ? wahl(FRATZEN[art], v) : sonst);

// Schild am Stiel, unten bei (x, y)
function maleSchild(text, x, y, b, dreh) {
  g.save(); g.translate(x, y); g.rotate(dreh || 0); g.strokeStyle = TINTE; g.lineJoin = 'round'; g.lineWidth = Math.max(3, b * 0.02);
  g.beginPath(); g.rect(-b * 0.025, -b * 0.36, b * 0.05, b * 0.36); malVoll('#c48a4a'); g.beginPath(); g.rect(-b / 2, -b * 0.66, b, b * 0.36); malVoll('#fff8dc');
  let gr = b * 0.17; g.font = `900 ${gr}px ${COMIC_SCHRIFT}`; const w = g.measureText(text).width; if (w > b * 0.88) { gr *= b * 0.88 / w; g.font = `900 ${gr}px ${COMIC_SCHRIFT}`; }
  g.fillStyle = TINTE; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, -b * 0.475); g.restore();
}

// ---------- Einstellungen für den Film ----------
// Jede bekommt (f, u, t, fig, farbe): Film, Anteil der Einstellung, Zeit, Figur, Ballfarbe
const ruf = (text, y, gr, o) => comicText(text, W * 0.5, H * y, Math.min(W * gr, H * gr * 0.9), Object.assign({ dreh: -0.05, breit: W * 0.9, oben: '#ffffff', unten: '#bfe6ff' }, o));
function grundFarbe(a, b) { const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, a); v.addColorStop(1, b); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function bodenSeite(boden, farbe, t, tempo) {
  g.fillStyle = farbe || PLATZ.farben.gruen; g.fillRect(0, boden, W, H - boden);
  tempoLinien(0, boden + 6, W, H, t * tempo, 'rgba(255,255,255,0.4)', 10, 9);
  g.strokeStyle = PLATZ.farben.umriss; g.lineWidth = 4; g.beginPath(); g.moveTo(0, boden); g.lineTo(W, boden); g.stroke();
}
// Der Boden im Schnitt, mit dem Loch. Der Ball gehört auf die linke Kante.
function lochSchnitt(t, abend) {
  const k = Math.min(W, H), boden = H * 0.56, kante = W * 0.56, lw = k * 0.28, tief = k * 0.4, F = PLATZ.farben;
  zeichneHimmel(abend || PLATZ.himmel, boden, 0, t);
  g.fillStyle = '#5a3d22'; g.fillRect(0, boden, W, H - boden); g.fillStyle = '#6e4c2c'; const zf = zufallsQuelle(77); for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(zf() * W, boden + 20 + zf() * (H - boden), 3 + zf() * 5, 0, ZWEI_PI); g.fill(); }
  g.fillStyle = '#10200f'; g.fillRect(kante, boden, lw, tief); g.fillStyle = F.gruen; g.fillRect(0, boden - 3, kante, 16); g.fillRect(kante + lw, boden - 3, W, 16);
  g.strokeStyle = F.umriss; g.lineWidth = 4; g.beginPath(); g.moveTo(0, boden - 3); g.lineTo(kante, boden - 3); g.lineTo(kante, boden + tief); g.lineTo(kante + lw, boden + tief); g.lineTo(kante + lw, boden - 3); g.lineTo(W, boden - 3); g.stroke();
  return { boden, kante, lw, tief, r: k * 0.1, k };
}
// Ball rollt an, kippelt auf der Kante, ab fallAb fällt er. Gibt die Ballmitte zurück.
function ballAufKante(S, u, t, fallAb, farbe) {
  const kommt = weich(u / 0.2), faellt = klemme((u - fallAb) / (1 - fallAb), 0, 1), k = faellt || u < 0.2 ? 0 : Math.sin(t * 13) * 0.14;
  const x = misch(-S.r * 1.5, S.kante - S.r * 0.3, kommt) + faellt * S.r * 1.5 + k * S.r * 0.3, y = S.boden - 3 - S.r + faellt * faellt * S.tief * 0.95;
  filmBall(x, y, S.r, kommt * 10 + k + faellt * 3, farbe); return { x, y, faellt };
}
const JAHRE = [
  ['UND ROLLT …', '3 STUNDEN SPÄTER', 'ES WIRD WINTER', 'ER ROLLT NOCH!'], ['KULLER …', 'ES WIRD NACHT', 'WEIHNACHTEN', 'IMMER NOCH!'],
  ['ROLL ROLL …', 'NACH DEM ABENDBROT', 'NÄCHSTES JAHR', 'GLEICH! GLEICH!'], ['KULLER KULLER …', 'KURZ VOR MITTERNACHT', 'NEUE EISZEIT', 'ER LEBT!'],
];
const DRAMA_BILD = {
  // Der Ball rollt und rollt, Tag und Nacht und Winter ziehen vorbei
  lauf(f, u, t, fig, farbe) {
    const p = Math.min(3, Math.floor(u * 4)), v = u * 4 - p, k = Math.min(W, H), boden = H * 0.62, r = k * 0.16;
    zeichneHimmel([PLATZ.himmel, ['#0b1040', '#2a2a78', '#4a4aa0', '#26265e'], ['#8fa4c0', '#c4d2e4', '#eef4fb', '#dfe8f2'], ['#ff8a5a', '#ffc27a', '#fff0b0', '#f0a07a']][p], boden, t * 160, t);
    if (p === 1) { const zf = zufallsQuelle(5); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { sternPfad(zf() * W, zf() * boden * 0.8, 2 + zf() * 4, 4, 0.3, 0); g.fill(); } }
    bodenSeite(boden, p === 2 ? '#f4f8ff' : p === 1 ? farbMisch(PLATZ.farben.gruen, '#101850', 0.45) : p === 3 ? farbMisch(PLATZ.farben.gruen, '#ffb050', 0.3) : 0, t, 0.8 - p * 0.15);
    const by = boden + r * 0.3 - r; g.fillStyle = 'rgba(10,30,30,0.3)'; g.beginPath(); g.ellipse(W * 0.5, boden + r * 0.32, r * 1.05, r * 0.2, 0, 0, ZWEI_PI); g.fill();
    filmBall(W * 0.5 + Math.sin(t * 61) * 1.5, by, r, t * (9 - p * 1.6), farbe);
    if (p === 2) {
      g.strokeStyle = TINTE; g.lineWidth = 4; g.beginPath(); g.moveTo(W * 0.5 - r * 0.8, by - r * 0.62); g.bezierCurveTo(W * 0.5 - r * 0.7, by - r * 1.5, W * 0.5 + r * 0.7, by - r * 1.5, W * 0.5 + r * 0.8, by - r * 0.62); g.quadraticCurveTo(W * 0.5 + r * 0.4, by - r * 0.86, W * 0.5 + r * 0.1, by - r * 0.6); g.quadraticCurveTo(W * 0.5 - r * 0.4, by - r * 0.9, W * 0.5 - r * 0.8, by - r * 0.62); g.closePath(); malVoll('#ffffff');
      const zf = zufallsQuelle(7); g.fillStyle = '#fff'; for (let i = 0; i < 44; i++) { const x = (zf() * W + W - t * 90) % W, y = (zf() + t * (0.3 + zf() * 0.4)) % 1 * H; g.beginPath(); g.arc(x, y, 2 + zf() * 3.4, 0, ZWEI_PI); g.fill(); }
    }
    ruf(wahl(JAHRE, f.v)[p], 0.2, 0.09, { gross: 1 + 0.7 * Math.exp(-v * 9), unten: ['#bfe6ff', '#c8b8ff', '#ffffff', '#ffe36b'][p] });
  },
  // Eine Schnecke überholt
  schnecke(f, u, t, fig, farbe) {
    const k = Math.min(W, H), boden = H * 0.62, r = k * 0.15;
    zeichneHimmel(PLATZ.himmel, boden, t * 20, t); bodenSeite(boden, 0, t, 0.1);
    const bx = W * 0.46 + u * W * 0.05; filmBall(bx, boden + r * 0.3 - r, r, t * 1.1, farbe);
    const sx = misch(-W * 0.25, W * 1.25, u < 0.62 ? u / 0.62 * 0.62 : 0.62 + Math.pow((u - 0.62) / 0.38, 2) * 0.5), s = k * 0.2;
    tempoLinien(0, boden - s, Math.max(0, sx - s * 0.6), boden + k * 0.1, t * 1.4, 'rgba(255,255,255,0.85)', 9, 3);
    maleTier('schnecke', sx, boden + k * 0.13, s, t);
    ruf(u < 0.5 ? wahl(['WER KOMMT DA?', 'HINTEN DROHT GEFAHR!', 'LINKS WIRD GEBLINKT'], f.v) : wahl(['ÜBERHOLT!!', 'VON EINER SCHNECKE!!', 'TSCHÜSSI!'], f.v), 0.2, 0.09, { unten: '#ffe36b' });
  },
  // Das Warten hat Spuren hinterlassen
  alt(f, u, t, fig) {
    grundFarbe('#3a3450', '#8a7a9a'); const lt = u * 1.3, r = Math.min(W * 0.25, H * 0.16);
    zeichneFratze(fig, 'alt', W * 0.5, H * 0.42, r, lt);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2;
    for (const s of [0, 1]) for (let i = 0; i < 5; i++) { const w = i / 4 * 1.57, l = Math.min(W, H) * 0.42, X = (d) => (s ? W - d : d); g.beginPath(); g.moveTo(X(0), H * 0.07); g.lineTo(X(Math.cos(w) * l), H * 0.07 + Math.sin(w) * l); g.stroke(); if (i) for (let q = 1; q < 5; q++) { const w0 = (i - 1) / 4 * 1.57, d = l * q / 5, wm = (w + w0) / 2; g.beginPath(); g.moveTo(X(Math.cos(w0) * d), H * 0.07 + Math.sin(w0) * d); g.quadraticCurveTo(X(Math.cos(wm) * d * 0.86), H * 0.07 + Math.sin(wm) * d * 0.86, X(Math.cos(w) * d), H * 0.07 + Math.sin(w) * d); g.stroke(); } }
    const y = H * (0.12 + 0.2 * weich(u * 1.4)), x = W * 0.84; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke(); g.strokeStyle = TINTE; g.lineWidth = 3; for (const s of [-1, 1]) for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 16, y - 12 + q * 5, x + s * 21, y + q * 7 + Math.sin(t * 8 + q) * 2); g.stroke(); } malOval(x, y, 10, 12, '#5a3a7a');
    ruf(wahl(['Rollt er noch …?', 'Zu meiner Zeit …', 'Weckt mich, wenn …', 'Wo bin ich?'], f.v), 0.86, 0.08, { unten: '#e0d0ff' });
  },
  // Sechs Zuschauer, sechs Kinnladen
  publikum(f, u, t) {
    const quer = W > H, sp = quer ? 3 : 2, ze = quer ? 2 : 3, b = W / sp, h = H * 0.86 / ze, farben = ['#ff5a3a', '#7a2ad8', '#1f8ad8', '#e8a01f', '#d82a7a', '#1f9a6a'];
    for (let i = 0; i < 6; i++) {
      const x = (i % sp) * b, y = H * 0.07 + Math.floor(i / sp) * h, da = klemme((u * 5 - i * 0.35) * 3, 0, 1), fg = FIGUREN[(i + Math.floor(f.v / 3)) % FIGUREN.length];
      g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip(); g.fillStyle = farben[i]; g.fillRect(x, y, b, h); fokusLinien(x + b / 2, y + h * 0.45, h * 0.36, b + h, 24, 'rgba(255,255,255,0.35)', Math.floor(t * 12) + i);
      const r = Math.min(b * 0.27, h * 0.27); zeichneFratze(fg, da < 1 ? 'bang' : 'entsetzt', x + b / 2 + Math.sin(t * 50 + i) * 2, y + h * 0.42 + (1 - da) * h, r, t + i); g.restore();
      g.strokeStyle = TINTE; g.lineWidth = 9; g.strokeRect(x, y, b, h); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x, y, b, h);
    }
    if (u > 0.4) ruf(wahl(['WAAAAAS?!', 'OOOOOH!!', 'NIIIIE IM LEBEN!!', 'MAMAAAA!!'], f.v), 0.5, 0.15, { gross: 1 + 1.5 * Math.exp(-(u - 0.4) * 14), oben: '#fff36b', unten: '#ff3b2a' });
  },
  kinnlade(f, u, t, fig) {
    grundFarbe('#4a0a2a', '#ff5a3a'); fokusLinien(W / 2, H * 0.45, Math.min(W, H) * 0.4, Math.hypot(W, H), 46, 'rgba(255,255,255,0.4)', Math.floor(t * 14) + 1);
    zeichneFratze(fig, 'entsetzt', W / 2 + Math.sin(t * 61) * 4, H * 0.42 + Math.cos(t * 47) * 4, Math.min(W * 0.29, H * 0.19) * (1 + 0.25 * u), t);
    ruf(wahl(['NEEEEEIN!!', 'NICHT DAAA!!', 'AAAAAAH!!', 'HALT!! STOPP!!'], f.v), 0.17, 0.14, { gross: 0.8 + 0.4 * u, oben: '#fff36b', unten: '#ff3b2a', dreh: Math.sin(t * 40) * 0.03 });
  },
  stein(f, u, t, fig) {
    grundFarbe('#59616e', '#aeb6c2'); const z = u > 0.6 ? Math.sin(t * 70) * 3 : 0;
    zeichneFratze(fig, 'stein', W / 2 + z, H * 0.44, Math.min(W * 0.27, H * 0.18), u * 1.7);
    if (u > 0.45) { const zf = zufallsQuelle(4); g.strokeStyle = TINTE; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const q = (u - 0.45) / 0.55, x = W * (0.25 + zf() * 0.5), y = H * (0.45 + zf() * 0.2) + q * q * H * 0.5, r = 5 + zf() * 10; comicPfad([[x - r, y], [x, y - r], [x + r * 1.2, y - r * 0.2], [x + r * 0.4, y + r]]); malVoll('#aeb4be'); } }
    ruf(u < 0.45 ? '. . .' : wahl(['KNACKS.', 'BRÖSEL.', 'KNIRSCH.'], f.v), 0.18, 0.13, { unten: '#c8d0dc' });
  },
  seele(f, u, t, fig) {
    grundFarbe('#1b1650', '#5a4a9a'); zeichneFratze(fig, 'geist', W * 0.45, H * 0.5, Math.min(W * 0.26, H * 0.17), u * 1.6);
    ruf(wahl(['Schwebt davon …', 'Ich sehe ein Licht …', 'Oma?', 'Tschüss, Welt …'], f.v), 0.17, 0.09, { unten: '#d8e6ff' });
  },
  // ----- Auflösungen: Der Ball fällt -----
  fliege(f, u, t, fig, farbe) {
    const S = lochSchnitt(t), B = ballAufKante(S, u, t, 0.84, farbe), k = weich((u - 0.25) / 0.45), da = k >= 1, wx = B.x + (1 - k) * S.k * 0.8 * Math.cos(t * 5), wy = B.y - S.r - (1 - k) * S.k * (0.4 + 0.2 * Math.sin(t * 7));
    if (u > 0.22) maleTier('fliege', da ? B.x : wx, B.faellt ? S.boden - S.r * 2 - S.k * 0.06 : wy, S.k * 0.1, da ? 0 : t);
    ruf(u < 0.25 ? '. . .' : !da ? wahl(['BZZZZZZ …', 'SUMM SUMM …'], f.v) : B.faellt ? 'HUCH!' : wahl(['*sitz*', 'ZU SCHWER!!', '+ 0,01 GRAMM'], f.v), 0.2, 0.12, { unten: B.faellt ? '#ffe36b' : '#bfe6ff' });
  },
  hatschi(f, u, t, fig, farbe) {
    const S = lochSchnitt(t), los = u > 0.76, da = weich((u - 0.2) / 0.12), x = S.kante - S.r * 4.1, s = S.k * 0.26;
    g.save(); g.beginPath(); g.rect(0, 0, W, S.boden - 3); g.clip(); maleTier('maulwurf', x - (los ? 0 : weich((u - 0.6) / 0.14) * s * 0.3), S.boden + s * 1.5 * (1 - da), s, t, { zu: u > 0.42, offen: u > 0.42, nase: Math.sin(t * 30) * 0.03, dreh: los ? 0.25 : -0.12 * weich((u - 0.5) / 0.2) }); g.restore();
    if (da > 0) { g.strokeStyle = TINTE; g.lineWidth = 4; for (const q of [-1, 0, 1]) malOval(x + q * s * 0.5, S.boden - 2, s * 0.32, s * 0.16, '#7a5632'); }
    if (los) { tempoLinien(x + s * 0.4, S.boden - s * 1.1, W, S.boden - 6, -t * 2, 'rgba(255,255,255,0.9)', 14, 5); g.strokeStyle = TINTE; g.lineWidth = 2; const zf = zufallsQuelle(9); for (let i = 0; i < 14; i++) { const q = (u - 0.76) / 0.24; malOval(x + s * 0.5 + q * W * (0.2 + zf() * 0.5), S.boden - s * (0.3 + zf() * 0.9), 4 + zf() * 4, 3 + zf() * 3, '#bff0ff'); } }
    ballAufKante(S, u, t, 0.82, farbe);
    ruf(u < 0.22 ? '. . .' : u < 0.42 ? '?' : u < 0.58 ? 'HA …' : !los ? 'HAAA …' : 'HATSCHIII!!', 0.2, los ? 0.16 : 0.12, los ? { gross: 1 + 1.4 * Math.exp(-(u - 0.76) * 22), oben: '#fff36b', unten: '#ff5a1f' } : {});
  },
  pusten(f, u, t, fig, farbe) {
    const S = lochSchnitt(t), bl = u > 0.45, r = Math.min(W * 0.2, H * 0.15), x = misch(-r * 2, W * 0.2, weich((u - 0.18) / 0.15));
    if (bl) tempoLinien(x + r * 0.5, S.boden - r * 1.3, W, S.boden - 8, -t * 2.4, 'rgba(255,255,255,0.9)', 16, 5);
    g.save(); g.beginPath(); g.rect(0, 0, W, S.boden - 3); g.clip(); zeichneFratze(fig, 'pusten', x + (bl ? Math.sin(t * 60) * 3 : 0), S.boden - r * 1.25, r, t); g.restore();
    ballAufKante(S, u, t, 0.84, farbe);
    ruf(u < 0.2 ? '. . .' : !bl ? 'EINATMEN …' : wahl(['PUUUUUUUH!!', 'FFFFFFFFF!!', 'PFFFFFFFT!!'], f.v), 0.17, bl ? 0.14 : 0.11, { gross: bl ? 0.8 + 0.5 * (u - 0.45) : 1 });
    if (u > 0.55 && u < 0.84) ruf(wahl(['(ist das erlaubt?)', '(nur der Wind!)', '(keiner guckt)'], f.v), 0.27, 0.055, { unten: '#ffffff' });
  },
  // ----- Auflösungen: Der Ball fällt nicht -----
  maulwurf(f, u, t, fig, farbe) {
    const S = lochSchnitt(t), hoch = weich((u - 0.32) / 0.14), s = S.lw * 0.72, cx = S.kante + S.lw / 2, weg_ = weich((u - 0.72) / 0.25);
    g.save(); g.beginPath(); g.rect(S.kante, 0, W, S.boden + S.tief); g.clip(); maleTier('maulwurf', cx, S.boden + s * 0.35 + (1 - hoch) * s * 1.6, s, t, { links: true }); g.restore();
    const schub = u > 0.68 && u < 0.8 ? 1 : 0; if (schub) { g.strokeStyle = TINTE; g.lineWidth = 4; malOval(S.kante - S.r * 0.1, S.boden - S.r, S.r * 0.5, S.r * 0.32, '#ffb8c0'); }
    if (hoch > 0.6) maleSchild(wahl(['MITTAGSPAUSE', 'GESCHLOSSEN', 'HEUTE NICHT', 'BIN IM URLAUB', 'NUR MIT TERMIN'], f.v), cx + s * 0.1, S.boden - s * 0.75, Math.min(W * 0.4, S.k * 0.42, H * 0.3), 0.05 + Math.sin(t * 6) * 0.03);
    const kommt = weich(u / 0.24), bx = misch(-S.r * 1.5, S.kante - S.r * 0.45, kommt) - weg_ * S.r * 5; filmBall(bx, S.boden - 3 - S.r, S.r, kommt * 10 - weg_ * 5, farbe);
    ruf(u < 0.32 ? '. . .' : u < 0.7 ? wahl(['ECHT JETZT?!', 'WIE BITTE?!', 'WAS SOLL DAS?!'], f.v) : 'SCHUBS.', 0.17, 0.12, { unten: u < 0.7 ? '#ff9a8a' : '#ffe36b' });
  },
  ameisen(f, u, t, fig, farbe) {
    const S = lochSchnitt(t), kommt = weich(u / 0.24), lauf = weich((u - 0.24) / 0.2), trag = Math.pow(klemme((u - 0.56) / 0.44, 0, 1), 1.6), s = S.r * 0.85, hub = weich((u - 0.46) / 0.08) * s * 0.75, zielX = S.kante - S.r * 0.9, bx = misch(misch(-S.r * 1.5, S.kante - S.r * 0.45, kommt), zielX, lauf) - trag * W * 0.75;
    for (let i = 0; i < 5; i++) maleTier('ameise', misch(-s * 3 + i * s, bx + (i - 2) * s * 0.85, lauf), S.boden - 3, s, t, { ph: i * 1.3, links: trag > 0 });
    filmBall(bx, S.boden - 3 - S.r - hub + (trag ? Math.abs(Math.sin(t * 14)) * -4 : 0), S.r, kommt * 10, farbe);
    ruf(u < 0.26 ? '. . .' : u < 0.46 ? 'TRIPPEL TRIPPEL …' : u < 0.58 ? 'HAU RUCK!!' : wahl(['DANKE FÜR DAS EI!', 'MEINS!!', 'ABENDESSEN!'], f.v), 0.2, 0.11, { unten: '#ffe36b' });
  },
  // Peinliche Stille. Eine Krähe hat etwas zu sagen.
  kraehe(f, u, t, fig, farbe) {
    const boden = H * 0.7, k = Math.min(W, H); zeichneHimmel(['#5a2a6a', '#e8643a', '#ffc06a', '#a8406a'], boden, 0, t); bodenSeite(boden, farbMisch(PLATZ.farben.gruen, '#7a3a1a', 0.4), 0, 0);
    zeichneFratze(fig, 'stein', W * 0.5, boden - k * 0.18, k * 0.13, 0.5 + u); filmBall(W * 0.8, boden + k * 0.08, k * 0.04, 0, farbe); g.beginPath(); g.ellipse(W * 0.88, boden + k * 0.12, k * 0.05, k * 0.016, 0, 0, ZWEI_PI); g.fillStyle = '#10200f'; g.fill();
    const x = misch(W * 1.15, -W * 0.2, u), y = H * 0.27 + Math.sin(t * 3) * H * 0.02; maleTier('kraehe', x, y, k * 0.17, t, { links: true });
    const n = Math.floor(u * 5); for (let i = 1; i <= Math.min(3, n); i++) { const px = misch(W * 1.15, -W * 0.2, i / 5) - k * 0.02; comicText(wahl(['DOOF!', 'HAHA!', 'KRAH!'], f.v), klemme(px, W * 0.2, W * 0.82), H * (0.15 + 0.03 * (i % 2)), k * 0.08, { dreh: (i - 2) * 0.12, oben: '#ffffff', unten: '#ffd0a0', gross: 1 + Math.exp(-(u * 5 - i) * 8) }); }
  },
  // ----- Patzer -----
  taucher(f, u, t, fig, farbe) {
    grundFarbe('#5cc8f0', '#0a2a66'); g.save(); g.globalAlpha = 0.14; g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const x = W * (i * 0.25 - 0.1) + Math.sin(t + i) * 14; comicPfad([[x, 0], [x + W * 0.09, 0], [x - W * 0.1, H], [x - W * 0.3, H]]); g.fill(); } g.restore();
    const k = Math.min(W, H), sinkt = weich(u / 0.6), bx = W * 0.42 + Math.sin(t * 3) * k * 0.05, by = misch(-k * 0.1, H * 0.76, sinkt), zf = zufallsQuelle(6);
    g.fillStyle = '#d9c48a'; g.strokeStyle = TINTE; g.lineWidth = 4; g.beginPath(); g.moveTo(-9, H * 0.86); g.quadraticCurveTo(W * 0.5, H * 0.79, W + 9, H * 0.86); g.lineTo(W + 9, H + 9); g.lineTo(-9, H + 9); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const y = by - ((t * 0.6 + zf()) % 1) * k * 0.8; g.beginPath(); g.arc(bx + (zf() - 0.5) * k * 0.3, y, 3 + zf() * 9, 0, ZWEI_PI); g.stroke(); }
    filmBall(bx, by, k * 0.1, t * 2 * (1 - sinkt), farbe);
    const fx = misch(W * 1.3, W * 0.72, weich((u - 0.2) / 0.3)); maleTier('koi', fx, H * 0.6 + Math.sin(t * 2.5) * 8, k * 0.17, t, { links: true, schreck: u < 0.6 });
    if (u > 0.58) maleSchild(wahl(['1 STRAFSCHLAG', 'BADEN VERBOTEN', 'PARKGEBÜHR: 1', 'FUNDBÜRO'], f.v), W * 0.72, H * 0.55, Math.min(W * 0.46, k * 0.5), Math.sin(t * 5) * 0.05);
    ruf(wahl(['BLUBB … BLUBB …', 'GLUCK GLUCK …', 'ER ROLLT WEITER …'], f.v), 0.17, 0.1);
  },
  sandburg(f, u, t, fig, farbe) {
    const boden = H * 0.72, k = Math.min(W, H), S = k * 0.3, x = W * 0.46; zeichneHimmel(PLATZ.himmel, boden, 0, t); g.fillStyle = '#f0dc9a'; g.fillRect(0, boden, W, H); g.strokeStyle = TINTE; g.lineWidth = 4; g.beginPath(); g.moveTo(0, boden); g.lineTo(W, boden); g.stroke();
    const bau = weich(u / 0.35); g.save(); g.translate(x, boden + 4); g.scale(1, Math.max(0.02, bau));
    for (const [a, b, h] of [[-0.95, 0.5, 0.85], [0.45, 0.5, 0.85], [-0.5, 1.0, 0.62], [-0.27, 0.54, 1.15]]) { g.beginPath(); g.moveTo(a * S, 0); g.lineTo(a * S, -h * S); for (let i = 0; i < 5; i++) { const xx = (a + b * i / 5) * S, y = -h * S - (i % 2 ? 0 : S * 0.1); g.lineTo(xx, y); g.lineTo(xx + b * S / 5, y); } g.lineTo((a + b) * S, 0); g.closePath(); malVoll('#e8c874'); } g.beginPath(); g.arc(0, 0, S * 0.18, Math.PI, 0); g.closePath(); malVoll('#7a5a2a'); g.restore();
    const drauf = weich((u - 0.4) / 0.15), by = misch(-k * 0.1, boden - S * 1.15 - k * 0.075, drauf); filmBall(x, by, k * 0.075, 0, farbe);
    g.save(); g.translate(misch(W * 1.2, W * 0.82, weich(u / 0.3)), boden + k * 0.02); g.scale(k * 0.19, k * 0.19); zeichneTier(1, t, false); g.restore();
    ruf(u < 0.4 ? wahl(['BUDDEL BUDDEL …', 'KLOPF KLOPF …'], f.v) : wahl(['PERFEKT!', 'DA FEHLTE WAS!', 'BLEIBT SO!'], f.v), 0.18, 0.11, { unten: '#ffe36b' });
  },
  hoernchen(f, u, t, fig, farbe) {
    const k = Math.min(W, H), wirft = klemme((u - 0.66) / 0.3, 0, 1), s = k * 0.34, y = H * 0.68; grundFarbe('#2a6a3a', '#a8e07a'); fokusLinien(W * 0.45, H * 0.5, k * 0.4, Math.hypot(W, H), 30, 'rgba(255,255,255,0.25)', Math.floor(t * 10));
    g.strokeStyle = TINTE; g.lineWidth = 5; g.beginPath(); g.rect(-9, y - 4, W + 18, k * 0.13); malVoll('#8a5a34');
    maleTier('hoernchen', W * 0.42, y, s, t, { dreh: u > 0.5 && !wirft ? -0.18 : wirft ? 0.2 : Math.sin(t * 40) * 0.02 });
    const r = k * (0.07 + wirft * wirft * 0.7), bx = misch(W * 0.42 + s * 0.5, W * 0.5, wirft), by = misch(y - s * 0.62, H * 0.52, wirft); filmBall(bx, by, r, t * (wirft ? 14 : 1), farbe);
    ruf(u < 0.33 ? wahl(['KLONK.', 'AUA!!'], f.v) : u < 0.66 ? wahl(['GEHÖRT DER DIR?!', 'WER WAR DAS?!', 'DAS GIBT ÄRGER!'], f.v) : 'NIMM DAS!!', 0.17, 0.12, { oben: '#fff36b', unten: '#ff5a1f' });
  },
  stern(f, u, t, fig, farbe) {
    const boden = H * 0.8, k = Math.min(W, H), px = W * 0.68, py = H * 0.26; zeichneHimmel(PLATZ.himmel, boden, 0, t); bodenSeite(boden, 0, 0, 0);
    if (u < 0.55) { const q = u / 0.55; tempoLinien(0, H * 0.1, W, boden, t, 'rgba(255,255,255,0.5)', 12, 4); filmBall(misch(W * 0.2, px, q), misch(H * 0.7, py, Math.sqrt(q)), Math.max(1.5, k * 0.2 * Math.pow(1 - q, 1.5)), t * 16, farbe); }
    else { const q = (u - 0.55) / 0.45, r = k * 0.17 * Math.sin(Math.PI * Math.min(1, q * 1.3)); if (r > 0) { sternPfad(px, py, r, 4, 0.14, q * 1.2); g.strokeStyle = TINTE; g.lineWidth = 3; malVoll('#ffffff'); sternPfad(px, py, r * 0.55, 4, 0.2, 0.78); g.fillStyle = '#fff36b'; g.fill(); } }
    zeichneFratze(fig, u < 0.55 ? 'entsetzt' : 'heul', W * 0.26, boden - k * 0.12, k * 0.12, t);
    ruf(u < 0.55 ? wahl(['TSCHÜÜÜÜÜSS …', 'SCHREIB MAL!!', 'WOHIN DENN?!'], f.v) : 'PLING!', u < 0.55 ? 0.14 : 0.42, 0.11, { unten: '#ffe36b' });
  },
};
// Geräusche zu den Einstellungen: [Anteil, Klang]
const BILD_TON = {
  lauf: [[0, 'kuller'], [0.25, 'grille'], [0.5, 'wind'], [0.75, 'kuller']], schnecke: [[0.05, 'schnecke'], [0.55, 'hupe']], alt: [[0.05, 'grille']], publikum: [[0.3, 'schreck']], kinnlade: [[0, 'schreck']], stein: [[0.1, 'stein'], [0.45, 'knacks']], seele: [[0.05, 'geist']],
  fliege: [[0.25, 'summ'], [0.84, 'rutsch']], hatschi: [[0.22, 'plopp'], [0.44, 'ha'], [0.6, 'ha'], [0.76, 'hatschi'], [0.84, 'rutsch']], pusten: [[0.2, 'ha'], [0.45, 'wind'], [0.84, 'rutsch']], maulwurf: [[0.32, 'plopp'], [0.5, 'tröt'], [0.7, 'plopp']], ameisen: [[0.26, 'trippel'], [0.48, 'plopp'], [0.6, 'trippel']], kraehe: [[0.05, 'wind'], [0.2, 'kraehe'], [0.4, 'kraehe'], [0.6, 'kraehe']],
  taucher: [[0.02, 'blubb'], [0.3, 'blubb'], [0.58, 'plopp']], sandburg: [[0.02, 'trippel'], [0.45, 'plopp']], hoernchen: [[0, 'klonk'], [0.33, 'schimpf'], [0.66, 'hupe']], stern: [[0, 'pfiff'], [0.55, 'pling']],
};
function filmTon(f, vorher) {
  for (const s of f.schnitte) for (const [k, art] of BILD_TON[s.bild] || []) { const z = s.von + (s.bis - s.von) * k; if (vorher <= z && f.t > z) tonExtra(art); }
}
// Was unter dem Ergebnis noch gesagt werden muss
const WITZ = {
  super: ['Der Rasenmäher weint vor Glück.', 'Die Physik bittet um Rückruf.', 'Bitte nicht nachmachen. Geht eh nicht.', 'Selbst die Schnecke klatscht.'],
  jubel: ['Der Maulwurf zieht den Helm.', 'War Absicht. Bestimmt.', 'Oma wird davon hören.', 'Rollzeit: drei Jahreszeiten.'],
  ok: ['Ordentlich. Wie ein gefalteter Pullover.', 'Die Schnecke war trotzdem schneller.', 'Unspektakulär. Aber drin!', 'Der Ball hatte heute nichts vor.'],
  gloom: ['Darüber reden wir nie wieder.', 'Der Ball wollte auch mal was erleben.', 'Dafür an der frischen Luft gewesen.', 'Immerhin: Es war das richtige Loch.'],
  knapp: ['Der Ball hat es sich anders überlegt.', 'Das Loch war gerade zu Tisch.', 'Ein Grashalm. EIN GRASHALM!', 'Physik ist auch nur eine Meinung.'],
  nass: ['Der Fisch bedankt sich.', 'Bälle haben kein Seepferdchen.', 'Wenigstens ist er jetzt sauber.'], aus: ['Er schreibt bestimmt eine Karte.', 'Der gehört jetzt der Welt.', 'Suchtrupp ist unterwegs.'],
  baum: ['Der Baum stand schon vorher da.', 'Das Eichhörnchen hat Anzeige erstattet.', 'Holz: 1. Du: 0.'], sand: ['Schaufel und Eimer gibt es am Kiosk.', 'Sonnencreme nicht vergessen.', 'Knirscht das nur bei mir?'],
};
const PATZER = {
  nass: { name: ['PLATSCH!', 'VERSENKT!', 'SEEPFERDCHEN!'], unter: '1 Strafschlag', plan: [[['kinnlade', 0.9], ['taucher', 1.9]], [['taucher', 1.9], ['seele', 1.4]], [['publikum', 0.9], ['taucher', 1.9]]] },
  aus: { name: ['WEG!', 'AUS!', 'AUF NIMMERWIEDERSEHEN!'], unter: '1 Strafschlag', plan: [[['stern', 1.9]], [['kinnlade', 0.8], ['stern', 1.8]], [['stern', 1.8], ['stein', 1.3]]] },
  baum: { name: ['KLONK!', 'HOLZKOPF!', 'AUA!'], unter: '', plan: [[['hoernchen', 2.1]], [['kinnlade', 0.7], ['hoernchen', 2.0]], [['hoernchen', 2.1]]] },
  sand: { name: ['SANDKASTEN!', 'STRANDTAG!', 'BUDDELZEIT!'], unter: '', plan: [[['sandburg', 1.8]], [['sandburg', 1.7], ['stein', 1.2]], [['kinnlade', 0.7], ['sandburg', 1.7]]] },
};
// Ein Patzer bekommt seinen eigenen kurzen Film. Gibt die Dauer zurück. Er beginnt etwas verzögert, damit man den Einschlag noch sieht.
function patzerStarten(art, i, fassung) {
  const P = PATZER[art], v = fassung === undefined ? fassungZiehen('p' + art) : fassung;
  if (sendet()) runde.sende({ t: 'pz', a: art, i, v });
  const schnitte = []; let t0 = 0;
  for (const [bild, dauer] of P.plan[v % 3]) { schnitte.push({ bild, von: t0, bis: t0 + dauer, nr: 0 }); t0 += dauer; }
  film = { t: art === 'baum' ? -0.15 : -0.7, i, art, v, patzer: true, name: wahl(P.name, v), unter: P.unter, witz: wahl(WITZ[art], v), schnitte, fall: t0, dauer: t0 + 1.7, gefallen: false };
  publikumRuf('ohh');
  return film.dauer - film.t;
}

// ---------- Live: während der Ball noch unterwegs ist ----------
const drama = { schluessel: '', ausgang: null, rollT: 0, heiss: false, heissT: 0, herz: 0, geschrien: false };
// Wo endet dieser Flug? Die Bahn steht fest, also darf sich das Gesicht schon vorher fürchten.
function flugAusgang() {
  const f = flug, s = `${f.x0}|${f.y0}|${f.carry}|${f.h}`;
  if (s === drama.schluessel) return drama.ausgang;
  drama.schluessel = s; drama.ausgang = null; drama.geschrien = false;
  if (f.carry < 18) return null;
  const ende = (u, p) => {
    if (f.aura) return { art: 'nah', u: 1 };
    const l = mitStil(untergrund(loch, p.x, p.y), f.stil);
    if (l === 'wasser' && f.stil === 'wasser') return null;
    if (l === 'wasser' || l === 'aus' || l === 'bunker') return { art: l, u };
    return l === 'gruen' && Math.hypot(p.x - loch.fahne.x, p.y - loch.fahne.y) < 9 ? { art: 'nah', u } : null;
  };
  if (!f.aura && f.stil !== 'baum') for (let u = 0.03; u < 1; u += 0.02) { const p = flugPos(f, u); for (const b of loch.baeume) if (!b.weg && p.z <= b.h * 0.9 && (p.x - b.x) ** 2 + (p.y - b.y) ** 2 < b.r * b.r * 0.7) return (drama.ausgang = u > 0.2 ? { art: 'baum', u } : null); }
  return (drama.ausgang = ende(1, flugPos(f, 1)));
}
const angst = () => { if (!animeAn || zustand !== 'flug' || !flug || szene) return 0; const a = flugAusgang(); return a ? klemme((flugAnteil() - (a.u - 0.45)) / 0.45, 0, 1) : 0; };
// Der Ball rollt langsam aufs Loch zu und es wird knapp: Zeitlupe
function rolltHeiss() {
  if (!animeAn || zustand !== 'rollen' || !rollen || rollen.t < 0.25 || drama.heissT > 3.4) return false;
  const b = spieler[aktiv].ball, dx = loch.fahne.x - b.x, dy = loch.fahne.y - b.y, d = Math.hypot(dx, dy), v = Math.hypot(rollen.vx, rollen.vy);
  if (d > 1.7 || v < 0.02 || v > 4) return false;
  const vor = (dx * rollen.vx + dy * rollen.vy) / v, quer = Math.abs(dx * rollen.vy - dy * rollen.vx) / v;
  return vor > -0.12 && quer < 0.4 && (rollen.aura || v * v / (2 * REIBUNG.gruen) > vor - 0.5);
}
// So schnell läuft die Zeit gerade (1 = normal)
function dramaTempo() { return zustand === 'flug' ? (angst() > 0 ? 0.55 : 1) : zustand === 'rollen' && drama.heiss ? 0.38 : 1; }
function dramaSchritt(dt) {
  if (zustand === 'rollen') {
    drama.rollT += dt;
    if (!fern.an) drama.heiss = rolltHeiss();
    if (drama.heiss) { drama.heissT += dt; drama.herz -= dt; if (drama.herz <= 0) { drama.herz = Math.max(0.26, 0.6 - drama.heissT * 0.12); tonExtra('herz'); } }
  } else { drama.rollT = 0; drama.heiss = false; drama.heissT = 0; drama.herz = 0; }
  if (angst() > 0.45 && !drama.geschrien) { drama.geschrien = true; tonExtra(drama.ausgang.art === 'nah' ? 'aah' : 'schreck'); }
}
const ANGST_RUF = {
  wasser: [['Hm?', 'Moment …'], ['Nein …', 'Nicht da …'], ['NICHT INS WASSER!!', 'NEEEEIN!!', 'ER KANN NICHT SCHWIMMEN!!']], aus: [['Hm?', 'Öhm …'], ['Zurück!', 'Komm her!'], ['WOHIN?!', 'KOMM ZURÜÜÜCK!!', 'NEEEEIN!!']],
  baum: [['Oh.', 'Hm?'], ['Baum …', 'Baum. Baum!'], ['BAAAAUM!!', 'DUCK DICH!!', 'VORSICHT, HOLZ!!']], bunker: [['Hm?', 'Och …'], ['Nicht der Sand …', 'Bitte nicht …'], ['NICHT DER SAND!!', 'NEEEEIN!!', 'ALLES, NUR DAS NICHT!!']],
  nah: [['Oh?', 'Moment …'], ['Oh! OH!', 'Könnte es …?'], ['GEH REIN!!', 'JA! JAA!! JAAA!!', 'KOMM SCHON!!']],
};
const ROLL_RUF = ['KULLER …', 'ROLLT …', 'ROLLT NOCH …', 'IMMER NOCH …', 'HÖRT DER AUF?!', 'BREMSE?!', 'ER HAT ZEIT …', 'WEITER … WEITER …', 'ICH HOL MIR WAS ZU ESSEN'];
function zeichneDramaLive() {
  if (!animeAn || szene || film || !loch || !spieler[aktiv]) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const t = spielZeit, fig = figurVon(aktiv), k = angst();
  if (k > 0) {
    // Ein Comicfeld klemmt sich ins Bild und wächst, je näher das Unglück kommt
    const art = drama.ausgang.art, gut = art === 'nah', st = k < 0.25 ? 0 : k < 0.5 ? 1 : 2, w = Math.min(W * (0.32 + 0.26 * weich(k)), H * 0.42), h = w * 0.92, x = W - w * 0.97 * weich(k / 0.12) + 5, y = Math.max(RAND.oben + 8, H * 0.16);
    const p = [[x + w * 0.09, y], [W + 12, y - h * 0.05], [W + 12, y + h * 0.95], [x - w * 0.03, y + h]];
    g.save(); comicPfad(p); g.lineJoin = 'miter'; g.strokeStyle = TINTE; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
    g.save(); comicPfad(p); g.clip(); g.fillStyle = gut ? '#ff9d1f' : st === 2 ? '#c21f3a' : st ? '#6a2d9a' : '#3a4a8a'; g.fillRect(x - w, y - h, w * 3, h * 3); fokusLinien(x + w / 2, y + h * 0.45, h * 0.4, w * 1.4, 28, 'rgba(255,255,255,0.4)', Math.floor(t * 14) + 1);
    const z = st * 1.6; zeichneFratze(fig, gut ? (st === 2 ? 'schrei' : 'bang') : st === 2 ? 'entsetzt' : st ? 'schock' : 'bang', x + w * 0.52 + Math.sin(t * 61) * z, y + h * 0.4 + Math.cos(t * 47) * z, h * 0.27, t); g.restore();
    comicText(ANGST_RUF[art][st][schlagZaehler % ANGST_RUF[art][st].length], W - w * 0.5, y + h * 1.03, w * 0.17, { dreh: -0.05 + (st === 2 ? Math.sin(t * 40) * 0.02 : 0), breit: w * 0.9, oben: '#ffffff', unten: gut ? '#ffe36b' : st === 2 ? '#ff9a8a' : '#d8d0ff' }); g.restore();
  }
  if (zustand !== 'rollen') return;
  const b = spieler[aktiv].ball, q = schirmPunkt(b.x, b.y), lage = untergrund(loch, b.x, b.y), T = drama.rollT;
  if (!q) return;
  if (letzterPutt && (lage === 'gruen' || lage === 'vorgruen') && schlagZaehler % 2 && T > 0.35) {
    // Zwei Übereifrige wischen vor dem Ball her wie beim Curling
    const fp = schirmPunkt(loch.fahne.x, loch.fahne.y) || { x: q.x, y: q.y - 50 }, w = Math.atan2(fp.y - q.y, fp.x - q.x), nah = Math.hypot(fp.x - q.x, fp.y - q.y), s = klemme(Math.min(W, H) * 0.12, 38, 74), ein = weich((T - 0.35) / 0.25);
    if (nah > s * 0.7) for (const k2 of [-1, 1]) {
      const vor = Math.min(s * 0.75, nah * 0.6), bx = q.x + Math.cos(w) * vor, by = q.y + Math.sin(w) * vor, px = bx + k2 * s * (0.62 + (1 - ein) * 4) + Math.sin(t * 26 + k2) * 3, py = by + s * 0.28, hin = Math.sin(t * 26 + k2) * s * 0.13;
      zeichneZuschauer({ ph: k2, haar: k2 < 0 ? '#1c1530' : '#f0742c', hemd: k2 < 0 ? '#ffffff' : '#ff5a5a' }, px, py, s, t);
      g.lineCap = 'round'; g.beginPath(); g.moveTo(px - k2 * s * 0.12, py - s * 0.42); g.lineTo(bx + k2 * s * 0.12 + hin, by); g.strokeStyle = TINTE; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#d89a4a'; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.rect(bx + k2 * s * 0.12 + hin - s * 0.13, by - s * 0.05, s * 0.26, s * 0.11); g.strokeStyle = TINTE; g.lineWidth = 2.5; malVoll('#ffe36b');
      g.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 3; i++) { const ph = (t * 3 + i / 3) % 1; g.beginPath(); g.arc(bx + hin + k2 * ph * s * 0.4, by - ph * s * 0.25, 5 * (1 - ph) + 1, 0, ZWEI_PI); g.fill(); }
    }
    if (nah > s * 0.7) comicText('FEG FEG FEG!', klemme(q.x, W * 0.3, W * 0.7), Math.min(H * 0.8, q.y + s * 0.8), Math.min(W * 0.06, 26), { dreh: 0.05 + Math.sin(t * 24) * 0.03, oben: '#ffffff', unten: '#ffe36b' });
  } else if (T > 0.9 && !drama.heiss) {
    // Er rollt. Und rollt. Und rollt.
    const n = Math.floor((T - 0.9) / 0.85), v = (T - 0.9) / 0.85 - n, seite = q.x > W / 2 ? -1 : 1;
    g.save(); g.globalAlpha = Math.min(1, (1 - v) * 4); comicText(ROLL_RUF[n % ROLL_RUF.length], klemme(q.x + seite * W * 0.2, W * 0.28, W * 0.72), klemme(q.y - 30 - v * 14, H * 0.2, H * 0.8), Math.min(W * 0.055, 24) * (1 + n * 0.07), { dreh: seite * 0.07, oben: '#ffffff', unten: '#bfe6ff', breit: W * 0.52, gross: 1 + 0.6 * Math.exp(-v * 10) }); g.restore();
  }
  if (drama.heiss) {
    // Zeitlupe am Loch: Balken, die Augen des Spielers, darunter die der Zuschauer
    const e = weich(drama.heissT / 0.2), h = Math.min(H * 0.13, 110);
    fokusLinien(q.x, q.y, Math.min(W, H) * 0.3, Math.hypot(W, H), 36, `rgba(255,255,255,${0.4 * e})`, Math.floor(t * 12) + 1);
    zeichneAugenBand(H * 0.24, h, 0.2 * e, aktiv, 0, 'bang', t);
    comicText(['GEH …', 'GEH REIN …', 'BITTEBITTE …', 'KOMM SCHOOON!!'][Math.min(3, Math.floor(drama.heissT / 0.7))], W * 0.5, H * 0.24 + h * 0.75, Math.min(W * 0.1, 46), { dreh: -0.04 + Math.sin(t * 34) * 0.015, oben: '#fff36b', unten: '#ff5a1f', breit: W * 0.9 });
  }
}
