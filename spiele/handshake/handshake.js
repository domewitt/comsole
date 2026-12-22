/* Handshake: die Seite. Zwei Plätze, daraus ein Mashup, daran wenige große Griffe. */
'use strict';
const $ = (s) => document.querySelector(s);
const el = (typ, klasse, text) => { const e = document.createElement(typ); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };
const knopf = (wo, text, tu, klasse) => { const b = el('button', klasse, text); b.onclick = tu; wo.append(b); return b; };
const SYMBOL = {
  spielen: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  stopp: '<svg viewBox="0 0 24 24"><rect x="5.5" y="5.5" width="13" height="13" rx="2"/></svg>',
};
const melde = (() => { let t; return (text, dauer = 3500) => { const m = $('#meldung'); m.textContent = text; m.classList.add('da'); clearTimeout(t); t = setTimeout(() => m.classList.remove('da'), dauer); }; })();
const lade = (k, sonst) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : sonst; } catch { return sonst; } };
const sichere = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { melde('Der Speicher ist voll. Lösch ein altes Mashup.', 6000); return false; } };
const neueId = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const zeit = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const TON = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'H'], tonart = (t) => (t ? TON[t.r] + (t.moll ? '-Moll' : '-Dur') : '');
const vz = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n), ANDERER = Mashup.ANDERER;

/* ---------- Was da ist ----------
   songs: kurze Liste { id, titel, bpm, tonart }, das Ganze liegt im Lager. mixe: gespeicherte Mashups. */
let songs = lade('songs', []), mixe = lade('mixe', []), m = null, L = null, F = null, wahl = 1, geaendert = false, ansicht = 's-start';
const kurz = (s) => ({ id: s.id, titel: s.titel, bpm: s.bpm, tonart: s.tonart, dauer: s.dauer });
const platz = { a: null, b: null };   // { id, titel } oder { titel, text, anteil } während des Zerlegens
let wunsch = null;   // Übergang aus einem alten Mix: { a, b, wort }

async function holeSong(id) {
  const s = await Ablage.hole(id).catch(() => null); if (s) return s; const d = Demo.liste.map((x) => x()).find((x) => x.id === id); if (!d) return null;
  Object.assign(d, await Lager.lege(id, await Demo.spiele(d))); await Ablage.legeSicher(id, d); return d;
}

/* ---------- Start ---------- */
function zeigeStart() {
  Spieler.halt(); spielwunsch = false; m = null; Zieher.leere(); Spieler.F = Spieler.kommt = null; zeige('s-start'); zeigePlaetze(); zeigeAlt();
  const reihe = (wo, name, info, auf, weg, frage) => { const z = el('div', 'song'), b = el('button'), w = el('button', 'rund', '×'); b.append(el('span', '', name), el('span', '', info)); b.onclick = auf; w.setAttribute('aria-label', name + ' löschen'); w.onclick = () => { if (!w.dataset.sicher) { w.dataset.sicher = 1; w.classList.remove('rund'); w.textContent = frage; return; } weg(); zeigeStart(); }; z.append(b, w); wo.append(z); };
  $('#mixe').replaceChildren(); $('#f-mixe').hidden = !mixe.length; for (const x of mixe) reihe($('#mixe'), x.titel, x.spur && Mashup.mitBand(x) ? Arrangeur.STILE[x.stil]?.name || '' : '', () => oeffneMix(x), () => { mixe = mixe.filter((y) => y !== x); sichere('mixe', mixe); }, 'Löschen?');
  $('#songs').replaceChildren(); $('#f-songs').hidden = !songs.length; for (const s of songs) { const n = mixe.filter((x) => x.a === s.id || x.b === s.id).length; reihe($('#songs'), s.titel, `${Math.round(s.bpm)} · ${tonart(s.tonart)}`, () => { audio(); const k = !platz.a ? 'a' : !platz.b ? 'b' : null; if (!k) { platz.a = kurz(s); platz.b = null; } else platz[k] = kurz(s); zeigePlaetze(); if (platz.a?.id && platz.b?.id) baue(); }, () => { Ablage.weg(s.id); songs = songs.filter((y) => y !== s); mixe = mixe.filter((x) => x.a !== s.id && x.b !== s.id); sichere('songs', songs); sichere('mixe', mixe); for (const k of ['a', 'b']) if (platz[k]?.id === s.id) platz[k] = null; }, n ? `Samt ${n} Mashup${n > 1 ? 's' : ''} löschen?` : 'Löschen?'); }
}
function zeigePlaetze() {
  for (const k of ['a', 'b']) { const p = platz[k], x = $('#platz-' + k); x.classList.toggle('voll', !!p); let text = 'MP3, M4A oder WAV'; if (p?.id) text = `${Math.round(p.bpm)} BPM · ${tonart(p.tonart)}`; else if (p) text = p.text + (p.anteil > 0 ? ` · ${Math.round(p.anteil * 100)} %` : ''); else if (wunsch) text = 'Datei wählen'; const u = el('u'); u.style.width = p && !p.id ? p.anteil * 100 + '%' : 0; x.replaceChildren(el('i', '', k.toUpperCase()), el('b', '', p ? p.titel : wunsch ? wunsch[k] : k === 'a' ? 'Erster Song' : 'Zweiter Song'), el('span', 'leise', text), u); }
  $('#bauen').hidden = !(platz.a?.id && platz.b?.id);
}
let fuerPlatz = 'a';
for (const k of ['a', 'b']) {
  const x = $('#platz-' + k); x.onclick = () => { if (platz[k] && !platz[k].id) return melde('Der Song wird gerade noch zerlegt.'); audio(); fuerPlatz = k; $('#datei').click(); };
  x.addEventListener('dragover', (e) => { e.preventDefault(); x.classList.add('abgelegt'); }); x.addEventListener('dragleave', () => x.classList.remove('abgelegt'));
  x.addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); x.classList.remove('abgelegt'); nimm([...e.dataTransfer.files], k); });
}
addEventListener('dragover', (e) => e.preventDefault()); addEventListener('drop', (e) => { e.preventDefault(); if (ansicht === 's-start') nimm([...e.dataTransfer.files], platz.a ? 'b' : 'a'); });
$('#datei').onchange = (e) => { const d = [...e.target.files]; e.target.value = ''; nimm(d, fuerPlatz); };
$('#bauen').onclick = () => { audio(); baue(); };
$('#beispiel').onclick = async (e) => { const b = e.currentTarget; if (b.disabled) return; audio(); b.disabled = true; b.textContent = 'Die Band spielt ein …'; try { const [x, y] = Demo.liste.map((d) => d()); await Promise.all([holeSong(x.id), holeSong(y.id)]); if (ansicht === 's-start') await baue(x.id, y.id); } catch (f) { console.warn('Beispiel', f); melde('Das Beispiel ließ sich nicht laden.'); } finally { b.disabled = false; b.textContent = 'Beispiel anhören'; } };

async function nimm(dateien, k) {
  const alt = dateien.find((d) => /\.json$/i.test(d.name)); if (alt) { try { return nimmAlt(JSON.parse(await alt.text())); } catch { return melde('Das ist keine Handshake-Datei.'); } }
  for (const [i, d] of dateien.slice(0, 2).entries()) { const p = i ? ANDERER[k] : k; if (platz[p] && !platz[p].id) { melde('Dort wird gerade noch ein Song zerlegt.'); continue; } zerlege(d, p); }
}
async function zerlege(d, k) {
  const p = platz[k] = { titel: d.name.replace(/\.[^.]+$/, ''), text: 'wartet', anteil: 0 }; zeigePlaetze();
  try { const s = await Hoeren.datei(d, (text, anteil) => { p.text = text; p.anteil = anteil; if (ansicht === 's-start') zeigePlaetze(); }); songs = [kurz(s), ...songs]; sichere('songs', songs); if (s.sicher === false) melde('Der Speicher ist voll: Dieser Song bleibt nur, bis du die Karte schließt.', 6000); platz[k] = kurz(s); if (ansicht === 's-start') { if (platz.a?.id && platz.b?.id) baue(); else zeigeStart(); } }
  catch (e) { platz[k] = null; melde(e.message, 6000); zeigePlaetze(); }
}

/* ---------- Mixe aus Handshake 1.1 ----------
   Sie liefen über YouTube-Videos, deren Ton sich nicht zerlegen lässt. Titel und Wort bleiben, die Songs kommen als Datei dazu. */
function altePaare(d) { if (!d || !Array.isArray(d.S) || !Array.isArray(d.T)) return []; return d.T.map((t, i) => ({ a: d.S[i]?.title, b: d.S[i + 1]?.title, wort: String(t?.word || '').split(' → ')[0] })).filter((x) => x.a && x.b); }
let alteMixe = lade('alt-weg', false) ? [] : altePaare(lade('hs5', null));
function nimmAlt(d) { const p = d?.app === 'handshake' ? altePaare(d) : []; if (!p.length) return melde('Das ist keine Handshake-Datei.'); alteMixe = p; localStorage.removeItem('alt-weg'); sichere('hs5', { S: d.S, T: d.T }); zeigeStart(); }
function zeigeAlt() {
  const x = $('#alt'); x.replaceChildren(); x.hidden = !alteMixe.length; if (!alteMixe.length) return; x.append(el('b', '', 'Du hast einen Mix aus dem alten Handshake'), el('span', 'leise', 'Er lief über YouTube-Videos, die sich nicht zerlegen lassen. Wähle einen Übergang und lege die beiden Songs als Datei ein. Das gemeinsame Wort merkt sich die Karte.'));
  const z = el('div', 'zeile'); x.append(z); for (const p of alteMixe) knopf(z, `${p.a} → ${p.b}${p.wort ? ` · „${p.wort}“` : ''}`, () => { wunsch = p; for (const k of ['a', 'b']) if (platz[k]?.id) platz[k] = null; zeigePlaetze(); $('#platz-a').focus(); }).style.whiteSpace = 'normal'; knopf(z, 'Ausblenden', () => { alteMixe = []; wunsch = null; sichere('alt-weg', true); zeigeStart(); });
}
if (location.hash.startsWith('#mix=')) { try { const d = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(5).replace(/-/g, '+').replace(/_/g, '/'))))); alteMixe = altePaare(d); sichere('hs5', { S: d.S, T: d.T }); localStorage.removeItem('alt-weg'); } catch { setTimeout(() => melde('Der Mix-Link ist beschädigt.'), 300); } history.replaceState(null, '', location.href.split('#')[0]); }

/* ---------- Ein Mashup öffnen ---------- */
const stand = () => ({ a: L.a.v || 0, b: L.b.v || 0 });
async function baue(a = platz.a?.id, b = platz.b?.id) {
  if (a === b) return melde('Das ist zweimal derselbe Song. Nimm zwei verschiedene.'); const [x, y] = [await holeSong(a), await holeSong(b)]; if (!x || !y) return melde('Einer der Songs ist nicht mehr da. Leg ihn noch mal ein.'); L = { a: x, b: y };
  // Wer singt? Die Karte probiert beide Richtungen und nimmt die, die besser zusammenpasst
  let best = null; for (const wer of ['a', 'b']) { if (!Mashup.hatStimme(L[wer])) continue; const n = { a, b, titel: `${x.titel} × ${y.titel}`, spur: {}, d: 0, tr: 0, stil: 'pop' }; Mashup.vorschlag(n, L, wer); const w = Mashup.bewerte(n, L), p = w.klang - 0.6 * w.weit - 0.02 * w.hoch + (wer === 'a' ? 0.04 : 0); if (!best || p > best.p) best = { n, p }; }
  if (!best) return melde('In keinem der beiden Songs ist eine Stimme zu hören.', 5000); platz.a = platz.b = null; const w = wunsch; wunsch = null; m = best.n; m.v = stand(); geaendert = true; oeffne(true); if (w?.wort) { melde(`Such jetzt „${w.wort}“ unter „Gemeinsames Wort“.`, 6000); wortLade(w.wort); }
}
async function oeffneMix(x) {
  audio(); const [a, b] = [await holeSong(x.a), await holeSong(x.b)]; if (!a || !b) return melde('Die Songs zu diesem Mashup sind auf diesem Gerät nicht mehr da.', 5000); L = { a, b }; m = structuredClone(x); geaendert = false; if (m.v?.a !== (a.v || 0) || m.v?.b !== (b.v || 0)) { Mashup.vorschlag(m, L); m.v = stand(); melde('Der Takt eines Songs wurde inzwischen geändert, darum ist die Reihenfolge neu.', 5000); } oeffne(true);
}
function oeffne(los) { wahl = Math.min(1, m.bloecke.length - 1); Spieler.schleife = null; Spieler.start = 0; $('#m-titel-a').textContent = L.a.titel; $('#m-titel-b').textContent = L.b.titel; zeige('s-mix'); rechne(); zeigeStil(true); if (los && ac) spielen(true); }

/* Jede Änderung geht hier durch: Plan rechnen, Klang vorbereiten, zeigen */
function rechne() { F = Mashup.fassung(m, L); F.urteil = Mashup.bewerte(m, L, F); wahl = Math.min(wahl, m.bloecke.length - 1); if (Spieler.schleife !== null) Spieler.schleife = wahl; Spieler.setze(F, L, structuredClone(m)); zeichne(); }
function aendere(tu) { tu(m); geaendert = true; rechne(); }
const vonHand = (tu) => aendere(() => { tu(m); m.eigen = 1; delete m.wort; });

/* ---------- Die großen Griffe ---------- */
function singe(wer) {   // 'a' | 'b' | 'wechsel' | 'aus'
  if (wer === 'aus') return aendere(() => { m.stimmeAus = true; }); const fehlt = wer === 'wechsel' ? ['a', 'b'].find((k) => !Mashup.hatStimme(L[k])) : !Mashup.hatStimme(L[wer]) && wer; if (fehlt) return melde(`In „${L[fehlt].titel}“ ist keine Stimme zu hören.`);
  aendere(() => { delete m.stimmeAus; if (m.singt === wer) return; if (!m.eigen) return Mashup.vorschlag(m, L, wer); m.singt = wer; delete m.wort; let i = 0; for (const b of m.bloecke) { delete b.hand; if (wer !== 'wechsel') b.s = wer; else if (!b.still) b.s = i++ % 2 ? 'b' : 'a'; } });
}
$('#tauschen').onclick = () => { if (m.singt !== 'wechsel' && !Mashup.hatStimme(L[ANDERER[m.singt]])) return melde('Der andere Song hat keine Stimme.'); aendere(() => { for (const k of Mashup.MUSIK) m.spur[k] = ANDERER[m.spur[k]] || m.spur[k]; if (m.singt !== 'wechsel') m.singt = ANDERER[m.singt]; if (!m.eigen) return Mashup.vorschlag(m, L, m.singt); delete m.wort; for (const b of m.bloecke) { b.s = ANDERER[b.s]; delete b.hand; } }); };
const STILE = Object.entries(Arrangeur.STILE).filter(([, s]) => !s.original), stilName = (id) => Arrangeur.STILE[id]?.name || '';
function stil(id) {   // null = nur die beiden Aufnahmen
  aendere(() => { delete m.bpm; delete m.art; if (!id) { const o = m.singt === 'b' ? 'a' : 'b'; for (const k of Mashup.MUSIK) if (m.spur[k] === 'band') m.spur[k] = Mashup.haupt(m) || o; return; } if (!Mashup.mitBand(m)) for (const k of Mashup.MUSIK) m.spur[k] = 'band'; m.stil = id; delete m.instr; }); zeigeStil(true);
}
$('#ueberrasch').onclick = () => {
  const wuerfel = (l) => l[Math.floor(Math.random() * l.length)], sind = ['a', 'b'].filter((k) => Mashup.hatStimme(L[k])), vorher = JSON.stringify([m.singt, m.stil, m.spur]); let best = null;
  for (let i = 0; i < 5; i++) {
    const n = structuredClone(m), wer = wuerfel(sind.length > 1 ? ['a', 'b', 'wechsel'] : sind), o = wer === 'wechsel' ? wuerfel(['a', 'b']) : ANDERER[wer]; n.stil = wuerfel(STILE.filter(([id]) => id !== m.stil))[0]; n.spur = wuerfel([{ begleitung: 'band', bass: 'band', drums: 'band' }, { begleitung: 'band', bass: 'band', drums: 'band' }, { begleitung: o, bass: 'band', drums: 'band' }, { begleitung: 'band', bass: 'band', drums: o }]);
    for (const k of ['bpm', 'art', 'instr', 'stimmeAus', 'eigen', 'wort']) delete n[k]; Mashup.vorschlag(n, L, wer); if (JSON.stringify([n.singt, n.stil, n.spur]) === vorher) continue; const u = Mashup.bewerte(n, L), w = u.klang - u.weit - 0.02 * u.hoch; if (!best || w > best.w + 0.25) best = { n, w }; if (u.stufe === 'gut') { best = { n, w }; break; }
  }
  if (best) { m = best.n; geaendert = true; rechne(); zeigeStil(true); melde(`${stilName(m.stil)}, es singt ${m.singt === 'wechsel' ? 'mal A, mal B' : 'Song ' + m.singt.toUpperCase()}.`); }
};
$('#wort').onclick = () => wortLade();
function wortLade(gesucht) {
  oeffneLade((i) => {
    ladeKopf(i, 'Gemeinsames Wort'); i.append(el('span', 'leise', 'A singt bis zu einem Wort, das in beiden Songs vorkommt. Ab dem Wort singt B weiter, die Musik läuft durch.'));
    if (!L.a.woerter || !L.b.woerter) {
      const s = el('span', 'leise', 'Dafür braucht die Karte einmal die Songtexte. Sie sucht die Titel bei lrclib.net und hört sonst selbst hin, das dauert ein bis zwei Minuten.'), k = L; i.append(s);
      const b = knopf(i, 'Wörter suchen', async () => { if (Hoeren.dran) return melde('Erst wird noch ein Song zerlegt.'); b.disabled = true; try { for (const x of ['a', 'b']) await Hoeren.woerter(k[x], (t, p) => { s.textContent = `Song ${x.toUpperCase()}: ${t}${p ? ` · ${Math.round(p * 100)} %` : ''}`; }); if (L === k && !$('#lade').hidden && s.isConnected) wortLade(gesucht); } catch (e) { console.warn('Wörter', e); s.textContent = 'Das hat nicht geklappt. Zum ersten Mal braucht die Karte dafür Internet.'; b.disabled = false; } }, 'haupt'); return;
    }
    const l = Mashup.woerter(m, L), g = el('div', 'auswahl'); i.append(g); if (gesucht) { const n = Mashup.norm(gesucht); l.sort((x, y) => (y.n === n) - (x.n === n)); if (!l.some((x) => x.n === n)) i.append(el('span', 'leise', `„${gesucht}“ habe ich nicht in beiden Songs an passender Stelle gehört.`)); }
    if (!l.length) g.append(el('span', '', 'Die beiden Songs haben kein gemeinsames Wort an passender Stelle.')); for (const w of l) knopf(g, w.wort, () => { aendere(() => { delete m.stimmeAus; Mashup.handschlag(m, L, w); }); wahl = Math.max(0, m.bloecke.findIndex((b) => b.hand)); schliesseLade(); zeichne(); springeZu(Math.max(0, F.bloecke[wahl].von - 4)); melde(`Der Handschlag liegt auf „${w.wort}“.`); }, m.wort === w.wort ? 'an' : ''); if ([L.a, L.b].some((s) => s.textQuelle === 'Beispiel')) i.append(el('span', 'leise', 'Im Beispiel singt ein Chor ohne Worte. Die Übergabe hörst du am Wechsel der Stimmen.'));
  });
}

/* ---------- Zeichnen ---------- */
function urteil() {
  const u = F.urteil, teile = []; for (const k of ['a', 'b']) { const z = u.zieh[k]; if (!z) continue; const p = Math.round((z.tempo - 1) * 100), l = []; if (z.ht) l.push(`${Math.abs(z.ht)} Halbton${Math.abs(z.ht) > 1 ? 'e' : ''} ${z.ht > 0 ? 'höher' : 'tiefer'}`.replace('Halbtone', 'Halbtöne')); if (Math.abs(p) > 1) l.push(`${Math.abs(p)} % ${p > 0 ? 'schneller' : 'langsamer'}`); if (z.wechsel) l.push(`im ${F.art}/4-Takt`); if (l.length) teile.push(`${k.toUpperCase()} ${l.join(', ')}`); }
  const wie = { gut: 'Passt gut', geht: 'Passt mit Abstrichen', schwer: 'Passt schlecht zusammen' }[u.stufe], grund = u.stufe === 'gut' ? '' : u.klang < Mashup.STUFE.gut ? 'die Harmonien reiben sich' : u.weit > 0.2 ? 'die Tempi liegen weit auseinander' : 'die Tonarten liegen weit auseinander'; return `${wie}${grund ? ', ' + grund : ''}${teile.length ? '. ' + teile.join(' · ') : ''}`;
}
function zeichne() {
  if (!m || !F) return; $('#p-lampe').className = 'lampe ' + F.urteil.stufe; $('#p-text').textContent = urteil(); const h = $('#p-hilfe'); h.hidden = F.urteil.stufe === 'gut' || Mashup.nurBand(m); h.textContent = 'Band statt Aufnahme'; $('#werte').textContent = `${Math.round(F.bpm)} BPM · ${zeit(F.dauer)}`;
  const b = $('#bahn'), hatte = document.activeElement?.dataset?.i; b.replaceChildren(); F.bloecke.forEach((x, i) => { const t = el('button', i === wahl ? 'an' : ''), w = x.still || m.stimmeAus ? 'aus' : x.s; t.style.flexGrow = x.n; t.dataset.i = i; t.setAttribute('aria-label', `Teil ${i + 1}, ${w === 'aus' ? 'ohne Stimme' : 'es singt ' + w.toUpperCase()}`); t.append(el('span', 'st ' + w, w === 'aus' ? '' : x.hand ? '⇄' : w.toUpperCase()), ...Mashup.MUSIK.map((k) => el('span', 'mu ' + F.wer[k]))); t.onclick = () => { wahl = i; if (Spieler.schleife !== null) Spieler.schleife = i; zeichne(); springeZu(x.von); }; b.append(t); }); const z = el('i'); z.id = 'zeiger'; b.append(z); if (hatte !== undefined) b.children[Math.min(hatte, F.bloecke.length - 1)]?.focus({ preventScroll: true });
  zeichneTeil(); zeichneZuege(); $('#tauschen').disabled = false; $('#t-wert').textContent = Math.round(F.bpm); $('#k-wert').textContent = m.tr ? vz(m.tr) : '0'; $('#schleife').classList.toggle('an', Spieler.schleife !== null); $('#sichern').textContent = geaendert ? 'Speichern' : 'Gespeichert'; zeigeStil(); zeigeLauf(); stelleZeiger();
}
function zeichneTeil() {
  const z = $('#teilzeile'), b = m.bloecke[wahl], alt = document.activeElement?.dataset?.t; z.replaceChildren(el('b', '', 'Teil ' + (wahl + 1)));
  for (const k of ['a', 'b']) { const s = el('div', 'stelle ' + k), j = (r) => { const t = Mashup.naechste(m, L, wahl, k, r); if (t !== undefined) vonHand(() => { m.bloecke[wahl][k] = t; delete m.bloecke[wahl].hand; }); }, v = knopf(s, '‹', () => j(-1)); v.dataset.t = k + '-'; v.setAttribute('aria-label', `Frühere Stelle in Song ${k.toUpperCase()}`); s.append(el('span', '', `${k.toUpperCase()} ${zeit(Geruest.zeitBei(L[k].zeiten, b[k] * 16))}`)); const n = knopf(s, '›', () => j(1)); n.dataset.t = k + '+'; n.setAttribute('aria-label', `Spätere Stelle in Song ${k.toUpperCase()}`); z.append(s); }
  const w = el('div', 'wahl'); for (const [k, n] of [['a', 'A'], ['b', 'B'], ['', '–']]) { const an = b.still ? !k : b.s === k, x = knopf(w, n, () => vonHand(() => { const y = m.bloecke[wahl]; delete y.hand; if (k) { y.s = k; delete y.still; } else y.still = 1; }), (an ? 'an ' : '') + k); x.dataset.t = 's' + k; x.setAttribute('aria-label', k ? `Hier singt ${n}` : 'Hier singt niemand'); } z.append(el('span', 'etikett', 'Es singt'), w); const e = knopf(z, '⋯', teilLade, 'rund'); e.dataset.t = 'mehr'; e.setAttribute('aria-label', 'Teil bearbeiten'); if (alt) z.querySelector(`[data-t="${alt}"]`)?.focus({ preventScroll: true });
}
const ZUEGE = [['stimme', 'Gesang'], ['begleitung', 'Begleitung'], ['bass', 'Bass'], ['drums', 'Schlagzeug']];
function zeichneZuege() {
  const z = $('#zuege'); if (!z.children.length) for (const [k, name] of ZUEGE) { const x = el('div', 'zug'), v = el('div', 'vierer'); x.append(el('b', '', name), v); for (const [q, n] of [['a', 'A'], ['b', 'B'], k === 'stimme' ? ['wechsel', 'Beide'] : ['band', 'Band'], ['aus', 'Aus']]) { const b = knopf(v, n, () => (k === 'stimme' ? singe(q) : (aendere(() => { m.spur[k] = q; }), k === 'drums' || zeigeStil(true)))); b.dataset.q = q; b.dataset.k = k; } z.append(x); }
  for (const b of z.querySelectorAll('button')) { const { k, q } = b.dataset, an = k === 'stimme' ? (m.stimmeAus ? 'aus' : m.singt) === q : m.spur[k] === q; b.className = (an ? 'an ' : '') + (q === 'a' || q === 'b' ? q : ''); }
}
function zeigeStil(hin) {
  const z = $('#stile'); if (!z.children.length) { knopf(z, 'Nur A und B', () => stil(null)).dataset.stil = ''; for (const [g, name] of Arrangeur.GRUPPEN) { z.append(el('span', 'etikett', name)); for (const [id, s] of STILE) if (s.gruppe === g) knopf(z, s.name, () => stil(id)).dataset.stil = id; } }
  const an = Mashup.mitBand(m) ? m.stil : ''; for (const b of document.querySelectorAll('[data-stil]')) b.classList.toggle('an', b.dataset.stil === an); const x = z.querySelector('.an'); if (hin && x) z.scrollTo({ left: x.offsetLeft - z.offsetLeft - z.clientWidth / 2 + x.offsetWidth / 2, behavior: 'smooth' });
}
$('#p-hilfe').onclick = () => { stilWahl(); };
function stilWahl() { const id = STILE.map(([x]) => x).includes(m.stil) ? m.stil : 'pop'; aendere(() => { for (const k of Mashup.MUSIK) m.spur[k] = 'band'; m.stil = id; delete m.bpm; if (!m.eigen) Mashup.vorschlag(m, L, m.singt); }); zeigeStil(true); melde('Jetzt spielt die Band die Akkorde der Stimme. Das passt immer.'); }
$('#alle-stile').onclick = () => oeffneLade((i) => { ladeKopf(i, 'Stil der Band'); for (const [g, name] of Arrangeur.GRUPPEN) { const a = gruppe(i, name); for (const [id, s] of STILE) if (s.gruppe === g) knopf(a, s.name, () => stil(id)).dataset.stil = id; } zeigeStil(); });

/* ---------- Spielen ---------- */
let spielwunsch = false;
function spielen(an = !(Spieler.laeuft || spielwunsch)) { audio(); if (!an) { spielwunsch = false; Spieler.halt(); } else { spielwunsch = true; versuche(); } zeigeLauf(); }
function versuche() { if (spielwunsch && !Spieler.laeuft && ansicht === 's-mix' && Spieler.ziel() && Spieler.bereit(Spieler.ziel())) { spielwunsch = false; Spieler.los(); } }
function springeZu(takt) { Spieler.start = takt; if (Spieler.laeuft) { if (Spieler.kommt) { Spieler.halt(false); spielwunsch = true; versuche(); } else Spieler.los(takt); } stelleZeiger(); }
Spieler.nach = () => { versuche(); if (m && ansicht === 's-mix') zeigeLauf(); };
function zeigeLauf() { const s = $('#spielen'), Z = Spieler.ziel(), wartet = !!Z && !Spieler.bereit(Z); s.innerHTML = Spieler.laeuft || spielwunsch ? SYMBOL.stopp : SYMBOL.spielen; s.classList.toggle('wartet', wartet && (Spieler.laeuft || spielwunsch)); s.setAttribute('aria-label', Spieler.laeuft || spielwunsch ? 'Anhalten' : 'Spielen'); if (Z?.segs.some((z) => Zieher.puffer.get(z.key)?.fehler) && !Z.gemeldet) { Z.gemeldet = true; melde('Eine Spur ließ sich nicht laden, sie bleibt still.', 5000); } }
function stelleZeiger() { const z = $('#zeiger'); if (!z || !F) return; const j = Spieler.jetzt(); let t = Math.min(F.n, j.takt); if (j.F && j.F.n !== F.n) t *= F.n / j.F.n; const i = Math.max(0, F.bloecke.findIndex((b) => t < b.von + b.n)), b = F.bloecke[i], e = $('#bahn').children[i]; if (e) z.style.transform = `translateX(${e.offsetLeft + e.offsetWidth * (t - b.von) / b.n}px)`; }
const tempo = (d) => aendere(() => { m.bpm = Math.max(50, Math.min(220, Math.round(F.bpm) + d)); }), hoehe = (d) => aendere(() => { m.tr = Math.max(-6, Math.min(6, (m.tr || 0) + d)); });
$('#spielen').onclick = () => spielen(); $('#t-runter').onclick = () => tempo(-2); $('#t-hoch').onclick = () => tempo(2); $('#t-wert').onclick = () => aendere(() => { delete m.bpm; }); $('#k-runter').onclick = () => hoehe(-1); $('#k-hoch').onclick = () => hoehe(1); $('#k-wert').onclick = () => aendere(() => { m.tr = 0; });
$('#schleife').onclick = () => { const an = Spieler.schleife === null; if (an) { Spieler.schleife = wahl; springeZu(F.bloecke[wahl].von); } else { const t = Math.floor(Spieler.jetzt().takt); Spieler.schleife = null; springeZu(t); } zeichne(); };

/* ---------- Speichern ---------- */
function speichere(leise) { if (!m.id) { m.id = neueId(); const gleich = mixe.filter((x) => x.titel === m.titel || x.titel.startsWith(m.titel + ' (')).length; if (gleich) m.titel += ` (${gleich + 1})`; } m.v = stand(); const alt = mixe; mixe = [structuredClone(m), ...mixe.filter((x) => x.id !== m.id)]; if (!sichere('mixe', mixe)) { mixe = alt; return; } geaendert = false; zeichne(); if (!leise) melde('Gespeichert. Du findest es auf der ersten Seite.'); }
$('#sichern').onclick = () => speichere();
async function exportiere(b) {
  Spieler.halt(); spielwunsch = false; b.disabled = true; b.textContent = 'Rechnet …'; const G = F, n = structuredClone(m); try { await Klaenge.bereite(...(G.band ? [G.band.instr, G.band.dazu] : [{}, []])).catch(() => {}); const w = alsWav(await rechneMix(G, L, n)), a = el('a'); a.href = URL.createObjectURL(w); a.download = m.titel.replace(/[\\/:*?"<>|]/g, ' ') + '.wav'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); melde('Die WAV-Datei liegt bei deinen Downloads.'); } catch (e) { console.warn('Export', e); melde('Der Export hat nicht geklappt.'); } b.disabled = false; b.textContent = 'Als WAV sichern';
}

/* ---------- Laden von unten ---------- */
let vorLade = null;
function oeffneLade(bau) { if ($('#lade').hidden) vorLade = document.activeElement; const i = $('#lade-innen'); i.replaceChildren(); bau(i); $('#lade').hidden = false; $('#lade').scrollTop = 0; (i.querySelector('.auswahl button.an, .auswahl button, button.haupt') || i.querySelector('button'))?.focus({ preventScroll: true }); }
function schliesseLade() { if ($('#lade').hidden) return false; $('#lade').hidden = true; if (vorLade?.isConnected) vorLade.focus({ preventScroll: true }); return true; }
const ladeKopf = (i, titel) => { const k = el('div', 'kopf'); k.append(el('h2', '', titel)); knopf(k, '×', schliesseLade, 'rund').setAttribute('aria-label', 'Schließen'); i.append(k); };
const gruppe = (i, name) => { const g = el('div', 'gruppe'), a = el('div', 'auswahl'); g.append(el('span', 'etikett', name), a); i.append(g); return a; };
function teilLade() { oeffneLade((i) => { ladeKopf(i, 'Teil ' + (wahl + 1)); const g = el('div', 'auswahl'); i.append(g); const tu = (f) => () => { schliesseLade(); vonHand(f); }, B = m.bloecke, schieb = (r) => tu(() => { const x = m.bloecke; [x[wahl], x[wahl + r]] = [x[wahl + r], x[wahl]]; wahl += r; }); knopf(g, '← Nach vorn', schieb(-1)).disabled = wahl === 0; knopf(g, 'Nach hinten →', schieb(1)).disabled = wahl === B.length - 1; knopf(g, 'Verdoppeln', tu(() => { m.bloecke.splice(wahl + 1, 0, structuredClone(m.bloecke[wahl])); delete m.bloecke[++wahl].hand; })).disabled = B.length > 30; knopf(g, 'Entfernen', tu(() => { m.bloecke.splice(wahl, 1); wahl = Math.max(0, wahl - 1); })).disabled = B.length < 2; }); }
$('#mehr').onclick = () => oeffneLade((i) => {
  ladeKopf(i, 'Mehr'); const s = gruppe(i, 'Stimme'), laut = (d) => () => aendere(() => { m.stimmeLaut = Math.max(-6, Math.min(4, (m.stimmeLaut || 0) + d)); }), hoch = (r) => () => aendere(() => { m.d = Math.max(-11, Math.min(11, (m.d || 0) + (Mashup.ersteStimme(m) === 'a' ? r : -r))); }); knopf(s, 'Lauter', laut(1)); knopf(s, 'Leiser', laut(-1)); knopf(s, 'Halbton höher', hoch(1)).disabled = Mashup.nurBand(m); knopf(s, 'Halbton tiefer', hoch(-1)).disabled = Mashup.nurBand(m);
  const d = gruppe(i, 'Mashup'); knopf(d, 'Neu vorschlagen', () => { schliesseLade(); aendere(() => { delete m.bpm; m.tr = 0; Mashup.vorschlag(m, L, m.singt); }); }); knopf(d, `In den ${F.art === 3 ? 4 : 3}/4-Takt`, () => { schliesseLade(); const z = F.art === 3 ? 4 : 3; aendere(() => { delete m.bpm; m.art = z; if (Mashup.MUSIK.some((k) => Mashup.spurOrig(m, k) && Mashup.artVon(L[m.spur[k]]) !== z)) for (const k of Mashup.MUSIK) m.spur[k] = 'band'; }); zeigeStil(true); melde(`Die Stimme wandert mit in den ${z}/4-Takt.`); }); const x = knopf(d, 'Als WAV sichern', () => exportiere(x)); knopf(d, 'Umbenennen', () => { const e = el('input'); e.type = 'text'; e.value = m.titel; const ok = () => { m.titel = e.value.trim() || m.titel; schliesseLade(); speichere(); }; e.onkeydown = (t) => { if (t.key === 'Enter') ok(); }; d.replaceChildren(e); knopf(d, 'Übernehmen', ok, 'haupt'); e.focus(); });
  // Hat sich das Gehör verzählt, lässt es sich hier richten. Danach steht ein neuer Vorschlag
  for (const k of ['a', 'b']) { const g = gruppe(i, `Takt von Song ${k.toUpperCase()}`), um = (art) => async () => { const n = structuredClone(L[k]); if (!Geruest.umlegen(n, art)) return melde('Dafür ist der Song zu kurz.'); n.teile = Geruest.teile(n); n.v = (n.v || 0) + 1; L = { ...L, [k]: n }; await Ablage.legeSicher(n.id, n); const y = songs.find((q) => q.id === n.id); if (y) { y.bpm = n.bpm; sichere('songs', songs); } delete m.bpm; m.v = stand(); aendere(() => Mashup.vorschlag(m, L, m.singt)); melde('Neu gezählt und neu vorgeschlagen.'); }; knopf(g, 'Eins einen Schlag weiter', um('eins')); knopf(g, 'Doppelt so schnell', um('doppelt')); knopf(g, 'Halb so schnell', um('halb')); for (const b of g.children) b.disabled = !!L[k].demo; }
});
$('#lade').addEventListener('click', (e) => { if (e.target.id === 'lade') schliesseLade(); });

/* ---------- Menü und Steuerung ----------
   Steuerkreuz springt zum nächsten Knopf, A drückt, B zurück, X spielt, Y Schleife, L/R Tempo, LT/RT Tonart, START Menü */
let menueSpielt = false;
function zeige(id) { $('#lade').hidden = true; for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id; ansicht = id; (id === 's-mix' ? $('#spielen') : fokussierbar()[0])?.focus({ preventScroll: true }); }
function menueAuf() { if (ansicht !== 's-mix') return; menueSpielt = Spieler.laeuft || spielwunsch; spielwunsch = false; Spieler.halt(); $('#me-titel').textContent = m.titel; for (const x of ['#me-neu', '#me-start']) delete $(x).dataset.sicher; $('#me-neu').textContent = 'Neu beginnen'; $('#me-start').textContent = 'Zum Hauptmenü'; zeige('s-menue'); }
function menueZu() { zeige('s-mix'); zeichne(); if (menueSpielt) spielen(true); }
const erstFragen = (b, text) => { if (!geaendert || b.dataset.sicher) return false; b.dataset.sicher = 1; b.textContent = text; return true; };
$('#menue-knopf').onclick = $('#zurueck').onclick = menueAuf; $('#me-weiter').onclick = menueZu; $('#me-vorn').onclick = () => { Spieler.schleife = null; Spieler.start = 0; menueSpielt = true; menueZu(); };
$('#me-neu').onclick = (e) => { if (erstFragen(e.currentTarget, 'Änderungen verwerfen?')) return; m = { a: m.a, b: m.b, titel: `${L.a.titel} × ${L.b.titel}`, spur: {}, d: 0, tr: 0, stil: 'pop' }; Mashup.vorschlag(m, L, Mashup.hatStimme(L.a) ? 'a' : 'b'); m.v = stand(); geaendert = true; Spieler.F = Spieler.kommt = null; oeffne(true); };
$('#me-start').onclick = (e) => { if (!erstFragen(e.currentTarget, 'Ohne Speichern gehen?')) zeigeStart(); };
function fokussierbar() { const s = $('#lade').hidden ? document.getElementById(ansicht) : $('#lade'); return [...s.querySelectorAll('button, input')].filter((e) => !e.disabled && e.offsetParent !== null); }
function springe(dx, dy) {
  const alle = fokussierbar(), hier = document.activeElement; if (!alle.includes(hier)) { alle[0]?.focus(); return; } const a = hier.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, wert = Infinity;
  for (const e of alle) { if (e === hier) continue; const b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, vor = dx ? (bx - ax) * dx : (by - ay) * dy, quer = dx ? Math.abs(by - ay) : Math.max(0, b.left - ax, ax - b.right); if (vor <= 4) continue; const w = vor + quer * 2.5; if (w < wert) { wert = w; best = e; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
function zurueck() { if (schliesseLade()) return; if (ansicht === 's-menue') menueZu(); else menueAuf(); }
function taste(n) { if (n === 'A') return document.activeElement?.click?.(); if (n === 'B') return zurueck(); if (n === 'START') return ansicht === 's-menue' ? menueZu() : menueAuf(); if (ansicht !== 's-mix' || !$('#lade').hidden) return; ({ X: () => spielen(), Y: () => $('#schleife').click(), L: () => tempo(-2), R: () => tempo(2), LT: () => hoehe(-1), RT: () => hoehe(1) })[n]?.(); }
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') zurueck(); return; } const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (r) { e.preventDefault(); return springe(...r); }
  if (e.key === ' ' && ansicht === 's-mix') { e.preventDefault(); return spielen(); } if (e.key === 'Escape' && !e.shiftKey) return $('#lade').hidden ? taste('START') : schliesseLade(); if (e.key === 'Backspace') zurueck(); if (e.key === 't' && ansicht === 's-mix') $('#tauschen').click(); if (e.key === 'l') taste('Y');
});
const vorher = {}; let wiederholung = 0, letzte = performance.now();
function pads(dt) {
  const pad = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected); if (!pad) return; const g = (i) => !!pad.buttons[i]?.pressed, K = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'L', 5: 'R', 6: 'LT', 7: 'RT', 9: 'START' }; for (const i in K) { const x = g(+i); if (x && !vorher[i]) taste(K[i]); vorher[i] = x; }
  const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0, dx = g(14) || sx < -0.5 ? -1 : g(15) || sx > 0.5 ? 1 : 0, dy = g(12) || sy < -0.5 ? -1 : g(13) || sy > 0.5 ? 1 : 0, r = `${dx},${dy}`; if (r === '0,0') { vorher.r = r; return; } if (r !== vorher.r) { wiederholung = 0.35; springe(dx, dx ? 0 : dy); } else if ((wiederholung -= dt) <= 0) { wiederholung = 0.12; springe(dx, dx ? 0 : dy); } vorher.r = r;
}
function bild(jetzt) { const dt = Math.min(0.1, (jetzt - letzte) / 1000); letzte = jetzt; pads(dt); if (Spieler.laeuft && ansicht === 's-mix') { Spieler.plane(); stelleZeiger(); } requestAnimationFrame(bild); }
addEventListener('resize', stelleZeiger);

/* ---------- Kartenbild (?bild): zwei Songs greifen ineinander ---------- */
function kartenbild() {
  document.body.classList.add('bild'); const c = $('#bild-leinwand'), w = c.width = innerWidth, h = c.height = innerHeight, g = c.getContext('2d'), A = '#ffb13b', B = '#3cc8ff', rand = w * 0.08; g.fillStyle = '#070707'; g.fillRect(0, 0, w, h);
  for (const [x, f] of [[0, '255,177,59'], [w, '60,200,255']]) { const v = g.createRadialGradient(x, h * 0.55, 0, x, h * 0.55, w * 0.75); v.addColorStop(0, `rgba(${f},.3)`); v.addColorStop(1, `rgba(${f},0)`); g.fillStyle = v; g.fillRect(0, 0, w, h); }
  g.fillStyle = '#f5f5f3'; let px = w * 0.2; const sch = (p) => `800 ${p}px "SF Pro Display","Helvetica Neue","Arial Narrow",system-ui,sans-serif`; g.font = sch(px); px *= (w - 2 * rand) / g.measureText('HANDSHAKE').width; g.font = sch(px); g.fillText('HANDSHAKE', rand - px * 0.04, h * 0.2);
  // Zwei Wellen, die sich in der Mitte verzahnen: links A, rechts B
  const n = 34, b = w / n, my = h * 0.53; for (let i = 0; i < n; i++) { const t = i / (n - 1), l = h * (0.06 + 0.2 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53 + 1))), mitte = Math.abs(t - 0.5) < 0.17, f = mitte ? (i % 2 ? A : B) : t < 0.5 ? A : B; g.fillStyle = f; g.beginPath(); g.roundRect(i * b + b * 0.18, my - l, b * 0.64, l * 2, b * 0.32); g.fill(); }
  g.font = `700 ${Math.round(w * 0.043)}px system-ui,sans-serif`; g.fillStyle = 'rgba(245,245,243,.85)'; g.fillText('Zwei Songs rein, ein Mashup raus.', rand, h * 0.92);
}
if (ADRESSE.has('bild')) kartenbild(); else { zeigeStart(); requestAnimationFrame(bild); setTimeout(() => Klaenge.Klang.lade().catch(() => {}), 400); }
