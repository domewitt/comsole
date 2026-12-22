/* Loopwerk: Spielen. Das Gerät wird ein Instrument, alle Töne passen zur Tonart. Was man aufnimmt, wird ein Loop aus Noten. */
'use strict';
const Spielen = {
  art: null, klang: { tasten: 'melodie/klavier', bass: 'bass/bassfinger', gitarre: 'tasten/akustik', drums: 'drums' }, okt: 0, akkord: -1, noten: [], an: new Map(),
  ARTEN: { tasten: 'Tasten', bass: 'Bass', gitarre: 'Gitarre', drums: 'Schlagzeug' },
  TASTEN: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'q', 'w', 'e', 'r', 't', 'z', 'u', 'i'],
  leiter() { const T = S.tonart || { r: 0, moll: false }; return { T, L: DSP.LEITER[T.moll ? 'moll' : 'dur'] }; },
  stufe(i, tief) { const { T, L } = this.leiter(), basis = tief + mod12(T.r - tief); return basis + L[i % 7] + 12 * Math.floor(i / 7); },
  instrName() { const [s, i] = this.klang[this.art].split('/'); return i ? Klaenge.INSTRUMENTE[s].find((x) => x[0] === i)?.[1] || i : ''; },
  auf(art) { this.art = art || this.art || 'tasten'; audio(); Klaenge.bereite(instrVon(this.klang[this.art])).catch(() => {}); zeigeSeite('s-spielen'); this.zeichne(); Zusammen.rolle(this.ARTEN[this.art]); },
  zu() { if (Aufnahme.an === 'noten') Aufnahme.stopp(); for (const k of this.an.keys()) this.los(k); this.schuettelAus(); this.art_ = this.art; Zusammen.rolle(null); zeigeSeite('s-buehne'); },
  zeit: () => (GAST && !Spieler.laeuft ? ac.currentTime : Hoerzeit.jetzt()),
  /* Töne */
  schlag(key, m, v, dauer = null) {
    const klang = this.klang[this.art]; audio(); if (!GAST || einst.tonHier) Stimmen.spiele(key, klang, m, v, dauer); if (GAST) Zusammen.sag({ t: 'ton', an: 1, k: key, m, v, klang, d: dauer });
    this.an.set(key, { m, v, t: this.zeit(), dauer }); if (dauer !== null) this.los(key, dauer);
  },
  los(key, dauer = null) { const x = this.an.get(key); if (!x) return; this.an.delete(key); if (dauer === null) { if (!GAST || einst.tonHier) Stimmen.aus(key); if (GAST) Zusammen.sag({ t: 'ton', an: 0, k: key }); } if (Aufnahme.an === 'noten') this.noten.push([x.t, dauer ?? Math.max(0.06, this.zeit() - x.t), x.m, Math.round(x.v * 100) / 100]); },
  /* Aufnehmen */
  async nimmAuf() { if (Aufnahme.an === 'noten') return Aufnahme.stopp(); if (Aufnahme.an) return; if (GAST && !Zusammen.lief()) return melde('Der Gastgeber muss erst abspielen.'); this.noten = []; await Aufnahme.imTakt('noten'); this.zeichneFuss(); },
  verwirf() { this.noten = []; this.zeichneFuss(); },
  fertig() {
    const { von, bis, x } = Aufnahme, st = Aufnahme.st(), takte = Math.round((bis - von) / st), s16 = 15 / S.bpm, L = takte * S.art * 4, drums = this.art === 'drums'; for (const k of [...this.an.keys()]) this.los(k); Aufnahme.an = null; Aufnahme.klick = false;
    const noten = this.noten.map(([t, d, m, v]) => [Math.round((t - von) / s16 * 100) / 100, Math.round(Math.max(0.5, d / s16) * 100) / 100, m, v]).filter(([s]) => s > -0.7 && s < L - 0.3).map(([s, ...r]) => [Math.max(0, s), ...r]); this.noten = []; Spieler.neu(); this.zeichneFuss();
    if (!noten.length) return melde('Nichts gespielt, also auch kein Loop.'); const mitBand = Spieler.laeuft && S.stil && (teilHier().band.bass || teilHier().band.tasten) || fuehrer(teilHier()), T = drums ? null : S.tonart || { r: 0, moll: false };
    const l = { art: 'noten', name: naechsterName(this.ARTEN[this.art]), klang: this.klang[this.art], noten, n: takte * S.art, q: 1, ph: phase(x.b, takte) }; if (T) l.tonart = T; if (!drums && !mitBand) l.akk = harmonisiere(noten, T, l.n); if (T && !S.tonart) setzePfad(['tonart'], T); neuerLoop(l); melde(`${l.name} läuft jetzt als Loop mit.`);
  },
  /* Bild */
  zeichne() {
    const k = $('#sp-arten'); k.replaceChildren(...Object.entries(this.ARTEN).map(([a, n]) => knopf(n, () => { for (const x of this.an.keys()) this.los(x); this.auf(a); }, a === this.art ? 'an' : '')));
    const w = $('#sp-wahl'); w.replaceChildren(); if (this.art !== 'drums') w.append(knopf('Klang: ' + this.instrName(), () => this.waehle())); if (this.art === 'tasten' || this.art === 'bass') w.append(knopf('Tiefer', () => { this.okt = Math.max(-2, this.okt - 1); this.brett(); }), knopf('Höher', () => { this.okt = Math.min(2, this.okt + 1); this.brett(); }));
    if (this.art === 'drums' && 'DeviceMotionEvent' in window && matchMedia('(pointer: coarse)').matches) w.append(knopf(this.ruck ? 'Schütteln an' : 'Mit Schütteln spielen', () => this.schuetteln(), this.ruck ? 'an' : '')); this.brett(); this.zeichneFuss();
  },
  brett() {
    const b = $('#sp-brett'), a = this.art; b.className = 'b-' + a; b.replaceChildren();
    if (a === 'tasten') { const feld = (i) => this.taste(b, this.stufe(i, 60 + 12 * this.okt), i % 7 === 0); for (let i = 7; i < 15; i++) feld(i); for (let i = 0; i < 8; i++) feld(i); }
    else if (a === 'bass') for (let i = 0; i < 8; i++) this.taste(b, this.stufe(i, 28 + 12 * this.okt), i % 7 === 0);
    else if (a === 'gitarre') this.gitarre(b);
    else KLANG.SCHLAG.forEach((p, i) => { if (p.art === 'dj') return; const x = knopf(p.name, null, p.art === 'perk' ? 'klein' : ''); x.dataset.m = i; this.druck(x, (v) => { this.letzte = i; this.schlag('d' + i, i, v, 0.3); }); b.append(x); });
  },
  taste(b, m, grund) { const x = knopf(NOTEN[mod12(m)], null, grund ? 'grund' : ''); x.dataset.m = m; this.druck(x, (v, id) => this.schlag('f' + id, m, v), (id) => this.los('f' + id)); b.append(x); },
  // Mehrere Finger zugleich; oben im Feld kräftig, unten leiser (Handys kennen keinen Anschlag)
  druck(x, an, aus) { x.addEventListener('pointerdown', (e) => { e.preventDefault(); try { x.setPointerCapture(e.pointerId); } catch { /* egal */ } const r = x.getBoundingClientRect(); x.classList.add('hau'); an(klemme(1 - (e.clientY - r.top) / r.height * 0.45, 0.5, 1), e.pointerId); }); for (const t of ['pointerup', 'pointercancel']) x.addEventListener(t, (e) => { x.classList.remove('hau'); aus?.(e.pointerId); }); x.onclick = (e) => { if (e.detail === 0) { an(0.85, 'k'); if (aus) setTimeout(() => aus('k'), 260); } }; },
  jetztAkkord() { const p = Spieler.jetzt() || Zusammen.pos(); if (!p) return akkordeVon(teilHier())[0]; const t = S.teile[p.x?.id || p.id] || teilHier(); return akkordeVon(t)[(p.b * S.art + Math.floor(p.im * S.art)) % (t.takte * S.art)]; },
  gitarre(b) {
    const { T, L } = this.leiter(), wahl = el('div', 'akkordwahl'), S6 = el('div', 'saiten'), alle = [['Band', null], ...L.map((x, d) => { const t = (L[(d + 2) % 7] - x + 12) % 12, q = (L[(d + 4) % 7] - x + 12) % 12, r = mod12(T.r + x); return q === 7 && [NOTEN[r] + (t === 3 ? 'm' : ''), { r, m: t === 3 }]; }).filter(Boolean)];   // ohne den verminderten
    alle.forEach(([n, a], i) => wahl.append(knopf(n, (e) => { this.akkord = i - 1; $$('button', wahl).forEach((x) => x.classList.toggle('an', x === e.currentTarget)); }, i - 1 === this.akkord ? 'an' : ''))); for (let i = 0; i < 6; i++) { const s = el('i'); s.style.setProperty('--d', 1 + (5 - i) * 0.6 + 'px'); S6.append(s); } b.append(wahl, S6);
    const griff = () => { const a = (this.akkord >= 0 ? alle[this.akkord + 1][1] : this.jetztAkkord()) || { r: T.r, m: T.moll }, t = 40 + mod12(a.r - 4), z = a.m ? 3 : 4; return [t, t + 7, t + 12, t + 12 + z, t + 19, t + 24]; }, wo = (e) => { const r = S6.getBoundingClientRect(); return klemme(Math.floor((e.clientY - r.top) / r.height * 6), 0, 5); }, finger = new Map();
    const zupf = (i, v) => { this.schlag('s' + i, griff()[i], v, 1.6); const s = S6.children[i]; s.classList.remove('schwing'); void s.offsetWidth; s.classList.add('schwing'); };
    S6.addEventListener('pointerdown', (e) => { e.preventDefault(); S6.setPointerCapture(e.pointerId); const i = wo(e); finger.set(e.pointerId, i); zupf(i, 0.8); }); S6.addEventListener('pointermove', (e) => { const j = finger.get(e.pointerId); if (j === undefined) return; const i = wo(e); for (let k = j; k !== i;) { k += Math.sign(i - j); zupf(k, 0.75); } finger.set(e.pointerId, i); }); for (const t of ['pointerup', 'pointercancel']) S6.addEventListener(t, (e) => finger.delete(e.pointerId));
    const alleS = knopf('Durchschlagen', null, 'schlagen'); this.druck(alleS, (v) => griff().forEach((_, i) => setTimeout(() => zupf(i, v * 0.9), i * 14))); b.append(alleS);
  },
  zeichneFuss() { if (seite !== 's-spielen') return; const a = Aufnahme, r = $('#sp-rec'); r.textContent = a.an === 'noten' ? (a.bis ? 'bis zum Taktende …' : 'Stopp') : 'Aufnehmen'; r.classList.toggle('rot', a.an === 'noten'); $('#sp-play').innerHTML = Buehne.klingt() ? SYMBOL.stopp : SYMBOL.spielen; $('#sp-stand').textContent = Buehne.stand(); },
  bild() { if (seite !== 's-spielen') return; this.zeichneFuss(); if (this.art !== 'tasten' && this.art !== 'bass') return; const a = Buehne.klingt() ? this.jetztAkkord() : null, set = a ? new Set(Geruest.intervalle(a).map((d) => mod12(a.r + d))) : null; for (const x of $('#sp-brett').children) x.classList.toggle('passt', !!set?.has(mod12(+x.dataset.m))); },
  waehle() { const s = this.klang[this.art].split('/')[0], arten = this.art === 'tasten' ? ['melodie', 'tasten'] : [s]; oeffneLade((i) => { ladeKopf(i, 'Klang'); for (const sp of arten) for (const [fach, ids] of Klaenge.FAECHER[sp]) { const g = gruppe(i, fach); for (const id of ids) { const k = `${sp}/${id}`; g.append(knopf(Klaenge.INSTRUMENTE[sp].find((x) => x[0] === id)[1], async () => { this.klang[this.art] = k; await Klaenge.bereite(instrVon(k)).catch(() => {}); this.zeichne(); schliesseLade(); }, this.klang[this.art] === k ? 'an' : '')); } } }); },
  /* Schütteln: ein Ruck ist ein Schlag auf das zuletzt getippte Feld */
  async schuetteln() { if (this.ruck) { this.schuettelAus(); return this.zeichne(); } try { if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return melde('Der Bewegungssensor ist nicht erlaubt.'); } catch { return melde('Der Bewegungssensor geht hier nicht.'); }
    let alt = null, letzt = 0; this.letzte ??= KLANG.SCHLAG.findIndex((x) => x.id === 'rassel'); this.ruck = (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x === null) return; const n = [a.x, a.y, a.z]; if (alt) { const r = Math.hypot(n[0] - alt[0], n[1] - alt[1], n[2] - alt[2]), t = performance.now(); if (r > 11 && t - letzt > 95) { letzt = t; this.schlag('r', this.letzte, klemme(r / 35, 0.4, 1), 0.3); } } alt = n; }; addEventListener('devicemotion', this.ruck); melde('Schüttle das Handy. Es spielt, was du zuletzt angetippt hast.'); this.zeichne(); },
  schuettelAus() { if (this.ruck) removeEventListener('devicemotion', this.ruck); this.ruck = null; },
};
