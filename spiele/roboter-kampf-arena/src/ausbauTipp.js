// Hover-Karte für jede Ausbaustufe in der Garage: was sie gegenüber dem jetzigen Bot bringt (Kennwerte, Energie,
// bei Waffen Schaden und Stufenkurve) und mit welchen anderen Teilen sie besonders gut zusammenspielt.
import { SLOTS, WERT_NAMEN, PRIMAER, generiereBot, kennzahlen, waffenProfil, energieKosten, ebenen } from './module.js';
import { ARTEN } from './zonen.js';
import { balance, SYN_NAMEN, synergieTeile } from './balance.js';
import { el, fmt } from './ui.js';
import { icon } from './icons.js';

const ROEM = ['', 'I', 'II', 'III', 'IV', 'V'];
const WAFFEN_NAME = { vspinner: 'Vertikalspinner', hspinner: 'Horizontalspinner', trommel: 'Trommel', flipper: 'Flipper', crusher: 'Crusher', hammer: 'Axt', saege: 'Kreissäge' };

// Woher kommen die Werte, von denen Waffen-Synergien leben?
const QUELLEN = {
  allrad: 'Antrieb Allrad (vier Räder)',
  stabilitaet: 'breites oder invertierbares Chassis, Haftmagnete, Aufrichter',
  schub: 'Allrad-Antrieb, Fahrwerk, Haftmagnete',
  tempo: 'Sprinter- oder Brushless-Antrieb, leichtes Material',
  kontrolle: 'bessere Steuerung, keine kopflastige Front',
  panzerung: 'Material und Panzerstufen',
};

// Besondere Kombinationen, die nicht schon in den Kennwerten stecken
const KOMBIS = {
  'antrieb:speed2': ['Anlauf zählt fast doppelt für die Krit-Chance drehender Waffen – stark mit Horizontal- und Vertikalspinner.'],
  'antrieb:speed3': ['Anlauf zählt fast doppelt für die Krit-Chance drehender Waffen – stark mit Horizontal- und Vertikalspinner.', 'Zieht auch schwere Waffen ab Stufe IV sauber weg.'],
  'antrieb:kraft1': ['Vier Räder zählen voll für die Crusher-Synergie.', 'Wandschaden: Gegner an die Bande drücken – passt zu Crusher, Gabel und Keil.'],
  'antrieb:kraft2': ['Vier Räder zählen voll für die Crusher-Synergie.', 'Wandschaden beim Anschieben – mit Gabel oder Keil davor besonders fies.'],
  'antrieb:kraft3': ['Vier Räder für den Crusher – Schub, um sich ranzuschleichen und dranzubleiben.'],
  'antrieb:kraft4': ['Vier Räder für den Crusher, maximaler Schub für Flipper und Trommel.', 'Braucht Akku L, sonst bricht der Strom ein.'],
  'front:keil': ['Unterfährt Gegner ohne Keil oder Gabel – dann trifft ein Vertikalspinner oder Flipper von unten.'],
  'front:gabel': ['Unterfahrene Gegner verlieren kurz die Haftung: Dein nächster Treffer ist eher kritisch – ideal vor Flipper, Vertikalspinner und Crusher.'],
  'front:kufen': ['Schützt vor Bodensägen – gut gegen Kreissägen-Gegner, nimmt aber den Keil-Vorteil.'],
  'material:uhmw': ['Schluckt Rückstoß – gut mit Horizontalspinner und gegen Spinner-Gegner.', 'Schwach gegen Kreissägen.'],
  'material:stahl': ['Abprall-Schwelle +60 %: wirkt mit jeder Panzerstufe stärker.', 'Kostet Tempo – passt eher zu Allrad als zu Sprintern.'],
  'material:titan': ['Abprall-Schwelle +60 % ohne Tempoverlust – wirkt mit jeder Panzerstufe stärker.'],
  'chassis:breit': ['Kippt kaum: hebt die Stabilität, von der Axt, Crusher und Horizontalspinner leben.'],
  'chassis:flach': ['Flipper und Spinner werfen dich nur halb so hoch – der Konter gegen Flipper-Gegner.'],
  'chassis:invertierbar': ['Kein K.o. auf dem Rücken, Räder halten mehr aus. Landet er auf der Seite, hilft weiter nur ein Aufrichter.'],
  'akku:gross': ['Längster Sprint (2,5 s +40 % Tempo) – mit Anlauf mehr Krit-Chance für Spinner und Trommel.', 'Nötig für große Waffen und Allrad Brushless.'],
  'magnet:magnet1': ['Mehr Schub und Stabilität: stärkt Crusher, Axt und Flipper.'],
  'magnet:magnet2': ['Viel Schub und Stabilität: stärkt Crusher, Axt und Flipper – und Treffer schleudern dich kaum weg.'],
  'steuerung:kreisel': ['Lenkung fällt nach Treffern nie aus – wichtig für die Kreissäge (Kontrolle).'],
  'aufrichter:katapult': ['Schleudert anliegende Gegner weg – passt zu Flippern und Spinnern, die Abstand brauchen.'],
  'radschutz:voll': ['Halbiert Radschaden – wichtig gegen Horizontalspinner und Sägen.'],
};

const zeichen = (v) => (v > 0 ? `+${v}` : `−${Math.abs(v)}`);

// Kennwerte und Waffenprofil für eine gedachte Konfiguration (mit Zwischenspeicher, weil Hover oft wiederholt)
const cache = new Map();
function rechne(app, k) {
  const sig = JSON.stringify(k);
  if (cache.has(sig)) return cache.get(sig);
  const bp = generiereBot(k, app.spiel.aussehen);
  bp.tuning = { ...app.spiel.tuning };
  const werte = kennzahlen(bp, k).werte;
  const r = { werte, profil: bp.zonen.profil.waffe, energie: energieKosten(k), eb: ebenen(bp, k, werte) };
  if (cache.size > 200) cache.clear();
  cache.set(sig, r);
  return r;
}

function variante(k, slot, id) {
  const n = JSON.parse(JSON.stringify(k));
  delete n.beute;
  if (slot === 'extras') {
    const s = new Set(n.extras || []);
    s.has(id) ? s.delete(id) : s.add(id);
    n.extras = [...s];
  } else n[slot] = id;
  return n;
}

// Der ganze Bot, wie er mit diesem Modul aussähe (Bauplan und Maße) – für Bilder im Regal und die Vorschau am großen Bot.
// null, wenn das Modul schon drin ist.
const botCache = new Map();
export function vorschauBot(app, slot, id) {
  const k = app.spiel.konfig;
  if (slot !== 'extras' && String(k[slot] ?? 'keine') === String(id)) return null;
  if (!SLOTS[slot]?.optionen?.[id]) return null;
  const n = variante(k, slot, id), sig = JSON.stringify([n, app.spiel.aussehen]);
  if (botCache.has(sig)) return botCache.get(sig);
  const bp = generiereBot(n, app.spiel.aussehen);
  const r = { bp, stats: kennzahlen(bp, n).stats };
  if (botCache.size > 120) botCache.clear();
  botCache.set(sig, r);
  return r;
}

// Kennwerte des Bots, wenn dieses Modul eingebaut (bzw. das Extra umgeschaltet) würde – null, wenn es schon drin ist
export function vorschauWerte(app, slot, id) {
  const k = app.spiel.konfig;
  if (slot !== 'extras' && String(k[slot]) === String(id)) return null;
  if (!SLOTS[slot]?.optionen?.[id]) return null;
  return rechne(app, variante(k, slot, id)).werte;
}

// Inhalt der Karte
export function ausbauInhalt(app, slot, id, { frei = true, knoten = null } = {}) {
  const k = app.spiel.konfig, o = SLOTS[slot].optionen[id];
  const stufig = slot === 'waffe' || slot === 'heckwaffe';
  const extraAn = slot === 'extras' && (k.extras || []).includes(id);
  const gewaehlt = slot === 'extras' ? extraAn : String(k[slot]) === String(id);
  const jetzt = rechne(app, { ...k, beute: undefined });
  const neu = gewaehlt && slot !== 'extras' ? jetzt : rechne(app, variante(k, slot, id));
  const teile = [];

  teile.push(el('div', { class: 'at-kopf' }, icon(stufig ? (o.typ === 'keine' ? 'waffe' : o.typ) : slot, 18), el('b', {}, o.name),
    el('span', { class: 'kosten' }, `${o.energie ?? 0}`, icon('energie', 11))));
  teile.push(el('p', { class: 'at-info' }, o.info));
  if (!frei && knoten) teile.push(el('p', { class: 'at-schloss' }, icon('schloss', 12), `Forschung: ${knoten.name} (${knoten.kosten} FP)`));

  // Was ändert sich am Bot?
  const vergleich = gewaehlt && slot !== 'extras' ? null : extraAn ? 'Ohne dieses Extra' : slot === 'extras' ? 'Zusätzlich verbaut' : 'Statt deiner jetzigen Wahl';
  if (vergleich) {
    const diffs = Object.keys(WERT_NAMEN).map((w) => [w, neu.werte[w] - jetzt.werte[w]]).filter(([, d]) => d !== 0)
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    const dE = neu.energie - jetzt.energie;
    const zeilen = diffs.map(([w, d]) => el('div', { class: `at-diff ${d > 0 ? 'plus' : 'minus'}` }, icon(w, 13), el('span', {}, WERT_NAMEN[w]), el('b', {}, zeichen(d))));
    if (stufig && o.typ !== 'keine' && slot === 'waffe' && jetzt.profil && neu.profil) {
      const mal = neu.profil.faktor / (jetzt.profil.faktor || 1);
      // Nur innerhalb derselben Waffe vergleichbar – der Faktor sitzt auf einem je Waffe eigenen Grundschaden
      if (Math.abs(mal - 1) > 0.005 && SLOTS.waffe.optionen[k.waffe]?.typ === o.typ) zeilen.unshift(el('div', { class: `at-diff ${mal > 1 ? 'plus' : 'minus'}` }, icon('angriff', 13), el('span', {}, 'Schaden'), el('b', {}, `×${fmt(mal, 2)}`)));
    }
    if (dE) zeilen.push(el('div', { class: `at-diff ${dE < 0 ? 'plus' : 'minus'}` }, icon('energie', 13), el('span', {}, 'Verbrauch'), el('b', {}, zeichen(dE))));
    teile.push(el('h6', {}, vergleich), zeilen.length ? el('div', { class: 'at-diffs' }, ...zeilen) : el('p', { class: 'at-leise' }, 'Ändert an den Kennwerten nichts.'));
  } else {
    teile.push(el('p', { class: 'at-leise' }, 'Ist gerade verbaut.'));
  }

  // Eigenschaften (Abzeichen), die dazukommen oder wegfallen, und Warnungen
  if (vergleich) {
    const vor = new Set(jetzt.eb.eigenschaften.map((e) => e.id)), nach = new Set(neu.eb.eigenschaften.map((e) => e.id));
    const z = [
      ...neu.eb.eigenschaften.filter((e) => !vor.has(e.id)).map((e) => el('div', { class: 'at-diff plus' }, icon(e.id, 13), el('span', {}, e.name), el('b', {}, 'neu'))),
      ...jetzt.eb.eigenschaften.filter((e) => !nach.has(e.id)).map((e) => el('div', { class: 'at-diff minus' }, icon(e.id, 13), el('span', {}, e.name), el('b', {}, 'weg'))),
    ];
    if (z.length) teile.push(el('h6', {}, 'Eigenschaften'), el('div', { class: 'at-diffs' }, ...z));
  }
  for (const w of neu.eb.warnungen.filter((x) => !jetzt.eb.warnungen.some((y) => y.id === x.id) || (gewaehlt && slot !== 'extras')))
    teile.push(el('p', { class: 'at-warn' }, icon('warnung', 12), w.text));

  // Waffen: Profil, Stufenkurve, Synergie
  const syn = [];
  if (stufig && o.typ !== 'keine') {
    const p = waffenProfil(id, slot), b = balance.waffen[o.typ];
    teile.push(el('div', { class: 'at-profil' }, `${ARTEN[p.art].name} · Krit ${Math.round(p.krit * 100)} % ×${fmt(p.kritSchaden, 1)} · Rückschlag ${p.risiko ? `${Math.round(p.risiko * 100)} %` : 'keiner'}`));
    if (b) {
      const max = Math.max(...b.stufen);
      teile.push(el('h6', {}, 'Stufenkurve'), el('div', { class: 'at-kurve', title: 'Schadensfaktor je Ausbaustufe' },
        ...b.stufen.map((f, i) => el('div', { class: `at-saeule ${i + 1 === o.stufe ? 'an' : ''}` }, el('i', { style: `height:${Math.max(3, Math.round(f / max * 30))}px` }), el('small', {}, ROEM[i + 1])))));
    }
    if (slot === 'waffe') {
      const allrad = /^kraft/.test(k.antrieb);
      // Mit den Werten, die der Bot mit dieser Waffe hätte
      const t = synergieTeile(o.typ, neu.werte, allrad);
      if (!t.length) syn.push(el('li', {}, 'Hängt nicht vom Rest des Bots ab – stark ohne passende Teile.'));
      for (const s of t) {
        const pz = (v) => `${v >= 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)} %`;
        const text = s.name === 'allrad'
          ? (allrad ? ` (vorhanden → ${pz(s.beitrag)} Schaden)` : ` (fehlt – mit vier Rädern ${pz(s.koeff)} Schaden)`)
          : ` (Wert ${neu.werte[s.name] ?? 50} → ${pz(s.beitrag)} Schaden, bei 100: ${pz(s.koeff)})`;
        syn.push(el('li', { class: s.beitrag > 0.005 ? 'gut' : s.beitrag < -0.005 ? 'schlecht' : '' },
          el('b', {}, SYN_NAMEN[s.name]), text,
          el('br'), el('small', {}, `kommt von: ${QUELLEN[s.name]}`)));
      }
    }
  } else if (vergleich) {
    // Andere Teile: Welche Waffen-Synergien hebt oder senkt diese Wahl?
    const allradNeu = slot === 'antrieb' ? /^kraft/.test(id) : /^kraft/.test(k.antrieb);
    const allradJetzt = /^kraft/.test(k.antrieb);
    const nutzen = [];
    for (const [typ, w] of Object.entries(balance.waffen)) {
      const gruende = Object.keys(w.syn || {}).filter((n) => (n === 'allrad' ? allradNeu && !allradJetzt : (neu.werte[n] ?? 0) - (jetzt.werte[n] ?? 0) >= 3));
      if (gruende.length) nutzen.push([typ, gruende]);
    }
    const eigene = SLOTS.waffe.optionen[k.waffe]?.typ;
    nutzen.sort((a, b) => (b[0] === eigene) - (a[0] === eigene));
    for (const [typ, gr] of nutzen) syn.push(el('li', { class: typ === eigene ? 'gut' : '' }, el('b', {}, WAFFEN_NAME[typ]), ` über ${gr.map((n) => SYN_NAMEN[n]).join(', ')}${typ === eigene ? ' – deine Waffe' : ''}`));
  }
  for (const t of KOMBIS[`${slot}:${id}`] || []) syn.push(el('li', {}, t));
  if (syn.length) teile.push(el('h6', {}, 'Synergien'), el('ul', { class: 'at-syn' }, ...syn));
  return teile;
}

const URSACHE = { aufrichter: ['aufrichter'], strom: ['akku', 'antrieb', 'waffe', 'heckwaffe'], kopflast: ['waffe', 'front'] };
// Kurzfassung für die Auswahlkarte: höchstens drei Primärwerte, die sich um mindestens 5 Punkte ändern, dazu gewonnene und
// verlorene Eigenschaften und ob die Wahl Energie verschenkt
export function kartenWirkung(app, slot, id) {
  const k = app.spiel.konfig;
  const gewaehlt = slot === 'extras' ? (k.extras || []).includes(id) : String(k[slot]) === String(id);
  const jetzt = rechne(app, { ...k, beute: undefined });
  const neu = gewaehlt && slot !== 'extras' ? jetzt : rechne(app, variante(k, slot, id));
  const pfeile = gewaehlt && slot !== 'extras' ? [] : PRIMAER.map((w) => [w, neu.werte[w] - jetzt.werte[w]]).filter(([, d]) => Math.abs(d) >= 5)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3);
  const ids = (eb) => new Set(eb.eigenschaften.map((e) => e.id));
  const vor = ids(jetzt.eb), nach = ids(neu.eb);
  const plus = neu.eb.eigenschaften.filter((e) => !vor.has(e.id)), minus = jetzt.eb.eigenschaften.filter((e) => !nach.has(e.id));
  // Warnzeichen nur an Karten des Bereichs, der die Warnung auslöst (der Aufrichter neben dem Flipper, nicht jede Karte)
  const warn = neu.eb.warnungen.filter((w) => (URSACHE[w.id] || []).includes(slot));
  return { pfeile, plus, minus, warn };
}
export function kartenPfeile(app, slot, id) {
  const r = kartenWirkung(app, slot, id);
  const teile = [
    ...r.pfeile.map(([w, d]) => el('span', { class: d > 0 ? 'plus' : 'minus', title: `${WERT_NAMEN[w]} ${zeichen(d)}` }, icon(w, 11), d > 0 ? '▲' : '▼')),
    ...r.plus.map((e) => el('span', { class: 'plus', title: `Neu: ${e.name}` }, '+', icon(e.id, 11))),
    ...r.minus.map((e) => el('span', { class: 'minus', title: `Fällt weg: ${e.name}` }, '−', icon(e.id, 11))),
  ];
  return {
    pfeile: teile.length ? el('div', { class: 'opt-pfeile' }, ...teile) : null,
    warn: r.warn.length ? el('span', { class: 'opt-warn', title: r.warn.map((w) => w.text).join('\n') }, icon('warnung', 14)) : null,
  };
}

// Eine Karte für die ganze Seite, festgemacht an der Option, über der die Maus steht
let tipp = null;
export function ausbauTippAn(knopf, inhalt) {
  tipp ||= document.body.appendChild(el('div', { class: 'ausbau-tipp versteckt', role: 'tooltip' }));
  tipp.replaceChildren(...inhalt());
  tipp.classList.remove('versteckt');
  const r = knopf.getBoundingClientRect(), t = tipp.getBoundingClientRect();
  const x = Math.max(8, Math.min(window.innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2));
  const oben = r.top - t.height - 10;
  tipp.style.left = `${x}px`;
  tipp.style.top = `${oben >= 8 ? oben : Math.min(window.innerHeight - t.height - 8, r.bottom + 10)}px`;
}
export function ausbauTippAus() { tipp?.classList.add('versteckt'); }
// Beim Scrollen der Auswahl würde die Karte sonst an der alten Stelle hängen bleiben
addEventListener('scroll', ausbauTippAus, true);
