// Kleine DOM-Helfer
export function el(tag, attrs = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else if (k === 'checked') e.checked = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kinder.flat()) {
    if (k === null || k === undefined || k === false) continue;
    e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return e;
}

// Kurze Einblendung am unteren Rand (z. B. erledigte Aufträge)
export function einblendung(zeilen, ms = 4500) {
  const box = el('div', { class: 'einblendung' }, ...[].concat(zeilen).map((z) => el('div', {}, z)));
  document.body.append(box);
  setTimeout(() => box.classList.add('weg'), ms);
  setTimeout(() => box.remove(), ms + 600);
}

export const fmt = (v, d = 0) => (Number.isFinite(v) ? v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–');
export const euro = (v) => `${fmt(v, 2)} €`;

export function modal(titel, inhalt, aktionen = []) {
  const schliessen = () => wrap.remove();
  const wrap = el('div', { class: 'modal-wrap', onclick: (e) => { if (e.target === wrap) schliessen(); } },
    el('div', { class: 'modal' },
      el('h3', {}, titel),
      inhalt,
      el('div', { class: 'modal-aktionen' },
        ...aktionen.map(([text, fn, cls]) => el('button', { class: cls || '', onclick: () => { if (fn() !== false) schliessen(); } }, text)),
        el('button', { class: 'ghost', onclick: schliessen }, 'Schließen'))));
  document.body.append(wrap);
  return schliessen;
}

export function speicherLesen(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

export function speicherSchreiben(key, wert) {
  try {
    localStorage.setItem(key, JSON.stringify(wert));
  } catch {
    // Speicher nicht verfügbar (z. B. privates Fenster) – App läuft trotzdem
  }
}

// Info auf Wunsch: ein kleiner „i“-Knopf. Erklärtexte stehen nicht mehr dauernd im Bild – erst ein Klick heftet sie
// als Notizzettel neben den Knopf. Noch ein Klick, Escape oder ein Klick daneben nimmt den Zettel wieder weg.
let infoOffen = null;
// Für den Controller (○): offenen Zettel schließen; sagt, ob einer offen war
export function infoZu() { if (!infoOffen) return false; infoOffen(); return true; }
export function info(inhalt, { titel = '', klasse = '', knopf: eigen = null } = {}) {
  let zettel = null, waechter = 0;
  const zu = () => {
    if (!zettel) return;
    clearInterval(waechter);
    zettel.remove(); zettel = null; infoOffen = null;
    knopf.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', daneben, true);
    document.removeEventListener('keydown', taste, true);
    window.removeEventListener('resize', zu);
    window.removeEventListener('scroll', rollen, true);
  };
  // Rollt die Seite, bliebe der Zettel an der alten Stelle hängen – dann lieber weg damit (im Zettel selbst darf man rollen)
  const rollen = (e) => { if (e.target !== zettel) zu(); };
  const daneben = (e) => { if (!zettel?.contains(e.target) && !knopf.contains(e.target)) zu(); };
  const taste = (e) => { if (e.key === 'Escape') { e.stopPropagation(); zu(); knopf.focus(); } };
  const auf = () => {
    infoOffen?.();
    zettel = el('div', { class: 'info-zettel', role: 'note' }, titel ? el('b', { class: 'info-titel' }, titel) : null,
      ...[].concat(inhalt).map((z) => (z instanceof Node ? z : el('p', {}, z))));
    document.body.append(zettel);
    // unter dem Knopf, aber immer ganz im Fenster
    const k = knopf.getBoundingClientRect(), b = zettel.offsetWidth, h = zettel.offsetHeight, rand = 10;
    const x = Math.max(rand, Math.min(window.innerWidth - b - rand, k.left + k.width / 2 - b / 2));
    const unten = k.bottom + 8 + h <= window.innerHeight - rand;
    zettel.style.left = `${x}px`;
    zettel.style.top = `${unten ? k.bottom + 8 : Math.max(rand, k.top - 8 - h)}px`;
    knopf.setAttribute('aria-expanded', 'true');
    infoOffen = zu;
    document.addEventListener('pointerdown', daneben, true);
    document.addEventListener('keydown', taste, true);
    window.addEventListener('resize', zu);
    window.addEventListener('scroll', rollen, true);
    // Wird die Ansicht neu aufgebaut oder der Reiter gewechselt, ist der Knopf fort oder unsichtbar – der Zettel dann auch
    waechter = setInterval(() => { if (!knopf.isConnected || !knopf.offsetParent) zu(); }, 300);
  };
  // Entweder der kleine „i“-Knopf – oder ein eigenes Element (z. B. eine Kachel), das den Zettel bei Klick anheftet
  const knopf = eigen || el('button', { class: `info-knopf ${klasse}`, type: 'button', 'aria-label': titel ? `Info: ${titel}` : 'Info', title: 'Mehr dazu' }, 'i');
  knopf.setAttribute('aria-expanded', 'false');
  knopf.addEventListener('click', (e) => { e.stopPropagation(); if (zettel) zu(); else auf(); });
  return knopf;
}

// Zahl hochzählen statt umspringen: Belohnungen fühlen sich so nach etwas an. vorn steht vor der Zahl (z. B. „+“).
export function zaehleHoch(ziel, von, bis, { ms = 700, vorn = '' } = {}) {
  if (von === bis || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { ziel.textContent = `${vorn}${bis}`; return; }
  const t0 = performance.now();
  const schritt = (t) => {
    if (!ziel.isConnected) return;
    const f = Math.min(1, (t - t0) / ms), weich = 1 - (1 - f) ** 3;
    ziel.textContent = `${vorn}${Math.round(von + (bis - von) * weich)}`;
    if (f < 1) requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}
