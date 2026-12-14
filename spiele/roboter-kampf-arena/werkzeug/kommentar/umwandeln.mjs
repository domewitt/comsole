#!/usr/bin/env node
// Wandelt die Kommentar-Texte (kommentar/0*.md) in JSON und zurück – für den Editor-Artefakt.
//
//   node werkzeug/kommentar/umwandeln.mjs --json            schreibt die Daten als JSON nach stdout
//   node werkzeug/kommentar/umwandeln.mjs --md DATEI.json   schreibt die .md-Dateien aus dem JSON neu
//   node werkzeug/kommentar/umwandeln.mjs --aus-html SEITE.html   wie --md, liest das JSON aus der gespeicherten Editor-Seite
//
// Datenform: [{ datei, titel, intro: [text], bloecke: [{ ebene, titel, notiz: [text], zeilen: [{ t, s, alt, neu }] }] }]
//   s = 'A' | 'B' | '' (beide), alt = alter Dome-Spruch (★), neu = im Editor hinzugefügt (✎)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORDNER = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'kommentar');
const dateien = (ordner) => readdirSync(ordner).filter((f) => /^0[1-9].*\.md$/.test(f)).sort();
const DATEIEN = dateien(ORDNER);

export function lies(datei, text) {
  const out = { datei, titel: '', intro: [], bloecke: [] };
  let block = null;
  for (const roh of text.split('\n')) {
    const z = roh.trimEnd();
    let m;
    if ((m = z.match(/^# (.+)/))) { out.titel = m[1]; continue; }
    if ((m = z.match(/^(#{2,4}) (.+)/))) { block = { ebene: m[1].length, titel: m[2], notiz: [], zeilen: [] }; out.bloecke.push(block); continue; }
    if (z === '---' || z === '') continue;
    if ((m = z.match(/^- (.*)$/)) && block) {
      let t = m[1], s = '', alt = false, neu = false;
      if (/ ★$/.test(t)) { alt = true; t = t.slice(0, -2); }
      if (/ ✎$/.test(t)) { neu = true; t = t.slice(0, -2); }
      // Ketten und Plaudereien behalten ihre Sprecher im Text; nur ein einzelnes führendes A:/B: wird zum Sprecher
      if ((m = t.match(/^([AB]): (.*)$/)) && !/ \/ [AB]: /.test(t)) { s = m[1]; t = m[2]; }
      block.zeilen.push({ t, s, alt, neu });
      continue;
    }
    (block ? block.notiz : out.intro).push(z);
  }
  return out;
}

export function schreib(d) {
  const teile = [`# ${d.titel}`, ''];
  if (d.intro.length) teile.push(...d.intro, '');
  for (const b of d.bloecke) {
    if (b.ebene === 2) teile.push('---', '');
    teile.push(`${'#'.repeat(b.ebene)} ${b.titel}`);
    if (b.notiz.length) teile.push(...b.notiz);
    for (const z of b.zeilen) {
      const t = (z.t || '').trim();
      if (!t) continue;
      teile.push(`- ${z.s ? z.s + ': ' : ''}${t}${z.alt ? ' ★' : ''}${z.neu ? ' ✎' : ''}`);
    }
    teile.push('');
  }
  return teile.join('\n').replace(/\n{3,}/g, '\n\n');
}

// Nur als Kommandozeilen-Werkzeug aktiv – beim Importieren (z. B. aus vertone-lokal.mjs) passiert hier nichts
// ordner: anderer Textordner, z. B. die kleine Auswahl kommentar/auswahl-24k (Standard: kommentar/)
export const alleDaten = (ordner = ORDNER) => dateien(ordner).map((f) => lies(f, readFileSync(join(ordner, f), 'utf8')));
const direkt = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
const arg = direkt ? process.argv.slice(2) : [];
if (arg[0] === '--json') {
  const daten = DATEIEN.map((f) => lies(f, readFileSync(join(ORDNER, f), 'utf8')));
  process.stdout.write(JSON.stringify(daten));
} else if (arg[0] === '--md' || arg[0] === '--aus-html') {
  let roh = readFileSync(arg[1], 'utf8');
  if (arg[0] === '--aus-html') {
    const m = roh.match(/<script type="application\/json" id="daten">([\s\S]*?)<\/script>/);
    if (!m) throw new Error('Keine Daten in der Seite gefunden');
    roh = m[1];
  }
  for (const d of JSON.parse(roh)) writeFileSync(join(ORDNER, d.datei), schreib(d));
  console.log('geschrieben:', ORDNER);
} else if (arg.length) {
  console.error('Unbekannter Aufruf, siehe Kopf der Datei');
  process.exit(1);
}
