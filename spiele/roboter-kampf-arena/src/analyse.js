// Schadensanalyse nach dem Kampf: Hauptursache, Ereigniskette, Schaden pro Teil, Trefferrichtungen, Empfehlungen.
import { fmt } from './ui.js';
import { ZONEN } from './zonen.js';

export const SEKTOREN = ['vorne', 'vorne rechts', 'rechts', 'hinten rechts', 'hinten', 'hinten links', 'links', 'vorne links'];

const zeitText = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export const URSACHEN = {
  grube: { titel: 'In die Grube gefallen', text: 'Dein Bot ist über den Rand der Grube gerutscht oder geflogen.' },
  akku: { titel: 'Akku zerstört', text: 'Ohne Akku bekommt nichts mehr Strom – Antrieb, Waffe und Empfänger fallen gleichzeitig aus.' },
  raeder: { titel: 'Keine Räder mehr', text: 'Beide Antriebsseiten sind zerstört.' },
  'akku-leer': { titel: 'Akku leer', text: 'Der Akku war vor Kampfende leer. Antrieb und Waffe haben mehr Energie verbraucht als gespeichert war.' },
  steuerung: { titel: 'Steuerung zerstört', text: 'Empfänger und Regler sind hin – keine Befehle mehr, der Bot ist raus.' },
  empfaenger: { titel: 'Empfänger zerstört', text: 'Ohne Empfänger kommen deine Steuerbefehle nicht mehr an. Der Bot steht.' },
  schalter: { titel: 'Hauptschalter zerstört', text: 'Der Hauptschalter trennt den Akku vom Rest. Wird er getroffen, ist der Stromkreis unterbrochen.' },
  regler: { titel: 'Fahrtregler zerstört', text: 'Der Fahrtregler versorgt die Antriebsmotoren. Ohne ihn drehen die Räder nicht mehr, auch wenn sie noch dran sind.' },
  raeder: { titel: 'Alle Räder verloren', text: 'Alle Antriebsmodule wurden abgerissen.' },
  kopfueber: { titel: 'Auf dem Rücken liegen geblieben', text: 'Dein Bot lag kopfüber. Weil er nicht invertierbar ist, hatten die Räder keinen Bodenkontakt mehr.' },
  seitlich: { titel: 'Auf der Seite liegen geblieben', text: 'Dein Bot ist auf die Seite gekippt und kam nicht mehr auf die Räder.' },
  aufgesessen: { titel: 'Aufgesessen', text: 'Der Bot stand aufrecht, aber die Räder hatten keinen Bodenkontakt – er lag auf dem Bauch, auf Trümmern oder auf dem Gegner.' },
};

export function schadensanalyse(bot, gegner, ergebnis) {
  const verloren = ergebnis.verlierer === bot;
  const ev = bot.ereignisse;
  const teilById = new Map(bot.teile.map((t) => [t.part.id, t]));

  // Hauptursache: K.o.-Grund oder letzter dauerhafter Stillstand
  let code = null;
  if (verloren && ergebnis.grund.includes('Grube')) code = 'grube';
  else {
    const still = [...ev].reverse().find((e) => e.typ === 'stillstand');
    const danachFahrbereit = still && ev.some((e) => e.typ === 'fahrbereit' && e.t > still.t);
    if (still && !danachFahrbereit) code = still.code;
    else if (bot.zustand.diagnose) code = bot.zustand.diagnose.code;
  }

  let ursache = null;
  if (code) {
    const u = URSACHEN[code];
    const still = [...ev].reverse().find((e) => e.typ === 'stillstand' && e.code === code);
    ursache = { code, titel: u.titel, text: u.text, zeit: still?.t ?? ergebnis.zeit, kette: ursachenKette(bot, code, still, gegner) };
  }

  // Schaden pro Teil
  // Schaden pro Sektion
  const teile = Object.values(bot.zonen).filter((z) => z.schaden > 0)
    .map((z) => ({ id: z.id, name: ZONEN[z.id].name, art: z.id, schaden: z.schaden, anteil: Math.min(1, z.schaden / z.max), zerstoert: z.hp <= 0, treffer: z.treffer, stufe: z.stufe }))
    .sort((a, b) => b.anteil - a.anteil || b.schaden - a.schaden);

  // Trefferrichtungen
  const sektoren = new Array(8).fill(0);
  const treffer = ev.filter((e) => e.typ === 'treffer' && !e.selbst);
  for (const e of treffer) sektoren[e.sektor] += e.gesamt || 0;
  const summe = sektoren.reduce((a, b) => a + b, 0);
  const anteile = sektoren.map((s) => (summe > 0 ? s / summe : 0));

  const zeitleiste = ev.map((e) => ereignisText(e)).filter(Boolean);
  const empfehlungen = empfehlen(bot, gegner, { code, teile, anteile, teilById, ursache });

  return {
    ursache, teile, anteile, zeitleiste, empfehlungen,
    trefferEin: treffer.length,
    schadenEin: summe,
    groessterTreffer: Math.max(0, ...treffer.map((e) => e.energie)),
  };
}

function ursachenKette(bot, code, still, gegner) {
  const ev = bot.ereignisse;
  const kette = [];
  const ids = new Set(still?.teile || []);
  const zonenCode = { akku: ['akku'], steuerung: ['steuerung'], empfaenger: ['steuerung'], schalter: ['steuerung'], regler: ['steuerung'], raeder: ['links', 'rechts'] }[code];
  if (zonenCode) {
    for (const e of ev) {
      if (e.typ === 'treffer' && !e.selbst && (zonenCode.includes(e.zone) || zonenCode.includes(e.durch?.zone))) {
        const direkt = zonenCode.includes(e.zone);
        kette.push({ t: e.t, text: `${e.von} trifft ${ZONEN[e.zone].name}${e.superKrit ? ' (Glückstreffer)' : e.krit ? ' (kritisch)' : ''}${direkt ? ` −${fmt(e.schaden)}` : ` – schlägt durch: ${ZONEN[e.durch.zone].name} −${fmt(e.durch.schaden)}`}` });
      }
      if (e.typ === 'zone' && !zonenCode.includes(e.zone)) kette.push({ t: e.t, text: `${ZONEN[e.zone].name} zerstört – dahinter lag mehr frei` });
      if (e.typ === 'zone' && zonenCode.includes(e.zone)) kette.push({ t: e.t, text: `${ZONEN[e.zone].name} zerstört` });
    }
  }
  if (['kopfueber', 'seitlich', 'grube', 'aufgesessen'].includes(code)) {
    const kipp = [...ev].reverse().find((e) => e.typ === 'umgekippt');
    if (kipp && code !== 'grube') {
      let text = 'Umgekippt beim Fahren';
      if (kipp.treffer) text = `Umgeworfen durch Treffer von ${kipp.treffer.von} (${fmt(kipp.treffer.energie)} J von ${SEKTOREN[kipp.treffer.sektor]}, ${fmt(kipp.t - kipp.treffer.t, 1)} s davor)`;
      else if (kipp.geflippt) text = `${kipp.von} hat dich mit der Waffe „${kipp.geflippt}“ umgeworfen`;
      else if (kipp.rueckstoss) text = `Umgeworfen vom Rückstoß deines eigenen Treffers (${fmt(kipp.rueckstoss.energie)} J) – Impulserhaltung: was der Gegner abbekommt, drückt auch dich zurück`;
      else if (kipp.durchKontakt) text = `Umgekippt im Zweikampf mit ${kipp.von} (geschoben oder unterfahren)`;
      kette.push({ t: kipp.t, text });
    }
    if (code === 'grube') {
      const letzter = bot.letzterTrefferEin;
      if (letzter && (bot.arena.zeit - letzter.t) < 1.5) kette.push({ t: letzter.t, text: `Kurz davor getroffen: ${fmt(letzter.energie)} J von ${SEKTOREN[letzter.sektor]} – der Rückstoß hat dich Richtung Grube geschleudert` });
      else kette.push({ t: bot.arena.zeit, text: bot.pose().pos.distanceTo(gegner.pose().pos) < 0.4 ? `${gegner.name} hat dich hineingeschoben` : 'Selbst hineingefahren' });
    }
    if (code === 'aufgesessen' && bot.statistik.verloren.length) kette.push({ t: bot.arena.zeit, text: `Zu dem Zeitpunkt fehlten schon: ${[...new Set(bot.statistik.verloren)].join(', ')}` });
  }
  if (code === 'akku-leer') kette.push({ t: bot.arena.zeit, text: `Akku: ${fmt(bot.stats.akkuWh, 1)} Wh, geschätzte Laufzeit ${fmt(bot.stats.laufzeit, 1)} min` });
  return kette.slice(-6);
}

function ereignisText(e) {
  const z = zeitText(e.t);
  switch (e.typ) {
    case 'treffer':
      if (e.schaden < 1 && !e.krit) return null;
      return { t: e.t, zeit: z, text: `${e.selbst ? 'Rückschlag' : `${e.superKrit ? 'GLÜCKSTREFFER: ' : e.krit ? 'KRITISCH: ' : ''}Treffer von ${SEKTOREN[e.sektor]}`}: ${ZONEN[e.zone].name} −${fmt(e.schaden)}${e.durch ? `, ${ZONEN[e.durch.zone].name} −${fmt(e.durch.schaden)}` : ''}`, wichtig: e.krit };
    case 'zone': return { t: e.t, zeit: z, text: `${ZONEN[e.zone].name} zerstört`, wichtig: true };
    case 'umgekippt': return { t: e.t, zeit: z, text: e.geflippt ? `Umgeworfen von ${e.von} (${e.geflippt})` : 'Umgekippt', wichtig: true };
    case 'abgerissen': return { t: e.t, zeit: z, text: `${e.name}: Verschraubung gerissen (${e.schrauben} Schr.)`, wichtig: true };
    case 'abgetrennt': return { t: e.t, zeit: z, text: `${e.name} fällt ab – keine Verbindung mehr`, wichtig: true };
    case 'aufgerichtet': return { t: e.t, zeit: z, text: 'Wieder auf den Rädern' };
    case 'aufrichten': return { t: e.t, zeit: z, text: 'Aufrichter ausgelöst' };
    case 'einseitig': return { t: e.t, zeit: z, text: `Antrieb ${e.seite} komplett verloren – nur noch Kreise möglich`, wichtig: true };
    case 'stillstand': return { t: e.t, zeit: z, text: `Fahrunfähig: ${URSACHEN[e.code].titel}`, wichtig: true };
    case 'fahrbereit': return { t: e.t, zeit: z, text: 'Wieder fahrbereit' };
    default: return null;
  }
}

function empfehlen(bot, gegner, { code, teile, anteile }) {
  const s = bot.stats;
  const out = [];
  const add = (titel, text) => { if (!out.some((o) => o.titel === titel)) out.push({ titel, text }); };
  const pz = bot.zonenInfo.panzer;

  // Am stärksten getroffene Sektionen: Panzerstufe hoch
  for (const z of teile.filter((x) => x.anteil > 0.5).slice(0, 3)) {
    add(`${z.name} panzern`, `${z.name} hat ${Math.round(z.anteil * 100)} % abbekommen (${z.treffer} Treffer) bei Panzerstufe ${pz[z.id] || 0}. Jede Stufe gibt +25 % Haltbarkeit und −13 % Schaden.`);
  }
  // Durchschläge ins Innenleben
  const durch = bot.ereignisse.filter((e) => e.typ === 'treffer' && e.durch);
  if (durch.length >= 3) {
    const ueber = {};
    for (const e of durch) ueber[e.zone] = (ueber[e.zone] || 0) + e.durch.schaden;
    const [haupt] = Object.entries(ueber).sort((a, b) => b[1] - a[1]);
    add('Durchschläge ins Innenleben', `${durch.length} Treffer sind bis zu Akku oder Steuerung durchgegangen, die meisten über ${ZONEN[haupt[0]].name}. Eine dickere Außenhaut dort lässt weniger durch, Polster auf Akku und Steuerung fangen den Rest ab.`);
  }
  if (code === 'kopfueber') {
    add('Wieder auf die Räder', 'Der Bot blieb auf dem Rücken liegen. Ein Aufrichter (Forschung „Chassis“) oder das invertierbare Chassis lösen das.');
  }
  if (code === 'seitlich') add('Breiter und flacher bauen', `Schwerpunkt ${fmt(s.schwerpunktHoehe)} mm über Boden bei ${fmt(s.groesse[0])} mm Breite. Breites Chassis oder Flachbau kippen seltener.`);
  if (code === 'aufgesessen') add('Gleitkufen', `Bodenfreiheit nur ${fmt(s.bodenfreiheit, 1)} mm. Gleitkufen lassen den Bot über Kanten und Trümmer rutschen.`);
  if (code === 'akku-leer') add('Großer Akku', `Laufzeit nur ca. ${fmt(s.laufzeit, 1)} min. Das Extra „Großer Akku“ bringt dich über die 3 Minuten.`);
  if (code === 'grube') add('Weg von der Grube', 'Halte beim Angreifen den gelb-schwarzen Rand im Rücken des Gegners, nicht in deinem.');

  const maxI = anteile.indexOf(Math.max(...anteile));
  if (anteile[maxI] >= 0.45) add(`Treffer kamen von ${SEKTOREN[maxI]}`, `${Math.round(anteile[maxI] * 100)} % des Schadens kam von ${SEKTOREN[maxI]}. Dreh dem Gegner dort nicht die Flanke zu – oder panzere genau diese Seite.`);

  const art = gegner.zonenInfo.profil.waffe.art;
  const mat = bot.zonenInfo.material;
  const besser = { wucht: ['uhmw', 'Kunststoff schluckt Rotor-Treffer'], schnitt: ['stahl', 'Stahl stoppt Sägen'], schlag: ['stahl', 'Stahl hält Axtschläge'], druck: ['stahl', 'Stahl hält dem Crusher-Biss länger stand'] }[art];
  if (besser && mat !== besser[0] && mat !== 'titan') add('Passendes Panzermaterial', `${gegner.name} macht ${art === 'wucht' ? 'Wucht' : art === 'schnitt' ? 'Schnitt' : art === 'schlag' ? 'Schlag' : 'Druck'}-Schaden. ${besser[1]} – dein ${mat === 'alu' ? 'Aluminium' : mat === 'uhmw' ? 'Kunststoff' : 'Stahl'} ist dagegen schwächer.`);
  if (!out.length) add('Gut gebaut', 'Keine klare Schwachstelle in diesem Kampf. Weiter zur nächsten Stufe.');
  return out.slice(0, 6);
}
