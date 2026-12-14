// Messung: Lässt Computer-Piloten gegeneinander antreten, um die Wirkung einzelner Bauteile zu vergleichen.
// Aufruf über den Balance-Tab („Bauteile messen“). Ein Basis-Bot, je Variante ein getauschtes Teil,
// drei Gegner (Spinner, Flipper, Axt), Seiten getauscht.
import { Bot } from './bot.js';
import { Pilot } from './ai.js';
import { generiereBot, STANDARD_KONFIG } from './module.js';
import { ton } from './sound.js';

export const BASIS = {
  ...STANDARD_KONFIG, deko: [], extras: [], chassis: 'standard', antrieb: 'standard', akku: 'mittel', steuerung: 'sport', material: 'alu', front: 'keil',
  waffe: 'vspinner2', heckwaffe: 'keine', aufrichter: 'hebel', radschutz: 'kasten', magnet: 'keine', uebersetzung: 0,
  panzer: { front: 1, links: 1, rechts: 1, heck: 0, deckel: 1, waffe: 0, akku: 0, steuerung: 0 },
};
const mit = (o) => ({ ...BASIS, ...o, panzer: { ...BASIS.panzer, ...(o.panzer || {}) } });

export const VARIANTEN = {
  'Basis': {},
  'Chassis: Breit': { chassis: 'breit' }, 'Chassis: Flachbau': { chassis: 'flach' }, 'Chassis: Invertierbar': { chassis: 'invertierbar' },
  'Antrieb: Sprinter': { antrieb: 'speed1' }, 'Antrieb: Brushless': { antrieb: 'speed2' }, 'Antrieb: Allrad': { antrieb: 'kraft1' }, 'Antrieb: Allrad Sprint': { antrieb: 'kraft2' },
  'Akku S': { akku: 'klein' }, 'Akku L': { akku: 'gross' },
  'Steuerung: Basis': { steuerung: 'basis' }, 'Steuerung: Kreisel': { steuerung: 'kreisel' },
  'Material: Kunststoff': { material: 'uhmw' }, 'Material: Stahl': { material: 'stahl' }, 'Material: Titan': { material: 'titan' },
  'Front: keine': { front: 'keine' }, 'Front: Kufen': { front: 'kufen' }, 'Front: Gabel': { front: 'gabel' },
  'Aufrichter: keiner': { aufrichter: 'keine' }, 'Aufrichter: Pneumatik III': { aufrichter: 'pneumatik' }, 'Aufrichter: Katapult IV': { aufrichter: 'katapult' },
  'Räder offen': { radschutz: 'keine' }, 'Räder: Vollverkleidung': { radschutz: 'voll' },
  'Magnete I': { magnet: 'magnet1' }, 'Magnete II': { magnet: 'magnet2' },
  'Rammbügel': { extras: ['buegel'] },
  'Panzer: alles 0': { panzer: { front: 0, links: 0, rechts: 0, deckel: 0 } }, 'Panzer: alles 3': { panzer: { front: 3, links: 3, rechts: 3, deckel: 3, heck: 3 } },
  'Waffe: Spinner I': { waffe: 'vspinner1' }, 'Waffe: Spinner III': { waffe: 'vspinner3' }, 'Waffe: Horizontalspinner II': { waffe: 'hspinner2' },
};
const GEGNER = { Spinner: BASIS, Flipper: mit({ waffe: 'flipper2' }), Axt: mit({ waffe: 'hammer2' }) };

// Ein Kampf ohne Anzeige; gibt Sieg (1/0,5/0) und Unterschied der Unversehrtheit aus Sicht von A zurück
export function testKampf(app, kA, kB, seed, maxSek = 90, pilot = 4) {
  const ar = app.arena;
  ar.neueWelt();
  const a = new Bot(ar, generiereBot(kA, { name: 'A' }), app.kat, { x: 0, z: 1.05, yaw: 0 }, 'spieler');
  const b = new Bot(ar, generiereBot(kB, { name: 'B' }), app.kat, { x: 0, z: -1.05, yaw: Math.PI }, 'gegner');
  Object.assign(ar, { spieler: a, gegner: b, bots: [a, b], zeit: 0, akku: 0, countdown: 0, laeuft: true, pause: false, zeitlupe: 0, stopp: 0, finisher: null, ausstehend: null });
  ar.pilot = new Pilot(pilot, b, a, ar, seed);
  const pa = new Pilot(pilot, a, b, ar, seed * 31 + 7);
  a.immobil = b.immobil = 0;
  for (const l of ar.labels || []) l.el.remove();
  ar.labels = [];
  let ende = null;
  const alt = { beenden: ar.beenden, steuerung: ar.spielerSteuerung, meldung: ar.meldung };
  ar.beenden = (e) => { ende = e; ar.laeuft = false; };
  ar.spielerSteuerung = (d, dt) => pa.update(dt || 1 / 60);
  ar.meldung = () => {};
  try {
    for (let n = 0; ar.laeuft && ar.zeit < maxSek && n < maxSek * 60 + 10; n++) ar.simuliere(1 / 60);
  } finally {
    ar.laeuft = false;
    Object.assign(ar, { beenden: alt.beenden, spielerSteuerung: alt.steuerung, meldung: alt.meldung });
    delete ar.beenden; delete ar.spielerSteuerung; delete ar.meldung; // zurück auf die Methoden der Klasse
  }
  const ia = a.integritaet(), ib = b.integritaet();
  const sieg = ende?.sieger ? (ende.sieger === a ? 1 : 0) : (Math.abs(ia - ib) < 0.02 ? 0.5 : ia > ib ? 1 : 0);
  a.entfernen(); b.entfernen();
  return { sieg, diff: ia - ib };
}

// Ganze Messreihe: runden × Varianten × 3 Gegner × 2 Seiten. fortschritt(i, n) wird laufend aufgerufen; abbruch() beendet vorzeitig.
export async function messe(app, { runden = 2, fortschritt = () => {}, abbruch = () => false } = {}) {
  const jobs = [];
  for (let r = 1; r <= runden; r++) for (const [name, v] of Object.entries(VARIANTEN)) for (const [gn, g] of Object.entries(GEGNER)) for (const seite of [0, 1]) jobs.push({ name, v: mit(v), g, seite, seed: r * 100 + (seite ? 17 : 3) + gn.length });
  const erg = {};
  const speichern = app.speichern, tonAus = ton.aus;
  app.speichern = () => {};
  ton.aus = true; // sonst plant jeder Treffer Klänge ein
  try {
    for (let i = 0; i < jobs.length && !abbruch(); i++) {
      const j = jobs[i];
      const r = j.seite ? testKampf(app, j.g, j.v, j.seed) : testKampf(app, j.v, j.g, j.seed);
      const e = (erg[j.name] ||= { n: 0, sieg: 0, diff: 0 });
      e.n++; e.sieg += j.seite ? 1 - r.sieg : r.sieg; e.diff += j.seite ? -r.diff : r.diff;
      if (i % 2 === 0) { fortschritt(i + 1, jobs.length, erg); await new Promise((ok) => { const ch = new MessageChannel(); ch.port1.onmessage = ok; ch.port2.postMessage(0); }); }
    }
  } finally { app.speichern = speichern; ton.aus = tonAus; }
  return Object.entries(erg).map(([name, e]) => ({ name, n: e.n, sieg: e.sieg / e.n, diff: e.diff / e.n }));
}
