// Forschung als technische Zeichnung: Waffen als Tabelle (Art × Ausbaustufe), die übrigen Zweige als Leitungen.
// Was ein Feld bringt, steht im Datenblatt unter der Zeichnung: Überfahren (oder antippen) zeigt es, ein Klick auf das
// schon gezeigte Feld oder der gelbe Knopf erforscht es.
import { KNOTEN as ALLE_KNOTEN, ZWEIGE, knotenById, erforschbar, schaltetFrei, energieBudget, TUNING, tuningKosten, turnierBau } from './forschung.js';

// In der Turnierforschung gibt die Klasse die Energie vor – die Energie-Stufen bringen dort nichts und fehlen deshalb
const knoten = () => ALLE_KNOTEN.filter((k) => !(turnierBau.forschung && k.energie));
import { WAFFEN, WAFFEN_STUFEN, SLOTS } from './module.js';
import { ausbauInhalt } from './ausbauTipp.js';
import { el, info } from './ui.js';
import { icon } from './icons.js';
import { explosionsZeichnung } from './explosion.js';

// Wo am Bot setzt die Hinweislinie eines Zweigs an, und auf welcher Seite der Zeichnung steht er?
// Die Reihenfolge hier ist die Nummerierung der Ballons: links von oben nach unten, dann rechts
const ZWEIG_ANKER = { waffen: ['waffe', 'links'], panzerung: ['deckel', 'links'], chassis: ['front', 'links'], antrieb: ['rechts', 'rechts'], energie: ['akku', 'rechts'] };

const ZWEIG_ICON = { waffen: 'waffe', panzerung: 'material', antrieb: 'antrieb', chassis: 'chassis', energie: 'energie' };
const ZWEIG_KURZ = { chassis: 'Chassis', energie: 'Energie' };
const TUNING_ICON = { panzer: 'material', waffe: 'angriff', antrieb: 'tempo', praezision: 'krit' };
const ROEMISCH = ['', 'I', 'II', 'III', 'IV', 'V'];

// Familie eines Knotens: die Id ohne Stufennummer (speed1, speed2 → speed)
const familie = (id) => id.replace(/\d+$/, '');

// Baum eines Zweigs: Jeder Knoten hängt unter einer Voraussetzung aus demselben Zweig, bevorzugt aus seiner eigenen Familie.
function strangBaum(alle) {
  const ids = new Set(alle.map((k) => k.id));
  const eltern = new Map();
  for (const k of alle) {
    const drin = k.braucht.filter((b) => ids.has(b));
    const p = drin.find((b) => familie(b) === familie(k.id)) || drin[0];
    if (p) eltern.set(k.id, p);
  }
  return { wurzeln: alle.filter((k) => !eltern.has(k.id)), kinder: (id) => alle.filter((k) => eltern.get(k.id) === id), eltern };
}

export class ForschungsAnsicht {
  constructor(app) {
    this.app = app;
    this.box = document.getElementById('view-forschung');
  }

  // 0 = erforscht, 1 = erforschbar, 2 = gesperrt
  rang(k) {
    const e = this.app.spiel.erforscht;
    return e.has(k.id) ? 0 : erforschbar(k, e) ? 1 : 2;
  }

  // Lange Ketten einklappen: Von einer Reihe erledigter Knoten bleibt nur der letzte stehen, von einer Reihe gesperrter
  // nur der nächste. Der Rest liegt hinter einer Falte, die sich merkt, ob sie offen ist. Knoten mit Abzweig bleiben immer da.
  falten(teile, schluessel, beiWechsel) {
    this.falteOffen ??= new Set();
    const aus = [];
    const falte = (liste, art, text) => {
      const id = `${schluessel}:${art}`;
      const d = el('details', { class: `strang-falte ${art}` }, el('summary', {}, icon(art === 'fertig' ? 'haken' : 'schloss', 12), text), ...liste.flatMap((t) => t.els));
      d.open = this.falteOffen.has(id);
      d.addEventListener('toggle', () => { if (d.open) this.falteOffen.add(id); else this.falteOffen.delete(id); beiWechsel(); });
      return d;
    };
    for (let i = 0; i < teile.length;) {
      const t = teile[i];
      let j = i;
      while (j < teile.length && teile[j].rang === t.rang && teile[j].glatt) j++;
      const lauf = teile.slice(i, j);
      if (t.rang === 0 && lauf.length >= 4) {
        // alle bis auf den letzten erledigten weg
        aus.push(falte(lauf.slice(0, -1), 'fertig', `${lauf.length - 1} erforscht`), ...lauf[lauf.length - 1].els);
        i = j;
      } else if (t.rang === 2 && lauf.length >= 4) {
        // den nächsten gesperrten als Ausblick zeigen, der Rest wartet
        aus.push(...lauf[0].els, falte(lauf.slice(1), 'gesperrt', `${lauf.length - 1} weitere`));
        i = j;
      } else {
        aus.push(...t.els);
        i++;
      }
    }
    return aus;
  }

  // ---------- Datenblatt ----------
  // Ereignisse eines Felds. Mit der Maus zeigt schon das Überfahren, was es bringt – ein Klick erforscht dann sofort.
  // Auf dem Handy gibt es kein Überfahren: Der erste Tipp zeigt, erst der zweite (oder der gelbe Knopf) gibt Punkte aus.
  anwahl(id) {
    return {
      type: 'button', 'data-anwahl': id,
      onpointerenter: (e) => { if (e.pointerType === 'mouse') this.zeigeDatenblatt(id); },
      onpointerdown: () => { this.schonGezeigt = this.gezeigt === id; },
      onfocus: () => this.zeigeDatenblatt(id),
      onclick: (e) => {
        // Tastatur und Controller klicken ohne Zeiger: Dort zählt, ob das Feld schon im Datenblatt steht
        const bereit = e.detail === 0 ? this.gezeigt === id : this.schonGezeigt;
        this.zeigeDatenblatt(id);
        if (bereit) this.kaufe(id);
      },
    };
  }

  kaufe(id) {
    if (id.startsWith('tuning:')) return this.verfeinere(id.slice(7));
    const k = knotenById.get(id);
    if (k) this.erforsche(k);
  }

  // Was zuerst im Datenblatt steht: das zuletzt gezeigte Feld, sonst das billigste, das man bezahlen kann (sonst das nächste Ziel)
  startAnwahl() {
    if (this.gezeigt && this.box.querySelector(`[data-anwahl="${this.gezeigt}"]`)) return this.gezeigt;
    const offen = knoten().filter((k) => this.rang(k) === 1).sort((a, b) => a.kosten - b.kosten);
    return offen[0]?.id || 'tuning:panzer';
  }

  // Aus der Garage: Klick auf ein gesperrtes Teil springt hierher und zeigt es
  zeigeKnoten(id) {
    this.gezeigt = id;
    this.app.zeigeTab('forschung');
    const feld = this.box.querySelector(`[data-anwahl="${id}"]`);
    if (feld?.closest('details')) feld.closest('details').open = true;
    feld?.scrollIntoView({ block: 'center' });
  }

  zeigeDatenblatt(id) {
    const box = this.datenblatt, sp = this.app.spiel;
    if (!box) return;
    this.gezeigt = id;
    for (const b of this.box.querySelectorAll('[data-anwahl]')) b.classList.toggle('gezeigt', b.dataset.anwahl === id);
    const wert = (symbol, name, vorher, nachher) => el('div', { class: 'fd-wert' }, icon(symbol, 16), el('span', {}, name), el('b', {}, vorher), el('i', {}, '→'), el('b', { class: 'neu' }, nachher));
    let titel, zweig, bildEl, inhalt = [], kosten = 0, zustand = 1, fehlt = [];
    if (id.startsWith('tuning:')) {
      const art = id.slice(7), t = TUNING[art], stufe = sp.tuning[art] || 0;
      titel = t.name; zweig = `Feinschliff · Stufe ${stufe + 1}`; kosten = tuningKosten(stufe);
      bildEl = icon(TUNING_ICON[art], 44);
      inhalt = [el('p', { class: 'at-info' }, `${t.info}.`), wert(TUNING_ICON[art], t.name.replace('Feinschliff ', ''), `+${Math.round(t.pro * stufe * 100)} %`, `+${Math.round(t.pro * (stufe + 1) * 100)} %`)];
    } else {
      const start = id.startsWith('start:') ? id.slice(6) : null, k = start ? null : knotenById.get(id);
      if (!start && !k) return;
      titel = start ? `${WAFFEN[start].name} I` : k.name;
      zweig = start ? ZWEIGE.waffen : ZWEIGE[k.zweig];
      zustand = start ? 0 : this.rang(k); kosten = k?.kosten || 0;
      fehlt = (k?.braucht || []).filter((b) => !sp.erforscht.has(b)).map((b) => knotenById.get(b)?.name || b);
      // Zu welchem Teil gehört der Knoten? Dann kommen Bild und Wirkung aus der Garage – gerechnet am eigenen Bot
      let teil = null;
      for (const [slot, def] of Object.entries(SLOTS)) {
        if (teil || slot === 'heckwaffe') continue;
        const oid = Object.keys(def.optionen).find((o) => (start ? slot === 'waffe' && o === `${start}1` : def.optionen[o].frei === id));
        if (oid) teil = [slot, oid];
      }
      if (teil) {
        const [slot, oid] = teil;
        bildEl = this.app.garage.optBildEl(slot, oid, slot === 'waffe' ? SLOTS.waffe.optionen[oid].typ : slot);
        // Kopf und Schloss stehen schon im Datenblatt, die langen Synergien bleiben der Garage
        inhalt = ausbauInhalt(this.app, slot, oid).slice(1);
        // (die Stufenkurve auch: Sie zeigt nur den Faktor auf den Grundschaden und fällt, obwohl die Waffe stärker wird)
        for (const art of ['at-kurve', 'at-syn']) {
          const i = inhalt.findIndex((e) => e.classList.contains(art));
          if (i > 0) inhalt.splice(i - 1, 2);
        }
      } else if (k?.energie) {
        const jetzt = energieBudget(sp.erforscht);
        bildEl = icon('energie', 44);
        inhalt = [el('p', { class: 'at-info' }, 'Mehr Energie heißt: mehr und bessere Teile am selben Bot.'), zustand === 0 ? null : wert('energie', 'Energie-Budget', `${jetzt}`, `${jetzt + k.energie}`)];
      } else {
        bildEl = icon(ZWEIG_ICON[k?.zweig] || 'forschung', 44);
        inhalt = schaltetFrei(id).map((t) => el('p', { class: 'at-info' }, t));
      }
    }
    const reicht = sp.fp >= kosten;
    const fuss = zustand === 0
      ? el('div', { class: 'fd-stand fertig' }, icon('haken', 16), id.startsWith('start:') ? 'Von Anfang an dabei' : 'Erforscht')
      : zustand === 2
        ? el('div', { class: 'fd-stand' }, icon('schloss', 16), el('span', {}, 'Braucht zuerst: ', el('b', {}, fehlt.join(', '))))
        : reicht
          ? el('button', { class: 'fd-kauf', type: 'button', onclick: () => this.kaufe(id) }, 'Erforschen', el('span', {}, icon('fp', 16), `${kosten}`))
          : el('div', { class: 'fd-stand' }, icon('fp', 16), el('span', {}, `Kostet ${kosten} – dir fehlen noch `, el('b', {}, `${kosten - sp.fp} FP`)));
    box.className = `f-datenblatt ${['fertig', reicht ? 'leistbar' : 'zu-teuer', 'gesperrt'][zustand]}`;
    box.replaceChildren(
      el('div', { class: 'fd-kopf' }, el('span', { class: 'fd-bild' }, bildEl), el('div', {}, el('small', {}, zweig), el('h3', {}, titel))),
      el('div', { class: 'fd-inhalt' }, ...inhalt.filter(Boolean)), fuss);
  }

  // Kurzfassung für die Striche der Energieleiste
  tipp(k) {
    const sp = this.app.spiel, r = this.rang(k);
    const fehlt = k.braucht.filter((b) => !sp.erforscht.has(b)).map((b) => knotenById.get(b)?.name || b);
    return [k.name, r === 0 ? 'Erforscht' : `${k.kosten} FP`, schaltetFrei(k.id).join('\n'), fehlt.length ? `Braucht: ${fehlt.join(', ')}` : '', r === 1 && sp.fp < k.kosten ? `Noch ${k.kosten - sp.fp} FP` : ''].filter(Boolean).join('\n');
  }

  zeigen() {
    const sp = this.app.spiel;
    const erforscht = sp.erforscht;
    this.box.innerHTML = '';
    const klasse = (k) => { const r = this.rang(k); return `${['fertig', 'offen', 'gesperrt'][r]} ${r === 1 && sp.fp >= k.kosten ? 'leistbar' : ''}`; };

    // Voraussetzungen, die nicht schon durch die Lage im Strang klar sind – mit Haken, sobald erforscht
    const auch = (k, ohne, zweig) => {
      const extra = k.braucht.filter((b) => b !== ohne && knotenById.has(b));
      if (this.rang(k) === 0 || !extra.length) return null;
      return el('div', { class: 'f-auch' }, el('small', {}, 'braucht'), ...extra.map((b) => {
        const n = knotenById.get(b), ok = erforscht.has(b);
        return el('span', { class: ok ? 'ok' : '' }, icon(ok ? 'haken' : 'schloss', 11), n.name, n.zweig !== zweig ? el('small', {}, ` · ${ZWEIG_KURZ[n.zweig] || ZWEIGE[n.zweig]}`) : null);
      }));
    };
    const knopf = (k, symbol) => {
      const r = this.rang(k);
      return el('button', { class: `f-knoten ${klasse(k)}`, ...this.anwahl(k.id) },
        icon(r === 0 ? 'haken' : r === 2 ? 'schloss' : symbol, 18), el('b', {}, k.name), r === 0 ? null : el('span', { class: 'kosten fp' }, `${k.kosten}`));
    };

    // Waffen: eine Zeile je Waffenart, fünf Felder für die Ausbaustufen
    const waffenZeilen = Object.entries(WAFFEN).filter(([typ]) => typ !== 'keine').map(([typ, w]) => {
      const felder = Array.from({ length: WAFFEN_STUFEN }, (_, i) => {
        const st = i + 1, k = knotenById.get(`${typ}${st}`);
        if (!k) return el('button', { class: 'feld fertig', ...this.anwahl(`start:${typ}`) }, el('b', {}, ROEMISCH[st]));
        return el('button', { class: `feld ${klasse(k)}`, ...this.anwahl(k.id) },
          el('b', {}, ROEMISCH[st]), this.rang(k) === 0 ? null : el('small', {}, k.kosten));
      });
      return el('div', { class: 'waffen-zeile' }, icon(typ, 20), el('span', {}, w.name), ...felder);
    });
    const waffen = el('section', { class: 'blatt waffen-blatt', 'data-zweig': 'waffen' },
      el('h4', {}, icon('waffe', 18), 'Waffen', el('small', {}, `${knoten().filter((k) => k.zweig === 'waffen' && erforscht.has(k.id)).length}/${knoten().filter((k) => k.zweig === 'waffen').length}`)),
      el('div', { class: 'waffen-tabelle' }, ...waffenZeilen),
      // Waffenarten, die auf einer anderen Waffe aufbauen
      ...knoten().filter((k) => k.zweig === 'waffen' && this.rang(k) !== 0 && k.braucht.some((b) => familie(b) !== familie(k.id)))
        .map((k) => el('div', { class: 'f-auch waffen-hinweis' }, el('b', {}, k.name), el('small', {}, 'braucht'), ...k.braucht.map((b) => {
          const ok = erforscht.has(b);
          return el('span', { class: ok ? 'ok' : '' }, icon(ok ? 'haken' : 'schloss', 11), knotenById.get(b)?.name || b);
        }))));

    // Hinweislinien neu ziehen, wenn eine Falte auf- oder zuklappt (zeichne entsteht erst weiter unten)
    let zeichne = () => {};
    const zeichneNeu = () => requestAnimationFrame(() => zeichne());
    const spalten = Object.entries(ZWEIGE).filter(([zweig]) => zweig !== 'waffen').map(([zweig, titel]) => {
      const alle = knoten().filter((k) => k.zweig === zweig);
      const { wurzeln, kinder, eltern } = strangBaum(alle);
      // Ein Strang folgt seiner Familie (Stufe I, II, III …); andere Knoten, die darauf aufbauen, zweigen eingerückt direkt darunter ab
      const strang = (start) => {
        const teile = [];
        for (let k = start; k;) {
          const stueck = el('div', { class: `rohr-stueck ${klasse(k)}` }, knopf(k, ZWEIG_ICON[zweig]), auch(k, eltern.get(k.id), zweig));
          const ks = kinder(k.id), weiter = ks.find((c) => familie(c.id) === familie(k.id));
          const ab = ks.filter((c) => c !== weiter).map((c) => el('div', { class: `abzweig ${this.rang(k) === 0 ? 'fertig' : ''}` }, strang(c)));
          teile.push({ k, rang: this.rang(k), els: [stueck, ...ab], glatt: !ab.length });
          k = weiter;
        }
        // Eine glatte Kette ohne Abzweige (Fahrwerk I–IV, Energie +10 …) wird zur Feldreihe wie bei den Waffen:
        // ein Feld je Stufe statt einer Zeile je Stufe. Name, Preis und Wirkung stehen im Tooltip.
        if (teile.length >= 2 && teile.every((t) => t.glatt)) {
          const namen = teile.map((t) => t.k.name);
          let vorn = namen[0];
          for (const n of namen) while (!n.startsWith(vorn)) vorn = vorn.slice(0, -1);
          vorn = vorn.slice(0, vorn.lastIndexOf(' ') + 1); // nur ganze Wörter
          const titel = vorn.replace(/[:\s]+$/, '') || namen[0];
          const kurz = (name, i) => {
            const rest = name.slice(vorn.length).trim();
            if (rest && rest.length <= 3) return rest;
            return rest.match(/\b(I|II|III|IV|V)$/)?.[1] || ROEMISCH[i + 1] || `${i + 1}`;
          };
          const kopf = el('div', { class: 'kette-kopf' }, icon(ZWEIG_ICON[zweig], 18), el('span', {}, titel), el('small', {}, `${teile.filter((t) => t.rang === 0).length}/${teile.length}`));
          // Sehr lange Ketten (Energie mit 25 Stufen) als Ladeanzeige: ein Strich je Stufe, dazu ein Knopf für die nächste
          if (teile.length > 8) {
            const n = teile.findIndex((t) => t.rang !== 0), naechst = teile[n];
            const plus = teile.reduce((s, t) => s + (t.rang === 0 ? t.k.energie || 0 : 0), 0);
            return el('div', { class: 'kette leiste' }, kopf,
              el('div', { class: 'leiste-balken' }, ...teile.map((t, i) => el('span', { class: `seg ${['fertig', 'offen', 'gesperrt'][t.rang]} ${i === n ? 'naechst' : ''}`, title: this.tipp(t.k) }))),
              naechst
                ? el('button', { class: `f-knoten leiste-knopf ${klasse(naechst.k)}`, ...this.anwahl(naechst.k.id) },
                  icon(naechst.rang === 2 ? 'schloss' : ZWEIG_ICON[zweig], 18), el('b', {}, naechst.k.name), el('small', {}, `Stufe ${n + 1}`), el('span', { class: 'kosten fp' }, `${naechst.k.kosten}`))
                : el('div', { class: 'leiste-voll' }, icon('haken', 14), plus ? `voll ausgebaut · +${plus}` : 'voll ausgebaut'));
          }
          return el('div', { class: `kette ${teile.length > 6 ? 'lang' : ''}` }, kopf,
            el('div', { class: 'kette-felder' }, ...teile.map((t, i) => el('button', {
              class: `feld ${klasse(t.k)}`, ...this.anwahl(t.k.id),
            }, el('b', {}, kurz(t.k.name, i)), t.rang === 0 ? null : el('small', {}, t.k.kosten)))));
        }
        return el('div', { class: 'strang' }, ...this.falten(teile, `${zweig}:${start.id}`, zeichneNeu));
      };
      return [zweig, el('section', { class: 'blatt zweig', 'data-zweig': zweig },
        el('h4', {}, icon(ZWEIG_ICON[zweig], 18), ZWEIG_KURZ[zweig] || titel, el('small', {}, `${alle.filter((k) => erforscht.has(k.id)).length}/${alle.length}`)),
        ...wurzeln.map(strang))];
    });
    const zweig = Object.fromEntries(spalten);
    const feinschliff = el('section', { class: 'blatt feinschliff', 'data-zweig': 'feinschliff' },
      el('h4', {}, icon('uebersetzung', 18), 'Feinschliff', el('small', {}, 'unbegrenzt')),
      el('div', { class: 'feinschliff-karten' }, ...Object.entries(TUNING).map(([art, t]) => {
        const stufe = sp.tuning[art] || 0;
        const kosten = tuningKosten(stufe);
        const leistbar = sp.fp >= kosten;
        return el('button', { class: `f-knoten gross offen ${leistbar ? 'leistbar' : ''}`, ...this.anwahl(`tuning:${art}`) },
          icon(TUNING_ICON[art], 22),
          el('span', { class: 'g-text' }, el('small', {}, `Stufe ${stufe}`), el('b', {}, `${t.name.replace('Feinschliff ', '')} +${Math.round(t.pro * stufe * 100)} %`)),
          el('span', { class: 'kosten fp' }, `${kosten}`));
      })));
    // Explosionszeichnung des eigenen Bots in der Mitte; jeder Zweig hängt mit einer Hinweislinie an seiner Sektion
    const { bild, anker } = explosionsZeichnung();
    const drin = knoten().filter((k) => this.rang(k) === 1 && sp.fp >= k.kosten).length;
    const linien = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    linien.setAttribute('class', 'explosion-linien');
    this.datenblatt = el('aside', { class: 'f-datenblatt', 'aria-live': 'polite' });
    const mitte = el('div', { class: 'explosion-mitte' },
      el('div', { class: 'explosion-bot' }, bild),
      this.datenblatt);
    const plan = el('div', { class: 'explosion' },
      // Panzerung steht links unter den Waffen: so sind beide Spalten etwa gleich lang
      el('div', { class: 'explosion-spalte' }, waffen, zweig.panzerung, zweig.chassis),
      mitte,
      el('div', { class: 'explosion-spalte' }, zweig.antrieb, zweig.energie),
      feinschliff,
      linien);
    this.box.append(
      el('div', { class: 'forschung-kopf' }, el('h2', {}, turnierBau.forschung ? `Turnierforschung · ${sp.aussehen.name}` : 'Forschung', turnierBau.forschung ? info(['Im Turnier mit Forschung hat jeder Spieler seine eigene Forschung. Die Punkte gibt es für die Kämpfe im Turnier – für Siege mehr. Die Energie gibt die Klasse vor.', 'Die Story-Forschung bleibt davon unberührt.'], { titel: 'Turnierforschung' }) : info(['Explosionszeichnung: Jeder Zweig entwickelt eine Sektion deines Bots weiter. Forschungspunkte gibt es für jeden Kampf, für Siege mehr, für Bosse dreifach.', 'Gelb umrandet: Das kannst du jetzt bezahlen. Was es bringt, steht im Datenblatt unter der Zeichnung.', 'Lange Ketten sind eingeklappt – ein Klick auf „weitere“ zeigt sie ganz.'], { titel: 'Forschung' })),
        el('div', { class: 'q-summe' },
          el('span', {}, el('b', {}, `${knoten().filter((k) => erforscht.has(k.id)).length}/${knoten().length}`), el('small', {}, 'erforscht')),
          el('span', { title: 'Energie-Budget für die Garage' }, el('b', {}, `${energieBudget(erforscht)}`), el('small', {}, 'Energie')),
          el('span', { class: drin ? 'lockt' : '', title: 'So viel kannst du mit deinen Punkten sofort erforschen' }, el('b', {}, `${drin}`), el('small', {}, 'jetzt möglich')))),
      plan,
      el('div', { class: 'schriftfeld' }, el('span', {}, 'ROBOTER KAMPF ARENA'), el('span', {}, 'Blatt 1 / 1'), el('span', {}, 'Explosionszeichnung'), el('span', {}, `Stand: Stufe ${sp.stufe}`)));
    // Hinweislinien zeichnen, sobald alles seinen Platz hat – und neu, wenn sich die Größe ändert
    zeichne = () => {
      if (!plan.isConnected) return;
      const R = plan.getBoundingClientRect(), B = bild.getBoundingClientRect();
      if (!B.width) return;
      linien.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
      linien.replaceChildren();
      const ns = 'http://www.w3.org/2000/svg';
      const neu = (name, attrs) => { const e = document.createElementNS(ns, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); linien.append(e); return e; };
      let nr = 0;
      for (const [id, [zone, seite]] of Object.entries(ZWEIG_ANKER)) {
        const ziel = plan.querySelector(`[data-zweig="${id}"]`), a = anker[zone] || anker.deckel;
        if (!ziel || !a) continue;
        nr++;
        const Z = ziel.getBoundingClientRect();
        const x0 = B.left - R.left + a[0] * B.width, y0 = B.top - R.top + a[1] * B.height;
        const x1 = seite === 'links' ? Z.right - R.left : Z.left - R.left;
        const y1 = Z.top - R.top + 24;
        // Knick wie bei einer Hinweislinie: erst schräg vom Teil in den Steg neben der Spalte, dann senkrecht im Steg zum Blatt.
        // So läuft auch die Linie zu einem Blatt weit unten nie quer über das Datenblatt. Je Linie ein eigener Abstand.
        const spur = 14 + (nr % 3) * 9, kx = x1 + (seite === 'links' ? spur : -spur);
        const ky = Math.min(y1, y0 + Math.abs(kx - x0) * 0.45), knick = [kx, y1];
        neu('polyline', { points: `${x0},${y0} ${kx},${ky} ${kx},${y1} ${x1},${y1}`, class: 'linie' });
        neu('circle', { cx: x0, cy: y0, r: 3.5, class: 'punkt' });
        neu('circle', { cx: knick[0], cy: knick[1], r: 10, class: 'ballon' });
        neu('text', { x: knick[0], y: knick[1] + 3.5, class: 'nummer' }).textContent = nr;
      }
    };
    this.zeigeDatenblatt(this.startAnwahl());
    bild.addEventListener('load', zeichne);
    requestAnimationFrame(zeichne);
    this.beobachter?.disconnect();
    this.beobachter = new ResizeObserver(zeichne);
    this.beobachter.observe(plan);
  }

  verfeinere(art) {
    const sp = this.app.spiel;
    const kosten = tuningKosten(sp.tuning[art] || 0);
    if (sp.fp < kosten) return;
    sp.fp -= kosten;
    sp.tuning[art] = (sp.tuning[art] || 0) + 1;
    this.app.botNeu();
    this.zeigen();
  }

  erforsche(k) {
    const sp = this.app.spiel;
    if (sp.fp < k.kosten || !erforschbar(k, sp.erforscht)) return;
    sp.fp -= k.kosten;
    sp.erforscht.add(k.id);
    this.app.speichern();
    this.app.questMelden(this.app.questsPruefen());
    // Gleich die nächste Stufe derselben Familie vorschlagen – meistens will man weiter
    this.gezeigt = knoten().find((n) => n.braucht.includes(k.id) && familie(n.id) === familie(k.id))?.id || k.id;
    this.zeigen();
    this.box.querySelector(`[data-anwahl="${k.id}"]`)?.classList.add('frisch');
  }
}
