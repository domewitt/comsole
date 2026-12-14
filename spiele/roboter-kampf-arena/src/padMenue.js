// Menüs mit dem Controller bedienen: Steuerkreuz oder linker Stick springt zum nächsten Knopf in dieser Richtung,
// ✕ drückt ihn, ○ geht zurück (Fenster schließen, Ergebnis wegklicken), L1/R1 wechseln die Reiter oben,
// Auswahlfelder und Regler: ✕ hinein, dann ◀ ▶ ▲ ▼ ändern den Wert, ✕ oder ○ wieder heraus.
// Der rechte Stick bewegt einen freien Zeiger wie eine Maus: ✕ klickt, was darunter liegt (auch Dinge, die man mit dem
// Steuerkreuz nicht erreicht), ✕ halten und ziehen dreht 3D-Ansichten. Am Rand einer Liste schiebt der Zeiger sie weiter.
// L2/R2 scrollen den Bereich unter dem Zeiger (bzw. um die Auswahl). Steuerkreuz oder linker Stick blenden den Zeiger wieder aus.
import { KNOPF } from './gamepad.js';
import { infoZu } from './ui.js';

const FOKUSSIERBAR = [
  'button:not([disabled])', 'select:not([disabled])', 'input:not([disabled]):not([type=hidden])', 'textarea:not([disabled])',
  'summary', 'a[href]', '[tabindex]:not([tabindex="-1"])', '[role=button]', '[role=tab]', '.knopf',
].join(',');
// Offene Fenster: Dann bleibt die Auswahl in ihnen (das zuletzt geöffnete gewinnt)
const FENSTER = '.ps-overlay, .modal-wrap, #musik-pult:not([hidden]), .stand-fenster, .tut-blase:not(.versteckt), .pause-menue:not(.versteckt), .farb-fenster';
const ERSTE_WIEDERHOLUNG = 0.38, WIEDERHOLUNG = 0.11;
const ZEIGER_TEMPO = 1500;   // px/s bei vollem Ausschlag (die Kurve macht kleine Ausschläge langsam und genau)
const RAND_SCROLL = 36;      // so nah am Rand einer Liste bleibt der Zeiger stehen und schiebt sie weiter
const KLICK_WEG = 8;         // bis zu so viel Bewegung zwischen Drücken und Loslassen gilt als Klick statt Ziehen

const sichtbar = (e) => {
  if (!e.isConnected || !e.getClientRects().length) return false;
  const r = e.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const st = getComputedStyle(e);
  return st.visibility !== 'hidden' && st.display !== 'none' && !e.closest('[hidden], .versteckt');
};
const mitte = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
// Nachgestellte Zeiger-Ereignisse haben keinen echten Zeiger dahinter – setPointerCapture würfe dann einen Fehler und
// die Kamerasteuerung (OrbitControls) bräche das Ziehen ab. Für unseren Zeiger wird das Einfangen einfach übersprungen.
const PAD_ZEIGER_ID = 4711;
for (const name of ['setPointerCapture', 'releasePointerCapture']) {
  const orig = Element.prototype[name];
  Element.prototype[name] = function (id) { if (id !== PAD_ZEIGER_ID) return orig.call(this, id); };
}
// Nächster Vorfahr, der in dieser Richtung scrollen kann (y: senkrecht, sonst waagrecht)
const scrollbarIn = (e, senkrecht, richtung) => {
  for (let s = e; s && s !== document.documentElement; s = s.parentElement) {
    if (s === document.body) break;
    const st = getComputedStyle(s);
    if (senkrecht && /(auto|scroll)/.test(st.overflowY) && s.scrollHeight > s.clientHeight + 2
      && (richtung > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 1 : s.scrollTop > 0)) return s;
    if (!senkrecht && /(auto|scroll)/.test(st.overflowX) && s.scrollWidth > s.clientWidth + 2
      && (richtung > 0 ? s.scrollLeft + s.clientWidth < s.scrollWidth - 1 : s.scrollLeft > 0)) return s;
  }
  return document.scrollingElement;
};

// Der vorausgewählte Hauptknopf in einem Bereich: zuerst der große, sonst irgendein Hauptknopf – nur sichtbare, aktive.
// Leertaste und ✕ (ohne eigene Auswahl) drücken ihn, damit man sich von Kampf zu Kampf durchklicken kann.
export function hauptknopfIn(bereich) {
  const liste = [...bereich.querySelectorAll('button.primaer:not([disabled])')].filter((e) => sichtbar(e) && !e.closest('.pad-aus'));
  return liste.find((e) => e.matches('.gross')) || liste[0] || null;
}

export class PadMenue {
  constructor(app) {
    this.app = app;
    this.fokus = null;      // vom Controller gewähltes Element
    this.letzterOrt = null; // Mitte des zuletzt gewählten Elements – falls es beim Neuzeichnen verschwindet
    this.bearbeiten = null; // Auswahlfeld oder Regler, dessen Wert gerade geändert wird
    this.halteRichtung = null;
    this.halteZeit = 0;
    this.zeit = performance.now();
    // Freier Zeiger (rechter Stick)
    this.zeiger = null;     // { x, y } in Fensterkoordinaten, null = ausgeblendet
    this.zeigerEl = null;
    this.ueber = null;      // Element unter dem Zeiger (für Hover)
    this.ziehen = null;     // { ziel, x0, y0, weg } solange ✕ mit Zeiger gehalten wird
    // Sobald die Maus benutzt wird, verschwinden Controller-Rahmen und Zeiger. Unsere eigenen
    // nachgestellten Mausereignisse sind isTrusted = false und zählen nicht.
    addEventListener('mousemove', (e) => {
      if (e.isTrusted && Math.abs(e.movementX) + Math.abs(e.movementY) > 2) { this.rahmenWeg(); this.zeigerWeg(); }
    }, { passive: true });
  }

  rahmenWeg() {
    this.fokus?.classList.remove('pad-fokus');
    this.bearbeiten?.classList.remove('pad-bearbeiten');
    this.fokus = this.bearbeiten = null;
  }

  // ---------- Freier Zeiger ----------
  zeigerZeigen() {
    if (!this.zeigerEl) {
      this.zeigerEl = document.createElement('div');
      this.zeigerEl.className = 'pad-zeiger';
      this.zeigerEl.setAttribute('aria-hidden', 'true');
    }
    if (!this.zeigerEl.isConnected) document.body.append(this.zeigerEl);
    if (!this.zeiger) {
      // Startet dort, wo gerade die Auswahl ist – sonst in der Mitte
      const r = this.fokus?.isConnected ? this.fokus.getBoundingClientRect() : null;
      this.zeiger = r ? mitte(r) : { x: innerWidth / 2, y: innerHeight / 2 };
      this.rahmenWeg();
    }
    this.zeigerEl.hidden = false;
  }

  zeigerWeg() {
    if (this.ziehen) this.loslassen(true);
    this.zeiger = null;
    if (this.zeigerEl) this.zeigerEl.hidden = true;
    this.hover(null);
  }

  // Was unter dem Zeiger liegt – der Zeiger selbst lässt Klicks durch (pointer-events: none)
  unterZeiger() {
    const e = this.zeiger && document.elementFromPoint(this.zeiger.x, this.zeiger.y);
    return e && e !== this.zeigerEl ? e : null;
  }

  maus(typ, ziel, extra = {}) {
    if (!ziel) return;
    const opt = { bubbles: true, cancelable: true, composed: true, clientX: this.zeiger.x, clientY: this.zeiger.y, view: window, button: 0, buttons: typ.endsWith('down') || typ.endsWith('move') && this.ziehen ? 1 : 0, ...extra };
    if (typ.startsWith('pointer')) ziel.dispatchEvent(new PointerEvent(typ, { ...opt, pointerId: PAD_ZEIGER_ID, pointerType: 'mouse', isPrimary: true }));
    else ziel.dispatchEvent(new MouseEvent(typ, opt));
  }

  hover(e) {
    if (e === this.ueber) return;
    const alt = this.ueber;
    this.ueber = e;
    if (alt?.isConnected) { alt.classList.remove('pad-ueber'); if (this.zeiger) { this.maus('pointerout', alt); this.maus('mouseout', alt); } }
    if (e) {
      const ziel = e.closest(FOKUSSIERBAR);
      if (ziel && !ziel.closest('.pad-aus')) ziel.classList.add('pad-ueber');
      this.maus('pointerover', e); this.maus('mouseover', e);
    }
    // Ehemals markierte Ziele aufräumen, falls das Element unter dem Zeiger ein Kind war
    for (const x of document.querySelectorAll('.pad-ueber')) if (!e || !x.contains(e)) x.classList.remove('pad-ueber');
  }

  // ✕ gedrückt mit Zeiger: Auswahlfelder/Regler wie gewohnt, Textfelder fokussieren, sonst Maus drücken (für Ziehen)
  drueckenAmZeiger() {
    const e = this.unterZeiger();
    if (!e) return;
    const ziel = e.closest(FOKUSSIERBAR);
    if (ziel && (ziel.tagName === 'SELECT' || ziel.tagName === 'TEXTAREA' || ziel.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'color', 'file'].includes(ziel.type))) {
      this.waehle(ziel);
      this.druecke(ziel);
      return;
    }
    this.ziehen = { ziel: e, klick: ziel || e, x0: this.zeiger.x, y0: this.zeiger.y, weg: 0 };
    this.maus('pointerdown', e);
    this.maus('mousedown', e);
  }

  // ✕ losgelassen: Maus loslassen; kaum bewegt = Klick
  loslassen(abbruch = false) {
    const z = this.ziehen;
    if (!z) return;
    this.ziehen = null;
    // Wie bei einer echten Maus mit eingefangenem Zeiger: Das Loslassen geht an das Element, auf dem das Ziehen begann
    this.maus('pointerup', z.ziel);
    this.maus('mouseup', z.ziel);
    if (abbruch || z.weg > KLICK_WEG || !z.klick.isConnected) return;
    this.letzterOrt = { ...this.zeiger };
    z.klick.click();
  }

  // Liste unter dem Zeiger weiterschieben: Kommt der Zeiger an ihren Rand, bleibt er dort stehen und schiebt die Liste,
  // bis sie am Ende ist – erst dann fährt er über den Rand hinaus. Liefert die (ggf. festgehaltene) neue Position.
  randScrollen(x, y, sx, sy, dt) {
    const e = this.unterZeiger();
    if (!e) return { x, y };
    for (const [senkrecht, d] of [[true, sy], [false, sx]]) {
      if (!d) continue;
      const s = scrollbarIn(e, senkrecht, d);
      const ganz = s === document.scrollingElement;
      if (ganz && (senkrecht ? s.scrollHeight <= innerHeight + 2 : s.scrollWidth <= innerWidth + 2)) continue;
      const r = ganz ? { top: 0, left: 0, bottom: innerHeight, right: innerWidth } : s.getBoundingClientRect();
      const neu = senkrecht ? y : x;
      const rand = senkrecht ? (d > 0 ? r.bottom - RAND_SCROLL : r.top + RAND_SCROLL) : (d > 0 ? r.right - RAND_SCROLL : r.left + RAND_SCROLL);
      if (d > 0 ? neu < rand : neu > rand) continue;
      // Am Rand: Zeiger festhalten, Liste mit Stick-Tempo schieben
      const tempo = (250 + 1100 * Math.abs(d)) * Math.abs(d) * dt * Math.sign(d);
      s.scrollBy(senkrecht ? { top: tempo } : { left: tempo });
      if (senkrecht) y = rand; else x = rand;
    }
    return { x, y };
  }

  zeigerUpdate(p, dt) {
    const mag = Math.hypot(p.rx, p.ry);
    if (mag > 0) {
      this.zeigerZeigen();
      // Quadratische Kurve: leichtes Antippen fürs Zielen, voller Ausschlag zum Durchqueren
      const v = ZEIGER_TEMPO * mag;
      const dx = p.rx * v * dt, dy = p.ry * v * dt;
      let x = Math.min(innerWidth - 2, Math.max(1, this.zeiger.x + dx)), y = Math.min(innerHeight - 2, Math.max(1, this.zeiger.y + dy));
      if (!this.ziehen) ({ x, y } = this.randScrollen(x, y, p.rx, p.ry, dt));
      const bewegt = Math.hypot(x - this.zeiger.x, y - this.zeiger.y);
      this.zeiger.x = x; this.zeiger.y = y;
      if (this.ziehen) {
        this.ziehen.weg += bewegt;
        this.maus('pointermove', this.ziehen.ziel, { movementX: dx, movementY: dy });
        this.maus('mousemove', this.ziehen.ziel, { movementX: dx, movementY: dy });
      }
    }
    if (!this.zeiger) return;
    this.zeigerEl.style.transform = `translate(${this.zeiger.x}px, ${this.zeiger.y}px)`;
    this.zeigerEl.classList.toggle('drueckt', !!this.ziehen);
    if (!this.ziehen) this.hover(this.unterZeiger());
  }

  // Bereich, in dem gewählt wird: das oberste offene Fenster, sonst die ganze Seite
  bereich() {
    const offen = [...document.querySelectorAll(FENSTER)].filter(sichtbar);
    return offen[offen.length - 1] || document.body;
  }

  kandidaten() {
    const b = this.bereich();
    return [...b.querySelectorAll(FOKUSSIERBAR)].filter((e) => sichtbar(e) && !e.closest('.pad-aus'));
  }

  waehle(e) {
    if (!e) return;
    const alt = this.fokus;
    alt?.classList.remove('pad-fokus');
    this.fokus = e;
    e.classList.add('pad-fokus');
    try { e.focus({ preventScroll: true }); } catch { /* nicht fokussierbar – der Rahmen reicht */ }
    // Hat der Browser den Fokus nicht wirklich versetzt (Fenster nicht vorn, Element nicht fokussierbar), bekommen die
    // Elemente das Ereignis trotzdem: Vorschauen und Einzelheiten hängen daran und sollen der Auswahl folgen.
    if (document.activeElement !== e || !document.hasFocus()) {
      if (alt?.isConnected && alt !== e) alt.dispatchEvent(new FocusEvent('blur'));
      e.dispatchEvent(new FocusEvent('focus'));
    }
    e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    this.letzterOrt = mitte(e.getBoundingClientRect());
  }

  // Startpunkt: der Hauptknopf im sichtbaren Bereich, sonst das Element nahe der letzten Stelle, sonst das erste
  startElement(liste) {
    if (this.letzterOrt) {
      let best = null, bd = Infinity;
      for (const e of liste) {
        const m = mitte(e.getBoundingClientRect()), d = Math.hypot(m.x - this.letzterOrt.x, m.y - this.letzterOrt.y);
        if (d < bd) { bd = d; best = e; }
      }
      if (best && bd < 160) return best;
    }
    const innen = liste.filter((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
    return innen.find((e) => e.matches('button.primaer')) || innen.find((e) => !e.closest('header, nav')) || liste[0];
  }

  // Nachfolger eines verschwundenen Elements: gleiche Art, nahe der alten Stelle, gleicher Text bevorzugt
  wiederfinden(alt) {
    if (!this.letzterOrt) return null;
    let best = null, bd = Infinity;
    for (const e of this.kandidaten()) {
      if (e.tagName !== alt.tagName) continue;
      const m = mitte(e.getBoundingClientRect());
      const d = Math.hypot(m.x - this.letzterOrt.x, m.y - this.letzterOrt.y) - (e.textContent === alt.textContent ? 40 : 0);
      if (d < bd) { bd = d; best = e; }
    }
    return bd < 80 ? best : null;
  }

  // Nächstes Element in Blickrichtung: nah in Laufrichtung zählt, seitlicher Versatz zählt doppelt
  bewege(dx, dy) {
    const liste = this.kandidaten();
    if (!liste.length) return;
    if (!this.fokus || !liste.includes(this.fokus)) return this.waehle(this.startElement(liste));
    const a = this.fokus.getBoundingClientRect(), am = mitte(a);
    let best = null, bestWert = Infinity;
    for (const e of liste) {
      if (e === this.fokus || this.fokus.contains(e) || e.contains(this.fokus)) continue;
      const r = e.getBoundingClientRect(), m = mitte(r);
      // Abstand von Kante zu Kante in Laufrichtung, Versatz quer dazu
      const vor = dx ? (dx > 0 ? r.left - a.right : a.left - r.right) : (dy > 0 ? r.top - a.bottom : a.top - r.bottom);
      const mvor = dx ? (m.x - am.x) * dx : (m.y - am.y) * dy;
      if (mvor <= 2 || vor < -Math.min(a.width, a.height) * 0.5) continue;
      const quer = dx ? Math.max(0, Math.abs(m.y - am.y) - (a.height + r.height) / 2 * 0.5) : Math.max(0, Math.abs(m.x - am.x) - (a.width + r.width) / 2 * 0.5);
      const wert = Math.max(0, vor) + quer * 2.5 + (dx ? Math.abs(m.y - am.y) * 0.2 : Math.abs(m.x - am.x) * 0.1);
      if (wert < bestWert) { bestWert = wert; best = e; }
    }
    if (best) this.waehle(best);
    else if (dy) this.scrolle(dy * 140); // nichts mehr da: Seite weiterschieben
  }

  scrolle(px, dx = 0) {
    let s = this.fokus?.parentElement || this.bereich();
    while (s && s !== document.body) {
      const st = getComputedStyle(s);
      if ((px && /(auto|scroll)/.test(st.overflowY) && s.scrollHeight > s.clientHeight + 2)
        || (dx && /(auto|scroll)/.test(st.overflowX) && s.scrollWidth > s.clientWidth + 2)) break;
      s = s.parentElement;
    }
    (s && s !== document.body ? s : document.scrollingElement).scrollBy({ top: px, left: dx });
  }

  // Wert im Auswahlfeld / Regler ändern
  aendere(e, schritt) {
    if (e.tagName === 'SELECT') {
      const opt = [...e.options];
      let i = e.selectedIndex;
      do { i += schritt; } while (opt[i]?.disabled);
      if (i < 0 || i >= opt.length) return;
      e.selectedIndex = i;
    } else {
      const alt = e.value;
      if (schritt > 0) e.stepUp(); else e.stepDown();
      if (e.value === alt) return;
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }
    e.dispatchEvent(new Event('change', { bubbles: true }));
  }

  druecke(e) {
    // Lagefeld (Designabteilung): ✕ hinein, dann verschieben Stick und Steuerkreuz das Teil, ✕ oder ○ wieder heraus
    if (e.classList.contains('lagefeld') || e.tagName === 'SELECT' || (e.tagName === 'INPUT' && ['range', 'number'].includes(e.type))) {
      this.bearbeiten = e;
      e.classList.add('pad-bearbeiten');
      return;
    }
    if (e.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'color', 'file'].includes(e.type) || e.tagName === 'TEXTAREA') { e.focus(); return; }
    this.letzterOrt = mitte(e.getBoundingClientRect());
    e.click();
  }

  // ○: Fenster schließen oder einen Schritt zurück
  zurueck() {
    // Zuerst das Kleinste: ein angehefteter Info-Zettel, dann eine umgeblätterte Karte im Hauptmenü
    if (infoZu()) return true;
    const karte = document.querySelector('.hm-karte.offen .hm-info');
    if (karte && sichtbar(karte)) { karte.click(); return true; }
    // Garage: ○ führt von einer Werkbank (Panzerung, Deko, Hangar) zurück ins Lager
    const regal = document.querySelector('#view-garage.aktiv .werkbank-zurueck');
    if (regal && sichtbar(regal) && this.bereich() === document.body) { regal.click(); return true; }
    const b = this.bereich();
    if (b !== document.body) {
      // Der Tooltip-Text liegt nach dem ersten Kontakt in data-tipp statt in title (src/tipp.js)
      // Tastenfelder der Steuerungstafel zeigen selbst „✕“ – die sind kein Schließen-Knopf
      const knopf = [...b.querySelectorAll('button:not(.beleg-feld)')].filter(sichtbar).find((k) => /schlie(ß|ss)en|abbrechen|später|zurück|×|✕/i.test(k.textContent + (k.title || '') + (k.dataset.tipp || '') + (k.getAttribute('aria-label') || '')));
      if (knopf) { knopf.click(); return true; }
      if (b.id === 'musik-pult') { document.getElementById('musik-pult-knopf')?.click(); return true; }
      if (b.classList.contains('modal-wrap')) { b.remove(); return true; }
    }
    // Offene Klappe zu
    const klappe = this.fokus?.closest('details[open]');
    if (klappe) { klappe.open = false; this.waehle(klappe.querySelector('summary')); return true; }
    return false;
  }

  // Reiter oben wechseln
  reiter(schritt) {
    const reiter = [...document.querySelectorAll('nav [data-tab]')].filter(sichtbar);
    if (!reiter.length) return;
    const i = Math.max(0, reiter.findIndex((t) => t.classList.contains('aktiv')));
    const neu = reiter[(i + schritt + reiter.length) % reiter.length];
    this.rahmenWeg();
    this.letzterOrt = null;
    neu.click();
  }

  // Einmal pro Bild, nur außerhalb des Kampfes. zurueckSonst: was ○ tun soll, wenn kein Fenster offen ist
  // hauptknopf: ✕ ohne Auswahl drückt sofort den Hauptknopf (in der Arena: „Kampf“, „Nochmal“)
  update(p, zurueckSonst, hauptknopf = false) {
    const jetzt = performance.now(), dt = Math.min(0.1, (jetzt - this.zeit) / 1000);
    this.zeit = jetzt;
    const K = KNOPF;
    // Richtung aus Steuerkreuz oder linkem Stick
    let rx = (p.an(K.rechts) ? 1 : 0) - (p.an(K.links) ? 1 : 0), ry = (p.an(K.runter) ? 1 : 0) - (p.an(K.hoch) ? 1 : 0);
    if (!rx && !ry && Math.hypot(p.lx, p.ly) > 0.5) {
      if (Math.abs(p.lx) > Math.abs(p.ly)) rx = Math.sign(p.lx); else ry = Math.sign(p.ly);
    }
    const richtung = rx || ry ? `${rx},${ry}` : null;
    let schritt = false;
    if (richtung !== this.halteRichtung) { this.halteRichtung = richtung; this.halteZeit = ERSTE_WIEDERHOLUNG; schritt = !!richtung; }
    else if (richtung) { this.halteZeit -= dt; if (this.halteZeit <= 0) { this.halteZeit = WIEDERHOLUNG; schritt = true; } }
    // Steuerkreuz übernimmt wieder: Zeiger weg, die Auswahl springt zum Knopf, auf dem er stand
    if (schritt && this.zeiger && !this.bearbeiten) {
      const unter = this.unterZeiger()?.closest(FOKUSSIERBAR);
      this.letzterOrt = { ...this.zeiger };
      this.zeigerWeg();
      if (unter && this.kandidaten().includes(unter)) { this.waehle(unter); schritt = false; }
    }
    this.zeigerUpdate(p, dt);

    if (this.fokus?.isConnected) this.letzterOrt = mitte(this.fokus.getBoundingClientRect());
    // Das Menü zeichnet sich nach einem Klick oder einer Änderung oft neu – dann das neue Element an derselben Stelle nehmen
    if (this.fokus && !this.fokus.isConnected) {
      const alt = this.fokus, neu = this.wiederfinden(alt);
      this.fokus = null;
      if (neu) this.waehle(neu);
      if (this.bearbeiten === alt) {
        this.bearbeiten = neu && (['SELECT', 'INPUT'].includes(neu.tagName) || neu.classList.contains('lagefeld')) ? neu : null;
        this.bearbeiten?.classList.add('pad-bearbeiten');
      }
    }
    // Bearbeiten-Modus: Richtung ändert den Wert
    if (this.bearbeiten && (!this.bearbeiten.isConnected || !sichtbar(this.bearbeiten))) this.bearbeiten = null;
    // Rahmen immer passend halten – das Menü setzt beim Neuzeichnen manchmal Klassen neu
    if (this.fokus && !this.fokus.classList.contains('pad-fokus')) this.fokus.classList.add('pad-fokus');
    if (this.bearbeiten && !this.bearbeiten.classList.contains('pad-bearbeiten')) this.bearbeiten.classList.add('pad-bearbeiten');
    if (this.bearbeiten) {
      const e = this.bearbeiten;
      // Wie lange dieselbe Richtung schon gehalten wird: Regler laufen dann schneller, statt 600 Schritte einzeln zu ticken
      if (!richtung) this.halteSchritte = 0; else if (schritt) this.halteSchritte = (this.halteSchritte || 0) + 1;
      if (e.classList.contains('lagefeld')) {
        // Stick: stufenlos, je weiter desto schneller. Steuerkreuz: feine Schritte.
        const sx = Math.abs(p.lx) > 0.18 ? p.lx : 0, sy = Math.abs(p.ly) > 0.18 ? p.ly : 0;
        const kreuz = (p.an(K.rechts) || p.an(K.links) || p.an(K.hoch) || p.an(K.runter));
        if (!kreuz && (sx || sy)) e.dispatchEvent(new CustomEvent('pad-schub', { detail: { dx: sx * Math.abs(sx) * 0.9 * dt, dy: sy * Math.abs(sy) * 0.9 * dt } }));
        else if (kreuz && schritt) e.dispatchEvent(new CustomEvent('pad-schub', { detail: { dx: rx * 0.02, dy: ry * 0.02 } }));
      } else if (schritt) {
        const mal = e.tagName === 'SELECT' ? 1 : this.halteSchritte > 22 ? 10 : this.halteSchritte > 9 ? 4 : 1;
        for (let n = 0; n < mal; n++) this.aendere(e, e.tagName === 'SELECT' ? (rx || ry) : (rx || -ry));
      }
      if (p.neu(K.kreuz) || p.neu(K.kreis)) {
        e.classList.remove('pad-bearbeiten');
        if (e.classList.contains('lagefeld')) e.dispatchEvent(new CustomEvent('pad-fertig'));
        this.bearbeiten = null;
      }
      return;
    }

    if (schritt) this.bewege(rx, ry);
    // L2/R2 scrollen – unter dem Zeiger, sonst um die Auswahl
    const rollen = p.r2 - p.l2;
    if (Math.abs(rollen) > 0.05) {
      const px = rollen * Math.abs(rollen) * 1400 * dt;
      if (this.zeiger) { const e = this.unterZeiger(); (e ? scrollbarIn(e, true, px) : document.scrollingElement).scrollBy({ top: px }); } else this.scrolle(px);
    }
    if (p.neu(K.l1)) this.reiter(-1);
    if (p.neu(K.r1)) this.reiter(1);
    // ✕ mit Zeiger: drücken beim Runterdrücken, Klick oder Ende des Ziehens beim Loslassen
    if (this.zeiger) {
      if (p.neu(K.kreuz) || p.neu(K.r3)) this.drueckenAmZeiger();
      else if (this.ziehen && !p.an(K.kreuz) && !p.an(K.r3)) this.loslassen();
      if (p.neu(K.kreis) && !this.zurueck()) zurueckSonst?.();
      return;
    }
    if (p.neu(K.kreuz)) {
      const liste = this.kandidaten();
      if (!this.fokus || !liste.includes(this.fokus)) {
        // Noch nichts gewählt: ✕ drückt den Hauptknopf, wie bisher
        const haupt = hauptknopfIn(this.bereich());
        if (haupt && hauptknopf) this.druecke(haupt); else this.waehle(this.startElement(liste));
      } else this.druecke(this.fokus);
    }
    if (p.neu(K.kreis) && !this.zurueck()) zurueckSonst?.();
  }
}
