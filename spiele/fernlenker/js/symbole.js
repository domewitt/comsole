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

// ---------- Die Gegenstände der Zimmer ----------
Object.assign(ZEICHNUNG, {
  // Garten
  zapfen: () => svg('Tannenzapfen', lin('fs-za', '#d8944a', '#6a3a14'),
    `<path d="M32 6 C46 14 50 34 44 48 C40 56 24 56 20 48 C14 34 18 14 32 6 Z" fill="url(#fs-za)"/>
     <path d="M22 22 Q32 28 42 22 M19 32 Q32 40 45 32 M20 42 Q32 50 44 42 M32 8 L32 54" fill="none" stroke-width="2.2"/>
     <path d="M30 6 C30 2 34 2 34 6" fill="none" stroke="#3a7a2a" stroke-width="3"/>`),
  hummel: () => svg('Hummel', lin('fs-hm', '#ffe070', '#f0a000'),
    `<ellipse cx="22" cy="22" rx="11" ry="8" fill="#e8f4ff" fill-opacity="0.85" transform="rotate(-25 22 22)"/><ellipse cx="42" cy="20" rx="11" ry="8" fill="#e8f4ff" fill-opacity="0.85" transform="rotate(25 42 20)"/>
     <ellipse cx="32" cy="38" rx="18" ry="15" fill="url(#fs-hm)"/>
     <path d="M20 32 Q32 38 44 32 M17 42 Q32 50 47 42" fill="none" stroke="#1a1a1a" stroke-width="6"/>
     <circle cx="32" cy="22" r="7" fill="#2a2a2a"/>${glanz('M24 30 C26 27 29 26 32 26')}`),
  zwerg: () => svg('Gartenzwerg', lin('fs-zw', '#ff5a4a', '#b01010'),
    `<path d="M32 2 L46 26 L18 26 Z" fill="url(#fs-zw)"/><circle cx="32" cy="32" r="9" fill="#f6d0a8"/>
     <path d="M22 36 Q32 56 42 36 Q32 42 22 36 Z" fill="#f4f4f4"/><path d="M18 48 L46 48 L44 62 L20 62 Z" fill="#3a5fb0"/>
     <circle cx="28" cy="31" r="1.6" fill="${K}"/><circle cx="36" cy="31" r="1.6" fill="${K}"/>`),
  matsch: () => svg('Matsch', rad('fs-mt', '#a87a4a', '#4a2e16', 0.4, 0.3),
    `<path d="M8 44 C4 34 14 26 22 30 C24 20 40 18 44 28 C54 24 62 34 56 44 C58 54 44 58 36 54 C28 60 12 58 8 44 Z" fill="url(#fs-mt)"/>
     <circle cx="20" cy="18" r="4" fill="#7a5432"/><circle cx="48" cy="14" r="3" fill="#7a5432"/>${glanz('M18 38 C20 34 24 33 28 34')}`),
  schlauch: () => svg('Wasserschlauch', lin('fs-sl2', '#5ad86a', '#1a7a2a') + lin('fs-wa', '#cfefff', '#3a9ae0', 1, 0),
    `<circle cx="22" cy="40" r="15" fill="none" stroke="url(#fs-sl2)" stroke-width="9"/><circle cx="22" cy="40" r="15" fill="none" stroke-width="2"/>
     <path d="M34 32 L44 22" stroke="url(#fs-sl2)" stroke-width="9"/><rect x="40" y="14" width="10" height="10" rx="2" fill="#ffb020" transform="rotate(45 45 19)"/>
     <path d="M50 14 Q58 10 62 4 M52 18 Q60 18 63 14 M48 10 Q52 4 54 1" fill="none" stroke="url(#fs-wa)" stroke-width="3"/>`),
  // Wohnzimmer
  dartpfeil: () => svg('Dartpfeil', lin('fs-dp', '#ff6a5a', '#b01a1a'),
    `<g transform="rotate(45 32 32)"><path d="M32 2 L34 12 L30 12 Z" fill="#c8ccd2"/><rect x="29" y="12" width="6" height="22" rx="2" fill="url(#fs-dp)"/>
     <rect x="31" y="34" width="2" height="10" fill="#c8ccd2" stroke-width="1.5"/><path d="M32 42 L22 60 L32 54 L42 60 Z" fill="#3a8ce0"/></g>`),
  fernbedienung: () => svg('Fernbedienung', lin('fs-fb', '#5a5d66', '#1a1b20', 1, 0),
    `<rect x="20" y="10" width="24" height="50" rx="7" fill="url(#fs-fb)"/><circle cx="32" cy="20" r="4.5" fill="#e8453c" stroke-width="2"/>
     ${[30, 38, 46].map((y) => `<circle cx="27" cy="${y}" r="2.6" fill="#b8bcc6" stroke-width="1.5"/><circle cx="37" cy="${y}" r="2.6" fill="#b8bcc6" stroke-width="1.5"/>`).join('')}
     <path d="M26 4 Q32 0 38 4 M22 8 Q32 -2 42 8" fill="none" stroke="#c77dff" stroke-width="2.5"/>`),
  murmeln: () => svg('Murmeln', rad('fs-m1', '#bfe6ff', '#1a7ad8') + rad('fs-m2', '#ffc0d0', '#d82a5a') + rad('fs-m3', '#c8ffd8', '#1aa85a'),
    `<circle cx="22" cy="40" r="13" fill="url(#fs-m1)"/><circle cx="44" cy="42" r="11" fill="url(#fs-m2)"/><circle cx="34" cy="20" r="11" fill="url(#fs-m3)"/>
     ${glanz('M16 36 C17 32 20 30 23 30')}${glanz('M29 16 C30 13 32 12 35 12')}`),
  kissen: () => svg('Sofakissen', lin('fs-ks', '#ffd87a', '#d8902a'),
    `<path d="M8 12 Q32 20 56 12 Q50 32 56 52 Q32 44 8 52 Q14 32 8 12 Z" fill="url(#fs-ks)"/>
     <circle cx="32" cy="32" r="3.5" fill="#a0601a" stroke-width="2"/><path d="M14 18 L28 30 M50 18 L36 30 M14 46 L28 34 M50 46 L36 34" fill="none" stroke-width="1.6" stroke-opacity="0.5"/>`),
  batterie: () => svg('Batterie', lin('fs-ba', '#3a3d46', '#121318', 1, 0) + lin('fs-bg', '#ffe25a', '#e0a000', 1, 0),
    `<rect x="26" y="4" width="12" height="7" rx="2" fill="#c8ccd2"/><rect x="16" y="10" width="32" height="50" rx="5" fill="url(#fs-ba)"/>
     <rect x="16" y="10" width="32" height="20" rx="5" fill="url(#fs-bg)"/><path d="M34 34 L26 46 L32 46 L28 56 L38 42 L32 42 L36 34 Z" fill="#ffe25a" stroke-width="2"/>
     <text x="32" y="25" font-family="system-ui,Arial" font-weight="900" font-size="12" text-anchor="middle" fill="${K}" stroke="none">+</text>`),
  // Küche
  erbsen: () => svg('Erbsen', lin('fs-es', '#8ad85a', '#3a8a1a') + rad('fs-eb', '#c8ff9a', '#3a9a1a'),
    `<path d="M6 40 C16 14 48 10 58 24 C48 40 20 52 6 40 Z" fill="url(#fs-es)"/>
     <circle cx="20" cy="34" r="6.5" fill="url(#fs-eb)" stroke-width="2"/><circle cx="32" cy="29" r="6.5" fill="url(#fs-eb)" stroke-width="2"/><circle cx="44" cy="25" r="6.5" fill="url(#fs-eb)" stroke-width="2"/>`),
  korken: () => svg('Sektkorken', lin('fs-kk', '#e8c08a', '#a0703a', 1, 0),
    `<path d="M20 30 C20 14 44 14 44 30 L40 56 L24 56 Z" fill="url(#fs-kk)"/><path d="M22 34 L42 34" stroke-width="2"/>
     ${[10, 20, 30, 40].map((x) => `<circle cx="${x + 8}" cy="${x % 20 ? 44 : 48}" r="1.3" fill="#7a5028" stroke="none"/>`).join('')}
     <path d="M10 10 L16 16 M54 10 L48 16 M32 2 L32 9" stroke="#ffd23f" stroke-width="3.5"/>`),
  banane: () => svg('Bananenschale', lin('fs-bn', '#fff07a', '#e8b010'),
    `<path d="M32 30 C22 34 10 44 6 58 C16 50 24 44 32 40 Z" fill="url(#fs-bn)"/><path d="M32 30 C42 34 54 44 58 58 C48 50 40 44 32 40 Z" fill="url(#fs-bn)"/>
     <path d="M32 30 C30 40 30 50 32 62 C34 50 34 40 32 30 Z" fill="url(#fs-bn)"/><path d="M28 32 C26 20 30 10 34 6 L38 8 C34 14 34 22 36 32 Z" fill="url(#fs-bn)"/>
     <rect x="32" y="2" width="6" height="6" rx="1" fill="#5a4a20" stroke-width="2"/>`),
  honig: () => svg('Honig', lin('fs-hg', '#ffc84a', '#c86a00', 1, 0),
    `<rect x="18" y="6" width="28" height="8" rx="2" fill="#e8453c"/><path d="M16 16 L48 16 C52 26 52 50 46 58 L18 58 C12 50 12 26 16 16 Z" fill="url(#fs-hg)"/>
     <path d="M16 22 C22 30 26 22 30 30 C34 38 38 26 48 24" fill="none" stroke="#ffe8a0" stroke-width="3"/>${glanz('M20 30 L20 50')}`),
  espresso: () => svg('Espresso', lin('fs-ep', '#ffffff', '#c8ccd2', 1, 0),
    `<path d="M24 4 C20 8 28 10 24 16 M34 2 C30 8 38 10 34 16" fill="none" stroke="#c8ccd2" stroke-width="2.5"/>
     <path d="M12 22 L46 22 L42 52 C40 56 18 56 16 52 Z" fill="url(#fs-ep)"/><ellipse cx="29" cy="22" rx="17" ry="4" fill="#4a2a12"/>
     <path d="M46 28 C58 28 58 44 44 44" fill="none" stroke-width="5"/><path d="M46 28 C58 28 58 44 44 44" fill="none" stroke="#ffffff" stroke-width="2"/>
     <ellipse cx="29" cy="58" rx="22" ry="4" fill="#e8ecf2"/>`),
  // Spielzimmer
  flummi: () => svg('Flummis', rad('fs-fl', '#ffb0d8', '#d81a6a') + rad('fs-f2', '#b0e8ff', '#1a8ad8'),
    `<circle cx="24" cy="38" r="15" fill="url(#fs-fl)"/><path d="M10 34 Q24 44 38 34" fill="none" stroke="#ffe04a" stroke-width="3"/>
     <circle cx="46" cy="20" r="10" fill="url(#fs-f2)"/><path d="M36 24 Q46 30 56 24" fill="none" stroke="#ffe04a" stroke-width="2.5"/>${glanz('M17 31 C19 28 22 27 25 27')}`),
  spielrakete: () => svg('Spielzeugrakete', lin('fs-spk', '#ffffff', '#c8d0dc', 1, 0) + lin('fs-spf', '#fff6a0', '#ff4a10'),
    rakete(31, 33, 1.15, 'fs-sp').replace(/#e5342b/g, '#3a8ce0')),
  baustein: () => svg('Baustein', lin('fs-bs', '#6ab0ff', '#1a5fb0'),
    `<path d="M6 30 L32 18 L58 30 L58 46 L32 58 L6 46 Z" fill="url(#fs-bs)"/><path d="M6 30 L32 42 L58 30 M32 42 L32 58" fill="none"/>
     ${[[20, 26], [32, 20], [44, 26], [32, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" fill="#8ac4ff" stroke-width="2"/>`).join('')}`),
  feder: () => svg('Sprungfeder', lin('fs-fd', '#f4f6f8', '#8a92a3', 1, 0),
    `<path d="M16 54 L48 48 L16 42 L48 36 L16 30 L48 24 L16 18" fill="none" stroke="url(#fs-fd)" stroke-width="5"/>
     <rect x="12" y="52" width="40" height="7" rx="2" fill="#e8453c"/><rect x="12" y="8" width="40" height="7" rx="2" fill="#3a8ce0"/>`),
  aufzieher: () => svg('Aufziehschlüssel', lin('fs-az', '#ffe07a', '#c88a10'),
    `<rect x="29" y="30" width="6" height="30" rx="2" fill="url(#fs-az)"/>
     <path d="M32 32 C18 40 8 30 12 18 C16 8 28 12 32 24 C36 12 48 8 52 18 C56 30 46 40 32 32 Z" fill="url(#fs-az)"/>
     <circle cx="22" cy="22" r="3.5" fill="#fff6c0" stroke-width="2"/><circle cx="42" cy="22" r="3.5" fill="#fff6c0" stroke-width="2"/>`),
  // Bad
  ente: () => svg('Quietscheente', lin('fs-en', '#ffe85a', '#f0b000'),
    `<path d="M8 40 C8 30 20 30 26 34 C24 22 30 12 40 14 C50 16 50 28 44 32 C56 32 58 44 50 52 C42 58 14 58 8 40 Z" fill="url(#fs-en)"/>
     <path d="M48 20 L60 22 L50 27 Z" fill="#ff7a1a"/><circle cx="42" cy="21" r="2.4" fill="${K}"/>${glanz('M14 40 C16 36 20 35 24 37')}`),
  foehn: () => svg('Föhn', lin('fs-fo', '#ff9ac0', '#c82a6a', 1, 0),
    `<path d="M6 18 C6 8 40 8 44 14 L44 30 C40 36 6 36 6 26 Z" fill="url(#fs-fo)"/><rect x="44" y="16" width="8" height="12" rx="2" fill="#5a5d66"/>
     <path d="M18 34 L26 34 L24 60 L16 60 Z" fill="url(#fs-fo)"/><circle cx="16" cy="22" r="5" fill="#ffffff" stroke-width="2"/>
     <path d="M56 14 Q62 18 58 22 M56 24 Q62 28 58 32" fill="none" stroke="#ff8a2a" stroke-width="3"/>`),
  seife: () => svg('Seife', lin('fs-se', '#ffe0ea', '#e88aa8'),
    `<path d="M10 34 C10 26 18 24 32 24 C46 24 54 26 54 34 L54 42 C54 50 46 52 32 52 C18 52 10 50 10 42 Z" fill="url(#fs-se)"/>
     <ellipse cx="32" cy="32" rx="20" ry="6" fill="#fff0f4" stroke-width="2"/>
     <circle cx="20" cy="14" r="6" fill="#e8f8ff" fill-opacity="0.8" stroke-width="2"/><circle cx="38" cy="10" r="4" fill="#e8f8ff" fill-opacity="0.8" stroke-width="2"/><circle cx="50" cy="16" r="3" fill="#e8f8ff" fill-opacity="0.8" stroke-width="2"/>`),
  schaum: () => svg('Schaumkrone', lin('fs-sk', '#ffffff', '#b8dcef'),
    `<path d="M10 46 C2 46 2 34 12 34 C10 24 22 20 26 26 C28 14 44 14 44 26 C50 20 62 26 56 36 C64 38 62 50 52 50 L14 50 C12 50 10 48 10 46 Z" fill="url(#fs-sk)"/>
     <path d="M12 50 L52 50 L48 58 L16 58 Z" fill="#7fc4e8"/>${glanz('M18 32 C19 28 22 26 25 27')}`),
  brause: () => svg('Brausetablette', rad('fs-br', '#e0f6ff', '#3a9ae0', 0.4, 0.3),
    `<circle cx="32" cy="40" r="18" fill="url(#fs-br)"/><path d="M18 40 L46 40" stroke-width="2"/>
     <circle cx="20" cy="14" r="4" fill="#ffffff" fill-opacity="0.8" stroke-width="2"/><circle cx="32" cy="8" r="3" fill="#ffffff" fill-opacity="0.8" stroke-width="2"/><circle cx="44" cy="15" r="5" fill="#ffffff" fill-opacity="0.8" stroke-width="2"/>`),
});

const cache = {};
export function symbol(art) {
  if (!ZEICHNUNG[art]) return '';
  return cache[art] || (cache[art] = ZEICHNUNG[art]());
}
export const SYMBOL_ARTEN = Object.keys(ZEICHNUNG);
