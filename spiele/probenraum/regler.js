/* Probenraum: Lautstärke-Regler. Ein Baustein ohne Bezug zur Seite, läuft auch in anderen Karten.
   Gespeichert wird ein Wert in Prozent von 0 bis 200, 100 ist normal und liegt in der Mitte.
   Regler.wert(x) macht aus allem einen gültigen Wert, Regler.faktor(x) daraus den Verstärkungsfaktor,
   Regler.baue({ name, bei }) das Bedienelement: { el, setze(wert, gesperrt) }; bei(wert, fertig) meldet jede Änderung. */
'use strict';
const Regler = (() => {
const MAX = 200, STUFE = 5, NORMAL = 100;
const wert = (x) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(Math.max(0, Math.min(MAX, x)) / STUFE) * STUFE : NORMAL);
// Unter 100 fällt es wie an einem Mischpult: 50 % klingt etwa halb so laut (−10 dB). 200 % sind +6 dB, mehr fängt die Schlussstufe nicht sauber ab
const faktor = (x) => { const w = wert(x) / 100; return w <= 1 ? w ** 1.66 : w; };
function baue({ name, bei }) {
  const el = document.createElement('div'), zug = document.createElement('div'), fuell = document.createElement('i'), zurueck = document.createElement('button'); let w = NORMAL, griff = null;
  el.className = 'pegel'; zug.className = 'schieber'; zug.tabIndex = 0; zurueck.className = 'zurueck'; zug.append(fuell); el.append(zug, zurueck);
  for (const [k, v] of [['role', 'slider'], ['aria-label', name + ': Lautstärke'], ['aria-valuemin', 0], ['aria-valuemax', MAX]]) zug.setAttribute(k, v);
  const zeige = () => { fuell.style.width = `calc(${w / MAX * 100}% + ${4 - 4 * w / MAX}px)`; zug.setAttribute('aria-valuenow', w); zug.setAttribute('aria-valuetext', w + ' %'); zurueck.textContent = w + ' %'; zurueck.classList.toggle('anders', w !== NORMAL); zurueck.setAttribute('aria-label', w === NORMAL ? `${name}: Lautstärke normal` : `${name}: Lautstärke ${w} %, zurück auf 100`); };
  const nimm = (x, fertig = true) => { x = wert(x); if (el.classList.contains('gesperrt')) return; const neu = x !== w; w = x; if (neu) zeige(); if (neu || fertig) bei(w, fertig); };
  const stelle = (e) => { const r = zug.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * MAX; return Math.abs(x - NORMAL) < 7 ? NORMAL : x; };   // in der Mitte rastet er ein
  zug.onpointerdown = (e) => { if (e.button) return; griff = { x: e.clientX, id: e.pointerId, zieht: e.pointerType === 'mouse' }; zug.setPointerCapture(e.pointerId); if (griff.zieht) nimm(stelle(e), false); };
  // Mit dem Finger erst ab ein paar Pixeln zur Seite: Wer nur scrollt, verstellt nichts
  zug.onpointermove = (e) => { if (!griff || griff.id !== e.pointerId) return; if (Math.abs(e.clientX - griff.x) > 4) griff.zieht = true; if (griff.zieht) nimm(stelle(e), false); };
  zug.onpointerup = (e) => { if (!griff || griff.id !== e.pointerId) return; griff = null; nimm(stelle(e)); };
  zug.onpointercancel = () => { if (griff?.zieht) nimm(w); griff = null; };
  zug.ondblclick = () => nimm(NORMAL); zurueck.onclick = () => { nimm(NORMAL); };
  zug.schiebe = (d) => nimm(w + d * STUFE); zug.normal = () => nimm(NORMAL);   // für Tasten und Controller
  zeige(); return { el, setze(x, gesperrt = '') { if (!griff) { w = wert(x); zeige(); } el.classList.toggle('gesperrt', !!gesperrt); el.title = gesperrt; zug.tabIndex = gesperrt ? -1 : 0; zurueck.disabled = !!gesperrt; } };
}
return { MAX, STUFE, NORMAL, wert, faktor, baue };
})();
if (typeof module !== 'undefined') module.exports = Regler;
