// Baupläne: Starter-Bot und Hausgegner, aufgebaut mit denselben Andock-Schritten wie in der Werkstatt.
// Koordinaten in mm, vorne = -z, rechts = +x, oben = +y. Format "botschmiede-bauplan/0.2".
import { buildKatalog } from './model.js';
import { baue } from './bauOps.js';

export const FORMAT = 'botschmiede-bauplan/0.2';
const KAT = buildKatalog();

const bauplan = (name, nummer, schritte) => baue({ format: FORMAT, name, nummer, parts: [] }, KAT, schritte);

// Grundplatte mit zwei Antriebsmodulen links und rechts
const fahrwerk = ({ laenge, breite, dicke = 4, radVersatz = 0, rad = 'rad-gummi-60', motor = 'gm-25-21' }) => [
  ['lochplatte', { id: 'grund', dims: { laenge, breite, dicke }, pos: [0, -20, 0] }],
  ['antrieb', { id: 'rad-r', radId: rad, motorId: motor, an: 'grund', seite: 'rechts', versatz: [radVersatz] }],
  ['spiegeln', { id: 'rad-r' }],
];
const auf = (typ, id, versatz, extra = {}) => [typ, { id, an: 'grund', seite: 'oben', versatz, ...extra }];
const augen = (y, z, abstand = 25, farbe = '#ffffff', groesse = 14) => [
  ['kugel', { id: 'auge-l', pos: [-abstand, y, z], dims: { durchmesser: groesse }, farbe }],
  ['kugel', { id: 'auge-r', pos: [abstand, y, z], dims: { durchmesser: groesse }, farbe }],
];

export const STARTER = bauplan('Erstling', 7, [
  ...fahrwerk({ laenge: 150, breite: 130, dicke: 3 }),
  ['block', { id: 'traeger-r', dims: { laenge: 8, hoehe: 45, breite: 60 }, an: 'grund', seite: 'oben', versatz: [12, 0], buendig: ['vorne'] }],
  ['spiegeln', { id: 'traeger-r' }],
  ['scheibe', { id: 'scheibe', pos: [0, 17, -62], dims: { durchmesser: 100, dicke: 5, zaehne: 2 }, waffe: { achse: 'quer', uebersetzung: 1 } }],
  auf('waffenmotor', 'waffenmotor', [0, 15], { katId: 'bl-2830-1000' }),
  auf('akku', 'akku', [10, 45], { katId: 'lipo-3s-450' }),
  auf('regler', 'regler-waffe', [-40, -30], { katId: 'esc-bl-20' }),
  auf('regler', 'regler-fahrt', [40, -32], { katId: 'esc-dual-5' }),
  auf('empfaenger', 'empfaenger', [-40, 40]),
  auf('schalter', 'schalter', [55, 45]),
  ['rammbuegel', { id: 'buegel', rot: [0, 180, 0], dims: { breite: 200, tiefe: 40, durchmesser: 12 }, material: 'alu6061', an: 'grund', seite: 'hinten', farbe: '#ffd23f' }],
  ...augen(20, 15, 18),
  ['antenne', { id: 'antenne', pos: [55, 40, 45], dims: { hoehe: 50 } }],
]);

export const GEGNER_BAUPLAENE = {
  tuerstopper: bauplan('Türstopper', 1, [
    ...fahrwerk({ laenge: 180, breite: 140 }),
    ['keil', { id: 'keil', material: 'hardox', dims: { breite: 240, laenge: 70, hoehe: 30, dicke: 2.5 }, an: 'grund', seite: 'vorne', farbe: '#c1121f', finish: 'glanz' }],
    ['rammbuegel', { id: 'buegel', rot: [0, 180, 0], material: 'alu6061', dims: { breite: 240, tiefe: 50, durchmesser: 12 }, an: 'grund', seite: 'hinten', farbe: '#c1121f' }],
    auf('regler', 'regler-fahrt', [40, -40], { katId: 'esc-dual-5' }),
    auf('akku', 'akku', [0, 40], { katId: 'lipo-3s-450' }),
    auf('empfaenger', 'empfaenger', [-45, -40]),
    auf('schalter', 'schalter', [-50, 45]),
    ...augen(10, -45, 30, '#ffffff', 16),
  ]),

  rasenmaeher: bauplan('Rasenmäher', 2, [
    ...fahrwerk({ laenge: 160, breite: 130, radVersatz: 20 }),
    ['lochplatte', { id: 'ausleger', dims: { laenge: 40, breite: 80, dicke: 6 }, an: 'grund', seite: 'unten', versatz: [0, -70] }],
    ['block', { id: 'turm', dims: { laenge: 30, hoehe: 20, breite: 30 }, an: 'ausleger', seite: 'oben', buendig: ['vorne'] }],
    ['balken', { id: 'balken', material: 'hardox', pos: [0, 2, -95], dims: { laenge: 200, breite: 25, dicke: 6 }, waffe: { achse: 'vertikal', uebersetzung: 1.5 }, farbe: '#2d6a4f' }],
    auf('waffenmotor', 'waffenmotor', [0, 30], { katId: 'bl-2830-1000' }),
    auf('akku', 'akku', [0, 60], { katId: 'lipo-3s-450' }),
    auf('regler', 'regler-waffe', [-40, -35], { katId: 'esc-bl-20' }),
    auf('regler', 'regler-fahrt', [40, -35], { katId: 'esc-dual-5' }),
    auf('empfaenger', 'empfaenger', [-50, 50]),
    auf('schalter', 'schalter', [50, 50]),
    ['flosse', { id: 'flosse', pos: [0, 25, 55], dims: { laenge: 50, hoehe: 30 }, farbe: '#ff9f1c' }],
  ]),

  gabelstapler: bauplan('Gabelstapler', 3, [
    ...fahrwerk({ laenge: 170, breite: 140, radVersatz: 15 }),
    ['heber', { id: 'gabel', material: 'alu7075', antriebId: 'servo-25kg', dims: { laenge: 100, breite: 140, dicke: 4, tiefe: 55, hub: 55 }, an: 'grund', seite: 'oben', buendig: ['vorne'], farbe: '#f4a261' }],
    auf('regler', 'regler-fahrt', [50, 45], { katId: 'esc-dual-5' }),
    auf('akku', 'akku', [0, 50], { katId: 'lipo-3s-450' }),
    auf('empfaenger', 'empfaenger', [-50, 45]),
    auf('schalter', 'schalter', [-50, -40]),
    ['rammbuegel', { id: 'buegel', rot: [0, 180, 0], material: 'alu6061', dims: { breite: 200, tiefe: 40, durchmesser: 12 }, an: 'grund', seite: 'hinten', farbe: '#264653' }],
    ...augen(40, -45, 20, '#ffffff', 16),
  ]),

  nussknacker: bauplan('Nussknacker', 4, [
    ...fahrwerk({ laenge: 170, breite: 140, radVersatz: 20 }),
    ['keil', { id: 'keil', material: 'hardox', dims: { breite: 160, laenge: 60, hoehe: 25, dicke: 3 }, an: 'grund', seite: 'vorne', farbe: '#6d597a' }],
    ['klemme', { id: 'backe', material: 'alu7075', antriebId: 'servo-60kg', waffe: { modus: 'quetschen' }, dims: { laenge: 110, breite: 100, dicke: 5, oeffnung: 50 }, an: 'grund', seite: 'oben', buendig: ['vorne'], farbe: '#b56576' }],
    auf('regler', 'regler-fahrt', [50, 50], { katId: 'esc-dual-5' }),
    auf('akku', 'akku', [0, 50], { katId: 'lipo-3s-450' }),
    auf('empfaenger', 'empfaenger', [-50, 45]),
    auf('schalter', 'schalter', [55, -40]),
    ['kegel', { id: 'horn-l', pos: [-45, 15, -30], dims: { durchmesser: 12, hoehe: 30 } }],
    ['kegel', { id: 'horn-r', pos: [45, 15, -30], dims: { durchmesser: 12, hoehe: 30 } }],
  ]),

  klappspaten: bauplan('Klappspaten', 5, [
    ...fahrwerk({ laenge: 170, breite: 150, radVersatz: 35 }),
    ['flipper', { id: 'flipper', material: 'alu7075', antriebId: 'pneu-16', dims: { laenge: 150, breite: 150, dicke: 3, lippe: 40, hub: 100 }, an: 'grund', seite: 'oben', versatz: [0, 85], farbe: '#2a9d8f' }],
    ['gastank', { id: 'tank', katId: 'co2-12', rot: [0, 90, 0], an: 'grund', seite: 'oben', versatz: [0, -45] }],
    auf('akku', 'akku', [0, -18], { katId: 'lipo-3s-450' }),
    auf('regler', 'regler-fahrt', [50, 0], { katId: 'esc-dual-5' }),
    auf('empfaenger', 'empfaenger', [-50, 0]),
    auf('schalter', 'schalter', [-65, -30]),
    ...augen(14, -60, 30, '#ffffff', 12),
  ]),

  holzfaeller: bauplan('Holzfäller', 6, [
    ...fahrwerk({ laenge: 160, breite: 140, radVersatz: 20 }),
    ['hammer', { id: 'axt', material: 'titan', antriebId: 'bl-axt', dims: { laenge: 150, kopf: 22, dicke: 8 }, an: 'grund', seite: 'oben', buendig: ['vorne'], farbe: '#9d0208' }],
    auf('regler', 'regler-axt', [-50, -30], { katId: 'esc-bl-40' }),
    auf('regler', 'regler-fahrt', [45, -30], { katId: 'esc-dual-5' }),
    auf('akku', 'akku', [0, 50], { katId: 'lipo-3s-850' }),
    auf('empfaenger', 'empfaenger', [-55, 50]),
    auf('schalter', 'schalter', [50, 50]),
    ...augen(5, -75, 30, '#ffba08', 12),
  ]),
};

export const LEER = { format: FORMAT, name: 'Neuer Bot', nummer: 0, parts: [] };

export const clone = (bp) => JSON.parse(JSON.stringify(bp));
