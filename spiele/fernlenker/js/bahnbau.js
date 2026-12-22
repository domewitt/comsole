// Bahnbau: Jeder Streckenabschnitt weiß, worauf er liegt, und wird aus den Dingen dieses Orts gebaut.
// Auf Tisch, Boden und Sofa bleibt die Fläche selbst die Fahrbahn (Kreide, Klebeband, Decke liegen darauf). In der Luft trägt eine
// Brücke aus Büchern, Brettern, Seifen oder Eis, auf Stützen aus gestapelten Dingen. Was begrenzt, kommt aus demselben Zimmer.
// Die Zuordnung steht in BAHNEN: je Strecke und Möbel (raum.orte) ein Abschnitt mit belag, innen, aussen, saum, kurb.
import * as THREE from 'three';
import { MUSTER, musterMaterial } from './muster.js';
import { DINGE, SAEULEN, BOEGEN } from './dinge.js';
Object.assign(DINGE, Object.fromEntries(Object.entries(BOEGEN).map(([n, f]) => ['bogen_' + n, f])));
import { zufallsquelle } from './textur.js';

const LUFT = 0.35, KIES = 7.6, WAND = 1.5;
// ---------- Netz: sammelt Flächen mit Eckpunkt-Material (muster.js) ----------
const FARBEN = new Map(), linear = (f) => { if (!FARBEN.has(f)) { const c = new THREE.Color(f); FARBEN.set(f, [c.r, c.g, c.b]); } return FARBEN.get(f); };
export const FEIN = { frottee: 3.2, koernig: 2.4, schwamm: 2.6, ringel: 1.7 }; // Muster, die für ganze Möbel gemacht sind, hier kleiner
const stil = (farbe, o = {}) => ({ a: linear(farbe), b: linear(o.f2 || farbe), w: [(o.rauh ?? 0.7) * 255, (o.metall ?? 0) * 255, o.mu ? MUSTER.indexOf(o.mu) : 0, (o.licht ?? 0) * 255], laengs: o.laengs, k: FEIN[o.mu] || 1 });
class Netz {
  constructor() { this.p = []; this.n = []; this.r = []; this.f = []; this.g = []; this.w = []; this.i = []; }
  e(x, y, z, nx, ny, nz, rx, ry, rz, s, d = 1) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.r.push(rx * s.k, s.k === 1 || ry > 1.5 || s.w[2] === 9 ? ry * s.k : ry, rz * s.k); this.f.push(s.a[0] * d, s.a[1] * d, s.a[2] * d); this.g.push(s.b[0] * d, s.b[1] * d, s.b[2] * d); this.w.push(...s.w); return this.p.length / 3 - 1; }
  // Umlauf jedes Dreiecks nach seinen Normalen richten: Wer spiegelbildlich baut (linke und rechte Bande), bekäme sonst eine dunkle Seite
  richten() {
    const { p, n, i } = this; for (let k = 0; k < i.length; k += 3) { const a = i[k] * 3, b = i[k + 1] * 3, c = i[k + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      if ((uy * vz - uz * vy) * (n[a] + n[b] + n[c]) + (uz * vx - ux * vz) * (n[a + 1] + n[b + 1] + n[c + 1]) + (ux * vy - uy * vx) * (n[a + 2] + n[b + 2] + n[c + 2]) < 0) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; } }
  }
  // In Blöcke von 100 Einheiten zerlegt: Was nicht im Bild ist, wird nicht gezeichnet
  bloecke(teilVon = null) {
    this.richten(); const { p, i } = this, B = new Map(), f16 = (l, a) => { const o = new Uint16Array(l.length * 3); l.forEach((v, n) => { for (let c = 0; c < 3; c++) o[n * 3 + c] = Math.min(1, a[v * 3 + c]) * 65535; }); return o; };
    let teil = 0, vor = -9; for (let k = 0; k < i.length; k += 3) { const a = i[k] * 3;
      if (teilVon) { // die zwei Dreiecke eines Vierecks bleiben zusammen, sonst wird die Kante zackig
        const T = [i[k], i[k + 1], i[k + 2]], U = [i[k + 3], i[k + 4], i[k + 5]]; if (vor !== k - 3) { const paar = T.filter((v) => U.includes(v)).length === 2, l = paar ? [...new Set([...T, ...U])] : T; let x = 0, y = 0, z = 0; for (const v of l) { x += p[v * 3]; y += p[v * 3 + 1]; z += p[v * 3 + 2]; } teil = teilVon(x / l.length, y / l.length, z / l.length); vor = paar ? k : -9; } else vor = -9; }
      const t = teilVon && this.fest?.find((e) => k >= e[0] && k < e[1])?.[2] || teil, n = t ? 'T' + t : Math.floor(p[a] / 100) + ',' + Math.floor(p[a + 2] / 100); if (!B.has(n)) B.set(n, []); B.get(n).push(i[k], i[k + 1], i[k + 2]); }
    return [...B].map(([name, I]) => { const neu = new Map(), l = [], ix = I.map((v) => { if (!neu.has(v)) { neu.set(v, l.length); l.push(v); } return neu.get(v); }), g = new THREE.BufferGeometry(), f32 = (a) => { const o = new Float32Array(l.length * 3); l.forEach((v, n) => { o[n * 3] = a[v * 3]; o[n * 3 + 1] = a[v * 3 + 1]; o[n * 3 + 2] = a[v * 3 + 2]; }); return new THREE.BufferAttribute(o, 3); }, w = new Uint8Array(l.length * 4); l.forEach((v, n) => { for (let c = 0; c < 4; c++) w[n * 4 + c] = this.w[v * 4 + c]; });
      g.setAttribute('position', f32(p)); g.setAttribute('normal', f32(this.n)); g.setAttribute('ruhe', f32(this.r)); g.setAttribute('color', new THREE.BufferAttribute(f16(l, this.f), 3, true)); g.setAttribute('farbe2', new THREE.BufferAttribute(f16(l, this.g), 3, true)); g.setAttribute('werte', new THREE.BufferAttribute(w, 4, true)); g.setIndex(ix); g.userData.teil = name[0] === 'T' ? +name.slice(1) : 0; return g; });
  }
}

// ---------- Worauf liegt die Bahn? ----------
const AUFLAGE = { matte: 0.42, puzzlematte: 0.38, strassenteppich: 0.33, dusche: 0.27, esstisch: 0.24, terrasse: 0.1 };
export function zonen(st) {
  const { N, P, raum, def } = st, orte = raum.orte || [], z = new Array(N);
  for (let i = 0; i < N; i++) { const p = P[i], y = p.y - (def.teppich ? 0.33 : LUFT); let b = null;
    for (const [id, x, zz, br, t, h] of orte) if (Math.abs(p.x - x) < br / 2 && Math.abs(p.z - zz) < t / 2 && Math.abs(y - h) < 0.14 && (!b || h > b[1])) b = [id, h];
    z[i] = def.teppich ? 'strassenteppich' : b ? b[0] : y < 0.14 ? 'boden' : 'luft'; }
  // Splitter glätten: kurze Stücke bekommen den Nachbarn
  for (const min of [3, 5]) for (let i = 0; i < N; i++) { if (z[i] === z[(i - 1 + N) % N]) continue; let n = 1; while (n < N && z[(i + n) % N] === z[i]) n++; if (n < min && z[i] !== 'luft') { const v = z[(i - 1 + N) % N]; for (let k = 0; k < n; k++) z[(i + k) % N] = v; } }
  if (!def.teppich) { const hub = z.map((o) => (o === 'luft' ? LUFT : AUFLAGE[o] ?? 0.1)); for (let i = 0; i < N; i++) { let s = 0; for (let k = -2; k <= 2; k++) s = Math.max(s, hub[(i + k + N) % N] - Math.abs(k) * 0.07); P[i].y += s - LUFT; } }
  st.zone = z; let dreh = 0; for (const k of st.kruemmung) dreh += k; st.innen = dreh > 0 ? 1 : -1; // Seite (R), an der das Innere der Runde liegt
  const l = []; let a = 0; while (a < N && z[a] === z[(a - 1 + N) % N]) a++; if (a === N) return (st.abschnitte = [{ zone: z[0], von: 0, bis: N - 1, rund: true }]);
  for (let k = 0; k < N;) { const von = a + k; let n = 1; while (k + n < N && z[(von + n) % N] === z[von % N]) n++; l.push({ zone: z[von % N], von, bis: von + n - 1 }); k += n; }
  return (st.abschnitte = l);
}

// ---------- Stiltabelle ----------
const ROT = ['#d8382c', '#f6f1e6'], BLAU = ['#2f7fd1', '#f6f1e6'], GELB = ['#f2b92c', '#2a2a2e'], GRUEN = ['#3f9a4a', '#f6f1e6'];
const HOLZBRETT = { farbe: '#c08a50', f2: '#8e5a2c', holm: '#7a4e28' };
export const BAHNEN = {
  // ----- Garten -----
  'garten/teichoval': { tunnel: 'weide', stuetze: 'holzpfahl', auf: { belag: ['platten'], innen: ['schilf', 'moosstein', 'kiesel', 'kiesel', 'moosstein'], aussen: ['kiesel', 'kiesel', 'moosstein'], saum: ['gras', 'gras', 'gaenseblume', 'gras', 'pilz'] }, luft: { belag: ['bretter', HOLZBRETT], innen: 'seil', aussen: 'seil', kurb: ROT } },
  'garten/terrassenkart': { auf: { belag: ['kreide', '#ffffff'], innen: ['topf', 'kaktus', 'topfblume', 'topf'], aussen: 'schlauch', kurb: ROT }, luft: { belag: ['bretter', { farbe: '#d2a062', f2: '#a8723a', holm: '#7a4e28' }], innen: 'seil', aussen: 'schlauch', kurb: ROT } },
  'garten/rasengp': { stuetze: 'holzpfahl', auf: { belag: ['pfad'], innen: ['palisade'], aussen: ['palisade'], saum: ['gras', 'gras', 'gaenseblume', 'gras'], kurb: ROT }, luft: { belag: ['bretter', HOLZBRETT], innen: 'seil', aussen: 'seil', kurb: ROT } },
  'garten/hochbeetberg': { stuetze: 'bambus', auf: { belag: ['pfad', '#a58a62', '#6d5534'], innen: ['radieschen', 'radieschen', 'moehre', 'moehre', 'pilz'], aussen: ['kiesel', 'kiesel', 'moosstein', 'schildchen'], saum: ['gras', 'gras', 'gaenseblume'], kurb: GRUEN }, hochbeet: { belag: ['bretter', { farbe: '#b98a58', f2: '#8e6034', laenge: 1.5, flach: 1 }], innen: ['moehre', 'moehre', 'radieschen', 'schildchen'], aussen: ['radieschen', 'moehre', 'schildchen', 'radieschen'] }, luft: { belag: ['bretter', { farbe: '#cfb260', f2: '#a08436', holm: '#8a7434', laenge: 0.8 }], innen: 'bambus', aussen: 'bambus', kurb: GRUEN } },
  'garten/tischflug': { stuetze: 'bambus', auf: { belag: ['decke', '#d8443a', '#fbf3e2'], innen: ['korken', 'zuckerklein'], aussen: ['klammer'] }, luft: { belag: ['latten', { farbe: '#e2bb80', f2: '#c08e50' }], innen: ['klammer'], aussen: ['klammer'], kurb: BLAU } },
  // ----- Wohnzimmer -----
  'wohnzimmer/couchtischoval': { tunnel: 'buch', stuetze: 'buecher', auf: { belag: ['klebeband', '#f2e2b0'], innen: 'kordel', aussen: ['domino'], kurb: ROT }, luft: { belag: ['zeitschriften'], innen: ['domino'], aussen: ['domino'] } },
  'wohnzimmer/stuhlbeinkart': { stuetze: 'buecher', auf: { belag: ['klebeband', '#58a7d8'], innen: ['knopf', 'knopf', 'figur', 'knopf'], aussen: ['buch'], kurb: BLAU }, luft: { belag: ['zeitschriften'], innen: ['knopf'], aussen: ['buch'] } },
  'wohnzimmer/sofaring': { stuetze: 'buecher', auf: { belag: ['klebeband', '#f0a65a'], innen: ['figur'], aussen: ['buch'], kurb: GELB }, sofa: { belag: ['steppdecke', '#c8503c', '#e6b04a'], innen: ['knopf'], aussen: 'kissenrolle' }, arm: { belag: ['steppdecke', '#c8503c', '#e6b04a'], innen: ['knopf'], aussen: ['knopf'] }, couchtisch: { belag: ['zeitschriften', { flach: 1 }], innen: ['figur'], aussen: ['domino'] }, lowboard: { belag: ['lineal'], innen: ['figur'], aussen: ['vhs'] }, luft: { belag: ['buecher'], innen: ['figur', 'figur', 'figur', 'turm'], aussen: ['domino'], kurb: null } },
  'wohnzimmer/esstischberg': { stuetze: 'garnrollen', auf: { belag: ['klebeband', '#8fc27a'], innen: ['bauer', 'bauer', 'bauer', 'turm'], aussen: ['bauer', 'bauer', 'bauer', 'turm'], kurb: ROT }, esstisch: { belag: ['decke', '#7f9fb8', '#f3ecdc'], innen: ['kerze', 'korken', 'korken', 'korken'], aussen: ['gabel', 'loeffel'], ersatz: 'korken' }, fensterbank: { belag: ['marmor', '#f1ede6', '#8f8a86'], innen: ['kerze', 'kiesel', 'kiesel'], aussen: ['kerze', 'kiesel', 'kiesel'] }, luft: { belag: ['schienen'], innen: ['zaun'], aussen: ['zaun'] } },
  'wohnzimmer/fernsehabend': { tunnel: 'kino', stuetze: 'vhs', auf: { belag: ['film'], innen: ['vhs'], aussen: 'lichterkette' }, luft: { belag: ['film', { holm: '#1a1a1e' }], innen: ['vhs'], aussen: 'lichterkette' } },
  // ----- Küche -----
  'kueche/inseloval': { tunnel: 'gitter', stuetze: 'dosen', auf: { belag: ['mehl'], innen: ['zucker', 'zuckerklein'], aussen: ['dose'], kurb: ROT, saum: ['nudel', 'erbse', 'erbse'] }, luft: { belag: ['schneidebretter'], innen: ['zuckerklein'], aussen: ['dose'] } },
  'kueche/arbeitsplatte': { tunnel: 'gitter', stuetze: 'dosen', auf: { belag: ['kreide', '#fffdf6'], innen: ['gabel', 'loeffel'], ersatz: 'zuckerklein', aussen: ['gewuerz'], kurb: ROT, saum: ['erbse', 'nudel'] }, insel: { belag: ['mehl'], innen: ['zucker', 'zuckerklein'], aussen: ['rigatoni'], kurb: ROT, saum: ['nudel', 'erbse'] }, luft: { belag: ['schneidebretter'], innen: ['korken'], aussen: ['korken'], kurb: ROT } },
  'kueche/fliesenkart': { stuetze: 'dosen', auf: { belag: ['klebeband', '#e2483c'], innen: ['rigatoni'], aussen: ['dose'], kurb: ROT, saum: ['nudel', 'erbse'] }, luft: { belag: ['schneidebretter'], innen: ['rigatoni'], aussen: ['dose'], kurb: ROT } },
  'kueche/esstischberg': { stuetze: 'joghurt', auf: { belag: ['klebeband', '#f0c040'], innen: ['zimt'], aussen: ['dose', 'dose', 'ei'], kurb: GELB, saum: ['erbse'] }, stuhl: { belag: ['steppdecke', '#7fae8c', '#f0d9a0'], innen: ['korken'], aussen: ['korken'] }, esstisch: { belag: ['decke', '#e0574a', '#fbf4e4'], innen: ['ei', 'zuckerklein', 'zuckerklein'], aussen: ['loeffel', 'gabel'], ersatz: 'zuckerklein' }, luft: { belag: ['knaecke'], innen: ['zimt'], aussen: ['zimt'] } },
  'kueche/kuehlschrank': { stuetze: 'eis', grip: { luft: 0.8, kuehlfach: 0.74 }, auf: { belag: ['schneespur'], innen: ['eisklein'], aussen: 'schnee', kurb: BLAU }, kuehlfach: { belag: ['eis'], innen: ['eisklein', 'eiswuerfel'], aussen: 'schnee' }, luft: { belag: ['eis', { zapfen: 1 }], innen: ['eisklein', 'eisklein', 'eiswuerfel'], aussen: 'schnee' } },
  // ----- Spielzimmer -----
  'spielzimmer/stadion': { tunnel: 'klotz', stuetze: 'bausteine', auf: { belag: ['bauplatte', ['#7f8790', '#8a929b']], innen: ['baustein'], aussen: ['bausteinhoch', 'baustein'], kurb: ROT }, luft: { belag: ['bauplatte', ['#7f8790', '#8a929b']], innen: ['baustein'], aussen: ['baustein'], kurb: ROT } },
  'spielzimmer/teppichkart': { tunnel: 'galerie', auf: { belag: [null], innen: 'leitplanke', aussen: 'leitplanke', saum: ['reifen', 'pylon'], saumNurKurve: 1 } },
  'spielzimmer/puzzlegp': { tunnel: 'klotz', stuetze: 'bausteine', auf: { belag: ['puzzle'], innen: ['klotz'], aussen: ['wachsmaler'], kurb: null, saum: ['steinchen', 'murmelklein'] }, luft: { belag: ['puzzle', { holm: '#3f6fb0' }], innen: ['klotz'], aussen: ['wachsmaler'] } },
  'spielzimmer/murmelberg': { stuetze: 'murmelturm', auf: { belag: ['lineal'], innen: ['murmel'], aussen: ['buntstift'] }, luft: { belag: ['rinne'], innen: 'holzrand', aussen: 'holzrand' } },
  'spielzimmer/hochbettexpress': { stuetze: 'kloetze', auf: { belag: ['klebeband', '#f08a24'], innen: ['klotz'], aussen: ['buntstift'], kurb: ROT, saum: ['steinchen', 'murmelklein'] }, trampolin: { belag: ['kreide', '#ffd23f'], innen: ['reifen'], aussen: ['reifen'] }, truhe: { belag: ['steppdecke', '#4f8fc8', '#f3d06a'], innen: ['klotz'], aussen: ['buntstift'] }, hochbett: { belag: ['steppdecke', '#4f8fc8', '#f3d06a'], innen: 'kissenrolle', aussen: 'kissenrolle' }, luft: { belag: ['schienen'], innen: ['buntstift'], aussen: ['buntstift'] } },
  // ----- Bad -----
  'bad/wannenrandoval': { tunnel: 'gitter', stuetze: 'klorollen', auf: { belag: ['nass'], innen: ['schaum'], aussen: ['shampoo', 'seife', 'ente', 'seife', 'muschel', 'shampoo', 'creme'], kurb: BLAU }, luft: { belag: ['seifen'], innen: ['schaum'], aussen: ['seife'], kurb: null } },
  'bad/fliesenkart': { tunnel: 'nudel', stuetze: 'klorollen', auf: { belag: ['nass'], innen: 'zahnpasta', aussen: ['handtuch'], kurb: BLAU }, luft: { belag: ['matten'], innen: 'zahnpasta', aussen: ['handtuch'] } },
  'bad/mattenring': { stuetze: 'klorollen', auf: { belag: ['matten', { flach: 1 }], innen: ['schwamm'], aussen: 'poolnudel' }, luft: { belag: ['matten'], innen: ['schwamm'], aussen: 'poolnudel' } },
  'bad/waschtischberg': { stuetze: 'kupfer', auf: { belag: ['nass'], innen: ['creme'], aussen: ['watte'], kurb: ROT }, waschtisch: { belag: ['marmor', '#f4f1ec', '#9aa0a6'], innen: ['creme', 'badekugel'], aussen: ['buerste', 'seife'], ersatz: 'seife', kurb: null }, luft: { belag: ['rost'], innen: ['watte'], aussen: ['watte'], kurb: null } },
  'bad/duschacht': { stuetze: 'shampoo', auf: { belag: ['nass'], innen: ['badekugel'], aussen: 'duschschlauch', kurb: BLAU }, dusche: { belag: ['platten', '#6f7f86', '#4f6a5c'], innen: ['kiesel'], aussen: 'duschschlauch' }, luft: { belag: ['seifen'], innen: ['badekugel'], aussen: 'duschschlauch' } },
};
// Was die Reifen aufwirbeln und welche Spur sie ziehen: [Staub, Spur, Deckung der Spur]
const SPUR = { platten: ['#cfc6b0', '#3c3a34', 0.4], pfad: ['#9a7a55', '#3a2a1a', 0.5], bretter: ['#c8a070', '#3a2410', 0.4], mehl: ['#ffffff', '#8a6a48', 0.5], eis: ['#ffffff', '#ffffff', 0.55], schneespur: ['#ffffff', '#7fb4d6', 0.5], nass: ['#dff4fb', '#4a7482', 0.3], seifen: ['#ffffff', '#7a8aa0', 0.25], matten: ['#f3e6ee', '#5a4a66', 0.3], film: ['#5a5a70', '#050506', 0.6], decke: ['#fbf3e2', '#5a3a30', 0.35], puzzle: ['#e8e0f0', '#2a2440', 0.35], bauplatte: ['#c8ccd2', '#141416', 0.45] };
export const spurVon = (st, i = -1) => { const b = st.bau && (i < 0 ? st.bau.auf : stilVon(st.bau, st.zone[i])); return st.def.teppich ? ['#8a8a94', '#0c0c0e', 0.5] : SPUR[b?.belag?.[0]] || ['#d9c4a0', '#2e2014', 0.4]; };
// Name des Belags unter dem Auto (für das Reifengeräusch)
export const belagVon = (st, i) => (st.bau && stilVon(st.bau, st.zone[i])?.belag?.[0]) || (st.def.teppich ? 'klebeband' : '');
const stilVon = (b, zone) => b[zone] || b[zone.replace(/(links|rechts|\d+)$/, '')] || (zone === 'luft' ? b.luft : b.auf) || b.auf;

// Kleinkram am Rand: liegt außerhalb der Bande
const SAUM = {
  gras: { a: 0.8, breit: 2.2 }, gaenseblume: { a: 1.6, breit: 2.4 }, pilz: { a: 2.5, breit: 2 }, nudel: { a: 3.4, breit: 2.2 }, erbse: { a: 2.6, breit: 2.6 }, steinchen: { a: 4.5, breit: 2.4 }, murmelklein: { a: 5, breit: 2.4 }, reifen: { a: 1.5, breit: 0.2 }, pylon: { a: 3, breit: 0.3 },
};

// ---------- Werkzeug je Strecke ----------
export class Bahnbauer {
  constructor(raum, grafik) { this.raum = raum; this.grafik = grafik; this.lager = new Map(); this.saeulen = new Map(); this.mat = musterMaterial({ side: THREE.DoubleSide }, grafik); this.mat.userData.spiegelt = true; this.mat.envMapIntensity = 0.55; this.linien = []; }
  // Alle Mittellinien des Zimmers, damit nichts auf einer Fahrbahn landet
  frei(x, y, z, mehr = 2.1) { for (const st of this.linien) { const w = (st.breite / 2 + mehr) ** 2; for (let i = 0; i < st.N; i += 2) { const p = st.P[i]; if (Math.abs(p.y - y) < 5 && (p.x - x) ** 2 + (p.z - z) ** 2 < w) return false; } } return true; }
  legen(name, fein, x, y, z, w, o = {}) { const k = name + (fein ? '|1' : '|0'); if (!this.lager.has(k)) this.lager.set(k, []); this.lager.get(k).push([x, y, z, w, o.rx || 0, o.rz || 0, o.g || 1, o.h || 1, o.c || null, o.teil || this.teilBei(x, y, z)]); }
  // Teil: 0 bleibt immer stehen, 1–99 ein Stück der eigenen Hochbahn, ab 100 eine andere Bahn (siehe freiesicht.js)
  teilBei(x, y, z, stuetze) { return this.teil ? this.teil : this.frei1 ? this.frei1.teilVon(x, y, z, stuetze) : 0; }

  strecke(st, fein) {
    const bau = BAHNEN[this.raum.id + '/' + st.def.id]; st.bau = bau; const netz = new Netz(), zz = zufallsquelle(st.N * 13 + st.def.id.length);
    st.gripFeld = null; if (bau.grip) { st.gripFeld = new Float32Array(st.N); for (let i = 0; i < st.N; i++) st.gripFeld[i] = bau.grip[st.zone[i]] ?? 1; for (let r = 0; r < 4; r++) for (let i = 0; i < st.N; i++) st.gripFeld[i] = (st.gripFeld[i] + st.gripFeld[(i + 1) % st.N]) / 2; }
    const kurvig = new Uint8Array(st.N); for (let i = 0; i < st.N; i++) if (Math.abs(st.kruemmung[i]) > 0.28) for (let k = -3; k <= 14; k++) kurvig[(i + k + st.N) % st.N] = 1;
    for (const a of st.abschnitte) {
      const s = stilVon(bau, a.zone), luft = a.zone === 'luft', R = rahmen(st, a), [art, ...arg] = s.belag, B = { st, a, R, netz, zz, fein, luft, bauer: this, halb: st.breite / 2, aussen: st.breite / 2 + WAND + 0.75 };
      if (art) BELAG[art](B, ...arg);
      if (s.kurb) randstein(B, s.kurb, kurvig);
      for (const [seite, wand] of [[st.innen, s.innen], [-st.innen, s.aussen]]) {
        for (const stueck of bandenlinie(st, a, seite)) { if (typeof wand === 'string') STRANG[wand](B, stueck, seite); else dingReihe(B, stueck, wand, s.ersatz); }
        if (s.saum) saum(B, seite, s, kurvig);
      }
      kiesbett(B);
    }
    this.kiesEnden(st, bau, netz, zz, fein);
    tunnel(this, st, bau.tunnel, fein, netz);
    if (st.def.stuetzen?.length) stuetzen(this, st, bau.stuetze || 'holzpfahl', fein, netz);
    const frei = !this.teil && this.frei1?.stuecke.length ? this.frei1 : null;
    for (const g of netz.bloecke(frei && ((x, y, z) => frei.teilVon(x, y, z)))) { const m = new THREE.Mesh(g, this.mat); if (g.userData.teil) frei.stuecke[g.userData.teil - 1].meshes.push(m); m.name = 'bahn'; m.receiveShadow = true; m.castShadow = this.grafik > 0; st.gruppe.add(m); }
  }

  // Wo ein Kiesbett anfängt und aufhört, läuft die Bande quer nach außen
  kiesEnden(st, bau, netz, zz, fein) {
    for (const [f, s] of [[st.kiesFeld.r, 1], [st.kiesFeld.l, -1]]) for (let i = 0; i < st.N; i++) { const j = (i + 1) % st.N; if (f[i] === f[j]) continue; const k = f[i] ? i : j, vor = f[i] ? 1 : -1, p = st.P[k], r = st.R[k], F = st.F[k], a = st.abschnitte.find((x) => (k >= x.von && k <= x.bis) || (k + st.N >= x.von && k + st.N <= x.bis)), S = stilVon(bau, a.zone), wand = s === st.innen ? S.innen : S.aussen;
      const h = st.breite / 2 + WAND + 0.9, l = Array.from({ length: 6 }, (_, n) => { const q = s * (h + ((KIES - 0.4) * n) / 5); return { i: k, x: p.x + r.x * q + F.x * vor * 0.4, y: p.y, z: p.z + r.z * q + F.z * vor * 0.4, ax: F.x * vor, az: F.z * vor, s: ((KIES - 0.4) * n) / 5 }; }), B = { st, a, netz, zz, fein, bauer: this };
      if (typeof wand === 'string') STRANG[wand](B, l, s); else dingReihe(B, l, wand, S.ersatz); }
  }

  // Zum Schluss: alle gesammelten Dinge des Zimmers als Kopien. Je Sorte gibt es eine feine und eine grobe Form; sicht() verteilt die Kopien
  // laufend: nah an der Kamera fein, weiter weg grob, außerhalb des Bilds gar nicht
  fertig(gruppe) {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sk = new THREE.Vector3(), f = new THREE.Color(), sorten = []; let dreiecke = 0;
    for (const [topf, vorrat, fertig] of [[this.lager, DINGE, FERTIG], [this.saeulen, SAEULEN, FERTIG_S]]) for (const name of new Set([...topf.keys()].map((k) => k.split('|')[0]))) {
      const eigen = topf.get(name + '|1') || [], fremd = topf.get(name + '|0') || [], l = [...eigen, ...fremd], n = l.length, form = [1, 0].map((g) => (fertig[name + '|' + g] ||= vorrat[name](g))), d = form[0], mat = new Float32Array(n * 16), farbe = d.c ? new Float32Array(n * 3) : null, kugel = new Float32Array(n * 4), teil = Uint8Array.from(l, (e) => e[9] || 0);
      if (!d.g.boundingSphere) d.g.computeBoundingSphere(); const br = d.g.boundingSphere;
      l.forEach(([x, y, z, w, rx, rz, gr, h, c], i) => { e.set(rx, w, rz, 'YXZ'); q.setFromEuler(e); m4.compose(v.set(x, y, z), q, sk.set(gr, gr * h, gr)); m4.toArray(mat, i * 16); v.copy(br.center).applyMatrix4(m4).toArray(kugel, i * 4); kugel[i * 4 + 3] = br.radius * gr * Math.max(1, h); if (farbe) f.set(c || d.c[0]).toArray(farbe, i * 3); });
      const netz = (geo, platz, wirft) => { if (!platz) return null; const im = new THREE.InstancedMesh(geo.clone(), this.mat, platz); im.name = name; im.frustumCulled = false; im.castShadow = wirft; im.receiveShadow = true; if (farbe) im.setColorAt(0, f.set('#fff')); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); gruppe.add(im); return im; };
      const tf = form[0].g.index.count, tg = form[1].g.index.count, gleich = tf < tg * 1.4; // lohnt sich eine feine Form überhaupt?
      const s = { name, n, eigen: eigen.length, mat, farbe, kugel, teil, klein: name in SAUM, fein: gleich ? null : netz(form[0].g, eigen.length, this.grafik > 0), grob: netz(form[1].g, eigen.length, this.grafik > 0), fremd: netz(form[1].g, fremd.length, this.grafik > 1), wahl: new Uint8Array(n).fill(9) };
      sorten.push(s); this.verteilen(s, (i) => (i >= s.eigen ? 3 : s.fein ? 1 : 2)); dreiecke += (tf * eigen.length + tg * fremd.length) / 3;
    }
    this.dreiecke = dreiecke; this.sorten = sorten; this.lager.clear(); this.saeulen.clear();
  }
  // wahl(i): 0 weg, 1 fein, 2 grob, 3 fremde Bahn. Nur wenn sich etwas ändert, geht es neu an die Grafikkarte
  verteilen(s, wahl) {
    let neu = false; for (let i = 0; i < s.n; i++) { const w = wahl(i); if (w !== s.wahl[i]) { s.wahl[i] = w; neu = true; } } if (!neu) return;
    for (const [im, art] of [[s.fein, 1], [s.grob, 2], [s.fremd, 3]]) { if (!im) continue; const M = im.instanceMatrix, F = im.instanceColor; let k = 0;
      for (let i = 0; i < s.n; i++) { if (s.wahl[i] !== art) continue; for (let j = 0, a = i * 16, b = k * 16; j < 16; j++) M.array[b + j] = s.mat[a + j]; if (F) { F.array[k * 3] = s.farbe[i * 3]; F.array[k * 3 + 1] = s.farbe[i * 3 + 1]; F.array[k * 3 + 2] = s.farbe[i * 3 + 2]; } k++; }
      im.count = k; im.visible = k > 0; M.needsUpdate = true; if (F) F.needsUpdate = true; }
  }
  sicht(kameras, alle = false) {
    if (!this.sorten?.length || !kameras.length) return; const T = 4; this.takt = ((this.takt || 0) + 1) % T; const nah = [0, 40, 70][this.grafik] ?? 70, luft = 13; // Zugabe am Bildrand: Schatten und schnelle Schwenks
    const K = kameras.map((k) => { k.updateMatrixWorld(); return { p: k.position, f: new THREE.Frustum().setFromProjectionMatrix(PM.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)).planes }; });
    const weg = this.frei1?.weg.size ? this.frei1.weg : null; if (this.frei1?.neu) { alle = true; this.frei1.neu = false; }
    this.sorten.forEach((s, nr) => { if (!alle && nr % T !== this.takt) return; const B = s.kugel;
      this.verteilen(s, (i) => { if (weg && s.teil[i] && weg.has(s.teil[i])) return 0; const x = B[i * 4], y = B[i * 4 + 1], z = B[i * 4 + 2], r = B[i * 4 + 3]; let w = 0;
        for (const { p, f } of K) { let drin = true; for (let e = 0; e < 5 && drin; e++) { const E = f[e]; drin = E.normal.x * x + E.normal.y * y + E.normal.z * z + E.constant > -r - luft; } if (!drin) continue;
          const d2 = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2; if (s.klein && d2 > (r * 150) ** 2) continue; if (i >= s.eigen) return 3; if (s.fein && d2 < nah * nah) return 1; w = 2; }
        return w; }); });
  }
}
const PM = new THREE.Matrix4();
const FERTIG = {}, FERTIG_S = {};

// Punkte eines Abschnitts mit fortlaufender Länge; einer mehr als nötig, damit nichts klafft
function rahmen(st, a) {
  const l = []; let s = 0; for (let k = a.von; k <= a.bis + 1; k++) { const i = k % st.N, p = st.P[i], r = st.R[i], f = st.F[i]; if (l.length) { const v = l.at(-1).p; s += Math.hypot(p.x - v.x, p.z - v.z); } const h = st.P[(i - 1 + st.N) % st.N], j = st.P[(i + 1) % st.N], st0 = (j.y - h.y) / Math.max(0.1, Math.hypot(j.x - h.x, j.z - h.z)), n = 1 / Math.hypot(1, st0); l.push({ i, p, r, f, s, nx: -f.x * st0 * n, ny: n, nz: -f.z * st0 * n, st: st0 }); }
  l.lang = s; return l;
}
const bei = (R, s) => { let lo = 0, hi = R.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (R[m].s <= s) lo = m; else hi = m - 1; } const a = R[lo], b = R[lo + 1], t = Math.min(1, Math.max(0, (s - a.s) / Math.max(1e-6, b.s - a.s))), m = (x, y) => x + (y - x) * t; return { x: m(a.p.x, b.p.x), y: m(a.p.y, b.p.y), z: m(a.p.z, b.p.z), rx: m(a.r.x, b.r.x), rz: m(a.r.z, b.r.z), fx: m(a.f.x, b.f.x), fz: m(a.f.z, b.f.z), nx: m(a.nx, b.nx), ny: m(a.ny, b.ny), nz: m(a.nz, b.nz), st: m(a.st, b.st), i: a.i }; };

// Fläche längs der Bahn. spalten: Querabstände (Zahl oder je Punkt), dunkel: Abschattung je Spalte
function flaeche({ R, netz, halb }, spalten, y, S, { dunkel = null, nur = null, versatz = 0, rand = halb } = {}) {
  let alt = null; for (const f of R) { const reihe = spalten.map((q, c) => { const w = typeof q === 'function' ? q(f.i) : q; return netz.e(f.p.x + f.r.x * w, f.p.y + y, f.p.z + f.r.z * w, f.nx, f.ny, f.nz, S.laengs ? f.s + versatz : w, Math.abs(w) / rand, S.laengs ? w : f.s + versatz, S, dunkel ? dunkel[c] : 1); });
    if (alt && (!nur || nur(f.i))) for (let c = 0; c < reihe.length - 1; c++) netz.i.push(alt[c], alt[c + 1], reihe[c], alt[c + 1], reihe[c + 1], reihe[c]); alt = reihe; }
}
// Senkrechte Wand längs der Bahn (Kanten von Brücken)
function kante({ R, netz }, q, y0, y1, S, nur) {
  const w = Math.sign(q); let alt = null; for (const f of R) { const x = f.p.x + f.r.x * q, z = f.p.z + f.r.z * q, a = netz.e(x, f.p.y + y0, z, f.r.x * w, 0, f.r.z * w, x, f.p.y + y0, z, S), b = netz.e(x, f.p.y + y1, z, f.r.x * w, 0, f.r.z * w, x, f.p.y + y1, z, S, 0.6);
    if (alt && (!nur || nur(f.i))) netz.i.push(alt[0], a, alt[1], a, b, alt[1]); alt = [a, b]; }
}
// Quer liegendes Stück (Brett, Buch, Seife) von s0 bis s1, folgt der Kurve als Keil. y: Oberkante, d: Dicke
function keil({ R, netz }, s0, s1, q0, q1, y, d, S, { fase = 0.07, saat = 0, dunkel = 1, unten = false } = {}) {
  const A = bei(R, s0), B = bei(R, s1), l = Math.max(0.05, s1 - s0), fz = Math.min(fase, l * 0.3), fa = fz / l;
  const pt = (t, q, h) => { const m = (k) => A[k] + (B[k] - A[k]) * t; return [m('x') + m('rx') * q, m('y') + h, m('z') + m('rz') * q]; };
  const nx = (A.nx + B.nx) / 2, ny = (A.ny + B.ny) / 2, nz = (A.nz + B.nz) / 2, fx = (A.fx + B.fx) / 2, fzz = (A.fz + B.fz) / 2, rx = (A.rx + B.rx) / 2, rz = (A.rz + B.rz) / 2;
  const E = (t, q, h, a, b, c, dk) => netz.e(...pt(t, q, h), a, b, c, q + saat * 13.7, h, s0 + l * t + saat * 5.1, S, dk);
  const quad = (a, b, c, e) => netz.i.push(a, b, c, b, e, c), f = fz * 0.7;
  // Oberseite mit gefasten Kanten: Die schrägen Streifen fangen das Licht, jedes Brett steht für sich
  const o = [E(fa, q0 + fz, y, nx, ny, nz, dunkel), E(fa, q1 - fz, y, nx, ny, nz, dunkel), E(1 - fa, q0 + fz, y, nx, ny, nz, dunkel), E(1 - fa, q1 - fz, y, nx, ny, nz, dunkel)]; quad(o[0], o[1], o[2], o[3]);
  const seite = (t0, qa, t1, qb, ax, ay, az, ti0, qia, ti1, qib) => { const k = 0.7, a = E(ti0, qia, y, nx * k + ax * k, ny * k, nz * k + az * k, dunkel), b = E(ti1, qib, y, nx * k + ax * k, ny * k, nz * k + az * k, dunkel), c = E(t0, qa, y - f, ax, ay, az, dunkel * 0.92), e = E(t1, qb, y - f, ax, ay, az, dunkel * 0.92), g = E(t0, qa, y - d, ax, ay, az, dunkel * 0.55), h = E(t1, qb, y - d, ax, ay, az, dunkel * 0.55); quad(a, b, c, e); quad(c, e, g, h); };
  seite(0, q0, 0, q1, -fx, 0, -fzz, fa, q0 + fz, fa, q1 - fz); seite(1, q0, 1, q1, fx, 0, fzz, 1 - fa, q0 + fz, 1 - fa, q1 - fz);
  seite(0, q0, 1, q0, -rx, 0, -rz, fa, q0 + fz, 1 - fa, q0 + fz); seite(0, q1, 1, q1, rx, 0, rz, fa, q1 - fz, 1 - fa, q1 - fz);
  if (unten) { const u = [E(0, q0, y - d, 0, -1, 0, 0.5), E(0, q1, y - d, 0, -1, 0, 0.5), E(1, q0, y - d, 0, -1, 0, 0.5), E(1, q1, y - d, 0, -1, 0, 0.5)]; quad(u[0], u[1], u[2], u[3]); }
}
const reihe = (B, laenge, luecke, f) => { const n = Math.max(1, Math.round(B.R.lang / laenge)), l = B.R.lang / n; for (let k = 0; k < n; k++) f(k * l + luecke / 2, (k + 1) * l - luecke / 2, k, n); };
// Kasten längs (Balken unter der Brücke)
function balken({ R, netz }, q, b, y0, y1, S) { let alt = null; for (const f of R) { const e = (w, y, nx, ny, nz, d) => { const x = f.p.x + f.r.x * w, z = f.p.z + f.r.z * w; return netz.e(x, f.p.y + y, z, nx, ny, nz, x, f.p.y + y, z, S, d); }, r = f.r, a = q - b / 2, c = q + b / 2; const l = [e(a, y0, -r.x, 0, -r.z, 0.9), e(a, y1, -r.x, 0, -r.z, 0.6), e(a, y1, 0, -1, 0, 0.5), e(c, y1, 0, -1, 0, 0.5), e(c, y1, r.x, 0, r.z, 0.6), e(c, y0, r.x, 0, r.z, 0.9)]; if (alt) for (const k of [0, 2, 4]) netz.i.push(alt[k], alt[k + 1], l[k], alt[k + 1], l[k + 1], l[k]); alt = l; } }
const holme = (B, farbe, o = {}) => { const S = stil(farbe, { mu: 'latten', f2: o.f2 || farbe, rauh: 0.85, ...o }); for (const q of [-B.halb * 0.72, B.halb * 0.72]) balken(B, q, 1.1, -0.2, -1.5, S); };
// Randlinien und gestrichelte Mitte, direkt auf der Fläche
function linien(B, S, { breit = 0.36, strich = 3, y = 0.02, mitte = true, q = B.halb - 0.5 } = {}) {
  for (const s of [-1, 1]) flaeche(B, [s * (q - breit / 2), s * (q + breit / 2)], y, S);
  if (mitte) for (let s = 1; s < B.R.lang - strich; s += strich * 2.2) streifen(B, s, s + strich, -breit / 2, breit / 2, y, S);
}
function streifen({ R, netz }, s0, s1, q0, q1, y, S, n = 2) { let alt = null; for (let k = 0; k <= n; k++) { const s = s0 + ((s1 - s0) * k) / n, f = bei(R, s), l = [q0, q1].map((q) => netz.e(f.x + f.rx * q, f.y + y, f.z + f.rz * q, f.nx, f.ny, f.nz, q, 0, s, S)); if (alt) netz.i.push(alt[0], alt[1], l[0], alt[1], l[1], l[0]); alt = l; } }
function punkt({ R, netz }, s, q, r, y, S, n = 12, hoch = 0) { const f = bei(R, s), x = f.x + f.rx * q, z = f.z + f.rz * q, m = netz.e(x, f.y + y + hoch, z, 0, 1, 0, q, 0, s, S); let v = null, erst = null; for (let k = 0; k <= n; k++) { const w = (k / n) * Math.PI * 2, dx = Math.cos(w) * r, dz = Math.sin(w) * r, e = netz.e(x + dx, f.y + y + (dx * f.fx + dz * f.fz) * f.st, z + dz, hoch ? Math.cos(w) * 0.6 : 0, 1, hoch ? Math.sin(w) * 0.6 : 0, q + dx, 0, s + dz, S); if (v !== null) netz.i.push(m, e, v); v = e; erst ??= e; } }

// ---------- Beläge ----------
const AO = [0.62, 0.95, 1, 0.95, 0.62];
const quer = (B, w = B.aussen) => [-w, -B.halb, 0, B.halb, w];
const BUCH = ['#8a3a36', '#3d5a78', '#4c6e52', '#b98a48', '#655070', '#41696a', '#a8623e', '#4a4d58'], PASTELL = ['#f6c6d2', '#cfe8c8', '#d8d0f0', '#fbeecb', '#bfe2ea'], PUZZLE = ['#e8776c', '#f2c94c', '#6fb7e0', '#7cc48a', '#b79ae0', '#f3a45c'];
const BELAG = {
  kreide(B, farbe) { linien(B, stil(farbe, { mu: 'kreide', rauh: 1 }), { breit: 0.42 }); },
  klebeband(B, farbe) {
    const S = stil(farbe, { mu: 'band', rauh: 0.55 }), dunkel = stil('#3a3430', { rauh: 1 }); linien(B, S, { breit: 0.62, mitte: false, y: 0.015 });
    for (let s = 1.5; s < B.R.lang - 3; s += 6.4) streifen(B, s, s + 2.9, -0.24, 0.24, 0.02, S);
    // Klebeband wird gestückelt: hier und da ein schräges Ende darüber
    if (B.fein) for (let s = 6; s < B.R.lang - 2; s += 11 + B.zz() * 9) for (const v of [-1, 1]) if (B.zz() < 0.6) keil(B, s, s + 1.3, v * (B.halb - 0.5) - 0.34, v * (B.halb - 0.5) + 0.34, 0.035, 0.03, S, { fase: 0.01 });
  },
  platten(B, a = '#c3b8a4', b = '#5c7434') { flaeche(B, quer(B, B.aussen + 0.5), 0, stil(a, { mu: 'platten', f2: b, rauh: 0.8 }), { dunkel: AO }); if (B.fein) linien(B, stil('#ffffff', { mu: 'kreide', rauh: 1 }), { breit: 0.34 }); },
  pfad(B, a = '#a07a4c', b = '#6b4c2a') { flaeche(B, quer(B, B.aussen + 1.4), 0, stil(a, { mu: 'pfad', f2: b, rauh: 1 }), { rand: B.aussen + 1.4 }); },
  mehl(B) { flaeche(B, quer(B, B.aussen + 1), 0, stil('#fbf6ec', { mu: 'mehl', rauh: 1 }), { rand: B.aussen + 1 }); linien(B, stil('#e2483c', { mu: 'band', rauh: 0.55 }), { breit: 0.5, mitte: false }); },
  marmor(B, a, b) { flaeche(B, quer(B), 0, stil(a, { mu: 'marmor', f2: b, rauh: 0.18 }), { dunkel: AO }); for (const s of [-1, 1]) kante(B, s * B.aussen, 0, -0.3, stil(a, { rauh: 0.2 })); linien(B, stil('#c9a050', { rauh: 0.3, metall: 0.85 }), { breit: 0.22, mitte: false }); },
  decke(B, a, b) { flaeche(B, quer(B, B.aussen + 0.5), 0, stil(a, { mu: 'karo', f2: b, rauh: 0.95 }), { dunkel: AO }); const F = stil(b, { rauh: 1 }); for (const s of [-1, 1]) { kante(B, s * (B.aussen + 0.5), 0, -0.3, F); if (B.fein) for (let k = 0.3; k < B.R.lang; k += 0.62) streifen(B, k, k + 0.26, s * (B.aussen + 0.5), s * (B.aussen + 1.15), -0.08, F, 1); } linien(B, stil('#ffffff', { mu: 'band', rauh: 0.9 }), { breit: 0.4, mitte: false }); },
  steppdecke(B, a, b) { flaeche(B, [-B.aussen - 0.9, -B.aussen - 0.4, -B.halb, 0, B.halb, B.aussen + 0.4, B.aussen + 0.9], 0, stil(a, { mu: 'quilt', f2: b, rauh: 1 }), { dunkel: [0.5, 0.75, 0.97, 1, 0.97, 0.75, 0.5] }); for (const s of [-1, 1]) kante(B, s * (B.aussen + 0.9), 0, -0.45, stil(b, { rauh: 1 })); },
  lineal(B, o = {}) { const w = B.halb + 1.1; flaeche(B, [-w, 0, w], 0, stil('#efc25a', { mu: 'lineal', f2: '#2a1c10', rauh: 0.45 }), { rand: w }); for (const s of [-1, 1]) kante(B, s * w, 0, -0.35, stil('#d8a83e', { rauh: 0.5 })); linien(B, stil('#fffaf0', { mu: 'band' }), { breit: 0.3, mitte: true, q: B.halb - 0.4 }); },
  film(B, o = {}) {
    const w = B.halb + 1.15; flaeche(B, [-w, 0, w], 0, stil('#241d1c', { mu: 'film', f2: '#e9e0cc', rauh: 0.34 }), { rand: w }); for (const s of [-1, 1]) kante(B, s * w, 0, -0.35, stil('#1a1614', { rauh: 0.3 }));
    if (B.luft) { flaeche(B, [-w, w], -0.35, stil('#15110f')); holme(B, '#2a2024', { mu: '', rauh: 0.4 }); for (const s of [-1, 1]) balken(B, s * (B.aussen - 0.35), 0.9, -0.05, -0.8, stil('#2b2b32', { rauh: 0.4 })); }
  },
  eis(B, o = {}) {
    const S = stil('#cfeafa', { mu: 'eis', f2: '#5fb0e4', rauh: 0.08 }), w = B.aussen + 0.3; flaeche(B, quer(B, w), 0, S);
    for (const s of [-1, 1]) { kante(B, s * w, 0, B.luft ? -1.5 : -0.3, S); }
    if (B.luft) { flaeche(B, [-w, w], -1.5, stil('#7fb8dc', { rauh: 0.3 }), { dunkel: [0.6, 0.6] }); if (o.zapfen) for (let s = 0.4; s < B.R.lang; s += B.fein ? 0.75 : 1.6) for (const v of [-1, 1]) { const f = bei(B.R, s), l = 0.8 + B.zz() * B.zz() * 4.2, q = v * (w - 0.12 - B.zz() * 0.5); B.bauer.legen('zapfen', B.fein, f.x + f.rx * q, f.y - 1.45, f.z + f.rz * q, B.zz() * 6, { g: 0.7 + B.zz() * 0.5, h: l }); } }
  },
  schneespur(B) { flaeche(B, quer(B, B.aussen + 1.6), 0, stil('#eef6fb', { mu: 'mehl', rauh: 0.9 }), { rand: B.aussen + 1.6 }); },
  nass(B) { linien(B, stil('#2f8fc0', { rauh: 0.15 }), { breit: 0.45, mitte: false, y: 0.02 }); for (let s = 1; s < B.R.lang - 1.4; s += 2.9) streifen(B, s, s + 1.2, -0.3, 0.3, 0.02, stil('#2f8fc0', { rauh: 0.15 }), 1); B.bauer.nass(B); },
  schienen(B) { // Holzeisenbahn: Buche mit zwei Rillen, an den Stößen greifen die Puzzleköpfe ineinander
    const S = stil('#e8c188', { mu: 'holz', f2: '#c08a4a', rauh: 0.55, laengs: 1 }), D = stil('#9a6a36', { rauh: 0.9 }), w = B.aussen; flaeche(B, quer(B), 0, S, { dunkel: AO }); for (const s of [-1, 1]) { kante(B, s * w, 0, -1.3, S); flaeche(B, [s * 2.1, s * 2.75], 0.012, D); flaeche(B, [s * (B.halb - 0.1), s * (B.halb + 0.12)], 0.012, D); }
    flaeche(B, [-w, w], -1.3, D, { dunkel: [0.6, 0.6] });
    reihe(B, 15, 0, (a, b, k) => { if (!k) return; streifen(B, a - 0.05, a + 0.05, -w, w, 0.016, D, 1); punkt(B, a + 0.9, 0, 0.85, 0.018, D, 16); punkt(B, a + 0.9, 0, 0.72, 0.022, S, 16); });
  },
  rinne(B) { const S = stil('#e6bd80', { mu: 'holz', f2: '#b8803e', rauh: 0.42, laengs: 1 }), w = B.aussen; flaeche(B, quer(B), 0, S, { dunkel: [0.6, 0.9, 1, 0.9, 0.6] }); for (const s of [-1, 1]) { kante(B, s * w, 0, -1.4, S); for (const q of [1.5, 3]) flaeche(B, [s * (q - 0.12), s * (q + 0.12)], 0.012, stil('#b98546', { rauh: 0.9 })); } flaeche(B, [-w, w], -1.4, stil('#a8763c'), { dunkel: [0.6, 0.6] }); reihe(B, 22, 0, (a, b, k) => k && streifen(B, a - 0.06, a + 0.06, -w, w, 0.016, stil('#8a5a2a'), 1)); },
  bretter(B, o = {}) {
    const w = B.aussen + 0.2, F = [o.farbe, o.f2].map((f) => new THREE.Color(f)); if (!o.flach && B.luft) holme(B, o.holm || '#7a4e28');
    reihe(B, (o.laenge || 1.25) * (B.fein ? 1 : 1.6), 0.11, (a, b, k) => { const c = F[0].clone().lerp(F[1], B.zz() * 0.55), h = '#' + c.getHexString(), dx = (B.zz() - 0.5) * 0.45; keil(B, a, b, -w + dx, w + dx, (B.zz() - 0.5) * 0.02, B.luft ? 0.34 : 0.12, stil(h, { mu: 'holz', f2: '#' + c.clone().multiplyScalar(0.6).getHexString(), rauh: 0.85 }), { saat: k });
      if (B.fein) for (const s of [-1, 1]) punkt(B, (a + b) / 2, s * B.halb * 0.72, 0.11, 0.02, stil('#5a5f66', { rauh: 0.35, metall: 0.9 }), 7); });
    linien(B, stil('#ffffff', { mu: 'kreide', rauh: 1 }), { breit: 0.34, y: 0.03, mitte: false });
  },
  latten(B, o) { const w = B.aussen + 0.1; for (const q of [-B.halb * 0.8, 0, B.halb * 0.8]) balken(B, q, 0.5, -0.16, -0.62, stil('#d9c9a0', { mu: 'ringel', f2: '#b8a274', rauh: 1 })); if (B.luft) holme(B, '#a8843e'); reihe(B, 1.05, 0.2, (a, b, k) => keil(B, a, b, -w, w, 0, 0.22, stil(k % 2 ? o.farbe : '#d8ac6c', { mu: 'holz', f2: o.f2, rauh: 0.75 }), { saat: k })); linien(B, stil('#e2483c', { mu: 'band' }), { breit: 0.4, y: 0.025, mitte: false }); },
  buecher(B) { // Bücher Rücken an Schnitt: Einband oben, Papierblock an den Kanten
    const w = B.aussen + 0.15; holme(B, '#8a5a34'); reihe(B, 6.4, 0.1, (a, b, k) => { const S = stil(BUCH[(k * 5 + 2) % 8], { rauh: 0.62 }), G = stil('#e3bb55', { rauh: 0.35, metall: 0.75 }), y = 0; keil(B, a, b, -w, w, y, 0.16, S); keil(B, a + 0.1, b - 0.14, -w + 0.22, w - 0.22, y - 0.16, 0.95, stil('#f1e6cb', { mu: 'ringel', f2: '#dccfae', rauh: 1 }), { fase: 0.01 }); keil(B, a, b, -w, w, y - 1.1, 0.16, S, { unten: true });
      if (B.fein) { for (const s of [a + 0.35, b - 0.5]) streifen(B, s, s + 0.13, -w + 0.4, w - 0.4, 0.012, G, 1); for (const q of [-w + 0.4, w - 0.53]) streifen(B, a + 0.35, b - 0.37, q, q + 0.13, 0.012, G, 1); streifen(B, (a + b) / 2 - 0.5, (a + b) / 2 + 0.5, -2.1, 2.1, 0.012, G, 1); streifen(B, (a + b) / 2 - 0.38, (a + b) / 2 + 0.38, -1.98, 1.98, 0.018, S, 1); } });
  },
  zeitschriften(B, o = {}) {
    const w = B.aussen + 0.1, T = [['#e8453c', '#fff3d8', '#2f6f9a'], ['#f3c23c', '#2a2a30', '#d8584a'], ['#4aa0c8', '#ffffff', '#f0a040'], ['#f6f2e8', '#d8382c', '#4f8a5a'], ['#7fb86a', '#fff8e0', '#8a4a9a']]; if (B.luft) holme(B, '#8a5a34');
    reihe(B, 8.4, -0.35, (a, b, k) => { const [f, t, bild] = T[k % 5], y = (k % 2) * 0.03, m = (a + b) / 2; keil(B, a, b, -w, w, y, B.luft ? 0.5 : 0.16, stil(f, { rauh: 0.28 }), { fase: 0.03 }); streifen(B, a + 0.6, a + 2.0, -w + 1, w - 1, y + 0.012, stil(t, { rauh: 0.3 }), 1); streifen(B, a + 2.5, b - 1.4, -w + 1, 0.8, y + 0.012, stil(bild, { rauh: 0.3 }), 1); punkt(B, m + 0.4, -w / 2, 1.1, y + 0.016, stil(t, { rauh: 0.3 }), 16); for (let n = 0; n < 4; n++) streifen(B, a + 2.7 + n * 0.85, a + 3.05 + n * 0.85, 1.6, w - 1.2 - (n % 2), y + 0.012, stil(t, { rauh: 0.3 }), 1); });
  },
  schneidebretter(B) {
    const w = B.aussen + 0.1, H = [['#d9a866', '#b67c3e'], ['#a8693a', '#7c4722'], ['#ecc88e', '#d0a05c']]; if (B.luft) holme(B, '#a87844');
    reihe(B, 9.6, 0.16, (a, b, k) => { const [f, g] = H[k % 3], R1 = stil(g, { rauh: 0.9 }); keil(B, a, b, -w, w, 0, B.luft ? 0.75 : 0.3, stil(f, { mu: 'latten', f2: g, rauh: 0.5 }), { fase: 0.16, saat: k, unten: B.luft }); // Saftrille
      for (const s of [a + 0.7, b - 0.92]) streifen(B, s, s + 0.22, -w + 0.8, w - 0.8, 0.012, R1, 1); for (const q of [-w + 0.8, w - 1.02]) streifen(B, a + 0.7, b - 0.7, q, q + 0.22, 0.012, R1, 4); punkt(B, (a + b) / 2, (k % 2 ? 1 : -1) * (w - 0.42), 0.26, 0.016, stil('#2a1a10', { rauh: 1 }), 12); });
    linien(B, stil('#fffaf0', { mu: 'kreide', rauh: 1 }), { breit: 0.32, y: 0.03 });
  },
  knaecke(B) { const w = B.aussen + 0.1, D = stil('#a8742e', { rauh: 1 }); holme(B, '#d8b07a'); reihe(B, 8, 0.14, (a, b, k) => { keil(B, a, b, -w, w, 0, 0.7, stil(k % 2 ? '#d9aa62' : '#cf9c52', { mu: 'koernig', f2: '#b98440', rauh: 1 }), { fase: 0.2, saat: k, unten: true }); if (B.fein) for (let s = a + 0.9; s < b - 0.5; s += 1.15) for (let q = -w + 1; q < w - 0.5; q += 1.3) punkt(B, s + (B.zz() - 0.5) * 0.2, q + (B.zz() - 0.5) * 0.25, 0.17, 0.012, D, 6); }); linien(B, stil('#fffdf6', { mu: 'kreide', rauh: 1 }), { breit: 0.4, y: 0.03 }); },
  seifen(B) { const w = B.aussen; if (B.luft) holme(B, '#b7cfd4', { mu: '', rauh: 0.3 }); reihe(B, 5.4, 0.16, (a, b, k) => { const f = PASTELL[k % 5], c = new THREE.Color(f), h = '#' + c.clone().lerp(new THREE.Color('#ffffff'), 0.4).getHexString(), S = stil(f, { rauh: 0.2 }); keil(B, a, b, -w, w, 0, B.luft ? 1.1 : 0.2, S, { fase: 0.32, unten: B.luft }); streifen(B, a + 0.8, b - 0.8, -w + 1.5, w - 1.5, 0.012, stil(h, { rauh: 0.25 }), 3); streifen(B, a + 0.98, b - 0.98, -w + 1.68, w - 1.68, 0.018, S, 3); }); linien(B, stil('#ffffff', { rauh: 0.3 }), { breit: 0.3, y: 0.028, mitte: false }); },
  matten(B, o = {}) {
    const w = B.aussen + 0.2, F = [['#e9b9c0', '#f7eee6'], ['#8fcbc4', '#f3f6ee'], ['#f0d28a', '#fbf5e4'], ['#a9bfe4', '#f2f3fa']]; if (B.luft) { holme(B, '#d8cfc0', { mu: '', rauh: 0.6 }); }
    reihe(B, 9.2, 0.18, (a, b, k) => { const [f, g] = F[k % 4], S = stil(f, { mu: 'frottee', rauh: 1 }), H = stil(g, { mu: 'frottee', rauh: 1 }); keil(B, a, b, -w, w, 0, B.luft ? 0.8 : 0.34, S, { fase: 0.2, saat: k, unten: B.luft }); for (const s of [a + 0.7, b - 1.35]) streifen(B, s, s + 0.65, -w + 0.3, w - 0.3, 0.014, H, 2); if (B.fein) for (let q = -w + 0.25; q < w; q += 0.42) streifen(B, a - 0.12, a + 0.2, q, q + 0.16, 0.02, H, 1); });
    linien(B, stil('#ffffff', { mu: 'frottee', rauh: 1 }), { breit: 0.42, y: 0.03, mitte: false });
  },
  rost(B) { const w = B.aussen; if (B.luft) for (const s of [-1, 1]) balken(B, s * B.halb * 0.75, 0.9, -0.3, -1.4, stil('#c8784a', { rauh: 0.3, metall: 0.9 })); reihe(B, 7, 0, (a) => keil(B, a, a + 0.8, -w + 0.2, w - 0.2, -0.24, 0.3, stil('#8a5530', { mu: 'latten', f2: '#6c3f20', rauh: 0.8 }))); const n = 11, b = (2 * w) / n; for (let k = 0; k < n; k++) { const q = -w + (k + 0.5) * b, S = stil(k % 3 === 1 ? '#c08a54' : k % 3 ? '#b47c46' : '#a87040', { mu: 'holz', f2: '#8a5530', rauh: 0.55, laengs: 1 }); flaeche(B, [q - b * 0.43, q + b * 0.43], 0, S); kante(B, q + b * 0.43, 0, -0.26, S); kante(B, q - b * 0.43, 0, -0.26, S); } linien(B, stil('#ffffff', { mu: 'band' }), { breit: 0.3, y: 0.02 }); },
  puzzle(B, o = {}) {
    const w = B.aussen + 0.3, l = 7.7; if (B.luft) holme(B, o.holm || '#3f6fb0', { mu: '', rauh: 0.5 }); const F = PUZZLE.map((f) => stil(f, { mu: 'koernig', f2: '#' + new THREE.Color(f).multiplyScalar(0.82).getHexString(), rauh: 0.95 })), D = PUZZLE.map((f) => stil('#' + new THREE.Color(f).multiplyScalar(0.45).getHexString(), { rauh: 1 })), fa = (k, s) => (k * 2 + s * 3) % 6;
    reihe(B, l, 0.05, (a, b, k, n) => { for (const s of [0, 1]) keil(B, a, b, s ? 0.02 : -w, s ? w : -0.02, 0, B.luft ? 0.9 : 0.2, F[fa(k, s)], { fase: 0.06, saat: k * 2 + s, unten: B.luft });
      for (const s of [0, 1]) { if (k < n - 1) for (const q of [w * 0.25, w * 0.72]) { const v = q * (s ? 1 : -1), raus = (Math.round(q * 10) + k) % 2, c = raus ? fa(k, s) : fa(k + 1, s), d = b + (raus ? 0.42 : -0.42); punkt(B, d, v, 0.78, 0.012, D[c], B.fein ? 16 : 8); punkt(B, d, v, 0.7, 0.016, F[c], B.fein ? 16 : 8); } }
      const v = k % 2 ? 0.42 : -0.42, c = fa(k, k % 2 ? 0 : 1); punkt(B, (a + b) / 2, v, 0.78, 0.012, D[c], B.fein ? 16 : 8); punkt(B, (a + b) / 2, v, 0.7, 0.016, F[c], B.fein ? 16 : 8); });
    linien(B, stil('#ffffff', { mu: 'band', rauh: 0.9 }), { breit: 0.4, y: 0.026, mitte: false });
  },
  bauplatte(B, F) { const w = B.aussen + 0.2; reihe(B, 8.2, 0.04, (a, b, k) => { const S = stil(F[k % 2], { rauh: 0.35 }); keil(B, a, b, -w, w, 0, B.luft ? 1.2 : 0.14, S, { fase: 0.04, unten: B.luft }); if (B.fein) for (let s = a + 0.4; s < b; s += 0.82) for (const v of [-1, 1]) for (const q of [B.halb + 0.35]) punkt(B, s, v * q, 0.24, 0.02, stil(k % 2 ? '#e23b30' : '#f4f1ea', { rauh: 0.3 }), 9, 0.12); }); linien(B, stil('#ffffff', { rauh: 0.5 }), { breit: 0.4 }); },
};
// Randsteine in den Kurven: bemalte Klötzchen, abwechselnd zwei Farben, zur Fahrbahn hin abgeschrägt
function randstein(B, [a, b], kurvig) {
  const S = [stil(a, { rauh: 0.5 }), stil(b, { rauh: 0.5 })], l = B.fein ? 1.5 : 3, n = Math.floor(B.R.lang / l), h = B.halb;
  for (let k = 0; k < n; k++) { const s0 = k * l, m = bei(B.R, s0 + l / 2); if (!kurvig[m.i]) continue; for (const v of [-1, 1]) { const st = B.st, kies = v > 0 ? st.kiesFeld.r[m.i] : st.kiesFeld.l[m.i]; if (kies) continue; const q = v > 0 ? [h - 0.12, h + 0.95] : [-h - 0.95, -h + 0.12]; keil(B, s0 + 0.03, s0 + l - 0.03, ...q, 0.14, 0.16, S[k % 2], { fase: 0.09 }); } }
}

// ---------- Banden ----------
// Linie der Bande eines Abschnitts, an Kiesbetten nach außen versetzt; Sprünge trennen die Stücke
function bandenlinie(st, a, seite) {
  const g = seite > 0 ? st.grenzeR : st.grenzeL, l = []; let teil = [];
  for (let k = a.von; k <= a.bis + 1; k++) { const i = k % st.N, p = st.P[i], r = st.R[i], q = seite * (g[i] + 0.45), e = { i, x: p.x + r.x * q, y: p.y, z: p.z + r.z * q, ax: r.x * seite, az: r.z * seite, s: 0 }; if (teil.length) { const v = teil.at(-1), d = Math.hypot(e.x - v.x, e.z - v.z); if (d > 5) { l.push(teil); teil = []; } else e.s = v.s + d; } teil.push(e); }
  l.push(teil); return l.filter((t) => t.length > 1);
}
const aufLinie = (l, s) => { let k = 0; while (k < l.length - 2 && l[k + 1].s < s) k++; const a = l[k], b = l[k + 1], t = Math.min(1, Math.max(0, (s - a.s) / Math.max(1e-6, b.s - a.s))), m = (n) => a[n] + (b[n] - a[n]) * t, d = Math.max(1e-6, b.s - a.s); return { x: m('x'), y: m('y'), z: m('z'), ax: m('ax'), az: m('az'), st: (b.y - a.y) / d, i: a.i }; };
function dingReihe(B, l, sorten, ersatz) {
  const { zz, bauer, fein } = B, lang = l.at(-1).s, holen = (n) => (FERTIG[n + (fein ? '|1' : '|0')] ||= DINGE[n](+fein)); let s = 0, n = 0;
  while (s < lang) {
    let name = sorten[sorten.length > 2 ? Math.floor(zz() * sorten.length) : n % sorten.length], d = holen(name);
    if (d.a > 4) { const a = aufLinie(l, s), b = aufLinie(l, Math.min(lang, s + d.a)); if (s + d.a > lang || a.ax * b.ax + a.az * b.az < 0.965) { name = ersatz; d = holen(name); } }
    const p = aufLinie(l, s + d.a / 2), z = () => zz() - 0.5, w = Math.atan2(-p.az, p.ax) + Math.PI + (d.w || 0) + z() * (d.wend || 0), v = z() * 2 * (d.streu || 0), steil = d.a > 1.6 ? Math.atan(p.st) : 0; // +x zeigt zur Bahn
    bauer.legen(name, fein, p.x + p.ax * v, p.y - 0.03, p.z + p.az * v, w, { rx: z() * 2 * (d.kipp || 0) + steilung(l, s, d.a, w, steil), rz: z() * 2 * (d.kipp || 0) + (d.schief && zz() < 0.12 ? d.schief : 0), g: d.gr ? d.gr[0] + zz() * (d.gr[1] - d.gr[0]) : 1, h: d.hoch ? d.hoch[0] + zz() * (d.hoch[1] - d.hoch[0]) : 1, c: d.c ? d.c[d.c.length > 2 && !d.reihum ? Math.floor(zz() * d.c.length) : n % d.c.length] : null });
    s += d.a; n++;
  }
}
// Neigung langer Dinge am Hang: z-Achse des Dings der Steigung nach
function steilung(l, s, a, w, steil) { if (!steil) return 0; const p = aufLinie(l, s), q = aufLinie(l, s + a), dx = q.x - p.x, dz = q.z - p.z; return -steil * Math.sign(dx * Math.sin(w) + dz * Math.cos(w)); }

// Durchgehende Banden: ein Querschnitt [aussen, hoch] wird die Bandenlinie entlanggezogen
function strang(B, l, profil, S, { rund = false, welle = null, laengs = false, dunkel = null } = {}) {
  const { netz } = B, m = profil.reduce((a, p) => [a[0] + p[0] / profil.length, a[1] + p[1] / profil.length], [0, 0]); let alt = null;
  const punkte = B.fein || !welle ? l : l.filter((_, k) => k % 2 === 0 || k === l.length - 1);
  punkte.forEach((p, k) => { const [dq, dh, gr] = welle ? welle(p.s, k) : [0, 0, 1], r = [];
    for (let c = 0; c < profil.length; c++) { const [q0, h0] = profil[c], [q1, h1] = profil[(c + 1) % profil.length]; const SS = Array.isArray(S) ? S[c % S.length] : S;
      const nn = rund ? [[q0 - m[0], h0 - m[1]], [q1 - m[0], h1 - m[1]]] : [[h0 - h1, q1 - q0], [h0 - h1, q1 - q0]];
      [[q0, h0, nn[0]], [q1, h1, nn[1]]].forEach(([q, h, [a, b]]) => { const L = Math.hypot(a, b) || 1, qq = m[0] + (q - m[0]) * gr + dq, hh = m[1] + (h - m[1]) * gr + dh, x = p.x + p.ax * qq, z = p.z + p.az * qq; r.push(netz.e(x, p.y + hh, z, (p.ax * a) / L, b / L, (p.az * a) / L, laengs ? qq : x, laengs ? p.s : p.y + hh, laengs ? hh : z, SS, dunkel ? dunkel(hh) : 0.55 + 0.45 * Math.min(1, hh / 0.7))); }); }
    if (alt) for (let c = 0; c < r.length; c += 2) netz.i.push(alt[c], alt[c + 1], r[c], alt[c + 1], r[c + 1], r[c]); alt = r; });
}
const ring = (q, h, r, n) => Array.from({ length: n }, (_, k) => { const w = (k / n) * Math.PI * 2; return [q - Math.cos(w) * r, h + Math.sin(w) * r]; });
const posten = (B, l, abstand, name, o = {}) => { const n = Math.max(1, Math.round(l.at(-1).s / abstand)); for (let k = 0; k <= n; k++) { const p = aufLinie(l, (l.at(-1).s * k) / n); B.bauer.legen(name, B.fein, p.x + p.ax * (o.q || 0), p.y - 0.05 + (o.y || 0), p.z + p.az * (o.q || 0), Math.atan2(-p.az, p.ax) + Math.PI, { c: o.c ? o.c[k % o.c.length] : null, g: o.g }); } return l.at(-1).s / n; };
const durchhang = (a, tief) => (s) => { const t = (s % a) / a; return [0, -tief * 4 * t * (1 - t), 1]; };
const dichter = (l, d) => { const aus = []; const n = Math.max(2, Math.ceil(l.at(-1).s / d)); for (let k = 0; k <= n; k++) { const s = (l.at(-1).s * k) / n; aus.push({ ...aufLinie(l, s), s }); } return aus; };
const STRANG = {
  schlauch(B, l) { const f = B.fein, n = f ? 10 : 6; strang(B, l, ring(0, 0.52, 0.5, n), stil('#3f9a45', { mu: 'streifen', f2: '#3f9a45', rauh: 0.35 }), { rund: true, welle: (s) => [Math.sin(s * 0.42) * 0.09, 0, 1] }); for (const w of [0.6, 1.57]) { const q = -Math.cos(w) * 0.46, h = 0.52 + Math.sin(w) * 0.46; strang(B, l, ring(q, h, 0.09, 4), stil('#f4d53a', { rauh: 0.4 }), { rund: true, welle: (s) => [Math.sin(s * 0.42) * 0.09, 0, 1], dunkel: () => 1 }); } strang(B, l, ring(0.12, 1.2, 0.42, n), stil('#358a3c', { rauh: 0.35 }), { rund: true, welle: (s) => [Math.sin(s * 0.31 + 2) * 0.12, Math.sin(s * 0.7) * 0.03, 1], dunkel: (h) => 0.6 + 0.4 * Math.min(1, Math.max(0, h - 0.8) * 1.6) }); },
  seil(B, l) { const a = posten(B, l, 3.1, 'pfosten'), d = B.fein ? dichter(l, 0.6) : l; for (const h of [1.55, 0.85]) strang(B, d, ring(0, h, 0.085, B.fein ? 6 : 4), stil('#ead9ae', { mu: 'ringel', f2: '#c2a672', rauh: 1 }), { rund: true, laengs: true, welle: durchhang(a, 0.22), dunkel: () => 1 }); },
  bambus(B, l) { posten(B, l, 2.6, 'bambuspfosten'); for (const h of [1.55, 0.8]) strang(B, l, ring(0, h, 0.15, B.fein ? 7 : 4), stil('#d2bd62', { mu: 'latten', f2: '#a8963e', rauh: 0.45 }), { rund: true, dunkel: () => 1 }); },
  kordel(B, l) { strang(B, B.fein ? dichter(l, 0.5) : l, ring(0, 0.5, 0.52, B.fein ? 10 : 6), stil('#c23a34', { mu: 'ringel', f2: '#e8b84e', rauh: 0.8 }), { rund: true, laengs: true, welle: (s) => [0, 0, 1 + 0.08 * Math.abs(Math.sin(s * 1.96))] }); if (B.fein) for (let s = 0.4; s < l.at(-1).s; s += 0.8) { const p = aufLinie(l, s); B.bauer.legen('franse', 1, p.x + p.ax * 0.5, p.y, p.z + p.az * 0.5, Math.atan2(-p.az, p.ax), {}); } },
  kissenrolle(B, l) { strang(B, B.fein ? dichter(l, 0.7) : l, ring(0, 0.68, 0.72, B.fein ? 12 : 6), stil('#f3e6cc', { mu: 'ringel', f2: '#d8744a', rauh: 1 }), { rund: true, laengs: true, welle: (s) => [0, 0, 0.9 + 0.12 * Math.abs(Math.sin(s * 0.62))] }); },
  schnee(B, l) { strang(B, B.fein ? dichter(l, 0.75) : l, [[-0.95, -0.1], [-0.7, 0.55], [-0.25, 1.0], [0.25, 1.08], [0.75, 0.6], [1.05, -0.1]], stil('#f2f9ff', { mu: 'schaum', f2: '#c3dff2', rauh: 0.85 }), { rund: true, welle: (s) => [Math.sin(s * 0.9) * 0.14 + Math.sin(s * 2.3) * 0.06, Math.sin(s * 1.3) * 0.12 + Math.sin(s * 3.1) * 0.07, 1 + 0.16 * Math.sin(s * 1.7) + 0.08 * Math.sin(s * 4.1)], dunkel: (h) => 0.8 + 0.2 * Math.min(1, Math.max(0, h)) }); for (let s = 2; s < l.at(-1).s; s += 4.5 + B.zz() * 5) { const p = aufLinie(l, s); B.bauer.legen('eisklein', B.fein, p.x + p.ax * 0.2, p.y + 0.55, p.z + p.az * 0.2, B.zz() * 6, { g: 0.6 + B.zz() * 0.4, rx: 0.3 }); } },
  leitplanke(B, l) { const M = stil('#dfe3e8', { rauh: 0.3, metall: 0.75 }); for (const h of [0.95, 1.5]) strang(B, l, [[-0.02, h - 0.24], [-0.16, h - 0.14], [-0.02, h], [-0.16, h + 0.14], [-0.02, h + 0.24], [0.06, h + 0.2], [0.06, h - 0.2]], h > 1 ? stil('#d8382c', { rauh: 0.35 }) : M, { dunkel: () => 1 }); posten(B, l, 2.4, 'plankenpfosten', { q: 0.16 }); for (let k = 0; k < l.length - 1; k += 2) { const a = l[k], b = l[Math.min(l.length - 1, k + 2)], S = stil((k / 2) % 2 ? '#f6f1e6' : '#d8382c', { rauh: 0.5 }), o = l.slice(k, Math.min(l.length, k + 3)); if (o.length > 1) strang(B, o, [[-0.75, 0], [-0.75, 0.1], [-0.3, 0.28], [-0.05, 0.28], [-0.05, 0]], S, { dunkel: () => 1 }); } },
  lichterkette(B, l) { const a = posten(B, l, 4.2, 'spule', { c: ['#d8382c', '#2f7fd1', '#f0b92c', '#3fae56'] }), d = B.fein ? dichter(l, 0.6) : l; strang(B, d, ring(0, 1.75, 0.07, 4), stil('#1d2a20', { rauh: 0.6 }), { rund: true, welle: durchhang(a, 0.55), dunkel: () => 1 }); strang(B, l, ring(0.05, 0.16, 0.15, B.fein ? 7 : 4), stil('#24242a', { rauh: 0.45 }), { rund: true, welle: (s) => [Math.sin(s * 0.8) * 0.22, 0, 1] }); const F = ['#ff5a4a', '#ffc23a', '#5ad07a', '#5ab0ff', '#ff7ac8'], n = Math.floor(l.at(-1).s / 1.05); for (let k = 0; k < n; k++) { const s = (k + 0.5) * 1.05, p = aufLinie(l, s), t = (s % a) / a; if (t < 0.1 || t > 0.9) continue; B.bauer.legen('birne', B.fein, p.x, p.y + 1.72 - 0.55 * 4 * t * (1 - t), p.z, 0, { c: F[k % 5] }); } },
  zahnpasta(B, l) { const f = [stil('#fbfdfd', { rauh: 0.18 }), stil('#e2453c', { rauh: 0.18 }), stil('#fbfdfd', { rauh: 0.18 }), stil('#2f8fd0', { rauh: 0.18 }), stil('#fbfdfd', { rauh: 0.18 })]; strang(B, B.fein ? dichter(l, 0.55) : l, ring(0, 0.55, 0.58, B.fein ? 10 : 5), f, { rund: true, welle: (s) => [Math.sin(s * 0.7) * 0.1, 0, 1 + 0.09 * Math.sin(s * 2.4)] }); },
  poolnudel(B, l) { const F = ['#f2609a', '#3fb8d8', '#f3c63c', '#7ac86a']; const n = Math.max(1, Math.round(l.at(-1).s / 26)), d = dichter(l, B.fein ? 1.2 : 2.4), k = Math.ceil(d.length / n); for (let i = 0; i < n; i++) { const o = d.slice(i * k, i * k + k + (i < n - 1 ? 1 : 0)); if (o.length < 2) continue; strang(B, o, ring(0, 0.72, 0.72, B.fein ? 12 : 6), stil(F[(i + B.st.N) % 4], { rauh: 0.95 }), { rund: true }); const e = o[0]; B.bauer.legen('nudelende', B.fein, e.x, e.y + 0.72, e.z, Math.atan2(-e.az, e.ax), {}); } },
  duschschlauch(B, l) { strang(B, B.fein ? dichter(l, 0.42) : l, ring(0, 0.48, 0.44, B.fein ? 10 : 6), stil('#e3e8ec', { mu: 'ringel', f2: '#8f9aa2', rauh: 0.2, metall: 0.95 }), { rund: true, laengs: true, welle: (s, k) => [Math.sin(s * 0.5) * 0.14, 0, k % 2 ? 1 : 0.9] }); for (let s = 3; s < l.at(-1).s; s += 7) { const p = aufLinie(l, s); B.bauer.legen('seife', B.fein, p.x + p.ax * 1.0, p.y, p.z + p.az * 1.0, Math.atan2(-p.az, p.ax), { c: PASTELL[Math.floor(s) % 5] }); } },
  holzrand(B, l) { const S = stil('#e2b678', { mu: 'latten', f2: '#c08a48', rauh: 0.5 }); strang(B, l, [[-0.42, -0.1], [-0.34, 1.25], [-0.2, 1.42], [0.2, 1.42], [0.34, 1.25], [0.34, -1.3], [-0.42, -1.3]], S, { dunkel: (h) => 0.7 + 0.3 * Math.min(1, Math.max(0, h)) }); for (let k = 0, s = 1.6; s < l.at(-1).s; s += 3.4, k++) { const p = aufLinie(l, s); B.bauer.legen('duebel', B.fein, p.x, p.y + 1.4, p.z, 0, { c: ['#e23b30', '#2f7fd1', '#3fae56', '#f7c52b'][k % 4] }); } },
};
function saum(B, seite, s, kurvig) {
  const { bauer, fein, zz, st } = B; if (!fein && bauer.grafik < 2) return;
  for (const l of bandenlinie(st, B.a, seite)) for (let p, w = 0.5; w < l.at(-1).s;) { const name = s.saum[Math.floor(zz() * s.saum.length)], a = SAUM[name]; w += a.a * (0.6 + zz() * 0.8) * (fein ? 1 : 2.2); p = aufLinie(l, w); if (s.saumNurKurve && !kurvig[p.i]) continue; const v = 1.1 + zz() * a.breit, x = p.x + p.ax * v, z = p.z + p.az * v; if (!bauer.frei(x, p.y, z)) continue; const o = bauer.raum.orte.find(([id]) => id === B.a.zone); if (o && (Math.abs(x - o[1]) > o[3] / 2 - 0.8 || Math.abs(z - o[2]) > o[4] / 2 - 0.8)) continue; if (!o && bauer.raum.orte.some(([, ox, oz, b, t, h]) => h > 1.5 && Math.abs(x - ox) < b / 2 + 0.6 && Math.abs(z - oz) < t / 2 + 0.6)) continue;
    const d = (FERTIG[name + (fein ? '|1' : '|0')] ||= DINGE[name](+fein)); bauer.legen(name, fein, x, p.y - (AUFLAGE[B.a.zone] ?? 0.1), z, zz() * 6.3, { g: 0.7 + zz() * 0.6, c: d.c ? d.c[Math.floor(zz() * d.c.length)] : null }); }
}
// Kiesbett: Bett aus losen Teilen, in der Luft auf einer Ablage
function kiesbett(B) {
  const { st, luft } = B; for (const [f, s] of [[st.kiesFeld.r, 1], [st.kiesFeld.l, -1]]) { const nur = (i) => f[i] || f[(i + 1) % st.N]; if (!B.R.some((r) => f[r.i])) continue; const q0 = B.aussen - 0.75, q1 = B.aussen + KIES + 0.35;
    if (luft) { const S = stil('#b98650', { mu: 'latten', f2: '#94612f', rauh: 0.85 }); flaeche(B, [s * q0, s * q1], -0.05, S, { nur }); kante(B, s * q1, -0.05, -0.9, S, nur); flaeche(B, [s * q0, s * q1], -0.9, S, { nur, dunkel: [0.5, 0.5] }); } }
}
// Stützen: gestapelte Dinge bis unter die Fahrbahn, dazu Querhölzer
// Tunnel: je Strecke eigene Bögen, dazu Stangen, Ranken oder Dachbalken, die von Bogen zu Bogen laufen
const TUNNEL = {
  weide: { alle: 2.5, stangen: [0.3, 0.75, 1.2, 1.94, 2.4, 2.84], dick: 0.1, stil: ['#94744a', { mu: 'latten', f2: '#6f5230', rauh: 0.95 }], flecht: 0.2, dreh: 0.12 },
  gitter: { alle: 2.4, stangen: [0.12, 0.6, 1.08, 1.57, 2.06, 2.54, 3.02], dick: 0.1, stil: ['#e6eaee', { rauh: 0.22, metall: 0.95 }] },
  nudel: { alle: 3.7, dreh: 0.06, reihum: 1 },
  buch: { alle: 5.7, dreh: 0.07, reihum: 1 },
  kino: { alle: 5.2 },
  klotz: { alle: 4.3, reihum: 1 },
  galerie: { alle: 4.6, dach: 1 },
};
function tunnel(bauer, st, art, fein, netz) {
  const T = TUNNEL[art]; if (!T) return; const g = (st.breite / 2 + WAND + 0.55) / 7, zz = zufallsquelle(5 + st.N), name = 'bogen_' + art, farben = (FERTIG[name + (fein ? '|1' : '|0')] ||= DINGE[name](+fein)).c;
  const eigen = !bauer.teil && bauer.frei1 ? bauer.frei1 : null; // Tunnel der eigenen Bahn sind einzeln: Fährt man in der Totale hinein, fehlen sie (freiesicht.js)
  for (const [a, b] of st.def.tunnel || []) {
    const von = Math.round(a * st.N), bis = Math.round(b * st.N) + (b < a ? st.N : 0), l = [], extra = eigen ? new Netz() : netz, B = { st, netz: extra, fein, bauer, zz }, stueck = eigen ? eigen.tunnel(von, bis) : null;
    for (let k = von; k <= bis; k++) { const i = k % st.N, p = st.P[i], r = st.R[i], v = l.at(-1); l.push({ i, x: p.x, y: p.y, z: p.z, ax: r.x, az: r.z, s: v ? v.s + Math.hypot(p.x - v.x, p.z - v.z) : 0 }); }
    const lang = l.at(-1).s, n = Math.max(1, Math.round(lang / T.alle));
    for (let k = 0; k <= n; k++) { const p = aufLinie(l, (lang * k) / n); bauer.legen(name, fein, p.x, p.y - 0.12, p.z, Math.atan2(-p.az, p.ax) + (T.dreh || 0) * (zz() - 0.5) * 2 + (k % 2 && !T.dach ? Math.PI : 0), { g, c: farben ? farben[k % farben.length] : null, teil: stueck?.nr }); }
    const d = fein ? dichter(l, 1) : l, schritt = lang / n;
    (T.stangen || []).forEach((w, j) => { const S = stil(...T.stil); strang(B, d, ring(Math.cos(w) * 7 * g, Math.sin(w) * 7 * g, T.dick, fein ? 6 : 4), S, { rund: true, laengs: true, dunkel: () => 1, welle: T.flecht ? (s) => { const o = Math.cos((s / schritt) * Math.PI) * T.flecht * (j % 2 ? 1 : -1); return [Math.cos(w) * o, Math.sin(w) * o, 1]; } : null }); });
    if (T.dach) for (const s of [-1, 1]) { const o = 8.25 * g; for (const [q, b2, h, f] of [[7.3, 1.1, 0.45, '#d9563f'], [5.1, 0.5, 0.3, '#efe3c8']]) strang(B, l, [[s * q * g - b2, o], [s * q * g - b2, o + h], [s * q * g + b2, o + h], [s * q * g + b2, o]], stil(f, { mu: 'putz', rauh: 0.85 }), { dunkel: () => 1 }); }
    if (stueck && extra.i.length) for (const geo of extra.bloecke()) { const m = new THREE.Mesh(geo, bauer.mat); m.name = 'bahn'; m.receiveShadow = true; m.castShadow = bauer.grafik > 0; st.gruppe.add(m); stueck.meshes.push(m); }
  }
}
function stuetzen(bauer, st, art, fein, netz) {
  const k = art + (fein ? '|1' : '|0'), d = (FERTIG_S[k] ||= SAEULEN[art](+fein)), zz = zufallsquelle(77 + st.N), l = bauer.saeulen.get(k) || []; bauer.saeulen.set(k, l);
  for (const [x, z, u, o, kx, kz] of st.def.stuetzen) { const H = o - u + 0.25, n = Math.max(1, Math.round(H / d.h)), h = H / n, w0 = zz() * 6, teil = bauer.teilBei(kx, o, kz); for (let i = 0; i < n; i++) l.push([x, u + i * h, z, w0 + i * (d.w ?? 0.9) * (d.fest ? 1 : 0.5 + zz()), 0, 0, 1, h / d.h, d.c ? d.c[Math.floor(zz() * d.c.length)] : null, teil]);
    if (Math.hypot(kx - x, kz - z) > 0.1) { const ab = netz.i.length, dx = kx - x, dz = kz - z, L = Math.hypot(dx, dz), fx = dx / L, fz = dz / L, S = stil('#a8713a', { mu: 'latten', f2: '#c08a4e', rauh: 0.85 }), y = o - 0.1, e = (t, q, h, a, b, c) => netz.e(x + fx * t - fz * q, y + h, z + fz * t + fx * q, a, b, c, t, h, q, S); const v0 = -1.3, v1 = L + 0.8, b = 0.55, hh = 1.0, Q = (p) => netz.i.push(p[0], p[1], p[2], p[1], p[3], p[2]);
      Q([e(v0, -b, 0, 0, 1, 0), e(v0, b, 0, 0, 1, 0), e(v1, -b, 0, 0, 1, 0), e(v1, b, 0, 0, 1, 0)]); Q([e(v0, -b, -hh, 0, -1, 0), e(v0, b, -hh, 0, -1, 0), e(v1, -b, -hh, 0, -1, 0), e(v1, b, -hh, 0, -1, 0)]); for (const s of [-1, 1]) Q([e(v0, s * b, 0, -fz * s, 0, fx * s), e(v0, s * b, -hh, -fz * s, 0, fx * s), e(v1, s * b, 0, -fz * s, 0, fx * s), e(v1, s * b, -hh, -fz * s, 0, fx * s)]); for (const [v, s] of [[v0, -1], [v1, 1]]) Q([e(v, -b, 0, fx * s, 0, fz * s), e(v, b, 0, fx * s, 0, fz * s), e(v, -b, -hh, fx * s, 0, fz * s), e(v, b, -hh, fx * s, 0, fz * s)]); (netz.fest ||= []).push([ab, netz.i.length, teil]); } }
}
// Nasse Spur im Bad: dünner, durchsichtiger Wasserfilm, der die Fliesen darunter spiegeln lässt
Bahnbauer.prototype.nass = function (B) {
  this.wasser ||= Object.assign(new THREE.MeshStandardMaterial({ color: '#7fb4c4', transparent: true, opacity: 0.3, roughness: 0.03, metalness: 0.55, depthWrite: false, envMapIntensity: 1.6 }), { userData: { spiegelt: true } });
  const n = new Netz(); flaeche({ ...B, netz: n }, [-B.halb + 0.7, 0, B.halb - 0.7], 0.012, stil('#ffffff')); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(n.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n.n, 3)); g.setIndex(n.i); const m = new THREE.Mesh(g, this.wasser); m.renderOrder = 1; B.st.gruppe.add(m);
};
