// Aufträge: einmalige Ziele mit großen Forschungspunkte-Prämien – die Sprünge für den späten Ausbau.
// Zähler liegen im Spielstand (spiel.quests.z), erledigte Aufträge in spiel.quests.fertig.
import { WAFFEN } from './module.js';

export const GRUPPEN = { leiter: 'Karriere', story: 'Story', kampf: 'Kampfkunst', arena: 'Arenen', werkstatt: 'Werkstatt' };
const WAFFEN_ZAHL = Object.keys(WAFFEN).filter((t) => t !== 'keine').length;

// wert(z, sp) liefert den Fortschritt, ziel die Schwelle; kleiner: true heißt „höchstens“ (Zeit)
export const QUESTS = [];
// Balancing 26.11.2026: Prämien 20 % unter den Grundwerten unten, auf 10 FP gerundet
const PRAEMIE = 0.8;
const q = (id, gruppe, name, text, fp, wert, ziel, extra = {}) => QUESTS.push({ id, gruppe, name, text, fp: Math.max(10, Math.round((fp * PRAEMIE) / 10) * 10), wert, ziel, ...extra });

for (const [n, fp] of [[5, 100], [10, 200], [15, 300], [20, 450], [30, 700], [40, 1000], [50, 1500], [75, 2500]]) q(`stufe${n}`, 'leiter', `Stufe ${n}`, `Erreiche Stufe ${n} der Karriere.`, fp, (z, sp) => sp.beste, n);
q('weltmeister', 'leiter', 'Weltmeister', 'Gewinne das Weltfinale auf Stufe 100.', 4000, (z, sp) => sp.beste, 101);
for (const [n, fp] of [[3, 40], [10, 120], [25, 300], [50, 600], [100, 1200]]) q(`siege${n}`, 'leiter', `${n} Siege`, `Gewinne insgesamt ${n} Kämpfe.`, fp, (z, sp) => sp.siege, n);
for (const [n, fp] of [[1, 150], [3, 400], [5, 800]]) q(`boss${n}`, 'leiter', n === 1 ? 'Bossjäger' : `${n} Bosse`, n === 1 ? 'Besiege einen Boss (jede zehnte Stufe).' : `Besiege ${n} Bosse.`, fp, (z) => z.bosse, n);
for (const [n, fp] of [[5, 250], [10, 600]]) q(`serie${n}`, 'leiter', `${n} in Folge`, `Gewinne ${n} Kämpfe hintereinander.`, fp, (z) => z.besteSerie, n);

for (const [n, fp] of [[3, 80], [10, 250], [25, 600], [50, 1200]]) q(`herausf${n}`, 'story', n === 3 ? 'Läuft nicht nach Plan' : `${n} Herausforderungen`, `Gewinne ${n} Stufen mit einer Herausforderung des Tages (beim ersten Versuch oder später).`, fp, (z) => z.herausf || 0, n);
for (const [n, fp] of [[3, 60], [10, 200], [25, 500]]) q(`kuer${n}`, 'story', n === 3 ? 'Prämienjäger' : `${n} Prämien`, `Hol ${n} Prämien der Story.`, fp, (z) => z.kuer || 0, n);
q('rivale1', 'story', 'Vinz, wer?', 'Besiege deinen Rivalen Vinz Vollgas.', 150, (z) => z.rivale || 0, 1);
q('rivale7', 'story', 'Ende einer Rivalität', 'Besiege Vinz Vollgas bei allen sieben Begegnungen.', 1500, (z) => z.rivale || 0, 7);

q('blitz30', 'kampf', 'Blitzsieg', 'Setz den Gegner in unter 30 Sekunden außer Gefecht.', 120, (z) => z.schnellster, 30, { kleiner: true, einheit: 's' });
q('blitz15', 'kampf', 'Kurzer Prozess', 'Setz den Gegner in unter 15 Sekunden außer Gefecht.', 300, (z) => z.schnellster, 15, { kleiner: true, einheit: 's' });
q('heil90', 'kampf', 'Kaum ein Kratzer', 'Gewinne mit mindestens 90 % unversehrtem Bot.', 150, (z) => z.heil, 90, { einheit: '%' });
q('krit5', 'kampf', 'Volltreffer', 'Lande 5 kritische Treffer in einem Kampf.', 120, (z) => z.maxKrits, 5);
q('krit12', 'kampf', 'Krit-Regen', 'Lande 12 kritische Treffer in einem Kampf.', 300, (z) => z.maxKrits, 12);
q('finisher5', 'kampf', 'Showman', 'Beende 5 Kämpfe mit einem Finish.', 100, (z) => z.finisher, 5);
q('finisher25', 'kampf', 'Publikumsliebling', 'Beende 25 Kämpfe mit einem Finish.', 400, (z) => z.finisher, 25);
q('ohnewaffe', 'kampf', 'Mit bloßen Rädern', 'Gewinne ohne eingebaute Waffe – nur rammen und schieben.', 250, (z) => z.ohneWaffe, 1);
q('heck', 'kampf', 'Zweischneidig', 'Gewinne mit einer Waffe vorne und einer am Heck.', 150, (z) => z.heckSiege, 1);
q('waffen3', 'kampf', 'Vielseitig', 'Gewinne mit 3 verschiedenen Waffenarten.', 200, (z) => Object.keys(z.waffen).length, 3);
q('waffenAlle', 'kampf', 'Waffenmeister', `Gewinne mit allen ${WAFFEN_ZAHL} Waffenarten.`, 800, (z) => Object.keys(z.waffen).length, WAFFEN_ZAHL);

q('grube', 'arena', 'Ab in die Grube', 'Schieb einen Gegner in die Grube.', 150, (z) => z.gruben, 1);
q('saegewerk', 'arena', 'Sägewerker', 'Gewinne einen Kampf im Sägewerk.', 100, (z) => z.saegewerk, 1);
q('haus1', 'arena', 'Hausfriedensbruch', 'Zerstöre einen Hausbot.', 200, (z) => z.hausbots, 1);
q('haus2', 'arena', 'Hausverbot', 'Zerstöre beide Hausbots in einem Kampf und gewinne.', 600, (z) => z.hausDoppel, 1);
q('haus10', 'arena', 'Kammerjäger', 'Zerstöre insgesamt 10 Hausbots.', 900, (z) => z.hausbots, 10);
q('arenen', 'arena', 'Weltenbummler', 'Gewinne in allen vier Arenen.', 300, (z) => Object.keys(z.arenen).length, 4);

q('forscher10', 'werkstatt', 'Tüftler', 'Erforsche 10 Bauteile.', 100, (z, sp) => sp.erforscht.size, 10);
q('forscher30', 'werkstatt', 'Ingenieur', 'Erforsche 30 Bauteile.', 400, (z, sp) => sp.erforscht.size, 30);
q('forscher60', 'werkstatt', 'Chefkonstrukteur', 'Erforsche 60 Bauteile.', 1000, (z, sp) => sp.erforscht.size, 60);
q('stufe5waffe', 'werkstatt', 'Großkaliber', 'Erforsche eine Waffe der Stufe V.', 500, (z, sp) => ([...sp.erforscht].some((id) => /5$/.test(id) && WAFFEN[id.slice(0, -1)]) ? 1 : 0), 1);
q('hangar3', 'werkstatt', 'Sammler', 'Stell 3 Bots in den Hangar.', 80, (z, sp) => (sp.hangar || []).length, 3);

export const questById = new Map(QUESTS.map((x) => [x.id, x]));

const LEER = () => ({ herausf: 0, kuer: 0, rivale: 0, bosse: 0, serie: 0, besteSerie: 0, schnellster: Infinity, heil: 0, maxKrits: 0, finisher: 0, ohneWaffe: 0, heckSiege: 0, waffen: {}, gruben: 0, saegewerk: 0, hausbots: 0, hausDoppel: 0, arenen: {} });

// Spielstand um die Auftragsdaten ergänzen (auch alte Stände)
export function questStand(sp) {
  sp.quests ||= {};
  sp.quests.fertig ||= {};
  sp.quests.z = { ...LEER(), ...(sp.quests.z || {}) };
  const z = sp.quests.z;
  if (z.schnellster === null) z.schnellster = Infinity; // JSON kennt kein Infinity
  // Alte Spielstände: Bosse aus dem Leiter-Fortschritt ableiten
  z.bosse = Math.max(z.bosse, Math.floor(((sp.beste || 1) - 1) / 10));
  return sp.quests;
}

export function fortschritt(quest, sp) {
  const st = questStand(sp);
  const wert = quest.wert(st.z, sp) ?? 0;
  const erfuellt = quest.kleiner ? wert < quest.ziel : wert >= quest.ziel;
  return { wert, erfuellt, fertig: !!st.fertig[quest.id], anteil: quest.kleiner ? (Number.isFinite(wert) ? Math.min(1, quest.ziel / Math.max(wert, 0.01)) : 0) : Math.min(1, wert / quest.ziel) };
}

// Kampfergebnis in die Zähler schreiben. info kommt aus der Arena (siehe zeigeErgebnis)
export function kampfZaehlen(sp, info) {
  const z = questStand(sp).z;
  z.hausbots += info.hausbots || 0;
  if (!info.sieg) { z.serie = 0; return; }
  z.serie++;
  z.besteSerie = Math.max(z.besteSerie, z.serie);
  if (info.boss && !info.wiederholung) z.bosse++;
  if (info.ko) z.schnellster = Math.min(z.schnellster, info.zeit);
  z.heil = Math.max(z.heil, Math.round((info.heil || 0) * 100));
  z.maxKrits = Math.max(z.maxKrits, info.krits || 0);
  if (info.finisher) z.finisher++;
  if (info.waffe === 'keine' && !info.heck) z.ohneWaffe++;
  if (info.waffe !== 'keine' && info.heck) z.heckSiege++;
  if (info.waffe && info.waffe !== 'keine') z.waffen[info.waffe] = true;
  if (info.grube) z.gruben++;
  if (info.arena === 'saegewerk') z.saegewerk++;
  if ((info.hausbots || 0) >= 2) z.hausDoppel++;
  if (info.arena) z.arenen[info.arena] = true;
}

// Erfüllte Aufträge auszahlen; gibt die frisch erledigten zurück
export function questsPruefen(sp) {
  const st = questStand(sp);
  const neu = [];
  for (const quest of QUESTS) {
    if (st.fertig[quest.id]) continue;
    if (!fortschritt(quest, sp).erfuellt) continue;
    st.fertig[quest.id] = true;
    sp.fp += quest.fp;
    sp.fpGesamt = (sp.fpGesamt || 0) + quest.fp;
    neu.push(quest);
  }
  return neu;
}

export const offenePraemien = (sp) => QUESTS.filter((x) => !questStand(sp).fertig[x.id]).reduce((a, x) => a + x.fp, 0);
