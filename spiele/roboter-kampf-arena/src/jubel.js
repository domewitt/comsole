// Jubel nach dem normalen Finish – wie der Torjubel im Fußballspiel: Richtung + Knopf startet eine fertige Choreografie.
// Es gibt genau einen Jubel pro Sieg; ist er vorbei, endet die Szene. Der Sieger wird dafür kinematisch geführt (wie im
// Kino-Finish): Jede Choreo ist eine Funktion der Zeit, die Lage und Höhe des Bots liefert – mit Ausholen, Flug, Zeitlupe
// am Höhepunkt und federnder Landung.
//
//            △ / Q (Sprünge)        □ / E (Posen)               ○ / R (Waffe)
//   ↑        Doppelsalto             Männchen-Runde              zweite Spielart der Waffe
//   ↓        Komet (Einschlag)       Theaterverbeugung           zweite Spielart der Waffe
//   ← / →    Radschlag-Serie         Donut-Stopp                 Waffen-Jubel zur Seite
//   ohne     Thron (auf den Gegner)  Breakdance auf dem Rücken   Waffen-Jubel
// Der Waffen-Jubel hängt an der Hauptwaffe: Spinner kippen im Kreisel, die Säge zieht Funkenbögen, der Flipper wirft
// sich selbst in den Salto, Crusher und Hammer klappern, ein Bot ohne Waffe scharrt wie ein Stier.
import * as THREE from 'three';
import { KNOPF } from './gamepad.js';
import { ton } from './sound.js';

const V = THREE.Vector3, Q = THREE.Quaternion;
const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
const TAU = Math.PI * 2;

export const JUBEL_KNOEPFE = { spring: KNOPF.dreieck, pose: KNOPF.quadrat, waffe: KNOPF.kreis };
export const JUBEL_TASTEN = { spring: 'q', pose: 'e', waffe: 'r' };

// ---------- Kurven ----------
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const glatt = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const sanft = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; }; // kubisch ein und aus
const ab = (t, a, b) => clamp01((t - a) / (b - a)); // Abschnitt [a, b] der Zeit als 0..1
// Gedämpftes Nachfedern nach einer Landung: startet eingefedert (-1) und schwingt aus
const feder = (t, f = 9, d = 7) => (t <= 0 ? 0 : -Math.exp(-d * t) * Math.cos(f * t));
// Hochkippen mit leichtem Überschwingen
const schwung = (x) => (x <= 0 ? 0 : 1 - Math.exp(-7 * clamp01(x)) * Math.cos(8 * clamp01(x)));
// Wurfparabel: Höhe h über die Flugzeit 0..1
const bogen = (x, h) => (x <= 0 || x >= 1 ? 0 : 4 * h * x * (1 - x));
const dreh = (achse, w) => new Q().setFromAxisAngle(achse, w);
const raus = (x) => 1 - (1 - clamp01(x)) ** 3; // schnell los, weich ankommen

// Drehung q um den Punkt drehpunkt (im Bot, relativ zur Mitte), dazu Versatz – beides im Gierrahmen des Bots
function lage(q = new Q(), drehpunkt = null, versatz = new V()) {
  const p = drehpunkt ? drehpunkt.clone().sub(drehpunkt.clone().applyQuaternion(q)) : new V();
  return { q, off: p.add(versatz) };
}

// ---------- Choreografien ----------
// pose(t, m, s, k): m = Maße (l, b: halbe Länge/Breite in m, u: Mitte über dem Boden, h: Höhe), s = Seite (-1 links, 1 rechts),
// k = Lage der Welt (zurKamera: Gierwinkel zur Kamera, gegner: Weg zum Gegner im Rahmen der Ruhelage, platz: Raum nach vorn,
// seitPlatz: Raum zur Seite s). Rückgabe { q, off, gier, weg }: gier dreht um die Hochachse, weg verschiebt im Rahmen der Ruhelage.
// takte: Zeitpunkte für Staub, Funken, Publikum. lupe: [von, bis, Faktor] – die ganze Welt läuft dort in Zeitlupe.
const CHOREOS = {
  doppelsalto: {
    name: 'Doppelsalto', dauer: 3.3, lupe: [[1.15, 1.75, 0.3]],
    pose(t, m, s, k) {
      // Zurücksetzen, Anlauf, Absprung – zwei Saltos rückwärts, oben hängt er in Zeitlupe, dann die Landung
      const zurueck = sanft(ab(t, 0, 0.45)) * 0.18 * (1 - raus(ab(t, 0.45, 0.95)));
      const anlauf = raus(ab(t, 0.45, 0.95)) * Math.min(0.35, k.platz);
      const flug = ab(t, 0.95, 2.35);
      const dip = Math.sin(Math.PI * ab(t, 0.8, 0.98)) * 0.18; // Nase taucht vor dem Absprung ein
      const w = 2 * TAU * sanft(flug) - dip + (t > 2.35 ? feder(t - 2.35, 11, 6) * -0.14 : 0);
      const h = bogen(flug, 0.62) + feder(t - 2.35) * 0.03;
      return { ...lage(dreh(X, w), null, new V(0, h, 0)), weg: new V(0, 0, zurueck - anlauf) };
    },
    takte: [[0.95, 'absprung'], [1.3, 'ohh'], [2.35, 'grosslandung']],
  },
  komet: {
    name: 'Komet', dauer: 3.2, lupe: [[1.05, 1.45, 0.35]],
    pose(t, m, s) {
      // Kerzengerade hoch und dabei immer schneller drehen, oben kippen, mit der Nase voran einschlagen und zurückprallen
      const steig = raus(ab(t, 0.3, 1.25));
      const sturz = ab(t, 1.45, 1.68) ** 2;
      const h = 0.6 * steig * (1 - sturz) + (t > 1.68 ? bogen(ab(t, 1.68, 2.15), 0.14) + feder(t - 2.15) * 0.025 : 0);
      const gier = s * 3 * TAU * (ab(t, 0.3, 1.45) ** 1.6);
      const kipp = -0.9 * glatt(ab(t, 1.15, 1.5)) * (1 - glatt(ab(t, 1.68, 2.1)));
      return { ...lage(dreh(X, kipp), null, new V(0, h - Math.sin(Math.PI * ab(t, 0, 0.3)) * 0.015, 0)), gier };
    },
    takte: [[0.3, 'absprung'], [1.05, 'ohh'], [1.68, 'einschlag'], [2.15, 'landung']],
  },
  radschlag: {
    name: 'Radschlag-Serie', dauer: 2.9,
    pose(t, m, s, k) {
      // Drei Radschläge zur Seite, jeder ein Stück weiter
      const n = k.seitPlatz > 0.75 ? 3 : 2, schritt = Math.min(0.3, k.seitPlatz / n);
      let w = 0, quer = 0, h = 0, land = 0;
      for (let i = 0; i < n; i++) {
        const x = ab(t, 0.25 + i * 0.7, 0.25 + i * 0.7 + 0.6);
        w += TAU * sanft(x);
        quer += schritt * sanft(x);
        h += bogen(x, 0.1 + m.b * 0.6);
        if (x >= 1) land = feder(t - (0.85 + i * 0.7), 13, 9) * 0.018;
      }
      return { ...lage(dreh(Z, -s * w), null, new V(0, h + land, 0)), weg: new V(s * quer, 0, 0) };
    },
    takte: [[0.85, 'landung'], [1.55, 'landung'], [2.25, 'grosslandung']],
  },
  thron: {
    name: 'Thron', dauer: 3.8,
    pose(t, m, s, k) {
      // Zum Besiegten drehen, mit einem Satz auf ihn drauf, oben Räder durchdrehen und nicken – und wieder runter
      const G = k.gegner;
      if (!G) return CHOREOS.dreisprung.pose(Math.min(t, 2.2), m, s);
      const gier = G.gier * sanft(ab(t, 0, 0.45));
      const hin = sanft(ab(t, 0.5, 1.15)), weg = sanft(ab(t, 2.85, 3.45));
      const lauf = hin * (1 - weg);
      const oben = G.hoehe * (glatt(ab(t, 0.6, 1.12)) * (1 - glatt(ab(t, 2.9, 3.42))));
      const h = oben + bogen(ab(t, 0.5, 1.15), 0.18 + G.weit * 0.18) + bogen(ab(t, 2.85, 3.45), 0.14 + G.weit * 0.16) + (t > 3.45 ? feder(t - 3.45) * 0.02 : 0);
      const nick = t > 1.3 && t < 2.8 ? Math.sin((t - 1.3) * 11) * 0.1 * Math.sin(Math.PI * ab(t, 1.3, 2.8)) : 0;
      const sieg = t > 1.3 && t < 2.8 ? Math.sin(Math.PI * ab(t, 1.3, 2.8)) * 0.45 : 0; // reckt die Nase in die Höhe
      return { ...lage(dreh(X, sieg + nick), new V(0, -m.u, m.l), new V(0, h, 0)), gier, weg: G.weg.clone().multiplyScalar(lauf), funken: t > 1.3 && t < 2.8 ? 1 : 0 };
    },
    takte: [[0.5, 'absprung'], [1.15, 'thron'], [2.85, 'absprung'], [3.45, 'landung']],
  },
  maennchenlauf: {
    name: 'Männchen-Runde', dauer: 3.6,
    pose(t, m, s) {
      // Aufbäumen und auf den Hinterrädern einen Kreis drehen, dabei im Takt nicken
      const auf = t < 3.0 ? schwung(ab(t, 0, 0.45)) : 1 - glatt(ab(t, 3.0, 3.25));
      const nick = Math.sin(ab(t, 0.5, 3.0) * 6 * TAU) * 0.09 * Math.sin(Math.PI * ab(t, 0.5, 3.0));
      const gier = s * TAU * sanft(ab(t, 0.45, 3.0));
      const hinten = new V(0, 0, m.l + 0.12);
      return { ...lage(dreh(X, (1.0 + nick) * auf), new V(0, -m.u, m.l), new V(0, t > 3.25 ? feder(t - 3.25) * 0.02 : 0, 0)), gier, weg: hinten.clone().sub(hinten.clone().applyAxisAngle(Y, gier)) };
    },
    takte: [[0.3, 'kipp'], [3.25, 'grosslandung']],
  },
  theater: {
    name: 'Theaterverbeugung', dauer: 4,
    pose(t, m, s, k) {
      // Zur Kamera drehen, sich nach links, rechts und zur Mitte verbeugen – die letzte ganz tief
      const gier = k.zurKamera * sanft(ab(t, 0, 0.45)) - 0.55 * Math.sin(Math.PI * ab(t, 0.45, 1.3)) + 0.55 * Math.sin(Math.PI * ab(t, 1.3, 2.15));
      const neig = Math.max(0.3 * Math.sin(Math.PI * ab(t, 0.6, 1.2)), 0.3 * Math.sin(Math.PI * ab(t, 1.45, 2.05)), 0.62 * Math.sin(Math.PI * ab(t, 2.3, 3.6)));
      return { ...lage(dreh(X, -neig), new V(0, -m.u, -m.l), new V(0, t > 3.6 ? feder(t - 3.6, 10, 8) * 0.01 : 0, 0)), gier };
    },
    takte: [[2.9, 'applaus']],
  },
  donutstopp: {
    name: 'Donut-Stopp', dauer: 3.2,
    pose(t, m, s, k) {
      // Drei Donuts um die Nase, dann quer reinrutschen und genau zur Kamera stehen bleiben
      const gier = (s * 3 * TAU + k.zurKamera) * sanft(ab(t, 0.1, 2.5));
      const nase = new V(0, 0, -m.l * 0.9);
      const weg = nase.clone().sub(nase.clone().applyAxisAngle(Y, gier));
      const tempo = Math.sin(Math.PI * ab(t, 0.1, 2.5));
      const stopp = t > 2.5 ? feder(t - 2.5, 10, 6) * -0.1 : 0;
      return { ...lage(dreh(Z, s * 0.1 * tempo).multiply(dreh(X, stopp)), null, new V(0, 0.004 * tempo, 0)), gier, weg, rauch: tempo * 1.5 };
    },
    takte: [[2.5, 'bremse']],
  },
  breakdance: {
    name: 'Breakdance', dauer: 3.4,
    pose(t, m, s) {
      // Halber Salto auf den Rücken, auf dem Rücken kreiseln wie ein Breakdancer, mit einem Kick wieder auf die Räder
      const rauf = ab(t, 0.15, 0.65), runter = ab(t, 2.55, 3.05);
      const w = Math.PI * sanft(rauf) + Math.PI * sanft(runter);
      const rueckenH = Math.max(0, m.h - 2 * m.u); // Mitte auf dem Rücken liegt so viel höher/tiefer
      const liegt = sanft(rauf) * (1 - sanft(runter));
      const h = bogen(rauf, 0.22) + bogen(runter, 0.26) + rueckenH * liegt + (t > 3.05 ? feder(t - 3.05) * 0.02 : 0);
      const gier = s * 3.5 * TAU * sanft(ab(t, 0.6, 2.6));
      const eiern = Math.sin(t * 17) * 0.07 * Math.sin(Math.PI * ab(t, 0.7, 2.5));
      return { ...lage(dreh(X, w).multiply(dreh(Z, eiern)), null, new V(0, h, 0)), gier, funken: Math.sin(Math.PI * ab(t, 0.7, 2.5)) };
    },
    takte: [[0.65, 'landung'], [1.5, 'ohh'], [3.05, 'grosslandung']],
  },
  dreisprung: {
    name: 'Dreisprung', dauer: 2.2,
    pose(t, m, s) {
      const takt = [0, 0.55, 1.15, 1.9], hoehe = [0.1, 0.15, 0.22], wende = [0.5, -0.5, 1];
      let h = 0, gier = 0, land = 0;
      for (let i = 0; i < 3; i++) {
        const x = ab(t, takt[i] + 0.08, takt[i + 1] - 0.02);
        h += bogen(x, hoehe[i]);
        gier += s * Math.PI * wende[i] * sanft(x);
        if (t > takt[i + 1] - 0.02) land = feder(t - takt[i + 1] + 0.02, 14, 10) * 0.015;
      }
      return { ...lage(new Q(), null, new V(0, h + land, 0)), gier };
    },
    takte: [[0.63, 'hopp'], [1.23, 'hopp'], [1.88, 'landung']],
  },
};

// ---------- Waffen-Jubel ----------
// Je Waffe zwei Spielarten: a (ohne Richtung oder zur Seite) und b (hoch oder runter).
// Zusätzlich zu pose(): arm (Gelenkwaffe auslösen), vorn (Funken an der Waffe, 0..1), rund (Funken rundum)
// arme: true – der Bot wird weich geführt, damit sich die Gelenkwaffe bewegen darf
const puls = (t, zeiten, lang = 0.22) => zeiten.some((z) => t >= z && t < z + lang);
const WAFFEN = {
  vspinner: {
    a: { name: 'Kreiselkippe', dauer: 3.1, lupe: [[1.0, 1.5, 0.4]],
      pose(t, m, s) {
        // Rotor hochjagen (die Nase hebt sich vom Drehmoment), dann kippt der Kreisel den Bot auf eine Seite und lässt ihn eiern
        const rev = glatt(ab(t, 0, 0.6));
        const kipp = t < 2.4 ? schwung(ab(t, 0.6, 1.05)) : 1 - glatt(ab(t, 2.4, 2.7));
        const eiern = Math.sin((t - 0.6) * 9) * 0.12 * kipp;
        const q = dreh(Z, -s * (0.85 + eiern) * kipp).multiply(dreh(X, 0.08 * rev * (1 - kipp)));
        const land = t > 2.7 ? feder(t - 2.7) * 0.02 : 0;
        return { ...lage(q, new V(s * m.b, -m.u, 0), new V(0, land, 0)), gier: s * Math.PI / 2 * sanft(ab(t, 0.8, 2.4)), vorn: rev };
      },
      takte: [[0.7, 'kipp'], [1.0, 'ohh'], [2.7, 'grosslandung']] },
    b: { name: 'Gyro-Sprung', dauer: 2.5,
      pose(t, m, s) {
        const rev = glatt(ab(t, 0, 0.5));
        let h = 0, quer = 0, roll = 0;
        for (const [a, b] of [[0.5, 1.2], [1.3, 2.0]]) { const x = ab(t, a, b); h += bogen(x, 0.16); quer += sanft(x) * 0.16; roll += Math.sin(Math.PI * x) * 0.35; }
        return { ...lage(dreh(Z, -s * roll), null, new V(0, h + (t > 2.0 ? feder(t - 2.0) * 0.02 : 0), 0)), weg: new V(s * quer, 0, 0), vorn: rev };
      },
      takte: [[0.5, 'absprung'], [1.2, 'hopp'], [2.0, 'landung']] },
  },
  hspinner: {
    a: { name: 'Kreisel', dauer: 3,
      pose(t, m, s) {
        // Der ganze Bot dreht gegen den Rotor, die Klinge sprüht rundum Funken
        const k = sanft(ab(t, 0.2, 2.8));
        return { ...lage(new Q(), null, new V(0, 0.006 * Math.sin(Math.PI * k) * Math.sin(t * 40), 0)), gier: -s * 2 * TAU * k, rund: Math.sin(Math.PI * ab(t, 0.1, 2.9)) };
      },
      takte: [] },
    b: { name: 'Funkenrad', dauer: 2.4,
      pose(t, m, s) {
        const x = ab(t, 0.4, 1.4);
        return { ...lage(new Q(), null, new V(0, bogen(x, 0.22) + feder(t - 1.4) * 0.022, 0)), gier: s * 1.5 * TAU * sanft(x), rund: ab(t, 0, 0.4) * (1 - ab(t, 1.6, 2.2)) };
      },
      takte: [[0.4, 'absprung'], [1.4, 'ring'], [1.5, 'applaus']] },
  },
  trommel: {
    a: { name: 'Trommelwirbel', dauer: 2.6,
      pose(t, m) {
        // Die Trommel reißt die Nase immer wieder hoch – fünf schnelle Nicker, jeder Aufschlag sprüht
        const x = ab(t, 0.2, 2.3);
        const w = Math.abs(Math.sin(x * 5 * Math.PI)) * 0.3 * (1 - x * 0.5);
        return { ...lage(dreh(X, w), new V(0, -m.u, m.l)), vorn: x > 0 && x < 1 ? 0.6 : 0 };
      },
      takte: [[0.6, 'tipp'], [1.02, 'tipp'], [1.44, 'tipp'], [1.86, 'tipp'], [2.3, 'landung']] },
    b: { name: 'Drehmoment-Männchen', dauer: 2.6,
      pose(t, m) {
        const auf = t < 1.9 ? schwung(ab(t, 0.3, 0.6)) : 1 - glatt(ab(t, 1.9, 2.1));
        return { ...lage(dreh(X, 1.1 * auf + Math.sin(t * 22) * 0.03 * auf), new V(0, -m.u, m.l), new V(0, t > 2.1 ? feder(t - 2.1) * 0.02 : 0, 0)), vorn: glatt(ab(t, 0, 0.3)) };
      },
      takte: [[2.1, 'landung']] },
  },
  saege: {
    a: { name: 'Funkenbogen', dauer: 3,
      pose(t, m, s) {
        // Nase runter, das Blatt schleift über den Boden – und der Bot zieht einen Bogen um sie
        const runter = sanft(ab(t, 0, 0.4)) * (1 - glatt(ab(t, 2.6, 2.9)));
        const gier = s * Math.PI * sanft(ab(t, 0.4, 2.6));
        const nase = new V(0, 0, -m.l);
        return { ...lage(dreh(X, -0.12 * runter), new V(0, -m.u, -m.l)), gier, weg: nase.clone().sub(nase.clone().applyAxisAngle(Y, gier)), vorn: runter * 1.6 };
      },
      takte: [] },
    b: { name: 'Funkenfontäne', dauer: 2.6, lupe: [[1.6, 2.0, 0.3]],
      pose(t, m) {
        const auf = schwung(ab(t, 0, 0.5)) * (1 - ab(t, 1.5, 1.62) ** 2);
        const land = t > 1.62 ? feder(t - 1.62, 12, 6) * 0.03 : 0;
        return { ...lage(dreh(X, 0.9 * auf + (t > 1.62 ? -0.08 * Math.exp(-4 * (t - 1.62)) : 0)), new V(0, -m.u, m.l), new V(0, land, 0)), vorn: t > 1.6 ? 2 * Math.exp(-2 * (t - 1.6)) : 0.3 };
      },
      takte: [[1.62, 'einschlag']] },
  },
  flipper: {
    a: { name: 'Selbstwurf', dauer: 2.3, arme: true, lupe: [[0.75, 1.1, 0.3]],
      pose(t, m) {
        // Der Flipper schlägt in den Boden und wirft den Bot über die Nase in den Vorwärtssalto
        const flug = ab(t, 0.45, 1.4);
        const h = bogen(flug, 0.6) + feder(t - 1.4) * 0.025;
        return { ...lage(dreh(X, -TAU * sanft(flug)), null, new V(0, h, 0)), arm: t < 0.4 };
      },
      takte: [[0.45, 'absprung'], [0.8, 'ohh'], [1.4, 'grosslandung']] },
    b: { name: 'Hochwurf', dauer: 2.4, arme: true, lupe: [[0.8, 1.2, 0.3]],
      pose(t, m, s) {
        const flug = ab(t, 0.45, 1.55);
        const h = bogen(flug, 0.75) + feder(t - 1.55) * 0.03;
        return { ...lage(dreh(X, 0.35 * Math.sin(Math.PI * flug)), null, new V(0, h, 0)), gier: s * Math.PI * sanft(flug), arm: t < 0.4 };
      },
      takte: [[0.45, 'absprung'], [0.85, 'ohh'], [1.55, 'grosslandung']] },
  },
  crusher: {
    a: { name: 'Zangenklatsch', dauer: 2.7, arme: true,
      pose(t, m) {
        const auf = sanft(ab(t, 0, 0.3)) * (1 - glatt(ab(t, 2.3, 2.55)));
        return { ...lage(dreh(X, 0.18 * auf), new V(0, -m.u, m.l)), arm: puls(t, [0.35, 1.05, 1.75], 0.35) };
      },
      takte: [[0.55, 'klack'], [1.25, 'klack'], [1.95, 'klack']] },
    b: { name: 'Beißer', dauer: 2.4, arme: true,
      pose(t, m) {
        const vor = Math.sin(Math.PI * ab(t, 0.2, 1.4)) * m.platz;
        return { ...lage(dreh(X, -0.06 * Math.sin(Math.PI * ab(t, 0.6, 1.0))), new V(0, -m.u, -m.l)), weg: new V(0, 0, -vor), arm: puls(t, [0.55], 0.5) };
      },
      takte: [[0.75, 'klack']] },
  },
  hammer: {
    a: { name: 'Hammertrommel', dauer: 2.8, arme: true,
      pose(t) {
        // Drei Schläge auf den Boden, bei jedem hüpft der Bot ein Stück
        let h = 0;
        for (const z of [0.55, 1.25, 1.95]) h += t > z ? Math.max(0, Math.sin((t - z) * 12)) * Math.exp(-6 * (t - z)) * 0.04 : 0;
        return { ...lage(new Q(), null, new V(0, h, 0)), arm: puls(t, [0.3, 1.0, 1.7]) };
      },
      takte: [[0.55, 'schlag'], [1.25, 'schlag'], [1.95, 'einschlag']] },
    b: { name: 'Großer Schlag', dauer: 2.6, arme: true, lupe: [[1.25, 1.5, 0.3]],
      pose(t, m) {
        const auf = t < 1.3 ? schwung(ab(t, 0, 0.6)) : 1 - ab(t, 1.3, 1.42) ** 2;
        return { ...lage(dreh(X, 0.75 * auf), new V(0, -m.u, m.l), new V(0, t > 1.42 ? feder(t - 1.42, 12, 6) * 0.03 : 0, 0)), arm: puls(t, [1.15], 0.3) };
      },
      takte: [[1.42, 'einschlag']] },
  },
  keine: {
    a: { name: 'Stier', dauer: 3.1,
      pose(t, m, s) {
        // Mit dem Heck scharren, losstürmen, hart bremsen (Nase taucht ein), zurücksetzen
        const scharr = Math.sin(ab(t, 0, 0.9) * 2 * TAU) * 0.22 * Math.sin(Math.PI * ab(t, 0, 0.9));
        const vor = raus(ab(t, 0.95, 1.45)) * (1 - sanft(ab(t, 2.0, 2.9))) * m.platz;
        const tauch = t > 1.45 && t < 2.0 ? feder(t - 1.45, 10, 6) * 0.12 : 0;
        return { ...lage(dreh(X, tauch), new V(0, -m.u, -m.l)), gier: scharr, weg: new V(0, 0, -vor) };
      },
      takte: [[1.45, 'bremse'], [2.2, 'applaus']] },
    b: { name: 'Wedeln', dauer: 2.2,
      pose(t, m, s) {
        const x = ab(t, 0.1, 2.0);
        return { ...lage(new Q(), null, new V(0, Math.abs(Math.sin(x * 6 * Math.PI)) * 0.03 * Math.sin(Math.PI * x), 0)), gier: s * Math.sin(x * 6 * Math.PI) * 0.4 * Math.sin(Math.PI * x) };
      },
      takte: [[2.0, 'landung']] },
  },
};
WAFFEN.ramme = WAFFEN.keine;
WAFFEN.klemme = WAFFEN.crusher;
WAFFEN.heber = WAFFEN.flipper;

// Richtung (hoch, runter, links, rechts oder null) + Knopf (spring, pose) → Choreo
const WAHL = {
  spring: { hoch: 'doppelsalto', runter: 'komet', links: 'radschlag', rechts: 'radschlag', null: 'thron' },
  pose: { hoch: 'maennchenlauf', runter: 'theater', links: 'donutstopp', rechts: 'donutstopp', null: 'breakdance' },
};

export class Jubel {
  // arena: Effekte, Kamera, Versetzen; bot: der Sieger; grenze: halbe Arenabreite minus Rand (m)
  constructor(arena, bot, grenze) {
    this.arena = arena;
    this.bot = bot;
    this.grenze = grenze;
    this.lauf = null;
    this.basis = null;
  }

  get frei() { return !this.lauf; }

  // Ruhelage merken (aufrecht, wo er steht) und auf kinematisch schalten – ab jetzt führt die Choreo
  festhalten() {
    if (this.basis) return;
    const b = this.bot, { pos, quat } = b.pose();
    const f = new V(0, 0, -1).applyQuaternion(quat);
    const box = new THREE.Box3().setFromObject(b.root);
    const m = { l: (b.zonenInfo.L || 160) * 0.0005, b: (b.zonenInfo.B || 130) * 0.0005, u: Math.max(0.02, pos.y), h: Math.min(0.3, Math.max(0.05, box.max.y - Math.max(0, box.min.y))) };
    this.basis = { pos: pos.clone(), gier: Math.atan2(-f.x, -f.z), m };
    b.body.setBodyType(this.arena.R.RigidBodyType.KinematicPositionBased, true);
    b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  }

  loslassen() {
    if (this.basis) this.bot.body.setBodyType(this.arena.R.RigidBodyType.Dynamic, true);
    if (this.gegnerFest) this.gegnerFest.body.setBodyType(this.arena.R.RigidBodyType.Dynamic, true);
  }

  // Zeitlupe der laufenden Choreo (1 = normal) – die Arena verlangsamt damit die ganze Welt
  get lupe() {
    const L = this.lauf;
    if (!L?.C.lupe) return 1;
    let f = 1;
    for (const [a, b, z] of L.C.lupe) {
      const rein = ab(L.t, a - 0.12, a), raus = 1 - ab(L.t, b, b + 0.15);
      f = Math.min(f, 1 - (1 - z) * Math.min(rein, raus));
    }
    return f;
  }

  start(richtung, knopf) {
    const typ = this.bot.zonenInfo.profil?.waffe?.typ;
    const C = knopf === 'waffe' ? (WAFFEN[typ] || WAFFEN.keine)[richtung === 'hoch' || richtung === 'runter' ? 'b' : 'a'] : CHOREOS[WAHL[knopf]?.[richtung ?? 'null']];
    if (!C || this.lauf || this.fertig || this.bot.raus) return false;
    this.festhalten();
    const B = this.basis;
    let s = richtung === 'links' ? -1 : richtung === 'rechts' ? 1 : Math.random() < 0.5 ? -1 : 1;
    // Kreise, die über die Bande hinausführen würden, fahren zur anderen Seite
    if (C.kreis) {
      const mitte = B.pos.clone().addScaledVector(new V(1, 0, 0).applyAxisAngle(Y, B.gier), s * C.kreis);
      if (Math.max(Math.abs(mitte.x), Math.abs(mitte.z)) + C.kreis > this.grenze) s = -s;
    }
    // Platz bis zur Bande nach vorn und zur Seite (Anlauf, Radschläge)
    const raum = (richtung, bis) => {
      for (let d = 0; d <= bis; d += 0.05) { const p = B.pos.clone().addScaledVector(richtung, d + B.m.l); if (Math.max(Math.abs(p.x), Math.abs(p.z)) > this.grenze + 0.1) return Math.max(0, d - 0.05); }
      return bis;
    };
    const vorn = new V(0, 0, -1).applyAxisAngle(Y, B.gier), quer = new V(1, 0, 0).applyAxisAngle(Y, B.gier);
    B.m.platz = raum(vorn, 0.5);
    let seitPlatz = raum(quer.clone().multiplyScalar(s), 0.9);
    if (seitPlatz < 0.6 && C === CHOREOS.radschlag) { const anders = raum(quer.clone().multiplyScalar(-s), 0.9); if (anders > seitPlatz) { s = -s; seitPlatz = anders; } }
    // Der Besiegte: wohin, wie weit gedreht, wie hoch (für den Thron). Zu weit weg oder fort – dann kein Thron
    let gegner = null;
    const G = this.arena.gegner;
    if (C === CHOREOS.thron && G && G.root && !G.raus) {
      const gp = G.pose().pos, d = gp.clone().sub(B.pos).setY(0);
      if (d.length() < 2.6 && d.length() > 0.05) {
        let w = Math.atan2(-d.x, -d.z) - B.gier;
        w = Math.atan2(Math.sin(w), Math.cos(w));
        gegner = { gier: w, weg: d.clone().applyAxisAngle(Y, -B.gier), hoehe: Math.min(0.2, Math.max(0.04, gp.y * 2)), weit: d.length() }; // Oberseite: die Mitte liegt etwa auf halber Höhe
        // Der Besiegte bleibt liegen, wie er liegt – sonst schöbe ihn der Sieger beim Draufspringen weg
        G.body.setBodyType(this.arena.R.RigidBodyType.KinematicPositionBased, true);
        this.gegnerFest = G;
      }
    }
    // Verbeugung: so weit drehen, dass er die Kamera ansieht
    const cam = this.arena.kamera.position;
    const w = Math.atan2(-(cam.x - B.pos.x), -(cam.z - B.pos.z)) - B.gier;
    this.lauf = { C, t: 0, s, k: { zurKamera: Math.atan2(Math.sin(w), Math.cos(w)), platz: B.m.platz, seitPlatz, gegner }, takt: 0 };
    const A = this.arena;
    A.comic?.(B.pos.clone().setY(0.25), C.name.toUpperCase() + '!', 1.1, true);
    A.jubel = Math.min(1.3, (A.jubel || 0) + 0.5);
    return true;
  }

  // Lage aus der Choreo auf den Bot übertragen
  // weich: nur den Rumpf führen (Gelenkwaffen bewegen sich frei), sonst Rumpf samt Armen versetzen
  setze(q, off, gier = 0, weg = null, weich = false) {
    const B = this.basis, Ryaw = dreh(Y, B.gier + gier);
    const pos = B.pos.clone().add(off.clone().applyQuaternion(Ryaw));
    if (weg) pos.add(weg.clone().applyAxisAngle(Y, B.gier));
    if (weich) this.arena.fFuehre(this.bot, pos, Ryaw.multiply(q));
    else this.arena.fVersetze(this.bot, pos, Ryaw.multiply(q));
    return pos;
  }

  // Soll die Gelenkwaffe gerade auslösen? (fragt die Arena je Bild für die Steuerung ab)
  get arm() { return !!this.armAn; }

  // Punkt knapp vor der Nase am Boden
  vornPunkt() {
    const { pos, quat } = this.bot.pose();
    return new V(0, 0, -this.basis.m.l - 0.05).applyQuaternion(quat).add(pos).setY(0.03);
  }

  // Ein Physikschritt (dt in Sekunden Spielzeit)
  schritt(dt) {
    const L = this.lauf;
    if (!this.basis) return;
    if (!L) { this.armAn = false; return; } // in Ruhe bleibt der kinematische Bot einfach stehen
    L.t += dt;
    const t = Math.min(L.t, L.C.dauer);
    const r = L.C.pose(t, this.basis.m, L.s, L.k);
    const pos = this.setze(r.q, r.off, r.gier, r.weg, !!L.C.arme);
    this.armAn = !!r.arm;
    const A = this.arena;
    // Funken an der Waffe (vorn) oder rundum (Horizontalspinner)
    if (r.vorn || r.rund) {
      const B = this.basis, quat = this.bot.pose().quat;
      const n = r.vorn ? r.vorn : r.rund;
      if (Math.random() < dt * 45 * n) {
        const lokal = r.vorn ? new V((Math.random() - 0.5) * B.m.b, 0, -B.m.l - 0.03) : new V(0, 0, -B.m.l - 0.04).applyAxisAngle(Y, Math.random() * TAU);
        const p = lokal.applyQuaternion(quat).add(this.bot.pose().pos);
        A.funkenSchauer?.(p.setY(Math.max(0.02, p.y)), 3, 2.4);
      }
    }
    while (L.takt < L.C.takte.length && t >= L.C.takte[L.takt][0]) {
      const art = L.C.takte[L.takt++][1];
      const boden = pos.clone().setY(0.02);
      if (art === 'landung') { A.welle?.(boden, 0.9); A.funkenSchauer?.(boden.clone().setY(0.04), 26, 2.2); A.rumble?.(180, 0.6, 0.5); ton.aufprall?.(0.7); }
      else if (art === 'absprung') { A.welle?.(boden, 0.5); A.funkenSchauer?.(boden.clone().setY(0.03), 10, 1.4); }
      else if (art === 'hopp') A.welle?.(boden, 0.35);
      else if (art === 'kipp') A.funkenSchauer?.(boden.clone().setY(0.03), 8, 1.2);
      else if (art === 'ohh') { ton.publikumRuft?.('ohh', 1); A.jubel = 1.3; }
      else if (art === 'grosslandung') { A.welle?.(boden, 1.3); A.funkenSchauer?.(boden.clone().setY(0.05), 46, 2.8); A.rumble?.(260, 0.8, 0.6); ton.aufprall?.(0.9); ton.publikumRuft?.('johlen', 1); A.jubel = 1.3; }
      else if (art === 'einschlag') { A.welle?.(boden, 1.8); A.funkenSchauer?.(boden.clone().setY(0.05), 70, 3.4); A.comic?.(boden.clone().setY(0.3), 'BOOM!', 1.5, true); A.rumble?.(400, 1, 0.9); ton.aufprall?.(1.2); ton.publikumRuft?.('johlen', 1); A.jubel = 1.3; }
      else if (art === 'thron') { A.funkenSchauer?.(pos.clone(), 20, 2); A.comic?.(pos.clone().setY(pos.y + 0.25), 'KÖNIG!', 1.2, true); A.rumble?.(160, 0.6, 0.4); ton.publikumRuft?.('jubel', 1); A.jubel = 1.3; }
      else if (art === 'applaus') { ton.publikumRuft?.('applaus', 1); A.jubel = 1.3; }
      else if (art === 'ring') { A.welle?.(boden, 1.1); A.funkenSchauer?.(boden.clone().setY(0.05), 40, 3); A.rumble?.(200, 0.7, 0.5); ton.aufprall?.(0.8); }
      else if (art === 'tipp') A.funkenSchauer?.(this.vornPunkt(), 6, 1.8);
      else if (art === 'klack') { A.comic?.(this.vornPunkt().setY(0.22), 'KLACK!', 0.8, true); A.rumble?.(90, 0.5, 0.3); }
      else if (art === 'schlag') { A.welle?.(this.vornPunkt().setY(0.02), 0.7); A.funkenSchauer?.(this.vornPunkt(), 14, 2); A.rumble?.(160, 0.8, 0.5); ton.aufprall?.(0.6); }
      else if (art === 'bremse') { A.funkenSchauer?.(this.vornPunkt(), 16, 1.8); A.welle?.(this.vornPunkt().setY(0.02), 0.5); A.rumble?.(140, 0.6, 0.4); }
    }
    if (r.rauch && Math.random() < dt * 40 * r.rauch) A.funkenSchauer?.(pos.clone().setY(0.02), 2, 1.6);
    if (r.funken && Math.random() < dt * 30 * r.funken) A.funkenSchauer?.(pos.clone().setY(Math.max(0.02, pos.y - this.basis.m.u)), 2, 2.2);
    if (L.t < L.C.dauer) return;
    // Was die Choreo an Drehung und Weg hinterlässt, wird die neue Ruhelage
    const B = this.basis, g = this.grenze;
    if (r.weg) B.pos.add(r.weg.clone().applyAxisAngle(Y, B.gier));
    B.gier += r.gier || 0;
    B.pos.x = Math.max(-g, Math.min(g, B.pos.x));
    B.pos.z = Math.max(-g, Math.min(g, B.pos.z));
    this.lauf = null;
    this.fertig = true; // nur ein Jubel pro Sieg
  }
}
