/* Aus dem Probenraum, für Handshake angepasst: gibt die Spuren mit 16 Bit zurück (halber Speicher).
   Der große Arbeiter. Zerlegt einen Song in vier Spuren oder legt den Text an, ohne die Seite anzuhalten. */
'use strict';
self.window = self; const ADRESSE = new URLSearchParams(location.search);
importScripts('ort.webgpu.min.js', 'trenner.js');
onmessage = async (e) => {
  const d = e.data, melde = (...m) => postMessage({ melde: m });
  try {
    if (d.trenne) { const s = await Trenner.trenne(d.trenne[0], d.trenne[1], melde); const aus = s.map((p) => { const x = verschraenke(p[0], p[1]); p.length = 0; return x; }); postMessage({ fertig: aus }, aus.map((x) => x.buffer)); }
    if (d.text) {
      importScripts('liedohr.js'); await ORT.laden(); const da = {}, namen = Object.keys(TEXTMODELL), summe = namen.reduce((a, n) => a + TEXTMODELL[n].groesse, 0);
      await Liedohr.lade((name) => holeModellDatei(name, (x) => { da[name] = x * TEXTMODELL[name].groesse; melde('laden', Object.values(da).reduce((a, b) => a + b, 0) / summe); }), {});
      postMessage({ fertig: await Liedohr.ausrichten(d.text, d.zeilen, d.sprache, melde, { rate: d.rate }) });
    }
  } catch (x) { postMessage({ fehler: String(x && x.message || x) }); }
};
if (!('gpu' in navigator)) postMessage({ ohneGpu: true });
