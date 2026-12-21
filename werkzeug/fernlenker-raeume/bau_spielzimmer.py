# -*- coding: utf-8 -*-
"""
Spielzimmer für Fernlenker 3.0. Läuft im Namensraum von raum.py (siehe main dort): ergänzt MAT,
hängt eigene Bau-Funktionen vorn in BAUPLAN ein und ersetzt huelle, wanddeko, kleinkram, buehne,
auto_kamera, ansichten und strecken_vorschau durch Spielzimmer-Fassungen.

Alle Maße kommen zur Laufzeit aus den Zimmerdaten (Möbel x/z/b/t/h, Strecken pk). Deko wird nur dort
gebaut, wo keine Strecke fährt (z.frei). Vormittagssonne durchs Fenster über dem Schreibtisch.
"""

# ================================================================== Materialien
MAT.update({
    'Parkett':     dict(f='#d6a874', r=0.4, k=0.25, mu='parkett', f2='#b9844f'),
    'Wand':        dict(f='#d3e8e1', r=0.9, mu='tapete', f2='#c6e0d8'),      # zartes Mint mit feinen Streifen
    'WandAkzent':  dict(f='#f7e4ad', r=0.9, mu='tapete', f2='#f1dc9c'),      # sonniges Gelb hinter dem Hochbett
    'Decke':       dict(f='#fbf6ec', r=0.95),
    'Vorhang':     dict(f='#f29a7e', r=0.8, s=0.6, d=True),
    'Himmel':      dict(f='#d6ecfb', r=1.0, e=('#d2ebff', 2.4)),
    'Huegel':      dict(f='#000000', r=1.0, e=('#a6d27f', 1.15)),
    'Baumferne':   dict(f='#000000', r=1.0, e=('#86bd6c', 1.0)),
    'Baumnah':     dict(f='#000000', r=1.0, e=('#649f54', 0.9)),
    'BucheHell':   dict(f='#e4c08c', r=0.45, k=0.3, mu='holz', f2='#c99f66'),
    'BettHolz':    dict(f='#ecd3a4', r=0.45, k=0.3, mu='holz', f2='#d2b07a'),
    'Sperrholz':   dict(f='#ead2a2', r=0.5, k=0.2, mu='holz', f2='#d1b07c'),
    'RegalWeiss':  dict(f='#f6f1e6', r=0.4, k=0.3),
    'RegalRueck':  dict(f='#e9e1d2', r=0.6),
    # Spielzeug-Kunststoff und lackiertes Holz mit sanftem Glanz
    'SpRot':       dict(f='#e5483c', r=0.32, k=0.5),
    'SpGelb':      dict(f='#f6c22f', r=0.32, k=0.5),
    'SpBlau':      dict(f='#2f7fd1', r=0.32, k=0.5),
    'SpGruen':     dict(f='#43ad5b', r=0.32, k=0.5),
    'SpOrange':    dict(f='#f38a2c', r=0.32, k=0.5),
    'SpLila':      dict(f='#8e62c8', r=0.32, k=0.5),
    'SpTuerkis':   dict(f='#2bb5ad', r=0.32, k=0.5),
    'SpRosa':      dict(f='#f283a8', r=0.32, k=0.5),
    'SpWeiss':     dict(f='#f8f5ee', r=0.35, k=0.4),
    'SpSchwarz':   dict(f='#2a2b30', r=0.45, k=0.3),
    'KlotzNatur':  dict(f='#e8c48d', r=0.55, k=0.15, mu='holz', f2='#cfa46a'),
    'KlotzRot':    dict(f='#dc5440', r=0.5, k=0.25, mu='holz', f2='#c4432f'),
    'KlotzBlau':   dict(f='#3a7fc9', r=0.5, k=0.25, mu='holz', f2='#2f6db0'),
    'KlotzGelb':   dict(f='#f2c34a', r=0.5, k=0.25, mu='holz', f2='#dcae38'),
    'KlotzGruen':  dict(f='#4ea95e', r=0.5, k=0.25, mu='holz', f2='#3f924f'),
    # Teppiche und Matten
    'TepGruen':    dict(f='#9ccb7c', r=0.95, s=1.0, mu='stoff'),
    'TepPark':     dict(f='#76b466', r=0.95, s=1.0),
    'TepStrasse':  dict(f='#7b7f88', r=0.95, s=0.8),
    'TepGehweg':   dict(f='#ecdfc2', r=0.95, s=0.8),
    'TepPlatz':    dict(f='#e3c79a', r=0.95, s=0.8),
    'TepSchatten': dict(f='#83b265', r=0.95, s=0.8),
    'SperreRot':   dict(f='#e23b30', r=0.4, k=0.3), 'SperreWeiss': dict(f='#fbf8f1', r=0.4, k=0.3),
    'TepLinie':    dict(f='#f6f2e6', r=0.95, s=0.8),
    'TepWasser':   dict(f='#6db6e3', r=0.9, s=0.8),
    'TepDachA':    dict(f='#d65a45', r=0.95), 'TepDachB': dict(f='#b5432f', r=0.95),
    'TepHausA':    dict(f='#f3d27a', r=0.95), 'TepHausB': dict(f='#e9e1cf', r=0.95),
    'MatteRot':    dict(f='#e2553f', r=0.75), 'MatteGelb': dict(f='#f3c443', r=0.75),
    'MatteBlau':   dict(f='#3d88d0', r=0.75), 'MatteGruen': dict(f='#52b264', r=0.75),
    'Rasen':       dict(f='#7cbf5e', r=0.8),
    # Bett, Stoffe
    'Laken':       dict(f='#fbf7ee', r=0.85, s=0.6, mu='stoff'),
    'Bettdecke':   dict(f='#8cc3e8', r=0.85, s=0.8, mu='stoff'),
    'Kopfkissen':  dict(f='#fff4dc', r=0.85, s=0.8, mu='stoff'),
    'Sitzsack':    dict(f='#e8641c', r=0.75, s=0.7, mu='stoff'),
    'Pluesch':     dict(f='#f7e6c4', r=0.95, s=1.0, mu='stoff'),
    'PlueschBlau': dict(f='#a9d3ee', r=0.95, s=1.0, mu='stoff'),
    'KisteBlau':   dict(f='#78acd9', r=0.9, s=0.8, mu='stoff'),
    'KisteGelb':   dict(f='#f2cf6a', r=0.9, s=0.8, mu='stoff'),
    'KisteRot':    dict(f='#e98371', r=0.9, s=0.8, mu='stoff'),
    'KisteGruen':  dict(f='#8cc485', r=0.9, s=0.8, mu='stoff'),
    'Griffloch':   dict(f='#5a4a40', r=0.9),
    'Seil':        dict(f='#dcc59a', r=0.9, s=0.5),
    'Polster':     dict(f='#f6c544', r=0.7, s=0.6),
    'Sprungtuch':  dict(f='#2c5fae', r=0.55, k=0.2),
    'Gestell':     dict(f='#9aa4b0', r=0.3, m=0.8),
    'TruheBlau':   dict(f='#4e86c4', r=0.45, k=0.35, mu='holz', f2='#3f75b0'),
    'Stern':       dict(f='#f6c94a', r=0.4, k=0.4),
    'Rutsche':     dict(f='#f2b731', r=0.22, k=0.7),
    'RutscheRand': dict(f='#e65b3d', r=0.25, k=0.6),
    'BadRandA':    dict(f='#3f8fd6', r=0.7, s=0.6),
    'BadRandB':    dict(f='#f6f2e8', r=0.7, s=0.6),
    'Pilzstiel':   dict(f='#f3ead6', r=0.5, k=0.3),
    'Holzspitze':  dict(f='#efd3a6', r=0.6),
    'PapierD':     dict(f='#f8f5ee', r=0.7, d=True),
    'Klebeband':   dict(f='#efe3b8', r=0.6, a=0.75),
    'Mine':        dict(f='#3a3a3e', r=0.5),
    'Glocke':      dict(f='#e8b84f', r=0.2, m=1.0),
    'Murmel1':     dict(f='#e7473c', r=0.1, k=1.0), 'Murmel2': dict(f='#2f86d6', r=0.1, k=1.0),
    'Murmel3':     dict(f='#3cb35a', r=0.1, k=1.0),
    'Wimpel1':     dict(f='#e5483c', r=0.8, s=0.5, d=True), 'Wimpel2': dict(f='#f6c22f', r=0.8, s=0.5, d=True),
    'Wimpel3':     dict(f='#2f7fd1', r=0.8, s=0.5, d=True), 'Wimpel4': dict(f='#43ad5b', r=0.8, s=0.5, d=True),
    # Kiesbetten (nur Vorschau)
    'KiesLego':    dict(f='#e5483c', r=0.35),
    'KiesSand':    dict(f='#e8d29a', r=1.0),
    'KiesKloetze': dict(f='#e8c48d', r=0.6),
    'KiesBaelle':  dict(f='#f6c22f', r=0.25),
})

SPIEL = ['SpRot', 'SpGelb', 'SpBlau', 'SpGruen', 'SpOrange', 'SpLila', 'SpTuerkis', 'SpRosa']
KLOETZE = ['KlotzNatur', 'KlotzRot', 'KlotzNatur', 'KlotzBlau', 'KlotzGelb', 'KlotzNatur', 'KlotzGruen']


# ================================================================== kleine Helfer
def frei_punkte(z, pts, y0, y1, r=1.0):
    return all(z.frei(px, pz, y0, y1, r=r) for px, pz in pts)


def frei_rechteck(z, x0, x1, z0, z1, y0, y1, r=0.5, schritt=2.0):
    nx = max(1, int((x1 - x0) / schritt))
    nz = max(1, int((z1 - z0) / schritt))
    for i in range(nx + 1):
        for k in range(nz + 1):
            if not z.frei(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * k / nz, y0, y1, r=r):
                return False
    return True


def flaeche(t, pts, mat, normal):
    """Flaches Vieleck (auch konkav) mit Normale in Richtung normal."""
    vs = [t.bm.verts.new(V(p)) for p in pts]
    f = t.face(vs, mat)
    f.normal_update()
    if f.normal.dot(V(normal)) < 0:
        f.normal_flip()
    return f


def strich(t, pts2, breite, abb, mat, normal):
    """Malstrich: Polylinie in einer Ebene (2D-Punkte, abb bildet nach 3D ab) als flaches Band."""
    n = len(pts2)
    links, rechts = [], []
    for i in range(n):
        a = pts2[max(i - 1, 0)]
        b = pts2[min(i + 1, n - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dy) or 1
        ox, oy = -dy / l * breite / 2, dx / l * breite / 2
        links.append(t.bm.verts.new(abb(pts2[i][0] + ox, pts2[i][1] + oy)))
        rechts.append(t.bm.verts.new(abb(pts2[i][0] - ox, pts2[i][1] - oy)))
    for i in range(n - 1):
        f = t.face([links[i], links[i + 1], rechts[i + 1], rechts[i]], mat)
        f.normal_update()
        if f.normal.dot(V(normal)) < 0:
            f.normal_flip()


def kreis2(cx, cy, r, n=16, a0=0.0, sx=1.0):
    return [(cx + math.cos(a0 + 2 * PI * k / n) * r * sx, cy + math.sin(a0 + 2 * PI * k / n) * r) for k in range(n)]


def stern2(cx, cy, r, zacken=5, innen=0.45, a0=-PI / 2):
    pts = []
    for k in range(zacken * 2):
        rr = r if k % 2 == 0 else r * innen
        a = a0 + PI * k / zacken
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    return pts


def rundrechteck2(cx, cy, a, b, r, n=3):
    return rundrechteck(cx, cy, a, b, r, n)


def prisma(t, pts2, abb, d0, d1, mat, mat_vorn=None, hinten=True):
    """Umriss pts2 (2D) wird von Tiefe d0 bis d1 extrudiert; abb(a, b, d) -> Spielkoordinaten."""
    A = [t.bm.verts.new(abb(a, b, d0)) for a, b in pts2]
    B = [t.bm.verts.new(abb(a, b, d1)) for a, b in pts2]
    n = len(pts2)
    fs = []
    for i in range(n):
        j = (i + 1) % n
        fs.append(t.face([A[i], A[j], B[j], B[i]], mat))
    if hinten:
        fs.append(t.face(list(reversed(A)), mat))
    fs.append(t.face(B, mat_vorn or mat))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    return A + B


def profil_zug(t, p0, p1, pts2, mat, oben=(0, 1, 0)):
    """Querschnitt pts2 (q, n) entlang der Strecke p0 -> p1 (gerade Leiste, Rinne, Bein)."""
    p0, p1 = V(p0), V(p1)
    d = (p1 - p0)
    L = d.length
    d.normalize()
    q = d.cross(V(oben))
    if q.length < 1e-4:
        q = d.cross(V((1, 0, 0)))
    q.normalize()
    nn = q.cross(d).normalized()
    return prisma(t, pts2, lambda a, b, s: p0 + q * a + nn * b + d * s, 0, L, mat)


def vierkant(r, rund=0.3):
    return rundrechteck(0, 0, r, r, rund, 1)


def boden_hoehe(z, x, zz):
    """Oberkante eines flachen Möbels (Teppich, Matte) an dieser Stelle, sonst 0."""
    y = 0.0
    for m in z.moebel:
        if m['art'] == 'flach' and abs(x - m['x']) < m['b'] / 2 and abs(zz - m['z']) < m['t'] / 2:
            y = max(y, flach_hoehe(m))
    return y


def flach_hoehe(m):
    """Teppich und Puzzlematte sind dünn (0,3), weil Bodenstrecken mit y = 0 über sie fahren."""
    return 0.3 if m['h'] <= 1.5 else m['h']


def strecken_auf(z, m, rand=0.0):
    """Punkte aller Strecken über dem Grundriss von m: [(strecke, index, x, z, y)]."""
    out = []
    for s in z.strecken:
        for i, p in enumerate(s['pk']):
            if abs(p[0] - m['x']) <= m['b'] / 2 + rand and abs(p[1] - m['z']) <= m['t'] / 2 + rand:
                out.append((s, i, p[0], p[1], p[2]))
    return out


# ================================================================== Spielzeug-Bausteine
def bauklotz(t, x, y, zz, hx, hy, hz, mat, dreh=0.0):
    """Holzbauklotz mit weichen Kanten, liegt mit der Unterseite auf y."""
    return t.klotz(x, zz, hx, hz, y, y + 2 * hy, mat, r=min(0.35, hx * 0.3, hz * 0.3), fo=min(0.3, hy * 0.4),
                   fu=min(0.25, hy * 0.3), n=1, m=1, dreh=dreh)


def walze(t, x, y, zz, r, h, mat, segs=14):
    k = min(0.3, r * 0.2, h * 0.3)
    return t.dreh(x, zz, [(0, y), (r - k, y), (r, y + k), (r, y + h - k), (r - k, y + h), (0, y + h)], mat, segs=segs)


def dreieckklotz(t, x, y, zz, b, h, tiefe, mat, dreh=0.0):
    cs, sn = math.cos(dreh), math.sin(dreh)
    def abb(a, bb, d):
        return V((x + a * cs - d * sn, y + bb, zz + a * sn + d * cs))
    return prisma(t, [(-b / 2, 0), (b / 2, 0), (0, h)], abb, -tiefe / 2, tiefe / 2, mat)


def bogenklotz(t, x, y, zz, b, h, tiefe, r_bogen, mat, dreh=0.0, n=8):
    """Bogenstein: Quader mit halbrundem Ausschnitt unten (Tor der Burg)."""
    pts = [(-b / 2, 0), (-r_bogen, 0)]
    for k in range(n + 1):
        a = PI - PI * k / n
        pts.append((math.cos(a) * r_bogen, math.sin(a) * r_bogen))
    pts += [(b / 2, 0), (b / 2, h), (-b / 2, h)]
    # doppelte Punkte am Bogenanfang/-ende entfernen
    sauber = []
    for p in pts:
        if not sauber or math.hypot(p[0] - sauber[-1][0], p[1] - sauber[-1][1]) > 1e-4:
            sauber.append(p)
    cs, sn = math.cos(dreh), math.sin(dreh)
    def abb(a, bb, d):
        return V((x + a * cs - d * sn, y + bb, zz + a * sn + d * cs))
    return prisma(t, sauber, abb, -tiefe / 2, tiefe / 2, mat)


def buntstift(t, p, richtung, mat, laenge=7.0, r=0.42):
    """Buntstift: sechseckiger Schaft, gespitztes Holz, farbige Mine. p = Ende, richtung = Achse."""
    lb = laenge - 1.6
    prof = [(0, 0), (r, 0), (r, lb), (r * 0.42, lb + 1.1), (r * 0.2, lb + 1.45), (0, laenge)]
    t.dreh(0, 0, prof, mat, segs=6, achse=(V(p), V(richtung)), mats=[mat, mat, 'Holzspitze', mat, mat], phase=PI / 6)


def buntstift_liegend(t, x, y, zz, winkel, mat, laenge=7.0):
    r = 0.42
    d = V((math.cos(winkel), 0, math.sin(winkel)))
    p = V((x, y + r * 0.87, zz)) - d * laenge / 2
    buntstift(t, p, d, mat, laenge, r)


def papierflieger(t, x, y, zz, winkel, gr=1.0, kipp=0.0):
    L, W, K = 7.0 * gr, 3.2 * gr, 1.3 * gr
    cs, sn = math.cos(winkel), math.sin(winkel)
    def P(a, b, c):   # a längs, b hoch, c quer
        c2 = c * math.cos(kipp) - b * math.sin(kipp)
        b2 = c * math.sin(kipp) + b * math.cos(kipp)
        return V((x + a * cs - c2 * sn, y + b2, zz + a * sn + c2 * cs))
    nase, mitte, kiel = P(L / 2, K, 0), P(-L / 2, K, 0), P(-L / 2, 0.15, 0)
    fl_l, fl_r = P(-L / 2, K + 0.35, -W), P(-L / 2, K + 0.35, W)
    vs = [t.bm.verts.new(p) for p in (nase, mitte, kiel, fl_l, fl_r)]
    t.face([vs[0], vs[3], vs[1]], 'PapierD')
    t.face([vs[0], vs[1], vs[4]], 'PapierD')
    t.face([vs[0], vs[1], vs[2]], 'PapierD')
    # zweite Kielhälfte leicht versetzt, damit es wie gefaltet aussieht
    k2 = t.bm.verts.new(P(-L / 2, 0.25, 0.25 * gr))
    t.face([vs[0], vs[1], k2], 'PapierD')


def malblock(t, x, y, zz, winkel, gr=1.0, motiv=0):
    """Malblock mit Spiralbindung und Kinder-Kritzeleien (Sonne, Haus, Wiese; keine Schrift)."""
    hb, ht = 5.5 * gr, 4.0 * gr
    t.klotz(x, zz, hb, ht, y, y + 0.55, 'KlotzBlau', r=0.25, n=1, dreh=winkel)       # Pappe
    t.klotz(x, zz, hb - 0.15, ht - 0.15, y + 0.55, y + 0.8, 'Papier', r=0.2, n=1, dreh=winkel)
    cs, sn = math.cos(winkel), math.sin(winkel)
    yy = y + 0.81
    def abb(a, b):
        return V((x + a * cs - b * sn, yy, zz + a * sn + b * cs))
    up = (0, 1, 0)
    # Spiralbindung oben
    for k in range(9):
        a = -hb + 0.9 + k * (2 * hb - 1.8) / 8
        p0, p1 = abb(a, -ht + 0.1), abb(a, -ht - 0.25)
        t.rohr([p0 + V((0, -0.05, 0)), p1 + V((0, 0.25, 0)), p1 + V((0, -0.45, 0))], 0.09, 'Gestell', n=4, deckel=False)
    s = gr
    if motiv == 0:
        # Sonne mit Strahlen
        flaeche(t, [abb(*p) for p in kreis2(-2.6 * s, -1.3 * s, 1.15 * s, 14)], 'SpGelb', up)
        for k in range(8):
            a = 2 * PI * k / 8
            strich(t, [(-2.6 * s + math.cos(a) * 1.5 * s, -1.3 * s + math.sin(a) * 1.5 * s),
                       (-2.6 * s + math.cos(a) * 2.2 * s, -1.3 * s + math.sin(a) * 2.2 * s)], 0.22 * s, abb, 'SpOrange', up)
        # Haus mit Dach und Tür
        strich(t, [(0.6 * s, 2.6 * s), (0.6 * s, 0.4 * s), (3.4 * s, 0.4 * s), (3.4 * s, 2.6 * s), (0.6 * s, 2.6 * s)], 0.22 * s, abb, 'SpRot', up)
        strich(t, [(0.3 * s, 0.6 * s), (2.0 * s, -1.2 * s), (3.7 * s, 0.6 * s)], 0.25 * s, abb, 'SpBlau', up)
        flaeche(t, [abb(1.7 * s, 2.6 * s), abb(2.4 * s, 2.6 * s), abb(2.4 * s, 1.5 * s), abb(1.7 * s, 1.5 * s)], 'KlotzNatur', up)
        # Wiese
        strich(t, [(-hb + 0.6 + k * 0.7, 3.1 * s + (0.4 if k % 2 else -0.3) * s) for k in range(int((2 * hb - 1.2) / 0.7))],
               0.22 * s, abb, 'SpGruen', up)
    else:
        # Regenbogen und Wolke
        for k, mt in enumerate(['SpRot', 'SpOrange', 'SpGelb', 'SpGruen', 'SpBlau']):
            rr = (3.4 - k * 0.42) * s
            strich(t, [(math.cos(PI + PI * j / 12) * rr, 2.2 * s + math.sin(PI + PI * j / 12) * rr) for j in range(13)],
                   0.36 * s, abb, mt, up)
        for cx, cy, rr in ((2.6, 2.4, 0.9), (3.4, 2.2, 0.7), (1.9, 2.6, 0.6)):
            flaeche(t, [abb(*p) for p in kreis2(cx * s, cy * s, rr * s, 12)], 'TepLinie', up)


def kreisel(t, x, y, zz, r=2.6, kipp=0.45, dreh=0.3):
    """Holzkreisel mit bunten Ringen, liegt schräg auf seinem Rand."""
    prof = [(0, 0), (r * 0.3, r * 0.25), (r * 0.75, r * 0.55), (r, r * 0.85), (r * 0.98, r * 1.05), (r * 0.7, r * 1.25),
            (r * 0.25, r * 1.35), (r * 0.2, r * 2.1), (r * 0.12, r * 2.2), (0, r * 2.2)]
    mats = ['KlotzNatur', 'KlotzRot', 'KlotzGelb', 'KlotzBlau', 'KlotzGruen', 'KlotzNatur', 'KlotzRot', 'KlotzRot', 'KlotzRot']
    vs = t.dreh(0, 0, prof, 'KlotzNatur', segs=18, achse=((x, y, zz), (0, 1, 0)), mats=mats)
    # kippen, bis der Rand den Boden berührt
    achse = V((math.cos(dreh), 0, math.sin(dreh)))
    t.drehe(vs, (x, y, zz), achse, kipp)
    tief = min(v.co.y for v in vs)
    for v in vs:
        v.co.y += y - tief


def stern_kissen(t, mitte, r, dicke, mat, dreh=0.0, kipp=(0.0, 0.0)):
    """Weiches Sternkissen (Kuschelkissen ohne Gesicht)."""
    ringe = []
    for s, yy in ((0.55, -0.5), (0.88, -0.38), (1.0, 0.0), (0.88, 0.38), (0.55, 0.5)):
        ring = []
        for a, b in stern2(0, 0, r * s, 5, 0.55, dreh):
            ring.append(V((a, yy * dicke, b)))
        ringe.append(ring)
    vs = t.loft(ringe, mat)
    for v in vs:
        v.co = Matrix.Rotation(kipp[0], 3, 'X') @ Matrix.Rotation(kipp[1], 3, 'Z') @ v.co + V(mitte)
    return vs


def ball(t, x, y, zz, r, mat, segs=8, ringe=5):
    t.kugel((x, y, zz), r, mat, segs=segs, ringe=ringe)


def noppenstein(t, x, y, zz, nx, nz, mat, dreh=0.0, e=1.6, hoehe=1.9):
    """Generischer Noppen-Baustein (keine Marke): Quader mit runden Noppen."""
    t.klotz(x, zz, nx * e / 2 - 0.05, nz * e / 2 - 0.05, y, y + hoehe, mat, r=0.2, fo=0.15, fu=0.1, n=1, m=1, dreh=dreh)
    cs, sn = math.cos(dreh), math.sin(dreh)
    for i in range(nx):
        for k in range(nz):
            a, b = (i - (nx - 1) / 2) * e, (k - (nz - 1) / 2) * e
            t.dreh(x + a * cs - b * sn, zz + a * sn + b * cs,
                   [(0, y + hoehe), (0.48, y + hoehe), (0.48, y + hoehe + 0.42), (0.4, y + hoehe + 0.5), (0, y + hoehe + 0.5)], mat, segs=8)


# ================================================================== Möbel
def baue_schreibtisch(z, m, t):
    """Kinderschreibtisch aus Buche: Platte genau auf h, vier Beine (weg von Strecken), Lampe und
    Stiftebecher hinten, Malblock und Buntstifte vorn – alles nur, wo keine Strecke fährt."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    dicke = 2.6
    R.klotz(t, 0, 0, hb, ht, h - dicke, h, 'Buche', r=2.5, fo=0.5, fu=0.5, n=4)
    ein = 3.5
    for su in (-1, 1):
        R.klotz(t, su * (hb - ein), 0, 0.6, ht - ein, h - dicke - 5, h - dicke, 'Buche', r=0.3, n=1)
    for sw in (-1, 1):
        R.klotz(t, 0, sw * (ht - ein), hb - ein, 0.6, h - dicke - 5, h - dicke, 'Buche', r=0.3, n=1)
    hb_x, ht_z = m['b'] / 2, m['t'] / 2
    for sx in (-1, 1):
        for sz in (-1, 1):
            ex, ez = bein_platz(z, m, sx, sz, ein, h - dicke)
            bx, bz = m['x'] + sx * (hb_x - ex), m['z'] + sz * (ht_z - ez)
            t.klotz(bx, bz, 1.4, 1.4, 1.0, h - dicke, 'Buche', r=0.7, n=2)
            t.klotz(bx, bz, 1.6, 1.6, 0, 1.0, 'SpWeiss', r=0.8, fo=0.3, n=2, m=1)
    # Fußstangen zwischen den Beinen links und rechts (nur wenn frei)
    for su in (-1, 1):
        a, b = R.p(su * (hb - ein), 7, -(ht - ein)), R.p(su * (hb - ein), 7, ht - ein)
        if z.frei(a.x, a.z, 5, 9, r=1) and z.frei(b.x, b.z, 5, 9, r=1):
            t.zylinder(a, b, 0.7, 'Buche', segs=8)
    # Schreibtischlampe hinten links (keine Gelenklampe: gerader Stiel, Pilzschirm)
    lampe = None
    u = -hb + 5
    while u < hb - 5:
        p = R.p(u, 0, ht - 4.5)
        if z.frei(p.x, p.z, h, h + 10, r=4.2):
            lampe = (u, p)
            break
        u += 1.5
    if lampe:
        u, p = lampe
        t.dreh(p.x, p.z, [(0, h), (3.4, h), (3.5, h + 0.5), (3.0, h + 1.2), (0.9, h + 1.6), (0, h + 1.6)], 'SpTuerkis', segs=22)
        t.zylinder((p.x, h + 1.4, p.z), (p.x, h + 15.5, p.z), 0.45, 'SpWeiss', segs=10)
        t.dreh(p.x, p.z, [(0, h + 14.4), (5.6, h + 14.4), (5.8, h + 14.9), (5.0, h + 17.0), (3.2, h + 19.2),
                          (1.2, h + 20.1), (0, h + 20.3)], 'SpTuerkis', segs=24)
        t.dreh(p.x, p.z, [(0, h + 14.5), (5.3, h + 14.5), (0, h + 18.6)], 'Schirm', segs=24)
        t.kugel((p.x, h + 20.6, p.z), 0.6, 'SpWeiss', segs=8, ringe=5)
        # Kabel nach hinten zur Wand
        q = R.p(u + 1.5, h + 0.3, ht - 1.0)
        t.rohr([R.p(u, h + 0.6, ht - 1.2), q, R.p(u + 2.5, h - 2.0, ht + 0.3), R.p(u + 3.5, h - 12, ht + 0.4)], 0.22, 'KabelWeiss', n=5)
    # Stiftebecher mit Buntstiften
    for u in [(lampe[0] + 8.5) if lampe else -hb + 6] + [-hb + 6 + k * 2.0 for k in range(25)]:
        p = R.p(u, 0, ht - 4.5)
        if abs(u) < hb - 3 and z.frei(p.x, p.z, h, h + 12, r=2.8):
            t.dreh(p.x, p.z, [(0, h), (2.1, h), (2.25, h + 0.4), (2.25, h + 5.6), (2.05, h + 5.7), (1.95, h + 0.9), (0, h + 0.9)],
                   'SpRot', segs=20)
            # Punkte auf dem Becher
            for k in range(6):
                a = 2 * PI * k / 6 + 0.4
                c = V((p.x + math.cos(a) * 2.26, h + 2.4 + (k % 2) * 1.8, p.z + math.sin(a) * 2.26))
                t.dreh(0, 0, [(0, 0), (0.45, 0), (0.38, 0.08), (0, 0.1)], 'SpWeiss', segs=8,
                       achse=(c, V((math.cos(a), 0, math.sin(a)))))
            for k, mt in enumerate(['SpBlau', 'SpGelb', 'SpGruen', 'SpOrange', 'SpLila', 'SpRosa', 'SpRot']):
                a = 2 * PI * k / 7
                rr = 0.9 if k < 6 else 0.0
                fuss = V((p.x + math.cos(a) * rr, h + 1.0, p.z + math.sin(a) * rr))
                d = V((math.cos(a) * 0.22 * (1 if k < 6 else 0) + 0.05, 1, math.sin(a) * 0.22 * (1 if k < 6 else 0))).normalized()
                buntstift(t, fuss, d, mt, laenge=8.0 + (k % 3) * 0.8)
            break
    # Malblock vorn und lose Buntstifte
    for u in malblock_stellen(R):
        p = R.p(u, 0, -(ht - 4.1))
        ecken = [R.xz(u + a, -(ht - 4.1) + b) for a in (-5.2, 0, 5.2) for b in (-3.6, 3.6)]
        if frei_punkte(z, ecken, h, h + 2, r=0.4):
            wink = math.atan2(R.a[1], R.a[0]) + 0.1
            malblock(t, p.x, h, p.z, wink, gr=0.82, motiv=0)
            for k, (du, dw, dr, mt) in enumerate([(-7.5, 0.6, 0.5, 'SpBlau'), (7.4, -0.4, -0.9, 'SpGruen'), (9.0, 0.9, 1.3, 'SpGelb')]):
                q = R.p(u + du, 0, -(ht - 4.1) + dw)
                if z.frei(q.x, q.z, h, h + 1.5, r=3.4) and abs(u + du) < hb - 3:
                    buntstift_liegend(t, q.x, h, q.z, wink + dr, mt, laenge=6.0)
            break


def malblock_stellen(R):
    hb = R.breite / 2
    return [hb * 0.35, hb * 0.1, -hb * 0.2, hb * 0.6, -hb * 0.5]


def baue_murmelbahn(z, m, t):
    """Holz-Murmelturm: Bodenplatte, vier Pfosten, bunte Zickzack-Rinnen mit Murmeln, oben eine Glocke."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    t.klotz(cx, cz, hb, ht, 0, 2.2, 'BucheHell', r=1.2, fo=0.6, fu=0.3, n=3)
    # Auffangschale vorn
    t.klotz(cx, cz + ht - 2.6, hb - 2.0, 1.8, 2.2, 3.2, 'Buche', r=0.8, fo=0.3, n=2, m=1)
    for k, mt in enumerate(['Murmel1', 'Murmel2', 'Murmel3']):
        ball(t, cx - 3 + k * 2.4, 3.3, cz + ht - 2.6, 0.75, mt, segs=10, ringe=6)
    pf = 0.85
    for sx in (-1, 1):
        for sz in (-1, 1):
            px, pz = cx + sx * (hb - 1.4), cz + sz * (ht - 1.4)
            t.klotz(px, pz, pf, pf, 2.0, h - 1.6, 'Buche', r=0.4, n=2)
            t.kugel((px, h - 1.0, pz), 1.0, 'KlotzRot', segs=10, ringe=6)
    # Querstreben oben
    for sz in (-1, 1):
        t.klotz(cx, cz + sz * (ht - 1.4), hb - 1.4, 0.5, h - 3.2, h - 2.2, 'Buche', r=0.2, n=1)
    for sx in (-1, 1):
        t.klotz(cx + sx * (hb - 1.4), cz, 0.5, ht - 1.4, h - 3.2, h - 2.2, 'Buche', r=0.2, n=1)
    # Zickzack-Rinnen auf der Süd- und Ostseite (abwechselnd), dazwischen auf der Nord-/Westseite
    rinne = [(-1.2, -0.5), (1.2, -0.5), (1.2, 0.6), (0.85, 0.6), (0.85, -0.1), (-0.85, -0.1), (-0.85, 0.6), (-1.2, 0.6)]
    farben = ['KlotzRot', 'KlotzGelb', 'KlotzBlau', 'KlotzGruen']
    y = h - 6.0
    k = 0
    seiten = [(0, 1), (1, 0), (0, -1), (-1, 0)]
    while y > 5:
        sd = seiten[k % 4]
        lr = 1 if k % 2 == 0 else -1
        if sd[1] != 0:
            zz = cz + sd[1] * (ht - 0.2)
            a = V((cx - lr * (hb - 2.4), y, zz))
            b = V((cx + lr * (hb - 2.4), y - 3.0, zz))
        else:
            xx = cx + sd[0] * (hb - 0.2)
            a = V((xx, y, cz - lr * (ht - 2.4)))
            b = V((xx, y - 3.0, cz + lr * (ht - 2.4)))
        profil_zug(t, a, b, rinne, farben[k % 4])
        if k in (1, 4):
            s = 0.62
            q = a + (b - a) * s
            ball(t, q.x, q.y + 0.75, q.z, 0.72, ['Murmel2', 'Murmel3'][k % 2], segs=10, ringe=6)
        y -= 6.2
        k += 1
    # Trichter und Glocke oben, wenn dort Luft ist
    if z.frei(cx, cz, h, h + 7, r=3.5):
        t.dreh(cx, cz, [(0.8, h - 1.2), (1.0, h - 1.2), (3.2, h + 1.0), (3.0, h + 1.1), (0.7, h - 0.9)], 'KlotzGelb', segs=18)
    gx, gz = cx - hb + 2.5, cz - ht + 2.5
    if z.frei(gx, gz, h, h + 8, r=2.5):
        t.zylinder((gx, h - 1.0, gz), (gx, h + 4.5, gz), 0.3, 'Buche', segs=6)
        t.dreh(gx, gz, [(0, h + 1.4), (1.9, h + 1.4), (1.7, h + 2.0), (1.3, h + 3.2), (0.8, h + 3.8), (0, h + 3.9)], 'Glocke', segs=16)


def baue_spielzeugregal(z, m, t):
    """Würfelregal (Spalten × Zeilen aus den Details) mit Stoffkisten, Brettspielen, Büchern,
    Bauklötzen und einem Wolkenkissen; oben ein Holz-Xylophon."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    det = m.get('details', '')
    mt = re.search(r'(\d+)\s*[×x]\s*(\d+)\s*Fächer', det)
    spalten, zeilen = (int(mt.group(1)), int(mt.group(2))) if mt else (2, 4)
    d, sockel = 1.6, 2.4
    holz = 'RegalWeiss'
    for su in (-1, 1):
        R.klotz(t, su * (hb - d / 2), 0, d / 2, ht, 0, h - d, holz, r=0.3, n=1)
    R.klotz(t, 0, 0, hb, ht, h - d, h, holz, r=0.8, fo=0.5, fu=0.2, n=2, m=1)
    R.klotz(t, 0, ht - 0.35, hb - d, 0.35, 0, h - d, 'RegalRueck', n=0)
    R.klotz(t, 0, -0.6, hb - d, ht - 0.6, 0, sockel, 'BucheHell', r=0.2, n=0)
    fb = (R.breite - (spalten + 1) * d) / spalten
    fh = (h - d - sockel - (zeilen - 1) * d) / zeilen
    for j in range(1, zeilen):
        y1 = sockel + j * fh + (j - 1) * d
        R.klotz(t, 0, -0.05, hb - d + 0.05, ht - 0.25, y1, y1 + d, holz, n=0)
    for i in range(1, spalten):
        u = -hb + d + i * fb + (i - 1) * d + d / 2
        R.klotz(t, u, -0.05, d / 2, ht - 0.25, sockel, h - d, holz, n=0)
    inhalt = ['kiste:KisteBlau', 'spiele', 'kiste:KisteGelb', 'kuschel', 'buecher', 'kiste:KisteRot', 'kloetze', 'kiste:KisteGruen']
    rnd = random.Random(17)
    k = 0
    for j in range(zeilen):
        y0 = sockel + j * (fh + d)
        y1 = y0 + fh
        for i in range(spalten):
            u0 = -hb + d + i * (fb + d)
            uc = u0 + fb / 2
            was = inhalt[k % len(inhalt)]
            k += 1
            x, zz = R.xz(uc, 0)
            if not z.frei(x, zz, y0, y1, r=fb / 2):
                continue
            if was.startswith('kiste'):
                mat = was.split(':')[1]
                kh = fh - 1.0
                wc = -0.6
                R.klotz(t, uc, wc, fb / 2 - 0.7, ht - 1.2, y0, y0 + kh, mat, r=1.2, fo=0.9, fu=0.4, n=3, m=2, wulst=0.35)
                # Griffloch vorn
                vorn = wc - (ht - 1.2) - 0.03
                pts = [R.p(uc + a, y0 + kh - 3.2 + b, vorn) for a, b in rundrechteck(0, 0, 2.6, 0.75, 0.7, 3)]
                flaeche(t, pts, 'Griffloch', (-R.d[0], 0, -R.d[1]))
                # Stoffschlaufe an der Kante
                t.rohr([R.p(uc + 4.5, y0 + kh - 0.2, vorn + 0.5), R.p(uc + 4.9, y0 + kh + 0.9, vorn - 0.2),
                        R.p(uc + 5.3, y0 + kh - 0.2, vorn + 0.5)], 0.25, 'Seil', n=5)
            elif was == 'spiele':
                yy = y0
                for kk, (mt2, band) in enumerate([('Buch2', 'SpGelb'), ('Buch8', 'SpWeiss'), ('Buch4', 'SpRot')]):
                    hh = [2.6, 2.0, 2.3][kk]
                    if yy + hh > y1 - 1:
                        break
                    R.klotz(t, uc + (kk - 1) * 0.6, -0.4 + kk * 0.3, fb / 2 - 1.5 - kk * 0.8, ht - 2.0 - kk * 0.6, yy, yy + hh, mt2,
                            r=0.25, fo=0.1, n=1, m=1)
                    R.klotz(t, uc + (kk - 1) * 0.6, -0.4 + kk * 0.3, fb / 2 - 1.4 - kk * 0.8, ht - 1.9 - kk * 0.6, yy + hh * 0.35,
                            yy + hh * 0.6, band, r=0.25, n=1)
                    yy += hh
            elif was == 'kuschel':
                # Wolkenkissen (ohne Gesicht)
                for (du, dy, dw, rr, mt2) in ((-4.5, 4.0, 0, 4.6, 'Pluesch'), (2.5, 5.2, 0.4, 5.6, 'Pluesch'),
                                              (8.5, 3.6, 0.2, 3.8, 'Pluesch'), (-9.0, 3.0, 0.5, 3.0, 'Pluesch')):
                    p = R.p(uc + du, y0 + dy, -1.0 + dw)
                    t.kissen((p.x, p.y, p.z), (rr, rr * 0.95, 4.0), mt2, e=0.9, segs=16, ringe=9)
                # kleiner Stoffball daneben
                p = R.p(uc + 11.5, y0 + 2.2, -3.5)
                t.kugel((p.x, p.y, p.z), 2.2, 'PlueschBlau', segs=14, ringe=8)
            elif was == 'buecher':
                u = u0 + 0.6
                while u < u0 + fb - 1.2:
                    bh = min(fh - 1.0, rnd.uniform(9.5, 13.5))
                    bd = rnd.uniform(1.1, 2.2)
                    if u + bd > u0 + fb - 0.6:
                        break
                    bt = min(ht - 1.5, rnd.uniform(6.5, 8.0))
                    R.klotz(t, u + bd / 2, -ht + bt + 1.2, bd / 2 - 0.05, bt, y0, y0 + bh, rnd.choice(['Buch%d' % i for i in range(1, 9)]),
                            r=0.12, n=1)
                    u += bd
                    if 0.48 < (u - u0) / fb < 0.56:
                        # ein schräg angelehntes Buch und eine Lücke
                        u += 3.0
            elif was == 'kloetze':
                yy = y0
                for kk, (hx, hy, mt2) in enumerate([(4.0, 1.4, 'KlotzNatur'), (3.0, 1.4, 'KlotzRot'), (3.0, 1.4, 'KlotzBlau'),
                                                    (2.0, 1.4, 'KlotzGelb')]):
                    q = R.p(uc - 4 + kk * 0.2, 0, -0.5)
                    bauklotz(t, q.x, yy, q.z, hx, hy, 2.2, mt2, dreh=0.1 * kk)
                    yy += 2 * hy
                q = R.p(uc + 6, 0, -1.0)
                walze(t, q.x, y0, q.z, 1.8, 5.0, 'KlotzGruen', segs=14)
                dreieckklotz(t, q.x, y0 + 5.0, q.z, 4.0, 3.0, 3.0, 'KlotzRot', dreh=math.atan2(R.a[1], R.a[0]))
    # Holz-Xylophon obendrauf
    p = R.p(0, h, -1)
    if z.frei(p.x, p.z, h, h + 5, r=10):
        wink = math.atan2(R.a[1], R.a[0])
        for sg in (-1, 1):
            q = R.p(0, h, -1 + sg * 3.2)
            vs = t.klotz(q.x, q.z, 9.0 if abs(R.a[0]) > 0.5 else 0.7, 0.7 if abs(R.a[0]) > 0.5 else 9.0, h, h + 1.4, 'KlotzNatur',
                         r=0.4, fo=0.3, n=1, m=1)
        for kk, mt2 in enumerate(['SpRot', 'SpOrange', 'SpGelb', 'SpGruen', 'SpBlau', 'SpLila']):
            u = -7.0 + kk * 2.8
            L = 5.6 - kk * 0.45
            q = R.p(u, 0, -1)
            R.klotz(t, u, -1, 1.1, L, h + 1.4, h + 2.2, mt2, r=0.35, fo=0.25, n=2, m=1)
            for sg in (-1, 1):
                c = R.p(u, h + 2.25, -1 + sg * 3.2)
                t.kugel((c.x, c.y, c.z), 0.22, 'Messing', segs=6, ringe=4)
        # zwei Schlegel
        for sg, du in ((1, 2.0), (-1, -3.0)):
            a, b = R.p(du, h + 0.5, -7.0), R.p(du + 6.5 * sg * 0.3, h + 0.4, -7.0 - 5.5)
            t.zylinder(a, b, 0.22, 'KlotzNatur', segs=6)
            t.kugel((a.x, a.y + 0.2, a.z), 0.8, 'SpRot', segs=10, ringe=6)


def strecke_auf_teppich(z, m):
    """Die Strecke, deren Verlauf der Teppich als Straße druckt (Feld 'teppich' in den Zimmerdaten, sonst die längste darauf)."""
    for s in z.strecken:
        if s.get('teppich') == m['id']:
            return s
    zahl = {}
    for (s, _, _, _, y) in strecken_auf(z, m):
        if y < 1:
            zahl[s['id']] = zahl.get(s['id'], 0) + 1
    return next((s for s in z.strecken if zahl and s['id'] == max(zahl, key=zahl.get)), None)


def strassen_linie(s):
    """Punkte, Querrichtungen und Bogenlängen der Strecke, dazu Länge und eine Funktion bei(s) -> (Punkt, Fahrtrichtung, quer)."""
    P = [V((p[0], 0, p[1])) for p in s['pk']]
    N = len(P)
    F, R, D = [], [], [0.0]
    for i in range(N):
        f = P[(i + 1) % N] - P[(i - 1) % N]
        f.normalize()
        F.append(f)
        R.append(V((-f.z, 0, f.x)))
        D.append(D[-1] + (P[(i + 1) % N] - P[i]).length)
    def bei(w):
        w %= D[-1]
        for i in range(N):
            if D[i + 1] >= w:
                q = P[i] + (P[(i + 1) % N] - P[i]) * ((w - D[i]) / max(D[i + 1] - D[i], 1e-6))
                f = (F[i] + (F[(i + 1) % N] - F[i]) * ((w - D[i]) / max(D[i + 1] - D[i], 1e-6))).normalized()
                return q, f, V((-f.z, 0, f.x))
        return P[0], F[0], R[0]
    return P, R, D, bei


def absperrgitter(t, x, zz, dx, dz, breit, y=0.3):
    """Rot-weiße Absperrschranke aus Holz quer über die Straße: zwei Bretter mit Feldern, zwei Füße, davor zwei Pylonen."""
    d, q = V((dx, 0, dz)), V((-dz, 0, dx))
    c = V((x, 0, zz))
    dreh = math.atan2(q.z, q.x)
    felder = 6
    fb = (breit - 0.6) / felder
    for k in range(felder):
        p = c + q * ((k - (felder - 1) / 2) * fb)
        for lage, (y0, y1) in enumerate(((1.5, 2.6), (0.55, 1.15))):
            t.klotz(p.x, p.z, fb / 2, 0.28, y + y0, y + y1, 'SperreRot' if (k + lage) % 2 == 0 else 'SperreWeiss', n=0, dreh=dreh)
    for sg in (-1, 1):
        p = c + q * (sg * breit * 0.36)
        t.klotz(p.x, p.z, 0.3, 1.25, y, y + 0.4, 'KlotzNatur', n=0, dreh=dreh)
        t.klotz(p.x, p.z, 0.26, 0.36, y + 0.4, y + 2.9, 'KlotzNatur', n=0, dreh=dreh)
        h = c + q * (sg * breit * 0.27) + d * 2.4
        t.klotz(h.x, h.z, 0.75, 0.75, y, y + 0.2, 'SpOrange', n=0)
        t.dreh(h.x, h.z, [(0.55, y + 0.2), (0.38, y + 0.85), (0.27, y + 1.25), (0.1, y + 1.9), (0, y + 1.92)], 'SpOrange', segs=8,
               mats=['SpOrange', 'SperreWeiss', 'SpOrange', 'SpOrange'])


def baue_strassenteppich(z, m, t):
    """Ganz normaler Spielteppich mit aufgedruckter Hafenstadt: Straßennetz mit Kreuzungen, Zebrastreifen und Kreisverkehr
    (Felder 'strassen' und 'kreisel' in den Zimmerdaten). Die Rennstrecke entsteht erst durch die Absperrungen
    ('sperren', gerechnet in absperrung.mjs). Dünn (0,3), weil der Kurs auf y = 0 liegt."""
    hh = 0.08     # Unterlage dünn, darüber liegen die Drucklagen; LAGE spreizt sie, sonst flimmern sie im Spiel
    LAGE = 8.5
    hb, ht = m['b'] / 2, m['t'] / 2
    x0, x1, z0, z1 = m['x'] - hb, m['x'] + hb, m['z'] - ht, m['z'] + ht
    t.klotz(m['x'], m['z'], hb, ht, 0, hh, 'TepGehweg', r=4, fo=0.12, n=4, m=1, unten=False)     # eingefasste Kante
    up = (0, 1, 0)
    y = hh + 0.002
    flaeche(t, [(a, y, b) for a, b in rundrechteck(m['x'], m['z'], hb - 1.2, ht - 1.2, 3.2, 4)], 'TepGruen', up)
    s = strecke_auf_teppich(z, m)
    if not s:
        return
    P, R, D, bei = strassen_linie(s)
    N, halb, L = len(P), s['breite'] / 2, D[-1]
    def band(q0, q1, yy, mat):
        A = [t.bm.verts.new(P[i] + R[i] * q0 + V((0, yy, 0))) for i in range(N)]
        B = [t.bm.verts.new(P[i] + R[i] * q1 + V((0, yy, 0))) for i in range(N)]
        for i in range(N):
            j = (i + 1) % N
            f = t.face([A[i], A[j], B[j], B[i]], mat)
            f.normal_update()
            if f.normal.y < 0:
                f.normal_flip()
    sb = m.get('strassenbreite', 10) / 2
    netz, kreisel = m.get('strassen', []), m.get('kreisel', [])
    def rect(cx, cz, w, d, mat, dy):
        flaeche(t, [(cx - w, y + dy * LAGE, cz - d), (cx + w, y + dy * LAGE, cz - d), (cx + w, y + dy * LAGE, cz + d), (cx - w, y + dy * LAGE, cz + d)], mat, up)
    def rund(cx, cz, r, mat, dy, n=14):
        flaeche(t, [(cx + a, y + dy * LAGE, cz + b) for a, b in kreis2(0, 0, r, n)], mat, up)
    # Gehwege und Asphalt: jede Lage minimal höher als die vorige, damit an Kreuzungen nichts flimmert
    band(-halb - 2.6, halb + 2.6, y + 0.003 * LAGE, 'TepGehweg')
    for k, (xa, za, xb, zb) in enumerate(netz):
        xa, xb, za, zb = max(xa, x0 + 1.2), min(xb, x1 - 1.2), max(za, z0 + 1.2), min(zb, z1 - 1.2)
        w, d = max((xb - xa) / 2, sb), max((zb - za) / 2, sb)
        lang_x = xb - xa > zb - za
        rect((xa + xb) / 2, (za + zb) / 2, w + (0 if lang_x else 2), d + (2 if lang_x else 0), 'TepGehweg', 0.004 + k * 0.0004)
        rect((xa + xb) / 2, (za + zb) / 2, w, d, 'TepStrasse', 0.012 + k * 0.0004)
    for kx, kz, r in kreisel:
        rund(kx, kz, r + sb + 2, 'TepGehweg', 0.0095, 40)
        rund(kx, kz, r + sb, 'TepStrasse', 0.018, 40)
        rund(kx, kz, r - sb, 'TepGehweg', 0.020, 30)
        rund(kx, kz, r - sb - 0.9, 'TepPark', 0.022, 30)
        rund(kx, kz, 2.6, 'TepPlatz', 0.024, 18)
        rund(kx, kz, 1.9, 'TepWasser', 0.026, 18)
        for g in range(6):
            w = PI / 3 * g + 0.5
            rund(kx + math.cos(w) * 4.3, kz + math.sin(w) * 4.3, 0.7, 'Blatt', 0.025, 8)
        for g in range(24):      # gestrichelter Innenring
            w = 2 * PI * g / 24
            a, b = w - 0.05, w + 0.05
            flaeche(t, [(kx + math.cos(ww) * rr, y + 0.021 * LAGE, kz + math.sin(ww) * rr) for ww, rr in ((a, r - 0.2), (b, r - 0.2), (b, r + 0.2), (a, r + 0.2))], 'TepLinie', up)
    band(-halb, halb, y + 0.017 * LAGE, 'TepStrasse')     # ausgerundete Kreuzungsecken
    # Mittellinien und Zebrastreifen: gehören zu den Straßen, nicht zum Rennen. An Kreuzungen unterbrochen
    def kreuzt(x, zz, selbst, rand):
        for k, (xa, za, xb, zb) in enumerate(netz):
            if k != selbst and xa - sb - rand < x < xb + sb + rand and za - sb - rand < zz < zb + sb + rand:
                return True
        return any(math.hypot(x - kx, zz - kz) < r + sb + rand for kx, kz, r in kreisel)
    for k, (xa, za, xb, zb) in enumerate(netz):
        lang_x = xb - xa > zb - za
        L_ = max(xb - xa, zb - za)
        def leg(u, v, hu, hv, mat='TepLinie'):
            cx, cz = (xa + u, za + v) if lang_x else (xa + v, za + u)
            if x0 + 2 < cx < x1 - 2 and z0 + 2 < cz < z1 - 2:
                rect(cx, cz, hu if lang_x else hv, hv if lang_x else hu, mat, 0.019)
        def ort(u):
            return (xa + u, za) if lang_x else (xa, za + u)
        u, vorher = 1.0, True
        while u < L_ - 1:
            jetzt = kreuzt(*ort(u), k, 1.0)
            if vorher and not jetzt and u > 4 and not kreuzt(*ort(u + 5), k, 1.0):     # Zebrastreifen hinter der Kreuzung
                for q in range(6):
                    leg(u + 1.5, -4.0 + q * 1.6, 1.4, 0.45)
                u += 4.6
                vorher = False
                continue
            if not jetzt and not kreuzt(*ort(u + 2.6), k, 1.0):
                leg(u + 1.3, 0, 1.3, 0.25)
                u += 4.8
            else:
                u += 0.5
            vorher = jetzt
    # Absperrungen fürs Rennwochenende
    for x, zz, dx, dz, breit in m.get('sperren', []):
        absperrgitter(t, x + dx * 0.3, zz + dz * 0.3, dx, dz, breit, 0.25)

    # ---- Stadt zwischen den Straßen: nur dort, wo kein Gehweg und kein Kiesbett liegt
    kies = []
    for a, b, sg in s.get('kies', []):
        for i in range(N):
            if a <= D[i] / L <= b:
                kies.append(P[i] + R[i] * sg * (halb + 6))
    belegt = []
    def frei(cx, cz, w, d, rand=0.8):
        if cx - w < x0 + 2 or cx + w > x1 - 2 or cz - d < z0 + 2 or cz + d > z1 - 2:
            return False
        for bx, bz, bw, bd in belegt:
            if abs(cx - bx) < w + bw + rand and abs(cz - bz) < d + bd + rand:
                return False
        for xa, za, xb, zb in netz:
            if xa - sb - 2 - rand < cx + w and cx - w < xb + sb + 2 + rand and za - sb - 2 - rand < cz + d and cz - d < zb + sb + 2 + rand:
                return False
        for kx, kz, r in kreisel:
            if math.hypot(max(abs(kx - cx) - w, 0), max(abs(kz - cz) - d, 0)) < r + sb + 2 + rand:
                return False
        for q in P:
            if math.hypot(max(abs(q.x - cx) - w, 0), max(abs(q.z - cz) - d, 0)) < halb + 2.6 + rand:
                return False
        return not any(math.hypot(max(abs(q.x - cx) - w, 0), max(abs(q.z - cz) - d, 0)) < 6 for q in kies)
    def ecke(cx, cz, w, d, r, mat, dy):
        flaeche(t, [(a, y + dy * LAGE, b) for a, b in rundrechteck(cx, cz, w, d, r, 3)], mat, up)
    def groesster(gx, gz, ux, uz, wmax, dmax, wmin, dmin):
        """Größtes freies Rechteck (halbe Maße) mit Mitte in gx ± ux, gz ± uz"""
        best = None
        for i in range(9):
            for k in range(9):
                cx, cz = gx - ux + ux * i / 4, gz - uz + uz * k / 4
                w, d = wmin, dmin
                if not frei(cx, cz, w, d):
                    continue
                while w < wmax and frei(cx, cz, w + 0.5, d):
                    w += 0.5
                while d < dmax and frei(cx, cz, w, d + 0.5):
                    d += 0.5
                if best is None or w * d > best[2] * best[3]:
                    best = (cx, cz, w, d)
        return best
    rnd = random.Random(4)
    # Hafenbecken mit Stegen und Booten: am Rand zwischen Schikane und Schwimmbad
    ha = groesster(83, 180, 4, 3, 16, 14, 6, 4)
    if ha:
        cx, cz, w, d = ha
        belegt.append(ha)
        ecke(cx, cz, w, d, 1.5, 'TepPlatz', 0.004)
        ecke(cx, cz, w - 1.2, d - 1.2, 1.2, 'TepWasser', 0.007)
        n = max(1, int((2 * d - 6) / 7.5))
        for k in range(n):
            zz = cz - d + 5 + k * (2 * d - 8) / n
            sg = 1 if k % 2 else -1
            rect(cx + sg * (w - 1.2) * 0.55, zz + 2.6, (w - 1.2) * 0.45, 0.45, 'KlotzNatur', 0.010)       # Steg
            bx, bl_ = cx + sg * (w - 1.2) * 0.42, min(3.6, w * 0.45)
            pts = [(-bl_, -1.1), (bl_ * 0.4, -1.1), (bl_, 0), (bl_ * 0.4, 1.1), (-bl_, 1.1)]
            flaeche(t, [(bx - sg * a, y + 0.010 * LAGE, zz + b) for a, b in pts], 'TepLinie', up)
            rect(bx + sg * bl_ * 0.35, zz, bl_ * 0.35, 0.6, ['SpRot', 'SpBlau', 'SpGelb'][k % 3], 0.013)
    # Schwimmbad gleich oberhalb
    bad = groesster(80, 148, 5, 3, 9, 7, 4, 3)
    if bad:
        cx, cz, w, d = bad
        belegt.append(bad)
        ecke(cx, cz, w, d, 1.0, 'TepPlatz', 0.004)
        rect(cx, cz, w - 1.4, d - 1.4, 'TepWasser', 0.007)
        for k in range(1, 4):
            rect(cx, cz - (d - 1.4) + k * (2 * d - 2.8) / 4, w - 1.8, 0.12, 'TepLinie', 0.010)
    # Casino-Platz: großer Bau mit Kuppeln, davor ein Park mit Brunnen
    ca = groesster(142, 148, 6, 3, 21, 10, 10, 5)
    if ca:
        cx, cz, w, d = ca
        belegt.append(ca)
        ecke(cx, cz, w, d, 1.5, 'TepPlatz', 0.004)
        rect(cx, cz, w * 0.72, d * 0.62, 'TepHausA', 0.007)
        rect(cx, cz, w * 0.66, d * 0.5, 'TepDachA', 0.010)
        rect(cx, cz, w * 0.66, 0.25, 'TepHausB', 0.013)
        for sx in (-1, 0, 1):
            r = 3.0 if sx == 0 else 2.2
            rund(cx + sx * w * 0.6, cz, r, 'TepHausB', 0.016, 18)
            rund(cx + sx * w * 0.6, cz, r * 0.75, 'SpTuerkis', 0.019, 18)
            rund(cx + sx * w * 0.6 - 0.4, cz - 0.4, r * 0.28, 'TepLinie', 0.022, 10)
    pa = groesster(142, 180, 6, 3, 21, 20, 10, 6)
    if pa:
        cx, cz, w, d = pa
        belegt.append(pa)
        ecke(cx, cz, w, d, 4, 'TepPark', 0.004)
        rect(cx, cz, w - 1, 1.1, 'TepPlatz', 0.007)
        rect(cx, cz, 1.1, d - 1, 'TepPlatz', 0.008)
        rund(cx, cz, 5.2, 'TepPlatz', 0.010, 24)
        rund(cx, cz, 3.8, 'TepWasser', 0.013, 24)
        rund(cx, cz, 1.2, 'TepLinie', 0.016, 14)
        for sx in (-1, 1):
            for sz in (-1, 1):
                for k in range(4):
                    bx = cx + sx * rnd.uniform(5.5, w - 3)
                    bz = cz + sz * rnd.uniform(4.5, d - 3)
                    if math.hypot(bx - cx, bz - cz) > 7.6:
                        rund(bx, bz, 1.9, 'Blatt', 0.010 + k * 0.004, 12)
                        rund(bx - 0.4, bz - 0.4, 0.9, 'BlattHell', 0.012 + k * 0.004, 8)
    # Häuser in Reihen, erst große, dann kleine; in die Restlücken Bäume
    daecher = [('TepDachA', 'TepDachB'), ('SpBlau', 'Buch7'), ('TepHausA', 'SpGelb'), ('SpTuerkis', 'SpBlau')]
    zahl = 0
    for w, d in ((5.0, 4.0), (4.0, 5.0), (3.6, 3.0), (3.0, 3.6), (2.3, 2.6)):
        zz = z0 + 4
        while zz < z1 - 4:
            xx = x0 + 4
            while xx < x1 - 4:
                if frei(xx, zz, w, d, 1.0):
                    belegt.append((xx, zz, w, d))
                    da = daecher[zahl % len(daecher)]
                    zahl += 1
                    rect(xx + 0.5, zz + 0.5, w, d, 'TepSchatten', 0.004)
                    if w >= d:
                        rect(xx, zz - d / 2, w, d / 2, da[0], 0.007)
                        rect(xx, zz + d / 2, w, d / 2, da[1], 0.007)
                        rect(xx, zz, w - 0.3, 0.16, 'TepHausB', 0.010)
                    else:
                        rect(xx - w / 2, zz, w / 2, d, da[0], 0.007)
                        rect(xx + w / 2, zz, w / 2, d, da[1], 0.007)
                        rect(xx, zz, 0.16, d - 0.3, 'TepHausB', 0.010)
                    rect(xx + w * 0.45, zz - d * 0.4, 0.5, 0.5, 'TepHausB', 0.013)
                    xx += 2 * w
                xx += 1.0
            zz += 1.0
    versuche = 0
    while versuche < 900:
        versuche += 1
        r = rnd.uniform(1.1, 1.8)
        bx, bz = rnd.uniform(x0, x1), rnd.uniform(z0, z1)
        if frei(bx, bz, r, r, 0.4):
            belegt.append((bx, bz, r, r))
            rund(bx, bz, r, 'Blatt', 0.007, 11)
            rund(bx - 0.35, bz - 0.35, r * 0.5, 'BlattHell', 0.010, 8)


def baue_puzzlematte(z, m, t):
    """Schaumstoff-Puzzlematte: Teile mit ineinandergreifenden Zähnen in vier Farben, dünn (0,3)."""
    hh = flach_hoehe(m)
    det = m.get('details', '')
    mt = re.search(r'(\d+)\s*[×x]\s*(\d+)\s*Teile', det)
    nx, nz = (int(mt.group(1)), int(mt.group(2))) if mt else (4, 4)
    x0, z0 = m['x'] - m['b'] / 2, m['z'] - m['t'] / 2
    wx, wz = m['b'] / nx, m['t'] / nz
    farben = ['MatteRot', 'MatteGelb', 'MatteBlau', 'MatteGruen']
    zt = 1.5   # Zahntiefe

    def naht(a, b, innen, vz):
        """Punkte von a nach b (2D); innen: Naht zwischen zwei Teilen (Zähne), vz: Vorzeichen."""
        if not innen:
            return [a]
        ax, ay = a
        bx, by = b
        L = math.hypot(bx - ax, by - ay)
        ux, uy = (bx - ax) / L, (by - ay) / L
        nxv, nyv = -uy, ux
        out = [a]
        zahl = 4
        for k in range(zahl):
            c = (k + 0.5) * L / zahl
            s = vz * (1 if k % 2 == 0 else -1)
            for (sl, sq) in ((c - 1.6, 0), (c - 1.2, s * zt), (c + 1.2, s * zt), (c + 1.6, 0)):
                out.append((ax + ux * sl + nxv * sq, ay + uy * sl + nyv * sq))
        return out

    for i in range(nx):
        for k in range(nz):
            xa, xb = x0 + i * wx, x0 + (i + 1) * wx
            za, zb = z0 + k * wz, z0 + (k + 1) * wz
            # Umriss gegen den Uhrzeigersinn; Nähte in globaler Richtung, damit Nachbarn passen
            pts = []
            pts += naht((xa, za), (xb, za), k > 0, 1)                                  # oben
            pts += naht((xb, za), (xb, zb), i < nx - 1, 1)                             # rechts
            # unten: dieselbe Naht wie 'oben' des Nachbarn, aber rückwärts durchlaufen
            u = naht((xa, zb), (xb, zb), k < nz - 1, 1) + [(xb, zb)]
            pts += list(reversed(u))[:-1]
            l = naht((xa, za), (xa, zb), i > 0, 1) + [(xa, zb)]
            pts += list(reversed(l))[:-1]
            # doppelte Punkte entfernen
            sauber = []
            for p in pts:
                if not sauber or math.hypot(p[0] - sauber[-1][0], p[1] - sauber[-1][1]) > 1e-3:
                    sauber.append(p)
            if math.hypot(sauber[0][0] - sauber[-1][0], sauber[0][1] - sauber[-1][1]) < 1e-3:
                sauber.pop()
            mat = farben[(i + 2 * k + (k // 2)) % 4]
            prisma(t, sauber, lambda a, b, d: V((a, d, b)), 0.0, hh, mat)


def baue_spielplatte(z, m, t):
    """Große Bauplatte auf zwei Holzböcken. Oberseite genau auf h, darunter frei für die Kartbahn
    (Böcke nur dort, wo keine Strecke fährt). Im Innenfeld des Stadions Rasen mit Linien und Bauklotz-Bäume."""
    h = m['h']
    x0, z0 = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    dicke = 2.4
    t.klotz(x0, z0, hb, ht, h - dicke, h, 'Sperrholz', r=2.0, fo=0.35, fu=0.4, n=4)
    # Holzböcke quer (entlang der kürzeren Seite), so weit außen wie möglich
    entlang_z = m['t'] <= m['b']
    def bock_ok(pos, a, b):
        pts = []
        for s in (a, b):
            for q in (-6.5, 0, 6.5):
                pts.append((pos + q, s) if entlang_z else (s, pos + q))
        return frei_punkte(z, pts, 0, 6, r=1.6)
    laenge = (ht if entlang_z else hb)
    mitte_s = z0 if entlang_z else x0
    breit = (hb if entlang_z else ht)
    mitte_p = x0 if entlang_z else z0
    gefunden = []
    for richtung in (-1, 1):
        for k in range(0, int(breit * 0.7)):
            pos = mitte_p + richtung * (breit - 9 - k)
            beste = None
            for ia in range(0, int(laenge * 0.5)):
                a = mitte_s - laenge + 6 + ia
                for ib in range(0, int(laenge * 0.5)):
                    b = mitte_s + laenge - 6 - ib
                    if bock_ok(pos, a, b):
                        beste = (a, b)
                        break
                if beste:
                    break
            if beste and beste[1] - beste[0] > laenge * 0.6:
                gefunden.append((pos, beste))
                break
    for pos, (a, b) in gefunden:
        if entlang_z:
            holzbock(t, z, pos, a, b, h - dicke, True)
        else:
            holzbock(t, z, pos, a, b, h - dicke, False)
    # Innenfeld des Stadions: die Strecke, die auf der Platte fährt
    for s in z.strecken:
        P = [p for p in s['pk'] if abs(p[0] - x0) < hb and abs(p[1] - z0) < ht and abs(p[2] - h) < 3]
        if len(P) < len(s['pk']) * 0.6:
            continue
        rand = s['breite'] / 2 + 3.6
        ia0, ia1 = min(p[0] for p in P) + rand, max(p[0] for p in P) - rand
        ib0, ib1 = min(p[1] for p in P) + rand, max(p[1] for p in P) - rand
        if ia1 - ia0 < 20 or ib1 - ib0 < 20:
            continue
        up = (0, 1, 0)
        y = h + 0.01
        flaeche(t, [((ia0 + ia1) / 2 + a, y, (ib0 + ib1) / 2 + b) for a, b in rundrechteck(0, 0, (ia1 - ia0) / 2, (ib1 - ib0) / 2, 6, 4)],
                'Rasen', up)
        y2 = h + 0.02
        cx, cz = (ia0 + ia1) / 2, (ib0 + ib1) / 2
        lw = 0.35
        def abb(a, b):
            return V((a, y2, b))
        strich(t, [(ia0 + 2.5, ib0 + 2.5), (ia1 - 2.5, ib0 + 2.5), (ia1 - 2.5, ib1 - 2.5), (ia0 + 2.5, ib1 - 2.5), (ia0 + 2.5, ib0 + 2.4)],
               lw, abb, 'TepLinie', up)
        strich(t, [(cx, ib0 + 2.5), (cx, ib1 - 2.5)], lw, abb, 'TepLinie', up)
        for sx in (-1, 1):
            xa = ia0 + 2.5 if sx < 0 else ia1 - 2.5
            strich(t, [(xa, cz - 9), (xa - sx * 7, cz - 9), (xa - sx * 7, cz + 9), (xa, cz + 9)], lw, abb, 'TepLinie', up)
        # Bauklotz-Bäume und Fähnchen in den Ecken des Innenfelds, wo Platz ist
        for (ex, ez, mt) in ((ia0 + 6, ib0 + 6, 'KlotzGruen'), (ia1 - 6, ib0 + 6, 'SpGruen'), (ia0 + 6, ib1 - 6, 'SpGruen'),
                             (ia1 - 6, ib1 - 6, 'KlotzGruen')):
            if z.frei(ex, ez, h, h + 12, r=3.5) and z.frei_moebel(ex, ez, 3.5, ausser=(m['id'],)):
                walze(t, ex, h, ez, 0.9, 4.5, 'KlotzNatur', segs=10)
                t.dreh(ex, ez, [(0, h + 4.0), (3.0, h + 4.0), (3.1, h + 4.5), (0.4, h + 10.5), (0, h + 10.6)], mt, segs=14)
        break


def holzbock(t, z, pos, a, b, y_oben, entlang_z):
    """Sägebock: Balken unter der Platte, an jedem Ende zwei gespreizte Beine."""
    mat = 'BucheHell'
    def P(p, s, y):
        return V((p, y, s)) if entlang_z else V((s, y, p))
    mitte = (a + b) / 2
    c = P(pos, mitte, 0)
    if entlang_z:
        t.klotz(c.x, c.z, 1.4, (b - a) / 2, y_oben - 3.6, y_oben, mat, r=0.4, fo=0.3, fu=0.3, n=1, m=1)
    else:
        t.klotz(c.x, c.z, (b - a) / 2, 1.4, y_oben - 3.6, y_oben, mat, r=0.4, fo=0.3, fu=0.3, n=1, m=1)
    for s, sg in ((a + 1.5, -1), (b - 1.5, 1)):
        for q in (-1, 1):
            p0 = P(pos + q * 1.0, s, y_oben - 2.0)
            p1 = P(pos + q * 6.0, s + sg * 1.5, 0.0)
            profil_zug(t, p0, p1, vierkant(0.8, 0.25), mat)
        # Querstrebe
        t.zylinder(P(pos - 4.0, s + sg * 0.9, 8), P(pos + 4.0, s + sg * 0.9, 8), 0.45, mat, segs=6)


def baue_burg(z, m, t):
    """Burg aus Holzbauklötzen: Türme aus Walzen mit Kegeldächern und Fähnchen, Mauern aus gestapelten
    Klötzen mit Zinnen, Tor mit Bogenstein, ein Bergfried in der Mitte. Steht auf dem Möbel darunter."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    y0 = z.boden_unter(cx, cz, h - 1)
    if y0 >= h - 4:
        y0 = 0
    H = h - y0
    tr = min(4.6, ht * 0.4)
    # Mauern: drei Lagen Klötze
    lagen = 3
    lh = H * 0.2
    vorn = 1   # Tor auf der Seite +z (zum Betrachter)
    farbe_i = 0
    for lage in range(lagen):
        yy = y0 + lage * lh
        for sz in (-1, 1):
            zz = cz + sz * (ht - 1.8)
            x_a, x_b = cx - hb + tr * 1.6, cx + hb - tr * 1.6
            L = x_b - x_a
            n = max(2, round(L / 7.0))
            versatz = (lage % 2) * 0.5
            for k in range(n + (1 if versatz else 0)):
                s0 = max(0.0, (k - versatz) / n)
                s1 = min(1.0, (k + 1 - versatz) / n)
                if s1 - s0 < 0.05:
                    continue
                xa, xb = x_a + L * s0, x_a + L * s1
                if sz == vorn and lage < 2 and abs((xa + xb) / 2 - cx) < 4.5 and (xb - xa) < 9:
                    continue
                if sz == vorn and lage < 2 and xa < cx + 4.2 and xb > cx - 4.2:
                    # Lücke fürs Tor
                    if xa < cx - 4.2:
                        bauklotz(t, (xa + cx - 4.2) / 2, yy, zz, (cx - 4.2 - xa) / 2 - 0.05, lh / 2 - 0.03, 1.7, KLOETZE[farbe_i % 7])
                    if xb > cx + 4.2:
                        bauklotz(t, (xb + cx + 4.2) / 2, yy, zz, (xb - cx - 4.2) / 2 - 0.05, lh / 2 - 0.03, 1.7, KLOETZE[(farbe_i + 3) % 7])
                    farbe_i += 1
                    continue
                bauklotz(t, (xa + xb) / 2, yy, zz, (xb - xa) / 2 - 0.05, lh / 2 - 0.03, 1.7, KLOETZE[farbe_i % 7])
                farbe_i += 1
        for sx in (-1, 1):
            xx = cx + sx * (hb - 1.8)
            z_a, z_b = cz - ht + tr * 1.6, cz + ht - tr * 1.6
            if z_b - z_a > 1:
                bauklotz(t, xx, yy, (z_a + z_b) / 2, 1.7, lh / 2 - 0.03, (z_b - z_a) / 2 - 0.05, KLOETZE[(farbe_i + 2) % 7])
                farbe_i += 1
    # Torbogen
    yy = y0 + 2 * lh
    bauklotz(t, cx - 3.7, y0, cz + vorn * (ht - 1.8), 0.5, lh - 0.03, 1.7, 'KlotzNatur')
    bauklotz(t, cx + 3.7, y0, cz + vorn * (ht - 1.8), 0.5, lh - 0.03, 1.7, 'KlotzNatur')
    bogenklotz(t, cx, y0 + 2 * lh - 3.6, cz + vorn * (ht - 1.8), 8.4, 3.6, 3.4, 3.2, 'KlotzRot', dreh=0.0)
    # Zinnen
    ym = y0 + lagen * lh
    for sz in (-1, 1):
        zz = cz + sz * (ht - 1.8)
        x_a, x_b = cx - hb + tr * 1.6, cx + hb - tr * 1.6
        n = max(2, int((x_b - x_a) / 4.0))
        for k in range(n):
            if k % 2 == 0:
                xx = x_a + (k + 0.5) * (x_b - x_a) / n
                bauklotz(t, xx, ym, zz, (x_b - x_a) / n / 2 - 0.05, 1.1, 1.6, KLOETZE[(k + (sz > 0)) % 7])
    # Türme an den Ecken
    dachfarben = ['SpRot', 'SpBlau', 'SpBlau', 'SpRot']
    turm_h = H * 0.78
    for i, (sx, sz) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        tx, tz = cx + sx * (hb - tr), cz + sz * (ht - tr)
        teile = 3
        for k in range(teile):
            walze(t, tx, y0 + k * turm_h / teile, tz, tr - 0.15 * (k % 2), turm_h / teile - 0.05,
                  ['KlotzNatur', 'KlotzGelb', 'KlotzNatur', 'KlotzGruen'][(i + k) % 4], segs=18)
        yd = y0 + turm_h
        t.dreh(tx, tz, [(0, yd), (tr + 0.7, yd), (tr + 0.8, yd + 0.4), (0.3, h - 0.1), (0, h)], dachfarben[i], segs=18)
        # Fähnchen
        if z.frei(tx, tz, h, h + 6, r=3):
            t.zylinder((tx, h - 0.5, tz), (tx, h + 4.8, tz), 0.13, 'KlotzNatur', segs=5)
            fl = [(tx, h + 4.7, tz), (tx + 2.6 * (1 if i % 2 == 0 else -1) * 0.7, h + 4.1, tz + 1.9), (tx, h + 3.4, tz)]
            vs = [t.bm.verts.new(V(p)) for p in fl]
            t.face(vs, 'Wimpel%d' % (i % 3 + 1))
    # Bergfried in der Mitte
    bh = H * 0.62
    bauklotz(t, cx, y0, cz - 1.0, 4.2, bh * 0.25, 3.6, 'KlotzBlau')
    bauklotz(t, cx, y0 + bh * 0.5, cz - 1.0, 3.6, bh * 0.25, 3.2, 'KlotzNatur')
    dreieckklotz(t, cx, y0 + bh, cz - 1.0, 9.0, H * 0.2, 6.0, 'KlotzRot')


def baue_truhe(z, m, t):
    """Holztruhe, blau lackiert mit gelben Sternen, Deckel zu (Oberseite eben auf h), Seilgriffe."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    for sx in (-1, 1):
        for sz in (-1, 1):
            t.kugel((cx + sx * (hb - 2.5), 0.9, cz + sz * (ht - 2.5)), 1.4, 'Buche', segs=10, ringe=6, skala=(1, 0.65, 1))
    korpus_o = h - 4.6
    t.klotz(cx, cz, hb - 0.6, ht - 0.6, 1.4, korpus_o, 'TruheBlau', r=1.0, fo=0.5, fu=0.5, n=3)
    t.klotz(cx, cz, hb - 0.3, ht - 0.3, korpus_o - 1.4, korpus_o, 'BucheHell', r=1.0, fo=0.3, fu=0.3, n=3)
    t.klotz(cx, cz, hb, ht, korpus_o + 0.1, h, 'BucheHell', r=1.2, fo=0.25, fu=0.4, n=3)
    t.klotz(cx, cz, hb + 0.05, ht + 0.05, korpus_o + 1.2, korpus_o + 2.4, 'TruheBlau', r=1.2, n=3)
    # Sterne auf allen vier Seiten
    rnd = random.Random(8)
    for (nx, nz) in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        for k in range(4):
            uu = rnd.uniform(-hb + 5, hb - 5)
            vv = rnd.uniform(4.5, korpus_o - 4.0)
            rr = rnd.uniform(1.6, 3.0)
            if nz:
                def abb(a, b, nz=nz):
                    return V((cx + a * nz, b, cz + nz * (ht - 0.6 + 0.04)))
            else:
                def abb(a, b, nx=nx):
                    return V((cx + nx * (hb - 0.6 + 0.04), b, cz - a * nx))
            flaeche(t, [abb(*p) for p in stern2(uu, vv, rr, 5, 0.45, PI / 2 + rnd.uniform(-0.3, 0.3))], 'Stern', (nx, 0, nz))
    # ein paar kleine Sterne auf dem Deckel (bündig gemalt)
    for k in range(6):
        sx, sz = cx + rnd.uniform(-hb + 3, hb - 3), cz + rnd.uniform(-ht + 3, ht - 3)
        flaeche(t, [(sx + a, h + 0.015, sz + b) for a, b in stern2(0, 0, rnd.uniform(1.0, 1.8), 5, 0.45, rnd.uniform(0, 1))],
                'Stern', (0, 1, 0))
    # Seilgriffe links und rechts, Schloss vorn
    for sx in (-1, 1):
        x = cx + sx * (hb - 0.5)
        y = korpus_o - 5
        t.rohr([(x, y + 0.6, cz - 3.5), (x + sx * 1.4, y - 0.4, cz - 2.2), (x + sx * 1.7, y - 1.2, cz), (x + sx * 1.4, y - 0.4, cz + 2.2),
                (x, y + 0.6, cz + 3.5)], 0.42, 'Seil', n=6)
    t.klotz(cx, cz + ht - 0.2, 1.2, 0.4, korpus_o - 2.4, korpus_o + 0.6, 'Messing', r=0.4, fo=0.2, n=2, m=1)


def baue_trampolin(z, m, t):
    """Rundes Kindertrampolin: Sprungtuch und gepolsterter Rand bündig auf h, sechs Bügelbeine."""
    h = m['h']
    cx, cz = m['x'], m['z']
    r = min(m['b'], m['t']) / 2
    ri = r * 0.72
    prof = [(ri - 0.2, h - 1.6), (ri, h - 0.6), (ri + 0.3, h), (r - 0.2, h), (r, h - 0.4), (r, h - 3.6),
            (r - 0.5, h - 4.2), (ri + 0.6, h - 4.2), (ri - 0.2, h - 3.4)]
    n = 8
    for k in range(n):
        ring_stueck(t, cx, cz, prof, 2 * PI * k / n + 0.01, 2 * PI * (k + 1) / n - 0.01, ['Polster', 'SpRot'][k % 2], segs=7)
    t.dreh(cx, cz, [(0, h - 0.08), (ri + 0.2, h - 0.08), (ri + 0.2, h - 0.6), (0, h - 0.6)], 'Sprungtuch', segs=40)
    # Rahmenring und Federn (nur von unten zu sehen)
    ring = [(cx + math.cos(a) * (r - 1.5), h - 4.6, cz + math.sin(a) * (r - 1.5)) for a in [2 * PI * k / 36 for k in range(37)]]
    t.rohr(ring, 0.55, 'Gestell', n=6, deckel=False)
    for k in range(6):
        a = 2 * PI * k / 6 + 0.3
        a2 = a + 0.42
        p0 = V((cx + math.cos(a) * (r - 1.5), h - 4.6, cz + math.sin(a) * (r - 1.5)))
        p3 = V((cx + math.cos(a2) * (r - 1.5), h - 4.6, cz + math.sin(a2) * (r - 1.5)))
        f0 = V((cx + math.cos(a) * (r - 0.6), 0.5, cz + math.sin(a) * (r - 0.6)))
        f1 = V((cx + math.cos(a2) * (r - 0.6), 0.5, cz + math.sin(a2) * (r - 0.6)))
        t.rohr([p0, f0 + V((0, 2, 0)), f0, f1, f1 + V((0, 2, 0)), p3], 0.5, 'Gestell', n=6)
        for f in (f0, f1):
            t.dreh(f.x, f.z, [(0, 0), (0.9, 0), (0.9, 0.6), (0, 0.7)], 'SpSchwarz', segs=8)


def ring_stueck(t, cx, cz, profil, a0, a1, mat, segs=8):
    """Teil eines Drehkörpers von Winkel a0 bis a1 (z. B. Polstersegmente), Enden geschlossen."""
    ringe = []
    for k in range(segs + 1):
        a = a0 + (a1 - a0) * k / segs
        ringe.append([t.bm.verts.new(V((cx + math.cos(a) * rr, y, cz + math.sin(a) * rr))) for rr, y in profil])
    fs = []
    n = len(profil)
    for A, B_ in zip(ringe, ringe[1:]):
        for j in range(n):
            j1 = (j + 1) % n
            fs.append(t.face([A[j], A[j1], B_[j1], B_[j]], mat))
    fs.append(t.face(list(reversed(ringe[0])), mat))
    fs.append(t.face(ringe[-1], mat))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)


def baue_sitzsack(z, m, t):
    """Knautschiger Sitzsack: birnenförmig, oben nach hinten gesunken, vorn eine Sitzdelle, ein paar Falten;
    in der Delle ein Sternkissen."""
    h = m['h']
    cx, cz = m['x'], m['z']
    r = min(m['b'], m['t']) / 2
    hinten = wand_richtung(z, m)
    hx, hz = hinten
    vs = t.kissen((cx, h / 2, cz), (r * 0.86, h / 2, r * 0.86), 'Sitzsack', e=0.85, segs=30, ringe=18)
    for v in vs:
        q = v.co - V((cx, 0, cz))
        s_ = max(0.0, min(1.0, q.y / h))
        a = math.atan2(q.z, q.x)
        f = (1.1 - 0.32 * s_ ** 1.6) * (1 + 0.03 * math.sin(5 * a + 4 * s_) * math.sin(PI * s_))
        q.x *= f
        q.z *= f
        # oben nach hinten gesunken
        q.x += hx * r * 0.22 * s_ ** 2
        q.z += hz * r * 0.22 * s_ ** 2
        # Sitzdelle vorn oben
        vx, vz = q.x + hx * r * 0.25, q.z + hz * r * 0.25
        q.y -= 5.5 * math.exp(-(vx * vx + vz * vz) / 26.0) * s_ ** 2
        # vorn flacher, hinten höher
        q.y -= 2.0 * s_ * max(0.0, -(q.x * hx + q.z * hz) / r)
        q.y = max(0.0, min(h, q.y))
        v.co = V((cx, 0, cz)) + q
    if z.frei(cx, cz, h - 8, h + 4, r=5):
        stern_kissen(t, (cx - hx * 2.0, h - 4.8, cz - hz * 2.0), 4.4, 2.1, 'SpGelb', dreh=0.3, kipp=(0.5 * hz, -0.5 * hx))


def baue_bausteinkiste(z, m, t):
    """Offene Holzkiste voller bunter Bauklötze, ein paar liegen obenauf."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    w = 1.1
    t.klotz(cx, cz, hb - 0.2, ht - 0.2, 0, 1.2, 'BucheHell', r=0.6, n=2)
    for sz in (-1, 1):
        t.klotz(cx, cz + sz * (ht - w / 2), hb, w / 2, 0, h, 'BucheHell', r=0.4, fo=0.4, n=1, m=1)
    for sx in (-1, 1):
        t.klotz(cx + sx * (hb - w / 2), cz, w / 2, ht - 0.2, 0, h + 0.8, 'KlotzRot', r=0.4, fo=0.5, n=1, m=2)
        # Griffloch
        pts = [(cx + sx * (hb + 0.03), h - 2.6 + b, cz + a) for a, b in rundrechteck(0, 0, 2.5, 0.8, 0.75, 3)]
        flaeche(t, pts, 'Griffloch', (sx, 0, 0))
    # Füllung: oberste Lage Klötze
    rnd = random.Random(23)
    innen_b, innen_t = hb - w - 0.2, ht - w - 0.2
    y_fuell = h - 3.5
    t.klotz(cx, cz, innen_b, innen_t, 1.2, y_fuell, 'KlotzNatur', r=0.3, n=1)
    xx = cx - innen_b + 1.6
    while xx < cx + innen_b - 1.2:
        zz = cz - innen_t + 1.6
        while zz < cz + innen_t - 1.2:
            art = rnd.random()
            mt = rnd.choice(KLOETZE)
            y = y_fuell + rnd.uniform(-0.8, 1.2)
            px, pz = xx + rnd.uniform(-0.5, 0.5), zz + rnd.uniform(-0.5, 0.5)
            if art < 0.5:
                bauklotz(t, px, y, pz, rnd.uniform(1.2, 2.0), rnd.uniform(1.0, 1.6), rnd.uniform(1.2, 2.0), mt, dreh=rnd.uniform(0, 1.6))
            elif art < 0.72:
                walze(t, px, y, pz, rnd.uniform(1.0, 1.5), rnd.uniform(2.0, 3.0), mt, segs=10)
            elif art < 0.88:
                dreieckklotz(t, px, y, pz, 3.2, 2.4, 2.4, mt, dreh=rnd.uniform(0, 3))
            else:
                bauklotz(t, px, y, pz, 3.4, 0.9, 1.3, mt, dreh=rnd.uniform(0, 3))
            zz += 3.4
        xx += 3.3


def baue_hochbett(z, m, t):
    """Halbhohes Hochbett: vier Pfosten, Rahmen und Matratze genau auf h (eben), Rausfallschutz nur dort,
    wo keine Strecke drüberfährt; Kopfkissen, Bettdecke mit Auto-Aufdruck und Sternkissen auf der freien Seite."""
    h = m['h']
    x0, z0 = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    xa, xb, za, zb = x0 - hb, x0 + hb, z0 - ht, z0 + ht
    holz = 'BettHolz'
    pf = 2.0
    oben = h + 13
    # Pfosten an den Ecken (rückt ein, falls unten eine Strecke fährt)
    for sx in (-1, 1):
        for sz in (-1, 1):
            ex, ez = pf, pf
            for k in range(12):
                px, pz = x0 + sx * (hb - ex), z0 + sz * (ht - ez)
                if z.frei(px, pz, 0, h - 8, r=pf + 0.5):
                    break
                ex += 1.5 if k % 2 == 0 else 0
                ez += 1.5 if k % 2 == 1 else 0
            top = oben if z.frei(px, pz, h, oben, r=pf) else h
            t.klotz(px, pz, pf, pf, 0, top - 0.8, holz, r=0.9, fo=0.4, n=2, m=1)
            t.kugel((px, top - 0.9, pz), pf * 0.95, holz, segs=12, ringe=6)
    # Rahmen (Oberkante = h) und Matratze
    zh = 7.0
    for sz in (-1, 1):
        t.klotz(x0, z0 + sz * (ht - 1.25), hb - 1.0, 0.95, h - zh, h, holz, r=0.4, fo=0.25, fu=0.4, n=1, m=1)
    for sx in (-1, 1):
        t.klotz(x0 + sx * (hb - 1.25), z0, 0.95, ht - 1.0, h - zh, h, holz, r=0.4, fo=0.25, fu=0.4, n=1, m=1)
    t.klotz(x0, z0, hb - 1.9, ht - 1.9, h - zh + 1.0, h - 5.5, holz, r=0.4, n=1)    # Lattenrost/Boden
    t.klotz(x0, z0, hb - 1.95, ht - 1.95, h - 5.5, h, 'Laken', r=1.5, fo=0.3, fu=0.6, n=3, m=1)
    # Rausfallschutz: Holme auf h+6 und h+12, Sprossen, nur wo frei
    def kante(p0, p1):
        p0, p1 = V(p0), V(p1)
        L = (p1 - p0).length
        n = int(L / 1.5)
        frei_s = []
        for k in range(n + 1):
            q = p0 + (p1 - p0) * (k / n)
            frei_s.append(z.frei(q.x, q.z, h, oben, r=1.4))
        segs = []
        k = 0
        while k <= n:
            if frei_s[k]:
                a = k
                while k + 1 <= n and frei_s[k + 1]:
                    k += 1
                segs.append((a / n, k / n))
            k += 1
        for s0, s1 in segs:
            if (s1 - s0) * L < 7:
                continue
            q0 = p0 + (p1 - p0) * s0
            q1 = p0 + (p1 - p0) * s1
            for yy in (h + 6.0, h + 11.5):
                profil_zug(t, V((q0.x, yy, q0.z)), V((q1.x, yy, q1.z)), rundrechteck(0, 0, 0.7, 0.9, 0.5, 2), holz)
            nspr = max(1, int((s1 - s0) * L / 6.0))
            for j in range(nspr + 1):
                q = q0 + (q1 - q0) * (j / nspr)
                t.klotz(q.x, q.z, 0.55, 0.55, h - 0.5, h + 11.5, holz, r=0.3, n=1)
    kante((xa + 1.0, 0, za + 1.0), (xa + 1.0, 0, zb - 1.0))
    kante((xa + 1.0, 0, zb - 1.0), (xb - 1.0, 0, zb - 1.0))
    kante((xb - 1.0, 0, za + 1.0), (xb - 1.0, 0, zb - 1.0))
    kante((xa + 1.0, 0, za + 1.0), (xb - 1.0, 0, za + 1.0))
    # freie Liegefläche (ohne Strecke): von welcher x-Kante an ist es frei?
    beste = None
    for sx in (1, -1):
        for k in range(int(hb)):
            xs = x0 + sx * (hb - 2.5 - k)
            if all(z.frei(xs, zz, h, h + 5, r=1.5) for zz in [za + 3 + j * 3 for j in range(int((zb - za - 6) / 3) + 1)]):
                continue
            # erste besetzte Stelle von außen nach innen
            breite = k
            if breite > 12:
                beste = (sx, breite)
            break
        else:
            beste = (sx, int(hb) - 4)
        if beste:
            break
    if beste:
        sx, breite = beste
        xo = x0 + sx * (hb - 2.2)             # Außenkante der freien Fläche
        xi = x0 + sx * (hb - 2.2 - breite + 2.0)
        fx0, fx1 = min(xo, xi), max(xo, xi)
        fm = (fx0 + fx1) / 2
        # Kopfkissen am Kopfende (Seite zur nächsten Querwand)
        kz = za + 7.0
        if z.frei(fm, kz, h, h + 5, r=(fx1 - fx0) / 2 - 0.5):
            t.kissen((fm, h + 2.2, kz), ((fx1 - fx0) / 2 - 1.0, 2.6, 4.6), 'Kopfkissen', e=0.35, segs=18, ringe=10, bausch=0.25)
        # Bettdecke (eben, oben flach) mit Auto-Aufdruck
        d0, d1 = za + 14.0, zb - 8.0
        dy = 3.2
        t.klotz(fm, (d0 + d1) / 2, (fx1 - fx0) / 2, (d1 - d0) / 2, h, h + dy, 'Bettdecke', r=2.5, fo=1.5, fu=0.3, n=4, m=3, wulst=0.5)
        # zurückgeschlagenes Ende
        t.rohr([(fx0 + 0.6, h + dy + 0.4, d0 + 1.0), (fm, h + dy + 0.9, d0 + 0.6), (fx1 - 0.6, h + dy + 0.4, d0 + 1.0)],
               [1.6, 2.0, 1.6], 'Bettdecke', n=10, flach=0.6)
        up = (0, 1, 0)
        yd = h + dy + 0.012
        nreihe = int((d1 - d0 - 6) / 11)
        for j in range(nreihe):
            for i, uu in enumerate((fx0 + (fx1 - fx0) * 0.3, fx0 + (fx1 - fx0) * 0.72)):
                vv = d0 + 6 + j * 11 + (5 if i else 0)
                if vv > d1 - 5:
                    continue
                farbe = SPIEL[(j * 2 + i) % 6]
                auto_druck(t, uu, yd, vv, farbe, dreh=PI / 2 if (j + i) % 2 else -PI / 2)
        # Sternkissen am Kopfende
        if z.frei(fm, za + 13, h, h + 6, r=4):
            stern_kissen(t, (fm - 1.0, h + dy + 1.0, za + 16.5), 4.2, 2.0, 'SpGelb', dreh=0.2, kipp=(0.1, 0.0))


def auto_druck(t, x, y, zz, farbe, dreh=0.0, gr=1.0):
    """Kleines Auto als Stoffdruck (Seitenansicht, generisch): Karosserie, Kabine, Fenster, zwei Räder."""
    cs, sn = math.cos(dreh), math.sin(dreh)
    def abb(a, b):
        return V((x + (a * cs - b * sn) * gr, y, zz + (a * sn + b * cs) * gr))
    up = (0, 1, 0)
    flaeche(t, [abb(*p) for p in rundrechteck(0, 0.3, 3.0, 0.9, 0.6, 2)], farbe, up)
    flaeche(t, [abb(*p) for p in rundrechteck(-0.3, -1.1, 1.6, 0.75, 0.55, 2)], farbe, up)
    flaeche(t, [(p.x, p.y + 0.004, p.z) for p in [abb(*q) for q in rundrechteck(-0.3, -1.05, 1.2, 0.45, 0.35, 2)]], 'TepLinie', up)
    for a in (-1.8, 1.8):
        flaeche(t, [(p.x, p.y + 0.006, p.z) for p in [abb(*q) for q in kreis2(a, 1.2, 0.75, 12)]], 'SpSchwarz', up)


def baue_leiter(z, m, t):
    """Sprossenleiter: zwei Holme an den Längsseiten, runde Sprossen, oben über die Bettkante gehakt."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    holz = 'BettHolz'
    laengs_z = m['t'] >= m['b']
    oben = h + 9
    for sg in (-1, 1):
        if laengs_z:
            p0 = V((cx - hb * 0.4, 0, cz + sg * (ht - 1.0)))
            p1 = V((cx + hb * 0.45, oben, cz + sg * (ht - 1.0)))
        else:
            p0 = V((cx + sg * (hb - 1.0), 0, cz - ht * 0.4))
            p1 = V((cx + sg * (hb - 1.0), oben, cz + ht * 0.45))
        top = oben if z.frei(p1.x, p1.z, h, oben, r=1.5) else h
        p1 = p0 + (p1 - p0) * (top / oben)
        profil_zug(t, p0, p1, rundrechteck(0, 0, 0.9, 1.4, 0.5, 2), holz, oben=(1, 0, 0) if laengs_z else (0, 0, 1))
        t.kugel((p1.x, p1.y, p1.z), 1.0, holz, segs=10, ringe=6)
    n = int((h - 4) / 8.3)
    for k in range(1, n + 1):
        y = k * h / (n + 0.25)
        s = y / oben
        if laengs_z:
            x = cx - hb * 0.4 + (hb * 0.85) * s
            t.zylinder((x, y, cz - ht + 1.0), (x, y, cz + ht - 1.0), 0.75, 'KlotzRot' if k == n else holz, segs=10)
        else:
            zz = cz - ht * 0.4 + (ht * 0.85) * s
            t.zylinder((cx - hb + 1.0, y, zz), (cx + hb - 1.0, y, zz), 0.75, holz, segs=10)


def baue_spieltisch(z, m, t):
    """Kinderspieltisch: weiße Platte mit türkisem Rand genau auf h, vier bunte Beine."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    t.klotz(cx, cz, hb, ht, h - 1.3, h, 'SpWeiss', r=3.0, fo=0.25, fu=0.2, n=4)
    t.klotz(cx, cz, hb - 0.2, ht - 0.2, h - 2.6, h - 1.3, 'SpTuerkis', r=2.8, fo=0.3, fu=0.4, n=4)
    farben = ['SpRot', 'SpGelb', 'SpBlau', 'SpGruen']
    k = 0
    for sx in (-1, 1):
        for sz in (-1, 1):
            ex, ez = bein_platz(z, m, sx, sz, 3.5, h - 2.6)
            bx, bz = cx + sx * (hb - ex), cz + sz * (ht - ez)
            t.dreh(bx, bz, [(0, 0), (1.5, 0), (1.6, 0.4), (1.3, 1.5), (1.25, h - 3.0), (1.6, h - 2.6), (0, h - 2.6)], farben[k], segs=14)
            k += 1


def baue_pilzhocker(z, m, t):
    """Pilzhocker: cremefarbener Stiel, runder Hut in der Farbe aus den Details, auf Wunsch mit Punkten."""
    h = m['h']
    cx, cz = m['x'], m['z']
    r = min(m['b'], m['t']) / 2
    det = m.get('details', '').lower()
    farbe = 'SpRot'
    for wort, mt in (('rot', 'SpRot'), ('gelb', 'SpGelb'), ('blau', 'SpBlau'), ('grün', 'SpGruen'), ('orange', 'SpOrange')):
        if wort in det:
            farbe = mt
            break
    hut = h - 5.0
    t.dreh(cx, cz, [(0, 0), (r * 0.66, 0), (r * 0.7, 0.6), (r * 0.55, 2.5), (r * 0.45, hut * 0.6), (r * 0.5, hut + 0.5), (0, hut + 0.5)],
           'Pilzstiel', segs=20)
    prof = [(0, hut - 0.2), (r * 0.5, hut - 0.4), (r * 0.92, hut + 0.2), (r, hut + 1.2), (r * 0.94, hut + 2.6), (r * 0.76, hut + 3.9),
            (r * 0.45, hut + 4.7), (0, h)]
    t.dreh(cx, cz, prof, farbe, segs=26)
    if 'punkt' in det:
        rnd = random.Random(int(cx * 7 + cz))
        for k in range(9):
            a = rnd.uniform(0, 2 * PI)
            s = rnd.uniform(0.2, 0.85)
            # Punkt auf der Hutfläche: Profil (r, y) linear interpolieren
            tab = [(r * 0.0, h), (r * 0.45, hut + 4.7), (r * 0.76, hut + 3.9), (r * 0.94, hut + 2.6), (r, hut + 1.2)]
            rr = s * r
            for (r0, y0), (r1, y1) in zip(tab, tab[1:]):
                if r0 <= rr <= r1:
                    yy = y0 + (y1 - y0) * (rr - r0) / (r1 - r0)
                    steig = (y1 - y0) / (r1 - r0)
                    break
            nrm = V((math.cos(a) * -steig, 1, math.sin(a) * -steig)).normalized()
            c = V((cx + math.cos(a) * rr, yy - 0.05, cz + math.sin(a) * rr))
            t.dreh(0, 0, [(0, 0), (0.95, 0), (0.85, 0.18), (0, 0.22)], 'SpWeiss', segs=10, achse=(c, nrm))


def baue_rutsche(z, m, t):
    """Rutsche entlang der Strecke: Rutschfläche genau auf der Fahrbahnhöhe, Seitenwangen außerhalb der Bahn,
    Absatz (Kante) dort, wo die Strecke springt; Stützbeine zum Boden."""
    pts = [(s, i, x, zz, y) for (s, i, x, zz, y) in strecken_auf(z, m, rand=1.0) if y > 2]
    if not pts:
        baue_block(z, m, t)
        return
    s = max(set(p[0]['id'] for p in pts), key=lambda sid: sum(1 for p in pts if p[0]['id'] == sid))
    pts = [p for p in pts if p[0]['id'] == s]
    pts.sort(key=lambda p: p[1])
    # in Abschnitte trennen (Sprung > 3 nach unten)
    abschnitte = [[pts[0]]]
    for a, b in zip(pts, pts[1:]):
        if b[1] != a[1] + 1 or a[4] - b[4] > 3:
            abschnitte.append([b])
        else:
            abschnitte[-1].append(b)
    W = min(m['b'], m['t']) / 2 - 0.3
    wand = 1.4
    rand_h = 4.2
    prof = [(-W, -1.3), (W, -1.3), (W, rand_h), (W - wand, rand_h), (W - wand, 0.0), (-W + wand, 0.0), (-W + wand, rand_h), (-W, rand_h)]
    mats_rand = 'RutscheRand'
    for ab in abschnitte:
        P = [V((x, y, zz)) for (_, _, x, zz, y) in ab]
        if len(P) < 2:
            continue
        # ein Stück verlängern (unter die Kante bzw. auf das Bett)
        d0 = (P[0] - P[1])
        d0.y = 0
        d0.normalize()
        d1 = (P[-1] - P[-2])
        d1.y = 0
        d1.normalize()
        P = [P[0] + d0 * 2.0] + P + [P[-1] + d1 * 1.6]
        ringe = []
        for i, p in enumerate(P):
            a, b = P[max(i - 1, 0)], P[min(i + 1, len(P) - 1)]
            f = V((b.x - a.x, 0, b.z - a.z)).normalized()
            q = V((-f.z, 0, f.x))
            ringe.append([t.bm.verts.new(p + q * u + V((0, v, 0))) for u, v in prof])
        n = len(prof)
        fs = []
        for r0, r1 in zip(ringe, ringe[1:]):
            for k in range(n):
                k1 = (k + 1) % n
                mt = 'Rutsche'
                fs.append(t.face([r0[k], r0[k1], r1[k1], r1[k]], mt))
        fs.append(t.face(list(reversed(ringe[0])), 'RutscheRand'))
        fs.append(t.face(ringe[-1], 'RutscheRand'))
        bmesh.ops.recalc_face_normals(t.bm, faces=fs)
        # weiche Wülste oben auf den Wangen
        for sg in (-1, 1):
            wl = []
            for i, p in enumerate(P):
                a, b = P[max(i - 1, 0)], P[min(i + 1, len(P) - 1)]
                f = V((b.x - a.x, 0, b.z - a.z)).normalized()
                q = V((-f.z, 0, f.x))
                wl.append(p + q * sg * (W - wand / 2) + V((0, rand_h, 0)))
            wl[0], wl[-1] = wl[0] + d0 * 0.4, wl[-1] + d1 * 0.4   # nicht flächengleich mit der Stirnseite enden
            t.rohr(wl, 0.85, 'RutscheRand', n=8)
        # Stützbeine am unteren Ende des Abschnitts (wenn es nicht auf einem Möbel aufliegt)
        ende = P[-1]
        unter = z.boden_unter(ende.x, ende.z, ende.y - 2)
        if ende.y - unter > 6:
            f = V((P[-1].x - P[-3].x, 0, P[-1].z - P[-3].z)).normalized()
            q = V((-f.z, 0, f.x))
            for sg in (-1, 1):
                c = ende - f * 2.5 + q * sg * (W + 0.9)
                if z.frei(c.x, c.z, 0, ende.y, r=1.2):
                    t.klotz(c.x, c.z, 0.9, 0.9, 0, ende.y + 2.0, 'RutscheRand', r=0.5, fo=0.5, n=2, m=1)
                    t.kugel((c.x, ende.y + 2.0, c.z), 1.1, 'RutscheRand', segs=10, ringe=6)
            c = ende - f * 2.5
            t.zylinder(c + q * -(W + 0.9) + V((0, 4, 0)) - V((0, ende.y, 0)) + V((0, ende.y * 0.35, 0)),
                       c + q * (W + 0.9) + V((0, ende.y * 0.35 + 4 - ende.y, 0)) + V((0, 0, 0)), 0.5, 'RutscheRand', segs=8)


def baue_baellebad(z, m, t):
    """Faltbares Bällebad mit gepolstertem Rand in Blau/Weiß, randvoll mit bunten Bällen;
    wo eine Strecke darüber führt, liegt ein Holzsteg genau auf der Fahrbahnhöhe."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    w = 3.4
    t.kante = 75   # Bälle und Polster weich schattieren
    # Boden
    t.klotz(cx, cz, hb - 0.5, ht - 0.5, 0, 0.6, 'BadRandB', r=2.0, n=2)
    # Polsterrand aus Segmenten (abwechselnd blau/weiß)
    seg = 3
    for sz in (-1, 1):
        for k in range(seg):
            xa = cx - hb + k * (2 * hb) / seg
            xb = xa + (2 * hb) / seg
            t.klotz((xa + xb) / 2, cz + sz * (ht - w / 2), (xb - xa) / 2 - 0.05, w / 2, 0, h, ['BadRandA', 'BadRandB'][(k + (sz > 0)) % 2],
                    r=1.2, fo=1.5, fu=0.4, n=2, m=2, wulst=0.15)
    for sx in (-1, 1):
        for k in range(seg):
            za_, zb_ = cz - ht + w + k * (2 * ht - 2 * w) / seg, cz - ht + w + (k + 1) * (2 * ht - 2 * w) / seg
            t.klotz(cx + sx * (hb - w / 2), (za_ + zb_) / 2, w / 2, (zb_ - za_) / 2 - 0.05, 0, h, ['BadRandB', 'BadRandA'][(k + (sx > 0)) % 2],
                    r=1.2, fo=1.5, fu=0.4, n=2, m=2, wulst=0.15)
    # Steg, wo eine Strecke über das Bad fährt
    steg = [(s, i, x, zz, y) for (s, i, x, zz, y) in strecken_auf(z, m, rand=0.0) if y >= h + 0.4]
    steg_x = None
    if steg:
        xs = [p[2] for p in steg]
        zs = [p[3] for p in steg]
        ys = [p[4] for p in steg]
        y_steg = min(ys)
        if max(xs) - min(xs) < max(zs) - min(zs):
            sx_ = sum(xs) / len(xs)
            steg_x = (sx_, 'z')
            t.klotz(sx_, cz, 6.6, ht + 0.4, y_steg - 1.5, y_steg, 'BucheHell', r=0.8, fo=0.25, fu=0.3, n=2, m=1)
            for sz in (-1, 1):
                t.klotz(sx_, cz + sz * (ht - w / 2), 6.0, 1.2, h - 1.0, y_steg - 1.5, 'BucheHell', r=0.4, n=1)
        else:
            sz_ = sum(zs) / len(zs)
            steg_x = (sz_, 'x')
            t.klotz(cx, sz_, hb + 0.4, 6.6, y_steg - 1.5, y_steg, 'BucheHell', r=0.8, fo=0.25, fu=0.3, n=2, m=1)
    # Bälle: oben eine dichte Lage (nur die obere Hälfte ist zu sehen), darunter eine bunte Füllung
    rnd = random.Random(31)
    farben = ['SpRot', 'SpGelb', 'SpBlau', 'SpGruen', 'SpOrange', 'SpRosa', 'SpLila', 'SpTuerkis']
    rb = 1.9
    xa, xb = cx - hb + w + rb * 0.7, cx + hb - w - rb * 0.7
    za_, zb_ = cz - ht + w + rb * 0.7, cz + ht - w - rb * 0.7
    t.klotz(cx, cz, hb - w + 0.3, ht - w + 0.3, 0.6, h - 4.2, 'SpBlau', r=1.0, n=2)
    rb_ = rutschen_blick(z)
    kam = rb_[0] if rb_ else None

    def kam_sicht(px, pz):
        """Ball liegt vor der Autokamera im Bild und nah genug, dass man seine Kanten sähe."""
        if not kam:
            return False
        vx, vz = rb_[1][0] - kam[0], rb_[1][2] - kam[2]
        lv = math.hypot(vx, vz) or 1
        dx, dz = px - kam[0], pz - kam[2]
        vor = (dx * vx + dz * vz) / lv
        quer = abs(dx * vz - dz * vx) / lv
        return 10 < vor < 34 and quer < vor * 0.75 + 3
    j = 0
    zz = za_
    while zz <= zb_ + 0.01:
        xx = xa + (rb if j % 2 else 0)
        while xx <= xb + 0.01:
            px, pz = xx + rnd.uniform(-0.35, 0.35), zz + rnd.uniform(-0.35, 0.35)
            y = h - 2.4 + rnd.uniform(-0.6, 0.6)
            if steg_x and abs((px if steg_x[1] == 'z' else pz) - steg_x[0]) < 7.8:
                y = min(y, h - 3.6)
            mt = rnd.choice(farben)
            if kam_sicht(px, pz):
                halbball(t, px, y, pz, rb, mt, segs=14, fein=True)  # im Vordergrund der Autokamera: rund
            else:
                halbball(t, px, y, pz, rb, mt)
            xx += rb * 2.0
        zz += rb * 1.75
        j += 1


def halbball(t, x, y, zz, r, mat, segs=7, fein=False):
    """Ball, von dem nur die obere Hälfte gebraucht wird (Bällebad): spart Dreiecke."""
    if fein == 2:
        winkel = (-1.0, -0.6, -0.25, 0.1, 0.4, 0.7, 0.95, 1.18, 1.38)
    else:
        winkel = (-0.9, -0.3, 0.2, 0.6, 1.0, 1.3) if fein else (-0.6, 0.2, 0.9)
    prof = [(r * math.cos(a), r * math.sin(a)) for a in winkel] + [(0, r)]
    vs = t.dreh(x, zz, [(rr, y + yy) for rr, yy in prof], mat, segs=segs)
    t.weich(vs)


# Zuordnung (vorn einhängen, spezifische zuerst)
for eintrag in reversed([
    (r'schreibtisch', baue_schreibtisch),
    (r'murmel', baue_murmelbahn),
    (r'spielzeugregal|würfelregal', baue_spielzeugregal),
    (r'straßenteppich|strassenteppich|spielteppich', baue_strassenteppich),
    (r'puzzle', baue_puzzlematte),
    (r'spielplatte|bauplatte', baue_spielplatte),
    (r'burg', baue_burg),
    (r'truhe', baue_truhe),
    (r'trampolin', baue_trampolin),
    (r'sitzsack', baue_sitzsack),
    (r'bausteinkiste|bauklotzkiste|bausteine', baue_bausteinkiste),
    (r'hochbett', baue_hochbett),
    (r'leiter', baue_leiter),
    (r'spieltisch', baue_spieltisch),
    (r'hocker', baue_pilzhocker),
    (r'rutsche', baue_rutsche),
    (r'bällebad|baellebad', baue_baellebad),
]):
    BAUPLAN.insert(0, eintrag)


# ================================================================== Hülle (Fenster über dem Schreibtisch, gelbe Wand hinterm Hochbett)
WAND_NAME = {(0, -1): 'n', (0, 1): 's', (-1, 0): 'w', (1, 0): 'o'}


def huelle(z):
    B, T, H = z.B, z.T, z.H
    d = 4.0
    boden = Teil('boden', kante=10)
    boden.quader(-d, B + d, -1.0, 0.0, -d, T + d, 'Parkett')
    st = z.finde('schreibtisch') or z.finde('fensterbank')
    if st and st['z'] - st['t'] / 2 < 25:
        fx0, fx1 = st['x'] - st['b'] / 2 + 3, st['x'] + st['b'] / 2 - 3
        fy0 = st['h'] + 14
    else:
        fx0, fx1 = B * 0.2, B * 0.2 + 70
        fy0 = 50
    fy1 = min(H - 14, fy0 + 60)
    tuer_x = freie_wandstelle(z, 'n', 50, meiden=[(fx0 - 30, fx1 + 30)])
    tuer = (tuer_x, tuer_x + 46) if tuer_x is not None else None
    tuer_h = 102
    oeff = {'n': [(fx0, fx1, fy0, fy1)] + ([(tuer[0], tuer[1], 0, tuer_h)] if tuer else []), 's': [], 'w': [], 'o': []}
    wand_mat = {'n': 'Wand', 's': 'Wand', 'o': 'Wand', 'w': 'Wand'}
    bett = z.finde('hochbett')
    if bett:
        wand_mat[WAND_NAME[wand_richtung(z, bett)]] = 'WandAkzent'
    waende = {}
    for w in ('n', 's', 'w', 'o'):
        t = Teil('wand_' + w, kante=30)
        waende[w] = t
        L = B if w in ('n', 's') else T
        def kasten(u0, u1, v0, v1, mt=wand_mat[w], tief=(0, d), w=w, t=t):
            if u1 - u0 < 0.01 or v1 - v0 < 0.01:
                return
            if w == 'n':
                t.quader(u0, u1, v0, v1, -tief[1], -tief[0], mt)
            elif w == 's':
                t.quader(u0, u1, v0, v1, T + tief[0], T + tief[1], mt)
            elif w == 'w':
                t.quader(-tief[1], -tief[0], v0, v1, u0, u1, mt)
            else:
                t.quader(B + tief[0], B + tief[1], v0, v1, u0, u1, mt)
        u_anf, u_end = (-d, L + d) if w in ('n', 's') else (0, L)
        schnitte = sorted(oeff[w])
        u = u_anf
        for (o0, o1, v0, v1) in schnitte:
            kasten(u, o0, 0, H)
            kasten(o0, o1, 0, v0)
            kasten(o0, o1, v1, H)
            u = o1
        kasten(u, u_end, 0, H)
        teile = [(0, L)]
        for (o0, o1, v0, v1) in schnitte:
            if v0 < 1:
                neu = []
                for a, b in teile:
                    if o1 <= a or o0 >= b:
                        neu.append((a, b))
                    else:
                        if o0 - 2 > a:
                            neu.append((a, o0 - 2))
                        if o1 + 2 < b:
                            neu.append((o1 + 2, b))
                teile = neu
        for a, b in teile:
            fussleiste(t, w, a, b, z)
    fenster(waende['n'], z, fx0, fx1, fy0, fy1, d)
    # Fensterbank (schmal, weiß) unter dem Fenster
    waende['n'].klotz((fx0 + fx1) / 2, 1.2, (fx1 - fx0) / 2 + 3, 1.6, fy0 - 1.6, fy0, 'Leiste', r=0.4, fo=0.4, n=1, m=1)
    if tuer:
        tuer_bauen(waende['n'], z, tuer[0], tuer[1], tuer_h, d)
    z.fenster, z.tuer = (fx0, fx1, fy0, fy1), tuer
    wanddeko(z, waende)
    decke = Teil('decke', kante=10)
    decke.quader(-d, B + d, H, H + d, -d, T + d, 'Decke')
    return dict(fenster=(fx0, fx1, fy0, fy1), tuer=tuer, waende=waende)


# ================================================================== Wanddeko
def wand_abb(z, w, tt):
    """(u entlang der Wand, v hoch) -> Spielkoordinaten, tt in den Raum."""
    B, T = z.B, z.T
    if w == 'n':
        return lambda u, v: V((u, v, tt)), (0, 0, 1)
    if w == 's':
        return lambda u, v: V((B - u, v, T - tt)), (0, 0, -1)
    if w == 'w':
        return lambda u, v: V((tt, v, T - u)), (1, 0, 0)
    return lambda u, v: V((B - tt, v, u)), (-1, 0, 0)


def blatt_an_wand(t, z, w, u, v, bb, hh, motiv, dreh=0.0):
    """Kinderzeichnung mit Klebestreifen an der Wand (keine Schrift, keine Gesichter)."""
    cs, sn = math.cos(dreh), math.sin(dreh)
    def lok(tt):
        abb, nrm = wand_abb(z, w, tt)
        return (lambda a, b: abb(u + a * cs - b * sn, v + a * sn + b * cs)), nrm
    abb0, nrm = lok(0.06)
    flaeche(t, [abb0(-bb / 2, -hh / 2), abb0(bb / 2, -hh / 2), abb0(bb / 2, hh / 2), abb0(-bb / 2, hh / 2)], 'Papier', nrm)
    abb1, _ = lok(0.09)
    s = min(bb, hh) / 10
    lw = 0.45 * s
    def strich_(pts, mat, breite=lw):
        strich(t, pts, breite, abb1, mat, nrm)
    def fl(pts, mat, tt=0.09):
        a2, _ = lok(tt)
        flaeche(t, [a2(*p) for p in pts], mat, nrm)
    if motiv == 0:      # Haus mit Sonne
        fl(kreis2(-bb * 0.28, hh * 0.27, 1.4 * s, 14), 'SpGelb')
        for k in range(8):
            a = 2 * PI * k / 8
            strich_([(-bb * 0.28 + math.cos(a) * 1.9 * s, hh * 0.27 + math.sin(a) * 1.9 * s),
                     (-bb * 0.28 + math.cos(a) * 2.7 * s, hh * 0.27 + math.sin(a) * 2.7 * s)], 'SpOrange')
        strich_([(0.2 * s, -3.2 * s), (0.2 * s, 0.2 * s), (3.8 * s, 0.2 * s), (3.8 * s, -3.2 * s), (0.2 * s, -3.2 * s)], 'SpRot')
        strich_([(-0.3 * s, 0.0), (2.0 * s, 2.4 * s), (4.3 * s, 0.0)], 'SpBlau', lw * 1.2)
        fl([(1.4 * s, -3.2 * s), (2.4 * s, -3.2 * s), (2.4 * s, -1.6 * s), (1.4 * s, -1.6 * s)], 'KlotzNatur', 0.1)
        strich_([(-bb / 2 + 0.6 + k * 0.9 * s, -hh / 2 + 1.2 * s + (0.5 if k % 2 else -0.2) * s)
                 for k in range(int((bb - 1.2) / (0.9 * s)))], 'SpGruen')
    elif motiv == 1:    # Regenbogen mit Wolken
        for k, mt in enumerate(['SpRot', 'SpOrange', 'SpGelb', 'SpGruen', 'SpBlau', 'SpLila']):
            rr = (4.0 - k * 0.5) * s
            strich_([(math.cos(PI * j / 14) * rr, -2.2 * s + math.sin(PI * j / 14) * rr) for j in range(15)], mt, lw * 1.1)
        for cx_, cy_, rr in ((-3.6, -2.4, 0.9), (-2.7, -2.0, 1.1), (3.0, -2.3, 1.0), (3.9, -2.6, 0.8)):
            fl(kreis2(cx_ * s, cy_ * s, rr * s, 12), 'PlueschBlau', 0.1)
    elif motiv == 2:    # Auto auf der Straße (Seitenansicht, generisch)
        strich_([(-bb / 2 + 0.6, -2.6 * s), (bb / 2 - 0.6, -2.6 * s)], 'SpSchwarz', lw * 1.3)
        fl([(a, b) for a, b in rundrechteck(0, -0.6 * s, 3.4 * s, 1.1 * s, 0.7 * s, 2)], 'SpRot')
        fl([(a, b) for a, b in rundrechteck(-0.4 * s, 1.1 * s, 1.8 * s, 0.9 * s, 0.6 * s, 2)], 'SpRot')
        fl([(a, b) for a, b in rundrechteck(-0.4 * s, 1.1 * s, 1.3 * s, 0.55 * s, 0.4 * s, 2)], 'PlueschBlau', 0.11)
        for a in (-2.0, 2.0):
            fl(kreis2(a * s, -1.6 * s, 0.85 * s, 12), 'SpSchwarz', 0.11)
        fl(kreis2(3.3 * s, 3.2 * s, 1.0 * s, 12), 'SpGelb')
    elif motiv == 3:    # Blumenwiese
        for k, (fx, mt) in enumerate(((-2.8, 'SpRot'), (0.0, 'SpLila'), (2.8, 'SpOrange'))):
            strich_([(fx * s, -3.6 * s), (fx * s + 0.3 * s, -0.4 * s + (k % 2) * s)], 'SpGruen')
            for j in range(5):
                a = 2 * PI * j / 5
                fl(kreis2(fx * s + 0.3 * s + math.cos(a) * 0.9 * s, -0.2 * s + (k % 2) * s + math.sin(a) * 0.9 * s, 0.6 * s, 10), mt)
            fl(kreis2(fx * s + 0.3 * s, -0.2 * s + (k % 2) * s, 0.5 * s, 10), 'SpGelb', 0.1)
        strich_([(-bb / 2 + 0.6 + k * 0.8 * s, -hh / 2 + 1.0 * s + (0.6 if k % 2 else -0.1) * s)
                 for k in range(int((bb - 1.2) / (0.8 * s)))], 'SpGruen')
    else:               # Segelboot auf Wellen
        fl([(-3.4 * s, -1.0 * s), (3.4 * s, -1.0 * s), (2.4 * s, -2.4 * s), (-2.4 * s, -2.4 * s)], 'KlotzRot')
        strich_([(0, -1.0 * s), (0, 3.6 * s)], 'KlotzNatur')
        fl([(0.3 * s, -0.6 * s), (0.3 * s, 3.4 * s), (3.0 * s, -0.6 * s)], 'SpGelb')
        fl([(-0.3 * s, -0.3 * s), (-0.3 * s, 2.6 * s), (-2.4 * s, -0.3 * s)], 'PlueschBlau')
        strich_([(-bb / 2 + 0.6 + j * 0.5 * s, -3.0 * s + math.sin(j * 1.2) * 0.35 * s) for j in range(int((bb - 1.2) / (0.5 * s)))],
                'SpBlau', lw * 1.3)
    # Klebestreifen an den oberen Ecken
    abb2, _ = lok(0.12)
    for sg in (-1, 1):
        cx_, cy_ = sg * (bb / 2 - 0.4), hh / 2 - 0.2
        a = sg * 0.6
        pts = [(cx_ + math.cos(a) * du - math.sin(a) * dv, cy_ + math.sin(a) * du + math.cos(a) * dv)
               for du, dv in ((-1.4, -0.45), (1.4, -0.45), (1.4, 0.45), (-1.4, 0.45))]
        flaeche(t, [abb2(*p) for p in pts], 'Klebeband', nrm)


def wimpelkette(t, z, w, u0, u1, v, durchhang=6.0, tt=1.5):
    """Wimpelkette: Schnur in zwei Bögen, daran bunte Stoffdreiecke."""
    abb, nrm = wand_abb(z, w, tt)
    bogen = 2
    pts = []
    n = 40
    for k in range(n + 1):
        s = k / n
        u = u0 + (u1 - u0) * s
        ph = (s * bogen) % 1.0
        pts.append((u, v - durchhang * 4 * ph * (1 - ph)))
    t.rohr([abb(u, vv) for u, vv in pts], 0.18, 'Seil', n=4)
    for k in range(2):
        a = abb(u0 + (u1 - u0) * k, v)
        t.kugel((a.x, a.y, a.z), 0.5, 'Messing', segs=6, ringe=4)
    m = int((u1 - u0) / 7.0)
    for j in range(m):
        s = (j + 0.5) / m
        u = u0 + (u1 - u0) * s
        ph = (s * bogen) % 1.0
        vv = v - durchhang * 4 * ph * (1 - ph)
        b = 2.4
        vs = [t.bm.verts.new(abb(u - b, vv - 0.1)), t.bm.verts.new(abb(u + b, vv - 0.1)), t.bm.verts.new(abb(u + 0.2, vv - 5.6))]
        # leicht von der Wand weg gekippt
        vs[2].co += V(nrm) * 0.9
        t.face(vs, 'Wimpel%d' % (j % 4 + 1))


def wanddeko(z, waende):
    B, T, H = z.B, z.T, z.H
    rnd = random.Random(12)
    tuer = getattr(z, 'tuer', None)
    fx0, fx1, fy0, fy1 = getattr(z, 'fenster', (0, 0, 0, 0))
    # Nordwand: Wimpelkette zwischen Tür und Ostwand, darunter zwei Zeichnungen
    u0 = (tuer[1] + 14) if tuer else fx1 + 40
    u1 = B - 10
    if u1 - u0 > 60:
        wimpelkette(waende['n'], z, 'n', u0, u1, H - 18, durchhang=7)
        for k, motiv in enumerate((1, 2)):
            u = u0 + (u1 - u0) * (0.3 + 0.38 * k)
            blatt_an_wand(waende['n'], z, 'n', u, 76 + 4 * k, 17, 13, motiv, dreh=(-0.06 if k else 0.05))
    # Westwand über dem Regal: drei Zeichnungen
    rg = z.finde('regal')
    if rg and rg['x'] - rg['b'] / 2 < 20:
        um = T - rg['z']
        for k, (du, dv, motiv) in enumerate(((-24, 4, 0), (0, 10, 3), (23, 2, 4))):
            blatt_an_wand(waende['w'], z, 'w', um + du, rg['h'] + 20 + dv, 16, 12.5, motiv, dreh=rnd.uniform(-0.08, 0.08))
        # Messlatte daneben (bunte Abschnitte ohne Zahlen)
        u = um + rg['t'] / 2 + 14
        abb, nrm = wand_abb(z, 'w', 0.15)
        for k in range(10):
            flaeche(waende['w'], [abb(u - 2.2, 5 + k * 7.5), abb(u + 2.2, 5 + k * 7.5), abb(u + 2.2, 12.5 + k * 7.5), abb(u - 2.2, 12.5 + k * 7.5)],
                    SPIEL[k % 8], nrm)
            abb2, _ = wand_abb(z, 'w', 0.2)
            flaeche(waende['w'], [abb2(u - 2.2, 12.2 + k * 7.5), abb2(u, 12.2 + k * 7.5), abb2(u, 12.7 + k * 7.5), abb2(u - 2.2, 12.7 + k * 7.5)],
                    'SpWeiss', nrm)
    # Wand hinter dem Hochbett: Sterne und Zeichnungen
    bett = z.finde('hochbett')
    if bett:
        w = WAND_NAME[wand_richtung(z, bett)]
        t = waende[w]
        if w in ('o', 'w'):
            ua, ub = (bett['z'] - bett['t'] / 2, bett['z'] + bett['t'] / 2)
            if w == 'w':
                ua, ub = T - ub, T - ua
        else:
            ua, ub = bett['x'] - bett['b'] / 2, bett['x'] + bett['b'] / 2
            if w == 's':
                ua, ub = B - ub, B - ua
        abb, nrm = wand_abb(z, w, 0.08)
        for k in range(16):
            u = rnd.uniform(ua + 5, ub - 5)
            v = rnd.uniform(bett['h'] + 22, H - 8)
            flaeche(t, [abb(*p) for p in stern2(u, v, rnd.uniform(1.2, 2.6), 5, 0.45, rnd.uniform(0, 1.2))],
                    'Stern', nrm)
        blatt_an_wand(t, z, w, ua + (ub - ua) * 0.62, bett['h'] + 31, 18, 14, 0, dreh=0.04)
        # Steckdose unter dem Bett
        steckdose(t, w, (ua + ub) / 2 + 20 if w in ('n', 's') else ((bett['z'] + bett['t'] / 2 + 8) if w == 'o' else T - bett['z']), 7, z)
    # Südwand: zwei Zeichnungen über dem Trampolin / der Kiste
    for k, (tx, motiv) in enumerate(((0.45, 3), (0.62, 1))):
        blatt_an_wand(waende['s'], z, 's', B * tx, 72 + 6 * k, 17, 13, motiv, dreh=rnd.uniform(-0.07, 0.07))
    # Steckdose neben dem Schreibtisch
    st = z.finde('schreibtisch')
    if st:
        steckdose(waende['n'], 'n', st['x'] - st['b'] / 2 + 6, 7, z)


# ================================================================== Kleinkram auf dem Boden
def kleinkram(z):
    t = Teil('kleinkram')
    rnd = random.Random(42)
    def platz(x, zz, r, y1=6, abstand=0):
        for k in range(90):
            a = k * 2.4
            rr = k * 1.3
            px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
            if z.auto_pos and math.hypot(px - z.auto_pos[0], pz - z.auto_pos[2]) < r + 10:
                continue
            if any(math.hypot(px - kx, pz - kz) < r + kr + abstand for kx, kz, kr in z.kram):
                continue
            if 6 < px < z.B - 6 and 6 < pz < z.T - 6 and z.frei(px, pz, 0, y1, r=r) and z.frei_moebel(px, pz, r):
                z.kram.append((px, pz, r))
                return px, pz
        return None
    def y_an(x, zz):
        return boden_hoehe(z, x, zz)
    # Holzeisenbahn: Schienen mit Rillen, Lok und Wagen (ohne Gesicht)
    p = platz(*ziel_bei(z, 'spielplatte', 0, 1, 18), 13)
    if p:
        holzeisenbahn(t, z, p[0], y_an(*p), p[1], rnd)
    # Bauklötze bei der Bausteinkiste
    ki = z.finde('bausteinkiste') or z.finde('kiste')
    if ki:
        for k in range(6):
            q = platz(ki['x'] - ki['b'] / 2 - 6 - k * 3, ki['z'] - 6 + rnd.uniform(-4, 4), 2.6)
            if q:
                yy = y_an(*q)
                art = k % 3
                mt = KLOETZE[(k * 3) % 7]
                if art == 0:
                    bauklotz(t, q[0], yy, q[1], 1.6, 1.6, 1.6, mt, dreh=rnd.uniform(0, 1.5))
                elif art == 1:
                    walze(t, q[0], yy, q[1], 1.3, 3.0, mt, segs=12)
                else:
                    dreieckklotz(t, q[0], yy, q[1], 3.6, 2.6, 2.6, mt, dreh=rnd.uniform(0, 3))
    # Noppensteine beim Kiesbett der Kartbahn (Legosteine-Auslauf)
    for s in z.strecken:
        if not re.search('lego|noppen', s.get('text', ''), re.I):
            continue
        for (a, b, seite) in s.get('kies', [])[:1]:
            P = s['pk']
            i = int((a + b) / 2 * len(P)) % len(P)
            pa, pb = P[i], P[(i + 1) % len(P)]
            fx, fz = pb[0] - pa[0], pb[1] - pa[1]
            l = math.hypot(fx, fz) or 1
            rx, rz = -fz / l, fx / l
            for k in range(4):
                bx = pa[0] + rx * seite * (s['breite'] / 2 + 14 + k * 2) + fx / l * (k * 4 - 6)
                bz = pa[1] + rz * seite * (s['breite'] / 2 + 14 + k * 2) + fz / l * (k * 4 - 6)
                q = platz(bx, bz, 2.8)
                if q:
                    noppenstein(t, q[0], y_an(*q), q[1], 4 if k % 2 == 0 else 2, 2, SPIEL[k % 4], dreh=rnd.uniform(0, PI))
    # Kreisel, Malblock mit Buntstiften, Papierflieger, Murmeln im Freien
    tr = z.finde('truhe')
    if tr:
        q = platz(tr['x'] - 18, tr['z'] - 30, 3.2)
        if q:
            kreisel(t, q[0], y_an(*q), q[1], r=2.4, kipp=0.42, dreh=0.8)
        q = platz(tr['x'] - 8, tr['z'] - 55, 8)
        if q:
            yy = y_an(*q)
            malblock(t, q[0], yy, q[1], 0.5, gr=1.1, motiv=1)
            for k, mt in enumerate(['SpRot', 'SpBlau', 'SpGelb', 'SpGruen']):
                buntstift_liegend(t, q[0] + 9 + k * 1.2, yy, q[1] - 2 + k * 1.6, 1.2 + k * 0.5, mt, laenge=6.5)
        q = platz(tr['x'] - 35, tr['z'] - 70, 5)
        if q:
            papierflieger(t, q[0], y_an(*q), q[1], -0.7, gr=1.1, kipp=0.12)
    mb = z.finde('murmel')
    if mb:
        for k, mt in enumerate(['Murmel1', 'Murmel3', 'Murmel2']):
            q = platz(mb['x'] + mb['b'] / 2 + 5 + k * 3, mb['z'] + mb['t'] / 2 + 4 + k * 2, 0.9)
            if q:
                yy = y_an(*q)
                t.kugel((q[0], yy + 0.75, q[1]), 0.75, mt, segs=10, ringe=6)
    # ausgebüxte Bälle neben dem Bällebad
    bb = z.finde('bällebad') or z.finde('baellebad')
    if bb:
        for k, mt in enumerate(['SpRot', 'SpGelb', 'SpBlau', 'SpGruen']):
            q = platz(bb['x'] - bb['b'] / 2 - 5 - k * 3, bb['z'] + bb['t'] / 2 - 2 + k * 4, 1.9)
            if q:
                t.kugel((q[0], y_an(*q) + 1.9, q[1]), 1.9, mt, segs=12, ringe=7)
    # Papierflieger unter dem Fenster
    st = z.finde('schreibtisch')
    if st:
        q = platz(st['x'] + st['b'] / 2 + 8, st['z'] + 4, 5)
        if q:
            papierflieger(t, q[0], y_an(*q), q[1], 2.4, gr=1.0, kipp=-0.1)


def ziel_bei(z, mid, dx, dz, abstand):
    """Punkt neben einem Möbel: dx/dz = Seite (-1, 0, 1), abstand vom Rand."""
    m = z.finde(mid)
    if not m:
        return (z.B / 2, z.T / 2)
    return (m['x'] + dx * (m['b'] / 2 + abstand), m['z'] + dz * (m['t'] / 2 + abstand))


def holzeisenbahn(t, z, x, y, zz, rnd):
    """Ein paar Holzschienen (gerade und gebogen, mit Rillen) und eine kleine Lok mit Wagen."""
    up = (0, 1, 0)
    b, hh = 2.0, 0.6
    # Weg: gerade, Bogen 45°, gerade – Richtung so gewählt, dass alles im Zimmer und abseits der Strecken bleibt
    def weg(winkel, bogen):
        pfad = [('g', 7.2), ('g', 7.2), ('k', bogen), ('k', bogen), ('g', 7.2), ('g', 7.2)]
        a = winkel
        px, pz = x - 12 * math.cos(winkel), zz - 12 * math.sin(winkel)
        stuecke = []
        for art, wert in pfad:
            pts = []
            if art == 'g':
                for j in range(2):
                    pts.append((px + math.cos(a) * wert * j, pz + math.sin(a) * wert * j))
            else:
                R = 9.0 * (1 if wert > 0 else -1)
                for j in range(7):
                    aa = a + wert * j / 6
                    cxr, czr = px - math.sin(a) * R, pz + math.cos(a) * R
                    pts.append((cxr + math.sin(aa) * R, czr - math.cos(aa) * R))
                a += wert
            px, pz = pts[-1]
            stuecke.append(pts)
        return stuecke
    stuecke = None
    for winkel in (0.15, -0.15, math.pi + 0.15, math.pi - 0.15, 1.7, -1.4):
        for bogen in (0.38, -0.38):
            kand = weg(winkel, bogen)
            alle = [q for pts in kand for q in pts]
            if all(4 < qx < z.B - 4 and 4 < qz < z.T - 4 and z.frei(qx, qz, 0, y + 6, r=2) for qx, qz in alle):
                stuecke = kand
                break
        if stuecke:
            break
    if stuecke is None:
        return
    for pts in stuecke:
        # Schienenkörper als Band
        links, rechts, ob_l, ob_r = [], [], [], []
        for i, (qx, qz) in enumerate(pts):
            ax, az = pts[max(i - 1, 0)]
            bx, bz = pts[min(i + 1, len(pts) - 1)]
            l = math.hypot(bx - ax, bz - az) or 1
            nx, nz = -(bz - az) / l, (bx - ax) / l
            ob_l.append(V((qx + nx * b / 2, y + hh, qz + nz * b / 2)))
            ob_r.append(V((qx - nx * b / 2, y + hh, qz - nz * b / 2)))
            links.append(V((qx + nx * b / 2, y, qz + nz * b / 2)))
            rechts.append(V((qx - nx * b / 2, y, qz - nz * b / 2)))
        ringe = [[links[i], ob_l[i], ob_r[i], rechts[i]] for i in range(len(pts))]
        vs = [[t.bm.verts.new(p) for p in r] for r in ringe]
        for i in range(len(vs) - 1):
            for k in range(3):
                t.face([vs[i][k], vs[i][k + 1], vs[i + 1][k + 1], vs[i + 1][k]], 'KlotzNatur')
        t.face(vs[0][::-1], 'KlotzNatur')
        t.face(vs[-1], 'KlotzNatur')
        for sg in (-0.55, 0.55):
            band = []
            for i, (qx, qz) in enumerate(pts):
                ax, az = pts[max(i - 1, 0)]
                bx, bz = pts[min(i + 1, len(pts) - 1)]
                l = math.hypot(bx - ax, bz - az) or 1
                nx, nz = -(bz - az) / l, (bx - ax) / l
                band.append((qx + nx * sg, qz + nz * sg))
            strich(t, band, 0.28, lambda u, v: V((u, y + hh + 0.01, v)), 'Buche', up)
    # Lok und Wagen auf dem ersten Stück
    (ax, az), (bx, bz) = stuecke[0][0], stuecke[0][-1]
    a0 = math.atan2(bz - az, bx - ax)
    cs, sn = math.cos(a0), math.sin(a0)
    def P(u, v, w):
        return V((ax + u * cs - w * sn, y + hh + v, az + u * sn + w * cs))
    yb = y + hh
    for (u0, laenge, farbe, lok) in ((1.0, 5.6, 'KlotzRot', False), (7.2, 6.0, 'KlotzBlau', True)):
        c = P(u0 + laenge / 2, 0, 0)
        t.klotz(c.x, c.z, laenge / 2, 1.15, yb + 0.9, yb + 1.9, farbe if lok else 'KlotzNatur', r=0.35, fo=0.3, fu=0.2, n=1, m=1, dreh=a0)
        for du in (0.9, laenge - 0.9):
            for sw in (-1, 1):
                q = P(u0 + du, 0.95, sw * 1.2)
                t.dreh(0, 0, [(0, 0), (0.85, 0), (0.85, 0.35), (0, 0.4)], 'SpSchwarz' if lok else 'KlotzRot', segs=12,
                       achse=(q, V((-sn * sw, 0, cs * sw))))
        if lok:
            # Kessel, Schornstein, Führerhaus
            t.dreh(0, 0, [(0, 0), (1.0, 0), (1.1, 0.2), (1.1, 3.4), (0.9, 3.6), (0, 3.6)], farbe, segs=14,
                   achse=(P(u0 + 3.8, 2.9, 0), V((-cs, 0, -sn))))
            t.dreh(0, 0, [(0, 0), (0.45, 0), (0.45, 1.3), (0.75, 1.7), (0.75, 2.0), (0, 2.0)], 'SpSchwarz', segs=10,
                   achse=(P(u0 + 1.4, 3.8, 0), V((0, 1, 0))))
            c2 = P(u0 + laenge - 1.3, 0, 0)
            t.klotz(c2.x, c2.z, 1.3, 1.2, yb + 1.9, yb + 5.0, farbe, r=0.3, fo=0.25, n=1, m=1, dreh=a0)
            t.klotz(c2.x, c2.z, 1.7, 1.45, yb + 5.0, yb + 5.5, 'KlotzGelb', r=0.3, fo=0.2, fu=0.1, n=1, m=1, dreh=a0)
        else:
            # Ladung: zwei Klötze
            q = P(u0 + 1.6, 0, 0)
            bauklotz(t, q.x, yb + 1.9, q.z, 0.9, 0.9, 0.9, 'KlotzGelb', dreh=a0 + 0.3)
            q = P(u0 + 3.9, 0, 0)
            walze(t, q.x, yb + 1.9, q.z, 0.8, 1.8, 'KlotzGruen', segs=10)
        # Magnetkupplung
        q = P(u0 + laenge + 0.2, 1.4, 0)
        t.kugel((q.x, q.y, q.z), 0.35, 'SpSchwarz', segs=6, ringe=4)


# ================================================================== Strecken-Vorschau: Kiesbetten nach Zimmer
_strecken_vorschau_raum = strecken_vorschau


def kies_material(name, farben, skala, metrik='EUCLIDEAN', huckel=0.0):
    """Buntes Kiesbett (nur Vorschau): Voronoi-Zellen bekommen Farben aus der Liste, optional gewölbt."""
    m = material(name)
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    vo = N.new('ShaderNodeTexVoronoi')
    vo.distance = metrik
    vo.inputs['Scale'].default_value = skala
    L.new(tc.outputs['Object'], vo.inputs['Vector'])
    sep = N.new('ShaderNodeSeparateColor')
    L.new(vo.outputs['Color'], sep.inputs['Color'])
    rp = N.new('ShaderNodeValToRGB')
    rp.color_ramp.interpolation = 'CONSTANT'
    els = rp.color_ramp.elements
    while len(els) < len(farben):
        els.new(0.5)
    for i, f in enumerate(farben):
        els[i].position = i / len(farben)
        els[i].color = (*srgb(f), 1)
    L.new(sep.outputs['Red'], rp.inputs['Fac'])
    L.new(rp.outputs['Color'], b.inputs['Base Color'])
    if huckel:
        bu = N.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value = huckel
        bu.inputs['Distance'].default_value = 0.5
        bu.invert = True
        L.new(vo.outputs['Distance'], bu.inputs['Height'])
        L.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m


def tunnel_unter_moebel(z, s, a, b):
    """Liegt ein Tunnelstück fast ganz unter einem Tisch (Platte mit Luft darunter)? Dann ist die Platte der Tunnel."""
    P = s['pk']
    n = len(P)
    idx = [int(a * n + k) % n for k in range(max(1, int((b - a) * n)))]
    unter = 0
    for i in idx:
        x, zz, y = P[i]
        if any(m['art'] == 'tisch' and abs(x - m['x']) < m['b'] / 2 and abs(zz - m['z']) < m['t'] / 2 and m['h'] > y + 7
               for m in z.moebel):
            unter += 1
    return unter >= 0.7 * len(idx)


def strecken_vorschau(z):
    vorher = len(Teil.alle)
    gemerkt = {}
    for s in z.strecken:
        gemerkt[s['id']] = s.get('tunnel', [])
        s['tunnel'] = [(a, b) for a, b in s.get('tunnel', []) if not tunnel_unter_moebel(z, s, a, b)]
    _strecken_vorschau_raum(z)
    for s in z.strecken:
        s['tunnel'] = gemerkt[s['id']]
    kies_material('KiesLego', ['#e5483c', '#f6c22f', '#2f7fd1', '#43ad5b', '#f8f5ee'], 0.55, 'CHEBYCHEV', 0.4)
    kies_material('KiesSand', ['#ead6a0', '#e2cb90', '#efdcaa', '#dcc386'], 3.0, 'EUCLIDEAN', 0.2)
    kies_material('KiesKloetze', ['#e8c48d', '#dc5440', '#e8c48d', '#3a7fc9', '#f2c34a', '#d8b47c', '#4ea95e'], 0.35, 'CHEBYCHEV', 0.5)
    kies_material('KiesBaelle', ['#e5483c', '#f6c22f', '#2f7fd1', '#43ad5b', '#f38a2c', '#f283a8'], 0.42, 'EUCLIDEAN', 1.0)
    # Der Stadtkurs fährt auf den gedruckten Straßen: kein eigener Belag, nur rot-weiße Banden
    for m in z.moebel:
        if not m.get('strassen'):
            continue
        s = strecke_auf_teppich(z, m)
        t = next((t for t in Teil.alle[vorher:] if s and t.name == 'strecke_' + s['id']), None)
        if not t:
            continue
        P, R, D, bei = strassen_linie(s)
        weg = [f for f in t.bm.faces if t.mats[f.material_index] == 'Fahrbahn' or t.mats[f.material_index].startswith('Rand')]
        bmesh.ops.delete(t.bm, geom=weg, context='FACES')
        rot, weiss = t.mi('SperreRot'), t.mi('SperreWeiss')
        for f in t.bm.faces:
            if t.mats[f.material_index] == 'Bande':
                c = f.calc_center_median()
                i = min(range(len(P)), key=lambda k: (P[k].x - c.x) ** 2 + (P[k].z - c.z) ** 2)
                f.material_index = rot if int(i / 2) % 2 else weiss
    for t in Teil.alle[vorher:]:
        if 'Kies' not in t.mats:
            continue
        s = next((s for s in z.strecken if t.name == 'strecke_' + s['id']), None)
        txt = (s or {}).get('text', '')
        neu = 'Kies'
        for muster_re, name in ((r'lego|noppen', 'KiesLego'), (r'sand', 'KiesSand'), (r'bauklötz|klötze', 'KiesKloetze'),
                                (r'bälle|ball', 'KiesBaelle')):
            if re.search(muster_re, txt, re.I):
                neu = name
                break
        t.mats[t.mats.index('Kies')] = neu


# ================================================================== Licht: helle Vormittagssonne
def buehne(z, info):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 2
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.transmission_bounces = 2
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    sc.view_settings.exposure = 0.0
    kul = bpy.data.collections['kulisse']
    w = bpy.data.worlds.new('Welt')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*srgb('#eef4f8'), 1)
    bg.inputs['Strength'].default_value = float(os.environ.get('HIMMEL', '0.55'))
    N, L = w.node_tree.nodes, w.node_tree.links
    lp = N.new('ShaderNodeLightPath')
    bg2 = N.new('ShaderNodeBackground')
    bg2.inputs['Color'].default_value = (*srgb('#2b2a33'), 1)
    bg2.inputs['Strength'].default_value = 1.0
    mx = N.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    L.new(bg.outputs[0], mx.inputs[1])
    L.new(bg2.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N['World Output'].inputs['Surface'])
    fx0, fx1, fy0, fy1 = info['fenster']
    sonne = bpy.data.lights.new('Sonne', 'SUN')
    sonne.energy = float(os.environ.get('SONNE', '35'))
    sonne.color = srgb('#ffe8c2')
    sonne.angle = math.radians(2.5)
    so = bpy.data.objects.new('Sonne', sonne)
    kul.objects.link(so)
    richtung = V((0.5, -0.62, 1.0)).normalized()   # Vormittag: schräg durchs Fenster in den Raum
    so.rotation_euler = bl(richtung).to_track_quat('-Z', 'Y').to_euler()
    hm = bpy.data.meshes.new('himmel')
    pts = [bl((fx0 - 200, 0, -60)), bl((fx1 + 200, 0, -60)), bl((fx1 + 200, z.H + 150, -60)), bl((fx0 - 200, z.H + 150, -60))]
    hm.from_pydata(pts, [], [(0, 1, 2, 3)])
    hm.materials.append(material('Himmel'))
    ho = bpy.data.objects.new('himmel', hm)
    kul.objects.link(ho)
    ho.visible_shadow = False
    ho.visible_diffuse = False
    ho.visible_glossy = True
    kt = Teil('kulisse_draussen', sammlung='kulisse', kante=80)
    rnd = random.Random(9)
    xm = (fx0 + fx1) / 2
    pts = [(xm - 260 + i * 13, 52 + 16 * math.sin(i * 0.45) + 9 * math.sin(i * 1.3)) for i in range(41)]
    vs_o = [kt.bm.verts.new(V((x, y, -58))) for x, y in pts]
    vs_u = [kt.bm.verts.new(V((x, -40, -58))) for x, y in pts]
    for i in range(40):
        kt.face([vs_u[i], vs_u[i + 1], vs_o[i + 1], vs_o[i]], 'Huegel')
    for i in range(16):
        x = xm + rnd.uniform(-200, 200)
        nah = rnd.random() < 0.4
        r = rnd.uniform(9, 16) if nah else rnd.uniform(6, 10)
        y = 52 + rnd.uniform(5, 22)
        kt.kugel((x, y, -50 if nah else -55), r, 'Baumnah' if nah else 'Baumferne', segs=12, ringe=7, skala=(1, 1.2, 0.3))
        kt.zylinder((x, 0, -50 if nah else -55), (x, y, -50 if nah else -55), r * 0.12, 'Baumnah' if nah else 'Baumferne', segs=6)
    for name, pos, gr, en, farbe in [('Raumlicht', (z.B / 2, z.H - 2, z.T / 2), (z.B * 0.8, z.T * 0.8), 1.5e5, '#f6f8ff')]:
        l = bpy.data.lights.new(name, 'AREA')
        l.shape = 'RECTANGLE'
        l.size, l.size_y = gr
        l.energy = en
        l.color = srgb(farbe)
        o = bpy.data.objects.new(name, l)
        o.location = bl(pos)
        o.rotation_euler = (0, 0, 0)
        kul.objects.link(o)
        o.visible_camera = False
        RAUMLICHT.append((l, l.energy))
    for o in erzeuge_teile([kt], {'kulisse': kul}):
        o.visible_shadow = False
        o.visible_diffuse = False
        KULISSE.append(o)
    KULISSE.append(ho)
    cam = bpy.data.cameras.new('Kamera')
    co = bpy.data.objects.new('Kamera', cam)
    kul.objects.link(co)
    sc.camera = co
    return co


# ================================================================== Kameras
def herzstueck(z):
    """Herzstück: Rutsche (mit Hochbett und Bällebad), sonst Raummitte."""
    ru = z.finde('rutsche')
    if ru:
        return (ru['x'], ru['z'])
    return (z.B / 2, z.T / 2)


def rutschen_blick(z):
    """Kamera auf der Strecke, die über die Rutsche führt: ein Stück hinter dem Bällebad, Blick zurück die Rutsche hinauf.
    Gibt (pos, ziel) oder None."""
    ru = z.finde('rutsche')
    if not ru:
        return None
    pts = [p for p in strecken_auf(z, ru, rand=1.0) if p[4] > 2]
    if not pts:
        return None
    sid = max(set(p[0]['id'] for p in pts), key=lambda k: sum(1 for p in pts if p[0]['id'] == k))
    s = next(x for x in z.strecken if x['id'] == sid)
    P = s['pk']
    idx = sorted(p[1] for p in pts if p[0]['id'] == sid)
    bb = z.finde('bällebad') or z.finde('baellebad')
    i = idx[-1]
    if bb:
        drin = sorted(i for i in range(len(P)) if abs(P[i][0] - bb['x']) <= bb['b'] / 2 and abs(P[i][1] - bb['z']) <= bb['t'] / 2)
        if drin:
            # über den Bällen, gut zwei Drittel über den Steg (Bälle links und rechts im Vordergrund)
            i = drin[int(len(drin) * 0.8)]
    x, zz, y = P[i]
    if bb:
        # wie ein Auto, das in die Bälle abgeflogen ist: neben dem Steg, knapp über den Bällen
        a, b = P[i - 1], P[(i + 1) % len(P)]
        fx, fz = b[0] - a[0], b[1] - a[1]
        l = math.hypot(fx, fz) or 1
        rx, rz = -fz / l, fx / l
        platz_l = abs((bb['x'] - bb['b'] / 2) * abs(rx) + (bb['z'] - bb['t'] / 2) * abs(rz) - (x * abs(rx) + zz * abs(rz)))
        platz_r = abs((bb['x'] + bb['b'] / 2) * abs(rx) + (bb['z'] + bb['t'] / 2) * abs(rz) - (x * abs(rx) + zz * abs(rz)))
        sg = 1 if (platz_r > platz_l) == (rx + rz > 0) else -1
        ab = max(platz_l, platz_r) - 7.5
        x, zz = x + rx * sg * ab, zz + rz * sg * ab
        y = bb['h'] + 2.6   # obenauf im Bällehaufen, Blick über den Steg
    mitte = idx[len(idx) // 2]
    zx, zz2, zy = P[mitte]
    return (x, y + 2.2, zz), (zx + (x - zx) * 0.12, zy - 9, zz2)


def auto_kamera(z):
    rb = rutschen_blick(z)
    if rb:
        return rb[0]
    return (z.B / 2, 2.0, z.T / 2)


def ansichten(z, info):
    B, T, H = z.B, z.T, z.H
    out = {}
    out['ueberblick'] = dict(pos=(B * 1.0, H * 3.7, T * 1.5), ziel=(B * 0.48, 5, T * 0.45), linse=30,
                             aus={'wand_s', 'wand_o', 'decke'}, raum=0.4)
    rb = rutschen_blick(z)
    if rb:
        out['auto'] = dict(pos=rb[0], ziel=rb[1], linse=22, aus=set(), raum=2.4, belichtung=0.55)
    else:
        out['auto'] = dict(pos=(B / 2, 2, T / 2), ziel=(B / 2, 20, 10), linse=18, aus=set(), raum=2.2, belichtung=0.35)
    # Detail: Schreibtisch mit Malblock und Buntstiften im Sonnenlicht
    st = z.finde('schreibtisch')
    if st:
        h = st['h']
        R = Rahmen(st, wand_richtung(z, st))
        ziel = None
        for u in malblock_stellen(R):
            ecken = [R.xz(u + a, -(R.tiefe / 2 - 4.1) + b) for a in (-5.2, 0, 5.2) for b in (-3.6, 3.6)]
            if frei_punkte(z, ecken, h, h + 2, r=0.4):
                ziel = R.p(u - 3, h + 2.0, -(R.tiefe / 2 - 6))
                break
        if ziel is None:
            ziel = R.p(0, h, 0)
        vorn = V((-R.d[0], 0, -R.d[1]))
        quer = V((R.a[0], 0, R.a[1]))
        pos = ziel + vorn * 15 + quer * 21 + V((0, 6.5, 0))
        blick = ziel - quer * 9 + vorn * 0.5 + V((0, 2.5, 0))
        out['detail'] = dict(pos=tuple(pos), ziel=tuple(blick), linse=35, aus=set(), dof=((ziel - pos).length, 3.5), raum=1.6,
                             belichtung=0.1)
    return out
