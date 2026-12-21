// Prüfstand für die Zimmer von Fernlenker 3.0: rechnet alle Strecken eines Zimmers aus, prüft sie und zeichnet einen Plan.
// Aufruf: node werkzeug/fernlenker-zimmer/pruefe.mjs wohnzimmer [weitere …]   (ohne Angabe: alle Zimmer im Ordner)
// Schreibt <zimmer>.svg (Draufsicht und Höhenprofile) neben die Zimmerdatei und gibt Fehler und Warnungen aus.
// Exit-Code 1, wenn ein Zimmer Fehler hat. Die Regeln stehen in LIESMICH.md.
import { stuetzen } from './stuetzen.mjs';
import { zeichne } from '../../spiele/fernlenker/js/welten.js';
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const RAD = Math.PI / 180;
export const REGEL = {
  rMin: 9,            // kleinster Kurvenradius (Mitte der Fahrbahn); das Spiel glättet alles unter 8,5
  steigung: 0.4,      // steilste Auffahrt (Höhe / Länge, über 12 Einheiten gemessen), sonst kommen die Autos nicht hoch
  gefaelle: 0.45,     // gewünschtes Gefälle bergab
  sprungTief: 4.2,    // tiefste Kante nach unten: so hoch wie eine Schanze. Mehr ist eine Klippe, kein Sprung
  lichte: 7,          // so viel Platz muss zwischen zwei übereinanderliegenden Fahrbahnen sein
  bande: 2.6 + 1,     // Bande neben der Fahrbahn plus Luft
  schliessen: 0.6,    // so weit darf die Runde nach dem Zeichnen noch offen sein
  laenge: [480, 1200],// Länge einer Runde (das Oval ist ausgenommen)
  rand: 6,            // Abstand zur Wand
  drift: 10,          // so viele Driftkurven (90° oder mehr, Radius bis 25) braucht jede Strecke außer dem Oval
  bergab: 0.66,       // steiler bergab (über 12 gemessen) wirkt wie ein Absturz
  kies: 9,            // so breit ist ein Kiesbett neben der Fahrbahn
  kiesZahl: [1, 3],   // so viele Kiesbetten je Strecke (außer dem Oval); sonst überall Banden
  kiesAnteil: 0.2,    // höchstens dieser Anteil der Runde hat Kies statt Bande
};

// Driftkurven: aufeinanderfolgende Kurven in dieselbe Richtung zählen als eine Kurve
export function kurven(befehle) {
  const liste = []; let lauf = null;
  for (const b of befehle) {
    if (b[0] === 'k' || b[0] === 'w') {
      const sg = Math.sign(b[1]);
      if (lauf && lauf.sg === sg) { lauf.grad += b[1]; lauf.r = Math.min(lauf.r, b[2]); }
      else { lauf = { sg, grad: b[1], r: b[2] }; liste.push(lauf); }
    } else if (b[0] === 'g' || b[0] === 's' || b[0] === 'h' || b[0] === 'p' || b[0] === 'r') lauf = null;
  }
  return { alle: liste.length, drift: liste.filter((k) => Math.abs(k.grad) >= 85 && k.r <= 25).length };
}

// Strecke in Raumkoordinaten: Punkte [x, z, y, s]
export function rechne(str) {
  const r = zeichne(str.befehle);
  const { x: sx, z: sz, richtung = 0, hoehe = 0 } = str.start;
  const c = Math.cos(richtung * RAD), sn = Math.sin(richtung * RAD);
  let s = 0;
  const pk = r.punkte.map((p, i, a) => {
    if (i) s += Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]);
    return [sx + p[0] * c - p[1] * sn, sz + p[0] * sn + p[1] * c, hoehe + (p[2] || 0), s];
  });
  const L = s + Math.hypot(r.punkte[0][0] - r.punkte.at(-1)[0], r.punkte[0][1] - r.punkte.at(-1)[1]);
  // Kiesbetten: Seite bestimmen (0 = außen an der Kurve), Drehung im Bereich messen
  const N = pk.length, kurs = (i) => { const a = pk[(i - 1 + N) % N], b = pk[(i + 1) % N]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const kies = (r.kies || []).map(([a, b, seite]) => {
    const i0 = pk.findIndex((p) => p[3] >= a * L), i1 = Math.max(i0, pk.findLastIndex((p) => p[3] <= b * L));
    let dreh = 0; for (let i = i0; i < i1; i++) { let d = kurs(i + 1) - kurs(i); d = Math.atan2(Math.sin(d), Math.cos(d)); dreh += d; }
    return { a, b, i0, i1, dreh: dreh / RAD, seite: seite || (dreh >= 0 ? -1 : 1) };
  });
  return { ...r, pk, L, kies };
}

function radius(P, i) {
  const N = P.length, a = P[(i - 2 + N) % N], b = P[i], d = P[(i + 2) % N];
  const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bd = Math.hypot(d[0] - b[0], d[1] - b[1]), ad = Math.hypot(d[0] - a[0], d[1] - a[1]);
  const k = Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]));
  return (ab * bd * ad) / (2 * k + 1e-9);
}

export function pruefeZimmer(z) {
  const fehler = [], warn = [], info = [];
  const [B, T] = z.groesse;
  const ber = z.strecken.map((s) => ({ s, r: rechne(s) }));
  const ids = new Set();
  for (const { s, r } of ber) {
    const wo = `${s.id}:`;
    if (ids.has(s.id)) fehler.push(`${wo} id doppelt`); ids.add(s.id);
    if (r.fehler > REGEL.schliessen) fehler.push(`${wo} Runde schließt nicht (offen ${r.fehler.toFixed(2)}). Geraden ändern oder Winkel prüfen (Summe der Kurven: ${r.drehung}°, muss ±360 sein)`);
    if (Math.abs(r.hoeheEnde) > 0.01) fehler.push(`${wo} Höhe am Ende ${r.hoeheEnde} statt 0 (mit ['p', L, 0] zurück auf Starthöhe)`);
    if (s.art !== 'oval' && (r.L < REGEL.laenge[0] || r.L > REGEL.laenge[1])) warn.push(`${wo} Länge ${r.L.toFixed(0)} außerhalb ${REGEL.laenge.join('–')}`);
    const P = r.pk, N = P.length;
    // Radien
    let rmin = 1e9, rminBei = 0; for (let i = 0; i < N; i++) { const rr = radius(P, i); if (rr < rmin) { rmin = rr; rminBei = P[i][3]; } }
    if (rmin < REGEL.rMin * 0.9) fehler.push(`${wo} Kurve zu eng: Radius ${rmin.toFixed(1)} bei s=${rminBei.toFixed(0)} (mind. ${REGEL.rMin})`);
    else if (rmin < REGEL.rMin) warn.push(`${wo} Kurve knapp: Radius ${rmin.toFixed(1)} bei s=${rminBei.toFixed(0)}`);
    // Steigung (über 12 Einheiten gemessen). Steil bergab nur als Sprung.
    for (let i = 0; i < N; i++) {
      const a = P[i], b = P[(i + 4) % N], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = (b[2] - a[2]) / d;
      if (g > REGEL.steigung) { fehler.push(`${wo} zu steil bergauf (${(g * 100).toFixed(0)} %) bei s=${a[3].toFixed(0)}`); break; }
    }
    // Steil bergab ist als kurzer Sprung (Kante hinter einer Schanze) in Ordnung, als lange Rutschpartie nicht
    for (let i = 0, ab = 0, von = 0; i < N + 1; i++) {
      const a = P[i % N], b = P[(i + 1) % N], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = (a[2] - b[2]) / d;
      if (g > REGEL.bergab) { if (!ab) von = a[3]; ab += a[2] - b[2]; continue; }
      if (ab > REGEL.sprungTief) { warn.push(`${wo} steil bergab über ${ab.toFixed(0)} Höhe ab s=${von.toFixed(0)}: wirkt wie ein Absturz. Flacher machen oder als Sprung mit höchstens ${REGEL.sprungTief} Tiefe bauen`); break; }
      ab = 0;
    }
    const ku = kurven(s.befehle);
    if (s.art !== 'oval' && ku.drift < REGEL.drift) warn.push(`${wo} nur ${ku.drift} Driftkurven (90° oder mehr, Radius bis 25), gewünscht mindestens ${REGEL.drift}`);
    // Kiesbetten: nur an ein paar Stellen, sonst Banden
    const kl = r.kies.reduce((t, k) => t + (k.b - k.a) * r.L, 0);
    if (s.art !== 'oval' && (r.kies.length < REGEL.kiesZahl[0] || r.kies.length > REGEL.kiesZahl[1])) warn.push(`${wo} ${r.kies.length} Kiesbetten, gewünscht ${REGEL.kiesZahl.join('–')} (außen an den Kurven, wo man am ehesten rausfliegt; sonst Banden)`);
    if (kl > REGEL.kiesAnteil * r.L) warn.push(`${wo} ${(kl / r.L * 100).toFixed(0)} % der Runde mit Kies statt Bande, höchstens ${REGEL.kiesAnteil * 100} %`);
    for (const k of r.kies) if (Math.abs(k.dreh) < 45 && k.b - k.a > 0) warn.push(`${wo} Kiesbett ab s=${(k.a * r.L).toFixed(0)} liegt an einer fast geraden Stelle (Drehung ${k.dreh.toFixed(0)}°), gehört außen an eine Kurve`);
    // Sprünge nach unten messen
    for (let i = 0; i < N; i++) {
      const a = P[i], b = P[(i + 1) % N];
      if (a[2] - b[2] > REGEL.sprungTief) { fehler.push(`${wo} Absturz ${(a[2] - b[2]).toFixed(1)} tief bei s=${a[3].toFixed(0)} (höchstens ${REGEL.sprungTief})`); break; }
    }
    // Im Raum?
    for (const p of P) {
      const m = 5 + REGEL.rand + (s.breite || 10) / 2;
      if (p[0] < m || p[0] > B - m || p[1] < m || p[1] > T - m) { fehler.push(`${wo} ragt aus dem Raum bei (${p[0].toFixed(0)}, ${p[1].toFixed(0)})`); break; }
    }
    if (Math.max(...P.map((p) => p[2])) > z.decke - 12) fehler.push(`${wo} zu nah an der Decke`);
    info.push(`${s.id.padEnd(18)} ${s.art.padEnd(7)} Länge ${r.L.toFixed(0).padStart(4)}  Höhe ${Math.min(...P.map((p) => p[2])).toFixed(0)}…${Math.max(...P.map((p) => p[2])).toFixed(0)}  enger Radius ${rmin.toFixed(1)}  Kurven ${ku.alle}, davon Drift ${ku.drift}  Kies ${r.kies.length}`);
  }
  // Fahrbahnen, die sich zu nah kommen (in sich und untereinander)
  const alle = [];
  for (const [k, { s, r }] of ber.entries()) for (const p of r.pk) alle.push([k, p, (s.breite || 10) / 2, r.L]);
  const gemeldet = new Set();
  for (let a = 0; a < alle.length; a++) for (let b = a + 1; b < alle.length; b++) {
    const [ka, pa, ha, La] = alle[a], [kb, pb, hb] = alle[b];
    const dx = pa[0] - pb[0], dz = pa[1] - pb[1], nah = ha + hb + 2 * REGEL.bande;
    if (dx * dx + dz * dz > nah * nah) continue;
    if (ka === kb) { let ds = Math.abs(pa[3] - pb[3]); ds = Math.min(ds, La - ds); if (ds < nah * 2.2) continue; }
    const dy = Math.abs(pa[2] - pb[2]);
    if (dy < REGEL.lichte) {
      const name = ka === kb ? `${ber[ka].s.id} mit sich selbst` : `${ber[ka].s.id} und ${ber[kb].s.id}`;
      const key = name + Math.round(pa[0] / 20) + ',' + Math.round(pa[1] / 20);
      if (!gemeldet.has(key)) { gemeldet.add(key); fehler.push(`${name}: Fahrbahnen zu nah bei (${pa[0].toFixed(0)}, ${pa[1].toFixed(0)}), Höhenabstand ${dy.toFixed(1)} (mind. ${REGEL.lichte}, waagrecht mind. ${nah.toFixed(0)})`); }
    }
  }
  // Kiesbetten brauchen Platz: keine andere Fahrbahn und kein Möbel darin, nicht aus dem Raum
  for (const [k, { s, r }] of ber.entries()) for (const kz of r.kies) {
    const P = r.pk, N = P.length, halb = (s.breite || 10) / 2, gemeldetK = new Set();
    for (let i = kz.i0; i <= kz.i1; i++) {
      const p = P[i], a = P[(i - 1 + N) % N], b = P[(i + 1) % N], fx = b[0] - a[0], fz = b[1] - a[1], fl = Math.hypot(fx, fz) || 1;
      const rx = -fz / fl * kz.seite, rz = fx / fl * kz.seite, q = halb + REGEL.kies / 2;
      const gx = p[0] + rx * q, gz = p[1] + rz * q;
      if (gx < REGEL.rand || gx > B - REGEL.rand || gz < REGEL.rand || gz > T - REGEL.rand) { if (!gemeldetK.has('raum')) { gemeldetK.add('raum'); fehler.push(`${s.id}: Kiesbett ab s=${(kz.a * r.L).toFixed(0)} ragt aus dem Raum`); } }
      for (const [k2, { s: s2, r: r2 }] of ber.entries()) for (const p2 of r2.pk) {
        if (k2 === k) { let ds = Math.abs(p2[3] - p[3]); ds = Math.min(ds, r.L - ds); if (ds < 30) continue; }
        if (Math.abs(p2[2] - p[2]) >= REGEL.lichte) continue;
        if (Math.hypot(p2[0] - gx, p2[1] - gz) > REGEL.kies / 2 + (s2.breite || 10) / 2 + 1) continue;
        const key = s2.id; if (gemeldetK.has(key)) continue; gemeldetK.add(key);
        fehler.push(`${s.id}: Kiesbett ab s=${(kz.a * r.L).toFixed(0)} liegt auf der Fahrbahn von ${s2.id === s.id ? 'sich selbst' : s2.id} bei (${gx.toFixed(0)}, ${gz.toFixed(0)})`);
      }
      for (const m of z.moebel || []) {
        if (m.art === 'flach' || Math.abs(gx - m.x) > m.b / 2 || Math.abs(gz - m.z) > m.t / 2) continue;
        if (p[2] >= m.h - 0.5 || (m.art === 'tisch' && p[2] <= m.h - REGEL.lichte)) continue;
        if (gemeldetK.has(m.id)) continue; gemeldetK.add(m.id);
        fehler.push(`${s.id}: Kiesbett ab s=${(kz.a * r.L).toFixed(0)} steht in ${m.name || m.id}`);
      }
    }
  }
  // Möbel: auf der Platte fahren ist gut, durch die Platte nicht. Unter Tischen (art 'tisch') darf man durch, mit Luft.
  for (const { s, r } of ber) for (const m of z.moebel || []) {
    let schlimm = null;
    for (const p of r.pk) {
      const rand = (s.breite || 10) / 2;
      if (Math.abs(p[0] - m.x) > m.b / 2 + rand * 0.6 || Math.abs(p[1] - m.z) > m.t / 2 + rand * 0.6) continue;
      if (p[2] >= m.h - 0.5) continue; // obendrauf (oder drüber)
      if (m.art === 'tisch' && p[2] <= m.h - REGEL.lichte) continue; // drunter durch
      if (m.art === 'flach' && m.h <= 1.5) continue;
      schlimm = p; break;
    }
    if (schlimm) fehler.push(`${s.id}: fährt durch ${m.name || m.id} bei (${schlimm[0].toFixed(0)}, ${schlimm[1].toFixed(0)}), Höhe ${schlimm[2].toFixed(1)}, Möbel ${m.h} hoch`);
  }
  return { fehler, warn, info, ber };
}

// ---------- Plan als SVG ----------
const FARBEN = ['#e8453c', '#2d7fd0', '#2fa84f', '#e0a020', '#9b4fd0', '#d04f9b'];
export function svg(z, ber) {
  const [B, T] = z.groesse, sk = 900 / Math.max(B, T), w = B * sk, h = T * sk;
  const profilH = 90, gesamtH = h + 60 + ber.length * (profilH + 30);
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${w + 40}" height="${gesamtH}" font-family="sans-serif" font-size="11">`);
  o.push(`<rect width="100%" height="100%" fill="#fbfaf6"/>`);
  o.push(`<text x="20" y="18" font-size="15" font-weight="bold">${z.name} (${B} × ${T}, Decke ${z.decke})</text>`);
  o.push(`<g transform="translate(20,30)"><rect width="${w}" height="${h}" fill="#efe9dc" stroke="#555" stroke-width="2"/>`);
  for (let x = 0; x <= B; x += 50) o.push(`<line x1="${x * sk}" y1="0" x2="${x * sk}" y2="${h}" stroke="#0001"/>`);
  for (let y = 0; y <= T; y += 50) o.push(`<line x1="0" y1="${y * sk}" x2="${w}" y2="${y * sk}" stroke="#0001"/>`);
  for (const m of [...(z.moebel || [])].sort((a, b) => (b.art === 'flach') - (a.art === 'flach'))) { // Flaches (Teppich, Teich) zuerst, sonst verdeckt es Möbel
    const grau = Math.max(120, 225 - m.h * 3);
    o.push(`<rect x="${(m.x - m.b / 2) * sk}" y="${(m.z - m.t / 2) * sk}" width="${m.b * sk}" height="${m.t * sk}" rx="${(m.ecken || 0) * sk}" fill="rgb(${grau},${grau - 8},${grau - 20})" stroke="#666" ${m.art === 'tisch' ? 'stroke-dasharray="5 3"' : ''}/>`);
    o.push(`<text x="${m.x * sk}" y="${m.z * sk}" text-anchor="middle" fill="#333">${m.name || m.id}</text><text x="${m.x * sk}" y="${m.z * sk + 12}" text-anchor="middle" fill="#555" font-size="9">h ${m.h}</text>`);
  }
  // Kiesbetten (sandfarben, gepunktet) unter den Strecken
  for (const { s, r } of ber) for (const kz of r.kies) {
    const P = r.pk, N = P.length, q = (s.breite || 10) / 2 + REGEL.kies / 2, pts = [];
    for (let i = kz.i0; i <= kz.i1; i++) {
      const p = P[i], a = P[(i - 1 + N) % N], b = P[(i + 1) % N], fl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      pts.push(`${((p[0] - (b[1] - a[1]) / fl * kz.seite * q) * sk).toFixed(1)},${((p[1] + (b[0] - a[0]) / fl * kz.seite * q) * sk).toFixed(1)}`);
    }
    o.push(`<polyline fill="none" stroke="#d8c08a" stroke-width="${REGEL.kies * sk}" stroke-linecap="round" points="${pts.join(' ')}"/>`);
    o.push(`<polyline fill="none" stroke="#a08550" stroke-width="2" stroke-dasharray="1 4" points="${pts.join(' ')}"/>`);
  }
  // Strecken: zuerst die tiefen Stücke, damit Brücken oben liegen
  const segs = [];
  for (const [k, { s, r }] of ber.entries()) {
    const P = r.pk;
    for (let i = 0; i < P.length; i++) segs.push([P[i][2], k, P[i], P[(i + 1) % P.length], s]);
  }
  segs.sort((a, b) => a[0] - b[0]);
  for (const [y, k, a, b, s] of segs) {
    const hell = Math.min(1, Math.max(0, y / Math.max(10, z.decke * 0.5)));
    o.push(`<line x1="${a[0] * sk}" y1="${a[1] * sk}" x2="${b[0] * sk}" y2="${b[1] * sk}" stroke="#222" stroke-width="${(s.breite || 10) * sk + 2}" stroke-linecap="butt"/>`);
    o.push(`<line x1="${a[0] * sk}" y1="${a[1] * sk}" x2="${b[0] * sk}" y2="${b[1] * sk}" stroke="${FARBEN[k]}" stroke-opacity="${0.55 + 0.45 * hell}" stroke-width="${(s.breite || 10) * sk}" stroke-linecap="round"/>`);
  }
  for (const [k, { s, r }] of ber.entries()) {
    const P = r.pk, a = P[0], b = P[3];
    o.push(`<circle cx="${a[0] * sk}" cy="${a[1] * sk}" r="6" fill="#fff" stroke="#000" stroke-width="2"/>`);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    o.push(`<path d="M0,-5 L10,0 L0,5 z" fill="#000" transform="translate(${b[0] * sk},${b[1] * sk}) rotate(${ang})"/>`);
    o.push(`<text x="${a[0] * sk + 9}" y="${a[1] * sk - 8}" font-weight="bold" fill="${FARBEN[k]}" stroke="#fff" stroke-width="3" paint-order="stroke">${k + 1} ${s.name}</text>`);
  }
  o.push(`</g>`);
  // Höhenprofile
  let y0 = h + 60;
  const hMax = Math.max(z.decke * 0.6, ...ber.map(({ r }) => Math.max(...r.pk.map((p) => p[2])))) + 4;
  for (const [k, { s, r }] of ber.entries()) {
    const P = r.pk, xs = w / r.L, ys = profilH / hMax;
    o.push(`<g transform="translate(20,${y0})"><text y="-4" font-weight="bold" fill="${FARBEN[k]}">${k + 1} ${s.name}: Länge ${r.L.toFixed(0)}${s.vorbild ? ' · Vorbild: ' + s.vorbild : ''}</text>`);
    o.push(`<rect width="${w}" height="${profilH}" fill="#fff" stroke="#ccc"/>`);
    for (const m of [0, 15, 30, 45, 60]) if (m < hMax) o.push(`<line x1="0" x2="${w}" y1="${profilH - m * ys}" y2="${profilH - m * ys}" stroke="#0001"/><text x="${w + 3}" y="${profilH - m * ys + 3}" font-size="8" fill="#888">${m}</text>`);
    o.push(`<polyline fill="none" stroke="${FARBEN[k]}" stroke-width="2" points="${P.map((p) => `${(p[3] * xs).toFixed(1)},${(profilH - p[2] * ys).toFixed(1)}`).join(' ')}"/></g>`);
    y0 += profilH + 30;
  }
  o.push(`</svg>`);
  return o.join('\n');
}

// Gegenprobe zu stuetzen.mjs, absichtlich eigener Code: steht eine Stütze auf einer Fahrbahn oder in einer Bande?
export function pruefeStuetzen(z, ber, st) {
  const fehler = [];
  for (const [id, { liste }] of Object.entries(st)) for (const [x, zz, unten, oben, kx, kz] of liste) for (const { s, r } of ber) {
    // getragene Stelle auf der eigenen Strecke: die Rampe direkt davor und dahinter ist etwas tiefer und zählt nicht
    let hier = null; if (s.id === id) for (const p of r.pk) { const d = Math.hypot(p[0] - kx, p[1] - kz) + 3 * Math.abs(p[2] + 0.35 - 1.6 - oben); if (!hier || d < hier.d) hier = { d, s: p[3] }; }
    const nah = (p) => { if (!hier) return false; const ds = Math.abs(p[3] - hier.s); return Math.min(ds, r.L - ds) < 16; };
    const p = r.pk.find((p) => p[2] >= unten - 1 && p[2] < oben - 1 && !nah(p) && Math.hypot(p[0] - x, p[1] - zz) < (s.breite || 10) / 2 + 1.9 + 0.9);
    if (p) fehler.push(`${id}: Stütze bei (${x.toFixed(0)}, ${zz.toFixed(0)}) steht auf ${s.id}`);
  }
  return fehler;
}

// ---------- Aufruf ----------
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const namen = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(HIER).filter((f) => f.endsWith('.zimmer.mjs')).map((f) => f.replace('.zimmer.mjs', ''));
  let schlecht = false;
  for (const n of namen) {
    const z = (await import(pathToFileURL(join(HIER, `${n}.zimmer.mjs`)).href + '?' + Date.now())).default;
    const { fehler, warn, info, ber } = pruefeZimmer(z);
    const st = stuetzen(z, ber);
    fehler.push(...pruefeStuetzen(z, ber, st));
    info.push(`Stützen: ${Object.values(st).reduce((a, b) => a + b.liste.length, 0)}, größte Spannweite ohne Stütze ${Math.max(...Object.values(st).map((a) => a.luecke)).toFixed(0)}`);
    writeFileSync(join(HIER, `${n}.svg`), svg(z, ber));
    console.log(`\n== ${z.name} ==`); info.forEach((x) => console.log('  ' + x));
    warn.forEach((x) => console.log('  WARNUNG ' + x)); fehler.forEach((x) => console.log('  FEHLER  ' + x));
    console.log(fehler.length ? `  ${fehler.length} Fehler` : '  alles in Ordnung');
    if (fehler.length) schlecht = true;
  }
  process.exit(schlecht ? 1 : 0);
}
