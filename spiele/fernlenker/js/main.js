// Fernlenker: Rennen mit ferngesteuerten Buggys. Schräg von oben, fünf Strecken, Kisten mit Gegenständen.
// Mehrspieler auf zwei Arten, auch gemischt:
//   - an einem Gerät: bis zu 4 Controller (oder Tastatur), alle auf einem Bild (oder geteilter Bildschirm beim Folgen)
//   - in einer Runde der CoMsole: jedes Gerät fährt seine eigenen Autos, der Gastgeber (Platz 0) fährt die KI,
//     wählt Strecke und startet. Wer getroffen wird, entscheidet das Gerät, dem das Auto gehört.
//
// Nachrichten in der Runde (siehe REGELN.md, „Runde“):
//   sende { t:'meld', fahrer:[{name}] }            Gast -> Gastgeber: meine Fahrer an diesem Gerät
//   sende { t:'lobby', ... }                        Gastgeber -> alle: Einstellungen und Fahrerliste
//   sende { t:'start', strecke, runden, stufe, hilfe, grid, cup } Gastgeber -> alle: Rennen beginnt (stufe: Klasse, hilfe: Aufholhilfe der Kisten, alle Geräte rechnen damit)
//   funke { t:'p', a:[[id,x,y,z,w,vx,vz,vy,s,zustand], …] }  20× pro Sekunde: meine Autos (Gastgeber: auch die KI)
//       zustand: 1 dreht sich, 2 Turbo, 4 Schild offen, 8 gestört, 16 am Boden, 32 zieht eine Falle, 64 zieht den Schild, 128 hat den Spitzenjäger, 256 schwebt in der Seifenblase
//   Gegenstände (js/waffen.js): Was aus der Kiste kommt, lost das Gerät, dem das Auto gehört, und behält es für sich, bis es eingesetzt wird.
//   sende { t:'w', d } etwas Neues auf der Bahn: d = { id, mech (Wirkung), aus (Gegenstand), von, x, y, z, i, s (Weg), q (Versatz), w, v, r (±1 Richtung), ziel, frei }
//   sende { t:'j', a, aus, z } Auto a setzt etwas am Auto ein: Schub (z 1: Drift-Schub), Schild, Schockwelle, Pfanne, Fernbedienung und Seil (z: Ziel-Auto).
//                              Ob es ein Auto erwischt, entscheidet wieder dessen Gerät
//   sende { t:'h', g, a, art, s, von } Auto a und Ding g treffen sich (g 'id#n': Murmel n, 'halt:<auto>': gezogene Falle), s 0 getroffen, 1 abgefangen, 2 zurückgeworfen (kommt als neues 'w')
//   sende { t:'k', n } Kiste weg
//   sende { t:'z', a, zeit, beste } im Ziel · { t:'ende', liste, cup } Ergebnis · { t:'abbruch' } zurück ins Menü
// Handy als Controller für ein anderes Gerät der Runde (siehe „Handy als Controller“ weiter unten):
//   sende { t:'fern', z, auto }                     an alle: ich bin Controller für Platz z (z null: ich fahre wieder selbst)
//   sende/funke { t:'c', n, p:[Knöpfe, x, y, RT, LT, Lenkrad?] }  Handy -> Bildschirm: was gedrückt ist (sende bei Knöpfen, sonst funke); mit Lenkrad ist x die Neigung
//   funke { t:'cs', m, dabei, r, n, ru, rn, it, hae, wa, me, … }  Bildschirm -> Handy: Platz, Runde, Gegenstand, ob er hinten dranhängt, was angeflogen kommt, Meldung
import * as THREE from 'three';
import { STRECKEN, baueStrecke, finde, punktBei } from './strecken.js';
import { Auto, PHYSIK, AUTOTYPEN, autoTyp, autosLaden } from './auto.js';
import { Effekte } from './effekte.js';
import { Waffen, ITEMS, MAX_ITEMS, mechVon } from './waffen.js';
import { weltVon, WELTEN } from './welten.js';
import { kiSteuer, STUFEN, stufe } from './ki.js';
import { symbol } from './symbole.js';
import { Eingabe } from './eingabe.js';
import { Ton } from './ton.js';
import * as T from './textur.js';
import { Bildwerk, uebersichtBerechnen, umgebungSetzen } from './grafik.js';
import { Spuren } from './spuren.js';
import { spurVon } from './bahnbau.js';
import { ladeZimmer } from './zimmer.js';
import { nahSetzen } from './freiesicht.js';
import * as M from './menue.js';

const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], namen: {}, sende() {}, funke() {} };
const PARAM = new URLSearchParams(location.search);
const FARBEN = ['#e63946', '#2a8cf4', '#2ecc71', '#ffbe0b', '#9b5de5', '#ff7b00', '#00c2b8', '#f15bb5', '#e8e8e8', '#8d6e63', '#3d5afe', '#c0ca33'];
const KI_NAMEN = ['Brummer', 'Zündi', 'Kabel-Kalle', 'Rennsemmel', 'Frequenz', 'Wackel', 'Akku-Anni', 'Servo', 'Turbolotte', 'Antenne'];
const PUNKTE = [10, 8, 6, 5, 4, 3, 2, 1];
// Meisterschaften: je Zimmer, das ganze Haus, und Turniere nach Streckenart
const ARTNAMEN = { oval: 'Oval', kart: 'Kartbahn', gp: 'Grand Prix', berg: 'Bergstrecke', sonder: 'Sonderstrecke' };
const ARTMEHRZAHL = { oval: 'Ovale', kart: 'Kartbahnen', gp: 'Grands Prix', berg: 'Bergstrecken', sonder: 'Sonderstrecken' };
const MEISTERSCHAFTEN = [
  ...WELTEN.map((w, wn) => ({ name: (w.name === 'Küche' ? 'Küchen' : w.name) + '-Meisterschaft', text: `Die fünf Strecken: ${w.name}`, liste: [0, 1, 2, 3, 4].map((k) => wn * 5 + k) })),
  { name: 'Hausmeisterschaft', text: 'Alle 25 Strecken, durchs ganze Haus', liste: STRECKEN.map((_, k) => k) },
  ...Object.entries(ARTNAMEN).map(([art, n]) => ({ name: n.replace(/strecke$/, 'strecken') + '-Turnier', text: `Alle fünf ${ARTMEHRZAHL[art]}, eine je Zimmer`, liste: STRECKEN.map((st, k) => (st.art === art ? k : -1)).filter((k) => k >= 0) })),
];
// In der Meisterschaft: Ovale doppelt so viele Runden (sie sind kürzer)
const rundenFuer = (nr, runden) => Math.max(1, Math.round(runden * (STRECKEN[nr].art === 'oval' ? 2 : 1)));
const cupStrecke = () => cup.liste[cup.nr];
const neuerCup = (m) => ({ m, liste: MEISTERSCHAFTEN[m].liste, name: MEISTERSCHAFTEN[m].name, nr: 0, punkte: {}, namen: {} });
const MAX_LOKAL = 4;

// ---------- Speicher ----------
const laden = (k, v) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : v; } catch { return v; } };
const sichern = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* voll oder verboten */ } };
const einst = Object.assign({ runden: 5, ki: 5, grafik: 1, ansicht: 0, lenkung: 0, autoGas: false, musik: true, lautMusik: 6, lautSpiel: 8, strecke: 0, stufe: 1, hilfe: 1, autos: [] }, laden('einst', {}));
if ((einst.stand || 0) < 2) { einst.stand = 2; einst.runden = Math.max(einst.runden, 5); delete einst.kamera; } // Version 1.1: mehr Runden, feste Kamera
if (einst.stand < 3) { einst.stand = 3; einst.ansicht = 0; einst.lenkung = 0; } // Version 1.2: Kamera mit Zoom, Himmelsrichtungs-Lenkung
if (einst.stand < 4) { einst.stand = 4; einst.stufe = 1; einst.autos = []; } // Version 1.7: Schwierigkeit und Autowahl
if (einst.stand < 5) { einst.stand = 5; einst.ansicht = einst.ansicht > 1 ? 1 : 0; } // Version 3.3: nur noch zwei Ansichten
const lokalesAuto = (k) => autoTyp(einst.autos[k]).id;
// 0: Totale (feste Blickrichtung von schräg oben, alle auf einem Bild), 1: direkt hinter dem Auto (geteilter Bildschirm)
const ANSICHTEN = ['Totale', 'Hinter dem Auto'];
const LENKUNGEN = ['Himmelsrichtung', 'Wie im Auto'];
const rekorde = laden('rekorde', {});

// ---------- Netz ----------
const chef = () => runde.ich === 0;
const inRunde = () => runde.spieler.length > 1;
const netzName = (p) => (runde.namen && runde.namen[p]) || (p === 0 ? 'Gastgeber' : 'Gast ' + p);

// ---------- Bild ----------
const leinwand = document.getElementById('bild');
const renderer = new THREE.WebGLRenderer({ canvas: leinwand, antialias: einst.grafik > 0, powerPreference: 'high-performance', preserveDrawingBuffer: PARAM.has('bild') });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
T.setzeAnisotropie(Math.min(16, renderer.capabilities.getMaxAnisotropy()));
const szene = new THREE.Scene();
const bildwerk = new Bildwerk(renderer);
let pixel = 1;
function groesse() {
  pixel = Math.min(window.devicePixelRatio || 1, einst.grafik === 0 ? 1 : einst.grafik === 1 ? 1.5 : 2);
  renderer.setPixelRatio(pixel);
  renderer.setSize(innerWidth, innerHeight, false);
  if (bildwerk.stufe !== einst.grafik) { bildwerk.einrichten(einst.grafik, innerWidth, innerHeight, pixel); if (spiel.strecke) bildwerk.strecke(spiel.strecke, szene); }
  else bildwerk.groesse(innerWidth, innerHeight, pixel);
  for (const s of sichten) s.fest = null;
  sichtenAnordnen();
}
addEventListener('resize', groesse);

const ton = new Ton();
const lautSetzen = () => { ton.laut(einst.lautMusik / 10, einst.lautSpiel / 10); if (einst.musik !== ton.musikAn || (einst.musik && !ton.musikLaeuft)) ton.musik(einst.musik); }; lautSetzen();
const ein = new Eingabe();
ein.beiAktivitaet = () => { ton.starten(); if (einst.musik && !ton.musikLaeuft && !fernAn()) ton.musik(true); };
addEventListener('click', () => ein.beiAktivitaet());

// ---------- Spielzustand ----------
const effekte = new Effekte(szene, einst.grafik > 0);
const spuren = new Spuren(szene);
const spiel = {
  szene, strecke: null, autos: [], kisten: [], effekte, ton,
  netz: { ich: runde.ich, sende: (d) => { if (!vorschau) runde.sende(d); } },
  gehoertMir: (a) => a.mein || (a.ki && chef()),
  get stufe() { return einst.stufe; },
  meldung: (a, text, dauer, klein) => meldung(a, text, dauer, klein),
  get lauf() { return rennen; },
  get dinge() { return weltVon(rennen.strecke).items; }, // die Gegenstände des Zimmers
  get umgebung() { return bildwerk.umgebung; },
};
spiel.waffen = new Waffen(spiel);

let modus = 'laden';       // laden | titel | auswahl | optionen | rennen | ergebnis | cup
let rennen = null;         // laufendes Rennen
let vorschau = false;      // Rennen nur mit KI hinter dem Titel
let lokale = [];           // [{ quelle, name }] Fahrer an diesem Gerät
const fremde = new Map();  // Platz -> [{ name }] Fahrer an anderen Geräten (nur beim Gastgeber)
let lobby = null;          // was der Gastgeber zuletzt geschickt hat (bei Gästen)
let cup = null;            // { nr, punkte: { id: n }, namen } Meisterschaft
let wahl = 0, pauseWahl = 0, pause = false;
let sichten = [];          // [{ x, y, b, h, kamera, auto, el }]
let zeitAlt = performance.now(), funkZeit = 0;
let autopilot = PARAM.has('autopilot'); // zum Prüfen: eigene Autos fährt die KI

// ---------- Handy als Controller ----------
// In einer Runde kann ein Gerät (das Handy) statt selbst zu fahren Controller für ein anderes Gerät sein, wie der
// Schläger beim Schwunggolf: Es schickt nur, was gedrückt wird. Das andere Gerät (der Bildschirm: Fernseher, Tablet,
// Laptop) fährt das Auto und zeigt es. Dort ist das Handy ein weiterer Controller (Quelle 'fern<Platz>') neben den
// echten Controllern am Gerät. Der Gastgeber kann nicht Controller sein: Er fährt die KI und startet.
let fernZiel = null;            // dieses Gerät ist Controller für diesen Platz (null: es fährt selbst)
const fernGeraete = new Map();  // am Bildschirm: Platz -> { auto } Handys, die hier mitfahren
const steuerer = new Map();     // Platz -> Ziel: alle Geräte der Runde, die gerade Controller sind
let fernStand = null, fernNr = 0, fernKnoepfe = -1, fernAlt = '', fernUhr = 0, fernFunkUhr = 0, fernHtml = null, fernMeld = '', fernWarn = '';
const fernEl = document.getElementById('fern');
const fernAn = () => fernZiel !== null;
const istFern = (q) => typeof q === 'string' && q.startsWith('fern');
// Geräte, die Bildschirm sein können: alle anderen, die nicht selbst Controller sind
const fernZiele = () => runde.spieler.filter((p) => p !== runde.ich && !steuerer.has(p));

// ---------- Strecke laden ----------
function aufraeumen(obj) {
  obj.traverse((o) => {
    if (o.geometry && !o.geometry.userData.geteilt) o.geometry.dispose();
    const m = o.material; if (!m) return;
    for (const mm of Array.isArray(m) ? m : [m]) { for (const k of ['map', 'emissiveMap', 'normalMap']) if (mm[k]) mm[k].dispose(); mm.dispose(); }
  });
}
// Zimmer aus Blender: höchstens zwei im Speicher, das zuletzt gebrauchte bleibt
const zimmerVorrat = new Map();
let zimmerDa = null;
function zimmerHolen(id) {
  const k = id + '@' + einst.grafik;
  if (!zimmerVorrat.has(k)) {
    zimmerVorrat.set(k, ladeZimmer(`./zimmer/${id}.glb`, { grafik: einst.grafik }).catch((e) => { zimmerVorrat.delete(k); console.warn('Zimmer fehlt', id, e); return null; }));
    for (const [alt, p] of zimmerVorrat) { if (zimmerVorrat.size <= 2) break; if (alt === k) continue; zimmerVorrat.delete(alt); p.then((z) => { if (z && z !== zimmerDa) z.entsorgen(); }); }
  } else { const p = zimmerVorrat.get(k); zimmerVorrat.delete(k); zimmerVorrat.set(k, p); }
  return zimmerVorrat.get(k);
}
function zimmerZeigen(st) {
  zimmerHolen(st.def.thema).then((z) => {
    if (!z || spiel.strecke !== st) return;
    if (zimmerDa !== z) { if (zimmerDa) szene.remove(zimmerDa.gruppe); zimmerDa = z; szene.add(z.gruppe); }
    st.zimmer = z; if (bildwerk.umgebung) umgebungSetzen(z.gruppe, bildwerk.umgebung); st.frei.setze(false); nahSetzen(0); renderer.shadowMap.needsUpdate = true; bildwerk.raumUmgebung(szene, st);
  });
}
function streckeLaden(nr) {
  if (spiel.strecke) { szene.remove(spiel.strecke.gruppe); aufraeumen(spiel.strecke.gruppe); }
  const st = baueStrecke(STRECKEN[nr], einst.grafik);
  spiel.strecke = st; ton.raum(st.def.thema);
  szene.add(st.gruppe);
  szene.background = st.himmel;
  szene.fog = st.nebel;
  renderer.shadowMap.enabled = einst.grafik > 0;
  renderer.shadowMap.needsUpdate = true;
  bildwerk.strecke(st, szene);
  spuren.thema(st);
  if (zimmerDa && spiel.zimmerId !== st.def.thema) { szene.remove(zimmerDa.gruppe); zimmerDa = null; }
  spiel.zimmerId = st.def.thema; zimmerZeigen(st);
  for (const s of sichten) s.fest = null;
  // Kisten
  for (const k of spiel.kisten) szene.remove(k.mesh);
  const kGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
  const kTex = T.kartonKiste();
  const kMat = new THREE.MeshStandardMaterial({ map: kTex, roughness: 0.85 });
  spiel.kisten = st.kisten.map((k, n) => {
    const mesh = new THREE.Mesh(kGeo, kMat); mesh.position.set(k.x, k.y, k.z); mesh.castShadow = einst.grafik > 0;
    szene.add(mesh);
    return { ...k, n, mesh, da: true, zurueck: 0 };
  });
  return st;
}

// ---------- Rennen ----------
function autoFarbe(n) { return FARBEN[n % FARBEN.length]; }

// Startaufstellung bauen (nur Gastgeber oder allein): erst die KI, dahinter die Menschen
function aufstellung() {
  const grid = [];
  const menschen = [];
  lokale.forEach((l, k) => menschen.push({ id: `m${runde.ich}_${k}`, name: l.name, platz: runde.ich, auto: l.auto }));
  if (chef()) for (const [p, liste] of fremde) if (runde.spieler.includes(p)) liste.forEach((f, k) => menschen.push({ id: `m${p}_${k}`, name: f.name, platz: p, auto: f.auto }));
  const kiZahl = Math.max(0, Math.min(8 - Math.min(8, menschen.length), einst.ki));
  const namen = [...KI_NAMEN].sort(() => Math.random() - 0.5);
  for (let k = 0; k < kiZahl; k++) grid.push({ id: 'k' + k, name: namen[k], platz: 0, ki: true, auto: AUTOTYPEN[Math.floor(Math.random() * AUTOTYPEN.length)].id });
  // Meisterschaft: wer vorne liegt, startet hinten
  if (cup && cup.nr > 0) menschen.sort((a, b) => (cup.punkte[a.id] || 0) - (cup.punkte[b.id] || 0));
  grid.push(...menschen);
  let farbe = 0;
  for (const g of grid.filter((g) => !g.ki)) g.farbe = autoFarbe(farbe++);
  for (const g of grid.filter((g) => g.ki)) g.farbe = autoFarbe(farbe++);
  grid.forEach((g, n) => { g.nummer = n + 1; });
  return grid;
}

function rennenStarten(cfg) {
  pause = false; feierBis = 0; // eine laufende Siegerfeier endet, sobald das nächste Rennen beginnt
  vorschau = !!cfg.vorschau;
  for (const a of spiel.autos) { szene.remove(a.modell.wurzel, a.modell.fleck); aufraeumen(a.modell.wurzel); }
  spiel.waffen.leeren(); effekte.leeren(); spuren.leeren(); ton.motorenAus();
  const st = streckeLaden(cfg.strecke);
  spiel.autos = cfg.grid.map((g, n) => {
    const lokal = !g.ki && g.platz === runde.ich && !vorschau;
    const a = new Auto({ ...g, mein: lokal, qualitaet: einst.grafik });
    if (lokal) a.quelle = (lokale[+g.id.split('_')[1]] || {}).quelle;
    a.tempoFaktor = g.ki ? stufe(cfg.stufe ?? einst.stufe).koennen : 1;
    a.klasse = stufe(cfg.stufe ?? einst.stufe).tempo;
    const reihe = Math.floor(n / 2);
    a.aufstellen(st, -6 - reihe * 5.5, (n % 2 ? 1 : -1) * st.breite * 0.2);
    szene.add(a.modell.wurzel, a.modell.fleck);
    a.modell.ring.visible = !g.ki && !vorschau;
    if (bildwerk.umgebung) umgebungSetzen(a.modell.wurzel, bildwerk.umgebung);
    a.zeige(0.016, st);
    return a;
  });
  rennen = { strecke: cfg.strecke, runden: cfg.runden, stufe: cfg.stufe ?? einst.stufe, hilfe: cfg.hilfe ?? einst.hilfe, zeit: 0, phase: 'zaehlen', zaehler: vorschau ? 0 : 3.8, ersterImZiel: 0, ende: false, meldungen: new Map() };
  if (vorschau) rennen.phase = 'laeuft';
  modus = vorschau ? modus : 'rennen';
  sichtenAnordnen();
  if (!vorschau) menueAus();
}

function eigeneSichtAutos() { return spiel.autos.filter((a) => a.mein); }

// ---------- Sichten ----------
// „Totale“: eine feste Blickrichtung für alle Fahrer an diesem Gerät. „Hinter dem Auto“: geteilter Bildschirm, jede Sicht folgt einem Auto.
const festeAnsicht = () => einst.ansicht === 0 || vorschau || !rennen;
// Tafel eines Fahrers (Platz, Gegenstand, Runde, Zeit) und das Schild, das direkt am Auto mitfährt: Dort schaut man beim Fahren hin
function tafelBauen(a, wohin, ecke, px, nr) {
  const el = document.createElement('div'); el.className = `tafelchen ${ecke}`; el.style.setProperty('--f', a.farbe); el.style.fontSize = px.toFixed(1) + 'px';
  el.innerHTML = `<div class="platz"></div><div class="item leer"></div><div class="unten"><b class="wer">${esc(a.name)}</b><span class="runde"></span><span class="zeit"></span></div><button class="weg" hidden aria-label="Gegenstand wegwerfen">✕</button><div class="meldung"></div>`;
  const am = document.createElement('div'); am.className = 'amauto' + (nr ? ' viele' : ''); am.style.setProperty('--f', a.farbe); am.style.fontSize = (px * (einst.ansicht ? 1.25 : 1.1)).toFixed(1) + 'px';
  am.innerHTML = `<div class="item leer"></div><div class="werte"><div>${nr ? `<i class="nr">${nr}</i>` : ''}<span class="platz"></span></div><span class="runde"></span></div><div class="was"></div>`;
  wohin.append(el, am); const q = (e, k) => e.querySelector('.' + k); q(el, 'weg')._auto = a;
  return { auto: a, el, am, platz: q(el, 'platz'), runde: q(el, 'runde'), zeit: q(el, 'zeit'), item: q(el, 'item'), weg: q(el, 'weg'), meldung: q(el, 'meldung'), amPlatz: q(am, 'platz'), amRunde: q(am, 'runde'), amItem: q(am, 'item'), was: q(am, 'was'), rang: 0, w: null };
}
function sichtenAnordnen() {
  const hud = document.getElementById('hud');
  hud.innerHTML = '';
  const B = innerWidth, H = innerHeight;
  const meine = vorschau || !rennen ? [] : eigeneSichtAutos();
  const imRennen = rennen && !vorschau && (modus === 'rennen' || modus === 'ergebnis' || modus === 'cup');
  const alt = sichten, schrift = (b, h, f = 1) => Math.max(12, Math.min(34, Math.min(b * 1.25, h) * 0.0275 * f)); // Schriftgröße der Tafeln nach Bildgröße
  if (festeAnsicht()) {
    const s = alt[0] && alt[0].festKamera ? alt[0] : { kamera: new THREE.PerspectiveCamera(38, 1, 2, 1500), festKamera: true, fest: null };
    Object.assign(s, { x: 0, y: 0, b: B, h: H, auto: null, autos: meine, festAn: true, teile: null, felder: [] });
    sichten = [s];
    if (imRennen) {
      // Je Fahrer eine Tafel in einer Ecke, dazu eine Marke über dem Auto
      const ecken = ['lo', 'ro', 'lu', 'ru'];
      meine.forEach((a, k) => {
        s.felder.push(tafelBauen(a, hud, ecken[k], schrift(B, H, meine.length > 1 ? 0.7 : 1), meine.length > 1 ? 'P' + (k + 1) : ''));
      });
      const gross = document.createElement('div'); gross.className = 'gross-meldung'; hud.appendChild(gross);
      const stand = document.createElement('div'); stand.className = 'stand'; hud.appendChild(stand);
      s.gross = gross; s.stand = stand;
      // Minikarte. Sie wird erst gezeichnet, wenn die Blickrichtung feststeht.
      {
        const c = document.createElement('canvas'); c.id = 'karte';
        if (meine.length <= 1) { c.style.right = '1.5%'; c.style.top = '2%'; } else { c.style.left = '50%'; c.style.bottom = '2%'; c.style.transform = 'translateX(-50%)'; }
        hud.appendChild(c);
        karteDaten = { c, warten: true };
        return;
      }
    }
    karteDaten = null;
    return;
  }
  for (const s of alt) s.el = null;
  const n = Math.max(1, meine.length);
  let felder;
  if (n === 1) felder = [[0, 0, B, H]];
  else if (n === 2) felder = B >= H ? [[0, 0, B / 2, H], [B / 2, 0, B / 2, H]] : [[0, 0, B, H / 2], [0, H / 2, B, H / 2]];
  else felder = [[0, 0, B / 2, H / 2], [B / 2, 0, B / 2, H / 2], [0, H / 2, B / 2, H / 2], [B / 2, H / 2, B / 2, H / 2]];
  sichten = felder.slice(0, Math.max(n, n === 3 ? 4 : n)).map(([x, y, b, h], k) => {
    const s = (alt[k] && !alt[k].festKamera && alt[k]) || { kamera: new THREE.PerspectiveCamera(55, 1, 0.5, 900), w: 0, pos: null };
    Object.assign(s, { x, y, b, h, auto: meine[k] || null, uebersicht: n === 3 && k === 3, festAn: false });
    if (s.auto !== alt[k]?.auto) s.pos = null;
    if (imRennen) {
      const el = document.createElement('div'); el.className = 'sicht' + (n > 1 ? ' geteilt' : '');
      Object.assign(el.style, { left: x + 'px', top: y + 'px', width: b + 'px', height: h + 'px' });
      if (s.auto) {
        el.innerHTML = `<div class="tempo"></div><div class="meldung"></div>`;
        s.teile = { tempo: el.querySelector('.tempo'), meldung: el.querySelector('.meldung') };
        s.feld = tafelBauen(s.auto, el, n > 2 ? ['lo', 'ro', 'lu', 'ru'][k] : n === 2 && k && B >= H ? 'ro' : 'lo', schrift(b, h, n > 1 ? 0.95 : 1), '');
      }
      hud.appendChild(el); s.el = el;
    }
    return s;
  });
  // Streckenkarte
  if (imRennen && spiel.strecke) {
    const c = document.createElement('canvas'); c.id = 'karte';
    const g = Math.round(Math.min(B, H) * (n === 1 ? 0.26 : 0.2));
    c.width = g * pixel; c.height = g * pixel; c.style.width = c.style.height = g + 'px';
    if (n === 1) { c.style.right = '1.5%'; c.style.top = '2%'; } else if (n === 3) { c.style.left = (B * 0.75 - g / 2) + 'px'; c.style.top = (H * 0.75 - g / 2) + 'px'; } else { c.style.left = (B / 2 - g / 2) + 'px'; c.style.top = (H / 2 - g / 2) + 'px'; }
    hud.appendChild(c);
    karteVorbereiten(c);
  } else karteDaten = null;
}

let karteDaten = null;
// Streckenkarte von oben. oben/rechts: Bodenrichtungen, die auf der Karte nach oben und nach rechts zeigen
// (bei fester Kamera wie im Bild, sonst wie früher). groesse: längste Seite in CSS-Pixeln.
function karteVorbereiten(c, oben = { x: 0, z: 1 }, rechts = { x: -1, z: 0 }, groesse = 0) {
  const st = spiel.strecke, gz = st.grenzen;
  const mx = gz.mitteX, mz = gz.mitteZ;
  let r0 = 1e9, r1 = -1e9, o0 = 1e9, o1 = -1e9;
  for (const p of st.P) { const dx = p.x - mx, dz = p.z - mz, r = dx * rechts.x + dz * rechts.z, o = dx * oben.x + dz * oben.z; r0 = Math.min(r0, r); r1 = Math.max(r1, r); o0 = Math.min(o0, o); o1 = Math.max(o1, o); }
  const rand = st.breite + 6;
  r0 -= rand; r1 += rand; o0 -= rand; o1 += rand;
  if (groesse) { // Seitenverhältnis wie die Strecke
    const b = r1 - r0, h = o1 - o0, f = groesse / Math.max(b, h);
    c.style.width = Math.round(b * f) + 'px'; c.style.height = Math.round(h * f) + 'px';
    c.width = Math.round(b * f * pixel); c.height = Math.round(h * f * pixel);
  }
  const sk = Math.min(c.width / (r1 - r0), c.height / (o1 - o0));
  const cx = c.width / 2 - ((r0 + r1) / 2) * sk, cy = c.height / 2 + ((o0 + o1) / 2) * sk;
  const zuBild = (x, z) => { const dx = x - mx, dz = z - mz; return [cx + (dx * rechts.x + dz * rechts.z) * sk, cy - (dx * oben.x + dz * oben.z) * sk]; };
  const hinten = document.createElement('canvas'); hinten.width = c.width; hinten.height = c.height;
  const g = hinten.getContext('2d');
  if (groesse) { g.fillStyle = '#0a0c14b8'; g.beginPath(); g.roundRect?.(0, 0, c.width, c.height, 12 * pixel); g.fill(); }
  g.lineJoin = 'round'; g.lineCap = 'round';
  for (const [farbe, breite] of [['#000000aa', st.breite * sk + 6 * pixel], ['#ffffffdd', st.breite * sk + 2 * pixel], ['#3a3f4f', st.breite * sk - 1 * pixel]]) {
    g.strokeStyle = farbe; g.lineWidth = breite; g.beginPath();
    for (let i = 0; i <= st.N; i += 2) { const p = st.P[i % st.N]; const [x, y] = zuBild(p.x, p.z); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath(); g.stroke();
  }
  const [sx, sy] = zuBild(st.P[0].x, st.P[0].z);
  g.fillStyle = '#fff'; g.fillRect(sx - 3 * pixel, sy - 3 * pixel, 6 * pixel, 6 * pixel);
  karteDaten = { c, g: c.getContext('2d'), hinten, zuBild };
}
const ecke = new THREE.Vector3();
function karteZeichnen() {
  if (!karteDaten) return;
  if (karteDaten.warten) { // feste Kamera: Karte so drehen, dass oben auf der Karte oben im Bild ist
    const f = sichten[0] && sichten[0].fest;
    if (!f) return;
    const ox = -f.richtung.x, oz = -f.richtung.z, l = Math.hypot(ox, oz) || 1;
    karteVorbereiten(karteDaten.c, { x: ox / l, z: oz / l }, { x: -oz / l, z: ox / l }, Math.round(Math.min(innerWidth, innerHeight) * 0.3));
    karteDaten.fest = true;
  }
  const { c, g, hinten, zuBild } = karteDaten;
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(hinten, 0, 0);
  const sortiert = [...spiel.autos].sort((a, b) => (a.mein ? 1 : 0) - (b.mein ? 1 : 0));
  for (const a of sortiert) {
    const [x, y] = zuBild(a.x, a.z), r = (a.mein ? 5.5 : 3.8) * pixel;
    g.fillStyle = a.farbe; g.strokeStyle = a.mein ? '#fff' : '#000'; g.lineWidth = (a.mein ? 2.2 : 1.2) * pixel;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const zeitText = (z) => { if (!z) return '–'; const m = Math.floor(z / 60), s = z - m * 60; return `${m}:${s.toFixed(2).padStart(5, '0')}`; };

// ---------- Ein Schritt im Rennen ----------
function meldung(auto, text, dauer = 1.5, klein = false) {
  if (!rennen) return;
  const alt = rennen.meldungen.get(auto.id); if (klein && alt && !alt.klein && alt.bis > rennen.zeit) return; // „Letzte Runde!“ bleibt stehen
  rennen.meldungen.set(auto.id, { text, bis: rennen.zeit + dauer, klein });
}

function platzierungen() {
  const l = [...spiel.autos].sort((a, b) => {
    if (a.fertig && b.fertig) return a.zielZeit - b.zielZeit;
    if (a.fertig !== b.fertig) return a.fertig ? -1 : 1;
    return b.s - a.s;
  });
  l.forEach((a, k) => { a.rang = k + 1; });
  return l;
}

function rennSchritt(dt) {
  const st = spiel.strecke, r = rennen;
  if (r.phase === 'zaehlen') {
    const vorher = Math.ceil(r.zaehler);
    r.zaehler -= dt;
    if (Math.ceil(r.zaehler) !== vorher && vorher <= 3 && vorher > 0) ton.zaehlen(false);
    if (r.zaehler <= 0) { r.phase = 'laeuft'; ton.zaehlen(true); for (const a of spiel.autos) a.rundenStart = 0; }
  } else r.zeit += dt;
  const laeuft = r.phase === 'laeuft';
  const zeit = r.zeit;

  // Eingaben einmal pro Bild lesen (Knöpfe sollen nur einmal zählen)
  const befehle = new Map();
  for (const a of spiel.autos) {
    if (a.mein && !a.fertig && !autopilot) {
      const e = pause ? { lenk: 0, gas: 0, bremse: 0 } : kompass() && !ein.lenkrad(a.quelle) ? kompassFahren(a) : ein.fahren(a.quelle, einst.autoGas);
      befehle.set(a, laeuft ? e : { lenk: 0, gas: 0, bremse: 0 });
      if (!laeuft || pause) continue;
      if (e.feuer && kannFeuern(a)) spiel.waffen.druecke(a, e.rueck);
      else if (e.weg) wegwerfen(a);
      if (a.haelt && !ein.halten(a.quelle, 'x')) spiel.waffen.loslassen(a); // Falle und Schild hängen dran, solange der Knopf unten ist
      if (e.zurueck && a.dreh <= 0) { a.zuruecksetzen(st); ton.zurueck(); }
    } else if ((a.ki && chef()) || (a.mein && (a.fertig || autopilot)) || (vorschau && a.ki)) {
      const e = laeuft ? kiSteuer(a, st, spiel, dt) : { lenk: 0, gas: 0, bremse: 0 };
      befehle.set(a, e);
      if (laeuft && e.feuer && kannFeuern(a) && !a.fertig) spiel.waffen.druecke(a, e.rueck);
      if (laeuft && a.haelt && !e.halten) spiel.waffen.loslassen(a);
      if (laeuft && (a.steckt > 3.5 || a.falsch > 2.5)) a.zuruecksetzen(st);
    }
  }
  // KI näher an die Menschen ranholen (nicht zu weit vorne, nicht abgehängt)
  const menschen = spiel.autos.filter((a) => !a.ki);
  if (menschen.length && chef()) {
    const bester = Math.max(...menschen.map((a) => a.s)), schlechtester = Math.min(...menschen.map((a) => a.s));
    for (const a of spiel.autos) if (a.ki) {
      const S = stufe(einst.stufe), basis = a.ki_?.koennen ?? S.koennen;
      a.tempoFaktor = basis * (a.s > bester + 60 ? S.vorne : a.s < schlechtester - 50 ? S.hinten : a.s < schlechtester - 20 ? (1 + S.hinten) / 2 : 1);
    }
  }

  // Menschen hinten holen ein wenig auf: bis zu 6 % mehr Tempo, je weiter der Erste weg ist
  const vorn = Math.max(...spiel.autos.map((a) => a.s));
  for (const a of spiel.autos) if (!a.ki && spiel.gehoertMir(a)) a.tempoFaktor = 1 + 0.06 * Math.min(1, Math.max(0, vorn - a.s - 15) / 120);

  // Physik in kleinen Schritten
  const n = Math.ceil(dt / (1 / 90)), h = dt / n;
  for (let k = 0; k < n; k++) {
    for (const a of spiel.autos) {
      const e = befehle.get(a);
      if (!e) continue; // fremdes Auto: kommt übers Netz
      const ev = a.schritt(st, e, h, zeit);
      if (ev.bande) { effekte.funken(a.x, a.y + 0.4, a.z, 6); if (a.mein) ton.bande(ev.bande, a); }
      if (ev.turbo) ton.turbo(a);
      if (ev.driftTurbo) { effekte.funken(a.x, a.y + 0.4, a.z, 10, ev.driftTurbo > 1.8 ? '#ff6af0' : ev.driftTurbo > 1.2 ? '#ffb020' : '#5fd7ff'); if (a.mein) { ton.driftTurbo(a); if (ev.driftTurbo > 1.2) meldung(a, ev.driftTurbo > 1.8 ? 'Super-Drift!' : 'Drift-Turbo!', 0.9, true); } }
      if (ev.driftWeg) effekte.qualm(a.x - Math.sin(a.winkel) * 1.2, a.y + 0.3, a.z - Math.cos(a.winkel) * 1.2, '#8a8a8a', 0.5); // Bande berührt: Turbo verpufft
      if (ev.landung) { effekte.staub(a.x, a.y, a.z, staubFarbe(a), 6); ton.landung(a); }
    }
    stoesse();
  }
  for (const a of spiel.autos) if (!befehle.has(a)) fremdNachfuehren(a, dt);

  // Runden, Ziel
  for (const a of spiel.autos) {
    if (!spiel.gehoertMir(a) || a.fertig) continue;
    const nr = Math.max(0, Math.floor(a.s / st.L) + 1);
    if (nr > a.runde) {
      if (a.runde >= 1) {
        const rz = zeit - a.rundenStart; a.letzteRunde = rz;
        if (!a.besteRunde || rz < a.besteRunde) a.besteRunde = rz;
      }
      a.rundenStart = zeit; a.runde = nr;
      if (nr > r.runden) {
        a.fertig = true; a.zielZeit = zeit;
        runde.sende({ t: 'z', a: a.id, zeit, beste: a.besteRunde });
        if (a.mein) { ton.ziel(); meldung(a, 'Ziel!', 99); rekordMerken(a); }
        if (!r.ersterImZiel && !a.ki) r.ersterImZiel = zeit;
      } else if (a.mein && nr > 1) {
        if (nr === r.runden) { meldung(a, 'Letzte Runde!', 2); ton.runde(true); } else { meldung(a, `Runde ${nr} von ${r.runden}`, 1.8, true); ton.runde(); }
      }
    }
    if (a.mein && a.falsch > 1.2) meldung(a, 'Falsche Richtung!', 0.3, true);
  }

  // Kisten
  for (const k of spiel.kisten) {
    if (!k.da) { k.zurueck -= dt; if (k.zurueck <= 0) k.da = true; }
    const ziel = k.da ? 1 : 0;
    k.mesh.scale.setScalar(k.mesh.scale.x + (ziel - k.mesh.scale.x) * Math.min(1, dt * 8) + 1e-4);
    k.mesh.visible = k.mesh.scale.x > 0.02;
    k.mesh.rotation.set(0.5, zeit * 1.6 + k.n, 0.3);
    k.mesh.position.y = k.y + Math.sin(zeit * 3 + k.n) * 0.18;
    if (!k.da) continue;
    for (const a of spiel.autos) {
      if (!spiel.gehoertMir(a) || a.fertig) continue;
      if ((a.x - k.x) ** 2 + (a.z - k.z) ** 2 > 2.3 * 2.3 || Math.abs(a.y + 1 - k.y) > 2.5) continue;
      kisteWeg(k);
      runde.sende({ t: 'k', n: k.n });
      if (a.items.length < MAX_ITEMS) { spiel.waffen.ausKiste(a); if (a.mein) ton.kiste(a); }
      break;
    }
  }
  for (const a of spiel.autos) if (a.itemRoll > 0) a.itemRoll -= dt;
  // Rollende Bälle (Bällebad): wegschubsen und abprallen, jedes Gerät für seine eigenen Autos
  for (const h of spiel.strecke.hindernisse || []) for (const a of spiel.autos) {
    if (!spiel.gehoertMir(a) || a.fertig) continue;
    const dx = a.x - h.x, dz = a.z - h.z, d = Math.hypot(dx, dz), r = h.r + 1.1;
    if (d >= r || d < 1e-4 || Math.abs(a.y - h.y) > h.r + 1.5) continue;
    const nx = dx / d, nz = dz / d, vn = a.vx * nx + a.vz * nz;
    a.x += nx * (r - d); a.z += nz * (r - d);
    if (vn < 0) { a.vx -= 1.6 * vn * nx; a.vz -= 1.6 * vn * nz; a.vx *= 0.8; a.vz *= 0.8; if (h.stoss !== undefined) h.stoss = Math.min(1.5, -vn / 14); if (a.mein && vn < -6) ton.bande(-vn * 2, a); }
  }

  spiel.waffen.schritt(dt);

  // Teilchen
  for (const a of spiel.autos) {
    const fx = Math.sin(a.winkel), fz = Math.cos(a.winkel);
    if (a.boden && a.tempo > 6) {
      if (!a.aufStrasse && Math.random() < 0.7) effekte.staub(a.x - fx * 1.2, a.y, a.z - fz * 1.2, staubFarbe(a), 1);
      else if (Math.abs(a.seitlich || 0) > 3.8 && Math.random() < 0.5) effekte.qualm(a.x - fx, a.y + 0.2, a.z - fz, st.def.id === 'kuehlschrank' ? '#ffffff' : '#d5d5d5', 0.3);
      else if (Math.random() < 0.25) effekte.staub(a.x - fx * 1.2, a.y, a.z - fz * 1.2, staubFarbe(a), 1);
    }
    // Drift: Funken an den Hinterrädern, blau, dann orange, dann pink (wie viel Turbo schon geladen ist)
    if (a.boden && (a.drift || 0) > 0.5 && a.tempo > 8 && a.driftZeit > 0.4 && Math.random() < 0.55) {
      const fb = a.driftZeit > 1.8 ? '#ff6af0' : a.driftZeit > 1.2 ? '#ffb020' : '#5fd7ff';
      for (const s of [-0.75, 0.75]) effekte.funken(a.x - fx * 1.1 - fz * s, a.y + 0.15, a.z - fz * 1.1 + fx * s, 1, fb);
    }
    if (a.mein) ton.quietschen(a, a.boden && a.tempo > 8 ? Math.min(1, Math.abs(a.seitlich || 0) / 9) : 0);
    if (a.turbo > 0 && !a.amSeil) for (const s of [-0.3, 0.3]) effekte.flamme(a.x - fx * 1.35 - fz * s, a.y + 0.55, a.z - fz * 1.35 + fx * s, -a.vx, -a.vz);
    if (a.stoer > 0 && Math.random() < 0.5) effekte.blitze(a.x, a.y + 0.6, a.z);
    if (a.dreh > 0 && Math.random() < 0.4) effekte.qualm(a.x, a.y + 0.5, a.z, '#777', 0.5);
  }
  effekte.schritt(dt);
  if (einst.grafik > 0) spuren.schritt(spiel.autos);
  r.uhr = (r.uhr || 0) + dt;
  st.aktualisieren(r.uhr, dt, spiel.autos);
  // Startampel: fünf rote Lampen gehen nacheinander an, bei LOS werden alle grün
  const an = r.phase === 'zaehlen' ? Math.min(5, Math.floor((3.8 - r.zaehler) / 0.66)) : 0, gruen = r.phase === 'laeuft' && r.zeit < 1.5 && !vorschau;
  st.startlampen.forEach((m, k) => { m.emissive.set(gruen ? '#20ff40' : '#ff2020'); m.emissiveIntensity = gruen || k < an ? 4 : 0; });

  // Plätze, Motorgeräusch, Bild
  platzierungen();
  ton.hoerer = spiel.autos.filter((a) => a.mein);
  if (sichten[0]) ton.blick(sichten[0].kamera);
  for (const a of spiel.autos) { ton.motor(a, !vorschau && (laeuft || r.phase === 'zaehlen')); a.zeige(dt, st); }

  // Funk: meine Autos (Gastgeber: auch die KI)
  funkZeit -= dt;
  if (inRunde() && funkZeit <= 0 && !vorschau) {
    funkZeit = 0.05;
    const meine = spiel.autos.filter((a) => spiel.gehoertMir(a));
    if (meine.length) runde.funke({ t: 'p', a: meine.map((a) => [a.id, r1(a.x), r1(a.y), r1(a.z), r2(a.winkel), r1(a.vx), r1(a.vz), r1(a.vy), r1(a.s), (a.dreh > 0 ? 1 : 0) | (a.turbo > 0 ? 2 : 0) | (a.schild > 0 ? 4 : 0) | (a.stoer > 0 ? 8 : 0) | (a.boden ? 16 : 0) | (a.haelt === 'falle' ? 32 : 0) | (a.haelt === 'schild' ? 64 : 0) | (a.item && mechVon(a.item) === 'spitze' ? 128 : 0) | (a.blase > 0 ? 256 : 0)]) });
  }

  // Ende des Rennens
  if (!vorschau && (chef() || !inRunde()) && !r.ende) {
    const alleMenschen = spiel.autos.filter((a) => !a.ki);
    const fertig = alleMenschen.length && alleMenschen.every((a) => a.fertig);
    const kiAlle = spiel.autos.every((a) => a.fertig);
    if (fertig || kiAlle || (r.ersterImZiel && zeit - r.ersterImZiel > 30)) {
      r.ende = true;
      setTimeout(() => rennenEnde(), fertig ? 2200 : 400);
    }
  }
}
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
const staubFarbe = (a) => spurVon(spiel.strecke, a.i)[0]; // je nach Belag unter dem Auto

function kisteWeg(k) { if (!k.da) return; k.da = false; k.zurueck = 3.5; effekte.funken(k.x, k.y, k.z, 14, '#ffd36a'); }

// Autos stoßen sich gegenseitig weg. Fremde Autos schieben nur, bewegt werden nur eigene.
function stoesse() {
  const l = spiel.autos, R = PHYSIK.radius * 2;
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i], b = l[j];
    const am = spiel.gehoertMir(a), bm = spiel.gehoertMir(b);
    if (!am && !bm) continue;
    const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
    if (d2 > R * R || d2 < 1e-6 || Math.abs(a.y - b.y) > 1.6) continue;
    const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, tief = R - d;
    // Schwere Autos werden weniger weggeschoben (Masse des Autotyps)
    const ma = a.typ.masse, mb = b.typ.masse, ta = mb / (ma + mb), tb = ma / (ma + mb);
    const wa = am && bm ? ta : am ? 1 : 0, wb = am && bm ? tb : bm ? 1 : 0;
    a.x -= nx * tief * wa; a.z -= nz * tief * wa; b.x += nx * tief * wb; b.z += nz * tief * wb;
    const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
    if (rv < 0) {
      const imp = -rv * 0.9;
      if (am) { a.vx -= nx * imp * ta * 2 * (bm ? 0.5 : 1); a.vz -= nz * imp * ta * 2 * (bm ? 0.5 : 1); }
      if (bm) { b.vx += nx * imp * tb * 2 * (am ? 0.5 : 1); b.vz += nz * imp * tb * 2 * (am ? 0.5 : 1); }
      if (imp > 6 && (a.mein || b.mein)) { ton.bande(imp, a); effekte.funken((a.x + b.x) / 2, a.y + 0.5, (a.z + b.z) / 2, 4); }
    }
  }
}

// Autos anderer Geräte: zwischen zwei Funksprüchen weiterrechnen und weich hinziehen
function fremdNachfuehren(a, dt) {
  const n = a.netz;
  if (!n) return;
  n.x += n.vx * dt; n.z += n.vz * dt; n.alter += dt;
  if (!n.boden) { n.y += n.vy * dt; n.vy -= PHYSIK.schwere * dt; }
  const fern = (a.x - n.x) ** 2 + (a.z - n.z) ** 2 > 64;
  const k = fern ? 1 : Math.min(1, dt * 10);
  a.x += (n.x - a.x) * k; a.z += (n.z - a.z) * k; a.y += (n.y - a.y) * k;
  let dw = n.w - a.winkel; while (dw > Math.PI) dw -= 2 * Math.PI; while (dw < -Math.PI) dw += 2 * Math.PI;
  a.winkel += dw * k;
  if (n.alter < 1) { a.vx = n.vx; a.vz = n.vz; } else { a.vx = a.vz = 0; }
  a.s = n.s;
  const info = finde(spiel.strecke, a.x, a.y, a.z, a.i);
  a.i = info.i; a.quer = info.quer; a.hoehe = info.hoehe; a.aufStrasse = Math.abs(info.quer) < spiel.strecke.breite / 2 + 0.7;
  a.boden = n.boden; a.gier = dw * 4;
  a.dreh = n.zustand & 1 ? 0.2 : 0; a.turbo = n.zustand & 2 ? 0.2 : 0; a.schild = n.zustand & 4 ? 0.2 : 0; a.stoer = n.zustand & 8 ? 0.2 : 0;
  a.haelt = (a.haltSperre || 0) > rennen.zeit ? null : n.zustand & 32 ? 'falle' : n.zustand & 64 ? 'schild' : null; a.hatJaeger = !!(n.zustand & 128); a.blase = n.zustand & 256 ? 0.2 : 0;
}

const rekordId = (st) => '3:' + st.thema + ':' + st.id; // Fassung 3: neue Strecken, neue Bestenliste
function rekordMerken(a) {
  const id = rekordId(STRECKEN[rennen.strecke]) + '@' + rennen.stufe; // Rekorde je Schwierigkeit: die Klassen sind verschieden schnell
  const r = rekorde[id] || {};
  // Wer und mit welchem Auto (für die Bestenliste)
  const wer = { name: a.name, auto: a.typ ? a.typ.name : '' };
  if (a.besteRunde && (!r.runde || a.besteRunde < r.runde)) { r.runde = a.besteRunde; r.rundeWer = wer; }
  const k = 'rennen' + rennen.runden;
  if (!r[k] || a.zielZeit < r[k]) { r[k] = a.zielZeit; r[k + 'Wer'] = wer; }
  rekorde[id] = r; sichern('rekorde', rekorde);
}

function rennenEnde(liste) {
  if (!rennen || vorschau) return;
  const l = liste ? liste.map((id) => spiel.autos.find((a) => a.id === id)).filter(Boolean) : platzierungen();
  if (!liste) {
    if (cup) l.forEach((a, k) => { cup.punkte[a.id] = (cup.punkte[a.id] || 0) + (PUNKTE[k] || 0); cup.namen[a.id] = [a.name, a.farbe]; });
    if (inRunde()) runde.sende({ t: 'ende', liste: l.map((a) => a.id), zeiten: l.map((a) => [a.fertig ? r2(a.zielZeit) : 0, r2(a.besteRunde || 0)]), cup });
  }
  rennen.ergebnis = l;
  modus = 'ergebnis'; wahl = 0;
  zeigeMenue();
}

// ---------- Himmelsrichtungs-Lenkung ----------
// Stick oder Pfeile zeigen auf dem Bildschirm, wohin das Auto fahren soll (hoch = nach oben im Bild).
// Das Auto dreht sich dorthin und gibt Gas, je weiter der Stick gedrückt ist. A/RT gibt zusätzlich Gas, B/LT bremst.
const kompass = () => einst.lenkung === 0 && festeAnsicht();
function kompassFahren(a) {
  const e = ein.fahren(a.quelle, false, true);
  const r = ein.richtung(a.quelle), s = sichten[0];
  e.lenk = 0;
  if (r.m > 0 && s && s.fest) {
    const hx = -s.fest.richtung.x, hz = -s.fest.richtung.z, l = Math.hypot(hx, hz) || 1; // „oben im Bild“ auf dem Boden
    const ox = hx / l, oz = hz / l, rx = -oz, rz = ox;
    const dx = rx * r.x + ox * r.y, dz = rz * r.x + oz * r.y;
    let d = Math.atan2(dx, dz) - a.winkel;
    while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    e.lenk = Math.max(-1, Math.min(1, -d * 2.4));
    if (!e.bremse) e.gas = Math.max(e.gas, r.m * (Math.abs(d) > 2.2 ? 0.6 : 1));
    e.rueck = Math.abs(d) > 2.3; // Stick zeigt nach hinten: Gegenstand nach hinten
    // An der Bande festgefahren und die Richtung zeigt weg: kurz zurücksetzen und dabei die Nase zur Richtung drehen
    a.kompStau = a.tempo < 2.5 && Math.abs(d) > 0.9 && e.gas > 0 ? (a.kompStau || 0) + 1 / 60 : 0;
    if (a.kompStau > 0.35) { a.kompRueck = 0.75; a.kompStau = 0; }
    if (a.kompRueck > 0) { a.kompRueck -= 1 / 60; e.gas = 0; e.bremse = 1; e.lenk = Math.max(-1, Math.min(1, d * 2.4)); }
  }
  if (einst.autoGas && !e.bremse) e.gas = 1;
  return e;
}

// ---------- Kamera ----------
// Feste Kamera schräg von oben über der ganzen Strecke. Sie atmet ein wenig und lehnt sich leicht zu den eigenen Autos.
// Ist die Touch-Steuerung der CoMsole eingeblendet? Dann hält das Spiel unten Platz frei (Klasse „kreuz“ am body)
const KREUZ_HOEHE = 200;
setInterval(() => {
  let an = false;
  try { an = window.parent !== window && !!(window.parent.CoMsole && window.parent.CoMsole.virtuellesPad && window.parent.CoMsole.virtuellesPad()); } catch { /* fremder Ursprung */ }
  if (document.body.classList.contains('kreuz') !== an) { document.body.classList.toggle('kreuz', an); if (modus !== 'rennen') zeigeMenue(); }
}, 400);
// Hinter dem Menü fliegt die Kamera durchs Zimmer: im Titel einmal rundherum über alle Bahnen, in der Auswahl nah um die gewählte Strecke
const flug = { p: new THREE.Vector3(), z: new THREE.Vector3(), an: false, t: 0, st: null };
function flugKamera(s, dt) {
  const cam = s.kamera, st = spiel.strecke, [B, T2] = st.raum.groesse, g = st.grenzen; flug.t += dt;
  const hoch = s.b < s.h, nahe = modus !== 'titel', w = flug.t * (nahe ? 0.1 : 0.07) + 0.6, q = new THREE.Vector3(), z = new THREE.Vector3();
  if (nahe) { // Schwenk um die gewählte Strecke
    const gr = Math.max(g.maxX - g.minX, (g.maxZ - g.minZ) * 1.1), r = gr * (hoch ? 1.25 : 0.72) + 30; let y = 0; for (const p of st.P) y += p.y / st.N;
    z.set(g.mitteX, y, g.mitteZ); q.set(g.mitteX + Math.sin(w) * r * 0.75, y + r * 0.85, g.mitteZ + Math.cos(w) * r * 0.75);
  } else { // Rundflug: mal hoch über dem ganzen Zimmer, mal tief über den Bahnen
    const tief = 0.5 - 0.5 * Math.cos(flug.t * 0.16), r = (hoch ? 430 : 330) * (1 - 0.52 * tief), h = (hoch ? 330 : 235) * (1 - 0.66 * tief) + 12;
    q.set(B / 2 + Math.sin(w) * r, h, T2 / 2 + Math.cos(w) * r * 0.86); z.set(B / 2 - Math.sin(w + 0.5) * 60 * tief, 18, T2 / 2 - Math.cos(w + 0.5) * 50 * tief);
  }
  const k = flug.an && flug.st === st.def.thema ? 1 - Math.exp(-dt * 1.6) : 1; flug.p.lerp(q, k); flug.z.lerp(z, k); flug.an = true; flug.st = st.def.thema;
  cam.fov = 40; cam.aspect = s.b / Math.max(1, s.h); cam.near = 1.5; cam.far = 2400;
  // Die Strecke kommt in den Teil des Bilds, den das Menü frei lässt: über das Regal, neben die Knöpfe des Titels
  const regal = nahe && menueEl.querySelector('.regal'), oben = regal ? Math.max(0.25, Math.min(1, regal.getBoundingClientRect().top / Math.max(1, innerHeight))) : 1;
  flug.oben = flug.oben ? flug.oben + (oben - flug.oben) * (1 - Math.exp(-dt * 5)) : oben; flug.seite = (flug.seite || 0) + ((modus === 'titel' && !hoch ? 0.15 : 0) - (flug.seite || 0)) * (1 - Math.exp(-dt * 4));
  cam.setViewOffset(s.b, s.h, -flug.seite * s.b, ((1 - flug.oben) / 2) * s.h, s.b, s.h);
  cam.position.copy(flug.p); if (flug.oben < 1) cam.position.sub(flug.z).multiplyScalar(1 + (1 - flug.oben) * 0.75).add(flug.z); cam.lookAt(flug.z); s.fest = null;
}

// Wohin die Bahn vor dem Auto führt: Die Mitte des Bilds rückt dorthin, damit man die nächsten Kurven früh sieht und hinter sich noch genug.
// Gibt die Ecken zurück, die im Bild liegen müssen (bei einem Auto: genau die Bildmitte)
function vorausblick(a, dt) {
  const st = spiel.strecke, v = (a.voraus ||= { x: 0, z: 0 }); let x = 0, z = 0; const n = [5, 9, 13];
  for (const k of n) { const p = st.P[(a.i + k) % st.N]; x += (p.x - a.x) / n.length; z += (p.z - a.z) / n.length; }
  const l = Math.hypot(x, z) || 1, soll = Math.min(17, l * 0.62) * Math.min(1, 0.45 + a.tempo / 30), k = 1 - Math.exp(-dt * 1.5);
  v.x += ((x / l) * soll - v.x) * k; v.z += ((z / l) * soll - v.z) * k;
  return eigeneSichtAutos().length > 1 ? [{ x: 0, z: 0 }, v] : [v];
}
function festeKamera(s, t, dt) {
  const cam = s.kamera, st = spiel.strecke;
  if (vorschau) { flugKamera(s, dt); return; }
  let frei = 1;
  // Die Touch-Steuerung der CoMsole liegt unten über dem Bild: hochkant bleibt die Strecke darüber
  if (document.body.classList.contains('kreuz') && s.b < s.h * 1.2 && sichten.length === 1) frei = Math.min(frei, Math.max(0.3, (innerHeight - KREUZ_HOEHE) / innerHeight));
  frei = Math.round(frei * 50) / 50;
  const aspect = s.b / Math.max(1, s.h * frei);
  if (!s.fest || s.fest.aspect !== aspect || s.fest.st !== st) {
    s.fest = { ...uebersichtBerechnen(st, aspect), aspect, st, mitte: null, zoom: 1 };
    cam.fov = s.fest.fov; cam.aspect = aspect; cam.near = 2; cam.far = s.fest.abstand * 3 + 400;
    if (frei < 1) cam.setViewOffset(s.b, s.h * frei, 0, 0, s.b, s.h); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  const f = s.fest;
  // Bodenachsen des Bildes: oben (weg von der Kamera) und rechts
  const ox = -f.richtung.x, oz = -f.richtung.z, ol = Math.hypot(ox, oz) || 1, oben = { x: ox / ol, z: oz / ol }, rechts = { x: -oben.z, z: oben.x };
  const neig = Math.asin(Math.min(1, f.richtung.y));
  const halbH0 = f.abstand * Math.tan((f.fov * Math.PI) / 360), halbB0 = halbH0 * aspect, halbT0 = halbH0 / Math.sin(neig);
  // So weit hinein, dass alle eigenen Autos mit Rand ins Bild passen
  const autos = (s.autos || []).filter((a) => !a.fertig);
  const nah = rennen && !vorschau && autos.length;
  let zoomZiel = 1, mx = f.ziel.x, mz = f.ziel.z, my = f.ziel.y;
  if (nah) {
    let r0 = 1e9, r1 = -1e9, o0 = 1e9, o1 = -1e9;
    const seit = halbB0 * f.zoom * 0.5; // im schmalen Bild rückt der Blick seitlich nur so weit voraus, dass das Auto gut im Bild bleibt
    for (const a of autos) for (const v of vorausblick(a, dt)) {
      const vr = v.x * rechts.x + v.z * rechts.z, ab = Math.max(-seit, Math.min(seit, vr)) - vr, dx = a.x + v.x + rechts.x * ab - f.ziel.x, dz = a.z + v.z + rechts.z * ab - f.ziel.z, r = dx * rechts.x + dz * rechts.z, o = dx * oben.x + dz * oben.z;
      r0 = Math.min(r0, r); r1 = Math.max(r1, r); o0 = Math.min(o0, o); o1 = Math.max(o1, o);
    }
    const rand = autos.length > 1 ? 19 : 14, halb = (s.b < s.h ? 33 : 24) + 4 * Math.min(1, Math.max(...autos.map((a) => a.tempo)) / 34); // so viele Einheiten sieht man mindestens nach oben und unten, bei Tempo mehr
    zoomZiel = Math.min(1, Math.max(halb / halbH0, ((r1 - r0) / 2 + rand) / halbB0, ((o1 - o0) / 2 + rand) / halbT0));
    // Mitte zu den Autos, aber nie über den Rand der Gesamtansicht hinaus
    const z = f.zoom, rm = Math.max(-halbB0 * (1 - z), Math.min(halbB0 * (1 - z), (r0 + r1) / 2)), om = Math.max(-halbT0 * (1 - z), Math.min(halbT0 * (1 - z), (o0 + o1) / 2));
    mx = f.ziel.x + rechts.x * rm + oben.x * om; mz = f.ziel.z + rechts.z * rm + oben.z * om;
    // Nicht über die Zimmerwand hinausschauen, wenn im Zimmer noch etwas zu sehen ist (das Auto bleibt dabei immer gut im Bild)
    const quer = Math.abs(rechts.x) > 0.7, hx = (quer ? halbB0 : halbT0) * z, hz = (quer ? halbT0 : halbB0) * z, [rb, rt] = st.raum.groesse, innen = (v, h, g) => { const r = Math.min(h * 0.8, g / 2), n = Math.max(r, Math.min(g - r, v)); return Math.max(v - h * 0.42, Math.min(v + h * 0.42, n)); };
    mx = innen(mx, hx, rb); mz = innen(mz, hz, rt);
  }
  if (nah) my = autos.reduce((h, a) => h + a.hoehe, 0) / autos.length;
  if (!f.mitte) f.mitte = new THREE.Vector3(mx, my, mz);
  f.mitte.y += (my - f.mitte.y) * (1 - Math.exp(-dt * 2));
  const k = 1 - Math.exp(-dt * (nah ? 4.5 : 2.2));
  f.zoom += (zoomZiel - f.zoom) * (1 - Math.exp(-dt * 1.5));
  f.mitte.x += (mx - f.mitte.x) * k; f.mitte.z += (mz - f.mitte.z) * k;
  const atmen = Math.sin(t * 0.21) * 0.01, wiegen = nah ? 0 : Math.sin(t * 0.13) * 0.012; // beim Lenken nach Himmelsrichtung nicht drehen
  const d = f.abstand * f.zoom * (1 + atmen);
  const richtung = f.richtung.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), wiegen);
  cam.position.copy(f.mitte).addScaledVector(richtung, d);
  cam.lookAt(f.mitte);
}

function kameraFuehren(s, dt, t = performance.now() / 1000) {
  if (s.festAn) { festeKamera(s, t, dt); return; }
  const cam = s.kamera, a = s.auto;
  // Hochkant liegt unten die Touch-Steuerung der CoMsole: Das Bild endet darüber
  const frei = document.body.classList.contains('kreuz') && s.b < s.h * 1.2 && sichten.length === 1 ? Math.max(0.3, (innerHeight - KREUZ_HOEHE) / innerHeight) : 1;
  s.fest = null; s.frei = frei; s.schub = (s.schub || 0) + ((a && a.turbo > 0 ? 1 : 0) - (s.schub || 0)) * (1 - Math.exp(-dt * 5));
  cam.aspect = s.b / Math.max(1, s.h * frei);
  cam.fov = (cam.aspect < 0.8 ? 72 : 60) + s.schub * 7; // im Turbo reißt das Bild ein wenig auf
  cam.near = 0.5; cam.far = 900;
  if (frei < 1) cam.setViewOffset(s.b, s.h * frei, 0, 0, s.b, s.h); else if (cam.view?.enabled) cam.clearViewOffset();
  cam.updateProjectionMatrix();
  if (s.uebersicht || !a) { // Blick von oben auf die ganze Strecke
    const gz = spiel.strecke.grenzen, w = Math.max(gz.maxX - gz.minX, gz.maxZ - gz.minZ);
    cam.position.set(gz.mitteX, w * 1.05, gz.mitteZ - w * 0.35); cam.lookAt(gz.mitteX, 0, gz.mitteZ);
    return;
  }
  if (s.pos === null) { s.w = a.winkel; s.pos = new THREE.Vector3(); }
  if (a.dreh <= 0) { let dw = a.winkel - s.w; while (dw > Math.PI) dw -= 2 * Math.PI; while (dw < -Math.PI) dw += 2 * Math.PI; s.w += dw * Math.min(1, dt * 3.2); }
  // Direkt dahinter und tief, wie im Kart. Hinter einer Kuppe liegt die Bahn höher als das Auto: Die Kamera bleibt immer darüber
  const st = spiel.strecke, abstand = 9.2, hoehe = 5.1, vor = 9; let grund = Math.max(a.y, a.hoehe);
  for (let k = 1; k <= 4; k++) { const p = st.P[(a.i - k + st.N) % st.N]; if (Math.abs(p.y - grund) < 6) grund = Math.max(grund, p.y - 1.6); }
  const ziel = new THREE.Vector3(a.x - Math.sin(s.w) * abstand, grund + hoehe, a.z - Math.cos(s.w) * abstand);
  if (s.pos.lengthSq() === 0) s.pos.copy(ziel);
  const kw = 1 - Math.exp(-dt * 13); s.pos.x += (ziel.x - s.pos.x) * kw; s.pos.z += (ziel.z - s.pos.z) * kw; s.pos.y += (ziel.y - s.pos.y) * (1 - Math.exp(-dt * 7));
  cam.position.copy(s.pos);
  cam.lookAt(a.x + Math.sin(s.w) * vor, a.y + 1.7, a.z + Math.cos(s.w) * vor);
}

// ---------- HUD ----------
// Gegenstand-Feld: Jedes Auto trägt höchstens einen Gegenstand. Frisch gezogen rollt er kurz durch, bis er feststeht.
// knopf: das ✕ daneben zum Wegwerfen (auf dem Handy der einzige Weg, sonst auch LB oder Q).
function kannFeuern(a) { return a.items.length > 0 && !(a.itemRoll > 0); }
function wegwerfen(a) {
  if (!a.items.length || a.fertig) return;
  a.items.length = 0; a.itemRoll = 0; a.haelt = null;
  effekte.funken(a.x, a.y + 1, a.z, 8, '#ffffff');
  ton.weg(a);
}
// Das ✕ neben dem Gegenstandsfeld (Touch und Maus)
addEventListener('pointerdown', (e) => {
  const b = e.target.closest && e.target.closest('#hud .weg');
  if (!b || !rennen || vorschau || pause || rennen.phase !== 'laeuft') return;
  if (b._auto && b._auto.mein) { e.preventDefault(); wegwerfen(b._auto); }
});
function itemZeigen(el, a, knopf = false) {
  const it = a.items[0], rollt = a.itemRoll > 0;
  let klasse = 'item', html = '', rand = '';
  if (!it) klasse += ' leer';
  else {
    const ks = weltVon(rennen.strecke).items, art = rollt ? ks[Math.floor(rennen.zeit * 14) % ks.length] : it.art;
    if (rollt) klasse += ' rollt';
    rand = ITEMS[art].farbe;
    html = symbol(art) + (it.munition > 1 && !rollt ? `<b>×${it.munition}</b>` : a.haelt ? '<b>▼</b>' : ''); // ▼: hängt hinten dran
  }
  if (el._html !== html) { el.innerHTML = html; el._html = html; }
  if (el._k !== klasse) { el._k = klasse; el.className = klasse; }
  el.style.borderColor = rand;
  if (knopf && knopf.hidden !== (!it || a.fertig)) knopf.hidden = !it || a.fertig;
}
function meldungVon(a) {
  const m = rennen.meldungen.get(a.id);
  if (m && m.bis > rennen.zeit) return [m.text === 'Ziel!' ? `Ziel! ${a.rang}. Platz` : m.text, m.klein];
  return ['', false];
}
function startText() {
  if (rennen.phase === 'zaehlen') return rennen.zaehler > 3 ? 'Bereit?' : String(Math.ceil(rennen.zaehler));
  return rennen.zeit < 1 ? 'LOS!' : '';
}
const v3 = new THREE.Vector3();
// Vorwarnung: Ein Geschoss oder der Spitzenjäger kommt. Das Zeichen sitzt neben dem Auto auf der Seite, von der es anfliegt
// (hinter dem Auto gefahren: am unteren Rand), pocht schneller, je näher es ist, und die Tafel des Fahrers leuchtet rot.
function warnungZeigen(halter, a, kamera, b, h, rand, tafel) {
  let el = halter._warn; const w = a.fertig ? null : a.warnung;
  if (!w) { if (el && el.style.display !== 'none') { el.style.display = 'none'; if (tafel) tafel.style.boxShadow = ''; } return; }
  if (!el || !el.isConnected) { el = halter._warn = document.createElement('div'); el.className = 'warnung'; el.style.cssText = 'position:absolute;left:0;top:0;display:grid;place-items:center;width:clamp(46px,9vmin,84px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff3 30%,#e8281ee0 72%);border:3px solid #fff;box-shadow:0 0 18px #ff3a2a;z-index:4'; halter.appendChild(el); }
  if (el._aus !== w.aus) { el._aus = w.aus; el.innerHTML = symbol(w.aus) + '<b style="position:absolute;right:-0.15em;top:-0.35em;font:900 clamp(20px,4.6vmin,42px) system-ui;color:#ffe04a;text-shadow:0 2px 0 #000,0 0 4px #000">!</b>'; el.firstChild.style.cssText = 'width:72%;height:72%;filter:drop-shadow(0 2px 2px #0009)'; }
  el.style.display = 'grid';
  let x = b / 2, y = h * 0.86;
  if (rand) { v3.set(a.x, a.y + 1, a.z).project(kamera); x = Math.max(40, ((v3.x + 1) / 2) * b - Math.min(h, b) * 0.24); y = ((1 - v3.y) / 2) * h; }
  else {
    v3.set(a.x, a.y + 1, a.z).project(kamera); const ax = ((v3.x + 1) / 2) * b, ay = ((1 - v3.y) / 2) * h;
    v3.set(w.x, w.y + 1, w.z).project(kamera); let dx = ((v3.x + 1) / 2) * b - ax, dy = ((1 - v3.y) / 2) * h - ay; const l = Math.hypot(dx, dy) || 1, weit = Math.min(h, b) * 0.25;
    x = Math.max(50, Math.min(b - 50, ax + (dx / l) * weit)); y = Math.max(50, Math.min(h - 50, ay + (dy / l) * weit));
  }
  const eile = Math.max(0, 1 - w.sek / 3), puls = 1 + Math.abs(Math.sin(rennen.zeit * (5 + eile * 13))) * (0.12 + eile * 0.2);
  el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${puls})`;
  if (tafel) tafel.style.boxShadow = `0 0 0 ${2 + eile * 4}px #ff3a2a, 0 0 ${14 + eile * 26}px #ff3a2a`;
}
// Fernbedienung: Das eigene Bild flimmert kurz wie eine alte Videokassette beim Zurückspulen
function spulbildZeigen(halter, a) {
  let el = halter._band; const an = a.flimmer > 0;
  if (!an) { if (el) { el.remove(); halter._band = null; } return; }
  if (!el || !el.isConnected) { el = halter._band = document.createElement('div'); el.style.cssText = "position:absolute;inset:0;z-index:3;background:repeating-linear-gradient(0deg,#0004 0 2px,#fff1 2px 4px,#0000 4px 6px);font:900 clamp(24px,7vmin,64px) ui-monospace,Menlo,monospace;color:#eafff6;text-shadow:3px 0 #ff2a5a,-3px 0 #2affe0"; el.innerHTML = '<i style="position:absolute;left:0;right:0;height:9%;background:linear-gradient(#fff0,#fff9,#8ff5,#fff0)"></i><i style="position:absolute;left:0;right:0;height:4%;background:#ff2a5a40"></i><span style="position:absolute;left:5%;bottom:9%">◀◀ REW</span>'; halter.prepend(el); }
  const t = rennen.zeit; el.children[0].style.top = `${100 - ((t * 190) % 115)}%`; el.children[1].style.top = `${(t * 330) % 100}%`; el.children[2].style.opacity = Math.floor(t * 9) % 3 ? 1 : 0.35;
  el.style.transform = `translateX(${Math.sin(t * 97) * 5}px)`; el.style.opacity = Math.min(1, a.flimmer * 5);
}
const schreib = (el, t) => { if (el._t !== t) { el._t = t; el.innerHTML = t; } };
const anstossen = (el, klasse) => { el.classList.remove(klasse); void el.offsetWidth; el.classList.add(klasse); }; // Animation neu starten
// Tafel und Schild eines Fahrers. s: seine Sicht. Rangwechsel, neuer Gegenstand und neue Runde springen kurz auf
function feldZeichnen(f, s, dt) {
  const a = f.auto, letzte = a.runde >= rennen.runden && !a.fertig && rennen.runden > 1, ru = Math.max(1, Math.min(rennen.runden, a.runde)), it = a.items[0], fest = it && !(a.itemRoll > 0) ? it.art : '';
  for (const [el, lang] of [[f.platz, 1], [f.amPlatz, 0]]) { schreib(el, `${a.rang}<small>.${lang ? `<em>/${spiel.autos.length}</em>` : ''}</small>`); const k = 'platz p' + Math.min(4, a.rang); if (el._k !== k) { el._k = k; el.className = k; } }
  schreib(f.runde, a.fertig ? '<b>IM ZIEL</b>' : letzte ? `<small>Letzte</small> <b>${ru}/${rennen.runden}</b>` : `<small>Runde</small> <b>${ru}/${rennen.runden}</b>`);
  schreib(f.amRunde, a.fertig ? 'Ziel' : `<small>Runde</small>${ru}/${rennen.runden}`);
  f.el.classList.toggle('letzte', letzte); f.am.classList.toggle('letzte', letzte);
  schreib(f.zeit, zeitText(a.fertig ? a.zielZeit : rennen.zeit));
  itemZeigen(f.item, a, f.weg); itemZeigen(f.amItem, a);
  if (f.rang && f.rang !== a.rang && rennen.zeit > 1.5) { const k = a.rang < f.rang ? 'vor' : 'rueck'; for (const el of [f.platz, f.amPlatz]) { el.classList.remove('vor', 'rueck'); anstossen(el, k); } }
  if (f.ru && f.ru !== a.runde) { anstossen(f.runde, 'neu'); anstossen(f.amRunde, 'neu'); }
  if (fest && f.fest !== fest) { anstossen(f.item, 'da'); anstossen(f.amItem, 'da'); schreib(f.was, esc(ITEMS[fest].name)); anstossen(f.was, 'an'); }
  if (!it) f.was.classList.remove('an');
  f.rang = a.rang; f.ru = a.runde; f.fest = fest;
  // Das Schild hängt hinter dem Auto (in der Totale: gegen die Fahrtrichtung), so verdeckt es nie, was kommt
  const sh = s.h * (s.frei || 1), bild = (x, y, z) => { v3.set(x, y, z).project(s.kamera); return [((v3.x + 1) / 2) * s.b, ((1 - v3.y) / 2) * s.h]; };
  const [ax, ay] = bild(a.x, a.y + 0.8, a.z), [bx, by] = bild(a.x - Math.sin(a.winkel) * 3, a.y + 0.8, a.z - Math.cos(a.winkel) * 3), gr = Math.hypot(...bild(a.x + s.kamera.matrixWorld.elements[0] * 2.6, a.y + 0.8 + s.kamera.matrixWorld.elements[1] * 2.6, a.z + s.kamera.matrixWorld.elements[2] * 2.6).map((v, k) => v - (k ? ay : ax)));
  const soll = s.festAn ? Math.atan2(by - ay, bx - ax) : Math.PI / 2; if (f.w === null) f.w = soll;
  let d = soll - f.w; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; f.w += d * (1 - Math.exp(-dt * 3.5));
  const hb = f.am.offsetWidth / 2, hh = f.am.offsetHeight / 2, c = Math.cos(f.w), n = Math.sin(f.w), weit = gr * (s.festAn ? 1.15 : 0.62) + Math.min(hb / Math.max(1e-3, Math.abs(c)), hh / Math.max(1e-3, Math.abs(n)));
  const x = Math.max(hb + 6, Math.min(s.b - hb - 6, ax + c * weit)), y = Math.max(hh + 6, Math.min(sh - hh - 6, ay + n * weit));
  f.x = x; f.y = y; f.hb = hb; f.hh = hh; if (!s.festAn) schildSetzen(f, 0, dt);
  f.am.classList.toggle('ziel', !!a.fertig);
}
function schildSetzen(f, soll, dt) { f.ab = (f.ab || 0) + (soll - (f.ab || 0)) * (1 - Math.exp(-dt * 8)); f.am.style.transform = `translate(${f.x.toFixed(1)}px, ${(f.y + f.ab).toFixed(1)}px) translate(-50%, -50%)`; }
// Fahren mehrere dicht beisammen, rücken ihre Schilder auseinander
function schilderOrdnen(l, dt) {
  const y = l.map((f) => f.y);
  for (let r = 0; r < 6; r++) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a.auto.fertig || b.auto.fertig || Math.abs(a.x - b.x) > a.hb + b.hb + 2) continue; const d = y[i] - y[j] - 0.01, eng = a.hh + b.hh + 5 - Math.abs(d); if (eng > 0) { const v = (Math.sign(d) * eng) / 2; y[i] += v; y[j] -= v; } }
  l.forEach((f, k) => schildSetzen(f, y[k] - f.y, dt));
}
let hudUhr = 0;
function hudZeichnen() {
  if (!rennen || vorschau) return;
  const start = startText(), jetzt = performance.now(), dt = Math.min(0.1, (jetzt - hudUhr) / 1000); hudUhr = jetzt;
  for (const s of sichten) {
    if (s.festAn) {
      if (!s.gross) continue;
      const allein = s.felder.length === 1; s.frei = s.fest ? Math.min(1, (s.b / s.h) / s.fest.aspect) : 1;
      for (const f of s.felder) {
        const a = f.auto, [text, klein] = meldungVon(a); feldZeichnen(f, s, dt);
        if (!allein) { if (f.meldung.textContent !== text) f.meldung.textContent = text; f.meldung.className = 'meldung' + (klein ? ' klein' : ''); }
        else { const t = start || text; if (s.gross.textContent !== t) { s.gross.textContent = t; if (t) anstossen(s.gross, 'auf'); } s.gross.classList.toggle('klein', !start); }
        const halter = (f.zeichen ||= f.el.parentNode.appendChild(Object.assign(document.createElement('div'), { style: 'position:absolute;inset:0;pointer-events:none' })));
        warnungZeigen(halter, a, s.kamera, s.b, s.h, false, f.el); if (allein) spulbildZeigen(halter, a);
      }
      schilderOrdnen(s.felder, dt);
      if (!allein && s.gross.textContent !== start) s.gross.textContent = start;
      // Rangliste am Rand
      const html = [...spiel.autos].sort((a, b) => a.rang - b.rang).map((a) => `<div class="${a.mein ? 'ich' : ''}"><i style="background:${a.farbe}"></i>${a.rang}. ${esc(a.name)}${a.fertig ? ' ✓' : ''}</div>`).join('');
      if (s.stand._html !== html) { s.stand.innerHTML = html; s.stand._html = html; }
      continue;
    }
    const a = s.auto, t = s.teile;
    if (!a || !t) continue;
    feldZeichnen(s.feld, s, dt);
    schreib(t.tempo, `${Math.round(a.tempo * 1.6)}<small> km/h</small>`);
    warnungZeigen(s.el, a, s.kamera, s.b, s.h, true, s.feld.el); spulbildZeigen(s.el, a);
    let [text, klein] = meldungVon(a);
    if (start) { text = start; klein = false; }
    if (t.meldung.textContent !== text) t.meldung.textContent = text;
    t.meldung.className = 'meldung' + (klein ? ' klein' : '');
  }
  karteZeichnen();
}

// ---------- Menüs ----------
const menueEl = document.getElementById('menue');
function menueAus() { menueEl.className = 'aus'; menueEl.innerHTML = ''; menueEl.dataset.seite = ''; }
let menuePunkte = [];

function fahrerListe() {
  // Alle Fahrer, die beim Start dabei wären (für die Anzeige)
  if (inRunde() && !chef() && lobby) return lobby.fahrer;
  const l = lokale.map((f) => ({ name: f.name, auto: f.auto, hier: true, fern: istFern(f.quelle) }));
  if (inRunde()) for (const [p, liste] of fremde) if (runde.spieler.includes(p)) for (const f of liste) l.push({ name: f.name, auto: f.auto });
  return l;
}

// Siegerfeier am Ende der Meisterschaft: Pokal fliegt rein, Konfetti aus Papierschnipseln, Fanfare
let feierBis = 0;
function feiern(name, farbe, ich) {
  const el = document.getElementById('feier'), cv = el.querySelector('canvas'), g = cv.getContext('2d');
  el.querySelector('.f-titel').textContent = ich ? 'Du bist Meister!' : 'Meister!';
  const nameEl = el.querySelector('.f-name'); nameEl.textContent = name; nameEl.style.background = farbe;
  const pokal = el.querySelector('.pokal'); pokal.style.animation = 'none'; void pokal.offsetWidth; pokal.style.animation = '';
  el.hidden = false; ton.sieg();
  const B = cv.width = innerWidth, H = cv.height = innerHeight, farben = ['#e8453c', '#3a8ce0', '#ffd23f', '#3aaa4a', '#ff8a2a', '#a05ad8', '#ffffff', farbe];
  const stuecke = [];
  const schuss = (x, richtung) => { for (let k = 0; k < 90; k++) stuecke.push({ x, y: H + 10, vx: richtung * (120 + Math.random() * 420), vy: -(H * 0.9 + Math.random() * H * 0.7), w: 6 + Math.random() * 8, h: 4 + Math.random() * 5, dreh: Math.random() * 6, dv: (Math.random() - 0.5) * 14, f: farben[Math.floor(Math.random() * farben.length)] }); };
  schuss(0, 1); schuss(B, -1); setTimeout(() => { schuss(0, 1); schuss(B, -1); }, 900);
  const start = performance.now(); feierBis = start + 7000; let alt = start;
  const bild = (jetzt) => {
    const dt = Math.min(0.05, (jetzt - alt) / 1000); alt = jetzt;
    g.clearRect(0, 0, B, H);
    for (const s of stuecke) {
      s.vy += H * 0.9 * dt; s.vx *= 1 - 1.2 * dt; s.vy = Math.min(s.vy, 160 + s.w * 6); s.x += s.vx * dt + Math.sin(jetzt / 300 + s.dreh) * 30 * dt; s.y += s.vy * dt; s.dreh += s.dv * dt;
      g.save(); g.translate(s.x, s.y); g.rotate(s.dreh); g.scale(1, Math.cos(s.dreh * 1.7)); g.fillStyle = s.f; g.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); g.restore();
    }
    if (jetzt < feierBis) requestAnimationFrame(bild); else { el.hidden = true; g.clearRect(0, 0, B, H); }
  };
  requestAnimationFrame(bild);
}

// Welche Tasten die Fußzeile zeigt, richtet sich danach, womit zuletzt bedient wurde
let eingabeArt = matchMedia('(pointer: coarse)').matches ? 'finger' : 'taste';
let seite = 'strecke'; // in der Auswahl: erst die Strecke, dann Auto und Regeln
let wunsch = null;     // dieses Feld soll nach dem nächsten Zeichnen gewählt sein
const zuFeld = (id) => { wunsch = id; };
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const stufenPunkte = (n) => `<em class="stufe s${n}">${STUFEN[n].name}</em><span class="punkte s${n}">${STUFEN.map((_, i) => `<u class="${i <= n ? 'an' : ''}"></u>`).join('')}</span>`;
const foto = (nr, k = '') => `<img class="foto ${k}" src="bilder/${nr}.webp" alt="" draggable="false">`;
const raumFarbe = (nr) => `--raum:${weltVon(nr).farbe}`;
const tippZeile = (l) => (eingabeArt === 'finger' ? '' : `<div class="tipps">${l.filter(Boolean).map(([t, was]) => `<span>${[].concat(t).map((x) => M.taste(eingabeArt === 'pad' ? x : { A: 'Enter', B: 'Esc', X: 'Umschalt', Y: 'R', START: '', LB: 'Q', RB: 'E' }[x] ?? x, eingabeArt === 'pad')).filter((x) => !x.includes('><')).join('')} ${was}</span>`).join('')}</div>`);
let vorschauUhr = 0;
const vorschauSpaeter = (nr) => { clearTimeout(vorschauUhr); vorschauUhr = setTimeout(() => { if (modus === 'auswahl' && !fernAn() && rennen?.strecke !== nr) vorschauStarten(nr); }, 380); };
const streckeWaehlen = (nr) => { einst.strecke = nr; zuFeld('st' + nr); vorschauSpaeter(nr); lobbySenden(); };
const cupWaehlen = (m) => { cup = neuerCup(m); einst.cupM = m; zuFeld('cup' + m); vorschauSpaeter(cupStrecke()); lobbySenden(); };
const zumTitel = () => { modus = 'titel'; lokale = []; cup = null; zuFeld('rennen'); lobbySenden(); };

function zeigeMenue(folgen = false) {
  // Im Rennen gibt es kein Menü (nur das Pausenmenü). Ein Tipp auf „LOS!“ ruft danach noch zeigeMenue() auf.
  if (modus === 'rennen') { if (pause) pauseMenue(); else menueAus(); return; }
  if (modus === 'laden') return;
  if (fernAn()) { menueAus(); return; } // dieses Gerät ist Controller: Das Menü steht auf dem Bildschirm
  // Kommt oder geht jemand, rutschen die Felder: Das gewählte bleibt trotzdem gewählt
  const hier = modus + seite + !!cup; if (hier === zeigeMenue.hier && wunsch === null) wunsch = menuePunkte[wahl]?.id ?? null; zeigeMenue.hier = hier;
  let html = '';
  for (let runde2 = 0; runde2 < 2; runde2++) { // steht ein Wunschfeld aus, wird mit ihm noch einmal gebaut
    menuePunkte = []; const punkt = (inhalt, aktion, extra = {}) => { menuePunkte.push({ aktion, ...extra }); const k = menuePunkte.length - 1; return `<div class="feld ${extra.klasse || ''}${k === wahl ? ' an' : ''}${extra.aus ? ' aus' : ''}${extra.jetzt ? ' jetzt' : ''}" data-k="${k}"${extra.stil ? ` style="${extra.stil}"` : ''}>${inhalt}</div>`; };
    html = ({ titel: seiteTitel, bestenliste: seiteBesten, optionen: seiteOptionen, auswahl: inRunde() && !chef() ? seiteStart : seite === 'start' ? seiteStart : cup ? seiteCups : seiteStrecken, ergebnis: seiteErgebnis, cup: seiteCupstand }[modus] || seiteTitel)(punkt);
    if (wunsch !== null) { const k = menuePunkte.findIndex((p) => p.id === wunsch); wunsch = null; if (k >= 0 && k !== wahl) { wahl = k; continue; } }
    if ((!menuePunkte[wahl] || menuePunkte[wahl].aus) && menuePunkte.some((p) => !p.aus)) { wahl = menuePunkte.findIndex((p) => !p.aus); continue; }
    break;
  }
  const name = modus === 'auswahl' ? 'auswahl ' + (seite === 'start' || (inRunde() && !chef()) ? 'start' : 'strecke') : modus;
  menueEl.className = 's-' + name.replace(' ', ' s-'); M.einsetzen(menueEl, html, name + (cup ? 'c' : ''), folgen);
}

// ---------- Seiten ----------
const kopf = (punkt, titel, zurueck, rechts = '') => `<div class="kopf">${zurueck ? punkt('‹', zurueck, { klasse: 'zurueck', id: 'zurueck' }) : ''}<h2>${titel}</h2>${rechts}</div>`;

function seiteTitel(punkt) {
  const nr = einst.strecke;
  return `<div class="titel"><div class="logo">FERNLENKER</div><div class="titelknoepfe">` +
    punkt(`${foto(nr)}<span><b>Rennen</b><small>25 Strecken in 5 Zimmern</small></span>`, () => zurAuswahl(false), { klasse: 'schild haupt', id: 'rennen' }) +
    punkt('<span><b>Meisterschaft</b><small>11 Pokale</small></span>', () => zurAuswahl(true), { klasse: 'schild', id: 'cup' }) +
    punkt('<span><b>Bestenliste</b></span>', () => { modus = 'bestenliste'; wahl = 0; zuFeld('fertig'); }, { klasse: 'schild klein', id: 'besten' }) +
    punkt('<span><b>Optionen</b></span>', () => { modus = 'optionen'; wahl = 0; zuFeld('grafik'); }, { klasse: 'schild klein', id: 'optionen' }) +
    `</div>${tippZeile([['A', 'Auswählen']])}${inRunde() ? `<p class="still">Runde mit ${runde.spieler.length} Geräten</p>` : ''}</div>`;
}

const kurven = STRECKEN.map((s) => { // wie viele echte Kurven: für die Karte
  const P = s.punkte, N = P.length, w = (i) => { const a = P[i % N], b = P[(i + 3) % N]; return Math.atan2(b[0] - a[0], b[1] - a[1]); }; let n = 0, summe = 0;
  for (let i = 0; i < N; i++) { let d = w(i + 1) - w(i); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) > 0.05 && (summe === 0 || Math.sign(d) === Math.sign(summe))) summe += d; else { if (Math.abs(summe) > 0.7) n++; summe = Math.abs(d) > 0.05 ? d : 0; } }
  if (Math.abs(summe) > 0.7) n++; return n;
});
const hatRekord = (nr) => rekorde[rekordId(STRECKEN[nr]) + '@' + einst.stufe];

function seiteStrecken(punkt) {
  const nr = einst.strecke, welt = Math.floor(nr / 5), st = STRECKEN[nr], rek = hatRekord(nr);
  return `<div class="regal" style="${raumFarbe(nr)}">` + kopf(punkt, 'Strecke wählen', zumTitel) +
    `<div class="reiter">${WELTEN.map((w, k) => punkt(w.name, () => streckeWaehlen(k * 5 + (nr % 5)), { klasse: 'reiterblatt', stil: `--raum:${w.farbe}`, jetzt: k === welt, id: 'welt' + k, beiFokus: () => { einst.strecke = k * 5 + (nr % 5); vorschauSpaeter(einst.strecke); lobbySenden(); } })).join('')}</div>` +
    `<div class="karten">${[0, 1, 2, 3, 4].map((k) => { const n = welt * 5 + k, s = STRECKEN[n], r = hatRekord(n); return punkt(`${foto(n)}<span class="marke2">${ARTNAMEN[s.art]}</span>${M.plan(s)}<span class="kname">${s.name}</span>${r?.runde ? `<span class="krek">${zeitText(r.runde)}</span>` : ''}`, () => { einst.strecke = n; seite = 'start'; zuFeld('los'); vorschauSpaeter(n); lobbySenden(); }, { klasse: 'karte', id: 'st' + n, jetzt: n === nr, seitlich: (r2) => streckeWaehlen((n + r2 + STRECKEN.length) % STRECKEN.length), beiFokus: () => { einst.strecke = n; vorschauSpaeter(n); lobbySenden(); } }); }).join('')}</div>` +
    `<div class="erklaer"><p>${st.text}</p><div class="fakten"><span><b>${kurven[nr]}</b> Kurven</span><span><b>${rek?.runde ? zeitText(rek.runde) : '–'}</b> beste Runde</span></div></div>` +
    tippZeile([['A', 'Nehmen'], ['B', 'Zurück'], [['LB', 'RB'], 'Zimmer'], eingabeArt === 'pad' && ['START', 'Sofort los']]) + '</div>';
}

function seiteCups(punkt) {
  const m = cup.m, c = MEISTERSCHAFTEN[m];
  return `<div class="regal cups" style="${raumFarbe(c.liste[0])}">` + kopf(punkt, 'Pokal wählen', zumTitel) +
    `<div class="rolle pokale">${MEISTERSCHAFTEN.map((x, k) => punkt(`<span class="collage">${(x.liste.length > 5 ? [0, 6, 12, 18, 24] : x.liste).map((n) => foto(n)).join('')}</span><span class="kname">${x.name}</span><small>${x.liste.length} Rennen</small>`, () => { cupWaehlen(k); seite = 'start'; zuFeld('los'); }, { klasse: 'karte pokalkarte', stil: k < 5 ? `--raum:${WELTEN[k].farbe}` : '--raum:#d99a1c', id: 'cup' + k, jetzt: k === m, beiFokus: () => { cup = neuerCup(k); vorschauSpaeter(cupStrecke()); lobbySenden(); } })).join('')}</div>` +
    `<div class="erklaer"><p>${c.text}. Punkte: ${PUNKTE.join(' · ')}</p></div>` + tippZeile([['A', 'Nehmen'], ['B', 'Zurück']]) + '</div>';
}

function seiteStart(punkt) {
  const gast = inRunde() && !chef(), L = gast ? lobby : null, nr = L ? L.strecke : cup ? cupStrecke() : einst.strecke, st = STRECKEN[nr], cupAn = L ? L.cup : !!cup, cm = MEISTERSCHAFTEN[L ? L.cupM ?? 0 : cup ? cup.m : 0], stNr = L ? L.stufe ?? 1 : einst.stufe, ges = (v) => (r) => { v(r || 1); lobbySenden(); };
  let h = `<div class="blatt start" style="${raumFarbe(nr)}">` + kopf(punkt, cupAn ? cm.name : 'Auto und Regeln', gast ? null : () => { seite = 'strecke'; zuFeld(cup ? 'cup' + cup.m : 'st' + einst.strecke); }) + '<div class="rolle zwei"><div class="spalte autos">';
  lokale.forEach((l, k) => { const ty = autoTyp(l.auto), f = autoFarbe(k);
    h += punkt(`<b class="pfeil" data-r="-1">‹</b><img class="autobild" src="${M.autoBild(renderer, bildwerk.umgebung, ty, f, k + 1)}" alt=""><b class="pfeil" data-r="1">›</b><div class="autotext"><span class="fahrername" style="--f:${f}">${esc(l.name)}</span><b>${esc(ty.name)}</b> <small>${esc(ty.art)}</small><p>${esc(ty.text)}</p>${autoWerte(ty)}</div>${lokale.length > 1 ? '<i class="raus" data-x="1" aria-label="Aussteigen">✕</i>' : ''}`, (r) => autoWechseln(k, r || 1), { werte: true, auto: k, klasse: `autokarte${lokale.length > 1 ? ' schmal' : ''}`, id: 'auto' + k, beiX: lokale.length > 1 ? () => aussteigen(l.quelle) : null }); });
  if (lokale.length < MAX_LOKAL && eingabeArt !== 'finger') h += `<div class="platzfrei">Noch jemand? Auf dem Controller ${M.taste('A')} drücken</div>`;
  const andere = fahrerListe().filter((f) => !f.hier && (!gast || !lokale.some((l) => l.name === f.name)));
  if (andere.length) h += `<div class="mitfahrer">${andere.map((f) => `<span>${esc(f.name)}${f.auto ? ` <small>${esc(autoTyp(f.auto).name)}</small>` : ''}</span>`).join('')}</div>`;
  h += '</div><div class="spalte regeln">';
  h += cupAn ? `<div class="etappen">${cm.liste.slice(0, 25).map((n) => `<span style="${raumFarbe(n)}" title="${STRECKEN[n].name}">${M.plan(STRECKEN[n])}</span>`).join('')}</div>` : `<div class="gewaehlt">${foto(nr)}${M.plan(st)}<div><b>${st.name}</b><small>${weltVon(nr).name} · ${ARTNAMEN[st.art]}</small></div></div>`;
  h += punkt(M.steller('Runden', L ? L.runden : einst.runden), ges((r) => { einst.runden = ((einst.runden - 1 + r + 20) % 20) + 1; }), { werte: true, aus: gast, klasse: 'zeile', id: 'runden' });
  h += punkt(M.steller('Computer-Fahrer', L ? L.ki : einst.ki), ges((r) => { einst.ki = (einst.ki + r + 8) % 8; }), { werte: true, aus: gast, klasse: 'zeile', id: 'ki' });
  h += punkt(M.steller('Schwierigkeit', stufenPunkte(stNr)), ges((r) => { einst.stufe = (einst.stufe + r + STUFEN.length) % STUFEN.length; }), { werte: true, aus: gast, klasse: 'zeile', id: 'stufe' });
  if (gast) { const z = fernZiele(); if (z.length) h += punkt('<span class="s-name">Als Controller benutzen<small>Dein Auto fährt dann auf einem anderen Bildschirm</small></span>', () => fernWaehlen(1), { klasse: 'zeile' }); }
  h += '</div></div>';
  h += gast ? `<div class="warten">${lobby ? 'Warte auf den Gastgeber …' : 'Verbinde …'}</div>` : punkt('<b>LOS!</b>', () => losFahren(), { klasse: 'los', id: 'los', aus: !lokale.length });
  return h + tippZeile([!gast && ['A', 'Auswählen'], [['◀', '▶'], 'Umstellen'], ['Y', 'Mein Auto wechseln'], !gast && ['B', 'Zurück'], !gast && eingabeArt === 'pad' && ['START', 'Los']]) + '</div>';
}
function autoWerte(ty) {
  const balken = (feld) => { const w = AUTOTYPEN.map((t) => t[feld]), lo = Math.min(...w), hi = Math.max(...w); return Math.round(18 + ((ty[feld] - lo) / (hi - lo || 1)) * 82); };
  return `<div class="werte">${[['Tempo', 'vmax'], ['Anzug', 'beschl'], ['Grip', 'grip'], ['Drift', 'drift'], ['Wucht', 'masse']].map(([n, f]) => `<span>${n}</span><i><u style="width:${balken(f)}%"></u></i>`).join('')}</div>`;
}
function aussteigen(quelle) { lokale = lokale.filter((l) => l.quelle !== quelle); namenNeu(); ton.zurueck(); meldSenden(); lobbySenden(); }

function seiteBesten(punkt) {
  // Rekorde aller Strecken eines Zimmers für eine Schwierigkeit: beste Runde und bestes Rennen mit der eingestellten Rundenzahl
  const bl = einst.bl || (einst.bl = { welt: Math.floor(einst.strecke / 5), stufe: einst.stufe }), wer = (w) => (w ? `<small>${esc(w.name)}${w.auto ? ' · ' + esc(w.auto) : ''}</small>` : '');
  let h = `<div class="blatt besten" style="--raum:${WELTEN[bl.welt].farbe}">` + kopf(punkt, 'Bestenliste', () => { sichern('einst', einst); modus = 'titel'; zuFeld('besten'); }) +
    `<div class="reiter">${WELTEN.map((w, k) => punkt(w.name, () => { bl.welt = k; zuFeld('bw' + k); }, { klasse: 'reiterblatt', stil: `--raum:${w.farbe}`, jetzt: k === bl.welt, id: 'bw' + k, beiFokus: () => { bl.welt = k; } })).join('')}</div><div class="rolle"><table>`;
  for (let k = 0; k < 5; k++) { const nr = bl.welt * 5 + k, st = STRECKEN[nr], rek = rekorde[rekordId(st) + '@' + bl.stufe] || {}, rr = rundenFuer(nr, einst.runden), rk = rek['rennen' + einst.runden] ? einst.runden : rr, z = rek['rennen' + rk];
    h += `<tr><td class="bild">${foto(nr)}</td><td><b>${st.name}</b><small>${ARTNAMEN[st.art]}</small></td><td class="r"><em>Runde</em>${rek.runde ? zeitText(rek.runde) + wer(rek.rundeWer) : '–'}</td><td class="r"><em>${rk} Runden</em>${z ? zeitText(z) + wer(rek['rennen' + rk + 'Wer']) : '–'}</td></tr>`; }
  h += '</table></div><div class="paar">' + punkt(M.steller('Schwierigkeit', stufenPunkte(bl.stufe)), (r) => { bl.stufe = (bl.stufe + (r || 1) + STUFEN.length) % STUFEN.length; }, { werte: true, klasse: 'zeile', id: 'fertig' }) + punkt(M.steller('Rennen über', `${einst.runden} ${einst.runden === 1 ? 'Runde' : 'Runden'}`), (r) => { einst.runden = ((einst.runden - 1 + (r || 1) + 20) % 20) + 1; }, { werte: true, klasse: 'zeile' });
  return h + '</div>' + tippZeile([[['◀', '▶'], 'Umstellen'], [['LB', 'RB'], 'Zimmer'], ['B', 'Zurück']]) + '</div>';
}

const HILFEN = [0, 1, 1.5];
const tonFelder = (punkt) => punkt(M.regler('Musik', einst.lautMusik), (r) => { einst.lautMusik = klemme(einst.lautMusik + (r || 1), 0, 10); einst.musik = einst.lautMusik > 0; lautSetzen(); }, { werte: true, klasse: 'zeile' }) +
  punkt(M.regler('Motoren und Geräusche', einst.lautSpiel), (r) => { einst.lautSpiel = klemme(einst.lautSpiel + (r || 1), 0, 10); lautSetzen(); }, { werte: true, klasse: 'zeile' });
function seiteOptionen(punkt) {
  const band = (label, namen, an, setze, extra = {}) => punkt(M.wahlband(label, namen, an), (r, o) => { setze(o ?? (r ? klemme(an + r, 0, namen.length - 1) : (an + 1) % namen.length)); }, { werte: true, klasse: 'zeile mitband', ...extra });
  const zeile = (was, pad, tast) => `<tr><td>${was}</td><td>${pad}</td><td>${tast}</td></tr>`, P = M.taste, T = (t) => M.taste(t, false);
  return '<div class="blatt optionen">' + kopf(punkt, 'Optionen', () => { sichern('einst', einst); modus = 'titel'; zuFeld('optionen'); }) + '<div class="rolle zwei"><div class="spalte"><h3>Bild</h3>' +
    band('Grafik', ['Schnell', 'Schön', 'Ultra'], einst.grafik, (v) => { einst.grafik = v; groesse(); }, { id: 'grafik' }) +
    band('Kamera', ANSICHTEN, einst.ansicht, (v) => { einst.ansicht = v; }) +
    '<h3>Ton</h3>' + tonFelder(punkt) + '<h3>Fahren</h3>' +
    band('Lenkung', LENKUNGEN, einst.ansicht === 0 ? einst.lenkung : 1, (v) => { einst.lenkung = v; }, { aus: einst.ansicht === 1 }) +
    band('Gas', ['Selbst', 'Automatisch'], einst.autoGas ? 1 : 0, (v) => { einst.autoGas = !!v; }) +
    band('Aufholhilfe', ['Aus', 'Normal', 'Stark'], Math.max(0, HILFEN.indexOf(einst.hilfe)), (v) => { einst.hilfe = HILFEN[v]; }) +
    `</div><div class="spalte"><h3>Steuerung</h3><table class="belegung"><tr><th></th><th>Controller</th><th>Tastatur</th></tr>` +
    zeile('Lenken', kompass() ? 'Stick zeigt die Richtung' : 'Stick', `${T('←')}${T('→')}`) + zeile('Gas', kompass() ? `Stick, ${P('A')}` : P('A'), kompass() ? 'Pfeiltasten' : T('↑')) + zeile('Bremse', P('B'), kompass() ? T('X') : T('↓')) + zeile('Gegenstand', P('X'), T('Leer')) + zeile('Hinterherziehen', `${P('X')} halten`, `${T('Leer')} halten`) + zeile('Wegwerfen', P('LB'), T('Q')) + zeile('Zurück auf die Bahn', P('Y'), T('R')) + zeile('Kamera wechseln', P('SELECT'), T('C')) + zeile('Pause', P('START'), T('Esc')) +
    '</table><p class="still">Motorgeräusch: Akkuschrauber-Aufnahme „Drill 1“ von dklon (opengameart.org, CC-BY 3.0)</p></div></div>' + tippZeile([[['◀', '▶'], 'Umstellen'], ['B', 'Fertig']]) + '</div>';
}

const autoZu = (a) => `<img class="autobild" src="${M.autoBild(renderer, bildwerk.umgebung, a.typ || AUTOTYPEN[0], a.farbe, a.nummer || 1)}" alt="">`;
function seiteErgebnis(punkt) {
  const l = rennen.ergebnis || [], imCup = !!cup, schnell = Math.min(...l.map((a) => a.besteRunde || 1e9)), nr = rennen.strecke;
  const h = `<div class="blatt ergebnis" style="${raumFarbe(nr)}">` + kopf(punkt, STRECKEN[nr].name, null) + `<div class="rolle"><div class="podest">${[1, 0, 2].map((k) => { const a = l[k]; return a ? `<div class="stufe${k + 1}${a.mein ? ' ich' : ''}">${autoZu(a)}<b>${esc(a.name)}</b><span>${k + 1}</span></div>` : ''; }).join('')}</div><table>` +
    l.map((a, k) => `<tr class="${a.mein ? 'ich' : ''}"><td class="rang">${k + 1}</td><td><i class="farbpunkt" style="background:${a.farbe}"></i>${esc(a.name)}</td><td class="r">${a.fertig ? zeitText(a.zielZeit) : 'unterwegs'}</td><td class="r leise">${a.besteRunde ? (a.besteRunde === schnell ? '★ ' : '') + zeitText(a.besteRunde) : ''}</td>${imCup ? `<td class="r">+${PUNKTE[k] || 0}</td>` : ''}</tr>`).join('') + '</table><p class="still">Rechts: beste Runde, ★ schnellste im Feld</p></div>';
  if (inRunde() && !chef()) return h + '<div class="warten">Der Gastgeber geht weiter.</div></div>';
  const auswahl = () => { cup = null; runde.sende({ t: 'abbruch' }); zurAuswahl(false); };
  return h + '<div class="paar">' + (imCup ? punkt('<b>Zum Stand</b>', () => { modus = 'cup'; wahl = 0; runde.sende({ t: 'cupstand' }); }, { klasse: 'knopf stark' }) :
    punkt('<b>Nochmal</b>', () => losFahren(), { klasse: 'knopf stark' }) + punkt(`<b>Nächste Strecke</b>`, () => { einst.strecke = (nr + 1) % STRECKEN.length; lobbySenden(); losFahren(); }, { klasse: 'knopf' }) + punkt('<b>Zur Auswahl</b>', auswahl, { klasse: 'knopf' })) + '</div>' + tippZeile([['A', 'Auswählen']]) + '</div>';
}
function seiteCupstand(punkt) {
  const stand = Object.entries(cup.punkte).sort((a, b) => b[1] - a[1]), fertig = cup.nr >= cup.liste.length - 1, hoch = stand[0]?.[1] || 1;
  if (fertig && stand.length && !cup.gefeiert) { const [nm, f] = cup.namen[stand[0][0]] || [stand[0][0], '#888']; cup.gefeiert = true; feiern(nm, f, stand[0][0].startsWith(`m${runde.ich}_`)); }
  let h = `<div class="blatt cupstand" style="${raumFarbe(cup.liste[cup.nr])}">` + kopf(punkt, fertig ? `Endstand ${cup.name}` : cup.name, null, `<span class="rechts">Rennen ${cup.nr + 1} von ${cup.liste.length}</span>`) +
    `<div class="etappen klein">${cup.liste.map((n, k) => `<span class="${k <= cup.nr ? 'fertig' : k === cup.nr + 1 ? 'naechste' : ''}" style="${raumFarbe(n)}">${M.plan(STRECKEN[n])}</span>`).join('')}</div><div class="rolle"><table>` +
    stand.map(([id, p], k) => { const [nm, f] = cup.namen[id] || [id, '#888']; return `<tr class="${id.startsWith(`m${runde.ich}_`) ? 'ich' : ''}"><td class="rang">${fertig && k < 3 ? ['🥇', '🥈', '🥉'][k] : k + 1}</td><td><i class="farbpunkt" style="background:${f}"></i>${esc(nm)}</td><td class="saeule"><u style="width:${(p / hoch) * 100}%;background:${f}"></u></td><td class="r"><b>${p}</b></td></tr>`; }).join('') + '</table></div>';
  if (inRunde() && !chef()) return h + '<div class="warten">Der Gastgeber geht weiter.</div></div>';
  h += '<div class="paar">';
  if (!fertig) h += punkt(`<b>Weiter: ${STRECKEN[cup.liste[cup.nr + 1]].name}</b>`, () => { cup.nr++; losFahren(); }, { klasse: 'knopf stark' });
  else h += punkt('<b>Nochmal</b>', () => { cup = neuerCup(cup.m); losFahren(); }, { klasse: 'knopf stark' });
  return h + punkt(fertig ? '<b>Zur Auswahl</b>' : '<b>Aufhören</b>', () => { cup = null; runde.sende({ t: 'abbruch' }); zurAuswahl(false); }, { klasse: 'knopf' }) + '</div>' + tippZeile([['A', 'Auswählen']]) + '</div>';
}

function autoWechseln(k, r) {
  const l = lokale[k]; if (!l) return;
  const n = AUTOTYPEN.findIndex((t) => t.id === l.auto);
  l.auto = AUTOTYPEN[(Math.max(0, n) + r + AUTOTYPEN.length) % AUTOTYPEN.length].id;
  // Das Auto eines Handys merkt sich das Handy selbst (es erfährt es über den Stand)
  if (istFern(l.quelle)) { const g = fernGeraete.get(+l.quelle.slice(4)); if (g) g.auto = l.auto; }
  else { einst.autos[k] = l.auto; sichern('einst', einst); }
  meldSenden(); lobbySenden();
}

function ansichtWechseln(v = 1 - einst.ansicht) { einst.ansicht = v; sichern('einst', einst); sichtenAnordnen(); }
function pauseMenue(folgen = false) {
  menuePunkte = []; const punkt = (inhalt, aktion, extra = {}) => { menuePunkte.push({ aktion, ...extra }); const k = menuePunkte.length - 1; return `<div class="feld ${extra.klasse || ''}${k === pauseWahl ? ' an' : ''}" data-k="${k}">${inhalt}</div>`; };
  let h = `<div class="blatt pause">${kopf(punkt, 'Pause', null)}<div class="rolle">` + punkt('<b>Weiterfahren</b>', () => { pause = false; sichern('einst', einst); menueAus(); }, { klasse: 'knopf stark' });
  if (chef() || !inRunde()) h += '<div class="paar">' + punkt('<b>Neu starten</b>', () => losFahren(true), { klasse: 'knopf' }) + punkt('<b>Rennen beenden</b>', () => { runde.sende({ t: 'abbruch' }); cup = null; zurAuswahl(false); }, { klasse: 'knopf' }) + '</div>';
  h += punkt(M.wahlband('Kamera', ANSICHTEN, einst.ansicht), (r, o) => ansichtWechseln(o ?? 1 - einst.ansicht), { werte: true, klasse: 'zeile mitband' }) + tonFelder(punkt) + `</div>${alleHier() ? '' : '<p class="still">In der Runde fahren die anderen weiter.</p>'}${tippZeile([['A', 'Auswählen'], ['B', 'Weiterfahren']])}</div>`;
  menueEl.className = 's-pause'; M.einsetzen(menueEl, h, 'pause', folgen);
}

// Maus und Finger: ein Klick löst aus, die Pfeile stellen um. Die Maus wählt schon beim Darüberfahren
const feldAusfuehren = (k, r, o) => { const p = menuePunkte[k]; if (!p || p.aus) return; const vorher = modus; if (modus === 'rennen') pauseWahl = k; else wahl = k; if (p.werte) ton.klick(); else ton.ok(); if (modus === 'titel' && !lokale.length) lokale.push(standardFahrer()); p.aktion(r, o); if (vorher !== modus && modus === 'rennen' && !pause) return; zeigeMenue(); };
menueEl.addEventListener('click', (e) => {
  const el = e.target.closest('[data-k]'); if (!el) return; ton.starten(); const k = +el.dataset.k, p = menuePunkte[k], x = e.target.closest('[data-x]'), r = e.target.closest('[data-r]'), o = e.target.closest('[data-o]');
  if (x && p?.beiX) { p.beiX(); zeigeMenue(); return; }
  feldAusfuehren(k, r ? +r.dataset.r : p?.werte ? 1 : 0, o ? +o.dataset.o : undefined);
});
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || modus === 'laden') return; if (Math.abs(e.movementX) + Math.abs(e.movementY) < 1) return; const el = e.target.closest?.('#menue [data-k]'); if (!el) return; const k = +el.dataset.k; if (menuePunkte[k]?.aus || k === (modus === 'rennen' ? pauseWahl : wahl)) return; menueEl.querySelector('.feld.an')?.classList.remove('an'); el.classList.add('an'); if (modus === 'rennen') pauseWahl = k; else wahl = k; });
addEventListener('pointerdown', (e) => { const art = e.pointerType === 'mouse' ? 'taste' : 'finger'; if (art !== eingabeArt) eingabeArt = art; });

function zurAuswahl(alsCup) {
  cup = alsCup ? neuerCup(Math.min(MEISTERSCHAFTEN.length - 1, einst.cupM || 0)) : null;
  if (!lokale.length) lokale.push(standardFahrer()); // per Touch/Maus gewählt
  fernEinsteigen();
  modus = 'auswahl'; seite = 'strecke'; wahl = 0; pause = false;
  zuFeld(cup ? 'cup' + cup.m : 'st' + einst.strecke);
  vorschauStarten(cup ? cupStrecke() : einst.strecke);
  zeigeMenue(true); lobbySenden();
}

function vorschauStarten(nr) {
  const namen = [...KI_NAMEN].sort(() => Math.random() - 0.5);
  const grid = Array.from({ length: 6 }, (_, k) => ({ id: 'v' + k, name: namen[k], ki: true, platz: 0, farbe: autoFarbe(k), nummer: k + 1, auto: AUTOTYPEN[(k * 2 + 1) % AUTOTYPEN.length].id }));
  rennenStarten({ strecke: nr, runden: 999, grid, vorschau: true });
}

function losFahren(neu = false) {
  if (inRunde() && !chef()) return;
  const nr = cup ? cupStrecke() : einst.strecke;
  if (cup) einst.cupM = cup.m;
  sichern('einst', einst);
  const cfg = { strecke: nr, runden: cup ? rundenFuer(nr, einst.runden) : einst.runden, stufe: einst.stufe, hilfe: einst.hilfe, grid: aufstellung() };
  if (inRunde()) runde.sende({ t: 'start', ...cfg, cup: cup ? { m: cup.m, nr: cup.nr } : null });
  rennenStarten(cfg);
}

function lobbySenden() {
  if (!inRunde() || !chef()) return;
  runde.sende({ t: 'lobby', cupM: cup ? cup.m : 0, strecke: cup ? cupStrecke() : einst.strecke, runden: einst.runden, ki: einst.ki, stufe: einst.stufe, cup: !!cup, fahrer: fahrerListe().map((f) => ({ name: f.name, auto: f.auto })), plaetze: [...fremde.keys()], laeuft: modus === 'rennen' });
}
function meldSenden() { if (inRunde() && !chef()) runde.sende({ t: 'meld', fahrer: lokale.map((l) => ({ name: l.name, auto: l.auto })) }); }

// Neuer Fahrer an diesem Gerät
function fahrerName(k) {
  const grund = netzName(runde.ich);
  if (inRunde() || (runde.namen && runde.namen[runde.ich])) return k === 0 ? grund : `${grund} ${k + 1}`;
  return `Spieler ${k + 1}`;
}
// still: von selbst eingetragen, hat noch nichts gedrückt. Kommt ein Handy als Controller dazu, macht er ihm Platz.
function neuerFahrer(quelle, still = false) {
  const k = lokale.length;
  if (istFern(quelle)) { const p = +quelle.slice(4); return { quelle, name: netzName(p), auto: (fernGeraete.get(p) || {}).auto || lokalesAuto(k) }; }
  return { quelle, name: fahrerName(k), auto: lokalesAuto(k), still };
}
// Der Fahrer, den das Gerät von selbst einträgt: der erste Controller (auch die Touch-Steuerung), sonst die Tastatur
const standardFahrer = () => neuerFahrer(ein.quellen().find((q) => q !== 'tastatur' && !istFern(q)) || 'tastatur', true);
function namenNeu() { lokale.forEach((l, k) => { if (!istFern(l.quelle)) l.name = fahrerName(k); }); }
function mitmachen(quelle) {
  if (lokale.some((l) => l.quelle === quelle) || lokale.length >= MAX_LOKAL) return false;
  lokale.push(neuerFahrer(quelle));
  ton.ok(); meldSenden(); lobbySenden();
  return true;
}

// ---------- Eingaben im Menü ----------
function menueEingabe(dt) {
  const quellen = ein.quellen();
  for (const q of quellen) if (Object.values(ein.jetzt.get(q) || {}).some((v) => v === true)) { const art = q === 'tastatur' ? 'taste' : 'pad'; if (art !== eingabeArt) { eingabeArt = art; if (modus !== 'rennen') zeigeMenue(); } }
  if (modus === 'rennen') {
    if (!pause) for (const q of quellen) if (ein.gedrueckt(q, 'blick') && (q === 'tastatur' || lokale.some((l) => l.quelle === q))) { ton.klick(); ansichtWechseln(); break; }
    for (const q of quellen) {
      if (!ein.gedrueckt(q, 'start')) continue;
      if (!lokale.some((l) => l.quelle === q) && q !== 'tastatur') continue;
      pause = !pause; pauseWahl = 0; sichern('einst', einst);
      if (pause) { ton.klick(); pauseMenue(); } else menueAus();
      return;
    }
    if (pause) for (const q of quellen) if (felderBedienen(q, dt, () => pauseWahl, (k) => { pauseWahl = k; }, pauseMenue)) return; else if (ein.gedrueckt(q, 'b')) { pause = false; menueAus(); return; }
    return;
  }
  if (modus === 'laden') return;
  for (const q of quellen) {
    const fahrer = lokale.find((l) => l.quelle === q), dabei = !!fahrer, gast = inRunde() && !chef();
    if (fahrer && fahrer.still && Object.values(ein.jetzt.get(q) || {}).some((v) => v === true)) fahrer.still = false;
    // In der Auswahl: neue Controller steigen mit A ein, mit B wieder aus. Y wechselt das eigene Auto
    if (modus === 'auswahl' && !dabei && ein.gedrueckt(q, 'a')) { mitmachen(q); if (!gast) seite = 'start'; zeigeMenue(); continue; }
    if (modus === 'auswahl' && dabei && lokale[0].quelle !== q && ein.gedrueckt(q, 'b')) { aussteigen(q); zeigeMenue(); continue; }
    if (modus === 'auswahl' && dabei && (gast || seite === 'start') && ein.gedrueckt(q, 'y')) { ton.klick(); autoWechseln(lokale.indexOf(fahrer), 1); zeigeMenue(); continue; }
    if (q !== 'tastatur' && ein.gedrueckt(q, 'start') && modus === 'auswahl' && !gast && lokale.length) { ton.ok(); losFahren(); return; }
    for (const [t, r] of [['lb', -1], ['rb', 1]]) if (ein.gedrueckt(q, t)) {
      if (modus === 'bestenliste') { einst.bl.welt = (einst.bl.welt + r + 5) % 5; ton.klick(); zeigeMenue(); return; }
      if (modus === 'auswahl' && seite === 'strecke' && !cup && !gast) { ton.klick(); streckeWaehlen((einst.strecke + r * 5 + 25) % 25); zeigeMenue(true); return; }
    }
    if (modus === 'titel' && !lokale.length && (ein.gedrueckt(q, 'a') || (q !== 'tastatur' && ein.gedrueckt(q, 'start')))) lokale.push(neuerFahrer(q));
    if (ein.gedrueckt(q, 'b') && modus !== 'titel') { const z = menuePunkte.find((p) => p.id === 'zurueck'); if (z) { ton.zurueck(); z.aktion(); zeigeMenue(true); return; } }
    if (felderBedienen(q, dt, () => wahl, (k) => { wahl = k; }, zeigeMenue)) return;
  }
}
// Ein Feld weiter, umstellen oder auslösen. true: es hat sich etwas getan
function felderBedienen(q, dt, jetzt, setze, zeichne) {
  const los = (p, r) => { p.aktion(r); if (modus === 'rennen' && !pause) return; if (zeichne === pauseMenue && modus !== 'rennen') zeigeMenue(true); else zeichne(true); };
  for (const r of ['hoch', 'runter', 'links', 'rechts']) { if (!ein.menue(q, r, dt)) continue;
    const p = menuePunkte[jetzt()], seitlich = r === 'links' ? -1 : r === 'rechts' ? 1 : 0;
    if (seitlich && p && !p.aus && (p.werte || p.seitlich)) { ton.klick(); if (p.werte) los(p, seitlich); else { p.seitlich(seitlich); zeichne(true); } return true; }
    let n = M.nachbar(menueEl, jetzt(), r, (k) => menuePunkte[k] && !menuePunkte[k].aus);
    if (r === 'runter' && p?.id?.startsWith?.('welt')) n = menuePunkte.findIndex((x) => x.id === 'st' + einst.strecke);
    if (r === 'hoch' && p?.id?.startsWith?.('st')) n = menuePunkte.findIndex((x) => x.id === 'welt' + Math.floor(einst.strecke / 5));
    if (n !== jetzt()) { setze(n); menuePunkte[n].beiFokus?.(); ton.klick(); zeichne(true); return true; }
  }
  const p = menuePunkte[jetzt()]; if (!p || p.aus) return false;
  if (ein.gedrueckt(q, 'a') || (modus !== 'rennen' && q !== 'tastatur' && ein.gedrueckt(q, 'start'))) { if (p.werte) ton.klick(); else ton.ok(); los(p, p.werte ? 1 : 0); return true; }
  if (ein.gedrueckt(q, 'x') && p.beiX) { p.beiX(); zeichne(true); return true; }
  return false;
}

// ---------- Netz ----------
// Solange Autos und Zimmer noch laden, warten Nachrichten der anderen Geräte hier
let bereit = false; const wartend = [];
runde.beiDaten = (d, von) => {
  if (!bereit) { if (d && d.t !== 'p') wartend.push([d, von]); return; }
  if (!d || typeof d !== 'object') return;
  if (d.t === 'fern') { fernNachricht(d, von); return; }
  if (d.t === 'c') { if (fernGeraete.has(von)) ein.fernSetzen('fern' + von, d.p, +d.n || 0); return; }
  if (d.t === 'cs') { if (von === fernZiel) fernStand = { ...d, zeit: performance.now() }; return; }
  if (fernAn()) { if (d.t === 'lobby' && von === 0) lobby = d; return; } // als Controller läuft hier kein Rennen
  switch (d.t) {
    case 'meld': if (chef()) { fremde.set(von, (d.fahrer || []).slice(0, MAX_LOKAL).map((f) => ({ name: String(f.name || 'Gast').slice(0, 20), auto: autoTyp(f.auto).id }))); lobbySenden(); if (modus === 'auswahl') zeigeMenue(); } break;
    case 'lobby': if (von === 0) {
      lobby = d;
      // Der Gastgeber kennt mich noch nicht (meine Anmeldung kam zu früh): noch einmal melden
      if (lokale.length && !(d.plaetze || []).includes(runde.ich)) meldSenden(); if (!chef() && modus !== 'rennen' && modus !== 'ergebnis' && modus !== 'cup') { if (modus !== 'auswahl') { modus = 'auswahl'; wahl = 0; } if (!lokale.length) mitmachenAutomatisch(); fernEinsteigen(); if (!vorschau || rennen?.strecke !== d.strecke) vorschauStarten(d.strecke); zeigeMenue(); } } break;
    case 'start': if (von === 0) { cup = d.cup ? (cup && cup.m === d.cup.m ? cup : neuerCup(d.cup.m)) : null; if (cup) cup.nr = d.cup.nr; rennenStarten({ strecke: d.strecke, runden: d.runden, stufe: d.stufe, hilfe: d.hilfe, grid: d.grid }); } break;
    case 'p': if (rennen && !vorschau) for (const z of d.a || []) {
      const a = spiel.autos.find((x) => x.id === z[0]);
      if (!a || spiel.gehoertMir(a)) continue;
      a.netz = { x: z[1], y: z[2], z: z[3], w: z[4], vx: z[5], vz: z[6], vy: z[7], s: z[8], zustand: z[9], boden: !!(z[9] & 16), alter: 0 };
    } break;
    case 'w': if (rennen && !vorschau) spiel.waffen.fremderSchuss(d.d); break;
    case 'h': if (rennen && !vorschau) spiel.waffen.fremderTreffer(d); break;
    case 'j': if (rennen && !vorschau) spiel.waffen.fremderEinsatz(d); break;
    case 'k': if (rennen && !vorschau && spiel.kisten[d.n]) kisteWeg(spiel.kisten[d.n]); break;
    case 'z': if (rennen && !vorschau) {
      const a = spiel.autos.find((x) => x.id === d.a);
      if (a && !spiel.gehoertMir(a)) { a.fertig = true; a.zielZeit = +d.zeit || rennen.zeit; a.besteRunde = +d.beste || 0; if (!a.ki && !rennen.ersterImZiel) rennen.ersterImZiel = rennen.zeit; }
    } break;
    case 'ende': if (von === 0 && rennen) {
      (d.liste || []).forEach((id, k) => { const a = spiel.autos.find((x) => x.id === id); if (a && d.zeiten && d.zeiten[k]) { if (d.zeiten[k][0]) { a.fertig = true; a.zielZeit = d.zeiten[k][0]; } a.besteRunde = d.zeiten[k][1] || a.besteRunde; } });
      if (d.cup) cup = d.cup;
      rennenEnde(d.liste);
    } break;
    case 'cupstand': if (von === 0 && cup) { modus = 'cup'; zeigeMenue(); } break;
    case 'abbruch': if (von === 0) { pause = false; cup = null; modus = 'auswahl'; wahl = 0; fernEinsteigen(); vorschauStarten(lobby ? lobby.strecke : 0); zeigeMenue(); } break;
  }
};
runde.beiSpielern = (spieler) => {
  for (const p of [...fremde.keys()]) if (!spieler.includes(p)) fremde.delete(p);
  for (const p of [...steuerer.keys()]) if (!spieler.includes(p)) steuerer.delete(p);
  for (const p of [...fernGeraete.keys()]) if (!spieler.includes(p)) fernAbmelden(p);
  if (fernAn() && !spieler.includes(fernZiel)) fernSetzen(null); // mein Bildschirm ist gegangen
  if (fernAn()) { fernMelden(); return; } // wer neu ist, soll wissen, dass ich Controller bin
  // Autos von Geräten, die gegangen sind, verschwinden
  if (rennen && !vorschau) for (const a of [...spiel.autos]) if (!a.ki && !spieler.includes(a.platz)) { szene.remove(a.modell.wurzel, a.modell.fleck); spiel.autos = spiel.autos.filter((x) => x !== a); }
  if (chef()) lobbySenden(); else meldSenden();
  if (modus === 'auswahl' || modus === 'titel') zeigeMenue();
};
function mitmachenAutomatisch() {
  // Gäste fahren gleich mit dem ersten Controller (oder Touch) mit
  lokale.push(standardFahrer());
  meldSenden();
}

// ---------- Handy als Controller ----------
function fernMelden(an) { if (inRunde()) runde.sende({ t: 'fern', z: fernZiel, auto: lokalesAuto(0) }, an); }
// Reihum: selbst fahren, dann jedes Gerät, das Bildschirm sein kann
function fernWaehlen(r) {
  const liste = [null, ...fernZiele()];
  fernSetzen(liste[(Math.max(0, liste.indexOf(fernZiel)) + r + liste.length) % liste.length]);
}
function fernSetzen(ziel) {
  if (ziel === fernZiel || (ziel !== null && (chef() || !inRunde()))) return;
  fernZiel = ziel; fernStand = null; fernKnoepfe = -1; fernHtml = null;
  fernMelden();
  if (fernAn()) {
    lokale = []; meldSenden(); pause = false;
    ton.motorenAus(); ton.musik(false);
    menueAus();
    fernEl.hidden = false;
    wachBleiben();
  } else {
    fernEl.hidden = true;
    if (dreh.soll) drehSperren(false);
    modus = 'auswahl'; wahl = 0;
    if (!lokale.length) mitmachenAutomatisch();
    vorschauStarten(lobby ? lobby.strecke : 0);
    if (einst.musik) ton.musik(true);
    zeigeMenue();
  }
}
// Jemand sagt, für wen er Controller ist (oder dass er wieder selbst fährt)
function fernNachricht(d, von) {
  const z = Number.isInteger(d.z) && d.z !== von && von !== 0 ? d.z : null;
  if (z === null) steuerer.delete(von); else steuerer.set(von, z);
  if (fernAn()) {
    // Mein Bildschirm ist selbst Controller geworden. Haben wir uns gegenseitig gewählt, bleibt der kleinere Platz Bildschirm.
    if (von === fernZiel && z !== null && (z !== runde.ich || runde.ich < von)) fernSetzen(null);
    else if (z === runde.ich) { fernMelden(von); return; } // ich bin kein Bildschirm: Das Handy sucht sich ein anderes Gerät
  }
  if (z === runde.ich && !fernAn()) {
    fernGeraete.set(von, { auto: autoTyp(d.auto).id });
    ein.fernNeu('fern' + von);
    if (modus === 'auswahl') fernEinsteigen();
  } else fernAbmelden(von);
  if (modus === 'auswahl' && !fernAn()) zeigeMenue();
}
// Am Bildschirm: Jedes angemeldete Handy fährt mit
function fernEinsteigen() {
  let neu = false;
  for (const p of fernGeraete.keys()) {
    const q = 'fern' + p;
    if (lokale.some((l) => l.quelle === q)) continue;
    if (lokale.length === 1 && lokale[0].still) lokale = []; // dieses Gerät ist dann nur der Bildschirm (A drücken: wieder mitfahren)
    if (lokale.length >= MAX_LOKAL) break;
    lokale.push(neuerFahrer(q)); neu = true;
  }
  if (neu) { meldSenden(); lobbySenden(); }
}
function fernAbmelden(p) {
  if (!fernGeraete.delete(p)) return;
  const q = 'fern' + p;
  ein.fernWeg(q);
  if (!lokale.some((l) => l.quelle === q)) return;
  lokale = lokale.filter((l) => l.quelle !== q); namenNeu();
  if (!lokale.length && modus === 'auswahl') lokale.push(standardFahrer()); // das Gerät fährt wieder selbst
  meldSenden(); lobbySenden();
}
// Am Bildschirm: jedem Handy sagen, was bei seinem Auto los ist
function fernFunken(dt) {
  fernFunkUhr -= dt;
  if (fernFunkUhr > 0 || !fernGeraete.size) return;
  fernFunkUhr = 0.15;
  for (const p of fernGeraete.keys()) {
    const q = 'fern' + p, l = lokale.find((x) => x.quelle === q);
    const d = { t: 'cs', m: modus, dabei: l ? 1 : 0, voll: lokale.length >= MAX_LOKAL ? 1 : 0, auto: l ? l.auto : '', chef: chef() || !inRunde() ? 1 : 0, ko: kompass() ? 1 : 0, pause: pause ? 1 : 0 };
    const a = rennen && !vorschau ? spiel.autos.find((x) => x.mein && x.quelle === q) : null;
    if (a) Object.assign(d, { f: a.farbe, r: a.rang || 1, n: spiel.autos.length, ru: Math.max(1, Math.min(rennen.runden, a.runde)), rn: rennen.runden, fe: a.fertig ? 1 : 0,
      it: a.items.map((i) => i.art), mu: a.items[0] ? a.items[0].munition : 0, hae: a.haelt ? 1 : 0, wa: a.warnung ? a.warnung.aus : '', roll: a.itemRoll > 0 ? 1 : 0, me: meldungVon(a)[0], st: startText() });
    runde.funke(d, p);
  }
}
// Auf dem Handy: Eingaben schicken. Knöpfe sicher (sende), der Stick dazwischen 30-mal pro Sekunde (funke).
// Ist nichts gedrückt, reicht ein Lebenszeichen ab und zu.
function fernSteuern(dt) {
  const s = fernStand, faehrt = !!(s && s.m === 'rennen' && s.n && !s.pause && !s.fe); // im Menü lenkt die Neigung nicht
  radSchritt(dt, faehrt);
  const p = ein.packen(radAn() && faehrt ? rad.lenk : null), text = p.join();
  fernUhr -= dt;
  if (p[0] !== fernKnoepfe) { fernKnoepfe = p[0]; fernAlt = text; fernUhr = 0.033; runde.sende({ t: 'c', n: ++fernNr, p }, fernZiel); }
  else if (fernUhr <= 0) {
    const ruhig = text === fernAlt && !p[0] && !p[1] && !p[2] && !p[3] && !p[4];
    fernAlt = text; fernUhr = ruhig ? 0.3 : 0.033;
    runde.funke({ t: 'c', n: ++fernNr, p }, fernZiel);
  }
}
const FERN_RUETTELN = ['Getroffen!', 'Ausgerutscht!', 'Gestört!', 'Weggeschoben!', 'Zurückgespult!', 'Abgehoben!', 'Murmeln!', 'Nass gemacht!'];
function fernZeichnen() {
  const s = fernStand && performance.now() - fernStand.zeit < 2500 ? fernStand : null;
  const bild = esc(netzName(fernZiel));
  let mitte;
  if (!s) mitte = `<p>Verbinde mit ${bild} …</p>`;
  else if ((s.m === 'rennen' || s.m === 'ergebnis' || s.m === 'cup') && s.n) {
    const it = Array.isArray(s.it) ? s.it.filter((x) => ITEMS[x]) : [];
    const warn = ITEMS[s.wa] ? s.wa : '', text = s.pause ? 'Pause' : s.st || (warn ? `Achtung, ${ITEMS[warn].name}!` : s.me) || (s.m !== 'rennen' ? 'Rennen vorbei' : '');
    mitte = `<div class="fzeile"><div class="fplatz" style="color:${esc(s.f || '#fff')}">${s.r | 0}<small>/${s.n | 0}</small></div>` +
      `<div class="fitem${it.length ? '' : ' leer'}${s.roll ? ' rollt' : ''}"${it.length ? ` style="border-color:${ITEMS[it[0]].farbe}"` : ''}>${it.length ? symbol(it[0]) + (s.mu > 1 ? `<b>×${s.mu | 0}</b>` : s.hae ? '<b>▼</b>' : '') : ''}</div></div>` +
      `<div class="frunde">${s.fe ? 'IM ZIEL' : `Runde ${s.ru | 0}/${s.rn | 0}`}</div><div class="fmeld">${esc(text)}</div>`;
    if (warn && warn !== fernWarn) try { navigator.vibrate?.([60, 60, 60]); } catch { /* kein Rütteln */ }
    fernWarn = warn;
    if (s.me !== fernMeld) { fernMeld = s.me; if (FERN_RUETTELN.includes(s.me)) try { navigator.vibrate?.(140); } catch { /* kein Rütteln */ } }
  } else if (s.m === 'rennen') mitte = '<p>Das Rennen läuft schon. Beim nächsten bist du dabei.</p>';
  else if (s.m === 'auswahl') {
    mitte = s.dabei ? `<p>Du bist dabei mit <b>${esc(autoTyp(s.auto).name)}</b>.<br>Auto umstellen: in der Auto-Zeile A (weiter) oder X (zurück)${s.chef ? ', START fährt los' : ''}.</p>`
      : s.voll ? '<p>Auf diesem Bild fahren schon vier mit.</p>' : '<p><b>A drücken</b> zum Mitfahren.</p>';
  } else mitte = '<p>Im Menü: Steuerkreuz und A wählen auf dem großen Bild aus.</p>';
  if (s && s.dabei && s.auto && s.auto !== einst.autos[0]) { einst.autos[0] = autoTyp(s.auto).id; sichern('einst', einst); }
  const an = radAn();
  if (an !== dreh.soll || (an && rad.lage !== dreh.lage)) drehSperren(an);
  const html = `<div class="fkopf">${an ? 'LENKRAD' : 'FERNSTEUERUNG'}</div><div class="fziel">Dein Auto fährt auf dem Bild von <b>${bild}</b></div><div class="fstand">${mitte}</div>`;
  if (html !== fernHtml) { fernHtml = html; fernTeil.inhalt.innerHTML = html; }
  const hilfe = (an ? 'Handy quer halten und wie ein Lenkrad drehen' + (dreh.fehlt ? ' · Drehsperre am Handy einschalten, sonst dreht sich das Bild mit' : '') : rad.fehlt ? 'Kein Bewegungssensor: Der Stick lenkt' : s && s.ko ? 'Stick: dahin, wohin das Auto im Bild fahren soll' : 'Stick lenkt') +
    ' · A Gas · B Bremse · X Gegenstand · Y zurück auf die Strecke';
  const k = fernTeil.knopf;
  k.weg.classList.toggle('aus', !(s && s.m === 'rennen' && s.n && !s.fe && Array.isArray(s.it) && s.it.length));
  setze(fernTeil.hilfe, hilfe);
  setze(k.rad, an ? 'Lenkrad aus' : 'Lenkrad einschalten');
  k.rad.classList.toggle('gross', !an && einst.rad !== false && !rad.fehlt);
  k.um.hidden = !an; k.anderes.hidden = fernZiele().length < 2;
  fernTeil.balken.hidden = !an;
  if (an) fernTeil.marke.style.left = (50 + rad.lenk * 50).toFixed(1) + '%';
}
const setze = (el, text) => { if (el.textContent !== text) el.textContent = text; };
const fernTeil = { inhalt: fernEl.querySelector('.finhalt'), balken: fernEl.querySelector('.fbalken'), marke: fernEl.querySelector('.fbalken i'), hilfe: fernEl.querySelector('.fhilfe'), knopf: {} };
for (const b of fernEl.querySelectorAll('[data-tun]')) fernTeil.knopf[b.dataset.tun] = b;
// click, nicht pointerdown: Nur aus einem Tipp heraus erlaubt iOS den Bewegungssensor
fernEl.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-tun]');
  if (!b) return;
  ton.starten(); ton.ok(); wachBleiben();
  const tun = b.dataset.tun;
  if (tun === 'weg') ein.tippen('weg'); // geht als Knopf „weg“ mit den anderen Eingaben zum Bildschirm
  else if (tun === 'selbst') fernSetzen(null);
  else if (tun === 'anderes') { const z = fernZiele(); fernSetzen(z[(z.indexOf(fernZiel) + 1) % z.length]); }
  else if (tun === 'um') { einst.radUm = !einst.radUm; sichern('einst', einst); }
  else if (radAn()) { einst.rad = false; sichern('einst', einst); }
  else radEinschalten();
  if (tun === 'rad' || tun === 'um') dreh.soll = null; // aus dem Tipp heraus noch einmal sperren (Vollbild braucht einen Tipp)
});

// ---------- Lenkrad: das Handy quer halten und drehen ----------
// Gelesen wird, wohin die Schwerkraft im Handy zeigt (devicemotion). Wie weit sie zur Seite kippt, ist der Lenkeinschlag:
// Das geht aufrecht wie ein Lenkrad und auch flach wie ein Tablett. Welche Kante oben ist, merkt sich das Handy selbst
// (lage), so stimmt es auch mit gesperrter Bildschirmdrehung. Gas, Bremse und Gegenstand bleiben die Knöpfe.
const RAD_VOLL = Math.sin(32 * Math.PI / 180), RAD_TOT = Math.sin(2.5 * Math.PI / 180);
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const rad = { da: false, zeit: 0, sx: 0, sy: 0, lage: -1, lenk: 0, fehlt: false, wartet: 0, ueber: 0 };
const radAn = () => einst.rad !== false && rad.da && performance.now() - rad.zeit < 600;
function bildLage() {
  let w = 0;
  try { w = screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : +window.orientation || 0; } catch { w = 0; }
  return ((Math.round(w / 90) % 4) + 4) % 4;
}
addEventListener('devicemotion', (e) => {
  const g = e.accelerationIncludingGravity;
  if (!g || typeof g.x !== 'number' || typeof g.y !== 'number') return;
  const l = Math.hypot(g.x, g.y, g.z || 0), v = IOS ? -1 : 1; // iOS meldet die Schwerkraft mit umgekehrtem Vorzeichen
  if (l < 3) return;
  // sx: Sinus des Drehwinkels gegenüber „Handy aufrecht“ (im Uhrzeigersinn), sy: der Kosinus dazu
  rad.sx = -g.x * v / l; rad.sy = g.y * v / l;
  rad.da = true; rad.fehlt = false; rad.zeit = performance.now();
});
function radSchritt(dt, faehrt) {
  if (rad.wartet > 0 && (rad.wartet -= dt) <= 0 && !rad.da) rad.fehlt = true;
  if (!radAn()) { rad.lenk = 0; return; }
  if (rad.lage < 0) rad.lage = bildLage();
  const wert = (lage) => { const w = lage * Math.PI / 2; return [rad.sx * Math.cos(w) + rad.sy * Math.sin(w), rad.sy * Math.cos(w) - rad.sx * Math.sin(w)]; };
  let [s, c] = wert(rad.lage);
  // Weit über den Anschlag gedreht und so geblieben (das Handy anders herum genommen): Die Kante, die jetzt oben ist, gilt.
  // Im Rennen erst nach einer Weile, damit eine scharfe Kurve das Bild nicht umwirft.
  if (Math.hypot(s, c) > 0.5 && (Math.abs(s) > 0.92 || c < 0)) {
    rad.ueber += dt;
    if (rad.ueber > (faehrt ? 1.5 : 0.3)) {
      let beste = rad.lage;
      for (let k = 0; k < 4; k++) if (wert(k)[1] > wert(beste)[1]) beste = k;
      rad.lage = beste; rad.ueber = 0; [s, c] = wert(beste);
    }
  } else rad.ueber = 0;
  const ziel = (einst.radUm ? -1 : 1) * Math.sign(s) * Math.max(0, Math.min(1, (Math.abs(s) - RAD_TOT) / (RAD_VOLL - RAD_TOT)));
  rad.lenk += (ziel - rad.lenk) * Math.min(1, dt * 20);
}
function radEinschalten() {
  einst.rad = true; sichern('einst', einst);
  rad.lage = -1; rad.fehlt = false; rad.wartet = 2;
  try {
    if (typeof DeviceMotionEvent === 'undefined') rad.fehlt = true;
    else if (typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then((r) => { if (r !== 'granted') rad.fehlt = true; }).catch(() => { rad.fehlt = true; });
  } catch { rad.fehlt = true; }
}
// Als Lenkrad darf sich das Bild nicht mitdrehen, sonst springen Gas und Bremse unter den Daumen weg.
// Das macht die CoMsole (CoMsoleGeraet.drehsperre): Sie hält das Bild so, wie das Handy gerade gehalten wird (rad.lage),
// auch auf dem iPhone. Ohne CoMsole bleibt nur die Sperre des Browsers (Vollbild, nicht auf dem iPhone), sonst der Hinweis.
const dreh = { soll: false, fehlt: false, lage: -1 };
function drehSperren(an) {
  dreh.soll = an; dreh.fehlt = false; dreh.lage = an ? rad.lage : -1;
  try { const g = window.CoMsoleGeraet; if (g && g.drehsperre && g.drehsperre(an ? Math.max(0, rad.lage) * 90 : null)) return; } catch { /* ältere CoMsole */ }
  let oben = window;
  try { if (window.top.document) oben = window.top; } catch { oben = window; }
  try {
    const o = oben.screen.orientation;
    if (!an) { if (o && o.unlock) o.unlock(); return; }
    if (!o || !o.lock) { dreh.fehlt = true; return; }
    const art = String(o.type || '').startsWith('landscape') ? o.type : 'landscape';
    const sperre = () => o.lock(art);
    const voll = oben.document.fullscreenElement ? null : oben.document.documentElement.requestFullscreen;
    Promise.resolve(voll ? voll.call(oben.document.documentElement).catch(() => {}) : null).then(sperre).catch(() => { if (dreh.soll) dreh.fehlt = true; });
  } catch { if (an) dreh.fehlt = true; }
}
let wachSperre = null;
function wachBleiben() {
  try { if (navigator.wakeLock && !wachSperre) navigator.wakeLock.request('screen').then((w) => { wachSperre = w; w.addEventListener('release', () => { wachSperre = null; }); }).catch(() => {}); } catch { /* egal */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && fernAn()) wachBleiben(); });

// ---------- Hauptschleife ----------
// Steht das Rennen? In der Pause ja, außer in der Runde (die anderen Geräte lassen sich nicht anhalten).
// Sind alle anderen Geräte nur Controller für dieses Bild, fährt sonst niemand: Dann steht es auch.
const alleHier = () => !inRunde() || runde.spieler.every((p) => p === runde.ich || fernGeraete.has(p));
const steht = () => pause && alleHier();
let schattenTakt = false;
function pauseRuhe() {
  ton.lage('pause'); for (const a of spiel.autos) { ton.motor(a, false); if (a.mein) ton.quietschen(a, 0); }
}
function schleife(t) {
  requestAnimationFrame(schleife);
  const dt = Math.min(0.05, Math.max(0.001, (t - zeitAlt) / 1000));
  zeitAlt = t;
  ein.aktualisieren();
  if (fernAn()) { fernSteuern(dt); fernZeichnen(); return; } // Controller: kein Rennen, kein 3D-Bild
  menueEingabe(dt);
  fernFunken(dt);
  // Pause hält das ganze Rennen an (Autos, KI, Uhr, Gegenstände). Nur in der Runde nicht: Dort fahren die anderen weiter.
  if (rennen && steht()) pauseRuhe(); else if (rennen) rennSchritt(dt);
  if (!(rennen && steht())) ton.lage(modus !== 'rennen' ? 'menue' : ton.hoerer.some((a) => a.runde >= rennen.runden && !a.fertig) && rennen.runden > 1 ? 'finale' : 'rennen');
  ton.still = vorschau; // die Vorführfahrt hinter dem Menü bleibt stumm
  zeichnen(t / 1000, dt);
  hudZeichnen();
}

// Freie Sicht: Wände zur Kamera hin ausblenden, dazu alles, was ganz dicht vor der Kamera steht
function blickSetzen(kamera, autos) {
  const st = spiel.strecke; if (st.zimmer) st.zimmer.blickfrei(kamera, st.raum.groesse[0], st.raum.groesse[1], st.raum.decke);
  nahSetzen(autos.length ? Math.min(...autos.map((a) => ecke.set(a.x, a.y, a.z).distanceTo(kamera.position))) * 0.55 : 0);
  bildwerk.fokus(autos.length ? autos.reduce((m, a) => m + ecke.set(a.x, a.y, a.z).project(kamera).y * 0.5 + 0.5, 0) / autos.length : 0.5);
}
// Im Rennen fehlt, was über der eigenen Bahn liegt (freiesicht.js); was auf einem weggelassenen Stück steht oder fährt, fehlt mit
function freieSicht(dt) {
  const st = spiel.strecke, f = st.frei, an = !!rennen && !vorschau; let neu = f.setze(an, !!sichten[0]?.festAn);
  if (f.takt(an ? sichten.flatMap((s) => (s.festAn ? s.autos : [s.auto]).filter(Boolean).map((auto) => ({ auto, kamera: s.kamera }))) : [], dt)) neu = true;
  if (neu) renderer.shadowMap.needsUpdate = true; st.zimmer?.leben.schneiden(f); if (!f.stuecke.length) return;
  for (const a of spiel.autos) { const weg = !a.mein && f.fehlt(a.i); a.modell.fleck.visible = !weg; if (weg) a.modell.wurzel.visible = false; }
  for (const k of spiel.kisten) if (f.fehlt(k.i)) k.mesh.visible = false;
  for (const l of [st.turbos, st.hindernisse]) for (const x of l) x.mesh.visible = !f.fehlt(x.i);
}
// Hinter dem Auto: Wer sich zwischen Kamera und eigenes Auto schiebt, fehlt in diesem Bild, sonst sieht man das eigene Auto nicht mehr
const vornV = new THREE.Vector3();
function ohneVerdecker(s, zeichne) {
  const a = s.auto; if (!a) { zeichne(); return; }
  const c = s.kamera.position, weg = []; s.kamera.getWorldDirection(vornV);
  const tiefe = (b) => (b.x - c.x) * vornV.x + (b.y + 0.8 - c.y) * vornV.y + (b.z - c.z) * vornV.z, t0 = tiefe(a), qx = Math.cos(s.w), qz = -Math.sin(s.w);
  for (const b of spiel.autos) { if (b === a) continue; const t = tiefe(b); if (t > t0 - 2.4 || t < -4 || Math.abs((b.x - a.x) * qx + (b.z - a.z) * qz) > 4.2) continue; for (const o of [b.modell.wurzel, b.modell.fleck]) if (o.visible) { o.visible = false; weg.push(o); } }
  try { zeichne(); } finally { for (const o of weg) o.visible = true; }
}
function zeichnen(t, dt) {
  if (!spiel.strecke) return;
  // Schatten im ganzen Zimmer sind teuer: je nach Grafikstufe nur jedes zweite Bild neu
  renderer.shadowMap.autoUpdate = einst.grafik > 1; if (einst.grafik === 1 && (schattenTakt = !schattenTakt)) renderer.shadowMap.needsUpdate = true;
  freieSicht(dt);
  const B = innerWidth, H = innerHeight; if (sichten[0]?.kamera) spiel.strecke.sicht?.(sichten.map((s) => s.kamera));
  if (sichten.length === 1 && (sichten[0].festAn || sichten[0].auto || vorschau || !rennen)) {
    const s = sichten[0];
    if (s.festAn) festeKamera(s, t, dt); else kameraFuehren(s, dt, t);
    renderer.setViewport(0, 0, B, H);
    effekte.skala(s.h * pixel, s.kamera.fov);
    blickSetzen(s.kamera, vorschau ? [] : spiel.autos.filter((a) => a.mein));
    bildwerk.miniatur(s.festAn); if (s.festAn) bildwerk.zeichne(szene, s.kamera); else ohneVerdecker(s, () => bildwerk.zeichne(szene, s.kamera));
    return;
  }
  renderer.setScissorTest(true);
  for (const s of sichten) {
    kameraFuehren(s, dt, t);
    const x = s.x, y = H - s.y - s.h;
    renderer.setViewport(x, y, s.b, s.h); renderer.setScissor(x, y, s.b, s.h);
    effekte.skala(s.h * pixel, s.kamera.fov);
    blickSetzen(s.kamera, s.auto ? [s.auto] : []);
    ohneVerdecker(s, () => renderer.render(szene, s.kamera));
  }
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, B, H);
}

// ---------- Start ----------
async function start() {
  await autosLaden();
  groesse();
  document.getElementById('laden').remove();
  const nr = Math.max(0, Math.min(STRECKEN.length - 1, +(PARAM.get('strecke') ?? einst.strecke) || 0));
  if (PARAM.has('bild')) {
    // Kartenbild: mitten im Rennen schräg hinter dem Feld, Logo unten. Das Zimmer muss dafür fertig geladen sein
    einst.grafik = 2; groesse();
    const bnr = +(PARAM.get('strecke') ?? 7), P = (n, v) => +(PARAM.get(n) ?? v); await zimmerHolen(STRECKEN[bnr].thema);
    vorschauStarten(bnr); await new Promise((r) => setTimeout(r, 300));
    for (let k = 0; k < P('t', 7) * 30; k++) rennSchritt(1 / 30);
    document.getElementById('hud').innerHTML = '';
    menueEl.className = PARAM.has('nackt') ? 'aus' : 'bild'; menueEl.innerHTML = PARAM.has('nackt') ? '' : '<div class="logo" style="position:absolute;left:50%;translate:-50% 0;width:max-content;margin:0;bottom:6%">FERNLENKER</div>';
    const a = [...spiel.autos].sort((x, y) => y.s - x.s)[2] || spiel.autos[0], w = a.winkel + P('w', -0.5);
    const kam = new THREE.PerspectiveCamera(P('f', 46), innerWidth / innerHeight, 0.5, 2000);
    kam.position.set(a.x - Math.sin(w) * P('d', 17), a.y + P('h', 10), a.z - Math.cos(w) * P('d', 17));
    kam.lookAt(a.x + Math.sin(a.winkel) * 5, a.y + 1.5, a.z + Math.cos(a.winkel) * 5);
    if (PARAM.has('k')) { const k = PARAM.get('k').split(',').map(Number); kam.position.set(k[0], k[1], k[2]); kam.lookAt(k[3], k[4], k[5]); } // freie Kamera zum Prüfen: k=x,y,z,zielx,ziely,zielz
    const mal = () => { renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.shadowMap.needsUpdate = true; kam.updateProjectionMatrix(); spiel.strecke.sicht?.([kam], true); blickSetzen(kam, []); bildwerk.zeichne(szene, kam); };
    requestAnimationFrame(() => { mal(); requestAnimationFrame(() => { mal(); window.bildFertig = true; }); });
    return;
  }
  if (PARAM.has('draufsicht')) { // Prüfhilfe: die Strecke von oben
    vorschauStarten(nr);
    sichten = [{ x: 0, y: 0, b: innerWidth, h: innerHeight, kamera: new THREE.PerspectiveCamera(50, 1, 1, 2000), uebersicht: true }];
    rennen.phase = 'laeuft'; vorschau = false;
    const loop = () => { requestAnimationFrame(loop); rennSchritt(1 / 60); kameraFuehren(sichten[0], 0.016); renderer.render(szene, sichten[0].kamera); };
    loop();
    return;
  }
  if (PARAM.has('test')) { // gleich ins Rennen, Tastatur ist Spieler 1
    lokale = [{ quelle: PARAM.get('quelle') || 'tastatur', name: 'Spieler 1', auto: autoTyp(PARAM.get('auto')).id }];
    for (let k = 1; k < (+PARAM.get('spieler') || 1); k++) lokale.push({ quelle: 'pad' + (k - 1), name: 'Spieler ' + (k + 1), auto: AUTOTYPEN[k % AUTOTYPEN.length].id });
    if (PARAM.has('stufe')) einst.stufe = Math.max(0, Math.min(STUFEN.length - 1, +PARAM.get('stufe') || 0));
    einst.strecke = nr;
    if (PARAM.has('ki')) einst.ki = +PARAM.get('ki');
    if (PARAM.has('runden')) einst.runden = +PARAM.get('runden');
    losFahren();
  } else if (inRunde() && !chef()) {
    modus = 'auswahl'; if (!lokale.length) mitmachenAutomatisch(); vorschauStarten(0); zeigeMenue();
  } else {
    modus = 'titel'; wahl = 0; vorschauStarten(nr); zeigeMenue();
    if (inRunde()) lobbySenden();
  }
  bereit = true; for (const [d, von] of wartend.splice(0)) runde.beiDaten(d, von);
  requestAnimationFrame(schleife);
}
start();

// Für den Runde-Prüfstand (spiele/runde-pruefstand.html): lauf(sekunden) rechnet alle Instanzen im Gleichschritt
window.schritt = (dt) => { ein.aktualisieren(); if (fernAn()) { fernSteuern(dt); fernZeichnen(); return; } menueEingabe(dt); fernFunken(dt); if (rennen && !steht()) rennSchritt(dt); };
// Für Prüfungen von außen (Konsole, Playwright)
window.fernlenker = { spiel, einst, info: () => ({ ...renderer.info.render }), szene, bildwerk, renderer, kamera: () => sichten[0] && sichten[0].kamera, kameraSchritt: (dt) => sichten[0] && sichten[0].festAn && festeKamera(sichten[0], 0, dt), get rennen() { return rennen; }, get modus() { return modus; }, rennSchritt, rennenStarten, aufstellung, feiern, lokale: () => lokale, losFahren, zurAuswahl, mitmachen, ein, fernSetzen, fernZiel: () => fernZiel, rad, dreh, set autopilot(v) { autopilot = v; } };
