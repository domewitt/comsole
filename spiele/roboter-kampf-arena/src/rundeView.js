// Runden-Arena: die Arena in einer CoMsole-Runde (mehrere CoMsolen, jede auf ihrem eigenen Gerät).
//
// In der Runde gibt es nur diesen einen Modus – kein Story, kein Turnier, kein Hauptmenü. Bis zu sechs Menschen kämpfen
// zusammen in einer Arena:
//   - Spieler 1 ist der Gastgeber. Er legt die Energiegrenze, die Arena und die Spielart fest (jeder gegen jeden, zwei
//     Teams oder alle zusammen gegen den Computer) und startet den Kampf.
//   - Jeder baut seinen Bot in der Garage auf seinem eigenen Gerät und schickt ihn ab („Fertig“). Die anderen sehen bis
//     zur Arena nur den Namen – aufgedeckt wird beim Einzug.
//   - Gekämpft wird beim Gastgeber. Während des Kampfs ist jedes Gast-Gerät ein Controller (runde.js).
// Wer über sechs hinaus in der Runde ist, schaut zu.
//
// Das Netz macht runde.js (window.RKA_RUNDE). Die Methoden hier landen auf Arena.prototype (siehe arena.js), `this` ist
// die Arena. rundeStart(app) in main.js schaltet das Ganze ein.
import { STANDARD_KONFIG, SLOTS, energieKosten, generiereBot } from './module.js';
import { gegnerFuerStufe } from './leiter.js';
import { clone } from './blueprints.js';
import { modellBild } from './modell.js';
import { TEAM_FARBEN, TEAM_NAMEN, flaechenFaktor } from './mehrspieler.js';
import { el, info, einblendung } from './ui.js';
import { icon } from './icons.js';
import { ton } from './sound.js';

export const RUNDE_MAX = 6; // so viele Menschen fahren höchstens mit
export const RUNDE_ARTEN = {
  frei: { name: 'Jeder gegen jeden', icon: 'arena', info: 'Jeder fährt für sich. Gewonnen hat, wer als Letzter noch fährt.' },
  teams: { name: 'Zwei Teams', icon: 'tausch', info: 'Blau gegen Rot – abwechselnd verteilt: Spieler 1, 3, 5 gegen Spieler 2, 4, 6.' },
  ki: { name: 'Alle gegen Computer', icon: 'pilot', info: 'Alle Menschen in einem Team gegen Computer-Bots der Karriereleiter.' },
};
const ENERGIEN = [null, 100, 150, 200, 250, 300];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const bruecke = () => globalThis.RKA_RUNDE || null;

export function rundeMixin({ ARENEN }) {
  return {
    // Läuft die Runden-Arena? (Gastgeber: sobald jemand mitspielt; Gast: immer)
    rundeAn() { const b = bruecke(); return !!b && b.an(); },
    rundeGast() { const b = bruecke(); return !!b && b.rolle === 'gast'; },

    // Wer fährt mit? Die ersten sechs Plätze der Runde (nach Platznummer), der Rest schaut zu.
    rundePlaetze() {
      const alle = bruecke()?.spieler() || [0];
      return { aktiv: alle.slice(0, RUNDE_MAX), zuschauer: alle.slice(RUNDE_MAX) };
    },

    // Einstellungen des Gastgebers (bleiben im Spielstand)
    rundeWahl() {
      const sp = this.app.spiel, m = sp.mehr ||= {};
      const w = m.runde ||= {};
      w.art = RUNDE_ARTEN[w.art] ? w.art : 'frei';
      w.ki = clamp(w.ki ?? 2, 1, RUNDE_MAX);
      w.stufe = clamp(w.stufe ?? Math.max(1, (sp.stufe || 1) - 1), 1, this.freiMax());
      return w;
    },

    // Team je Mensch (Index in der Liste der Aktiven) und die Teams für die Aufstellung
    rundeTeams(n, w = this.rundeWahl()) {
      if (w.art === 'ki') return { teams: [n, w.ki], von: () => 0 };
      if (w.art === 'teams' && n >= 3) return { teams: [Math.ceil(n / 2), Math.floor(n / 2)], von: (i) => i % 2 };
      return { teams: Array.from({ length: Math.max(2, n) }, () => 1), von: (i) => i };
    },

    // ---------- Gastgeber ----------
    // Bots der Gäste: Platz → { konfig, aussehen, tuning, e }
    rundeBotListe() { return (this.rundeBotsMap ||= new Map()); },

    // Der eigene Bot des Gastgebers (Arena-Bot aus seiner Garage)
    rundeEigenerBot() {
      const f = this.app.freiBot(0);
      return { bp: f.bp, konfig: f.konfig, name: f.aussehen.name || 'Bot', e: energieKosten(f.konfig) };
    },

    // Stand der Lobby für alle: wer ist bereit, was gilt
    rundeStandDaten() {
      const sp = this.app.spiel, w = this.rundeWahl(), grenze = sp.frei?.energie ?? null;
      const { aktiv, zuschauer } = this.rundePlaetze();
      const T = this.rundeTeams(aktiv.length, w);
      const eigen = this.rundeEigenerBot();
      const plaetze = aktiv.map((p, i) => {
        const b = p === 0 ? eigen : this.rundeBotListe().get(p);
        const e = b ? b.e ?? energieKosten(b.konfig) : null;
        return { p, nr: i, wer: bruecke()?.name?.(p) || '', bot: !!b, name: b ? (p === 0 ? b.name : b.aussehen?.name || 'Bot') : null, e, zuViel: !!b && grenze !== null && e > grenze, team: T.von(i) };
      });
      const id = this.arenaId in ARENEN ? this.arenaId : sp.arena;
      return { t: 'arena', energie: grenze, arena: id, arenaName: ARENEN[id]?.name || '', art: w.art, artName: RUNDE_ARTEN[w.art].name, ki: w.art === 'ki' ? { anzahl: w.ki, stufe: w.stufe } : null, plaetze, zuschauer };
    },

    // Alles bereit? Jeder Mensch hat einen Bot innerhalb der Grenze, und es gibt jemanden zum Kämpfen
    rundeBereit(d = this.rundeStandDaten()) {
      const fehlt = d.plaetze.filter((x) => !x.bot || x.zuViel);
      const genug = d.art === 'ki' || d.plaetze.length >= 2;
      return { ok: !fehlt.length && genug, fehlt, genug };
    },

    rundeSenden() {
      const b = bruecke();
      if (!b || b.rolle !== 'gastgeber' || !this.rundeAn()) return;
      b.sende(this.rundeStandDaten());
    },

    // Nachrichten der Gäste
    rundeNachricht(d, von) {
      if (!d) return;
      if (d.t === 'hallo') { this.rundeSenden(); this.mitKampfSenden(von); return; } // läuft schon ein Kampf, bekommt der Gast ihn nachgereicht
      if (d.t === 'bot') {
        if (d.weg || !d.konfig || typeof d.konfig !== 'object') this.rundeBotListe().delete(von);
        else {
          const konfig = { ...JSON.parse(JSON.stringify(STANDARD_KONFIG)), ...d.konfig, panzer: { ...STANDARD_KONFIG.panzer, ...d.konfig.panzer } };
          let e = Infinity;
          try { e = energieKosten(konfig); } catch { /* unlesbar: zählt als zu viel */ }
          this.rundeBotListe().set(von, { konfig, aussehen: { ...(d.aussehen || {}), name: String(d.aussehen?.name || `Bot ${von + 1}`).slice(0, 24) }, tuning: d.tuning && typeof d.tuning === 'object' ? d.tuning : {}, e });
          const nr = this.rundePlaetze().aktiv.indexOf(von);
          if (nr >= 0) this.hinweis(`${bruecke()?.name?.(von) || `Spieler ${nr + 1}`} ist bereit`);
        }
        this.rundeSenden();
        this.rundeNeuZeichnen();
      }
    },

    // Jemand ist dazugekommen oder gegangen
    rundeSpielerGeaendert(spieler) {
      for (const p of this.rundeBotListe().keys()) if (!spieler.includes(p)) this.rundeBotListe().delete(p);
      this.rundeSenden();
      this.rundeNeuZeichnen();
    },

    // Lobby neu zeichnen, wenn sie gerade zu sehen ist
    rundeNeuZeichnen() {
      if (this.laeuft || this.app.aktTab !== 'arena' || this.setupBox.classList.contains('versteckt')) return;
      this.zeigeSetup();
    },

    rundeStarten() {
      const d = this.rundeStandDaten(), r = this.rundeBereit(d);
      if (!r.ok) { this.ansicht = 'mehr'; this.zeigeSetup(); return; }
      this.kampfArt = 'mehr';
      this.start();
    },

    // Aufstellung für start(): Menschen in der Reihenfolge der Plätze, dazu Computer-Bots bei „Alle gegen Computer“.
    // Jeder Gast fährt mit seinem eigenen Controller aus runde.js, der Gastgeber mit Tastatur, Touch oder Controller.
    rundeAufstellung() {
      if (this.puppe) return this.puppe.auf; // Gast: die Aufstellung des Gastgebers (src/mitsehen.js)
      const w = this.rundeWahl(), { aktiv } = this.rundePlaetze(), n = aktiv.length, T = this.rundeTeams(n, w);
      const namen = new Map();
      const menschen = aktiv.map((p, i) => {
        let bp, daten;
        if (p === 0) {
          const f = this.app.freiBot(0);
          bp = f.bp; daten = { konfig: f.konfig, name: f.aussehen.name, eigen: true };
        } else {
          const g = this.rundeBotListe().get(p) || { konfig: STANDARD_KONFIG, aussehen: { name: `Bot ${i + 1}` }, tuning: {} };
          bp = generiereBot(JSON.parse(JSON.stringify(g.konfig)), g.aussehen);
          bp.tuning = { ...g.tuning };
          daten = { konfig: g.konfig, name: g.aussehen.name };
        }
        // Gleiche Namen bekommen eine Nummer dahinter: „Zange“, „Zange II“, „Zange III“
        const basis = bp.name || 'Bot', zahl = (namen.get(basis) || 0) + 1;
        namen.set(basis, zahl);
        if (zahl > 1) bp.name = `${basis} ${['', 'I', 'II', 'III', 'IV', 'V', 'VI'][zahl] || zahl}`;
        return { bp, team: T.von(i), mensch: i, daten, platz: p };
      });
      const liste = [];
      let variante = 1;
      T.teams.forEach((anzahl, team) => {
        const hier = menschen.filter((m) => m.team === team);
        for (let k = 0; k < anzahl; k++) {
          if (hier[k]) { liste.push(hier[k]); continue; }
          const g = gegnerFuerStufe(w.stufe, variante++);
          liste.push({ bp: clone(g.bp), team, pilot: g.pilot, seed: 4711 + variante * 131 + w.stufe, daten: g });
        }
      });
      // Controller zuteilen – in derselben Reihenfolge, in der src/gamepad.js sie zählt (Standard-Belegung zuerst)
      const alle = navigator.getGamepads ? [...navigator.getGamepads()].filter((x) => x && x.connected) : [];
      const pads = [...alle.filter((x) => x.mapping === 'standard'), ...alle.filter((x) => x.mapping !== 'standard')];
      const fern = (p) => pads.findIndex((x) => String(x.id).endsWith(`(CoMsole Platz ${p + 1})`));
      const eigenesPad = pads.findIndex((x) => !/\(CoMsole Platz \d+\)$/.test(String(x.id)));
      const nr = (i) => (i >= 0 && i < this.pads.length ? i : null);
      const eingaben = menschen.map((m) => (m.platz === 0 ? { tasten: 'alle', pad: nr(eigenesPad) } : { tasten: 'keine', pad: nr(fern(m.platz)) }));
      const ki = w.art === 'ki';
      return { teams: T.teams, stufe: w.stufe, liste, eingaben, fehlen: 0, name: `Runden-Arena · ${RUNDE_ARTEN[w.art].name}`,
        kommentarModus: ki || T.teams.length === 2 && T.teams[0] > 1 ? 'team' : n > 2 ? 'frei' : 'duell' };
    },

    // Ergebnis an die Gäste
    rundeErgebnis(titel) {
      const b = bruecke();
      if (b?.rolle === 'gastgeber') { b.sende({ t: 'ergebnis', titel }); this.rundeSenden(); }
    },

    // ---------- Lobby ----------
    zeigeRunde(box) {
      if (this.rundeGast()) return this.zeigeRundeGast(box);
      const sp = this.app.spiel, w = this.rundeWahl();
      this.setzeArena(sp.arena);
      const d = this.rundeStandDaten(), r = this.rundeBereit(d);
      const merken = () => { this.app.speichern(); this.rundeSenden(); this.zeigeSetup(); };
      const chip = (an, text, titel, klick, sym = null) => el('button', { class: `chip-knopf ${an ? 'gewaehlt' : ''}`, title: titel || '', onclick: klick }, sym ? icon(sym, 16) : null, text);
      const n = d.plaetze.length;
      const anzahl = this.rundeTeams(n, w).teams.reduce((a, b) => a + b, 0), mehrFlaeche = Math.round((flaechenFaktor(anzahl) - 1) * 100);
      const grenze = d.energie;

      const arten = el('div', { class: 'mehr-zeile' }, el('span', { class: 'mehr-label' }, icon('controller', 16), 'Spielart'),
        ...Object.entries(RUNDE_ARTEN).map(([id, a]) => chip(w.art === id, a.name, a.info, () => { w.art = id; merken(); }, a.icon)),
        w.art === 'teams' && n < 3 ? el('small', {}, 'ab drei Spielern – zu zweit ist es ein Duell') : null);
      const ki = w.art === 'ki' ? el('div', { class: 'mehr-zeile' },
        el('span', { class: 'mehr-label' }, icon('pilot', 16), 'Computer'),
        el('button', { class: 'ghost klein', disabled: w.ki <= 1, onclick: () => { w.ki--; merken(); } }, '−'),
        el('b', { class: 'mehr-zahl' }, `${w.ki}`),
        el('button', { class: 'ghost klein', disabled: w.ki >= RUNDE_MAX, onclick: () => { w.ki++; merken(); } }, '+'),
        el('span', { class: 'mehr-label' }, 'Stärke'),
        el('button', { class: 'ghost klein', disabled: w.stufe <= 1, onclick: () => { w.stufe--; merken(); } }, '−'),
        el('b', { class: 'mehr-zahl', title: `So stark wie die Gegner der Karriereleiter, Stufe 1 bis ${this.freiMax()}` }, `Stufe ${w.stufe}`),
        el('button', { class: 'ghost klein', disabled: w.stufe >= this.freiMax(), onclick: () => { w.stufe++; merken(); } }, '+')) : null;
      const energie = el('div', { class: 'mehr-zeile' },
        el('span', { class: 'mehr-label', title: 'Wie viel Energie jeder Bot höchstens verbauen darf' }, icon('energie', 16), 'Energie'),
        ...ENERGIEN.map((e) => chip(grenze === e, e ? `${e}` : '∞', e ? `Jeder Bot höchstens ${e} Energie` : 'Ohne Energiegrenze', () => { sp.frei.energie = e; this.app.bauModus(); merken(); })),
        el('small', {}, 'gilt für alle'));
      const arenen = el('div', { class: 'arena-wahl' }, ...Object.entries(ARENEN).map(([id, a]) => el('button', {
        class: `chip-knopf ${this.arenaId === id ? 'gewaehlt' : ''}`, title: a.info, onclick: () => { this.setzeArena(id); this.rundeSenden(); this.zeigeSetup(); },
      }, icon(id, 16), a.name)));

      const warten = !r.genug ? 'Warte auf Mitspieler – oder spielt zusammen gegen den Computer.'
        : r.fehlt.length ? `Warte auf ${r.fehlt.map((x) => (x.zuViel ? `Spieler ${x.nr + 1} (zu viel Energie)` : `Spieler ${x.nr + 1}`)).join(', ')} …` : null;
      box.append(el('div', { class: 'setup mehr runde' },
        el('div', { class: 'setup-kopf' },
          el('h2', {}, icon('controller', 22), 'Runden-Arena', info(['Jeder baut seinen Bot auf seinem eigenen Gerät und tippt dort auf „Fertig“. Du legst Energie, Arena und Spielart fest und startest, sobald alle bereit sind.',
            'Gerechnet wird der Kampf hier bei dir. Die anderen sehen ihn auf ihrem Gerät mit, jeder aus der Sicht seines Bots, und steuern dort. Die Bots der anderen siehst du erst beim Einzug in die Arena.', `Bis zu ${RUNDE_MAX} Menschen fahren mit, wer darüber hinaus in der Runde ist, schaut zu. Es gibt keine Forschungspunkte.`], { titel: 'Runden-Arena' })),
          el('span', { class: 'chip-info', title: 'Je zwei Bots mehr wird die Arena um 25 % größer' }, icon('arena', 14), mehrFlaeche ? `Arena +${mehrFlaeche} %` : 'Arena normal'),
          arenen),
        arten, ki, energie,
        this.rundeListe(d, { ich: 0 }),
        d.zuschauer.length ? el('p', { class: 'hinweis' }, `${d.zuschauer.length} schau${d.zuschauer.length > 1 ? 'en' : 't'} zu – mehr als ${RUNDE_MAX} können nicht mitfahren.`) : null,
        warten ? el('p', { class: 'hinweis' }, warten) : null,
        el('div', { class: 'knopfreihe' },
          el('button', { class: 'primaer gross', disabled: !r.ok, onclick: () => this.rundeStarten() }, icon('start', 16), 'Los geht’s'),
          el('button', { class: 'ghost', onclick: () => this.garageFuer(0) }, icon('garage', 16), 'Meine Garage'))));
    },

    // Liste der Spieler mit Teamfarbe und Stand (für Gastgeber und Gäste)
    rundeListe(d, { ich }) {
      const farbe = (x) => TEAM_FARBEN[d.art === 'frei' ? x.nr % TEAM_FARBEN.length : x.team];
      const teamName = (x) => (d.art === 'teams' && d.plaetze.length >= 3 ? `Team ${TEAM_NAMEN[x.team]}` : d.art === 'ki' ? 'Team Mensch' : null);
      const karten = d.plaetze.map((x) => {
        const status = x.p === 0 && x.bot ? `${x.name} · ${x.e} Energie`
          : !x.bot ? 'baut noch …' : x.zuViel ? `zu viel Energie (${x.e})` : `bereit · ${x.name}`;
        const fertig = x.bot && !x.zuViel;
        return el('div', { class: `mehr-bot mensch versteckt-bot runde-platz ${fertig ? 'bereit' : ''} ${x.p === ich ? 'ich' : ''}`, style: `--team:${farbe(x)}` },
          el('div', { class: 'vd-platzhalter' }, fertig ? icon('haken', 20) : x.zuViel ? icon('energie', 20) : '…'),
          el('div', {}, el('b', {}, `Spieler ${x.nr + 1}${x.wer ? ` · ${x.wer}` : ''}${x.p === ich ? ' (du)' : x.p === 0 ? ' (Gastgeber)' : ''}`),
            el('small', { class: x.zuViel ? 'fehler' : '' }, status),
            teamName(x) ? el('small', {}, teamName(x)) : null));
      });
      if (d.ki) karten.push(el('div', { class: 'mehr-bot versteckt-bot runde-platz', style: `--team:${TEAM_FARBEN[1]}` },
        el('div', { class: 'vd-platzhalter' }, icon('pilot', 20)),
        el('div', {}, el('b', {}, `${d.ki.anzahl} Computer-Bot${d.ki.anzahl > 1 ? 's' : ''}`), el('small', {}, `Stufe ${d.ki.stufe}`))));
      return el('div', { class: 'runde-liste' }, ...karten);
    },

    // ---------- Gast ----------
    // Lobby beim Gast: was der Gastgeber festgelegt hat, der eigene Bot, wer schon bereit ist
    zeigeRundeGast(box) {
      const sp = this.app.spiel, d = this.rundeLobby, ich = bruecke()?.ich();
      const kosten = energieKosten(sp.konfig), grenze = d ? d.energie : null, ueber = grenze !== null && kosten > grenze;
      const bild = modellBild(this.app.bp, this.app.kat, { breite: 150, hoehe: 100, groesse: 1.5 });
      const foto = el('img', { src: bild.src, alt: '' });
      bild.nachgemalt?.then(() => { foto.src = bild.src; });
      const waffe = SLOTS.waffe.optionen[sp.konfig.waffe];
      const vorgaben = d ? el('div', { class: 'mehr-zeile' },
        el('span', { class: 'chip-info', title: 'Energiegrenze – legt der Gastgeber fest' }, icon('energie', 14), grenze ? `höchstens ${grenze}` : 'Energie offen'),
        el('span', { class: 'chip-info', title: 'Arena' }, icon(d.arena in ARENEN ? d.arena : 'arena', 14), d.arenaName),
        el('span', { class: 'chip-info', title: RUNDE_ARTEN[d.art]?.info || '' }, icon(RUNDE_ARTEN[d.art]?.icon || 'arena', 14), d.artName),
        d.ki ? el('span', { class: 'chip-info' }, icon('pilot', 14), `${d.ki.anzahl} Computer · Stufe ${d.ki.stufe}`) : null) : null;
      const mein = el('div', { class: `mehr-bot mensch runde-mein ${ueber ? 'zu-viel' : ''}` }, foto,
        el('div', {}, el('b', {}, sp.aussehen.name || 'Bot'),
          el('small', {}, waffe ? icon(waffe.typ, 12) : null, waffe?.name || ''),
          el('small', { class: ueber ? 'fehler' : '' }, icon('energie', 12), grenze ? `${kosten} / ${grenze}` : `${kosten}`)));
      const bereit = !!this.rundeIchBereit;
      // Mehr als sechs in der Runde: Wer darüber hinaus dazukam, schaut zu (baut aber gern schon für die nächste Runde)
      const zuschauer = !!d?.zuschauer?.includes(ich);
      const knoepfe = zuschauer ? [el('button', { class: 'ghost', onclick: () => this.garageFuer(0) }, icon('garage', 16), 'Garage')]
        : bereit
        ? [el('button', { class: 'ghost', onclick: () => { this.rundeZurueckziehen(); this.garageFuer(0); } }, icon('garage', 16), 'Umbauen')]
        : [el('button', { class: 'primaer gross', disabled: !d || ueber, title: ueber ? 'Zu viel Energie – erst umbauen' : 'Bot an den Gastgeber schicken', onclick: () => this.rundeFertig() }, icon('haken', 16), 'Fertig – abschicken'),
          el('button', { class: 'ghost', onclick: () => this.garageFuer(0) }, icon('garage', 16), 'Garage')];
      box.append(el('div', { class: 'setup mehr runde' },
        el('div', { class: 'setup-kopf' },
          el('h2', {}, icon('controller', 22), 'Runden-Arena', info(['Bau deinen Bot in der Garage und tippe auf „Fertig“. Die Energiegrenze, die Arena und die Spielart legt der Gastgeber fest.',
            'Sobald alle bereit sind, startet der Gastgeber den Kampf. Du siehst ihn auf deinem Gerät aus der Sicht deines Bots und steuerst direkt dort.'], { titel: 'Runden-Arena' })),
          vorgaben),
        !d ? el('p', { class: 'hinweis' }, 'Warte auf den Gastgeber …') : null,
        mein,
        ueber ? el('p', { class: 'fehler' }, `Dein Bot braucht ${kosten} Energie, erlaubt sind ${grenze}. Zurück in die Garage und abspecken.`) : null,
        zuschauer ? el('p', { class: 'hinweis' }, `Die Runde ist voll – höchstens ${RUNDE_MAX} fahren mit. Du schaust zu; im Kampf zeigt dein Gerät die Arena.`)
          : bereit ? el('p', { class: 'hinweis' }, 'Dein Bot ist abgeschickt. Gleich startet der Gastgeber – der Kampf erscheint dann hier.') : null,
        el('div', { class: 'knopfreihe' }, ...knoepfe),
        d ? this.rundeListe(d, { ich }) : null,
        this.rundeLetztes ? el('p', { class: 'hinweis' }, icon('pokal', 14), ` Letzter Kampf: ${this.rundeLetztes}`) : null));
    },

    // Gast: Bot an den Gastgeber schicken
    rundeFertig() {
      const b = bruecke(), sp = this.app.spiel;
      if (!b) return;
      if (b.rolle === 'gastgeber') return this.app.zeigeTab('arena');
      const grenze = this.rundeLobby?.energie ?? null;
      if (grenze !== null && energieKosten(sp.konfig) > grenze) { einblendung([`Zu viel Energie: höchstens ${grenze}.`]); return; }
      b.sende({ t: 'bot', konfig: JSON.parse(JSON.stringify(sp.konfig)), aussehen: JSON.parse(JSON.stringify(sp.aussehen)), tuning: { ...sp.tuning } }, 0);
      this.rundeIchBereit = true;
      this.app.zeigeTab('arena');
    },

    // Gast: baut wieder – der Gastgeber soll nicht mit dem alten Bot starten
    rundeZurueckziehen() {
      if (!this.rundeIchBereit) return;
      this.rundeIchBereit = false;
      bruecke()?.sende({ t: 'bot', weg: true }, 0);
    },

    // Gast: Nachrichten vom Gastgeber
    rundeGastNachricht(d) {
      if (!d) return;
      if (this.mitNachricht(d)) return; // der Kampf zum Mitsehen (src/mitsehen.js)
      const sp = this.app.spiel;
      if (d.t === 'ergebnis') { this.rundeLetztes = String(d.titel || ''); this.rundeLetztesNeu = !!this.puppe; this.rundeNeuZeichnen(); return; }
      if (d.t !== 'arena') return;
      const vorher = this.rundeLobby;
      this.rundeLobby = d;
      // Energiegrenze des Gastgebers gilt auch in der eigenen Garage
      if ((sp.frei?.energie ?? null) !== (d.energie ?? null)) {
        sp.frei.energie = d.energie ?? null;
        this.app.bauModus();
        this.app.speichern();
        if (this.app.aktTab === 'garage') this.app.garage.zeigen?.();
      }
      const ich = bruecke()?.ich(), mein = d.plaetze.find((x) => x.p === ich);
      if (this.rundeIchBereit) {
        const ueber = d.energie !== null && energieKosten(sp.konfig) > d.energie;
        if (ueber) {
          this.rundeZurueckziehen();
          einblendung([`Der Gastgeber hat die Energie auf ${d.energie} gesetzt – dein Bot ist zu schwer. Bitte umbauen.`]);
        } else if (mein && !mein.bot) this.rundeFertig(); // Gastgeber hat ihn nicht (neu gestartet) – noch einmal schicken
      }
      if (vorher && vorher.energie !== d.energie && !this.rundeIchBereit) this.hinweis(d.energie ? `Energie jetzt höchstens ${d.energie}` : 'Energie jetzt offen');
      this.rundeNeuZeichnen();
    },

    // Gast: Die Fernsteuerung liegt über dem Spiel – solange still sein und den Controller nicht ans Menü lassen
    rundeFern(an) {
      this.rundeFernAn = an;
      try { if (an) ton.ctx?.suspend?.(); else ton.ctx?.resume?.(); } catch { /* egal */ }
      if (!an) this.rundeNeuZeichnen();
    },
  };
}

// Einschalten (aus main.js, nach dem Start der Ansichten). Gibt true zurück, wenn die Runden-Arena an ist.
export function rundeStart(app) {
  const b = bruecke();
  if (!b) return false;
  const arena = app.arena;
  const betreten = () => {
    document.body.dataset.runde = b.rolle;
    app.spiel.modus = 'arena';
    arena.ansicht = 'mehr';
    arena.bauNr = 0;
    arena.verdeckt = null;
    app.aktTab = 'arena';
    app.setzeModus('arena');
  };
  if (b.rolle === 'gastgeber') {
    b.abholen((d, von) => arena.rundeNachricht(d, von));
    b.beiSpielern = (spieler) => {
      if (b.an() && document.body.dataset.runde !== 'gastgeber' && !arena.laeuft) betreten();
      else if (!b.an()) delete document.body.dataset.runde; // alle Gäste weg: wieder das normale Spiel
      arena.rundeSpielerGeaendert(spieler);
    };
  } else {
    b.abholen((d) => arena.rundeGastNachricht(d));
    b.beiFern = (an) => arena.rundeFern(an);
    // Mitsehen (src/mitsehen.js): Zeigt dieses Gerät den Kampf selbst, bleibt die einfache Fernsteuerung weg –
    // runde.js schickt dann, was auf der Touch-Steuerung der Arena gedrückt wird
    b.sicht = () => !!arena.puppe;
    b.eingabe = () => arena.mitEingabe();
    b.beiSpielern = () => arena.rundeNeuZeichnen();
  }
  if (!b.an()) return false;
  betreten();
  arena.rundeSenden();
  return true;
}
