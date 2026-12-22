/* Handshake: Songs aus YouTube mitschneiden. Der Browser gibt den Ton dieses Tabs frei, die Videos laufen einmal der Reihe nach durch.
   Zerlegt wird erst, wenn alle durch sind: Beides zugleich gäbe Aussetzer in der Aufnahme.
   Jede Aufnahme liegt an der Zeit des Videos. Hält es kurz an, wird genau die Stille herausgeschnitten: Die Zeitangabe des Videos schwankt um einige Hundertstel,
   und so ein Sprung würde den Takt verderben. Werbung läuft normal, kommt aber nicht in den Song (siehe pruefeWerbung). */
'use strict';
const kannTab = !!navigator.mediaDevices?.getDisplayMedia && !matchMedia('(pointer: coarse)').matches && typeof AudioWorkletNode !== 'undefined';
const videoId = (s) => { s = (s || '').trim(); const m = s.match(/(?:[?&]v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/); return m ? m[1] : /^[\w-]{11}$/.test(s) ? s : null; };
const LAUSCHER = `registerProcessor('lauscher', class extends AudioWorkletProcessor {
  constructor() { super(); this.neu(); } neu() { this.l = new Int16Array(4096); this.r = new Int16Array(4096); this.n = 0; this.m = 0; }
  process([e]) { const a = e[0], b = e[1] || a; for (let i = 0; i < 128; i++) { const x = a ? a[i] : 0, y = b ? b[i] : 0; this.l[this.n] = Math.max(-1, Math.min(1, x)) * 32767; this.r[this.n++] = Math.max(-1, Math.min(1, y)) * 32767; this.m = Math.max(this.m, Math.abs(x), Math.abs(y)); }
    if (this.n === 4096) { this.port.postMessage([this.l, this.r, this.m], [this.l.buffer, this.r.buffer]); this.neu(); } return true; } });`;

const Mitschnitt = {
  an: false, laeuft: false, liste: [], nr: 0, stuecke: [], fertige: [], spitze: 0, strom: null, knoten: null, yt: null, api: null,
  ladeApi() { return this.api || (this.api = new Promise((ok, nein) => { window.onYouTubeIframeAPIReady = () => ok(); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { this.api = null; s.remove(); nein(new Error('blockiert')); }; document.head.append(s); })); },
  // Der Player entsteht vor der Aufnahme, damit der Klick auf „Mitschneiden“ nur noch die Freigabe holt
  async player() {
    if (this.yt) return this.yt; await this.ladeApi(); return new Promise((ok, nein) => { const y = new YT.Player('yt', { playerVars: { playsinline: 1, rel: 0 }, events: { onReady: () => { this.yt = y; ok(y); }, onStateChange: (e) => this.stand(e.data), onError: (e) => this.weiter([101, 150, 153].includes(e.data) ? 'lässt sich nicht einbetten. Nimm eine Lyric- oder Audio-Fassung' : 'lädt nicht') } }); setTimeout(() => nein(new Error('zu lange')), 15000); });
  },
  async start(liste) {
    const roh = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, a = audio();
    try { this.strom = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: roh, preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include' }); } catch { throw new Error('Ohne Freigabe hört die Karte nichts. Du kannst auch eine Audiodatei nehmen.'); }
    const spur = this.strom.getAudioTracks()[0]; if (!spur) { this.zu(); throw new Error('Da kam kein Ton mit. Noch mal starten und „Tab-Audio teilen“ anlassen.'); }
    try {
      if (!a.lauscher) { const u = URL.createObjectURL(new Blob([LAUSCHER], { type: 'text/javascript' })); try { await a.audioWorklet.addModule(u); a.lauscher = true; } finally { URL.revokeObjectURL(u); } } await a.resume();
      const ein = a.createMediaStreamSource(this.strom), ohr = new AudioWorkletNode(a, 'lauscher', { numberOfOutputs: 1 }); ohr.port.onmessage = (e) => { const [l, r, m] = e.data; this.spitze = m; const s = this.stuecke[this.stuecke.length - 1]; if (!s || (!this.laeuft && m < 1e-4)) return; s.l.push(l); s.r.push(r); s.n += l.length; if (this.laeuft) this.pruefeWerbung(s, a.sampleRate); }; ein.connect(ohr).connect(a.destination); this.knoten = { ein, ohr };
      await this.player();
    } catch (e) { this.zu(); throw new Error(e.message === 'blockiert' || e.message === 'zu lange' ? 'YouTube ist gerade nicht erreichbar.' : 'Der Mitschnitt ließ sich nicht starten.'); }
    if (spur.readyState === 'ended') { this.zu(); throw new Error('Die Freigabe wurde beendet.'); } spur.onended = () => this.an && this.schluss(true); this.liste = liste; this.fertige = []; this.nr = 0; this.an = true; this.spiele();
  },
  spiele() { this.stuecke = []; this.laeuft = false; this.spitze = 0; this.yt.loadVideoById({ videoId: this.liste[this.nr].id, startSeconds: 0 }); zeigeMitschnitt(); },
  stand(s) {
    if (!this.an) return; if (this.yt.getVideoData?.().video_id !== this.liste[this.nr].id) return; clearTimeout(this.ende); if (s === 0) { const v = this.liste[this.nr], zu = () => this.an && this.liste[this.nr] === v && this.stuecke.length && this.weiter(); if (this.zeit() > 60) zu(); else { this.halte(); this.ende = setTimeout(zu, 3000); } return; }   /* ein frühes Ende kann auch das einer Werbung sein */ if (s !== 1) return this.halte();
    const d = this.yt.getDuration(); if (this.yt.getVideoData().isLive) return this.weiter('ist ein Livestream'); if (d > 480) return this.weiter('ist länger als 8 Minuten');
    // Nach kurzem Nachladen geht es im selben Stück weiter. Nur wer im Video springt, beginnt ein neues
    const t = this.yt.getCurrentTime(); if (!this.stuecke.length || Math.abs(t - this.zeit()) > 1) this.stuecke.push(this.stueck(t)); else { const x = this.stuecke[this.stuecke.length - 1], q = x.pausen[x.pausen.length - 1]; if (q && !this.laeuft) q[1] = x.n; x.uhr = []; } this.laeuft = true;
  },
  halte() { const x = this.stuecke[this.stuecke.length - 1]; if (this.laeuft && x) x.pausen.push([x.n, x.n]); this.laeuft = false; },
  stueck: (t) => ({ t0: t, l: [], r: [], n: 0, pausen: [], uhr: [], werbung: null, weg: [] }),
  zeit() { const s = this.stuecke[this.stuecke.length - 1]; if (!s) return 0; let n = s.werbung ? s.werbung.n : s.n; for (const [a, b] of s.weg) n -= b - a; return s.t0 + Math.max(0, n) / ac.sampleRate; },
  /* Der Player meldet keine Werbung, aber die Songzeit verrät sie: Während einer Werbung kommt Ton, und der Song rückt nicht vor.
     Verglichen wird über drei Sekunden, denn der Player rechnet zwischen zwei Meldungen selbst weiter und springt dann zurück.
     Läuft die Werbung mit eigener Uhr, springt die Zeit danach weit zurück: Dort beginnt ein neues Stück, das das alte überschreibt. */
  pruefeWerbung(s, sr) {
    const t = this.yt.getCurrentTime(), u = s.uhr, vor = u.length ? u[u.length - 1].t : t; if (t < vor - 1.5) { this.stuecke.push(this.stueck(t)); return; } u.push({ n: s.n, t });
    if (s.werbung) { const w = s.werbung; w.t = Math.min(w.t, t); if (t - w.t > 1.5) { const bis = s.n - Math.round((t - w.t) * sr); if (bis - w.n > sr) s.weg.push([w.n, bis]); s.werbung = null; s.uhr = [{ n: s.n, t }]; } return; }
    while (u.length > 2 && s.n - u[1].n >= 3 * sr) u.shift(); if (s.n - u[0].n < 2.9 * sr || t - u[0].t > 1) return;
    let tief = t; for (const x of u) if (s.n - x.n < 1.8 * sr) tief = Math.min(tief, x.t); s.werbung = { t: tief, n: Math.max(0, Math.round(u[0].n + (tief - u[0].t) * sr)) }; if (s.werbung.n < sr && s.t0 < 1) s.werbung.n = 0;
  },
  // Ein Stück am Stück, ohne die Stille der Pausen. Gesucht wird sie um die gemeldete Pause herum, die Meldung kommt ein wenig neben dem Ton
  glatt(s, sr) {
    const lege = (k) => { const z = new Int16Array(s.n); let o = 0; for (const x of s[k]) { z.set(x, o); o += x.length; } return z; }, l = lege('l'), r = lege('r'), weg = [...s.weg]; if (s.werbung) weg.push([s.werbung.n, s.n]); if (s.n - weg.reduce((x, [a, b]) => x + b - a, 0) < 15 * sr && s.n > 20 * sr) weg.length = 0; const werbung = [...weg]; for (const [a, b] of s.pausen) { if (werbung.some(([x, y]) => a < y + sr && b > x - sr)) continue; let best = [0, 0], st = -1; const von = Math.max(0, a - sr), bis = Math.min(s.n, b + sr); for (let i = von; i <= bis; i++) { const leer = i < bis && Math.abs(l[i]) < 3 && Math.abs(r[i]) < 3; if (leer) { if (st < 0) st = i; } else if (st >= 0) { if (i - st > best[1] - best[0]) best = [st, i]; st = -1; } } if (best[1] - best[0] > 0.005 * sr) weg.push(best); }
    weg.sort((x, y) => x[0] - y[0]);
    const ohne = (x) => { let o = 0, i = 0; for (const [a, b] of [...weg, [x.length, x.length]]) { if (a > i) { x.copyWithin(o, i, a); o += a - i; } i = Math.max(i, b); } return x.subarray(0, o); }; return { t0: s.t0, l: ohne(l), r: ohne(r) };
  },
  // Den laufenden Song abschließen (oder mit Grund auslassen), dann der nächste
  weiter(grund) {
    if (!this.an) return; const v = this.liste[this.nr], titel = v.titel || this.yt.getVideoData?.().title || 'Mitschnitt'; if (grund) melde(`„${titel}“ ${grund}.`, 6000); else this.nimmAb(v, titel); this.laeuft = false; if (++this.nr < this.liste.length) this.spiele(); else this.schluss();
  },
  nimmAb(v, titel) {
    const sr = ac.sampleRate, st = this.stuecke.map((x) => this.glatt(x, sr)), dauer = Math.max(0, ...st.map((x) => x.t0 + x.l.length / sr)); this.stuecke = []; let m = 0; for (const x of st) for (let i = 0; i < x.l.length; i += 16) m = Math.max(m, Math.abs(x.l[i]));
    if (dauer < 20) return melde(`„${titel}“ war zu kurz, mindestens 20 Sekunden.`, 6000); if (m < 60) return melde(`„${titel}“: Da war nur Stille. Beim Teilen „Tab-Audio“ anlassen.`, 6000);
    this.fertige.push({ name: titel, video: v.id, ton: async () => { const n = Math.ceil(dauer * sr), b = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: sr }); for (const [c, k] of ['l', 'r'].entries()) { const z = b.getChannelData(c); for (const s of st) { const o = Math.round(s.t0 * sr), x = s[k]; for (let i = 0; i < x.length && o + i < n; i++) z[o + i] = x[i] / 32768; } } const off = new OfflineAudioContext(2, Math.ceil(dauer * SR), SR), q = off.createBufferSource(); q.buffer = b; q.connect(off.destination); q.start(); return off.startRendering(); } });
  },
  // behalte: den laufenden Song bis hierher mitnehmen, zum Beispiel wenn die Freigabe endet
  schluss(behalte) { if (!this.an) return; if (behalte && this.nr < this.liste.length && this.zeit() >= 20) this.nimmAb(this.liste[this.nr], this.liste[this.nr].titel || this.yt.getVideoData?.().title || 'Mitschnitt'); this.an = this.laeuft = false; this.stuecke = []; this.zu(); const f = this.fertige; this.fertige = []; mitschnittFertig(f); },
  zu() { if (this.knoten) { this.knoten.ohr.port.onmessage = null; this.knoten.ein.disconnect(); this.knoten.ohr.disconnect(); this.knoten = null; } this.strom?.getTracks().forEach((t) => { t.onended = null; t.stop(); }); this.strom = null; try { this.yt?.stopVideo(); } catch {} },
};

/* ---------- Die Seite dazu ---------- */
let reihe = [], zurueckZu = 's-start';
function zeigeTab(vorgabe = []) {
  if (!kannTab) return melde('Auf diesem Gerät kann der Browser den Ton nicht mitschneiden. Am Computer in Chrome oder Edge geht es. Hier nimmst du Audiodateien.', 6000); if (location.protocol === 'file:') return melde('YouTube spielt nur auf einer echten Web-Adresse. Steck die Karte in die CoMsole.', 6000);
  zurueckZu = m ? 's-mix' : 's-start'; spielwunsch = false; Spieler.halt(); for (const v of vorgabe) if (!reihe.some((x) => x.id === v.id)) reihe.push(v); zeige('s-tab'); zeigeMitschnitt(); if (!reihe.length) $('#link').focus();
}
function nimmLinks(text) {
  const w = text.split(/[\s,]+/).filter(Boolean), id = w.map(videoId), neu = [...new Set(id.filter(Boolean))].filter((x) => !reihe.some((y) => y.id === x)); if (!id.some(Boolean)) { if (text.trim()) melde(/[?&]list=/.test(text) ? 'Das ist eine ganze Playlist. Nimm die Links der einzelnen Videos.' : 'Das ist kein YouTube-Link.'); return false; } $('#link').value = '';
  for (const x of neu) { const da = songs.find((s) => s.video === x), v = { id: x, titel: da?.titel }; reihe.push(v); if (!da && navigator.onLine) fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + x)).then((r) => r.json()).then((d) => { if (d.title) { v.titel = d.title; zeigeMitschnitt(); } }).catch(() => {}); } zeigeMitschnitt(); return true;
}
function zeigeMitschnitt() {
  const M = Mitschnitt, an = M.an; $('#t-eingabe').hidden = $('#t-los').hidden = an; $('#t-lauf').hidden = !an; $('#t-video').classList.toggle('an', an); $('#t-los').disabled = !reihe.length; $('#t-los').textContent = reihe.length > 1 ? `${reihe.length} Songs mitschneiden` : 'Mitschneiden'; const l = $('#t-liste'); l.replaceChildren(); delete $('#t-aus').dataset.sicher; $('#t-aus').textContent = 'Aufhören';
  (an ? M.liste : reihe).forEach((v, i) => { const z = el('div', 'wartet' + (an && i === M.nr ? ' dran' : '')), da = songs.some((s) => s.video === v.id); z.append(el('b', '', v.titel || 'Video ' + v.id)); if (an) z.append(el('span', 'leise', i < M.nr ? 'durch' : i === M.nr ? 'läuft' : 'wartet')); else { if (da) z.append(el('span', 'leise', 'schon zerlegt')); const b = knopf(z, '×', () => { reihe = reihe.filter((x) => x !== v); zeigeMitschnitt(); }, 'rund'); b.setAttribute('aria-label', 'Aus der Liste nehmen'); } l.append(z); });
}
function zeigePegel() { const M = Mitschnitt; if (!M.an) return; const d = M.yt.getDuration?.() || 0; $('#t-zeit').textContent = zeit(M.zeit()) + (d ? ' / ' + zeit(d) : ''); $('#t-pegel i').style.width = (M.laeuft ? Math.min(100, M.spitze * 110) : 0) + '%'; $('#t-info').textContent = !M.laeuft ? 'wartet auf das Video' : M.stuecke[M.stuecke.length - 1]?.werbung ? 'Werbung, kommt nicht mit in den Song' : M.spitze < 0.003 ? 'hört nichts' : 'schneidet mit'; $('#t-weiter').disabled = M.zeit() < 20; }
function mitschnittFertig(f) {
  reihe = reihe.filter((x) => !f.some((y) => y.video === x.id)); tabZu(); for (const d of f) zerlege(d, d.name); if (!f.length) melde('Es wurde nichts mitgeschnitten.');
}
function tabZu() { if (zurueckZu === 's-mix' && m) { zeige('s-mix'); zeichne(); } else zeigeStart(); }
function tabZurueck() { if (!Mitschnitt.an) return tabZu(); const b = $('#t-aus'); if (!b.dataset.sicher && Mitschnitt.zeit() > 0) { b.dataset.sicher = 1; b.textContent = 'Laufenden Song verwerfen?'; b.focus(); return; } Mitschnitt.schluss(); }
function tabKnoepfe() {
  $('#link-form').onsubmit = (e) => { e.preventDefault(); nimmLinks($('#link').value); }; $('#link').onpaste = () => setTimeout(() => nimmLinks($('#link').value)); $('#t-zurueck').onclick = $('#t-aus').onclick = tabZurueck; $('#t-weiter').onclick = () => Mitschnitt.weiter();
  $('#t-los').onclick = async (e) => {
    if ($('#link').value.trim() && !nimmLinks($('#link').value)) return; if (warte.length) return melde('Gerade wird noch ein Song zerlegt. Danach geht es los.'); if (!navigator.onLine) return melde('Zum Mitschneiden braucht die Karte Internet.');
    const da = reihe.filter((v) => songs.some((s) => s.video === v.id)), neu = reihe.filter((v) => !da.includes(v)); if (!neu.length) { reihe = []; tabZu(); for (const v of da) await fertig(songs.find((s) => s.video === v.id).id); if (!m && korb.length) await fertig(null); return; }
    const b = e.currentTarget; b.disabled = true; try { await Mitschnitt.start(neu); if (da.length) { reihe = reihe.filter((v) => !da.includes(v)); for (const v of da) { const id = songs.find((s) => s.video === v.id).id; if (m) await haengeAn(id); else korb.push(id); } } } catch (f) { melde(f.message, 6000); } finally { b.disabled = false; zeigeMitschnitt(); }
  };
}
