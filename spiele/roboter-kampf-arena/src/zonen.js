// Sektionen: Jeder Bot hat 8 angreifbare Bereiche mit eigener Panzerung. Welche Sektion ein Treffer erwischt,
// hängt von Trefferstelle und Waffe ab; durchschlagende Treffer erreichen Akku und Steuerung.

export const ZONEN = {
  front:     { name: 'Front',        kurz: 'F', basis: 70, aussen: true,  info: 'Keil oder Frontplatte. Fällt sie, liegt das Innenleben vorne frei.' },
  links:     { name: 'Räder links',  kurz: 'L', basis: 60, aussen: true,  info: 'Seitenwand und Antrieb links. Kaputt = nur noch Kreise.' },
  rechts:    { name: 'Räder rechts', kurz: 'R', basis: 60, aussen: true,  info: 'Seitenwand und Antrieb rechts.' },
  heck:      { name: 'Heck',         kurz: 'H', basis: 55, aussen: true,  info: 'Rückseite, Heckwaffe, Rammbügel und Aufrichter.' },
  deckel:    { name: 'Deckel',       kurz: 'D', basis: 55, aussen: true,  info: 'Schützt Akku und Steuerung vor Schlägen von oben. Stufe 0 = nur dünne Haube.' },
  waffe:     { name: 'Waffe',        kurz: 'W', basis: 70, aussen: false, info: 'Je mehr Schaden, desto schwächer die Waffe. Bei 0 fällt sie aus.' },
  akku:      { name: 'Akku',       kurz: 'A', basis: 45, aussen: false, info: 'Versorgt alles mit Strom. Bei 0: K.o. Beschädigt liefert er weniger Leistung, schwer getroffen fängt er Feuer.' },
  steuerung: { name: 'Steuerung',    kurz: 'S', basis: 45, aussen: false, info: 'Empfänger und Regler. Bei 0: K.o. Beschädigt zuckt die Lenkung.' },
};
export const ZONEN_IDS = Object.keys(ZONEN);
export const PANZER_MAX = 3;
export const PANZER_ENERGIE = 2; // pro Panzerstufe in Aluminium
// Besseres Material macht jede Panzerstufe teurer: +1 Energie je Materialkategorie über Aluminium
export const MATERIAL_AUFSCHLAG = { alu: 0, uhmw: 1, stahl: 2, titan: 3 };
export const panzerEnergie = (material) => PANZER_ENERGIE + (MATERIAL_AUFSCHLAG[material] || 0);
export const STANDARD_PANZER = { front: 1, links: 1, rechts: 1, heck: 0, deckel: 1, waffe: 0, akku: 0, steuerung: 0 };

// Schadensarten der Waffen
export const ARTEN = {
  wucht:  { name: 'Wucht',  info: 'Rotoren: harte Schläge, die Panzerung abtragen' },
  schnitt:{ name: 'Schnitt', info: 'Sägen: viele kleine Schnitte, gehen gut durch' },
  schlag: { name: 'Schlag', info: 'Axt: von oben, schlägt bis ins Innenleben durch' },
  druck:  { name: 'Druck',  info: 'Crusher: zerdrückt das Bauteil unter seiner Spitze – Rad, Platte, Waffe oder Innenleben' },
  wurf:   { name: 'Wurf',   info: 'Flipper: Schaden vor allem beim Aufprall' },
};

// Schaden × Faktor je Panzermaterial (nur Außen-Sektionen). < 1 = hält gut dagegen.
export const RESIST = {
  alu:   { wucht: 1.0,  schnitt: 1.0,  schlag: 1.0,  druck: 1.0,  wurf: 1.0 },
  uhmw:  { wucht: 0.6,  schnitt: 1.3,  schlag: 1.15, druck: 1.25, wurf: 0.7 },
  stahl: { wucht: 0.9,  schnitt: 0.6,  schlag: 0.6,  druck: 0.75, wurf: 1.0 },
  titan: { wucht: 0.75, schnitt: 0.75, schlag: 0.75, druck: 0.7,  wurf: 0.85 },
};

// Waffenprofil: Schadensart, kritische Trefferchance, Rückschlag-Risiko (Selbstschaden und Herumwirbeln)
// und welche Sektionen sie bevorzugt erwischt
export const WAFFEN_PROFIL = {
  keine:    { art: 'wurf',    faktor: 1,    krit: 0.04, risiko: 0,    ziel: 'Schiebt nur' },
  vspinner: { art: 'wucht',   faktor: 1,    krit: 0.10, risiko: 0.14, ziel: 'Front, Räder, gegnerische Waffe', rueck: 'hüpft und überschlägt sich' },
  hspinner: { art: 'wucht',   faktor: 0.9,  krit: 0.12, risiko: 0.24, ziel: 'Räder an den Seiten, Heck', rueck: 'wirbelt sich selbst herum' },
  trommel:  { art: 'wucht',   faktor: 1.8,  krit: 0.07, risiko: 0.07, ziel: 'Front, Räder', rueck: 'springt leicht zurück' },
  saege:    { art: 'schnitt', faktor: 3.5,  krit: 0.15, risiko: 0.05, ziel: 'Deckel und Front, schneidet ins Innenleben', rueck: 'verhakt sich' },
  flipper:  { art: 'wurf',    faktor: 2,    krit: 0.10, risiko: 0.04, ziel: 'Wirft – Schaden beim Aufprall, Grube', rueck: 'kippt nach hinten' },
  crusher:  { art: 'druck',   faktor: 3,    krit: 0.08, risiko: 0,    ziel: 'Was unter der Spitze liegt: Rad, Deckel, Waffe – und dann das Innenleben' },
  hammer:   { art: 'schlag',  faktor: 1.7,  krit: 0.16, risiko: 0.12, ziel: 'Deckel, schlägt zu Akku und Steuerung durch', rueck: 'überschlägt sich nach vorne' },
};
export const ARM_TYP = { flipper: 'flipper', klemme: 'crusher', hammer: 'hammer' };

// Physik-Schaden (aus Energie) × SKALA × faktor = Sektionsschaden. Hält Kämpfe bei 30–90 s.
export const SKALA = 0.22;

// Anteil, der von einer Außen-Sektion zum Innenleben durchgeht
// Schnitt seit der Balancing-Studie 0,4 statt 0,3: Die Säge soll über das Innenleben gewinnen, nicht über Wucht
export const DURCHSCHLAG = { wucht: 0.15, schnitt: 0.4, schlag: 0.45, druck: 0.55, wurf: 0.1 };

export const materialText = (mat) => {
  const r = RESIST[mat] || RESIST.alu;
  const gut = Object.entries(r).filter(([, v]) => v < 0.8).map(([a]) => ARTEN[a].name);
  const schlecht = Object.entries(r).filter(([, v]) => v > 1.05).map(([a]) => ARTEN[a].name);
  return [gut.length ? `hart gegen ${gut.join(', ')}` : '', schlecht.length ? `schwach gegen ${schlecht.join(', ')}` : ''].filter(Boolean).join(' · ') || 'ausgewogen';
};

export const zonenMax = (id, stufe, faktor = 1) => Math.round(ZONEN[id].basis * (1 + 0.25 * (stufe || 0)) * faktor);
export const panzerMinderung = (stufe) => 1 - 0.13 * (stufe || 0);

// Farbe für einen Füllstand 0..1
export function zustandFarbe(anteil) {
  if (anteil <= 0) return '#26282b';
  if (anteil > 0.66) return '#6f9478';
  if (anteil > 0.33) return '#c79a48';
  return '#bf4a3a';
}

// Draufsicht als SVG: vorne oben. werte[zone] = 0..1 (Zustand), panzer[zone] = Stufe.
// onklick(zone) macht die Sektionen anklickbar (Garage).
const LAYOUT = {
  waffe:     [34, 2, 32, 12],
  front:     [18, 15, 64, 12],
  links:     [4, 28, 14, 62],
  rechts:    [82, 28, 14, 62],
  deckel:    [20, 29, 60, 46],
  akku:      [27, 45, 21, 22],
  steuerung: [52, 45, 21, 22],
  heck:      [18, 77, 64, 12],
};
export function zonenBild({ werte = {}, panzer = {}, onklick = null, gewaehlt = null, klein = false, ohne = [] } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 92');
  svg.setAttribute('class', `zonen-bild ${klein ? 'klein' : ''} ${onklick ? 'klickbar' : ''}`);
  for (const [id, [x, y, w, h]] of Object.entries(LAYOUT)) {
    if (ohne.includes(id)) continue;
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', `zone ${gewaehlt === id ? 'gewaehlt' : ''}`);
    const anteil = werte[id] ?? 1;
    const r = document.createElementNS(ns, 'rect');
    const st = panzer[id] || 0;
    Object.entries({ x, y, width: w, height: h, rx: 2.5, fill: zustandFarbe(anteil), 'fill-opacity': anteil <= 0 ? 1 : 0.35 + 0.65 * anteil, stroke: st ? '#d9dde3' : '#59606b', 'stroke-width': 0.6 + st * 0.9 })
      .forEach(([k, v]) => r.setAttribute(k, v));
    g.appendChild(r);
    const t = document.createElementNS(ns, 'text');
    Object.entries({ x: x + w / 2, y: y + h / 2 + (klein ? 3 : 2.2), 'text-anchor': 'middle', 'font-size': klein ? 8 : 6, fill: '#fff' }).forEach(([k, v]) => t.setAttribute(k, v));
    t.textContent = anteil <= 0 ? '✕' : klein ? ZONEN[id].kurz : (w > 25 ? ZONEN[id].name.replace('Räder ', '') : ZONEN[id].kurz);
    g.appendChild(t);
    if (!klein && st) {
      // Panzerstufen als Punkte
      for (let i = 0; i < st; i++) {
        const c = document.createElementNS(ns, 'circle');
        Object.entries({ cx: x + w / 2 + (i - (st - 1) / 2) * 4, cy: y + h / 2 + 7, r: 1.3, fill: '#fff' }).forEach(([k, v]) => c.setAttribute(k, v));
        if (h > 14) g.appendChild(c);
      }
    }
    const titel = document.createElementNS(ns, 'title');
    titel.textContent = `${ZONEN[id].name}: ${Math.round(anteil * 100)} % · Panzer ${st}/${PANZER_MAX}\n${ZONEN[id].info}`;
    g.appendChild(titel);
    if (onklick) g.addEventListener('click', () => onklick(id));
    svg.appendChild(g);
  }
  return svg;
}
