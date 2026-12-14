// Bot als eigene Datei: einen Hangar-Eintrag (Name, Bauweise, Lackierung) speichern, weitergeben, tauschen und wieder in
// den Hangar laden – unabhängig vom Spielstand. Dateiname: <name>.bot.json
// Was im Spiel nicht (mehr) erlaubt ist, räumt bereinige() beim Laden in den Bot ohnehin auf; hier wird nur das Format geprüft.
export const BOT_FORMAT = 'rka-bot';
export const BOT_VERSION = 1;
export const BOT_ENDUNG = '.bot.json';

// Datei-Inhalt (als Objekt) aus einem Hangar-Eintrag { name, konfig, aussehen }
export function botDaten(eintrag) {
  const kopie = JSON.parse(JSON.stringify({ name: eintrag.name || 'Bot', konfig: eintrag.konfig, aussehen: eintrag.aussehen || {} }));
  delete kopie.konfig.beute; // übernommene Gegner: Beute-Marke gilt nur im eigenen Spielstand
  return { format: BOT_FORMAT, version: BOT_VERSION, gespeichert: new Date().toISOString(), ...kopie };
}

// Dateiname: nur Buchstaben, Ziffern und Bindestriche
export const botDateiName = (name) =>
  `${String(name || 'bot').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bot'}${BOT_ENDUNG}`;

// Liest eine Bot-Datei und gibt den Hangar-Eintrag zurück – oder wirft mit einer lesbaren Meldung
export function botAusText(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('Das ist keine Bot-Datei (kein lesbares JSON).'); }
  if (d?.format !== BOT_FORMAT) throw new Error('Das ist keine Bot-Datei der Roboter Kampf Arena.');
  if (!(d.version <= BOT_VERSION)) throw new Error('Diese Bot-Datei stammt aus einer neueren Version des Spiels.');
  if (!d.konfig || typeof d.konfig !== 'object' || Array.isArray(d.konfig)) throw new Error('In der Datei fehlt der Bauplan des Bots.');
  const name = String(d.name || d.aussehen?.name || 'Bot').slice(0, 40);
  const aussehen = d.aussehen && typeof d.aussehen === 'object' ? { ...d.aussehen, name } : { name };
  const konfig = { ...d.konfig };
  delete konfig.beute;
  return { name, konfig, aussehen };
}
