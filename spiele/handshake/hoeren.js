/* Handshake: aus einer Audiodatei wird ein Lied mit Gerüst und vier Spuren. Immer ein Song nach dem anderen, das hält den Speicher klein.
   Der Weg ist der des Probenraums: Takt und Akkorde, zerlegen, Akkorde noch einmal aus Bass und Begleitung, Noten. */
'use strict';
const mono = (...paare) => { const n = paare[0].length / 2, m = new Float32Array(n); for (const x of paare) for (let i = 0; i < n; i++) m[i] += (x[2 * i] + x[2 * i + 1]) / 65536; return m; };
const prozent = (x) => { const m = /(\d+)\s*(?:\/\s*(\d+)|%)/.exec(x || ''); return m ? (m[2] ? m[1] / m[2] : m[1] / 100) : null; };
const Hoeren = {
  kette: Promise.resolve(), modelle: null, dran: null,
  FEHLER: { 'kein Modell': 'Der Trenner ist nicht erreichbar.', offline: 'Zum ersten Zerlegen braucht die Karte einmal Internet.', 'Modell kaputt': 'Der Trenner kam kaputt an. Versuch es noch mal.', 'keine Takte': 'Da war kein klarer Takt zu hören. Nimm einen anderen Song.', lesen: 'Diese Datei kann der Browser nicht lesen. MP3, M4A und WAV gehen.', kurz: 'Das ist zu kurz, mindestens 20 Sekunden.', lang: 'Das ist zu lang, höchstens 8 Minuten.' },
  auftrag(d, melde, weg = []) {
    return new Promise((ok, nein) => { const a = new Worker('hintergrund.js' + location.search), ende = (tu, x) => { a.terminate(); tu(x); }; a.onmessage = ({ data: x }) => { if (x.ohneGpu && 'gpu' in navigator && d.trenne) return ende(nein, new Error('nur vorn')); if (x.melde) melde(...x.melde); else if (x.fehler) ende(nein, new Error(x.fehler)); else if (x.fertig) ende(ok, x.fertig); }; a.onerror = (e) => ende(nein, new Error(e.message || 'Arbeiter')); a.postMessage(d, weg); });
  },
  // Gibt das fertige Lied zurück. zeige(text, anteil 0–1 über alles)
  datei(datei, zeige) { zeige('wartet', 0); const x = this.kette.then(async () => { const s = await this.lauf(datei, (t, a) => zeige(t, a * 0.88)); this.dran = datei.name; try { await this.woerter(s, (t, a) => zeige(t, 0.88 + 0.12 * a)); } catch (e) { console.warn('Wörter', e); } finally { this.dran = null; } return s; }); this.kette = x.catch(() => {}); return x; },
  async lauf(datei, zeige) {
    this.dran = datei.name; try {
      zeige('öffnet die Datei', 0.01); let b; try { b = datei.ton ? await datei.ton() : await new OfflineAudioContext(2, 1, SR).decodeAudioData(await datei.arrayBuffer()); } catch { throw new Error('lesen'); } if (b.duration < 20) throw new Error('kurz'); if (b.duration > 480) throw new Error('lang');
      let l = b.getChannelData(0), r = b.numberOfChannels > 1 ? b.getChannelData(1) : l; b = null; const s = { id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), titel: datei.video ? datei.name : datei.name.replace(/\.[^.]+$/, '').replace(/_/g, ' '), groesse: datei.size, video: datei.video, dauer: Math.round(l.length / SR) };
      zeige('hört Takt und Akkorde', 0.03); const H = await this.taktUndAkkorde(s, l, r, (x) => zeige('hört Takt und Akkorde', 0.03 + 0.12 * x));
      const sag = (t) => (t.startsWith('lädt') ? zeige('lädt einmalig den Trenner, 90 MB', 0.15) : zeige('zerlegt den Song', 0.15 + 0.7 * (prozent(t) || 0))); let spuren = await this.auftrag({ trenne: [l, r] }, sag).catch(async (e) => { if (e.message !== 'nur vorn') throw e; return (await Trenner.trenne(l, r, sag)).map(([x, y]) => verschraenke(x, y)); }); l = r = null;
      zeige('hört genauer hin', 0.87); await this.nachhoeren(s, H, spuren).catch((e) => console.warn('Nachhören', e)); zeige('hört genauer hin', 0.92); await this.noten(s, spuren); s.teile = Geruest.teile(s);
      zeige('legt den Song ab', 0.97); Object.assign(s, await Lager.lege(s.id, spuren)); spuren = null; if (!await Ablage.legeSicher(s.id, s)) s.sicher = false; return s;
    } catch (e) { console.warn('Hören', e); throw new Error(this.FEHLER[e.message] || 'Das Zerlegen hat nicht geklappt.'); } finally { this.dran = null; Netze.schliesse(); this.modelle = null; }
  },
  async taktUndAkkorde(s, l, r, zeige) {
    if (typeof Takt === 'undefined') await ladeSkript('takt.js'); if (typeof Akkord === 'undefined') await ladeSkript('akkord.js'); const lade = async (d) => { const a = await fetch(d); if (!a.ok) throw new Error(d); return new Uint8Array(await a.arrayBuffer()); };
    const [t, a] = await Promise.all(['takt.onnx', 'akkord.onnx'].map(lade)), N = await Netze.hole({ takt: t, akkord: a }); this.modelle = N; const m = new Float32Array(l.length); for (let i = 0; i < m.length; i++) m[i] = (l[i] + r[i]) / 2;
    const T = await Takt.analysiere(m, N.takt, (x) => zeige(0.4 * (prozent(x) || 0))), A = await Akkord.analysiere(m, N.akkord, (x) => zeige(0.4 + 0.6 * (prozent(x) || 0))); if (T.beats.length < 12) throw new Error('keine Takte'); const R = Geruest.raster(T); if (R.laengen.length < 8) throw new Error('keine Takte');
    const z = R.zeiten, k = Geruest.akkorde(A, z, R.laengen); Object.assign(s, { takte: k.takte, tonart: k.tonart, zeiten: z, art: R.art, echt: true, bpm: Math.round(600 * R.laengen.reduce((x, y) => x + y, 0) / (z[z.length - 1] - z[0])) / 10 }); return { A, laengen: R.laengen };
  },
  async nachhoeren(s, { A, laengen }, spuren) { const B = await Akkord.analysiere(mono(spuren[1], spuren[2]), this.modelle.akkord), P = new Float32Array(A.wahrsch); for (let i = 0; i < P.length && i < B.wahrsch.length; i++) P[i] = (P[i] + B.wahrsch[i]) / 2; const k = Geruest.akkorde({ ...A, wahrsch: P }, s.zeiten, laengen); s.takte = k.takte; s.tonart = k.tonart; },
  async noten(s, spuren) {
    const n16 = s.takte.length * 16, z = s.zeiten, z16 = Float64Array.from({ length: n16 + 1 }, (_, p) => Geruest.zeitBei(z, p)), m = spuren.map((x) => mono(x)), rms = (x, a, b) => { a = Math.max(0, Math.round(a * SR)); b = Math.min(x.length, Math.round(b * SR)); let q = 0; for (let i = a; i < b; i += 2) q += x[i] * x[i]; return b > a ? Math.sqrt(2 * q / (b - a)) : 0; }, oben = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.95)] || 1, r2 = (x) => Math.round(Math.min(1, x) * 100) / 100;
    const je = m.map((x) => s.takte.map((_, t) => rms(x, z16[t * 16], z16[t * 16 + 16]))), ges = s.takte.map((_, t) => Math.hypot(...je.map((v) => v[t]))), og = oben(ges), ov = Math.max(oben(je[3]), 0.12 * og); s.laut = s.takte.map((_, t) => [r2(ges[t] / og), r2(je[3][t] / ov)]);
    const w = Array.from({ length: n16 }, (_, p) => rms(m[3], z16[p], z16[p + 1])), ow = oben(w.filter((v) => v > 0)); s.gesangSpur = w.map((v) => Math.min(9, Math.round(9 * v / (ow || 1)))).join('');
    const d = new Worker('spuren.js'), e = await new Promise((ok, nein) => { d.onmessage = (x) => ok(x.data); d.onerror = (x) => nein(new Error(x.message)); d.postMessage({ schlagzeug: m[0], bass: m[1], rest: m[2], gesang: m[3], z16, leiter: s.tonart ? [...Geruest.leiterVon(s.tonart)] : null }, m.map((x) => x.buffer)); }).finally(() => d.terminate());
    const bass = Geruest.lege(s, e.bass); if (bass.length >= s.takte.length / 2) s.bass = bass; s.mel = Geruest.lege(s, e.gesang);
  },
  /* Das Textgehör trifft Wörter nur auf ein, zwei Zehntel genau und meist zu früh. Die abgetrennte Stimme zeigt den Einsatz selbst:
     Jedes Wort rückt auf einen Lautanfang in der Nähe, der Reihe nach und so, dass alle zusammen am besten passen (Viterbi).
     Um wie viel das Gehör in diesem Song im Ganzen danebenliegt, wird mitgeschätzt. */
  anEinsatz(w, x) {
    const H = 441, n = Math.floor(x.length / H), e = new Float32Array(n); if (w.length < 3) return w; let vor = 0; for (let i = 0; i < n; i++) { let q = 0; for (let j = i * H; j < i * H + H; j++) { const d = x[j] - 0.6 * vor; vor = x[j]; q += d * d; } e[i] = Math.sqrt(q / H); } const oben = Float32Array.from(e).sort()[Math.floor(n * 0.95)] || 1e-3; for (let i = 0; i < n; i++) e[i] = Math.max(-3.2, Math.log(e[i] / oben + 1e-4));
    // Lautanfang: davor leiser, danach laut. Der Ort ist der Beginn des Anstiegs
    const mitte = (a, b) => { let q = 0, k = 0; for (let i = Math.max(0, a); i < Math.min(n, b); i++) { q += e[i]; k++; } return k ? q / k : -3.2; }, st = Float32Array.from({ length: n }, (_, i) => mitte(i + 1, i + 9) - mitte(i - 5, i)), an = []; for (let i = 1; i < n - 1; i++) if (st[i] > 0.35 && st[i] >= st[i - 1] && st[i] > st[i + 1] && mitte(i + 1, i + 12) > -2.4) { let k = i; while (k > i - 4 && e[k - 1] > e[k - 2] + 0.12 && e[k - 1] > -3) k--; an.push({ t: k / 100, s: Math.min(1.6, st[i]) }); }
    let best = null; for (let b = -0.1; b <= 0.32; b += 0.03) {
      let alt = [{ t: -1, p: 0, v: null }]; for (const y of w) { const soll = y.t + b, neu = an.filter((a) => Math.abs(a.t - soll) < 0.32).map((a) => ({ t: a.t, g: a.s - 5 * Math.abs(a.t - soll) })); neu.push({ t: soll, g: -0.35, lose: 1 }); for (const c of neu) { let m = -1e9; for (const a of alt) { const p = a.p - (c.t < a.t + 0.05 ? 1.5 : 0); if (p > m) { m = p; c.v = a; } } c.p = m + c.g; } alt = neu; }
      const z = alt.reduce((p, q) => (q.p > p.p ? q : p)); if (!best || z.p > best.p) best = { p: z.p, z, b };
    }
    let c = best.z; for (let i = w.length - 1; i >= 0; i--, c = c.v) w[i] = { ...w[i], t: Math.max(0, Math.round(c.t * 1000) / 1000) }; for (let i = 0; i < w.length; i++) { const f = w[i + 1]?.t ?? Infinity, d = (w[i].e || 0) + best.b; w[i].e = Math.max(w[i].t + 0.08, Math.min(d > w[i].t ? d : w[i].t + 0.3, f)); } return w;
  },
  // Versteht das Textgehör nichts, wiederholt es gern ein Wort hundertmal. Lieber keine Wörter als erfundene
  ohneUnsinn(w) {
    const n = (x) => x.w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), aus = w.filter((x, i) => { let k = 1; for (let j = i - 1; j >= 0 && n(w[j]) === n(x); j--) k++; for (let j = i + 1; j < w.length && n(w[j]) === n(x); j++) k++; return k < 6 && /\p{L}/u.test(x.w); }), bleibt = aus.length > w.length * 0.6, haupt = aus.filter((x) => /[a-zäöüß]/i.test(x.w)).length; return bleibt && (haupt === aus.length || haupt < aus.length * 0.1) ? aus : [];
  },
  /* Wörter mit Zeiten: erst den Liedtext bei lrclib.net suchen (genauer), sonst mithören. Das Textgehör legt ihn auf die abgetrennte Stimme. */
  async woerter(s, zeige, eigene = null) {
    if (s.woerter && !eigene) return; let zeilen = eigene || [], quelle = eigene ? 'von dir eingefügt' : 'mitgehört'; zeige('sucht den Songtext', 0);
    if (!eigene) try { const t = (await Liedtext.suche(Liedtext.frage(s), s.dauer)).filter((x) => Math.abs(x.duration - s.dauer) <= 8); if (t.length) { const h = { ...s }; if (!Liedtext.setze(h, t[0].syncedLyrics || t[0].plainLyrics, 'lrclib', t[0].duration).fehler) { zeilen = h.text.map((x) => x.x); quelle = `${t[0].artistName} – ${t[0].trackName}`; } } } catch (e) { console.warn('Textsuche', e); }
    const [l, r] = await Lager.stueck(s.id, 3, 0, s.dauer + 1), m = new Float32Array(l.length); for (let i = 0; i < m.length; i++) m[i] = (l[i] + r[i]) / 2;
    // Ohne bekannten Text rät das Gehör die Sprache. Kommt dabei nur Unsinn heraus, noch einmal mit fester Sprache
    const m2 = m.slice(), sprachen = zeilen.length ? [textSprache(zeilen.join(' '))] : [null, ...new Set([(navigator.language || 'de').slice(0, 2), 'de', 'en'])]; let l2 = [];
    for (const sprache of sprachen) { const k = m2.slice(), e = await this.auftrag({ text: k, zeilen, sprache, rate: SR }, (ph, x) => zeige(ph === 'laden' ? 'lädt einmalig das Textgehör, 34 MB' : 'hört auf die Wörter', x || 0), [k.buffer]); l2 = e.woerter.filter((w) => isFinite(w.t)).map((w) => ({ w: w.w, t: w.t, e: w.ende ?? w.e })); if (zeilen.length) break; l2 = this.ohneUnsinn(l2); if (l2.length > 8) break; }
    s.textQuelle = quelle; s.woerter = this.anEinsatz(l2, m2); await Ablage.legeSicher(s.id, s);
  },
};
