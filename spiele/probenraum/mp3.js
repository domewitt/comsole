/* Arbeiter: eine Spur als MP3 packen (LAME, siehe lame.LIZENZ.txt). Bekommt { l, r, kbps } als Float32, gibt { fertig: Uint8Array } zurück. */
'use strict';
importScripts('lame.min.js');
onmessage = ({ data: { l, r, kbps } }) => {
  const N = 1152 * 40, enc = new lamejs.Mp3Encoder(2, 44100, kbps), teile = [], zu = (x, a, b) => { const y = new Int16Array(b - a); for (let i = a; i < b; i++) y[i - a] = Math.max(-1, Math.min(1, x[i])) * 32767; return y; };
  let n = 0; const dazu = (x) => { if (x.length) { teile.push(new Uint8Array(x)); n += x.length; } };
  for (let i = 0; i < l.length; i += N) { const b = Math.min(l.length, i + N); dazu(enc.encodeBuffer(zu(l, i, b), zu(r, i, b))); if ((i / N) % 16 === 0) postMessage({ anteil: i / l.length }); }
  dazu(enc.flush()); const aus = new Uint8Array(n); let o = 0; for (const t of teile) { aus.set(t, o); o += t.length; } postMessage({ fertig: aus }, [aus.buffer]);
};
