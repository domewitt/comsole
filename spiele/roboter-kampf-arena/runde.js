// Runde in der CoMsole: Fernsteuerung.
//
// Die Arena rechnet ihre 3D-Physik nur auf einem Gerät. In einer Runde (mehrere CoMsolen, siehe REGELN.md) spielt darum
// der Gastgeber (Platz 0) die Arena wie immer, und jedes andere Gerät wird zu einem Controller für ihn: Stick, Waffe,
// Aufrichten, Sprint, Schleichen, Modus, Steuerkreuz für die Menüs, dazu eine kleine Karte der Arena.
// Beim Gastgeber taucht jeder Gast als weiterer Controller auf (navigator.getGamepads), mit Standard-Belegung.
// Im Mehrspieler-Menü schaltet man ihn wie einen zweiten Controller dazu, der Rest der Arena merkt keinen Unterschied.
//
//   Gast → Gastgeber   funke { t: 'pad', k, a }      Knöpfe (Bitmaske nach Standard-Belegung) und linker Stick, 30-mal pro Sekunde
//   Gastgeber → Gast   funke { t: 's', … }           was gerade läuft, welchen Bot der Gast fährt, wo alle Bots stehen (5-mal pro Sekunde)
//                      sende { t: 'rumble', d, s }   Rütteln wie beim echten Controller
//
// Ohne Runde (oder allein in der Runde) tut diese Datei nichts.
(() => {
  'use strict';
  const runde = window.CoMsoleRunde;
  // Der Name, den sich ein Spieler in der Runde gegeben hat (ältere CoMsolen: Platz N, der Gastgeber heißt so)
  const spielerName = (p) => (runde && runde.namen && runde.namen[p]) || (p === 0 ? 'Gastgeber' : `Platz ${p + 1}`);
  const gastgeberName = () => (runde.namen && runde.namen[0]) || '';
  if (!runde) return;
  if (runde.ich === 0) gastgeber(); else { window.RKA_FERNSTEUERUNG = true; fernsteuerung(); }

  // ---------- Gastgeber: jeder Gast ist ein Controller ----------
  function gastgeber() {
    const fern = new Map();   // Platz → { knoepfe, achsen, zeit }
    const echt = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : () => [];
    const knopf = (an) => ({ pressed: an, touched: an, value: an ? 1 : 0 });
    navigator.getGamepads = () => {
      const liste = [...echt()];
      for (const [p, f] of [...fern].sort((a, b) => a[0] - b[0])) {
        liste.push({
          // Die Arena zeigt den Teil vor der Klammer als Namen des Controllers: der Name des Spielers aus der Runde
          id: `${spielerName(p)} · Fernsteuerung (CoMsole Platz ${p + 1})`, index: liste.length, connected: true, mapping: 'standard', timestamp: f.zeit,
          axes: f.achsen.slice(), buttons: Array.from({ length: 18 }, (_, i) => knopf(!!(f.knoepfe & (1 << i)))),
          vibrationActuator: { playEffect: (art, o = {}) => { runde.sende({ t: 'rumble', d: o.duration | 0, s: +(o.strongMagnitude || 0).toFixed(2) }, p); return Promise.resolve('complete'); } },
        });
      }
      return liste;
    };
    runde.beiDaten = (d, von) => {
      if (!d || d.t !== 'pad' || von === 0) return;
      const a = Array.isArray(d.a) ? d.a : [];
      fern.set(von, { knoepfe: d.k | 0, achsen: [kl(+a[0] || 0), kl(+a[1] || 0), 0, 0], zeit: performance.now() });
    };
    runde.beiSpielern = (spieler) => { for (const p of fern.keys()) if (!spieler.includes(p)) fern.delete(p); };

    // Was die Gäste auf ihrer Karte sehen
    setInterval(() => {
      if (!fern.size) return;
      const app = window.RKA_APP, arena = app && app.arena;
      const kampf = !!(arena && arena.laeuft);
      const bots = kampf ? (arena.bots || []).map((b) => {
        try {
          const { pos, quat } = b.pose();
          const yaw = Math.atan2(2 * (quat.w * quat.y + quat.x * quat.z), 1 - 2 * (quat.y * quat.y + quat.x * quat.x));
          return [r2(pos.x), r2(pos.z), r2(yaw), b.teamNr | 0, b.alive === false ? 0 : 1, b.mensch == null ? -1 : b.mensch];
        } catch { return null; }
      }).filter(Boolean) : [];
      const groesse = kampf && arena.halb ? r2(arena.halb) : 1.8;
      for (const p of fern.keys()) {
        // Welchen Menschen fährt dieser Gast? Sein Controller trägt seinen Platz im Namen.
        const m = kampf ? (arena.menschen || []).find((x) => x.pad && x.pad.roh && String(x.pad.roh.id).endsWith(`(CoMsole Platz ${p + 1})`)) : null;
        runde.funke({ t: 's', kampf, pause: !!(arena && arena.pause), mensch: m ? m.nr : -1, bots, g: groesse }, p);
      }
    }, 200);
  }

  // ---------- Gast: das Gerät wird zum Controller ----------
  function fernsteuerung() {
    const K = { waffe: 0, auf: 1, modus: 3, schleich: 4, sprint: 5, start: 9, hoch: 12, runter: 13, links: 14, rechts: 15 };
    const FARBEN = ['#3a86ff', '#ff3b4a', '#2ec27e', '#f6c343', '#a35cff', '#ff8a1f']; // Teamfarben wie in src/mehrspieler.js
    let knoepfe = 0, lx = 0, ly = 0, stand = null;
    const tasten = new Set();
    const css = `
      html, body { margin: 0; height: 100%; background: #14110e; color: #f2ece2; font: 600 15px/1.3 system-ui, -apple-system, sans-serif;
        overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
      body > *:not(#fern) { display: none !important; }
      #fern { position: fixed; inset: 0; display: grid; grid-template-rows: auto 1fr auto; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
      #fern header { padding: 10px 14px; display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
      #fern header b { color: #ff5a3c; letter-spacing: .04em; }
      #fern .lage { opacity: .85; text-align: right; }
      #fern canvas.karte { width: 100%; height: 100%; display: block; }
      #fern .pult { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 8px 12px 14px; height: 42vh; min-height: 220px; }
      #fern .stick { position: relative; border-radius: 18px; background: #221d18; border: 2px solid #3a322a; }
      #fern .stick i { position: absolute; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; background: #ff5a3c; left: 50%; top: 50%; box-shadow: 0 2px 0 #7a2a1a; }
      #fern .stick small { position: absolute; left: 0; right: 0; bottom: 8px; text-align: center; opacity: .5; }
      #fern .knoepfe { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      #fern button { font: inherit; color: inherit; border: 2px solid #3a322a; background: #221d18; border-radius: 14px; touch-action: none; }
      #fern button.an { background: #ff5a3c; border-color: #ff8a6c; color: #14110e; }
      #fern button.gross { grid-column: span 2; font-size: 20px; }
      #fern .kreuz { grid-column: span 2; display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
      @media (orientation: landscape) { #fern .pult { height: 46vh; } }`;
    const seite = () => {
      document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
      const f = document.createElement('div');
      f.id = 'fern';
      f.innerHTML = `<header><b>FERNSTEUERUNG</b><span class="lage">Verbinde …</span></header>
        <canvas class="karte"></canvas>
        <div class="pult">
          <div class="stick"><i></i><small>Fahren</small></div>
          <div class="knoepfe">
            <button class="gross" data-k="waffe">Waffe</button>
            <button data-k="sprint">Sprint</button><button data-k="schleich">Schleichen</button>
            <button data-k="auf">Aufrichten</button><button data-k="modus">Modus</button>
            <div class="kreuz"><button data-k="links">◀</button><button data-k="hoch">▲</button><button data-k="runter">▼</button><button data-k="rechts">▶</button><button data-k="start">☰</button></div>
          </div>
        </div>`;
      document.body.append(f);
      return f;
    };
    const start = () => {
      const f = seite();
      const lage = f.querySelector('.lage'), karte = f.querySelector('canvas.karte'), stick = f.querySelector('.stick'), knauf = stick.querySelector('i');
      // Knöpfe: halten = gedrückt
      for (const b of f.querySelectorAll('button[data-k]')) {
        const bit = 1 << K[b.dataset.k];
        const an = (e) => { e.preventDefault(); knoepfe |= bit; b.classList.add('an'); if (navigator.vibrate) try { navigator.vibrate(8); } catch { /* egal */ } };
        const aus = () => { knoepfe &= ~bit; b.classList.remove('an'); };
        b.addEventListener('pointerdown', an); b.addEventListener('pointerup', aus); b.addEventListener('pointercancel', aus); b.addEventListener('pointerleave', aus);
      }
      // Stick: der Daumen zieht den Knauf, volle Fahrt am Rand
      let finger = null;
      const zieh = (e) => {
        const r = stick.getBoundingClientRect(), rad = Math.min(r.width, r.height) * 0.38;
        let x = (e.clientX - r.left - r.width / 2) / rad, y = (e.clientY - r.top - r.height / 2) / rad;
        const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
        lx = x; ly = y; knauf.style.transform = `translate(${x * rad}px, ${y * rad}px)`;
      };
      stick.addEventListener('pointerdown', (e) => { e.preventDefault(); finger = e.pointerId; try { stick.setPointerCapture(finger); } catch { /* egal */ } zieh(e); });
      stick.addEventListener('pointermove', (e) => { if (e.pointerId === finger) zieh(e); });
      const los = (e) => { if (e.pointerId !== finger) return; finger = null; lx = ly = 0; knauf.style.transform = ''; };
      stick.addEventListener('pointerup', los); stick.addEventListener('pointercancel', los);
      document.addEventListener('contextmenu', (e) => e.preventDefault());
      // Tastatur am Gast-Gerät: WASD/Pfeile, Leertaste Waffe, R Aufrichten, Umschalt Sprint, C Schleichen, Q Modus, Enter Menü
      const TASTE = { ' ': 'waffe', r: 'auf', shift: 'sprint', c: 'schleich', q: 'modus', enter: 'start' };
      addEventListener('keydown', (e) => { tasten.add(e.key.toLowerCase()); if (TASTE[e.key.toLowerCase()] || e.key.startsWith('Arrow')) e.preventDefault(); });
      addEventListener('keyup', (e) => tasten.delete(e.key.toLowerCase()));
      addEventListener('blur', () => tasten.clear());

      // 30-mal pro Sekunde: Stand an den Gastgeber (Touch, Tastatur und ein echter Controller am Gast-Gerät zusammen)
      setInterval(() => {
        let k = knoepfe, x = lx, y = ly;
        for (const [t, n] of Object.entries(TASTE)) if (tasten.has(t)) k |= 1 << K[n];
        const h = (a, b) => (tasten.has(a) || tasten.has(b) ? 1 : 0);
        const tx = h('d', 'arrowright') - h('a', 'arrowleft'), ty = h('s', 'arrowdown') - h('w', 'arrowup');
        if (tx || ty) { const m = Math.hypot(tx, ty); x = tx / m; y = ty / m; }
        for (const [n, an] of [['hoch', ty < 0], ['runter', ty > 0], ['links', tx < 0], ['rechts', tx > 0]]) if (an) k |= 1 << K[n];
        try {
          for (const p of navigator.getGamepads ? navigator.getGamepads() : []) {
            if (!p || !p.connected) continue;
            p.buttons.forEach((b, i) => { if (i < 18 && (b.pressed || b.value > 0.5)) k |= 1 << i; });
            if (Math.hypot(p.axes[0] || 0, p.axes[1] || 0) > 0.14) { x = p.axes[0]; y = p.axes[1]; }
          }
        } catch { /* kein Controller */ }
        runde.funke({ t: 'pad', k, a: [r2(x), r2(y)] }, 0);
      }, 33);

      runde.beiDaten = (d, von) => {
        if (von !== 0 || !d) return;
        if (d.t === 's') stand = { ...d, zeit: performance.now() };
        if (d.t === 'rumble' && navigator.vibrate) try { navigator.vibrate(Math.min(400, d.d | 0)); } catch { /* egal */ }
      };
      runde.beiSpielern = (spieler) => { if (!spieler.includes(0)) stand = null; };

      // Karte der Arena: Draufsicht, alle Bots als Pfeile in Teamfarbe, der eigene mit Ring
      const g = karte.getContext('2d');
      const zeichne = () => {
        requestAnimationFrame(zeichne);
        const dpr = Math.min(2, devicePixelRatio || 1), w = karte.clientWidth, h = karte.clientHeight;
        if (karte.width !== Math.round(w * dpr) || karte.height !== Math.round(h * dpr)) { karte.width = Math.round(w * dpr); karte.height = Math.round(h * dpr); }
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
        const alt = !stand || performance.now() - stand.zeit > 2500;
        lage.textContent = alt ? `Warte auf ${gastgeberName() || 'den Gastgeber'} …`
          : !stand.kampf ? `${gastgeberName() || 'Der Gastgeber'} wählt den Kampf. Im Mehrspieler-Menü wirst du als Controller dazugeschaltet.`
          : stand.mensch < 0 ? 'Kampf läuft – du fährst diesmal nicht mit'
          : stand.pause ? 'Pause' : `Du fährst Spieler ${stand.mensch + 1}`;
        if (alt || !stand.kampf) return;
        const halb = stand.g || 1.8, s = Math.min(w, h) * 0.9 / (2 * halb), cx = w / 2, cy = h / 2;
        g.strokeStyle = '#3a322a'; g.lineWidth = 2; g.fillStyle = '#1b1713';
        g.fillRect(cx - halb * s, cy - halb * s, 2 * halb * s, 2 * halb * s); g.strokeRect(cx - halb * s, cy - halb * s, 2 * halb * s, 2 * halb * s);
        for (const [x, z, yaw, team, lebt, mensch] of stand.bots) {
          // Vorn ist beim Bot −z; die Kamera des Gastgebers schaut von +z, also oben = vom Bildschirm weg
          const px = cx + x * s, py = cy + z * s, r = Math.max(7, 0.16 * s);
          g.save(); g.translate(px, py); g.rotate(Math.atan2(-Math.cos(yaw), -Math.sin(yaw)));
          g.globalAlpha = lebt ? 1 : 0.35;
          g.fillStyle = FARBEN[team % FARBEN.length];
          g.beginPath(); g.moveTo(r * 1.4, 0); g.lineTo(-r, r); g.lineTo(-r, -r); g.closePath(); g.fill();
          g.restore();
          if (mensch === stand.mensch && mensch >= 0) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, r * 1.9, 0, 7); g.stroke(); }
        }
      };
      zeichne();
    };
    if (document.body) start(); else addEventListener('DOMContentLoaded', start);
  }

  function kl(v) { return Math.max(-1, Math.min(1, v)); }
  function r2(v) { return Math.round(v * 100) / 100; }
})();
