// Eigene Symbole für die Gegenstände (statt Emojis): kleine SVG-Zeichnungen, 64 × 64, mit Verlauf und dunkler Kontur,
// damit sie auf jedem Hintergrund lesbar sind. symbol(art) gibt das SVG als Text zurück.
// Die Verläufe tragen den Namen des Gegenstands; gleiche Namen haben überall dieselbe Definition.

const K = '#14161d'; // Kontur
const svg = (art, defs, inhalt) =>
  `<svg class="sym" viewBox="0 0 64 64" aria-label="${art}"><defs>${defs}</defs><g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inhalt}</g></svg>`;
const lin = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rad = (id, a, b, cx = 0.4, cy = 0.35) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.7"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const glanz = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="0.75" stroke-width="2.5"/>`;

// Eine Rakete, Spitze nach oben rechts, als Gruppe an (x, y) mit Größe s
const rakete = (x, y, s, id) => `<g transform="translate(${x} ${y}) rotate(45) scale(${s})">
  <path d="M-4 14 L0 26 L4 14 Z" fill="url(#${id}f)" stroke-width="2"/>
  <path d="M-9 8 L-9 15 L-5 12 Z M9 8 L9 15 L5 12 Z" fill="#e5342b"/>
  <path d="M-6 13 L-6 -6 C-6 -14 0 -20 0 -20 C0 -20 6 -14 6 -6 L6 13 Z" fill="url(#${id}k)"/>
  <path d="M-6 -6 C-6 -14 0 -20 0 -20 C0 -20 6 -14 6 -6 Z" fill="#e5342b"/>
  <circle cx="0" cy="1" r="2.6" fill="#6cc8ff" stroke-width="2"/>
</g>`;

const ZEICHNUNG = {
  turbo: () => svg('Turbo', lin('fs-tu', '#fff3a0', '#ff7a00'),
    [8, 24, 40].map((x) => `<path d="M${x} 14 L${x + 14} 32 L${x} 50 L${x + 8} 50 L${x + 22} 32 L${x + 8} 14 Z" fill="url(#fs-tu)"/>`).join('')),

  nitro: () => svg('Nitro', lin('fs-ni', '#7fd2ff', '#1a5fd0', 1, 0) + lin('fs-nf', '#fff2a0', '#ff3a1a'),
    `<path d="M33 1 C40 7 43 12 40 17 L24 17 C21 12 25 9 28 5 C29 8 30 9 31 9 C31 6 32 4 33 1 Z" fill="url(#fs-nf)" stroke-width="2"/>
     <path d="M32 9 C35 12 36 14 34 17 L29 17 C28 15 30 12 32 9 Z" fill="#fff6c0" stroke="none"/>
     <rect x="26" y="14" width="12" height="8" rx="2" fill="#9aa3b5"/>
     <rect x="18" y="20" width="28" height="40" rx="9" fill="url(#fs-ni)"/>
     <rect x="18" y="32" width="28" height="12" fill="#ff8a1a"/>
     <text x="32" y="42" font-family="system-ui,Arial" font-weight="900" font-size="10" text-anchor="middle" fill="#fff" stroke="none">N₂O</text>
     ${glanz('M24 26 L24 54')}`),

  rakete: () => svg('Rakete', lin('fs-rak', '#ffffff', '#9aa3b5', 1, 0) + lin('fs-raf', '#fff6a0', '#ff4a10'),
    rakete(31, 33, 1.15, 'fs-ra')),

  dreirakete: () => svg('Dreifachrakete', lin('fs-drk', '#ffffff', '#9aa3b5', 1, 0) + lin('fs-drf', '#fff6a0', '#ff4a10'),
    `<circle cx="47" cy="17" r="13" fill="none" stroke="#ff2a6a" stroke-width="3"/><circle cx="47" cy="17" r="5" fill="#ff2a6a" stroke-width="2"/>
     ${rakete(16, 30, 0.62, 'fs-dr')}${rakete(26, 44, 0.62, 'fs-dr')}${rakete(36, 54, 0.62, 'fs-dr')}`),

  kugel: () => svg('Funkenkugeln', rad('fs-ku', '#ffffff', '#1f9fff') + rad('fs-kh', '#7fe3ff', 'transparent', 0.5, 0.5),
    `<circle cx="32" cy="32" r="29" fill="url(#fs-kh)" stroke="none" opacity="0.6"/>
     <circle cx="32" cy="32" r="17" fill="url(#fs-ku)"/>
     <path d="M10 18 L18 24 M54 18 L46 24 M10 46 L18 40 M54 46 L46 40 M32 4 L32 12 M32 60 L32 52" stroke="#7fe3ff" stroke-width="3.5"/>
     <path d="M35 21 L27 33 L33 33 L29 43 L38 30 L32 30 Z" fill="#fff8b0" stroke-width="2"/>`),

  oel: () => svg('Ölfleck', rad('fs-oe', '#5a5048', '#0e0b08', 0.35, 0.3) + lin('fs-ob', '#4a3f35', '#120e0a'),
    `<path d="M6 46 C4 38 14 36 20 38 C24 32 38 32 44 37 C52 34 62 40 58 48 C56 56 42 58 32 56 C20 58 8 54 6 46 Z" fill="url(#fs-ob)"/>
     <path d="M32 6 C32 6 18 24 18 33 C18 41 24 46 32 46 C40 46 46 41 46 33 C46 24 32 6 32 6 Z" fill="url(#fs-oe)"/>
     ${glanz('M26 26 C24 30 24 34 26 37')}<ellipse cx="44" cy="50" rx="5" ry="1.8" fill="#fff" opacity="0.35" stroke="none"/>`),

  mine: () => svg('Mine', rad('fs-mi', '#6a6e78', '#16181d', 0.35, 0.3),
    `${[0, 1, 2, 3, 4].map((k) => { const w = Math.PI + (k / 4) * Math.PI, x = 32 + Math.cos(w) * 22, y = 42 + Math.sin(w) * 22, x2 = 32 + Math.cos(w) * 28, y2 = 42 + Math.sin(w) * 28; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke-width="5"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3" fill="#c9ccd4" stroke-width="2"/>`; }).join('')}
     <path d="M8 46 C8 30 18 20 32 20 C46 20 56 30 56 46 Z" fill="url(#fs-mi)"/>
     <rect x="4" y="44" width="56" height="8" rx="4" fill="#2a2c31"/>
     <circle cx="32" cy="22" r="6" fill="#ff2a2a" stroke-width="2"/><circle cx="30" cy="20" r="2" fill="#fff" stroke="none"/>
     ${glanz('M16 38 C18 31 22 28 26 27')}`),

  schild: () => svg('Schild', lin('fs-sc', '#c9f4ff', '#1d8fe0') + lin('fs-si', '#ffffff', '#7fe3ff'),
    `<path d="M32 4 L54 12 C54 34 46 50 32 60 C18 50 10 34 10 12 Z" fill="url(#fs-sc)"/>
     <path d="M32 13 L45 18 C45 32 40 42 32 49 C24 42 19 32 19 18 Z" fill="url(#fs-si)" stroke-width="2" opacity="0.85"/>
     <path d="M32 22 L34.5 28 L41 28 L36 32 L38 38.5 L32 34.5 L26 38.5 L28 32 L23 28 L29.5 28 Z" fill="#1d8fe0" stroke-width="1.5"/>`),

  stoer: () => svg('Störsender', lin('fs-st', '#e2b8ff', '#7a2ad0'),
    `<path d="M14 18 C9 23 9 31 14 36 M50 18 C55 23 55 31 50 36 M8 12 C0 21 0 33 8 42 M56 12 C64 21 64 33 56 42" fill="none" stroke="#c77dff" stroke-width="3.5"/>
     <path d="M32 26 L20 60 L26 60 L32 44 L38 60 L44 60 Z" fill="url(#fs-st)"/>
     <path d="M25 46 L39 46" stroke-width="2.5"/>
     <circle cx="32" cy="22" r="8" fill="url(#fs-st)"/><circle cx="29.5" cy="19.5" r="2.5" fill="#fff" stroke="none"/>
     <path d="M20 4 L26 11 L22 12 L28 18" fill="none" stroke="#ffe14a" stroke-width="2.5"/>`),

  schleim: () => svg('Schleim', rad('fs-sl', '#d6ff9a', '#2f9a10', 0.4, 0.3),
    `<path d="M10 40 C6 30 14 18 24 20 C28 10 42 10 46 20 C56 18 60 32 54 40 C56 46 54 50 50 50 L50 58 C50 62 44 62 44 58 L44 52 C40 54 36 54 34 52 L34 60 C34 64 28 64 28 60 L28 52 C24 52 20 52 18 50 L18 54 C18 58 12 58 12 54 L12 48 C8 46 8 42 10 40 Z" fill="url(#fs-sl)"/>
     <circle cx="24" cy="32" r="5" fill="#fff" stroke-width="2"/><circle cx="40" cy="32" r="5" fill="#fff" stroke-width="2"/>
     <circle cx="25" cy="33" r="2.2" fill="${K}" stroke="none"/><circle cx="41" cy="33" r="2.2" fill="${K}" stroke="none"/>
     <path d="M27 42 C30 45 34 45 37 42" fill="none" stroke-width="2.5"/>
     <circle cx="50" cy="12" r="3" fill="#b8f57a" stroke-width="2"/><circle cx="56" cy="20" r="2" fill="#b8f57a" stroke-width="1.5"/>
     ${glanz('M18 26 C20 22 24 21 26 22')}`),

  huepfer: () => svg('Hüpfer', lin('fs-hu', '#fff6a0', '#f0a000') + lin('fs-hf', '#e8ecf2', '#8a92a3', 1, 0),
    `<rect x="12" y="52" width="40" height="8" rx="3" fill="#5a606e"/>
     <path d="M18 50 L46 44 L18 38 L46 32 L18 26" fill="none" stroke="${K}" stroke-width="7"/>
     <path d="M18 50 L46 44 L18 38 L46 32 L18 26" fill="none" stroke="url(#fs-hf)" stroke-width="3.5"/>
     <path d="M32 2 L46 16 L38 16 L38 24 L26 24 L26 16 L18 16 Z" fill="url(#fs-hu)"/>`),

  blitz: () => svg('Blitz', lin('fs-bw', '#ffffff', '#aab4c8') + lin('fs-bl', '#ffffb0', '#ffb800'),
    `<path d="M14 32 C6 32 4 22 12 19 C12 10 24 6 30 12 C34 4 50 6 50 16 C58 16 62 26 54 31 C56 34 52 36 48 36 L18 36 C14 36 12 34 14 32 Z" fill="url(#fs-bw)"/>
     <path d="M34 26 L20 46 L30 46 L24 62 L46 38 L35 38 L42 26 Z" fill="url(#fs-bl)"/>
     ${glanz('M16 24 C17 19 21 16 26 16')}`),
};

const cache = {};
export function symbol(art) {
  if (!ZEICHNUNG[art]) return '';
  return cache[art] || (cache[art] = ZEICHNUNG[art]());
}
export const SYMBOL_ARTEN = Object.keys(ZEICHNUNG);
