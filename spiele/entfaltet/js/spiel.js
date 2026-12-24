// Entfaltet: Ablauf, Kamera, Eingabe, Ton und Bildschirme.
// Adressen: ?bild (Kartenbild), ?test (gleich ins Spiel), ?stumm
import { Figur, zeichnung } from './figur.js';
import { Welt } from './welt.js';
import { Koerper } from './koerper.js';
import { TECHNIK, FOLGE, GESTALT, ENTDECKBAR, weiter, herkunft } from './falten.js';
import { STELLEN, RAST, ZIEL, HILFE } from './level.js';
import { Klang } from './klang.js';
import { buehne } from './buehne.js';
import { mische, klemme } from './papier.js';

const $ = i => document.getElementById(i), PARAM = new URLSearchParams(location.search), NUR_BILD = PARAM.has('bild'), STUMM = PARAM.has('stumm');
const merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, lies = (k, s) => { try { return JSON.parse(localStorage.getItem(k)) ?? s; } catch (e) { return s; } }, vergiss = k => { try { localStorage.removeItem(k); } catch (e) {} };
const B = buehne($('bild')), welt = new Welt(B.s), koerper = new Koerper(), figur = new Figur(); B.s.add(figur.wurzel);
let ansicht = 'titel', gelernt = 0, menueOffen = false, tot = 0, dauer = 0; const kam = { x: 0, y: 1, d: 8 };
const kann = () => FOLGE.slice(0, gelernt);

// ============================================================ Ton: siehe klang.js
let ac = null, klang = null, musik = lies('musik', true); const KNICKE = { klein: 3, frosch: 4, froschklein: 3, flieger: 3, pfeil: 2, reifen: 2, rakete: 3, kranich: 5, kranichklein: 3 };
function weckTon() { if (STUMM) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); klang = new Klang(ac, musik); } if (ac.state === 'suspended') ac.resume(); } catch (e) {} }
const TON = { sprung: k => k.knister(0, .12, 900, 2000, .6, .4), landung: k => k.knister(0, .09, 700, 400, .9, .8, true), falten: (k, g) => g === 'mensch' ? k.entfalten() : k.falten(KNICKE[g]), quatsch: k => k.quatsch(), eng: k => k.knister(0, .12, 500, 350, 1.1, .8, true), schuss: k => k.knister(0, .4, 2600, 900, .9, .9), steckt: k => { k.knister(0, .06, 900, 500, 2.2, 1, true); k.knister(.06, .35, 1500, 900, .5, .5); }, platsch: k => k.knister(0, .2, 1300, 500, 1.3, .8, true), zuendung: k => k.knister(0, .9, 700, 1700, 1.1, .95), bricht: k => k.knister(0, .16, 1200, 700, .4, .5), lernen: k => k.lernen() };
const spiele = (n, g) => { if (klang) TON[n]?.(klang, g); };
let schrittZeit = 0;

// ============================================================ Bildschirme
const LAGEN = ['titel', 'buch', 'menue', 'ende'];
function zeig(was) { ansicht = was; menueOffen = false; scharf(null); for (const i of LAGEN) $(i).hidden = i !== was; $('spiel').hidden = was !== 'spiel'; if (was === 'titel') { const s = lies('stand', null); $('tweiter').hidden = !s; $('tneu').textContent = s ? 'Neu beginnen' : 'Losfalten'; $('tneu').className = s ? '' : 'haupt'; koerper.setze(0, 0); if (figur.g !== 'mensch') figur.verwandle('mensch'); } fokus(); }
function start(neu) { if (neu) vergiss('stand'); const s = neu ? null : lies('stand', null); gelernt = klemme(s?.gelernt | 0, 0, 5); koerper.rast = klemme(s?.rast | 0, 0, RAST.length - 1); dauer = +s?.dauer || 0; hilfe = [0, -1]; sagZeit = 0; $('hinweis').className = ''; knopfreihe(); halt(); zeig('spiel'); }
const sichere = () => merke('stand', { gelernt, rast: koerper.rast, dauer: Math.round(dauer) });
// zurück zum letzten Halt
function halt() { koerper.setze(...RAST[koerper.rast]); if (figur.g !== 'mensch') figur.verwandle('mensch'); kam.x = koerper.x; kam.y = koerper.y + 1; tafel(); }
function sterben() { if (!tot) { tot = .5; $('blende').style.opacity = 1; } }
function oeffneMenue() { if (ansicht !== 'spiel') return; menueOpen(true); } function schliesse() { menueOpen(false); }
function menueOpen(j) { menueOffen = j; $('menue').hidden = !j; $('buch').hidden = true; scharf(null); fokus(); }
function ende() { vergiss('stand'); zeig('ende'); const g = lies('gestalten', []).length, q = lies('quatsch', 0), m = Math.floor(dauer / 60), s = Math.floor(dauer % 60); $('etext').textContent = `Du hast ${m ? `${m} ${m === 1 ? "Minute" : "Minuten"} und ` : ''}${s} Sekunden gebraucht. ${g} von ${ENTDECKBAR.length} Gestalten stehen auf deinem Faltblatt, ${q ? q + '-mal kam Quatsch heraus' : 'Quatsch kam nie heraus'}.`; }
// ---------- Faltblatt: alles Gelernte und Gefundene zum Nachsehen, auch mitten im Spiel
let blattWahl = '';
function blatt() { blattWahl = ''; if (ansicht === 'spiel') { menueOffen = true; $('menue').hidden = true; $('buch').hidden = false; $('bblatt').classList.remove('neu'); } else zeig('buch'); klang?.knister(0, .4, 900, 2400, 1, .5); blattTafel(); fokus(); }
const blattZu = () => { klang?.knister(0, .3, 2200, 800, .9, .5); if (ansicht === 'spiel') menueOpen(false); else zeig('titel'); };
function blattTafel() {
  const da = lies('gestalten', []), wissen = FOLGE.slice(0, Math.max(gelernt, lies('wissen', 0))), feld = (id, bild, name, ok) => { const b = document.createElement('button'), n = document.createElement('span'); b.dataset.g = id; if (ok) { b.innerHTML = bild; n.textContent = name; b.append(n); } else { b.className = 'leer'; b.textContent = '?'; b.setAttribute('aria-label', 'Noch nicht gefunden'); } if (id === blattWahl) b.classList.add('an'); b.onclick = () => { blattWahl = blattWahl === id ? '' : id; blattTafel(); [...$('buch').querySelectorAll('[data-g]')].find(q => q.dataset.g === id)?.focus({ preventScroll: true }); }; return b; };
  $('techniken').replaceChildren(...FOLGE.map(t => feld('t-' + t, symbol(t), TECHNIK[t].name, wissen.includes(t)))); $('seiten').replaceChildren(...ENTDECKBAR.map(g => feld(g, zeichnung(g), GESTALT[g].name, da.includes(g))));
  const w = blattWahl, t = w.startsWith('t-') ? w.slice(2) : '', q = lies('quatsch', 0); let k = `${da.length} von ${ENTDECKBAR.length} Gestalten`, x = q ? `${q}-mal Quatsch gefaltet.` : 'Tippe auf ein Feld, um nachzusehen.';
  if (t) { k = wissen.includes(t) ? TECHNIK[t].name : 'Noch leer'; x = wissen.includes(t) ? TECHNIK[t].text : 'Diese Technik lernst du noch.'; } else if (w) { const [v, h] = herkunft(w); k = da.includes(w) ? GESTALT[w].name : 'Noch leer'; x = da.includes(w) ? `${v === 'mensch' ? '' : `${GESTALT[v].name} + ${TECHNIK[h].name}. `}${GESTALT[w].tut}` : 'Diese Gestalt hast du noch nicht gefaltet.'; }
  $('btitel').textContent = k; $('btext').textContent = x;
}
let scharfer = null; function scharf(k) { if (scharfer) scharfer.textContent = scharfer.alt; scharfer = k; if (k) { k.alt = k.textContent; k.textContent = 'Wirklich? Noch mal drücken'; } } const zweimal = (k, f) => scharfer === k ? (scharf(null), f()) : scharf(k);
$('tweiter').onclick = () => start(false); $('tneu').onclick = () => lies('stand', null) ? zweimal($('tneu'), () => start(true)) : start(true); $('tbuch').onclick = $('mblatt').onclick = $('bblatt').onclick = blatt; $('bzu').onclick = blattZu; $('bmenue').onclick = oeffneMenue; $('mweiter').onclick = schliesse; $('mpunkt').onclick = () => { schliesse(); halt(); }; $('mneu').onclick = () => zweimal($('mneu'), () => start(true)); const musikText = () => $('mmusik').textContent = `Musik: ${musik ? 'an' : 'aus'}`; musikText(); $('mmusik').onclick = () => { musik = !musik; merke('musik', musik); klang?.schalte(musik); musikText(); }; $('mtitel').onclick = () => { sichere(); zeig('titel'); }; $('enochmal').onclick = () => start(true); $('ezu').onclick = () => zeig('titel');

// ============================================================ Falten
const ZEICHEN = { halbieren: '<path d="M5 6h20v18H5z"/><path d="M15 3v24" stroke-dasharray="3 3"/>', frosch: '<path d="M4 20l5-9 6-3 6 3 5 9-6-2h-10z"/><path d="M9 11l1-5 5 2M21 11l-1-5-5 2M4 20l3 5M26 20l-3 5"/>', flieger: '<path d="M3 14L27 5l-8 20-5-8z"/><path d="M27 5L14 17v8"/>', aufrollen: '<path d="M15 15a3 3 0 1 1 3 3 6 6 0 1 1 3-8 9.5 9.5 0 1 1-13-1"/>', sicke: '<path d="M3 21l8-3 4-10 4 10 8 3"/><path d="M15 8v17" stroke-dasharray="3 3"/>' }, symbol = t => `<svg class="sym" viewBox="0 0 30 30" aria-hidden="true">${ZEICHEN[t]}</svg>`, PADNAME = ['X', 'Y', 'R1', 'R2', 'L1'];
function knopfreihe(neu) { const k = $('falten'); k.textContent = ''; kann().forEach((t, i) => { const b = document.createElement('button'), m = document.createElement('kbd'), s = document.createElement('span'); b.innerHTML = symbol(t); m.textContent = padAn ? PADNAME[i] : i + 1; s.textContent = TECHNIK[t].name; b.append(s, m); b.tabIndex = -1; b.dataset.t = t; if (t === neu) b.classList.add('neu'); b.addEventListener('pointerdown', e => { e.preventDefault(); falte(t); }); b.addEventListener('contextmenu', e => e.preventDefault()); k.append(b); }); tafel(); }
function tafel() { const k = koerper; $('name').textContent = GESTALT[k.g].name; $('noch').hidden = !weiter(k.g, kann()).some(z => !lies('gestalten', []).includes(z)) || k.g === 'mensch'; for (const b of $('falten').children) b.classList.toggle('an', k.kette.includes(b.dataset.t)); $('bauf').style.visibility = k.kette.length ? '' : 'hidden'; }
function falte(t) { if (ansicht !== 'spiel' || menueOffen || tot || !kann().includes(t)) return; $('falten').querySelector('.neu')?.classList.remove('neu'); koerper.falte(t); }
const auf = () => koerper.entfalte();
function gefaltet() { const g = koerper.g; figur.verwandle(g); tafel(); if (ENTDECKBAR.includes(g)) { const da = lies('gestalten', []); if (!da.includes(g)) { da.push(g); merke('gestalten', da); tafel(); $('bblatt').classList.add('neu'); sag(`Neu auf deinem Faltblatt: ${GESTALT[g].name}`, 2.6); } } }

// ============================================================ Eingabe
let padAn = false, fokusAn = false, finger = { x: 0, sprung: false }, taste = {}, pad = {}, padAlt = {}, sprungNeu = false, hochAlt = false; const touch = j => { document.body.classList.toggle('ohnetouch', !j); document.body.classList.toggle('mittouch', j); }; touch(matchMedia('(pointer: coarse)').matches);
const padModus = j => { if (padAn === j) return; padAn = j; if (ansicht === 'spiel') knopfreihe(); };
addEventListener('pointerdown', e => { weckTon(); if (e.pointerType === 'touch') touch(true); if (e.isTrusted) { padModus(false); fokusAn = false; } }, true);
const halte = (id, an, aus) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('druck'); an(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { b.classList.remove('druck'); aus(); }); b.addEventListener('contextmenu', e => e.preventDefault()); };
halte('blinks', () => finger.x = -1, () => finger.x = 0); halte('brechts', () => finger.x = 1, () => finger.x = 0); halte('bsprung', () => { finger.sprung = true; sprungNeu = true; }, () => finger.sprung = false); halte('bauf', auf, () => {});
$('stick').addEventListener('pointermove', e => { if (finger.x) { const r = $('stick').getBoundingClientRect(); finger.x = e.clientX < r.left + r.width / 2 ? -1 : 1; } });
const lage = () => LAGEN.map($).filter(e => !e.hidden).pop(), knoepfe = () => [...(lage()?.querySelectorAll('button') || [])].filter(b => b.offsetParent);
function fokus() { if (!fokusAn) return; const k = knoepfe(); (k.find(b => b.classList.contains('haupt')) || k[0])?.focus(); if (!k.length) document.activeElement?.blur(); }
function richtung(dx, dy) { const k = knoepfe(), a = document.activeElement; if (!k.includes(a)) return fokus(); const m = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = m(a); let best = null, w = 1e9; for (const b of k) { if (b === a) continue; const [u, v] = m(b), vor = (u - x) * dx + (v - y) * dy, q = Math.abs((u - x) * dy) + Math.abs((v - y) * dx), z = vor + q * (dy ? .4 : 2); if (vor > 4 && z < w) { w = z; best = b; } } best?.focus(); }
function druck(t) {
  weckTon(); if (lage()) { const erst = document.activeElement === document.body; if (erst) fokus(); const R = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] }[t]; if (R) return erst ? 0 : richtung(...R); if (t === 'a') { const a = document.activeElement; return knoepfe().includes(a) ? a.click() : fokus(); } if (t === 'b' || t === 'start') { if (!$('buch').hidden) return blattZu(); if (menueOffen) return schliesse(); } return; }
  if (t === 'start') return oeffneMenue(); if (t === 'blatt') return blatt(); if (t === 'b') return koerper.kette.length ? auf() : koerper.quatsch > 0 ? 0 : oeffneMenue(); if (t === 'runter' && !padAn) return auf(); if (t === 'a') sprungNeu = true; if (t[0] === 'f') falte(FOLGE[t[1]]);
}
const TASTEN = { ArrowLeft: 'links', KeyA: 'links', ArrowRight: 'rechts', KeyD: 'rechts', ArrowUp: 'hoch', KeyW: 'hoch', ArrowDown: 'runter', KeyS: 'runter', Space: 'a', Enter: 'a', KeyX: 'b', KeyF: 'blatt', Escape: 'start', Digit1: 'f0', Digit2: 'f1', Digit3: 'f2', Digit4: 'f3', Digit5: 'f4', Numpad1: 'f0', Numpad2: 'f1', Numpad3: 'f2', Numpad4: 'f3', Numpad5: 'f4' };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || (e.shiftKey && e.code === 'Escape')) return; const t = TASTEN[e.code]; if (!t) return; e.preventDefault(); if (e.repeat) return; padModus(false); fokusAn = true; touch(false); taste[t] = true; druck(t); }); addEventListener('keyup', e => { const t = TASTEN[e.code]; if (t) taste[t] = false; }); addEventListener('blur', () => { taste = {}; finger = { x: 0, sprung: false }; });
function liesPad() { const j = {}; for (const p of navigator.getGamepads?.() || []) { if (!p || p.buttons[8]?.pressed) continue; const b = i => p.buttons[i]?.pressed, [x = 0, y = 0] = p.axes; [['a', 0], ['b', 1], ['f0', 2], ['f1', 3], ['f2', 5], ['f3', 7], ['f4', 4], ['blatt', 6], ['start', 9]].forEach(([n, i]) => { if (b(i)) j[n] = true; }); if (b(14) || x < -.4) j.links = true; if (b(15) || x > .4) j.rechts = true; if (b(12) || y < -.6) j.hoch = true; if (b(13) || y > .6) j.runter = true; } padAlt = pad; pad = j; for (const t in j) if (!padAlt[t]) { padModus(true); fokusAn = true; touch(false); druck(t); } }
const gedrueckt = t => taste[t] || pad[t];

// ============================================================ Hinweise. Hilfe kommt erst, wenn jemand hängt
let sagZeit = 0, hilfe = [0, -1];
function sag(t, sek) { $('hinweis').textContent = t; $('hinweis').className = 'da'; sagZeit = sek; }
function hinweise(dt) { if (sagZeit > 0) { if ((sagZeit -= dt) <= 0) $('hinweis').className = ''; } const k = koerper, x = k.x, i = HILFE.findIndex(h => x >= h[0] && x < h[1]); if (gelernt === 0 && x < 1 && sagZeit <= 0) return sag('Laufe nach rechts und spring über das Hindernis.', .3); if (i < 0) return; if (i !== hilfe[1]) hilfe = [0, i]; hilfe[0] += dt; if (hilfe[0] > 16 && sagZeit <= 0) { sag(HILFE[i][2], 5); hilfe[0] = 6; } }

// ============================================================ Spielschritt
let rest = 0;
function spielSchritt(dt) {
  if (tot) { tot -= dt; if (tot <= .25 && tot + dt > .25) halt(); if (tot <= 0) { tot = 0; $('blende').style.opacity = 0; } sprungNeu = false; return; }
  const k = koerper, hoch = !!gedrueckt('hoch'), e = { x: (gedrueckt('rechts') ? 1 : 0) - (gedrueckt('links') ? 1 : 0) || finger.x, sprung: !!(gedrueckt('a') || hoch || finger.sprung), sprungNeu: sprungNeu || (hoch && !hochAlt) }; hochAlt = hoch; sprungNeu = false; dauer += dt; const r0 = k.rast;
  rest = Math.min(rest + dt, .1); melde(); while (rest >= 1 / 120) { rest -= 1 / 120; k.schritt(1 / 120, e); e.sprungNeu = false; melde(); if (tot) return; }
  if (k.rast !== r0) sichere(); if (gelernt < 5 && k.x > STELLEN[gelernt].x - .5) { const t = FOLGE[gelernt++]; spiele('lernen'); knopfreihe(t); sichere(); merke('wissen', Math.max(gelernt, lies('wissen', 0))); $('bblatt').classList.add('neu'); sag(`${TECHNIK[t].name}: ${TECHNIK[t].text}`, 6); }
  if (k.x > ZIEL - .4 && k.y > 16.5 && k.boden) return ende(); hinweise(dt); if (k.boden && Math.abs(k.vx) > 1 && (schrittZeit -= dt) < 0) { klang?.knister(0, .06, k.g === 'reifen' ? 600 : 1100, 800, 2.4, .5, true); schrittZeit = k.g === 'reifen' ? .13 : .24; }
}
function melde() { const l = koerper.ereignis; if (!l.length) return; koerper.ereignis = []; for (const m of l) { spiele(m, koerper.g); if (m === 'falten' || m === 'quatsch') gefaltet(); if (m === 'quatsch') merke('quatsch', lies('quatsch', 0) + 1); if (m === 'eng') sag('Dafür ist hier kein Platz.', 1.6); if (m === 'steckt') { figur.p.fest = 1; sag('Steckt fest. Spring ab.', 2.5); } if (m === 'sturz') sterben(); } }

// ============================================================ Kamera und Bild. Ruckelt es, sinkt die Auflösung in kleinen Schritten
let guete = 1, zaehler = 0, summe = 0;
function messe(ms) { if (ms > 300) return; summe += ms; if (++zaehler < 45) return; if (summe / zaehler > 26 && guete > .5) { guete *= .82; groesse(); } zaehler = summe = 0; }
function groesse() { const w = innerWidth, h = innerHeight; B.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * guete); B.r.setSize(w, h, false); B.k.aspect = w / h; B.k.updateProjectionMatrix(); }
function kamera(dt) {
  const k = koerper, hochkant = B.k.aspect < 1, T = Math.tan(B.k.fov * Math.PI / 360) * 2, nah = ansicht === 'titel' || ansicht === 'buch', quer = nah && innerHeight < 460, breit = nah ? 3.4 : hochkant ? 7.6 : 11.8, hoch = nah ? 3.6 : 6.6, d = Math.max(hoch / T, breit / (T * B.k.aspect)), f = 1 - Math.exp(-dt * 3.4);
  const zx = nah ? k.x + (quer && ansicht === 'titel' ? -.5 : 0) : k.x + k.blick * (hochkant ? 1.2 : 1.9) + klemme(k.vx * .12, -1.4, 1.4), zy = nah ? k.y + (hochkant ? -.1 : -.12) : k.y + (hochkant ? .2 : .7);
  kam.x = mische(kam.x, zx, f); kam.y = mische(kam.y, zy, f * (k.vy < -6 || Math.abs(zy - kam.y) > 2 ? 1.4 : .7)); kam.d = mische(kam.d, d, f * .8); B.k.position.set(kam.x, kam.y + kam.d * .1, kam.d); B.k.lookAt(kam.x, kam.y, 0); B.k.updateMatrixWorld();
  B.s.fog.near = kam.d + 2; B.s.fog.far = kam.d + 25; const r = nah ? 3 : Math.max(6, breit * .62), c = B.l.shadow.camera; if (Math.abs(c.right - r) > .05) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); } const raster = r * 2 / 2048 * 8, sx = Math.round(kam.x / raster) * raster, sy = Math.round(kam.y / raster) * raster; B.l.target.position.set(sx, sy, 0); B.l.position.set(sx + 5, sy + 11, 12);
}
B.boden.visible = false; B.k.far = 140; B.l.shadow.camera.far = 42; B.l.shadow.camera.near = .1;
let zuletzt = 0; function bild(t) { const ms = t - zuletzt || 0; zuletzt = t; messe(ms); liesPad(); if (musik && ac?.state === 'running') klang.plane(ac.currentTime + .6); takt(Math.min(.05, ms / 1000)); B.male(); requestAnimationFrame(bild); }
function takt(dt) { if (menueOffen) return; const k = koerper; if (ansicht === 'spiel') spielSchritt(dt); figur.bewege(dt, k); figur.wurzel.position.set(k.x, k.y, 0); welt.bild(dt, k, gelernt, ansicht === 'ende'); kamera(dt); }
addEventListener('resize', groesse); groesse();
if (NUR_BILD) { for (const i of LAGEN) $(i).hidden = true; ansicht = 'spiel'; gelernt = 5; koerper.setze(6.4, 1.5); koerper.boden = false; koerper.g = 'kranich'; figur.verwandle('kranich'); for (let i = 0; i < 200; i++) { figur.bewege(1 / 60, koerper); welt.bild(1 / 60, koerper, 5); } figur.wurzel.position.set(6.4, 1.5, 0); kam.d = 4.2 / (Math.tan(B.k.fov * Math.PI / 360) * 2); kam.x = 6.4; kam.y = 2.1; B.k.position.set(6.4, 2.6, kam.d); B.k.lookAt(6.4, 2.1, 0); B.s.fog.near = kam.d + 2; B.s.fog.far = kam.d + 25; B.l.target.position.set(6.4, 2, 0); B.l.position.set(11.4, 13, 12); const c = B.l.shadow.camera; c.left = c.bottom = -4; c.right = c.top = 4; c.updateProjectionMatrix(); B.male(); document.title = 'fertig'; }
else { if (PARAM.has('test')) { start(true); window.pruef = { koerper, welt, figur, kam, B, falte, halt, knopfreihe, STELLEN, RAST, get ansicht() { return ansicht; }, get gelernt() { return gelernt; }, set gelernt(v) { gelernt = v; knopfreihe(); }, vor(s) { for (let i = 0; i < s * 60; i++) takt(1 / 60); } }; } else zeig('titel'); for (let i = 0; i < 90; i++) kamera(1 / 30); requestAnimationFrame(bild); }
