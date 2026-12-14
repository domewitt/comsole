// Gegnerklassen-Messung: jede Klasse der Leiter gegen fünf typische Spielerbauten, Computer gegen Computer, ohne Anzeige.
//   node klassen.mjs <projekt> <stufe> [arena] [seeds] [klassen,kommagetrennt]
// Ausgabe: je Klasse und Bau die Siege des Spielerbaus (z. B. 2/4). Zeigt, ob der Konter einer Klasse wirklich hilft.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const [ordner, stufe = '22', arena = 'werkhalle', seeds = '4', nur = ''] = process.argv.slice(2);
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
page.on('pageerror', (e) => console.error('ERR', String(e.stack || e).slice(0, 300)));
page.on('console', (m) => { const t = m.text(); if (t.startsWith('#')) console.log(t.slice(1)); });
await page.route('http://spiel.test/**', (route) => {
  let p = new URL(route.request().url()).pathname; if (p === '/') p = '/index.html';
  const d = path.join(ordner, path.normalize(p));
  if (!fs.existsSync(d)) return route.fulfill({ status: 404, body: '' });
  route.fulfill({ status: 200, contentType: TYP[path.extname(d)] || 'application/octet-stream', body: fs.readFileSync(d) });
});
await page.goto('http://spiel.test/?stumm');
await page.waitForFunction(() => window.botschmiede, null, { timeout: 30000 });
await page.evaluate(async ([stufe, arena, seeds, nur]) => {
  const app = window.botschmiede, ar = app.arena;
  const M = await import('/src/module.js'), L = await import('/src/leiter.js'), { KLASSEN } = await import('/src/gegnerTypen.js');
  const { Bot } = await import('/src/bot.js'), { Pilot } = await import('/src/ai.js'), { ton } = await import('/src/sound.js');
  app.zeigeTab('arena'); ar.aktiv = false; app.speichern = () => {}; ton.aus = true;
  for (const k of Object.getOwnPropertyNames(Object.getPrototypeOf(ton))) if (typeof ton[k] === 'function' && k !== 'constructor') ton[k] = () => {};
  ar.setzeArena(arena, false);
  function kampf(kA, bpB, seed, maxSek = 120) {
    ar.neueWelt();
    const a = new Bot(ar, M.generiereBot(kA, { name: 'A' }), app.kat, { x: 0, z: 1.05, yaw: 0 }, 'spieler');
    const b = new Bot(ar, JSON.parse(JSON.stringify(bpB)), app.kat, { x: 0, z: -1.05, yaw: Math.PI }, 'gegner');
    Object.assign(ar, { spieler: a, gegner: b, bots: [a, b], zeit: 0, akku: 0, countdown: 0, laeuft: true, pause: false, zeitlupe: 0, stopp: 0, finisher: null, ausstehend: null });
    ar.pilot = new Pilot(4, b, a, ar, seed);
    const pa = new Pilot(4, a, b, ar, seed * 31 + 7);
    a.immobil = b.immobil = 0;
    for (const l of ar.labels || []) l.el.remove();
    ar.labels = [];
    let ende = null;
    ar.beenden = (e) => { ende = e; ar.laeuft = false; };
    ar.spielerSteuerung = (d, dt) => pa.update(dt || 1 / 60);
    ar.meldung = () => {}; ar.comic = () => {}; ar.rumble = () => {};
    try { for (let n = 0; ar.laeuft && ar.zeit < maxSek && n < maxSek * 60 + 10; n++) ar.simuliere(1 / 60); }
    finally { ar.laeuft = false; delete ar.beenden; delete ar.spielerSteuerung; delete ar.meldung; delete ar.comic; delete ar.rumble; }
    const ia = a.integritaet(), ib = b.integritaet();
    const sieg = ende?.sieger ? (ende.sieger === a ? 1 : 0) : (Math.abs(ia - ib) < 0.02 ? 0.5 : ia > ib ? 1 : 0);
    a.entfernen(); b.entfernen();
    return sieg;
  }
  // Spielerbauten auf Höhe des Gegner-Budgets der Stufe: gleiche Grundausstattung, nur Waffe bzw. Konter-Teile verschieden
  const st = +stufe;
  const pz = st < 14 ? 1 : 2;
  const basis = { ...M.STANDARD_KONFIG, deko: [], extras: [], antrieb: st < 9 ? 'speed1' : 'speed2', akku: st < 11 ? 'mittel' : 'gross', steuerung: 'sport', material: 'alu', front: 'keil', heckwaffe: 'keine', aufrichter: 'hebel', radschutz: 'kasten', magnet: 'keine', fahrwerk: st < 10 ? 'serie' : 'fw1', uebersetzung: 0, panzer: { front: pz, links: pz, rechts: pz, heck: 1, deckel: pz, waffe: 1, akku: 1, steuerung: 1 } };
  const w = Math.min(5, 1 + Math.floor((st - 1) / 9));
  const BAUTEN = {
    Spinner: { ...basis, waffe: `vspinner${w}` },
    Saege: { ...basis, waffe: `saege${w}` },
    Axt: { ...basis, waffe: `hammer${w}` },
    Flipper: { ...basis, waffe: `flipper${w}`, aufrichter: st < 14 ? 'doppel' : 'pneumatik' },
    StahlDeckel: { ...basis, waffe: `vspinner${w}`, material: 'stahl', panzer: { ...basis.panzer, deckel: 3, akku: 3, steuerung: 3 } },
    OhneAufr: { ...basis, waffe: `vspinner${w}`, aufrichter: 'keine' },
  };
  // Gleich viel Energie wie der Gegner (90 %): Rest reihum in die Panzerung
  const reihe = ['front', 'deckel', 'links', 'rechts', 'heck', 'akku', 'steuerung', 'waffe'];
  for (const k of Object.values(BAUTEN)) {
    k.panzer = { ...k.panzer };
    for (let i = 0, leer = 0; leer < reihe.length && M.energieKosten(k) + 2 <= L.gegnerBudget(st) * 0.9; i++) {
      const z = reihe[i % reihe.length];
      if (k.panzer[z] < 3) { k.panzer[z]++; leer = 0; } else leer++;
    }
  }
  console.log(`#Stufe ${st} · ${arena} · Spielerbau ${Object.entries(BAUTEN).map(([n, k]) => `${n} ${M.energieKosten(k)}`).join(', ')} · Gegner-Budget ${L.gegnerBudget(st)}`);
  const klassen = nur ? nur.split(',') : Object.keys(KLASSEN).filter((k) => k !== 'rammbock');
  const zeilen = ['klassisch', ...klassen];
  console.log(`#${'Klasse'.padEnd(13)} ${Object.keys(BAUTEN).map((b) => b.padStart(11)).join('')}   Summe`);
  for (const kl of zeilen) {
    const g = kl === 'klassisch' ? L.klassischerGegner(st) : L.gegnerFuerStufe(st, 0, kl);
    let summe = 0, n = 0;
    const zellen = Object.values(BAUTEN).map((k) => {
      let s = 0;
      for (let i = 1; i <= +seeds; i++) s += kampf(k, g.bp, i * 17);
      summe += s; n += +seeds;
      return `${s}/${seeds}`.padStart(11);
    });
    console.log(`#${kl.padEnd(13)} ${zellen.join('')}   ${Math.round(100 * summe / n)} %`);
  }
}, [stufe, arena, seeds, nur]);
await browser.close();
