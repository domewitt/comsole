// Steuerungstafel: zeigt die Belegung für Tastatur und Controller und lässt sie ändern.
// Ein Klick (oder ✕) auf ein Tastenfeld wartet auf die neue Taste bzw. den neuen Knopf – das Einfangen selbst
// macht die Arena (belegFangTaste / belegFangPad), weil dort Tastatur und Controller ankommen.
import { el, info } from './ui.js';
import { icon } from './icons.js';
import { AKTIONEN, tastenName, padKnopfName, zuruecksetzen, istStandard } from './belegung.js';

export function steuerTafel(A, { zurueck = null } = {}) {
  const box = el('div', { class: 'steuer-tafel' });
  const sp = () => A.app.spiel || {};

  const feld = (art, a) => {
    const wartet = A.belegWarten?.art === art && A.belegWarten.aktion === a.id;
    if (art === 'pad' && a.fahren) return el('kbd', { class: 'beleg-fest', title: 'Der Controller fährt mit Stick und Triggern' }, a.pad);
    const text = wartet ? (art === 'pad' ? 'Knopf …' : 'Taste …') : art === 'pad' ? padKnopfName(a.id) : tastenName(a.id);
    return el('button', {
      class: `beleg-feld ${wartet ? 'wartet' : ''}`,
      title: wartet ? (art === 'pad' ? 'Knopf am Controller drücken · Steuerkreuz bricht ab' : 'Taste drücken · Esc bricht ab') : `${a.name}: ${art === 'pad' ? 'Controller-Knopf' : 'Taste'} ändern`,
      onclick: () => { A.belegWarten = wartet ? null : { art, aktion: a.id }; A.steuerTafelnNeu(); },
    }, text);
  };

  const stickWahl = (wert, text, titel) => el('button', {
    class: `chip-knopf ${(sp().stick === 'rc') === (wert === 'rc') ? 'gewaehlt' : ''}`, title: titel,
    onclick: () => { if (A.app.spiel) { A.app.spiel.stick = wert; A.app.speichern(); } A.steuerTafelnNeu(); A.padHilfe?.classList.add('versteckt'); },
  }, text);

  // Tastatur fährt wie bisher mit Gas und Lenken (Standard) oder zeigt wie der Stick die Richtung
  const tastWahl = (wert, text, titel) => el('button', {
    class: `chip-knopf ${(sp().tastatur === 'richtung') === (wert === 'richtung') ? 'gewaehlt' : ''}`, title: titel,
    onclick: () => { if (A.app.spiel) { A.app.spiel.tastatur = wert; A.app.speichern(); } A.steuerTafelnNeu(); },
  }, text);

  box.zeichne = () => {
    box.replaceChildren(
      el('div', { class: 'beleg-kopf' },
        el('span'), el('b', {}, icon('steuerung', 14), 'Tastatur'), el('b', {}, icon('controller', 14), 'Controller')),
      el('div', { class: 'beleg-liste' },
        ...AKTIONEN.map((a) => el('div', { class: `beleg-zeile ${a.fahren ? 'fahren' : ''}` },
          el('span', { class: 'beleg-name' }, icon(a.icon, 14), a.name),
          feld('tasten', a), feld('pad', a)))),
      el('div', { class: 'beleg-stick' },
        el('span', {}, el('kbd', {}, 'WASD'), el('kbd', {}, '↑↓←→')),
        tastWahl('gas', 'Gas & Lenken', 'W/↑ = Gas, S/↓ = rückwärts, A/D bzw. ←/→ = lenken – aus Sicht des Bots (Standard)'),
        tastWahl('richtung', 'Richtung zeigen', 'Die Tasten zeigen auf dem Bildschirm dorthin, wo der Bot hinfahren soll (↑ = weg vom Betrachter, zwei Tasten = schräg) – er dreht sich selbst')),
      el('div', { class: 'beleg-stick' },
        el('span', {}, el('kbd', {}, 'L-Stick')),
        stickWahl('richtung', 'Richtung zeigen', 'Stick zeigt auf dem Bildschirm dorthin, wo der Bot hinfahren soll – er dreht sich selbst (Standard)'),
        stickWahl('rc', 'Gas & Lenken', 'Stick nach vorn = Gas, nach hinten = rückwärts, links/rechts = lenken – wie bei einer Fernsteuerung'),
        info([
          el('p', {}, 'Feld anklicken (oder mit ✕ wählen), dann die neue Taste bzw. den neuen Knopf drücken. Liegt sie schon auf einer anderen Aktion, tauschen die beiden.'),
          el('p', {}, 'Fest bleiben: Esc gibt auf, Enter/△ nimmt das Kino-Finish an, Rücktaste/○ lehnt ihn ab. Steuerkreuz und R2/L2 fahren auch mit dem Controller.'),
          el('p', {}, 'Zu zweit an einer Tastatur gilt die feste Aufteilung: Spieler 1 WASD, Spieler 2 Pfeile. Gas & Lenken oder Richtung zeigen gilt dann für beide.'),
        ], { titel: 'Steuerung' })),
      el('div', { class: 'beleg-aktionen' },
        el('button', { class: 'ghost klein', disabled: istStandard() ? '' : null, onclick: () => { zuruecksetzen(); A.belegWarten = null; A.steuerTafelnNeu(); } }, icon('rueckgaengig', 14), 'Standard'),
        zurueck ? el('button', { class: 'ghost klein', onclick: zurueck }, icon('zurueck', 14), 'Zurück') : null));
  };
  box.zeichne();
  return box;
}
