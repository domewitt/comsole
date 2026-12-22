// Controller (Gamepad-API, Standard-Belegung) und Tastatur. Jede Quelle ist ein möglicher Fahrer:
// 'tastatur', 'pad0', 'pad1', … Die Touch-Steuerung der CoMsole kommt als ganz normales Pad an.
//
// Im Rennen: Stick/Steuerkreuz lenkt, A oder Stick hoch = Gas, B oder Stick runter = Bremse/Rückwärts,
// X oder RB = Gegenstand (mit runter: nach hinten), LB = Gegenstand wegwerfen, Y = zurück auf die Strecke, START = Pause, SELECT = Kamera wechseln.
// Tastatur: Pfeile oder WASD, Leertaste = Gegenstand, Q = wegwerfen, R = zurück auf die Strecke, Esc/P = Pause, C = Kamera.
// Lenkung „Himmelsrichtung“: Stick/Pfeile zeigen die Fahrtrichtung im Bild, Gas kommt vom Stick, X (Tastatur) bremst.

// In einer Runde kann ein anderes Gerät (ein Handy) Controller für dieses Gerät sein: Quelle 'fern<Platz>'.
// Das Handy legt alles, was dort gedrückt wird, zu einem Controller zusammen (packen) und schickt es her (fernSetzen).

const TOT = 0.22;
const FERN_BITS = ['hoch', 'runter', 'links', 'rechts', 'a', 'b', 'x', 'y', 'start', 'weg'];
const r2 = (v) => Math.round(v * 100) / 100;
const kl = (v, lo = -1) => Math.max(lo, Math.min(1, +v || 0));
// Was sich aus Stick und Triggern ergibt (bei echtem Controller und bei der Fernsteuerung gleich)
const achsen = (ax, ay, rt, lt) => ({
  gasRT: rt, bremsLT: lt,
  lenkAchse: Math.abs(ax) > TOT ? Math.sign(ax) * ((Math.abs(ax) - TOT) / (1 - TOT)) : 0,
  gasAchse: Math.max(rt, ay < -0.35 ? Math.min(1, (-ay - 0.35) / 0.45) : 0),
  bremsAchse: Math.max(lt, ay > 0.45 ? Math.min(1, (ay - 0.45) / 0.4) : 0),
  stickHoch: ay < -0.35, stickRunter: ay > 0.45, stickX: ax, stickY: ay,
});

export class Eingabe {
  constructor() {
    this.tasten = new Set();
    this.kurz = new Set(); // seit dem letzten Bild gedrückt: zählt einmal, auch wenn die Taste schon wieder los ist
    this.vorher = new Map(); // Quelle -> Knöpfe des letzten Bilds (für „gerade gedrückt“)
    this.jetzt = new Map();
    this.wiederholen = new Map();
    this.fern = new Map(); // 'fern<Platz>' -> { roh, zeit, nr }
    this.puls = new Map(); // Knopf auf dem Bildschirm angetippt: zählt kurz als gedrückte Taste
    this.beiAktivitaet = null;
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(e.key)) e.preventDefault();
      this.tasten.add(e.code); this.kurz.add(e.code);
      this.beiAktivitaet?.();
    });
    addEventListener('keyup', (e) => this.tasten.delete(e.code));
    addEventListener('blur', () => this.tasten.clear());
    addEventListener('pointerdown', () => this.beiAktivitaet?.());
  }

  quellen() {
    const l = ['tastatur'];
    let pads = [];
    try { pads = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch { pads = []; }
    for (const p of pads) if (p && p.connected !== false) l.push('pad' + p.index);
    for (const q of this.fern.keys()) l.push(q);
    return l;
  }

  // Handy als Controller: Stand übernehmen. nr zählt hoch, damit ein verspäteter Funkspruch nichts zurückdreht.
  fernSetzen(q, p, nr = 0) {
    const alt = this.fern.get(q);
    if (!Array.isArray(p) || (alt && nr <= alt.nr)) return;
    const roh = {}, k = p[0] | 0;
    FERN_BITS.forEach((n, i) => { roh[n] = !!(k & (1 << i)); });
    Object.assign(roh, achsen(kl(p[1]), kl(p[2]), kl(p[3], 0), kl(p[4], 0)));
    roh.rad = p[5] ? 1 : 0; // das Handy wird als Lenkrad geneigt: lenkt immer wie im Auto
    this.fern.set(q, { roh, zeit: performance.now(), nr });
  }
  // Ein Knopf im Bild (z. B. „Wegwerfen“ auf dem Handy) wirkt wie eine kurz gedrückte Taste dieses Geräts
  tippen(taste, ms = 160) { this.puls.set(taste, performance.now() + ms); }

  fernNeu(q) { const f = this.fern.get(q); if (f) f.nr = 0; else this.fern.set(q, { roh: {}, zeit: 0, nr: 0 }); }
  lenkrad(q) { return !!(this.jetzt.get(q) || {}).rad; }
  fernWeg(q) { this.fern.delete(q); this.jetzt.delete(q); this.vorher.delete(q); }

  // Auf dem Handy: alle Quellen dieses Geräts als ein Controller, klein verpackt [Knöpfe, StickX, StickY, RT, LT]
  // lenk (-1..1): Das Handy ist ein Lenkrad, die Neigung ersetzt den Stick nach links und rechts.
  packen(lenk = null) {
    let k = 0, x = 0, y = 0, rt = 0, lt = 0;
    for (const q of this.quellen()) {
      if (q.startsWith('fern')) continue;
      const e = this.jetzt.get(q) || {};
      FERN_BITS.forEach((n, i) => { if (e[n]) k |= 1 << i; });
      if (Math.hypot(e.stickX || 0, e.stickY || 0) > Math.hypot(x, y)) { x = e.stickX || 0; y = e.stickY || 0; }
      rt = Math.max(rt, e.gasRT || 0); lt = Math.max(lt, e.bremsLT || 0);
    }
    if (lenk === null) return [k, r2(x), r2(y), r2(rt), r2(lt)];
    k &= ~12; // Steuerkreuz links/rechts zählt beim Lenkrad nicht
    return [k, r2(lenk ? Math.sign(lenk) * (TOT + Math.min(1, Math.abs(lenk)) * (1 - TOT)) : 0), r2(Math.abs(y) > 0.35 ? y : 0), r2(rt), r2(lt), 1];
  }

  pad(quelle) {
    try { const p = navigator.getGamepads()[+quelle.slice(3)]; return p && p.connected !== false ? p : null; } catch { return null; }
  }

  // Einmal pro Bild aufrufen: liest alle Quellen
  aktualisieren() {
    for (const q of this.quellen()) {
      const roh = this.roh(q);
      this.vorher.set(q, this.jetzt.get(q) || {});
      this.jetzt.set(q, roh);
      if (q !== 'tastatur' && Object.values(roh).some((v) => v === true)) this.beiAktivitaet?.();
    }
    this.kurz.clear();
  }

  roh(q) {
    if (q === 'tastatur') {
      const t = (...c) => c.some((k) => this.tasten.has(k) || this.kurz.has(k));
      return {
        hoch: t('ArrowUp', 'KeyW'), runter: t('ArrowDown', 'KeyS'), links: t('ArrowLeft', 'KeyA'), rechts: t('ArrowRight', 'KeyD'),
        a: t('Space', 'Enter', 'NumpadEnter'), b: t('Escape', 'Backspace', 'KeyX'), x: t('Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft'), y: t('KeyR'),
        lb: t('KeyQ'), rb: t('KeyE'),
        weg: t('KeyQ') || (this.puls.get('weg') || 0) > performance.now(),
        start: t('Escape', 'KeyP'), blick: t('KeyC'), lenkAchse: 0, gasAchse: 0, bremsAchse: 0,
      };
    }
    if (q.startsWith('fern')) { // schickt das Handy eine Sekunde nichts, steht alles still
      const f = this.fern.get(q);
      return f && performance.now() - f.zeit < 1000 ? f.roh : {};
    }
    const p = this.pad(q);
    if (!p) return {};
    const k = (i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
    const w = (i) => (p.buttons[i] ? p.buttons[i].value || (p.buttons[i].pressed ? 1 : 0) : 0);
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    return {
      hoch: k(12) || ay < -0.5, runter: k(13) || ay > 0.5, links: k(14) || ax < -0.5, rechts: k(15) || ax > 0.5,
      a: k(0), b: k(1), x: k(2) || k(5), y: k(3), weg: k(4), lb: k(4), rb: k(5), start: k(9), blick: k(8),
      ...achsen(ax, ay, w(7), w(6)),
    };
  }

  halten(q, taste) { return !!(this.jetzt.get(q) || {})[taste]; }
  gedrueckt(q, taste) { return !!(this.jetzt.get(q) || {})[taste] && !(this.vorher.get(q) || {})[taste]; }

  // Für Menüs: gedrückt oder beim Festhalten wiederholt (Steuerkreuz)
  menue(q, taste, dt) {
    if (this.gedrueckt(q, taste)) { this.wiederholen.set(q + taste, 0.38); return true; }
    if (!this.halten(q, taste)) return false;
    const r = (this.wiederholen.get(q + taste) ?? 0.38) - dt;
    if (r <= 0) { this.wiederholen.set(q + taste, 0.09); return true; }
    this.wiederholen.set(q + taste, r);
    return false;
  }

  // Richtung von Stick oder Steuerkreuz/Pfeilen: x nach rechts, y nach oben, m = Stärke 0..1
  richtung(q) {
    const e = this.jetzt.get(q) || {};
    let x = (e.rechts ? 1 : 0) - (e.links ? 1 : 0), y = (e.hoch ? 1 : 0) - (e.runter ? 1 : 0);
    const sx = e.stickX || 0, sy = -(e.stickY || 0), sl = Math.hypot(sx, sy);
    if (sl > TOT) { x = sx / sl; y = sy / sl; return { x, y, m: Math.min(1, (sl - TOT) / (0.9 - TOT)) }; }
    const l = Math.hypot(x, y);
    return l ? { x: x / l, y: y / l, m: 1 } : { x: 0, y: 0, m: 0 };
  }

  // Fahrbefehle einer Quelle (kompass: Richtungen lenken, Gas und Bremse nur über Knöpfe)
  fahren(q, autoGas, kompass = false) {
    const e = this.jetzt.get(q) || {};
    if (kompass) {
      const taste = q === 'tastatur';
      return {
        lenk: 0, gas: taste ? 0 : Math.max(e.a ? 1 : 0, e.gasRT || 0), bremse: taste ? (e.b ? 1 : 0) : Math.max(e.b ? 1 : 0, e.bremsLT || 0),
        feuer: this.gedrueckt(q, 'x'), rueck: false, zurueck: this.gedrueckt(q, 'y'), weg: this.gedrueckt(q, 'weg'),
      };
    }
    let lenk = (e.rechts ? 1 : 0) - (e.links ? 1 : 0);
    if (e.lenkAchse) lenk = e.lenkAchse;
    const taste = q === 'tastatur';
    let gas = taste ? (e.hoch ? 1 : 0) : Math.max(e.a ? 1 : 0, e.gasAchse || 0, e.hoch && !e.stickHoch ? 1 : 0);
    const bremse = taste ? (e.runter ? 1 : 0) : Math.max(e.b ? 1 : 0, e.bremsAchse || 0, e.runter && !e.stickRunter ? 1 : 0);
    if (autoGas && !bremse) gas = 1;
    return {
      lenk: Math.max(-1, Math.min(1, lenk)), gas, bremse,
      feuer: this.gedrueckt(q, 'x'), rueck: !!e.runter, zurueck: this.gedrueckt(q, 'y'), weg: this.gedrueckt(q, 'weg'),
    };
  }
}
