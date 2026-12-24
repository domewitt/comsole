"""Werkbank für die Runenwacht-Modelle: Grundformen, gefaltete Flächen, gebackene Schatten.

Gerechnet wird gleich in den Achsen des Spiels: x zur Seite, y nach oben, z nach vorn.
Ein Modell besteht aus Teilen (Rumpf, Bein, Arm …), ein Teil aus Netzen mit Farbe, Normale und Glanz je Ecke.
"""
import math
import random

import bmesh
import bpy
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree

zufall = random.Random(7)
DETAIL = 1.0  # unter 1: weniger Ecken, für Gegner, von denen viele zugleich laufen


def fein(n, mindestens=5):
    return max(mindestens, round(n * DETAIL))


def farbe(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def misch(a, b, t):
    a, b = farbe(a), farbe(b)
    return '#' + ''.join('%02x' % int(255 * (x + (y - x) * t)) for x, y in zip(a, b))


def lage(ort=(0, 0, 0), dreh=(0, 0, 0), s=(1, 1, 1)):
    """Verschieben, drehen (x, y, z wie in three.js), strecken."""
    rx, ry, rz = dreh
    r = Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rz, 4, 'Z')
    return Matrix.Translation(ort) @ r @ Matrix.Diagonal((*s, 1))


class Form:
    """Rohform: Ecken und Flächen, dazu Farbe, Glanz und wie weich sie schattiert wird."""

    def __init__(self, v, f, c, glanz=0.0, weich=40, fase=0.0, teile=0):
        self.v = [Vector(p) for p in v]
        self.f = f
        self.c = c
        self.glanz = glanz
        self.weich = weich  # Kantenwinkel in Grad, darüber bleibt die Kante scharf
        self.fase = fase  # Breite der abgerundeten Kante
        self.teile = teile  # Unterteilungen für feinere Schatten
        self.wehe = None  # je Ecke 0..1: wie stark sie im Wind schwingt, siehe wehen()
        self.toene = None  # Helligkeit je Fläche: die beiden Seiten einer Falte

    def um(self, ort=(0, 0, 0), dreh=(0, 0, 0), s=(1, 1, 1)):
        m = lage(ort, dreh, s)
        self.v = [m @ p for p in self.v]
        if s[0] * s[1] * s[2] < 0:
            self.f = [list(reversed(f)) for f in self.f]
        return self

    def kopie(self):
        k = Form([p.copy() for p in self.v], [list(f) for f in self.f], self.c, self.glanz, self.weich, self.fase, self.teile)
        k.toene, k.wehe = self.toene, self.wehe
        return k


def wehen(formen_, anker, staerke=1.0, reich=None):
    """Stoff, Bänder, Haare, Flammen schwingen im Spiel: am Anker fest, nach außen immer mehr.
    Alles, was zusammenhängt (Tuch, Saum, Quaste), in einem Aufruf, sonst klaffen Nähte. anker: Punkt oder Liste von Punkten."""
    formen_ = [formen_] if isinstance(formen_, Form) else list(formen_)
    punkte = [Vector(a) for a in anker] if isinstance(anker, list) else [Vector(anker)]

    def weit(p):
        return min((p - a).length for a in punkte)
    reich = reich or max([weit(p) for o in formen_ for p in o.v] or [1]) or 1
    for o in formen_:
        o.wehe = [min(1.0, weit(p) / reich) ** 1.4 * staerke for p in o.v]
    return formen_


# ---------- Grundformen (alle geschlossen) ----------
def dreh_profil(profil, n, c, ort=(0, 0, 0), **kw):
    """Drehkörper um die y-Achse. profil: Liste (Radius, Höhe) von unten nach oben."""
    n = fein(n, 4) if n < 8 else fein(n, 6)
    v, f = [], []
    for r, y in profil:
        for i in range(n):
            a = i / n * math.tau
            v.append((math.cos(a) * r, y, math.sin(a) * r))
    for k in range(len(profil) - 1):
        for i in range(n):
            a, b = k * n + i, k * n + (i + 1) % n
            f.append([a, a + n, b + n, b])
    f.append([i for i in range(n)])
    f.append([(len(profil) - 1) * n + i for i in reversed(range(n))])
    return Form(v, f, c, **kw).um(ort)


def walze(r0, r1, h, c, ort=(0, 0, 0), n=16, dreh=(0, 0, 0), fase=0.015, **kw):
    """Zylinder oder Kegelstumpf, Mitte bei ort. r0 unten, r1 oben."""
    return dreh_profil([(r0, -h / 2), (r1, h / 2)], n, c, fase=fase, **kw).um(ort, dreh)


def kegel(r, h, c, ort=(0, 0, 0), n=12, dreh=(0, 0, 0), **kw):
    return dreh_profil([(r, -h / 2), (r * 0.55, 0), (0.004, h / 2)], n, c, **kw).um(ort, dreh)


def kugel(r, c, ort=(0, 0, 0), s=(1, 1, 1), dreh=(0, 0, 0), stufe=2, **kw):
    if DETAIL < 1 and r < 0.075:
        stufe = 1
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=stufe, radius=r)
    bm.verts.ensure_lookup_table()
    v = [p.co.copy() for p in bm.verts]
    f = [[p.index for p in q.verts] for q in bm.faces]
    bm.free()
    kw.setdefault('weich', 80)
    return Form(v, f, c, **kw).um(ort, dreh, s)


def quader(b, h, t, c, ort=(0, 0, 0), dreh=(0, 0, 0), fase=0.025, **kw):
    x, y, z = b / 2, h / 2, t / 2
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]]
    kw.setdefault('teile', 1 if max(b, h, t) > 0.45 else 0)
    return Form(v, f, c, fase=min(fase, min(b, h, t) * 0.3), **kw).um(ort, dreh)


def schlauch(punkte, radien, c, n=10, **kw):
    """Rund um einen Linienzug, mit Halbkugel-Kappen: Arme, Hörner, Schwänze, Seile."""
    n = fein(n, 4)
    p = [Vector(q) for q in punkte]
    if not isinstance(radien, (list, tuple)):
        radien = [radien] * len(p)
    ringe = []
    achse = None
    for i, q in enumerate(p):
        t = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
        if achse is None:
            achse = t.orthogonal().normalized()
        achse = (achse - t * achse.dot(t)).normalized()
        ringe.append((q, t, achse, radien[i]))
    voll = []
    q, t, a, r = ringe[0]
    for w in ((80, 45) if DETAIL == 1 else (65,)):
        voll.append((q - t * r * math.sin(math.radians(w)), t, a, r * math.cos(math.radians(w))))
    voll += ringe
    q, t, a, r = ringe[-1]
    for w in ((45, 80) if DETAIL == 1 else (65,)):
        voll.append((q + t * r * math.sin(math.radians(w)), t, a, r * math.cos(math.radians(w))))
    v, f = [], []
    for q, t, a, r in voll:
        b = t.cross(a)
        for i in range(n):
            w = i / n * math.tau
            v.append(q + (a * math.cos(w) + b * math.sin(w)) * r)
    for k in range(len(voll) - 1):
        for i in range(n):
            x, y = k * n + i, k * n + (i + 1) % n
            f.append([x, y, y + n, x + n])
    f.append([i for i in reversed(range(n))])
    f.append([(len(voll) - 1) * n + i for i in range(n)])
    kw.setdefault('weich', 75)
    return Form(v, f, c, **kw)


def horn(a, mitte, b, r, c, spitze=0.005, n=9, **kw):
    """Gebogenes, spitz zulaufendes Horn."""
    a, m, b = Vector(a), Vector(mitte), Vector(b)
    pkt = [a.lerp(m, t).lerp(m.lerp(b, t), t) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)]
    return schlauch(pkt, [r + (spitze - r) * (i / 5) ** 0.9 for i in range(6)], c, n=n, **kw)


def ring(R, r, c, ort=(0, 0, 0), dreh=(0, 0, 0), n=28, m=8, **kw):
    """Torus, liegt flach in der x-z-Ebene."""
    n, m = fein(n, 10), fein(m, 4)
    v, f = [], []
    for i in range(n):
        a = i / n * math.tau
        for j in range(m):
            b = j / m * math.tau
            d = R + math.cos(b) * r
            v.append((math.cos(a) * d, math.sin(b) * r, math.sin(a) * d))
    for i in range(n):
        for j in range(m):
            x, y = i * m + j, i * m + (j + 1) % m
            u, w = ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m
            f.append([x, y, w, u])
    kw.setdefault('weich', 75)
    return Form(v, f, c, **kw).um(ort, dreh)


def kristall(r, h, c, ort=(0, 0, 0), dreh=(0, 0, 0), n=6, **kw):
    kw.setdefault('weich', 12)
    kw.setdefault('glanz', 0.8)
    return dreh_profil([(0.004, -h / 2), (r * 0.8, -h * 0.22), (r, h * 0.12), (0.004, h / 2)], n, c, **kw).um(ort, dreh)


def fels(r, c, ort=(0, 0, 0), s=(1, 1, 1), rau=0.28, stufe=2, dreh=None, **kw):
    """Kantiger Brocken mit Rauschen."""
    o = kugel(r, c, stufe=stufe, **kw)
    k = Vector((zufall.random() * 40, zufall.random() * 40, zufall.random() * 40))
    o.v = [p * (1 + noise.noise(p * (1.6 / r) + k) * rau * 2) for p in o.v]
    o.weich = 22
    return o.um(ort, dreh or (zufall.random() * 3, zufall.random() * 3, zufall.random() * 3), s)


def tuch(breite, hoehe, c, ort=(0, 0, 0), dreh=(0, 0, 0), bauch=0.08, falten=3, unten=1.25, dicke=0.018, zacken=0.0, **kw):
    """Umhang, Banner, Schärpe: leicht gewellt, unten breiter."""
    nx, ny = 10, 8
    v, f = [], []
    for seite in (0.5, -0.5):
        for j in range(ny + 1):
            t = j / ny
            for i in range(nx + 1):
                u = i / nx - 0.5
                w = breite * (1 + (unten - 1) * t)
                z = -bauch * math.sin(t * 2.6) - math.cos(u * falten * math.tau) * 0.022 * t + seite * dicke + bauch * (2 * u) ** 2 * t
                y = -hoehe * t + (zacken * abs(((i % 2) - 0.5)) if j == ny else 0)
                v.append((u * w, y, z))
    s = (nx + 1) * (ny + 1)
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            f.append([a, a + nx + 1, a + nx + 2, a + 1])
            f.append([s + a, s + a + 1, s + a + nx + 2, s + a + nx + 1])
    rand = [i for i in range(nx + 1)] + [j * (nx + 1) + nx for j in range(1, ny + 1)] + \
           [ny * (nx + 1) + i for i in range(nx - 1, -1, -1)] + [j * (nx + 1) for j in range(ny - 1, 0, -1)]
    for k, a in enumerate(rand):
        b = rand[(k + 1) % len(rand)]
        f.append([a, b, s + b, s + a])
    kw.setdefault('weich', 60)
    return Form(v, f, c, **kw).um(ort, dreh)


def flach(umriss, dicke, c, ort=(0, 0, 0), dreh=(0, 0, 0), fase=0.008, **kw):
    """Umriss in der x-y-Ebene, zu einer Platte ausgezogen: Klingen, Schilde, Flügelhäute, Fahnen."""
    n = len(umriss)
    v = [(x, y, dicke / 2) for x, y in umriss] + [(x, y, -dicke / 2) for x, y in umriss]
    f = [[i for i in range(n)], [n + i for i in reversed(range(n))]]
    for i in range(n):
        j = (i + 1) % n
        f.append([i, i + n, j + n, j])
    flaeche = sum(umriss[i][0] * umriss[(i + 1) % n][1] - umriss[(i + 1) % n][0] * umriss[i][1] for i in range(n))
    if flaeche < 0:
        f = [list(reversed(x)) for x in f]
    kw.setdefault('weich', 30)
    return Form(v, f, c, fase=min(fase, dicke * 0.35), **kw).um(ort, dreh)


# ---------- Netze ----------
class Netz:
    """Fertiges Netz: Dreiecke mit Ecken (Ort, Normale, Farbe, Glanz)."""

    def __init__(self):
        self.ecken = []  # [ort, normale, farbe, glanz]
        self.tris = []
        self._lager = {}

    def ecke(self, p, n, c, g):
        k = (round(p[0], 4), round(p[1], 4), round(p[2], 4), round(n[0], 2), round(n[1], 2), round(n[2], 2), round(c[0], 2), round(c[1], 2), round(c[2], 2), g)
        i = self._lager.get(k)
        if i is None:
            i = self._lager[k] = len(self.ecken)
            self.ecken.append([Vector(p), Vector(n), list(c), g])
        return i


def huelle(punkte, c, **kw):
    """Konvexe Hülle um Punkte: kantige Köpfe, Fäuste, Schilde, Brocken."""
    bm = bmesh.new()
    for p in punkte:
        bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts[:])
    weg = [e for e in r['geom_interior'] + r['geom_unused'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.delete(bm, geom=list(set(weg)), context='VERTS')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update()
    v = [p.co.copy() for p in bm.verts]
    f = [[p.index for p in q.verts] for q in bm.faces]
    bm.free()
    return Form(v, f, c, **kw)


FASE = 0.012  # so breit ist der gebrochene Grat an scharfen Kanten
LICHTRICHTUNG = Vector((0.35, 0.8, 0.45)).normalized()


def _newell(p):
    n = Vector((0, 0, 0))  # stimmt auch für leicht verzogene Vielecke
    for i, a in enumerate(p):
        b = p[(i + 1) % len(p)]
        n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    return n


def fasen(form):
    """Bricht scharfe Kanten. Liefert Flächen als (Punkte, ist_Grat)."""
    platt = [([form.v[i] for i in q], False) for q in form.f]
    bm = bmesh.new()
    ecken = [bm.verts.new(p) for p in form.v]
    for q in form.f:
        try:
            bm.faces.new([ecken[i] for i in q])
        except ValueError:  # doppelte oder entartete Fläche
            pass
    bm.normal_update()
    scharf = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > 0.45]
    kurz = min((e.calc_length() for e in scharf), default=0)
    breite = min(FASE, kurz * 0.2)
    if breite < 0.003:
        bm.free()
        return platt
    neu = set(bmesh.ops.bevel(bm, geom=scharf, offset=breite, offset_type='OFFSET', segments=1, profile=0.5,
                              affect='EDGES', clamp_overlap=True)['faces'])
    aus = [([v.co.copy() for v in q.verts], q in neu) for q in bm.faces]
    bm.free()
    return aus


def glanz_wehe(glanz, wehe):
    """Beides in ein Byte: obere vier Bit Glanz, untere vier Bit Wehen."""
    return (round(max(0, min(1, glanz)) * 15) * 16 + round(max(0, min(1, wehe)) * 15)) / 255


def facette(netz, form, hell=1.0, leucht=False):
    """Gefaltete, bemalte Form: ebene Flächen, warmes Licht oben, violette Schatten unten, heller Grat."""
    c = farbe(form.c)
    unten = min(p.y for p in form.v)
    hoch = max(1e-6, max(p.y for p in form.v) - unten)
    rund = form.weich >= 55  # runde Formen bleiben ganz ohne Grat und werden über die Kanten weich
    if form.toene or form.wehe:  # Papierfalten: Kanten bleiben messerscharf
        flaechen = [([form.v[i] for i in q], False) for q in form.f]
    else:
        flaechen = [([form.v[i] for i in q], False) for q in form.f] if rund else fasen(form)
    normalen = [_newell(p) for p, _ in flaechen]  # Länge = doppelte Fläche, gewichtet gleich mit
    an = {}
    for i, (p, _) in enumerate(flaechen):
        for v in p:
            an.setdefault((round(v.x, 5), round(v.y, 5), round(v.z, 5)), []).append(i)
    wehe = {(round(p.x, 5), round(p.y, 5), round(p.z, 5)): w for p, w in zip(form.v, form.wehe)} if form.wehe else {}
    grenze = math.cos(math.radians(form.weich))
    for i, (p, grat) in enumerate(flaechen):
        if normalen[i].length < 1e-10:
            continue
        eigen = normalen[i].normalized()
        zart = 1 + (zufall.random() - 0.5) * (0.02 if rund else 0.05)
        if form.toene:
            zart *= form.toene[i]
        idx = []
        for v in p:
            summe = Vector((0, 0, 0))
            for k in an[(round(v.x, 5), round(v.y, 5), round(v.z, 5))]:
                if normalen[k].length > 1e-10 and normalen[k].normalized().dot(eigen) >= grenze:
                    summe += normalen[k]
            nr = summe.normalized() if summe.length > 1e-10 else eigen
            licht = max(0.0, min(1.0, (nr.dot(LICHTRICHTUNG) + 0.65) / 1.55))
            ton = tuple(a + (b - a) * licht for a, b in zip((0.74, 0.65, 0.85), (1.15, 1.08, 0.98)))  # kalt -> warm
            t = (v.y - unten) / hoch
            verlauf = 0.86 + 0.27 * t
            if leucht:  # Glut, Augen, Kristallkerne: satt statt schattiert
                ton, verlauf, t = (1.04, 1.02, 1.0), 0.94 + 0.14 * t, 1.0
            cf = [x * m * verlauf * zart * hell for x, m in zip(c, ton)]
            cf = [x + (w - x) * 0.14 * (1 - t) for x, w in zip(cf, (0.30, 0.10, 0.24))]  # unten ins Pflaumenrot
            if grat:
                k = 0.25 + 0.75 * max(0.0, nr.dot(LICHTRICHTUNG))
                cf = [x * (1 + 0.1 * k) + w * k for x, w in zip(cf, (0.06, 0.042, 0.022))]
            idx.append(netz.ecke(v, nr, tuple(max(0, min(1, x)) for x in cf), glanz_wehe(form.glanz, wehe.get((round(v.x, 5), round(v.y, 5), round(v.z, 5)), 0))))
        for j in range(1, len(idx) - 1):
            if len({idx[0], idx[j], idx[j + 1]}) == 3:
                netz.tris.append([idx[0], idx[j], idx[j + 1]])


# ---------- Gebackene Schatten ----------
def _strahlen(n=22):
    """Halbkugel um +z, dichter in der Mitte."""
    l = []
    for i in range(n):
        r = math.sqrt((i + 0.5) / n)
        a = i * 2.39996
        l.append(Vector((r * math.cos(a), r * math.sin(a), math.sqrt(max(0, 1 - r * r)))))
    return l


RICHTUNGEN = _strahlen()


def backe(netze_mit_ort, boden=True, weite=0.42, staerke=0.62):
    """Verdunkelt Ecken, die von anderen Flächen umstellt sind. netze_mit_ort: [(Netz, Versatz)]."""
    v, f = [], []
    for netz, ort in netze_mit_ort:
        n = len(v)
        v += [e[0] + ort for e in netz.ecken]
        f += [[i + n for i in t] for t in netz.tris]
    if boden:
        n = len(v)
        v += [Vector((-4, -0.005, -4)), Vector((4, -0.005, -4)), Vector((4, -0.005, 4)), Vector((-4, -0.005, 4))]
        f.append([n, n + 3, n + 2, n + 1])
    baum = BVHTree.FromPolygons(v, f)
    fertig = set()
    for netz, ort in netze_mit_ort:
        if id(netz) in fertig:
            continue
        fertig.add(id(netz))
        for e in netz.ecken:
            p, nr = e[0] + ort, e[1]
            if nr.length < 0.5:
                continue
            dreh = Vector((0, 0, 1)).rotation_difference(nr)
            zu = 0.0
            start = p + nr * 0.012
            for r in RICHTUNGEN:
                t = baum.ray_cast(start, dreh @ r, weite)
                if t[3] is not None:
                    zu += 1 - (t[3] / weite) * 0.6
            zu /= len(RICHTUNGEN)
            licht = 1 - staerke * min(1, zu * 1.15)
            licht *= 1 + max(0, nr.y) * 0.06
            e[2] = [min(1, c * licht) for c in e[2]]
