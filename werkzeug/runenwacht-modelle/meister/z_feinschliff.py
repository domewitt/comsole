"""Letzter Schliff über alle Modelle (lädt als Letztes): lose Teile rücken an den Körper, unsichtbare Dreiecke fallen weg.
Dazu der gemeinsame Schmuck der Türme: gefaltete Steinlaternen und der Meisterkranz.
"""
import formen
from meister.tuerme_a import GOLDH, balken, band, hu, papier, quaste
from formen import wehen
from tuerme import *

NAH, STRENG = 0.006, ('g', 'glut', 'kopfGlut')


# ---------- Verankern ----------
class _Teil:
    def __init__(self, form, dunkel):
        self.form, self.dunkel = form, dunkel
        self.neu()

    def neu(self):
        v = self.form.v
        self.b = BVHTree.FromPolygons(v, self.form.f)
        self.lo = [min(p[i] for p in v) for i in range(3)]
        self.hi = [max(p[i] for p in v) for i in range(3)]
        self.gr = math.dist(self.lo, self.hi)

    def fern(self, o, rand):
        return any(self.lo[i] > o.hi[i] + rand or o.lo[i] > self.hi[i] + rand for i in range(3))

    def weg(self, o, grenze):
        """Kürzester Weg von self nach o: (Abstand, Vektor)."""
        if self.b.overlap(o.b):
            return 0.0, None
        best = (grenze, None)
        for p in self.form.v:
            n = o.b.find_nearest(p, best[0])
            if n[0] is not None and n[3] < best[0]:
                best = (n[3], n[0] - p)
        for p in o.form.v:
            n = self.b.find_nearest(p, best[0])
            if n[0] is not None and n[3] < best[0]:
                best = (n[3], p - n[0])
        return best


def verankere(liste, leuchtend=(), grenze=0.2):
    """Was mit kleinem Abstand neben dem Körper schwebt, rückt heran, das Nächste zuerst. Weit Schwebendes ist Absicht und bleibt."""
    teile = [_Teil(o, True) for o in liste if o.v and o.f] + [_Teil(o, False) for o in leuchtend if o.v and o.f]
    if len(teile) < 2:
        return
    g = list(range(len(teile)))

    def wurzel(i):
        while g[i] != i:
            i = g[i]
        return i
    for i, a in enumerate(teile):
        for j in range(i):
            if wurzel(i) != wurzel(j) and not a.fern(teile[j], NAH) and a.weg(teile[j], NAH * 1.01)[0] <= NAH:
                g[wurzel(i)] = wurzel(j)
    gruppen = {}
    for i, t in enumerate(teile):
        gruppen.setdefault(wurzel(i), []).append(t)
    gruppen = sorted(gruppen.values(), key=lambda x: -sum(t.gr for t in x))
    fest, rest = gruppen[0][:], [x for x in gruppen[1:] if any(t.dunkel for t in x)]

    def naechster(x, ziele, bisher):
        lim = grenze if len(x) > 1 else grenze * 0.6
        best = bisher
        for a in x:
            for b in ziele:
                d = best[0] if best else lim
                if not a.fern(b, d):
                    w = a.weg(b, d)
                    if w[0] < d:
                        best = w
        return best
    stand = [naechster(x, fest, None) for x in rest]
    while True:
        offen = [i for i, s in enumerate(stand) if s]
        if not offen:
            return
        i = min(offen, key=lambda k: stand[k][0])
        d, v = stand[i]
        x = rest.pop(i)
        stand.pop(i)
        if v is not None and d > NAH:
            v = v * (1 + 0.008 / d)
            for t in x:
                t.form.v = [p + v for p in t.form.v]
                t.neu()
        fest += x
        stand = [naechster(y, x, s) for y, s in zip(rest, stand)]


# ---------- Unsichtbares weglassen ----------
def _kugelrichtungen(n):
    return [Vector((math.sqrt(1 - y * y) * math.cos(i * 2.39996), y, math.sqrt(1 - y * y) * math.sin(i * 2.39996))) for i in range(n) for y in [1 - 2 * (i + 0.5) / n]]


RASTER = 1500  # Schritte je Längeneinheit; 6000 geteilt durch eine Zweierpotenz packt am besten
BLICKE = _kugelrichtungen(90)


def sichtbar(netze):
    """Wirft Dreiecke weg, die aus keiner Richtung zu sehen sind: sie stecken ganz in starr verbundenen Nachbarn."""
    v, f, art = [], [], []
    for netz in netze:
        n = len(v)
        v += [e[0] for e in netz.ecken]
        f += [[i + n for i in t] for t in netz.tris]
    if not f:
        return
    baum = BVHTree.FromPolygons(v, f)
    k = 0
    for netz in netze:
        bleibt = []
        for t in netz.tris:
            a, b, c = (netz.ecken[i][0] for i in t)
            n = (b - a).cross(c - a)
            if n.length < 1e-9:
                continue
            n.normalize()
            m = (a + b + c) / 3
            if _frei(baum, [m] + [m.lerp(p, 0.88) for p in (a, b, c)] + [m.lerp((p + q) / 2, 0.85) for p, q in ((a, b), (b, c), (c, a))], n):
                bleibt.append(t)
        nutz = sorted({i for t in bleibt for i in t})
        wo = {a: b for b, a in enumerate(nutz)}
        netz.ecken = [netz.ecken[i] for i in nutz]
        for e in netz.ecken:  # grob genug gerastet, um klein zu packen, fein genug fürs Auge
            e[0] = Vector(round(x * RASTER) / RASTER for x in e[0])
            e[1] = Vector(round(x * 31.75) / 31.75 for x in e[1])
        netz.tris = [[wo[i] for i in t] for t in bleibt]


def _frei(baum, punkte, n):
    for r in BLICKE:
        if r.dot(n) < 0.04:
            continue
        for p in punkte:
            q = p + n * 4e-4
            for _ in range(12):
                h = baum.ray_cast(q, r)
                if h[0] is None:
                    return True
                if h[1].dot(r) > 0:  # von innen gegen eine Haut: draußen steht sie davor
                    break
                q = h[0] + r * 2e-4  # Rückseiten zeichnet das Spiel nicht, also hindurch
    return False


def _schlank(ding, gruppen):
    alt = ding.netze

    def netze(*a):
        n = alt(*a)
        for g in gruppen:
            sichtbar([n[k] for k in g if k in n])
        return n
    ding.netze = netze


def figur_fein(f):
    if not f.meta.get('frei'):
        verankere(f.r, f.g)
        verankere(f.a)
        verankere(f.b)
    _schlank(f, (('r', 'g'), ('a', 'ag'), ('b',)))
    return f


def turm_fein(t):
    verankere(t.basis, t.glut)
    verankere(t.kopf, t.kopfGlut)
    _schlank(t, (('basis', 'glut'), ('kopf', 'kopfGlut')))


# ---------- Gemeinsamer Turmschmuck ----------
def _eckig(r, y, w, ort, n=4):
    return [Vector(ort) + Vector(polar(r, w + i * TAU / n, y)) for i in range(n)]


def laterne(s, ort, dreh, licht, g=1.0):
    """Steinlaterne aus gefaltetem Papier: Sockel, Schaft, leuchtendes Gehäuse, geschwungenes Dach."""
    st, sd, dach = '#8d7a80', '#5e4c56', misch(licht, '#3a2030', 0.72)
    e = dreh + TAU / 8
    b = s.basis
    b.append(hu(_eckig(0.15 * g, 0, e, ort) + _eckig(0.13 * g, 0.045 * g, e, ort), sd))
    b.append(hu(_eckig(0.09 * g, 0.04 * g, e, ort) + _eckig(0.05 * g, 0.25 * g, e, ort), st))
    b.append(hu(_eckig(0.05 * g, 0.24 * g, e, ort) + _eckig(0.12 * g, 0.29 * g, e, ort) + _eckig(0.11 * g, 0.305 * g, e, ort), st))
    s.glut.append(hu(_eckig(0.082 * g, 0.3 * g, e, ort) + _eckig(0.098 * g, 0.43 * g, e, ort), licht))
    o = Vector(ort)
    # Dach: vier Kehlen, hochgezogene Ecken, goldene Schnittkante
    v, f, ton = [o + Vector((0, 0.56 * g, 0))], [], []
    for i in range(4):
        w = e + i * TAU / 4
        v += [o + Vector(polar(0.07 * g, w, 0.495 * g)), o + Vector(polar(0.185 * g, w, 0.462 * g)), o + Vector(polar(0.105 * g, w + TAU / 8, 0.43 * g))]
    for i in range(4):
        a, c, m, a2, c2 = 1 + i * 3, 2 + i * 3, 3 + i * 3, 1 + (i + 1) % 4 * 3, 2 + (i + 1) % 4 * 3
        f += [[0, a2, a], [a, m, c], [a, a2, m], [a2, c2, m]]
        ton += [1.12, 1.16, 0.96, 0.82]
    b += papier(v, f, dach, sd, 0.018 * g, ton, GOLD)
    b.append(hu(_eckig(0.026 * g, 0.555 * g, dreh, ort) + [o + Vector((0, 0.53 * g, 0)), o + Vector((0, 0.625 * g, 0))], GOLD, glanz=0.8))


def pfosten(licht):
    """Zwei Steinlaternen vor und hinter dem Turm, je unter einem Bogen (ab dem dritten Ausbau)."""
    s = Schmuck()
    for w in (TAU / 4, -TAU / 4):
        laterne(s, polar(0.84, w), w, licht, 1.12)
    return s


def _schmuck_fein(fn):
    def bau(licht):
        s = fn(licht)
        _schlank(s, (('basis', 'glut'), ('krone',)))
        return s
    return bau


def meister(licht):
    """Meisterstufe: ein geschlossener Goldreif mit Lichtnut am Boden, zwei schmale Standarten, vier kreisende Splitter."""
    s = Schmuck()
    n = 24
    profil = [(1.05, 0.0), (1.02, 0.045), (0.94, 0.045), (0.91, 0.0)]
    v = [polar(r, (i + 0.5) / n * TAU, y) for r, y in profil for i in range(n)]
    f = [[k * n + i, (k + 1) * n + i, (k + 1) * n + (i + 1) % n, k * n + (i + 1) % n] for k in range(3) for i in range(n)]
    o = Form(v, f, GOLD, weich=1, glanz=0.8)
    if formen._newell([o.v[k] for k in f[n]]).y < 0:
        o.f = [list(reversed(q)) for q in f]
    o.toene = [(0.86, 1.04, 0.7)[k] * (1.05 if i % 2 else 0.95) for k in range(3) for i in range(n)]
    s.basis.append(o)
    for i in range(4):  # Lichtnut im Reif, vor den Füßen von einem Goldblatt unterbrochen
        e = i * TAU / 4
        w = [e + (j / 4 - 0.5) * 1.18 for j in range(5)]
        v = [polar(r, x, 0.049) for x in w for r in (0.968, 0.992)]
        q = Form(v, [[2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1] for j in range(4)], licht, weich=1)
        if formen._newell([q.v[k] for k in q.f[0]]).y < 0:
            q.f = [list(reversed(x)) for x in q.f]
        q.toene = [1.0] * 4
        s.glut.append(q)
        e += TAU / 8
        s.basis.append(hu([polar(0.86, e, 0.0), polar(1.17, e, 0.0), polar(1.0, e - 0.085, 0.0), polar(1.0, e + 0.085, 0.0), polar(0.99, e, 0.085)], '#ffd36a', glanz=0.8))
    tuch, tuch2 = misch(licht, '#5a1230', 0.72), misch(licht, '#ffffff', 0.35)
    for x in (-1, 1):  # Standarte: Mast wächst aus dem Reif, ein ruhiges Tuch mit einem Zeichen
        fuss, q, z = Vector((x * 0.94, 0, 0.28)), Vector((1, 0, 0)), Vector((0, 0, 1))  # etwas vor der Mitte: frei von Seidenband und Kopf
        kopf_ = fuss + Vector((x * 0.06, 0.98, 0))
        s.basis += balken([fuss, kopf_], [0.036, 0.022], '#5a3430', GOLDH, 1.0, z, kappen=False)
        s.basis.append(hu([fuss + p for p in (q * 0.075, q * -0.075, z * 0.075, z * -0.075)] + [fuss + Vector((0, 0.13, 0))], GOLD, glanz=0.8))
        s.basis.append(hu([kopf_ + p for p in (Vector((0, 0.2, 0)), q * 0.045 + Vector((0, 0.05, 0)), q * -0.045 + Vector((0, 0.05, 0)), z * 0.03 + Vector((0, 0.05, 0)), z * -0.03 + Vector((0, 0.05, 0)), Vector((0, -0.03, 0)))], GOLD, glanz=0.8))
        h = kopf_ - Vector((0, 0.05, 0)) + z * 0.035
        s.basis.append(stab([h - q * 0.15, h + q * 0.15], 0.016, GOLD, n=3, weich=1, glanz=0.8))
        fahne = band([h, h + Vector((0, -0.27, 0.02)), h + Vector((0, -0.55, 0.05))], [0.125, 0.125, 0.115], q, tuch, tuch2, knick=0.12, schwanz=0.12)
        zeichen = hu([h + Vector((a, b, 0.05)) for a, b in ((0, -0.14), (0.05, -0.24), (-0.05, -0.24), (0, -0.34))] + [h + Vector((0, -0.24, 0.062))], licht)
        s.glut.append(zeichen)
        wehen(fahne + [zeichen], [h - q * 0.12, h, h + q * 0.12], 0.6, 0.7)
        s.basis += fahne
    for i in range(4):
        x, _, z = polar(1.0, i / 4 * TAU)
        s.krone.append(hu([(x, 0.17, z), (x, -0.15, z)] + [Vector((x, 0.02, z)) + Vector(polar(0.062, k * TAU / 4 + i)) for k in range(4)], licht))
    return s


def _farbraster(backe):
    """Farben nach dem Schattenbacken auf 64 Stufen: unsichtbar, spart aber rund ein Zehntel der Datei."""
    def neu(netze_mit_ort, *a, **kw):
        backe(netze_mit_ort, *a, **kw)
        for netz in {id(n): n for n, _ in netze_mit_ort}.values():
            wo, ziel, ecken = {}, [], []
            for e in netz.ecken:
                e[2] = [round(c * 63.75) / 63.75 for c in e[2]]
                ziel.append(wo.setdefault((*e[0], *e[1], *e[2], e[3]), len(ecken)))
                if ziel[-1] == len(ecken):
                    ecken.append(e)
            netz.ecken = ecken
            netz.tris = [[ziel[i] for i in t] for t in netz.tris]
    return neu


def anwenden(figuren, tuerme):
    formen.backe = _farbraster(formen.backe)

    def huelle_f(fn):
        return lambda *a: figur_fein(fn(*a))

    def huelle_t(fn):
        def bau(t, st, zw):
            fn(t, st, zw)
            turm_fein(t)
        return bau
    for n, fn in list(figuren.GEGNER.items()):
        figuren.GEGNER[n] = huelle_f(fn)
    for n, (fn, wege) in list(figuren.HELDEN.items()):
        figuren.HELDEN[n] = (huelle_f(fn), wege)
    for n, fn in list(tuerme.BAUTEN.items()):
        tuerme.BAUTEN[n] = huelle_t(fn)
    tuerme.pfosten, tuerme.meister = _schmuck_fein(pfosten), _schmuck_fein(meister)
