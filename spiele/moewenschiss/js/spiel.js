// Regeln. Alles in Einheiten: Die Szene ist immer 1300 hoch und sp.vw breit. Auf schmalen Bildschirmen kommt oben Himmel dazu (sp.oben ist dann negativ).
// Drei Tiefen: 0 fern, 1 mittel, 2 nah. Kreuze kommen in 0…1 des Bildschirms an und werden hier umgerechnet.
const H = 1300, GROESSE = [.36, .58, .84], WASSER = [765, 900, 1160], THEKE = 1013, BODEN = 1215;
const KREUZ_FARBEN = ['#ff5a3c', '#ffc531', '#7be04b', '#ff7ad1', '#5ad1ff', '#b48cff', '#ffffff', '#ff9a2e'];
const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), zufall = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)], sanft = (u) => u * u * (3 - 2 * u);
const TURM = (sp) => ({ x: Math.max(110, sp.vw * .1), y: 452 }), KUTTER = (sp) => ({ x: sp.vw * .29, y: 868 });
const HELFER = { id: 'helfer', eigen: false };

function neuesSpiel(rahmen, bau = null, leute = 1) { // ohne bau: nur Kulisse fürs Titelbild
  const plan = bau ? wellenPlan(bau.welle, leute, bau) : [], b = bau || neuerBau(), k = kennwerte(b);
  return {
    titel: !bau, bau: b, k, leute, plan, planVoll: plan.length, wellenZeit: 0, entwischt: 0, ergebnis: '', beute: 0, vw: rahmen.vw, oben: rahmen.oben, zeit: 0, vor: bau ? 1.7 : 0, fertig: !bau, aus: 0, zeitlupe: 1,
    voegel: [], schiss: [], klekse: [], geschosse: [], zonen: [], kisten: [], geister: [], supers: [], ereignisse: [], spieler: new Map(), broetchen: k.broetchen, broetchenVoll: k.broetchen, kuppel: k.kuppel, tuten: 0, toete: 0,
    rausch: { wut: 0, tempo: 0, frost: 0, gold: 0, schild: 0, klon: 0, disko: 0 }, rauschVoll: {}, anlagen: Object.fromEntries(ABWEHR.map((a, i) => [a.id, { t: .4 + (i % 5) * .3, dran: 0, zuck: 0, win: -1.2, stumm: 0 }])), laser: null, chaos: 8, kreuz: [], gemein: null, allevoll: false, gemeinsamWar: false,
  };
}
function stand(sp, id) { let s = sp.spieler.get(id); if (!s) sp.spieler.set(id, s = { id, punkte: 0, erlegt: 0, flut: 0, kuehl: [0, 0, 0], letzter: -9, von: .36, win: -1.4, zuck: 0, dreh: 0, waffe: sp.bau.waffe }); return s; }
const mitteY = (v) => (v.art === 'glotz' ? v.y + 170 : v.y), groesse = (v) => GROESSE[v.tiefe] * v.gross;
const lebt = (v) => !v.faellt && !v.weg && !(v.art === 'glotz' && v.stufe === 'sinkt');
const imBild = (sp, v, r = 20) => v.x > -r && v.x < sp.vw + r && v.y > sp.oben - r;

// ---------- Ein Schritt ----------
// kreuze: [{id, x, y, haelt}] in 0…1 des Bildschirms
function spielSchritt(sp, dt, kreuze) {
  sp.zeit += dt; const e = sp.ereignisse, laeuft = sp.vor <= 0 && !sp.fertig;
  for (const k of kreuze) { k.wx = k.x * sp.vw; k.wy = sp.oben + k.y * (H - sp.oben); const s = sp.spieler.get(k.id); if (s) { s.x = k.wx; s.y = k.wy; const w = Math.atan2(k.wy - H - 30, k.wx - s.von * sp.vw); s.win += (w - s.win) * Math.min(1, dt * 30); } }
  sp.tuten = Math.max(0, sp.tuten - dt); for (const r in sp.rausch) sp.rausch[r] = Math.max(0, sp.rausch[r] - dt); sp.zeitlupe = (sp.rausch.disko > 0 ? .06 : sp.rausch.frost > 0 ? .25 : 1) * (sp.bau.l.zeit ? .85 : 1); sp.lang = !sp.plan.length && sp.wellenZeit > sp.letzte + 40; if (sp.lang) sp.zeitlupe = 1.2; // Nachzügler halten die Welle nicht ewig auf
  if (sp.vor > 0) { sp.vor -= dt; if (sp.vor <= 0) { e.push(['los']); if (sp.bau.l.erstschlag) atomschlag(sp, HELFER, sp.vw / 2, 420, sp.k.superKraft * 8, 1400); } } else if (!sp.titel) wellenSchritt(sp, dt);
  for (const s of sp.spieler.values()) { s.zuck = Math.max(0, s.zuck - dt * 9); s.feuert = Math.max(0, (s.feuert || 0) - dt); s.dreh += dt * (s.feuert > 0 ? 34 : 3); for (let i = 0; i < 3; i++) s.kuehl[i] = Math.max(-.05, s.kuehl[i] - dt); if (laeuft && sp.bau.l.perpetuum) lade(sp, s, .025 * dt * sp.k.lader); }
  for (const k of kreuze) { const s = sp.spieler.get(k.id); if (s && k.haelt) druecke(sp, s, k.wx, k.wy); }
  sichten(sp); if (laeuft) { abwehrSchritt(sp, dt); geisterSchritt(sp, dt); if (sp.bau.l.chaos && (sp.chaos -= dt) <= 0) { sp.chaos = 8; nimmKiste(sp, wahl(['wut', 'tempo', 'frost', 'gold', 'klon', 'federn', 'disko']), sp.vw / 2, 500, 'helfer'); } }
  if (!sp.titel) { kreuzfeuerSchritt(sp, dt, kreuze); gemeinsamSchritt(sp, dt); } geschossSchritt(sp, dt); zonenSchritt(sp, dt); superSchritt(sp, dt);
  for (const v of [...sp.voegel]) if (!v.weg) moeweSchritt(sp, v, dt, kreuze);
  for (const s of sp.schiss) { s.t += dt / .85; if (s.t >= 1) { s.weg = true; if (sp.klekse.length >= 5) sp.klekse.shift(); sp.klekse.push({ x: s.zx, y: s.zy, r: Math.min(185, sp.vw * .15), hp: 3, t: 0, form: s.form }); e.push(['klatsch', s.zx, s.zy]); } }
  for (const k of sp.klekse) { k.t += dt; if (k.t > 11 || k.hp <= 0) k.weg = true; } kistenSchritt(sp, dt, kreuze);
  for (const v of sp.voegel) if (v.weg && !v.faellt && !v.verpufft && v.hp > 0 && v.art !== 'glotz') sp.entwischt++;
  for (const l of ['voegel', 'schiss', 'klekse', 'geschosse', 'zonen', 'kisten', 'geister', 'supers']) if (sp[l].some((o) => o.weg)) sp[l] = sp[l].filter((o) => !o.weg);
}
function sichten(sp) { sp.sicht = sp.voegel.filter((v) => lebt(v) && imBild(sp, v, -15) && !v.tarn && v.y < BODEN); sp.wichtig = sp.sicht.filter((v) => v.art === 'dieb' || v.art === 'kamikaze'); }
function wellenSchritt(sp, dt) {
  if (sp.fertig) { sp.aus += dt; return; } const e = sp.ereignisse, da = sp.voegel.filter((v) => !v.faellt); sp.wellenZeit += dt;
  while (sp.plan.length && sp.plan[0].t <= sp.wellenZeit) { const p = sp.plan.shift(); neueMoewe(sp, p.art, p.extras, { boss: p.boss }); sp.letzte = sp.wellenZeit; }
  if (da.length < 3 && sp.plan.length && sp.plan[0].t > sp.wellenZeit + .4) sp.wellenZeit = sp.plan[0].t - .4; // Himmel fast leer? Gleich weiter
  if (sp.broetchen <= 0 && !da.some((v) => v.ladung)) { sp.fertig = true; sp.ergebnis = 'verloren'; e.push(['verloren']); return; }
  if (!sp.plan.length && !da.some((v) => ['dieb', 'boss', 'bomber', 'glotz', 'kamikaze', 'zeppelin'].includes(v.art)) && (!da.length || sp.wellenZeit > sp.letzte + 5)) { sp.fertig = true; sp.ergebnis = 'geschafft'; for (const k of sp.kisten) nimmKiste(sp, k.art, k.x, k.y, 'helfer', k); e.push(['geschafft']); }
}
// Nach der Welle: weiter, bei perfekten gleich mehrere auf einmal, aber nie an einem Boss vorbei. So findet jeder schnell die Höhe, auf der es eng wird
const perfekt = (sp) => sp.ergebnis === 'geschafft' && sp.broetchen === sp.broetchenVoll && sp.entwischt <= Math.max(2, sp.planVoll * .12);
function abschluss(sp) {
  const b = sp.bau, gut = sp.ergebnis === 'geschafft', p = perfekt(sp), serie = (b.serie = p && b.welle >= 4 ? b.serie + 1 : 0), bonus = gut ? Math.ceil(wellenWert(b.welle) * sp.k.federn * (2 + sp.broetchen + (p ? 8 : 0))) : 0, von = b.welle;
  b.federn += bonus; b.reich = Math.max(b.reich, b.federn); if (gut) { b.welle++; for (let i = 0; i < Math.min(2, serie) && !boss(b.welle); i++) b.welle++; b.beste = Math.max(b.beste, b.welle); } return { gut, perfekt: p, sprung: b.welle - von - 1, bonus };
}

// ---------- Schaden ----------
// q: { id, eigen } = wer es war. Nur Eigenes bekommt Munition (Volltreffer, Brand, Splitter …)
function schade(sp, q, v, dmg, voll) { // true, wenn sie fällt
  if (!lebt(v) || sp.fertig || !(dmg > 0)) return false; const e = sp.ereignisse, g = groesse(v), y = mitteY(v);
  if (v.schild > 0) dmg *= .1; if (v.schutz > 0) dmg *= .5; if (sp.rausch.disko > 0) dmg *= 2;
  if (v.blase > 0 && !q.brand) { v.blase = dmg > v.voll * 3 ? 0 : v.blase - 1; e.push([v.blase > 0 ? 'wund' : 'blase', v.x, y, g]); if (v.blase > 0 || dmg < v.voll) return false; }
  v.hp -= dmg; if (!q.brand) { v.wund = 1; if (v.art === 'glotz') { v.stoss = 1; v.schrei = 1; } } if (v.e.topf && v.hp < v.voll * .55 && !v.topfAb) { v.topfAb = true; e.push(['topf', v.x, y, g]); }
  if (q.eigen && v.art !== 'boss' && sp.k.henker && v.hp < v.voll * sp.k.henker) v.hp = 0; if (voll && e.length < 160) e.push(['krit', v.x, y, dmg]);
  if (v.hp > v.voll * 1e-6) { if (!q.brand && e.length < 120) e.push(['wund', v.x, y, g]); return false; }
  if (v.e.zombie && !v.auferstanden) { v.auferstanden = true; v.hp = v.voll * .5; e.push(['zombie', v.x, y]); return false; } stirb(sp, q, v); return true;
}
function stirb(sp, q, v) {
  const e = sp.ereignisse, g = groesse(v), y = mitteY(v), b = sp.bau; v.hp = 0; let gerettet = 0; if (v.ladung) { gerettet = v.ladung; gibZurueck(sp, v); }
  const st = q.id === 'helfer' ? null : stand(sp, q.id), p = Math.max(1, Math.round(v.wert * sp.k.federn * (sp.rausch.gold > 0 ? 3 : 1))); b.federn += p; b.reich = Math.max(b.reich, b.federn); sp.beute += p; b.erlegt++; if (st) { st.punkte += p; st.erlegt++; lade(sp, st, .006 * sp.k.lader); } else for (const s of sp.spieler.values()) lade(sp, s, .004 * sp.k.lader);
  let eier = 0; if (v.art === 'boss') eier = 2 + Math.floor(b.welle / 10); else if (v.gold) eier = Math.random() < .35 ? 1 : 0; b.eier += eier;
  e.push(['treffer', q.id, v.x, y, p, gerettet ? 'gerettet' : v.sorte || v.art, { g, gold: v.gold, eier, boss: v.boss, art: q.was }]);
  if (v.art === 'boss') for (let i = 0; i < 3; i++) wirfKiste(sp, v.x + (i - 1) * 110, v.y); else if (v.e.kiste || v.gold || Math.random() < .018 * sp.k.glueck) wirfKiste(sp, v.x, y);
  if (v.e.klon && !v.kind && sp.voegel.length < 220) for (const r of [-1, 1]) { const rest = v.extras.filter((x) => x !== 'klon' && x !== 'kiste'), k = neueMoewe(sp, 'flug', rest, { hp: .35, wert: .25, allein: true }); if (k) Object.assign(k, { kind: true, tiefe: v.tiefe, gross: v.gross * .7, x: v.x, y: v.y, yz: v.y, y0: klemm(v.y - 60, sp.oben + 150, 700), r, vx: r * Math.abs(k.vx || 200) }); }
  if (v.art === 'glotz') { v.stufe = 'sinkt'; v.t = 0; v.hoch = Math.min(v.hoch, 1); } else Object.assign(v, { faellt: true, platz: null, schrei: 1, vx: (v.vx || v.r * 120) * .35, vy: -260 * GROESSE[v.tiefe], spin: (Math.random() < .5 ? -1 : 1) * zufall(4, 9) });
  if (b.l.leichen && (q.tief || 0) < 2 && v.art !== 'glotz') { e.push(['bumm', 'klein', v.x, y, 120]); flaeche(sp, { ...q, tief: (q.tief || 0) + 1 }, v.x, y, v.voll * .12, 150, v); }
  if (b.l.gewitter && ++sp.toete % 12 === 0) { sichten(sp); if (sp.sicht.length) springe(sp, HELFER, v.x, y, sp.k.superKraft * 1.5, 7, null, true); }
  if (b.l.verrat && Math.random() < .08 && sp.geister.length < 14) sp.geister.push({ x: v.x, y, t: 0, r: v.r, ziel: null, hiebe: 5 });
}
const lade = (sp, st, n) => { const alt = st.flut; st.flut = Math.min(1, st.flut + n); if (alt < 1 && st.flut >= 1) sp.ereignisse.push(['flutvoll', st.id]); };
const abstand = (v, x, y) => { const g = groesse(v), vx = v.x + (v.quant || 0) * 60 * g; if (v.art === 'glotz') return Math.hypot(x - vx, y - v.y - 170) / 190; if (v.art === 'zeppelin') return Math.hypot((x - vx) / 330, (y - v.y) / 110); return Math.hypot((x - vx) / (78 * g + 15), (y - (v.y - 8 * g)) / (48 * g + 16)); };
const ebene = (v) => (v.art === 'glotz' ? 4 : v.gross > 1.3 ? 3 : v.tiefe);
function vorderste(sp, x, y, mehr = 0) { let best = null; for (const v of sp.voegel) { if (!lebt(v)) continue; const d = abstand(v, x, y) - mehr / (60 * groesse(v) + 14); if (d < 1 && (!best || ebene(v) > best[1] || (ebene(v) === best[1] && d < best[2]))) best = [v, ebene(v), d]; } return best && best[0]; }
function flaeche(sp, q, x, y, dmg, weite, ohne = null) { let n = 0; for (const v of [...sp.voegel]) { if (v === ohne || !lebt(v)) continue; if (Math.hypot(x - v.x, y - mitteY(v)) - 45 * groesse(v) < weite) { n++; if (q.eigen) tueWeh(sp, q, v, dmg); else schade(sp, q, v, dmg); } } return n; }
function linie(sp, q, x0, y0, x1, y1, breit, dmg) { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1; let n = 0; for (const v of [...sp.voegel]) { if (!lebt(v) || !imBild(sp, v)) continue; const vx = v.x - x0, vy = mitteY(v) - y0, s = (vx * dx + vy * dy) / l; if (s > 0 && Math.hypot(vx - s * dx, vy - s * dy) < breit + 42 * groesse(v)) { n++; if (q.eigen) tueWeh(sp, q, v, dmg); else schade(sp, q, v, dmg); } } return n; }
function spalte(sp, q, x, breit, dmg) { let n = 0; for (const v of [...sp.voegel]) if (lebt(v) && imBild(sp, v) && Math.abs(v.x - x) < breit + 40 * groesse(v)) { n++; if (q.eigen) tueWeh(sp, q, v, dmg); else schade(sp, q, v, dmg); } return n; }
function naechste(sp, x, y, ohne, weit = 560) { let b = null, bd = weit; for (const v of sp.voegel) { if (!lebt(v) || ohne.has(v) || !imBild(sp, v)) continue; const d = Math.hypot(v.x - x, mitteY(v) - y); if (d < bd) { bd = d; b = v; } } return b; }
function springe(sp, q, x, y, dmg, zahl, erste, hell) { // Kette von Möwe zu Möwe
  const spur = [[x, y]], dran = new Set(erste ? [erste] : []); for (let i = 0; i < zahl; i++) { const v = naechste(sp, x, y, dran); if (!v) break; dran.add(v); x = v.x; y = mitteY(v); spur.push([x, y]); } if (spur.length > 1 && (hell || sp.ereignisse.length < 90)) sp.ereignisse.push([hell ? 'blitz' : 'funke', spur]); for (const v of dran) if (v !== erste) schade(sp, q, v, dmg); return dran.size;
}
// Ein eigener Treffer mit Volltreffer, Brand und Frost
function tueWeh(sp, q, v, dmg) {
  const k = sp.k; let d = dmg * (sp.rausch.wut > 0 ? 3 : 1), voll = false; if (k.krit && Math.random() < k.krit) { d *= k.wucht; voll = true; }
  if (k.brand || q.heiss) { v.brand = Math.max(v.brandT > 0 ? v.brand : 0, d * (k.brand + (q.heiss || 0)) * (q.takt ? Math.min(3, q.takt * .4) : 1)); v.brandT = 3; v.brandId = q.id; } if (k.kryo) { v.frost = Math.max(v.frost, k.kryo); v.frostT = 2; } return schade(sp, q, v, d, voll);
}
function treffe(sp, q, v, dmg) { const k = sp.k, x = v.x, y = mitteY(v); tueWeh(sp, q, v, dmg); if (k.spreng) { if (sp.ereignisse.length < 90) sp.ereignisse.push(['bumm', 'klein', x, y, k.spreng]); flaeche(sp, q, x, y, dmg * k.sprengTeil, k.spreng, v); } if (k.kette) springe(sp, q, x, y, dmg * .45, k.kette, v); }

// ---------- Selbst schießen ----------
function haende(sp, st) { // welche Waffen gleichzeitig feuern
  const l = [st.waffe], rest = besitzt(sp.bau).map((w) => w.id).filter((id) => id !== st.waffe).reverse(); if (sp.bau.l.zweithand && rest[0]) l.push(rest[0]); if (sp.bau.l.dritthand && rest[1]) l.push(rest[1]); return l;
}
function druecke(sp, st, x, y) { const schnell = sp.rausch.tempo > 0 ? 2 : 1; haende(sp, st).forEach((id, i) => { const w = sp.k.waffe(id); for (let n = 0; n < 3 && st.kuehl[i] <= 0; n++) { st.kuehl[i] += 1 / (w.takt * schnell); st.feuert = .2; feuere(sp, st, w, x, y, i); } }); }
function tippSchuss(sp, id, nx, ny) { // Tippen darf schneller sein als Halten, aber nicht beliebig
  const st = stand(sp, id), w = sp.k.waffe(st.waffe), x = nx * sp.vw, y = sp.oben + ny * (H - sp.oben); st.x = x; st.y = y; st.win = Math.atan2(y - H - 30, x - st.von * sp.vw); if (sp.zeit - st.letzter < (w.takt >= 3 ? Math.min(.15, .9 / w.takt) : .9 / w.takt)) return; st.kuehl[0] = Math.max(0, st.kuehl[0]) + 1 / w.takt; st.feuert = .2; feuere(sp, st, w, x, y, 0);
}
const muendung = (sp, st, hand = 0, lang = 215) => { const bx = st.von * sp.vw + [0, 130, -130][hand], by = H + 30; return [bx + Math.cos(st.win) * lang, by + Math.sin(st.win) * lang]; };
function wische(sp, id, x, y, weite, kraft = 9) { let n = 0; for (const k of sp.klekse) if (k.hp > 0 && Math.hypot(x - k.x, y - k.y) < k.r + weite) { k.hp -= kraft; n++; sp.ereignisse.push(['putz', id, k.x, k.y, k.hp <= 0 ? 1 : 0]); } return n; }
function feuere(sp, st, w, x, y, hand) {
  const e = sp.ereignisse, q = { id: st.id, eigen: true, was: w.art, takt: w.takt }, [mx, my] = muendung(sp, st, hand), n = w.laeufe + sp.k.streu, G = (art, mehr) => sp.geschosse.push({ art, x0: mx, y0: my, x, y, t: 0, dauer: .2, dmg: w.dmg, weite: w.weite + sp.k.spreng * .5, q, ...mehr }); st.letzter = sp.zeit; st.zuck = 1; e.push(['schuss', st.id, w.id, hand]);
  if (sp.vor > 0 || sp.fertig) { e.push(['spur', w.art === 'strahl' ? 'strahl' : 'kugel', mx, my, x, y]); return; } if (w.nr < 2 ? wische(sp, st.id, x, y, 0, 1) : wische(sp, st.id, x, y, w.weite * .5, w.nr)) if (w.nr < 2) { e.push(['spur', w.art, mx, my, x, y]); return; }
  let traf = 0; const versatz = (i, d = 60) => (i - (n - 1) / 2) * d, st1 = () => (w.streu ? (Math.random() + Math.random() - 1) * w.streu : 0), dx = x - mx, dy = y - my, lang = Math.hypot(dx, dy) || 1, fern = 3200 / lang;
  if (w.art === 'strahl' || w.art === 'kugel' || w.art === 'schrot') for (let i = 0; i < n * (w.je || 1); i++) { const a = x + st1() + (n > 1 ? versatz(i % n, 26) : 0), b = y + st1(), v = vorderste(sp, a, b, sp.k.ziel); if (i < 8) e.push(['spur', w.art, mx, my, a, b, w.dick || 1]); if (v) { traf++; treffe(sp, q, v, w.dmg); } else if (i === 0) krams(sp, st, a, b) || e.push(['daneben', a, b]); }
  else if (w.art === 'flamme' || w.art === 'bogen') for (let i = 0; i < n; i++) { const a = x + versatz(i, w.weite), heiss = w.art === 'flamme' ? .25 : 0; traf += flaeche(sp, { ...q, heiss }, a, y, w.dmg, w.weite); if (i < 4) e.push(['spur', w.art, mx, my, a, y]); if (sp.k.kette && i === 0) springe(sp, q, a, y, w.dmg * .45, sp.k.kette); }
  else if (w.art === 'blitz') for (let i = 0; i < n; i++) { const v = vorderste(sp, x, y, 90) || naechste(sp, x, y, new Set(), 260); if (v) { e.push(['blitz', [[mx, my], [v.x, mitteY(v)]]]); treffe(sp, q, v, w.dmg); traf += springe(sp, q, v.x, mitteY(v), w.dmg * .7, w.kette + sp.k.kette, v, true); } else e.push(['blitz', [[mx, my], [x + zufall(-40, 40), y + zufall(-40, 40)]]]); }
  else if (w.art === 'laser' || w.art === 'rail') for (let i = 0; i < n; i++) { const a = versatz(i, 46) * -dy / lang, b = versatz(i, 46) * dx / lang; traf += linie(sp, q, mx, my, mx + dx * fern + a * 2, my + dy * fern + b * 2, w.weite, w.dmg); if (i < 5) e.push(['strahl', w.art, mx, my, mx + dx * fern + a * 2, my + dy * fern + b * 2, w.weite]); }
  else if (w.art === 'schwarm') { sichten(sp); for (let i = 0; i < Math.min(40, w.je * n); i++) { const z = sp.sicht.length ? wahl(sp.sicht) : null; G('rakete', { ziel: z, x: z ? z.x : x + zufall(-200, 200), y: z ? z.y : y + zufall(-150, 150), dauer: zufall(.35, .75), kurve: zufall(-420, 420), klein: true, dmg: w.dmg * Math.max(1, w.je * n / 40) }); } }
  else if (w.art === 'orbital') for (let i = 0; i < n; i++) { const a = x + versatz(i, w.weite * 1.5); traf += spalte(sp, q, a, w.weite * .5, w.dmg); e.push(['saeule', a, w.weite * .5]); }
  else if (w.art === 'sonne') { const z = sp.zonen.find((o) => o.art === 'sonne' && o.q.id === st.id && o.hand === hand), dps = w.dmg * w.takt * n; if (z) { z.t = 0; z.dps = dps; } else sp.zonen.push({ art: 'sonne', x, y, r: w.weite, t: 0, dauer: 2.2, dps, q, hand, tick: 0, folgt: st.id }); }
  else if (w.art === 'loesch') { const l = sp.voegel.filter((v) => lebt(v) && imBild(sp, v)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, w.je + n * 2); for (const v of l) { e.push(['glitch', v.x, mitteY(v), 90 * groesse(v) + 20]); traf++; tueWeh(sp, q, v, w.dmg * n); } }
  else if (w.art === 'urknall') { e.push(['urknall', x, y]); traf = flaeche(sp, q, x, y, w.dmg * n, 4000); }
  else for (let i = 0; i < n * (w.je || 1); i++) { const a = x + versatz(i % n, w.art === 'saege' ? 40 : w.weite * .6) + (w.je ? zufall(-1, 1) * w.weite * 1.3 : 0), b = y + (w.je ? zufall(-120, 120) : 0), fall = w.art === 'wal' || w.art === 'klavier'; G(w.art, { x: a, y: b, dauer: { wal: .42, klavier: .5, atom: .5, napalm: .28, loch: .4, rakete: .26, saege: .2 }[w.art] || .2, kurve: w.art === 'rakete' ? zufall(-60, 60) : 0, spruenge: w.kette ? w.kette + sp.k.kette : 0, was: w.art === 'klavier' ? wahl(['klavier', 'kuehl', 'wanne']) : '', ...(fall ? { x0: a - 120, y0: sp.oben - 300 } : {}) }); }
  if (traf) lade(sp, st, .085 * sp.k.lader / w.takt);
}
function wechsle(sp, id, r) { const st = stand(sp, id), l = besitzt(sp.bau).map((w) => w.id), i = l.indexOf(st.waffe); if (l.length < 2) return; st.waffe = l[(i + r + l.length) % l.length]; if (sp.spieler.size === 1) sp.bau.waffe = st.waffe; sp.ereignisse.push(['wechsel', id, st.waffe]); }

function geschossSchritt(sp, dt) {
  for (const g of [...sp.geschosse]) { g.t += dt / g.dauer; if (g.ziel && lebt(g.ziel)) { g.x = g.ziel.x; g.y = mitteY(g.ziel); } if (g.t >= 1) landung(sp, g); }
}
function landung(sp, g) {
  g.weg = true; const e = sp.ereignisse, eigen = g.q.eigen, st = eigen ? stand(sp, g.q.id) : null; if (eigen) wische(sp, g.q.id, g.x, g.y, g.weite * .5);
  if (g.art === 'saege') { const dran = g.dran || new Set(), v = vorderste(sp, g.x, g.y, 40) || naechste(sp, g.x, g.y, dran, 120); if (v) { dran.add(v); tueWeh(sp, g.q, v, g.dmg); e.push(['bumm', 'klein', g.x, g.y, 60]); if (st) lade(sp, st, .005); } const z = g.spruenge > 0 && naechste(sp, g.x, g.y, dran, 700); if (z) sp.geschosse.push({ ...g, weg: false, x0: g.x, y0: g.y, ziel: z, x: z.x, y: mitteY(z), t: 0, dauer: .13, spruenge: g.spruenge - 1, dran }); return; }
  if (g.art === 'napalm') { e.push(['bumm', 'napalm', g.x, g.y, g.weite]); flaeche(sp, { ...g.q, heiss: .2 }, g.x, g.y, g.dmg * .5, g.weite); sp.zonen.push({ art: 'feuer', x: g.x, y: g.y, r: g.weite, t: 0, dauer: 3, dps: g.dmg * .5, q: { ...g.q, heiss: .2 }, tick: 0 }); return; }
  if (g.art === 'loch') { sp.zonen.push({ art: 'loch', x: g.x, y: g.y, r: g.weite, t: 0, dauer: 2.4, dps: g.dmg * .7, q: g.q, tick: 0 }); e.push(['ton', 'loch']); return; } if (g.art === 'atom') return atomschlag(sp, g.q, g.x, g.y, g.dmg, g.weite);
  if (g.art === 'glut') g.q = { ...g.q, heiss: .3 }; e.push(['bumm', g.was || { glut: 'napalm', hagel: 'eis' }[g.art] || g.art, g.x, g.y, g.weite]); let n = 0; if (g.art === 'eis' || g.art === 'hagel') for (const v of sp.voegel) if (lebt(v) && Math.hypot(v.x - g.x, v.y - g.y) < g.weite) { v.frost = .65; v.frostT = 3; } if (eigen && g.ziel && lebt(g.ziel)) { n = 1; tueWeh(sp, g.q, g.ziel, g.dmg * .4); } n += flaeche(sp, g.q, g.x, g.y, g.dmg, g.weite); if (eigen && sp.k.kette && n) springe(sp, g.q, g.x, g.y, g.dmg * .4, sp.k.kette); if (st && n) lade(sp, st, .018 * sp.k.lader / Math.max(1, sp.k.waffe(st.waffe).takt * .4));
}
function atomschlag(sp, q, x, y, dmg, weite) { sp.ereignisse.push(['atom', x, y, weite]); const n = flaeche(sp, q, x, y, dmg, weite); if (q.eigen) { wische(sp, q.id, x, y, weite); if (n) lade(sp, stand(sp, q.id), .05 * sp.k.lader); } for (const s of sp.schiss) if (Math.hypot(s.x - x, s.y - y) < weite) s.weg = true; }
function zonenSchritt(sp, dt) {
  for (const z of sp.zonen) {
    z.t += dt; if (z.t > z.dauer) { z.weg = true; continue; } if (z.folgt !== undefined) { const s = sp.spieler.get(z.folgt); if (s && s.x !== undefined) { z.x += (s.x - z.x) * Math.min(1, dt * 7); z.y += (s.y - z.y) * Math.min(1, dt * 7); } } if (z.vx) z.x += z.vx * dt;
    if (z.art === 'loch' || z.art === 'kuhnado') for (const v of sp.voegel) if (lebt(v) && v.art !== 'boss' && v.art !== 'glotz' && v.art !== 'zeppelin' && (v.halt || 0) < 3.5) { const d = Math.hypot(v.x - z.x, v.y - z.y); if (d < z.r * 2.2) { const f = Math.min(1, dt * 3.4 * (1 - d / (z.r * 2.4))); v.x += (z.x - v.x) * f; v.y += (z.y - v.y) * f; if (v.yz !== undefined) { v.yz += (z.y - v.yz) * f; v.y0 += (z.y - v.y0) * f; } if (v.vonX !== undefined) { v.vonX += (z.x - v.vonX) * f; v.vonY += (z.y - v.vonY) * f; if (v.stufe === 'an') v.t = Math.max(0, v.t - dt * .8); } v.halt = (v.halt || 0) + dt; } }
    if ((z.tick -= dt) <= 0) { z.tick = .15; if (z.art === 'todesstrahl') spalte(sp, z.q, z.x, z.r, z.dps * .15); else flaeche(sp, z.q, z.x, z.y, z.dps * .15, z.r); if (z.q.eigen) wische(sp, z.q.id, z.x, z.y, z.r * .6); }
  }
}

// ---------- Superwaffen: Treffer laden sie auf, Handy nach hinten reißen löst sie aus ----------
function flute(sp, id) { const st = stand(sp, id); if (st.flut < 1 || sp.fertig || sp.vor > 0) return false; if (reisseMit(sp, id)) return true; st.flut = 0; eigeneSuper(sp, id); return true; }
function eigeneSuper(sp, id) { const st = stand(sp, id), s = SUPER.find((q) => q.id === sp.bau.supr) || SUPER[0]; starteSuper(sp, s.id, { id, eigen: true, was: 'super' }, sp.k.superKraft * s.kraft, st.x ?? sp.vw / 2, st.y ?? 500); sp.ereignisse.push(['super', id, s.id, s.name]); }
const starteSuper = (sp, id, q, dmg, x, y, t = 0) => sp.supers.push({ id, q, dmg, t, dran: new Set(), n: 0, r: Math.random() < .5 ? 1 : -1, x, y });
const flutFront = (sp, f) => -260 + (sp.vw + 620) * f.t / 1.35;
function superSchritt(sp, dt) {
  for (const f of sp.supers) {
    f.t += dt; if (f.t < 0) continue; const jede = (abstand1, bis) => { let n = 0; while (f.n < bis && f.t > f.n * abstand1) { f.n++; n++; } return n; };
    if (f.id === 'rolle') rolleSchritt(sp, f); else if (f.id === 'zug') zugSchritt(sp, f);
    else if (f.id === 'flut') { const x = flutFront(sp, f); for (const v of [...sp.voegel]) if (lebt(v) && !f.dran.has(v) && v.x < x) { f.dran.add(v); v.blase = 0; tueWeh(sp, f.q, v, f.dmg); } for (const k of sp.klekse) if (k.x < x) k.hp = 0; for (const s of sp.schiss) if (s.x < x) s.weg = true; if (f.t > 1.35) f.weg = true; }
    else if (f.id === 'teppich') { for (let i = jede(.09, 18); i > 0; i--) { const u = (f.n - i + .5) / 18, x = (f.r > 0 ? u : 1 - u) * sp.vw; for (const y of [sp.oben + 330, 640]) sp.geschosse.push({ art: 'napalm', x0: x - f.r * 90, y0: sp.oben + 90, x: x + zufall(-50, 50), y: y + zufall(-90, 90), t: 0, dauer: .35, dmg: f.dmg, weite: 190, q: f.q }); } if (f.t > 2.4) f.weg = true; }
    else if (f.id === 'walregen') { for (let i = jede(.13, 14); i > 0; i--) { sichten(sp); const z = sp.sicht.length && Math.random() < .7 ? wahl(sp.sicht) : null, x = z ? z.x : zufall(.05, .95) * sp.vw, y = z ? z.y : zufall(sp.oben + 300, 760); sp.geschosse.push({ art: 'wal', x0: x - 120, y0: sp.oben - 300, x, y, t: 0, dauer: .5, dmg: f.dmg * .7, weite: 340, q: f.q }); } if (f.t > 2.4) f.weg = true; }
    else if (f.id === 'strahl') { sp.zonen.push({ art: 'todesstrahl', x: f.x, y: 500, r: 120, t: 0, dauer: 4, dps: f.dmg, q: f.q, tick: 0, folgt: f.q.id }); f.weg = true; }
    else if (f.id === 'bombe') { if (f.t > .8) { atomschlag(sp, f.q, sp.vw / 2, 470, f.dmg, 4000); sp.ereignisse.push(['blende']); f.weg = true; } }
    else if (f.id === 'kuhnado') { sp.zonen.push({ art: 'kuhnado', x: f.r > 0 ? -100 : sp.vw + 100, y: 520, vx: f.r * (sp.vw + 200) / 5.5, r: 360, t: 0, dauer: 5.5, dps: f.dmg * .7, q: f.q, tick: 0 }); f.weg = true; }
    else if (f.id === 'mond') { if (f.t > 1.5 && !f.n) { f.n = 1; sp.ereignisse.push(['mond']); flaeche(sp, f.q, sp.vw / 2, 600, f.dmg, 5000); sp.klekse.length = 0; } if (f.t > 2.3) f.weg = true; }
  }
}

// ---------- Kisten: Wirkung für kurze Zeit ----------
const KISTEN = { wut: ['Blutrausch! Schaden ×3', 10], tempo: ['Doppeltes Tempo!', 10], frost: ['Zeitlupe!', 7], gold: ['Goldrausch! Federn ×3', 12], schild: ['Unantastbar!', 10], klon: ['Anlagen drehen durch!', 10], disko: ['DISKO!', 6], federn: ['Federregen!', 0], brot: ['Extrabrötchen!', 0], atom: ['Atom-Ei!', 0], super: ['Superwaffe voll!', 0], ei: ['Goldenes Ei!', 0] };
function wirfKiste(sp, x, y) { const a = Object.keys(sp.bau.a).length, art = ziehe([['wut', 3], ['tempo', 3], ['frost', 2], ['gold', 2.5], ['schild', 1.5], ['klon', a ? 2.5 : 0], ['disko', 1.2], ['federn', 3], ['brot', sp.broetchen < sp.broetchenVoll ? 3 : 0], ['atom', 1.3], ['super', 1.5], ['ei', .7]]); if (sp.kisten.length < 9) sp.kisten.push({ art, x: klemm(x, 70, sp.vw - 70), y, vy: -160, t: 0, liegt: 0 }); }
function kistenSchritt(sp, dt, kreuze) {
  const s = sp.k.sammler; for (const k of sp.kisten) { k.t += dt; const boden = BODEN - 26; if (k.y < boden) { k.vy = Math.min(k.vy + 420 * dt, 210); k.y = Math.min(boden, k.y + k.vy * dt); } else k.liegt += dt; const hand = kreuze.find((q) => Math.hypot(q.wx - k.x, q.wy - k.y) < 78); if (sp.fertig) continue; if (k.t > .35 && hand) nimmKiste(sp, k.art, k.x, k.y, hand.id, k); else if (s && k.liegt > [0, 1.4, .6, .1][s]) nimmKiste(sp, k.art, k.x, k.y, 'helfer', k); else if (k.liegt > 8) k.weg = true; }
}
function nimmKiste(sp, art, x, y, id, k) {
  if (k) k.weg = true; const [text, dauer] = KISTEN[art], w = wellenWert(sp.bau.welle); if (dauer) { sp.rausch[art] = Math.max(sp.rausch[art], dauer * sp.k.rausch); sp.rauschVoll[art] = sp.rausch[art]; }
  if (art === 'federn') { const p = Math.round(w * 14 * sp.k.federn); sp.bau.federn += p; sp.beute += p; } else if (art === 'brot') sp.broetchen = Math.min(sp.broetchenVoll, sp.broetchen + 1); else if (art === 'atom') { sp.ereignisse.push(['blende']); atomschlag(sp, HELFER, x, 480, Math.max(sp.k.superKraft * 12, wellenHp(sp.bau.welle) * 6), 4000); } else if (art === 'super') for (const s of sp.spieler.values()) lade(sp, s, 1); else if (art === 'ei') sp.bau.eier++; sp.ereignisse.push(['kiste', id, art, x, y, text]);
}
function allesFallen(sp) { for (const v of sp.voegel) if (lebt(v)) { v.schrei = 1; if (v.art === 'sitz' && v.stufe !== 'weg') auf(v); if (v.ladung) gibZurueck(sp, v); else if (v.art === 'dieb' && v.stufe !== 'weg') { v.stufe = 'weg'; v.t = 0; } } }
function krams(sp, st, x, y) { // Schiffshorn: Alle erschrecken sich und lassen fallen, was sie haben
  const k = KUTTER(sp); if (sp.tuten <= 0 && Math.hypot(x - k.x + 74, y - k.y + 104) < 46) { sp.tuten = 25; allesFallen(sp); sp.ereignisse.push(['tuut']); return true; } return false;
}

// ---------- Abwehr ----------
// Wo die Anlagen stehen: [x, y] der i-ten von n. Die Mündung liegt um ab darüber
function ortVon(sp, id, i = 0, n = 1) {
  const m = sp.vw / 2, s = i % 2 ? 1 : -1, z = sp.zeit, eng = sp.vw < 1500, k = KUTTER(sp);
  switch (id) {
    case 'krabben': return [m + (i - (n - 1) / 2) * Math.min(230, sp.vw / 7) + 22 * Math.sin(z * .8 + i * 2), H - 18]; case 'mg': return [m + s * 175, 846]; case 'schafe': return [TURM(sp).x + (eng ? 105 : 175), 846]; case 'flak': return [m + s * (eng ? 330 : 400), 1190]; case 'kutter': return [k.x - 34, k.y - 150]; case 'grill': return [m + (eng ? 440 : 540), 1200];
    case 'tesla': return [m + s * (eng ? 500 : 640), 1165]; case 'raketen': return [Math.max(70, sp.vw * .09), 1205]; case 'eis': return [Math.min(sp.vw - 70, sp.vw * .91), 1200]; case 'turm': return [TURM(sp).x, TURM(sp).y]; case 'drohnen': { const w = z * .9 + i * 6.283 / n; return [m + Math.cos(w) * Math.min(420, sp.vw * .3), 700 + Math.sin(w) * 90 + 12 * Math.sin(z * 4 + i)]; }
    case 'katzen': return [m + [-300, 300, 0][i] * (eng ? .8 : 1), i === 2 ? 846 : 1222]; case 'uboot': return [sp.vw * .72, 905]; case 'krake': return [sp.vw * .86, 930]; case 'satellit': return [sp.vw * .8 + 40 * Math.sin(z * .3), sp.oben + 190]; case 'silo': return [sp.vw - 190, 700]; case 'ring': return [m, 1262]; case 'gott': return [m, sp.oben + 255 + 14 * Math.sin(z * .9)];
  } return [m, 900];
}
const HOCH = { krabben: 100, mg: 46, schafe: 60, flak: 80, kutter: 0, grill: 60, tesla: 150, raketen: 90, eis: 130, turm: 0, drohnen: 0, katzen: 40, uboot: 40, krake: 0, satellit: -30, silo: 40, ring: 60, gott: 0 };
const zahlVon = (sp, a, n) => Math.min(a.max, sp.vw < 1500 && a.id === 'krabben' ? 4 : 99, a.id === 'krabben' || a.id === 'drohnen' ? n : 1 + rang(n));
const anlagenOrte = (sp) => ABWEHR.filter((a) => sp.bau.a[a.id]).map((a) => { const [x, y] = ortVon(sp, a.id); return { id: a.id, x, y: y - HOCH[a.id] }; });
const stoere = (sp, id, s) => { const u = sp.anlagen[id]; if (u && sp.rausch.schild <= 0) u.stumm = Math.max(u.stumm, s); };
function abwehrSchritt(sp, dt) {
  const mal = sp.k.abwTempo * (sp.rausch.klon > 0 ? 3 : 1); for (const a of ABWEHR) {
    const n = sp.bau.a[a.id]; if (!n) continue; const u = sp.anlagen[a.id], w = sp.k.anlage(a.id); u.zuck = Math.max(0, u.zuck - dt * 7); if (u.stumm > 0) { u.stumm -= dt; continue; } u.t -= dt * mal; if (a.id === 'turm') { leuchtturm(sp, dt, w, u, mal); continue; } if (u.t > 0) continue;
    if (!sp.sicht.length) { u.t = .08; continue; } u.t += 1 / w.takt; if (u.t < -.5) u.t = 0; for (let i = 0; i < (sp.bau.l.klon ? 2 : 1); i++) abwehrFeuer(sp, w, u, n);
  }
}
const zielFuer = (sp) => { for (let i = 0; i < 6; i++) { const v = sp.wichtig.length && Math.random() < .62 ? wahl(sp.wichtig) : wahl(sp.sicht); if (v && lebt(v)) return v; } return null; };
function abwehrFeuer(sp, w, u, n) {
  const zahl = zahlVon(sp, w, n); u.dran = (u.dran + 1) % zahl; const v = zielFuer(sp); if (!v) return; const [ox, oy0] = ortVon(sp, w.id, u.dran, zahl), oy = oy0 - HOCH[w.id], x = v.x, y = mitteY(v), e = sp.ereignisse; u.zuck = 1; u.win = Math.atan2(y - oy, x - ox); e.push(['helfer', w.art, ox, oy]);
  const G = (art, mehr) => sp.geschosse.push({ art, x0: ox, y0: oy, x, y, ziel: v, t: 0, dauer: .45, dmg: w.dmg, weite: w.weite, q: HELFER, ...mehr });
  if (w.art === 'kugel' || w.art === 'strich') { e.push(['spur', w.art, ox, oy, x, y, .8]); schade(sp, HELFER, v, w.dmg); } else if (w.art === 'blitz') { e.push(['blitz', [[ox, oy], [x, y]]]); schade(sp, HELFER, v, w.dmg); springe(sp, HELFER, x, y, w.dmg * .8, w.kette, v, true); }
  else if (w.art === 'schaf') G('schaf', { dauer: .8, kurve: 300 }); else if (w.art === 'granate') G('granate', { dauer: .28 }); else if (w.art === 'fisch') G('fisch', { dauer: .5 }); else if (w.art === 'napalm') G('napalm', { dauer: .5 }); else if (w.art === 'rakete') G('rakete', { dauer: .6, kurve: zufall(-200, 200) }); else if (w.art === 'eis') G('eis', { dauer: .5 }); else if (w.art === 'katze') G('katze', { dauer: .45, kurve: 160 }); else if (w.art === 'loch') G('loch', { dauer: .6, ziel: null, y: Math.min(y, 760) });
  else if (w.art === 'salve') for (let i = 0; i < w.je; i++) { const z = zielFuer(sp) || v; G('rakete', { ziel: z, dauer: .5 + i * .07, kurve: zufall(-300, 300), klein: true }); } else if (w.art === 'krake') { e.push(['tentakel', x, y]); flaeche(sp, HELFER, x, y, w.dmg, w.weite); } else if (w.art === 'orbital') { e.push(['saeule', x, w.weite * .5]); spalte(sp, HELFER, x, w.weite * .5, w.dmg); }
  else if (w.art === 'atom') G('atom', { dauer: 1.3, kurve: 520 }); else if (w.art === 'gott') for (const s of [-30, 30]) { const dx = x - ox - s, dy = y - oy, f = 3200 / (Math.hypot(dx, dy) || 1); e.push(['strahl', 'gott', ox + s, oy, ox + s + dx * f, oy + dy * f, 40]); linie(sp, HELFER, ox + s, oy, ox + s + dx * f, oy + dy * f, 46, w.dmg * .5); }
}
function leuchtturm(sp, dt, w, u, mal) { // Der Strahl sucht sich eine Möwe und schwenkt hinterher
  const T = TURM(sp), l = sp.laser; if (!l) { if (u.t <= 0 && sp.sicht.length) { const v = zielFuer(sp); if (v) sp.laser = { t: 0, x: v.x - 260, y: v.y, ziel: v, zuck: 0 }; sp.ereignisse.push(['helfer', 'turm']); } return; }
  l.t += dt; if (!l.ziel || !lebt(l.ziel)) l.ziel = zielFuer(sp); if (l.ziel) { const f = Math.min(1, dt * 9); l.x += (l.ziel.x - l.x) * f; l.y += (mitteY(l.ziel) - l.y) * f; } if ((l.zuck -= dt) <= 0) { l.zuck = .1; const dx = l.x - T.x, dy = l.y - T.y, f = 3400 / (Math.hypot(dx, dy) || 1); linie(sp, HELFER, T.x, T.y, T.x + dx * f, T.y + dy * f, 26, w.dmg * .06 * mal * (sp.bau.l.klon ? 2 : 1)); } if (l.t > 1.8) { sp.laser = null; u.t = .7; }
}
function geisterSchritt(sp, dt) { // Übergelaufene Möwen rammen ihre alten Freunde
  for (const g of sp.geister) { g.t += dt; if (g.t > 14 || g.hiebe <= 0) { g.weg = true; continue; } if (!g.ziel || !lebt(g.ziel)) g.ziel = zielFuer(sp); if (!g.ziel) continue; const dx = g.ziel.x - g.x, dy = mitteY(g.ziel) - g.y, d = Math.hypot(dx, dy) || 1, s = 640 * dt; g.r = dx > 0 ? 1 : -1; g.x += dx / d * s; g.y += dy / d * s; if (d < 50) { schade(sp, HELFER, g.ziel, sp.k.superKraft * .6); g.hiebe--; g.ziel = null; } }
}
