// Linien-Icons (24 × 24, Farbe über currentColor). icon('name') liefert ein SVG-Element.
const K = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const P = (d) => `<path d="${d}"/>`;
const RAD = K(12, 12, 8) + K(12, 12, 2) + P('M12 4v6M12 14v6M4 12h6M14 12h6');
const SAEGE = K(12, 12, 5.5) + K(12, 12, 1.2) + P('M12 2.5l1.6 3h-3.2zM12 21.5l-1.6-3h3.2zM2.5 12l3-1.6v3.2zM21.5 12l-3 1.6v-3.2zM5.3 5.3l3.2 1-2.2 2.2zM18.7 18.7l-3.2-1 2.2-2.2zM18.7 5.3l-1 3.2-2.2-2.2zM5.3 18.7l1-3.2 2.2 2.2z');
const SCHILD = P('M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z');
const KOLBEN = P('M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9');
const VERBOT = K(12, 12, 8.5) + P('M6 6l12 12');

const ICONS = {
  garage: P('M15 4a4.5 4.5 0 0 0-4.2 6.2L4 17l3 3 6.8-6.8A4.5 4.5 0 0 0 20 9l-3 3-2.5-.5L14 9l3-3a4.5 4.5 0 0 0-2-2z'),
  forschung: KOLBEN, fp: KOLBEN,
  arena: P('M5 5l14 14M19 5L5 19M5 5v4M5 5h4M19 5v4M19 5h-4M3.5 17.5l3 3M20.5 17.5l-3 3'),
  chassis: P('M7 5h10v14H7zM3.5 7v4M3.5 14v4M20.5 7v4M20.5 14v4M10 9h4'),
  antrieb: RAD, rad: RAD, links: RAD, rechts: RAD,
  uebersetzung: K(12, 12, 4.5) + K(12, 12, 1.5) + P('M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1'),
  material: SCHILD, panzerung: SCHILD,
  panzer: P('M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4'),
  front: P('M3 18h18V8zM9 18v-2.6M14 18v-5.2'),
  waffe: SAEGE, heckwaffe: SAEGE, vspinner: SAEGE, saege: SAEGE, saegewerk: SAEGE,
  hspinner: K(12, 12, 2.5) + P('M2 10.5h7.6M14.4 10.5H22M2 13.5h7.6M14.4 13.5H22M2 10.5v3M22 10.5v3'),
  trommel: P('M5 7h14v10H5zM9 7v10M13 7v10M17 7v10M3 12h2M19 12h2'),
  flipper: P('M3 19h18M5 19L17 8M17 8l-.6 5M17 8l-5 .6'),
  heber: P('M3 19h9M12 19V8M12 8h9M12 12.5h9'),
  crusher: P('M4 19h15M6 19V7l10 4M16 11l3 6M6 13l6 2'),
  hammer: P('M6 20l8-12M10.5 5l7.5 4.5-2 3L8.5 8z'),
  keine: VERBOT, blockiert: VERBOT,
  ramme: P('M3 12h9M12 6l9 6-9 6zM6 8v8'),
  flamme: P('M3 10h7v4H3zM10 12h2M14 12c2-4 5-3 7-6 0 5-1 9-7 6zM14 12c2 2 4 1 6 4'),
  kanone: P('M3 9h13v6H3zM16 10.5h4v3h-4zM6 15l-1 4M12 15l1 4M20 12h1.5') + K(6.5, 12, 0.8),
  stich: P('M3 12h9M12 6l9 6-9 6z'), hitze: P('M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z'),
  aufrichter: P('M4 14a8 8 0 0 1 14-5.5M18.5 3.5v5h-5M4 20h16'),
  extras: K(12, 12, 8.5) + P('M12 8v8M8 12h8'),
  radschutz: K(12, 14, 4.5) + P('M4 14a8 8 0 0 1 16 0M4 14v4M20 14v4'),
  fahrwerk: K(6, 18, 2.5) + K(18, 6, 2.5) + P('M8 16l1.5-1.5M10 15.5l-1-3 4 1-1-3 4 1-1-3M15 9.5L16.5 8'),
  assistent: K(12, 12, 8) + K(12, 12, 2) + P('M12 4v4M12 16v4M4 12h4M16 12h4'),
  magnet: P('M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4'),
  energie: P('M13 2L5 14h6l-1 8 8-12h-6z'),
  angriff: P('M12 2.5l2.6 6 6.4.6-4.9 4.3 1.5 6.3L12 16.4l-5.6 3.3 1.5-6.3L3 9.1l6.4-.6z'),
  tempo: P('M4 17a8 8 0 1 1 16 0M12 17l4.5-6M4 17h16'),
  // Tacho für die Touch-Knöpfe: Nadel links = langsam (schleichen), Nadel rechts = Boost
  langsam: P('M4 17a8 8 0 1 1 16 0M12 17L6.8 12.6M4 17h16M7.4 9.4l1 1M12 7v1.4M16.6 9.4l-1 1'),
  zurueck: P('M12 4v14M7 13l5 5 5-5'),
  schnell: P('M4 17a8 8 0 1 1 16 0M12 17l5.2-4.4M4 17h16M7.4 9.4l1 1M12 7v1.4M16.6 9.4l-1 1'),
  schub: P('M3 12h13M12 7l5 5-5 5M20.5 5v14'),
  wendigkeit: P('M5 9a8 8 0 0 1 14-2M19 3v4h-4M19 15a8 8 0 0 1-14 2M5 21v-4h4'),
  bodennaehe: P('M3 19.5h18M12 4v10M8 10.5l4 4 4-4'),
  stabilitaet: P('M12 5l8 14H4zM8.6 15h6.8'),
  kritSchaden: K(12, 12, 6.5) + P('M12 2v5M12 17v5M2 12h5M17 12h5M9 9l6 6M15 9l-6 6'),
  strom: P('M13 2L5 14h6l-1 8 8-12h-6z'), kontrolle: P('M7.5 7.5h9v9h-9zM10 3.5v4M14 3.5v4M10 16.5v4M14 16.5v4M3.5 10h4M3.5 14h4M16.5 10h4M16.5 14h4'),
  krit: K(12, 12, 6.5) + K(12, 12, 1.2) + P('M12 2v5M12 17v5M2 12h5M17 12h5'),
  schloss: P('M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9h-13zM12 14.5v2.5'),
  haken: P('M5 12.5l4.5 4.5L19 7'),
  // Zwei Pfeile gegeneinander: Wer das nimmt, tauscht ein anderes Teil aus
  tausch: P('M4 8.5h13l-3.5-3.5M20 15.5H7l3.5 3.5'),
  start: P('M7 4.5l12 7.5-12 7.5z'),
  boss: P('M4 18.5h16M4.5 18.5L3 7l5.5 4.5L12 5l3.5 6.5L21 7l-1.5 11.5'),
  kessel: P('M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z'), akku: P('M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z'),
  steuerung: P('M7.5 7.5h9v9h-9zM10 3.5v4M14 3.5v4M10 16.5v4M14 16.5v4M3.5 10h4M3.5 14h4M16.5 10h4M16.5 14h4'),
  lose: P('M4 6h7l-2 5 3 2-2 5H4zM20 6h-5l-2 5 3 2-2 5h6z'), deckel: P('M4 9h16M6 9l1 10h10l1-10M9 5h6l1 4H8z'), heck: P('M3 18h18V8zM9 18v-2.6M14 18v-5.2'),
  controller: P('M7 8h10a5 5 0 0 1 5 5v2a3 3 0 0 1-5.5 1.6L15 15H9l-1.5 1.6A3 3 0 0 1 2 15v-2a5 5 0 0 1 5-5zM7 10.5v3M5.5 12h3') + K(16, 11.5, 0.6) + K(18, 13.5, 0.6),
  // Schweißhelm: Schale mit dunklem Sichtfenster – der Preis für den Turniersieg
  helm: P('M5 14a7 7 0 0 1 14 0v3.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM8 13h8v3H8zM12 7v-2M3.5 14h1.5M19 14h1.5'),
  pokal: P('M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.5 4.2 3.7 4.3M16 6h3.5c0 3-1.5 4.2-3.7 4.3M12 13v4M8 20h8M10 17h4'),
  nochmal: P('M4.5 12a7.5 7.5 0 1 1 2.6 5.7M4.5 19.5v-5h5'),
  werkhalle: P('M3 20V9l9-5 9 5v11zM9 20v-6h6v6'),
  hausbots: P('M5 20h8M7 20v-5h4v5M9 15V9M9 9l9-4M16 3.5l4 3-1.5 2-4-3z') + K(9, 9, 1.2),
  grube: P('M3 8h6v10h6V8h6'),
  wucht: SAEGE, schnitt: SAEGE,
  pilot: K(12, 8, 3.5) + P('M5 20a7 7 0 0 1 14 0'),
  zu: P('M6 6l12 12M18 6L6 18'),
  pause: P('M8 5v14M16 5v14'),
  menue: P('M4 7h16M4 12h16M4 17h16'),
  info: K(12, 12, 8.5) + P('M12 11v6M12 7.4v.4'),
  verschieben: P('M12 3v18M3 12h18M12 3L9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5'),
  drehen: P('M19 12a7 7 0 1 1-2-4.9M19 3.5v4h-4'),
  skalieren: P('M4 10V4h6M4 4l6.5 6.5M20 14v6h-6M20 20l-6.5-6.5'),
  rueckgaengig: P('M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11'),
  deko: P('M12 3l2.2 5.2 5.6.5-4.3 3.7 1.3 5.5L12 15l-4.8 2.9 1.3-5.5-4.3-3.7 5.6-.5zM5 21h14'),
  musik: P('M9 18V6l10-2v12') + K(6.5, 18, 2.5) + K(16.5, 16, 2.5),
  ton: P('M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11'),
  stumm: P('M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9.5l5 5M20.5 9.5l-5 5'),
  speichern: P('M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6'),
  laden: P('M12 15V4M8 8l4-4 4 4M5 14v6h14v-6'),
  planschrank: P('M4 4h16v16H4zM4 9.3h16M4 14.7h16M10 6.7h4M10 12h4M10 17.3h4'),
  story: P('M4 5.5c2.5-1.5 5.5-1.5 8 0v14c-2.5-1.5-5.5-1.5-8 0zM12 5.5c2.5-1.5 5.5-1.5 8 0v14c-2.5-1.5-5.5-1.5-8 0z'),
  flagge: P('M6 21V4M6 4.5h11l-2.5 4 2.5 4H6'),
  // Deko-Orte: wo am Bot ein Zierteil sitzt
  'ort-oben': P('M5 13h14v6H5zM12 3.5l1.3 2.9 3.1.3-2.4 2 .7 3L12 10.2l-2.7 1.5.7-3-2.4-2 3.1-.3z'),
  'ort-vorne': P('M9 8h11v9H9zM2.5 12.5h5M5 10l-2.5 2.5L5 15'),
  'ort-hinten': P('M4 8h11v9H4zM16.5 12.5h5M19 10l2.5 2.5L19 15'),
  'ort-seite': P('M8.5 4h7v16h-7zM3.5 8v8M20.5 8v8M5.5 10v4M18.5 10v4'),
  'ort-rad': RAD, 'ort-waffe': SAEGE,
  'stil-eckig': P('M4 7l4-3h8l4 3v10l-4 3H8l-4-3z'),
  'stil-rund': P('M12 4c5 0 8 3 8 8s-3 8-8 8-8-3.5-8-8 3-8 8-8z'),
  farbe: P('M5 13l7-7 6 6-7 7a2 2 0 0 1-2.8 0L5 15.8a2 2 0 0 1 0-2.8zM12 6l-2-2M5.5 13.5h12.5M19.5 15s1.5 2 1.5 3a1.5 1.5 0 0 1-3 0c0-1 1.5-3 1.5-3z'),
  tattoo: K(12, 5, 2) + P('M12 7v14M8.5 10.5h7M5 14.5a7 7 0 0 0 14 0M5 14.5L3.5 16M19 14.5l1.5 1.5'),
  // Sekundärwerte (Ebene 2)
  info: K(12, 12, 8.5) + P('M12 11v5.5M12 7.5v.5'),
  anlauf: P('M3 9h5M2 13h6M4 17h4') + K(15, 13, 5) + K(15, 13, 1) + P('M15 6v3M15 17v3M8.5 13h1.5M20 13h2'),
  risiko: P('M20 12H8M12 7l-5 5 5 5M4 5v14'),
  abprall: P('M15 3l6 2.5v5c0 4-2.6 6.6-6 8-3.4-1.4-6-4-6-8v-5zM2 6l5 4M2 14l5-4'),
  rueckstoss: K(12, 4.5, 1.8) + P('M12 6.5V21M8 10h8M5 14a7 7 0 0 0 14 0M5 14l-1.5 1.5M19 14l1.5 1.5'),
  lenkung: K(12, 12, 8.5) + K(12, 12, 2) + P('M3.7 10.7l6.4 1M13.9 11.7l6.4-1M12 14v6.5'),
  ausdauer: P('M7 3h10M7 21h10M8 3c0 6 8 5 8 9s-8 3-8 9M16 3c0 6-8 5-8 9s8 3 8 9M10 19h4'),
  wurf: P('M3 20h18M6 20c1-7 6-11 13-13M15 5h4v4'),
  kippen: P('M4 20h16M8 20l-2-8 9-3 2 8M15 9l4-2'),
  gewicht: P('M7 9h10l3 11H4zM9.5 9a2.5 2.5 0 1 1 5 0'),
  // Eigenschaften (Ebene 3)
  rueckenfahrt: K(7.5, 7.5, 2.5) + K(16.5, 7.5, 2.5) + P('M4 11h16v6H4zM8 20.5h8M10 14h4'),
  boost: P('M3 7l6 5-6 5M10 7l6 5-6 5M18.5 6v12'),
  wanddruck: P('M21 3v18M3 8h9v8H3zM12 12h5M15 9.5l2.5 2.5-2.5 2.5'),
  unterfahren: P('M2 19h20M2 19l9-4h2M13 15V8h8v7'),
  kufen: P('M3 15c0 2 1 3 3 3h13c1.5 0 2-1 2-2M6 15V9h11v6'),
  rammbuegel: P('M4 6v5a8 8 0 0 0 16 0V6M9 6v4M15 6v4'),
  katapult: P('M4 20h16M6 20L17 9M17 9l-5 .5M17 9l-.5 5M19 4l1.5-1.5M20.5 7h2'),
  kopilot: K(12, 13.5, 7.5) + K(12, 13.5, 1.8) + P('M4.7 12l5.5.8M13.8 12.8l5.5-.8M12 15.3v5.7M17.5 1.5l.8 1.7 1.8.2-1.4 1.2.4 1.8-1.6-1-1.6 1 .4-1.8-1.4-1.2 1.8-.2z'),
  warnung: P('M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17v.5'),
  // Würfel (Zufall): Würfel in Schrägansicht mit drei Augen
  zufall: P('M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8M8 9.4v.2M12 7.6v.2M16 9.4v.2'),
};

export function icon(name, groesse = 20, titel = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', groesse);
  svg.setAttribute('height', groesse);
  svg.setAttribute('class', `icon icon-${name}`);
  svg.innerHTML = (titel ? `<title>${titel}</title>` : '') + (ICONS[name] || ICONS.extras);
  return svg;
}
