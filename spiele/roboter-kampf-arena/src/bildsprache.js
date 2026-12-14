// Bildsprache der Menüs: kleine technische Zeichnungen statt Erklärtext. Jede Zeichnung sagt in einem Blick,
// worum es im Modus geht – mit Maßlinien, Mittellinien und Normschrift wie auf Hildes Blättern.
// Alle Linien nehmen die Tintenfarbe des umgebenden Blatts (currentColor).

const NS = 'http://www.w3.org/2000/svg';

// Maßlinie mit Pfeilen und Beschriftung in der Mitte
const mass = (x1, x2, y, text) => `
  <path class="z-duenn" d="M${x1} ${y - 4}v8M${x2} ${y - 4}v8M${x1} ${y}H${x2}"/>
  <path class="z-voll" d="M${x1} ${y}l5 -2v4zM${x2} ${y}l-5 -2v4z"/>
  <text x="${(x1 + x2) / 2}" y="${y - 3}" text-anchor="middle">${text}</text>`;

// Zähne eines Rotors: kleine Dreiecke rund um einen Kreis
const zaehne = (cx, cy, r, n, h = 2.2) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, b = a + 0.22, m = a + 0.09;
  const p = (w, rr) => `${(cx + Math.cos(w) * rr).toFixed(1)} ${(cy + Math.sin(w) * rr).toFixed(1)}`;
  return `M${p(a, r)}L${p(m, r + h)}L${p(b, r)}`;
}).join('');
// Rad von der Seite: Reifen mit Profil, Felge, Nabe
const radSeite = (cx, cy, r) => `
  <circle cx="${cx}" cy="${cy}" r="${r}"/>
  <circle class="z-duenn" cx="${cx}" cy="${cy}" r="${(r * 0.62).toFixed(1)}"/>
  <circle class="z-voll" cx="${cx}" cy="${cy}" r="${(r * 0.2).toFixed(1)}"/>
  <path class="z-duenn" d="${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `M${(cx + Math.cos(a) * r * 0.78).toFixed(1)} ${(cy + Math.sin(a) * r * 0.78).toFixed(1)}L${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`; }).join('')}"/>`;

// Kampfbot von der Seite, Fahrtrichtung rechts: flacher Keilrumpf mit Panzerplatten und Nieten, zwei Profilräder,
// vorn ein gezahnter Vertikalspinner am Ausleger, hinten die Antenne. Der Ursprung liegt auf dem Boden unter der Mitte.
const botSeite = (x, y, s = 1) => `<g class="z-bot" style="--mass:${s}" transform="translate(${x} ${y}) scale(${s})">
  <path class="z-duenn" d="M-34 -6h-7M-32 -11h-10M-34 -16h-6"/>
  <path d="M-19 -6V-13.5q0 -2.5 2.5 -2.5H7l6 4.5L23 -6z"/>
  <path class="z-duenn" d="M-19 -10.5H12M-8 -16v5.5M2 -16v5.5"/>
  <circle class="z-voll" cx="-15.5" cy="-13.2" r="0.7"/><circle class="z-voll" cx="-3" cy="-13.2" r="0.7"/><circle class="z-voll" cx="6" cy="-13.2" r="0.7"/>
  <path d="M-16 -16v-9"/><circle class="z-voll" cx="-16" cy="-26" r="1.3"/>
  <path d="M4 -16l7 -6.5"/><path class="z-duenn" d="M6 -16l7 -6"/>
  <circle cx="13" cy="-24" r="8.2"/><path d="${zaehne(13, -24, 8.2, 9)}"/>
  <circle class="z-duenn" cx="13" cy="-24" r="4.6"/><circle class="z-voll" cx="13" cy="-24" r="1.4"/>
  <path class="z-duenn" d="M13 -34.5v21M2.5 -24h21"/>
  ${radSeite(-10, -6, 6)}${radSeite(10, -6, 6)}
</g>`;

// Kampfbot von oben, Fahrtrichtung +x: Rumpf mit Panzerfeldern und Nieten, vier Profilräder, vorn der Keil,
// dazu je nach Art eine Rotorscheibe im Schlitz (spinner) oder ein Schlagbalken auf dem Deckel (balken).
const botOben = (x, y, dreh, art = 'spinner', s = 1) => `<g class="z-bot" style="--mass:${s}" transform="translate(${x} ${y}) rotate(${dreh}) scale(${s})">
  ${[[-11, -12.5], [3, -12.5], [-11, 9], [3, 9]].map(([rx, ry]) => `<path d="M${rx} ${ry}h8v3.5h-8z"/><path class="z-duenn" d="M${rx + 2} ${ry}v3.5M${rx + 4} ${ry}v3.5M${rx + 6} ${ry}v3.5"/>`).join('')}
  <path d="M-13 -7.5q0 -1.5 1.5 -1.5h20.5l3 3v12l-3 3h-20.5q-1.5 0 -1.5 -1.5z"/>
  <path class="z-duenn" d="M-6 -9v18M3 -9v18M-13 0h7"/>
  <circle class="z-voll" cx="-10.5" cy="-6.3" r="0.7"/><circle class="z-voll" cx="-10.5" cy="6.3" r="0.7"/><circle class="z-voll" cx="7" cy="-6.3" r="0.7"/><circle class="z-voll" cx="7" cy="6.3" r="0.7"/>
  <path d="M12 -8.5l8 3.5v10l-8 3.5"/><path class="z-duenn" d="M15 -7.2v14.4"/>
  ${art === 'balken'
    ? `<circle cx="-1.5" cy="0" r="2.6"/><path d="M-3 -13.5h3v27h-3z" transform="rotate(28 -1.5 0)"/><circle class="z-voll" cx="-1.5" cy="0" r="1"/>`
    : `<path d="M-3.5 -1.6h13v3.2h-13z"/><path class="z-duenn" d="M-1 -1.6v3.2M2 -1.6v3.2M5 -1.6v3.2M8 -1.6v3.2"/><circle class="z-voll" cx="-9.5" cy="0" r="1.1"/>`}
</g>`;

const STORY = () => {
  // Treppe aus zehn Stufen: jede steht für ein Kapitel. Der Bot steht unten davor und will nach oben.
  let treppe = 'M112 108';
  for (let i = 0; i < 10; i++) treppe += `h10.6v-7.6`;
  treppe += 'h11';
  const kapitel = Array.from({ length: 10 }, (_, i) => `<text x="${117.3 + i * 10.6}" y="${105.8 - i * 7.6}" text-anchor="middle" class="z-klein">${i + 1}</text>`).join('');
  return `
    <path class="z-duenn" d="M8 108H229M229 32V108"/>
    <path d="${treppe}"/>
    ${kapitel}
    ${botSeite(64, 108, 1.55)}
    <path d="M223 32V9M223 10h12l-3 4.6 3 4.6h-12"/>
    <path class="z-duenn z-strich" d="M104 46c30 -22 70 -28 112 -25"/><path class="z-voll" d="M220 21.4l-6.6 -2.4 0.4 5.6z"/>
    ${mass(112, 229, 122, '10 KAPITEL · 100 STUFEN')}`;
};

const TURNIER = () => {
  // K.-o.-Baum: acht Linien laufen auf einen Sieger zu
  let baum = '';
  const stufe = (x, ys, breit) => {
    const naechste = [];
    for (let i = 0; i < ys.length; i += 2) {
      const m = (ys[i] + ys[i + 1]) / 2;
      baum += `M${x} ${ys[i]}h${breit}V${ys[i + 1]}H${x}M${x + breit} ${m}h${breit}`;
      naechste.push(m);
    }
    return naechste;
  };
  let ys = Array.from({ length: 8 }, (_, i) => 14 + i * 13);
  let x = 26;
  while (ys.length > 1) { ys = stufe(x, ys, 20); x += 40; }
  const punkte = Array.from({ length: 8 }, (_, i) => `<circle class="z-voll" cx="23" cy="${14 + i * 13}" r="1.6"/>`).join('');
  return `
    <path d="${baum}"/>${punkte}
    <path class="z-duenn z-strich" d="M12 59.5h218"/>
    <g transform="translate(186 59.5)">
      <path d="M-13 -19h26v13a13 13 0 0 1-26 0z"/>
      <path d="M-13 -15h-7a7 7 0 0 0 7 11M13 -15h7a7 7 0 0 1-7 11"/>
      <path d="M0 7v8M-9 19h18M-6 15h12"/>
      <path class="z-duenn" d="M-7 -13v8a7 7 0 0 0 3 5"/>
    </g>
    ${mass(26, 146, 122, 'GRUPPE · K.O. · FINALE')}
    <text x="186" y="97" text-anchor="middle">1 HELM</text>`;
};

const ARENA = () => `
    <path d="M48 8h144v100H48z"/>
    <path class="z-duenn" d="M52 12h136v92H52z"/>
    <path class="z-duenn z-strich" d="M120 2v112M40 58h160"/>
    <path class="z-duenn" d="M48 20l12 -12M48 32l24 -24M192 84l-24 24M192 96l-12 12"/>
    ${botOben(82, 78, -28, 'spinner', 1.6)}
    ${botOben(160, 37, 152, 'balken', 1.6)}
    <path d="M117 62l6 -4M121 52l-2 -6M127 61l6 2"/><path class="z-duenn" d="M124 53l5 -7M114 66l-6 3M129 56l7 -2"/>
    ${mass(48, 192, 122, 'ALLES FREI')}
    <path class="z-duenn" d="M200 8h10M200 108h10M206 8v100"/><path class="z-voll" d="M206 8l-2 5h4zM206 108l-2 -5h4z"/>
    <text x="217" y="58" text-anchor="middle" transform="rotate(-90 217 58)">1 GEGEN 1 · MEHR</text>`;

const BILDER = { story: STORY, turnier: TURNIER, arena: ARENA };

export function modusBild(id) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 240 130');
  svg.setAttribute('class', `zeichnung zeichnung-${id}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = (BILDER[id] || ARENA)();
  // Volllinien bekommen die Länge 1: so lässt sich jede Linie beim Eintritt „zeichnen“ (siehe .eintritt in styles.css).
  // Strichpunktlinien und gefüllte Pfeile blenden nur ein – ihr Muster ginge sonst kaputt.
  svg.querySelectorAll('path:not(.z-strich):not(.z-voll), circle:not(.z-voll)').forEach((e, i) => { e.setAttribute('pathLength', '1'); e.style.setProperty('--nr', i); });
  return svg;
}
