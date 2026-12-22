// Einstieg: Physik laden, Spielstand halten, Tabs umschalten.
import * as RAPIER_NS from '@dimforge/rapier3d-compat';
import { KAT, STANDARD_KONFIG, SLOTS, EINZEL_SLOTS, nurErlaubteDeko, generiereBot, kennzahlen, bereinige, tauschText } from './module.js';
import { belohnung } from './leiter.js';
import { dev, verfuegbar, panzerGrenze, KNOTEN, erforschbar, turnierBau, GESTRICHEN } from './forschung.js';
import { KLASSEN } from './klassen.js';
import { turnierAuffrischen } from './turnier.js';
import { clone } from './blueprints.js';
import './scrollHalten.js'; // Scrollposition bleibt erhalten, wenn sich ein Menü nach einem Klick neu aufbaut
import { Garage } from './garage.js';
import { ForschungsAnsicht } from './forschungView.js';
import { Arena } from './arena.js';
import { AdminAnsicht } from './adminView.js';
import { QuestAnsicht } from './questView.js';
import { QUESTS, questStand, kampfZaehlen, questsPruefen } from './quests.js';
import { KUER, kuerLohn, haerteLohn, kapitelFuer, STORY_ENDE } from './story.js';
import { el, modal, speicherLesen, speicherSchreiben, einblendung, info, zaehleHoch } from './ui.js';
import { tippStart } from './tipp.js';
import { ton } from './sound.js';
import { musikPult } from './musikPult.js';
import { Tutorial } from './tutorial.js';
import { icon } from './icons.js';
import { Hauptmenue, MODI } from './hauptmenue.js';
import { rundeStart } from './rundeView.js';

const RAPIER = RAPIER_NS.default ?? RAPIER_NS;
const KEY_SPIEL = 'botschmiede.spiel.v1';
// Mehrere Karrieren in einem Spielstand: Die gerade gespielte steht unter KEY_SPIEL (mit spiel.karriere = { id, name }),
// die übrigen ruhen hier als Liste [{ id, name, spiel }]. Wechseln tauscht sie aus und lädt die Seite neu.
const KEY_KARRIEREN = 'botschmiede.karrieren.v1';
// Einstellungen, die eine neue Karriere von der laufenden übernimmt (Steuerung, Entwicklermodus, gesehenes Tutorial)
const MITNEHMEN = ['stick', 'dev', 'tutorial'];
const karriereId = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
// Versandfassung (ZIP zum Weitergeben, gebaut mit werkzeug/versand/baue.mjs): ohne den Reiter „Balance (Dev)“ und ohne
// Entwicklermodus. Die Fassung aus dem Repo ist die Entwicklerversion und hat beides.
const VERSAND = !!globalThis.BOTSCHMIEDE_VERSAND;
const STAND_FORMAT = 'botschmiede-spielstand/1'; // Kennung der Spielstand-Dateien (Knopf „Spielstand“)
const KARRIEREN_DER_DATEI = Symbol('karrieren'); // standPruefen hängt die weiteren Karrieren einer Datei so an den Stand

function neuesSpiel() {
  return {
    stufe: 1, beste: 1, fp: 0, fpGesamt: 0, siege: 0, niederlagen: 0,
    erforscht: new Set(),
    tuning: { panzer: 0, waffe: 0, antrieb: 0, praezision: 0 },
    konfig: JSON.parse(JSON.stringify(STANDARD_KONFIG)),
    aussehen: { name: 'Erstling', nummer: 7, farbe: '#e63946', akzent: '#ffb703' },
    arena: 'werkhalle',
    helme: {},       // goldene Schweißhelme je Turnierklasse (src/klassen.js)
    turnier: null,   // laufendes Turnier (siehe turnier.js)
    helmeKlassen: true,
    turnierBots: {}, // Turnier-Bot je Klasse: { konfig, aussehen } – frei gebaut, nur durch die Energie der Klasse begrenzt
    modus: 'story',  // Spielmodus: 'story' (Karriere mit Forschung), 'turnier' (Energieklassen) oder 'arena' (frei)
    story: { kuer: {}, weg: {}, blatt: {}, nacharbeit: {} }, // Storymodus: geholte Prämien je Stufe, weggeklickte Szenen, gesehene Blätter im Planschrank, vermerkte Nacharbeit
    frei: { energie: null, stufe: 1, variante: 0 }, // Arenamodus: Energiegrenze (null = offen), gewählte Gegnerstufe
  };
}

function ruhendeKarrieren() {
  const l = speicherLesen(KEY_KARRIEREN, []);
  return Array.isArray(l) ? l.filter((k) => k && k.id && k.spiel && typeof k.spiel === 'object') : [];
}

function spielLaden() {
  const s = speicherLesen(KEY_SPIEL, null);
  if (!s) return { ...neuesSpiel(), karriere: { id: karriereId(), name: 'Karriere 1' } };
  if (!s.karriere?.id) s.karriere = { id: karriereId(), name: s.karriere?.name || 'Karriere 1' };
  const basis = neuesSpiel();
  // Die Augen waren einmal ein Extra – Zierteile gibt es nicht mehr
  if (s.konfig?.extras?.includes('augen')) s.konfig.extras = s.konfig.extras.filter((x) => x !== 'augen');
  // Deko besteht nur noch aus Grundformen und Tattoos (Augen, Schnurrbart, Radschmuck, Waffenlack … sind gestrichen) –
  // auch in Turnier- und Hangar-Bots. Die Preisbots der Turniere sind gestrichen: geladene verlieren ihre Sonderstellung.
  for (const b of [s, ...Object.values(s.turnierBots || {}), ...(Array.isArray(s.hangar) ? s.hangar : [])]) {
    nurErlaubteDeko(b?.konfig);
    if (b?.konfig?.beute === 'Turnierpreis') delete b.konfig.beute;
  }
  // Der Rammsporn ist gestrichen – wer ihn noch eingebaut hat, bekommt den Vertikalspinner zurück
  if (/^(ramme|heber|flamme|kanone)/.test(s.konfig?.waffe || '')) s.konfig.waffe = 'vspinner1';
  // Alter Spielstand: das Extra „Großer Akku“ ist jetzt der Akku M
  if (s.konfig?.extras?.includes('akku')) { s.konfig.extras = s.konfig.extras.filter((x) => x !== 'akku'); s.konfig.akku ??= 'mittel'; }
  // Turniere hatten fünf Schwierigkeitsgrade, jetzt sind es Energieklassen: Helme wandern in die neue Klasse
  // (Grad 0–4 → Klasse 250, 150, 200, 300, 100), ein laufendes Turnier entfällt
  if (!s.helmeKlassen) {
    const neu = {};
    for (const [alt, n] of Object.entries(s.helme || {})) { const k = [3, 1, 2, 4, 0][alt]; if (k !== undefined) neu[k] = (neu[k] || 0) + n; }
    s.helme = neu;
    s.helmeKlassen = true;
  }
  s.turnier = turnierAuffrischen(s.turnier) || null;
  s.story = { ...basis.story, ...s.story };
  s.frei = { ...basis.frei, ...s.frei };
  // Jeder Start beginnt im Hauptmenü; dort wählt man den Modus (ein laufendes Turnier bleibt gespeichert)
  if (!['story', 'turnier', 'arena'].includes(s.modus)) s.modus = 'story';
  // Chrom, CFK und die Heckwaffen-Halterung sind seit Dez. 2026 Turnierpreise statt Forschung: Punkte zurück, Knoten weg
  if (Array.isArray(s.erforscht)) {
    for (const [id, fp] of Object.entries(GESTRICHEN)) if (s.erforscht.includes(id)) s.fp = (s.fp || 0) + fp;
    s.erforscht = s.erforscht.filter((id) => !GESTRICHEN[id]);
  }
  // Allrad 4WD braucht seit Dez. 2026 Forschung: Wer ihn schon fährt oder weiter ausgebaut hat, behält ihn
  if (Array.isArray(s.erforscht) && !s.erforscht.includes('kraft1') && (/^kraft/.test(s.konfig?.antrieb || '') || s.erforscht.some((x) => /^kraft[2-4]$/.test(x)))) s.erforscht.push('kraft1');
  return { ...basis, ...s, erforscht: new Set(s.erforscht || []), konfig: { ...basis.konfig, ...s.konfig, panzer: { ...basis.konfig.panzer, ...s.konfig?.panzer } }, aussehen: { ...basis.aussehen, ...s.aussehen }, tuning: { ...basis.tuning, ...s.tuning } };
}

const freiKey = (nr) => (nr ? `frei${nr + 1}` : 'frei');

const app = {
  kat: KAT,
  spiel: spielLaden(),

  speichern() {
    speicherSchreiben(KEY_SPIEL, this.standDaten());
    if (this.garage) this.kopfzeile();
  },

  // Der Spielstand zum Speichern: Ist gerade der Turnier-Bot in Arbeit, steht dort trotzdem der Leiter-Bot (und bei der
  // Turnierforschung die Forschung, Punkte und der Feinschliff der Story)
  standDaten() {
    const s = this.spiel, L = this.lager;
    this.turnierBauMerken();
    const echt = L ? { ...s, konfig: L.konfig, aussehen: L.aussehen, ...(L.ziel ? { tuning: L.tuning } : {}), ...(L.forschung ? L.forschung : {}) } : s;
    return { ...echt, erforscht: [...echt.erforscht] };
  },

  // Läuft ein Turnier, in dem man noch kämpft?
  turnierAktiv() {
    const t = this.spiel.turnier;
    return !!t && !t.fertig && !t.aus;
  },

  // Welcher Bot liegt in der Garage: 'leiter' (Story-Bot: Forschung, eigenes Budget), 'turnier' (Turnier-Bot der laufenden
  // oder gewählten Klasse, alles frei, Energie der Klasse) oder 'frei' (Arena-Bot: alles frei, Energie nach Wahl).
  // Der Story-Bot wartet währenddessen in this.lager, die anderen in spiel.turnierBots (Schlüssel: Klasse bzw. 'frei').
  // Mehrere Spieler im Turnier: Jeder hat ein eigenes Profil in turnier.spieler (Bot, Feinschliff und bei der Turnierforschung
  // auch Forschung und Punkte). In der Garage liegt das Profil von turnier.aktiv – es wird wie der Turnier-Bot hineingetauscht.
  // Arena mit mehreren Menschen: Jeder Spieler hat seinen eigenen Arena-Bot – Spieler 1 'frei', die anderen 'frei2', 'frei3' …
  // (nr zählt ab 0). Die Energiegrenze der Arena gilt für alle.
  setzeBau(ziel, nr = 0) {
    const s = this.spiel;
    let neu = null;
    if (ziel === 'frei') neu = { key: freiKey(nr), budget: s.frei?.energie ?? Infinity };
    else if (ziel === 'turnier') {
      const t = this.turnierAktiv() ? s.turnier : null, p = t?.spieler?.[t.aktiv ?? 0];
      const grad = t ? t.grad : (s.turnierWahl ?? 0), budget = KLASSEN[grad].energie;
      neu = p && !p.klasse ? { key: `s${p.nr}`, ziel: p, forschung: t.bau === 'forschung', budget } : { key: grad, budget };
    }
    const alt = this.lager;
    const gleich = neu && alt ? neu.key === alt.klasse && (neu.ziel || null) === alt.ziel : !neu && !alt;
    if (gleich) {
      if (neu && turnierBau.budget !== neu.budget) { turnierBau.budget = neu.budget; this.botNeu(); }
      return;
    }
    if (alt) {
      this.turnierBauMerken();
      s.konfig = alt.konfig;
      s.aussehen = alt.aussehen;
      if (alt.ziel) s.tuning = alt.tuning;
      if (alt.forschung) { s.erforscht = alt.forschung.erforscht; s.fp = alt.forschung.fp; }
      this.lager = null;
    }
    if (neu) {
      const quelle = neu.ziel || this.klassenBot(neu.key);
      this.lager = { klasse: neu.key, ziel: neu.ziel || null, konfig: s.konfig, aussehen: s.aussehen };
      s.konfig = quelle.konfig;
      s.aussehen = quelle.aussehen;
      if (neu.ziel) { this.lager.tuning = s.tuning; s.tuning = { ...neu.ziel.tuning }; }
      if (neu.forschung) {
        this.lager.forschung = { erforscht: s.erforscht, fp: s.fp };
        s.erforscht = new Set(neu.ziel.erforscht || []);
        s.fp = neu.ziel.fp || 0;
      }
    }
    turnierBau.an = !!neu;
    turnierBau.budget = neu ? neu.budget : Infinity;
    turnierBau.forschung = !!neu?.forschung;
    this.botNeu();
  },

  // Turnier-Bot einer Klasse (bzw. der Arena-Bot) – der erste ist eine Kopie des Leiter-Bots
  klassenBot(key) {
    const s = this.spiel, bots = s.turnierBots ||= {};
    if (!bots[key]) {
      const konfig = JSON.parse(JSON.stringify(this.lager?.konfig || s.konfig));
      delete konfig.beute;
      bots[key] = { konfig, aussehen: JSON.parse(JSON.stringify(this.lager?.aussehen || s.aussehen)) };
    }
    return bots[key];
  },

  // Arena-Bot von Spieler nr (ab 0) als fertiger Bauplan, dazu seine Konfiguration – liegt er gerade in der Garage, der lebende
  freiBot(nr = 0) {
    const key = freiKey(nr), s = this.spiel;
    if (this.lager?.klasse === key && !this.lager.ziel) return { bp: clone(this.bp), konfig: s.konfig, aussehen: s.aussehen };
    const b = this.klassenBot(key);
    const bp = generiereBot(JSON.parse(JSON.stringify(b.konfig)), b.aussehen);
    bp.tuning = { ...(this.lager?.ziel ? this.lager.tuning : s.tuning) };
    return { bp, konfig: b.konfig, aussehen: b.aussehen };
  },

  // Läuft ein Turnier mit Turnierforschung? Dann gibt es den Reiter „Forschung“ auch im Turnier.
  turnierForschung() {
    return this.spiel.modus === 'turnier' && this.turnierAktiv() && this.spiel.turnier.bau === 'forschung';
  },

  // Daten von Spieler i im Turnier: { konfig, aussehen, tuning, fp } – liegt sein Profil gerade in der Garage, die lebenden Werte
  turnierSpielerDaten(i) {
    const s = this.spiel, t = s.turnier, p = t?.spieler?.[i];
    if (!p) return null;
    const L = this.lager;
    if (L && (p.klasse ? L.klasse === t.grad && !L.ziel : L.ziel === p)) return { konfig: s.konfig, aussehen: s.aussehen, tuning: s.tuning, fp: L.forschung ? s.fp : p.fp, live: true };
    if (p.klasse) { const b = this.klassenBot(t.grad); return { konfig: b.konfig, aussehen: b.aussehen, tuning: L?.ziel ? L.tuning : s.tuning, fp: s.fp }; }
    return { konfig: p.konfig, aussehen: p.aussehen, tuning: p.tuning || {}, fp: p.fp || 0 };
  },

  // Fertiger Bauplan für Spieler i (für den Kampf und das Plakat)
  turnierSpielerBot(i) {
    const d = this.turnierSpielerDaten(i);
    if (d.live) return clone(this.bp);
    const bp = generiereBot(JSON.parse(JSON.stringify(d.konfig)), d.aussehen);
    bp.tuning = { ...d.tuning };
    return bp;
  },

  // Turnierforschung: Punkte an Spieler i – liegt er gerade in der Garage, auf das lebende Konto
  turnierFp(i, fp) {
    const p = this.spiel.turnier?.spieler?.[i];
    if (!p) return;
    p.verdient = (p.verdient || 0) + fp;
    if (this.lager?.forschung && this.lager.ziel === p) this.spiel.fp += fp; else p.fp = (p.fp || 0) + fp;
    this.speichern();
  },

  // Der Bot, der zum Spielmodus gehört, kommt in die Garage
  bauModus() {
    const m = this.spiel.modus;
    this.setzeBau(m === 'turnier' ? 'turnier' : m === 'arena' ? 'frei' : 'leiter', m === 'arena' ? (this.arena?.bauNr || 0) : 0);
  },

  // Spielmodus wechseln: Story, Turnier oder Arena. Forschung und Aufträge gibt es nur in der Story.
  setzeModus(m) {
    if (!['story', 'turnier', 'arena'].includes(m)) m = 'story';
    if (this.arena?.rundeAn?.()) m = 'arena'; // CoMsole-Runde: nur die Arena
    if (this.arena?.laeuft && this.spiel.modus !== m) { einblendung(['Erst den Kampf beenden – dann den Modus wechseln.']); return false; }
    this.spiel.modus = m;
    this.spiel.modusGespielt = m;
    if (this.arena) this.arena.ansicht = m === 'story' ? 'leiter' : m === 'turnier' ? 'turnier' : (this.arena.freiAnsicht || 'frei');
    this.bauModus();
    this.speichern();
    const tab = this.aktTab || 'arena';
    this.zeigeTab(tab === 'menue' || (m !== 'story' && (tab === 'forschung' || tab === 'quests')) ? 'arena' : tab);
    return true;
  },

  // Aus dem Hauptmenü in einen Modus: Man landet auf dessen Startseite (Story: Kapitel und Hildes Blatt, Turnier: die
  // Klassen, Arena: das freie Duell)
  modusBetreten(m) {
    this.aktTab = 'arena';
    this.setzeModus(m);
  },

  // Die Garage ersetzt spiel.konfig manchmal durch ein neues Objekt (Hangar laden) – den Turnier-Bot daher immer neu ablegen
  turnierBauMerken() {
    const L = this.lager, s = this.spiel;
    if (!L) return;
    if (!L.ziel) { (s.turnierBots ||= {})[L.klasse] = { konfig: s.konfig, aussehen: s.aussehen }; return; }
    L.ziel.konfig = s.konfig;
    L.ziel.aussehen = s.aussehen;
    L.ziel.tuning = s.tuning;
    if (L.forschung) { L.ziel.erforscht = [...s.erforscht]; L.ziel.fp = s.fp; }
  },

  // Bauplan und Kennzahlen aus der aktuellen Modulwahl neu erzeugen
  // Entwicklermodus an/aus: alles freigeschaltet, Energie unbegrenzt. Der Spielstand selbst bleibt unverändert.
  setzeDev(an) {
    this.setzeBau('leiter');
    this.spiel.dev = !!an;
    dev.an = !!an;
    if (!an) {
      // Zurück im normalen Spiel: Was nicht erforscht ist, kommt wieder vom Bot herunter
      const k = this.spiel.konfig, e = this.spiel.erforscht;
      for (const slot of EINZEL_SLOTS) if (!verfuegbar(SLOTS[slot].optionen[k[slot]] || {}, e)) k[slot] = STANDARD_KONFIG[slot];
      k.extras = (k.extras || []).filter((x) => verfuegbar(SLOTS.extras.optionen[x] || {}, e));
      const grenze = panzerGrenze(e);
      for (const z of Object.keys(k.panzer || {})) k.panzer[z] = Math.min(k.panzer[z], grenze);
    }
    this.botNeu();
    this.bauModus();
    this.kopfzeile();
  },

  botNeu() {
    // Übernommener Gegner: Sobald er umgebaut wird, gelten wieder die eigene Energie und Forschung
    const k = this.spiel.konfig;
    if (k.beute && JSON.stringify({ ...k, beute: undefined }) !== this.spiel.beuteSig) delete k.beute;
    // Alte Speicherstände: Was nicht mehr zusammenpasst, wird einmal getauscht und gemeldet
    if (!k.beute) { const getauscht = bereinige(k); if (getauscht.length) einblendung(getauscht.map(tauschText)); }
    this.bp = generiereBot(this.spiel.konfig, this.spiel.aussehen);
    this.bp.tuning = { ...this.spiel.tuning };
    this.kennzahlen = kennzahlen(this.bp, this.spiel.konfig);
    this.speichern();
  },

  // Aufträge prüfen und auszahlen (nach Kämpfen, nach dem Forschen, beim Start)
  questsPruefen() {
    if (this.lager?.forschung) return []; // Turnierforschung zählt nicht für die Aufträge der Story
    const neu = questsPruefen(this.spiel);
    if (neu.length) this.speichern();
    return neu;
  },

  questMelden(neu) {
    if (neu?.length) einblendung(neu.map((x) => `Auftrag erledigt: ${x.name}  +${x.fp} FP`));
  },

  // Forschungspunkte aus dem Turnier gutschreiben
  fpGutschrift(fp) {
    this.spiel.fp += fp;
    this.spiel.fpGesamt += fp;
    this.speichern();
  },

  kampfBeendet(stufe, sieg, mal = 1, info = null) {
    const s = this.spiel;
    if (this.letzterKampf === this.kampfNr) return this.letzterLohn; // Ergebnis nur einmal werten
    const wiederholung = stufe < s.stufe;
    // mal: Multiplikator der Hausbot-Arena
    // Still und heimlich: Wer im Finisher richtig durchhämmert, bekommt die FP ×1,5 – steht nirgends
    let fp = Math.round(belohnung(stufe, sieg, wiederholung) * mal * (sieg && info?.ballern ? 1.5 : 1));
    // Storymodus: Zuschlag für eine gemeisterte Herausforderung (nur beim ersten Sieg) und die Prämie der Stufe (einmal)
    let story = null;
    const sk = info?.story;
    if (sk && sieg) {
      const z = questStand(s).z;
      story = { haerte: 0, kuer: null };
      if (!wiederholung && sk.ereignis) {
        z.herausf = (z.herausf || 0) + 1;
        if (sk.haerte) story.haerte = haerteLohn(stufe);
      }
      if (!wiederholung && sk.rivale) z.rivale = (z.rivale || 0) + 1;
      if (sk.kuer) {
        const schon = !!s.story.kuer[stufe];
        const erfuellt = !!KUER[sk.kuer]?.pruef(info);
        story.kuer = { id: sk.kuer, erfuellt, schon, fp: erfuellt && !schon ? kuerLohn(stufe) : 0 };
        if (erfuellt && !schon) { s.story.kuer[stufe] = true; z.kuer = (z.kuer || 0) + 1; }
      }
      fp += story.haerte + (story.kuer?.fp || 0);
    }
    s.fp += fp;
    s.fpGesamt += fp;
    if (sieg) {
      s.siege++;
      s.stufe = Math.max(s.stufe, stufe + 1);
      s.beste = Math.max(s.beste, s.stufe);
    } else {
      s.niederlagen++;
    }
    if (info) kampfZaehlen(s, { ...info, sieg, wiederholung });
    const quests = questsPruefen(s);
    this.speichern();
    this.letzterKampf = this.kampfNr;
    this.letzterLohn = { fp, wiederholung, mal, quests, story };
    return this.letzterLohn;
  },

  zeigeTab(name) {
    // Forschung und Aufträge gehören zur Story; Garage und Kampf zeigen den Bot des Spielmodus
    if (name === 'forschung' && this.turnierForschung()) { /* Turnierforschung des aktiven Spielers */ }
    else if ((name === 'forschung' || name === 'quests') && this.spiel.modus !== 'story') { this.aktTab = name; return this.setzeModus('story'); }
    if (name === 'menue' && this.arena?.laeuft) { einblendung(['Erst den Kampf beenden – dann geht es ins Menü.']); return; }
    // CoMsole-Runde: kein Hauptmenü, nur die Runden-Arena. Ein Gast, der umbaut, ist nicht mehr bereit.
    if (this.arena?.rundeAn?.()) {
      if (name === 'menue') name = 'arena';
      if (name === 'garage' && this.arena.rundeGast()) this.arena.rundeZurueckziehen();
    }
    // Verdeckter Bau im Mehrspieler: Zwischen zwei Spielern bleibt die Garage zu – sonst sähe der Nächste den Bot des Vorigen
    if (name === 'garage' && this.arena?.verdeckt && !this.arena.verdeckt.bauen) name = 'arena';
    if (name === 'menue' || (this.spiel.modus !== 'arena' && this.arena?.verdeckt)) this.arena?.verdecktAbbrechen?.(false);
    const wechsel = this.aktTab !== name;
    this.aktTab = name;
    this.bauModus();
    if (name === 'menue') this.menue.zeigen();
    for (const t of document.querySelectorAll('[data-tab]')) t.classList.toggle('aktiv', t.dataset.tab === name);
    for (const v of document.querySelectorAll('.view')) v.classList.toggle('aktiv', v.id === `view-${name}`);
    if (name === 'garage') this.garage.zeigen(); else this.garage.verbergen();
    if (name === 'forschung') this.forschung.zeigen();
    if (name === 'admin') this.admin.zeigen();
    if (name === 'quests') this.quests.zeigen();
    if (name === 'arena') this.arena.zeigen(); else this.arena.verbergen();
    this.kopfzeile();
    // Eintritt: Nur beim Wechsel des Bildschirms blenden sich die Teile ein (nicht bei jedem Neuaufbau derselben Ansicht)
    if (wechsel) {
      const v = document.getElementById(`view-${name}`);
      if (v) { v.classList.remove('eintritt'); void v.offsetWidth; v.classList.add('eintritt'); clearTimeout(this.eintrittUhr); this.eintrittUhr = setTimeout(() => v.classList.remove('eintritt'), 1500); }
    }
    this.tutorial?.tab(name);
  },

  kopfzeile() {
    const s = this.spiel;
    const helme = Object.values(s.helme || {}).reduce((a, b) => a + b, 0);
    const kap = kapitelFuer(Math.min(s.stufe, STORY_ENDE + 1));
    // Spielmodus: Im Hauptmenü keine Reiter; in einem Modus nur dessen Reiter (Forschung und Aufträge nur in der Story)
    const m = s.modus || 'story';
    const imMenue = this.aktTab === 'menue';
    const t = s.turnier, turnierLaeuft = t && !t.fertig && !t.aus;
    const status = imMenue ? '' : m === 'story' ? `${kap.nr <= 10 ? `Kapitel ${kap.nr}` : kap.name} · Stufe ${s.stufe} · Bilanz ${s.siege}:${s.niederlagen}`
      : m === 'turnier' ? [turnierLaeuft ? (t.spieler?.length > 1 ? `Turnier läuft · Garage: ${this.turnierSpielerDaten(t.aktiv ?? 0)?.aussehen.name || 'Spieler'}` : 'Turnier läuft') : null, helme ? `${helme} Schweißhelm${helme > 1 ? 'e' : ''}` : 'Noch kein Helm'].filter(Boolean).join(' · ')
        : this.arena?.rundeAn?.() ? 'Runden-Arena' : 'Alles frei';
    document.getElementById('kopf-status').textContent = `${status}${dev.an ? `${status ? ' · ' : ''}DEV` : ''}`;
    const name = document.getElementById('modus-name');
    name.replaceChildren(...(imMenue ? [] : [icon(MODI[m].icon, 15), MODI[m].name]));
    document.getElementById('kampf-name').textContent = this.arena?.rundeAn?.() ? 'Lobby' : { story: 'Kapitel', turnier: 'Turnier', arena: 'Duell' }[m];
    const tForschung = this.turnierForschung();
    for (const b of document.querySelectorAll('nav [data-tab][data-modi]')) b.classList.toggle('versteckt', imMenue || !(b.dataset.modi.split(' ').includes(m) || (tForschung && b.dataset.tab === 'forschung')));
    document.body.dataset.spielmodus = imMenue ? 'menue' : m;
    document.body.toggleAttribute('data-tforschung', !imMenue && tForschung);
    // Forschungspunkte groß in der Kopfzeile – mit Hinweis, wie viel sich gerade erforschen lässt
    const fp = document.getElementById('fp-anzeige');
    const drin = KNOTEN.filter((k) => !(turnierBau.forschung && k.energie) && !s.erforscht.has(k.id) && erforschbar(k, s.erforscht) && s.fp >= k.kosten).length;
    const neu = fp.dataset.fp !== undefined && +fp.dataset.fp !== s.fp;
    const fpZahl = Object.assign(document.createElement('b'), { textContent: `${s.fp}` });
    // Neue Punkte zählen hoch (ausgegebene herunter), statt einfach umzuspringen
    if (neu) zaehleHoch(fpZahl, +fp.dataset.fp, s.fp, { ms: 900 });
    fp.replaceChildren(icon('fp', 20), fpZahl, Object.assign(document.createElement('small'), { textContent: 'FP' }),
      ...(drin ? [Object.assign(document.createElement('span'), { className: 'fp-drin', textContent: `${drin} erforschbar` })] : []));
    fp.dataset.fp = s.fp;
    fp.classList.toggle('lockt', drin > 0);
    if (neu) { fp.classList.remove('neu'); void fp.offsetWidth; fp.classList.add('neu'); }
    fp.onclick = () => this.zeigeTab('forschung');
    // Aufträge: wie viele sind kurz vor dem Ziel?
    const st = questStand(s);
    const marke = document.getElementById('quest-marke');
    if (marke) marke.textContent = ` ${QUESTS.filter((x) => st.fertig[x.id]).length}/${QUESTS.length}`;
  },

  // Spielstand als Datei: sichern, auf einen anderen Rechner mitnehmen oder weitergeben. Enthalten ist alles aus dem
  // Spielstand (Leiter, Forschung, Punkte, aktueller Bot, Hangar, Helme, Aufträge, laufendes Turnier) – Balance und Ton nicht.
  standSpeichern() {
    this.speichern();
    const s = this.spiel;
    const daten = { format: STAND_FORMAT, gespeichert: new Date().toISOString(), spiel: this.standDaten(), karrieren: ruhendeKarrieren() };
    const tag = new Date().toISOString().slice(0, 10);
    const name = `roboterkampf-spielstand-stufe${s.stufe}-${tag}.json`;
    const url = URL.createObjectURL(new Blob([JSON.stringify(daten)], { type: 'application/json' }));
    const a = el('a', { href: url, download: name, style: 'display:none' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return name;
  },

  // Liest eine Spielstand-Datei und gibt den Stand zurück – oder wirft mit einer lesbaren Meldung
  standPruefen(text) {
    let d;
    try { d = JSON.parse(text); } catch { throw new Error('Das ist keine Spielstand-Datei (kein lesbares JSON).'); }
    const s = d?.format === STAND_FORMAT ? d.spiel : null;
    if (!s || typeof s !== 'object' || !Number.isFinite(s.stufe) || !s.konfig || typeof s.konfig !== 'object' || !s.aussehen) throw new Error('Das ist keine Spielstand-Datei dieses Spiels.');
    if (s.erforscht && !Array.isArray(s.erforscht)) throw new Error('Die Spielstand-Datei ist beschädigt.');
    if (s.hangar && !Array.isArray(s.hangar)) throw new Error('Die Spielstand-Datei ist beschädigt.');
    // Weitere Karrieren der Datei (ältere Dateien haben keine)
    if (d.karrieren !== undefined && !Array.isArray(d.karrieren)) throw new Error('Die Spielstand-Datei ist beschädigt.');
    const karrieren = (d.karrieren || []).filter((k) => k && k.id && k.spiel && typeof k.spiel === 'object' && Number.isFinite(k.spiel.stufe));
    return Object.assign(s, { [KARRIEREN_DER_DATEI]: karrieren });
  },

  standLaden(text) {
    const s = this.standPruefen(text);
    const ruhend = s[KARRIEREN_DER_DATEI];
    delete s[KARRIEREN_DER_DATEI];
    if (VERSAND) { delete s.dev; for (const k of ruhend) delete k.spiel.dev; }
    // Eine ältere Datei ohne Karrierenliste lässt die übrigen Karrieren im Browser stehen
    this.standSchreiben(s, ruhend.length || !ruhendeKarrieren().length ? ruhend : ruhendeKarrieren().filter((k) => k.id !== s.karriere?.id));
  },

  // Schreibt laufende und ruhende Karrieren und lädt neu (alle Ansichten bauen sich dann frisch auf)
  standSchreiben(aktiv, ruhend) {
    try {
      localStorage.setItem(KEY_KARRIEREN, JSON.stringify(ruhend));
      localStorage.setItem(KEY_SPIEL, JSON.stringify(aktiv));
    } catch { throw new Error('Der Browser lässt das Speichern nicht zu (Speicher voll oder privates Fenster).'); }
    this.speichern = () => {}; // bis zum Neuladen nichts mehr überschreiben
    location.reload();
  },

  // Alle Karrieren des Spielstands, die laufende zuerst
  karrieren() {
    const s = this.spiel;
    return [{ id: s.karriere.id, name: s.karriere.name, stufe: s.stufe, beste: s.beste, aktiv: true },
      ...ruhendeKarrieren().map((k) => ({ id: k.id, name: k.name, stufe: k.spiel.stufe, beste: k.spiel.beste ?? k.spiel.stufe }))];
  },

  // Neue Karriere von Stufe 1: Die laufende ruht so lange in der Liste
  neueKarriere() {
    const alle = this.karrieren();
    let n = alle.length + 1;
    while (alle.some((k) => k.name === `Karriere ${n}`)) n++;
    const jetzt = this.standDaten();
    const neu = { ...neuesSpiel(), karriere: { id: karriereId(), name: `Karriere ${n}` } };
    for (const k of MITNEHMEN) if (jetzt[k] !== undefined) neu[k] = jetzt[k];
    neu.erforscht = [];
    this.standSchreiben(neu, [...ruhendeKarrieren(), { id: jetzt.karriere.id, name: jetzt.karriere.name, spiel: jetzt }]);
  },

  karriereWechseln(id) {
    const ruhend = ruhendeKarrieren(), ziel = ruhend.find((k) => k.id === id);
    if (!ziel) return;
    const jetzt = this.standDaten();
    const spiel = { ...ziel.spiel, karriere: { id: ziel.id, name: ziel.name } };
    for (const k of MITNEHMEN) if (jetzt[k] !== undefined) spiel[k] = jetzt[k];
    this.standSchreiben(spiel, [...ruhend.filter((k) => k.id !== id), { id: jetzt.karriere.id, name: jetzt.karriere.name, spiel: jetzt }]);
  },

  karriereLoeschen(id) {
    speicherSchreiben(KEY_KARRIEREN, ruhendeKarrieren().filter((k) => k.id !== id));
  },

  karriereUmbenennen(id, name) {
    name = String(name || '').trim().slice(0, 24);
    if (!name) return;
    if (id === this.spiel.karriere.id) { this.spiel.karriere.name = name; this.speichern(); return; }
    speicherSchreiben(KEY_KARRIEREN, ruhendeKarrieren().map((k) => (k.id === id ? { ...k, name } : k)));
  },

  standFenster() {
    const s = this.spiel;
    const meldung = el('p', { class: 'hinweis', id: 'stand-meldung' }, '');
    const eingabe = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
    eingabe.onchange = async () => {
      const datei = eingabe.files?.[0];
      eingabe.value = '';
      if (!datei) return;
      try {
        const text = await datei.text();
        const neu = this.standPruefen(text);
        const mehr = neu[KARRIEREN_DER_DATEI].length, hier = this.karrieren().length;
        if (!confirm(`Spielstand aus „${datei.name}“ laden (Stufe ${neu.stufe}, ${(neu.hangar || []).length} Bots im Hangar${mehr ? `, ${mehr + 1} Karrieren` : ''})?\n\nDein jetziger Stand (Stufe ${s.stufe}${hier > 1 ? `, ${hier} Karrieren` : ''}) wird dabei ersetzt. Sichere ihn vorher als Datei, wenn du ihn behalten willst.`)) return;
        this.standLaden(text);
      } catch (e) { meldung.textContent = e.message; meldung.classList.add('fehler'); }
    };
    modal('Spielstand', el('div', { class: 'stand-fenster' },
      // Stand in Zeichen statt als Satz; die Erklärungen stehen hinter dem „i“
      el('div', { class: 'stand-zeile' },
        el('span', { class: 'chip-info', title: 'Stufe der Karriere' }, icon('pokal', 14), `Stufe ${s.stufe}`),
        el('span', { class: 'chip-info', title: 'Bilanz: Siege und Niederlagen' }, icon('angriff', 14), `${s.siege}:${s.niederlagen}`),
        el('span', { class: 'chip-info', title: 'Forschungspunkte' }, icon('fp', 14), `${s.fp}`),
        el('span', { class: 'chip-info', title: 'Bots im Hangar' }, icon('garage', 14), `${(s.hangar || []).length}`),
        info(['Das Spiel merkt sich den Stand von selbst in diesem Browser. Mit einer Datei sicherst du ihn zusätzlich, nimmst ihn auf einen anderen Rechner mit oder gibst ihn weiter.', 'Die Probefahrt mit einer Legende und den Rundgang durch Garage und Forschung kannst du jederzeit wiederholen. Der Spielstand bleibt dabei, wie er ist.'], { titel: 'Spielstand' })),
      this.karrierenListe(),
      el('h3', {}, icon('speichern', 16), 'Sicherung'),
      el('div', { class: 'knopfreihe' },
        el('button', { class: 'primaer', onclick: () => { const name = this.standSpeichern(); meldung.classList.remove('fehler'); meldung.textContent = `Gespeichert als „${name}“ (im Download-Ordner des Browsers).`; } }, 'Als Datei speichern'),
        el('button', { onclick: () => eingabe.click() }, 'Aus Datei laden')),
      eingabe, meldung,
      el('div', { class: 'knopfreihe stand-rest' }, el('button', { class: 'ghost', onclick: () => { document.querySelector('.modal-wrap')?.remove(); this.tutorial.starten(); } }, 'Tutorial wiederholen'),
        el('button', { class: 'ghost gefahr', title: 'Diese Karriere löschen und von vorne beginnen', onclick: () => { document.querySelector('.modal-wrap')?.remove(); this.neuStarten(); } }, 'Neu starten'))));
  },

  // Die Karrieren im Spielstand-Fenster: laufende oben (Name änderbar), darunter die ruhenden zum Weiterspielen
  karrierenListe() {
    const liste = el('div', { class: 'karrieren' });
    const aufbauen = () => {
      const alle = this.karrieren();
      liste.replaceChildren(
        el('h3', {}, icon('flagge', 16), 'Karrieren', info(['Ein Spielstand kann mehrere Karrieren enthalten. Jede hat ihre eigene Stufe, Forschung, Bots, Aufträge und Helme.', 'Eine neue Karriere beginnt bei Stufe 1. Die bisherige wartet hier, bis du sie weiterspielst. Die Spielstand-Datei enthält alle Karrieren.'], { titel: 'Karrieren' })),
        ...alle.map((k) => el('div', { class: `karriere-zeile ${k.aktiv ? 'aktiv' : ''}` },
          el('input', { class: 'karriere-name', value: k.name, maxlength: 24, 'aria-label': 'Name der Karriere', onchange: (e) => { this.karriereUmbenennen(k.id, e.target.value); aufbauen(); } }),
          el('span', { class: 'chip-info', title: 'Stufe der Karriere' }, icon('pokal', 14), `${k.stufe}`),
          k.aktiv ? el('span', { class: 'karriere-marke' }, 'läuft')
            : el('button', { class: 'klein', onclick: () => this.karriereWechseln(k.id) }, icon('start', 14), 'Weiterspielen'),
          k.aktiv ? null : el('button', { class: 'ghost klein gefahr nur-icon', title: 'Karriere löschen', 'aria-label': `Karriere „${k.name}“ löschen`,
            onclick: () => { if (confirm(`Karriere „${k.name}“ (Stufe ${k.stufe}) endgültig löschen?`)) { this.karriereLoeschen(k.id); aufbauen(); } } }, '✕'))),
        el('div', { class: 'knopfreihe' }, el('button', { onclick: () => {
          if (confirm(`Neue Karriere bei Stufe 1 beginnen?\n\n„${this.spiel.karriere.name}“ (Stufe ${this.spiel.stufe}) bleibt erhalten und kann jederzeit weitergespielt werden.`)) this.neueKarriere();
        } }, icon('flagge', 14), 'Neue Karriere')));
    };
    aufbauen();
    return liste;
  },

  neuStarten() {
    if (!confirm(`Karriere „${this.spiel.karriere.name}“ löschen und von vorne beginnen? Forschung und Leiter-Fortschritt gehen verloren.`)) return;
    this.spiel = { ...neuesSpiel(), karriere: this.spiel.karriere };
    this.lager = null;
    turnierBau.an = false;
    turnierBau.budget = Infinity;
    turnierBau.forschung = false;
    if (this.arena) this.arena.ansicht = 'leiter';
    this.botNeu();
    this.tutorial.zeige(null);
    this.zeigeTab('menue');
    this.tutorial.beimStart();
  },
};

async function start() {
  const lade = document.getElementById('laden');
  try {
    await RAPIER.init();
    dev.an = !VERSAND && !!app.spiel.dev;
    if (VERSAND) document.querySelector('[data-tab="admin"]')?.remove();
    app.botNeu();
    app.garage = new Garage(app);
    app.forschung = new ForschungsAnsicht(app);
    app.arena = new Arena(app, RAPIER);
    app.admin = new AdminAnsicht(app);
    app.quests = new QuestAnsicht(app);
    app.tutorial = new Tutorial(app);
    app.menue = new Hauptmenue(app, document.getElementById('view-menue'));
    app.questMelden(app.questsPruefen()); // alte Spielstände: schon Erreichtes wird gleich gutgeschrieben
    // Die Arena zählt Kämpfe, damit ein Ergebnis nur einmal belohnt wird
    const arenaStart = app.arena.start.bind(app.arena);
    app.kampfNr = 0;
    app.arena.start = () => { app.kampfNr++; arenaStart(); };
    tippStart();
    for (const t of document.querySelectorAll('[data-tab]')) t.addEventListener('click', () => app.zeigeTab(t.dataset.tab));
    // Reiter mit Symbol: bei wenig Platz bleibt nur das Symbol stehen, der Name steht dann im Tooltip
    for (const [tab, symbol] of Object.entries({ arena: 'arena', garage: 'garage', forschung: 'forschung', quests: 'haken' })) {
      const b = document.querySelector(`nav [data-tab="${tab}"]`);
      if (!b) continue;
      b.prepend(icon(symbol, 15));
      b.title ||= b.querySelector('.tab-name')?.textContent || '';
    }
    document.getElementById('menue-knopf').prepend(icon('planschrank', 15));
    app.arena.ansicht = app.spiel.modus === 'turnier' ? 'turnier' : app.spiel.modus === 'arena' ? 'frei' : 'leiter';
    const standKnopf = document.getElementById('spielstand-knopf');
    standKnopf.replaceChildren(icon('speichern', 16), Object.assign(document.createElement('span'), { textContent: 'Spielstand' }));
    standKnopf.addEventListener('click', () => app.standFenster());
    // Controller: Anzeige in der Kopfzeile, Klick erklärt den Stand
    const padKnopf = document.getElementById('pad-knopf');
    padKnopf.replaceChildren(icon('controller', 18));
    padKnopf.addEventListener('click', () => app.arena.padHinweis());
    // Ton an/aus
    let pult = null;
    const tonKnopf = document.getElementById('ton-knopf');
    const tonBild = () => tonKnopf.replaceChildren(icon(ton.aus ? 'stumm' : 'ton', 18));
    tonKnopf.addEventListener('click', () => { ton.schalten(); tonBild(); pult?.alles(); });
    tonBild();
    // Ton-Pult: Lautstärke, Techno/Metal, stumm; alles Weitere eingeklappt (src/musikPult.js)
    document.getElementById('musik-icon').replaceChildren(icon('musik', 16));
    pult = musikPult(document.getElementById('musik-pult-knopf'), tonBild);
    ton.beiStufe = () => pult.alles();
    // Jeder Start beginnt im Hauptmenü (ein angefangenes Tutorial springt danach an seine Stelle). In einer CoMsole-Runde
    // geht es gleich in die Runden-Arena, ohne Tutorial (src/rundeView.js).
    const runde = rundeStart(app);
    if (!runde) app.zeigeTab('menue');
    kopfEinpassen();
    lade.remove();
    if (!runde) app.tutorial.beimStart();
    if (!VERSAND) window.botschmiede = app; // für Fehlersuche in der Konsole
    globalThis.RKA_APP = app; // für die Karte der Fernsteuerung in einer CoMsole-Runde (runde.js)
  } catch (e) {
    console.error(e);
    lade.textContent = `Fehler beim Start: ${e.message}`;
  }
}

// Kopfleiste passt sich der echten Breite an statt festen Fensterbreiten: ist sie zu breit (Laptop, halbes Fenster,
// Browser-Zoom), werden Stufe für Stufe Nebensachen eingespart (styles.css, header.eng1 … eng5), bis alles hineinpasst.
// Gemessen wird nach jeder Änderung der Leiste (Moduswechsel, Reiter, Zähler) und bei jeder Größenänderung.
const ENG_STUFEN = 5;
function kopfEinpassen() {
  const kopf = document.querySelector('body > header');
  if (!kopf) return;
  let geplant = false;
  const passen = () => {
    geplant = false;
    for (let i = 1; i <= ENG_STUFEN; i++) kopf.classList.remove(`eng${i}`);
    for (let i = 1; i <= ENG_STUFEN && kopf.scrollWidth > kopf.clientWidth + 1; i++) kopf.classList.add(`eng${i}`);
  };
  const bald = () => { if (!geplant) { geplant = true; queueMicrotask(passen); } };
  new MutationObserver((liste) => { if (liste.some((m) => m.target !== kopf)) bald(); }).observe(kopf, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  new ResizeObserver(bald).observe(kopf);
  document.fonts?.ready.then(bald);
  passen();
}

start();
