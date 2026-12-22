// Niemand fliegt in eine Kurve: In der Luft lässt sich kaum lenken, und in der Kurve stünde dann die Bande im Weg.
// Reicht die gerade Bahn bis zur nächsten Kurve nicht für den Flug, zieht es das Auto stärker nach unten, sodass es vorher aufsetzt.
// Mitten in Gefällekurven klebt es dadurch an der Bahn. Sprünge auf geraden Stücken bleiben, wie sie sind.
// Auch werkzeug/fernlenker-zimmer/spruenge.mjs rechnet damit.
export const ANLAUF = 14, FALL_MAX = 300, KURVE_AB = 10 * Math.PI / 180;
// Je Bahnpunkt: wie weit es von hier aus noch geradeaus geht. winkel: Fahrtrichtung je Punkt, dist: Weg bis dorthin (dist[N] = Länge)
export function geradeFeld(winkel, dist, N) {
  const feld = new Float32Array(N), L = dist[N];
  for (let i = 0; i < N; i++) { let k = 1, w = 0; for (; k < N; k++) { const j = (i + k) % N, d = Math.atan2(Math.sin(winkel[j] - winkel[i]), Math.cos(winkel[j] - winkel[i])); w = (((dist[j] - dist[i]) % L) + L) % L; if (Math.abs(d) > KURVE_AB || w > 120) break; } feld[i] = w; }
  return feld;
}
// Fallbeschleunigung, mit der das Auto spätestens ANLAUF vor der Kurve aufsetzt. hoch: wie weit es über dem Landepunkt ist, vy: Steigtempo
export function fallkraft(schwere, gerade, tempo, vy, hochBei) {
  const weg = gerade - ANLAUF; if (weg < 1.5) return FALL_MAX;
  if (tempo < 4) return schwere; const T = weg / tempo; return Math.max(schwere, Math.min(FALL_MAX, 2 * (hochBei(weg) + vy * T) / (T * T)));
}
