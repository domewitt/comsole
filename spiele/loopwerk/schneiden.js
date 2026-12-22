/* Loopwerk: Loops aus einem Song schneiden. Datei oder Mitschnitt → Takt und Akkorde hören → in vier Spuren trennen →
   Takte antippen → als Loop auf die Bühne. Alles bleibt auf dem Gerät. */
'use strict';
const SPUREN4 = [{ s: 3, name: 'Gesang' }, { s: 2, name: 'Begleitung', band: 'tasten' }, { s: 1, name: 'Bass', band: 'bass' }, { s: 0, name: 'Schlagzeug', band: 'drums' }];
const kurz = (t) => { t = String(t || 'Song').replace(/\s*[([].*?[)\]]\s*/g, ' ').trim(); return t.length > 20 ? t.slice(0, 19).trim() + '…' : t || 'Song'; };
const Schneiden = {
  lied: null, spuren: null, mix: null, wahl: new Set([3]), von: 0, lang: 4, arbeit: null, status: '', anteil: null, vor: null,
  liste: () => lies('lieder', []),
  merkListe(l) { schreib('lieder', l); },
  /* ---------- Hinein: Datei ---------- */
  async datei(d) {
    if (!d) return; audio(); melde('Öffnet ' + d.name + ' …'); let b;
    try { b = await new OfflineAudioContext(2, 1, SR).decodeAudioData(await d.arrayBuffer()); } catch { return melde('Diese Datei kann der Browser nicht lesen. MP3, M4A und WAV gehen.', 4500); }
    if (b.duration > 720) return melde('Das ist zu lang, höchstens 12 Minuten.'); if (b.duration < 0.8) return melde('Das ist zu kurz.'); const l = b.getChannelData(0), r = b.numberOfChannels > 1 ? b.getChannelData(1) : l, titel = d.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
    if (b.duration < 15) return this.ganz(l, r, titel); if (this.arbeit) return melde('Ein Song wird gerade noch zerlegt.'); return this.neu(l, r, titel);
  },
  // Kurze Datei: Das ist schon ein Loop
  async ganz(l, r, titel) {
    if (GAST) return melde('Kurze Loops legt der Gastgeber dazu.'); zeigeSeite('s-buehne'); melde('Hört den Takt …'); const dauer = l.length / SR, leer = !tonLoops().length; let { takte, bpm } = basisTakt(await pulsVon(mono(l, r)), dauer), n = takte * S.art;
    if (leer) { setzePfad(['bpm'], klemme(Math.round(bpm * 100) / 100, 50, 200)); if (NETZ) runde.sende({ t: 'stand', S }); } else n = Math.max(1, Math.round(n * naechstesMal(bpm)));
    const rand = Math.round(0.3 * SR), mitRand = (x) => { const y = new Float32Array(x.length + 2 * rand); y.set(x, rand); y.set(x.subarray(0, Math.min(rand, x.length)), rand + x.length); return zuInt(y); }; const L = neuerLoop({ art: 'ton', name: kurz(titel), n, schl: gleichmaessig(0.3, 0.3 + dauer, n) }, { sr: SR, l: mitRand(l), r: r === l ? null : mitRand(r) }); await hoereLoop(L.id); if (!Spieler.laeuft && !GAST) Spieler.los();
  },
  async neu(l, r, titel) { const s = { id: neueId(), titel, dauer: Math.round(l.length / SR) }; this.vorStopp(); Object.assign(this, { lied: s, spuren: null, mix: [zuInt(l), r === l ? null : zuInt(r)], von: 0, wahl: new Set(['mix']) }); zeigeSeite('s-schneiden'); this.zeichne(); await this.lauf(s, l, r); },
  zeige(t, a) { this.status = t; this.anteil = a ?? null; this.zeichneArbeit(); zeichneBald(); },
  auftrag(d, sag) { return new Promise((ok, nein) => { const a = new Worker('hintergrund.js' + location.search), ende = (f, x) => { a.terminate(); f(x); }; a.onmessage = ({ data: x }) => { if (x.ohneGpu && 'gpu' in navigator) return ende(nein, new Error('nur vorn')); if (x.melde) sag(...x.melde); else if (x.fehler) ende(nein, new Error(x.fehler)); else if (x.fertig) ende(ok, x.fertig); }; a.onerror = (e) => ende(nein, new Error(e.message || 'Arbeiter')); a.postMessage(d); }); },
  prozent: (x) => { const m = /(\d+)\s*(?:\/\s*(\d+)|%)/.exec(x || ''); return m ? (m[2] ? m[1] / m[2] : m[1] / 100) : null; },
  async lauf(s, l, r) {
    this.arbeit = s; this.fehler = null;
    try {
      if (!s.g) {
        this.zeige('lädt das Gehör', null); const { T, A } = await Gehoer.mit(async (m) => { const x = mono(l, r); this.zeige('hört den Takt', 0); const T = await Takt.analysiere(x, m.takt, (y) => this.zeige('hört den Takt', this.prozent(y))); this.zeige('hört die Akkorde', 0); return { T, A: await Akkord.analysiere(x, m.akkord, (y) => this.zeige('hört die Akkorde', this.prozent(y))) }; });
        if (T.beats.length < 12) throw new Error('keine Takte'); const R = Geruest.raster(T); if (R.laengen.length < 3) throw new Error('keine Takte'); const a = Geruest.akkorde(A, R.zeiten, R.laengen), z = R.zeiten;
        s.g = { takte: a.takte.map(({ c, p, n }) => ({ c, p, ...(n ? { n } : {}) })), tonart: zuNeu(a.tonart), zeiten: z, art: R.art, bpm: Math.round(600 * R.laengen.reduce((x, y) => x + y, 0) / (z[z.length - 1] - z[0])) / 10 };
        s.laut = { mix: this.lautJe(l, r, z) }; await DB.leg('lieder', s.id, { ...s, mix: this.lied === s ? this.mix : [zuInt(l), zuInt(r)] }).then(() => this.merkListe([{ id: s.id, titel: s.titel, dauer: s.dauer }, ...this.liste().filter((x) => x.id !== s.id)].slice(0, 20))).catch((e) => console.warn('Song nicht abgelegt', e)); if (this.lied === s) this.zeichne();
      }
      const sag = (t) => this.zeige(t.startsWith('lädt') ? 'lädt den Trenner (einmalig 90 MB)' : 'trennt die Spuren', this.prozent(t)); const st = await this.auftrag({ trenne: [l, r] }, sag).catch((e) => { if (e.message !== 'nur vorn') throw e; return Trenner.trenne(l, r, sag); });
      const spuren = st.map((p) => p.map(zuInt)); st.forEach((p, i) => { s.laut[i] = this.lautJe(p[0], p[1], s.g.zeiten); }); const oben = Math.max(...[0, 1, 2, 3].map((i) => Math.max(...s.laut[i]))); s.da = [0, 1, 2, 3].map((i) => Math.max(...s.laut[i]) > 0.06 * oben);
      const x = await DB.hol('lieder', s.id); if (x) await DB.leg('lieder', s.id, { ...x, ...s }).catch(() => {}); await this.legeSpuren(s.id, spuren);
      if (this.lied === s) { this.spuren = spuren; this.wahl = new Set([s.da[3] ? 3 : 2]); if (!this.beruehrt) this.von = this.beste(3); this.vorNeu(); this.zeichne(); melde('Getrennt. Wähl eine Spur und tippe auf den Takt, bei dem dein Loop anfängt.', 4500); } else melde(`„${kurz(s.titel)}“ ist zerlegt.`);
    } catch (e) { console.warn('Zerlegen', e); this.fehler = { 'kein Modell': 'Der Trenner ist nicht erreichbar.', offline: 'Zum Trennen braucht Loopwerk einmal Internet.', 'Modell kaputt': 'Der Trenner kam kaputt an.', 'keine Takte': 'Da war kein klarer Takt zu hören.' }[e.message] || 'Das Zerlegen hat nicht geklappt.'; if (s.g) this.fehler += ' Aus dem ganzen Song kannst du trotzdem schneiden.'; }
    finally { this.arbeit = null; this.zeige('', null); if (this.lied === s) this.zeichne(); }
  },
  async legeSpuren(id, x) { try { const da = (await DB.namen('spuren')).filter((k) => k !== id), ord = this.liste().map((y) => y.id); da.sort((a, b) => ord.indexOf(b) - ord.indexOf(a)); while (da.length >= 4) await DB.weg('spuren', da.shift()); await DB.leg('spuren', id, x); } catch (e) { console.warn('Spuren nicht abgelegt', e); } },
  lautJe(l, r, z) { const n = (z.length - 1) / 4, aus = []; for (let t = 0; t < n; t++) { let q = 0, k = 0; for (let i = Math.max(0, Math.round(z[t * 4] * SR)), e = Math.min(l.length, Math.round(z[t * 4 + 4] * SR)); i < e; i += 5) { q += (l[i] * l[i] + r[i] * r[i]) / 2; k++; } aus.push(Math.round(Math.sqrt(q / (k || 1)) * 1e4) / 1e4); } return aus; },
  // Wo lohnt sich ein Loop? Die lauteste Stelle, die auf einem Vierer-Raster ab dem ersten Teil liegt
  beste(s) { const l = this.lied.laut?.[s] || this.lied.laut?.mix || [], T = Geruest.teile({ ...this.lied.g, takte: this.lied.g.takte }, l.map((x) => [x, x])); let best = [0, -1]; for (const t of T) for (let a = t.von; a + 4 <= t.bis; a += 4) { const w = Math.min(...l.slice(a, a + 4)) + 0.5 * l.slice(a, a + 4).reduce((x, y) => x + y, 0) / 4; if (w > best[1]) best = [a, w]; } return best[0]; },
  async oeffne(id) {
    const s = await DB.hol('lieder', id); if (!s) { this.merkListe(this.liste().filter((x) => x.id !== id)); this.zeichne(); return melde('Dieser Song liegt nicht mehr auf dem Gerät.'); } const mix = s.mix; delete s.mix; if (this.arbeit?.id === id) { this.lied = this.arbeit; this.mix = mix; return this.zeichne(); }
    Object.assign(this, { lied: s, mix, spuren: await DB.hol('spuren', id), von: 0, beruehrt: false }); this.wahl = new Set([this.spuren ? (s.da?.[3] ? 3 : 2) : 'mix']); if (s.laut) this.von = this.beste(this.spuren ? 3 : 'mix'); this.zeichne(); if (!this.spuren && !this.arbeit) this.lauf(s, zuKomma(mix[0]), zuKomma(mix[1] || mix[0]));
  },
  async loesche(id) { if (this.arbeit?.id === id) return melde('Der wird gerade noch zerlegt.'); this.merkListe(this.liste().filter((x) => x.id !== id)); await DB.weg('lieder', id); await DB.weg('spuren', id); this.zeichne(); },
  /* ---------- Schneiden ---------- */
  ton(s) { return s === 'mix' ? this.mix : this.spuren?.[s]; },
  grenzen() { const g = this.lied.g, n = g.takte.length, von = klemme(this.von, 0, n - 1), lang = Math.min(this.lang, n - von); return { von, lang, a: g.zeiten[von * 4], b: g.zeiten[(von + lang) * 4] }; },
  schnitt(s, a, b) { const t = this.ton(s); if (!t) return null; const i = Math.round(a * SR), n = Math.round((b - a) * SR), f = (x) => { const y = new Int16Array(n); for (let k = Math.max(0, -i); k < n && i + k < x.length; k++) y[k] = x[i + k]; return y; }; return { sr: SR, l: f(t[0]), r: t[1] ? f(t[1]) : null }; },
  vorhoeren() { if (this.vor) return this.vorStopp(); if (!this.lied?.g) return; audio(); Spieler.halt(); this.vorStart(); },
  vorStart() {
    const { a, b } = this.grenzen(), n = Math.round((b - a) * SR), buf = ac.createBuffer(2, n, SR), P = [buf.getChannelData(0), buf.getChannelData(1)]; let laut = 0; for (const s of this.wahl) { const q = this.schnitt(s, a, b); if (!q) continue; [q.l, q.r || q.l].forEach((x, c) => { for (let i = 0; i < n; i++) P[c][i] += x[i] / 32768; }); } laut = klangpegel(P[0], P[1]);
    for (const p of P) for (let i = 0; i < 200 && i < n; i++) { p[i] *= i / 200; p[n - 1 - i] *= i / 200; } const src = ac.createBufferSource(), g = ac.createGain(); g.gain.value = klemme(0.16 / Math.max(1e-3, laut), 0.2, 6); src.buffer = buf; src.loop = true; src.connect(g).connect(meister); src.start(ac.currentTime + 0.03); this.vor = { src, t: ac.currentTime + 0.03, dauer: b - a }; this.zeichneKnoepfe();
  },
  vorStopp() { if (!this.vor) return; try { this.vor.src.stop(); } catch { /* schon aus */ } this.vor = null; this.zeichneKnoepfe(); },
  vorNeu() { if (this.vor) { this.vorStopp(); this.vorStart(); } },
  // Die gewählten Takte jeder gewählten Spur als Loop übernehmen
  nimm() {
    const s = this.lied, g = s.g; if (!g || !this.wahl.size) return; if (GAST && !Zusammen.da) return; this.vorStopp(); const { von, lang } = this.grenzen(), B = g.art === 3 ? 3 : 4, t = [], akk = [], leer = !tonLoops().length;
    for (let k = von; k < von + lang; k++) for (let b = 0; b < Geruest.taktSchritte(g.takte[k]) / 4; b++) { t.push(g.zeiten[k * 4 + b]); akk.push(Geruest.akkordBei(g, k * 16 + b * 4)); } t.push(g.zeiten[(von + lang) * 4]);
    let bpm = (t.length - 1) * 60 / (t[t.length - 1] - t[0]), mal = 1; merke();
    if (leer) { while (bpm > 190) { bpm /= 2; mal /= 2; } while (bpm < 55) { bpm *= 2; mal *= 2; } setzePfad(['bpm'], Math.round(bpm * 100) / 100); setzePfad(['art'], B); if (!loopListe().some((l) => l.tonart)) setzePfad(['tonart'], g.tonart); } else mal = naechstesMal(bpm);
    let z = t, ak = akk; if (mal === 2) { z = t.flatMap((x, i) => (i + 1 < t.length ? [x, (x + t[i + 1]) / 2] : [x])); ak = akk.flatMap((x) => [x, x]); } else if (mal === 0.5) { if ((t.length - 1) % 2) z = [...t, 2 * t[t.length - 1] - t[t.length - 2]]; ak = akk.filter((_, i) => i % 2 === 0); z = z.filter((_, i) => i % 2 === 0); }
    const a = Math.max(0, z[0] - 0.3), n = z.length - 1, T = teilHier(), takte = Math.ceil(n / S.art); if (T.takte < takte || leer && T.takte % takte) setzePfad(['teile', T.id, 'takte'], klemme(Math.ceil(T.takte / takte) * takte, 1, 32)); if (NETZ) runde.sende({ t: 'stand', S });
    const namen = []; for (const w of SPUREN4.map((x) => x.s).concat('mix')) if (this.wahl.has(w)) {
      const q = this.schnitt(w, a, z[n] + 0.3), sp = SPUREN4.find((x) => x.s === w), l = { art: 'ton', name: `${sp ? sp.name : 'Song'} · ${kurz(s.titel)}`, n, schl: z.map((x) => Math.round((x - a) * 1e4) / 1e4), trommel: w === 0, stimme: w === 3 }; if (w !== 0) { l.tonart = g.tonart; l.akk = ak; } if (!l.trommel) delete l.trommel;
      // Was als echter Loop kommt, spielt die Band nicht doppelt
      for (const b of w === 'mix' ? ['drums', 'bass', 'tasten'] : sp.band ? [sp.band] : []) for (const id of leer ? Object.keys(S.teile) : [T.id]) { setzePfad(['teile', id, 'band', b], 0); if (NETZ) runde.sende({ t: 'set', p: ['teile', id, 'band', b], v: 0 }); }
      neuerLoop(l, q); SPUR.pop(); namen.push(sp ? sp.name : 'Der Ausschnitt');
    }
    zeigeSeite('s-buehne'); if (!Spieler.laeuft && !GAST) Spieler.los(); melde(`${namen.join(', ').replace(/, ([^,]*)$/, ' und $1')} ${namen.length > 1 ? 'liegen' : 'liegt'} auf der Bühne.`);
  },
  /* ---------- Bild ---------- */
  auf() { zeigeSeite('s-schneiden'); this.zeichne(); },
  zu() { this.vorStopp(); if (Mitschnitt.an) Mitschnitt.stopp(); if (this.lied) { this.lied = null; this.spuren = this.mix = null; this.beruehrt = false; return this.zeichne(); } zeigeSeite('s-buehne'); },
  zeichneArbeit() { const a = $('#sn-arbeit'); a.hidden = !(this.arbeit && this.arbeit === this.lied) && !this.fehler; a.textContent = this.fehler && !this.arbeit ? this.fehler : this.status ? this.status[0].toUpperCase() + this.status.slice(1) + (this.anteil !== null ? ` ${Math.round(this.anteil * 100)} %` : ' …') : ''; a.style.setProperty('--p', this.anteil ?? 0); },
  zeichne() {
    if (seite !== 's-schneiden') return; const s = this.lied; $('#sn-titel').textContent = s ? s.titel : 'Aus einem Song'; $('#sn-wahl').hidden = !!s || Mitschnitt.an; $('#sn-mit').hidden = !Mitschnitt.an; $('#sn-lied').hidden = !s; this.zeichneArbeit();
    if (!s) { const L = $('#sn-liste'), l = this.liste(); L.replaceChildren(...l.map((x) => { const z = el('div', 'zeile'); z.append(knopf(x.titel, () => this.oeffne(x.id), 'breit'), knopf('Löschen', () => this.loesche(x.id), 'still')); return z; })); $('#sn-zuletzt').hidden = !l.length; $('#sn-tab').hidden = !kannTab; return; }
    const g = s.g, sp = $('#sn-spuren'); $('#sn-werte').textContent = g ? `${Math.round(g.bpm)} BPM · ${tonName(g.tonart)}${g.art === 3 ? ' · 3/4' : ''}` : ''; sp.replaceChildren();
    if (this.spuren) for (const x of SPUREN4) { const b = knopf(x.name, () => { this.wahl.delete('mix'); if (this.wahl.has(x.s) && this.wahl.size > 1) this.wahl.delete(x.s); else this.wahl.add(x.s); this.vorNeu(); this.zeichne(); }, this.wahl.has(x.s) ? 'an' : ''); b.disabled = !s.da?.[x.s]; sp.append(b); }
    sp.append(knopf('Alles', () => { this.wahl = new Set(['mix']); this.vorNeu(); this.zeichne(); }, this.wahl.has('mix') ? 'an' : '')); const G = $('#sn-takte'); if (!g) { G.replaceChildren(); return this.zeichneKnoepfe(); }
    const laut = g.takte.map((_, t) => Math.hypot(...[...this.wahl].map((w) => s.laut?.[w]?.[t] || 0))), hoch = Math.max(...laut, 1e-4), { von, lang } = this.grenzen(); let letzter = null;
    G.replaceChildren(...g.takte.map((tk, t) => { const a = Geruest.akkordBei(g, t * 16), n = a ? NOTEN[a.r] + (a.m ? 'm' : '') : '', b = knopf('', () => { this.von = t; this.beruehrt = true; this.vorNeu(); this.zeichne(); }, t >= von && t < von + lang ? 'an' : ''); b.style.setProperty('--h', Math.round(100 * Math.sqrt(laut[t] / hoch)) + '%'); b.append(el('small', '', t + 1), el('b', '', n === letzter ? '' : n)); b.setAttribute('aria-label', `Takt ${t + 1} ${n}`); letzter = n; return b; }));
    if (!this.beruehrt || !this.gezeigt || this.gezeigt !== s.id) { this.gezeigt = s.id; G.children[von]?.scrollIntoView({ block: 'center' }); } this.zeichneKnoepfe();
  },
  zeichneKnoepfe() { const g = this.lied?.g; $('#sn-laengen').replaceChildren(...[1, 2, 4, 8].map((n) => knopf(takteText(n), () => { this.lang = n; this.vorNeu(); this.zeichne(); }, this.lang === n ? 'an' : ''))); $('#sn-hoeren').textContent = this.vor ? 'Stopp' : 'Anhören'; $('#sn-hoeren').disabled = $('#sn-nimm').disabled = !g; $('#sn-nimm').textContent = this.wahl.size > 1 ? `${this.wahl.size} Loops nehmen` : 'Als Loop nehmen'; },
  bild() { if (seite !== 's-schneiden' || !this.vor || !this.lied?.g) return; const { von, lang } = this.grenzen(), z = this.lied.g.zeiten, t = z[von * 4] + (((Hoerzeit.jetzt() - this.vor.t) % this.vor.dauer) + this.vor.dauer) % this.vor.dauer; let k = von; while (k + 1 < von + lang && z[(k + 1) * 4] <= t) k++; const G = $('#sn-takte').children; if (this.klingt !== k) { G[this.klingt]?.classList.remove('jetzt'); this.klingt = k; } G[k]?.classList.add('jetzt'); },
};
// Halb oder doppelt zählen, damit sich der Loop möglichst wenig dehnen muss
const naechstesMal = (bpm) => [1, 2, 0.5].reduce((a, m) => (Math.abs(Math.log2(S.bpm / (bpm * m))) + (m === 1 ? 0 : 0.1) < Math.abs(Math.log2(S.bpm / (bpm * a))) + (a === 1 ? 0 : 0.1) ? m : a), 1);

/* ---------- Mitschneiden: der Ton eines Tabs oder das Mikrofon ---------- */
const kannTab = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches;
const Mitschnitt = {
  an: false,
  async start(art) {
    if (this.an) return; if (Schneiden.arbeit) return melde('Ein Song wird gerade noch gehört.'); const a = audio(), roh = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }; Spieler.halt();
    try { this.strom = art === 'tab' ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: roh, systemAudio: 'include' }) : await navigator.mediaDevices.getUserMedia({ audio: roh }); } catch { return melde(art === 'tab' ? 'Ohne Freigabe hört Loopwerk nichts. Probier eine Audiodatei.' : 'Kein Mikrofon erlaubt.'); }
    if (!this.strom.getAudioTracks().length) { this.strom.getTracks().forEach((t) => t.stop()); return melde('Da kam kein Ton mit. Nochmal starten und „Tab-Audio teilen“ anhaken.', 4500); } this.strom.getAudioTracks()[0].onended = () => this.an && this.fertig();
    const ein = a.createMediaStreamSource(this.strom), proz = a.createScriptProcessor(4096, 2, 1), still = a.createGain(); still.gain.value = 0; Object.assign(this, { l: [], r: [], n: 0, art }); proz.onaudioprocess = (e) => { const b = e.inputBuffer; this.l.push(zuInt(b.getChannelData(0))); this.r.push(zuInt(b.getChannelData(b.numberOfChannels > 1 ? 1 : 0))); this.n += b.length; $('#sn-zeit').textContent = Math.floor(this.n / ac.sampleRate / 60) + ':' + String(Math.floor(this.n / ac.sampleRate % 60)).padStart(2, '0'); if (this.n > 720 * ac.sampleRate) this.fertig(); };
    ein.connect(proz).connect(still).connect(a.destination); this.knoten = { ein, proz }; this.an = true; $('#sn-zeit').textContent = '0:00'; Schneiden.zeichne();
  },
  stopp() { this.an = false; if (this.knoten) { this.knoten.proz.onaudioprocess = null; this.knoten.ein.disconnect(); this.knoten.proz.disconnect(); this.knoten = null; } this.strom?.getTracks().forEach((t) => t.stop()); this.strom = null; Schneiden.zeichne(); },
  async fertig() {
    if (!this.an) return; const { l, r, n } = this, sr = ac.sampleRate; this.stopp(); this.l = this.r = null; if (n < 15 * sr) return melde('Das war zu kurz, mindestens 15 Sekunden.'); const ganz = (t) => { const y = new Int16Array(n); let o = 0; for (const x of t) { y.set(x, o); o += x.length; } return zuKomma(y); }; let L = ganz(l), R = ganz(r); if (spitze(L) < 0.002 && spitze(R) < 0.002) return melde('Da war nur Stille.');
    if (sr !== SR) { const b = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: sr }); b.copyToChannel(L, 0); b.copyToChannel(R, 1); const o = new OfflineAudioContext(2, Math.ceil(n * SR / sr), SR), q = o.createBufferSource(); q.buffer = b; q.connect(o.destination); q.start(); const x = await o.startRendering(); L = x.getChannelData(0); R = x.getChannelData(1); } return Schneiden.neu(L, R, 'Mitschnitt ' + new Date().toLocaleDateString('de-DE'));
  },
};
