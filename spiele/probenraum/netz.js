/* Probenraum: ein Arbeiter, der die kleinen Netze (Takt, Akkorde) im Hintergrund rechnet. Davon laufen mehrere nebeneinander,
   damit ein Song in Sekunden gehört ist und die Seite dabei flüssig bleibt. Verteilt wird in trenner.js (Netze). */
'use strict';
importScripts('ort.webgpu.min.js');
const sitzungen = {};
onmessage = async (e) => {
  const d = e.data;
  try {
    if (d.wasm) { ort.env.wasm.wasmPaths = new URL('./', location.href).href; ort.env.wasm.wasmBinary = d.wasm; ort.env.wasm.numThreads = 1; return postMessage({ id: d.id }); }
    if (d.modell) { const s = sitzungen[d.netz] = await ort.InferenceSession.create(d.modell, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); return postMessage({ id: d.id, ein: s.inputNames, aus: s.outputNames }); }
    const s = sitzungen[d.netz], r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', d.daten, d.form) }), aus = {}, weg = [];
    for (const k of s.outputNames) { const x = new Float32Array(r[k].data); aus[k] = { data: x }; weg.push(x.buffer); r[k].dispose?.(); }
    postMessage({ id: d.id, aus }, weg);
  } catch (x) { postMessage({ id: d.id, fehler: String(x && x.message || x) }); }
};
