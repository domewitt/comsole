// Mehrspieler-Menü und -Ergebnis der Arena: Spielart wählen, Spieler 2 dazuholen, Aufstellung ansehen.
// Die Methoden landen auf Arena.prototype (siehe arena.js); `this` ist die Arena.
import { clone } from './blueprints.js';
import { SLOTS, energieKosten, generiereBot } from './module.js';
import { energieBudget, dev } from './forschung.js';
import { gegnerFuerStufe } from './leiter.js';
import { LEGENDEN, legendeFuer } from './legenden.js';
import { modellBild } from './modell.js';
import { MEHR_MODI, TEAM_FARBEN, TEAM_NAMEN, flaechenFaktor, eingabenVerteilen, eingabeName } from './mehrspieler.js';
import { el, fmt, info } from './ui.js';
import { icon } from './icons.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const STANDARD = { modus: 'team2', stufe: 1, p2: false, p2Team: 1, p1Bot: 'eigen', p2Bot: 'eigen', p2Eingabe: 'pfeile', geheim: true };
const bilder = new Map(); // Standbilder der Bots, damit das Menü beim Umschalten nicht jedes Mal neu rendert

export function mehrMixin({ ARENEN }) {
  return {
    // Einstellungen des Mehrspieler-Menüs (bleiben im Spielstand)
    mehrWahl() {
      const sp = this.app.spiel;
      // Immer dasselbe Objekt ändern: Die Knöpfe im Menü halten es fest – ein neues Objekt würde ihre Änderungen verschlucken
      const w = sp.mehr ||= {};
      for (const [k, v] of Object.entries({ ...STANDARD, stufe: Math.max(1, sp.stufe - 1) })) w[k] ??= v;
      if (!MEHR_MODI[w.modus]) w.modus = STANDARD.modus;
      w.stufe = clamp(w.stufe, 1, this.freiMax());
      // Im Zweikampf und bei „jeder gegen jeden“ hat Spieler 2 immer ein eigenes Team
      if (MEHR_MODI[w.modus].teams.length !== 2 || MEHR_MODI[w.modus].teams[0] === 1) w.p2Team = 1;
      return w;
    },

    // Welche Bots stehen zur Wahl? Alles, was der Hangar hergibt: der aktuelle Bot, gespeicherte Bots, Gegner der Leiter
    // bis zur eigenen Stufe und die Legenden. Im Entwicklermodus die Legenden im Vollausbau.
    botWahlListe() {
      const sp = this.app.spiel;
      const gruppen = [['Garage', [['eigen', `Aktueller Bot: ${sp.aussehen.name || 'Bot'}`]]]];
      const hangar = (sp.hangar || []).map((h) => [`h:${h.name || 'Bot'}`, h.name || 'Bot']);
      if (hangar.length) gruppen.push(['Hangar · deine Bots', hangar]);
      gruppen.push(['Legenden', LEGENDEN.map((d) => [`l:${d.id}`, d.name])]);
      gruppen.push(['Gegner der Leiter', Array.from({ length: this.freiMax() }, (_, i) => i + 1).map((n) => [`s:${n}`, `Stufe ${n}: ${gegnerFuerStufe(n).name}`])]);
      return gruppen;
    },

    // Aus einer Wahl (siehe botWahlListe) den Bot bauen: { bp, daten } – daten.konfig für das Bild im Menü
    botAusWahl(id) {
      const sp = this.app.spiel;
      id = String(id ?? 'eigen');
      if (/^\d+$/.test(id)) id = `s:${id}`; // alte Spielstände: nur die Stufe
      const [art, wert] = [id.slice(0, 1), id.slice(2)];
      const bau = (konfig, aussehen) => {
        const bp = generiereBot(JSON.parse(JSON.stringify(konfig)), aussehen);
        return { bp, daten: { konfig, name: aussehen.name, wahl: id } };
      };
      if (art === 'h') {
        const h = (sp.hangar || []).find((x) => (x.name || 'Bot') === wert);
        if (h) return bau(h.konfig, { ...h.aussehen, name: h.name || h.aussehen?.name || 'Bot' });
      }
      if (art === 'l') {
        const def = LEGENDEN.find((d) => d.id === wert);
        if (def) { const l = legendeFuer(def, dev.an ? Infinity : energieBudget(sp.erforscht)); return bau(l.konfig, l.aussehen); }
      }
      if (art === 's') {
        const n = clamp(+wert || 1, 1, this.freiMax());
        const g = gegnerFuerStufe(n);
        return { bp: clone(g.bp), daten: { ...g, wahl: `s:${n}` } };
      }
      return { bp: clone(this.app.bp), daten: null };
    },

    // Bot-Wahl von Mensch i: Spieler 1 und 2 teilen sie sich mit dem Zweier-Turnier (p1Bot/p2Bot), alle weiteren in w.bots.
    // 'eigen' heißt hier: der eigene Arena-Bot des Spielers aus der Garage.
    mehrBotWahl(i) {
      const w = this.mehrWahl();
      return String((i === 0 ? w.p1Bot : i === 1 ? w.p2Bot : w.bots?.[i]) ?? 'eigen');
    },
    mehrBotSetzen(i, wert) {
      const w = this.mehrWahl();
      if (i === 0) w.p1Bot = wert; else if (i === 1) w.p2Bot = wert; else (w.bots ||= [])[i] = wert;
    },

    // Wie viele Menschen fahren mit, in welchem Team? Spieler 1 steht immer im ersten Team. Im Zweikampf und bei „jeder gegen
    // jeden“ hat jeder Mensch sein eigenes Team; in den Teamspielen wählt jeder (ab Spieler 2) seine Seite, solange Platz ist.
    mehrMenschen() {
      const w = this.mehrWahl(), M = MEHR_MODI[w.modus];
      const gesamt = M.teams.reduce((x, y) => x + y, 0);
      const n = clamp(w.menschen ?? (w.p2 ? 2 : 1), 1, gesamt);
      const teamModus = M.teams.length === 2 && M.teams[0] > 1;
      const belegt = M.teams.map(() => 0), teams = [];
      for (let i = 0; i < n; i++) {
        let t = !teamModus ? i : i === 0 ? 0 : (w.teams?.[i] ?? (i === 1 ? w.p2Team ?? 1 : i % 2));
        if (belegt[t] >= M.teams[t]) t = belegt.findIndex((x, j) => x < M.teams[j]);
        belegt[t]++;
        teams.push(t);
      }
      return { n, teams, teamModus, gesamt, gegeneinander: new Set(teams).size > 1 };
    },

    // Bot eines Menschen bauen: der eigene Arena-Bot aus seiner Garage oder ein gewählter (Hangar, Legende, Leiter-Gegner).
    // Beim verdeckten Bau fährt jeder seinen eigenen.
    mehrMenschBot(i) {
      const wahl = this.verdecktRunde ? 'eigen' : this.mehrBotWahl(i);
      if (wahl === 'eigen') {
        const f = this.app.freiBot(i);
        return { bp: f.bp, daten: { konfig: f.konfig, name: f.aussehen.name, wahl: `g:${i}`, eigen: true } };
      }
      const z = this.botAusWahl(wahl);
      // Gibt es die Wahl nicht mehr (gelöschter Hangar-Bot), fährt der eigene Arena-Bot
      if (!z.daten) { this.mehrBotSetzen(i, 'eigen'); return this.mehrMenschBot(i); }
      return z;
    },

    // Wer fährt wo? Die Menschen stehen vorn in ihrem Team, den Rest füllen Computer-Piloten mit Bots der gewählten
    // Leiter-Stufe (jeder eine eigene Bauweise derselben Stärke).
    mehrAufstellung() {
      if (this.rundeAn()) return this.rundeAufstellung(); // CoMsole-Runde: src/rundeView.js
      const w = this.mehrWahl(), M = MEHR_MODI[w.modus], H = this.mehrMenschen();
      const liste = [];
      let variante = 1;
      const ki = (team) => {
        const g = gegnerFuerStufe(w.stufe, variante++);
        return { bp: clone(g.bp), team, pilot: g.pilot, seed: 4711 + variante * 131 + w.stufe, daten: g };
      };
      // Gleiche Namen bekommen eine Nummer dahinter: „Zange“, „Zange II“, „Zange III“
      const namen = new Map();
      const menschen = Array.from({ length: H.n }, (_, i) => {
        const z = this.mehrMenschBot(i), basis = z.bp.name || 'Bot', zahl = (namen.get(basis) || 0) + 1;
        namen.set(basis, zahl);
        if (zahl > 1) z.bp.name = `${basis} ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][zahl] || zahl}`;
        return { bp: z.bp, team: H.teams[i], mensch: i, daten: z.daten };
      });
      M.teams.forEach((anzahl, team) => {
        const hier = menschen.filter((m) => m.team === team);
        for (let platz = 0; platz < anzahl; platz++) liste.push(hier[platz] || ki(team));
      });
      const vert = eingabenVerteilen(H.n, this.zahlPads(), w.p2Eingabe === 'pad' ? 'pad' : 'tasten');
      return { teams: M.teams, stufe: w.stufe, liste, p2Eingabe: w.p2Eingabe, eingaben: vert.liste, fehlen: vert.fehlen };
    },

    // Energieprüfung vor dem Start. Gegeneinander gibt Spieler 1 die Grenze vor und sie gilt für jeden Menschen-Bot, egal
    // woher er kommt; gegen den Computer nur für die eigenen Garagen-Bots (übernommene Gegner dürfen mehr).
    mehrEnergieFehler(auf = this.mehrAufstellung()) {
      const sp = this.app.spiel, H = this.mehrMenschen(), grenze = sp.frei?.energie ?? Infinity;
      if (grenze === Infinity) return [];
      return auf.liste.filter((t) => t.mensch != null).flatMap((t) => {
        const k = t.daten?.konfig;
        if (!k || (!H.gegeneinander && !t.daten?.eigen) || (!H.gegeneinander && k.beute)) return [];
        const e = energieKosten(k);
        return e > grenze ? [{ nr: t.mensch, e, grenze, name: t.bp.name }] : [];
      });
    },

    // Für die Garage: Wessen Arena-Bot liegt drin, und darf man zwischen den Spielern wechseln?
    garageSpieler() {
      if (this.app.spiel.modus !== 'arena') return null;
      // CoMsole-Runde: jeder baut auf seinem Gerät seinen eigenen Bot
      if (this.rundeAn()) {
        const ich = globalThis.RKA_RUNDE?.ich() ?? 0;
        return { runde: true, gast: this.rundeGast(), nr: Math.max(0, this.rundePlaetze().aktiv.indexOf(ich)), bereit: !!this.rundeIchBereit };
      }
      const v = this.verdeckt;
      if (v) return { verdeckt: true, nr: v.schritt, bauen: v.bauen, n: this.mehrMenschen().n };
      if (this.ansicht !== 'mehr') return null;
      const H = this.mehrMenschen();
      // Umschalten lohnt nur, wenn mehr als ein Mensch seinen eigenen Garagen-Bot fährt
      const eigene = Array.from({ length: H.n }, (_, i) => i).filter((i) => this.mehrBotWahl(i) === 'eigen');
      return eigene.length > 1 || (eigene.length === 1 && eigene[0] > 0) ? { verdeckt: false, nr: this.bauNr || 0, eigene } : null;
    },

    // Garage auf den Arena-Bot von Spieler i umschalten
    garageFuer(i) {
      this.bauNr = i;
      this.app.bauModus();
      this.app.zeigeTab('garage');
    },

    // ---------- Verdeckter Bau: Reihum baut jeder in der Garage, die anderen schauen weg ----------
    verdecktStarten() {
      this.verdeckt = { schritt: 0, bauen: false };
      this.bauNr = 0;
      this.app.bauModus();
      this.zeigeSetup();
    },

    verdecktAbbrechen(neuZeichnen = true) {
      if (!this.verdeckt) return;
      this.verdeckt = null;
      this.bauNr = 0;
      this.app.bauModus();
      if (neuZeichnen) this.zeigeSetup();
    },

    // Spieler ist dran und hat bestätigt, dass die anderen wegschauen: ab in seine Garage
    verdecktBauen() {
      const v = this.verdeckt;
      v.bauen = true;
      this.garageFuer(v.schritt);
    },

    // Aus der Garage: Bot fertig – zurück hinter den Vorhang, der Nächste ist dran
    verdecktFertig() {
      const v = this.verdeckt;
      if (!v) return this.app.zeigeTab('arena');
      const sp = this.app.spiel, grenze = sp.frei?.energie ?? Infinity;
      if (energieKosten(sp.konfig) > grenze) return;
      v.schritt++;
      v.bauen = false;
      this.bauNr = 0;
      this.app.zeigeTab('arena');
    },

    // Alle haben gebaut: Bots aufdecken passiert erst in der Arena
    verdecktKampf() {
      this.verdeckt = null;
      this.verdecktRunde = true;
      this.bauNr = 0;
      this.app.bauModus();
      this.kampfArt = 'mehr';
      this.start();
    },

    // Vorhang zwischen den Spielern: wer ist dran, alle anderen wegschauen
    zeigeVerdeckt(box) {
      const v = this.verdeckt, H = this.mehrMenschen(), sp = this.app.spiel;
      const grenze = sp.frei?.energie ?? null;
      const farbe = (i) => TEAM_FARBEN[H.teams[i]];
      const fertig = v.schritt >= H.n;
      const reihe = el('div', { class: 'vd-reihe' }, ...Array.from({ length: H.n }, (_, i) => el('span', {
        class: `vd-spieler ${i < v.schritt ? 'fertig' : i === v.schritt ? 'dran' : ''}`, style: `--team:${farbe(i)}`, title: i < v.schritt ? 'Bot steht' : i === v.schritt ? 'ist dran' : 'wartet' },
      i < v.schritt ? icon('schloss', 14) : null, `S${i + 1}`)));
      const energie = el('span', { class: 'chip-info', title: 'Die Grenze hat Spieler 1 festgelegt – keiner darf mehr verbauen' }, icon('energie', 14), grenze ? `höchstens ${grenze}` : 'Energie offen');
      let inhalt;
      if (fertig) {
        inhalt = el('div', { class: 'vd-vorhang' },
          el('div', { class: 'vd-gross' }, icon('arena', 48)),
          el('h2', {}, 'Alle Bots stehen'),
          el('p', { class: 'vd-ruf' }, 'Alle wieder hinschauen!'),
          el('div', { class: 'knopfreihe' },
            el('button', { class: 'primaer gross', onclick: () => this.verdecktKampf() }, icon('start', 16), 'In die Arena'),
            el('button', { class: 'ghost', onclick: () => this.verdecktAbbrechen() }, icon('zurueck', 16), 'Abbrechen')));
      } else if (v.bauen) {
        // Jemand hat mitten im Bauen auf „Arena“ geklickt
        inhalt = el('div', { class: 'vd-vorhang', style: `--team:${farbe(v.schritt)}` },
          el('div', { class: 'vd-gross' }, icon('garage', 48)),
          el('h2', {}, `Spieler ${v.schritt + 1} baut gerade`),
          el('div', { class: 'knopfreihe' },
            el('button', { class: 'primaer', onclick: () => this.garageFuer(v.schritt) }, icon('garage', 16), 'Zurück in die Garage'),
            el('button', { class: 'ghost', onclick: () => this.verdecktAbbrechen() }, icon('zurueck', 16), 'Abbrechen')));
      } else {
        inhalt = el('div', { class: 'vd-vorhang', style: `--team:${farbe(v.schritt)}` },
          el('div', { class: 'vd-gross vd-zu' }, icon('schloss', 48)),
          v.schritt ? el('p', { class: 'vd-klein' }, `Spieler ${v.schritt} ist fertig.`) : null,
          el('h2', {}, `Spieler ${v.schritt + 1} ist dran`),
          el('p', { class: 'vd-ruf' }, H.n > 2 ? 'Alle anderen: wegschauen!' : `Spieler ${v.schritt ? 1 : 2}: wegschauen!`),
          el('div', { class: 'knopfreihe' },
            el('button', { class: 'primaer', onclick: () => this.verdecktBauen() }, icon('garage', 16), `Ich bin Spieler ${v.schritt + 1} – bauen`),
            el('button', { class: 'ghost', onclick: () => this.verdecktAbbrechen() }, icon('zurueck', 16), 'Abbrechen')));
      }
      box.append(el('div', { class: 'setup mehr verdeckt' },
        el('div', { class: 'setup-kopf' },
          el('h2', {}, icon('schloss', 22), 'Verdeckt bauen', info(['Reihum baut jeder seinen Bot in der Garage, während die anderen wegschauen. Gezeigt wird keiner – aufgedeckt wird erst in der Arena.', 'Die Energiegrenze hat Spieler 1 festgelegt; mehr darf keiner verbauen.'], { titel: 'Verdeckt bauen' })),
          energie, reihe),
        inhalt));
    },

    zeigeMehr(box) {
      if (this.verdeckt) return this.zeigeVerdeckt(box);
      const sp = this.app.spiel, w = this.mehrWahl(), M = MEHR_MODI[w.modus], H = this.mehrMenschen();
      this.setzeArena(sp.arena);
      this.verdecktRunde = false;
      const auf = this.mehrAufstellung();
      const merken = () => { this.app.speichern(); this.zeigeSetup(); };
      const fehler = this.mehrEnergieFehler(auf);
      const verdeckt = H.gegeneinander && !!w.geheim;
      const bereit = verdeckt || !fehler.length;
      const anzahl = auf.liste.length, mehrFlaeche = Math.round((flaechenFaktor(anzahl) - 1) * 100);
      const chip = (an, text, titel, klick, sym = null) => el('button', { class: `chip-knopf ${an ? 'gewaehlt' : ''}`, title: titel || '', onclick: klick }, sym ? icon(sym, 16) : null, text);

      // Moduswahl als Bild: je Team eine Reihe Punkte in der Teamfarbe, dazwischen ein Trennstrich
      const modusBild = (m) => el('span', { class: 'modus-bild' }, ...m.teams.flatMap((n, t) => [
        t ? el('i', { class: 'gegen' }) : null,
        ...Array.from({ length: n }, () => el('i', { class: 'punkt', style: `background:${TEAM_FARBEN[t]}` }))]));
      const modi = el('div', { class: 'mehr-modi' }, ...Object.entries(MEHR_MODI).map(([id, m]) =>
        el('button', { class: `chip-knopf modus-knopf ${w.modus === id ? 'gewaehlt' : ''}`, title: `${m.name} · ${m.teams.reduce((a, b) => a + b, 0)} Bots`, 'aria-label': m.name, onclick: () => { w.modus = id; merken(); } },
          modusBild(m), el('b', {}, m.kurz))));

      // Menschen: so viele, wie Plätze da sind. Controller zuerst verteilen oder erst die Tastatur teilen.
      const pads = this.zahlPads();
      const menschen = el('div', { class: 'mehr-zeile' },
        el('span', { class: 'mehr-label' }, icon('controller', 16), 'Menschen'),
        el('button', { class: 'ghost klein', disabled: H.n <= 1, onclick: () => { w.menschen = H.n - 1; merken(); } }, '−'),
        el('b', { class: 'mehr-zahl' }, `${H.n}`),
        el('button', { class: 'ghost klein', disabled: H.n >= H.gesamt, onclick: () => { w.menschen = H.n + 1; merken(); } }, '+'),
        H.n > 1 ? chip(w.p2Eingabe === 'pad', 'Controller zuerst', 'Jeder bekommt einen Controller; wer keinen hat, nimmt eine Tastaturhälfte (WASD oder Pfeile)', () => { w.p2Eingabe = 'pad'; merken(); }) : null,
        H.n > 1 ? chip(w.p2Eingabe !== 'pad', 'Tastatur zuerst', 'Spieler 1 fährt mit WASD, Spieler 2 mit den Pfeiltasten, alle weiteren mit Controllern', () => { w.p2Eingabe = 'pfeile'; merken(); }) : null,
        el('span', { class: `chip-info ${auf.fehlen ? 'schwach' : ''}`, title: auf.fehlen ? 'Controller anschließen und eine Taste drücken – er wird erkannt, auch wenn der Kampf schon läuft' : 'Erkannte Controller' },
          icon('controller', 14), auf.fehlen ? `${pads} · ${auf.fehlen} fehlt` : `${pads}`));

      // Stärke der Computer-Bots: wie auf der Leiter, bis zur höchsten freigespielten Stufe (nur, wenn noch Plätze frei sind)
      const staerke = H.n < H.gesamt ? el('div', { class: 'mehr-zeile' },
        el('span', { class: 'mehr-label' }, icon('pilot', 16), 'Computer-Bots'),
        el('button', { class: 'ghost klein', disabled: w.stufe <= 1, onclick: () => { w.stufe--; merken(); } }, '−'),
        el('b', { class: 'mehr-zahl' }, `Stufe ${w.stufe}`),
        el('button', { class: 'ghost klein', disabled: w.stufe >= this.freiMax(), onclick: () => { w.stufe++; merken(); } }, '+')) : null;
      if (staerke) staerke.title = `So stark wie die Gegner der Karriereleiter, Stufe 1 bis ${this.freiMax()}`;

      // Mensch gegen Mensch: Spieler 1 legt die Energie fest – keiner darf darüber. Und auf Wunsch baut jeder verdeckt.
      const grenze = sp.frei?.energie ?? null;
      const pvp = H.gegeneinander ? el('div', { class: 'mehr-p2' },
        el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label', title: 'Spieler 1 legt fest, wie viel Energie jeder Bot höchstens verbauen darf' }, icon('energie', 16), 'Energie'),
          ...[null, 100, 150, 200, 250, 300].map((e) => chip(grenze === e, e ? `${e}` : '∞', e ? `Jeder Bot höchstens ${e} Energie` : 'Ohne Energiegrenze', () => { sp.frei.energie = e; this.app.bauModus(); merken(); })),
          el('small', {}, 'legt Spieler 1 fest')),
        el('div', { class: 'mehr-zeile' },
          el('span', { class: 'mehr-label' }, icon('schloss', 16), 'Bauen'),
          chip(!w.geheim, 'Offen', 'Jeder sieht die Bots der anderen in der Aufstellung', () => { w.geheim = false; merken(); }),
          chip(!!w.geheim, 'Verdeckt · wegschauen', 'Reihum baut jeder in der Garage, die anderen schauen weg – aufgedeckt wird erst in der Arena', () => { w.geheim = true; merken(); }),
          info(['Verdeckt: Nach dem Start baut jeder Spieler reihum in seiner Garage, während die anderen wegschauen – das Spiel sagt jeweils an, wer dran ist.', 'Aufgedeckt wird erst beim Einzug in die Arena. So kann keiner seinen Bot auf den anderen zuschneiden.'], { titel: 'Verdeckt bauen' }))) : null;

      // Aufstellung: je Team eine Spalte mit Bild, Name und wer fährt
      const gruppen = this.botWahlListe();
      gruppen[0][1][0][1] = 'Eigener Arena-Bot';
      const botFeld = (i) => el('select', { class: 'mehr-botwahl', title: `Bot von Spieler ${i + 1}`, onchange: (e) => { this.mehrBotSetzen(i, e.target.value); merken(); } },
        ...gruppen.map(([name, optionen]) => el('optgroup', { label: name },
          ...optionen.map(([id, text]) => el('option', { value: id, selected: id === this.mehrBotWahl(i) ? '' : null }, text)))));
      const karte = (t) => {
        const bp = t.bp, mensch = t.mensch !== undefined && t.mensch !== null, k = t.daten?.konfig || null;
        const wer = mensch ? (H.n > 1 ? `Spieler ${t.mensch + 1}` : 'Du') : `Computer · Pilot ${t.pilot}`;
        const steuer = mensch && H.n > 1 ? eingabeName(auf.eingaben[t.mensch]) : '';
        // Verdeckt: Menschen-Bots bleiben bis zur Arena ein Fragezeichen
        if (mensch && verdeckt) {
          return el('div', { class: 'mehr-bot mensch versteckt-bot' },
            el('div', { class: 'vd-platzhalter' }, '?'),
            el('div', {}, el('b', {}, wer), el('small', {}, icon('schloss', 12), steuer || 'verdeckt')));
        }
        const schluessel = `${bp.name}|${t.daten?.wahl ?? t.daten?.stufe ?? 'e'}|${t.daten?.variante ?? ''}|${t.daten?.wahl?.startsWith('l:') ? dev.an : ''}|${t.daten?.eigen ? JSON.stringify(k) + JSON.stringify(bp.tuning || {}) : ''}`;
        if (!bilder.has(schluessel)) bilder.set(schluessel, modellBild(bp, this.app.kat, { breite: 150, hoehe: 100, groesse: 1.5 }));
        // Lädt ein Sticker noch, zeichnet modellBild das Bild nach – die Karte zieht dann mit
        const vorlage = bilder.get(schluessel), foto = el('img', { src: vorlage.src, alt: '' });
        vorlage.nachgemalt?.then(() => { foto.src = vorlage.src; });
        const waffe = k ? SLOTS.waffe.optionen[k.waffe] : null;
        const zuViel = fehler.find((f) => f.nr === t.mensch && mensch);
        return el('div', { class: `mehr-bot ${mensch ? 'mensch' : ''} ${zuViel ? 'zu-viel' : ''}` },
          foto,
          el('div', {}, el('b', {}, bp.name), el('small', {}, waffe ? icon(waffe.typ, 12) : null, wer, steuer ? ` · ${steuer}` : ''),
            zuViel ? el('small', { class: 'fehler' }, icon('energie', 12), `${zuViel.e} / ${zuViel.grenze}`) : null,
            mensch && H.n > 1 ? el('div', { class: 'mehr-bot-wahl' },
              botFeld(t.mensch),
              t.daten?.eigen ? el('button', { class: 'ghost klein', title: `Arena-Bot von Spieler ${t.mensch + 1} in der Garage bauen`, onclick: () => this.garageFuer(t.mensch) }, icon('garage', 14)) : null,
              H.teamModus && t.mensch > 0 ? el('button', { class: 'ghost klein', title: 'Ins andere Team wechseln', onclick: () => { (w.teams ||= [])[t.mensch] = 1 - t.team; if (t.mensch === 1) w.p2Team = 1 - t.team; merken(); } }, icon('tausch', 14)) : null) : null));
      };
      const teams = el('div', { class: `mehr-teams anzahl-${M.teams.length}` }, ...M.teams.map((_, team) => el('div', { class: 'mehr-team', style: `--team:${TEAM_FARBEN[team]}` },
        el('h4', {}, M.teams.length === 2 && M.teams[0] > 1 ? `Team ${TEAM_NAMEN[team]}` : TEAM_NAMEN[team]),
        ...auf.liste.filter((t) => t.team === team).map(karte))));

      const arenen = el('div', { class: 'arena-wahl' }, ...Object.entries(ARENEN).map(([id, a]) => el('button', {
        class: `chip-knopf ${this.arenaId === id ? 'gewaehlt' : ''}`, title: a.info, onclick: () => { this.setzeArena(id); this.zeigeSetup(); },
      }, icon(id, 16), a.name)));

      const fehlerText = fehler.length ? (fehler.length === 1 && H.n === 1 ? 'Dein Bot verbraucht zu viel Energie – zurück in die Garage.'
        : `Zu viel Energie: ${fehler.map((f) => `Spieler ${f.nr + 1} (${f.e} / ${f.grenze})`).join(', ')}`) : null;
      const tastaturSpieler = auf.eingaben.map((e, i) => [e, i]).filter(([e]) => e.tasten === 'wasd' || e.tasten === 'pfeile' || e.tasten === 'alle');
      box.append(el('div', { class: 'setup mehr' },
        this.modusTabs(),
        el('div', { class: 'setup-kopf' },
          el('h2', {}, icon('controller', 22), 'Mehrspieler', info('Mehrspieler ist zum Austoben: Es gibt keine Forschungspunkte. Ausgeschiedene Bots bleiben als Wrack liegen – gewonnen hat das letzte Team, das noch fährt, nach drei Minuten entscheidet die Jury.', { titel: 'Mehrspieler' })),
          el('span', { class: 'chip-info', title: 'Je zwei Bots mehr wird die Arena um 25 % größer' }, icon('arena', 14), mehrFlaeche ? `Arena +${mehrFlaeche} %` : 'Arena normal'),
          arenen),
        modi,
        menschen,
        staerke,
        pvp,
        teams,
        fehlerText ? el('p', { class: 'fehler' }, fehlerText) : null,
        el('div', { class: 'knopfreihe' },
          verdeckt
            ? el('button', { class: 'primaer gross', onclick: () => this.verdecktStarten() }, icon('schloss', 16), 'Verdeckt bauen')
            : el('button', { class: 'primaer gross', disabled: !bereit, onclick: () => { this.kampfArt = 'mehr'; this.start(); } }, icon('start', 16), `${M.name} starten`),
          el('button', { class: 'ghost', onclick: () => this.garageFuer(0) }, icon('garage', 16), 'Garage')),
        el('details', { class: 'steuer-klappe' }, el('summary', {}, icon('controller', 14), H.n > 1 ? 'Steuerung' : 'Steuerung zu zweit'),
          ...(H.n > 1 ? tastaturSpieler : [[{ tasten: 'wasd' }, 0], [{ tasten: 'pfeile' }, 1]]).map(([e, i]) => e.tasten === 'pfeile'
            ? el('div', { class: 'steuerhilfe' },
              el('b', {}, `Spieler ${i + 1}`),
              el('span', {}, el('kbd', {}, '← ↑ → ↓'), ' fahren'),
              el('span', {}, el('kbd', {}, 'Enter'), ' Waffe'),
              el('span', {}, el('kbd', {}, '−'), ' aufrichten'),
              el('span', {}, el('kbd', {}, '⇧ rechts'), ' Sprint'),
              el('span', {}, el('kbd', {}, '.'), ' Schleichen'),
              el('span', {}, 'Rotor läuft auf Auto-Attack'))
            : el('div', { class: 'steuerhilfe' },
              el('b', {}, `Spieler ${i + 1}`),
              el('span', {}, el('kbd', {}, 'W A S D'), ' fahren'),
              el('span', {}, el('kbd', {}, 'Leertaste'), ' Waffe'),
              el('span', {}, el('kbd', {}, 'R'), ' aufrichten'),
              el('span', {}, el('kbd', {}, '⇧ links'), ' Sprint'),
              el('span', {}, el('kbd', {}, 'C'), ' Schleichen'),
              el('span', {}, el('kbd', {}, 'Q'), ' Waffenmodus'))),
          el('div', { class: 'steuerhilfe' },
            el('b', {}, 'Controller'),
            el('span', {}, el('kbd', {}, 'L-Stick'), ' dorthin zeigen, wo der Bot hin soll'),
            el('span', {}, el('kbd', {}, 'R2 / L2'), ' Gas / zurück'),
            el('span', {}, el('kbd', {}, '✕'), ' Waffe'),
            el('span', {}, el('kbd', {}, '○'), ' aufrichten'),
            el('span', {}, el('kbd', {}, 'R1 / L1'), ' Sprint / Schleichen')),
          el('p', { class: 'hinweis' }, pads ? `${pads} Controller verbunden.` : 'Controller verbinden und eine Taste drücken.'))));
    },

    // Ergebnis im Mehrspieler: Platzierung aller Bots, Siegerteam oben
    zeigeMehrErgebnis(e) {
      this.hud.classList.add('versteckt');
      const box = this.ergebnisBox;
      box.innerHTML = '';
      box.classList.remove('versteckt');
      const zwei = this.menschen?.length > 1, M = Object.values(MEHR_MODI).find((m) => m.teams.join() === this.kampf.teams.join());
      const gegeneinander = zwei && new Set(this.menschen.map((m) => m.bot.teamNr)).size > 1;
      const teamModus = this.kampf.teams.length === 2 && this.kampf.teams[0] > 1;
      const uhr = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
      const siegerBots = this.bots.filter((b) => b.teamNr === e.siegerTeam);
      const meinSieg = e.siegerTeam === this.spieler.teamNr;
      // Zweierturnier: Ergebnis eintragen und Punkte gutschreiben – Abstand nach dem mittleren Zustand beider Teams
      const turnier = this.kampf.art === 'turnier';
      const heil = (team) => { const l = this.bots.filter((b) => b.teamNr === team); return l.reduce((s, b) => s + b.integritaet(), 0) / (l.length || 1); };
      const lohn = turnier ? this.turnierKampfEnde(meinSieg, heil(0) - heil(1), { art: e.art, grund: e.grund }) : null;
      const aufgegeben = e.art === 'Aufgabe' && !zwei && !turnier;
      let titel;
      if (aufgegeben) titel = 'Aufgegeben';
      else if (zwei && !teamModus) { const m = siegerBots.find((b) => b.mensch != null); titel = m ? `Spieler ${m.mensch + 1} gewinnt` : `${siegerBots[0].name} gewinnt`; }
      else if (gegeneinander) titel = `Team ${TEAM_NAMEN[e.siegerTeam]} gewinnt`;
      else if (turnier) titel = lohn.turnier.helm ? 'Turniersieg' : meinSieg ? 'Sieg' : 'Niederlage';
      else if (teamModus) titel = meinSieg ? `Sieg für Team ${TEAM_NAMEN[e.siegerTeam]}` : `Team ${TEAM_NAMEN[e.siegerTeam]} gewinnt`;
      else titel = meinSieg ? 'Sieg' : `${siegerBots[0].name} gewinnt`;
      const runde = this.rundeAn();
      if (runde) this.rundeErgebnis(titel);
      // Rangfolge: Sieger zuerst, dann wer länger durchgehalten hat, bei Gleichstand der mit mehr Schaden
      // Nach einer Wertung (Jury, Aufgabe) zählen deren Punkte vor dem Zustand
      const punkte = new Map((e.teamPunkte || []).map((p) => [p.team, p.summe]));
      const rang = [...this.bots].sort((a, b) => (b.teamNr === e.siegerTeam) - (a.teamNr === e.siegerTeam) || (b.raus ? b.raus.t : 1e9) - (a.raus ? a.raus.t : 1e9) || (punkte.get(b.teamNr) ?? -1) - (punkte.get(a.teamNr) ?? -1) || b.integritaet() - a.integritaet() || b.statistik.schadenAusgeteilt - a.statistik.schadenAusgeteilt);
      const wer = (b) => (b.mensch == null ? null : zwei ? `Spieler ${b.mensch + 1}` : 'du');
      // Bestwerte bekommen eine Marke, Schaden zusätzlich einen Balken im Verhältnis zum Besten
      const maxSchaden = Math.max(1, ...rang.map((b) => b.statistik.schadenAusgeteilt));
      const maxTreffer = Math.max(...rang.map((b) => b.statistik.treffer));
      const wertung = e.teamPunkte && !teamModus ? punkte : null;
      const grundKurz = (g) => g.replace(/^ist (raus – )?/, '').replace(/^(\w)/, (c) => c.toUpperCase());
      const zeilen = rang.map((b, i) => {
        const heil = Math.round(b.integritaet() * 100), st = b.statistik, sieger = b.teamNr === e.siegerTeam;
        return el('tr', { class: `${b.mensch !== null ? 'mensch' : ''} ${sieger ? 'sieger' : ''} ${b.raus ? 'raus' : ''}`, style: `--team:${TEAM_FARBEN[b.teamNr]}` },
          el('td', { class: 'me-platz' }, sieger && !teamModus && i === 0 ? icon('pokal', 16) : `${i + 1}`),
          el('td', { class: 'me-bot' },
            el('b', { class: 'tn-punkt' }),
            el('span', { class: 'me-name' }, b.name),
            wer(b) ? el('em', { class: 'me-wer' }, wer(b)) : null),
          el('td', { class: 'me-zustand' },
            b.raus
              ? el('div', { class: 'me-raus', title: grundKurz(b.raus.grund) }, el('b', {}, `raus ${uhr(b.raus.t)}`), el('small', {}, grundKurz(b.raus.grund)))
              : el('div', { class: 'me-heil', title: `${heil} % heil` }, el('i', { style: `width:${heil}%` }), el('span', {}, `${heil} %`))),
          el('td', { class: 'num me-schaden' },
            el('div', { class: 'me-balken' }, el('i', { style: `width:${Math.round(st.schadenAusgeteilt / maxSchaden * 100)}%` })),
            el('span', { class: st.schadenAusgeteilt === maxSchaden && maxSchaden > 1 ? 'bestwert' : '' }, fmt(st.schadenAusgeteilt))),
          el('td', { class: `num ${st.treffer === maxTreffer && maxTreffer > 0 ? 'bestwert' : ''}` }, `${st.treffer}`),
          el('td', { class: 'num me-krit' }, st.krits ? `${st.krits}` : '–'),
          wertung ? el('td', { class: 'num me-wertung' }, wertung.has(b.teamNr) ? `${wertung.get(b.teamNr)}` : '–') : null);
      });
      const meinPlatz = rang.indexOf(this.spieler) + 1;
      const unter = aufgegeben ? `Sieger nach Wertung: ${siegerBots.map((b) => b.name).join(' & ')}`
        : !zwei && !teamModus && rang.length > 2 ? `Platz ${meinPlatz} von ${rang.length}` : null;
      box.append(el('div', { class: 'setup ergebnis mehr-ergebnis' },
        el('div', { class: 'setup-kopf' },
          el('div', { class: 'me-titel' },
            el('h2', { class: !aufgegeben && (meinSieg || (zwei && !turnier)) ? 'sieg' : 'niederlage' }, icon(lohn?.turnier.helm ? 'helm' : !aufgegeben && (meinSieg || (zwei && !turnier)) ? 'pokal' : 'lose', 24), titel),
            unter ? el('p', { class: 'me-unter' }, unter) : null),
          lohn ? el('span', { class: 'b-lohn-fp', title: `Kontostand ${this.app.spiel.fp} FP` }, icon('fp', 20), el('b', {}, `+${lohn.fp}`), el('small', {}, 'FP')) : null,
          el('dl', { class: 'b-meta' }, ...[turnier ? ['Turnier', lohn.turnier.titel] : ['Spielart', this.kampf.name || M?.name || ''], ['Arena', ARENEN[this.arenaId].name], ['Dauer', `${uhr(this.zeit)} min`], ['Ende durch', e.art]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v))))),
        lohn ? this.turnierMeldung(lohn.turnier) : null,
        e.teamPunkte && teamModus ? el('p', { class: 'hinweis' }, `Wertung: ${e.teamPunkte.map((p) => `${TEAM_NAMEN[p.team]} ${p.summe}`).join(' · ')} Punkte`) : null,
        el('table', { class: 'mehr-tabelle' },
          el('colgroup', {}, el('col', { class: 'c-platz' }), el('col', {}), el('col', { class: 'c-zustand' }), el('col', { class: 'c-schaden' }), el('col', { class: 'c-zahl' }), el('col', { class: 'c-zahl me-krit' }), wertung ? el('col', { class: 'c-zahl' }) : null),
          el('thead', {}, el('tr', {}, ...['', 'Bot', 'Zustand', 'Schaden', 'Treffer', 'Krit.', ...(wertung ? ['Wertung'] : [])].map((x, i) => el('th', { class: `${i >= 3 ? 'num' : ''} ${i === 5 ? 'me-krit' : ''}` }, x)))),
          el('tbody', {}, ...zeilen)),
        runde ? el('div', { class: 'knopfreihe' },
          el('button', { class: 'primaer', title: 'Mit denselben Bots noch einmal', onclick: () => this.rundeStarten() }, icon('nochmal', 16), 'Nochmal'),
          el('button', { class: 'ghost', title: 'Zurück in die Lobby: umbauen, Arena oder Energie ändern', onclick: () => { this.ansicht = 'mehr'; this.zeigeSetup(); } }, icon('controller', 16), 'Lobby'),
          el('button', { class: 'ghost', onclick: () => this.garageFuer(0) }, icon('garage', 16), 'Garage'), this.replayErgebnisKnopf())
        : turnier ? el('div', { class: 'knopfreihe' },
          el('button', { class: 'primaer', onclick: () => { this.ansicht = 'turnier'; this.zeigeSetup(); } }, icon('pokal', 16), 'Weiter im Turnier'),
          el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('forschung') }, icon('forschung', 16), 'Forschung'),
          el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Garage'), this.hauptmenueKnopf(), this.replayErgebnisKnopf()) : el('div', { class: 'knopfreihe' },
          el('button', { class: 'primaer', onclick: () => this.start() }, icon('nochmal', 16), 'Nochmal'),
          this.verdecktRunde ? el('button', { class: 'ghost', title: 'Jeder baut reihum neu, die anderen schauen weg', onclick: () => { this.ansicht = 'mehr'; this.verdecktStarten(); } }, icon('schloss', 16), 'Neu verdeckt bauen') : null,
          el('button', { class: 'ghost', onclick: () => { this.ansicht = 'mehr'; this.zeigeSetup(); } }, icon('controller', 16), 'Aufstellung'),
          el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Garage'), this.hauptmenueKnopf(), this.replayErgebnisKnopf())));
    },
  };
}
