// Die Computer-Fahrer: fahren auf einer Linie etwas vor sich her, bremsen vor engen Kurven,
// weichen Ölflecken und Minen aus, holen sich Kisten und setzen ihre Gegenstände halbwegs schlau ein.
import { punktBei } from './strecken.js';
import { PHYSIK } from './auto.js';
import { MAX_ITEMS, mechVon } from './waffen.js';

// Fünf Schwierigkeitsstufen. koennen: Grundtempo der KI (1 = so schnell wie ein Mensch mit gleichem Auto),
// kurve: wie mutig sie in Kurven bleibt, vorne/hinten: Tempo, wenn sie weit vor oder hinter den Menschen liegt
// (Gummiband), reaktion: wie lange sie Gegenstände hält, ausweichen: ob sie Ölflecken und Minen sieht,
// itemBonus: wie viel bessere Sachen sie aus den Kisten zieht.
// tempo: Klasse für alle Autos, auch die der Menschen (wie die Hubraum-Klassen bei Kart-Rennen).
// linie: wie weit die KI in Kurven innen fährt (Ideallinie, kürzerer Weg).
export const STUFEN = [
  { name: 'Leicht', tempo: 0.85, koennen: 0.86, streu: 0.06, kurve: 0.94, vorne: 0.84, hinten: 1.04, reaktion: 1.8, ausweichen: false, itemBonus: 0, linie: 0 },
  { name: 'Normal', tempo: 1.0, koennen: 0.96, streu: 0.04, kurve: 1.0, vorne: 0.92, hinten: 1.08, reaktion: 1.1, ausweichen: true, itemBonus: 0, linie: 0.15 },
  { name: 'Schwer', tempo: 1.12, koennen: 1.02, streu: 0.03, kurve: 1.12, vorne: 0.98, hinten: 1.12, reaktion: 0.7, ausweichen: true, itemBonus: 0.12, linie: 0.35 },
  { name: 'Profi', tempo: 1.24, koennen: 1.08, streu: 0.02, kurve: 1.3, vorne: 1.02, hinten: 1.18, reaktion: 0.45, ausweichen: true, itemBonus: 0.25, linie: 0.5 },
  { name: 'Wahnsinn', tempo: 1.38, koennen: 1.15, streu: 0.01, kurve: 1.55, vorne: 1.06, hinten: 1.28, reaktion: 0.25, ausweichen: true, itemBonus: 0.4, linie: 0.6 },
];
let LINIE_SEITE = 1;
export function linieSeite(v) { LINIE_SEITE = v; } // nur zum Prüfen
export const stufe = (n) => STUFEN[Math.max(0, Math.min(STUFEN.length - 1, n | 0))];

export function kiSteuer(auto, st, spiel, dt) {
  const S = stufe(spiel.stufe);
  const k = auto.ki_ || (auto.ki_ = { versatz: 0, ziel: 0, wechsel: 0, rueck: 0, halten: 0, koennen: S.koennen - S.streu + Math.random() * S.streu * 2 });
  const r = S.reaktion;
  const tempo = auto.tempo, halb = st.breite / 2;
  const ein = { lenk: 0, gas: 1, bremse: 0, feuer: false, rueck: false };

  // Seitliche Linie: ab und zu neu wählen, auf Kisten zuhalten, Gefahren ausweichen
  k.wechsel -= dt;
  if (k.wechsel <= 0) { k.ziel = (Math.random() - 0.5) * halb * 1.1; k.wechsel = 2 + Math.random() * 3; }
  let ziel = k.ziel;
  // Ideallinie: vor einer Kurve nach innen ziehen (gute Fahrer kürzen ab)
  if (S.linie > 0) {
    let summe = 0;
    const weitL = Math.min(40, 8 + Math.floor(tempo * 0.6));
    for (let j = 4; j < weitL; j += 2) summe += st.kruemmung[(auto.i + j) % st.N];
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
  for (const g of spiel.waffen.liste) {
    if (!S.ausweichen || (g.art !== 'oel' && g.art !== 'mine' && g.art !== 'schleim')) continue;
    let d = g.sp - (((auto.s % st.L) + st.L) % st.L); if (d < -st.L / 2) d += st.L;
    if (d > 2 && d < 28) {
      const q = (g.x - st.P[g.i].x) * st.R[g.i].x + (g.z - st.P[g.i].z) * st.R[g.i].z;
      if (Math.abs(q - ziel) < 3.5) ziel = q > 0 ? q - 4.5 : q + 4.5;
    }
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
  const grip = st.thema.grip;
  const ty = auto.typ;
  const kurvenTempo = Math.min(1.05, (1.08 - Math.max(0, kurve - 0.3) * (1.05 - grip * ty.grip * 0.35) * 1.15) * S.kurve);
  const vsoll = PHYSIK.vmax * (auto.klasse || 1) * ty.vmax * (auto.tempoFaktor || 1) * Math.max(0.42, kurvenTempo);
  ein.gas = tempo < vsoll ? 1 : 0.2;
  ein.bremse = tempo > vsoll + 4 ? 1 : 0;
  if (Math.abs(dw) > 1.3 && tempo > 8) { ein.gas = 0.3; }

  // Festgefahren: kurz rückwärts
  if (auto.steckt > 1.0 && k.rueck <= 0) k.rueck = 0.9;
  if (k.rueck > 0) { k.rueck -= dt; ein.gas = 0; ein.bremse = 1; ein.lenk = -ein.lenk; }

  // Gegenstände
  if (auto.item) {
    k.halten += dt;
    const vorne = naechster(auto, spiel.autos, 1), hinten = naechster(auto, spiel.autos, -1);
    const gerade = kurve < 0.35;
    switch (mechVon(auto.item)) {
      case 'turbo': case 'nitro': ein.feuer = gerade && auto.boden && k.halten > 0.5 * r; break;
      case 'rakete': case 'dreirakete': ein.feuer = (vorne && vorne.d < 90) || k.halten > 9 * r; break;
      case 'blitz': ein.feuer = k.halten > 1.2 * r; break;
      case 'huepfer': {
        // springen, wenn etwas Gefährliches kurz vor einem liegt
        let gefahr = false;
        for (const g of spiel.waffen.liste) if (g.von !== auto.id && (g.x - auto.x) ** 2 + (g.z - auto.z) ** 2 < 49) gefahr = true;
        ein.feuer = (gefahr && auto.boden) || k.halten > 10 * r; break;
      }
      case 'kugel': case 'panzer': {
        let gezielt = false;
        if (vorne && vorne.d < 35) { const w = Math.atan2(vorne.a.x - auto.x, vorne.a.z - auto.z) - auto.winkel; gezielt = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < 0.2; }
        ein.feuer = gezielt || k.halten > 9 * r; break;
      }
      case 'oel': case 'mine': case 'schleim': ein.feuer = (hinten && hinten.d < 22) || k.halten > 11 * r; break;
      case 'schild': ein.feuer = k.halten > 1.5 * r; break;
      case 'stoer': ein.feuer = !!vorne && k.halten > r; break;
    }
    if (ein.feuer) k.halten = 0;
  } else k.halten = 0;
  return ein;
}

function naechster(auto, autos, richtung) {
  let best = null;
  for (const a of autos) {
    if (a === auto || a.fertig) continue;
    const d = (a.s - auto.s) * richtung;
    if (d > 0 && (!best || d < best.d)) best = { a, d };
  }
  return best;
}
