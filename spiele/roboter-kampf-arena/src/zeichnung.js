// Technische Zeichnungen für den Planschrank (Storymodus): Werkzeuge zum Zeichnen (Linienarten nach Norm, Bemaßung,
// Schraffur, Bleistift- und Rotstift-Skizzen) und der Spieler, der ein Blatt Strich für Strich mit einem Stift aufbaut –
// im Takt von Hildes Erzählung. Jedes Element gehört zu einem Zeichenschritt (data-s); ein Schritt = ein Satz.
const NS = 'http://www.w3.org/2000/svg';

// Grundgerüst eines Blatts (A3 quer, 1260 × 891 = 3 px je mm): Filter für Papier, Bleistift und Stempel, der Stift
export function blattSvg() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 1260 891');
  svg.setAttribute('class', 'ps-blatt papier');
  svg.setAttribute('role', 'img');
  svg.innerHTML = `
    <defs>
      <filter id="ps-rau" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="t"/>
        <feDisplacementMap in="SourceGraphic" in2="t" scale="2.4"/>
      </filter>
      <filter id="ps-korn" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="2"/>
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0.55 0"/>
      </filter>
      <filter id="ps-wolken" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="3" seed="11"/>
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.25  0 0 0 0.35 0"/>
      </filter>
      <filter id="ps-stempel" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="korn"/>
        <feColorMatrix in="korn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="maske"/>
        <feComposite in="SourceGraphic" in2="maske" operator="in" result="fleckig"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9" result="w"/>
        <feDisplacementMap in="fleckig" in2="w" scale="2.5"/>
      </filter>
      <pattern id="ps-gitter" width="15" height="15" patternUnits="userSpaceOnUse">
        <path d="M15 0 H0 V15" fill="none" stroke="rgba(255,255,255,.07)" stroke-width=".6"/>
      </pattern>
    </defs>
    <rect class="grund" width="1260" height="891"/>
    <rect class="raster" width="1260" height="891" fill="url(#ps-gitter)"/>
    <rect class="flecken" width="1260" height="891" filter="url(#ps-wolken)" opacity=".18"/>
    <rect width="1260" height="891" filter="url(#ps-korn)" opacity=".14"/>
    <g class="ps-zeichnung"></g>
    <g class="ps-stempelplatz"></g>
    <g class="ps-stift" style="display:none; pointer-events:none">
      <g transform="rotate(28)">
        <ellipse cx="9" cy="-40" rx="7" ry="44" fill="rgba(0,0,0,.18)" transform="translate(6 4)"/>
        <polygon class="st-spitze" points="0,0 -4.2,-15 4.2,-15"/>
        <polygon class="st-mine" points="0,0 -1.5,-5.2 1.5,-5.2"/>
        <rect class="st-schaft" x="-4.2" y="-88" width="8.4" height="73" rx="1"/>
        <rect x="-4.2" y="-88" width="2.4" height="73" fill="rgba(255,255,255,.25)"/>
        <rect class="st-kappe" x="-4.4" y="-98" width="8.8" height="11" rx="1.5"/>
      </g>
    </g>`;
  return svg;
}

const r1 = (v) => Math.round(v * 10) / 10;
export const DASH = { v: [5, 2.6], m: [16, 3, 2, 3], hv: [7, 5], z: [14, 2.5, 2, 2.5, 2, 2.5] };

// Werkzeugkasten für ein Blatt: z.schritt(n) legt fest, zu welchem Satz die folgenden Striche gehören
export function werkzeuge(svg) {
  const ebene = svg.querySelector('.ps-zeichnung');
  const defs = svg.querySelector('defs');
  let S = 0, uid = 0, saat = 41;
  const z = {};
  z.zufall = (s) => { saat = s; };
  z.rnd = () => { saat |= 0; saat = (saat + 0x6d2b79f5) | 0; let t = Math.imul(saat ^ (saat >>> 15), 1 | saat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  z.schritt = (n) => { S = n; };
  z.id = () => `ps${uid++}_${Math.random().toString(36).slice(2, 6)}`;
  z.roh = (tag, a = {}, p = ebene) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) if (v != null) e.setAttribute(k, v); p.appendChild(e); return e; };
  const E = (tag, a, p = ebene) => { const e = z.roh(tag, a, p); e.dataset.s = S; return e; };
  z.L = (x1, y1, x2, y2, k = 'w', p) => E('line', { x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), class: k }, p);
  z.P = (d, k = 'w', p) => E('path', { d, class: k }, p);
  z.R = (x, y, w, h, k = 'w', rx, p) => E('rect', { x: r1(x), y: r1(y), width: r1(w), height: r1(h), rx, class: k }, p);
  z.K = (cx, cy, r, k = 'w', p) => E('circle', { cx: r1(cx), cy: r1(cy), r: r1(r), class: k }, p);
  z.T = (x, y, s, k = 't', a = {}, p) => { const e = E('text', { x: r1(x), y: r1(y), class: k, ...a }, p); e.textContent = s; return e; };
  z.F = (pts, k = 'f', p) => E('polygon', { points: pts.map((q) => q.map(r1).join(',')).join(' '), class: k }, p);
  z.zug = (pts, zu = false) => `M${pts.map((q) => q.map(r1).join(' ')).join(' L')}${zu ? ' Z' : ''}`;
  z.pfeil = (x, y, dx, dy, k = 'f', l = 9, b = 2.3) => {
    const n = Math.hypot(dx, dy); dx /= n; dy /= n;
    const bx = x - dx * l, by = y - dy * l;
    return z.F([[x, y], [bx - dy * b, by + dx * b], [bx + dy * b, by - dx * b]], k);
  };
  z.bemH = (x1, y1, x2, y2, yl, txt) => {
    const s1 = Math.sign(yl - y1) || 1, s2 = Math.sign(yl - y2) || 1;
    z.L(x1, y1 + 3 * s1, x1, yl + 4 * s1, 'n'); z.L(x2, y2 + 3 * s2, x2, yl + 4 * s2, 'n');
    const a = Math.min(x1, x2), b = Math.max(x1, x2);
    if (b - a >= 30) { z.L(a, yl, b, yl, 'n'); z.pfeil(a, yl, -1, 0); z.pfeil(b, yl, 1, 0); z.T((a + b) / 2, yl - 4, txt, 'tm'); }
    else { z.L(a - 16, yl, b + 16, yl, 'n'); z.pfeil(a, yl, 1, 0); z.pfeil(b, yl, -1, 0); z.T(b + 20, yl - 4, txt, 't'); }
  };
  z.bemV = (x1, y1, x2, y2, xl, txt) => {
    const s1 = Math.sign(xl - x1) || 1, s2 = Math.sign(xl - x2) || 1;
    z.L(x1 + 3 * s1, y1, xl + 4 * s1, y1, 'n'); z.L(x2 + 3 * s2, y2, xl + 4 * s2, y2, 'n');
    const a = Math.min(y1, y2), b = Math.max(y1, y2), m = (a + b) / 2;
    if (b - a >= 26) { z.L(xl, a, xl, b, 'n'); z.pfeil(xl, a, 0, -1); z.pfeil(xl, b, 0, 1); z.T(xl - 4, m, txt, 'tm', { transform: `rotate(-90 ${r1(xl - 4)} ${r1(m)})` }); }
    else { z.L(xl, a - 16, xl, b + 16, 'n'); z.pfeil(xl, a, 0, 1); z.pfeil(xl, b, 0, -1); z.T(xl - 4, a - 20, txt, 't', { transform: `rotate(-90 ${r1(xl - 4)} ${r1(a - 20)})` }); }
  };
  // Schraffur unter 45° (richtung 1 = /, -1 = \), auf eine Fläche zugeschnitten
  z.schraffur = (formen, [bx, by, bw, bh], abst = 5, richtung = 1) => {
    const id = z.id();
    const cp = z.roh('clipPath', { id }, defs);
    formen(cp);
    const g = z.roh('g', { 'clip-path': `url(#${id})` });
    for (let c = -bh; c < bw; c += abst * 1.4142) {
      if (richtung > 0) z.L(bx + c, by + bh, bx + c + bh, by, 'n sch', g);
      else z.L(bx + c, by, bx + c + bh, by + bh, 'n sch', g);
    }
  };
  z.skizzeRechteck = (x, y, w, h, k = 'h') => {
    const j = () => r1((z.rnd() - 0.5) * 2.6), o = 4;
    return z.P(`M${x - o + j()} ${y + j()} L${x + w + o + j()} ${y + j()} M${x + w + j()} ${y - o + j()} L${x + w + j()} ${y + h + o + j()} M${x + w + o + j()} ${y + h + j()} L${x - o + j()} ${y + h + j()} M${x + j()} ${y + h + o + j()} L${x + j()} ${y - o + j()}`, k);
  };
  z.glatt = (pts) => {
    const n = pts.length; let d = `M${pts[0].map(r1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1.map(r1)} ${c2.map(r1)} ${p2.map(r1)}`;
    }
    return d + 'Z';
  };
  z.kringel = (cx, cy, rx, ry, runden = 1.18) => {
    let d = ''; const N = 46;
    for (let i = 0; i <= N * runden; i++) {
      const t = -2.2 + (i / N) * 2 * Math.PI, f = 1 + 0.05 * Math.sin(i * 0.6) + (i / (N * runden)) * 0.1;
      d += `${i ? 'L' : 'M'}${r1(cx + rx * f * Math.cos(t))} ${r1(cy + ry * f * Math.sin(t))}`;
    }
    return d;
  };
  z.bruch = (a, b) => {
    const n = 5; let d = `M${a.map(r1)}`;
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny);
    for (let i = 1; i <= n; i++) {
      const t = i / n, mt = (i - 0.5) / n, amp = (i % 2 ? 1 : -1) * 3.5;
      d += ` Q${r1(a[0] + (b[0] - a[0]) * mt + (nx / l) * amp)} ${r1(a[1] + (b[1] - a[1]) * mt + (ny / l) * amp)} ${r1(a[0] + (b[0] - a[0]) * t)} ${r1(a[1] + (b[1] - a[1]) * t)}`;
    }
    return d;
  };
  // Bogen um (cx, cy) von Winkel a nach b (Grad, im Uhrzeigersinn auf dem Bildschirm)
  z.bogen = (cx, cy, r, a, b) => {
    const p = (w) => [cx + r * Math.cos((w * Math.PI) / 180), cy + r * Math.sin((w * Math.PI) / 180)];
    const [x1, y1] = p(a), [x2, y2] = p(b);
    return `M${r1(x1)} ${r1(y1)} A${r1(r)} ${r1(r)} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${r1(x2)} ${r1(y2)}`;
  };
  z.ansicht = (x, y, name, massstab, breite) => {
    z.T(x, y, name, 'tv');
    if (massstab) z.T(x + breite + 10, y, massstab, 't');
    z.L(x, y + 5, x + breite, y + 5, 'n');
  };
  return z;
}

// Rahmen mit Feldeinteilung und Schriftfeld nach DIN EN ISO 7200 (vereinfacht) – auf jedem Blatt gleich
export function rahmenUndSchriftfeld(z, f) {
  z.R(12, 12, 1236, 867, 'n');
  z.R(60, 30, 1170, 831, 'wr');
  for (let i = 1; i < 8; i++) { const x = 60 + i * 146.25; z.L(x, 12, x, 30, 'n'); z.L(x, 861, x, 879, 'n'); }
  for (let i = 0; i < 8; i++) { const x = 60 + (i + 0.5) * 146.25; z.T(x, 25, String(i + 1), 'tz'); z.T(x, 874, String(i + 1), 'tz'); }
  for (let j = 1; j < 6; j++) { const y = 30 + j * 138.5; z.L(12, y, 60, y, 'n'); z.L(1230, y, 1248, y, 'n'); }
  'ABCDEF'.split('').forEach((c, j) => { const y = 30 + (j + 0.5) * 138.5 + 4; z.T(36, y, c, 'tz'); z.T(1239, y, c, 'tz'); });
  z.L(645, 12, 645, 42, 'wr'); z.L(645, 849, 645, 879, 'wr'); z.L(12, 445.5, 72, 445.5, 'wr'); z.L(1218, 445.5, 1248, 445.5, 'wr');
  const aend = f.aenderungen || [['a', 'Erstausgabe', f.datum, 'H.']];
  const top = 741 - 30 * aend.length;
  z.R(690, top, 540, 861 - top, 'w');
  z.L(690, 741, 1230, 741, 'w'); z.L(690, 771, 1230, 771, 'n'); z.L(690, 831, 1230, 831, 'n');
  const feld = (x, y, label) => z.T(x + 4, y + 9, label, 'tl');
  aend.forEach(([idx, text, datum, name], i) => {
    const y = top + 30 * i;
    if (i) z.L(690, y, 1230, y, 'n');
    [720, 1010, 1110].forEach((x) => z.L(x, y, x, y + 30, 'n'));
    if (!i) { feld(690, y, 'Index'); feld(720, y, 'Änderung'); feld(1010, y, 'Datum'); feld(1110, y, 'Name'); }
    z.T(700, y + 24, idx, 't'); z.T(726, y + 24, text, f.rotAenderung && i ? 'rt klein' : 't'); z.T(1016, y + 24, datum, 't'); z.T(1116, y + 24, name, 't');
  });
  [830, 970, 1100].forEach((x) => z.L(x, 741, x, 771, 'n'));
  z.L(830, 771, 830, 831, 'n');
  [830, 970, 1100].forEach((x) => z.L(x, 831, x, 861, 'n'));
  feld(690, 741, 'Erstellt'); feld(830, 741, 'Geprüft'); feld(970, 741, 'Maßstab'); feld(1100, 741, 'Projektion');
  z.T(698, 766, 'Dome', 'ht'); z.T(824, 765, f.datum, 't', { 'text-anchor': 'end' });
  z.T(976, 765, f.massstab, 't');
  z.P('M1122 751 L1150 746 L1150 768 L1122 763 Z', 'n'); z.K(1184, 757, 10, 'n'); z.K(1184, 757, 4.5, 'n'); z.L(1114, 757, 1200, 757, 'm');
  const sechs = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i + Math.PI / 6; return [742 + 21 * Math.cos(a), 801 + 21 * Math.sin(a)]; });
  z.P(z.zug(sechs, true), 'w'); z.K(742, 801, 9, 'w'); z.K(742, 801, 15.5, 'n');
  z.T(772, 799, 'RKA', 'tg'); z.T(772, 813, 'Werkstatt Dome', 'tl');
  feld(830, 771, 'Benennung');
  z.T(840, 806, f.benennung, f.benennung.length > 24 ? 'ttitel schmal' : 'ttitel');
  z.T(840, 824, f.unter, 't');
  feld(690, 831, 'Zeichnungsnummer'); feld(830, 831, 'Werkstoff'); feld(970, 831, 'Stufe'); feld(1100, 831, 'Blatt');
  z.T(698, 855, f.nummer, 'tg'); z.T(838, 855, f.werkstoff, 't'); z.T(978, 855, `${f.stufe} von 100`, 't'); z.T(1108, 855, f.blatt, 'tg'); z.T(1222, 855, 'A3', 't', { 'text-anchor': 'end' });
  z.T(68, 852, 'Allgemeintoleranzen ISO 2768-m  ·  Maße in mm  ·  Kanten gebrochen', 'tl');
  return { geprueft: { x: 838, y: 766 } };
}

// =====================================================================
// Spieler: baut das Blatt Schritt für Schritt auf, ein Satz je Schritt
// =====================================================================
const weich = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const frame = () => new Promise((r) => requestAnimationFrame(r));
class Abbruch extends Error {}
const WERKZEUG = {
  tusche: { schaft: '#26282b', spitze: '#c9ced2', mine: '#111', kappe: '#3b3f44' },
  blei: { schaft: '#d9a441', spitze: '#e2c49b', mine: '#3a3a3a', kappe: '#b7bcc0' },
  rot: { schaft: '#b8322a', spitze: '#e2c49b', mine: '#b8322a', kappe: '#b7bcc0' },
};

export class BlattSpieler {
  // stimme(text) → Promise<{ dauer (s), play(), pause(), stop(), zeit() } | null>; untertitel(text) → Wort-Spans
  constructor(svg, { stimme, untertitel, spricht }) {
    this.svg = svg;
    this.ebene = svg.querySelector('.ps-zeichnung');
    this.defs = svg.querySelector('defs');
    this.stift = svg.querySelector('.ps-stift');
    this.stimme = stimme;
    this.untertitel = untertitel;
    this.spricht = spricht || (() => {});
    this.lauf = 0;
    this.pausiert = false;
    this.ton = null;
    this.bereit = false;
    this.uid = 0;
  }

  alle() { return [...this.ebene.querySelectorAll('[data-s]')]; }

  vorbereiten() {
    for (const el of this.alle()) {
      if (el.tagName === 'text') {
        const b = el.getBBox();
        const id = `pst${this.uid++}_${Math.random().toString(36).slice(2, 6)}`;
        const cp = document.createElementNS(NS, 'clipPath'); cp.setAttribute('id', id); this.defs.appendChild(cp);
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', b.x - 2); r.setAttribute('y', b.y - 3); r.setAttribute('width', 0); r.setAttribute('height', b.height + 6);
        cp.appendChild(r);
        el._clip = r; el._b = b; el._art = 'text';
        el.setAttribute('clip-path', `url(#${id})`);
        el._gewicht = b.width * 2.4;
      } else if (/\b(f|hf|rf)\b/.test(el.getAttribute('class') || '')) {
        el._art = 'fuellung'; el._gewicht = 30;
      } else {
        el._art = 'strich';
        el._len = el.getTotalLength();
        const k = el.classList;
        el._muster = DASH[[...k].find((c) => DASH[c])] || null;
        el._gewicht = el._len * (k.contains('sch') ? 0.1 : k.contains('k') ? 0.25 : k.contains('h') || k.contains('r') || k.contains('hv') ? 1.4 : 1);
      }
      el._m = null;
    }
    this.bereit = true;
  }

  zustand(el, p) {
    el.style.visibility = 'visible';
    if (el._art === 'text') el._clip.setAttribute('width', (el._b.width + 4) * p);
    else if (el._art === 'fuellung') el.style.opacity = p;
    else if (!el._muster) { el.style.strokeDasharray = `${el._len} ${el._len}`; el.style.strokeDashoffset = el._len * (1 - p); }
    else if (p >= 1) { el.style.strokeDasharray = el._muster.join(' '); el.style.strokeDashoffset = 0; }
    else {
      const ziel = el._len * p, m = el._muster, teile = []; let s = 0, i = 0;
      while (s < ziel) { const t = Math.min(m[i % m.length], ziel - s); teile.push(t); s += t; i++; }
      if (teile.length % 2 === 0) teile.push(0);
      teile.push(el._len + 10);
      el.style.strokeDasharray = teile.join(' '); el.style.strokeDashoffset = 0;
    }
  }

  verstecken(el) { el.style.visibility = 'hidden'; if (el._art === 'text') el._clip.setAttribute('width', 0); }

  spitze(el, p) {
    if (!el._m) el._m = this.svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
    let q;
    if (el._art === 'text') q = new DOMPoint(el._b.x + el._b.width * p, el._b.y + el._b.height * 0.72);
    else if (el._art === 'strich') { const pt = el.getPointAtLength(el._len * p); q = new DOMPoint(pt.x, pt.y); }
    else { const b = el.getBBox(); q = new DOMPoint(b.x + b.width / 2, b.y + b.height / 2); }
    return q.matrixTransform(el._m);
  }

  werkzeug(el) {
    const k = el.classList;
    const art = k.contains('r') || k.contains('rt') || k.contains('rf') ? 'rot' : k.contains('h') || k.contains('hv') || k.contains('ht') || k.contains('hf') ? 'blei' : 'tusche';
    const w = WERKZEUG[art];
    this.stift.querySelector('.st-schaft').setAttribute('fill', w.schaft);
    this.stift.querySelector('.st-spitze').setAttribute('fill', w.spitze);
    this.stift.querySelector('.st-mine').setAttribute('fill', w.mine);
    this.stift.querySelector('.st-kappe').setAttribute('fill', w.kappe);
  }

  stiftAuf(q) { this.stift.style.display = ''; this.stift.setAttribute('transform', `translate(${r1(q.x)} ${r1(q.y)})`); }

  async animiere(dauer, fn, id) {
    let t = 0, zuletzt = performance.now();
    while (t < dauer) {
      await frame();
      if (id !== this.lauf) throw new Abbruch();
      const jetzt = performance.now();
      if (!this.pausiert) t += jetzt - zuletzt;
      zuletzt = jetzt;
      fn(Math.min(1, t / dauer));
    }
    fn(1);
  }

  // Zeichenplan: Bündel aus Strichen, die gemeinsam entstehen (Schraffur, Bemaßung, kleine Details), mit Start und Dauer.
  // Das Zeichnen läuft im eigenen Takt, nicht im Takt der Stimme: das Blatt steht nach gut einem Drittel der Erzählzeit.
  plan(ziel) {
    const els = this.alle().sort((a, b) => +a.dataset.s - +b.dataset.s);
    const buendel = [];
    let akt = null;
    const art = (el) => {
      const k = el.classList;
      if (el.parentNode?.getAttribute?.('clip-path')) return 'g:' + (el.parentNode._gid ??= this.uid++);
      if (el._art === 'fuellung' || k.contains('n') || k.contains('k') || (el._art === 'strich' && el._len < 34)) return 'klein';
      if (el._art === 'text' && akt?.art === 'klein' && el._b.width < 90) return 'klein';
      return null;
    };
    for (const el of els) {
      const a = art(el), s = +el.dataset.s;
      if (a && akt && akt.art === a && akt.s === s && akt.els.length < 14) akt.els.push(el);
      else { akt = { art: a, s, els: [el] }; buendel.push(akt); }
    }
    // Eigendauer: Striche ~0,5 ms je Pixel, Text ~1,1 ms je Pixel Breite, mit Unter- und Obergrenzen
    const eigen = (el) => el._art === 'text' ? Math.min(650, Math.max(140, el._b.width * 1.1))
      : el._art === 'fuellung' ? 160 : Math.min(560, Math.max(90, el._len * 0.5));
    for (const b of buendel) {
      const lang = Math.max(...b.els.map(eigen));
      b.versatz = b.els.length > 1 ? Math.min(70, 420 / b.els.length) : 0;
      b.d = b.art?.startsWith('g:') ? Math.min(650, 260 + b.els.length * 18) : lang + b.versatz * (b.els.length - 1);
      b.eigen = b.els.map((el) => (b.art?.startsWith('g:') ? Math.min(380, eigen(el)) : eigen(el)));
    }
    // Zeitachse mit leichter Überlappung (der nächste Zug beginnt, wenn der vorige zu 80 % steht), Atempause zwischen Schritten
    let t = 0, sVor = 0;
    const summe = buendel.reduce((x, b) => x + b.d * 0.8, 0) + 260 * (buendel.at(-1)?.s ?? 0);
    const k = ziel && summe > ziel ? Math.max(0.55, ziel / summe) : 1;
    const zuege = [];
    for (const b of buendel) {
      if (b.s !== sVor) { t += 260; sVor = b.s; }
      b.els.forEach((el, i) => zuege.push({ el, t0: t + i * b.versatz * k, d: b.eigen[i] * k, s: b.s, b }));
      t += b.d * 0.8 * k;
    }
    return zuege;
  }

  // Zeichnet alle Züge auf einer gemeinsamen Uhr. Der Stift fährt nicht jede Linie nach: Er gleitet ruhig und etwas
  // verzögert dorthin, wo gerade gezeichnet wird – bei langen Einzelstrichen ungefähr mit, über Schraffuren und
  // Bemaßungen schwebt er über der Mitte des Bündels. Das Werkzeug wechselt er nur bei längeren Strichen.
  async zeichnen(zuege, id) {
    const ende = Math.max(0, ...zuege.map((z) => z.t0 + z.d));
    let i0 = 0, zuletzt = performance.now(), pos = null, sicht = 0;
    const mitte = (b) => {
      if (b.mitte) return b.mitte;
      const pts = b.els.map((el) => this.spitze(el, 0.5));
      return (b.mitte = { x: pts.reduce((a, q) => a + q.x, 0) / pts.length, y: pts.reduce((a, q) => a + q.y, 0) / pts.length });
    };
    await this.animiere(ende, (p) => {
      const t = p * ende, jetzt = performance.now(), dt = Math.min(0.05, (jetzt - zuletzt) / 1000);
      zuletzt = jetzt;
      let fuehrer = null;
      for (let i = i0; i < zuege.length; i++) {
        const z = zuege[i];
        if (z.t0 > t) break;
        if (z.q === 1) continue;
        const q = Math.min(1, (t - z.t0) / z.d);
        z.q = q;
        this.zustand(z.el, z.el._art === 'fuellung' ? q : weich(q));
        if (q < 1 && (!fuehrer || z.b !== fuehrer.b)) fuehrer = z;
      }
      while (i0 < zuege.length && zuege[i0].q === 1) i0++;
      if (this.pausiert) return;
      if (fuehrer) {
        const einzeln = fuehrer.b.els.length === 1;
        const ziel = einzeln ? this.spitze(fuehrer.el, fuehrer.el._art === 'fuellung' ? fuehrer.q : weich(fuehrer.q)) : mitte(fuehrer.b);
        if (einzeln && fuehrer.d > 220 && fuehrer.el !== this.spur) { this.werkzeug(fuehrer.el); this.spur = fuehrer.el; }
        // Gedämpfte Feder mit Tempolimit: kurze Wege folgt er fast sofort, über das Blatt zieht er einen weichen Bogen
        if (!pos) pos = { x: ziel.x, y: ziel.y, vx: 0, vy: 0 };
        const w = einzeln ? 11 : 7;
        for (let r = dt; r > 0; r -= 0.008) {
          const h = Math.min(0.008, r);
          pos.vx += (w * w * (ziel.x - pos.x) - 2 * w * pos.vx) * h;
          pos.vy += (w * w * (ziel.y - pos.y) - 2 * w * pos.vy) * h;
          const v = Math.hypot(pos.vx, pos.vy), max = 1500;
          if (v > max) { pos.vx *= max / v; pos.vy *= max / v; }
          pos.x += pos.vx * h; pos.y += pos.vy * h;
        }
        sicht = Math.min(1, sicht + dt * 4);
      } else sicht = Math.max(0, sicht - dt * 3);
      if (pos && sicht > 0) { this.stiftAuf(pos); this.stift.style.opacity = sicht; } else this.stift.style.display = 'none';
    }, id);
    zuege.forEach((z) => this.zustand(z.el, 1));
    this.stift.style.display = 'none';
    this.stift.style.opacity = '';
    this.spur = null;
    this.ebene.classList.add('ruhig');
  }

  // Ein Satz: Stimme abspielen, Untertitel Wort für Wort mitlaufen lassen
  async sprechen(text, id) {
    const ton = this.stimme ? await this.stimme(text) : null;
    if (id !== this.lauf) { ton?.stop(); throw new Abbruch(); }
    this.ton = ton;
    const dauer = ton?.dauer ? ton.dauer * 1000 + 150 : Math.max(4200, (text.length / 14) * 1000);
    const woerter = this.untertitel(text);
    this.spricht(true);
    ton?.play();
    try {
      await this.animiere(dauer, (p) => {
        const anteil = ton?.dauer ? Math.min(1, ton.zeit() / ton.dauer) : p;
        const zahl = Math.ceil(anteil * woerter.length);
        woerter.forEach((w, i) => w.classList.toggle('an', i < zahl));
      }, id);
    } finally { this.spricht(false); }
    woerter.forEach((w) => w.classList.add('an'));
  }

  // Hebt den Teil hervor, von dem Hilde gerade spricht (erst wenn das Blatt steht; Rahmen und Schriftfeld bleiben immer kräftig)
  fokus(n) {
    this.ebene.classList.toggle('fokus', n != null);
    for (const el of this.alle()) el.classList.toggle('im-fokus', n == null || +el.dataset.s === n || +el.dataset.s === 0);
  }

  // Spielt das Blatt ab; liefert true, wenn es vollständig gezeichnet und erzählt wurde (nicht abgebrochen)
  async abspielen(texte) {
    const id = ++this.lauf;
    this.pausiert = false;
    this.fokus(null);
    this.ebene.classList.remove('ruhig');
    this.alle().forEach((el) => this.verstecken(el));
    let steht = false, satz = 0;
    try {
      const zeichnen = this.zeichnen(this.plan(texte.length > 5 ? 26000 : 14000), id).then(() => { steht = true; if (satz > 0) this.fokus(satz); });
      const erzaehlen = (async () => {
        for (let n = 0; n < texte.length; n++) {
          satz = n;
          if (steht && n > 0) this.fokus(n);
          await this.sprechen(texte[n], id);
          if (n < texte.length - 1) await this.animiere(380, () => {}, id);
        }
      })();
      await Promise.all([zeichnen, erzaehlen]);
      this.fokus(null);
      return true;
    } catch (e) {
      if (!(e instanceof Abbruch)) throw e;
      return false;
    }
  }

  anhalten() {
    this.lauf++;
    this.ton?.stop();
    this.ton = null;
    this.stift.style.display = 'none';
    this.spricht(false);
  }

  allesZeigen(letzterText) {
    this.anhalten();
    this.fokus(null);
    this.alle().forEach((el) => this.zustand(el, 1));
    if (letzterText) this.untertitel(letzterText).forEach((s) => s.classList.add('an'));
  }

  pause(an) {
    this.pausiert = an;
    if (an) this.ton?.pause(); else this.ton?.play();
  }

  // Stempel nach dem Kampf: GEPRÜFT (Sieg) oder NACHARBEIT (Niederlage), dazu Hildes Kürzel im Feld „Geprüft“
  async stempeln({ sieg, stufe, datum, feld, text }) {
    const platz = this.svg.querySelector('.ps-stempelplatz');
    platz.innerHTML = '';
    const roh = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); p.appendChild(e); return e; };
    const aussen = roh('g', { transform: sieg ? 'translate(905 666) rotate(-8)' : 'translate(905 666) rotate(6)' }, platz);
    const g = roh('g', { class: 'ps-aufdruck', filter: 'url(#ps-stempel)', opacity: '.92' }, aussen);
    roh('rect', { x: -122, y: -36, width: 244, height: 72, rx: 6, class: 'stempel-tinte', 'stroke-width': 3.2 }, g);
    roh('rect', { x: -115, y: -29, width: 230, height: 58, rx: 3, class: 'stempel-tinte', 'stroke-width': 1.2 }, g);
    roh('text', { x: 0, y: 8, class: 'stempel-text', 'font-size': sieg ? 36 : 31, 'letter-spacing': sieg ? 6 : 3 }, g).textContent = sieg ? 'GEPRÜFT' : 'NACHARBEIT';
    roh('text', { x: 0, y: 23, class: 'stempel-text', 'font-size': 10.5, 'letter-spacing': 2 }, g).textContent = `STUFE ${stufe} · ${sieg ? 'SIEG' : 'NOCHMAL'} · ${datum}`;
    const id = ++this.lauf;
    const ton = this.stimme && text ? await this.stimme(text) : null;
    this.ton = ton;
    if (text) this.untertitel(text).forEach((s) => s.classList.add('an'));
    this.spricht(!!ton);
    ton?.play();
    if (sieg && feld) {
      await new Promise((r) => setTimeout(r, 420));
      const sig = roh('text', { x: feld.x, y: feld.y, class: 'rt' }, platz);
      sig.textContent = 'Dome ✓';
      sig.dataset.s = 0;
      const b = sig.getBBox();
      const cid = `pss${this.uid++}`;
      const cp = roh('clipPath', { id: cid }, this.defs);
      sig._clip = roh('rect', { x: b.x - 2, y: b.y - 3, width: 0, height: b.height + 6 }, cp);
      sig._b = b; sig._art = 'text';
      sig.setAttribute('clip-path', `url(#${cid})`);
      this.werkzeug(sig);
      try { await this.animiere(700, (p) => { this.zustand(sig, p); this.stiftAuf(this.spitze(sig, p)); }, id); } catch { /* abgebrochen */ }
      this.stift.style.display = 'none';
    }
    if (ton?.dauer) setTimeout(() => { if (this.ton === ton) this.spricht(false); }, ton.dauer * 1000);
    else this.spricht(false);
  }
}
