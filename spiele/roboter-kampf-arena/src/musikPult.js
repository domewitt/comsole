// Musikpult: klappt unter dem Ton-Knopf in der Kopfzeile auf. Sichtbar ist nur das Nötige: Schnellwahl Techno, Metal
// oder Stumm und die Gesamtlautstärke. Alles Weitere – Lautstärken einzeln, Stück, Musikstufe, wie die Musik im Kampf auf
// Krits reagiert, Kommentar, Geräusche probehören – steckt unter „Mehr Einstellungen“.
// Alle Werte merkt sich ton (src/sound.js, localStorage).
import { ton, MUSIK_ARTEN, MUSIK_STUFEN, stueckName } from './sound.js';
import { icon } from './icons.js';
import { kommentar, SPRECHER, REDE } from './kommentar.js';

const el = (tag, attrs = {}, ...kinder) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k === 'class') e.className = v; else if (k in e) e[k] = v; else e.setAttribute(k, v);
  e.append(...kinder);
  return e;
};

export function musikPult(knopf, aktualisieren) {
  const pult = el('div', { id: 'musik-pult', hidden: true, role: 'dialog', 'aria-label': 'Musikpult' });
  document.body.append(pult);
  const prozent = (v) => `${Math.round(v * 100)} %`;

  // Eine Zeile mit Schieberegler; lesen/schreiben greifen auf ton zu, zeigen formatiert den Wert
  const regler = (name, { min, max, step, lesen, schreiben, zeigen, hilfe }) => {
    const r = el('input', { type: 'range', min, max, step });
    const w = el('b');
    const bild = () => { r.value = lesen(); w.textContent = zeigen(lesen()); };
    r.addEventListener('input', () => { schreiben(+r.value); bild(); aktualisieren(); });
    return { zeile: el('label', { class: 'pult-zeile', title: hilfe || '' }, el('span', {}, name), r, w), bild };
  };
  const haken = (name, lesen, schreiben, hilfe) => {
    const c = el('input', { type: 'checkbox' });
    const bild = () => { c.checked = !!lesen(); };
    c.addEventListener('change', () => { schreiben(c.checked); alles(); });
    return { zeile: el('label', { class: 'pult-schalter', title: hilfe || '' }, c, el('span', {}, name)), bild };
  };
  const schalter = (name, schluessel, hilfe) => haken(name, () => ton.e[schluessel], (v) => ton.setze(schluessel, v), hilfe);
  const auswahl = (name, fuellen, schreiben, hilfe) => {
    const s = el('select');
    const bild = () => fuellen(s);
    s.addEventListener('change', () => { schreiben(s.value); alles(); });
    return { zeile: el('label', { class: 'pult-zeile', title: hilfe || '' }, el('span', {}, name), s), bild };
  };
  const gruppe = (titel, ...teile) => el('section', { class: 'pult-gruppe' }, el('h5', {}, titel), ...teile.map((t) => t.zeile ?? t));

  const teile = [];
  const merk = (t) => (teile.push(t), t);

  // --- Schnellwahl: Techno, Metal oder Stumm – darunter nur die Gesamtlautstärke ---
  // Techno und Metal schalten den Ton wieder ein, Stumm schaltet alles aus (Musik, Geräusche, Publikum, Kommentar).
  const wahl = (id, name, symbol, hilfe, waehlen) => {
    const b = el('button', { type: 'button', role: 'radio', title: hilfe }, ...(symbol ? [icon(symbol, 16)] : []), el('span', {}, name));
    b.onclick = () => { waehlen(); alles(); };
    return [id, b];
  };
  const wahlKnoepfe = [
    ...Object.entries(MUSIK_ARTEN).map(([id, a]) => wahl(id, a.name, null, `${a.name} spielen – schaltet den Ton ein`, () => { ton.setzeArt(id); if (ton.aus) ton.schalten(false); })),
    wahl('stumm', 'Stumm', 'stumm', 'Schaltet Musik, Geräusche, Publikum und Kommentar komplett stumm', () => ton.schalten(true)),
  ];
  const wahlBild = () => {
    const jetzt = ton.aus ? 'stumm' : ton.art;
    for (const [id, b] of wahlKnoepfe) { b.classList.toggle('an', id === jetzt); b.setAttribute('aria-checked', String(id === jetzt)); }
  };
  const gesamt = regler('Lautstärke', { min: 0, max: 1.5, step: 0.05, lesen: () => ton.e.gesamt, schreiben: (v) => { ton.setze('gesamt', v); if (ton.aus && v > 0) { ton.schalten(false); wahlBild(); } }, zeigen: prozent, hilfe: 'Gesamtlautstärke für alles' });
  merk({ bild: wahlBild }); merk(gesamt);
  const schnell = el('section', { class: 'pult-schnell' },
    el('div', { class: 'schnell-richtung', role: 'radiogroup', 'aria-label': 'Musik' }, ...wahlKnoepfe.map(([, b]) => b)),
    el('div', { class: 'schnell-laut' }, gesamt.zeile));

  // --- Lautstärke ---
  const lautstaerke = gruppe('Lautstärke',
    merk(regler('Musik', { min: 0, max: 2, step: 0.05, lesen: () => ton.e.musik, schreiben: (v) => ton.setze('musik', v), zeigen: prozent })),
    merk(regler('Kampfgeräusche', { min: 0, max: 2, step: 0.05, lesen: () => ton.e.effekte, schreiben: (v) => ton.setze('effekte', v), zeigen: prozent, hilfe: 'Knallen, Kreischen, Splittern, Aufprallen' })),
    merk(regler('Fahren & Reifen', { min: 0, max: 2, step: 0.05, lesen: () => ton.e.fahren, schreiben: (v) => ton.setze('fahren', v), zeigen: prozent, hilfe: 'Fahrgeräusch, quietschende Reifen, Waffenmotor (nur mit Aufnahmen)' })),
    merk(regler('Publikum', { min: 0, max: 2, step: 0.05, lesen: () => ton.e.publikum, schreiben: (v) => ton.setze('publikum', v), zeigen: prozent, hilfe: 'Murmeln, Jubel, Applaus und „Uuuh“ der Halle' })),
    merk(regler('Nachklang', { min: 0.3, max: 3, step: 0.05, lesen: () => ton.e.nachklang, schreiben: (v) => ton.setze('nachklang', v), zeigen: prozent, hilfe: 'Wie lange Blech nach einem Treffer scheppert' })),
    merk(regler('Hallennachhall', { min: 0, max: 1, step: 0.05, lesen: () => ton.e.hall, schreiben: (v) => ton.setze('hall', v), zeigen: prozent, hilfe: 'Wie stark Treffer in der Halle nachklingen' })),
    merk(schalter('Echte Aufnahmen', 'aufnahmen', 'Aus: alle Geräusche kommen aus dem Synthesizer')),
  );

  // --- Musik ---
  const stufeZeigen = (v) => (v === 0 ? 'aus' : `${v}`);
  const musik = gruppe('Musik',
    merk(auswahl('Stück', (s) => {
      const liste = MUSIK_ARTEN[ton.art].aufnahmen;
      s.replaceChildren(new Option('Automatisch nach Stufe', '-1'));
      liste?.forEach((st, k) => s.append(new Option(`${stueckName(st.datei)} · ab Stufe ${st.ab}`, String(k))));
      s.disabled = !liste;
      s.value = String(ton.festesStueck);
    }, (v) => ton.setzeStueck(+v), 'Fest gewähltes Stück spielt immer – Krits machen es dann nur offener und lauter')),
    merk(regler('Musik-Intensität', { min: 0, max: MUSIK_STUFEN, step: 1, lesen: () => ton.grund, schreiben: (v) => ton.setzeGrund(v), zeigen: stufeZeigen, hilfe: '0 = aus, 1 = ganz ruhig, 10 = Vollgas' })),
    merk(schalter('Musik auch im Menü', 'menueMusik', 'Aus: Musik spielt nur während eines Kampfs')),
  );

  // --- Kampf ---
  const kampf = gruppe('Im Kampf',
    merk(schalter('Krits treiben die Musik hoch', 'kritSchub')),
    merk(regler('Stufen je Krit', { min: 1, max: 3, step: 1, lesen: () => ton.e.proKrit, schreiben: (v) => ton.setze('proKrit', v), zeigen: (v) => `+${v}` })),
    merk(regler('Abkühlen nach', { min: 0, max: 30, step: 1, lesen: () => ton.e.abkuehlen, schreiben: (v) => ton.setze('abkuehlen', v), zeigen: (v) => (v === 0 ? 'nie' : `${v} s`), hilfe: 'Ohne Krit fällt die Musik nach so vielen Sekunden eine Stufe zurück (0 = nie)' })),
    merk(schalter('Musik setzt beim Krit kurz aus', 'kritLuecke')),
    merk(schalter('Musik weicht harten Treffern', 'ducken', 'Duckt die Musik kurz weg, wenn es kracht')),
    merk(schalter('Eigenes Stück fürs Kino-Finish', 'finisherMusik', 'Beim Kino-Finish springt die Musik auf das härteste Stück')),
  );

  // --- Live-Kommentar ---
  // Browser-Stimmen springen nur ein, wo ein Satz noch nicht vertont ist (stimme/elevenlabs/, werkzeug/stimme/vertone-elevenlabs.mjs)
  const stimmeWahl = (wer, titel) => merk(auswahl(titel, (s) => {
    s.replaceChildren(new Option('Automatisch', ''));
    for (const v of kommentar.stimmenListe(wer)) s.append(new Option(`${v.name}${v.localService ? '' : ' · online'}`, v.name));
    s.value = kommentar.e[`stimme${wer}`];
    s.disabled = !kommentar.ss;
  }, (v) => kommentar.setze(`stimme${wer}`, v), 'Computerstimme, falls ein Satz nicht vertont ist. Weitere deutsche Stimmen: Systemeinstellungen › Bedienungshilfen › Gesprochene Inhalte.'));
  const stimmeD = stimmeWahl('D', 'Ersatzstimme Knolle'), stimmeS = stimmeWahl('S', 'Ersatzstimme Staubi');
  const clipInfo = el('small', { class: 'pult-hinweis' });
  const clipBild = () => { clipInfo.textContent = kommentar.clipAnzahl ? `${kommentar.clipAnzahl} vertonte Sätze geladen` : 'Noch nichts vertont – es sprechen Computerstimmen'; };
  kommentar.beiStimmen = () => { stimmeD.bild(); stimmeS.bild(); clipBild(); };
  const live = gruppe(`Live-Kommentar · ${SPRECHER.A.name} & ${SPRECHER.B.name}`,
    merk(regler('Redefreude', { min: 0, max: 3, step: 1, lesen: () => kommentar.e.rede, schreiben: (v) => kommentar.setze('rede', v), zeigen: (v) => REDE[v], hilfe: 'Wie oft die beiden etwas sagen' })),
    merk(regler('Lautstärke', { min: 0, max: 1, step: 0.05, lesen: () => kommentar.e.laut, schreiben: (v) => kommentar.setze('laut', v), zeigen: prozent, hilfe: '0 = nur Untertitel' })),
    merk(haken('Hallenlautsprecher-Klang', () => kommentar.e.hallenklang, (v) => kommentar.setze('hallenklang', v), 'Vertonte Sätze klingen wie aus den Lautsprechern der Halle')),
    merk(haken('Untertitel', () => kommentar.e.untertitel, (v) => kommentar.setze('untertitel', v))),
    stimmeD, stimmeS,
    merk(regler('Tempo Ersatzstimme', { min: 0.7, max: 1.5, step: 0.05, lesen: () => kommentar.e.tempo, schreiben: (v) => kommentar.setze('tempo', v), zeigen: prozent })),
    { zeile: clipInfo, bild: clipBild },
    Object.assign(el('button', { class: 'ghost klein', type: 'button' }, 'Probe hören'), { onclick: () => kommentar.probe() }),
  );
  merk({ bild: clipBild });

  // --- Probehören ---
  const probe = el('div', { class: 'pult-probe' }, ...[['knall', 'Knall'], ['kreischen', 'Kreischen'], ['splittern', 'Splittern'], ['aufprall', 'Aufprall'], ['krit', 'Krit'], ['quietschen', 'Reifen'], ['fahren', 'Fahren'], ['jubel', 'Jubel'], ['uuh', 'Uuuh'], ['johlen', 'Johlen']]
    .map(([id, name]) => Object.assign(el('button', { class: 'ghost klein', type: 'button' }, name), { onclick: () => ton.probe(id) })));

  const zurueck = Object.assign(el('button', { class: 'ghost klein', type: 'button' }, 'Alles zurücksetzen'), { onclick: () => { ton.setze(null); alles(); aktualisieren(); } });
  const zu = Object.assign(el('button', { class: 'ghost klein pult-zu', type: 'button', title: 'Schließen', 'aria-label': 'Schließen' }, icon('zu', 14)), { onclick: () => schliessen() });

  // Mehr Einstellungen: alles außer dem Schnellzugriff, eingeklappt (Zustand merkt sich der Browser)
  const mehr = el('details', { class: 'pult-mehr' },
    el('summary', {}, 'Mehr Einstellungen'),
    el('div', { class: 'pult-spalten' }, musik, lautstaerke, kampf, live),
    el('section', { class: 'pult-gruppe pult-unten' }, el('h5', {}, 'Geräusche probehören'), probe, zurueck));
  try { mehr.open = localStorage.getItem('botschmiede.pult.mehr') === '1'; } catch {}
  mehr.addEventListener('toggle', () => { pult.classList.toggle('breit', mehr.open); try { localStorage.setItem('botschmiede.pult.mehr', mehr.open ? '1' : '0'); } catch {} });
  pult.classList.toggle('breit', mehr.open);

  pult.append(el('header', {}, el('h4', {}, 'Ton'), zu), schnell, mehr);

  function alles() { for (const t of teile) t.bild(); aktualisieren(); }
  const offen = () => !pult.hidden;
  function oeffnen() { alles(); pult.hidden = false; knopf.classList.add('aktiv'); }
  function schliessen() { pult.hidden = true; knopf.classList.remove('aktiv'); }
  knopf.addEventListener('click', (e) => { e.stopPropagation(); offen() ? schliessen() : oeffnen(); });
  document.addEventListener('pointerdown', (e) => { if (offen() && !pult.contains(e.target) && !knopf.contains(e.target)) schliessen(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && offen()) schliessen(); });
  return { alles, oeffnen, schliessen };
}
