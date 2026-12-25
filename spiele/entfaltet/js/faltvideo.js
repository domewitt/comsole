// Falt-Videos fürs Faltblatt: echte Origami-Anleitungen, Schritt für Schritt vorgeführt.
// Das Blatt ist eine Liste flacher Flächen, unten zuerst. Eine Faltung teilt sie an einer Linie und spiegelt eine Seite.
// Fläche: { p Ecken, v 1 = rote Seite oben, -1 = weiße, e Name des Teils }
const { sin, cos, PI, abs, hypot, max, min } = Math, W2 = Math.SQRT2, H2 = W2 / 2;
const seite = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const flaeche = p => { let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return s; };
// Punkt um die Linie a–b drehen: w 0 liegt, PI ist umgeklappt. Liefert auch die Höhe über dem Tisch
function klapp(p, a, b, w) { const l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, d = (p[0] - a[0]) * nx + (p[1] - a[1]) * ny, k = d * (cos(w) - 1); return [p[0] + nx * k, p[1] + ny * k, abs(d) * sin(w)]; }
function teile(p, a, b) { const l = [], r = []; p.forEach((q, i) => { const n = p[(i + 1) % p.length], s = seite(q, a, b), t = seite(n, a, b); if (s >= -1e-6) l.push(q); if (s <= 1e-6) r.push(q); if (s * t < 0 && abs(s) > 1e-6 && abs(t) > 1e-6) { const u = s / (s - t), m = [q[0] + (n[0] - q[0]) * u, q[1] + (n[1] - q[1]) * u]; l.push(m); r.push(m); } }); const gut = q => q.length > 2 && abs(flaeche(q)) > 1e-4 ? q : null; return [gut(l), gut(r)]; }
const blatt = (p, e = 'blatt') => [{ p, v: -1, e }], rechteck = (w, h) => blatt([[-w, -h], [w, -h], [w, h], [-w, h]]), spiegle = p => p.map(([x, y]) => [-x, y]);
// ---- Handgriffe. falte: Linie a–b, m ein Punkt auf der Seite, die sich bewegt
const falte = (a, b, m, mehr = {}) => ({ art: 'falte', a, b, m, ...mehr }), knick = (a, b, m, mehr = {}) => falte(a, b, m, { knick: true, ...mehr }), wende = { art: 'wende' }, dreh = w => ({ art: 'dreh', w });
// Mehrere Flächen gleichzeitig umlegen. weg: Teile, die dabei ersetzt werden, neu: [von, nach, Seite (2 heißt immer rot), Name]
const lege = (weg, neu) => ({ art: 'lege', weg, neu }), beide = l => l.flatMap(([a, b, v, e]) => [[a, b, v, e], [spiegle(a), spiegle(b), v, e]]);

// Wie lege, aber das Papier richtet sich auf: Die Flächen sehen schräg gesehen kürzer aus
const raum = (neu, weg = null) => ({ ...lege(weg, neu), raum: true });

// ---- Kranich
const O = [0, 0], P = [0, -W2], R = [H2, -H2], A = [W2 - 1, 1 - W2], M = [0, 1 - W2], S = [0, 2 - W2], k = .1989, E = [.182, -.499];
const klappe = (v, h, f = 'fluegel') => [...beide([[[O, A, P], [O, A, P], h, 'mitte'], [[A, R, P], [A, M, P], h, 'mitte'], [[O, A, M], [O, A, M], v, 'mitte'], [[M, A, P], [M, A, S], v, f], [[A, R, P], [A, M, S], v, f]])];
const kranich = { name: 'Kranich', blatt: () => blatt([[0, -W2], [W2, 0], [0, W2], [-W2, 0]]), schritte: [
  ['Nimm ein quadratisches Blatt. Knicke beide Diagonalen und öffne sie wieder.', knick([0, -2], [0, 2], [1, 0]), knick([-2, 0], [2, 0], [0, 1])],
  ['Knicke es auch zweimal in der Mitte, längs und quer.', knick([-1, -1], [1, 1], [-1, 1]), knick([-1, 1], [1, -1], [1, 1])],
  ['Schiebe alle vier Ecken unten zusammen. Es wird ein kleines Quadrat.', lege(null, [[[O, R, P, [-H2, -H2]], [O, R, P, [-H2, -H2]], -1, 'd'], ...beide([[[O, R, [W2, 0]], [O, R, P], -1, 'c'], [[O, [W2, 0], [H2, H2]], [O, P, R], -1, 'b'], [[O, [H2, H2], [0, W2]], [O, R, P], -1, 'a']])])],
  ['Falte die unteren Kanten der oberen Lage zur Mitte und öffne sie wieder.', knick(P, A, R, { wer: ['a', 'b'] }), knick(P, [-A[0], A[1]], [-1, -.7], { wer: ['a', 'b'] })],
  ['Zieh die untere Spitze nach oben. Die Seiten klappen dabei von selbst nach innen.', lege(['a', 'b'], klappe(1, -1))],
  ['Dreh das Blatt um und mach hinten dasselbe.', wende, lege(['c', 'd'], klappe(1, -1, 'vorn'))],
  ['Falte die schmalen Kanten zur Mitte, vorn und hinten. So werden Hals und Schwanz schlank.', falte(P, [k, 1 - W2], [.4, -.4], { wer: null }), falte(P, [-k, 1 - W2], [-.4, -.4], { wer: null })],
  ['Knick die beiden unteren Spitzen nach außen oben: Hals und Schwanz.', falte(M, E, P, { nur: 1, hinten: true, neu: 'hals' }), falte(M, [-E[0], E[1]], P, { nur: -1, hinten: true, neu: 'schwanz' })],
  ['Knick die Spitze vom Hals nach unten. Das ist der Kopf.', falte([.5515, .049], [1.5477, -.038], [.766, .229], { wer: ['hals'], aussen: true })],
  ['Klapp den vorderen Flügel herunter, den hinteren genauso. Zieh beide etwas auseinander. Fertig.', falte([-2, -.02], [2, -.02], [0, .5], { wer: ['vorn'], aussen: true })] ], ende: 'kranich' };

// ---- Frosch: ein Rechteck, doppelt so hoch wie breit
const C = [0, .5], frosch = { name: 'Frosch', blatt: () => rechteck(.5, 1), schritte: [
  ['Nimm ein Rechteck, doppelt so lang wie breit. Knicke oben beide Diagonalen.', knick([-.5, 0], [.5, 1], [-.5, 1]), knick([.5, 0], [-.5, 1], [.5, 1])],
  ['Knicke das obere Quadrat einmal quer nach hinten.', knick([-1, .5], [1, .5], [0, 1], { hinten: true })],
  ['Drück die Seiten nach innen. Oben entsteht ein Dach.', lege(null, [[[[-.5, -1], [.5, -1], [.5, 0], [-.5, 0]], [[-.5, -1], [.5, -1], [.5, 0], [-.5, 0]], -1, 'rumpf'], [[[-.5, 0], [.5, 0], C], [[-.5, 0], [.5, 0], C], -1, 'dach'], ...beide([[[[.5, 0], [.5, .5], C], [[.5, 0], [0, 0], C], -1, 'innen'], [[[.5, 1], [.5, .5], C], [[.5, 0], [0, 0], C], -1, 'bein'], [[[.5, 1], [0, 1], C], [[.5, 0], [0, 0], C], -1, 'bein']])])],
  ['Falte die beiden Spitzen nach oben. Das sind die Vorderbeine.', falte(O, [.27, .21], [.5, 0], { wer: ['bein'], nur: 1 }), falte(O, [-.27, .21], [-.5, 0], { wer: ['bein'], nur: -1 })],
  ['Falte die Seiten zur Mitte, unter die Beine.', falte([.25, -2], [.25, 2], [1, 0], { wer: ['rumpf', 'dach', 'innen'], unter: 'bein' }), falte([-.25, -2], [-.25, 2], [-1, 0], { wer: ['rumpf', 'dach', 'innen'], unter: 'bein' })],
  ['Falte die untere Kante nach oben.', falte([-1, -.5], [1, -.5], [0, -1], { neu: 'unten' })],
  ['Und die Hälfte davon wieder zurück. Das ist die Sprungfeder.', falte([-1, -.25], [1, -.25], [0, 0], { wer: ['unten'] })],
  ['Dreh ihn um. Drück hinten auf die Kante und lass los: Er springt.', wende] ], ende: 'frosch' };

// ---- Papierflieger
const flieger = { name: 'Papierflieger', blatt: () => rechteck(1, 1.4), schritte: [
  ['Nimm ein Rechteck, knicke es längs in der Mitte und öffne es wieder.', knick([0, -2], [0, 2], [1, 0])],
  ['Falte die oberen Ecken zur Mitte.', falte([0, 1.4], [-1, .4], [-1, 1.4]), falte([0, 1.4], [1, .4], [1, 1.4])],
  ['Falte die schrägen Kanten noch einmal zur Mitte.', falte([0, 1.4], [-1, -1.014], [-1, .4]), falte([0, 1.4], [1, -1.014], [1, .4])],
  ['Klapp die rechte Hälfte nach hinten.', falte([0, -2], [0, 2], [1, 0], { hinten: true, neu: 'hinten' }), dreh(-PI / 2)],
  ['Falte vorn und hinten einen Flügel herunter.', falte([1.1, .12], [-1.4, .3], [-1, 1], { wer: ['blatt'] }), falte([1.1, .12], [-1.4, .3], [-1, 1], { wer: ['hinten'], hinten: true })],
  ['Stell die Flügel waagerecht. Fertig zum Segeln.'] ], ende: 'flieger' };

// ---- Boot
// Einen Hut mit halber Breite a und Höhe h quer aufziehen, die Spitze liegt bei y
const hut = (a, h, y) => { const d = a * H2, o = [0, y], u = [0, y - 2 * d]; return beide([[[o, [0, y - h], [-a, y - h]], [o, [d, y - d], u], 2, 'h'], [[o, [0, y - h], [a, y - h]], [o, [d, y - d], u], 2, 'v']]).sort((p, q) => (p[3] > q[3]) - (p[3] < q[3])); };
const boot = { name: 'Boot', blatt: () => rechteck(1.06, 1.5), schritte: [
  ['Nimm ein Rechteck und falte es in der Mitte nach unten.', falte([-2, 0], [2, 0], [0, 1], { neu: 'v' })],
  ['Falte die oberen Ecken zur Mitte.', falte([0, 0], [-1.06, -1.06], [-1.06, 0], { neu: 'ecke' }), falte([0, 0], [1.06, -1.06], [1.06, 0], { neu: 'ecke' })],
  ['Schlag den Rand vorn hoch und hinten auch. Das ist schon ein Hut.', falte([-2, -1.06], [2, -1.06], [0, -1.5], { wer: ['v'] }), falte([-2, -1.06], [2, -1.06], [0, -1.5], { wer: ['blatt'], hinten: true })],
  ['Zieh den Hut in der Mitte auseinander und leg ihn quer flach. Es wird ein Quadrat.', lege(null, hut(1.06, 1.06, 0))],
  ['Falte die untere Spitze vorn nach oben und die hintere nach hinten.', falte([-2, -.75], [2, -.75], [0, -1.4], { wer: ['v'] }), falte([-2, -.75], [2, -.75], [0, -1.4], { wer: ['h'], hinten: true })],
  ['Zieh wieder in der Mitte auseinander und leg es quer flach.', lege(null, hut(.75, .75, 0))],
  ['Fass die beiden oberen Spitzen und zieh sie auseinander. Das Boot klappt auf.', lege(null, [[[[0, 0], [.53, -.53], [-.53, -.53]], [[0, 0], [.53, -.53], [-.53, -.53]], -1, 'segel'], [[[0, -1.06], [.53, -.53], [-.53, -.53]], [[0, -.53], [.53, -1.06], [-.53, -1.06]], 2, 'rumpf'], ...beide([[[[0, 0], [.53, -.53], [0, -1.06]], [[1.06, -.53], [.53, -1.06], [0, -.53]], 2, 'rumpf']])])],
  ['Drück den Boden etwas auseinander, dann steht es und schwimmt.'] ], ende: 'boot' };

// ---- Greifer, auch Himmel und Hölle genannt
const ecken = r => [[r, r], [-r, r], [-r, -r], [r, -r]], greifer = { name: 'Greifer', blatt: () => rechteck(1, 1), schritte: [
  ['Nimm ein Quadrat. Knicke beide Diagonalen und öffne sie wieder.', knick([-1, -1], [1, 1], [-1, 1]), knick([-1, 1], [1, -1], [1, 1])],
  ['Falte alle vier Ecken zur Mitte.', ...ecken(1).map(([x, y]) => falte([x, 0], [0, y], [x, y]))],
  ['Dreh das Blatt um.', wende],
  ['Falte die vier neuen Ecken wieder zur Mitte.', falte([.5, -2], [.5, 2], [1, 0]), falte([-2, .5], [2, .5], [0, 1]), falte([-.5, -2], [-.5, 2], [-1, 0]), falte([-2, -.5], [2, -.5], [0, -1])],
  ['Knicke es einmal längs und einmal quer, damit es beweglich wird.', knick([0, -2], [0, 2], [1, 0], { hinten: true }), knick([-2, 0], [2, 0], [0, 1], { hinten: true })],
  ['Schieb deine Finger von hinten in die vier Taschen und drück sie zusammen. Jetzt schnappt er.', { ...raum([...beide([[[[0, 0], [.5, 0], [.5, .5], [0, .5]], [[0, -.42], [.42, -.02], [.17, .56], [0, .16]], 1, 'innen']]), ...beide([[[[0, 0], [.5, 0], [.5, -.5], [0, -.5]], [[0, -.42], [.42, -.02], [.24, .4], [0, -.06]], 1, 'aussen']])]), dunkel: 'innen' }] ], ende: 'himmel' };

// ---- Knaller, Kahn und Papierballon
const senk = x => [[x, -3], [x, 3]], waag = y => [[-3, y], [3, y]], film = (name, start, ...schritte) => ({ name, blatt: start, schritte });
const knaller = film('Knaller', () => rechteck(1.4, 1), ['Nimm ein Rechteck. Knicke es längs und quer und öffne es wieder.', knick(...waag(0), [0, 1]), knick(...senk(0), [1, 0])], ['Falte alle vier Ecken zur Mittellinie.', ...[[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => falte([a * 1.4, 0], [a * .4, b], [a * 1.4, b], { dauer: .9 }))], ['Falte es längs in der Mitte zusammen.', falte(...waag(0), [0, -1])], ['Falte die beiden langen Spitzen zur Mitte, bis sie sich an der Mittellinie treffen.', falte([0, 0], [1, 1], [1.4, 0]), falte([0, 0], [-1, 1], [-1.4, 0])], ['Klapp ihn in der Mitte nach hinten zusammen.', falte(...senk(0), [-1, 0], { hinten: true })], ['Fass ihn an den beiden langen Spitzen und schlag ihn schnell nach unten. Knall!']);
const kahn = film('Kahn', () => rechteck(1.5, .9), ['Nimm ein Rechteck. Knicke es längs in der Mitte und öffne es wieder.', knick(...waag(0), [0, 1])], ['Falte beide langen Kanten zur Mitte.', falte(...waag(-.45), [0, -.9]), falte(...waag(.45), [0, .9])], ['Falte alle vier Ecken schräg nach innen.', ...[[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => falte([a * 1.5, 0], [a * 1.05, b * .45], [a * 1.5, b * .45], { dauer: .8 }))], ['Falte die langen Kanten noch einmal zur Mitte.', falte(...waag(-.225), [0, -.45]), falte(...waag(.225), [0, .45])], ['Öffne die Mitte mit den Daumen und stülp alles um. So entsteht ein flacher Kahn, der viel trägt.', { ...raum([[[[-1.5, 0], [1.5, 0], [1.05, .225], [-1.05, .225]], [[-1.4, .12], [1.4, .12], [.95, .3], [-.95, .3]], 1, 'innen'], [[[-1.5, 0], [1.5, 0], [1.05, .0], [-1.05, .0]], [[-1.4, .12], [1.4, .12], [.95, -.06], [-.95, -.06]], 1, 'innen'], [[[-1.5, 0], [-1.05, 0], [1.05, 0], [1.5, 0], [1.05, -.225], [-1.05, -.225]], [[-1.4, .12], [-.95, -.06], [.95, -.06], [1.4, .12], [1, -.3], [-1, -.3]], 1, 'wand']]), dunkel: 'innen' }]);
const hinauf = [falte([.5, -.5], [0, -1], [1, -1], { wer: ['vr', 'v'], aussen: true, dauer: 1 }), falte([-.5, -.5], [0, -1], [-1, -1], { wer: ['vl', 'v'], aussen: true, dauer: 1 })];
const ballon = film('Papierballon', () => rechteck(1, 1), ['Knicke ein Quadrat über beide Diagonalen und einmal quer. Öffne es wieder.', knick([-1, -1], [1, 1], [-1, 1]), knick([-1, 1], [1, -1], [1, 1]), knick(...waag(0), [0, 1], { hinten: true })],
  ['Drück die Seiten nach innen und leg es flach. Es wird ein Dreieck.', lege(null, [[[[0, 0], [-1, -1], [1, -1]], [[0, 0], [-1, -1], [1, -1]], -1, 'h'], ...beide([[[[0, 0], [1, 0], [1, -1]], [[0, 0], [0, -1], [1, -1]], -1, 'h'], [[[0, 0], [1, 0], [1, 1]], [[0, 0], [0, -1], [1, -1]], -1, 'v']]), [[[0, 0], [-1, 1], [0, 1]], [[0, 0], [-1, -1], [0, -1]], -1, 'vl'], [[[0, 0], [1, 1], [0, 1]], [[0, 0], [1, -1], [0, -1]], -1, 'vr']])],
  ['Falte die beiden vorderen Spitzen nach oben.', ...hinauf],
  ['Dreh es um und falte auch dort die Spitzen nach oben.', wende, falte([.5, -.5], [0, -1], [1, -1], { wer: ['h', 'v'], aussen: true, dauer: 1 }), falte([-.5, -.5], [0, -1], [-1, -1], { wer: ['h', 'v'], aussen: true, dauer: 1 })],
  ['Falte die Seitenecken zur Mitte und steck die losen Zipfel in die Taschen.', falte(...senk(.25), [1, 0], { aussen: true }), falte(...senk(-.25), [-1, 0], { aussen: true })],
  ['Blas in das kleine Loch. Er geht auf wie ein Würfel.', { ...raum([[[[0, 0], [.25, -.25], [0, -.5], [-.25, -.25]], [[0, -.09], [.354, -.29], [0, -.5], [-.354, -.29]], 1, 'oben'], [[[-.25, -.25], [0, -.5], [0, -1], [-.25, -.75]], [[-.354, -.29], [0, -.5], [0, -.91], [-.354, -.7]], 1, 'links'], [[[.25, -.25], [0, -.5], [0, -1], [.25, -.75]], [[.354, -.29], [0, -.5], [0, -.91], [.354, -.7]], 1, 'rechts']]), dunkel: 'rechts' }]);
export const VIDEOS = { kranich, frosch, flieger, boot, greifer, knaller, kahn, ballon };
// Nur klassisches Origami hat ein Video. Kleine Ausgaben werden genauso gefaltet, nur aus einem kleineren Blatt
const ZU = { kranich: 'kranich', kranichklein: 'kranich', grosskranich: 'kranich', frosch: 'frosch', froschklein: 'frosch', flieger: 'flieger', s_flieger: 'flieger', boot: 'boot', bootklein: 'boot', himmel: 'greifer', s_klammer: 'greifer', knaller: 'knaller', s_faehre: 'kahn', s_granate: 'ballon' };
export const videoFuer = g => ZU[g] || '', videoTechnik = t => /^(frosch|flieger|himmel|boot|knaller)$/.test(t) ? ZU[t] : '';

// ---- Einen Handgriff ausrechnen: Flächen vorher, nachher und was sich dabei bewegt
function rechne(l, o) {
  if (o.art === 'wende') return { bild: t => ({ l, sx: cos(t * PI) }), nach: l.map(f => ({ ...f, p: spiegle(f.p), v: -f.v })).reverse() };
  if (o.art === 'dreh') { const D = w => l.map(f => ({ ...f, p: f.p.map(([x, y]) => [x * cos(w) - y * sin(w), x * sin(w) + y * cos(w)]) })); return { bild: t => ({ l: D(o.w * t) }), nach: D(o.w) }; }
  if (o.art === 'lege') {
    const bleibt = o.weg ? l.filter(f => !o.weg.includes(f.e)) : [], T = t => o.neu.map(([a, b, v, e]) => { const p = a.map((q, i) => [q[0] + (b[i][0] - q[0]) * t, q[1] + (b[i][1] - q[1]) * t]), s = flaeche(a) * flaeche(p) < 0 ? -1 : 1; return { p, v: v === 2 || o.raum ? 1 : v * s, e, dunkel: o.dunkel === e ? 10 * t : 0 }; }); return { bild: t => ({ l: [...bleibt, ...T(t)] }), nach: [...bleibt, ...T(1)].filter(f => abs(flaeche(f.p)) > 1e-4) };
  }
  // Falte: an der Linie teilen und die bewegte Seite umklappen
  const zeichen = seite(o.m, o.a, o.b) > 0 ? 0 : 1, fest = [], weg = []; for (const f of l) { const mitte = f.p.reduce((s, q) => s + q[0], 0); if ((o.wer && !o.wer.includes(f.e)) || (o.nur && mitte * o.nur < 0)) { fest.push(f); continue; } const t = teile(f.p, o.a, o.b), b = t[zeichen], r = t[1 - zeichen]; if (r) fest.push({ ...f, p: r }); if (b) { const q = { ...f, p: b, e: o.neu || f.e }; weg.push(q); if (o.knick) fest.push({ ...q, e: f.e, geist: q }); } }
  const um = w => weg.map(f => ({ ...f, p: f.p.map(p => klapp(p, o.a, o.b, w)), v: o.aussen ? 1 : w > PI / 2 && !o.rot ? -f.v : f.v, hoch: sin(w) })), ordne = (w, h) => { const u = um(w); if (w > PI / 2) u.reverse(); const f = fest.filter(q => !q.geist); if (h) return [...u, ...f]; const i = o.unter ? f.findIndex(q => q.e === o.unter) : -1; return i < 0 ? [...f, ...u] : [...f.slice(0, i), ...u, ...f.slice(i)]; };
  const nach = o.knick ? fest.map(({ geist, ...f }) => f) : ordne(PI, o.hinten).map(({ hoch, ...f }) => ({ ...f, p: f.p.map(q => [q[0], q[1]]) }));
  return { bild: t => { const w = (o.knick ? sin(t * PI) : t) * PI; return { l: ordne(w, o.hinten && w > .02), linie: [o.a, o.b], weg }; }, nach };
}
const weich = t => t * t * (3 - 2 * t);
export class Faltvideo {
  // knack wird bei jedem Knick gerufen und macht den Ton dazu
  constructor(leinwand, knack) { this.c = leinwand; this.g = leinwand.getContext('2d'); this.knack = knack || (() => {}); }
  lade(name) { const v = this.v = VIDEOS[name]; let l = v.blatt(); this.s = v.schritte.map(([text, ...o]) => { const vor = l, z = o.map(q => { const r = rechne(l, q); l = r.nach; return { ...r, o: q, dauer: q.dauer ? q.dauer : q.art === 'lege' ? 1.9 : q.knick ? 1.7 : q.art === 'dreh' ? q.w ? .7 : .01 : 1.25 }; }); return { text, vor, z, nach: l, lang: .7 + z.reduce((s, q) => s + q.dauer, 0) + 1 }; }); this.i = 0; this.t = 0; this.pause = false; this.kam = null; return this; }
  get text() { return this.s[this.i].text; } get anzahl() { return this.s.length; }
  // Ist die letzte Faltung vorgeführt?
  get fertig() { return this.i === this.s.length - 1 && this.t > this.s[this.i].lang - .9; }
  geh(d) { const n = this.i + d; if (n < 0 || n >= this.s.length) return; this.i = n; this.t = 0; }
  bild(dt) {
    if (!this.pause) this.t += dt; const s = this.s[this.i]; if (this.t > s.lang && this.i < this.s.length - 1) { this.i++; this.t = 0; return this.bild(0); } let t = this.t - .7, b = { l: s.vor }; if (t >= 0) { b = { l: s.nach }; for (const z of s.z) { if (t < z.dauer) { const u = t / z.dauer; b = z.bild(weich(u)); if (!this.pause && u > .45 && u - dt / z.dauer <= .45) this.knack(z.o); break; } t -= z.dauer; } }
    else if (s.z[0]) { const q = s.z[0].bild(0); b = { l: s.vor, linie: q.linie, weg: q.weg }; } this.male(b, s, dt);
  }
  male({ l, sx = 1, linie, weg }, s, dt) {
    const c = this.c, g = this.g, d = min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== (w * d | 0) || c.height !== (h * d | 0)) { c.width = w * d; c.height = h * d; } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    // Der Ausschnitt folgt dem Papier ruhig
    const q = [...(this.t > s.lang - 1.1 ? [] : s.vor), ...s.nach].flatMap(f => f.p), x = q.map(p => p[0]), y = q.map(p => p[1]), z = { x: (max(...x) + min(...x)) / 2, y: (max(...y) + min(...y)) / 2, s: min(w * .84 / (max(...x) - min(...x)), h * .82 / (max(...y) - min(...y))) }; const K = this.kam ||= z, e = 1 - Math.exp(-dt * 4); K.x += (z.x - K.x) * e; K.y += (z.y - K.y) * e; K.s += (z.s - K.s) * e;
    const X = p => { const v = 1 + (p[2] || 0) * .13; return [w / 2 + (p[0] - K.x) * K.s * sx * v, h / 2 - ((p[1] - K.y) * v + (p[2] || 0) * .16) * K.s]; }, pfad = p => { g.beginPath(); p.forEach((a, i) => { const [u, v] = X(a); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); };
    g.lineJoin = 'round'; const L = sx < 0 ? [...l].reverse() : l; L.forEach((f, i) => {
      const v = sx < 0 ? -f.v : f.v, ys = f.p.map(a => X(a)[1]), G = g.createLinearGradient(0, min(...ys), w * .1, max(...ys) + 1), t = (i * 7 % 5) * .8 + (f.dunkel || 0); pfad(f.p); g.save(); g.shadowColor = `rgba(40,30,25,${f.hoch ? .34 : .16})`; g.shadowBlur = (f.hoch ? 6 + f.hoch * 20 : 3) * d; g.shadowOffsetY = (f.hoch ? 2 + f.hoch * 10 : 1) * d;
      if (v > 0) { G.addColorStop(0, `hsl(7 71% ${46 - t}%)`); G.addColorStop(1, `hsl(7 72% ${39 - t}%)`); } else { G.addColorStop(0, `hsl(42 24% ${96 - t}%)`); G.addColorStop(1, `hsl(40 16% ${88 - t}%)`); } g.fillStyle = G; g.fill(); g.restore(); g.strokeStyle = v > 0 ? 'rgba(255,225,212,.4)' : 'rgba(80,72,64,.28)'; g.lineWidth = 1; g.stroke();
    });
    // Vor der Faltung: gestrichelte Linie und ein Bogen, der die Richtung zeigt
    if (linie && this.t < .9 && weg.length) { const [a, b] = linie, alle = weg.flatMap(f => f.p), r = hypot(b[0] - a[0], b[1] - a[1]), u = alle.map(p => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / r / r), n = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], fern = alle.reduce((m, p) => abs(seite(p, a, b)) > abs(seite(m, a, b)) ? p : m), ziel = klapp(fern, a, b, PI), o = X([(fern[0] + ziel[0]) / 2, (fern[1] + ziel[1]) / 2, .9]), i = X(fern), j = X(ziel);
      g.strokeStyle = '#2c4a7c'; g.lineWidth = 2; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(...X(n(min(...u)))); g.lineTo(...X(n(max(...u)))); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(...i); g.quadraticCurveTo(o[0], o[1] - 14, ...j); g.stroke(); const w2 = Math.atan2(j[1] - o[1] + 14, j[0] - o[0]); g.beginPath(); for (const q of [.5, -.5]) { g.moveTo(...j); g.lineTo(j[0] - cos(w2 + q) * 11, j[1] - sin(w2 + q) * 11); } g.stroke(); }
  }
}
