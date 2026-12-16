// Controller (Gamepad-API, Standard-Belegung) und Tastatur. Jede Quelle ist ein möglicher Fahrer:
// 'tastatur', 'pad0', 'pad1', … Die Touch-Steuerung der CoMsole kommt als ganz normales Pad an.
//
// Im Rennen: Stick/Steuerkreuz lenkt, A oder Stick hoch = Gas, B oder Stick runter = Bremse/Rückwärts,
// X, LB oder RB = Gegenstand (mit runter: nach hinten), Y = zurück auf die Strecke, START = Pause.
// Tastatur: Pfeile oder WASD, Leertaste = Gegenstand, R = zurück auf die Strecke, Esc/P = Pause.

const TOT = 0.22;

export class Eingabe {
  constructor() {
    this.tasten = new Set();
    this.vorher = new Map(); // Quelle -> Knöpfe des letzten Bilds (für „gerade gedrückt“)
    this.jetzt = new Map();
    this.wiederholen = new Map();
    this.beiAktivitaet = null;
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(e.key)) e.preventDefault();
      this.tasten.add(e.code);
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
    return l;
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
  }

  roh(q) {
    if (q === 'tastatur') {
      const t = (...c) => c.some((k) => this.tasten.has(k));
      return {
        hoch: t('ArrowUp', 'KeyW'), runter: t('ArrowDown', 'KeyS'), links: t('ArrowLeft', 'KeyA'), rechts: t('ArrowRight', 'KeyD'),
        a: t('Space', 'Enter', 'NumpadEnter'), b: t('Escape', 'Backspace', 'KeyX'), x: t('Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft'), y: t('KeyR'),
        start: t('Escape', 'KeyP'), lenkAchse: 0, gasAchse: 0, bremsAchse: 0,
      };
    }
    const p = this.pad(q);
    if (!p) return {};
    const k = (i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
    const w = (i) => (p.buttons[i] ? p.buttons[i].value || (p.buttons[i].pressed ? 1 : 0) : 0);
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    return {
      hoch: k(12) || ay < -0.5, runter: k(13) || ay > 0.5, links: k(14) || ax < -0.5, rechts: k(15) || ax > 0.5,
      a: k(0), b: k(1), x: k(2) || k(4) || k(5), y: k(3), start: k(9),
      lenkAchse: Math.abs(ax) > TOT ? Math.sign(ax) * ((Math.abs(ax) - TOT) / (1 - TOT)) : 0,
      gasAchse: Math.max(w(7), ay < -0.35 ? Math.min(1, (-ay - 0.35) / 0.45) : 0),
      bremsAchse: Math.max(w(6), ay > 0.45 ? Math.min(1, (ay - 0.45) / 0.4) : 0),
      stickHoch: ay < -0.35, stickRunter: ay > 0.45,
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

  // Fahrbefehle einer Quelle
  fahren(q, autoGas) {
    const e = this.jetzt.get(q) || {};
    let lenk = (e.rechts ? 1 : 0) - (e.links ? 1 : 0);
    if (e.lenkAchse) lenk = e.lenkAchse;
    const taste = q === 'tastatur';
    let gas = taste ? (e.hoch ? 1 : 0) : Math.max(e.a ? 1 : 0, e.gasAchse || 0, e.hoch && !e.stickHoch ? 1 : 0);
    const bremse = taste ? (e.runter ? 1 : 0) : Math.max(e.b ? 1 : 0, e.bremsAchse || 0, e.runter && !e.stickRunter ? 1 : 0);
    if (autoGas && !bremse) gas = 1;
    return {
      lenk: Math.max(-1, Math.min(1, lenk)), gas, bremse,
      feuer: this.gedrueckt(q, 'x'), rueck: !!e.runter, zurueck: this.gedrueckt(q, 'y'),
    };
  }
}
