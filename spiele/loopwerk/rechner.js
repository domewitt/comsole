/* Loopwerk: rechnet im Hintergrund, damit der Takt nicht stolpert (Echo aus der Aufnahme, Autotune, Einsätze, Noten, Tempo). */
'use strict';
importScripts('dsp.js');
const zu32 = (x, sr) => (sr === DSP.SR ? x : DSP.resampleFein(x, sr, DSP.SR));
const TU = {
  echo({ x, r, sr }) { try { return DSP.echoVonRoh(x, r, sr); } catch { return { y: DSP.resample(x, sr, DSP.SR), db: 0, verzug: null }; } },
  autotune({ x, sr, tonart, staerke }) { return { y: DSP.resampleFein(DSP.autotune(zu32(x, sr), tonart, staerke), DSP.SR, 44100) }; },
  hoch({ l, r, sr }) { const a = DSP.resampleFein(l, sr, 44100); return { l: a, r: r ? DSP.resampleFein(r, sr, 44100) : a }; },
  einsaetze({ x, sr }) { return { t: DSP.einsatzStellen(zu32(x, sr)).map((i) => i / DSP.SR) }; },
  // bpm der Quelle: ein Sechzehntel ist 15 / bpm Sekunden
  melodie({ x, sr, bpm, tonart, schritte }) { return { noten: DSP.melodie(zu32(x, sr), bpm, tonart, schritte) }; },
  tonart({ x, sr }) { return { t: DSP.tonart(zu32(x, sr)) }; },
  tempo({ x, sr }) { return { bpm: DSP.tempo(zu32(x, sr)) }; },
};
self.onmessage = ({ data: d }) => { let o; try { o = TU[d.tu](d); } catch (e) { o = { fehler: String(e && e.message || e) }; } self.postMessage({ ...o, id: d.id }); };
