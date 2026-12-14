// Bau-Operationen: Teile anlegen, an Flächen anderer Teile andocken, spiegeln.
// Werkstatt und Vorlagen nutzen dieselben Funktionen, damit alles im Stecksystem verschraubt ist.
import { FORMEN, DEKO, KATEGORIEN, ARME } from './data.js';
import { teilQuader, verbindungsQuader, istRotor, istArm } from './model.js';

export const SEITEN = {
  oben: { achse: 1, vz: 1, frei: [0, 2], name: 'oben' },
  unten: { achse: 1, vz: -1, frei: [0, 2], name: 'unten' },
  vorne: { achse: 2, vz: -1, frei: [0, 1], name: 'vorne' },
  hinten: { achse: 2, vz: 1, frei: [0, 1], name: 'hinten' },
  links: { achse: 0, vz: -1, frei: [2, 1], name: 'links' },
  rechts: { achse: 0, vz: 1, frei: [2, 1], name: 'rechts' },
};
const BUENDIG = { links: [0, -1], rechts: [0, 1], unten: [1, -1], oben: [1, 1], vorne: [2, -1], hinten: [2, 1] };

export function neueId(bp, basis) {
  let i = 1;
  while (bp.parts.some((p) => p.id === `${basis}-${i}`)) i++;
  return `${basis}-${i}`;
}

// Neues Teil mit Standardwerten. typ: Form, Deko, 'antrieb' oder Katalog-Kategorie.
export function neuesTeil(bp, kat, typ, extra = {}) {
  let p;
  if (FORMEN[typ]) {
    const f = FORMEN[typ];
    const dims = Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v[3]]));
    p = { art: 'form', form: typ, material: f.materialFest || (f.rotor || f.arm === 'hammer' ? 'hardox' : f.arm ? 'alu7075' : 'alu6061'), dims };
    if (f.rotor) p.waffe = { achse: typ === 'balken' ? 'vertikal' : 'quer', uebersetzung: 1 };
    if (f.arm) {
      p.antriebId = kat.has(ARME[f.arm].standard) ? ARME[f.arm].standard : [...kat.values()].find((k) => k.kat === ARME[f.arm].antriebe[0])?.id;
      if (typ === 'klemme') p.waffe = { modus: 'quetschen' };
    }
  } else if (DEKO[typ]) {
    const d = DEKO[typ];
    p = { art: 'deko', deko: typ, dims: Object.fromEntries(Object.entries(d.params).map(([k, v]) => [k, v[3]])), farbe: d.farbe };
  } else if (typ === 'antrieb') {
    p = { art: 'antrieb', motorId: 'gm-25-21', radId: 'rad-gummi-60' };
  } else if (KATEGORIEN[typ]) {
    p = { art: 'teil', katId: [...kat.values()].find((k) => k.kat === typ)?.id };
  } else {
    throw new Error(`Unbekannter Teiletyp: ${typ}`);
  }
  const { dims, ...rest } = extra;
  Object.assign(p, rest);
  if (dims) p.dims = { ...p.dims, ...dims };
  p.id = extra.id || neueId(bp, typ);
  p.pos = extra.pos || [0, 0, 0];
  p.rot = extra.rot || [0, 0, 0];
  return p;
}

const kante = (q, i, vz) => q.center[i] + vz * q.ext[i] / 2;

// Setzt part.pos so, dass sein Andock-Quader an der gewählten Seite des Ziels anliegt.
// versatz: Verschiebung in den beiden freien Achsen (mm); buendig: Kantennamen, an denen bündig ausgerichtet wird.
export function andocken(bp, kat, part, { an, seite = 'oben', versatz = [0, 0], buendig = [], spalt = 0 }) {
  const ziel = bp.parts.find((p) => p.id === an);
  if (!ziel) throw new Error(`Teil ${an} gibt es nicht`);
  const S = SEITEN[seite];
  if (!S) throw new Error(`Unbekannte Seite ${seite}`);
  // Rotoren docken mit ihrem ganzen Umfang an, alle anderen über ihren Verbindungsquader
  const quaderVon = (p) => (istRotor(p) ? teilQuader(p, kat)[0] : verbindungsQuader(p, kat) || teilQuader(p, kat)[0]);
  const zq = quaderVon(ziel);
  part.pos = part.pos || [0, 0, 0];

  // Antriebsmodul seitlich: Motor liegt auf dem Ziel, Rad hängt außen daneben
  if (part.art === 'antrieb' && S.achse === 0) {
    const rad = kat.get(part.radId).specs;
    const motor = kat.get(part.motorId);
    part.pos[0] = kante(zq, 0, S.vz) + S.vz * (rad.breite / 2 + 2 + spalt);
    part.pos[1] = kante(zq, 1, 1) + motor.mass[1] / 2;
    part.pos[2] = zq.center[2] + versatz[0];
    for (const b of buendig) {
      const [i, vz] = BUENDIG[b] || [];
      if (i === 2) part.pos[2] = kante(zq, 2, vz) - vz * rad.durchmesser / 2;
    }
    return part;
  }

  const eigen = quaderVon(part);
  const delta = eigen.center.map((v, i) => v - part.pos[i]);
  const ziel3 = zq.center.slice();
  ziel3[S.achse] = kante(zq, S.achse, S.vz) + S.vz * (eigen.ext[S.achse] / 2 + spalt);
  S.frei.forEach((i, k) => { ziel3[i] = zq.center[i] + (versatz[k] || 0); });
  for (const b of buendig) {
    const [i, vz] = BUENDIG[b] || [];
    if (i === undefined || i === S.achse) continue;
    ziel3[i] = kante(zq, i, vz) - vz * eigen.ext[i] / 2 + (versatz[S.frei.indexOf(i)] || 0);
  }
  part.pos = ziel3.map((v, i) => Math.round((v - delta[i]) * 2) / 2);
  return part;
}

// Spiegelbild an der Mittelebene x = 0
export function spiegelTeil(bp, part) {
  const q = JSON.parse(JSON.stringify(part));
  // Mit Seitenkürzel bleibt die Nummer erhalten (rad-0-r → rad-0-l), sonst wird neu durchgezählt
  const seite = /-(l|r|links|rechts)$/.test(part.id);
  const basis = seite ? part.id.replace(/-(l|r|links|rechts)$/, '') : part.id.replace(/-\d+$/, '');
  const endung = part.id.endsWith('-l') ? '-r' : part.id.endsWith('-r') ? '-l' : '';
  q.id = endung && !bp.parts.some((p) => p.id === basis + endung) ? basis + endung : neueId(bp, basis);
  q.pos[0] = -part.pos[0];
  q.rot = [part.rot[0], (360 - part.rot[1]) % 360, (360 - part.rot[2]) % 360];
  return q;
}

// Kleine Bau-Sprache für Vorlagen: [typ, { id, dims, material, an, seite, versatz, buendig, ... }]
export function baue(bp, kat, schritte) {
  for (const [typ, opt = {}] of schritte) {
    if (typ === 'spiegeln') {
      const quelle = bp.parts.find((p) => p.id === opt.id);
      bp.parts.push(spiegelTeil(bp, quelle));
      continue;
    }
    const { an, seite, versatz, buendig, spalt, ...extra } = opt;
    const p = neuesTeil(bp, kat, typ, extra);
    if (an) andocken(bp, kat, p, { an, seite, versatz, buendig, spalt });
    bp.parts.push(p);
  }
  return bp;
}

export const istGelenk = (p) => istArm(p);
export const istDrehteil = (p) => istRotor(p);
