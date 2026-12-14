// Namens-Walze: der Kampfname für den eigenen Bot aus zwei Walzen (Deutsch oder Englisch), wie an einer Slotmaschine.
// „Zufall“ dreht beide Walzen, ▲/▼ stellt jede Walze einzeln ein (geht mit Maus, Tastatur und Controller),
// das Mausrad dreht die Walze, über der der Zeiger steht. Ergebnis: Vorsilbe + Kern zusammengeschrieben,
// etwa „Donnerbeißer“ oder „Thundercrusher“. Kurz genug, dass Knolle ihn mitten in der Kampfansage ausrufen kann.
import { el } from './ui.js';
import { icon } from './icons.js';

// Je Sprache gleich viele Vorsilben und Kerne. Gemischt wird nur sauber: beide Teile aus derselben Sprache
// („Donnerbeißer“, „Thundercrusher“) – der Umschalter DE/EN wählt die Hälfte.
// Vorsilbe + Kern sind als ganzes Wort vertont (werkzeug/stimme/namen.mjs, Dome und Knolle): jedes neue Wort hier
// kostet je Sprache Vorsilben × Kerne neue Clips. Kein Wort darf in beiden Sprachen gleich geschrieben sein.
export const WOERTER = {
  de: [
    ['Donner', 'Blitz', 'Rost', 'Stahl', 'Eisen', 'Funken', 'Krach', 'Schrott', 'Beton', 'Granit',
      'Kolben', 'Bolzen', 'Ketten', 'Sturm', 'Feuer', 'Frost', 'Krater', 'Hinterhof', 'Schrauben', 'Rumpel',
      'Hammer', 'Panzer', 'Diesel', 'Kupfer', 'Blech', 'Zahnrad', 'Nieten', 'Wucht', 'Hagel', 'Lava'],
    ['brecher', 'beißer', 'fresser', 'spalter', 'häcksler', 'quetscher', 'rammer', 'schieber', 'hobel', 'bohrer',
      'schredder', 'stampfer', 'knacker', 'knirscher', 'zwicker', 'hauer', 'klopfer', 'rabauke', 'keiler', 'ritter',
      'fräser', 'reißer', 'brummer', 'walze', 'schläger', 'rüttler', 'wühler', 'drescher', 'zerleger', 'schleifer'],
  ],
  en: [
    ['Thunder', 'Steel', 'Iron', 'Rust', 'Spark', 'Storm', 'Fire', 'Blast', 'Chaos', 'Doom',
      'Rage', 'Havoc', 'Bolt', 'Scrap', 'Turbo', 'Nitro', 'Titan', 'Venom', 'Razor', 'Gravel',
      'Sledge', 'Gear', 'Blaze', 'Fury', 'Tank', 'Shock', 'Viper', 'Magma', 'Rumble', 'Grit'],
    ['crusher', 'smasher', 'biter', 'breaker', 'grinder', 'shredder', 'ripper', 'slicer', 'basher', 'bruiser',
      'chomper', 'cruncher', 'wrecker', 'mangler', 'thrasher', 'claw', 'fang', 'jaw', 'beast', 'hog',
      'pounder', 'crasher', 'buster', 'gnasher', 'stomper', 'driller', 'ram', 'tusk', 'spike', 'hammer'],
  ],
};
const TITEL = ['Vorsilbe', 'Kern'];

// Die Teile merkt sich der Spielstand (aussehen.nameTeile), damit Dome und Knolle den Namen aus ihren Clips sprechen können
export const nameTeile = (sprache, [a, b]) => { const w = WOERTER[sprache]; return { sprache, wort: `${w[0][a]}${w[1][b]}` }; };
export const kampfName = (sprache, stand) => nameTeile(sprache, stand).wort;
// Gehören die gemerkten Teile noch zum Namen (oder wurde er in der Garage von Hand geändert)?
// Alte dreiteilige Namen („… der Gnadenlose“) haben einen Zusatz, dessen Clip es nicht mehr gibt: die bleiben stumm.
export const gesprochenerName = (aussehen) => { const t = aussehen?.nameTeile; return t && !t.zusatz && t.wort === aussehen.name ? t : null; };
const zufallsZahl = (n) => Math.floor(Math.random() * n);
const rund = (i, n) => ((i % n) + n) % n;

// Fenster öffnen. start: bisheriger Name (wird nicht zerlegt, nur gezeigt), fertig(name) beim Übernehmen,
// zu() bei jedem Schließen (auch ohne Übernehmen), titel/hinweis für den Storystart
export function namenWalze({ start = '', fertig, zu, titel = 'Kampfname', hinweis = '' } = {}) {
  let sprache = Math.random() < 0.5 ? 'de' : 'en';
  let WALZEN = WOERTER[sprache];
  const stand = WALZEN.map((w) => zufallsZahl(w.length));
  let dreht = false;
  const vorschau = el('div', { class: 'nw-ergebnis', 'aria-live': 'polite' });
  const walzen = [0, 1].map((w) => {
    const liste = () => WALZEN[w];
    const fenster = el('div', { class: 'nw-fenster' });
    const zeige = () => {
      const i = stand[w];
      fenster.replaceChildren(...[-2, -1, 0, 1, 2].map((d) => el('span', { class: `nw-wort ${d === 0 ? 'mitte' : Math.abs(d) === 1 ? 'nah' : 'fern'}` },
        liste()[rund(i + d, liste().length)])));
    };
    const schritt = (d) => { if (dreht) return; stand[w] = rund(stand[w] + d, liste().length); zeige(); neu(); };
    const walze = el('div', { class: 'nw-walze', onwheel: (e) => { e.preventDefault(); schritt(e.deltaY > 0 ? 1 : -1); } },
      el('small', { class: 'nw-titel' }, TITEL[w]),
      el('button', { class: 'ghost klein nw-pfeil', 'aria-label': `${TITEL[w]}: voriges Wort`, onclick: () => schritt(-1) }, '▲'),
      fenster,
      el('button', { class: 'ghost klein nw-pfeil', 'aria-label': `${TITEL[w]}: nächstes Wort`, onclick: () => schritt(1) }, '▼'),
      el('button', { class: 'ghost klein nw-eins', title: `Nur diese Walze drehen`, 'aria-label': `${TITEL[w]} zufällig`, onclick: () => drehen([w]) }, icon('zufall', 14)));
    zeige();
    return { walze, zeige };
  });
  const neu = () => { vorschau.textContent = kampfName(sprache, stand); };
  // Sprache wechseln: beide Walzen springen auf die andere Hälfte (an dieselbe Stelle, die Listen sind gleich lang)
  const sprachKnoepfe = ['de', 'en'].map((sp) => el('button', { class: 'chip-knopf klein', 'aria-pressed': 'false', onclick: () => setzeSprache(sp) }, sp.toUpperCase()));
  function setzeSprache(sp) {
    if (dreht) return;
    sprache = sp; WALZEN = WOERTER[sp];
    sprachKnoepfe.forEach((k, i) => { const an = ['de', 'en'][i] === sp; k.classList.toggle('gewaehlt', an); k.setAttribute('aria-pressed', String(an)); });
    walzen.forEach((x) => x.zeige()); neu();
  }

  // Drehen: jede Walze läuft schnell durch und bremst ab, die rechte hält zuletzt
  function drehen(welche = [0, 1]) {
    if (dreht) return;
    dreht = true;
    wrap.classList.add('dreht');
    const ziel = stand.map((s, w) => (welche.includes(w) ? zufallsZahl(WALZEN[w].length) : s));
    const t0 = performance.now();
    const dauer = (w) => 700 + welche.indexOf(w) * 450;
    const tick = (t) => {
      let fertigAlle = true;
      for (const w of welche) {
        const p = Math.min(1, (t - t0) / dauer(w));
        if (p < 1) {
          fertigAlle = false;
          // Tempo nimmt ab: am Anfang jeden Takt ein Wort, zum Ende hin seltener
          if (Math.random() < 1 - p * 0.85) stand[w] = rund(stand[w] + 1, WALZEN[w].length);
        } else stand[w] = ziel[w];
        walzen[w].zeige();
      }
      neu();
      if (fertigAlle) { dreht = false; wrap.classList.remove('dreht'); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const schliessen = () => { wrap.remove(); zu?.(); };
  const wrap = el('div', { class: 'modal-wrap', onclick: (e) => { if (e.target === wrap) schliessen(); } },
    el('div', { class: 'modal namen-walze' },
      el('h3', {}, icon('zufall', 18), titel, el('span', { class: 'nw-sprache', role: 'group', 'aria-label': 'Sprache des Namens' }, ...sprachKnoepfe)),
      hinweis ? el('small', { class: 'nw-bisher' }, hinweis) : start ? el('small', { class: 'nw-bisher' }, `Bisher: ${start}`) : null,
      el('div', { class: 'nw-automat' }, ...walzen.map((x) => x.walze)),
      vorschau,
      el('div', { class: 'modal-aktionen' },
        el('button', { class: 'nw-hebel', onclick: () => drehen() }, icon('zufall', 16), 'Zufall'),
        el('button', { class: 'primaer', onclick: () => { if (dreht) return; fertig?.(kampfName(sprache, stand), nameTeile(sprache, stand)); schliessen(); } }, 'Übernehmen'),
        el('button', { class: 'ghost', onclick: schliessen }, 'Schließen'))));
  setzeSprache(sprache);
  document.body.append(wrap);
  if (!start) drehen(); // Storystart: gleich einmal ziehen
  return schliessen;
}
