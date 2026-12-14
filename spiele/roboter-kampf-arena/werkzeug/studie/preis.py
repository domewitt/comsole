# Auswertung der Reihe „preis“: Siegquote je Variante gegenüber dem Basis-Bot, neben Energie und Forschungskosten.  python3 preis.py <ordner mit p*.jsonl>
import json, glob, collections, sys
FP = {'Basis':0,'Magnete I':35,'Magnete II':145,'Fahrwerk II':150,'Fahrwerk IV':750,'Kunststoff':20,'Stahl':20,'Titan':110,'Akku L':85,'Brushless':95,'Brushless Pro':275,'Allrad':0,
 'Kreisel':110,'Vektor':280,'Renn':620,'Gabel':30,'Katapult':350,'Vollverkleidung':90,'Breit':15,'Flachbau':35,'Invertierbar':75,'Invertierbar ohne Aufrichter':75,
 'Vspinner I':0,'Vspinner III':165,'Trommel I':0,'Trommel II':65,'Trommel III':205,'Saege I':0,'Saege II':65,'Saege III':205,'Hspinner I':0,'Hspinner II':60,'Hspinner III':195}
d = collections.defaultdict(list); de = {}; fehler = 0
for f in glob.glob(sys.argv[1] + '/p*.jsonl'):
  for z in open(f):
    r = json.loads(z)
    if 'fehler' in r: fehler += 1; continue
    d[r['name']].append(r); de[r['name']] = r['de']
b = d['Basis']; bq = sum(x['sieg'] for x in b)/len(b); bdiff = sum(x['diff'] for x in b)/len(b)
print(f"Fehler: {fehler}   Basis: Sieg {bq:.0%}, Vorsprung {bdiff:+.2f}")
print(f"{'Variante':30} {'ΔE':>4} {'FP':>5} {'n':>3} {'Sieg':>5} {'ΔSieg':>6} {'ΔVorspr':>8}  je Gegner (Sieg)")
for name in FP:
  rs = d.get(name)
  if not rs: continue
  q = sum(x['sieg'] for x in rs)/len(rs); df = sum(x['diff'] for x in rs)/len(rs)
  g = collections.defaultdict(list)
  for x in rs: g[x['gegner']].append(x['sieg'])
  gs = ' '.join(f"{k[:3]} {sum(v)/len(v):.0%}" for k, v in g.items())
  print(f"{name:30} {de[name]:>+4} {FP[name]:>5} {len(rs):>3} {q:>5.0%} {(q-bq)*100:>+6.0f} {df-bdiff:>+8.2f}  {gs}")
