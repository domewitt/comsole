// Was nur zu mehreren geht: Kreuzfeuer (zwei schießen auf dieselbe Stelle, ihre Waffen verschmelzen) und die gemeinsame Superwaffe (alle reißen zugleich).
// Jede Waffe gehört zu einem Stoff. Je zwei Stoffe ergeben eine Mischung, das sind fünfzehn
const STOFFE = ['wasser', 'blei', 'feuer', 'strom', 'irrsinn'], STOFF = {
  spritze: 'wasser', fisch: 'wasser', wal: 'wasser', pistole: 'blei', schrot: 'blei', mp: 'blei', mg: 'blei', minigun: 'blei', saege: 'blei', flamme: 'feuer', rakete: 'feuer', napalm: 'feuer', schwarm: 'feuer', atom: 'feuer', sonne: 'feuer',
  blitz: 'strom', laser: 'strom', rail: 'strom', orbital: 'strom', klavier: 'irrsinn', loch: 'irrsinn', bogen: 'irrsinn', loesch: 'irrsinn', urknall: 'irrsinn',
};
const MISCHUNG = {
  'wasser+wasser': { name: 'Springflut', farbe: '#7fe3f5' }, 'wasser+blei': { name: 'Eishagel', farbe: '#d9f8ff' }, 'wasser+feuer': { name: 'Dampfkessel', farbe: '#ffffff' }, 'wasser+strom': { name: 'Kettengewitter', farbe: '#9fe8ff' }, 'wasser+irrsinn': { name: 'Fischregen', farbe: '#8fd0c0' },
  'blei+blei': { name: 'Kugelhagel', farbe: '#ffe27a' }, 'blei+feuer': { name: 'Feuerregen', farbe: '#ff9a2e' }, 'blei+strom': { name: 'Magnetsturm', farbe: '#7db8ff' }, 'blei+irrsinn': { name: 'Klaviersalve', farbe: '#fffaf0' },
  'feuer+feuer': { name: 'Feuersturm', farbe: '#ff6a2e' }, 'feuer+strom': { name: 'Plasmasäule', farbe: '#ffc58a' }, 'feuer+irrsinn': { name: 'Höllentor', farbe: '#ff5a7a' },
  'strom+strom': { name: 'Gewitterfront', farbe: '#b48cff' }, 'strom+irrsinn': { name: 'Kurzschluss im Weltall', farbe: '#2ef2ff' }, 'irrsinn+irrsinn': { name: 'Realitätsfehler', farbe: '#ff7ad1', takt: 1.2 },
};
const MISCH_ZAHL = Object.keys(MISCHUNG).length, NAH = 170, MISCH_TAKT = .4;

// ---------- Kreuzfeuer ----------
function mischungVon(sp, ids) { // Bei dreien und mehr zählen die zwei stärksten verschiedenen Stoffe
  const l = ids.map((id) => sp.spieler.get(id).waffe).sort((a, b) => sp.k.eigenDps(b) - sp.k.eigenDps(a)).map((w) => STOFF[w]), a = l[0], b = l.find((s) => s !== a) || a; return [a, b].sort((p, q) => STOFFE.indexOf(p) - STOFFE.indexOf(q)).join('+');
}
function kreuzfeuerSchritt(sp, dt, kreuze) {
  const l = sp.vor > 0 || sp.fertig || kreuze.length < 2 ? [] : kreuze.filter((k) => { const s = sp.spieler.get(k.id); return s && (k.haelt || sp.zeit - s.letzter < .5); }), gruppen = [];
  if (l.length > 1) { // Wer dicht beieinander oder auf dieselbe Möwe zielt, gehört zusammen
    const ziel = l.map((k) => vorderste(sp, k.wx, k.wy, 20)), frei = new Set(l.keys()), nah = (i, j) => Math.hypot(l[i].wx - l[j].wx, l[i].wy - l[j].wy) < NAH || (ziel[i] && ziel[i] === ziel[j]);
    for (const i of l.keys()) { if (!frei.delete(i)) continue; const g = [i]; for (const a of g) for (const j of [...frei]) if (nah(a, j)) { frei.delete(j); g.push(j); } if (g.length > 1) gruppen.push(g.map((n) => l[n])); }
  }
  const alt = new Set(sp.kreuz);
  for (const g of gruppen) {
    const ids = g.map((k) => k.id); let z = [...alt].find((q) => q.leute.filter((id) => ids.includes(id)).length > 1); if (z) alt.delete(z); else sp.kreuz.push(z = { lad: 0, an: false, tick: 0, n: 0, art: '' });
    Object.assign(z, { leute: ids, rest: .35, x: g.reduce((s, k) => s + k.wx, 0) / g.length, y: g.reduce((s, k) => s + k.wy, 0) / g.length }); z.lad = Math.min(1, z.lad + dt / .35); const art = mischungVon(sp, ids);
    if (z.lad >= 1 && (!z.an || z.art !== art)) { z.an = true; z.art = art; const neu = !sp.bau.m[art]; sp.bau.m[art] = (sp.bau.m[art] || 0) + 1; sp.ereignisse.push(['kreuz', ids, art, z.x, z.y, neu ? Object.keys(sp.bau.m).length : 0]); }
    if (z.an && (z.tick -= dt) <= 0 && sp.sicht?.length) { const takt = MISCHUNG[z.art].takt || MISCH_TAKT; z.tick = takt; const n = ids.length, l = ids.map((id) => sp.k.eigenDps(sp.spieler.get(id).waffe)), [p, r] = z.art.split('+'), kraft = (p === r ? l.reduce((s, d) => s + d, 0) : Math.max(...l) * n * 1.5) * (1 + .25 * (n - 2)) * takt; zuende(sp, z, { id: ids[z.n++ % n], eigen: true, was: 'kreuz' }, kraft, 1 + .15 * (n - 2)); }
  }
  for (const z of alt) if ((z.rest -= dt) <= 0) z.weg = true; if (alt.size) sp.kreuz = sp.kreuz.filter((z) => !z.weg);
}
// p = Schaden, den alle in dieser Zeit allein gemacht hätten. Bei verschiedenen Stoffen zählt jeder wie der Stärkste und noch etwas mehr, sonst mischt keiner
function zuende(sp, z, q, p, gross) { // ein Schlag der Mischung
  const e = sp.ereignisse, { x, y } = z, regen = (art, menge, breit, dmg, weite, mehr) => { for (let i = 0; i < menge; i++) { const a = klemm(x + zufall(-breit, breit) * gross, 0, sp.vw), b = y + zufall(-110, 110); sp.geschosse.push({ art, x0: a - 90, y0: sp.oben - 200 - i * 60, x: a, y: b, t: 0, dauer: .3 + i * .03, dmg, weite: weite * gross, q, was: '', ...(mehr ? mehr() : {}) }); } };
  const naheste = (n) => sp.sicht.filter(lebt).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, Math.round(n * gross)), muend = (i) => { const s = sp.spieler.get(z.leute[i % z.leute.length]); return muendung(sp, s); };
  switch (z.art) {
    case 'wasser+wasser': e.push(['bumm', 'wal', x, y, 250 * gross]); flaeche(sp, q, x, y, p * .7, 250 * gross); wische(sp, q.id, x, y, 250, 3); break;
    case 'wasser+blei': regen('hagel', 6, 260, p * .3, 120); break;
    case 'wasser+feuer': e.push(['dampf', x, y, 300 * gross]); flaeche(sp, q, x, y, p * .6, 300 * gross); wische(sp, q.id, x, y, 420, 9); break;
    case 'wasser+strom': e.push(['blitz', [[x + 60, sp.oben - 20], [x, y]]]); flaeche(sp, q, x, y, p * .5, 120 * gross); springe(sp, q, x, y, p * .6, Math.round(10 * gross), null, true); break;
    case 'wasser+irrsinn': regen('fisch', 7, 330, p * .28, 130); break;
    case 'blei+blei': naheste(10).forEach((v, i) => { const [mx, my] = muend(i); e.push(['spur', 'kugel', mx, my, v.x, mitteY(v), 1.8]); tueWeh(sp, q, v, p * .4); }); break;
    case 'blei+feuer': regen('glut', 7, 280, p * .28, 130); break;
    case 'blei+strom': z.leute.forEach((id, i) => { const [mx, my] = muend(i), dx = x - mx, dy = y - my, f = 3200 / (Math.hypot(dx, dy) || 1); e.push(['strahl', 'rail', mx, my, mx + dx * f, my + dy * f, 60 * gross]); linie(sp, q, mx, my, mx + dx * f, my + dy * f, 70 * gross, p * .7 / z.leute.length); }); flaeche(sp, q, x, y, p * .3, 160 * gross); break;
    case 'blei+irrsinn': regen('klavier', 3, 240, p * .4, 200, () => ({ was: wahl(['klavier', 'kuehl', 'wanne']) })); break;
    case 'feuer+feuer': e.push(['bumm', 'napalm', x, y, 250 * gross]); sp.zonen.push({ art: 'feuer', x, y, r: 250 * gross, t: 0, dauer: 1.2, dps: p * .55, q: { ...q, heiss: .2 }, tick: 0 }); break;
    case 'feuer+strom': e.push(['saeule', x, 130 * gross]); spalte(sp, { ...q, heiss: .1 }, x, 130 * gross, p * .65); break;
    case 'feuer+irrsinn': sp.zonen.push({ art: 'loch', x, y, r: 280 * gross, t: 0, dauer: .9, dps: p * .35, q, tick: 0 }, { art: 'feuer', x, y, r: 240 * gross, t: 0, dauer: .9, dps: p * .35, q: { ...q, heiss: .15 }, tick: .07 }); e.push(['ton', 'loch']); break;
    case 'strom+strom': naheste(8).forEach((v) => { e.push(['blitz', [[v.x + zufall(-120, 120), sp.oben - 20], [v.x, mitteY(v)]]]); tueWeh(sp, q, v, p * .5); }); break;
    case 'strom+irrsinn': naheste(9).forEach((v, i) => { e.push(['glitch', v.x, mitteY(v), 90 * groesse(v) + 30]); if (i < 4) e.push(['blitz', [[x, y], [v.x, mitteY(v)]]]); tueWeh(sp, q, v, p * .5); }); break;
    default: e.push(['urknall', x, y]); naheste(8).forEach((v) => e.push(['glitch', v.x, mitteY(v), 120])); flaeche(sp, q, x, y, p * .4, 4000);
  }
}

// ---------- Gemeinsame Superwaffe ----------
// Sind alle voll, wartet die erste ausgelöste Superwaffe kurz auf die anderen. Reißen alle mit, kommt etwas, das es allein nicht gibt, höchstens einmal je Welle. Sonst bekommt jeder seine eigene
const GEMEINSAM = [{ id: 'rolle', name: 'Das Riesen-Fischbrötchen' }, { id: 'zug', name: 'Der Güterzug' }, { id: 'ende', name: 'Weltuntergang' }], MITREISSEN = 1.7;
const dabei = (sp) => [...sp.spieler.values()].filter((s) => sp.zeit - s.letzter < 12); // wer sein Handy weggelegt hat, hält die anderen nicht auf
const alleVoll = (sp) => { if (sp.gemeinsamWar) return false; const l = dabei(sp); return l.length > 1 && l.every((s) => s.flut >= 1); };
function reisseMit(sp, id) { // true, wenn der Riss für die gemeinsame Superwaffe zählt
  if (!sp.gemein) { if (!alleVoll(sp)) return false; const soll = dabei(sp).map((s) => s.id); if (!soll.includes(id)) return false; sp.gemein = { t: MITREISSEN, soll, dran: new Set() }; }
  const g = sp.gemein; g.dran.add(id); stand(sp, id).flut = 0; const fehlt = g.soll.filter((p) => !g.dran.has(p)); if (fehlt.length) sp.ereignisse.push(['mitreissen', id, fehlt, [...g.dran]]); else gemeinsam(sp, [...g.dran]); return true;
}
function gemeinsamSchritt(sp, dt) {
  const voll = sp.vor <= 0 && !sp.fertig && !sp.gemein && alleVoll(sp); if (voll && !sp.allevoll) sp.ereignisse.push(['allevoll', dabei(sp).map((s) => s.id)]); sp.allevoll = voll;
  const g = sp.gemein; if (!g) return; if (sp.fertig) { for (const id of g.dran) lade(sp, stand(sp, id), 1); sp.gemein = null; return; } // Welle vorbei: Ladung zurück
  if ((g.t -= dt) <= 0) { sp.gemein = null; for (const id of g.dran) eigeneSuper(sp, id); }
}
function gemeinsam(sp, ids) {
  sp.gemein = null; sp.gemeinsamWar = true; const n = ids.length, s = GEMEINSAM[sp.bau.gemein++ % GEMEINSAM.length], kraft = sp.k.superKraft * Math.max(...SUPER.filter((q) => sp.bau.s[q.id]).map((q) => q.kraft)) * 1.6 * n, q = { id: ids[0], eigen: true, was: 'super' }, r = Math.random() < .5 ? 1 : -1; sp.ereignisse.push(['gemeinsam', ids, s.id, s.name]);
  if (s.id === 'ende') SUPER.forEach((w, i) => starteSuper(sp, w.id, { ...q, id: ids[i % n] }, kraft * .5, sp.vw * zufall(.3, .7), 500, -i * .45)); else sp.supers.push({ id: s.id, q, dmg: kraft, t: 0, dran: new Set(), n: 0, r, x: 0, y: 0, leute: ids });
}
// Riesen-Fischbrötchen: hüpft einmal quer durchs Bild. Jeder Aufprall trifft alles, und die Theke ist danach wieder voll
const ROLLE = { dauer: 3.4, spruenge: 4, r: 300 };
const rolleOrt = (sp, f) => { const u = f.t / ROLLE.dauer, h = Math.abs(Math.cos(u * ROLLE.spruenge * Math.PI)); return [(f.r > 0 ? u : 1 - u) * (sp.vw + 900) - 450, 900 - h * (520 - sp.oben * .5)]; };
function rolleSchritt(sp, f) {
  const [x, y] = rolleOrt(sp, f), auf = Math.floor(f.t / ROLLE.dauer * ROLLE.spruenge + .5); f.x = x; f.y = y; for (const v of [...sp.voegel]) if (lebt(v) && !f.dran.has(v) && Math.hypot(v.x - x, mitteY(v) - y) < ROLLE.r + 40) { f.dran.add(v); v.blase = 0; tueWeh(sp, f.q, v, f.dmg); }
  if (auf > f.n && f.n < ROLLE.spruenge) { f.n = auf; sp.ereignisse.push(['aufprall', x, 1130]); flaeche(sp, f.q, x, 700, f.dmg * .35, 5000); for (const k of sp.klekse) k.hp = 0; if (sp.broetchen < sp.broetchenVoll) sp.broetchen = Math.min(sp.broetchenVoll, sp.broetchen + Math.ceil(sp.broetchenVoll / ROLLE.spruenge)); } if (f.t > ROLLE.dauer) f.weg = true;
}
// Güterzug: fährt auf einer Achterbahn durch den Himmel. Vorher tutet er, da lassen alle fallen, was sie haben
const ZUG = { dauer: 3.8, wagen: 7, lang: 330 };
const zugY = (sp, x) => 520 + sp.oben * .35 + 210 * Math.sin(x / 330), zugKopf = (sp, f) => -200 + (sp.vw + ZUG.lang * (ZUG.wagen + 1) + 400) * f.t / ZUG.dauer; // Weg des Kopfes, von der Startseite aus
function zugSchritt(sp, f) {
  if (!f.n) { f.n = 1; allesFallen(sp); sp.ereignisse.push(['tuut', 1]); } const kopf = zugKopf(sp, f);
  for (const v of [...sp.voegel]) { if (!lebt(v) || f.dran.has(v)) continue; const w = f.r > 0 ? v.x : sp.vw - v.x; if (w < kopf && w > kopf - ZUG.lang * ZUG.wagen) { f.dran.add(v); v.blase = 0; const nah = Math.abs(mitteY(v) - zugY(sp, w)) < 300; tueWeh(sp, f.q, v, f.dmg * (nah ? 1.4 : .7)); if (nah) sp.ereignisse.push(['bumm', 'rakete', v.x, mitteY(v), 130]); } }
  for (const s of sp.schiss) s.weg = true; if (f.t > ZUG.dauer) f.weg = true;
}
