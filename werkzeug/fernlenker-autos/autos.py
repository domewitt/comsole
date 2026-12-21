# -*- coding: utf-8 -*-
"""
Fernlenker 3.0 – die fünf Fahrzeuge, komplett per Python in Blender gebaut (Runde 2).

Stil: Mitte zwischen liebenswertem Spielzeug-Animationslook und echter RC-Technik:
runde, satte Formen aus glänzendem Kunststoff, dazu glaubwürdige Technik
(Chassis, Querlenker, Dämpfer mit Federn, Felgen mit Schrauben, Antenne,
Flügelhalter, Motor). Keine Gesichter.

Aufruf (Blender als Python-Modul):
    python autos.py                 # alle fünf bauen, exportieren, rendern (vorn + hinten) + Aufstellung
    python autos.py buggy kart      # nur diese Autos
    python autos.py --probe buggy   # kleiner, schneller Probe-Render (probe_<id>.png, probe_<id>-hinten.png)
    python autos.py --ohne-render   # nur GLB exportieren
    python autos.py --aufstellung   # nur das Gruppenbild aus den vorhandenen GLB

Koordinaten: Alle Maße werden in SPIELKOORDINATEN angegeben (wie three.js):
    x = Seite (+x = links aus Fahrersicht), y = oben, z = vorne (+z = Fahrtrichtung).
Beim Anlegen der Blender-Meshes wird nach Blender umgerechnet (x, -z, y); der
glTF-Export macht daraus wieder genau x, y, z. Im Spiel zeigt die Schnauze also
nach +z, wie beim bisherigen Modell in auto.js. Boden ist y = 0.
Die Größe ist bereits die Endgröße im Spiel (Skala 1, Länge ca. 3 Einheiten).

Wichtige Bausteine:
    Teil.huelle      glatte Karosseriehülle aus Querschnitten (Catmull-Rom-Zwischenschnitte)
    aufkleber()      projiziert runde Fenster, Streifen und Nummernfelder sauber auf eine Hülle
    rad()            Reifen mit runder Schulter, Flankenwölbung, Stollen; Felge mit Tiefe
    daempfer()       Stoßdämpfer mit Feder
"""
import bpy, bmesh, math, os, sys, json, struct
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

HIER = os.path.dirname(os.path.abspath(__file__))
V = Vector
PI = math.pi


def srgb(hexfarbe):
    """'#ff6a00' -> lineare RGB-Werte, wie Blender sie im Material erwartet."""
    h = hexfarbe.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(out)


# ------------------------------------------------------------------ Materialien
# Name -> (Farbe sRGB, Rauheit, Metall, Klarlack, Emission)
MATERIALIEN = {
    'Lack':       ('#ff6a00', 0.2, 0.0, 1.0, None),   # wird im Spiel je Spieler umgefärbt
    'Akzent':     ('#f4f1ea', 0.3, 0.0, 0.8, None),   # weiße Aufkleber/Streifen
    'Dekor':      ('#151517', 0.3, 0.0, 0.8, None),   # schwarze Aufkleber, Einlässe, Fensterrahmen
    'Gelb':       ('#ffc21a', 0.28, 0.0, 0.8, None),  # Warnstreifen, Federn
    'Chassis':    ('#26282c', 0.42, 0.0, 0.4, None),  # dunkelgrauer Kunststoff
    'Alu':        ('#c9ccd2', 0.25, 1.0, 0.0, None),
    'Blau':       ('#2f6bff', 0.28, 1.0, 0.0, None),  # eloxierte Teile
    'Gummi':      ('#1c1c1e', 0.7, 0.0, 0.0, None),
    'Felge':      ('#f2efe8', 0.28, 0.0, 0.7, None),
    'Scheibe':    ('#0b1622', 0.04, 0.0, 1.0, None),
    'Licht':      ('#fff6dc', 0.2, 0.0, 0.0, ('#ffe8b8', 5.0)),
    'Ruecklicht': ('#b0100a', 0.2, 0.0, 0.0, ('#ff1a0a', 2.2)),
    'Gold':       ('#f2b544', 0.22, 1.0, 0.0, None),
    'Bronze':     ('#b8732e', 0.26, 1.0, 0.0, None),
    'Chrom':      ('#eceef2', 0.1, 1.0, 0.0, None),
    'Anzug':      ('#24345e', 0.55, 0.0, 0.3, None),
    'Nummer':     ('#fafafa', 0.35, 0.0, 0.5, None),  # Platz für die Startnummer
}

# Lackfarbe, die zu jedem Auto passt (Einzelbild und Aufstellung)
LACK = {'buggy': '#ff6a00', 'pfeil': '#e3151f', 'kart': '#3fbf1c', 'schlitten': '#1f5cff', 'brummer': '#7a3ee6'}


def material(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    farbe, rau, met, klar, emi = MATERIALIEN[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb(farbe), 1)
    b.inputs['Roughness'].default_value = rau
    b.inputs['Metallic'].default_value = met
    b.inputs['Coat Weight'].default_value = klar
    b.inputs['Coat Roughness'].default_value = 0.05
    if emi:
        b.inputs['Emission Color'].default_value = (*srgb(emi[0]), 1)
        b.inputs['Emission Strength'].default_value = emi[1]
    m.diffuse_color = (*srgb(farbe), 1)
    return m


# ------------------------------------------------------------------ Bauteile
class Teil:
    """Ein späteres Blender-Objekt (karosse, chassis, rad_vl ...). Sammelt Geometrie
    in einem bmesh; alle Koordinaten in Spielkoordinaten und Weltlage.
    Flächen von Hüllen werden zusätzlich als Projektionsziel für Aufkleber gemerkt."""

    def __init__(self, name, ursprung=(0, 0, 0), eltern=None, kante=50):
        self.name, self.ursprung, self.eltern, self.kante = name, V(ursprung), eltern, kante
        self.bm = bmesh.new()
        self.mats = []
        self.uv = False
        self.ziel_v, self.ziel_f = [], []   # Projektionsfläche für aufkleber()
        self._bvh = None

    def mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def flaeche(self, verts, mat):
        f = self.bm.faces.new(verts)
        f.material_index = self.mi(mat)
        return f

    def merke(self, faces):
        """Flächen als Ziel für Aufkleber registrieren."""
        for f in faces:
            i0 = len(self.ziel_v)
            self.ziel_v += [v.co.copy() for v in f.verts]
            self.ziel_f.append(list(range(i0, i0 + len(f.verts))))
        self._bvh = None

    def bvh(self):
        if self._bvh is None:
            self._bvh = BVHTree.FromPolygons(self.ziel_v, self.ziel_f)
        return self._bvh

    # --- Grundformen -----------------------------------------------------
    def kiste(self, mitte, groesse, mat, fase=0.0, segs=2, drehung=(0, 0, 0)):
        """Quader mit runden Kanten (fase = Radius der Rundung)."""
        r = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = r['verts']
        rot = Euler(drehung, 'XYZ').to_matrix()
        for v in vs:
            v.co = rot @ V((v.co.x * groesse[0], v.co.y * groesse[1], v.co.z * groesse[2])) + V(mitte)
        fs = list({f for v in vs for f in v.link_faces})
        for f in fs:
            f.material_index = self.mi(mat)
        if fase > 0:
            es = list({e for v in vs for e in v.link_edges})
            bmesh.ops.bevel(self.bm, geom=vs + es, offset=fase, segments=segs, affect='EDGES', profile=0.5)

    def drehkoerper(self, mat, profil, segs, o, achse, phase=0.0, mf=None):
        """Drehkörper um 'achse' durch 'o'. profil = [(t, r)] (t entlang Achse).
        Außenseite liegt links vom Profilweg (t nach rechts, r nach oben)."""
        o, a = V(o), V(achse).normalized()
        h = V((0, 1, 0)) if abs(a.y) < 0.9 else V((1, 0, 0))
        u = a.cross(h).normalized()
        w = a.cross(u)
        ringe = []
        for t, r in profil:
            if r < 1e-6:
                ringe.append([self.bm.verts.new(o + a * t)])
            else:
                ringe.append([self.bm.verts.new(o + a * t + (u * math.cos(phase + 2 * PI * k / segs) +
                                                              w * math.sin(phase + 2 * PI * k / segs)) * r)
                              for k in range(segs)])
        faces = []
        for i in range(len(ringe) - 1):
            A, B = ringe[i], ringe[i + 1]
            reihe = []
            for k in range(segs):
                k1 = (k + 1) % segs
                if len(A) == 1:
                    vs = [A[0], B[k1], B[k]]
                elif len(B) == 1:
                    vs = [A[k], A[k1], B[0]]
                else:
                    vs = [A[k], A[k1], B[k1], B[k]]
                reihe.append(self.flaeche(vs, mf(i, k) if mf else mat))
            faces.append(reihe)
        return faces

    def zylinder(self, p1, p2, r, mat, segs=10, deckel=True, r2=None, rund=0.0):
        """Zylinder von p1 nach p2; rund > 0 bricht die Deckelkanten."""
        p1, p2 = V(p1), V(p2)
        L = (p2 - p1).length
        r2 = r if r2 is None else r2
        if rund > 0:
            prof = [(0, 0), (0, r - rund), (rund, r), (L - rund, r2), (L, r2 - rund), (L, 0)]
        else:
            prof = ([(0, 0)] if deckel else []) + [(0, r), (L, r2)] + ([(L, 0)] if deckel else [])
        return self.drehkoerper(mat, prof, segs, p1, p2 - p1)

    def kugel(self, mitte, radius, mat, segs=12, ringe=8, skala=(1, 1, 1), ziel=False):
        r = bmesh.ops.create_uvsphere(self.bm, u_segments=segs, v_segments=ringe, radius=1.0)
        fs = list({f for v in r['verts'] for f in v.link_faces})
        for v in r['verts']:
            v.co = V((v.co.x * radius * skala[0], v.co.z * radius * skala[1], v.co.y * radius * skala[2])) + V(mitte)
        for f in fs:
            f.material_index = self.mi(mat)
        bmesh.ops.reverse_faces(self.bm, faces=fs)   # Achsentausch y<->z spiegelt
        if ziel:
            self.merke(fs)

    def rohr(self, punkte, r, mat, n=8, deckel=True):
        """Rohr entlang eines Polygonzugs (Überrollbügel, Stangen)."""
        P = [V(p) for p in punkte]
        T = []
        for i in range(len(P)):
            a = (P[i] - P[i - 1]).normalized() if i > 0 else None
            b = (P[i + 1] - P[i]).normalized() if i < len(P) - 1 else None
            T.append(((a or b) + (b or a)).normalized())
        h = V((0, 1, 0)) if abs(T[0].y) < 0.9 else V((1, 0, 0))
        u = T[0].cross(h).normalized()
        ringe = []
        for i, p in enumerate(P):
            if i > 0:
                u = (u - T[i] * u.dot(T[i])).normalized()
            w = T[i].cross(u)
            sk = 1.0
            if 0 < i < len(P) - 1:
                d = (P[i] - P[i - 1]).normalized().dot(T[i])
                sk = 1.0 / max(d, 0.5)
            ringe.append([self.bm.verts.new(p + (u * math.cos(2 * PI * k / n) + w * math.sin(2 * PI * k / n)) * r * sk)
                          for k in range(n)])
        for i in range(len(ringe) - 1):
            A, B = ringe[i], ringe[i + 1]
            for k in range(n):
                k1 = (k + 1) % n
                self.flaeche([A[k], A[k1], B[k1], B[k]], mat)
        if deckel:
            self.flaeche(list(reversed(ringe[0])), mat)
            self.flaeche(ringe[-1], mat)

    def platte(self, umriss, o, U, Vv, dicke, mat, fase=0.0, segs=1):
        """Ebene Platte: Umriss in (u, v) in der Ebene o + U*u + V*v, Dicke entlang U x V."""
        o, U, Vv = V(o), V(U).normalized(), V(Vv).normalized()
        N = U.cross(Vv)
        n = len(umriss)
        fl = sum(umriss[i][0] * umriss[(i + 1) % n][1] - umriss[(i + 1) % n][0] * umriss[i][1] for i in range(n))
        if fl < 0:
            umriss = list(reversed(umriss))
        unten = [self.bm.verts.new(o + U * a + Vv * b - N * dicke / 2) for a, b in umriss]
        oben = [self.bm.verts.new(o + U * a + Vv * b + N * dicke / 2) for a, b in umriss]
        fs = [self.flaeche(oben, mat), self.flaeche(list(reversed(unten)), mat)]
        for k in range(n):
            k1 = (k + 1) % n
            fs.append(self.flaeche([unten[k], unten[k1], oben[k1], oben[k]], mat))
        if fase > 0:
            es = list({e for f in fs for e in f.edges})
            bmesh.ops.bevel(self.bm, geom=unten + oben + es, offset=fase, segments=segs, affect='EDGES',
                            profile=0.5, clamp_overlap=True)

    def balken(self, p1, p2, breite, dicke, mat, oben=(0, 1, 0)):
        """Kantiger Stab von p1 nach p2 (Speichen)."""
        p1, p2 = V(p1), V(p2)
        a = (p2 - p1).normalized()
        n = V(oben)
        s = a.cross(n).normalized()
        n = s.cross(a).normalized()
        ecken = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        A = [self.bm.verts.new(p1 + s * x * breite / 2 + n * y * dicke / 2) for x, y in ecken]
        B = [self.bm.verts.new(p2 + s * x * breite / 2 + n * y * dicke / 2) for x, y in ecken]
        for k in range(4):
            k1 = (k + 1) % 4
            self.flaeche([A[k1], A[k], B[k], B[k1]], mat)
        self.flaeche(A, mat)
        self.flaeche(list(reversed(B)), mat)

    def huelle(self, schnitte, mf=None, deckel=(True, True), fein=2, ziel=True):
        """Glatte Karosseriehülle. schnitte = [(z, [(x, y), ...])], Punkte gegen den Uhrzeigersinn
        von vorn gesehen (Start unten Mitte). Zwischen zwei Schnitten werden fein-1 weitere
        Schnitte per Catmull-Rom eingefügt. mf(mitte, j) -> Material (j = Index im Ring,
        -1/-2 = hinterer/vorderer Deckel)."""
        schnitte = sorted(schnitte, key=lambda s: s[0])
        P = [[V((x, y, z)) for x, y in pts] for z, pts in schnitte]
        n = len(P[0])
        if fein > 1:
            Q = []
            for i in range(len(P) - 1):
                p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
                for s in range(fein):
                    t = s / fein
                    ring = []
                    for k in range(n):
                        a, b, c, d = p0[k], p1[k], p2[k], p3[k]
                        q = 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t +
                                   (-a + 3 * b - 3 * c + d) * t ** 3)
                        q.z = b.z + (c.z - b.z) * t
                        ring.append(q)
                    Q.append(ring)
            Q.append(P[-1])
            P = Q
        ringe = [[self.bm.verts.new(p) for p in ring] for ring in P]
        neu = []
        for i in range(len(ringe) - 1):
            A, B = ringe[i], ringe[i + 1]
            for k in range(n):
                k1 = (k + 1) % n
                vs = [A[k], A[k1], B[k1], B[k]]
                c = sum((v.co for v in vs), V()) / 4
                neu.append(self.flaeche(vs, mf(c, k) if mf else 'Lack'))
        if deckel[0]:
            c = sum((v.co for v in ringe[0]), V()) / n
            neu.append(self.flaeche(list(reversed(ringe[0])), mf(c, -1) if mf else 'Lack'))
        if deckel[1]:
            c = sum((v.co for v in ringe[-1]), V()) / n
            neu.append(self.flaeche(ringe[-1], mf(c, -2) if mf else 'Lack'))
        if ziel:
            self.merke(neu)
        return neu

    def nummernfeld(self, mitte, breite, tiefe, neigung=0.0):
        """Flaches Feld für die Startnummer mit UV 0..1. Von hinten/oben lesbar:
        u läuft nach -x (rechts, wenn man von hinten schaut), v nach +z (vorn)."""
        self.uv = True
        lay = self.bm.loops.layers.uv.verify()
        m = V(mitte)
        rot = Matrix.Rotation(neigung, 3, 'X')
        ecken = [(breite / 2, -tiefe / 2, 0, 0), (-breite / 2, -tiefe / 2, 1, 0),
                 (-breite / 2, tiefe / 2, 1, 1), (breite / 2, tiefe / 2, 0, 1)]
        vs = [self.bm.verts.new(m + rot @ V((x, 0, z))) for x, z, _, _ in ecken]
        f = self.flaeche(vs, 'Nummer')
        uvs = {vs[i]: (ecken[i][2], ecken[i][3]) for i in range(4)}
        for l in f.loops:
            l[lay].uv = uvs[l.vert]
        f.normal_update()
        if f.normal.y < 0:
            bmesh.ops.reverse_faces(self.bm, faces=[f])


def aufkleber(teil, quelle, mitte, U, D, a, b, mat, rand=None, e=2.0, ringe=None, segs=20, abstand=0.011,
              Vv=None, uv=False, raster=(4, 4)):
    """Projiziert eine runde Fläche (Superellipse mit Halbachsen a entlang U, b entlang V) in
    Richtung D auf die Hülle(n) von 'quelle' und legt sie knapp darüber in 'teil' ab.
    Für Fenster, Streifen und Aufkleber. rand = Material für einen schmalen Außenrand.
    uv=True: rechteckiges Raster mit UV 0..1 (u entlang U, v entlang V), für Nummernfelder."""
    bvh = quelle.bvh()
    m, U, D = V(mitte), V(U).normalized(), V(D).normalized()
    Vv = U.cross(D).normalized() if Vv is None else V(Vv).normalized()

    def proj(x, y):
        p = m + U * x + Vv * y
        hit, nrm, _, _ = bvh.ray_cast(p - D * 4, D)
        if hit is None:
            return p
        if nrm.dot(D) > 0:
            nrm = -nrm
        return hit + nrm * abstand

    bm = teil.bm
    fs = []
    if uv:
        teil.uv = True
        lay = bm.loops.layers.uv.verify()
        nx, ny = raster
        g = [[bm.verts.new(proj(-a + 2 * a * i / nx, -b + 2 * b * j / ny)) for j in range(ny + 1)] for i in range(nx + 1)]
        for i in range(nx):
            for j in range(ny):
                f = teil.flaeche([g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]], mat)
                uvs = [(i / nx, j / ny), ((i + 1) / nx, j / ny), ((i + 1) / nx, (j + 1) / ny), (i / nx, (j + 1) / ny)]
                for l, w in zip(f.loops, uvs):
                    l[lay].uv = w
                fs.append(f)
    else:
        ringe = ringe or max(2, min(4, math.ceil(min(a, b) / 0.05)))
        stufen = [k / ringe for k in range(1, ringe + 1)]
        if rand:  # schmaler Rand von etwa 0.03 Einheiten
            stufen = stufen[:-1] + [1 - min(0.2, 0.03 / min(a, b)), 1.0]
        mitte_v = bm.verts.new(proj(0, 0))
        R = []
        for f_ in stufen:
            ring = []
            for k in range(segs):
                t = 2 * PI * k / segs
                c, s = math.cos(t), math.sin(t)
                ring.append(bm.verts.new(proj(a * f_ * math.copysign(abs(c) ** (2 / e), c),
                                              b * f_ * math.copysign(abs(s) ** (2 / e), s))))
            R.append(ring)
        for k in range(segs):
            fs.append(teil.flaeche([mitte_v, R[0][k], R[0][(k + 1) % segs]], mat))
        for i in range(len(R) - 1):
            mm = rand if (rand and i == len(R) - 2) else mat
            for k in range(segs):
                k1 = (k + 1) % segs
                fs.append(teil.flaeche([R[i][k], R[i + 1][k], R[i + 1][k1], R[i][k1]], mm))
    for f in fs:
        f.normal_update()
    if fs and sum((f.normal for f in fs), V()).dot(D) > 0:
        bmesh.ops.reverse_faces(bm, faces=fs)
    return fs


def schnitt(w, yb, yt, ym=None, n=20, e=2.6, oben=0.75, unten=0.95, x0=0.0):
    """Runder Karosseriequerschnitt (Superellipse). w = halbe Breite, yb/yt = Unter-/Oberkante,
    ym = Höhe der breitesten Stelle, e = Eckigkeit (2 = Ellipse, 4 = fast eckig),
    oben/unten = wie stark sich die Breite nach oben/unten verjüngt."""
    ym = (yb + yt) / 2 if ym is None else ym
    pts = []
    for k in range(n):
        t = -PI / 2 + 2 * PI * k / n
        c, s = math.cos(t), math.sin(t)
        ex = math.copysign(abs(c) ** (2 / e), c)
        sy = math.copysign(abs(s) ** (2 / e), s)
        if s >= 0:
            y = ym + sy * (yt - ym)
            xf = 1 - (1 - oben) * sy
        else:
            y = ym + sy * (ym - yb)
            xf = 1 - (1 - unten) * (-sy)
        pts.append((x0 + w * ex * xf, y))
    return pts


def kabinen_schnitt(wb, yb, belt, dach, e=2.6, n=6):
    """Querschnitt einer Kabine: senkrecht bis zur Gürtellinie, darüber eine runde Superellipse
    bis zum Dach (n Punkte je Viertel). Gegen den Uhrzeigersinn, Start unten Mitte."""
    pts = [(0, yb), (wb, yb), (wb, belt)]
    for i in range(1, n):
        t = i / n * PI / 2
        pts.append((wb * math.cos(t) ** (2 / e), belt + (dach - belt) * math.sin(t) ** (2 / e)))
    pts.append((0, dach))
    return pts + [(-x, y) for x, y in reversed(pts[1:-1])]


def radkasten(z, wz, ra, rmitte, unten):
    """Unterkante der Karosserie mit Radausschnitt (Bogen um die Radmitte)."""
    y = unten
    for w in wz:
        d = abs(z - w)
        if d < ra:
            y = max(y, rmitte + math.sqrt(ra * ra - d * d))
    return y


# ------------------------------------------------------------------ Räder
def rad(auto, name, mitte, r, breite, seite, art='stollen', felge='Felge', speichen=5, segs=18):
    """Ein komplettes Rad als eigenes Objekt (Ursprung = Radmitte).
    seite = +1 (Felge zeigt nach +x) oder -1. art: 'stollen', 'slick', 'monster'."""
    t = Teil(name, ursprung=mitte, kante=40)
    auto.teile.append(t)
    h = breite / 2
    hoehe = r * {'stollen': 0.07, 'monster': 0.095}.get(art, 0.0)   # Stollenhöhe
    rr = r * (0.6 if art != 'monster' else 0.56)                      # Felgenradius
    r = r - hoehe                                                       # Stollenspitzen berühren genau den Boden
    sh = r * 0.2                                                        # Schulterradius
    fl = (r - rr)
    # Halbprofil von der Felge über die gewölbte Flanke und die runde Schulter zur Mitte
    halb = [(-h * 0.86, rr), (-h * 1.03, rr + fl * 0.45),
            (-h * 1.0, r - sh * 0.75), (-h * 0.9, r - sh * 0.22), (-h * 0.7, r)]
    prof = halb + [(0, r * 1.003)] + [(-x, y) for x, y in reversed(halb)]
    reihen = t.drehkoerper('Gummi', prof, segs, (0, 0, 0), (1, 0, 0))
    if art != 'slick':
        # Stollen: je Segment abwechselnd linke/rechte Hälfte (Schulter + Lauffläche) herausdrücken
        breit = 0.24 if art == 'stollen' else 0.12
        for k in range(segs):
            grp = [reihen[3][k], reihen[4][k]] if k % 2 == 0 else [reihen[5][k], reihen[6][k]]
            ex = bmesh.ops.extrude_face_region(t.bm, geom=grp)
            nv = [e for e in ex['geom'] if isinstance(e, bmesh.types.BMVert)]
            for v in nv:
                v.co += V((0, v.co.y, v.co.z)).normalized() * hoehe
                if abs(v.co.x) > h * 0.85:
                    v.co.x += math.copysign(hoehe * 0.5, v.co.x)
            mid = sum((v.co for v in nv), V()) / len(nv)
            tang = V((0, -mid.z, mid.y)).normalized()
            for v in nv:  # Stollen oben etwas schmaler: knubbelig
                v.co -= tang * (v.co - mid).dot(tang) * breit
            bmesh.ops.delete(t.bm, geom=grp, context='FACES')
    # Felge mit Tiefe: Lippe, tiefe Schüssel, Nabe
    fs = 16
    fprof = [(h * 0.86, rr * 0.99), (h * 0.96, rr * 0.92), (h * 0.86, rr * 0.8),
             (h * 0.3, rr * 0.75), (h * 0.2, rr * 0.4), (h * 0.36, rr * 0.2), (h * 0.36, 0)]
    t.drehkoerper(felge, fprof, fs, (0, 0, 0), (1, 0, 0), phase=PI / fs)
    for k in range(speichen):
        a = 2 * PI * k / speichen + 0.3
        d = V((0, math.cos(a), math.sin(a)))
        t.balken(V((h * 0.4, 0, 0)) + d * rr * 0.14, V((h * 0.8, 0, 0)) + d * rr * 0.83, rr * 0.2, rr * 0.12,
                 felge, oben=(1, 0, 0))
        b = 2 * PI * (k + 0.5) / speichen + 0.3   # dicke Schrauben im Felgenrand
        bp = V((h * 0.9, math.cos(b) * rr * 0.9, math.sin(b) * rr * 0.9))
        t.zylinder(bp - V((0.02, 0, 0)), bp + V((r * 0.045, 0, 0)), r * 0.04, 'Alu', segs=5, deckel=False)
        t.drehkoerper('Alu', [(0, r * 0.04), (r * 0.014, 0)], 5, bp + V((r * 0.045, 0, 0)), (1, 0, 0))
    # Radmutter (Sechskant) mit Kappe
    t.zylinder((h * 0.3, 0, 0), (h * 0.7, 0, 0), rr * 0.2, 'Alu', segs=6, deckel=False)
    t.drehkoerper('Alu', [(0, rr * 0.2), (h * 0.12, rr * 0.11), (h * 0.18, 0)], 6, (h * 0.7, 0, 0), (1, 0, 0))
    # Innenseite verschließen
    t.drehkoerper('Chassis', [(0, rr * 0.99), (0, 0)], fs, (-h * 0.8, 0, 0), (-1, 0, 0))
    if seite < 0:
        for v in t.bm.verts:
            v.co.x = -v.co.x
        bmesh.ops.reverse_faces(t.bm, faces=list(t.bm.faces))
    for v in t.bm.verts:
        v.co += V(mitte)
    return t


def daempfer(teil, unten, oben, r, feder='Gelb', koerper='Alu', windungen=3, segs=8):
    """Stoßdämpfer mit Schraubenfeder (Feder als gewellter Drehkörper)."""
    u, o = V(unten), V(oben)
    a = o - u
    L = a.length
    e = a.normalized()
    teil.zylinder(u - e * r, u + a * 0.55, r * 0.45, 'Alu', segs=6)                     # Kolbenstange mit Auge
    teil.zylinder(u + a * 0.45, o + e * r * 0.6, r * 0.8, koerper, segs=segs)                # Dämpferkörper
    teil.zylinder(o - e * r * 0.7, o + e * r * 0.6, r * 1.25, koerper, segs=segs)          # Kappe
    prof = []
    n = windungen * 2
    for i in range(n + 1):
        t = 0.14 * L + (0.84 * L - 0.14 * L) * i / n
        prof.append((t, r * (1.55 if i % 2 == 0 else 1.15)))
    teil.drehkoerper(feder, prof, segs, u, a)
    teil.zylinder(u + e * 0.1 * L, u + e * 0.14 * L, r * 1.6, koerper, segs=segs, deckel=False)


# ------------------------------------------------------------------ Auto-Gerüst
class Auto:
    def __init__(self, id):
        self.id = id
        self.teile = []
        self.karosse = self.teil('karosse', kante=55)
        self.chassis = self.teil('chassis', kante=45)
        self.nummer = self.teil('nummer', eltern='karosse')

    def teil(self, name, **kw):
        t = Teil(name, **kw)
        self.teile.append(t)
        return t

    def seitennummern(self, mitte, groesse, quelle=None):
        """Seitliche Nummernfelder nummer_seite_l (+x) und nummer_seite_r (-x), projiziert auf die Hülle.
        Lesbar von der Seite: u läuft jeweils in Leserichtung, v nach oben."""
        quelle = quelle or self.karosse
        x, y, z = mitte
        for s, name in ((1, 'nummer_seite_l'), (-1, 'nummer_seite_r')):
            t = self.teil(name, eltern='karosse')
            aufkleber(t, quelle, (s * x, y, z), (0, 0, -s), (-s, 0, 0), groesse / 2, groesse / 2, 'Nummer',
                      Vv=(0, 1, 0), uv=True, abstand=0.008)


# ================================================================== 1. Buggy „Stoppel“
def baue_buggy():
    A = Auto('buggy')
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.53, 0.92, 0.94
    for nm, x, z, b in [('rad_vl', TX, WZ, 0.38), ('rad_vr', -TX, WZ, 0.38), ('rad_hl', TX, -WZ, 0.48), ('rad_hr', -TX, -WZ, 0.48)]:
        rad(A, nm, (x, R, z), R, b, 1 if x > 0 else -1, 'stollen', felge='Gelb')

    # --- Karosserie: volle, runde Haube mit Kanzel, füllt die Spur aus
    st = [  # z, halbe Breite, unten, oben, Höhe breiteste Stelle, Verjüngung oben
        (1.46, 0.2, 0.3, 0.42, 0.36, 0.7), (1.38, 0.38, 0.26, 0.52, 0.36, 0.7), (1.2, 0.48, 0.24, 0.6, 0.37, 0.65),
        (0.96, 0.5, 0.23, 0.66, 0.38, 0.6), (0.62, 0.6, 0.22, 0.78, 0.4, 0.55), (0.3, 0.68, 0.22, 0.96, 0.42, 0.5),
        (-0.02, 0.7, 0.22, 1.08, 0.42, 0.46), (-0.32, 0.69, 0.22, 1.1, 0.42, 0.46), (-0.56, 0.64, 0.23, 1.0, 0.43, 0.5),
        (-0.8, 0.57, 0.25, 0.88, 0.44, 0.55), (-1.0, 0.48, 0.28, 0.78, 0.46, 0.6), (-1.13, 0.32, 0.34, 0.66, 0.48, 0.65),
        (-1.2, 0.12, 0.42, 0.56, 0.49, 0.7)]

    def mf(c, j):
        return 'Dekor' if c.y < 0.3 and j >= 0 else 'Lack'
    k.huelle([(z, schnitt(w, yb, yt, ym, n=24, e=2.3, oben=o)) for z, w, yb, yt, ym, o in st], mf, fein=2)
    # runde Fenster und Aufkleber
    aufkleber(k, k, (0, 0.95, 0.42), (1, 0, 0), (0, -0.55, -1), 0.34, 0.2, 'Scheibe', rand='Dekor', e=3.0)
    for s in (-1, 1):
        aufkleber(k, k, (s * 0.45, 0.8, -0.22), (0, 0, 1), (-s, -0.3, 0), 0.26, 0.1, 'Scheibe', rand='Dekor', e=2.6)
        aufkleber(k, k, (s * 0.12, 0.7, 1.0), (1, 0, 0), (0, -1, -0.25), 0.05, 0.4, 'Akzent', e=4, segs=12)  # Haubenstreifen
        aufkleber(k, k, (s * 0.6, 0.36, -0.15), (0, 0, 1), (-s, 0, 0), 0.75, 0.035, 'Gelb', e=4, segs=16)  # Seitenstreifen
    A.seitennummern((0.68, 0.52, -0.2), 0.26)

    # --- Wanne, Rammschutz, Getriebe (gefedert, also Karosse)
    wanne = [(-1.14, 0.15), (0.9, 0.15), (1.32, 0.3), (1.32, 0.37), (0.9, 0.23), (-1.14, 0.23)]
    k.platte(wanne, (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.62, 'Chassis', fase=0.025)
    k.kiste((0, 0.36, 1.42), (0.86, 0.13, 0.12), 'Chassis', fase=0.05)
    for s in (-1, 1):
        k.zylinder((s * 0.26, 0.36, 1.47), (s * 0.26, 0.36, 1.52), 0.055, 'Licht', segs=12, rund=0.012)
        k.zylinder((s * 0.26, 0.36, 1.46), (s * 0.26, 0.36, 1.49), 0.07, 'Chassis', segs=12, deckel=False)
    k.kiste((0, 0.42, -1.12), (0.46, 0.32, 0.22), 'Chassis', fase=0.06)        # Getriebe ragt hinten heraus
    k.zylinder((-0.12, 0.46, -1.2), (-0.12, 0.46, -1.3), 0.09, 'Blau', segs=12, rund=0.02)  # Motor-Endkappe
    # Dämpferhalter (blau eloxiert) an beiden Achsen
    for s in (-1, 1):
        k.platte([(s * 0.2, 0.0), (s * 0.34, 0.0), (s * 0.56, 0.3), (s * 0.56, 0.4), (s * 0.4, 0.4)],
                 (0, 0.3, WZ - 0.16), (1, 0, 0), (0, 1, 0), 0.05, 'Blau', fase=0.015)
        k.platte([(s * 0.18, 0.0), (s * 0.3, 0.0), (s * 0.66, 0.36), (s * 0.66, 0.46), (s * 0.5, 0.46)],
                 (0, 0.48, -WZ - 0.26), (1, 0, 0), (0, 1, 0), 0.05, 'Blau', fase=0.015)
    # Seitenschutz (Nerf-Bars)
    for s in (-1, 1):
        k.platte([(0.36, 0), (-0.42, 0), (-0.34, 0.07), (0.3, 0.07)], (s * 0.72, 0.16, 0), (0, 0, 1), (0, 1, 0), 0.08,
                 'Chassis', fase=0.025)
    # Heckflügel mit Haltern
    fl = [(0.0, 0.0), (0.12, 0.055), (0.42, 0.065), (0.54, 0.025), (0.54, -0.015), (0.1, -0.03)]
    k.platte([(-z, y) for z, y in fl], (0, 1.24, -0.98), (0, 0, 1), (0, 1, 0), 1.56, 'Lack', fase=0.022, segs=3)
    for s in (-1, 1):
        k.platte([(0, 0), (0.62, 0), (0.62, 0.17), (0.1, 0.24)], (s * 0.79, 1.13, -1.54), (0, 0, 1), (0, 1, 0), 0.045,
                 'Dekor', fase=0.018)
        k.platte([(0, 0), (0.12, 0), (0.07, 0.5), (-0.05, 0.5)], (s * 0.3, 0.76, -1.22), (0, 0, 1), (0, 1, 0), 0.05,
                 'Chassis', fase=0.018)
        k.kiste((s * 0.15, 0.5, -1.24), (0.1, 0.06, 0.03), 'Ruecklicht', fase=0.012)
    A.nummer.nummernfeld((0, 1.302, -1.24), 0.4, 0.36, neigung=0.12)

    # --- Fahrwerk (ungefedert): Querlenker, Achsschenkel, Dämpfer, Antriebswellen
    for s in (-1, 1):
        for z, hinten in ((WZ, False), (-WZ, True)):
            xi, xa = 0.28, TX - (0.28 if hinten else 0.24)
            c.platte([(s * xi, z - 0.2), (s * xi, z + 0.2), (s * xa, z + 0.07), (s * xa, z - 0.07)], (0, 0.33, 0),
                     (1, 0, 0), (0, 0, -1), 0.05, 'Chassis', fase=0.015, segs=1)
            c.kiste((s * (xa + 0.03), R, z), (0.08, 0.32, 0.15), 'Blau', fase=0.03, segs=1)
            c.rohr([(s * 0.36, 0.66, z), (s * (xa + 0.01), 0.68, z)], 0.022, 'Alu', n=6)
            if hinten:
                c.zylinder((s * 0.25, R, z), (s * xa, R, z), 0.035, 'Alu', segs=6)
            zt = z + (-0.12 if not hinten else -0.22)
            unten = (s * (xa - 0.1), 0.37, z + (-0.05 if not hinten else -0.09))
            oben = (s * (0.53 if not hinten else 0.6), 0.68 if not hinten else 0.92, zt)
            daempfer(c, unten, oben, 0.045)

    # --- Antenne (Ursprung am Fuß, wackelt im Spiel)
    ax, ay, az = -0.34, 0.92, -0.72
    ant = A.teil('antenne', ursprung=(ax, ay, az), eltern='karosse')
    ant.zylinder((ax, ay - 0.06, az), (ax, ay + 0.08, az), 0.04, 'Chassis', segs=8)
    ant.zylinder((ax, ay + 0.08, az), (ax, ay + 0.95, az), 0.014, 'Chassis', segs=6, r2=0.01)
    ant.kugel((ax, ay + 0.98, az), 0.06, 'Lack', segs=10, ringe=6)
    return A


# ================================================================== 2. Pfeil (Flachmann, Formel-Renner)
def helm(teil, mitte, r, farbe, streifen, blick=(0, 0, 1)):
    """Rennhelm: leicht gestreckte Kuppel, Visier und Streifen als Aufkleber."""
    m = V(mitte)
    teil.kugel(m, r, farbe, segs=14, ringe=9, skala=(0.95, 1.0, 1.12), ziel=True)
    aufkleber(teil, teil, m + V((0, 0.0, r)), (1, 0, 0), (0, 0.1, -1), r * 0.7, r * 0.3, 'Scheibe', rand='Dekor',
              e=3.2, segs=20, abstand=0.004)
    aufkleber(teil, teil, m + V((0, r, -0.1 * r)), (1, 0, 0), (0, -1, 0), r * 0.16, r * 0.95, streifen, e=4,
              segs=16, abstand=0.004)


def baue_pfeil():
    A = Auto('pfeil')
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.444, 0.957, 1.075
    for nm, x, z, b in [('rad_vl', TX, WZ, 0.36), ('rad_vr', -TX, WZ, 0.36), ('rad_hl', TX, -WZ, 0.48), ('rad_hr', -TX, -WZ, 0.48)]:
        rad(A, nm, (x, R, z), R, b, 1 if x > 0 else -1, 'slick', felge='Gold', speichen=6, segs=20)
    # Monocoque: lange, schlanke Nase, die zum Cockpit hin anschwillt
    st = [(1.86, 0.05, 0.2, 0.29, 0.24), (1.76, 0.12, 0.17, 0.35, 0.25), (1.5, 0.18, 0.15, 0.42, 0.27),
          (1.15, 0.23, 0.13, 0.49, 0.29), (0.75, 0.29, 0.12, 0.56, 0.31), (0.4, 0.34, 0.12, 0.6, 0.32),
          (0.0, 0.36, 0.12, 0.6, 0.32), (-0.4, 0.33, 0.12, 0.58, 0.31), (-0.8, 0.26, 0.13, 0.52, 0.3),
          (-1.12, 0.18, 0.16, 0.43, 0.28), (-1.34, 0.1, 0.2, 0.34, 0.27)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=22, e=2.3, oben=0.62)) for z, w, yb, yt, ym in st], fein=2)
    # Motorabdeckung mit Airbox und Haifischflosse
    mot = [(0.06, 0.09, 0.5, 0.74), (-0.16, 0.14, 0.46, 0.88), (-0.55, 0.14, 0.42, 0.84), (-0.95, 0.09, 0.36, 0.66),
           (-1.3, 0.035, 0.3, 0.46)]
    k.huelle([(z, schnitt(w, yb, yt, n=14, e=2.4, oben=0.55)) for z, w, yb, yt in mot],
             lambda c, j: 'Dekor' if j == -2 else 'Lack', fein=2)
    # Seitenkästen mit Unterschnitt
    for s in (-1, 1):
        sk = [(0.52, 0.1, 0.15, 0.33, 0.24), (0.4, 0.19, 0.13, 0.42, 0.3), (0.0, 0.2, 0.12, 0.44, 0.31),
              (-0.45, 0.17, 0.13, 0.4, 0.29), (-0.9, 0.08, 0.16, 0.3, 0.24)]
        k.huelle([(z, schnitt(w, yb, yt, ym, n=16, e=2.6, oben=0.8, unten=0.55, x0=s * 0.5)) for z, w, yb, yt, ym in sk],
                 lambda c, j: 'Dekor' if j == -2 else 'Lack', fein=2)
    # Cockpit-Öffnung, Lufteinlässe und Streifen als Aufkleber
    aufkleber(k, k, (0, 0.6, 0.18), (1, 0, 0), (0, -1, 0), 0.22, 0.34, 'Dekor', e=2.6)
    aufkleber(k, k, (0, 0.6, -0.05), (1, 0, 0), (0, 0.1, -1), 0.1, 0.09, 'Dekor', e=2.4, abstand=0.004)   # Airbox-Hutze
    for s in (-1, 1):
        aufkleber(k, k, (s * 0.5, 0.3, 0.52), (1, 0, 0), (0, 0, -1), 0.13, 0.09, 'Dekor', e=3)       # Kühlereinlass
        aufkleber(k, k, (s * 0.5, 0.44, -0.1), (1, 0, 0), (0, -1, 0), 0.05, 0.36, 'Akzent', e=4)    # Streifen Seitenkasten
        aufkleber(k, k, (s * 0.07, 0.5, 1.15), (1, 0, 0), (0, -1, -0.2), 0.035, 0.55, 'Akzent', e=4)  # Nasenstreifen
    aufkleber(k, k, (0, 0.5, 1.15), (1, 0, 0), (0, -1, -0.2), 0.03, 0.5, 'Gelb', e=4)
    A.seitennummern((0.7, 0.3, -0.15), 0.2)
    # Unterboden
    k.platte([(-0.62, 0.55), (0.62, 0.55), (0.72, -0.85), (0.4, -1.35), (-0.4, -1.35), (-0.72, -0.85)],
             (0, 0.1, 0), (1, 0, 0), (0, 0, -1), 0.04, 'Chassis', fase=0.015)
    # Frontflügel: zwei Elemente, Endplatten
    prof = [(0.0, 0.0), (0.05, 0.035), (0.24, 0.045), (0.3, 0.07), (0.3, 0.035), (0.04, -0.015)]
    k.platte(prof, (0, 0.1, 1.58), (0, 0, 1), (0, 1, 0), 2.0, 'Dekor', fase=0.012, segs=2)
    k.platte([(0.0, 0.07), (0.16, 0.09), (0.28, 0.12), (0.28, 0.15), (0.0, 0.11)], (0, 0.1, 1.58), (0, 0, 1),
             (0, 1, 0), 1.64, 'Lack', fase=0.012)
    for s in (-1, 1):
        k.platte([(1.55, 0.05), (1.9, 0.05), (1.9, 0.26), (1.6, 0.32)], (s * 1.01, 0, 0), (0, 0, 1), (0, 1, 0), 0.04,
                 'Lack', fase=0.016)
        k.platte([(0, 0), (0.12, 0), (0.12, 0.1), (0, 0.06)], (s * 0.09, 0.13, 1.66), (0, 0, 1), (0, 1, 0), 0.03, 'Dekor')
    # Heckflügel (Hauptblatt + Klappe), Endplatten, Mittelhalter
    k.platte([(-z, y) for z, y in [(0, 0), (0.06, 0.05), (0.26, 0.06), (0.32, 0.03), (0.32, 0.0), (0.05, -0.02)]],
             (0, 0.92, -1.24), (0, 0, 1), (0, 1, 0), 1.44, 'Lack', fase=0.014, segs=2)
    k.platte([(-z, y) for z, y in [(0, 0), (0.04, 0.045), (0.15, 0.055), (0.19, 0.03), (0.19, 0.0), (0.03, -0.02)]],
             (0, 1.05, -1.46), (0, 0, 1), (0, 1, 0), 1.44, 'Akzent', fase=0.012)
    for s in (-1, 1):
        k.platte([(-1.18, 0.0), (-1.66, 0.0), (-1.66, 0.42), (-1.26, 0.36)], (s * 0.74, 0.76, 0), (0, 0, 1), (0, 1, 0),
                 0.04, 'Dekor', fase=0.016)
    k.platte([(-1.24, 0.3), (-1.48, 0.3), (-1.44, 0.93), (-1.3, 0.93)], (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.05, 'Chassis',
             fase=0.015)
    A.nummer.nummernfeld((0, 0.99, -1.36), 0.34, 0.19, neigung=-0.06)
    # Getriebe, Auspuff, Regenlicht
    k.kiste((0, 0.3, -1.26), (0.3, 0.24, 0.36), 'Chassis', fase=0.05)
    k.zylinder((0, 0.46, -1.34), (0, 0.48, -1.56), 0.05, 'Alu', segs=10, deckel=False)
    k.kiste((0, 0.24, -1.46), (0.14, 0.06, 0.04), 'Ruecklicht', fase=0.012)
    # Fahrer: Helm mit Visier, Halo
    helm(k, (0, 0.7, 0.06), 0.165, 'Gelb', 'Lack')  # gelber Helm mit Streifen in Lackfarbe
    k.rohr([(0.27, 0.56, -0.2), (0.27, 0.78, 0.04), (0.18, 0.84, 0.24), (0, 0.85, 0.31), (-0.18, 0.84, 0.24),
            (-0.27, 0.78, 0.04), (-0.27, 0.56, -0.2)], 0.028, 'Dekor', n=8)
    k.rohr([(0, 0.85, 0.31), (0, 0.6, 0.48)], 0.03, 'Dekor', n=8)
    # Innenliegende Dämpfer auf Nase und Getriebe
    for s in (-1, 1):
        daempfer(k, (s * 0.06, 0.57, 0.72), (s * 0.2, 0.5, 1.08), 0.034, segs=6)
        daempfer(k, (s * 0.08, 0.47, -0.92), (s * 0.28, 0.42, -1.2), 0.034, segs=6)
    # Fahrwerk: Doppelquerlenker, Radträger, Antriebswellen
    for s in (-1, 1):
        for z, h in ((WZ, 0), (-WZ, 1)):
            xa = TX - (0.21 if not h else 0.26)
            for y_i, y_a in ((0.22, 0.28), (0.42, 0.6)):
                c.rohr([(s * 0.18, y_i, z - 0.2), (s * xa, y_a, z), (s * 0.18, y_i, z + 0.2)], 0.022, 'Chassis', n=6)
            c.kiste((s * (xa + 0.03), R, z), (0.07, 0.42, 0.13), 'Gold', fase=0.025)
            if h:
                c.zylinder((s * 0.15, R, z), (s * xa, R, z), 0.035, 'Alu', segs=6)
    ant = A.teil('antenne', ursprung=(-0.5, 0.44, -0.62), eltern='karosse')
    ant.zylinder((-0.5, 0.4, -0.62), (-0.5, 1.3, -0.62), 0.012, 'Chassis', segs=6, r2=0.009)
    ant.kugel((-0.5, 1.33, -0.62), 0.05, 'Lack', segs=10, ringe=6)
    return A


# ================================================================== 3. Kart „Wiesel“
def baue_kart():
    A = Auto('kart')
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.423, 0.975, 0.792
    for nm, x, z, b in [('rad_vl', TX, WZ, 0.32), ('rad_vr', -TX, WZ, 0.32), ('rad_hl', TX, -WZ, 0.46), ('rad_hr', -TX, -WZ, 0.46)]:
        rad(A, nm, (x, R, z), R, b, 1 if x > 0 else -1, 'slick', felge='Alu', speichen=6, segs=20)
    # Rohrrahmen
    y0 = 0.16
    k.rohr([(0.3, y0, 1.12), (0.55, y0, 0.88), (0.52, y0, -0.72), (0.36, y0, -0.98), (-0.36, y0, -0.98),
            (-0.52, y0, -0.72), (-0.55, y0, 0.88), (-0.3, y0, 1.12), (0.3, y0, 1.12)], 0.035, 'Chrom', n=8, deckel=False)
    for z in (0.5, -0.55):
        k.rohr([(0.53, y0, z), (-0.53, y0, z)], 0.03, 'Chrom', n=8)
    k.platte([(-0.4, 0.45), (0.4, 0.45), (0.42, -0.7), (-0.42, -0.7)], (0, 0.12, 0), (1, 0, 0), (0, 0, -1), 0.03, 'Chassis')
    # Frontspoiler: weich gerundet
    fs = [(1.5, 0.52, 0.1, 0.24, 0.16), (1.44, 0.76, 0.08, 0.32, 0.18), (1.28, 0.82, 0.08, 0.35, 0.18),
          (1.1, 0.78, 0.09, 0.32, 0.18), (1.0, 0.62, 0.11, 0.27, 0.17)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=24, e=2.5, oben=0.85)) for z, w, yb, yt, ym in fs], fein=3)
    nase = [(1.14, 0.2, 0.14, 0.3, 0.2), (0.92, 0.3, 0.14, 0.48, 0.24), (0.62, 0.34, 0.14, 0.6, 0.26),
            (0.42, 0.34, 0.14, 0.64, 0.26), (0.3, 0.3, 0.16, 0.62, 0.27)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=20, e=2.4, oben=0.7)) for z, w, yb, yt, ym in nase], fein=2)
    for s in (-1, 1):
        aufkleber(k, k, (s * 0.42, 0.36, 1.3), (0, 0, 1), (0, -1, 0), 0.07, 0.24, 'Akzent', e=4)
    aufkleber(k, k, (0, 0.5, 0.86), (1, 0, 0), (0, -1, -0.5), 0.05, 0.3, 'Gelb', e=4)
    A.nummer.nummernfeld((0, 0.612, 0.6), 0.3, 0.22, neigung=0.32)
    # Seitenkästen
    for s in (-1, 1):
        sk = [(0.44, 0.06, 0.1, 0.24, 0.15), (0.32, 0.14, 0.08, 0.33, 0.16), (-0.32, 0.14, 0.08, 0.33, 0.16),
              (-0.44, 0.06, 0.1, 0.24, 0.15)]
        k.huelle([(z, schnitt(w, yb, yt, ym, n=16, e=2.8, x0=s * 0.66)) for z, w, yb, yt, ym in sk], fein=2)
        aufkleber(k, k, (s * 0.66, 0.33, 0.0), (0, 0, 1), (0, -1, 0), 0.32, 0.035, 'Akzent', e=4)
    A.seitennummern((0.8, 0.2, 0.0), 0.16)
    # Heckstoßstange mit Rücklichtern
    hs = [(-1.24, 0.78, 0.1, 0.3, 0.18), (-1.32, 0.86, 0.1, 0.34, 0.2), (-1.44, 0.8, 0.12, 0.32, 0.2)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=20, e=2.8, oben=0.9)) for z, w, yb, yt, ym in hs], fein=2)
    for s in (-1, 1):
        k.rohr([(s * 0.36, y0, -0.98), (s * 0.5, 0.2, -1.26)], 0.03, 'Chrom', n=6)
        k.kiste((s * 0.5, 0.24, -1.45), (0.2, 0.08, 0.04), 'Ruecklicht', fase=0.015)
    # Sitzschale
    sitz = [(-0.02, 0.24, 0.14, 0.42, 0.25), (-0.25, 0.28, 0.12, 0.7, 0.3), (-0.5, 0.26, 0.2, 0.9, 0.4),
            (-0.6, 0.2, 0.3, 0.86, 0.5)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=14, e=2.4)) for z, w, yb, yt, ym in sitz], lambda c, j: 'Dekor', fein=1, ziel=False)
    # Motor rechts neben dem Sitz, Auspuff, Kettenschutz
    k.kiste((-0.56, 0.34, -0.55), (0.28, 0.3, 0.3), 'Alu', fase=0.04)
    for i in range(4):
        k.kiste((-0.56, 0.52 + i * 0.05, -0.55), (0.3 - i * 0.03, 0.025, 0.32 - i * 0.03), 'Alu', fase=0.008, segs=1)
    k.rohr([(-0.42, 0.38, -0.55), (-0.3, 0.4, -0.75), (-0.32, 0.38, -1.0), (-0.3, 0.3, -1.22)], 0.045, 'Alu', n=8)
    k.kiste((-0.62, 0.3, -0.7), (0.06, 0.16, 0.3), 'Chassis', fase=0.03)
    # Lenkrad und Lenksäule
    lr = [V((0, 0.74, 0.38)) + V((math.cos(a) * 0.17, math.sin(a) * 0.17 * 0.82, -math.sin(a) * 0.17 * 0.57))
          for a in [2 * PI * i / 12 for i in range(13)]]
    k.rohr(lr, 0.025, 'Dekor', n=6, deckel=False)
    k.rohr([(0, 0.74, 0.38), (0, 0.32, 0.86)], 0.022, 'Alu', n=6)
    # Fahrer: Anzug, Arme, Beine, großer Helm in Lackfarbe
    k.kugel((0, 0.66, -0.3), 0.22, 'Anzug', segs=12, ringe=8, skala=(1.15, 1.45, 0.85))
    k.kugel((0, 0.87, -0.25), 0.06, 'Anzug', segs=8, ringe=4)
    k.kugel((0, 1.12, -0.24), 0.27, 'Lack', segs=16, ringe=11, ziel=True)
    k.kugel((0, 1.1, -0.06), 0.21, 'Scheibe', segs=12, ringe=7, skala=(1.0, 0.48, 0.5))
    aufkleber(k, k, (0, 1.39, -0.24), (1, 0, 0), (0, -1, 0), 0.05, 0.26, 'Akzent', e=4, abstand=0.004)
    for s in (-1, 1):
        k.rohr([(s * 0.24, 0.85, -0.28), (s * 0.3, 0.66, -0.02), (s * 0.15, 0.74, 0.32)], 0.068, 'Anzug', n=8)
        k.kugel((s * 0.15, 0.74, 0.34), 0.07, 'Dekor', segs=8, ringe=5)
        k.rohr([(s * 0.12, 0.36, -0.15), (s * 0.18, 0.56, 0.24), (s * 0.14, 0.32, 0.66)], 0.085, 'Anzug', n=8)
    # Fahrwerk: Achsschenkel vorn, Hinterachse mit Bremsscheibe und Kettenrad
    for s in (-1, 1):
        c.rohr([(s * 0.55, 0.2, WZ), (s * 0.7, 0.3, WZ), (s * (TX - 0.19), R, WZ)], 0.03, 'Chrom', n=6)
        c.kiste((s * (TX - 0.18), R, WZ), (0.06, 0.24, 0.1), 'Blau', fase=0.02)
    c.zylinder((-TX + 0.2, R, -WZ), (TX - 0.2, R, -WZ), 0.04, 'Alu', segs=8)
    c.zylinder((0.25, R, -WZ), (0.28, R, -WZ), 0.2, 'Alu', segs=16)
    c.zylinder((-0.6, R, -WZ), (-0.63, R, -WZ), 0.17, 'Chassis', segs=16)
    ant = A.teil('antenne', ursprung=(0.5, 0.34, -1.3), eltern='karosse')
    ant.zylinder((0.5, 0.3, -1.3), (0.5, 1.3, -1.3), 0.012, 'Chassis', segs=6, r2=0.009)
    ant.kugel((0.5, 1.33, -1.3), 0.05, 'Lack', segs=10, ringe=6)
    return A


# ================================================================== 4. Schlitten (Drifter)
def baue_schlitten():
    A = Auto('schlitten')
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.487, 1.012, 1.018
    for nm, x, z in [('rad_vl', TX, WZ), ('rad_vr', -TX, WZ), ('rad_hl', TX, -WZ), ('rad_hr', -TX, -WZ)]:
        rad(A, nm, (x, R, z), R, 0.44, 1 if x > 0 else -1, 'slick', felge='Bronze', speichen=6, segs=20)
    RA = R + 0.06
    zs = [1.66, 1.62, 1.56, 1.5, 1.42, 1.32, 1.18, 1.02, 0.86, 0.72, 0.58, 0.42, 0.2, 0.0, -0.2, -0.42, -0.58,
          -0.72, -0.86, -1.02, -1.18, -1.32, -1.42, -1.52, -1.6, -1.64]
    sch = []
    for z in zs:
        yb = radkasten(z, (WZ, -WZ), RA, R, 0.18)
        d = min(abs(z - WZ), abs(z + WZ))
        w = 1.08 + 0.22 * max(0.0, math.cos(min(d / 0.75, 1) * PI / 2)) ** 0.8   # breite, runde Kotflügel
        if z > 1.45:
            w *= 1 - (z - 1.45) * 1.25
        if z < -1.42:
            w *= 1 - (-1.42 - z) * 1.1
        yt = 0.9 + 0.1 * max(0.0, math.cos(min(d / 0.75, 1) * PI / 2))            # Kotflügel wölben sich hoch
        if z > 1.2:
            yt -= (z - 1.2) ** 1.5 * 0.9
        if z < -1.3:
            yt -= (-1.3 - z) * 0.5
        ym = max(0.52, yb + 0.03)
        sch.append((z, schnitt(w, yb, yt, ym, n=26, e=2.7, oben=0.84, unten=0.97)))
    k.huelle(sch, lambda c, j: 'Dekor' if c.y < 0.3 and j >= 0 else 'Lack', fein=1)
    # Kabine: niedrig, rund
    kab = [(0.72, 0.74, 0.93), (0.5, 0.8, 1.18), (0.16, 0.82, 1.35), (-0.4, 0.82, 1.36), (-0.82, 0.8, 1.18),
           (-1.12, 0.74, 0.93)]
    k.huelle([(z, kabinen_schnitt(wb, 0.7, 0.88, d, e=2.4)) for z, wb, d in kab], fein=2)
    # Fenster
    aufkleber(k, k, (0, 1.14, 0.42), (1, 0, 0), (0, -0.7, -1), 0.6, 0.24, 'Scheibe', rand='Dekor', e=3.4)
    aufkleber(k, k, (0, 1.14, -0.95), (1, 0, 0), (0, -0.8, 1), 0.56, 0.18, 'Scheibe', rand='Dekor', e=3.4)
    for s in (-1, 1):
        aufkleber(k, k, (s * 0.8, 1.12, -0.15), (0, 0, 1), (-s, -0.25, 0), 0.5, 0.13, 'Scheibe', rand='Dekor', e=3.0)
        # Rennstreifen auf Haube, Dach und Kofferraum
        aufkleber(k, k, (s * 0.2, 0.9, 1.2), (1, 0, 0), (0, -1, -0.12), 0.09, 0.3, 'Akzent', e=5)
        aufkleber(k, k, (s * 0.2, 1.4, -0.12), (1, 0, 0), (0, -1, 0), 0.09, 0.25, 'Akzent', e=5)
        aufkleber(k, k, (s * 0.2, 0.9, -1.34), (1, 0, 0), (0, -1, 0.15), 0.09, 0.2, 'Akzent', e=5)
        # Seitenaufkleber (gelber Schwung) und Nummernkreis-Grund
        aufkleber(k, k, (s * 1.2, 0.5, 0.0), (0, 0, 1), (-s, 0, 0), 0.4, 0.05, 'Gelb', e=4, segs=16)
    A.seitennummern((1.15, 0.7, 0.0), 0.3)
    # Front: schmale Lichtschlitze an den Kotflügelkanten (bewusst keine runden „Augen“)
    for s in (-1, 1):
        aufkleber(k, k, (s * 0.7, 0.72, 1.56), (1, 0, 0), (0, -0.45, -1), 0.24, 0.035, 'Licht', e=4, segs=16)
        aufkleber(k, k, (s * 0.66, 0.7, -1.6), (1, 0, 0), (0, -0.2, 1), 0.3, 0.04, 'Ruecklicht', e=4, segs=16)
    aufkleber(k, k, (0, 0.27, 1.6), (1, 0, 0), (0, 0, -1), 0.95, 0.045, 'Dekor', e=4, segs=20)   # Frontlippe
    k.platte([(-1.05, 1.42), (1.05, 1.42), (0.95, 1.76), (-0.95, 1.76)], (0, 0.19, 0), (1, 0, 0), (0, 0, -1), 0.05,
             'Dekor', fase=0.02)
    for s in (-1, 1):
        k.platte([(-1.42, 0.18), (-1.72, 0.18), (-1.72, 0.34)], (s * 0.3, 0, 0), (0, 0, 1), (0, 1, 0), 0.04, 'Dekor',
                 fase=0.01, segs=1)
    k.zylinder((-0.6, 0.32, -1.5), (-0.62, 0.3, -1.76), 0.085, 'Alu', segs=12, deckel=False)
    k.zylinder((-0.62, 0.3, -1.74), (-0.62, 0.3, -1.76), 0.06, 'Dekor', segs=12)
    # GT-Flügel auf Schwanenhals-Haltern
    fl = [(0, 0), (0.08, 0.07), (0.38, 0.08), (0.52, 0.03), (0.52, 0.0), (0.06, -0.03)]
    k.platte([(-z, y) for z, y in fl], (0, 1.46, -1.16), (0, 0, 1), (0, 1, 0), 2.16, 'Lack', fase=0.022, segs=3)
    for s in (-1, 1):
        k.platte([(-1.08, -0.12), (-1.78, -0.12), (-1.78, 0.2), (-1.12, 0.18)], (s * 1.1, 1.46, 0), (0, 0, 1), (0, 1, 0),
                 0.045, 'Dekor', fase=0.018)
        k.platte([(-1.28, 0.84), (-1.4, 0.84), (-1.48, 1.48), (-1.36, 1.48)], (s * 0.5, 0, 0), (0, 0, 1), (0, 1, 0), 0.05,
                 'Chassis', fase=0.015)
    A.nummer.nummernfeld((0, 1.545, -1.4), 0.42, 0.34, neigung=-0.05)
    # Fahrwerk unter den Kotflügeln
    for s in (-1, 1):
        for z in (WZ, -WZ):
            c.platte([(s * 0.3, z - 0.2), (s * 0.3, z + 0.2), (s * (TX - 0.26), z + 0.07), (s * (TX - 0.26), z - 0.07)],
                     (0, 0.3, 0), (1, 0, 0), (0, 0, -1), 0.05, 'Chassis', fase=0.012)
            c.kiste((s * (TX - 0.22), R, z), (0.08, 0.3, 0.14), 'Blau', fase=0.025)
            daempfer(c, (s * (TX - 0.34), 0.33, z - 0.08), (s * 0.5, 0.72, z - 0.14), 0.04)
    ant = A.teil('antenne', ursprung=(0.55, 0.9, -1.24), eltern='karosse')
    ant.zylinder((0.55, 0.86, -1.24), (0.55, 1.85, -1.24), 0.013, 'Chassis', segs=6, r2=0.009)
    ant.kugel((0.55, 1.88, -1.24), 0.055, 'Gelb', segs=10, ringe=6)
    return A


# ================================================================== 5. Brocken (Monstertruck)
def baue_brummer():
    A = Auto('brummer')
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.767, 1.104, 0.943
    for nm, x, z in [('rad_vl', TX, WZ), ('rad_vr', -TX, WZ), ('rad_hl', TX, -WZ), ('rad_hr', -TX, -WZ)]:
        rad(A, nm, (x, R, z), R, 0.62, 1 if x > 0 else -1, 'monster', felge='Chrom', speichen=6, segs=16)
    # Leiterrahmen, Rammbügel
    for s in (-1, 1):
        k.kiste((s * 0.34, 0.98, 0.0), (0.1, 0.16, 2.8), 'Chassis', fase=0.03, segs=2)
    for z in (1.2, 0.4, -0.5, -1.2):
        k.kiste((0, 0.98, z), (0.62, 0.1, 0.1), 'Chassis', fase=0.02, segs=1)
    k.rohr([(0.55, 0.95, 1.4), (0.6, 1.0, 1.66), (0.3, 1.0, 1.75), (-0.3, 1.0, 1.75), (-0.6, 1.0, 1.66),
            (-0.55, 0.95, 1.4)], 0.05, 'Chrom', n=10)
    for s in (-1, 1):
        k.rohr([(s * 0.5, 1.22, 1.66), (s * 0.5, 0.98, 1.72)], 0.04, 'Chrom', n=8)
    k.rohr([(0.55, 0.98, -1.4), (0.6, 1.02, -1.64), (-0.6, 1.02, -1.64), (-0.55, 0.98, -1.4)], 0.05, 'Chrom', n=10)
    # Karosserie (Pick-up)
    st = [(1.6, 0.66, 1.2, 1.46, 1.32), (1.5, 0.76, 1.13, 1.6, 1.35), (1.1, 0.8, 1.1, 1.67, 1.37),
          (0.5, 0.8, 1.1, 1.69, 1.38), (-0.4, 0.8, 1.1, 1.69, 1.38), (-1.36, 0.8, 1.1, 1.67, 1.38),
          (-1.5, 0.72, 1.14, 1.6, 1.36)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=24, e=3.2, oben=0.92, unten=0.96)) for z, w, yb, yt, ym in st],
             lambda c, j: 'Dekor' if c.y < 1.17 and j >= 0 else 'Lack', fein=2)
    for s in (-1, 1):
        k.kiste((s * 0.72, 1.73, -0.95), (0.09, 0.11, 1.05), 'Lack', fase=0.035)
    k.kiste((0, 1.73, -1.44), (1.53, 0.11, 0.09), 'Lack', fase=0.035)
    aufkleber(k, k, (0, 1.8, -0.95), (1, 0, 0), (0, -1, 0), 0.6, 0.45, 'Dekor', e=4)   # Ladefläche
    # Kabine
    kab = [(0.64, 0.72, 1.72), (0.44, 0.74, 2.0), (0.22, 0.74, 2.14), (-0.3, 0.74, 2.15), (-0.46, 0.74, 1.98),
           (-0.5, 0.72, 1.72)]
    k.huelle([(z, kabinen_schnitt(wb, 1.5, 1.68, d, e=3.0)) for z, wb, d in kab], fein=2)
    aufkleber(k, k, (0, 1.9, 0.46), (1, 0, 0), (0, -0.55, -1), 0.56, 0.16, 'Scheibe', rand='Dekor', e=3.4)
    aufkleber(k, k, (0, 1.88, -0.5), (1, 0, 0), (0, -0.2, 1), 0.52, 0.15, 'Scheibe', rand='Dekor', e=3.4)
    for s in (-1, 1):
        aufkleber(k, k, (s * 0.72, 1.9, 0.02), (0, 0, 1), (-s, -0.1, 0), 0.32, 0.16, 'Scheibe', rand='Dekor', e=3.0)
        aufkleber(k, k, (s * 0.8, 1.32, 0.05), (0, 0, 1), (-s, 0, 0), 1.35, 0.05, 'Gelb', e=3.0)       # Zierstreifen
        aufkleber(k, k, (s * 0.8, 1.22, 0.05), (0, 0, 1), (-s, 0, 0), 1.3, 0.025, 'Akzent', e=3.0)
    A.seitennummern((0.82, 1.5, 0.05), 0.26)
    # Kühlergrill, eckige Scheinwerfer, Lichtbalken
    k.kiste((0, 1.36, 1.6), (0.9, 0.24, 0.06), 'Dekor', fase=0.025)
    for i in range(3):
        k.kiste((0, 1.29 + i * 0.07, 1.63), (0.84, 0.025, 0.03), 'Chrom', fase=0.008, segs=1)
    for s in (-1, 1):
        k.kiste((s * 0.56, 1.42, 1.59), (0.2, 0.12, 0.06), 'Licht', fase=0.025)
        k.kiste((s * 0.62, 1.4, -1.53), (0.14, 0.16, 0.05), 'Ruecklicht', fase=0.02)
    k.kiste((0, 2.22, 0.2), (1.1, 0.1, 0.12), 'Dekor', fase=0.035)
    for i in range(4):
        k.zylinder((-0.39 + i * 0.26, 2.22, 0.26), (-0.39 + i * 0.26, 2.22, 0.29), 0.045, 'Licht', segs=10)
    for s in (-1, 1):
        k.kiste((s * 0.45, 2.17, 0.15), (0.05, 0.08, 0.06), 'Chassis', segs=1)
    # Überrollbügel und Auspuffrohre
    k.rohr([(0.68, 1.74, -0.72), (0.62, 2.1, -0.74), (-0.62, 2.1, -0.74), (-0.68, 1.74, -0.72)], 0.045, 'Chrom', n=10)
    for s in (-1, 1):
        k.rohr([(s * 0.42, 1.72, -0.6), (s * 0.42, 2.26, -0.6)], 0.05, 'Chrom', n=10)
    A.nummer.nummernfeld((0, 1.705, 1.0), 0.46, 0.4, neigung=0.04)
    # Fahrwerk: Starrachsen mit Differential, Längslenker, je Rad ein dicker Dämpfer
    for z in (WZ, -WZ):
        c.zylinder((-TX + 0.3, R, z), (TX - 0.3, R, z), 0.07, 'Alu', segs=10)
        c.kugel((0.08, R, z), 0.19, 'Alu', segs=10, ringe=7, skala=(0.9, 1, 1))
        d = -0.55 if z > 0 else 0.55
        for s in (-1, 1):
            c.rohr([(s * 0.42, R, z), (s * 0.34, 0.92, z + d)], 0.035, 'Chassis', n=6)
            c.kiste((s * (TX - 0.32), R, z), (0.1, 0.24, 0.24), 'Blau', fase=0.03)
            dz = -0.16 if z > 0 else 0.16
            daempfer(c, (s * 0.62, R + 0.05, z + dz), (s * 0.42, 1.08, z + dz * 1.8), 0.06)
    ant = A.teil('antenne', ursprung=(0.6, 1.79, -1.3), eltern='karosse')
    ant.zylinder((0.6, 1.75, -1.3), (0.6, 2.7, -1.3), 0.014, 'Chassis', segs=6, r2=0.01)
    ant.kugel((0.6, 2.73, -1.3), 0.06, 'Gelb', segs=10, ringe=6)
    return A


BAUPLAENE = {'buggy': baue_buggy, 'pfeil': baue_pfeil, 'kart': baue_kart, 'schlitten': baue_schlitten,
             'brummer': baue_brummer}


# ------------------------------------------------------------------ Blender-Objekte, Export
SPIEL_ZU_BLENDER = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))


def erzeuge(auto, lack):
    """Alle Teile als Blender-Objekte anlegen. Gibt das Wurzel-Objekt zurück."""
    wurzel = bpy.data.objects.new(auto.id, None)
    bpy.context.scene.collection.objects.link(wurzel)
    objs = {}
    for t in auto.teile:
        if not t.bm.faces:
            continue
        for v in t.bm.verts:
            v.co = SPIEL_ZU_BLENDER @ (v.co - t.ursprung)
        bmesh.ops.remove_doubles(t.bm, verts=t.bm.verts, dist=1e-5)
        me = bpy.data.meshes.new(t.name)
        t.bm.normal_update()
        t.bm.to_mesh(me)
        t.bm.free()
        for m in t.mats:
            me.materials.append(material(m))
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(t.kante))
        ob = bpy.data.objects.new(t.name, me)
        bpy.context.scene.collection.objects.link(ob)
        if not t.name.startswith('nummer'):
            wn = ob.modifiers.new('Gewichtete Normalen', 'WEIGHTED_NORMAL')
            wn.keep_sharp = True
            wn.weight = 50
        objs[t.name] = (ob, t)
    for name, (ob, t) in objs.items():
        ob.parent = objs[t.eltern][0] if t.eltern else wurzel
        ob.location = SPIEL_ZU_BLENDER @ t.ursprung - (SPIEL_ZU_BLENDER @ objs[t.eltern][1].ursprung if t.eltern else V())
    bpy.data.materials['Lack'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*srgb(lack), 1)
    return wurzel


def exportiere(wurzel, pfad):
    bpy.ops.object.select_all(action='DESELECT')
    for o in [wurzel] + list(wurzel.children_recursive):
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=pfad, export_format='GLB', use_selection=True, export_apply=True,
                              export_yup=True, export_texcoords=True, export_normals=True,
                              export_materials='EXPORT', export_extras=False, export_animations=False)


def glb_statistik(pfad):
    """Dreiecke direkt aus dem GLB zählen."""
    with open(pfad, 'rb') as f:
        daten = f.read()
    laenge = struct.unpack_from('<I', daten, 12)[0]
    js = json.loads(daten[20:20 + laenge])
    dreiecke = sum(js['accessors'][p['indices']]['count'] // 3 for m in js['meshes'] for p in m['primitives'])
    return dreiecke, len(daten) / 1024


# ------------------------------------------------------------------ Bühne und Render
def buehne(aufl, samples):
    """Warmes Studio: großer Boden, weiches Hauptlicht, Randlicht, Aufhellung, Softbox von oben.
    Lichter werden später mit stelle_licht() passend zur Kamera gedreht."""
    sc = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0))
    boden = bpy.context.object
    m = bpy.data.materials.new('Boden')
    m.use_nodes = True
    bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = (*srgb('#d9bfa0'), 1)
    bs.inputs['Roughness'].default_value = 0.5
    boden.data.materials.append(m)
    w = bpy.data.worlds.new('Welt')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*srgb('#f3d9bd'), 1)
    bg.inputs['Strength'].default_value = 0.5
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.render.resolution_x, sc.render.resolution_y = aufl
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    lichter = []
    for typ, pos, energie, groesse, farbe in [
            ('AREA', (6.5, -5.5, 7.5), 2200, 7, '#ffd9ae'),     # warmes Hauptlicht (Fenster am Nachmittag)
            ('AREA', (-7, -3.5, 3.5), 420, 7, '#cfe0ff'),       # kühles Aufhelllicht
            ('AREA', (-3, 7.5, 4.5), 1600, 4, '#ffc890'),       # Randlicht von hinten
            ('AREA', (0, 0, 9), 500, 10, '#fff1e0')]:           # große Softbox von oben (Spiegelung im Lack)
        bpy.ops.object.light_add(type=typ, location=pos)
        l = bpy.context.object
        l.data.energy = energie
        l.data.color = srgb(farbe)
        l.data.size = groesse
        lichter.append((l, V(pos)))
    bpy.ops.object.camera_add()
    sc.camera = bpy.context.object
    return lichter


def stelle_licht(lichter, ziel, hinten):
    """Lichter und Kamera-Ansicht: bei der Heckansicht wird das Lichtset um 180° gedreht."""
    for l, pos in lichter:
        p = V((-pos.x, -pos.y, pos.z)) if hinten else pos
        l.location = p + V((ziel.x, ziel.y, 0))
        l.rotation_euler = (ziel - l.location).to_track_quat('-Z', 'Y').to_euler()


def kamera_fuer(wurzeln, richtung, faktor=0.8, linse=55):
    """Kamera so weit zurück, dass alle Objekte ins Bild passen."""
    bpy.context.view_layer.update()
    pts = []
    for w in wurzeln:
        for o in w.children_recursive:
            if o.type == 'MESH':
                pts += [o.matrix_world @ V(b) for b in o.bound_box]
    lo = V((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = V((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    mitte = (lo + hi) / 2
    radius = (hi - lo).length / 2
    ziel = mitte - V((0, 0, radius * 0.08))
    cam = bpy.context.scene.camera
    cam.data.lens = linse
    cam.location = ziel + V(richtung).normalized() * radius * faktor / math.sin(math.atan(12 / linse))
    cam.rotation_euler = (ziel - cam.location).to_track_quat('-Z', 'Y').to_euler()
    return ziel


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def baue_und_render(id, probe=False, render=True):
    leeren()
    auto = BAUPLAENE[id]()
    wurzel = erzeuge(auto, LACK[id])
    pfad = os.path.join(HIER, f'{id}.glb')
    exportiere(wurzel, pfad)
    dr, kb = glb_statistik(pfad)
    print(f'### {id}: {dr} Dreiecke, {kb:.0f} KB')
    if render:
        lichter = buehne((640, 420) if probe else (1200, 800), 20 if probe else 72)
        for name, richtung, hinten in ((id, (4.3, -5.3, 3.0), False), (f'{id}-hinten', (-4.6, 5.0, 3.3), True)):
            ziel = kamera_fuer([wurzel], richtung)
            stelle_licht(lichter, ziel, hinten)
            bpy.context.scene.render.filepath = os.path.join(HIER, f'probe_{name}.png' if probe else f'{name}.png')
            bpy.ops.render.render(write_still=True)
    return dr, kb


AUFSTELLUNG = ['pfeil', 'kart', 'buggy', 'schlitten', 'brummer']


def aufstellung(probe=False):
    """Gruppenbild: die exportierten GLB nebeneinander, jedes in seiner Lackfarbe."""
    leeren()
    for i, id in enumerate(AUFSTELLUNG):
        vorher = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(HIER, f'{id}.glb'))
        neu = [o for o in bpy.data.objects if o not in vorher]
        for o in neu:
            for slot in getattr(o, 'material_slots', []):
                m = slot.material
                if m and m.name.startswith('Lack'):
                    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*srgb(LACK[id]), 1)
        w = [o for o in neu if o.parent is None][0]
        w.location = ((i - 2) * 3.4 - 0.25, 0, 0)
        w.rotation_mode = 'XYZ'
        w.rotation_euler = (0, 0, math.radians(32))
    lichter = buehne((900, 350) if probe else (1800, 700), 20 if probe else 64)
    ziel = V((0, 1.3, 0.75))
    stelle_licht(lichter, V((0, 0, 0.75)), False)
    cam = bpy.context.scene.camera
    cam.location = (0, -17.0, 5.6)
    cam.data.lens = 35
    cam.rotation_euler = (ziel - cam.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.render.filepath = os.path.join(HIER, 'probe_aufstellung.png' if probe else 'aufstellung.png')
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    args = sys.argv[1:]
    probe = '--probe' in args
    ohne = '--ohne-render' in args
    ids = [a for a in args if not a.startswith('--')]
    if '--aufstellung' in args:
        aufstellung(probe)
        sys.exit()
    for i in ids or list(BAUPLAENE):
        baue_und_render(i, probe=probe, render=not ohne)
    if not ids and not ohne:
        aufstellung(probe)
    for i in ids or list(BAUPLAENE):
        dr, kb = glb_statistik(os.path.join(HIER, f'{i}.glb'))
        print(f'{i:10s} {dr:5d} Dreiecke {kb:6.0f} KB')
