// Tutorial für neue Spielstände: Probefahrt mit einer geliehenen Legende (Totengräber, ausgebaut auf 300 Energie), Rundgang durch die Garage mit dem
// eigenen Bot, erster echter Kampf auf der Leiter, Forschungspunkte ausgeben. Was danach kommt (Bosse, Gruben, Sägen,
// Turnier …), wird nicht vorab erklärt – sondern einmal kurz, wenn es zum ersten Mal auftaucht.
// Stand im Spielstand: spiel.tutorial = { schritt, fertig, gesehen: { hinweis-id: true } }
import { el, modal } from './ui.js';
import { icon } from './icons.js';
import { klassischerGegner } from './leiter.js';
import { LEGENDEN, legendeFuer, bossStufe } from './legenden.js';
import { generiereBot } from './module.js';
import { echtBild } from './modell.js';

// Leihbot der Probefahrt: eine Legende, so ausgebaut wie mit 300 Energie
const LEIH = LEGENDEN.find((l) => l.id === 'totengraeber');
let leihBp = null;
function leihBauplan() {
  if (!leihBp) { const l = legendeFuer(LEIH, 300); leihBp = generiereBot(JSON.parse(JSON.stringify(l.konfig)), l.aussehen); }
  return leihBp;
}
function leihBild(kat) {
  const bild = echtBild(leihBauplan(), kat, { breite: 300, hoehe: 190, groesse: 1.85 });
  bild.classList.add('tut-bot-bild');
  bild.alt = LEIH.name;
  return bild;
}
const GEGNER_STUFE = 8; // Gegner der Probefahrt: ordentlich gebaut, damit es mehr als einen Treffer braucht – aber mit Anfänger-Pilot

// Einmal-Hinweise: erscheinen beim ersten Auftauchen, nach dem Tutorial
const HINWEISE = {
  boss: ['Boss-Stufe', 'Stärker gebaut, besser gesteuert – dafür dreifache Forschungspunkte.'],
  grube: ['Die Grube', 'Wer hineinfällt, ist raus. Auch du.'],
  saegewerk: ['Sägewerk', 'Die Bodensägen beißen jeden. Lock den Gegner drauf.'],
  hausbots: ['Hausbots', 'Zwei starke Wächter in den Ecken. Wer sie erledigt, bekommt ein Vielfaches an Punkten.'],
  turnier: ['Turnier', 'Allein oder mit mehreren Spielern, frei gebaut oder mit Turnierforschung – die Energie der Klasse ist die Grenze. Der Sieg bringt den Helm und schaltet frei, was es nur dort gibt.'],
  klasse: ['Gegnerklassen', 'Jeder Gegner hat eine Spezialität – das Abzeichen zeigt sie.'],
  niederlage: ['Verloren, na und?', 'Auch das bringt Punkte. Die Empfehlungen sagen, was hilft.'],
};

export class Tutorial {
  constructor(app) {
    this.app = app;
    this.aktuell = null; // angezeigte Sprechblase: { tab, ziel, titel, text, knoepfe, dimmen, fest }
    this.blase = el('div', { class: 'tut-blase versteckt', role: 'dialog' });
    this.ring = el('div', { class: 'tut-ring versteckt' });
    document.body.append(this.ring, this.blase);
    this.uhr = setInterval(() => this.platzieren(), 200);
    window.addEventListener('resize', () => this.platzieren());
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !this.aktuell) return;
      const weiter = this.aktuell.knoepfe?.find((k) => k.primaer);
      if (weiter && !this.blase.classList.contains('versteckt')) { e.preventDefault(); e.stopPropagation(); weiter.fn(); }
    }, true);
  }

  get stand() {
    const s = this.app.spiel;
    if (!s.tutorial) {
      // Alte Spielstände: Wer schon gekämpft hat, braucht weder Tutorial noch Einmal-Hinweise
      const erfahren = (s.siege || 0) + (s.niederlagen || 0) > 0 || s.stufe > 1;
      s.tutorial = erfahren ? { fertig: true, schritt: null, gesehen: Object.fromEntries(Object.keys(HINWEISE).map((k) => [k, true])) } : { fertig: false, schritt: null, gesehen: {} };
    }
    s.tutorial.gesehen ||= {};
    return s.tutorial;
  }

  get laeuft() { return !this.stand.fertig && !!this.stand.schritt; }
  // Hildes Planschrank bleibt im Rundgang zu – außer beim ersten richtigen Kampf: Stufe 1 ist der Anfang der Story
  get hildeStill() { return this.laeuft && this.stand.schritt !== 'ersterKampf'; }

  speichern() { this.app.speichern(); }

  // Hildes erstes Blatt (Werkstatt und Erstbau): Wer das Tutorial spielt, kommt nach der Probefahrt hierher, wer es
  // überspringt oder abbricht, ebenfalls – so führt die Story vom ersten Moment an. Schon gesehen → gleich weiter.
  ersteGeschichte(knopf, danach) {
    const sp = this.app.spiel, a = this.app.arena;
    if (sp.story?.blatt?.[1] || !a?.blattZeigen || a.laeuft) return danach();
    (sp.story.blatt ||= {})[1] = true;
    this.speichern();
    if (sp.modus !== 'story') this.app.setzeModus('story');
    a.ansicht = 'leiter';
    a.blattZeigen(1, { knopf }).then(danach);
  }

  // Beim Laden und nach „Neu starten“: neuen Spielern die Probefahrt anbieten
  beimStart() {
    const st = this.stand;
    if (st.fertig) return;
    if (st.schritt && st.schritt !== 'probefahrt') return this.fortsetzen();
    const bild = leihBild(this.app.kat);
    const zu = modal('Willkommen in der Arena', el('div', {},
      el('img', { class: 'tut-logo', src: 'bilder/logo-rka.svg', alt: 'Roboter Kampf Arena' }),
      el('div', { class: 'tut-willkommen' },
        bild,
        el('div', {},
          el('p', { class: 'tut-gross' }, 'Bauen. Fahren. Verschrotten.'),
          el('p', {}, 'Zum Einstieg leiht dir ein Profi seinen Bot ', el('b', {}, LEIH.name), ' für eine Probefahrt.'),
          el('p', { class: 'hinweis' }, 'Ein paar Minuten, jederzeit abbrechbar.')))),
    [['Überspringen', () => this.beenden(), 'ghost'], ['Probefahrt starten', () => this.starten(), 'primaer']]);
    return zu;
  }

  // Von vorn (auch aus dem Spielstand-Fenster)
  starten() {
    if (this.app.spiel.modus !== 'story') this.app.setzeModus('story');
    const st = this.stand;
    st.fertig = false;
    st.schritt = 'probefahrt';
    this.speichern();
    const a = this.app.arena;
    a.ansicht = 'leiter';
    a.kampfArt = 'tutorial';
    this.app.zeigeTab('arena');
    a.start();
  }

  // Nach dem Neuladen mitten im Tutorial: an der richtigen Stelle weitermachen
  fortsetzen() {
    const s = this.stand.schritt;
    if (s === 'garage') this.app.zeigeTab('garage');
    else if (s === 'ersterKampf') this.app.zeigeTab('arena');
    else if (s === 'forschung') this.zeigeFpHinweis();
  }

  beenden() {
    const st = this.stand;
    st.fertig = true;
    st.schritt = null;
    this.speichern();
    this.zeige(null);
    const a = this.app.arena;
    if (a?.tutHalt) a.tutHalt = false;
    if (a?.gegner) a.gegner.ruhig = false;
    // Übersprungen oder abgebrochen: direkt zu Hildes erstem Blatt, danach auf die Leiter (nach dem ganzen Rundgang ist es schon gesehen)
    if (!this.app.spiel.story?.blatt?.[1]) this.ersteGeschichte('Zum Kampf', () => { if (!a?.laeuft) this.app.zeigeTab('arena'); });
  }

  // ---------- Sprechblase ----------
  zeige(def) {
    this.aktuell = def;
    if (this.autoAus) { clearTimeout(this.autoAus); this.autoAus = null; }
    if (!def) { this.blase.classList.add('versteckt'); this.ring.classList.add('versteckt'); return; }
    const knoepfe = def.knoepfe || [];
    this.blase.className = `tut-blase ${def.klein ? 'klein' : ''}`;
    this.blase.replaceChildren(
      def.titel ? el('h4', {}, def.titel) : null,
      ...[].concat(def.text).map((t) => el('p', {}, ...[].concat(t))),
      el('div', { class: 'tut-knoepfe' },
        def.einmal ? null : el('button', { class: 'ghost klein tut-abbruch', title: 'Tutorial beenden – alles Weitere entdeckst du selbst', onclick: () => this.beenden() }, 'Tutorial beenden'),
        ...knoepfe.map((k) => el('button', { class: k.primaer ? 'primaer klein' : 'ghost klein', onclick: () => k.fn() }, k.text))));
    if (def.dauer) this.autoAus = setTimeout(() => { if (this.aktuell === def) this.zeige(null); }, def.dauer);
    this.platzieren();
  }

  platzieren() {
    const d = this.aktuell;
    if (!d) return;
    const tabAktiv = !d.tab || document.getElementById(`view-${d.tab}`)?.classList.contains('aktiv');
    const ziel = typeof d.ziel === 'function' ? d.ziel() : d.ziel ? document.querySelector(d.ziel) : null;
    const r = ziel?.getBoundingClientRect();
    const sichtbar = tabAktiv && !document.querySelector('.modal-wrap') && (!d.ziel || (r && r.width > 0));
    this.blase.classList.toggle('versteckt', !sichtbar);
    this.ring.classList.toggle('versteckt', !sichtbar || !r);
    if (!sichtbar) return;
    const B = this.blase.getBoundingClientRect(), W = innerWidth, H = innerHeight, rand = 12;
    let x, y;
    if (!r) {
      // ohne Ziel: in der Arena unten rechts (die Mitte gehört den Bots), sonst mittig – oder oben, wenn der Schritt es will
      x = d.tab === 'arena' ? W - B.width - 24 : (W - B.width) / 2;
      y = d.oben ? 70 : H - B.height - (d.tab === 'arena' ? 70 : 90);
    } else {
      const pad = 6;
      Object.assign(this.ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + 2 * pad}px`, height: `${r.height + 2 * pad}px` });
      this.ring.classList.toggle('dimmen', !!d.dimmen);
      x = r.left + r.width / 2 - B.width / 2;
      // bevorzugt darunter, sonst darüber, sonst daneben
      if (r.bottom + pad + 14 + B.height < H - rand) y = r.bottom + pad + 14;
      else if (r.top - pad - 14 - B.height > rand) y = r.top - pad - 14 - B.height;
      else { y = Math.max(rand, r.top); x = r.right + 18 + B.width < W ? r.right + 18 : r.left - 18 - B.width; }
    }
    this.blase.style.left = `${Math.max(rand, Math.min(W - B.width - rand, x))}px`;
    this.blase.style.top = `${Math.max(rand, Math.min(H - B.height - rand, y))}px`;
  }

  // Tastatur, Controller oder Touch – je nachdem, was zuletzt benutzt wurde (oder was das Gerät hat)
  taste(tastatur, pad, touch = pad) {
    const a = this.app.arena;
    if (a?.eingabe === 'touch' || (a?.touch?.gesehen && a.eingabe !== 'pad' && !a.pad?.benutzt)) return el('kbd', {}, touch);
    const mitPad = a?.pad?.verbunden && (a.eingabe === 'pad' || a.pad.benutzt);
    return el('kbd', {}, mitPad ? pad : tastatur);
  }

  // ---------- Teil 1: Probefahrt ----------
  // Aufstellung für die Arena: der Leihbot gegen einen Gegner aus der Mitte der Leiter
  aufstellung() {
    const g = klassischerGegner(GEGNER_STUFE);
    const bp = JSON.parse(JSON.stringify(leihBauplan()));
    bp.tuning = { panzer: 0, waffe: 0, antrieb: 0, praezision: 0 };
    return { g: { ...g, pilot: 1 }, eigen: { bp, team: 0, mensch: 0 } };
  }

  kampfStart(arena) {
    if (arena.kampf?.art !== 'tutorial') {
      // echter Kampf: Hinweise aus dem Setup ausblenden
      if (this.aktuell?.tab === 'arena') this.zeige(null);
      return;
    }
    this.kampf = { phase: 'fahren', krit: false, finisher: false, startAbstand: null };
    arena.modus = 'auto';
    arena.tutHalt = false;
    arena.gegner.ruhig = true; // der Gegner wartet, bis die Erklärungen durch sind
    this.zeige({
      tab: 'arena', klein: true, titel: `Probefahrt mit ${LEIH.name}`,
      text: [['Fahr mit ', this.taste('W A S D', 'linkem Stick', 'dem Stick links'), ' auf ', el('b', {}, arena.gegner.name), ' zu. Er wartet noch.']],
    });
  }

  // Jedes Bild aus der Arena (nur in der Probefahrt)
  arenaTick(arena) {
    const k = this.kampf;
    if (!k || !this.laeuft || !arena.laeuft || arena.kampf?.art !== 'tutorial') return;
    const sp = arena.spieler, ge = arena.gegner;
    const abstand = sp.pose().pos.distanceTo(ge.pose().pos);
    k.startAbstand ??= abstand;
    if (k.phase === 'fahren' && arena.countdown <= 0 && abstand < Math.min(1.1, k.startAbstand * 0.6)) {
      k.phase = 'hud';
      arena.tutHalt = true;
      this.zeige({
        tab: 'arena', ziel: () => arena.hudSeiten[0].box, dimmen: true, titel: 'Dein Bot, Sektion für Sektion',
        text: [
          ['Was getroffen wird, färbt sich dunkel. ', el('b', {}, 'Akku oder Steuerung kaputt heißt K.o.')],
        ],
        knoepfe: [{ text: 'Weiter', primaer: true, fn: () => this.waffeErklaeren(arena) }],
      });
    }
    if (k.phase === 'angriff' && sp.statistik.treffer > 0) {
      k.phase = 'kampf';
      this.zeige({
        tab: 'arena', ziel: () => arena.hudSeiten[1].box, klein: true, dauer: 6000, titel: 'Treffer!',
        text: 'Rechts oben werden seine Sektionen dunkel. Bleib dran.',
      });
    }
    if (k.phase === 'kampf' && !k.krit && (sp.statistik.krits || 0) > 0) {
      k.krit = true;
      this.zeige({
        tab: 'arena', klein: true, dauer: 6000, titel: 'Kritischer Treffer',
        text: 'Doppelter Schaden, kurze Zeitlupe.',
      });
    }
    if (!k.finisher && arena.ausstehend && arena.finisherErlaubt) {
      k.finisher = true;
      this.zeige({
        tab: 'arena', klein: true, titel: 'K.o.!',
        text: [[this.taste('Enter', '△', 'Kino-Finish'), ' für das Kino-Finish, ', this.taste('Rücktaste', '○', '✕'), ' drückt ihn weg.']],
      });
    }
    if (k.finisher && !arena.ausstehend && this.aktuell?.titel === 'K.o.!' && arena.finisher?.laeuft) this.zeige(null);
  }

  waffeErklaeren(arena) {
    this.kampf.phase = 'waffe';
    this.zeige({
      tab: 'arena', ziel: () => arena.modusBox, dimmen: true, titel: 'Die Waffe macht das von selbst',
      text: [
        'Auto-Attack dreht die Waffe hoch, sobald der Gegner nah ist. Fahr einfach frontal hinein.',
        [this.taste('Q', '△', 'Modus'), ' wechselt den Modus.'],
      ],
      knoepfe: [{ text: 'Kämpfen', primaer: true, fn: () => {
        this.kampf.phase = 'angriff';
        arena.tutHalt = false;
        arena.gegner.ruhig = false;
        this.zeige({ tab: 'arena', klein: true, text: 'Fahr frontal in den Gegner – die Waffe zeigt nach vorn.' });
      } }],
    });
  }

  // Ergebnis der Probefahrt: keine Wertung, keine Punkte – stattdessen geht es zum eigenen Bot
  kampfEnde(arena, e) {
    const sieg = e.sieger === arena.spieler;
    this.kampf = null;
    this.zeige(null);
    arena.tutHalt = false;
    arena.kampfArt = 'leiter';
    arena.hud.classList.add('versteckt');
    const box = arena.ergebnisBox;
    box.innerHTML = '';
    box.classList.remove('versteckt');
    const weiter = () => {
      if (this.laeuft) { this.stand.schritt = 'garage'; this.garageSchritt = 0; this.speichern(); }
      this.ersteGeschichte('Zu meinem Bot', () => this.app.zeigeTab('garage'));
    };
    box.append(el('div', { class: 'setup tut-ende' },
      el('div', { class: 'setup-kopf' }, el('h2', { class: sieg ? 'sieg' : '' }, icon(sieg ? 'pokal' : 'flagge', 24), sieg ? 'Probefahrt geschafft' : 'Probefahrt vorbei')),
      el('div', { class: 'tut-willkommen' },
        leihBild(this.app.kat),
        el('div', {},
          el('p', {}, sieg ? 'So fühlt sich ein Bot aus der obersten Liga an.' : 'Nicht ganz – macht nichts, die Probefahrt zählt nicht.'),
          el('p', {}, `${LEIH.name} war nur geliehen. Als Legende wartet er auf Stufe ${bossStufe(LEIH)} der Leiter. Bis dahin ist es ein Stück Weg.`),
          el('p', {}, 'Jetzt zu deinem eigenen Bot: kleiner, langsamer, aber er gehört dir.'))),
      el('div', { class: 'knopfreihe' }, el('button', { class: 'primaer gross', onclick: weiter }, icon('garage', 16), 'Zu meinem Bot'))));
  }

  // ---------- Teil 2: Garage ----------
  garageGezeigt() {
    if (!this.laeuft || this.stand.schritt !== 'garage') return;
    const k = this.app.spiel.konfig;
    this.garageSchritt ??= 0;
    this.startWaffe ??= k.waffe;
    const s = this.garageSchritt;
    const weiter = () => { this.garageSchritt++; this.garageGezeigt(); };
    if (s === 2 && k.waffe !== this.startWaffe) { this.garageSchritt = 3; return this.garageGezeigt(); }
    const def = [
      { ziel: '.g-lager', titel: 'Dein Lager', text: 'Alles, was du hast, auf einer Seite. Ein Klick baut ein Teil ein.' },
      { ziel: '.e-leiste', titel: 'Energie ist das Budget', text: 'Jedes Modul kostet Energie. Dicke Panzerung oder große Waffe – beides geht selten.' },
      { ziel: '[data-fach="waffe"]', titel: 'Probier eine andere Waffe', text: 'Klick im Fach Waffe auf eine andere.', ohneWeiter: true },
      { ziel: '.wert-leiste', titel: 'Kennwerte', text: 'Hier siehst du sofort, was sich ändert.' },
      { ziel: '.sf-start', titel: 'Ab in die Arena', text: 'Auf Stufe 1 wartet dein erster richtiger Gegner.', ohneWeiter: true },
    ][s];
    if (!def) return;
    this.zeige({
      tab: 'garage', ziel: def.ziel, dimmen: s !== 2 /* beim Ausprobieren bleibt die Schublade hell */, titel: def.titel, text: def.text,
      knoepfe: def.ohneWeiter ? (s === 2 ? [{ text: 'Später', fn: weiter }] : []) : [{ text: 'Weiter', primaer: true, fn: weiter }],
    });
  }

  // ---------- Teil 3: erster Kampf, Forschung ----------
  tab(name) {
    const st = this.stand;
    if (!this.laeuft) return;
    if (name === 'arena' && st.schritt === 'garage') { st.schritt = 'ersterKampf'; this.speichern(); }
    if (name === 'forschung' && st.schritt === 'forschung') this.forschungZeigen();
    if (name === 'garage' && st.schritt === 'garage') setTimeout(() => this.garageGezeigt());
  }

  setupGezeigt(arena) {
    if (this.app.planschrankUi?.offen()) return; // erst wenn Hilde fertig ist (storyView ruft danach erneut)
    if (this.laeuft) {
      if (this.stand.schritt === 'ersterKampf' && arena.ansicht === 'leiter') {
        this.zeige({
          tab: 'arena', ziel: '.setup .knopfreihe .primaer', dimmen: true, titel: 'Die Leiter',
          text: 'Jeder Sieg schaltet die nächste Stufe frei. „Offen“ zeigt, wo der Gegner keine Panzerung hat.',
        });
      }
      return;
    }
    if (arena.ansicht === 'turnier') return this.hinweis('turnier');
    if (arena.ansicht !== 'leiter') return;
    if (arena.gegnerDaten?.boss) this.hinweis('boss', '.setup .duell-seite.gegner');
    else if (arena.gegnerDaten?.klasse && arena.gegnerDaten.stufe >= 3) this.hinweis('klasse', '.setup .chip-info.klasse');
    else if (HINWEISE[arena.arenaId]) {
      const name = HINWEISE[arena.arenaId][0]; // Titel = Name der Arena
      this.hinweis(arena.arenaId, () => [...document.querySelectorAll('.arena-wahl button')].find((b) => b.textContent.includes(name)));
    }
  }

  ergebnisGezeigt(arena, sieg) {
    if (this.laeuft && this.stand.schritt === 'ersterKampf') {
      this.stand.schritt = 'forschung';
      this.speichern();
      return this.zeigeFpHinweis(sieg);
    }
    if (!this.laeuft && !sieg) this.hinweis('niederlage', '.b-rat');
  }

  zeigeFpHinweis(sieg = true) {
    this.zeige({
      ziel: '#fp-anzeige', dimmen: true, titel: sieg ? 'Gewonnen – und Punkte kassiert' : 'Verloren – trotzdem Punkte',
      text: 'Jeder Kampf bringt Forschungspunkte, ein Sieg mehr. Klick oben auf die Punkte.',
    });
  }

  forschungZeigen() {
    this.zeige({
      tab: 'forschung', oben: true, titel: 'Forschung',
      text: [
        'Hier tauschst du Punkte gegen Waffenstufen, Panzerung, Antrieb, Chassis und Energie.',
      ],
      knoepfe: [{ text: 'Los geht’s', primaer: true, fn: () => this.beenden() }],
    });
  }

  // ---------- Einmal-Hinweise ----------
  hinweis(id, ziel = null) {
    const st = this.stand;
    if (!st.fertig || st.gesehen[id] || !HINWEISE[id] || this.aktuell) return;
    st.gesehen[id] = true;
    this.speichern();
    const [titel, text] = HINWEISE[id];
    const def = { einmal: true, klein: true, ziel, titel, text, knoepfe: [{ text: 'Verstanden', primaer: true, fn: () => this.zeige(null) }] };
    // nur so lange sichtbar, wie die Stelle zu sehen ist
    def.tab = document.querySelector('.view.aktiv')?.id?.replace('view-', '') || null;
    this.zeige(def);
  }
}
