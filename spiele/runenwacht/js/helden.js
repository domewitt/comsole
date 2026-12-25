// Die vier Helden: Grundwerte, Ränge (gegen Gold, wie bei den Türmen), zwei Wege ab Rang 3,
// Talente (Punkte aus Erfahrung) und Fähigkeiten.

export const HELD_STUFE_MAX = 40;
export const RANG_KOSTEN = [0, 180, 420, 850, 1500]; // Rang 1 bis 5

// Fähigkeiten sind Bausteine: ort 'held' = um den Helden, 'gruppe' = auf die dichteste Gruppe, 'alle' = überall.
// wirkung wie bei Türmen. zone: wirkt wiederholt über eine Dauer. eile: Türme im Umkreis feuern schneller.
export const HELDEN = {
  krieger: { name: 'Krieger', titel: 'Brom Eisenfaust', art: 'physisch', schaden: 44, takt: 0.8, weite: 1.7, tempo: 4.6, bonus: ['bogen', 'blitz'], bonusText: 'Bogen- und Blitztürme +10 %', text: 'Nahkämpfer. Bremst Gegner und bricht Rüstung.',
    haelt: 0.35, treffer: { bruch: { anteil: 0.35, dauer: 2 } },
    faehigkeiten: [
      { id: 'erdspalter', name: 'Erdspalter', warte: 16, text: 'Betäubt und trifft alles um dich.', ort: 'held', r: 2.8, art: 'physisch', wirkung: { schaden: 90, betaeubt: { dauer: 2.2, chance: 1 }, bruch: { anteil: 0.6, dauer: 5 } } },
      { id: 'schrei', name: 'Kriegsschrei', warte: 34, text: 'Türme in der Nähe feuern 60 % schneller.', ort: 'held', r: 4.5, art: 'blitz', eile: 7 }],
    rang2: { name: 'Veteran', text: '+35 % Schaden, größerer Hieb.', schaden: 1.35, hieb: 0.9 },
    wege: {
      berserker: { name: 'Berserker', stufen: [
        { name: 'Blutaxt', text: 'Schlägt viel schneller, Treffer bluten.', schaden: 1.7, takt: 0.72, hieb: 1, treffer: { blutung: { dps: 26, dauer: 3 } } },
        { name: 'Wirbelsturm', text: 'Jeder Hieb fegt einen weiten Bogen.', schaden: 2.6, takt: 0.62, hieb: 1.6 },
        { name: 'Kriegsgott', text: 'Raserei ohne Ende.', schaden: 4.4, takt: 0.5, hieb: 2, treffer: { blutung: { dps: 90, dauer: 3 } } }],
        kraft: { id: 'raserei', name: 'Blutrausch', warte: 40, text: 'Gewaltiger Rundumschlag, Türme in der Nähe geraten in Raserei.', ort: 'held', r: 4, art: 'physisch', eile: 9, wirkung: { schaden: 420, blutung: { dps: 80, dauer: 4 } } } },
      waechter: { name: 'Wächter', stufen: [
        { name: 'Schildherr', text: 'Gegner um dich sind stark gebremst.', schaden: 1.5, haelt: 0.5, weite: 2.1 },
        { name: 'Bollwerk', text: 'Bremst noch stärker und gibt Türmen Mut.', schaden: 2, haelt: 0.62, weite: 2.5, aura: 0.12 },
        { name: 'Unbezwingbar', text: 'An dir kommt fast nichts vorbei.', schaden: 3, haelt: 0.75, weite: 3, aura: 0.25, hieb: 1.6 }],
        kraft: { id: 'bann', name: 'Runenwall', warte: 45, text: 'Alles in weitem Umkreis steht lange still.', ort: 'held', r: 5, art: 'physisch', wirkung: { schaden: 180, betaeubt: { dauer: 6, chance: 1 }, bruch: { anteil: 0.8, dauer: 8 } } } },
    } },
  waldlaeuferin: { name: 'Waldläuferin', titel: 'Lyra Falkenauge', art: 'physisch', schaden: 46, takt: 0.55, weite: 4.8, tempo: 4.8, bonus: ['bogen', 'chaos'], bonusText: 'Bogen- und Dunkelelfentürme +10 %', text: 'Schnelle Pfeile, die Rüstung brechen.',
    treffer: { bruch: { anteil: 0.35, dauer: 2 } },
    faehigkeiten: [
      { id: 'pfeilregen', name: 'Pfeilregen', warte: 18, text: 'Pfeile hageln auf die dichteste Gruppe.', ort: 'gruppe', r: 2, art: 'physisch', zone: { dauer: 3, takt: 0.3, sorte: 'pfeile' }, wirkung: { schaden: 34, bruch: { anteil: 0.5, dauer: 4 } } },
      { id: 'netz', name: 'Fangnetz', warte: 24, text: 'Hält eine Gruppe fest.', ort: 'gruppe', r: 2.2, art: 'physisch', wirkung: { schaden: 20, betaeubt: { dauer: 3, chance: 1 } } }],
    rang2: { name: 'Jägerin', text: '+35 % Schaden, mehr Reichweite.', schaden: 1.35, weite: 5.4 },
    wege: {
      scharf: { name: 'Scharfschützin', stufen: [
        { name: 'Falkenblick', text: 'Weite, harte Schüsse durch Rüstung.', schaden: 2.4, takt: 1.2, weite: 7, treffer: { durch: 0.6 } },
        { name: 'Drachenbogen', text: 'Ein Pfeil, ein Loch.', schaden: 4.2, takt: 1.2, weite: 8, treffer: { durch: 0.85 } },
        { name: 'Sternenschützin', text: 'Trifft über das halbe Feld, Rüstung egal.', schaden: 7.5, takt: 1.15, weite: 9.5, treffer: { durch: 1 } }],
        kraft: { id: 'sternpfeil', name: 'Sternschuss', warte: 35, text: 'Ein einziger vernichtender Treffer auf die dickste Stelle.', ort: 'gruppe', r: 1.2, art: 'physisch', wirkung: { schaden: 2400, durch: 1 } } },
      wild: { name: 'Wildhüterin', stufen: [
        { name: 'Doppelschuss', text: 'Trifft zwei Ziele zugleich.', schaden: 1.6, ziele: 2 },
        { name: 'Schlangenpfeile', text: 'Drei Ziele, alle vergiftet.', schaden: 2.1, ziele: 3, treffer: { gift: { dps: 30, dauer: 4 } } },
        { name: 'Herrin des Waldes', text: 'Fünf Ziele, starkes Gift.', schaden: 3.2, ziele: 5, takt: 0.85, treffer: { gift: { dps: 90, dauer: 4 } } }],
        kraft: { id: 'ranken', name: 'Zorn des Waldes', warte: 45, text: 'Überall brechen Dornen aus dem Boden.', ort: 'alle', art: 'chaos', wirkung: { schaden: 240, betaeubt: { dauer: 2.5, chance: 1 }, gift: { dps: 70, dauer: 5 } } } },
    } },
  magierin: { name: 'Magierin', titel: 'Seraphine Aschenherz', art: 'feuer', schaden: 30, takt: 0.9, weite: 4.4, tempo: 4.2, bonus: ['feuer', 'frost'], bonusText: 'Feuer- und Frosttürme +10 %', text: 'Herrin über Feuer und Eis.',
    treffer: { brand: { dps: 8, dauer: 2 } },
    faehigkeiten: [
      { id: 'meteor', name: 'Meteor', warte: 22, text: 'Riesiger Einschlag mit Brand.', ort: 'gruppe', r: 2.4, art: 'feuer', zone: { dauer: 0.7, takt: 9, sorte: 'meteor', vorlauf: 0.65 }, wirkung: { schaden: 220, brand: { dps: 35, dauer: 4 } } },
      { id: 'nova', name: 'Frostnova', warte: 20, text: 'Friert alles um dich ein.', ort: 'held', r: 3, art: 'kaelte', wirkung: { schaden: 50, kalt: { bremse: 0.6, dauer: 4, frost: 100 } } }],
    rang2: { name: 'Zauberin', text: '+35 % Schaden, Geschosse explodieren.', schaden: 1.35, spreng: 0.8 },
    wege: {
      pyro: { name: 'Pyromantin', stufen: [
        { name: 'Flammenweberin', text: 'Größere Feuerbälle, heißer Brand.', schaden: 2.1, spreng: 1.2, treffer: { brand: { dps: 30, dauer: 3 } } },
        { name: 'Aschenfürstin', text: 'Explosionen verschlingen Gruppen.', schaden: 3.4, spreng: 1.7, treffer: { brand: { dps: 70, dauer: 3 } } },
        { name: 'Sonnentochter', text: 'Jeder Schuss eine kleine Sonne.', schaden: 6, spreng: 2.3, takt: 0.8, treffer: { brand: { dps: 170, dauer: 3 } } }],
        kraft: { id: 'hoelle', name: 'Höllenregen', warte: 45, text: 'Meteore prasseln sechs Sekunden lang nieder.', ort: 'gruppe', r: 3.2, art: 'feuer', zone: { dauer: 6, takt: 0.6, sorte: 'meteor' }, wirkung: { schaden: 190, brand: { dps: 60, dauer: 3 } } } },
      kryo: { name: 'Kryomantin', stufen: [
        { name: 'Eisweberin', text: 'Ihre Schüsse bremsen und frieren.', schaden: 1.8, spreng: 1, art: 'kaelte', treffer: { kalt: { bremse: 0.45, dauer: 2, frost: 30 } } },
        { name: 'Winterfürstin', text: 'Friert schneller, trifft breiter.', schaden: 2.8, spreng: 1.5, art: 'kaelte', treffer: { kalt: { bremse: 0.55, dauer: 2.5, frost: 48 } } },
        { name: 'Eiskaiserin', text: 'Ein wandelnder Winter.', schaden: 4.8, spreng: 2, art: 'kaelte', takt: 0.75, treffer: { kalt: { bremse: 0.65, dauer: 3, frost: 70 } } }],
        kraft: { id: 'eiszeit', name: 'Eiszeit', warte: 50, text: 'Jeder Gegner auf der Karte gefriert.', ort: 'alle', art: 'kaelte', wirkung: { schaden: 200, kalt: { bremse: 0.6, dauer: 6, frost: 220 } } } },
    } },
  hexer: { name: 'Hexer', titel: 'Vael der Verstoßene', art: 'chaos', schaden: 22, takt: 0.8, weite: 4.4, tempo: 4.4, bonus: ['chaos', 'blitz'], bonusText: 'Dunkelelfen- und Blitztürme +10 %', text: 'Dunkelelf mit Gift und Sturm.',
    treffer: { gift: { dps: 7, dauer: 3 } },
    faehigkeiten: [
      { id: 'wolke', name: 'Seuchenwolke', warte: 18, text: 'Starkes Gift auf eine Gruppe.', ort: 'gruppe', r: 2.2, art: 'chaos', zone: { dauer: 5, takt: 0.6, sorte: 'wolke' }, wirkung: { schaden: 8, gift: { dps: 16, dauer: 4 } } },
      { id: 'sturm', name: 'Seelensturm', warte: 28, text: 'Blitze und Fluch in weitem Umkreis.', ort: 'held', r: 5.5, art: 'blitz', bild: 'sturm', wirkung: { schaden: 80, fluch: { mehr: 0.4, dauer: 6 }, schock: { mehr: 0.2, dauer: 4 } } }],
    rang2: { name: 'Adept', text: '+35 % Schaden, stärkeres Gift.', schaden: 1.35, treffer: { gift: { dps: 16, dauer: 3 } } },
    wege: {
      seuche: { name: 'Seuchenfürst', stufen: [
        { name: 'Giftmischer', text: 'Giftbomben statt Bolzen.', schaden: 1.8, spreng: 1.1, treffer: { gift: { dps: 34, dauer: 4 } } },
        { name: 'Pestbringer', text: 'Größere Wolken, tödlicheres Gift.', schaden: 2.6, spreng: 1.6, treffer: { gift: { dps: 75, dauer: 4 } } },
        { name: 'Herr der Fäulnis', text: 'Was er berührt, zerfällt.', schaden: 4.2, spreng: 2.1, takt: 0.8, treffer: { gift: { dps: 180, dauer: 4 } } }],
        kraft: { id: 'pest', name: 'Die große Fäulnis', warte: 45, text: 'Jeder Gegner auf der Karte wird schwer vergiftet.', ort: 'alle', art: 'chaos', wirkung: { schaden: 120, gift: { dps: 200, dauer: 8 } } } },
      sturmruf: { name: 'Sturmrufer', stufen: [
        { name: 'Funkenhand', text: 'Seine Angriffe sind Kettenblitze.', schaden: 2, ketten: 3, art: 'blitz', treffer: { schock: { mehr: 0.15, dauer: 2 } } },
        { name: 'Gewitterseele', text: 'Fünf Ziele je Blitz.', schaden: 3, ketten: 5, art: 'blitz', treffer: { schock: { mehr: 0.25, dauer: 2 } } },
        { name: 'Auge des Sturms', text: 'Neun Ziele, alle verwundbar.', schaden: 5, ketten: 9, takt: 0.7, art: 'blitz', treffer: { schock: { mehr: 0.4, dauer: 3 } } }],
        kraft: { id: 'urteil', name: 'Himmelsurteil', warte: 45, text: 'Ein Blitz für jeden Gegner auf der Karte.', ort: 'alle', art: 'blitz', bild: 'sturm', wirkung: { schaden: 700, betaeubt: { dauer: 1.5, chance: 1 } } } },
    } },
};

// Talente: je Heldenstufe ein Punkt.
export const TALENTE = {
  k0: { max: 5, text: '+30 % Stärke, 6 % kürzere Wartezeit' },
  k1: { max: 5, text: '+30 % Stärke, 6 % kürzere Wartezeit' },
  k2: { max: 5, text: '+30 % Stärke, 6 % kürzere Wartezeit' },
  macht: { name: 'Macht', max: 10, text: '+10 % Schaden deiner Angriffe' },
  eile: { name: 'Gewandtheit', max: 8, text: '+6 % Angriffstempo und Lauftempo' },
  fuehrung: { name: 'Führung', max: 6, text: 'Türme in deiner Nähe machen +5 % Schaden' },
};

export const rangText = (klasse, rang, weg) => {
  const h = HELDEN[klasse];
  return rang <= 1 ? { name: h.name, text: h.text } : rang === 2 ? h.rang2 : h.wege[weg].stufen[rang - 3];
};

/** Alle Kampfwerte des Helden aus Rang, Weg und Talenten. */
export function heldWerte(h, klasse) {
  const d = HELDEN[klasse];
  const w = { art: d.art, schaden: d.schaden, takt: d.takt, weite: d.weite, tempo: d.tempo, haelt: d.haelt || 0, hieb: 0.7, spreng: 0, ziele: 1, ketten: 0, aura: 0, treffer: { ...d.treffer } };
  const nimm = (s) => {
    for (const [k, v] of Object.entries(s)) {
      if (k === 'treffer') Object.assign(w.treffer, v);
      else if (k === 'schaden') w.mehr = v;                // Faktor des höchsten Rangs zählt, nicht alle nacheinander
      else if (k === 'takt') w.takt = d.takt * v;
      else if (k in w) w[k] = v;
    }
  };
  w.mehr = 1;
  if (h.rang >= 2) nimm(d.rang2);
  for (let r = 3; r <= h.rang; r++) nimm(d.wege[h.weg].stufen[r - 3]);
  const t = h.talente;
  w.schaden = w.schaden * w.mehr * (1 + (h.stufe - 1) * 0.07) * (1 + t.macht * 0.1);
  w.takt /= 1 + t.eile * 0.06;
  w.tempo *= 1 + t.eile * 0.03;
  w.aura += t.fuehrung * 0.05;
  return w;
}

/** Die Fähigkeiten, die der Held gerade hat: zwei von Anfang an, die dritte ab Rang 3. */
export const faehigkeiten = (h, klasse) => [...HELDEN[klasse].faehigkeiten, ...(h.rang >= 3 ? [HELDEN[klasse].wege[h.weg].kraft] : [])];
