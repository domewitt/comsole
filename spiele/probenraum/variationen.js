/* Probenraum: fünf Variationen je Stil. Nummer 1 ist der Stil, wie er in arrangeur.js steht. Die vier anderen stehen hier als Unterschied dazu.
   Tempo und Taktart bleiben immer gleich: Die gedehnte Stimme gilt weiter, der Wechsel sitzt auf der nächsten Eins.
   Reine Daten und Rechnung ohne Browser, läuft auch im Prüfstand (Node) und in anderen Karten.

   Kurzschrift der Muster, in Sechzehnteln je Takt:
     Trommeln  „0 8 10*.7“            Schritt, dahinter die Lautstärke
     Griffe    „0:3 3:3*.75“          Schritt : Länge, Lautstärke
     Bass      „0:3r 8:3q 14:2z“      Schritt : Länge und Ton (r Grundton, q Quinte, o Oktave, d Terz, z Durchgang)
     V = alle Viertel, U = die Achtel dazwischen, A8 = Achtel, A16 = Sechzehntel, auch mit Länge und Lautstärke („U:1*.8“)
   Steht für 3/4 (drei) nichts da, wird das 4/4-Muster gekürzt. pegel gleicht aus, dass manche Variation von Haus aus lauter klingt. */
'use strict';
const Variationen = (() => {
const REIHEN = { V: [0, 4, 8, 12], U: [2, 6, 10, 14], A8: [0, 2, 4, 6, 8, 10, 12, 14], A16: [...Array(16).keys()] };
const D = {
  /* --- Band --- */
  pop: [
    { name: 'Akustisch', pegel: 1.2, mitBass: false, flaeche: null, mensch: 0.8, instr: { drums: 'cajon', bass: 'kontrabass', tasten: 'akustik' },
      vier: { k: '0 7*.6 8*.8', s: '4*.8 12*.8', h: 'A16*.6', o: '', bass: '0:6r 8:5q 14:1.8z', griff: '0:3.6 4:1.6*.7 6:1.6*.6 7:2.6*.85 10:1.6*.6 12:1.8*.8 14:1.8*.6' } },
    { name: 'Tanzbar', pegel: 1.14, mitBass: false, pumpt: 0.35, instr: { drums: '909', bass: 'synthbass', tasten: 'klavier' },
      vier: { k: 'V', s: '4 12', h: 'A16*.5', o: 'U*.7', bass: 'U:1.8r 15:.9o', griff: '0:1.5 3:1.5*.8 6:1.5*.9 8:1.5*.85 11:1.5*.8 14:1.5*.8' } },
    { name: 'Weit', pegel: 1.32, mitBass: false, immerFlaeche: true, flaeche: 'pad', schlicht: true, instr: { drums: 'akustik', bass: 'fretless', tasten: 'epiano' },
      vier: { k: '0 10*.6', s: '8', h: 'V*.6', o: '', bass: '0:9.6r 10:5.6q', griff: '0:9.6 10:5.6*.7' }, drei: { k: '0', s: '8*.8', bass: '0:11.4r', griff: '0:11.4' } },
    { name: 'Funkig', pegel: 1.11, mitBass: false, flaeche: null, schwung16: 0.08, instr: { drums: 'rock', bass: 'slap', tasten: 'egitarre' },
      vier: { k: '0 3*.6 10', s: '4 12 15*.25', h: 'A16', o: '', bass: '0:1.5r 3:.8o 6:1.5r 8:.8r 11:1.5q 14:1.5z', griff: '2:.8*.8 3:.8*.6 6:.8 10:.8*.9 11:.8*.6 14:.8' } },
  ],
  rock: [
    { name: 'Unplugged', pegel: 1.12, mitBass: false, macht: false, mensch: 0.8, schlicht: true, instr: { drums: 'cajon', bass: 'kontrabass', tasten: 'akustik' },
      vier: { k: '0 8 10*.6', s: '4 12', h: 'A8*.6', bass: '0:7r 8:5.6r 14:1.8z', griff: '0:3.6 4:1.8*.8 6:1.8*.6 8:1.8*.9 10:1.8*.6 12:1.8*.85 14:1.8*.65' } },
    { name: 'Stampfend', pegel: 0.87, mitBass: false, instr: { drums: 'rock' },
      vier: { k: 'V', s: '4 12', h: 'V*.8', o: '', bass: 'V:3.6r', griff: '0:3 4:3*.8 8:3*.95 12:1.6*.8 14:1.6*.7' } },
    { name: 'Treibend', pegel: 1.25, mitBass: false, macht: 'blank', instr: { drums: 'hart', bass: 'bassplek', tasten: 'zerre' },
      vier: { k: '0 3*.8 6*.8 8 11*.8 14*.7', s: '4 12', h: '', o: 'V*.7', bass: 'A16:.9r', griff: 'A8:1.6' } },
    { name: 'Schwer', pegel: 1.23, mitBass: false, instr: { drums: 'hart', bass: 'bassplek', tasten: 'zerre' }, macht: 'blank',
      vier: { k: '0 3*.7 10*.9', s: '8', h: 'V*.7', o: '0*.7 8*.6', bass: '0:7.6r 8:5.6r 14:1.8q', griff: '0:7.6 8:5.6*.95 14:1.8*.8' }, drei: { bass: '0:7.6r 8:3.6q', griff: '0:7.6 8:3.6*.9' } },
  ],
  soul: [
    { name: 'Sanft', pegel: 1.58, leise: true, mensch: 1, glanz: null, flaeche: 'streicher', immerFlaeche: true, instr: { bass: 'fretless', tasten: 'epiano' },
      vier: { k: '0 10*.5', s: '4*.6 12*.6', h: 'A8*.7', r: '', bass: '0:7r 8:5q 14:1.8z', griff: '0:7.6 8:7.6*.8' } },
    { name: 'Treibend', pegel: 0.87, instr: { drums: 'motown', tasten: 'klavier' },
      vier: { k: 'V', s: 'V*.7 4 12', h: 'A8', r: '4 12', bass: 'V:1.8r U:1.8o', griff: 'A8:1.5*.8' } },
    { name: 'Gitarre', pegel: 1.18, glanz: null, flaeche: 'orgel', immerFlaeche: true, instr: { drums: 'akustik', bass: 'bassplek', tasten: 'egitarre' },
      vier: { k: '0 8 10*.8', s: '4 12', h: 'V', r: '', bass: '0:1.8r 2:1.8r 6:1.8d 8:3.6q 14:1.8z', griff: '4:1 12:1 14:.8*.5' }, drei: { bass: '0:1.8r 2:1.8r 6:1.8d 8:3.6q', griff: '4:1 8:1' }, nurSchlag: true },
    { name: 'Modern', pegel: 1.15, schwung16: 0.18, glanz: null, farbe: true, instr: { drums: 'boombap', bass: 'synthbass', tasten: 'wurlitzer' },
      vier: { k: '0 7*.8 10', s: '4 12', h: 'A16*.8', r: '', bass: '0:2.6r 7:2.6r 10:1.6o 13:2.6q', griff: '0:5.6 7:2.6*.7 10:5.6*.8' } },
  ],
  blues: [
    { name: 'Schleppend', pegel: 1.22, flaeche: 'orgel', immerFlaeche: true, instr: { tasten: 'egitarre' },
      vier: { k: '0 10*.6', s: '8', h: 'A8*.7', bass: '0:5.6r 6:1.6r 8:5.6q 14:1.6z', griff: '6:1.6*.8 8:6' }, drei: { bass: '0:5.6r 6:1.6r 8:3.6q', griff: '2:1.6*.7 4:6' } },
    { name: 'Boogie', instr: { bass: 'kontrabass', tasten: 'honkytonk' },
      vier: { k: 'V', s: '4 12', h: 'A8*.8', bass: '0:1.8r 2:1.6o 4:1.8d 6:1.6o 8:1.8q 10:1.6o 12:1.8d 14:1.6o', griff: '2:1.2 6:1.2*.9 8:1.2*.7 10:1.2 14:1.2*.9' } },
    { name: 'Veranda', pegel: 1.36, schlicht: true, mensch: 1.2, instr: { drums: 'cajon', bass: 'kontrabass', tasten: 'akustik' },
      vier: { k: 'V*.8', s: '', h: '', r: '4*.6 12*.6', bass: '0:3.4r 8:3.4r', griff: { roll: [0, 2, 1, 3, 0, 1, 2, 1], schritt: 2 } } },
    { name: 'Rockig', macht: true, instr: { drums: 'rock', bass: 'bassplek', tasten: 'egitarre' },
      vier: { k: '0 6*.7 8 10*.8', s: '4 12', h: 'V', o: '14*.6', bass: 'A8:1.6r', griff: 'V:1.7 U:1*.7' } },
  ],
  country: [
    { name: 'Zugfahrt', schlicht: true, glanz: null, instr: { drums: 'besen', tasten: 'akustik' },
      vier: { k: 'V*.8', s: 'A16*.35 2*.9 6*.9 10*.9 14*.9', h: '', bass: '0:1.8r 4:1.8q 8:1.8r 12:1.8q', griff: 'V:1*.5 U:1.2' } },
    { name: 'Gemächlich', pegel: 1.1, schlicht: true, glanz: null, flaeche: 'streicher', immerFlaeche: true, mensch: 0.8, instr: { drums: 'besen', bass: 'bassfinger', tasten: 'akustik' },
      vier: { k: '0 10*.5', s: '8*.7', h: 'V*.6', bass: '0:7r 8:5.6q 14:1.8z', griff: { roll: [0, 1, 2, 3, 2, 1, 2, 1], schritt: 2 } } },
    { name: 'Kneipe', schwung: 1 / 3, glanz: null, instr: { tasten: 'honkytonk' },
      vier: { k: '0 8', s: '4 12', h: 'A8*.8', bass: 'gehend', griff: '2:1.2*.9 4:1.6 6:1.2*.6 10:1.2*.9 12:1.6 14:1.2*.6' } },
    { name: 'Rockig', pegel: 0.85, glanz: null, macht: true, instr: { drums: 'rock', bass: 'bassplek', tasten: 'egitarre' },
      vier: { k: '0 6*.8 8 10*.7', s: '4 12', h: 'A8', o: '14*.5', bass: 'A8:1.7r', griff: '0:2.6 3:2.6*.8 6:1.6*.9 8:2.6*.9 11:2.6*.8 14:1.6*.8' } },
  ],
  folk: [
    { name: 'Gezupft', pegel: 1.15, still: true, instr: { tasten: 'nylon' }, vier: { bass: '0:7.4r 8:7.4q', griff: { roll: [0, 2, 1, 3, 2, 1, 3, 2], schritt: 2 } }, drei: { bass: '0:11r', griff: { roll: [0, 2, 1, 3, 2, 1], schritt: 2 } } },
    { name: 'Stampfend', pegel: 0.85, glanz: { k: 'banjo', roll: [0, 1, 2, 3, 0, 2, 1, 2], schritt: 2, okt: 0, v: 0.5, ab: 1 }, instr: { drums: 'palmas' },
      vier: { k: 'V', s: '', h: '', r: '4 12 14*.7', bass: 'V:3r', griff: 'V:1.8 U:1.4*.5' }, drei: { k: '0 4*.6 8*.6', r: '4 8' } },
    { name: 'Ukulele', pegel: 0.9, instr: { drums: 'perkussion', bass: 'bassfinger', tasten: 'ukulele' },
      vier: { k: '0 6*.6 8', s: '4*.6 12*.6', h: 'A8*.8', bass: '0:5.4r 6:1.8q 8:5.4r 14:1.8z', griff: '0:3 4:1.2 6:1.2*.6 7:1.2*.85 10:1.2*.7 12:1.2 14:1.2*.6' } },
    { name: 'Irisch', flaeche: 'akkordeon', immerFlaeche: true, mensch: 0.5, instr: { tasten: 'mandoline', bass: 'fretless' },
      vier: { k: '0 3*.5 6*.7 8 11*.5 14*.7', s: '4*.4 12*.4', h: 'A16*.7', bass: '0:7.4r 8:7.4r', griff: { roll: [0, 1, 2, 3, 2, 1, 2, 3], schritt: 1 } } },
  ],
  funk: [
    { name: 'Sparsam', pegel: 1.21, instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'clavinet' },
      vier: { k: '0 10', s: '4 12', h: 'A8', bass: '0:1.2r 2:.8r 10:1.2r 14:1.6z', griff: '3:.8*.8 7:.8 15:.8*.7' }, drei: { griff: '3:.8*.8 7:.8 10:.8*.7' } },
    { name: 'Synth', pegel: 1.12, schwung16: 0, pumpt: 0.15, instr: { drums: 'achtziger', bass: 'synthbass', tasten: 'synthblech' },
      vier: { k: '0 6*.8 10', s: '4 12', h: 'A8', o: '14*.6', bass: '0:1.6r 2:.8r 3:.8o 6:1.6r 8:1.6r 10:.8o 11:.8r 14:1.6z', griff: '0:1.2 3:1.2*.8 10:2.6*.9' } },
    { name: 'Parade', pegel: 1.12, schlicht: true, schwung16: 0.2, instr: { drums: 'samba', bass: 'tuba', tasten: 'blaeser' },
      vier: { k: '0 3*.7 6*.8 10*.8 12*.9', s: '0*.6 3*.8 4*.4 6*.9 8*.5 10*.9 12*.7 14*.8 15*.4', h: '', r: '0 3 6 10 12', bass: '0:2.6r 4:1.6q 6:1.6r 8:2.6r 12:1.8q 14:1.8z', griff: '3:1*.8 6:1.8 11:1*.8 14:1.4*.9' } },
    { name: 'Bläser', pegel: 1.25, glanz: { k: 'blaeser', stoss: '0:.8 3:.8*.8 6:1.6*.9 11:.8*.8 14:1.6', stoss3: '0:.8 3:.8*.8 6:2.4', v: 0.5, ab: 1 }, instr: { bass: 'bassplek', tasten: 'orgel' },
      vier: { k: '0 2*.7 7*.8 10', s: '4 12 9*.3', h: 'A16*.8', bass: '0:.9r 2:.9r 4:.9o 6:1.6r 10:.9q 12:.9o 14:1.6z', griff: '0:3.6*.8 6:1.6*.9 8:5.6*.7' } },
  ],
  punk: [
    { name: 'Rasend', mitBass: false, vier: { k: 'V', s: 'U', h: 'A8', o: '', bass: 'A16:.9r', griff: 'A16:.9*.85' }, drei: { s: '2 6 10' } },
    { name: 'Melodisch', pegel: 0.9, mitBass: false, macht: true, instr: { tasten: 'egitarre' }, vier: { k: '0 6*.7 10*.8', s: '4 12', h: 'A8', o: '0*.6', bass: '0:3.6r 4:1.8d 6:1.8q 8:3.6o 12:1.8q 14:1.8z', griff: '0:5.6 6:5.6*.9 12:3.6*.9' } },
    { name: 'Offbeat', mitBass: false, macht: false, nurSchlag: true, instr: { drums: 'akustik', tasten: 'egitarre' }, vier: { k: '0 8', s: '4 12', h: 'A8', o: '', bass: 'gehend', griff: 'U:1' } },
    { name: 'Stampfend', mitBass: false, instr: { drums: 'hart' }, vier: { k: 'V', s: '8', h: '', o: 'V*.7', bass: 'V:3.4r', griff: '0:3.4 4:3.4*.8 8:3.4 12:1.6*.85 14:1.6*.85' } },
  ],
  metal: [
    { name: 'Doppelbass', pegel: 1.1, vier: { k: 'A16*.75 0', s: '4 12', h: '', o: 'V*.7', bass: 'A16:.9r', griff: '0:3.6 4:3.6*.9 8:3.6 12:3.6*.9' } },
    { name: 'Schwer', pegel: 1.11, schlicht: true, vier: { k: '0 6*.6 10*.8', s: '8', h: '', o: '0*.8 8*.7', bass: '0:7.6r 8:7.6r', griff: '0:7.6 8:5.6 14:1.6*.8' }, drei: { bass: '0:11.4r', griff: '0:7.6 8:3.6*.9' } },
    { name: 'Galopp', vier: { k: '0 2*.7 3*.7 4 6*.7 7*.7 8 10*.7 11*.7 12 14*.7 15*.7', s: '4 12', h: 'A8', o: '', bass: '0:1.8r 2:.9r 3:.9r 4:1.8r 6:.9r 7:.9r 8:1.8r 10:.9r 11:.9r 12:1.8r 14:.9r 15:.9r', griff: '0:1.6 2:.8*.8 3:.8*.8 4:1.6 6:.8*.8 7:.8*.8 8:1.6 10:.8*.8 11:.8*.8 12:1.6 14:.8*.8 15:.8*.8' } },
    { name: 'Achtziger', flaeche: 'synthblech', immerFlaeche: true, instr: { drums: 'achtziger' }, vier: { k: '0 8 10*.8', s: '4 12', h: 'A8', o: '', bass: 'A8:1.8r', griff: '0:1.6 2:1.6*.7 4:1.6*.7 6:3.6 10:1.6*.7 12:3.6' } },
  ],
  gospel: [
    { name: 'Andacht', pegel: 1.58, still: true, flaeche: 'chor', immerFlaeche: false, mensch: 1, instr: { tasten: 'orgel', bass: 'fretless' }, vier: { bass: '0:7.6r 8:7.6q', griff: '0:7.7 8:7.7*.85' }, drei: { bass: '0:11.4r', griff: '0:11.4' } },
    { name: 'Jubelnd', schwung: 0, instr: { drums: 'motown', tasten: 'klavier' }, vier: { k: 'V', s: 'U', h: 'A8', r: 'U', bass: 'gehend', griff: 'V:1.4 U:1.2*.8' }, drei: { s: '2 6 10' } },
    { name: 'Modern', pegel: 1.4, schwung: 0, schwung16: 0.2, flaeche: 'pad', instr: { drums: 'boombap', bass: 'synthbass', tasten: 'epiano' }, vier: { k: '0 3*.7 10', s: '4 12', h: 'A16*.7', r: '', bass: '0:2.6r 3:2.6r 10:2.6o 13:2.6z', griff: '0:9.6 10:5.6*.85' } },
    { name: 'Getragen', pegel: 1.34, leise: true, instr: { drums: 'jazz' }, vier: { k: '0 14*.4', s: '8*.8', h: 'A8*.7', r: '', bass: '0:7r 8:5.6q 14:1.8z', griff: { roll: [0, 1, 2, 3, 2, 1, 2, 3], schritt: 2 } } },
  ],
  motown: [
    { name: 'Sanft', pegel: 1.39, leise: true, immerFlaeche: true, glanz: null, instr: { drums: 'jazz', tasten: 'vibra' }, vier: { k: '0 8*.7', s: '4*.6 12*.6', h: 'A8*.7', r: '', bass: '0:5.6r 6:1.8q 8:5.6o 14:1.8z', griff: '0:7.6 8:7.6*.8' } },
    { name: 'Stampfend', instr: { drums: 'palmas', tasten: 'klavier' }, vier: { k: 'V', s: '', h: '', r: 'V 14*.6', bass: 'V:2.6r 14:1.8z', griff: 'V:3*.9' } },
    { name: 'Gitarre', glanz: null, flaeche: 'orgel', immerFlaeche: true, nurSchlag: true, instr: { tasten: 'egitarre' }, vier: { k: '0 6*.7 8', s: '4 12', h: 'A8', r: 'A8*.6', bass: '0:1.8r 2:.9r 3:.9q 4:1.8o 6:1.8q 8:1.8r 10:.9d 11:.9q 12:1.8o 14:1.8z', griff: '4:1 7:.8*.5 12:1 15:.8*.5' }, drei: { griff: '4:1 7:.8*.5 8:1' } },
    { name: 'Modern', pegel: 1.2, glanz: null, pumpt: 0.35, instr: { drums: '909', bass: 'synthbass', tasten: 'klavier' }, vier: { k: 'V', s: '4 12', h: 'A16*.5', o: 'U*.7', r: '', bass: '0:1.8r 3:1.8r 6:1.8o 8:1.8r 11:1.8q 14:1.8z', griff: '0:1.4 3:1.4*.8 6:1.4*.9 10:1.4*.9 13:1.4*.8' } },
  ],
  surf: [
    { name: 'Strand', schlicht: true, mensch: 0.7, instr: { drums: 'perkussion', bass: 'kontrabass', tasten: 'ukulele' }, vier: { k: '0 8', s: '4*.6 12*.6', h: 'A8*.7', bass: '0:7r 8:5.6q 14:1.8z', griff: '0:1.8 4:1.8*.8 6:1.4*.6 8:1.8*.9 12:1.8*.8 14:1.4*.6' } },
    { name: 'Twist', pegel: 1.13, schwung: 0.2, instr: { drums: 'motown', tasten: 'orgel' }, vier: { k: 'V', s: '4 6*.8 12 14*.8', h: 'V', r: '4 12', bass: 'V:1.8r 2:1.6d 6:1.6q 10:1.6o 14:1.6q', griff: '2:.9 6:.9*.9 10:.9 14:.9*.9' } },
    { name: 'Agent', pegel: 1.19, schlicht: true, flaeche: 'streicher', immerFlaeche: true, instr: { drums: 'jazz', bass: 'kontrabass', tasten: 'vibra' }, vier: { k: '0 6*.6', s: '12*.8', h: '0 4 6*.6 8 12 14*.6', bass: '0:1.8r 3:1.8r 6:1.8q 8:1.8o 11:1.8q 14:1.8z', griff: '0:7.6 8:7.6*.7' } },
    { name: 'Rasend', instr: { drums: 'hart' }, vier: { k: 'V', s: 'U 12 13*.6 15*.6', h: 'A8', bass: 'A16:.9r', griff: 'A8:1.4' }, drei: { s: '2 6 10' } },
  ],
  bluegrass: [
    { name: 'Gezupft', pegel: 1.31, glanz: null, mensch: 0.8, instr: { tasten: 'akustik' }, vier: { bass: '0:7r 8:7q', griff: { roll: [0, 2, 1, 3, 0, 2, 3, 1], schritt: 1 } } },
    { name: 'Gemütlich', pegel: 1.26, glanz: { k: 'banjo', roll: [0, 1, 2, 3], schritt: 2, okt: 0, v: 0.55, ab: 0 }, instr: { tasten: 'akustik' }, vier: { bass: '0:7r 8:5.6q 14:1.8z', griff: '0:1.6*.5 4:3 8:1.6*.5 12:3' }, drei: { bass: '0:11r', griff: '4:3 8:3*.9' } },
    { name: 'Stampfend', pegel: 0.87, still: false, schlicht: true, instr: { drums: 'cajon' }, vier: { k: 'V', s: 'U*.8', h: '', r: '4 12', bass: 'V:1.8r U:1.4q', griff: 'V:1.4*.7 U:.8' }, drei: { s: '2*.7 6*.7 10*.7' } },
    { name: 'Rasant', glanz: { k: 'banjo', roll: [0, 1, 2, 3, 1, 2, 3, 2], schritt: 1, okt: 12, v: 0.55, ab: 0 }, vier: { bass: 'gehend', griff: 'U:.7 3:.6*.6 7:.6*.6 11:.6*.6 15:.6*.6' } },
  ],
  /* --- Elektro --- */
  techno: [
    { name: 'Minimal', pegel: 1.29, flaeche: 'pad', immerFlaeche: true, instr: { bass: 'sub', tasten: 'zupf' }, vier: { k: 'V', s: '', h: 'U*.5', o: '', r: '3*.6 7*.4 10*.6 14*.5', bass: '3:.9r 6:.9r 11:.9r 14:.9o', griff: '6:1.2 14:1.2*.6' }, drei: { bass: '3:.9r 6:.9r 10:.9o', griff: '6:1.2' } },
    { name: 'Hart', pumpt: 0.85, instr: { drums: '909', bass: 'reese', tasten: 'supersaw' }, vier: { k: 'V', s: 'V*.6', h: 'A16*.6', o: 'U', r: '', bass: 'U:1.8r', griff: '0:.9 2:.9*.7 3:.9*.9 6:.9 8:.9*.7 10:.9*.8 11:.9*.9 14:.9' } },
    { name: 'Acid', flaeche: 'pad', immerFlaeche: true, instr: { bass: 'acid', tasten: 'stab' }, vier: { k: 'V', s: '4*.8 12*.8', h: 'A16*.3', o: 'U*.8', r: '', bass: '0:.9r 1:.9r 2:.9o 3:.9r 5:.9r 6:.9r 7:.9o 8:.9r 10:.9r 11:.9o 12:.9r 13:.9q 15:.9o', griff: '3:1*.8 11:1*.6' }, drei: { bass: '0:.9r 1:.9r 2:.9o 3:.9r 5:.9r 6:.9r 7:.9o 9:.9r 10:.9r 11:.9o', griff: '3:1*.8' } },
    { name: 'Gebrochen', pegel: 1.24, pumpt: 0.4, instr: { drums: 'breaks', bass: 'analog', tasten: 'stab' }, vier: { k: '0 6*.8 10', s: '4 12 15*.4', h: 'A16*.8', o: '14*.6', r: '', bass: '0:2.6r 3:.9r 6:2.6r 10:1.8o 13:1.8r', griff: '0:1.5 6:1.5*.9 11:1.5*.8' } },
  ],
  house: [
    { name: 'Deep', pegel: 1.28, farbe: true, flaeche: 'pad', pumpt: 0.4, instr: { bass: 'sub', tasten: 'epiano' }, vier: { k: 'V', s: '4*.6 12*.6', h: 'A16*.25', o: 'U*.6', r: '7*.4 15*.4', bass: '0:2.6r 6:1.8r 10:3.6r', griff: '3:2.6 10:3.6*.8' }, drei: { bass: '0:2.6r 6:3.6r', griff: '3:2.6 7:3.6*.8' } },
    { name: 'Funky', flaeche: null, pumpt: 0.3, instr: { bass: 'slap', tasten: 'egitarre' }, vier: { k: 'V', s: '4 12', h: 'A16*.5', o: 'U', r: '', bass: '0:.9r 2:.9o 3:.9r 6:.9o 7:.9r 8:.9r 10:.9o 11:.9q 14:1.6z', griff: '2:.8 3:.8*.6 6:.8 7:.8*.6 10:.8 11:.8*.6 14:.8 15:.8*.6' } },
    { name: 'Orgel', pegel: 1.46, flaeche: null, instr: { tasten: 'orgel', bass: 'fmbass' }, vier: { k: 'V', s: '4 12', h: 'A8*.4', o: 'U*.8', r: '3*.4 11*.4', bass: '0:1.4r 3:1.4r 7:1.4r 10:1.4o 14:1.4r', griff: '2:1.2 5:1*.7 8:1.2*.8 11:1.2 14:1.2*.8' } },
    { name: 'Latin', pegel: 0.9, flaeche: null, pumpt: 0.3, instr: { drums: 'latin', bass: 'synthbass' }, vier: { k: 'V', s: '6*.8 14*.8', h: 'A16*.6', o: 'V*.7', r: '0 3 6 10 12', bass: '0:2.6r 3:2.6q 6:5.6o 12:1.8q 14:1.8z', griff: '0:1.6 3:1.6*.9 5:.9*.7 6:1.6*.9 9:1.6*.8 11:1.6*.9 14:1.6*.9' } },
  ],
  hiphop: [
    { name: 'Jazzig', farbe: true, schwung16: 0.28, instr: { bass: 'kontrabass', tasten: 'vibra' }, vier: { k: '0 7*.7 8*.6 10', s: '4 12', h: 'A8 7*.3', bass: '0:3.4r 4:2.6q 7:2.6r 10:3.4d 14:1.8z', griff: '0:6.6 7:8*.7' } },
    { name: 'Westküste', pegel: 0.87, schwung16: 0.05, glanz: { k: 'supersaw', roll: [2, 2, 1, 2], schritt: 4, okt: 12, v: 0.22, ab: 1 }, instr: { drums: '808', bass: 'synthbass', tasten: 'clavinet' }, vier: { k: '0 3*.8 8 11*.7', s: '4 12', h: 'A8', bass: '0:2.6r 3:1.6r 6:1.6o 8:2.6r 11:1.6q 14:1.6z', griff: 'V:1.2*.9 14:1*.6' } },
    { name: 'Düster', flaeche: null, instr: { drums: 'trap', bass: '808', tasten: 'streichquartett' }, vier: { k: '0 3*.7 10', s: '4 12', h: 'A8 13*.4 15*.4', bass: '0:7r 10:5.6r', griff: '0:1.8 2:1.8*.7 4:1.8*.8 8:1.8*.9 10:1.8*.7 12:1.8*.8' } },
    { name: 'Akustisch', pegel: 1.15, schwung16: 0.15, mensch: 0.8, instr: { drums: 'cajon', bass: 'fretless', tasten: 'nylon' }, vier: { k: '0 6*.6 10*.9', s: '4 12', h: 'A16*.5', bass: '0:7r 10:5.6q', griff: { roll: [0, 2, 3, 1, 2, 3, 2, 1], schritt: 2 } } },
  ],
  trance: [
    { name: 'Verträumt', pegel: 0.87, pumpt: 0.45, immerFlaeche: true, glanz: { k: 'harfe', roll: [0, 1, 2, 3, 2, 3, 1, 2], schritt: 2, okt: 12, v: 0.5, ab: 0 }, instr: { bass: 'sub', tasten: 'klavier' }, vier: { k: 'V*.85', s: '', h: 'U*.5', o: '', bass: '0:7.4r 8:7.4r', griff: '0:7.6*.9 8:7.6*.75' } },
    { name: 'Hypnotisch', glanz: null, flaeche: 'pad', immerFlaeche: true, instr: { drums: 'elektro', bass: 'acid', tasten: 'zupf' }, vier: { k: 'V', s: '', h: 'U', o: '', r: '3*.4 11*.4', bass: '1:.8r 2:.8r 3:.8r 5:.8r 6:.8r 7:.8r 9:.8r 10:.8r 11:.8r 13:.8r 14:.8r 15:.8r', griff: { roll: [0, 0, 2, 0, 1, 0, 3, 0], schritt: 1 } } },
    { name: 'Hymne', pegel: 0.89, glanz: null, flaeche: 'streicher', immerFlaeche: true, vier: { k: 'V', s: '4 12', h: 'A16*.25', o: 'U', bass: 'U:1.8r', griff: '0:5.6 6:5.6*.95 12:3.6*.95' } },
    { name: 'Gebrochen', pumpt: 0.35, instr: { drums: 'breaks', bass: 'reese' }, vier: { k: '0 7*.6 10', s: '4 12', h: 'A16*.8', o: '', bass: '0:5.6r 6:3.6r 10:5.6r', griff: '0:3.6 6:3.6*.8' } },
  ],
  dnb: [
    { name: 'Sanft', pegel: 0.83, farbe: true, instr: { bass: 'sub', tasten: 'klavier' }, vier: { k: '0 10', s: '4*.8 12*.8', h: 'A16*.6', o: '', bass: '0:9.6r 10:5.6q', griff: { roll: [0, 2, 3, 1], schritt: 2 } } },
    { name: 'Dunkel', flaeche: 'pad', immerFlaeche: true, instr: { tasten: 'stab' }, vier: { k: '0 6*.8 10', s: '4 12', h: 'A8', o: '', bass: '0:1.6r 3:1.6r 6:1.6r 8:1.6o 11:3.6r', griff: '0:1.4 11:1.4*.7' } },
    { name: 'Zerhackt', schwung16: 0.12, instr: { bass: '808' }, vier: { k: '0 2*.8 10 11*.7', s: '4 7*.5 9*.5 12 14*.7', h: 'A16', o: '6*.4', k2: '0 3*.7 10', s2: '4 7*.5 9*.6 10*.5 14', bass: '0:5.6r 8:1.8r 10:3.6o', griff: '3:2.6*.8 11:2.6*.7' } },
    { name: 'Halbzeit', schlicht: true, instr: { drums: 'trap', tasten: 'pad' }, vier: { k: '0 3*.7', s: '8', h: 'A8 11*.4 15*.4', o: '', bass: '0:7.6r 8:7.6r', griff: '0:15' }, drei: { griff: '0:11.4' } },
  ],
  dubstep: [
    { name: 'Tief', pegel: 1.14, instr: { bass: 'sub', tasten: 'epiano' }, vier: { k: '0 6*.6', s: '8', h: 'A8*.6 7*.3 15*.3', r: '3*.4 11*.4 14*.4', bass: '0:5.6r 6:1.6r 10:5.6r', griff: '2:1.6 10:1.6*.8' } },
    { name: 'Brachial', pumpt: 0.6, flaeche: null, instr: { tasten: 'supersaw' }, vier: { k: '0 2*.7 6*.8 10', s: '8', h: 'V', r: '', bass: 'A8:1.8r', griff: '0:.9 3:.9*.9 6:1.8 12:.9*.8 14:.9*.8' } },
    { name: 'Melodisch', immerFlaeche: true, instr: { bass: 'reese', tasten: 'supersaw' }, vier: { k: '0 10*.8', s: '8', h: 'A8*.7', r: '', bass: '0:7.6r 8:7.6r', griff: '0:5.6 6:5.6*.9 12:3.6*.85' } },
    { name: 'Garage', pegel: 1.12, schwung16: 0.2, pumpt: 0.3, instr: { drums: '909', bass: 'wobbel', tasten: 'orgel' }, vier: { k: '0 10*.9', s: '4 12', h: 'A16*.8', o: '6*.6 14*.6', r: '', bass: '0:2.6r 3:2.6r 7:2.6o 10:3.6r 14:1.8r', griff: '3:1 6:1.2*.8 11:1*.9' } },
  ],
  trap: [
    { name: 'Dunkel', glanz: { k: 'klavier', roll: [0, 2, 0, 1], schritt: 4, okt: 0, v: 0.55, ab: 0 }, instr: { tasten: 'streichquartett' }, vier: { k: '0 3*.7 10', s: '8', h: 'A8', h2: 'A8 9*.4 11*.4 13*.4 15*.4', r: '', bass: '0:2.8r 3:6.6r 10:5.6r', griff: '0:15*.8' }, drei: { griff: '0:11.4*.8' } },
    { name: 'Treibend', glanz: null, flaeche: 'pad', immerFlaeche: true, instr: { tasten: 'zupf' }, vier: { k: '0 4*.7 7*.8 10 14*.7', s: '8', h: 'A16', r: '3*.4 6*.4 11*.4', bass: '0:3.6r 4:2.6r 7:2.6r 10:3.6r 14:1.8o', griff: { roll: [0, 2, 1, 3, 2, 0, 1, 2], schritt: 1 } } },
    { name: 'Gitarre', glanz: null, instr: { tasten: 'nylon' }, vier: { k: '0 6*.7', s: '8', h: 'A8*.8 13*.4 15*.4', r: '', bass: '0:7.6r 10:5.6r', griff: { roll: [0, 1, 2, 3, 2, 1, 3, 2], schritt: 2 } } },
    { name: 'Hymne', pumpt: 0.45, glanz: { k: 'glocken', roll: [3, 2, 1, 2], schritt: 2, okt: 12, v: 0.3, ab: 2 }, instr: { tasten: 'synthblech' }, vier: { k: '0 3*.8 6*.8 10', s: '8', h: 'A8 5*.4 7*.4', r: '', bass: '0:2.8r 3:2.8r 6:3.6r 10:5.6q', griff: '0:2.6 3:2.6*.9 6:5.6 12:3.6*.8' } },
  ],
  synthwave: [
    { name: 'Nachtfahrt', pegel: 1.27, glanz: null, flaeche: null, instr: { tasten: 'pad' }, vier: { k: 'V*.9', s: '4 12', h: 'A8*.7', o: '', bass: 'A16:.9r', griff: '0:15' }, drei: { griff: '0:11.4' } },
    { name: 'Tanzbar', pumpt: 0.5, instr: { bass: 'synthbass' }, vier: { k: 'V', s: '4 12', h: 'A16*.4', o: 'U*.8', bass: 'V:.9r U:1.7o', griff: '0:1.4 3:1.4*.8 6:1.4*.9 8:1.4*.8 11:1.4*.8 14:1.4*.8' } },
    { name: 'Verträumt', immerFlaeche: true, flaeche: 'pad', glanz: { k: 'glocken', roll: [0, 2, 1, 3], schritt: 2, okt: 12, v: 0.32, ab: 0 }, instr: { bass: 'sub', tasten: 'epiano' }, vier: { k: '0 10*.6', s: '8', h: 'V*.6', o: '', bass: '0:9.6r 10:5.6q', griff: '0:9.6 10:5.6*.8' } },
    { name: 'Düster', pegel: 1.13, pumpt: 0.5, glanz: null, flaeche: 'pad', immerFlaeche: true, instr: { bass: 'reese', tasten: 'supersaw' }, vier: { k: 'V', s: '4*.8 12*.8', h: '', o: 'U*.6', bass: '0:2.6r 3:2.6r 6:1.6r 8:2.6r 11:2.6r 14:1.6o', griff: '0:1.2 6:1.2*.8 11:1.2*.8' } },
  ],
  chiptune: [
    { name: 'Menü', vier: { k: '0 8*.7', s: '', h: 'V*.6', bass: '0:7r 8:5.6r 14:1.6q', griff: { roll: [0, 1, 2, 3, 2, 1], schritt: 2 } } },
    { name: 'Endgegner', vier: { k: '0 2 6 8 10 14', s: '4 12 13*.6 15*.6', h: 'A16*.8', bass: 'A16:.8r 7:.8o 15:.8o', griff: '0:2.7 3:2.7 6:1.8 8:2.7 11:2.7 14:1.8' } },
    { name: 'Abenteuer', schlicht: true, vier: { k: '0 8', s: '4 6*.5 7*.5 12 14*.6 15*.6', h: '', bass: '0:2.8r 4:2.8q 8:2.8r 12:2.8q', griff: '0:2.6 3:.8*.8 4:2.6*.9 7:.8*.8 8:2.6 11:.8*.8 12:2.6*.9 15:.8*.8' } },
    { name: 'Höhle', pegel: 1.28, vier: { k: '0 8*.6', s: '12*.7', h: 'U*.5', bass: '0:2.8r 3:1.4o 6:1.4r 8:2.8r 11:1.4o', griff: '0:3.6 4:3.6*.7 8:3.6*.85 12:3.6*.6' }, drei: { bass: '0:1.4r 3:1.4o 6:1.4r 9:1.4q', griff: '2:5.6 8:3.6*.8' } },
  ],
  ukgarage: [
    { name: 'Gerade', flaeche: 'pad', immerFlaeche: true, instr: { bass: 'reese', tasten: 'stab' }, vier: { k: 'V', k2: 'V 7*.5', s: '4 12', h: 'A16*.6', o: 'U', r: '', bass: '0:3.6r 6:1.6r 8:3.6r 13:2.6o', griff: '3:1 6:1*.8 11:1' } },
    { name: 'Sanft', instr: { bass: 'sub', tasten: 'epiano' }, vier: { k: '0 10*.8', s: '4*.7 12*.7', h: 'A16*.6', o: '14*.5', r: '7*.4 15*.4', bass: '0:5.6r 7:2.6q 10:5.6r', griff: '0:3.6 7:2.6*.8 11:4.6*.8' } },
    { name: 'Basslastig', flaeche: 'pad', immerFlaeche: true, instr: { bass: 'wobbel', tasten: 'zupf' }, vier: { k: '0 6*.7 10', s: '4 12', h: 'A8', o: '2*.5 14*.7', r: '', bass: '0:1.8r 2:.9r 3:2.6r 6:1.8r 8:1.8o 11:1.8r 13:2.6q', griff: '6:1*.9 14:1*.8' } },
    { name: 'Sparsam', pegel: 1.1, flaeche: 'pad', immerFlaeche: true, instr: { drums: 'elektro', bass: 'fmbass', tasten: 'vibra' }, vier: { k: '0 11*.8', s: '4 12', h: 'V*.5 2*.6 6*.6 7*.4 10*.6 14*.6 15*.4', o: '', r: '3*.5 9*.4', bass: '0:2.6r 6:1.6o 11:2.6r', griff: '0:2.6 10:2.6*.7' } },
  ],
  amapiano: [
    { name: 'Sanft', pegel: 0.89, immerFlaeche: true, instr: { bass: 'sub', tasten: 'klavier' }, vier: { k: 'V*.6', s: '', h: 'A16*.7', r: '3*.5 10*.5', bass: '0:5.6r 6:3.6q 10:5.6r', griff: '0:3.6 4:2.6*.7 7:2.6*.8 10:5.6*.8' } },
    { name: 'Basslastig', pegel: 1.16, flaeche: 'pad', immerFlaeche: true, instr: { tasten: 'stab' }, vier: { k: '0*.8 8*.7', s: '4*.5 12*.6', h: 'A16', r: '3*.6 6*.7 10*.6 13*.7', bass: '0:.9r 2:.9r 3:1.8o 6:.9r 7:.9r 8:1.8o 10:.9q 11:1.8r 13:.9o 14:1.8r', griff: '3:1.2 11:1.2*.8' } },
    { name: 'Jazzig', schwung16: 0.18, instr: { drums: 'cajon', bass: 'kontrabass', tasten: 'vibra' }, vier: { k: 'V*.7', s: '4*.5 12*.6', h: 'A16*.8', r: '6*.6 13*.6', bass: '0:2.6r 3:2.6q 6:3.6o 10:2.6d 13:2.6z', griff: '0:2.6 3:2.6*.8 7:4.6*.8 12:3.6*.7' } },
    { name: 'Tanzbar', pumpt: 0.45, flaeche: 'pad', immerFlaeche: true, instr: { tasten: 'orgel' }, vier: { k: 'V', s: '4 12', h: 'A16*.5', o: 'U*.8', r: '', bass: '0:1.6r U:1.8r 7:.9o 15:.9o', griff: '0:2.6 3:2.6*.8 6:3.6*.9 10:2.6*.9 13:2.6*.8' } },
  ],
  /* --- Tanz --- */
  disco: [
    { name: 'Streicher', immerFlaeche: true, instr: { tasten: 'klavier' }, vier: { k: 'V', s: '4 12', h: 'A16*.7', o: '', bass: '0:2.8r 3:.9r 4:1.8q 6:1.8o 8:2.8r 11:.9r 12:1.8q 14:1.8z', griff: '0:3.6 4:1.6*.7 6:1.6*.8 8:3.6*.9 12:3.6*.8' } },
    { name: 'Gefiltert', pegel: 1.27, pumpt: 0.65, flaeche: 'pad', instr: { drums: '909', bass: 'synthbass', tasten: 'epiano' }, vier: { k: 'V', s: '4 12', h: 'A16*.4', o: 'U', bass: '0:2.6r 3:1.6r 6:.9o 7:.9r 10:1.6r 13:.9o 14:1.6z', griff: '2:1.6 5:1.6*.8 10:1.6 13:1.6*.8' } },
    { name: 'Funky', flaeche: null, glanz: { k: 'blaeser', stoss: '0:.9 3:.9*.8 6:1.8', stoss3: '0:.9 6:1.8', v: 0.45, ab: 1.5 }, instr: { bass: 'slap', tasten: 'clavinet' }, vier: { k: 'V', s: '4 12', h: 'A16', o: '14*.6', bass: '0:.9r 1:.9r 3:.9o 6:.9r 7:.9o 8:.9r 10:.9q 11:.9o 14:1.6z', griff: '0:.8 2:.8*.7 3:.8*.9 6:.8*.8 8:.8*.7 9:.8*.9 11:.8*.8 14:.8*.8' } },
    { name: 'Italo', pegel: 1.29, pumpt: 0.4, flaeche: 'synthblech', glanz: { k: 'zupf', roll: [0, 1, 2, 3], schritt: 1, okt: 12, v: 0.34, ab: 1 }, instr: { drums: 'achtziger', bass: 'fmbass', tasten: 'supersaw' }, vier: { k: 'V', s: '4 12', h: 'A8', o: 'U*.6', bass: 'V:.9r 2:.9r 3:.9o 6:.9r 7:.9o 10:.9r 11:.9o 14:.9r 15:.9o', griff: '0:5.6*.8 6:5.6*.7 12:3.6*.7' } },
  ],
  reggae: [
    { name: 'Treibend', pegel: 0.73, instr: { tasten: 'egitarre' }, vier: { k: 'V', s: '8', h: 'A8', bass: '0:1.6r 2:1.6r 4:1.6q 6:1.6r 8:1.6r 10:1.6d 12:1.6q 14:1.6z', griff: 'U:.8' } },
    { name: 'Dub', schlicht: true, instr: { drums: 'lofi', bass: 'sub', tasten: 'epiano' }, vier: { k: '0*.6 8', s: '8', h: 'U*.7', r: '3*.6 11*.5', bass: '0:4.6r 6:1.6r 8:1.6r 11:4r', griff: '2:.8 14:.8*.7' }, drei: { bass: '0:4.6r 6:1.6r 8:3.6q', griff: '2:.8' } },
    { name: 'Sanft', leise: true, flaeche: 'orgel', immerFlaeche: true, instr: { drums: 'jazz', bass: 'fretless', tasten: 'klavier' }, vier: { k: '0*.6 8', s: '8*.6', h: 'A8*.8', bass: '0:5.6r 6:1.6q 8:5.6o 14:1.6z', griff: '2:1.6 6:1.6*.9 10:1.6 14:1.6*.9' } },
    { name: 'Orgel', instr: { drums: 'perkussion', bass: 'bassplek', tasten: 'orgel' }, vier: { k: '0 8', s: '4*.6 12*.6', h: 'A16*.7', bass: '0:2.6r 4:1.6d 6:1.6q 10:2.6o 14:1.6q', griff: '2:.8 3:.7*.7 6:.8 7:.7*.7 10:.8 11:.7*.7 14:.8 15:.7*.7' } },
  ],
  swing: [
    { name: 'Leise', mensch: 1.2, instr: { drums: 'besen' }, vier: { k: '0*.4 8*.4', s: '4*.6 12*.6', h: '0*.7 4*.8 8*.7 12*.8', bass: '0:7r 8:7q', griff: '0:3.6 14:1.4*.6' }, drei: { bass: '0:11r', griff: '0:3.6 8:3*.6' } },
    { name: 'Paris', pegel: 1.18, still: true, leise: false, nurSchlag: true, instr: { tasten: 'akustik' }, vier: { bass: '0:3r 8:3q', griff: '0:1.6*.7 4:1 8:1.6*.7 12:1' }, drei: { bass: '0:3.4r', bass2: '0:3.4q', griff: '0:1.6*.6 4:1 8:1' } },
    { name: 'Shuffle', pegel: 0.72, leise: false, instr: { drums: 'akustik', tasten: 'honkytonk' }, vier: { k: 'V*.7', s: '4 12', h: 'A8', bass: 'V:1.8r 2:1.4r 6:1.4d 10:1.4q 14:1.4z', griff: 'V:1.6*.8 U:1*.7' } },
    { name: 'Modern', mensch: 1, instr: { tasten: 'vibra' }, vier: { k: '0*.4 6*.5 14*.4', s: '10*.4', h: '0 4 6*.7 10*.7 12 14*.5', bass: '0:5.6r 6:3.6q 10:3.6o 14:1.6z', griff: '6:9*.9 14:1.6*.6' }, drei: { griff: '2:9*.9', s: '10*.4' } },
  ],
  walzer: [
    { name: 'Wiener', still: true, mensch: 1.4, immerFlaeche: true, instr: { tasten: 'harfe' }, drei: { bass: '0:3.4r', bass2: '0:3.4q', griff: '3.6:1.6 8:1.6*.7' } },
    { name: 'Fließend', still: true, flaeche: null, instr: { bass: 'fretless', tasten: 'klavier' }, drei: { bass: '0:11.4r', griff: { roll: [0, 1, 2, 3, 2, 1], schritt: 2 } } },
    { name: 'Jazzig', schwung: 1 / 3, farbe: true, leise: true, flaeche: null, instr: { drums: 'jazz', tasten: 'epiano' }, drei: { k: '0*.6', s: '6*.4 10*.3', h: '0 4 6*.6 8', bass: 'gehend', griff: '0:5.4 6:5.4*.7' } },
    { name: 'Volksfest', flaeche: null, glanz: { k: 'blaeser', stoss: '', stoss3: '0:2.6 4:1.4*.8 8:1.4*.8', v: 0.45, ab: 1 }, instr: { bass: 'tuba' }, drei: { k: '0', s: '4*.8 8*.8', h: '4 8', o: '0*.5', bass: '0:3r 8:3d', bass2: '0:3q 8:3r', griff: '4:1.2 8:1.2*.9 10:1*.6' } },
  ],
  reggaeton: [
    { name: 'Sanft', pegel: 1.38, instr: { drums: 'cajon', bass: 'fretless', tasten: 'nylon' }, vier: { k: '0 8', s: '3*.6 6*.7 11*.6 14*.7', h: 'A8*.4', bass: '0:7r 8:5.6r 14:1.6q', griff: { roll: [0, 2, 1, 3, 2, 1, 3, 2], schritt: 2 } } },
    { name: 'Hart', pegel: 1.27, pumpt: 0.5, instr: { drums: 'trap', bass: '808', tasten: 'stab' }, vier: { k: 'V', s: '3 6 11 14', h: 'A16*.4', o: 'U*.5', bass: '0:2.8r 3:2.8r 6:1.8r 8:2.8r 11:2.8r 14:1.8o', griff: '0:1.2 6:1.2*.9 11:1.2*.8' } },
    { name: 'Tropisch', instr: { drums: 'perkussion', tasten: 'steeldrum' }, vier: { k: 'V', s: '3*.8 6 11*.8 14', h: 'A16*.6', r: '0*.5 4*.5 7*.5 10*.5 12*.5', bass: '0:5.6r 6:1.8q 8:5.6r 14:1.8z', griff: '0:1.4 2:1.4*.7 3:1.4*.9 6:1.4*.8 8:1.4*.9 10:1.4*.7 11:1.4*.9 14:1.4*.8' } },
    { name: 'Dancehall', pegel: 1.31, instr: { bass: 'synthbass', tasten: 'orgel' }, vier: { k: '0 3*.9 8 11*.9', s: '6 14', h: 'A8*.6', r: '10*.5', bass: '0:1.8r 3:2.6r 8:1.8o 11:2.6r', griff: '2:1 6:1*.9 10:1 14:1*.9' }, drei: { s: '6 10' } },
  ],
  salsa: [
    { name: 'Cha-Cha', instr: { bass: 'bassfinger', tasten: 'orgel' }, glanz: null, vier: { k: '12*.8 14*.8', s: '4*.8', o: 'V', h: '0 4 6*.6 8 12 14*.6', r: '', bass: '0:2.8r 6:1.6q 8:2.8r 12:1.6d 14:1.6q', griff: '2:.9 4:1.6 10:.9 12:1.6' } },
    { name: 'Feurig', pegel: 0.91, glanz: { k: 'blaeser', stoss: '0:.9 3:.9*.8 6:.9 10:.9*.8 12:2.6', stoss3: '0:.9 3:.9*.8 6:2.6', v: 0.45, ab: 1 }, vier: { k: '6*.7 14*.9', s: '4 7*.5 12*.8 15*.5', o: 'V', h: 'A16', r: '4 8', r2: '0 6 12', bass: '0:2.6r 3:2.6q 6:5.6o 12:1.6q 14:1.6z', griff: '0:.9 2:.9*.7 3:.9 5:.9*.8 6:.9*.9 8:.9*.7 9:.9 11:.9*.8 12:.9*.8 14:.9*.9' } },
    { name: 'Son', pegel: 1.32, glanz: null, mensch: 0.6, instr: { drums: 'perkussion', tasten: 'nylon' }, vier: { k: '12*.7', s: '4*.5 14*.5', o: '', h: 'A8*.8', r: '4 8', r2: '0 6 12', bass: '6:5.6q 12:3.6o', griff: { roll: [0, 2, 1, 3, 2, 1, 2, 3], schritt: 2 } }, drei: { bass: '0:5r 6:5.6q' } },
    { name: 'Merengue', pegel: 0.89, instr: { drums: 'samba', bass: 'bassfinger', tasten: 'akkordeon' }, vier: { k: 'V', s: '4*.5 12*.6 13*.6 14*.8 15*.8', o: '', h: 'A16', r: '', bass: '0:2.8r 4:2.8q 8:2.8r 12:2.8q', griff: 'A8:.9 3:.7*.6 11:.7*.6' }, drei: { s: '4*.5 8*.6 9*.6 10*.8 11*.8' } },
  ],
  samba: [
    { name: 'Gemütlich', pegel: 1.19, mensch: 0.8, instr: { drums: 'perkussion', bass: 'kontrabass' }, vier: { k: '4*.8 12*.8', s: '6*.4 14*.4', h: 'A8*.8', r: '', bass: '0:3.6r 4:3.6q 8:3.6r 12:3.6q', griff: '0:3 3:2.6*.8 6:3.6*.8 10:1.6*.8 12:3.6*.8' } },
    { name: 'Umzug', glanz: { k: 'blaeser', stoss: '0:1.6 6:1.6*.8 8:1.6*.9 14:1.6*.8', stoss3: '0:1.6 6:1.6', v: 0.42, ab: 1.5 }, instr: { tasten: 'ukulele' }, vier: { k: '0*.6 4 8*.6 12 14*.5', s: 'A16*.45 0 3 6 8 11 14', h: 'A16*.6', r: '0 2*.7 6 8 11 12*.7', bass: '0:1.8r 4:3.6r 8:1.8q 12:3.6q', griff: '0:.9 2:.9*.7 3:.9 6:.9 8:.9*.9 11:.9 14:.9' } },
    { name: 'Bahia', pegel: 1.16, schwung16: 0.1, instr: { tasten: 'egitarre' }, vier: { k: '0 8 11*.8', s: '3*.8 6 10*.8 12', h: 'A8', r: '', bass: '0:2.6r 3:2.6r 8:2.6q 11:4r', griff: 'U:.9' } },
    { name: 'Jazzig', pegel: 1.12, farbe: true, instr: { drums: 'jazz', bass: 'slap', tasten: 'epiano' }, vier: { k: '0 3*.6 4*.8 7*.6 8 11*.6 12*.8 15*.6', s: '6*.4 10*.4 15*.3', h: '0 2*.7 3*.5 4 6*.7 7*.5 8 10*.7 11*.5 12 14*.7 15*.5', r: '', bass: '0:2.8r 3:.9q 4:2.8q 7:.9o 8:2.8o 11:.9q 12:2.8q 15:.9r', griff: '0:1 3:2.6*.9 7:1*.7 10:4.6*.8' } },
  ],
  ska: [
    { name: 'Treibend', instr: { tasten: 'orgel' }, vier: { k: 'V', s: '4 12', h: 'A16*.7', bass: 'A8:1.7r', griff: '2:.8 3:.7*.6 6:.8 7:.7*.6 10:.8 11:.7*.6 14:.8 15:.7*.6' } },
    { name: 'Gemütlich', glanz: null, schwung: 0.12, instr: { bass: 'bassfinger', tasten: 'klavier' }, vier: { k: '8', s: '8*.7', h: 'A8*.8', bass: '0:2.6r 3:1.6d 6:1.6q 8:3.4o 14:1.6z', griff: 'U:1.4' } },
    { name: 'Punkig', glanz: null, macht: 'blank', instr: { drums: 'hart', tasten: 'zerre' }, vier: { k: '0 6*.8 8', s: '4 12', h: 'A8', o: '', bass: 'A8:1.8r 4:1.8q 12:1.8q', griff: 'U:1.1' } },
    { name: 'Bläser', pegel: 1.3, glanz: { k: 'orgel', roll: [0, 1, 2, 1], schritt: 1, okt: 0, v: 0.3, ab: 1 }, instr: { drums: 'motown', bass: 'tuba', tasten: 'blaeser' }, vier: { k: '0 8', s: '4 12', h: 'V', r: '4 12', bass: '0:2.6r 4:2.6d 8:2.6q 12:2.6d', griff: '2:.9 6:.9*.9 7:.7*.6 10:.9 14:.9*.9' } },
  ],
  afro: [
    { name: 'Gitarre', pegel: 0.85, instr: { drums: 'latin', bass: 'bassfinger', tasten: 'egitarre' }, vier: { k: '0 8', s: '4*.6 12*.6', h: 'A8', r: '0 3 6 10 12', bass: '0:1.8r 3:1.8q 6:1.8o 10:1.8q 12:1.8r 14:1.8z', griff: { roll: [0, 2, 3, 1, 2, 0, 3, 2], schritt: 1 } } },
    { name: 'Trommeln', pegel: 1.17, flaeche: 'pad', immerFlaeche: true, instr: { drums: 'samba', tasten: 'marimba' }, vier: { k: '0 3*.7 6*.8 10 14*.6', s: '2*.5 4*.8 7*.6 10*.5 12*.9 15*.6', h: 'A16', r: '0 3 6 8 10 13', bass: '0:2.6r 10:2.6r', griff: '3:1.2*.8 11:1.2*.7' } },
    { name: 'Sanft', farbe: true, instr: { drums: 'lofi', bass: 'sub', tasten: 'epiano' }, vier: { k: '0 10*.7', s: '3*.4 6*.5 12*.7', h: 'A8*.8', r: '', bass: '0:6.6r 7:2.6q 10:5.6r', griff: '0:6.6 7:8*.8' } },
    { name: 'Tanzbar', pumpt: 0.45, instr: { drums: '909', bass: 'logdrum', tasten: 'stab' }, vier: { k: 'V', s: '3*.5 6*.6 11*.5 12*.8', h: 'A16*.5', o: 'U*.8', r: '3*.5 6*.5 10*.5', bass: '0:1.8r 3:1.8r 6:1.8o 11:1.8r 14:1.8q', griff: '0:1.2 3:1.2*.8 6:1.2*.9 10:1.2*.8 13:1.2*.8' } },
  ],
  polka: [
    { name: 'Kapelle', instr: { tasten: 'blaeser' }, vier: { k: '0 8', s: '2*.7 6*.7 10*.7 12*.5 13*.5 14*.8', h: '', o: 'V*.5', bass: '0:2.8r 4:2.8q 8:2.8r 12:2.8q', griff: '2:1 4:.8*.5 6:1 10:1 12:.8*.5 14:1' } },
    { name: 'Leise', leise: true, mensch: 0.8, instr: { drums: 'besen', bass: 'kontrabass', tasten: 'nylon' }, vier: { k: '0*.7 8*.7', s: 'U*.7', h: '', bass: '0:3.4r 8:3.4q', griff: '2:1.6 4:1.6*.6 6:1.6*.9 10:1.6 12:1.6*.6 14:1.6*.9' }, drei: { bass: '0:7r', griff: '4:3 8:3*.8 10:1.6*.6' } },
    { name: 'Balkan', instr: { drums: 'latin' }, vier: { k: '0 3*.7 6*.8 8 11*.7 14*.8', s: '4 12 15*.5', h: 'A16*.7', bass: '0:1.4r 2:1.4o 4:1.4q 6:1.4o 8:1.4r 10:1.4o 12:1.4q 14:1.4z', griff: '2:.8 3:.7*.7 6:.8 7:.7*.7 10:.8 11:.7*.7 14:.8 15:.7*.7' }, drei: { k: '0 6*.7', s: '4 8 11*.5' } },
    { name: 'Rockig', pegel: 0.68, macht: true, instr: { drums: 'rock', bass: 'bassplek', tasten: 'egitarre' }, vier: { k: 'V', s: 'U', h: 'A8', bass: 'A8:1.7r 4:1.7q 6:1.7q 12:1.7q 14:1.7q', griff: 'U:1.3 V:.8*.5' }, drei: { s: '4 8 10*.6' } },
  ],
  tango: [
    { name: 'Milonga', pegel: 0.77, instr: { drums: 'cajon', tasten: 'nylon' }, flaeche: null, vier: { k: '0 6*.7 8 14*.7', s: '4*.5 12*.5', h: '', bass: '0:2.6r 3:.9r 4:1.6q 6:1.6o 8:2.6r 11:.9r 12:1.6q 14:1.6o', griff: '2:1 3:1*.7 4:1.6*.9 6:1.6*.8 10:1 11:1*.7 12:1.6*.9 14:1.6*.8' } },
    { name: 'Modern', pegel: 1.14, vier: { k: '0 6*.9 12*.8', s: '3*.4 9*.4 14*.4', h: '', bass: '0:2.4r 6:2.4r 12:2.4q', griff: '0:1.2 6:1.2 10:.8*.5 12:1.2', griff2: '0:1.2 3:.8*.5 6:1.2 12:1.2 14:.8*.6' }, drei: { k: '0 3*.6 6*.9', bass: '0:2.4r 3:2.4r 6:2.4q', griff: '0:1.2 3:1.2*.8 6:1.2 10:.8*.5' } },
    { name: 'Klavier', pegel: 0.88, still: true, immerFlaeche: true, mensch: 1, instr: { tasten: 'klavier' }, vier: { bass: '0:3.4r 4:3.4q 8:3.4r 12:3.4q', griff: { roll: [0, 2, 3, 2, 1, 2, 3, 2], schritt: 2 } } },
    { name: 'Elektro', pegel: 1.22, pumpt: 0.45, instr: { drums: '909', bass: 'analog' }, vier: { k: 'V', s: '12*.7 15*.4', h: 'A16*.4', o: 'U*.7', bass: '0:1.6r 3:1.6r 6:1.6r 8:1.6r 11:1.6q 14:1.6z', griff: '0:1.2 6:1.2*.7 8:1.2*.9 14:1.2*.7' } },
  ],
  bigband: [
    { name: 'Ballsaal', glanz: null, leise: true, instr: { drums: 'besen', tasten: 'blaeser' }, vier: { k: '0*.5 8*.5', s: 'V*.6', h: '4*.6 12*.6', o: '', bass: '0:7r 8:7q', griff: '0:7.4 8:5.4*.9 14:1.6*.8' } },
    { name: 'Jump', pegel: 0.79, instr: { drums: 'akustik', tasten: 'honkytonk' }, vier: { k: 'V', s: '4 12', h: 'A8', o: '', bass: '0:1.8r 2:1.4d 4:1.8q 6:1.4d 8:1.8o 10:1.4q 12:1.8d 14:1.4z', griff: '2:1 6:1*.9 10:1 14:1*.9' } },
    { name: 'Latin', pegel: 0.8, schwung: 0, instr: { drums: 'latin' }, vier: { k: '6*.8 12*.7 14*.8', s: '4*.8 14*.6', h: 'A8', o: 'V*.7', r: '0 3 6 10 12', bass: '0:5r 6:5.6q 12:3.6o', griff: '0:1.4 3:1.4*.8 4:1.4*.8 7:1.4*.9 10:1.4*.9 14:1.4*.9' } },
    { name: 'Riff', glanz: { k: 'blaeser', stoss: '0:.8 2:.8*.8 6:1.6 8:.8*.8 10:.8 14:1.6', stoss3: '0:.8 2:.8*.8 6:1.6 10:.8', v: 0.6, ab: 0 }, instr: { tasten: 'egitarre' }, vier: { k: 'V*.6', s: '4*.8 12*.8 14*.5', h: 'V 6*.6 14*.6', o: '', bass: 'gehend', griff: 'V:1*.9' } },
  ],
  flamenco: [
    { name: 'Gezupft', pegel: 1.16, mensch: 0.8, vier: { k: '0*.7 8*.6', s: '', h: '', r: '4*.5 12*.5', bass: '0:7.4r 8:7.4q', griff: { roll: [0, 1, 2, 3, 2, 1, 3, 2], schritt: 1 } } },
    { name: 'Feurig', pegel: 0.88, vier: { k: '0 3*.7 6 8 11*.7 14', s: '4 7*.5 10*.6 12 15*.6', h: 'A16*.6', r: 'A8 3*.5 11*.5', bass: '0:2.6r 3:2.6r 6:1.8q 8:2.6r 11:2.6q 14:1.8z', griff: '0:1.6 2:.8*.6 3:1.6*.9 5:.8*.6 6:1.6 8:.8*.7 9:.8*.7 10:.8*.8 11:.8*.8 12:1.6 14:.8*.8 15:.8*.7' } },
    { name: 'Hände', pegel: 1.38, vier: { k: 'V*.7', s: '', h: '', r: '0*.6 2*.8 4 6*.8 7*.6 8*.6 10*.8 12 14*.8 15*.6', bass: '0:15r', griff: '0:7.6 8:7.6*.8' }, drei: { bass: '0:11r', griff: '0:11' } },
    { name: 'Pop', pegel: 0.83, schlicht: false, instr: { drums: 'motown', bass: 'bassfinger' }, vier: { k: 'V', s: '4 12', h: 'A8', r: '3*.5 6*.6 11*.5 14*.6', bass: '0:2.6r 3:2.6r 6:1.8o 8:2.6r 11:2.6r 14:1.8z', griff: '0:2.6 3:2.6*.9 6:1.8*.9 8:2.6*.9 11:2.6*.85 14:1.8*.85' } },
  ],
  cumbia: [
    { name: 'Digital', pumpt: 0.2, instr: { drums: '808', bass: 'synthbass', tasten: 'stab' }, vier: { k: 'V', s: '6 14 15*.4', h: 'A8', o: '', r: '3*.6 11*.6', bass: '0:2.8r 6:1.6r 8:2.8q 14:1.6r', griff: '2:1 3:.8*.7 6:1 10:1 11:.8*.7 14:1' } },
    { name: 'Bläser', pegel: 0.87, glanz: { k: 'blaeser', stoss: '0:1.4 3:.9*.8 4:2.6', stoss3: '0:1.4 4:2.6', v: 0.45, ab: 1 }, instr: { drums: 'samba', bass: 'kontrabass', tasten: 'klavier' }, vier: { k: '0 8 14*.6', s: '4*.5 7*.5 12*.5 15*.5', h: 'A16*.7', o: '', bass: '0:3.4r 4:3.4d 8:3.4q 12:3.4d', griff: '2:1.2 6:1.2*.9 7:.8*.6 10:1.2 14:1.2*.9' } },
    { name: 'Gitarre', pegel: 0.89, instr: { bass: 'bassplek', tasten: 'egitarre' }, vier: { k: '0 8', s: '6*.6 14*.6', h: 'A8', o: 'V*.5', bass: '0:6.6r 8:2.8q 12:2.8r', griff: { roll: [0, 2, 1, 2, 3, 2, 1, 2], schritt: 1 } } },
    { name: 'Treibend', instr: { drums: 'perkussion' }, vier: { k: 'V', s: '2*.5 6*.8 10*.5 14*.8', h: 'A16', o: '', bass: '0:1.8r 4:1.4r 6:1.4q 8:1.8r 12:1.4q 14:1.4o', griff: '2:.9 6:.9*.9 7:.7*.7 10:.9 14:.9*.9 15:.7*.7' } },
  ],
  schlager: [
    { name: 'Discofox', pegel: 1.17, pumpt: 0.45, glanz: { k: 'zupf', roll: [0, 2, 1, 2], schritt: 1, okt: 12, v: 0.34, ab: 1 }, instr: { drums: '909', tasten: 'supersaw' }, vier: { k: 'V', s: '4 12', h: 'A16*.4', o: 'U', bass: 'U:1.7r', griff: '0:2.6 3:2.6*.85 6:1.6*.9 8:2.6*.9 11:2.6*.85 14:1.6*.85' } },
    { name: 'Gemütlich', glanz: null, pumpt: 0, instr: { drums: 'akustik', bass: 'bassfinger', tasten: 'akustik' }, vier: { k: '0 8', s: '4*.8 12*.8', h: 'A8*.8', o: '', bass: '0:3.4r 4:3q 8:3.4r 12:1.8q 14:1.8z', griff: '0:1.8*.8 4:1.8 6:1.4*.6 8:1.8*.8 12:1.8 14:1.4*.6' } },
    { name: 'Achtziger', pegel: 1.45, glanz: null, immerFlaeche: true, instr: { bass: 'fmbass', tasten: 'epiano' }, vier: { k: '0 6*.7 8', s: '4 12', h: 'A8', o: '14*.6', bass: '0:2.6r 3:2.6r 6:1.7o 8:2.6r 11:2.6r 14:1.7z', griff: '0:7.6 8:7.6*.85' } },
    { name: 'Bierzelt', pegel: 1.39, pumpt: 0, flaeche: null, glanz: { k: 'blaeser', stoss: '0:1.4 4:1.4*.9 8:1.4 10:1.4*.8 12:2.6', stoss3: '0:1.4 4:1.4*.9 8:2.6', v: 0.45, ab: 1 }, instr: { drums: 'motown', bass: 'tuba', tasten: 'akkordeon' }, vier: { k: 'V', s: 'U*.2', h: '', o: '', r: 'V*.6', bass: '0:1.8r 4:1.8q 8:1.8r 12:1.8q', griff: 'V:1*.6 U:1.2*.8' }, drei: { s: '4*.7 8*.7', bass: '0:3r', bass2: '0:3q', griff: '4:1.2 8:1.2' } },
  ],
  /* --- Ruhig --- */
  ballade: [
    { name: 'Klavier', pegel: 1.21, still: true, flaeche: null, mensch: 1.6, instr: { bass: 'kontrabass' }, vier: { bass: '0:15r', griff: '0:7.6 8:5.6*.75 14:1.8*.5' }, drei: { bass: '0:11.4r', griff: '0:7.6 8:3.6*.7' } },
    { name: 'Gitarre', pegel: 1.16, flaeche: null, instr: { drums: 'besen', tasten: 'nylon' }, vier: { k: '0*.7', s: '8*.7', r: '', h: '', bass: '0:7r 8:5.6r 14:1.6q', griff: { roll: [0, 2, 1, 3, 2, 1, 2, 1], schritt: 2 } } },
    { name: 'Groß', pegel: 0.85, leise: false, immerFlaeche: true, instr: { drums: 'achtziger', bass: 'bassfinger', tasten: 'epiano' }, vier: { k: '0 6*.6 8*.8', s: '4 12', r: '', h: 'A8*.7', bass: '0:5.6r 6:1.8r 8:5.6r 14:1.8z', griff: '0:5.6 6:1.8*.7 8:7.6*.85' } },
    { name: 'Soulig', pegel: 0.73, schwung: 1 / 3, flaeche: 'orgel', immerFlaeche: true, instr: { drums: 'motown', bass: 'bassfinger' }, vier: { k: '0 6*.5 8*.7', s: '4*.8 12*.8', r: '', h: 'A8', bass: '0:3.4r 4:1.8r 6:1.6d 8:3.4q 12:1.8q 14:1.6z', griff: 'V:1.8 U:1.2*.7' } },
  ],
  lofi: [
    { name: 'Gitarre', pegel: 0.89, instr: { bass: 'bassfinger', tasten: 'nylon' }, vier: { k: '0 10*.8', s: '4*.8 12*.8', h: 'A8*.8', bass: '0:9.4r 10:5.6q', griff: { roll: [0, 2, 3, 1, 2, 3, 1, 2], schritt: 2 } } },
    { name: 'Jazzig', pegel: 0.77, schwung16: 0.33, instr: { drums: 'besen', bass: 'kontrabass', tasten: 'klavier' }, vier: { k: '0 8*.6', s: '4 12', h: '0 4 7*.6 8 12 15*.6', bass: 'gehend', griff: '0:3.6 7:2.6*.8 11:4.6*.7' } },
    { name: 'Verträumt', pegel: 0.7, schlicht: true, flaeche: 'pad', immerFlaeche: true, instr: { bass: 'sub', tasten: 'vibra' }, vier: { k: '0*.7', s: '', h: '', r: '8*.5', bass: '0:15r', griff: '0:3.6 4:3.6*.6 10:5.6*.7' }, drei: { bass: '0:11.4r', griff: '0:3.6 4:7*.6' } },
    { name: 'Kopfnicken', pegel: 0.72, leise: false, instr: { drums: 'boombap', bass: 'synthbass', tasten: 'wurlitzer' }, vier: { k: '0 3*.6 7*.8 10', s: '4 12', h: 'A8 11*.4 15*.4', bass: '0:2.6r 3:1.6r 7:2.6r 10:2.6o 14:1.8z', griff: '0:1.8 3:1.8*.7 7:1.8*.8 10:3.6*.8' } },
  ],
  bossa: [
    { name: 'Klavier', instr: { drums: 'besen', tasten: 'klavier' }, vier: { k: '0*.7 8*.7', r: '', s: '4*.4 12*.4', h: 'A8*.8', bass: '0:5.5r 6:1.8r 8:5.5q 14:1.8q', griff: '0:1.4 6:3.6*.8 14:1.6*.6' }, drei: { griff: '0:1.4 4:1.4*.7 6:4.6*.8' } },
    { name: 'Lebhaft', pegel: 0.83, leise: false, instr: { bass: 'bassfinger' }, vier: { k: '0 3*.5 4*.8 8 11*.5 12*.8', r: '0 3 6 10 12', h: 'A16', bass: '0:2.6r 3:.9r 4:3.4q 8:2.6r 11:.9q 12:3.4q', griff: '0:1.4 3:1.4*.8 5:1*.6 6:1.4*.9 8:1.4*.7 10:1.4*.8 13:1.4*.9 15:.9*.6' } },
    { name: 'Allein', pegel: 1.1, still: true, mensch: 1.2, instr: { tasten: 'nylon' }, vier: { bass: '0:7.4r 8:7.4q', griff: '2:1.6*.8 3:2.6 8:1.6*.8 10:2.6*.9 14:1.6*.7' }, drei: { bass: '0:11r', griff: '2:1.6*.8 4:2.6 8:2.6*.8' } },
    { name: 'Lounge', pegel: 1.12, flaeche: 'pad', immerFlaeche: true, instr: { drums: '808', bass: 'sub', tasten: 'epiano' }, vier: { k: '0 7*.6 10*.7', s: '4*.5 12*.5', r: '3*.5 6*.5 13*.5', h: 'A16*.5', bass: '0:6.6r 7:2.6q 10:5.6r', griff: '0:3.6 7:8*.8' } },
  ],
  jazzbar: [
    { name: 'Trio', instr: { tasten: 'klavier' }, vier: { k: '0*.6 8*.5', s: '4*.8 12*.8', h: '0*.8 4 8*.8 12', bass: '0:7r 8:5.4q 14:1.6z', griff: '0:1.4 6:1.6*.8 14:1.6*.6' }, drei: { bass: '0:7r 8:3.4q', griff: '0:1.4 6:1.6*.8' } },
    { name: 'Gitarre', nurSchlag: true, still: true, instr: { tasten: 'egitarre' }, vier: { bass: 'gehend', griff: '0:1.8*.8 4:1.4 8:1.8*.8 12:1.4' } },
    { name: 'Orgel', leise: false, instr: { drums: 'jazz', bass: 'synthbass', tasten: 'orgel' }, vier: { k: 'V*.5', s: '4*.5 12*.5 14*.4', h: 'V 6*.7 14*.7', bass: 'gehend', griff: '0:5.6 6:1.4*.8 10:5.4*.8' } },
    { name: 'Latin', schwung: 0, instr: { drums: 'perkussion', tasten: 'vibra' }, vier: { k: '0*.8 6*.5 8*.8 14*.5', s: '', r: '0 3 6 10 13', h: 'A8', bass: '0:5.5r 6:1.8q 8:5.5q 14:1.8r', griff: '0:2.6 3:2.6*.8 6:3.6*.9 10:2.6*.8 13:2.6*.8' } },
  ],
  klassik: [
    { name: 'Klavier', pegel: 0.9, flaeche: null, instr: { tasten: 'klavier' }, vier: { bass: '0:7.6r 8:7.6r', griff: { roll: [0, 1, 2, 3, 2, 3, 1, 2], schritt: 1 } } },
    { name: 'Tänzelnd', pegel: 1.6, flaeche: null, immerFlaeche: false, instr: { tasten: 'streichquartett' }, vier: { bass: '0:1.4r 8:1.4q', griff: '2:.9*.8 4:.9 6:.9*.8 10:.9*.8 12:.9 14:.9*.8' }, drei: { bass: '0:1.4r', griff: '4:.9 8:.9' } },
    { name: 'Marsch', still: false, schlicht: true, instr: { drums: 'akustik', bass: 'tuba', tasten: 'blaeser' }, vier: { k: '0 8', s: '0*.4 3*.3 4*.7 8*.4 11*.3 12*.7 14*.4 15*.4', h: '', o: '0*.5 8*.5', bass: '0:1.8r 4:1.8q 8:1.8r 12:1.8q', griff: '0:1.6 3:.8*.7 4:1.6*.9 8:1.6 11:.8*.7 12:1.6*.9' } },
    { name: 'Festlich', pegel: 0.84, glanz: { k: 'glocken', roll: [0, 2, 1, 3], schritt: 4, okt: 12, v: 0.35, ab: 1 }, instr: { bass: 'tuba', tasten: 'blaeser' }, vier: { bass: '0:3.6r 4:3.6d 8:3.6q 12:3.6o', griff: '0:5.6 6:1.6*.8 8:7.6*.95' } },
  ],
  barock: [
    { name: 'Präludium', pegel: 1.23, immerFlaeche: false, flaeche: null, vier: { bass: '0:15r', griff: { roll: [0, 1, 2, 3, 4, 2, 3, 4], schritt: 1 } }, drei: { bass: '0:11.4r', griff: { roll: [0, 1, 2, 3, 4, 3, 2, 1], schritt: 1 } } },
    { name: 'Orgel', flaeche: null, immerFlaeche: false, instr: { bass: 'tuba', tasten: 'kirchenorgel' }, vier: { bass: '0:3.7r 4:3.7q 8:3.7o 12:3.7q', griff: '0:7.7 8:3.7*.9 12:3.7*.9' }, drei: { griff: '0:7.7 8:3.7*.9' } },
    { name: 'Laute', pegel: 1.21, flaeche: null, immerFlaeche: false, mensch: 1, instr: { tasten: 'nylon' }, vier: { bass: '0:7.4r 8:7.4q', griff: { roll: [0, 2, 3, 2, 1, 2, 3, 2], schritt: 2 } } },
    { name: 'Festlich', pegel: 0.79, still: false, schlicht: true, instr: { drums: 'akustik', tasten: 'blaeser' }, vier: { k: '0 3*.7 4 8 11*.7 12 14*.6 15*.6', s: '', h: '', bass: '0:2.8r 3:.9r 4:2.8q 7:.9q 8:2.8r 11:.9r 12:2.8q 15:.9z', griff: '0:2.8 3:.8*.8 4:2.8*.9 7:.8*.8 8:2.8 11:.8*.8 12:2.8*.9 15:.8*.8' } },
  ],
  spieluhr: [
    { name: 'Harfe', pegel: 1.13, flaeche: null, immerFlaeche: false, instr: { tasten: 'harfe' }, vier: { bass: '0:15r', griff: { roll: [0, 1, 2, 3, 4, 3, 2, 1], schritt: 1 } }, drei: { bass: '0:11.4r', griff: { roll: [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 1], schritt: 1 } } },
    { name: 'Wiege', flaeche: 'streicher', instr: { bass: 'kontrabass', tasten: 'nylon' }, vier: { bass: '0:3.6r 8:3.6q', griff: '4:3.6 12:3.6*.8' }, drei: { bass: '0:3.6r', bass2: '0:3.6q', griff: '4:3.4 8:3.4*.8' } },
    { name: 'Sternklar', pegel: 0.74, glanz: { k: 'harfe', roll: [3, 2, 1, 0], schritt: 2, okt: 0, v: 0.35, ab: 1.5 }, instr: { bass: 'sub', tasten: 'glocken' }, vier: { bass: '0:15r', griff: { roll: [0, 2, 3, 1], schritt: 4 } }, drei: { bass: '0:11.4r', griff: { roll: [0, 2, 3], schritt: 4 } } },
    { name: 'Klavier', flaeche: 'streichquartett', instr: { tasten: 'klavier' }, vier: { bass: '0:7.6r 8:7.6d', griff: '0:3.6 4:3.6*.6 8:3.6*.8 12:3.6*.6' }, drei: { bass: '0:11.4r', griff: '0:3.6 4:3.6*.6 8:3.6*.6' } },
  ],
  kirche: [
    { name: 'Andacht', pegel: 1.29, instr: { bass: 'fretless', tasten: 'orgel' }, vier: { bass: '0:7.6r 8:7.6q', griff: '0:15.4' }, drei: { bass: '0:11.4r', griff: '0:11.4' } },
    { name: 'Festlich', pegel: 0.84, still: false, schlicht: true, glanz: { k: 'glocken', roll: [3, 1, 2, 0], schritt: 4, okt: 12, v: 0.4, ab: 0 }, instr: { drums: 'akustik', tasten: 'blaeser' }, vier: { k: '0 8 14*.6 15*.6', s: '', h: '', bass: '0:3.7r 4:3.7q 8:3.7o 12:3.7q', griff: '0:3.7 4:1.7*.85 6:1.7*.85 8:7.6' } },
    { name: 'Klavier', flaeche: 'chor', immerFlaeche: true, mensch: 0.8, instr: { bass: 'kontrabass', tasten: 'klavier' }, vier: { bass: '0:7.6r 8:7.6q', griff: { roll: [0, 1, 2, 3, 2, 1, 2, 1], schritt: 2 } } },
    { name: 'Meditativ', glanz: { k: 'harfe', roll: [0, 1, 2, 3], schritt: 4, okt: 12, v: 0.5, ab: 0 }, instr: { bass: 'sub', tasten: 'pad' }, vier: { bass: '0:15.4r', griff: '0:15.4' }, drei: { bass: '0:11.4r', griff: '0:11.4' } },
  ],
  weihnacht: [
    { name: 'Swingend', pegel: 1.31, schwung: 1 / 3, flaeche: 'streicher', immerFlaeche: true, glanz: { k: 'blaeser', stoss: '0:1.2 6:1 10:1*.8 14:1.6', stoss3: '0:1.2 6:1.6', v: 0.42, ab: 1.5 }, instr: { drums: 'jazz', bass: 'kontrabass' }, vier: { k: 'V*.5', s: '4*.4 12*.5', h: '0 4 6*.6 8 12 14*.6', bass: 'gehend', griff: '0:4.6 6:3.6*.8 10:5.6*.8' } },
    { name: 'Still', pegel: 1.76, still: true, leise: true, schwung: 0, immerFlaeche: true, glanz: null, instr: { bass: 'fretless', tasten: 'spieluhr' }, vier: { bass: '0:15r', griff: { roll: [0, 1, 2, 3, 2, 1], schritt: 2 } }, drei: { bass: '0:11.4r', griff: { roll: [0, 1, 2, 3, 2, 1], schritt: 2 } } },
    { name: 'Fröhlich', pegel: 0.88, instr: { drums: 'motown' }, vier: { k: '0 6*.8 8 10*.7', s: '4 12', h: 'V', r: 'A8', bass: 'V:1.8r 2:1.8d 6:1.8q 10:1.8o 14:1.8z', griff: 'A8:1.6*.9' } },
    { name: 'Schlitten', pegel: 1.31, schlicht: true, nurSchlag: true, instr: { bass: 'tuba', tasten: 'marimba' }, vier: { k: '0*.8 8*.7', s: '', h: 'A16*.7', bass: '0:1.8r 4:1.8q 8:1.8r 12:1.8q', griff: '2:1 6:1*.9 10:1 14:1*.9' } },
  ],
  neosoul: [
    { name: 'Gitarre', pegel: 1.12, instr: { bass: 'fretless', tasten: 'egitarre' }, vier: { k: '0 10*.8', s: '4*.8 12*.8', h: 'A16*.6', bass: '0:6.4r 7:2.6q 10:5.6o', griff: { roll: [0, 2, 3, 1, 3, 2, 1, 2], schritt: 2 } } },
    { name: 'Jazzig', schwung16: 0.3, instr: { drums: 'jazz', bass: 'kontrabass', tasten: 'klavier' }, vier: { k: '0 6*.5 10*.6', s: '4*.6 12*.6 15*.3', h: '0 4 7*.6 8 12 15*.6', bass: 'gehend', griff: '0:2.6 6:1.6*.8 9:5.6*.8' } },
    { name: 'Treibend', pegel: 0.83, leise: false, instr: { drums: 'boombap', bass: 'slap', tasten: 'clavinet' }, vier: { k: '0 3*.7 7*.8 10', s: '4 12 9*.3', h: 'A16*.8', bass: '0:1.5r 3:.9o 5:.9r 7:1.5r 10:1.5q 13:.9o 14:1.6z', griff: '0:1.6 3:.9*.7 7:1.6*.9 10:.9*.7 13:.9*.8' } },
    { name: 'Verträumt', schlicht: true, flaeche: 'pad', immerFlaeche: true, instr: { drums: 'lofi', bass: 'sub', tasten: 'vibra' }, vier: { k: '0 10*.6', s: '8*.8', h: 'V*.6', bass: '0:9.6r 10:5.6q', griff: '0:9.6 10:5.6*.7' } },
  ],
};

/* ---------- Kurzschrift lesen ---------- */
const laut8 = (s) => (s % 4 === 0 ? 0.9 : s % 2 === 0 ? 0.6 : 0.35);
function lies(text, art) {   // art: trommel, griff, bass
  const m = new Map();
  for (const w of text.split(' ').filter(Boolean)) {
    const x = /^(V|U|A8|A16|[\d.]+)(?::([\d.]+)([rqodz])?)?(?:\*([\d.]+))?$/.exec(w); if (!x) throw new Error('Muster: ' + w);
    const reihe = REIHEN[x[1]], stark = x[4] ? +x[4] : 1;
    for (const s of reihe || [+x[1]]) m.set(s, art === 'bass' ? [s, +x[2], x[3]] : art === 'griff' ? [s, +x[2], reihe && s % 4 && x[1] !== 'U' ? stark * 0.8 : stark] : [s, /^A/.test(x[1]) ? stark * laut8(s) : stark]);
  }
  return [...m.values()].sort((a, b) => a[0] - b[0]);
}
const ART = (k) => (k.startsWith('bass') ? 'bass' : /^(griff|stoss)/.test(k) ? 'griff' : 'trommel');
const muster = (k, v) => (typeof v === 'string' && v !== 'gehend' && v !== 'arpeggio' ? lies(v, ART(k)) : v);
// 4/4 auf 3/4 kürzen: Was hinter dem dritten Schlag liegt, fällt weg. Der letzte Schlag der Snare und der Durchgang im Bass rücken vor
function kuerze(k, v) {
  if (!Array.isArray(v)) return v; const da = new Set(v.map((x) => x[0]).filter((s) => s < 12)), aus = v.filter((x) => x[0] < 12);
  for (const x of v) { const s = x[0] - 4; if (x[0] >= 12 && !da.has(s) && ((/^s/.test(k) && s === 8) || (ART(k) === 'bass' && x[2] === 'z'))) { aus.push([s, ...x.slice(1)]); da.add(s); } }
  return aus.sort((a, b) => a[0] - b[0]);
}

const ANZAHL = 5, fertig = new Map();
const zahl = (n) => (Number.isInteger(n) && n > 1 && n <= ANZAHL ? n : 1);   // alles Unbekannte ist die normale Fassung
const hat = (id) => Object.prototype.hasOwnProperty.call(D, id);
const namen = (id) => (hat(id) ? ['Normal', ...D[id].map((x) => x.name)] : []);
// Der Stil mit seiner Variation, gleich aufgebaut wie ein Eintrag in STILE
function mit(id, stil, n) {
  n = zahl(n); if (n === 1 || !hat(id)) return stil; const key = id + n; if (fertig.has(key)) return fertig.get(key);
  const { name, vier, drei, instr, glanz, ...rest } = D[id][n - 2], aus = { ...stil, ...rest, variation: name, instr: { ...stil.instr, ...instr } };
  if (glanz !== undefined) aus.glanz = glanz && { ...glanz, ...(glanz.roll ? {} : { stoss: lies(glanz.stoss, 'griff'), stoss3: lies(glanz.stoss3, 'griff') }) };
  const lege = (alt, neu, kurz) => { const m = { ...alt }; for (const k in neu) { delete m[k + '2']; m[k] = kurz ? kuerze(k, muster(k, neu[k])) : muster(k, neu[k]); } return m; };
  if (stil.vier) aus.vier = lege(stil.vier, vier);
  if (stil.drei) aus.drei = lege(lege(stil.drei, vier, true), drei);
  fertig.set(key, aus); return aus;
}
return { ANZAHL, zahl, hat, namen, mit };
})();
if (typeof module !== 'undefined') module.exports = Variationen;
