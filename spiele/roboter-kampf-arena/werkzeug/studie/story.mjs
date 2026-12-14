// Story-Duelle: der Gegner einer Story-Stufe (Boss, Vinz Vollgas, normale Stufe) gegen sechs Spielerbauten mit der Energie,
// die ein Spieler laut storyoeko.mjs dort ungefähr hat. Computer gegen Computer (Spieler-Pilot 4, Gegner mit seinem Piloten),
// in der Arena der Stufe.
//   node story.mjs <projekt> <stufen,kommagetrennt> [seeds]
// Ausgabe je Stufe: Siege des Spielerbaus und Quote. Ziel: normale Stufe deutlich über 50 %, Boss um 40 %, Vinz darunter.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const [ordner, stufen = '6,10,17,20', seeds = '3'] = process.argv.slice(2);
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
await page.evaluate(async ([stufen, seeds]) => {
  const app = window.botschmiede, ar = app.arena;
  const M = await import('/src/module.js'), S = await import('/src/story.js');
  const { Bot } = await import('/src/bot.js'), { Pilot } = await import('/src/ai.js'), { ton } = await import('/src/sound.js');
  app.zeigeTab('arena'); ar.aktiv = false; app.speichern = () => {}; ton.aus = true;
  for (const k of Object.getOwnPropertyNames(Object.getPrototypeOf(ton))) if (typeof ton[k] === 'function' && k !== 'constructor') ton[k] = () => {};
  function kampf(kA, g, seed, maxSek = 180) {
    ar.neueWelt();
    const a = new Bot(ar, M.generiereBot(kA, { name: 'A' }), app.kat, { x: 0, z: 1.05, yaw: 0 }, 'spieler');
    const b = new Bot(ar, JSON.parse(JSON.stringify(g.bp)), app.kat, { x: 0, z: -1.05, yaw: Math.PI }, 'gegner');
    Object.assign(ar, { spieler: a, gegner: b, bots: [a, b], zeit: 0, akku: 0, countdown: 0, laeuft: true, pause: false, zeitlupe: 0, stopp: 0, finisher: null, ausstehend: null });
    ar.pilot = new Pilot(g.pilot, b, a, ar, seed);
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
  // Spieler-Energie laut storyoeko.mjs (Nachtrag 26.11.2026 in BALANCING.md), dazwischen linear
  const OEKO = [[1, 45], [5, 80], [10, 135], [20, 185], [30, 215], [40, 270], [60, 345], [80, 460], [100, 595]];
  const energie = (n) => { for (let i = 1; i < OEKO.length; i++) { const [a, ea] = OEKO[i - 1], [b, eb] = OEKO[i]; if (n <= b) return ea + (eb - ea) * (n - a) / (b - a); } return 595; };
  for (const st of stufen.split(',').map(Number)) {
    const sk = S.storyKampf(st, { konfig: { ...M.STANDARD_KONFIG }, erforscht: [], tuning: {} });
    const g = sk.g;
    const pz = st < 14 ? 1 : 2;
    const basis = { ...M.STANDARD_KONFIG, deko: [], extras: [], antrieb: st < 9 ? 'speed1' : st < 25 ? 'speed2' : 'speed3', akku: st < 11 ? 'mittel' : 'gross', steuerung: st < 12 ? 'sport' : st < 30 ? 'kreisel' : 'vektor', material: st < 12 ? 'alu' : st < 40 ? 'stahl' : 'titan', front: 'keil', heckwaffe: 'keine', aufrichter: st < 9 ? 'hebel' : st < 22 ? 'doppel' : 'pneumatik', radschutz: st < 12 ? 'kasten' : 'voll', magnet: 'keine', fahrwerk: st < 10 ? 'serie' : st < 18 ? 'fw1' : st < 28 ? 'fw2' : st < 40 ? 'fw3' : 'fw4', uebersetzung: 0, panzer: { front: pz, links: pz, rechts: pz, heck: 1, deckel: pz, waffe: 1, akku: 1, steuerung: 1 } };
    const w = Math.min(5, 1 + Math.floor((st - 1) / 9));
    const BAUTEN = {
      Spinner: { ...basis, waffe: `vspinner${w}` },
      Trommel: { ...basis, waffe: `trommel${w}` },
      Saege: { ...basis, waffe: `saege${w}` },
      Axt: { ...basis, waffe: `hammer${w}` },
      Flipper: { ...basis, waffe: `flipper${w}` },
      Hspinner: { ...basis, waffe: `hspinner${w}` },
    };
    const ziel = energie(st);
    const reihe = ['front', 'deckel', 'links', 'rechts', 'akku', 'steuerung', 'heck', 'waffe'];
    for (const k of Object.values(BAUTEN)) {
      k.panzer = { ...k.panzer };
      // Zu teuer für die Energie der Stufe: erst Panzer, dann Bauteile abgeben
      for (const z of reihe.slice().reverse()) while (k.panzer[z] > 0 && M.energieKosten(k) > ziel) k.panzer[z]--;
      for (let i = 0, leer = 0; leer < reihe.length && M.energieKosten(k) + 5 <= ziel; i++) {
        const z = reihe[i % reihe.length];
        if (k.panzer[z] < 3) { k.panzer[z]++; leer = 0; } else leer++;
      }
    }
    let summe = 0, n = 0;
    const zellen = Object.entries(BAUTEN).map(([name, k]) => {
      let s = 0;
      for (let i = 1; i <= +seeds; i++) s += kampf(k, g, i * 17 + st);
      summe += s; n += +seeds;
      return `${name} ${s}/${seeds}`;
    });
    const art = sk.rivale ? 'VINZ' : sk.boss ? 'BOSS' : 'Stufe';
    console.log(`#${art} ${st} ${sk.arena} · ${g.name} (${g.stil}, ${g.energie} E, Budget ${g.budget}, Pilot ${g.pilot}, Schliff ${JSON.stringify(g.bp.tuning)}) · Spieler ~${Math.round(ziel)} E (${Object.values(BAUTEN).map((k) => M.energieKosten(k)).join('/')}) · ${zellen.join(', ')} · ${Math.round(100 * summe / n)} %`);
  }
}, [stufen, seeds]);
await browser.close();
