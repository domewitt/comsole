// LCD: kleine gemeinsame Grundlage für die Minispiele der CoMsole.
// Zeichnet ein grünes Taschenrechner-Display mit groben Pixeln, liest Controller, Tastatur und Touch
// und macht einfache Piepstöne. Jedes Spiel ruft LCD.spiel({...}) auf, siehe unten.
// Die Kartenpresse (spiele/presse.sh) legt diese Datei neben die index.html jeder Karte.
(() => {
  // ---------- Farben: 0 = aus (nur ein Schatten), 1 = halb, 2 = voll ----------
  const GRUND = '#c3d1a5', SCHATTEN = '#b6c498', HALB = '#7b8a60', VOLL = '#1b2416', GEHAEUSE = '#2b2c30';
  const FARBE = [SCHATTEN, HALB, VOLL];

  // ---------- Pixelschrift 3×5 ----------
  const ZEICHEN = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
    K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
    P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
    Z: '111001010100111', 'Ä': '101010101111101', 'Ö': '101010101101010', 'Ü': '101000101101111',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001',
    5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    ':': '000010000010000', '.': '000000000000010', '!': '010010010000010', '-': '000000111000000',
    '?': '110001010000010', '/': '001001010100100', '+': '000010111010000', ' ': '000000000000000',
  };

  // ---------- Bildspeicher ----------
  function bildspeicher(b, h) {
    const p = new Uint8Array(b * h);
    const g = {
      b, h, p,
      leer() { p.fill(0); },
      px(x, y, c = 2) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < b && y < h) p[y * b + x] = c; },
      rechteck(x, y, w, hh, c = 2) { for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) g.px(x + i, y + j, c); },
      rahmen(x, y, w, hh, c = 2) { for (let i = 0; i < w; i++) { g.px(x + i, y, c); g.px(x + i, y + hh - 1, c); } for (let j = 0; j < hh; j++) { g.px(x, y + j, c); g.px(x + w - 1, y + j, c); } },
      textBreite(s, gr = 1) { s = String(s); return s.length ? (s.length * 4 - 1) * gr : 0; },
      text(s, x, y, c = 2, gr = 1) {
        s = String(s).toUpperCase();
        for (const z of s) {
          const m = ZEICHEN[z] || ZEICHEN['?'];
          for (let i = 0; i < 15; i++) if (m[i] === '1') g.rechteck(x + (i % 3) * gr, y + ((i / 3) | 0) * gr, gr, gr, c);
          x += 4 * gr;
        }
      },
      textMitte(s, y, c = 2, gr = 1) { g.text(s, Math.round((b - g.textBreite(s, gr)) / 2), y, c, gr); },
      // Kasten mit freiem Inneren, z. B. für Meldungen über dem Spielfeld
      kasten(x, y, w, hh) { g.rechteck(x, y, w, hh, 0); g.rahmen(x, y, w, hh, 2); },
    };
    return g;
  }

  // ---------- Bildschirm ----------
  const leinwand = document.createElement('canvas');
  leinwand.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;touch-action:none;display:block';
  const stil = document.createElement('style');
  stil.textContent = `html,body{margin:0;height:100%;overflow:hidden;background:${GEHAEUSE};user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}`;
  document.head.appendChild(stil);

  function touchPad() {
    try { return [...(navigator.getGamepads?.() || [])].some((p) => p && /CoMsole Touch/.test(p.id)); } catch { return false; }
  }

  // Lässt Platz für das Touch-Steuerkreuz der CoMsole, damit es das Spielfeld nicht verdeckt
  function flaeche(B, H, cssB, cssH, pad) {
    let x = 0, y = 0, w = cssB, h = cssH;
    if (pad) { if (cssB > cssH) { x = 190; w = cssB - 380; } else h = cssH - 230; }
    w = Math.max(w, 60); h = Math.max(h, 60);
    let s = Math.min((w - 12) / B, (h - 12) / H);
    if (s >= 3) s = Math.floor(s);
    return { s, x: x + (w - B * s) / 2, y: y + (h - H * s) / 2 };
  }

  function male(ctx, g, f) {
    const { s, x, y } = f;
    const rand = Math.max(4, s * 0.8);
    ctx.fillStyle = '#1e1f22';
    rund(ctx, x - rand - 3, y - rand - 3, g.b * s + 2 * rand + 6, g.h * s + 2 * rand + 6, rand + 4);
    ctx.fillStyle = GRUND;
    rund(ctx, x - rand, y - rand, g.b * s + 2 * rand, g.h * s + 2 * rand, rand);
    const luecke = s >= 4 ? Math.max(1, Math.round(s * 0.12)) : 0, k = s - luecke;
    for (let c = 0; c < 3; c++) {
      if (c === 0 && s < 4) continue;
      ctx.fillStyle = FARBE[c];
      for (let j = 0; j < g.h; j++) for (let i = 0; i < g.b; i++) if (g.p[j * g.b + i] === c) ctx.fillRect(x + i * s, y + j * s, k, k);
    }
  }
  function rund(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); }

  // ---------- Eingabe ----------
  const TASTEN = {
    ArrowUp: 'hoch', w: 'hoch', W: 'hoch', ArrowDown: 'runter', s: 'runter', S: 'runter',
    ArrowLeft: 'links', a: 'links', A: 'links', ArrowRight: 'rechts', d: 'rechts', D: 'rechts',
    ' ': 'a', Enter: 'a', k: 'a', K: 'a', x: 'b', X: 'b', j: 'b', J: 'b', Shift: 'b', p: 'start', P: 'start',
  };
  const gehalten = new Set(), kanten = new Set();
  let padJetzt = new Set(), padVorher = new Set();
  addEventListener('keydown', (e) => {
    const n = TASTEN[e.key]; if (!n) return;
    e.preventDefault(); tonAn();
    if (!e.repeat) kanten.add(n);
    gehalten.add(n);
  });
  addEventListener('keyup', (e) => { const n = TASTEN[e.key]; if (n) gehalten.delete(n); });
  addEventListener('blur', () => gehalten.clear());

  function leseController() {
    const n = new Set();
    let pads = [];
    try { pads = [...(navigator.getGamepads?.() || [])]; } catch { /* keine */ }
    for (const p of pads) {
      if (!p) continue;
      const k = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (k(12) || ay < -0.5) n.add('hoch');
      if (k(13) || ay > 0.5) n.add('runter');
      if (k(14) || ax < -0.5) n.add('links');
      if (k(15) || ax > 0.5) n.add('rechts');
      if (k(0) || k(3)) n.add('a');
      if (k(1) || k(2)) n.add('b');
      if (k(9)) n.add('start');
    }
    return n;
  }

  // Touch: Wischen gibt Richtungen (je ein Schritt pro Wischstück), kurzes Tippen gibt A.
  // Bei touch: 'tipp' gibt jede Berührung sofort A (für Spiele mit nur einer Taste).
  let touchArt = 'wisch';
  const finger = new Map();
  leinwand.addEventListener('pointerdown', (e) => {
    e.preventDefault(); tonAn();
    if (touchArt === 'tipp') { kanten.add('a'); gehalten.add('a'); }
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY, gewischt: false });
    leinwand.setPointerCapture?.(e.pointerId);
  });
  leinwand.addEventListener('pointermove', (e) => {
    const f = finger.get(e.pointerId); if (!f || touchArt === 'tipp') return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y, T = 22;
    if (Math.abs(dx) >= T && Math.abs(dx) > Math.abs(dy)) { kanten.add(dx > 0 ? 'rechts' : 'links'); f.x += Math.sign(dx) * T; f.y = e.clientY; f.gewischt = true; }
    else if (Math.abs(dy) >= T && Math.abs(dy) > Math.abs(dx)) { kanten.add(dy > 0 ? 'runter' : 'hoch'); f.y += Math.sign(dy) * T; f.x = e.clientX; f.gewischt = true; }
  });
  for (const ende of ['pointerup', 'pointercancel']) leinwand.addEventListener(ende, (e) => {
    const f = finger.get(e.pointerId); finger.delete(e.pointerId);
    if (touchArt === 'tipp') { if (!finger.size) gehalten.delete('a'); return; }
    if (f && !f.gewischt && ende === 'pointerup') kanten.add('a');
  });

  const ein = {
    halten: (n) => gehalten.has(n) || padJetzt.has(n),
    gedrueckt: (n) => kanten.has(n) || (padJetzt.has(n) && !padVorher.has(n)),
    irgendwas: () => ['a', 'b', 'start'].some((n) => ein.gedrueckt(n)),
  };

  // ---------- Ton ----------
  let ac = null;
  function tonAn() {
    try {
      if (!ac) { const K = window.AudioContext || window.webkitAudioContext; if (K) ac = new K(); }
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    } catch { /* kein Ton */ }
  }
  function ton(f, dauer = 0.08, o = {}) {
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime + (o.nach || 0);
    const osz = ac.createOscillator(), lt = ac.createGain();
    osz.type = o.art || 'square';
    osz.frequency.setValueAtTime(f, t);
    if (o.bis) osz.frequency.exponentialRampToValueAtTime(o.bis, t + dauer);
    const v = o.laut ?? 0.06;
    lt.gain.setValueAtTime(v, t);
    lt.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    osz.connect(lt).connect(ac.destination);
    osz.start(t); osz.stop(t + dauer + 0.02);
  }

  // ---------- Rekord (localStorage ist je Karte getrennt, das macht die CoMsole) ----------
  function rekord(wert) {
    let r = 0;
    try { r = +localStorage.getItem('rekord') || 0; } catch { /* kein Speicher */ }
    if (wert > r) { r = wert; try { localStorage.setItem('rekord', String(r)); } catch { /* voll */ } }
    return r;
  }

  // ---------- Spiel starten ----------
  // LCD.spiel({ breite, hoehe, touch: 'wisch' | 'tipp', schritt(ein, bild), zeichne(g), titelbild(g) })
  // schritt läuft 60-mal pro Sekunde, zeichne einmal pro Bild. ?bild in der Adresse zeigt nur das Titelbild
  // (für die Kartenpresse).
  function spiel(def) {
    const go = () => {
      document.body.appendChild(leinwand);
      const ctx = leinwand.getContext('2d');
      touchArt = def.touch || 'wisch';
      const titelbild = new URLSearchParams(location.search).has('bild');
      const g = titelbild ? bildspeicher(66, 72) : bildspeicher(def.breite, def.hoehe);

      const groesse = () => {
        const dpr = window.devicePixelRatio || 1, w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
        if (leinwand.width !== w || leinwand.height !== h) { leinwand.width = w; leinwand.height = h; }
        return dpr;
      };
      const bildMalen = (pad) => {
        const dpr = groesse();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = GEHAEUSE; ctx.fillRect(0, 0, leinwand.width, leinwand.height);
        const f = flaeche(g.b, g.h, innerWidth, innerHeight, pad);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        male(ctx, g, f);
      };

      if (titelbild) {
        g.leer(); def.titelbild(g);
        const malen = () => bildMalen(false);
        malen(); addEventListener('resize', malen);
        return;
      }

      let zuletzt = performance.now(), rest = 0, bilder = 0;
      const lauf = (jetzt) => {
        rest += Math.min(250, jetzt - zuletzt); zuletzt = jetzt;
        while (rest >= 1000 / 60) {
          rest -= 1000 / 60;
          padJetzt = leseController();
          def.schritt(ein, bilder++);
          kanten.clear(); padVorher = padJetzt;
        }
        g.leer(); def.zeichne(g, bilder);
        bildMalen(touchPad());
        requestAnimationFrame(lauf);
      };
      requestAnimationFrame(lauf);
    };
    document.body ? go() : addEventListener('DOMContentLoaded', go);
  }

  window.LCD = { spiel, ton, rekord, bildspeicher };
})();
