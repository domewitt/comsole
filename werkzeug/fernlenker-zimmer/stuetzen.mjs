// Stützen unter den Hochbahnen, einmal für alle gerechnet: Vorschau, Blender und Spiel nehmen dieselben Positionen.
// Eine Stütze steht nie auf einer Fahrbahn, in einer Bande, im Kiesbett oder halb auf einer Möbelkante.
// Liegt genau darunter eine Bahn, rückt die Stütze nach außen und trägt die Fahrbahn über einen Querbalken.
// Geht auch das nicht, bleibt die Stelle frei (Brücke).
import { absperrungen } from './absperrung.mjs';

export const STUETZE = {
  r: 0.9,          // Radius am Fuß
  dicke: 1.6,      // Dicke der Fahrbahnplatte, darunter beginnt die Stütze
  bande: 1.9,      // so weit reicht die Bande über die Fahrbahnkante
  luft: 0.6,       // Abstand zur Bande
  auto: 3.6,       // Durchfahrtshöhe
  abstand: 20,     // Abstand der Stützenpaare entlang der Strecke
  mindest: 2.5,    // darunter lohnt keine Stütze
  weit: 11,        // so weit darf eine Stütze neben der Fahrbahnkante stehen
};
const S = STUETZE;

function boden(z, x, zz, y) {
  let b = 0;
  for (const m of z.moebel || []) if (Math.abs(x - m.x) < m.b / 2 && Math.abs(zz - m.z) < m.t / 2 && m.h <= y + 0.5) b = Math.max(b, m.h);
  return b;
}
// Steht (x, zz) in einem Möbel, das höher ist als die Bahn? Unter Tischen ('tisch') ist Platz.
// Auf Stühlen steht nie eine Stütze (Lehne im Weg, und es sähe wacklig aus).
const imMoebel = (z, x, zz, y) => (z.moebel || []).some((m) => ((m.art !== 'tisch' && m.h > y + 0.5) || /^(stuhl|lehne)\d/.test(m.id)) && Math.abs(x - m.x) < m.b / 2 + 1.3 && Math.abs(zz - m.z) < m.t / 2 + 1.3);
function rechts(P, i) {
  const N = P.length, a = P[(i - 1 + N) % N], b = P[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}
const breite = (e) => e.s.breite || 10;

// Was steht einer Stütze an (x, zz) von unten bis oben im Weg? null = frei. eigen = [Strecke, Bogenlänge] der getragenen Stelle
export function imWeg(z, ber, x, zz, unten, oben, eigen) {
  for (const e of ber) {
    const { s, r } = e, P = r.pk, halb = breite(e) / 2;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], d = Math.hypot(p[0] - x, p[1] - zz);
      if (d > halb + 9 + 4) continue;
      if (p[2] + S.auto <= unten || p[2] >= oben + S.dicke - 0.3) continue; // Bahn liegt ganz unter dem Fuß oder über dem Kopf
      if (eigen && eigen[0] === s.id) { let ds = Math.abs(p[3] - eigen[1]); ds = Math.min(ds, r.L - ds); if (ds < 14) continue; }
      if (d < halb + S.bande + S.r + S.luft) return s.id;
      for (const k of r.kies || []) if (i >= k.i0 && i <= k.i1) {
        const R = rechts(P, i), q = ((x - p[0]) * R[0] + (zz - p[1]) * R[1]) * k.seite;
        const l = Math.abs((x - p[0]) * R[1] - (zz - p[1]) * R[0]);
        if (q > 0 && q < halb + 1.2 + 9 + S.r && l < 2) return `${s.id} (Kiesbett)`;
      }
    }
  }
  return null;
}

// → je Strecke { liste: [[x, z, unten, oben, kx, kz]], luecke }: (kx, kz) ist der Punkt unter der Fahrbahn, den der Querbalken trägt
export function stuetzen(z, ber) {
  const [B, T] = z.groesse, aus = {};
  const alle = [];
  // Absperrungen auf dem Straßenteppich samt den Pylonen davor freihalten
  const sperren = Object.values(absperrungen(z, ber)).flat();
  const anSperre = (x, zz) => sperren.some(([a, b, dx, dz, br]) => { const l = (x - a) * dx + (zz - b) * dz, q = Math.abs((zz - b) * dx - (x - a) * dz); return l > -2.2 && l < 5 && q < br / 2 + 1.6; });
  for (const e of ber) {
    const { s, r } = e, P = r.pk, N = P.length, halb = breite(e) / 2, liste = [];
    let letzte = -1e9, luecke = 0, offen = null, reserve = null;
    const setze = ({ paar, ort }) => { for (const st of paar) if (st) { liste.push(st); alle.push(st); } letzte = ort; reserve = null; };
    for (let i = 0; i < N; i++) {
      const p = P[i], oben = p[2] + 0.35 - S.dicke, R = rechts(P, i);
      const getragen = (z.moebel || []).some((m) => m.traegt && Math.abs(p[0] - m.x) < m.b / 2 && Math.abs(p[1] - m.z) < m.t / 2); // z. B. Rutsche: hat eigene Beine
      if (getragen || oben - boden(z, p[0], p[1], p[2]) < S.mindest) { if (reserve && p[3] - letzte > 1.3 * S.abstand) setze(reserve); reserve = null; offen = null; continue; } // liegt auf
      if (offen === null) offen = p[3];
      // Kommt länger kein Platz, wird die letzte gute Stelle davor genommen, damit die Brücke nicht zu weit spannt
      if (reserve && p[3] - letzte > 1.3 * S.abstand) setze(reserve);
      if (p[3] - letzte < 0.45 * S.abstand) continue;
      const paar = [];
      for (const seite of [-1, 1]) {
        // Unter einem Kiesbett steht die Stütze weiter außen, damit die Wanne nicht frei hängt
        const wanne = (r.kies || []).some((k) => k.seite === seite && i >= k.i0 && i <= k.i1);
        const qs = []; for (let q = halb - 1.5; q <= halb + S.weit; q += 0.5) qs.push(q);
        if (wanne) qs.sort((a, b) => Math.abs(a - halb - 6) - Math.abs(b - halb - 6));
        for (const q of qs) {
          const x = p[0] + R[0] * q * seite, zz = p[1] + R[1] * q * seite;
          if (x < 2 || zz < 2 || x > B - 2 || zz > T - 2) continue;
          const u = boden(z, x, zz, p[2]);
          if (imMoebel(z, x, zz, p[2]) || (u < 1 && anSperre(x, zz))) continue;
          if ([[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([a, b]) => boden(z, x + a, zz + b, p[2]) !== u)) continue;
          if (oben - u < 0.5) { paar.push(null); break; } // Möbel trägt diese Seite
          if (alle.some((a) => Math.hypot(a[0] - x, a[1] - zz) < 2.4 && a[2] < oben && a[3] > u)) continue;
          if (imWeg(z, ber, x, zz, u, oben, [s.id, p[3]])) continue;
          const k = wanne && q <= halb + 9 ? q : Math.min(q, halb - 1.5);
          paar.push([x, zz, u, oben, p[0] + R[0] * k * seite, p[1] + R[1] * k * seite]); break;
        }
      }
      if (paar.length < 2) { // eine Seite geht nicht: nur nehmen, wenn die Lücke sonst groß wird, dann als Kragarm
        if (!paar.length || p[3] - Math.max(offen, letzte) < 1.2 * S.abstand) continue;
      }
      const stelle = { paar, ort: p[3] };
      if (p[3] - letzte < S.abstand) reserve = stelle; else setze(stelle);
    }
    // Größte Spannweite nachmessen: Weg zwischen getragenen oder aufliegenden Punkten
    let frei = 0;
    for (let k = 0; k < 2 * N; k++) {
      const p = P[k % N], oben = p[2] + 0.35 - S.dicke;
      const liegt = oben - boden(z, p[0], p[1], p[2]) < S.mindest || (z.moebel || []).some((m) => m.traegt && Math.abs(p[0] - m.x) < m.b / 2 && Math.abs(p[1] - m.z) < m.t / 2);
      const steht = liste.some((a) => Math.hypot(a[4] - p[0], a[5] - p[1]) < halb + 1.5 && Math.abs(a[3] - oben) < 1.5);
      if (k) frei += Math.hypot(p[0] - P[(k - 1) % N][0], p[1] - P[(k - 1) % N][1]);
      if (liegt || steht) { luecke = Math.max(luecke, frei); frei = 0; }
    }
    aus[s.id] = { liste: liste.map((a) => a.map((v) => Math.round(v * 100) / 100)), luecke };
  }
  return aus;
}
