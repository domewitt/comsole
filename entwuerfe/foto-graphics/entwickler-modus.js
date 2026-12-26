
// ---------- Entwickler-Modus (nur in den Artefakten, nicht im Spiel): Fotos automatisch einsetzen ----------
{
  // Ein gezeichnetes „Foto“, dessen Oberkante die gewünschte Linie ist
  const einsetzen = linie => {
    const xs = linie.map(q => q[0]), ys = linie.map(q => q[1]), x0 = Math.min(...xs) - 60, y0 = Math.min(...ys, 0) - 60, W = Math.round(Math.max(...xs) - x0 + 60), H = Math.round(Math.max(...ys, 0) - y0 + 110);
    const l = leinwand(W, H), c = l.getContext('2d'); c.fillStyle = '#e8e4da'; c.fillRect(0, 0, W, H);
    c.beginPath(); linie.forEach((q, i) => i ? c.lineTo(q[0] - x0, q[1] - y0) : c.moveTo(q[0] - x0, q[1] - y0)); c.lineTo(linie.at(-1)[0] - x0, Math.max(...ys, 0) + 34 - y0); c.lineTo(linie[0][0] - x0, Math.max(...ys, 0) + 34 - y0);
    c.fillStyle = ['#c98a2c', '#4f7d4a', '#3f86b8', '#a94a66', '#7a62b3', '#b8553a', '#2f8f86'][nr % 7]; c.fill(); c.save(); c.clip(); for (let k = 0; k < 300; k++) { c.fillStyle = k % 2 ? '#ffffff22' : '#00000022'; c.fillRect(Math.random() * W, Math.random() * H, 4 + Math.random() * 24, 4); } c.restore();
    if (phase === 'sucher') sucheZu();
    setzeTeil(l); teil.s = Math.max(W, H) / 480; teil.w = 0; teil.x = x0 + W / 2; teil.y = y0 + H / 2;
  };
  // Verzerrungen, von milde bis grob
  const verzerrt = (L, staerke, art) => L.hilfe.map(([x, y]) => {
    const m = L.b[0] / 2, s = staerke;
    return [[x, y - s], [x, y + s], [x + s, y], [x - s, y], [x, y * (1 - s / 160)], [x, y * (1 + s / 160)], [(x - m) * (1 - s / 300) + m, y], [x, y - s * Math.max(0, 1 - Math.abs(x - m * 1.2) / 40) * 1.6]][art];
  });
  const faellt = L => { const linie = profil(); if (!linie) return null; const w = []; return !!pruefe(baueStunt(nr, L.hilfe), nachsicht(linie, L.hilfe, STUFEN[stufe].zug), w); };
  const zaehler = [0, 0, 0];
  function richtig() { if (phase !== 'warte' && phase !== 'schieben') return; einsetzen(LUECKEN[nr].hilfe); freigeben(); }
  function schlecht(s) {
    if (phase !== 'warte' && phase !== 'schieben') return;
    stufe = s; const L = LUECKEN[nr];
    // Für jede Art die mildeste Verzerrung suchen, die auf dieser Stufe zum Sturz führt; jeder Druck nimmt die nächste
    for (let versuch = 0; versuch < 8; versuch++) {
      const art = zaehler[s]++ % 8;
      for (let staerke = 4; staerke <= 90; staerke += 4) {
        einsetzen(verzerrt(L, staerke, art));
        if (faellt(L)) { freigeben(); return; }
      }
    }
    verwerfen(); meldung = 'Dev: Hier führt keine Verzerrung zum Sturz.';
  }
  const leiste = document.body.appendChild(document.createElement('div'));
  leiste.id = 'dev';
  leiste.style.cssText = 'position:fixed;left:8px;top:calc(env(safe-area-inset-top, 0px) + 64px);display:flex;flex-direction:column;align-items:flex-start;gap:6px;z-index:5';
  const knopf = (text, tu) => { const e = leiste.appendChild(document.createElement('button')); e.textContent = text; e.onclick = tu; e.style.cssText = 'font-size:12px;padding:6px 10px;opacity:.85'; return e; };
  let offenDev = true;
  knopf('🛠 Dev', () => { offenDev = !offenDev; });
  const rest = [knopf('✅ richtig', richtig), knopf('💥 schlecht: Leicht', () => schlecht(0)), knopf('💥 schlecht: Mittel', () => schlecht(1)), knopf('💥 schlecht: Genau', () => schlecht(2))];
  setInterval(() => { const da = phase === 'warte' || phase === 'schieben'; leiste.style.display = da ? 'flex' : 'none'; rest.forEach(e => e.style.display = offenDev ? '' : 'none'); }, 150);
}
