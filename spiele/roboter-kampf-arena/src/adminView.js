// Admin-Bereich: Balance austarieren. Jede Änderung gilt sofort – für den eigenen Bot und für alle Gegner.
// Den Reiter „Balance (Dev)“ samt Entwicklermodus gibt es nur in der Entwicklerversion (aus dem Repo gestartet);
// die Versandfassung (werkzeug/versand) blendet ihn aus, siehe VERSAND in src/main.js.
import { balance, STANDARD, SYN_NAMEN, speichereBalance, ladeBalance, synergieTeile, synergieFaktor, stufenFaktor } from './balance.js';
import { WAFFEN, SLOTS } from './module.js';
import { el, fmt } from './ui.js';
import { dev } from './forschung.js';
import { icon } from './icons.js';

const ROEMISCH = ['I', 'II', 'III', 'IV', 'V'];

export class AdminAnsicht {
  constructor(app) {
    this.app = app;
    this.box = document.getElementById('view-admin');
  }

  geaendert() {
    speichereBalance();
    this.app.botNeu();
    this.zeigen();
  }

  // Messung: Computer gegen Computer, je Variante ein getauschtes Bauteil – zeigt, was die Zahlen oben im Kampf wirklich bringen
  messBlatt() {
    const m = this.messung ||= { laeuft: false, zeilen: null, text: '' };
    const start = async (runden) => {
      if (m.laeuft) { m.stopp = true; return; }
      const { messe } = await import('./messung.js');
      Object.assign(m, { laeuft: true, stopp: false, text: 'Messung startet …' });
      this.zeigen();
      const status = () => document.getElementById('mess-status');
      try {
        m.zeilen = await messe(this.app, { runden, abbruch: () => m.stopp, fortschritt: (i, n) => { m.text = `Kampf ${i} von ${n} …`; if (status()) status().textContent = m.text; } });
        m.text = m.stopp ? 'Abgebrochen – Zwischenstand:' : 'Fertig.';
      } catch (e) { m.text = `Fehler: ${e.message}`; }
      m.laeuft = false;
      if (document.getElementById('view-admin')?.classList.contains('aktiv')) this.zeigen();
    };
    const basis = m.zeilen?.find((z) => z.name === 'Basis');
    const pp = (v) => `${v >= 0 ? '+' : '−'}${Math.abs(Math.round(v * 100))}`;
    return el('section', { class: 'blatt' },
      el('h4', {}, icon('krit', 18), 'Bauteile messen'),
      el('p', { class: 'hinweis' }, 'Computer-Piloten kämpfen gegeneinander: ein Basis-Bot (Vertikalspinner II, Keil, Radkästen), je Zeile ein getauschtes Teil, gegen Spinner, Flipper und Axt. Unterschiede unter etwa 15 Punkten sind bei einer kurzen Messung Zufall. Währenddessen bitte nicht in die Arena wechseln.'),
      el('div', { class: 'chip-reihe' },
        el('button', { disabled: m.laeuft, onclick: () => start(1) }, 'Kurz (6 Kämpfe je Teil)'),
        el('button', { disabled: m.laeuft, onclick: () => start(3) }, 'Gründlich (18 je Teil)'),
        m.laeuft ? el('button', { onclick: () => { m.stopp = true; } }, 'Abbrechen') : null,
        el('span', { id: 'mess-status', class: 'hinweis' }, m.text)),
      m.zeilen ? el('div', { class: 'tabellen-rahmen' }, el('table', { class: 'balance-tabelle mess' },
        el('tr', {}, el('th', {}, 'Variante'), el('th', {}, 'Kämpfe'), el('th', { title: 'Anteil gewonnener Kämpfe' }, 'Siege %'), el('th', { title: 'Siegquote im Vergleich zur Basis, in Prozentpunkten' }, 'zur Basis'), el('th', { title: 'Wie viel heiler der Bot am Ende war als sein Gegner, in Prozentpunkten' }, 'Schadensbilanz')),
        ...m.zeilen.map((z) => el('tr', {}, el('td', { class: 'waffe' }, z.name), el('td', {}, `${z.n}`), el('td', {}, `${Math.round(z.sieg * 100)}`),
          el('td', { class: basis && Math.abs(z.sieg - basis.sieg) >= 0.15 ? (z.sieg > basis.sieg ? 'gut' : 'schlecht') : '' }, basis ? pp(z.sieg - basis.sieg) : '–'), el('td', {}, pp(z.diff)))))) : null);
  }

  zahl(wert, setze, { schritt = 0.05, min = 0, max = 10, prozent = false, standard = null } = {}) {
    const zeige = prozent ? Math.round(wert * 100) : wert;
    const abweichend = standard !== null && Math.abs(standard - wert) > 1e-9;
    return el('input', {
      type: 'number', class: `zahl ${abweichend ? 'abweichend' : ''}`, value: zeige, step: prozent ? 1 : schritt, min: prozent ? min * 100 : min, max: prozent ? max * 100 : max,
      title: standard !== null ? `Standard: ${prozent ? Math.round(standard * 100) : standard}` : '',
      onchange: (e) => {
        const v = parseFloat(e.target.value);
        if (!Number.isFinite(v)) return this.zeigen();
        setze(Math.max(min, Math.min(max, prozent ? v / 100 : v)));
        this.geaendert();
      },
    });
  }

  zeigen() {
    const app = this.app, sp = app.spiel;
    this.box.innerHTML = '';
    const typen = Object.keys(balance.waffen);
    const hoechster = Math.max(...typen.flatMap((t) => balance.waffen[t].stufen));

    const kopf = el('tr', {},
      el('th', {}, 'Waffe'),
      ...ROEMISCH.map((r) => el('th', { class: 'schmal', title: `Schadensfaktor auf Stufe ${r}` }, r)),
      el('th', { title: 'Verlauf über die fünf Stufen' }, 'Kurve'),
      el('th', { class: 'schmal', title: 'Grundchance auf einen kritischen Treffer in Prozent' }, 'Krit %'),
      el('th', { class: 'schmal', title: 'Schadensmultiplikator eines kritischen Treffers' }, 'Krit ×'),
      el('th', { class: 'schmal', title: 'Chance, sich beim Treffer selbst zu schaden, in Prozent' }, 'Rück %'),
      ...Object.entries(SYN_NAMEN).map(([id, name]) => el('th', { class: 'schmal', title: id === 'allrad' ? 'Zuschlag, sobald der Bot vier Räder hat' : `Zuschlag je nach Garagenwert „${name}“: Koeffizient × (Wert − 50) / 50` }, name)));

    const zeilen = typen.map((typ) => {
      const w = balance.waffen[typ], std = STANDARD.waffen[typ];
      return el('tr', {},
        el('td', { class: 'waffe' }, icon(typ, 18), WAFFEN[typ]?.name || typ),
        ...w.stufen.map((f, i) => el('td', {}, this.zahl(f, (v) => { w.stufen[i] = v; }, { standard: std.stufen[i] }))),
        el('td', {}, el('div', { class: 'kurve' }, ...w.stufen.map((f) => el('i', { style: `height:${Math.round(f / hoechster * 100)}%`, title: `×${fmt(f, 2)}` })))),
        el('td', {}, this.zahl(w.krit, (v) => { w.krit = v; }, { prozent: true, max: 0.6, standard: std.krit })),
        el('td', {}, this.zahl(w.kritSchaden, (v) => { w.kritSchaden = v; }, { schritt: 0.1, min: 1, max: 6, standard: std.kritSchaden })),
        el('td', {}, this.zahl(w.risiko, (v) => { w.risiko = v; }, { prozent: true, max: 0.6, standard: std.risiko })),
        ...Object.keys(SYN_NAMEN).map((n) => el('td', {}, this.zahl(w.syn[n] || 0, (v) => { if (v) w.syn[n] = v; else delete w.syn[n]; }, { min: -1, max: 2, standard: std.syn[n] || 0 }))));
    });

    // Vorschau: was die Tabelle für den aktuellen Bot bedeutet
    const k = sp.konfig, opt = SLOTS.waffe.optionen[k.waffe], werte = app.kennzahlen.werte;
    const allrad = /kraft/.test(k.antrieb);
    const teile = synergieTeile(opt.typ, werte, allrad);
    const syn = synergieFaktor(opt.typ, werte, allrad), stufe = stufenFaktor(opt.typ, opt.stufe);
    const vorschau = el('section', { class: 'blatt' },
      el('h4', {}, icon('garage', 18), 'Dein Bot'),
      opt.typ === 'keine' ? el('p', { class: 'hinweis' }, 'Dein Bot hat keine Waffe.') : el('div', { class: 'rechnung' },
        el('span', {}, icon(opt.typ, 18), opt.name),
        el('span', {}, `Stufenfaktor ×${fmt(stufe, 2)}`),
        el('span', {}, `Synergie ×${fmt(syn, 2)}`),
        el('b', {}, `Schaden ×${fmt(stufe * syn * balance.global.schaden, 2)}`)),
      teile.length ? el('div', { class: 'chip-reihe' }, ...teile.map((t) => el('span', { class: 'chip-info', title: t.name === 'allrad' ? (allrad ? 'Vier Räder verbaut' : 'Kein Allrad verbaut') : `Garagenwert ${werte[t.name]}` },
        `${SYN_NAMEN[t.name]} ${t.beitrag >= 0 ? '+' : '−'}${Math.abs(Math.round(t.beitrag * 100))} %`))) : null);

    const g = balance.global, a = balance.akkuWatt;
    const feld = (text, eingabe, titel = '') => el('label', { class: 'feld', title: titel }, el('span', {}, text), eingabe);
    const allgemein = el('section', { class: 'blatt' },
      el('h4', {}, icon('uebersetzung', 18), 'Allgemein'),
      el('div', { class: 'felder' },
        feld('Tempo gesamt ×', this.zahl(g.tempo, (v) => { g.tempo = v; }, { min: 0.4, max: 1.5, standard: STANDARD.global.tempo }), 'Fahr- und Drehtempo aller Bots; 1 = volle Motorleistung'),
        feld('Schaden gesamt ×', this.zahl(g.schaden, (v) => { g.schaden = v; }, { min: 0.2, max: 3, standard: STANDARD.global.schaden }), 'Multipliziert jeden Waffentreffer – höher heißt kürzere Kämpfe'),
        feld('Krit-Schaden gesamt ×', this.zahl(g.kritMal, (v) => { g.kritMal = v; }, { min: 0.3, max: 3, standard: STANDARD.global.kritMal }), 'Multipliziert den Krit-Schaden aller Waffen'),
        feld('Glückstreffer: Grundchance %', this.zahl(g.superBasis, (v) => { g.superBasis = v; }, { prozent: true, max: 0.5, standard: STANDARD.global.superBasis }), 'Chance, dass ein kritischer Treffer die getroffene Sektion sofort ausschaltet – gilt für jede Waffe'),
        feld('Glückstreffer: Wucht-Zuschlag %', this.zahl(g.superWucht, (v) => { g.superWucht = v; }, { prozent: true, max: 1, standard: STANDARD.global.superWucht }), 'Kommt dazu, wenn der Treffer die ganze Sektion wegnehmen würde (anteilig darunter) – starke Waffen landen Glückstreffer öfter'),
        feld('Krit: Durchschlag ins Innenleben +%', this.zahl(g.kritDurch, (v) => { g.kritDurch = v; }, { prozent: true, max: 1, standard: STANDARD.global.kritDurch }), 'So viel mehr eines kritischen Treffers geht von der Außen-Sektion zu Akku oder Steuerung durch'),
        feld('Akku und Steuerung: Leben ×', this.zahl(g.innenLeben, (v) => { g.innenLeben = v; }, { min: 0.3, max: 3, standard: STANDARD.global.innenLeben }), 'Lebenspunkte des Innenlebens – sie entscheiden fast jeden K.o.; höher heißt längere Kämpfe'),
        feld('Treffer nimmt höchstens %', this.zahl(g.trefferMax, (v) => { g.trefferMax = v; }, { prozent: true, min: 0.1, max: 1, standard: STANDARD.global.trefferMax }), 'Höchstens so viel einer Sektion nimmt ein einzelner normaler Treffer'),
        feld('Krit nimmt höchstens %', this.zahl(g.kritMax, (v) => { g.kritMax = v; }, { prozent: true, min: 0.1, max: 1, standard: STANDARD.global.kritMax }), 'Höchstens so viel einer Sektion nimmt ein einzelner kritischer Treffer'),
        feld('Akku/Steuerung: Treffer nimmt höchstens %', this.zahl(g.innenMax, (v) => { g.innenMax = v; }, { prozent: true, min: 0.05, max: 1, standard: STANDARD.global.innenMax }), 'Höchstens so viel von Akku oder Steuerung nimmt ein einzelner normaler Treffer oder Aufprall'),
        feld('Akku/Steuerung: Krit nimmt höchstens %', this.zahl(g.innenKritMax, (v) => { g.innenKritMax = v; }, { prozent: true, min: 0.05, max: 1, standard: STANDARD.global.innenKritMax }), 'Höchstens so viel von Akku oder Steuerung nimmt ein einzelner kritischer Treffer'),
        feld('Anlauf-Bonus max. %', this.zahl(g.anlaufMax, (v) => { g.anlaufMax = v; }, { prozent: true, max: 0.5, standard: STANDARD.global.anlaufMax }), 'Höchster Zuschlag auf die Krit-Chance durch schnelles Anfahren – nur drehende Waffen und Rammsporn'),
        feld('Hausbots: Leben %', this.zahl(g.hausLeben, (v) => { g.hausLeben = v; }, { prozent: true, min: 0.05, max: 2, standard: STANDARD.global.hausLeben }), 'Lebenspunkte der Hausbots als Anteil ihrer vollen Panzerung'),
        feld('Hausbots: Abprall %', this.zahl(g.hausAbprall, (v) => { g.hausAbprall = v; }, { prozent: true, min: 0, max: 2, standard: STANDARD.global.hausAbprall }), 'Abprall-Schwelle der Hausbots als Anteil der normalen'),
        feld('Hausbots: Säge-Abprall %', this.zahl(g.hausSaege, (v) => { g.hausSaege = v; }, { prozent: true, min: 0, max: 2, standard: STANDARD.global.hausSaege }), 'Zusätzlicher Anteil der Abprall-Schwelle für Sägeschnitte an Hausbots (0 = prallt nie ab)'),
        feld('Akku S (Watt)', this.zahl(a.klein, (v) => { a.klein = v; }, { schritt: 10, min: 50, max: 1000, standard: STANDARD.akkuWatt.klein })),
        feld('Akku M (Watt)', this.zahl(a.mittel, (v) => { a.mittel = v; }, { schritt: 10, min: 50, max: 1000, standard: STANDARD.akkuWatt.mittel })),
        feld('Akku L (Watt)', this.zahl(a.gross, (v) => { a.gross = v; }, { schritt: 10, min: 50, max: 1000, standard: STANDARD.akkuWatt.gross }))));

    // Bauteile: jede Wirkung als Zahl; Listen haben ein Feld je Stufe
    const TEIL_NAMEN = {
      abprall: ['Abpraller-Schwelle je Panzerstufe 0–3', 'Treffer unter so vielen Schadenspunkten prallen an der Außen-Sektion ab'],
      abprallStahl: ['Stahl/Titan: Schwelle ×', ''], stahlTempo: ['Stahl: Tempo ×', ''], kunststoffStoss: ['Kunststoff: Rückstoß ×', 'So viel vom Wegschleudern bleibt übrig'],
      radSchaden: ['Rad-Schaden ×: offen / Kästen / voll', ''], radKrit: ['Rad-Krit +: offen / Kästen / voll', 'Zusätzliche Krit-Chance bei Radtreffern'],
      flachHub: ['Flachbau: Hochwerfen ×', ''], breitKippen: ['Breit: Umkippen ×', ''], breitWende: ['Breit: Drehtempo ×', ''], invertRad: ['Invertierbar: Rad-Haltbarkeit ×', ''],
      unterfahrDauer: ['Unterfahren: Sekunden haltlos', ''], unterfahrKipp: ['Unterfahren: höchste Kipp-Drehrate', 'rad/s – darüber rollt der Unterfahrene auf den Rücken'], unterfahrKrit: ['Unterfahren: Krit-Bonus', ''], schaufelDauer: ['Flipper-Schaufel: Sekunden haltlos', ''], schaufelHub: ['Flipper-Schaufel: Anteil vom Anheben', ''], kufenSaege: ['Kufen: Bodensägen-Schaden ×', ''],
      flipperHebel: ['Flipper hebelt Crusher-Backe auf: Chance', 'voll geladen; kurz angetippt 40 % davon'], formStaerke: ['Waffen-Bauformen: Ausprägung ×', '1 = Werte wie eingetragen'], flachRad: ['Flachbau-Horizontalspinner: Chance aufs Rad', ''], breitStoss: ['Breit: Wegschleudern ×', ''], dekoAb: ['Deko fällt ab: Grundchance je Treffer', ''], dekoWucht: ['Deko fällt ab: Energie für doppelte Chance', ''], ausbruchZeit: ['Ausbrechen: Sekunden lenken', 'An die Bande gedrückt: so lange kräftig lenken, bis der Schieber abrutscht'], keilUnter: ['Keil kommt unter: nichts / Kufen / Keil / Gabel', 'Chance je Zusammenstoß'], gabelUnter: ['Gabel kommt unter: nichts / Kufen / Keil / Gabel', 'Chance je Zusammenstoß'], wandSchaden: ['Allrad: Wand-Quetscher je m/s Anlauf', ''], wandAb: ['Allrad: Wand-Quetscher ab m/s', 'darunter (stehendes Drücken) kein Schaden'], tempoKnie: ['Endtempo: gestaucht ab m/s', ''], tempoUeber: ['Endtempo: Anteil darüber', ''], notlauf: ['Allrad: Notlauf-Leistung ×', 'Fahrleistung einer zerstörten Radseite'], brushlessAnlauf: ['Brushless: Anlauf-Bonus max.', ''],
      akkuDauer: ['Akku hält (s): – / S / M / L', ''], akkuSchwund: ['Akku danach ×', ''], sprintTempo: ['Sprint: Tempo ×', ''], sprintDauer: ['Sprint: Vorrat (s) – / S / M / L', ''], sprintLaden: ['Sprint: Sekunden bis voll – / S / M / L', ''], sprintMin: ['Sprint: springt wieder an ab Anteil', ''], sprintAbprall: ['Sprint: Abprall ×', ''], schleichTempo: ['Schleichen: Tempo ×', ''], schleichLenk: ['Schleichen: Drehtempo ×', ''], schleichAbprall: ['Schleichen: Abprall ×', ''], ruheMax: ['Ruhe-Krit: Bonus max. +', 'Säge, Flipper, Axt, Crusher: Krit-Bonus, wenn nah und ruhig am Gegner'], ruheSchleichMax: ['Ruhe-Krit: Bonus max. beim Schleichen +', ''], ruheAufbau: ['Ruhe-Krit: Sekunden bis voll', ''], ruheTempo: ['Ruhe-Krit: gilt bis Tempo (m/s)', ''], ruheAbstand: ['Ruhe-Krit: Abstand zum Gegner (m)', ''],
      steuerAus: ['Lenkung weg (s): – / Basis / Sport / Kreisel', 'Nach einem harten Treffer'], steuerSchwelle: ['Harter Treffer ab Schaden', ''],
      aufrichterPause1: ['Hebel I: Pause (s)', ''], katapultStoss: ['Katapult IV: Stoß (m/s)', ''], buegelRamm: ['Rammbügel: Schaden je m/s', ''],
      steuerWende: ['Drehtempo × je Steuerung (– / Basis … Renn)', ''], steuerLenk: ['Lenkkraft × je Steuerung', ''],
      fahrwerkMoment: ['Fahrwerk: Antriebsmoment × (Serie … IV)', ''], fahrwerkLenk: ['Fahrwerk: Lenkkraft × (Serie … IV)', ''], fahrwerkGrip: ['Fahrwerk: Grip × (Serie … IV)', ''], allradQuer: ['Allrad: Querhaftung beim Lenken', ''],
      crusherGriff: ['Crusher: Mindestdauer eines Griffs', 's'], crusherGriffPlus: ['Crusher: Griff verlängert sich um bis zu ×1,6 davon', 's'], trommelStoss: ['Trommel: Anteil des Rückstoßes, der beim Gegner ankommt', ''], crusherPause: ['Crusher: Pause zwischen zwei Griffen', 's'], crusherBiss: ['Crusher: Biss-Stärke (I … V)', 'Bricht ein Bauteil, wenn sie dessen Härte übersteigt'], crusherStich: ['Crusher: Halten bis zum Stich', 's'], crusherDelle: ['Crusher: Delle eines gescheiterten Bisses ×', ''], crusherHaerteRad: ['Crusher: Härte Rad', ''], crusherHaerteRadschutz: ['Crusher: Härte + je Radschutz-Stufe', ''], crusherHaertePlatte: ['Crusher: Härte Front, Heck, Deckel', ''], crusherHaerteWaffe: ['Crusher: Härte Waffe', ''], crusherHaerteInnen: ['Crusher: Härte Akku, Steuerung', ''], crusherHaertePanzer: ['Crusher: Härte + je Panzerstufe', ''], crusherRadSeite: ['Crusher: Seitenschaden beim zerquetschten Rad', 'Anteil der Sektion'], crusherVerkleidung: ['Crusher: Biss durch die Vollverkleidung nimmt', 'Anteil der Seite; das Rad bleibt heil, bis sie lose hängt'], crusherInnen: ['Crusher: Biss ins Innenleben nimmt', 'Anteil von Akku oder Steuerung je Biss; ein Griff knackt höchstens ein Bauteil'], crusherSchliessZeit: ['Crusher: Zeit bis Backe unten und volle Kraft', 's'], crusherAnfang: ['Crusher: Biss-Stärke direkt nach dem Drücken ×', ''], crusherHalt: ['Crusher: Gegner reißt sich los ab Abstand', 'm'], saegeAbprall: ['Säge: Anteil der Abprall-Schwelle, der für sie gilt', ''], saegeBiss: ['Säge: Drehzahlverlust je Schnitt (Anteil der Rotorenergie)', ''], saegeSchnitt: ['Säge: Schnittleistung je Sekunde Kontakt', '× Stufe × Synergie'], saegeAnfang: ['Säge: Anteil beim ersten Kontakt', ''], saegeAnlauf: ['Säge: Kontakt bis volle Schnittleistung', 's'], saegeLuecke: ['Säge: Kontaktpause, nach der sie neu anläuft', 's'], saegeNachdruck: ['Säge: Nachschieben beim Schneiden', 'm/s'], saegeGriff: ['Säge: Festbeißen (Crusher = 1)', ''], saegeHalt: ['Säge: Gegner reißt sich los ab Abstand', 'm'], offenDurch: ['Offene Sektion: Anteil, der ins Innenleben geht', 'Wenn die Außen-Sektion schon zerstört ist'], 
      flipperHoehe: ['Flipper: Wurfhöhe bei Nennkraft (I … V)', 'm'], flipperMin: ['Flipper: Kraft bei kurzem Antippen ×', ''], flipperMax: ['Flipper: Kraft voll geladen × (I … V)', ''], flipperLadezeit: ['Flipper: Halten bis voll geladen (I … V)', 's'], flipperPause: ['Flipper: Nachfüllen nach jedem Wurf', 's'], flipperFall: ['Flipper: Aufprallschaden nach einem Wurf ×', ''], flipperDurch: ['Flipper: zusätzlicher Durchschlag ins Innenleben beim Aufprall', ''], fallSchaden: ['Aufprall: Schaden je m/s über 2 m/s', ''], flugHoehe: ['Treffer: größte Flughöhe (Flipper-Würfe ausgenommen)', 'm'], rotorStoss: ['Spinner, Trommel, Säge: Stoß auf den Gegner ×', 'Wie weit ein Rotortreffer den Gegner wegschleudert'], fallExtra: ['Aufprall: Zuschlag über 3,5 m/s (quadratisch)', ''],
      magnetStoss: ['Magnete: Rückstoß × (0 / I / II)', ''], magnetGrip: ['Magnete: Traktion × (0 / I / II)', ''], magnetTempo: ['Magnete: Tempo × (0 / I / II)', ''],
      axtPause: ['Axt: Pause zwischen Hieben (s)', ''],
      hspinnerAusfall: ['Horizontalspinner: Verklemm-Chance', 'Je Treffer'], hspinnerSelbst: ['Horizontalspinner: Selbstschaden-Anteil', ''], hspinnerDrift: ['Horizontalspinner: Drift ×', ''],
      rpmSchaden: ['Rotorschaden × Drehzahlanteil hoch', 'halbe Drehzahl macht so kaum Schaden'], rpmVollKrit: ['Volle Drehzahl: Krit-Chance + bis zu', 'über 85 % Drehzahl'], rpmAnlauf: ['Rotoren: Anlaufmoment ×', 'kleiner = länger hochfahren (Säge ausgenommen)'],
      rpmSchwelle: ['Drehzahl-Einbruch: harter Rotortreffer ab Anteil der vollen Energie', 'Kritische Treffer und solche ab der Steuer-Schwelle zählen immer'], rpmRest: ['Drehzahl-Einbruch: eigener Rotor behält', ''], rpmGegner: ['Drehzahl-Einbruch: Rotor des Getroffenen behält', ''], rpmWaffeAufWaffe: ['Drehzahl-Einbruch: Waffe auf Waffe ×', ''], rpmStocken: ['Drehzahl-Einbruch: Motor setzt aus', 's'], rpmHochlauf: ['Drehzahl-Einbruch: Motorkraft beim Neustart ×', ''], rpmErholung: ['Drehzahl-Einbruch: bis zur vollen Motorkraft', 's'], rpmLangsam: ['Langsamer Rotor: Krit-Chance und Stoß × Drehzahl hoch', 'Höher = ein langsamer Rotor trifft schwächer'],
    };
    const T = balance.teile, TS = STANDARD.teile;
    const gross = (v) => Math.max(10, Math.abs(v) * 20);
    const bauteile = el('section', { class: 'blatt' },
      el('h4', {}, icon('chassis', 18), 'Bauteile'),
      el('div', { class: 'felder teile' }, ...Object.keys(T).map((id) => {
        const [name, titel] = TEIL_NAMEN[id] || [id, ''];
        const eingaben = Array.isArray(T[id])
          ? T[id].map((v, i) => this.zahl(v, (x) => { T[id][i] = x; }, { max: gross(TS[id][i] || 1), schritt: TS[id][i] >= 10 ? 1 : 0.05, standard: TS[id][i] }))
          : [this.zahl(T[id], (x) => { T[id] = x; }, { max: gross(TS[id]), schritt: TS[id] >= 5 ? 0.5 : 0.05, standard: TS[id] })];
        return feld(name, el('span', { class: 'mehrfach' }, ...eingaben), titel);
      })));

    const text = el('textarea', { class: 'balance-text versteckt', rows: 6, placeholder: 'Balance-Daten hier einfügen und „Übernehmen“ drücken' });
    this.box.append(
      el('div', { class: 'forschung-kopf' },
        el('h2', {}, 'Balance (Dev)'),
        el('label', { class: `schalter ${dev.an ? 'an' : ''}`, title: 'Alle Waffen, Stufen, Module, Panzerstufen und Turnierpreise (Verläufe, CFK, Chrom, Heckwaffe, Leuchtlack, Gold) sind frei, die Energie ist unbegrenzt. Forschung und Punkte bleiben unangetastet – ausschalten stellt den normalen Zustand wieder her.' },
          el('input', { type: 'checkbox', checked: dev.an, onchange: (e) => { this.app.setzeDev(e.target.checked); this.zeigen(); } }), 'Entwicklermodus: alles frei'),
        el('button', { title: 'Aktuelle Werte als Text anzeigen, zum Sichern oder Weitergeben', onclick: () => { text.classList.remove('versteckt'); text.value = JSON.stringify(balance, null, 1); text.select(); } }, 'Export'),
        el('button', { title: 'Werte aus dem Textfeld übernehmen', onclick: () => {
          if (text.classList.contains('versteckt')) { text.classList.remove('versteckt'); text.value = ''; return text.focus(); }
          try { ladeBalance(JSON.parse(text.value)); this.app.botNeu(); this.zeigen(); } catch { text.value = 'Das ist kein gültiger Balance-Text.'; }
        } }, 'Import / Übernehmen'),
        el('button', { onclick: () => { if (confirm('Alle Balance-Werte auf den Standard zurücksetzen?')) { ladeBalance(null); this.app.botNeu(); this.zeigen(); } } }, 'Zurücksetzen')),
      el('p', { class: 'hinweis' }, 'Schaden = Grundschaden der Waffe × Stufenfaktor × Synergie. Geänderte Felder sind hell markiert; der Standardwert steht im Tooltip. Alles gilt sofort, auch für Gegner; Bauteil-Werte greifen beim nächsten Kampf.'),
      text,
      el('section', { class: 'blatt' }, el('h4', {}, icon('waffe', 18), 'Waffen'), el('div', { class: 'tabellen-rahmen' }, el('table', { class: 'balance-tabelle' }, kopf, ...zeilen))),
      bauteile,
      this.messBlatt(),
      el('div', { class: 'admin-unten' }, vorschau, allgemein));
  }
}
