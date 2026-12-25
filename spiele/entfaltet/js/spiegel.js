// Dasselbe Bild auf zwei Geräten, wenn nur ein Männchen unterwegs ist: Der Gastgeber rechnet und schickt, was sich
// geändert hat. Der Gast rechnet nichts selbst, er legt den Stand auf seine eigene Kopie der Welt und zeichnet sie.
const AUS = new Set(['strecke', 'dinge', 'stuecke', 'fliesen', 'freund', 'auf', 'ereignis', 'leute', 'farbe', 'gast', 'plan', 'bloecke']);
const WEICH = ['x', 'y', 'dy', 'p', 'w', 'roll', 'dreh']; // Das gleitet zwischen zwei Nachrichten
const teile = k => ({ k, ...Object.fromEntries(k.dinge.l.map((d, i) => ['d' + i, d])), ...Object.fromEntries(k.stuecke.map((s, i) => ['s' + i, s])), ...Object.fromEntries(k.fliesen.map((f, i) => ['f' + i, f])) });
export class Spiegel {
  constructor(koerper) { this.k = koerper; this.alt = {}; this.t = this.ganz = 0; this.ereignis = []; this.ziel = []; this.ein = { x: 0, sprung: false, neu: false }; this.gesendet = ''; this.nr = this.letzte = this.uhr = 0; }
  // Verweise auf andere Teile der Welt reisen als Name, zum Beispiel die Kugel, die gerade getragen wird
  packe(v, namen, tief = 0) {
    if (typeof v === 'number') return Math.round(v * 1000) / 1000; if (v === null || v === undefined) return null; if (typeof v !== 'object') return typeof v === 'function' ? undefined : v;
    const n = namen.get(v); if (n) return { $: n }; if (tief > 2) return undefined; if (Array.isArray(v)) return v.map(q => this.packe(q, namen, tief + 1) ?? null); const o = {}; for (const i in v) { const q = this.packe(v[i], namen, tief + 1); if (q !== undefined) o[i] = q; } return o;
  }
  // ---------- Gastgeber: rund 25-mal in der Sekunde nur das, was neu ist
  schicke(dt, sende, mehr) {
    this.t += dt; this.ganz += dt; if (this.t < .04) return; this.t = 0; if (this.ganz > 4) { this.ganz = 0; this.alt = {}; } const T = teile(this.k), namen = new Map(Object.entries(T).map(([n, o]) => [o, n])), neu = {}; T.o = { an: this.k.dinge.an, zeit: this.k.dinge.zeit, knalle: this.k.dinge.knalle };
    for (const n in T) for (const i of Object.keys(T[n])) { if (n !== 'o' && AUS.has(i)) continue; const v = this.packe(T[n][i], namen); if (v === undefined) continue; const z = JSON.stringify(v), s = n + '.' + i; if (this.alt[s] === z) continue; this.alt[s] = z; (neu[n] ||= {})[i] = v; }
    sende({ a: 'w', w: neu, e: this.ereignis, ...mehr }); this.ereignis = [];
  }
  // ---------- Gast
  nimm(d) {
    const T = teile(this.k); T.o = this.k.dinge; const lies = v => v && typeof v === 'object' ? v.$ ? T[v.$] : Array.isArray(v) ? v.map(lies) : Object.fromEntries(Object.entries(v).map(([i, q]) => [i, lies(q)])) : v; this.ziel = this.ziel.filter(z => !(d.w[z.n] && z.i in d.w[z.n]));
    for (const n in d.w) for (const i in d.w[n]) { const o = T[n], v = lies(d.w[n][i]); if (!o) continue; if (WEICH.includes(i) && typeof v === 'number' && typeof o[i] === 'number' && Math.abs(v - o[i]) < 1.5) this.ziel.push({ n, o, i, v }); else o[i] = v; } this.ereignis.push(...d.e || []);
  }
  glaette(dt) { const f = 1 - Math.exp(-dt * 28); this.ziel = this.ziel.filter(z => { z.o[z.i] += (z.v - z.o[z.i]) * f; if (Math.abs(z.v - z.o[z.i]) > .002) return true; z.o[z.i] = z.v; return false; }); }
  // Was der Gast drückt, geht sofort zum Gastgeber. Ein Sprung hat eine Nummer, damit er auch bei verlorenen Paketen zählt
  drueckt(dt, e, funke) { if (e.sprungNeu) this.nr++; const z = [e.x, e.sprung ? 1 : 0, this.nr].join(); if (z === this.gesendet && (this.uhr += dt) < .08) return; this.gesendet = z; this.uhr = 0; funke({ a: 'l', e: [e.x, e.sprung ? 1 : 0, this.nr] }); }
  gedrueckt([x, s, n]) { this.ein.x = x; this.ein.sprung = !!s; if (n !== this.letzte) { this.letzte = n; this.ein.neu = true; } this.zuletzt = performance.now(); }
  get eingabe() { const e = this.ein; if (performance.now() - (this.zuletzt || 0) > 700) { e.x = 0; e.sprung = false; } return e; }
}
