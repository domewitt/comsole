// Ablauf, Anzeige und Steuerung. Gerechnet wird in sim.js, gezeichnet in darsteller.js.
import * as THREE from '../three.module.min.js';
import * as S from './sim.js';
import { ARTEN, PLAETZE, LINIEN, ZWEIGNAMEN, GEGNER, WELLEN, STUFEN, HELDEN, turmWerte } from './daten.js';
import { baueWelt, Blick, hoehe, FEST } from './welt.js';
import { Darsteller } from './darsteller.js';
import { turmFigur, wesenFigur, maleRune } from './figuren.js';
import * as Ton from './ton.js';

const $ = (s) => document.querySelector(s), such = new URLSearchParams(location.search);
const LADEN = 'runenwacht';
const lies = () => { try { return JSON.parse(localStorage.getItem(LADEN)) || {}; } catch { return {}; } };
const akte = { v: 1, klasse: 'magierin', stufe: 1, ton: true, musik: true, rekorde: {}, gelernt: 0, stand: null, ...lies() };
if (!HELDEN[akte.klasse]) akte.klasse = 'magierin';
if (!STUFEN[akte.stufe]) akte.stufe = 1;
const sichere = () => { try { localStorage.setItem(LADEN, JSON.stringify(akte)); } catch { /* voll oder gesperrt */ } };
if (window.parent !== window && matchMedia('(hover: hover) and (pointer: fine)').matches) document.body.classList.add('eingebettet'); // Platz für den Pausenknopf der CoMsole

// ---------- Bildchen aller Modelle, einmal beim Start gerendert ----------
const bilder = {};
function macheBilder() {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new THREE.Scene(), k = new THREE.PerspectiveCamera(24, 1, 0.1, 50), kiste = new THREE.Box3(), m = new THREE.Vector3(), g = new THREE.Vector3();
  r.setSize(150, 150); s.add(new THREE.HemisphereLight('#dce8ff', '#6a5a48', 2.2)); const l = new THREE.DirectionalLight('#fff0d0', 3); l.position.set(-3, 5, 5); s.add(l);
  const foto = (name, o, dreh) => {
    o.rotation.y = dreh; s.add(o); kiste.setFromObject(o).getCenter(m); kiste.getSize(g);
    const w = Math.max(g.y, g.x * 0.9, g.z * 0.8) * 2.35 + 0.25; k.position.set(m.x, m.y + w * 0.3, m.z + w); k.lookAt(m); r.render(s, k); bilder[name] = r.domElement.toDataURL(); s.remove(o);
  };
  for (const [l2, d] of Object.entries(LINIEN)) { foto(l2 + 0, turmFigur(l2, 0), 0.5); foto(l2 + 1, turmFigur(l2, 1), 0.5); for (const z of d.zweige) for (const st of [2, 3]) foto(l2 + st + z, turmFigur(l2, st, z), 0.6); }
  for (const a of [...Object.keys(GEGNER), ...Object.keys(HELDEN)]) foto(a, wesenFigur(a), 0.45);
  r.dispose(); r.forceContextLoss();
}
const turmBild = (l, st, z) => bilder[l + st + (st > 1 ? z : '')];

// ---------- Bühne ----------
macheBilder();
const maler = new THREE.WebGLRenderer({ canvas: $('#leinwand'), antialias: true, powerPreference: 'high-performance' });
maler.shadowMap.enabled = true; maler.shadowMap.type = THREE.PCFSoftShadowMap;
const szene = new THREE.Scene(), welt = baueWelt(szene), blick = new Blick(), bild = new Darsteller(szene, welt, blick.kamera);
let guete = Math.min(2, devicePixelRatio || 1), B = 1, H = 1;
const rand = () => { const c = getComputedStyle($('#sicher')), p = (k) => parseFloat(c['padding' + k]) || 0; return { oben: p('Top'), rechts: p('Right'), unten: p('Bottom'), links: p('Left') }; };
function groesse() {
  B = innerWidth || 1; H = innerHeight || 1; const r = rand();
  maler.setPixelRatio(guete); maler.setSize(B, H, false);
  const hoch = H > B * 1.05;
  blick.passe(B, H, { oben: r.oben + (hoch ? 58 : 30), unten: r.unten + (hoch ? 78 : 40), links: r.links + 4, rechts: r.rechts + 4 });
  if (wahl) stelleRing(); kleinkarteStellen();
}
addEventListener('resize', groesse);

// ---------- Zustand ----------
let sp = null, ort = 'titel', angehalten = false, tempo = 1, wahl = null, zeigerArt = 'zeiger', nahPlatz = -1;
const stick = { x: 0, y: 0 }, tasten = new Set();
const letztes = {};
const setze = (el, text) => { if (letztes[el] !== text) { letztes[el] = text; $(el).textContent = text; return true; } return false; };

function zeigeNur(id) { for (const s of ['titel', 'wissen', 'menue', 'ende']) $('#' + s).hidden = s !== id; $('#spiel').hidden = ort !== 'spiel'; fokusWeg(); if (id && zeigerArt !== 'zeiger') fokusErst(); }
function starte(stand) {
  bild.leere(); sp = stand || S.neuesSpiel(akte.klasse, akte.stufe); ort = 'spiel'; angehalten = false; wahl = null; schliesseRing(); $('#texte').replaceChildren(); $('#ruf').hidden = true;
  if (!stand) { akte.stand = null; sichere(); }
  const h = HELDEN[sp.klasse]; $('#heldTafel img').src = bilder[sp.klasse]; $('#heldTafel b').textContent = h.titel;
  document.querySelectorAll('.kraft').forEach((k, i) => { const f = h.faehigkeiten[i]; k.innerHTML = `<svg viewBox="0 0 40 40">${KRAFTBILD[f.id]}</svg><u>${i ? 'E' : 'Q'}</u><span class="warte" hidden></span>`; k.title = f.name + ': ' + f.text; k.setAttribute('aria-label', f.name); });
  for (const k in letztes) delete letztes[k];
  blick.zoom = blick.hoch ? 0.6 : H < 480 ? 0.55 : 0.68; blick.zoome(1); blick.folge(sp.held.x - 4, sp.held.z, 1); wellenZeichen = ''; zeigeNur(null); welleKnopf();
}
function merkeStand() { if (sp && sp.phase === 'bauen') { akte.stand = JSON.parse(JSON.stringify({ ...sp, gegner: [], geschosse: [], zonen: [], schlange: [], ereignisse: [], held: { ...sp.held, ziel: null } })); sichere(); } }
function zumTitel() { ort = 'titel'; angehalten = false; schliesseRing(); if (!sp || sp.phase === 'ende') buehnenbild(); blick.zoom = 0.6; blick.zoome(1); blick.folge(-4, 1, 1); baueTitel(); zeigeNur('titel'); }
function buehnenbild() { // Hintergrund im Titel: eine kleine, fertige Verteidigung
  bild.leere(); sp = S.neuesSpiel(akte.klasse, 1); sp.gold = 99999;
  for (const [p, l, z] of [[9, 'feuer', 'sonne'], [12, 'frost', 'gletscher'], [15, 'chaos', 'seuche'], [18, 'blitz', 'tesla'], [21, 'bogen', 'belagerung'], [24, 'chaos', 'fluch']]) { S.bauen(sp, p, l); S.ausbauen(sp, p); S.ausbauen(sp, p, z); S.ausbauen(sp, p, z); }
}

// ---------- Titel ----------
function baueTitel() {
  $('#heldenWahl').replaceChildren(...Object.entries(HELDEN).map(([id, h]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'stein' + (akte.klasse === id ? ' an' : ''); b.innerHTML = `<img src="${bilder[id]}" alt="">${h.name}`; b.onclick = () => { akte.klasse = id; sichere(); Ton.spiele('klick'); if (ort === 'titel' && sp) sp.klasse = id; auffrischen(); }; b.dataset.held = id; return b; }));
  $('#stufenWahl').replaceChildren(...STUFEN.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.stufe = i; b.className = 'stein'; b.onclick = () => { akte.stufe = i; sichere(); Ton.spiele('klick'); auffrischen(); }; return b; }));
  const auffrischen = () => {
    const h = HELDEN[akte.klasse];
    document.querySelectorAll('#heldenWahl button').forEach((b) => b.classList.toggle('an', b.dataset.held === akte.klasse));
    $('#heldText').innerHTML = `<b>${h.titel}</b><br>${h.text} ${h.bonusText}.<br><span>${h.faehigkeiten.map((f) => f.name).join(' und ')}</span>`;
    document.querySelectorAll('#stufenWahl button').forEach((b, i) => { const r = akte.rekorde[i]; b.classList.toggle('an', i === akte.stufe); b.innerHTML = `${STUFEN[i].name}<small>${r ? (r.sieg ? 'Gehalten, ' + r.herzen + ' Leben' : 'Bis Welle ' + r.welle) : 'Noch offen'}</small>`; });
  };
  auffrischen();
  const w = $('#weiter'); w.hidden = !akte.stand; if (akte.stand) w.textContent = `Weiter ab Welle ${akte.stand.welle + 1} (${HELDEN[akte.stand.klasse].name}, ${STUFEN[akte.stand.stufe].name})`;
  $('#neu').classList.toggle('erst', !akte.stand);
}
$('#weiter').onclick = () => { Ton.spiele('klick'); starte(JSON.parse(JSON.stringify(akte.stand))); };
$('#neu').onclick = () => { Ton.spiele('klick'); starte(); };
$('#wissenKnopf').onclick = () => { Ton.spiele('klick'); zeigeWissen('titel'); };
let wissenZurueck = 'titel';
function zeigeWissen(zurueck) {
  wissenZurueck = zurueck;
  const proz = (v) => Math.round(Math.abs(v) * 100) + ' %';
  const gegner = Object.entries(GEGNER).map(([id, g]) => { const gut = [], schlecht = []; if (g.ruestung >= 0.2) schlecht.push('Rüstung ' + proz(g.ruestung)); for (const [a, v] of Object.entries(g.res)) (v < 0 ? gut : schlecht).push(ARTEN[a].name + ' ' + proz(v)); return `<div><img src="${bilder[id]}" alt=""><p><b>${g.name}</b>${gut.length ? `<span class="gut">Anfällig: ${gut.join(', ')}</span>` : ''}${schlecht.length ? `<span class="schlecht">Widersteht: ${schlecht.join(', ')}</span>` : ''}${g.heilt ? '<span>Heilt andere um sich herum</span>' : ''}${g.regen ? '<span>Heilt sich selbst, außer er brennt</span>' : ''}</p></div>`; });
  const tuerme = Object.entries(LINIEN).map(([id, l]) => `<h3>${l.name} (${ARTEN[l.art].name})</h3><div class="gitter">${[[0], [1], ...l.zweige.flatMap((z) => [[2, z], [3, z]])].map(([st, z]) => { const w = turmWerte(id, st, z); return `<div><img src="${turmBild(id, st, z)}" alt=""><p><b>${w.name}</b><span>${z ? 'Weg ' + ZWEIGNAMEN[z] + ', ' : ''}${w.kosten} Gold</span><span>${w.text}</span></p></div>`; }).join('')}</div>`);
  $('#wissenText').innerHTML = `<h3>Kombinationen</h3><div class="gitter">
    <div><img src="${bilder.frost1}" alt=""><p><b>Zerschmettert</b><span>Gefrorene Gegner mit Bogen oder Schwert treffen: 2,2-facher Schaden, Splitter treffen die Nachbarn.</span></p></div>
    <div><img src="${bilder.blitz1}" alt=""><p><b>Leitfähig</b><span>Blitz auf kalte Gegner: anderthalbfacher Schaden und kurz betäubt.</span></p></div>
    <div><img src="${bilder.chaos1}" alt=""><p><b>Verpuffung</b><span>Feuer auf Vergiftete: Das restliche Gift explodiert auf einmal.</span></p></div></div>
    <h3>Die Horde</h3><div class="gitter">${gegner.join('')}</div>${tuerme.join('')}
    <h3>Steuerung</h3><p>Handy und Maus: Runenkreis antippen und bauen, auf den Boden tippen schickt den Helden dorthin. Ziehen verschiebt die Karte, zwei Finger oder Mausrad zoomen, die kleine Karte springt.<br>Controller: Stick bewegt den Helden, A baut am nächsten Runenkreis, X und Y Fähigkeiten, RB Welle rufen, LB Tempo, LT und RT zoomen, START Menü.<br>Tastatur: Pfeile oder WASD, Leertaste baut, Q und E Fähigkeiten, N Welle rufen, F Tempo, + und − zoomen, Esc Menü.</p>`;
  zeigeNur('wissen'); $('#wissenText').scrollTop = 0;
}
$('#wissenZu').onclick = () => { Ton.spiele('klick'); zeigeNur(wissenZurueck); };

// ---------- Spielmenü und Ende ----------
function oeffneMenue() { if (ort !== 'spiel' || sp.phase === 'ende') return; schliesseRing(); angehalten = true; tasten.clear(); const zt = $('#menue [data-tun=titel]'); if (sp.phase === 'welle') zt.dataset.frage = 'Diese Welle aufgeben?'; else delete zt.dataset.frage; $('#menueText').textContent = `Welle ${sp.welle + 1} von ${WELLEN.length}, ${STUFEN[sp.stufe].name}. Gesichert wird nach jeder Welle.`; zeigeNur('menue'); }
function schliesseMenue() { entfrage(); angehalten = false; zeigeNur(null); }
$('#menueKnopf').onclick = () => { Ton.spiele('klick'); oeffneMenue(); };
document.querySelectorAll('[data-tun]').forEach((b) => { b.onclick = () => {
  Ton.spiele('klick');
  if (b.dataset.frage && !b.classList.contains('frage')) { b.dataset.text = b.textContent; b.textContent = b.dataset.frage; b.classList.add('frage'); return; }
  const t = b.dataset.tun; if (t === 'weiter') schliesseMenue(); else if (t === 'kunde') zeigeWissen('menue'); else if (t === 'neu') { if (sp) { akte.klasse = sp.klasse; akte.stufe = sp.stufe; } starte(); } else zumTitel();
  entfrage();
}; });
const entfrage = () => document.querySelectorAll('.frage').forEach((b) => { b.classList.remove('frage'); b.textContent = b.dataset.text; });
function schalterZeigen() { document.querySelectorAll('[data-schalter]').forEach((b) => { const s = b.dataset.schalter; b.textContent = (s === 'ton' ? 'Töne ' : 'Musik ') + (akte[s] ? 'an' : 'aus'); }); Ton.stelleEin({ ton: akte.ton, musik: akte.musik }); }
document.querySelectorAll('[data-schalter]').forEach((b) => { b.onclick = () => { akte[b.dataset.schalter] = !akte[b.dataset.schalter]; sichere(); schalterZeigen(); Ton.spiele('klick'); }; });
function ende() {
  schliesseRing(); akte.stand = null;
  const alt = akte.rekorde[sp.stufe], neu = { sieg: sp.sieg, welle: Math.min(WELLEN.length, sp.welle + 1), herzen: sp.herzen }, besser = !alt || (neu.sieg && !alt.sieg) || (neu.sieg === !!alt.sieg && (neu.welle > alt.welle || (neu.sieg && neu.herzen > alt.herzen)));
  if (besser) akte.rekorde[sp.stufe] = neu; sichere();
  $('#ende h2').textContent = sp.sieg ? 'Die Festung steht' : 'Die Festung ist gefallen'; $('#ende p').textContent = sp.sieg ? `Morgax ist besiegt. ${STUFEN[sp.stufe].name} geschafft.` : `In Welle ${sp.welle + 1} brach die Horde durch.`;
  if (besser && alt) $('#ende p').textContent += ' Neuer Rekord!';
  $('#endeWerte').innerHTML = `<div><b>${sp.getoetet}</b><span>besiegt</span></div><div><b>${sp.herzen}</b><span>Leben übrig</span></div><div><b>${sp.held.stufe}</b><span>Heldenstufe</span></div>`;
  Ton.spiele(sp.sieg ? 'sieg' : 'verloren'); setTimeout(() => { if (ort === 'spiel' && sp.phase === 'ende') zeigeNur('ende'); }, 1100);
}

// ---------- Anzeige ----------
const KRAFTBILD = {
  erdspalter: '<path d="M20 4v14M12 10l8 8 8-8M5 27l8-4 5 5 4-6 6 7 7-3M11 36l4-5M27 36l-3-4"/>', schrei: '<path d="M6 16v8l7 1 13 8V7l-13 8zM31 13q5 7 0 14M13 25l2 9"/>', pfeilregen: '<path d="M11 5v20M6 20l5 6 5-6M23 9v20M18 24l5 6 5-6M33 4v15M29 15l4 5 4-5"/>', netz: '<path d="M20 5 34 20 20 35 6 20zM13 12l14 15M27 12 13 27M20 5v30M6 20h28"/>',
  meteor: '<circle cx="14" cy="27" r="8"/><path d="M19 19 33 5M24 25 36 15M11 17 19 6"/>', nova: '<path d="M20 4v32M6 12l28 16M34 12 6 28M15 7l5 5 5-5M15 33l5-5 5 5"/>', wolke: '<path d="M11 28a7 7 0 0 1 1-14 9 9 0 0 1 17 1 7 7 0 0 1 0 13zM14 34h.1M21 33h.1M27 35h.1"/>', sturm: '<path d="M23 3 10 22h9l-3 15 14-20h-9zM5 9q4-4 8-2M27 34q6 0 8-6"/>',
};
document.querySelectorAll('.kraft').forEach((k, i) => { k.onclick = () => kraft(i); });
function kraft(i) { if (ort !== 'spiel' || angehalten) return; if (!S.faehigkeit(sp, i)) Ton.spiele('nein'); }
let wellenZeichen = '';
function welleKnopf() {
  const el = $('#welle'); if (sp.welle >= WELLEN.length) return;
  const laeuft = sp.phase === 'welle', rest = sp.gegner.length + sp.schlange.length, z = sp.welle + (laeuft ? 'l' : 'b');
  if (z !== wellenZeichen) {
    wellenZeichen = z; el.classList.toggle('laeuft', laeuft); el.classList.toggle('bereit', !laeuft);
    const n = new Map(); for (const [a, k] of WELLEN[sp.welle]) n.set(a, (n.get(a) || 0) + k);
    el.querySelector('.wer').innerHTML = [...n].map(([a, k]) => `<span title="${GEGNER[a].name}"><img src="${bilder[a]}" alt="${GEGNER[a].name}">${k}</span>`).join('');
  }
  const text = laeuft ? `Noch ${rest}` : sp.countdown > 0 ? `Welle ${sp.welle + 1} rufen +${Math.ceil(sp.countdown)} Gold` : `Welle ${sp.welle + 1} rufen`;
  if (letztes.w !== text) { letztes.w = text; el.querySelector('.zeile').textContent = innerWidth < 480 && !laeuft ? `Welle ${sp.welle + 1} rufen` : text; }
  el.querySelector('.uhr').style.width = laeuft ? '0' : sp.countdown / 18 * 100 + '%';
}
$('#welle').onclick = () => rufeWelle();
function rufeWelle() { if (ort === 'spiel' && !angehalten && S.welleRufen(sp)) { schliesseRing(); if (akte.gelernt === 2) { akte.gelernt = 3; sichere(); } } }
$('#tempo').onclick = () => { tempo = tempo % 3 + 1; $('#tempo').textContent = tempo + '×'; $('#tempo').classList.toggle('schnell', tempo > 1); Ton.spiele('klick'); };
function ruf(text, klein = '') { const r = $('#ruf'); r.innerHTML = ''; r.append(text); if (klein) { const s = document.createElement('small'); s.textContent = klein; r.append(s); } r.hidden = false; r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; }
$('#ruf').onanimationend = () => { $('#ruf').hidden = true; };

const v3 = new THREE.Vector3(), texte = [], textZeit = {};
const aufSchirm = (x, y, z) => { v3.set(x, y, z).project(blick.kamera); return { x: (v3.x + 1) / 2 * B, y: (1 - v3.y) / 2 * H }; };
function schwebText(text, x, z, farbe, abstand = 0.5) {
  if (bild.zeit - (textZeit[text] ?? -9) < abstand || texte.length > 14) return; textZeit[text] = bild.zeit;
  const el = document.createElement('span'); el.textContent = text; el.style.color = farbe; $('#texte').append(el); texte.push({ el, x, z, alter: 0 });
}
function texteZeigen(dt) { for (let i = texte.length - 1; i >= 0; i--) { const t = texte[i]; t.alter += dt; if (t.alter > 1.1 || !t.el.isConnected) { t.el.remove(); texte.splice(i, 1); continue; } const p = aufSchirm(t.x, hoehe(t.x, t.z) + 1.2 + t.alter * 0.9, t.z); t.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; t.el.style.opacity = Math.min(1, (1.1 - t.alter) * 3); } }

function anzeige(dt) {
  if (setze('#wHerz b', String(sp.herzen))) { const w = $('#wHerz'); w.classList.remove('zuckt'); void w.offsetWidth; w.classList.add('zuckt'); }
  setze('#wGold b', String(Math.floor(sp.gold))); setze('#wWelle b', Math.min(WELLEN.length, sp.welle + 1) + '/' + WELLEN.length);
  setze('#heldTafel span', String(sp.held.stufe)); $('#heldTafel em').style.width = Math.min(100, sp.held.erfahrung / S.heldBedarf(sp.held.stufe) * 100) + '%';
  document.querySelectorAll('.kraft').forEach((k, i) => { const w = sp.held.warte[i], el = k.querySelector('.warte'), t = w > 0 ? String(Math.ceil(w)) : ''; if (el.textContent !== t) { el.textContent = t; el.hidden = !t; k.classList.toggle('da', !t); } });
  welleKnopf();
  const boss = sp.gegner.find((g) => GEGNER[g.art].boss); $('#boss').hidden = !boss; if (boss) { setze('#boss b', GEGNER[boss.art].name); $('#boss div i').style.width = Math.max(0, boss.leben / boss.max * 100) + '%'; }
  // Drei Schritte zum Lernen, danach nie wieder
  if (akte.gelernt === 0 && sp.tuerme.some(Boolean)) akte.gelernt = 1;
  if (akte.gelernt === 1 && (sp.held.ziel || sp.held.geht)) akte.gelernt = 2;
  const z = zeigerArt === 'zeiger', h = wahl || sp.phase === 'ende' ? '' : akte.gelernt === 0 ? (z ? 'Tippe auf einen Runenkreis am Weg und baue einen Turm.' : 'Lauf zu einem Runenkreis und baue mit A oder Leertaste.') : akte.gelernt === 1 ? (z ? 'Tippe auf den Boden: Dein Held läuft hin und kämpft mit.' : 'Bewege den Helden mit Stick oder Pfeiltasten.') : akte.gelernt === 2 && sp.phase === 'bauen' ? 'Baue weiter, solange das Gold reicht. Dann ruf unten die Welle.' : '';
  if (setze('#hinweis', h)) $('#hinweis').hidden = !h;
  if (wahl) ringPreise(); texteZeigen(dt);
}

// ---------- Ringmenü am Bauplatz ----------
function oeffneRing(platz) {
  const t = sp.tuerme[platz], glieder = [];
  if (!t) for (const [l, d] of Object.entries(LINIEN)) glieder.push({ linie: l, werte: d.stufen[0], stufe: 0, bild: turmBild(l, 0), preis: d.stufen[0].kosten, tun: () => S.bauen(sp, platz, l) });
  else { for (const a of S.ausbauten(t)) glieder.push({ linie: t.linie, werte: a.werte, stufe: t.stufe + 1, zweig: a.zweig, bild: turmBild(t.linie, t.stufe + 1, a.zweig), preis: a.werte.kosten, tun: () => S.ausbauen(sp, platz, a.zweig) }); glieder.push({ verkauf: true, preis: 0, tun: () => S.verkaufen(sp, platz) }); }
  wahl = { platz, glieder, an: -1 };
  const n = glieder.length, el = $('#ringMenue'); el.replaceChildren();
  glieder.forEach((g, i) => {
    g.winkel = !t ? -Math.PI / 2 + i / n * Math.PI * 2 : g.verkauf ? Math.PI / 2 : n === 2 ? -Math.PI / 2 : -Math.PI / 2 + (i ? 0.75 : -0.75);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'glied'; b.style.left = Math.cos(g.winkel) * 76 + 'px'; b.style.top = Math.sin(g.winkel) * 76 + 'px';
    b.innerHTML = g.verkauf ? `<svg viewBox="0 0 24 24" fill="none" stroke="#e9b84f" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M8.5 13.5 12 17l3.5-3.5"/></svg><b>+${S.verkaufswert(t)}</b>` : `<img src="${g.bild}" alt=""><b>${g.preis}</b>`;
    b.setAttribute('aria-label', g.verkauf ? 'Verkaufen' : g.werte.name); g.el = b;
    b.onpointerenter = (e) => { if (e.pointerType === 'mouse') waehleGlied(i); };
    b.onclick = (e) => { e.stopPropagation(); if (wahl?.an === i) nimmGlied(); else { Ton.spiele('klick'); waehleGlied(i); } };
    el.append(b);
  });
  el.hidden = false; $('#ruf').hidden = true; stelleRing(); Ton.spiele('klick');
  if (zeigerArt !== 'zeiger') waehleGlied(0); else infoZeigen();
}
function stelleRing() {
  const [x, z] = PLAETZE[wahl.platz], p = aufSchirm(x, 0.5, z), r = rand(), unten = p.y < H * 0.52, eng = H < 480;
  $('#ringMenue').style.left = Math.max(r.links + 116, Math.min(B - r.rechts - 116, p.x)) + 'px'; $('#ringMenue').style.top = Math.max(r.oben + 122, Math.min(H - r.unten - 122, p.y)) + 'px';
  const i = $('#info'); i.classList.toggle('unten', unten && !eng); i.classList.toggle('oben', !unten || eng);
  i.style.left = eng ? (p.x < B / 2 ? B - r.rechts - Math.min(360, B * 0.46) / 2 - 10 : r.links + Math.min(360, B * 0.46) / 2 + 10) + 'px' : '';
}
function schliesseRing() { wahl = null; $('#ringMenue').hidden = $('#info').hidden = true; bild.zeigeWahl(-1); }
function waehleGlied(i) { if (!wahl || wahl.an === i) return; wahl.an = i; wahl.glieder.forEach((g, k) => g.el.classList.toggle('an', k === i)); infoZeigen(); }
function nimmGlied() {
  const g = wahl?.glieder[wahl.an]; if (!g) return;
  if (!g.tun()) { Ton.spiele('nein'); const w = $('#wGold'); w.classList.remove('zuckt'); void w.offsetWidth; w.classList.add('zuckt'); return; }
  schliesseRing(); merkeStand();
}
function ringPreise() { for (const g of wahl.glieder) { const teuer = !g.verkauf && sp.gold < g.preis; if (g.teuer !== teuer) { g.teuer = teuer; g.el.classList.toggle('teuer', teuer); } } }
const zahl = (n) => (Math.round(n * 10) / 10).toLocaleString('de-DE');
function wirkung(w) { const l = []; if (w.brand) l.push(`Brand ${w.brand.dps}/s`); if (w.blutung) l.push(`Blutung ${w.blutung.dps}/s`); if (w.gift) l.push(`Gift ${w.gift.dps}/s, bis 6-fach`); if (w.kalt) l.push(`Bremst ${Math.round(w.kalt.bremse * 100)} %`); if (w.bruch) l.push(`Rüstung −${Math.round(w.bruch.anteil * 100)} %`); if (w.schock) l.push(`Schock +${Math.round(w.schock.mehr * 100)} %`); if (w.fluch) l.push(`Fluch +${Math.round(w.fluch.mehr * 100)} %`); if (w.betaeubt) l.push(`Betäubt ${zahl(w.betaeubt.dauer)} s`); if (w.ketten) l.push(`${w.ketten} Ziele`); return l; }
function infoZeigen() {
  const i = $('#info'), t = sp.tuerme[wahl.platz], g = wahl.glieder[wahl.an]; let w = g?.werte, linie = g?.linie, stufe = g?.stufe, zweig = g?.zweig, tipp = '';
  if (!g || g.verkauf) { if (t) { linie = t.linie; stufe = t.stufe; zweig = t.zweig; w = turmWerte(linie, stufe, zweig); tipp = g ? `Nochmal wählen verkauft für ${S.verkaufswert(t)} Gold.` : ''; } }
  else tipp = sp.gold < g.preis ? `Es fehlen ${Math.ceil(g.preis - sp.gold)} Gold.` : zeigerArt === 'zeiger' && !matchMedia('(hover: hover)').matches ? `Nochmal tippen ${t ? 'baut aus' : 'baut'}.` : '';
  if (!w) { bild.zeigeWahl(wahl.platz, 0); i.hidden = false; i.innerHTML = '<h3>Turm wählen</h3><p>Jede Rune steht für eine Schadensart.</p>'; return; }
  bild.zeigeWahl(wahl.platz, w.weite); const art = LINIEN[linie].art;
  i.innerHTML = `<h3><canvas width="40" height="40"></canvas>${w.name}<small>${zweig ? 'Weg ' + ZWEIGNAMEN[zweig] + ', ' : ''}Stufe ${stufe + 1}</small></h3><p>${w.text}</p><div class="werteReihe"><span>${ARTEN[art].name} <b>${w.schaden}</b></span><span>Schüsse/s <b>${zahl(1 / w.takt)}</b></span><span>Weite <b>${zahl(w.weite)}</b></span>${wirkung(w).map((q) => `<span><b>${q}</b></span>`).join('')}</div>${tipp ? `<p class="tipp">${tipp}</p>` : ''}`;
  maleRune(i.querySelector('canvas').getContext('2d'), linie, 5, 5, 30, ARTEN[art].farbe, 5); i.hidden = false;
}

// ---------- Ereignisse der Simulation ----------
function ereignisse() {
  for (const e of sp.ereignisse) {
    bild.ereignis(e, sp); if (ort === 'spiel') Ton.ereignis(e, e.art && GEGNER[e.art]?.boss);
    if (ort !== 'spiel') continue;
    if (e.was === 'kombo') schwebText(e.name, e.x, e.z, e.farbe, 0.7);
    else if (e.was === 'tot' && e.gold >= 9) schwebText('+' + e.gold, e.x, e.z, '#ffd86a', 0.15);
    else if (e.was === 'durch') schwebText('Durchbruch!', e.x, e.z, '#ff7a6a', 0.4);
    else if (e.was === 'aufstieg') schwebText('Stufe ' + e.stufe + '!', sp.held.x, sp.held.z, '#ffe07a');
    else if (e.was === 'welle') { const b = WELLEN[e.nr].map((g) => g[0]).filter((a) => GEGNER[a].boss); ruf(b.length ? GEGNER[b[b.length - 1]].name : 'Welle ' + (e.nr + 1), b.length ? 'führt Welle ' + (e.nr + 1) + ' an' : ''); }
    else if (e.was === 'geschafft') { ruf('Welle gehalten', '+' + (30 + (sp.welle - 1) * 5) + ' Gold'); merkeStand(); }
    else if (e.was === 'ende') ende();
  }
  sp.ereignisse.length = 0;
}

// ---------- Zeiger: tippen wählt, ziehen schiebt die Karte, zwei Finger oder Mausrad zoomen ----------
const strahl = new THREE.Raycaster(), zeiger = new THREE.Vector2(), ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), finger = new Map(), flaeche = $('#leinwand');
let gezogen = false, spanne = 0;
function platzBei(px, py) { let best = -1, d = Math.max(30, Math.min(50, B / 24)); PLAETZE.forEach(([x, z], i) => { for (const y of sp.tuerme[i] ? [0.1, 0.9, 1.7] : [0.1]) { const p = aufSchirm(x, y, z), q = Math.hypot(p.x - px, p.y - py); if (q < d) { d = q; best = i; } } }); return best; }
const zielen = (x, y) => { zeiger.set(x / B * 2 - 1, 1 - y / H * 2); strahl.setFromCamera(zeiger, blick.kamera); };
const aufKarte = (x, y) => { zielen(x, y); return strahl.ray.intersectPlane(ebene, new THREE.Vector3()); };
const mittePunkt = () => { const l = [...finger.values()]; return { x: l.reduce((s, p) => s + p.x, 0) / l.length, y: l.reduce((s, p) => s + p.y, 0) / l.length, w: l.length > 1 ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) : 0 }; };
flaeche.addEventListener('pointerdown', (e) => {
  if (ort !== 'spiel' || angehalten || sp.phase === 'ende') return;
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); try { flaeche.setPointerCapture(e.pointerId); } catch { /* egal */ }
  if (finger.size === 1) gezogen = false; else { gezogen = true; spanne = mittePunkt().w; }
});
flaeche.addEventListener('pointermove', (e) => {
  const f = finger.get(e.pointerId); if (!f) return;
  const vor = mittePunkt(); f.x = e.clientX; f.y = e.clientY; const nach = mittePunkt();
  if (!gezogen && Math.hypot(f.x - f.x0, f.y - f.y0) < 9) return; gezogen = true;
  const a = aufKarte(vor.x, vor.y), b = aufKarte(nach.x, nach.y); if (a && b) blick.schiebe(a.x - b.x, a.z - b.z);
  if (finger.size > 1 && nach.w > 10 && spanne > 10) { blick.zoome(spanne / nach.w); spanne = nach.w; }
  blick.stelle(); if (wahl) stelleRing();
});
flaeche.addEventListener('pointerup', (e) => { const war = finger.delete(e.pointerId); if (war && !gezogen && !finger.size && ort === 'spiel' && !angehalten) tippe(e.clientX, e.clientY); if (finger.size > 1) spanne = mittePunkt().w; });
flaeche.addEventListener('pointercancel', (e) => finger.delete(e.pointerId));
flaeche.addEventListener('wheel', (e) => { e.preventDefault(); if (ort !== 'spiel' || angehalten) return; const a = aufKarte(e.clientX, e.clientY); blick.zoome(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004)); blick.stelle(); const b = aufKarte(e.clientX, e.clientY); if (a && b) blick.schiebe(a.x - b.x, a.z - b.z); if (wahl) { blick.stelle(); stelleRing(); } }, { passive: false });
function tippe(x, y) {
  const p = platzBei(x, y);
  if (p >= 0 && p !== wahl?.platz) { oeffneRing(p); return; }
  if (wahl) { schliesseRing(); return; }
  zielen(x, y); const t = strahl.intersectObject(welt.boden)[0]; if (t) S.heldGehe(sp, t.point.x, t.point.z);
}

// ---------- Kleine Karte: zeigt alles, antippen springt dorthin ----------
const klein = $('#kleinkarte'), kk = klein.getContext('2d'), KB = 44, KT = 21;
let kleinBild = null, kleinZeit = 0;
const kleinOrt = (x, z) => (blick.hoch ? [(KT / 2 - z) / KT * klein.width, (x + KB / 2) / KB * klein.height] : [(x + KB / 2) / KB * klein.width, (z + KT / 2) / KT * klein.height]);
function kleinkarteStellen() {
  const eng = Math.min(B, H) < 480, l = eng ? 118 : 168, k = l * KT / KB; const [b, h] = blick.hoch ? [k, l] : [l, k];
  klein.style.width = b + 'px'; klein.style.height = h + 'px'; klein.width = Math.round(b * 2); klein.height = Math.round(h * 2);
  kleinBild = document.createElement('canvas'); kleinBild.width = klein.width; kleinBild.height = klein.height; const c = kleinBild.getContext('2d');
  c.fillStyle = '#2b3b30e0'; c.fillRect(0, 0, klein.width, klein.height); c.lineJoin = c.lineCap = 'round';
  for (const [d, f] of [[13, '#171c1a'], [8, '#a08d69']]) { c.lineWidth = d * l / 168; c.strokeStyle = f; c.beginPath(); for (let s = 0; s <= S.WEGLAENGE; s += 0.5) { const p = S.punktAufWeg(s); c.lineTo(...kleinOrt(p.x, p.z)); } c.stroke(); }
  c.fillStyle = '#6ff0dc'; const f = kleinOrt(FEST.x, FEST.z); c.fillRect(f[0] - 6, f[1] - 6, 12, 12);
}
function kleinkarteMalen() {
  kk.clearRect(0, 0, klein.width, klein.height); kk.drawImage(kleinBild, 0, 0);
  const punkt = (x, z, r, f) => { kk.fillStyle = f; kk.beginPath(); kk.arc(...kleinOrt(x, z), r, 0, 7); kk.fill(); };
  sp.tuerme.forEach((t) => { if (t) punkt(t.x, t.z, 5, ARTEN[LINIEN[t.linie].art].farbe); });
  for (const g of sp.gegner) punkt(g.x, g.z, GEGNER[g.art].boss ? 8 : 4, '#ff5040');
  punkt(sp.held.x, sp.held.z, 7, '#1b2231'); punkt(sp.held.x, sp.held.z, 5, '#fff');
  kk.strokeStyle = '#f2e8cf'; kk.lineWidth = 2.5; kk.beginPath();
  for (const [x, y] of [[0, 0], [B, 0], [B, H], [0, H]]) { const p = aufKarte(x, y); if (p) kk.lineTo(...kleinOrt(p.x, p.z)); } kk.closePath(); kk.stroke();
}
const springe = (e) => { const r = klein.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; blick.folge(blick.hoch ? v * KB - KB / 2 : u * KB - KB / 2, blick.hoch ? KT / 2 - u * KT : v * KT - KT / 2, 1); schliesseRing(); };
klein.addEventListener('pointerdown', (e) => { if (angehalten) return; try { klein.setPointerCapture(e.pointerId); } catch { /* egal */ } springe(e); });
klein.addEventListener('pointermove', (e) => { if (e.buttons && !angehalten) springe(e); });
addEventListener('pointerdown', (e) => { Ton.wecke(); if (e.pointerType) { zeigerArt = 'zeiger'; fokusWeg(); } }, true);
addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- Tasten und Controller ----------
let fokus = null;
const fokusWeg = () => { fokus?.classList.remove('fokus'); fokus = null; };
const schirm = () => ['wissen', 'menue', 'ende', 'titel'].map((s) => $('#' + s)).find((s) => !s.hidden);
const knoepfe = () => [...(schirm()?.querySelectorAll('button') || [])].filter((b) => b.offsetParent && !b.disabled);
function fokusSetze(b) { fokusWeg(); fokus = b; b?.classList.add('fokus'); b?.scrollIntoView({ block: 'nearest' }); }
function fokusErst() { const k = knoepfe(); fokusSetze(k.find((b) => b.classList.contains('erst')) || k[0]); }
function fokusRichtung(x, y) {
  const s = schirm(); if (s?.id === 'wissen' && y) { $('#wissenText').scrollBy({ top: y * 140 }); return; }
  if (!fokus?.offsetParent) return fokusErst();
  const a = fokus.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, wert = 1e9;
  for (const b of knoepfe()) { if (b === fokus) continue; const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay, vor = dx * x + dy * y, quer = Math.abs(dx * y) + Math.abs(dy * x); if (vor < 6) continue; const w = vor + quer * 2; if (w < wert) { wert = w; best = b; } }
  if (best) { fokusSetze(best); Ton.spiele('klick'); }
}
function ringRichtung(x, y) { let best = -1, w = 0.35; wahl.glieder.forEach((g, i) => { const v = Math.cos(g.winkel) * x + Math.sin(g.winkel) * y; if (v > w) { w = v; best = i; } }); if (best >= 0 && best !== wahl.an) { waehleGlied(best); Ton.spiele('klick'); } }
function taste(was) { // A, B, X, Y, RB, LB, START
  Ton.wecke();
  if (schirm()) {
    if (was === 'A') { if (fokus?.offsetParent) fokus.click(); else fokusErst(); if (schirm() && !fokus?.offsetParent) fokusErst(); }
    else if (was === 'B' || was === 'START') { const s = schirm().id; entfrage(); if (s === 'wissen') $('#wissenZu').click(); else if (s === 'menue') schliesseMenue(); else if (s === 'ende') zumTitel(); }
    return;
  }
  if (ort !== 'spiel' || sp.phase === 'ende') return;
  if (was === 'START') oeffneMenue();
  else if (was === 'A') { if (wahl) nimmGlied(); else if (nahPlatz >= 0) oeffneRing(nahPlatz); }
  else if (was === 'B') { if (wahl) schliesseRing(); else oeffneMenue(); }
  else if (was === 'X') kraft(0); else if (was === 'Y') kraft(1); else if (was === 'RB') rufeWelle(); else if (was === 'LB') $('#tempo').click();
}
const RICHTUNG = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
const TASTEN = { Space: 'A', Enter: 'A', KeyX: 'B', Escape: 'START', KeyP: 'START', KeyQ: 'X', Digit1: 'X', KeyE: 'Y', Digit2: 'Y', KeyN: 'RB', KeyF: 'LB' };
const ZOOM = { Equal: 0.85, BracketRight: 0.85, NumpadAdd: 0.85, Minus: 1.18, Slash: 1.18, NumpadSubtract: 1.18 };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (ZOOM[e.code] && ort === 'spiel' && !angehalten) { blick.zoome(ZOOM[e.code]); return; }
  const r = RICHTUNG[e.code], t = TASTEN[e.code]; if (!r && !t) return;
  e.preventDefault(); zeigerArt = 'tasten';
  if (r) { if (schirm()) fokusRichtung(...r); else if (wahl) { if (!e.repeat) ringRichtung(...r); } else tasten.add(e.code); }
  else if (!e.repeat) { if (e.code === 'Escape' && wahl) schliesseRing(); else taste(t); }
});
addEventListener('keyup', (e) => tasten.delete(e.code)); addEventListener('blur', () => tasten.clear());
const alt = {}; let wieder = 0;
function controller(dt) {
  let x = 0, y = 0; const jetzt = {};
  for (const p of navigator.getGamepads?.() || []) {
    if (!p?.connected) continue; const k = (i) => !!p.buttons[i]?.pressed, a = p.axes;
    let gx = a[0] || 0, gy = a[1] || 0; if (Math.hypot(gx, gy) < 0.25) gx = gy = 0;
    gx += (k(15) ? 1 : 0) - (k(14) ? 1 : 0); gy += (k(13) ? 1 : 0) - (k(12) ? 1 : 0); if (Math.hypot(gx, gy) > Math.hypot(x, y)) { x = gx; y = gy; }
    for (const [i, n] of [[0, 'A'], [1, 'B'], [2, 'X'], [3, 'Y'], [4, 'LB'], [5, 'RB'], [9, 'START']]) if (k(i)) jetzt[n] = true;
    const nah = (p.buttons[7]?.value || 0) - (p.buttons[6]?.value || 0); if (Math.abs(nah) > 0.1 && ort === 'spiel' && !angehalten) blick.zoome(Math.exp(-nah * dt * 1.6));
  }
  if (x || y || Object.keys(jetzt).length) { if (zeigerArt !== 'pad') { zeigerArt = 'pad'; } }
  for (const n of Object.keys(jetzt)) if (!alt[n]) taste(n);
  for (const n of Object.keys(alt)) delete alt[n]; Object.assign(alt, jetzt);
  const stark = Math.hypot(x, y) > 0.55; wieder -= dt;
  if (!stark) wieder = 0; else if (schirm()) { if (wieder <= 0) { wieder = 0.24; Math.abs(x) > Math.abs(y) ? fokusRichtung(Math.sign(x), 0) : fokusRichtung(0, Math.sign(y)); } } else if (wahl) ringRichtung(x, y);
  for (const c of tasten) { x += RICHTUNG[c][0]; y += RICHTUNG[c][1]; }
  stick.x = wahl || schirm() ? 0 : x; stick.y = wahl || schirm() ? 0 : y;
}

// ---------- Bildschleife ----------
let vorher = 0, mittel = 1 / 60, messung = 0;
let rechne = (dt) => {
  controller(dt); let spielDt = 0;
  if (ort === 'spiel' && !angehalten && sp.phase !== 'ende') {
    spielDt = dt * tempo * (wahl ? 0.3 : 1); // beim Auswählen läuft alles langsamer
    const r = blick.richtung(stick.x, stick.y), n = Math.ceil(spielDt / 0.034); for (let i = 0; i < n; i++) S.schritt(sp, spielDt / n, { x: r.x, z: r.z });
    if (zeigerArt !== 'zeiger' && !wahl) { let d = 1e9; nahPlatz = -1; PLAETZE.forEach(([x, z], i) => { const q = Math.hypot(x - sp.held.x, z - sp.held.z); if (q < d) { d = q; nahPlatz = i; } }); bild.zeigeWahl(nahPlatz, 0); } else if (!wahl) bild.zeigeWahl(-1);
    if (zeigerArt !== 'zeiger') { const p = wahl ? PLAETZE[wahl.platz] : [sp.held.x, sp.held.z]; blick.folge(p[0], p[1], 1 - Math.exp(-dt * 4)); if (wahl) stelleRing(); }
    anzeige(dt); if ((kleinZeit += dt) > 0.08) { kleinZeit = 0; kleinkarteMalen(); }
  }
  ereignisse();
  bild.zeige(sp, angehalten ? 0 : dt, spielDt);
  if (bild.wackeln) { blick.wackel = Math.max(blick.wackel, bild.wackeln); bild.wackeln = 0; } blick.wackel = blick.wackel < 0.01 ? 0 : blick.wackel * Math.exp(-dt * 7);
  blick.stelle(ort === 'titel' ? Math.sin(bild.zeit * 0.12) * 0.1 : 0);
  Ton.musik(ort !== 'spiel' || sp.phase !== 'welle' || angehalten ? 'ruhe' : $('#boss').hidden ? 'welle' : 'boss');
};
function schleife(t) {
  requestAnimationFrame(schleife);
  const roh = (t - vorher) / 1000; vorher = t; const dt = Math.min(0.05, Math.max(0.001, roh));
  rechne(dt); maler.render(szene, blick.kamera);
  // Läuft es zäh, wird das Bild schrittweise gröber
  if (roh < 0.2) mittel += (roh - mittel) * 0.04; if ((messung += dt) > 2.5) { messung = 0; if (mittel > 0.037 && guete > 0.9) { guete = Math.max(0.9, guete - 0.3); groesse(); } else if (mittel > 0.045 && maler.shadowMap.enabled) { maler.shadowMap.enabled = false; welt.sonne.castShadow = false; } }
}

schalterZeigen(); buehnenbild(); groesse(); zumTitel();
if (such.has('test')) { akte.gelernt = 3; akte.klasse = such.get('held') || akte.klasse; akte.stufe = +(such.get('stufe') ?? 1); starte(); sp.welle = +(such.get('welle') || 1) - 1; if (such.has('gold')) sp.gold = +such.get('gold'); }
if (such.has('bild')) { // Kartenbild: eine Szene mitten im Gefecht, ohne Anzeige
  akte.gelernt = 3; akte.klasse = 'magierin'; starte(); $('#spiel').hidden = true; sp.gold = 1e6;
  for (const [x, z, l, w] of [[-10, -4, 'frost', 'gletscher'], [-7.5, -2.5, 'chaos', 'fluch'], [-10, 1.5, 'blitz', 'tesla'], [-7.5, 0.5, 'bogen', 'belagerung'], [-8.5, 4, 'feuer', 'sonne'], [-15, -0.5, 'bogen', 'dornen'], [-15, 4.5, 'chaos', 'seuche']]) { const p = PLAETZE.findIndex((q) => q[0] === x && q[1] === z); S.bauen(sp, p, l); S.ausbauen(sp, p); S.ausbauen(sp, p, w); S.ausbauen(sp, p, w); }
  sp.held.x = -9.9; sp.held.z = 4.6; sp.welle = 19; S.welleRufen(sp); sp.schlange.length = 0;
  ['drachenork', 'ork', 'schild', 'goblin', 'ork', 'goblin', 'schild', 'elf', 'ork', 'goblin'].forEach((a) => sp.schlange.push({ art: a, ab: 0 })); S.schritt(sp, 0.001);
  sp.gegner.forEach((g, i) => { g.s = [13, 15.6, 16.6, 15, 17.4, 18.2, 11, 10.2, 9.5, 8.7][i]; g.leben = g.max = 1e6; g.versatz = (i % 3 - 1) * 0.55 * (i ? 1 : 0); });
  blick.stelle = () => { const k = blick.kamera; k.fov = 38; k.position.set(-10.6, 7.4, 13.2); k.lookAt(-11.6, -0.9, -0.6); k.updateProjectionMatrix(); k.updateMatrixWorld(); };
  for (let i = 0; i < 24; i++) rechne(1 / 30); angehalten = true; maler.render(szene, blick.kamera); rechne = () => {};
}
// Zum Prüfen in der Konsole: runenwacht.lauf(20) rechnet 20 Sekunden weiter
window.runenwacht = { get sp() { return sp; }, S, akte, bild, blick, maler, szene, welt, oeffneRing, waehleGlied, nimmGlied, starte, taste, lauf(s) { for (let i = 0; i < s * 30; i++) rechne(1 / 30); maler.render(szene, blick.kamera); return { phase: sp.phase, welle: sp.welle, herzen: sp.herzen, gold: sp.gold, gegner: sp.gegner.length, rufe: maler.info.render.calls, dreiecke: maler.info.render.triangles }; } };
requestAnimationFrame(schleife);
