// Was sich falten lässt. Der ganze Baum steht hier und nur hier.
// Eine neue Faltung braucht eine Zeile in REZEPT, Maße in GESTALT und eine Form in figur.js.
export const TECHNIK = {
  halbieren: { name: 'Halbieren', text: 'Macht dich klein und schlank.' },
  frosch: { name: 'Frosch', text: 'Springt viel höher als du.' },
  flieger: { name: 'Flieger', text: 'Segelt weit. Falte ihn im Sprung.' },
  aufrollen: { name: 'Aufrollen', text: 'Macht dich rund.' },
  sicke: { name: 'Sicke', text: 'Macht Gefaltetes fest. Allein hält sie nicht an dir.' },
  himmel: { name: 'Himmel & Hölle', kurz: 'Himmel', text: 'Schnappt zu und hält fest.' },
  zieh: { name: 'Ziehharmonika', kurz: 'Harmonika', text: 'Gibt Gefaltetem Kraft. Allein hält sie nicht an dir.' },
  boot: { name: 'Boot', text: 'Schwimmt.' },
  umdrehen: { name: 'Umdrehen', text: 'Kehrt deine weiße Seite nach außen.' },
  verdrehen: { name: 'Verdrehen', text: 'Macht einen Drehflügel aus dir.' },
  schere: { name: 'Scherenschnitt', kurz: 'Schere', text: 'Macht aus einem Männchen fünf.' },
  zerreissen: { name: 'Zerreißen', text: 'Reiß ein Stück von dir ab, falte es und drück noch einmal, um es zu benutzen.' }
};
// Reihenfolge der Tasten. Zerreißen hat eine eigene
export const FOLGE = Object.keys(TECHNIK).filter(t => t !== 'zerreissen');
const REZEPT = {
  mensch: { halbieren: 'klein', frosch: 'frosch', flieger: 'flieger', aufrollen: 'reifen', himmel: 'himmel', boot: 'boot', umdrehen: 'weiss', verdrehen: 'propeller', schere: 'kette' },
  klein: { frosch: 'froschklein', flieger: 'pfeil', boot: 'bootklein' },
  frosch: { halbieren: 'froschklein', himmel: 'zungenfrosch', zieh: 'froschfeder' },
  flieger: { halbieren: 'pfeil', aufrollen: 'rakete', sicke: 'kranich', himmel: 'fracht' },
  pfeil: { zieh: 'querschlaeger' }, reifen: { sicke: 'zahnrad', zieh: 'aufziehreifen' }, boot: { halbieren: 'bootklein', zieh: 'motorboot', flieger: 'segelboot' },
  kranich: { halbieren: 'kranichklein' }
};
// Beschlossen, aber noch nicht gebaut: kein Quatsch, sondern ein Hinweis
const SPAETER = { rakete: ['himmel'], boot: ['aufrollen'] };
export const spaeter = (g, t) => !!SPAETER[g]?.includes(t);
// Der Schnipsel hat seinen eigenen Baum. Einen Frosch gibt es hier nicht
const S_REZEPT = {
  s_blatt: { sicke: 's_brett', halbieren: 's_keil', aufrollen: 's_rad', flieger: 's_flieger' },
  s_keil: { sicke: 's_winkel', flieger: 's_pfeil' }, s_rad: { sicke: 's_saeule' }, s_flieger: { halbieren: 's_pfeil' }, s_pfeil: { sicke: 's_nagel' }
};
export const S_FOLGE = ['halbieren', 'frosch', 'flieger', 'aufrollen', 'sicke'];
// b halbe Breite, h Höhe
export const GESTALT = {
  mensch: { name: 'Männchen', tut: 'Läuft und springt ein wenig.', b: .2, h: 1 }, klein: { name: 'Klein', tut: 'Passt unter niedrige Decken.', b: .1, h: .4 }, frosch: { name: 'Frosch', tut: 'Springt sehr hoch.', b: .34, h: .6 }, froschklein: { name: 'Kleiner Frosch', tut: 'Springt auch in engen Gängen.', b: .15, h: .3 },
  flieger: { name: 'Papierflieger', tut: 'Segelt über breite Lücken und sinkt dabei.', b: .4, h: .3 }, pfeil: { name: 'Pfeil', tut: 'Schießt geradeaus und bleibt in Wänden stecken.', b: .4, h: .16 }, reifen: { name: 'Reifen', tut: 'Rollt schneller, als der Boden wegbricht.', b: .38, h: .8 }, rakete: { name: 'Rakete', tut: 'Schießt senkrecht nach oben.', b: .2, h: .95 },
  kranich: { name: 'Kranich', tut: 'Fliegt und steigt aus eigener Kraft.', b: .36, h: .8 }, kranichklein: { name: 'Kleiner Kranich', tut: 'Fliegt auch, wo es eng ist.', b: .18, h: .36 }, quatsch: { name: 'Quatsch', b: .15, h: .35 },
  zahnrad: { name: 'Zahnrad', tut: 'Klettert gezahnte Wände hinauf und dreht blaue Räder mit.', b: .4, h: .84 }, himmel: { name: 'Himmel und Hölle', tut: 'Schnappt sich Kugeln und trägt sie. Entfalten lässt los.', b: .3, h: .55 }, zungenfrosch: { name: 'Zungenfrosch', tut: 'In der Luft springen: Die Zunge packt einen Ring oder holt eine Kugel.', b: .34, h: .6 }, froschfeder: { name: 'Frosch mit Feder', tut: 'Springt noch viel höher.', b: .34, h: .62 },
  querschlaeger: { name: 'Querschläger', tut: 'Schießt schräg hoch, prallt dreimal ab und bleibt dann stecken.', b: .3, h: .3 }, fracht: { name: 'Frachtflieger', tut: 'Schnappt im Flug eine Kugel. Springen lässt sie fallen.', b: .4, h: .4 }, aufziehreifen: { name: 'Aufziehreifen', tut: 'Springen löst die Feder: Er schießt einmal davon.', b: .38, h: .8 },
  boot: { name: 'Boot', tut: 'Schwimmt, paddelt aber nur langsam.', b: .42, h: .5 }, bootklein: { name: 'Kleines Boot', tut: 'Schwimmt durch enge Stellen.', b: .2, h: .25 }, motorboot: { name: 'Motorboot', tut: 'Fährt auch gegen Wind und Strömung.', b: .46, h: .5 }, segelboot: { name: 'Segelboot', tut: 'Saust mit dem Wind und kreuzt langsam dagegen an.', b: .42, h: 1 },
  weiss: { name: 'Weiße Seite', tut: 'Weiße Stege tragen dich, rote lassen dich durch.', b: .2, h: 1 }, propeller: { name: 'Drehflügel', tut: 'Sinkt langsam und senkrecht. Aufwind trägt ihn hoch.', b: .22, h: .8 }, kette: { name: 'Papierkette', tut: 'Fünf Männchen drücken fünf Platten auf einmal.', b: 1.8, h: 1 },
  s_blatt: { name: 'Schnipsel', b: .2, h: .3 }, s_brett: { name: 'Brett', tut: 'Liegt über Lücken und trägt.', b: 1.7, h: .1 }, s_keil: { name: 'Keil', tut: 'Klemmt fest, was sich bewegt.', b: .3, h: .5 }, s_winkel: { name: 'Winkel', tut: 'Lenkt rollende Kugeln nach oben.', b: .35, h: .7 }, s_rad: { name: 'Rad', tut: 'Kommt unter schwere Blöcke, dann rollen sie.', b: .28, h: .56 }, s_saeule: { name: 'Säule', tut: 'Trägt auch sehr Schweres.', b: .2, h: 2.1 },
  s_flieger: { name: 'Kleiner Flieger', tut: 'Segelt davon. Halbiert wird er ein Pfeil.', b: .25, h: .2 }, s_pfeil: { name: 'Kleiner Pfeil', tut: 'Fliegt durch Gitter und trifft Ziele.', b: .3, h: .12 }, s_nagel: { name: 'Nagel', tut: 'Hält Bewegliches fest und trägt dich.', b: .3, h: .12 }, s_quatsch: { name: 'Quatsch', b: .12, h: .3 }
};
export const ENTDECKBAR = Object.keys(GESTALT).filter(g => g !== 'mensch' && g !== 'quatsch' && !g.startsWith('s_'));
export const S_ENTDECKBAR = Object.keys(GESTALT).filter(g => g.startsWith('s_') && !/blatt|quatsch/.test(g));
// Geht es von hier aus mit den gelernten Techniken noch weiter? Liefert die möglichen Gestalten
export const weiter = (g, gelernt) => Object.entries(REZEPT[g] || {}).filter(([t]) => gelernt.includes(t)).map(([, z]) => z);
// Woraus eine Gestalt entsteht: [Vorstufe, Technik]
export const herkunft = g => { const l = Object.entries({ ...REZEPT, ...S_REZEPT }).flatMap(([v, r]) => Object.entries(r).filter(([, z]) => z === g).map(([t]) => [v, t])); return l.find(([v]) => v !== 'klein' && v !== 's_keil' || g === 's_winkel') || l[0]; };
// Kette von Techniken ergibt eine Gestalt, oder Quatsch
export function gestalt(kette) { let g = 'mensch'; for (const t of kette) { g = REZEPT[g]?.[t]; if (!g) return 'quatsch'; } return g; }
export function s_gestalt(kette) { let g = 's_blatt'; for (const t of kette) { g = S_REZEPT[g]?.[t]; if (!g) return 's_quatsch'; } return g; }
