// Combo & Ölrausch: Treffer kurz hintereinander zählen hoch und machen jeden weiteren Treffer etwas
// härter. Ab COMBO.oelrausch Treffern gibt es einen Extra-Schub. Wer selbst getroffen wird, verliert seine Combo –
// eine lange Combo zu brechen heißt SERIE GESPRENGT. (COMBO BREAKER ist der Doppeltreffer zu zweit, siehe unten.)
export const COMBO = {
  fenster: 1.8,     // s ohne Treffer, dann ist die Combo vorbei
  abstand: 0.3,     // s Mindestabstand, damit Dauertreffer (Säge, Crusher) nicht jedes Bild zählen
  proStufe: 0.04,   // Schaden je Combo-Stufe ab dem 2. Treffer
  maxStufen: 10,
  oelrausch: 5,    // ab so vielen Treffern
  rauschBonus: 0.1, // Extra-Schaden im Ölrausch
  breaker: 3,       // ab so langer Combo gibt es beim Brechen die Ansage „Serie gesprengt“
};

// Team-Combobreaker (nur zu zweit im selben Team): Treffen beide Spieler denselben Gegner innerhalb von
// TEAM_COMBO.fenster Sekunden, ist der zweite Treffer immer mindestens kritisch und macht obendrein Extra-Schaden.
export const TEAM_COMBO = {
  fenster: 0.5, // s zwischen den Treffern der beiden Spieler
  bonus: 1.5,   // Extra-Schaden obendrauf, nachdem der Treffer schon als kritisch zählt
  pause: 2,     // s, bevor derselbe Gegner erneut einen Combobreaker kassieren kann (Sägen treffen dauernd)
};

export function neueCombo() { return { n: 0, letzte: -99, gezaehlt: -99, rausch: false, max: 0 }; }

export function comboAktiv(c, zeit) { return !!c && c.n > 0 && zeit - c.letzte <= COMBO.fenster; }

// Schadensfaktor des Angreifers für seinen nächsten Treffer
export function comboFaktor(bot, zeit) {
  const c = bot?.combo;
  if (!comboAktiv(c, zeit) || c.n < 2) return 1;
  return 1 + COMBO.proStufe * Math.min(c.n - 1, COMBO.maxStufen) + (c.n >= COMBO.oelrausch ? COMBO.rauschBonus : 0);
}

// Ein Treffer ist gelandet. Gibt zurück, was passiert ist, damit die Arena Ansagen machen kann.
export function comboTreffer(angreifer, ziel, zeit) {
  const out = { gebrochen: 0, rauschStart: false, stufe: 0 };
  const zc = ziel.combo;
  if (zc && comboAktiv(zc, zeit)) out.gebrochen = zc.n;
  if (zc) Object.assign(zc, neueCombo(), { max: zc.max });
  const c = angreifer.combo || (angreifer.combo = neueCombo());
  if (!comboAktiv(c, zeit)) { c.n = 0; c.rausch = false; }
  if (zeit - c.gezaehlt >= COMBO.abstand) {
    c.n++;
    c.gezaehlt = zeit;
    c.max = Math.max(c.max, c.n);
    if (c.n >= COMBO.oelrausch && !c.rausch) { c.rausch = true; out.rauschStart = true; }
  }
  c.letzte = zeit;
  out.stufe = c.n;
  return out;
}
