// Loopwerk – Bühne: dieses Gerät wird ein Instrument.
// Jedes Handy, Tablet oder jeder Computer in der Runde kann eine Rolle haben: Studio (alles),
// Bildschirm (große Zeitleiste), Mikrofon, Keyboard, Gitarre, Bass, Schlagzeug, Percussion
// oder Scratch-Teller. Instrumente füllen den ganzen Bildschirm, damit man sie gut spielen kann.
// Was man mit „● Rec“ spielt, landet als Noten (Scratch: als Ton) in einer neuen Spur, im Takt eingerastet.
//
// Nutzt aus app.js: S, setze, runde, NETZ, GAST, ac, audio, G, TASTEN, tastenRec, tonAn, tonAus, schlag,
// tastenToene, spielKlang, playTaste, posGerade, recTaste, aufnahme, A, einst, …

const BUEHNE = (() => {
  const ROLLEN = {
    studio: { name: 'Studio', zeichen: '🎛', text: 'alles bedienen' },
    bildschirm: { name: 'Bildschirm', zeichen: '🖥', text: 'große Zeitleiste für alle' },
    mikro: { name: 'Mikrofon', zeichen: '🎤', text: 'singen, summen, aufnehmen' },
    tasten: { name: 'Keyboard', zeichen: '🎹', text: 'Tasten in der Tonart' },
    gitarre: { name: 'Gitarre', zeichen: '🎸', text: 'Akkord wählen, wischen' },
    bass: { name: 'Bass', zeichen: '🎻', text: 'Saiten zupfen' },
    drums: { name: 'Schlagzeug', zeichen: '🥁', text: 'Pads trommeln' },
    perk: { name: 'Percussion', zeichen: '🪇', text: 'Rassel, Tamburin … schütteln' },
    scratch: { name: 'Scratch', zeichen: '💿', text: 'Platte drehen' },
  };
  const el = document.createElement('div'); el.id = 'buehne'; el.hidden = true;
  document.body.appendChild(el);
  let art = null; // offenes Instrument
  const offen = () => !!art;
  const leiter = () => S.tonart || { grund: 9, modus: 'moll' };

  // ---------- Rolle wählen ----------
  function rollenBlatt() {
    const mein = S.rollen[runde.ich] || 'studio';
    oeffne(`${kopf('Was ist dieses Gerät?')}
      <p class="leise" style="margin:0">${NETZ ? 'Jedes Gerät in der Runde kann etwas anderes sein – zusammen seid ihr eine Band.' : 'Dein Gerät wird ein Instrument. In einer Runde kann jedes Handy ein anderes sein.'}</p>
      <div class="quellen rollen">${Object.entries(ROLLEN).map(([k, r]) => `<button data-a="rolle" data-w="${k}" data-fid="ro${k}" class="${mein === k ? 'an' : ''}"><b>${r.zeichen} ${r.name}</b><small>${r.text}</small></button>`).join('')}</div>
      ${GASTGERAET() ? `<h4>Allein oder zusammen</h4><div class="quellen">${eckeKnoepfe()}</div>` : ''}
      ${NETZ ? `<small>Die anderen: ${runde.spieler.filter((p) => p !== runde.ich).map((p) => `${esc((runde.namen || {})[p] || 'Platz ' + (p + 1))} ${ROLLEN[S.rollen[p] || 'studio'].zeichen}`).join(' · ') || 'noch niemand'}</small>` : ''}`);
  }
  function rolle(r) {
    schliesseAlle();
    if (S.rollen[runde.ich] !== r && (NETZ || r !== 'studio')) setze(['rollen', String(runde.ich)], r === 'studio' ? undefined : r);
    document.body.classList.toggle('bildschirm', r === 'bildschirm');
    if (r === 'studio' || r === 'bildschirm') { zu(); if (r === 'bildschirm') hinweis('Bildschirm: tippe oben rechts auf ✕, um zurückzukommen.', 3500); return; }
    zeige(r);
  }

  // ---------- Bühne auf und zu ----------
  function zeige(a) {
    if (!ROLLEN[a]) return;
    art = a; el.hidden = false; document.body.classList.add('auf-buehne');
    if (a !== 'tasten' && a !== 'mikro') TASTEN.instr = a;
    zeichne();
  }
  function zu() {
    if (!art) return;
    if (TASTEN.rec) tastenRec();
    for (const k of [...TASTEN.an.keys()]) if (k.startsWith('b')) tonAus(k);
    schuettelnAus(); TELLER.ich && TELLER.ich.motorAus();
    art = null; el.hidden = true; el.innerHTML = ''; document.body.classList.remove('auf-buehne');
    if (NETZ && S.rollen[runde.ich] && S.rollen[runde.ich] !== 'bildschirm') setze(['rollen', String(runde.ich)], undefined);
    zeichneSpaeter();
  }

  // Kopfzeile: Name, Wechseln, Abspielen, Aufnehmen. Wird oft neu gezeichnet, das Brett darunter nicht.
  function kopfHtml() {
    const r = ROLLEN[art], laeuft = GAST() ? HP.l : T.laeuft;
    let rec;
    if (art === 'scratch') rec = `<button class="brec ${A.aktiv && A.intern ? 'rot' : ''}" data-b="krRec">${A.aktiv && A.intern ? '■ Stopp' : '● Rec'}</button>`;
    else if (art === 'mikro') rec = '';
    else rec = `<button class="brec ${TASTEN.rec ? 'rot' : ''}" data-b="rec">${TASTEN.rec ? '■ Stopp' : '● Rec'}</button>`;
    const spur = TASTEN.rec && S.loops[TASTEN.spur] ? `<span class="bspur">→ ${esc(S.loops[TASTEN.spur].name)}</span>` : '';
    return `<button data-b="zu" aria-label="Bühne schließen">✕</button>
      <button data-b="wechsel" class="bname">${ECKE.an ? '🎧 ' : ''}${r.zeichen} ${r.name} ▾</button>${spur}
      <span class="bfrei"></span>
      ${rec}<button class="bplay" data-b="play" aria-label="${laeuft ? 'Stopp' : 'Abspielen'}">${laeuft ? '■' : '▶'}</button>`;
  }
  function zeichne() {
    if (!art) return;
    el.className = 'b-' + art;
    el.innerHTML = `<div class="bkopf">${kopfHtml()}</div><div class="brett" id="brett"></div>`;
    BRETT[art]($('#brett', el));
  }
  // Nach Aufnahme-Start/-Stopp, Tempo usw.: nur die Kopfzeile (und bei Bedarf das Brett) neu
  function neu(brettAuch) {
    if (!art) return;
    const k = $('.bkopf', el); if (k) k.innerHTML = kopfHtml();
    if (brettAuch && art === 'mikro') BRETT.mikro($('#brett', el));
  }
  let merk = '';
  setInterval(() => { // Abspielen/Aufnahme vom anderen Gerät oder vom Taktgeber mitbekommen
    if (!art) return;
    const z = [GAST() ? HP.l : T.laeuft, TASTEN.rec, A.aktiv, A.intern ? 1 : 0, TASTEN.spur].join();
    if (z !== merk) { merk = z; neu(art === 'mikro'); }
  }, 250);

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    audio();
    const w = b.dataset.b;
    if (w === 'zu') zu();
    else if (w === 'wechsel') rollenBlatt();
    else if (w === 'play') playTaste();
    else if (w === 'rec') { tastenRec(TASTEN.rec ? null : art === 'tasten' ? 'tasten' : art); }
    else if (w === 'krRec') kratzRec();
    else if (w === 'klang') { TASTEN.klang = b.dataset.w; zeichne(); }
    else if (w === 'okt') { TASTEN.oktave = clamp(TASTEN.oktave + +b.dataset.w, -2, 2); zeichne(); }
    else if (w === 'akkord') { akkord = +b.dataset.w; for (const x of $$('[data-b="akkord"]', el)) x.classList.toggle('an', x === b); }
    else if (w === 'perk') { perk = b.dataset.w; }
    else if (w === 'schuetteln') schuettelnUm();
    else if (w === 'platte') { platte = b.dataset.w; TELLER.ich && TELLER.ich.motorAus(); pos = 0; zeichne(); }
    else if (w === 'cue') { TELLER.ich && TELLER.ich.motorAus(); pos = 0; netzTeller({ stop: 1 }); malTeller(); }
    else if (w === 'mikroLos') { einst.aufArt = b.dataset.w; merkEinst(); if (A.aktiv) recTaste(); else AKTION.aufLos(); }
    else if (w === 'mikroStopp') recTaste();
  });

  // Mehrere Finger gleichzeitig: jeder Pointer hat seine eigene Taste
  function druck(knopf, an, aus) {
    knopf.addEventListener('pointerdown', (e) => { e.preventDefault(); audio(); try { knopf.setPointerCapture(e.pointerId); } catch { /* egal */ } knopf.classList.add('hau'); an(e); });
    const los = (e) => { knopf.classList.remove('hau'); if (aus) aus(e); };
    knopf.addEventListener('pointerup', los); knopf.addEventListener('pointercancel', los);
  }
  // Stärke aus der Stelle im Knopf: oben/mitte kräftig, unten leiser (Handys kennen keinen Anschlag)
  const staerke = (e, k) => { const r = k.getBoundingClientRect(); return clamp(1 - ((e.clientY - r.top) / r.height) * 0.5, 0.45, 1); };

  // ---------- Die Instrumente ----------
  let akkord = 0, perk = 'rassel', platte = 'ahh', pos = 0;

  // Akkorde der Tonleiter: Stufe d → Töne, Name
  function akkordTon(d) {
    const t = leiter(), L = DSP.LEITER[t.modus], st = (i) => L[(d + i) % 7] + 12 * Math.floor((d + i) / 7);
    const r = st(0), terz = st(2) - r, quinte = st(4) - r;
    const name = NOTEN[(t.grund + r) % 12] + (terz === 3 ? (quinte === 6 ? '°' : 'm') : '');
    const tief = 40 + (((t.grund + r - 40) % 12) + 12) % 12; // Grundton zwischen E2 und D#3
    return { name, toene: [tief, tief + quinte, tief + 12, tief + 12 + terz, tief + 12 + quinte, tief + 24] };
  }

  const BRETT = {
    tasten(b) {
      const toene = tastenToene();
      b.innerHTML = `<div class="chips">${KLANG.TOENE.map((t) => `<button data-b="klang" data-w="${t.id}" class="${TASTEN.klang === t.id ? 'an' : ''}">${t.name}</button>`).join('')}${Object.values(S.instrumente).map((i) => `<button data-b="klang" data-w="${i.id}" class="${TASTEN.klang === i.id ? 'an' : ''}">🗣 ${esc(i.name)}</button>`).join('')}
        <button data-b="okt" data-w="-1">− Okt</button><button data-b="okt" data-w="1">＋ Okt</button></div>
        <div class="bt-tasten">${toene.map((m, i) => `<button data-ton="${m}" class="${i === 0 || i === 7 ? 'grund' : ''}"><b>${NOTEN[m % 12]}</b></button>`).join('')}</div>`;
      for (const k of $$('[data-ton]', b)) druck(k, (e) => tonAn(+k.dataset.ton, 'b' + e.pointerId, staerke(e, k)), (e) => tonAus('b' + e.pointerId));
    },

    gitarre(b) {
      const n = DSP.LEITER[leiter().modus].length;
      b.innerHTML = `<div class="bt-akkorde">${Array.from({ length: n }, (_, d) => `<button data-b="akkord" data-w="${d}" class="${akkord === d ? 'an' : ''}">${akkordTon(d).name}</button>`).join('')}</div>
        <div class="bt-saiten" id="saiten">${Array.from({ length: 6 }, (_, i) => `<i style="--d:${1 + (5 - i) * 0.6}px"></i>`).join('')}</div>
        <small class="bt-tipp">Akkord oben antippen, dann mit dem Finger über die Saiten wischen – oder einzelne Saiten zupfen.</small>`;
      saitenFlaeche($('#saiten', b), 6, (i) => akkordTon(akkord).toene[i], 'gitarre');
    },

    bass(b) {
      // 4 Saiten, jede mit zwei Bünden: Stufen 1–8 der Tonleiter in der tiefen Lage
      const t = leiter(), L = [...DSP.LEITER[t.modus], 12], grund = 28 + (((t.grund - 28) % 12) + 12) % 12;
      b.innerHTML = `<div class="bt-bass">${L.map((x, i) => `<button data-ton="${grund + x}" class="${i === 0 || i === 7 ? 'grund' : ''}"><b>${NOTEN[(t.grund + x) % 12]}</b><small>${i + 1}</small></button>`).join('')}</div>
        <small class="bt-tipp">Tippen zupft die Saite. Die 1 ist der Grundton – damit klingt es fast immer gut.</small>`;
      for (const k of $$('[data-ton]', b)) druck(k, (e) => schlag(+k.dataset.ton, staerke(e, k), 'zupfbass'));
    },

    drums(b) {
      const pads = KLANG.SCHLAG.map((p, i) => ({ ...p, i })).filter((p) => p.art === 'trommel');
      b.innerHTML = `<div class="bt-pads">${pads.map((p) => `<button data-n="${p.i}">${p.name}</button>`).join('')}</div>`;
      for (const k of $$('[data-n]', b)) druck(k, (e) => schlag(+k.dataset.n, staerke(e, k), 'drums'));
    },

    perk(b) {
      const liste = KLANG.SCHLAG.map((p, i) => ({ ...p, i })).filter((p) => p.art === 'perk');
      b.innerHTML = `<div class="bt-pads perk">${liste.map((p) => `<button data-n="${p.i}" data-b="perk" data-w="${p.id}" class="${perk === p.id ? 'an' : ''}"><span>${KLANG.PERKUSSION.find((x) => x.id === p.id).zeichen}</span>${p.name}</button>`).join('')}</div>
        <button data-b="schuetteln" class="gross ${SCH.an ? 'an' : ''}" id="schuettelKnopf">📳 ${SCH.an ? 'Schütteln an – schwing das Handy!' : 'Durch Schütteln spielen'}</button>`;
      for (const k of $$('[data-n]', b)) druck(k, (e) => { perk = k.dataset.w; for (const x of $$('[data-n]', b)) x.classList.toggle('an', x === k); schlag(+k.dataset.n, staerke(e, k), 'drums'); });
    },

    scratch(b) {
      const loops = Object.values(S.loops).filter((l) => l.art === 'ton' && QUELLE.has(l.id));
      b.innerHTML = `<div class="chips">${KLANG.PLATTEN.map((p) => `<button data-b="platte" data-w="${p.id}" class="${platte === p.id ? 'an' : ''}">${p.name}</button>`).join('')}${loops.map((l) => `<button data-b="platte" data-w="${l.id}" class="${platte === l.id ? 'an' : ''}">♫ ${esc(l.name)}</button>`).join('')}</div>
        <div class="bt-dj"><canvas id="teller" aria-label="Plattenteller: drehen zum Scratchen"></canvas>
         <div class="bt-fader"><button id="cut">✂<small>Cut</small></button><button data-b="cue">⏮<small>Anfang</small></button></div></div>
        <small class="bt-tipp">Platte mit dem Finger vor und zurück drehen. Loslassen spielt weiter. „Cut“ gedrückt halten schaltet stumm – mit zwei Daumen wie am Mischpult.</small>`;
      tellerBauen($('#teller', b), $('#cut', b));
    },

    mikro(b) {
      const tt = (n) => `${n} ${n === 1 ? 'Takt' : 'Takte'}`;
      const auf = A.aktiv && !A.intern;
      const faktoren = [1, 2, 4].filter((f, i, a) => i === 0 || aufTakte(f) !== aufTakte(a[i - 1]));
      b.innerHTML = auf
        ? `<button data-b="mikroStopp" class="rot bt-riesig">■ Stopp<small>${A.basis ? 'Schleife schließen' : A.ende ? 'nimmt bis zum Ende auf' : 'am Taktende'}</small></button>`
        : `<div class="bt-mikro"><button data-b="mikroLos" data-w="ton" class="rot bt-riesig">🎤 Singen<small>Ton aufnehmen</small></button>
           <button data-b="mikroLos" data-w="summen" class="bt-riesig">🎵 Summen<small>wird zu Noten</small></button></div>
           <div class="wahlen"><span class="leise">Einzählen</span>${[[0, 'Ohne'], [1, '1 Takt'], [2, '2 Takte']].map(([v, n]) => `<button data-a="aufEin" data-w="${v}" class="${einst.einzaehlen === v ? 'an' : ''}">${n}</button>`).join('')}</div>
           <div class="wahlen"><span class="leise">Länge</span>${faktoren.map((f) => `<button data-a="aufLang" data-w="${f}" class="${einst.aufFaktor === f ? 'an' : ''}">${tt(aufTakte(f))}</button>`).join('')}<button data-a="aufLang" data-w="0" class="${!einst.aufFaktor ? 'an' : ''}">Bis Stopp</button></div>`;
    },
  };

  // Saiten: Finger drüberwischen zupft jede überquerte Saite, Antippen zupft eine
  function saitenFlaeche(fl, n, ton, klang) {
    const letzte = new Map();
    const saite = (e) => { const r = fl.getBoundingClientRect(); return clamp(Math.floor(((e.clientY - r.top) / r.height) * n), 0, n - 1); };
    const zupf = (i, v) => { schlag(ton(i), v, klang); const s = fl.children[i]; if (s) { s.classList.remove('schwing'); void s.offsetWidth; s.classList.add('schwing'); } };
    fl.addEventListener('pointerdown', (e) => { e.preventDefault(); audio(); fl.setPointerCapture(e.pointerId); const i = saite(e); letzte.set(e.pointerId, { i, t: performance.now(), y: e.clientY }); zupf(i, 0.8); });
    fl.addEventListener('pointermove', (e) => {
      const l = letzte.get(e.pointerId); if (!l) return;
      const i = saite(e); if (i === l.i) return;
      const jetzt = performance.now(), v = clamp(0.5 + Math.abs(e.clientY - l.y) / Math.max(1, jetzt - l.t) * 0.25, 0.5, 1);
      const schritt = i > l.i ? 1 : -1;
      for (let k = l.i + schritt; k !== i + schritt; k += schritt) zupf(k, v);
      letzte.set(e.pointerId, { i, t: jetzt, y: e.clientY });
    });
    const los = (e) => letzte.delete(e.pointerId);
    fl.addEventListener('pointerup', los); fl.addEventListener('pointercancel', los);
  }

  // ---------- Schütteln (Bewegungssensor) ----------
  const SCH = { an: false, letzt: 0, alt: null };
  function bewegung(e) {
    const a = e.accelerationIncludingGravity || e.acceleration; if (!a || a.x == null) return;
    const neu = [a.x, a.y, a.z];
    if (SCH.alt) {
      const ruck = Math.hypot(neu[0] - SCH.alt[0], neu[1] - SCH.alt[1], neu[2] - SCH.alt[2]), t = performance.now();
      // Ein kräftiger Ruck = ein Schlag (Rassel: auch kleinere Rucke, dicht hintereinander)
      const schwelle = perk === 'rassel' ? 9 : 14, pause = perk === 'rassel' ? 80 : 140;
      if (ruck > schwelle && t - SCH.letzt > pause) {
        SCH.letzt = t;
        const i = KLANG.SCHLAG.findIndex((p) => p.id === perk);
        if (i >= 0) schlag(i, clamp(ruck / 35, 0.4, 1), 'drums');
        const k = $(`[data-w="${perk}"]`, el); if (k) { k.classList.add('hau'); setTimeout(() => k.classList.remove('hau'), 90); }
      }
    }
    SCH.alt = neu;
  }
  async function schuettelnUm() {
    if (SCH.an) { schuettelnAus(); return zeichne(); }
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) {
        const ok = await DeviceMotionEvent.requestPermission(); if (ok !== 'granted') return hinweis('Bewegungssensor nicht erlaubt.');
      }
    } catch { return hinweis('Bewegungssensor geht hier nicht.'); }
    if (!('DeviceMotionEvent' in window)) return hinweis('Dieses Gerät hat keinen Bewegungssensor – einfach tippen.');
    SCH.an = true; SCH.alt = null; window.addEventListener('devicemotion', bewegung);
    hinweis('Schwing das Handy wie eine Rassel. Die Pads gehen weiter.', 3000);
    zeichne();
  }
  function schuettelnAus() { if (!SCH.an) return; SCH.an = false; window.removeEventListener('devicemotion', bewegung); }

  // ---------- Scratch-Teller ----------
  // Ein Teller pro Spieler: „ich“ für dieses Gerät, „g1“ … für Gäste, deren Bewegungen der Gastgeber spielt.
  const TELLER = {};
  const PLATTENPUFFER = new Map(); // Plattenname → { vor, rueck } als AudioBuffer
  function puffer(id) {
    let p = PLATTENPUFFER.get(id);
    if (p && p.schl === (S.loops[id] ? S.loops[id].a + ':' + S.loops[id].b : 'k')) return p;
    let x, sr = DSP.SR;
    if (KLANG.PLATTEN.some((q) => q.id === id)) { sr = ac.sampleRate; x = KLANG.platte(id, sr); }
    else { const l = S.loops[id], q = QUELLE.get(id); if (!l || !q) return null; x = q.slice(Math.floor(l.a * sr), Math.ceil(l.b * sr)); }
    if (!x.length) return null;
    const vor = ac.createBuffer(1, x.length, sr), rueck = ac.createBuffer(1, x.length, sr);
    vor.getChannelData(0).set(x); rueck.getChannelData(0).set(x.slice().reverse());
    p = { vor, rueck, dauer: x.length / sr, schl: S.loops[id] ? S.loops[id].a + ':' + S.loops[id].b : 'k' };
    PLATTENPUFFER.set(id, p);
    return p;
  }
  function neuerTeller() {
    const cut = ac.createGain(); cut.connect(G.kratz);
    let kornT = 0, motor = null;
    return {
      cut(an) { cut.gain.setTargetAtTime(an ? 0 : 1, ac.currentTime, 0.004); },
      // Ein kurzes Stück von a nach b (Sekunden in der Platte) in dt Sekunden: vorwärts oder rückwärts, schneller oder langsamer
      korn(pid, a, b, dt) {
        const p = puffer(pid); if (!p || dt <= 0) return;
        const rate = Math.abs(b - a) / dt; if (rate < 0.04) return;
        const rueck = b < a, off = rueck ? p.dauer - a : a; if (off < 0 || off >= p.dauer) return;
        const jetzt = ac.currentTime; if (kornT < jetzt + 0.005 || kornT > jetzt + 0.08) kornT = jetzt + 0.01;
        const t = kornT, d = dt + 0.012, src = ac.createBufferSource(), g = ac.createGain();
        src.buffer = rueck ? p.rueck : p.vor; src.playbackRate.value = Math.min(rate, 4);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.9, t + 0.004); g.gain.setValueAtTime(0.9, t + d - 0.005); g.gain.linearRampToValueAtTime(0, t + d);
        src.connect(g).connect(cut); src.start(t, off, d * Math.min(rate, 4) + 0.01); src.stop(t + d + 0.02);
        kornT = t + dt;
      },
      motorAn(pid, a) {
        this.motorAus(); const p = puffer(pid); if (!p || a >= p.dauer) return;
        const src = ac.createBufferSource(); src.buffer = p.vor;
        src.playbackRate.setValueAtTime(0.3, ac.currentTime); src.playbackRate.linearRampToValueAtTime(1, ac.currentTime + 0.12); // Anlaufen
        src.connect(cut); src.start(ac.currentTime + 0.005, Math.max(0, a));
        motor = { src, a, t0: ac.currentTime, dauer: p.dauer };
      },
      motorAus() { if (!motor) return null; const m = motor; motor = null; try { m.src.stop(); } catch { /* egal */ } return Math.min(m.dauer, m.a + (ac.currentTime - m.t0)); },
      laeuft() { return motor ? Math.min(motor.dauer, motor.a + (ac.currentTime - motor.t0)) : null; },
    };
  }
  const teller = (k) => TELLER[k] || (TELLER[k] = neuerTeller());
  const hierHoeren = () => !GAST() || einst.tonHier;
  function netzTeller(d) { if (GAST()) runde.sende({ t: 'kr', p: platte, ...d }, 0); }

  let malTeller = () => {};
  function tellerBauen(c, cutKnopf) {
    const UMDREHUNG = 1.8; // Sekunden Platte pro Umdrehung (33 ⅓ U/min)
    const g = c.getContext('2d');
    let winkel = 0, fass = null;
    const mitte = () => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    malTeller = () => {
      const dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, R = Math.min(w, h) / 2 - 4;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, w / 2 * dpr, h / 2 * dpr); g.clearRect(-w, -h, 2 * w, 2 * h);
      g.fillStyle = '#111'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.07)'; for (let r = R * 0.4; r < R; r += 5) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
      g.rotate(winkel);
      g.fillStyle = '#ff4f8b'; g.beginPath(); g.arc(0, 0, R * 0.33, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.fillRect(-2, -R * 0.95, 4, R * 0.55); // Markierung, damit man das Drehen sieht
      g.fillStyle = '#111'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill();
      g.setTransform(1, 0, 0, 1, 0, 0);
    };
    const T0 = () => (audio() ? teller('ich') : { korn() {}, motorAn() {}, motorAus() { return null; }, laeuft() { return null; }, cut() {} }); // Ton erst nach dem ersten Tippen
    const dreh = () => { // Motor läuft: Platte dreht sich sichtbar weiter
      if (!c.isConnected) return;
      const p = T0().laeuft(); if (p != null && !fass) { winkel += ((p - pos) / UMDREHUNG) * Math.PI * 2; pos = p; malTeller(); }
      requestAnimationFrame(dreh);
    };
    c.addEventListener('pointerdown', (e) => {
      e.preventDefault(); audio(); c.setPointerCapture(e.pointerId);
      const p = T0().motorAus(); if (p != null) pos = p;
      netzTeller({ stop: 1 });
      const [mx, my] = mitte();
      fass = { w: Math.atan2(e.clientY - my, e.clientX - mx), t: performance.now() };
    });
    c.addEventListener('pointermove', (e) => {
      if (!fass) return;
      const [mx, my] = mitte(), w = Math.atan2(e.clientY - my, e.clientX - mx), t = performance.now();
      let dw = w - fass.w; if (dw > Math.PI) dw -= 2 * Math.PI; if (dw < -Math.PI) dw += 2 * Math.PI;
      const dt = (t - fass.t) / 1000; if (dt <= 0) return;
      const a = pos, b = Math.max(0, pos + (dw / (2 * Math.PI)) * UMDREHUNG);
      if (hierHoeren()) T0().korn(platte, a, b, dt);
      netzTeller({ a, b, dt });
      pos = b; winkel += dw; fass = { w, t }; malTeller();
    });
    const los = () => {
      if (!fass) return; fass = null;
      if (hierHoeren()) T0().motorAn(platte, pos);
      netzTeller({ motor: 1, a: pos });
    };
    c.addEventListener('pointerup', los); c.addEventListener('pointercancel', los);
    const cut = (an) => (e) => { e.preventDefault(); cutKnopf.classList.toggle('hau', an); if (hierHoeren()) T0().cut(an); netzTeller({ cut: an ? 1 : 0 }); };
    cutKnopf.addEventListener('pointerdown', cut(true)); cutKnopf.addEventListener('pointerup', cut(false)); cutKnopf.addEventListener('pointercancel', cut(false));
    requestAnimationFrame(() => { malTeller(); dreh(); });
  }
  // Scratch aufnehmen: der Gastgeber schneidet den Teller-Ausgang im Takt mit (wie eine Mikrofon-Aufnahme)
  function kratzRec() {
    if (GAST()) { runde.sende({ t: 'krRec' }, 0); return hinweis('Der Gastgeber nimmt deinen Scratch im Takt auf.'); }
    if (A.aktiv) { if (A.intern) aufnahmeStopp(); return; }
    if (istLeer()) return hinweis('Erst einen Loop aufnehmen – Scratch kommt obendrauf.');
    aufnahme(G.kratz);
  }
  // Vom Gast: Bewegungen seines Tellers hier hörbar machen
  function netz(d, von) {
    if (!audio()) return;
    if (d.t === 'krRec') return kratzRec();
    const t = teller('g' + von);
    if (d.stop) t.motorAus();
    else if (d.motor) t.motorAn(d.p, +d.a || 0);
    else if (d.cut != null) t.cut(!!d.cut);
    else t.korn(d.p, +d.a, +d.b, +d.dt);
  }

  // Gast kommt dazu: einmal fragen, was sein Gerät sein soll
  let gefragt = false;
  function vielleichtFragen() { if (!gefragt && NETZ && GAST()) { gefragt = true; setTimeout(rollenBlatt, 600); } }

  return { zeige, zu, neu, auf: offen, rollenBlatt, rolle, netz, vielleichtFragen, zeichen: (r) => (ROLLEN[r] || ROLLEN.studio).zeichen, ROLLEN };
})();
window.BUEHNE = BUEHNE;
AKTION.rolle = (b) => BUEHNE.rolle(b.dataset.w);
// Bildschirm-Gerät: kleiner Knopf zurück ins Studio
{
  const b = document.createElement('button'); b.id = 'bsZurueck'; b.textContent = '✕ Bildschirm';
  b.onclick = () => BUEHNE.rolle('studio'); document.body.appendChild(b);
}
