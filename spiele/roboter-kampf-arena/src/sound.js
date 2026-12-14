// Geräusche komplett aus dem Synthesizer (Web Audio). Musik ebenfalls – außer eine Richtung bringt Aufnahmen mit
// (siehe „aufnahmen“ unten und musik/QUELLEN.md); fehlen die Dateien, spielt der Synthesizer.
// Geräusche bestehen aus gefiltertem Rauschen und kurzen Schlägen, bewusst ohne Dauertöne und Pieptöne.
// Der Browser erlaubt Ton erst nach dem ersten Klick oder Tastendruck.
import { neuerAudioKontext } from './tonSpeicher.js';

const KEY = 'botschmiede.ton.aus', KEY_MUSIK = 'botschmiede.musik.grund', KEY_ART = 'botschmiede.musik.art';
const KEY_PULT = 'botschmiede.ton.pult';
// „?stumm“ in der Adresse: kein Ton und keine Stimme, ohne die gespeicherten Einstellungen anzufassen (für Tests)
export const STUMM = typeof location !== 'undefined' && new URLSearchParams(location.search).has('stumm');

// Einstellungen aus dem Musikpult (Kopfzeile). Lautstärken sind Faktoren (1 = Standard), abkuehlen in Sekunden
// (0 = nie), aufnahmen = echte Geräusch-Aufnahmen statt nur Synthesizer, fahren = Lautstärke von Fahren, Reifen und
// Waffenmotor, nachklang = Faktor auf NACHKLANG (wie lange Blech nachscheppert), tempo gilt nur für den Synthesizer, fest[richtung] = Platz des fest gewählten Stücks (-1 = nach Stufe).
export const PULT_STANDARD = {
  gesamt: 1, musik: 1, effekte: 1, hall: 0.35, publikum: 1,
  aufnahmen: true, fahren: 1, nachklang: 1,
  menueMusik: true, tempo: 1,
  kritSchub: true, proKrit: 1, abkuehlen: 12, kritLuecke: true, ducken: true, finisherMusik: true,
  fest: {},
};
const pultLaden = () => {
  try { return { ...PULT_STANDARD, ...JSON.parse(localStorage.getItem(KEY_PULT) || '{}') }; } catch { return { ...PULT_STANDARD }; }
};
// So viele Sekunden darf eine Aufnahme je Art klingen, dann wird sie kurz ausgeblendet – manche Aufnahmen scheppern
// sonst bis zu 2,5 s nach. Der Regler „Nachklang“ im Pult multipliziert diese Werte.
const NACHKLANG = { metall_schwer: 0.35, metall_leicht: 0.25, aufprall: 0.4, splitter: 0.7, crash: 1.0 };
const AUSBLENDEN = 0.12;
// Lesbarer Name eines Stücks aus dem Dateinamen: „hard_battle_2_bpm140.ogg“ → „Hard battle 2“
export const stueckName = (datei) => {
  const s = datei.split('/').pop().replace(/\.\w+$/, '').replace(/_?bpm\d+/, '').replace(/^finisher_/, '').replace(/^stufe0?(\d+)$/, 'Stufe $1').replace(/_/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// Musik: zwei Richtungen (Techno, Metal), jede in zehn Stufen – 1 ist fast nur Fläche, 10 ist Vollgas. Richtung und
// Grundstufe stellt der Spieler ein; im Kampf schiebt jeder kritische Treffer die Musik eine Stufe höher, ohne Krit
// kühlt sie wieder ab.
// Bei Aufnahmen wechselt das Stück im Kampf nur aufwärts (siehe „Aufnahmen“ unten).
export const MUSIK_STUFEN = 10;
// bpm: Tempo des Ersatz-Synthesizers (spielt nur, wenn die Aufnahmen fehlen) bei Stufe 1 und bei Stufe 10.
// aufnahmen: echte Stücke, je Stufe eins (komponiert mit ElevenLabs Music, siehe musik/QUELLEN.md und
// werkzeug/musik/komponiere.mjs). „ab“ ist die Stufe, ab der ein Stück spielt. bpm braucht der taktgenaue Wechsel
// (ohne bpm wird sofort weich übergeblendet), schlaege = Schläge je Takt (Standard 4). von/bis (Sekunden) ist die
// Schleife, laut der Pegel (Standard 0,9 – gleicht unterschiedlich laut gemischte Stücke an). Tempo, Schleife und
// Pegel misst werkzeug/musik/vermesse.mjs (Ziel etwa -11,3 LUFS).
// finisher: ein eigenes Stück nur für den Finisher, härter als alle anderen. Es gehört zu keiner Stufe; seine Schleife
// beginnt am Ausbruch (von), dort setzt es jedes Mal ein („einsatz“ zählt ab von, Standard 0). Sein „laut“ bringt die
// 13 Sekunden ab dem Ausbruch auf etwa -10 LUFS, also etwas über die übrigen Stücke.
// Fehlt die Datei, nimmt der Finisher das härteste Stück der Liste.
const stuecke = (ordner, ...liste) => liste.map(([name, bpm, ab, mehr]) => ({ datei: `musik/${ordner}/${name}`, bpm, ab, ...mehr }));
export const MUSIK_ARTEN = {
  techno: { name: 'Techno', bpm: [120, 152], aufnahmen: stuecke('techno',
    ['stufe01.opus', 125.998, 1, { von: 3.83, bis: 64.784, laut: 0.94 }],
    ['stufe02.opus', 126.999, 2, { von: 3.794, bis: 64.267, laut: 0.96 }],
    ['stufe03.opus', 127.956, 3, { von: 3.78, bis: 63.8, laut: 1 }],
    ['stufe04.opus', 129.001, 4, { von: 3.737, bis: 63.272, laut: 1.12 }],
    ['stufe05.opus', 131.997, 5, { von: 3.706, bis: 61.889, laut: 1.06 }],
    ['stufe06.opus', 134.032, 6, { von: 3.604, bis: 60.904, laut: 1.03 }],
    ['stufe07.opus', 135.282, 7, { von: 3.539, bis: 60.309, laut: 0.94 }],
    ['stufe08.opus', 136.985, 8, { von: 3.52, bis: 59.585, laut: 1.06 }],
    ['stufe09.opus', 138.999, 9, { von: 3.48, bis: 58.732, laut: 0.99 }],
    ['stufe10.opus', 139.982, 10, { von: 3.016, bis: 51.023, laut: 1.02 }]),
    finisher: { datei: 'musik/techno/finisher.opus', bpm: 139.992, von: 12.872, bis: 33.445, laut: 1.27 } },
  metal: { name: 'Metal', bpm: [112, 186], aufnahmen: stuecke('metal',
    ['stufe01.opus', 99.992, 1, { von: 4.515, bis: 81.321, laut: 1.06 }],
    ['stufe02.opus', 101.011, 2, { von: 4.466, bis: 80.498, laut: 0.96 }],
    ['stufe03.opus', 102.991, 3, { von: 4.264, bis: 78.834, laut: 0.87 }],
    ['stufe04.opus', 116.01, 4, { von: 4.055, bis: 70.257, laut: 0.83 }],
    ['stufe05.opus', 102.999, 5, { von: 3.828, bis: 69.071, laut: 0.84 }],
    ['stufe06.opus', 102.937, 6, { von: 3.533, bis: 59.489, laut: 0.83 }],
    ['stufe07.opus', 102.993, 7, { von: 3.516, bis: 59.442, laut: 0.76 }],
    ['stufe08.opus', 103.011, 8, { von: 3.082, bis: 49.679, laut: 0.82 }],
    ['stufe09.opus', 103.049, 9, { von: 4.097, bis: 50.677, laut: 0.74 }],
    ['stufe10.opus', 102.981, 10, { von: 4.092, bis: 41.38, laut: 0.73 }]),
    finisher: { datei: 'musik/metal/finisher.opus', bpm: 103.013, von: 10.652, bis: 29.29, laut: 0.99 } },
};
// Aufnahmen klingen je Stufe unterschiedlich offen (Tiefpass): Die unterste Stufe eines Stücks ist gedämpft, die
// oberste offen – so steigert sich auch zwischen zwei Stückwechseln etwas. Stufe 1 ist besonders dumpf.
const AUFNAHME_DUMPF = 4500, AUFNAHME_OFFEN = 20000, AUFNAHME_STUFE1 = 1200;
// So viele Sekunden läuft ein Stück im Kampf mindestens, bevor ein Krit das nächste holt (Finisher ausgenommen)
const AUFNAHME_BLEIBT = 8;
// ab/bis: erste und letzte Stufe, auf der das Stück spielt
// Ruhige Menümusik (CC0, eingelesen mit werkzeug/musik/menue_einlesen.py, Liste in musik/menue/liste.json): läuft
// überall außerhalb des Kampfes, ein Stück nach dem anderen. Fehlt die Liste, spielt im Menü wie früher die
// Kampfmusik auf der Grundstufe.
const MENUE_UEBER = 6; // Sekunden Überblendung zwischen zwei Menüstücken
const MENUE_MINDESTENS = 90; // kurze Schleifen laufen mehrmals, bis ein Stück etwa so viele Sekunden gespielt hat

export function aufnahmeFilter(ab, bis, stufe) {
  if (stufe <= 1) return AUFNAHME_STUFE1;
  const p = bis > ab ? (stufe - ab) / (bis - ab) : 1;
  return AUFNAHME_DUMPF * (AUFNAHME_OFFEN / AUFNAHME_DUMPF) ** Math.max(0, Math.min(1, p));
}
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// Alles in a-Moll, acht Takte: A A A A F F G G
const GRUND = [33, 33, 33, 33, 29, 29, 31, 31];
const STAB = [[57, 60, 64], [57, 60, 64], [57, 60, 64], [57, 60, 64], [53, 57, 60], [53, 57, 60], [55, 59, 62], [55, 59, 62]];
// Melodie: vier Töne je Takt
const MELODIE = [[69, 72, 76, 72], [74, 72, 71, 67], [69, 72, 76, 79], [77, 76, 74, 72], [65, 69, 72, 69], [72, 71, 69, 65], [67, 71, 74, 71], [74, 72, 71, 74]];
// Acid-Linie über 16 Schritte: Halbtöne über dem Grundton, null = Pause
const LINIE = [0, 0, 12, 0, null, 3, 0, 12, 0, null, 10, 0, 7, 12, null, 0];
const AKZENT = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0];

// Formanten der Vokale für den Publikums-Chor: [Frequenz, Güte, Anteil]
const VOKALE = {
  a: [[800, 5, 1], [1250, 6, 0.6], [2600, 8, 0.25]],
  e: [[550, 5, 1], [1900, 7, 0.55], [2600, 8, 0.3]],
  o: [[480, 5, 1], [850, 6, 0.5], [2500, 8, 0.15]],
  u: [[330, 5, 1], [750, 6, 0.4], [2400, 8, 0.1]],
};

class Ton {
  constructor() {
    this.ctx = null;
    this.aus = localStorage.getItem(KEY) === '1';
    this.e = pultLaden();
    // Grundstufe: 0 = aus, 1–10. „schub“ sind die Stufen, die Krits im laufenden Kampf draufgelegt haben.
    const gespeichert = parseInt(localStorage.getItem(KEY_MUSIK) ?? '4', 10);
    this.grund = gespeichert >= 0 && gespeichert <= MUSIK_STUFEN ? gespeichert : 4;
    this.schub = 0;
    // Aufnahmen: Platz des härtesten Stücks, das im laufenden Kampf schon lief
    this.halt = 0;
    this.letzterKrit = 0;
    const art = localStorage.getItem(KEY_ART);
    this.art = MUSIK_ARTEN[art] ? art : 'techno';
    this.letzter = {};
    this.stil = 'menue';
    this.schritt = 0;
    // Der Browser erlaubt Ton erst nach einer echten Geste. Auf dem Handy zählt pointerdown dabei nicht,
    // erst das Loslassen (pointerup/touchend) oder der Klick – darum auf alle hören.
    const wecken = () => this.start();
    for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, wecken, { passive: true, capture: true });
    document.addEventListener('click', (e) => { if (e.target.closest?.('button')) this.klick(); });
  }

  // Kontext fortsetzen und einmal ein stilles Stück abspielen – Safari auf dem iPhone gibt den Ton erst danach frei
  aufwecken() {
    const c = this.ctx;
    if (c.state !== 'running') c.resume?.().catch(() => {});
    try {
      const q = c.createBufferSource();
      q.buffer = c.createBuffer(1, 1, 22050);
      q.connect(c.destination);
      q.start(0);
    } catch { /* egal – resume reicht meist */ }
  }

  start() {
    if (STUMM) return; // ohne Audio-Kontext schweigen alle Geräusche und die Musik
    if (this.ctx) { if (this.ctx.state !== 'running') this.aufwecken(); return; }
    if (!(window.AudioContext || window.webkitAudioContext)) return;
    // iPhone: als Wiedergabe statt als Umgebungston anmelden, sonst schweigt das Spiel, solange der Stummschalter an ist
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* ältere Browser */ }
    const c = this.ctx = neuerAudioKontext();
    this.aufwecken();
    // Signalwege: Geräusche und Musik haben je einen eigenen Bus und treffen sich erst am Ende im Begrenzer. So drückt
    // die Musik die Kampfgeräusche nicht mehr leiser (früher hingen beide an einem gemeinsamen Kompressor).
    // Begrenzer am Ausgang: fängt nur Spitzen ab, quetscht nicht
    const grenze = c.createDynamicsCompressor();
    grenze.threshold.value = -2;
    grenze.knee.value = 0;
    grenze.ratio.value = 20;
    grenze.attack.value = 0.002;
    grenze.release.value = 0.12;
    grenze.connect(c.destination);
    this.ausgang = grenze; // Abgriff für die Replay-Aufnahme
    this.gesamt = c.createGain();
    this.gesamt.gain.value = this.gesamtLaut();
    this.gesamt.connect(grenze);
    // Geräusche: verdichtet und dann kräftig angehoben – Schläge kommen nach vorn
    const sfxDruck = c.createDynamicsCompressor();
    sfxDruck.threshold.value = -22;
    sfxDruck.knee.value = 6;
    sfxDruck.ratio.value = 4;
    sfxDruck.attack.value = 0.003;
    sfxDruck.release.value = 0.15;
    const anheben = c.createGain();
    anheben.gain.value = 1.8;
    sfxDruck.connect(anheben).connect(this.gesamt);
    this.master = c.createGain();
    this.master.gain.value = this.effekteLaut();
    this.master.connect(sfxDruck);
    // Verzerrer für Geräusche: macht aus dumpfen Schlägen ein knirschendes Krachen
    this.sfxZerre = c.createWaveShaper();
    const kurve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) kurve[i] = Math.tanh((i / 512 - 1) * 5);
    this.sfxZerre.curve = kurve;
    this.sfxZerre.oversample = '2x';
    const zerrTon = c.createBiquadFilter();
    zerrTon.type = 'lowpass';
    zerrTon.frequency.value = 5000;
    const zerrLaut = c.createGain();
    zerrLaut.gain.value = 0.7;
    this.sfxZerre.connect(zerrTon).connect(zerrLaut).connect(this.master);
    // Hallennachhall für Geräusche (Stärke im Pult)
    const hallDauer = 1.6, hallPuffer = c.createBuffer(2, c.sampleRate * hallDauer, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = hallPuffer.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
    const sfxHall = c.createConvolver();
    sfxHall.buffer = hallPuffer;
    this.sfxHallLaut = c.createGain();
    this.sfxHallLaut.gain.value = this.e.hall;
    this.master.connect(sfxHall);
    sfxHall.connect(this.sfxHallLaut).connect(this.gesamt);
    this.sfxHall = sfxHall;
    this.musik = c.createGain();
    this.musik.gain.value = this.musikLaut();
    // „luecke“ reißt bei einem Krit kurz ein Loch in die Musik (siehe kritLuecke), „weichen“ duckt sie bei harten
    // Treffern ein wenig weg (siehe weiche)
    this.luecke = c.createGain();
    this.weichen = c.createGain();
    // „stimme“ zieht die Musik herunter, solange der Live-Kommentar spricht (siehe stimmeDucken)
    this.stimme = c.createGain();
    this.musik.connect(this.luecke).connect(this.weichen).connect(this.stimme).connect(this.gesamt);
    // Eine Sekunde weißes Rauschen als Rohstoff für alle Geräusche
    const puffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = puffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.rauschPuffer = puffer;
    // Flammenwerfer: durchlaufendes Rauschen, das nur bei Feuer hörbar wird
    const quelle = c.createBufferSource();
    quelle.buffer = puffer;
    quelle.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.6;
    this.flammeGain = c.createGain();
    this.flammeGain.gain.value = 0;
    quelle.connect(filter).connect(this.flammeGain).connect(this.master);
    quelle.start();
    // Laufende Rotoren: je Bot ein tiefes, leises Brummen (Sägezahn hinter einem Tiefpass – ohne Heulen)
    this.brummen = [0, 1].map(() => {
      const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 40;
      f.type = 'lowpass';
      f.frequency.value = 180;
      g.gain.value = 0;
      o.connect(f).connect(g).connect(this.master);
      o.start();
      return { o, g };
    });
    // Musik-Taktgeber: plant die nächsten Schritte immer ein Stück im Voraus
    this.naechster = c.currentTime + 0.1;
    this.publikumBauen();
    this.geraeuscheLaden();
    setInterval(() => this.takt(), 60);
  }

  // Ganzer Ton an/aus: Geräusche, Musik, Publikum und Kommentar. aus = true/false setzt, ohne Wert wird umgeschaltet.
  schalten(aus = !this.aus) {
    this.aus = aus;
    localStorage.setItem(KEY, this.aus ? '1' : '0');
    this.start();
    if (!this.ctx) return this.aus;
    this.gesamt?.gain.setTargetAtTime(this.gesamtLaut(), this.ctx.currentTime, 0.03);
    if (this.master) this.master.gain.setTargetAtTime(this.effekteLaut(), this.ctx.currentTime, 0.03);
    this.publikum?.gain.setTargetAtTime(this.aus ? 0 : this.e.publikum, this.ctx.currentTime, 0.03);
    return this.aus;
  }

  // Eine Einstellung aus dem Musikpult ändern (null = alles auf Standard)
  setze(name, wert) {
    if (name === null) this.e = { ...PULT_STANDARD, fest: {} };
    else this.e[name] = wert;
    localStorage.setItem(KEY_PULT, JSON.stringify(this.e));
    this.start();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.gesamt.gain.setTargetAtTime(this.gesamtLaut(), t, 0.03);
    this.master.gain.setTargetAtTime(this.effekteLaut(), t, 0.03);
    this.sfxHallLaut.gain.setTargetAtTime(this.e.hall, t, 0.03);
    this.publikum?.gain.setTargetAtTime(this.aus ? 0 : this.e.publikum, t, 0.03);
    if (name === 'kritSchub' && !wert) this.schub = 0;
    if (name === 'finisherMusik' && !wert) this.voll = false;
    if (name === 'fest' || name === null) this.halt = 0;
    this.stufeGeaendert();
  }

  // Live-Kommentar spricht: Musik auf vier Fünftel, das Publikum etwas leiser, danach langsam zurück. Nicht tiefer –
  // der Kommentar spricht im Kampf fast durchgehend, sonst wäre die Musik dort kaum noch zu hören.
  stimmeDucken(an) {
    if (!this.ctx || !this.stimme) return;
    const t = this.ctx.currentTime;
    this.stimme.gain.setTargetAtTime(an ? 0.8 : 1, t, an ? 0.08 : 0.5);
    this.publikumDuck?.gain.setTargetAtTime(an ? 0.55 : 1, t, an ? 0.1 : 0.6);
  }

  // Vertonter Kommentar-Clip: über einen eigenen Weg mit „Hallenlautsprecher“-Klang (Bässe weg, Präsenz hoch, etwas
  // verdichtet, dazu Hallenhall und ein leises Echo der Lautsprecher von der anderen Hallenseite). Knolle und Staubi
  // laufen über denselben Weg und klingen dadurch wie aus demselben Raum. Gibt die Quelle zurück, damit der Kommentar
  // sie abbrechen kann.
  // klang: je Sprecher ein eigener Weg. tief = Grenze des Bassfilters (Hz), nach = Anhebung hinter dem Kompressor
  // (davor würde der Kompressor sie größtenteils wieder wegdrücken). Sebastian hat eine tiefe Stimme: weniger Bass weg
  // und deutlich lauter, sonst geht er neben Dome, Musik und Publikum unter.
  spieleStimme(puffer, laut, halle, fertig, klang = { name: 'standard', tief: 140, nach: 1 }) {
    const c = this.ctx;
    this.stimmWege ||= {};
    let w = this.stimmWege[klang.name];
    if (!w) {
      const tief = c.createBiquadFilter(), praesenz = c.createBiquadFilter(), druck = c.createDynamicsCompressor(), nach = c.createGain();
      tief.type = 'highpass';
      praesenz.type = 'peaking';
      praesenz.frequency.value = 2800;
      praesenz.Q.value = 0.9;
      druck.threshold.value = -20;
      druck.ratio.value = 3;
      druck.attack.value = 0.005;
      druck.release.value = 0.15;
      nach.gain.value = klang.nach;
      // Echo: 120 ms später, dumpfer, klingt zweimal leise nach
      const echo = c.createDelay(0.5), echoTon = c.createBiquadFilter(), rueck = c.createGain();
      echo.delayTime.value = 0.12;
      echoTon.type = 'lowpass';
      echoTon.frequency.value = 3200;
      rueck.gain.value = 0.25;
      w = this.stimmWege[klang.name] = { bus: c.createGain(), hall: c.createGain(), echo: c.createGain(), tief, praesenz };
      w.bus.connect(tief).connect(praesenz).connect(druck).connect(nach).connect(this.gesamt);
      nach.connect(w.hall).connect(this.sfxHall);
      nach.connect(w.echo).connect(echo).connect(echoTon).connect(this.gesamt);
      echoTon.connect(rueck).connect(echo);
      echoTon.connect(w.hall);
    }
    // Ohne Hallenklang: kein Hall, Filter fast neutral – nur die Verdichtung bleibt
    w.hall.gain.value = halle ? 0.42 : 0;
    w.echo.gain.value = halle ? 0.09 : 0;
    w.tief.frequency.value = halle ? klang.tief : 40;
    w.praesenz.gain.value = halle ? 4 : 0;
    const q = c.createBufferSource(), g = c.createGain();
    q.buffer = puffer;
    g.gain.value = 1.4 * laut;
    q.connect(g).connect(w.bus);
    q.onended = () => fertig?.();
    q.start();
    return q;
  }

  // ---------- Publikum ----------
  // Eine Halle voller Leute: dauerndes Murmeln, das mit dem Tempo des Kampfs anschwillt, und Reaktionen (Jubel, „Uuuh“,
  // Applaus, Pfiffe, enttäuschtes „Ohhh“). Liegen Aufnahmen vor (publikum_murmeln, publikum_jubel, publikum_uuh,
  // publikum_applaus, publikum_ohh – siehe geraeusche/QUELLEN.md), spielen die; sonst baut der Synthesizer die Menge
  // aus vielen leicht verstimmten Stimmen hinter Vokalfiltern und vielen einzelnen Klatschern nach.
  publikumBauen() {
    const c = this.ctx;
    this.publikum = c.createGain();
    this.publikum.gain.value = this.aus ? 0 : this.e.publikum;
    this.publikumDuck = c.createGain();
    // Größe der Halle (setzeHalle): Im Hinterhof murmeln zwanzig Leute, im Stadion tobt die Menge
    this.publikumGroesse = c.createGain();
    this.publikumGroesse.gain.value = this.halle?.laut ?? 1;
    // Etwas Hall dazu: Die Leute sitzen weit weg auf der Tribüne
    const hall = this.publikumHall = c.createGain();
    hall.gain.value = this.halle?.hall ?? 0.5;
    this.publikum.connect(this.publikumGroesse).connect(this.publikumDuck).connect(this.gesamt);
    this.publikumDuck.connect(hall).connect(this.sfxHall);
    // Rauschen über vier Sekunden, damit das Murmeln sich nicht hörbar wiederholt
    const lang = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
    const d = lang.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.rauschLang = lang;
    this.murmel = c.createGain();
    this.murmel.gain.value = 0;
    this.murmel.connect(this.publikum);
    // Synthetisches Murmeln: Rauschen durch drei Vokalbänder, deren Lautstärke unruhig schwankt wie viele Gespräche
    this.murmelBaender = [[420, 2.5, 1], [1100, 3, 0.7], [2500, 4, 0.35]].map(([f, q, g]) => {
      const src = c.createBufferSource();
      src.buffer = lang;
      src.loop = true;
      src.loopStart = Math.random() * 3;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = q;
      const gg = c.createGain();
      gg.gain.value = g;
      src.connect(bp).connect(gg).connect(this.murmel);
      src.start(0, Math.random() * 3);
      return { bp, gg, f, g };
    });
    this.erregung = 0;
    this.publikumLaeuft = false;
  }

  // Halle der Liga (src/ligen.js): laut = wie viel Publikum, hall = wie weit weg, klang = garage | halle | arena | stadion.
  // Liegen Aufnahmen für den Klang vor (z. B. publikum_murmeln_stadion, publikum_jubel_garage), werden sie bevorzugt.
  setzeHalle({ laut = 1, hall = 0.5, klang = 'halle' } = {}) {
    const vorher = this.halle?.klang;
    this.halle = { laut, hall, klang };
    if (!this.ctx || !this.publikumGroesse) return;
    const t = this.ctx.currentTime;
    this.publikumGroesse.gain.setTargetAtTime(laut, t, 0.4);
    this.publikumHall.gain.setTargetAtTime(hall, t, 0.4);
    // Andere Murmel-Aufnahme für diese Halle: die laufende Schleife beim nächsten publikumAn neu anlegen
    if (vorher !== klang && this.murmelAufnahme && this.murmelArt !== this.murmelName()) {
      const q = this.murmelAufnahme;
      this.murmelAufnahme = null;
      try { q.stop(t + 0.5); } catch { /* schon gestoppt */ }
    }
  }
  // Aufnahme für diese Halle, sonst die allgemeine
  hallenArt(art) { const k = this.halle?.klang; return k && this.hatAufnahme(`${art}_${k}`) ? `${art}_${k}` : art; }
  murmelName() { return this.hallenArt('publikum_murmeln'); }

  // Kampf beginnt (an) oder ist vorbei/pausiert (aus): das Murmeln blendet ein oder aus
  publikumAn(an) {
    if (!this.ctx || !this.murmel) return;
    this.publikumLaeuft = an;
    const t = this.ctx.currentTime;
    // Nach ruhe() ist die Halle stumm, bis der nächste Kampf sie wieder anschaltet
    if (an && this.hallenRuhe) { this.hallenRuhe = false; this.publikum.gain.cancelScheduledValues(t); this.publikum.gain.setTargetAtTime(this.aus ? 0 : this.e.publikum, t, 0.3); }
    if (an && this.hatAufnahme('publikum_murmeln') && !this.murmelAufnahme) {
      // Aufnahme statt Synthesizer: als Schleife unter das Murmeln legen, die synthetischen Bänder schweigen dann
      const q = this.ctx.createBufferSource(), g = this.ctx.createGain();
      this.murmelArt = this.murmelName();
      q.buffer = this.bank[this.murmelArt][0];
      q.loop = true;
      g.gain.value = 1.6;
      q.connect(g).connect(this.murmel);
      q.start();
      this.murmelAufnahme = q;
      for (const B of this.murmelBaender) B.gg.gain.value = 0;
    }
    this.murmel.gain.setTargetAtTime(an ? this.murmelLaut() : 0, t, an ? 1.2 : 0.8);
  }

  // 0 = Abtasten … 3 = Inferno: wie aufgeregt die Halle ist
  setzeErregung(stufe) {
    this.erregung = stufe;
    if (this.publikumLaeuft && this.ctx) this.murmel.gain.setTargetAtTime(this.murmelLaut(), this.ctx.currentTime, 1.5);
  }
  // Das synthetische Murmeln bleibt nur ein leiser Teppich; mit Aufnahme darf die Halle hörbar sein
  murmelLaut() { return (0.05 + this.erregung * 0.035) * (this.murmelAufnahme ? 1 : 0.45); }

  // Läuft mit dem Musiktakt: lässt die Gesprächsbänder unruhig schwanken
  publikumTakt() {
    if (!this.publikumLaeuft || this.murmelAufnahme) return;
    const t = this.ctx.currentTime;
    for (const B of this.murmelBaender) {
      B.gg.gain.setTargetAtTime(B.g * (0.6 + Math.random() * 0.8), t, 0.15);
      B.bp.frequency.setTargetAtTime(B.f * (0.85 + Math.random() * 0.3 + this.erregung * 0.05), t, 0.2);
    }
  }

  // Viele Stimmen auf einmal: verstimmte Sägezähne mit Vibrato, die Tonhöhe gleitet (gleiten > 1 = steigt, < 1 = fällt),
  // dahinter Vokalfilter. vokal: Formanten [Frequenz, Güte, Anteil].
  chor(dauer, laut, { grund = 230, streu = 0.35, gleiten = 1.3, vokal = VOKALE.a, stimmen = 16, angriff = 0.12, wann = 0 } = {}) {
    const c = this.ctx, t = wann || c.currentTime;
    const summe = c.createGain(), aus = c.createGain(), tief = c.createBiquadFilter();
    tief.type = 'lowpass';
    tief.frequency.value = 3800;
    summe.gain.value = 1 / Math.sqrt(stimmen);
    for (const [f, q, anteil] of vokal) {
      const bp = c.createBiquadFilter(), g = c.createGain();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = q;
      g.gain.value = anteil * 4;
      summe.connect(bp).connect(g).connect(tief);
    }
    tief.connect(aus).connect(this.publikum);
    aus.gain.setValueAtTime(0.0001, t);
    aus.gain.exponentialRampToValueAtTime(laut, t + angriff);
    aus.gain.setValueAtTime(laut, t + dauer * 0.45);
    aus.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    for (let i = 0; i < stimmen; i++) {
      const o = c.createOscillator(), vib = c.createOscillator(), vg = c.createGain();
      o.type = 'sawtooth';
      // ein Teil der Leute singt eine Oktave höher
      const f0 = grund * (Math.random() < 0.4 ? 1.9 : 1) * (1 + (Math.random() * 2 - 1) * streu * 0.5);
      const ab = t + Math.random() * 0.12;
      o.frequency.setValueAtTime(f0, ab);
      o.frequency.linearRampToValueAtTime(f0 * gleiten, ab + dauer * 0.35);
      o.frequency.linearRampToValueAtTime(f0 * gleiten * (gleiten > 1 ? 0.92 : 0.95), t + dauer);
      vib.frequency.value = 4.5 + Math.random() * 3;
      vg.gain.value = f0 * 0.025;
      vib.connect(vg).connect(o.frequency);
      o.connect(summe);
      o.start(ab); vib.start(ab);
      o.stop(t + dauer + 0.05); vib.stop(t + dauer + 0.05);
    }
    // Atem und Geschrei: Rauschen durch dieselben Vokale
    const r = c.createBufferSource(), rg = c.createGain();
    r.buffer = this.rauschLang;
    rg.gain.value = 0.5;
    r.connect(rg).connect(summe);
    r.start(t, Math.random() * 3);
    r.stop(t + dauer + 0.05);
  }

  // Applaus: viele einzelne Klatscher, dicht am Anfang, dann ausdünnend
  applaus(dauer, laut, wann = 0) {
    const c = this.ctx, t0 = wann || c.currentTime;
    const hp = c.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2200;
    hp.Q.value = 0.6;
    hp.connect(this.publikum);
    const n = Math.round(dauer * 70);
    for (let i = 0; i < n; i++) {
      const k = Math.random() ** 1.6; // mehr Klatscher am Anfang
      const t = t0 + k * dauer, q = c.createBufferSource(), g = c.createGain();
      q.buffer = this.rauschLang;
      q.playbackRate.value = 0.7 + Math.random() * 0.8;
      const l = laut * (1 - k * 0.8) * (0.4 + Math.random() * 0.6);
      g.gain.setValueAtTime(l, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      q.connect(g).connect(hp);
      q.start(t, Math.random() * 3.5);
      q.stop(t + 0.035);
    }
  }

  // Pfiff durch die Finger: steigt an und fällt wieder
  pfiff(laut, wann = 0) {
    const c = this.ctx, t = wann || c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    const f = 1700 + Math.random() * 500;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.18);
    o.frequency.exponentialRampToValueAtTime(f * 1.1, t + 0.55);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g).connect(this.publikum);
    o.start(t);
    o.stop(t + 0.65);
  }

  // Reaktion der Halle. art: jubel, uuh, ohh, applaus, johlen; stark 0–1.
  // Mit Aufnahmen klingt die echte Menge. Ohne sie gibt es nur Applaus aus dem Synthesizer – die synthetischen Stimmen
  // (chor) klingen zu künstlich und sind nur noch zum Ausprobieren da (synthStimmen).
  publikumRuft(art, stark = 1, synthStimmen = false) {
    if (!this.ctx || this.aus || !this.publikum || !this.frei(`publikum_${art}`, art === 'johlen' ? 2 : 0.9)) return;
    const auf = { jubel: ['publikum_jubel'], johlen: ['publikum_johlen', 'publikum_jubel'], uuh: ['publikum_uuh'], ohh: ['publikum_ohh'], applaus: ['publikum_applaus'] }[art]
      .map((a) => this.hallenArt(a)).find((a) => this.hatAufnahme(a));
    if (auf) {
      this.aufnahme(auf, (0.25 + 0.35 * stark) * ({ ohh: 0.8, applaus: 1.6 }[art] ?? 1), { streu: 0.04, ziel: this.publikum });
      if (art === 'johlen' && this.hatAufnahme('publikum_applaus')) this.aufnahme('publikum_applaus', 0.35, { ziel: this.publikum, wann: this.ctx.currentTime + 1.5 });
      return;
    }
    const l = 0.05 + 0.1 * stark;
    if (!synthStimmen) {
      // Ohne Aufnahmen: Klatschen geht, Stimmen nicht
      if (art === 'jubel' || art === 'johlen' || art === 'applaus') this.applaus(art === 'johlen' ? 4 : 1.5 + stark * 1.5, l * 3.5);
      return;
    }
    if (art === 'jubel') { this.chor(1.4 + stark, l, { gleiten: 1.25 + stark * 0.2 }); if (stark > 0.7) this.pfiff(l * 0.5, this.ctx.currentTime + 0.3); }
    else if (art === 'johlen') {
      this.chor(3.2, l * 1.2, { gleiten: 1.45, stimmen: 22, vokal: VOKALE.e });
      this.applaus(4, l * 3.5, this.ctx.currentTime + 0.2);
      for (let i = 0; i < 3; i++) this.pfiff(l * 0.45, this.ctx.currentTime + 0.4 + Math.random() * 2);
    }
    else if (art === 'uuh') this.chor(1.3, l, { grund: 190, gleiten: 0.75, vokal: VOKALE.u, angriff: 0.08 });
    else if (art === 'ohh') this.chor(2, l, { grund: 170, gleiten: 0.7, vokal: VOKALE.o, angriff: 0.2 });
    else if (art === 'applaus') this.applaus(1.5 + stark * 2, l * 3.5);
  }

  // Fest gewähltes Stück der aktuellen Richtung (-1 = nach Stufe)
  get festesStueck() { return this.e.fest?.[this.art] ?? -1; }
  setzeStueck(n) { this.setze('fest', { ...this.e.fest, [this.art]: n }); }

  effekteLaut() { return this.aus ? 0 : this.e.effekte; }
  gesamtLaut() { return this.aus ? 0 : this.e.gesamt; }
  get musikAus() { return this.grund === 0; }
  // Die Stufe, die gerade spielt
  get stufe() {
    if (this.grund === 0 || (this.stil === 'menue' && !this.e.menueMusik)) return 0;
    return this.voll ? MUSIK_STUFEN : Math.min(MUSIK_STUFEN, this.grund + this.schub);
  }
  // Im Kampf liegt die Musik deutlich höher als im Menü: Dort konkurriert sie mit Krach, Publikum und Kommentar.
  musikLaut() { return this.stufe === 0 ? 0 : (0.16 + this.stufe * 0.017 + (this.stil === 'kampf' ? 0.35 : 0)) * this.e.musik; }

  setzeArt(art) {
    if (!MUSIK_ARTEN[art]) return;
    this.art = art;
    localStorage.setItem(KEY_ART, art);
    this.start();
    this.schritt = 0;
    this.halt = 0;
    this.stufeGeaendert();
  }

  setzeGrund(n) {
    this.grund = Math.max(0, Math.min(MUSIK_STUFEN, Math.round(n)));
    localStorage.setItem(KEY_MUSIK, String(this.grund));
    this.start();
    this.halt = 0;
    this.stufeGeaendert();
  }

  stufeGeaendert() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musik.gain.setTargetAtTime(this.musikLaut(), t, 0.3);
    this.aufnahmeTakt();
    if (this.echo && this.stufe) this.echo.delayTime.setTargetAtTime(60 / this.bpm() * 0.75, t, 0.05);
    this.beiStufe?.(this.stufe, this.schub);
  }

  // Kritischer Treffer: Musik eine Stufe höher, mit einem kurzen Aufwärts-Rauschen als Übergang
  kritHoch() {
    if (!this.ctx || this.grund === 0) return;
    this.letzterKrit = this.ctx.currentTime;
    if (this.e.kritLuecke) this.kritLuecke();
    if (!this.e.kritSchub || this.stufe >= MUSIK_STUFEN) return;
    this.schub = Math.min(MUSIK_STUFEN - this.grund, this.schub + this.e.proKrit);
    this.stufeHoch(0.5);
  }

  // Krit-Signal in der Musik: Sie bricht für einen Augenblick fast weg und kommt binnen einer halben Sekunde zurück.
  // In dieses Loch fällt der Einschlag (krit); danach steigt das Rauschen an und führt in die höhere Stufe.
  kritLuecke() {
    const g = this.luecke.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0.15, t, 0.012);
    g.setTargetAtTime(1, t + 0.16, 0.16);
  }

  // Löst die höhere Stufe einen Stückwechsel aus, bringt der sein eigenes Rauschen mit (siehe aufnahmeTakt)
  stufeHoch(laut) {
    const vorher = this.auf?.wechsel;
    this.stufeGeaendert();
    if (this.auf?.wechsel === vorher) this.anstieg(laut);
  }

  // Finisher: Musik auf volle Stufe, egal wo sie gerade steht; danach zurück auf den normalen Stand
  musikVoll(an) {
    an = !!an && this.e.finisherMusik;
    if (an === !!this.voll) return;
    this.voll = an;
    if (!this.ctx || this.grund === 0) return;
    if (an) this.stufeHoch(0.9); else this.stufeGeaendert();
  }

  // Aufwärts-Rauschen als Übergang: eine halbe Sekunde – oder bis „bis“, wenn dort ein Stückwechsel ansteht
  anstieg(laut = 0.5, bis = 0) {
    const c = this.ctx, t = c.currentTime, d = Math.max(0.5, Math.min(2.5, bis - t));
    const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    q.buffer = this.rauschPuffer;
    q.loop = true;
    f.type = 'bandpass';
    f.Q.value = 3;
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(6000, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + d - 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.1);
    q.connect(f).connect(g).connect(this.musik);
    q.start(t);
    q.stop(t + d + 0.15);
  }

  // 'kampf' = deutlich lauter und Krits zählen, 'pause' = Kampf angehalten (Stand bleibt), 'menue' = kein Kampf: die
  // Musik fällt auf die Grundstufe zurück
  musikStil(stil) {
    if (stil === this.stil) return;
    this.stil = stil;
    if (stil === 'menue') this.schub = this.halt = 0;
    // Die Pause zählt nicht als Zeit ohne Krit
    else if (this.ctx) this.letzterKrit = this.ctx.currentTime;
    this.stufeGeaendert();
  }

  // ---------- Bausteine ----------
  frei(name, abstand) {
    if (!this.ctx || this.aus) return false;
    const t = this.ctx.currentTime;
    if (t - (this.letzter[name] ?? -9) < abstand) return false;
    this.letzter[name] = t;
    return true;
  }

  // Dumpfer Schlag: Sinus, der schnell nach unten fällt
  schlag(freq, ziel, dauer, laut, wann = 0, ausgang = this.master) {
    const c = this.ctx, t = (wann || c.currentTime), o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, ziel), t + dauer);
    g.gain.setValueAtTime(laut, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g).connect(ausgang);
    o.start(t);
    o.stop(t + dauer + 0.02);
  }

  // Gefiltertes Rauschen: breit = Krachen, schmal (hohes q) = Blech, das kurz nachklingt
  rausch(freq, q, dauer, laut, typ = 'bandpass', wann = 0, ausgang = this.master) {
    const c = this.ctx, t = (wann || c.currentTime), q0 = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    q0.buffer = this.rauschPuffer;
    q0.playbackRate.value = 0.8 + Math.random() * 0.4;
    f.type = typ;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(laut, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    q0.connect(f).connect(g).connect(ausgang);
    q0.start(t, Math.random() * 0.5);
    q0.stop(t + dauer + 0.02);
  }

  // Stahl: unharmonische Teiltöne, die kurz nachklingen – das „Klonk“ von Metall auf Metall. Bewusst kurz, damit
  // es nach Blech klingt und nicht nach Piepton.
  metall(grund, dauer, laut, wann = 0) {
    const c = this.ctx, t = wann || c.currentTime;
    for (const [r, a] of [[1, 1], [2.76, 0.55], [5.4, 0.35], [8.93, 0.2]]) {
      const o = c.createOscillator(), g = c.createGain(), d = dauer / (1 + r * 0.25);
      o.type = 'triangle';
      o.frequency.value = grund * r * (0.97 + Math.random() * 0.06);
      g.gain.setValueAtTime(laut * a, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + d + 0.02);
    }
  }

  // Duckt die Musik bei einem harten Schlag kurz weg (abschaltbar im Pult)
  weiche(tiefe) {
    if (!this.e.ducken || !this.weichen) return;
    const g = this.weichen.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(1 - tiefe * 0.6, t, 0.01); // nur angedeutet, sonst pumpt die Musik bei jedem Treffer
    g.setTargetAtTime(1, t + 0.12, 0.25);
  }

  // Bot kracht in Bot: scharfer Knall, knirschender Körper, Stahl, der nachklingt (k = 0 … 1)
  // Mit Aufnahmen klingt echtes Metall (schwer oder leicht, je nach Wucht; je härter, desto tiefer); der Synthesizer
  // legt nur noch Knall und Tiefe darunter.
  knall(k = 1) {
    if (!this.ctx || this.aus) return;
    const t = this.ctx.currentTime;
    const echt = this.aufnahme(k > 0.45 ? 'metall_schwer' : 'metall_leicht', 0.3 + k * 0.85, { tempo: 1.15 - k * 0.3 })
      || this.aufnahme('metall_schwer', 0.4 + k * 0.5, { tempo: 1.3 - k * 0.3 });
    this.rausch(4200, 0.5, 0.035, (echt ? 0.5 : 0.9) * k, 'highpass');
    this.schlag(240, 45, 0.16 + k * 0.08, (echt ? 0.7 : 1.1) * k, 0, this.sfxZerre);
    this.schlag(120, 35, 0.25, 0.8 * k);
    if (!echt) {
      this.rausch(1200, 0.7, 0.1 + k * 0.1, 0.75 * k);
      this.metall(160 + Math.random() * 260, 0.2 + k * 0.35, 0.22 * k);
      // kurzes Nachrasseln
      this.rausch(2600 + Math.random() * 1500, 4, 0.05, 0.3 * k, 'bandpass', t + 0.05 + Math.random() * 0.03);
    }
    if (k > 0.5) this.weiche(0.35 * k);
  }

  // Gasbrenner der Grube zünden: dumpfes Wumm, dann ein Fauchen, das langsam abklingt
  fauchen(k = 1) {
    if (!this.ctx || this.aus) return;
    this.schlag(95, 38, 0.35, 0.75 * k);
    this.rausch(520, 0.6, 1.6, 0.55 * k, 'lowpass');
    this.rausch(1900, 0.8, 0.9, 0.16 * k);
  }

  // Säge oder Spinner frisst sich ins Blech: hohes, schwankendes Kreischen aus Rauschen und zwei verstimmten
  // Sägezähnen mit schnellem Zittern
  kreischen(k = 1, dauer = 0.25) {
    if (!this.frei('kreischen', 0.1)) return;
    // Aufnahme: ein zufälliger Ausschnitt aus Winkelschleifer-Aufnahmen
    if (this.aufnahme('kreischen', 0.5 + k * 0.5, { ausschnitt: Math.max(0.15, dauer * 1.2), tempo: 0.9 + Math.random() * 0.3, streu: 0 })) return;
    const c = this.ctx, t = c.currentTime, aus = t + dauer;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5 * k, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.25 * k, t + dauer * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, aus);
    g.connect(this.master);
    const zittern = c.createOscillator(), tiefe = c.createGain();
    zittern.frequency.value = 22 + Math.random() * 18;
    tiefe.gain.value = 90;
    zittern.connect(tiefe);
    const hoehe = 1500 + Math.random() * 900;
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 3;
    band.frequency.setValueAtTime(hoehe * 1.6, t);
    band.frequency.exponentialRampToValueAtTime(hoehe * 2.4, aus);
    band.connect(g);
    for (const v of [0, 17]) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(hoehe + v, t);
      o.frequency.exponentialRampToValueAtTime((hoehe + v) * 1.25, aus);
      tiefe.connect(o.frequency);
      const og = c.createGain();
      og.gain.value = 0.35;
      o.connect(og).connect(band);
      o.start(t);
      o.stop(aus + 0.02);
    }
    zittern.start(t);
    zittern.stop(aus + 0.02);
    // Schleifrauschen obendrauf
    const q = c.createBufferSource(), f = c.createBiquadFilter(), rg = c.createGain();
    q.buffer = this.rauschPuffer;
    f.type = 'bandpass';
    f.Q.value = 6;
    f.frequency.setValueAtTime(3500, t);
    f.frequency.linearRampToValueAtTime(5500, aus);
    rg.gain.setValueAtTime(0.6 * k, t);
    rg.gain.exponentialRampToValueAtTime(0.0001, aus);
    q.connect(f).connect(rg).connect(this.master);
    q.start(t, Math.random() * 0.5);
    q.stop(aus + 0.02);
  }

  // Teile splittern: viele kurze, helle Klicks, über ein paar Zehntelsekunden verstreut, dazu einzelne Blechsplitter
  splittern(k = 1) {
    if (!this.ctx || this.aus) return;
    const echt = this.aufnahme('splitter', 0.35 + k * 0.45, { tempo: 1.15 - k * 0.15 });
    const t = this.ctx.currentTime, n = Math.round((6 + k * 16) * (echt ? 0.35 : 1)), weit = 0.15 + k * 0.4;
    for (let i = 0; i < n; i++) {
      const wann = t + Math.random() ** 1.7 * weit;
      this.rausch(2500 + Math.random() * 6500, 5 + Math.random() * 10, 0.015 + Math.random() * 0.05, (0.3 + Math.random() * 0.4) * k * (1 - (wann - t) / weit * 0.6), 'bandpass', wann);
    }
    for (let i = 0; i < 2 + Math.round(k * 2); i++) this.metall(700 + Math.random() * 1400, 0.12, 0.08 * k, t + Math.random() * weit * 0.7);
  }

  // Schwerer Aufschlag auf Boden oder Bande: tiefer, knirschender Wumms, die Bande scheppert mit
  aufprall(k = 1) {
    if (!this.frei('aufprall', 0.15)) return;
    const echt = this.aufnahme('aufprall', 0.5 + k * 0.5, { tempo: 1.05 - k * 0.2 });
    if (k > 0.5) this.aufnahme('metall_schwer', 0.3 * k, { tempo: 0.75 });
    this.schlag(115, 30, 0.3 + k * 0.2, (echt ? 0.7 : 1.1) * k, 0, this.sfxZerre);
    this.schlag(65, 24, 0.5 + k * 0.2, 0.9 * k);
    this.rausch(320, 0.7, 0.25 + k * 0.15, (echt ? 0.5 : 0.9) * k, 'lowpass');
    if (!echt) { this.rausch(1700, 0.6, 0.05, 0.5 * k); this.metall(85 + Math.random() * 70, 0.3 + k * 0.2, 0.18 * k); }
    if (k > 0.4) this.weiche(0.3 * k);
  }

  // ---------- Geräusche ----------
  klick() { if (this.frei('klick', 0.03)) this.rausch(2600, 2, 0.025, 0.12); }

  // Druckluftschrauber in der Garage: 'ein' = Teil eingebaut (Hammerwerk, das sich festzieht, am Ende ein harter
  // Anschlag), 'kurz' = kleiner Stoß (Panzerplatte), 'los' = ausgebaut (rückwärts, dann klimpert die Mutter).
  // Aufnahmen (Art „schrauber“, Freesound, siehe geraeusche/QUELLEN.md) haben Vorrang, sonst der Synthesizer.
  schrauber(art = 'ein') {
    this.start();
    if (!this.ctx || this.aus || !this.frei('schrauber', 0.15)) return;
    const c = this.ctx, t0 = c.currentTime + 0.01, d = { ein: 0.8, kurz: 0.28, los: 0.6 }[art] ?? 0.5, los = art === 'los';
    if (this.hatAufnahme('schrauber')) {
      // Kurz und Lösen nehmen nur einen Ausschnitt; beim Lösen fällt danach die Mutter
      this.aufnahme('schrauber', 0.6, { streu: 0.05, ausschnitt: { ein: 0, kurz: 0.4, los: 0.7 }[art] ?? 0, tempo: los ? 1.08 : 1 });
      if (los) [[0.12, 1], [0.3, 0.55], [0.41, 0.3], [0.47, 0.15]].forEach(([w, a]) => this.metall(2300 + Math.random() * 300, 0.08, 0.06 * a, t0 + 0.7 + w));
      return;
    }
    // Abzug: kurzes Zischen der Druckluft
    this.rausch(6000, 0.7, 0.1, 0.06, 'highpass', t0);
    // Luftmotor: heulender Sägezahn, der beim Festziehen etwas absackt (beim Lösen hochdreht)
    const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(los ? 420 : 560, t0 + 0.03);
    o.frequency.linearRampToValueAtTime(los ? 600 : 430, t0 + d);
    f.type = 'bandpass';
    f.frequency.value = 1500;
    f.Q.value = 1.1;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.05);
    g.gain.setValueAtTime(0.05, t0 + d - 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.06);
    o.connect(f).connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + d + 0.1);
    // Hammerwerk: schnelles Rattern, beim Festziehen immer härter
    for (let t = t0 + 0.04; t < t0 + d; ) {
      const k = (t - t0) / d, stark = los ? 0.85 - 0.4 * k : art === 'kurz' ? 0.6 : 0.35 + 0.65 * k * k;
      this.rausch(2400 + Math.random() * 1200, 2.5, 0.02, 0.2 * stark, 'bandpass', t);
      this.schlag(200, 80, 0.025, 0.14 * stark, t);
      t += (1 / (los ? 26 : 20 + 12 * k)) * (0.9 + Math.random() * 0.2);
    }
    if (art === 'ein') {
      // sitzt: harter Anschlag mit etwas Blech
      this.schlag(150, 55, 0.09, 0.3, t0 + d);
      this.rausch(1900, 1.5, 0.06, 0.22, 'bandpass', t0 + d);
      this.metall(900, 0.12, 0.05, t0 + d);
    } else if (los) {
      // die Mutter fällt und springt auf dem Boden
      [[0.12, 1], [0.3, 0.55], [0.41, 0.3], [0.47, 0.15]].forEach(([w, a]) => this.metall(2300 + Math.random() * 300, 0.08, 0.06 * a, t0 + d + w));
    }
  }

  treffer(wucht = 5, art = 'wucht') {
    if (!this.frei('treffer', art === 'schnitt' || art === 'hitze' ? 0.09 : 0.05)) return;
    const k = Math.min(1, 0.25 + wucht / 22);
    if (art === 'schnitt') {
      this.kreischen(0.5 + k * 0.5, 0.12 + k * 0.25);
      this.rausch(2400, 1.5, 0.06, 0.35 * k, 'bandpass');
      this.schlag(300, 120, 0.05, 0.4 * k, 0, this.sfxZerre);
      if (k > 0.6) this.splittern(k * 0.5);
      return;
    }
    if (art === 'hitze') { this.rausch(700, 0.7, 0.16, 0.35); this.rausch(3000, 0.6, 0.1, 0.15, 'highpass'); return; }
    this.knall(k);
    // Blech: ein breiteres Rauschband, das nur kurz nachklingt
    this.rausch(500 + Math.random() * 500, 5, 0.09 + k * 0.08, 0.5 * k);
    if (k > 0.55) this.splittern(k * 0.7);
  }

  // Kritischer Treffer – soll unüberhörbar sein und anders klingen als ein gewöhnlicher Treffer: scharfer Knall,
  // tiefer Einschlag, der lange absackt, zwei Echos des Knalls, Splitter und ein langer Nachhall aus hellem Rauschen.
  // Die Musik macht dazu kurz Platz (kritLuecke).
  krit() {
    if (!this.frei('krit', 0.3)) return;
    const t = this.ctx.currentTime;
    // Aufnahmen: ein großer Crash und schweres Metall obendrauf
    this.aufnahme('crash', 0.9);
    this.aufnahme('metall_schwer', 0.8, { tempo: 0.8 });
    this.rausch(3200, 0.6, 0.08, 1.2, 'highpass');
    this.schlag(170, 22, 1.1, 1.2);
    this.schlag(260, 40, 0.3, 1, 0, this.sfxZerre);
    this.rausch(420, 0.5, 0.7, 0.9, 'lowpass');
    this.rausch(900, 4, 0.3, 0.7);
    this.metall(140 + Math.random() * 120, 0.45 * this.e.nachklang, 0.3);
    this.splittern(1);
    this.rausch(2400, 0.8, 0.09, 0.55, 'bandpass', t + 0.13);
    this.rausch(2000, 0.8, 0.09, 0.3, 'bandpass', t + 0.26);
    this.rausch(4500, 0.4, 1.3, 0.35, 'highpass');
    this.weiche(0.5);
  }

  ramm(wucht = 1) {
    if (!this.frei('ramm', 0.12)) return;
    const k = Math.min(1, 0.35 + wucht * 0.35);
    this.knall(k);
    this.schlag(130, 38, 0.25, 0.9 * k);
    this.rausch(600, 4, 0.18, 0.5 * k);
    if (wucht > 1.2) this.aufprall(Math.min(1, wucht / 3));
  }

  schuss() {
    if (!this.frei('schuss', 0.2)) return;
    this.rausch(1800, 0.4, 0.25, 0.9, 'lowpass');
    this.schlag(200, 42, 0.3, 1);
    this.schlag(150, 40, 0.2, 0.7, 0, this.sfxZerre);
    this.rausch(4000, 1, 0.45, 0.18, 'highpass');
    this.weiche(0.3);
  }

  // Eine Sektion bricht weg: Krachen, Splitter, Blech
  zerstoert() {
    if (!this.frei('zerstoert', 0.2)) return;
    const t = this.ctx.currentTime;
    this.aufnahme('crash', 0.7, { tempo: 1.1 });
    this.rausch(800, 0.5, 0.45, 0.8);
    this.schlag(150, 40, 0.3, 0.8, 0, this.sfxZerre);
    this.splittern(1);
    this.metall(220 + Math.random() * 200, 0.5, 0.25);
    for (let i = 0; i < 4; i++) this.rausch(700 + Math.random() * 900, 5, 0.1, 0.5, 'bandpass', t + 0.06 + i * 0.07);
    this.weiche(0.4);
  }

  // Countdown: trockenes Klopfen, beim Start ein kräftiger Schlag
  zaehlen(letzter) {
    if (!this.frei('zaehlen', 0.2)) return;
    if (letzter) { this.schlag(150, 40, 0.35, 0.9); this.schlag(200, 50, 0.2, 0.6, 0, this.sfxZerre); this.rausch(1200, 0.6, 0.2, 0.5); } else { this.schlag(220, 120, 0.07, 0.5); this.rausch(1800, 3, 0.04, 0.25); }
  }

  ende(sieg) {
    if (!this.ctx || this.aus) return;
    const t = this.ctx.currentTime;
    if (sieg) { for (let i = 0; i < 3; i++) { this.schlag(140, 45, 0.25, 0.8, t + i * 0.16); this.rausch(5000, 1, 0.3, 0.2, 'highpass', t + i * 0.16); } } else { this.schlag(90, 24, 0.9, 0.9); this.rausch(300, 0.5, 0.8, 0.5, 'lowpass'); }
  }

  // Probehören im Pult
  probe(name) {
    this.start();
    if (!this.ctx || this.aus) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    delete this.letzter[name];
    ({ knall: () => this.knall(1), kreischen: () => this.kreischen(1, 0.5), splittern: () => this.splittern(1), aufprall: () => this.aufprall(1), krit: () => this.krit(),
      quietschen: () => this.aufnahme('quietschen', 0.6) || this.kreischen(0.4, 0.2),
      fahren: () => this.schleifeProbe(['fahren', 'rutschen', 'waffe']),
      jubel: () => { delete this.letzter.publikum_jubel; this.publikumRuft('jubel', 1); },
      uuh: () => { delete this.letzter.publikum_uuh; this.publikumRuft('uuh', 1); },
      johlen: () => { delete this.letzter.publikum_johlen; this.publikumRuft('johlen', 1); } })[name]?.();
  }

  // Probehören der Dauergeräusche: Fahren, dann Rutschen, dann Waffe hochdrehen – je etwa eine Sekunde
  schleifeProbe(arten) {
    const S = this.schleifenFuer(0), t = this.ctx.currentTime;
    arten.forEach((art, n) => {
      const L = S[art];
      if (!L) return;
      const a = t + n * 1.1;
      L.g.gain.cancelScheduledValues(t);
      L.g.gain.setValueAtTime(0, a);
      L.g.gain.linearRampToValueAtTime(0.3 * this.e.fahren, a + 0.15);
      L.g.gain.setValueAtTime(0.3 * this.e.fahren, a + 0.9);
      L.g.gain.linearRampToValueAtTime(0, a + 1.05);
      L.q.playbackRate.setValueAtTime(0.7, a);
      L.q.playbackRate.linearRampToValueAtTime(1.3, a + 1);
    });
  }

  // Einmal pro Bild und Bot: Dauergeräusche. tempo (0–1) = wie schnell er fährt, rutschen (0–1) = wie stark die Räder
  // seitlich schmieren, waffe (0–1) = Drehzahl der Waffe. Fahren, Rutschen und Waffenmotor klingen nur mit Aufnahmen;
  // ohne sie bleibt das leise Brummen aus dem Synthesizer.
  lauf(i, { tempo = 0, rutschen = 0, waffe = 0, flamme = false } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, B = this.brummen[i], S = this.schleifenFuer(i), f = this.e.fahren;
    if (B) {
      B.o.frequency.setTargetAtTime(38 + waffe * 52, t, 0.15);
      B.g.gain.setTargetAtTime(waffe > 0.05 ? (0.05 + waffe * 0.09) * (S.waffe ? 0.5 : 1) : 0, t, 0.15);
    }
    if (i === 0) this.flammeGain.gain.setTargetAtTime(flamme ? 0.16 : 0, t, 0.05);
    if (S.fahren) {
      S.fahren.q.playbackRate.setTargetAtTime(0.7 + tempo * 0.6, t, 0.1);
      S.fahren.g.gain.setTargetAtTime(tempo > 0.04 ? (0.08 + tempo * 0.3) * f : 0, t, 0.12);
    }
    if (S.waffe) {
      S.waffe.q.playbackRate.setTargetAtTime(0.45 + waffe * 1.0, t, 0.15);
      S.waffe.g.gain.setTargetAtTime(waffe > 0.05 ? (0.03 + waffe * 0.11) * f : 0, t, 0.15);
    }
    if (S.rutschen) {
      S.rutschen.q.playbackRate.setTargetAtTime(0.85 + rutschen * 0.3, t, 0.05);
      S.rutschen.g.gain.setTargetAtTime(rutschen > 0.08 ? rutschen * 0.45 * f : 0, t, 0.04);
    }
    // Setzt das Rutschen plötzlich ein (harter Haken, Bremsen), quietscht es kurz
    const vorher = this.rutschVorher[i] ?? 0;
    this.rutschVorher[i] = rutschen;
    if (rutschen > 0.45 && vorher < 0.25 && this.frei(`quietschen${i}`, 0.35)) this.aufnahme('quietschen', (0.25 + rutschen * 0.35) * f, { streu: 0.12 });
  }

  // Sofort Ruhe, damit Hilde (Planschrank) zu hören ist: Halle aus, bis der nächste Kampf beginnt; mit effekte auch die
  // Kampfgeräusche, die noch nachklingen (kommen nach ein paar Sekunden zurück, etwa für Klicks im Ergebnis)
  ruhe({ effekte = false } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.publikumAn(false);
    this.hallenRuhe = true;
    this.publikum.gain.cancelScheduledValues(t);
    this.publikum.gain.setTargetAtTime(0, t, 0.06);
    this.murmel?.gain.setTargetAtTime(0, t, 0.06);
    if (effekte && this.master) {
      const g = this.master.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(0, t, 0.04);
      g.setTargetAtTime(this.effekteLaut(), t + 2.5, 0.3);
    }
  }

  still() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.flammeGain.gain.setTargetAtTime(0, t, 0.05);
    for (const B of this.brummen) B.g.gain.setTargetAtTime(0, t, 0.08);
    for (const S of this.schleifen) for (const k in S) S[k].g.gain.setTargetAtTime(0, t, 0.08);
  }

  // ---------- Aufnahmen für Geräusche ----------
  // geraeusche/liste.json schreibt werkzeug/geraeusche/schneide.py: je Art (metall_schwer, crash, kreischen, …) kurze
  // Schnipsel. Fehlt die Liste oder eine Art, klingt an dieser Stelle der Synthesizer. Herkunft: geraeusche/QUELLEN.md.
  async geraeuscheLaden() {
    this.bank = {};
    this.schleifen = [];
    this.rutschVorher = [];
    let liste;
    try {
      const r = await fetch('geraeusche/liste.json');
      if (!r.ok) return;
      liste = await r.json();
    } catch { return; }
    await Promise.all(Object.entries(liste).flatMap(([art, eintraege]) => eintraege.map(async (e) => {
      try {
        const puffer = await this.ctx.decodeAudioData(await (await fetch(e.datei)).arrayBuffer());
        (this.bank[art] ??= []).push(puffer);
      } catch { /* Schnipsel fehlt oder ist kaputt – übersprungen */ }
    })));
    this.schleifen = [];
    console.info(`Geräusche: ${Object.entries(this.bank).map(([a, l]) => `${a} ${l.length}`).join(', ') || 'keine Aufnahmen'}`);
  }

  hatAufnahme(art) { return this.e.aufnahmen && !!this.bank?.[art]?.length; }

  // Spielt einen zufälligen Schnipsel der Art (nicht zweimal hintereinander denselben), leicht verstimmt.
  // ausschnitt: nur so viele Sekunden ab zufälliger Stelle (für lange Stücke wie das Kreischen).
  // Gibt false zurück, wenn es keine Aufnahme gibt – dann springt der Synthesizer ein.
  aufnahme(art, laut, { tempo = 1, streu = 0.08, ausschnitt = 0, wann = 0, ziel = null } = {}) {
    if (!this.ctx || this.aus || !this.hatAufnahme(art)) return false;
    const liste = this.bank[art], c = this.ctx, t = wann || c.currentTime;
    let k = Math.floor(Math.random() * liste.length);
    if (liste.length > 1 && k === this.zuletzt?.[art]) k = (k + 1) % liste.length;
    (this.zuletzt ??= {})[art] = k;
    const puffer = liste[k], q = c.createBufferSource(), g = c.createGain();
    q.buffer = puffer;
    q.playbackRate.value = tempo * (1 + (Math.random() * 2 - 1) * streu);
    q.connect(g).connect(ziel || this.master);
    if (ausschnitt && puffer.duration > ausschnitt + 0.1) {
      const ab = Math.random() * (puffer.duration - ausschnitt);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(laut, t + 0.01);
      g.gain.setValueAtTime(laut, t + ausschnitt * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ausschnitt);
      q.start(t, ab);
      q.stop(t + ausschnitt + 0.02);
    } else {
      // Langes Nachscheppern kappen (gemessen in Echtzeit – verlangsamt abgespielt wäre es sonst noch länger)
      const halt = (NACHKLANG[art] ?? Infinity) * this.e.nachklang;
      g.gain.setValueAtTime(laut, t);
      q.start(t);
      if (puffer.duration / q.playbackRate.value > halt + AUSBLENDEN) {
        g.gain.setValueAtTime(laut, t + halt);
        g.gain.exponentialRampToValueAtTime(0.0001, t + halt + AUSBLENDEN);
        q.stop(t + halt + AUSBLENDEN + 0.02);
      }
    }
    return true;
  }

  // Dauerschleifen je Bot (Fahren, Rutschen, Waffenmotor) – angelegt, sobald die Aufnahmen da sind, an zufälliger Stelle
  // gestartet, damit zwei Bots nicht im Gleichschritt klingen
  schleifenFuer(i) {
    if (!this.schleifen) return {};
    if (this.schleifen[i] && this.schleifen[i].an === this.e.aufnahmen) return this.schleifen[i];
    for (const k in this.schleifen[i] ?? {}) if (k !== 'an') this.schleifen[i][k].q.stop();
    const S = this.schleifen[i] = { an: this.e.aufnahmen };
    Object.defineProperty(S, 'an', { enumerable: false });
    for (const art of ['fahren', 'rutschen', 'waffe']) {
      if (!this.hatAufnahme(art)) continue;
      const liste = this.bank[art], puffer = liste[i % liste.length];
      const q = this.ctx.createBufferSource(), g = this.ctx.createGain();
      q.buffer = puffer;
      q.loop = true;
      g.gain.value = 0;
      q.connect(g).connect(this.master);
      q.start(0, Math.random() * puffer.duration);
      S[art] = { q, g };
    }
    return S;
  }

  // ---------- Musik ----------
  bpm() { const [a, b] = MUSIK_ARTEN[this.art].bpm; return (a + (b - a) * (Math.max(1, this.stufe) - 1) / 9) * this.e.tempo; }

  takt() {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    if (this.naechster < c.currentTime) this.naechster = c.currentTime + 0.05;
    // Ohne Krit kühlt die Musik ab: alle 12 Sekunden eine Stufe zurück
    if (this.stil === 'kampf' && this.schub > 0 && this.e.abkuehlen > 0 && c.currentTime - this.letzterKrit > this.e.abkuehlen) { this.schub--; this.letzterKrit = c.currentTime; this.stufeGeaendert(); }
    // Aufnahmen laufen von selbst; der Synthesizer schweigt, solange eine spielt
    const aufnahme = this.aufnahmeTakt();
    this.publikumTakt();
    while (this.naechster < c.currentTime + 0.2) {
      if (this.stufe && !aufnahme) this.spiele(this.schritt, this.naechster);
      this.naechster += 60 / this.bpm() / 4;
      this.schritt = (this.schritt + 1) % 128;
    }
  }

  // ---------- Aufnahmen ----------
  // Echte Stücke statt Synthesizer: je Richtung mehrere, nach Härte sortiert. Die Stufe wählt das Stück; gewechselt
  // wird auf dem nächsten Taktanfang des laufenden Stücks.
  // Damit die Musik im Kampf nicht zwischen zwei Stücken hin- und herspringt, gilt dort:
  // – Es geht nur aufwärts. Kühlt die Stufe ab, bleibt das härtere Stück und wird nur dumpfer und leiser; zurück
  //   auf das Stück der Grundstufe geht es erst nach dem Kampf.
  // – Ein Stück läuft mindestens AUFNAHME_BLEIBT Sekunden, bevor das nächste kommt. Ist die Stufe bis dahin wieder
  //   abgekühlt, bleibt der Wechsel aus.
  // – Jedes Stück merkt sich, wo es aufgehört hat, und spielt beim nächsten Mal dort weiter statt von vorn.
  // Der Finisher hat ein eigenes Stück (MUSIK_ARTEN…finisher); es hängt als letzte Spur hinter der Liste.
  // Entpackt im Speicher liegen nur die Stücke, die gleich gebraucht werden könnten (im Menü zwei, im Kampf bis zu
  // fünf).
  // Gibt true zurück, solange eine Aufnahme spielt oder gerade lädt und der Synthesizer deshalb schweigen soll.
  aufnahmeTakt() {
    const c = this.ctx, art = MUSIK_ARTEN[this.art], liste = art.aufnahmen;
    if (!c) return false;
    // Im Menü hat die ruhige Menümusik Vorrang; die Kampfmusik blendet so lange aus
    if (this.menueTakt()) { if (this.auf?.aktiv) this.aufnahmeStopp(1.5, true); return true; }
    let A = this.auf;
    if (A && A.art !== this.art) { this.aufnahmeStopp(0.25); A = this.auf = null; }
    if (!liste) return false;
    // Je Richtung ein Lager: geladene Dateien bleiben beim Wechsel der Richtung erhalten, entpackt wird neu
    if (!A) A = this.auf = (this.aufLager ??= {})[this.art] ??= { art: this.art, spuren: [...liste, ...(art.finisher ? [{ ...art.finisher, finisher: true }] : [])].map((def) => ({ def, daten: null, puffer: null, laedt: false, fehlt: false })), aktiv: null, fehlt: false, bereit: false };
    if (A.fehlt) return false;
    if (!A.bereit) { this.aufnahmeHole(A); return true; }
    if (!this.stufe) { this.aufnahmeStopp(0.3, true); return false; }
    const t = c.currentTime;
    // Fehlende Stücke werden übersprungen: es spielt das härteste vorhandene, das zur Stufe passt
    const da = A.spuren.map((S, k) => k).filter((k) => !A.spuren[k].fehlt && !A.spuren[k].def.finisher);
    // Das Finisher-Stück, sonst das härteste der Liste
    const fin = A.spuren.findIndex((S) => S.def.finisher && !S.fehlt), schluss = fin >= 0 ? fin : da[da.length - 1];
    const platz = (stufe) => { let n = 0; da.forEach((k, i) => { if (liste[k].ab <= stufe) n = i; }); return n; };
    const imKampf = this.stil !== 'menue';
    // Im Kampf nur aufwärts: „halt“ ist der Platz des härtesten Stücks, das in diesem Kampf schon lief. Der Finisher
    // zählt nicht mit. Ein Wechsel, der noch auf die Mindestlaufzeit wartet, auch nicht: kühlt die Stufe vorher ab,
    // fällt er aus und kommt erst mit dem nächsten Krit, der die Grenze wieder überschreitet.
    if (!imKampf) this.halt = 0;
    else if (A.aktiv && !A.aktiv.finisher) this.halt = Math.max(this.halt, da.indexOf(A.aktiv.idx));
    // Im Pult fest gewählt: dieses Stück, egal welche Stufe (fehlt es, gilt wieder die Stufe)
    const fest = da.indexOf(this.festesStueck);
    const ort = fest >= 0 ? fest : Math.max(platz(this.stufe), this.halt);
    const wunsch = this.voll ? schluss : da[ort], danach = da[ort + 1];
    // Entpacken: das gewünschte Stück und das nächsthärtere, den Rest wieder freigeben
    const noetig = new Set([wunsch, danach ?? wunsch]);
    if (A.aktiv) noetig.add(A.aktiv.idx);
    // Im Kampf liegen auch das Finisher-Stück und das der Grundstufe (Rückweg) bereit – ohne Ladepause
    if (imKampf) { noetig.add(schluss); noetig.add(da[platz(this.grund)]); }
    A.spuren.forEach((S, k) => { if (noetig.has(k)) this.aufnahmeLade(A, S); else if (!S.laedt) S.puffer = null; });
    // Der Filter richtet sich nach dem Stück, das gerade klingt (wartet der Wechsel noch, ist das nicht das gewünschte)
    // Das Finisher-Stück klingt immer offen.
    const klingt = A.aktiv ? Math.max(0, da.indexOf(A.aktiv.idx)) : ort, nachbar = da[klingt + 1];
    const offen = A.aktiv?.def.finisher ? AUFNAHME_OFFEN
      : aufnahmeFilter(klingt ? liste[da[klingt]].ab : 1, (nachbar !== undefined ? liste[nachbar].ab : MUSIK_STUFEN + 1) - 1, this.stufe);
    if (!this.aufFilter) {
      this.aufFilter = c.createBiquadFilter();
      this.aufFilter.type = 'lowpass';
      this.aufFilter.Q.value = 0.5;
      this.aufFilter.frequency.value = offen;
      this.aufFilter.connect(this.musik);
    }
    this.aufFilter.frequency.setTargetAtTime(offen, t, 0.25);
    const neu = A.spuren[wunsch];
    if (!A.aktiv) {
      if (neu.puffer) A.aktiv = this.aufnahmeStart(neu, wunsch, t + 0.05, 0.4);
      return true;
    }
    // Ein geplanter Wechsel muss erst begonnen haben, bevor der nächste geplant wird
    if (A.aktiv.idx === wunsch || !neu.puffer || t < A.aktiv.seit) return true;
    const alt = A.aktiv, hoch = wunsch > alt.idx;
    // Im Kampf bleibt ein Stück erst eine Weile stehen; in der Pause wird gar nicht hochgeschaltet
    if (hoch && imKampf && !this.voll && fest < 0 && (this.stil === 'pause' || t - alt.seit < AUFNAHME_BLEIBT)) return true;
    // Raster für den Wechsel: der nächste Taktanfang des laufenden Stücks, beim Finisher schon der nächste Schlag.
    // Stücke ohne Tempoangabe wechseln sofort und blenden dafür weicher über.
    const raster = alt.def.bpm ? 60 / alt.def.bpm * (this.voll ? 1 : alt.def.schlaege ?? 4) : 0;
    const stelle = (t - alt.start) % alt.dauer;
    const wann = raster ? t + Math.ceil((stelle + 0.06) / raster) * raster - stelle : t + 0.06;
    // Aufwärts ein harter Schnitt auf die Eins, abwärts (Abkühlen) ein weiches Überblenden
    const weich = !hoch ? 1.2 : raster ? 0.1 : 0.5;
    alt.g.gain.setValueAtTime(alt.laut, wann);
    alt.g.gain.linearRampToValueAtTime(0, wann + weich);
    alt.q.stop(wann + weich + 0.05);
    A.spuren[alt.idx].ort = (wann - alt.start) % alt.dauer;
    // Das Finisher-Stück setzt ohne Einblenden ein, damit sein erster Schlag sitzt
    A.aktiv = this.aufnahmeStart(neu, wunsch, wann, neu.def.finisher ? 0.02 : weich);
    A.aktiv.finisher = !!this.voll;
    A.wechsel = { von: alt.idx, nach: wunsch, wann, raster, ort: A.spuren[alt.idx].ort, weiter: A.aktiv.seit - A.aktiv.start };
    // Im Kampf läuft ein Rauschen in den Schnitt hinein
    if (hoch && this.stil === 'kampf') this.anstieg(this.voll ? 0.9 : 0.5, wann);
    return true;
  }

  // Spielt ab der Stelle weiter, an der das Stück zuletzt aufgehört hat (S.ort, Sekunden in der Schleife) – auf den
  // Taktanfang davor gerückt, damit es auf der Eins einsetzt. Beim ersten Mal von vorn. Das Finisher-Stück setzt
  // dagegen immer an seinem „einsatz“ ein.
  // „start“ ist der gedachte Anfang der Schleife (für die Stelle im Stück), „seit“ der Moment, ab dem es klingt.
  aufnahmeStart(S, idx, wann, einblenden) {
    const c = this.ctx, q = c.createBufferSource(), g = c.createGain(), def = S.def, laut = def.laut ?? 0.9;
    const von = def.von ?? 0, bis = def.bis ?? S.puffer.duration, dauer = bis - von;
    const takt = def.bpm ? 60 / def.bpm * (def.schlaege ?? 4) : 0;
    let weiter = def.finisher ? def.einsatz ?? 0 : S.ort ?? 0;
    if (takt && !def.finisher) weiter = Math.floor(weiter / takt + 1e-6) * takt;
    if (weiter > dauer - 0.05) weiter = 0;
    q.buffer = S.puffer;
    q.loop = true;
    q.loopStart = von;
    q.loopEnd = bis;
    g.gain.setValueAtTime(0, wann);
    g.gain.linearRampToValueAtTime(laut, wann + einblenden);
    q.connect(g).connect(this.aufFilter);
    q.start(wann, von + weiter);
    return { idx, def, q, g, laut, start: wann - weiter, seit: wann, dauer };
  }

  aufnahmeStopp(aus = 0.3, behalten = false) {
    const A = this.auf;
    if (!A) return;
    if (A.aktiv) {
      const t = this.ctx.currentTime, { q, g, idx, start, seit, dauer } = A.aktiv;
      if (t > seit) A.spuren[idx].ort = (t - start) % dauer;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, aus / 3);
      q.stop(t + aus + 0.1);
      A.aktiv = null;
    }
    if (!behalten) for (const S of A.spuren) S.puffer = null;
  }

  // Holt einmal alle Dateien der Richtung (noch gepackt). Was fehlt, wird übersprungen; fehlt alles, spielt der
  // Synthesizer.
  async aufnahmeHole(A) {
    if (A.holt) return;
    A.holt = true;
    await Promise.all(A.spuren.map(async (S) => {
      try {
        const r = await fetch(S.def.datei);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        S.daten = await r.arrayBuffer();
      } catch { S.fehlt = true; }
    }));
    this.aufnahmeFehlt(A);
    A.bereit = true;
  }

  aufnahmeFehlt(A) {
    const weg = A.spuren.filter((S) => S.fehlt);
    A.fehlt = A.spuren.every((S) => S.fehlt || S.def.finisher);
    if (weg.length) console.info(`Musik: ${weg.map((S) => S.def.datei).join(', ')} nicht abspielbar – ${A.fehlt ? 'Synthesizer übernimmt' : 'wird übersprungen'}.`);
    if (A.fehlt && this.auf === A) this.aufnahmeStopp(0.2);
  }

  // Entpackt ein geholtes Stück. decodeAudioData verbraucht den Puffer, deshalb eine Kopie.
  async aufnahmeLade(A, S) {
    if (S.puffer || S.laedt || S.fehlt) return;
    S.laedt = true;
    try { S.puffer = await this.ctx.decodeAudioData(S.daten.slice(0)); }
    catch { S.fehlt = true; this.aufnahmeFehlt(A); }
    S.laedt = false;
  }

  // ---------- Menümusik ----------
  // Die Stücke laufen nacheinander und blenden weich ineinander über (MENUE_UEBER); beginnt ein Kampf, blendet die
  // Menümusik aus, danach geht es mit dem nächsten Stück weiter. Entpackt im Speicher liegen höchstens das laufende und
  // das nächste Stück. Gibt true zurück, solange ein Menüstück spielt oder lädt (Kampfmusik und Synthesizer schweigen).
  menueTakt() {
    const c = this.ctx, t = c.currentTime;
    const M = this.menue ??= { spuren: null, aktiv: null, naechstes: 0, laut: -1 };
    // Liste einmal holen; solange sie lädt, schweigt die Musik kurz
    if (!M.spuren) {
      M.spuren = [];
      M.holt = fetch('musik/menue/liste.json').then((r) => (r.ok ? r.json() : [])).catch(() => []).then((liste) => {
        M.spuren = liste.map((e) => ({ datei: e.datei, puffer: null, laedt: false, fehlt: false }));
        M.naechstes = Math.floor(Math.random() * M.spuren.length);
        M.holt = null;
      });
    }
    if (M.holt) return this.stil === 'menue';
    if (!M.g) { M.g = c.createGain(); M.g.gain.value = 0; M.g.connect(this.luecke); }
    const da = M.spuren.map((S, i) => i).filter((i) => !M.spuren[i].fehlt);
    if (this.stil !== 'menue' || !da.length) { this.menueStopp(); return false; }
    // Musik im Pult aus (Grundstufe 0 oder Menümusik abgeschaltet): still, aber auch keine Kampfmusik
    const laut = this.grund > 0 && this.e.menueMusik ? 0.6 * this.e.musik : 0;
    if (laut !== M.laut) { M.laut = laut; M.g.gain.cancelScheduledValues(t); M.g.gain.setTargetAtTime(laut, t, 0.6); }
    const folge = (i) => da[(da.indexOf(i) + 1) % da.length] ?? da[0];
    if (!M.aktiv) {
      const i = da.includes(M.naechstes) ? M.naechstes : da[0], S = M.spuren[i];
      this.menueLade(S);
      if (S.puffer) M.aktiv = this.menueStart(i, t + 0.05, 2.5);
      return !S.fehlt || da.length > 1;
    }
    // Das laufende Stück kreist zur Not weiter (loop), falls das nächste nicht rechtzeitig bereit ist
    const A = M.aktiv;
    while (t > A.start + A.runden * A.dauer) A.start += A.dauer;
    const ende = A.start + A.runden * A.dauer - MENUE_UEBER, n = folge(A.i), N = M.spuren[n];
    if (t > ende - 30) this.menueLade(N);
    M.spuren.forEach((S, i) => { if (i !== A.i && i !== n && !S.laedt) S.puffer = null; });
    if (n !== A.i && N.puffer && t > ende - 0.5) {
      const wann = Math.max(t + 0.05, ende);
      A.g.gain.setValueAtTime(1, wann);
      A.g.gain.linearRampToValueAtTime(0, wann + MENUE_UEBER);
      A.q.stop(wann + MENUE_UEBER + 0.1);
      M.aktiv = this.menueStart(n, wann, MENUE_UEBER);
    }
    return true;
  }

  menueStart(i, wann, einblenden) {
    const c = this.ctx, M = this.menue, S = M.spuren[i], q = c.createBufferSource(), g = c.createGain();
    q.buffer = S.puffer;
    q.loop = true;
    g.gain.setValueAtTime(0, wann);
    g.gain.linearRampToValueAtTime(1, wann + einblenden);
    q.connect(g).connect(M.g);
    q.start(wann);
    M.naechstes = i;
    const dauer = S.puffer.duration;
    return { i, q, g, start: wann, dauer, runden: Math.max(1, Math.round(MENUE_MINDESTENS / dauer)) };
  }

  menueStopp() {
    const M = this.menue;
    if (!M?.aktiv) return;
    const t = this.ctx.currentTime, { q, g, i } = M.aktiv;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0, t, 0.4);
    q.stop(t + 1.5);
    M.aktiv = null;
    // Nach dem Kampf geht es mit dem nächsten Stück weiter
    M.naechstes = (i + 1) % M.spuren.length;
  }

  // Holt und entpackt ein Menüstück; fehlt die Datei, wird es übersprungen
  async menueLade(S) {
    if (S.puffer || S.laedt || S.fehlt) return;
    S.laedt = true;
    try {
      const r = await fetch(S.datei);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      S.puffer = await this.ctx.decodeAudioData(await r.arrayBuffer());
    } catch {
      S.fehlt = true;
      if (this.menue.spuren.every((T) => T.fehlt)) console.info('Musik: keine Menüstücke in musik/menue/ – im Menü spielt die Kampfmusik.');
    }
    S.laedt = false;
  }

  // Signalwege: „pumpe“ duckt alles außer der Bassdrum bei jedem Schlag weg (Sidechain), „echo“ wiederholt,
  // „hall“ gibt Raum, „zerre“ verzerrt (Gitarren, harte Bässe).
  musikWege() {
    if (this.pumpe) return;
    const c = this.ctx;
    this.pumpe = c.createGain();
    this.pumpe.connect(this.musik);
    this.echo = c.createDelay(1);
    this.echo.delayTime.value = 60 / this.bpm() * 0.75;
    const rueck = c.createGain();
    rueck.gain.value = 0.4;
    const daempfer = c.createBiquadFilter();
    daempfer.type = 'lowpass';
    daempfer.frequency.value = 2400;
    this.echo.connect(daempfer).connect(rueck).connect(this.echo);
    daempfer.connect(this.pumpe);
    // Hall: Faltung mit ausklingendem Rauschen
    const dauer = 2.2, puffer = c.createBuffer(2, c.sampleRate * dauer, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = puffer.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2.6; }
    this.hall = c.createConvolver();
    this.hall.buffer = puffer;
    const hallLaut = c.createGain();
    hallLaut.gain.value = 0.55;
    this.hall.connect(hallLaut).connect(this.musik);
    // Verzerrer mit Tiefpass dahinter
    this.zerre = c.createWaveShaper();
    const kurve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; kurve[i] = Math.tanh(x * 9); }
    this.zerre.curve = kurve;
    this.zerre.oversample = '2x';
    const box = c.createBiquadFilter();
    box.type = 'lowpass';
    box.frequency.value = 3600;
    const zerrLaut = c.createGain();
    zerrLaut.gain.value = 0.3;
    this.zerre.connect(box).connect(zerrLaut).connect(this.pumpe);
  }

  // Synth-Stimme: Oszillator (auf Wunsch leicht verstimmt gedoppelt) durch ein Filter mit Fahrt von „von“ nach „bis“
  stimme(midi, t, dauer, { typ = 'sawtooth', laut = 0.3, von = 800, bis = 200, q = 1, anschlag = 0.004, ziel = this.pumpe, gleiten = null, verstimmt = 0 } = {}) {
    const c = this.ctx, f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(von, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(60, bis), t + dauer);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(laut, t + Math.min(anschlag, dauer * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    for (const cents of verstimmt ? [-verstimmt, verstimmt] : [0]) {
      const o = c.createOscillator();
      o.type = typ;
      o.detune.value = cents;
      o.frequency.setValueAtTime(hz(gleiten ?? midi), t);
      if (gleiten !== null) o.frequency.exponentialRampToValueAtTime(hz(midi), t + 0.06);
      o.connect(f);
      o.start(t);
      o.stop(t + dauer + 0.05);
    }
    f.connect(g).connect(ziel);
  }

  // --- Schlagwerk ---
  ducken(t, tiefe, sech) {
    this.pumpe.gain.cancelScheduledValues(t);
    this.pumpe.gain.setValueAtTime(tiefe, t);
    this.pumpe.gain.linearRampToValueAtTime(1, t + sech * 2.6);
  }
  kick(t, hart = 0, laut = 1) {
    const m = this.musik;
    this.schlag(150 + hart * 70, 42, 0.25 - hart * 0.05, laut, t, m);
    this.rausch(3000 + hart * 1600, 1.2, 0.014, (0.18 + hart * 0.25) * laut, 'bandpass', t, m);
    if (hart > 0.6) this.rausch(230, 0.7, 0.12, 0.7, 'lowpass', t, this.zerre);
  }
  snare(t, laut = 0.6, raum = 0.5) {
    this.rausch(1900, 0.7, 0.17, laut, 'bandpass', t, this.musik);
    this.schlag(215, 150, 0.09, laut * 0.5, t, this.musik);
    if (raum) this.rausch(2600, 0.5, 0.22, laut * raum, 'bandpass', t, this.hall);
  }
  clap(t, laut = 0.4) {
    for (let k = 0; k < 3; k++) this.rausch(1500, 1.4, k === 2 ? 0.13 : 0.02, laut, 'bandpass', t + k * 0.012, this.musik);
    this.rausch(1500, 1, 0.1, laut * 0.5, 'bandpass', t, this.hall);
  }
  hat(t, laut = 0.08, offen = false) { this.rausch(offen ? 7500 : 9500, offen ? 0.8 : 1, offen ? 0.12 : 0.022, laut, 'highpass', t, this.musik); }
  becken(t, laut = 0.2) { this.rausch(6000, 0.4, 0.9, laut, 'highpass', t, this.musik); this.rausch(5000, 0.4, 0.6, laut * 0.6, 'highpass', t, this.hall); }
  // Pauke, Taiko, Tom: tiefer Ton, der schnell abfällt, mit dumpfem Anschlag
  pauke(t, midi, laut = 0.8) {
    this.schlag(hz(midi) * 1.8, hz(midi), 0.45, laut, t, this.musik);
    this.rausch(170, 0.8, 0.1, laut * 0.6, 'lowpass', t, this.musik);
    this.rausch(120, 1, 0.3, laut * 0.5, 'lowpass', t, this.hall);
  }
  // Verzerrte Gitarre: Grundton, Quinte und Oktave gemeinsam durch den Verzerrer; gedämpft = kurz und dumpf
  gitarre(t, midi, dauer, laut = 0.3, gedaempft = false) {
    for (const [n, g] of [[midi, 1], [midi + 7, 0.8], [midi + 12, 0.55]]) this.stimme(n, t, dauer, { laut: laut * g, von: gedaempft ? 950 : 3400, bis: gedaempft ? 260 : 1700, q: 1.2, ziel: this.zerre, anschlag: 0.003, verstimmt: 5 });
  }
  akkord(noten, t, dauer, opt) { for (const n of noten) this.stimme(n, t, dauer, opt); }

  spiele(s, t) {
    this.musikWege();
    const L = this.stufe, sech = 60 / this.bpm() / 4;
    const takt = Math.floor(s / 16), i = s % 16;
    // Aufbau über acht Takte: Filter öffnen sich und schließen wieder
    const fahrt = 0.5 - 0.5 * Math.cos((s / 128) * Math.PI * 2);
    this[`spiel_${this.art}`]({ s, t, L, sech, takt, i, fahrt, grund: GRUND[takt], akkord: STAB[takt], ton: MELODIE[takt][i >> 2] });
  }

  // Wirbel zum Übergang: Schläge werden über den halben Takt dichter und lauter
  wirbel(t, i, sech, laut = 1) {
    if (i >= 8) this.rausch(1800 + i * 160, 1, 0.05, (0.12 + (i - 8) * 0.03) * laut, 'bandpass', t, this.musik);
    if (i >= 12) this.rausch(1800 + i * 160, 1, 0.04, 0.26 * laut, 'bandpass', t + sech / 2, this.musik);
  }

  // ===== Techno: gerade Bassdrum, Acid-Bass, Rave-Akkorde =====
  spiel_techno({ s, t, L, sech, takt, i, fahrt, grund, akkord, ton }) {
    const m = this.musik;
    if (i === 0 && L <= 4) this.akkord(akkord.map((n) => n - 12), t, sech * 16, { laut: 0.08 - L * 0.012, von: 500 + L * 150, bis: 280, anschlag: 0.6, verstimmt: 8, ziel: this.hall });
    if (L === 1) {
      if (i === 0) this.stimme(grund, t, sech * 14, { typ: 'sine', laut: 0.34, von: 260, bis: 110, anschlag: 0.08 });
      if (i === 8 && takt % 2) this.stimme(akkord[takt % 3] + 24, t, sech * 3, { typ: 'triangle', laut: 0.06, von: 2400, bis: 700, ziel: this.echo });
      return;
    }
    const hart = Math.max(0, (L - 3) / 7);
    if (i % 4 === 0) { this.kick(t, hart, L === 2 ? 0.7 : 1); this.ducken(t, Math.max(0.12, 0.65 - L * 0.055), sech); }
    if (L === 10 && takt % 2 && (i === 13 || i === 14 || i === 15)) this.kick(t, 1, 0.8);
    if (L >= 3 && (i === 4 || i === 12)) { if (L >= 9) this.snare(t, 0.7, 0.5); else this.clap(t, 0.3 + L * 0.02); }
    if (i % 4 === 2) this.hat(t, 0.1 + L * 0.012, true);
    if (L >= 4) this.hat(t, (i % 2 ? 0.045 : 0.075) + L * 0.004);
    if (L >= 10) this.hat(t + sech / 2, 0.06);
    if (L >= 6 && i % 4 === 2) this.rausch(5200, 3, 0.2, 0.09 + (L - 6) * 0.025, 'bandpass', t, m);
    if (L >= 8 && i === 0 && takt % 4 === 0) this.becken(t, 0.22);
    // Bass: erst tiefer Offbeat, dann rollende Sechzehntel, ab Stufe 5 die Acid-Linie mit immer schärferem Filter
    if (L <= 3) { if (i % 4 === 2) this.stimme(grund, t, sech * 1.8, { typ: 'sine', laut: 0.42, von: 300, bis: 110 }); }
    else if (i % 4 !== 0) this.stimme(grund - 12 + (L >= 9 && i % 8 === 7 ? 3 : 0), t, sech * 0.95, { typ: L >= 7 ? 'sawtooth' : 'sine', laut: 0.24 + hart * 0.12, von: 180 + fahrt * 260 * (1 + hart), bis: 75, q: 2 });
    if (L >= 5) {
      const n = LINIE[i], scharf = (L - 5) / 5;
      if (n !== null) {
        const betont = AKZENT[i] === 1, vorher = LINIE[(i + 15) % 16];
        this.stimme(grund + n + (L === 10 && takt % 4 === 3 ? 12 : 0), t, sech * (betont ? 1.5 : 0.9), {
          laut: (betont ? 0.28 : 0.19) + scharf * 0.06, q: 9 + scharf * 9 + fahrt * 4, ziel: L >= 9 && betont ? this.zerre : this.pumpe,
          von: 300 + fahrt * (1300 + scharf * 2400) + (betont ? 800 + scharf * 1000 : 0), bis: 140 + fahrt * 200,
          gleiten: betont && vorher !== null && i % 3 === 0 ? grund + vorher : null,
        });
      }
    }
    // Akkorde: erst sparsam mit Echo, ab Stufe 7 Rave-Stabs
    const stab = (noten, laut, von) => this.akkord(noten, t, sech * 1.2, { typ: 'sawtooth', laut, von, bis: 500, q: 3, verstimmt: 12, ziel: this.echo });
    if (L >= 3 && L <= 6 && (i === 10 || (L >= 5 && i === 3))) stab(akkord, 0.04, 1500 + fahrt * 1500);
    if (L >= 7 && [0, 3, 6, 10, 13].includes(i)) stab(akkord.map((n) => n + 12), 0.035 + (L - 7) * 0.008, 2200 + fahrt * 2400);
    // Stufe 9 und 10: heulende Leadstimme über der zweiten Hälfte, bei 10 auch eine Sirene
    if (L >= 9 && takt >= 4 && i % 4 === 0) this.stimme(ton, t, sech * 4, { laut: 0.07, von: 1200 + fahrt * 2600, bis: 900, q: 6, verstimmt: 25, gleiten: ton - 5, ziel: this.zerre });
    if (L === 10 && i === 0) this.stimme(76 + (takt % 2) * 3, t, sech * 16, { laut: 0.045, von: 900 + fahrt * 3000, bis: 2800, q: 8, anschlag: 0.3, gleiten: 69 });
    if (L >= 4 && (takt === 7 || (L >= 8 && takt === 3))) { if (i === 0) this.rausch(600, 2, sech * 16, 0.1, 'bandpass', t, m); this.wirbel(t, i, sech); }
  }

  // ===== Metal: gedämpfte Riffs, Doublebass, Leadgitarre =====
  spiel_metal({ s, t, L, sech, takt, i, fahrt, grund, akkord, ton }) {
    const m = this.musik;
    if (L <= 3 && i % 2 === 0) this.stimme(akkord[[0, 1, 2, 1][(i / 2) % 4]] + (i % 8 === 6 ? 12 : 0), t, sech * 3, { typ: 'triangle', laut: 0.13, von: 2200, bis: 600, ziel: i % 4 ? this.echo : this.hall });
    if (L === 1) { if (i === 0) this.stimme(grund, t, sech * 15, { typ: 'sine', laut: 0.3, von: 240, bis: 100, anschlag: 0.1 }); return; }
    if (L === 2) { if (i === 0 || i === 10) this.pauke(t, grund + 7, 0.6); if (i === 0) this.stimme(grund, t, sech * 14, { laut: 0.2, von: 400, bis: 120 }); return; }
    const hart = Math.max(0, (L - 3) / 7);
    // Schlagzeug
    let kicks;
    if (L === 3) kicks = [0, 6];
    else if (L <= 6) kicks = [0, 3, 8, 11];
    else if (L <= 8) kicks = [0, 2, 4, 6, 8, 10, 12, 14];
    else kicks = [...Array(16).keys()];
    if (kicks.includes(i)) { this.kick(t, 0.5 + hart * 0.5, L >= 9 ? 0.8 : 1); if (i % 4 === 0) this.ducken(t, 0.45, sech); }
    const snares = L === 3 ? [8] : L === 10 ? [2, 6, 10, 14] : [4, 12];
    if (snares.includes(i)) this.snare(t, 0.7 + hart * 0.2, 0.6);
    if (L >= 4) this.hat(t, i % 4 === 0 ? 0.12 : i % 2 === 0 ? 0.08 : L >= 6 ? 0.04 : 0, i % 4 === 0 && L >= 7);
    if (L >= 6 && i === 0) this.becken(t, takt % 2 ? 0.14 : 0.26);
    if (L === 10 && i === 8) this.becken(t, 0.18);
    // Bass doppelt die Gitarre eine Oktave tiefer
    if (i % 2 === 0) this.stimme(grund, t, sech * 1.8, { laut: 0.26, von: 500, bis: 160, q: 2 });
    // Gitarre: Achtel-Riffs, dann Galopp (x.xx), dann durchgehende Sechzehntel; offene Akkorde auf den Schwerpunkten
    if (L >= 4) {
      const galopp = [0, 2, 3].includes(i % 4);
      const schlag = L <= 5 ? i % 2 === 0 : L <= 8 ? galopp : true;
      const offen = (L >= 5 && i === 0) || (L >= 7 && i === 8) || (L === 10 && i % 4 === 0);
      if (offen) this.gitarre(t, grund + 12, sech * (L === 10 ? 3.2 : 5), 0.22 + hart * 0.08, false);
      else if (schlag) this.gitarre(t, grund + 12 + (i === 14 && takt % 2 ? 3 : 0), sech * 0.85, 0.2 + hart * 0.08, true);
    }
    // Leadgitarre ab Stufe 8, bei 10 eine Oktave höher und in Achteln
    if (L >= 8 && (L === 10 ? i % 2 === 0 : i % 4 === 0)) {
      const n = ton + (L === 10 ? 12 + (i % 4 === 2 ? 3 : 0) : 0);
      this.stimme(n, t, sech * (L === 10 ? 1.8 : 3.8), { typ: 'square', laut: 0.085, von: 2600 + fahrt * 2200, bis: 1300, q: 3, verstimmt: 9, gleiten: n - 2, ziel: this.hall });
      this.stimme(n, t, sech * (L === 10 ? 1.8 : 3.8), { laut: 0.05, von: 3000, bis: 1500, ziel: this.zerre });
    }
    // Tom-Wirbel als Übergang
    if (L >= 4 && (takt === 7 || (L >= 8 && takt === 3)) && i >= 10 && i % 2 === 0) this.pauke(t, grund + 26 - i, 0.7);
  }

}

export const ton = new Ton();
