# Auswertung der Reihe formen: Siegquote jeder Bauform gegen alle Waffen, verglichen mit der Grundform derselben Waffe.
#   python3 formen.py <ordner>
# Ziel: Jede Form liegt nahe an der Grundform (Seitenschritt, keine Verbesserung). Ab ±12 Punkten Abstand gilt sie als auffällig.
import json, sys, glob, os
from collections import defaultdict

ordner = sys.argv[1] if len(sys.argv) > 1 else 'erg-formen'
NAMEN = {
  'vspinner': ['Schwungscheibe', 'Schlagbalken', 'Dreistern', 'Schlagring', 'Schwerscheibe'],
  'hspinner': ['Balken', 'Scheibe', 'Sichel', 'Dreiflügel'],
  'trommel':  ['Zahntrommel', 'Eierschläger', 'Schaufelrad', 'Nockenwalze'],
  'saege':    ['Kreissäge', 'Hakenzahn', 'Trennscheibe', 'Wellenschliff'],
  'flipper':  ['Schaufel', 'Baggerschaufel', 'Rundschaufel', 'Gabel', 'Klassiker'],
  'crusher':  ['Wangenarm', 'Hydraulik', 'Fachwerk', 'Doppeldorn', 'Stachel'],
  'hammer':   ['Axt', 'Vorschlaghammer', 'Eispickel', 'Doppelaxt', 'Morgenstern'],
}
sieg = defaultdict(list)       # (a, f) -> Siege
gegen = defaultdict(list)      # (a, f, b) -> Siege
schaden = defaultdict(list)    # (a, f) -> ausgeteilter Schaden
treffer = defaultdict(list)
fehler = 0
for d in glob.glob(os.path.join(ordner, '*.jsonl')):
  for z in open(d):
    if not z.startswith('{'): continue
    r = json.loads(z)
    if 'fehler' in r: fehler += 1; continue
    k = (r['a'], r['f'])
    sieg[k].append(r['sieg']); gegen[k + (r['b'],)].append(r['sieg'])
    schaden[k].append(r['sa']); treffer[k].append(r['ta'])

m = lambda xs: sum(xs) / len(xs) if xs else float('nan')
typen = [t for t in NAMEN if (t, 0) in sieg]
gegner = sorted({b for (_, _, b) in gegen})
print(f'{sum(len(v) for v in sieg.values())} Kämpfe, {fehler} Fehler\n')
print(f"{'Form':<22}{'Sieg':>6}{'Δ':>6}{'Schaden':>9}{'Treffer':>9}   " + ''.join(f'{b[:6]:>7}' for b in gegner))
for t in typen:
  basis = m(sieg[(t, 0)])
  for f, name in enumerate(NAMEN[t]):
    k = (t, f)
    if k not in sieg: continue
    q = m(sieg[k]); delta = (q - basis) * 100
    auff = '  <<' if f and abs(delta) >= 12 else ''
    zeile = ''.join(f'{m(gegen[k + (b,)]) * 100:>7.0f}' for b in gegner)
    print(f"{(t + ' ' + name)[:21]:<22}{q * 100:>5.0f}%{delta:>+6.0f}{m(schaden[k]):>9.0f}{m(treffer[k]):>9.1f}   {zeile}{auff}")
  print()
