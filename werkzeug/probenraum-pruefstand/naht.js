// Die Originalspuren kommen in Stücken vom Gerät: Hört man die Nähte? Dauertöne als Spuren, am Ausgang mitgeschnitten, Pegel je Millisekunden-Fenster
(async () => {
  const a = await require('./seite.js')(), { pg } = a; const r = await pg.evaluate(async () => {
    const B = window.Probenraum, s = Demo.liste[0](), n = 60 * 44100, ton = (f) => [0, 1].map(() => Float32Array.from({ length: n }, (_, i) => 0.2 * Math.sin(2 * Math.PI * f * i / 44100))), leer = [new Float32Array(n), new Float32Array(n)];
    delete s.demo; Object.assign(s, { id: 'naht', echt: true, aufSchlag: 1 }); B.oeffne(s); B.Spuren_.setze('naht', [leer, leer, ton(1000), leer]); audio(); B.waehleStil('original'); await new Promise((ok) => setTimeout(ok, 800)); B.Spieler.los(0, false);
    const p = ac.createScriptProcessor(4096, 1, 1), X = []; B.Spieler.L.orig.connect(p); p.connect(ac.destination); p.onaudioprocess = (e) => X.push(new Float32Array(e.inputBuffer.getChannelData(0))); await new Promise((ok) => setTimeout(ok, 21000));
    const Q = B.Spieler.L.runden[0].quellen[2], x = new Float32Array(X.length * 4096); X.forEach((y, i) => x.set(y, i * 4096)); const w = Math.round(ac.sampleRate / 1000) * 4, L = []; for (let i = ac.sampleRate * 1.5 | 0; i + w < x.length; i += w) { let q = 0; for (let j = 0; j < w; j++) q += x[i + j] ** 2; L.push(Math.sqrt(q / w)); }
    const m = [...L].sort((a, b) => a - b)[L.length >> 1]; return { stuecke: Q.stuecke, spaet: Q.spaet || 0, laut: m, tief: Math.min(...L) / m, hoch: Math.max(...L) / m };
  });
  console.log(JSON.stringify(r)); const ok = r.stuecke >= 5 && !r.spaet && r.laut > 0.01 && r.tief > 0.97 && r.hoch < 1.03 && !a.fehler.length; console.log(ok ? 'gut: keine Naht zu hören' : 'SCHLECHT'); await a.ende(); process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
