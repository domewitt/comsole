// Das Arsenal: Waffen, Munition, Abwehr, Superwaffen, Hafen, Labor, Preise. Hier wird die Balance gemacht.
// Der Ausbau (bau) gehört dem Hafen, also allen gemeinsam, und bleibt über Wellen und Spielabende erhalten.
// art = wie es schießt (siehe feuere und abwehrFeuer in spiel.js), weite = Umkreis, streu = Streuung um den Zielpunkt
const WAFFEN = [
  { id: 'spritze', name: 'Wasserspritze', text: 'Klein, aber nass', art: 'strahl', takt: 4 },
  { id: 'pistole', name: 'Dienstpistole', text: 'Schluss mit nass', art: 'kugel', takt: 5 },
  { id: 'schrot', name: 'Schrotflinte', text: 'Neun Kugeln, ein Problem weniger', art: 'schrot', takt: 1.9, je: 9, streu: 88 },
  { id: 'mp', name: 'Maschinenpistole', text: 'Zielen wird überbewertet', art: 'kugel', takt: 12, streu: 20 },
  { id: 'fisch', name: 'Fischkanone', text: 'Heringe, die platzen', art: 'fisch', takt: 3.2, weite: 150 },
  { id: 'mg', name: 'Maschinengewehr', text: 'Schweres Gerät für leichte Vögel', art: 'kugel', takt: 15, streu: 16, dick: 1.5 },
  { id: 'flamme', name: 'Flammenwerfer', text: 'Grillgut kommt von oben', art: 'flamme', takt: 14, weite: 95 },
  { id: 'minigun', name: 'Minigun', text: '2.400 Schuss pro Minute', art: 'kugel', takt: 34, streu: 34, dick: 1.3 },
  { id: 'rakete', name: 'Raketenwerfer', text: 'Für die grobe Richtung', art: 'rakete', takt: 2.6, weite: 210 },
  { id: 'blitz', name: 'Blitzkanone', text: 'Springt von Möwe zu Möwe', art: 'blitz', takt: 7, kette: 7 },
  { id: 'napalm', name: 'Napalmwerfer', text: 'Der Himmel brennt nach', art: 'napalm', takt: 1.7, weite: 190 },
  { id: 'laser', name: 'Laserkanone', text: 'Geht durch alles durch', art: 'laser', takt: 18, weite: 34 },
  { id: 'schwarm', name: 'Raketenschwarm', text: 'Acht Raketen suchen sich selbst was', art: 'schwarm', takt: 1.8, je: 8, weite: 120 },
  { id: 'wal', name: 'Walwerfer', text: 'Es fällt ein Wal vom Himmel', art: 'wal', takt: 1.8, weite: 380 },
  { id: 'rail', name: 'Railgun', text: 'Macht ein Loch in den Horizont', art: 'rail', takt: 2.2, weite: 70 },
  { id: 'saege', name: 'Kettensägenkanone', text: 'Wirft Sägeblätter, die weiterspringen', art: 'saege', takt: 3.4, kette: 9, weite: 70 },
  { id: 'atom', name: 'Atomwerfer', text: 'Handlich. Leider.', art: 'atom', takt: .9, weite: 620 },
  { id: 'klavier', name: 'Klavierregen', text: 'Klaviere, Kühlschränke, Badewannen', art: 'klavier', takt: 2.6, je: 3, weite: 230 },
  { id: 'loch', name: 'Schwarzes Loch', text: 'Hebt die Schwerkraft auf. Und die Möwen.', art: 'loch', takt: .8, weite: 330 },
  { id: 'bogen', name: 'Regenbogenkanone', text: 'Tödlich fröhlich', art: 'bogen', takt: 14, weite: 180 },
  { id: 'orbital', name: 'Orbitalschlag', text: 'Grüße aus dem Weltraum', art: 'orbital', takt: 2, weite: 210 },
  { id: 'sonne', name: 'Taschensonne', text: 'Eine Sonne, die du herumträgst', art: 'sonne', takt: .7, weite: 420 },
  { id: 'loesch', name: 'Löschtaste', text: 'Entfernt Möwen aus der Wirklichkeit', art: 'loesch', takt: 5, je: 9 },
  { id: 'urknall', name: 'Urknall', text: 'Alles noch mal von vorn', art: 'urknall', takt: .7 },
];
// Was viele auf einmal trifft, tut der einzelnen weniger weh
const FLAECHE = { fisch: .6, flamme: .5, rakete: .6, blitz: .6, napalm: .6, laser: .6, schwarm: .8, wal: .5, rail: .8, saege: .6, atom: .5, klavier: .6, loch: .5, bogen: .5, orbital: .6, sonne: .4, loesch: .8, urknall: .35, schaf: .7, granate: .6, eis: .5, turm: .7, katze: .8, salve: .8, krake: .6, gott: .6 };
WAFFEN.forEach((w, i) => { w.nr = i; w.preis = i ? 45 * 6.2 ** (i - 1) : 0; w.dps = 4 * 4.4 ** i * (FLAECHE[w.art] || 1); });
// Bei jeder zehnten Stufe wächst der Waffe ein Lauf dazu, und sie bekommt einen neuen Titel
const TITEL = ['', 'Doppel-', 'Turbo-', 'Mega-', 'Hyper-', 'Giga-', 'Absurd-', 'Quanten-', 'Welten-', 'Götter-', 'Unsinns-'];
const rang = (n) => Math.floor(n / 10), titelVon = (name, n) => (TITEL[Math.min(rang(n), TITEL.length - 1)] + name).replace(/-Schwarzes Loch/, '-Loch') + (rang(n) >= TITEL.length ? ' ' + (rang(n) - TITEL.length + 2) : '');
const stufenMal = (n) => 1.3 ** (n - 1) * 2 ** rang(n);

const ABWEHR = [
  { id: 'krabben', name: 'Krabbentrupp', text: 'Bewaffnete Krabben', art: 'kugel', takt: 2.5, max: 6 },
  { id: 'mg', name: 'Dach-MG', text: 'Selbstschussanlage auf der Bude', art: 'kugel', takt: 9, max: 2 },
  { id: 'schafe', name: 'Schafskatapult', text: 'Mäh aus großer Höhe', art: 'schaf', takt: .9, weite: 150, max: 1 },
  { id: 'flak', name: 'Flak', text: 'Sprengt Löcher in den Schwarm', art: 'granate', takt: 1.6, weite: 150, max: 2 },
  { id: 'kutter', name: 'Kutter Else', text: 'Zivil ist hier nur noch der Name', art: 'fisch', takt: 1.3, weite: 170, max: 1 },
  { id: 'grill', name: 'Napalm-Grill', text: 'Legt Feuer in die Luft', art: 'napalm', takt: .45, weite: 170, max: 1 },
  { id: 'tesla', name: 'Teslaspule', text: 'Blitze ohne Wolken', art: 'blitz', takt: 1.4, kette: 6, max: 2 },
  { id: 'raketen', name: 'Raketenbatterie', text: 'Findet jede', art: 'rakete', takt: 1.8, weite: 160, max: 1 },
  { id: 'eis', name: 'Softeiskanone', text: 'Friert den Schwarm ein', art: 'eis', takt: .8, weite: 240, max: 1 },
  { id: 'turm', name: 'Leuchtturm-Laser', text: 'Brennt den Himmel frei', art: 'turm', takt: .4, max: 1 },
  { id: 'drohnen', name: 'Drohnenschwarm', text: 'Kreist und schießt', art: 'strich', takt: 7, max: 8 },
  { id: 'katzen', name: 'Kampfkatzen', text: 'Neun Leben, null Gnade', art: 'katze', takt: 1.7, weite: 130, max: 3 },
  { id: 'uboot', name: 'U-Boot', text: 'Raketensalven aus der Tiefe', art: 'salve', takt: .5, je: 7, weite: 170, max: 1 },
  { id: 'krake', name: 'Riesenkrake', text: 'Greift einfach zu', art: 'krake', takt: .7, weite: 150, max: 1 },
  { id: 'satellit', name: 'Killersatellit', text: 'Zielt aus dem All', art: 'orbital', takt: .6, weite: 190, max: 1 },
  { id: 'silo', name: 'Atomsilo', text: 'Hinter den Ferienwohnungen', art: 'atom', takt: .12, weite: 640, max: 1 },
  { id: 'ring', name: 'Teilchenbeschleuniger', text: 'Schwarze Löcher in Serie', art: 'loch', takt: .22, weite: 330, max: 1 },
  { id: 'gott', name: 'Der Große Fischbrötchengott', text: 'Er sieht alles. Er schmilzt alles.', art: 'gott', takt: 1.5, weite: 90, max: 1 },
];
ABWEHR.forEach((a, i) => { a.nr = i; a.preis = 30 * 8.5 ** i; a.dps = 4.6 * 7.6 ** i * (FLAECHE[a.art] || 1); });
const ABW = Object.fromEntries(ABWEHR.map((a) => [a.id, a]));

const pz = (v) => Math.round(v * 100) + ' %', TEILE = {
  // Munition: gilt für jede Waffe in der Hand
  wumms: { fach: 'munition', name: 'Mehr Wumms', preis: 22, mal: 1.9, text: (n) => `Deine Waffen ×${zahlKurz(1.25 ** n)} → ×${zahlKurz(1.25 ** (n + 1))}` },
  tempo: { fach: 'munition', name: 'Nervöser Finger', preis: 60, mal: 3, hoechst: 10, text: (n) => `Feuerrate +${n * 8} % → +${n * 8 + 8} %` },
  ziel: { fach: 'munition', name: 'Zielhilfe', preis: 160, mal: 4, hoechst: 5, text: () => 'Knapp daneben ist jetzt auch getroffen' },
  krit: { fach: 'munition', name: 'Volltreffer', preis: 220, mal: 3.2, hoechst: 10, text: (n) => `Chance auf mehrfachen Schaden: ${n * 5} % → ${n * 5 + 5} %` },
  spreng: { fach: 'munition', name: 'Sprengköpfe', preis: 900, mal: 5, hoechst: 10, text: () => 'Jeder Treffer explodiert, immer größer' },
  brand: { fach: 'munition', name: 'Brandmunition', preis: 4e3, mal: 5, hoechst: 10, text: () => 'Getroffene Möwen brennen weiter' },
  kette: { fach: 'munition', name: 'Abpraller', preis: 9e3, mal: 7, hoechst: 8, text: (n) => `Treffer springen auf ${n + 1} weitere Möwen` },
  streu: { fach: 'munition', name: 'Mehrfachlauf', preis: 25e3, mal: 40, hoechst: 5, text: (n) => `${n + 1} zusätzliche${n ? '' : 'r'} Schuss jedes Mal` },
  kryo: { fach: 'munition', name: 'Frostkugeln', preis: 6e4, mal: 8, hoechst: 6, text: () => 'Getroffene Möwen werden langsam' },
  wucht: { fach: 'munition', name: 'Volltreffer-Wucht', preis: 2e5, mal: 6, hoechst: 15, text: (n) => `Volltreffer ×${4 + n} → ×${5 + n}` },
  henker: { fach: 'munition', name: 'Gnadenschuss', preis: 5e6, mal: 14, hoechst: 6, text: (n) => `Unter ${4 * n + 4} % Leben: sofort weg` },
  // Abwehr
  zentrale: { fach: 'abwehr', name: 'Kommandozentrale', preis: 40, mal: 1.9, text: (n) => `Alle Anlagen ×${zahlKurz(1.3 ** n)} → ×${zahlKurz(1.3 ** (n + 1))}` },
  oel: { fach: 'abwehr', name: 'Schmieröl', preis: 200, mal: 3.4, hoechst: 10, text: (n) => `Anlagen feuern +${n * 8} % → +${n * 8 + 8} %` },
  // Super
  lader: { fach: 'super', name: 'Schnelllader', preis: 150, mal: 3.4, hoechst: 10, text: () => 'Superwaffe ist früher voll' },
  superkraft: { fach: 'super', name: 'Größenwahn', preis: 300, mal: 6, hoechst: 15, text: (n) => `Superwaffen ×${zahlKurz(1.2 ** n)} → ×${zahlKurz(1.2 ** (n + 1))}` },
  // Hafen
  kissen: { fach: 'hafen', name: 'Federkissen', preis: 70, mal: 2.5, text: (n) => `Federn +${n * 25} % → +${(n + 1) * 25} %` },
  baecker: { fach: 'hafen', name: 'Bäckerei', preis: 110, mal: 3, hoechst: 25, text: (n) => `${5 + n} → ${6 + n} Brötchen je Welle` },
  scheuche: { fach: 'hafen', name: 'Vogelscheuche', preis: 350, mal: 4.5, hoechst: 8, text: () => 'Diebe zögern länger' },
  kuppel: { fach: 'hafen', name: 'Schutzkuppel', preis: 1500, mal: 5.5, hoechst: 12, text: (n) => `Wehrt ${n + 1} ${n ? 'Diebe' : 'Dieb'} je Welle ab` },
  glueck: { fach: 'hafen', name: 'Glückskeks', preis: 700, mal: 4, hoechst: 10, text: () => 'Möwen lassen öfter etwas fallen' },
  sammler: { fach: 'hafen', name: 'Sammelkrebs', preis: 2500, mal: 30, hoechst: 3, text: (n) => (n ? 'Sammelt noch schneller' : 'Hebt Kisten von allein auf') },
  rausch: { fach: 'hafen', name: 'Langer Rausch', preis: 5e3, mal: 6, hoechst: 8, text: () => 'Wirkung aus Kisten hält länger' },
  hund: { fach: 'hafen', name: 'Wachhund', preis: 4e4, mal: 9, hoechst: 6, text: (n) => `${n * 10 + 10} % der Diebe verlieren ihr Brötchen` },
};
const SUPER = [
  { id: 'flut', name: 'Flutwelle', text: 'Rollt einmal durchs Bild', preis: 0, kraft: 6 },
  { id: 'teppich', name: 'Napalm-Teppich', text: 'Drei Flieger, ein brennender Himmel', preis: 6e3, kraft: 10 },
  { id: 'walregen', name: 'Walregen', text: 'Zwölf Wale. Gleichzeitig.', preis: 3e6, kraft: 16 },
  { id: 'strahl', name: 'Todesstrahl', text: 'Vier Sekunden Säule aus dem All, du lenkst', preis: 1e9, kraft: 26 },
  { id: 'bombe', name: 'Atombombe', text: 'Danach ist es ruhig', preis: 3e12, kraft: 40 },
  { id: 'kuhnado', name: 'Kuhnado', text: 'Ein Wirbelsturm voller Kühe', preis: 8e15, kraft: 60 },
  { id: 'mond', name: 'Mond fallen lassen', text: 'Er wurde eh nicht gebraucht', preis: 4e19, kraft: 100 },
];
// Labor: einmalige Verrücktheiten, bezahlt mit goldenen Eiern von Bossen und Goldmöwen
const LABOR = [
  { id: 'brot', name: 'Sprengbrötchen', text: 'Jedes dritte geklaute Brötchen explodiert und kommt zurück', preis: 3 },
  { id: 'zweithand', name: 'Zweite Hand', text: 'Deine zweitbeste Waffe feuert mit', preis: 4 },
  { id: 'leichen', name: 'Explosive Möwen', text: 'Wer fällt, reißt andere mit', preis: 6 },
  { id: 'gene', name: 'Goldene Gene', text: 'Dreimal so viele Goldmöwen', preis: 6 },
  { id: 'gewitter', name: 'Gewitterzelle', text: 'Jede zwölfte erlegte Möwe löst Blitze aus', preis: 8 },
  { id: 'zeit', name: 'Zähe Zeit', text: 'Alle Möwen 15 % langsamer', preis: 9 },
  { id: 'verrat', name: 'Überläufer', text: 'Manche Möwen kommen als Geist zurück und kämpfen für dich', preis: 11 },
  { id: 'perpetuum', name: 'Perpetuum mobile', text: 'Die Superwaffe lädt sich selbst', preis: 13 },
  { id: 'wuchs', name: 'Riesenwuchs', text: 'Deine Explosionen sind anderthalbmal so groß', preis: 16 },
  { id: 'klon', name: 'Klonlabor', text: 'Jede Anlage feuert doppelt', preis: 20 },
  { id: 'erstschlag', name: 'Erstschlag', text: 'Jede Welle beginnt mit einer Atombombe', preis: 26 },
  { id: 'dritthand', name: 'Dritte Hand', text: 'Und die drittbeste feuert auch mit', preis: 32 },
  { id: 'dna', name: 'Möwen-DNA', text: 'Alles wird stärker, je mehr du erlegt hast', preis: 40 },
  { id: 'chaos', name: 'Chaosknopf', text: 'Alle acht Sekunden passiert irgendwas Gutes', preis: 50 },
  { id: 'herz', name: 'Goldenes Herz', text: (n) => `Aller Schaden ×${zahlKurz(1.5 ** n)} → ×${zahlKurz(1.5 ** (n + 1))}`, preis: 5, mal: 1.5, endlos: true },
];
const FAECHER = [['waffen', 'Waffen'], ['munition', 'Munition'], ['abwehr', 'Abwehr'], ['super', 'Super'], ['hafen', 'Hafen'], ['labor', 'Labor']];

const neuerBau = () => ({ welle: 1, beste: 1, serie: 0, federn: 0, reich: 0, eier: 0, erlegt: 0, waffe: 'spritze', supr: 'flut', w: { spritze: 1 }, a: {}, t: {}, s: { flut: 1 }, l: {}, m: {}, gemein: 0 });
const SILBEN = ['', ' Tsd.', ' Mio.', ' Mrd.', ' Bio.', ' Brd.', ' Trio.', ' Trd.', ' Quad.', ' Qrd.', ' Quin.', ' Qurd.', ' Sext.', ' Sxrd.', ' Sept.', ' Sprd.', ' Okt.', ' Okrd.', ' Non.', ' Nord.', ' Dez.'];
function zahlKurz(n) {
  if (!(n < Infinity)) return '∞'; if (n < 10 && n % 1) return n.toFixed(1).replace('.', ','); if (n < 1e4) return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
  const i = Math.floor(Math.log10(n) / 3 + 1e-9); if (i >= SILBEN.length) return n.toExponential(1).replace('.', ',').replace('e+', 'e'); const w = n / 1000 ** i; return (w < 100 ? w.toFixed(1).replace('.', ',') : Math.round(w)) + SILBEN[i];
}

// Alles, was sich aus dem Ausbau ergibt, einmal ausgerechnet. Nach jedem Kauf neu
function kennwerte(bau) {
  const t = (id) => bau.t[id] || 0, l = (id) => !!bau.l[id], alles = 1.5 ** (bau.l.herz || 0) * (l('dna') ? 1 + bau.erlegt / 2500 : 1), eigen = 1.25 ** t('wumms') * alles, anlagen = 1.3 ** t('zentrale') * alles, gross = l('wuchs') ? 1.5 : 1, merk = {};
  const k = {
    ziel: 10 + 13 * t('ziel'), krit: .05 * t('krit'), wucht: 4 + t('wucht'), spreng: t('spreng') ? (55 + 11 * t('spreng')) * gross : 0, sprengTeil: .25 + .06 * t('spreng'), brand: .12 * t('brand'), kette: t('kette'), streu: t('streu'), kryo: t('kryo') ? .2 + .08 * t('kryo') : 0, henker: .04 * t('henker'),
    federn: 1 + .25 * t('kissen'), kuppel: t('kuppel'), griff: 1 + .3 * t('scheuche'), glueck: 1 + .35 * t('glueck'), sammler: t('sammler'), rausch: 1 + .25 * t('rausch'), hund: .1 * t('hund'), broetchen: 5 + t('baecker'), lader: 1 + .09 * t('lader'), abwTempo: 1 + .08 * t('oel'),
    waffe(id) { // Werte einer Waffe auf ihrer Stufe
      if (merk[id]) return merk[id]; const w = WAFFEN.find((q) => q.id === id) || WAFFEN[0], n = Math.max(1, bau.w[id] || 1), laeufe = Math.min(5, 1 + rang(n)), je = w.je || 1, takt = w.takt * (1 + .08 * t('tempo'));
      return (merk[id] = { ...w, stufe: n, name: titelVon(w.name, n), laeufe, takt, dmg: w.dps / w.takt / je * stufenMal(n) / laeufe * eigen, weite: (w.weite || 0) * gross * (1 + .06 * Math.min(8, rang(n))) });
    },
    anlage(id) { const a = ABW[id], n = bau.a[id] || 0; return n ? { ...a, stufe: n, dmg: a.dps / a.takt / (a.je || 1) * stufenMal(n) * anlagen } : null; },
  };
  k.eigenDps = (id = bau.waffe) => { const w = k.waffe(id); return w.dmg * w.laeufe * (w.je || 1) * w.takt; }; k.abwehrDps = () => ABWEHR.reduce((s, a) => s + (bau.a[a.id] ? a.dps * stufenMal(bau.a[a.id]) * anlagen * k.abwTempo : 0), 0) * (l('klon') ? 2 : 1);
  k.superKraft = Math.max(k.eigenDps(), k.abwehrDps()) * 1.2 ** t('superkraft'); return k;
}
const besitzt = (bau) => WAFFEN.filter((w) => bau.w[w.id]); // die Waffen im Schrank, schwächste zuerst

// ---------- Laden ----------
const preisWaffe = (w, n) => (n ? Math.ceil((w.preis || 26) * .3 * 1.62 ** (n - 1)) : w.preis), preisAnlage = (a, n) => (n ? Math.ceil(a.preis * .3 * 1.62 ** (n - 1)) : a.preis);
function angebot(bau, fach) { // Karten eines Fachs: { id, art, name, text, preis, stufe, eier, an }. Zu Teures steht erst als Geheimnis da
  const l = [], reich = Math.max(bau.reich, 40) * 9; let geheim = false; const neu = (o) => { if (o.preis <= reich || o.stufe) l.push(o); else if (!geheim) { geheim = true; l.push({ ...o, text: 'Noch geheim', name: '???', geheim: true }); } };
  if (fach === 'waffen') { for (const w of WAFFEN) { const n = bau.w[w.id] || 0; neu({ id: w.id, art: 'w', name: n ? titelVon(w.name, n) : w.name, text: n ? (rang(n + 1) > rang(n) ? 'Nächste Stufe: neuer Lauf!' : w.text) : w.text, preis: preisWaffe(w, n), stufe: n, an: bau.waffe === w.id }); } const eigene = l.filter((o) => o.stufe), rest = l.filter((o) => !o.stufe).slice(0, 4); return [...eigene.slice(-7).reverse(), ...rest]; }
  if (fach === 'labor') return LABOR.filter((o) => o.endlos || !bau.l[o.id]).slice(0, 11).concat(LABOR.filter((o) => o.endlos)).filter((o, i, a) => a.indexOf(o) === i).map((o) => { const n = bau.l[o.id] || 0; return { id: o.id, art: 'l', name: o.name, text: typeof o.text === 'function' ? o.text(n) : o.text, preis: Math.ceil(o.preis * (o.mal || 1) ** n), stufe: o.endlos ? n : 0, eier: true }; });
  for (const [id, t] of Object.entries(TEILE)) if (t.fach === fach) { const n = bau.t[id] || 0; if (n < (t.hoechst ?? Infinity)) neu({ id, art: 't', name: t.name, text: t.text(n), preis: Math.ceil(t.preis * t.mal ** n), stufe: n }); }
  if (fach === 'abwehr') { geheim = false; for (const a of ABWEHR) { const n = bau.a[a.id] || 0; neu({ id: a.id, art: 'a', name: n ? titelVon(a.name, n) : a.name, text: a.text, preis: preisAnlage(a, n), stufe: n }); } return [...l.slice(0, 2), ...l.slice(2).reverse()]; }
  if (fach === 'super') for (const s of SUPER) { const n = bau.s[s.id]; if (n) l.push({ id: s.id, art: 's', name: s.name, text: s.text, preis: 0, an: bau.supr === s.id, da: true }); else neu({ id: s.id, art: 's', name: s.name, text: s.text, preis: s.preis }); }
  return l;
}
function kaufe(bau, o) { // o aus angebot(); true, wenn es geklappt hat
  if (o.geheim) return false; if (o.da) { bau.supr = o.id; return true; } if (o.eier) { if (o.preis > bau.eier) return false; bau.eier -= o.preis; bau.l[o.id] = (bau.l[o.id] || 0) + 1; return true; }
  if (!(o.preis <= bau.federn)) return false; bau.federn -= o.preis; const topf = bau[o.art]; topf[o.id] = (topf[o.id] || 0) + 1; if (o.art === 'w' && topf[o.id] === 1) bau.waffe = o.id; if (o.art === 's') bau.supr = o.id; return true;
}
const kaufbar = (bau, fach) => angebot(bau, fach).filter((o) => !o.geheim && !o.da && o.preis <= (o.eier ? bau.eier : bau.federn)).length;
