// Scrollposition halten: Viele Ansichten bauen sich nach einem Klick ganz neu auf (innerHTML = '' bzw. neue Elemente).
// Dabei geht die Scrollposition verloren – der neue Container steht oben, oder der alte wird beim Leeren auf 0 geklemmt.
// Statt jede Ansicht einzeln zu flicken, merkt sich dieses Modul bei jeder Eingabe (Klick, Auswahl, Taste, Controller-✕,
// der intern auch nur klickt), wie weit die scrollbaren Bereiche gerollt sind, und stellt sie in den Bildern danach wieder
// her, falls sie nach oben gesprungen sind. Wiedergefunden wird ein neu gebauter Bereich über seinen Platz im Dokument
// (Klassen bis zum nächsten Vorfahren mit id).
//
// Gewolltes Rollen bleibt unangetastet: Ruft der Code selbst scrollIntoView, scrollTo, scrollBy oder setzt scrollTop
// (z. B. der Controller, der die Auswahl ins Bild holt), gilt der Bereich als „absichtlich bewegt“ und wird in Ruhe
// gelassen. Rollt der Spieler selbst (Mausrad, Wischen, Bildtasten), endet das Halten sofort.

const HALTEN_MS = 700;           // so lange nach der Eingabe wird nachgesehen (auch Neuaufbau im nächsten Bild)
const MIN_SPRUNG = 4;            // kleinere Abweichungen sind keine Sprünge
// Zustandsklassen, die beim Neuaufbau wechseln dürfen, ohne dass es ein anderer Bereich wäre
const ZUSTAND = new Set(['aktiv', 'offen', 'gewaehlt', 'pad-fokus', 'pad-bearbeiten', 'hell', 'eintritt', 'versteckt', 'leer',
  'design', 'gruppen', 'lagerregal', 'drueckt', 'mit-zuletzt']);

const bekannte = new Set();      // Bereiche, die schon einmal gerollt wurden (nur diese können springen)
let halten = null;               // { bis, eintraege: Map(schluessel → { top, left }), absichtlich: Set(schluessel) }
let selbst = false;              // unsere eigene Wiederherstellung zählt nicht als „absichtlich“

const sichtbar = (e) => e.isConnected && e.getClientRects().length > 0;

// Schlüssel eines Bereichs: Kette aus Tag und festen Klassen bis zum nächsten Vorfahren mit id, als CSS-Auswahl
function schluessel(e) {
  if (e === document.scrollingElement || e === document.documentElement || e === document.body) return ':root';
  const teile = [];
  for (let x = e; x && x !== document.body && x !== document.documentElement; x = x.parentElement) {
    if (x.id) { teile.unshift(`#${CSS.escape(x.id)}`); break; }
    const kl = [...x.classList].filter((k) => !ZUSTAND.has(k)).map((k) => `.${CSS.escape(k)}`).join('');
    teile.unshift(x.tagName.toLowerCase() + kl);
  }
  return teile.join(' > ');
}

function finde(sch) {
  if (sch === ':root') return document.scrollingElement;
  try {
    for (const e of document.querySelectorAll(sch)) if (sichtbar(e)) return e;
  } catch { /* ungültige Auswahl – dann eben nicht */ }
  return null;
}

// Vor dem Klick: alle gerollten, sichtbaren Bereiche merken
function merken() {
  const jetzt = performance.now();
  if (!halten || jetzt > halten.bis) halten = { bis: 0, eintraege: new Map(), absichtlich: new Set() };
  halten.bis = jetzt + HALTEN_MS;
  for (const e of [...bekannte]) {
    if (!e.isConnected) { bekannte.delete(e); continue; }
    if (!sichtbar(e) || (e.scrollTop < 1 && e.scrollLeft < 1)) continue;
    const sch = schluessel(e);
    // Schon gemerkt (z. B. pointerdown vor click): den früheren Wert behalten – der ist vor jedem Neuaufbau entstanden
    if (!halten.eintraege.has(sch)) halten.eintraege.set(sch, { top: e.scrollTop, left: e.scrollLeft });
  }
  if (halten.eintraege.size) pruefenLassen();
}

let laeuft = false;
function pruefenLassen() {
  if (laeuft) return;
  laeuft = true;
  setTimeout(pruefen, 0);
  const bild = () => {
    pruefen();
    if (halten && performance.now() <= halten.bis) requestAnimationFrame(bild);
    else { laeuft = false; halten = null; }
  };
  requestAnimationFrame(bild);
}

function pruefen() {
  if (!halten) return;
  for (const [sch, pos] of halten.eintraege) {
    if (halten.absichtlich.has(sch)) continue;
    const e = finde(sch);
    if (!e) continue;
    const top = Math.min(pos.top, e.scrollHeight - e.clientHeight), left = Math.min(pos.left, e.scrollWidth - e.clientWidth);
    const dy = Math.abs(e.scrollTop - top) >= MIN_SPRUNG && e.scrollTop < top, dx = Math.abs(e.scrollLeft - left) >= MIN_SPRUNG && e.scrollLeft < left;
    if (!dy && !dx) continue;
    selbst = true;
    try {
      if (dy) e.scrollTop = top;
      if (dx) e.scrollLeft = left;
    } finally { selbst = false; }
    bekannte.add(e);
  }
}

function absichtlich(e, mitVorfahren) {
  if (selbst || !halten) return;
  for (let x = e; x; x = mitVorfahren ? x.parentElement : null) {
    halten.absichtlich.add(schluessel(x));
    if (x === document.documentElement) break;
  }
}

function abbrechen() { halten = null; }

// Gewolltes Rollen aus dem Code erkennen (Controller, „zur Auswahl springen“ usw.)
function einhaengen() {
  const P = Element.prototype;
  for (const name of ['scrollTo', 'scroll', 'scrollBy']) {
    const orig = P[name];
    if (orig) P[name] = function (...a) { absichtlich(this, false); return orig.apply(this, a); };
  }
  const sv = P.scrollIntoView;
  P.scrollIntoView = function (...a) { absichtlich(this.parentElement, true); return sv.apply(this, a); };
  for (const name of ['scrollTop', 'scrollLeft']) {
    const d = Object.getOwnPropertyDescriptor(P, name);
    if (!d?.set) continue;
    Object.defineProperty(P, name, { ...d, set(v) { if (v > 0) absichtlich(this, false); d.set.call(this, v); } });
  }
}

if (typeof window !== 'undefined' && !window.__scrollHalten) {
  window.__scrollHalten = true;
  einhaengen();
  // Welche Bereiche überhaupt rollen, lernt das Modul am scroll-Ereignis (es blubbert nicht, daher capture)
  addEventListener('scroll', (ev) => {
    const e = ev.target === document ? document.scrollingElement : ev.target;
    if (e instanceof Element) bekannte.add(e);
  }, { capture: true, passive: true });
  // Vor jeder Eingabe die Lage merken (capture: noch bevor die Ansicht neu gebaut wird)
  for (const typ of ['pointerdown', 'click', 'change', 'input']) addEventListener(typ, merken, { capture: true, passive: true });
  addEventListener('keydown', (ev) => {
    // Bildtasten und Pfeile rollen selbst – dann nichts zurückholen
    if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.key)) return abbrechen();
    if (ev.key === 'Enter' || ev.key === ' ') merken();
  }, { capture: true });
  addEventListener('wheel', abbrechen, { capture: true, passive: true });
  addEventListener('touchmove', abbrechen, { capture: true, passive: true });
}

export const scrollHalten = { merken, schluessel };
