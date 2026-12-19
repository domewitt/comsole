// Touch-Steuerung für Handy und Tablet: links ein Stick, der dort erscheint, wo der Daumen aufsetzt,
// rechts Knöpfe für Waffe, Boost, Aufrichten und Modus. Sie verhält sich wie ein Controller
// (lx/ly, an(), neu()), damit menschSteuerung in arena.js dieselbe Stick-Logik benutzt.
import { el } from './ui.js';
import { icon } from './icons.js';
import { KNOPF } from './gamepad.js';

const RADIUS = 56; // Ausschlag des Sticks in Pixeln bis Vollgas
const TOTZONE = 0.12;
export const ZURUECK = 'zurueck'; // Taste nur der Touch-Steuerung: rückwärts fahren

// Gerät mit Touchscreen und ohne feinen Zeiger (Handy, Tablet) – am Rechner mit Touch-Bildschirm erst nach der ersten Berührung
export const istTouchGeraet = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

// Sparmodus für Handy und Tablet: Dort beendet der Browser den Tab ohne Meldung, wenn er zu viel Speicher braucht.
// Darum weniger Pixel je Bildpunkt, kleinere Schattenkarte und eine sparsamere Grafikstufe zum Start.
// ?handy in der Adresse erzwingt den Handy-Modus am Rechner (zum Ansehen und Testen)
export const HANDY = istTouchGeraet() || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('handy'));
export const PIXEL_MAX = HANDY ? 1.5 : 2;
// Für die Stile: html.handy schaltet auf kleinen Touch-Bildschirmen das schlanke Kampf-HUD ein (styles.css, Ende)
if (HANDY && typeof document !== 'undefined') document.documentElement.classList.add('handy');

export class TouchSteuerung {
  // modi: Namen der Waffenmodi aus arena.js (manuell, auto, dauer)
  constructor(arena, modi = {}) {
    this.arena = arena;
    this.modi = modi;
    this.lx = this.ly = 0;
    this.l2 = this.r2 = 0;
    this.verbunden = true;
    this.benutzt = false;
    this.gehalten = new Set();
    this.vorher = new Set();
    this.jetzt = new Set();
    this.stickId = null;
    this.gesehen = HANDY;
    if (this.gesehen) arena.eingabe = 'touch';
    this.baue();
    // Ein Rechner mit Touch-Bildschirm bekommt die Steuerung erst, wenn tatsächlich ein Finger den Bildschirm berührt
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      this.gesehen = true;
      if (arena.eingabe === 'tasten') arena.eingabe = 'touch';
    }, { capture: true, passive: true });
  }

  baue() {
    // Stick wie eine Zeichnung: Außenring mit Strichmarken, innerer Kreis gestrichelt. In Ruhe steht er blass unten links.
    const NS = 'http://www.w3.org/2000/svg';
    const ring = document.createElementNS(NS, 'svg');
    ring.setAttribute('viewBox', '-62 -62 124 124');
    ring.setAttribute('class', 'touch-ring');
    const striche = Array.from({ length: 16 }, (_, i) => {
      const w = (i / 16) * Math.PI * 2, lang = i % 4 === 0 ? 9 : 5;
      const c = Math.cos(w), s = Math.sin(w);
      return `<line x1="${(c * 60).toFixed(1)}" y1="${(s * 60).toFixed(1)}" x2="${(c * (60 - lang)).toFixed(1)}" y2="${(s * (60 - lang)).toFixed(1)}"/>`;
    }).join('');
    ring.innerHTML = `<circle r="60" class="aussen"/><circle r="30" class="innen"/>${striche}`;
    this.knauf = el('div', { class: 'touch-knauf' });
    this.sockel = el('div', { class: 'touch-sockel ruht' }, ring, this.knauf);
    this.feld = el('div', { class: 'touch-stickfeld' }, this.sockel);
    this.feld.addEventListener('pointerdown', (e) => this.stickRunter(e));
    this.feld.addEventListener('pointermove', (e) => this.stickZieh(e));
    for (const art of ['pointerup', 'pointercancel', 'lostpointercapture']) this.feld.addEventListener(art, (e) => this.stickHoch(e));

    // Knöpfe: halten = gedrückt (wie die Controller-Taste dahinter)
    const knopf = (klasse, taste, inhalt, beimDruck) => {
      const k = el('button', { class: `touch-knopf ${klasse}`, type: 'button' }, ...inhalt);
      const los = () => { this.gehalten.delete(taste); k.classList.remove('an'); };
      k.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { k.setPointerCapture(e.pointerId); } catch { /* synthetisches Ereignis */ }
        this.benutze();
        this.gehalten.add(taste);
        k.classList.add('an');
        beimDruck?.();
      });
      for (const art of ['pointerup', 'pointercancel', 'lostpointercapture']) k.addEventListener(art, los);
      k.addEventListener('contextmenu', (e) => e.preventDefault());
      return k;
    };
    const A = this.arena;
    this.waffe = knopf('waffe', KNOPF.kreuz, [icon('waffe', 30), el('small', {}, 'Waffe')], () => {
      if (!A.laeuft) return;
      if (A.finisher?.laeuft) { A.finisherDruck(); return; }
      if (!A.spieler?.arm) A.aktion('rotor');
    });
    // Im Bogen um die Waffe, damit der Daumen alles erreicht
    this.boost = knopf('boost', KNOPF.r1, [icon('schnell', 20), el('small', {}, 'Boost')]);
    this.langsam = knopf('langsam', KNOPF.l1, [icon('langsam', 20), el('small', {}, 'Langsam')]);
    this.auf = knopf('auf', KNOPF.kreis, [icon('aufrichter', 18), el('small', {}, 'Aufrichten')]);
    // Rückwärts: gehalten fährt der Bot zurück, der Stick lenkt dabei (eigene Taste, keine Controller-Taste dahinter)
    this.zurueck = knopf('zurueck', ZURUECK, [icon('zurueck', 20), el('small', {}, 'Zurück')]);
    this.knoepfe = el('div', { class: 'touch-knoepfe' }, this.boost, this.zurueck, this.langsam, this.auf, this.waffe);
    // Waffenmodus: Schild oben links unter der eigenen Anzeige – zeigt den Modus, Tippen schaltet weiter
    this.modusText = el('b');
    this.modus = el('button', { class: 'touch-modus', type: 'button' }, icon('waffe', 14), this.modusText, el('small', {}, 'Modus'));
    this.modus.addEventListener('pointerdown', (e) => { e.preventDefault(); this.benutze(); A.aktion('modus'); });

    // Finisher: annehmen oder wegdrücken; im laufenden Finisher überspringen
    this.finisherJa = el('button', { class: 'touch-chip primaer', type: 'button', onclick: () => A.finisherBestaetigen() }, 'Kino-Finish');
    this.finisherNein = el('button', { class: 'touch-chip', type: 'button', onclick: () => A.finisherAblehnen() }, icon('zu', 14));
    this.ueberspringen = el('button', { class: 'touch-chip', type: 'button', onclick: () => A.finisherUeberspringen() }, 'Überspringen');
    this.finisherReihe = el('div', { class: 'touch-finisher versteckt' }, this.finisherJa, this.finisherNein, this.ueberspringen);

    this.box = el('div', { class: 'touch-steuerung versteckt' }, this.feld, this.knoepfe, this.modus, this.finisherReihe);
    // Kamerafahrt vor dem Kampf: eine Berührung überspringt sie
    this.box.addEventListener('pointerdown', () => { if (A.intro && A.laeuft) A.introEnde(); }, { capture: true });
    A.hud.append(this.box);
  }

  benutze() {
    this.benutzt = true;
    this.arena.eingabe = 'touch';
  }

  stickRunter(e) {
    if (this.stickId !== null) return;
    e.preventDefault();
    this.benutze();
    this.stickId = e.pointerId;
    try { this.feld.setPointerCapture(e.pointerId); } catch { /* synthetisches Ereignis */ }
    const r = this.feld.getBoundingClientRect();
    this.mitte = { x: e.clientX, y: e.clientY };
    this.sockel.style.left = `${e.clientX - r.left}px`;
    this.sockel.style.top = `${e.clientY - r.top}px`;
    this.sockel.classList.remove('ruht');
    this.stickZieh(e);
  }

  stickZieh(e) {
    if (e.pointerId !== this.stickId) return;
    let dx = (e.clientX - this.mitte.x) / RADIUS, dy = (e.clientY - this.mitte.y) / RADIUS;
    const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    this.knauf.style.transform = `translate(${dx * RADIUS}px, ${dy * RADIUS}px)`;
    // Runde Totzone wie beim Controller, danach auf 0..1 gestreckt
    const mm = Math.min(1, m);
    const k = mm > TOTZONE ? (mm - TOTZONE) / (1 - TOTZONE) / (m || 1) : 0;
    this.lx = (e.clientX - this.mitte.x) / RADIUS * k;
    this.ly = (e.clientY - this.mitte.y) / RADIUS * k;
  }

  stickHoch(e) {
    if (e.pointerId !== this.stickId) return;
    this.stickId = null;
    this.lx = this.ly = 0;
    this.knauf.style.transform = '';
    this.sockel.classList.add('ruht');
    this.ruheOrt();
  }

  // Ruhestellung des Sticks: unten links, wo der Daumen meist liegt
  ruheOrt() {
    const h = this.feld.clientHeight;
    if (!h || (this.ruheH === h && this.sockel.style.left)) return;
    this.ruheH = h;
    this.sockel.style.left = '96px';
    this.sockel.style.top = `${h - 86}px`;
  }

  allesLos() {
    this.gehalten.clear();
    for (const k of this.knoepfe.children) k.classList.remove('an');
    if (this.stickId !== null) this.stickHoch({ pointerId: this.stickId });
  }

  // Wie Pad: an() = gehalten, neu() = in diesem Bild gerade gedrückt
  an(i) { return this.jetzt.has(i); }
  get rueckwaerts() { return this.jetzt.has(ZURUECK); }
  neu(i) { return this.jetzt.has(i) && !this.vorher.has(i); }

  // Einmal pro Bild aus der Spielschleife
  update() {
    const A = this.arena;
    this.vorher = this.jetzt;
    this.jetzt = new Set(this.gehalten);
    // Zu zweit an einem Gerät gibt es keine Touch-Steuerung – dafür braucht es Tastatur oder Controller
    // … und wer in einer CoMsole-Runde nur zuschaut, hat nichts zu steuern
    const zeigen = this.gesehen && A.aktiv && A.laeuft && !A.pause && !A.mensch2 && A.eingabe !== 'pad' && !A.mitZuschauer;
    this.box.classList.toggle('versteckt', !zeigen);
    if (!zeigen) { if (this.gehalten.size || this.stickId !== null) this.allesLos(); return; }
    if (this.stickId === null) this.ruheOrt();
    const modus = this.modi[A.modus] || A.modus;
    if (this.modusText.textContent !== modus) this.modusText.textContent = modus;
    this.modus.classList.toggle('versteckt', !!A.puppe); // Gast einer CoMsole-Runde: fährt immer mit Auto-Attack
    this.auf.classList.toggle('versteckt', !A.spieler?.aufrichter?.stufe);
    this.boost.classList.toggle('versteckt', !A.spieler?.wk?.sprint); // ohne Boost-Ausbau gibt es nichts zu zünden
    const lauf = !!A.finisher?.laeuft;
    const angebot = !A.finisher && A.finisherMoeglich();
    this.finisherReihe.classList.toggle('versteckt', !lauf && !angebot);
    this.finisherJa.classList.toggle('versteckt', !angebot);
    this.finisherNein.classList.toggle('versteckt', !angebot);
    this.ueberspringen.classList.toggle('versteckt', !lauf);
  }
}
