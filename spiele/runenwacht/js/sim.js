// Die Spielregeln ohne Grafik: Gegner, Türme, Held, Effekte, Kombinationen, Welteffekte.
// Läuft auch in Node (werkzeug/runenwacht-pruefstand) und später beim Gastgeber einer Runde.
// Alles Sichtbare meldet die Simulation als Ereignis in `ereignisse`.
import { WELTEN, LINIEN, GEGNER, STUFEN, HELDEN, TALENTE, RANG_KOSTEN, HELD_STUFE_MAX, MEISTER, SCHLIFF_MAX,
  turmWerte, wellen, wellenStaerke, schliffKosten, heldWerte, faehigkeiten, WELLENZAHL } from './daten.js';

export const GRENZE = { x: 20.5, z: 9.8 };
const abstand = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---------- Karten ----------
// Ecken werden zu Bögen, damit die Schlucht natürlich aussieht und niemand auf der Stelle dreht
function glaette(punkte) {
  const linie = [punkte[0]];
  for (let i = 1; i + 1 < punkte.length; i++) {
    const [x, z] = punkte[i];
    const hin = ([a, b]) => { const l = Math.hypot(a - x, b - z), r = Math.min(2.2, l / 2); return [x + (a - x) / l * r, z + (b - z) / l * r]; };
    const p = hin(punkte[i - 1]), q = hin(punkte[i + 1]);
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; linie.push([u * u * p[0] + 2 * u * t * x + t * t * q[0], u * u * p[1] + 2 * u * t * z + t * t * q[1]]); }
  }
  linie.push(punkte[punkte.length - 1]);
  const strecken = []; let laenge = 0;
  for (let i = 0; i + 1 < linie.length; i++) {
    const [ax, az] = linie[i], [bx, bz] = linie[i + 1], l = Math.hypot(bx - ax, bz - az);
    if (l < 1e-4) continue;
    strecken.push({ ax, az, dx: (bx - ax) / l, dz: (bz - az) / l, l, ab: laenge });
    laenge += l;
  }
  return { strecken, laenge };
}
export function punktAuf(weg, s) {
  const st = weg.strecken;
  let a = 0, b = st.length - 1;
  while (a < b) { const m = (a + b + 1) >> 1; if (st[m].ab <= s) a = m; else b = m - 1; }
  const t = st[a], d = Math.max(0, Math.min(t.l, s - t.ab));
  return { x: t.ax + t.dx * d, z: t.az + t.dz * d, dx: t.dx, dz: t.dz };
}

/** Bauplätze nach Regel: nah am Weg, wo viel Weg in Schussweite liegt, mit Abstand zueinander. */
function suchePlaetze(wege, fest) {
  const proben = [];
  for (const w of wege) for (let s = 0; s < w.laenge; s += 0.4) proben.push(punktAuf(w, s));
  const kandidaten = [];
  for (let x = -19; x <= 19; x += 0.5) for (let z = -9.5; z <= 9.5; z += 0.5) {
    let d = 99, n = 0;
    for (const p of proben) { const q = Math.hypot(p.x - x, p.z - z); if (q < d) d = q; if (q < 4) n++; }
    if (d < 1.95 || d > 3.1 || Math.hypot(x - fest.x, z - fest.z) < 4.2 || proben.some((p, i) => i === 0 && Math.hypot(p.x - x, p.z - z) < 2.8)) continue;
    if (wege.some((w) => { const p = punktAuf(w, 0); return Math.hypot(p.x - x, p.z - z) < 2.8; })) continue;
    kandidaten.push([x, z, n - d * 3]);
  }
  kandidaten.sort((a, b) => b[2] - a[2]);
  const plaetze = [];
  for (const [x, z] of kandidaten) {
    if (plaetze.length >= 44) break;
    if (plaetze.every(([a, b]) => Math.hypot(a - x, b - z) >= 2.35)) plaetze.push([x, z]);
  }
  return plaetze.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

const karten = [];
export function karte(welt) {
  if (!karten[welt]) {
    const d = WELTEN[welt], wege = d.wege.map(glaette), ende = d.wege[0][d.wege[0].length - 1];
    const fest = { x: ende[0], z: ende[1] + 1.2 };
    const portale = d.wege.map((w) => ({ x: w[0][0], z: w[0][1], dx: w[1][0] - w[0][0], dz: w[1][1] - w[0][1] }));
    karten[welt] = { wege, fest, portale, plaetze: d.plaetze || suchePlaetze(wege, fest) };
  }
  return karten[welt];
}

// ---------- Neues Spiel ----------
const neueTalente = () => Object.fromEntries(Object.keys(TALENTE).map((k) => [k, 0]));
export function neuesSpiel(klasse, stufe, welt = 0) {
  const s = STUFEN[stufe], k = karte(welt);
  return {
    welt, klasse, stufe, gold: s.gold, herzen: s.herzen, welle: 0, zeit: 0, phase: 'bauen', countdown: 0,
    gegner: [], geschosse: [], zonen: [], tuerme: k.plaetze.map(() => null), schlange: [], nr: 1, ereignisse: [],
    held: { x: Math.min(17, k.fest.x), z: k.fest.z - 4.6, ziel: null, blick: 0, laden: 0, stufe: 1, erfahrung: 0, warte: [0, 0, 0], rang: 1, weg: null, talente: neueTalente(), punkte: 0 },
    getoetet: 0, effektIn: WELTEN[welt].effekt.takt, effektRest: 0,
  };
}
/** Einen gesicherten Stand lesen, auch aus Version 0.1 (eine Welt, keine Ränge). */
export function ergaenze(stand) {
  const sp = { welt: 0, effektIn: 15, effektRest: 0, ...stand };
  const h = sp.held = { rang: 1, weg: null, talente: neueTalente(), ...sp.held };
  h.talente = { ...neueTalente(), ...h.talente };
  if (h.punkte === undefined) h.punkte = h.stufe - 1;
  if (h.warte.length < 3) h.warte = [h.warte[0] || 0, h.warte[1] || 0, 0];
  for (const t of sp.tuerme) if (t) { t.schliff ??= 0; t.dmg ??= 0; t.tote ??= 0; t.ziel ??= turmWerte(t.linie, t.stufe, t.zweig).ziel || 'vorne'; }
  return sp;
}

export const heldBedarf = (stufe) => Math.round(30 + stufe * 14 + stufe * stufe * 0.3);

// ---------- Bauen ----------
export function bauen(sp, platz, linie) {
  const w = LINIEN[linie].stufen[0];
  if (sp.tuerme[platz] || sp.gold < w.kosten || sp.phase === 'ende') return false;
  sp.gold -= w.kosten;
  const [x, z] = karte(sp.welt).plaetze[platz];
  sp.tuerme[platz] = { platz, x, z, linie, stufe: 0, zweig: null, schliff: 0, ziel: 'vorne', laden: 0.3, wert: w.kosten, blick: 0, eile: 0, hitze: 0, zielNr: 0, dmg: 0, tote: 0 };
  sp.ereignisse.push({ was: 'gebaut', platz });
  return true;
}
/** Mögliche Ausbauten: [{ zweig, stufe, schliff, werte, kosten }] */
export function ausbauten(t) {
  const L = LINIEN[t.linie], a = (zweig, stufe, schliff = 0, kosten) => { const werte = turmWerte(t.linie, stufe, zweig, schliff); return { zweig, stufe, schliff, werte, kosten: kosten ?? werte.kosten }; };
  if (t.stufe === 0) return [a(null, 1)];
  if (t.stufe === 1) return L.zweige.map((z) => a(z, 2));
  if (t.stufe < MEISTER) return [a(t.zweig, t.stufe + 1)];
  return t.schliff < SCHLIFF_MAX ? [a(t.zweig, t.stufe, t.schliff + 1, schliffKosten(t.schliff))] : [];
}
export function ausbauen(sp, platz, zweig) {
  const t = sp.tuerme[platz];
  if (!t || sp.phase === 'ende') return false;
  const a = ausbauten(t).find((q) => t.stufe !== 1 || q.zweig === zweig);
  if (!a || sp.gold < a.kosten) return false;
  const vorher = turmWerte(t.linie, t.stufe, t.zweig).ziel;
  sp.gold -= a.kosten; t.wert += a.kosten; t.stufe = a.stufe; t.zweig = a.zweig; t.schliff = a.schliff; t.hitze = 0;
  if (a.werte.ziel && a.werte.ziel !== vorher) t.ziel = a.werte.ziel;
  sp.ereignisse.push({ was: 'gebaut', platz });
  return true;
}
export const verkaufswert = (t) => Math.round(t.wert * 0.7);
export function verkaufen(sp, platz) {
  const t = sp.tuerme[platz];
  if (!t) return false;
  sp.gold += verkaufswert(t); sp.tuerme[platz] = null;
  sp.ereignisse.push({ was: 'verkauft', platz });
  return true;
}

// ---------- Held ausbauen ----------
/** Mögliche Ränge: [{ weg, rang, kosten }] */
export function rangWahl(sp) {
  const h = sp.held;
  if (h.rang >= 5) return [];
  const kosten = RANG_KOSTEN[h.rang];
  return h.rang === 2 ? Object.keys(HELDEN[sp.klasse].wege).map((weg) => ({ weg, rang: 3, kosten })) : [{ weg: h.weg, rang: h.rang + 1, kosten }];
}
export function befoerdere(sp, weg) {
  const a = rangWahl(sp).find((q) => sp.held.rang !== 2 || q.weg === weg);
  if (!a || sp.gold < a.kosten || sp.phase === 'ende') return false;
  sp.gold -= a.kosten; sp.held.rang = a.rang; sp.held.weg = a.weg;
  sp.ereignisse.push({ was: 'rang', rang: a.rang });
  return true;
}
export function lerne(sp, talent) {
  const h = sp.held;
  if (!TALENTE[talent] || h.punkte < 1 || h.talente[talent] >= TALENTE[talent].max || (talent === 'k2' && h.rang < 3)) return false;
  h.punkte--; h.talente[talent]++;
  return true;
}

// ---------- Wellen ----------
export function welleRufen(sp) {
  if (sp.phase !== 'bauen' || sp.welle >= WELLENZAHL) return false;
  if (sp.countdown > 0) sp.gold += Math.round(sp.countdown);   // früh rufen lohnt sich
  sp.countdown = 0; sp.phase = 'welle';
  let t = 0, i = 0;
  const wege = karte(sp.welt).wege.length;
  for (const [art, anzahl, takt] of wellen(sp.welt)[sp.welle]) for (let k = 0; k < anzahl; k++) { sp.schlange.push({ art, ab: sp.zeit + t, weg: i++ % wege }); t += takt; }
  sp.ereignisse.push({ was: 'welle', nr: sp.welle });
  return true;
}

function erscheine(sp, art, weg = 0, s = 0) {
  const g = GEGNER[art];
  const leben = g.leben * wellenStaerke(sp.welle) * STUFEN[sp.stufe].leben * WELTEN[sp.welt].haerte * (g.boss ? 1.15 : 1);
  const p = punktAuf(karte(sp.welt).wege[weg], s);
  sp.gegner.push({
    nr: sp.nr++, art, weg, s, x: p.x, z: p.z, dx: p.dx, dz: p.dz, versatz: (Math.random() - 0.5) * (g.boss ? 0.2 : 0.7), rest: 99,
    leben, max: leben, brand: null, blutung: null, gift: [], kalt: null, frost: 0, gefroren: 0, frostRuhe: 0,
    betaeubt: 0, standRuhe: 0, schock: null, bruch: null, fluch: null, puffRuhe: 0, heilZeit: 3, stau: 1,
  });
}

/** Steht der Vordermann noch im Tor, wartet der nächste, bis Platz ist. */
function torBesetzt(sp, n) {
  const a = GEGNER[n.art];
  return sp.gegner.some((g) => { const b = GEGNER[g.art]; return g.weg === n.weg && g.leben > 0 && !a.flug === !b.flug && g.s < (a.platz + b.platz) * 0.95; });
}
/** Gegner halten Abstand: Sie weichen zur Seite aus, und wer dicht hinter einem Großen läuft, bremst etwas. Ganz stehen bleibt dabei keiner. */
const WEGRAND = 0.6;
function draengeln(sp, dt) {
  const alle = sp.gegner;
  for (const g of alle) g.stau = 1;
  for (let i = 0; i < alle.length; i++) for (let k = i + 1; k < alle.length; k++) {
    const a = alle[i], b = alle[k]; if (a.weg !== b.weg) continue;
    const da = GEGNER[a.art], db = GEGNER[b.art]; if (!da.flug !== !db.flug) continue;
    const raum = da.platz + db.platz, ds = Math.abs(a.s - b.s); if (ds >= raum) continue;
    const quer = a.versatz - b.versatz, frei = Math.sqrt(raum * raum - ds * ds) - Math.abs(quer); if (frei <= 0) continue;
    // Der Kleinere weicht weiter aus als der Große
    const seite = quer >= 0 ? 1 : -1, zug = Math.min(frei, 1) * dt * 2.2;
    a.versatz += seite * zug * db.platz / raum; b.versatz -= seite * zug * da.platz / raum;
    // Bremsen nur hinter etwa Gleichschnellen: Wer deutlich schneller ist, überholt
    const [hinten, vorn] = a.s < b.s ? [a, b] : [b, a];
    if (raum > 1.2 && GEGNER[hinten.art].tempo < GEGNER[vorn.art].tempo * 1.2) hinten.stau = Math.min(hinten.stau, 0.55 + 0.45 * ds / raum);
  }
  for (const g of alle) { const rand = Math.max(0.12, WEGRAND - GEGNER[g.art].platz * 0.2); g.versatz = Math.max(-rand, Math.min(rand, g.versatz)); }
}

// ---------- Schaden ----------
/** q: der Turm, dem der Schaden gutgeschrieben wird */
function schaden(sp, g, menge, art, opt = {}, q = null) {
  if (g.leben <= 0) return 0;
  const def = GEGNER[g.art];
  let d = menge;
  if (art === 'physisch') {
    const r = def.ruestung * (1 - (g.bruch ? g.bruch.anteil : 0)) * (1 - (opt.durch || 0));
    d *= 1 - r;
  }
  d *= 1 - (def.res[art] || 0);
  if (g.fluch) d *= 1 + g.fluch.mehr;
  if (g.schock) d *= 1 + g.schock.mehr;

  if (!opt.dot) {
    // Kombination: Zerschmettern (physisch auf Eis)
    if (art === 'physisch' && g.gefroren > 0) {
      d *= 2.2; g.gefroren = 0; g.frostRuhe = 2.5;
      sp.ereignisse.push({ was: 'kombo', name: 'Zerschmettert!', x: g.x, z: g.z, farbe: '#bfefff' });
      for (const o of sp.gegner) if (o !== g && abstand(o, g) < 1.3) schaden(sp, o, menge * 0.6, 'kaelte', { dot: true }, q);
    }
    // Kombination: Leitfähig (Blitz auf kalt)
    if (art === 'blitz' && (g.kalt || g.gefroren > 0)) {
      d *= 1.5;
      if (g.standRuhe <= 0) { betaeube(g, 0.45); sp.ereignisse.push({ was: 'kombo', name: 'Leitfähig!', x: g.x, z: g.z, farbe: '#fff27a' }); }
    }
    // Kombination: Verpuffung (Feuer auf Gift)
    if (art === 'feuer' && g.gift.length && g.puffRuhe <= 0) {
      const rest = g.gift.reduce((s, p) => s + p.dps * p.zeit, 0);
      g.gift = []; g.puffRuhe = 2;
      sp.ereignisse.push({ was: 'kombo', name: 'Verpuffung!', x: g.x, z: g.z, farbe: '#b6ff5a' });
      sp.ereignisse.push({ was: 'knall', x: g.x, z: g.z, r: 1.4, farbe: '#9bff3a' });
      for (const o of sp.gegner) if (o !== g && abstand(o, g) < 1.5) schaden(sp, o, rest * 0.6, 'feuer', { dot: true }, q);
      d += rest * 0.9;
    }
  }
  if (q) q.dmg += Math.min(d, g.leben);
  g.leben -= d;
  if (g.leben <= 0) { if (q) q.tote++; stirb(sp, g); }
  return d;
}

function stirb(sp, g) {
  const def = GEGNER[g.art];
  const gold = Math.round(def.gold * (sp.effektRest > 0 && WELTEN[sp.welt].id === 'schatten' ? 1.5 : 1));
  sp.gold += gold; sp.getoetet++;
  const h = sp.held;
  h.erfahrung += def.gold + 2 + (def.boss ? 60 : 0);
  while (h.stufe < HELD_STUFE_MAX && h.erfahrung >= heldBedarf(h.stufe)) { h.erfahrung -= heldBedarf(h.stufe); h.stufe++; h.punkte++; sp.ereignisse.push({ was: 'aufstieg', stufe: h.stufe }); }
  sp.ereignisse.push({ was: 'tot', nr: g.nr, x: g.x, z: g.z, art: g.art, gold });
  if (def.teilt) for (let i = 0; i < def.teilt[1]; i++) erscheine(sp, def.teilt[0], g.weg, Math.max(0, g.s - i * 0.35));
}

function betaeube(g, dauer) {
  if (g.standRuhe > 0) return;
  const def = GEGNER[g.art], d = dauer * (def.boss ? 0.35 : def.flug ? 0.5 : 1);
  g.betaeubt = Math.max(g.betaeubt, d); g.standRuhe = d + 1.2;
}

/** Ein Treffer mit allen Effekten eines Turms (oder einer Fähigkeit). f = Schadensfaktor */
function treffer(sp, g, w, art, f, q = null) {
  const boss = GEGNER[g.art].boss;
  if (w.bruch) g.bruch = { anteil: Math.max(w.bruch.anteil, g.bruch?.anteil || 0), zeit: w.bruch.dauer };
  if (w.fluch) g.fluch = { mehr: Math.max(w.fluch.mehr, g.fluch?.mehr || 0), zeit: w.fluch.dauer };
  schaden(sp, g, w.schaden * f, art, { durch: w.durch }, q);
  if (g.leben <= 0) return;
  if (w.blutung && (!g.blutung || g.blutung.dps <= w.blutung.dps * f)) g.blutung = { dps: w.blutung.dps * f, zeit: w.blutung.dauer, q };
  if (w.brand && (!g.brand || g.brand.dps <= w.brand.dps * f)) g.brand = { dps: w.brand.dps * f, zeit: w.brand.dauer, q };
  else if (w.brand) g.brand.zeit = Math.max(g.brand.zeit, w.brand.dauer);
  if (w.gift) { if (g.gift.length >= 6) g.gift.shift(); g.gift.push({ dps: w.gift.dps * f, zeit: w.gift.dauer, q }); }
  if (w.kalt) {
    const bremse = boss ? w.kalt.bremse * 0.5 : w.kalt.bremse;
    g.kalt = { bremse: Math.max(bremse, g.kalt?.bremse || 0), zeit: w.kalt.dauer };
    if (g.frostRuhe <= 0 && g.gefroren <= 0) {
      g.frost += w.kalt.frost * Math.max(0, 1 - (GEGNER[g.art].res.kaelte || 0)) / (boss ? 4 : 1);
      if (g.frost >= 100) { g.frost = 0; g.gefroren = boss ? 0.8 : 1.6; g.frostRuhe = 3.5; sp.ereignisse.push({ was: 'gefroren', x: g.x, z: g.z }); }
    }
  }
  if (w.schock) g.schock = { mehr: Math.max(w.schock.mehr, g.schock?.mehr || 0), zeit: w.schock.dauer };
  if (w.betaeubt && Math.random() < w.betaeubt.chance) betaeube(g, w.betaeubt.dauer);
}

const inKreis = (sp, x, z, r) => sp.gegner.filter((g) => g.leben > 0 && Math.hypot(g.x - x, g.z - z) <= r);
function aufLinie(sp, a, b, laenge, breite) {
  const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
  return sp.gegner.filter((g) => {
    const s = (g.x - a.x) * ux + (g.z - a.z) * uz;
    return g.leben > 0 && s > 0 && s < laenge && Math.abs((g.x - a.x) * uz - (g.z - a.z) * ux) < breite;
  });
}

const WERTUNG = { vorne: (g) => -g.rest, hinten: (g) => g.rest, stark: (g) => g.leben - g.rest * 0.001, schwach: (g) => -g.leben - g.rest * 0.001, nah: (g, t) => -abstand(g, t) };
function waehleZiel(sp, t, weite, art = 'vorne', ohne = null) {
  let best = null, wert = -Infinity;
  for (const g of sp.gegner) {
    if (g.leben <= 0 || Math.hypot(g.x - t.x, g.z - t.z) > weite || ohne?.includes(g)) continue;
    const v = WERTUNG[art](g, t);
    if (v > wert) { wert = v; best = g; }
  }
  return best;
}

/** Schadensfaktor eines Turms aus Held, Heldenführung und Welt. Auch für das Turmblatt. */
export function turmFaktor(sp, t) {
  const w = WELTEN[sp.welt];
  let f = HELDEN[sp.klasse].bonus.includes(t.linie) ? 1.1 : 1;
  if (w.stark === t.linie) f *= 1.2;
  if (w.schwach === t.linie) f *= 0.8;
  const aura = heldWerte(sp.held, sp.klasse).aura;
  if (aura && Math.hypot(t.x - sp.held.x, t.z - sp.held.z) < 4.5) f *= 1 + aura;
  return f;
}
export const turmWeite = (sp, w) => w.weite * (sp.effektRest > 0 && WELTEN[sp.welt].id === 'schatten' ? 0.85 : 1);

function turmSchritt(sp, t, dt) {
  const w = turmWerte(t.linie, t.stufe, t.zweig, t.schliff), art = LINIEN[t.linie].art;
  if (t.eile > 0) t.eile -= dt;
  t.laden -= dt * (t.eile > 0 ? 1.6 : 1) * (sp.effektRest > 0 && WELTEN[sp.welt].id === 'wasser' ? 0.8 : 1);
  if (t.laden > 0) return;
  const weite = turmWeite(sp, w), ziel = waehleZiel(sp, t, weite, t.ziel);
  if (!ziel) { t.laden = 0; t.hitze = 0; return; }
  t.laden += w.takt;
  if (t.laden < 0) t.laden = w.takt;
  let f = turmFaktor(sp, t);
  t.blick = Math.atan2(ziel.x - t.x, ziel.z - t.z);

  if (w.form === 'pfeil' || w.form === 'kugel') {
    sp.geschosse.push({ nr: sp.nr++, x: t.x, z: t.z, von: { x: t.x, z: t.z }, ziel: ziel.nr, zx: ziel.x, zz: ziel.z, tempo: w.form === 'kugel' ? (w.atom ? 6 : 9) : 18, w, art, f, q: t, linie: t.linie, stufe: t.stufe, weg: 0, strecke: abstand(t, ziel) });
    sp.ereignisse.push({ was: 'schuss', platz: t.platz, linie: t.linie, stufe: t.stufe });
  } else if (w.form === 'strahl') {
    if (w.heizt) { t.hitze = t.zielNr === ziel.nr ? Math.min(3, t.hitze + w.takt * 0.8) : 0; t.zielNr = ziel.nr; f *= 1 + t.hitze; }
    const l = abstand(t, ziel) || 1;
    const ende = w.linie ? { x: t.x + (ziel.x - t.x) * weite / l, z: t.z + (ziel.z - t.z) * weite / l } : { x: ziel.x, z: ziel.z };
    const getroffen = w.linie ? aufLinie(sp, t, ziel, weite, w.linie) : w.flaeche ? inKreis(sp, ziel.x, ziel.z, w.flaeche) : [ziel];
    for (const g of getroffen) treffer(sp, g, w, art, f, t);
    sp.ereignisse.push({ was: 'strahl', platz: t.platz, x: ende.x, z: ende.z, art, dick: w.linie ? 0.16 + (t.stufe - 2) * 0.04 : w.flaeche && !w.heizt ? 0.28 : 0.05 + t.hitze * 0.05, kurz: w.takt < 0.3, linie: t.linie, flamme: !!w.flaeche && !w.heizt });
  } else if (w.form === 'kette') {
    const kette = sprungkette(sp, ziel, w.ketten);
    sp.ereignisse.push({ was: 'blitz', platz: t.platz, punkte: kette.map((g) => ({ x: g.x, z: g.z })) });
    kette.forEach((g, i) => treffer(sp, g, w, art, f * Math.max(0.4, 1 - i * 0.05), t));
  } else if (w.form === 'puls') {
    for (const g of inKreis(sp, t.x, t.z, weite)) {
      treffer(sp, g, w, art, f, t);
      if (w.sog && !GEGNER[g.art].boss) g.s = Math.max(0, g.s - w.sog);
    }
    sp.ereignisse.push({ was: 'puls', platz: t.platz, x: t.x, z: t.z, r: weite, art, linie: t.linie });
  }
}
function sprungkette(sp, erstes, n) {
  const kette = [erstes];
  while (kette.length < n) {
    const l = kette[kette.length - 1];
    let naechster = null, nd = 2.6;
    for (const g of sp.gegner) if (g.leben > 0 && !kette.includes(g)) { const d = abstand(g, l); if (d < nd) { nd = d; naechster = g; } }
    if (!naechster) break;
    kette.push(naechster);
  }
  return kette;
}

function geschossSchritt(sp, p, dt) {
  const ziel = sp.gegner.find((g) => g.nr === p.ziel && g.leben > 0);
  if (ziel) { p.zx = ziel.x; p.zz = ziel.z; }
  const d = Math.hypot(p.zx - p.x, p.zz - p.z), schritt = p.tempo * dt;
  p.weg += schritt;
  if (d > schritt) { p.x += (p.zx - p.x) / d * schritt; p.z += (p.zz - p.z) / d * schritt; return true; }
  p.x = p.zx; p.z = p.zz;
  if (p.w.flaeche) {
    for (const g of inKreis(sp, p.x, p.z, p.w.flaeche)) treffer(sp, g, p.w, p.art, p.f, p.q);
    sp.ereignisse.push({ was: p.w.atom ? 'atom' : 'knall', x: p.x, z: p.z, r: p.w.flaeche, farbe: p.art === 'feuer' ? '#ff8a2a' : p.art === 'chaos' ? '#a94bff' : p.art === 'kaelte' ? '#aee8ff' : '#d8d0c0' });
  } else if (ziel) {
    treffer(sp, ziel, p.w, p.art, p.f, p.q);
    sp.ereignisse.push({ was: 'einschlag', x: p.x, z: p.z, art: p.art });
  }
  return false;
}

// ---------- Held ----------
/** Mitte der dichtesten Gruppe in Reichweite */
function dichteste(sp, x, z, reichweite, r) {
  let best = null, n = 0;
  for (const g of sp.gegner) {
    if (Math.hypot(g.x - x, g.z - z) > reichweite) continue;
    const z2 = inKreis(sp, g.x, g.z, r).reduce((s, o) => s + (GEGNER[o.art].boss ? 5 : 1), 0) - g.rest * 0.001;
    if (z2 > n) { n = z2; best = g; }
  }
  return best && { x: best.x, z: best.z };
}

/** Stärke und Wartezeit einer Fähigkeit mit ihren Talentpunkten. */
export function faehigkeitWerte(sp, i) {
  const f = faehigkeiten(sp.held, sp.klasse)[i];
  if (!f) return null;
  const n = sp.held.talente['k' + i];
  return { ...f, rang: n, warte: f.warte * (1 - n * 0.06), faktor: (1 + (sp.held.stufe - 1) * 0.07) * (1 + n * 0.3) * (1 + sp.welle * 0.09) };
}

export function faehigkeit(sp, i) {
  const h = sp.held, f = faehigkeitWerte(sp, i);
  if (!f || sp.phase === 'ende' || h.warte[i] > 0) return false;
  const ev = (o) => sp.ereignisse.push(o);
  let ort = { x: h.x, z: h.z };
  if (f.ort === 'gruppe') { ort = dichteste(sp, h.x, h.z, 11, f.r); if (!ort) return false; }
  if (f.ort === 'alle' && !sp.gegner.length) return false;
  const bild = f.zone ? null : f.bild;
  if (f.zone) sp.zonen.push({ ...ort, r: f.r, zeit: f.zone.dauer, takt: f.zone.takt, laden: f.zone.vorlauf || 0, art: f.art, w: f.wirkung, k: f.faktor, sorte: f.zone.sorte });
  else {
    const ziele = f.ort === 'alle' ? sp.gegner.filter((g) => g.leben > 0) : inKreis(sp, ort.x, ort.z, f.r);
    if (bild === 'sturm') ev({ was: 'sturm', x: h.x, z: h.z, punkte: ziele.map((g) => ({ x: g.x, z: g.z })) });
    else if (f.ort === 'alle') { ev({ was: 'beben', art: f.art, punkte: ziele.map((g) => ({ x: g.x, z: g.z })) }); ev({ was: 'puls', x: h.x, z: h.z, r: 8, art: f.art, stark: true }); }
    else ev({ was: 'puls', ...ort, r: f.r, art: f.art, stark: true });
    if (f.wirkung) for (const g of ziele) {
      if (f.wirkung.betaeubt) g.standRuhe = 0;
      treffer(sp, g, f.wirkung, f.art, f.faktor);
      if (f.wirkung.kalt?.frost >= 100 && g.gefroren <= 0 && g.leben > 0) { g.gefroren = GEGNER[g.art].boss ? 1 : 2.4; g.frostRuhe = 3; }
    }
  }
  if (f.eile) for (const t of sp.tuerme) if (t && Math.hypot(t.x - h.x, t.z - h.z) < Math.max(4.5, f.r)) t.eile = f.eile;
  h.warte[i] = f.warte;
  ev({ was: 'faehigkeit', id: f.id });
  return true;
}

export function heldGehe(sp, x, z) {
  sp.held.ziel = { x: Math.max(-GRENZE.x, Math.min(GRENZE.x, x)), z: Math.max(-GRENZE.z, Math.min(GRENZE.z, z)) };
}

function heldSchritt(sp, dt, rx, rz, w) {
  const h = sp.held;
  h.geht = false;
  if (rx || rz) { h.ziel = null; const l = Math.max(1, Math.hypot(rx, rz)); h.x += rx / l * w.tempo * dt; h.z += rz / l * w.tempo * dt; h.blick = Math.atan2(rx, rz); h.geht = true; }
  else if (h.ziel) {
    const d = Math.hypot(h.ziel.x - h.x, h.ziel.z - h.z), s = w.tempo * dt;
    if (d <= s) { h.x = h.ziel.x; h.z = h.ziel.z; h.ziel = null; }
    else { h.x += (h.ziel.x - h.x) / d * s; h.z += (h.ziel.z - h.z) / d * s; h.blick = Math.atan2(h.ziel.x - h.x, h.ziel.z - h.z); h.geht = true; }
  }
  h.x = Math.max(-GRENZE.x, Math.min(GRENZE.x, h.x)); h.z = Math.max(-GRENZE.z, Math.min(GRENZE.z, h.z));
  for (let i = 0; i < 3; i++) h.warte[i] = Math.max(0, h.warte[i] - dt);
  h.laden -= dt;
  if (h.laden > 0) return;
  const ziel = waehleZiel(sp, h, w.weite);
  if (!ziel) { h.laden = 0; return; }
  h.laden = w.takt;
  if (!h.geht) h.blick = Math.atan2(ziel.x - h.x, ziel.z - h.z);
  const tw = { ...w.treffer, schaden: w.schaden, flaeche: w.spreng || undefined };
  const f = 1 + sp.welle * 0.07;
  if (sp.klasse === 'krieger') {
    sp.ereignisse.push({ was: 'hieb', x: ziel.x, z: ziel.z, r: w.hieb });
    for (const g of inKreis(sp, ziel.x, ziel.z, w.hieb)) treffer(sp, g, tw, w.art, f);
  } else if (w.ketten) {
    const kette = sprungkette(sp, ziel, w.ketten);
    sp.ereignisse.push({ was: 'heldblitz', punkte: kette.map((g) => ({ x: g.x, z: g.z })) });
    kette.forEach((g, i) => treffer(sp, g, tw, w.art, f * Math.max(0.5, 1 - i * 0.05)));
  } else {
    const ziele = [ziel];
    while (ziele.length < w.ziele) { const n = waehleZiel(sp, h, w.weite, 'vorne', ziele); if (!n) break; ziele.push(n); }
    for (const z of ziele) sp.geschosse.push({ nr: sp.nr++, x: h.x, z: h.z, von: { x: h.x, z: h.z }, ziel: z.nr, zx: z.x, zz: z.z, tempo: 16, w: tw, art: w.art, f, q: null, linie: 'held', stufe: h.rang, weg: 0, strecke: abstand(h, z) });
    sp.ereignisse.push({ was: 'heldschuss' });
  }
}

// ---------- Welteffekte ----------
function welteffekt(sp, dt) {
  const w = WELTEN[sp.welt];
  if (sp.effektRest > 0) sp.effektRest = Math.max(0, sp.effektRest - dt);
  if (sp.phase !== 'welle' || !sp.gegner.length || (sp.effektIn -= dt) > 0) return;
  sp.effektIn = w.effekt.takt;
  const staerke = wellenStaerke(sp.welle);
  if (w.id === 'erde') {
    const vorne = [...sp.gegner].sort((a, b) => a.rest - b.rest)[0];
    for (const g of inKreis(sp, vorne.x, vorne.z, 2)) betaeube(g, 2.5);
    sp.ereignisse.push({ was: 'wurzeln', x: vorne.x, z: vorne.z });
  } else if (w.id === 'feuer') {
    const g = sp.gegner[Math.floor(Math.random() * sp.gegner.length)];
    sp.zonen.push({ x: g.x, z: g.z, r: 2, zeit: 0.8, takt: 9, laden: 0.75, art: 'feuer', w: { schaden: 90 * staerke }, k: 1, sorte: 'meteor' });
    sp.ereignisse.push({ was: 'welteffekt', name: w.effekt.name });
  } else if (w.id === 'luft') {
    const g = waehleZiel(sp, { x: 0, z: 0 }, 99, 'stark');
    if (!g) return;
    sp.ereignisse.push({ was: 'sturm', x: g.x, z: g.z, punkte: [{ x: g.x, z: g.z }], klein: true });
    schaden(sp, g, 70 * staerke, 'blitz'); if (g.leben > 0) betaeube(g, 0.6);
  } else {
    sp.effektRest = w.effekt.dauer;
    sp.ereignisse.push({ was: 'welteffekt', name: w.effekt.name });
  }
}

// ---------- Ein Zeitschritt ----------
export function schritt(sp, dt, eingabe = { x: 0, z: 0 }) {
  if (sp.phase === 'ende') return;
  sp.zeit += dt;
  if (sp.phase === 'bauen' && sp.countdown > 0) { sp.countdown -= dt; if (sp.countdown <= 0) { sp.countdown = 0; welleRufen(sp); } }
  while (sp.schlange.length && sp.schlange[0].ab <= sp.zeit) {
    const n = sp.schlange[0];
    if (torBesetzt(sp, n) && sp.zeit - n.ab < 4) break;
    // Wer warten musste, schiebt alle hinter sich mit nach hinten: Die Abstände der Welle bleiben erhalten
    const zuSpaet = sp.zeit - n.ab; if (zuSpaet > 0.1) for (const q of sp.schlange) q.ab += zuSpaet;
    sp.schlange.shift(); erscheine(sp, n.art, n.weg);
  }
  draengeln(sp, dt);

  const held = heldWerte(sp.held, sp.klasse), heiler = [], kart = karte(sp.welt);
  const sturm = sp.effektRest > 0 && WELTEN[sp.welt].id === 'wasser' ? 0.7 : 1;
  welteffekt(sp, dt);
  for (const g of sp.gegner) {
    if (g.leben <= 0) continue;
    const def = GEGNER[g.art];
    for (const k of ['brand', 'blutung', 'kalt', 'schock', 'bruch', 'fluch']) if (g[k] && (g[k].zeit -= dt) <= 0) g[k] = null;
    g.standRuhe -= dt; g.frostRuhe -= dt; g.puffRuhe -= dt;
    g.frost = Math.max(0, g.frost - dt * 6);
    if (g.brand) schaden(sp, g, g.brand.dps * dt, 'feuer', { dot: true }, g.brand.q);
    if (g.blutung) schaden(sp, g, g.blutung.dps * dt * (g.betaeubt > 0 || g.gefroren > 0 ? 1 : 1.3), 'physisch', { dot: true, durch: 1 }, g.blutung.q);
    for (const p of g.gift) { p.zeit -= dt; schaden(sp, g, p.dps * dt, 'chaos', { dot: true }, p.q); }
    g.gift = g.gift.filter((p) => p.zeit > 0);
    if (g.leben <= 0) continue;
    if (def.regen && !g.brand) g.leben = Math.min(g.max, g.leben + g.max * def.regen * dt);
    if (def.heilt && (g.heilZeit -= dt) <= 0) { g.heilZeit = 3; if (g.gefroren <= 0 && g.betaeubt <= 0) heiler.push(g); }
    let v = def.tempo * sturm * g.stau;
    if (g.kalt) v *= 1 - g.kalt.bremse;
    if (held.haelt && !def.flug && Math.hypot(g.x - sp.held.x, g.z - sp.held.z) < Math.max(1.6, held.weite)) v *= 1 - held.haelt * (def.boss ? 0.4 : 1);
    if (g.gefroren > 0) { g.gefroren -= dt; v = 0; }
    if (g.betaeubt > 0) { g.betaeubt -= dt; v = 0; }
    g.s += v * dt;
    const weg = kart.wege[g.weg], p = punktAuf(weg, g.s);
    g.x = p.x - p.dz * g.versatz; g.z = p.z + p.dx * g.versatz; g.dx = p.dx; g.dz = p.dz; g.v = v; g.rest = weg.laenge - g.s;
    if (g.rest <= 0) {
      g.leben = 0; g.durch = true;
      sp.herzen = Math.max(0, sp.herzen - (def.herzen || 1));
      sp.ereignisse.push({ was: 'durch', x: g.x, z: g.z });
    }
  }
  for (const h of heiler) {
    const def = GEGNER[h.art];
    for (const o of inKreis(sp, h.x, h.z, 2.2)) if (o !== h && !GEGNER[o.art].boss) o.leben = Math.min(o.max, o.leben + o.max * def.heilt);
    sp.ereignisse.push({ was: 'heilung', x: h.x, z: h.z });
  }

  heldSchritt(sp, dt, eingabe.x, eingabe.z, held);
  for (const t of sp.tuerme) if (t) turmSchritt(sp, t, dt);
  sp.geschosse = sp.geschosse.filter((p) => geschossSchritt(sp, p, dt));
  for (const z of sp.zonen) {
    z.zeit -= dt; z.laden -= dt;
    if (z.laden <= 0) {
      z.laden = z.takt;
      for (const g of inKreis(sp, z.x, z.z, z.r)) treffer(sp, g, z.w, z.art, z.k);
      // Höllenregen: Einschläge streuen über die Fläche
      const streu = z.sorte === 'meteor' && z.takt < 1 ? z.r * 0.7 : 0;
      sp.ereignisse.push({ was: z.sorte, x: z.x + (Math.random() - 0.5) * streu * 2, z: z.z + (Math.random() - 0.5) * streu * 2, r: streu ? 1.4 : z.r });
    }
  }
  sp.zonen = sp.zonen.filter((z) => z.zeit > 0);
  sp.gegner = sp.gegner.filter((g) => g.leben > 0);

  if (sp.herzen <= 0) { sp.phase = 'ende'; sp.sieg = false; sp.ereignisse.push({ was: 'ende' }); return; }
  if (sp.phase === 'welle' && !sp.schlange.length && !sp.gegner.length) {
    const bonus = wellenBonus(sp.welle);
    sp.gold += bonus; sp.welle++; sp.effektRest = 0;
    if (sp.welle >= WELLENZAHL) { sp.phase = 'ende'; sp.sieg = true; sp.ereignisse.push({ was: 'ende' }); }
    else { sp.phase = 'bauen'; sp.countdown = 20; sp.ereignisse.push({ was: 'geschafft', gold: bonus }); }
  }
}
export const wellenBonus = (w) => 40 + w * 8;
