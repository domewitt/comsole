// Hauptmenü: der Startbildschirm. Hier wählt man einen der drei Spielmodi – Story, Turnier oder Arena. Jede Karte zeigt
// eine technische Zeichnung, einen Satz und den eigenen Stand; die ausführliche Erklärung klappt erst der „i“-Knopf auf.
// Daneben steht der eigene Bot auf einer Drehscheibe. Erst danach ist man „im“ Modus: Die Kopfzeile zeigt
// dann nur noch die Reiter dieses Modus, zurück geht es über den Knopf „Menü“.
import { el } from './ui.js';
import { icon } from './icons.js';
import { modusBild } from './bildsprache.js';
import { kapitelFuer, STORY_ENDE } from './story.js';
import { GRADE } from './turnier.js';
import { modellAnsicht } from './modell.js';

export const MODI = {
  story: {
    name: 'Storymodus', icon: 'story', knopf: 'Story spielen',
    satz: 'Vom Hinterhof bis ins Weltfinale.',
    text: 'Dome, alter Ingenieur und früher selbst Fahrer, erzählt deine Karriere als Mappe technischer Zeichnungen. Du kämpfst dich Stufe für Stufe durch zehn Kapitel, mit einem Boss am Ende jedes Kapitels.',
    punkte: ['100 Stufen in 10 Kapiteln, dazu Rivale Vinz Vollgas', 'Forschungspunkte verdienen und neue Module erforschen', 'Aufträge, Herausforderungen des Tages und Prämien', 'Dein Story-Bot: nur, was du erforscht hast', 'Auch Turnierkämpfe zahlen auf dein Forschungskonto ein'],
    // Kleine Marke unter dem Satz: Wohin gehen die Forschungspunkte?
    fp: { text: 'Forschungspunkte', titel: 'Hier verdienst du Forschungspunkte und erforschst neue Module' },
  },
  turnier: {
    name: 'Turnier', icon: 'pokal', knopf: 'Zum Turnier',
    satz: '32 Bots, eine Energieklasse, ein Helm.',
    text: 'Gruppenphase, dann K.-o.-Runden bis ins Finale. Im Turnier ist jedes Modul frei, nur die Energie der Klasse begrenzt deinen Bau. Wer klug haushaltet, holt den goldenen Schweißhelm.',
    punkte: ['Fünf Energieklassen, je ein eigener Turnier-Bot', 'Alle Module frei, ohne Forschung', 'Allein: Jeder Kampf bringt Forschungspunkte für deine Story – höchstens so viele wie auf deiner Story-Stufe', 'Mehrere Spieler: Punkte gibt es nur für Spieler 1 – oder „Mit Forschung“, dann forscht jeder im Turnier für sich und die Story bleibt unberührt', 'Siege schalten Verläufe, Chrom, CFK, Heckwaffe, Leuchtlack und Gold frei'],
    fp: { text: 'FP für die Story', titel: 'Turnierkämpfe zahlen auf dein Story-Konto ein (allein bzw. Spieler 1). Mit „Turnierforschung“ forscht jeder Spieler im Turnier für sich.' },
  },
  arena: {
    name: 'Arena', icon: 'arena', knopf: 'In die Arena',
    satz: 'Frei bauen, frei kämpfen.',
    text: 'Keine Geschichte, keine Punkte, keine Regeln: Bau mit allem, was es gibt, und tritt gegen jede Stufe der Karriereleiter an. Hier probierst du Ideen aus oder kämpfst mit Freunden.',
    punkte: ['Gegner jeder Stufe frei wählbar, auch alle Bosse', 'Alle Module frei, Energiegrenze nach Wahl', 'Mehrspieler: bis zu sechs Menschen an einem Rechner, auf Wunsch verdeckt gebaut', 'Keine Forschungspunkte – zählt nicht für die Story', 'Alle Arenen frei wählbar'],
    fp: { text: 'ohne FP', titel: 'In der Arena gibt es keine Forschungspunkte – weder allein noch im Mehrspieler', aus: true },
  },
};

export class Hauptmenue {
  constructor(app, box) {
    this.app = app;
    this.box = box;
  }

  // Was steht im jeweiligen Modus gerade an? (eine Zeile auf der Karte)
  stand(m) {
    const s = this.app.spiel;
    if (m === 'story') {
      const kap = kapitelFuer(Math.min(s.stufe, STORY_ENDE + 1));
      return s.stufe <= 1 && !s.siege ? 'Noch nicht begonnen' : `${kap.nr <= 10 ? `Kapitel ${kap.nr} · ${kap.name}` : kap.name} · Stufe ${s.stufe}`;
    }
    if (m === 'turnier') {
      const t = s.turnier;
      const helme = Object.values(s.helme || {}).reduce((a, b) => a + b, 0);
      if (t && !t.fertig && !t.aus) return `Läuft: ${GRADE[t.grad]?.name || 'Turnier'}`;
      return helme ? `${helme} Schweißhelm${helme > 1 ? 'e' : ''} gewonnen` : 'Noch kein Helm';
    }
    return 'Alles frei';
  }

  // Rechts die Bühne: der eigene Bot auf der Drehscheibe, darunter Name und der kurze Weg in die Garage
  buehne() {
    const a = this.app, m = a.spiel.modus || 'story';
    return el('div', { class: 'hm-buehne' },
      modellAnsicht(a.bp, a.kat, { drehung: 0.7, buehne: true }),
      el('div', { class: 'hm-schild' },
        el('div', {}, el('small', {}, `Dein Bot · ${MODI[m].name}`), el('b', {}, a.bp.name || a.spiel.aussehen.name)),
        el('button', { class: 'ghost', title: 'Bot umbauen', onclick: () => { a.modusBetreten(m); a.zeigeTab('garage'); } }, icon('garage', 16), 'Garage')));
  }

  zeigen() {
    const s = this.app.spiel;
    const zuletzt = s.modusGespielt;
    const vorn = zuletzt || 'story';
    const karten = Object.entries(MODI).map(([id, M]) => {
      // Der „i“-Knopf klappt die Erklärung unter der Zeile auf
      const mehr = el('button', { class: 'info-knopf hm-info', type: 'button', title: 'Was erwartet mich hier?', 'aria-label': `Mehr über ${M.name}`, 'aria-expanded': 'false',
        onclick: () => {
          const an = karte.classList.toggle('offen');
          if (an) for (const k of this.box.querySelectorAll('.hm-karte.offen')) if (k !== karte) k.querySelector('.hm-info').click(); // nur eine offen
          mehr.setAttribute('aria-expanded', String(an)); mehr.textContent = an ? '×' : 'i';
        } }, 'i');
      const karte = el('article', { class: `hm-karte hm-${id} ${vorn === id ? 'vorn' : ''}` },
        el('div', { class: 'hm-bild', 'aria-hidden': 'true' }, modusBild(id)),
        el('span', { class: 'hm-symbol' }, icon(M.icon, 26)),
        el('div', { class: 'hm-kopf' },
          el('h2', {}, M.name),
          el('p', { class: 'hm-satz' }, M.satz),
          el('span', { class: 'hm-stand' }, this.stand(id)),
          el('span', { class: `hm-fp ${M.fp.aus ? 'aus' : ''}`, title: M.fp.titel }, icon('fp', 13), M.fp.text)),
        mehr,
        el('button', { class: 'primaer', onclick: () => this.app.modusBetreten(id) }, icon('start', 16), el('span', {}, zuletzt === id ? 'Weiter spielen' : M.knopf)),
        el('div', { class: 'hm-mehr' },
          el('p', { class: 'hm-text' }, M.text),
          el('ul', { class: 'hm-punkte' }, ...M.punkte.map((p) => el('li', {}, p)))));
      return karte;
    });
    this.box.replaceChildren(el('div', { class: 'hm' },
      el('div', { class: 'hm-links' },
        el('div', { class: 'hm-titel' },
          el('img', { src: 'bilder/logo-rka.svg', alt: 'Roboter Kampf Arena' })),
        el('div', { class: 'hm-karten' }, ...karten),
        el('div', { class: 'knopfreihe hm-unten' },
          el('button', { class: 'ghost', onclick: () => this.app.standFenster() }, icon('speichern', 16), 'Spielstand'),
          el('button', { class: 'ghost', title: 'Probefahrt mit einer Legende und Rundgang durch Garage und Forschung', onclick: () => this.app.tutorial.starten() }, icon('controller', 16), 'Tutorial'))),
      this.buehne()));
    this.box.querySelector(`.hm-${vorn} button.primaer`)?.focus({ preventScroll: true });
  }
}
