// Regie für Knolle (A, der Rufer) und Staubi (B, der Einheizer): setzt aus den Bausteinen in src/baukasten.js
// (Texte: kommentar/0*.md) zur Laufzeit einen Kommentar zusammen:
//
//   [Farbe] [Ereignis]   – sachlich: wer, was. Ausrufe, Zuspiele, Ketten und Nachsätze sind abgeschaltet.
//
// Ohne Abhängigkeiten außer
// den Texten, damit es sich auch in Node prüfen lässt. Ergebnis: Liste von { wer: 'A' | 'B', text }, Platzhalter
// {p}, {q} und {farbe} bleiben stehen – die füllt kommentar.js.
import { BAUKASTEN as BK } from './baukasten.js';

const zufall = (p) => Math.random() < p;

// Ereignisse, bei denen etwas passiert (Ausruf und Farbe davor möglich)
const AKTION = new Set(['glueck', 'krit', 'treffer', 'abprall', 'ramm', 'wurf', 'rueckschlag', 'teamCombo', 'combo', 'rausch',
  'wand', 'saege', 'boost', 'hausbot', 'wende', 'raus', 'finisherAngebot', 'finisher', 'sieg', 'siegKo', 'siegFinisher',
  'teamSieg', 'grube', 'jury', 'aufgabe', 'sektion']);
const KERN = new Set([...AKTION, 'klemm', 'befreit']);
// Nach diesen Ereignissen ist der Kampf aus – danach darf verabschiedet werden
const ENDE = new Set(['sieg', 'siegKo', 'siegFinisher', 'teamSieg', 'grube', 'jury', 'aufgabe']);
// Finisher: Start, Spruch je Waffe und der Sieg danach – jeweils nur ein einziger Satz
const FINISHER_KURZ = new Set(['finisher', 'finisher je Waffe', 'siegFinisher']);
// Kampfenden, nach denen der Spieler als Sieger feststeht (Aufgabe/Grube: der Gegner ist raus)
const SIEG_ENDE = new Set(['sieg', 'siegKo', 'siegFinisher', 'jury', 'grube', 'aufgabe']);
// Längere Gespräche in ruhigen Phasen (06-plaudereien.md)
const PLAUDERN = false;
// Story-Herausforderung (src/story.js EREIGNISSE) → Baustein
const HERAUSFORDERUNG = {
  manuell: 'funkstoerung-ohne-assistenz', lieferung: 'ersatzteil-nicht-geliefert', strom: 'strom-gedrosselt',
  schaden: 'transportschaden', kurz: 'knappe-sendezeit', tuning: 'gegner-hat-nachgeruestet', ueberzahl: '1-gegen-2',
  partner: 'tag-team', verbot_spinner: 'spinner-verboten', verbot_heck: 'nur-eine-waffe',
  verbot_panzer: 'leichtbau-tag',
};

// Welcher Baustein-Platz gehört zu einem Ereignis aus dem Spiel? [ereignis, platz] oder null
export function platzFuer(art, d = {}) {
  let m;
  if (KERN.has(art) && art !== 'sieg') return [art, 'kern'];
  if (art === 'sieg') return ['sieg', d.spielerGewinnt === false ? 'verloren' : 'kern'];
  if ((m = /^sektion_(deckel|front|heck|waffe|links|rechts)$/.exec(art))) return ['sektion', /links|rechts/.test(m[1]) ? 'rad' : m[1]];
  if (/^(nochDrei|nochZwei|teamAllein)$/.test(art)) return ['nochDrei / nochZwei / teamAllein', art];
  if (/^(zustand75|zustand50|zustand25|lage)$/.test(art)) return ['zustand', art];
  if (/^tempo(0|2|3|Ruhe)$/.test(art)) return ['tempo', art];
  if (art === 'minute' || art === 'zehn') return ['zeit', art];
  if (art === 'ruhe') return ['ruhe', zufall(0.3) ? 'an-den-partner' : 'kern'];
  if (/^finisher_/.test(art)) return ['finisher je Waffe', art];
  if (/^(revanche3?|serie_sieg|serie_pech)$/.test(art)) return ['revanche / serie', art];
  if ((m = /^turnierWeiter_(\w+)$/.exec(art))) return ['turnierWeiter', `${m[1]}-${d.spielerGewinnt === false ? 'niederlage' : 'sieg'}`];
  if ((m = /^(fakt_[a-z]+)_(.+)$/.exec(art))) return [m[1], m[2]];
  if ((m = /^(duell|vorteil|stat)_(.+)$/.exec(art))) return [m[1], m[2]];
  return null;
}

// Platzhalter mitten im Satz („{farbe} bei {p}!“, „TEAM {FARBE} GEWINNT!“): Der Satz ist für jede Farbe und Prozentzahl
// einzeln vertont. Steht ein Platzhalter allein („{p}“), ist er ein eigener kurzer Clip.
export const istVorlage = (t) => /\{(farbe|FARBE|p|q)\}/.test(t) && !/^\{(p|q|farbe)\}$/.test(t);
export const fuelle = (t, farbe, p, q) => t.replace(/\{FARBE\}/g, farbe.toUpperCase()).replace(/\{farbe\}/g, farbe)
  .replace(/\{p\}/g, `${p} Prozent`).replace(/\{q\}/g, `${q} Prozent`);

export const kennt = (art) => art === 'plauderei' || /^hallo|^turnier_/.test(art) || !!zeilen(platzFuer(art, {}));

function zeilen(p) {
  return p ? BK[p[0]]?.[p[1]] || null : null;
}

export class Regie {
  // waehle(schluessel, liste): Zufall ohne Wiederholung (aus kommentar.js)
  constructor(waehle) { this.waehle = waehle; }

  // Eine Zeile für einen Sprecher ziehen (nur Zeilen, die dieser Sprecher sagen darf), zerlegt in Teile. Hat der Platz
  // keine Zeile für ihn (in der kleinen Auswahl gehört jede Zeile fest einem), sagt es eben der andere.
  zeile(p, wer) {
    const alle = zeilen(p);
    if (!alle) return [];
    let passend = wer ? alle.filter(([s]) => !s || s === wer) : alle;
    if (!passend.length) passend = alle;
    const [s, t] = this.waehle(`bk:${p.join('/')}:${wer || ''}`, passend);
    return zerlege(t, s || wer || 'A');
  }

  modus(k) { return k?.art === 'leiter' ? 'story' : k?.art === 'turnier' ? 'turnier' : 'arena'; }

  // art: Ereignis, prio: Vorrang (0–5), d: { farbe (bekannt?), spielerGewinnt, mehr }, k: Kampf (art, stufe, …), rede: Redefreude
  baue(art, prio, d, k, rede) {
    if (art === 'plauderei') return this.plauderei(k);
    if (/^hallo|^turnier_/.test(art)) return this.hallo(k);
    let p = platzFuer(art, d);
    // Liga: Es gibt keine Gruppen, nur die Tabelle – der Ausgang klingt anders
    if (p?.[0] === 'turnierWeiter' && k?.turnier?.format === 'liga' && /^gruppe-/.test(p[1])) p = ['turnierWeiter', p[1].replace('gruppe', 'liga')];
    if (!zeilen(p)) return null;
    const [ereignis] = p;
    // Story-Sieg mit Kampfnamen aus der Walze: Knolle nennt zum Schluss den Sieger beim Namen („Sieger ist … Eisenspalter!“)
    const siegerRuf = () => (k?.art === 'leiter' && k.kampfname && d.spielerGewinnt === true && SIEG_ENDE.has(art) && BK.story?.sieger
      ? this.zeile(['story', 'sieger'], 'A') : []);
    // Beim Finisher spricht das Bild: je Moment genau ein Satz – kein Ausruf davor, kein Auffangen, kein Nachsatz, kein Abschied
    if (FINISHER_KURZ.has(ereignis)) return [...this.zeile(p, null), ...siegerRuf()];
    const aus = [];
    const aktion = AKTION.has(ereignis) || ereignis === 'finisher je Waffe';
    // Erzählt eher Staubi (Zustand in Prozent, Wissen), sonst meist Knolle – aber auch Staubi sagt ab und zu an, was passiert.
    // Hat der Platz keine Zeile für den Gewählten, sagt es der andere (zeile()).
    const erzaehler = ereignis === 'zustand' || ereignis === 'revanche / serie' || ereignis === 'stat' ? 'B'
      : /^fakt_|^duell$|^vorteil$/.test(ereignis) ? (zufall(0.5) ? 'B' : 'A') : zufall(0.35) ? 'B' : 'A';

    // Sachlich: kein Ausruf davor, kein Auffangen, kein Nachsatz – nur wer (Farbe) und was passiert ist.
    // Die Bausteine dafür (ausruf, zuspiel, antwort, kette, nachsatz, abschied, echte-namen) bleiben in den Texten liegen.
    // 2. Farbe davor – bei Aktionen mit bekanntem Bot, bei Vorteil/Statistik immer (die Texte nennen keine Farbe).
    // Sie sagt, wer auch das Ereignis sagt.
    const kern = this.zeile(p, erzaehler);
    // Fakten zum Aufbau („Fährt einen Vertikalspinner!“) brauchen die Farbe, sonst weiß keiner, wessen Bot gemeint ist
    const farbeNoetig = ereignis === 'vorteil' || /^fakt_|^duell$/.test(ereignis) || (ereignis === 'stat' && p[1] !== 'treffer');
    if (d.farbe && (farbeNoetig || (aktion && ereignis !== 'finisher je Waffe' && zufall(0.85)))) {
      aus.push({ wer: kern[0]?.wer || erzaehler, text: '{farbe}', laut: prio >= 4 });
    }
    // 3. das Ereignis selbst – beim Zustand ohne Farbe im Satz kommt sie davor, damit klar ist, wen es betrifft
    if (ereignis === 'zustand' && p[1] !== 'lage' && d.farbe && !kern.some((t) => t.text.includes('{farbe}'))) {
      aus.push({ wer: kern[0]?.wer || erzaehler, text: '{farbe}' });
    }
    aus.push(...kern);
    // Turniersieg: dazu, was die Klasse freischaltet
    if (ereignis === 'turnierWeiter' && p[1] === 'finale-sieg' && BK.turnierWeiter?.[`preis/${k?.turnier?.preis}`]) {
      aus.push(...this.zeile(['turnierWeiter', `preis/${k.turnier.preis}`], null));
    }
    // Nennt der Satz den Sieger schon („Und der Sieger ist … Blau!“), steht dort der Name statt der Farbe – sonst kommt der Ruf dazu
    if (siegerRuf().length) {
      const i = aus.findIndex((t, j) => /sieger|gewinnt|gewonnen/i.test(t.text) && aus[j + 1]?.text === '{farbe}');
      if (i >= 0) aus[i + 1] = { wer: aus[i + 1].wer, text: '{kampfname}' };
      else aus.push(...siegerRuf());
    }
    return aus;
  }

  // Begrüßung: gleich zur Sache – was heute ansteht (Liga, Boss, Turnierrunde, Halle). Kein Vorstellen der beiden.
  hallo(k = {}) {
    const aus = [];
    if (k.art === 'leiter') {
      const s = k.story || {};
      const platz = k.legende ? 'legende' : k.boss ? 'boss' : s.rivale ? 'rivale' : k.stufe > 1 && k.stufe % 10 === 1 ? 'kapitel-start' : 'hallo';
      aus.push(...this.zeile(['story', platz], null));
      // Knolle ruft den Kampfnamen aus, wenn er aus der Walze stammt (nicht bei jedem Kampf)
      if (k.kampfname && BK.story?.kampfname && zufall(0.6)) aus.push(...this.zeile(['story', 'kampfname'], 'A'));
      // In welcher Liga (Kapitel, je zehn Stufen) – nach dem Ende der Geschichte nicht mehr
      const liga = Math.floor(((k.stufe || 1) - 1) / 10) + 1;
      if (BK.story?.[`liga/${liga}`]) aus.push(...this.zeile(['story', `liga/${liga}`], null));
      if (HERAUSFORDERUNG[s.ereignis]) aus.push(...this.zeile(['story', `herausforderung/${HERAUSFORDERUNG[s.ereignis]}`], null));
    } else if (k.art === 'turnier') {
      aus.push(...this.turnierHallo(k));
    } else {
      const team = /^team/.test(k.modus || ''), frei = /^frei/.test(k.modus || '');
      aus.push(...this.zeile(['arena', team ? 'hallo-team' : frei ? 'hallo-alle-gegen-alle' : 'hallo-duell'], null));
      const halle = k.halle === 'saegewerk' ? (zufall(0.5) ? 'saegewerk' : 'bodensaege') : k.halle;
      if (halle && BK.arena[`halle/${halle}`] && zufall(halle === 'werkhalle' ? 0.3 : 0.7)) aus.push(...this.zeile(['arena', `halle/${halle}`], null));
    }
    return aus;
  }

  // Turnier: Format (beim ersten Kampf immer), Runde passend zum Format, Spieltag, Klasse, Mitspieler, Forschung, Doppel.
  // k.turnier: { format, klasse ('100' … 'offen'), preis, spieltag, tage, menschen, forschung, zweier } aus der Arena
  turnierHallo(k) {
    const t = k.turnier || {}, T = BK.turnier || {}, aus = [];
    const dazu = (platz) => { if (T[platz]) aus.push(...this.zeile(['turnier', platz], null)); };
    const runde = k.runde || 'gruppe', liga = t.format === 'liga';
    const erster = runde === 'gruppe' ? !t.spieltag : t.format === 'pokal' && runde === 'achtel';
    if (T[`format/${t.format}`] && (erster || zufall(0.25))) dazu(`format/${t.format}`);
    else if (zufall(0.3)) dazu('hallo');
    dazu(liga ? 'runde/liga' : runde === 'gruppe' && T[`runde/gruppe-${t.format}`] && zufall(0.7) ? `runde/gruppe-${t.format}` : `runde/${runde}`);
    if (runde === 'gruppe' && t.tage > 1 && t.spieltag === t.tage - 1) dazu('spieltag/letzter');
    else if (runde === 'gruppe' && erster && zufall(0.4)) dazu('spieltag/erster');
    if (t.klasse && (erster || zufall(0.35))) dazu(`klasse/${t.klasse}`);
    if (t.menschen) dazu('menschen');
    if (t.zweier && (erster || zufall(0.3))) dazu('zweier');
    if (t.forschung && (erster || zufall(0.2))) dazu('forschung');
    else if (!erster && t.klasse !== 'offen' && zufall(0.12)) dazu('energie');
    return aus;
  }

  // Ein längeres Gespräch für ruhige Phasen: passend zum Modus oder allgemein, selten über die Namen
  // Zurzeit aus: Die Plaudereien sind reines Geplänkel ohne Bezug zum Kampf.
  plauderei(k) {
    if (!PLAUDERN) return null;
    const m = this.modus(k);
    const titel = (blk) => Object.keys(BK[blk] || {}).filter((t) => /^\d+ – /.test(t));
    const blk = zufall(0.05) && titel('namen').length ? 'namen' : zufall(0.4) && titel(m).length ? m : 'allgemein';
    const liste = titel(blk);
    if (!liste.length) return null;
    return BK[blk][this.waehle(`bk:plauderei:${blk}`, liste)].flatMap(([s, t]) => zerlege(t, s || 'A'));
  }
}

// Eine Zeile in sprechbare Teile: Ketten „A: … / B: …“ wechseln den Sprecher, „ | “ trennt Teile eines Sprechers
export function zerlege(text, wer) {
  const stuecke = / \/ [AB]: /.test(text) || /^[AB]: /.test(text) ? text.split(' / ') : [text];
  const aus = [];
  for (let st of stuecke) {
    const m = /^([AB]): (.*)$/.exec(st.trim());
    if (m) { wer = m[1]; st = m[2]; }
    for (const t of st.split(' | ')) if (t.trim()) aus.push({ wer, text: t.trim() });
  }
  return aus;
}
