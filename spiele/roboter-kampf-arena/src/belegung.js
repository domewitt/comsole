// Tastenbelegung für Tastatur und Controller: welche Taste welche Aktion im Kampf auslöst.
// Gilt für Spieler 1 allein am Rechner (Tastatur „alle“) und für jeden Controller. Zu zweit an einer Tastatur
// bleiben die festen Hälften (WASD / Pfeile) aus arena.js. Gespeichert wird im localStorage, nicht im Spielstand –
// die Belegung gehört zum Rechner, nicht zur Karriere.
import { KNOPF } from './gamepad.js';
import { speicherLesen, speicherSchreiben } from './ui.js';

const KEY = 'botschmiede.belegung.v1';

// Reihenfolge = Reihenfolge in der Tafel. fahren: nur Tastatur (der Controller fährt mit Stick und Triggern).
export const AKTIONEN = [
  { id: 'vor', name: 'Vorwärts', icon: 'tempo', fahren: true, pad: 'R2' },
  { id: 'zurueck', name: 'Rückwärts', icon: 'zurueck', fahren: true, pad: 'L2' },
  { id: 'links', name: 'Links', icon: 'lenkung', fahren: true, pad: 'L-Stick' },
  { id: 'rechts', name: 'Rechts', icon: 'lenkung', fahren: true, pad: 'L-Stick' },
  { id: 'waffe', name: 'Waffe', icon: 'waffe' },
  { id: 'rotor', name: 'Rotor an/aus', icon: 'strom' },
  { id: 'modus', name: 'Waffenmodus', icon: 'assistent' },
  { id: 'auf', name: 'Aufrichten', icon: 'aufrichter' },
  { id: 'sprint', name: 'Sprint', icon: 'schnell' },
  { id: 'schleich', name: 'Schleichen', icon: 'langsam' },
  { id: 'replay', name: 'Replay sichern', icon: 'nochmal' },
  { id: 'telemetrie', name: 'Messwerte', icon: 'steuerung' },
  { id: 'pause', name: 'Pause', icon: 'pause' },
];

// Tastatur: Kennung wie in Arena.tasten – Kleinbuchstabe von e.key oder „#“ + e.code (Lage der Taste)
const STANDARD_TASTEN = {
  vor: { t: 'w', n: 'W' }, zurueck: { t: 's', n: 'S' }, links: { t: 'a', n: 'A' }, rechts: { t: 'd', n: 'D' },
  waffe: { t: ' ', n: 'Leertaste' }, rotor: { t: 'e', n: 'E' }, modus: { t: 'q', n: 'Q' }, auf: { t: 'r', n: 'R' },
  sprint: { t: 'shift', n: 'Umschalt' }, schleich: { t: '#KeyC', n: 'C' }, replay: { t: 'v', n: 'V' },
  telemetrie: { t: 't', n: 'T' }, pause: { t: 'p', n: 'P' },
};
const K = KNOPF;
const STANDARD_PAD = {
  waffe: K.kreuz, rotor: K.quadrat, modus: K.dreieck, auf: K.kreis, sprint: K.r1, schleich: K.l1,
  replay: K.r3, telemetrie: K.create, pause: K.options,
};
// Zweitknöpfe der Standardbelegung – gelten, solange der Knopf nicht selbst einer Aktion gehört
const PAD_EXTRA = { sprint: K.l3, replay: K.touchpad };

// Knöpfe, die man belegen darf: Steuerkreuz und Trigger fahren, die bleiben fest
export const PAD_KNOEPFE = [K.kreuz, K.kreis, K.quadrat, K.dreieck, K.l1, K.r1, K.l3, K.r3, K.create, K.options, K.touchpad];
const PAD_NAMEN = { [K.kreuz]: '✕', [K.kreis]: '○', [K.quadrat]: '□', [K.dreieck]: '△', [K.l1]: 'L1', [K.r1]: 'R1', [K.l3]: 'L3', [K.r3]: 'R3', [K.create]: 'Create', [K.options]: 'Options', [K.touchpad]: 'Touchpad' };
// Diese Tasten bleiben fest: Esc öffnet das Spielmenü bzw. bricht ab, Enter und Rücktaste beantworten den Finisher, F-Tasten gehören dem Browser
export const TASTEN_FEST = ['escape', 'enter', 'backspace', 'tab', 'meta', 'contextmenu'];

let stand = null;
function lade() {
  if (stand) return stand;
  const g = speicherLesen(KEY, {}) || {};
  stand = { tasten: { ...STANDARD_TASTEN, ...(g.tasten || {}) }, pad: { ...STANDARD_PAD, ...(g.pad || {}) } };
  return stand;
}
const sichern = () => speicherSchreiben(KEY, stand);

export const padName = (nr) => PAD_NAMEN[nr] ?? `Knopf ${nr}`;
export const tastenName = (id) => lade().tasten[id]?.n || '–';
export const padKnopfName = (id) => { const a = AKTIONEN.find((x) => x.id === id); return a?.fahren ? a.pad : padName(lade().pad[id]); };
export const istStandard = () => JSON.stringify(lade()) === JSON.stringify({ tasten: STANDARD_TASTEN, pad: STANDARD_PAD });

// Lesbarer Name einer gedrückten Taste
export function tasteBenennen(e) {
  const k = e.key;
  const namen = { ' ': 'Leertaste', shift: 'Umschalt', control: 'Strg', alt: 'Alt', altgraph: 'Alt Gr', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', capslock: 'Feststell', delete: 'Entf', insert: 'Einfg', home: 'Pos1', end: 'Ende', pageup: 'Bild ↑', pagedown: 'Bild ↓' };
  const n = namen[k.toLowerCase()];
  if (n) return /Left$/.test(e.code) && ['shift', 'control', 'alt'].includes(k.toLowerCase()) ? `${n} links` : /Right$/.test(e.code) && ['shift', 'control', 'alt'].includes(k.toLowerCase()) ? `${n} rechts` : n;
  if (e.code.startsWith('Numpad')) return `Num ${k}`;
  return k.length === 1 ? k.toUpperCase() : k;
}

// Taste für eine Aktion setzen. Lag sie schon auf einer anderen Aktion, tauschen die beiden.
export function setzeTaste(id, e) {
  const b = lade().tasten;
  const neu = { t: `#${e.code}`, n: tasteBenennen(e) };
  const alt = b[id];
  for (const [a, v] of Object.entries(b)) if (a !== id && (v.t === neu.t || v.t === e.key.toLowerCase())) b[a] = alt;
  b[id] = neu;
  sichern();
}

export function setzePad(id, nr) {
  const b = lade().pad;
  const alt = b[id];
  for (const [a, v] of Object.entries(b)) if (a !== id && v === nr) b[a] = alt;
  b[id] = nr;
  sichern();
}

export function zuruecksetzen() {
  stand = { tasten: { ...STANDARD_TASTEN }, pad: { ...STANDARD_PAD } };
  sichern();
}

// Trifft die gedrückte Taste (k = e.key klein, code = e.code) die Aktion?
export function trifftTaste(id, k, code) {
  const t = lade().tasten[id]?.t;
  return !!t && (t === k || t === `#${code}`);
}

// Kennungen für die Fahr- und Halte-Aktionen der Einzelspieler-Belegung (Arena.TASTEN.alle). Die Pfeile fahren
// zusätzlich, solange keine andere Aktion auf ihnen liegt.
export function tastenListe(id) {
  const b = lade().tasten;
  const liste = [b[id]?.t].filter(Boolean);
  const code = { vor: 'ArrowUp', zurueck: 'ArrowDown', links: 'ArrowLeft', rechts: 'ArrowRight' }[id];
  const pfeil = code?.toLowerCase();
  if (pfeil && !Object.values(b).some((v) => v.t === pfeil || v.t === `#${code}`)) liste.push(pfeil);
  return liste;
}

// Controller: Knopf(e) einer Aktion
function knoepfe(id) {
  const b = lade().pad;
  const liste = [b[id]];
  const extra = PAD_EXTRA[id];
  if (extra != null && !Object.values(b).includes(extra)) liste.push(extra);
  return liste.filter((x) => x != null);
}
export const padAn = (p, id) => !!p && knoepfe(id).some((i) => p.an(i));
export const padNeu = (p, id) => !!p && knoepfe(id).some((i) => p.neu(i));
