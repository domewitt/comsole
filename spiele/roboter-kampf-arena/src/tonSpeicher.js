// Begrenzter Speicher für entpackten Ton. Ein Opus-Clip ist gepackt klein, entpackt aber etwa 30-mal so groß
// (48 kHz, 4 Byte je Wert und Kanal). Ohne Grenze wächst das über eine lange Sitzung auf Hunderte MB, und das Handy
// gibt auf. Hält die zuletzt benutzten Einträge; was länger nicht gebraucht wurde, fliegt raus. Ein Puffer, der gerade
// noch spielt, bleibt trotzdem hörbar: Die Quelle hält ihn selbst, bis sie fertig ist.
export class TonSpeicher {
  constructor(max) { this.max = max; this.karte = new Map(); }

  // Liefert den Eintrag zum Schlüssel; fehlt er, legt erzeuge() ihn an (meist ein Promise<AudioBuffer>)
  hole(schluessel, erzeuge) {
    let wert = this.karte.get(schluessel);
    if (wert === undefined) wert = erzeuge();
    else this.karte.delete(schluessel); // nach hinten: zuletzt benutzt
    this.karte.set(schluessel, wert);
    while (this.karte.size > this.max) this.karte.delete(this.karte.keys().next().value);
    return wert;
  }

  leeren() { this.karte.clear(); }
}

// Clip holen und entpacken; null, wenn er fehlt oder kaputt ist
export const entpacke = (ctx, datei) => fetch(datei).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null);

// Audio-Kontext anlegen. Auf Geräten mit Touch und ohne Maus (Handy, Tablet) mit halber Abtastrate: Jeder entpackte
// Puffer ist dann nur halb so groß. Kostet etwas Höhen in der Musik (bis 12 kHz statt 24 kHz), auf Handylautsprechern
// kaum zu hören. ?vollton erzwingt 48 kHz, ?halbton die halbe Rate (zum Ausprobieren am Rechner).
export const HALBE_RATE = typeof window !== 'undefined' && !/[?&]vollton\b/.test(location.search)
  && (/[?&]halbton\b/.test(location.search) || (matchMedia?.('(pointer: coarse)').matches && !matchMedia?.('(any-pointer: fine)').matches));
export function neuerAudioKontext() {
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  if (HALBE_RATE) { try { return new C({ sampleRate: 24000 }); } catch { /* ältere Browser kennen die Angabe nicht */ } }
  return new C();
}
