// Eingabe, Menüs und die Bildschleife. Wer in der Runde was ist, regelt netz.js.
const $ = (id) => document.getElementById(id), frage = new URLSearchParams(location.search);
const touch = matchMedia('(pointer: coarse)').matches, handy = touch && Math.min(innerWidth, innerHeight) < 600;
const { binSchirm, binRechner } = Netz, Bild = window.Bild;

let welt = neueWelt(), zustand = 'titel'; // titel | spiel | menue | wahl | ende
const eigen = neuerSender(runde.ich, 'Du', PLATZ_FARBEN[0]); eigen.eigen = true; eigen.maus = true;
welt.sender.set(runde.ich, eigen); kameraSchritt(welt, 0, {}, true);
let buch = null, buchAusSpiel = false; // aufgeschlagene Seite im Messbuch
function setze(z) { zustand = z; if (z === 'titel') buch = null; if (z !== 'spiel') { losMaus(); taste.clear(); eigen.an = false; } Netz.sageRolle(); tafelNeu(); }

// ---------- Spielstand ----------
const merke = (s) => { try { s ? localStorage.setItem('hg3d', s) : localStorage.removeItem('hg3d'); } catch { /* egal */ } }, stand = () => { try { return JSON.parse(localStorage.getItem('hg3d')); } catch { return null; } };
let merkUhr = 0; function speichere() { if (binRechner() && welt.stufe > 0 && !welt.fertig && !(welt.sturz > 0)) merke(JSON.stringify(packe(welt))); }
function lade(d) { neu(); uebernimm(d); const o = BAKEN[welt.bake], m = welt.mulm; if (welt.boss) { welt.boss = null; welt.stufe = 2; welt.roehren = welt.roehren.map(() => 1); } Object.assign(m, { x: o.x, y: o.y + .1, z: o.z, vx: 0, vy: 0, vz: 0, hp: m.max }); welt.gegner = []; welt.kugeln = []; welt.ringe = []; welt.lager.forEach((l) => (l.wach = false)); kameraSchritt(welt, 0, {}, true); }
function uebernimm(d) { entpacke(welt, d); welt.zeit = d.t; const m = welt.mulm, k = welt.kam; m.dashUhr = 0; m.luft = 0; m.zuletztBoden = m.wunsch = -9; k.fy = k.d = undefined; eigen.f = klemm(eigen.f, F_MIN, F_MAX); }

// ---------- Runde ----------
let meldungUhr = 0, funkUhr = 0;
function melde(text, dauer = 3.5) { $('meldung').textContent = text; meldungUhr = text ? dauer : 0; }
function funk(text) { $('funk').textContent = 'Mulm: ' + text; funkUhr = 3 + text.length * .055; }
const haken = {
  dabei: () => zustand !== 'titel', spielt: () => ['spiel', 'wahl'].includes(zustand), stand: () => packe(welt), uebernimm,
  beiRechner(platz, vorher) {
    taste.clear(); meldungUhr = 0; if (platz !== null && zustand === 'spiel' && mehrere() && vorher !== undefined && binSchirm() && Netz.schirme().length > 1) melde(platz === runde.ich ? 'Du steuerst jetzt Mulm.' : nameVon(platz) + ' steuert jetzt Mulm.');
    if (platz === runde.ich) { eigen.zx = eigen.zy = .5; } else losMaus(); if (zustand === 'wahl') zustand = 'spiel'; farben(); tafelNeu();
  },
  beiRollen() {
    Bild.format(binSchirm() && Netz.schirme().length > 1 ? 16 / 9 : 0); farben(); const vorher = zustand; if (binSchirm() !== warSchirm) { warSchirm = binSchirm(); Sender.los(); zustand = 'titel'; }
    if (!binSchirm() && zustand === 'spiel' && Netz.zu === null && Netz.schirme().length > 1) zustand = 'titel'; if (zustand !== vorher) Netz.sageRolle(); tafelNeu();
  },
  beiSpielern(l) { for (const p of [...welt.sender.keys()]) if (p !== runde.ich && !l.includes(p)) welt.sender.delete(p); },
  beiZustand: () => tafelNeu(), ereignisse(l) { setTimeout(() => l.forEach(erlebe), 90); },
  beiDaten(d, von) {
    if (d.k === 's' && binSchirm()) { let s = welt.sender.get(von); if (!s) { s = neuerSender(von, nameVon(von), '#fff'); welt.sender.set(von, s); farben(); } s.zx = d.a[0]; s.zy = d.a[1]; s.breite = d.w; s.hand = d.f; s.s = d.s; s.an = !!d.an; s.maus = !!d.m; s.zuletzt = performance.now(); }
    else if (d.k === 'r') { if (von === Netz.rechner || Netz.rechner === null) Sender.setzeRueck(d); } else if (d.k === 'weg') welt.sender.delete(von);
    else if (d.k === 'nochmal' && binRechner()) { neu(); if (zustand !== 'spiel') los(); melde(nameVon(von) + ' beginnt von vorn.'); }
  },
};
let warSchirm = true;
function farben() { for (const s of welt.sender.values()) { if (s.bot) continue; s.eigen = mehrere() ? s.id === Netz.rechner : s.id === runde.ich; s.farbe = Netz.farbeVon(s.id); s.name = s.id === runde.ich ? 'Du' : nameVon(s.id); } }

// ---------- Eingabe am Bildschirm ----------
// Wer Mulm steuert, dreht mit der Maus die Kamera und zielt mit der Bildmitte. Alle anderen Mäuse zielen frei.
let uhr = 0, geraet = touch ? 'touch' : 'tasten', padZielt = false; const taste = new Set(), ein = { x: 0, y: 0, sprung: false, halten: false, dash: false, bass: false, dyaw: 0, dpitch: 0, zielen: false, hilfe: 7, auto: false }; let padAlt = {}, maus = false, rechts = false, knopfStimmt = 0, stimmDauer = 0, fest = false, konnte = false, rand = false; // rand: Die Maus lässt sich nicht fangen, der Bildrand dreht die Kamera
// Trackpad: Zielen und Schießen gehen fast von selbst, man schaut nur grob hin. Maus: weniger Hilfe, selbst drücken.
let trackpad = touch || /Mac/.test(navigator.platform || ''); try { const t = localStorage.getItem('trackpad'); if (t && !touch) trackpad = t === '1'; } catch { /* egal */ }
function trackpadUm() { trackpad = !trackpad; try { localStorage.setItem('trackpad', trackpad ? '1' : '0'); } catch { /* egal */ } tafelNeu(); }
const LINKS = ['ArrowLeft', 'KeyA'], RECHTS = ['ArrowRight', 'KeyD'], VOR = ['ArrowUp', 'KeyW'], RUECK = ['ArrowDown', 'KeyS'], flaeche = $('hud');
const losMaus = () => { maus = rechts = false; if (document.pointerLockElement) document.exitPointerLock(); };
const greif = () => { if (touch || !binRechner() || document.pointerLockElement) return; try { const p = flaeche.requestPointerLock(); p && p.catch && p.catch(keinFang); } catch { keinFang(); } };
const keinFang = () => { if (!konnte) rand = true; }; // Nach Esc sperrt der Browser kurz: Dann fängt der nächste Klick die Maus
document.addEventListener('pointerlockchange', () => { const war = fest; fest = document.pointerLockElement === flaeche; if (fest) { rand = false; konnte = true; eigen.zx = eigen.zy = .5; } else if (war && zustand === 'spiel' && binRechner()) menueUm(); });
document.addEventListener('pointerlockerror', () => keinFang());
function ton(f) { eigen.hand = klemm(f, F_MIN, F_MAX); eigen.zeigen = uhr; }
addEventListener('keydown', (e) => {
  if (zustand === 'wahl') { const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0) waehle(i); return; }
  if (e.code === 'KeyB' && !e.repeat && binSchirm()) return buch === null ? buchAuf() : buchZu();
  if (buch !== null && LINKS.includes(e.code)) return blaettere(buch - 1); if (buch !== null && RECHTS.includes(e.code)) return blaettere(buch + 1);
  if (e.code === 'KeyM' && !e.repeat && binSchirm()) return geraeteUm(); if (e.code === 'Escape') { menueUm(); e.preventDefault(); return; } if (zustand !== 'spiel') return;
  if ([...LINKS, ...RECHTS, ...VOR, ...RUECK, 'Space', 'Tab', 'Enter'].includes(e.code)) e.preventDefault(); if (e.repeat) return; geraet = 'tasten';
  if (e.code === 'KeyT') return Netz.will(); if (e.code === 'Space') ein.sprung = true; if (e.code.startsWith('Shift')) ein.dash = true; if (e.code === 'KeyR') ein.bass = true; taste.add(e.code);
});
for (const n of ['gamepadconnected', 'gamepaddisconnected']) addEventListener(n, () => { if (n === 'gamepaddisconnected') geraet = 'tasten'; tafelNeu(); });
addEventListener('keyup', (e) => taste.delete(e.code)); addEventListener('blur', () => { taste.clear(); maus = rechts = false; Sender.los(); });
const zieleHin = (e) => { const q = Bild.feld; eigen.zx = klemm((e.clientX - q.x) / q.w, 0, 1); eigen.zy = klemm((e.clientY - q.y) / q.h, 0, 1); eigen.zeigen = uhr; };
let blick = null; // Finger, der die Kamera dreht
flaeche.addEventListener('pointerdown', (e) => {
  if (zustand !== 'spiel') return; Ton.start(); try { flaeche.setPointerCapture(e.pointerId); } catch { /* egal */ } if (!binSchirm()) return Sender.runter(e); geraet = e.pointerType === 'mouse' ? 'tasten' : 'touch';
  if (e.pointerType !== 'mouse') { if (binRechner()) blick = { id: e.pointerId, x: e.clientX, y: e.clientY }; else { zieleHin(e); maus = e.pointerId; } return; }
  if (e.button === 2) { rechts = true; return; } if (binRechner() && !fest && !rand) { greif(); return; } if (!fest) zieleHin(e); maus = e.pointerId;
});
addEventListener('mousedown', (e) => { if (zustand !== 'spiel' || !fest) return; if (e.button === 2) rechts = true; else if (e.button === 0) maus = 1; }); // zweite Taste, während die erste liegt
addEventListener('mouseup', (e) => { if (e.button === 2) rechts = false; else if (e.button === 0 && fest) maus = false; });
flaeche.addEventListener('pointermove', (e) => {
  if (zustand !== 'spiel') return; if (!binSchirm()) return Sender.bewegt(e); if (fest) { ein.dyaw += e.movementX * .0024; ein.dpitch += e.movementY * .002; return; }
  if (blick && e.pointerId === blick.id) { ein.dyaw += (e.clientX - blick.x) * .0065; ein.dpitch += (e.clientY - blick.y) * .005; blick.x = e.clientX; blick.y = e.clientY; return; } if (e.pointerType === 'mouse' || maus === e.pointerId) if (rand || !binRechner()) zieleHin(e);
});
for (const a of ['pointerup', 'pointercancel']) flaeche.addEventListener(a, (e) => { Sender.hoch(e); if (blick && e.pointerId === blick.id) blick = null; if (maus === e.pointerId && e.button !== 2) maus = false; });
flaeche.addEventListener('contextmenu', (e) => e.preventDefault());
flaeche.addEventListener('wheel', (e) => { e.preventDefault(); if (zustand !== 'spiel' || !binSchirm()) return; const d = -(e.deltaY || e.deltaX) * (e.deltaMode ? 30 : 1); ton(eigen.hand + klemm(d, -160, 160) * (.012 + Math.min(.16, Math.abs(d) * .0013))); }, { passive: false });
// Touch: Stick links, Knöpfe rechts, Wischen dreht die Kamera
let stick = { x: 0, y: 0 }, tSende = false, tSprung = false;
const zug = (el, an, zieh, los) => { let id = null, l = null; el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); id = e.pointerId; l = [e.clientX, e.clientY]; an(e); }); el.addEventListener('pointermove', (e) => { if (e.pointerId === id && zieh) { zieh(e, e.clientX - l[0], e.clientY - l[1]); l = [e.clientX, e.clientY]; } }); for (const a of ['pointerup', 'pointercancel']) el.addEventListener(a, (e) => { if (e.pointerId === id) { id = null; los && los(); } }); };
{ const s = $('stick'), k = s.firstElementChild, setz = (e) => { const q = s.getBoundingClientRect(); let a = (e.clientX - q.left - 62) / 46, b = (e.clientY - q.top - 62) / 46; const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; } stick = { x: a, y: -b }; k.style.transform = `translate(${a * 40}px,${b * 40}px)`; }; zug(s, setz, setz, () => { stick = { x: 0, y: 0 }; k.style.transform = ''; }); }
const dreh = (e, a, b) => { ein.dyaw += a * .0065; ein.dpitch += b * .005; };
zug($('ts'), () => { tSende = true; }, dreh, () => (tSende = false)); for (const [k, s] of [['tief', -1], ['hoch', 1]]) zug($(k), () => { knopfStimmt = s; }, null, () => (knopfStimmt = 0)); zug($('th'), () => { ein.sprung = tSprung = true; }, null, () => (tSprung = false)); zug($('td'), () => (ein.dash = true)); zug($('tb'), () => (ein.bass = true));

function lies(dt) {
  const hat = (l) => l.some((t) => taste.has(t)); let x = taste.has('KeyD') - taste.has('KeyA'), y = taste.has('KeyW') - taste.has('KeyS'), halten = taste.has('Space') || tSprung, sende = maus !== false || tSende || hat(['KeyF', 'Enter']), zielen = rechts || taste.has('KeyC'), stimmen = taste.has('KeyE') - taste.has('KeyQ') + knopfStimmt; if (zustand === 'spiel') { ein.dyaw += (taste.has('ArrowRight') - taste.has('ArrowLeft')) * dt * 2.3; ein.dpitch += (taste.has('ArrowDown') - taste.has('ArrowUp')) * dt * 1.2; } // Pfeile schauen um if (stick.x || stick.y) { x = stick.x; y = stick.y; }
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find((q) => q && q.connected);
  if (p) { // Controller: linker Stick laufen, rechter Stick umschauen, RT senden, LT zielen, LB/RB Ton tiefer/höher, X Bass, B Sprint
    const kn = (i) => !!(p.buttons[i] && p.buttons[i].pressed), neuK = (i) => kn(i) && !padAlt[i]; if (Math.hypot(p.axes[0], p.axes[1]) > .2) { x = p.axes[0]; y = -p.axes[1]; } if (p.buttons.some((b) => b.pressed) || p.axes.slice(0, 4).some((a) => Math.abs(a) > .4)) geraet = 'pad'; if (neuK(9)) menueUm();
    if (zustand === 'spiel') {
      if (neuK(0)) ein.sprung = true; if (neuK(1)) ein.dash = true; if (neuK(2)) ein.bass = true; if (neuK(8)) Netz.will(); halten = halten || kn(0); if (kn(7)) sende = true; if (kn(6)) zielen = true; stimmen += (kn(5) || kn(15)) - (kn(4) || kn(14));
      const a = p.axes[2] || 0, b = p.axes[3] || 0; if (Math.hypot(a, b) > .15) { if (binRechner()) { const v = zielen ? .5 : 1; ein.dyaw += a * Math.abs(a) * dt * 3.6 * v; ein.dpitch += b * Math.abs(b) * dt * 2.2 * v; } else { eigen.zx = klemm(eigen.zx + a * dt * .7, 0, 1); eigen.zy = klemm(eigen.zy + b * dt * .9, 0, 1); eigen.zeigen = uhr; } }
    } else { const l = [...$('tafel').querySelectorAll('button')], i = Math.max(0, l.indexOf(document.activeElement)); if (neuK(12) || neuK(14)) l[(i + l.length - 1) % l.length]?.focus(); if (neuK(13) || neuK(15)) l[(i + 1) % l.length]?.focus(); if (neuK(0)) (l.includes(document.activeElement) ? document.activeElement : l[0])?.click(); else if (neuK(1) && (buch !== null || zustand === 'menue')) menueUm(); }
    padAlt = {}; p.buttons.forEach((b, i) => (padAlt[i] = b.pressed));
  }
  stimmDauer = stimmen ? stimmDauer + dt : 0; if (stimmen) ton(eigen.hand + stimmen * dt * (2 + Math.min(190, Math.max(0, stimmDauer - .3) ** 2 * 120))); if (eigen.zeigen && uhr - eigen.zeigen > 2.5) eigen.zeigen = 0;
  if (rand && binRechner() && zustand === 'spiel') { const u = (v) => (v < .22 ? v / .22 - 1 : v > .78 ? (v - .78) / .22 : 0); ein.dyaw += u(eigen.zx) * dt * 2.6; ein.dpitch += u(eigen.zy) * dt * 1.4; }
  if (binSchirm() && !binRechner() && zustand === 'spiel') { if ((x || y || ein.sprung) && Netz.rechner !== null && !meldungUhr) melde(nameVon(Netz.rechner) + ' steuert Mulm. Mit T übernimmst du.'); x = y = 0; ein.sprung = ein.dash = ein.bass = halten = false; ein.dyaw = ein.dpitch = 0; }
  ein.x = x; ein.y = y; ein.halten = halten; ein.a = Bild.feld.w / Bild.feld.h; ein.zielen = zielen && binRechner(); ein.auto = trackpad && geraet !== 'pad'; ein.hilfe = geraet === 'pad' || trackpad ? 7 : 2.5; eigen.breite = ein.zielen ? 9 : 18;
  if (ein.auto && binRechner() && welt.kam.trifft) sende = true; eigen.an = sende && zustand === 'spiel' && binSchirm();
}

// ---------- Menüs ----------
const HILFE_TASTEN = () => `<dl><dt>W A S D</dt><dd>laufen</dd><dt>${trackpad ? 'Trackpad' : 'Maus'}</dt><dd>umschauen${trackpad ? ', Mulm zielt und schießt auf Störer von selbst' : ''}</dd><dt>${trackpad ? 'Klick oder F' : 'linke Taste'}</dt><dd>senden</dd><dt>Leertaste, Shift</dt><dd>springen, Sprint</dd><dt>R</dt><dd>Bass-Schlag</dd><dt>Q E</dt><dd>an Rätseln: Ton tiefer, höher</dd></dl>`;
const HILFE_PAD = '<dl><dt>linker Stick</dt><dd>laufen</dd><dt>rechter Stick</dt><dd>umschauen</dd><dt>RT, LT</dt><dd>senden, zielen</dd><dt>A, B, X</dt><dd>springen, Sprint, Bass-Schlag</dd><dt>LB RB</dt><dd>an Rätseln: Ton tiefer, höher</dd></dl>';
const HILFE_MEHR = '<p class="blatt">Auch da: rechte Taste oder C zielt genauer, Pfeiltasten schauen um, B Messbuch, M Messgeräte.</p>';
const HILFE_TOUCH = '<dl><dt>Stick</dt><dd>laufen</dd><dt>wischen</dt><dd>umschauen, Mulm schießt auf Störer von selbst</dd><dt>Senden</dt><dd>für Rätsel, ◀ ▶ stimmen den Ton</dd><dt>▲ » ◎</dt><dd>springen, Sprint, Bass</dd></dl>';
const HILFE_SENDER = '<p>Dein Handy ist eine Drohne aus Mulms Rucksack. Halte es wie eine Taschenlampe, Oberkante zum Bildschirm.</p><dl><dt>zielen</dt><dd>dein Fadenkreuz bewegt sich mit</dd><dt>Daumen auflegen</dt><dd>senden. Zu zweit auf ein Ziel wirkt es fast vierfach</dd><dt>auf Schrott zeigen</dt><dd>deine Drohne holt ihn</dd><dt>an Rätseln</dt><dd>Daumen seitlich ziehen stimmt den Ton</dd></dl>';
function knoepfe(liste) { for (const [t, f, art] of liste) { const b = document.createElement('button'); b.textContent = t; if (art) b.className = art; b.onclick = f; $('tafel').append(b); } $('tafel').querySelector('button')?.focus({ preventScroll: true }); }
const sauber = (n) => n.replace(/[<>&]/g, ''); let tafelStand = '';
function tafelNeu() {
  const an = zustand !== 'spiel', schirm = binSchirm(), lenkt = binRechner(), l = Netz.schirme();
  $('deck').hidden = !an; $('menueKnopf').hidden = an; $('tasten').hidden = an || !schirm || !touch || !lenkt; $('stab').hidden = an || !schirm || lenkt; if (touch) $('stab').textContent = 'Mulm steuern'; $('funk').style.bottom = touch && schirm ? 'auto' : ''; $('funk').style.top = touch && schirm ? '84px' : ''; if (!an) { tafelStand = ''; return; }
  const pad = [...(navigator.getGamepads ? navigator.getGamepads() : [])].some((q) => q && q.connected), hilfe = schirm ? (pad ? HILFE_PAD : touch ? HILFE_TOUCH : HILFE_TASTEN()) : HILFE_SENDER; let html = '', kn = [];
  if (buch !== null && schirm) { html = Messbuch.html(buch); kn = [['Weiter', () => blaettere(buch + 1)], ['Zurück', () => blaettere(buch - 1), 'leise'], ['Schließen', buchZu, 'leise']]; }
  else if (zustand === 'wahl') { const st = JSON.stringify(welt.wahl); if (tafelStand === st) return; tafelStand = st; $('tafel').innerHTML = '<h2>Mulm bastelt</h2><p>Such dir einen Baustein aus.</p><div class="wahl"></div>'; welt.wahl.forEach((b, i) => { const k = document.createElement('button'), n = stufeVon(welt, b); k.innerHTML = `<b>${BAUSTEINE[b][0]}${n ? ' ' + (n + 1) : ''}</b>${BAUSTEINE[b][1]}`; k.onclick = () => waehle(i); $('tafel').lastElementChild.append(k); }); $('tafel').querySelector('button')?.focus({ preventScroll: true }); return; }
  else if (zustand === 'titel' && schirm) {
    const leute = l.map((p) => (p === runde.ich ? 'du' : sauber(nameVon(p))) + (Netz.handysVon(p).length ? ' mit Handy' : '')), lose = runde.spieler.filter((p) => p !== runde.ich && !l.includes(p) && !l.some((s) => Netz.handysVon(s).includes(p))).map((p) => sauber(nameVon(p))), laeuft = mehrere() && !lenkt && Netz.rechner !== null && ['spiel', 'menue', 'wahl'].includes(Netz.rechnerZustand), alt = !laeuft && lenkt && stand();
    html = `<h1>Höhere Gewalt</h1><p>Mulm sitzt im Funkloch. Vier Röhren fehlen dem Sendemast, und überall rauschen Störer.</p>${hilfe}<p id="leute">${!mehrere() ? 'Allein. Über MULTIPLAYER kommen Handys als Drohnen und Freunde mit ihrem eigenen Laptop dazu.' : 'Dabei: ' + leute.join(', ') + (lose.length ? '. Als Drohne: ' + lose.join(', ') : '')}${laeuft ? '<br>' + sauber(nameVon(Netz.rechner)) + ' ist schon unterwegs und steuert Mulm.' : ''}</p>`;
    kn = laeuft ? [['Mitspielen', beginne]] : alt ? [['Weiterspielen', () => { lade(alt); beginne(); }], ['Neu beginnen', () => sicher('Den alten Spielstand löschen?', () => { merke(null); neu(); beginne(); }), 'leise']] : [['Los geht’s', beginne]]; if (Messbuch.voll) kn.push(['Messbuch', () => buchAuf(), 'leise']); if (!touch && !pad) kn.push(['Gesteuert wird mit: ' + (trackpad ? 'Trackpad' : 'Maus'), trackpadUm, 'leise']);
  } else if (zustand === 'titel') {
    const mehr = l.length > 1; if (mehr) l.sort((a, b) => (nameVon(b) === nameVon(runde.ich)) - (nameVon(a) === nameVon(runde.ich)));
    html = `<h1>Du bist eine Drohne</h1>${HILFE_SENDER}<p>${!l.length ? 'Suche den Bildschirm …' : mehr ? 'Ziel auf die Mitte deines Bildschirms und tippe dann, welcher deiner ist:' : 'Ziel jetzt auf die Mitte des Bildschirms und tippe:'}</p>`; kn = [...l.map((p) => [mehr ? 'Bildschirm von ' + nameVon(p) : 'Drohne starten', () => { Netz.werde('sender', p); los(); }]), ['Lieber Bildschirm sein', () => Netz.werde('schirm'), 'leise']];
  } else if (zustand === 'menue') {
    const andere = mehrere() && l.length > 1; html = '<h2>Pause</h2>' + hilfe + (schirm && !touch && !pad ? HILFE_MEHR : '') + (schirm && andere ? `<p>${lenkt ? 'Du steuerst Mulm. Solange du hier bist, steht die Welt für alle still.' : sauber(nameVon(Netz.rechner ?? 0)) + ' steuert Mulm, die Welt läuft weiter.'}</p>` : ''); kn = [['Weiterspielen', menueUm]];
    if (schirm) { kn.push([`Messbuch (${Messbuch.voll} von ${Messbuch.seiten})`, () => buchAuf(), 'leise'], ['Messgeräte: ' + (geraete ? 'an' : 'aus'), geraeteUm, 'leise'], ['Trommeln: ' + (trommeln ? 'an' : 'aus'), () => { trommeln = !trommeln; tafelNeu(); }, 'leise']); if (schirm && !touch) kn.push(['Gesteuert wird mit: ' + (trackpad ? 'Trackpad' : 'Maus'), trackpadUm, 'leise']); if (!lenkt) kn.push(['Mulm steuern', () => { menueUm(); Netz.will(); }, 'leise']); else kn.push(['Zur letzten Bake', () => { menueUm(); const o = BAKEN[welt.bake]; Object.assign(welt.mulm, { x: o.x, y: o.y + .1, z: o.z, vx: 0, vy: 0, vz: 0 }); }, 'leise']); kn.push(['Neu beginnen', () => sicher(andere ? 'Für alle wirklich von vorn?' : 'Wirklich von vorn?', vonVorn), 'leise']); }
    else kn.push(['Neu ausrichten', () => { Sender.zentriere(); menueUm(); }, 'leise']); kn.push(['Zum Hauptmenü', () => sicher(!schirm ? 'Drohne landen?' : andere ? 'Zurück zum Titel? Die anderen können weiterspielen.' : 'Zurück zum Titel? Dein Stand bleibt gespeichert.', zumTitel), 'leise']);
  } else {
    const m = Math.floor(welt.zeit / 60), s = Math.floor(welt.zeit % 60); html = `<h1>Empfang!</h1><p>Der Störsender ist still, der Mast sendet wieder.</p><p>Zeit: ${m}:${String(s).padStart(2, '0')} · Störer: ${welt.kills} · Abstürze: ${welt.stuerze} · Funken: ${welt.funken.filter((f) => !f).length} von ${FUNKEN.length} · Messbuch: ${Messbuch.voll} von ${Messbuch.seiten}</p>`; kn = [['Nochmal', vonVorn], ['Messbuch', () => buchAuf(), 'leise'], ['Zum Hauptmenü', zumTitel, 'leise']];
  }
  const st = html + kn.map((k) => k[0]).join('|'); if (st === tafelStand) return; tafelStand = st; $('tafel').innerHTML = html; knoepfe(kn);
}
function waehle(i) { if (zustand !== 'wahl' || !welt.wahl[i]) return; nimmBaustein(welt, i); Ton.effekt('roehre'); setze('spiel'); greif(); }
function sicher(text, f) { tafelStand = ''; $('tafel').innerHTML = `<h2>${text}</h2>`; knoepfe([['Ja', f], ['Nein', tafelNeu, 'leise']]); }
function neu() { Messbuch.vergiss(); const alte = welt.sender; welt = neueWelt(); welt.sender = alte; kameraSchritt(welt, 0, {}, true); funkUhr = 0; if (mehrere() && binRechner()) runde.sende({ k: 'e', l: [['neu']] }); }
function vonVorn() { if (binRechner()) { merke(null); neu(); } else runde.sende({ k: 'nochmal' }, Netz.rechner ?? undefined); los(); }
function beginne() { Ton.start(); if (!binRechner()) Netz.will(true); los(); } // wer zuerst startet, steuert
function los() { buch = null; buchAusSpiel = false; Ton.start(); document.activeElement?.blur(); if (!binSchirm()) { Sender.zentriere(); Sender.erlauben(); try { window.CoMsoleGeraet?.drehsperre(0); } catch { /* egal */ } wach(); } setze('spiel'); if (binSchirm()) greif(); }
function zumTitel() {
  Sender.los(); speichere(); if (!binSchirm()) { runde.sende({ k: 'weg' }); try { window.CoMsoleGeraet?.drehsperre(null); } catch { /* egal */ } }
  else if (binRechner()) { const anderer = Netz.schirme().find((p) => p !== runde.ich && Netz.rolleVon(p)?.da); if (anderer !== undefined && !welt.fertig) Netz.gib(anderer); else { if (welt.fertig) merke(null); neu(); } } setze('titel');
}
function blaettere(nr) { buch = (nr + Messbuch.seiten) % Messbuch.seiten; tafelStand = ''; tafelNeu(); $('tafel').scrollTop = 0; }
function buchAuf(nr = neueSeite >= 0 ? neueSeite : 0) { if (!binSchirm()) return; buchAusSpiel = zustand === 'spiel'; if (buchAusSpiel) setze('menue'); neueSeite = -1; blaettere(nr); }
function buchZu() { buch = null; if (buchAusSpiel) { buchAusSpiel = false; setze('spiel'); greif(); } else tafelNeu(); }
let neueSeite = -1, geraete = true, trommeln = true; try { geraete = localStorage.getItem('geraete') !== '0'; } catch { /* an */ } Bild.geraete(geraete);
function geraeteUm() { geraete = !geraete; Bild.geraete(geraete); try { localStorage.setItem('geraete', geraete ? '1' : '0'); } catch { /* egal */ } if (zustand === 'spiel') melde(geraete ? 'Messgeräte an' : 'Messgeräte aus', 1.5); tafelNeu(); }
function menueUm() { if (buch !== null) return buchZu(); if (zustand === 'spiel') { Sender.los(); setze('menue'); } else if (zustand === 'menue') { setze('spiel'); if (binSchirm()) greif(); } }
$('stab').onclick = () => Netz.will(); $('menueKnopf').onclick = menueUm;
let wachS = null; function wach() { try { navigator.wakeLock && !wachS && navigator.wakeLock.request('screen').then((w) => { wachS = w; w.addEventListener('release', () => (wachS = null)); }).catch(() => {}); } catch { /* egal */ } }
document.addEventListener('visibilitychange', () => { if (document.hidden) speichere(); else if (zustand === 'spiel' && !binSchirm()) wach(); });

// ---------- Klang ----------
// Ein Vergleichston klingt nur, solange jemand darauf zielt und noch nicht getroffen hat. Passt es, wird es still.
function toene() {
  const w = welt, l = {}; if (zustand !== 'spiel') return l; const an = [...w.sender.values()].filter((s) => s.an && !s.bot && raetselTon(s)), sucht = (id) => an.some((s) => s.ziel === id && !s.fang);
  if (sucht('trichter')) l.kiste = [w.kiste.f, .5]; if (!w.glas.kaputt && w.glas.a > .05) l.glas = [w.glas.f, .55 * w.glas.a]; if (!w.laerm.aus && sucht('laerm')) l.laerm = [w.laerm.f, .6 * w.laerm.summe]; if (!w.tor.offen && sucht('tor')) l.tor = [TOR_TON, .5]; if (w.floss.echo && sucht('floss')) l.echo = [w.floss.echo.f, .4]; if (w.boss && sucht('kern')) l.kern = [BOSS_TON, .5];
  const leise = (s) => (s.fang ? .04 : .7 * s.laut); if (an.includes(eigen)) l.ich = [eigen.fang || eigen.f, .42 * leise(eigen)];
  for (const s of an) if (s !== eigen && !Netz.meinHandy(s.id)) l['p' + s.id] = [s.fang || s.f, .36 * s.s * leise(s)]; return l;
}
// Dauerton nur an Rätseln, wo man ihn zum Stimmen braucht. Sonst schießt jeder Sender kurze Tonpulse.
const raetselTon = (s) => s.ziel !== null && !istStoerer(s.ziel), pulsUhr = new Map();
function pulse(dt) { for (const s of welt.sender.values()) { let u = (pulsUhr.get(s.id) ?? 0) - dt; if (s.an && !raetselTon(s) && !welt.sturz && u <= 0) { u = PULS; if (s === eigen || s.bot || !Netz.meinHandy(s.id)) Ton.effekt('puls', s.f, s.bot ? .35 : s === eigen ? 1 : .6, istStoerer(s.ziel)); } pulsUhr.set(s.id, Math.max(0, u)); } }
let rufUhr = 1.5, taktUhr = 0, takt = 0;
function rufe(dt) { // Ungelöste Dinge klopfen ab und zu ihren Ton an, damit man sie findet
  const w = welt, m = w.mulm, kampf = w.gegner.some((g) => Math.hypot(g.x - m.x, g.z - m.z) < 26) || (w.boss && !w.boss.tot);
  if (kampf && trommeln && !w.sturz) { if ((taktUhr -= dt) <= 0) { taktUhr = w.boss ? .115 : .135; Ton.effekt('trommel', takt++); } } else takt = 0;
  if (kampf || [...w.sender.values()].some((s) => s.an)) { rufUhr = 1.6; return; } if ((rufUhr -= dt) > 0) return; rufUhr = 3.8;
  const l = []; if (!w.glas.kaputt) l.push([w.glas, 40, w.glas.f]); if (w.welle.fest < .5 && !w.roehren[0]) l.push([w.trichter, 30, w.kiste.f]); if (!w.laerm.aus && w.laerm.hall <= 0) l.push([w.laerm, 70, w.laerm.f]); if (!w.tor.offen) l.push([{ x: w.tor.sx, z: w.tor.sz }, 26, TOR_TON]);
  let nah = null; for (const [o, weit, f] of l) { const laut = 1 - Math.hypot(o.x - m.x, o.z - m.z) / weit; if (laut > .05 && (!nah || laut > nah[0])) nah = [laut, f]; } if (nah) Ton.effekt('ruf', nah[1], .3 + .6 * nah[0]);
}
function erlebe([n, ...a]) { // Ereignisse klingen und wirken auf jedem Bildschirm
  if (n === 'neu') { Messbuch.vergiss(); funkUhr = 0; if (zustand === 'ende') setze('spiel'); return; } if (n === 'wahl') { if (binRechner()) setTimeout(() => { if (zustand === 'spiel' && welt.wahl.length) setze('wahl'); }, 350); return; }
  if (zustand !== 'spiel') return; if (n === 'sagt') return funk(a[0]); Bild.wirke(n, a);
  if (n === 'entdeckt') { const o = $('ort'); o.hidden = true; o.textContent = a[0]; void o.offsetWidth; o.hidden = false; setTimeout(() => { if (o.textContent === a[0]) o.hidden = true; }, 3000); Ton.effekt('entdeckt'); return; }
  if (geraet === 'pad' && binRechner() && ['autsch', 'bass', 'peng', 'klirr'].includes(n)) { try { const p = [...navigator.getGamepads()].find((q) => q && q.connected); p.vibrationActuator?.playEffect('dual-rumble', { duration: n === 'peng' ? 60 : 180, strongMagnitude: n === 'peng' ? .3 : .8, weakMagnitude: .4 })?.catch?.(() => {}); } catch { /* egal */ } }
  if (n === 'peng') return Ton.effekt('peng', a[3], a[4]); if (n === 'schale') return Ton.effekt('schale', a[3]); if (n === 'frei') return; if (n === 'funke') melde(a[0] + ' von ' + FUNKEN.length + ' Funken', 2);
  if (n === 'fertig') { Ton.effekt('tor'); merke(null); setTimeout(() => { if (welt.fertig && zustand === 'spiel') setze('ende'); }, 5200); return; } Ton.effekt(n, ...a);
}

// ---------- Schleife ----------
const rund3 = (v) => Math.round(v * 1000) / 1000; let gesendet = 0, zuletztAn = false, zuletztZiel = [0, 0], rueckUhr = 0;
function sageZiel(dt, z, istMaus) { // eigener Strahl an alle Bildschirme: beim Senden oder Bewegen 25-mal je Sekunde, sonst selten
  gesendet += dt; const x = z.zx ?? z.ax, y = z.zy ?? z.ay, regt = z.an || (!istMaus && Math.abs(x - zuletztZiel[0]) + Math.abs(y - zuletztZiel[1]) > .003); if (z.an === zuletztAn && gesendet < (regt ? .04 : .3)) return;
  gesendet = 0; zuletztAn = z.an; zuletztZiel = [x, y]; Netz.funke({ k: 's', a: [rund3(x), rund3(y)], w: rund3(z.breite), f: Math.round((z.hand ?? z.f) * 100) / 100, s: rund3(z.s), an: z.an ? 1 : 0, m: istMaus ? 1 : 0 });
}
function schritt(dt) {
  uhr += dt; lies(dt); if (meldungUhr) meldungUhr = Math.max(0, meldungUhr - dt); $('meldung').hidden = !meldungUhr || zustand !== 'spiel'; if (zustand === 'spiel') funkUhr = Math.max(0, funkUhr - dt); $('funk').hidden = !funkUhr || zustand !== 'spiel';
  if (!binSchirm()) { if (zustand === 'spiel') sageZiel(dt, Sender.z, false); Ton.stelle(zustand === 'spiel' ? Sender.klang() : {}); if (zustand === 'spiel') Sender.puls(dt); ein.sprung = ein.dash = ein.bass = false; return; }
  const j = performance.now(), spielt = zustand === 'spiel', lenkt = binRechner(); for (const s of welt.sender.values()) if (s !== eigen && !s.bot && j - s.zuletzt > 1200) s.an = false; if (mehrere() && spielt) sageZiel(dt, eigen, true);
  if (lenkt) {
    if (spielt) {
      weltSchritt(welt, dt, ein); welt.ereignisse.forEach(erlebe); if ((merkUhr += dt) > 6 && welt.mulm.boden) { merkUhr = 0; speichere(); }
      if (mehrere()) {
        const l = welt.ereignisse.filter((e) => e[0] !== 'schritt'); if (l.length && Netz.schirme().length > 1) runde.sende({ k: 'e', l });
        if ((rueckUhr += dt) > .09) { rueckUhr = 0; for (const s of welt.sender.values()) if (s !== eigen && !s.maus && !s.bot) runde.funke({ k: 'r', ziel: s.ziel, f: Math.round(s.f), kreuz: welt.zeit - (welt.gemeinsam ?? -9) < .3 ? 1 : 0, delta: s.delta, laut: Math.round(s.laut * (typeof s.ziel === 'number' ? .5 : 1) * 100) / 100, fang: s.fang }, s.id); }
      }
    } if (mehrere()) Netz.schicke(dt, welt, null, zustand);
  } else {
    Netz.spieleNach(dt, welt); for (const s of welt.sender.values()) zieleSender(s, dt, welt);
    if (spielt && Netz.rechner !== null && !meldungUhr) { const n = nameVon(Netz.rechner), z = Netz.rechnerZustand; if (Netz.stille > 3) melde(n + ' antwortet nicht. Mit T machst du weiter.', 1); else if (z === 'menue') melde(n + ' macht Pause. Mit T übernimmst du.', 1); else if (z === 'wahl') melde(n + ' sucht einen Baustein aus.', 1); else if (z === 'titel') melde('Warte auf ' + n + '. Mit T legst du selbst los.', 1); }
  }
  ein.sprung = ein.dash = ein.bass = false; ein.dyaw = ein.dpitch = 0; if (!spielt) { Ton.wind(0); Ton.stelle({}); return; } rufe(dt);
  { const n = Messbuch.schau(welt, dt); if (n >= 0) { neueSeite = n; melde('Neue Seite im Messbuch: ' + Messbuch.titel(n) + (touch ? ' (☰)' : ' (B)'), 5); Ton.effekt('fang'); } }
  const m = welt.mulm; Ton.wind(welt.laerm.aus ? 0 : welt.laerm.summe * klemm(1.3 - Math.hypot(m.x, m.z + 72) / 40, 0, 1)); Ton.stelle(toene());
  pulse(dt); if (touch) $('stimmen').hidden = !Bild.raetsel(welt, eigen);
}
function zeichne() { if (buch !== null) Messbuch.zeichne(buch, performance.now() / 1000); if (binSchirm()) Bild.male(welt, { titel: zustand === 'titel', ohne: zustand === 'ende' || buch !== null, ich: runde.ich, geraet, auto: trackpad && geraet !== 'pad', schmal: touch, oben: touch ? 76 : 24, rand: touch ? 20 : 74 }); else { Bild.anzeigeWeg(); Sender.male(Bild.x, Bild.dpr, uhr, Netz.farbeVon(runde.ich), nameVon(runde.ich), Netz.schirme().length > 0, zustand !== 'spiel'); } }
let letzte = 0;
function bild(t) { const dt = Math.min(.05, (t - letzte) / 1000 || .016); letzte = t; const n = Math.max(1, Math.ceil(dt / .0168)); for (let i = 0; i < n; i++) schritt(dt / n); zeichne(); requestAnimationFrame(bild); }
Netz.start(haken, handy); warSchirm = binSchirm(); farben(); tafelNeu();
if (frage.has('szene')) window.Pruef = { get welt() { return welt; }, eigen, setze, schritt, zeichne, ein, lade, erlebe, farben }; // für Kartenbild und Prüfungen
else requestAnimationFrame(bild);
