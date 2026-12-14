// Katalog: Conrad-Teile, Normteile, Materialien und Eintragen neuer Teile mit Plausibilitätscheck.
import { KATEGORIEN, MATERIALIEN, NORMTEILE, QUELLE_BEISPIEL } from './data.js';
import { pruefePlausibel } from './model.js';
import { el, fmt, euro } from './ui.js';

// Felder pro Kategorie: [schlüssel, beschriftung, einheit]
const SPEC_FELDER = {
  antriebsmotor: [['spannung', 'Nennspannung', 'V'], ['drehzahl', 'Abtriebsdrehzahl', 'U/min'], ['moment', 'Anhaltemoment', 'Nm'], ['strom', 'Nennstrom', 'A']],
  rad: [['durchmesser', 'Durchmesser', 'mm'], ['breite', 'Breite', 'mm'], ['grip', 'Haftbeiwert', 'μ']],
  waffenmotor: [['kv', 'kV-Wert', 'U/min/V'], ['leistung', 'Max. Leistung', 'W'], ['strom', 'Max. Strom', 'A']],
  servo: [['moment', 'Stellmoment', 'Nm'], ['stellzeit', 'Stellzeit pro 60°', 's'], ['strom', 'Max. Strom', 'A']],
  stellmotor: [['spannung', 'Nennspannung', 'V'], ['drehzahl', 'Abtriebsdrehzahl', 'U/min'], ['moment', 'Anhaltemoment', 'Nm'], ['strom', 'Nennstrom', 'A']],
  pneumatik: [['kraft', 'Zylinderkraft', 'N'], ['hebel', 'Hebelarm am Gelenk', 'mm'], ['verbrauch', 'Gasverbrauch pro Schuss', '']],
  gastank: [['schuesse', 'Schuss pro Füllung', '']],
  regler: [['strom', 'Dauerstrom', 'A']],
  akku: [['zellen', 'Zellen', 'S'], ['kapazitaet', 'Kapazität', 'mAh'], ['c', 'Entladerate', 'C']],
  empfaenger: [['kanaele', 'Kanäle', '']],
  schalter: [],
};

function specText(k) {
  const s = k.specs || {};
  switch (k.kat) {
    case 'antriebsmotor': return `${s.spannung} V · ${s.drehzahl} U/min · ${s.moment} Nm${s.buerstenlos ? ' · bürstenlos' : ''}`;
    case 'rad': return `Ø${s.durchmesser} × ${s.breite} mm · μ ${s.grip}`;
    case 'waffenmotor': return `${s.kv} kV · ${s.leistung} W · ${s.strom} A`;
    case 'regler': return `${s.typ === 'doppel' ? '2 × ' : ''}${s.strom} A · ${s.typ === 'doppel' ? 'bürstenbehaftet' : 'bürstenlos'}`;
    case 'akku': return `${s.zellen}S · ${s.kapazitaet} mAh · ${s.c}C · ${fmt(s.kapazitaet / 1000 * s.zellen * 3.7, 1)} Wh`;
    case 'empfaenger': return `${s.kanaele} Kanäle`;
    case 'servo': return `${s.moment} Nm · ${s.stellzeit} s/60°`;
    case 'stellmotor': return `${s.spannung} V · ${s.drehzahl} U/min · ${s.moment} Nm${s.buerstenlos ? ' · bürstenlos' : ''}`;
    case 'pneumatik': return `${s.kraft} N · Hebel ${s.hebel} mm`;
    case 'gastank': return `${s.schuesse} Schuss`;
    default: return '';
  }
}

export class KatalogAnsicht {
  constructor(app) {
    this.app = app;
    this.box = document.getElementById('katalog');
    this.neuKat = 'antriebsmotor';
  }

  zeigen() {
    const b = this.box;
    b.innerHTML = '';
    const nachKat = {};
    for (const k of this.app.kat.values()) (nachKat[k.kat] ||= []).push(k);
    b.append(
      el('div', { class: 'katalog-kopf' },
        el('h2', {}, 'Teilekatalog'),
        el('p', { class: 'hinweis' }, 'Zukaufteile kommen ausschließlich aus dem Conrad-Sortiment. Die Grundauswahl sind plausible Beispieldaten. Fehlt dir ein Teil, trag es selbst ein – jedes neue Teil läuft durch einen Physik-Plausibilitätscheck.')),
      el('div', { class: 'katalog-spalten' },
        el('div', {},
          ...Object.entries(KATEGORIEN).map(([id, name]) => el('section', { class: 'kat-gruppe' },
            el('h4', {}, name),
            el('table', { class: 'tabelle' },
              el('tr', {}, el('th', {}, 'Teil'), el('th', {}, 'Kennwerte'), el('th', {}, 'Masse'), el('th', {}, 'Preis'), el('th', {})),
              ...(nachKat[id] || []).map((k) => el('tr', {},
                el('td', {}, k.name, el('br'), el('small', { class: 'hinweis' }, k.link ? el('a', { href: k.link, target: '_blank', rel: 'noopener' }, k.quelle || 'Conrad') : (k.quelle || QUELLE_BEISPIEL))),
                el('td', {}, specText(k)),
                el('td', {}, `${fmt(k.masse)} g`),
                el('td', {}, euro(k.preis)),
                el('td', {}, k.eigen ? el('button', { class: 'ghost klein', onclick: () => this.loeschen(k.id) }, 'Entfernen') : null))))))),
        el('div', {},
          this.formular(),
          el('section', { class: 'kat-gruppe' }, el('h4', {}, 'Normteile (automatisch)'),
            el('table', { class: 'tabelle' }, ...Object.values(NORMTEILE).map((n) => el('tr', {}, el('td', {}, n.name), el('td', {}, n.norm), el('td', {}, `${fmt(n.masse, 1)} g`), el('td', {}, euro(n.preis)))))),
          el('section', { class: 'kat-gruppe' }, el('h4', {}, 'Halbzeug-Materialien'),
            el('table', { class: 'tabelle' },
              el('tr', {}, el('th', {}, 'Material'), el('th', {}, 'Dichte'), el('th', {}, '€/kg'), el('th', {}, 'LP/g'), el('th', {}, 'Biss')),
              ...Object.values(MATERIALIEN).map((m) => el('tr', {}, el('td', {}, m.name), el('td', {}, fmt(m.dichte)), el('td', {}, fmt(m.preisKg, 1)), el('td', {}, fmt(m.hpProG, 2)), el('td', {}, fmt(m.biss, 2)))))))));
  }

  formular() {
    const felder = {};
    const feld = (key, label, einheit, typ = 'number', attrs = {}) => {
      felder[key] = el('input', { type: typ, step: 'any', ...attrs });
      return el('label', { class: 'zeile' }, `${label}${einheit ? ` (${einheit})` : ''}`, felder[key]);
    };
    const katWahl = el('select', { onchange: (e) => { this.neuKat = e.target.value; this.zeigen(); } },
      ...Object.entries(KATEGORIEN).map(([id, n]) => el('option', { value: id, selected: id === this.neuKat }, n)));
    const meldung = el('div', { class: 'meldung' });
    const kat = this.neuKat;
    const spec = SPEC_FELDER[kat];
    const blCheck = kat === 'antriebsmotor' || kat === 'stellmotor' ? el('input', { type: 'checkbox' }) : null;
    const typWahl = kat === 'regler' ? el('select', {}, el('option', { value: 'buerstenlos' }, 'bürstenlos (1 Motor)'), el('option', { value: 'doppel' }, 'Doppelregler bürstenbehaftet (2 Motoren)')) : null;

    const speichern = () => {
      const zahl = (k) => parseFloat(String(felder[k].value).replace(',', '.'));
      const teil = {
        id: `eigen-${Date.now().toString(36)}`,
        kat,
        eigen: true,
        name: felder.name.value.trim(),
        link: felder.link.value.trim(),
        quelle: 'Manuell eingetragen',
        masse: zahl('masse'),
        preis: zahl('preis'),
        hp: 20,
        specs: {},
      };
      if (kat !== 'rad') teil.mass = [zahl('mx'), zahl('my'), zahl('mz')];
      for (const [k] of spec) teil.specs[k] = zahl(k);
      if (blCheck) teil.specs.buerstenlos = blCheck.checked;
      if (typWahl) teil.specs.typ = typWahl.value;
      const probleme = [];
      if (!teil.name) probleme.push('Name fehlt.');
      if (teil.link && !/^https:\/\/(www\.)?conrad\.(de|at|ch|com)\//.test(teil.link)) probleme.push('Nur Links von conrad.de/.at/.ch/.com sind erlaubt.');
      probleme.push(...pruefePlausibel(teil));
      meldung.innerHTML = '';
      if (probleme.length) {
        meldung.className = 'meldung fehler';
        meldung.append(el('b', {}, 'Nicht plausibel:'), el('ul', {}, ...probleme.map((p) => el('li', {}, p))));
        return;
      }
      this.app.eigeneTeile.push(teil);
      this.app.katalogNeu();
      this.zeigen();
    };

    return el('section', { class: 'kat-gruppe formular' },
      el('h4', {}, 'Conrad-Teil eintragen'),
      el('div', { class: 'ki-hinweis' },
        el('button', { class: 'ghost', disabled: true }, 'Per Conrad-Link mit KI recherchieren'),
        el('small', {}, 'kommt in v0.2 – die KI liest dann das Datenblatt aus, die Formeln berechnen die Spielwerte.')),
      el('label', { class: 'zeile' }, 'Kategorie', katWahl),
      feld('name', 'Bezeichnung', '', 'text'),
      feld('link', 'Conrad-Link', '', 'url', { placeholder: 'https://www.conrad.de/…' }),
      feld('masse', 'Masse', 'g'),
      feld('preis', 'Preis', '€'),
      kat !== 'rad' ? el('div', { class: 'xyz' }, el('span', {}, 'Abmessungen (mm)'), feld('mx', 'X', ''), feld('my', 'Y', ''), feld('mz', 'Z', '')) : null,
      ...spec.map(([k, label, einheit]) => feld(k, label, einheit)),
      blCheck ? el('label', { class: 'zeile check' }, blCheck, 'bürstenlos (braucht eigenen Brushless-Regler)') : null,
      typWahl ? el('label', { class: 'zeile' }, 'Typ', typWahl) : null,
      el('button', { class: 'primaer', onclick: speichern }, 'Prüfen & eintragen'),
      meldung);
  }

  loeschen(id) {
    const genutzt = this.app.bp.parts.some((p) => p.katId === id || p.motorId === id || p.radId === id);
    if (genutzt) return alert('Dieses Teil ist in deinem Bot verbaut. Erst dort austauschen.');
    this.app.eigeneTeile = this.app.eigeneTeile.filter((t) => t.id !== id);
    this.app.katalogNeu();
    this.zeigen();
  }
}
