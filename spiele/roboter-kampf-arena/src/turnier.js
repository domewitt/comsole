// Turniermodus: Gruppenphase und K.-o. (oder Liga bzw. Pokal) in einer Energieklasse. Wer gewinnt, bekommt den goldenen
// Schweißhelm und den Preis der Klasse (src/turnierPreise.js: Farbverläufe, CFK, Chrom, Heckwaffe, Gold). Formate siehe FORMATE: 32, 16 oder 8 Bots mit
// Vierergruppen, ein Pokal mit 16 Bots (sofort K.-o.) und eine Liga mit 6 Bots (jeder gegen jeden).
// Sechs Energieklassen (src/klassen.js): Nur die Energie der Klasse begrenzt den Bau.
// Menschen: Beliebig viele Spieler (bis zur Teilnehmerzahl des Formats) treten an einem Rechner an, jeder mit eigenem
// Bot (t.spieler, Umschalten in der Garage: t.aktiv). Treffen zwei Menschen aufeinander, fahren beide gegeneinander.
// Bau: 'frei' – alles ohne Forschung (Spieler 1 nutzt den Turnier-Bot der Klasse aus spiel.turnierBots, die anderen ein
// eigenes Profil); 'forschung' – jeder startet mit Grundteilen und Startkapital und erforscht mit den Punkten aus seinen
// Turnierkämpfen neue Teile (eigene Forschung je Spieler, getrennt von der Story).
// Die Kämpfe mit Menschen werden in der Arena ausgetragen, alle anderen Paarungen würfelt das Turnier nach Stärke aus.
// Der Stand liegt im Spielstand (spiel.turnier) – man kann zwischendurch in die Garage und weiterbauen.
// Zu zweit (t.zweier): Alle Teilnehmer sind Zweierteams, jeder Kampf ist 2 gegen 2. Spieler 1 fährt den Bot aus der
// Garage, Spieler 2 den Bot und die Steuerung, die im Mehrspieler-Menü gewählt sind (spiel.mehr.p2Bot / p2Eingabe).
import { gegnerFuerStufe, istBoss, belohnung } from './leiter.js';
import { SLOTS, STANDARD_KONFIG, energieKosten, kennzahlen } from './module.js';
import { KLASSEN, klasseEnergieText } from './klassen.js';
import { preisDerKlasse } from './turnierPreise.js';
import { verlaufCss } from './verlauf.js';
import { TEAM_FARBEN } from './mehrspieler.js';
import { clone } from './blueprints.js';
import { el, info, modal } from './ui.js';
import { modellBild } from './modell.js';
import { icon } from './icons.js';

export const GRADE = KLASSEN; // ältere Stellen sprechen noch von „Grad“ – gemeint ist die Klasse
export const TURNIER_VERSION = 3; // 3: Formate, mehrere Spieler, Turnierforschung (Stände der Version 2 werden aufgefrischt)
export const RUNDEN_NAME = { gruppe: 'Gruppenphase', achtel: 'Achtelfinale', viertel: 'Viertelfinale', halb: 'Halbfinale', finale: 'Finale' };
const RUNDEN_ARENA = { gruppe: 'werkhalle', achtel: 'grube', viertel: 'saegewerk', halb: 'grube', finale: 'werkhalle' };
const RUNDEN_MAL = { gruppe: 0.8, achtel: 1, viertel: 1.25, halb: 1.5, finale: 2 };
const KO_RUNDE = { 8: 'achtel', 4: 'viertel', 2: 'halb', 1: 'finale' }; // nach Zahl der Paarungen
const SIEG_BONUS = 4;   // Turniersieg: so viele Siege obendrauf
const VIZE_BONUS = 1;   // verlorenes Finale
// Turnierforschung: Startkapital und Trostpunkte (in Siegen der Gruppenphase gerechnet)
const START_KAPITAL = 4;
const TROST = 0.4;
// Jeder gegen jeden in der Vierergruppe: drei Spieltage mit je zwei Paarungen (Plätze in der Gruppe)
const SPIELTAGE = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const GRUPPEN = 'ABCDEFGH'.split('');

// Turnierformate: n Teilnehmer, gruppen = Zahl der Vierergruppen (0 = sofort K.-o.), liga = jeder gegen jeden
export const FORMATE = {
  gross: { name: '32er', n: 32, gruppen: 8, info: '32 Bots · acht Vierergruppen, dann K.-o. ab dem Achtelfinale' },
  mittel: { name: '16er', n: 16, gruppen: 4, info: '16 Bots · vier Vierergruppen, dann K.-o. ab dem Viertelfinale' },
  klein: { name: '8er', n: 8, gruppen: 2, info: '8 Bots · zwei Vierergruppen, dann Halbfinale und Finale' },
  pokal: { name: 'Pokal', n: 16, gruppen: 0, info: '16 Bots · sofort K.-o. – wer verliert, ist raus' },
  liga: { name: 'Liga', n: 6, liga: true, info: '6 Bots · jeder gegen jeden, die meisten Punkte gewinnen' },
};
export const formatVon = (t) => FORMATE[t?.format] || FORMATE.gross;

// Farben der Spieler: erst die Teamfarben, danach gleichmäßig über den Farbkreis
export const spielerFarbe = (i) => TEAM_FARBEN[i] || `hsl(${Math.round((i * 137.5) % 360)}, 70%, 55%)`;

const mitte = (grad) => Math.round((GRADE[grad].von + GRADE[grad].bis) / 2);
// FP je Sieg: wie ein Leitersieg auf der Klassen-Mitte – aber nie mehr als auf der eigenen Leiterstufe. Mit freiem Bau ist
// jede Klasse sofort spielbar; die Forschung soll trotzdem über die Leiter wachsen, nicht über eine hohe Turnierklasse.
// In der Turnierforschung gehen die Punkte nicht in die Story, deshalb gilt dort die Leiterstufe nicht.
const basis = (grad, stufe = Infinity) => 12 + 4 * Math.min(mitte(grad), stufe);
export const startKapital = (grad) => basis(grad) * START_KAPITAL;
// Höchstlohn, wenn man alles gewinnt – je nach Format unterschiedlich viele Runden
export function turnierHoechstLohn(grad, stufe, format = 'gross') {
  const F = FORMATE[format] || FORMATE.gross;
  let mal = 0;
  if (F.liga) mal = RUNDEN_MAL.gruppe * (F.n - 1);
  else {
    let paare = F.gruppen ? F.gruppen : F.n / 2;
    if (F.gruppen) mal += RUNDEN_MAL.gruppe * SPIELTAGE.length;
    for (; paare >= 1; paare /= 2) mal += RUNDEN_MAL[KO_RUNDE[paare]];
  }
  return Math.round(basis(grad, stufe) * (mal + SIEG_BONUS));
}

function mischen(liste) {
  for (let i = liste.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [liste[i], liste[j]] = [liste[j], liste[i]]; }
  return liste;
}

// Jeder gegen jeden (Kreismethode): n − 1 Spieltage, jeder spielt an jedem Spieltag einmal
function jederGegenJeden(n) {
  const r = Array.from({ length: n }, (_, i) => i), tage = [];
  for (let t = 0; t < n - 1; t++) {
    tage.push(Array.from({ length: n / 2 }, (_, i) => [r[i], r[n - 1 - i]]));
    r.splice(1, 0, r.pop());
  }
  return tage;
}

// Bit-Umkehr: verteilt die Menschen im Pokal so über den Baum, dass sie sich möglichst spät treffen
const bitUmkehr = (i, bits) => { let r = 0; for (let b = 0; b < bits; b++) r = (r << 1) | ((i >> b) & 1); return r; };

// Ein neues Profil für Spieler i: eigener Bot, eigene Turnierforschung
function neuesProfil(i, grad, bau) {
  const f = spielerFarbe(i);
  return {
    nr: i,
    konfig: JSON.parse(JSON.stringify(STANDARD_KONFIG)),
    aussehen: { name: `Spieler ${i + 1}`, nummer: i + 1, farbe: f.startsWith('#') ? f : '#e63946', akzent: '#ffb703' },
    tuning: { panzer: 0, waffe: 0, antrieb: 0, praezision: 0 },
    erforscht: [],
    fp: bau === 'forschung' ? startKapital(grad) : 0,
    verdient: 0,
  };
}

// opt: { format, menschen (Zahl der Spieler), zweier, bau: 'frei' | 'forschung' }
export function neuesTurnier(grad, opt = {}) {
  if (typeof opt === 'boolean') opt = { zweier: opt }; // alte Aufrufe: neuesTurnier(grad, zweier)
  const F = FORMATE[opt.format] || FORMATE.gross, G = GRADE[grad];
  const zweier = !!opt.zweier;
  const bau = zweier ? 'frei' : opt.bau === 'forschung' ? 'forschung' : 'frei';
  const anzahl = zweier ? 1 : Math.max(1, Math.min(F.n, Math.round(opt.menschen || 1)));
  const namen = new Set();
  const eindeutig = (basis) => {
    let name = basis;
    for (let n = 2; namen.has(name); n++) name = `${basis} ${['', '', 'II', 'III', 'IV', 'V'][n] || n}`;
    namen.add(name);
    return name;
  };
  // Die Computer-Bots gleichmäßig über den Stärkebereich verteilt; jeder ist eine eigene Bauweise (Variante)
  const nKi = F.n - anzahl;
  const ki = Array.from({ length: nKi }, (_, i) => {
    let stufe = G.von + Math.floor(i * (G.bis - G.von + 1) / nKi);
    if (istBoss(stufe)) stufe = Math.max(G.von, stufe - 1);
    const variante = 1 + i + grad * 40 + Math.floor(Math.random() * 400) * 31;
    const g = gegnerFuerStufe(stufe, variante, null, G.energie);
    const id = anzahl + i;
    if (!zweier) return { id, stufe, variante, name: eindeutig(g.name), waffe: g.konfig.waffe };
    // Zweierteam: ein zweiter Bot derselben Stärke in einer anderen Bauweise
    let variante2 = variante + 7919, g2 = gegnerFuerStufe(stufe, variante2, null, G.energie);
    for (let n = 0; n < 4 && g2.name === g.name; n++) g2 = gegnerFuerStufe(stufe, variante2 += 13, null, G.energie);
    return { id, stufe, variante, variante2, name: eindeutig(`${g.name} & ${g2.name}`), waffe: g.konfig.waffe };
  });
  const menschen = Array.from({ length: anzahl }, (_, i) => ({ id: i, mensch: true, sp: i, stufe: mitte(grad) }));
  // Spieler 1 baut im freien Bau am Turnier-Bot der Klasse (wie bisher), alle anderen an einem eigenen Profil
  const spieler = menschen.map((_, i) => (i === 0 && bau === 'frei' ? { nr: 0, klasse: true, verdient: 0 } : neuesProfil(i, grad, bau)));
  const sortiert = [...ki].sort((a, b) => b.stufe - a.stufe);
  let gruppen = [], plan = SPIELTAGE, runde = 'gruppe';
  const ko = {};
  if (F.liga) {
    gruppen = [{ name: 'Liga', ids: mischen([...menschen, ...ki].map((x) => x.id)) }];
    plan = jederGegenJeden(F.n);
  } else if (F.gruppen) {
    // Lostöpfe nach Stärke: In jeder Gruppe landet ein Bot aus jedem Topf, die Menschen in den schwächsten Töpfen
    const G4 = F.gruppen, alle = [...sortiert, ...menschen];
    const toepfe = [0, 1, 2, 3].map((p) => mischen(alle.slice(p * G4, (p + 1) * G4)));
    gruppen = GRUPPEN.slice(0, G4).map((name, g) => ({ name, ids: toepfe.map((t) => t[g].id) }));
  } else {
    // Pokal: sofort K.-o.; die Menschen so verteilt, dass sie sich möglichst spät treffen
    const P = F.n / 2, bits = Math.round(Math.log2(P));
    const paare = Array.from({ length: P }, () => [null, null]);
    menschen.forEach((m, k) => { paare[bitUmkehr(k % P, bits)][k < P ? 0 : 1] = m.id; });
    const rest = mischen(ki.map((x) => x.id));
    for (const p of paare) for (const s of [0, 1]) if (p[s] === null) p[s] = rest.pop();
    runde = KO_RUNDE[P];
    ko[runde] = paare;
  }
  return { v: TURNIER_VERSION, grad, format: Object.keys(FORMATE).find((k) => FORMATE[k] === F), zweier, bau, teilnehmer: [...menschen, ...ki], spieler, aktiv: 0,
    gruppen, plan, spiele: [], runde, spieltag: 0, ko, fp: 0, raus: {}, aus: null, fertig: false, sieger: null, start: Date.now() };
}

// Turniere aus älteren Spielständen (Version 2: ein Mensch, 32 Bots) auf den neuen Aufbau bringen
export function turnierAuffrischen(t) {
  if (!t || t.v === TURNIER_VERSION) return t;
  if (t.v !== 2) return null;
  t.format ||= 'gross';
  t.bau ||= 'frei';
  t.plan ||= SPIELTAGE;
  t.raus ||= {};
  if (!t.spieler) {
    t.spieler = [{ nr: 0, klasse: true, verdient: t.fp || 0 }];
    t.teilnehmer[0].sp = 0;
    if (t.aus) t.raus[0] = t.aus;
  }
  t.aktiv ??= 0;
  t.v = TURNIER_VERSION;
  return t;
}

export const istMensch = (t, id) => !!t.teilnehmer[id]?.mensch;
export const menschenIds = (t) => t.teilnehmer.filter((x) => x.mensch).map((x) => x.id);
// Spieler im Rennen: noch nicht ausgeschieden
export const imRennen = (t, id) => !t.raus?.[id] && !(t.fertig && t.sieger !== id);

// Paarungen des aktuellen Schritts (ein Spieltag der Gruppenphase bzw. Liga oder eine K.-o.-Runde)
function paarungen(t) {
  if (t.runde === 'gruppe') return t.gruppen.flatMap((g) => t.plan[t.spieltag].map(([i, j]) => ({ a: g.ids[i], b: g.ids[j], gruppe: g.name })));
  return (t.ko[t.runde] || []).map(([a, b]) => ({ a, b }));
}
const ergebnisVon = (t, p) => t.spiele.find((s) => s.runde === t.runde && (t.runde !== 'gruppe' || s.spieltag === t.spieltag) && s.a === p.a && s.b === p.b);
const offen = (t) => paarungen(t).filter((p) => !ergebnisVon(t, p));

// Der nächste Kampf mit Menschen – oder null, wenn keiner mehr dabei ist oder das Turnier vorbei ist.
// links: der Mensch (bei zwei Menschen der erste), rechts: sein Gegner (gegner: ebenso, für ältere Stellen)
export function aktuellesSpiel(t) {
  if (!t || t.fertig) return null;
  const p = offen(t).find((x) => istMensch(t, x.a) || istMensch(t, x.b));
  if (!p) return null;
  const links = istMensch(t, p.a) ? p.a : p.b, rechts = links === p.a ? p.b : p.a;
  return { ...p, links, rechts, gegner: rechts, zweiMenschen: istMensch(t, rechts), runde: t.runde };
}

// Alle noch offenen Kämpfe mit Menschen in diesem Schritt (für die Übersicht)
export const offeneMenschenSpiele = (t) => (t && !t.fertig ? offen(t).filter((x) => istMensch(t, x.a) || istMensch(t, x.b)) : []);

// Computer gegen Computer: Der Stärkere gewinnt meistens, aber nicht immer
// Siegchance von a gegen b (nur unter Computer-Bots aussagekräftig – die Stufe der Menschen ist im Turnier geschätzt)
export const siegChance = (t, a, b) => 1 / (1 + Math.exp(-(t.teilnehmer[a].stufe - t.teilnehmer[b].stufe) / 2.5));

// Wie ein Kampf ausging: K.o., Grube (nur in Hallen mit Grube) oder Jury – knappe Kämpfe gehen meist zur Jury
function ausgangWuerfeln(t, marge) {
  if (marge < 26) return 'jury';
  return RUNDEN_ARENA[t.runde] === 'grube' && Math.random() < 0.35 ? 'grube' : 'ko';
}

function auswuerfeln(t, a, b) {
  const marge = Math.round(12 + Math.random() * 60);
  return { sieger: Math.random() < siegChance(t, a, b) ? a : b, marge, ausgang: ausgangWuerfeln(t, marge) };
}

export function tabelle(t, g) {
  const zeilen = new Map(g.ids.map((id) => [id, { id, sp: 0, s: 0, n: 0, pkt: 0, diff: 0 }]));
  const spiele = t.spiele.filter((s) => s.gruppe === g.name);
  for (const s of spiele) {
    for (const id of [s.a, s.b]) {
      const z = zeilen.get(id), sieg = s.sieger === id;
      z.sp++;
      if (sieg) { z.s++; z.pkt += 3; z.diff += s.marge; } else { z.n++; z.diff -= s.marge; }
    }
  }
  const direkt = (x, y) => { const s = spiele.find((q) => (q.a === x && q.b === y) || (q.a === y && q.b === x)); return s ? (s.sieger === x ? -1 : 1) : 0; };
  return [...zeilen.values()].sort((x, y) => y.pkt - x.pkt || y.diff - x.diff || direkt(x.id, y.id) || t.teilnehmer[y.id].stufe - t.teilnehmer[x.id].stufe);
}

// Ergebnis eines Kampfs eintragen
// ausgang: 'ko', 'grube' oder 'jury' (für den Turnierbaum)
export function ergebnisEintragen(t, p, sieger, marge, ausgang = null) {
  const e = { runde: t.runde, spieltag: t.spieltag, gruppe: p.gruppe || null, a: p.a, b: p.b, sieger, marge, ausgang };
  t.spiele.push(e);
  return e;
}

// Einen Schritt weiterspielen: alle offenen Paarungen ohne Menschen auswürfeln. Sind danach alle Paarungen des Schritts
// gespielt, geht es zum nächsten Spieltag bzw. zur nächsten Runde – sonst warten noch Kämpfe mit Menschen.
export function schrittSpielen(t) {
  if (!t || t.fertig) return;
  for (const p of offen(t)) {
    if (istMensch(t, p.a) || istMensch(t, p.b)) continue;
    const r = auswuerfeln(t, p.a, p.b);
    ergebnisEintragen(t, p, r.sieger, r.marge, r.ausgang);
  }
  if (offen(t).length) return;
  weiterschalten(t);
  // Ist kein Mensch mehr dabei, merkt sich das Turnier, wo der letzte ausgeschieden ist
  const ids = menschenIds(t);
  if (!t.aus && ids.length && ids.every((id) => t.raus[id])) t.aus = t.zuletztRaus;
}

// Bis zum Ende auswürfeln – nur sinnvoll, wenn keine Menschen mehr kämpfen
export function turnierZuEnde(t) {
  for (let n = 0; n < 200 && !t.fertig && !aktuellesSpiel(t); n++) schrittSpielen(t);
}

function weiterschalten(t) {
  const F = formatVon(t);
  const rausWenn = (id, runde) => { if (istMensch(t, id) && !t.raus[id]) t.raus[id] = t.zuletztRaus = runde; };
  if (t.runde === 'gruppe') {
    t.spieltag++;
    if (t.spieltag < t.plan.length) return;
    const tab = Object.fromEntries(t.gruppen.map((g) => [g.name, tabelle(t, g)]));
    if (F.liga) {
      const liste = tab[t.gruppen[0].name];
      t.fertig = true;
      t.sieger = liste[0].id;
      for (const z of liste.slice(1)) rausWenn(z.id, 'gruppe');
      return;
    }
    // Gruppensieger gegen Gruppenzweite; die Hälften sind so gelegt, dass sich zwei aus derselben Gruppe erst im Finale wiedersehen
    const n = t.gruppen.map((g) => g.name), p = (name, i) => tab[name][i].id, paare = [];
    for (let i = 0; i < n.length; i += 2) paare.push([p(n[i], 0), p(n[i + 1], 1)]);
    for (let i = 0; i < n.length; i += 2) paare.push([p(n[i + 1], 0), p(n[i], 1)]);
    t.runde = KO_RUNDE[paare.length];
    t.ko[t.runde] = paare;
    const weiter = new Set(paare.flat());
    for (const id of menschenIds(t)) if (!weiter.has(id)) rausWenn(id, 'gruppe');
    return;
  }
  const paare = t.ko[t.runde];
  const sieger = paare.map(([a, b]) => t.spiele.find((s) => s.runde === t.runde && s.a === a && s.b === b)?.sieger);
  paare.forEach(([a, b], i) => rausWenn(sieger[i] === a ? b : a, t.runde));
  if (t.runde === 'finale') { t.fertig = true; t.sieger = sieger[0]; return; }
  const naechste = KO_RUNDE[sieger.length / 2];
  t.ko[naechste] = [];
  for (let i = 0; i < sieger.length; i += 2) t.ko[naechste].push([sieger[i], sieger[i + 1]]);
  t.runde = naechste;
}

// Wiederholungen der K.-o.-Kämpfe mit Menschen (je ein 30-s-Video) liegen in IndexedDB – zu groß für den Spielstand.
// Es bleiben nur die des laufenden Turniers; ein neues Turnier räumt die alten weg.
const REPLAY_DB = 'botschmiede-turnier-wiederholungen';
export const replaySchluessel = (t, s) => `${t.start}|${s.runde}|${s.a}|${s.b}`;
function replayDb() {
  return new Promise((ok, fehler) => {
    const r = indexedDB.open(REPLAY_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('videos');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fehler(r.error);
  });
}
async function replayAblegen(start, schluessel, blob) {
  const db = await replayDb();
  await new Promise((ok, fehler) => {
    const tx = db.transaction('videos', 'readwrite'), st = tx.objectStore('videos');
    // Alte Turniere wegräumen
    st.getAllKeys().onsuccess = (e) => { for (const k of e.target.result) if (!String(k).startsWith(`${start}|`)) st.delete(k); };
    st.put(blob, schluessel);
    tx.oncomplete = ok; tx.onerror = () => fehler(tx.error);
  });
}
export async function replayHolen(schluessel) {
  const db = await replayDb();
  return new Promise((ok) => {
    const r = db.transaction('videos').objectStore('videos').get(schluessel);
    r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null);
  });
}

// Goldener Schweißhelm als Bild (gold = gewonnen, sonst in mattem Stahlgrau): Schale in Dreiviertelansicht mit
// Mittelgrat unter dem Sichtfenster, Filterglas im verschraubten Rahmen, Ratschenknopf der Kopfhalterung an der Seite.
const HELM_FARBEN = {
  gold: { licht: '#fff4c4', hell: '#f3cf63', mitte: '#c8912a', tief: '#7a520e', dunkel: '#3f2a05', seite1: '#b98424', seite2: '#5c3d08', rahmen1: '#9c6e18', rahmen2: '#4f3507', glanz: '#fffbe6' },
  leer: { licht: '#b9c0c9', hell: '#8a939e', mitte: '#5d6671', tief: '#3a414a', dunkel: '#1b1f24', seite1: '#4d555f', seite2: '#262b31', rahmen1: '#3b424b', rahmen2: '#1c2025', glanz: '#e6ecf2' },
};
export function helmBild(gold = true, groesse = 64) {
  const box = el('span', { class: `helm-bild ${gold ? 'gold' : 'leer'}`, style: `width:${groesse}px;height:${groesse}px` });
  const f = HELM_FARBEN[gold ? 'gold' : 'leer'], id = `hg${Math.random().toString(36).slice(2, 8)}`;
  // Dreiviertelansicht: Das Gesicht schaut leicht nach links, rechts sieht man die Flanke mit dem Ratschenknopf.
  const schale = 'M20 16 C30 7 50 4 64 7 C71 18 74 34 74 52 C74 68 68 82 37 97 C27 92 17 82 13 68 C9 52 10 34 14 25 C16 21 18 18 20 16 Z';
  box.innerHTML = `<svg viewBox="0 0 100 100" width="${groesse}" height="${groesse}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}f" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="${f.licht}"/><stop offset="0.2" stop-color="${f.hell}"/><stop offset="0.6" stop-color="${f.mitte}"/><stop offset="1" stop-color="${f.tief}"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stop-color="${f.seite2}"/><stop offset="0.35" stop-color="${f.seite1}"/><stop offset="0.8" stop-color="${f.seite2}"/><stop offset="1" stop-color="${f.tief}"/></linearGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="${f.rahmen1}"/><stop offset="1" stop-color="${f.rahmen2}"/></linearGradient>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2e4a39"/><stop offset="0.5" stop-color="#13231a"/><stop offset="1" stop-color="#060b08"/></linearGradient>
      <radialGradient id="${id}h" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${f.glanz}" stop-opacity="1"/><stop offset="0.4" stop-color="${f.glanz}" stop-opacity="0.45"/><stop offset="1" stop-color="${f.glanz}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}k" cx="0.36" cy="0.32" r="0.7"><stop offset="0" stop-color="${f.licht}"/><stop offset="0.4" stop-color="${f.mitte}"/><stop offset="1" stop-color="${f.dunkel}"/></radialGradient>
      <clipPath id="${id}c"><path d="${schale}"/></clipPath>
    </defs>
    <path d="M58 5.5 C76 7.5 90 20 94 40 C97 58 92 76 80 86.5 C68 94.5 50 97.5 37 97 Z" fill="url(#${id}s)"/>
    <path d="M70 10 C84 18 91 32 92 48" fill="none" stroke="${f.glanz}" stroke-width="1.3" stroke-linecap="round" opacity="0.3"/>
    <path d="M15 71 C20 84 28 92 37 97 C52 96.5 68 92.5 80.5 86.5 C70 94 52 99.6 37 99.6 C26 96 18 85 15 71 Z" fill="${f.dunkel}"/>
    <path d="M58 5.5 C76 7.5 90 20 94 40 C97 58 92 76 80.5 86.5" fill="none" stroke="${f.dunkel}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="${schale}" fill="url(#${id}f)"/>
    <g clip-path="url(#${id}c)">
      <path d="M36.5 58 L8 59 L8 100 L37 97.5 Z" fill="${f.glanz}" opacity="0.16"/>
      <path d="M36.5 58 L78 56 L78 100 L37 97.5 Z" fill="${f.dunkel}" opacity="0.26"/>
      <path d="M64 6 C72 18 75 34 75 52 C75 68 70 80 58 90" fill="none" stroke="${f.dunkel}" stroke-width="8" opacity="0.2"/>
      <path d="M6 26 C26 20 50 18 78 21 L78 25 C50 22.5 26 24.5 6 31 Z" fill="${f.dunkel}" opacity="0.09"/>
      <ellipse cx="34" cy="15.5" rx="18" ry="6.5" transform="rotate(-10 34 15.5)" fill="url(#${id}h)"/>
      <path d="M14 60 C15 72 21 83 30 91" fill="none" stroke="${f.glanz}" stroke-width="1.5" stroke-linecap="round" opacity="0.45"/>
    </g>
    <path d="M36.4 60 C36.8 74 37 86 37 97" fill="none" stroke="${f.glanz}" stroke-width="1" opacity="0.65"/>
    <path d="M37.6 60 C38 74 38.1 86 37.9 96.6" fill="none" stroke="${f.dunkel}" stroke-width="0.9" opacity="0.5"/>
    <path d="${schale}" fill="none" stroke="${f.dunkel}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M17.5 35 Q17.5 32.5 20 32.3 L63.5 28 Q67 27.7 67 30.8 L67 57.5 Q67 60.6 63.8 60.6 L20.2 60.2 Q17.5 60.1 17.5 57.4 Z" fill="url(#${id}r)" stroke="${f.dunkel}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M18.6 33.6 L66 29.2" stroke="${f.glanz}" stroke-width="0.9" opacity="0.5"/>
    <path d="M22.5 36.6 L62.2 33.3 L62.2 55.8 L22.6 55.6 Z" fill="url(#${id}g)" stroke="${f.dunkel}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M27 36.2 L37 35.4 L28.5 55.6 L22.6 55.6 L22.6 46 Z" fill="#ffffff" opacity="0.17"/>
    <path d="M40 35.2 L43.5 34.9 L35.5 55.6 L32 55.6 Z" fill="#ffffff" opacity="0.1"/>
    <path d="M23.5 37.6 L61.3 34.4" stroke="#a8dcb8" stroke-width="0.6" opacity="0.35"/>
    ${[[20.3, 34.6], [64.4, 30.4], [20.4, 58], [64.5, 58.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${f.dunkel}"/><circle cx="${x - 0.35}" cy="${y - 0.35}" r="0.45" fill="${f.glanz}" opacity="0.7"/>`).join('')}
    <ellipse cx="84.5" cy="52" rx="6.4" ry="7.4" fill="${f.dunkel}" opacity="0.45"/>
    <ellipse cx="84" cy="51" rx="5.8" ry="6.8" fill="url(#${id}k)" stroke="${f.dunkel}" stroke-width="1.1"/>
    <ellipse cx="84" cy="51" rx="4.4" ry="5.3" fill="none" stroke="${f.dunkel}" stroke-width="1.5" stroke-dasharray="1 1.3" opacity="0.75"/>
    <ellipse cx="84" cy="51" rx="1.8" ry="2.2" fill="${f.mitte}" stroke="${f.dunkel}" stroke-width="0.7"/>
    <ellipse cx="82.4" cy="48.6" rx="1.3" ry="1.5" fill="${f.glanz}" opacity="0.6"/>
  </svg>`;
  return box;
}

export function turnierMixin({ ARENEN }) {
  return {
    // Name eines Teilnehmers: Computer-Bots heißen, wie sie heißen; Menschen nach ihrem Bot
    turnierName(id) {
      const t = this.app.spiel.turnier, T = t.teilnehmer[id];
      if (!T?.mensch) return T?.name || '?';
      const name = this.app.turnierSpielerDaten(T.sp)?.aussehen.name || `Spieler ${T.sp + 1}`;
      return t.zweier ? `${name} & ${this.turnierBot2().bp.name}` : name;
    },

    // Kurzzeichen eines Menschen („S3“) – nur, wenn mehrere Spieler mitmachen
    turnierKuerzel(id) {
      const t = this.app.spiel.turnier, T = t.teilnehmer[id];
      return T?.mensch && t.spieler.length > 1 ? `S${T.sp + 1}` : '';
    },

    // Einstellungen für das nächste Turnier (bleiben im Spielstand): Format, Zahl der Spieler, Bau
    turnierOptionen() {
      const sp = this.app.spiel, o = sp.turnierOpt ||= {};
      if (!FORMATE[o.format]) o.format = 'gross';
      o.anzahl = Math.max(2, Math.min(FORMATE[o.format].n, Math.round(o.anzahl || 2)));
      o.mehrere = !!o.mehrere && !sp.turnierZweier;
      return o;
    },
    // Bau des nächsten Turniers: gewählt – sonst mit mehreren Spielern Forschung, allein frei (wie bisher)
    turnierBauWahl() {
      const o = this.turnierOptionen();
      if (this.app.spiel.turnierZweier) return 'frei';
      return o.bau || (o.mehrere ? 'forschung' : 'frei');
    },

    // Der Bot von Spieler 2 im Zweierturnier (gemerkt, solange die Wahl gleich bleibt – die Tabellen fragen oft nach dem Namen)
    turnierBot2() {
      const wahl = this.mehrWahl().p2Bot, sp = this.app.spiel;
      const schluessel = `${wahl}|${wahl === 'eigen' ? JSON.stringify(sp.konfig) + sp.aussehen.name : ''}`;
      if (this.turnierP2?.schluessel !== schluessel) {
        const z = this.botAusWahl(wahl);
        if (z.bp.name === sp.aussehen.name) z.bp.name = `${z.bp.name || 'Bot'} II`;
        this.turnierP2 = { schluessel, ...z };
      }
      return this.turnierP2;
    },

    // Zu zweit: Spieler 1 und 2 gegen die beiden Bots des gegnerischen Teams
    turnierAufstellung() {
      const t = this.app.spiel.turnier, s = aktuellesSpiel(t), P = t.teilnehmer[s.gegner];
      const w = this.mehrWahl(), z = this.turnierBot2();
      const ki = [P.variante, P.variante2 ?? P.variante + 7919].map((v, i) => {
        const g = gegnerFuerStufe(P.stufe, v, null, GRADE[t.grad].energie);
        return { bp: clone(g.bp), team: 1, pilot: g.pilot, seed: 1234 + P.stufe + v * 97 + i * 31, daten: g };
      });
      this.gegnerDaten = null;
      return { teams: [2, 2], stufe: P.stufe, zweier: true, p2Eingabe: w.p2Eingabe, liste: [
        { bp: this.app.turnierSpielerBot(0), team: 0, mensch: 0 },
        { bp: clone(z.bp), team: 0, mensch: 1, daten: z.daten },
        ...ki] };
    },

    // Einzelkampf im Turnier: der Mensch links gegen einen Computer-Bot – oder gegen einen zweiten Menschen
    turnierAufstellungEinzel() {
      const t = this.app.spiel.turnier, s = aktuellesSpiel(t);
      const L = t.teilnehmer[s.links], R = t.teilnehmer[s.rechts];
      const links = { bp: this.app.turnierSpielerBot(L.sp), team: 0, mensch: 0 };
      if (R.mensch) {
        const d = this.app.turnierSpielerDaten(R.sp), bp = this.app.turnierSpielerBot(R.sp);
        // Für Ergebnis und Kommentar: der zweite Mensch wie ein Gegner beschrieben (ohne Computer-Pilot)
        this.gegnerDaten = { stufe: R.stufe, name: d.aussehen.name, konfig: d.konfig, bp, pilot: 3, mensch: true };
        return { teams: [1, 1], stufe: R.stufe, p2Eingabe: this.mehrWahl().p2Eingabe, eigenKonfig: this.app.turnierSpielerDaten(L.sp).konfig,
          liste: [links, { bp: clone(bp), team: 1, mensch: 1 }] };
      }
      const g = this.turnierGegner();
      this.gegnerDaten = g;
      return { teams: [1, 1], stufe: g.stufe, eigenKonfig: this.app.turnierSpielerDaten(L.sp).konfig,
        liste: [links, { bp: clone(g.bp), team: 1, pilot: g.pilot, seed: 1234 + g.stufe + (g.variante || 0) * 97, daten: g }] };
    },

    // Der Computer-Gegner deines nächsten Kampfes als fertiger Bot (für Arena.start)
    turnierGegner() {
      const t = this.app.spiel.turnier, s = aktuellesSpiel(t);
      const P = t.teilnehmer[s.rechts];
      return gegnerFuerStufe(P.stufe, P.variante, null, GRADE[t.grad].energie);
    },

    turnierStarten(grad) {
      const sp = this.app.spiel, o = this.turnierOptionen();
      if (sp.turnier && !sp.turnier.fertig && !sp.turnier.aus && !confirm('Das laufende Turnier abbrechen und ein neues beginnen?')) return;
      this.app.setzeBau('leiter'); // den Bot des alten Turniers zurücklegen, bevor es ersetzt wird
      sp.turnierWahl = grad;
      sp.turnier = neuesTurnier(grad, { format: o.format, zweier: !!sp.turnierZweier, menschen: o.mehrere ? o.anzahl : 1, bau: this.turnierBauWahl() });
      this.app.bauModus();
      this.app.speichern();
      this.zeigeSetup();
    },

    // Turnier verlassen (Aufgeben oder neues Turnier): erst den Bot zurücklegen, dann löschen
    turnierWeg() {
      this.app.setzeBau('leiter');
      delete this.app.spiel.turnier;
      this.app.bauModus();
      this.app.speichern();
      this.zeigeSetup();
    },

    // Spieler i baut: sein Profil kommt in die Garage (bzw. Forschung)
    turnierAktivieren(i, tab = null) {
      const t = this.app.spiel.turnier;
      if (!t?.spieler?.[i]) return;
      t.aktiv = i;
      this.app.bauModus();
      this.app.speichern();
      if (tab) this.app.zeigeTab(tab);
    },

    turnierKampf() {
      const t = this.app.spiel.turnier;
      this.setzeArena(RUNDEN_ARENA[t.runde], false);
      this.kampfArt = 'turnier';
      this.start();
    },

    // FP für Spieler i aus einem Kampf: Turnierforschung → sein Turnierkonto; freier Bau → nur Spieler 1, in die Story
    turnierPunkte(t, i, fp) {
      if (!fp) return 0;
      if (t.bau === 'forschung') { this.app.turnierFp(i, fp); return fp; }
      if (i !== 0) return 0;
      t.fp += fp;
      t.spieler[0].verdient = (t.spieler[0].verdient || 0) + fp;
      this.app.fpGutschrift(fp);
      return fp;
    },

    // Nach einem Kampf: Ergebnis eintragen, die übrigen Paarungen auswürfeln, Punkte und Helm gutschreiben
    // ende: das Kampfende aus der Arena ({ art, grund }) – daraus wird K.o., Grube oder Jury für den Turnierbaum
    turnierKampfEnde(sieg, diff, ende = null) {
      const sp = this.app.spiel, t = sp.turnier;
      if (this.turnierLohn && this.turnierLohn.kampf === this.app.kampfNr) return this.turnierLohn;
      const s = aktuellesSpiel(t), G = GRADE[t.grad];
      const runde = t.runde, gruppe = s.gruppe;
      const siegerId = sieg ? s.links : s.rechts;
      const ausgang = !ende ? null : ende.art === 'Jury' ? 'jury' : /Grube/.test(ende.grund || '') ? 'grube' : 'ko';
      const eintrag = ergebnisEintragen(t, s, siegerId, Math.max(5, Math.round(Math.abs(diff) * 100)), ausgang);
      // K.-o.-Kämpfe: die letzten 30 Sekunden als Wiederholung für den Turnierbaum ablegen
      if (!eintrag.gruppe && this.aufnahme?.dauer > 2) {
        eintrag.replay = true;
        const schluessel = replaySchluessel(t, eintrag);
        this.aufnahme.alsVideo(30).then((blob) => replayAblegen(t.start, schluessel, blob))
          .catch((e) => { console.warn('Turnier-Wiederholung', e); eintrag.replay = false; });
      }
      schrittSpielen(t);
      const forschung = t.bau === 'forschung';
      const menschen = [s.links, s.rechts].filter((id) => istMensch(t, id)).map((id) => {
        const i = t.teilnehmer[id].sp, gewonnen = id === siegerId;
        // Turnierforschung: volle Punkte unabhängig von der Leiter; freier Bau: höchstens wie auf der eigenen Leiterstufe
        const B = forschung ? basis(t.grad) : basis(t.grad, sp.stufe);
        let fp = gewonnen ? Math.round(B * RUNDEN_MAL[runde]) : forschung ? Math.round(B * TROST) : belohnung(Math.min(mitte(t.grad), sp.stufe), false);
        if (t.fertig && t.sieger === id) fp += B * SIEG_BONUS;
        else if (t.raus[id] === 'finale') fp += B * VIZE_BONUS;
        fp = this.turnierPunkte(t, i, fp);
        return { id, i, name: this.turnierName(id), kuerzel: this.turnierKuerzel(id), sieg: gewonnen, fp, raus: t.raus[id] || null };
      });
      // Helm und Preis gehen an den Spielstand, wenn ein Mensch das Turnier gewinnt
      const helm = t.fertig && istMensch(t, t.sieger);
      const preisNeu = helm && !sp.helme?.[t.grad];
      if (helm) sp.helme = { ...(sp.helme || {}), [t.grad]: (sp.helme?.[t.grad] || 0) + 1 };
      // Danach baut, wer gerade gekämpft hat (links) – „Forschung“ und „Garage“ im Bericht führen zu ihm
      if (t.spieler.length > 1 && !t.fertig && imRennen(t, s.links)) { t.aktiv = t.teilnehmer[s.links].sp; this.app.bauModus(); }
      this.app.speichern();
      const links = menschen[0];
      const info = { titel: `${G.name} · ${formatVon(t).liga ? `Liga · Spieltag ${t.plan.length > 0 ? Math.min(t.spieltag, t.plan.length) : ''}` : RUNDEN_NAME[runde]}${gruppe && !formatVon(t).liga ? ` · Gruppe ${gruppe}` : ''}`,
        helm, preisNeu, grad: t.grad, aus: t.aus, runde, sieg, fertig: t.fertig, gesamt: links.i === 0 && !forschung ? t.fp : t.spieler[links.i]?.verdient || 0, menschen, sieger: t.sieger };
      this.turnierLohn = { kampf: this.app.kampfNr, fp: links.fp, wiederholung: false, mal: 1, quests: [], turnier: info };
      return this.turnierLohn;
    },

    // Kurzer Stand im Kampfbericht: Helm gewonnen, ausgeschieden oder wie es weitergeht
    turnierMeldung(info) {
      const t = this.app.spiel.turnier, mehrere = info.menschen?.length > 1 || t.spieler?.length > 1;
      if (info.helm) {
        const preis = preisDerKlasse(info.grad);
        const wer = this.turnierName(info.sieger), kurz = this.turnierKuerzel(info.sieger);
        return el('div', { class: 'turnier-sieg' }, helmBild(true, 96),
          el('div', {}, el('h3', {}, 'Goldener Schweißhelm!'), el('p', {}, mehrere ? `${wer}${kurz ? ` (${kurz})` : ''} gewinnt das Turnier „${GRADE[info.grad].name}“.` : `Du hast das Turnier „${GRADE[info.grad].name}“ gewonnen – insgesamt +${info.gesamt} FP aus diesem Turnier.`),
            preis ? el('p', { class: 'preis-text' }, info.preisNeu ? `Freigeschaltet: ${preis.name}` : `${preis.name} hattest du schon.`) : null),
          preis ? this.preisKarte(info.grad, 64) : null);
      }
      const weiter = () => {
        if (t.fertig) return `Turnier vorbei. Sieger: ${this.turnierName(t.sieger)}.`;
        if (t.aus) return 'Kein Spieler mehr im Turnier – der Rest läuft ohne euch.';
        const n = offeneMenschenSpiele(t).length;
        if (t.runde === 'gruppe') return `${formatVon(t).liga ? 'Liga' : 'Gruppenphase'} · Spieltag ${t.spieltag + 1}${n > 1 ? ` · noch ${n} Kämpfe mit Spielern` : ''}`;
        return `Weiter im ${RUNDEN_NAME[t.runde]}${n > 1 ? ` · noch ${n} Kämpfe mit Spielern` : ''}.`;
      };
      if (mehrere) {
        // Je Spieler aus diesem Kampf eine Zeile: Sieg oder Niederlage, Punkte, ob er raus ist
        const forschung = t.bau === 'forschung';
        return el('div', { class: `turnier-stand mehr ${info.aus ? 'aus' : ''}` },
          ...info.menschen.map((m) => el('div', { class: `ts-zeile ${m.sieg ? 'sieg' : 'niederlage'}` },
            icon(m.sieg ? 'pokal' : m.raus ? 'flagge' : 'lose', 16), el('b', {}, `${m.kuerzel ? `${m.kuerzel} · ` : ''}${m.name}`),
            el('span', {}, m.sieg ? 'gewinnt' : 'verliert'), m.fp ? el('span', { class: 'chip-info lohn-chip', title: forschung ? 'Punkte für die eigene Turnierforschung' : 'Forschungspunkte für die Story' }, icon('fp', 13), `+${m.fp}`) : null,
            m.raus ? el('small', {}, m.raus === 'finale' ? 'Vizemeister' : m.raus === 'gruppe' ? (formatVon(t).liga ? 'Liga vorbei' : 'in der Gruppe raus') : `im ${RUNDEN_NAME[m.raus]} raus`) : null)),
          el('div', { class: 'ts-zeile weiter' }, icon('start', 16), weiter()));
      }
      let text;
      if (info.aus && t.fertig) text = info.aus === 'finale' ? `Finale verloren – Vizemeister! Turnier vorbei, +${info.gesamt} FP insgesamt.` : `Turnier vorbei. Sieger: ${this.turnierName(t.sieger)}.`;
      else if (info.aus) text = info.aus === 'gruppe' ? 'In der Gruppe ausgeschieden.' : `Im ${RUNDEN_NAME[info.aus]} ausgeschieden.`;
      else if (t.fertig) text = `Turnier vorbei. Sieger: ${this.turnierName(t.sieger)}.`;
      else if (t.runde === 'gruppe') text = `Weiter mit Spieltag ${t.spieltag + 1} der ${formatVon(t).liga ? 'Liga' : 'Gruppenphase'}.`;
      else text = info.runde === 'gruppe' ? `Gruppenphase überstanden – weiter im ${RUNDEN_NAME[t.runde]}!` : `Weiter im ${RUNDEN_NAME[t.runde]}!`;
      return el('div', { class: `turnier-stand ${info.aus ? 'aus' : ''}` }, icon(info.aus ? 'flagge' : 'pokal', 18), text);
    },

    zeigeTurnier(box) {
      const sp = this.app.spiel, t = sp.turnier;
      const helme = sp.helme || {};
      const regal = el('div', { class: 'helm-regal', title: 'Gewonnene Schweißhelme je Klasse' },
        ...GRADE.map((G, i) => el('span', { class: 'helm-platz', title: `${G.name}: ${helme[i] || 0}× gewonnen` }, helmBild(!!helme[i], 30), el('small', { class: 'helm-klasse' }, G.kurz), helme[i] > 1 ? el('small', {}, `×${helme[i]}`) : null)));
      const titelZusatz = t ? [formatVon(t).name, t.zweier ? 'zu zweit' : t.spieler.length > 1 ? `${t.spieler.length} Spieler` : null, t.bau === 'forschung' ? 'mit Forschung' : null].filter(Boolean).join(' · ') : '';
      const kopf = el('div', { class: 'setup-kopf' }, el('h2', {}, icon('pokal', 22), t ? `Turnier · ${GRADE[t.grad].name} · ${titelZusatz}` : 'Turnier'), regal);
      const inhalt = [this.modusTabs(), kopf];

      if (!t) {
        this.setzeArena(sp.arena);
        const o = this.turnierOptionen(), F = FORMATE[o.format], bau = this.turnierBauWahl();
        // Die Regeln stehen nicht mehr dauernd da: Der „i“-Knopf neben der Überschrift heftet sie als Zettel an
        kopf.querySelector('h2').append(info([
          sp.turnierZweier ? `Zu zweit: Alle Teilnehmer sind Zweierteams, jeder Kampf ist 2 gegen 2. ${F.info}.`
            : o.mehrere ? `${o.anzahl} Spieler an einem Rechner, jeder mit eigenem Bot. Treffen zwei Spieler aufeinander, fahren beide gegeneinander. ${F.info}.` : `${F.info}.`,
          bau === 'forschung' ? `Mit Forschung: Jeder Spieler startet mit den Grundteilen und etwas Startkapital und erforscht mit den Punkten aus seinen Turnierkämpfen neue Teile. Die Energie der Klasse ist die Grenze. Die Story-Forschung bleibt unberührt.`
            : 'Freier Bau: Im Turnier steht alles offen – jede Waffe, jede Stufe, ohne Forschung. Nur die Energie der Klasse zählt.',
          'Der Sieg bringt den goldenen Schweißhelm und schaltet etwas frei, das es nur hier gibt: Farbverläufe, CFK, Chrom, die Heckwaffe, Leuchtlack und in der offenen Klasse Gold.',
          el('ul', { class: 'info-liste' }, ...GRADE.map((G) => el('li', {}, el('b', {}, G.name), ` – ${G.info}`)))], { titel: 'Turnier' }));
        inhalt.push(
          this.turnierEinstellungen(),
          el('div', { class: 'turnier-grade' }, ...GRADE.map((G, i) => el('div', { class: `turnier-grad ${helme[i] ? 'gewonnen' : ''}`, title: G.info },
            helmBild(!!helme[i], 44),
            el('h3', { title: `So viel Energie darf ein Turnier-Bot verbauen: ${klasseEnergieText(G)}` }, icon('energie', 15), G.name),
            this.preisKarte(i) || el('div', { class: 'preis-karte leer', title: 'Hier gibt es den Helm und Forschungspunkte' }, helmBild(true, 64), el('span', { class: 'preis-name' }, el('b', {}, 'Nur Ruhm'), el('small', {}, 'Helm und Punkte'))),
            bau === 'forschung'
              ? el('span', { class: 'chip-info lohn-chip', title: 'Startkapital je Spieler für die Turnierforschung – mehr gibt es für jeden Kampf' }, icon('fp', 14), `Start ${startKapital(i)}`)
              : el('span', { class: 'chip-info lohn-chip', title: 'Forschungspunkte, wenn du alles gewinnst – höchstens so viel wie auf deiner Leiterstufe' }, icon('fp', 14), `bis +${turnierHoechstLohn(i, sp.stufe, o.format)}`),
            el('div', { class: 'knopfreihe klein' },
              el('button', { class: i === this.empfohlenerGrad() ? 'primaer' : '', onclick: () => this.turnierStarten(i) }, icon('start', 14), 'Starten'),
              bau === 'frei' ? el('button', { 'aria-label': 'Bot bauen', class: `ghost nur-icon ${(sp.turnierWahl ?? -1) === i ? 'gewaehlt' : ''}`, title: `Bot bauen: den Turnier-Bot der ${G.name} in der Garage vorbereiten – jedes Modul frei, ${klasseEnergieText(G)}`, onclick: () => { sp.turnierWahl = i; this.app.speichern(); this.app.zeigeTab('garage'); } }, icon('garage', 16)) : null)))));
        return box.append(el('div', { class: 'setup turnier plakat' }, ...inhalt));
      }

      const s = aktuellesSpiel(t);
      const grenze = GRADE[t.grad].energie;
      if (s) {
        this.setzeArena(RUNDEN_ARENA[t.runde], false);
        const L = t.teilnehmer[s.links], R = t.teilnehmer[s.rechts];
        const dL = this.app.turnierSpielerDaten(L.sp), bpL = this.app.turnierSpielerBot(L.sp);
        const dR = R.mensch ? this.app.turnierSpielerDaten(R.sp) : null;
        const g = R.mensch ? null : gegnerFuerStufe(R.stufe, R.variante, null, grenze);
        const kR = R.mensch ? dR.konfig : g.konfig, bpR = R.mensch ? this.app.turnierSpielerBot(R.sp) : g.bp;
        const g2 = t.zweier ? gegnerFuerStufe(R.stufe, R.variante2 ?? R.variante + 7919, null, grenze) : null, z = t.zweier ? this.turnierBot2() : null;
        const kosten = energieKosten(dL.konfig), kostenR = R.mensch ? energieKosten(dR.konfig) : 0;
        const kosten2 = t.zweier ? energieKosten(z.daten?.konfig || dL.konfig) : 0;
        const fehler = kosten > grenze ? [L.sp, `${dL.aussehen.name} braucht ${kosten} Energie – in der ${GRADE[t.grad].name} sind höchstens ${grenze} erlaubt.`]
          : R.mensch && kostenR > grenze ? [R.sp, `${dR.aussehen.name} braucht ${kostenR} Energie – in der ${GRADE[t.grad].name} sind höchstens ${grenze} erlaubt.`]
            : kosten2 > grenze ? [0, `Der Bot von Spieler 2 braucht ${kosten2} Energie – in der ${GRADE[t.grad].name} sind höchstens ${grenze} erlaubt.`] : null;
        const w2 = t.zweier ? SLOTS.waffe.optionen[(z.daten?.konfig || dL.konfig).waffe] : null;
        const lohn = Math.round(basis(t.grad, t.bau === 'forschung' ? Infinity : sp.stufe) * RUNDEN_MAL[t.runde]);
        const chip = (symbol, text, titel = '', klasse = '') => el('span', { class: `chip-info ${klasse}`, title: titel }, icon(symbol, 14), text);
        const energieChip = (k, wer) => chip('energie', `${k}${grenze < Infinity ? ` / ${grenze}` : ''}`, `Verbaute Energie von ${wer}. Nur die Energie der Klasse zählt.`, k > grenze ? 'schwach' : '');
        const mehrere = t.spieler.length > 1, liga = formatVon(t).liga;
        const kartenName = (id) => `${this.turnierKuerzel(id) ? `${this.turnierKuerzel(id)} · ` : ''}${this.turnierName(id)}`;
        // Kampfplakat wie in Story und Duell: Band mit Runde und Ort, darunter die Bühne mit beiden Bots.
        // Zu zweit stehen die Partner als Zusatz an der Karte (wie in den Teamkämpfen der Story).
        inhalt.push(el('div', { class: 'turnier-naechster' },
          el('div', { class: 'pk-kopf' },
            el('div', { class: 'story-kopf' },
              el('div', { class: 'story-titel' },
                el('small', {}, s.gruppe ? (liga ? `Spieltag ${t.spieltag + 1} von ${t.plan.length}` : `Gruppe ${s.gruppe} · Spieltag ${t.spieltag + 1} von ${t.plan.length}`) : 'K.-o.-Runde'),
                el('h2', {}, liga ? 'Liga' : RUNDEN_NAME[t.runde])),
              el('div', { class: 'story-meta' },
                chip(RUNDEN_ARENA[t.runde], ARENEN[RUNDEN_ARENA[t.runde]].name, `${ARENEN[RUNDEN_ARENA[t.runde]].info}\nDer Ort steht im Turnier fest.`),
                preisDerKlasse(t.grad) ? chip('pokal', preisDerKlasse(t.grad).name, `Wer das Turnier gewinnt, schaltet frei: ${preisDerKlasse(t.grad).info}`) : null,
                // Im freien Bau bekommt nur Spieler 1 Punkte (für die Story) – bei den anderen steht dort nichts
                t.bau === 'forschung' || L.sp === 0 ? el('div', { class: 'pk-stufe', title: s.gruppe ? '' : 'Wer verliert, ist raus' }, el('small', {}, 'Sieg'), el('b', {}, `+${lohn}`)) : null))),
          el('div', { class: 'duell buehne' },
            this.duellKarte('spieler', kartenName(s.links), dL.konfig, bpL, [
              energieChip(kosten, dL.aussehen.name),
              t.zweier ? chip(w2.typ, `+ ${z.bp.name}`, `Spieler 2 · ${w2.name}`, 'partner') : null]),
            this.duellMitte(t.zweier ? '2:2' : 'VS', kennzahlen(bpL, dL.konfig).werte, kennzahlen(bpR, kR).werte),
            this.duellKarte(R.mensch ? 'spieler gegen-mensch' : 'gegner', R.mensch ? kartenName(s.rechts) : R.name, kR, bpR, [
              R.mensch ? energieChip(kostenR, dR.aussehen.name) : chip('pilot', `Stufe ${R.stufe}`, `Bauweise: ${g.stil}`),
              g2 ? chip(SLOTS.waffe.optionen[g2.konfig.waffe].typ, `+ ${g2.name}`, `Zweiter Gegner · ${SLOTS.waffe.optionen[g2.konfig.waffe].name}`, 'schwach') : null])),
          t.zweier ? this.turnierEinstellungen(t) : null,
          s.zweiMenschen ? this.turnierSteuerung(s) : null,
          fehler ? el('p', { class: 'fehler' }, fehler[1]) : null,
          el('div', { class: 'knopfreihe' },
            el('button', { class: 'primaer gross', disabled: !!fehler, onclick: () => this.turnierKampf() }, icon('start', 16), 'Kampf'),
            el('button', { class: fehler ? 'primaer' : 'ghost', title: 'Den Bot in der Garage bauen', onclick: () => this.turnierAktivieren(fehler ? fehler[0] : L.sp, 'garage') }, icon('garage', 16), mehrere ? `Garage ${fehler ? `S${fehler[0] + 1}` : this.turnierKuerzel(s.links)}` : 'Turnier-Bot bauen'),
            t.bau === 'forschung' ? el('button', { class: 'ghost', title: 'Mit den Turnierpunkten neue Teile erforschen', onclick: () => this.turnierAktivieren(L.sp, 'forschung') }, icon('forschung', 16), 'Forschung', el('small', { class: 'knopf-zahl' }, `${dL.fp} FP`)) : null,
            el('button', { class: 'ghost gefahr', onclick: () => { if (confirm('Turnier aufgeben? Die bisher verdienten Forschungspunkte bleiben.')) this.turnierWeg(); } }, icon('flagge', 16), 'Aufgeben'))));
      } else {
        this.setzeArena(sp.arena);
        const helm = t.fertig && istMensch(t, t.sieger);
        const mehrere = t.spieler.length > 1;
        const raus = (id) => (t.raus[id] === 'gruppe' ? (formatVon(t).liga ? 'Die Liga' : 'Die Gruppenphase') : `Das ${RUNDEN_NAME[t.raus[id]]}`);
        const text = helm ? (mehrere ? `Turniersieg für ${this.turnierName(t.sieger)}! Der goldene Schweißhelm bleibt bei euch.` : 'Turniersieg! Der goldene Schweißhelm gehört dir.')
          : t.fertig ? `Turnier vorbei – Sieger ist ${this.turnierName(t.sieger)}.${!mehrere && t.raus[0] === 'finale' ? ' Du bist Vizemeister.' : ''}`
            : mehrere ? 'Alle Spieler sind ausgeschieden. Der Rest des Turniers läuft ohne euch.'
              : t.aus === 'gruppe' ? `Du bist in der ${formatVon(t).liga ? 'Liga' : 'Gruppenphase'} ausgeschieden. Der Rest des Turniers läuft ohne dich.` : `Du bist im ${RUNDEN_NAME[t.aus]} ausgeschieden. Der Rest des Turniers läuft ohne dich.`;
        const preis = helm ? preisDerKlasse(t.grad) : null;
        const fp = t.bau === 'forschung' || (mehrere && !t.fp) ? null : t.fp;
        inhalt.push(el('div', { class: `turnier-ende ${helm ? 'gold' : ''}` },
          helm ? helmBild(true, 110) : icon(t.fertig ? 'pokal' : 'flagge', 40),
          preis ? this.preisKarte(t.grad, 64) : null,
          el('div', {}, el('h3', {}, text), fp !== null ? el('p', {}, `Aus diesem Turnier: +${fp} FP`) : null,
            preis ? el('p', { class: 'preis-text' }, `Freigeschaltet: ${preis.name}`) : null,
            el('div', { class: 'knopfreihe' },
              t.fertig ? null : el('button', { class: 'primaer', onclick: () => { schrittSpielen(t); this.app.speichern(); this.zeigeSetup(); } }, icon('start', 16), `${t.runde === 'gruppe' ? (formatVon(t).liga ? 'Liga' : 'Gruppenphase') : RUNDEN_NAME[t.runde]} ansehen`),
              t.fertig ? null : el('button', { class: 'ghost', onclick: () => { turnierZuEnde(t); this.app.speichern(); this.zeigeSetup(); } }, 'Bis zum Ende'),
              el('button', { class: t.fertig ? 'primaer' : 'ghost', onclick: () => this.turnierWeg() }, icon('pokal', 16), 'Neues Turnier'))),
          mehrere ? el('p', { class: 'hinweis' }, menschenIds(t).map((id) => `${this.turnierKuerzel(id)} ${this.turnierName(id)}: ${t.raus[id] ? `${raus(id)} war Endstation` : t.sieger === id ? 'Turniersieger' : 'dabei'}`).join(' · ')) : null));
      }
      if (t.spieler.length > 1 || t.bau === 'forschung') inhalt.push(this.turnierSpielerLeiste(t));
      // Der Plan ist Teil des Blatts: Die Karte wird so breit wie er, die Gruppen stehen als Tabellen mit darauf.
      // Nur die Liga hat keinen Baum und zeigt ihre Tabelle für sich.
      const baum = this.turnierBaum(t);
      inhalt.push(baum, baum ? null : this.turnierGruppen(t));
      box.append(el('div', { class: `setup turnier plakat ${baum ? 'mit-plan' : ''}` }, ...inhalt));
    },

    // Alle Spieler des Turniers: Bot, Energie, Punkte, Stand – und je ein Knopf für Garage und Forschung
    turnierSpielerLeiste(t) {
      const grenze = GRADE[t.grad].energie, forschung = t.bau === 'forschung';
      const naechste = new Set(offeneMenschenSpiele(t).flatMap((p) => [p.a, p.b]));
      return el('div', { class: 'turnier-spieler' },
        el('h4', {}, icon('controller', 16), 'Spieler', info(['Jeder Spieler baut seinen eigenen Bot. Über die Knöpfe kommt sein Bot in die Garage – oder seine Forschung auf den Tisch.', forschung ? 'Punkte gibt es für jeden Turnierkampf, für Siege mehr. Sie gehen in die eigene Turnierforschung.' : 'Freier Bau: Alles ist offen, nur die Energie der Klasse zählt.'], { titel: 'Spieler' })),
        el('div', { class: 'ts-liste' }, ...t.spieler.map((p, i) => {
          const id = t.teilnehmer.find((x) => x.mensch && x.sp === i).id;
          const d = this.app.turnierSpielerDaten(i), kosten = energieKosten(d.konfig);
          const stand = t.fertig && t.sieger === id ? 'Sieger' : t.raus[id] ? 'raus' : naechste.has(id) ? 'kämpft' : 'wartet';
          return el('div', { class: `ts-karte ${(t.aktiv ?? 0) === i ? 'aktiv' : ''} ${t.raus[id] ? 'raus' : ''}`, style: `--spieler:${spielerFarbe(i)}` },
            el('div', { class: 'ts-oben' },
              el('span', { class: 'ts-nr' }, `S${i + 1}`),
              el('b', { class: 'ts-name', title: d.aussehen.name }, d.aussehen.name),
              el('small', { class: 'ts-stand' }, stand)),
            el('div', { class: 'ts-unten' },
              el('span', { class: `chip-info ${kosten > grenze ? 'schwach' : ''}`, title: 'Verbaute Energie' }, icon('energie', 13), `${kosten}${grenze < Infinity ? `/${grenze}` : ''}`),
              forschung ? el('span', { class: 'chip-info', title: `Punkte für die Turnierforschung · verdient: ${p.verdient || 0}` }, icon('fp', 13), `${d.fp}`) : null,
              el('span', { class: 'ts-knoepfe' },
              el('button', { class: 'ghost nur-icon', 'aria-label': `Garage von Spieler ${i + 1}`, title: `Garage: Bot von Spieler ${i + 1} bauen`, onclick: () => this.turnierAktivieren(i, 'garage') }, icon('garage', 15)),
              forschung ? el('button', { class: 'ghost nur-icon', 'aria-label': `Forschung von Spieler ${i + 1}`, title: `Forschung von Spieler ${i + 1}`, onclick: () => this.turnierAktivieren(i, 'forschung') }, icon('forschung', 15)) : null)));
        })));
    },

    // Wer steuert womit, wenn zwei Spieler gegeneinander fahren
    turnierSteuerung(s) {
      const w = this.mehrWahl(), merken = () => { this.app.speichern(); this.zeigeSetup(); };
      const chip = (an, text, titel, klick) => el('button', { class: `chip-knopf ${an ? 'gewaehlt' : ''}`, title: titel, onclick: klick }, text);
      return el('div', { class: 'mehr-p2 turnier-p2' },
        el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label' }, icon('controller', 16), 'Steuerung'),
          chip(w.p2Eingabe === 'pfeile', 'Tastatur', `${this.turnierName(s.links)}: WASD · ${this.turnierName(s.rechts)}: Pfeiltasten und Enter`, () => { w.p2Eingabe = 'pfeile'; merken(); }),
          chip(w.p2Eingabe === 'pad', 'Controller', `Mit zwei Controllern hat jeder seinen eigenen; mit einem fährt ${this.turnierName(s.links)} auf der Tastatur`, () => { w.p2Eingabe = 'pad'; merken(); }),
          el('small', {}, `Links ${this.turnierKuerzel(s.links)}, rechts ${this.turnierKuerzel(s.rechts)}`)));
    },

    // Vor dem Start: allein, zu zweit als Team oder mehrere Spieler; Format; freier Bau oder Forschung.
    // Im laufenden Zweierturnier nur Bot und Steuerung von Spieler 2.
    turnierEinstellungen(t = null) {
      const sp = this.app.spiel, w = this.mehrWahl(), o = this.turnierOptionen();
      const zweier = t ? t.zweier : !!sp.turnierZweier;
      const merken = () => { this.app.speichern(); this.zeigeSetup(); };
      const chip = (an, text, titel, klick, extra = {}) => el('button', { class: `chip-knopf ${an ? 'gewaehlt' : ''}`, title: titel, onclick: klick, ...extra }, text);
      const auswahl = zweier ? this.botWahlListe() : null, gewaehlt = zweier ? this.turnierBot2().daten?.wahl || 'eigen' : null;
      const F = FORMATE[o.format];
      return el('div', { class: 'mehr-p2 turnier-p2' },
        t ? null : el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label' }, icon('controller', 16), 'Spieler'),
          chip(!zweier && !o.mehrere, 'Allein', '1 gegen 1 gegen den Computer', () => { sp.turnierZweier = false; o.mehrere = false; merken(); }),
          chip(zweier, 'Zu zweit', 'Als Team 2 gegen 2 gegen Computer-Teams – an einem Rechner', () => { sp.turnierZweier = true; o.mehrere = false; merken(); }),
          chip(o.mehrere, 'Mehrere', 'Jeder Spieler mit eigenem Bot – an einem Rechner, reihum', () => { sp.turnierZweier = false; o.mehrere = true; merken(); }),
          o.mehrere ? el('span', { class: 'zahl-wahl', title: `Wie viele Spieler? Höchstens so viele, wie das Turnier Plätze hat (${F.n})` },
            el('button', { class: 'chip-knopf', 'aria-label': 'Ein Spieler weniger', disabled: o.anzahl <= 2, onclick: () => { o.anzahl--; merken(); } }, '−'),
            el('b', {}, `${o.anzahl}`),
            el('button', { class: 'chip-knopf', 'aria-label': 'Ein Spieler mehr', disabled: o.anzahl >= F.n, onclick: () => { o.anzahl++; merken(); } }, '+')) : null),
        t ? null : el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label' }, icon('pokal', 16), 'Format'),
          ...Object.entries(FORMATE).map(([id, f]) => chip(o.format === id, f.name, f.info, () => { o.format = id; merken(); }))),
        t || zweier ? null : el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label' }, icon('forschung', 16), 'Bau'),
          chip(this.turnierBauWahl() === 'frei', 'Frei', 'Alles offen, ohne Forschung – nur die Energie der Klasse zählt', () => { o.bau = 'frei'; merken(); }),
          chip(this.turnierBauWahl() === 'forschung', 'Mit Forschung', 'Jeder startet mit Grundteilen und erforscht mit den Punkten aus seinen Turnierkämpfen neue Teile. Die Energie der Klasse bleibt die Grenze.', () => { o.bau = 'forschung'; merken(); })),
        zweier ? el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label' }, t ? icon('controller', 16) : null, 'Bot Spieler 2'),
          el('select', { onchange: (e) => { w.p2Bot = e.target.value; merken(); } },
            ...auswahl.map(([name, optionen]) => el('optgroup', { label: name },
              ...optionen.map(([id, text]) => el('option', { value: id, selected: id === gewaehlt ? '' : null }, text))))),
          el('small', {}, 'Spieler 1 fährt den Bot aus der Garage')) : null,
        zweier ? el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label' }, 'Steuerung'),
          chip(w.p2Eingabe === 'pfeile', 'Pfeiltasten', 'Spieler 1: WASD · Spieler 2: Pfeiltasten und Enter', () => { w.p2Eingabe = 'pfeile'; merken(); }),
          chip(w.p2Eingabe === 'pad', 'Controller', 'Mit zwei Controllern hat jeder seinen eigenen; mit einem fährt Spieler 1 auf der Tastatur', () => { w.p2Eingabe = 'pad'; merken(); })) : null);
    },

    // Preis einer Klasse als Karte: ein Farbmuster in der freigeschalteten Oberfläche (bei der Heckwaffe ihr Symbol) und der Name
    preisKarte(grad, groesse = 56) {
      const preis = preisDerKlasse(grad);
      if (!preis) return null;
      const da = !!this.app.spiel.helme?.[grad];
      const bild = preis.muster
        ? el('span', { class: 'preis-muster', style: `width:${groesse}px;height:${groesse}px;background:${verlaufCss(preis.muster)}` })
        : el('span', { class: 'preis-muster symbol', style: `width:${groesse}px;height:${groesse}px` }, icon(preis.symbol, Math.round(groesse * 0.6)));
      return el('div', { class: `preis-karte ${da ? 'gewonnen' : ''}`, title: da ? `${preis.name} hast du freigeschaltet: ${preis.info}.` : `Wer das Turnier „${GRADE[grad].name}“ gewinnt, schaltet frei: ${preis.info}.` },
        bild,
        el('span', { class: 'preis-name' }, icon(da ? 'haken' : 'schloss', 14), el('b', {}, preis.name), da ? el('small', {}, 'frei') : null));
    },

    // Empfohlen: die kleinste Klasse, deren Helm noch fehlt
    empfohlenerGrad() {
      const helme = this.app.spiel.helme || {};
      const i = GRADE.findIndex((G, n) => !helme[n]);
      return i < 0 ? GRADE.length - 1 : i;
    },

    turnierGruppen(t) {
      if (!t.gruppen.length) return null;
      const liga = formatVon(t).liga;
      return el('details', { class: 'turnier-klappe', open: t.runde === 'gruppe' ? '' : null },
        el('summary', {}, liga ? 'Tabelle' : 'Gruppen'),
        el('div', { class: 'turnier-gruppen' }, ...t.gruppen.map((g) => {
          const tab = tabelle(t, g), fertig = t.runde !== 'gruppe' || t.fertig;
          return el('table', { class: 'turnier-tabelle' },
            el('thead', {}, el('tr', {}, el('th', { colspan: 2 }, liga ? 'Liga' : `Gruppe ${g.name}`), el('th', { title: 'Siege' }, 'S'), el('th', { title: 'Niederlagen' }, 'N'), el('th', { title: 'Punkte' }, 'Pkt'))),
            el('tbody', {}, ...tab.map((z, i) => el('tr', { class: `${istMensch(t, z.id) ? 'ich' : ''} ${fertig && i < (liga ? 1 : 2) ? 'weiter' : ''}` },
              el('td', {}, `${i + 1}.`), el('td', { title: `Stufe ${t.teilnehmer[z.id].stufe}` }, `${this.turnierKuerzel(z.id) ? `${this.turnierKuerzel(z.id)} · ` : ''}${this.turnierName(z.id)}`), el('td', {}, z.s), el('td', {}, z.n), el('td', {}, el('b', {}, z.pkt))))));
        })));
    },

    // Ein Teilnehmer groß: Kampfplakat mit drehbarem 3D-Modell und Kennwerten im Vergleich zu deinem Bot
    // (klickst du deinen eigenen an, steht dein nächster Gegner daneben), darunter sein Weg durchs Turnier
    turnierBotZeigen(id) {
      const t = this.app.spiel.turnier, sp = this.app.spiel;
      const bot = (n) => {
        if (istMensch(t, n)) {
          const T = t.teilnehmer[n], d = this.app.turnierSpielerDaten(T.sp), bp = this.app.turnierSpielerBot(T.sp);
          return { name: this.turnierName(n), bp, konfig: d.konfig, werte: kennzahlen(bp, d.konfig).werte, chips: [] };
        }
        const P = t.teilnehmer[n], g = gegnerFuerStufe(P.stufe, P.variante, null, GRADE[t.grad].energie);
        const chip = (symbol, text, titel = '') => el('span', { class: 'chip-info', title: titel }, icon(symbol, 14), text);
        return { name: P.name, bp: g.bp, konfig: g.konfig, werte: kennzahlen(g.bp, g.konfig).werte, chips: [chip('pilot', `Stufe ${P.stufe}`, `Bauweise: ${g.stil}`)] };
      };
      // Verglichen wird mit dem Bot, der gerade in der Garage steht (bzw. dem angeklickten Spieler selbst)
      const ich = t.teilnehmer.find((x) => x.mensch && x.sp === (t.aktiv ?? 0))?.id ?? 0;
      const basisId = istMensch(t, id) ? id : ich;
      const naechster = offeneMenschenSpiele(t).find((p) => p.a === basisId || p.b === basisId);
      const links = bot(basisId), rechts = id === basisId ? (naechster ? bot(naechster.a === basisId ? naechster.b : naechster.a) : null) : bot(id);
      const AUS = { ko: 'per K.o.', grube: 'in der Grube', jury: 'nach Jury' };
      const weg = t.spiele.filter((s) => !s.gruppe && (s.a === id || s.b === id)).map((s) => {
        const gegen = this.turnierName(s.a === id ? s.b : s.a);
        return el('li', {}, el('b', {}, `${RUNDEN_NAME[s.runde]}: `), s.sieger === id ? `besiegt ${gegen}` : `verliert gegen ${gegen}`, s.ausgang ? ` ${AUS[s.ausgang]}` : '');
      });
      const g = t.gruppen.find((x) => x.ids.includes(id)), zeile = g ? tabelle(t, g).findIndex((z) => z.id === id) : -1;
      const inhalt = el('div', { class: 'tb-ansicht' },
        el('div', { class: `duell buehne ${rechts ? '' : 'allein'}` },
          this.duellKarte('spieler', links.name, links.konfig, links.bp, links.chips),
          rechts ? this.duellMitte(id === basisId ? 'NÄCHSTER' : 'VS', links.werte, rechts.werte) : null,
          rechts ? this.duellKarte('gegner', rechts.name, rechts.konfig, rechts.bp, rechts.chips) : null),
        el('ul', { class: 'tb-weg' },
          g && t.spieltag > 0 ? el('li', {}, el('b', {}, `Gruppe ${g.name}: `), `Platz ${zeile + 1}`) : null,
          ...weg));
      modal(this.turnierName(id), inhalt);
      document.querySelector('.modal-wrap:last-of-type .modal')?.classList.add('tb-modal');
    },

    // Wiederholung eines eigenen K.-o.-Kampfes (die letzten 30 Sekunden) – stumm gestartet, Ton per Regler
    async turnierWiederholung(s) {
      const blob = await replayHolen(replaySchluessel(this.app.spiel.turnier, s)).catch(() => null);
      if (!blob) {
        modal('Wiederholung', el('p', {}, 'Diese Wiederholung ist nicht mehr da – sie bleibt nur in diesem Browser und nur für das laufende Turnier.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const video = el('video', { class: 'tb-video', src: url, controls: '', autoplay: '', playsinline: '' });
      video.muted = true;
      const titel = `${RUNDEN_NAME[s.runde]}: ${this.turnierName(s.a)} gegen ${this.turnierName(s.b)}`;
      modal(titel, el('div', {}, video, el('p', { class: 'tb-video-text' }, 'Die letzten 30 Sekunden des Kampfes')));
      const wrap = document.querySelector('.modal-wrap:last-of-type');
      wrap?.querySelector('.modal')?.classList.add('tb-modal');
      // Beim Schließen das Video freigeben
      new MutationObserver((_, b) => { if (!wrap.isConnected) { URL.revokeObjectURL(url); b.disconnect(); } }).observe(document.body, { childList: true });
    },

    // Strichzeichnung eines Teilnehmers für den Turnierbaum (Kanten in Tusche auf Papierfarbe), je Turnier gemerkt.
    // Zweierteams stehen als zwei Bilder nebeneinander; die rechte Hälfte des Baums schaut gespiegelt zur Mitte.
    turnierSkizze(id, gespiegelt) {
      const t = this.app.spiel.turnier, mensch = istMensch(t, id);
      if (this.tbSkizzen?.start !== t.start) this.tbSkizzen = { start: t.start, bilder: new Map() };
      // Menschen: gemerkt nach Bau und Name – der Bauplan wird erst erzeugt, wenn sich etwas geändert hat
      const d = mensch ? this.app.turnierSpielerDaten(t.teilnehmer[id].sp) : null;
      const schluessel = `${id}|${gespiegelt}|${mensch ? JSON.stringify(d.konfig) + JSON.stringify(d.aussehen) + (t.zweier ? this.turnierBot2().bp.name : '') : ''}`;
      if (this.tbSkizzen.bilder.has(schluessel)) return this.tbSkizzen.bilder.get(schluessel);
      const bps = mensch ? [this.app.turnierSpielerBot(t.teilnehmer[id].sp), t.zweier ? this.turnierBot2().bp : null].filter(Boolean)
        : [t.teilnehmer[id].variante, t.zweier ? (t.teilnehmer[id].variante2 ?? t.teilnehmer[id].variante + 7919) : null]
          .filter((v) => v != null).map((v) => gegnerFuerStufe(t.teilnehmer[id].stufe, v, null, GRADE[t.grad].energie).bp);
      let bilder = [];
      try {
        bilder = bps.map((bp) => modellBild(bp, this.app.kat, { farbe: () => '#f6f4ee', kanten: true, breite: bps.length > 1 ? 110 : 170, hoehe: 104, drehung: gespiegelt ? -0.6 : 0.6 }).src);
      } catch (e) { console.warn('Turnierbaum-Skizze', e); }
      this.tbSkizzen.bilder.set(schluessel, bilder);
      return bilder;
    },

    // Turnierbaum als technische Zeichnung (wie Hildes Planschrank): Papier, Rahmen mit Schriftfeld, Tusche für
    // Entschiedenes, Strichlinie für Offenes, Bleistift für Platzhalter und Ausgeschiedene, Rotstift für den eigenen Weg.
    // Gespiegelt: links und rechts je vier Achtelfinals, in der Mitte Finale und Siegerhelm. Steht schon in der Gruppenphase.
    // Je nach Format beginnt der Baum beim Achtel-, Viertel- oder Halbfinale; die Liga hat keinen Baum.
    turnierBaum(t) {
      const F = formatVon(t);
      if (F.liga) return null;
      const P0 = F.gruppen || F.n / 2, HALB = P0 / 2; // Paarungen der ersten K.-o.-Runde, je Hälfte
      const RU = ['achtel', 'viertel', 'halb', 'finale'].slice(['achtel', 'viertel', 'halb', 'finale'].indexOf(KO_RUNDE[P0]));
      const K = RU.length, mensch = (id) => istMensch(t, id), mehrere = t.spieler.length > 1;
      const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const kurz = (s, n = 14) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
      const BW = 172, GAP = 28, X0 = 54, Y0 = 170, SLOT = 140, RH = 52, SPAN = Math.max(3, HALB) * SLOT;
      // Unter dem Baum die Gruppentabellen (höchstens vier je Reihe), darunter Legende und Schriftfeld
      const GT = t.gruppen.length, GSP = Math.min(4, GT), GRE = GT ? Math.ceil(GT / GSP) : 0, ZH = 24, TH = 28 + 4 * ZH;
      const GY = Y0 + SPAN + 34, GH = GT ? 30 + GRE * TH + (GRE - 1) * 18 : 0;
      const H = Y0 + SPAN + 120 + (GT ? GH + 26 : 0);
      const NATUR = 2 * X0 + (2 * K - 1) * BW + (2 * K - 2) * GAP, W = Math.max(1480, NATUR); // gleiches Blatt für alle Formate – Legende und Schriftfeld brauchen die Breite
      const XB = X0 + (W - NATUR) / 2; // kleine Bäume stehen mittig auf dem Blatt
      // Woher die erste Runde kommt (wie in weiterschalten): Gruppenerste gegen Gruppenzweite, die Hälften über Kreuz
      const GN = t.gruppen.map((g) => g.name), MUSTER = [];
      for (let i = 0; i < GN.length; i += 2) MUSTER.push([GN[i], GN[i + 1]]);
      for (let i = 0; i < GN.length; i += 2) MUSTER.push([GN[i + 1], GN[i]]);
      const proRunde = RU.map((_, r) => P0 / 2 ** r);
      const lage = (r, i) => {
        if (r === K - 1) return { x: XB + (K - 1) * (BW + GAP), cy: Y0 + SPAN / 2, seite: 'mitte' };
        const haelfte = proRunde[r] / 2, j = i % haelfte, rechts = i >= haelfte;
        return { x: XB + (rechts ? 2 * (K - 1) - r : r) * (BW + GAP), cy: Y0 + (SPAN / haelfte) * (j + 0.5), seite: rechts ? 'rechts' : 'links' };
      };
      // Ein leicht zittriger Rotstift-Kringel um ein Rechteck (fester Zufall, damit er beim Neuzeichnen gleich bleibt)
      let saat = 7;
      const zuf = () => { saat = (saat * 9301 + 49297) % 233280; return saat / 233280 - 0.5; };
      const kringel = (cx, cy, rx, ry) => {
        const pkt = [];
        for (let k = 0; k <= 26; k++) {
          const w = (k / 24) * Math.PI * 2 - 0.4, f = 1 + zuf() * 0.06;
          pkt.push(`${(cx + Math.cos(w) * rx * f).toFixed(1)} ${(cy + Math.sin(w) * ry * f).toFixed(1)}`);
        }
        return `<path class="tb-r" d="M${pkt.join(' L')}"/>`;
      };
      const teile = [], knoepfe = [];
      const spiel = (r, a, b) => t.spiele.find((x) => x.runde === RU[r] && x.a === a && x.b === b);
      // Live nachzeichnen: Was seit dem letzten Anschauen neu entschieden oder neu gepaart ist, zieht der Stift nach
      // (Ergebnisse in Spielreihenfolge, danach erscheinen die neuen Paarungen). t.gezeichnet merkt sich den Stand.
      const paareBis = (r) => RU.slice(0, r).reduce((n, x) => n + (t.ko[x]?.length || 0), 0);
      const gesehen = t.gezeichnet || { spiele: t.spiele.length, paare: paareBis(K) };
      let takt = 0.15;
      const neuesSpiel = (sp) => (sp && t.spiele.indexOf(sp) >= gesehen.spiele ? (takt += 0.22) : null);
      const zug = (html, v) => (v == null ? html : html.replace(/^<(\w+)(?: class="([^"]*)")?/, (m, tag, k = '') =>
        `<${tag} class="${k} ${tag === 'path' ? 'tb-zieh' : 'tb-auf'}" style="--v:${v.toFixed(2)}s"${tag === 'path' ? ' pathLength="1"' : ''}`));
      const AUSGANG = { ko: 'K.o.', grube: 'Grube', jury: 'Jury' };
      const aktiv = t.fertig ? -1 : RU.indexOf(t.runde);

      // Rahmen nach Norm: Schnittkante, Zeichenfeld, Mittenmarken, Feldeinteilung am Rand
      teile.push(`<rect class="tb-wr" x="22" y="22" width="${W - 44}" height="${H - 44}"/>`,
        `<path class="tb-w" d="M${W / 2} 8 V22 M${W / 2} ${H - 22} V${H - 8} M8 ${H / 2} H22 M${W - 22} ${H / 2} H${W - 8}"/>`);
      for (let k = 1; k < 8; k++) teile.push(`<path class="tb-n" d="M${22 + k * (W - 44) / 8} 22 v-6 M${22 + k * (W - 44) / 8} ${H - 22} v6"/>`);
      'ABCDEFGH'.split('').forEach((z, k) => teile.push(`<text class="tb-tl" x="${22 + (k + 0.5) * (W - 44) / 8}" y="17" text-anchor="middle">${k + 1}</text>`));

      // Kopf: Titel links, Klasse daneben
      teile.push(`<text class="tb-titel" x="${X0}" y="66">TURNIERPLAN</text>`,
        `<text class="tb-unter" x="${X0}" y="88">${esc(GRADE[t.grad].name)} · ${F.n} Bots · K.-o.-Runde${t.zweier ? ' · Zweierteams' : ''}</text>`,
        `<path class="tb-n" d="M${X0} 98 H${W - X0}"/>`);

      // Spaltenköpfe: Runde und Halle, die laufende Runde mit Rotstift umkringelt
      for (let r = 0; r < K; r++) {
        const xs = r === K - 1 ? [lage(K - 1, 0).x] : [XB + r * (BW + GAP), XB + (2 * (K - 1) - r) * (BW + GAP)];
        for (const x of xs) {
          const mx = x + BW / 2;
          teile.push(`<text class="tb-kopf" x="${mx}" y="${Y0 - 32}">${RUNDEN_NAME[RU[r]].toUpperCase()}</text>`,
            `<text class="tb-tl" x="${mx}" y="${Y0 - 18}" text-anchor="middle">${esc(ARENEN[RUNDEN_ARENA[RU[r]]].name)}</text>`,
            `<path class="tb-k" d="M${mx} ${Y0 - 10} V${Y0 + SPAN + 4}"/>`);
          if (r === aktiv) teile.push(kringel(mx, Y0 - 32, BW / 2 + 6, 15));
        }
      }
      if (aktiv >= 0) {
        const x = XB + aktiv * (BW + GAP) + BW / 2;
        teile.push(`<text class="tb-rt" x="${x - BW / 2 - 6}" y="${Y0 - 58}" transform="rotate(-4 ${x} ${Y0 - 58})">jetzt dran</text>`);
      } else if (t.runde === 'gruppe') {
        teile.push(`<text class="tb-rt" x="${X0 + 6}" y="${Y0 - 58}" transform="rotate(-3 ${X0} ${Y0 - 58})">erst die Gruppen – Spieltag ${t.spieltag + 1} von ${t.plan.length}</text>`);
      }

      // Maßlinie links: Paarungen je Hälfte
      const ma = lage(0, 0).cy - RH, mb = lage(0, HALB - 1).cy + RH;
      teile.push(`<path class="tb-n" d="M${XB - 6} ${ma} H${XB - 30} M${XB - 6} ${mb} H${XB - 30} M${XB - 24} ${ma} V${mb}"/>`,
        `<path class="tb-f" d="M${XB - 24} ${ma} l-3 9 h6 Z M${XB - 24} ${mb} l-3 -9 h6 Z"/>`,
        `<text class="tb-tz" x="${XB - 28}" y="${(ma + mb) / 2}" transform="rotate(-90 ${XB - 28} ${(ma + mb) / 2})">${HALB} Paarung${HALB > 1 ? 'en' : ''} je Hälfte</text>`);

      // Paarungen und Verbindungen
      for (let r = 0; r < K; r++) {
        for (let i = 0; i < proRunde[r]; i++) {
          const { x, cy, seite } = lage(r, i);
          const paar = t.ko[RU[r]]?.[i];
          const s = paar ? spiel(r, paar[0], paar[1]) : null;
          const sieger = s?.sieger, vS = neuesSpiel(s);
          // Paarung frisch ausgelost? Dann erscheinen ihre Zeilen nach den Ergebnissen der Runde davor
          const vP = paar && paareBis(r) + i >= gesehen.paare ? 0.6 + takt + i * 0.08 : null;
          // Verbindung zur nächsten Runde (Sieger oben, wenn i gerade); daneben klein, wie es ausging
          if (r < K - 1) {
            const ziel = lage(r + 1, Math.floor(i / 2)), ty = ziel.cy + (i % 2 ? RH / 2 : -RH / 2);
            const links = seite === 'links';
            const sx = links ? x + BW : x, xm = links ? x + BW + GAP / 2 : x - GAP / 2, ex = links ? ziel.x : ziel.x + BW;
            const d = `M${sx} ${cy} H${xm} V${ty} H${ex}`;
            if (sieger != null) teile.push(`<path class="tb-v" d="${d}"/>`);
            teile.push(zug(`<path class="${sieger != null ? 'tb-w' : 'tb-v'}" d="${d}"/>`, vS));
            if (mensch(sieger)) teile.push(zug(`<path class="tb-r dick" d="${d}"/>`, vS));
            if (sieger != null && AUSGANG[s.ausgang]) {
              const my = (cy + ty) / 2;
              teile.push(zug(`<text class="tb-aus" x="${xm - 3}" y="${my}" transform="rotate(-90 ${xm - 3} ${my})">${AUSGANG[s.ausgang]}</text>`, vS));
            }
          } else if (sieger != null && AUSGANG[s.ausgang]) {
            teile.push(zug(`<text class="tb-aus" x="${x + BW / 2 + 5}" y="${cy - RH - 40}">${AUSGANG[s.ausgang]}</text>`, vS));
          }
          // Kasten mit zwei Zeilen
          teile.push(`<rect class="tb-pf" x="${x}" y="${cy - RH}" width="${BW}" height="${2 * RH}"/>`, `<path class="tb-n" d="M${x} ${cy} H${x + BW}"/>`);
          [0, 1].forEach((z) => {
            const y = cy - RH + z * RH;
            const code = r === 0 && MUSTER[i] ? `${z + 1}${MUSTER[i][z]}` : '';
            if (!paar) {
              const text = r === 0 && MUSTER[i] ? `${z ? 'Zweiter' : 'Erster'} Gr. ${MUSTER[i][z]}` : '';
              // In der Gruppenphase steht mit Bleistift dabei, wer den Platz gerade hält
              const g = r === 0 && MUSTER[i] && t.spieltag > 0 ? t.gruppen.find((x) => x.name === MUSTER[i][z]) : null;
              const halter = g ? tabelle(t, g)[z]?.id : null;
              if (halter != null) {
                this.turnierSkizze(halter, seite === 'rechts').forEach((src, k, l) => teile.push(`<image href="${src}" x="${x + 2 + k * 78 / l.length}" y="${y + 2}" width="${78 / l.length}" height="${RH - 4}" opacity=".3"/>`));
                teile.push(`<text class="tb-blei" x="${x + 89}" y="${y + 22}">${text}</text>`, `<text class="tb-blei klein" x="${x + 89}" y="${y + 40}"><title>${esc(this.turnierName(halter))}</title>${esc(kurz(this.turnierName(halter), 13))}?</text>`);
                if (mensch(halter)) teile.push(kringel(x + BW / 2, y + RH / 2, BW / 2 + 7, RH / 2 + 3));
              } else if (text) teile.push(`<text class="tb-blei" x="${x + 12}" y="${y + 32}">${text}</text>`);
              else teile.push(`<path class="tb-h duenn" d="M${x + 12} ${y + 32} H${x + BW - 14}" stroke-dasharray="2 3"/>`);
              if (code) teile.push(`<text class="tb-tl" x="${x + BW - 5}" y="${y + 11}" text-anchor="end">${code}</text>`);
              return;
            }
            const id = paar[z], name = this.turnierName(id), raus = sieger != null && sieger !== id;
            const P = t.teilnehmer[id], waffe = SLOTS.waffe.optionen[mensch(id) ? this.app.turnierSpielerDaten(P.sp).konfig.waffe : P.waffe];
            const bilder = this.turnierSkizze(id, seite === 'rechts'), bw = 78 / Math.max(1, bilder.length);
            bilder.forEach((src, k) => teile.push(zug(`<image href="${src}" x="${x + 2 + k * bw}" y="${y + 2}" width="${bw}" height="${RH - 4}" preserveAspectRatio="xMidYMid meet"${raus ? ' opacity=".4"' : ''}/>`, vP)));
            if (code) teile.push(`<text class="tb-tl" x="${x + 4}" y="${y + 10}">${code}</text>`);
            // Offene Paarung unter Computer-Bots: Siegchance mit Bleistift, Haken beim Favoriten
            const anderer = paar[1 - z], chance = sieger == null && !paar.some(mensch) ? siegChance(t, id, anderer) : null;
            teile.push(`<path class="tb-n" d="M${x + 84} ${y + 6} V${y + RH - 6}"/>`,
              zug(`<text class="tb-name ${sieger === id ? 'sieg' : ''} ${raus ? 'raus' : ''}" x="${x + 89}" y="${y + 22}"><title>${esc(name)}${waffe ? ` · ${esc(waffe.name)}` : ''} · Stufe ${P.stufe}</title>${esc(kurz(name))}</text>`, vP),
              mensch(id) && s?.replay
                // Eigener Kampf mit Aufnahme: statt der Kennzahlen ein Rotstift-Vermerk, der die Wiederholung abspielt
                ? zug(`<text class="tb-rt mini" x="${x + 88}" y="${y + 43}">▶ Wiederholung</text>`, vS)
                : zug(`<text class="tb-tl" x="${x + 89}" y="${y + 38}">St. ${P.stufe}${waffe && chance == null ? ` · ${esc(kurz(waffe.name, 13))}` : ''}</text>`, vP));
            if (chance != null) {
              teile.push(zug(`<text class="tb-blei chance" x="${x + BW - 6}" y="${y + 42}" text-anchor="end">${Math.round(chance * 100)} %</text>`, vP));
              if (chance > 0.5) teile.push(zug(`<path class="tb-h" d="M${x + BW - 52} ${y + 36} l4 5 l9 -12"/>`, vP));
            }
            if (raus) teile.push(zug(`<path class="tb-h" d="M${x + 86} ${y + 17} L${x + 92 + Math.min(kurz(name).length * 5.8, BW - 96)} ${y + 15.5}"/>`, vS));
            knoepfe.push({ x, y, w: BW, h: RH, text: `${name} ansehen`, los: () => this.turnierBotZeigen(id) });
            if (mensch(id) && s?.replay) knoepfe.push({ x: x + 86, y: y + 28, w: BW - 88, h: RH - 29, text: `Wiederholung ${RUNDEN_NAME[RU[r]]} ansehen`, los: () => this.turnierWiederholung(s) });
            if (mensch(id)) teile.push(kringel(x + BW / 2, y + RH / 2, BW / 2 + 7, RH / 2 + 3));
          });
          // Überraschung: Wer drei Stufen schwächer war und trotzdem gewinnt, bekommt eine Rotstift-Notiz (nur unter Computer-Bots –
          // deine eigene Stufe ist im Turnier nur geschätzt)
          if (sieger != null && !paar.some(mensch)) {
            const verlierer = sieger === paar[0] ? paar[1] : paar[0];
            if (t.teilnehmer[verlierer].stufe - t.teilnehmer[sieger].stufe >= 3) {
              teile.push(zug(`<text class="tb-rt klein" x="${x + BW / 2}" y="${cy - RH - 6}" text-anchor="middle" transform="rotate(-4 ${x + BW / 2} ${cy - RH - 6})">Überraschung!</text>`, vS));
            }
          }

        }
      }

      // Siegerfeld über dem Finale: Helm, Name, nach dem Finale ein Stempel
      const fin = lage(K - 1, 0), sx = fin.x - 14, sw = BW + 28, sy = fin.cy - RH - 150, sh = 92;
      const meister = t.fertig ? t.sieger : null, vM = t.fertig ? neuesSpiel(t.spiele.find((x) => x.runde === 'finale')) : null;
      const vM2 = vM == null ? null : vM + 0.35;
      teile.push(`<path class="${meister != null ? 'tb-w' : 'tb-v'}" d="M${fin.x + BW / 2} ${fin.cy - RH} V${sy + sh}"/>`,
        `<rect class="tb-pf" x="${sx}" y="${sy}" width="${sw}" height="${sh}"/>`,
        `<rect class="tb-n" x="${sx + 4}" y="${sy + 4}" width="${sw - 8}" height="${sh - 8}"/>`,
        `<text class="tb-tl" x="${sx + sw / 2}" y="${sy + 18}" text-anchor="middle">TURNIERSIEGER · GOLDENER SCHWEISSHELM</text>`);
      const helm = helmBild(mensch(meister), 46).querySelector('svg');
      helm.setAttribute('x', sx + 10); helm.setAttribute('y', sy + 28); helm.setAttribute('class', 'tb-helm');
      teile.push(helm.outerHTML);
      teile.push(meister != null
        ? zug(`<text class="tb-meister" x="${sx + 64}" y="${sy + 58}"><title>${esc(this.turnierName(meister))}</title>${esc(kurz(this.turnierName(meister), 16))}</text>`, vM2)
        : `<path class="tb-h duenn" d="M${sx + 64} ${sy + 58} H${sx + sw - 14}" stroke-dasharray="2 3"/><text class="tb-blei" x="${sx + 64}" y="${sy + 76}">noch offen</text>`);
      if (mensch(meister)) teile.push(zug(kringel(sx + sw / 2, sy + sh / 2, sw / 2 + 12, sh / 2 + 10), vM2 == null ? null : vM2 + 0.3),
        zug(`<text class="tb-rt" x="${sx + sw + 18}" y="${sy + 30}" transform="rotate(-6 ${sx + sw + 18} ${sy + 30})">Geschafft!</text>`, vM2 == null ? null : vM2 + 0.8));
      const sty = fin.cy + RH + 70;
      if (t.fertig) teile.push(zug(`<g class="tb-stempel" transform="rotate(-9 ${sx + sw / 2} ${sty})"><rect x="${sx + 6}" y="${sty - 18}" width="${sw - 12}" height="36"/><text x="${sx + sw / 2}" y="${sty + 7}">ENDSTAND</text></g>`, vM2 == null ? null : vM2 + 1.2));

      // Gruppentabellen wie eine Stückliste: Tusche für Rahmen und Kopf, Bleistift streicht Ausgeschiedene,
      // Rotstift kringelt die eigenen Bots. Nach der Gruppenphase zeigt ein Pfeil, wer weiter ist.
      if (GT) {
        const gruppeVorbei = t.runde !== 'gruppe' || t.fertig;
        teile.push(`<path class="tb-n" d="M${X0} ${GY - 8} H${W - X0}"/>`,
          `<text class="tb-kopf" x="${X0}" y="${GY + 12}" text-anchor="start">GRUPPEN</text>`,
          `<text class="tb-tl" x="${X0 + 82}" y="${GY + 11}">${gruppeVorbei ? 'abgeschlossen · die ersten beiden kommen weiter' : `Spieltag ${t.spieltag + 1} von ${t.plan.length} · die ersten beiden kommen weiter`}</text>`);
        const TW = Math.min(340, (W - 2 * X0 - (GSP - 1) * 24) / GSP), gx0 = (W - (GSP * TW + (GSP - 1) * 24)) / 2;
        t.gruppen.forEach((g, n) => {
          const x = gx0 + (n % GSP) * (TW + 24), y = GY + 30 + Math.floor(n / GSP) * (TH + 18);
          const sp = [x + 26, x + TW - 96, x + TW - 64, x + TW - 32]; // Spaltengrenzen: Platz | Name | S | N | Pkt
          teile.push(`<rect class="tb-pf" x="${x}" y="${y}" width="${TW}" height="${TH}"/>`,
            `<path class="tb-w" d="M${x} ${y + 28} H${x + TW}"/>`,
            `<path class="tb-n" d="${[1, 2, 3].map((k) => `M${x} ${y + 28 + k * ZH} H${x + TW}`).join(' ')} ${sp.map((c) => `M${c} ${y + 28} V${y + TH}`).join(' ')}"/>`,
            `<text class="tb-feld" x="${x + 8}" y="${y + 19}">Gruppe ${g.name}</text>`,
            ...[['S', 'Siege'], ['N', 'Niederlagen'], ['PKT', 'Punkte']].map(([k, titel], i) => `<text class="tb-tl" x="${(sp[i + 1] + (sp[i + 2] || x + TW)) / 2}" y="${y + 19}" text-anchor="middle"><title>${titel}</title>${k}</text>`));
          tabelle(t, g).forEach((z, i) => {
            const zy = y + 28 + i * ZH, raus = gruppeVorbei && i >= 2, name = `${this.turnierKuerzel(z.id) ? `${this.turnierKuerzel(z.id)} · ` : ''}${this.turnierName(z.id)}`;
            teile.push(`<text class="tb-tl" x="${x + 13}" y="${zy + 16}" text-anchor="middle">${i + 1}.</text>`,
              `<text class="tb-name klein ${raus ? 'raus' : ''}" x="${x + 34}" y="${zy + 17}"><title>${esc(name)} · Stufe ${t.teilnehmer[z.id].stufe}</title>${esc(kurz(name, Math.floor((TW - 130) / 6.6)))}</text>`,
              ...[z.s, z.n].map((v, k) => `<text class="tb-tl zahl" x="${(sp[k + 1] + sp[k + 2]) / 2}" y="${zy + 17}" text-anchor="middle">${v}</text>`),
              `<text class="tb-feld" x="${(sp[3] + x + TW) / 2}" y="${zy + 17}" text-anchor="middle">${z.pkt}</text>`);
            if (raus) teile.push(`<path class="tb-h" d="M${x + 32} ${zy + 12.5} L${x + 38 + Math.min(kurz(name, 22).length * 6.4, TW - 140)} ${zy + 11.5}"/>`);
            if (gruppeVorbei && i < 2) teile.push(`<path class="tb-w" d="M${x + TW + 4} ${zy + 12} h10 m-4 -4 l4 4 l-4 4"/>`);
            if (istMensch(t, z.id)) teile.push(kringel(x + TW / 2, zy + ZH / 2, TW / 2 + 6, ZH / 2 + 3));
            knoepfe.push({ x, y: zy, w: TW, h: ZH, text: `${name} ansehen`, los: () => this.turnierBotZeigen(z.id) });
          });
        });
      }

      // Legende links unten, Schriftfeld rechts unten
      const ly = H - 58;
      teile.push(`<path class="tb-w" d="M${X0} ${ly} h34"/><text class="tb-tl" x="${X0 + 42}" y="${ly + 3}">entschieden</text>`,
        `<path class="tb-v" d="M${X0 + 120} ${ly} h34"/><text class="tb-tl" x="${X0 + 162}" y="${ly + 3}">offen</text>`,
        `<path class="tb-r dick" d="M${X0 + 214} ${ly} h34"/><text class="tb-tl" x="${X0 + 256}" y="${ly + 3}">${mehrere ? 'Weg der Spieler' : 'dein Weg'}</text>`,
        `<path class="tb-h" d="M${X0 + 320} ${ly} h34"/><text class="tb-tl" x="${X0 + 362}" y="${ly + 3}">ausgeschieden</text>`,
        `<text class="tb-blei chance" x="${X0 + 450}" y="${ly + 5}">62 %</text><text class="tb-tl" x="${X0 + 482}" y="${ly + 3}">Siegchance (Haken: Favorit)</text>`,
        `<text class="tb-tl" x="${X0 + 610}" y="${ly + 3}">An der Linie: K.o. · Grube · Jury  ·  Bots anklicken: in 3D ansehen</text>`);
      const fx = W - 22 - 360, fy = H - 22 - 64, datum = new Date(t.start || Date.now()).toLocaleDateString('de-DE');
      teile.push(`<rect class="tb-w" x="${fx}" y="${fy}" width="360" height="64"/>`,
        `<path class="tb-n" d="M${fx} ${fy + 32} H${fx + 360} M${fx + 120} ${fy} V${fy + 64} M${fx + 250} ${fy + 32} V${fy + 64}"/>`,
        `<text class="tb-tl" x="${fx + 6}" y="${fy + 11}">Benennung</text><text class="tb-feld" x="${fx + 6}" y="${fy + 27}">Turnierplan</text>`,
        `<text class="tb-tl" x="${fx + 126}" y="${fy + 11}">Klasse</text><text class="tb-feld" x="${fx + 126}" y="${fy + 27}">${esc(GRADE[t.grad].name)}</text>`,
        `<text class="tb-tl" x="${fx + 6}" y="${fy + 43}">Begonnen</text><text class="tb-feld" x="${fx + 6}" y="${fy + 59}">${datum}</text>`,
        `<text class="tb-tl" x="${fx + 126}" y="${fy + 43}">Stand</text><text class="tb-feld" x="${fx + 126}" y="${fy + 59}">${t.fertig ? 'abgeschlossen' : RUNDEN_NAME[t.runde]}</text>`,
        `<text class="tb-tl" x="${fx + 256}" y="${fy + 43}">Blatt</text><text class="tb-feld" x="${fx + 256}" y="${fy + 59}">1 / 1</text>`);

      t.gezeichnet = { spiele: t.spiele.length, paare: paareBis(K) };
      const flaeche = el('div', { class: 'tb-flaeche' });
      const box = el('div', { class: 'turnier-plan' }, flaeche);
      flaeche.innerHTML = `<svg class="tb-blatt" viewBox="0 0 ${W} ${H}" role="img" aria-label="Turnierbaum">
        <defs>
          <filter id="tb-rau" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.4"/></filter>
          <filter id="tb-korn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0.55 0"/></filter>
          <filter id="tb-wolken" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.25  0 0 0 0.35 0"/></filter>
          <filter id="tb-stempelrau" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="korn"/><feColorMatrix in="korn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="maske"/><feComposite in="SourceGraphic" in2="maske" operator="in"/></filter>
        </defs>
        <rect class="tb-grund" width="${W}" height="${H}"/>
        <rect class="tb-papier" width="${W}" height="${H}" filter="url(#tb-wolken)" opacity=".18"/>
        <rect class="tb-papier" width="${W}" height="${H}" filter="url(#tb-korn)" opacity=".14"/>
        ${teile.join('\n')}
      </svg>`;
      const pz = (v, g) => `${(v / g * 100).toFixed(3)}%`;
      for (const k of knoepfe) {
        flaeche.append(el('button', { class: 'tb-knopf', title: k.text, 'aria-label': k.text, style: `left:${pz(k.x, W)};top:${pz(k.y, H)};width:${pz(k.w, W)};height:${pz(k.h, H)}`, onclick: k.los }));
      }
      return box;
    },
  };
}
