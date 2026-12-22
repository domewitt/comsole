// Eingabe, Runde, Menüs und die Bildschleife. Ein Gerät ist der Bildschirm und rechnet, alle anderen sind Spritzen.
const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], namen: {}, sende() {}, funke() {} };
const $ = (id) => document.getElementById(id), frage = new URLSearchParams(location.search);
const touch = matchMedia('(pointer: coarse)').matches, handy = touch && Math.min(innerWidth, innerHeight) < 600;
const mehrere = () => runde.spieler.length > 1;
const nameVon = (p) => (p === 'ich' ? (runde.namen && runde.namen[runde.ich]) || 'Du' : (runde.namen && runde.namen[p]) || 'Spieler ' + (p + 1));
const sauber = (t) => String(t).replace(/[<>&"]/g, '');
const farbeVon = (p) => (p === 'ich' ? '#ffffff' : KREUZ_FARBEN[(p + 7) % 8]);

let zustand = 'titel', davor = 'spiel'; // titel | spiel | laden | pause
let sp = neuesSpiel(Bild.rahmen()), letzteWelle = null, fach = 'waffen';
// Der Ausbau liegt auf dem Gerät, das Bildschirm ist. „bau3“, weil sich der alte Stand aus 0.2 nicht übertragen lässt
function ladeBau() {
  const b = neuerBau(); try { const g = JSON.parse(localStorage.getItem('bau3') || 'null'); if (g) for (const k in b) { if (typeof b[k] === 'number') { if (Number.isFinite(g[k]) && g[k] >= 0) b[k] = g[k]; } else if (typeof b[k] === 'string') { if (typeof g[k] === 'string') b[k] = g[k]; } else if (g[k] && typeof g[k] === 'object') for (const i in g[k]) if (Number.isFinite(g[k][i])) b[k][i] = g[k][i]; } } catch { /* dann von vorn */ }
  b.welle = Math.max(1, b.welle); if (!WAFFEN.some((w) => w.id === b.waffe && b.w[w.id])) b.waffe = 'spritze'; if (!b.s[b.supr]) b.supr = 'flut'; return b;
}
let bau = ladeBau(); const merke = () => { try { localStorage.setItem('bau3', JSON.stringify(bau)); } catch { /* egal */ } };
let schirmPlatz = null, anspruch = 0; // wer Bildschirm ist: der höhere Anspruch gewinnt, sonst der kleinere Platz
const binSchirm = () => !mehrere() || schirmPlatz === runde.ich || (schirmPlatz === null && !handy);
const geraete = new Map(); // Platz -> { x, y, zx, zy, haelt, kal, zuletzt }
const eigen = { x: .5, y: .45, haelt: false, gezeigt: -9, tipp: '' };

// ---------- Runde ----------
function sageRolle() { if (mehrere() && schirmPlatz === runde.ich) runde.sende({ k: 'schirm', n: anspruch }); }
function nimm(platz, n) { // Wechselt dabei die eigene Rolle, geht es zurück zum Titel
  const vorher = binSchirm(); schirmPlatz = platz; anspruch = n;
  if (binSchirm() !== vorher && zustand !== 'titel') { Spritze.aus(); zustand = 'titel'; }
  if (binSchirm() !== vorher) geraete.clear(); sageRolle(); tafelNeu();
}
const geraet = (p) => { let g = geraete.get(p); if (!g) { geraete.set(p, g = { x: .5, y: .5, zx: .5, zy: .5, haelt: false, kal: 0, zuletzt: performance.now() }); if (zustand !== 'spiel') tafelNeu(); } return g; };
runde.beiDaten = (d, von) => {
  if (d.k === 'schirm') { if (schirmPlatz === null || d.n > anspruch || (d.n === anspruch && von < schirmPlatz)) nimm(von, d.n); else sageRolle(); }
  else if (d.k === 'wer') sageRolle();
  else if (d.k === 't') Spritze.rueck(d);
  else if (d.k === 'st') Spritze.setzeStatus(d);
  else if (!binSchirm()) return;
  else if (d.k === 'z') { const g = geraet(von); g.zx = d.a[0]; g.zy = d.a[1]; g.haelt = !!d.h; g.zuletzt = performance.now(); }
  else if (d.k === 'kal') { const g = geraet(von); g.kal = d.n; g.zuletzt = performance.now(); if (!d.n && (zustand === 'spiel' || zustand === 'pause' || zustand === 'laden')) stand(sp, von); if (zustand === 'titel') tafelNeu(); }
  else if (d.k === 'b') { const g = geraet(von); g.zuletzt = performance.now(); feuer(von, d.a[0], d.a[1]); }
  else if (d.k === 'f') { geraet(von).zuletzt = performance.now(); if (zustand === 'spiel') { flute(sp, von); ereignisse(); } }
  else if (d.k === 'w') { geraet(von).zuletzt = performance.now(); if (zustand === 'spiel') { wechsle(sp, von, d.d < 0 ? -1 : 1); ereignisse(); melde(true); } }
  else if (d.k === 'pause') { if (zustand === 'spiel') menueUm(); }
  else if (d.k === 'weg') { geraete.delete(von); if (zustand === 'titel') tafelNeu(); }
};
runde.beiSpielern = (l) => {
  for (const p of [...geraete.keys()]) if (!l.includes(p)) geraete.delete(p);
  if (schirmPlatz !== null && !l.includes(schirmPlatz)) { schirmPlatz = null; anspruch = 0; }
  if (schirmPlatz === null) { if (zustand === 'spiel' && !handy) nimm(runde.ich, 0); else suche(); } else sageRolle();
  if (zustand !== 'spiel') tafelNeu();
};
function suche() { // Der Computer wird Bildschirm. Sind nur Handys da, übernimmt es der erste Platz
  if (!mehrere()) return; runde.sende({ k: 'wer' });
  setTimeout(() => { if (schirmPlatz === null && mehrere() && (!handy || runde.ich === Math.min(...runde.spieler))) nimm(runde.ich, 0); }, handy ? 1600 : 350);
}

// ---------- Spritzen ----------
const knopfBei = (x, y) => document.elementFromPoint(x * innerWidth, y * innerHeight)?.closest?.('#tafel button') || null;
function feuer(id, x, y) { // einmal tippen, von wem auch immer
  if (zustand === 'spiel') { tippSchuss(sp, id, x, y); ereignisse(); return; }
  const k = id === 'ich' ? null : knopfBei(x, y); Bild.spur('strahl', sp.vw * reihe(id), H + 20, x * sp.vw, sp.oben + y * (H - sp.oben)); Ton.effekt('spritz'); if (k) setTimeout(() => k.isConnected && k.click(), 70);
}
const reihe = (id) => { const l = [...geraete.keys()]; return id === 'ich' || l.length < 2 ? .36 : .18 + .64 * l.indexOf(id) / (l.length - 1); };
function eigenerSchuss(x, y) { if (zustand !== 'spiel') return; eigen.x = x; eigen.y = y; eigen.gezeigt = sp.zeit; feuer('ich', x, y); }
function eigeneFlut() { if (zustand === 'spiel' && sp.spieler.has('ich')) { flute(sp, 'ich'); ereignisse(); } }
function eigenerWechsel(r) { if (zustand === 'spiel' && binSchirm() && sp.spieler.has('ich')) { wechsle(sp, 'ich', r); ereignisse(); } }
function ereignisse() {
  const an = (id, d) => { if (id !== 'ich' && id !== 'helfer') runde.sende({ k: 't', ...d }, id); }, pan = (x) => x / sp.vw * 1.6 - .8, liste = sp.ereignisse.splice(0); let ding = null;
  for (const [art, ...a] of liste) switch (art) {
    case 'treffer': { const [id, x, y, p, was, m] = a, g = m.g, viel = m.gold || m.boss || was === 'gerettet'; Bild.treffer(x, y, Math.min(g, 1.8)); Bild.zahl(x, y, '+' + zahlKurz(p), id === 'ich' || id === 'helfer' ? '#ffe27a' : farbeVon(id), m.boss ? 92 : viel ? 56 : id === 'helfer' ? 32 : 42); Ton.effekt('treffer', pan(x), Math.min(g, 1.6)); if (id !== 'ich' && id !== 'helfer') { ding = ding || new Map(); const d = ding.get(id) || { n: 0, p: 0, s: 0 }; d.n++; d.p += p; if (viel) d.s = 1; ding.set(id, d); } if (viel) Ton.effekt('super');
      if (was === 'gerettet') Bild.tafel('Brötchen gerettet!', '#ffe27a'); if (was === 'glotz') Bild.federn(x, y, 30, 1.6); if (m.gold) Bild.tafel(m.eier ? 'Goldmöwe! +1 goldenes Ei' : 'Goldmöwe!', '#ffe27a'); if (m.boss) { Bild.federn(x, y, 70, 2.6); Bild.ruettle(1); Bild.tafel(m.boss.name + ' erledigt! +' + m.eier + ' goldene Eier', '#ffe27a'); } break; }
    case 'schuss': if (a[0] === 'ich' && !a[2]) Ton.schuss(a[1]); break;
    case 'spur': Bild.spur(...a); break;
    case 'strahl': Bild.strahl(...a); break;
    case 'saeule': Bild.saeule(...a); Ton.effekt('saeule'); break;
    case 'blitz': Bild.blitz(a[0]); Ton.effekt('blitz'); break;
    case 'funke': Bild.blitz(a[0], .6); break;
    case 'bumm': { const [was, x, y, w] = a; Bild.bumm(was, x, y, w); Ton.effekt(was === 'klein' ? 'knacks' : ['klavier', 'kuehl', 'wanne'].includes(was) ? 'klavier' : 'bumm', pan(x), Math.min(2, w / 160)); break; }
    case 'atom': Bild.pilz(...a); Bild.ruettle(Math.min(1, a[2] / 900 + .3)); Ton.effekt('atom'); break;
    case 'rauch': Bild.dazu('rauch', a[0], a[1], .8, { r: 60 * (a[2] || 1) }); break;
    case 'augen': Bild.dazu('augen', a[2], a[3], .18, { x0: a[0], y0: a[1] }); Ton.effekt('laser'); break;
    case 'glitch': Bild.dazu('glitch', a[0], a[1], .3, { r: a[2] }); break;
    case 'urknall': Bild.dazu('urknall', a[0], a[1], .8); Bild.ruettle(.35); break;
    case 'tentakel': Bild.dazu('tentakel', a[0], a[1], .5); Ton.effekt('platsch', pan(a[0]), 2); break;
    case 'blende': Bild.blende(); break;
    case 'mond': Bild.blende(); Bild.ruettle(1); Ton.effekt('atom'); break;
    case 'wund': Bild.spritzer(a[0], a[1], 3, .4 + .3 * Math.min(1.6, a[2]), '#fffaf0'); Ton.effekt('wund'); break;
    case 'krit': Bild.zahl(a[0], a[1] - 30, zahlKurz(a[2]) + '!', '#ff9a2e', 32); break;
    case 'blase': Bild.spritzer(a[0], a[1], 14, .5 + .4 * a[2], '#ffd3ee'); Ton.effekt('blase'); break;
    case 'topf': Bild.scherbe(...a); Ton.effekt('topf'); break;
    case 'zombie': Bild.zahl(a[0], a[1], 'Nochmal!', '#b9d38c', 44); break;
    case 'steuer': Bild.tafel('Steuerprüfung: −' + zahlKurz(a[0]) + ' Federn', '#ff9d86'); Ton.effekt('geklaut'); break;
    case 'hund': Bild.zahl(a[0], a[1], 'Wuff!', '#ffe27a', 60); Ton.effekt('hund'); break;
    case 'kuppel': Bild.dazu('ring', a[0], a[1], .4, { r: 150, farbe: '#9fe8ff' }); Ton.effekt('blase'); break;
    case 'helfer': Ton.effekt('helfer', a[0]); break;
    case 'flutvoll': an(a[0], { a: art }); if (a[0] === 'ich') Ton.effekt('flutvoll'); break;
    case 'super': Ton.effekt(a[1] === 'flut' ? 'flut' : 'superwaffe'); Bild.ruettle(.7); Bild.tafel(a[2].toUpperCase() + '!', '#d9f8ff'); break;
    case 'kreuz': { const [ids, was, , , neu] = a, name = MISCHUNG[was].name; Ton.effekt('kreuz'); if (neu) { merke(); Bild.tafel(`Neue Mischung: ${name}! (${neu} von ${MISCH_ZAHL})`, MISCHUNG[was].farbe); } for (const id of ids) an(id, { a: art, t: name + '!' }); break; }
    case 'dampf': for (let i = 0; i < 7; i++) Bild.dazu('rauch', a[0] + zufall(-1, 1) * a[2] * .7, a[1] + zufall(-.6, .6) * a[2], .75, { r: a[2] * .42, farbe: '#ffffff' }); Ton.effekt('dampf'); break;
    case 'allevoll': Ton.effekt('allevoll'); Bild.tafel('Alle voll: Zusammen reißen!', '#d9b8ff'); for (const id of a[0]) an(id, { a: art }); melde(true); break;
    case 'mitreissen': Bild.tafel(''); Ton.effekt('mitreissen'); for (const id of a[1]) an(id, { a: art }); for (const id of a[2]) an(id, { a: 'warte' }); break;
    case 'gemeinsam': Ton.effekt('gemeinsam'); Bild.ruettle(1); Bild.blende(); Bild.tafel(a[2].toUpperCase() + '!', '#ffe27a'); for (const id of a[0]) an(id, { a: art, t: a[2] + '!' }); melde(true); break;
    case 'aufprall': Bild.ruettle(1); Ton.effekt('aufprall'); for (const q of [-1, 0, 1]) Bild.dazu('rauch', a[0] + q * 170, a[1], .7, { r: 110, farbe: '#ead2a0' }); Bild.dazu('ring', a[0], a[1], .5, { r: 700, farbe: '#ffe27a' }); Bild.spritzer(a[0], a[1], 26, 2, '#f0c878'); break;
    case 'kiste': { const [id, was, x, y, text] = a; Bild.spritzer(x, y, 16, .9, '#ffe27a'); Bild.tafel(text, '#ffe27a'); Ton.effekt(was === 'disko' ? 'disko' : 'kiste'); an(id, { a: art, t: text }); break; }
    case 'wechsel': { const w = sp.k.waffe(a[1]); Ton.effekt('wechsel'); if (a[0] === 'ich') Bild.tafel(w.name); break; }
    case 'geschafft': Ton.effekt('geschafft'); Bild.tafel(perfekt(sp) ? 'Perfekt!' : 'Welle geschafft!', '#ffe27a'); break;
    case 'verloren': Ton.effekt('verloren'); Bild.tafel('Alle Brötchen weg!', '#ff9d86'); break;
    case 'daneben': Bild.spritzer(a[0], a[1], 4, .5); break;
    case 'putz': Bild.spritzer(a[1], a[2], 12, .8); Ton.effekt(a[3] ? 'sauber' : 'putz'); if (a[3]) an(a[0], { a: art, p: 1 }); break;
    case 'platsch': Bild.spritzer(a[0], a[1], 8 + 5 * a[2], .35 + .3 * a[2]); Ton.effekt('platsch', pan(a[0]), a[2]); break;
    case 'klatsch': Bild.spritzer(a[0], a[1], 12, 1, '#f6f6ea'); Bild.ruettle(.4); Ton.effekt('klatsch'); break;
    case 'geklaut': Bild.tafel(a[0] > 1 ? a[0] + ' Brötchen geklaut!' : 'Brötchen geklaut!', '#ff9d86'); Ton.effekt('geklaut'); break;
    case 'schrei': Ton.effekt('schrei', a[1] * 1.6 - .8, a[0]); break;
    case 'tuut': Ton.effekt('tuut'); Bild.ruettle(.4); if (!a[0]) Bild.tafel('TUUUT! Alles fallen gelassen'); break;
    case 'gross': Ton.effekt('gross'); Bild.ruettle(.3); break;
    case 'ton': Ton.effekt(a[0]); break;
    default: Ton.effekt(art);
  }
  if (ding) for (const [id, d] of ding) an(id, { a: 'treffer', p: zahlKurz(d.p), m: d.n, s: d.s }); // je Bild nur eine Nachricht, sonst verstopft die Minigun die Leitung
}

// ---------- Eingabe am Bildschirm ----------
const taste = new Set(); let padAlt = {}, finger = null, mausHaelt = false, padHaelt = false;
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') { menueUm(); e.preventDefault(); return; } if (zustand !== 'spiel' && RICHTUNG[e.code]) { e.preventDefault(); springeZu(...RICHTUNG[e.code]); return; } if (zustand !== 'spiel' || !binSchirm()) return;
  if (/^(Arrow|Space|Enter)/.test(e.code)) e.preventDefault(); if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) { eigen.tipp = superName() + ' Taste F'; eigen.maus = true; eigenerSchuss(eigen.x, eigen.y); } if (e.code === 'KeyF') eigeneFlut(); if (e.code === 'KeyQ') eigenerWechsel(-1); if (e.code === 'KeyE') eigenerWechsel(1); taste.add(e.code);
});
addEventListener('keyup', (e) => taste.delete(e.code));
addEventListener('blur', () => { taste.clear(); Spritze.los(); finger = null; mausHaelt = false; kaufHalt = null; });
const c = Bild.c;
c.addEventListener('pointerdown', (e) => {
  if (zustand !== 'spiel') return; Ton.start(); if (!binSchirm()) return Spritze.runter(e); const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
  if (e.pointerType === 'mouse') { if (e.button === 2) eigeneFlut(); else { mausHaelt = true; eigen.maus = true; eigen.tipp = superName() + ' Rechtsklick'; eigenerSchuss(x, y); } } else if (finger === null) { finger = e.pointerId; eigen.maus = true; eigenerSchuss(x, y); }
});
c.addEventListener('pointermove', (e) => {
  if (zustand !== 'spiel') return; if (!binSchirm()) return Spritze.bewegt(e);
  if (e.pointerType === 'mouse') { eigen.x = e.clientX / innerWidth; eigen.y = e.clientY / innerHeight; eigen.gezeigt = sp.zeit; eigen.maus = true; }
  else if (finger === e.pointerId) { eigen.x = e.clientX / innerWidth; eigen.y = e.clientY / innerHeight; eigen.gezeigt = sp.zeit; }
});
for (const a of ['pointerup', 'pointercancel']) c.addEventListener(a, (e) => { if (!binSchirm()) return Spritze.hoch(e); if (e.pointerType === 'mouse') mausHaelt = false; if (finger === e.pointerId) { finger = null; eigen.maus = false; } });
c.addEventListener('wheel', (e) => { e.preventDefault(); const j = performance.now(); if (j - radZeit > 130 && Math.abs(e.deltaY) > 2) { radZeit = j; eigenerWechsel(e.deltaY > 0 ? 1 : -1); } }, { passive: false });
c.addEventListener('contextmenu', (e) => e.preventDefault());
$('flut').onclick = eigeneFlut; $('waffe').onclick = () => eigenerWechsel(1); let radZeit = 0; const superName = () => (SUPER.find((s) => s.id === bau.supr) || SUPER[0]).name + '!';
// Im Menü mit Pfeilen oder Steuerkreuz zum nächsten Knopf in dieser Richtung
const RICHTUNG = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
function springeZu(dx, dy) { const l = [...$('tafel').querySelectorAll('button')], jetzt = document.activeElement, m = (b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }; if (!l.includes(jetzt)) return l[0]?.focus(); const [x, y] = m(jetzt); let best = null, bd = 1e9; for (const b of l) { if (b === jetzt) continue; const [a, c1] = m(b), vor = (a - x) * dx + (c1 - y) * dy, quer = Math.abs((a - x) * dy) + Math.abs((c1 - y) * dx); if (vor > 8 && vor + quer * 2.5 < bd) { bd = vor + quer * 2.5; best = b; } } best?.focus(); }

function lies(dt) {
  let dx = (taste.has('ArrowRight') ? 1 : 0) - (taste.has('ArrowLeft') ? 1 : 0), dy = (taste.has('ArrowDown') ? 1 : 0) - (taste.has('ArrowUp') ? 1 : 0), v = .75;
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find((q) => q && q.connected);
  if (p) {
    const kn = (i) => !!(p.buttons[i] && p.buttons[i].pressed), neu = (i) => kn(i) && !padAlt[i]; if (neu(9)) menueUm();
    if (zustand === 'spiel' && binSchirm()) { const a = p.axes[0] || 0, b = p.axes[1] || 0, l = Math.hypot(a, b); if (l > .18) { dx = a * l; dy = b * l; v = kn(6) ? .45 : 1.05; } padHaelt = kn(0) || kn(7); if (neu(4)) eigenerWechsel(-1); if (neu(5)) eigenerWechsel(1); if (neu(0) || neu(7)) { eigen.maus = true; eigen.tipp = superName() + ' X drücken'; eigenerSchuss(eigen.x, eigen.y); } if (neu(2) || neu(3)) eigeneFlut(); if (neu(1)) menueUm(); }
    else if (zustand !== 'spiel') { padHaelt = false; const l = [...$('tafel').querySelectorAll('button')]; for (const [i, r] of [[12, 'ArrowUp'], [13, 'ArrowDown'], [14, 'ArrowLeft'], [15, 'ArrowRight']]) if (neu(i)) springeZu(...RICHTUNG[r]); if (zustand === 'laden' && (neu(4) || neu(5))) { const i = FAECHER.findIndex((f) => f[0] === fach); fach = FAECHER[(i + (neu(5) ? 1 : 5)) % 6][0]; ladenNeu(); } padKauf = kn(0); if (neu(0) && !$('tafel').classList.contains('warte')) (l.includes(document.activeElement) ? document.activeElement : l[0])?.click(); else if (neu(1) && zustand === 'pause') menueUm(); }
    padAlt = {}; p.buttons.forEach((b, i) => (padAlt[i] = b.pressed));
  } else padHaelt = padKauf = false;
  eigen.haelt = zustand === 'spiel' && (mausHaelt || padHaelt || finger !== null || taste.has('Space') || taste.has('Enter')); if (eigen.haelt) eigen.gezeigt = sp.zeit;
  if ((dx || dy) && zustand === 'spiel') { eigen.x = klemm(eigen.x + dx * v * dt * H / sp.vw, 0, 1); eigen.y = klemm(eigen.y + dy * v * dt, 0, 1); eigen.gezeigt = sp.zeit; eigen.maus = true; }
}

// ---------- Menüs ----------
const HILFE_HANDY = '<dl><dt>Zielen</dt><dd>Oberkante des Handys zum Bildschirm</dd><dt>Halten</dt><dd>Dauerfeuer</dd><dt>‹ ›</dt><dd>Waffe wechseln</dd><dt>Nach hinten reißen</dt><dd>Superwaffe, sobald sie voll ist</dd></dl>';
const HILFE_ZUSAMMEN = '<dl><dt>Kreuzfeuer</dt><dd>Zu zweit auf dieselbe Möwe: Eure Waffen verschmelzen</dd><dt>Alle voll?</dt><dd>Zusammen nach hinten reißen</dd></dl>';
const HILFE_SCHIRM = () => (touch ? '<dl><dt>Halten</dt><dd>Dauerfeuer</dd><dt>Knöpfe unten</dt><dd>Superwaffe und Waffenwechsel</dd></dl>' : '<dl><dt>Maus halten</dt><dd>Dauerfeuer</dd><dt>Mausrad</dt><dd>Waffe wechseln</dd><dt>Rechtsklick</dt><dd>Superwaffe, sobald sie voll ist</dd></dl>');
function knoepfe(liste) { for (const [t, f, art] of liste) { const b = document.createElement('button'); b.textContent = t; if (art) b.className = art; b.onclick = f; $('tafel').append(b); } $('tafel').querySelector('button')?.focus({ preventScroll: true }); }
function tafelNeu() {
  const an = zustand !== 'spiel', schirm = binSchirm(), t = $('tafel'); $('deck').hidden = !an; $('menueKnopf').hidden = an; $('flut').hidden = $('waffe').hidden = true; t.className = 'tafel' + (zustand === 'laden' ? ' laden' : ''); document.body.classList.toggle('spielt', !an && schirm && !touch);
  if (!an) return;
  if (zustand === 'titel' && schirm) {
    const da = [...geraete.keys()], ohne = runde.spieler.filter((p) => p !== runde.ich && !geraete.has(p));
    t.innerHTML = `<h1>Möwenschiss</h1><p>Die Möwen wollen die Fischbrötchen und rüsten auf. Du auch: selber schießen, bis die Welt untergeht, oder eine Festung bauen, die das für dich erledigt.</p>${da.length ? HILFE_HANDY : HILFE_SCHIRM()}${da.length > 1 ? HILFE_ZUSAMMEN : ''}<p id="leute">${da.length ? 'Am Abzug: ' + da.map((p) => sauber(nameVon(p)) + (geraete.get(p).kal ? ' (schießt sich ein)' : '')).join(', ') + '. Zielt auf den Knopf und drückt ab.' : ohne.length ? 'Verbunden: ' + ohne.map((p) => sauber(nameVon(p))).join(', ') + '. Auf dem Handy „Waffe einschalten“ tippen.' : 'Mit dem Handy zielen: über MULTIPLAYER verbinden, dann wird es zur Waffe.'}${bau.beste > 1 ? '<br>Höchste Welle: ' + bau.beste : ''}</p>`; const weiter = bau.beste > 1 || bau.federn > 0; knoepfe([[weiter ? 'Weiter: Welle ' + bau.welle : 'Los geht’s', () => los()], ...(weiter ? [['Neuer Aufstieg', () => sicher('Ganz von vorn? Waffen, Abwehr und Federn sind dann weg.', () => { bau = neuerBau(); merke(); los(); }), 'leise']] : [])]);
  } else if (zustand === 'titel') { t.innerHTML = `<h1>Dein Handy ist die Waffe</h1>${HILFE_HANDY}<p>Zuerst schießt du dich auf zwei Ecken des Bildschirms ein. Setz oder stell dich so hin, wie du spielen willst.</p>`; knoepfe([['Waffe einschalten', spritzeAn], ['Lieber Bildschirm sein', () => nimm(runde.ich, anspruch + 1), 'leise']]); }
  else if (zustand === 'pause') { t.innerHTML = '<h2>Pause</h2>' + (schirm ? (geraete.size ? HILFE_HANDY : HILFE_SCHIRM()) : HILFE_HANDY); knoepfe(schirm ? [['Weiterspielen', menueUm], ['Neu beginnen', () => sicher('Welle ' + bau.welle + ' von vorn?', () => los()), 'leise'], ['Zum Hauptmenü', zumTitel, 'leise']] : [['Weiterspielen', menueUm], ['Neu einschießen', () => { menueUm(); Spritze.neuEinschiessen(); }, 'leise'], ['Pause für alle', () => { runde.sende({ k: 'pause' }, schirmPlatz ?? undefined); menueUm(); }, 'leise'], ['Zum Hauptmenü', zumTitel, 'leise']]); }
  else if (zustand === 'laden') ladenNeu();
}
// Laden zwischen den Wellen: Karten zum Draufschießen, gekauft wird für alle
const BILDER = new Map(), bildFuer = (o) => { const id = o.geheim ? '?' : o.art + o.id; let c1 = BILDER.get(id); if (!c1) { c1 = o.geheim ? document.createElement('span') : ikone(o.art, o.id); if (o.geheim) c1.textContent = '?'; BILDER.set(id, c1); } return c1; };
function ladenNeu(wieder = null) {
  const t = $('tafel'), w = letzteWelle, leute = [...sp.spieler.values()].sort((a, b) => b.punkte - a.punkte), k = sp.k;
  const hoehe = wieder && !wieder.startsWith('f-') ? t.querySelector('.regal')?.scrollTop || 0 : 0;
  t.innerHTML = `<div class="kopf"><h2>${w.gut ? (w.perfekt ? 'Perfekt!' : 'Welle ' + w.welle + ' geschafft') : 'Alle Brötchen weg!'}</h2><b class="federn">${zahlKurz(bau.federn)}</b>${bau.eier || Object.keys(bau.l).length ? `<b class="federn eier">${bau.eier}</b>` : ''}</div><p>${w.gut ? (w.sprung ? `So gut, dass ${leute.length > 1 ? 'ihr' : 'du'} ${w.sprung === 1 ? 'eine Welle' : w.sprung + ' Wellen'} ${leute.length > 1 ? 'überspringt' : 'überspringst'}. ` : '') + 'Bonus: ' + zahlKurz(w.bonus) + ' Federn. ' : 'Die Federn bleiben. Rüste auf und versuch es nochmal. '}<span class="kraft">Du: ${zahlKurz(k.eigenDps())} Schaden/s · Abwehr: ${zahlKurz(k.abwehrDps())}/s</span>${leute.length > 1 ? '<br>' + leute.map((s) => sauber(nameVon(s.id)) + ' ' + zahlKurz(s.punkte)).join(' · ') + ` · Kreuzfeuer: ${Object.keys(bau.m).length} von ${MISCH_ZAHL} Mischungen entdeckt` : ''}</p><div class="faecher"></div><div class="regal"></div>`;
  for (const [id, name] of FAECHER) { const b = document.createElement('button'), n = kaufbar(bau, id); b.className = 'fach' + (id === fach ? ' offen' : ''); b.dataset.id = 'f-' + id; b.innerHTML = name + (n ? `<em>${n}</em>` : ''); b.onclick = () => { fach = id; ladenNeu('f-' + id); }; t.querySelector('.faecher').append(b); }
  for (const o of angebot(bau, fach)) {
    const b = document.createElement('button'), zuTeuer = o.geheim || (!o.da && o.preis > (o.eier ? bau.eier : bau.federn)); b.className = `ware ${o.art}${o.an ? ' an' : ''}${zuTeuer ? ' teuer' : ''}${o.geheim ? ' geheim' : ''}`; b.dataset.id = o.art + '-' + (o.geheim ? '?' : o.id);
    b.innerHTML = `<b>${o.name}</b>${o.stufe ? `<u>${o.stufe}</u>` : ''}<small>${o.text}</small><i class="${o.eier ? 'ei' : o.da ? 'da' : ''}">${o.da ? (o.an ? 'Scharf gestellt' : 'Scharf stellen') : zahlKurz(o.preis)}</i>`; b.prepend(bildFuer(o)); b.onclick = () => nimmWare(o); t.querySelector('.regal').append(b);
  }
  const los1 = document.createElement('button'); los1.className = 'weiter'; los1.dataset.id = 'weiter'; los1.textContent = (w.gut ? 'Weiter: Welle ' : 'Nochmal: Welle ') + bau.welle; los1.onclick = () => los(); t.append(los1); t.querySelector('.regal').scrollTop = hoehe; (wieder && t.querySelector(`[data-id="${wieder}"]`) || los1).focus({ preventScroll: true });
}
function nimmWare(o) { if (!kaufe(bau, o)) return Ton.effekt('nein'); sp.k = kennwerte(bau); if (o.art === 'w' && !o.stufe) for (const s of sp.spieler.values()) s.waffe = bau.waffe; merke(); Ton.effekt('kauf'); ladenNeu(o.art + '-' + o.id); melde(true); }
// Draufhalten kauft weiter, ob mit Handy, Maus oder Controller
let kaufHalt = null, padKauf = false; const halten = new Map(); $('tafel').addEventListener('pointerdown', (e) => { kaufHalt = [e.clientX / innerWidth, e.clientY / innerHeight]; }); $('tafel').addEventListener('pointermove', (e) => { if (kaufHalt) kaufHalt = [e.clientX / innerWidth, e.clientY / innerHeight]; }); for (const a of ['pointerup', 'pointercancel']) addEventListener(a, () => (kaufHalt = null));
function dauerkauf(dt) {
  if (zustand !== 'laden' || $('tafel').classList.contains('warte')) return halten.clear(); const l = [], j = performance.now(); if (kaufHalt) l.push(['maus', knopfBei(...kaufHalt)]); if (padKauf) l.push(['pad', document.activeElement]); for (const [p, g] of geraete) if (g.haelt && j - g.zuletzt < 400) l.push([p, knopfBei(g.x, g.y)]);
  const r = $('tafel').querySelector('.regal'), q = r.getBoundingClientRect(); for (const g of geraete.values()) { const x = g.x * innerWidth, y = g.y * innerHeight; if (g.kal || x < q.left || x > q.right) continue; const rand = Math.min(70, q.height * .16); if (y > q.bottom - rand && y < q.bottom + 25) r.scrollTop += dt * 420; else if (y < q.top + rand && y > q.top - 12) r.scrollTop -= dt * 420; } // Handys blättern, indem sie auf den Rand zielen
  for (const id of [...halten.keys()]) if (!l.some((q) => q[0] === id)) halten.delete(id);
  for (const [id, b] of l) { const was = b?.dataset?.id, h = halten.get(id); if (!was || !b.classList.contains('ware') || b.classList.contains('teuer')) { halten.delete(id); continue; } if (!h || h.was !== was) { halten.set(id, { was, t: .45 }); continue; } if ((h.t -= dt) <= 0) { h.t = .11; b.click(); } }
}
function welleVorbei() { const welle = bau.welle; letzteWelle = { welle, ...abschluss(sp) }; merke(); zustand = 'laden'; tafelNeu(); sperre(900); melde(true); }
const sperre = (ms) => { $('tafel').classList.add('warte'); setTimeout(() => $('tafel').classList.remove('warte'), ms); }; // kurz sperren: Alle spritzen noch wild herum
function sicher(text, f) { $('tafel').innerHTML = `<h2>${text}</h2>`; knoepfe([['Ja', f], ['Nein', tafelNeu, 'leise']]); }
function los() {
  Ton.start(); Ton.wellen(true); const alt = sp; sp = neuesSpiel(Bild.rahmen(), bau, Math.max(1, geraete.size)); Bild.leer(); for (const p of geraete.keys()) stand(sp, p); if (!sp.spieler.size) stand(sp, 'ich');
  if (!alt.titel) for (const [p, s] of sp.spieler) { const a = alt.spieler.get(p); if (a) { s.flut = a.flut; if (bau.w[a.waffe]) s.waffe = a.waffe; } } // Ladung und Waffe nimmt man mit
  zustand = 'spiel'; document.activeElement?.blur(); tafelNeu(); melde(true);
}
function spritzeAn() {
  Ton.start(); zustand = 'spiel'; document.activeElement?.blur(); try { window.CoMsoleGeraet?.drehsperre(0); } catch { /* egal */ } wach();
  Spritze.an((x, y) => runde.sende({ k: 'b', a: [rund(x), rund(y)] }, schirmPlatz ?? undefined), (s) => { if (s !== 'warte' && s !== 'aus') runde.sende({ k: 'kal', n: { ecke1: 1, ecke2: 2 }[s] || 0 }, schirmPlatz ?? undefined); }, () => runde.sende({ k: 'f' }, schirmPlatz ?? undefined), (r) => runde.sende({ k: 'w', d: r }, schirmPlatz ?? undefined)); tafelNeu();
}
function zumTitel() { if (binSchirm()) { merke(); sp = neuesSpiel(Bild.rahmen()); Bild.leer(); Ton.wellen(false); } else { runde.sende({ k: 'weg' }); Spritze.aus(); try { window.CoMsoleGeraet?.drehsperre(null); } catch { /* egal */ } } zustand = 'titel'; tafelNeu(); melde(true); }
function menueUm() { if (zustand === 'spiel' || zustand === 'laden') { davor = zustand; zustand = 'pause'; taste.clear(); mausHaelt = false; Spritze.los(); } else if (zustand === 'pause') zustand = davor; else return; tafelNeu(); melde(true); }
$('menueKnopf').onclick = menueUm;
let wachS = null; function wach() { try { navigator.wakeLock && !wachS && navigator.wakeLock.request('screen').then((w) => { wachS = w; w.addEventListener('release', () => (wachS = null)); }).catch(() => {}); } catch { /* egal */ } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && zustand === 'spiel' && !binSchirm()) wach(); });

// ---------- Schleife ----------
const rund = (v) => Math.round(v * 1e4) / 1e4; let gesendet = 0, uhr = 0, gemeldet = 0;
function melde(sofort) { // Stand an die Handys
  if (!mehrere() || !binSchirm()) return; const s0 = superName().slice(0, -1);
  for (const p of geraete.keys()) { const s = sp.spieler.get(p), w = sp.k.waffe(s ? s.waffe : bau.waffe), d = { k: 'st', z: zustand, p: s ? zahlKurz(s.punkte) : '0', f: s ? rund(s.flut) : 0, w: w.id, t: rund(w.takt * (sp.rausch.tempo > 0 ? 2 : 1)), n0: w.name, s0, v: besitzt(bau).length, g: sp.allevoll ? 1 : 0 }; sofort ? runde.sende(d, p) : runde.funke(d, p); }
}
function kreuze() {
  const l = [], jetzt = performance.now(), zus = sp.gemein ? 'Reiß mit!' : sp.allevoll ? 'Alle zusammen reißen!' : '', flut = (id) => (zustand === 'spiel' && sp.spieler.get(id)?.flut) || 0; for (const [p, g] of geraete) if (!g.kal) l.push({ id: p, x: g.x, y: g.y, haelt: zustand === 'spiel' && g.haelt && jetzt - g.zuletzt < 400, flut: flut(p), farbe: farbeVon(p), name: nameVon(p), tipp: zus || superName() + ' Handy nach hinten reißen' });
  if (zustand === 'spiel' && (eigen.maus || eigen.gezeigt > sp.zeit - 1) && (!geraete.size || eigen.gezeigt > sp.zeit - 2.5)) l.push({ id: 'ich', x: eigen.x, y: eigen.y, haelt: eigen.haelt, flut: flut('ich'), farbe: '#ffffff', name: '', tipp: touch ? '' : zus || eigen.tipp, ruhig: !eigen.maus });
  return l;
}
function schritt(dt) {
  uhr += dt; lies(dt);
  if (!binSchirm()) {
    Spritze.schritt(dt); gesendet += dt; const z = Spritze.z; if (zustand === 'spiel' && z.stufe === 'an' && gesendet > .033) { gesendet = 0; runde.funke({ k: 'z', a: [rund(z.x), rund(z.y)], h: z.haelt ? 1 : 0 }, schirmPlatz ?? undefined); } return;
  }
  const j = performance.now(); for (const g of geraete.values()) { const a = 1 - Math.exp(-dt / .028); g.x += (g.zx - g.x) * a; g.y += (g.zy - g.y) * a; }
  for (const s of sp.spieler.values()) s.von = reihe(s.id);
  { const r = Bild.rahmen(); sp.vw = r.vw; sp.oben = r.oben; } dauerkauf(dt); if (zustand !== 'pause') { const l = kreuze().filter((k) => !k.ruhig); if (zustand === 'titel') { sp.zeit += dt; umher(dt, l); } else { spielSchritt(sp, dt, l); if (zustand === 'spiel' && sp.aus > 1.5 && !sp.supers.some((f) => f.leute)) welleVorbei(); } ereignisse(); }
  if (touch) { const s = zustand === 'spiel' && sp.spieler.get('ich'); $('flut').hidden = !(s && s.flut >= 1); $('waffe').hidden = !(s && besitzt(bau).length > 1); if (s) { const n = sp.k.waffe(s.waffe).name + ' ›', f = superName(); if ($('waffe').textContent !== n) $('waffe').textContent = n; if ($('flut').textContent !== f) $('flut').textContent = f; } }
  if (zustand !== 'spiel') { const treff = new Set(kreuze().map((k) => knopfBei(k.x, k.y))); for (const b of $('tafel').querySelectorAll('button')) b.classList.toggle('ziel', treff.has(b)); }
  if ((gemeldet += dt) > .4) { gemeldet = 0; melde(false); }
}
let umherUhr = 0; function umher(dt, l) { // Titelbild: ein paar Möwen fliegen herum
  if ((umherUhr -= dt) <= 0 && sp.voegel.length < 9) { umherUhr = .7; neueMoewe(sp, 'flug', Math.random() < .5 ? [wahl(['topf', 'jet', 'ninja', 'panzer', 'laser', 'zombie'])] : []); } spielSchritt(sp, dt, l); sp.ereignisse.length = 0;
}
function zeichne(dt) {
  if (!binSchirm()) { Bild.groesse(); Spritze.male(Bild.x, Bild.dpr, uhr, farbeVon(runde.ich), nameVon(runde.ich), schirmPlatz !== null); Bild.maleKreuze([], []); return; }
  const k = kreuze(), leute = [...sp.spieler.values()].map((s) => ({ id: s.id, name: nameVon(s.id), punkte: s.punkte, farbe: farbeVon(s.id) }));
  const ich = sp.spieler.get('ich'); Bild.male(sp, { farbe: farbeVon, dt: zustand === 'pause' ? 0 : dt, anzeige: zustand === 'titel' ? null : leute, waffe: ich && !touch && zustand === 'spiel' ? sp.k.waffe(ich.waffe).name : '' });
  const scheiben = []; for (const [p, g] of geraete) if (g.kal) { const [x, y] = Spritze.ECKEN[g.kal - 1]; scheiben.push({ x, y, farbe: farbeVon(p), name: nameVon(p) }); } Bild.maleKreuze(k, scheiben, k.length > 1);
}
let letzte = 0;
function bild(t) { if (letzte) Bild.tempo((t - letzte) / 1000); const dt = Math.min(.05, (t - letzte) / 1000 || .016); letzte = t; const n = Math.max(1, Math.ceil(dt / .0168)); for (let i = 0; i < n; i++) schritt(dt / n); zeichne(dt); requestAnimationFrame(bild); }

if (frage.has('bild')) { // Kartenbild für die Presse
  $('deck').hidden = true; const stell = () => {
    const b = neuerBau(); Object.assign(b, { welle: 47, w: { spritze: 1, minigun: 12, rakete: 1 }, waffe: 'minigun', a: { krabben: 12, mg: 3, tesla: 3 } }); sp = neuesSpiel(Bild.rahmen(), b, 1); sp.vor = 0; sp.zeit = 3; const O = sp.oben, W = sp.vw, s = stand(sp, 'ich'); s.von = .3;
    const v = (art, extras, mehr) => { const q = neueMoewe(sp, art, extras, { boss: mehr.boss }); if (q) Object.assign(q, { t: 1, phase: 1.3, dreh: 0, r: 1, blick: [-.3, .6], tiefe: 2, gross: 1 }, mehr); return q; };
    v('flug', ['jet', 'topf'], { x: W * .2, y: O + 520, gross: 1.5, dreh: .1 }); v('flug', ['panzer'], { x: W * .8, y: O + 620, r: -1, gross: 1.5 }); v('flug', ['laser', 'ninja'], { x: W * .74, y: O + 300, r: -1, gross: 1.25, phase: 3.5 }); v('flug', ['koenig'], { x: W * .36, y: O + 250, gross: 1.15, phase: 4.6 }); const d = v('dieb', [], { x: W * .55, y: O + 830, stufe: 'weg', ladung: 1, sorte: 'dieb', gross: 1.45, phase: 2.2 }); if (d) d.ufo = false;
    sp.broetchen = 5; const zx = W * .74, zy = O + 520; s.win = Math.atan2(zy - H - 30, zx - s.von * W); s.zuck = 1; sp.anlagen.tesla.win = sp.anlagen.mg.win = -1; const [mx, my] = muendung(sp, s); for (let i = 0; i < 3; i++) Bild.spur('kugel', mx, my, zx + i * 40 - 40, zy + i * 30, 1.8); Bild.pilz(W * .14, 640, 300); Bild.bumm('rakete', W * .87, O + 480, 170); Bild.male(sp, { dt: .035 }); Bild.male(sp, { dt: .02, waffeNur: true }); Bild.maleKreuze([{ id: 1, x: .74, y: .37, flut: .7, farbe: '#ffffff', name: '' }], []);
  }; stell(); addEventListener('resize', stell);
} else { if (mehrere()) suche(); tafelNeu(); requestAnimationFrame(bild); }
