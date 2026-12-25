// Handys, die in der CoMsole „Nur Controller“ sind, zeigen handy.html: dieselbe Papier-Optik, die Faltungen als Knöpfe.
// Hier entsteht, was jedes Handy gerade zeigen soll. Laufen und Springen kommen von dort als gewöhnliches Gamepad (pad.platz).
export class Handys {
  constructor(runde, lage, tu) { this.r = runde; this.da = new Map(); this.uhr = 0; this.lage = lage; for (const p of runde.handys || []) runde.anHandy(p, { neu: 1 }); runde.beiHandy = (d, p) => { if (d.hallo) return this.da.get(p) ? 0 : this.da.set(p, ''); if (this.da.has(p)) { tu(p, d); this.uhr = 0; } }; }
  hat(platz) { return platz != null && this.da.has(platz) && (this.r.handys || []).includes(platz); }
  // Nur schicken, wenn sich etwas geändert hat
  zeige(ms, zeichen) {
    if (!this.da.size || (this.uhr -= ms) > 0) return; this.uhr = 60;
    for (const [p, alt] of this.da) { if (!this.hat(p)) { this.da.delete(p); continue; } const d = this.lage(p), t = JSON.stringify(d); if (t === alt) continue; this.da.set(p, t); this.r.anHandy(p, alt ? d : { ...d, Z: zeichen }); }
  }
}
