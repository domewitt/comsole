/* Probenraum: Songtext an den Song legen.
   Quellen: lrclib.net (freie Liedtext-Datenbank, oft mit Zeit je Zeile), eingefügter Text oder ein eingefügtes Akkordblatt.
   Gespeichert wird jede Zeile mit ihrem Sechzehntel im Song (song.text = [{p, x, w}]).
   Zeilen mit Zeit: der ganze Text wird verschoben, bis er am besten auf dem Gesang liegt. Zeilen ohne Zeit verteilen sich nach Länge
   auf die gesungenen Stellen. Ein Akkordblatt wird über seine Akkorde wiedergefunden (Needleman-Wunsch, alle zwölf Tonarten). */
'use strict';
if (typeof module !== "undefined") globalThis.Geruest = require("./geruest.js");
const Liedtext = {
  // Songzeit (s) → Sechzehntel im Song, über die gehörten Schlagzeiten; ohne sie gleichmäßig ab 0
  pos(s, t) {
    const z = s.zeiten;
    if (!z || z.length < 2) return t * s.bpm / 15;
    return Geruest.posBei(z, t);
  },
  lies(roh) {
    const zeilen = [];
    for (const l of roh.replace(/\r/g, '').split('\n')) {
      const m = l.match(/^\s*\[(\d+):(\d+(?:[.:]\d+)?)\](.*)$/);
      if (m) { const x = m[3].replace(/<\d+:\d+(?:\.\d+)?>/g, '').trim(); if (x) zeilen.push({ t: +m[1] * 60 + parseFloat(m[2].replace(':', '.')), x }); }
      else if (!/^\s*\[[a-z]+:.*\]\s*$/i.test(l)) { const x = l.trim(); if (x) zeilen.push({ t: null, x }); }
    }
    return zeilen;
  },
  // Gesang je Sechzehntel aus der erkannten Melodie: klingt (1) und Toneinsatz (1)
  gesang(s) {
    const n = s.takte.length * 16, an = new Float32Array(n), ein = new Float32Array(n);
    if (s.gesangSpur) {   // aus der abgetrennten Gesangsspur: Stärke 0–9 je Sechzehntel
      const g = s.gesangSpur; for (let p = 0; p < n && p < g.length; p++) { const v = +g[p], vor = p ? +g[p - 1] : 0; an[p] = v >= 3 ? 1 : 0; ein[p] = v >= 3 && (vor < 2 || v - vor >= 4) ? 1 : 0; }
      return { n, an, ein };
    }
    for (const t of s.mel || []) { if (t.p >= 0 && t.p < n) ein[t.p] = 1; for (let p = Math.max(0, t.p); p < Math.min(n, t.p + t.d); p++) an[p] = 1; }
    return { n, an, ein };
  },
  // Zeilen mit Zeit: besten Versatz suchen (Korrelation Zeilenabdeckung ↔ Gesang, dazu Toneinsätze an Zeilenanfängen)
  mitZeit(s, zeilen, textDauer) {
    const { n, an, ein } = this.gesang(s), mittel = an.reduce((a, b) => a + b, 0) / (n || 1);
    const dauer = zeilen.map((z, i) => Math.min(16, Math.max(1.5, (zeilen[i + 1]?.t ?? z.t + 4) - z.t)));
    const wert = (o) => {
      let w = 0;
      zeilen.forEach((z, i) => {
        const a = Math.round(this.pos(s, z.t - o)), e = Math.round(this.pos(s, z.t - o + dauer[i] * 0.85));
        for (let p = a; p < e; p++) w += p >= 0 && p < n ? an[p] - mittel : -0.1;   // Text außerhalb des Songs kostet etwas
        if (a >= 0 && a < n) w += 1.5 * Math.max(ein[a], 0.6 * (ein[a + 1] || 0), 0.6 * (ein[a - 1] || 0));
      });
      return w;
    };
    // Gleich langer Liedtext und Video: Die Zeiten stimmen schon fast, nur noch fein nachrücken
    const eng = s.quelle === 'video' && textDauer && s.dauer && Math.abs(textDauer - s.dauer) <= 3, weit = eng ? 1.5 : 60;
    let best = 0, bestW = -Infinity;
    if (mittel > 0.05) for (let o = -weit; o <= weit; o += 0.1) { const w = wert(o) - Math.abs(o) * (s.quelle === 'video' ? 0.3 : 0.02); if (w > bestW) { bestW = w; best = o; } }
    // Zeilen vor dem Anfang oder nach dem Ende des Gehörten fallen weg
    const n16 = s.takte.length * 16, text = zeilen.map((z) => ({ p: Math.round(this.pos(s, z.t - best)), x: z.x })).filter((z) => z.p >= 0 && z.p < n16);
    return { text, versatz: best };
  },
  // Zeilen ohne Zeit: nach Länge auf die gesungenen Sechzehntel verteilen, Anfang auf den nächsten Toneinsatz
  ohneZeit(s, zeilen) {
    const { n, an, ein } = this.gesang(s);
    let stellen = []; for (let p = 0; p < n; p++) if (an[p]) stellen.push(p);
    if (stellen.length < zeilen.length * 4) stellen = Array.from({ length: n }, (_, p) => p);   // kaum Gesang erkannt: über den ganzen Song
    const laenge = zeilen.map((z) => z.x.length + 8), summe = laenge.reduce((a, b) => a + b, 0);
    let bisher = 0, letzte = -1;
    return zeilen.map((z, i) => {
      let p = stellen[Math.min(stellen.length - 1, Math.floor(stellen.length * bisher / summe))];
      bisher += laenge[i];
      for (let q = p; q >= Math.max(letzte + 1, p - 6); q--) if (ein[q]) { p = q; break; }
      p = Math.max(p, letzte + 1); letzte = p;
      return { p, x: z.x };
    });
  },
  // Akkordblatt lesen („Akkorde über der Textzeile“): [{x: Text oder null, start: Spalte des Textanfangs, akk: [{r, m, col}]}]
  blatt(roh) {
    const AKK = /^([A-H])(#|b|♯|♭)?(m(?!aj)|min)?(maj|M|dim|aug|sus|add)?\d*(sus\d*|add\d*|[#b+-]\d+)*(\/[A-H](#|b|♯|♭)?)?$/, FUELL = /^(\||\/|-|x\d+|\(?x\d+\)?|N\.?C\.?|\*+)$/i;
    const reihen = roh.replace(/\r/g, '').replace(/\t/g, '    ').split('\n'), lese = [];
    for (const l of reihen) {
      const teile = [...l.matchAll(/\S+/g)].filter((m) => !FUELL.test(m[0]));
      const akk = teile.length && teile.every((m) => AKK.test(m[0])) ? teile.map((m) => { const a = m[0].match(AKK); return { n: a[1], v: a[2], m: a[3] ? 1 : 0, col: m.index }; }) : null;
      lese.push({ l, akk, leer: !l.trim() || /^\s*\[.*\]\s*$/.test(l) });
    }
    if (lese.filter((z) => z.akk).length < 3) return null;
    const deutsch = lese.some((z) => z.akk && z.akk.some((a) => a.n === 'H'));   // steht irgendwo ein H, ist B das deutsche B
    const ton = (a) => Geruest.mod12({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11, B: deutsch ? 10 : 11 }[a.n] + (a.v === '#' || a.v === '♯' ? 1 : a.v ? -1 : 0) + (a.n === 'B' && deutsch && a.v ? 1 : 0));
    const zeilen = [];
    for (let i = 0; i < lese.length; i++) {
      const z = lese[i]; if (z.leer) continue;
      if (z.akk) {
        const akk = z.akk.map((a) => ({ r: ton(a), m: a.m, col: a.col })), n = lese[i + 1];
        if (n && !n.akk && !n.leer) { zeilen.push({ x: n.l.trim(), start: n.l.search(/\S/), akk }); i++; } else zeilen.push({ x: null, start: 0, akk });
      } else zeilen.push({ x: z.l.trim(), start: z.l.search(/\S/), akk: [] });
    }
    return zeilen.some((z) => z.x) ? zeilen : null;
  },
  // Akkordblatt an die erkannten Akkorde legen (Needleman-Wunsch über die Akkordfolgen, alle zwölf Transpositionen
  // wegen Kapodaster). Jede Textzeile beginnt dort, wo ihr erster wiedergefundener Akkord klingt, zurückgerechnet
  // über die Spalte: Wie viele Sechzehntel ein Zeichen dauert, ergibt sich aus Akkordpaaren innerhalb einer Zeile.
  mitBlatt(s, zeilen) {
    const D = []; s.takte.forEach((t, i) => Geruest.lagen(t).forEach((q, k) => { const c = t.c[k]; if (c && !(D.length && D[D.length - 1].r === c.r && D[D.length - 1].m === c.m)) D.push({ r: c.r, m: c.m, p: i * 16 + q }); }));
    const S = []; zeilen.forEach((z, zi) => z.akk.forEach((a) => { if (!(S.length && S[S.length - 1].r === a.r && S[S.length - 1].m === a.m)) S.push({ ...a, z: zi }); }));
    if (D.length < 3 || S.length < 3) return null;
    const lege = (tr) => {
      const n = S.length, m = D.length, W = Array.from({ length: n + 1 }, () => new Float32Array(m + 1)), V = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
      for (let i = 1; i <= n; i++) { W[i][0] = -0.5 * i; V[i][0] = 1; } for (let j = 1; j <= m; j++) { W[0][j] = -0.5 * j; V[0][j] = 2; }
      for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
        const a = S[i - 1], b = D[j - 1], passt = Geruest.mod12(a.r + tr) === b.r ? (a.m === b.m ? 2 : 1) : -0.6;   // ein falsch erkannter Akkord ist wahrscheinlicher als ein ausgelassener
        const d = W[i - 1][j - 1] + passt, o = W[i - 1][j] - 0.5, l = W[i][j - 1] - 0.5;
        if (d >= o && d >= l) { W[i][j] = d; V[i][j] = 0; } else if (o >= l) { W[i][j] = o; V[i][j] = 1; } else { W[i][j] = l; V[i][j] = 2; }
      }
      // Das Blatt darf früher enden als der Song (Wiederholungen stehen oft nur einmal da): bestes Ende suchen, frühes bevorzugt
      let ende = m; for (let k = m - 1; k >= 1; k--) if (W[n][k] >= W[n][ende]) ende = k;
      const paare = []; let i = n, j = ende;
      while (i > 0 || j > 0) { const v = V[i][j]; if (v === 0) { if (Geruest.mod12(S[i - 1].r + tr) === D[j - 1].r) paare.push([i - 1, j - 1]); i--; j--; } else if (v === 1) i--; else j--; }
      return { wert: W[n][ende], paare };
    };
    let best = null, tr0 = 0; for (let tr = 0; tr < 12; tr++) { const r = lege(tr); if (!best || r.wert > best.wert + (tr ? 0.5 : 0)) { best = r; tr0 = tr; } }
    const ort = new Map(best.paare.map(([i, j]) => [i, D[j].p]));
    // Sechzehntel je Zeichen
    const raten = []; for (let i = 0; i + 1 < S.length; i++) if (S[i].z === S[i + 1].z && zeilen[S[i].z].x && ort.has(i) && ort.has(i + 1) && S[i + 1].col > S[i].col && ort.get(i + 1) > ort.get(i)) raten.push((ort.get(i + 1) - ort.get(i)) / (S[i + 1].col - S[i].col));
    raten.sort((a, b) => a - b); const rate = raten.length ? raten[raten.length >> 1] : 1.2;
    const anfang = zeilen.map((z, zi) => { const i = S.findIndex((a, k) => a.z === zi && ort.has(k)); return i < 0 ? null : Math.round(ort.get(i) - Math.max(0, S[i].col - z.start) * rate); });
    const mitText = zeilen.map((z, zi) => ({ x: z.x, p: anfang[zi] })).filter((z) => z.x);
    if (mitText.filter((z) => z.p !== null).length < Math.max(2, mitText.length * 0.4)) return null;
    // Zeilen ohne eigenen Anker: gleichmäßig zwischen die Nachbarn
    for (let a = 0; a < mitText.length; a++) if (mitText[a].p === null) {
      let b = a; while (b < mitText.length && mitText[b].p === null) b++;
      const von = a ? mitText[a - 1].p : (b < mitText.length ? mitText[b].p - 16 * (b - a + 1) : 0), bis = b < mitText.length ? mitText[b].p : von + 16 * (b - a + 1);
      for (let k = a; k < b; k++) mitText[k].p = Math.round(von + (bis - von) * (k - a + 1) / (b - a + 1));
      a = b;
    }
    const n16 = s.takte.length * 16; let letzte = -1;
    const text = mitText.map((z) => { const p = Math.max(letzte + 1, Math.max(0, z.p)); letzte = p; return { p, x: z.x }; }).filter((z) => z.p < n16);
    return { text, transponiert: tr0, anker: best.paare.length, von: S.length };
  },
  // Text an den Song legen. Ergebnis: { info } oder { fehler }
  setze(s, roh, quelle, dauer) {
    if (roh.length < 20000) s.textRoh = { roh, quelle: quelle || null, dauer: dauer || null };
    delete s.textAus;
    const akkordblatt = this.blatt(roh), ausBlatt = akkordblatt && this.mitBlatt(s, akkordblatt); let info;
    if (ausBlatt && ausBlatt.text.length) { s.text = ausBlatt.text; info = `${ausBlatt.text.length} Zeilen über die Akkorde angelegt`; }
    else {
      const zeilen = akkordblatt ? akkordblatt.filter((z) => z.x).map((z) => ({ t: null, x: z.x })) : this.lies(roh); if (!zeilen.length) return { fehler: 'Da steht kein Text.' };
      const mit = zeilen.filter((z) => z.t !== null);
      if (mit.length >= zeilen.length * 0.6) { const r = this.mitZeit(s, mit, dauer); if (!r.text.length) return { fehler: 'Der Text passt zeitlich nicht zu diesem Song.' }; s.text = r.text; info = `${r.text.length} Zeilen mit Zeiten`; }
      else { s.text = this.ohneZeit(s, zeilen); info = `${zeilen.length} Zeilen auf den Gesang verteilt`; }
    }
    s.text.sort((a, b) => a.p - b.p); s.textQuelle = quelle || null; return { info };
  },
  async suche(frage, d) {
    const r = await fetch('https://lrclib.net/api/search?q=' + encodeURIComponent(frage)); if (!r.ok) throw new Error('Suche');
    const treffer = (await r.json()).filter((x) => x.syncedLyrics || x.plainLyrics);
    // Mehrere Fassungen desselben Texts: Die meisten sind sich einig, wann die erste Zeile kommt. Ausreißer nach hinten.
    const erste = (x) => { const m = (x.syncedLyrics || '').match(/\[(\d+):(\d+(?:\.\d+)?)\]\s*\S/); return m ? +m[1] * 60 + +m[2] : null; };
    const nah = treffer.filter((x) => x.syncedLyrics && (!d || Math.abs(x.duration - d) <= 6)).map(erste).filter((x) => x !== null).sort((a, b) => a - b), mitte = nah.length ? nah[nah.length >> 1] : null;
    const schief = (x) => (mitte !== null && erste(x) !== null && Math.abs(erste(x) - mitte) > 3 ? 1 : 0);
    return treffer.sort((a, b) => (!!b.syncedLyrics - !!a.syncedLyrics) || (schief(a) - schief(b)) || (d ? Math.abs(a.duration - d) - Math.abs(b.duration - d) : 0)).slice(0, 6);
  },
  frage: (s) => (s.textQuelle?.startsWith('lrclib: ') ? s.textQuelle.slice(8) : s.titel || '').replace(/[\(\[][^\)\]]*[\)\]]/g, ' ').replace(/\b(official|video|music|lyrics?|audio|hd|4k|remaster(ed)?|mv|clip|visualizer|offizielles|musikvideo)\b/gi, ' ').replace(/[|｜].*$/, '').replace(/\s+/g, ' ').trim(),
};
if (typeof module !== 'undefined') module.exports = Liedtext;
