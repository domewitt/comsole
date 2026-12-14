# Auswertung der Reihe „duell“: Siegquote jeder Waffe gegen jede andere, je Stufe, dazu ein Profil:
# wie viele Duelle sie klar gewinnt (≥ 65 %) und klar verliert (≤ 35 %). Generalist = gewinnt viele, Spezialist = wenige,
# aber deutlich. Problemfall: verliert fast alle oder gewinnt alle.   python3 duell.py <ordner mit p*.jsonl>
import json, glob, sys, collections
d = collections.defaultdict(list); fehler = 0
for f in glob.glob(sys.argv[1] + '/p*.jsonl'):
    for z in open(f):
        r = json.loads(z)
        if 'fehler' in r: fehler += 1; continue
        d[(r['st'], r['a'], r['b'])].append(r['sieg'])
typen = sorted({k[1] for k in d} | {k[2] for k in d})
kurz = {'vspinner': 'VSp', 'hspinner': 'HSp', 'trommel': 'Tro', 'saege': 'Säg', 'flipper': 'Fli', 'crusher': 'Cru', 'hammer': 'Axt'}
print('Fehler:', fehler)
for st in sorted({k[0] for k in d}):
    q = {}
    for (s, a, b), v in d.items():
        if s != st: continue
        m = sum(v) / len(v); q[(a, b)] = m; q[(b, a)] = 1 - m
    print(f'\nStufe {st}  (Zeile gegen Spalte, Siegquote)')
    print('      ' + ' '.join(f'{kurz[t]:>5}' for t in typen) + '   Schnitt  klar+  klar-')
    for a in typen:
        werte = [q.get((a, b), 0.5) for b in typen if b != a]
        print(f'{kurz[a]:>5} ' + ' '.join('    –' if a == b else f'{q.get((a, b), 0):5.0%}' for b in typen)
              + f'   {sum(werte) / len(werte):6.0%}  {sum(w >= 0.65 for w in werte):5}  {sum(w <= 0.35 for w in werte):5}')
