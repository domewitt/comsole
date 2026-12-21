// Die fünf Welten im Haus (Garten, Wohnzimmer, Küche, Spielzimmer, Badezimmer) mit je fünf Strecken und fünf Gegenständen.
import { RAEUME } from './raeume.js';
// ---------- Die Welten ----------
export const WELTEN = [
  { id: 'garten', name: 'Garten', text: 'Draußen im Gras: Bretterbahn, Blumentöpfe, Teich und Maulwürfe', farbe: '#5aa83a',
    items: ['zwerg', 'hummel', 'schneckenhaus', 'schlauch', 'sprenger', 'schirm'] },
  { id: 'wohnzimmer', name: 'Wohnzimmer', text: 'Auf dem Teppich: Bücher als Bande, Couchtisch, Sessel und Fernseher', farbe: '#c77a3a',
    items: ['zwecke', 'dartpfeil', 'wolle', 'batterie', 'fernbedienung', 'kissen'] },
  { id: 'kueche', name: 'Küche', text: 'Fliesenboden, Dosen als Bande, rauf auf die Spüle und rein in den Kühlschrank', farbe: '#e0b23a',
    items: ['banane', 'korken', 'apfel', 'espresso', 'mixer', 'deckel'] },
  { id: 'spielzimmer', name: 'Spielzimmer', text: 'Puzzlematte, Bauklötze, Murmelbahn und Bällebad', farbe: '#3a8ce0',
    items: ['baustein', 'spielrakete', 'flummi', 'aufzieher', 'walkie', 'teddy'] },
  { id: 'bad', name: 'Badezimmer', text: 'Nasse Fliesen: rutschig! Handtücher als Bande, Schaum und Seife', farbe: '#3ac4c9',
    items: ['seife', 'ente', 'badekugel', 'brause', 'foehn', 'schaum'] },
];

// Die Strecken je Zimmer kommen aus den Zimmerdaten (werkzeug/fernlenker-zimmer), immer in derselben Reihenfolge:
// Oval, Kartbahn, Grand Prix, Bergstrecke, Sonderstrecke
export const STRECKEN = WELTEN.flatMap((w, wn) => RAEUME.find((r) => r.id === w.id).strecken.map((s) => ({ ...s, thema: w.id, welt: wn })));
export const weltVon = (nr) => WELTEN[Math.floor(nr / 5)] || WELTEN[0];
