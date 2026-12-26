/* Eine Tonspur (Stereo, 44,1 kHz), die auf dem Gerät liegt statt im Arbeitsspeicher. Ein Song von 7 Minuten sind entpackt über 600 MB,
   daran sterben Handys. Hier liegt er als Blob mit 16 Bit, gelesen wird immer nur das Stück, das gerade gebraucht wird. */
'use strict';
class Tonspur {
  constructor(blob, mass) { this.blob = blob; this.mass = mass; }
  get length() { return this.blob.size / 4; }
  static von([l, r], { voll = 1 } = {}) {   // voll: so groß ist Vollausschlag (1, oder 32768 bei rohen 16-Bit-Zahlen)
    return new Tonspur(Tonspur.packe(l, r, voll), Tonspur.miss(l, r, voll));
  }
  static packe(l, r, voll = 1) {
    const teile = [], n = l.length, S = 1 << 20;
    for (let a = 0; a < n; a += S) { const m = Math.min(S, n - a), y = new Int16Array(m * 2); for (let i = 0; i < m; i++) { y[2 * i] = Math.max(-1, Math.min(1, l[a + i] / voll)) * 32767; y[2 * i + 1] = Math.max(-1, Math.min(1, r[a + i] / voll)) * 32767; } teile.push(new Blob([y])); }
    return new Blob(teile);
  }
  // Wie laut ist die Spur (kraft), und wie laut die Stimme dort, wo sie singt (stimme)?
  static miss(l, r, voll = 1) { return Tonspur.fasse([Tonspur.fenster(l, r)], voll); }
  static fenster(l, r) {
    let q = 0, n = 0; for (let i = 0; i < l.length; i += 11) { q += (l[i] * l[i] + r[i] * r[i]) / 2; n++; }
    const w = []; for (let a = 0; a + 4410 <= l.length; a += 4410) { let s = 0; for (let i = a; i < a + 4410; i += 3) s += (l[i] * l[i] + r[i] * r[i]) / 2; w.push(Math.sqrt(s / 1470)); } return { q, n, w };
  }
  static fasse(teile, voll = 1) {
    const q = teile.reduce((s, x) => s + x.q, 0), n = teile.reduce((s, x) => s + x.n, 0), w = teile.flatMap((x) => x.w).sort((a, b) => b - a), oben = w[Math.floor(w.length * 0.05)] || 0, an = w.filter((x) => x > 0.25 * oben);
    return { kraft: Math.sqrt(q / (n || 1)) / voll, stimme: Math.sqrt(an.reduce((x, y) => x + y * y, 0) / (an.length || 1)) / voll };
  }
  static async ausTeilen(blobs) { const blob = new Blob(blobs), n = blob.size / 4, S = 4410 * 200, teile = []; for (let a = 0; a < n; a += S) teile.push(Tonspur.fenster(...await Tonspur.lies(blob, a, Math.min(S, n - a)))); return new Tonspur(blob, Tonspur.fasse(teile)); }
  static async lies(blob, a = 0, n = blob.size / 4 - a) {
    const x = new Int16Array(await blob.slice(a * 4, (a + n) * 4).arrayBuffer()), m = x.length >> 1, l = new Float32Array(m), r = new Float32Array(m); for (let i = 0; i < m; i++) { l[i] = x[2 * i] / 32768; r[i] = x[2 * i + 1] / 32768; } return [l, r];
  }
  // Der ganze Song als 16-Bit-Zahlen je Kanal: halb so groß wie mit Komma
  static async roh(blob) {
    const n = blob.size / 4, l = new Int16Array(n), r = new Int16Array(n), S = 1 << 20; for (let a = 0; a < n; a += S) { const x = new Int16Array(await blob.slice(a * 4, Math.min(n, a + S) * 4).arrayBuffer()); for (let i = 0; i < x.length >> 1; i++) { l[a + i] = x[2 * i]; r[a + i] = x[2 * i + 1]; } } return [l, r];
  }
  stueck(a, n) { return Tonspur.lies(this.blob, a, Math.min(n, this.length - a)); }
  alles() { return Tonspur.lies(this.blob); }
}
