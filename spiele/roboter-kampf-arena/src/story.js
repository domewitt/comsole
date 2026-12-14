// Storymodus: Die Leiter als Karriere in zehn Kapiteln zu je zehn Stufen – vom Hinterhof bis zum Weltfinale.
// Jede Stufe hat einen festen Ort (Arena), manche eine kurze Szene, viele eine Herausforderung des Tages:
// spontane Regeln (ohne Assistenz, Spinner verboten, kurze Sendezeit), Pech in der Werkstatt (Ersatzteil nicht
// geliefert, Strom gedrosselt, Transportschaden) oder ungewöhnliche Aufstellungen (1 gegen 2, Tag-Team).
// Dazu kommen Prämien (Kür): ein Zusatzziel, das einmal Extra-Forschungspunkte bringt.
// Alles ist an die Stufe gebunden und würfelt mit festem Zufall – dieselbe Stufe hat immer dieselbe Geschichte.
// Ab Stufe 101 geht es endlos weiter (Ruhmeshalle), mit Herausforderungen aus dem Vorrat.
import { SLOTS, generiereBot, bereinige, energieKosten } from './module.js';
import { gegnerFuerStufe, istBoss, belohnung } from './leiter.js';
import { energieBudget } from './forschung.js';
import { abspecken, KETTEN } from './klassen.js';
import { ZONEN } from './zonen.js';

export const STORY_ENDE = 100;

// Figuren: Kürzel für das Abzeichen, Farbe, Rolle
export const FIGUREN = {
  hilde: { name: 'Dome', rolle: 'Ingenieur, früher selbst Fahrer', kurz: 'D', farbe: '#c4703b' },
  vinz: { name: 'Vinz Vollgas', rolle: 'dein Rivale', kurz: 'V', farbe: '#9d4edd' },
  leitung: { name: 'Turnierleitung', rolle: 'Ansage', kurz: 'T', farbe: '#3a86ff' },
  kolbe: { name: 'Frau Kolbe', rolle: 'Sponsorin, Kolbe Schraubenwerk', kurz: 'K', farbe: '#2a9d8f' },
};

// Zehn Kapitel: Name, Ort, Arenen (reihum), kurzer Untertitel
export const KAPITEL = [
  { nr: 1, name: 'Hinterhof-Liga', info: 'Garagentor auf, Bot raus – die ersten Kämpfe vor zwanzig Leuten.', arenen: ['werkhalle'] },
  { nr: 2, name: 'Kreisliga', info: 'Richtige Gegner, richtige Zuschauer, ein Rivale mit großer Klappe.', arenen: ['werkhalle', 'werkhalle', 'grube'] },
  { nr: 3, name: 'Bezirksmeisterschaft', info: 'In der Halle des Bezirks klafft eine Grube im Boden.', arenen: ['grube', 'werkhalle', 'grube'] },
  { nr: 4, name: 'Sägewerk-Pokal', info: 'Ausgetragen in einem alten Sägewerk – die Bodensägen laufen noch.', arenen: ['saegewerk', 'saegewerk', 'werkhalle'] },
  { nr: 5, name: 'Landesmeisterschaft', info: 'Fernsehen, Sponsoren – und am Ende die erste Legende.', arenen: ['werkhalle', 'grube', 'saegewerk'] },
  { nr: 6, name: 'Bundesliga', info: 'Die besten Werkstätten des Landes, jede Woche ein anderer Stil.', arenen: ['grube', 'saegewerk', 'werkhalle'] },
  { nr: 7, name: 'Hausbot-Hölle', info: 'Eine Show-Arena, in deren Ecken zwei Hausbots lauern.', arenen: ['hausbots', 'hausbots', 'werkhalle'] },
  { nr: 8, name: 'Europatour', info: 'Jede Woche eine andere Stadt, jede Halle mit eigenen Regeln.', arenen: ['saegewerk', 'grube', 'hausbots', 'werkhalle'] },
  { nr: 9, name: 'WM-Qualifikation', info: 'Nur wer hier durchkommt, darf zum Weltfinale.', arenen: ['grube', 'hausbots', 'saegewerk', 'werkhalle'] },
  { nr: 10, name: 'Weltfinale', info: 'Die zehn härtesten Kämpfe deines Lebens.', arenen: ['werkhalle', 'grube', 'saegewerk', 'hausbots'] },
];
export const RUHMESHALLE = { nr: 11, name: 'Ruhmeshalle', info: 'Weltmeister. Die Herausforderer stehen trotzdem Schlange – endlos.', arenen: ['werkhalle', 'grube', 'saegewerk', 'hausbots'] };

export const kapitelFuer = (n) => (n > STORY_ENDE ? RUHMESHALLE : KAPITEL[Math.floor((n - 1) / 10)]);
export const kapitelStufen = (kap) => (kap.nr > 10 ? null : [kap.nr * 10 - 9, kap.nr * 10]);

// Der Rivale: Vinz Vollgas mit seinem Bot Krawallo – er taucht immer wieder auf und rüstet jedes Mal nach
export const RIVALE_STUFEN = [6, 17, 34, 47, 63, 78, 95];
const RIVALE = { name: 'Krawallo', farbe: '#7b2cbf', akzent: '#f72585' };
// Vinz ist heimlich stärker als der Boss seines Kapitels: Bauteile wie der Kapitel-Boss, dessen Budget mal VINZ_FAKTOR, und er
// fährt wie ein Meister. Seine offenen Stellen behält er (siehe gegnerFuerStufe). Gegen ihn muss man umbauen, die Arena nutzen und etwas Glück haben.
export const VINZ_FAKTOR = 1.4;
// Als Bulldozer (Kapitel 5 und 10) hat er heimlich einen Aufrichter und einen Crusher hinter der Gabel – Hilde hat beides nicht
// gesehen, sie sagt „kein Aufrichter“ und „keine Waffe“.
const VINZ_HEIMLICH = { 47: { aufrichter: 'pneumatik', waffe: 'crusher4' }, 95: { aufrichter: 'katapult', waffe: 'crusher5' } };
export const vinzStaerkung = (n) => ({ stufe: Math.ceil(n / 10) * 10, faktor: VINZ_FAKTOR, pilot: 5, ...VINZ_HEIMLICH[n] });

// ---------- Szenen ----------
// Kurze Auftritte vor einem Kampf; {boss} wird durch den Gegnernamen ersetzt
const SZENEN = {
  1: [['hilde', 'Die Werkstatt gehört jetzt dir. Ich bin fünfzehn Jahre gefahren – jetzt bist du dran.'], ['hilde', 'Hundert Kämpfe bis zum Weltfinale. Fang klein an: Hinterhof, Stufe 1.']],
  3: [['hilde', 'Siehst du die Prämie? Wer dem Publikum was bietet, bekommt einen Bonus. Ein Finisher zieht immer.']],
  4: [['hilde', 'Ab jetzt läuft nicht mehr alles nach Plan. Mal fehlt ein Teil, mal ändert die Leitung die Regeln. Gewöhn dich dran.']],
  6: [['vinz', 'Du bist also der Neue in Domes Bude? Krawallo frisst Anfänger zum Frühstück.'], ['hilde', 'Vinz Vollgas. Viel Motor, wenig Hirn. Lass ihn anrennen.']],
  10: [['hilde', 'Der erste Boss: {boss}. Der hat schon mehr Bots zerlegt als du gebaut hast. Schau dir seine offenen Stellen an.']],
  11: [['leitung', 'Willkommen in der Kreisliga! Ab hier zählt jede Stufe.'], ['hilde', 'Mehr Gegner, mehr Stile. Bau nicht für einen Kampf – bau für den nächsten.']],
  17: [['vinz', 'Revanche! Krawallo hat jetzt mehr Dampf als deine ganze Werkstatt.']],
  20: [['hilde', '{boss} wartet. Wenn du den schaffst, spricht man im Bezirk über dich.']],
  21: [['leitung', 'Bezirksmeisterschaft – und ja, das Loch im Boden gehört dazu.'], ['hilde', 'Die Grube ist dein Freund. Schieben gewinnt auch.']],
  30: [['hilde', 'Bezirksfinale gegen {boss}. Ich hab extra Kaffee gekocht.']],
  31: [['kolbe', 'Kolbe Schraubenwerk. Ich sponsere den Sägewerk-Pokal – und ich suche jemanden, der unsere Schrauben gut aussehen lässt.'], ['hilde', 'Sponsoren bringen Prämien. Und Wünsche.']],
  34: [['vinz', 'Ich hab gehört, du hast jetzt eine Sponsorin. Ich hab einen neuen Motor. Rate mal, was schneller ist.']],
  40: [['kolbe', 'Gewinnt ihr gegen {boss}, steht unser Logo im Fernsehen. Kein Druck.']],
  41: [['leitung', 'Landesmeisterschaft! Ab heute laufen die Kameras.'], ['hilde', 'Fernsehen heißt Sendezeit. Manchmal wird es eng auf der Uhr.']],
  47: [['vinz', 'Diesmal ist es persönlich. Krawallo ist komplett neu. Ich auch.']],
  50: [['hilde', '{boss}. Eine Legende. Gegen die hab ich früher selbst verloren.'], ['hilde', 'Halbzeit deiner Karriere. Zeig mir, was du gelernt hast.']],
  51: [['leitung', 'Willkommen in der Bundesliga.'], ['kolbe', 'Wir verdoppeln die Prämien. Enttäuschen Sie uns nicht.']],
  60: [['hilde', 'Saisonfinale gegen {boss}. Danach bist du kein Geheimtipp mehr.']],
  61: [['leitung', 'Willkommen in der Hausbot-Hölle! Zwei Hausbots, zwei Ecken, null Mitleid.'], ['hilde', 'Wer sich traut, einen Hausbot zu zerlegen, kassiert ordentlich. Wer nicht aufpasst, wird zerlegt.']],
  63: [['vinz', 'Hausbot-Hölle ist mein Zuhause. Willkommen bei mir.']],
  70: [['hilde', '{boss}. Nach dem Kampf geht es raus aus dem Land.']],
  71: [['leitung', 'Europatour: jede Woche eine andere Halle.'], ['hilde', 'Fremde Hallen, fremde Regeln. Pack Ersatzteile ein – soweit sie geliefert werden.']],
  78: [['vinz', 'Ich bin dir bis nach Europa gefolgt. Das sagt doch was, oder?'], ['hilde', 'Es sagt, dass er nichts anderes zu tun hat.']],
  80: [['kolbe', 'Tour-Finale gegen {boss}. Das Schraubenwerk schaut zu. Das ganze.']],
  81: [['leitung', 'WM-Qualifikation. Zehn Kämpfe, kein Pardon.'], ['hilde', 'Ab hier gewinnt, wer seinen Bot am besten kennt.']],
  90: [['hilde', '{boss} steht zwischen dir und dem Weltfinale.']],
  91: [['leitung', 'Weltfinale! Die besten Werkstätten der Welt in einer Halle.'], ['hilde', 'Fünfzehn Jahre gefahren und nie bis hierher gekommen. Jetzt stehst du hier. Reicht mir.']],
  95: [['vinz', 'Letztes Mal, versprochen. Krawallo gegen dich, um alles.'], ['hilde', 'Ich glaub, er mag dich.']],
  100: [['leitung', 'Das Finale der Weltmeisterschaft: {boss}.'], ['hilde', 'Egal wie es ausgeht – ich bin stolz auf dich. Und jetzt hau drauf.']],
  101: [['hilde', 'Weltmeister. Aus meiner Werkstatt. Ich muss mich kurz setzen.'], ['leitung', 'Die Herausforderer stehen trotzdem Schlange. Die Ruhmeshalle ist offen.']],
};

// ---------- Herausforderungen ----------
// haerte: Erschwernis – der erste Sieg bringt dann einen Zuschlag (+50 % FP)
const SPINNER = ['vspinner', 'hspinner', 'trommel'];
export const EREIGNISSE = {
  manuell: { titel: 'Funkstörung: ohne Assistenz', von: 'leitung', icon: 'controller', haerte: true,
    text: 'Die Halle stört alle Funkhelfer. Heute lenkst du komplett von Hand.',
    regel: 'Kein Fahrassistent – keine Zielhilfe, kein Stabilisator, kein Kopilot. Der Waffenmodus bleibt, wie du ihn eingestellt hast.' },
  lieferung: { titel: 'Ersatzteil nicht geliefert', von: 'hilde', icon: 'schloss', haerte: true,
    text: 'Der Paketdienst hat es mal wieder verbummelt.' },
  strom: { titel: 'Strom gedrosselt', von: 'leitung', icon: 'strom', haerte: true,
    text: 'Die Halle hängt am Notstrom. Jeder Bot bekommt heute weniger Energie.' },
  schaden: { titel: 'Transportschaden', von: 'hilde', icon: 'krit', haerte: true,
    text: 'Auf der Fahrt ist eine Kiste umgekippt. Keine Zeit mehr zum Richten.' },
  kurz: { titel: 'Knappe Sendezeit', von: 'leitung', icon: 'tempo', haerte: true,
    text: 'Das Fernsehen braucht den Sendeplatz. Der Kampf dauert heute nur 90 Sekunden.', regel: 'Kampfzeit 1:30 statt 3:00 – danach entscheidet die Jury.' },
  tuning: { titel: 'Gegner hat nachgerüstet', von: 'hilde', icon: 'uebersetzung', haerte: true,
    text: 'Gerücht aus der Boxengasse: Der Gegner hat über Nacht seinen Feinschliff hochgedreht.', regel: 'Gegner mit +2 Stufen Feinschliff auf Panzer und Waffe.' },
  ueberzahl: { titel: '1 gegen 2', von: 'leitung', icon: 'angriff', haerte: true,
    text: 'Die Leitung hat sich verzählt. Statt einem Gegner kommen zwei – etwas schwächere.', regel: 'Du allein gegen zwei Gegner einige Stufen unter dir. Kein Finish.' },
  partner: { titel: 'Tag-Team', von: 'hilde', icon: 'pilot', haerte: false,
    text: 'Heute ist Teamtag. Domes alter Kumpel fährt mit – gegen zwei Gegner.', regel: '2 gegen 2: ein Computer-Partner auf deiner Seite. Kein Finish.' },
  verbot_spinner: { titel: 'Spinner verboten', von: 'leitung', icon: 'schloss', haerte: false, pflicht: true,
    text: 'Die Hallenversicherung streikt: Heute keine Vertikal-, Horizontalspinner und Trommeln.', regel: 'Bau eine andere Waffe ein – in der Garage.' },
  verbot_heck: { titel: 'Nur eine Waffe', von: 'leitung', icon: 'schloss', haerte: false, pflicht: true,
    text: 'Neue Regel des Veranstalters: Heckwaffen sind heute nicht zugelassen.', regel: 'Bau die Heckwaffe aus – in der Garage.' },
  verbot_panzer: { titel: 'Leichtbau-Tag', von: 'leitung', icon: 'panzer', haerte: false, pflicht: true,
    text: 'Die Waage ist kaputt, die Leitung schätzt. Heute nur leichte Panzerung.', regel: 'Keine Panzerplatte über Stufe 1 – in der Garage abbauen.' },
};

// Prämien: ein Zusatzziel, geprüft mit den Daten des Kampfendes
export const KUER = {
  finisher: { text: 'Gewinne mit einem Finish', pruef: (i) => i.finisher },
  blitz: { text: 'Gegner in unter 45 Sekunden außer Gefecht', pruef: (i) => i.ko && i.zeit < 45 },
  heil: { text: 'Gewinne mit mindestens 70 % unversehrtem Bot', pruef: (i) => i.heil >= 0.7 },
  krits: { text: 'Lande mindestens 3 kritische Treffer', pruef: (i) => i.krits >= 3 },
  grube: { text: 'Schieb den Gegner in die Grube', pruef: (i) => i.grube, arena: 'grube' },
  ko: { text: 'Gewinne durch K.o. – nicht durch die Jury', pruef: (i) => i.ko },
  hausbot: { text: 'Zerstöre einen Hausbot und gewinne', pruef: (i) => i.hausbots >= 1, arena: 'hausbots' },
};

// Feste Herausforderungen zum Kennenlernen; danach würfelt jede Stufe aus dem Vorrat, der mit den Kapiteln wächst
const FEST = { 4: 'lieferung', 7: 'manuell', 9: 'schaden', 12: 'strom', 14: 'kurz', 16: 'verbot_spinner', 19: 'partner', 25: 'ueberzahl', 28: 'tuning', 33: 'verbot_heck', 38: 'verbot_panzer' };
const FEST_KUER = { 3: 'finisher', 5: 'heil', 8: 'ko', 13: 'krits', 23: 'grube', 61: 'hausbot' };
const VORRAT = [
  [11, ['lieferung', 'manuell', 'schaden', 'strom']],
  [21, ['kurz', 'partner', 'ueberzahl']],
  [31, ['tuning', 'verbot_spinner', 'verbot_heck']],
  [41, ['verbot_panzer']],
];

function zufall(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Die Geschichte einer Stufe – ohne Bezug auf den eigenen Bot (einmal berechnet und gemerkt)
const CACHE = new Map();
export function storyStufe(n) {
  if (!CACHE.has(n)) CACHE.set(n, berechne(n));
  return CACHE.get(n);
}
function berechne(n) {
  const kap = kapitelFuer(n);
  const rnd = zufall(n * 92821 + 17);
  const boss = istBoss(n);
  const rivale = RIVALE_STUFEN.includes(n);
  let arena = kap.arenen[(n - 1) % kap.arenen.length];
  if (boss && n <= STORY_ENDE) arena = n === 100 ? 'werkhalle' : kap.arenen[0];
  // Herausforderung: fest, sonst aus dem Vorrat (nicht bei Bossen und dem Rivalen, der ist Herausforderung genug)
  let ereignis = FEST[n] || null;
  if (!ereignis && !boss && !rivale && n > 10) {
    const vorrat = VORRAT.filter(([ab]) => n >= ab).flatMap(([, l]) => l);
    const anteil = n > STORY_ENDE ? 0.6 : n > 60 ? 0.55 : n > 30 ? 0.45 : 0.35;
    if (rnd() < anteil) ereignis = vorrat[Math.floor(rnd() * vorrat.length)];
    // Zwei Stufen hintereinander dieselbe Pflicht-Regel wäre zäh
    if (ereignis && EREIGNISSE[ereignis].pflicht && n > 1 && storyStufe(n - 1).ereignis === ereignis) ereignis = null;
  }
  if (ereignis && EREIGNISSE[ereignis].arena) arena = EREIGNISSE[ereignis].arena;
  // Prämie: fest, sonst gewürfelt – passend zur Arena; Bosse und der Rivale haben immer eine
  let kuer = FEST_KUER[n] || null;
  if (kuer && KUER[kuer].arena && KUER[kuer].arena !== arena) kuer = null;
  if (!kuer && n > 2 && (boss || rivale || rnd() < 0.4)) {
    const passt = Object.keys(KUER).filter((id) => !KUER[id].arena || KUER[id].arena === arena)
      .filter((id) => !(id === 'finisher' && ['ueberzahl', 'partner'].includes(ereignis)));
    kuer = passt[Math.floor(rnd() * passt.length)];
  }
  const szene = SZENEN[n] || null;
  return { n, kap, arena, boss, rivale, ereignis, kuer, szene };
}

// Prämie in FP: gut die Hälfte eines Sieges, bei Bossen und dem Rivalen mehr
export const kuerLohn = (n) => Math.max(25, Math.round(belohnung(n, true) * (istBoss(n) ? 0.35 : 0.6)));
export const haerteLohn = (n) => Math.round(belohnung(n, true) * 0.5);

const optName = (slot, id) => SLOTS[slot]?.optionen[id]?.name || id;
const waffeRunter = (slot, id) => {
  const o = SLOTS[slot].optionen[id];
  if (!o || o.typ === 'keine' || o.stufe <= 1) return null;
  return `${o.typ}${o.stufe - 1}`;
};

// Was sich zwischen zwei Bauständen geändert hat, in Worten
function unterschiede(alt, neu) {
  const out = [];
  for (const slot of Object.keys(SLOTS)) {
    if (slot === 'extras' || alt[slot] === undefined || alt[slot] === neu[slot]) continue;
    out.push(`${SLOTS[slot].name}: ${optName(slot, alt[slot])} → ${optName(slot, neu[slot])}`);
  }
  const weg = (alt.extras || []).filter((x) => !(neu.extras || []).includes(x));
  if (weg.length) out.push(`ohne ${weg.map((x) => optName('extras', x)).join(', ')}`);
  const platten = Object.keys(alt.panzer || {}).reduce((s, z) => s + Math.max(0, (alt.panzer[z] || 0) - (neu.panzer?.[z] || 0)), 0);
  if (platten) out.push(`${platten} Panzerplatte${platten > 1 ? 'n' : ''} weniger`);
  return out;
}

// Gegner mit eigenem Namen und Aussehen neu bauen (Rivale)
function umbauen(g, k, aussehen = {}) {
  const neu = { ...g, ...aussehen, konfig: k };
  bereinige(k);  // Gegner sollen zeigen, was wirklich verbaut ist
  const bp = generiereBot(k, { name: neu.name, nummer: g.stufe, farbe: neu.farbe, akzent: neu.akzent, teile: neu.teile });
  bp.tuning = { ...g.bp.tuning };
  bp.verhalten = g.bp.verhalten;
  neu.bp = bp;
  neu.energie = energieKosten(k);
  return neu;
}

// Den Kampf einer Stufe vorbereiten: Herausforderung auf den eigenen Bot anwenden, Gegner (und Partner) aufstellen.
// Liefert den Bot, wie er heute fahren darf, die Änderungen in Worten, die Kampfregeln und – bei Pflicht-Regeln –
// einen Verstoß, solange der Bot sie nicht erfüllt.
export function storyKampf(n, spiel) {
  const st = storyStufe(n);
  const E = st.ereignis ? EREIGNISSE[st.ereignis] : null;
  const rnd = zufall(n * 7727 + 3);
  const k0 = spiel.konfig;
  let k = JSON.parse(JSON.stringify(k0));
  const aenderungen = [];
  const regel = { kampfzeit: null, manuell: false, vorschaden: null };
  let verstoss = null;
  let haerte = !!E?.haerte;

  // Gegner: der der Leiter – auf Rivalen-Stufen Krawallo, der mit jeder Begegnung etwas mehr Feinschliff hat
  let g = gegnerFuerStufe(n);
  if (st.rivale) {
    const mal = RIVALE_STUFEN.indexOf(n) + 1;
    const roh = gegnerFuerStufe(n, 777, null, Infinity, vinzStaerkung(n));
    g = umbauen(roh, JSON.parse(JSON.stringify(roh.konfig)), { ...RIVALE, rivale: true, stil: `Vinz Vollgas · ${mal}. Begegnung` });
    g.bp.tuning = { ...g.bp.tuning, antrieb: (g.bp.tuning.antrieb || 0) + 1 + Math.floor(mal / 2), waffe: (g.bp.tuning.waffe || 0) + Math.floor(mal / 2) };
    g.tuning = g.bp.tuning;
  }
  let gegner = [g], partner = [];

  switch (st.ereignis) {
    case 'manuell':
      regel.manuell = true;
      if (k.assistent && k.assistent !== 'keine') { aenderungen.push(`${SLOTS.assistent.name}: abgeschaltet`); k.assistent = 'keine'; }
      break;
    case 'lieferung': {
      // Kandidaten: alles, was über der Grundausstattung liegt, eine Stufe herunter
      const kand = [];
      for (const slot of ['waffe', 'heckwaffe']) { const r = waffeRunter(slot, k[slot]); if (r) kand.push([slot, r]); }
      for (const slot of ['antrieb', 'akku', 'steuerung', 'material', 'fahrwerk', 'aufrichter', 'radschutz', 'magnet']) if (KETTEN[slot]?.[k[slot]]) kand.push([slot, KETTEN[slot][k[slot]]]);
      if (kand.length) {
        const [slot, neu] = kand[Math.floor(rnd() * kand.length)];
        aenderungen.push(`${SLOTS[slot].name}: ${optName(slot, k[slot])} → ${optName(slot, neu)}`);
        k[slot] = neu;
      } else {
        // Noch nichts Besonderes verbaut: Dann fehlen eben die Panzerplatten der dicksten Stelle
        const z = Object.keys(k.panzer || {}).sort((a, b) => k.panzer[b] - k.panzer[a])[0];
        if (z && k.panzer[z] > 0) { aenderungen.push(`${ZONEN[z]?.name || z}: Panzerplatten fehlen`); k.panzer[z] = 0; } else haerte = false;
      }
      break;
    }
    case 'strom': {
      const budget = energieBudget(spiel.erforscht);
      const grenze = Math.floor(budget * 0.8);
      regel.strom = grenze;
      if (energieKosten(k) > grenze) {
        const neu = abspecken(k, grenze);
        aenderungen.push(...unterschiede(k, neu));
        k = neu;
      } else haerte = false;
      break;
    }
    case 'schaden': {
      const zonen = ['links', 'rechts', 'front', 'waffe', 'akku'];
      const z = zonen[Math.floor(rnd() * zonen.length)];
      regel.vorschaden = { zone: z, anteil: 0.5 };
      aenderungen.push(`${ZONEN[z]?.name || z}: startet mit 50 %`);
      break;
    }
    case 'kurz':
      regel.kampfzeit = 90;
      break;
    case 'tuning':
      g.bp.tuning = { ...g.bp.tuning, panzer: (g.bp.tuning.panzer || 0) + 2, waffe: (g.bp.tuning.waffe || 0) + 2 };
      g.tuning = g.bp.tuning;
      break;
    case 'ueberzahl': {
      const m = Math.max(1, n - 5 - Math.floor(n / 20));
      gegner = [gegnerFuerStufe(m, 11), gegnerFuerStufe(m, 23)];
      break;
    }
    case 'partner': {
      const m = Math.max(1, n - 1);
      gegner = [gegnerFuerStufe(n, 31), gegnerFuerStufe(m, 37)];
      const p = gegnerFuerStufe(Math.max(1, n - 3), 41);
      partner = [umbauen(p, JSON.parse(JSON.stringify(p.konfig)), { name: 'Domes Rostlaube', farbe: '#c4703b', akzent: '#1b1b1b', stil: 'Computer-Partner' })];
      break;
    }
    case 'verbot_spinner': {
      const typen = [k.waffe, k.heckwaffe].filter(Boolean).map((id) => SLOTS.waffe.optionen[id]?.typ || SLOTS.heckwaffe.optionen[id]?.typ);
      if (typen.some((t) => SPINNER.includes(t))) verstoss = 'Dein Bot fährt einen Spinner oder eine Trommel – heute nicht erlaubt.';
      break;
    }
    case 'verbot_heck':
      if (k.heckwaffe && k.heckwaffe !== 'keine') verstoss = 'Dein Bot hat eine Heckwaffe – heute nicht erlaubt.';
      break;
    case 'verbot_panzer':
      if (Object.values(k.panzer || {}).some((v) => v > 1)) verstoss = 'Dein Bot hat Panzerplatten über Stufe 1 – heute nicht erlaubt.';
      break;
    default:
  }

  const bp = aenderungen.length ? generiereBot(k, spiel.aussehen) : null;
  if (bp) bp.tuning = { ...spiel.tuning };
  return { ...st, E, konfig: k, bp, aenderungen, regel, verstoss, haerte, gegner, partner, g: gegner[0] };
}

// Text der Szene mit eingesetzten Namen
export const szeneText = (text, sk) => text.replace('{boss}', sk.g?.name || 'der Boss');
