// Das Handy als Sender. Halten wie eine Taschenlampe, Oberkante zum Bildschirm:
//   zielen = Fadenkreuz der eigenen Drohne · Daumen auflegen = senden · an Rätseln: Daumen seitlich = Ton stimmen
// Im Kampf stimmt sich die Drohne selbst ein. Den Klang spielt das Handy selbst.
const Sender = (() => {
  const z = { ax: .6, ay: .45, breite: 16, f: 300, s: 1, an: false };
  let mitte = null, lage = null, sensor = false, seit = 0, rueck = { laut: 1, fang: 0, delta: null, ziel: null }, finger = null, zielFinger = null, puls = 0;
  const NAMEN = { trichter: 'Trichter', glas: 'Glas', laerm: 'Lärmhorn', tor: 'Tor', floss: 'Tonfloß', kern: 'Kern' }, nameVonZiel = (n) => NAMEN[n] || (String(n).startsWith('arm') ? 'Antenne' : 'Störer');
  const raetsel = () => rueck.ziel !== null && !istStoerer(rueck.ziel); let pulsUhr = 0, stimmBis = 0;
  const winkel = (a) => ((a + 540) % 360) - 180;
  function beiLage(e) {
    if (e.alpha === null && e.beta === null) return;
    lage = { a: e.alpha || 0, b: e.beta || 0, g: e.gamma || 0 }; sensor = true;
    if (!mitte) mitte = { ...lage };
    // Oberkante zeigt nach vorn: Drehung um die Hochachse zielt seitlich, Neigung hoch und runter
    z.ax = klemm(.5 - winkel(lage.a - mitte.a) / 52, -.05, 1.05); z.ay = klemm(.5 - winkel(lage.b - mitte.b) / 36, -.05, 1.05);
  }
  async function erlauben() { // iOS fragt nur aus einem Tipp heraus
    addEventListener('deviceorientation', beiLage); // immer zuhören: Ohne Erlaubnis kommt einfach nichts, dann gilt das Zielfeld
    try { const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === 'function') await D.requestPermission(); } catch { /* dann eben mit dem Finger */ }
  }
  const zielFeld = () => ({ x: 20, y: innerHeight * .13, w: innerWidth - 40, h: innerHeight * .24 });
  function stimme(dx, dy, dt) { // langsam ziehen = fein, schnell = weit
    const v = Math.abs(dx) / Math.max(4, dt); z.f = klemm(z.f * (1 + dx * (.0005 + Math.min(.006, v * .0045))), F_MIN, F_MAX);
  }
  function zentriere() { mitte = lage && { ...lage }; z.ax = z.ay = .5; }
  function runter(e) {
    const q = zielFeld(); if (!sensor && e.clientY > q.y && e.clientY < q.y + q.h) { zielFinger = e.pointerId; bewegt(e); return; }
    if (sensor && e.clientY < innerHeight * .42) { zentriere(); return; } // Drehsensoren driften: Tipp oben setzt die Mitte neu
    if (finger === null) { finger = e.pointerId; stimme.x = e.clientX; stimme.y = e.clientY; stimme.t = e.timeStamp; z.an = true; }
  }
  function bewegt(e) {
    if (e.pointerId === zielFinger) { const q = zielFeld(); z.ax = klemm((e.clientX - q.x) / q.w, 0, 1); z.ay = klemm((e.clientY - q.y) / q.h, 0, 1); return; }
    if (e.pointerId !== finger) return;
    if (performance.now() < stimmBis) stimme(e.clientX - stimme.x, e.clientY - stimme.y, e.timeStamp - stimme.t); stimme.x = e.clientX; stimme.y = e.clientY; stimme.t = e.timeStamp;
  }
  function hoch(e) { if (e.pointerId === zielFinger) zielFinger = null; if (e.pointerId === finger) { finger = null; z.an = false; } }
  function klang() {
    const f = rueck.fang && Math.abs(rueck.fang - z.f) < 3 ? rueck.fang : z.f;
    return z.an && raetsel() ? { ich: [f, z.s * (rueck.fang ? .05 : rueck.laut ?? 1) * 1.1] } : {};
  }
  function male(x, dpr, zeit, farbe, name, verbunden, nurGrund) {
    const b = innerWidth, h = innerHeight, ton = tonFarbe(z.f), gut = rueck.delta !== null && Math.abs(rueck.delta) < .01 && z.an;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#10202b'); g.addColorStop(1, z.an ? `hsl(${ton} 60% ${16 + 14 * z.s}%)` : '#0d1720'); x.fillStyle = g; x.fillRect(0, 0, b, h); if (nurGrund) return;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = farbe; x.font = '800 20px "Avenir Next",sans-serif'; x.fillText(name, b / 2, h * .055);
    if (!sensor) { const q = zielFeld(); x.fillStyle = '#ffffff10'; x.beginPath(); x.roundRect(q.x, q.y, q.w, q.h, 16); x.fill(); x.strokeStyle = '#ffffff40'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#ffffff90'; x.font = '600 15px "Avenir Next",sans-serif'; x.fillText('Zielfeld: hier zeigen', b / 2, q.y + 18); x.strokeStyle = farbe; x.lineWidth = 4; x.beginPath(); x.arc(q.x + z.ax * q.w, q.y + z.ay * q.h, 14, 0, 7); x.stroke(); }
    else { x.fillStyle = '#ffffff70'; x.font = '600 14px "Avenir Next",sans-serif'; x.fillText('Zielt es daneben? Auf die Mitte zeigen und hier tippen', b / 2, h * .1); }
    const cx = b / 2, cy = h * .6, stoerer = rueck.ziel !== null && istStoerer(rueck.ziel), R = Math.min(b * .36, h * .2), wort = (t, y, g, f = '#fff') => { x.fillStyle = f; x.font = `800 ${Math.round(g)}px "Avenir Next",sans-serif`; x.fillText(t, cx, y); };
    if (raetsel()) { // Stimmscheibe: die Welle hat die Frequenz des Tons, der Punkt kreist mit der Schwebung
      const tempo = rueck.delta === null || !z.an ? 0 : klemm(rueck.delta, -8, 8); puls += tempo * .1; x.fillStyle = `hsl(${ton} 75% ${z.an ? 52 : 34}%)`; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
      x.save(); x.clip(); x.strokeStyle = '#ffffffd0'; x.lineWidth = 4; x.beginPath(); for (let a = -R; a <= R; a += 3) x.lineTo(cx + a, cy + Math.sin(a * z.f / 2600 + zeit * (z.an ? 16 : 2)) * R * .3); x.stroke(); x.restore();
      x.strokeStyle = gut ? '#9bffbf' : '#ffffff35'; x.lineWidth = gut ? 10 : 4; x.beginPath(); x.arc(cx, cy, R + 10, 0, 7); x.stroke(); if (tempo && !gut) { x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + Math.cos(puls) * (R + 10), cy + Math.sin(puls) * (R + 10), 9, 0, 7); x.fill(); }
      wort(Math.round(z.f) + ' Hz', cy + R + 44, 30); wort(nameVonZiel(rueck.ziel) + (gut ? ': passt!' : ''), h * .4 - 26, 22, '#f4ead2'); wort(z.an ? (rueck.delta ? (rueck.delta > 0 ? '◀ tiefer' : 'höher ▶') : '◀ seitlich ziehen ▶') : 'Daumen auflegen', cy + R + 78, 18, '#f4ead2c0');
    } else { // Kampf: ein großer Knopf in der Farbe der Drohne
      const f = stoerer && rueck.f ? `hsl(${tonFarbe(rueck.f)} 85% 58%)` : farbe, q = z.an ? 1 + .05 * Math.sin(zeit * 52) : 1; x.fillStyle = '#ffffff12'; x.beginPath(); x.arc(cx, cy, R * 1.18, 0, 7); x.fill(); x.fillStyle = f; x.globalAlpha = z.an ? 1 : .8; x.beginPath(); x.arc(cx, cy, R * q, 0, 7); x.fill(); x.globalAlpha = 1;
      x.strokeStyle = '#08141c'; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, R * .45, 0, 7); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(cx + u * R * .3, cy + v * R * .3); x.lineTo(cx + u * R * .68, cy + v * R * .68); } x.stroke();
      wort(!verbunden ? 'Suche den Bildschirm …' : rueck.kreuz && stoerer && z.an ? 'RESONANZ!' : stoerer ? nameVonZiel(rueck.ziel) + ' im Visier' : z.an ? 'kein Ziel' : 'Halten zum Senden', cy + R * 1.18 + 38, 23, rueck.kreuz && stoerer && z.an ? '#fff' : '#f4ead2');
    }
  }
  function schlage(dt) { pulsUhr -= dt; if (z.an && !raetsel() && pulsUhr <= 0) { pulsUhr = PULS; const t = rueck.ziel !== null && istStoerer(rueck.ziel); Ton.effekt('puls', t && rueck.f ? rueck.f : z.f, 1.2, t); if (t) { try { navigator.vibrate && navigator.vibrate(12); } catch { /* egal */ } } } }
  return { z, erlauben, zentriere, runter, bewegt, hoch, klang, male, puls: schlage, los() { finger = zielFinger = null; z.an = false; }, setzeRueck(r) { const neu = r.fang && !rueck.fang; rueck = r; if (raetsel()) stimmBis = performance.now() + 700; if (neu) { try { navigator.vibrate && navigator.vibrate(30); } catch { /* egal */ } } } };
})();
