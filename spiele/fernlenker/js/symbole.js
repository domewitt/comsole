// Eigene Symbole für die Gegenstände (statt Emojis): kleine SVG-Zeichnungen, 64 × 64, mit Verlauf und dunkler Kontur,
// damit sie auf jedem Hintergrund lesbar sind. symbol(art) gibt das SVG als Text zurück.
// Die Verläufe tragen den Namen des Gegenstands; gleiche Namen haben überall dieselbe Definition.

const K = '#14161d'; // Kontur
const svg = (art, defs, inhalt) =>
  `<svg class="sym" viewBox="0 0 64 64" role="img" aria-label="${art}"><defs>${defs}</defs><g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inhalt}</g></svg>`;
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
  // Garten
  hummel: () => svg('Hummel', lin('fs-hm', '#ffe070', '#f0a000'),
    `<ellipse cx="22" cy="22" rx="11" ry="8" fill="#e8f4ff" fill-opacity="0.85" transform="rotate(-25 22 22)"/><ellipse cx="42" cy="20" rx="11" ry="8" fill="#e8f4ff" fill-opacity="0.85" transform="rotate(25 42 20)"/>
     <ellipse cx="32" cy="38" rx="18" ry="15" fill="url(#fs-hm)"/>
     <path d="M20 32 Q32 38 44 32 M17 42 Q32 50 47 42" fill="none" stroke="#1a1a1a" stroke-width="6"/>
     <circle cx="32" cy="22" r="7" fill="#2a2a2a"/>${glanz('M24 30 C26 27 29 26 32 26')}`),
  zwerg: () => svg('Gartenzwerg', lin('fs-zw', '#ff5a4a', '#b01010'),
    `<path d="M32 2 L46 26 L18 26 Z" fill="url(#fs-zw)"/><circle cx="32" cy="32" r="9" fill="#f6d0a8"/>
     <path d="M22 36 Q32 56 42 36 Q32 42 22 36 Z" fill="#f4f4f4"/><path d="M18 48 L46 48 L44 62 L20 62 Z" fill="#3a5fb0"/>
     <circle cx="32" cy="33" r="3" fill="#eeb08c" stroke-width="2"/><path d="M22 51 L42 51" stroke-width="2.5"/>${glanz('M27 18 L31 9')}`),
  schlauch: () => svg('Wasserschlauch', lin('fs-sl2', '#5ad86a', '#1a7a2a') + lin('fs-wa', '#cfefff', '#3a9ae0', 1, 0),
    `<circle cx="22" cy="40" r="15" fill="none" stroke="url(#fs-sl2)" stroke-width="9"/><circle cx="22" cy="40" r="15" fill="none" stroke-width="2"/>
     <path d="M34 32 L44 22" stroke="url(#fs-sl2)" stroke-width="9"/><rect x="40" y="14" width="10" height="10" rx="2" fill="#ffb020" transform="rotate(45 45 19)"/>
     <path d="M50 14 Q58 10 62 4 M52 18 Q60 18 63 14 M48 10 Q52 4 54 1" fill="none" stroke="url(#fs-wa)" stroke-width="3"/>`),
  // Wohnzimmer
  dartpfeil: () => svg('Dartpfeil', lin('fs-dp', '#ff6a5a', '#b01a1a'),
    `<g transform="rotate(45 32 32)"><path d="M32 2 L34 12 L30 12 Z" fill="#c8ccd2"/><rect x="29" y="12" width="6" height="22" rx="2" fill="url(#fs-dp)"/>
     <rect x="31" y="34" width="2" height="10" fill="#c8ccd2" stroke-width="1.5"/><path d="M32 42 L22 60 L32 54 L42 60 Z" fill="#3a8ce0"/></g>`),
  fernbedienung: () => svg('Fernbedienung', lin('fs-fb', '#6a6e7c', '#24262e', 1, 0),
    `<g transform="rotate(14 32 34)"><rect x="18" y="5" width="28" height="56" rx="8" fill="url(#fs-fb)"/><circle cx="25" cy="13" r="3.2" fill="#ff4a4a" stroke-width="2"/>
     <circle cx="32" cy="28" r="11" fill="#8affd8"/><path d="M32 22 L25 28 L32 34 Z M40 22 L33 28 L40 34 Z" fill="#14161d" stroke-width="1"/>
     ${[['#ff7a5a', 24], ['#6ad86a', 32], ['#5ab4ff', 40]].map(([f, x]) => `<circle cx="${x}" cy="46" r="2.8" fill="${f}" stroke-width="1.5"/><circle cx="${x}" cy="54" r="2.8" fill="#dfe4ea" stroke-width="1.5"/>`).join('')}</g>`),
  kissen: () => svg('Sofakissen', lin('fs-ks', '#ffd87a', '#d8902a'),
    `<path d="M8 12 Q32 20 56 12 Q50 32 56 52 Q32 44 8 52 Q14 32 8 12 Z" fill="url(#fs-ks)"/>
     <circle cx="32" cy="32" r="3.5" fill="#a0601a" stroke-width="2"/><path d="M14 18 L28 30 M50 18 L36 30 M14 46 L28 34 M50 46 L36 34" fill="none" stroke-width="1.6" stroke-opacity="0.5"/>`),
  batterie: () => svg('Batterie', lin('fs-ba', '#3a3d46', '#121318', 1, 0) + lin('fs-bg', '#ffe25a', '#e0a000', 1, 0),
    `<rect x="26" y="4" width="12" height="7" rx="2" fill="#c8ccd2"/><rect x="16" y="10" width="32" height="50" rx="5" fill="url(#fs-ba)"/>
     <rect x="16" y="10" width="32" height="20" rx="5" fill="url(#fs-bg)"/><path d="M34 34 L26 46 L32 46 L28 56 L38 42 L32 42 L36 34 Z" fill="#ffe25a" stroke-width="2"/>
     <text x="32" y="25" font-family="system-ui,Arial" font-weight="900" font-size="12" text-anchor="middle" fill="${K}" stroke="none">+</text>`),
  // Küche
  korken: () => svg('Sektkorken', lin('fs-kk', '#e8c08a', '#a0703a', 1, 0),
    `<path d="M20 30 C20 14 44 14 44 30 L40 56 L24 56 Z" fill="url(#fs-kk)"/><path d="M22 34 L42 34" stroke-width="2"/>
     ${[10, 20, 30, 40].map((x) => `<circle cx="${x + 8}" cy="${x % 20 ? 44 : 48}" r="1.3" fill="#7a5028" stroke="none"/>`).join('')}
     <path d="M10 10 L16 16 M54 10 L48 16 M32 2 L32 9" stroke="#ffd23f" stroke-width="3.5"/>`),
  banane: () => svg('Bananenschale', lin('fs-bn', '#fff07a', '#e8b010'),
    `<path d="M32 30 C22 34 10 44 6 58 C16 50 24 44 32 40 Z" fill="url(#fs-bn)"/><path d="M32 30 C42 34 54 44 58 58 C48 50 40 44 32 40 Z" fill="url(#fs-bn)"/>
     <path d="M32 30 C30 40 30 50 32 62 C34 50 34 40 32 30 Z" fill="url(#fs-bn)"/><path d="M28 32 C26 20 30 10 34 6 L38 8 C34 14 34 22 36 32 Z" fill="url(#fs-bn)"/>
     <rect x="32" y="2" width="6" height="6" rx="1" fill="#5a4a20" stroke-width="2"/>`),
  espresso: () => svg('Espresso', lin('fs-ep', '#ffffff', '#c8ccd2', 1, 0),
    `<path d="M24 4 C20 8 28 10 24 16 M34 2 C30 8 38 10 34 16" fill="none" stroke="#c8ccd2" stroke-width="2.5"/>
     <path d="M12 22 L46 22 L42 52 C40 56 18 56 16 52 Z" fill="url(#fs-ep)"/><ellipse cx="29" cy="22" rx="17" ry="4" fill="#4a2a12"/>
     <path d="M46 28 C58 28 58 44 44 44" fill="none" stroke-width="5"/><path d="M46 28 C58 28 58 44 44 44" fill="none" stroke="#ffffff" stroke-width="2"/>
     <ellipse cx="29" cy="58" rx="22" ry="4" fill="#e8ecf2"/>`),
  // Spielzimmer
  flummi: () => svg('Flummi', rad('fs-fl', '#ffb0d8', '#d81a6a') + rad('fs-f2', '#b0e8ff', '#1a8ad8'),
    `<circle cx="24" cy="38" r="15" fill="url(#fs-fl)"/><path d="M10 34 Q24 44 38 34" fill="none" stroke="#ffe04a" stroke-width="3"/>
     <circle cx="46" cy="20" r="10" fill="url(#fs-f2)"/><path d="M36 24 Q46 30 56 24" fill="none" stroke="#ffe04a" stroke-width="2.5"/>${glanz('M17 31 C19 28 22 27 25 27')}`),
  spielrakete: () => svg('Spielzeugrakete', lin('fs-spk', '#ffffff', '#c8d0dc', 1, 0) + lin('fs-spf', '#fff6a0', '#ff4a10'),
    rakete(31, 33, 1.15, 'fs-sp').replace(/#e5342b/g, '#3a8ce0')),
  baustein: () => svg('Baustein', lin('fs-bs', '#6ab0ff', '#1a5fb0'),
    `<path d="M6 30 L32 18 L58 30 L58 46 L32 58 L6 46 Z" fill="url(#fs-bs)"/><path d="M6 30 L32 42 L58 30 M32 42 L32 58" fill="none"/>
     ${[[20, 26], [32, 20], [44, 26], [32, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" fill="#8ac4ff" stroke-width="2"/>`).join('')}`),
  aufzieher: () => svg('Aufziehschlüssel', lin('fs-az', '#ffe07a', '#c88a10'),
    `<rect x="29" y="30" width="6" height="30" rx="2" fill="url(#fs-az)"/>
     <path d="M32 32 C18 40 8 30 12 18 C16 8 28 12 32 24 C36 12 48 8 52 18 C56 30 46 40 32 32 Z" fill="url(#fs-az)"/>
     <circle cx="22" cy="22" r="3.5" fill="#fff6c0" stroke-width="2"/><circle cx="42" cy="22" r="3.5" fill="#fff6c0" stroke-width="2"/>`),
  // Bad
  ente: () => svg('Quietscheente', lin('fs-en', '#ffe85a', '#f0b000'),
    `<path d="M8 40 C8 30 20 30 26 34 C24 22 30 12 40 14 C50 16 50 28 44 32 C56 32 58 44 50 52 C42 58 14 58 8 40 Z" fill="url(#fs-en)"/>
     <path d="M48 20 L60 22 L50 27 Z" fill="#ff7a1a"/><path d="M30 36 Q38 41 46 34" fill="none" stroke="#3a8ce0" stroke-width="4"/>${glanz('M14 40 C16 36 20 35 24 37')}`),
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
  // Zweite Runde
  schneckenhaus: () => svg('Schneckenhaus', rad('fs-sh', '#f0d090', '#a0702a'),
    `<path d="M8 50 C8 26 24 10 40 12 C54 14 60 28 54 40 C48 52 30 52 26 40 C22 30 32 24 38 28 C44 32 40 40 34 38" fill="url(#fs-sh)"/>
     <path d="M54 40 C48 52 30 52 26 40 C22 30 32 24 38 28 C44 32 40 40 34 38" fill="none" stroke-width="2.5"/><path d="M6 52 L58 52" stroke-width="3"/>${glanz('M16 34 C18 26 24 20 30 18')}`),
  sprenger: () => svg('Rasensprenger', lin('fs-rs', '#7fd2ff', '#1a6ab0', 1, 0),
    `<rect x="14" y="48" width="36" height="10" rx="3" fill="#2fa84a"/><rect x="29" y="26" width="6" height="24" fill="#c8ccd2"/>
     <path d="M20 24 L44 24 L40 30 L24 30 Z" fill="url(#fs-rs)"/>
     <path d="M24 22 Q12 10 4 14 M32 20 Q32 6 32 2 M40 22 Q52 10 60 14 M20 26 Q8 26 4 30 M44 26 Q56 26 60 30" fill="none" stroke="#7fd2ff" stroke-width="2.5"/>`),
  schirm: () => svg('Sonnenschirm', lin('fs-sr', '#ffb060', '#e05a1a'),
    `<path d="M4 30 C8 12 56 12 60 30 C52 26 44 26 32 30 C20 26 12 26 4 30 Z" fill="url(#fs-sr)"/>
     <path d="M32 14 L32 30 M18 18 L20 28 M46 18 L44 28" fill="none" stroke-width="2"/><path d="M32 30 L32 58" stroke-width="4"/><path d="M24 58 L40 58" stroke-width="4"/>`),
  zwecke: () => svg('Reißzwecken', rad('fs-zk', '#ff8a7a', '#c01a1a') + rad('fs-zb', '#9acaff', '#1a5fd0'),
    `<ellipse cx="22" cy="44" rx="14" ry="6" fill="url(#fs-zk)"/><path d="M22 40 L22 18" stroke="#c8ccd2" stroke-width="3.5"/><path d="M22 14 L22 18" stroke-width="3"/>
     <ellipse cx="44" cy="50" rx="12" ry="5" fill="url(#fs-zb)"/><path d="M44 46 L44 28" stroke="#c8ccd2" stroke-width="3.5"/>`),
  wolle: () => svg('Wollknäuel', rad('fs-wo', '#ffa0d0', '#b02a6a'),
    `<circle cx="30" cy="32" r="22" fill="url(#fs-wo)"/>
     <path d="M12 22 Q30 34 48 18 M10 36 Q30 46 50 30 M16 48 Q32 52 46 44 M22 12 Q34 30 30 54" fill="none" stroke-width="2"/>
     <path d="M50 44 Q58 52 60 62" fill="none" stroke="#d84a8a" stroke-width="3"/>`),
  apfel: () => svg('Apfel', rad('fs-ap', '#ff7a6a', '#b01010'),
    `<path d="M32 18 C20 10 6 18 8 34 C10 50 22 60 32 54 C42 60 54 50 56 34 C58 18 44 10 32 18 Z" fill="url(#fs-ap)"/>
     <path d="M32 18 C32 12 34 8 36 4" fill="none" stroke="#5a3a1a" stroke-width="3"/><path d="M36 10 C42 4 50 6 52 10 C46 14 40 14 36 10 Z" fill="#4aa83a" stroke-width="2"/>${glanz('M16 30 C17 24 21 21 25 21')}`),
  mixer: () => svg('Mixer', lin('fs-mx', '#d8dee6', '#7a8a9a', 1, 0),
    `<path d="M18 6 L46 6 L42 34 L22 34 Z" fill="#cfefff" fill-opacity="0.8"/><path d="M24 26 L40 22 M24 20 L40 26" stroke="#7a8a9a" stroke-width="2"/>
     <rect x="16" y="34" width="32" height="24" rx="5" fill="url(#fs-mx)"/><circle cx="32" cy="46" r="5" fill="#e8453c" stroke-width="2"/>
     <path d="M50 14 Q58 10 60 18 M52 24 Q60 22 62 30" fill="none" stroke="#c77dff" stroke-width="2.5"/>`),
  deckel: () => svg('Topfdeckel', lin('fs-dk', '#f0f4f8', '#8a96a3'),
    `<ellipse cx="32" cy="40" rx="26" ry="12" fill="url(#fs-dk)"/><path d="M8 38 C12 22 52 22 56 38" fill="url(#fs-dk)"/>
     <rect x="24" y="16" width="16" height="8" rx="3" fill="#3a3d46"/>${glanz('M16 34 C20 28 28 26 34 26')}`),
  walkie: () => svg('Walkie-Talkie', lin('fs-wt', '#ffd060', '#d88a10', 1, 0),
    `<rect x="40" y="2" width="5" height="16" rx="2" fill="#3a3d46"/><rect x="16" y="14" width="32" height="46" rx="6" fill="url(#fs-wt)"/>
     <rect x="22" y="20" width="20" height="12" rx="2" fill="#9fe8c0"/>${[38, 44, 50].map((y) => `<path d="M22 ${y} L42 ${y}" stroke-width="2"/>`).join('')}
     <path d="M50 6 Q58 10 56 18 M54 2 Q64 8 60 20" fill="none" stroke="#c77dff" stroke-width="2.5"/>`),
  teddy: () => svg('Teddy', rad('fs-td', '#e0a870', '#8a5420'),
    `<circle cx="16" cy="14" r="7" fill="url(#fs-td)"/><circle cx="48" cy="14" r="7" fill="url(#fs-td)"/><circle cx="32" cy="26" r="16" fill="url(#fs-td)"/>
     <ellipse cx="32" cy="50" rx="18" ry="12" fill="url(#fs-td)"/><ellipse cx="32" cy="31" rx="7" ry="5" fill="#f4d8b0" stroke-width="2"/>
     <ellipse cx="32" cy="53" rx="9" ry="7" fill="#f4d8b0" stroke-width="2"/><path d="M32 42 L22 37 L22 47 Z M32 42 L42 37 L42 47 Z" fill="#e8453c" stroke-width="2"/><circle cx="32" cy="42" r="2.5" fill="#b01a1a" stroke-width="1.5"/>${glanz('M21 21 C22 16 26 13 31 13')}`),
  badekugel: () => svg('Badekugel', rad('fs-bk', '#e0c0ff', '#6a2ab0'),
    `<circle cx="32" cy="36" r="22" fill="url(#fs-bk)"/>
     ${[[22, 28], [38, 24], [44, 40], [28, 46], [34, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#ffd0f0" stroke="none"/>`).join('')}
     <circle cx="20" cy="8" r="4" fill="#e8f8ff" fill-opacity="0.8" stroke-width="2"/><circle cx="44" cy="6" r="3" fill="#e8f8ff" fill-opacity="0.8" stroke-width="2"/>${glanz('M16 30 C17 24 21 20 26 19')}`),
  // Seit 3.0: Schockwelle, Spitzenjäger, Abschleppseil und die Clous
  giesskanne: () => svg('Gießkanne', lin('fs-gk', '#8ae0e4', '#2a8a94'),
    `<path d="M22 24 C22 8 44 8 44 24" fill="none" stroke-width="8"/><path d="M22 24 C22 8 44 8 44 24" fill="none" stroke="#ffb42a" stroke-width="3.5"/>
     <path d="M28 44 L12 24 L6 28 L4 18 L16 14 L17 21 L32 34 Z" fill="#ffb42a"/><path d="M24 24 L54 24 L58 54 C58 60 22 60 22 54 Z" fill="url(#fs-gk)"/>
     <path d="M4 32 L2 40 M10 34 L10 44" stroke="#5ab4ff" stroke-width="3.5"/>${[0, 1, 2, 3, 4].map((k) => `<circle cx="${(42 + Math.cos(k * 1.257) * 5).toFixed(1)}" cy="${(42 + Math.sin(k * 1.257) * 5).toFixed(1)}" r="3.4" fill="#ffe04a" stroke-width="1.5"/>`).join('')}<circle cx="42" cy="42" r="3" fill="#ff8ab8" stroke-width="1.5"/>`),
  maulwurf: () => svg('Maulwurf', rad('fs-mw', '#7a6c78', '#3a3038') + lin('fs-me', '#a87850', '#5a3a22'),
    `<path d="M3 60 C6 44 18 40 32 40 C46 40 58 44 61 60 Z" fill="url(#fs-me)"/><path d="M15 50 C13 28 20 14 32 14 C44 14 51 28 49 50 Z" fill="url(#fs-mw)"/>
     <path d="M18 24 C18 8 46 8 46 24 Z" fill="#ffc42a"/><circle cx="32" cy="18" r="5" fill="#fff8c0" stroke-width="2.5"/><ellipse cx="32" cy="36" rx="5.5" ry="4.5" fill="#ff9aa8"/>
     ${[10, 54].map((x) => `<path d="M${x - 8} 54 L${x - 7} 43 L${x - 3} 47 L${x} 41 L${x + 3} 47 L${x + 7} 43 L${x + 8} 54 Z" fill="#ffb0b8" stroke-width="2.5"/>`).join('')}<circle cx="24" cy="56" r="2.5" fill="#c89870" stroke="none"/><circle cx="40" cy="55" r="2" fill="#c89870" stroke="none"/>`),
  gartenschnur: () => svg('Gartenschnur', lin('fs-gs', '#cde070', '#7a9a30'),
    `<path d="M44 44 C60 44 60 24 48 20 C40 17 42 8 52 7" fill="none" stroke-width="8"/><path d="M44 44 C60 44 60 24 48 20 C40 17 42 8 52 7" fill="none" stroke="#b8d060" stroke-width="3.5"/>
     <path d="M12 20 L42 20 L42 54 L12 54 Z" fill="url(#fs-gs)"/>${[26, 32, 38, 44, 50].map((y) => `<path d="M12 ${y} L42 ${y - 4}" stroke-width="1.8"/>`).join('')}
     <rect x="6" y="12" width="42" height="9" rx="4" fill="#e0b070"/><rect x="6" y="52" width="42" height="9" rx="4" fill="#e0b070"/><path d="M52 7 C62 4 63 16 54 15" fill="none" stroke="#dfe4ea" stroke-width="3.5"/>`),
  lautsprecher: () => svg('Lautsprecher', lin('fs-ls', '#a878ec', '#5a2aa0'),
    `<path d="M5 22 C1 28 1 38 5 44 M59 22 C63 28 63 38 59 44" fill="none" stroke="#d8a8ff" stroke-width="3.5"/><rect x="12" y="4" width="40" height="56" rx="8" fill="url(#fs-ls)"/>
     <circle cx="32" cy="17" r="7" fill="#3ad8c8"/><circle cx="32" cy="17" r="2.5" fill="#fff" stroke-width="1.5"/><circle cx="32" cy="41" r="14" fill="#ffb42a"/><circle cx="32" cy="41" r="9" fill="#3a3448" stroke-width="2"/><circle cx="32" cy="41" r="3.6" fill="#f0ecfa" stroke-width="1.5"/>${glanz('M17 24 L17 12 C17 10 18 9 20 9')}`),
  katze: () => svg('Katze', lin('fs-ka', '#ffc07a', '#d07828'),
    `<path d="M46 50 C62 48 62 32 54 24 C50 20 53 14 57 16" fill="none" stroke-width="11"/><path d="M46 50 C62 48 62 32 54 24 C50 20 53 14 57 16" fill="none" stroke="#eea050" stroke-width="5.5"/>
     <path d="M12 60 C8 44 14 32 28 32 C42 32 50 44 46 60 Z" fill="url(#fs-ka)"/><path d="M12 6 L20 14 C24 12 32 12 36 14 L44 6 L44 24 C44 36 12 36 12 24 Z" fill="url(#fs-ka)"/>
     <path d="M15 13 L19 17 L15 21 Z M41 13 L37 17 L41 21 Z" fill="#ffb0a8" stroke-width="1.5"/><path d="M28 13 L28 20 M22 14 L23 19 M34 14 L33 19 M18 46 L26 44 M18 53 L26 51 M40 46 L32 44 M40 53 L32 51" stroke="#a8561a" stroke-width="3"/><path d="M16 33 Q28 40 40 33" fill="none" stroke="#3a8ce0" stroke-width="4.5"/><circle cx="28" cy="38" r="3.5" fill="#ffd24a" stroke-width="2"/>`),
  ladekabel: () => svg('Ladekabel', lin('fs-lk', '#ffffff', '#b8c4d0'),
    `<path d="M32 34 C32 50 12 46 12 56 C12 64 34 62 40 56 C46 50 56 52 60 60" fill="none" stroke-width="8.5"/><path d="M32 34 C32 50 12 46 12 56 C12 64 34 62 40 56 C46 50 56 52 60 60" fill="none" stroke="#f4f7fa" stroke-width="4"/>
     <rect x="24" y="3" width="16" height="12" rx="3" fill="#aab4c0"/><rect x="18" y="12" width="28" height="22" rx="7" fill="url(#fs-lk)"/><path d="M34 14 L26 24 L31 24 L29 32 L38 21 L33 21 Z" fill="#3ad87a" stroke-width="1.8"/>`),
  kochloeffel: () => svg('Kochlöffel', lin('fs-kl', '#f4d09a', '#b87a3a'),
    `<path d="M8 26 C4 14 14 4 28 6 M56 38 C60 50 50 60 36 58" fill="none" stroke="#ffd24a" stroke-width="3.5"/><g transform="rotate(45 32 32)"><rect x="28.5" y="28" width="7" height="36" rx="3.5" fill="url(#fs-kl)"/><path d="M28.5 54 L35.5 54" stroke="#e8453c" stroke-width="4"/>
     <ellipse cx="32" cy="15" rx="13" ry="17" fill="url(#fs-kl)"/><ellipse cx="32" cy="15" rx="8" ry="11.5" fill="#d8402a" stroke-width="2"/></g>${glanz('M40 16 C43 13 47 13 49 15')}`),
  spaghetti: () => svg('Spaghetti', lin('fs-sg', '#ffe99a', '#e0b03a'),
    `<path d="M38 26 L58 4 M45 29 L62 11 M33 21 L51 2" stroke-width="7"/><path d="M38 26 L58 4 M45 29 L62 11 M33 21 L51 2" stroke="#e4e9ef" stroke-width="3"/>
     <path d="M6 52 C4 42 12 36 20 36 C22 24 44 24 46 36 C56 36 62 44 58 52 C54 62 10 62 6 52 Z" fill="url(#fs-sg)"/>
     <path d="M10 50 C18 40 28 58 38 46 C44 40 52 46 55 50 M14 43 C24 36 32 52 48 40 M16 57 C28 50 40 60 50 54" fill="none" stroke="#a87818" stroke-width="2"/><path d="M20 34 C22 24 42 24 44 34 C40 40 36 34 32 38 C28 34 24 40 20 34 Z" fill="#d8402a"/><path d="M30 26 C34 18 42 20 42 22 C40 27 34 29 30 26 Z" fill="#58b84a" stroke-width="2"/>`),
  pfanne: () => svg('Bratpfanne', rad('fs-pf', '#7a8290', '#2e333d'),
    `<path d="M40 40 L58 58" stroke-width="13"/><path d="M40 40 L58 58" stroke="#e8564a" stroke-width="7"/><circle cx="26" cy="26" r="22" fill="url(#fs-pf)"/><circle cx="26" cy="26" r="16" fill="#3a404c" stroke-width="2"/>
     <path d="M15 27 C12 18 22 14 28 16 C36 14 40 22 37 28 C39 36 28 38 24 35 C18 38 14 33 15 27 Z" fill="#ffffff" stroke-width="2"/><circle cx="26" cy="26" r="5.5" fill="#ffb82a" stroke-width="2"/>${glanz('M8 20 C10 13 15 9 21 8')}`),
  flieger: () => svg('Papierflieger', lin('fs-pa', '#ffffff', '#c4d2ea'),
    `<path d="M60 5 L4 28 L22 36 Z" fill="url(#fs-pa)"/><path d="M60 5 L22 36 L24 56 Z" fill="#a8bcdc"/><path d="M60 5 L30 40 L48 50 Z" fill="url(#fs-pa)"/><path d="M24 56 L30 40 L36 43 Z" fill="#8aa0c4"/>
     <path d="M52 9 L13 28.5" stroke="#ff6a5a" stroke-width="3"/><path d="M55 14 L42 44" stroke="#4a9cf0" stroke-width="3"/><path d="M12 44 L4 50 M14 54 L8 60" stroke="#fff" stroke-width="3"/>`),
  springseil: () => svg('Springseil', lin('fs-ss', '#ff9a8a', '#d83a2a') + lin('fs-sb', '#8ac8ff', '#2a6ac8'),
    `<path d="M16 28 C10 66 54 66 48 28" fill="none" stroke-width="8"/><path d="M16 28 C10 66 54 66 48 28" fill="none" stroke="#fff4e4" stroke-width="3.8"/><path d="M16 28 C10 66 54 66 48 28" fill="none" stroke="#ff6a5a" stroke-width="3.8" stroke-dasharray="6 7"/>
     <g transform="rotate(-10 16 16)"><rect x="10" y="3" width="12" height="28" rx="6" fill="url(#fs-ss)"/><path d="M10 12 L22 12 M10 20 L22 20" stroke="#fff" stroke-width="2.5"/></g><g transform="rotate(10 48 16)"><rect x="42" y="3" width="12" height="28" rx="6" fill="url(#fs-sb)"/><path d="M42 12 L54 12 M42 20 L54 20" stroke="#fff" stroke-width="2.5"/></g>`),
  murmelsack: () => svg('Murmelsack', lin('fs-ms', '#8a9af4', '#3a46a8') + rad('fs-m1', '#ffb0a8', '#e02a2a') + rad('fs-m2', '#b8ffd8', '#1aa85a') + rad('fs-m3', '#fff4b0', '#f0a800'),
    `<circle cx="24" cy="10" r="7" fill="url(#fs-m1)"/><circle cx="39" cy="9" r="6.5" fill="url(#fs-m3)"/><path d="M20 16 L42 16 L38 24 C56 32 56 58 40 58 L22 58 C6 58 6 32 24 24 Z" fill="url(#fs-ms)"/>
     <path d="M22 24 L40 24" stroke="#ffd24a" stroke-width="5"/><path d="M40 24 C48 24 50 30 48 34" fill="none" stroke="#ffd24a" stroke-width="3"/><circle cx="53" cy="54" r="7.5" fill="url(#fs-m2)"/><circle cx="11" cy="56" r="6" fill="url(#fs-m3)"/><circle cx="50.5" cy="51.5" r="1.8" fill="#fff" stroke="none"/>
     ${[[20, 38], [31, 34], [40, 42], [28, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff" stroke="none" opacity="0.85"/>`).join('')}`),
  zahnbuerste: () => svg('Zahnbürste', lin('fs-zb2', '#7ae8ea', '#1a8a92', 1, 0),
    `<g transform="translate(1 5) rotate(-38 32 32) scale(0.86)"><rect x="-6" y="34" width="46" height="9" rx="4.5" fill="url(#fs-zb2)"/><rect x="34" y="32" width="34" height="12" rx="6" fill="#f4ffff"/>
     ${[39, 45, 51, 57, 63].map((x, k) => `<rect x="${x - 2.6}" y="20" width="5.2" height="13" rx="1.5" fill="${k % 2 ? '#4a9cf0' : '#ffffff'}" stroke-width="2"/>`).join('')}<path d="M36 19 C38 10 44 18 48 12 C52 6 56 16 62 11 C68 8 68 20 62 21 L40 21 Z" fill="#ffffff"/><path d="M42 17 C46 12 50 18 56 14" fill="none" stroke="#ff5a7a" stroke-width="3"/></g>
     <circle cx="50" cy="50" r="5" fill="#e8f8ff" fill-opacity="0.85" stroke-width="2"/><circle cx="59" cy="42" r="3" fill="#e8f8ff" fill-opacity="0.85" stroke-width="2"/>`),
  klopapier: () => svg('Klopapier', lin('fs-kp', '#ffffff', '#d8d0c4', 1, 0),
    `<path d="M34 20 L56 20 L56 58 L49 54 L42 59 L34 54 Z" fill="#fffdf8"/><path d="M36 38 L55 38" stroke-width="2" stroke-dasharray="3 4"/><path d="M22 6 L44 6 C58 6 58 40 44 40 L22 40 Z" fill="url(#fs-kp)"/>
     <ellipse cx="22" cy="23" rx="13" ry="17" fill="#fffdf8"/><ellipse cx="22" cy="23" rx="5.5" ry="7.5" fill="#c89a6a"/><ellipse cx="22" cy="23" rx="9" ry="12" fill="none" stroke="#cfc6b8" stroke-width="1.6"/>`),
  seifenblase: () => svg('Seifenblase', '<radialGradient id="fs-sbl" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="#ffffff" stop-opacity="0.25"/><stop offset="0.6" stop-color="#b8ecff" stop-opacity="0.55"/><stop offset="0.85" stop-color="#ffb8ec" stop-opacity="0.85"/><stop offset="1" stop-color="#8ad8ff"/></radialGradient>',
    `<circle cx="29" cy="35" r="25" fill="url(#fs-sbl)"/><path d="M12 32 C13 22 20 16 27 15" fill="none" stroke="#fff" stroke-width="5"/><circle cx="12.5" cy="40" r="2.5" fill="#fff" stroke="none"/><path d="M46 44 C43 50 38 54 32 55" fill="none" stroke="#fff3a8" stroke-width="3"/>
     <circle cx="55" cy="13" r="6.5" fill="url(#fs-sbl)" stroke-width="2.5"/><circle cx="43" cy="5" r="3.5" fill="url(#fs-sbl)" stroke-width="2"/>`),
};

const cache = {};
export function symbol(art) {
  if (!ZEICHNUNG[art]) return '';
  return cache[art] || (cache[art] = ZEICHNUNG[art]());
}
