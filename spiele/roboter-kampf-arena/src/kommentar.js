// Live-Kommentar mit zwei Stimmen: Knolle (A, der Rufer) ruft die Aktion, Staubi (B, der Einheizer) fängt auf und legt
// drauf. Die Bausteine stehen in kommentar/0*.md (→ src/baukasten.js), zusammengesetzt werden sie in src/regie.js.
// Die alten Sätze von Dome und Sebastian (src/saetze.js) liefern nur noch Vorrang und Pausen je Ereignis.
// Die Arena meldet, was passiert (melde), der Regisseur entscheidet, was davon gesagt wird, und spielt es Teil für Teil
// ab: als vertonter Clip aus stimme/elevenlabs/knolle und …/staubi (werkzeug/stimme/vertone-elevenlabs.mjs), sonst mit der
// Computerstimme des Browsers. Dazu läuft der Satz als Untertitel mit dem Namen des Sprechers unten im HUD.
//
// Der Regisseur sorgt dafür, dass es nicht nervt:
// - Jede Art von Ereignis hat einen Vorrang (K.o. schlägt Krit schlägt Rammen) und eine eigene Mindestpause.
// - Zwischen zwei Sätzen liegt je nach Redefreude eine Pause; Wichtiges darf sie überspringen.
// - Läuft gerade ein Satz, wartet höchstens ein weiterer – der wichtigste. Was nach 1,5 s noch nicht dran war, fällt weg.
// - Sehr Wichtiges (K.o., Finisher) unterbricht den laufenden Satz.
// - Sebastian nennt den Zustand der Bots in Prozent, sobald einer eine Schwelle unterschreitet; das Tempo des Kampfs
//   (langsames Abtasten … Inferno) ergibt sich aus den Einschlägen je Zeit.
// - Ist lange nichts passiert, füllen die beiden die Stille: Lagebericht, Geplänkel.
// - Während gesprochen wird, wird die Musik leiser (ton.stimmeDucken).
import { ton, STUMM } from './sound.js';
import { clipSchluessel } from './erzaehlung.js';
import { SAETZE, SPRECHER as ALTE_SPRECHER, GESCHICHTE, FARBEN, clipId, prozentText } from './saetze.js';
import { Regie, kennt, istVorlage, fuelle } from './regie.js';
import { WAFFEN_PROFIL } from './zonen.js';
import { TonSpeicher, entpacke } from './tonSpeicher.js';

const KEY = 'botschmiede.kommentar';
const CLIP_MAX = 60; // so viele Kommentar-Clips bleiben entpackt im Speicher (je Clip grob 0,3–1 MB)
// Wiedergabe für Sebastian: Bassfilter erst ab 90 Hz statt 140, danach gut doppelt so laut (+7 dB)
const SEBASTIAN_KLANG = { name: 'sebastian', tief: 90, nach: 2.2 };

export const SPRECHER = { ...ALTE_SPRECHER, A: { name: 'Knolle', rolle: 'der Rufer' }, B: { name: 'Staubi', rolle: 'der Einheizer' } };
export const MODERATOR = SPRECHER.A;
// Ereignisse, die es nur im Baukasten gibt (Vorrang, Mindestpause in s, ab welcher Redefreude)
const EXTRA = { plauderei: { prio: 1, pause: 90, ab: 2 } };
// Knolle spricht mit der Ersatzstimme von Dome, Staubi mit der von Sebastian
const RUFER = (wer) => wer === 'D' || wer === 'A';

export const REDE = ['aus', 'wenig', 'normal', 'viel'];
// Pause zwischen zwei Sätzen (s) und nach wie vielen Sekunden Stille von selbst etwas kommt
const ABSTAND = [Infinity, 6, 2.8, 1.2];
const STILLE = [Infinity, 22, 11, 6];

// stimmeD/stimmeS: Browser-Stimmen für den Fall, dass ein Satz nicht vertont ist; tempo/hoehe gelten nur für die.
// hallenklang: vertonte Clips klingen wie aus den Hallenlautsprechern.
export const KOMMENTAR_STANDARD = { rede: 2, laut: 1, tempo: 1.05, hoehe: 1, stimmeD: '', stimmeS: '', untertitel: true, hallenklang: true };
const laden = () => {
  try {
    const e = JSON.parse(localStorage.getItem(KEY) || '{}');
    delete e.stimme; delete e.stimmeK; // frühere Einstellungen (Ersatzstimme der früheren Kollegin) passen nicht mehr zu Sebastian
    return { ...KOMMENTAR_STANDARD, ...e };
  } catch { return { ...KOMMENTAR_STANDARD }; }
};

// Bekannte deutsche Systemstimmen (macOS, Windows, Chrome) nach Geschlecht
const FRAUEN = /anna|petra|helena|katja|hedda|marlene|vicki|sandy|shelley|flo|grandma|google deutsch|female|weiblich/i;
const MAENNER = /markus|yannick|stefan|hans|martin|eddy|reed|rocko|grandpa|male|männlich/i;

// Ereignisse, bei denen die Seite davon abhängt, wen es trifft (z), nicht wer handelt (a): „du“ = es trifft den Spieler
const UEBER_ZIEL = new Set(['zustand75', 'zustand50', 'zustand25', 'raus', 'saege', 'sektion', 'sektion_deckel', 'sektion_front', 'sektion_links', 'sektion_rechts', 'sektion_heck', 'sektion_waffe']);
// Ereignisse am Kampfende: „du“ = der Spieler gewinnt
const NACH_SIEGER = new Set(['sieg', 'siegKo', 'teamSieg', 'jury', 'turnierWeiter_gruppe', 'turnierWeiter_achtel', 'turnierWeiter_viertel', 'turnierWeiter_halb', 'turnierWeiter_finale']);
// Ereignisse, bei denen es um den Verlierer geht (wer in die Grube fällt, wer aufgibt)
const NACH_VERLIERER = new Set(['grube', 'aufgabe']);

// Was die Browser-Stimme anders aussprechen soll, als es geschrieben steht (vertonte Clips brauchen das nicht)
const AUSSPRACHE = [[/K\.\s?[oO]\./g, 'Ka-oh'], [/\bFP\b/g, 'Forschungspunkte'], [/×/g, ' mal '], [/„|“/g, '']];

// So reagiert die Halle auf ein Ereignis – auch wenn der Kommentar aus ist oder den Satz auslässt: [Reaktion, Stärke]
const REAKTION = {
  hallo: [['applaus', 0.7], ['jubel', 0.5]], halloBoss: [['ohh', 0.6], ['applaus', 0.5]], halloLegende: [['johlen', 0.8]],
  halloFrei: [['jubel', 0.8], ['applaus', 0.6]], halloTeam: [['jubel', 0.8], ['applaus', 0.6]],
  turnier_gruppe: [['applaus', 0.8]], turnier_achtel: [['applaus', 0.8], ['jubel', 0.5]], turnier_viertel: [['applaus', 0.8], ['jubel', 0.6]],
  turnier_halb: [['jubel', 0.8], ['applaus', 0.7]], turnier_finale: [['johlen', 1]], nochZwei: [['jubel', 0.8]], nochDrei: [['jubel', 0.5]],
  glueck: [['jubel', 1]], krit: [['jubel', 0.6]], sektion: [['uuh', 0.8]], wurf: [['uuh', 0.6]], rueckschlag: [['uuh', 0.5]],
  combo: [['jubel', 0.6]], teamCombo: [['johlen', 1], ['applaus', 0.8]], rausch: [['jubel', 0.7]], raus: [['jubel', 0.8]], hausbot: [['jubel', 0.8]],
  zustand25: [['uuh', 0.5]], tempo3: [['jubel', 0.7]], wende: [['jubel', 0.7]], zehn: [['jubel', 0.4]],
  finisherAngebot: [['applaus', 0.8], ['jubel', 0.7]], finisher: [['johlen', 1]], siegFinisher: [['applaus', 1]],
  sieg: [['johlen', 1]], siegKo: [['johlen', 1]], grube: [['johlen', 0.9]], jury: [['applaus', 1]],
  teamSieg: [['johlen', 1]], aufgabe: [['ohh', 0.8]],
  turnierWeiter_gruppe: [['applaus', 0.9]], turnierWeiter_achtel: [['johlen', 0.8]], turnierWeiter_viertel: [['johlen', 0.9]],
  turnierWeiter_halb: [['johlen', 1]], turnierWeiter_finale: [['johlen', 1], ['applaus', 1]],
};

// Tempo des Kampfs: Einschläge in den letzten FENSTER Sekunden. Stufe 0 Abtasten, 1 normal, 2 heiß, 3 Inferno.
const FENSTER = 8;
const TEMPO_AB = [0, 2, 6, 12];

class Kommentar {
  constructor() {
    this.e = laden();
    // Stumm (?stumm): keine Stimme, keine Clips – nur Untertitel
    this.ss = typeof window !== 'undefined' && !STUMM ? window.speechSynthesis : null;
    this.stimmen = [];
    this.sprichtGerade = null;   // { art, prio, teile, seit }
    this.warte = null;
    this.letzte = {};            // art → Zeitpunkt (s)
    this.benutzt = {};           // Pool → zuletzt benutzte Sätze
    this.letzterSatz = -99;
    this.reagiert = {};
    this.box = null;
    this.clips = {};             // Clip-Schlüssel → Datei (aus stimme/baukasten.json)
    this.puffer = new TonSpeicher(CLIP_MAX); // Clip-Schlüssel → Promise<AudioBuffer>, nur die zuletzt gehörten
    this.regie = new Regie((s, l) => this.waehle(s, l));
    if (this.ss) {
      this.stimmenHolen();
      this.ss.addEventListener?.('voiceschanged', () => this.stimmenHolen());
    }
    if (typeof fetch !== 'undefined' && !STUMM) this.clipsLaden();
  }

  async clipsLaden() {
    try {
      const r = await fetch('stimme/baukasten.json');
      this.clips = r.ok ? await r.json() : {};
      // Knolles Kampfnamen (Namens-Walze, werkzeug/stimme/namen.mjs): ein Clip je Wort, Schlüssel „name:…“
      const n = await fetch('stimme/namen/knolle.json');
      if (n.ok) for (const [k, d] of Object.entries(await n.json())) this.clips[`name:${k}`] = d;
    } catch { /* noch nichts vertont – dann spricht die Browser-Stimme */ }
    this.beiStimmen?.();
  }

  get clipAnzahl() { return Object.keys(this.clips).length; }

  // Clip laden und entschlüsseln, einmal je Clip; null, wenn es ihn nicht gibt oder kein Ton läuft
  // Entpackt behält er nur die zuletzt gebrauchten CLIP_MAX Clips – sonst wächst der Speicher mit jedem Kampf
  // (auf dem Handy beendet der Browser den Tab dann ohne Meldung). Ältere holt der Browser bei Bedarf aus seinem Zwischenspeicher.
  clip(id) {
    if (!this.clips[id] || !ton.ctx) return null;
    return this.puffer.hole(id, () => entpacke(ton.ctx, this.clips[id]));
  }

  stimmenHolen() {
    this.stimmen = this.ss.getVoices().filter((v) => /^de/i.test(v.lang));
    this.beiStimmen?.();
  }

  get moeglich() { return !!this.ss || this.clipAnzahl > 0; }
  get an() { return this.e.rede > 0 && (this.moeglich || this.e.untertitel); }
  jetzt() { return performance.now() / 1000; }

  setze(name, wert) {
    if (name === null) this.e = { ...KOMMENTAR_STANDARD };
    else this.e[name] = wert;
    try { localStorage.setItem(KEY, JSON.stringify(this.e)); } catch { /* ohne Speicher gilt es nur bis zum Neuladen */ }
    if (this.e.rede === 0) this.still();
  }

  // Browser-Stimme je Sprecher: die gewählte, sonst eine passende deutsche – lokale zuerst (keine Netzverzögerung)
  stimme(wer) {
    if (!this.stimmen.length && this.ss) this.stimmenHolen();
    const s = this.stimmen;
    const frau = (v) => FRAUEN.test(v.name) && !MAENNER.test(v.name);
    const mann = (v) => MAENNER.test(v.name);
    const gewaehlt = s.find((v) => v.name === (RUFER(wer) ? this.e.stimmeD : this.e.stimmeS));
    if (gewaehlt) return gewaehlt;
    if (RUFER(wer)) return s.find((v) => v.localService && /markus|yannick/i.test(v.name)) || s.find((v) => v.localService && mann(v)) || s.find(mann) || s[0] || null;
    // Sebastian: eine andere Männerstimme als Dome, damit man die beiden auseinanderhält
    const dome = this.stimme('D');
    const andererMann = (v) => mann(v) && v !== dome;
    return s.find((v) => v.localService && andererMann(v)) || s.find(andererMann) || s.find((v) => v !== dome && !frau(v)) || s[0] || null;
  }

  // Stimmen für die Auswahl im Musikpult: passende zuerst
  stimmenListe(wer) {
    const passt = (v) => MAENNER.test(v.name);
    return [...this.stimmen].sort((a, b) => passt(b) - passt(a) || b.localService - a.localService || a.name.localeCompare(b.name));
  }

  // ---------- Regisseur ----------
  // Die Arena meldet ein Ereignis. daten: a (wer handelt), z (wen es trifft), sieger, p/q (Prozent)
  // frei: ohne die Mindestpause zwischen zwei Sätzen (für die Vorstellung gleich nach der Begrüßung)
  melde(art, daten = {}, { frei = false } = {}) {
    let def = SAETZE[art] || EXTRA[art];
    // Nur in einem echten Kampf – die Messung im Balance-Tab simuliert auch, soll aber stumm bleiben
    if (!def || !this.kampf) return false;
    // Die Halle reagiert immer, nur nicht zweimal auf dasselbe direkt hintereinander
    if (REAKTION[art] && this.jetzt() - (this.reagiert[art] ?? -99) > 1.5) {
      this.reagiert[art] = this.jetzt();
      for (const [r, s] of REAKTION[art]) ton.publikumRuft?.(r, s);
    }
    // Abgerissene Sektion: meist die genauere Ansage mit Tipp (sektion_deckel …), manchmal die allgemeine
    if (art === 'sektion' && SAETZE[`sektion_${daten.sek}`] && Math.random() < 0.75) { art = `sektion_${daten.sek}`; def = SAETZE[art]; }
    if (!this.an || this.e.rede < def.ab || (!def.d && !def.s && !kennt(art))) return false;
    const seite = this.seite(art, daten);
    const t = this.jetzt();
    if (t - (this.letzte[art] ?? -99) < def.pause) return false;
    // Zwischen zwei Sätzen Luft lassen – Wichtiges (ab Vorrang 3) darf vor
    if (!frei && def.prio < 3 && t - this.letzterSatz < ABSTAND[this.e.rede]) return false;
    const stuecke = this.baue(art, def, seite, daten);
    if (!stuecke.length) return false;
    const neu = { art, prio: def.prio, teile: stuecke, seit: t };
    for (const tl of stuecke) tl.puffer = this.clip(tl.clip); // schon mal laden
    if (this.sprichtGerade) {
      // K.o. und Finisher reißen das Mikro an sich
      if (def.prio >= 5 || def.prio >= this.sprichtGerade.prio + 2) { this.abbrechen(); this.sprich(neu); return true; }
      if (!this.warte || this.warte.prio <= neu.prio) this.warte = neu;
      return true;
    }
    this.sprich(neu);
    return true;
  }

  // Um wessen Farbe es geht: der Bot, der handelt (a), den es trifft (z), der gewinnt oder verliert – oder direkt eine
  // Teamnummer (team). Ergebnis: { seite: 'blau' | 'rot' | 'andere', farbe }. Die Moderatoren sind neutral: Sie reden
  // nie den Spieler an, sondern über die Farben; im Zweikampf ist Blau der Spieler, Rot der Gegner.
  seite(art, { a, z, sieger, verlierer, team }) {
    const bezug = NACH_SIEGER.has(art) ? sieger : NACH_VERLIERER.has(art) ? verlierer : UEBER_ZIEL.has(art) ? (z || a) : (a?.teamNr !== undefined ? a : z);
    const nr = team ?? bezug?.teamNr;
    if (nr === undefined || nr === null) return { seite: 'blau', farbe: FARBEN[0], ohneBezug: true };
    return { seite: nr === 0 ? 'blau' : nr === 1 ? 'rot' : 'andere', farbe: FARBEN[nr] || FARBEN[0] };
  }

  // Einen Satz aus dem Baukasten zusammensetzen (Knolle und Staubi)
  baue(art, def, { farbe, ohneBezug }, daten) {
    const runden5 = (x) => Math.max(0, Math.min(100, Math.round((x ?? 0) / 5) * 5));
    const mehr = (this.arenaJetzt?.bots?.length || 0) > 2;
    const bk = this.regie.baue(art, def.prio, { farbe: !ohneBezug, spielerGewinnt: daten.spielerGewinnt, mehr }, this.kampf, this.e.rede);
    if (bk?.length) {
      // Lagebericht nennt beide: erst den Spieler, dann den Gegner
      const farben = art === 'lage' ? [FARBEN[daten.sp?.teamNr] || FARBEN[0], FARBEN[daten.ge?.teamNr] || FARBEN[1]] : [farbe];
      let nf = 0;
      return bk.flatMap(({ wer, text, laut }) => {
        // Kampfname aus der Walze: ein Wort, ein Clip
        if (text === '{kampfname}') {
          const kn = this.kampf?.kampfname;
          return kn ? [{ wer, text: `${kn.wort}!`, clip: `name:${clipSchluessel(kn.wort)}` }] : [];
        }
        if (text === '{p}' || text === '{q}') text = prozentText(runden5(text === '{p}' ? daten.p : daten.q));
        else if (text === '{farbe}') { const f = farben[Math.min(nf++, farben.length - 1)]; text = laut ? `${f.toUpperCase()}!` : `${f}!`; }
        else if (istVorlage(text)) text = fuelle(text, farben[Math.min(nf++, farben.length - 1)], runden5(daten.p), runden5(daten.q));
        return { wer, text, clip: clipId(wer, text) };
      });
    }
    // Ohne Baustein schweigen Knolle und Staubi (Dome und Sebastian sind nicht mehr vertont)
    return [];
  }

  // Satz ziehen, ohne die letzten paar zu wiederholen
  waehle(schluessel, liste) {
    const zuletzt = this.benutzt[schluessel] ||= [];
    const frei = liste.filter((s) => !zuletzt.includes(s));
    const auswahl = frei.length ? frei : liste;
    const s = auswahl[Math.floor(Math.random() * auswahl.length)];
    zuletzt.push(s);
    while (zuletzt.length > Math.floor(liste.length * 0.6)) zuletzt.shift();
    return s;
  }

  sprich(satz) {
    // Ein Kapitel der Geschichte ist erzählt, sobald es tatsächlich beginnt – dann merkt es sich der Spielstand
    if (satz.art?.startsWith('geschichte_')) {
      const g = this.gedaechtnis(this.arenaJetzt);
      if (g && !g.gehoert.includes(satz.art)) { g.gehoert.push(satz.art); this.arenaJetzt.app.speichern?.(); }
    }
    const t = this.jetzt();
    this.letzte[satz.art] = t;
    this.letzterSatz = t;
    this.warte = null;
    this.sprichtGerade = satz;
    ton.stimmeDucken?.(true);
    this.teil(satz, 0);
  }

  // Teil i eines Satzes sprechen, danach den nächsten. Aufeinanderfolgende Teile desselben Sprechers stehen zusammen im Untertitel.
  async teil(satz, i) {
    if (this.sprichtGerade !== satz) return;
    if (i >= satz.teile.length) return this.fertig(satz);
    const tl = satz.teile[i], vorher = satz.teile[i - 1];
    if (!vorher || vorher.wer !== tl.wer) {
      const text = [];
      for (let j = i; j < satz.teile.length && satz.teile[j].wer === tl.wer; j++) text.push(satz.teile[j].text);
      this.untertitel(tl.wer, text.join(' '));
    }
    let weg = false;
    // Sprecherwechsel: kurze Atempause, damit es wie ein Gespräch klingt
    const weiter = () => {
      if (weg) return;
      weg = true;
      clearTimeout(this.notbremse);
      const naechster = satz.teile[i + 1];
      setTimeout(() => this.teil(satz, i + 1), naechster && naechster.wer !== tl.wer ? 280 : 60);
    };
    clearTimeout(this.notbremse);
    // 1. vertonter Clip
    const puffer = tl.puffer && this.e.laut > 0 ? await tl.puffer : null;
    if (this.sprichtGerade !== satz) return;
    if (puffer) {
      // Sebastian über seinen eigenen, lauteren Weg (tiefe Stimme: weniger Bassfilter, Anhebung hinter dem Kompressor)
      this.quelle = ton.spieleStimme(puffer, this.e.laut, this.e.hallenklang, weiter, tl.wer === 'S' ? SEBASTIAN_KLANG : undefined);
      this.notbremse = setTimeout(weiter, (puffer.duration + 1.5) * 1000);
      return;
    }
    // 2. Browser-Stimme
    if (this.ss && this.e.laut > 0 && !ton.aus) {
      const u = new SpeechSynthesisUtterance(AUSSPRACHE.reduce((s, [a, b]) => s.replace(a, b), tl.text));
      const v = this.stimme(tl.wer);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'de-DE';
      // Dome spricht schneller und höher, je wichtiger, desto aufgeregter; Sebastian ruhiger
      const dom = RUFER(tl.wer), auf = Math.max(0, satz.prio - 2);
      u.rate = Math.min(2, this.e.tempo * (dom ? 1.12 + auf * 0.06 : 0.95));
      u.pitch = Math.min(2, this.e.hoehe * (dom ? 1.08 + auf * 0.05 : 0.98));
      u.volume = Math.min(1, this.e.laut);
      u.onend = u.onerror = weiter;
      this.ss.speak(u);
      // Chrome meldet manchmal kein onend: spätestens dann gilt der Teil als gesagt
      this.notbremse = setTimeout(weiter, 2500 + tl.text.length * 110 / this.e.tempo);
      return;
    }
    // 3. nur Untertitel: so lange stehen lassen, wie das Vorlesen ungefähr dauern würde
    this.notbremse = setTimeout(weiter, 500 + tl.text.length * 55);
  }

  fertig(satz) {
    if (this.sprichtGerade !== satz) return;
    this.sprichtGerade = null;
    this.quelle = null;
    clearTimeout(this.notbremse);
    this.letzterSatz = this.jetzt();
    clearTimeout(this.ausblenden);
    this.ausblenden = setTimeout(() => this.box?.classList.remove('an'), 1400);
    const w = this.warte;
    this.warte = null;
    // Was zu lange gewartet hat, ist nicht mehr live – weg damit
    if (w && this.jetzt() - w.seit < 1.5) { this.sprich(w); return; }
    ton.stimmeDucken?.(false);
  }

  abbrechen() {
    this.sprichtGerade = null;
    clearTimeout(this.notbremse);
    try { this.quelle?.stop(); } catch { /* schon zu Ende */ }
    this.quelle = null;
    this.ss?.cancel();
  }

  // Alles verstummt (Pause, Arena verlassen)
  still() {
    this.warte = null;
    this.abbrechen();
    clearTimeout(this.ausblenden);
    this.box?.classList.remove('an');
    ton.stimmeDucken?.(false);
  }

  // Arena verlassen: Stimme aus, Halle still; beim Weiterspielen kommt das Publikum zurück (siehe takt)
  weg() {
    this.still();
    if (this.kampf) this.kampf.pausiert = true;
    ton.publikumAn?.(false);
  }

  untertitel(wer, text) {
    if (!this.box || !this.e.untertitel) return;
    clearTimeout(this.ausblenden);
    this.box.querySelector('b').textContent = SPRECHER[wer].name;
    this.box.querySelector('p').textContent = text;
    this.box.dataset.wer = wer;
    this.box.classList.remove('an', 'neu');
    void this.box.offsetWidth;
    this.box.classList.add('an', 'neu');
  }

  // Zum Ausprobieren im Musikpult: eine Begrüßung, ohne dass ein Kampf läuft
  probe() {
    this.still();
    const stuecke = this.baue('hallo', SAETZE.hallo, { seite: 'blau', farbe: FARBEN[0] }, {});
    for (const tl of stuecke) tl.puffer = this.clip(tl.clip);
    this.sprich({ art: 'probe', prio: 3, teile: stuecke, seit: this.jetzt() });
  }

  // ---------- Lage im Kampf ----------
  // Ein Einschlag (Waffentreffer oder Rammstoß) – daraus ergibt sich das Tempo des Kampfs
  einschlag() {
    if (this.kampf) this.kampf.einschlaege.push(this.jetzt());
  }

  // Einmal je Bild aus der Arena: Pause, ablaufende Zeit, Zustand, Tempo, Stille füllen
  takt(arena) {
    const k = this.kampf;
    if (!k || !arena.laeuft) return;
    // Pause: Stimme verstummt, das Publikum wird still – und kommt mit dem Weiterspielen zurück
    if (arena.pause) {
      if (this.sprichtGerade || this.warte) this.still();
      if (!k.pausiert) { k.pausiert = true; ton.publikumAn?.(false); }
      return;
    }
    if (k.pausiert) { k.pausiert = false; ton.publikumAn?.(true); }
    if (!k || arena.countdown > 0 || arena.finisher?.laeuft || arena.ausstehend) return;
    const sp = arena.spieler, ge = arena.gegner;
    if (!sp || !ge) return;
    const t = this.jetzt();
    const mehr = (arena.bots?.length || 0) > 2;
    if (mehr) this.mehrkampf(arena);
    const rest = (arena.kampfZeit ?? 180) - arena.zeit;
    if (!k.minute && rest <= 60 && rest > 50) { k.minute = true; this.melde('minute'); }
    if (!k.zehn && rest <= 10 && rest > 5) { k.zehn = true; this.melde('zehn'); }

    // Zustand: jede Schwelle je Bot einmal ansagen, die tiefste zuerst
    const prozent = (b) => Math.max(0, Math.round(b.integritaet() * 100));
    // (im Mehrkampf nur die kritische Schwelle, sonst redet niemand mehr über etwas anderes)
    for (const b of mehr ? arena.bots : [sp, ge]) {
      if (b.raus) continue;
      const p = prozent(b), schon = k.schwelle.get(b) ?? 100;
      const neu = p < 25 ? 25 : mehr ? 100 : p < 50 ? 50 : p < 75 ? 75 : 100;
      if (neu < schon && this.melde(`zustand${neu}`, { z: b, p })) k.schwelle.set(b, neu);
    }

    // Spielstand nach Unversehrtheit (nur im Zweikampf); eine Wende zählt erst bei deutlichem Vorsprung
    if (!mehr) {
      const a = sp.integritaet(), b = ge.integritaet();
      const vorn = a - b > 0.12 ? sp : b - a > 0.12 ? ge : null;
      if (vorn && k.vorn && vorn !== k.vorn && arena.zeit > 15) this.melde('wende', { a: vorn, z: vorn === sp ? ge : sp });
      if (vorn) k.vorn = vorn;
    }

    // Tempo: Stufe aus den Einschlägen der letzten Sekunden; angesagt wird erst, wenn sie zwei Sekunden hält
    while (k.einschlaege.length && t - k.einschlaege[0] > FENSTER) k.einschlaege.shift();
    const n = k.einschlaege.length;
    const stufe = TEMPO_AB.reduce((s, ab, i) => (n >= ab ? i : s), 0);
    if (stufe !== k.tempoKandidat) { k.tempoKandidat = stufe; k.tempoSeit = t; }
    if (stufe !== k.tempo && t - k.tempoSeit > 2 && arena.zeit > 6) {
      k.tempo = stufe;
      ton.setzeErregung?.(stufe);
      // „gesagt“ ist die zuletzt angesagte Stufe: Ruhe nach dem Sturm gibt es nur, wenn der Sturm auch angesagt war
      if (stufe === 0) { if (this.melde('tempo0')) k.gesagt = 0; }
      else if (stufe >= 2 && stufe > k.gesagt) { if (this.melde(`tempo${stufe}`)) k.gesagt = stufe; }
      else if (stufe === 1 && k.gesagt >= 2) { if (this.melde('tempoRuhe')) k.gesagt = 1; }
    }

    // Vorstellung: kurz nach der Begrüßung kommt die Waffe des Gegners (und was er sonst so mitbringt)
    if (!k.vorgestellt && !this.sprichtGerade && t - this.letzterSatz > 0.8 && arena.zeit < 40) {
      this.fakt(arena, { frei: true });
      // Beide Waffen gehören zur Vorstellung: Steht noch eine an, kommt sie im nächsten freien Moment
      k.vorgestellt = !k.fakten[0]?.art.startsWith('fakt_waffe_');
    }
    // Ein Kapitel der Geschichte, sobald es nach der Vorstellung ruhig ist (höchstens eins je Kampf)
    if (k.vorgestellt && !k.geschichte && !this.sprichtGerade && t - this.letzterSatz > 3 && arena.zeit > 10) {
      k.geschichte = true;
      this.kapitel(arena);
    }
    // Stille füllen: Statistik, Fachsimpeln über den Aufbau, Lagebericht in Prozent oder eine Beobachtung
    if (!this.sprichtGerade && t - this.letzterSatz > STILLE[this.e.rede] && arena.zeit > 4) {
      // Nur Sachliches: keine Plaudereien, keine Füllsprüche („Ich hab Hunger! Auf Schrott!“) – lieber still
      if (Math.random() < 0.35 && this.statistik(arena)) { /* gesagt */ }
      else if (k.fakten.length && Math.random() < 0.7) this.fakt(arena);
      else if (!mehr) this.melde('lage', { sp, ge, p: prozent(sp), q: prozent(ge) });
      else if (k.tempo === 0) this.melde('tempo0');
      this.letzterSatz = Math.max(this.letzterSatz, t - STILLE[this.e.rede] + 4); // nicht jedes Bild neu versuchen
    }
  }

  // Ein neuer Kampf beginnt
  // Was der Kommentar sich im Spielstand merkt: erzählte Kapitel, Niederlagen je Stufe, laufende Serie
  gedaechtnis(arena) {
    const sp = arena?.app?.spiel;
    if (!sp) return null;
    sp.kommentar ||= {};
    sp.kommentar.gehoert ||= [];
    sp.kommentar.verloren ||= {};
    sp.kommentar.serie ||= 0;
    return sp.kommentar;
  }

  // Das nächste noch nicht erzählte Kapitel, das zur erreichten Stufe passt
  kapitel(arena) {
    // Knolle und Staubi haben keine Hintergrundgeschichte – die Kapitel gehörten zu Dome und Sebastian
    if (SPRECHER.A) return false;
    const g = this.gedaechtnis(arena), sp = arena.app.spiel;
    if (!g || !this.kampf?.aufbau) return false;
    const stand = Math.max(sp.beste || 1, sp.stufe || 1);
    const naechstes = GESCHICHTE.find(([ab, art]) => ab <= stand && !g.gehoert.includes(art));
    this.arenaJetzt = arena; // als erzählt gilt es erst, wenn es wirklich gesprochen wird (siehe sprich)
    return !!naechstes && this.melde(naechstes[1], {}, { frei: true });
  }

  // Statistik im Kampf: wer mehr ausgeteilt hat, wer mehr drückt, ob es viele Treffer gab
  statistik(arena) {
    const sp = arena.spieler, ge = arena.gegner, k = this.kampf;
    if (!sp?.statistik || !ge?.statistik) return false;
    const a = sp.statistik, b = ge.statistik, wahl = [];
    const sa = a.schadenAusgeteilt || 0, sb = b.schadenAusgeteilt || 0;
    if (Math.max(sa, sb) > 30 && Math.max(sa, sb) >= 1.6 * Math.max(1, Math.min(sa, sb))) wahl.push(['stat_schaden', sa > sb ? sp : ge]);
    const ag = (a.aggression || 0) + (b.aggression || 0);
    if (arena.zeit > 30 && ag > 5) { const anteil = (a.aggression || 0) / ag; if (anteil > 0.65) wahl.push(['stat_aggression', sp]); else if (anteil < 0.35) wahl.push(['stat_aggression', ge]); }
    if ((a.treffer || 0) + (b.treffer || 0) >= 15) wahl.push(['stat_treffer', null]);
    const frisch = wahl.filter(([art]) => !k.statGesagt?.has(art));
    if (!frisch.length) return false;
    const [art, wer] = frisch[Math.floor(Math.random() * frisch.length)];
    if (!this.melde(art, wer ? { a: wer } : {})) return false;
    (k.statGesagt ||= new Set()).add(art);
    return true;
  }

  // Mehrkampf: wie viele noch fahren – jeder gegen jeden: „nur noch drei“, „nur noch zwei“; im Team: ein Team ist allein
  mehrkampf(arena) {
    const k = this.kampf, drin = arena.bots.filter((b) => !b.raus);
    const teams = new Set(arena.bots.map((b) => b.teamNr));
    if (teams.size === arena.bots.length) {
      if (drin.length === 3 && arena.bots.length > 3 && !k.nochDrei) { k.nochDrei = true; this.melde('nochDrei'); }
      if (drin.length === 2 && !k.nochZwei) { k.nochZwei = true; this.melde('nochZwei'); }
      return;
    }
    for (const nr of teams) {
      const im = arena.bots.filter((b) => b.teamNr === nr), uebrig = im.filter((b) => !b.raus).length;
      if (im.length > 1 && uebrig === 1 && !(k.allein ||= new Set()).has(nr)) { k.allein.add(nr); this.melde('teamAllein', { team: nr }); }
    }
  }

  // Die nächste Tatsache über den Aufbau der Bots ansagen (jede nur einmal je Kampf)
  fakt(arena, opt = {}) {
    const k = this.kampf;
    while (k?.fakten.length) {
      const f = k.fakten.shift();
      if (this.melde(f.art, { a: f.wer === 'sp' ? arena.spieler : arena.gegner }, opt)) return true;
    }
    return false;
  }

  // Was es über die beiden Bots zu erzählen gibt: verbaute Teile, Material gegen Waffe, wer wo vorn liegt.
  // Zuerst die Waffe des Gegners (die Vorstellung), dann Duell und Vergleich, der Rest gemischt.
  sammleFakten(aufbau) {
    if (!aufbau?.sp || !aufbau?.ge) return [];
    const typ = (kf) => String(kf.waffe || 'keine').replace(/\d+$/, '');
    const art = (kf) => WAFFEN_PROFIL[typ(kf)]?.art || 'wurf';
    const gibt = (a) => !!SAETZE[a];
    const teileVon = (kf, wer) => ['antrieb', 'material', 'front', 'chassis', 'akku', 'steuerung', 'radschutz', 'aufrichter', 'magnet', 'assistent', 'fahrwerk']
      .map((slot) => ({ art: `fakt_${slot}_${kf[slot]}`, wer }))
      .concat({ art: `fakt_heckwaffe_${String(kf.heckwaffe || 'keine').replace(/\d+$/, '')}`, wer }, (kf.extras || []).map((x) => ({ art: `fakt_extras_${x}`, wer })))
      .filter((f) => gibt(f.art));
    const mischen = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
    // Beide Waffen gleich zu Beginn: erst der Gegner, dann der Spieler
    const vorn = [{ art: `fakt_waffe_${typ(aufbau.ge)}`, wer: 'ge' }, { art: `fakt_waffe_${typ(aufbau.sp)}`, wer: 'sp' }];
    const mitte = [];
    // Panzermaterial gegen die Waffe der Gegenseite
    if (gibt(`duell_${aufbau.sp.material}_${art(aufbau.ge)}`)) mitte.push({ art: `duell_${aufbau.sp.material}_${art(aufbau.ge)}`, wer: 'sp' });
    if (gibt(`duell_${aufbau.ge.material}_${art(aufbau.sp)}`)) mitte.push({ art: `duell_${aufbau.ge.material}_${art(aufbau.sp)}`, wer: 'ge' });
    // Werte vergleichen: deutlicher Unterschied = Vorteil für eine Seite
    for (const w of ['tempo', 'panzerung', 'angriff', 'wendigkeit', 'stabilitaet']) {
      const d = (aufbau.werteSp?.[w] ?? 0) - (aufbau.werteGe?.[w] ?? 0);
      if (Math.abs(d) >= 18) mitte.push({ art: `vorteil_${w}`, wer: d > 0 ? 'sp' : 'ge' });
    }
    const rest = [...teileVon(aufbau.ge, 'ge'), ...teileVon(aufbau.sp, 'sp')];
    if (aufbau.pilot) rest.push({ art: `fakt_pilot_${aufbau.pilot}`, wer: 'ge' });
    rest.push({ art: 'fakt_pilot_mensch', wer: 'sp' });
    return [...vorn, ...mischen(mitte), ...mischen(rest)].filter((f) => gibt(f.art));
  }

  // modus: Mehrkampf-Modus (duell, team2, team3, frei4, frei6), runde: Turnierrunde (gruppe … finale),
  // turnier: { format, klasse, preis, spieltag, tage, menschen, forschung, zweier } (src/regie.js turnierHallo)
  start(arena, { art, stufe, boss, legende, anzahl, aufbau, modus, runde, turnier, story, halle, kampfname }) {
    this.arenaJetzt = arena;
    this.still();
    this.letzte = {};
    this.letzterSatz = this.jetzt();
    this.reagiert = {};
    ton.setzeErregung?.(1);
    ton.publikumAn?.(true);
    this.spieler = arena.spieler;
    this.kampf = { minute: false, zehn: false, vorn: null, schwelle: new Map(), einschlaege: [], tempo: 1, tempoKandidat: 1, tempoSeit: 0, gesagt: 1, fakten: this.sammleFakten(aufbau), vorgestellt: !aufbau, aufbau, art, stufe, runde, turnier, boss, legende, modus, story, halle, kampfname };
    // Bilanz: Revanche gegen einen Gegner, an dem man schon gescheitert ist, oder eine laufende Serie – kommt vor der Vorstellung
    const g = aufbau && this.gedaechtnis(arena);
    if (g) {
      const verloren = art === 'leiter' ? g.verloren[stufe] || 0 : 0;
      const vorab = verloren >= 3 ? 'revanche3' : verloren ? 'revanche' : g.serie >= 3 ? 'serie_sieg' : g.serie <= -2 ? 'serie_pech' : null;
      if (vorab) this.kampf.fakten.unshift({ art: vorab, wer: 'sp' });
    }
    // Begrüßung je nach Kampf: Turnierrunde, Teamkampf, jeder gegen jeden, Legende, Boss oder ein normaler Zweikampf
    const hallo = art === 'turnier' && SAETZE[`turnier_${runde}`] ? `turnier_${runde}`
      : art === 'mehr' && /^team/.test(modus || '') ? 'halloTeam'
      : art === 'mehr' && /^frei/.test(modus || '') ? 'halloFrei'
      : legende ? 'halloLegende' : boss ? 'halloBoss' : 'hallo';
    this.melde(hallo, {});
  }

  // Der Kampf ist entschieden
  ende(arena, e) {
    const sp = arena.spieler;
    const sieger = e.sieger, verlierer = e.verlierer || (e.art === 'Aufgabe' ? sp : arena.bots?.find((b) => b.teamNr !== sieger?.teamNr));
    const d = { sieger, verlierer, spielerGewinnt: !!sieger && sieger.teamNr === sp?.teamNr };
    const teamkampf = (arena.bots?.length || 0) > 2 && new Set(arena.bots.map((b) => b.teamNr)).size < arena.bots.length;
    const runde = this.kampf?.art === 'turnier' && this.kampf.runde;
    // Nach einem Finisher haben Dome und Sebastian schon das letzte Wort – nur noch Applaus.
    // Im Turnier zählt, wie es für Blau weitergeht; im Teamkampf gewinnt ein Team; sonst je nach Art des Endes.
    const art = e.art === 'Finisher' ? 'siegFinisher'
      : runde && SAETZE[`turnierWeiter_${runde}`] ? `turnierWeiter_${runde}`
      : e.art === 'Aufgabe' ? 'aufgabe' : e.art === 'Jury' ? 'jury' : /Grube/.test(e.grund || '') ? 'grube'
      : teamkampf ? 'teamSieg' : e.art === 'K.o.' ? 'siegKo' : 'sieg';
    this.melde(art, d);
    // Bilanz fürs Gedächtnis: Niederlagen je Stufe und die Serie (positiv = Siege am Stück, negativ = Niederlagen)
    const g = this.kampf?.aufbau && this.gedaechtnis(arena);
    if (g) {
      const gewonnen = !!sieger && sieger.teamNr === sp.teamNr;
      if (this.kampf.art === 'leiter') {
        if (gewonnen) delete g.verloren[this.kampf.stufe];
        else g.verloren[this.kampf.stufe] = (g.verloren[this.kampf.stufe] || 0) + 1;
      }
      g.serie = gewonnen ? Math.max(0, g.serie) + 1 : Math.min(0, g.serie) - 1;
      arena.app.speichern?.();
    }
    this.kampf = null;
    // Nach dem Jubel leert sich langsam die Halle
    clearTimeout(this.leeren);
    this.leeren = setTimeout(() => { if (!this.kampf) ton.publikumAn?.(false); }, 6000);
  }
}

export const kommentar = new Kommentar();
