// Turnierpreise: Wer das Turnier einer Klasse gewinnt (goldener Schweißhelm, spiel.helme[klasse]), schaltet dauerhaft etwas
// frei, das es nirgends sonst gibt – nicht in der Forschung, nicht im freien Turnierbau. Welche Klasse was vergibt, steht in
// src/klassen.js (Feld „preis“). Im Entwicklermodus ist alles frei.
//   verlauf   – Farbverläufe für jede Farbe (Lack, Akzent, Bauteile, Deko)
//   cfk       – Oberfläche Kohlefaser
//   chrom     – Oberfläche Spiegelchrom (ohne Goldtöne, siehe verlauf.js)
//   heckwaffe – zweiter Waffenslot hinten
//   leucht    – Oberfläche Leuchtlack: die Farbe leuchtet selbst
//   gold      – Oberfläche Echtgold, nur für den Sieg in der offenen Klasse
import { KLASSEN } from './klassen.js';
import { dev } from './forschung.js';

export const PREISE = {
  verlauf: { name: 'Farbverläufe', kurz: 'Verläufe', info: 'Jede Farbe auch als Verlauf', muster: '#e63946>#3a86ff>x' },
  cfk: { name: 'CFK', kurz: 'CFK', info: 'Kohlefaser als Oberfläche für jede Farbe', muster: '#3a3d42~cfk' },
  chrom: { name: 'Chrom', kurz: 'Chrom', info: 'Spiegelchrom als Oberfläche für jede Farbe', muster: '#d5d9de~chrom' },
  heckwaffe: { name: 'Heckwaffe', kurz: 'Heckwaffe', info: 'Ein zweiter Waffenslot hinten', symbol: 'heckwaffe' },
  leucht: { name: 'Leuchtlack', kurz: 'Leucht', info: 'Leuchtende Farbe als Oberfläche', muster: '#39ff14~leucht' },
  gold: { name: 'Gold', kurz: 'Gold', info: 'Echtgold als Oberfläche', muster: '#d4a537~gold' },
};

// Klasse, deren Turniersieg den Preis vergibt (-1: keine)
export const preisKlasse = (id) => KLASSEN.findIndex((k) => k.preis === id);
// Preis einer Klasse: { id, name, … } oder null
export const preisDerKlasse = (klasse) => {
  const id = KLASSEN[klasse]?.preis;
  return PREISE[id] ? { id, ...PREISE[id] } : null;
};
export const preisGewonnen = (spiel, id) => { const k = preisKlasse(id); return k >= 0 && !!spiel?.helme?.[k]; };
export const preisFrei = (spiel, id) => dev.an || preisGewonnen(spiel, id);
// Oberflächen für die Farbwahl (designTeile.js: farbWahl/farbKnopf, Option „oberflaeche“)
export const oberflaechenFrei = (spiel) => ({ cfk: preisFrei(spiel, 'cfk'), chrom: preisFrei(spiel, 'chrom'), leucht: preisFrei(spiel, 'leucht'), gold: preisFrei(spiel, 'gold') });
