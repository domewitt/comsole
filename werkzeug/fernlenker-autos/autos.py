# -*- coding: utf-8 -*-
"""
Fernlenker 3.0 – die fünf Fahrzeuge, komplett per Python in Blender gebaut.

Stil: Mitte zwischen liebenswertem Spielzeug-Look und echter RC-Technik:
runde, satte Formen aus glänzendem Kunststoff, dazu glaubwürdige Technik
(Chassis, Querlenker, Dämpfer mit Federn, Felgen mit Schrauben, Antenne,
Flügelhalter, Motor). Keine Gesichter.

Aufruf (Blender als Python-Modul):
    python autos.py                 # alle fünf bauen, exportieren, rendern + Aufstellung
    python autos.py buggy kart      # nur diese Autos
    python autos.py --probe buggy   # kleiner, schneller Probe-Render (probe_<id>.png)
    python autos.py --ohne-render   # nur GLB exportieren
    python autos.py --aufstellung   # nur das Gruppenbild aus den vorhandenen GLB

Koordinaten: Alle Maße werden in SPIELKOORDINATEN angegeben (wie three.js):
    x = Seite (+x = links aus Fahrersicht), y = oben, z = vorne (+z = Fahrtrichtung).
Beim Anlegen der Blender-Meshes wird nach Blender umgerechnet (x, -z, y); der
glTF-Export macht daraus wieder genau x, y, z. Im Spiel zeigt die Schnauze also
nach +z, wie beim bisherigen Modell in auto.js. Boden ist y = 0.
Die Größe ist bereits die Endgröße im Spiel (Skala 1, Länge ca. 3 Einheiten).
"""
import bpy, bmesh, math, os, sys, json, struct
from mathutils import Vector, Matrix, Euler

HIER = os.path.dirname(os.path.abspath(__file__))
V = Vector
PI = math.pi

# ------------------------------------------------------------------ Materialien
# Name -> (Farbe, Rauheit, Metall, Klarlack, Emission)
MATERIALIEN = {
    'Lack':      ((0.9, 0.25, 0.03), 0.22, 0.0, 1.0, None),   # wird im Spiel je Spieler umgefärbt
    'Akzent':    ((0.92, 0.9, 0.86), 0.3, 0.0, 0.6, None),     # weiße Aufkleber/Streifen
    'Dekor':     ((0.035, 0.035, 0.04), 0.3, 0.0, 0.6, None),  # schwarze Aufkleber, Gitter
    'Gelb':      ((1.0, 0.68, 0.05), 0.3, 0.0, 0.6, None),     # Warnstreifen, Federn
    'Chassis':   ((0.06, 0.065, 0.075), 0.45, 0.0, 0.3, None), # schwarzer Kunststoff
    'Alu':       ((0.72, 0.74, 0.78), 0.28, 1.0, 0.0, None),   # Metallteile, Schrauben
    'Blau':      ((0.08, 0.25, 0.75), 0.3, 1.0, 0.0, None),    # eloxierte Teile (Motor)
    'Gummi':     ((0.03, 0.03, 0.033), 0.75, 0.0, 0.0, None),
    'Felge':     ((0.9, 0.88, 0.84), 0.3, 0.0, 0.5, None),
    'Scheibe':   ((0.02, 0.035, 0.05), 0.06, 0.0, 1.0, None),
    'Licht':     ((1.0, 0.95, 0.8), 0.2, 0.0, 0.0, ((1.0, 0.9, 0.7), 6.0)),
    'Ruecklicht': ((0.8, 0.05, 0.03), 0.2, 0.0, 0.0, ((1.0, 0.06, 0.03), 5.0)),
    'Haut':      ((0.85, 0.6, 0.45), 0.5, 0.0, 0.0, None),
    'Gold':      ((0.95, 0.66, 0.22), 0.25, 1.0, 0.0, None),    # Felgen Pfeil
    'Bronze':    ((0.62, 0.36, 0.12), 0.3, 1.0, 0.0, None),    # Felgen Schlitten
    'Chrom':     ((0.9, 0.9, 0.92), 0.12, 1.0, 0.0, None),     # Felgen/Rohre Brocken
    'Anzug':     ((0.12, 0.17, 0.4), 0.6, 0.0, 0.2, None),     # Fahreranzug Kart
    'Nummer':    ((0.95, 0.95, 0.95), 0.4, 0.0, 0.0, None),    # Platz für die Startnummer
}


def material(name, farbe=None):
    """Material holen oder anlegen (Principled BSDF, keine Texturen)."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    rgb, rau, met, klar, emi = MATERIALIEN[name]
    if farbe:
        rgb = farbe
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rau
    b.inputs['Metallic'].default_value = met
    b.inputs['Coat Weight'].default_value = klar
    b.inputs['Coat Roughness'].default_value = 0.08
    if emi:
        b.inputs['Emission Color'].default_value = (*emi[0], 1)
        b.inputs['Emission Strength'].default_value = emi[1]
    m.diffuse_color = (*rgb, 1)
    return m


# ------------------------------------------------------------------ Bauteile
class Teil:
    """Ein späteres Blender-Objekt (karosse, chassis, rad_vl ...). Sammelt Geometrie
    in einem bmesh; alle Koordinaten in Spielkoordinaten und Weltlage."""

    def __init__(self, name, ursprung=(0, 0, 0), eltern=None, kante=38):
        self.name, self.ursprung, self.eltern, self.kante = name, V(ursprung), eltern, kante
        self.bm = bmesh.new()
        self.mats = []
        self.uv = False

    def mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def flaeche(self, verts, mat):
        f = self.bm.faces.new(verts)
        f.material_index = self.mi(mat)
        return f

    # --- Grundformen -----------------------------------------------------
    def kiste(self, mitte, groesse, mat, fase=0.0, segs=1, drehung=(0, 0, 0)):
        """Quader, optional mit runden Kanten (fase = Radius der Rundung)."""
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
                m = mf(i, k) if mf else mat
                reihe.append(self.flaeche(vs, m))
            faces.append(reihe)
        return faces

    def zylinder(self, p1, p2, r, mat, segs=10, deckel=True, r2=None):
        p1, p2 = V(p1), V(p2)
        L = (p2 - p1).length
        r2 = r if r2 is None else r2
        prof = ([(0, 0)] if deckel else []) + [(0, r), (L, r2)] + ([(L, 0)] if deckel else [])
        return self.drehkoerper(mat, prof, segs, p1, p2 - p1)

    def kugel(self, mitte, radius, mat, segs=12, ringe=8, skala=(1, 1, 1)):
        r = bmesh.ops.create_uvsphere(self.bm, u_segments=segs, v_segments=ringe, radius=1.0)
        for v in r['verts']:
            v.co = V((v.co.x * radius * skala[0], v.co.z * radius * skala[1], v.co.y * radius * skala[2])) + V(mitte)
            for f in v.link_faces:
                f.material_index = self.mi(mat)
        # Achsentausch y<->z spiegelt -> Flächen umdrehen
        bmesh.ops.reverse_faces(self.bm, faces=list({f for v in r['verts'] for f in v.link_faces}))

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
            if i > 0:  # Rahmen mitführen (parallel transport)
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
        fl = sum(umriss[i][0] * umriss[(i + 1) % len(umriss)][1] - umriss[(i + 1) % len(umriss)][0] * umriss[i][1]
                 for i in range(len(umriss)))
        if fl < 0:
            umriss = list(reversed(umriss))
        unten = [self.bm.verts.new(o + U * a + Vv * b - N * dicke / 2) for a, b in umriss]
        oben = [self.bm.verts.new(o + U * a + Vv * b + N * dicke / 2) for a, b in umriss]
        fs = [self.flaeche(oben, mat), self.flaeche(list(reversed(unten)), mat)]
        n = len(umriss)
        for k in range(n):
            k1 = (k + 1) % n
            fs.append(self.flaeche([unten[k], unten[k1], oben[k1], oben[k]], mat))
        if fase > 0:
            es = list({e for f in fs for e in f.edges})
            bmesh.ops.bevel(self.bm, geom=unten + oben + es, offset=fase, segments=segs, affect='EDGES',
                            profile=0.5, clamp_overlap=True)

    def balken(self, p1, p2, breite, dicke, mat, oben=(0, 1, 0)):
        """Kantiger Stab von p1 nach p2 (Querlenker, Speichen)."""
        p1, p2 = V(p1), V(p2)
        d = (p2 - p1)
        a = d.normalized()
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

    def huelle(self, schnitte, mf=None, deckel=(True, True)):
        """Karosseriehülle aus Querschnitten. schnitte = [(z, [(x, y), ...])], Punkte
        gegen den Uhrzeigersinn von vorn gesehen (Start unten Mitte). mf(mitte, j) -> Material."""
        schnitte = sorted(schnitte, key=lambda s: s[0])
        ringe = [[self.bm.verts.new(V((x, y, z))) for x, y in pts] for z, pts in schnitte]
        n = len(ringe[0])
        for i in range(len(ringe) - 1):
            A, B = ringe[i], ringe[i + 1]
            for k in range(n):
                k1 = (k + 1) % n
                vs = [A[k], A[k1], B[k1], B[k]]
                c = sum((v.co for v in vs), V()) / 4
                self.flaeche(vs, mf(c, k) if mf else 'Lack')
        if deckel[0]:
            c = sum((v.co for v in ringe[0]), V()) / n
            self.flaeche(list(reversed(ringe[0])), mf(c, -1) if mf else 'Lack')
        if deckel[1]:
            c = sum((v.co for v in ringe[-1]), V()) / n
            self.flaeche(ringe[-1], mf(c, -2) if mf else 'Lack')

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
        f = self.flaeche(list(reversed(vs)), 'Nummer')
        uvs = {vs[i]: (ecken[i][2], ecken[i][3]) for i in range(4)}
        for l in f.loops:
            l[lay].uv = uvs[l.vert]
        if f.normal.y < 0 if f.normal.length else False:
            bmesh.ops.reverse_faces(self.bm, faces=[f])


def schnitt(w, yb, yt, ym=None, n=16, e=2.6, oben=0.75, unten=0.95, x0=0.0):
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


# ------------------------------------------------------------------ Räder
def rad(auto, name, mitte, r, breite, seite, art='stollen', felge='Felge', speichen=5, segs=16, vorn=True):
    """Ein komplettes Rad als eigenes Objekt (Ursprung = Radmitte).
    seite = +1 (Felge zeigt nach +x) oder -1. art: 'stollen', 'slick', 'monster'."""
    t = Teil(name, ursprung=mitte)
    auto.teile.append(t)
    h = breite / 2
    hoehe = r * {'stollen': 0.075, 'monster': 0.1}.get(art, 0.0)   # Stollenhöhe
    rr = r * (0.6 if art != 'monster' else 0.56)       # Felgenradius
    r = r - hoehe                                       # Stollenspitzen berühren genau den Boden
    sh = r * 0.16                                         # Schulterrundung
    if art == 'slick':
        prof = [(-h * 0.92, rr), (-h, rr + (r - rr) * 0.5), (-h, r - sh), (-h * 0.75, r - sh * 0.1),
                (h * 0.75, r - sh * 0.1), (h, r - sh), (h, rr + (r - rr) * 0.5), (h * 0.92, rr)]
    else:
        prof = [(-h * 0.92, rr), (-h, rr + (r - rr) * 0.45), (-h * 0.98, r - sh), (-h * 0.7, r - sh * 0.15),
                (0, r - sh * 0.05), (h * 0.7, r - sh * 0.15), (h * 0.98, r - sh), (h, rr + (r - rr) * 0.45),
                (h * 0.92, rr)]
    # Reifen um die x-Achse, im Ursprung bauen und später verschieben
    reihen = t.drehkoerper('Gummi', prof, segs, (0, 0, 0), (1, 0, 0))
    if art != 'slick':
        # Stollen: je Segment abwechselnd linke/rechte Hälfte (Schulter + Lauffläche) herausdrücken
        for k in range(segs):
            if art == 'monster':
                grp = [reihen[2][k], reihen[3][k]] if k % 2 == 0 else [reihen[4][k], reihen[5][k]]
            else:
                grp = [reihen[2][k], reihen[3][k]] if k % 2 == 0 else [reihen[4][k], reihen[5][k]]
            ex = bmesh.ops.extrude_face_region(t.bm, geom=grp)
            nv = [e for e in ex['geom'] if isinstance(e, bmesh.types.BMVert)]
            for v in nv:
                rad_dir = V((0, v.co.y, v.co.z)).normalized()
                v.co += rad_dir * hoehe
                if abs(v.co.x) > h * 0.8:
                    v.co.x += math.copysign(hoehe * 0.45, v.co.x)
            # Stollen etwas schmaler in Laufrichtung (wirkt knubbeliger)
            mid = sum((v.co for v in nv), V()) / len(nv)
            for v in nv:
                d = v.co - mid
                tang = V((0, -mid.z, mid.y)).normalized()
                v.co -= tang * d.dot(tang) * 0.22
            bmesh.ops.delete(t.bm, geom=grp, context='FACES')
    # Felge: Schüssel mit Lippe, Speichen, Mittelmutter und Schrauben
    fs = 14
    fprof = [(h * 0.9, rr * 0.97), (h * 0.9, rr * 0.86), (h * 0.8, rr * 0.78),
             (h * 0.25, rr * 0.7), (h * 0.22, 0)]
    t.drehkoerper(felge, fprof, fs, (0, 0, 0), (1, 0, 0), phase=PI / fs)
    for k in range(speichen):
        a = 2 * PI * k / speichen + 0.3
        d = V((0, math.cos(a), math.sin(a)))
        q = V((0, -math.sin(a), math.cos(a)))
        t.balken(V((h * 0.42, 0, 0)) + d * rr * 0.12, V((h * 0.8, 0, 0)) + d * rr * 0.83, rr * 0.2, rr * 0.11,
                 felge, oben=(1, 0, 0))
        # dicke Schraube am Felgenrand zwischen den Speichen
        b = 2 * PI * (k + 0.5) / speichen + 0.3
        bp = V((h * 0.86, math.cos(b) * rr * 0.85, math.sin(b) * rr * 0.85))
        t.zylinder(bp - V((0.02, 0, 0)), bp + V((r * 0.05, 0, 0)), r * 0.045, 'Alu', segs=6, deckel=False)
        t.drehkoerper('Alu', [(0, r * 0.045), (0, 0)], 6, bp + V((r * 0.05, 0, 0)), (1, 0, 0))
    # Radmutter (Sechskant)
    t.zylinder((h * 0.3, 0, 0), (h * 0.75, 0, 0), rr * 0.2, 'Alu', segs=6)
    t.zylinder((h * 0.75, 0, 0), (h * 0.92, 0, 0), rr * 0.12, 'Alu', segs=6)
    # Innenseite: Radträger-Abdeckung, damit man nicht in den hohlen Reifen schaut
    t.drehkoerper('Chassis', [(0, rr * 0.97), (0, 0)], fs, (-h * 0.75, 0, 0), (-1, 0, 0))
    if seite < 0:  # spiegeln
        for v in t.bm.verts:
            v.co.x = -v.co.x
        bmesh.ops.reverse_faces(t.bm, faces=list(t.bm.faces))
    for v in t.bm.verts:
        v.co += V(mitte)
    return t


def daempfer(teil, unten, oben, r, feder='Gelb', koerper='Alu', windungen=3):
    """Stoßdämpfer mit Schraubenfeder (Feder als gewellter Drehkörper)."""
    u, o = V(unten), V(oben)
    a = o - u
    L = a.length
    # Augen unten/oben
    e = a.normalized()
    teil.zylinder(u - e * r, u + a * 0.55, r * 0.45, 'Alu', segs=6)                  # Kolbenstange mit Auge
    teil.zylinder(u + a * 0.45, o + e * r * 0.6, r * 0.8, koerper, segs=8)             # Dämpferkörper
    teil.zylinder(o - e * r * 0.7, o + e * r * 0.6, r * 1.25, koerper, segs=8)         # Kappe
    prof = []
    n = windungen * 2
    for i in range(n + 1):
        t = 0.14 * L + (0.84 * L - 0.14 * L) * i / n
        prof.append((t, r * (1.55 if i % 2 == 0 else 1.15)))
    teil.drehkoerper(feder, prof, 7, u, a)
    teil.zylinder(u + e * 0.1 * L, u + e * 0.14 * L, r * 1.6, koerper, segs=8, deckel=False)


# ------------------------------------------------------------------ Auto-Gerüst
class Auto:
    def __init__(self, id, lack):
        self.id, self.lack = id, lack
        self.teile = []
        self.karosse = self.teil('karosse', kante=50)
        self.chassis = self.teil('chassis')
        self.nummer = self.teil('nummer', eltern='karosse')

    def teil(self, name, **kw):
        t = Teil(name, **kw)
        self.teile.append(t)
        return t


# ================================================================== 1. Buggy „Stoppel“
def baue_buggy():
    A = Auto('buggy', (1.0, 0.36, 0.04))
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.53, 0.92, 0.94
    # --- Räder: vorn schmal, hinten breit
    for nm, x, z, b in [('rad_vl', TX, WZ, 0.36), ('rad_vr', -TX, WZ, 0.36), ('rad_hl', TX, -WZ, 0.46), ('rad_hr', -TX, -WZ, 0.46)]:
        rad(A, nm, (x, R, z), R, b, 1 if x > 0 else -1, 'stollen')

    # --- Wanne (gefedert, gehört zur Karosse): Seitenprofil quer ausgezogen
    wanne = [(-1.12, 0.17), (0.92, 0.17), (1.30, 0.32), (1.30, 0.39), (0.92, 0.25), (-1.12, 0.25)]
    k.platte(wanne, (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.62, 'Chassis', fase=0.025)
    # Rammschutz vorn
    k.kiste((0, 0.36, 1.36), (0.78, 0.13, 0.12), 'Chassis', fase=0.05)
    for s in (-1, 1):
        k.zylinder((s * 0.22, 0.36, 1.41), (s * 0.22, 0.36, 1.45), 0.05, 'Licht', segs=12)
    # Getriebe vorn/hinten
    k.kiste((0, 0.36, 0.9), (0.46, 0.26, 0.34), 'Chassis', fase=0.05)
    k.kiste((0, 0.42, -0.92), (0.5, 0.38, 0.42), 'Chassis', fase=0.07)
    # Motor (blaue Dose mit Kühlrippen-Andeutung) vor dem Getriebe
    k.zylinder((-0.02, 0.4, -0.62), (0.34, 0.4, -0.62), 0.13, 'Blau', segs=12)
    k.zylinder((0.34, 0.4, -0.62), (0.39, 0.4, -0.62), 0.1, 'Gelb', segs=12)
    # Dämpferbrücken (Türme)
    for s in (-1, 1):  # je Seite ein Halter, aus der Karosserie herausragend
        k.platte([(s * 0.2, 0.0), (s * 0.3, 0.0), (s * 0.52, 0.3), (s * 0.52, 0.38), (s * 0.4, 0.38)],
                 (0, 0.3, WZ - 0.14), (1, 0, 0), (0, 1, 0), 0.05, 'Blau', fase=0.012)
        k.platte([(s * 0.18, 0.0), (s * 0.3, 0.0), (s * 0.66, 0.34), (s * 0.66, 0.44), (s * 0.5, 0.44)],
                 (0, 0.5, -WZ - 0.25), (1, 0, 0), (0, 1, 0), 0.05, 'Blau', fase=0.012)
    # Seitenschutz (Nerf-Bars)
    for s in (-1, 1):
        k.platte([(0.45, 0), (-0.5, 0), (-0.42, 0.08), (0.38, 0.08)], (s * 0.5, 0.17, 0), (0, 0, 1), (0, 1, 0), 0.08,
                 'Chassis', fase=0.02)

    # --- Karosserie: Wanne mit Kanzel (eine runde Haube)
    st = [  # z, halbe Breite, unten, oben, Höhe breiteste Stelle
        (1.38, 0.2, 0.33, 0.44, 0.38), (1.27, 0.32, 0.27, 0.53, 0.36), (1.0, 0.42, 0.24, 0.62, 0.36),
        (0.7, 0.5, 0.24, 0.68, 0.38), (0.42, 0.54, 0.24, 0.82, 0.4), (0.12, 0.54, 0.24, 1.02, 0.42),
        (-0.22, 0.54, 0.24, 1.08, 0.42), (-0.5, 0.5, 0.24, 1.0, 0.42), (-0.68, 0.4, 0.26, 0.76, 0.42),
        (-0.76, 0.22, 0.3, 0.52, 0.42)]

    def mf(c, j):
        if (0.12 < c.z < 0.42 and 5 <= j <= 10) or (-0.5 < c.z < 0.12 and j in (5, 10)):
            return 'Scheibe'
        if j in (7, 8) and (c.z > 0.4 or c.z < -0.6):
            return 'Akzent'  # Mittelstreifen
        if c.y < 0.36 and j not in (-1, -2):
            return 'Dekor' if abs(c.z) < 0.6 else 'Lack'
        return 'Lack'
    k.huelle([(z, schnitt(w, yb, yt, ym, n=16, e=2.4, oben=0.62)) for z, w, yb, yt, ym in st], mf)
    # Seitenkästen
    for s in (-1, 1):
        sk = [(z, schnitt(w, 0.22, yt, 0.32, n=10, e=2.8, x0=s * 0.48)) for z, w, yt in
              [(0.5, 0.06, 0.3), (0.35, 0.14, 0.42), (-0.3, 0.15, 0.44), (-0.6, 0.1, 0.36)]]
        k.huelle(sk, lambda c, j: 'Gelb' if 0.36 < c.y < 0.45 and j >= 0 else 'Lack')
    # Heckflügel mit zwei Haltern
    fl = [(0.0, 0.0), (0.12, 0.05), (0.42, 0.06), (0.52, 0.02), (0.52, -0.02), (0.1, -0.03)]
    k.platte([(-z, y) for z, y in fl], (0, 1.2, -0.94), (0, 0, 1), (0, 1, 0), 1.5, 'Lack', fase=0.025, segs=2)
    for s in (-1, 1):
        k.platte([(0, 0), (0.62, 0), (0.62, 0.18), (0.08, 0.24)], (s * 0.75, 1.1, -1.48), (0, 0, 1), (0, 1, 0), 0.04,
                 'Dekor', fase=0.015)
        k.platte([(0, 0), (0.12, 0), (0.06, 0.6), (-0.06, 0.6)], (s * 0.28, 0.62, -1.16), (0, 0, 1), (0, 1, 0), 0.05,
                 'Chassis', fase=0.015)
        k.kiste((s * 0.4, 0.5, -1.18), (0.12, 0.07, 0.03), 'Ruecklicht', fase=0.015)
    A.nummer.nummernfeld((0, 1.262, -1.2), 0.4, 0.38, neigung=0.12)

    # --- Fahrwerk (ungefedert): Querlenker, Achsschenkel, Dämpfer, Antriebswellen
    for s in (-1, 1):
        for z, hinten in ((WZ, False), (-WZ, True)):
            xi, xa = 0.24, TX - (0.27 if hinten else 0.22)
            c.platte([(xi, z - 0.2), (xi, z + 0.2), (xa, z + 0.07), (xa, z - 0.07)], (0, 0.33, 0), (1, 0, 0), (0, 0, -1),
                     0.05, 'Chassis', fase=0.012) if s > 0 else \
                c.platte([(-xi, z - 0.2), (-xi, z + 0.2), (-xa, z + 0.07), (-xa, z - 0.07)], (0, 0.33, 0), (1, 0, 0),
                         (0, 0, -1), 0.05, 'Chassis', fase=0.012)
            c.kiste((s * (xa + 0.03), R, z), (0.08, 0.32, 0.14), 'Blau', fase=0.025)               # Achsschenkel
            c.rohr([(s * 0.26, 0.64 if not hinten else 0.7, z), (s * (xa + 0.01), 0.68, z)], 0.022, 'Alu', n=6)  # Spurstange oben
            c.kugel((s * (xa + 0.01), 0.68, z), 0.04, 'Alu', segs=6, ringe=4)
            if hinten:
                c.zylinder((s * 0.25, R, z), (s * xa, R, z), 0.035, 'Alu', segs=6)                  # Antriebswelle
            zt = z + (-0.1 if not hinten else -0.22)
            unten = (s * (xa - 0.1), 0.37, z + (-0.04 if not hinten else -0.09))
            oben = (s * (0.46 if not hinten else 0.58), 0.63 if not hinten else 0.89, zt)
            daempfer(c, unten, oben, 0.045)

    # --- Antenne als eigenes Objekt (Ursprung am Fuß, wackelt im Spiel)
    ant = A.teil('antenne', ursprung=(-0.3, 0.9, -0.55), eltern='karosse')
    ant.zylinder((-0.3, 0.86, -0.55), (-0.3, 1.0, -0.55), 0.04, 'Chassis', segs=8)
    ant.zylinder((-0.3, 1.0, -0.55), (-0.3, 1.85, -0.55), 0.014, 'Chassis', segs=6, r2=0.01)
    ant.kugel((-0.3, 1.88, -0.55), 0.06, 'Lack', segs=8, ringe=5)
    return A


def kabinen_schnitt(wb, yb, belt, ws, wr, dach):
    """Querschnitt einer Fahrerkabine (Dach + Fenster). Flächen-Index j:
    2/7 = Seitenfenster, 3/6 = Rahmen, 4/5 = Dach bzw. Front-/Heckscheibe."""
    ys = belt + (dach - belt) * 0.62
    return [(0, yb), (wb, yb), (wb, belt), (ws, ys), (wr, dach - 0.02), (0, dach + 0.02),
            (-wr, dach - 0.02), (-ws, ys), (-wb, belt), (-wb, yb)]


def radkasten(z, wz, ra, rmitte, unten):
    """Unterkante der Karosserie mit Radausschnitt (Bogen um die Radmitte)."""
    y = unten
    for w in wz:
        d = abs(z - w)
        if d < ra:
            y = max(y, rmitte + math.sqrt(ra * ra - d * d))
    return y


# ================================================================== 2. Pfeil (Flachmann, Formel-Renner)
def baue_pfeil():
    A = Auto('pfeil', (0.86, 0.04, 0.05))
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.444, 0.957, 1.075
    for nm, x, z, b in [('rad_vl', TX, WZ, 0.34), ('rad_vr', -TX, WZ, 0.34), ('rad_hl', TX, -WZ, 0.46), ('rad_hr', -TX, -WZ, 0.46)]:
        rad(A, nm, (x, R, z), R, b, 1 if x > 0 else -1, 'slick', felge='Gold', speichen=6)
    # Monocoque mit Cockpit-Öffnung und Mittelstreifen
    st = [(2.0, 0.07, 0.2, 0.3, 0.25), (1.82, 0.13, 0.17, 0.37, 0.25), (1.45, 0.2, 0.15, 0.45, 0.28),
          (1.0, 0.26, 0.13, 0.52, 0.3), (0.55, 0.31, 0.12, 0.58, 0.32), (0.15, 0.34, 0.12, 0.6, 0.32),
          (-0.3, 0.34, 0.12, 0.6, 0.32), (-0.75, 0.28, 0.13, 0.54, 0.3), (-1.15, 0.2, 0.16, 0.44, 0.28),
          (-1.42, 0.12, 0.2, 0.34, 0.27)]

    def mf(c, j):
        if -0.3 < c.z < 0.55 and 6 <= j <= 9:
            return 'Dekor'      # Cockpit-Öffnung
        if j in (7, 8) and c.z > 0.55:
            return 'Akzent'
        if j in (5, 10) and c.z > 0.55:
            return 'Gelb'
        return 'Lack'
    k.huelle([(z, schnitt(w, yb, yt, ym, n=16, e=2.3, oben=0.7)) for z, w, yb, yt, ym in st], mf)
    # Motorabdeckung mit Airbox und Finne
    mot = [(0.05, 0.1, 0.48, 0.74), (-0.18, 0.14, 0.46, 0.86), (-0.6, 0.13, 0.42, 0.8), (-1.0, 0.08, 0.36, 0.6),
           (-1.3, 0.04, 0.3, 0.44)]
    k.huelle([(z, schnitt(w, yb, yt, n=10, e=2.4, oben=0.6)) for z, w, yb, yt in mot],
             lambda c, j: 'Dekor' if j == -2 else ('Akzent' if j in (4, 5) and c.z < -0.3 else 'Lack'))
    # Seitenkästen mit Lufteinlass
    for s in (-1, 1):
        sk = [(0.5, 0.1, 0.14, 0.34), (0.35, 0.19, 0.12, 0.44), (-0.35, 0.19, 0.12, 0.44), (-0.85, 0.09, 0.15, 0.32)]
        k.huelle([(z, schnitt(w, yb, yt, n=12, e=2.8, oben=0.8, x0=s * 0.5)) for z, w, yb, yt in sk],
                 lambda c, j: 'Dekor' if j == -2 else ('Akzent' if 0.36 < c.y < 0.42 and j >= 0 else 'Lack'))
    # Unterboden
    k.platte([(-0.62, 0.55), (0.62, 0.55), (0.72, -0.9), (0.4, -1.45), (-0.4, -1.45), (-0.72, -0.9)],
             (0, 0.1, 0), (1, 0, 0), (0, 0, -1), 0.04, 'Chassis')
    # Frontflügel mit Endplatten
    prof = [(0.0, 0.0), (0.06, 0.04), (0.3, 0.05), (0.38, 0.08), (0.38, 0.04), (0.05, -0.02)]
    k.platte([(z, y) for z, y in prof], (0, 0.11, 1.6), (0, 0, 1), (0, 1, 0), 2.08, 'Dekor', fase=0.012)
    k.platte([(0.0, 0.08), (0.2, 0.1), (0.38, 0.13), (0.38, 0.17), (0.0, 0.13)], (0, 0.11, 1.62), (0, 0, 1), (0, 1, 0),
             1.7, 'Lack', fase=0.012)
    for s in (-1, 1):
        k.platte([(1.56, 0.05), (2.02, 0.05), (2.02, 0.28), (1.62, 0.34)], (s * 1.05, 0, 0), (0, 0, 1), (0, 1, 0), 0.04,
                 'Lack', fase=0.015)
        k.platte([(0, 0), (0.12, 0), (0.12, 0.1), (0, 0.06)], (s * 0.1, 0.14, 1.72), (0, 0, 1), (0, 1, 0), 0.03, 'Dekor')
    # Heckflügel (Hauptblatt + Klappe), Endplatten, Mittelhalter
    k.platte([(-z, y) for z, y in [(0, 0), (0.06, 0.05), (0.3, 0.06), (0.36, 0.03), (0.36, 0.0), (0.05, -0.02)]],
             (0, 0.92, -1.26), (0, 0, 1), (0, 1, 0), 1.46, 'Lack', fase=0.012)
    k.platte([(-z, y) for z, y in [(0, 0), (0.04, 0.05), (0.18, 0.06), (0.22, 0.03), (0.22, 0.0), (0.03, -0.02)]],
             (0, 1.06, -1.52), (0, 0, 1), (0, 1, 0), 1.46, 'Akzent', fase=0.01)
    for s in (-1, 1):
        k.platte([(-1.2, 0.0), (-1.8, 0.0), (-1.8, 0.5), (-1.28, 0.42)], (s * 0.75, 0.74, 0), (0, 0, 1), (0, 1, 0), 0.04,
                 'Dekor', fase=0.015)
    k.platte([(-1.28, 0.3), (-1.55, 0.3), (-1.5, 0.94), (-1.34, 0.94)], (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.05, 'Chassis',
             fase=0.012)
    A.nummer.nummernfeld((0, 0.99, -1.36), 0.34, 0.19, neigung=-0.06)
    # Getriebe, Auspuff, Regenlicht
    k.kiste((0, 0.3, -1.3), (0.3, 0.26, 0.42), 'Chassis', fase=0.05)
    k.zylinder((0, 0.46, -1.38), (0, 0.48, -1.62), 0.05, 'Alu', segs=8)
    k.kiste((0, 0.24, -1.53), (0.14, 0.06, 0.04), 'Ruecklicht', fase=0.01)
    # Fahrer: Helm mit Visier, Halo
    k.kugel((0, 0.72, 0.08), 0.17, 'Gelb', segs=12, ringe=8)
    k.kugel((0, 0.73, 0.16), 0.15, 'Scheibe', segs=10, ringe=6, skala=(1.02, 0.5, 0.65))
    k.rohr([(0.27, 0.58, -0.22), (0.27, 0.8, 0.05), (0.16, 0.84, 0.26), (0, 0.84, 0.32), (-0.16, 0.84, 0.26),
            (-0.27, 0.8, 0.05), (-0.27, 0.58, -0.22)], 0.028, 'Dekor', n=6)
    k.rohr([(0, 0.84, 0.32), (0, 0.6, 0.5)], 0.03, 'Dekor', n=6)
    # Innenliegende Dämpfer auf Nase und Getriebe (sichtbare Technik)
    for s in (-1, 1):
        daempfer(k, (s * 0.06, 0.55, 0.72), (s * 0.22, 0.5, 1.1), 0.035)
        daempfer(k, (s * 0.08, 0.47, -0.95), (s * 0.3, 0.42, -1.25), 0.035)
    # Fahrwerk: Doppelquerlenker als Streben, Radträger, Schubstangen
    for s in (-1, 1):
        for z, h in ((WZ, 0), (-WZ, 1)):
            xa = TX - (0.2 if not h else 0.25)
            for y_i, y_a in ((0.22, 0.28), (0.42, 0.6)):
                c.rohr([(s * 0.18, y_i, z - 0.2), (s * xa, y_a, z), (s * 0.18, y_i, z + 0.2)], 0.022, 'Chassis', n=5)
            c.kiste((s * (xa + 0.03), R, z), (0.07, 0.42, 0.13), 'Gold', fase=0.02)
            if h:
                c.zylinder((s * 0.15, R, z), (s * xa, R, z), 0.035, 'Alu', segs=6)
    # Bug und Heck etwas stauchen, damit der Pfeil trotz Flügeln nicht zu lang wird
    for v in k.bm.verts:
        if v.co.z > 1.5:
            v.co.z = 1.5 + (v.co.z - 1.5) * 0.7
        elif v.co.z < -1.3:
            v.co.z = -1.3 + (v.co.z + 1.3) * 0.75
    ant = A.teil('antenne', ursprung=(-0.5, 0.44, -0.62), eltern='karosse')
    ant.zylinder((-0.5, 0.4, -0.62), (-0.5, 1.3, -0.62), 0.012, 'Chassis', segs=6, r2=0.009)
    ant.kugel((-0.5, 1.33, -0.62), 0.05, 'Lack', segs=8, ringe=5)
    return A


# ================================================================== 3. Kart „Wiesel“
def baue_kart():
    A = Auto('kart', (0.15, 0.72, 0.1))
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.423, 0.975, 0.792
    for nm, x, z, b in [('rad_vl', TX, WZ, 0.3), ('rad_vr', -TX, WZ, 0.3), ('rad_hl', TX, -WZ, 0.44), ('rad_hr', -TX, -WZ, 0.44)]:
        rad(A, nm, (x, R, z), R, b, 1 if x > 0 else -1, 'slick', felge='Alu', speichen=6)
    # Rohrrahmen (gefedert = Karosse; Kart hat keine Federn, wackelt im Spiel trotzdem leicht)
    y0 = 0.16
    k.rohr([(0.3, y0, 1.12), (0.55, y0, 0.88), (0.52, y0, -0.72), (0.36, y0, -0.98), (-0.36, y0, -0.98),
            (-0.52, y0, -0.72), (-0.55, y0, 0.88), (-0.3, y0, 1.12), (0.3, y0, 1.12)], 0.035, 'Chrom', n=6, deckel=False)
    for z in (0.5, -0.55):
        k.rohr([(0.53, y0, z), (-0.53, y0, z)], 0.03, 'Chrom', n=6)
    k.platte([(-0.4, 0.45), (0.4, 0.45), (0.42, -0.7), (-0.42, -0.7)], (0, 0.12, 0), (1, 0, 0), (0, 0, -1), 0.03, 'Chassis')
    # Frontspoiler und Nasenverkleidung
    fs = [(1.5, 0.5, 0.1, 0.24, 0.16), (1.42, 0.74, 0.08, 0.32, 0.18), (1.2, 0.8, 0.08, 0.34, 0.18),
          (1.0, 0.66, 0.1, 0.28, 0.17)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=14, e=3.0, oben=0.85)) for z, w, yb, yt, ym in fs],
             lambda c, j: 'Akzent' if j in (5, 6, 7, 8) and c.z > 1.3 else 'Lack')
    nase = [(1.12, 0.22, 0.14, 0.3, 0.2), (0.9, 0.3, 0.14, 0.48, 0.24), (0.6, 0.34, 0.14, 0.6, 0.26),
            (0.4, 0.34, 0.14, 0.64, 0.26), (0.3, 0.3, 0.16, 0.62, 0.27)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=14, e=2.6, oben=0.7)) for z, w, yb, yt, ym in nase],
             lambda c, j: 'Gelb' if j in (6, 7) else 'Lack')
    A.nummer.nummernfeld((0, 0.612, 0.62), 0.3, 0.24, neigung=0.32)
    # Seitenkästen
    for s in (-1, 1):
        sk = [(0.42, 0.06, 0.1, 0.24, 0.15), (0.3, 0.14, 0.08, 0.32, 0.16), (-0.3, 0.14, 0.08, 0.32, 0.16),
              (-0.42, 0.06, 0.1, 0.24, 0.15)]
        k.huelle([(z, schnitt(w, yb, yt, ym, n=12, e=3.0, x0=s * 0.66)) for z, w, yb, yt, ym in sk],
                 lambda c, j: 'Akzent' if 0.24 < c.y < 0.3 and j >= 0 else 'Lack')
    # Heckstoßstange (Kunststoff) mit Rücklichtern
    hs = [(-1.24, 0.78, 0.1, 0.3, 0.18), (-1.32, 0.86, 0.1, 0.34, 0.2), (-1.44, 0.8, 0.12, 0.32, 0.2)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=14, e=3.2, oben=0.9)) for z, w, yb, yt, ym in hs])
    for s in (-1, 1):
        k.rohr([(s * 0.36, y0, -0.98), (s * 0.5, 0.2, -1.26)], 0.03, 'Chrom', n=6)
        k.kiste((s * 0.5, 0.24, -1.45), (0.2, 0.08, 0.04), 'Ruecklicht', fase=0.015)
    # Sitzschale
    sitz = [(-0.02, 0.24, 0.14, 0.42, 0.25), (-0.25, 0.28, 0.12, 0.7, 0.3), (-0.5, 0.26, 0.2, 0.9, 0.4),
            (-0.6, 0.2, 0.3, 0.86, 0.5)]
    k.huelle([(z, schnitt(w, yb, yt, ym, n=12, e=2.4)) for z, w, yb, yt, ym in sitz], lambda c, j: 'Dekor')
    # Motor rechts neben dem Sitz (Kühlrippen, Auspuff), Kette zur Hinterachse
    k.kiste((-0.56, 0.34, -0.55), (0.28, 0.3, 0.3), 'Alu', fase=0.04)
    for i in range(4):
        k.kiste((-0.56, 0.52 + i * 0.05, -0.55), (0.3 - i * 0.03, 0.025, 0.32 - i * 0.03), 'Alu', fase=0.008)
    k.rohr([(-0.42, 0.38, -0.55), (-0.3, 0.4, -0.75), (-0.32, 0.38, -1.0), (-0.3, 0.3, -1.22)], 0.045, 'Alu', n=6)
    k.kiste((-0.62, 0.3, -0.7), (0.06, 0.16, 0.3), 'Chassis', fase=0.03)
    # Lenkrad und Lenksäule
    lr = [V((0, 0.74, 0.38)) + V((math.cos(a) * 0.17, math.sin(a) * 0.17 * 0.82, -math.sin(a) * 0.17 * 0.57))
          for a in [2 * PI * i / 10 for i in range(11)]]
    k.rohr(lr, 0.025, 'Dekor', n=5, deckel=False)
    k.rohr([(0, 0.74, 0.38), (0, 0.32, 0.86)], 0.022, 'Alu', n=5)
    # Fahrer: Anzug, Arme, Beine, großer Helm in Lackfarbe
    k.kugel((0, 0.66, -0.3), 0.22, 'Anzug', segs=10, ringe=8, skala=(1.15, 1.45, 0.85))
    k.kugel((0, 0.87, -0.25), 0.06, 'Anzug', segs=8, ringe=4)                       # Hals
    k.kugel((0, 1.12, -0.24), 0.27, 'Lack', segs=14, ringe=10)                       # Helm
    k.kugel((0, 1.1, -0.06), 0.21, 'Scheibe', segs=10, ringe=6, skala=(1.0, 0.48, 0.5))  # Visier
    k.kiste((0, 1.36, -0.26), (0.06, 0.04, 0.4), 'Akzent', fase=0.015)               # Helmstreifen
    for s in (-1, 1):
        k.rohr([(s * 0.24, 0.85, -0.28), (s * 0.3, 0.66, -0.02), (s * 0.15, 0.74, 0.32)], 0.068, 'Anzug', n=6)
        k.kugel((s * 0.15, 0.74, 0.34), 0.07, 'Dekor', segs=8, ringe=5)
        k.rohr([(s * 0.12, 0.36, -0.15), (s * 0.18, 0.56, 0.24), (s * 0.14, 0.32, 0.66)], 0.085, 'Anzug', n=6)
    # Fahrwerk: Achsschenkel vorn, durchgehende Hinterachse mit Bremsscheibe und Kettenrad
    for s in (-1, 1):
        c.rohr([(s * 0.55, 0.2, WZ), (s * 0.7, 0.3, WZ), (s * (TX - 0.18), R, WZ)], 0.03, 'Chrom', n=6)
        c.kiste((s * (TX - 0.17), R, WZ), (0.06, 0.24, 0.1), 'Blau', fase=0.02)
    c.zylinder((-TX + 0.2, R, -WZ), (TX - 0.2, R, -WZ), 0.04, 'Alu', segs=8)
    c.zylinder((0.25, R, -WZ), (0.28, R, -WZ), 0.2, 'Alu', segs=12)                # Bremsscheibe
    c.zylinder((-0.6, R, -WZ), (-0.63, R, -WZ), 0.17, 'Chassis', segs=12)          # Kettenrad
    ant = A.teil('antenne', ursprung=(0.5, 0.34, -1.3), eltern='karosse')
    ant.zylinder((0.5, 0.3, -1.3), (0.5, 1.3, -1.3), 0.012, 'Chassis', segs=6, r2=0.009)
    ant.kugel((0.5, 1.33, -1.3), 0.05, 'Lack', segs=8, ringe=5)
    return A


# ================================================================== 4. Schlitten (Drifter)
def baue_schlitten():
    A = Auto('schlitten', (0.1, 0.42, 0.95))
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.487, 1.012, 1.018
    for nm, x, z in [('rad_vl', TX, WZ), ('rad_vr', -TX, WZ), ('rad_hl', TX, -WZ), ('rad_hr', -TX, -WZ)]:
        rad(A, nm, (x, R, z), R, 0.4, 1 if x > 0 else -1, 'slick', felge='Bronze', speichen=6)
    RA = R + 0.06
    zs = [1.68, 1.64, 1.58, 1.52, 1.46, 1.38, 1.28, 1.16, 1.02, 0.88, 0.74, 0.6, 0.46, 0.3, 0.0, -0.3, -0.46, -0.6,
          -0.74, -0.88, -1.02, -1.16, -1.3, -1.42, -1.52, -1.6, -1.65]
    sch = []
    for z in zs:
        yb = radkasten(z, (WZ, -WZ), RA, R, 0.2)
        rad_nah = min(abs(z - WZ), abs(z + WZ)) < 0.62
        w = 1.24 if rad_nah else 1.14           # Kotflügelverbreiterungen
        if z > 1.5:
            w *= 1 - (z - 1.5) * 1.4
        if z < -1.45:
            w *= 1 - (-1.45 - z) * 1.2
        yt = 1.04 if rad_nah else 1.0
        if z > 1.3:
            yt -= (z - 1.3) * 0.9
        if z < -1.3:
            yt -= (-1.3 - z) * 0.6
        ym = max(0.58, yb + 0.02)
        sch.append((z, schnitt(w, yb, yt, ym, n=20, e=2.8, oben=0.84, unten=0.97)))

    def mf(c, j):
        if c.y < 0.36 and j >= 0:
            return 'Dekor'                         # Seitenschweller / Schürzen
        if j in (8, 11) and c.y > 0.8:
            return 'Akzent'                        # Rennstreifen
        if 0.55 < c.y < 0.65 and j in (3, 4, 15, 16) and -0.4 < c.z < 0.4:
            return 'Gelb'                          # Seitenaufkleber
        return 'Lack'
    k.huelle(sch, mf)
    # Kabine
    kab = [(0.66, 0.9, 0.8, 0.96, 0.88, 1.02), (0.2, 0.9, 0.8, 0.95, 0.84, 1.48), (-0.5, 0.9, 0.8, 0.95, 0.82, 1.5),
           (-1.06, 0.9, 0.8, 0.95, 0.86, 1.02)]

    def kmf(c, j):
        if c.z > 0.2:
            return 'Scheibe' if j in (4, 5) else 'Lack'
        if c.z > -0.5:
            return 'Scheibe' if j in (2, 7) else 'Lack'
        return 'Scheibe' if j in (4, 5) else 'Lack'
    k.huelle([(z, kabinen_schnitt(wb * 0.92, 0.75, 1.02, ws * 0.92, wr * 0.92, d)) for z, wb, _, ws, wr, d in kab], kmf)
    # Frontsplitter, Grill, Lichtschlitze, Heckdiffusor, Rücklichtband, Auspuff
    k.platte([(-1.05, 1.42), (1.05, 1.42), (0.95, 1.78), (-0.95, 1.78)], (0, 0.2, 0), (1, 0, 0), (0, 0, -1), 0.05, 'Dekor',
             fase=0.015)
    k.kiste((0, 0.36, 1.64), (1.7, 0.18, 0.1), 'Dekor', fase=0.04)              # breiter Lufteinlass in der Schürze
    for s in (-1, 1):
        k.kiste((s * 0.78, 0.36, 1.66), (0.14, 0.1, 0.06), 'Licht', fase=0.02)   # Nebelscheinwerfer im Einlass
        k.kiste((s * 0.68, 0.76, 1.6), (0.36, 0.07, 0.12), 'Licht', fase=0.02, drehung=(0.45, 0, 0))
        k.kiste((s * 0.68, 0.78, -1.6), (0.48, 0.09, 0.06), 'Ruecklicht', fase=0.02)
        k.platte([(-1.4, 0.2), (-1.7, 0.2), (-1.7, 0.36)], (s * 0.3, 0, 0), (0, 0, 1), (0, 1, 0), 0.04, 'Dekor')
    for s in (-1, 1):  # Außenspiegel
        k.zylinder((s * 0.84, 0.92, 0.46), (s * 0.98, 1.0, 0.46), 0.022, 'Dekor', segs=5)
        k.kiste((s * 1.0, 1.02, 0.46), (0.1, 0.1, 0.13), 'Lack', fase=0.03)
    k.zylinder((-0.6, 0.34, -1.5), (-0.62, 0.32, -1.76), 0.085, 'Alu', segs=10, deckel=False)
    k.zylinder((-0.62, 0.32, -1.74), (-0.62, 0.32, -1.76), 0.055, 'Dekor', segs=10)
    # GT-Flügel auf Schwanenhals-Haltern
    fl = [(0, 0), (0.08, 0.07), (0.38, 0.08), (0.52, 0.03), (0.52, 0.0), (0.06, -0.03)]
    k.platte([(-z, y) for z, y in fl], (0, 1.5, -1.18), (0, 0, 1), (0, 1, 0), 2.1, 'Lack', fase=0.02, segs=2)
    for s in (-1, 1):
        k.platte([(-1.1, -0.12), (-1.8, -0.12), (-1.8, 0.2), (-1.14, 0.18)], (s * 1.07, 1.5, 0), (0, 0, 1), (0, 1, 0), 0.04,
                 'Dekor', fase=0.015)
        k.platte([(-1.3, 0.92), (-1.42, 0.92), (-1.5, 1.52), (-1.38, 1.52)], (s * 0.5, 0, 0), (0, 0, 1), (0, 1, 0), 0.05,
                 'Chassis', fase=0.012)
    A.nummer.nummernfeld((0, 1.585, -1.42), 0.42, 0.34, neigung=-0.05)
    # Fahrwerk unter den Kotflügeln
    for s in (-1, 1):
        for z in (WZ, -WZ):
            c.platte([(0.3, z - 0.2), (0.3, z + 0.2), (TX - 0.24, z + 0.07), (TX - 0.24, z - 0.07)], (0, 0.3, 0),
                     (s, 0, 0), (0, 0, -1), 0.05, 'Chassis')
            c.kiste((s * (TX - 0.2), R, z), (0.08, 0.3, 0.14), 'Blau', fase=0.02)
            daempfer(c, (s * (TX - 0.32), 0.33, z - 0.08), (s * 0.5, 0.78, z - 0.14), 0.04)
    ant = A.teil('antenne', ursprung=(0.55, 1.02, -1.2), eltern='karosse')
    ant.zylinder((0.55, 0.98, -1.2), (0.55, 1.9, -1.2), 0.013, 'Chassis', segs=6, r2=0.009)
    ant.kugel((0.55, 1.93, -1.2), 0.055, 'Gelb', segs=8, ringe=5)
    return A


# ================================================================== 5. Brocken (Monstertruck)
def baue_brummer():
    A = Auto('brummer', (0.35, 0.75, 0.05))
    k, c = A.karosse, A.chassis
    R, TX, WZ = 0.767, 1.104, 0.943
    for nm, x, z in [('rad_vl', TX, WZ), ('rad_vr', -TX, WZ), ('rad_hl', TX, -WZ), ('rad_hr', -TX, -WZ)]:
        rad(A, nm, (x, R, z), R, 0.62, 1 if x > 0 else -1, 'monster', felge='Chrom', speichen=6, segs=18)
    # Leiterrahmen, Unterfahrschutz, Rammbügel
    for s in (-1, 1):
        k.kiste((s * 0.34, 0.98, 0.0), (0.1, 0.16, 2.8), 'Chassis', fase=0.03)
    for z in (1.2, 0.4, -0.5, -1.2):
        k.kiste((0, 0.98, z), (0.62, 0.1, 0.1), 'Chassis')
    k.rohr([(0.55, 0.95, 1.4), (0.6, 1.0, 1.66), (0.3, 1.0, 1.75), (-0.3, 1.0, 1.75), (-0.6, 1.0, 1.66),
            (-0.55, 0.95, 1.4)], 0.05, 'Chrom', n=8)
    k.rohr([(0.5, 1.22, 1.68), (0.5, 0.98, 1.72)], 0.04, 'Chrom', n=6)
    k.rohr([(-0.5, 1.22, 1.68), (-0.5, 0.98, 1.72)], 0.04, 'Chrom', n=6)
    k.rohr([(0.55, 0.98, -1.4), (0.6, 1.02, -1.64), (-0.6, 1.02, -1.64), (-0.55, 0.98, -1.4)], 0.05, 'Chrom', n=8)
    # Karosserie (Pick-up): Unterteil
    st = [(1.58, 0.66, 1.18, 1.46, 1.3), (1.48, 0.76, 1.12, 1.6, 1.34), (1.1, 0.8, 1.1, 1.66, 1.36),
          (0.5, 0.8, 1.1, 1.68, 1.38), (-0.4, 0.8, 1.1, 1.68, 1.38), (-1.38, 0.8, 1.1, 1.66, 1.38),
          (-1.5, 0.72, 1.14, 1.6, 1.36)]

    def mf(c, j):
        if c.z < -0.45 and 6 <= j <= 9 and c.y > 1.6:
            return 'Dekor'                         # Ladefläche
        if 1.24 < c.y < 1.36 and j >= 0 and j in (2, 3, 12, 13):
            return 'Gelb'                          # Flammen-/Zierstreifen
        if c.y < 1.18 and j >= 0:
            return 'Dekor'
        return 'Lack'
    k.huelle([(z, schnitt(w, yb, yt, ym, n=16, e=3.4, oben=0.92, unten=0.96)) for z, w, yb, yt, ym in st], mf)
    # Ladeflächen-Bordwände
    for s in (-1, 1):
        k.kiste((s * 0.72, 1.72, -0.95), (0.08, 0.1, 1.05), 'Lack', fase=0.03)
    k.kiste((0, 1.72, -1.44), (1.5, 0.1, 0.08), 'Lack', fase=0.03)
    # Kabine
    kab = [(0.6, 0.74, 1.6, 0.72, 0.7, 1.7), (0.3, 0.74, 1.6, 0.72, 0.64, 2.12), (-0.25, 0.74, 1.6, 0.72, 0.64, 2.14),
           (-0.42, 0.74, 1.6, 0.72, 0.64, 2.12), (-0.46, 0.74, 1.6, 0.72, 0.68, 1.72)]

    def kmf(c, j):
        if c.z > 0.3:
            return 'Scheibe' if j in (4, 5) else 'Lack'
        if c.z > -0.42:
            return 'Scheibe' if j in (2, 7) else 'Lack'
        return 'Scheibe' if j in (4, 5) else 'Lack'
    k.huelle([(z, kabinen_schnitt(wb, 1.5, 1.7, ws, wr, d)) for z, wb, _, ws, wr, d in kab], kmf)
    # Kühlergrill mit Chromstäben, eckige Scheinwerfer, Lichtbalken auf dem Dach
    k.kiste((0, 1.36, 1.58), (0.9, 0.24, 0.06), 'Dekor', fase=0.02)
    for i in range(3):
        k.kiste((0, 1.29 + i * 0.07, 1.61), (0.86, 0.025, 0.03), 'Chrom')
    for s in (-1, 1):
        k.kiste((s * 0.56, 1.42, 1.57), (0.2, 0.12, 0.06), 'Licht', fase=0.02)
        k.kiste((s * 0.62, 1.4, -1.52), (0.14, 0.16, 0.05), 'Ruecklicht', fase=0.02)
    k.kiste((0, 2.2, 0.25), (1.1, 0.1, 0.12), 'Dekor', fase=0.03)
    for i in range(4):
        k.zylinder((-0.39 + i * 0.26, 2.2, 0.31), (-0.39 + i * 0.26, 2.2, 0.34), 0.045, 'Licht', segs=8)
    for s in (-1, 1):
        k.kiste((s * 0.45, 2.16, 0.2), (0.05, 0.08, 0.06), 'Chassis')
    # Überrollbügel auf der Ladefläche und Auspuffrohre hinter der Kabine
    k.rohr([(0.68, 1.72, -0.7), (0.62, 2.08, -0.72), (-0.62, 2.08, -0.72), (-0.68, 1.72, -0.7)], 0.045, 'Chrom', n=8)
    for s in (-1, 1):
        k.rohr([(s * 0.42, 1.72, -0.58), (s * 0.42, 2.25, -0.58)], 0.05, 'Chrom', n=8)
    A.nummer.nummernfeld((0, 1.695, 1.0), 0.46, 0.4, neigung=0.04)
    # Fahrwerk: Starrachsen mit Differential, Längslenker, je Rad zwei Dämpfer
    for z in (WZ, -WZ):
        c.zylinder((-TX + 0.3, R, z), (TX - 0.3, R, z), 0.07, 'Alu', segs=8)
        c.kugel((0.08, R, z), 0.19, 'Alu', segs=10, ringe=7, skala=(0.9, 1, 1))
        d = -0.55 if z > 0 else 0.55
        for s in (-1, 1):
            c.rohr([(s * 0.42, R, z), (s * 0.34, 0.92, z + d)], 0.035, 'Chassis', n=6)
            c.kiste((s * (TX - 0.32), R, z), (0.1, 0.24, 0.24), 'Blau', fase=0.03)
            dz = -0.16 if z > 0 else 0.16
            daempfer(c, (s * 0.62, R + 0.05, z + dz), (s * 0.42, 1.08, z + dz * 1.8), 0.06)
    ant = A.teil('antenne', ursprung=(0.6, 1.78, -1.3), eltern='karosse')
    ant.zylinder((0.6, 1.74, -1.3), (0.6, 2.7, -1.3), 0.014, 'Chassis', segs=6, r2=0.01)
    ant.kugel((0.6, 2.73, -1.3), 0.06, 'Lack', segs=8, ringe=5)
    return A


BAUPLAENE = {'buggy': baue_buggy, 'pfeil': baue_pfeil, 'kart': baue_kart, 'schlitten': baue_schlitten,
             'brummer': baue_brummer}


# ------------------------------------------------------------------ Blender-Objekte, Export
SPIEL_ZU_BLENDER = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))


def erzeuge(auto):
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
        objs[t.name] = (ob, t)
    for name, (ob, t) in objs.items():
        eltern = objs[t.eltern][0] if t.eltern else wurzel
        ob.parent = eltern
        welt = SPIEL_ZU_BLENDER @ t.ursprung
        ob.location = welt - (SPIEL_ZU_BLENDER @ objs[t.eltern][1].ursprung if t.eltern else V())
    lack = bpy.data.materials['Lack']
    b = lack.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*auto.lack, 1)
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
    dreiecke = 0
    for m in js['meshes']:
        for p in m['primitives']:
            dreiecke += js['accessors'][p['indices']]['count'] // 3
    return dreiecke, len(daten) / 1024


# ------------------------------------------------------------------ Bühne und Render
def buehne(kamera, ziel, aufl, samples, linse=50):
    sc = bpy.context.scene
    # Weicher, warmer Boden; der Horizont verschwimmt im Weltlicht
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0))
    boden = bpy.context.object
    m = bpy.data.materials.new('Boden'); m.use_nodes = True
    bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = (0.8, 0.62, 0.45, 1)
    bs.inputs['Roughness'].default_value = 0.65
    boden.data.materials.append(m)
    w = bpy.data.worlds.new('Welt'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.98, 0.86, 0.72, 1)
    bg.inputs['Strength'].default_value = 0.55

    def licht(typ, pos, energie, groesse, farbe):
        bpy.ops.object.light_add(type=typ, location=pos)
        l = bpy.context.object
        l.data.energy = energie
        l.data.color = farbe
        if typ == 'AREA':
            l.data.size = groesse
        l.rotation_euler = (V(ziel) - l.location).to_track_quat('-Z', 'Y').to_euler()
        return l
    licht('AREA', (6, -5, 7), 1700, 6, (1.0, 0.84, 0.64))       # warmes Hauptlicht (Fenster)
    licht('AREA', (-7, -3, 3), 300, 6, (0.75, 0.85, 1.0))       # kühles Aufhelllicht
    licht('AREA', (-2, 7, 5), 900, 4, (1.0, 0.8, 0.6))          # Randlicht von hinten
    bpy.ops.object.camera_add(location=kamera)
    cam = bpy.context.object
    sc.camera = cam
    cam.rotation_euler = (V(ziel) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = linse
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.render.resolution_x, sc.render.resolution_y = aufl
    sc.render.resolution_percentage = 100
    try:
        sc.view_settings.view_transform = 'AgX'
        sc.view_settings.look = 'AgX - Punchy'
    except TypeError as f:
        print('Look nicht gesetzt:', f)


def kamera_fuer(wurzeln, richtung, faktor=0.8):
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
    return ziel + V(richtung).normalized() * radius * faktor / math.sin(math.radians(12.3)), ziel


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def baue_und_render(id, probe=False, render=True):
    leeren()
    auto = BAUPLAENE[id]()
    wurzel = erzeuge(auto)
    pfad = os.path.join(HIER, f'{id}.glb')
    exportiere(wurzel, pfad)
    dr, kb = glb_statistik(pfad)
    print(f'### {id}: {dr} Dreiecke, {kb:.0f} KB')
    if render:
        kam, ziel = kamera_fuer([wurzel], (4.3, -5.3, 3.3))
        buehne(kam, ziel, (640, 420) if probe else (1200, 800), 20 if probe else 56, linse=55)
        bpy.context.scene.render.filepath = os.path.join(HIER, f'probe_{id}.png' if probe else f'{id}.png')
        bpy.ops.render.render(write_still=True)
    return dr, kb


AUFSTELLUNG = [('pfeil', (0.85, 0.03, 0.04)), ('kart', (0.12, 0.62, 0.08)), ('buggy', (1.0, 0.36, 0.04)),
               ('schlitten', (0.08, 0.32, 0.9)), ('brummer', (0.42, 0.1, 0.78))]


def aufstellung(probe=False):
    """Gruppenbild: die exportierten GLB nebeneinander, jedes in einer anderen Lackfarbe."""
    leeren()
    wurzeln = []
    for i, (id, farbe) in enumerate(AUFSTELLUNG):
        vorher = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(HIER, f'{id}.glb'))
        neu = [o for o in bpy.data.objects if o not in vorher]
        for o in neu:
            for slot in getattr(o, 'material_slots', []):
                m = slot.material
                if m and m.name.startswith('Lack'):
                    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*farbe, 1)
        w = [o for o in neu if o.parent is None][0]
        w.location = ((i - 2) * 3.4 - 0.25, 0, 0)
        w.rotation_mode = 'XYZ'
        w.rotation_euler = (0, 0, math.radians(32))
        wurzeln.append(w)
    buehne((0, -17.0, 5.6), (0, 1.3, 0.75), (900, 350) if probe else (1800, 700), 20 if probe else 48, linse=35)
    bpy.context.scene.render.filepath = os.path.join(HIER, 'probe_aufstellung.png' if probe else 'aufstellung.png')
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:]]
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
