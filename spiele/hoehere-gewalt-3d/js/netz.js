// Wer ist was in der Runde, und wie kommt dieselbe Welt auf alle Bildschirme?
//   Bildschirm: zeigt die Welt (Computer, Tablet). Jeder Spieler darf seinen eigenen haben.
//   Sender:     ein Handy. Es gehört zu dem Bildschirm, vor dem es liegt („zu“).
//   Rechner:    genau ein Bildschirm. Er steuert Mulm und rechnet die Welt, so läuft Mulm bei ihm ohne Verzögerung.
//               Alle anderen Bildschirme zeigen seine Welt etwa 0,1 s später. Beim Weitergeben wandert die ganze Welt mit.
// Bei Streit um den Rechner gewinnt der höhere „anspruch“, bei Gleichstand der kleinere Platz.
const runde = window.CoMsoleRunde || { ich: 0, spieler: [0], namen: {}, sende() {}, funke() {} };
const mehrere = () => runde.spieler.length > 1;
const nameVon = (p) => (runde.namen && runde.namen[p]) || 'Spieler ' + (p + 1);

const Netz = (() => {
  const RUECKSTAND = .1; // so viel später zeigen die anderen Bildschirme die Welt, damit kein Ruckeln durchkommt
  const rollen = new Map(), puffer = []; // rollen: Platz → { r: 'schirm' | 'sender', zu, da }
  let rolle = 'schirm', zu = null, rechner = null, anspruch = 0, allein = true, kopf = 0, letzter = 0, haken = null;

  const binSchirm = () => !mehrere() || rolle === 'schirm';
  const binRechner = () => !mehrere() || (rechner === runde.ich && rolle === 'schirm');
  const schirme = () => [...(binSchirm() ? [runde.ich] : []), ...[...rollen].filter(([, r]) => r.r === 'schirm').map(([p]) => p)].sort((a, b) => a - b);
  const handysVon = (p) => { const l = [...rollen].filter(([, r]) => r.r === 'sender' && r.zu === p).map(([q]) => q); if (!binSchirm() && zu === p) l.push(runde.ich); return l.sort((a, b) => a - b); };
  // Gehört dieses Handy zu meinem Bildschirm? Dann spielt es seinen Ton selbst, hier im Raum
  const meinHandy = (p) => { const r = rollen.get(p); return !!r && r.r === 'sender' && (r.zu === runde.ich || schirme().length === 1); };
  // Eine Person, eine Farbe: Laptop und Handy zusammen. Teilen sich mehrere Handys einen Bildschirm, hat jedes seine eigene
  function farbeVon(p) {
    const l = schirme(), farben = new Map(); let i = 0;
    for (const s of l) { farben.set(s, i); const h = handysVon(s); if (l.length > 1 && h.length === 1) farben.set(h[0], i); else for (const q of h) farben.set(q, ++i); i++; }
    for (const q of [...runde.spieler].sort((a, b) => a - b)) if (!farben.has(q)) farben.set(q, i++);
    return PLATZ_FARBEN[(farben.get(p) ?? 0) % PLATZ_FARBEN.length];
  }

  function sageRolle(an) { if (mehrere()) runde.sende({ k: 'rolle', r: rolle, zu, da: haken.dabei() ? 1 : 0 }, an); }
  function sageRechner(an) { if (mehrere() && rechner === runde.ich) runde.sende({ k: 'rechner', n: anspruch }, an); }
  function setze(platz, n) { const vorher = rechner; rechner = platz; anspruch = n; puffer.length = 0; letzter = performance.now(); if (vorher !== platz) haken.beiRechner(platz, vorher); }
  function nimm(n) { setze(runde.ich, n); sageRechner(); }
  function wahl() { // Ein Computer wird Rechner. Sind nur Handys da, wird das erste zum Bildschirm
    if (!mehrere()) return; runde.sende({ k: 'wer' });
    setTimeout(() => { if (rechner === null && mehrere() && rolle === 'schirm' && schirme()[0] === runde.ich) nimm(anspruch); }, 350);
    setTimeout(() => {
      if (rechner !== null || !mehrere()) return;
      if (!schirme().length && runde.ich === Math.min(...runde.spieler)) werde('schirm');
      if (rolle === 'schirm') nimm(anspruch);
    }, 1600);
  }
  function werde(r, platz = null) { rolle = r; zu = r === 'sender' ? platz : null; if (r === 'sender' && rechner === runde.ich) rechner = null; sageRolle(); if (rechner === null) wahl(); haken.beiRollen(); }
  function gib(platz) { const d = haken.stand(); setze(platz, anspruch + 1); runde.sende({ k: 'stab', an: platz, n: anspruch, w: d }); }
  // Steuerung übernehmen. auto = nur, wenn gerade niemand spielt. Antwortet der Rechner nicht, geht es mit dem letzten Stand weiter
  function will(auto) {
    if (!mehrere() || !binSchirm() || binRechner()) return;
    if (rechner === null) return nimm(anspruch + 1);
    const alt = rechner, n = anspruch; runde.sende({ k: 'will', auto: auto ? 1 : 0 }, rechner);
    setTimeout(() => { if (rechner === alt && anspruch === n && performance.now() - letzter > 1200) { const l = puffer[puffer.length - 1]; if (l) haken.uebernimm(l.d); nimm(n + 1); } }, 1000);
  }

  const frueh = []; // was ankommt, bevor das Spiel geladen ist
  runde.beiDaten = (d, von) => {
    if (!haken) { if (d.k !== 's' && d.k !== 'w') frueh.push([d, von]); return; }
    if (d.k === 'rolle') { rollen.set(von, { r: d.r, zu: d.zu, da: !!d.da }); if (d.r === 'sender' && rechner === von) { rechner = null; wahl(); } haken.beiRollen(); }
    else if (d.k === 'wer') { sageRolle(von); sageRechner(von); }
    else if (d.k === 'rechner') { if (rechner === null || d.n > anspruch || (d.n === anspruch && von <= rechner)) { if (rechner !== von || anspruch !== d.n) setze(von, d.n); } else sageRechner(); }
    else if (d.k === 'will') { if (rechner === runde.ich && (!d.auto || !haken.spielt())) gib(von); }
    else if (d.k === 'stab') { if (d.n > anspruch) { if (d.an === runde.ich) haken.uebernimm(d.w); setze(d.an, d.n); } }
    else if (d.k === 'w') {
      if (!binSchirm() || von === runde.ich) return;
      if (rechner === null || d.n > anspruch) setze(von, d.n);
      if (von !== rechner || d.n !== anspruch) return;
      letzter = performance.now(); const l = puffer[puffer.length - 1];
      if (l && d.w.t < l.d.t - 1) puffer.length = 0; // neu begonnen
      else if (l && d.w.t < l.d.t) return; // überholt
      else if (l && d.w.t === l.d.t) puffer.pop(); // die Welt steht still
      puffer.push({ d: d.w, z: d.z }); if (puffer.length > 14) puffer.shift(); if (!l || l.z !== d.z) haken.beiZustand();
    } else if (d.k === 'e') { if (binSchirm() && von === rechner) haken.ereignisse(d.l); }
    else haken.beiDaten(d, von);
  };
  runde.beiSpielern = (l) => {
    if (!haken) return;
    const warAllein = allein, stand = puffer[puffer.length - 1]; allein = l.length < 2;
    for (const p of [...rollen.keys()]) if (!l.includes(p)) rollen.delete(p);
    if (zu !== null && !l.includes(zu)) zu = null;
    if (allein) { if (rechner !== null && rechner !== runde.ich && stand && binSchirm()) haken.uebernimm(stand.d); rollen.clear(); rechner = null; puffer.length = 0; }
    else if (warAllein && haken.dabei()) { rolle = 'schirm'; nimm(anspruch + 1); } // jemand kommt mitten im Spiel dazu
    else if (rechner !== null && !l.includes(rechner)) { // der Rechner ist weg: der erste, der mitspielt, macht mit seinem Stand weiter
      const dabei = schirme().filter((p) => (p === runde.ich ? haken.dabei() : rollen.get(p).da)); rechner = null;
      if ((dabei[0] ?? schirme()[0]) === runde.ich) { if (stand) haken.uebernimm(stand.d); nimm(anspruch + 1); } else wahl();
    } else if (rechner === null) wahl();
    sageRolle(); sageRechner(); haken.beiSpielern(l); haken.beiRollen();
  };

  // ---------- Welt verschicken und nachspielen ----------
  let sendeUhr = 0;
  function schicke(dt, w, kam, z) { // nur der Rechner. Läuft die Welt, 22-mal in der Sekunde, sonst selten
    const andere = schirme().filter((p) => p !== runde.ich); if (!andere.length) return;
    if ((sendeUhr += dt) < (z === 'spiel' ? .045 : .3)) return; sendeUhr = 0;
    runde.funke({ k: 'w', n: anspruch, z, w: packe(w, kam) }, andere.length === 1 ? andere[0] : undefined);
  }
  function spieleNach(dt, w) { // alle anderen Bildschirme: zwischen zwei Ständen gleiten. Antwort: wo die Kamera steht
    if (!puffer.length) return null;
    const ende = puffer[puffer.length - 1].d, soll = ende.t - RUECKSTAND, ab = soll - kopf;
    kopf = Math.abs(ab) > .6 ? soll : kopf + dt + (ab - dt) * Math.min(1, dt * 2.5); kopf = Math.min(kopf, ende.t);
    let i = puffer.findIndex((p) => p.d.t >= kopf); if (i < 0) i = puffer.length - 1;
    const b = puffer[i].d, a = i ? puffer[i - 1].d : b; w.zeit = kopf;
    return entpacke(w, b, a, a === b || b.t <= a.t ? 1 : klemm((kopf - a.t) / (b.t - a.t), 0, 1));
  }
  function start(h, handy) { haken = h; rolle = handy ? 'sender' : 'schirm'; allein = !mehrere(); for (const [d, von] of frueh.splice(0)) runde.beiDaten(d, von); if (!allein) { sageRolle(); if (rechner === null) wahl(); else runde.sende({ k: 'wer' }); } }
  return {
    start, werde, will, gib, schicke, spieleNach, sageRolle, binSchirm, binRechner, schirme, handysVon, meinHandy, farbeVon,
    funke(d) { const s = schirme().filter((p) => p !== runde.ich); if (s.length) runde.funke(d, s.length === 1 ? s[0] : undefined); }, // an alle Bildschirme
    rolleVon: (p) => rollen.get(p), get zu() { return zu; }, get rechner() { return rechner; }, get anspruch() { return anspruch; },
    get rechnerZustand() { const l = puffer[puffer.length - 1]; return l ? l.z : null; }, get stille() { return (performance.now() - letzter) / 1000; },
  };
})();
