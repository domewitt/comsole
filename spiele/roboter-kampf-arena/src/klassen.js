// Turnierklassen: Im Turnier ist der Bau frei – jede Waffe, jede Stufe, jedes Modul, ohne Forschung. Begrenzt wird nur
// die Energie: 100, 150, 200, 250, 300 oder offen ohne Grenze. Die Computer-Gegner einer Klasse kommen aus dem
// Leiterbereich, dessen Energie-Budget (30 + 5 × Stufe) genau bis zur Grenze reicht.
// preis: was der Turniersieg dauerhaft freischaltet (src/turnierPreise.js)
import { SLOTS, energieKosten } from './module.js';
import { panzerEnergie } from './zonen.js';

export const KLASSEN = [
  { name: 'Klasse 100', kurz: '100', energie: 100, von: 8, bis: 14, preis: 'verlauf', info: 'Wenig Energie: jede Entscheidung zählt' },
  { name: 'Klasse 150', kurz: '150', energie: 150, von: 16, bis: 24, preis: 'cfk', info: 'Genug für eine starke Waffe – oder Panzer' },
  { name: 'Klasse 200', kurz: '200', energie: 200, von: 26, bis: 34, preis: 'chrom', info: 'Waffe, Antrieb und Panzer gehen zusammen' },
  { name: 'Klasse 250', kurz: '250', energie: 250, von: 36, bis: 44, preis: 'heckwaffe', info: 'Schwere Waffen der vierten und fünften Stufe' },
  { name: 'Klasse 300', kurz: '300', energie: 300, von: 46, bis: 54, preis: 'leucht', info: 'Fast alles auf einmal – kaum noch Kompromisse' },
  { name: 'Offene Klasse', kurz: '∞', energie: Infinity, von: 56, bis: 72, preis: 'gold', info: 'Keine Grenze. Das Härteste, was die Werkstätten hergeben' },
];

export const klasseEnergieText = (k) => (k.energie === Infinity ? 'ohne Grenze' : `bis ${k.energie} Energie`);

// Abspecken auf eine Energiegrenze: reihum je Bereich eine Stufe herunter (Assistent, Heckwaffe, Fahrwerk, Panzer …),
// die Hauptwaffe erst spät – so bleibt der Charakter des Bots erhalten. Was danach übrig ist, geht zurück in die Panzerung.
export const KETTEN = {
  antrieb: { kraft4: 'kraft3', kraft3: 'kraft2', kraft2: 'kraft1', speed3: 'speed2', speed2: 'speed1', speed1: 'standard' },
  akku: { gross: 'mittel', mittel: 'klein' },
  steuerung: { renn: 'vektor', vektor: 'kreisel', kreisel: 'sport', sport: 'basis' },
  aufrichter: { katapult: 'pneumatik', pneumatik: 'doppel', doppel: 'hebel', hebel: 'keine' },
  radschutz: { voll: 'kasten', kasten: 'keine' },
  magnet: { magnet2: 'magnet1', magnet1: 'keine' },
  fahrwerk: { fw4: 'fw3', fw3: 'fw2', fw2: 'fw1', fw1: 'serie' },
  assistent: { as3: 'as2', as2: 'as1', as1: 'keine' },
  material: { titan: 'stahl', stahl: 'alu' },
  front: { gabel: 'keil' },
};
const FOLGE = ['assistent', 'heckwaffe', 'fahrwerk', 'magnet', 'panzer', 'steuerung', 'extras', 'panzer', 'radschutz', 'aufrichter', 'waffe', 'panzer', 'akku', 'antrieb', 'material', 'front'];
const waffeRunter = (slot, id) => {
  const o = SLOTS[slot].optionen[id];
  if (!o || o.typ === 'keine') return null;
  return o.stufe > 1 ? `${o.typ}${o.stufe - 1}` : slot === 'heckwaffe' ? 'keine' : null;
};

export function abspecken(konfig, grenze) {
  const k = JSON.parse(JSON.stringify(konfig));
  if (!(grenze < Infinity) || energieKosten(k) <= grenze) return k;
  const vorher = { ...k.panzer };
  for (let runde = 0; runde < 60 && energieKosten(k) > grenze; runde++) {
    let bewegt = false;
    for (const slot of FOLGE) {
      if (energieKosten(k) <= grenze) break;
      if (slot === 'panzer') {
        const z = Object.keys(k.panzer || {}).sort((a, b) => k.panzer[b] - k.panzer[a])[0];
        if (z && k.panzer[z] > 0) { k.panzer[z]--; bewegt = true; }
      } else if (slot === 'extras') {
        if (k.extras?.length) { k.extras.pop(); bewegt = true; }
      } else {
        const neu = slot === 'waffe' || slot === 'heckwaffe' ? waffeRunter(slot, k[slot]) : KETTEN[slot][k[slot]];
        if (neu) { k[slot] = neu; bewegt = true; }
      }
    }
    if (!bewegt) break;
  }
  // Übrige Energie: Panzerung dort zurückgeben, wo sie vorher saß – die dicksten Stellen zuerst
  const zonen = Object.keys(vorher).sort((a, b) => vorher[b] - vorher[a]);
  for (let voll = false; !voll;) {
    voll = true;
    for (const z of zonen) {
      if (k.panzer[z] < vorher[z] && energieKosten(k) + panzerEnergie(k.material) <= grenze) { k.panzer[z]++; voll = false; }
    }
  }
  return k;
}
