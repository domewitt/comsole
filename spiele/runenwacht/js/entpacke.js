// Entpackt einen rohen Deflate-Strom (RFC 1951). Selbst geschrieben statt DecompressionStream,
// damit die Modelle auch in älteren Browsern (etwa auf Konsolen) laden.
const LAENGE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LBITS = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const ABSTAND = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const ABITS = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const FOLGE = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

/** Huffman-Tabelle: unter jedem 15-Bit-Wert (von hinten gelesen) stehen Zeichen und Codelänge. */
function baum(laengen) {
  const max = Math.max(1, ...laengen), zahl = new Array(max + 1).fill(0), naechst = [0, 0], tafel = new Uint32Array(1 << max);
  for (const l of laengen) if (l) zahl[l]++;
  for (let l = 1, code = 0; l <= max; l++) { code = (code + (zahl[l - 1] || 0)) << 1; naechst[l] = code; }
  laengen.forEach((l, zeichen) => {
    if (!l) return;
    let code = naechst[l]++, um = 0; for (let i = 0; i < l; i++) { um = (um << 1) | (code & 1); code >>= 1; }
    for (let i = um; i < 1 << max; i += 1 << l) tafel[i] = (zeichen << 4) | l;
  });
  return { tafel, maske: (1 << max) - 1 };
}

/** daten: gepackte Bytes, groesse: Länge des Ergebnisses. */
export function entpacke(daten, groesse) {
  const aus = new Uint8Array(groesse);
  let ein = 0, puffer = 0, voll = 0, n = 0;
  const fuelle = (k) => { while (voll < k) { puffer |= (daten[ein++] || 0) << voll; voll += 8; } };
  const bits = (k) => { fuelle(k); const w = puffer & ((1 << k) - 1); puffer >>>= k; voll -= k; return w; };
  const zeichen = (b) => { fuelle(15); const e = b.tafel[puffer & b.maske], l = e & 15; puffer >>>= l; voll -= l; return e >> 4; };
  let fest = null, ende = 0;
  while (!ende) {
    ende = bits(1); const art = bits(2);
    if (art === 0) { // unverpackt
      bits(voll & 7); const len = bits(16); bits(16);
      for (let i = 0; i < len; i++) aus[n++] = bits(8);
      continue;
    }
    let lit, weit;
    if (art === 1) {
      fest ??= [baum(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))), baum(new Array(30).fill(5))];
      [lit, weit] = fest;
    } else {
      const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4, kurz = new Array(19).fill(0);
      for (let i = 0; i < hclen; i++) kurz[FOLGE[i]] = bits(3);
      const k = baum(kurz), l = [];
      while (l.length < hlit + hdist) {
        const z = zeichen(k);
        if (z < 16) l.push(z);
        else { const wert = z === 16 ? l[l.length - 1] : 0; let mal = z === 16 ? 3 + bits(2) : z === 17 ? 3 + bits(3) : 11 + bits(7); while (mal--) l.push(wert); }
      }
      lit = baum(l.slice(0, hlit)); weit = baum(l.slice(hlit));
    }
    for (;;) {
      const z = zeichen(lit);
      if (z < 256) { aus[n++] = z; continue; }
      if (z === 256) break;
      const len = LAENGE[z - 257] + bits(LBITS[z - 257]), d = zeichen(weit), zurueck = ABSTAND[d] + bits(ABITS[d]);
      for (let i = 0; i < len; i++, n++) aus[n] = aus[n - zurueck];
    }
  }
  if (n !== groesse) throw new Error(`Modelle beschädigt: ${n} statt ${groesse} Bytes`);
  return aus;
}
