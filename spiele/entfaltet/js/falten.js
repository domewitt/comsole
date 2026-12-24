// Was sich falten lässt. Der ganze Baum steht hier und nur hier.
// Eine neue Faltung braucht eine Zeile in REZEPT, Maße in GESTALT und eine Form in figur.js.
export const TECHNIK = {
  halbieren: { name: 'Halbieren', text: 'Macht dich klein und schlank.' },
  frosch: { name: 'Frosch', text: 'Springt viel höher als du.' },
  flieger: { name: 'Flieger', text: 'Segelt weit. Falte ihn im Sprung.' },
  aufrollen: { name: 'Aufrollen', text: 'Macht dich rund.' },
  sicke: { name: 'Sicke', text: 'Macht Gefaltetes fest. Allein hält sie nicht an dir.' }
};
export const FOLGE = Object.keys(TECHNIK);
const REZEPT = {
  mensch: { halbieren: 'klein', frosch: 'frosch', flieger: 'flieger', aufrollen: 'reifen' },
  klein: { frosch: 'froschklein', flieger: 'pfeil' },
  frosch: { halbieren: 'froschklein' },
  flieger: { halbieren: 'pfeil', aufrollen: 'rakete', sicke: 'kranich' },
  kranich: { halbieren: 'kranichklein' }
};
// b halbe Breite, h Höhe
export const GESTALT = {
  mensch: { name: 'Männchen', b: .2, h: 1 }, klein: { name: 'Klein', b: .1, h: .4 }, frosch: { name: 'Frosch', b: .34, h: .6 }, froschklein: { name: 'Kleiner Frosch', b: .15, h: .3 },
  flieger: { name: 'Papierflieger', b: .4, h: .3 }, pfeil: { name: 'Pfeil', b: .4, h: .16 }, reifen: { name: 'Reifen', b: .38, h: .8 }, rakete: { name: 'Rakete', b: .2, h: .95 },
  kranich: { name: 'Kranich', b: .36, h: .8 }, kranichklein: { name: 'Kleiner Kranich', b: .18, h: .36 }, quatsch: { name: 'Quatsch', b: .15, h: .35 }
};
export const ENTDECKBAR = Object.keys(GESTALT).filter(g => g !== 'mensch' && g !== 'quatsch');
// Geht es von hier aus mit den gelernten Techniken noch weiter? Liefert die möglichen Gestalten
export const weiter = (g, gelernt) => Object.entries(REZEPT[g] || {}).filter(([t]) => gelernt.includes(t)).map(([, z]) => z);
// Kette von Techniken ergibt eine Gestalt, oder Quatsch
export function gestalt(kette) { let g = 'mensch'; for (const t of kette) { g = REZEPT[g]?.[t]; if (!g) return 'quatsch'; } return g; }
