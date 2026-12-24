"""Werkbank für die Runenwacht-Modelle: Grundformen, Blender-Modifikatoren, gebackene Schatten.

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

    def um(self, ort=(0, 0, 0), dreh=(0, 0, 0), s=(1, 1, 1)):
        m = lage(ort, dreh, s)
        self.v = [m @ p for p in self.v]
        if s[0] * s[1] * s[2] < 0:
            self.f = [list(reversed(f)) for f in self.f]
        return self

    def kopie(self):
        return Form([p.copy() for p in self.v], [list(f) for f in self.f], self.c, self.glanz, self.weich, self.fase, self.teile)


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


# ---------- Blender ----------
def _objekt(v, f):
    me = bpy.data.meshes.new('n')
    me.from_pydata(v, [], f)
    me.update()
    ob = bpy.data.objects.new('n', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def _auswerten(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
    alt = ob.data
    bpy.data.objects.remove(ob)
    bpy.data.meshes.remove(alt)
    return me


class Netz:
    """Fertiges Netz: Dreiecke mit Ecken (Ort, Normale, Farbe, Glanz)."""

    def __init__(self):
        self.ecken = []  # [ort, normale, farbe, glanz]
        self.tris = []
        self._lager = {}

    def ecke(self, p, n, c, g):
        k = (round(p[0], 4), round(p[1], 4), round(p[2], 4), round(n[0], 2), round(n[1], 2), round(n[2], 2), round(c[0], 2), round(c[1], 2), round(c[2], 2))
        i = self._lager.get(k)
        if i is None:
            i = self._lager[k] = len(self.ecken)
            self.ecken.append([Vector(p), Vector(n), list(c), g])
        return i

    def aus_mesh(self, me, farbe_von, glanz_von, weich):
        me.set_sharp_from_angle(angle=math.radians(weich))
        for p in me.polygons:
            p.use_smooth = True
        me.calc_loop_triangles()
        normalen = me.corner_normals
        for t in me.loop_triangles:
            idx = []
            for li, vi in zip(t.loops, t.vertices):
                p = me.vertices[vi].co
                idx.append(self.ecke(p, normalen[li].vector, farbe_von(vi, p), glanz_von(vi)))
            if len(set(idx)) == 3:
                self.tris.append(idx)
        bpy.data.meshes.remove(me)


def hart(netz, form):
    """Form mit abgerundeten Kanten übernehmen."""
    ob = _objekt(form.v, form.f)
    if form.teile and DETAIL == 1:
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=form.teile, use_grid_fill=True)
        bm.to_mesh(ob.data)
        bm.free()
    if form.fase > 0:
        m = ob.modifiers.new('fase', 'BEVEL')
        m.width = form.fase
        m.segments = 2 if DETAIL == 1 else 1
        m.limit_method = 'ANGLE'
        m.angle_limit = math.radians(35)
        m.harden_normals = False
    me = _auswerten(ob)
    c = farbe(form.c)
    ton = 0.95 + zufall.random() * 0.1
    c = tuple(min(1, x * ton) for x in c)
    netz.aus_mesh(me, lambda vi, p: c, lambda vi: form.glanz, 45 if form.fase > 0 else form.weich)


def weich(netz, formen, voxel=0.022, ziel=2000, glatt=3):
    """Formen zu einem Körper verschmelzen (Voxel-Remesh), glätten, ausdünnen. Farbe von der nächsten Form."""
    v, f = [], []
    for o in formen:
        n = len(v)
        v += o.v
        f += [[i + n for i in q] for q in o.f]
    ob = _objekt(v, f)
    m = ob.modifiers.new('guss', 'REMESH')
    m.mode = 'VOXEL'
    m.voxel_size = voxel
    m = ob.modifiers.new('glatt', 'SMOOTH')
    m.iterations = glatt
    m.factor = 0.6
    dg = bpy.context.evaluated_depsgraph_get()
    zwischen = ob.evaluated_get(dg).to_mesh()
    zwischen.calc_loop_triangles()
    n = len(zwischen.loop_triangles)
    ob.evaluated_get(dg).to_mesh_clear()
    if n > ziel:
        m = ob.modifiers.new('duenn', 'DECIMATE')
        m.ratio = ziel / n
    me = _auswerten(ob)

    baeume = [BVHTree.FromPolygons(o.v, o.f) for o in formen]
    farben, glaenze = [], []
    for p in me.vertices:
        d = []
        for i, b in enumerate(baeume):
            treffer = b.find_nearest(p.co)
            d.append((treffer[3], i))
        d.sort()
        a = formen[d[0][1]]
        c = farbe(a.c)
        if len(d) > 1 and d[1][0] - d[0][0] < voxel * 1.2:  # weicher Übergang an der Nahtstelle
            t = 0.5 - (d[1][0] - d[0][0]) / (voxel * 2.4)
            c = tuple(x + (y - x) * t for x, y in zip(c, farbe(formen[d[1][1]].c)))
        fleck = 1 + noise.noise(p.co * 11) * 0.09
        farben.append(tuple(min(1, x * fleck) for x in c))
        glaenze.append(a.glanz)
    netz.aus_mesh(me, lambda vi, q: farben[vi], lambda vi: glaenze[vi], 80)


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
