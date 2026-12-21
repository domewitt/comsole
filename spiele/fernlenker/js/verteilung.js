// Was aus der Kiste kommt. Reine Rechnung ohne three.js, damit sie sich außerhalb des Spiels prüfen lässt.
// Die Kiste schaut in vier Schritten auf die Lage und lost erst danach, mit passenden Gewichten:
//   1. Rückstand auf den Ersten in Sekunden (nicht der Platz)
//   2. Lage drumherum: jemand in Reichweite vor einem, jemand dicht dahinter, oder ganz allein
//   3. Rennphase: Start ohne Geschosse, letzte Runde hinten mutiger und vorne mehr Schutz
//   4. Fairness: nichts dreimal hintereinander, Pechbonus, höchstens ein Spitzenjäger, Pause nach einer Schockwelle

// Die acht Wirkungen und der Zimmer-Clou, in dieser Reihenfolge stehen auch die Zahlen unten
export const WIRKUNGEN = ['falle', 'lenk', 'abpraller', 'schub', 'schild', 'schock', 'spitze', 'seil', 'clou'];

export const REGEL = {
  mitte: 3, hinten: 6,          // ab so vielen Sekunden Rückstand gilt man als Mitte und als hinten
  vorne: 0.8,                   // bis dahin gilt man als vorne, auch als Zweiter
  ziel: 2.5, druck: 1.5,        // jemand vor einem / hinter einem, in Sekunden
  startRuhe: 8,                 // so lange gibt es nach dem Start keine Geschosse
  schockPause: 12,              // nach einer Schockwelle gibt es so lange keine zweite
  pechZeit: 20, pechTreffer: 2, // Pechbonus: so viele Treffer in so vielen Sekunden
};

// Anteile in Prozent je Stelle im Feld und Lage. frei: niemand in der Nähe, ziel: jemand vor einem, druck: jemand dahinter.
//             Falle Lenk Abpr Schub Schild Schock Spitze Seil Clou
const TOPF = [
  { frei:  [14, 4, 8, 14, 40, 2, 0, 0, 18], // vorne
    ziel:  [12, 14, 18, 14, 26, 4, 0, 4, 8],
    druck: [32, 4, 10, 8, 38, 4, 0, 0, 4] },
  { frei:  [6, 8, 8, 44, 14, 4, 0, 10, 6],  // Mitte
    ziel:  [8, 30, 22, 12, 8, 10, 0, 4, 6],
    druck: [24, 6, 8, 22, 28, 3, 0, 5, 4] },
  { frei:  [2, 18, 8, 30, 4, 8, 12, 14, 4], // hinten
    ziel:  [2, 26, 13, 22, 4, 11, 11, 7, 4],
    druck: [11, 14, 6, 27, 14, 6, 10, 9, 3] },
];
const FINALE = [0, 14, 4, 30, 2, 6, 22, 18, 4]; // letzte Runde, weit hinten

const klemme = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const misch = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

// Abstand in Sekunden: Weg durch Tempo des Hinteren. Steht jemand fast, rechnet das mit einem Mindesttempo weiter
export const sekunden = (weg, tempo) => weg / Math.max(13, tempo || 0);

// Die Lage eines Autos im Feld. autos: [{ id, s, fertig, tempoMittel }], s zählt über alle Runden, L: Länge der Strecke.
// rueckstand: Sekunden auf den Ersten · vorn/hinten: Sekunden zum nächsten Auto auf der Strecke (auch Überrundete), sonst Infinity
export function lageVon(auto, autos, L) {
  let erster = auto.s, vorn = Infinity, hinten = Infinity, vorAuto = null, hinterAuto = null, andere = 0;
  for (const a of autos) {
    if (a === auto || a.id === auto.id || a.fertig) continue;
    andere++;
    erster = Math.max(erster, a.s);
    const d = (((a.s - auto.s) % L) + L) % L; // Weg nach vorne bis zu ihm, immer einmal rundherum gemessen
    const v = sekunden(d, auto.tempoMittel), h = sekunden(L - d, a.tempoMittel);
    if (d <= L / 2) { if (v < vorn) { vorn = v; vorAuto = a; } } else if (h < hinten) { hinten = h; hinterAuto = a; }
  }
  return { rueckstand: sekunden(erster - auto.s, auto.tempoMittel), vorn, hinten, vorAuto, hinterAuto, andere };
}

// Gewichte aller Wirkungen für eine Lage. Felder von lage (alles außer rueckstand darf fehlen):
//   rueckstand, vorn, hinten: Sekunden (siehe lageVon) · andere: wie viele Gegner noch fahren
//   zeit: Sekunden seit dem Start · letzteRunde · treffer: Treffer in den letzten 20 s
//   zuletzt: [vorletzte, letzte] Wirkung aus der Kiste · jaeger: ein Spitzenjäger ist schon vergeben oder unterwegs
//   seitSchock: Sekunden seit der letzten Schockwelle · clouFliegt: der Clou des Zimmers ist ein Geschoss
//   hilfe: Aufholhilfe, 0 = aus, 1 = normal, 1.5 = stark
export function gewichte(lage) {
  const { rueckstand = 0, vorn = Infinity, hinten = Infinity, andere = 1, zeit = 99, letzteRunde = false, treffer = 0,
    zuletzt = [], jaeger = false, seitSchock = Infinity, clouFliegt = false, hilfe = 1 } = lage;
  const R = REGEL;
  // 1. Stelle im Feld: 0 vorne, 1 Mitte, 2 hinten
  let stelle = rueckstand <= R.vorne ? 0 : rueckstand < R.mitte ? (rueckstand - R.vorne) / (R.mitte - R.vorne) : 1 + klemme((rueckstand - R.mitte) / (R.hinten - R.mitte));
  if (!andere) stelle = 1;
  stelle = klemme(1 + (stelle - 1) * hilfe, 0, 2);
  const pech = treffer >= R.pechTreffer;
  if (pech) stelle = Math.min(2, stelle + 0.35);
  // 2. Lage drumherum, an den Grenzen weich
  const z = klemme((R.ziel - vorn) / 0.6), d = klemme((R.druck - hinten) / 0.4);
  const topf = (t) => t.frei.map((f, k) => f * (1 - z) * (1 - d) + t.ziel[k] * z * (1 - d) + t.druck[k] * d * (1 - z) + ((t.ziel[k] + t.druck[k]) / 2) * z * d);
  const unten = Math.min(1, Math.floor(stelle));
  let g = misch(topf(TOPF[unten]), topf(TOPF[unten + 1]), stelle - unten);
  // 3. Rennphase
  if (letzteRunde) {
    g = misch(g, FINALE, klemme((rueckstand - 4) / 5) * klemme(hilfe));
    if (stelle < 1) g[4] *= 1 + 0.6 * (1 - stelle); // der Führende bekommt öfter einen Schild
  }
  const w = Object.fromEntries(WIRKUNGEN.map((n, k) => [n, g[k]]));
  if (zeit < R.startRuhe) { w.lenk = w.abpraller = w.spitze = 0; if (clouFliegt) w.clou = 0; }
  // 4. Fair bleiben
  if (!andere) { w.lenk = w.abpraller = w.schock = w.spitze = w.seil = w.clou = 0; w.falle *= 0.3; } // allein auf der Bahn trifft nichts
  if (pech) w.schild *= 1.5;
  if (jaeger || rueckstand < R.mitte) w.spitze = 0;
  if (rueckstand <= 0) w.seil = 0; // vor dem Ersten ist niemand
  if (seitSchock < R.schockPause) w.schock = 0;
  if (zuletzt.length > 1 && zuletzt[zuletzt.length - 1] === zuletzt[zuletzt.length - 2]) w[zuletzt[zuletzt.length - 1]] = 0;
  return w;
}

// Losen. Gibt { wirkung, munition } zurück: Schub ist weit hinten dreifach, Abpraller selten ein Dreierpack
export function ziehe(lage, zufall = Math.random) {
  const w = gewichte(lage);
  let summe = 0; for (const n of WIRKUNGEN) summe += w[n];
  let r = zufall() * summe, wirkung = 'schub';
  for (const n of WIRKUNGEN) { r -= w[n]; if (r < 0) { wirkung = n; break; } }
  let munition = 1;
  if (wirkung === 'schub' && (lage.hilfe ?? 1) > 0 && lage.rueckstand >= (lage.letzteRunde ? 4 : REGEL.hinten)) munition = 3;
  if (wirkung === 'abpraller' && zufall() < 0.15) munition = 3;
  return { wirkung, munition };
}
