// Das Handy als Wasserspritze. Oberkante zum Bildschirm wie eine Taschenlampe.
//   Zuerst schießt man sich auf zwei Ecken ein. Daraus ergibt sich, wie groß der Bildschirm von hier aus wirkt,
//   und das Fadenkreuz sitzt da, wo das Handy wirklich hinzeigt, egal ob vom Schreibtisch oder vom Sofa.
//   Tippen oder halten = schießen · ‹ › = Waffe wechseln · Handy nach hinten reißen = Superwaffe · oben tippen = Mitte neu setzen (Drehsensoren driften)
// Ohne Drehsensor wird das Handy zum Tastfeld: wischen zielt, tippen spritzt, unten halten ist Dauerfeuer.
const Spritze = (() => {
  const ECKEN = [[.1, .16], [.9, .84]], VORHIN = 65; // Beim Tippen ruckt das Handy: Es gilt, wohin es kurz davor gezeigt hat
  const z = { x: .5, y: .5, haelt: false, stufe: 'aus', sensor: false }; // stufe: aus | warte | ecke1 | ecke2 | an
  let gier = null, nick = 0, roll = 0, eich = null, erste = null, verlauf = [], hinweis = '', meldung = null, druck = 0, treffer = 0, status = { p: 0, z: '', f: 0 }, wischer = new Map(), takt = 0, ruck = 0, los = 0, beiSchuss = () => {}, beiStufe = () => {}, beiFlut = () => {}, beiWechsel = () => {};
  const winkel = (a) => ((a % 360) + 540) % 360 - 180, rad = Math.PI / 180;
  // Ein-Euro-Filter: ruhig beim Stillhalten, flink beim Schwenken
  const filter = (ruhe, flink) => { let w = null, dw = 0, t0 = 0; const f = (v, t) => { if (w === null) { w = v; t0 = t; return v; } const dt = Math.max(.004, Math.min(.1, (t - t0) / 1000)), a = (g) => 1 / (1 + 1 / (6.283 * g * dt)); t0 = t; dw += ((v - w) / dt - dw) * a(1.2); w += (v - w) * a(ruhe + flink * Math.abs(dw)); return w; }; f.neu = () => (w = null); return f; };
  const fg = filter(2.2, .22), fn = filter(2.2, .22); let roh = 0;

  function beiLage(e) {
    if (e.alpha === null || e.beta === null || e.alpha === undefined) return;
    // Wohin zeigt die Oberkante? Als Richtung gerechnet, damit Verdrehen in der Hand nichts verschiebt
    const a = e.alpha * rad, b = e.beta * rad, g = Math.atan2(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b)) / rad, t = performance.now();
    if (gier === null) { roh = g; fg.neu(); fn.neu(); } else roh += winkel(g - roh);
    gier = fg(roh, t); nick = fn(Math.asin(klemm(Math.sin(b), -1, 1)) / rad, t); roll += (klemm(e.gamma || 0, -70, 70) - roll) * .2;
    verlauf.push([t, gier, nick]); while (verlauf.length > 2 && t - verlauf[0][0] > 260) verlauf.shift();
    if (!z.sensor) { z.sensor = true; if (z.stufe === 'warte' || z.stufe === 'an') { z.haelt = false; stufe('ecke1'); } } // auch wenn er sich erst später meldet
    if (eich) { const p = punkt(gier, nick); z.x = p[0]; z.y = p[1]; }
  }
  // Einmal kräftig nach hinten reißen löst die Flut aus. Das zählt nur, wenn sie voll ist, normales Schwenken bleibt weit darunter
  function beiRuck(e) {
    const a = e.acceleration, g = e.accelerationIncludingGravity, d = e.rotationRate; let k = 0; if (a && a.x !== null && a.x !== undefined) k = Math.hypot(a.x, a.y, a.z) / 17; else if (g && g.x !== null && g.x !== undefined) k = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.8) / 13;
    if (d && d.alpha !== null && d.alpha !== undefined) k = Math.max(k, Math.max(Math.abs(d.alpha), Math.abs(d.beta)) / 480); if (k >= 1) flute();
  }
  const vollLaut = () => status.f >= 1 && status.z === 'spiel';
  function flute() { if (z.stufe !== 'an' || !vollLaut() || performance.now() - ruck < 900) return; ruck = performance.now(); status.f = 0; los = 0; treffer = 1; sage((status.s0 || 'Flutwelle') + '!', '#d9f8ff'); Ton.effekt(status.s0 === 'Flutwelle' ? 'flut' : 'superwaffe'); try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch { /* egal */ } beiFlut(); }
  const vorhin = () => { const t = performance.now() - VORHIN; let l = verlauf[0]; for (const v of verlauf) if (v[0] <= t) l = v; return l; };
  const punkt = (g, n) => [klemm(.5 - (g - eich.g) / eich.breit, -.04, 1.04), klemm(.5 - (n - eich.n) / eich.hoch, -.04, 1.04)];
  function stufe(s) { z.stufe = s; beiStufe(s); }
  function an(schussFn, stufeFn, flutFn, wechselFn) { // aus einem Tipp heraus aufrufen, iOS fragt sonst nicht
    beiSchuss = schussFn; beiStufe = stufeFn; beiFlut = flutFn; beiWechsel = wechselFn; hinweis = ''; if (!an.hoert) { an.hoert = true; addEventListener('deviceorientation', beiLage); addEventListener('devicemotion', beiRuck); }
    stufe(z.sensor ? (eich ? 'an' : 'ecke1') : 'warte');
    const ohne = () => { if (z.stufe === 'warte') stufe('an'); };
    try { const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === 'function') { const frage = D.requestPermission(), M = window.DeviceMotionEvent; if (M && typeof M.requestPermission === 'function') M.requestPermission().catch(() => {}); frage.then((r) => setTimeout(ohne, r === 'granted' ? 1500 : 0)).catch(ohne); return; } } catch { /* dann Tastfeld */ }
    setTimeout(ohne, 900);
  }
  function neuEinschiessen() { eich = null; erste = null; hinweis = ''; stufe(z.sensor ? 'ecke1' : 'an'); }
  function mitte() { const v = vorhin(); if (!v || !eich) return; eich.g = v[1]; eich.n = v[2]; sage('Mitte gesetzt'); }
  function einschiessen() {
    const v = vorhin(); if (!v) return; druck = 1; Ton.effekt('spritz');
    if (z.stufe === 'ecke1') { erste = v; hinweis = ''; stufe('ecke2'); return; }
    const dg = erste[1] - v[1], dn = erste[2] - v[2], bx = ECKEN[1][0] - ECKEN[0][0], by = ECKEN[1][1] - ECKEN[0][1];
    if (dg < 4 || dg > 110 || dn < 2 || dn > 90) { hinweis = 'Das passte nicht zusammen. Nochmal von vorn:'; erste = null; stufe('ecke1'); return; }
    eich = { breit: dg / bx, hoch: dn / by, g: (erste[1] + v[1]) / 2, n: (erste[2] + v[2]) / 2 }; stufe('an'); Ton.effekt('voll');
  }
  function knall() { druck = 1; takt = 1 / (status.t || 3); if (status.z === 'spiel') Ton.schuss(status.w || 'spritze'); else Ton.effekt('spritz'); try { navigator.vibrate && takt > .04 && navigator.vibrate(takt < .15 ? 8 : takt > .5 ? 45 : 16); } catch { /* egal */ } }
  const wechselBei = (e) => (status.z === 'spiel' && status.v > 1 && Math.abs(e.clientY / innerHeight - .775) < .12 ? (e.clientX < innerWidth * .17 ? -1 : e.clientX > innerWidth * .83 ? 1 : 0) : 0);
  function schiesse(x, y) { knall(); beiSchuss(x, y); }
  // ---------- Finger ----------
  const obenBis = () => innerHeight * .17, unten = () => innerHeight * .62, tankBei = (e) => e.clientY > innerHeight * .2 && e.clientY < innerHeight * .56;
  function runter(e) {
    if (z.stufe === 'aus' || z.stufe === 'warte') return; if (z.stufe !== 'an') return einschiessen(); const we = wechselBei(e); if (we) { Ton.effekt('wechsel'); beiWechsel(we); return; }
    if (z.sensor && eich) { if (e.clientY < obenBis()) return mitte(); if (vollLaut() && tankBei(e)) return flute(); const v = vorhin(); z.hand = e.pointerId; z.haelt = true; return schiesse(...punkt(v[1], v[2])); }
    if (vollLaut() && tankBei(e)) return flute(); if (e.clientY > unten() || e.pointerType === 'mouse') { z.hand = e.pointerId; z.haelt = true; return schiesse(z.x, z.y); }
    if (wischer.size) schiesse(z.x, z.y); // zweiter Finger spritzt sofort
    wischer.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, weg: 0 });
  }
  function bewegt(e) {
    if (z.stufe !== 'an' || (z.sensor && eich)) return; if (e.pointerType === 'mouse') { z.x = klemm(e.clientX / innerWidth, 0, 1); z.y = klemm(e.clientY / innerHeight, 0, 1); return; }
    const w = wischer.get(e.pointerId); if (!w) return; const dx = e.clientX - w.x, dy = e.clientY - w.y; w.weg += Math.hypot(dx, dy); w.x = e.clientX; w.y = e.clientY; z.x = klemm(z.x + dx / innerWidth * 1.15, 0, 1); z.y = klemm(z.y + dy / innerWidth * 1.5, 0, 1);
  }
  function hoch(e) { if (z.hand === e.pointerId) { z.hand = null; z.haelt = false; } const w = wischer.get(e.pointerId); wischer.delete(e.pointerId); if (w && e.type === 'pointerup' && w.weg < 12 && e.timeStamp - w.t < 260 && !wischer.size) schiesse(z.x, z.y); }
  // ---------- Schritt ----------
  function schritt(dt) {
    los = Math.max(0, los - dt); druck = Math.max(0, druck - dt * 6); treffer = Math.max(0, treffer - dt * 2.2); if (meldung && (meldung.t -= dt) <= 0) meldung = null;
    if (z.stufe !== 'an') { z.haelt = false; return; } if (z.haelt && status.z === 'spiel' && (takt -= dt) <= 0) knall();
  }
  function sage(t, farbe = '#fff') { meldung = { text: t, farbe, t: 1.1 }; }
  const brumm = (l) => { try { navigator.vibrate && navigator.vibrate(l); } catch { /* egal */ } };
  function rueck(d) { // Antwort des Bildschirms auf einen Schuss
    if (d.a === 'treffer') { treffer = 1; sage('+' + d.p + (d.m > 1 ? '  (' + d.m + ' Möwen)' : ''), '#ffe27a'); Ton.effekt(d.s ? 'super' : 'ding'); } else if (d.a === 'flutvoll') { status.f = 1; Ton.effekt('flutvoll'); try { navigator.vibrate && navigator.vibrate([40, 60, 40]); } catch { /* egal */ } } else if (d.a === 'kiste') { sage(d.t, '#ffe27a'); Ton.effekt('kiste'); } else if (d.a === 'kreuz') { sage(d.t, '#ffe27a'); brumm([15, 25, 15, 25, 30]); } else if (d.a === 'allevoll') { status.g = 1; Ton.effekt('allevoll'); brumm([80, 60, 80]); } else if (d.a === 'mitreissen') { los = 1.7; Ton.effekt('mitreissen'); brumm([200, 60, 200, 60, 200]); } else if (d.a === 'warte') { los = 0; sage('Warte auf die anderen …', '#d9f8ff'); } else if (d.a === 'gemeinsam') { los = 0; status.g = 0; treffer = 1; sage(d.t, '#ffe27a'); brumm([300, 80, 300]); } else if (d.a === 'putz' && d.p) { sage('Sauber!', '#d9f8ff'); Ton.effekt('sauber'); }
  }
  // ---------- Bild ----------
  function male(k, dpr, zeit, farbe, name, verbunden) {
    const b = innerWidth, h = innerHeight, m = b / 2; k.setTransform(dpr, 0, 0, dpr, 0, 0); k.fillStyle = '#12324a'; k.fillRect(0, 0, b, h); k.fillStyle = farbe; k.globalAlpha = .16 + .4 * treffer; k.fillRect(0, 0, b, h); k.globalAlpha = 1;
    const T = (t, y, gr, f = '#fffaf0', art = 700, x = m) => { k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `${art} ${gr}px "Avenir Next",system-ui,sans-serif`; while (gr > 11 && k.measureText(t).width > b - 32) k.font = `${art} ${--gr}px "Avenir Next",system-ui,sans-serif`; k.fillStyle = f; k.fillText(t, x, y); };
    if (z.stufe === 'warte') { T('Warte auf den Drehsensor …', h / 2, 20); return; }
    if (z.stufe === 'ecke1' || z.stufe === 'ecke2') {
      const zwei = z.stufe === 'ecke2', q = Math.min(b * .7, h * .42), sx = m - q / 2, sy = h * .3, sh = q * .6; if (hinweis) T(hinweis, h * .1, 16, '#ffb39f'); T('Einschießen ' + (zwei ? '2' : '1') + ' von 2', h * .16, 17, '#fffaf0b0'); T(zwei ? 'Jetzt unten rechts' : 'Scheibe oben links', h * .21, 28, '#fffaf0', 800);
      form(k, '#5fb3ad', 6, (c) => c.roundRect(sx, sy, q, sh, 12)); form(k, '#8b6647', 6, (c) => { c.moveTo(sx - 16, sy + sh + 14); c.lineTo(sx + 2, sy + sh + 2); c.lineTo(sx + q - 2, sy + sh + 2); c.lineTo(sx + q + 16, sy + sh + 14); c.closePath(); });
      const e = ECKEN[zwei ? 1 : 0], r = 15 + 3 * Math.sin(zeit * 6), ex = sx + e[0] * q, ey = sy + e[1] * sh; form(k, farbe, 3, (c) => c.arc(ex, ey, r, 0, 7)); form(k, '#fffaf0', 0, (c) => c.arc(ex, ey, r * .6, 0, 7)); form(k, farbe, 0, (c) => c.arc(ex, ey, r * .3, 0, 7));
      const w = Math.atan2(ex - m, h * .8 - ey); k.save(); k.translate(m, h * .8); k.rotate(w); k.strokeStyle = '#fffaf080'; k.lineWidth = 3; k.setLineDash([7, 9]); k.lineDashOffset = -zeit * 30; k.beginPath(); k.moveTo(0, -56); k.lineTo(0, -h * .34); k.stroke(); k.setLineDash([]); form(k, '#fffaf0', 5, (c) => c.roundRect(-24, -46, 48, 92, 9)); form(k, farbe, 0, (c) => c.roundRect(-18, -36, 36, 70, 4)); k.restore();
      T('Oberkante des Handys draufhalten, dann tippen', h * .95, 16); return;
    }
    // Flut: Das Wasser steigt mit den Treffern und bleibt waagerecht, wenn man das Handy verdreht
    const flut = klemm(status.f || 0, 0, 1), laeuft = status.z === 'spiel', bereit = vollLaut(), tx = b * .16, tw = b * .68, ty = h * .215, th = h * .34, voll = Math.max(.05, flut); T(name, h * .055, 17, farbe, 800); T(status.z === 'laden' ? 'Laden' : status.z === 'spiel' || status.z === 'ende' ? String(status.p) : 'Bereit', h * .105, 40, '#fffaf0', 800);
    if (z.sensor) T('Zielt es daneben? Auf die Bildmitte zielen, hier tippen', h * .16, 12.5, '#fffaf090', 600);
    const puls = bereit ? 1 + .025 * Math.sin(zeit * 14) : 1, form1 = (c) => c.roundRect(tx, ty, tw, th, 34); k.save(); k.translate(m, ty + th / 2); k.scale(puls, puls); k.rotate(bereit ? .02 * Math.sin(zeit * 31) : 0); k.translate(-m, -ty - th / 2); form(k, '#0b2233', 0, form1); k.save(); k.beginPath(); form1(k); k.clip(); const spiegel = ty + th * (1 - voll * .94), neig = -Math.tan(klemm(z.sensor ? roll : 0, -50, 50) * rad) * .55;
    for (const [f, ph, hh] of [['#2f86a0', 0, 7], ['#5ad1e8', 1.7, 0]]) { k.fillStyle = f; k.beginPath(); for (let i = 0; i <= 16; i++) { const a = tx + tw * i / 16; k.lineTo(a, spiegel - hh + (a - m) * neig * Math.min(1, voll * 3) + Math.sin(zeit * (bereit ? 12 : 3) + i * .7 + ph) * (bereit ? 9 : 3.5)); } k.lineTo(tx + tw, ty + th + 5); k.lineTo(tx, ty + th + 5); k.fill(); }
    if (bereit) for (let i = 0; i < 12; i++) { const u = (zeit * 1.3 + i * .37) % 1; k.fillStyle = '#ffffffb0'; k.beginPath(); k.arc(tx + tw * ((i * .381) % 1), ty + th * (1 - u * voll), 4 + (i % 3) * 3, 0, 7); k.fill(); } k.restore();
    form(k, null, 7, form1); k.strokeStyle = '#ffffff40'; k.lineWidth = 8; k.lineCap = 'round'; k.beginPath(); k.moveTo(tx + 22, ty + 44); k.lineTo(tx + 22, ty + th * .6); k.stroke(); k.restore();
    if (bereit) { const g = Math.min(34, b * .082); T((status.s0 || 'Flut') + '!', ty + th * .3, Math.min(g * 1.5, tw * 1.45 / (status.s0 || 'Flut').length), '#fffaf0', 800); T(status.g ? 'Alle zusammen!' : 'Nach hinten reißen', ty + th * .52, g * .72, TINTE, 800); const u = zeit * 1.6 % 1; k.save(); k.globalAlpha = 1 - u; k.strokeStyle = '#fffaf0'; k.lineWidth = 9; k.lineJoin = 'round'; for (const q of [0, 26]) { k.beginPath(); k.moveTo(m - 30, ty + th * .82 + q * .6 - u * 18 + 14); k.lineTo(m, ty + th * .82 + q * .6 - u * 18 - 10); k.lineTo(m + 30, ty + th * .82 + q * .6 - u * 18 + 14); k.stroke(); } k.restore(); }
    else { T(status.s0 || 'Flutwelle', ty + th * .4, Math.min(26, tw * 1.6 / (status.s0 || 'Flutwelle').length), '#fffaf0', 800); T(Math.round(flut * 100) + ' %', ty + th * .55, 40, '#fffaf0', 800); }
    // Abzug
    const ay = h * .775, R = Math.min(b * .33, h * .15); form(k, '#0b2233', 0, (c) => c.ellipse(m, ay + 12, R, R, 0, 0, 7)); form(k, farbe, 6, (c) => c.arc(m, ay + 10 * druck, R, 0, 7)); k.fillStyle = '#ffffff50'; k.beginPath(); k.ellipse(m - R * .3, ay - R * .45 + 10 * druck, R * .36, R * .18, -.5, 0, 7); k.fill(); T(status.z === 'laden' ? 'Kaufen' : 'Halten', ay + 10 * druck, R * .34, TINTE, 800);
    if (laeuft && status.v > 1) for (const q of [-1, 1]) { const a = m + q * b * .425, r = b * .06; form(k, '#fffaf0', 5, (c) => c.roundRect(a - r, ay - h * .06, r * 2, h * .12, 12)); k.strokeStyle = TINTE; k.lineWidth = 6; k.lineCap = k.lineJoin = 'round'; k.beginPath(); k.moveTo(a - q * r * .35, ay - r * .7); k.lineTo(a + q * r * .35, ay); k.lineTo(a - q * r * .35, ay + r * .7); k.stroke(); }
    if (meldung) { k.globalAlpha = Math.min(1, meldung.t * 3); T(meldung.text, h * .595, 30, meldung.farbe, 800); k.globalAlpha = 1; }
    if (los > 0 && bereit) { k.fillStyle = zeit % .8 < .4 ? '#ffe27a' : '#ff5a3c'; k.fillRect(0, 0, b, h); T('JETZT', h * .4, 90, TINTE, 800); T('Reiß mit!', h * .54, 54, TINTE, 800); }
    T(!verbunden ? 'Suche den Bildschirm …' : status.z === 'pause' ? 'Pause' : status.z === 'laden' ? 'Draufzielen und tippen, halten kauft weiter' : !z.sensor ? (status.n0 ? status.n0 + ' · oben wischen zum Zielen' : 'Oben wischen: zielen · Knopf halten: schießen') : status.n0 || 'Tippen oder halten zum Schießen', h * .965, 15, '#fffaf0c0', 700);
  }
  return { z, ECKEN, an, aus() { z.stufe = 'aus'; z.haelt = false; wischer.clear(); z.hand = null; }, los() { wischer.clear(); z.hand = null; z.haelt = false; }, neuEinschiessen, runter, bewegt, hoch, schritt, rueck, flute, male, setzeStatus(s) { status = s; } };
})();
