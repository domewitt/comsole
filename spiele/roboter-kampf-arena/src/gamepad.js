// Controller (PS5 DualSense und andere mit Standard-Belegung): Sticks, Trigger, Tasten mit Flankenerkennung, Rumble.
// Der Browser meldet einen Controller erst, nachdem einmal eine Taste darauf gedrückt wurde.

export const KNOPF = { kreuz: 0, kreis: 1, quadrat: 2, dreieck: 3, l1: 4, r1: 5, l2: 6, r2: 7, create: 8, options: 9, l3: 10, r3: 11, hoch: 12, runter: 13, links: 14, rechts: 15, touchpad: 17 };
const TOTZONE = 0.14;

export class Pad {
  // nr: welcher Controller (0 = erster, 1 = zweiter) – für zwei Spieler an einem Rechner
  constructor(nr = 0) {
    this.nr = nr;
    this.jetzt = [];
    this.vorher = [];
    this.lx = this.ly = this.rx = this.ry = this.l2 = this.r2 = 0;
    this.verbunden = false;
    this.benutzt = false;
    this.name = 'Controller';
    this.roh = null;
  }

  // Einmal pro Bild aufrufen. Liefert false, wenn kein Controller da ist.
  poll() {
    const alle = navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected) : [];
    // Standard-Belegung zuerst, dann der Rest – so bleibt die Reihenfolge stabil
    const p = [...alle.filter((x) => x.mapping === 'standard'), ...alle.filter((x) => x.mapping !== 'standard')][this.nr];
    this.vorher = this.jetzt;
    if (!p) {
      this.verbunden = this.benutzt = false;
      this.jetzt = [];
      this.lx = this.ly = this.rx = this.ry = this.l2 = this.r2 = 0;
      this.roh = null;
      return false;
    }
    this.roh = p;
    this.verbunden = true;
    this.name = /dualsense|054c|playstation|wireless controller/i.test(p.id) ? 'PS5-Controller' : (p.id.split('(')[0].trim() || 'Controller');
    this.jetzt = p.buttons.map((b) => b.pressed || b.value > 0.5);
    // Runde Totzone, danach wieder auf 0..1 gestreckt – so gibt es keinen Sprung am Rand der Totzone
    const stick = (x, y) => {
      const m = Math.hypot(x, y);
      const k = m > TOTZONE ? Math.min(1, (m - TOTZONE) / (1 - TOTZONE)) / m : 0;
      return [x * k, y * k, m];
    };
    const [lx, ly, m] = stick(p.axes[0] || 0, p.axes[1] || 0);
    const [rx, ry, mr] = stick(p.axes[2] || 0, p.axes[3] || 0);
    this.lx = lx; this.ly = ly;
    this.rx = rx; this.ry = ry;
    const trigger = (i) => { const v = p.buttons[i]?.value || 0; return v > 0.06 ? v : 0; };
    this.l2 = trigger(KNOPF.l2);
    this.r2 = trigger(KNOPF.r2);
    this.benutzt = m > TOTZONE || mr > TOTZONE || this.jetzt.some(Boolean);
    return true;
  }

  an(i) { return !!this.jetzt[i]; }
  neu(i) { return !!this.jetzt[i] && !this.vorher[i]; }

  // stark/schwach 0..1, dauer in ms
  rumble(dauer, stark, schwach = stark) {
    const a = this.roh?.vibrationActuator;
    if (!a?.playEffect) return;
    try {
      a.playEffect('dual-rumble', { startDelay: 0, duration: dauer, strongMagnitude: Math.min(1, stark), weakMagnitude: Math.min(1, schwach) })?.catch?.(() => {});
    } catch { /* Controller ohne Rumble */ }
  }
}
