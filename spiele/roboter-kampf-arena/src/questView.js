// Aufträge: alle Ziele als Kacheln mit Fortschrittsring und Prämie, auf Arbeitsauftrags-Blättern.
import { QUESTS, GRUPPEN, fortschritt, questStand } from './quests.js';
import { el, info } from './ui.js';
import { icon } from './icons.js';

const GRUPPEN_ICON = { leiter: 'pokal', story: 'story', kampf: 'waffe', arena: 'hausbots', werkstatt: 'forschung' };

export class QuestAnsicht {
  constructor(app) {
    this.app = app;
    this.box = document.getElementById('view-quests');
  }

  zeigen() {
    const sp = this.app.spiel;
    const st = questStand(sp);
    const erledigt = QUESTS.filter((x) => st.fertig[x.id]);
    const verdient = erledigt.reduce((a, x) => a + x.fp, 0);
    const offen = QUESTS.filter((x) => !st.fertig[x.id]).reduce((a, x) => a + x.fp, 0);
    const zahl = (quest, f) => {
      if (f.fertig) return 'erledigt';
      if (quest.kleiner) return Number.isFinite(f.wert) ? `Bestzeit ${f.wert.toFixed(1).replace('.', ',')} s` : 'noch kein K.o.';
      return `${Math.min(f.wert, quest.ziel)} / ${quest.ziel}${quest.einheit ? ` ${quest.einheit}` : ''}`;
    };
    // Fortschrittsring: der Bogen wächst mit dem Fortschritt, in der Mitte steht der Stand (oder der Haken)
    const ring = (quest, f) => {
      const r = 22, u = 2 * Math.PI * r;
      const mitte = f.fertig ? '' : quest.kleiner ? (Number.isFinite(f.wert) ? `${Math.round(f.wert)}s` : '–') : `${Math.min(f.wert, quest.ziel)}/${quest.ziel}`;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 56 56');
      svg.setAttribute('class', 'q-ring');
      svg.innerHTML = `<circle class="q-bahn" cx="28" cy="28" r="${r}"/>`
        + `<circle class="q-bogen" cx="28" cy="28" r="${r}" stroke-dasharray="${(u * Math.min(1, f.anteil)).toFixed(1)} ${u.toFixed(1)}" transform="rotate(-90 28 28)"/>`
        + (f.fertig ? '<path class="q-haken" d="M19 28.5l6.5 6.5L38 22"/>' : `<text x="28" y="${mitte.length > 5 ? 30.5 : 31.5}" text-anchor="middle" style="font-size:${mitte.length > 5 ? 8.5 : mitte.length > 3 ? 10.5 : 13}px">${mitte}</text>`);
      return svg;
    };
    // Eine Kachel je Auftrag: Ring, Name, Prämie. Was genau zu tun ist, heftet ein Klick als Zettel an.
    const kachel = ([quest, f]) => info([quest.text, el('p', { class: 'q-zettel-stand' }, icon('fp', 14), `${f.fertig ? '' : '+'}${quest.fp} FP · ${zahl(quest, f)}`)], {
      titel: quest.name,
      knopf: el('button', { class: `q-kachel ${f.fertig ? 'fertig' : ''}`, type: 'button', title: quest.text },
        ring(quest, f), el('b', {}, quest.name), el('span', { class: 'q-lohn' }, icon('fp', 12), `${f.fertig ? '' : '+'}${quest.fp}`)),
    });
    const blatt = ([gid, titel]) => {
      const liste = QUESTS.filter((x) => x.gruppe === gid).map((x) => [x, fortschritt(x, sp)]).sort((a, b) => a[1].fertig - b[1].fertig);
      return el('section', { class: 'blatt q-blatt' },
        el('h4', {}, icon(GRUPPEN_ICON[gid], 18), titel, el('small', {}, `${liste.filter(([, f]) => f.fertig).length}/${liste.length}`)),
        el('div', { class: 'q-kacheln' }, ...liste.map(kachel)));
    };
    this.box.replaceChildren(
      el('div', { class: 'forschung-kopf' },
        el('h2', {}, 'Aufträge', info(['Aufträge gibt es nur im Storymodus: Jeder zahlt einmal Forschungspunkte, sobald das Ziel in einem Story-Kampf erreicht ist. Damit sind die großen Sprünge bei Energie und Fahrwerk drin.', 'Klick auf einen Auftrag zeigt, was genau zu tun ist.'], { titel: 'Aufträge' })),
        el('div', { class: 'q-summe' },
          el('span', {}, el('b', {}, `${erledigt.length}/${QUESTS.length}`), el('small', {}, 'erledigt')),
          el('span', {}, el('b', {}, `${verdient}`), el('small', {}, 'FP verdient')),
          el('span', { class: 'lockt' }, el('b', {}, `${offen}`), el('small', {}, 'FP noch zu holen')))),
      el('div', { class: 'q-raster' }, ...Object.entries(GRUPPEN).map(blatt)));
  }
}
