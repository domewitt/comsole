// Bedienteile der Designabteilung in der Garage – gebaut für Maus, Tastatur UND Controller:
//   farbWahl  – Farbmuster plus eigene Farbe über drei Regler (Farbton, Sättigung, Helligkeit). Ersetzt den Farbwähler
//               des Browsers, den man mit dem Controller nicht bedienen kann.
//               Darunter „Meine Farben“: fünf eigene Plätze, die für alle Farbfelder gelten (Merken = vorn einreihen).
//               Mit verlauf: true auch Farbverläufe (links→rechts, oben→unten, innen→außen), siehe verlauf.js;
//               verlauf: 'zu' zeigt sie mit Schloss (Turnierpreis noch nicht gewonnen).
//               Mit oberflaeche: { chrom, cfk, leucht, gold } (je true = gewonnen) auch die Oberfläche: Lack, Chrom, CFK, Leucht oder Gold.
//   farbKnopf – ein Farbfeld, das die farbWahl als kleines Fenster öffnet (wo wenig Platz ist).
//   lageFeld  – ein Feld, in dem man ein Teil mit einem Griff verschiebt, statt zwei Regler abzugleichen.
//               Maus: ziehen · Tastatur: Pfeiltasten (Umschalt = fein) · Controller: ✕ hinein, Stick oder Steuerkreuz, ✕ heraus.
import { el } from './ui.js';
import { icon } from './icons.js';
import { verlaufAus, verlaufText, verlaufCss, stilAus, mitStil, OBERFLAECHEN } from './verlauf.js';

export const FARB_MUSTER = ['#f5f5f0', '#c9ced6', '#8d9096', '#16181b', '#c8322b', '#e63946', '#ff5a1f', '#ffc857', '#e0b23a', '#6f9478', '#2a9d8f', '#4cc9f0', '#3a86ff', '#17365c', '#7a4fd6', '#d6336c'];

const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const hexZuHsv = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  const n = m ? parseInt(m[1], 16) : 0x888888;
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(((h * 60) + 360) % 360), Math.round((max ? d / max : 0) * 100), Math.round(max * 100)];
};
const hsvZuHex = (h, s, v) => {
  s /= 100; v /= 100;
  const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return `#${[f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`;
};

// Meine Farben: bis zu fünf selbst gemischte Farben, gemerkt im Browser und in jeder Farbwahl als Schnellwahl
const MEINE_KEY = 'botschmiede.farben.meine', MEINE_PLAETZE = 5;
const istHex = (f) => /^#[0-9a-f]{6}$/.test(f);
export function meineFarben() {
  try {
    const l = JSON.parse(localStorage.getItem(MEINE_KEY) || '[]');
    return Array.isArray(l) ? l.map((f) => String(f).toLowerCase()).filter(istHex).slice(0, MEINE_PLAETZE) : [];
  } catch { return []; }
}
// Die neue Farbe kommt nach vorn; ist sie schon da, rückt sie nur auf; die älteste fällt hinten heraus
export function farbeMerken(f) {
  f = String(f).toLowerCase();
  if (!istHex(f)) return meineFarben();
  const l = [f, ...meineFarben().filter((x) => x !== f)].slice(0, MEINE_PLAETZE);
  try { localStorage.setItem(MEINE_KEY, JSON.stringify(l)); } catch { /* gilt dann nur bis zum Neuladen */ }
  return l;
}

// Welche „eigene Farbe“-Regler gerade offen sind – die Garage baut sich nach jeder Wahl neu auf, das soll bleiben
const reglerOffen = new Set();

// Bei Verläufen: welche der beiden Farben gerade bearbeitet wird (bleibt beim Neuaufbau der Garage stehen)
const zielVon = new Map();
const ARTEN = [[null, 'Einfarbig'], ['x', 'Verlauf von links nach rechts'], ['y', 'Verlauf von oben nach unten'], ['r', 'Verlauf von innen nach außen']];

// verlauf: true = auch Farbverläufe anbieten; dann liefern vorschau/fertig '#von>#bis>art' (siehe verlauf.js); 'zu' = mit Schloss
// oberflaeche: { chrom, cfk, leucht, gold: bool } = Lack/Chrom/CFK/Leucht/Gold anbieten (false = Turnierpreis fehlt noch, mit Schloss)
export function farbWahl(wert, { schluessel = 'farbe', vorschau = () => {}, fertig = () => {}, muster = FARB_MUSTER, verlauf = false, oberflaeche = null } = {}) {
  const vw = verlaufAus(wert), verlaufZu = verlauf === 'zu';
  let von = vw.farbe || '#888888', bis = verlauf && !verlaufZu ? vw.bis : null, art = verlauf && !verlaufZu ? vw.art : null;
  let stil = oberflaeche ? stilAus(wert) : null;
  let ziel = bis ? zielVon.get(schluessel) || 0 : 0;
  let jetzt = ziel ? bis : von;
  const wert0 = () => mitStil(verlaufText(von, bis, art), stil);
  // Die bearbeitete Farbe setzen und den ganzen Wert melden
  const setzeJetzt = (f) => { jetzt = f; if (ziel) bis = f; else von = f; };
  const waehle = (f) => { reglerOffen.delete(schluessel); setzeJetzt(f); fertig(wert0()); };
  let [h, s, v] = hexZuHsv(jetzt);
  const eigen = !muster.includes(jetzt);
  const probe = el('i', { class: 'farbpunkt', style: `background:${jetzt}` });
  const regler = (name, max, schritt, hole, setze) => {
    const ein = el('input', { type: 'range', min: 0, max, step: schritt, value: hole(), 'aria-label': name,
      oninput: (e) => { setze(+e.target.value); setzeJetzt(hsvZuHex(h, s, v)); malen(); vorschau(wert0()); },
      onchange: () => fertig(wert0()) });
    return el('label', { class: `farb-regler-zeile fr-${name.toLowerCase().replace(/[^a-z]/g, '')}` }, el('span', {}, name), ein);
  };
  const zeilen = el('div', { class: 'farb-regler' },
    regler('Farbton', 360, 4, () => h, (x) => { h = x; }),
    regler('Sättigung', 100, 4, () => s, (x) => { s = x; }),
    regler('Helligkeit', 100, 4, () => v, (x) => { v = x; }));
  // Verlauf: Art wählen (Einfarbig, ⇢, ⇣, ◎) und dann zwischen erster und zweiter Farbe umschalten
  const verlaufZeile = verlauf ? el('div', { class: 'farb-verlauf', role: 'group', 'aria-label': 'Farbverlauf' }) : null;
  const verlaufMalen = () => {
    if (!verlaufZeile) return;
    const zweite = bis || hsvZuHex(h, s, v > 55 ? v - 45 : v + 40);
    const ziele = art ? [0, 1].map((n) => el('button', {
      class: `farb-ziel ${ziel === n ? 'gewaehlt' : ''}`, type: 'button', style: `--farbe:${n ? bis : von}`,
      'aria-pressed': String(ziel === n), 'aria-label': n ? 'Zweite Farbe bearbeiten' : 'Erste Farbe bearbeiten', title: n ? 'Zweite Farbe' : 'Erste Farbe',
      onclick: () => { ziel = n; zielVon.set(schluessel, n); jetzt = n ? bis : von; [h, s, v] = hexZuHsv(jetzt); auffrischen(); } }, `${n + 1}`)) : [];
    verlaufZeile.replaceChildren(
      ...ARTEN.map(([a, name]) => el('button', {
        class: `farb-art ${art === a ? 'gewaehlt' : ''} ${a && verlaufZu ? 'zu' : ''}`, type: 'button', disabled: !!a && verlaufZu,
        title: a && verlaufZu ? `${name} – Turnierpreis der kleinsten Klasse` : name, 'aria-label': name, 'aria-pressed': String(art === a),
        style: `--muster:${a ? verlaufCss(verlaufText(von, zweite, a)) : von}`,
        onclick: () => {
          if (a && verlaufZu) return;
          // Neuer Verlauf: gleich die zweite Farbe bearbeiten · Einfarbig: zurück zur ersten
          ziel = a ? (bis ? ziel : 1) : 0; zielVon.set(schluessel, ziel);
          art = a; bis = a ? zweite : null;
          fertig(wert0());
        } })),
      ...(ziele.length ? [el('span', { class: 'farb-ziel-paar' }, ziele[0], el('i', { class: 'farb-ziel-bahn', style: `background:${verlaufCss(wert0())}` }), ziele[1])] : []));
  };
  // Oberfläche: Lack, Chrom, CFK – jede Kachel zeigt die Farbe in dieser Oberfläche; nicht Erforschtes trägt ein Schloss
  const oberZeile = oberflaeche ? el('div', { class: 'farb-ober', role: 'group', 'aria-label': 'Oberfläche' }) : null;
  const oberMalen = () => {
    if (!oberZeile) return;
    oberZeile.replaceChildren(...[[null, 'Lack'], ...Object.entries(OBERFLAECHEN)].map(([st, name]) => {
      const frei = !st || oberflaeche[st];
      return el('button', {
        class: `farb-ober-knopf ${stil === st ? 'gewaehlt' : ''} ${frei ? '' : 'zu'}`, type: 'button', disabled: !frei && stil !== st,
        'aria-pressed': String(stil === st), 'aria-label': name,
        title: frei ? name : `${name} – Turnierpreis`,
        style: `--muster:${verlaufCss(mitStil(verlaufText(von, bis, art), st))}`,
        onclick: () => { if (!frei) return; stil = st; fertig(wert0()); } },
      frei ? null : icon('schloss', 11), el('span', {}, name));
    }));
  };
  // Die Reglerbahnen zeigen, wohin es geht: Regenbogen, von Grau zur vollen Farbe, von Schwarz zur Farbe
  let malen = () => {
    probe.style.background = jetzt;
    zeilen.style.setProperty('--voll', hsvZuHex(h, 100, 100));
    zeilen.style.setProperty('--satt', hsvZuHex(h, s, 100));
    zeilen.style.setProperty('--hell', hsvZuHex(h, 0, v));
    const paar = verlaufZeile?.querySelector('.farb-ziel-paar');
    if (paar) {
      paar.querySelector('.farb-ziel-bahn').style.background = verlaufCss(wert0());
      paar.children[0].style.setProperty('--farbe', von); paar.children[2].style.setProperty('--farbe', bis);
    }
  };
  malen();
  zeilen.hidden = !reglerOffen.has(schluessel);
  const eigenKnopf = el('button', { class: `chip-knopf farb-eigen ${eigen ? 'gewaehlt' : ''}`, type: 'button', title: 'Eigene Farbe mischen', 'aria-expanded': String(!zeilen.hidden),
    onclick: () => { zeilen.hidden = !zeilen.hidden; if (zeilen.hidden) reglerOffen.delete(schluessel); else reglerOffen.add(schluessel); eigenKnopf.setAttribute('aria-expanded', String(!zeilen.hidden)); } },
  probe, 'Eigene');
  // Meine Farben: belegter Platz = wählen, leerer Platz oder „Merken“ = die Farbe von jetzt ablegen
  const meine = el('div', { class: 'farb-meine', role: 'group', 'aria-label': 'Meine Farben' });
  // Nach dem Merken steht die Farbe vorn – dorthin geht auch der Fokus, damit Tastatur und Controller nicht ins Leere greifen
  const merken = () => { meineMalen(farbeMerken(jetzt)); meine.firstElementChild?.focus(); };
  const meineMalen = (liste = meineFarben()) => {
    const plaetze = Array.from({ length: MEINE_PLAETZE }, (_, i) => liste[i]);
    meine.replaceChildren(
      ...plaetze.map((f) => f
        ? el('button', { class: `farbfeld ${jetzt === f ? 'gewaehlt' : ''}`, type: 'button', style: `background:${f}`, 'aria-label': `Meine Farbe ${f}`, title: 'Meine Farbe',
          onclick: () => waehle(f) })
        : el('button', { class: 'farbfeld farb-platz', type: 'button', 'aria-label': 'Freier Platz: Farbe merken', title: 'Farbe hier merken',
          onclick: merken }, '+')),
      el('button', { class: 'chip-knopf farb-merken', type: 'button', title: 'Diese Farbe zu meinen Farben', 'aria-label': 'Farbe merken',
        disabled: liste.includes(jetzt), onclick: merken }, icon('speichern', 14), 'Merken'));
  };
  const malenVorher = malen;
  malen = () => { malenVorher(); if (meine.isConnected) { meineMalen(); oberMalen(); } };
  const musterFeld = el('div', { class: 'farb-muster' });
  const musterMalen = () => musterFeld.replaceChildren(
    ...muster.map((f) => el('button', { class: `farbfeld ${jetzt === f ? 'gewaehlt' : ''}`, type: 'button', style: `background:${f}`, 'aria-label': `Farbe ${f}`,
      onclick: () => waehle(f) })),
    eigenKnopf);
  // Beim Umschalten der bearbeiteten Farbe: Markierungen und Regler neu
  const auffrischen = () => {
    for (const [i, x] of [h, s, v].entries()) zeilen.querySelectorAll('input')[i].value = x;
    eigenKnopf.classList.toggle('gewaehlt', !muster.includes(jetzt));
    musterMalen(); verlaufMalen(); oberMalen(); malen();
    verlaufZeile?.querySelector('.farb-ziel.gewaehlt')?.focus();
  };
  musterMalen(); verlaufMalen(); oberMalen(); meineMalen();
  return el('div', { class: 'farbwahl-feld' }, oberZeile, verlaufZeile, musterFeld, meine, zeilen);
}

// Farbfeld, das die Auswahl als Fenster öffnet. Das Fenster hält der Controller wie jedes andere Fenster fest (.farb-fenster).
let fensterZu = null;
export function farbKnopf(wert, { titel = 'Farbe', klasse = '', verlauf = false, oberflaeche = null, vorschau = () => {}, fertig = () => {} } = {}) {
  const knopf = el('button', { class: `farb-knopf ${klasse}`, type: 'button', title: titel, 'aria-label': titel, style: `--farbe:${verlaufCss(wert)}`,
    onclick: (e) => { e.stopPropagation(); if (fenster) zu(); else auf(); } });
  let fenster = null, endwert = null;
  const daneben = (e) => { if (!fenster?.contains(e.target) && !knopf.contains(e.target)) zu(); };
  const taste = (e) => { if (e.key === 'Escape') { e.stopPropagation(); zu(); } };
  const zu = () => {
    if (!fenster) return;
    fenster.remove(); fenster = null; fensterZu = null;
    document.removeEventListener('pointerdown', daneben, true);
    document.removeEventListener('keydown', taste, true);
    // Erst beim Schließen wird fest übernommen – vorher ändert sich nur die Vorschau am Bot
    if (endwert) fertig(endwert);
  };
  const auf = () => {
    fensterZu?.();
    let aktuell = wert;
    const inhalt = () => farbWahl(aktuell, { schluessel: `fenster:${titel}`, verlauf, oberflaeche,
      vorschau: (f) => { endwert = f; knopf.style.setProperty('--farbe', verlaufCss(f)); vorschau(f); },
      fertig: (f) => { endwert = f; aktuell = f; knopf.style.setProperty('--farbe', verlaufCss(f)); vorschau(f); halter.replaceChildren(inhalt()); } });
    const halter = el('div', {}, inhalt());
    fenster = el('div', { class: 'farb-fenster', role: 'dialog', 'aria-label': titel },
      el('b', { class: 'info-titel' }, titel), halter,
      el('div', { class: 'knopfreihe' }, el('button', { class: 'primaer', type: 'button', 'aria-label': 'Schließen', onclick: zu }, icon('haken', 14), 'Fertig')));
    document.body.append(fenster);
    const k = knopf.getBoundingClientRect(), b = fenster.offsetWidth, hh = fenster.offsetHeight, rand = 10;
    fenster.style.left = `${klemm(k.left + k.width / 2 - b / 2, rand, window.innerWidth - b - rand)}px`;
    fenster.style.top = `${k.top - hh - 10 >= rand ? k.top - hh - 10 : Math.min(window.innerHeight - hh - rand, k.bottom + 10)}px`;
    fensterZu = zu;
    document.addEventListener('pointerdown', daneben, true);
    document.addEventListener('keydown', taste, true);
  };
  return knopf;
}

// Lagefeld: zwei Werte auf einmal. namenX/namenY = [Name am kleinen Ende, Name am großen Ende].
export function lageFeld({ x = 0, y = 0, bereich = 1, namenX = ['links', 'rechts'], namenY = ['unten', 'oben'], vorschau = () => {}, fertig = () => {} } = {}) {
  // Liegt ein alter Wert außerhalb, wächst das Feld mit – so springt beim ersten Anfassen nichts
  const weite = Math.max(bereich, Math.ceil(Math.max(Math.abs(x), Math.abs(y)) * 2) / 2);
  const punkt = el('i', { class: 'lf-punkt' });
  const anzeige = el('output', { class: 'lf-wert' });
  const malen = () => {
    punkt.style.left = `${50 + (x / weite) * 50}%`;
    punkt.style.top = `${50 - (y / weite) * 50}%`;
    anzeige.textContent = `${Math.round(x * 100)} · ${Math.round(y * 100)}`;
    feld.classList.toggle('mittig', x === 0 && y === 0);
  };
  const setze = (nx, ny, { rasten = false } = {}) => {
    nx = klemm(nx, -weite, weite); ny = klemm(ny, -weite, weite);
    // Die Mitte hält ein wenig fest: genau mittig ist das häufigste Ziel
    if (rasten) { if (Math.abs(nx) < weite * 0.035) nx = 0; if (Math.abs(ny) < weite * 0.035) ny = 0; }
    x = Math.round(nx * 100) / 100; y = Math.round(ny * 100) / 100;
    malen();
    vorschau(x, y);
  };
  const ausZeiger = (e) => {
    const r = feld.getBoundingClientRect();
    setze(((e.clientX - r.left) / r.width * 2 - 1) * weite, -((e.clientY - r.top) / r.height * 2 - 1) * weite, { rasten: !e.shiftKey });
  };
  let zieht = false;
  const feld = el('div', { class: 'lagefeld', tabindex: '0', role: 'group', 'aria-label': `Lage: ${namenX.join(' – ')} und ${namenY.join(' – ')}`,
    title: 'Ziehen verschiebt das Teil\nPfeiltasten schieben, Umschalt = fein · Doppelklick = Mitte',
    onpointerdown: (e) => { if (e.button > 0) return; zieht = true; try { feld.setPointerCapture(e.pointerId); } catch { /* nachgestellter Zeiger */ } ausZeiger(e); },
    onpointermove: (e) => { if (zieht) ausZeiger(e); },
    onpointerup: () => { if (zieht) { zieht = false; fertig(x, y); } },
    onpointercancel: () => { zieht = false; },
    ondblclick: () => { setze(0, 0); fertig(x, y); },
    onkeydown: (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const s = (e.shiftKey ? 0.01 : 0.05) * weite;
      setze(x + d[0] * s, y + d[1] * s);
    },
    onkeyup: (e) => { if (e.key.startsWith('Arrow')) fertig(x, y); },
  },
  el('span', { class: 'lf-name links' }, namenX[0]), el('span', { class: 'lf-name rechts' }, namenX[1]),
  el('span', { class: 'lf-name oben' }, namenY[1]), el('span', { class: 'lf-name unten' }, namenY[0]),
  punkt);
  // Controller (src/padMenue.js): im Bearbeiten-Modus kommen Schübe als Bruchteil des Feldes, am Ende ein „pad-fertig“
  feld.addEventListener('pad-schub', (e) => setze(x + e.detail.dx * weite, y - e.detail.dy * weite, { rasten: !!e.detail.rasten }));
  feld.addEventListener('pad-fertig', () => fertig(x, y));
  malen();
  return el('div', { class: 'lage-wahl' }, feld,
    el('div', { class: 'lf-fuss' }, anzeige,
      el('button', { class: 'ghost klein', type: 'button', title: 'Zurück in die Mitte', onclick: () => { setze(0, 0); fertig(x, y); } }, icon('assistent', 13), 'Mitte')));
}
