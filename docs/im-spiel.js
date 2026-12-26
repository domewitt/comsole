// Läuft in jedem Spiel mit, bevor das Spiel startet (der Service Worker setzt es in die index.html der Karte).
// Es sorgt dafür, dass
//   1. jede Karte ihren eigenen Speicher hat (localStorage mit Vorsilbe „karte:<id>:“),
//   2. die CoMsole das Spiel anhalten kann (Bildschleife, Töne, Eingaben),
//   3. die Touch-Steuerung der CoMsole (Stick und Knöpfe) als ganz normaler Controller ankommt,
//   4. die Pause-Taste (Home, Pos1 oder Umschalt+Esc) immer der CoMsole gehört.
// Das Spiel merkt davon nichts und braucht dafür keinen eigenen Code.
//   5. Spiele für Runden (mehrere CoMsolen, jede auf ihrem Gerät) bekommen window.CoMsoleRunde.
//   6. Spiele, bei denen das Handy geneigt wird, halten mit window.CoMsoleGeraet.drehsperre(winkel) das Bild fest.
(() => {
  const teile = location.pathname.split('/spiel/');
  // ps5.html steckt die Karte ohne Service Worker in die Seite und nennt die id selbst
  const id = window.CoMsoleKarte || decodeURIComponent((teile[1] || '').split('/')[0] || 'unbekannt');
  const konsole = (() => { try { return window.parent !== window && window.parent.CoMsole ? window.parent.CoMsole : null; } catch { return null; } })();

  // 1. Eigener Speicher je Karte
  const VOR = 'karte:' + id + ':';
  const ZEIT = 'comsole:stand:' + id;
  let echt = null;
  try { echt = window.localStorage; } catch { /* kein Speicher erlaubt */ }
  if (echt) {
    const schluessel = () => { const l = []; for (let i = 0; i < echt.length; i++) { const k = echt.key(i); if (k && k.startsWith(VOR)) l.push(k.slice(VOR.length)); } return l; };
    let gemerkt = 0;
    const merkeZeit = () => { const t = Date.now(); if (t - gemerkt > 2000) { gemerkt = t; try { echt.setItem(ZEIT, String(t)); } catch { /* voll */ } } };
    const speicher = {
      getItem: (k) => echt.getItem(VOR + k),
      setItem: (k, v) => { echt.setItem(VOR + k, String(v)); merkeZeit(); },
      removeItem: (k) => { echt.removeItem(VOR + k); merkeZeit(); },
      clear: () => { for (const k of schluessel()) echt.removeItem(VOR + k); merkeZeit(); },
      key: (i) => schluessel()[i] ?? null,
      get length() { return schluessel().length; },
    };
    const stellvertreter = new Proxy(speicher, {
      get: (z, k) => (k in z ? z[k] : typeof k === 'string' ? z.getItem(k) ?? undefined : undefined),
      set: (z, k, v) => { z.setItem(k, v); return true; },
      deleteProperty: (z, k) => { z.removeItem(k); return true; },
      has: (z, k) => k in z || z.getItem(k) !== null,
      ownKeys: () => schluessel(),
      getOwnPropertyDescriptor: (z, k) => (z.getItem(k) !== null ? { value: z.getItem(k), enumerable: true, configurable: true, writable: true } : undefined),
    });
    try { Object.defineProperty(window, 'localStorage', { configurable: true, get: () => stellvertreter }); } catch { /* alter Browser */ }
  }

  // 2. Anhalten: Bildschleife festhalten, Töne aus
  // Ton aus gilt von Anfang an, auch nach „Neu starten“ (die CoMsole sagt es, bevor das Spiel den ersten Ton macht)
  let angehalten = false, stumm = new URLSearchParams(location.search).has('stumm');
  try { if (konsole && konsole.tonAus && konsole.tonAus()) stumm = true; } catch { /* ältere CoMsole */ }
  const wartend = [];
  const echtesRaf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => (angehalten ? (wartend.push(f), -wartend.length) : echtesRaf(f));
  const kontexte = new Set();
  for (const name of ['AudioContext', 'webkitAudioContext']) {
    const Alt = window[name];
    if (!Alt) continue;
    // Viele Spiele rufen bei jeder Eingabe resume() auf. Das darf Ton aus und Pause nicht wieder aufheben:
    // resume() merkt sich nur, dass das Spiel Ton will, und die CoMsole schaltet ihn frei, wenn er darf.
    window[name] = class extends Alt {
      constructor(...a) { super(...a); this.comsoleWill = true; kontexte.add(this); if (angehalten || stumm) super.suspend().catch(() => {}); }
      resume() { this.comsoleWill = true; return angehalten || stumm ? Promise.resolve() : super.resume(); }
      suspend() { this.comsoleWill = false; return super.suspend(); }
      comsoleRuhe() { return super.suspend(); }
      comsoleWeck() { return super.resume(); }
    };
  }
  // iOS spielt Web Audio sonst nur, wenn der Stummschalter am Handy auf „laut“ steht. Als Wiedergabe gilt er nicht.
  // Aber: Solange die Seite auf „Wiedergabe“ steht und die CoMsole ihr stummes <audio> spielt, verweigert iOS das Mikrofon
  // (InvalidStateError), und nach einer Aufnahme bleibt der Ton in der Hörmuschel. Will ein Spiel das Mikrofon, lässt die
  // CoMsole darum beides bis zum Spielende weg: Die Seite steht auf „auto“ wie vor den Ton-Tricks, das stumme <audio> ruht.
  // Dafür gilt in solchen Spielen wieder der Stummschalter.
  let mikroGenutzt = false;
  const tonArt = () => {
    try { if (navigator.audioSession) navigator.audioSession.type = mikroGenutzt ? 'auto' : 'playback'; } catch { /* ältere Browser */ }
    try { konsole && konsole.mikrofon && konsole.mikrofon(mikroGenutzt); } catch { /* ältere CoMsole */ }
  };
  tonArt();
  // Am Prototyp einhängen, nicht an navigator.mediaDevices selbst: Safari darf dieses Objekt jederzeit wegwerfen und
  // neu anlegen (es hält nur, solange jemand auf „devicechange“ hört). Ein dort angehängtes getUserMedia ginge dabei
  // verloren, und das Mikrofon scheiterte dann „manchmal“, weil die Seite noch auf „Wiedergabe“ stand.
  const md = window.MediaDevices && window.MediaDevices.prototype;
  if (md && md.getUserMedia) {
    const gum = md.getUserMedia;
    const echtesGum = (wunsch) => gum.call(navigator.mediaDevices, wunsch);
    // Lehnt iOS trotz „auto“ ab, steht irgendwo noch „Wiedergabe“: Dann melden Spiel UND CoMsole ausdrücklich
    // „Aufnehmen und Abspielen“ an, bis das Mikrofon wieder frei ist. Danach gilt wieder „auto“.
    const sitzungen = () => [window.parent, window].map((f) => { try { return f.navigator.audioSession; } catch { return null; } });
    const art = (typ) => { for (const s of sitzungen()) if (s) try { s.type = typ; } catch { /* abgelehnt */ } };
    const spuren = new Set();
    let erzwungen = false;
    const loslassen = () => {
      for (const t of spuren) if (t.readyState === 'ended') spuren.delete(t);
      if (erzwungen && !spuren.size) { erzwungen = false; art('auto'); }
    };
    const merkeSpuren = (strom) => {
      for (const t of strom.getAudioTracks()) {
        spuren.add(t);
        const stopp = t.stop.bind(t);
        t.stop = () => { stopp(); loslassen(); };
        t.addEventListener('ended', loslassen);
      }
      return strom;
    };
    md.getUserMedia = async function (wunsch) {
      if (!wunsch || !wunsch.audio) return echtesGum(wunsch);
      mikroGenutzt = true;
      tonArt();
      for (let versuch = 0, gewartet = 0; ; versuch++) {
        try { return merkeSpuren(await echtesGum(wunsch)); } catch (e) {
          // iOS übernimmt den Wechsel verzögert: bis zu drei Sekunden lang nachfragen
          if (!e || e.name !== 'InvalidStateError' || gewartet >= 3000) {
            const [oben, hier] = sitzungen().map((s) => (s ? s.type : '–'));
            erzwungen = erzwungen && spuren.size > 0;
            if (!spuren.size) art('auto');
            // Was wo angemeldet war, gehört in die Meldung: Daran sieht man, wer das Mikrofon sperrt
            throw e && e.name === 'InvalidStateError' ? new DOMException(`${e.message} [Spiel ${hier}, CoMsole ${oben}]`, e.name) : e;
          }
          tonArt();
          if (versuch) { erzwungen = true; art('play-and-record'); }
          const pause = Math.min(500, 150 + versuch * 100);
          await new Promise((r) => setTimeout(r, pause)); gewartet += pause;
        }
      }
    };
  }
  // Ton blockiert? Der Browser lässt Ton erst nach einem Tipp zu, und nach dem Zurückkehren aus dem Hintergrund
  // (iOS: „interrupted“) bleibt er oft aus. Dann weckt ihn die nächste Berührung oder Taste wieder.
  const schlaeft = (k) => k.comsoleWill && k.state !== 'running' && k.state !== 'closed';
  const wecke = () => {
    if (angehalten || stumm) return;
    // Auch die CoMsole muss den Tipp sehen: Auf iOS hält sie den Ton auf „Wiedergabe“ (sonst gilt der Stummschalter),
    // und das geht nur aus einem Tipp heraus. Tipps im Spiel erreichen sie sonst nicht.
    try { konsole && konsole.tonSitzung && konsole.tonSitzung(); } catch { /* ältere CoMsole */ }
    tonArt();
    for (const k of kontexte) if (schlaeft(k)) k.comsoleWeck().catch(() => {});
  };
  // Geht das Spiel (Beenden, Neu starten), gibt es seinen Ton sofort frei. iOS hat nur wenige Ton-Kanäle,
  // und ein liegen gebliebener AudioContext kann das nächste Spiel stumm machen.
  const schliesse = () => {
    for (const k of kontexte) if (k.state !== 'closed') k.close().catch(() => {});
    for (const m of document.querySelectorAll('audio,video')) { try { m.pause(); } catch { /* egal */ } }
  };
  for (const art of ['pointerdown', 'touchend', 'keydown', 'click']) addEventListener(art, wecke, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wecke(); });
  addEventListener('pageshow', wecke);
  // Schläft der Ton, obwohl er laufen soll, weckt die CoMsole ihn erst selbst: Nach einer kurzen Unterbrechung
  // (auf iOS etwa durch die Sprachausgabe eines Spiels) geht das ohne Tipp. Erst wenn er drei Sekunden lang
  // nicht aufwacht, bittet sie den Spieler um einen Tipp.
  let gemeldet = false, schlafZeit = 0;
  setInterval(() => {
    const schlaf = !angehalten && !stumm && !document.hidden && [...kontexte].some(schlaeft);
    schlafZeit = schlaf ? schlafZeit + 1 : 0;
    if (schlaf) for (const k of kontexte) if (schlaeft(k)) k.comsoleWeck().catch(() => {});
    const blockiert = schlafZeit >= 3;
    if (blockiert !== gemeldet) { gemeldet = blockiert; try { konsole && konsole.tonBlockiert && konsole.tonBlockiert(blockiert); } catch { /* egal */ } }
  }, 1000);
  const medien = new Set();
  const echtesPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) {
    medien.add(this);
    if (stumm) { this.muted = true; this.dataset.comsoleStumm = ''; }
    return echtesPlay.apply(this, a);
  };
  const toene = () => {
    const leise = angehalten || stumm;
    for (const k of kontexte) { if (leise) k.comsoleRuhe().catch(() => {}); else if (k.comsoleWill) k.comsoleWeck().catch(() => {}); }
    for (const m of medien) { if (stumm) { m.muted = true; m.dataset.comsoleStumm = ''; } else if (m.dataset.comsoleStumm !== undefined) { m.muted = false; delete m.dataset.comsoleStumm; } }
    for (const m of document.querySelectorAll('audio,video')) { if (angehalten && !m.paused) { m.dataset.comsoleWeiter = ''; m.pause(); } else if (!angehalten && m.dataset.comsoleWeiter !== undefined) { delete m.dataset.comsoleWeiter; echtesPlay.call(m).catch(() => {}); } }
  };

  // 3. Controller: echte Controller, die Touch-Steuerung der CoMsole und Handys, die nur Controller sind
  const echteGamepads = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : () => [];
  const leer = (p) => p && ({ id: p.id, index: p.index, connected: p.connected, mapping: p.mapping, timestamp: p.timestamp,
    axes: p.axes.map(() => 0), buttons: p.buttons.map(() => ({ pressed: false, touched: false, value: 0 })) });
  navigator.getGamepads = () => {
    const liste = [...echteGamepads()];
    const v = konsole && konsole.virtuellesPad && konsole.virtuellesPad();
    let fern = []; try { fern = konsole && konsole.fernPads ? konsole.fernPads() : []; } catch { /* ältere CoMsole */ }
    for (const p of [v, ...fern]) { if (!p) continue; let i = liste.findIndex((q) => !q); if (i < 0) i = liste.length; p.index = i; liste[i] = p; }
    return angehalten ? liste.map((p) => leer(p)) : liste;
  };

  // Kein Doppeltipp-Zoom im Spiel
  document.documentElement.style.touchAction = 'manipulation';
  // Kein Zwei-Finger-Zoom im Spiel (iOS zoomt sonst die ganze CoMsole, aus der man dann nicht mehr herauskommt)
  for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, (e) => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  // 4. Pause-Taste gehört der CoMsole
  addEventListener('keydown', (e) => {
    if (e.key === 'Home' || (e.key === 'Escape' && e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); konsole && konsole.pause(); return; }
    if (angehalten) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  addEventListener('keyup', (e) => { if (angehalten) e.stopImmediatePropagation(); }, true);

  // 5. Die Runde: mehrere CoMsolen im selben WLAN spielen zusammen (siehe REGELN.md). Das Netz macht die CoMsole,
  // das Spiel schickt und bekommt nur Daten. Allein gespielt ist man Platz 0 und einziger Spieler.
  const runde = {
    ich: 0,          // mein Platz. Platz 0 ist der Gastgeber und immer dabei
    spieler: [0],    // die Plätze aller, die gerade mitspielen, mich eingeschlossen
    geraet: 'beides', // 'schirm': Dieses Gerät ist nur Bildschirm, gesteuert wird mit anderen Geräten
    namen: {},       // Platz -> Name, den sich der Spieler gegeben hat (fehlt bei älteren CoMsolen)
    // Daten (alles, was JSON kann) an alle anderen oder nur an einen Platz. sende kommt sicher und in der richtigen
    // Reihenfolge an. funke ist für Dinge, die ständig neu kommen (Positionen): schneller, darf aber verloren gehen.
    sende(daten, an) { konsole && konsole.rundeSende && konsole.rundeSende(JSON.stringify(daten), an, false); },
    funke(daten, an) { konsole && konsole.rundeSende && konsole.rundeSende(JSON.stringify(daten), an, true); },
    beiDaten: null,    // (daten, von) => …   von = Platz des Absenders
    // Handys, die nur Controller sind: Bringt das Spiel eine eigene Handy-Seite mit (spiel.json „handy“), können sich beide
    // Daten schicken. Stick und Tasten der Seite kommen zusätzlich als ganz normales Gamepad an (mit pad.platz).
    handys: [],        // die Plätze dieser Handys
    anHandy(platz, daten) { konsole && konsole.handySende && konsole.handySende(JSON.stringify(daten), platz); },
    beiHandy: null,    // (daten, platz) => …
    beiSpielern: null, // (spieler) => …      jemand ist dazugekommen oder gegangen
  };
  const setzeRunde = (text) => { const s = JSON.parse(text); runde.ich = s.ich; runde.spieler = s.spieler; runde.namen = s.namen || {}; runde.geraet = s.geraet || 'beides'; runde.handys = s.handys || []; };
  try { if (konsole && konsole.rundeStand) setzeRunde(konsole.rundeStand()); } catch { /* ältere CoMsole */ }
  window.CoMsoleRunde = runde;

  // 6. Drehsperre: winkel 0/90/180/270 (wie screen.orientation.angle) hält das Bild so fest, null gibt es wieder frei.
  // Antwortet false, wenn die CoMsole das nicht kann (ältere CoMsole, Spiel ohne CoMsole geöffnet).
  window.CoMsoleGeraet = {
    drehsperre(winkel) { if (!konsole || !konsole.drehsperre) return false; konsole.drehsperre(winkel === null || winkel === undefined ? null : +winkel || 0); return true; },
  };

  window.CoMsoleSpiel = {
    id,
    rundeStand(text) { setzeRunde(text); if (typeof runde.beiSpielern === 'function') runde.beiSpielern(runde.spieler); },
    rundeDaten(text, von) { if (typeof runde.beiDaten === 'function') runde.beiDaten(JSON.parse(text), von); },
    handyDaten(text, platz) { if (typeof runde.beiHandy === 'function') runde.beiHandy(JSON.parse(text), platz); },
    anhalten(an) {
      angehalten = !!an;
      toene();
      if (!angehalten) { const l = wartend.splice(0); for (const f of l) echtesRaf(f); }
    },
    stumm(an) { stumm = !!an; toene(); },
    // Die CoMsole ruft das aus einem Tipp heraus auf (gleicher Ursprung: der Tipp zählt auch hier)
    tonWecken() { wecke(); },
    schliessen() { schliesse(); try { konsole && konsole.drehsperre && konsole.drehsperre(null); } catch { /* egal */ } },
  };
})();
