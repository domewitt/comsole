"""Sucht Spalte und Kollisionen in den Modellen: im Stand und in den Bewegungen des Spiels.

    python werkzeug/runenwacht-modelle/pruefe.py              alle Modelle, kurze Liste
    python werkzeug/runenwacht-modelle/pruefe.py ork krieger  nur diese, mit allen Fundstellen

lose      ein Teil berührt den Körper nicht (Leuchtendes darf schweben und zählt nicht)
spalt     Arm oder Bein löst sich beim Bewegen vom Rumpf
schlag    Arm fährt beim Bewegen in Kopf, Rumpf oder Umhang (im Stand steckt er dort nicht)
bein      Bein fährt beim Gehen in den Rumpf oder ins andere Bein
"""
import importlib
import inspect
import math
import multiprocessing
import pathlib
import sys
import zlib

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))

import bpy  # noqa: E402,F401
from mathutils import Matrix, Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402

import formen  # noqa: E402

# Jede Form merkt sich, in welcher Zeile sie entstand
_init = formen.Form.__init__


def _neu(self, *a, **k):
    _init(self, *a, **k)
    self.her = [f'{pathlib.Path(r.filename).stem}:{r.lineno}' for r in inspect.stack(0)[1:7] if 'formen' not in r.filename and 'pruefe' not in r.filename][:4]


formen.Form.__init__ = _neu
import figuren  # noqa: E402
import tuerme  # noqa: E402

NAH = 0.006  # so weit dürfen Teile auseinander sein, ohne dass man es sieht
TIEF = 0.035  # so tief darf etwas stecken, ohne dass man es merkt


class Teil:
    def __init__(self, form, m, art):
        self.art, self.her, self.c = art, ' < '.join(getattr(form, 'her', [])), form.c
        self.v = [m @ p for p in form.v]
        self.b = BVHTree.FromPolygons(self.v, form.f)
        self.lo = Vector([min(p[i] for p in self.v) for i in range(3)])
        self.hi = Vector([max(p[i] for p in self.v) for i in range(3)])
        self.gr = (self.hi - self.lo).length
        self.m = (self.lo + self.hi) / 2

    def fern(self, o, rand):
        return any(self.lo[i] > o.hi[i] + rand or o.lo[i] > self.hi[i] + rand for i in range(3))

    def innen(self, p):
        """Liegt p im Körper? Zwei Strahlen müssen sich einig sein."""
        if any(p[i] < self.lo[i] or p[i] > self.hi[i] for i in range(3)):
            return False
        for r in (Vector((0.31, 0.83, 0.46)).normalized(), Vector((-0.62, 0.21, -0.75)).normalized()):
            n, q = 0, p.copy()
            while n < 40:
                h = self.b.ray_cast(q, r)
                if h[0] is None:
                    break
                n += 1
                q = h[0] + r * 1e-5
            if n % 2 == 0:
                return False
        return True

    def abstand(self, o):
        if self.b.overlap(o.b):
            return 0.0
        if self.innen(o.v[0]) or o.innen(self.v[0]):
            return 0.0
        d = 9.0
        for x, y in ((self, o), (o, self)):
            for p in x.v:
                n = y.b.find_nearest(p, d)
                if n[0] is not None:
                    d = min(d, n[3])
        return d

    def tiefe(self, o):
        """Wie tief stecken Ecken von self in o? Dazu die Stelle."""
        best = (0.0, None)
        if self.fern(o, 0):
            return best
        for p in self.v:
            if o.innen(p):
                d = o.b.find_nearest(p)[3]
                if d > best[0]:
                    best = (d, p)
        return best


def ort(v):
    return '(' + ', '.join(f'{x:.2f}' for x in v) + ')'


def gruppen(teile):
    """Zusammenhängende Gruppen berührender Teile."""
    g = list(range(len(teile)))

    def wurzel(i):
        while g[i] != i:
            i = g[i]
        return i
    for i, a in enumerate(teile):
        for j in range(i):
            if wurzel(i) != wurzel(j) and not a.fern(teile[j], NAH) and a.abstand(teile[j]) <= NAH:
                g[wurzel(i)] = wurzel(j)
    aus = {}
    for i, t in enumerate(teile):
        aus.setdefault(wurzel(i), []).append(t)
    return sorted(aus.values(), key=lambda x: -sum(t.gr for t in x))


def lose(teile, funde, wo=''):
    fest = [t for t in teile if t.art not in LEUCHT]
    gr = gruppen(teile)  # Leuchtendes darf verbinden, zählt aber selbst nicht als lose
    haupt = gr[0]
    for x in gr[1:]:
        dunkel = [t for t in x if t in fest]
        if not dunkel:
            continue
        d, wer = min(((t.abstand(o), t) for t in dunkel for o in haupt if o.art not in LEUCHT), key=lambda q: q[0])
        funde.append((d, f'lose{wo}: {len(dunkel)} Teil(e) {wer.art} {wer.c} bei {ort(wer.m)}, Spalt {d:.3f}  [{wer.her}]'))


LEUCHT = ('g', 'ga', 'glut', 'kopfGlut')


def figur(f, held):
    m, funde = f.meta, []
    eins, arm = Matrix(), Matrix.Translation(Vector(m['arm']))
    r = [Teil(o, eins, 'r') for o in f.r]
    g = [Teil(o, eins, 'g') for o in f.g]
    ga = [Teil(o, eins, 'ga') for o in f.ga]
    fluegel = m.get('fluegel')
    spiegel = Matrix.Scale(-1, 4, (1, 0, 0)) if fluegel or m.get('beinSpiegel') else eins

    def glied(liste, art, anker, w, achse='X', s=eins):
        d = Matrix.Translation(anker) @ Matrix.Rotation(w, 4, achse) @ s
        return [Teil(o, d, art) for o in liste]

    hr, hl = Vector((m['beinX'], m['beinY'], 0)), Vector((-m['beinX'], m['beinY'], 0))
    achse = 'Z' if fluegel else 'X'
    weit = 0.55 if fluegel else 0.8 if held else m.get('schwung') or 0.7
    a0 = glied(f.a, 'a', Vector(m['arm']), 0)
    b0 = glied(f.b, 'b', hr, 0, achse) + glied(f.b, 'b2', hl, 0, achse, spiegel)
    lose(r + a0 + b0 + g + ga, funde)

    def stecke(teile, gegen, vorher, name, w):
        for i, t in enumerate(teile):
            for j, o in enumerate(gegen):
                d, p = t.tiefe(o)
                d2, p2 = o.tiefe(t)
                if d2 > d:
                    d, p = d2, p2
                if d > TIEF and d > vorher.get((i, j), 0) + 0.02:
                    funde.append((d, f'{name} {w:+.2f}: {t.art} {t.c} steckt {d:.3f} in {o.art} {o.c} bei {ort(p)}  [{t.her}] in [{o.her}]'))

    def basis(teile, gegen):
        return {(i, j): max(t.tiefe(o)[0], o.tiefe(t)[0]) for i, t in enumerate(teile) for j, o in enumerate(gegen) if not t.fern(o, 0)}

    if f.a:
        vor = basis(a0, r)
        # Gegner pendeln nur, Helden holen aus. wucht: die Arme bleiben ruhig, der ganze Körper rammt
        for w in ((0.04, -0.04) if m.get('wucht') else (0.3, -0.7, -1.3, -2.0) if held else (0.35, -0.35)):
            a = glied(f.a, 'a', Vector(m['arm']), w)
            d = min(t.abstand(o) for t in a for o in r)
            if d > NAH:
                funde.append((d, f'spalt Arm {w:+.2f}: {d:.3f} neben dem Rumpf, Schulter bei {ort(m["arm"])}'))
            stecke(a, r, vor, 'schlag Arm', w)
    if f.b:
        nur = f.b
        vor = basis(glied(nur, 'b', hr, 0, achse), r)
        for w in (weit, -weit):
            b = glied(nur, 'b', hr, w, achse)
            d = min(t.abstand(o) for t in b for o in r)
            if d > NAH:
                funde.append((d, f'spalt Bein {w:+.2f}: {d:.3f} neben dem Rumpf, Hüfte bei {ort(hr)}'))
            stecke(b, r, vor, 'bein', w)
            if not fluegel:
                stecke(b, glied(nur, 'b2', hl, -w, achse, spiegel), {}, 'bein an Bein', w)
    return funde


def turm(t):
    funde, m = [], t.meta
    t.netze_probe = None
    k = 1.1 if m.get('laeutet') else t.gross
    hoch = Matrix.Translation(Vector((0, m['kopfY'], 0))) @ Matrix.Scale(k, 4)
    basis = [Teil(o, Matrix(), 'basis') for o in t.basis] + [Teil(o, Matrix(), 'glut') for o in t.glut]
    kopf = [Teil(o, hoch, 'kopf') for o in t.kopf] + [Teil(o, hoch, 'kopfGlut') for o in t.kopfGlut]
    if m.get('schwebt') or m.get('kreist'):  # der Kopf schwebt absichtlich: getrennt prüfen
        for x, w in ((basis, ' unten'), (kopf, ' oben')):
            if x:
                lose(x, funde, w)
    else:
        lose(basis + kopf, funde)
    if m.get('dreht') and t.kopf:
        dunkel = [x for x in basis if x.art == 'basis']
        vor = {}
        for w in (0, 0.79, 1.57, 2.36, 3.14, 4.0, 5.0):
            d_ = Matrix.Translation(Vector((0, m['kopfY'], 0))) @ Matrix.Rotation(w, 4, 'Y') @ Matrix.Scale(k, 4)
            for o in t.kopf:
                a = Teil(o, d_, 'kopf')
                for b in dunkel:
                    d, p = a.tiefe(b)
                    d2, p2 = b.tiefe(a)
                    if max(d, d2) > TIEF and math.hypot((p2 if d2 > d else p).x, (p2 if d2 > d else p).z) > 0.3:
                        key = (a.her, b.her)
                        if max(d, d2) > vor.get(key, (0,))[0]:
                            vor[key] = (max(d, d2), f'dreht {w:.2f}: kopf {a.c} steckt {max(d, d2):.3f} in basis {b.c} bei {ort(p2 if d2 > d else p)}  [{a.her}] in [{b.her}]')
        funde += vor.values()
    return funde


LOS = []


def eins(i):
    name, fn = LOS[i]
    formen.zufall.seed(zlib.crc32(name.encode()))
    return name, sorted(fn(), key=lambda q: -q[0])


def main():
    nur = sys.argv[1:]
    for n in sorted(p.stem for p in (HIER / 'meister').glob('*.py') if p.stem != '__init__'):
        importlib.import_module(f'meister.{n}').anwenden(figuren, tuerme)
    los = [(n, lambda fn=fn: figur(fn(), False)) for n, fn in figuren.GEGNER.items()]
    for n, (fn, wege) in figuren.HELDEN.items():
        for rang, weg in [(1, None), (2, None)] + [(r, w) for w in wege for r in (3, 4, 5)]:
            los.append((f'{n}_{rang}{weg or ""}', lambda fn=fn, rang=rang, weg=weg: figur(fn(rang, weg), True)))
    for linie, fn in tuerme.BAUTEN.items():
        for stufe, zw in [(0, None), (1, None)] + [(s, z) for z in tuerme.ZWEIGE[linie] for s in (2, 3)]:
            def bau(fn=fn, stufe=stufe, zw=zw):
                t = tuerme.Turm()
                t.gross = 1.4 if stufe < 2 else 1.28
                fn(t, stufe, zw)
                return turm(t)
            los.append((f'turm_{linie}{stufe}{zw or ""}', bau))
    global LOS
    LOS = [x for x in los if not nur or any(n in x[0] for n in nur)]
    summe = 0
    with multiprocessing.get_context('fork').Pool() as pool:
        ergebnis = pool.map(eins, range(len(LOS)), chunksize=1)
    for name, funde in ergebnis:
        summe += len(funde)
        arten = {}
        for d, s in funde:
            a = s.split(' ')[0].strip(':')
            arten[a] = arten.get(a, 0) + 1
        print(f'{name:26} ' + (', '.join(f'{k} {v}' for k, v in arten.items()) or 'sauber'), flush=True)
        for d, s in funde[:40 if nur else 0]:
            print('    ' + s)
    print(f'{summe} Funde')


main()
