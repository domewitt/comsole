// Eigene Tooltips statt der Browser-Tooltips: Sie erscheinen sofort statt nach einer Sekunde, sehen aus wie der Rest
// des Spiels, kommen auch bei Tastatur-Fokus und beim Controller – und zeigen bei mehreren Zeilen die erste als Titel.
// Jedes Element mit title-Attribut bekommt sie von selbst: Beim ersten Kontakt wandert der Text nach data-tipp,
// damit der Browser nicht zusätzlich seinen eigenen Tooltip zeigt.
import { el } from './ui.js';

const WARTEN = 320;   // ms bis zum ersten Tooltip
const WARM = 500;     // so lange danach erscheint der nächste sofort (man „liest sich durch“)

export function tippStart() {
  const box = el('div', { class: 'tipp versteckt', role: 'tooltip' });
  document.body.append(box);
  let ziel = null, uhr = 0, zuletztWeg = 0, padAlt = null;

  // Text holen und dabei title → data-tipp umziehen
  const textVon = (e) => {
    const t = e.getAttribute('title');
    if (t !== null) {
      e.removeAttribute('title');
      if (t.trim()) e.setAttribute('data-tipp', t); else e.removeAttribute('data-tipp');
      // ohne sichtbaren Text braucht das Element weiter einen Namen für Vorlesehilfen
      if (t.trim() && !e.getAttribute('aria-label') && !e.textContent.trim()) e.setAttribute('aria-label', t.split('\n')[0]);
    }
    return e.getAttribute('data-tipp') || '';
  };
  const finde = (start) => {
    for (let e = start instanceof Element ? start : null; e && e !== document.body; e = e.parentElement) {
      if (e.hasAttribute('title') || e.hasAttribute('data-tipp')) { if (textVon(e)) return e; }
    }
    return null;
  };

  const weg = () => {
    clearTimeout(uhr);
    if (ziel && !box.classList.contains('versteckt')) zuletztWeg = performance.now();
    ziel = null;
    box.classList.add('versteckt');
  };
  const zeigen = (e) => {
    const text = textVon(e);
    // offene Info-Zettel und die Hover-Karte der Garage erklären schon selbst
    if (!text || !e.isConnected || e.getAttribute('aria-expanded') === 'true') return weg();
    const zeilen = text.split('\n').map((z) => z.trim()).filter(Boolean);
    box.replaceChildren(...zeilen.map((z, i) => el(i === 0 && zeilen.length > 1 ? 'b' : 'span', {}, z)));
    box.classList.remove('versteckt', 'unten');
    const k = e.getBoundingClientRect(), b = box.offsetWidth, h = box.offsetHeight, rand = 8;
    const oben = k.top - h - 9 >= rand;
    const x = Math.max(rand, Math.min(window.innerWidth - b - rand, k.left + k.width / 2 - b / 2));
    box.classList.toggle('unten', !oben);
    box.style.left = `${x}px`;
    box.style.top = `${oben ? k.top - h - 9 : Math.min(window.innerHeight - h - rand, k.bottom + 9)}px`;
    // Die kleine Spitze zeigt auf die Mitte des Elements, auch wenn der Kasten am Fensterrand verschoben ist
    box.style.setProperty('--spitze', `${Math.max(10, Math.min(b - 10, k.left + k.width / 2 - x))}px`);
  };
  const plane = (e, sofort = false) => {
    if (e === ziel) return;
    clearTimeout(uhr);
    ziel = e;
    box.classList.add('versteckt');
    if (sofort || performance.now() - zuletztWeg < WARM) zeigen(e);
    else uhr = setTimeout(() => { if (ziel === e) zeigen(e); }, WARTEN);
  };

  document.addEventListener('pointerover', (ev) => {
    if (ev.pointerType === 'touch') return;
    const e = finde(ev.target);
    if (e) plane(e); else if (ziel) weg();
  }, true);
  document.addEventListener('pointerout', (ev) => { if (ziel && !ziel.contains(ev.relatedTarget)) weg(); }, true);
  document.addEventListener('pointerdown', weg, true);
  document.addEventListener('keydown', (ev) => { if (ev.key !== 'Tab' && ev.key !== 'Shift') weg(); }, true);
  window.addEventListener('scroll', weg, true);
  window.addEventListener('blur', weg);
  // Tastatur: Tooltip zum fokussierten Element, aber nur bei sichtbarem Fokus (also nicht nach einem Mausklick)
  document.addEventListener('focusin', (ev) => {
    const e = finde(ev.target);
    if (e && ev.target.matches?.(':focus-visible')) plane(e, true);
  });
  document.addEventListener('focusout', weg);
  // Controller: Das Menü markiert seine Auswahl mit .pad-fokus – dem folgt der Tooltip
  setInterval(() => {
    const pad = document.querySelector('.pad-fokus');
    if (pad === padAlt) { if (ziel && !ziel.isConnected) weg(); return; }
    padAlt = pad;
    const e = pad && finde(pad);
    if (e) plane(e, true); else if (ziel && !ziel.matches(':hover')) weg();
  }, 200);
}
