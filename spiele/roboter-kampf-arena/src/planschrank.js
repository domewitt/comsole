// Hildes Planschrank: Im Storymodus erzählt Hilde die Geschichte als Mappe technischer Zeichnungen. Vor einem Kampf
// zeichnet sich das Blatt der Stufe Strich für Strich, während sie (vertont, stimme/hilde/) erzählt; nach dem ersten
// Sieg stempelt sie es ab (GEPRÜFT), nach der ersten Niederlage vermerkt sie Nacharbeit. Im Schrank liegt je Kapitel
// eine Schublade, in der man alle Blätter noch einmal ansehen kann. Im Entwicklermodus sind alle Schubladen und Blätter offen.
import { el } from './ui.js';
import { icon } from './icons.js';
import { ton, STUMM } from './sound.js';
import { kommentar } from './kommentar.js';
import { blattSvg, werkzeuge, BlattSpieler } from './zeichnung.js';
import { zeichneBlatt, hatBlatt, blattDatum } from './blaetter.js';
import { clipSchluessel, ohneRegie } from './erzaehlung.js';
import { hildeBlatt, NACH_SIEG, NACH_NIEDERLAGE, NAME_AUSRUF } from './hilde.js';
import { gesprochenerName } from './namenWalze.js';
import { KAPITEL, storyStufe } from './story.js';
import { dev } from './forschung.js';
import { TonSpeicher, entpacke, neuerAudioKontext } from './tonSpeicher.js';

const STIL_KEY = 'botschmiede.planschrank.stil';
// Darf das Blatt der Stufe n angesehen werden? Erreicht – oder Entwicklermodus (alles frei)
const erreicht = (n, spiel) => dev.an || n <= spiel.stufe;
let liste = null;
const json = (pfad) => fetch(pfad).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
// Domes Sätze und seine Kampfnamen-Ausrufe (stimme/namen/dome.json) – beide über clipSchluessel(Text).
// Auf den Blättern steht der Name im Schriftfeld (src/blaetter.js); laut ruft Dome ihn nur nach dem Kampf aus.
let namen = null;
const namenListe = () => (namen ??= json('stimme/namen/dome.json'));
const clipListe = () => (liste ??= Promise.all([json('stimme/hilde/liste.json'), namenListe()]).then(([a, b]) => ({ ...b, ...a })));

// Ein vertonter Satz: lädt den Clip (Web Audio, wie der Kommentar) und liefert Dauer und Steuerung;
// ohne Clip oder ohne Ton null – dann läuft nur der Untertitel
let eigenerCtx = null;
const puffer = new TonSpeicher(24); // Hildes Bausteine, entpackt bis etwa 3 MB je Clip
function audioCtx() {
  if (ton.ctx) return ton.ctx;
  try { return (eigenerCtx ||= neuerAudioKontext()); } catch { return null; }
}
// Mehrere Clips zu einem Puffer (gleiche Abtastrate, kurze Pause dazwischen). dicht[i]: Clip i geht ohne Absatz in den
// nächsten über (Anrede vor dem Kampfnamen: „Weiter so, Nitrothrasher!“) – dann wird seine Stille am Ende abgeschnitten.
function aneinander(ctx, teile, dicht = []) {
  const sr = teile[0].sampleRate;
  const stueck = teile.map((b, i) => {
    const d = b.getChannelData(0);
    if (!dicht[i]) return { d, luft: Math.round(sr * 0.12) };
    let ende = d.length;
    while (ende > 0 && Math.abs(d[ende - 1]) < 0.01) ende--; // etwa −40 dB
    return { d: d.subarray(0, Math.min(d.length, ende + Math.round(sr * 0.03))), luft: Math.round(sr * 0.04) };
  });
  const laenge = stueck.reduce((s, x, i) => s + x.d.length + (i < stueck.length - 1 ? x.luft : 0), 0);
  const aus = ctx.createBuffer(1, laenge, sr);
  const ziel = aus.getChannelData(0);
  let pos = 0;
  for (const x of stueck) { ziel.set(x.d, pos); pos += x.d.length + x.luft; }
  return aus;
}

// Ein Schritt kann aus mehreren Bausteinen bestehen („Blatt drei. | Ein Bulldozer. | …“, src/hilde.js): Die Clips werden
// zu einem Puffer aneinandergehängt. Fehlt einer, läuft nur der Untertitel.
async function stimme(text) {
  if (STUMM || ton.aus || !text) return null;
  const [liste, nl] = await Promise.all([clipListe(), namenListe()]);
  const stuecke = text.split(' | ').map((t) => clipSchluessel(t.trim()));
  const dateien = stuecke.map((k) => liste[k]);
  const dicht = stuecke.map((_, i) => !!nl[stuecke[i + 1]]); // vor einem Kampfnamen kein Absatz
  const ctx = dateien.every(Boolean) && audioCtx();
  if (!ctx) return null;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const teile = await Promise.all(dateien.map((d) => puffer.hole(d, () => entpacke(ctx, d))));
  if (!teile.every(Boolean)) return null;
  const buf = teile.length === 1 ? teile[0] : aneinander(ctx, teile, dicht);
  const laut = ctx.createGain();
  laut.gain.value = Math.max(0, Math.min(1.2, kommentar.e?.laut ?? 1));
  laut.connect(ctx.destination);
  let quelle = null, start = 0, versatz = 0, laeuft = false;
  return {
    dauer: buf.duration,
    play() { if (laeuft || versatz >= buf.duration) return; quelle = ctx.createBufferSource(); quelle.buffer = buf; quelle.connect(laut); quelle.start(0, versatz); start = ctx.currentTime; laeuft = true; },
    pause() { if (!laeuft) return; versatz += ctx.currentTime - start; quelle.stop(); laeuft = false; },
    stop() { if (laeuft) quelle.stop(); laeuft = false; versatz = buf.duration; },
    zeit() { return laeuft ? versatz + ctx.currentTime - start : versatz; },
  };
}

// Hilde fällt den Kommentatoren nicht ins Wort: Ihr Schlusssatz darf zu Ende laufen (höchstens ein paar Sekunden),
// danach schweigen sie, solange der Planschrank offen ist
async function kommentarAus(max = 6000) {
  const t0 = performance.now();
  while ((kommentar.sprichtGerade || kommentar.warte) && performance.now() - t0 < max) await new Promise((r) => setTimeout(r, 120));
  kommentar.still();
}

// Hintergrundmusik, solange der Planschrank offen ist: ein Stück je Liga (komponiert mit ElevenLabs Music,
// werkzeug/musik/planschrank.mjs), von der leisen Hinterhof-Melodie bis zur Hymne des Weltfinales; die Ruhmeshalle
// spielt das Weltfinale. Der Schrank spielt die Liga, in der man gerade steht, eine Mappe die Liga ihrer Schublade.
// Die Kampf- und Menümusik blendet dafür aus. Jedes Stück läuft endlos: Kurz vor dem Ende blendet es weich in den
// Anfang über; beim Wechsel der Liga blenden die Stücke ineinander.
// Innerhalb einer Liga dreht jede Stufe das Stück etwas weiter auf (stufeKlang): von Stufe 1 zu 10 bis zu 7 % schneller
// (gut ein Halbton höher), heller (Tiefpass öffnet sich) und lauter – der Bosskampf klingt so am dollsten.
const MUSIK = { datei: (k) => `musik/planschrank/liga${String(k).padStart(2, '0')}.opus`, bis: 120, ueber: 3, wechsel: 2.5 };
const ligaVon = (n) => Math.max(1, Math.min(10, Math.ceil((n || 1) / 10)));
const stufeInLiga = (n) => (n > 100 ? 10 : ((Math.max(1, n || 1) - 1) % 10) + 1);
const stufeKlang = (s) => { const t = (Math.max(1, Math.min(10, s || 1)) - 1) / 9; return { tempo: 1 + 0.07 * t, laut: 0.85 + 0.3 * t, hell: 4500 * 4.5 ** t }; };
// Entpackt ist ein Stück rund 20 MB groß: Nur das laufende und das ausblendende bleiben im Speicher
const musikPuffer = new TonSpeicher(2);
const musik = {
  gain: null, spur: null, duckt: false,
  ziel() { return 0.9 * (ton.e?.musik ?? 1) * (this.duckt ? 0.62 : 1); },
  // Stück der Liga k in der Ausprägung der Stufe s (1–10) spielen (läuft es schon so, passiert nichts)
  async an(k = 1, s = 1) {
    if (STUMM || ton.aus || ton.musikAus) return;
    k = Math.max(1, Math.min(10, k || 1));
    s = Math.max(1, Math.min(10, s || 1));
    if (this.spur?.k === k && this.spur.s === s) return;
    const ctx = audioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!this.gain) {
      this.gain = ctx.createGain();
      this.gain.gain.value = 0;
      this.gain.connect(ton.ctx === ctx && ton.gesamt ? ton.gesamt : ctx.destination);
      this.gain.gain.setTargetAtTime(this.ziel(), ctx.currentTime, 1.2);
    }
    const klang = stufeKlang(s);
    const alt = this.spur, spur = this.spur = { k, s, quellen: new Set(), uhr: null, g: ctx.createGain(), filter: ctx.createBiquadFilter() };
    spur.g.gain.value = klang.laut;
    spur.filter.type = 'lowpass';
    spur.filter.frequency.value = Math.min(klang.hell, ctx.sampleRate / 2 - 100);
    spur.filter.Q.value = 0.5;
    if (alt) this.ende(alt, MUSIK.wechsel);
    const datei = MUSIK.datei(k);
    const buf = await musikPuffer.hole(datei, () => entpacke(ctx, datei));
    if (!buf || this.spur !== spur || !this.gain) return;
    spur.g.connect(spur.filter).connect(this.gain);
    // in Echtzeit: schneller abgespielt ist das Stück entsprechend kürzer
    const bis = Math.min(MUSIK.bis, buf.duration) / klang.tempo, ue = MUSIK.ueber;
    const runde = (t, einblenden) => {
      const q = ctx.createBufferSource(), f = ctx.createGain();
      q.buffer = buf;
      q.playbackRate.value = klang.tempo;
      q.connect(f).connect(spur.g);
      f.gain.setValueAtTime(einblenden ? 0 : 1, t);
      if (einblenden) f.gain.linearRampToValueAtTime(1, t + einblenden);
      f.gain.setValueAtTime(1, t + bis - ue);
      f.gain.linearRampToValueAtTime(0, t + bis);
      q.start(t);
      q.stop(t + bis + 0.05);
      spur.quellen.add(q);
      q.onended = () => spur.quellen.delete(q);
      const naechste = t + bis - ue; // früh vorplanen: Hintergrund-Tabs drosseln Timer auf bis zu eine Minute
      spur.uhr = setTimeout(() => { if (this.spur === spur) runde(naechste, ue); }, Math.max(0, (naechste - ctx.currentTime - 75) * 1000));
    };
    runde(ctx.currentTime + 0.05, alt ? MUSIK.wechsel : 0);
  },
  ende(spur, dauer) {
    clearTimeout(spur.uhr);
    const t = spur.g.context.currentTime;
    spur.g.gain.cancelScheduledValues(t);
    spur.g.gain.setValueAtTime(spur.g.gain.value, t);
    spur.g.gain.linearRampToValueAtTime(0, t + dauer);
    setTimeout(() => { spur.quellen.forEach((q) => { try { q.stop(); } catch { /* schon zu Ende */ } }); spur.g.disconnect(); spur.filter.disconnect(); }, dauer * 1000 + 200);
  },
  aus() {
    const g = this.gain;
    if (!g) return;
    if (this.spur) this.ende(this.spur, 1.6);
    this.spur = null;
    this.gain = null;
    g.gain.cancelScheduledValues(g.context.currentTime);
    g.gain.setTargetAtTime(0, g.context.currentTime, 0.35);
    setTimeout(() => g.disconnect(), 2000);
  },
  ducken(an) {
    this.duckt = an;
    if (this.gain) { const t = this.gain.context.currentTime; this.gain.gain.cancelScheduledValues(t); this.gain.gain.setTargetAtTime(this.ziel(), t, 0.5); }
  },
};

// Spiel-Musik weg, solange der Schrank offen ist
function spielMusik(an) {
  if (!ton.ctx || !ton.weichen) return;
  ton.weichen.gain.cancelScheduledValues(ton.ctx.currentTime);
  ton.weichen.gain.setTargetAtTime(an ? 1 : 0, ton.ctx.currentTime, an ? 0.6 : 0.4);
}

// Musik unter der Erzählung leiser
function ducken(an) { musik.ducken(an); }

const SCHRIFTEN = ['400 12px "Barlow Condensed"', '500 12px "Barlow Condensed"', '600 12px "Barlow Condensed"', '500 19px Caveat', '600 19px Caveat'];

export class Planschrank {
  constructor(app) {
    this.app = app;
    this.wurzel = null;
    this.spieler = null;
    this.zu = null;
  }

  get stil() { try { return localStorage.getItem(STIL_KEY) || 'papier'; } catch { return 'papier'; } }
  set stil(v) { try { localStorage.setItem(STIL_KEY, v); } catch { /* nur bis zum Neuladen */ } }

  offen() { return !!this.wurzel; }

  aufbauen() {
    if (this.wurzel) return this.wurzel;
    this.wurzel = el('div', { class: 'ps-overlay', role: 'dialog', 'aria-label': 'Domes Planschrank' });
    this.taste = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.zu?.(); }
      // Leertaste: weiter mit dem Hauptknopf („Zum Kampf“, „Zum Bericht“) – zum Durchklicken. P hält Hilde an.
      else if (e.key === ' ' && !e.repeat) { const k = this.wurzel?.querySelector('.ps-knoepfe button.primaer'); if (k) { e.preventDefault(); e.stopPropagation(); k.click(); } }
      else if (e.key.toLowerCase() === 'p' && this.spieler && this.pauseKnopf?.isConnected) { e.preventDefault(); e.stopPropagation(); this.pauseKnopf.click(); }
    };
    window.addEventListener('keydown', this.taste, true);
    document.body.appendChild(this.wurzel);
    requestAnimationFrame(() => this.wurzel?.classList.add('da'));
    spielMusik(false);
    ton.ruhe?.();
    return this.wurzel;
  }

  schliessen() {
    this.spieler?.anhalten();
    this.spieler = null;
    ducken(false);
    musik.aus();
    spielMusik(true);
    window.removeEventListener('keydown', this.taste, true);
    this.wurzel?.remove();
    this.wurzel = null;
    this.zu = null;
  }

  // Ein Blatt zeigen. g = Gegner der Stufe; nachKampf = { sieg } stempelt sofort; geprueft = am Ende stumm abstempeln.
  // Liefert ein Promise, das beim Schließen erfüllt wird.
  async blatt(n, g, { nachKampf = null, geprueft = false, knopf = 'Zum Kampf', zurueck = null } = {}) {
    if (!hatBlatt(n)) return;
    const wurzel = this.aufbauen();
    musik.an(ligaVon(n), stufeInLiga(n));
    this.spieler?.anhalten();
    wurzel.innerHTML = '';
    const svg = blattSvg();
    svg.classList.toggle('pause', this.stil === 'pause');
    svg.classList.toggle('papier', this.stil !== 'pause');
    const untertitel = el('p', { class: 'ps-untertitel' });
    const figur = el('div', { class: 'ps-figur', title: 'Dome · Ingenieur, erzählt' }, 'D');
    const texte = [...hildeBlatt(n, g, storyStufe(n))];
    const zeigeSatz = (text) => {
      untertitel.innerHTML = '';
      return ohneRegie(text).split(' ').map((w, i) => { const s = el('span', {}, (i ? ' ' : '') + w); untertitel.appendChild(s); return s; });
    };
    let fertig;
    const ende = new Promise((r) => { fertig = r; });
    const schliessen = () => { if (zurueck) { this.spieler?.anhalten(); this.spieler = null; ducken(false); zurueck(); } else this.schliessen(); fertig(); };
    this.zu = schliessen;

    this.pauseKnopf = el('button', { class: 'ghost klein', title: 'Dome anhalten (Taste P) – die Leertaste geht weiter', onclick: () => { const an = !this.spieler.pausiert; this.spieler.pause(an); this.pauseKnopf.replaceChildren(icon(an ? 'start' : 'pause', 14), an ? 'Weiter' : 'Pause'); } }, icon('pause', 14), 'Pause');
    const stilKnopf = el('button', { class: 'ghost klein', onclick: () => { const p = svg.classList.toggle('pause'); svg.classList.toggle('papier', !p); this.stil = p ? 'pause' : 'papier'; stilKnopf.lastChild.textContent = p ? 'Papier' : 'Lichtpause'; } }, icon('story', 14), el('span', {}, this.stil === 'pause' ? 'Papier' : 'Lichtpause'));
    const knoepfe = el('div', { class: 'ps-knoepfe' },
      nachKampf ? null : this.pauseKnopf,
      nachKampf ? null : el('button', { class: 'ghost klein', onclick: () => this.spieler.allesZeigen(texte[texte.length - 1]) }, icon('tempo', 14), 'Überspringen'),
      nachKampf ? null : el('button', { class: 'ghost klein', onclick: () => abspielen() }, icon('nochmal', 14), 'Neu zeichnen'),
      stilKnopf,
      el('button', { class: 'primaer', onclick: schliessen }, icon(zurueck ? 'planschrank' : nachKampf ? 'haken' : 'start', 16), knopf));
    wurzel.append(el('div', { class: 'ps-tisch' },
      el('div', { class: 'ps-rahmen' }, svg),
      el('div', { class: 'ps-leiste' }, figur, untertitel, knoepfe)));

    const z = werkzeuge(svg);
    const sf = zeichneBlatt(z, n, g, this.app.spiel?.aussehen?.name?.trim() || null);
    await Promise.all(SCHRIFTEN.map((f) => document.fonts.load(f).catch(() => null)));
    await new Promise((r) => requestAnimationFrame(r));
    if (this.wurzel !== wurzel) return ende;
    const sp = this.spieler = new BlattSpieler(svg, {
      stimme, untertitel: zeigeSatz,
      spricht: (an) => { figur.classList.toggle('spricht', an); ducken(an); },
    });
    sp.vorbereiten();
    const datum = blattDatum(n);
    const abspielen = async () => {
      sp.platzLeeren?.();
      svg.querySelector('.ps-stempelplatz').innerHTML = '';
      const ganz = await sp.abspielen(texte);
      if (ganz && geprueft && this.spieler === sp) sp.stempeln({ sieg: true, stufe: n, datum, feld: sf.geprueft, text: null });
    };
    if (nachKampf) {
      sp.allesZeigen();
      untertitel.innerHTML = '';
      const grund = nachKampf.sieg ? NACH_SIEG[n] : NACH_NIEDERLAGE[n % NACH_NIEDERLAGE.length];
      // Zum Schluss ruft Dome den Kampfnamen aus (nur wenn er aus der Walze stammt und vertont ist)
      const kn = gesprochenerName(this.app.spiel?.aussehen);
      const aus = kn && NAME_AUSRUF[nachKampf.sieg ? 'sieg' : 'niederlage'];
      const ruf = aus && `${aus[Math.floor(Math.random() * aus.length)]} | ${kn.wort}`;
      const text = [grund, ruf].filter(Boolean).join(' | ') || null;
      kommentarAus().then(() => new Promise((r) => setTimeout(r, 350)))
        .then(() => { if (this.spieler === sp) sp.stempeln({ sieg: nachKampf.sieg, stufe: n, datum, feld: sf.geprueft, text }); });
    } else { kommentar.still(); abspielen(); }
    return ende;
  }

  // Der Schrank: zehn Schubladen (Kapitel), die erste enthält die Blätter der Hinterhof-Liga
  schrank(spiel, gegnerFuer) {
    const wurzel = this.aufbauen();
    musik.an(ligaVon(spiel?.stufe), stufeInLiga(spiel?.stufe));
    this.spieler?.anhalten();
    this.spieler = null;
    ducken(false);
    wurzel.innerHTML = '';
    this.zu = () => this.schliessen();
    const laden = KAPITEL.map((K) => {
      const stufen = Array.from({ length: 10 }, (_, i) => K.nr * 10 - 9 + i);
      const mitBlatt = stufen.filter(hatBlatt);
      const offen = mitBlatt.length && erreicht(stufen[0], spiel);
      return el('button', { class: 'ps-lade', disabled: !offen, title: offen ? `Kapitel ${K.nr}: ${K.name} aufziehen` : mitBlatt.length ? 'Noch nicht erreicht' : 'Diese Schublade ist noch leer', onclick: () => this.mappe(K, spiel, gegnerFuer) },
        el('span', { class: 'ps-schild' }, el('b', {}, `KAP. ${String(K.nr).padStart(2, '0')}`), el('i', {}, K.name)),
        offen ? el('span', { class: 'ps-hinweis' }, 'aufziehen') : icon('schloss', 15),
        el('span', { class: 'ps-griff' }));
    });
    wurzel.append(el('div', { class: 'ps-schrank' },
      el('h2', {}, 'Domes Planschrank'),
      el('p', { class: 'ps-unter' }, 'Zehn Schubladen. Eine Karriere.'),
      el('div', { class: 'ps-korpus' }, ...laden),
      el('button', { class: 'ghost', onclick: () => this.schliessen() }, icon('arena', 16), 'Zurück')));
  }

  // Inhalt einer Schublade: die Blätter des Kapitels als Mappe
  mappe(K, spiel, gegnerFuer) {
    const wurzel = this.aufbauen();
    const jetzt = ligaVon(spiel?.stufe);
    musik.an(K.nr, K.nr < jetzt ? 10 : K.nr === jetzt ? stufeInLiga(spiel?.stufe) : 1);
    wurzel.innerHTML = '';
    this.zu = () => this.schrank(spiel, gegnerFuer);
    const karten = Array.from({ length: 10 }, (_, i) => K.nr * 10 - 9 + i).filter(hatBlatt).map((n) => {
      const frei = erreicht(n, spiel), geprueft = n < spiel.stufe;
      const g = frei ? gegnerFuer(n) : null;
      return el('button', { class: `ps-karte ${geprueft ? 'geprueft' : ''}`, disabled: !frei,
        onclick: () => this.blatt(n, g, { geprueft, knopf: 'Zurück zur Mappe', zurueck: () => this.mappe(K, spiel, gegnerFuer) }) },
        el('small', {}, `Blatt ${n - K.nr * 10 + 10} / 10`),
        el('b', {}, n === 1 ? 'Werkstatt und Erstbau' : frei ? g.name : '· · ·'),
        el('span', {}, frei ? `Stufe ${n}${g?.boss ? ' · Boss' : ''}` : 'noch nicht gezeichnet'),
        geprueft ? el('em', { class: 'ps-mini-stempel' }, 'GEPRÜFT') : null,
        frei ? null : icon('schloss', 14));
    });
    wurzel.append(el('div', { class: 'ps-mappe' },
      el('h2', {}, `Kapitel ${K.nr} · ${K.name}`),
      el('p', { class: 'ps-unter' }, K.info),
      el('div', { class: 'ps-karten' }, ...karten),
      el('button', { class: 'ghost', onclick: () => this.schrank(spiel, gegnerFuer) }, icon('planschrank', 16), 'Zurück zum Schrank')));
  }
}
