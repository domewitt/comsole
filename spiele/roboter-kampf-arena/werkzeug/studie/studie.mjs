// Balancing-Studie: KI gegen KI, ohne Anzeige.  node studie.mjs <projekt> <reihe> <teil> <von> [limit]
// Reihen: waffen (Waffen gegeneinander, Stufe I/III/V), teile (ein Bauteil getauscht), leiter (Leiter-Stufen gegeneinander), crusher,
//         preis (Preis-Leistung: ein Teil getauscht gegen vier Gegner; FOKUS="Basis,Allrad,…" wählt Varianten), dps (Schaden je Sekunde gegen
//         formen (jede Bauform gegen jede Waffe, siehe formen.py), dps (Schaden je Sekunde gegen
//         einen unzerstörbaren Sandsack – taugt für Rotoren und Axt, nicht für Crusher und Flipper). Auswertung der Reihe preis: python3 preis.py <ordner>
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const [ordner, reihe, teil = '0', von = '1', limit = '0'] = process.argv.slice(2);
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
page.on('pageerror', (e) => console.error('ERR', String(e.stack || e).slice(0, 300)));
page.on('console', (m) => { const t = m.text(); if (t.startsWith('{')) console.log(t); });
await page.route('http://spiel.test/**', (route) => {
  let p = new URL(route.request().url()).pathname; if (p === '/') p = '/index.html';
  const d = path.join(ordner, path.normalize(p));
  if (!fs.existsSync(d)) return route.fulfill({ status: 404, body: '' });
  route.fulfill({ status: 200, contentType: TYP[path.extname(d)] || 'application/octet-stream', body: fs.readFileSync(d) });
});
await page.goto('http://spiel.test/');
await page.waitForFunction(() => window.botschmiede, null, { timeout: 30000 });
await page.evaluate(async ([reihe, teil, von, limit, FOKUS, BAL, STUFEN]) => {
  const app = window.botschmiede, ar = app.arena;
  const M = await import('/src/module.js'), T = await import('/src/messung.js'), L = await import('/src/leiter.js');
  const { Bot } = await import('/src/bot.js'), { Pilot } = await import('/src/ai.js'), { ton } = await import('/src/sound.js');
  app.zeigeTab('arena'); ar.aktiv = false; app.speichern = () => {}; ton.aus = true; for (const n of Object.getOwnPropertyNames(Object.getPrototypeOf(ton))) if (n !== 'constructor' && typeof ton[n] === 'function') ton[n] = () => {};
  // BAL='{"global":{"schaden":0.6}}' – Balance-Werte für diesen Lauf überschreiben (nur im Speicher)
  if (BAL) { const B = await import('/src/balance.js'); const misch = (z, q) => { for (const [k, v] of Object.entries(q)) { if (v && typeof v === 'object' && !Array.isArray(v)) misch(z[k], v); else z[k] = v; } }; misch(B.balance, JSON.parse(BAL)); }
  function kampf(bpA, bpB, seed, maxSek = 100, pA = 4, pB = 4, auto = false) {
    ar.neueWelt();
    const a = new Bot(ar, bpA, app.kat, { x: 0, z: 1.05, yaw: 0 }, 'spieler');
    const b = new Bot(ar, bpB, app.kat, { x: 0, z: -1.05, yaw: Math.PI }, 'gegner');
    Object.assign(ar, { spieler: a, gegner: b, bots: [a, b], zeit: 0, akku: 0, countdown: 0, laeuft: true, pause: false, zeitlupe: 0, stopp: 0, finisher: null, ausstehend: null });
    ar.pilot = new Pilot(pB, b, a, ar, seed);
    const pa = new Pilot(pA, a, b, ar, seed * 31 + 7);
    a.immobil = b.immobil = 0;
    if (globalThis.__vorher) globalThis.__vorher(a, b);
    for (const l of ar.labels || []) l.el.remove();
    ar.labels = [];
    let ende = null;
    ar.beenden = (e) => { ende = e; ar.laeuft = false; };
    // auto: wie die Auto-Attack eines Menschen – die Klemme greift, sobald der Gegner im Wirkbereich steht, und lässt nicht von selbst los
    ar.spielerSteuerung = (d, dt) => { const st = pa.update(dt || 1 / 60); if (auto && a.arm?.def.ausloesen === 'halten' && a.arm.rt.alive) st.arm = a.inArmZone(b); return st; };
    ar.meldung = () => {}; ar.comic = () => {}; ar.rumble = () => {};
    try { for (let n = 0; ar.laeuft && ar.zeit < maxSek && n < maxSek * 60 + 10; n++) ar.simuliere(1 / 60); }
    finally { ar.laeuft = false; delete ar.beenden; delete ar.spielerSteuerung; delete ar.meldung; delete ar.comic; delete ar.rumble; }
    const ia = a.integritaet(), ib = b.integritaet();
    const sieg = ende?.sieger ? (ende.sieger === a ? 1 : 0) : (Math.abs(ia - ib) < 0.02 ? 0.5 : ia > ib ? 1 : 0);
    const gz = +(a.statistik.griffZeit || 0).toFixed(1), gn = a.statistik.griffe || 0;
    const aufteilen = (bot) => {
      const ev = bot.ereignisse.filter((e) => e.typ === 'treffer' && !e.selbst);
      const krit = ev.filter((e) => e.krit).reduce((x, e) => x + (e.gesamt || 0), 0), normal = ev.filter((e) => !e.krit).reduce((x, e) => x + (e.gesamt || 0), 0);
      const alles = Object.values(bot.zonen).reduce((x, z) => x + (z.schaden || 0), 0);
      // Innenleben (Akku, Steuerung): Durchschlag aus normalen und aus kritischen Treffern
      const innen = (k) => ev.filter((e) => !!e.krit === k).reduce((x, e) => x + (['akku', 'steuerung'].includes(e.zone) ? e.schaden || 0 : 0) + (e.durch?.schaden || 0), 0);
      return { in: Math.round(innen(false)), ik: Math.round(innen(true)), n: Math.round(normal), k: Math.round(krit), r: Math.round(Math.max(0, alles - normal - krit)), nk: ev.filter((e) => e.krit).length, ns: ev.filter((e) => e.superKrit).length, nt: ev.length };
    };
    const da = aufteilen(a), db = aufteilen(b);
    // Zustand jeder Sektion am Ende (0–1) und Rückschläge – zeigt, woran ein Bot K.o. geht
    const zonen = (bot) => Object.fromEntries(Object.entries(bot.zonen).map(([k, z]) => [k, +(Math.max(0, z.hp) / z.max).toFixed(2)]));
    const r = { za: zonen(a), zb: zonen(b), ra: a.statistik.rueckschlaege || 0, rb: b.statistik.rueckschlaege || 0, da, db, gz, gn, sieg, diff: +(ia - ib).toFixed(3), zeit: +ar.zeit.toFixed(1), ko: ende ? 1 : 0, grund: ende ? String(ende.grund || '').slice(0, 40) : 'Zeit', ia: +ia.toFixed(2), ib: +ib.toFixed(2), sa: Math.round(a.statistik.schadenAusgeteilt), sb: Math.round(b.statistik.schadenAusgeteilt), ta: a.statistik.treffer, tb: b.statistik.treffer };
    a.entfernen(); b.entfernen();
    return r;
  }
  const pz = (f, s, h, d, a = 0, st = 0) => ({ front: f, links: s, rechts: s, heck: h, deckel: d, waffe: 0, akku: a, steuerung: st });
  const BAU = {
    1: { akku: 'klein', steuerung: 'basis', antrieb: 'standard', material: 'alu', front: 'keil', aufrichter: 'keine', radschutz: 'keine', panzer: pz(1, 0, 0, 0) },
    3: { akku: 'mittel', steuerung: 'sport', antrieb: 'kraft1', material: 'alu', front: 'keil', aufrichter: 'hebel', radschutz: 'kasten', panzer: pz(2, 1, 1, 1) },
    5: { akku: 'gross', steuerung: 'kreisel', antrieb: 'kraft2', fahrwerk: 'fw2', material: 'stahl', front: 'keil', aufrichter: 'doppel', radschutz: 'voll', panzer: pz(3, 2, 2, 2, 1, 1) },
  };
  const bau = (stufe, waffe, extra = {}) => ({ ...M.STANDARD_KONFIG, deko: [], extras: [], heckwaffe: 'keine', magnet: 'keine', uebersetzung: 0, ...BAU[stufe], ...extra, waffe });
  const typen = Object.keys(M.WAFFEN).filter((t) => t !== 'keine');
  const SEEDS = limit < 0 ? [11, 23, 37, 41, 53, 67] : [11, 23, 37];
  const jobs = [];
  if (reihe === 'waffen') {
    for (const st of [1, 3, 5]) for (let i = 0; i < typen.length; i++) for (let j = i + 1; j < typen.length; j++) for (const seed of SEEDS) for (const seite of [0, 1]) {
      const a = typen[i], b = typen[j];
      if (FOKUS && a !== FOKUS && b !== FOKUS) continue;
      jobs.push({ info: { reihe, st, a, b, seed, seite }, run: () => { const A = M.generiereBot(bau(st, `${a}${st}`), { name: 'A' }), B = M.generiereBot(bau(st, `${b}${st}`), { name: 'B' }); const r = seite ? kampf(B, A, seed) : kampf(A, B, seed); if (seite) { r.sieg = 1 - r.sieg; r.diff = -r.diff; [r.sa, r.sb, r.ta, r.tb, r.ia, r.ib] = [r.sb, r.sa, r.tb, r.ta, r.ib, r.ia]; } return r; } });
    }
  }
  const ART = { flipper: 'lauer', hammer: 'lauer', hspinner: 'hitrun', crusher: 'schieber' };
  // Der Horizontalspinner darf kein Allrad und keine Vollverkleidung (Kombinationsregeln) – die freie Energie steckt ein Spieler
  // in schnelle Brushless-Motoren und Radkästen
  const AUSBAU = { crusher: (st) => ({ antrieb: st >= 5 ? 'kraft2' : 'kraft1', magnet: st >= 3 ? 'magnet2' : 'magnet1', fahrwerk: st >= 5 ? 'fw2' : 'fw1' }),
    hspinner: (st) => (st >= 5 ? { antrieb: 'speed3', radschutz: 'kasten' } : st >= 3 ? { antrieb: 'speed2' } : {}) };
  const bot = (st, typ, name, form = 0) => {
    const k = bau(st, `${typ}${st}`, AUSBAU[typ]?.(st) || {});
    if (form) k.form = { waffe: form };
    M.bereinige(k, 'waffe');
    const bp = M.generiereBot(k, { name });
    bp.verhalten = ART[typ] || null;
    return { bp, e: M.energieKosten(k) };
  };
  if (reihe === 'duell') {
    // Waffe gegen Waffe mit passender Fahrweise und passendem Bau: Flipper und Axt lauern (Front zum Gegner, zuschlagen, wenn er
    // nah ist), der Horizontalspinner kommt von der Seite und haut ab (Hit-and-Run), der Crusher ist ein Einklemm-Bot (Allrad,
    // Haftmagnete, Fahrwerk) und drückt den Gegner an die Bande. Spinner, Trommel und Säge fahren frontal. Ergebnis je Paar und Stufe –
    // auswerten mit: python3 duell.py <ordner>. Ziel ist kein Schere-Stein-Papier: Generalisten und Spezialisten mit klarer Schwäche
    // dürfen sein, aber keine Waffe soll gegen fast alle verlieren oder gegen alle gewinnen.
    for (const st of STUFEN.split(',').map(Number)) for (let i = 0; i < typen.length; i++) for (let j = i + 1; j < typen.length; j++) for (const seed of SEEDS) for (const seite of [0, 1]) {
      const a = typen[i], b = typen[j];
      if (FOKUS && a !== FOKUS && b !== FOKUS) continue;
      jobs.push({ info: { reihe, st, a, b, seed, seite }, run: () => {
        const A = bot(st, a, 'A'), B = bot(st, b, 'B');
        const r = seite ? kampf(B.bp, A.bp, seed) : kampf(A.bp, B.bp, seed);
        if (seite) { r.sieg = 1 - r.sieg; r.diff = -r.diff; [r.sa, r.sb] = [r.sb, r.sa]; }
        r.ea = A.e; r.eb = B.e;
        return r;
      } });
    }
  }
  if (reihe === 'formen') {
    // Bauformen: jede Form jeder Waffe (Stufe aus STUFEN, Standard III) mit passender Fahrweise gegen jede Waffe in der Grundform –
    // auch gegen die eigene. Auswerten mit: python3 formen.py <ordner>. Ziel: keine Form deutlich besser oder schlechter als die Grundform.
    const st = +(STUFEN.split(',')[1] || 3);
    for (const a of typen) for (let f = 0; f < (M.WAFFEN_FORMEN[a]?.length || 1); f++) for (const b of typen) for (const seed of SEEDS) for (const seite of [0, 1]) {
      if (FOKUS && a !== FOKUS) continue;
      jobs.push({ info: { reihe, st, a, f, b, seed, seite }, run: () => {
        const A = bot(st, a, 'A', f), B = bot(st, b, 'B');
        const r = seite ? kampf(B.bp, A.bp, seed) : kampf(A.bp, B.bp, seed);
        if (seite) { r.sieg = 1 - r.sieg; r.diff = -r.diff; [r.sa, r.sb, r.ta, r.tb] = [r.sb, r.sa, r.tb, r.ta]; }
        return r;
      } });
    }
  }
  if (reihe === 'crusher') {
    // Crusher je Stufe gegen den Durchschnitt (Vertikalspinner, Trommel, Axt gleicher Stufe), mit und ohne Allrad
    for (const st of [1, 2, 3, 4, 5]) for (const rad of ['standard', 'kraft2']) for (const g of ['vspinner', 'trommel', 'hammer']) for (const seed of [11, 23]) for (const seite of [0, 1]) {
      const basis = st <= 2 ? 1 : st <= 3 ? 3 : 5;
      jobs.push({ info: { reihe, st, rad, g, seed, seite }, run: () => { const A = M.generiereBot(bau(basis, `crusher${st}`, { antrieb: rad }), { name: 'A' }), B = M.generiereBot(bau(basis, `${g}${st}`, { antrieb: rad }), { name: 'B' }); const r = seite ? kampf(B, A, seed) : kampf(A, B, seed); if (seite) { r.sieg = 1 - r.sieg; r.diff = -r.diff; [r.sa, r.sb] = [r.sb, r.sa]; } return r; } });
    }
  }
  if (reihe === 'teile') {
    const mit = (o) => ({ ...T.BASIS, ...o, panzer: { ...T.BASIS.panzer, ...(o.panzer || {}) } });
    const gegner = { Spinner: T.BASIS, Flipper: mit({ waffe: 'flipper2' }), Axt: mit({ waffe: 'hammer2' }) };
    const e0 = M.energieKosten(T.BASIS);
    for (const [name, v] of Object.entries(T.VARIANTEN)) for (const [gn, g] of Object.entries(gegner)) for (const seed of [11, 23, 37, 41, 53, 67]) for (const seite of [0, 1]) {
      const k = mit(v);
      jobs.push({ info: { reihe, name, gegner: gn, seed, seite, de: M.energieKosten(k) - e0 }, run: () => { const A = M.generiereBot(k, { name: 'A' }), B = M.generiereBot(g, { name: 'B' }); const r = seite ? kampf(B, A, seed) : kampf(A, B, seed); if (seite) { r.sieg = 1 - r.sieg; r.diff = -r.diff; } return r; } });
    }
  }
  if (reihe === 'pruefstand') {
    // Prüfstand: Angreifer mit KI gegen einen wehrlosen Sandsack (fährt nicht, wehrt sich nicht). Misst, wie schnell eine Waffe
    // ein Ziel zerlegt, das nicht ausweicht – so wie ein Mensch einen schwächeren Computergegner bearbeitet.
    const still = { update: () => ({ gas: 0, lenk: 0, waffe: false, arm: false, aufrichten: false }) };
    for (const st of [1, 3, 5]) for (const rad of ['standard', 'kraft2']) for (const t of typen) for (const seed of [11, 23, 37]) {
      jobs.push({ info: { reihe, st, rad, t, seed }, run: () => {
        const A = M.generiereBot(bau(st, `${t}${st}`, { antrieb: rad }), { name: 'A' }), B = M.generiereBot(bau(st, 'keine', { front: 'keine' }), { name: 'B' });
        const alt = Pilot.prototype.update;
        // der Pilot auf Seite B (ar.pilot) ist der Sandsack
        Pilot.prototype.update = function (dt) { return this === ar.pilot ? still.update() : alt.call(this, dt); };
        try { return kampf(A, B, seed, 60); } finally { Pilot.prototype.update = alt; }
      } });
    }
  }
  if (reihe === 'spieler') {
    // Spieler-Ersatz: bester Pilot mit Auto-Attack und passend ausgebautem Bot gegen den Leiter-Gegner der Stufe n (mit dessen eigenem Piloten)
    const PLAN = { 6: [1, 1, 'standard'], 12: [3, 2, 'kraft1'], 20: [3, 3, 'kraft2'], 30: [5, 4, 'kraft2'], 40: [5, 5, 'kraft2'] };
    for (const n of [6, 12, 20, 30, 40]) for (const t of typen) for (const seed of [11, 23, 37, 41]) {
      const [stufe, wl, rad] = PLAN[n];
      jobs.push({ info: { reihe, n, t, wl, seed }, run: () => { const A = M.generiereBot(bau(stufe, `${t}${wl}`, { antrieb: rad }), { name: 'A' }), G = L.gegnerFuerStufe(n); const r = kampf(A, G.bp, seed, 100, 5, G.pilot, true); r.ea = M.energieKosten(bau(stufe, `${t}${wl}`, { antrieb: rad })); r.eb = G.energie; r.wb = G.konfig.waffe; return r; } });
    }
  }
  if (reihe === 'dauer') {
    const PLAN = { 6: [1, 1, 'standard'], 12: [3, 2, 'kraft1'], 20: [3, 3, 'kraft2'], 30: [5, 4, 'kraft2'], 40: [5, 5, 'kraft2'] };
    for (const n of [6, 12, 20, 30, 40]) for (const t of typen) for (const seed of [11, 23]) {
      const [stufe, wl, rad] = PLAN[n];
      jobs.push({ info: { reihe, art: 'leiter', n, t, seed }, run: () => { const A = M.generiereBot(bau(stufe, `${t}${wl}`, { antrieb: rad }), { name: 'A' }), G = L.gegnerFuerStufe(n); const r = kampf(A, G.bp, seed, 180, 5, G.pilot, true); r.wb = G.konfig.waffe; return r; } });
    }
    for (const st of [1, 3, 5]) for (let i = 0; i < typen.length; i++) for (let j = i + 1; j < typen.length; j++) for (const seed of [11]) {
      const a = typen[i], b = typen[j];
      jobs.push({ info: { reihe, art: 'gleich', st, t: a, g: b, seed }, run: () => kampf(M.generiereBot(bau(st, `${a}${st}`), { name: 'A' }), M.generiereBot(bau(st, `${b}${st}`), { name: 'B' }), seed, 180) });
    }
  }
  if (reihe === 'pruefmax') {
    // Prüfstand mit einem auf Synergie getrimmten Spätspiel-Bot: breites Chassis, Allrad Brushless Pro, Magnete II, Werksfahrwerk
    const still = () => ({ gas: 0, lenk: 0, waffe: false, arm: false, aufrichten: false });
    for (const t of typen) for (const seed of [11, 23, 37]) {
      jobs.push({ info: { reihe, t, seed }, run: () => {
        const k = bau(5, `${t}5`, { antrieb: 'kraft4', chassis: 'breit', magnet: 'magnet2', fahrwerk: 'fw4', steuerung: 'renn' });
        const A = M.generiereBot(k, { name: 'A' }), B = M.generiereBot(bau(5, 'keine', { front: 'keine' }), { name: 'B' });
        const alt = Pilot.prototype.update;
        Pilot.prototype.update = function (dt) { return this === ar.pilot ? still() : alt.call(this, dt); };
        try { const r = kampf(A, B, seed, 60, 5, 4, true); r.faktor = +(A.zonen?.profil?.waffe?.faktor ?? 0).toFixed(2); r.syn = +(A.zonen?.profil?.waffe?.synergie ?? 0).toFixed(2); return r; } finally { Pilot.prototype.update = alt; }
      } });
    }
  }
  if (reihe === 'leiter') {
    for (const n of [1, 3, 5, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 50, 60]) for (const d of [3, 6, 10]) for (const seed of [11, 23]) for (const seite of [0, 1]) {
      jobs.push({ info: { reihe, n, d, seed, seite }, run: () => { const A = L.gegnerFuerStufe(n), B = L.gegnerFuerStufe(n + d); const r = seite ? kampf(B.bp, A.bp, seed) : kampf(A.bp, B.bp, seed); if (seite) { r.sieg = 1 - r.sieg; r.diff = -r.diff; } r.ea = A.energie; r.eb = B.energie; r.wa = A.konfig.waffe; r.wb = B.konfig.waffe; return r; } });
    }
  }
  if (reihe === 'preis') {
    // Preis-Leistung: Basis-Bot mit je einem getauschten Teil gegen vier Gegner, Seiten getauscht
    const mit = (o) => ({ ...T.BASIS, ...o, panzer: { ...T.BASIS.panzer, ...(o.panzer || {}) } });
    const gegner = { Spinner: T.BASIS, Flipper: mit({ waffe: 'flipper2' }), Axt: mit({ waffe: 'hammer2' }), Saege: mit({ waffe: 'saege2' }) };
    const V = {
      'Basis': {},
      'Magnete I': { magnet: 'magnet1' }, 'Magnete II': { magnet: 'magnet2' },
      'Fahrwerk II': { fahrwerk: 'fw2' }, 'Fahrwerk IV': { fahrwerk: 'fw4' },
      'Kunststoff': { material: 'uhmw' }, 'Stahl': { material: 'stahl' }, 'Titan': { material: 'titan' },
      'Akku L': { akku: 'gross' }, 'Brushless': { antrieb: 'speed2' }, 'Brushless Pro': { antrieb: 'speed3' }, 'Allrad': { antrieb: 'kraft1' },
      'Kreisel': { steuerung: 'kreisel' }, 'Vektor': { steuerung: 'vektor' }, 'Renn': { steuerung: 'renn' },
      'Gabel': { front: 'gabel' }, 'Katapult': { aufrichter: 'katapult' }, 'Vollverkleidung': { radschutz: 'voll' },
      'Breit': { chassis: 'breit' }, 'Flachbau': { chassis: 'flach' }, 'Invertierbar': { chassis: 'invertierbar' },
      'Invertierbar ohne Aufrichter': { chassis: 'invertierbar', aufrichter: 'keine' },
      'Vspinner I': { waffe: 'vspinner1' }, 'Vspinner III': { waffe: 'vspinner3' },
      'Trommel I': { waffe: 'trommel1' }, 'Trommel II': { waffe: 'trommel2' }, 'Trommel III': { waffe: 'trommel3' },
      'Saege I': { waffe: 'saege1' }, 'Saege II': { waffe: 'saege2' }, 'Saege III': { waffe: 'saege3' }, 'Hspinner I': { waffe: 'hspinner1' }, 'Hspinner II': { waffe: 'hspinner2' }, 'Hspinner III': { waffe: 'hspinner3' },
    };
    const e0 = M.energieKosten(T.BASIS);
    const nur = FOKUS ? FOKUS.split(',') : null;
    for (const [name, v] of Object.entries(V)) if (!nur || nur.includes(name)) for (const [gn, g] of Object.entries(gegner)) for (const seed of [11, 23, 37, 41]) for (const seite of [0, 1]) {
      const k = mit(v);
      jobs.push({ info: { reihe, name, gegner: gn, seed, seite, de: M.energieKosten(k) - e0 }, run: () => { const A = M.generiereBot(k, { name: 'A' }), B = M.generiereBot(g, { name: 'B' }); const r = seite ? kampf(B, A, seed) : kampf(A, B, seed); if (seite) { r.sieg = 1 - r.sieg; r.diff = -r.diff; } return r; } });
    }
  }
  if (reihe === 'dps') {
    // Schaden je Sekunde jeder Waffe und Stufe gegen einen Sandsack (Basis-Bot ohne Waffe, wehrt sich nicht) – Grundlage des Kennwerts Angriff
    const still = () => ({ gas: 0, lenk: 0, waffe: false, arm: false, aufrichten: false });
    const sack = { ...T.BASIS, waffe: 'keine', front: 'keine' };
    for (const t of typen) for (const st of [1, 2, 3, 4, 5]) for (const seed of [11, 23, 37, 41, 53, 67]) {
      jobs.push({ info: { reihe, t, st, seed }, run: () => {
        const A = M.generiereBot({ ...T.BASIS, waffe: `${t}${st}` }, { name: 'A' }), B = M.generiereBot(sack, { name: 'B' });
        const alt = Pilot.prototype.update;
        Pilot.prototype.update = function (dt) { return this === ar.pilot ? still() : alt.call(this, dt); };
        globalThis.__vorher = (a, b) => { for (const z of Object.values(b.zonen)) { z.hp = z.max = 1e6; } };
        try { const r = kampf(A, B, seed, 30, 5, 4, true); r.syn = +(A.zonen?.profil?.waffe?.synergie ?? 1).toFixed(3); return r; } finally { Pilot.prototype.update = alt; globalThis.__vorher = null; }
      } });
    }
  }
  let nr = 0;
  for (let i = 0; i < jobs.length; i++) {
    if (i % von !== teil) continue;
    if (limit > 0 && nr >= limit) break;
    nr++;
    let r;
    const t0 = performance.now();
    try { r = jobs[i].run(); } catch (e) { r = { fehler: String(e.stack || e).slice(0, 200) }; }
    console.log(JSON.stringify({ ...jobs[i].info, ...r, ms: Math.round(performance.now() - t0) }));
    if (nr % 3 === 0) await new Promise((ok) => setTimeout(ok, 0));
  }
}, [reihe, +teil, +von, +limit, process.env.FOKUS || '', process.env.BAL || '', process.env.STUFEN || '1,3,5']);
await browser.close();
