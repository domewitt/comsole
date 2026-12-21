// Gegenstände aus den Kisten und alles, was damit durch die Gegend fliegt.
// Wer trifft, entscheidet das Gerät, dem das getroffene Auto gehört (eigene Autos, beim Gastgeber auch die KI).
// So sieht jeder seine eigenen Treffer sofort, und über das Netz kommt nur „getroffen“ an.
import * as THREE from 'three';
import { finde, punktBei } from './strecken.js';

// Die Symbole zeichnet js/symbole.js (eigene Zeichnungen statt Emojis).
// Jedes Zimmer hat sechs eigene Gegenstände mit denselben sechs Wirkungen (seit 2.0):
// Mine (liegt hinter einem), Lenkrakete (sucht das Auto vor einem), Abpraller (rollt geradeaus und prallt von den Banden ab),
// Schub (kurzer Turbo, hinten im Feld dreifach), Funkstörer (alle vor einem stottern) und Schild.
// mech sagt, wie der Gegenstand wirkt, art im Inventar ist der Gegenstand selbst.
export const ITEMS = {
  // Garten
  zwerg: { name: 'Gartenzwerg', farbe: '#d8282a', munition: 1, mech: 'mine', rolle: 'abwehr' },
  hummel: { name: 'Hummel', farbe: '#ffc21a', munition: 1, mech: 'rakete', rolle: 'angriff' },
  schneckenhaus: { name: 'Schneckenhaus', farbe: '#c8a05a', munition: 1, mech: 'panzer', rolle: 'angriff' },
  schlauch: { name: 'Wasserschlauch', farbe: '#2fa84a', munition: 1, mech: 'turbo', rolle: 'tempo' },
  sprenger: { name: 'Rasensprenger', farbe: '#3aa0e0', munition: 1, mech: 'stoer', rolle: 'angriff' },
  schirm: { name: 'Sonnenschirm', farbe: '#ff8a2a', munition: 1, mech: 'schild', rolle: 'abwehr' },
  // Wohnzimmer
  zwecke: { name: 'Reißzwecken', farbe: '#c8ccd2', munition: 1, mech: 'mine', rolle: 'abwehr' },
  dartpfeil: { name: 'Dartpfeil', farbe: '#e8453c', munition: 1, mech: 'rakete', rolle: 'angriff' },
  wolle: { name: 'Wollknäuel', farbe: '#d84a8a', munition: 1, mech: 'panzer', rolle: 'angriff' },
  batterie: { name: 'Batterie', farbe: '#ffd23f', munition: 1, mech: 'turbo', rolle: 'tempo' },
  fernbedienung: { name: 'Fernbedienung', farbe: '#8a8d96', munition: 1, mech: 'stoer', rolle: 'angriff' },
  kissen: { name: 'Sofakissen', farbe: '#e8b84a', munition: 1, mech: 'schild', rolle: 'abwehr' },
  // Küche
  banane: { name: 'Bananenschale', farbe: '#ffd84a', munition: 1, mech: 'mine', rolle: 'abwehr' },
  korken: { name: 'Sektkorken', farbe: '#c89a5a', munition: 1, mech: 'rakete', rolle: 'angriff' },
  apfel: { name: 'Apfel', farbe: '#e8302a', munition: 1, mech: 'panzer', rolle: 'angriff' },
  espresso: { name: 'Espresso', farbe: '#6a3a1a', munition: 1, mech: 'turbo', rolle: 'tempo' },
  mixer: { name: 'Mixer', farbe: '#7a8a9a', munition: 1, mech: 'stoer', rolle: 'angriff' },
  deckel: { name: 'Topfdeckel', farbe: '#b8c0c8', munition: 1, mech: 'schild', rolle: 'abwehr' },
  // Spielzimmer
  baustein: { name: 'Baustein', farbe: '#3a8ce0', munition: 1, mech: 'mine', rolle: 'abwehr' },
  spielrakete: { name: 'Spielzeugrakete', farbe: '#ff5a3a', munition: 1, mech: 'rakete', rolle: 'angriff' },
  flummi: { name: 'Flummi', farbe: '#ff4a9a', munition: 1, mech: 'panzer', rolle: 'angriff' },
  aufzieher: { name: 'Aufziehschlüssel', farbe: '#e0b24a', munition: 1, mech: 'turbo', rolle: 'tempo' },
  walkie: { name: 'Walkie-Talkie', farbe: '#ffb020', munition: 1, mech: 'stoer', rolle: 'angriff' },
  teddy: { name: 'Teddy', farbe: '#b07a4a', munition: 1, mech: 'schild', rolle: 'abwehr' },
  // Bad
  seife: { name: 'Seife', farbe: '#f6c7d4', munition: 1, mech: 'mine', rolle: 'abwehr' },
  ente: { name: 'Quietscheente', farbe: '#ffd21a', munition: 1, mech: 'rakete', rolle: 'angriff' },
  badekugel: { name: 'Badekugel', farbe: '#a06ae0', munition: 1, mech: 'panzer', rolle: 'angriff' },
  brause: { name: 'Brausetablette', farbe: '#7fd2ff', munition: 1, mech: 'turbo', rolle: 'tempo' },
  foehn: { name: 'Föhn', farbe: '#e85a8a', munition: 1, mech: 'stoer', rolle: 'angriff' },
  schaum: { name: 'Schaumkrone', farbe: '#cfe8f8', munition: 1, mech: 'schild', rolle: 'abwehr' },
};
export const mechVon = (art) => (ITEMS[art] ? ITEMS[art].mech : art);

// Wie viele Gegenstände ein Auto gleichzeitig dabeihaben kann
export const MAX_ITEMS = 1; // immer nur ein Gegenstand: Wer einen hat, bekommt aus der nächsten Kiste nichts (wegwerfen geht)

// Je weiter vorne, desto schlechter der Gegenstand. anteil: 0 = Erster, 1 = Letzter.
// Drei Töpfe nach Wirkung, dazwischen wird gemischt. Fallen (Öl, Mine, Schleim) treffen immer die Verfolger,
// deshalb bekommt der Erste sie nur selten: vorne vor allem Schutz und Kleinkram,
// das Mittelfeld die normalen Sachen, die Letzten Tempo und das, was nach vorne fliegt.
const TOPF = {
  vorne: { schild: 34, panzer: 26, mine: 12, turbo: 6, rakete: 2, stoer: 1 },
  mitte: { panzer: 24, turbo: 22, rakete: 18, schild: 14, mine: 12, stoer: 8 },
  hinten: { turbo: 32, rakete: 26, stoer: 20, panzer: 10, schild: 6, mine: 2 },
};
export function itemGewichte(anteil, auswahl = Object.keys(ITEMS)) {
  const t = Math.max(0, Math.min(1, anteil)) ** 1.5 * 2; // 0 = vorne, 1 = Mitte, 2 = hinten
  const [von, nach, m] = t < 1 ? [TOPF.vorne, TOPF.mitte, t] : [TOPF.mitte, TOPF.hinten, t - 1];
  const gewicht = {};
  for (const k of auswahl) { const me = mechVon(k); gewicht[k] = (von[me] || 0) * (1 - m) + (nach[me] || 0) * m + 0.3; }
  return gewicht;
}
// auswahl: die fünf Gegenstände des Zimmers
export function zieheItem(anteil, auswahl, zufall = Math.random) {
  const gewicht = itemGewichte(anteil, auswahl);
  let summe = 0; for (const k in gewicht) summe += gewicht[k];
  let r = zufall() * summe;
  for (const k in gewicht) { r -= gewicht[k]; if (r < 0) return k; }
  return auswahl[0];
}

// ---------- Modelle ----------
const geo = {};
function modelle() {
  if (geo.rakete) return;
  geo.rakete = new THREE.CylinderGeometry(0.16, 0.16, 1.1, 10); geo.rakete.rotateX(Math.PI / 2);
  geo.spitze = new THREE.ConeGeometry(0.16, 0.4, 10); geo.spitze.rotateX(Math.PI / 2); geo.spitze.translate(0, 0, 0.75);
  geo.flosse = new THREE.BoxGeometry(0.6, 0.04, 0.25); geo.flosse.translate(0, 0, -0.45);
  geo.kugel = new THREE.SphereGeometry(0.5, 14, 10);
  geo.oel = new THREE.CircleGeometry(1.3, 24); geo.oel.rotateX(-Math.PI / 2);
  geo.tropfen = new THREE.SphereGeometry(0.28, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  geo.mine = new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  geo.licht = new THREE.SphereGeometry(0.13, 8, 6); geo.licht.translate(0, 0.48, 0);
  geo.dorn = new THREE.ConeGeometry(0.08, 0.3, 5);
}
function baue(art) {
  modelle();
  const g = new THREE.Group();
  if (art === 'rakete') {
    const rot = new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: 0.5, roughness: 0.3 });
    g.add(new THREE.Mesh(geo.rakete, rot));
    g.add(new THREE.Mesh(geo.spitze, new THREE.MeshStandardMaterial({ color: '#e5342b', roughness: 0.4 })));
    const f1 = new THREE.Mesh(geo.flosse, new THREE.MeshStandardMaterial({ color: '#e5342b' })); g.add(f1);
    const f2 = f1.clone(); f2.rotation.z = Math.PI / 2; g.add(f2);
  } else if (art === 'kugel') {
    g.add(new THREE.Mesh(geo.kugel, new THREE.MeshBasicMaterial({ color: '#bff4ff' })));
    const hof = new THREE.Mesh(geo.kugel, new THREE.MeshBasicMaterial({ color: '#3fb6ff', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    hof.scale.setScalar(1.8); g.add(hof);
  } else if (art === 'oel') {
    const m = new THREE.Mesh(geo.oel, new THREE.MeshStandardMaterial({ color: '#16120e', roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.92 }));
    m.scale.set(1, 1, 0.8); m.renderOrder = 1; g.add(m);
  } else if (art === 'schleim') {
    const mat = new THREE.MeshStandardMaterial({ color: '#58c42a', emissive: '#2f8a10', emissiveIntensity: 0.5, roughness: 0.15, transparent: true, opacity: 0.9 });
    const m = new THREE.Mesh(geo.oel, mat); m.scale.set(1.1, 1, 0.9); m.renderOrder = 1; g.add(m);
    for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(geo.tropfen, mat); const w = k * 1.3; t.position.set(Math.cos(w) * 0.7, 0, Math.sin(w) * 0.6); t.scale.setScalar(0.6 + (k % 3) * 0.3); g.add(t); }
  } else if (art === 'mine') {
    g.add(new THREE.Mesh(geo.mine, new THREE.MeshStandardMaterial({ color: '#2a2c31', metalness: 0.6, roughness: 0.4 })));
    const l = new THREE.Mesh(geo.licht, new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); l.name = 'licht'; g.add(l);
    for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(geo.dorn, g.children[0].material); const w = (k / 6) * Math.PI * 2; d.position.set(Math.cos(w) * 0.38, 0.2, Math.sin(w) * 0.38); d.rotation.set(Math.sin(w) * 1, 0, -Math.cos(w) * 1); g.add(d); }
  }
  return g;
}

// Modelle der Zimmer-Gegenstände (fliegend oder liegend). Ohne eigenes Modell: das der Wirkung.
const MS = (farbe, o = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.5, ...o });
const teil = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
const MODELL = {
  // Abpraller (rollen geradeaus, prallen von der Bande ab)
  schneckenhaus() {
    const g = new THREE.Group(), m = MS('#c8a05a', { roughness: 0.5 });
    const k = teil(new THREE.SphereGeometry(0.5, 16, 12), m); k.scale.set(0.7, 1, 1); g.add(k);
    for (let i = 0; i < 3; i++) { const r = teil(new THREE.TorusGeometry(0.42 - i * 0.12, 0.05, 6, 18), MS('#6a4a20'), 0.32 + i * 0.03, 0, 0); r.rotation.y = Math.PI / 2; g.add(r); }
    return g;
  },
  wolle() {
    const g = new THREE.Group(), m = MS('#d84a8a', { roughness: 1 });
    g.add(teil(new THREE.SphereGeometry(0.48, 14, 10), m));
    for (let i = 0; i < 5; i++) { const r = teil(new THREE.TorusGeometry(0.47, 0.035, 4, 20), MS('#f07ab0', { roughness: 1 })); r.rotation.set(i * 0.7, i * 1.3, 0); g.add(r); }
    const f = teil(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 4), m, 0, -0.2, -0.6); f.rotation.x = 1.2; g.add(f);
    return g;
  },
  apfel() {
    const g = new THREE.Group(); const k = teil(new THREE.SphereGeometry(0.48, 16, 12), MS('#e8302a', { roughness: 0.25 })); k.scale.set(1, 0.9, 1); g.add(k);
    g.add(teil(new THREE.CylinderGeometry(0.03, 0.04, 0.25, 5), MS('#5a3a1a'), 0, 0.5, 0));
    const b = teil(new THREE.SphereGeometry(0.14, 8, 6), MS('#4aa83a'), 0.12, 0.55, 0); b.scale.set(1.4, 0.3, 0.7); g.add(b);
    return g;
  },
  badekugel() {
    const g = new THREE.Group(); g.add(teil(new THREE.SphereGeometry(0.46, 16, 12), MS('#a06ae0', { roughness: 0.6, emissive: '#2a1050' })));
    for (let i = 0; i < 8; i++) { const w = i * 0.8; g.add(teil(new THREE.SphereGeometry(0.07, 6, 4), MS('#ffd0f0'), Math.cos(w) * 0.44, Math.sin(w * 1.7) * 0.2, Math.sin(w) * 0.44)); }
    return g;
  },
  // Mine: Reißzwecken mit der Spitze nach oben
  zwecke() {
    const g = new THREE.Group(), metall = MS('#d8dce2', { metalness: 0.8, roughness: 0.25 });
    for (let i = 0; i < 3; i++) { const w = i * 2.1; const x = Math.cos(w) * 0.35, z = Math.sin(w) * 0.35; g.add(teil(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), MS(['#e8453c', '#3a8ce0', '#ffd23f'][i]), x, 0.03, z)); g.add(teil(new THREE.ConeGeometry(0.04, 0.35, 6), metall, x, 0.22, z)); }
    const l = teil(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff2a2a' }), 0, 0.12, 0); l.name = 'licht'; g.add(l);
    return g;
  },
  flummi() { const g = new THREE.Group(); g.add(teil(new THREE.SphereGeometry(0.45, 16, 12), MS('#ff4a9a', { roughness: 0.15, emissive: '#601030' }))); g.add(teil(new THREE.TorusGeometry(0.46, 0.06, 6, 20), MS('#ffe04a'))); return g; },
  hummel() {
    const g = new THREE.Group(), gelb = MS('#ffc21a', { roughness: 0.8 }), schwarz = MS('#1a1a1a', { roughness: 0.8 });
    const k = teil(new THREE.SphereGeometry(0.45, 14, 10), gelb); k.scale.set(1, 1, 1.5); g.add(k);
    for (const z of [-0.2, 0.25]) { const r = teil(new THREE.TorusGeometry(0.43, 0.09, 6, 16), schwarz, 0, 0, z); g.add(r); }
    g.add(teil(new THREE.SphereGeometry(0.3, 10, 8), schwarz, 0, 0.05, 0.7));
    for (const s of [-1, 1]) { const f = teil(new THREE.CircleGeometry(0.45, 12), new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.6, side: THREE.DoubleSide }), s * 0.4, 0.45, 0); f.rotation.x = -Math.PI / 2; f.rotation.z = s * 0.4; f.name = 'fluegel'; g.add(f); }
    return g;
  },
  dartpfeil() {
    const g = new THREE.Group(); const sch = teil(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), MS('#d0d4da', { metalness: 0.8, roughness: 0.2 })); sch.rotation.x = Math.PI / 2; g.add(sch);
    const sp = teil(new THREE.ConeGeometry(0.06, 0.35, 6), MS('#888', { metalness: 0.9 }), 0, 0, 0.85); sp.rotation.x = Math.PI / 2; g.add(sp);
    const k = teil(new THREE.CylinderGeometry(0.13, 0.1, 0.5, 8), MS('#e8453c'), 0, 0, 0.2); k.rotation.x = Math.PI / 2; g.add(k);
    for (const r of [0, Math.PI / 2]) { const f = teil(new THREE.BoxGeometry(0.55, 0.02, 0.4), MS('#3a8ce0'), 0, 0, -0.6); f.rotation.z = r; g.add(f); }
    return g;
  },
  spielrakete() {
    const g = new THREE.Group(); const k = teil(new THREE.CapsuleGeometry(0.3, 0.8, 6, 12), MS('#ffffff', { roughness: 0.3 })); k.rotation.x = Math.PI / 2; g.add(k);
    const sp = teil(new THREE.ConeGeometry(0.3, 0.45, 12), MS('#ff5a3a'), 0, 0, 0.75); sp.rotation.x = Math.PI / 2; g.add(sp);
    for (let i = 0; i < 3; i++) { const f = teil(new THREE.BoxGeometry(0.04, 0.4, 0.35), MS('#3a8ce0'), 0, 0, -0.45); f.rotation.z = (i / 3) * Math.PI * 2; f.translateY(0.3); g.add(f); }
    g.add(teil(new THREE.CircleGeometry(0.12, 10), MS('#6cc8ff'), 0, 0.29, 0.15));
    return g;
  },
  ente() {
    const g = new THREE.Group(), gelb = MS('#ffd21a', { roughness: 0.3 });
    const k = teil(new THREE.SphereGeometry(0.45, 14, 10), gelb); k.scale.set(0.9, 0.75, 1.2); g.add(k);
    g.add(teil(new THREE.SphereGeometry(0.28, 12, 8), gelb, 0, 0.4, 0.3));
    const s = teil(new THREE.SphereGeometry(0.14, 8, 6), MS('#ff7a1a'), 0, 0.37, 0.58); s.scale.set(1, 0.5, 1.3); g.add(s);
    return g;
  },
  korken() { const g = new THREE.Group(); const k = teil(new THREE.CylinderGeometry(0.3, 0.26, 0.7, 12), MS('#c89a5a', { roughness: 0.9 })); k.rotation.x = Math.PI / 2; g.add(k); const h = teil(new THREE.SphereGeometry(0.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MS('#c89a5a', { roughness: 0.9 }), 0, 0, 0.35); h.rotation.x = Math.PI / 2; g.add(h); return g; },
  zwerg() {
    const g = new THREE.Group(); g.add(teil(new THREE.CylinderGeometry(0.32, 0.38, 0.6, 12), MS('#3a5fb0'), 0, 0.3, 0)); g.add(teil(new THREE.SphereGeometry(0.26, 12, 8), MS('#f2c9a0'), 0, 0.75, 0));
    g.add(teil(new THREE.SphereGeometry(0.22, 10, 8), MS('#f4f4f4'), 0, 0.6, 0.12)); g.add(teil(new THREE.ConeGeometry(0.27, 0.7, 12), MS('#d8282a'), 0, 1.2, 0));
    const l = teil(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a2a' }), 0, 1.56, 0); l.name = 'licht'; g.add(l);
    return g;
  },
  baustein() {
    const g = new THREE.Group(), m = MS('#3a8ce0', { roughness: 0.3 }); g.add(teil(new THREE.BoxGeometry(1.0, 0.45, 0.5), m, 0, 0.22, 0));
    for (const x of [-0.375, -0.125, 0.125, 0.375]) for (const z of [-0.12, 0.12]) g.add(teil(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 10), m, x, 0.5, z));
    const l = teil(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff2a2a' }), 0, 0.6, 0); l.name = 'licht'; g.add(l);
    return g;
  },
  banane() {
    const g = new THREE.Group(), m = MS('#ffd84a', { roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2 + 0.3; const s = teil(new THREE.SphereGeometry(0.5, 10, 6, 0, 0.9, 0, Math.PI / 2), m, 0, 0, 0); s.rotation.y = w; s.scale.set(1, 0.3, 1.6); g.add(s); }
    g.add(teil(new THREE.CylinderGeometry(0.08, 0.1, 0.25, 6), MS('#5a4a20'), 0, 0.15, 0)); return g;
  },
  seife() {
    const g = new THREE.Group(); const k = teil(new THREE.BoxGeometry(0.9, 0.35, 0.6), MS('#f6c7d4', { roughness: 0.2 }), 0, 0.18, 0); g.add(k);
    for (let i = 0; i < 6; i++) { const w = i * 1.1; g.add(teil(new THREE.SphereGeometry(0.15 + (i % 3) * 0.08, 10, 8), new THREE.MeshStandardMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.5, roughness: 0.05 }), Math.cos(w) * 0.9, 0.2, Math.sin(w) * 0.7)); }
    return g;
  },
};
function baueGegenstand(aus, art) {
  if (aus && MODELL[aus]) return MODELL[aus]();
  const g = baue(art);
  return g;
}

// ---------- Geschosse ----------
export class Waffen {
  constructor(spiel) {
    this.spiel = spiel; // { szene, strecke, autos, effekte, ton, netz, ich }
    this.liste = [];
    this.zaehler = 0;
  }
  leeren() { for (const g of this.liste) this.spiel.szene.remove(g.mesh); this.liste = []; }

  // Ein Auto setzt seinen Gegenstand ein. rueck = nach hinten (Steuerkreuz runter beim Feuern)
  benutze(auto, rueck = false) {
    const it = auto.items[0];
    if (!it) return;
    const aus = it.art, art = mechVon(aus);
    if (--it.munition <= 0) auto.items.shift();
    const sp = this.spiel;
    if (art === 'turbo') { auto.turbo = 1.35; sp.ton.turbo(auto); return; }
    if (art === 'schild') { auto.schild = 9; sp.ton.schild(auto); return; }
    if (art === 'stoer') { this.stoeren(auto.id); sp.netz.sende({ t: 'j', a: auto.id }); return; }
    if (art === 'nitro') { auto.turbo = 3.2; sp.ton.turbo(auto); return; }
    if (art === 'huepfer') { if (auto.boden) { auto.vy = 17; auto.boden = false; auto.y += 0.1; } auto.huepf = 1.2; sp.ton.huepf(auto); return; }
    if (art === 'blitz') { this.blitzen(auto.id); sp.netz.sende({ t: 'b', a: auto.id }); return; }
    if (art === 'dreirakete') {
      // Drei Raketen, leicht gefächert, auf die drei Autos vor einem (sonst auf das nächste)
      const ziele = this.zieleVor(auto, 3);
      [-0.22, 0, 0.22].forEach((dw, k) => {
        const w = auto.winkel + dw, d = { id: sp.netz.ich + '-' + (++this.zaehler), art: 'rakete', aus, von: auto.id, x: auto.x + Math.sin(w) * 2, z: auto.z + Math.cos(w) * 2, w, v: Math.max(56, auto.vorwaerts + 20), ziel: ziele[k] ?? ziele[0] ?? null };
        this.neu(d); sp.netz.sende({ t: 'w', d });
      });
      sp.ton.schuss('rakete', auto, aus);
      return;
    }
    const fx = Math.sin(auto.winkel), fz = Math.cos(auto.winkel);
    const id = sp.netz.ich + '-' + (++this.zaehler);
    let d;
    if (art === 'oel' || art === 'mine' || art === 'schleim') {
      d = { id, art, aus, von: auto.id, x: auto.x - fx * 2.6, z: auto.z - fz * 2.6, w: auto.winkel, v: 0 };
      if (rueck === 'vorne') { d.x = auto.x + fx * 6; d.z = auto.z + fz * 6; }
    } else {
      const r = rueck ? -1 : 1;
      const tempo = art === 'rakete' ? 56 : art === 'panzer' ? 50 : 46;
      d = { id, art, aus, von: auto.id, x: auto.x + fx * 2 * r, z: auto.z + fz * 2 * r, w: auto.winkel + (rueck ? Math.PI : 0), v: Math.max(tempo, auto.vorwaerts * r + 20) };
      if (art === 'rakete' && !rueck) d.ziel = this.zielVor(auto);
    }
    this.neu(d);
    sp.netz.sende({ t: 'w', d });
    sp.ton.schuss(art, auto, aus);
  }

  // Die n nächsten Autos vor einem
  zieleVor(auto, n) {
    return this.spiel.autos.filter((a) => a !== auto && !a.fertig && a.s > auto.s).sort((a, b) => a.s - b.s).slice(0, n).map((a) => a.id);
  }

  // Das nächste Auto vor einem (nach Weg auf der Strecke)
  zielVor(auto) {
    let best = null, bestD = 1e9;
    for (const a of this.spiel.autos) {
      if (a === auto || a.fertig) continue;
      const d = a.s - auto.s;
      if (d > 0 && d < bestD) { bestD = d; best = a; }
    }
    return best ? best.id : null;
  }

  neu(d) {
    const st = this.spiel.strecke;
    const info = finde(st, d.x, 0, d.z, -1);
    const g = { ...d, i: info.i, y: info.hoehe, t: 0, mesh: baueGegenstand(d.aus, d.art), sp: info.s };
    // Höhe einmal genauer an der richtigen Fahrbahn (Brücke): Höhe des Autos nehmen
    const besitzer = this.spiel.autos.find((a) => a.id === d.von);
    if (besitzer) { const i2 = finde(st, d.x, besitzer.y, d.z, besitzer.i); g.i = i2.i; g.y = i2.hoehe; }
    g.mesh.position.set(g.x, g.y, g.z);
    this.spiel.szene.add(g.mesh);
    this.liste.push(g);
  }

  weg(id, knall = true) {
    const k = this.liste.findIndex((g) => g.id === id);
    if (k < 0) return null;
    const g = this.liste[k];
    this.spiel.szene.remove(g.mesh);
    this.liste.splice(k, 1);
    if (knall && g.art !== 'oel' && g.art !== 'schleim') { this.spiel.effekte.knall(g.x, g.y, g.z, g.art === 'kugel' ? 0.6 : 1); this.spiel.ton.knall(g.art === 'kugel' ? 0.6 : 1, g); }
    return g;
  }

  // Störsender: alle vor dem Absender stottern kurz (jedes Gerät für seine eigenen Autos)
  stoeren(vonId) {
    const sp = this.spiel, von = sp.autos.find((a) => a.id === vonId);
    if (!von) return;
    sp.effekte.ring(von.x, von.y, von.z, '#c77dff', 40, 1);
    sp.ton.stoer();
    for (const a of sp.autos) {
      if (a === von || a.s <= von.s || a.fertig) continue;
      if (!sp.gehoertMir(a)) continue;
      if (a.schild > 0) { a.schild = 0; continue; }
      a.stoer = 2.6;
    }
  }

  // Blitz: alle anderen (nicht der Absender, nicht mit Schild) werden kurz klein und langsam
  blitzen(vonId) {
    const sp = this.spiel, von = sp.autos.find((a) => a.id === vonId);
    sp.ton.blitz();
    for (const a of sp.autos) {
      if (a.id === vonId || a.fertig) continue;
      sp.effekte.blitze(a.x, a.y + 1, a.z); sp.effekte.blitze(a.x, a.y + 2, a.z);
      if (!sp.gehoertMir(a)) continue;
      if (a.schild > 0) { a.schild = 0; continue; }
      a.klein = 4; a.vx *= 0.6; a.vz *= 0.6;
    }
    if (von) sp.effekte.ring(von.x, von.y, von.z, '#fff35a', 50, 0.8);
  }

  schritt(dt, zeit) {
    const sp = this.spiel, st = sp.strecke;
    for (let k = this.liste.length - 1; k >= 0; k--) {
      const g = this.liste[k];
      g.t += dt;
      if (g.art === 'rakete' || g.art === 'kugel' || g.art === 'panzer') {
        // Lenken: Rakete aufs Ziel (wenn nah) sonst die Strecke entlang
        const info = finde(st, g.x, g.y, g.z, g.i);
        g.i = info.i;
        let zx, zz;
        const ziel = g.ziel && sp.autos.find((a) => a.id === g.ziel);
        if (g.art === 'rakete' && ziel && (ziel.x - g.x) ** 2 + (ziel.z - g.z) ** 2 < 40 * 40) { zx = ziel.x; zz = ziel.z; }
        else if (g.art === 'rakete') {
          const richtung = Math.cos(g.w - Math.atan2(st.F[g.i].x, st.F[g.i].z)) >= 0 ? 1 : -1; // fliegt sie mit oder gegen die Fahrtrichtung?
          const p = punktBei(st, info.s + 14 * richtung, ziel ? ziel.quer * 0.5 : info.quer * 0.6); zx = p.x; zz = p.z;
        }
        if (zx !== undefined) {
          const soll = Math.atan2(zx - g.x, zz - g.z);
          let dw = soll - g.w; while (dw > Math.PI) dw -= 2 * Math.PI; while (dw < -Math.PI) dw += 2 * Math.PI;
          g.w += Math.max(-4 * dt, Math.min(4 * dt, dw));
        }
        g.x += Math.sin(g.w) * g.v * dt; g.z += Math.cos(g.w) * g.v * dt;
        const info2 = finde(st, g.x, g.y, g.z, g.i);
        g.i = info2.i; g.y += (info2.hoehe + 0.75 - g.y) * Math.min(1, dt * 12);
        // Bande: Kugeln prallen ab, Raketen explodieren
        const grenze = (info2.quer > 0 ? st.grenzeR : st.grenzeL)[info2.i] - 0.5;
        if (Math.abs(info2.quer) > grenze) {
          if (g.art === 'rakete') { this.weg(g.id); continue; }
          const r = st.R[info2.i], s = Math.sign(info2.quer);
          let vx = Math.sin(g.w), vz = Math.cos(g.w);
          const vn = vx * r.x * s + vz * r.z * s;
          if (vn > 0) { vx -= 2 * vn * r.x * s; vz -= 2 * vn * r.z * s; g.w = Math.atan2(vx, vz); }
          g.x -= r.x * s * (Math.abs(info2.quer) - grenze); g.z -= r.z * s * (Math.abs(info2.quer) - grenze);
          sp.effekte.funken(g.x, g.y, g.z, 6, '#9fe8ff');
        }
        if (g.mesh.children) for (const c of g.mesh.children) if (c.name === 'fluegel') c.rotation.z = Math.sin(zeit * 60) * 0.6 * Math.sign(c.position.x);
        if (g.art === 'rakete' && (!g.aus || g.aus === 'spielrakete' || g.aus === 'korken')) { sp.effekte.qualm(g.x - Math.sin(g.w) * 0.8, g.y, g.z - Math.cos(g.w) * 0.8, '#cfcfcf', 0.5); sp.effekte.flamme(g.x - Math.sin(g.w) * 0.7, g.y, g.z - Math.cos(g.w) * 0.7, 0, 0); }
        else if (g.art === 'kugel' && !g.aus && Math.random() < 0.6) sp.effekte.blitze(g.x, g.y - 1, g.z);
        if (g.t > (g.art === 'rakete' ? 6 : g.art === 'panzer' ? 9 : 4.5)) { this.weg(g.id); continue; }
      } else if (g.art === 'mine') {
        const l = g.mesh.getObjectByName('licht');
        if (l) l.visible = Math.floor(zeit * 4) % 2 === 0;
        if (g.t > 45) { this.weg(g.id); continue; }
      } else if (g.art === 'oel' || g.art === 'schleim') {
        if (g.t > 30) { this.weg(g.id, false); continue; }
        g.mesh.children[0].material.opacity = Math.min(0.92, (30 - g.t) / 2);
      }
      g.mesh.position.set(g.x, g.art === 'oel' || g.art === 'schleim' ? g.y + 0.06 : g.art === 'mine' ? g.y + 0.02 : g.y, g.z);
      g.mesh.rotation.y = g.w;
      if (g.art === 'kugel' || g.art === 'panzer') g.mesh.rotation.x += dt * (g.art === 'panzer' ? g.v / 0.5 : 10);

      // Treffer bei meinen Autos
      for (const a of sp.autos) {
        if (!sp.gehoertMir(a) || a.schutz > 0) continue;
        const liegt = g.art === 'oel' || g.art === 'mine' || g.art === 'schleim';
        if (a.id === g.von && g.t < (liegt ? 1.2 : 0.35)) continue;
        if (g.art === 'oel' && (a.dreh > 0 || (a.oelSperre || 0) > zeit)) continue;
        if (g.art === 'schleim' && (a.klebe || 0) > 0.5) continue;
        if (a.huepf > 0 && !a.boden) continue; // im Sprung drüber weg
        const r = g.art === 'oel' ? 1.5 : g.art === 'schleim' ? 1.6 : g.art === 'mine' ? 1.7 : g.art === 'panzer' ? 1.8 : 1.6;
        if ((a.x - g.x) ** 2 + (a.z - g.z) ** 2 > r * r || Math.abs(a.y - g.y) > 3) continue;
        sp.treffer(a, g.art, g.id, g.von);
        break;
      }
    }
  }
}
