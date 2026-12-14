// Mehrspieler: Spielarten, Teamfarben, Arenagröße und Startplätze für mehr als zwei Bots.
// Gekämpft wird lokal an einem Rechner: so viele Menschen, wie Plätze da sind – die Tastatur teilen sich höchstens zwei
// (WASD und Pfeiltasten), alle anderen fahren mit Controllern. Die übrigen Plätze fahren Computer-Piloten.

export const MEHR_MODI = {
  duell: { name: '1 gegen 1', kurz: '1:1', teams: [1, 1] },
  team2: { name: '2 gegen 2', kurz: '2:2', teams: [2, 2] },
  team3: { name: '3 gegen 3', kurz: '3:3', teams: [3, 3] },
  frei4: { name: 'Jeder gegen jeden · 4', kurz: '4er', teams: [1, 1, 1, 1] },
  frei6: { name: 'Jeder gegen jeden · 6', kurz: '6er', teams: [1, 1, 1, 1, 1, 1] },
};

export const TEAM_FARBEN = ['#3a86ff', '#ff3b4a', '#2ec27e', '#f6c343', '#a35cff', '#ff8a1f'];
export const TEAM_NAMEN = ['Blau', 'Rot', 'Grün', 'Gelb', 'Lila', 'Orange'];

export const A0 = 1.8;       // halbe Arenagröße im Zweikampf (3,6 × 3,6 m)
export const START_Z = 1.05; // Abstand der Startfelder von der Mitte im Zweikampf

// Je zwei Bots mehr wird die Fläche um 25 % größer: 4 Bots +25 %, 6 Bots +50 %. Die Seitenlänge wächst mit der Wurzel.
export const flaechenFaktor = (anzahl) => 1 + 0.25 * Math.max(0, anzahl - 2) / 2;
export const arenaHalb = (anzahl) => A0 * Math.sqrt(flaechenFaktor(anzahl));

// Startplätze: zwei Teams stehen sich gegenüber (nebeneinander aufgereiht), bei „jeder gegen jeden“ stehen alle
// im Kreis. Jeder Bot schaut zur Mitte. Rückgabe in der Reihenfolge der Teams, je Team in der Reihenfolge der Plätze.
// gefahren: [{ x, z, r }] – Grube, Bodensägen, Hausbot-Ecken. Der Kreis wird so gedreht, dass niemand darin startet.
export function startPlaetze(teams, A, gefahren = []) {
  const s = A / A0, liste = [];
  if (teams.length === 2) {
    const reihe = { 1: [0], 2: [-0.45, 0.45], 3: [-0.75, 0, 0.75] };
    teams.forEach((anzahl, t) => {
      const z = (t === 0 ? 1 : -1) * START_Z * s;
      // Ab vier je Team (Runden-Arena: alle gegen den Computer) gleichmäßig über die Breite verteilt
      const breit = Array.from({ length: anzahl }, (_, i) => (i - (anzahl - 1) / 2) * Math.min(0.6, 2.7 / Math.max(1, anzahl - 1)));
      for (const x of reihe[anzahl] || breit) liste.push({ x: x * s, z, yaw: t === 0 ? 0 : Math.PI, team: t });
    });
    return liste;
  }
  const r = A * 0.62, n = teams.length;
  const kreis = (versatz) => teams.map((_, t) => {
    const w = versatz + t * 2 * Math.PI / n;
    const x = r * Math.sin(w), z = r * Math.cos(w);
    return { x, z, yaw: Math.atan2(x, z), team: t };
  });
  // Abstand zur nächsten Gefahr, für die ungünstigste Startposition – je größer, desto besser. Ohne Gefahren bleibt Spieler 1 unten.
  const guete = (pl) => Math.min(9, ...pl.flatMap((p) => gefahren.map((g) => Math.hypot(p.x - g.x, p.z - g.z) - g.r)));
  let best = kreis(0), bestG = guete(best);
  for (let i = 1; i < 24 && bestG < 0.25; i++) {
    const v = kreis(i * 2 * Math.PI / n / 24), g = guete(v);
    if (g > bestG + 1e-6) { best = v; bestG = g; }
  }
  return best;
}

// Wer steuert womit? n Menschen, pads Controller am Rechner. vorliebe 'pad': erst Controller verteilen, wer keinen bekommt,
// nimmt eine Tastaturhälfte; 'tasten': Spieler 1 und 2 auf der Tastatur, der Rest mit Controllern.
// Rückgabe je Spieler { tasten: 'alle' | 'wasd' | 'pfeile' | 'keine', pad: Index des Controllers oder null } und wie viele
// Controller noch fehlen. Ein fehlender Controller kann auch erst im Kampf angeschlossen werden – er gehört dann dem Spieler.
export function eingabenVerteilen(n, pads, vorliebe = 'pad') {
  const tastatur = vorliebe === 'tasten' ? Math.min(2, n) : Math.min(2, Math.max(0, n - pads));
  const liste = Array.from({ length: n }, (_, i) => {
    if (i < tastatur) return { tasten: i === 0 ? (n > 1 ? 'wasd' : 'alle') : 'pfeile', pad: null };
    return { tasten: i === 0 ? (n > 1 ? 'wasd' : 'alle') : 'keine', pad: i - tastatur };
  });
  // Bleibt ein Controller übrig, darf Spieler 1 ihn zusätzlich zur Tastatur nehmen
  const frei = n - tastatur;
  if (liste[0] && liste[0].pad === null && pads > frei) liste[0].pad = frei;
  return { liste, fehlen: Math.max(0, n - tastatur - pads) };
}

// Kurzname der Steuerung für die Aufstellung
export function eingabeName(e) {
  if (!e) return '';
  const tasten = { wasd: 'WASD', pfeile: 'Pfeiltasten', alle: 'Tastatur' }[e.tasten];
  const pad = e.pad !== null && e.pad !== undefined ? `Controller ${e.pad + 1}` : '';
  return [pad, tasten].filter(Boolean).join(' + ');
}
