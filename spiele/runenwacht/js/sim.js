// Die Spielregeln ohne Grafik: Gegner, Türme, Held, Effekte, Kombinationen.
// Läuft auch in Node (werkzeug/runenwacht-pruefstand) und später beim Gastgeber einer Runde.
// Alles Sichtbare meldet die Simulation als Ereignis in `ereignisse`.
import { WEG, PLAETZE, LINIEN, GEGNER, WELLEN, STUFEN, HELDEN, turmWerte, wellenStaerke } from './daten.js';

// ---------- Weg ----------
// Ecken werden zu Bögen, damit die Schlucht natürlich aussieht und niemand auf der Stelle dreht
const RUND = 2.2, linie = [WEG[0]];
for (let i = 1; i + 1 < WEG.length; i++) {
  const [x, z] = WEG[i], hin = ([a, b]) => { const l = Math.hypot(a - x, b - z); return [x + (a - x) / l * RUND, z + (b - z) / l * RUND]; };
  const p = hin(WEG[i - 1]), q = hin(WEG[i + 1]);
  for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; linie.push([u * u * p[0] + 2 * u * t * x + t * t * q[0], u * u * p[1] + 2 * u * t * z + t * t * q[1]]); }
}
linie.push(WEG[WEG.length - 1]);
const strecken = [];
export let WEGLAENGE = 0;
for (let i = 0; i + 1 < linie.length; i++) {
  const [ax, az] = linie[i], [bx, bz] = linie[i + 1], l = Math.hypot(bx - ax, bz - az);
  strecken.push({ ax, az, dx: (bx - ax) / l, dz: (bz - az) / l, l, ab: WEGLAENGE });
  WEGLAENGE += l;
}
export function punktAufWeg(s) {
  const t = strecken.find((q) => s < q.ab + q.l) || strecken[strecken.length - 1];
  const d = Math.max(0, Math.min(t.l, s - t.ab));
  return { x: t.ax + t.dx * d, z: t.az + t.dz * d, dx: t.dx, dz: t.dz };
}

const abstand = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const GRENZE = { x: 20.5, z: 9.8 };

export function neuesSpiel(klasse, stufe) {
  const s = STUFEN[stufe];
  return {
    klasse, stufe, gold: s.gold, herzen: s.herzen, welle: 0, zeit: 0, phase: 'bauen', countdown: 0,
    gegner: [], geschosse: [], zonen: [], tuerme: PLAETZE.map(() => null), schlange: [], nr: 1, ereignisse: [],
    held: { x: 15.8, z: 0, ziel: null, blick: 0, laden: 0, stufe: 1, erfahrung: 0, warte: [0, 0] },
    getoetet: 0,
  };
}

export const heldBedarf = (stufe) => 60 + stufe * stufe * 26;
const heldFaktor = (sp) => 1 + (sp.held.stufe - 1) * 0.14;

// ---------- Bauen ----------
export function bauen(sp, platz, linie) {
  const w = LINIEN[linie].stufen[0];
  if (sp.tuerme[platz] || sp.gold < w.kosten || sp.phase === 'ende') return false;
  sp.gold -= w.kosten;
  const [x, z] = PLAETZE[platz];
  sp.tuerme[platz] = { platz, x, z, linie, stufe: 0, zweig: null, laden: 0.3, wert: w.kosten, blick: 0, eile: 0, hitze: 0, zielNr: 0 };
  sp.ereignisse.push({ was: 'gebaut', platz });
  return true;
}
/** Mögliche Ausbauten: [{ zweig, werte }] */
export function ausbauten(t) {
  if (t.stufe === 0) return [{ zweig: null, werte: LINIEN[t.linie].stufen[1] }];
  if (t.stufe === 1) return LINIEN[t.linie].zweige.map((z) => ({ zweig: z, werte: LINIEN[t.linie][z][0] }));
  if (t.stufe === 2) return [{ zweig: t.zweig, werte: LINIEN[t.linie][t.zweig][1] }];
  return [];
}
export function ausbauen(sp, platz, zweig) {
  const t = sp.tuerme[platz];
  if (!t || sp.phase === 'ende') return false;
  const a = ausbauten(t).find((q) => t.stufe !== 1 || q.zweig === zweig);
  if (!a || sp.gold < a.werte.kosten) return false;
  sp.gold -= a.werte.kosten; t.wert += a.werte.kosten; t.stufe++; t.zweig = a.zweig; t.hitze = 0;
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

// ---------- Wellen ----------
export function welleRufen(sp) {
  if (sp.phase !== 'bauen' || sp.welle >= WELLEN.length) return false;
  if (sp.countdown > 0) sp.gold += Math.round(sp.countdown);   // früh rufen lohnt sich
  sp.countdown = 0; sp.phase = 'welle';
  let t = 0;
  for (const [art, anzahl, takt] of WELLEN[sp.welle]) for (let i = 0; i < anzahl; i++) { sp.schlange.push({ art, ab: sp.zeit + t }); t += takt; }
  sp.ereignisse.push({ was: 'welle', nr: sp.welle });
  return true;
}

function erscheine(sp, art) {
  const g = GEGNER[art];
  const leben = g.leben * wellenStaerke(sp.welle) * STUFEN[sp.stufe].leben * (g.boss ? 1.15 : 1);
  const p = punktAufWeg(0);
  sp.gegner.push({
    nr: sp.nr++, art, s: 0, x: p.x, z: p.z, dx: p.dx, dz: p.dz, versatz: (Math.random() - 0.5) * (g.boss ? 0.2 : 0.7),
    leben, max: leben, brand: null, blutung: null, gift: [], kalt: null, frost: 0, gefroren: 0, frostRuhe: 0,
    betaeubt: 0, standRuhe: 0, schock: null, bruch: null, fluch: null, puffRuhe: 0, tickZahl: 0, tickZeit: 0, heilZeit: 3,
  });
}

// ---------- Schaden ----------
function schaden(sp, g, menge, art, opt = {}) {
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
      for (const o of sp.gegner) if (o !== g && abstand(o, g) < 1.3) schaden(sp, o, menge * 0.6, 'kaelte', { dot: true });
    }
    // Kombination: Leitfähig (Blitz auf kalt)
    if (art === 'blitz' && (g.kalt || g.gefroren > 0)) {
      d *= 1.5;
      if (g.standRuhe <= 0) { betaeube(g, 0.45); sp.ereignisse.push({ was: 'kombo', name: 'Leitfähig!', x: g.x, z: g.z, farbe: '#fff27a' }); }
    }
    // Kombination: Verpuffung (Feuer auf Gift)
    if (art === 'feuer' && g.gift.length && g.puffRuhe <= 0) {
      const rest = g.gift.reduce((s, q) => s + q.dps * q.zeit, 0);
      g.gift = []; g.puffRuhe = 2;
      sp.ereignisse.push({ was: 'kombo', name: 'Verpuffung!', x: g.x, z: g.z, farbe: '#b6ff5a' });
      sp.ereignisse.push({ was: 'knall', x: g.x, z: g.z, r: 1.4, farbe: '#9bff3a' });
      for (const o of sp.gegner) if (o !== g && abstand(o, g) < 1.5) schaden(sp, o, rest * 0.6, 'feuer', { dot: true });
      d += rest * 0.9;
    }
  }
  g.leben -= d;
  g.tickZahl += d;
  if (g.leben <= 0) stirb(sp, g);
  return d;
}

function stirb(sp, g) {
  const def = GEGNER[g.art];
  sp.gold += def.gold; sp.getoetet++;
  const h = sp.held;
  h.erfahrung += def.gold + 2;
  while (h.stufe < 12 && h.erfahrung >= heldBedarf(h.stufe)) { h.erfahrung -= heldBedarf(h.stufe); h.stufe++; sp.ereignisse.push({ was: 'aufstieg', stufe: h.stufe }); }
  sp.ereignisse.push({ was: 'tot', nr: g.nr, x: g.x, z: g.z, art: g.art, gold: def.gold });
}

function betaeube(g, dauer) {
  if (g.standRuhe > 0) return;
  const d = GEGNER[g.art].boss ? dauer * 0.35 : dauer;
  g.betaeubt = Math.max(g.betaeubt, d); g.standRuhe = d + 1.2;
}

/** Ein Treffer mit allen Effekten eines Turms (oder einer Fähigkeit). f = Schadensfaktor */
function treffer(sp, g, w, art, f) {
  const boss = GEGNER[g.art].boss;
  if (w.bruch) g.bruch = { anteil: Math.max(w.bruch.anteil, g.bruch?.anteil || 0), zeit: w.bruch.dauer };
  if (w.fluch) g.fluch = { mehr: Math.max(w.fluch.mehr, g.fluch?.mehr || 0), zeit: w.fluch.dauer };
  schaden(sp, g, w.schaden * f, art, { durch: w.durch });
  if (g.leben <= 0) return;
  if (w.blutung && (!g.blutung || g.blutung.dps <= w.blutung.dps * f)) g.blutung = { dps: w.blutung.dps * f, zeit: w.blutung.dauer };
  if (w.brand && (!g.brand || g.brand.dps <= w.brand.dps * f)) g.brand = { dps: w.brand.dps * f, zeit: w.brand.dauer };
  else if (w.brand) g.brand.zeit = Math.max(g.brand.zeit, w.brand.dauer);
  if (w.gift) { if (g.gift.length >= 6) g.gift.shift(); g.gift.push({ dps: w.gift.dps * f, zeit: w.gift.dauer }); }
  if (w.kalt) {
    const bremse = boss ? w.kalt.bremse * 0.5 : w.kalt.bremse;
    g.kalt = { bremse: Math.max(bremse, g.kalt?.bremse || 0), zeit: w.kalt.dauer };
    if (g.frostRuhe <= 0 && g.gefroren <= 0) {
      g.frost += w.kalt.frost * (1 - (GEGNER[g.art].res.kaelte || 0)) / (boss ? 4 : 1);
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

function waehleZiel(sp, t, weite, art) {
  let best = null, wert = -Infinity;
  for (const g of sp.gegner) {
    if (g.leben <= 0 || Math.hypot(g.x - t.x, g.z - t.z) > weite) continue;
    const v = art === 'staerkster' ? g.leben + g.s * 0.001 : g.s;
    if (v > wert) { wert = v; best = g; }
  }
  return best;
}

function turmSchritt(sp, t, dt) {
  const w = turmWerte(t.linie, t.stufe, t.zweig), art = LINIEN[t.linie].art;
  if (t.eile > 0) t.eile -= dt;
  t.laden -= dt * (t.eile > 0 ? 1.6 : 1);
  if (t.laden > 0) return;
  const ziel = waehleZiel(sp, t, w.weite, w.ziel);
  if (!ziel) { t.laden = 0; t.hitze = 0; return; }
  t.laden += w.takt;
  if (t.laden < 0) t.laden = w.takt;
  const bonus = HELDEN[sp.klasse].bonus.includes(t.linie) ? 1.1 : 1;
  let f = bonus;
  t.blick = Math.atan2(ziel.x - t.x, ziel.z - t.z);

  if (w.form === 'pfeil' || w.form === 'kugel') {
    sp.geschosse.push({ nr: sp.nr++, x: t.x, z: t.z, von: { x: t.x, z: t.z }, ziel: ziel.nr, zx: ziel.x, zz: ziel.z, tempo: w.form === 'kugel' ? (w.atom ? 6 : 9) : 18, w, art, f, linie: t.linie, stufe: t.stufe, weg: 0, strecke: abstand(t, ziel) });
    sp.ereignisse.push({ was: 'schuss', platz: t.platz, linie: t.linie, stufe: t.stufe });
  } else if (w.form === 'strahl') {
    if (w.heizt) { t.hitze = t.zielNr === ziel.nr ? Math.min(3, t.hitze + w.takt * 0.8) : 0; t.zielNr = ziel.nr; f *= 1 + t.hitze; }
    const ende = w.linie ? { x: t.x + (ziel.x - t.x) * w.weite / (abstand(t, ziel) || 1), z: t.z + (ziel.z - t.z) * w.weite / (abstand(t, ziel) || 1) } : { x: ziel.x, z: ziel.z };
    const getroffen = w.linie ? aufLinie(sp, t, ziel, w.weite, w.linie) : w.flaeche ? inKreis(sp, ziel.x, ziel.z, w.flaeche) : [ziel];
    for (const g of getroffen) treffer(sp, g, w, art, f);
    sp.ereignisse.push({ was: 'strahl', platz: t.platz, x: ende.x, z: ende.z, art, dick: w.linie ? 0.16 : w.flaeche ? 0.28 : 0.05 + t.hitze * 0.05, kurz: w.takt < 0.3, linie: t.linie });
  } else if (w.form === 'kette') {
    const kette = [ziel];
    while (kette.length < w.ketten) {
      const l = kette[kette.length - 1];
      let n = null, nd = 2.6;
      for (const g of sp.gegner) if (g.leben > 0 && !kette.includes(g)) { const d = abstand(g, l); if (d < nd) { nd = d; n = g; } }
      if (!n) break;
      kette.push(n);
    }
    sp.ereignisse.push({ was: 'blitz', platz: t.platz, punkte: kette.map((g) => ({ x: g.x, z: g.z })) });
    kette.forEach((g, i) => treffer(sp, g, w, art, f * (1 - i * 0.06)));
  } else if (w.form === 'puls') {
    for (const g of inKreis(sp, t.x, t.z, w.weite)) {
      treffer(sp, g, w, art, f);
      if (w.sog && !GEGNER[g.art].boss) g.s = Math.max(0, g.s - w.sog);
    }
    sp.ereignisse.push({ was: 'puls', platz: t.platz, x: t.x, z: t.z, r: w.weite, art, linie: t.linie });
  }
}

function geschossSchritt(sp, p, dt) {
  const ziel = sp.gegner.find((g) => g.nr === p.ziel && g.leben > 0);
  if (ziel) { p.zx = ziel.x; p.zz = ziel.z; }
  const d = Math.hypot(p.zx - p.x, p.zz - p.z), schritt = p.tempo * dt;
  p.weg += schritt;
  if (d > schritt) { p.x += (p.zx - p.x) / d * schritt; p.z += (p.zz - p.z) / d * schritt; return true; }
  p.x = p.zx; p.z = p.zz;
  if (p.w.flaeche) {
    for (const g of inKreis(sp, p.x, p.z, p.w.flaeche)) treffer(sp, g, p.w, p.art, p.f);
    sp.ereignisse.push({ was: p.w.atom ? 'atom' : 'knall', x: p.x, z: p.z, r: p.w.flaeche, farbe: p.art === 'feuer' ? '#ff8a2a' : p.art === 'chaos' ? '#a94bff' : '#d8d0c0' });
  } else if (ziel) {
    treffer(sp, ziel, p.w, p.art, p.f);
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
    const z2 = inKreis(sp, g.x, g.z, r).reduce((s, o) => s + (GEGNER[o.art].boss ? 5 : 1), 0) + g.s * 0.001;
    if (z2 > n) { n = z2; best = g; }
  }
  return best && { x: best.x, z: best.z };
}

export function faehigkeit(sp, i) {
  const h = sp.held, held = HELDEN[sp.klasse], f = held.faehigkeiten[i];
  if (sp.phase === 'ende' || h.warte[i] > 0) return false;
  const k = heldFaktor(sp) * (1 + sp.welle * 0.09);
  const ev = (o) => sp.ereignisse.push(o);
  const alle = (x, z, r, w, art) => { for (const g of inKreis(sp, x, z, r)) treffer(sp, g, w, art, k); };
  let ort = null;
  if (['pfeilregen', 'netz', 'meteor', 'wolke'].includes(f.id)) {
    ort = dichteste(sp, h.x, h.z, 9, 1.8);
    if (!ort) return false;
  }
  if (f.id === 'erdspalter') { alle(h.x, h.z, 2.8, { schaden: 90, betaeubt: { dauer: 2.2, chance: 1 }, bruch: { anteil: 0.6, dauer: 5 } }, 'physisch'); ev({ was: 'puls', x: h.x, z: h.z, r: 2.8, art: 'physisch', stark: true }); }
  if (f.id === 'schrei') { for (const t of sp.tuerme) if (t && Math.hypot(t.x - h.x, t.z - h.z) < 4.5) t.eile = 7; ev({ was: 'puls', x: h.x, z: h.z, r: 4.5, art: 'blitz', stark: true }); }
  if (f.id === 'pfeilregen') sp.zonen.push({ ...ort, r: 2, zeit: 3, takt: 0.3, laden: 0, art: 'physisch', w: { schaden: 34, bruch: { anteil: 0.5, dauer: 4 } }, k, sorte: 'pfeile' });
  if (f.id === 'netz') { for (const g of inKreis(sp, ort.x, ort.z, 2.2)) { g.standRuhe = 0; betaeube(g, 3); g.standRuhe = 4; } ev({ was: 'puls', ...ort, r: 2.2, art: 'physisch', stark: true }); }
  if (f.id === 'meteor') sp.zonen.push({ ...ort, r: 2.4, zeit: 0.7, takt: 9, laden: 0.65, art: 'feuer', w: { schaden: 220, brand: { dps: 35, dauer: 4 } }, k, sorte: 'meteor' });
  if (f.id === 'nova') { alle(h.x, h.z, 3, { schaden: 50, kalt: { bremse: 0.6, dauer: 4, frost: 100 } }, 'kaelte'); for (const g of inKreis(sp, h.x, h.z, 3)) { if (g.gefroren <= 0) { g.gefroren = GEGNER[g.art].boss ? 1 : 2.4; g.frostRuhe = 3; } } ev({ was: 'puls', x: h.x, z: h.z, r: 3, art: 'kaelte', stark: true }); }
  if (f.id === 'wolke') sp.zonen.push({ ...ort, r: 2.2, zeit: 5, takt: 0.6, laden: 0, art: 'chaos', w: { schaden: 8, gift: { dps: 16, dauer: 4 } }, k, sorte: 'wolke' });
  if (f.id === 'sturm') { const l = inKreis(sp, h.x, h.z, 5.5); ev({ was: 'sturm', x: h.x, z: h.z, punkte: l.map((g) => ({ x: g.x, z: g.z })) }); for (const g of l) treffer(sp, g, { schaden: 80, fluch: { mehr: 0.4, dauer: 6 }, schock: { mehr: 0.2, dauer: 4 } }, 'blitz', k); }
  h.warte[i] = f.warte;
  ev({ was: 'faehigkeit', id: f.id });
  return true;
}

export function heldGehe(sp, x, z) {
  sp.held.ziel = { x: Math.max(-GRENZE.x, Math.min(GRENZE.x, x)), z: Math.max(-GRENZE.z, Math.min(GRENZE.z, z)) };
}

function heldSchritt(sp, dt, rx, rz) {
  const h = sp.held, def = HELDEN[sp.klasse];
  h.geht = false;
  if (rx || rz) { h.ziel = null; const l = Math.max(1, Math.hypot(rx, rz)); h.x += rx / l * def.tempo * dt; h.z += rz / l * def.tempo * dt; h.blick = Math.atan2(rx, rz); h.geht = true; }
  else if (h.ziel) {
    const d = Math.hypot(h.ziel.x - h.x, h.ziel.z - h.z), s = def.tempo * dt;
    if (d <= s) { h.x = h.ziel.x; h.z = h.ziel.z; h.ziel = null; }
    else { h.x += (h.ziel.x - h.x) / d * s; h.z += (h.ziel.z - h.z) / d * s; h.blick = Math.atan2(h.ziel.x - h.x, h.ziel.z - h.z); h.geht = true; }
  }
  h.x = Math.max(-GRENZE.x, Math.min(GRENZE.x, h.x)); h.z = Math.max(-GRENZE.z, Math.min(GRENZE.z, h.z));
  for (let i = 0; i < 2; i++) h.warte[i] = Math.max(0, h.warte[i] - dt);
  h.laden -= dt;
  if (h.laden > 0) return;
  const ziel = waehleZiel(sp, h, def.weite);
  if (!ziel) { h.laden = 0; return; }
  h.laden = def.takt;
  if (!h.geht) h.blick = Math.atan2(ziel.x - h.x, ziel.z - h.z);
  const w = { schaden: def.schaden, gift: sp.klasse === 'hexer' ? { dps: 7, dauer: 3 } : null, brand: sp.klasse === 'magierin' ? { dps: 8, dauer: 2 } : null, bruch: sp.klasse === 'krieger' || sp.klasse === 'waldlaeuferin' ? { anteil: 0.35, dauer: 2 } : null };
  const f = heldFaktor(sp) * (1 + sp.welle * 0.05);
  if (def.weite < 2) { sp.ereignisse.push({ was: 'hieb', x: ziel.x, z: ziel.z }); for (const g of inKreis(sp, ziel.x, ziel.z, 0.7)) treffer(sp, g, w, def.art, f); }
  else { sp.geschosse.push({ nr: sp.nr++, x: h.x, z: h.z, von: { x: h.x, z: h.z }, ziel: ziel.nr, zx: ziel.x, zz: ziel.z, tempo: 16, w, art: def.art, f, linie: 'held', stufe: 0, weg: 0, strecke: abstand(h, ziel) }); sp.ereignisse.push({ was: 'heldschuss' }); }
}

// ---------- Ein Zeitschritt ----------
export function schritt(sp, dt, eingabe = { x: 0, z: 0 }) {
  if (sp.phase === 'ende') return;
  sp.zeit += dt;
  if (sp.phase === 'bauen' && sp.countdown > 0) { sp.countdown -= dt; if (sp.countdown <= 0) { sp.countdown = 0; welleRufen(sp); } }
  while (sp.schlange.length && sp.schlange[0].ab <= sp.zeit) erscheine(sp, sp.schlange.shift().art);

  const held = HELDEN[sp.klasse], heiler = [];
  for (const g of sp.gegner) {
    if (g.leben <= 0) continue;
    const def = GEGNER[g.art];
    for (const k of ['brand', 'blutung', 'kalt', 'schock', 'bruch', 'fluch']) if (g[k] && (g[k].zeit -= dt) <= 0) g[k] = null;
    g.standRuhe -= dt; g.frostRuhe -= dt; g.puffRuhe -= dt;
    g.frost = Math.max(0, g.frost - dt * 6);
    if (g.brand) schaden(sp, g, g.brand.dps * dt, 'feuer', { dot: true });
    if (g.blutung) schaden(sp, g, g.blutung.dps * dt * (g.betaeubt > 0 || g.gefroren > 0 ? 1 : 1.3), 'physisch', { dot: true, durch: 1 });
    for (const q of g.gift) { q.zeit -= dt; schaden(sp, g, q.dps * dt, 'chaos', { dot: true }); }
    g.gift = g.gift.filter((q) => q.zeit > 0);
    if (g.leben <= 0) continue;
    if (def.regen && !g.brand) g.leben = Math.min(g.max, g.leben + g.max * def.regen * dt);
    if (def.heilt && (g.heilZeit -= dt) <= 0) { g.heilZeit = 3; if (g.gefroren <= 0 && g.betaeubt <= 0) heiler.push(g); }
    let v = def.tempo;
    if (g.kalt) v *= 1 - g.kalt.bremse;
    if (held.haelt && Math.hypot(g.x - sp.held.x, g.z - sp.held.z) < 1.6) v *= 1 - held.haelt * (def.boss ? 0.4 : 1);
    if (g.gefroren > 0) { g.gefroren -= dt; v = 0; }
    if (g.betaeubt > 0) { g.betaeubt -= dt; v = 0; }
    g.s += v * dt;
    const p = punktAufWeg(g.s);
    g.x = p.x - p.dz * g.versatz; g.z = p.z + p.dx * g.versatz; g.dx = p.dx; g.dz = p.dz; g.v = v;
    if (g.s >= WEGLAENGE) {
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

  heldSchritt(sp, dt, eingabe.x, eingabe.z);
  for (const t of sp.tuerme) if (t) turmSchritt(sp, t, dt);
  sp.geschosse = sp.geschosse.filter((p) => geschossSchritt(sp, p, dt));
  for (const z of sp.zonen) {
    z.zeit -= dt; z.laden -= dt;
    if (z.laden <= 0) {
      z.laden = z.takt;
      for (const g of inKreis(sp, z.x, z.z, z.r)) treffer(sp, g, z.w, z.art, z.k);
      sp.ereignisse.push({ was: z.sorte, x: z.x, z: z.z, r: z.r });
    }
  }
  sp.zonen = sp.zonen.filter((z) => z.zeit > 0);
  sp.gegner = sp.gegner.filter((g) => g.leben > 0);

  if (sp.herzen <= 0) { sp.phase = 'ende'; sp.sieg = false; sp.ereignisse.push({ was: 'ende' }); return; }
  if (sp.phase === 'welle' && !sp.schlange.length && !sp.gegner.length) {
    sp.gold += 30 + sp.welle * 5; sp.welle++;
    if (sp.welle >= WELLEN.length) { sp.phase = 'ende'; sp.sieg = true; sp.ereignisse.push({ was: 'ende' }); }
    else { sp.phase = 'bauen'; sp.countdown = 18; sp.ereignisse.push({ was: 'geschafft' }); }
  }
}
