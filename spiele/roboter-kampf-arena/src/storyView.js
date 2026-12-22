// Kampfmenü für den Storymodus (Kapitel, Stufen, Szenen, Herausforderung, Prämie) und für das freie Duell im Arenamodus.
// Als Mixin in die Arena gehängt (siehe arena.js, Object.assign am Ende).
import { kennzahlen, energieKosten, SLOTS } from './module.js';
import { energieBudget } from './forschung.js';
import { gegnerFuerStufe, istBoss, belohnung } from './leiter.js';
import { wertNetz, gegnerSchwaechen } from './garage.js';
import { clone } from './blueprints.js';
import { storyKampf, KAPITEL, RUHMESHALLE, STORY_ENDE, FIGUREN, KUER, kapitelFuer, kuerLohn, haerteLohn, szeneText, storyStufe, EREIGNISSE } from './story.js';
import { el, info } from './ui.js';
import { Planschrank } from './planschrank.js';
import { hatBlatt } from './blaetter.js';
import { icon } from './icons.js';
import { namenWalze } from './namenWalze.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Abzeichen einer Figur: Kreis mit Kürzel in ihrer Farbe
const abzeichen = (id) => {
  const f = FIGUREN[id] || FIGUREN.leitung;
  return el('span', { class: 'figur', style: `--figur:${f.farbe}`, title: `${f.name} · ${f.rolle}` }, f.kurz);
};

export function storyMixin({ ARENEN }) {
  return {
    // Höchste Gegnerstufe für Arenamodus und Mehrspieler: die ganze Karriereleiter
    freiMax() { return Math.max(STORY_ENDE, this.app.spiel.beste || 1); },

    // ---------- Storymodus ----------
    zeigeStory(box) {
      const sp = this.app.spiel;
      // Ist seit dem letzten Blick eine neue Stufe frei geworden (Sieg, danach erst in Garage oder Forschung), steht die
      // Auswahl auf der neuen Stufe – sonst bliebe sie auf der alten, und Hilde würde das neue Blatt nie vorlesen
      if (this.storyStand !== sp.stufe) { this.wahlStufe = sp.stufe; this.storyStand = sp.stufe; }
      this.wahlStufe = clamp(this.wahlStufe ?? sp.stufe, 1, sp.stufe);
      const n = this.wahlStufe;
      const sk = this.storyDaten = storyKampf(n, sp);
      this.setzeArena(sk.arena, false);
      const g = this.gegnerDaten = sk.g;
      const wiederholung = n < sp.stufe;
      const energieOk = !!sp.konfig.beute || energieKosten(sp.konfig) <= energieBudget(sp.erforscht);
      const bereit = energieOk && !sk.verstoss;
      const kap = sk.kap;
      const chip = (symbol, text, titel = '', klasse = '') => el('span', { class: `chip-info ${klasse}`, title: titel }, icon(symbol, 14), text);

      // Kapitel-Leiste: zehn Kapitel (danach die Ruhmeshalle), erledigte abgehakt, gesperrte mit Schloss
      const kapitel = [...KAPITEL, ...(sp.beste > STORY_ENDE ? [RUHMESHALLE] : [])];
      const kapLeiste = el('div', { class: 'kap-leiste' }, ...kapitel.map((K) => {
        const erste = K.nr * 10 - 9;
        const offen = erste <= sp.stufe;
        const fertig = K.nr <= 10 && sp.stufe > K.nr * 10;
        return el('button', {
          class: `kap ${K.nr === kap.nr ? 'aktuell' : ''} ${fertig ? 'fertig' : ''}`, disabled: !offen,
          title: `${K.nr <= 10 ? `Kapitel ${K.nr}: ` : ''}${K.name}\n${K.info}`,
          onclick: () => { this.wahlStufe = K.nr > 10 ? sp.stufe : Math.min(sp.stufe, Math.max(erste, K.nr === kapitelFuer(sp.stufe).nr ? sp.stufe : erste)); this.zeigeSetup(); },
          'aria-label': `${K.nr <= 10 ? `Kapitel ${K.nr}: ` : ''}${K.name}`,
        }, offen ? (fertig ? icon('haken', 12) : null) : icon('schloss', 12), el('b', {}, K.nr <= 10 ? K.nr : '∞'));
      }));

      // Stufen des Kapitels: Boss, Rivale, Herausforderung und Prämie als kleine Zeichen
      const von = kap.nr <= 10 ? kap.nr * 10 - 9 : Math.max(STORY_ENDE + 1, n - 4);
      const bis = kap.nr <= 10 ? kap.nr * 10 : Math.max(sp.stufe + 2, von + 7);
      const stufen = el('div', { class: 'leiter story-stufen' }, ...Array.from({ length: bis - von + 1 }, (_, i) => von + i).map((i) => {
        const st = storyStufe(i);
        const zeichen = i > sp.stufe ? icon('schloss', 12) : st.boss ? icon('boss', 14) : st.rivale ? icon('flagge', 13) : i < sp.stufe ? icon('haken', 12) : null;
        return el('button', {
          class: `leiter-stufe ${i === n ? 'aktuell' : ''} ${st.boss ? 'boss' : ''} ${st.rivale ? 'rivale' : ''} ${i < sp.stufe ? 'besiegt' : ''}`,
          disabled: i > sp.stufe,
          title: [st.boss ? 'Boss' : st.rivale ? 'Rivale: Vinz Vollgas' : `Stufe ${i}`, st.ereignis ? `Herausforderung: ${EREIGNISSE[st.ereignis].titel}` : '', st.kuer ? `Prämie: ${KUER[st.kuer].text}${sp.story.kuer[i] ? ' (geholt)' : ''}` : ''].filter(Boolean).join('\n'),
          onclick: () => { this.wahlStufe = i; this.zeigeSetup(); },
        }, zeichen, el('b', {}, i),
        el('span', { class: 'stufe-marken' }, st.ereignis ? el('i', { class: 'm-ereignis' }) : null, st.kuer ? el('i', { class: `m-kuer ${sp.story.kuer[i] ? 'geholt' : ''}` }) : null));
      }));

      // Szene: kurze Auftritte vor dem ersten Versuch; weggeklickt bleibt sie weg
      // Stufen mit Blatt im Planschrank erzählt Hilde dort – dann keine Szenen-Kästchen
      const szeneZeigen = sk.szene && n >= sp.stufe && !sp.story.weg[n] && !hatBlatt(n);
      const szene = szeneZeigen ? el('div', { class: 'story-szene' },
        ...sk.szene.map(([wer, text]) => el('div', { class: 'szene-zeile' }, abzeichen(wer), el('p', {}, el('b', {}, FIGUREN[wer]?.name || ''), szeneText(text, sk)))),
        el('button', { class: 'ghost klein szene-weg', title: 'Szene schließen', onclick: () => { sp.story.weg[n] = true; this.app.speichern(); this.zeigeSetup(); } }, 'Weiter')) : null;

      // Herausforderung des Tages
      const E = sk.E;
      const tafeln = [];
      if (E) {
        tafeln.push(el('div', { class: `story-tafel ereignis ${sk.verstoss ? 'verstoss' : ''}` },
          el('div', { class: 'tafel-kopf' }, abzeichen(E.von), el('h4', {}, icon(E.icon, 16), E.titel), info(E.text, { titel: E.titel }),
            sk.haerte && !wiederholung ? chip('fp', `+${haerteLohn(n)}`, 'Zuschlag für die Herausforderung beim ersten Sieg', 'lohn-chip') : null),
          // ohne Regel und ohne Änderungsliste bliebe die Tafel leer – dann steht der Satz doch da
          !E.regel && !sk.aenderungen.length && !sk.regel.strom && !sk.verstoss ? el('p', {}, E.text) : null,
          E.regel ? el('p', { class: 'tafel-regel' }, E.regel) : null,
          sk.aenderungen.length ? el('ul', { class: 'tafel-liste' }, ...sk.aenderungen.map((t) => el('li', {}, t))) : null,
          sk.regel.strom && !sk.aenderungen.length ? el('p', { class: 'tafel-regel' }, `Heute höchstens ${sk.regel.strom} Energie – dein Bot passt, nichts muss raus.`) : null,
          sk.verstoss ? el('p', { class: 'fehler' }, sk.verstoss) : null,
          sk.verstoss ? el('button', { class: 'primaer', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Zur Garage – umbauen') : null));
      }
      if (sk.kuer) {
        const geholt = !!sp.story.kuer[n];
        tafeln.push(el('div', { class: `story-tafel kuer ${geholt ? 'geholt' : ''}` },
          el('div', { class: 'tafel-kopf' }, abzeichen(n > 30 ? 'kolbe' : 'hilde'), el('h4', {}, icon('pokal', 16), 'Prämie'),
            chip(geholt ? 'haken' : 'fp', geholt ? 'geholt' : `+${kuerLohn(n)}`, geholt ? 'Diese Prämie hast du schon' : 'Einmalig, auch beim Wiederholen der Stufe zu holen', 'lohn-chip')),
          el('p', {}, KUER[sk.kuer].text)));
      }

      // Partner und weitere Gegner als Zusatz-Chips an den Karten
      const extraSpieler = sk.partner.map((p) => chip('pilot', `+ ${p.name}`, `Computer-Partner · ${SLOTS.waffe.optionen[p.konfig.waffe].name} · Stufe ${p.stufe}`, 'partner'));
      const extraGegner = sk.gegner.slice(1).map((x) => chip(SLOTS.waffe.optionen[x.konfig.waffe].typ, `+ ${x.name}`, `Zweiter Gegner · ${SLOTS.waffe.optionen[x.konfig.waffe].name} · Stufe ${x.stufe}`, 'schwach'));
      const eigenBp = sk.bp || this.app.bp;
      const lohnSieg = belohnung(n, true, wiederholung);
      const titelGegner = sk.gegner.length > 1 ? `${sk.gegner[0].name} & ${sk.gegner[1].name}` : g.name;

      // Kampfplakat: oben das dunkle Band mit Kapitel, Stufe und der Wegstrecke; darunter die Bühne mit beiden Bots
      const eigeneWerte = kennzahlen(eigenBp, sk.konfig).werte, gegnerWerte = kennzahlen(g.bp, g.konfig).werte;
      box.append(el('div', { class: 'setup story plakat' },
        el('div', { class: 'pk-kopf' },
          el('div', { class: 'story-kopf' },
            el('div', { class: 'story-titel' },
              el('small', {}, kap.nr <= 10 ? `Kapitel ${kap.nr}` : 'Nach dem Titel'),
              el('h2', {}, kap.name, info(kap.info, { titel: kap.nr <= 10 ? `Kapitel ${kap.nr} · ${kap.name}` : kap.name }))),
            kapLeiste,
            el('div', { class: 'story-meta' },
              chip(sk.arena, ARENEN[sk.arena].name, `${ARENEN[sk.arena].info}\nDer Ort steht in der Story fest.`),
              el('div', { class: `pk-stufe ${g.boss ? 'boss' : ''}` }, el('small', {}, g.boss ? 'Boss' : sk.rivale ? 'Rivale' : 'Stufe'), el('b', {}, `${n}`)))),
          stufen),
        szene,
        tafeln.length ? el('div', { class: 'story-tafeln' }, ...tafeln) : null,
        el('div', { class: 'duell buehne' },
          this.duellKarte('spieler', sp.aussehen.name, sk.konfig, eigenBp, extraSpieler),
          this.duellMitte(sk.gegner.length > 1 && !sk.partner.length ? '1:2' : sk.partner.length ? '2:2' : 'VS', eigeneWerte, gegnerWerte),
          this.duellKarte(`gegner ${g.boss ? 'boss' : ''} ${sk.rivale ? 'rivale' : ''}`, titelGegner, g.konfig, g.bp, [...this.gegnerChips(g, n), ...extraGegner])),
        energieOk ? null : el('p', { class: 'fehler' }, 'Dein Bot verbraucht zu viel Energie – zurück in die Garage.'),
        el('div', { class: 'knopfreihe' },
          el('button', { class: 'primaer gross', disabled: !bereit, title: `Sieg +${lohnSieg} FP${wiederholung ? ' (Wiederholung, 60 %)' : ''} · Niederlage +${belohnung(n, false)} FP`, onclick: () => { this.kampfArt = 'leiter'; this.start(); } },
            icon('start', 16), 'Kampf', el('small', { class: 'knopf-zahl' }, icon('fp', 13), `Sieg +${lohnSieg}`)),
          el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Garage'),
          // Nebenwege mit Namen: Symbole allein hat niemand verstanden, und auf dem Handy gibt es keinen Tooltip
          el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('quests') }, icon('haken', 16), 'Aufträge'),
          hatBlatt(n) ? el('button', { class: 'ghost', title: 'Geschichte anhören: Dome zeichnet und erzählt das Blatt dieser Stufe noch einmal', 'aria-label': 'Geschichte anhören', onclick: () => this.blattZeigen(n) }, icon('story', 16), 'Geschichte') : null,
          el('button', { class: 'ghost', title: 'Planschrank: alle Blätter deiner Karriere, nach Kapiteln in Schubladen', 'aria-label': 'Planschrank', onclick: () => this.planschrank().schrank(sp, (i) => storyKampf(i, sp).g) }, icon('planschrank', 16), 'Planschrank')),
        el('details', { class: 'steuer-klappe' }, el('summary', {}, icon('angriff', 14), 'Alle Werte'),
          wertNetz(eigeneWerte, gegnerWerte),
          gegnerSchwaechen(g.konfig, g.bp, sk.konfig.waffe)),
        this.steuerKlappe()));
      box.querySelector('.leiter-stufe.aktuell')?.scrollIntoView({ inline: 'center', block: 'nearest' });
      // Neue Stufe mit Blatt: Hilde zeichnet es einmal von selbst (nicht während des Rundgangs)
      if (hatBlatt(n) && n === sp.stufe && !sp.story.blatt?.[n] && !this.app.tutorial?.hildeStill && this.app.aktTab === 'arena' && !this.planschrank().offen()) {
        (sp.story.blatt ||= {})[n] = true;
        this.app.speichern();
        setTimeout(() => {
          if (this.ansicht !== 'leiter' || this.laeuft) return;
          this.app.tutorial?.zeige(null); // Sprechblase des Rundgangs kommt nach dem Blatt wieder
          this.blattZeigen(n).then(() => { if (this.ansicht === 'leiter' && !this.laeuft) this.app.tutorial?.setupGezeigt(this); });
        }, 120);
      }
    },

    // Ganz am Anfang der Story: Kampfname aus der Walze – wird Bot-Name und, solange sie noch „Karriere n“ heißt, Name der Karriere
    kampfnameWaehlen() {
      const sp = this.app.spiel;
      if (sp.story.kampfname) return Promise.resolve();
      return new Promise((fertig) => namenWalze({
        titel: 'Dein Kampfname', hinweis: 'Unter diesem Namen fährst du ab heute. Ändern geht später in der Garage.',
        fertig: (name, teile) => {
          sp.aussehen.name = name;
          sp.aussehen.nameTeile = teile;
          sp.story.kampfname = name;
          if (/^Karriere \d+$/.test(sp.karriere?.name || '')) sp.karriere.name = name;
          this.app.botNeu?.();
          this.app.speichern();
        },
        zu: () => { sp.story.kampfname ||= true; this.app.speichern(); fertig(); },
      }));
    },

    // ---------- Planschrank ----------
    planschrank() { return (this.app.planschrankUi ||= new Planschrank(this.app)); },

    // Vor dem allerersten Blatt (ob über den Rundgang oder die Leiter) kommt die Namens-Walze
    async blattZeigen(n, { knopf } = {}) {
      const sp = this.app.spiel;
      if (n === 1 && sp.stufe === 1) await this.kampfnameWaehlen();
      return this.planschrank().blatt(n, storyKampf(n, sp).g, { geprueft: n < sp.stufe, ...(knopf ? { knopf } : {}) });
    },

    // Nach einem Story-Kampf: erster Sieg → Hilde stempelt GEPRÜFT, erste Niederlage auf einer Stufe → NACHARBEIT.
    // Liefert ein Promise, das beim Schließen des Blatts erfüllt wird (sonst undefined).
    storyBlattNachKampf(stufe, sieg, lohn) {
      if (!hatBlatt(stufe) || this.app.tutorial?.hildeStill) return;
      const sp = this.app.spiel;
      if (sieg && lohn?.wiederholung) return;
      if (!sieg) {
        if ((sp.story.nacharbeit ||= {})[stufe]) return;
        sp.story.nacharbeit[stufe] = true;
        this.app.speichern();
      }
      const g = this.kampf?.story?.g || storyKampf(stufe, sp).g;
      return this.planschrank().blatt(stufe, g, { nachKampf: { sieg }, knopf: 'Zum Bericht' });
    },

    // Aufstellung eines Story-Kampfs: dein Bot (so wie er heute fahren darf), Partner, ein oder zwei Gegner
    storyAufstellung(eigen) {
      const sp = this.app.spiel;
      const n = clamp(this.wahlStufe ?? sp.stufe, 1, sp.stufe);
      const sk = storyKampf(n, sp);
      this.setzeArena(sk.arena, false);
      this.gegnerDaten = sk.g;
      if (sk.bp) eigen.bp = clone(sk.bp);
      const liste = [
        eigen,
        ...sk.partner.map((p, i) => ({ bp: clone(p.bp), team: 0, pilot: p.pilot, seed: 900 + n + i * 31, daten: p })),
        ...sk.gegner.map((g, i) => ({ bp: clone(g.bp), team: 1, pilot: g.pilot, seed: 1234 + g.stufe + i * 97, daten: g })),
      ];
      return { teams: [1 + sk.partner.length, sk.gegner.length], stufe: n, liste, regel: sk.regel, story: sk };
    },

    // Regeln des Tages im Kampf: Transportschaden (Sektion angeschlagen). Die Funkstörung nimmt nur den Fahrassistenten
    // (schon beim Bauen in story.js) – Waffenmodus und Auto-Angriff bleiben, sonst wäre der Flipper chancenlos.
    regelAnwenden(regel) {
      if (!regel) return;
      if (regel.vorschaden && this.spieler?.zonen?.[regel.vorschaden.zone]) {
        const z = this.spieler.zonen[regel.vorschaden.zone];
        z.hp = z.max * regel.vorschaden.anteil;
      }
    },


    // Im Kampfbericht: Zuschlag, Prämie, Kapitel geschafft
    storyMeldung(lohn, sieg) {
      const sk = this.kampf?.story;
      if (!sk) return null;
      const st = lohn.story;
      const zeilen = [];
      const zeile = (sym, text, fp = 0, klasse = '') => el('div', { class: klasse }, icon(sym, 16), el('b', {}, text), fp ? el('span', { class: 'chip-info lohn-chip' }, icon('fp', 14), `+${fp}`) : null);
      if (st?.haerte) zeilen.push(zeile(sk.E?.icon || 'haken', `Herausforderung gemeistert: ${sk.E.titel}`, st.haerte));
      else if (sieg && sk.E && !lohn.wiederholung) zeilen.push(zeile(sk.E.icon, `Herausforderung gemeistert: ${sk.E.titel}`));
      else if (!sieg && sk.E) zeilen.push(zeile(sk.E.icon, `${sk.E.titel} – beim nächsten Versuch gilt dieselbe Regel.`, 0, 'grau'));
      if (st?.kuer) {
        const k = st.kuer;
        if (k.erfuellt && !k.schon) zeilen.push(zeile('pokal', `Prämie geholt: ${KUER[k.id].text}`, k.fp));
        else if (!k.erfuellt && !k.schon) zeilen.push(zeile('pokal', `Prämie verpasst: ${KUER[k.id].text} – beim Wiederholen noch zu holen.`, 0, 'grau'));
      } else if (!sieg && sk.kuer && !this.app.spiel.story.kuer[sk.n]) zeilen.push(zeile('pokal', `Prämie offen: ${KUER[sk.kuer].text}`, 0, 'grau'));
      if (sieg && !lohn.wiederholung && sk.boss && sk.n <= STORY_ENDE) {
        zeilen.push(sk.n === STORY_ENDE
          ? zeile('helm', 'Weltmeister! Die Story ist durch – die Ruhmeshalle wartet.', 0, 'gross')
          : zeile('story', `Kapitel ${sk.kap.nr} geschafft: ${sk.kap.name}. Weiter mit ${KAPITEL[sk.kap.nr].name}.`, 0, 'gross'));
      }
      if (sieg && !lohn.wiederholung && sk.rivale) zeilen.push(zeile('flagge', 'Vinz Vollgas geschlagen. Er kommt wieder – mit mehr Motor.', 0, 'grau'));
      return zeilen.length ? el('div', { class: 'story-meldung' }, ...zeilen) : null;
    },

    // ---------- Arenamodus: freies Duell ----------
    zeigeFrei(box) {
      const sp = this.app.spiel;
      const f = sp.frei;
      const max = this.freiMax();
      f.stufe = clamp(f.stufe || 1, 1, max);
      this.setzeArena(ARENEN[f.arena] ? f.arena : 'werkhalle', false);
      const n = f.stufe;
      const g = this.gegnerDaten = gegnerFuerStufe(n, f.variante || 0);
      const kosten = energieKosten(sp.konfig), grenze = f.energie ?? Infinity;
      const bereit = kosten <= grenze;
      const merken = () => { this.app.speichern(); this.zeigeSetup(); };
      const setze = (v) => { f.stufe = clamp(v, 1, max); f.variante = 0; merken(); };

      const wahl = el('div', { class: 'frei-wahl' },
        el('span', { class: 'mehr-label' }, icon('pilot', 16), 'Gegner'),
        el('button', { class: 'ghost klein', disabled: n <= 1, onclick: () => setze(n - 10) }, '−10'),
        el('button', { class: 'ghost klein', disabled: n <= 1, onclick: () => setze(n - 1) }, '−'),
        el('input', { class: 'frei-zahl', type: 'number', min: 1, max, value: n, 'aria-label': 'Gegnerstufe', onchange: (e) => setze(+e.target.value || 1) }),
        el('button', { class: 'ghost klein', disabled: n >= max, onclick: () => setze(n + 1) }, '+'),
        el('button', { class: 'ghost klein', disabled: n >= max, onclick: () => setze(n + 10) }, '+10'),
        el('button', { class: `chip-knopf ${f.variante ? 'gewaehlt' : ''}`, title: 'Ein anderer Bot derselben Stärke – Variante 0 ist der Gegner der Karriereleiter', onclick: () => { f.variante = ((f.variante || 0) + 1) % 8; merken(); } }, icon('nochmal', 14), f.variante ? `Bauweise ${f.variante + 1}` : 'Andere Bauweise'));
      const bosse = el('div', { class: 'frei-bosse' }, el('small', {}, 'Bosse:'),
        ...Array.from({ length: Math.floor(max / 10) }, (_, i) => (i + 1) * 10).map((b) => el('button', { class: `chip-knopf klein ${b === n ? 'gewaehlt' : ''}`, title: gegnerFuerStufe(b).name, onclick: () => setze(b) }, icon('boss', 12), `${b}`)));
      const arenen = el('div', { class: 'arena-wahl' }, ...Object.entries(ARENEN).map(([id, a]) => el('button', {
        class: `chip-knopf ${this.arenaId === id ? 'gewaehlt' : ''}`, title: a.info, onclick: () => { f.arena = id; merken(); },
      }, icon(id, 16), a.name)));

      box.append(el('div', { class: 'setup frei plakat' },
        this.modusTabs(),
        el('div', { class: 'setup-kopf' },
          el('h2', {}, icon('arena', 22), 'Freies Duell', info('Alles frei: Bau in der Garage, was du willst, und tritt gegen jede Stufe der Karriereleiter an. Keine Forschungspunkte, keine Aufträge – nur ausprobieren.', { titel: 'Freies Duell' })),
          el('span', { class: 'feld-label' }, 'Arena'),
          arenen),
        wahl,
        bosse,
        el('div', { class: 'duell buehne' },
          this.duellKarte('spieler', sp.aussehen.name, sp.konfig, this.app.bp, [el('span', { class: `chip-info ${bereit ? '' : 'schwach'}`, title: 'Verbaute Energie des Arena-Bots' }, icon('energie', 14), `${kosten}${grenze < Infinity ? ` / ${grenze}` : ''}`)]),
          this.duellMitte('VS', this.app.kennzahlen.werte, kennzahlen(g.bp, g.konfig).werte),
          this.duellKarte(`gegner ${g.boss ? 'boss' : ''}`, g.name, g.konfig, g.bp, [el('span', { class: 'chip-info' }, icon(g.boss ? 'boss' : 'pilot', 14), `Stufe ${n}`), ...this.gegnerChips(g, n, false)])),
        bereit ? null : el('p', { class: 'fehler' }, `Dein Arena-Bot braucht ${kosten} Energie – eingestellt sind höchstens ${grenze}. In der Garage umbauen oder die Grenze lockern.`),
        el('div', { class: 'knopfreihe' },
          el('button', { class: 'primaer gross', disabled: !bereit, onclick: () => { this.kampfArt = 'frei'; this.start(); } }, icon('start', 16), 'Kampf'),
          el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Arena-Bot bauen')),
        el('details', { class: 'steuer-klappe' }, el('summary', {}, icon('angriff', 14), 'Alle Werte'),
          wertNetz(this.app.kennzahlen.werte, kennzahlen(g.bp, g.konfig).werte),
          gegnerSchwaechen(g.konfig, g.bp, this.app.spiel.konfig.waffe)),
        this.steuerKlappe()));
    },
  };
}
