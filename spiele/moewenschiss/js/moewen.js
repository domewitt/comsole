// Die Gegenseite: Wellen, Ausrüstung der Möwen, Flugarten, Bosse.
const wellenHp = (w) => 1.7 ** (w - 1) * 1.17 ** klemm(w - 8, 0, 80) * 1.05 ** Math.max(0, w - 88), wellenWert = (w) => 1.6 ** (w - 1);
// Ausrüstung, die sich beliebig stapelt. ab = erste Welle, hp/wert = Faktor
const EXTRAS = [
  { id: 'topf', ab: 3, hp: 1.7, wert: 1.6, neu: 'Topfmöwen haben jetzt Helme' }, { id: 'jet', ab: 5, hp: .9, wert: 1.5, neu: 'Sie haben Düsenantrieb!' }, { id: 'weste', ab: 7, hp: 2, wert: 1.7, neu: 'Kugelsichere Westen. Woher?' },
  { id: 'blase', ab: 9, hp: 1.1, wert: 1.6, neu: 'Blasenmöwen: erst platzen lassen' }, { id: 'ninja', ab: 11, hp: 1.1, wert: 1.7, neu: 'Ninjamöwen verschwinden und tauchen woanders auf' }, { id: 'klon', ab: 13, hp: 1.2, wert: 1.4, neu: 'Klonmöwen: aus einer werden zwei' },
  { id: 'heiler', ab: 16, hp: 1.3, wert: 1.8, neu: 'Sanitätsmöwen heilen die anderen' }, { id: 'tarn', ab: 19, hp: 1, wert: 1.8, neu: 'Tarnkappen! Jetzt sieht man sie nur noch halb' }, { id: 'zombie', ab: 22, hp: 1.2, wert: 1.6, neu: 'Zombiemöwen stehen wieder auf' },
  { id: 'panzer', ab: 26, hp: 4, wert: 3, neu: 'Panzermöwen. Mit echtem Panzer.' }, { id: 'laser', ab: 30, hp: 1.3, wert: 1.9, neu: 'Laseraugen legen deine Anlagen lahm!' }, { id: 'hydra', ab: 36, hp: 2.6, wert: 2.2, neu: 'Zwei Köpfe, doppelter Hunger' },
  { id: 'quant', ab: 43, hp: 1.2, wert: 2, neu: 'Quantenmöwen sind an zwei Orten zugleich' }, { id: 'koenig', ab: 50, hp: 2, wert: 2.4, neu: 'Ihre Majestäten beschützen das Gefolge' },
];
const EXTRA = Object.fromEntries(EXTRAS.map((e) => [e.id, e])); EXTRA.gold = { id: 'gold', hp: 1.5, wert: 12 }; EXTRA.kiste = { id: 'kiste', hp: 1.2, wert: 1.2 };
const ART_NEU = { 2: 'Diebe wollen an die Brötchen!', 4: 'Bomber im Anflug!', 6: 'Schwarm!', 8: 'Eine Neugierige schaut vorbei', 12: 'UFOs. Natürlich.', 14: 'Ein Luftschiff voller Diebe!', 17: 'Sackmöwen klauen gleich drei', 21: 'Kamikazemöwen zielen auf deine Anlagen' };
const ART_HP = { dieb: 1.3, sack: 5, bomber: 3, glotz: 9, ufo: 4, schwarm: .5, kamikaze: 1.2, zeppelin: 26 }, ART_WERT = { dieb: 1.6, sack: 4, bomber: 2.5, glotz: 5, ufo: 4, schwarm: .5, kamikaze: 1.5, zeppelin: 14 };
// Bosse, alle fünf Wellen. taten: was sie der Reihe nach anstellen
const BOSSE = [
  { id: 'kapitaen', name: 'Käpt’n Kreisch', taten: ['diebe', 'schiss'] }, { id: 'robo', name: 'Robomöwe 3000', taten: ['stoer', 'schiss', 'diebe'] }, { id: 'koenigin', name: 'Königin Kleckerine', taten: ['schiss', 'schiss', 'diebe'] },
  { id: 'general', name: 'Generalfeldmöwe', taten: ['kamikaze', 'diebe', 'schild'] }, { id: 'hydraboss', name: 'Die Hydramöwe', taten: ['diebe', 'heilen', 'schiss'] }, { id: 'zilla', name: 'Möwzilla', taten: ['stoer', 'biss', 'schiss'] },
  { id: 'cthul', name: 'Cthulmöwe', taten: ['sprung', 'diebe', 'stoer'] }, { id: 'sense', name: 'Sensenmöwe', taten: ['biss', 'sprung', 'kamikaze'] }, { id: 'ei', name: 'Das Todesei', taten: ['stoer', 'schild', 'diebe'] },
  { id: 'steuer', name: 'Der Steuerprüfer', taten: ['steuer', 'diebe', 'steuer'] }, { id: 'ur', name: 'Die Urmöwe', taten: ['sprung', 'stoer', 'biss', 'schild'] },
];
const boss = (w) => { if (w % 5) return null; const i = w / 5 - 1, b = BOSSE[i % BOSSE.length], r = Math.floor(i / BOSSE.length); return { ...b, runde: r, name: b.name + (r ? ' ' + 'I'.repeat(Math.min(3, r + 1)) + (r > 2 ? '…' : '') : '') }; };
const neues = (w) => { const b = boss(w); if (b) return b.name + ' kommt!'; const e = EXTRAS.find((q) => q.ab === w); return ART_NEU[w] || (e ? e.neu : ''); };
const ziehe = (l) => { let z = Math.random() * l.reduce((s, [, g]) => s + g, 0); for (const [a, g] of l) if ((z -= g) < 0) return a; return l[0][0]; };

// Jede Welle bringt ein paar Modelle mit fester Ausrüstung mit, so erkennt man die Trupps
function modelle(w) {
  const da = EXTRAS.filter((e) => w >= e.ab), l = [[]]; if (!da.length) return l; const zahl = Math.min(7, 2 + Math.floor(w / 5)), hoechst = Math.min(8, 1 + Math.floor(w / 9)), frisch = EXTRAS.find((e) => e.ab === w);
  for (let i = 0; i < zahl; i++) { const n = Math.max(1, Math.round(Math.random() ** .7 * hoechst)), s = new Set(i === 0 && frisch ? [frisch.id] : []); for (let q = 0; q < 20 && s.size < n; q++) s.add(wahl(da).id); l.push([...s].sort()); }
  return w > 14 ? l.slice(1) : l;
}
function wellenPlan(w, leute, bau) {
  const n = Math.round((13 + Math.min(95, w * 1.5)) * (1 + .3 * (leute - 1))), dauer = 17 + Math.min(11, w * .3), plan = [], b = boss(w), menge = b ? Math.round(n * .65) : n, m = modelle(w), gold = .015 * (bau.l.gene ? 3 : 1);
  const arten = [['flug', 10], ['sitz', 1.2], ['dieb', w < 2 ? 0 : 1.7 + Math.min(3, w * .12)], ['bomber', w < 4 ? 0 : .7], ['schwarm', w < 6 ? 0 : 1], ['glotz', w < 8 ? 0 : .3], ['ufo', w < 12 ? 0 : .7], ['sack', w < 17 ? 0 : .8], ['kamikaze', w < 21 ? 0 : .8]];
  for (let i = 0; i < menge; i++) { const art = ziehe(arten); let extras = art === 'glotz' || art === 'bomber' ? [] : [...wahl(m)]; if (Math.random() < gold) extras = ['gold']; else if (Math.random() < .035 && art === 'flug') extras.push('kiste'); plan.push({ t: .2 + dauer * (i + Math.random() * .7) / menge, art, extras }); }
  if (w === 2 || w === 3) plan.push({ t: 5, art: 'dieb', extras: [] }); if (w === 1) plan.push({ t: 7, art: 'flug', extras: ['kiste'] });
  if (w >= 14) for (let i = 0; i < Math.min(4, 1 + Math.floor((w - 14) / 14)); i++) if (w === 14 || Math.random() < .6) plan.push({ t: 3 + i * 5, art: 'zeppelin', extras: [] });
  if (b) for (let i = 0; i <= Math.min(3, b.runde); i++) plan.push({ t: 1.2 + i * 6, art: 'boss', extras: [], boss: b }); return plan.sort((a, c) => a.t - c.t);
}

// ---------- Losschicken ----------
const SITZE = (sp) => { const m = sp.vw / 2; return [[2, m - 170, 847], [2, m + 20, 847], [2, m + 175, 847], [2, m - 560, 996], [2, m - 486, 962], [1, TURM(sp).x + 120, 792], [1, sp.vw - 120, 640]]; };
function neueMoewe(sp, art, extras = [], mehr = {}) {
  const w = sp.bau ? sp.bau.welle : 1, e = Object.fromEntries(extras.map((q) => [q, true])), r = Math.random() < .5 ? 1 : -1, eile = (1 + Math.min(.7, w * .011)) * (e.jet ? 1.65 : 1) * (e.gold ? 1.4 : 1) * (e.panzer ? .62 : 1);
  const v = { art, extras, e, kleid: extras.join('+'), t: 0, phase: Math.random() * 6, schrei: 0, blick: [1, 0], dreh: 0, r, tiefe: 2, gross: 1, frost: 0, frostT: 0, brand: 0, brandT: 0, wund: 0, uhr: zufall(1, 3) };
  if (art === 'flug' || art === 'schwarm') {
    const q = Math.random(); v.tiefe = art === 'schwarm' ? 1 : q < .3 ? 0 : q < .7 ? 1 : 2; const g = GROESSE[v.tiefe]; if (art === 'schwarm') v.gross = .62;
    Object.assign(v, { x: r > 0 ? -140 * g : sp.vw + 140 * g, vx: r * eile * [zufall(85, 150), zufall(135, 235), zufall(200, 330)][v.tiefe] * (art === 'schwarm' ? 1.5 : 1), y0: zufall(sp.oben + 175, [560, 650, 700][v.tiefe]), welle: zufall(8, 50), wt: zufall(1, 2.4), haken: Math.random() < .3 ? zufall(1.6, 3.6) : 0 }); v.y = v.yz = v.y0;
  } else if (art === 'sitz') {
    const frei = SITZE(sp).filter(([, x]) => x > 40 && x < sp.vw - 40 && !sp.voegel.some((o) => o.platz && o.platz[1] === x)); if (!frei.length) return neueMoewe(sp, 'flug', extras);
    const platz = wahl(frei), [tiefe, x, y] = platz; Object.assign(v, { tiefe, platz, vonX: x - r * zufall(420, 700), vonY: y - zufall(260, 460), stufe: 'landet', dauer: zufall(1.3, 1.8), bleibt: zufall(3, 6) }); v.x = v.vonX; v.y = v.vonY;
  } else if (art === 'dieb' || art === 'ufo' || art === 'sack') {
    const ufo = art === 'ufo'; Object.assign(v, { vonX: mehr.x ?? (r > 0 ? -150 : sp.vw + 150), vonY: mehr.y ?? zufall(sp.oben + 160, 520), stufe: 'an', dauer: Math.max(1.1, (2.4 + sp.vw / 2400) / eile * (mehr.x === undefined ? 1 : .8)), ufo, gross: ufo ? 1.2 : art === 'sack' ? 1.7 : 1, zielX: sp.vw / 2 + zufall(-120, 120), zielY: ufo ? 640 : THEKE - 60, griff: (ufo ? 2.2 : .5) * sp.k.griff, nimmt: art === 'sack' ? 3 : 1, ladung: 0 }); v.r = v.zielX > v.vonX ? 1 : -1; v.x = v.vonX; v.y = v.vonY; v.art = 'dieb'; v.sorte = art;
  } else if (art === 'bomber') {
    const ziele = [...sp.spieler.values()].filter((s) => s.x !== undefined), z = ziele.length ? wahl(ziele) : null; Object.assign(v, { gross: 1.7, x: r > 0 ? -260 : sp.vw + 260, vx: r * 320 * eile, y0: sp.oben + zufall(200, 280), welle: 16, wt: 2.2, ziel: [klemm(z ? z.x : zufall(.2, .8) * sp.vw, sp.vw * .1, sp.vw * .9), klemm(z ? z.y : 520, sp.oben + 300, 900)] }); v.y = v.y0;
  } else if (art === 'glotz') Object.assign(v, { r: 1, x: zufall(.2, .8) * sp.vw, y: H + 40, stoss: 0, hoch: 0, stufe: 'steigt' });
  else if (art === 'kamikaze') { const l = anlagenOrte(sp), z = l.length ? wahl(l) : { x: sp.vw / 2, y: 860 }; Object.assign(v, { x: r > 0 ? -140 : sp.vw + 140, y: zufall(sp.oben + 160, 500), ziel: z, stufe: 'kreist', vx: r * 300 }); }
  else if (art === 'zeppelin') Object.assign(v, { x: r > 0 ? -330 : sp.vw + 330, vx: r * 62, y0: sp.oben + zufall(240, 330), y: sp.oben + 280, gross: 2.2, wirft: 6, uhr: 2.6 });
  else if (art === 'boss') Object.assign(v, { gross: 2.9, r: 1, boss: mehr.boss, nr: sp.voegel.filter((o) => o.art === 'boss').length, x: sp.vw / 2, y: sp.oben - 320, tat: 4, taten: 0, schild: 0 });
  const sorte = v.sorte || art, mal = extras.reduce((m, q) => m * EXTRA[q].hp, 1), hp = wellenHp(w) * (art === 'boss' ? 26 + Math.min(60, w * .9) : ART_HP[sorte] || 1) * mal * (1 + .6 * (sp.leute - 1)) * (mehr.hp || 1); v.hp = v.voll = hp; if (e.gold) v.gold = true;
  v.wert = wellenWert(w) * (art === 'boss' ? 22 + Math.min(40, w * .6) : ART_WERT[sorte] || 1) * extras.reduce((m, q) => m * EXTRA[q].wert, 1) * (mehr.wert ?? 1); if (e.blase) v.blase = 3 + Math.floor(w / 12); sp.voegel.push(v);
  if (!mehr.allein) { if (art === 'schwarm') for (let i = 1; i < 6; i++) sp.voegel.push({ ...v, blick: [1, 0], x: v.x - v.r * 60 * i, y0: v.y0 + (i % 2 ? -1 : 1) * 22 * i, phase: Math.random() * 6 }); else if (art === 'flug' && v.tiefe === 0 && !extras.length && Math.random() < .35) for (let i = 1; i < 4; i++) sp.voegel.push({ ...v, blick: [1, 0], x: v.x - v.r * 46 * i, y0: v.y0 + (i % 2 ? -1 : 1) * 24 * i, phase: Math.random() * 6, haken: 0 }); }
  return v;
}
function auf(v) { v.stufe = 'weg'; v.t = 0; v.platz = null; v.vx = v.r * zufall(190, 300) * GROESSE[v.tiefe] * 1.3; v.vy = -zufall(180, 300); v.schrei = 1; }

// ---------- Fliegen ----------
function moeweSchritt(sp, v, dt0, kreuze) {
  const e = sp.ereignisse; v.t0 = (v.t0 || 0) + dt0; v.schrei = Math.max(0, v.schrei - dt0 * 2); v.wund = Math.max(0, v.wund - dt0 * 6); v.frostT = Math.max(0, v.frostT - dt0); v.schutz = Math.max(0, (v.schutz || 0) - dt0);
  if (v.faellt) { v.vy += 1000 * GROESSE[v.tiefe] * dt0; v.x += v.vx * dt0; v.y += v.vy * dt0; v.dreh += v.spin * dt0; if (v.y > (v.gross > 1.3 ? H + 150 : WASSER[v.tiefe])) { v.weg = true; e.push(['platsch', v.x, Math.min(v.y, H), v.tiefe]); } return; }
  if (v.brandT > 0) { v.brandT -= dt0; schade(sp, { id: v.brandId, brand: true, eigen: v.brandId !== 'helfer' }, v, v.brand * dt0); if (v.faellt || v.weg) return; }
  const dt = dt0 * sp.zeitlupe * (v.frostT > 0 && !sp.lang ? 1 - v.frost * (v.art === 'boss' ? .4 : 1) : 1); v.t += dt; v.phase += dt * (v.art === 'bomber' ? 6 : [11, 9, 7.5][v.tiefe]) * (v.stufe === 'weg' ? 1.8 : 1);
  if (v.extras.length) extraSchritt(sp, v, dt); let nah = null; for (const k of kreuze) { const dx = k.wx - v.x, dy = k.wy - v.y, d = dx * dx + dy * dy; if (!nah || d < nah[2]) nah = [dx, dy, d]; }
  if (nah) { const l = Math.sqrt(nah[2]) || 1, f = Math.min(1, dt * 8); v.blick[0] += (nah[0] / l - v.blick[0]) * f; v.blick[1] += (nah[1] / l - v.blick[1]) * f; }
  if (v.art === 'flug' || v.art === 'schwarm') {
    if (v.haken && v.t > v.haken) { v.haken = 0; v.y0 = klemm(v.y0 + wahl([-170, 170]), sp.oben + 150, 700); v.schrei = 1; e.push(['schrei', v.tiefe, v.x / sp.vw]); }
    v.yz += (v.y0 - v.yz) * dt * 1.8; const alt = v.y; v.x += v.vx * dt; v.y = v.yz + Math.sin(v.t * v.wt) * v.welle; v.dreh = klemm((v.y - alt) / (dt || 1) / 420, -.4, .4); if (v.x < -340 || v.x > sp.vw + 340) v.weg = true;
  } else if (v.art === 'sitz') {
    if (v.stufe === 'landet') { const u = Math.min(1, v.t / v.dauer), w = sanft(u); v.x = v.vonX + (v.platz[1] - v.vonX) * w; v.y = v.vonY + (v.platz[2] - 48 * GROESSE[v.tiefe] - v.vonY) * w * w; if (u >= 1) { v.stufe = 'sitzt'; v.t = 0; } }
    else if (v.stufe === 'sitzt') { if (v.t > v.bleibt) auf(v); } else { v.x += v.vx * dt; v.y += v.vy * dt; if (v.y < sp.oben - 120) v.weg = true; }
  } else if (v.art === 'dieb') diebSchritt(sp, v, dt);
  else if (v.art === 'bomber') {
    v.x += v.vx * dt; v.y = v.y0 + Math.sin(v.t * v.wt) * v.welle; if (!v.ab && (v.x - v.ziel[0]) * v.r > 0) { v.ab = true; v.schrei = 1; kleckse(sp, v.x - v.r * 60, v.y + 50, v.ziel[0], v.ziel[1]); } if (v.x < -340 || v.x > sp.vw + 340) v.weg = true;
  } else if (v.art === 'glotz') {
    v.stoss = Math.max(0, v.stoss - dt * 4); if (v.stufe === 'steigt') { v.hoch = Math.min(1, v.t / .45); if (v.hoch >= 1) { v.stufe = 'glotzt'; v.t = 0; v.schrei = 1; e.push(['gross']); } }
    else if (v.stufe === 'glotzt') { if (v.t > 2.1 && !v.ab) { v.ab = true; v.schrei = 2; kleckse(sp, v.x, H - 210, klemm(v.x + zufall(-300, 300), sp.vw * .1, sp.vw * .9), zufall(400, 760)); } if (v.t > 2.8) { v.stufe = 'sinkt'; v.t = 0; } } else { v.hoch = 1 - v.t / .35; if (v.hoch <= 0) v.weg = true; } v.y = H - 370 * sanft(klemm(v.hoch, 0, 1)) + v.stoss * 40;
  } else if (v.art === 'kamikaze') {
    if (v.stufe === 'kreist') { v.x += v.vx * dt; v.y += Math.sin(v.t * 3) * 40 * dt; if (v.t > 1.6) { v.stufe = 'stuerzt'; v.schrei = 2; e.push(['schrei', 2, v.x / sp.vw]); } }
    else { const dx = v.ziel.x - v.x, dy = v.ziel.y - v.y, d = Math.hypot(dx, dy) || 1, s = 760 * dt * (v.e.panzer ? .6 : 1); v.r = dx > 0 ? 1 : -1; v.dreh = Math.atan2(dy, Math.abs(dx)); v.x += dx / d * s; v.y += dy / d * s; if (d < s + 30) { v.weg = v.verpufft = true; e.push(['bumm', 'granate', v.x, v.y, 120]); if (v.ziel.id) stoere(sp, v.ziel.id, 5); else kleckse(sp, v.x, v.y, zufall(.2, .8) * sp.vw, 600); } }
  } else if (v.art === 'zeppelin') { v.x += v.vx * dt; v.y = v.y0 + Math.sin(v.t * .8) * 18; if ((v.uhr -= dt) <= 0 && v.wirft > 0 && v.x > 0 && v.x < sp.vw) { v.uhr = 2.4; v.wirft--; neueMoewe(sp, 'dieb', [], { x: v.x, y: v.y + 130, wert: .4 }); } if (v.x < -420 || v.x > sp.vw + 420) v.weg = true; }
  else if (v.art === 'boss') bossSchritt(sp, v, dt);
}
function kleckse(sp, x, y, zx, zy, t = 0) { if (sp.schiss.length < 8) sp.schiss.push({ x, y, zx, zy, t, form: Math.random() * 1e4 | 0 }); sp.ereignisse.push(['pups']); }
function diebSchritt(sp, v, dt) {
  const e = sp.ereignisse; if (v.stufe === 'an') { const u = Math.min(1, v.t / v.dauer), w = sanft(u); v.x = v.vonX + (v.zielX - v.r * 60 - v.vonX) * w; v.y = v.vonY + (v.zielY - v.vonY) * Math.pow(w, 1.7); if (u >= 1) { v.stufe = 'greift'; v.t = 0; } return; }
  if (v.stufe === 'greift') {
    if (v.t < v.griff) return; v.stufe = 'weg'; v.t = 0; v.schrei = 1; if (sp.rausch.schild > 0 || sp.kuppel > 0) { if (!(sp.rausch.schild > 0)) sp.kuppel--; e.push(['kuppel', v.x, v.y]); return; }
    const n = Math.min(v.nimmt, sp.broetchen); sp.broetchen -= n; v.ladung = n; e.push(['schrei', 2, v.x / sp.vw]); if (n && Math.random() < sp.k.hund) v.hund = .5; if (n && sp.bau.l.brot && Math.random() < .34) v.zuender = 1; return;
  }
  v.x += v.r * 250 * dt; v.y -= (95 + 75 * v.t) * dt; v.dreh = -.22;
  if (v.hund && v.t > v.hund && v.ladung) { gibZurueck(sp, v); v.hund = 0; e.push(['hund', v.x, v.y]); } if (v.zuender && v.t > v.zuender && v.ladung) { v.zuender = 0; e.push(['bumm', 'granate', v.x, v.y, 150]); schade(sp, { id: 'helfer' }, v, v.voll * 2 + v.hp); return; }
  if (v.y < sp.oben - 110) { v.weg = true; if (v.ladung) e.push(['geklaut', v.ladung]); }
}
const gibZurueck = (sp, v) => { sp.broetchen = Math.min(sp.broetchenVoll, sp.broetchen + v.ladung); v.ladung = 0; };
function extraSchritt(sp, v, dt) {
  const e = v.e, dran = (v.uhr -= dt) <= 0; if (e.tarn) v.tarn = Math.sin(v.t * 1.7 + v.phase * .01) > 0; if (e.quant) v.quant = Math.sin(v.t * 9) > 0 ? 1 : -1;
  if (e.koenig || (e.heiler && dran)) for (const o of sp.voegel) if (o !== v && !o.faellt && Math.abs(o.x - v.x) < 260 && Math.abs(o.y - v.y) < 220) { if (e.koenig) o.schutz = .2; if (e.heiler && dran && o.hp < o.voll) { o.hp = Math.min(o.voll, o.hp + o.voll * .12); o.geheilt = .5; } }
  if (!dran) return; v.uhr = zufall(1.6, 3);
  if (e.ninja && (v.art === 'flug' || v.art === 'schwarm') && v.x > 60 && v.x < sp.vw - 60) { sp.ereignisse.push(['rauch', v.x, v.y]); v.x = klemm(v.x + wahl([-1, 1]) * zufall(140, 260), 60, sp.vw - 60); v.y0 = v.yz = klemm(v.yz + zufall(-140, 140), sp.oben + 150, 700); sp.ereignisse.push(['rauch', v.x, v.yz]); }
  if (e.laser && v.x > 0 && v.x < sp.vw && Math.random() < .5) { const l = anlagenOrte(sp).filter((a) => !(sp.anlagen[a.id].stumm > 0)); if (l.length) { const z = wahl(l); stoere(sp, z.id, 2.5); sp.ereignisse.push(['augen', v.x + v.r * 40 * GROESSE[v.tiefe], v.y - 30 * GROESSE[v.tiefe], z.x, z.y]); } }
}
// ---------- Bosse ----------
const TATEN = {
  diebe(sp, v) { for (let i = 0; i < 2 + Math.min(4, Math.floor(sp.bau.welle / 15)); i++) neueMoewe(sp, 'dieb', [], { x: v.x + zufall(-80, 80), y: v.y + 60, wert: .3 }); },
  schiss(sp, v) { for (let i = 0; i < 3; i++) kleckse(sp, v.x, v.y + 60, zufall(.12, .88) * sp.vw, zufall(sp.oben + 350, 900), -.25 * i); },
  stoer(sp, v) { const l = anlagenOrte(sp); for (let i = 0; i < 3 && l.length; i++) { const z = l.splice(Math.random() * l.length | 0, 1)[0]; stoere(sp, z.id, 4); sp.ereignisse.push(['augen', v.x + v.r * 150, v.y - 100, z.x, z.y]); } },
  kamikaze(sp) { for (let i = 0; i < 4; i++) neueMoewe(sp, 'kamikaze', [], { wert: .3 }); }, schild(sp, v) { v.schild = 3; }, heilen(sp, v) { v.hp = Math.min(v.voll, v.hp + v.voll * .08); v.geheilt = 1; },
  sprung(sp, v) { sp.ereignisse.push(['rauch', v.x, v.y, 3]); v.versatz = zufall(-1, 1) * 3; sp.ereignisse.push(['rauch', sp.vw / 2, v.y, 1]); }, biss(sp, v) { v.beisst = 1.6; },
  steuer(sp) { const p = Math.floor(sp.bau.federn * .04); sp.bau.federn -= p; sp.ereignisse.push(['steuer', p]); },
};
function bossSchritt(sp, v, dt) {
  const alt = v.x, wut = v.t0 > 38, breit = sp.vw * .36, e = sp.ereignisse; v.schild = Math.max(0, v.schild - dt); v.geheilt = Math.max(0, (v.geheilt || 0) - dt);
  const zx = sp.vw / 2 + Math.sin(v.t * (wut ? .95 : .6) + (v.versatz || 0) + v.nr * 2) * breit; let zy = sp.oben + 390 + v.nr * 40 + 60 * Math.sin(v.t * 1.1) - 700 * Math.exp(-v.t * 1.6);
  if (v.beisst > 0) { v.beisst -= dt; const u = Math.sin(Math.PI * klemm(1 - v.beisst / 1.6, 0, 1)); v.x += (zx + (sp.vw / 2 - zx) * u - v.x) * Math.min(1, dt * 9); v.y = zy + (820 - zy) * u; if (v.beisst < .8 && !v.gebissen) { v.gebissen = true; v.schrei = 2; if (sp.rausch.schild > 0 || sp.kuppel > 0) { sp.kuppel = Math.max(0, sp.kuppel - 1); e.push(['kuppel', sp.vw / 2, 860]); } else if (sp.broetchen > 0) { sp.broetchen--; e.push(['geklaut', 1]); } } if (v.beisst <= 0) v.gebissen = false; }
  else { v.x += (zx - v.x) * Math.min(1, dt * 5); v.y = zy; } if (Math.abs(v.x - alt) > .01) v.r = v.x > alt ? 1 : -1;
  if ((v.tat -= dt) > 0) return; v.tat = wut ? 2.6 : 4.6; v.schrei = 2; e.push(['gross']); if (v.t0 > 55 && sp.broetchen > 0) { const n = Math.min(sp.broetchen, v.t0 > 80 ? 4 : 1); sp.broetchen -= n; e.push(['geklaut', n]); } TATEN[v.boss.taten[v.taten++ % v.boss.taten.length]](sp, v);
}
