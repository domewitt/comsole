// Die Computer-Fahrer: fahren auf einer Linie etwas vor sich her, bremsen vor engen Kurven,
// weichen Fallen aus, holen sich Kisten und setzen ihre Gegenstände gezielt ein (siehe einsetzen unten).
import { punktBei } from './strecken.js';
import { PHYSIK } from './auto.js';
import { MAX_ITEMS, mechVon, istGefahr, SCHOCK_WEIT, SEIL_WEIT } from './waffen.js';
import { sekunden } from './verteilung.js';

// Fünf Schwierigkeitsstufen. koennen: Grundtempo der KI (1 = so schnell wie ein Mensch mit gleichem Auto),
// kurve: wie mutig sie in Kurven bleibt, vorne/hinten: Tempo, wenn sie weit vor oder hinter den Menschen liegt
// (Gummiband), reaktion: wie lange sie mit Gegenständen zögert, ausweichen: ob sie Fallen sieht,
// zielt: wie genau und klug sie ihre Gegenstände einsetzt (0 bis 1). Was sie aus der Kiste zieht, hängt nicht von der Stufe ab.
// tempo: Klasse für alle Autos, auch die der Menschen (wie die Hubraum-Klassen bei Kart-Rennen).
// linie: wie weit die KI in Kurven innen fährt (Ideallinie, kürzerer Weg).
export const STUFEN = [
  { name: 'Leicht', tempo: 0.85, koennen: 0.86, streu: 0.06, kurve: 0.94, vorne: 0.84, hinten: 1.04, reaktion: 1.8, ausweichen: false, zielt: 0.25, linie: 0 },
  { name: 'Normal', tempo: 1.0, koennen: 0.96, streu: 0.04, kurve: 1.0, vorne: 0.92, hinten: 1.08, reaktion: 1.1, ausweichen: true, zielt: 0.55, linie: 0.15 },
  { name: 'Schwer', tempo: 1.12, koennen: 1.02, streu: 0.03, kurve: 1.12, vorne: 0.98, hinten: 1.12, reaktion: 0.7, ausweichen: true, zielt: 0.8, linie: 0.35 },
  { name: 'Profi', tempo: 1.24, koennen: 1.08, streu: 0.02, kurve: 1.3, vorne: 1.02, hinten: 1.18, reaktion: 0.45, ausweichen: true, zielt: 0.92, linie: 0.5 },
  { name: 'Wahnsinn', tempo: 1.38, koennen: 1.15, streu: 0.01, kurve: 1.55, vorne: 1.06, hinten: 1.28, reaktion: 0.25, ausweichen: true, zielt: 1, linie: 0.6 },
];
let LINIE_SEITE = 1;
export function linieSeite(v) { LINIE_SEITE = v; } // nur zum Prüfen
export const stufe = (n) => STUFEN[Math.max(0, Math.min(STUFEN.length - 1, n | 0))];

export function kiSteuer(auto, st, spiel, dt) {
  const S = stufe(spiel.stufe);
  const k = auto.ki_ || (auto.ki_ = { versatz: 0, ziel: 0, wechsel: 0, rueck: 0, halten: 0, koennen: S.koennen - S.streu + Math.random() * S.streu * 2 });
  const tempo = auto.tempo, halb = st.breite / 2;
  const ein = { lenk: 0, gas: 1, bremse: 0, feuer: false, rueck: false, halten: false };

  // Seitliche Linie: ab und zu neu wählen, auf Kisten zuhalten, Gefahren ausweichen
  k.wechsel -= dt;
  if (k.wechsel <= 0) { k.ziel = (Math.random() - 0.5) * halb * 1.1; k.wechsel = 2 + Math.random() * 3; }
  let ziel = k.ziel;
  // Ideallinie: vor einer Kurve nach innen ziehen (gute Fahrer kürzen ab)
  if (S.linie > 0) {
    const summe = kurvenSumme(st, auto.i, 4, Math.min(40, 8 + Math.floor(tempo * 0.6)));
    if (Math.abs(summe) > 0.15) ziel = ziel * (1 - S.linie) + LINIE_SEITE * Math.sign(summe) * halb * 0.7 * S.linie;
  }
  if (auto.items.length < MAX_ITEMS) {
    let best = 1e9;
    for (const kiste of spiel.kisten) {
      if (!kiste.da) continue;
      const d = st.dist[kiste.i] - (((auto.s % st.L) + st.L) % st.L);
      const dd = d < -st.L / 2 ? d + st.L : d;
      if (dd > 8 && dd < 45 && dd < best) { best = dd; ziel = kiste.quer; }
    }
  }
  // Will sie gerade eine Falle ablegen, fährt sie dafür auf die Ideallinie: Dort kommt der Verfolger auch lang
  const ideal = LINIE_SEITE * Math.sign(kurvenSumme(st, auto.i, 4, 26)) * halb * 0.5;
  if (k.legt) ziel = ideal;
  if (S.ausweichen) {
    const daneben = (q, breit) => { if (Math.abs(q - ziel) < breit) ziel = q > 0 ? q - breit - 1 : q + breit + 1; };
    const voraus = (s) => { let d = s - (((auto.s % st.L) + st.L) % st.L); if (d < -st.L / 2) d += st.L; else if (d > st.L / 2) d -= st.L; return d; };
    for (const g of spiel.waffen.liste) {
      if (!istGefahr(g) || (g.von === auto.id && g.t < 1.5)) continue;
      if (g.k) { for (const m of g.k) { const d = voraus(((m.s % st.L) + st.L) % st.L); if (m.da && d > 2 && d < 24) { daneben(m.q, 1.6); break; } } continue; }
      const d = voraus(g.s); if (d > 2 && d < 28) daneben(g.q, g.mech === 'sprenger' ? 4 : 3.4);
    }
    for (const a of spiel.autos) if (a !== auto && a.haelt === 'falle') { const d = voraus(((a.s % st.L) + st.L) % st.L); if (d > 3 && d < 14) daneben(a.quer, 2.6); } // zieht etwas hinter sich her
  }
  // Feste Hindernisse auf der Bahn: rechtzeitig auf die freie Seite
  for (const h of st.hindernisse || []) {
    if (h.s === undefined) continue;
    let d = h.s - (((auto.s % st.L) + st.L) % st.L); if (d < -st.L / 2) d += st.L;
    if (d > -2 && d < 18 + tempo * 0.9 && Math.abs(h.quer - ziel) < h.r + 2.6) ziel = h.quer > 0 ? h.quer - h.r - 2.8 : h.quer + h.r + 2.8;
  }
  // Vor einem langsameren Auto direkt voraus: daneben vorbei
  for (const a of spiel.autos) {
    if (a === auto) continue;
    const d = a.s - auto.s;
    if (d > 1 && d < 9 && Math.abs(a.quer - auto.quer) < 2.2 && a.tempo < tempo) { ziel = a.quer > 0 ? a.quer - 3.5 : a.quer + 3.5; break; }
  }
  ziel = Math.max(-halb + 1.5, Math.min(halb - 1.5, ziel));
  k.versatz += (ziel - k.versatz) * Math.min(1, dt * 1.5);

  // Ziel voraus und Lenkung
  const vor = 6 + tempo * 0.42;
  const p = punktBei(st, auto.s + vor, k.versatz);
  const soll = Math.atan2(p.x - auto.x, p.z - auto.z);
  let dw = soll - auto.winkel;
  while (dw > Math.PI) dw -= 2 * Math.PI; while (dw < -Math.PI) dw += 2 * Math.PI;
  ein.lenk = Math.max(-1, Math.min(1, -dw * 2.4));

  // Tempo nach der Krümmung voraus
  let kurve = 0;
  const weit = Math.min(30, 6 + Math.floor(tempo * 0.7));
  for (let j = 2; j < weit; j += 2) kurve = Math.max(kurve, Math.abs(st.kruemmung[(auto.i + j) % st.N]));
  const grip = st.thema.grip * (st.gripFeld ? st.gripFeld[auto.i] : 1);
  const ty = auto.typ;
  const kurvenTempo = Math.min(1.05, (1.08 - Math.max(0, kurve - 0.3) * (1.05 - grip * ty.grip * 0.35) * 1.15) * S.kurve);
  const vsoll = PHYSIK.vmax * (auto.klasse || 1) * ty.vmax * (auto.tempoFaktor || 1) * Math.max(0.42, kurvenTempo);
  ein.gas = tempo < vsoll ? 1 : 0.2;
  ein.bremse = tempo > vsoll + (auto.turbo > 0 && kurve < 0.45 ? 16 : 4) ? 1 : 0; // mit Turbo auf der Geraden nicht gleich wieder abbremsen
  if (Math.abs(dw) > 1.3 && tempo > 8) { ein.gas = 0.3; }

  // Festgefahren: kurz rückwärts
  if (auto.steckt > 1.0 && k.rueck <= 0) k.rueck = 0.9;
  if (k.rueck > 0) { k.rueck -= dt; ein.gas = 0; ein.bremse = 1; ein.lenk = -ein.lenk; }

  // Gegenstände
  if (auto.item && !(auto.itemRoll > 0) && auto.dreh <= 0 && !(auto.blase > 0) && !auto.spult) { k.halten += dt; einsetzen(auto, st, spiel, k, S, ein, ideal, dt); }
  else { if (!auto.item) { k.halten = 0; k.traege = Math.random(); } ein.halten = !!auto.haelt; k.legt = false; }
  return ein;
}

// ---------- Gegenstände einsetzen ----------
// Jeder wartet auf seinen Moment. Leichte Gegner zögern länger und zielen schlechter, schwere passen ihn genau ab.
// Niemand hält etwas ewig: Nach „geduld“ Sekunden wird es auch ohne guten Moment eingesetzt.
function einsetzen(auto, st, spiel, k, S, ein, ideal, dt) {
  const w = spiel.waffen, l = w.lage(auto), mech = mechVon(auto.item), r = S.reaktion, genau = S.zielt;
  const bereit = k.halten > r * (0.5 + k.traege * 0.8), geduld = 11 + r * 3, spaet = k.halten > geduld;
  const vor = l.vorAuto, hinter = l.hinterAuto, geschuetzt = (a) => a.schild > 0 || a.haelt === 'schild' || a.schutz > 0;
  const kurve = (von, bis) => { let m = 0; for (let j = von; j < bis; j += 2) m = Math.max(m, Math.abs(st.kruemmung[(auto.i + j) % st.N])); return m; };
  const gerade = kurve(2, 30) < 0.35, kurveKommt = kurve(8, 26) > 0.5, haarnadel = kurve(2, 34) > 0.95;
  const winkelZu = (a) => { const d = Math.atan2(a.x - auto.x, a.z - auto.z) - auto.winkel; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
  const feuern = (ja) => { ein.feuer = !!ja && bereit; };
  k.legt = false;
  switch (mech) {
    case 'falle': {
      // Schwächere legen sie einfach ab, sobald jemand kommt. Die anderen ziehen sie erst einmal als Schutz hinter sich her
      const klebt = hinter && l.hinten < 1.5 && Math.abs(hinter.y - auto.y) < 4;
      if (!auto.haelt) { if (genau < 0.4) { ein.feuer = bereit && (klebt || spaet); return; } ein.feuer = bereit; ein.halten = true; return; }
      k.klebt = klebt ? (k.klebt || 0) + dt : 0; k.legt = klebt && kurveKommt;
      const aufLinie = Math.abs(auto.quer - ideal) < st.breite * (0.5 - genau * 0.28);
      ein.halten = !((klebt && ((kurveKommt && aufLinie) || k.klebt > 2.2 + r)) || k.halten > geduld + 6); break;
    }
    case 'sprenger': feuern((hinter && l.hinten < 3.2 && (kurveKommt || k.halten > 5)) || spaet); break;
    case 'schild': {
      if (!auto.haelt) { ein.feuer = bereit; ein.halten = true; return; }
      // Aufspannen, kurz bevor es einschlägt: Dann fliegt es zurück. Wer langsamer schaltet, spannt oft zu früh auf
      const g = auto.warnung, wann = g ? 0.4 + (1 - genau) * (0.4 + k.traege) : 0;
      ein.halten = !((g && g.seit > r * 0.12 && g.sek < wann) || k.halten > geduld + 3); break;
    }
    case 'lenk': case 'blase': {
      const weit = mech === 'blase' ? 2.2 : 2.6, gut = vor && l.vorn < weit && l.vorn > 0.15 && Math.abs(vor.y - auto.y) < 3 && !(geschuetzt(vor) && genau > 0.4);
      if (spaet && !vor && hinter && l.hinten < 1.2) ein.rueck = true; feuern(gut || spaet); break;
    }
    case 'abpraller': {
      const ziel = vor && !geschuetzt(vor) && Math.abs(vor.y - auto.y) < 3 && Math.hypot(vor.x - auto.x, vor.z - auto.z);
      const schikane = kurvenSumme(st, auto.i, 2, 14) * kurvenSumme(st, auto.i, 16, 30) < -1.2;
      const klebt = hinter && l.hinten < 0.6 && !(vor && l.vorn < 2) && Math.abs(hinter.quer - auto.quer) < 1.5;
      if (klebt && genau > 0.5) { ein.rueck = true; feuern(true); break; }
      feuern((ziel && ziel < 34 && winkelZu(vor) < 0.1 + (1 - genau) * 0.22) || (ziel && ziel < 26 && schikane) || spaet); break;
    }
    case 'schub': {
      const drift = (auto.drift || 0) > 0.55 && genau > 0.4 && !haarnadel;
      feuern(auto.boden && auto.turbo <= 0 && !haarnadel && !kanteKommt(st, auto.i) && (gerade || drift || spaet)); if (k.halten > geduld + 8) ein.feuer = !kanteKommt(st, auto.i); break;
    }
    case 'schock': {
      let n = 0; for (const a of spiel.autos) if (a !== auto && !a.fertig && a.schild <= 0) { const d = (((a.s - auto.s) % st.L) + st.L) % st.L; if (sekunden(d, auto.tempoMittel) <= SCHOCK_WEIT * 0.95) n++; }
      feuern(n >= 2 || (n && spaet) || k.halten > geduld + 8); break;
    }
    case 'spitze': { const z = w.fuehrender(auto); feuern(z && (spaet || (!geschuetzt(z) && l.rueckstand > 3))); break; }
    case 'seil': feuern(vor && ((l.vorn > 1 && l.vorn < 3 && gerade) || (spaet && l.vorn < SEIL_WEIT))); break;
    case 'pfanne': { const n = w.nachbarn(auto); feuern(n.length && n.some((a) => !geschuetzt(a))); break; } // nur mit Nachbarn
    case 'spulen': feuern(vor && l.vorn < 3 + (spaet ? 3 : 0) && !geschuetzt(vor)); break;       // nur mit Vordermann
    case 'murmeln': { // bergab auf die Verfolger zu; auf ebenen Strecken erst, wenn lange kein Berg kam
      const steigt = st.P[auto.i].y - st.P[(auto.i - 14 + st.N) % st.N].y > 1.5; feuern(hinter && l.hinten < 3.5 && (steigt || spaet)); break;
    }
  }
  if (k.halten > geduld + 16 && !auto.haelt) { ein.feuer = false; auto.items.length = 0; } // passt einfach nicht: weg damit, die nächste Kiste kommt
  if (ein.feuer) k.halten = Math.max(0, k.halten - 3); // geht es nicht (z. B. jagt schon einer), etwas später noch einmal
}

const kurvenSumme = (st, i, von, bis) => { let s = 0; for (let j = von; j < bis; j += 2) s += st.kruemmung[(i + j) % st.N]; return s; };
// Kommt gleich eine Kante, über die man abhebt? Dort zündet man keinen Schub
function kanteKommt(st, i) { const y = (k) => st.P[(i + k) % st.N].y; for (let j = 2; j < 30; j += 2) if (y(j) - y(j - 2 < 0 ? 0 : j - 2) - (y(j + 4) - y(j + 2)) > 0.75) return true; return false; }
