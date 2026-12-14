#!/usr/bin/env node
// Zählt, wie viele Zeichen die Vertonung der Kommentar-Texte kostet – genau so, wie vertone-lokal.mjs die Clips bildet:
// Zeilen ohne Sprecher sagen beide, „ | “ trennt Clips, Platzhalter allein ({farbe}, {p}) kosten nichts, mitten im Satz
// wird der Satz je Farbe (und Prozentzahl) einzeln vertont. Gezählt wird der Text, der an die Stimme geht (Zahlen als Wort).
//
//   node werkzeug/kommentar/zeichen.mjs                          alle Texte (kommentar/)
//   node werkzeug/kommentar/zeichen.mjs kommentar/auswahl-24k     die kleine Auswahl
//   … --ziel 24000   zeigt dazu, wie viel vom Budget übrig ist
import { resolve } from 'node:path';
import { alleDaten } from './umwandeln.mjs';
import { PROZENTE, FARBEN } from '../../src/saetze.js';
import { fuelle, istVorlage } from '../../src/regie.js';

const arg = process.argv.slice(2);
const zi = arg.indexOf('--ziel');
const ziel = zi >= 0 ? +arg[zi + 1] : 0;
const ordner = arg.find((a, i) => !a.startsWith('--') && !(zi >= 0 && i === zi + 1));

const EINER = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
  'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const zahlwort = (n) => {
  if (n < 20) return EINER[n];
  if (n < 100) return (n % 10 ? (n % 10 === 1 ? 'ein' : EINER[n % 10]) + 'und' : '') + ZEHNER[Math.floor(n / 10)];
  const h = Math.floor(n / 100), r = n % 100;
  return (h === 1 ? 'ein' : EINER[h]) + 'hundert' + (r ? zahlwort(r) : '');
};
const sprechbar = (t) => t.replace(/(\p{L})\1{3,}/gu, '$1$1$1').replace(/…/g, '...').replace(/\b\d{1,3}\b/g, (z) => zahlwort(+z));

const clips = new Map();   // wer:text → { zeichen, bereich }
const dazu = (wer, text, bereich) => {
  text = text.trim();
  if (!text || /^\{(p|q|farbe)\}$/.test(text)) return;
  if (istVorlage(text)) {
    for (const f of FARBEN) for (const n of /\{[pq]\}/.test(text) ? PROZENTE : [0]) dazu(wer, fuelle(text, f, n, n), bereich);
    return;
  }
  const id = `${wer}:${text}`;
  if (!clips.has(id)) clips.set(id, { wer, zeichen: sprechbar(text).length, bereich });
};

for (const d of alleDaten(ordner ? resolve(ordner) : undefined)) {
  let ereignis = '';
  for (const b of d.bloecke) {
    if (b.ebene === 2) ereignis = b.titel.replace(/\s*\(.*\)\s*$/, '');
    const bereich = `${d.datei.replace(/\.md$/, '')} › ${ereignis}`;
    for (const z of b.zeilen) {
      if (/ \/ [AB]: /.test(z.t) || /^[AB]: .* \/ /.test(z.t)) {
        for (const st of z.t.split(' / ')) {
          const m = /^([AB]): (.*)$/.exec(st.trim());
          if (m) for (const teil of m[2].split(' | ')) dazu(m[1], teil, bereich);
        }
      } else for (const wer of z.s ? [z.s] : ['A', 'B']) for (const teil of z.t.split(' | ')) dazu(wer, teil, bereich);
    }
  }
}

const summe = (l) => l.reduce((s, c) => s + c.zeichen, 0);
const alle = [...clips.values()];
const je = new Map();
for (const c of alle) { const e = je.get(c.bereich) || []; e.push(c); je.set(c.bereich, e); }
let datei = '';
for (const [bereich, l] of [...je].sort()) {
  const [dt] = bereich.split(' › ');
  if (dt !== datei) {
    datei = dt;
    const teil = alle.filter((c) => c.bereich.startsWith(dt + ' '));
    console.log(`\n${dt}: ${summe(teil)} Zeichen, ${teil.length} Clips`);
  }
  console.log(`  ${bereich.split(' › ')[1].padEnd(34)} ${String(summe(l)).padStart(6)}  (${l.length})`);
}
const A = alle.filter((c) => c.wer === 'A'), B = alle.filter((c) => c.wer === 'B');
console.log(`\nKnolle: ${summe(A)} Zeichen, ${A.length} Clips`);
console.log(`Staubi: ${summe(B)} Zeichen, ${B.length} Clips`);
console.log(`Gesamt: ${summe(alle)} Zeichen, ${alle.length} Clips`);
if (ziel) console.log(`Budget ${ziel}: ${ziel - summe(alle) >= 0 ? `${ziel - summe(alle)} übrig` : `${summe(alle) - ziel} zu viel`}`);
