// Garage: Module wählen, Energie-Budget im Blick, Werte als Balken, drehende 3D-Vorschau.
import * as THREE from 'three';
import { PIXEL_MAX } from './touch.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOT_FORMEN, botForm, formenFuer, passendeForm, formEigenschaften, SLOTS, STANDARD_KONFIG, finisherName, FINISHER, WERT_NAMEN, PRIMAER, ebenen, kennzahlen, energieKosten, waffenProfil, OHNE_HECKWAFFE, UEBERSETZUNG_NAMEN, fahrwerk, ZIER, DEKO_ORTE, TATTOO_SCHRIFTEN, TATTOO_MOTIVE, TATTOO_TEILE, tattooTeil, tattooZiele, GRUNDFORMEN, GRUNDFORM_ORTE, ANBAU_ORTE, ANBAU_WAFFE, GRUNDFORM_FINISH, FORM_SEITEN, neueFormId, dekoOrt, WAFFEN_FORMEN, formWirkung, waffenForm, STILE, KEIL_FORMEN, keilForm, RAD_FORMEN, radForm, FELGEN_FORMEN, felgeForm, TEIL_LACK, teilLackFarbe, bereinige, wasWeicht, tauschText, nurErlaubteDeko, hatHeckwaffe, generiereBot, RAD_WIRKUNG, KEIL_WIRKUNG } from './module.js';
import { verfuegbar, energieBudget, knotenById, TUNING, panzerGrenze, dev, KNOTEN, erforschbar, allesFrei, energieUnbegrenzt, turnierBau } from './forschung.js';
import { ZONEN, ZONEN_IDS, ARTEN, panzerEnergie, zonenBild, materialText } from './zonen.js';
import { gegnerFuerStufe, istBoss } from './leiter.js';
import { KLASSEN } from './gegnerTypen.js';
import { LEGENDEN, legendeFuer, bossStufe } from './legenden.js';
import { GRADE, RUNDEN_NAME } from './turnier.js';
import { storyKampf } from './story.js';
import { botDaten, botDateiName, botAusText, BOT_ENDUNG } from './botDatei.js';
import { preisFrei, oberflaechenFrei } from './turnierPreise.js';
import { echtBild } from './modell.js';
import { buildPartObject, buildArmMeshes, tattooTextur, tattooSchriftenLaden, verlaeufeMalen, GRUNDFORM_ACHSEN } from './meshes.js';
import { el, fmt, speicherLesen, speicherSchreiben, einblendung } from './ui.js';
import { balance, synergieTeile, SYN_NAMEN } from './balance.js';
import { icon } from './icons.js';
import { ausbauInhalt, ausbauTippAn, ausbauTippAus, vorschauWerte, vorschauBot, kartenPfeile } from './ausbauTipp.js';
import { farbWahl, farbKnopf, lageFeld } from './designTeile.js';
import { namenWalze } from './namenWalze.js';
import { grundFarbe } from './verlauf.js';
// Chrom und CFK als Oberfläche jeder Farbe: frei, sobald erforscht (Zweig Lackiererei) – im Entwicklermodus und Turnierbau immer
// Chrom, CFK, Gold, Farbverläufe und die Heckwaffe gibt es nur als Turnierpreis (src/turnierPreise.js)
const oberflaechen = (sp) => oberflaechenFrei(sp);
const verlaufFrei = (sp) => (preisFrei(sp, 'verlauf') ? true : 'zu');
import { ton } from './sound.js';

const MM = 0.001;
// Anfasser für Grundformen: Achsen der Fläche, auf der die Form sitzt. Links ist ein Spiegelbild – der Anfasser braucht
// eine echte Drehung, darum wird dort die Breitenachse umgedreht (SPIEGEL_X).
const SPIEGEL_X = new THREE.Matrix4().makeScale(-1, 1, 1);
const griffBasis = (name) => ({ basis: new THREE.Matrix4().makeBasis(...(GRUNDFORM_ACHSEN[name] || GRUNDFORM_ACHSEN.oben).map((a) => new THREE.Vector3(...a))), spiegel: name === 'links' });
const zahlOder = (x, std = 0) => (Number.isFinite(+x) ? +x : std);
const GRIFF_MODI = [['translate', 'verschieben', 'Verschieben (W)'], ['rotate', 'drehen', 'Drehen (E)'], ['scale', 'skalieren', 'Maße ziehen (R)']];

// Wirkung einer Waffen-Bauform als zwei Punktreihen: Takt (wie oft/sicher sie trifft) und Wucht (wie hart) – Mitte = Grundform
const formBalken = (fw) => el('span', { class: 'form-balken' }, ...[['Takt', fw.oft], ['Wucht', fw.hart]].map(([name, wert]) =>
  el('i', { class: wert > 0 ? 'mehr' : wert < 0 ? 'weniger' : '' }, el('b', {}, name),
    ...Array.from({ length: 5 }, (_, j) => el('em', { class: j < 3 + wert ? 'an' : '' })))));
export function tuningText(t = {}) {
  return Object.entries(TUNING).filter(([art]) => t[art]).map(([art, d]) => `${d.name.replace('Feinschliff ', '')} +${Math.round(d.pro * t[art] * 100)} %`).join(' · ');
}

// Ebene 1: die sechs Primärwerte. Offene Punkte – die Kerbe markiert 100 (gut ausgebauter Bot), der Balken läuft darüber hinaus.
// Alle Balken teilen sich eine Skala, damit sie untereinander und mit dem Gegner vergleichbar bleiben.
const wertSkala = (...quellen) => Math.max(100, ...quellen.flatMap((q) => (q ? PRIMAER.map((k) => q[k] || 0) : []))) * 1.02;
export function wertBalken(werte, vergleich = null) {
  const skala = wertSkala(werte, vergleich);
  const p = (v) => `${Math.min(100, (v || 0) / skala * 100)}%`;
  return el('div', { class: 'werte' }, ...PRIMAER.map((k) => el('div', { class: 'wert', title: WERT_NAMEN[k] },
    icon(k, 18),
    el('span', {}, WERT_NAMEN[k]),
    el('div', { class: 'wert-balken' },
      vergleich ? el('div', { class: 'wert-gegner', style: `width:${p(vergleich[k])}` }) : null,
      el('div', { class: `wert-fuellung ${k}`, style: `width:${p(werte[k])}` }),
      skala > 102 ? el('i', { class: 'wert-hundert', style: `left:${p(100)}`, title: '100 = gut ausgebauter Bot' }) : null),
    el('b', { class: werte[k] > 100 ? 'ueber' : '' }, werte[k]))));
}

// Kleine Körperzeichnung je Grundform: Vorder-, Ober- und Seitenfläche in drei Tönen (h, m, d), wie auf einem Bauteilblatt
const FORM_BILDER = {
  'form-quader': '<path class="m" d="M4 16 20 21V35L4 30Z"/><path class="d" d="M20 21 36 16V30L20 35Z"/><path class="h" d="M4 16 20 11 36 16 20 21Z"/>',
  'form-zylinder': '<path class="m" d="M7 11V30A13 5 0 0 0 33 30V11Z"/><ellipse class="h" cx="20" cy="11" rx="13" ry="5"/>',
  'form-kugel': '<circle class="m" cx="20" cy="20" r="15"/><ellipse class="l" cx="20" cy="20" rx="15" ry="5"/><circle class="h" cx="14" cy="13" r="3.5"/>',
  'form-halbkugel': '<path class="m" d="M4 27A16 17 0 0 1 36 27Z"/><path class="d" d="M4 27A16 5 0 0 0 36 27Z"/>',
  'form-keil': '<path class="d" d="M20 35 36 29V12Z"/><path class="h" d="M4 29 20 35 36 12 20 7Z"/>',
  'form-kegel': '<path class="m" d="M20 4 7 31A13 5 0 0 0 33 31Z"/><path class="d" d="M20 4 22 36A13 5 0 0 0 33 31Z"/>',
  'form-pyramide': '<path class="m" d="M20 5 4 28 20 35Z"/><path class="d" d="M20 5 36 28 20 35Z"/>',
  'form-prisma': '<path class="m" d="M4 30 12 12 20 35Z"/><path class="h" d="M12 12 28 8 36 29 20 35Z"/>',
  'form-halbzylinder': '<path class="h" d="M4 26A9 11 0 0 1 14 14L30 9A9 11 0 0 1 36 24L22 32Z"/><path class="m" d="M4 27A9 11 0 0 1 22 32Z"/>',
  'form-ring': '<path class="m" fill-rule="evenodd" d="M4 20A16 10 0 0 1 36 20A16 10 0 0 1 4 20ZM12 19A8 4 0 0 0 28 19A8 4 0 0 0 12 19Z"/>',
};
function formBild(typ) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 40 40');
  svg.setAttribute('class', 'form-bild');
  svg.innerHTML = FORM_BILDER[typ] || '';
  return svg;
}

// Ebene 3: Abzeichen für Eigenschaften, die der Bot hat, und Warnungen für verschenkte Energie
export function abzeichen(eb) {
  if (!eb.eigenschaften.length && !eb.warnungen.length) return null;
  return el('div', { class: 'abzeichen' },
    ...eb.warnungen.map((w) => el('span', { class: 'abz warn', title: w.text }, icon('warnung', 15), 'Achtung')),
    ...eb.eigenschaften.map((e) => el('span', { class: 'abz', title: `${e.name}: ${e.info}` }, icon(e.id, 15), e.name)));
}

// Vor dem Kampf: Wogegen ist die Panzerung des Gegners schwach? Grün = deine Waffe richtet dort mehr an. Dazu seine Abzeichen.
const WAFFE_ART = { vspinner: 'wucht', hspinner: 'wucht', trommel: 'wucht', saege: 'schnitt', hammer: 'schlag', crusher: 'druck', flipper: 'wurf' };
export function gegnerSchwaechen(gk, gbp, eigeneWaffe) {
  const eb = ebenen(gbp, gk, kennzahlen(gbp, gk).werte);
  const art = WAFFE_ART[SLOTS.waffe.optionen[eigeneWaffe]?.typ];
  const resist = eb.sekundaer.find((g) => g.id === 'schutz').werte.filter((w) => w.id.startsWith('resist-'));
  return el('div', { class: 'gegner-schwaechen' },
    el('h6', {}, 'Seine Panzerung gegen …'),
    el('div', { class: 'gs-reihe' }, ...resist.map((w) => el('span', {
      class: `gs ${w.mies ? 'gut' : w.gut ? 'mies' : ''} ${w.id === `resist-${art}` ? 'deine' : ''}`,
      title: `${w.lang.replace('gegen ', '')}: ${w.wert} Schaden${w.id === `resist-${art}` ? ' – das ist deine Waffe' : ''}`,
    }, icon(w.icon, 16), el('b', {}, w.wert)))),
    // Seine Warnungen (verschenkte Energie) gehen dich nichts an – nur seine Eigenschaften
    abzeichen({ ...eb, warnungen: [] }));
}

// Ebene 2: Sekundärwerte in vier Gruppen, je Wert Symbol, Name und Zahl; die Erklärung steht im Tooltip
export function sekundaerWerte(eb) {
  return el('div', { class: 'ebene2' }, ...eb.sekundaer.map((g) => el('div', { class: 'e2-gruppe' },
    el('h6', {}, g.name),
    ...g.werte.map((w) => el('div', { class: `e2-wert ${w.gut ? 'gut' : ''} ${w.mies ? 'mies' : ''}`, title: `${w.lang || w.name}: ${w.info}` },
      icon(w.icon || w.id, 15), el('span', {}, w.name), el('b', {}, w.wert))))));
}

// Das Lager in vier Regalbrettern. Jedes Brett hat Fächer (die Einbauplätze), in jedem Fach liegen alle Teile dafür.
// Rammbügel und Radschutz gehören zum Schutz; Deko und Hangar sind eigene Werkbänke, keine Lagerware.
const GRUPPEN = {
  waffen: { name: 'Waffen', symbol: 'waffe', slots: ['waffe', 'heckwaffe', 'front'] },
  fahren: { name: 'Fahren', symbol: 'antrieb', slots: ['chassis', 'antrieb', 'fahrwerk', 'magnet'] },
  schutz: { name: 'Schutz', symbol: 'material', slots: ['material', 'panzer', 'radschutz', 'aufrichter', 'extras'] },
  technik: { name: 'Technik', symbol: 'steuerung', slots: ['akku', 'steuerung', 'assistent'] },
};
const gruppeVon = (slot) => Object.keys(GRUPPEN).find((g) => GRUPPEN[g].slots.includes(slot));

// Kennwerte als schmale Leiste unter dem Bot: je Wert Symbol und Zahl. vorschau(neu) zeigt die Zahlen mit einem Bauteil,
// das man gerade ansieht – grün = besser, rot = schlechter –, null stellt den Ist-Stand wieder her.
export function wertLeiste(werte, mehr = null) {
  const zahlen = {};
  const breite = (v, skala) => `${Math.min(100, (v || 0) / skala * 100)}%`;
  const s0 = wertSkala(werte);
  const box = el('div', { class: `wert-leiste ${mehr ? 'mit-mehr' : ''}`, role: 'group', 'aria-label': 'Kennwerte' }, ...PRIMAER.map((k) =>
    el('span', { class: 'wl-wert', title: `${WERT_NAMEN[k]}\n${werte[k]} – 100 ist ein gut ausgebauter Bot` }, icon(k, 16), zahlen[k] = el('b', { class: werte[k] > 100 ? 'ueber' : '' }, werte[k]),
      el('i', { class: 'wl-balken' }, el('i', { style: `width:${breite(werte[k], s0)}` }), s0 > 102 ? el('u', { style: `left:${breite(100, s0)}` }) : null))), mehr);
  box.vorschau = (neu) => {
    box.classList.toggle('vorschau-an', !!neu);
    const s = wertSkala(werte, neu);
    for (const k of PRIMAER) {
      const d = neu ? neu[k] - werte[k] : 0;
      zahlen[k].textContent = neu ? neu[k] : werte[k];
      zahlen[k].className = d > 0 ? 'besser' : d < 0 ? 'schlechter' : (neu ? neu[k] : werte[k]) > 100 ? 'ueber' : '';
      const balken = zahlen[k].nextSibling;
      balken.firstChild.style.width = breite(neu ? neu[k] : werte[k], s);
      if (balken.lastChild !== balken.firstChild) balken.lastChild.style.left = breite(100, s);
    }
  };
  return box;
}

// Welche Teile des Bots gehören zu welchem Bereich? Daraus entstehen die Bilder in Leiste und Regal.
const TEIL_FILTER = {
  waffe: /^(rotor|flipper|backe|axt|traeger-[rl]|waffenmotor|tank)$/, heckwaffe: /-h(-[rl])?$/, front: /^(keil|gabel|kufe)/,
  antrieb: /^rad-/, fahrwerk: /^rad-/, radschutz: /^radschutz/, magnet: /^magnet/, aufrichter: /^aufrichter/,
  akku: /^akku$/, steuerung: /^(empfaenger|schalter|regler)/, assistent: /^(empfaenger|regler)/, material: /^(wand|deckel|stirn|heckplatte)/,
  deko: /^deko-/,
};

// Kennwerte als Netzdiagramm im Zeichenstil: eine Achse je Wert, außen das Symbol mit der Zahl, die Fläche zeigt
// auf einen Blick, wo der Bot stark ist. Mit vergleich liegt der Gegner als gestrichelter Umriss darüber.
export function wertNetz(werte, vergleich = null) {
  const NS = 'http://www.w3.org/2000/svg';
  const schluessel = Object.keys(WERT_NAMEN), n = schluessel.length;
  const B = 300, H = 300, cx = B / 2, cy = H / 2 + 2, R = 102;
  const punkt = (i, anteil) => {
    const w = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + Math.cos(w) * R * anteil, cy + Math.sin(w) * R * anteil];
  };
  const vieleck = (f) => schluessel.map((k, i) => punkt(i, f(k)).map((v) => v.toFixed(1)).join(',')).join(' ');
  // Offene Primärwerte: Liegt einer über 100, wächst die Skala mit (der äußere Ring ist dann mehr als 100)
  const skala = Math.max(100, ...schluessel.flatMap((k) => [werte[k] || 0, vergleich?.[k] || 0]));
  const anteil = (quelle) => (k) => Math.max(0.04, Math.min(1, (quelle[k] || 0) / skala));
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
  svg.setAttribute('class', 'wert-netz');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', schluessel.map((k) => `${WERT_NAMEN[k]} ${werte[k]}`).join(', '));
  let innen = [0.25, 0.5, 0.75, 1].map((f) => `<polygon class="netz-ring ${f === 1 ? 'aussen' : ''}" points="${vieleck(() => f)}"/>`).join('');
  innen += schluessel.map((k, i) => { const [x, y] = punkt(i, 1); return `<line class="netz-achse" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  if (vergleich) innen += `<polygon class="netz-gegner" points="${vieleck(anteil(vergleich))}"/>`;
  innen += `<polygon class="netz-flaeche" points="${vieleck(anteil(werte))}"/>`;
  innen += schluessel.map((k, i) => { const [x, y] = punkt(i, anteil(werte)(k)); return `<circle class="netz-punkt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2"/>`; }).join('');
  svg.innerHTML = innen;
  // Vorschau-Umriss: zeigt in der Garage, wie der Bot mit dem überfahrenen Modul aussähe
  const vor = document.createElementNS(NS, 'polygon');
  vor.setAttribute('class', 'netz-vorschau');
  vor.style.display = 'none';
  svg.append(vor);
  const zahlen = {};
  // Außen je Achse: Symbol und Zahl; der Name steht im Tooltip
  schluessel.forEach((k, i) => {
    const [x, y] = punkt(i, 1.2);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'netz-marke');
    const sym = icon(k, 16);
    sym.setAttribute('x', (x - 8).toFixed(1));
    sym.setAttribute('y', (y - 15).toFixed(1));
    const zahl = document.createElementNS(NS, 'text');
    zahl.setAttribute('x', x.toFixed(1));
    zahl.setAttribute('y', (y + 12).toFixed(1));
    zahl.setAttribute('text-anchor', 'middle');
    zahl.textContent = werte[k];
    g.setAttribute('data-tipp', `${WERT_NAMEN[k]}\n${werte[k]}${PRIMAER.includes(k) ? '' : ' von 100'}${vergleich ? ` · Gegner ${vergleich[k]}` : ''}`);
    zahlen[k] = zahl;
    // unsichtbare Fläche, damit der Tooltip auch zwischen Symbol und Zahl erscheint
    const flaeche = document.createElementNS(NS, 'rect');
    flaeche.setAttribute('x', (x - 14).toFixed(1)); flaeche.setAttribute('y', (y - 17).toFixed(1));
    flaeche.setAttribute('width', 28); flaeche.setAttribute('height', 32); flaeche.setAttribute('fill', 'transparent');
    g.append(flaeche, sym, zahl);
    svg.append(g);
  });
  const box = el('div', { class: `werte-netz ${vergleich ? 'mit-gegner' : ''}` }, svg,
    vergleich ? el('div', { class: 'netz-legende' }, el('span', {}, el('i', { class: 'du' }), 'Du'), el('span', {}, el('i', { class: 'gegner' }), 'Gegner')) : null);
  // vorschau(neueWerte) legt den Umriss über das Netz und färbt die Zahlen: grün = besser, rot = schlechter. null räumt auf.
  box.vorschau = (neu) => {
    box.classList.toggle('vorschau-an', !!neu);
    vor.style.display = neu ? '' : 'none';
    if (neu) vor.setAttribute('points', vieleck(anteil(neu)));
    for (const k of schluessel) {
      const d = neu ? neu[k] - werte[k] : 0;
      zahlen[k].textContent = neu && d ? `${neu[k]}` : werte[k];
      zahlen[k].setAttribute('class', d > 0 ? 'besser' : d < 0 ? 'schlechter' : '');
    }
  };
  return box;
}

// Hangar-Eintrag als Bot-Datei herunterladen (src/botDatei.js)
function botHerunterladen(eintrag) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(botDaten(eintrag))], { type: 'application/json' }));
  const a = el('a', { href: url, download: botDateiName(eintrag.name), style: 'display:none' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export class Garage {
  constructor(app) {
    this.app = app;
    this.box = document.getElementById('view-garage');
    this.mehrWerte = !!speicherLesen('botschmiede.mehrWerte', false);
    this.initVorschau();
  }

  initVorschau() {
    this.vorschauBox = el('div', { class: 'vorschau' });
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio, PIXEL_MAX));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    this.vorschauBox.append(r.domElement);
    const s = this.szene = new THREE.Scene();
    s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(r), 0.04).texture;
    this.kamera = new THREE.PerspectiveCamera(36, 1, 0.01, 10);
    this.kamera.position.set(0.42, 0.3, 0.48);
    this.orbit = new OrbitControls(this.kamera, r.domElement);
    this.orbit.autoRotate = true;
    this.orbit.autoRotateSpeed = 1.6;
    this.orbit.enableDamping = true;
    this.orbit.enablePan = false;
    this.orbit.minDistance = 0.3;
    this.orbit.maxDistance = 1.2;
    this.orbit.addEventListener('start', () => { this.blick = null; });
    // Eigener Zoom: OrbitControls setzt jeden Mausrad-Schritt sofort um (ungedämpft) – hier wird nur das Ziel
    // verschoben, und die Animationsschleife führt die Kamera weich dorthin.
    this.orbit.enableZoom = false;
    this.zielAbstand = null;
    r.domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.blick = null;
      const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
      const ist = this.zielAbstand ?? this.kamera.position.distanceTo(this.orbit.target);
      this.zielAbstand = Math.max(this.orbit.minDistance, Math.min(this.orbit.maxDistance, ist * Math.pow(0.95, px / 40)));
    }, { passive: false });
    // Drehteller anhalten: Der Bot bleibt stehen (auch die Waffe), bis man ihn wieder laufen lässt. Merkt sich die Wahl.
    this.angehalten = !!speicherLesen('botschmiede.vorschauStopp', false);
    this.drehKnopf = el('button', { class: 'dreh-knopf', onclick: () => this.drehen(this.angehalten) });
    this.vorschauBox.append(this.drehKnopf);
    this.drehen(!this.angehalten);
    // Tattoo-Schriften kommen aus dem Netz – sobald sie da sind, Bot neu zeichnen
    tattooSchriftenLaden().then(() => { if (this.app.bp && this.app.kennzahlen) this.zeigeBot(this.app.bp, this.app.kennzahlen.stats); });
    s.add(new THREE.HemisphereLight('#f2f6ff', '#3a3f4a', 0.5));
    const sonne = new THREE.DirectionalLight('#fff4e2', 2.4);
    sonne.position.set(0.5, 1, 0.4);
    sonne.castShadow = true;
    Object.assign(sonne.shadow.camera, { left: -0.4, right: 0.4, top: 0.4, bottom: -0.4 });
    s.add(sonne);
    const teller = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.01, 48), new THREE.MeshStandardMaterial({ color: '#26486b', roughness: 0.6, metalness: 0.35, envMapIntensity: 0.5 }));
    teller.receiveShadow = true;
    // Derselbe Messteller wie auf dem Startbildschirm: gelber Rand, feine Kreislinie (Kinder des Tellers, wandern also mit)
    const rand = new THREE.Mesh(new THREE.TorusGeometry(0.281, 0.0026, 8, 96), new THREE.MeshBasicMaterial({ color: '#ffb81c' }));
    const linie = new THREE.Mesh(new THREE.RingGeometry(0.243, 0.245, 96), new THREE.MeshBasicMaterial({ color: '#8fb0cf', transparent: true, opacity: 0.6 }));
    rand.rotation.x = linie.rotation.x = -Math.PI / 2;
    rand.position.y = 0.005;
    linie.position.y = 0.0055;
    teller.add(rand, linie);
    this.teller = teller;
    s.add(teller);
    this.botGruppe = new THREE.Group();
    s.add(this.botGruppe);
    this.uhr = new THREE.Clock();
    // Teile in der Vorschau anfassen: Überfahren zeigt, was es ist und welche Panzerstufe dort sitzt, ein Klick öffnet die passende Auswahl
    this.tipp = el('div', { class: 'g-tipp versteckt' });
    this.vorschauBox.append(this.tipp);
    // Positionsnummern wie in einer Zusammenbauzeichnung: ein Ballon je Bauteil, mit Hinweislinie zum Teil
    this.ballonLinien = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.ballonLinien.setAttribute('class', 'ballon-linien');
    this.ballonBox = el('div', { class: 'ballons' });
    this.massBox = el('div', { class: 'masse' });
    this.vorschauBox.append(this.ballonLinien, this.ballonBox, this.massBox);
    this.ballons = [];
    this.rahmen = new THREE.BoxHelper(new THREE.Object3D(), '#d0a57c');
    this.rahmen.visible = false;
    s.add(this.rahmen);
    // Grundform-Deko anfassen wie in einem 3D-Programm: Pfeile schieben, Ringe drehen, Würfel ziehen die Maße.
    // Der Anfasser hängt an einem unsichtbaren Stellvertreter (griff), der genau wie die Form im Bot-Raum liegt;
    // jede Bewegung wird in die Werte der Form (u, v, n, Drehung, b/h/t) zurückgerechnet. Shift = grobes Raster.
    this.griffRaum = new THREE.Group();
    this.griff = new THREE.Object3D();
    this.griffRaum.add(this.griff);
    s.add(this.griffRaum);
    const gz = this.gizmo = new TransformControls(this.kamera, r.domElement);
    gz.setSize(1.3);
    gz.addEventListener('dragging-changed', (e) => { this.orbit.enabled = !e.value; if (e.value) this.griffStart(); else this.griffEnde(); });
    gz.addEventListener('objectChange', () => this.griffGezogen());
    s.add(gz);
    this.griffModi = el('div', { class: 'griff-modi versteckt' },
      ...GRIFF_MODI.map(([m, sym, t]) => el('button', { class: 'griff-modus', 'data-modus': m, title: t, 'aria-label': t, onclick: () => this.griffModus(m) }, icon(sym, 16))),
      el('button', { class: 'griff-modus', title: 'Rückgängig (Strg+Z)', 'aria-label': 'Rückgängig', onclick: () => this.griffZurueck() }, icon('rueckgaengig', 16)));
    this.vorschauBox.append(this.griffModi);
    this.griffModus('translate');
    this.griffRaster(false);
    addEventListener('keydown', (e) => {
      if (!this.aktiv || !gz.object || e.target?.matches?.('input:not([type=range]), textarea, select')) return;
      const taste = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && taste === 'z' && !e.shiftKey) { if (this.griffZurueck()) e.preventDefault(); return; }
      if (e.key === 'Shift') this.griffRaster(true);
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const modus = { w: 'translate', e: 'rotate', r: 'scale' }[taste];
      if (modus) { e.preventDefault(); this.griffModus(modus); }
    });
    addEventListener('keyup', (e) => { if (e.key === 'Shift') this.griffRaster(false); });
    addEventListener('blur', () => this.griffRaster(false));
    const strahl = new THREE.Raycaster(), maus = new THREE.Vector2();
    let unten = null;
    const teilUnter = (e) => {
      const k = r.domElement.getBoundingClientRect();
      maus.set((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1);
      strahl.setFromCamera(maus, this.kamera);
      let o = strahl.intersectObjects(this.botGruppe.children, true)[0]?.object;
      while (o && !o.userData.partId) o = o.parent;
      return o || null;
    };
    r.domElement.addEventListener('pointermove', (e) => {
      const amGriff = gz.object && (gz.axis || gz.dragging);
      const o = e.buttons || amGriff ? null : teilUnter(e);
      this.hover = o;
      this.orbit.autoRotate = !o && !this.angehalten;
      this.rahmen.visible = !!o;
      this.tipp.classList.toggle('versteckt', !o);
      r.domElement.style.cursor = amGriff ? 'move' : o ? 'pointer' : 'grab';
      if (!o) return;
      this.rahmen.setFromObject(o);
      const k = this.vorschauBox.getBoundingClientRect();
      this.tipp.style.left = `${e.clientX - k.left}px`;
      this.tipp.style.top = `${e.clientY - k.top}px`;
      // Nur zeigen, nicht wählen: teilZiel merkt sich ein Deko-Teil als gewählt – beim Darüberfahren soll die Auswahl bleiben
      const [gewaehlt, ort] = [this.dekoGewaehlt, this.dekoOrt];
      const ziel = this.teilZiel(o.userData.partId);
      [this.dekoGewaehlt, this.dekoOrt] = [gewaehlt, ort];
      this.tipp.replaceChildren(...[icon(ziel.symbol, 16), el('b', {}, ziel.titel), ziel.wert ? el('small', {}, ziel.wert) : null,
        ziel.zone ? el('span', { class: 'pips', title: 'Panzerstufe' }, ...Array.from({ length: 3 }, (_, i) => el('i', { class: i < ziel.stufe ? 'an' : i < ziel.grenze ? '' : 'zu' }))) : null].filter(Boolean));
    });
    r.domElement.addEventListener('pointerleave', () => { this.hover = null; this.rahmen.visible = false; this.tipp.classList.add('versteckt'); this.orbit.autoRotate = !this.angehalten; });
    r.domElement.addEventListener('pointerdown', (e) => { unten = gz.object && gz.axis ? null : [e.clientX, e.clientY]; });
    r.domElement.addEventListener('pointerup', (e) => {
      if (!unten || Math.hypot(e.clientX - unten[0], e.clientY - unten[1]) > 5) return;
      const o = teilUnter(e);
      if (!o) return;
      const [vorher, ortVorher] = [this.dekoGewaehlt, this.dekoOrt];
      const ziel = this.teilZiel(o.userData.partId);
      if (ziel.slot === 'deko') {
        // Shift-Klick auf Deko: zur Auswahl dazu bzw. wieder heraus (nur am selben Ort wie die bisherige Auswahl)
        const n = this.dekoGewaehlt, deko = this.app.spiel.konfig.deko || [];
        const dazu = e.shiftKey && this.offen === 'deko' && deko[vorher] && this.dekoOrt === ortVorher;
        this.dekoGewaehlt = vorher;
        this.dekoWaehlen(n, dazu);
      }
      // Shift-Klick auf eine Panzerplatte: direkt eine Stufe drauf (nach der höchsten wieder 0)
      if (ziel.zone && e.shiftKey) return this.panzern(ziel.zone, ziel.stufe >= ziel.grenze ? -ziel.stufe : 1);
      if (ziel.zone && ziel.slot === 'panzer') this.zoneGewaehlt = ziel.zone;
      this.offen = ziel.slot;
      this.aufbauen();
    });
    new ResizeObserver(() => this.groesse()).observe(this.vorschauBox);
    r.setAnimationLoop(() => {
      if (!this.aktiv) return;
      const dt = this.uhr.getDelta();
      if (this.offen === 'deko') this.orbit.autoRotate = false;
      if (this.blick) {
        // Sanft auf die gewählte Seite schwenken
        const ab = this.kamera.position.clone().sub(this.orbit.target), f = 1 - Math.exp(-dt * 5);
        const len = ab.length() + (0.5 - ab.length()) * f;      // für die Deko etwas näher heran
        const ziel = this.blick.clone().multiplyScalar(len);
        ab.lerp(ziel, f).setLength(len);
        this.kamera.position.copy(this.orbit.target).add(ab);
        if (ab.angleTo(ziel) < 0.01) this.blick = null;
      }
      if (this.zielAbstand !== null) {
        const ab = this.kamera.position.clone().sub(this.orbit.target), len = ab.length();
        const neu = len + (this.zielAbstand - len) * (1 - Math.exp(-dt * 10));
        this.kamera.position.copy(this.orbit.target).add(ab.setLength(neu));
        if (Math.abs(this.zielAbstand - neu) < 0.0005) this.zielAbstand = null;
      }
      this.orbit.update();
      if (this.rahmen.visible && this.hover) this.rahmen.setFromObject(this.hover);
      if (!this.angehalten) this.botGruppe.traverse((o) => { if (o.userData.spinner) o.userData.spinner.rotation.y += dt * 6 * o.userData.spinVorzeichen; });
      r.render(s, this.kamera);
      this.ballonsSetzen();
    });
  }

  // Welches Teil steht in der Zeichnung für welchen Bereich der Stückliste?
  ballonsBauen() {
    const kandidaten = {
      chassis: ['grund'], antrieb: ['rad-0-r'], material: ['wand-r'], panzer: ['deckel', 'wand-l', 'heckplatte'], front: ['keil', 'keil-r', 'gabel-vorne', 'gabel-vorne-r', 'kufe-v-r'],
      waffe: ['rotor', 'flipper', 'backe', 'axt'], heckwaffe: ['rotor-h', 'flipper-h', 'backe-h', 'axt-h'], akku: ['akku'], steuerung: ['empfaenger'], assistent: ['empfaenger'], aufrichter: ['aufrichter'],
      radschutz: ['radschutz-0d-r', 'radschutz-0v-r'], magnet: ['magnet-0-r'], extras: ['buegel'], deko: [...this.app.bp.parts.filter((p) => /^deko-/.test(p.id)).map((p) => p.id), 'rotor', 'rad-0-r'],
    };
    const nachId = new Map(this.botGruppe.children.map((o) => [o.userData.partId, o]));
    this.ballonBox.replaceChildren();
    this.ballonLinien.replaceChildren();
    this.ballons = [];
    for (const [slot, ids] of Object.entries(kandidaten)) {
      const obj = ids.map((id) => nachId.get(id)).find(Boolean), nr = this.posNr?.[slot];
      if (!obj || !nr) continue;
      const knopf = el('button', { class: `ballon ${this.offen === slot ? 'offen' : ''}`, title: slot === 'panzer' ? 'Panzerung' : slot === 'deko' ? 'Deko' : SLOTS[slot]?.name || slot, onclick: () => this.oeffne(slot) }, String(nr).padStart(2, '0'));
      const linie = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const punkt = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      punkt.setAttribute('r', 2.5);
      this.ballonBox.append(knopf);
      this.ballonLinien.append(linie, punkt);
      this.ballons.push({ obj, knopf, linie, punkt, kasten: new THREE.Box3(), p: new THREE.Vector3() });
    }
  }

  // Jeden Frame: Teil auf den Bildschirm rechnen, Ballon ein Stück nach außen setzen, Linie dazwischen ziehen
  ballonsSetzen() {
    const w = this.vorschauBox.clientWidth, h = this.vorschauBox.clientHeight;
    if (!w || !this.ballons.length) return;
    const gesetzt = [];
    for (const b of this.ballons) {
      b.kasten.setFromObject(b.obj).getCenter(b.p).project(this.kamera);
      const x = (b.p.x + 1) / 2 * w, y = (1 - b.p.y) / 2 * h;
      let dx = x - w / 2, dy = y - h * 0.52;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      const weit = 46 + Math.max(0, 90 - d) * 0.6;
      let bx = Math.max(16, Math.min(w - 16, x + dx * weit)), by = Math.max(16, Math.min(h - 16, y + dy * weit));
      // Ballons sollen sich nicht überdecken: notfalls weiter nach außen schieben
      for (let n = 0; n < 6 && gesetzt.some(([gx, gy]) => Math.hypot(gx - bx, gy - by) < 24); n++) { bx = Math.max(16, Math.min(w - 16, bx + dx * 14 + dy * 10)); by = Math.max(16, Math.min(h - 16, by + dy * 14 - dx * 10)); }
      gesetzt.push([bx, by]);
      const sichtbar = b.p.z < 1;
      b.knopf.style.transform = `translate(${bx}px, ${by}px) translate(-50%, -50%)`;
      b.knopf.style.display = sichtbar ? '' : 'none';
      for (const [k, v] of Object.entries({ x1: x, y1: y, x2: bx, y2: by })) b.linie.setAttribute(k, v);
      b.punkt.setAttribute('cx', x); b.punkt.setAttribute('cy', y);
    }
  }

  // Drehteller an/aus
  drehen(an) {
    this.angehalten = !an;
    this.orbit.autoRotate = an && this.offen !== 'deko';
    speicherSchreiben('botschmiede.vorschauStopp', this.angehalten);
    this.drehKnopf.replaceChildren(icon(an ? 'pause' : 'start', 14));
    this.drehKnopf.title = an ? 'Drehung anhalten' : 'Wieder drehen lassen';
    this.drehKnopf.classList.toggle('steht', !an);
  }

  // Kleiner Renderer für Bauteil-Bilder (Bauformen, Bildkacheln, Regalkarten)
  bildZeug() {
    if (this.bildRenderer) return;
    const r = this.bildRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(2); // doppelte Auflösung: die Bilder stehen groß im Regal und sollen scharf sein
    r.setSize(160, 110);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    this.bildSzene = new THREE.Scene();
    this.bildSzene.environment = this.szene.environment;
    this.bildSzene.add(new THREE.HemisphereLight('#ffffff', '#30353b', 0.9));
    const l = new THREE.DirectionalLight('#ffffff', 2.2);
    l.position.set(1, 1.4, -0.6);
    this.bildSzene.add(l);
    this.bildKamera = new THREE.PerspectiveCamera(30, 160 / 110, 0.001, 5);
  }

  // Bild der Teile, die zu einem Bereich gehören (Waffe, Räder, Keil …) – so, wie sie am Bot sitzen und aussehen.
  // Bereiche ohne eigene sichtbare Teile (Chassis, Panzerung, Hangar) zeigen den ganzen Bot. null, wenn nichts da ist.
  teilBild(bp, slot, schluessel) {
    this.teilBilder ||= new Map();
    if (this.teilBilder.has(schluessel)) return this.teilBilder.get(schluessel);
    this.bildZeug();
    const filter = TEIL_FILTER[slot];
    let parts = filter ? bp.parts.filter((p) => filter.test(p.id)) : bp.parts.filter((p) => !/^deko-/.test(p.id));
    if (filter && !parts.length) { this.teilBilder.set(schluessel, null); return null; }
    const gruppe = new THREE.Group();
    for (const p of parts) gruppe.add(buildPartObject(p, this.app.kat));
    verlaeufeMalen(gruppe, parts);
    this.bildSzene.add(gruppe);
    const kasten = new THREE.Box3().setFromObject(gruppe);
    const mitte = kasten.getCenter(new THREE.Vector3()), r = Math.max(0.01, kasten.getSize(new THREE.Vector3()).length() / 2);
    this.bildKamera.position.copy(mitte).add(new THREE.Vector3(0.85, 0.62, -0.9).normalize().multiplyScalar(r / Math.sin(15 * Math.PI / 180) * 0.98));
    this.bildKamera.lookAt(mitte);
    this.bildRenderer.render(this.bildSzene, this.bildKamera);
    const url = this.bildRenderer.domElement.toDataURL();
    this.bildSzene.remove(gruppe);
    gruppe.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry?.dispose?.(); });
    if (this.teilBilder.size > 400) this.teilBilder.clear();
    this.teilBilder.set(schluessel, url);
    return url;
  }

  // Bild-Element, das sich sein Bild erst holt, wenn der Browser Luft hat: Der Aufbau der Garage wartet nicht auf 30 Bilder
  teilBildEl(bp, slot, schluessel, sonst = slot) {
    const img = el('img', { class: 'teil-bild', alt: '', draggable: 'false' });
    const fertig = (url) => { if (url) img.src = url; else img.replaceWith(icon(sonst, 26)); };
    if (this.teilBilder?.has(schluessel)) { const url = this.teilBilder.get(schluessel); if (url) img.src = url; else return icon(sonst, 26); return img; }
    (this.bildWarte ||= []).push(() => { if (img.isConnected) fertig(this.teilBild(bp, slot, schluessel)); });
    if (!this.bildLauf) {
      const schub = () => {
        // ein paar Bilder je Bild-Takt, damit nichts ruckelt
        for (let n = 0; n < 3 && this.bildWarte.length; n++) this.bildWarte.shift()();
        this.bildLauf = this.bildWarte.length ? requestAnimationFrame(schub) : 0;
      };
      this.bildLauf = requestAnimationFrame(schub);
    }
    return img;
  }

  // Einzelheiten zum überfahrenen Bauteil rechts im Blatt (unter dem Netzdiagramm); null räumt wieder auf
  detailZeigen(inhalt) {
    const box = this.detailBox;
    if (!box?.isConnected) return;
    clearTimeout(this.detailUhr);
    if (!inhalt) {
      this.detailUhr = setTimeout(() => { box.classList.add('versteckt'); box.parentElement?.classList.remove('detail-an'); }, 140);
      return;
    }
    box.replaceChildren(...inhalt());
    box.classList.remove('versteckt');
    box.parentElement.classList.add('detail-an');
  }

  // Vorschau am großen Bot: Beim Überfahren einer Regalkarte steht das Teil sofort am Bot – weg von der Karte, und der
  // echte Bot ist wieder da. Ein kurzer Aufschub verhindert Flackern beim Wandern von Karte zu Karte.
  // slot darf auch ein fertiger Bot sein ({ bp, stats }) – so zeigt der Hangar gespeicherte Bots und Gegner am großen Bot
  botVorschau(slot, id, name) {
    clearTimeout(this.vorschauUhr);
    const v = slot && typeof slot === 'object' ? slot : slot ? vorschauBot(this.app, slot, id) : null;
    if (!v) {
      this.vorschauUhr = setTimeout(() => {
        if (!this.vorschauAn) return;
        this.vorschauAn = false;
        this.vorschauBox.classList.remove('zeigt-vorschau');
        this.vorschauMarke?.classList.add('versteckt');
        this.zeigeBot(this.app.bp, this.app.kennzahlen.stats);
      }, 140);
      return;
    }
    this.vorschauAn = true;
    this.vorschauBox.classList.add('zeigt-vorschau'); // die Positionsnummern gehören zum echten Bot, nicht zur Vorschau
    this.zeigeBot(v.bp, v.stats);
    if (!this.vorschauMarke) { this.vorschauMarke = el('div', { class: 'vorschau-marke versteckt' }); this.vorschauBox.append(this.vorschauMarke); }
    this.vorschauMarke.replaceChildren(el('small', {}, 'Vorschau'), el('b', {}, name));
    this.vorschauMarke.classList.remove('versteckt');
  }

  // Kleines Vorschaubild einer Waffen-Bauform: nur das Waffenteil, schräg von vorn, mit eigenem kleinen Renderer
  formBild(part, design) {
    const rad = part.art === 'antrieb';
    const schluessel = JSON.stringify([part.form, part.waffe?.typ, part.dims, part.farbe, design, !!part.rund, part.keilOben, part.keilGrenze, part.stufe, rad && part.radId, part.felge, part.felgeDesign]);
    this.formBilder ||= new Map();
    if (this.formBilder.has(schluessel)) return this.formBilder.get(schluessel);
    this.bildZeug();
    const p = { ...part, design, lack: null, pos: [0, 0, 0], hinten: false, karosserie: null };
    const keil = part.form === 'keil';
    const arm = !part.waffe && !keil && !rad;
    // Gelenkwaffen nur als Arm (ohne Antrieb), von der Seite; bei der Axt zählt nur der Kopf. Räder ohne Motor und Deko
    const obj = arm ? buildArmMeshes(p) : rad ? buildPartObject({ ...p, radDeko: null }, this.app.kat).userData.rad : buildPartObject(p, this.app.kat);
    this.bildSzene.add(obj);
    const kasten = new THREE.Box3().setFromObject(obj);
    if (part.form === 'hammer') kasten.max.z = kasten.min.z + part.dims.kopf * 0.0045;
    const mitte = kasten.getCenter(new THREE.Vector3()), r = kasten.getSize(new THREE.Vector3()).length() / 2;
    const quer = part.waffe?.achse === 'quer';
    const blick = rad ? new THREE.Vector3(1, 0.32, -0.55) : keil ? new THREE.Vector3(0.95, 0.45, -0.75) : arm ? new THREE.Vector3(1, 0.35, -0.45) : new THREE.Vector3(quer ? 1 : 0.55, quer ? 0.45 : 0.9, quer ? -0.55 : -0.7);
    this.bildKamera.position.copy(mitte).add(blick.normalize().multiplyScalar(r / Math.sin(15 * Math.PI / 180) * (arm ? 1 : 1.02)));
    this.bildKamera.lookAt(mitte);
    this.bildRenderer.render(this.bildSzene, this.bildKamera);
    const url = this.bildRenderer.domElement.toDataURL();
    this.bildSzene.remove(obj);
    this.formBilder.set(schluessel, url);
    return url;
  }

  groesse() {
    const w = this.vorschauBox.clientWidth, h = this.vorschauBox.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.kamera.aspect = w / h;
    this.kamera.updateProjectionMatrix();
  }

  zeigeBot(bp, stats) {
    while (this.botGruppe.children.length) this.botGruppe.remove(this.botGruppe.children[0]);
    if (this.rahmen) this.rahmen.visible = false;
    this.tipp?.classList.add('versteckt');
    for (const p of bp.parts) this.botGruppe.add(buildPartObject(p, this.app.kat));
    verlaeufeMalen(this.botGruppe, bp.parts);
    // Hauptmaße wie in einer Zeichnung
    const mm = (i) => Math.round(stats.max[i] - stats.min[i]);
    this.massBox.replaceChildren(...[['L', mm(2)], ['B', mm(0)], ['H', mm(1)]].map(([n, v]) => el('span', { class: 'mass', title: { L: 'Länge', B: 'Breite', H: 'Höhe' }[n] }, el('i', {}, n), el('b', {}, `${v}`), el('small', {}, 'mm'))));
    if (this.posNr) this.ballonsBauen();
    // Bot auf den Drehteller stellen und mittig ausrichten
    // Solange am Anfasser gezogen wird, bleibt der Bot stehen (sonst rutscht er unter der Maus weg, wenn die Form übersteht)
    if (!this.gizmo?.dragging) {
      this.botGruppe.position.set(-(stats.min[0] + stats.max[0]) / 2 * MM, -stats.boden * MM + 0.005, -(stats.min[2] + stats.max[2]) / 2 * MM);
      this.orbit.target.set(0, (stats.max[1] - stats.boden) / 2 * MM, 0);
    }
    this.griffSetzen();
  }

  // ---------- Anfasser für Grundform-Deko ----------
  // Gewählte Grundform (nur in der Deko-Werkbank) und ihr Teil im Bot
  griffTeil() {
    const k = this.app.spiel?.konfig, i = this.offen === 'deko' ? this.dekoGewaehlt : null;
    const d = i != null ? k?.deko?.[i] : null;
    const teil = d && ZIER[d.typ]?.grundform ? this.app.bp?.parts.find((p) => p.id === `deko-${i}` && p.grundform) : null;
    return teil ? { i, d, teil } : null;
  }

  // Stellvertreter genau auf die Form legen: Mitte, Ausrichtung (Fläche + eigene Drehung) und Maße
  griffSetzen() {
    const gz = this.gizmo;
    if (!gz) return;
    const t = this.griffTeil();
    this.griffModi.classList.toggle('versteckt', !t);
    if (!t) { gz.detach(); this.griffIndex = null; return; }
    if (gz.dragging) return;
    this.griffIndex = t.i;
    const gf = t.teil.grundform, { basis, spiegel } = griffBasis(gf.basis);
    this.griffRaum.position.copy(this.botGruppe.position);
    this.griff.position.set(...t.teil.pos).multiplyScalar(MM);
    const q = basis.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...gf.dreh.map((w) => w * THREE.MathUtils.DEG2RAD))));
    if (spiegel) q.multiply(SPIEGEL_X);
    this.griff.quaternion.setFromRotationMatrix(q);
    this.griff.scale.set(gf.b, gf.h, gf.t);
    if (gz.object !== this.griff) gz.attach(this.griff);
  }

  griffModus(modus) {
    this.gizmo.setMode(modus);
    // Schieben entlang der Bot-Achsen (= entlang der Fläche), Drehen und Maße an den eigenen Achsen der Form
    this.gizmo.setSpace(modus === 'translate' ? 'world' : 'local');
    this.griffModi.querySelectorAll('[data-modus]').forEach((b) => b.classList.toggle('an', b.dataset.modus === modus));
  }

  // Raster: fein 1 mm / 1°, mit Shift grob 5 mm / 15°
  griffRaster(grob) {
    this.griffGrob = grob;
    this.gizmo.setTranslationSnap((grob ? 5 : 1) * MM);
    this.gizmo.setRotationSnap((grob ? 15 : 1) * THREE.MathUtils.DEG2RAD);
    this.gizmo.setScaleSnap(grob ? 5 : 1);
  }

  griffStart() {
    const t = this.griffTeil();
    if (!t || t.i !== this.griffIndex) { this.griffZug = null; return; }
    this.griffMerken(t.d);
    const gf = t.teil.grundform;
    // Mehrfachauswahl: die anderen gewählten Teile gehen jede Bewegung mit (immer vom Stand beim Greifen aus gerechnet)
    const deko = this.app.spiel.konfig.deko || [];
    const mit = [...(this.dekoMehr || [])].filter((j) => j !== t.i && deko[j] && dekoOrt(deko[j]) === dekoOrt(t.d))
      .map((j) => { this.griffMerken(deko[j]); return { o: deko[j], start: structuredClone(deko[j]) }; });
    this.griffZug = { i: t.i, d: t.d, start: structuredClone(t.d), mit, pos: t.teil.pos.slice(), u: zahlOder(t.d.u), v: zahlOder(t.d.v), n: zahlOder(t.d.n), mass: [gf.b, gf.h, gf.t], ...griffBasis(gf.basis) };
  }

  // Bewegung des Stellvertreters in die Werte der Form zurückrechnen und den Bot neu zeichnen
  griffGezogen() {
    const z = this.griffZug, g = this.griff, modus = this.gizmo.mode;
    if (!z) return;
    const d = z.d, begr = (x, a, b) => Math.max(a, Math.min(b, x));
    if (modus === 'translate') {
      // Versatz in mm, aufgeteilt auf quer (Breite), weg von der Fläche (Höhe) und längs (Tiefe)
      const p = g.position.clone().divideScalar(MM).sub(new THREE.Vector3(...z.pos));
      const achse = (j) => new THREE.Vector3().setFromMatrixColumn(z.basis, j);
      d.u = begr(Math.round(z.u + p.dot(achse(0))), -400, 400);
      d.n = begr(Math.round(z.n + p.dot(achse(1))), -400, 400);
      d.v = begr(Math.round(z.v + p.dot(achse(2))), -400, 400);
    } else if (modus === 'rotate') {
      const q = new THREE.Matrix4().makeRotationFromQuaternion(g.quaternion);
      if (z.spiegel) q.multiply(SPIEGEL_X);
      const e = new THREE.Euler().setFromRotationMatrix(z.basis.clone().transpose().multiply(q), 'XYZ');
      [d.rx, d.ry, d.rz] = [e.x, e.y, e.z].map((w) => Math.round(w * THREE.MathUtils.RAD2DEG * 10) / 10 || 0);
    } else {
      // Maße: Die gegriffene Seite folgt der Maus (TransformControls rechnet mit Verhältnissen – das springt,
      // wenn man nah an der Mitte greift). Breite und Tiefe wachsen zu beiden Seiten, die Höhe nur weg von der Fläche.
      const gz = this.gizmo, ax = gz.axis || '', inv = g.quaternion.clone().invert();
      const start = gz.pointStart.clone().applyQuaternion(inv), weg = gz.pointEnd.clone().sub(gz.pointStart).applyQuaternion(inv).divideScalar(MM);
      const raster = this.griffGrob ? 5 : 1, r = (x) => begr(Math.round(x / raster) * raster, 1, 400);
      let [b, h, t] = z.mass;
      if (ax === 'XYZ') {
        const f = gz.pointEnd.length() / Math.max(1e-6, gz.pointStart.length());
        [b, h, t] = [b * f, h * f, t * f];
      } else {
        const seite = (w) => (w < 0 ? -1 : 1);
        if (ax.includes('X')) b += 2 * weg.x * seite(start.x);
        if (ax.includes('Y')) h += weg.y * seite(start.y);
        if (ax.includes('Z')) t += 2 * weg.z * seite(start.z);
      }
      [d.b, d.h, d.t] = [r(b), r(h), r(t)];
      g.scale.set(d.b, d.h, d.t);
    }
    for (const { o, start } of z.mit) {
      for (const feld of Object.keys(o)) delete o[feld];
      Object.assign(o, structuredClone(start));
      dekoUebertragen(z.start, d, [o]);
    }
    this.griffFelder?.();
    this.app.botNeu();
    this.zeigeBot(this.app.bp, this.app.kennzahlen.stats);
    // Maße: Die Form bleibt auf ihrer Fläche stehen, der Anfasser wandert mit ihrer Mitte
    if (modus === 'scale') {
      const t = this.app.bp.parts.find((p) => p.id === `deko-${z.i}`);
      if (t) g.position.set(...t.pos).multiplyScalar(MM);
    }
  }

  griffEnde() {
    if (!this.griffZug) return;
    this.griffZug = null;
    this.app.speichern();
    this.zeigeBot(this.app.bp, this.app.kennzahlen.stats);
  }

  // Rückgängig: Zustand einer Grundform vor jedem Ziehen (Anfasser, Regler, Zahlenfeld) merken
  griffMerken(d) {
    if (!d) return;
    d.uid ||= neueFormId();
    const st = (this.griffVerlauf ||= []), stand = JSON.stringify(d);
    if (st.at(-1)?.stand !== stand) st.push({ uid: d.uid, stand });
    if (st.length > 50) st.shift();
  }

  griffZurueck() {
    const k = this.app.spiel.konfig, st = this.griffVerlauf || [];
    while (st.length) {
      const { uid, stand } = st.pop(), i = (k.deko || []).findIndex((x) => x.uid === uid);
      if (i < 0 || JSON.stringify(k.deko[i]) === stand) continue;
      k.deko[i] = JSON.parse(stand);
      this.dekoGewaehlt = i;
      this.dekoOrt = dekoOrt(k.deko[i]);
      this.app.botNeu();
      this.app.speichern();
      this.aufbauen();
      return true;
    }
    return false;
  }

  // Wozu gehört ein Teil der Vorschau? Liefert Bereich (Schublade), Titel, aktuellen Wert und – bei Panzerteilen – Sektion und Stufe
  teilZiel(id) {
    const sp = this.app.spiel, k = sp.konfig;
    const zone = this.app.bp.parts.find((p) => p.id === id)?.zone || null;
    const grenze = panzerGrenze(sp.erforscht);
    const name = (slot) => SLOTS[slot].optionen[k[slot] ?? 'keine']?.name;
    const panzer = (z) => ({ slot: 'panzer', symbol: z === 'waffe' ? 'waffe' : z, titel: ZONEN[z].name, wert: 'Panzerung', zone: z, stufe: k.panzer?.[z] || 0, grenze });
    const mit = (slot, symbol, z = zone) => ({ slot, symbol, titel: SLOTS[slot].name, wert: name(slot), zone: z && ZONEN[z] ? z : null, stufe: k.panzer?.[z] || 0, grenze });
    if (/^(wand-|deckel|heckplatte|stirn)/.test(id)) return panzer(zone);
    if (/^(akku)$/.test(id)) return mit('akku', 'akku', 'akku');
    if (/^(empfaenger|schalter|regler-)/.test(id)) return mit('steuerung', 'steuerung', 'steuerung');
    if (/^rad-/.test(id)) return mit('antrieb', 'antrieb');
    if (/^(keil|gabeltraeger|gabel-vorne|kufe)/.test(id)) return mit('front', 'front');
    if (id === 'aufrichter') return mit('aufrichter', 'aufrichter');
    if (/^radschutz-/.test(id)) return mit('radschutz', 'radschutz');
    if (/^magnet-/.test(id)) return mit('magnet', 'magnet', null);
    if (/^deko-\d+/.test(id)) {
      const n = parseInt(id.slice(5), 10), d = (k.deko || [])[n];
      this.dekoGewaehlt = n;
      if (d) this.dekoOrt = dekoOrt(d);
      return { slot: 'deko', symbol: 'deko', titel: 'Deko', wert: d?.typ === 'tattoo' ? (d.bild ? 'Eigener Sticker' : `Tattoo „${d.text || TATTOO_MOTIVE[d.motiv] || ''}“`) : ZIER[d?.typ]?.name || '' };
    }
    if (/^(buegel|auge-)/.test(id)) return { slot: 'extras', symbol: 'extras', titel: 'Extras', wert: id === 'buegel' ? 'Rammbügel' : 'Augen' };
    if (id === 'grund') return { slot: 'chassis', symbol: 'chassis', titel: 'Chassis', wert: name('chassis') };
    if (/-h(-[lr])?$/.test(id)) return mit('heckwaffe', SLOTS.heckwaffe.optionen[k.heckwaffe]?.typ || 'waffe', 'heck');
    return mit('waffe', SLOTS.waffe.optionen[k.waffe]?.typ || 'waffe', 'waffe');
  }

  zeigen() {
    this.aktiv = true;
    this.aufbauen();
    requestAnimationFrame(() => this.groesse());
  }

  verbergen() { this.aktiv = false; ausbauTippAus(); }

  waehle(slot, id) {
    const k = this.app.spiel.konfig;
    // Druckluftschrauber: einbauen rattert und zieht fest, ausbauen löst (siehe ton.schrauber)
    let art = null;
    if (slot === 'extras') {
      const set = new Set(k.extras);
      art = set.has(id) ? 'los' : 'ein';
      set.has(id) ? set.delete(id) : set.add(id);
      k.extras = [...set];
    } else {
      if (k[slot] !== id) art = !id || id === 'keine' ? 'los' : 'ein';
      k[slot] = id;
      // Was sich mit der neuen Wahl nicht verträgt, fliegt raus – die neue Wahl hat Vorrang
      const getauscht = bereinige(k, slot, (o) => verfuegbar(o, this.app.spiel.erforscht));
      if (getauscht.length) einblendung(getauscht.map(tauschText));
    }
    if (art) ton.schrauber(art);
    this.app.botNeu();
    this.aufbauen();
  }

  panzern(zone, delta) {
    const k = this.app.spiel.konfig;
    const grenze = panzerGrenze(this.app.spiel.erforscht);
    k.panzer = { ...k.panzer };
    const vorher = k.panzer[zone] || 0;
    k.panzer[zone] = Math.max(0, Math.min(grenze, vorher + delta));
    if (k.panzer[zone] !== vorher) ton.schrauber('kurz');
    this.zoneGewaehlt = zone;
    this.app.botNeu();
    this.aufbauen();
  }

  profilText(id, slot = 'waffe') {
    if (!id || id === 'keine') return '';
    const p = waffenProfil(id, slot);
    return `${ARTEN[p.art].name} · Krit ${Math.round(p.krit * 100)} % ×${fmt(p.kritSchaden, 1)} · Rückschlag ${p.risiko ? `${Math.round(p.risiko * 100)} %` : 'keiner'}`;
  }

  // Datenblatt der Hauptwaffe: genaue Zahlen statt Balken
  waffenBlatt() {
    const k = this.app.spiel.konfig;
    const opt = SLOTS.waffe.optionen[k.waffe];
    if (!opt || opt.typ === 'keine') return null;
    const p = this.app.bp.zonen.profil.waffe;
    const zeile = (name, wert, titel = '') => el('div', { title: titel }, el('span', {}, name), el('b', {}, wert));
    const anlauf = Math.round(balance.global.anlaufMax * 100);
    const chip = (symbol, text, titel) => el('span', { class: 'chip-info', title: titel }, icon(symbol, 14), text);
    return el('div', { class: 'datenblatt' },
      el('h5', {}, icon(opt.typ, 16), opt.name),
      // Auf einen Blick: Schadensart, Krit, Rückschlag – die genauen Zahlen stehen hinter „Datenblatt“
      el('div', { class: 'chip-reihe' },
        chip('angriff', ARTEN[p.art].name, `Schadensart: ${ARTEN[p.art].info}`),
        chip('krit', `${Math.round(p.krit * 100)} % · ×${fmt(p.kritSchaden * balance.global.kritMal, 1)}`, 'Kritische Treffer: Chance und Schadensfaktor'),
        p.risiko ? chip('nochmal', `${Math.round(p.risiko * 100)} %`, `Rückschlag${p.rueck ? `: ${p.rueck}` : ''}`) : null),
      el('details', { class: 'daten-falte', open: this.datenOffen ? '' : null, ontoggle: (e) => { this.datenOffen = e.currentTarget.open; } }, el('summary', {}, 'Datenblatt'),
      zeile('Schadensart', ARTEN[p.art].name, ARTEN[p.art].info),
      zeile('Krit-Chance', `${Math.round(p.krit * 100)} %`, `Mit Anlauf bis +${anlauf} Prozentpunkte, Feinschliff Präzision kommt dazu`),
      zeile('Krit-Schaden', `×${fmt(p.kritSchaden * balance.global.kritMal, 1)}`, 'So viel mehr Schaden macht ein kritischer Treffer'),
      zeile('Glückstreffer', `${Math.round(balance.global.superBasis * 100)}–${Math.round((balance.global.superBasis + balance.global.superWucht) * 100)} % je Krit`, 'Ein kritischer Treffer kann die getroffene Sektion sofort ausschalten – Rad, Waffe, Platte. Je härter der Treffer, desto eher; Panzerung beim Gegner macht es seltener.'),
      zeile('Rückschlag', p.risiko ? `${Math.round(p.risiko * 100)} %` : 'keiner', p.rueck ? `Bei einem Rückschlag: ${p.rueck}` : ''),
      zeile('Finish', `„${finisherName(opt.typ)}“ · „${(FINISHER[opt.typ] || FINISHER.keine).leicht.name}“`, 'Jede Waffe hat zwei Finishes: das Kino-Finish mit Kamerafahrt (scharf schalten, Leertaste hämmern) und den normalen Finish im Spiel – einfach noch einmal mit der Waffe auf den Besiegten. Nach dem normalen Finish darfst du jubeln.'),
      zeile('Stärke der Stufe', `×${fmt(p.faktor / p.basisFaktor / (p.synergie || 1), 2)}`, 'Schadensfaktor dieser Ausbaustufe'),
      zeile('Synergie', `×${fmt(p.synergie || 1, 2)}`, Object.keys(balance.waffen[opt.typ]?.syn || {}).length ? `Wächst mit: ${Object.keys(balance.waffen[opt.typ].syn).map((n) => SYN_NAMEN[n]).join(', ')}` : 'Diese Waffe hängt nicht vom Rest des Bots ab')));
  }

  oeffne(slot) {
    this.offen = this.offen === slot ? null : slot;
    if (this.offen === 'deko') this.blickAuf(this.dekoOrt || 'oben');
    else this.orbit.autoRotate = !this.angehalten;
    this.aufbauen();
  }

  // Aufbau: links eine Kachel pro Bereich, in der Mitte die Vorschau mit der Auswahl-Schublade darunter, rechts die Werte
  aufbauen() {
    const app = this.app, sp = app.spiel, k = sp.konfig;
    const erforscht = sp.erforscht;
    const budget = energieBudget(erforscht);
    const kosten = energieKosten(k);
    const { werte, stats } = app.kennzahlen;
    ausbauTippAus();
    // Wie weit das Lager gerollt war – vor dem Leeren lesen, damit es nach einem Abstecher in eine Werkbank wieder dort steht
    const altesLager = this.box.querySelector('.g-lager:not(.werkbank)');
    if (altesLager) this.lagerRoll = altesLager.scrollTop;
    this.box.innerHTML = '';

    const verbrauch = [];
    const markiere = (slot, an) => this.box.querySelectorAll(`[data-slot="${slot}"]`).forEach((x) => x.classList.toggle('hell', an));
    const kachel = (slot, symbol, name, wert, energie, aus = false) => (energie > 0 && verbrauch.push({ slot, name, energie }), el('button', {
      class: `g-kachel ${this.offen === slot ? 'offen' : ''} ${aus ? 'aus' : ''} ${leer(wert) ? 'leer' : ''}`, 'data-slot': slot, title: leer(wert) ? `${name}: nicht belegt` : '', onclick: () => this.oeffne(slot),
      onpointerenter: () => markiere(slot, true), onpointerleave: () => markiere(slot, false),
    }, // Bild des verbauten Teils statt eines Symbols; unbelegte Plätze zeigen ihr Zeichen im leeren Rahmen
    el('span', { class: 'g-bild' }, leer(wert) ? icon(symbol, 26) : this.teilBildEl(app.bp, slot, `jetzt|${slot}|${JSON.stringify(k)}|${JSON.stringify(sp.aussehen)}`)),
    el('span', { class: 'g-text' }, el('small', {}, name), leer(wert) ? null : el('b', {}, wert)), energie ? el('span', { class: 'kosten' }, `${energie}`, icon('energie', 12)) : null));
    // Unbelegte Plätze zeigen nur ihren Namen – „Keine“, „Ohne“ und die Null-Energie stehen nicht mehr da
    const leer = (wert) => /^(Keine|Keiner|Ohne)$/.test(wert || '');

    const kacheln = [];
    this.posNr = null; // keine Positionsnummern mehr: Die Gruppen ordnen, nicht eine durchnummerierte Liste
    const merke = () => {};
    for (const [slot, def] of Object.entries(SLOTS)) {
      if (slot === 'heckwaffe' && !preisFrei(sp, 'heckwaffe')) continue;
      const opt = def.optionen[k[slot] ?? STANDARD_KONFIG[slot] ?? 'keine'];
      const wert = slot === 'extras' ? (k.extras.map((x) => def.optionen[x]?.name).filter(Boolean).join(', ') || 'Keine') : opt?.name;
      const energie = slot === 'extras' ? k.extras.reduce((a, x) => a + (def.optionen[x]?.energie || 0), 0) : opt?.energie || 0;
      const symbol = (slot === 'waffe' || slot === 'heckwaffe') ? (opt?.typ || 'waffe') : slot;
      const gesperrt = slot === 'heckwaffe' && OHNE_HECKWAFFE.includes(SLOTS.waffe.optionen[k.waffe]?.typ);
      merke(slot);
      kacheln.push(kachel(slot, symbol, slot === 'material' ? 'Material' : def.name, slot === 'antrieb' && k.uebersetzung ? `${wert} · ${UEBERSETZUNG_NAMEN[k.uebersetzung]}` : wert, energie, gesperrt));
      if (slot === 'material') {
        const summe = ZONEN_IDS.reduce((a, z) => a + (k.panzer?.[z] || 0), 0);
        merke('panzer');
        kacheln.push(kachel('panzer', 'panzer', 'Panzerung', `${summe} ${summe === 1 ? 'Stufe' : 'Stufen'}`, summe * panzerEnergie(k.material)));
      }
    }
    const anzahl = (k.deko || []).length;
    merke('deko');
    kacheln.push(kachel('deko', 'deko', 'Deko', anzahl ? `${anzahl} ${anzahl === 1 ? 'Teil' : 'Teile'}` : 'Keine', 0));
    const hangar = sp.hangar || [];
    kacheln.push(kachel('hangar', 'garage', 'Hangar', k.beute ? (typeof k.beute === 'string' ? k.beute : `Beute: Stufe ${k.beute}`) : `${hangar.length} gespeichert`, 0));
    const kachelVon = Object.fromEntries(kacheln.map((kn) => [kn.dataset.slot, kn]));

    // Mitte
    const name = el('input', { class: 'botname', value: sp.aussehen.name, maxlength: 32, oninput: (e) => { sp.aussehen.name = e.target.value; app.speichern(); } });
    // Kampfname aus der Namens-Walze (drei Walzen mit je 50 Wörtern, Zufall oder selbst eingestellt)
    const walze = el('button', { class: 'ghost klein nur-icon nw-knopf', title: 'Kampfname würfeln', 'aria-label': 'Kampfname würfeln',
      onclick: () => namenWalze({ start: sp.aussehen.name, fertig: (n, teile) => { sp.aussehen.name = n; sp.aussehen.nameTeile = teile; app.botNeu(); app.speichern(); this.aufbauen(); } }) }, icon('zufall', 16));
    // Eigener Farbwähler statt des Browser-Fensters: der geht auch mit dem Controller
    const farbe = (key, titel) => farbKnopf(sp.aussehen[key], { titel, verlauf: verlaufFrei(sp), oberflaeche: oberflaechen(sp),
      vorschau: (f) => { sp.aussehen[key] = f; app.botNeu(); this.zeigeBot(app.bp, app.kennzahlen.stats); },
      fertig: (f) => { sp.aussehen[key] = f; app.botNeu(); app.speichern(); this.aufbauen(); } });
    // Rechts: nur noch die Kennwerte und das Datenblatt der Waffe
    const ueber = kosten > budget;
    const modus = sp.modus || 'story';
    const sk = modus === 'story' ? storyKampf(sp.stufe, sp) : null;
    const gegner = modus === 'arena' ? gegnerFuerStufe(sp.frei?.stufe || 1, sp.frei?.variante || 0) : sk ? sk.g : gegnerFuerStufe(sp.stufe);
    const gegnerWaffe = SLOTS.waffe.optionen[gegner.konfig.waffe];
    // Schriftfeld unter der Zeichnung: Name, Eckdaten, Energie, Forschungspunkte, nächster Gegner, Start
    const drin = KNOTEN.filter((x) => !(turnierBau.forschung && x.energie) && !erforscht.has(x.id) && erforschbar(x, erforscht) && sp.fp >= x.kosten).length;
    // Welcher Bot hier steht, hängt vom Spielmodus ab: Story-Bot (Forschung, eigenes Budget), Turnier-Bot der Klasse
    // oder Arena-Bot (alles frei, Energiegrenze nach Wahl)
    const turnier = modus === 'turnier' ? (app.turnierAktiv() ? sp.turnier : { grad: sp.turnierWahl ?? 0, runde: null }) : null;
    const gs = modus === 'arena' ? app.arena?.garageSpieler?.() : null;
    const E = sk?.E;
    const bauZiel = modus === 'story'
      ? el('div', { class: `bau-ziel story ${sk.verstoss ? 'verstoss' : ''}` }, icon('story', 16), el('b', {}, 'Story-Bot'),
        E ? el('span', { class: 'bz-regel', title: [E.text, E.regel].filter(Boolean).join('\n') }, icon(E.icon, 14), `Stufe ${sp.stufe}: ${E.titel}`) : el('small', {}, 'Deine Forschung, dein Energie-Budget'),
        sk.verstoss ? el('small', { class: 'fehler' }, sk.verstoss) : sk.regel.strom ? el('small', {}, `Heute höchstens ${sk.regel.strom} Energie – was darüber liegt, bleibt in der Kiste.`) : null)
      : modus === 'turnier'
        ? el('div', { class: 'bau-ziel turnier' }, icon('pokal', 16), el('b', {}, `Turnier-Bot · ${GRADE[turnier.grad].name}`),
          // Mehrere Spieler: Wer baut gerade? Ein Klick holt den Bot eines anderen Spielers in die Garage
          ...(app.turnierAktiv() && sp.turnier.spieler?.length > 1 ? sp.turnier.spieler.map((p, i) => el('button', {
            class: `chip-knopf klein ${(sp.turnier.aktiv ?? 0) === i ? 'gewaehlt' : ''}`, title: `Bot von Spieler ${i + 1} bauen: ${app.turnierSpielerDaten(i)?.aussehen.name || ''}`,
            onclick: () => { app.arena.turnierAktivieren(i); app.zeigeTab('garage'); } }, `S${i + 1}`)) : []),
          el('small', {}, turnierBau.forschung ? 'Turnierforschung – nur Erforschtes, Energie der Klasse' : 'Freier Bau – nur die Energie der Klasse zählt'))
        : gs?.runde
          // CoMsole-Runde: Jeder baut auf seinem Gerät, die Grenze legt der Gastgeber fest
          ? el('div', { class: 'bau-ziel frei verdeckt' }, icon('controller', 16), el('b', {}, `Runden-Arena · Spieler ${gs.nr + 1}`),
            el('small', {}, sp.frei?.energie ? `Höchstens ${sp.frei.energie} Energie – ${gs.gast ? 'vom Gastgeber' : 'von dir in der Lobby'} festgelegt` : 'Energie offen'))
        : gs?.verdeckt
          // Verdeckter Bau im Mehrspieler: nur der eigene Bot, die Grenze von Spieler 1 steht fest
          ? el('div', { class: 'bau-ziel frei verdeckt' }, icon('schloss', 16), el('b', {}, `Verdeckt · Spieler ${gs.nr + 1}`),
            el('small', {}, sp.frei?.energie ? `Höchstens ${sp.frei.energie} Energie – von Spieler 1 festgelegt` : 'Energie offen'))
          : el('div', { class: 'bau-ziel frei' }, icon('arena', 16), el('b', {}, gs ? `Arena-Bot · Spieler ${gs.nr + 1}` : 'Arena-Bot'),
            // Mehrere Menschen im Mehrspieler: Wer baut gerade? Ein Klick holt den Arena-Bot eines anderen Spielers in die Garage
            ...(gs ? gs.eigene.map((i) => el('button', { class: `chip-knopf klein ${gs.nr === i ? 'gewaehlt' : ''}`, title: `Arena-Bot von Spieler ${i + 1} bauen`, onclick: () => app.arena.garageFuer(i) }, `S${i + 1}`)) : []),
            el('small', {}, 'Energie:'),
            ...[null, 100, 150, 200, 250, 300].map((e) => el('button', { class: `chip-knopf klein ${(sp.frei?.energie ?? null) === e ? 'gewaehlt' : ''}`, title: e ? `Höchstens ${e} Energie` : 'Ohne Energiegrenze', onclick: () => { sp.frei.energie = e; app.bauModus(); this.aufbauen(); } }, e ? `${e}` : '∞')));
    const zelle = (titel, inhalt, klasse = '', extra = {}) => el('div', { class: `sf-zelle ${klasse}`, ...extra }, el('small', {}, titel), inhalt);
    const schriftfeld = el('div', { class: 'g-schriftfeld' },
      zelle('Benennung', el('div', { class: 'sf-name' }, name, walze, farbe('farbe', 'Lackfarbe der Panzerung'), farbe('akzent', 'Farbe von Front und Waffenarm'), this.stilWahl('stil-wahl klein')), 'breit'),
      zelle('Gewicht · Tempo', el('b', { class: 'sf-zwei' }, `${fmt(stats.masse)} g`, el('br'), `${fmt((stats.vmaxFahr ?? stats.vmax) * 3.6, 1)} km/h`), '', { title: [stats.invertierbar ? 'Fährt auch auf dem Rücken' : '', tuningText(sp.tuning) ? `Feinschliff: ${tuningText(sp.tuning)}` : ''].filter(Boolean).join(' · ') }),
      zelle('Forschungspunkte', el('div', { class: 'sf-fp' }, icon('fp', 20), el('b', {}, `${sp.fp}`), drin ? el('span', { class: 'fp-drin' }, `${drin} erforschbar`) : null), 'knopf sf-punkte', { onclick: () => app.zeigeTab('forschung'), title: 'Zur Forschung' }),
      turnier
        ? zelle(`Turnier · ${GRADE[turnier.grad].name}`, el('div', { class: 'sf-gegner' }, icon('pokal', 18), el('b', {}, turnier.runde ? RUNDEN_NAME[turnier.runde] : 'noch nicht gestartet')), '', { title: 'Weiter im Turnier über den Knopf „Kampf“' })
        : zelle(`Gegner · Stufe ${modus === 'arena' ? `${gegner.stufe} · frei` : sp.stufe}${istBoss(gegner.stufe) ? ' · Boss' : ''}`, el('div', { class: 'sf-gegner' }, icon(istBoss(gegner.stufe) ? "boss" : gegnerWaffe.typ, 18), el('b', {}, gegner.name)), '', { title: `${KLASSEN[gegner.klasse] ? `${KLASSEN[gegner.klasse].name}: ${KLASSEN[gegner.klasse].info}\n` : ''}Pilot Stufe ${gegner.pilot}` }),
      // Übernommene Bots dürfen mehr Energie brauchen, als man hat (Leiter: nur Gegner, Mehrspieler: alles) – im Turnier gilt die Klasse
      gs?.runde
        ? el('button', { class: 'primaer gross sf-start', disabled: ueber, title: gs.gast ? 'Bot an den Gastgeber schicken' : 'Zurück in die Lobby', onclick: () => app.arena.rundeFertig() }, icon('haken', 16), 'Fertig')
        : gs?.verdeckt
        ? el('button', { class: 'primaer gross sf-start', disabled: ueber, title: 'Bot fertig – der Nächste ist dran', onclick: () => app.arena.verdecktFertig() }, icon('schloss', 16), 'Fertig')
        : el('button', { class: 'primaer gross sf-start', disabled: ueber && (!k.beute || turnierBau.an), onclick: () => app.zeigeTab('arena') }, icon('start', 16), 'Kampf'));
    // Energieleiste: ein Segment je Bereich, so breit wie sein Verbrauch; der Rest ist frei. Über dem Budget wird es rot.
    const unbegrenzt = energieUnbegrenzt();
    const skala = unbegrenzt ? Math.max(kosten, 250) : Math.max(budget, kosten);
    const frei = budget - kosten;
    const energieLeiste = el('div', { class: `e-leiste ${ueber ? 'ueber' : !unbegrenzt && frei <= budget * 0.1 ? 'knapp' : ''}`, title: ueber ? 'Zu viel Energie verbaut – so darf der Bot nicht in die Arena' : 'Verbaute Energie – fahre über ein Segment oder eine Zeile der Stückliste' },
      el('div', { class: 'e-zahl' }, icon('energie', 20), el('b', {}, `${kosten}`), el('span', {}, unbegrenzt ? '/ ∞' : `/ ${budget}`)),
      el('div', { class: 'e-balken' },
        ...verbrauch.map((v, i) => el('button', {
          class: `e-seg ${i % 2 ? 'b' : ''} ${this.offen === v.slot ? 'offen' : ''}`, 'data-slot': v.slot, style: `flex-basis:${v.energie / skala * 100}%`, title: `${v.name}: ${v.energie} Energie`,
          onclick: () => this.oeffne(v.slot), onpointerenter: () => markiere(v.slot, true), onpointerleave: () => markiere(v.slot, false),
        }, v.energie / skala > 0.045 ? String(v.energie) : '')),
        ueber && !unbegrenzt ? el('i', { class: 'e-grenze', style: `left:${budget / skala * 100}%` }) : null),
      el('div', { class: 'e-rest' }, el('b', {}, unbegrenzt ? '∞' : `${Math.abs(frei)}`), el('small', {}, ueber ? 'zu viel' : 'frei')));
    this.dekoPanel = null;
    // Links das Lager (oder eine Werkbank: Panzerung, Deko, Hangar), rechts der Bot mit Energie und Kennwerten
    // Werte in drei Ebenen: Leiste mit den Primärwerten, darunter Abzeichen und Warnungen; „Mehr“ klappt die Sekundärwerte auf
    const eb = ebenen(app.bp, k, werte);
    const mehrKnopf = el('button', { class: `wl-mehr ${this.mehrWerte ? 'offen' : ''}`, type: 'button', title: this.mehrWerte ? 'Weitere Werte ausblenden' : 'Weitere Werte: Treffer, Schutz, Kontrolle, Bodenkampf',
      'aria-expanded': String(this.mehrWerte),
      onclick: () => { this.mehrWerte = !this.mehrWerte; speicherSchreiben('botschmiede.mehrWerte', this.mehrWerte); this.aufbauen(); this.box.querySelector('.wl-mehr')?.focus({ preventScroll: true }); } },
      icon('info', 16), el('small', {}, this.mehrWerte ? 'Weniger' : 'Mehr'));
    this.netz = wertLeiste(werte, mehrKnopf);
    const ebenenBox = (eb.eigenschaften.length || eb.warnungen.length || this.mehrWerte) ? el('div', { class: 'werte-ebenen' }, abzeichen(eb), this.mehrWerte ? sekundaerWerte(eb) : null) : null;
    this.detailBox = el('div', { class: 'ausbau-tipp eingebaut versteckt' });
    const werkbank = ['panzer', 'deko', 'hangar'].includes(this.offen) ? this.offen : null;
    const blatt = werkbank
      ? el('div', { class: 'g-rechts g-lager werkbank' },
        this.werkbankLeiste(werkbank),
        this.schublade(werkbank), werkbank === 'deko' ? this.dekoPanel : null)
      : this.lager(verbrauch);
    const mitte = el('div', { class: 'g-mitte' },
      bauZiel,
      energieLeiste,
      this.vorschauBox,
      this.netz,
      ebenenBox,
      this.detailBox,
      schriftfeld);
    this.box.classList.toggle('design', this.offen === 'deko');
    // Nach der Deko (dort fährt die Kamera nah an die Fläche) zurück auf den gewohnten Blick
    if (this.warDeko && this.offen !== 'deko') { this.blick = null; this.kamera.position.copy(this.orbit.target).add(new THREE.Vector3(0.42, 0.3, 0.48)); }
    this.warDeko = this.offen === 'deko';

    this.box.classList.remove('gruppen');
    this.box.classList.add('lagerregal');
    this.box.append(blatt, mitte);
    if (!werkbank) {
      blatt.scrollTop = this.lagerRoll || 0;
      // Über ein Teil am Bot oder die Energieleiste angesteuert: das passende Fach zeigen
      if (this.offen) { blatt.querySelector(`[data-fach="${this.offen}"]`)?.scrollIntoView({ block: 'nearest' }); }
    }
    this.zeigeBot(app.bp, stats);
    requestAnimationFrame(() => { this.groesse(); app.tutorial?.garageGezeigt(); });
  }

  // Auswahl für den geöffneten Bereich: Karten mit Icon, Name und Energie; eine Zeile Erklärung zur aktuellen Wahl
  // Das Lagerregal: das ganze Inventar auf einer Seite. Je Gruppe ein Regalbrett, darauf je Einbauplatz ein Fach mit
  // allen Teilen dafür. Verbautes ist markiert, Gesperrtes liegt blass da (man sieht, was die Forschung noch bringt).
  // Ein Klick baut ein; ein Klick auf das Verbaute baut wieder aus, wo der Platz leer bleiben darf.
  lager(verbrauch) {
    const app = this.app, sp = app.spiel, k = sp.konfig, erforscht = sp.erforscht;
    const budget = energieBudget(erforscht), jetzt = energieKosten(k);
    const leerId = (slot) => Object.entries(SLOTS[slot].optionen).find(([, o]) => /^(Keine|Keiner|Ohne)/.test(o.name))?.[0];
    let besitz = 0, gesamt = 0;
    const zustand = (slot, id) => {
      const o = SLOTS[slot].optionen[id], frei = verfuegbar(o, erforscht);
      const gewaehlt = slot === 'extras' ? k.extras.includes(id) : String(k[slot] ?? STANDARD_KONFIG[slot] ?? 'keine') === String(id);
      const delta = slot === 'extras' ? (gewaehlt ? -o.energie : o.energie) : (gewaehlt ? 0 : energieKosten({ ...k, [slot]: id }) - jetzt);
      const weicht = gewaehlt || slot === 'extras' ? [] : wasWeicht(k, slot, id, (x) => verfuegbar(x, erforscht));
      return { o, frei, gewaehlt, delta, weicht, zuTeuer: frei && !gewaehlt && delta > 0 && jetzt + delta > budget,
        knoten: knotenById.get([o.frei, o.frei2].find((f) => f && !erforscht.has(f)) || o.frei) };
    };
    const zeig = (slot, id, z, name) => {
      const an = () => { this.detailZeigen(() => ausbauInhalt(app, slot, id, { frei: z.frei, knoten: z.knoten })); this.netz?.vorschau(vorschauWerte(app, slot, id)); if (!z.gewaehlt) this.botVorschau(slot, id, name); };
      const aus = () => { this.detailZeigen(null); this.netz?.vorschau(null); this.botVorschau(null); };
      return { onpointerenter: an, onfocus: an, onpointerleave: aus, onblur: aus };
    };
    const nimm = (slot, id, z) => () => {
      // Gesperrt: direkt zum passenden Feld der Forschung (im freien Bau und in der Runde gibt es keine)
      if (!z.frei) { if (z.knoten && (sp.modus === 'story' || turnierBau.forschung)) app.forschung.zeigeKnoten(z.knoten.id); return; }
      this.zuletzt = slot;
      const leer = leerId(slot);
      if (z.gewaehlt && slot !== 'extras') { if (leer !== undefined && leer !== id) this.waehle(slot, leer); return; }
      this.waehle(slot, id);
    };
    const kosten = (z) => (z.frei
      ? el('span', { class: 'kosten' }, `${z.o.energie}`, icon('energie', 11), z.delta && !z.gewaehlt ? el('small', { class: `delta ${z.delta > 0 ? 'mehr' : 'weniger'}` }, `${z.delta > 0 ? '+' : '−'}${Math.abs(z.delta)}`) : null)
      : el('span', { class: 'kosten fp' }, icon('fp', 11), `${z.knoten?.kosten ?? '?'}`));
    const karte = (slot, id, name, symbol = slot) => {
      const z = zustand(slot, id), raus = z.gewaehlt && slot !== 'extras' && leerId(slot) !== undefined && leerId(slot) !== id;
      // Auf der Karte: die größten Änderungen als Pfeile, neue/verlorene Eigenschaften, Warnzeichen bei verschenkter Energie
      const kp = z.frei && !z.weicht.length ? kartenPfeile(app, slot, id) : {};
      return el('button', {
        class: `opt lager-teil ${z.gewaehlt ? 'gewaehlt' : ''} ${z.frei ? '' : 'gesperrt'} ${z.zuTeuer ? 'zu-teuer' : ''} ${z.frei && z.weicht.length ? 'unpassend' : ''}`, type: 'button', 'aria-pressed': String(z.gewaehlt), 'aria-disabled': z.frei ? null : 'true',
        title: z.gewaehlt ? (raus || slot === 'extras' ? `${name}\nVerbaut – noch ein Klick baut es aus` : `${name}\nVerbaut`) : z.frei ? (z.weicht.length ? `${name}\nPasst nicht zum Bot: ${z.weicht.map(tauschText).join(' ')}` : z.zuTeuer ? `${name}\nPasst nicht ins Energie-Budget` : name) : `${name}\nForschung: ${z.knoten?.name || '?'} (${z.knoten?.kosten ?? '?'} FP)`,
        onclick: nimm(slot, id, z), ...zeig(slot, id, z, name),
      }, el('span', { class: 'opt-bild' }, this.optBildEl(slot, id, symbol), z.frei ? null : el('i', { class: 'opt-schloss' }, icon('schloss', 13)), z.gewaehlt ? el('i', { class: 'verbaut-marke' }, icon('haken', 13)) : null, z.frei && z.weicht.length ? el('i', { class: 'unpassend-marke' }, icon('tausch', 13)) : null, kp.warn),
      el('b', {}, name), kosten(z), kp.pfeile);
    };
    const panzerKarte = () => {
      const summe = ZONEN_IDS.reduce((a, z) => a + (k.panzer?.[z] || 0), 0);
      return el('button', { class: 'opt lager-teil werkbank-teil', type: 'button', title: 'Panzerstufen\nJe Sektion einzeln einstellen', onclick: () => this.oeffne('panzer') },
        el('span', { class: 'opt-bild' }, this.teilBildEl(app.bp, 'material', `jetzt|panzer|${JSON.stringify(k)}|${JSON.stringify(sp.aussehen)}`, 'panzer')),
        el('b', {}, `${summe} ${summe === 1 ? 'Stufe' : 'Stufen'}`), el('span', { class: 'kosten' }, `${summe * panzerEnergie(k.material)}`, icon('energie', 11)));
    };
    const fach = (slot) => {
      const def = SLOTS[slot];
      // Die Panzerung liegt in einem Fach: erst das Material, dahinter die Werkbank für die Stufen je Sektion
      if (slot === 'panzer') return null;
      if (!def || (slot === 'heckwaffe' && !preisFrei(sp, 'heckwaffe'))) return null;
      const stufig = slot === 'waffe' || slot === 'heckwaffe', leer = leerId(slot);
      const ids = Object.keys(def.optionen).filter((id) => id !== leer);
      let teile;
      if (stufig) {
        // Je Waffenart eine Karte; darunter die Stufen als kleine Felder (sonst lägen 35 Karten im Fach)
        const arten = [...new Set(ids.map((id) => def.optionen[id].typ))];
        teile = arten.map((typ) => {
          const stufen = ids.filter((id) => def.optionen[id].typ === typ);
          const verbaut = stufen.find((id) => zustand(slot, id).gewaehlt), freie = stufen.filter((id) => zustand(slot, id).frei);
          gesamt += stufen.length; besitz += freie.length;
          const zeigId = verbaut || freie[freie.length - 1] || stufen[0];
          const name = def.optionen[stufen[0]].name.replace('Heck-', '').replace(/\s+[IVX]+$/, '');
          return el('div', { class: 'lager-stapel' }, karte(slot, zeigId, name, typ),
            el('div', { class: 'stufen-felder', role: 'group', 'aria-label': `${name}: Stufe` }, ...stufen.map((id) => {
              const z = zustand(slot, id), rom = def.optionen[id].name.match(/[IVX]+$/)?.[0] || 'I';
              return el('button', { class: `stufen-feld ${z.gewaehlt ? 'gewaehlt' : ''} ${z.frei ? '' : 'gesperrt'} ${z.zuTeuer ? 'zu-teuer' : ''} ${z.frei && z.weicht.length ? 'unpassend' : ''}`, type: 'button', 'aria-disabled': z.frei ? null : 'true',
                title: `${name} ${rom}\n${z.frei ? `${z.o.energie} Energie` : `Forschung: ${z.knoten?.kosten ?? '?'} FP`}${z.frei && z.weicht.length ? `\nPasst nicht zum Bot: ${z.weicht.map(tauschText).join(' ')}` : ''}`, onclick: nimm(slot, id, z), ...zeig(slot, id, z, `${name} ${rom}`) }, rom);
            })));
        });
      } else {
        teile = ids.map((id) => { gesamt++; if (zustand(slot, id).frei) besitz++; return karte(slot, id, def.optionen[id].name); });
      }
      const belegt = slot === 'extras' ? k.extras.length > 0 : String(k[slot] ?? STANDARD_KONFIG[slot] ?? 'keine') !== String(leer);
      if (slot === 'material') teile.push(panzerKarte());
      const titel = slot === 'extras' ? 'Rammschutz' : slot === 'material' ? 'Panzerung' : def.name;
      return el('div', { class: `fach ${this.offen === slot ? 'ziel' : ''} ${belegt ? '' : 'unbelegt'}`, 'data-fach': slot },
        el('small', { class: 'fach-name' }, icon(stufig ? 'waffe' : slot === 'material' ? 'panzer' : slot, 13), el('span', {}, titel), belegt ? null : el('i', {}, 'leer')),
        el('div', { class: 'fach-teile' }, ...teile),
        // Bauform, Übersetzung und Reifen stehen direkt im Fach – immer sichtbar, egal was man zuletzt angefasst hat
        ['waffe', 'heckwaffe', 'front', 'chassis', 'antrieb'].includes(slot) ? this.slotZusatz(slot) : null);
    };
    const energieVon = (id, g) => verbrauch.filter((v) => g.slots.includes(v.slot) || (id === 'schutz' && v.slot === 'panzer')).reduce((a, v) => a + v.energie, 0);
    const bretter = Object.entries(GRUPPEN).map(([id, g]) => {
      const energie = energieVon(id, g);
      return el('section', { class: 'regalbrett', 'data-gruppe': id },
        el('h4', {}, icon(g.symbol, 18), g.name, energie ? el('small', {}, `${energie}`, icon('energie', 11)) : null),
        el('div', { class: 'brett-faecher' }, ...g.slots.map(fach)));
    });
    // Sprungleiste: die vier Bretter immer im Blick, ein Klick fährt hin; das Brett, in dem man gerade steht, ist hervorgehoben
    const kopf = el('div', { class: 'lager-kopf' });
    const springe = (id) => {
      const brett = wurzel.querySelector(`[data-gruppe="${id}"]`);
      if (!brett) return;
      // Schmal scrollt nicht das Lager selbst, sondern die ganze Seite
      if (wurzel.scrollHeight <= wurzel.clientHeight + 1) { brett.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      wurzel.scrollTo({ top: wurzel.scrollTop + brett.getBoundingClientRect().top - wurzel.getBoundingClientRect().top - kopf.offsetHeight - 6, behavior: 'smooth' });
    };
    const deko = (k.deko || []).length, hangar = (sp.hangar || []).length;
    // Aussehen und Hangar sind eigene Werkbänke, stehen aber als gleichwertige Reiter neben den vier Brettern
    const werkbankReiter = (ziel, symbol, name, titel, zahl) => el('button', { class: 'ghost', type: 'button', 'data-werkbank': ziel, title: titel, onclick: () => this.oeffne(ziel) },
      icon(symbol, 15), el('span', {}, name), zahl ? el('small', {}, `${zahl}`) : null);
    const sprung = el('nav', { class: 'regal-sprung', 'aria-label': 'Regalbretter' }, ...Object.entries(GRUPPEN).map(([id, g]) => {
      const energie = energieVon(id, g);
      return el('button', { class: 'ghost', type: 'button', 'data-sprung': id, onclick: () => springe(id) },
        icon(g.symbol, 15), el('span', {}, g.name), energie ? el('small', {}, `${energie}`, icon('energie', 10)) : null);
    }),
    werkbankReiter('deko', 'deko', 'Aussehen', 'Deko, Farben und Aufkleber', deko),
    werkbankReiter('hangar', 'garage', 'Hangar', 'Gespeicherte Bots, Bot-Dateien und besiegte Gegner', hangar));
    kopf.append(
      el('h3', {}, 'Lager'), el('span', { class: 'lager-zahl', title: 'So viele Teile besitzt du schon – den Rest bringt die Forschung' }, el('b', {}, `${besitz}`), ` von ${gesamt} Teilen`),
      sprung);
    const wurzel = el('div', { class: 'g-rechts g-lager' }, kopf, ...bretter);
    const markiere = () => {
      const oben = wurzel.getBoundingClientRect().top + kopf.offsetHeight + (wurzel.clientHeight - kopf.offsetHeight) * 0.35;
      let aktiv = bretter[0];
      for (const b of bretter) if (b.getBoundingClientRect().top <= oben) aktiv = b;
      if (wurzel.scrollTop + wurzel.clientHeight >= wurzel.scrollHeight - 4) aktiv = bretter[bretter.length - 1];
      for (const knopf of sprung.children) knopf.classList.toggle('aktiv', knopf.dataset.sprung === aktiv.dataset.gruppe);
    };
    wurzel.addEventListener('scroll', markiere, { passive: true });
    requestAnimationFrame(markiere);
    return wurzel;
  }

  // Dieselbe Reiterleiste wie im Lager auch über den Werkbänken (Panzerung, Aussehen, Hangar): So bleibt man, wo man ist,
  // statt über einen Zurück-Knopf zu gehen. Ein Klick auf ein Regal öffnet das Lager gleich an dieser Stelle.
  werkbankLeiste(werkbank) {
    const zu = (id) => { this.offen = null; this.aufbauen(); requestAnimationFrame(() => this.box.querySelector(`[data-sprung="${id}"]`)?.click()); };
    const knopf = (an, symbol, name, fn) => el('button', { class: `ghost ${an ? 'aktiv' : ''}`, type: 'button', 'aria-current': an ? 'true' : null, onclick: fn }, icon(symbol, 15), el('span', {}, name));
    return el('nav', { class: 'regal-sprung', 'aria-label': 'Regalbretter' },
      ...Object.entries(GRUPPEN).map(([id, g]) => knopf(id === 'schutz' && werkbank === 'panzer', g.symbol, g.name, () => zu(id))),
      knopf(werkbank === 'deko', 'deko', 'Aussehen', () => this.oeffne('deko')),
      knopf(werkbank === 'hangar', 'garage', 'Hangar', () => this.oeffne('hangar')));
  }

  // Was ein Bereich außer der Auswahl noch einstellen lässt: Bauform von Waffe und Keil, Übersetzung des Antriebs
  slotZusatz(slot) {
    const k = this.app.spiel.konfig, aktuell = SLOTS[slot]?.optionen[k[slot] ?? 'keine'];
    const stufig = slot === 'waffe' || slot === 'heckwaffe';
    const teile = [];
    if (stufig && WAFFEN_FORMEN[aktuell?.typ]) teile.push(this.formWahl(slot, aktuell.typ));
    if (slot === 'chassis') teile.push(this.botFormWahl());
    if (slot === 'front' && k.front === 'keil') teile.push(this.keilFormWahl());
    if (slot === 'antrieb') {
      const u = k.uebersetzung || 0, fw = fahrwerk(u);
      const pz = (v) => `${v >= 1 ? '+' : '−'}${Math.abs(Math.round((v - 1) * 100))} %`;
      teile.push(this.radFormWahl());
      teile.push(this.felgeFormWahl());
      teile.push(el('small', { class: 'formen-titel' }, `Übersetzung · ${UEBERSETZUNG_NAMEN[u]}`));
      teile.push(el('div', { class: 'rasten', title: `Übersetzung: ${UEBERSETZUNG_NAMEN[u]}\nTempo ${pz(fw.tempo)} · Drehen ${pz(fw.wende)} · Schub ${pz(fw.kraft)}` },
        icon('wendigkeit', 16, 'Wendigkeit'),
        ...[-2, -1, 0, 1, 2].map((i) => el('button', { class: `raste ${i === u ? 'gewaehlt' : ''}`, title: UEBERSETZUNG_NAMEN[i], onclick: () => { k.uebersetzung = i; this.app.botNeu(); this.aufbauen(); } })),
        icon('tempo', 16, 'Tempo')));
    }
    return teile.length ? el('div', { class: 'slot-zusatz' }, ...teile) : null;
  }

  schublade(slot) {
    const sp = this.app.spiel, k = sp.konfig, erforscht = sp.erforscht;
    const kopf = (symbol, titel, info) => el('div', { class: 'schub-kopf' }, icon(symbol, 18), el('b', {}, titel), el('span', {}, info || ''),
      el('button', { class: 'ghost zu', title: 'Schließen', onclick: () => this.oeffne(slot) }, icon('zu', 14)));
    if (slot === 'panzer') return this.panzerSchublade(kopf);
    if (slot === 'deko') return this.dekoSchublade(kopf);
    if (slot === 'hangar') return this.hangarSchublade(kopf);
    const def = SLOTS[slot];
    const stufig = slot === 'waffe' || slot === 'heckwaffe';
    const gesperrt = slot === 'heckwaffe' && OHNE_HECKWAFFE.includes(SLOTS.waffe.optionen[k.waffe]?.typ);
    const optionen = Object.entries(def.optionen).filter(([, o]) => !stufig || o.stufe <= 1 || verfuegbar(o, erforscht)
      || verfuegbar(def.optionen[`${o.typ}${o.stufe - 1}`], erforscht));
    const aktuell = def.optionen[k[slot] ?? 'keine'];
    let info = slot === 'extras' ? def.info : aktuell?.info;
    if (stufig && this.profilText(k[slot], slot)) {
      info = this.profilText(k[slot], slot);
      // Synergie der Hauptwaffe: was sie stärker macht und wie viel es gerade bringt
      if (slot === 'waffe' && Object.keys(balance.waffen[aktuell.typ]?.syn || {}).length) {
        const syn = this.app.bp.zonen.profil.waffe.synergie ?? 1;
        info += ` · wächst mit ${Object.keys(balance.waffen[aktuell.typ].syn).map((n) => SYN_NAMEN[n]).join(', ')} (jetzt ×${fmt(syn, 2)})`;
      }
    }
    if (slot === 'material') info = materialText(k.material);
    if (gesperrt) info = 'Mit Flipper oder Axt vorne ist hinten kein Platz.';
    const budget = energieBudget(erforscht), jetzt = energieKosten(k);
    // Waffen: erst die Art wählen (Reiter), das Regal zeigt dann deren Stufen – statt 36 Karten auf einmal
    const arten = stufig ? [...new Set(optionen.map(([, o]) => o.typ))] : [];
    if (!stufig || !arten.includes(this.regalTyp)) this.regalTyp = null;
    const art = stufig ? (this.regalTyp || aktuell?.typ || arten[0]) : null;
    const artName = (t) => (t === 'keine' ? 'Keine' : optionen.find(([, o]) => o.typ === t)[1].name.replace('Heck-', '').replace(/\s+[IVX]+$/, ''));
    const reiter = stufig ? el('div', { class: 'regal-arten', role: 'tablist' }, ...arten.map((t) => el('button', {
      class: `chip-knopf ${t === art ? 'gewaehlt' : ''} ${t === aktuell?.typ ? 'verbaut' : ''}`, role: 'tab', 'aria-selected': String(t === art), title: t === aktuell?.typ ? `${artName(t)} – verbaut` : artName(t),
      onclick: () => { this.regalTyp = t; this.aufbauen(); },
    }, icon(t === 'keine' ? 'keine' : t, 16), artName(t)))) : null;
    const karten = optionen.filter(([, o]) => !stufig || o.typ === art).map(([id, o]) => {
      const frei = verfuegbar(o, erforscht);
      const gewaehlt = slot === 'extras' ? k.extras.includes(id) : String(k[slot]) === String(id);
      // Was würde sich am Energieverbrauch ändern, wenn man diese Karte nimmt?
      const delta = slot === 'extras' ? (gewaehlt ? -o.energie : o.energie) : (gewaehlt ? 0 : energieKosten({ ...k, [slot]: id }) - jetzt);
      const zuTeuer = frei && !gewaehlt && delta > 0 && jetzt + delta > budget;
      const knoten = knotenById.get([o.frei, o.frei2].find((f) => f && !erforscht.has(f)) || o.frei);
      const symbol = stufig ? o.typ : slot;
      return el('button', {
        // Gesperrte Karten bleiben ansprechbar (kein disabled), damit die Hover-Karte auch dort erklärt, was die Stufe bringt
        class: `opt ${gewaehlt ? 'gewaehlt' : ''} ${frei ? '' : 'gesperrt'} ${zuTeuer ? 'zu-teuer' : ''}`, 'aria-disabled': frei ? null : 'true',
        onclick: () => { if (frei) this.waehle(slot, id); },
        // Beim Überfahren: Hover-Karte mit den Einzelheiten – und im Netzdiagramm rechts der Umriss des Bots mit diesem Modul
        // dazu baut sich das Teil sofort als Vorschau an den großen Bot
        // Die Einzelheiten stehen dabei rechts im Blatt statt in einer Karte über dem Bot – der soll frei bleiben
        onpointerenter: () => { this.detailZeigen(() => ausbauInhalt(this.app, slot, id, { frei, knoten })); this.netz?.vorschau(vorschauWerte(this.app, slot, id)); if (!gewaehlt) this.botVorschau(slot, id, o.name.replace('Heck-', '')); },
        onfocus: () => { this.detailZeigen(() => ausbauInhalt(this.app, slot, id, { frei, knoten })); this.netz?.vorschau(vorschauWerte(this.app, slot, id)); if (!gewaehlt) this.botVorschau(slot, id, o.name.replace('Heck-', '')); },
        onpointerleave: () => { this.detailZeigen(null); this.netz?.vorschau(null); this.botVorschau(null); }, onblur: () => { this.detailZeigen(null); this.netz?.vorschau(null); this.botVorschau(null); },
      }, el('span', { class: 'opt-bild' }, this.optBildEl(slot, id, frei ? symbol : 'schloss'), frei ? null : el('i', { class: 'opt-schloss' }, icon('schloss', 14))),
      el('b', {}, stufig && id !== 'keine' ? (o.name.match(/[IVX]+$/)?.[0] ? `Stufe ${o.name.match(/[IVX]+$/)[0]}` : o.name) : o.name.replace('Heck-', '')),
      // An jeder Waffe steht, wie oft und wie hart sie kritisch trifft
      stufig && id !== 'keine' ? el('small', { class: 'opt-krit', title: 'Krit-Chance und Krit-Schaden' }, icon('krit', 11), `${Math.round(waffenProfil(id, slot).krit * 100)} % · ×${fmt(waffenProfil(id, slot).kritSchaden, 1)}`) : null,
      frei ? el('span', { class: 'kosten', title: zuTeuer ? `Passt nicht: ${jetzt + delta - budget} Energie über dem Budget` : '' }, `${o.energie}`, icon('energie', 11),
        delta && !gewaehlt ? el('small', { class: `delta ${delta > 0 ? 'mehr' : 'weniger'}` }, `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`) : null)
        : el('span', { class: 'kosten fp' }, `${knoten?.kosten ?? '?'} FP`));
    });
    // Das Regal: eine Reihe großer Bildkarten zum Durchblättern. Bauform und Übersetzung stehen im Fach des Lagers (slotZusatz).
    return el('div', { class: `schublade regal ${gesperrt ? 'aus' : ''}` }, kopf(slot === 'heckwaffe' ? 'waffe' : slot, def.name, info),
      reiter,
      el('div', { class: 'opts' }, ...karten));
  }

  // Bild für eine Regalkarte: die Teile dieses Bereichs, wie sie mit dieser Wahl aussähen
  optBildEl(slot, id, sonst) {
    const k = this.app.spiel.konfig;
    if (id === 'keine' || !TEIL_FILTER[slot] && slot !== 'chassis') return icon(sonst === 'schloss' ? slot : sonst, 30);
    const v = vorschauBot(this.app, slot, id) || { bp: this.app.bp };
    return this.teilBildEl(v.bp, slot, `wahl|${slot}|${id}|${JSON.stringify({ ...k, [slot]: id })}|${JSON.stringify(this.app.spiel.aussehen)}`, sonst === 'schloss' ? slot : sonst);
  }

  // Bauform der Waffe: vier Formen, gleiche Wirkung – jede mit kleinem Bild
  formWahl(slot, typ) {
    const k = this.app.spiel.konfig, jetzt = waffenForm(k, slot);
    const muster = slot === 'heckwaffe' ? /^(rotor|flipper|backe|axt)-h$/ : /^(rotor|flipper|backe|axt)$/;
    const teil = this.app.bp.parts.find((p) => muster.test(p.id));
    return el('div', { class: 'formen' },
      el('small', { class: 'formen-titel', title: 'Jede Form trifft anders – Reichweite, Gewicht und Energie bleiben gleich' }, 'Bauform'),
      this.stilWahl(),
      ...WAFFEN_FORMEN[typ].map((name, i) => {
        const fw = formWirkung(typ, i);
        return el('button', {
          class: `form-wahl ${i === jetzt ? 'gewaehlt' : ''}`, title: `${name}: ${fw.eigen || 'Die Grundform – ausgeglichen.'}`,
          onclick: () => { k.form = { ...k.form, [slot]: i }; this.app.botNeu(); this.aufbauen(); },
        }, teil ? el('img', { src: this.formBild(teil, i), alt: '' }) : null, el('span', {}, name), formBalken(fw));
      }));
  }

  // Botform: der ganze Körper – nur Formen, neben denen die Waffe Platz hat. Jede zeigt den eigenen Bot und ihren Tausch an Werten
  botFormWahl() {
    const app = this.app, k = app.spiel.konfig, jetzt = botForm(k), passt = passendeForm(k), formen = formenFuer(k);
    const rest = Object.keys(BOT_FORMEN).length - formen.length;
    return el('div', { class: 'formen bot-formen' },
      el('small', { class: 'formen-titel', title: 'Der Körper des Bots. Gewicht und Energie bleiben gleich.' }, 'Botform'),
      this.stilWahl(),
      ...formen.map((id) => {
        const F = BOT_FORMEN[id], platz = el('span', { class: 'bot-form-bild' });
        this.botFormBild(id).then((src) => platz.replaceChildren(el('img', { src, alt: '' })));
        return el('button', {
          class: `form-wahl bot-form ${id === jetzt ? 'gewaehlt' : ''}`, type: 'button', 'aria-pressed': String(id === jetzt), title: F.satz,
          onclick: () => { k.form = { ...k.form, rumpf: id }; app.botNeu(); app.speichern(); this.aufbauen(); },
        }, platz, el('b', {}, F.name, id === passt ? el('i', { class: 'form-passt', title: 'Die Form, die zu deiner Waffe gehört' }, 'passt') : null),
        el('span', { class: 'form-werte' }, ...formEigenschaften(id).map((w) => el('em', { class: w.gut ? 'gut' : 'schlecht' }, w.text))));
      }),
      rest ? el('small', { class: 'bot-formen-rest' }, `${rest === 1 ? 'Eine weitere Form passt' : `${rest} weitere Formen passen`} nicht zu dieser Waffe.`) : null);
  }

  // Bild des eigenen Bots in einer anderen Form. Nacheinander gezeichnet, damit die Garage dabei nicht hakt.
  botFormBild(id) {
    const sp = this.app.spiel, k = { ...sp.konfig, form: { ...sp.konfig.form, rumpf: id } };
    const schluessel = JSON.stringify([k, sp.aussehen]);
    this.botFormBilder ||= new Map();
    if (!this.botFormBilder.has(schluessel)) {
      if (this.botFormBilder.size > 40) this.botFormBilder.clear();
      const bild = (this.formSchlange || Promise.resolve()).then(() => new Promise((r) => setTimeout(r, 0))).then(() => echtBild(generiereBot(k, sp.aussehen), this.app.kat, { drehung: 0.55, neigung: 0.72, groesse: 1.32, breite: 240, hoehe: 170 }).src);
      this.formSchlange = bild.catch(() => null);
      this.botFormBilder.set(schluessel, bild);
    }
    return this.botFormBilder.get(schluessel);
  }

  // Bauform des Keils: fünf Formen vom flachen Auffahrkeil bis zum Schild – jede mit kleinem Nebeneffekt
  keilFormWahl() {
    const k = this.app.spiel.konfig, jetzt = keilForm(k);
    const teil = this.app.bp.parts.find((p) => /^keil(-r)?$/.test(p.id));
    if (!teil) return el('p', { class: 'hinweis' }, 'Neben dieser Waffe ist vorne kein Platz für einen Keil.');
    const roh = { ...teil, tattoos: null };
    return el('div', { class: 'formen' },
      el('small', { class: 'formen-titel', title: 'Jede Form hat einen kleinen Nebeneffekt – Gewicht und Energie bleiben gleich' }, 'Bauform'),
      this.stilWahl(),
      ...KEIL_FORMEN.map((name, i) => el('button', {
        class: `form-wahl ${i === jetzt ? 'gewaehlt' : ''}`, title: `${name}: ${KEIL_WIRKUNG[i]?.eigen || ''}`,
        onclick: () => { k.form = { ...k.form, front: i }; this.app.botNeu(); this.app.speichern(); this.aufbauen(); },
      }, el('img', { src: this.formBild(roh, i), alt: '' }), el('span', {}, name))));
  }

  // Bauform der Reifen: sechs Formen mit kleinem Nebeneffekt – jede mit kleinem Bild des Rads
  radFormWahl() {
    const k = this.app.spiel.konfig, jetzt = radForm(k);
    const teil = this.app.bp.parts.find((p) => p.art === 'antrieb');
    return el('div', { class: 'formen reifen-formen' },
      el('small', { class: 'formen-titel', title: 'Jeder Reifen hat einen kleinen Nebeneffekt – Energie und Größe bleiben gleich' }, 'Reifen'),
      ...RAD_FORMEN.map((name, i) => el('button', {
        class: `form-wahl ${i === jetzt ? 'gewaehlt' : ''}`, type: 'button', 'aria-pressed': String(i === jetzt), title: `${name}: ${RAD_WIRKUNG[i]?.eigen || ''}`,
        onclick: () => { k.form = { ...k.form, rad: i }; this.app.botNeu(); this.app.speichern(); this.aufbauen(); },
      }, teil ? el('img', { src: this.formBild(teil, i), alt: '' }) : null, el('span', {}, name))));
  }

  // Bauform der Felgen: unabhängig vom Reifen, auf beiden Flanken – nur die Optik
  felgeFormWahl() {
    const k = this.app.spiel.konfig, jetzt = felgeForm(k);
    const teil = this.app.bp.parts.find((p) => p.art === 'antrieb');
    return el('div', { class: 'formen reifen-formen' },
      el('small', { class: 'formen-titel', title: 'Nur das Aussehen – die Farbe kommt aus „Felgen“ unter Deko → Farben' }, 'Felge'),
      ...FELGEN_FORMEN.map((name, i) => el('button', {
        class: `form-wahl ${i === jetzt ? 'gewaehlt' : ''}`, type: 'button', 'aria-pressed': String(i === jetzt), title: `${name} – nur die Optik`,
        onclick: () => { k.form = { ...k.form, felge: i }; this.app.botNeu(); this.app.speichern(); this.aufbauen(); },
      }, teil ? el('img', { src: this.formBild({ ...teil, felgeDesign: i }, radForm(k)), alt: '' }) : null, el('span', {}, name))));
  }

  // Farben je Bauteil: nur Gruppen, die der Bot gerade hat; je Gruppe Farbfeld, freie Farbe und „Standard“
  teilFarben() {
    const app = this.app, sp = app.spiel, parts = app.bp?.parts || [];
    const setze = (gruppe, farbe, aufbauen = true) => {
      const teile = { ...(sp.aussehen.teile || {}) };
      if (farbe) teile[gruppe] = farbe; else delete teile[gruppe];
      sp.aussehen.teile = teile;     // neues Objekt: gespeicherte Hangar-Stände behalten ihre Farben
      app.botNeu();
      if (aufbauen) { app.speichern(); this.aufbauen(); } else this.zeigeBot(app.bp, app.kennzahlen.stats);
    };
    const zeilen = Object.entries(TEIL_LACK).filter(([, g]) => parts.some((p) => g.test.test(p.id))).map(([gruppe, g]) => {
      const jetzt = teilLackFarbe(sp.aussehen, gruppe).toLowerCase(), eigen = !!sp.aussehen.teile?.[gruppe];
      return el('div', { class: `teil-farbe ${eigen ? 'eigen' : ''}` },
        el('span', { class: 'teil-farbe-name' }, g.name),
        el('div', { class: 'teil-farbe-felder' },
          farbKnopf(jetzt, { titel: `Farbe: ${g.name}`, verlauf: !['reifen', 'felgen', 'zaehne', 'nabe'].includes(gruppe) && verlaufFrei(sp), oberflaeche: gruppe === 'reifen' ? null : oberflaechen(sp), vorschau: (f) => setze(gruppe, f, false), fertig: (f) => setze(gruppe, f) }),
          el('button', { class: 'ghost klein teil-farbe-zurueck', disabled: !eigen, title: 'Zurück zur Standardfarbe', onclick: () => setze(gruppe, null) }, '↺')));
    });
    const alle = Object.keys(sp.aussehen.teile || {}).length;
    return el('div', { class: 'teil-farben' }, ...zeilen,
      alle ? el('button', { class: 'ghost klein teil-farben-reset', onclick: () => { sp.aussehen.teile = {}; app.botNeu(); app.speichern(); this.aufbauen(); } }, 'Alle auf Standard') : null);
  }

  // Grundstil: eckig oder organisch – gilt für den ganzen Bot und jede Bauform, nur das Aussehen ändert sich
  stilWahl(klasse = 'stil-wahl') {
    const k = this.app.spiel.konfig, jetzt = k.stil === 'organisch' ? 'organisch' : 'eckig';
    return el('div', { class: klasse, role: 'group', title: 'Stil der Formen – nur das Aussehen' },
      ...Object.entries(STILE).map(([id, name]) => el('button', {
        class: `stil ${id === jetzt ? 'gewaehlt' : ''}`, 'aria-pressed': String(id === jetzt), 'aria-label': name, title: `${name}: ${id === 'organisch' ? 'alles rund und weich' : 'Kanten, Bleche und Nieten'}`,
        onclick: () => { k.stil = id; this.app.botNeu(); this.aufbauen(); },
      }, icon(id === 'organisch' ? 'stil-rund' : 'stil-eckig', 14), el('span', {}, name))));
  }

  // Hangar: eigene Bots speichern und laden, besiegte Gegner übernehmen
  hangarSchublade(kopf) {
    const app = this.app, sp = app.spiel;
    // Turnierforschung: Jeder baut nur aus dem, was er im Turnier erforscht hat – fertige Bots aus dem Hangar wären geschummelt
    if (turnierBau.forschung) return el('div', { class: 'schublade' }, kopf('garage', 'Hangar', 'Im Turnier mit Forschung geschlossen'),
      el('p', { class: 'hinweis' }, 'Im Turnier mit Forschung baut jeder nur aus seinen erforschten Teilen. Der Hangar bleibt bis zum Turnierende zu.'));
    sp.hangar ||= [];
    const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const stand = () => ({ name: sp.aussehen.name, konfig: JSON.parse(JSON.stringify(sp.konfig)), aussehen: { ...sp.aussehen } });
    // Ein Name steht nur einmal im Hangar: Gibt es ihn schon mit anderem Stand, wird nach Rückfrage überschrieben.
    // Ergebnis: 'neu', 'gleich' (nichts zu tun), 'ueberschrieben' oder 'nein' (abgelehnt)
    const sichern = (frage) => {
      const s = stand();
      const i = sp.hangar.findIndex((h) => (h.name || 'Bot') === (s.name || 'Bot'));
      if (i >= 0) {
        if (gleich(sp.hangar[i].konfig, s.konfig) && gleich(sp.hangar[i].aussehen, s.aussehen)) return 'gleich';
        if (!confirm(frage || `„${s.name || 'Bot'}“ steht schon im Hangar. Mit dem aktuellen Stand überschreiben?`)) return 'nein';
        sp.hangar.splice(i, 1);
      }
      sp.hangar.unshift(s);
      sp.hangar = sp.hangar.slice(0, 24);
      return i >= 0 ? 'ueberschrieben' : 'neu';
    };
    // eintrag: der Hangar-Eintrag, aus dem geladen wird (null bei übernommenen Gegnern)
    const lade = (konfig, aussehen, beute = null, eintrag = null) => {
      const jetzt = sp.aussehen.name || 'Bot';
      if (eintrag && (eintrag.name || 'Bot') === jetzt) {
        // Gleicher Name: Laden heißt, zum gespeicherten Stand zurück – ungespeicherte Änderungen gehen dabei verloren
        const s = stand();
        if (!(gleich(eintrag.konfig, s.konfig) && gleich(eintrag.aussehen, s.aussehen))
          && !confirm(`Deine Änderungen an „${jetzt}“ verwerfen und den gespeicherten Stand laden?`)) return;
      } else {
        // Der aktuelle Bot geht nicht verloren – steht er schon anders im Hangar, wird vorher gefragt
        sichern(`Deinen aktuellen „${jetzt}“ im Hangar mit dem jetzigen Stand überschreiben, bevor der neue Bot geladen wird?\n\nAbbrechen: Der Hangar bleibt, wie er ist.`);
      }
      sp.konfig = { ...JSON.parse(JSON.stringify(STANDARD_KONFIG)), ...JSON.parse(JSON.stringify(konfig)) };
      delete sp.konfig.beute;
      nurErlaubteDeko(sp.konfig); // Bots aus Dateien oder alten Ständen: nur Grundformen und Tattoos
      bereinige(sp.konfig);   // Gegner aus alten Ständen: erst in Ordnung bringen, dann zählt der Beute-Abgleich
      if (beute) { sp.beuteSig = JSON.stringify(sp.konfig); sp.konfig.beute = beute; }
      sp.aussehen = { ...sp.aussehen, teile: {}, ...aussehen };
      this.dekoWaehlen(null);
      app.botNeu();
      // Den Eintrag in der Form ablegen, die der Bot nach dem Laden hat – sonst gilt er beim nächsten Speichern als geändert
      if (eintrag && sp.hangar.includes(eintrag)) Object.assign(eintrag, stand());
      app.speichern();
      this.botNeu?.();
      this.zeigen();
    };
    // 3D-Vorschau: Zeigt man auf eine Karte (Maus oder Controller-Fokus), steht dieser Bot am großen Drehteller
    const vorschauCache = new Map();
    const vorschau = (konfig, aussehen, name) => {
      const an = () => {
        const sig = JSON.stringify([konfig, aussehen]);
        let v = vorschauCache.get(sig);
        if (!v) {
          const n = { ...JSON.parse(JSON.stringify(STANDARD_KONFIG)), ...JSON.parse(JSON.stringify(konfig)) };
          delete n.beute;
          nurErlaubteDeko(n); bereinige(n);
          const bp = generiereBot(n, { ...sp.aussehen, teile: {}, ...aussehen });
          v = { bp, stats: kennzahlen(bp, n).stats };
          vorschauCache.set(sig, v);
        }
        this.botVorschau(v, null, name);
      };
      const aus = () => this.botVorschau(null);
      return { onpointerenter: an, onfocusin: an, onpointerleave: aus, onfocusout: aus };
    };
    const karte = (symbol, name, unter, aktionen, bot) => el('div', { class: 'hangar-karte', ...(bot ? vorschau(bot.konfig, bot.aussehen, name) : {}) }, el('span', { class: 'g-icon' }, icon(symbol, 20)),
      el('span', { class: 'g-text' }, el('b', {}, name), el('small', {}, unter)), ...aktionen);
    const waffe = (k) => SLOTS.waffe.optionen[k.waffe] || SLOTS.waffe.optionen.keine;
    const eigene = sp.hangar.map((h, i) => karte(waffe(h.konfig).typ, h.name || 'Bot', `${waffe(h.konfig).name} · ${energieKosten(h.konfig)} Energie`, [
      el('button', { class: 'klein', onclick: () => lade(h.konfig, h.aussehen, h.konfig.beute, h) }, 'Laden'),
      el('button', { class: 'ghost klein', title: 'Als Datei speichern – zum Sichern, Weitergeben und Tauschen', 'aria-label': 'Als Datei speichern',
        onclick: () => botHerunterladen(h) }, icon('speichern', 12)),
      el('button', { class: 'ghost klein', title: 'Aus dem Hangar löschen', onclick: () => {
        // Löschen ist endgültig – deshalb vorher fragen
        if (!confirm(`„${h.name || 'Bot'}“ aus dem Hangar löschen?\n\nDas lässt sich nicht rückgängig machen.`)) return;
        sp.hangar.splice(i, 1); app.speichern(); this.aufbauen();
      } }, icon('zu', 12)),
    ], h));
    // Besiegt ist jede Stufe unter der eigenen; die jüngsten zuerst
    const besiegt = [];
    for (let n = sp.stufe - 1; n >= Math.max(1, sp.stufe - 12); n--) {
      const g = gegnerFuerStufe(n);
      besiegt.push(karte(waffe(g.konfig).typ, g.name, `Stufe ${n} · ${waffe(g.konfig).name}`, [
        el('button', { class: 'klein', title: 'Diesen Bot fahren – so wie er ist, auch wenn er mehr Energie braucht als du hast. Sobald du ihn umbaust, gelten deine eigene Energie und Forschung.', onclick: () => lade(g.konfig, { name: g.name, farbe: g.farbe, akzent: g.akzent }, n) }, 'Übernehmen'),
      ], { konfig: g.konfig, aussehen: { name: g.name, farbe: g.farbe, akzent: g.akzent } }));
    }
    // Legenden: fertige Bots, immer so weit ausgebaut, wie das eigene Energie-Budget reicht
    const legenden = LEGENDEN.map((def) => {
      const l = legendeFuer(def, energieBudget(sp.erforscht));
      return el('button', { class: 'hangar-karte h-legende', title: `${def.info}\n${waffe(l.konfig).name} · ${l.energie} Energie\nDer Ausbau richtet sich nach deinem Energie-Budget – mit mehr Energie wird die Legende stärker.\nWartet auf Stufe ${bossStufe(def)} der Leiter als Boss.`, onclick: () => lade(l.konfig, l.aussehen, 'Legende'), ...vorschau(l.konfig, l.aussehen, def.name) },
        icon(waffe(l.konfig).typ, 18), el('span', { class: 'g-text' }, el('b', {}, def.name), el('small', {}, waffe(l.konfig).name)));
    });
    return el('div', { class: 'schublade' }, kopf('garage', 'Hangar', 'Bots speichern, laden, als Datei weitergeben und besiegte Gegner übernehmen'),
      el('div', { class: 'hangar' },
        el('div', { class: 'hangar-spalte' }, el('h5', {}, 'Deine Bots'),
          el('button', { class: 'primaer klein', onclick: () => { if (sichern() === 'gleich') this.app.arena?.hinweis?.('Schon gespeichert'); app.speichern(); this.aufbauen(); } }, `„${sp.aussehen.name}“ speichern`),
          el('button', { class: 'ghost klein', title: `Eine Bot-Datei (${BOT_ENDUNG}) in den Hangar laden`, onclick: () => this.botDateiLaden() }, icon('laden', 14), 'Bot-Datei laden …'),
          ...(eigene.length ? eigene : [el('p', { class: 'hinweis' }, 'Noch nichts gespeichert.')])),
        el('div', { class: 'hangar-spalte' }, el('h5', {}, 'Besiegte Gegner'),
          ...(besiegt.length ? besiegt : [el('p', { class: 'hinweis' }, 'Besiege einen Gegner, dann kannst du seinen Bot hier übernehmen.')]))),
      el('div', { class: 'hangar-legenden' }, el('h5', {}, 'Legenden'), el('div', { class: 'legenden-reihe' }, ...legenden)));
  }

  // Deko-Werkstatt: oben Reiter je Anbringungsort, darunter der Katalog als Karten, dann was dort schon sitzt und der Editor
  dekoSchublade(kopf) {
    const app = this.app, sp = app.spiel, k = sp.konfig;
    k.deko ||= [];
    const ortVon = (d) => dekoOrt(d);
    let i = this.dekoGewaehlt ?? -1;
    if (!k.deko[i]) i = -1;
    const ort = DEKO_ORTE[this.dekoOrt] ? this.dekoOrt : (i >= 0 && DEKO_ORTE[ortVon(k.deko[i])] ? ortVon(k.deko[i]) : 'oben');
    if (i >= 0 && ortVon(k.deko[i]) !== ort) i = -1;
    if (i < 0) i = k.deko.findLastIndex((d) => ortVon(d) === ort);
    this.dekoGewaehlt = i >= 0 ? i : null;
    const d = k.deko[i];
    // Mehrfachauswahl: weitere markierte Teile am selben Ort. Der Editor zeigt das erste; was dort geändert wird, gilt für alle
    const mehr = i >= 0 ? [...(this.dekoMehr || [])].filter((j) => j !== i && k.deko[j] && ortVon(k.deko[j]) === ort) : [];
    this.dekoMehr = new Set(mehr);
    const andere = mehr.map((j) => k.deko[j]);
    let stand = d ? structuredClone(d) : null;
    const abgleichen = () => { if (!d || !andere.length) return; dekoUebertragen(stand, d, andere); stand = structuredClone(d); };
    const neu = () => { abgleichen(); app.botNeu(); this.zeigeBot(app.bp, app.kennzahlen.stats); };
    const neuUndAufbauen = () => { abgleichen(); app.botNeu(); app.speichern(); this.aufbauen(); };
    const hinzu = (eintrag) => { k.deko.push(eintrag); this.dekoWaehlen(k.deko.length - 1); neuUndAufbauen(); };
    const auswahl = d ? [i, ...mehr] : [];
    const duplizieren = () => {
      // Grundformen bekommen neue Kennungen; Tattoos, die auf einer mitkopierten Form kleben, wandern auf die Kopie
      const neueId = new Map();
      const kopien = auswahl.map((j) => {
        const c = structuredClone(k.deko[j]);
        if (ZIER[c.typ]?.grundform) { const id = neueFormId(); if (c.uid) neueId.set(c.uid, id); c.uid = id; }
        return c;
      });
      for (const c of kopien) if (c.typ === 'tattoo' && c.teil === 'form' && neueId.has(c.form)) c.form = neueId.get(c.form);
      const start = k.deko.length;
      k.deko.push(...kopien);
      this.dekoGewaehlt = start;
      this.dekoMehr = new Set(kopien.slice(1).map((_, n) => start + 1 + n));
      app.botNeu(); app.speichern(); this.aufbauen();
    };
    const entfernen = () => {
      for (const j of [...auswahl].sort((a, b) => b - a)) k.deko.splice(j, 1);
      this.dekoWaehlen(null);
      app.botNeu(); app.speichern(); this.aufbauen();
    };
    const nummer = sp.aussehen.nummer ?? 7, botName = sp.aussehen.name || 'Bot';
    const grund = (typ) => {
      const z = ZIER[typ], e = { typ, farbe: z.farbe, groesse: 1 };
      if (z.grundform) {
        const [b, h, t] = GRUNDFORMEN[typ].mass;
        const anbau = ANBAU_ORTE.includes(ort) ? { anzahl: 1, u: ort === 'waffe' ? 20 : 0, ...(ort === 'waffe' ? { waffe: 'haupt' } : {}) } : {};
        return { typ, uid: neueFormId(), ort, farbe: sp.aussehen.akzent || z.farbe, finish: ort === 'waffe' ? 'metall' : 'glanz', b, h, t, u: 0, v: 0, n: 0, rx: 0, ry: 0, rz: 0, ...(ort === 'seite' ? { seite: 'beide' } : {}), ...anbau };
      }
      if (z.ort === 'oben') Object.assign(e, { x: 0, z: 0, dreh: 0 });
      if (z.ort === 'vorne' || z.ort === 'hinten') Object.assign(e, { x: 0, y: 0 });
      if (z.ort === 'seite') Object.assign(e, { z: 0, y: 0, seite: 'beide' });
      if (z.text) e.text = typ === 'schriftzug' ? botName.toUpperCase().slice(0, 14) : `BRW ${nummer}`;
      return e;
    };

    // Reiter: ein Ort je Knopf, mit Zahl der Teile dort
    const reiter = el('div', { class: 'deko-orte', role: 'tablist' }, ...Object.entries(DEKO_ORTE).map(([id, o]) => {
      const n = k.deko.filter((x) => ortVon(x) === id).length;
      return el('button', { class: `deko-ort ${id === ort ? 'gewaehlt' : ''}`, role: 'tab', 'aria-selected': String(id === ort), title: o.info,
        onclick: () => { this.dekoOrt = id; this.dekoWaehlen(null); this.blickAuf(id); this.aufbauen(); } },
      icon(o.symbol, 16), el('span', {}, o.name), n ? el('i', { class: 'deko-zahl' }, String(n)) : null);
    }));

    // Katalog: Karten mit Farbmuster, Name und einer Zeile Charakter; Tattoos starten aus Vorlagen
    const karte = (titel, info, farbe, onclick, extraKlasse = '', stil = '', form = null) => el('button', {
      class: `deko-karte ${extraKlasse}`, title: `${titel} hinzufügen`, onclick,
    }, form ? formBild(form) : el('i', { class: 'deko-muster', style: `--muster:${farbe}` }), el('b', { style: stil }, titel), el('small', {}, info));
    let katalog;
    if (ort === 'farben') {
      return el('div', { class: 'schublade deko-werkstatt' },
        kopf('deko', 'Deko', `${k.deko.length} ${k.deko.length === 1 ? 'Teil' : 'Teile'} · rein optisch, kostet keine Energie`),
        reiter,
        el('p', { class: 'deko-ort-info' }, DEKO_ORTE[ort].info),
        this.teilFarben());
    }
    if (ort === 'tattoo') {
      // Nur zwei Wege: eigener Text oder eigenes Bild (PNG) als selbstgemachter Sticker
      const neuesTattoo = (werte) => ({ typ: 'tattoo', text: '', schrift: 'block', motiv: 'keins', teil: 'seiten', farbe: '#f5f5f0', groesse: 1, u: -0.5, v: 0, dreh: 0, kontur: true, ...werte });
      katalog = [
        karte('Text', 'Schreib, was du willst', '#f5f5f0', () => { hinzu(neuesTattoo({ text: 'DEIN TEXT', schrift: 'marker' })); this.blickAuf('seite'); },
          'tattoo-vorlage', `font-family:${TATTOO_SCHRIFTEN.marker.css}`),
        karte('Bild', 'Eigenes PNG hochladen – wird quadratisch (1:1)', '#4cc9f0', () => this.stickerWaehlen((bild) => {
          hinzu(neuesTattoo({ ...bild, anteil: 0.5, u: 0 })); this.blickAuf('seite');
        }), 'tattoo-vorlage'),
      ];
    } else {
      // Überall sonst nur Grundformen zum exakten Nachbauen – an Waffe und Rädern drehen sie mit
      const formen = GRUNDFORM_ORTE.includes(ort) || ANBAU_ORTE.includes(ort);
      katalog = formen ? Object.entries(ZIER).filter(([, z]) => z.grundform)
        .map(([typ, z]) => karte(z.name, z.info, z.farbe, () => hinzu(grund(typ)), 'grundform-karte', '', typ)) : [];
    }

    // Was an diesem Ort schon sitzt
    const hier = k.deko.map((x, j) => [x, j]).filter(([x]) => ortVon(x) === ort);
    const name = (x) => (x.typ === 'tattoo' ? (x.bild ? 'Sticker' : x.text ? `„${x.text}“` : TATTOO_MOTIVE[x.motiv] || 'Tattoo') : ZIER[x.typ]?.name || x.typ);
    // Shift-Klick (oder der Schalter „Mehrere“, für Controller und Touch) nimmt Teile zur Auswahl dazu
    const liste = hier.length ? el('div', { class: 'deko-liste' }, el('span', { class: 'deko-label' }, 'Angebracht'),
      ...hier.map(([x, j]) => el('button', { class: `chip-knopf ${j === i || this.dekoMehr.has(j) ? 'gewaehlt' : ''} ${j === i && mehr.length ? 'deko-erstes' : ''}`,
        title: 'Shift-Klick: mehrere wählen',
        onclick: (e) => {
          this.dekoWaehlen(j, e.shiftKey || this.dekoMehrfach);
          if (x.typ === 'tattoo' && this.dekoGewaehlt === j && !this.dekoMehr.size) this.blickAuf(TATTOO_TEILE[tattooTeil(x)].blick);
          this.aufbauen();
        } },
        el('i', { class: 'farbpunkt', style: `background:${x.farbe}` }), name(x))),
      hier.length > 1 ? el('span', { class: 'deko-auswahl' },
        el('button', { class: `chip-knopf klein ${this.dekoMehrfach ? 'gewaehlt' : ''}`, title: 'Mehrere Teile wählen (wie Shift-Klick)',
          onclick: () => { this.dekoMehrfach = !this.dekoMehrfach; this.aufbauen(); } }, 'Mehrere'),
        el('button', { class: 'chip-knopf klein', title: 'Alle Teile an diesem Ort wählen',
          onclick: () => { this.dekoGewaehlt = hier[0][1]; this.dekoMehr = new Set(hier.slice(1).map(([, j]) => j)); this.aufbauen(); } }, 'Alle'),
        mehr.length ? el('button', { class: 'chip-knopf klein', title: 'Nur noch das erste Teil wählen', onclick: () => { this.dekoWaehlen(i); this.aufbauen(); } }, 'Einzeln') : null) : null) : null;

    // Die Einstellungen des gewählten Teils stehen rechts im Blatt (siehe aufbauen): So bleibt der Bot groß im Bild,
    // und nichts muss in der Schublade hin- und hergerollt werden.
    this.dekoPanel = d ? this.dekoEditor(d, i, { neu, neuUndAufbauen, duplizieren, entfernen, anzahl: auswahl.length }) : null;
    if (this.dekoPanel && mehr.length) this.dekoPanel.prepend(el('p', { class: 'hinweis deko-mehr-hinweis' }, `${mehr.length + 1} Teile gewählt – Änderungen gelten für alle, Lage verschiebt alle gemeinsam.`));
    return el('div', { class: 'schublade deko-werkstatt' },
      kopf('deko', 'Deko', `${k.deko.length} ${k.deko.length === 1 ? 'Teil' : 'Teile'} · rein optisch, kostet keine Energie`),
      reiter,
      el('div', { class: 'deko-katalog' }, ...katalog),
      liste);
  }

  // Deko wählen: j wird das Teil im Editor; mit dazu wird es zur Auswahl hinzugefügt bzw. wieder herausgenommen
  dekoWaehlen(j, dazu = false) {
    this.dekoMehr ||= new Set();
    if (!dazu || this.dekoGewaehlt == null || j == null) { this.dekoMehr.clear(); this.dekoGewaehlt = j; return; }
    if (j === this.dekoGewaehlt) {
      // Das erste abwählen: das nächste rückt in den Editor
      const [naechstes] = this.dekoMehr;
      if (naechstes == null) return;
      this.dekoMehr.delete(naechstes);
      this.dekoGewaehlt = naechstes;
    } else if (this.dekoMehr.has(j)) this.dekoMehr.delete(j);
    else this.dekoMehr.add(j);
  }

  // Aktionsknöpfe unter dem Editor – bei Mehrfachauswahl für alle gewählten Teile
  dekoAktionen({ duplizieren, entfernen, anzahl }, ...vorne) {
    const viele = anzahl > 1;
    return el('div', { class: 'deko-aktionen' }, ...vorne,
      el('button', { class: 'ghost', title: viele ? 'Kopien aller gewählten Teile anlegen' : 'Kopie davon anlegen', onclick: duplizieren }, viele ? `${anzahl} duplizieren` : 'Duplizieren'),
      el('button', { class: 'ghost', title: viele ? 'Alle gewählten Teile entfernen' : 'Dieses Teil entfernen', onclick: entfernen }, icon('zu', 14), viele ? `${anzahl} entfernen` : 'Entfernen'));
  }

  // Editor für ein Deko-Teil: nur die Regler, die an seinem Ort Sinn ergeben
  dekoEditor(d, i, aktionen) {
    const { neu, neuUndAufbauen } = aktionen;
    const app = this.app, k = app.spiel.konfig;
    const ort = dekoOrt(d), z = ZIER[d.typ] || {};
    if (z.grundform) return this.grundformEditor(d, i, aktionen);
    const tattoo = d.typ === 'tattoo';
    const sticker = tattoo && !!d.bild;
    const teil = tattoo ? tattooTeil(d) : null;
    const speichern = () => app.speichern();
    const regler = (titel, feld, min, max, schritt, standard = 0, einheit = '') => {
      const wert = el('output', {}, `${Math.round((d[feld] ?? standard) * (einheit === '°' ? 1 : 100))}${einheit || ' %'}`);
      return el('label', { class: 'deko-regler' }, el('span', {}, titel),
        el('input', { type: 'range', min, max, step: schritt, value: d[feld] ?? standard,
          oninput: (e) => { d[feld] = +e.target.value; wert.textContent = `${Math.round(d[feld] * (einheit === '°' ? 1 : 100))}${einheit || ' %'}`; neu(); if (tattoo) vorschauMalen(); },
          onchange: speichern,
          ondblclick: () => { d[feld] = standard; neuUndAufbauen(); } }), wert);
    };
    const wahl = (titel, optionen, aktuell, setzen, stil = () => '') => el('div', { class: 'deko-wahl' }, el('span', {}, titel),
      ...Object.entries(optionen).map(([id, n]) => el('button', { class: `chip-knopf ${aktuell === id ? 'gewaehlt' : ''}`, style: stil(id), onclick: () => { setzen(id); neuUndAufbauen(); } }, n)));

    // Tattoo-Vorschau: so sieht der Aufkleber aus
    // Grund in Bot-Farbe (Seiten, Deckel) bzw. Tafelgrau (vorne, hinten) – so sieht man, wie der Aufkleber wirkt
    const vorschau = tattoo ? el('canvas', { class: `tattoo-vorschau ${sticker ? 'quadrat' : ''}`, width: sticker ? 144 : 360, height: sticker ? 144 : 72, style: `--muster-grund:${['keil', 'gabel', 'waffe', 'heckwaffe'].includes(teil) ? grundFarbe(app.spiel.aussehen.akzent, '#ffb703') : grundFarbe(app.spiel.aussehen.farbe, '#e63946')}` }) : null;
    let nachgemalt = false;
    const vorschauMalen = () => {
      if (!vorschau) return;
      const { tex } = tattooTextur({ text: d.text, schrift: d.schrift, motiv: d.motiv, kontur: d.kontur !== false, bild: d.bild, bildB: d.bildB, bildH: d.bildH }, grundFarbe(d.farbe, '#f5f5f0'));
      const bild = tex.image, x = vorschau.getContext('2d');
      x.clearRect(0, 0, vorschau.width, vorschau.height);
      const s = Math.min(vorschau.width / bild.width, vorschau.height / bild.height);
      // Sticker-Bild lädt asynchron: einmal nachmalen, sobald es auf der Textur ist
      if (tex.userData.gemalt && !nachgemalt) { nachgemalt = true; tex.userData.gemalt.then(() => requestAnimationFrame(vorschauMalen)); }
      x.drawImage(bild, (vorschau.width - bild.width * s) / 2, (vorschau.height - bild.height * s) / 2, bild.width * s, bild.height * s);
    };
    const textFeld = (tattoo || z.text) ? el('label', { class: 'deko-text' }, el('span', {}, tattoo ? 'Text' : 'Aufschrift'),
      el('input', { type: 'text', maxlength: tattoo || d.typ === 'schriftzug' ? 24 : 10, value: d.text ?? '', placeholder: tattoo ? 'leer = nur Motiv' : '',
        oninput: (e) => { d.text = e.target.value; neu(); vorschauMalen(); }, onchange: () => { speichern(); this.aufbauen(); } })) : null;

    const farben = el('div', { class: 'deko-farben' }, el('span', {}, 'Farbe'),
      farbWahl(d.farbe, { schluessel: `deko:${i}`, verlauf: !tattoo && !['rad', 'waffe'].includes(ZIER[d.typ]?.ort) && verlaufFrei(app.spiel), oberflaeche: !tattoo && !['rad', 'waffe'].includes(ZIER[d.typ]?.ort) ? oberflaechen(app.spiel) : null, vorschau: (f) => { d.farbe = f; neu(); vorschauMalen(); }, fertig: (f) => { d.farbe = f; neuUndAufbauen(); } }));

    // Position je nach Ort bzw. Tattoo-Fläche
    const wo = tattoo ? 'tattoo' : ort;
    const lage = [];
    // Eigene Sticker: Größe als Anteil der Fläche – von winzig bis genau an die Kanten
    if (sticker) lage.push(regler('Größe', 'anteil', 0.01, 6, 0.01, 0.35));
    else if (ort !== 'waffe') lage.push(regler('Größe', 'groesse', tattoo ? 0.05 : 0.5, tattoo ? 12 : 2, tattoo ? 0.01 : 0.05, 1));
    // Verschieben in einem Feld statt mit zwei Reglern: ziehen, Pfeiltasten oder Stick
    const enden = (name, sonst) => { const t = name.split(/\s+[–-]\s+/); return t.length === 2 ? t.map((x) => x.toLowerCase()) : sonst; };
    // kopf: Von oben gesehen gehört „vorne“ nach oben ins Feld – die zweite Achse läuft dort also umgekehrt
    const feld = (fx, fy, nameX, nameY, bereich = 1, kopf = false) => lageFeld({ x: d[fx] ?? 0, y: (kopf ? -1 : 1) * (d[fy] ?? 0), bereich,
      namenX: enden(nameX, ['links', 'rechts']), namenY: kopf ? enden(nameY, ['unten', 'oben']).reverse() : enden(nameY, ['unten', 'oben']),
      vorschau: (x, y) => { d[fx] = x; d[fy] = kopf ? -y : y; neu(); }, fertig: speichern });
    let lageWahl = null;
    if (tattoo) { lageWahl = feld('u', 'v', TATTOO_TEILE[teil].u, TATTOO_TEILE[teil].v, 1.5); lage.push(regler('Drehung', 'dreh', -180, 180, 5, 0, '°')); }
    if (wo === 'oben') { lageWahl = feld('x', 'z', 'Links – rechts', 'Vorne – hinten', 1, true); lage.push(regler('Drehung', 'dreh', -180, 180, 5, 0, '°')); }
    if (wo === 'vorne' || wo === 'hinten') lageWahl = feld('x', 'y', 'Links – rechts', 'Höhe');
    if (wo === 'seite') lageWahl = feld('z', 'y', 'Vorne – hinten', 'Höhe');

    const teile = [];
    if (sticker) {
      teile.push(el('div', { class: 'tattoo-kopf' },
        el('div', { class: 'deko-text' }, el('span', {}, 'Eigener Sticker'),
          el('button', { class: 'ghost', title: 'Anderes PNG hochladen', onclick: () => this.stickerWaehlen((b) => { Object.assign(d, b); neuUndAufbauen(); }) }, 'Bild ersetzen …')),
        vorschau));
    } else if (tattoo) {
      teile.push(el('div', { class: 'tattoo-kopf' }, textFeld, vorschau));
      teile.push(wahl('Schrift', Object.fromEntries(Object.entries(TATTOO_SCHRIFTEN).map(([id, s]) => [id, s.name])), d.schrift || 'block', (v) => { d.schrift = v; },
        (id) => `font-family:${TATTOO_SCHRIFTEN[id].css};${TATTOO_SCHRIFTEN[id].kursiv ? 'font-style:italic;' : ''}font-size:13px`));
      // Vorgefertigte Motive gibt es nicht mehr – alte Tattoos behalten ihres, bis man es entfernt
      if (d.motiv && d.motiv !== 'keins') teile.push(el('div', { class: 'deko-wahl' }, el('span', {}, 'Motiv'),
        el('button', { class: 'chip-knopf', title: 'Motiv entfernen, nur Text behalten', onclick: () => { d.motiv = 'keins'; neuUndAufbauen(); } }, `${TATTOO_MOTIVE[d.motiv] || d.motiv} entfernen`)));
    }
    if (tattoo) {
      // Bauteil: nur, was der Bot gerade hat, ist wählbar; der Aufkleber sitzt außen auf dessen Panzerung
      const parts = app.bp?.parts || [];
      // Grundformen am Bot: jede einzeln wählbar (über ihre feste Kennung)
      const formen = this.grundformenMitId();
      const formName = (x) => `${ZIER[x.typ].name} · ${DEKO_ORTE[dekoOrt(x)].name}`;
      teile.push(el('div', { class: 'deko-wahl' }, el('span', {}, 'Bauteil'), ...Object.entries(TATTOO_TEILE).filter(([id]) => id !== 'form').map(([id, t]) => {
        const da = tattooZiele(id, parts).length > 0;
        return el('button', { class: `chip-knopf ${teil === id ? 'gewaehlt' : ''} ${da ? '' : 'fehlt'}`, title: da ? t.name : `${t.name} – hat dein Bot gerade nicht`,
          onclick: () => { d.teil = id; delete d.flaeche; d.u = /^seite/.test(id) ? -0.5 : 0; d.v = 0; this.blickAuf(t.blick); neuUndAufbauen(); } }, t.name);
      }), ...formen.map((x) => el('button', { class: `chip-knopf ${teil === 'form' && d.form === x.uid ? 'gewaehlt' : ''}`, title: `Auf diese Grundform kleben`,
        onclick: () => { d.teil = 'form'; d.form = x.uid; d.richtung ||= 'oben'; delete d.flaeche; d.u = 0; d.v = 0; this.blickAuf(dekoOrt(x)); neuUndAufbauen(); } },
        el('i', { class: 'farbpunkt', style: `background:${x.farbe}` }), formName(x)))));
      if (teil === 'form') teile.push(el('div', { class: 'deko-wahl' }, el('span', {}, 'Seite der Form'),
        ...Object.entries(FORM_SEITEN).map(([id, n]) => el('button', { class: `chip-knopf ${(d.richtung || 'oben') === id ? 'gewaehlt' : ''}`, onclick: () => { d.richtung = id; neuUndAufbauen(); } }, n))));
      if (!tattooZiele(teil, parts, d.form).length) teile.push(el('p', { class: 'hinweis fehler' }, teil === 'form'
        ? 'Diese Grundform gibt es nicht mehr – das Tattoo ist unsichtbar, bis du es auf ein anderes Teil klebst.'
        : `${TATTOO_TEILE[teil].name} gibt es an deinem Bot gerade nicht – das Tattoo ist unsichtbar, bis du das Teil einbaust (z. B. Panzerung oder Front ändern).`));
      teile.push(el('label', { class: 'deko-schalter' }, el('input', { type: 'checkbox', checked: d.kontur !== false, onchange: (e) => { d.kontur = e.target.checked; neuUndAufbauen(); } }), sticker ? 'Weißer Rand' : 'Kontur'));
    } else if (textFeld) teile.push(textFeld);
    if (ort === 'seite') teile.push(wahl('Seite', { beide: 'Beide', rechts: 'Rechts', links: 'Links' }, d.seite || 'beide', (v) => { d.seite = v; }));
    if (!sticker) teile.push(farben);
    if (lageWahl || lage.length) teile.push(el('div', { class: 'deko-lage-block' }, el('span', { class: 'deko-label' }, 'Lage'), lageWahl, lage.length ? el('div', { class: 'deko-lage' }, ...lage) : null));
    if (ort === 'rad') teile.push(el('p', { class: 'hinweis' }, 'Sitzt auf allen Rädern und dreht sich mit.'));
    if (ort === 'waffe') teile.push(el('p', { class: 'hinweis' }, SLOTS.waffe.optionen[k.waffe]?.typ === 'keine' ? 'Ohne Waffe gibt es nichts zu lackieren.' : 'Gilt für Haupt- und Heckwaffe.'));
    teile.push(this.dekoAktionen(aktionen));
    const box = el('div', { class: `deko-einstellung ${tattoo ? 'ist-tattoo' : ''}` }, ...teile);
    if (vorschau) requestAnimationFrame(vorschauMalen);
    return box;
  }

  // Grundform: exakte Werte in mm und Grad – Regler zum Schieben, Zahlenfeld zum Eintippen. Keine künstlichen Grenzen
  // außer dem, was ins Feld passt (±400 mm).
  grundformEditor(d, i, aktionen) {
    const { neu, neuUndAufbauen } = aktionen;
    const app = this.app, k = app.spiel.konfig, ort = dekoOrt(d), f = GRUNDFORMEN[d.typ];
    const speichern = () => app.speichern();
    // Zieht man am Anfasser in der Vorschau, laufen Regler und Zahlen hier mit
    const felder = [];
    this.griffFelder = () => felder.forEach((nach) => nach());
    const merken = () => this.griffMerken(d);
    const zahl = (titel, feld, min, max, schritt, standard, einheit = 'mm') => {
      const wert = () => (Number.isFinite(+d[feld]) ? +d[feld] : standard);
      const setzen = (v, quelle) => {
        if (!Number.isFinite(v)) return;
        d[feld] = v;
        if (quelle !== schieber) schieber.value = String(Math.max(min, Math.min(max, v)));
        if (quelle !== feldEin) feldEin.value = String(v);
        neu();
      };
      const schieber = el('input', { type: 'range', min, max, step: schritt, value: wert(), 'aria-label': titel, onpointerdown: merken, onkeydown: merken,
        oninput: (e) => setzen(+e.target.value, schieber), onchange: speichern, ondblclick: () => { setzen(standard); speichern(); } });
      const feldEin = el('input', { type: 'number', step: schritt, value: wert(), class: 'deko-zahl-ein', 'aria-label': titel,
        oninput: (e) => setzen(parseFloat(e.target.value), feldEin), onchange: speichern });
      felder.push(() => { schieber.value = String(Math.max(min, Math.min(max, wert()))); if (document.activeElement !== feldEin) feldEin.value = String(wert()); });
      // Zahl mit −/+ zum Antippen (gedrückt halten läuft weiter); am Controller reicht der Schieber
      const stellen = String(schritt).split('.')[1]?.length || 0;
      const schrittKnopf = (richtung) => {
        let lauf = null;
        const tick = () => { setzen(+Math.max(min, Math.min(max, wert() + richtung * schritt)).toFixed(stellen)); };
        const halt = () => { if (lauf) { clearTimeout(lauf); clearInterval(lauf); lauf = null; speichern(); } };
        return el('button', { type: 'button', class: 'zahl-schritt', tabindex: -1, 'aria-label': `${titel} ${richtung < 0 ? 'kleiner' : 'größer'}`,
          onpointerdown: (e) => { e.preventDefault(); merken(); tick(); lauf = setTimeout(() => { lauf = setInterval(tick, 70); }, 380); },
          onpointerup: halt, onpointerleave: halt, onpointercancel: halt,
          onclick: (e) => { e.preventDefault(); if (e.detail === 0) { tick(); speichern(); } } }, richtung < 0 ? '−' : '+');
      };
      feldEin.addEventListener('focus', () => { merken(); feldEin.select(); });
      return el('div', { class: 'deko-regler grundform-regler' }, el('span', {}, titel), schieber,
        el('span', { class: 'deko-zahl-feld pad-aus' }, schrittKnopf(-1), feldEin, el('small', {}, einheit), schrittKnopf(1)));
    };
    const [b0, h0, t0] = f.mass;
    const quer = ort === 'seite' ? 'Vorne – hinten' : 'Links – rechts', laengs = ort === 'oben' ? 'Vorne – hinten' : 'Höhe';
    const anbau = ANBAU_ORTE.includes(ort);
    // An einer Gelenkwaffe (Flipper, Axt, Crusher) gibt es keine Drehachse – dort quer, längs und hoch im Arm
    const armTyp = (slot) => ['flipper', 'hammer', 'crusher'].includes(SLOTS[slot].optionen[k[slot]]?.typ);
    const arm = ort === 'waffe' && armTyp(d.waffe === 'heck' ? 'heckwaffe' : 'waffe');
    const gruppe = (titel, ...kinder) => el('div', { class: 'grundform-gruppe' }, el('span', { class: 'deko-label' }, titel), el('div', { class: 'deko-lage' }, ...kinder));
    const wahl = (titel, optionen, aktuell, setzen) => el('div', { class: 'deko-wahl' }, el('span', {}, titel),
      ...Object.entries(optionen).map(([id, n]) => el('button', { class: `chip-knopf ${aktuell === id ? 'gewaehlt' : ''}`, onclick: () => { setzen(id); neuUndAufbauen(); } }, n)));
    const farben = el('div', { class: 'deko-farben' }, el('span', {}, 'Farbe'),
      farbWahl(d.farbe, { schluessel: `deko:${i}`, verlauf: verlaufFrei(app.spiel), oberflaeche: oberflaechen(app.spiel), vorschau: (f) => { d.farbe = f; neu(); }, fertig: (f) => { d.farbe = f; neuUndAufbauen(); } }));
    const teile = [
      el('p', { class: 'hinweis' }, !anbau ? `${f.name}: Höhe zeigt von der Fläche weg. Fliegt im Kampf bei harten Treffern ab.`
        : arm ? `${f.name}: sitzt am Arm und schwenkt mit. Nur Optik – Reichweite und Treffer bleiben gleich.`
          : ort === 'rad' ? `${f.name}: sitzt außen auf jedem Rad und dreht mit. Höhe zeigt von der Flanke weg.`
            : `${f.name}: sitzt auf der Waffe und dreht mit. Höhe zeigt von der Achse weg. Nur Optik – Reichweite und Treffer bleiben gleich.`),
      gruppe('Maße', zahl('Breite', 'b', 1, 250, 1, b0), zahl('Höhe', 'h', 1, 250, 1, h0), zahl('Tiefe', 't', 1, 250, 1, t0)),
      !anbau ? gruppe('Lage', zahl(quer, 'u', -200, 200, 1, 0), zahl(laengs, 'v', -200, 200, 1, 0), zahl('Abstand', 'n', -100, 150, 1, 0))
        : arm ? gruppe('Lage', zahl('Quer', 'u', -200, 200, 1, 0), zahl('Längs', 'v', -300, 300, 1, 0), zahl('Hoch', 'n', -150, 150, 1, 0))
          : gruppe('Lage', zahl('Abstand zur Achse', 'u', 0, 200, 1, 0), zahl(ort === 'rad' ? 'Von der Flanke' : 'Entlang der Achse', 'v', -150, 150, 1, 0),
            zahl('Winkel', 'n', -180, 180, 1, 0, '°'), zahl('Anzahl rundum', 'anzahl', 1, 24, 1, 1, '×')),
      gruppe('Drehung', zahl('Um X', 'rx', -180, 180, 1, 0, '°'), zahl('Um Y', 'ry', -180, 180, 1, 0, '°'), zahl('Um Z', 'rz', -180, 180, 1, 0, '°')),
      wahl('Oberfläche', GRUNDFORM_FINISH, GRUNDFORM_FINISH[d.finish] ? d.finish : 'glanz', (v) => { d.finish = v; }),
    ];
    if (ort === 'seite') teile.push(wahl('Seite', { beide: 'Beide', rechts: 'Rechts', links: 'Links' }, d.seite || 'beide', (v) => { d.seite = v; }));
    if (ort === 'waffe' && hatHeckwaffe(k)) teile.push(wahl('An', ANBAU_WAFFE, ANBAU_WAFFE[d.waffe] ? d.waffe : 'haupt', (v) => { d.waffe = v; }));
    teile.push(farben);
    // Tattoos kleben nur auf Grundformen am Rumpf
    if (anbau) { teile.push(this.dekoAktionen(aktionen)); return el('div', { class: 'deko-einstellung ist-grundform' }, ...teile); }
    teile.push(this.dekoAktionen(aktionen,
      el('button', { class: 'ghost', title: 'Text-Tattoo auf diese Form kleben', onclick: () => {
        d.uid ||= neueFormId();
        k.deko.push({ typ: 'tattoo', text: 'TEXT', schrift: 'block', motiv: 'keins', teil: 'form', form: d.uid, richtung: 'oben', farbe: '#f5f5f0', groesse: 1, u: 0, v: 0, dreh: 0, kontur: true });
        this.dekoOrt = 'tattoo'; this.dekoWaehlen(k.deko.length - 1); neuUndAufbauen();
      } }, icon('tattoo', 14), 'Tattoo drauf')));
    return el('div', { class: 'deko-einstellung ist-grundform' }, ...teile);
  }

  // Grundformen am Bot; ältere ohne Kennung bekommen jetzt eine (damit Tattoos sie wiederfinden)
  grundformenMitId() {
    const k = this.app.spiel.konfig;
    let neu = false;
    const formen = (k.deko || []).filter((x) => ZIER[x.typ]?.grundform);
    for (const x of formen) if (!x.uid) { x.uid = neueFormId(); neu = true; }
    if (neu) { this.app.botNeu(); this.app.speichern(); }
    return formen;
  }

  // Bot-Datei wählen und in den Hangar legen. Steht der Name schon mit anderem Stand drin, bekommt der neue eine Nummer.
  botDateiLaden() {
    const sp = this.app.spiel;
    const eingabe = el('input', { type: 'file', accept: `${BOT_ENDUNG},.json,application/json`, style: 'display:none' });
    eingabe.onchange = async () => {
      const datei = eingabe.files?.[0];
      eingabe.remove();
      if (!datei) return;
      let e;
      try { e = botAusText(await datei.text()); } catch (f) { alert(f.message); return; }
      nurErlaubteDeko(e.konfig); // nur Grundformen und Tattoos
      const gleicherStand = (h) => JSON.stringify(h.konfig) === JSON.stringify(e.konfig) && JSON.stringify(h.aussehen) === JSON.stringify(e.aussehen);
      if (sp.hangar.some((h) => (h.name || 'Bot') === e.name && gleicherStand(h))) { this.app.arena?.hinweis?.('Schon im Hangar'); return; }
      const basis = e.name;
      for (let n = 2; sp.hangar.some((h) => (h.name || 'Bot') === e.name); n++) e.name = `${basis} (${n})`;
      e.aussehen.name = e.name;
      sp.hangar.unshift(e);
      sp.hangar = sp.hangar.slice(0, 24);
      this.app.speichern();
      this.aufbauen();
    };
    document.body.append(eingabe);
    eingabe.click();
  }

  // PNG wählen, quadratisch (1:1) machen – das ganze Bild mittig, Rest durchsichtig –, auf höchstens 256 px verkleinern
  // (der Spielstand liegt im localStorage) und als Data-URL zurückgeben
  stickerWaehlen(fertig) {
    const eingabe = el('input', { type: 'file', accept: 'image/png', style: 'display:none' });
    eingabe.onchange = () => {
      const datei = eingabe.files?.[0];
      eingabe.remove();
      if (!datei) return;
      if (datei.type !== 'image/png') { alert('Bitte ein PNG-Bild wählen.'); return; }
      const url = URL.createObjectURL(datei), img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        let daten = null, seite = 0;
        for (const max of [256, 200, 160, 128]) {
          seite = Math.min(max, Math.max(img.naturalWidth, img.naturalHeight));
          const s = seite / Math.max(img.naturalWidth, img.naturalHeight);
          const w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
          const c = el('canvas', { width: seite, height: seite });
          const x = c.getContext('2d');
          x.imageSmoothingQuality = 'high';
          x.drawImage(img, (seite - w) / 2, (seite - h) / 2, w, h);
          daten = c.toDataURL('image/png');
          if (daten.length <= 120000) break;
        }
        fertig({ bild: daten, bildB: 1, bildH: 1, text: '' });
      };
      img.onerror = () => { URL.revokeObjectURL(url); alert('Das Bild ließ sich nicht lesen.'); };
      img.src = url;
    };
    document.body.append(eingabe);
    eingabe.click();
  }

  // Kamera auf eine Seite des Bots drehen (vorne ist -z)
  blickAuf(ort) {
    const richtung = { oben: [0.3, 0.75, 0.35], vorne: [0.25, 0.3, -0.75], hinten: [-0.25, 0.3, 0.75], seite: [0.85, 0.3, 0.1], links: [-0.85, 0.3, 0.1], rad: [0.8, 0.18, 0.3], waffe: [0.35, 0.4, -0.7], tattoo: [0.85, 0.3, 0.1] }[ort];
    if (!richtung) return;
    this.zielAbstand = null;
    this.blick = new THREE.Vector3(...richtung).normalize();
  }

  // Panzerung je Sektion: Draufsicht zum Anklicken, daneben eine Zeile pro Sektion mit − / +
  panzerSchublade(kopf) {
    const sp = this.app.spiel, k = sp.konfig;
    const grenze = panzerGrenze(sp.erforscht);
    const z = this.zoneGewaehlt;
    const zeilen = ZONEN_IDS.map((id) => {
      const st = k.panzer?.[id] || 0;
      return el('div', { class: `panzer-zeile ${z === id ? 'gewaehlt' : ''}`, title: ZONEN[id].info, onclick: () => { this.zoneGewaehlt = id; this.aufbauen(); } },
        icon(id === 'waffe' ? 'waffe' : id, 16),
        el('span', {}, ZONEN[id].name),
        el('span', { class: 'pips' }, ...Array.from({ length: 3 }, (_, i) => el('i', { class: i < st ? 'an' : i < grenze ? '' : 'zu' }))),
        el('button', { class: 'mini', disabled: st <= 0, onclick: (e) => { e.stopPropagation(); this.panzern(id, -1); } }, '−'),
        el('button', { class: 'mini', disabled: st >= grenze, onclick: (e) => { e.stopPropagation(); this.panzern(id, 1); } }, '+'));
    });
    return el('div', { class: 'schublade' }, kopf('panzer', 'Panzerung', z ? ZONEN[z].info : `Je Stufe +25 % Haltbarkeit, ${panzerEnergie(k.material)} Energie (${SLOTS.material.optionen[k.material]?.name || 'Aluminium'}). Bis Stufe ${grenze}.`),
      el('div', { class: 'panzer-zeilen' }, ...zeilen),
      el('p', { class: 'hinweis' }, 'Tipp: Platten direkt am Bot anklicken. Shift-Klick setzt eine Stufe drauf.'));
  }
}

// Mehrfachauswahl in der Deko: was am Teil im Editor geändert wurde (vorher → nachher), auf die anderen gewählten Teile übertragen.
// Lagewerte verschieben alle gemeinsam um dieselbe Strecke, alles andere wird gleichgesetzt. Bei anderem Typ nur Felder,
// die das Teil auch hat (z. B. Farbe); Kennung und Typ bleiben immer.
const DEKO_LAGE = new Set(['x', 'y', 'z', 'u', 'v', 'n', 'dreh', 'rx', 'ry', 'rz']);
function dekoUebertragen(vorher, nachher, andere) {
  const umgezogen = vorher.teil !== nachher.teil || vorher.form !== nachher.form || vorher.richtung !== nachher.richtung;
  for (const feld of new Set([...Object.keys(vorher), ...Object.keys(nachher)])) {
    if (feld === 'uid' || feld === 'typ') continue;
    const a = vorher[feld], b = nachher[feld];
    if (a === b) continue;
    for (const o of andere) {
      const gleicherTyp = o.typ === nachher.typ;
      if (!(feld in nachher)) { if (gleicherTyp) delete o[feld]; continue; }
      if (!gleicherTyp && !(feld in o)) continue;
      const verschieben = DEKO_LAGE.has(feld) && !umgezogen && [a, b, o[feld]].every((w) => Number.isFinite(+w) && w !== undefined);
      o[feld] = verschieben ? +o[feld] + (+b - +a) : structuredClone(b);
    }
  }
}
