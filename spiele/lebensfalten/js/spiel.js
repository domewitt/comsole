// Lebensfalten: Ablauf, Kamera, Eingabe, Ton und Bildschirme.
// Adressen: ?bild (Kartenbild), ?test (gleich ins Spiel), ?stumm
import * as THREE from '../three.module.min.js';
import { Kranich, TEILE, ORTE, nummer } from './kranich.js';
import { Welt, STELLEN, BLAETTER, ZIEL } from './welt.js';
import { Koerper } from './koerper.js';
import { buehne } from './buehne.js';
import { mische, klemme, sanft } from './papier.js';

const $ = i => document.getElementById(i), PARAM = new URLSearchParams(location.search), NUR_BILD = PARAM.has('bild'), STUMM = PARAM.has('stumm'), LEER = { beine: 0, fluegel: 0, leib: 0, schwanz: 0, kopf: 0 };
const merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, lies = (k, s) => { try { return JSON.parse(localStorage.getItem(k)) ?? s; } catch (e) { return s; } }, vergiss = k => { try { localStorage.removeItem(k); } catch (e) {} };
const B = buehne($('bild')), welt = new Welt(B.s), koerper = new Koerper(welt), vogel = new Kranich(); B.s.add(vogel.wurzel);
let ansicht = 'titel', bau = { ...LEER }, punkt = 0, wahlArt = 1, werkBau = { ...LEER }, haltung = '', drehung = 0, menueOffen = false, hinweisText = '', tot = 0, faltet = 0;
const kam = { x: 0, y: 1, d: 5 };

// ============================================================ Ton: Papier und Wind, im Code erzeugt
let ac = null, wind = null;
function weckTon() { if (STUMM) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const q = ac.createBufferSource(), f = ac.createBiquadFilter(); wind = ac.createGain(); q.buffer = b; q.loop = true; f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = .5; wind.gain.value = 0; q.connect(f).connect(wind).connect(ac.destination); q.start(); } if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
function rascheln(dauer, hoehe, laut, korn = .25) { if (!ac) return; const n = ac.sampleRate * dauer | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let k = 0; for (let i = 0; i < n; i++) { if (i % 60 === 0) k = Math.random() < korn ? 1 : .15; d[i] = (Math.random() * 2 - 1) * k * (1 - i / n) ** 1.6; } const q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = b; f.type = 'bandpass'; f.frequency.value = hoehe; f.Q.value = .7; g.gain.value = laut; q.connect(f).connect(g).connect(ac.destination); q.start(); }
const TON = { sprung: () => rascheln(.12, 1700, .3), landung: () => rascheln(.1, 700, .45, .6), feder: () => rascheln(.3, 2600, .5, .4), sausen: () => rascheln(.25, 3400, .4, .8), bruch: () => { rascheln(.5, 900, .9, .5); rascheln(.3, 3000, .5); }, falten: () => { rascheln(.35, 3000, .55); setTimeout(() => rascheln(.4, 2200, .5), 190); }, blatt: () => rascheln(.6, 1500, .8, .35) };
let schrittZeit = 0;

// ============================================================ Bildschirme
const LAGEN = ['titel', 'wahl', 'werk', 'menue', 'ende'];
function zeig(was) { ansicht = was; menueOffen = false; scharf(null); for (const i of LAGEN) $(i).hidden = i !== was; $('spiel').hidden = was !== 'spiel'; if (was === 'titel') { const s = lies('stand', null); $('tweiter').hidden = !s; $('tneu').className = s ? '' : 'haupt'; bau = s ? { ...s.bau } : { ...LEER }; vogel.falte(bau); koerper.setze(0, 0); welt.neu(); } alle = {}; fokus(); }
function start(neu) {
  welt.neu(); const s = neu ? null : lies('stand', null); bau = s ? { ...s.bau } : { ...LEER }; punkt = s ? s.punkt : 0; vogel.falte(bau); setzPunkt(); hinweisText = ''; if (neu) vergiss('stand'); zeig('spiel');
}
function setzPunkt() { // zurück zur letzten Faltstelle
  const p = punkt ? STELLEN[punkt - 1] : { x: 0, y: 0 }; koerper.setze(p.x, p.y); welt.stellen.forEach((g, i) => g.visible = i >= punkt); welt.ganz = punkt < 4 ? true : welt.ganz; if (punkt < 4) { welt.bruch = 0; } kam.x = p.x; kam.y = p.y + 1; }
function sterben() { if (tot) return; tot = .5; $('blende').style.opacity = 1; }
function oeffneMenue() { if (ansicht !== 'spiel') return; menueOffen = true; $('menue').hidden = false; scharf(null); fokus(); }
function schliesse() { menueOffen = false; $('menue').hidden = true; scharf(null); fokus(); }
function oeffneWahl(i) { punkt = i; welt.stellen[i].visible = false; koerper.vx = 0; wahlArt = 1; zeig('wahl'); $('wtitel').textContent = `${TEILE[STELLEN[i].teil].name} falten`; const k = $('karten'); k.textContent = ''; TEILE[STELLEN[i].teil].arten.slice(1).forEach(([n, t], j) => { const b = document.createElement('button'), h = document.createElement('b'), s = document.createElement('span'); h.textContent = n; s.textContent = t; b.append(h, s); b.onclick = () => nimm(j + 1); b.onfocus = () => nimm(j + 1); k.append(b); }); wahlArt = 0; nimm(1); if (padAn) k.firstChild.focus(); }
function nimm(j) { if (j === wahlArt) return; wahlArt = j; [...$('karten').children].forEach((b, i) => b.className = i + 1 === j ? 'an' : ''); vogel.falte({ ...bau, [STELLEN[punkt].teil]: j }); TON.falten(); }
function falten() { bau[STELLEN[punkt].teil] = wahlArt; punkt++; welt.stellen[punkt - 1].visible = false; merke('stand', { bau, punkt }); vogel.falte(bau); TON.falten(); zeig('spiel'); }
function ende() {
  const n = nummer(bau), g = lies('gestalten', []); if (!g.includes(n)) g.push(n); merke('gestalten', g); vergiss('stand'); zeig('ende'); $('etitel').textContent = `Gestalt ${n.toLocaleString('de-DE')}`;
  $('etext').textContent = `Aufgefaltet zeigt das Blatt alle Falten dieses Lebens: ${ORTE.map(o => `${TEILE[o].name} ${TEILE[o].arten[bau[o]][0]}`).join(', ')}. ${g.length} von 243 vollständigen Gestalten hast du schon gefaltet.`; muster(); }
// Das aufgefaltete Blatt: Grundfalten des Kranichs, dazu je Körperteil ein eigenes Muster in seiner Zone
function muster() {
  const c = $('muster').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#b5301f'; c.fillRect(0, 0, 480, 480); c.translate(240, 240); const l = (a, b, d, e, s = '#ffffff99', w = 1.6) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); };
  for (let q = 0; q < 4; q++) { c.save(); c.rotate(q * Math.PI / 2); l(0, 0, 240, 240, '#fffc', 2); l(0, 0, 240, 0, '#fff9'); l(240, 240, 240 * .414, 0); l(240, 240, 0, 240 * .414); l(99, 0, 0, 99, '#fff6'); c.restore(); }
  [['kopf', -Math.PI / 4], ['fluegel', Math.PI / 4], ['fluegel', -Math.PI * .75], ['schwanz', Math.PI * .75], ['beine', 0], ['beine', Math.PI]].forEach(([o, r]) => { c.save(); c.rotate(r); const a = bau[o], k = o === 'beine' ? .7 : 1; for (let i = 0; i < 7; i++) { const x = (110 + i * 24) * k + 20; if (x > 325 * k) break; const w = Math.min(60, 335 - x) * k; if (a === 1) l(x, -w, x, w, '#fff8'); if (a === 2) { l(x, -w, x + 24 * k, 0, '#fff8'); l(x + 24 * k, 0, x, w, '#fff8'); } if (a === 3 && i < 5) { l(110 * k, 0, 320 * k, (i - 2) * 26 * k * .4 + (i - 2) * 8, '#fff8'); } } c.restore(); });
  if (bau.leib === 1) for (let i = 1; i < 5; i++) { c.strokeStyle = '#fffa'; c.strokeRect(-i * 18, -i * 18, i * 36, i * 36); } if (bau.leib === 2) for (let i = 0; i < 16; i++) l(0, 0, Math.cos(i * Math.PI / 8) * 90, Math.sin(i * Math.PI / 8) * 90, '#fffa'); if (bau.leib === 3) for (let i = -4; i < 4; i++) { l(i * 20, 0, i * 20 + 10, -40, '#fffa'); l(i * 20 + 10, -40, i * 20 + 20, 0, '#fffa'); }
}
// ---------- Werkstatt
function werkstatt() { werkBau = { ...bau }; haltung = ''; drehung = 0; zeig('werk'); werkTafel(); }
function werkTafel(letzt) { vogel.falte(werkBau); $('wnum').textContent = `Gestalt ${nummer(werkBau).toLocaleString('de-DE')} von 1.024`; const o = letzt || 'beine'; $('wtext').textContent = letzt ? TEILE[o].arten[werkBau[o]][1] : 'Tippe auf ein Körperteil, um es anders zu falten.'; [...$('teile').children].forEach((b, i) => { b.lastChild.textContent = TEILE[ORTE[i]].arten[werkBau[ORTE[i]]][0]; }); $('woffen').textContent = haltung === 'offen' ? 'Hinstellen' : 'Auffalten'; $('wklein').textContent = haltung === 'klein' ? 'Hinstellen' : 'Klein falten'; }
for (const o of ORTE) { const b = document.createElement('button'), s = document.createElement('small'), t = document.createElement('span'); s.textContent = TEILE[o].name; b.append(s, t); b.onclick = () => { werkBau[o] = (werkBau[o] + 1) % 4; TON.falten(); werkTafel(o); }; $('teile').append(b); }
$('wzufall').onclick = () => { for (const o of ORTE) werkBau[o] = Math.random() * 4 | 0; TON.falten(); werkTafel(); $('wtext').textContent = ''; }; $('woffen').onclick = () => { haltung = haltung === 'offen' ? '' : 'offen'; werkTafel(); }; $('wklein').onclick = () => { haltung = haltung === 'klein' ? '' : 'klein'; werkTafel(); }; $('wzu').onclick = () => zeig('titel');
let scharfer = null; function scharf(k) { if (scharfer) scharfer.textContent = scharfer.alt; scharfer = k; if (k) { k.alt = k.textContent; k.textContent = 'Wirklich? Noch mal drücken'; } } const zweimal = (k, f) => scharfer === k ? (scharf(null), f()) : scharf(k);
$('tweiter').onclick = () => start(false); $('tneu').onclick = () => lies('stand', null) ? zweimal($('tneu'), () => start(true)) : start(true); $('twerk').onclick = werkstatt; $('wgo').onclick = falten; $('bmenue').onclick = oeffneMenue; $('mweiter').onclick = schliesse; $('mpunkt').onclick = () => { schliesse(); setzPunkt(); }; $('mneu').onclick = () => zweimal($('mneu'), () => start(true)); $('mtitel').onclick = () => zeig('titel'); $('enochmal').onclick = () => start(true); $('ezu').onclick = () => zeig('titel');

// ============================================================ Eingabe
let padAn = false, alle = {}, finger = { x: 0, sprung: false, klein: false }, taste = {}, pad = {}, padAlt = {}, sprungNeu = false, faltNeu = false; const hatTouch = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('ohnetouch', !hatTouch);
addEventListener('pointerdown', e => { weckTon(); if (e.pointerType === 'touch') document.body.classList.remove('ohnetouch'); if (padAn && e.isTrusted) padAn = false; });
const halte = (id, an, aus) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('druck'); an(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { b.classList.remove('druck'); aus(); }); b.addEventListener('contextmenu', e => e.preventDefault()); };
halte('blinks', () => finger.x = -1, () => finger.x = 0); halte('brechts', () => finger.x = 1, () => finger.x = 0); halte('bsprung', () => { finger.sprung = true; sprungNeu = true; }, () => finger.sprung = false); halte('bklein', () => finger.klein = true, () => finger.klein = false); $('bfalte').onclick = () => faltNeu = true;
$('stick').addEventListener('pointermove', e => { if (finger.x) { const r = $('stick').getBoundingClientRect(); finger.x = e.clientX < r.left + r.width / 2 ? -1 : 1; } });
let zieht = null; $('bild').addEventListener('pointerdown', e => { zieht = e.clientX; }); addEventListener('pointermove', e => { if (zieht != null && ansicht === 'werk') { drehung += (e.clientX - zieht) * .012; zieht = e.clientX; } }); addEventListener('pointerup', () => zieht = null);
const lage = () => LAGEN.map($).filter(e => !e.hidden).pop(), knoepfe = () => [...(lage()?.querySelectorAll('button') || [])].filter(b => b.offsetParent);
function fokus() { if (!padAn) return; const k = knoepfe(); (k.find(b => b.classList.contains('haupt') && ansicht !== 'wahl') || k[0])?.focus(); if (!k.length) document.activeElement?.blur(); }
function richtung(dx, dy) { const k = knoepfe(), a = document.activeElement; if (!k.includes(a)) return fokus(); const m = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = m(a); let best = null, w = 1e9; for (const b of k) { if (b === a) continue; const [u, v] = m(b), vor = (u - x) * dx + (v - y) * dy, q = Math.abs((u - x) * dy) + Math.abs((v - y) * dx); if (vor > 4 && vor + q * (dy ? .4 : 2) < w) { w = vor + q * (dy ? .4 : 2); best = b; } } best?.focus(); }
// Knopfdruck für Menüs, im Spiel zählen die gehaltenen Tasten
function druck(t) {
  weckTon(); if (lage()) { const erst = !padAn; padAn = true; if (erst) fokus(); const R = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] }[t]; if (R) return erst ? 0 : richtung(...R); if (t === 'a') { const a = document.activeElement; if (ansicht === 'wahl' && !menueOffen) return falten(); return knoepfe().includes(a) ? a.click() : fokus(); } if (t === 'b' || t === 'start') { if (menueOffen) return schliesse(); if (ansicht === 'werk') return zeig('titel'); } if (ansicht === 'werk' && t === 'x') $('wzufall').click(); return; }
  padAn = true; if (t === 'start' || t === 'b') return oeffneMenue(); if (t === 'a') sprungNeu = true; if (t === 'y') faltNeu = true;
}
const TASTEN = { ArrowLeft: 'links', KeyA: 'links', ArrowRight: 'rechts', KeyD: 'rechts', ArrowUp: 'hoch', KeyW: 'hoch', ArrowDown: 'runter', KeyS: 'runter', Space: 'a', Enter: 'a', KeyX: 'b', KeyF: 'y', KeyE: 'y', ShiftLeft: 'x', Escape: 'start' };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || (e.shiftKey && e.code === 'Escape')) return; const t = TASTEN[e.code]; if (!t) return; e.preventDefault(); if (e.repeat) return; taste[t] = true; druck(t); }); addEventListener('keyup', e => { const t = TASTEN[e.code]; if (t) taste[t] = false; }); addEventListener('blur', () => { taste = {}; finger = { x: 0, sprung: false, klein: false }; });
function liesPad() { const j = {}; for (const p of navigator.getGamepads?.() || []) { if (!p || p.buttons[8]?.pressed) continue; const b = i => p.buttons[i]?.pressed, [x = 0, y = 0] = p.axes; [['a', 0], ['b', 1], ['x', 2], ['y', 3], ['start', 9]].forEach(([n, i]) => { if (b(i)) j[n] = true; }); if (b(5) || b(7)) j.x = true; if (b(14) || x < -.4) j.links = true; if (b(15) || x > .4) j.rechts = true; if (b(12) || y < -.6) j.hoch = true; if (b(13) || y > .6) j.runter = true; } padAlt = pad; pad = j; for (const t in j) if (!padAlt[t]) druck(t); }
const gedrueckt = t => taste[t] || pad[t];

// ============================================================ Hinweise am Weg: [von, bis, Finger, Tasten]
const HINWEISE = [[-2, 5, 'Laufe nach rechts zum roten Blatt.', 'Laufe nach rechts zum roten Blatt.'], [27, 41, 'Halte Springen in der Luft gedrückt: Du faltest dich auf und gleitest.', 'Halte Springen in der Luft gedrückt: Du faltest dich auf und gleitest.'], [47, 53, 'Spring auf das blaue Blatt und falte dich in der Luft klein. Klein bist du schwer.', 'Spring auf das blaue Blatt und falte dich in der Luft klein (Runter). Klein bist du schwer.'], [53.01, 57, 'Bleib klein.', 'Bleib klein (Runter halten).'], [57.2, 74, 'Durch die Böen oder mit dem Aufwind übers Dach?', 'Durch die Böen oder mit dem Aufwind übers Dach?'], [80, 89, 'Mach dich am rechten Ende klein und schwer. Dann lass los.', 'Mach dich am rechten Ende klein und schwer (Runter). Dann lass los.'], [95, 99.6, 'Was du gelernt hast, kann auch die Welt: Falte das blaue Blatt.', 'Was du gelernt hast, kann auch die Welt: Falte das blaue Blatt (F oder Y).'], [110, 118, 'Noch ein Blatt.', 'Noch ein Blatt (F oder Y).']];
function hinweis() { const x = koerper.x, h = HINWEISE.find(h => x >= h[0] && x < h[1] && (h[0] !== 47 || welt.ganz)), t = h ? h[document.body.classList.contains('ohnetouch') || padAn ? 3 : 2] : ''; if (t !== hinweisText) { hinweisText = t; if (t) $('hinweis').textContent = t; $('hinweis').className = t ? 'da' : ''; } }

// ============================================================ Spielschritt
let rest = 0;
function spielSchritt(dt) {
  if (tot) { tot -= dt; if (tot <= .25 && tot + dt > .25) setzPunkt(); if (tot <= 0) { tot = 0; $('blende').style.opacity = 0; } sprungNeu = false; return; }
  const e = { x: (gedrueckt('rechts') ? 1 : 0) - (gedrueckt('links') ? 1 : 0) || finger.x, sprung: !!(gedrueckt('a') || gedrueckt('hoch') || finger.sprung), sprungNeu: sprungNeu || (gedrueckt('hoch') && !alle.hoch), klein: !!(gedrueckt('runter') || gedrueckt('x') || finger.klein) }; alle.hoch = gedrueckt('hoch'); sprungNeu = false;
  rest = Math.min(rest + dt, .1); while (rest >= 1 / 120) { rest -= 1 / 120; koerper.schritt(1 / 120, e, bau); e.sprungNeu = false; if (koerper.ereignis) TON[koerper.ereignis]?.(); }
  const k = koerper; if (punkt < 5 && k.boden && Math.abs(k.x - STELLEN[punkt].x) < .5 && Math.abs(k.y - STELLEN[punkt].y) < .5) return oeffneWahl(punkt);
  const i = bau.kopf ? BLAETTER.findIndex((b, i) => !welt.blatt[i].form && k.boden && Math.abs(b.x - k.x) < 3.4 && Math.abs(b.y - k.y) < .6) : -1; $('bfalte').hidden = i < 0; if (faltNeu && i >= 0) { welt.falteBlatt(i, bau.kopf); k.hebe(i); TON.blatt(); } faltNeu = false;
  if (k.y < -8 && !(k.x > 49 && k.x < 90)) sterben(); if (k.x > ZIEL && k.boden) ende(); hinweis();
  if (k.boden && Math.abs(k.vx) > 1 && (schrittZeit -= dt) < 0) { rascheln(.05, 1300, .13); schrittZeit = .24; }
}

// ============================================================ Kamera und Bild
// Ruckelt es, sinkt die Auflösung in kleinen Schritten
let guete = 1, zaehler = 0, summe = 0;
function messe(ms) { if (ms > 300) return; summe += ms; if (++zaehler < 45) return; if (summe / zaehler > 26 && guete > .5) { guete *= .82; groesse(); } zaehler = summe = 0; }
function groesse() { const w = innerWidth, h = innerHeight; B.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * guete); B.r.setSize(w, h, false); B.k.aspect = w / h; B.k.updateProjectionMatrix(); }
function kamera(dt) {
  const k = koerper, hochkant = B.k.aspect < 1, T = Math.tan(12 * Math.PI / 180) * 2, nah = ansicht !== 'spiel' && ansicht !== 'ende', breit = nah ? 3.1 : hochkant ? 6.4 : 12.5, hoch = nah ? (ansicht === 'titel' ? 2.9 : 3.5) : 6.6, d = Math.max(hoch / T, breit / (T * B.k.aspect)), f = 1 - Math.exp(-dt * 4.5);
  const quer = nah && innerHeight < 460; let zx = nah ? k.x + (ansicht === 'titel' && quer ? -.6 : 0) : k.x + k.blick * .8 + klemme(k.vx * .12, -1, 1), zy = nah ? k.y + (ansicht === 'titel' ? .25 : quer ? .05 : -.05) : k.y + (hochkant ? .9 : 1.25); if (nah && hochkant) zy = k.y - .1; if (NUR_BILD) zy = k.y + .45;
  kam.x = mische(kam.x, zx, f * 1.1 > 1 ? 1 : f * 1.1); kam.y = mische(kam.y, zy, f * (k.boden || k.vy < -8 ? 1 : .55)); kam.d = mische(kam.d, d, f * .8); B.k.position.set(kam.x, kam.y + kam.d * (nah ? .16 : .13), kam.d); B.k.lookAt(kam.x, kam.y, 0); B.k.updateMatrixWorld();
  B.s.fog.near = kam.d + 1.5; B.s.fog.far = kam.d + (nah ? 13 : 24); const r = nah ? 2.6 : Math.max(4.5, breit * .62), c = B.l.shadow.camera; if (Math.abs(c.right - r) > .05) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } const raster = r * 2 / 2048 * 8, sx = Math.round(kam.x / raster) * raster, sy = Math.round((nah ? k.y + .5 : kam.y) / raster) * raster; B.l.target.position.set(sx, sy, 0); B.l.position.set(sx + 3.2, sy + 6.2, 4.6);
}
B.boden.visible = false; B.l.shadow.camera.far = 26; B.l.shadow.camera.near = .1;
let zuletzt = 0;
function bild(t) {
  const ms = t - zuletzt || 0; zuletzt = t; messe(ms); liesPad(); takt(Math.min(.05, ms / 1000), t); B.male(); requestAnimationFrame(bild);
}
function takt(dt, t) {
  const steht = menueOffen; if (ansicht === 'spiel' && !steht) spielSchritt(dt); const d = steht ? 0 : dt, k = koerper;
  if (!steht) { const spielt = ansicht === 'spiel'; let z = { boden: k.boden, vx: spielt ? k.vx : 0, vy: k.vy, blick: k.blick, offen: k.offen, klein: k.klein, stauch: k.stauch }; if (ansicht === 'werk') z = { boden: haltung !== 'offen', vx: 0, vy: 0, blick: 1, offen: haltung === 'offen', klein: haltung === 'klein', stauch: 0, dreh: -.5 + drehung }; if (ansicht === 'wahl') z = { boden: true, vx: 0, vy: 0, blick: 1, dreh: -.5 + Math.sin(t / 1400) * .35 }; if (spielt && k.wind < -1) z.vx = k.vx * .4; vogel.bewege(d, z); vogel.wurzel.position.set(k.x, k.y + (ansicht === 'werk' ? .28 * sanft(vogel.offen) : 0), 0); welt.bild(d, k.x, k.y); kamera(dt); }
  if (wind) wind.gain.setTargetAtTime(steht || ansicht !== 'spiel' ? 0 : .012 + (welt.imAufwind(k.x, k.y + .3) ? .1 : 0) + klemme(-k.wind / 9) * .16 + (k.offen ? .03 : 0), ac.currentTime, .15);
}
addEventListener('resize', groesse); groesse();
if (NUR_BILD) { bau = { beine: 2, fluegel: 1, leib: 0, schwanz: 3, kopf: 0 }; vogel.falte(bau, true); for (const i of LAGEN) $(i).hidden = true; for (let i = 0; i < 200; i++) { vogel.bewege(1 / 60, { boden: true, vx: 0, vy: 0, blick: 1 }); welt.bild(1 / 60, 0, 0); kamera(1 / 60); } B.male(); document.title = 'fertig'; }
else { if (PARAM.has('test')) { start(true); window.pruef = { koerper, welt, vogel, STELLEN, get bau() { return bau; }, get ansicht() { return ansicht; }, get punkt() { return punkt; }, set punkt(v) { punkt = v; }, falten, nimm, setzPunkt, kam, vor(sek) { for (let i = 0; i < sek * 60; i++) takt(1 / 60, performance.now() + i * 16); } }; } else zeig('titel'); for (let i = 0; i < 90; i++) kamera(1 / 30); requestAnimationFrame(bild); }
