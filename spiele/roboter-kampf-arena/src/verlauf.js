// Farbverläufe: Eine Farbe ist entweder '#rrggbb' oder ein Verlauf '#von>#bis>art'.
//   art x = von links nach rechts · y = von oben nach unten · r = von innen nach außen
// Dahinter darf eine Oberfläche stehen: '~chrom' (Spiegelchrom), '~cfk' (Kohlefaser-Gewebe), '~leucht' (Leuchtlack) oder '~gold' (Echtgold),
// z. B. '#e63946>#3a86ff>x~chrom'. Alle vier schalten Turniersiege frei (src/turnierPreise.js), ebenso die Verläufe.
// Ohne Zusatz ist es normaler Lack. Gold hat immer seinen eigenen Ton (GOLD); Gold und Leuchtlack tragen keinen Verlauf; Chrom bekommt keine Goldtöne
// (chromTon) – wer Gold will, muss die offene Klasse gewinnen.
// Wer nur eine Farbe braucht (Oberflächen, Tattoo-Grund, CSS-Punkte), nimmt grundFarbe().
export const VERLAUF_ARTEN = ['x', 'y', 'r'];
const HEX = /^#[0-9a-f]{6}$/i;

export const OBERFLAECHEN = { chrom: 'Chrom', cfk: 'CFK', leucht: 'Leucht', gold: 'Gold' };
const OHNE_VERLAUF = ['gold', 'leucht'];
export const GOLD = '#d4a537';
const ohneStil = (wert) => String(wert ?? '').trim().toLowerCase().split('~')[0];
// Oberfläche eines Farbwerts: 'chrom', 'cfk', 'leucht', 'gold' oder null (Lack)
export function stilAus(wert) {
  const s = String(wert ?? '').trim().toLowerCase().split('~')[1];
  return OBERFLAECHEN[s] ? s : null;
}
// Farbwert mit anderer Oberfläche (null = Lack). Gold und Leuchtlack tragen keinen Verlauf.
export const mitStil = (wert, stil) => (OHNE_VERLAUF.includes(stil) ? `${ohneStil(wert).split('>')[0] || GOLD}~${stil}` : ohneStil(wert) + (OBERFLAECHEN[stil] ? `~${stil}` : ''));

// Chrom ohne Goldtöne: Gelb bis Goldorange (Farbton 35–70°) wird fast entsättigt – Kupfer und Orange bleiben erlaubt
export function chromTon(hex) {
  if (!HEX.test(hex || '')) return hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return hex;
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  if (h < 35 || h > 70 || s <= 0.2) return hex;
  const s2 = 0.12, c = (1 - Math.abs(2 * l - 1)) * s2, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r1, g1, b1] = h < 60 ? [c, x, 0] : [x, c, 0];
  return `#${[r1, g1, b1].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('')}`;
}

export function verlaufAus(wert) {
  const teile = ohneStil(wert).split('>');
  const farbe = HEX.test(teile[0]) ? teile[0] : null;
  if (teile.length === 3 && farbe && HEX.test(teile[1]) && VERLAUF_ARTEN.includes(teile[2]) && teile[1] !== farbe) {
    return { farbe, bis: teile[1], art: teile[2] };
  }
  return { farbe, bis: null, art: null };
}
export const grundFarbe = (wert, ersatz = null) => verlaufAus(wert).farbe || ersatz;
export const istFarbe = (wert) => !!verlaufAus(wert).farbe;
export const verlaufText = (farbe, bis, art) => (bis && art && bis !== farbe ? `${farbe}>${bis}>${art}` : farbe);

// Für CSS (Farbknöpfe, Vorschau): der Verlauf als Hintergrund
// Chrom: harte Glanzstreifen über der Farbe · CFK: Köpergewebe als feines Karomuster
const STIL_CSS = {
  chrom: 'linear-gradient(160deg, #ffffffcc 0%, #ffffff00 22%, #00000066 46%, #ffffffaa 52%, #ffffff00 64%, #0000004d 100%)',
  leucht: 'radial-gradient(circle at 50% 50%, #ffffffb3 0%, #ffffff40 28%, #ffffff00 62%)',
  gold: 'linear-gradient(160deg, #fff6d0cc 0%, #ffffff00 24%, #5a3a0066 46%, #fff3c0aa 53%, #ffffff00 66%, #4a30004d 100%)',
  cfk: 'repeating-linear-gradient(45deg, #00000080 0 3px, #ffffff1f 3px 4px, #00000040 4px 7px), repeating-linear-gradient(-45deg, #0000004d 0 3px, #ffffff14 3px 4px, #00000026 4px 7px)',
};
export function verlaufCss(wert) {
  const art = stilAus(wert), stil = STIL_CSS[art], v = verlaufAus(wert);
  if (!v.farbe) return '#888';
  if (art === 'gold') { v.farbe = GOLD; v.bis = null; }
  if (art === 'leucht') v.bis = null;
  if (art === 'chrom') { v.farbe = chromTon(v.farbe); if (v.bis) v.bis = chromTon(v.bis); }
  const grund = !v.bis ? v.farbe : v.art === 'r' ? `radial-gradient(circle, ${v.farbe}, ${v.bis})`
    : `linear-gradient(${v.art === 'y' ? '180deg' : '90deg'}, ${v.farbe}, ${v.bis})`;
  if (!stil) return grund;
  return `${stil}, ${v.bis ? grund : `linear-gradient(${v.farbe}, ${v.farbe})`}`;
}
