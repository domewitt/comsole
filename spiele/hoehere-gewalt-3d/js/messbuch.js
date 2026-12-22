// Mulms Messbuch: Wer etwas löst, bekommt die Seite dazu, mit Gesetz, Skizze und den eigenen Messwerten.
// Die Welt hat einen echten Maßstab: 5 Einheiten = 1 Meter. So stimmen die Knotenabstände, und Mulm ist 34 cm groß.
const Messbuch = (() => {
  const komma = (v, n = 1) => v.toFixed(n).replace('.', ','), hz = (f, n = 1) => komma(f, n) + ' Hz', cm = (f) => komma(SCHALL / f * 50, 0) + ' cm';
  const TAU = Math.PI * 2;
  let q = null; // Zeichenfläche der Skizze, 440 × 130
  const linie = (f, farbe, breit = 3, von = 0, bis = 440) => { q.strokeStyle = farbe; q.lineWidth = breit; q.beginPath(); for (let a = von; a <= bis; a += 2) q.lineTo(a, f(a)); q.stroke(); };
  const text = (t, a, b, farbe = '#f4ead2', g = 14) => { q.fillStyle = farbe; q.font = `600 ${g}px "Avenir Next",sans-serif`; q.textAlign = 'center'; q.fillText(t, a, b); };
  const A = '#ffc45c', B = '#4fd8ff', C = '#9be564';
  const verhaeltnis = (r, name, i, t) => { const y = 26 + i * 40; linie((a) => y + 9 * Math.sin(a / 440 * TAU * 6), A + '99', 2, 0, 360); linie((a) => y + 9 * Math.sin(a / 440 * TAU * 6 * r), B, 2, 0, 360); text(name, 402, y + 5); };

  const SEITEN = [
    { id: 'stehend', titel: 'Stehende Welle', tipp: 'Bring in der Sandschlucht zwei Töne zur Deckung.', formel: 'd = v / (2 · f)',
      was: 'Laufen zwei gleiche Wellen gegeneinander, bleibt das Muster stehen. An den Knoten ist die Luft ruhig, dort sammelt sich der Sand. v ist die Schallgeschwindigkeit, 343 m/s.',
      alltag: 'Gitarrensaite, Orgelpfeife, und die kalten Stellen in der Mikrowelle.', ehrlich: 'Echter Schall bewegt nur feinen Staub so. Einen Troll trägt er nicht.',
      skizze(t) { linie((a) => 60 + 38 * Math.sin(a / 440 * TAU * 2) * Math.cos(t * 5), A); linie((a) => 60 - 38 * Math.sin(a / 440 * TAU * 2) * Math.cos(t * 5), A + '44', 2); q.fillStyle = C; for (let i = 0; i < 5; i++) { q.beginPath(); q.arc(i * 110, 60, 6, 0, TAU); q.fill(); } linie(() => 112, '#f4ead2', 2, 110, 220); text('d', 165, 106); } },
    { id: 'schwebung', titel: 'Schwebung', tipp: 'Halte zwei fast gleiche Töne nebeneinander und hör auf das Wummern.', formel: 'Schläge pro Sekunde = |f₁ − f₂|',
      was: 'Zwei fast gleiche Töne laufen mal im Takt und mal dagegen. Du hörst ein Wummern. Wird es langsamer, kommst du näher.',
      alltag: 'So stimmt man Gitarre und Klavier, ganz ohne Messgerät.', ehrlich: 'Das Wummern ist echt. Es entsteht aus den beiden Tönen, das Spiel macht es nicht nach.',
      skizze(t) { const h = (a) => 44 * Math.abs(Math.cos(a / 440 * Math.PI * 2 - t)); linie((a) => 62 + h(a) * Math.sin(a * .42), B, 2); linie((a) => 62 - h(a), A, 2); linie((a) => 62 + h(a), A, 2); } },
    { id: 'resonanz', titel: 'Resonanz', tipp: 'Finde den Eigenton der Glastür.', formel: 'Güte Q = f₀ / Bandbreite',
      was: 'Jedes Ding schwingt am liebsten mit seiner Eigenfrequenz f₀. Triffst du sie, kommt mit jeder Schwingung Energie dazu, bis das Glas reißt. Je höher die Güte, desto genauer musst du treffen.',
      alltag: 'Schaukel, Radioempfang, klappernde Armaturen im Auto. Hohe Türme haben Dämpfer dagegen.', ehrlich: 'Echte Weingläser haben eine viel höhere Güte. Man muss sie aufs Hertz genau treffen, und zwar sehr laut.',
      skizze(t) { const s = 220 + 170 * Math.sin(t * .7), k = (a) => 112 - 96 / (1 + ((a - 220) / 30) ** 2); linie(k, A); q.fillStyle = B; q.beginPath(); q.arc(s, k(s), 7, 0, TAU); q.fill(); text('f₀', 220, 128); } },
    { id: 'wandern', titel: 'Wandernde Knoten', tipp: 'Sende in der Sandschlucht ein paar Hertz höher als die Kiste.', formel: 'Stufen pro Sekunde = f₁ − f₂',
      was: 'Sind die Töne nicht ganz gleich, wandert das Muster zum tieferen Ton. Bei 3 Hz Unterschied zieht jede Sekunde dreimal eine Stufe vorbei. Tempo = Unterschied · Knotenabstand.',
      alltag: 'Mit diesem Trick bewegt man im Labor Tropfen, ohne sie anzufassen.', ehrlich: 'Die Geschwindigkeit stimmt. Nur die Tragkraft ist erfunden.',
      skizze(t) { const v = (t * 40) % 110; linie((a) => 60 + 36 * Math.sin((a - v) / 440 * TAU * 2) * Math.cos(t * 9), A); q.fillStyle = C; for (let i = -1; i < 5; i++) { q.beginPath(); q.arc(i * 110 + v, 60, 6, 0, TAU); q.fill(); } text('f₁ höher', 40, 124, B); text('f₂ tiefer', 398, 124, B); text('→', 220, 124, C, 24); } },
    { id: 'ausloeschung', titel: 'Auslöschung', tipp: 'Bring das Horn im Windkanal mit seinem eigenen Ton zum Schweigen.', formel: 'p₁ + p₂ = 0 bei 180° Versatz',
      was: 'Berg trifft auf Tal, und beide heben sich auf. Dafür müssen Frequenz und Stärke gleich sein und die Phase um eine halbe Schwingung versetzt.',
      alltag: 'Kopfhörer mit Geräuschunterdrückung rechnen den Gegenschall ständig neu aus.', ehrlich: 'In echt klappt das nur an einzelnen Orten. Daneben wird es dafür lauter.',
      skizze(t) { const ph = Math.PI * Math.min(1, (t * .35) % 1.6), f = (a) => 16 * Math.sin(a / 24 - t * 3), g = (a) => 16 * Math.sin(a / 24 - t * 3 + ph); linie((a) => 22 + f(a), A, 2); linie((a) => 58 + g(a), B, 2); linie((a) => 104 + (f(a) + g(a)) * .75, C); text(Math.round(ph / Math.PI * 180) + '°', 415, 46); } },
    { id: 'verstaerkung', titel: 'Überlagerung', tipp: 'Trefft einen Störer zu zweit mit demselben Ton.', formel: '2 × Druck = 4 × Intensität = +6 dB',
      was: 'Schwingen zwei gleich starke Wellen im Takt, verdoppelt sich der Schalldruck. Die Intensität wächst mit dem Quadrat, also vierfach.',
      alltag: 'Darum brüllt eine Lautsprecherwand so weit, und darum haben Funkmasten viele kleine Antennen.', ehrlich: 'Vierfach gilt nur dort, wo die Wellen im Takt ankommen. Energie entsteht dabei keine, sie fehlt woanders.',
      skizze(t) { const f = (a) => 13 * Math.sin(a / 24 - t * 3); linie((a) => 18 + f(a), A, 2); linie((a) => 48 + f(a), B, 2); linie((a) => 98 + 2 * f(a), C); } },
    { id: 'intervalle', titel: 'Harmonie ist Bruchrechnen', tipp: 'Öffne das Tor mit drei Klängen.', formel: 'Quarte 4:3 · Quinte 3:2 · Oktave 2:1',
      was: 'Bei einfachen Brüchen passen die Schwingungen nach kurzer Zeit wieder zusammen. Mit dem Grundton kannst du jeden Klang ausrechnen: 264 Hz · 3/2 = 396 Hz.',
      alltag: 'Das wussten schon die Pythagoreer, sie teilten dafür Saiten.', ehrlich: 'Klaviere mogeln: Ihre Quinte ist 1,498 statt 1,5, damit alle Tonarten spielbar sind.',
      skizze(t) { verhaeltnis(2, '2 : 1', 0, t); verhaeltnis(3 / 2, '3 : 2', 1, t); verhaeltnis(4 / 3, '4 : 3', 2, t); } },
    { id: 'schweben', titel: 'Schweben auf Schall', tipp: 'Fahr mit dem Tonfloß.', formel: 'Strahlungsdruck p = 2 · I / v',
      was: 'Schall drückt ein kleines bisschen auf alles, was ihn zurückwirft. Mit genug Intensität I trägt er Dinge. Tiefe Töne haben lange Wellen, darum ist das Floß dann breiter.',
      alltag: 'Labore lassen so Tropfen schweben, um sie berührungsfrei zu untersuchen.', ehrlich: 'In echt nimmt man Ultraschall und Kügelchen von wenigen Millimetern. Für einen Troll bräuchte es rund 160 dB, lauter als ein Düsenjet neben dir.',
      skizze(t) { for (let i = 0; i < 5; i++) { const r = (t * 34 + i * 26) % 130; q.strokeStyle = A; q.globalAlpha = 1 - r / 130; q.lineWidth = 3; q.beginPath(); q.arc(120, 140, r, -1.3, -.35); q.stroke(); q.beginPath(); q.arc(320, 140, r, Math.PI + .35, Math.PI + 1.3); q.stroke(); } q.globalAlpha = 1; q.fillStyle = C; q.beginPath(); q.roundRect(180, 52 + 3 * Math.sin(t * 3), 80, 9, 4); q.fill(); } },
  ];

  let werte = {}; try { werte = JSON.parse(localStorage.getItem('messbuch3d')) || {}; } catch { /* leer anfangen */ }
  let war = {}, dauer = {}, letzt = {};
  // Schaut der Welt zu und schreibt eine Seite, sobald etwas gelingt. Antwort: Nummer einer ganz neuen Seite oder -1
  function schau(w, dt) {
    let neu = -1;
    const an = [...w.sender.values()].filter((s) => s.an), auf = (z) => an.find((s) => s.ziel === z);
    const wenn = (id, ja, zeilen) => { if (ja && !war[id]) { const nr = SEITEN.findIndex((s) => s.id === id); if (!werte[id]) neu = nr; werte[id] = zeilen(); try { localStorage.setItem('messbuch3d', JSON.stringify(werte)); } catch { /* egal */ } } war[id] = ja; };
    const lang = (id, ja, sek) => (dauer[id] = ja ? (dauer[id] || 0) + dt : 0) > sek;
    { const s = auf('glas'); if (s) letzt.glas = s.f; }
    const a = w.welle;
    wenn('stehend', a.fest > .95 && a.kraft > 0, () => [['Frequenz', hz(w.trichter.f)], ['Knotenabstand', cm(w.trichter.f)], ['Stufen', knoten(a).length]]);
    const sw = an.find((s) => ['trichter', 'laerm', 'glas'].includes(s.ziel) && s.delta !== null && Math.abs(s.delta) >= 1.5 && Math.abs(s.delta) < 9);
    if (sw) letzt.sw = [sw.f, sw.delta];
    wenn('schwebung', lang('schwebung', !!sw, .8), () => [['Dein Ton', hz(letzt.sw[0])], ['Gegenton', hz(letzt.sw[0] - letzt.sw[1])], ['Wummern', komma(Math.abs(letzt.sw[1])) + ' pro Sekunde']]);
    wenn('resonanz', w.glas.kaputt, () => [['Eigenton', hz(w.glas.f, 0)], ...(letzt.glas ? [['Dein Ton', hz(letzt.glas)]] : []), ['Güte des Glases', Math.round(w.glas.f / 22)]]);
    const d = a.delta === null ? 0 : a.delta;
    wenn('wandern', lang('wandern', a.fest > .8 && Math.abs(d) > .8, 1), () => [['Unterschied', hz(Math.abs(d))], ['Knotenabstand', cm(w.trichter.f)], ['Tempo der Stufen', komma(Math.abs(d) * a.sp / METER, 1) + ' m/s']]);
    wenn('ausloeschung', w.laerm.fang, () => [['Frequenz', hz(w.laerm.f, 0)], ['Versatz', '180°'], ['Dauer einer Schwingung', komma(1000 / w.laerm.f, 2) + ' ms']]);
    wenn('verstaerkung', w.zeit - (w.gemeinsam ?? -9) < .1, () => [['Sender', an.length], ...(an[0] ? [['Gemeinsamer Ton', hz(an[0].f)]] : []), ['Gewinn', '+6 dB']]);
    wenn('intervalle', w.tor.offen, () => [['Grundton', hz(TOR_TON, 0)], ...KLAENGE.map((k) => [k.name + ' ' + k.text, hz(k.r * TOR_TON, 0)])]);
    wenn('schweben', lang('schweben', w.floss.fest > .9 && w.mulm.auf === 'floss', .8), () => [['Frequenz', hz(w.floss.f)], ['Wellenlänge', komma(SCHALL / w.floss.f * 100, 0) + ' cm'], ['Breite des Floßes', komma(flossHalb(w.floss.f) * 2 / METER * 100, 0) + ' cm']]);
    return neu;
  }
  function html(nr) {
    const s = SEITEN[nr], w = werte[s.id], kopf = `<p class="blatt">Mulms Messbuch · Seite ${nr + 1} von ${SEITEN.length} · ${SEITEN.filter((z) => werte[z.id]).length} gefüllt</p>`;
    if (!w) return `${kopf}<h2>Noch leer</h2><p>${s.tipp}</p>`;
    return `${kopf}<h2>${s.titel}</h2><canvas class="skizze" id="skizze"></canvas><p class="formel">${s.formel}</p><p>${s.was}</p><dl>${w.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p><b>Im Alltag:</b> ${s.alltag}</p><p><b>Ehrlich gesagt:</b> ${s.ehrlich}</p>`;
  }
  function zeichne(nr, t) {
    const c = document.getElementById('skizze'); if (!c || !SEITEN[nr]) return;
    if (c.width !== 880) { c.width = 880; c.height = 270; }
    q = c.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, 440, 135); q.lineJoin = 'round'; SEITEN[nr].skizze(t);
  }
  return { schau, html, zeichne, seiten: SEITEN.length, titel: (nr) => SEITEN[nr].titel, get voll() { return SEITEN.filter((s) => werte[s.id]).length; }, vergiss() { war = {}; dauer = {}; letzt = {}; } };
})();
