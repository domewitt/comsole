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
                   n=1, m=1, dreh=dreh)


def walze(t, x, y, zz, r, h, mat, segs=14):
    k = min(0.3, r * 0.2, h * 0.3)
    return t.dreh(x, zz, [(0, y), (r, y), (r, y + h - k), (r - k, y + h), (0, y + h)], mat, segs=segs)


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
    vs = t.dreh(0, 0, prof, 'KlotzNatur', segs=14, achse=((x, y, zz), (0, 1, 0)), mats=mats)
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


def noppenstein(t, x, y, zz, nx, nz, mat, dreh=0.0, e=1.6, hoehe=1.9, noppen=True):
    """Generischer Noppen-Baustein (keine Marke): Quader mit runden Noppen."""
    t.klotz(x, zz, nx * e / 2 - 0.05, nz * e / 2 - 0.05, y, y + hoehe, mat, r=0.2, fo=0.15, fu=0.1, n=1, m=1, dreh=dreh)
    if not noppen:
        return
    cs, sn = math.cos(dreh), math.sin(dreh)
    for i in range(nx):
        for k in range(nz):
            a, b = (i - (nx - 1) / 2) * e, (k - (nz - 1) / 2) * e
            t.dreh(x + a * cs - b * sn, zz + a * sn + b * cs,
                   [(0.48, y + hoehe), (0.45, y + hoehe + 0.5), (0, y + hoehe + 0.5)], mat, segs=8)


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
        lr = (1, -1, -1, 1)[k % 4]     # jede Rinne beginnt dort, wo die vorige endet
        if sd[1] != 0:
            zz = cz + sd[1] * (ht - 0.2)
            a = V((cx - lr * (hb - 2.4), y, zz))
            b = V((cx + lr * (hb - 2.4), y - 3.0, zz))
        else:
            xx = cx + sd[0] * (hb - 0.2)
            a = V((xx, y, cz - lr * (ht - 2.4)))
            b = V((xx, y - 3.0, cz + lr * (ht - 2.4)))
        profil_zug(t, a, b, rinne, farben[k % 4])
        z.murmelweg = getattr(z, 'murmelweg', []) + [a + V((0, 0.7, 0)), b + V((0, 0.7, 0))]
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
                    t.kissen((p.x, p.y, p.z), (rr, rr * 0.95, 4.0), mt2, e=0.9, segs=13, ringe=7)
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
                            n=0)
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
    n = V((-q.z, 0, q.x)) * 0.28
    for lage, (y0, y1) in enumerate(((1.5, 2.6), (0.55, 1.15))):
        A, B = c + V((0, y + y0, 0)), c + V((0, y + y1, 0))
        for k in range(felder):
            u0, u1 = q * ((k - felder / 2) * fb), q * ((k + 1 - felder / 2) * fb)
            mat = 'SperreRot' if (k + lage) % 2 == 0 else 'SperreWeiss'
            for sg in (-1, 1):
                flaeche(t, [A + u0 + n * sg, A + u1 + n * sg, B + u1 + n * sg, B + u0 + n * sg], mat, n * sg)
            flaeche(t, [B + u0 - n, B + u1 - n, B + u1 + n, B + u0 + n], mat, (0, 1, 0))
        for sg in (-1, 1):
            u = q * (sg * felder / 2 * fb)
            flaeche(t, [A + u - n, A + u + n, B + u + n, B + u - n], 'SperreRot' if (sg > 0) == (lage == 1) else 'SperreWeiss', q * sg)
    for sg in (-1, 1):
        p = c + q * (sg * breit * 0.36)
        t.klotz(p.x, p.z, 0.3, 1.25, y, y + 0.4, 'KlotzNatur', n=0, dreh=dreh, unten=False)
        t.klotz(p.x, p.z, 0.26, 0.36, y + 0.4, y + 2.9, 'KlotzNatur', n=0, dreh=dreh, unten=False)
        h = c + q * (sg * breit * 0.27) + d * 2.4
        t.klotz(h.x, h.z, 0.75, 0.75, y, y + 0.2, 'SpOrange', n=0, unten=False)
        t.dreh(h.x, h.z, [(0.55, y + 0.2), (0.38, y + 0.85), (0.27, y + 1.25), (0, y + 1.95)], 'SpOrange', segs=8,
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
    z.stadt = dict(m=m, y=y + 0.03 * LAGE, bei=bei, L=L, halb=halb, haeuser=[], baeume=[])   # für die Deko (stadt_deko)
    # Hafenbecken mit Stegen und Booten: am Rand zwischen Schikane und Schwimmbad
    ha = groesster(83, 180, 4, 3, 16, 14, 6, 4)
    if ha:
        z.stadt['hafen'] = ha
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
        z.stadt['bad'] = bad
        cx, cz, w, d = bad
        belegt.append(bad)
        ecke(cx, cz, w, d, 1.0, 'TepPlatz', 0.004)
        rect(cx, cz, w - 1.4, d - 1.4, 'TepWasser', 0.007)
        for k in range(1, 4):
            rect(cx, cz - (d - 1.4) + k * (2 * d - 2.8) / 4, w - 1.8, 0.12, 'TepLinie', 0.010)
    # Casino-Platz: großer Bau mit Kuppeln, davor ein Park mit Brunnen
    ca = groesster(142, 148, 6, 3, 21, 10, 10, 5)
    if ca:
        z.stadt['casino'] = ca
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
        z.stadt['park'] = pa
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
                    z.stadt['haeuser'].append((xx, zz, w, d))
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
            z.stadt['baeume'].append((bx, bz, r))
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
        ring_stueck(t, cx, cz, prof, 2 * PI * k / n + 0.01, 2 * PI * (k + 1) / n - 0.01, ['Polster', 'SpRot'][k % 2], segs=5)
    t.dreh(cx, cz, [(0, h - 0.08), (ri + 0.2, h - 0.08), (ri + 0.2, h - 0.6), (0, h - 0.6)], 'Sprungtuch', segs=40)
    # Rahmenring und Federn (nur von unten zu sehen)
    ring = [(cx + math.cos(a) * (r - 1.5), h - 4.6, cz + math.sin(a) * (r - 1.5)) for a in [2 * PI * k / 36 for k in range(37)]]
    t.rohr(ring, 0.55, 'Gestell', n=4, deckel=False)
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
    vs = t.kissen((cx, h / 2, cz), (r * 0.86, h / 2, r * 0.86), 'Sitzsack', e=0.85, segs=24, ringe=13)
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
            t.kugel((px, top - 0.9, pz), pf * 0.95, holz, segs=10, ringe=5)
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
                    r=1.2, fo=1.5, n=2, m=2, wulst=0.15)
    for sx in (-1, 1):
        for k in range(seg):
            za_, zb_ = cz - ht + w + k * (2 * ht - 2 * w) / seg, cz - ht + w + (k + 1) * (2 * ht - 2 * w) / seg
            t.klotz(cx + sx * (hb - w / 2), (za_ + zb_) / 2, w / 2, (zb_ - za_) / 2 - 0.05, 0, h, ['BadRandB', 'BadRandA'][(k + (sx > 0)) % 2],
                    r=1.2, fo=1.5, n=2, m=2, wulst=0.15)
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
    rb_ = kam = None      # der Autoblick liegt jetzt in der Teppichstadt; vorn liegende feine Bälle sind nicht mehr nötig

    def kam_sicht(px, pz):
        """Ball liegt vor der Autokamera im Bild und nah genug, dass man seine Kanten sähe."""
        if not kam:
            return False
        vx, vz = rb_[1][0] - kam[0], rb_[1][2] - kam[2]
        lv = math.hypot(vx, vz) or 1
        dx, dz = px - kam[0], pz - kam[2]
        vor = (dx * vx + dz * vz) / lv
        quer = abs(dx * vz - dz * vx) / lv
        return 10 < vor < 17 and quer < vor * 0.75 + 3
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
                halbball(t, px, y, pz, rb, mt, segs=11, fein=True)  # im Vordergrund der Autokamera: rund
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
        winkel = (-0.4, 0.2, 0.7, 1.15) if fein else (-0.3, 0.55)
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
    rg = z.finde('regal')      # Mauseloch neben dem Regal, zur Stadt hin gut zu sehen
    z.mausloch = rg['z'] - rg['t'] / 2 - 11 if rg else None
    if z.mausloch:
        oeff['w'].append((z.mausloch - 4, z.mausloch + 4, 0, 5.3))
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
    eisenbahn_oval(z)      # zuerst, damit der übrige Kleinkram ihr ausweicht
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
                t.kugel((q[0], y_an(*q) + 1.9, q[1]), 1.9, mt, segs=10, ringe=6)
    # Papierflieger unter dem Fenster
    st = z.finde('schreibtisch')
    if st:
        q = platz(st['x'] + st['b'] / 2 + 8, st['z'] + 4, 5)
        if q:
            papierflieger(t, q[0], y_an(*q), q[1], 2.4, gr=1.0, kipp=-0.1)
    leben_und_deko(z)


def ziel_bei(z, mid, dx, dz, abstand):
    """Punkt neben einem Möbel: dx/dz = Seite (-1, 0, 1), abstand vom Rand."""
    m = z.finde(mid)
    if not m:
        return (z.B / 2, z.T / 2)
    return (m['x'] + dx * (m['b'] / 2 + abstand), m['z'] + dz * (m['t'] / 2 + abstand))


# ================================================================== Deko und Leben: Werkzeug
MAT.update({
    # Metall nur leicht: ohne Umgebungsspiegelung wird reines Metall im Spiel schwarz
    'Messing':    dict(f='#e3b04c', r=0.35, m=0.2, k=0.4), 'Gold': dict(f='#f5bd3a', r=0.3, m=0.2, k=0.5),
    'Glocke':     dict(f='#eab548', r=0.3, m=0.2, k=0.5), 'Gestell': dict(f='#a9b3be', r=0.35, m=0.15, k=0.3),
    'Sand':       dict(f='#e2c07c', r=1.0),
    # Leuchtendes (Grundfarbe im Spiel = Leuchtfarbe, 'licht' regelt nur die Helligkeit)
    'LiWarm':     dict(f='#ffd38a', r=0.5, e=('#ffbe5c', 1.35)), 'LiRot':   dict(f='#ff6a55', r=0.4, e=('#ff4a35', 2.2)),
    'LiGelb':     dict(f='#ffd45a', r=0.4, e=('#ffc02e', 2.0)), 'LiGruen': dict(f='#6fe58a', r=0.4, e=('#45e070', 1.8)),
    'LiBlau':     dict(f='#7fc4ff', r=0.4, e=('#58b0ff', 1.8)), 'LiRosa':  dict(f='#ff9ac2', r=0.4, e=('#ff7fb2', 1.8)),
    'LiMond':     dict(f='#fff0c0', r=0.6, e=('#ffe6a0', 1.1)), 'LiStern': dict(f='#e6f7a8', r=0.6, e=('#dcf58a', 0.9)),
    'FensterLi':  dict(f='#ffd98a', r=0.4, e=('#ffc866', 1.1)), 'Lava':    dict(f='#ff7a3a', r=0.4, e=('#ff6a2c', 1.7)),
    'LavaGlas':   dict(f='#ffb27a', r=0.05, a=0.28), 'Flasche': dict(f='#bfe6da', r=0.05, a=0.3), 'WasserGlas': dict(f='#9fd8ee', r=0.05, a=0.45),
    'Globus':     dict(f='#4aa8e0', r=0.4, e=('#4aa8e0', 0.45)), 'GlobusLand': dict(f='#7cc46a', r=0.5, e=('#7cc46a', 0.45)),
    # Teppichstadt aus Holz
    'HausCreme':  dict(f='#f6e6c4', r=0.6), 'HausRosa': dict(f='#f0ab9b', r=0.6), 'HausBlau': dict(f='#a4cce6', r=0.6),
    'HausMint':   dict(f='#aedcc0', r=0.6), 'HausGelb': dict(f='#f7d583', r=0.6), 'DachZiegel': dict(f='#c5523a', r=0.6),
    'Scheibe':    dict(f='#4c7391', r=0.2, k=0.6), 'Laub1': dict(f='#4f9e4d', r=0.7), 'Laub2': dict(f='#7dbb55', r=0.7),
    'Laterne':    dict(f='#39505a', r=0.5),
    # Pflanzen: je Blatt zwei Grüntöne
    'Gr1':        dict(f='#4aa04c', r=0.5, k=0.2, d=True), 'Gr2': dict(f='#7cc957', r=0.5, k=0.2, d=True),
    'Gr3':        dict(f='#378953', r=0.45, k=0.3, d=True), 'Gr4': dict(f='#a9d36a', r=0.5, d=True),
    'GrGelb':     dict(f='#e6da7a', r=0.5, d=True), 'Kaktus': dict(f='#5aa35c', r=0.7), 'Kaktus2': dict(f='#7dbb76', r=0.7),
    'BlSonne':    dict(f='#ffc62e', r=0.6, d=True), 'BlSonne2': dict(f='#f39a1f', r=0.6, d=True), 'BlMitte': dict(f='#6a4022', r=0.9),
    'BlRosa':     dict(f='#f27fa8', r=0.6, d=True), 'BlRot': dict(f='#e4483e', r=0.6, d=True), 'BlWeiss': dict(f='#fdf8ee', r=0.6, d=True),
    'BlLila':     dict(f='#9a74d2', r=0.6, d=True), 'TopfBlau': dict(f='#5b9fc9', r=0.35, k=0.5), 'TopfGelb': dict(f='#f2c65a', r=0.35, k=0.5),
    'TopfWeiss':  dict(f='#f7f1e4', r=0.35, k=0.5), 'TopfRosa': dict(f='#eda08d', r=0.35, k=0.5),
    # Tiere, Stoffe, Wand
    'Fell':       dict(f='#e19a55', r=0.95, s=1.0, mu='stoff'), 'FellHell': dict(f='#f8e6cb', r=0.95, s=1.0, mu='stoff'),
    'FellStreif': dict(f='#c97a38', r=0.95, s=1.0, mu='stoff'), 'Maus': dict(f='#a89c94', r=0.95, s=1.0),
    'Hase':       dict(f='#efd9c0', r=0.95, s=1.0, mu='stoff'), 'HaseInnen': dict(f='#f2b0a4', r=0.95, s=1.0),
    'FluegelA':   dict(f='#ff9d3c', r=0.6, d=True), 'FluegelB': dict(f='#57aee8', r=0.6, d=True),
    'Hoehle':     dict(f='#6f8fd0', r=0.9, s=0.8, mu='karo', f2='#f3e7cf', d=True), 'HoehleInnen': dict(f='#f0a58c', r=0.9, s=0.8, mu='stoff'),
    'WandHuegel1': dict(f='#b2d6b0', r=0.95), 'WandHuegel2': dict(f='#94c596', r=0.95), 'WandHuegel3': dict(f='#78b27f', r=0.95),
    'WandWolke':  dict(f='#ffffff', r=0.95), 'WandGelb': dict(f='#f7d978', r=0.95),
    'AusHimmel':  dict(f='#bfe3fa', r=1.0, e=('#bfe3fa', 0.75)), 'AusWolke': dict(f='#ffffff', r=1.0, e=('#ffffff', 0.8)),
    'AusGruen1':  dict(f='#a6d27f', r=1.0, e=('#a6d27f', 0.6)), 'AusGruen2': dict(f='#79b765', r=1.0, e=('#79b765', 0.55)),
    'MausTapete': dict(f='#e8b48c', r=0.9), 'Kork': dict(f='#cfa06a', r=0.95), 'Tafel': dict(f='#3f5f57', r=0.9),
    'Knete1':     dict(f='#f2776a', r=0.8), 'Knete2': dict(f='#6cc0b8', r=0.8), 'Knete3': dict(f='#f5cf5a', r=0.8),
})
HOLZFIG = ['SpRot', 'SpGelb', 'SpBlau', 'SpGruen', 'SpOrange', 'SpLila', 'SpTuerkis', 'SpRosa']


def setze(t, ort, dreh, bau, gr=1.0):
    """bau() zeichnet um den Ursprung (vorn = +x, oben = +y); danach wird alles Neue gedreht und an ort gesetzt."""
    n = len(t.bm.verts)
    bau()
    cs, sn, (ox, oy, oz) = math.cos(dreh) * gr, math.sin(dreh) * gr, ort
    neu = list(t.bm.verts)[n:]
    for v in neu:
        x, y, zz = v.co
        v.co = V((ox + x * cs - zz * sn, oy + y * gr, oz + x * sn + zz * cs))
    return neu


def suche(z, x, zz, r, y1, weit=36, y0=None, ausser=(), merken=True):
    """Nächster freier Bodenplatz (x, y, z) um den Wunschort: keine Strecke, keine Stütze, kein Möbel, kein Kleinkram."""
    for k in range(int((weit / 1.1) ** 2)):
        a, rr = k * 2.4, 1.1 * math.sqrt(k)
        px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
        if not (r + 1 < px < z.B - r - 1 and r + 1 < pz < z.T - r - 1):
            continue
        if any(math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr in z.kram):
            continue
        y = boden_hoehe(z, px, pz) if y0 is None else y0
        if z.frei(px, pz, y, y + y1, r=r) and z.frei_moebel(px, pz, r, ausser):
            if merken:
                z.kram.append((px, pz, r))
            return px, y, pz
    print('    Deko: kein Platz bei', round(x), round(zz), 'Radius', r)
    return None


def suche_auf(z, m, x, zz, r, hoch, belegt):
    """Freier Platz auf der Oberseite eines Möbels (Schreibtisch, Regal, Spieltisch, Bauplatte)."""
    for k in range(700):
        a, rr = k * 2.4, 0.8 * math.sqrt(k)
        px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
        if abs(px - m['x']) > m['b'] / 2 - r - 0.4 or abs(pz - m['z']) > m['t'] / 2 - r - 0.4:
            continue
        if any(math.hypot(px - bx, pz - bz) < r + br for bx, bz, br in belegt):
            continue
        if z.frei(px, pz, m['h'], m['h'] + hoch, r=r):
            belegt.append((px, pz, r))
            return px, m['h'], pz
    print('    Deko: kein Platz auf', m['id'], round(x), round(zz), 'Radius', r)
    return None


def fund(z, name, x, y, zz):
    """Fundort einer versteckten Kleinigkeit fürs Protokoll (und die Liste im LIESMICH)."""
    z.funde = getattr(z, 'funde', []) + [(name, round(x), round(y), round(zz))]


def nah(tut, radius=24, **kw):
    return dict(art='nah', tut=tut, radius=radius, **kw)


# ---- Figuren und Kleinteile -------------------------------------------------
def kegel(t, x, y, zz, mat, gr=1.0):
    """Schlichte Holzfigur (Kegelfigur ohne Gesicht), 5 cm hoch."""
    g = gr
    vs = t.dreh(x, zz, [(0.68 * g, y), (0.31 * g, y + 1.35 * g), (0.5 * g, y + 1.62 * g), (0.44 * g, y + 2.08 * g), (0, y + 2.32 * g)], mat, segs=7,
                mats=[mat, 'KlotzNatur', 'KlotzNatur', 'KlotzNatur'])
    t.weich(vs)


def holzauto(t, farbe, dach='KlotzNatur'):
    """Kleines geparktes Holzauto, 3,2 lang, Nase +x."""
    t.klotz(0, 0, 1.6, 0.75, 0.3, 0.95, farbe, r=0.4, fo=0.2, n=1, m=1, unten=False)
    t.klotz(-0.2, 0, 0.8, 0.62, 0.95, 1.5, dach, r=0.3, fo=0.2, n=1, m=1, unten=False)
    for sx in (-0.95, 0.95):
        for sz in (-1, 1):
            t.dreh(0, 0, [(0.42, 0), (0.42, 0.22), (0, 0.26)], 'SpSchwarz', segs=8, achse=((sx, 0.42, sz * 0.7), (0, 0, sz)))


def baeumchen(t, x, y, zz, r, h, art):
    t.zylinder((x, y, zz), (x, y + h * 0.5, zz), 0.28, 'KlotzNatur', segs=6)
    if art == 0:
        t.kugel((x, y + h * 0.62, zz), r, 'Laub1', segs=8, ringe=4)
        t.kugel((x + r * 0.25, y + h * 0.62 + r * 0.75, zz - r * 0.2), r * 0.66, 'Laub2', segs=7, ringe=4)
    else:
        for k in range(2):
            y0 = y + h * (0.25 + 0.3 * k)
            t.dreh(x, zz, [(0, y0), (r * (1.0 - 0.25 * k), y0), (r * 0.15, y0 + h * 0.48), (0, y0 + h * 0.5)], ['Laub1', 'Laub2'][k], segs=8)


def haeuschen(t, w, d, h, wand, dach, licht=True):
    """Holzhäuschen: Satteldach entlang der langen Seite, Fenster, Tür, Schornstein."""
    laengs = w >= d
    a, b = (w, d) if laengs else (d, w)
    def P(u, y, q):
        return V((u, y, q)) if laengs else V((-q, y, u))
    def box(u0, u1, y0, y1, q0, q1, mat):
        p, q = P(u0, y0, q0), P(u1, y1, q1)
        t.quader(min(p.x, q.x), max(p.x, q.x), y0, y1, min(p.z, q.z), max(p.z, q.z), mat, unten=False)
    box(-a, a, 0, h, -b, b, wand)
    dh = b * 0.95
    prisma(t, [(-b - 0.5, h - 0.15), (b + 0.5, h - 0.15), (0, h + dh)], lambda q, y, s: P(s, y, q), -a - 0.4, a + 0.4, dach)
    box(a * 0.35, a * 0.35 + 0.8, h + dh * 0.3, h + dh + 0.7, -b * 0.4 - 0.4, -b * 0.4 + 0.4, 'HausCreme')
    n = max(2, int(a / 1.6))
    for sg in (-1, 1):
        for k in range(n):
            u = -a + (k + 0.5) * 2 * a / n
            for y0 in ([h * 0.28, h * 0.64] if h > 5 else [h * 0.4]):
                tuer = k == n // 2 and y0 < h * 0.45
                y_a, y_b, bb = (0.05, h * 0.42, 0.5) if tuer else (y0, y0 + h * 0.2, 0.42)
                mat = 'Buche' if tuer else 'FensterLi' if licht and (k * 3 + sg + int(y0)) % 3 else 'Scheibe'
                q = sg * (b + 0.045)
                flaeche(t, [P(u - bb, y_a, q), P(u + bb, y_a, q), P(u + bb, y_b, q), P(u - bb, y_b, q)], mat, P(0, 0, sg))


def fahnenkette(t, p0, p1, durch=1.2, n=7, gr=1.0, start=0):
    """Schnur mit bunten Dreiecksfähnchen zwischen zwei Punkten."""
    p0, p1 = V(p0), V(p1)
    d = (p1 - p0).normalized()
    pt = lambda s: p0 + (p1 - p0) * s - V((0, 4 * durch * s * (1 - s), 0))
    t.rohr([pt(k / 8) for k in range(9)], 0.07 * max(1, gr * 0.8), 'Seil', n=3, deckel=False)
    for k in range(n):
        c = pt((k + 0.5) / n)
        b = 0.55 * gr
        t.face([t.bm.verts.new(p) for p in (c - d * b, c + d * b, c - V((0, 1.35 * gr, 0)))], 'Wimpel%d' % ((k + start) % 4 + 1))


def fahne(t, x, y, zz, h, mat, a=0.0, gr=1.0):
    t.zylinder((x, y, zz), (x, y + h, zz), 0.12 * gr, 'KlotzNatur', segs=5)
    d = V((math.cos(a), 0, math.sin(a)))
    q = V((-d.z, 0, d.x))
    pts = [V((x, y + h, zz)) + d * (u * 2.4 * gr) + q * (math.sin(u * 5) * 0.25 * gr) for u in (0, 0.33, 0.66, 1.0)]
    for i in range(3):
        t.face([t.bm.verts.new(p) for p in (pts[i], pts[i + 1], pts[i + 1] - V((0, 1.5 * gr, 0)), pts[i] - V((0, 1.5 * gr, 0)))], mat)


# ---- Pflanzen ----------------------------------------------------------------
def blatt(t, p, d, L, B, m1='Gr1', m2='Gr2', haengen=0.4, n=4, falte=0.3, spitz=0.8):
    """Gewölbtes Blatt mit gefalteter Mittelrippe; die Hälften haben zwei Grüntöne."""
    p, d = V(p), V(d).normalized()
    s = d.cross(V((0, 1, 0)))
    s = s.normalized() if s.length > 1e-3 else V((1, 0, 0))
    o = s.cross(d).normalized()
    if o.y < 0:
        o = -o
    M, E = [], ([], [])
    for i in range(n + 1):
        u = i / n
        c = p + d * L * u + o * (0.25 * L * math.sin(u * PI) * 0.4) - V((0, haengen * L * u * u, 0))
        w = B * math.sin(PI * min(1, u * 0.95 + 0.05) ** spitz)
        M.append(t.bm.verts.new(c))
        for k, sg in enumerate((-1, 1)):
            E[k].append(t.bm.verts.new(c + s * sg * w + o * falte * w))
    for k, mt in enumerate((m1, m2)):
        for i in range(n):
            if i == n - 1:
                t.face([M[i], M[i + 1], E[k][i]], mt)
            else:
                t.face([M[i], M[i + 1], E[k][i + 1], E[k][i]], mt)
    t.weich(M + E[0] + E[1])


def topf(t, x, y, zz, r, h, mat, segs=16):
    t.dreh(x, zz, [(0, y), (r * 0.72, y), (r * 0.94, y + h * 0.78), (r * 1.06, y + h * 0.8), (r * 1.06, y + h), (r * 0.9, y + h), (r * 0.88, y + h * 0.88), (0, y + h * 0.9)],
           mat, segs=segs, mats=[mat] * 6 + ['Erde'])


def bluete(t, c, d, r, mat, mitte='SpGelb', n=6, lagen=1, breit=0.34, segs=8):
    """Blüte mit gewölbten Blättern rund um die Richtung d."""
    c, d = V(c), V(d).normalized()
    h = V((0, 1, 0)) if abs(d.y) < 0.9 else V((1, 0, 0))
    u = d.cross(h).normalized()
    w = d.cross(u)
    for l in range(lagen):
        for k in range(n):
            a = 2 * PI * (k + 0.5 * l) / n
            e, q = u * math.cos(a) + w * math.sin(a), -u * math.sin(a) + w * math.cos(a)
            rr = r * (1 - 0.18 * l)
            v = [t.bm.verts.new(x) for x in (c + e * rr * 0.25 + d * 0.05 * l, c + e * rr * 0.65 + q * rr * breit + d * rr * (0.12 + 0.1 * l),
                                             c + e * rr + d * rr * (0.02 + 0.2 * l), c + e * rr * 0.65 - q * rr * breit + d * rr * (0.12 + 0.1 * l))]
            t.face(v, mat[l % 2] if isinstance(mat, tuple) else mat)
    t.dreh(0, 0, [(0, -0.05 * r), (r * 0.34, -0.02 * r), (r * 0.3, 0.16 * r), (0, 0.24 * r)], mitte, segs=segs, achse=(c, d))


def ranke(t, p, a, L, rnd, frei=None, m1='Gr1', m2='Gr4', gr=1.6):
    """Hängende Ranke mit Herzblättern."""
    q, d = V(p), V((math.cos(a), 0.35, math.sin(a)))
    pts = [q.copy()]
    for i in range(int(L / 2.2)):
        d = (d + V((rnd.uniform(-0.12, 0.12), -0.42, rnd.uniform(-0.12, 0.12)))).normalized()
        q = q + d * 2.2
        if frei and not frei(q):
            break
        pts.append(q.copy())
    if len(pts) < 3:
        return
    t.rohr(pts, 0.13, 'Stiel', n=3, deckel=False)
    for i in range(1, len(pts)):
        b = a + (1.2 if i % 2 else -1.2) + rnd.uniform(-0.4, 0.4)
        blatt(t, pts[i], (math.cos(b), 0.05, math.sin(b)), gr * 2.0, gr * 0.85, m1, m2, haengen=0.55, n=3, spitz=0.55)


# ================================================================== Eisenbahn, die im Kreis fährt
def eisenbahn_oval(z):
    """Holzeisenbahn auf einem Schienenoval zwischen Bauplatte und Truhe; in der Mitte schläft die Katze im Korb."""
    pl, tr = z.finde('spielplatte'), z.finde('truhe')
    if not pl or not tr:
        return
    x0, x1, z1 = pl['x'] + pl['b'] / 2 + 6, tr['x'] - 14, z.T - 26
    beste = None
    for a in (21, 19, 17, 15):          # halbe Breite, halbe Länge: größtes Oval, das ganz frei liegt
        for c in (31, 28, 25, 22):
            cx = (x0 + x1) / 2 - 1
            for cz in range(int(z1 - c), int(tr['z'] + 10), -2):
                pts = rundrechteck(cx, cz, a, c, a - 1, 8)
                if all(z.frei(px, pz, 0, 9, r=3.2) and z.frei_moebel(px, pz, 3.2) for px, pz in pts):
                    beste = (cx, cz, a, c, pts)
                    break
            if beste:
                break
        if beste:
            break
    if not beste:
        print('    Deko: kein Platz für die Eisenbahn')
        return
    cx, cz, a, c, roh = beste
    # gleichmäßig unterteilen
    pts = []
    for i in range(len(roh)):
        p, q = V((roh[i][0], 0, roh[i][1])), V((roh[(i + 1) % len(roh)][0], 0, roh[(i + 1) % len(roh)][1]))
        n = max(1, round((q - p).length / 7))
        pts += [p + (q - p) * k / n for k in range(n)]
    N = len(pts)
    t = Teil('eisenbahn_schienen', ursprung=(cx, 0, cz))
    hh, b = 0.7, 1.5
    R = []
    for i in range(N):
        f = (pts[(i + 1) % N] - pts[i - 1]).normalized()
        R.append(V((-f.z, 0, f.x)))
    def zug(q0, y0, q1, y1, mat):
        A = [t.bm.verts.new(pts[i] + R[i] * q0 + V((0, y0, 0))) for i in range(N)]
        B = [t.bm.verts.new(pts[i] + R[i] * q1 + V((0, y1, 0))) for i in range(N)]
        for i in range(N):
            f = t.face([A[i], A[(i + 1) % N], B[(i + 1) % N], B[i]], mat)
            f.normal_update()
            soll = V((0, 1, 0)) if abs(y1 - y0) < 0.01 else R[i] * (1 if q0 > 0 else -1)
            if f.normal.dot(soll) < 0:
                f.normal_flip()
    zug(-b, hh, b, hh, 'KlotzNatur')
    zug(b, 0, b, hh, 'KlotzNatur')
    zug(-b, 0, -b, hh, 'KlotzNatur')
    for sg in (-1, 1):
        zug(sg * 0.62, hh + 0.04, sg * 0.98, hh + 0.04, 'Buche')
    L = sum((pts[(i + 1) % N] - pts[i]).length for i in range(N))
    weg = [[round(p.x, 2), hh, round(p.z, 2)] for p in pts]
    for k, art in enumerate(('lok', 'wagen1', 'wagen2')):
        w = Teil('zug_' + art, ursprung=(pts[0].x, hh, pts[0].z), leben=[dict(art='bahn', punkte=weg, tempo=13, phase=round(0.5 - k * 6.6 / L, 4))]
                 + ([dict(art='teilchen', sorte='dampf', menge=0.8, groesse=0.7, weit=0.5, auf=1.4)] if k == 0 else []))
        setze(w, (pts[0].x, hh, pts[0].z), 0, lambda: zug_teil(w, art))
    # Bahnhof mit wartenden Figuren, Signal und Bäumchen
    d = Teil('bahnhof')
    bx, bz = cx - a + 5.2, cz + 2
    d.klotz(bx, bz, 2.4, 7.5, 0, 1.2, 'KlotzNatur', r=0.3, fo=0.2, n=1, m=1)
    d.klotz(bx, bz, 2.45, 7.0, 1.2, 1.25, 'KlotzGelb', r=0.3, n=1)
    for dz in (-4.5, 4.5):
        d.zylinder((bx + 1.2, 1.2, bz + dz), (bx + 1.2, 6.4, bz + dz), 0.35, 'KlotzRot', segs=8)
    dreieckklotz(d, bx + 0.6, 6.4, bz, 5.4, 2.2, 12.5, 'KlotzBlau')
    for k, (dx, dz) in enumerate(((-0.9, -5.4), (-1.0, -2.0), (0.4, -1.0), (-0.8, 2.2), (-0.6, 5.3))):
        kegel(d, bx + dx, 1.25, bz + dz, HOLZFIG[k])
    li = Teil('bahnhof_licht', ursprung=(bx + 0.6, 6, bz), leben=[dict(art='licht', von=0.55, bis=1, periode=5), dict(art='schein', groesse=13, staerke=0.28)])
    for dz in (-3, 0, 3):
        li.kugel((bx + 0.6, 6.0, bz + dz), 0.45, 'LiWarm', segs=7, ringe=5)
    for k, (dx, dz) in enumerate(((a - 6, c - 7), (a - 5.4, -c + 8), (-a + 6, -c + 8), (a - 6, 1))):
        baeumchen(d, cx + dx, 0, cz + dz, 1.9, 6.5, k % 2)
    # Tunnel aus Bogenklötzen über der hinteren Geraden
    tx = cx + a
    for k in range(3):
        bogenklotz(d, tx, 0, cz - 6 + k * 3.3, 9.6, 8.2, 3.2, 2.9, ['KlotzRot', 'KlotzGelb', 'KlotzBlau'][k], dreh=0)
    kegel(d, tx + 1, 8.2, cz - 3, 'SpGruen')
    fahne(d, tx - 2, 8.2, cz - 3, 4, 'Wimpel3', 0.6)
    # Blinklicht am Übergang
    sx, sz = cx, cz + c - 3.8
    d.zylinder((sx, 0, sz), (sx, 5.2, sz), 0.25, 'SpWeiss', segs=6)
    d.klotz(sx, sz, 1.5, 0.25, 3.9, 5.1, 'SpSchwarz', r=0.2, n=1)
    for k, ph in ((-1, 0), (1, 0.5)):
        s = Teil('bahnblinker%d' % (k > 0), ursprung=(sx + k * 0.75, 4.5, sz), leben=dict(art='licht', wie='blink', von=0.02, bis=1, periode=1.3, phase=ph))
        s.kugel((sx + k * 0.75, 4.5, sz), 0.46, 'LiRot', segs=8, ringe=5, skala=(1, 1, 0.9))
    for px, pz in roh[::3]:
        z.kram.append((px, pz, 5))
    z.kram += [(cx, cz + k * a, a - 2) for k in (-0.6, 0, 0.6)]
    # Katze im Körbchen
    kx, kz = cx + 1.5, cz + 14
    fund(z, 'schlafende Katze im Schienenoval', kx, 3, kz)
    katze(z, kx, kz)
    z.oval = beste[:4]


def zug_teil(t, art):
    y = 0.95
    for u in ((-2.0, 0, 2.0) if art == 'lok' else (-1.7, 1.7)):
        for s in (-1, 1):
            t.dreh(0, 0, [(0, 0), (0.85, 0), (0.85, 0.32), (0.3, 0.42), (0, 0.42)], 'KlotzRot' if art != 'lok' else 'KlotzGelb', segs=9, achse=((u, 0.85, s * 0.9), (0, 0, s)))
    if art == 'lok':
        t.klotz(0, 0, 3.1, 0.95, y, y + 0.9, 'SpSchwarz', r=0.3, fo=0.2, n=1, m=1)
        t.dreh(0, 0, [(0, 0), (1.05, 0), (1.2, 0.25), (1.2, 3.9), (1.0, 4.15), (0, 4.2)], 'KlotzBlau', segs=14, achse=((-1.1, y + 2.0, 0), (1, 0, 0)))
        t.dreh(0, 0, [(1.22, 0), (1.28, 0), (1.28, 0.4), (1.22, 0.4)], 'Messing', segs=14, achse=((1.2, y + 2.0, 0), (1, 0, 0)))
        t.dreh(2.0, 0, [(0, y + 2.9), (0.4, y + 2.9), (0.45, y + 4.0), (0.85, y + 4.6), (0.85, y + 4.9), (0, y + 4.9)], 'KlotzRot', segs=10)
        t.dreh(0.3, 0, [(0, y + 3.0), (0.5, y + 3.0), (0.5, y + 3.5), (0, y + 3.9)], 'Messing', segs=8)
        t.klotz(-2.0, 0, 1.15, 1.2, y + 0.9, y + 3.9, 'KlotzBlau', r=0.25, n=1, m=1)
        for s in (-1, 1):
            t.klotz(-2.0, s * 1.22, 0.6, 0.05, y + 2.4, y + 3.4, 'FensterLi', n=0)
        t.klotz(-2.0, 0, 1.5, 1.45, y + 3.9, y + 4.4, 'KlotzRot', r=0.4, fo=0.25, n=1, m=1)
        t.dreh(0, 0, [(0, 0), (0.42, 0), (0.42, 0.2), (0, 0.3)], 'LiWarm', segs=8, achse=((3.05, y + 2.6, 0), (1, 0, 0)))
    else:
        f = 'KlotzGelb' if art == 'wagen1' else 'KlotzGruen'
        t.klotz(0, 0, 2.8, 1.0, y, y + 0.6, 'KlotzNatur', r=0.3, n=1)
        for s in (-1, 1):
            t.klotz(0, s * 1.1, 2.7, 0.15, y + 0.6, y + 1.7, f, n=0)
            t.klotz(s * 2.6, 0, 0.15, 1.0, y + 0.6, y + 1.7, f, n=0)
        if art == 'wagen1':
            for k, mt in enumerate(('Murmel1', 'Murmel2', 'Murmel3', 'SpOrange')):
                t.kugel((-1.7 + k * 1.15, y + 1.5, 0.25 * (-1) ** k), 0.75, mt, segs=8, ringe=5)
        else:
            kegel(t, -1.4, y + 0.6, 0, 'SpRosa')
            kegel(t, 0.1, y + 0.6, 0.2, 'SpTuerkis')
            kegel(t, 1.5, y + 0.6, -0.1, 'SpOrange')


def katze(z, x, zz):
    """Schlafende rote Katze, eingerollt im Weidenkorb, atmet langsam."""
    t = Teil('katzenkorb', ursprung=(x, 0, zz))
    t.dreh(x, zz, [(0, 0.1), (7.0, 0.1), (8.2, 1.0), (8.8, 3.4), (8.3, 4.0), (7.6, 3.4), (7.0, 1.6), (0, 1.5)], 'Weide', segs=22, welle=(0.012, 11), mats=['Weide'] * 5 + ['Kissen4'] * 2)
    k = Teil('katze', ursprung=(x, 1.6, zz), leben=[dict(art='puls', von=0.985, bis=1.03, periode=4.2), nah('wackel', 40, winkel=3, achse=(0, 1, 0), dauer=1.4)])
    def bau():
        pts, rad = [], []
        for i in range(13):                        # Rücken als Bogen, von der Hüfte zur Schulter
            a = 0.2 + 3.9 * i / 12
            pts.append((math.cos(a) * 3.6, 2.4, math.sin(a) * 3.6))
            rad.append((1.2, 2.2, 2.75, 2.95, 3.0, 2.95, 2.85, 2.75, 2.7, 2.6, 2.4, 2.0, 1.2)[i])
        k.weich(k.rohr(pts, rad, 'Fell', n=12, seite=(0, 1, 0)))
        k.weich(k.kugel((0.2, 1.3, 0.2), 2.6, 'Fell', segs=10, ringe=5, skala=(1, 0.7, 1)))
        for i in (3, 5, 7, 9):                     # dunklere Streifen über dem Rücken
            a = 0.2 + 3.9 * i / 12
            e = V((math.cos(a), 0, math.sin(a)))
            r = rad[i] * 0.99 + 0.06
            k.rohr([e * 3.6 + V((0, 2.4, 0)) + e * r * math.cos(b) + V((0, r * math.sin(b), 0)) for b in (0.15, 0.6, 1.05, 1.5, 1.95)], [0.1, 0.32, 0.42, 0.32, 0.1], 'FellStreif', n=5)
        h = V((math.cos(4.45) * 3.3, 2.5, math.sin(4.45) * 3.3))
        k.kugel(h, 2.15, 'Fell', segs=14, ringe=9, skala=(1.1, 0.88, 1))
        k.kugel(h + V((1.5, -0.6, 0.55)), 1.0, 'FellHell', segs=10, ringe=6, skala=(1.1, 0.8, 1.1))
        for sg in (-1, 1):
            o = h + V((-0.1 + sg * 0.95, 1.45, -0.5 + sg * 0.75))
            k.dreh(0, 0, [(0.8, 0), (0.45, 0.8), (0, 1.5)], 'Fell', segs=6, achse=(o, (sg * 0.25, 1, sg * 0.2)))
        k.weich(k.rohr([(math.cos(a) * r, 1.3, math.sin(a) * r) for a, r in ((0.1, 4.6), (-0.35, 5.7), (-0.85, 6.0), (-1.35, 5.8), (-1.8, 5.2), (-2.2, 4.6))],
                       [1.1, 1.15, 1.15, 1.1, 1.0, 0.5], 'Fell', n=9))
        k.kugel((math.cos(-2.2) * 4.5, 1.3, math.sin(-2.2) * 4.5), 0.95, 'FellHell', segs=8, ringe=5)
    setze(k, (x, 1.6, zz), 0.4, bau)


# ================================================================== Die Teppichstadt am Rennwochenende
def stadt_deko(z):
    S = getattr(z, 'stadt', None)
    if not S:
        return
    m, y, bei, L, halb = S['m'], S['y'], S['bei'], S['L'], S['halb']
    netz, kreisel, sb = m.get('strassen', []), m.get('kreisel', []), m.get('strassenbreite', 10) / 2
    sperren = m.get('sperren', [])
    rnd = random.Random(77)
    t = Teil('stadt', ursprung=(m['x'], 0, m['z']))
    belegt = []

    def frei(x, zz, r, h, strasse=False, rand=0.4):
        if abs(x - m['x']) > m['b'] / 2 + 6 or abs(zz - m['z']) > m['t'] / 2 + 6 or any(math.hypot(x - a, zz - b) < r + c for a, b, c in belegt):
            return False
        if not strasse:
            for xa, za, xb, zb in netz:
                if xa - sb - rand - r < x < xb + sb + rand + r and za - sb - rand - r < zz < zb + sb + rand + r:
                    return False
            if any(kr - sb - rand < math.hypot(x - kx, zz - kz) + r and math.hypot(x - kx, zz - kz) < kr + sb + rand + r for kx, kz, kr in kreisel):
                return False
        return z.frei(x, zz, 0, h, r=r)

    # ---- Häuser auf den aufgedruckten Grundstücken
    waende = ['HausCreme', 'HausRosa', 'HausBlau', 'HausMint', 'HausGelb']
    daecher = ['DachZiegel', 'KlotzBlau', 'SpTuerkis', 'KlotzRot', 'DachZiegel']
    for i, (x, zz, w, d) in enumerate(S['haeuser']):
        h = [4.0, 6.2, 5.0, 7.0, 4.4][(i * 3) % 5] if min(w, d) > 2.5 else 3.6
        for f in (0.84, 0.66, 0.5):         # steht dort eine Stütze der Hochbahn, wird das Haus kleiner oder rückt beiseite
            ok = None
            for du in (0, -1, 1):
                a, b, cx, cz = w * f, d * f, x + du * w * (1 - f) * 0.9, zz + du * d * (1 - f) * 0.5
                if frei_rechteck(z, cx - a - 0.5, cx + a + 0.5, cz - b - 0.5, cz + b + 0.5, 0, h + 4, r=0.1, schritt=1.0):
                    ok = (cx, cz, a, b)
                    break
            if ok:
                cx, cz, a, b = ok
                setze(t, (cx, y, cz), 0, lambda: haeuschen(t, a, b, h, waende[i % 5], daecher[(i * 2 + i // 5) % 5]))
                break
    for i, (x, zz, r) in enumerate(S['baeume'][:15]):
        if frei(x, zz, r * 0.8, 7):
            baeumchen(t, x, y, zz, r * 0.95, 4.4 + r, i % 3 == 0)

    # ---- Hafen: Leuchtturm, Boote auf dem Wasser, Poller
    if S.get('hafen'):
        cx, cz, w, d = S['hafen']
        n = 0
        plaetze = [(cx + a * (w - 5), cz + b * (d - 4)) for a, b in ((-1, -0.6), (1, 0.15), (-0.7, 0.9), (0.9, -0.95), (0, 0.4), (-0.9, 0.2), (0.4, 1))]
        for k, (bx, bz) in enumerate(plaetze):
            if n < 3 and frei(bx, bz, 2.6, 7, True):
                belegt.append((bx, bz, 3.4))
                b = Teil('boot%d' % (n + 1), ursprung=(bx, 0.55, bz), leben=[dict(art='schweb', hub=0.1, periode=2.8 + n * 0.5, phase=n * 0.3),
                                                                           dict(art='pendel', achse=(1, 0, 0), winkel=5, periode=3.4 + n * 0.4, phase=n * 0.2)])
                setze(b, (bx, 0.3, bz), 0.4 + k * 1.3, lambda: boot(b, n))
                n += 1
        for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
            lx, lz = cx + a * (w - 0.8), cz + b * (d - 0.8)
            if frei(lx, lz, 1.8, 14, True):
                belegt.append((lx, lz, 2.2))
                leuchtturm(z, t, lx, y, lz)
                break
        for k in range(10):
            px, pz = cx - w + 1 + k * (2 * w - 2) / 9, cz + d - 0.7
            if frei(px, pz, 0.4, 3, True):
                t.dreh(px, pz, [(0, y), (0.32, y), (0.26, y + 0.8), (0.4, y + 1.0), (0, y + 1.15)], 'SpSchwarz' if k % 2 else 'KlotzRot', segs=7)
    # ---- Schwimmbad: Schwimmreifen, Sonnenschirme, und unter der Oberfläche zieht jemand Kreise
    if S.get('bad'):
        cx, cz, w, d = S['bad']
        for k, (a, b) in enumerate(((-0.5, -0.45), (0.5, 0.45), (0.1, -0.5))):
            rx, rz = cx + a * w, cz + b * d
            if frei(rx, rz, 1.1, 3, True):
                ring_ = [(rx + math.cos(q * PI / 6) * 0.85, y + 0.55, rz + math.sin(q * PI / 6) * 0.85) for q in range(13)]
                t.rohr(ring_, 0.32, ['SpRot', 'SpGelb', 'SpRosa'][k], n=6, deckel=False)
        for a, b in ((-1, -1), (1, 1), (-1, 1), (1, -1)):
            rx, rz = cx + a * (w - 0.3), cz + b * (d - 0.3)
            if frei(rx, rz, 1.6, 6, True):
                t.zylinder((rx, y, rz), (rx, y + 3.4, rz), 0.12, 'SpWeiss', segs=5)
                for k in range(8):
                    q0, q1 = k * PI / 4, (k + 1) * PI / 4
                    t.face([t.bm.verts.new(V(p)) for p in ((rx, y + 4.0, rz), (rx + math.cos(q0) * 1.7, y + 3.1, rz + math.sin(q0) * 1.7), (rx + math.cos(q1) * 1.7, y + 3.1, rz + math.sin(q1) * 1.7))],
                           'Wimpel1' if k % 2 else 'BlWeiss')
        fx, fz = max(1.2, w - 3.0), max(0.9, d - 2.8)
        if all(z.frei(cx + math.cos(a) * fx, cz + math.sin(a) * fz, 0, 3, r=0.8) for a in [k * PI / 4 for k in range(8)]):
            fund(z, 'Flosse im Schwimmbad', cx, 1, cz)
            f = Teil('schwimmbad_flosse', ursprung=(cx + fx, y + 0.1, cz), leben=dict(art='bahn', tempo=1.6, punkte=[[cx + math.cos(k * PI / 5) * fx, y + 0.1, cz + math.sin(k * PI / 5) * fz] for k in range(10)]))
            setze(f, (cx + fx, y + 0.1, cz), 0, lambda: prisma(f, [(0.6, 0), (0.1, 0.65), (-0.45, 1.15), (-0.35, 0.5), (-0.55, 0)], lambda a, b, c: V((a, b, c)), -0.1, 0.1, 'TVRahmen'))
    # ---- Casino mit Kuppeln
    if S.get('casino'):
        cx, cz, w, d = S['casino']
        if frei_rechteck(z, cx - w * 0.75, cx + w * 0.75, cz - d * 0.6, cz + d * 0.6, 0, 9, r=0.3):
            setze(t, (cx, y, cz), 0, lambda: casino(t, w * 0.72, d * 0.55))
            belegt.append((cx, cz, d * 0.6))
        else:                                # Stützen im Weg: das Casino wird schmaler gebaut
            for f in (0.55, 0.42, 0.32):
                k = next((k for k in (0, -1, 1) if frei_rechteck(z, cx + k * w * 0.35 - w * f, cx + k * w * 0.35 + w * f, cz - d * 0.6, cz + d * 0.6, 0, 9, r=0.3)), None)
                if k is not None:
                    setze(t, (cx + k * w * 0.35, y, cz), 0, lambda: casino(t, w * f, d * 0.55))
                    belegt.append((cx + k * w * 0.35, cz, w * f))
                    break
    # ---- Park: Karussell auf dem Brunnenplatz, daneben ein Riesenrad
    if S.get('park'):
        cx, cz, w, d = S['park']
        for k in range(80):
            px, pz = cx + math.cos(k * 2.4) * math.sqrt(k) * 0.9, cz + math.sin(k * 2.4) * math.sqrt(k) * 0.9
            if abs(px - cx) < w - 5 and abs(pz - cz) < d - 5 and frei(px, pz, 4.6, 9, True):
                belegt.append((px, pz, 5.4))
                k_ = Teil('karussell', ursprung=(px, y, pz), leben=[dict(art='dreh', tempo=0.7), dict(art='schein', groesse=15, staerke=0.22)])
                setze(k_, (px, y, pz), 0, lambda: karussell(k_))
                break
        for k in range(160):
            px, pz = cx + math.cos(k * 2.4) * math.sqrt(k) * 1.2, cz + math.sin(k * 2.4) * math.sqrt(k)
            if abs(px - cx) < w - 5.5 and abs(pz - cz) < d - 2.2 and all(frei(px + q, pz, 1.9, 13.5, True) for q in (-4.8, -2.4, 0, 2.4, 4.8)):
                belegt += [(px + q, pz, 2.8) for q in (-4, 0, 4)]
                for sg in (-1, 1):
                    for sx in (-1, 1):
                        t.zylinder((px + sx * 3.0, y, pz + sg * 1.35), (px, y + 6.6, pz + sg * 1.1), 0.24, 'KlotzNatur', segs=6)
                rr = Teil('riesenrad', ursprung=(px, y + 6.6, pz), leben=[dict(art='dreh', achse=(0, 0, 1), tempo=0.38), dict(art='schein', groesse=17, staerke=0.2)])
                setze(rr, (px, y + 6.6, pz), 0, lambda: riesenrad(rr))
                break
        for k in range(14):
            bx, bz = cx + rnd.uniform(-w + 2, w - 2), cz + rnd.uniform(-d + 2, d - 2)
            if frei(bx, bz, 1.5, 7, True) and (abs(bx - cx) > 2.6 and abs(bz - cz) > 2.6):
                belegt.append((bx, bz, 1.6))
                baeumchen(t, bx, y, bz, 1.6, 5.4, k % 3 == 1)
    # ---- Pokal im Kreisverkehr
    for kx, kz, kr in kreisel:
        if z.frei(kx, kz, 0, 10, r=2.2):
            belegt.append((kx, kz, 3))
            fund(z, 'Goldpokal im Kreisverkehr', kx, 4, kz)
            t.dreh(kx, kz, [(0, y), (2.5, y), (2.5, y + 0.6), (1.7, y + 0.6), (1.7, y + 1.4), (0, y + 1.4)], 'HausCreme', segs=16)
            t.dreh(kx, kz, [(0, y + 1.4), (1.0, y + 1.4), (0.9, y + 1.8), (0.3, y + 2.2), (0.3, y + 3.2), (1.2, y + 4.2), (1.6, y + 6.4), (1.4, y + 6.4), (0.9, y + 4.6), (0, y + 4.2)], 'Gold', segs=16)
            for sg in (-1, 1):
                t.rohr([(kx + sg * 1.4, y + 5.9, kz), (kx + sg * 2.4, y + 5.8, kz), (kx + sg * 2.2, y + 4.7, kz), (kx + sg * 1.1, y + 4.3, kz)], 0.16, 'Gold', n=5, seite=(0, 0, 1))
        else:
            baeumchen(t, kx + 2, y, kz + 2, 1.8, 6, 0)

    # ---- Ampeln an den Kreuzungen (laufen rot, gelb, grün durch)
    ampeln = {}
    farb = (('rot', 'LiRot', 5.7, 0.0), ('gelb', 'LiGelb', 4.95, 0.66), ('gruen', 'LiGruen', 4.2, 0.33))
    orte = []
    for x, zz, dx, dz, br in sperren:
        for sg in (-1, 1):
            ax, az = x - dz * sg * 6.1 + dx * 2.6, zz + dx * sg * 6.1 + dz * 2.6
            if len(orte) < 7 and frei(ax, az, 0.5, 8, True) and all(math.hypot(ax - a, az - b) > 26 for a, b, _ in orte):
                orte.append((ax, az, math.atan2(-dz, -dx)))
                belegt.append((ax, az, 1.0))
    if orte:
        for name, mat, yy, ph in farb:
            ampeln[name] = Teil('ampel_' + name, ursprung=(m['x'], 5, m['z']), leben=dict(art='licht', wie='lauf', von=0.04, bis=1, periode=5, phase=ph))
        for ax, az, a in orte:
            t.zylinder((ax, y, az), (ax, y + 3.8, az), 0.2, 'Laterne', segs=6)
            t.klotz(ax, az, 0.5, 0.5, y + 3.7, y + 6.4, 'SpSchwarz', r=0.2, fo=0.2, n=1, m=1)
            for name, mat, yy, ph in farb:
                for q in (a, a + PI):
                    ampeln[name].dreh(0, 0, [(0.31, 0), (0, 0.15)], mat, segs=7, achse=((ax + math.cos(q) * 0.51, y + yy, az + math.sin(q) * 0.51), (math.cos(q), 0, math.sin(q))))

    # ---- Laternen am Kurs, vier Gruppen, die beim Vorbeifahren hell werden
    lat = []
    s = 9.0
    while s < L:
        for sg in ((1, -1) if int(s) % 2 else (-1, 1)):
            p, f, r = bei(s)
            q = p + r * sg * (halb + 2.6)
            if frei(q.x, q.z, 0.35, 8, False, 0.1) and all((q - o[0]).length > 26 for o in lat):
                lat.append((q, r * -sg))
                belegt.append((q.x, q.z, 1.0))
                break
        s += 4
    gruppen = max(1, min(3, len(lat) // 3))
    for g in range(gruppen):
        teil = [lat[i] for i in range(len(lat)) if i * gruppen // len(lat) == g]
        c = sum((q for q, _ in teil), V((0, 0, 0))) / len(teil)
        li = Teil('laternen%d' % (g + 1), ursprung=(c.x, 6, c.z), leben=nah('leucht', 42, von=0.3, bis=1, dauer=3.5))
        for q, r in teil:
            t.dreh(q.x, q.z, [(0.5, y), (0.22, y + 0.5), (0.16, y + 6.0)], 'Laterne', segs=6)
            e = q + r * 1.0
            t.rohr([(q.x, y + 5.8, q.z), (q.x + r.x * 0.4, y + 6.6, q.z + r.z * 0.4), (e.x, y + 6.7, e.z)], 0.12, 'Laterne', n=3, deckel=False)
            t.dreh(e.x, e.z, [(0.75, y + 6.1), (0.3, y + 6.7), (0, y + 6.75)], 'Laterne', segs=8)
            li.kugel((e.x, y + 6.05, e.z), 0.42, 'LiWarm', segs=6, ringe=4)

    # ---- Startbogen weit über der Fahrbahn mit fünf Lichtern
    for ds in (8, 10, 6, 12, 14, 4, 16):
        p, f, r = bei(ds)
        q = halb + 2.6
        if all(z.frei((p + r * sg * q).x, (p + r * sg * q).z, 0, 12, r=0.6) for sg in (-1, 1)):
            dr = math.atan2(r.z, r.x)
            for sg in (-1, 1):
                e = p + r * sg * q
                for k in range(3):
                    bauklotz(t, e.x, y + k * 2.8, e.z, 0.75, 1.38, 0.75, ['KlotzRot', 'KlotzNatur', 'KlotzBlau'][k], dreh=dr)
                fahne(t, e.x, y + 10.6, e.z, 3.4, 'Wimpel2' if sg > 0 else 'Wimpel1', dr + 0.6, 0.9)
                belegt.append((e.x, e.z, 1.4))
            t.klotz(p.x, p.z, q + 1.1, 0.8, y + 8.42, y + 10.6, 'KlotzNatur', r=0.3, fo=0.2, fu=0.2, n=1, m=1, dreh=dr)
            for sf in (-1, 1):                # Karoband auf beiden Seiten
                for k in range(16):
                    for j in range(2):
                        c = p + r * ((k - 7.5) * q / 8) + f * sf * 0.85
                        hw = q / 16
                        a, b = c - r * hw, c + r * hw
                        ya = y + 9.55 + j * 0.45
                        flaeche(t, [(a.x, ya, a.z), (b.x, ya, b.z), (b.x, ya + 0.45, b.z), (a.x, ya + 0.45, a.z)], 'SpSchwarz' if (k + j) % 2 else 'SpWeiss', f * sf)
            li = Teil('startlicht', ursprung=(p.x, y + 9, p.z), leben=[dict(art='licht', von=0.15, bis=1, periode=2.4), dict(art='schein', groesse=15, staerke=0.16, farbe='#ff7a60')])
            for k in range(6):
                for sf in (-1, 1):
                    c = p + r * ((k - 2.5) * 1.9) + f * sf * 0.84
                    li.dreh(0, 0, [(0.42, 0), (0.3, 0.2), (0, 0.28)], 'LiRot', segs=8, achse=((c.x, y + 9.0, c.z), f * sf))
            break
    # ---- Tribünen aus Bauklötzen: neben Start und Gegengerade
    tribuenen = 0
    for ziel_s, laenge in [(14, 13), (2, 10)] + [(L * (0.45 + 0.02 * k), n) for n in (13, 10, 8) for k in range(28)]:
        if tribuenen >= 2:
            break
        for sg in (-1, 1):
            p, f, r = bei(ziel_s)
            for ab in range(9, 24):
                c = p + r * sg * (halb + ab)
                def ecke(u, v):
                    return c + f * u + r * sg * v
                if all(frei(ecke(u, v).x, ecke(u, v).z, 0.9, 11, False, 0) for u in [k * laenge / 6 - laenge / 2 for k in range(7)] for v in (-3.6, -1.5, 0.6, 2.8)):
                    dr = math.atan2(-r.z * sg, -r.x * sg)
                    tribuene(t, (c.x, boden_hoehe(z, c.x, c.z) or 0, c.z), dr, laenge, tribuenen)
                    belegt += [(ecke(u, 0).x, ecke(u, 0).z, 4.5) for u in (-laenge / 3, 0, laenge / 3)]
                    z.kram += [(ecke(u, 0).x, ecke(u, 0).z, 5) for u in (-laenge / 2, 0, laenge / 2)]
                    tribuenen += 1
                    break
            else:
                continue
            break

    # ---- Figuren hinter den Sperren: hüpfen, wenn ein Auto kommt
    leute = []
    for i, (x, zz, dx, dz, br) in enumerate(sperren):
        for k in range(4):
            u, v = (k - 1.5) * 2.1 + rnd.uniform(-0.4, 0.4), 4.3 + (k % 2) * 1.5 + rnd.uniform(0, 0.6)
            px, pz = x + dx * v - dz * u, zz + dz * v + dx * u
            if frei(px, pz, 0.7, 5, True):
                belegt.append((px, pz, 0.85))
                leute.append((px, pz))
    trupps = []
    for p in leute:
        g = next((g for g in trupps if len(g) < 19 and math.hypot(p[0] - g[0][0], p[1] - g[0][1]) < 34), None)
        g.append(p) if g else trupps.append([p])
    trupps.sort(key=len, reverse=True)
    for i, g in enumerate(trupps):
        cx, cz = sum(p[0] for p in g) / len(g), sum(p[1] for p in g) / len(g)
        k_ = Teil('zuschauer%d' % (i + 1), ursprung=(cx, y, cz), leben=nah('huepf', 25, hub=1.3, dauer=1.3)) if i < 6 else t
        for j, (px, pz) in enumerate(g):
            kegel(k_, px, y - 0.02, pz, HOLZFIG[(i * 3 + j) % 8], 0.85 + 0.25 * ((j * 7) % 3) / 2)
    # ---- Fähnchenketten über den gesperrten Straßen und geparkte Holzautos
    ketten = 0
    for i, (x, zz, dx, dz, br) in enumerate(sperren):
        e = [(x + dx * 3.4 - dz * sg * 5.7, zz + dz * 3.4 + dx * sg * 5.7) for sg in (-1, 1)]
        mitte = [(e[0][0] + (e[1][0] - e[0][0]) * k / 4, e[0][1] + (e[1][1] - e[0][1]) * k / 4) for k in range(5)]
        if ketten < 9 and all(frei(a, b, 0.3, 7.5, True) for a, b in e) and all(z.frei(a, b, 4, 8, r=0.4) for a, b in mitte):
            for a, b in e:
                t.dreh(a, b, [(0.6, y), (0.2, y + 0.6), (0.15, y + 6.6), (0.35, y + 6.9), (0, y + 7.2)], 'KlotzNatur', segs=6)
                belegt.append((a, b, 0.7))
            fahnenkette(t, (e[0][0], y + 6.7, e[0][1]), (e[1][0], y + 6.7, e[1][1]), 0.45, 7, start=i)
            ketten += 1
    autos = 0
    for k in range(400):
        xa, za, xb, zb = netz[k % len(netz)]
        u = rnd.random()
        lang_x = xb - xa > zb - za
        px, pz = xa + (xb - xa) * u + (0 if lang_x else rnd.choice((-2.6, 2.6))), za + (zb - za) * u + (rnd.choice((-2.6, 2.6)) if lang_x else 0)
        if autos < 11 and frei(px, pz, 1.9, 4, True) and all(math.hypot(px - q[0], pz - q[1]) > 4.2 for q in sperren) and abs(px - m['x']) < m['b'] / 2 - 3 and abs(pz - m['z']) < m['t'] / 2 - 3:
            belegt.append((px, pz, 2.2))
            setze(t, (px, y - 0.05, pz), (0 if lang_x else PI / 2) + (PI if k % 2 else 0) + rnd.uniform(-0.08, 0.08), lambda: holzauto(t, HOLZFIG[autos % 8], ['KlotzNatur', 'SpWeiss'][autos % 2]))
            autos += 1
    # Heliumballons am Straßenrand
    print(f'    Stadt: {len(S["haeuser"])} Grundstücke, {len(lat)} Laternen, {len(leute)} Figuren in {len(trupps)} Trupps, {ketten} Ketten, {autos} Autos, {tribuenen} Tribünen, {len(orte)} Ampeln')


def boot(t, k):
    """Holzboot, 5 lang, Bug +x: Segler, Fischkutter, Schlepper."""
    f = ['KlotzRot', 'KlotzBlau', 'KlotzGelb'][k % 3]
    ringe = []
    for yy, g in ((0, 0.78), (0.45, 0.95), (0.95, 1.0)):
        ringe.append([V((a * g, yy, b * g)) for a, b in ((2.6, 0), (1.5, 0.8), (0, 1.0), (-1.8, 0.9), (-2.1, 0), (-1.8, -0.9), (0, -1.0), (1.5, -0.8))])
    t.loft(ringe, f, mat_oben='KlotzNatur')
    if k == 0:
        t.zylinder((0.2, 0.9, 0), (0.2, 6.0, 0), 0.12, 'KlotzNatur', segs=5)
        for pts in ([(0.05, 5.7, 0), (0.05, 1.5, 0), (-1.9, 1.6, 0.35)], [(0.35, 5.2, 0), (0.35, 1.6, 0), (2.2, 1.4, -0.2)]):
            t.face([t.bm.verts.new(V(p)) for p in pts], 'BlWeiss' if pts[0][0] < 0.2 else 'Wimpel1')
    else:
        t.klotz(-0.4, 0, 0.9, 0.6, 0.95, 2.0, 'SpWeiss', r=0.2, n=1)
        t.klotz(-0.4, 0, 1.05, 0.72, 2.0, 2.25, f, r=0.2, n=1)
        t.zylinder((-1.0 if k == 1 else -0.4, 2.2, 0), (-1.0 if k == 1 else -0.4, 3.4, 0), 0.26, 'KlotzRot' if k == 2 else 'KlotzNatur', segs=7)


def leuchtturm(z, t, x, y, zz):
    for k in range(4):
        r0, r1 = 1.6 - k * 0.16, 1.6 - (k + 1) * 0.16
        t.dreh(x, zz, [(0, y + k * 2), (r0, y + k * 2), (r1, y + k * 2 + 2), (0, y + k * 2 + 2)], ['KlotzRot', 'SpWeiss'][k % 2], segs=12)
    t.dreh(x, zz, [(0, y + 8), (1.5, y + 8), (1.5, y + 8.35), (0, y + 8.35)], 'SpSchwarz', segs=12)
    t.dreh(x, zz, [(1.15, y + 10.3), (0.2, y + 11.5), (0, y + 11.6)], 'KlotzRot', segs=12)
    for k in range(4):
        a = k * PI / 2 + 0.4
        t.zylinder((x + math.cos(a) * 1.0, y + 8.3, zz + math.sin(a) * 1.0), (x + math.cos(a) * 1.0, y + 10.35, zz + math.sin(a) * 1.0), 0.09, 'SpSchwarz', segs=4)
    li = Teil('leuchtturm_licht', ursprung=(x, y + 9.3, zz), leben=[dict(art='dreh', tempo=1.5), dict(art='licht', von=0.5, bis=1, periode=2.1), dict(art='schein', groesse=16, staerke=0.35)])
    li.klotz(x, zz, 0.75, 0.3, y + 8.7, y + 9.9, 'LiWarm', r=0.2, n=1)
    li.kugel((x, y + 9.3, zz), 0.45, 'LiGelb', segs=8, ringe=5)


def casino(t, w, d):
    t.klotz(0, 0, w + 0.6, d + 0.6, 0, 0.5, 'HausCreme', r=0.4, n=1)
    t.klotz(0, 0, w, d, 0.5, 5.0, 'HausGelb', r=0.3, n=1)
    t.klotz(0, 0, w + 0.35, d + 0.35, 5.0, 5.5, 'HausCreme', r=0.3, fo=0.15, n=1, m=1)
    n = max(4, int(w / 1.5))
    for sg in (-1, 1):
        for k in range(n):
            u = -w + (k + 0.5) * 2 * w / n
            pts = [(u - 0.45, 1.2), (u + 0.45, 1.2), (u + 0.45, 3.3), (u + 0.25, 3.75), (u - 0.25, 3.75), (u - 0.45, 3.3)]
            flaeche(t, [(a, b, sg * (d + 0.05)) for a, b in pts], 'FensterLi' if k % 3 else 'Scheibe', (0, 0, sg))
            if k:
                v = -w + k * 2 * w / n
                t.zylinder((v, 0.5, sg * (d + 0.3)), (v, 5.0, sg * (d + 0.3)), 0.2, 'SpWeiss', segs=5)
    for sx, r in ((-1, 1.9), (0, 2.7), (1, 1.9)):
        x = sx * (w - 1.6)
        r = min(r, d * 0.9)
        t.dreh(x, 0, [(0, 5.5), (r, 5.5), (r, 6.3), (r * 1.08, 6.3), (r * 0.95, 7.2), (r * 0.6, 8.1), (0.2, 8.6), (0.12, 9.2), (0, 9.2)], 'SpTuerkis', segs=14,
               mats=['HausCreme', 'HausCreme', 'HausCreme', 'SpTuerkis', 'SpTuerkis', 'SpTuerkis', 'Gold', 'Gold'])


def karussell(t):
    t.dreh(0, 0, [(0, 0), (4.4, 0), (4.4, 0.45), (0, 0.5)], 'KlotzRot', segs=20, mats=['KlotzRot', 'KlotzRot', 'KlotzNatur'])
    t.dreh(0, 0, [(0.8, 0.45), (0.7, 5.0)], 'HausCreme', segs=10)
    for k in range(12):
        a0, a1 = 2 * PI * k / 12, 2 * PI * (k + 1) / 12
        P = lambda a, r, y: V((math.cos(a) * r, y, math.sin(a) * r))
        mt = 'Wimpel1' if k % 2 else 'BlWeiss'
        t.face([t.bm.verts.new(p) for p in (P(a0, 4.6, 5.2), P(a1, 4.6, 5.2), P(a1, 0.3, 7.4), P(a0, 0.3, 7.4))], mt)
        t.face([t.bm.verts.new(p) for p in (P(a0, 4.6, 5.2), P(a1, 4.6, 5.2), P(a1, 4.6, 4.6), P((a0 + a1) / 2, 4.6, 4.3), P(a0, 4.6, 4.6))], 'Wimpel2' if k % 2 else 'Wimpel3')
        t.kugel(P(a0, 4.7, 5.2), 0.24, 'LiWarm', segs=5, ringe=4)
    t.kugel((0, 7.6, 0), 0.5, 'Gold', segs=8, ringe=5)
    for k in range(6):                # drehende Tassen, in jeder zweiten sitzt jemand
        a = 2 * PI * k / 6
        x, zz = math.cos(a) * 2.9, math.sin(a) * 2.9
        t.dreh(x, zz, [(1.05, 0.55), (0.55, 0.65), (0.95, 1.0), (1.15, 1.9), (1.0, 1.9), (0.8, 1.2), (0, 1.1)], HOLZFIG[k], segs=10, mats=['BlWeiss'] + [HOLZFIG[k]] * 5)
        if k % 2:
            kegel(t, x, 1.1, zz, HOLZFIG[(k + 3) % 8], 0.8)


def riesenrad(t):
    for sg in (-1, 1):
        ring = [(math.cos(k * PI / 8) * 5.0, math.sin(k * PI / 8) * 5.0, sg * 0.7) for k in range(17)]
        t.rohr(ring, 0.17, 'SpWeiss', n=3, deckel=False)
        for k in range(8):
            a = k * PI / 4
            t.zylinder((0, 0, sg * 0.6), (math.cos(a) * 5, math.sin(a) * 5, sg * 0.7), 0.09, 'Messing', segs=4)
    t.dreh(0, 0, [(0, 0), (0.7, 0), (0.7, 2.8), (0, 2.8)], 'KlotzRot', segs=10, achse=((0, 0, -1.4), (0, 0, 1)))
    for k in range(8):
        a = k * PI / 4
        t.kugel((math.cos(a) * 5, math.sin(a) * 5, 0), 0.8, HOLZFIG[k], segs=8, ringe=4, skala=(1, 1, 0.75))
        a += PI / 8
        for sg in (-1, 1):
            t.dreh(0, 0, [(0.32, 0), (0, 0.2)], 'LiWarm' if k % 2 else 'LiRosa', segs=6, achse=((math.cos(a) * 5, math.sin(a) * 5, sg * 0.86), (0, 0, sg)))


def tribuene(t, ort, dr, laenge, nr):
    """Tribüne aus Bauklötzen, Blick nach +x; die Zuschauer hüpfen in zwei Gruppen."""
    n = 3
    def bau():
        for k in range(n):
            m_ = max(2, round(laenge / 4.4))
            for j in range(m_):
                hz = laenge / m_ / 2
                for lage in range(k + 1):
                    if lage < k and 0 < j < m_ - 1:
                        continue
                    bauklotz(t, 3.0 - k * 2.4, lage * 1.5, -laenge / 2 + (2 * j + 1) * hz, 1.17, 0.74, hz - 0.04, KLOETZE[(j * 2 + k + lage * 3 + nr) % 7])
        for sg in (-1, 1):
            fahne(t, -3.2, 0, sg * (laenge / 2 + 0.2), 9.5, 'Wimpel%d' % (nr * 2 + (sg > 0) + 1), 1.2)
        fahnenkette(t, (-3.2, 7.4, -laenge / 2 - 0.2), (-3.2, 7.4, laenge / 2 + 0.2), 0.8, 9)
    setze(t, ort, dr, bau)
    cs, sn = math.cos(dr), math.sin(dr)
    k_ = Teil('tribuene%d' % (nr + 1), ursprung=ort, leben=nah('huepf', 34, hub=1.1, dauer=1.4))
    for g in range(2):
        i = 0
        for k in range(n):
            for j in range(int(laenge / 1.75)):
                if (j + k) % 2 != g or (j * 7 + k * 5) % 11 == 0:
                    continue
                i += 1
                u, v = 2.9 - k * 2.4, -laenge / 2 + 0.9 + j * 1.75
                kegel(k_, ort[0] + u * cs - v * sn, ort[1] + (k + 1) * 1.5, ort[2] + u * sn + v * cs, HOLZFIG[(i * 3 + g + k) % 8], 0.85)


# ================================================================== Bauklotz-Stadion auf der Spielplatte
def stadion_deko(z):
    m, burg = z.finde('spielplatte'), z.finde('burg')
    if not m:
        return
    h, x0, x1, z0, z1 = m['h'], m['x'] - m['b'] / 2, m['x'] + m['b'] / 2, m['z'] - m['t'] / 2, m['z'] + m['t'] / 2
    t = Teil('stadion_deko', ursprung=(m['x'], h, m['z']))
    belegt = [(burg['x'] + sx * burg['b'] / 4, burg['z'], burg['b'] / 4 + 3) for sx in (-1, 1)] if burg else []
    # Flutlicht in den Plattenecken
    li = Teil('flutlicht', ursprung=(m['x'], h + 14, m['z']), leben=nah('leucht', 90, von=0.45, bis=1, dauer=4))
    for i, (ex, ez) in enumerate(((x0 + 5, z0 + 5), (x1 - 5, z0 + 5), (x0 + 5, z1 - 5), (x1 - 5, z1 - 5))):
        p = suche_auf(z, m, ex, ez, 1.8, 17, belegt)
        if not p:
            continue
        a = math.atan2(m['z'] - p[2], m['x'] - p[0])
        d, q = V((math.cos(a), 0, math.sin(a))), V((-math.sin(a), 0, math.cos(a)))
        c = V((p[0], h, p[2]))
        t.dreh(c.x, c.z, [(0, h), (1.6, h), (1.5, h + 0.8), (0.45, h + 1.0), (0.32, h + 13), (0, h + 13)], 'SpBlau', segs=8, mats=['KlotzGelb', 'KlotzGelb', 'KlotzGelb', 'SpBlau', 'SpBlau'])
        t.klotz(c.x, c.z, 0.4, 2.2, h + 12.4, h + 15.6, 'SpSchwarz', r=0.2, n=1, dreh=a)
        for u in (-1.3, 0, 1.3):
            for v in (13.2, 14.8):
                li.dreh(0, 0, [(0.55, 0), (0.4, 0.2), (0, 0.28)], 'LiWarm', segs=8, achse=(c + d * 0.42 + q * u + V((0, v, 0)), d))
    # Windräder und Figuren rund um die Bahn, wo auf der Platte Platz ist
    wind = 0
    for ex, ez in ((x1 - 4, z0 + 13), (x0 + 13, z1 - 4), (x1 - 13, z1 - 4), (x0 + 4, z0 + 13)):
        p = suche_auf(z, m, ex, ez, 1.7, 12, belegt) if wind < 2 else None
        if p:
            windrad(z, t, p, 'windrad%d' % (wind + 1), wind)
            wind += 1
    gruppen = [Teil('stadion_fans%d' % (k + 1), ursprung=(m['x'], h, z1 if k else z0), leben=nah('huepf', 60, hub=1.1, dauer=1.3 + 0.3 * k)) for k in range(2)]
    rnd = random.Random(9)
    n = 0
    for k in range(2):
        for j in range(44):
            u = x0 + 7 + (x1 - x0 - 14) * j / 43
            for ez in ((z1 - 2.0, z1 - 4.0) if k else (z0 + 1.8, z0 + 3.4)):
                if z.frei(u, ez, h, h + 4, r=0.75) and all(math.hypot(u - a, ez - b) > c + 0.8 for a, b, c in belegt):
                    if rnd.random() < 0.44:
                        kegel(gruppen[k], u, h, ez, HOLZFIG[n % 8], rnd.uniform(0.85, 1.1))
                        n += 1
                    break
    # Fußballspiel der Kegelfiguren im Innenfeld, Ball hüpft mit
    feld = []
    for k in range(260):
        a, rr = k * 2.4, 2.6 * math.sqrt(k)
        px, pz = m['x'] + math.cos(a) * rr, m['z'] + math.sin(a) * rr
        if len(feld) < 10 and x0 + 20 < px < x1 - 20 and z0 + 20 < pz < z1 - 20 and z.frei(px, pz, h, h + 4, r=3) and all(math.hypot(px - b, pz - c) > r + 1.4 for b, c, r in belegt) \
                and all(math.hypot(px - f[0], pz - f[1]) > 9 for f in feld):
            feld.append((px, pz))
            kegel(t, px, h + 0.02, pz, 'SpBlau' if len(feld) % 2 else 'SpRot', 1.25)
    if feld:
        px, pz = feld[0][0] + 2.6, feld[0][1] + 1.6
        b = Teil('stadion_ball', ursprung=(px, h + 0.9, pz), leben=nah('huepf', 60, hub=5, dauer=2.2))
        b.kugel((px, h + 0.92, pz), 0.85, 'SpWeiss', segs=10, ringe=7)
        for v in ((0, 1, 0), (0.8, 0.3, 0.5), (-0.7, 0.3, 0.6), (0.1, 0.2, -0.97)):
            v = V(v).normalized()
            b.dreh(0, 0, [(0.3, 0), (0, 0.06)], 'SpSchwarz', segs=5, achse=(V((px, h + 0.92, pz)) + v * 0.82, v))
    # Burg: warmes Licht in den Turmfenstern, Goldschatz im Hof
    if burg:
        H = burg['h'] - h
        hb, ht = burg['b'] / 2, burg['t'] / 2
        tr = min(4.6, ht * 0.4)
        bl_ = Teil('burg_fenster', ursprung=(burg['x'], h + H / 2, burg['z']), leben=[dict(art='licht', wie='flacker', von=0.25, bis=1), dict(art='schein', groesse=30, staerke=0.12, wie='flacker')])
        for sx in (-1, 1):
            for sz in (-1, 1):
                tx, tz = burg['x'] + sx * (hb - tr), burg['z'] + sz * (ht - tr)
                for yy in (0.33, 0.6):
                    pts = [(-0.65, 0), (0.65, 0), (0.65, 1.5), (0.35, 2.0), (-0.35, 2.0), (-0.65, 1.5)]
                    flaeche(bl_, [(tx + a, h + H * yy + b, tz + sz * (tr + 0.06)) for a, b in pts], 'LiWarm', (0, 0, sz))
                    flaeche(bl_, [(tx + sx * (tr + 0.06), h + H * yy + b, tz + a) for a, b in pts], 'LiWarm', (sx, 0, 0))
        sx, sz = burg['x'], burg['z'] + ht * 0.45
        fund(z, 'Goldschatz im Burghof', sx, h, sz)
        for k in range(12):
            t.dreh(sx + rnd.uniform(-1.7, 1.7), sz + rnd.uniform(-0.8, 1.2), [(0, h + 0.02 + 0.13 * (k % 4)), (0.55, h + 0.02 + 0.13 * (k % 4)), (0.55, h + 0.2 + 0.13 * (k % 4)), (0, h + 0.22 + 0.13 * (k % 4))], 'Gold', segs=8)


def windrad(z, t, p, name, k, gr=1.0, h=9.0):
    """Hampel-Windrad: gefaltete bunte Flügel an einem Holzstab; dreht sich, neben einem Auto wackelt es."""
    x, y, zz = p
    t.dreh(x, zz, [(0, y), (1.2 * gr, y), (1.0 * gr, y + 0.9), (0, y + 0.9)], 'KlotzNatur', segs=10)
    t.zylinder((x, y + 0.5, zz), (x, y + h, zz), 0.18, 'KlotzNatur', segs=6)
    zv = zz + 0.5
    w = Teil(name, ursprung=(x, y + h, zv), leben=[dict(art='dreh', achse=(0, 0, 1), tempo=2.2 + 0.7 * k)])
    R = 3.0 * gr
    for j in range(6):
        a = j * PI / 3
        e, q = V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0))
        c = V((x, y + h, zv))
        v = [w.bm.verts.new(p) for p in (c, c + e * R, c + e * R * 0.62 + q * R * 0.5 + V((0, 0, 0.75 * gr)), c + q * 0.1 + V((0, 0, 0.55 * gr)))]
        w.face([v[0], v[1], v[2]], 'Wimpel%d' % (j % 4 + 1))
        w.face([v[0], v[2], v[3]], 'BlWeiss')
    w.kugel((x, y + h, zv + 0.6), 0.32, 'SpGelb', segs=7, ringe=5)


# ================================================================== Pflanzen
def pflanzen(z):
    rnd = random.Random(21)
    def luft(q, r=1.0):
        return 1.5 < q.x < z.B - 1.5 and 1.5 < q.z < z.T - 1.5 and z.frei(q.x, q.z, q.y - 2, q.y + 2, r=r)
    # Monstera in der Fensterecke
    p = suche(z, 17, 20, 8, 20, weit=22)
    if p:
        x, _, zz = p
        t = Teil('monstera', ursprung=(x, 12, zz), leben=[dict(art='pendel', achse=(1, 0, 0.4), winkel=0.8, periode=5), nah('wackel', 40, winkel=2.5, achse=(0.5, 0, 1), dauer=2)])
        topf(t, x, 0, zz, 7, 13, 'TopfBlau', 20)
        n = 0
        for i in range(60):
            a = i * 2.4 + rnd.uniform(-0.3, 0.3)
            d = V((math.cos(a), 0, math.sin(a)))
            hh, LL = 26 + (i * 7) % 30, rnd.uniform(12, 15)
            b = V((x, hh, zz)) + d * rnd.uniform(3, 6)
            if n < 6 and all(luft(q, 1.5) for q in (b, b + d * LL * 0.5, b + d * LL)):
                u = V((x + d.x * 1.5, 11.5, zz + d.z * 1.5))
                t.rohr([u + (b - u) * s + V((0, math.sin(s * PI) * 2.5, 0)) - d * math.sin(s * PI) * 1.5 for s in (0, 0.33, 0.66, 1)], [0.6, 0.5, 0.45, 0.35], 'Stiel', n=5)
                blatt_monstera(t, b, d, LL, rnd.uniform(6.5, 8), 'Blatt' if n % 3 else 'BlattHell', haengen=0.32, n=3)
                n += 1
    # Bogenhanf neben der Tür
    if z.tuer:
        p = suche(z, z.tuer[1] + 12, 9, 4.6, 34, weit=16)
        if p:
            x, _, zz = p
            t = Teil('bogenhanf', ursprung=(x, 8, zz))
            topf(t, x, 0, zz, 4.4, 8, 'TopfRosa')
            for k in range(11):
                a, rr = k * 2.4, 0.9 * math.sqrt(k)
                L = 24 - rr * 3 + rnd.uniform(-3, 3)
                c, s, tw = V((x + math.cos(a) * rr, 7, zz + math.sin(a) * rr)), V((math.cos(a + 1.3), 0, math.sin(a + 1.3))), rnd.uniform(-0.6, 0.6)
                neig = V((math.cos(a) * rr * 0.05, 1, math.sin(a) * rr * 0.05))
                M = []
                for i in range(6):
                    u = i / 5
                    w = 1.15 * (math.sin(PI * (0.2 + 0.8 * u)) ** 0.6 if u < 1 else 0.02)
                    q = V((s.x * math.cos(tw * u) - s.z * math.sin(tw * u), 0, s.z * math.cos(tw * u) + s.x * math.sin(tw * u)))
                    o = c + neig * L * u
                    n_ = q.cross(V((0, 1, 0))) * 0.25 * w
                    M.append([t.bm.verts.new(o + q * w * f + n_ * (1 - abs(f)) * 1.0) for f in (-1, -0.72, 0, 0.72, 1)])
                for i in range(5):
                    for j, mt in enumerate(('GrGelb', 'Gr3' if i % 2 else 'Gr1', 'Gr3' if i % 2 else 'Gr1', 'GrGelb')):
                        t.face([M[i][j], M[i][j + 1], M[i + 1][j + 1], M[i + 1][j]], mt)
    # Palme in der Ecke bei der Bauplatte
    p = suche(z, 14, z.T - 14, 7, 24, weit=16)
    if p:
        x, _, zz = p
        t = Teil('palme', ursprung=(x, 10, zz), leben=[dict(art='pendel', achse=(0.4, 0, 1), winkel=1.2, periode=4.5)])
        t.dreh(x, zz, [(0, 0), (6, 0), (7.2, 6), (6.9, 10), (6.4, 10.4), (0, 9.4)], 'Weide', segs=22, welle=(0.02, 11), mats=['Weide'] * 4 + ['Erde'])
        for k in range(9):
            a = k * 2.4 + 0.3
            d = V((math.cos(a), 0, math.sin(a)))
            hoch, weit = 34 + (k * 11) % 20, 13 + (k * 5) % 6
            P = lambda u: V((x, 9, zz)) + V((0, hoch * (1.55 * u - 0.62 * u * u), 0)) + d * weit * u ** 1.6
            if not all(luft(P(u)) for u in (0.4, 0.6, 0.8, 1.0)):
                d, weit = V((math.cos(a), 0, math.sin(a))), 5
            pts = [P(i / 9) for i in range(10)]
            t.rohr(pts, [0.5 - 0.045 * i for i in range(10)], 'Stiel', n=4)
            for i in range(16):
                u = 0.38 + 0.62 * i / 15
                c, f = P(u), (P(min(u + 0.03, 1.03)) - P(u - 0.03)).normalized()
                s = f.cross(V((0, 1, 0))).normalized()
                LL = 6.6 * math.sin(PI * (0.18 + 0.75 * (i / 15))) + 0.8
                for sg in (-1, 1):
                    e = (s * sg + f * 0.65 + V((0, 0.12, 0))).normalized()
                    if luft(c + e * LL, 0.3):
                        q = f * 0.42
                        v = [t.bm.verts.new(o) for o in (c - q, c + e * LL * 0.5 - q * 1.2 + V((0, 0.35, 0)), c + e * LL - V((0, LL * 0.24, 0)), c + e * LL * 0.5 + q * 1.2 + V((0, 0.35, 0)))]
                        t.face(v, ('Gr1', 'Gr2')[(i + k) % 2])
    # Sonnenblumen in der Sonnenecke, gezogen aus einem Kern
    n = 0
    for (dx, dz, h, r) in ((-14, -13, 46, 5.8), (-27, -9, 33, 4.8)):
        p = suche(z, z.B + dx, z.T + dz, 4.4, 12, weit=20)
        if not p:
            continue
        x, _, zz = p
        neig = V((-0.10, 1, -0.10))
        kopf = V((x, 6, zz)) + neig * (h - 6)
        if not luft(kopf, r + 0.5):
            continue
        n += 1
        t = Teil('sonnenblume%d' % n, ursprung=(x, 6, zz), leben=[dict(art='pendel', achse=(1, 0, 0.3), winkel=1.3, periode=4 + n * 0.6, phase=n * 0.3), nah('wackel', 48, winkel=4, achse=(1, 0, 0), dauer=2.2)])
        topf(t, x, 0, zz, 4.2, 6.5, ['Terrakotta', 'TopfGelb', 'TopfWeiss'][n - 1])
        t.rohr([V((x, 5.5, zz)) + neig * (h - 6) * u for u in (0, 0.3, 0.6, 0.9, 1)], [0.6, 0.55, 0.5, 0.45, 0.5], 'Stiel', n=6)
        for k in range(6):
            a = k * 2.4 + n
            q = V((x, 6, zz)) + neig * (h - 6) * (0.25 + 0.1 * k)
            if luft(q + V((math.cos(a), 0, math.sin(a))) * 7, 0.5):
                blatt(t, q, (math.cos(a), 0.45, math.sin(a)), 7.5 - 0.5 * k, 2.5 - 0.15 * k, 'Gr1', 'Gr2', 0.5, 4, spitz=0.55)
        d = V((-0.75, 0.25, -0.75)).normalized()
        bluete(t, kopf + d * 0.5, d, r, ('BlSonne', 'BlSonne2'), 'BlMitte', n=14, lagen=2, breit=0.13, segs=16)
        t.dreh(0, 0, [(0, -0.9), (r * 0.36, -0.2), (r * 0.36, 0)], 'Gr1', segs=12, achse=(kopf + d * 0.35, d))
    # Fensterbrett: tiefer als die alte Leiste, mit Kakteen, Kressekopf und Bohnenkeimlingen
    fx0, fx1, fy0, fy1 = z.fenster
    t = Teil('fensterbrett', ursprung=((fx0 + fx1) / 2, fy0, 3))
    yb = fy0 + 0.9
    t.klotz((fx0 + fx1) / 2, 3.6, (fx1 - fx0) / 2 - 3, 3.6, fy0 + 0.03, yb, 'Leiste', r=0.5, fo=0.3, n=2, m=1)
    u = lambda s: fx0 + 6 + (fx1 - fx0 - 12) * s
    zb = 4.0
    # Kakteen
    for s, r, h, mt, tf in ((0.03, 1.5, 4.2, 'Kaktus', 'Terrakotta'), (0.12, 1.9, 2.6, 'Kaktus2', 'TopfGelb')):
        x = u(s)
        topf(t, x, yb, zb, 1.9, 2.7, tf, 14)
        c = yb + 2.3
        t.dreh(x, zb, [(0, c), (r * 0.8, c), (r, c + h * 0.35), (r * 0.92, c + h * 0.75), (r * 0.5, c + h * 0.97), (0, c + h)], mt, segs=18, welle=(0.09, 9))
        bluete(t, (x + 0.2, c + h, zb + 0.2), (0.1, 1, 0.2), 1.1, 'BlRosa' if r < 1.6 else 'BlRot', n=7)
        if r < 1.6:
            t.rohr([(x + 1.2, c + 1.6, zb), (x + 2.3, c + 1.7, zb), (x + 2.5, c + 3.2, zb)], [0.55, 0.6, 0.45], mt, n=7)
    # Kressekopf: Eierschale mit wuscheligem Grün
    x = u(0.24)
    t.dreh(x, zb, [(0, yb), (1.2, yb), (0.9, yb + 0.7), (1.15, yb + 0.9)], 'SpBlau', segs=12)
    t.dreh(x, zb, [(0, yb + 0.6), (1.1, yb + 0.9), (1.75, yb + 2.2), (1.6, yb + 3.3), (1.4, yb + 3.2), (0, yb + 3.1)], 'HausCreme', segs=16, mats=['HausCreme'] * 4 + ['Erde'])
    for k in range(42):
        a, rr = k * 2.4, 0.2 * math.sqrt(k)
        q = V((x + math.cos(a) * rr, yb + 3.1, zb + math.sin(a) * rr))
        e = q + V((math.cos(a) * rr * 0.55, 1.7 + rnd.uniform(-0.3, 0.5), math.sin(a) * rr * 0.55))
        w = V((math.cos(a + 1.5), 0, math.sin(a + 1.5))) * 0.09
        t.face([t.bm.verts.new(o) for o in (q - w, q + w, e)], 'Gr4')
        for sg in (-1, 1):
            t.face([t.bm.verts.new(o) for o in (e, e + w * 3.5 * sg + V((0, 0.35, 0)), e + V((0, 0.42, 0)))], 'Gr2' if k % 3 else 'Gr1')
    # Bohnenkeimlinge in Gläsern, von klein nach groß
    for k, h in enumerate((2.6, 5.0, 8.5)):
        x = u(0.62 + 0.13 * k)
        t.dreh(x, zb, [(0, yb), (1.35, yb), (1.45, yb + 3.0), (1.35, yb + 3.3), (1.45, yb + 3.7)], 'Flasche', segs=14)
        t.kissen((x, yb + 0.95, zb), (1.2, 0.85, 1.2), 'BlWeiss', e=0.8, segs=10, ringe=5)
        t.kugel((x + 0.3, yb + 1.8, zb), 0.5, 'KlotzRot', segs=7, ringe=5, skala=(1.3, 0.8, 0.8))
        pts = [(x + 0.3 + math.sin(i * 1.1) * 0.35, yb + 1.7 + h * i / 5, zb + math.cos(i * 1.3) * 0.25) for i in range(6)]
        t.rohr(pts, 0.17, 'Gr4', n=5)
        for i in range(2, 6):
            if i <= 2 + k * 1.5 or i == 5:
                blatt(t, pts[i], (math.cos(i * 2.2), 0.3, math.sin(i * 2.2) * 0.7), 2.3, 0.95, 'Gr2', 'Gr1', 0.4, 3, spitz=0.6)
        t.klotz(x, zb + 1.62, 0.7, 0.05, yb + 1.0, yb + 2.2, ['KisteGelb', 'KisteRot', 'KisteBlau'][k], n=0)
    # Gießkanne
    x = u(0.44)
    t.dreh(x, zb, [(0, yb), (1.7, yb), (1.8, yb + 0.3), (1.5, yb + 3.0), (1.2, yb + 3.2), (1.0, yb + 3.0), (0, yb + 2.6)], 'SpRot', segs=16)
    t.rohr([(x + 1.4, yb + 0.9, zb), (x + 2.6, yb + 1.8, zb), (x + 3.4, yb + 3.4, zb)], [0.4, 0.32, 0.25], 'SpRot', n=7)
    t.dreh(0, 0, [(0.25, 0), (0.7, 0.5), (0, 0.62)], 'SpGelb', segs=10, achse=((x + 3.3, yb + 3.2, zb), (0.6, 0.8, 0)))
    t.rohr([(x - 1.3, yb + 2.8, zb), (x - 2.6, yb + 3.0, zb), (x - 2.7, yb + 1.6, zb), (x - 1.6, yb + 0.9, zb)], 0.22, 'SpGelb', n=6, seite=(0, 0, 1))
    # Hängeampeln: Efeutute und Grünlilie, pendeln leise
    for name, hx, hz, tief in (('efeutute', 14, z.T - 62, 44), ('gruenlilie', z.B - 14, z.finde('hochbett')['z'] + z.finde('hochbett')['t'] / 2 + 62 if z.finde('hochbett') else 200, 40)):
        y0 = z.H - tief
        if not all(z.frei(hx + dx, hz + dz, y0 - 26, z.H, r=3) for dx in (-6, 6) for dz in (-6, 6)):
            print('    Deko: Hängeampel', name, 'passt nicht')
            continue
        t = Teil('ampel_' + name, ursprung=(hx, z.H, hz), leben=[dict(art='pendel', achse=(1, 0, 0.5), winkel=1.6, periode=5.2 if name[0] == 'e' else 4.4)])
        t.dreh(hx, hz, [(0, y0), (2.6, y0), (4.6, y0 + 3), (5.0, y0 + 6), (4.5, y0 + 6), (0, y0 + 5.2)], 'TopfWeiss' if name[0] == 'e' else 'TopfRosa', segs=18, mats=['TopfWeiss' if name[0] == 'e' else 'TopfRosa'] * 4 + ['Erde'])
        for k in range(3):
            a = 2 * PI * k / 3 + 0.4
            t.rohr([(hx + math.cos(a) * 1.5, y0 - 0.2, hz + math.sin(a) * 1.5), (hx + math.cos(a) * 5.0, y0 + 4.5, hz + math.sin(a) * 5.0), (hx, z.H - 3, hz), (hx, z.H, hz)], 0.16, 'Seil', n=4)
        def ok(q):
            return 1.2 < q.x < z.B - 1.2 and z.frei(q.x, q.z, q.y - 2, q.y + 2, r=1.5)
        if name[0] == 'e':
            for k in range(8):
                a = 2 * PI * k / 8
                ranke(t, (hx + math.cos(a) * 3.8, y0 + 5.6, hz + math.sin(a) * 3.8), a, 14 + (k * 7) % 17, rnd, ok, 'Gr1', 'Gr2' if k % 2 else 'Gr4', 2.0)
            for k in range(9):
                a = k * 2.4
                blatt(t, (hx + math.cos(a) * 1.5, y0 + 5.5, hz + math.sin(a) * 1.5), (math.cos(a), 0.9, math.sin(a)), 4.4, 1.8, 'Gr1', 'Gr2', 0.5, 3, spitz=0.55)
        else:
            for k in range(30):
                a = k * 2.4
                L = 10 + (k * 7) % 6
                blatt(t, (hx + math.cos(a) * 1.2, y0 + 5.4, hz + math.sin(a) * 1.2), (math.cos(a), 0.4 + (k % 5) * 0.35, math.sin(a)), L if ok(V((hx + math.cos(a) * L, y0, hz + math.sin(a) * L))) else 6, 0.62, 'Gr2', 'Gr4', 0.75, 5, spitz=0.7)
            for k in range(4):
                a = k * 1.6 + 2.2
                e = V((hx + math.cos(a) * 7, y0 - 8 - 3 * k, hz + math.sin(a) * 7))
                t.rohr([(hx, y0 + 5.4, hz), (hx + math.cos(a) * 5.5, y0 + 6, hz + math.sin(a) * 5.5), (hx + math.cos(a) * 7, y0 - 2, hz + math.sin(a) * 7), e], 0.12, 'GrGelb', n=4)
                for j in range(7):
                    b = j * 0.9
                    blatt(t, e, (math.cos(b), 0.5, math.sin(b)), 3.0, 0.4, 'Gr2', 'Gr4', 0.8, 3)


def tulpenvase(t, x, y, zz):
    t.dreh(x, zz, [(0, y), (1.3, y), (1.9, y + 1.8), (1.0, y + 4.2), (1.3, y + 5.0), (1.1, y + 5.0), (0.8, y + 4.2), (0, y + 4.0)], 'TopfWeiss', segs=16)
    for k, mt in enumerate(('BlRot', 'BlSonne', 'BlRosa', 'BlLila', 'BlRot')):
        a = k * 2 * PI / 5
        e = V((x + math.cos(a) * 2.5, y + 9.2 + (k * 3 % 4) * 0.9, zz + math.sin(a) * 1.8))
        t.rohr([(x, y + 3.5, zz), (x + math.cos(a) * 0.9, y + 6.5, zz + math.sin(a) * 0.7), e], 0.16, 'Gr1', n=5)
        t.dreh(0, 0, [(0, -0.1), (0.65, 0.3), (0.85, 1.0), (0.7, 1.7), (0.35, 2.1), (0.3, 1.6)], mt, segs=6, welle=(0.08, 3), achse=(e, (math.cos(a) * 0.3, 1, math.sin(a) * 0.3)))
        blatt(t, (x + math.cos(a) * 0.5, y + 4.4, zz + math.sin(a) * 0.5), (math.cos(a + 0.6) * 0.5, 1, math.sin(a + 0.6) * 0.5), 5.0, 0.6, 'Gr1', 'Gr2', 0.25, 3)


# ================================================================== Dinge auf Schreibtisch, Regal, Spieltisch
def schreibtisch_deko(z):
    m = z.finde('schreibtisch')
    if not m:
        return
    h, hinten = m['h'], m['z'] - m['t'] / 2 + 4.6
    belegt = []
    x0 = m['x'] - m['b'] / 2
    # Lampe und Becher stehen schon hinten links: Leuchten ergänzen
    knoten('schreibtischlampe', (x0 + 5, h + 15.5, hinten), dict(art='schein', groesse=26, staerke=0.3))
    for k in range(9):
        belegt.append((x0 + 5 + k * 1.7, hinten, 3.6))
    t = Teil('schreibtisch_deko', ursprung=(m['x'], h, m['z']))
    # Leuchtglobus dreht sich
    p = suche_auf(z, m, x0 + 28, hinten, 3.6, 13, belegt)
    if p:
        x, y, zz = p
        t.dreh(x, zz, [(0, y), (2.8, y), (2.6, y + 0.6), (0.5, y + 1.0), (0.4, y + 2.4), (0, y + 2.4)], 'Buche', segs=16)
        ax = V((0.38, 1, 0)).normalized()
        c = V((x, y + 6.4, zz))
        t.rohr([c + (ax * math.cos(w) + V((1, -0.38, 0)).normalized() * math.sin(w)) * 4.1 for w in [k * PI / 9 for k in range(10)]], 0.18, 'Messing', n=5, seite=(0, 0, 1))
        g = Teil('globus', ursprung=c, leben=[dict(art='dreh', achse=tuple(ax), tempo=0.3), dict(art='schein', groesse=16, staerke=0.18, farbe='#8fd0ff')])
        g.weich(g.dreh(0, 0, [(math.sin(PI * i / 9) * 3.6, -math.cos(PI * i / 9) * 3.6) for i in range(10)], 'Globus', segs=18, achse=(c, ax)))
        for la, br, gr in ((0.2, 0.5, 0.62), (0.5, -0.35, 0.5), (2.1, 0.75, 0.75), (2.7, 0.2, 0.55), (3.5, -0.5, 0.42), (4.6, 0.55, 0.6), (4.9, -0.3, 0.52), (5.7, 1.1, 0.4)):
            m_ = V((math.cos(la) * math.cos(br), math.sin(br), math.sin(la) * math.cos(br)))
            e1 = m_.cross(V((0, 1, 0))).normalized()
            e2 = m_.cross(e1)
            mitte = g.bm.verts.new(c + m_ * 3.66)
            ring_ = [[g.bm.verts.new(c + (m_ + (e1 * math.cos(q * PI / 6) + e2 * math.sin(q * PI / 6)) * gr * f * (1 + 0.22 * math.sin(q * 2.1 + la * 5))).normalized() * 3.66) for q in range(12)] for f in (0.55, 1)]
            fs = []
            for q in range(12):
                fs.append(g.face([mitte, ring_[0][q], ring_[0][(q + 1) % 12]], 'GlobusLand'))
                fs.append(g.face([ring_[0][q], ring_[1][q], ring_[1][(q + 1) % 12], ring_[0][(q + 1) % 12]], 'GlobusLand'))
            for f in fs:
                f.normal_update()
                if f.normal.dot(f.calc_center_median() - c) < 0:
                    f.normal_flip()
    # Lavalampe: Blasen steigen auf und ab
    p = suche_auf(z, m, m['x'] + m['b'] / 2 - 6, hinten, 2.6, 15, belegt)
    if p:
        x, y, zz = p
        t.dreh(x, zz, [(0, y), (2.4, y), (1.5, y + 2.6), (1.9, y + 3.6), (0, y + 3.6)], 'Gestell', segs=18)
        t.dreh(x, zz, [(1.8, y + 3.6), (2.0, y + 5.5), (1.15, y + 12.2)], 'LavaGlas', segs=18)
        t.dreh(x, zz, [(1.2, y + 12.1), (0.9, y + 14.0), (0, y + 14.1)], 'Gestell', segs=16)
        t.kissen((x, y + 4.3, zz), (1.5, 0.8, 1.5), 'Lava', e=0.8, segs=12, ringe=6)
        for k, (yy, r, hub, per) in enumerate(((7.2, 0.95, 2.0, 7), (8.6, 0.62, 2.7, 9.5))):
            b = Teil('lavablase%d' % (k + 1), ursprung=(x + 0.1 - 0.2 * k, y + yy, zz), leben=[dict(art='schweb', hub=hub, periode=per, phase=k * 0.4), dict(art='puls', von=0.88, bis=1.1, periode=per * 0.6)]
                     + ([dict(art='schein', groesse=17, staerke=0.32, farbe='#ff8a4a')] if k == 0 else []))
            b.kugel((x + 0.1 - 0.2 * k, y + yy, zz), r, 'Lava', segs=12, ringe=8, skala=(1, 1.25, 1))
    p = suche_auf(z, m, m['x'] + 9, hinten, 3.0, 13, belegt)
    if p:
        v = Teil('tulpen', ursprung=p, leben=nah('wackel', 22, winkel=5, achse=(0, 0, 1), dauer=1.8))
        tulpenvase(v, *p)
    # Knetfiguren vorn an der Kante: Schnecke, Raupe, Pilz
    vorn = m['z'] + m['t'] / 2 - 3
    for k, dx in enumerate((-22, -13, 6, 26)):
        p = suche_auf(z, m, m['x'] + dx, vorn, 1.7, 5, belegt)
        if p:
            knete(t, p, k)


def knete(t, p, k):
    """Kleine Knetfiguren, 6 cm: Schnecke, Raupe, Fliegenpilz, Blume."""
    x, y, zz = p
    if k == 0:
        t.rohr([(x - 1.6, y + 0.3, zz), (x - 0.4, y + 0.35, zz), (x + 1.0, y + 0.4, zz), (x + 1.5, y + 1.3, zz)], [0.2, 0.5, 0.45, 0.38], 'Knete3', n=8)
        t.rohr([(x - 0.3 + math.cos(a) * (1.25 - a * 0.085), y + 1.55 + math.sin(a) * (1.25 - a * 0.085), zz) for a in [q * 0.75 for q in range(16)]], 0.42, 'Knete1', n=7, seite=(0, 0, 1))
        for s in (-0.25, 0.25):
            t.rohr([(x + 1.5, y + 1.4, zz + s * 0.6), (x + 1.8, y + 2.3, zz + s * 1.6)], 0.09, 'Knete3', n=4)
    elif k == 1:
        for i in range(5):
            t.kugel((x - 1.7 + i * 0.8, y + 0.55 + (0.5 if i % 2 else 0), zz + math.sin(i) * 0.3), 0.58, ('Knete2', 'Knete3')[i % 2], segs=7, ringe=5)
    elif k == 2:
        t.dreh(x, zz, [(0, y), (0.8, y), (0.55, y + 1.0), (0.5, y + 1.7), (0, y + 1.7)], 'BlWeiss', segs=10)
        t.dreh(x, zz, [(0, y + 1.5), (1.5, y + 1.6), (1.3, y + 2.4), (0.6, y + 2.9), (0, y + 3.0)], 'Knete1', segs=14)
        for a, r in ((0.3, 0.9), (2.3, 1.0), (4.3, 0.85), (0, 0)):
            t.kugel((x + math.cos(a) * r, y + 3.0 - r * 0.55, zz + math.sin(a) * r), 0.22, 'BlWeiss', segs=6, ringe=4)
    else:
        t.rohr([(x, y, zz), (x + 0.2, y + 1.4, zz), (x, y + 2.8, zz)], 0.22, 'Gr1', n=6)
        for i in range(6):
            a = i * PI / 3
            t.kugel((x + math.cos(a) * 0.75, y + 3.0 + math.sin(a) * 0.75, zz), 0.42, 'Knete1' if i % 2 else 'BlRosa', segs=7, ringe=5, skala=(1, 1, 0.6))
        t.kugel((x, y + 3.0, zz + 0.15), 0.42, 'Knete3', segs=7, ringe=5)


def regal_deko(z):
    m = z.finde('regal')
    if not m:
        return
    t = Teil('regal_deko', ursprung=(m['x'], m['h'], m['z']))
    belegt = [(m['x'], m['z'] + k * 6, 8) for k in (-1, 0, 1)]     # Xylofon
    # Teddy von hinten, schaut aus dem Regal Richtung Wand
    p = suche_auf(z, m, m['x'], m['z'] + 24, 5, 16, belegt)
    if p:
        plueschtier(t, p, PI, 'Fell', 'FellHell', 1.0, baer=True)
    p = suche_auf(z, m, m['x'], m['z'] - 27, 6, 16, belegt)
    if p:        # Rakete aus Pappe und ein Stapel Bücher
        x, y, zz = p
        for k, (b, c) in enumerate((('Buch3', 0.1), ('Buch2', -0.15), ('Buch5', 0.2))):
            t.klotz(x, zz, 4.6 - k * 0.5, 6 - k * 0.7, y + k * 1.5, y + k * 1.5 + 1.45, b, r=0.2, n=1, dreh=c)
        s = Teil('sternlampe', ursprung=(x, y + 8.6, zz), leben=[dict(art='licht', von=0.4, bis=0.9, periode=6), dict(art='schein', groesse=26, staerke=0.3)])
        t.dreh(x, zz, [(0, y + 4.4), (1.8, y + 4.4), (1.6, y + 5.0), (0, y + 5.2)], 'Buche', segs=12)
        prisma(s, stern2(zz, y + 8.6, 3.8, 5, 0.55, PI / 2), lambda a, b, c: V((x + c, b, a)), -0.8, 0.8, 'LiMond')


def plueschtier(t, p, dreh, fell, hell, gr, baer=False):
    """Kuscheltier ohne Gesichtszüge; Rücken nach -x. baer: runde Ohren, sonst lange Hasenohren."""
    def bau():
        t.kissen((0, 3.6, 0), (3.0, 3.7, 3.1), fell, e=0.9, segs=13, ringe=8)
        t.kissen((0.9, 3.3, 0), (2.4, 2.8, 2.3), hell, e=0.9, segs=10, ringe=6)
        t.kugel((0.2, 8.8, 0), 2.7, fell, segs=13, ringe=8, skala=(0.95, 0.95, 1.05))
        for s in (-1, 1):
            t.kissen((2.6, 1.0, s * 2.1), (2.3, 1.05, 1.1), fell, e=0.9, segs=8, ringe=5)
            t.weich(t.rohr([(0.3, 6.0, s * 2.4), (1.0, 4.8, s * 3.6), (1.9, 3.6, s * 3.5)], [0.95, 0.95, 0.8], fell, n=7))
            t.kugel((2.0, 3.5, s * 3.5), 0.95, fell, segs=7, ringe=5)
            if baer:
                t.kugel((0, 11.1, s * 1.9), 1.1, fell, segs=10, ringe=6, skala=(0.6, 1, 1))
            else:
                t.weich(t.rohr([(0, 10.8, s * 0.9), (-0.4, 13.4, s * 1.5), (-1.1, 15.6, s * 2.3), (-2.2, 16.3, s * 2.7)], [0.75, 1.1, 0.95, 0.35], fell, n=6, flach=0.6))
        t.kugel((-3.0, 1.8, 0), 1.25 if not baer else 0.8, hell, segs=10, ringe=6)
        t.dreh(0, 0, [(2.0, 6.3), (2.25, 6.6), (2.0, 7.0)], 'SpRot' if baer else 'SpBlau', segs=16)
        for s in (-1, 1):      # Schleife hinten im Nacken
            t.kugel((-2.2, 6.8, s * 1.0), 0.8, 'SpRot' if baer else 'SpBlau', segs=8, ringe=5, skala=(0.5, 0.8, 1.1))
    setze(t, p, dreh, bau, gr)


def spieltisch_deko(z):
    m = z.finde('spieltisch')
    if not m:
        return
    h, belegt = m['h'], []
    t = Teil('spieltisch_deko', ursprung=(m['x'], h, m['z']))
    # Spieluhr mit drehendem Karussellstern
    p = suche_auf(z, m, m['x'] - 9, m['z'] - m['t'] / 2 + 6, 4, 13, belegt)
    if p:
        x, y, zz = p
        t.dreh(x, zz, [(0, y), (3.4, y), (3.6, y + 0.5), (3.3, y + 2.6), (3.5, y + 3.1), (0, y + 3.1)], 'SpRosa', segs=20)
        for k in range(10):
            a = 2 * PI * k / 10
            t.kugel((x + math.cos(a) * 3.38, y + 1.5, zz + math.sin(a) * 3.38), 0.32, 'Gold', segs=6, ringe=4)
        t.rohr([(x + 3.3, y + 1.4, zz + 1), (x + 4.6, y + 1.4, zz + 1), (x + 4.6, y + 2.6, zz + 1)], 0.16, 'Messing', n=5)
        s = Teil('spieluhr', ursprung=(x, y + 3, zz), leben=[dict(art='dreh', tempo=1.1), dict(art='teilchen', sorte='noten', menge=0.8, groesse=0.8, weit=2.5)])
        s.zylinder((x, y + 3, zz), (x, y + 9.4, zz), 0.16, 'Messing', segs=6)
        s.dreh(x, zz, [(2.9, y + 8.0), (1.4, y + 9.3), (0.2, y + 9.9), (0, y + 10.0)], 'BlWeiss', segs=12)
        for k in range(4):
            a = k * PI / 2
            cx, cz = x + math.cos(a) * 2.3, zz + math.sin(a) * 2.3
            s.zylinder((cx, y + 3.5, cz), (cx, y + 8.3, cz), 0.07, 'Messing', segs=4)
            prisma(s, stern2(0, 0, 0.95, 5, 0.5, PI / 2), lambda u, v, w: V((cx - math.sin(a) * u + math.cos(a) * w, y + 5.6 + (k % 2) * 0.7 + v, cz + math.cos(a) * u + math.sin(a) * w)), -0.2, 0.2, ['SpGelb', 'SpBlau', 'SpRot', 'SpGruen'][k])
    # Wiesenblumen im Marmeladenglas
    p = suche_auf(z, m, m['x'] + 13, m['z'] - m['t'] / 2 + 6, 3, 12, belegt)
    if p:
        x, y, zz = p
        g = Teil('wiesenblumen', ursprung=p)
        g.dreh(x, zz, [(0, y), (1.7, y), (1.8, y + 3.2), (1.4, y + 3.8), (1.5, y + 4.4)], 'WasserGlas', segs=14)
        for k in range(7):
            a = k * 2.4
            e = V((x + math.cos(a) * (0.8 + k * 0.34), y + 9.5 - k * 0.3 + (k % 3), zz + math.sin(a) * (0.8 + k * 0.28)))
            g.rohr([(x - math.cos(a) * 0.7, y + 0.4, zz - math.sin(a) * 0.7), (x + math.cos(a) * 0.5, y + 5, zz + math.sin(a) * 0.5), e], 0.1, 'Gr1', n=4)
            bluete(g, e, (math.cos(a) * 0.6, 1, math.sin(a) * 0.6), 1.25, ['BlWeiss', 'BlLila', 'BlRot'][k % 3], n=7, breit=0.26)
        for k in range(5):
            a = k * 1.3 + 0.5
            blatt(g, (x, y + 4.2, zz), (math.cos(a), 1.3, math.sin(a)), 4.5, 0.5, 'Gr2', 'Gr1', 0.4, 3)
    for k, (dx, dz) in enumerate(((2, -24), (15, 24), (-14, 26))):
        p = suche_auf(z, m, m['x'] + dx, m['z'] + dz, 1.7, 5, belegt)
        if p:
            knete(t, p, (k + 1) % 4)


# ================================================================== Großes Spielzeug an den Wänden
def suedwand(z):
    """Kaufladen und Puppenhaus stehen an der Südwand und schauen zum Zimmer (nach -z)."""
    pl = z.finde('spielplatte')
    x0 = pl['x'] if pl else z.B * 0.25
    for name, x, b, t_, hoch, bau in (('puppenhaus', x0 - 32, 20, 6.5, 44, puppenhaus), ('kaufladen', x0 + 42, 19, 6, 42, kaufladen)):
        for k in range(60):
            px = x + (k // 2 + 1) * (2 if k % 2 else -2) if k else x
            zz = z.T - 1.4 - t_
            pts = [(px + u * b / 4, zz + v * (t_ - 1)) for u in range(-4, 5) for v in (-1, 0, 1)]
            if px - b > 3 and all(z.frei(a, c, 0, hoch, r=1.5) and z.frei_moebel(a, c, 1.5) for a, c in pts) and not any(
                    math.hypot(max(abs(px - kx) - b, 0), max(abs(zz - kz) - t_, 0)) < kr for kx, kz, kr in z.kram):
                bau(z, px, zz, b, t_)
                z.kram += [(px + u * b / 3, zz, t_ + 1.5) for u in range(-3, 4)]
                break
        else:
            print('    Deko: kein Platz für', name)


def puppenhaus(z, x, zz, b, d):
    """Offenes Puppenhaus: drei Etagen, Tapeten, Möbel; die Zimmerlampen gehen an, wenn ein Auto vorbeikommt."""
    t = Teil('puppenhaus', ursprung=(x, 0, zz))
    vorn, hin = zz - d, zz + d
    w = 0.6
    eh = 12.0
    t.klotz(x, zz, b + 1.2, d + 0.6, 0, 1.2, 'KlotzGruen', r=0.8, fo=0.3, n=2, m=1)
    for s in (-1, 1):
        t.klotz(x + s * (b - w / 2), zz, w / 2, d, 1.2, 1.2 + 2 * eh, 'HausRosa', n=0)
        for yy in (5.2, 5.2 + eh):                    # Seitenfenster
            for du in (-2.6, 2.6):
                flaeche(t, [(x + s * (b + 0.06), yy + q, zz + du + p) for p, q in ((-1.3, 0), (1.3, 0), (1.3, 4), (-1.3, 4))], 'FensterLi', (s, 0, 0))
    t.klotz(x, hin - w / 2, b - w, w / 2, 1.2, 1.2 + 2 * eh, 'HausRosa', n=0)
    t.klotz(x, zz, w / 2, d - 0.4, 1.2, 1.2 + 2 * eh, 'HausCreme', n=0)
    tapeten = ('HausBlau', 'HausGelb', 'HausMint', 'WandAkzent')
    for k in range(2):
        yy = 1.2 + k * eh
        t.klotz(x, zz, b, d + 0.2, yy + eh - 0.6, yy + eh, 'HausCreme', n=0)
        for s in (-1, 1):
            xa, xb = sorted((x + s * 0.32, x + s * (b - w - 0.02)))
            q = hin - w - 0.05
            flaeche(t, [(xa, yy + 0.05, q), (xb, yy + 0.05, q), (xb, yy + eh - 0.65, q), (xa, yy + eh - 0.65, q)], tapeten[k * 2 + (s > 0)], (0, 0, -1))
            flaeche(t, [(xa, yy + 0.05, vorn + 0.2), (xb, yy + 0.05, vorn + 0.2), (xb, yy + 0.05, q), (xa, yy + 0.05, q)], ('KlotzNatur', 'SpWeiss', 'Kissen1', 'KlotzNatur')[k * 2 + (s > 0)], (0, 1, 0))
    # Dach mit offener Dachstube
    y1 = 1.2 + 2 * eh
    dh = 13
    for s in (-1, 1):
        P0, P1 = V((x + s * (b + 1.8), y1 - 1.0, 0)), V((x, y1 + dh, 0))
        n_ = V((s * dh, b + 1.8, 0)).normalized()
        def abb(u, v, q, P0=P0, P1=P1, n_=n_):
            o = P0 + (P1 - P0) * u + n_ * v
            return V((o.x, o.y, zz + q))
        prisma(t, [(0, 0), (1.03, 0), (1.03, 1.0), (0, 1.0)], abb, -d - 1.0, d + 0.4, 'DachZiegel')
        for r in range(1, 7):                          # Ziegelreihen
            prisma(t, [(r / 7 - 0.012, 0.9), (r / 7 + 0.012, 0.9), (r / 7 + 0.012, 1.25), (r / 7 - 0.012, 1.25)], abb, -d - 1.1, d + 0.5, 'KlotzRot')
    flaeche(t, [(x - b, y1, hin - 0.4), (x + b, y1, hin - 0.4), (x, y1 + dh - 0.6, hin - 0.4)], 'HausCreme', (0, 0, -1))
    flaeche(t, [(x - b, y1, hin - 0.2), (x + b, y1, hin - 0.2), (x, y1 + dh - 0.6, hin - 0.2)], 'HausRosa', (0, 0, 1))
    t.klotz(x + b * 0.5, zz + 1, 1.5, 1.5, y1 + dh * 0.4, y1 + dh + 2, 'HausCreme', r=0.2, n=1)
    t.klotz(x + b * 0.5, zz + 1, 1.8, 1.8, y1 + dh + 2, y1 + dh + 2.7, 'KlotzRot', r=0.2, n=1)
    # Möbel: Wohnzimmer, Küche, Schlafzimmer, Bad, Dachboden
    y = 1.3
    t.klotz(x - 13, hin - 3.2, 4.2, 1.7, y, y + 1.8, 'Sofa', r=0.6, fo=0.4, n=2, m=1)
    t.klotz(x - 13, hin - 1.7, 4.2, 0.6, y + 1.5, y + 4.2, 'Sofa', r=0.5, fo=0.4, n=2, m=1)
    t.dreh(x - 12, zz - 2, [(0, y), (2.9, y), (2.9, y + 0.12), (0, y + 0.12)], 'Kissen2', segs=16)
    t.dreh(x - 12, zz - 2, [(0, y + 0.1), (0.3, y + 0.1), (0.3, y + 1.6), (1.6, y + 1.6), (1.6, y + 1.9), (0, y + 1.9)], 'KlotzNatur', segs=12)
    kegel(t, x - 5.2, y, zz - 1.5, 'SpBlau', 1.3)
    t.klotz(x + 13.5, hin - 2.4, 5, 1.7, y, y + 3.6, 'SpWeiss', r=0.2, n=1)
    t.klotz(x + 13.5, hin - 2.4, 5.2, 1.9, y + 3.6, y + 4.0, 'KlotzNatur', r=0.2, n=1)
    for k in range(3):
        t.dreh(x + 10.5 + k * 2.6, hin - 2.4, [(0, y + 4), (0.7, y + 4), (0.8, y + 5.0), (0, y + 5.0)], ['SpRot', 'SpGelb', 'SpBlau'][k], segs=10)
    t.dreh(x + 6, zz - 2, [(0, y), (0.9, y), (0.25, y + 0.3), (0.25, y + 2.4), (2.4, y + 2.4), (2.4, y + 2.8), (0, y + 2.8)], 'KlotzGelb', segs=14)
    for a in (0.5, 2.6, 4.6):
        t.dreh(x + 6 + math.cos(a) * 3.4, zz - 2 + math.sin(a) * 2.6, [(0, y), (0.8, y), (0.8, y + 1.7), (0, y + 1.7)], 'KlotzRot', segs=8)
    y = 1.3 + eh
    t.klotz(x - 13, zz + 0.5, 4.6, 2.6, y + 0.6, y + 1.6, 'KlotzNatur', r=0.3, n=1)
    t.klotz(x - 13, zz + 0.5, 4.3, 2.4, y + 1.6, y + 2.4, 'Laken', r=0.5, fo=0.3, n=2, m=1)
    t.klotz(x - 11.6, zz + 0.5, 3.0, 2.5, y + 2.2, y + 2.9, 'Decke_Plaid', r=0.5, fo=0.3, n=2, m=1)
    t.kissen((x - 16.2, y + 2.8, zz + 0.5), (1.0, 0.5, 1.6), 'Kopfkissen', e=0.7, segs=8, ringe=5)
    t.klotz(x - 4.4, hin - 2, 2.6, 1.3, y, y + 7, 'KlotzBlau', r=0.2, n=1)
    t.dreh(x + 14, zz + 0.6, [(0, y + 0.3), (2.0, y + 0.3), (3.0, y + 1.6), (3.3, y + 3.0), (3.0, y + 3.0), (2.6, y + 2.5), (0, y + 2.5)], 'SpWeiss', segs=16, mats=['SpWeiss'] * 5 + ['TepWasser'])
    for k in range(5):
        t.kugel((x + 13 + k * 0.6, y + 2.6, zz + 0.4 + (k % 2) * 0.8), 0.5, 'BlWeiss', segs=6, ringe=4)
    kegel(t, x + 5, y, zz, 'SpRosa', 1.3)
    t.klotz(x + 4.5, hin - 0.8, 1.6, 0.12, y + 3.5, y + 7.5, 'PlueschBlau', r=0.7, n=2)
    y = y1 + 0.1
    t.klotz(x - 7, zz + 1, 2.4, 1.6, y, y + 2.4, 'Nuss', r=0.3, fo=0.3, n=1, m=1)
    t.klotz(x - 3, zz + 2, 1.3, 1.3, y, y + 1.8, 'KlotzGelb', r=0.2, n=1, dreh=0.4)
    t.kugel((x + 4, y + 1.6, zz + 1), 1.6, 'SpRot', segs=10, ringe=6)
    # Lampen
    li = Teil('puppenhaus_licht', ursprung=(x, 1.2 + eh, zz - 1), leben=[nah('leucht', 62, von=0.4, bis=1, dauer=4), dict(art='schein', groesse=44, staerke=0.2)])
    for gy in (1.2, 1.2 + eh):
        for s in (-1, 1):
            li.zylinder((x + s * 9.5, gy + eh - 0.7, zz - 1), (x + s * 9.5, gy + eh - 2.2, zz - 1), 0.08, 'Messing', segs=4)
            li.dreh(x + s * 9.5, zz - 1, [(1.2, gy + eh - 3.3), (0.35, gy + eh - 2.2), (0, gy + eh - 2.1)], 'LiWarm', segs=10)
            li.kugel((x + s * 9.5, gy + eh - 3.1, zz - 1), 0.5, 'LiWarm', segs=7, ringe=4)


def kaufladen(z, x, zz, b, d):
    """Kaufladen mit gestreifter Markise, Obstkisten, Waage, Kasse und Lichterkette."""
    t = Teil('kaufladen', ursprung=(x, 0, zz))
    vorn, hin = zz - d, zz + d
    t.klotz(x, zz - 1.5, b, d - 1.8, 0.6, 13, 'KlotzNatur', r=0.4, n=1)
    t.klotz(x, zz - 1.5, b + 0.8, d - 1.0, 13, 14, 'KlotzBlau', r=0.6, fo=0.3, n=2, m=1)
    t.klotz(x, zz - 1.5, b - 0.8, d - 1.6, 0, 0.7, 'KlotzRot', n=0)
    for k in range(4):                           # Kassettenfront
        cx = x - b + (k + 0.5) * b / 2
        t.klotz(cx, vorn + 0.25, b / 4 - 0.9, 0.12, 2.4, 11.2, ['KlotzRot', 'KlotzGelb'][k % 2], r=0.4, n=1)
        prisma(t, stern2(0, 0, 1.7, 5, 0.5, PI / 2), lambda a, c, e: V((cx + a, 6.8 + c, vorn + 0.1 - e)), 0, 0.12, 'SpWeiss')
    for s in (-1, 1):
        for q in (vorn + 1.2, hin - 1.0):
            t.klotz(x + s * (b - 0.8), q, 0.55, 0.55, 14, 36 if q > zz else 33, 'KlotzNatur', r=0.2, n=1)
    # Rückwand mit zwei Borden
    t.klotz(x, hin - 0.5, b, 0.3, 14, 36, 'HausCreme', n=0)
    rnd = random.Random(5)
    for yy in (19.5, 26.5):
        t.klotz(x, hin - 2.2, b - 1.2, 1.7, yy, yy + 0.6, 'KlotzNatur', r=0.2, n=1)
        u = x - b + 3
        k = 0
        while u < x + b - 3:
            mt = SPIEL[(k * 3 + int(yy)) % 8]
            if k % 3 == 0:
                walze(t, u, yy + 0.6, hin - 2.2, 1.0, 3.2, mt, 9)
                t.dreh(u, hin - 2.2, [(1.03, yy + 1.4), (1.03, yy + 2.8)], 'HausCreme', segs=9)
            elif k % 3 == 1:
                t.klotz(u, hin - 2.2, 1.1, 0.8, yy + 0.6, yy + 4.6, mt, r=0.1, n=0)
                t.klotz(u, hin - 2.2, 0.7, 0.86, yy + 1.8, yy + 3.4, 'HausCreme', n=0)
            else:
                t.dreh(u, hin - 2.2, [(0, yy + 0.6), (0.9, yy + 0.6), (0.95, yy + 2.8), (0.4, yy + 3.7), (0.4, yy + 4.6), (0, yy + 4.6)], mt, segs=9)
            u += rnd.uniform(2.9, 3.5)
            k += 1
    # Markise: gestreift, gewölbt, mit Bogenkante
    n = 12
    for k in range(n):
        xa, xb = x - b - 1 + k * (2 * b + 2) / n, x - b - 1 + (k + 1) * (2 * b + 2) / n
        mt = 'Wimpel1' if k % 2 else 'BlWeiss'
        prof = [(hin - 1, 37), (zz, 36.4), (vorn - 0.5, 34.6), (vorn - 3.0, 32.0)]
        for (q0, y0), (q1, y1) in zip(prof, prof[1:]):
            t.face([t.bm.verts.new(V(p)) for p in ((xa, y0, q0), (xb, y0, q0), (xb, y1, q1), (xa, y1, q1))], mt)
        q, y = prof[-1]
        t.face([t.bm.verts.new(V((xa + (xb - xa) * u, y - 1.2 - 0.9 * math.sin(PI * u), q))) for u in (0, 0.25, 0.5, 0.75, 1)] + [t.bm.verts.new(V(p)) for p in ((xb, y, q), (xa, y, q))], mt)
    # Theke: Obstkisten, Waage, Kasse
    for k, (mt, r) in enumerate((('Apfel', 0.85), ('Orange', 0.85), ('SpGruen', 0.75), ('Banane', 0.7))):
        cx, cz = x - b + 4.2 + k * 5.0, vorn + 3.0
        t.klotz(cx, cz, 2.2, 1.9, 14, 14.4, 'KlotzNatur', n=0)
        for s in (-1, 1):
            t.klotz(cx + s * 2.1, cz, 0.15, 1.9, 14, 15.6, 'KlotzNatur', n=0)
            t.klotz(cx, cz + s * 1.8, 2.2, 0.15, 14, 15.6, 'KlotzNatur', n=0)
        for j in range(7):
            t.kugel((cx - 1.2 + (j % 3) * 1.2, 15.2 + (0.75 if j > 5 else 0), cz - 0.8 + (j // 3) * 0.85), r, mt, segs=7, ringe=4)
    cx = x + b - 5
    t.klotz(cx, vorn + 3.4, 2.6, 2.0, 14, 16.4, 'SpRot', r=0.4, fo=0.3, n=2, m=1)
    t.klotz(cx, vorn + 4.4, 2.2, 0.8, 16.4, 19, 'SpRot', r=0.4, fo=0.3, n=2, m=1)
    for i in range(9):
        t.klotz(cx - 1.4 + (i % 3) * 0.95, vorn + 1.9 + (i // 3) * 0.6, 0.32, 0.2, 16.4, 16.75, ['SpWeiss', 'SpGelb'][i == 8], n=0)
    li = Teil('kaufladen_kasse', ursprung=(cx, 18, vorn + 3.5), leben=nah('leucht', 75, von=0.2, bis=1, dauer=2.5))
    li.klotz(cx, vorn + 3.58, 1.6, 0.05, 17.1, 18.5, 'LiGruen', n=0)
    li = Teil('kaufladen_lichter', ursprung=(x, 28, vorn - 2), leben=[dict(art='licht', von=0.3, bis=1, periode=2.6), dict(art='schein', groesse=44, staerke=0.16)])
    for k in range(13):
        li.kugel((x - b - 0.6 + k * (2 * b + 1.2) / 12, 30.6 - (0.6 if k % 2 else 0), vorn - 2.6), 0.42, ['LiWarm', 'LiRosa', 'LiGelb', 'LiBlau'][k % 4], segs=6, ringe=4)
    # Glöckchen an der Theke
    gl = t
    gl.zylinder((x + b - 9.6, 34.8, vorn + 0.6), (x + b - 9.6, 30.5, vorn + 0.6), 0.08, 'Seil', segs=4)
    gl.dreh(x + b - 9.6, vorn + 0.6, [(1.2, 28.6), (0.95, 29.2), (0.7, 30.3), (0, 30.7)], 'Glocke', segs=12)
    gl.kugel((x + b - 9.6, 28.6, vorn + 0.6), 0.35, 'Glocke', segs=6, ringe=4)


# ================================================================== Spielzeug auf dem Boden
def bodenspielzeug(z):
    t = Teil('spielzeug_boden')
    st, mb, tr = z.finde('schreibtisch'), z.finde('murmelbahn'), z.finde('truhe')
    # ---- Schaukelpferd vor der Nordwand
    p = suche(z, z.B * 0.80, 15, 12, 34, weit=40)
    if p:
        x, _, zz = p
        q = Teil('schaukelpferd', ursprung=(x, 26, zz), leben=[dict(art='pendel', achse=(0, 0, 1), winkel=2.6, periode=3.4), nah('wackel', 62, winkel=4, achse=(0, 0, 1), takt=0.9, dauer=3.5)])
        setze(q, (x, 0, zz), 0, lambda: schaukelpferd(q))
    # ---- Bauklotz-Baustelle mit Drehkran
    p = suche(z, mb['x'] + 24 if mb else z.B * 0.55, 21, 12, 30, weit=40)
    if p:
        fund(z, 'Klötzchen-Baustelle', *p)
        baustelle(z, t, *p)
    # ---- Rakete auf der Startrampe: hüpft, wenn oben ein Auto vorbeikommt
    p = suche(z, z.B * 0.68, 14, 6, 26, weit=40)
    if p:
        x, _, zz = p
        t.dreh(x, zz, [(0, 0), (5.2, 0), (5.2, 0.8), (3.6, 0.9), (3.4, 2.2), (0, 2.2)], 'KlotzNatur', segs=16)
        t.zylinder((x + 4.2, 0.8, zz), (x + 4.2, 15, zz), 0.4, 'KlotzRot', segs=6)
        for yy in (6, 11):
            t.zylinder((x + 4.2, yy, zz), (x + 2.4, yy, zz), 0.25, 'KlotzRot', segs=5)
        r = Teil('rakete', ursprung=(x, 2.2, zz), leben=[nah('pust', 62, hub=9, dauer=3.2), dict(art='teilchen', sorte='dampf', menge=0.7, groesse=0.9, weit=2.4, auf=0.4)])
        r.dreh(x, zz, [(0, 4.0), (1.2, 4.0), (2.3, 7), (2.5, 11), (2.0, 15), (1.0, 18.2), (0, 19.6)], 'SpWeiss', segs=16, mats=['SpSchwarz', 'SpWeiss', 'SpWeiss', 'SpWeiss', 'SpRot', 'SpRot'])
        for k in range(3):
            a = 2 * PI * k / 3 + 0.5
            c, s = math.cos(a), math.sin(a)
            prisma(r, [(1.6, 5.4), (4.0, 2.3), (4.2, 4.6), (2.3, 9.2)], lambda u, v, w: V((x + c * u - s * w, v, zz + s * u + c * w)), -0.25, 0.25, 'SpRot')
        for yy, rad in ((10.8, 0.95), (13.4, 0.6)):
            r.dreh(0, 0, [(0, 0), (rad, 0), (rad * 0.8, 0.25), (0, 0.25)], 'LiBlau', segs=12, achse=((x - 0.75, yy, zz + 2.1 - (yy - 10.8) * 0.12), (-0.33, 0.05, 0.94)))
    # ---- Noppenstein-Roboter auf der Westseite
    p = suche(z, 13, st['z'] + 150 if st else 175, 6, 26, weit=40)
    if p:
        roboter(z, t, *p)
    # ---- Kreisel, die nie umfallen
    mat = z.finde('puzzlematte')
    if mat:
        for k, (dx, dz, r) in enumerate(((6, 10, 2.4),)):
            p = suche(z, mat['x'] + dx, mat['z'] + dz, r + 1.6, 7)
            if p:
                x, y, zz = p
                q = Teil('kreisel%d' % (k + 1), ursprung=p, leben=[dict(art='pendel', achse=(1, 0, 0.3), winkel=5, periode=1.7 + k * 0.4), dict(art='dreh', tempo=11 + 3 * k)])
                q.dreh(x, zz, [(0, y), (r * 0.3, y + r * 0.35), (r * 0.8, y + r * 0.7), (r, y + r), (r * 0.98, y + r * 1.2), (r * 0.6, y + r * 1.4), (r * 0.2, y + r * 1.5), (r * 0.15, y + r * 2.4), (0, y + r * 2.45)],
                       'KlotzNatur', segs=16, mats=['KlotzNatur', 'KlotzRot', 'KlotzGelb', 'KlotzBlau', 'KlotzGruen', 'KlotzNatur', 'KlotzRot', 'KlotzRot'])
                for j in range(3):         # Punkte, damit man die Drehung sieht
                    a = 2 * PI * j / 3
                    q.kugel((x + math.cos(a) * r * 0.8, y + r * 1.32, zz + math.sin(a) * r * 0.8), r * 0.13, 'SpWeiss', segs=6, ringe=4)
    # ---- Aufziehkäfer auf Rundfahrt
    for r in (8, 7, 6, 5):
        p = suche(z, z.B * 0.735, 32, r + 2.4, 7, weit=44)
        if p:
            x, y, zz = p
            weg = [[round(x + math.cos(-k * PI / 6) * r, 2), y + 0.05, round(zz + math.sin(-k * PI / 6) * r, 2)] for k in range(12)]
            q = Teil('aufziehkaefer', ursprung=(x + r, y + 0.05, zz), leben=dict(art='bahn', punkte=weg, tempo=8))
            setze(q, (x + r, y + 0.05, zz), 0, lambda: aufziehkaefer(q))
            s = Teil('aufziehschluessel', ursprung=(x + r - 0.6, y + 2.2, zz), eltern='aufziehkaefer', leben=dict(art='dreh', achse=(0, 1, 0), tempo=4))
            s.zylinder((x + r - 0.6, y + 2.2, zz), (x + r - 0.6, y + 3.3, zz), 0.16, 'Messing', segs=6)
            for d in (-1, 1):
                s.dreh(0, 0, [(0.28, -0.1), (0.62, -0.1), (0.62, 0.1), (0.28, 0.1), (0.28, -0.1)], 'Messing', segs=10, achse=((x + r - 0.6 + d * 0.6, y + 3.7, zz), (0, 0, 1)))
            break
    # ---- Seifenblasen
    p = suche(z, z.B * 0.53, z.T * 0.66, 2.6, 8, weit=50)
    if p:
        x, y, zz = p
        t.dreh(x, zz, [(0, y), (1.5, y), (1.6, y + 0.3), (1.6, y + 3.4), (1.0, y + 4.2), (1.0, y + 5.0), (0, y + 5.0)], 'SpTuerkis', segs=14)
        t.dreh(x, zz, [(1.63, y + 1.2), (1.63, y + 2.8)], 'SpGelb', segs=14)
        t.rohr([(x, y + 4.6, zz), (x + 0.3, y + 7.2, zz)], 0.16, 'SpRosa', n=5)
        t.rohr([(x + 0.4 + math.cos(k * PI / 6 - PI / 2) * 0.8, y + 8.0 + math.sin(k * PI / 6 - PI / 2) * 0.8, zz) for k in range(13)], 0.14, 'SpRosa', n=5, deckel=False)
        knoten('seifenblasen', (x + 0.4, y + 8, zz), dict(art='teilchen', sorte='blasen', menge=1.2, weit=8, auf=1.4))
    # ---- Heliumballons, am Sitzsack festgebunden
    ss = z.finde('sitzsack')
    if ss:
        for (dx, dz) in ((0, 0), (-3, 3), (4, 3), (0, 6)):
            x, zz = ss['x'] + dx, ss['z'] + dz
            if all(z.frei(x + a, zz + b, 20, 62, r=4.5) for a in (-3, 3) for b in (-3, 3)):
                q = Teil('ballons', ursprung=(x, 18, zz), leben=[dict(art='pendel', achse=(1, 0, 0.6), winkel=3.5, periode=5.5), nah('wackel', 52, winkel=5, achse=(0.3, 0, 1), takt=0.8, dauer=3)])
                for k, (a, b, h, mt) in enumerate(((-3.6, 0.5, 45, 'SpRot'), (3.4, 1.4, 49, 'SpGelb'), (0, -3.2, 54, 'SpBlau'))):
                    e = V((x + a, h, zz + b))
                    q.weich(q.dreh(e.x, e.z, [(0, h), (0.5, h + 0.3), (2.5, h + 2.8), (3.6, h + 6), (3.4, h + 8.4), (2.0, h + 10.1), (0, h + 10.6)], mt, segs=14))
                    q.dreh(e.x, e.z, [(0.5, h - 0.7), (0.1, h + 0.2)], mt, segs=8)
                    q.rohr([(x, 18, zz), (x + a * 0.2, 28, zz + b * 0.2), (x + a * 0.7, h - 8, zz + b * 0.7), (e.x, h - 0.4, e.z)], 0.08, 'Seil', n=3, deckel=False)
                break
    # ---- Kuschelhase auf dem Trampolin
    tp = z.finde('trampolin')
    if tp:
        for (dx, dz) in ((0, -6), (4, -7), (-4, -7), (0, -10), (7, -7)):
            x, zz = tp['x'] + dx, tp['z'] + dz
            if z.frei(x, zz, tp['h'], tp['h'] + 24, r=4.6):
                q = Teil('hase', ursprung=(x, tp['h'], zz), leben=[nah('huepf', 34, hub=6, dauer=2.4), dict(art='puls', von=0.99, bis=1.015, periode=3)])
                plueschtier(q, (x, tp['h'] + 0.1, zz), PI / 2 + 0.5, 'Hase', 'BlWeiss', 0.85)
                break
    # ---- Bälle im Bällebad, die der Fahrtwind hochwirft
    bb = z.finde('baellebad')
    if bb:
        q = Teil('huepfbaelle', ursprung=(bb['x'], bb['h'], bb['z']), leben=nah('huepf', 30, hub=4.5, dauer=1.9))
        for g, sx in enumerate((-1, 1)):
            pl = []
            for k in range(120):
                a = k * 2.4
                x, zz = bb['x'] + sx * 14 + math.cos(a) * 0.9 * math.sqrt(k), bb['z'] + math.sin(a) * 1.7 * math.sqrt(k)
                if len(pl) < 4 and abs(x - bb['x']) < bb['b'] / 2 - 6 and abs(zz - bb['z']) < bb['t'] / 2 - 6 and z.frei(x, zz, bb['h'], bb['h'] + 9, r=2.2) and all(math.hypot(x - c[0], zz - c[1]) > 4.4 for c in pl):
                    pl.append((x, zz))
                    q.kugel((x, bb['h'] + 0.4, zz), 1.9, SPIEL[(len(pl) * 3 + g) % 8], segs=10, ringe=6)
    # ---- Murmeln laufen durch die Rinnen der Murmelbahn
    if getattr(z, 'murmelweg', None):
        w = [[round(q.x, 2), round(q.y + 0.1, 2), round(q.z, 2)] for q in z.murmelweg]
        for k, mt in enumerate(('Murmel1', 'Murmel2')):
            q = Teil('murmel%d' % (k + 1), ursprung=w[0], leben=dict(art='bahn', punkte=w, tempo=15, schliessen=False, blick=False, phase=k / 2))
            q.kugel(w[0], 0.72, mt, segs=10, ringe=7)
    kleine_szenen(z, t)


def schaukelpferd(t):
    """Holz-Schaukelpferd ohne Gesicht, 60 cm hoch: Kufen, Rumpf, Sattel, Wollmähne."""
    for s in (-1, 1):
        t.rohr([(26 * math.sin(a), 26.6 - 26 * math.cos(a), s * 4.2) for a in [(-0.62 + k * 1.24 / 12) for k in range(13)]], 0.75, 'KlotzRot', n=5, seite=(0, 0, 1))
        for u, v in ((-6.0, -8.5), (5.5, 8.0)):
            t.zylinder((v, 1.9 + abs(v) * 0.06, s * 4.2), (u, 14, s * 2.2), 1.05, 'BettHolz', segs=8, r2=1.5)
    for u in (-9, 9):
        t.zylinder((u, 2.3, -4.2), (u, 2.3, 4.2), 0.6, 'KlotzGelb', segs=7)
    t.weich(t.kissen((-0.2, 16, 0), (8.4, 4.3, 3.7), 'BettHolz', e=0.85, segs=18, ringe=10))
    t.weich(t.rohr([(5.2, 17, 0), (7.8, 20.6, 0), (9.6, 24.6, 0), (11.2, 26.2, 0)], [3.0, 2.6, 2.1, 1.7], 'BettHolz', n=10, seite=(0, 0, 1)))
    t.weich(t.kissen((13.1, 25.0, 0), (3.6, 1.75, 1.5), 'BettHolz', e=0.9, segs=12, ringe=8))
    t.kugel((16.0, 24.7, 0), 1.35, 'BucheHell', segs=9, ringe=6)
    for s in (-1, 1):
        t.dreh(0, 0, [(0.55, 0), (0.4, 1.0), (0, 1.8)], 'BettHolz', segs=6, achse=((10.6, 27.4, s * 0.9), (-0.1, 1, s * 0.25)))
        t.zylinder((9.0, 23.6, 0), (9.0, 23.6, s * 4.2), 0.42, 'KlotzRot', segs=7, rund=0.15)
        t.rohr([(14.4, 25.4, s * 1.4), (11, 24.2, s * 2.0), (6.5, 21.8, s * 2.4)], 0.2, 'SpRot', n=4)
    for k in range(9):               # Mähne und Schweif aus Wolle
        u = k / 8
        p = V((11.2 - 6.4 * u, 28.3 - 7.6 * u ** 1.2, 0))
        t.kugel(p, 1.25, 'Kissen1' if k % 2 else 'Senf', segs=6, ringe=4, skala=(1, 1, 0.8))
    t.rohr([(-7.6, 18, 0), (-10.2, 19, 0), (-11.8, 15.4, 0), (-11.6, 11, 0)], [0.6, 1.2, 1.5, 0.4], 'Senf', n=7, seite=(0, 0, 1))
    t.kissen((-0.8, 19.6, 0), (4.0, 1.5, 3.4), 'SpBlau', e=0.7, segs=12, ringe=7)
    t.rohr([(-0.6 + 0.0 * a, 16 + 4.5 * math.sin(a), 3.85 * math.cos(a)) for a in [PI + k * PI / 8 for k in range(9)]], 0.4, 'SpGelb', n=5)


def baustelle(z, t, x, y, zz):
    """Winzige Baustelle: Drehkran hebt Klötze, Figuren mit gelben Helmen bauen an einem Haus."""
    # Kran
    kx, kz = x - 5, zz - 4
    t.klotz(kx, kz, 2.6, 2.6, y, y + 1.2, 'KlotzNatur', r=0.3, n=1)
    for k in range(5):
        for a in range(4):
            c, s = math.cos(a * PI / 2 + PI / 4) * 1.5, math.sin(a * PI / 2 + PI / 4) * 1.5
            c2, s2 = math.cos(a * PI / 2 + 3 * PI / 4) * 1.5, math.sin(a * PI / 2 + 3 * PI / 4) * 1.5
            y0 = y + 1.2 + k * 4
            if k == 0:
                t.zylinder((kx + c, y0, kz + s), (kx + c, y0 + 20, kz + s), 0.24, 'SpGelb', segs=5)
            t.zylinder((kx + c, y0, kz + s), (kx + c2, y0 + 4, kz + s2), 0.13, 'SpGelb', segs=4)
    ho = y + 21.2
    j = Teil('kran_ausleger', ursprung=(kx, ho, kz), leben=[dict(art='pendel', achse=(0, 1, 0), winkel=55, periode=17)])
    j.klotz(kx, kz, 1.9, 1.9, ho, ho + 0.7, 'SpRot', r=0.3, n=1)
    j.klotz(kx + 0.4, kz + 1.0, 1.2, 1.0, ho + 0.7, ho + 3.0, 'SpGelb', r=0.3, n=1)
    j.klotz(kx + 1.4, kz + 1.0, 0.24, 0.75, ho + 1.5, ho + 2.6, 'Scheibe', n=0)
    for s in (-1, 1):
        j.zylinder((kx - 5.5, ho + 3.2, kz + s * 0.6), (kx + 13.5, ho + 3.2, kz + s * 0.6), 0.2, 'SpGelb', segs=4)
    j.zylinder((kx, ho + 6.0, kz), (kx + 13.3, ho + 4.0, kz), 0.17, 'SpGelb', segs=4)
    j.zylinder((kx, ho + 0.7, kz), (kx, ho + 6.0, kz), 0.35, 'SpGelb', segs=5)
    j.zylinder((kx, ho + 6.0, kz), (kx - 5.3, ho + 3.4, kz), 0.12, 'SpSchwarz', segs=4)
    for k in range(10):
        u = kx + 0.6 + k * 1.3
        j.zylinder((u, ho + 3.2, kz - 0.6 if k % 2 else kz + 0.6), (u + 1.3, ho + 3.2, kz + 0.6 if k % 2 else kz - 0.6), 0.1, 'SpGelb', segs=3)
    j.klotz(kx - 4.6, kz, 1.2, 1.1, ho + 1.4, ho + 3.4, 'KlotzNatur', r=0.2, n=1)
    la = Teil('kran_last', ursprung=(kx + 10.5, ho + 3.0, kz), eltern='kran_ausleger', leben=dict(art='pendel', achse=(0.4, 0, 1), winkel=5, periode=2.7))
    la.zylinder((kx + 10.5, ho + 3.0, kz), (kx + 10.5, ho - 6.5, kz), 0.09, 'SpSchwarz', segs=4)
    la.rohr([(kx + 9.3, ho - 8, kz), (kx + 10.5, ho - 6.4, kz), (kx + 11.7, ho - 8, kz)], 0.08, 'Seil', n=3)
    la.klotz(kx + 10.5, kz, 2.0, 0.9, ho - 9.6, ho - 8, 'KlotzRot', r=0.2, fo=0.2, n=1, m=1)
    j.kugel((kx, ho + 6.4, kz), 0.45, 'LiRot', segs=7, ringe=5)
    # Rohbau aus Klötzen
    hx, hz = x + 5.5, zz - 5
    for lage in range(3):
        for k in range(4 - lage):
            bauklotz(t, hx - 3.3 + k * 2.3 + lage * 0.6, y + lage * 1.6, hz - 2.2, 1.1, 0.79, 0.8, KLOETZE[(k + lage * 3) % 7])
            if k < 3 - lage:
                bauklotz(t, hx - 4.0, y + lage * 1.6, hz + 0.2 + k * 2.3, 0.8, 0.79, 1.1, KLOETZE[(k + lage + 2) % 7])
    # Sandhaufen, Schubkarre, Kipplaster
    t.dreh(x + 6.5, zz + 5.5, [(3.4, y), (2.6, y + 0.8), (1.0, y + 2.0), (0, y + 2.2)], 'Sand', segs=11, welle=(0.05, 5))
    setze(t, (x - 2.5, y, zz + 6), -0.5, lambda: kipplaster(t))
    for k, (dx, dz, mt) in enumerate(((2.4, -2.5, 'SpBlau'), (4.6, 1.2, 'SpOrange'), (-7.5, 1.8, 'SpRot'), (9.4, 2.4, 'SpGruen'))):
        kegel(t, x + dx, y, zz + dz, mt)
        t.dreh(x + dx, zz + dz, [(0.62, y + 1.95), (0.5, y + 2.1), (0.42, y + 2.45), (0, y + 2.65)], 'SpGelb', segs=8)
    for k in range(5):
        a = 0.3 + k * 0.42
        px, pz = x + math.cos(a) * 11, zz + math.sin(a) * 9.5
        t.dreh(px, pz, [(0.7, y), (0.45, y + 0.6), (0.3, y + 1.1), (0.1, y + 1.7), (0, y + 1.7)], 'SpOrange', segs=7, mats=['SpOrange', 'SperreWeiss', 'SpOrange', 'SpOrange'])


def kipplaster(t):
    t.klotz(0, 0, 3.0, 1.2, 0.8, 1.4, 'SpSchwarz', r=0.3, n=1)
    t.klotz(2.0, 0, 1.1, 1.3, 1.4, 3.7, 'SpOrange', r=0.35, fo=0.3, n=2, m=1)
    t.klotz(2.95, 0, 0.18, 1.0, 2.4, 3.3, 'Scheibe', r=0.1, n=0)
    vs = t.klotz(-1.0, 0, 2.0, 1.4, 1.5, 1.8, 'SpGelb', n=0)
    for s in (-1, 1):
        vs += t.klotz(-1.0, s * 1.3, 2.0, 0.12, 1.8, 3.1, 'SpGelb', n=0)
    vs += t.klotz(0.9, 0, 0.12, 1.4, 1.8, 3.4, 'SpGelb', n=0)
    for k in range(4):
        vs += t.kugel((-2.0 + k * 0.75, 2.4, 0.4 * (-1) ** k), 0.65, ['KlotzRot', 'KlotzNatur'][k % 2], segs=6, ringe=4)
    t.drehe(vs, (-2.8, 1.5, 0), (0, 0, 1), 0.3)
    for u in (-1.9, 1.9):
        for s in (-1, 1):
            t.dreh(0, 0, [(0, 0), (0.8, 0), (0.8, 0.5), (0.35, 0.6), (0, 0.6)], 'SpSchwarz', segs=10, achse=((u, 0.8, s * 0.9), (0, 0, s)), mats=['SpSchwarz', 'SpSchwarz', 'SpSchwarz', 'SpGelb'])


def roboter(z, t, x, y, zz):
    """Roboter aus Noppensteinen, ohne Gesicht: Kopf dreht sich, Arme winken, Lämpchen laufen."""
    a0 = 0.35                      # schaut schräg zur Teppichstadt
    d, q = V((math.cos(a0), 0, math.sin(a0))), V((-math.sin(a0), 0, math.cos(a0)))
    o = V((x, y, zz))
    def P(u, v, w):
        return o + d * u + q * w + V((0, v, 0))
    for s in (-1, 1):
        c = P(0.4, 0, s * 1.9)
        noppenstein(t, c.x, y, c.z, 3, 2, 'SpBlau', dreh=a0)
        noppenstein(t, P(0, 0, s * 1.9).x, y + 1.9, P(0, 0, s * 1.9).z, 2, 2, 'SpWeiss', dreh=a0, noppen=False)
        noppenstein(t, P(0, 0, s * 1.9).x, y + 3.8, P(0, 0, s * 1.9).z, 2, 2, 'SpBlau', dreh=a0, noppen=False)
    for k, mt in enumerate(('SpRot', 'SpRot', 'SpGelb', 'SpRot')):
        noppenstein(t, x, y + 5.7 + k * 1.9, zz, 3, 5, mt, dreh=a0, noppen=k == 3)
    li = Teil('roboter_licht', ursprung=P(2.4, 9, 0), leben=dict(art='licht', von=0.15, bis=1, periode=2.1))
    for g in range(3):
        for v in range(2):
            li.dreh(0, 0, [(0.5, 0), (0.4, 0.2), (0, 0.26)], ['LiGelb', 'LiGruen', 'LiBlau'][g], segs=8, achse=(P(2.42, 8.2 + v * 3.5, (g - 1) * 1.7), d))
    k_ = Teil('roboter_kopf', ursprung=(x, y + 13.8, zz), leben=[dict(art='pendel', achse=(0, 1, 0), winkel=28, periode=6), nah('huepf', 40, hub=1.6, dauer=1.6)])
    noppenstein(k_, x, y + 13.85, zz, 2, 2, 'SpWeiss', dreh=a0, noppen=False)
    noppenstein(k_, x, y + 15.75, zz, 3, 4, 'SpTuerkis', dreh=a0, noppen=False)
    noppenstein(k_, x, y + 17.65, zz, 3, 4, 'SpTuerkis', dreh=a0)
    p = P(0, 20, 0)
    k_.zylinder(p - V((0, 0.5, 0)), p + V((0, 2.2, 0)), 0.18, 'SpSchwarz', segs=5)
    k_.kugel(p + V((0, 2.6, 0)), 0.6, 'LiRot', segs=8, ringe=6)
    ar = Teil('roboter_arme', ursprung=P(0, 12, 0), leben=[dict(art='pendel', achse=tuple(q), winkel=16, periode=3), nah('wackel', 40, winkel=45, achse=tuple(q), takt=1.4, dauer=2.4)])
    for s in (-1, 1):
        c = P(0, 0, s * 4.95)
        noppenstein(ar, c.x, y + 10.9, c.z, 2, 1, 'SpWeiss', dreh=a0)
        noppenstein(ar, c.x, y + 9.0, c.z, 2, 1, 'SpBlau', dreh=a0, noppen=False)
        e = P(0.9, 0, s * 4.95)
        noppenstein(ar, e.x, y + 7.1, e.z, 3, 1, 'SpGelb', dreh=a0)


def aufziehkaefer(t):
    """Blech-Marienkäfer zum Aufziehen, Nase +x."""
    t.weich(t.kissen((-0.2, 1.1, 0), (2.0, 1.35, 1.6), 'SpRot', e=0.95, segs=14, ringe=8))
    t.kugel((1.7, 0.95, 0), 0.85, 'SpSchwarz', segs=10, ringe=6)
    t.rohr([(-2.0, 1.6, 0), (-1.0, 2.35, 0), (0.4, 2.42, 0), (1.4, 1.95, 0)], 0.09, 'SpSchwarz', n=4)
    for u, v, w in ((-1.0, 2.1, 0.75), (0.4, 2.15, 0.8), (-0.4, 1.6, 1.3), (0.9, 1.6, 1.1)):
        for s in (-1, 1):
            t.kugel((u, v, s * w), 0.34, 'SpSchwarz', segs=6, ringe=3)
    for s in (-1, 1):
        t.rohr([(2.1, 1.5, s * 0.3), (2.7, 2.2, s * 0.7)], 0.07, 'SpSchwarz', n=4)
        for u in (-1.0, 0.9):
            t.dreh(0, 0, [(0, 0), (0.5, 0), (0.5, 0.25), (0, 0.3)], 'SpGelb', segs=8, achse=((u, 0.5, s * 1.25), (0, 0, s)))


# ================================================================== Kleine Szenen zum Entdecken
def kleine_szenen(z, t):
    st, tr, tp = z.finde('schreibtisch'), z.finde('truhe'), z.finde('strassenteppich')
    rnd = random.Random(61)
    rand_x = tp['x'] + tp['b'] / 2 if tp else z.B / 2        # rechter Teppichrand: Gang zwischen Stadt und Matte
    # ---- Dominostrecke: kippt an, wenn ein Auto vorbeikommt, und stellt sich wieder auf
    gefunden = None
    for dx in range(3, 26):
        for zz in range(int(tp['z'] + tp['t'] / 2) - 8 if tp else 200, 70, -3):
            pts = [(rand_x + dx + 3.0 * math.sin(k * 0.45), zz - k * 2.1) for k in range(9)]
            if all(z.frei(a, b, 0, 6, r=2.6) and z.frei_moebel(a, b, 2.2) and not any(math.hypot(a - kx, b - kz) < 2.2 + kr for kx, kz, kr in z.kram) for a, b in pts):
                gefunden = pts
                break
        if gefunden:
            break
    if gefunden:
        for k, (a, b) in enumerate(gefunden):
            n = gefunden[min(k + 1, 8)] if k < 8 else (2 * a - gefunden[7][0], 2 * b - gefunden[7][1])
            f = V((n[0] - a, 0, n[1] - b)).normalized()
            y = boden_hoehe(z, a, b)
            if 1 <= k <= 5:
                e = Teil('domino%d' % k, ursprung=(a + f.x * 0.35, y, b + f.z * 0.35), leben=nah('kipp', 34 - k * 1.6, winkel=-24, achse=(-f.z, 0, f.x), dauer=2.6))
            else:
                e = t
            dr = math.atan2(f.z, f.x)
            e.klotz(a, b, 0.35, 1.05, y, y + 4.2, 'SpWeiss' if k % 2 else 'KlotzNatur', r=0.15, fo=0.12, n=1, m=1, dreh=dr)
            for sf in (-1, 1):
                for j in range(1 + k % 3):
                    c = V((a, y + 1.0 + j * 1.05, b)) + f * sf * 0.36
                    e.dreh(0, 0, [(0.27, 0), (0, 0.05)], HOLZFIG[k % 8], segs=7, achse=(c, f * sf))
        fund(z, 'Dominostrecke', gefunden[4][0], 0, gefunden[4][1])
        z.kram += [(a, b, 2.4) for a, b in gefunden]
    # ---- Schneckenrennen auf Kreidebahnen
    p = suche(z, rand_x + 14, 78 if not tp else tp['z'] + 6, 5.4, 4, weit=40)
    if p:
        x, y, zz = p
        fund(z, 'Schneckenrennen', x, y, zz)
        up = (0, 1, 0)
        for k in range(4):
            flaeche(t, [(x - 5 + a, y + 0.05, zz - 3.6 + k * 2.4 + b) for a, b in ((0, -0.09), (10, -0.09), (10, 0.09), (0, 0.09))], 'SpWeiss', up)
        for k in range(12):
            flaeche(t, [(x + 3.9 + (k % 2) * 0.5 + a, y + 0.05, zz - 3.6 + (k // 2) * 1.2 + (k % 2) * 0.6 + b) for a, b in ((0, 0), (0.5, 0), (0.5, 0.6), (0, 0.6))], 'SpSchwarz', up)
        for k, (u, mt) in enumerate(((0.6, 'SpRot'), (2.2, 'SpGelb'), (-1.6, 'SpBlau'))):
            cx, cz = x + u, zz - 2.4 + k * 2.4
            s = t
            setze(s, (cx, y, cz), 0, lambda: schnecke(s, mt))
            flaeche(t, [(x - 4.6, y + 0.07, cz - 0.28), (cx - 1.2, y + 0.07, cz - 0.2), (cx - 1.2, y + 0.07, cz + 0.2), (x - 4.6, y + 0.07, cz + 0.28)], 'WandWolke', up)
        for k in range(5):
            kegel(t, x - 3 + k * 1.7, y, zz + 4.7, HOLZFIG[(k * 3) % 8], 0.75)
    # ---- Ameisenstraße: vom Keks zur Ritze unter der Truhe
    p = suche(z, rand_x + 13, 108, 3.2, 4, weit=26)
    if p and tr:
        x, y, zz = p
        fund(z, 'Ameisenstraße am Keks', x, y, zz)
        rk = [2.3 * (1 + 0.03 * math.sin(k * 2.7)) * (0.62 if k in (1, 2) else 0.8 if k in (0, 3) else 1) for k in range(16)]     # angebissen
        t.weich(t.loft([[V((x + math.cos(k * PI / 8) * rk[k] * f, y + h, zz + math.sin(k * PI / 8) * rk[k] * f)) for k in range(16)] for f, h in ((0.93, 0.02), (1.0, 0.35), (0.8, 0.75))], 'Keks', unten=False)[:32])
        for k in range(7):
            t.kugel((x + math.cos(k * 2.4 + 2) * 0.55 * math.sqrt(k), y + 0.75, zz + math.sin(k * 2.4 + 2) * 0.55 * math.sqrt(k)), 0.24, 'Schoko', segs=5, ringe=3)
        for k in range(9):
            a, r = k * 0.45 - 0.7, 2.6 + (k * 7 % 5) * 0.55
            t.kugel((x + math.cos(a) * r, y + 0.12, zz + math.sin(a) * r), 0.16 + 0.05 * (k % 3), 'Kruemel', segs=5, ringe=3)
        ziel = V((tr['x'] - 6, 0, tr['z'] - tr['t'] / 2 - 1))
        weg, q = [], V((x + 2.2, y, zz + 2.4))
        for i in range(40):
            d = ziel - q
            if d.length < 3:
                break
            a = math.atan2(d.z, d.x) + 0.5 * math.sin(i * 0.8)
            for w in (0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3):
                n = q + V((math.cos(a + w), 0, math.sin(a + w))) * 2.6
                if z.frei(n.x, n.z, 0, 2, r=1.0) and z.frei_moebel(n.x, n.z, 0.4) and not any(math.hypot(n.x - kx, n.z - kz) < kr for kx, kz, kr in z.kram if kr != 3.2):
                    break
            else:
                break
            q = V((n.x, boden_hoehe(z, n.x, n.z), n.z))
            weg.append(q)
        for i in range(1, len(weg) - 1):
            f = (weg[i + 1] - weg[i - 1]).normalized()
            for s in (0.0, 1.3) if i % 5 == 0 else (0.0,):
                c = weg[i] + (weg[i + 1] - weg[i]) * (s / 2.6) + V((-f.z, 0, f.x)) * rnd.uniform(-0.25, 0.25)
                setze(t, tuple(c), math.atan2(f.z, f.x) + rnd.uniform(-0.3, 0.3), lambda: ameise(t, (i + int(s)) % 3 == 0), 0.75)
        if len(weg) > 4:
            hin = [[round(c.x - 0.6, 2), round(c.y, 2), round(c.z, 2)] for c in weg] + [[round(c.x + 0.7, 2), round(c.y, 2), round(c.z, 2)] for c in reversed(weg)]
            for k in range(1):
                e = Teil('ameise%d' % (k + 1), ursprung=hin[0], leben=dict(art='bahn', punkte=hin, tempo=3.2, phase=k * 0.31))
                setze(e, hin[0], 0, lambda: ameise(e, k != 1))
    # ---- Zeltlager mit Lagerfeuer unter dem Schreibtisch
    if st:
        p = suche(z, st['x'] - 4, st['z'] + 2, 7, 11, weit=26, ausser=(st['id'],))
        if p:
            x, y, zz = p
            fund(z, 'Zeltlager mit Lagerfeuer', x, y, zz)
            for k in range(6):
                a = k * PI / 3
                t.kugel((x + math.cos(a) * 1.25, y + 0.25, zz + math.sin(a) * 1.25), 0.42, 'Stein', segs=6, ringe=4)
            for k in range(3):
                a = k * 2.1
                t.zylinder((x + math.cos(a) * 0.9, y + 0.15, zz + math.sin(a) * 0.9), (x - math.cos(a) * 0.3, y + 1.0, zz - math.sin(a) * 0.3), 0.16, 'Rinde', segs=5)
            fe = Teil('lagerfeuer', ursprung=(x, y + 0.6, zz), leben=[dict(art='licht', wie='flacker', von=0.4, bis=1), dict(art='puls', von=0.88, bis=1.12, periode=0.7),
                      dict(art='schein', groesse=24, staerke=0.45, wie='flacker', farbe='#ffa04a'), dict(art='teilchen', sorte='funken', menge=0.5, weit=0.7, groesse=0.7, auf=0.6)])
            fe.dreh(x, zz, [(0, y + 0.3), (0.6, y + 0.7), (0.5, y + 1.3), (0.15, y + 2.2), (0, y + 2.6)], 'Lava', segs=7, welle=(0.14, 3))
            fe.dreh(x + 0.1, zz + 0.1, [(0, y + 0.4), (0.66, y + 0.75), (0.3, y + 1.3), (0, y + 1.6)], 'LiGelb', segs=6, phase=0.4, welle=(0.14, 3))
            for k, (a, mt) in enumerate(((0.4, 'SpBlau'), (1.5, 'SpRosa'), (2.6, 'SpGruen'))):
                kegel(t, x + math.cos(a) * 3.2, y, zz + math.sin(a) * 3.2, mt)
                t.zylinder((x + math.cos(a) * 2.7, y + 1.0, zz + math.sin(a) * 2.7), (x + math.cos(a) * 1.0, y + 1.9, zz + math.sin(a) * 1.0), 0.05, 'Rinde', segs=3)
                t.kugel((x + math.cos(a) * 1.0, y + 1.95, zz + math.sin(a) * 1.0), 0.22, 'BlWeiss', segs=6, ringe=4)
            for a, mt in ((3.7, 'Wimpel1'), (5.2, 'Wimpel3')):     # zwei Firstzelte aus Stoffresten
                c = V((x + math.cos(a) * 5.2, y, zz + math.sin(a) * 5.2))
                f = V((-math.cos(a), 0, -math.sin(a)))
                s = V((-f.z, 0, f.x))
                for sg in (-1, 1):
                    t.face([t.bm.verts.new(o) for o in (c + f * 1.9 + s * sg * 1.7, c - f * 1.9 + s * sg * 1.7, c - f * 1.9 + V((0, 2.6, 0)), c + f * 1.9 + V((0, 2.6, 0)))], mt)
                t.zylinder(c + f * 1.9, c + f * 1.9 + V((0, 2.9, 0)), 0.08, 'KlotzNatur', segs=4)
                t.zylinder(c - f * 1.9, c - f * 1.9 + V((0, 2.9, 0)), 0.08, 'KlotzNatur', segs=4)
    # ---- Picknick unter der Rutsche
    ru = z.finde('rutsche')
    if ru:
        p = suche(z, ru['x'] - 1, ru['z'] - 8, 5, 8, weit=22, ausser=(ru['id'],))
        if p:
            x, _, zz = p
            fund(z, 'Picknick unter der Rutsche', x, 0, zz)
            t.klotz(x, zz, 4.2, 3.2, 0, 0.1, 'Decke_Plaid', r=0.3, n=1, dreh=0.4)
            for k, (a, mt) in enumerate(((0.2, 'SpRosa'), (1.9, 'SpGelb'), (3.4, 'SpTuerkis'), (5.0, 'SpRot'))):
                kegel(t, x + math.cos(a) * 2.7, 0.1, zz + math.sin(a) * 2.1, mt)
            t.klotz(x + 0.2, zz - 0.1, 0.8, 0.6, 0.1, 0.9, 'Weide', r=0.2, n=1, dreh=0.7)
            t.kugel((x - 1.0, 0.4, zz + 0.5), 0.3, 'Apfel', segs=7, ringe=5)
            t.dreh(x + 1.4, zz + 0.9, [(0, 0.1), (0.5, 0.1), (0.55, 0.2), (0, 0.2)], 'Porzellan', segs=9)
            t.kugel((x + 1.4, 0.4, zz + 0.9), 0.26, 'Keks', segs=6, ringe=4)
    # ---- Vergessener Schatz im Dunkeln unter der Bauplatte
    pl = z.finde('spielplatte')
    if pl:
        p = suche(z, pl['x'] + 30, pl['z'] - 16, 4.4, 10, weit=30, ausser=(pl['id'], 'burg'))
        if p:
            x, y, zz = p
            fund(z, 'Schatztruhe unter der Bauplatte', x, y, zz)
            def bau():
                t.klotz(0, 0, 1.7, 2.5, 0, 2.0, 'Nuss', r=0.2, n=1)
                for s in (-1.6, 0, 1.6):
                    t.klotz(0, s, 1.78, 0.2, 0, 2.05, 'Messing', n=0)
                d = [(math.cos(k * PI / 6) * 1.7, math.sin(k * PI / 6) * 1.4) for k in range(7)]
                vs = prisma(t, d, lambda a, b, c: V((a, 2.05 + b, c)), -2.5, 2.5, 'Nuss')
                t.drehe(vs, (-1.7, 2.05, 0), (0, 0, 1), 1.0)
                for k in range(16):
                    a, r = k * 2.4, 0.33 * math.sqrt(k)
                    t.dreh(0, 0, [(0, 0), (0.42, 0), (0.42, 0.12), (0, 0.12)], 'Gold', segs=8, achse=((math.cos(a) * r, 2.0 + 0.5 - r * 0.25, math.sin(a) * r * 1.4), (0.3 * math.cos(k), 1, 0.3 * math.sin(k * 2))))
                for k, (a, b) in enumerate(((2.6, 0.8), (3.2, -0.9), (2.9, 2.2), (3.6, 1.6))):
                    t.dreh(a, b, [(0, 0), (0.42, 0), (0.42, 0.13), (0, 0.13)], 'Gold', segs=8)
                t.kugel((0.5, 2.6, 1.2), 0.42, 'Murmel1', segs=8, ringe=5)
                t.kugel((-0.2, 2.65, -1.2), 0.38, 'Murmel2', segs=8, ringe=5)
            setze(t, (x, y, zz), -PI / 2, bau)
            knoten('schatz_schein', (x, y + 2.6, zz), dict(art='schein', groesse=15, staerke=0.38, farbe='#ffd766'), dict(art='teilchen', sorte='funkeln', menge=0.8, weit=2.2, groesse=0.9))
    # ---- verlorene Bauklötze, Knöpfe und Wachsmaler entlang der Strecken
    for k, (fx, fz) in enumerate(((0.05, 0.80), (0.42, 0.95), (0.53, 0.27), (0.61, 0.44), (0.72, 0.985), (0.84, 0.985), (0.975, 0.62), (0.965, 0.92), (0.045, 0.52))):
        p = suche(z, z.B * fx, z.T * fz, 2.6, 5, weit=24)
        if p:
            x, y, zz = p
            w = k * 1.3
            if k % 4 == 0:
                bauklotz(t, x, y, zz, 1.5, 0.8, 0.8, KLOETZE[(k + 1) % 7], dreh=w)
                bauklotz(t, x + 0.3, y + 1.6, zz, 0.8, 0.8, 0.8, KLOETZE[(k + 3) % 7], dreh=w + 0.5)
            elif k % 4 == 1:
                for j in range(3):
                    a = w + j * 0.6
                    d = V((math.cos(a), 0, math.sin(a)))
                    c = V((x, y + 0.42, zz)) + V((-d.z, 0, d.x)) * (j - 1) * 1.1
                    t.zylinder(c - d * 1.8, c + d * 1.5, 0.42, HOLZFIG[(k + j * 3) % 8], segs=6)
                    t.zylinder(c + d * 1.5, c + d * 2.3, 0.3, HOLZFIG[(k + j * 3) % 8], segs=6, r2=0.14)
                    t.zylinder(c - d * 1.2, c + d * 0.9, 0.45, 'HausCreme', segs=6)
            elif k % 4 == 2:
                noppenstein(t, x, y, zz, 2, 2, SPIEL[k % 8], dreh=w)
                noppenstein(t, x, y + 1.9, zz, 2, 1, SPIEL[(k + 3) % 8], dreh=w)
            else:
                walze(t, x, y, zz, 1.1, 2.6, KLOETZE[(k + 2) % 7], 12)
                t.kugel((x + 2.0, y + 0.7, zz + 0.8), 0.7, 'Murmel%d' % (k % 3 + 1), segs=9, ringe=6)


def ameise(t, kruemel_=False):
    for u, r in ((-0.36, 0.2), (0.0, 0.13), (0.3, 0.16)):
        t.kugel((u, 0.2, 0), r, 'SpSchwarz', segs=5, ringe=2, skala=(1.4, 1.1, 1.2))
    for s in (-1, 1):
        for u in (-0.14, 0.14):
            q = [(u, 0.2, s * 0.08), (u * 2.2, 0.0, s * 0.42)]
            t.face([t.bm.verts.new(V(p)) for p in (q[0], (q[0][0] + 0.06, q[0][1], q[0][2]), q[1])], 'TVRahmen')
    if kruemel_:
        t.kugel((0.2, 0.48, 0), 0.24, 'Kruemel', segs=4, ringe=2)


def schnecke(t, haus):
    """Gartenschnecke, 5 cm, Kriechrichtung +x."""
    t.weich(t.rohr([(-1.3, 0.12, 0), (-0.6, 0.26, 0), (0.5, 0.3, 0), (1.1, 0.42, 0), (1.35, 0.7, 0)], [0.08, 0.34, 0.38, 0.32, 0.22], 'FellHell', n=8, flach=0.8))
    t.weich(t.rohr([(-0.25 + math.cos(a) * (0.72 - a * 0.045), 1.02 + math.sin(a) * (0.72 - a * 0.045), 0) for a in [k * 0.8 for k in range(16)]], [0.36 - 0.012 * k for k in range(16)], haus, n=7, seite=(0, 0, 1)))
    for s in (-1, 1):
        t.rohr([(1.3, 0.75, s * 0.1), (1.6, 1.25, s * 0.28)], 0.05, 'FellHell', n=4)
        t.kugel((1.6, 1.27, s * 0.28), 0.08, 'FellStreif', segs=5, ringe=4)


def mauseloch(z):
    """Mauseloch in der Fußleiste: dahinter eine winzige Stube mit Kerze, Streichholzbett und Garnrollentisch."""
    c = getattr(z, 'mausloch', None)
    w = next((t for t in Teil.alle if t.name == 'wand_w'), None)
    if not c or not w:
        return
    fund(z, 'Mauseloch mit Stube', 0, 2, c)
    # Blende mit Rundbogen vor der eckigen Wandöffnung
    bogen = [(-6.05, 0), (-2.6, 0), (-2.6, 2.6)] + [(-2.6 * math.cos(k * PI / 8), 2.6 + 2.5 * math.sin(k * PI / 8)) for k in range(1, 8)] + [(2.6, 2.6), (2.6, 0), (6.05, 0), (6.05, 4.0), (4.6, 4.2), (3.5, 5.4), (1.9, 6.2), (0, 6.5), (-1.9, 6.2), (-3.5, 5.4), (-4.6, 4.2), (-6.05, 4.0)]
    prisma(w, bogen, lambda a, b, d: V((d, b, c + a)), -0.3, 0.95, 'Leiste')
    # Stube hinter der Wand
    x0, x1, b, h = -15.0, -0.2, 6.5, 7.6
    def innen(pts, mat, n):
        flaeche(w, pts, mat, n)
    innen([(x0, 0.02, c - b), (x1 + 0.4, 0.02, c - b), (x1 + 0.4, 0.02, c + b), (x0, 0.02, c + b)], 'KlotzNatur', (0, 1, 0))
    innen([(x0, h, c - b), (x1, h, c - b), (x1, h, c + b), (x0, h, c + b)], 'HausCreme', (0, -1, 0))
    innen([(x0, 0, c - b), (x0, h, c - b), (x0, h, c + b), (x0, 0, c + b)], 'MausTapete', (1, 0, 0))
    for s in (-1, 1):
        innen([(x0, 0, c + s * b), (x1, 0, c + s * b), (x1, h, c + s * b), (x0, h, c + s * b)], 'MausTapete', (0, 0, -s))
    # Bett aus einer Streichholzschachtel, darin schläft jemand; das Schwänzchen hängt heraus
    w.klotz(x0 + 3.0, c - 3.2, 1.6, 2.9, 0, 1.3, 'KisteRot', n=0)
    w.klotz(x0 + 3.0, c - 3.2, 1.4, 2.7, 1.3, 1.7, 'BlWeiss', r=0.4, fo=0.2, n=2, m=1)
    w.kissen((x0 + 3.0, 2.1, c - 2.6), (1.3, 0.9, 1.9), 'Decke_Plaid', e=0.8, segs=12, ringe=7)
    w.kugel((x0 + 3.0, 2.3, c - 4.9), 0.75, 'Maus', segs=10, ringe=6)
    for s in (-1, 1):
        w.dreh(0, 0, [(0, 0), (0.5, 0.02), (0.42, 0.14), (0, 0.1)], 'Maus', segs=8, achse=((x0 + 3.0 + s * 0.6, 2.95, c - 4.8), (0.5, 0.3, 0.4)))
    # Tisch aus Garnrolle mit Knopf, Hocker aus Fingerhüten, Bild und Teppich
    tx, tz = x0 + 5.6, c + 1.6
    w.dreh(tx, tz, [(0, 0), (1.1, 0), (1.1, 0.4), (0.6, 0.6), (0.6, 1.9), (1.1, 2.1), (1.1, 2.5), (0, 2.5)], 'KlotzNatur', segs=12, mats=['KlotzNatur'] * 3 + ['SpTuerkis'] + ['KlotzNatur'] * 3)
    w.dreh(tx, tz, [(0, 2.5), (1.6, 2.5), (1.6, 2.7), (0, 2.7)], 'SpRot', segs=14)
    w.dreh(tx + 0.2, tz + 2.6, [(0, 0), (0.8, 0), (0.65, 1.4), (0, 1.5)], 'Gestell', segs=10)
    w.dreh(tx - 2.6, tz + 1.6, [(0, 0), (0.8, 0), (0.65, 1.4), (0, 1.5)], 'Messing', segs=10)
    w.dreh(tx + 2.4, c - 0.6, [(0, 0.05), (2.3, 0.05), (2.3, 0.12), (0, 0.13)], 'Kissen2', segs=14)
    w.klotz(x0 + 0.15, c + 2.6, 0.12, 1.1, 4.2, 6.2, 'Messing', n=0)
    w.klotz(x0 + 0.3, c + 2.6, 0.05, 0.9, 4.4, 6.0, 'PlueschBlau', n=0)
    w.dreh(tx - 0.4, tz, [(0, 2.7), (0.28, 2.7), (0.26, 3.7), (0, 3.7)], 'BlWeiss', segs=8)
    w.dreh(tx + 0.7, tz + 0.2, [(0, 2.7), (0.42, 2.7), (0.36, 3.05), (0, 3.05)], 'Banane', segs=7)
    k = Teil('mauskerze', ursprung=(tx - 0.4, 3.9, tz), leben=[dict(art='licht', wie='flacker', von=0.5, bis=1), dict(art='schein', groesse=17, staerke=0.55, wie='flacker'), dict(art='puls', von=0.9, bis=1.12, periode=0.9)])
    k.dreh(tx - 0.4, tz, [(0, 3.7), (0.16, 3.95), (0.1, 4.3), (0, 4.6)], 'LiWarm', segs=7)
    k.kugel((-7, 7.0, c), 0.5, 'LiWarm', segs=7, ringe=4)
    # Fußmatte und Krümelvorrat davor
    t = Teil('mausmatte')
    if z.frei(3.6, c, 0, 3, r=3):
        t.klotz(3.4, c, 1.5, 2.2, 0, 0.16, 'Weide', r=0.3, n=1)
        for j in range(2):
            t.kugel((2.5 + j * 0.9, 0.3, c + 3.4 + j * 0.7), 0.42, 'Kruemel', segs=6, ringe=4, skala=(1.2, 0.8, 1))


def wichteltuer(z):
    """Winzige Tür mit Laterne, Treppe und Garten an der Südwand, dicht an der Startgeraden des Hochbett-Express."""
    ziel = next((s['start'] if 'start' in s else dict(x=s['pk'][0][0]) for s in z.strecken if s['id'] == 'hochbettexpress'), dict(x=z.B * 0.8))
    x0 = (ziel.get('x') if isinstance(ziel, dict) else ziel[0]) - 22
    for k in range(60):
        x = x0 + (k // 2 + 1) * (3 if k % 2 else -3) if k else x0
        if all(z.frei(x + a, z.T - 4, 0, 12, r=2.2) and z.frei_moebel(x + a, z.T - 4, 2) for a in (-6, -3, 0, 3, 6)) and not any(abs(x - kx) < 7 + kr and z.T - kz < 8 + kr for kx, kz, kr in z.kram):
            break
    else:
        print('    Deko: kein Platz für die Wichteltür')
        return
    z.kram.append((x, z.T - 4, 7))
    fund(z, 'Wichteltür', x, 4, z.T)
    t = Teil('wichteltuer', ursprung=(x, 0, z.T))
    zz = z.T - 0.95
    P = lambda a, b, d: V((x + a, b, zz - d))
    form = lambda r, y0, y1: [(-r, y0), (r, y0), (r, y1)] + [(r * math.cos(k * PI / 8), y1 + r * math.sin(k * PI / 8)) for k in range(1, 8)] + [(-r, y1)]
    prisma(t, form(3.0, 0.9, 5.6), P, 0, 0.35, 'Leiste')
    prisma(t, form(2.4, 0.9, 5.6), P, 0.3, 0.6, 'KlotzRot')
    for a in (-1.2, 0, 1.2):
        prisma(t, [(a - 0.05, 1.0), (a + 0.05, 1.0), (a + 0.05, 7.4 - abs(a)), (a - 0.05, 7.4 - abs(a))], P, 0.6, 0.64, 'Buch1')
    t.kugel(P(1.7, 4.0, 0.8), 0.28, 'Messing', segs=7, ringe=5)
    for k in range(9):                  # Blumenkranz an der Tür
        a = 2 * PI * k / 9
        t.kugel(P(math.cos(a) * 0.95, 5.6 + math.sin(a) * 0.95, 0.72), 0.33, 'Laub1' if k % 3 else 'BlRosa', segs=6, ringe=4)
    t.klotz(x, zz - 1.3, 2.6, 1.0, 0, 0.9, 'Stein', r=0.4, fo=0.2, n=2, m=1)
    t.klotz(x, zz - 2.6, 3.2, 0.9, 0, 0.45, 'Stein', r=0.4, fo=0.15, n=2, m=1)
    for k in range(5):                  # Trittsteine
        px, pz = x + math.sin(k * 1.1) * 0.9, zz - 4.2 - k * 1.5
        if z.frei(px, pz, 0, 2, r=0.7):
            t.dreh(px, pz, [(0, 0), (0.75, 0), (0.65, 0.18), (0, 0.2)], 'Stein', segs=8)
    for s in (-1, 1):                   # Beete mit Pilzen und Blümchen
        for k in range(4):
            a, b = x + s * (3.9 + k * 1.0), zz - 0.9 - (k % 2) * 1.1
            if k % 2:
                t.dreh(a, b, [(0, 0), (0.28, 0), (0.24, 1.0), (0, 1.0)], 'BlWeiss', segs=7)
                t.dreh(a, b, [(0, 0.9), (0.8, 0.95), (0.6, 1.5), (0, 1.75)], 'SpRot', segs=9)
            else:
                t.zylinder((a, 0, b), (a, 1.7, b), 0.08, 'Gr1', segs=4)
                bluete(t, (a, 1.75, b), (0, 0.5, -1), 0.75, ['BlSonne', 'BlLila'][k // 2], 'BlWeiss', n=6)
                blatt(t, (a, 0.2, b), (s, 0.8, -0.3), 1.6, 0.4, haengen=0.4, n=3)
    li = Teil('wichtellaterne', ursprung=P(3.7, 6.4, 0.9), leben=[nah('leucht', 32, von=0.3, bis=1, dauer=4), dict(art='schein', groesse=13, staerke=0.35)])
    t.rohr([P(3.4, 7.4, 0), P(3.5, 7.8, 0.8), P(3.7, 7.2, 0.95)], 0.1, 'SpSchwarz', n=4)
    li.dreh(0, 0, [(0, 0), (0.42, 0.1), (0.5, 1.0), (0, 1.1)], 'LiWarm', segs=8, achse=(P(3.7, 5.9, 0.95), (0, 1, 0)))
    t.dreh(0, 0, [(0.65, 0), (0.1, 0.5), (0, 0.5)], 'SpSchwarz', segs=8, achse=(P(3.7, 6.95, 0.95), (0, 1, 0)))
    f = li
    f.dreh(0, 0, [(0.62, 0), (0, 0.06)], 'LiWarm', segs=10, achse=(P(0, 5.6, 0.64), (0, 0, -1)))


def hoehle(z):
    """Deckenhöhle unter dem Hochbett: Stoffbahnen am Bettrahmen, Kissen, Taschenlampe; Lichterkette am Rahmen."""
    m = z.finde('hochbett')
    if not m:
        return
    h, xa, za, zb = m['h'], m['x'] - m['b'] / 2, m['z'] - m['t'] / 2, m['z'] + m['t'] / 2
    oben = h - 7.2
    t = Teil('hoehle', ursprung=(m['x'], 0, za + 18))
    def bahn(p0, p1, mat, gerafft=0.0):
        """Vorhang von p0 nach p1 (x, z) mit Falten, unten leicht ausgestellt; nur wo keine Strecke fährt."""
        L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
        falten = max(3, round(L / 6))
        n = falten * 6
        ux, uz = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
        gitter = []
        for j in range(4):
            v = j / 3
            reihe = []
            for i in range(n + 1):
                s = i / n
                s2 = s * (1 - gerafft * math.sin(v * PI * 0.8) * 0.9)
                f = math.sin(s * falten * 2 * PI) * (0.35 + 0.8 * v) + v * 0.8
                a, b = p0[0] + ux * L * s2 - uz * f, p0[1] + uz * L * s2 + ux * f
                reihe.append(V((a, oben - (oben - 0.15) * v, b)))
            gitter.append(reihe)
        if not all(z.frei(q.x, q.z, max(0, q.y - 2), q.y + 1, r=0.6) for r in gitter for q in r[::3]):
            return False
        vs = [[t.bm.verts.new(q) for q in r] for r in gitter]
        for j in range(3):
            for i in range(n):
                t.face([vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]], mat)
        return True
    bahn((xa + 0.6, za + 50), (xa + 0.6, za + 33), 'Hoehle', 0.45)
    bahn((m['x'] + m['b'] / 2 - 3, za + 35.5), (xa + 2.5, za + 35.5), 'HoehleInnen', 0.35) or bahn((m['x'] + m['b'] / 2 - 3, za + 33), (xa + 14, za + 33), 'HoehleInnen', 0.3)
    p = suche(z, m['x'] - 2, za + 17, 7, 12, weit=16, ausser=(m['id'],))
    if p:
        x, _, zz = p
        fund(z, 'Deckenhöhle mit Taschenlampe', x, 3, zz)
        t.kissen((x + 3, 1.5, zz + 3), (5.2, 1.7, 4.4), 'KisteBlau', e=0.55, segs=16, ringe=8)
        t.kissen((x + 1, 3.6, zz + 4), (4.4, 1.4, 3.6), 'KisteGelb', e=0.55, segs=16, ringe=8)
        stern_kissen(t, (x - 3, 1.4, zz - 3.5), 3.8, 2.2, 'Kissen1', dreh=0.4)
        plueschtier(t, (x + 2.5, 4.8, zz + 3.5), 2.6, 'Hase', 'BlWeiss', 0.6)
        # aufgeschlagenes Bilderbuch
        for s in (-1, 1):
            vs = t.klotz(x - 4 + s * 1.9, zz + 3, 1.85, 2.6, 0.05, 0.45, 'Papier', n=0)
            t.drehe(vs, (x - 4, 0.05, zz + 3), (0, 0, 1), s * 0.16)
            t.kugel((x - 4 + s * 1.9, 0.82, zz + 2.6), 0.9, 'SpGelb' if s > 0 else 'SpGruen', segs=10, ringe=4, skala=(1, 0.08, 1))
        # Taschenlampe, stehend, leuchtet nach oben
        lx, lz = x - 6.2, zz - 1.0
        if z.frei(lx, lz, 0, 9, r=1.5) and z.frei_moebel(lx, lz, 1.4, (m['id'],)):
            t.dreh(lx, lz, [(0, 0), (1.0, 0), (1.0, 4.0), (1.5, 5.2), (1.5, 6.4), (1.3, 6.4)], 'SpRot', segs=14)
            li = Teil('taschenlampe', ursprung=(lx, 6.3, lz), leben=[dict(art='licht', wie='flacker', von=0.8, bis=1), dict(art='schein', groesse=34, staerke=0.42)])
            li.dreh(lx, lz, [(1.3, 6.2), (0, 6.3)], 'LiWarm', segs=14)
    # Lichterkette in drei Gruppen am unteren Rand des Bettrahmens
    dr, bir = [], [[], []]
    n = 22
    x = xa + 0.4
    for i in range(n + 1):
        zz = za + 4 + (zb - za - 8) * i / n
        y = oben + 1.4 - 1.1 * math.sin(PI * ((i / 4) % 1))
        if z.frei(x, zz, y - 1.6, y + 1, r=0.8):
            dr.append((x, y, zz))
            bir[i % 2].append((x, y - 0.5, zz))
        else:
            if len(dr) > 2:
                t.rohr(dr, 0.09, 'KabelWeiss', n=3, deckel=False)
            dr = []
    if len(dr) > 2:
        t.rohr(dr, 0.09, 'KabelWeiss', n=3, deckel=False)
    for g, l in enumerate(bir):
        if l:
            li = Teil('lichterkette%d' % (g + 1), ursprung=(x, oben, l[len(l) // 4 if g else -len(l) // 4][2]), leben=[dict(art='licht', von=0.15, bis=1, periode=4.2, phase=g / 2), dict(art='schein', groesse=34, staerke=0.13)])
            for q in l:
                li.kugel(q, 0.62, ['LiGelb', 'LiRosa', 'LiBlau', 'LiGruen'][(l.index(q) * 2 + g) % 4], segs=7, ringe=4, skala=(1, 1.25, 1))


# ================================================================== Wände: Wandbilder, Uhr, Drachen, Borde
def waende_deko(z):
    B, T, H = z.B, z.T, z.H
    wand = {t.name[5:]: t for t in Teil.alle if t.name.startswith('wand_')}
    rnd = random.Random(33)
    # ---- Ausblick vor dem Fenster (nur fürs Spiel; Renderbilder haben ihre eigene Landschaft)
    fx0, fx1, fy0, fy1 = z.fenster
    a = Teil('ausblick', ursprung=((fx0 + fx1) / 2, fy0, -12), eltern='wand_n')
    A = lambda tt: (lambda pts, mat: flaeche(a, [(x, y, tt) for x, y in pts], mat, (0, 0, 1)))
    xa, xb, ya, yb = fx0 - 26, fx1 + 26, fy0 - 22, fy1 + 24
    A(-14)([(xa, ya), (xb, ya), (xb, yb), (xa, yb)], 'AusHimmel')
    for cx, cy, r in ((0.2, 0.72, 5), (0.27, 0.75, 7), (0.35, 0.72, 5), (0.7, 0.82, 4), (0.76, 0.84, 6), (0.83, 0.82, 4)):
        A(-13.6 + r * 0.02)(kreis2(xa + (xb - xa) * cx, ya + (yb - ya) * cy, r, 16, sx=1.35), 'AusWolke')
    for k, (mat, h0, amp) in enumerate((('AusGruen1', 0.42, 5), ('AusGruen2', 0.30, 4))):
        A(-13 + k * 0.5)([(xa, ya)] + [(xb, ya)] + [(xb - (xb - xa) * i / 24, ya + (yb - ya) * h0 + amp * math.sin(i * 0.5 + k * 2)) for i in range(25)], mat)
    for k in range(7):
        x = xa + 8 + k * (xb - xa) / 7
        A(-12.2 + k * 0.02)(kreis2(x, ya + (yb - ya) * (0.42 + 0.05 * (k % 3)), 5 + k % 3, 14), 'AusGruen2' if k % 2 else 'Laub1')
    # ---- Wandbild auf West- und Südwand: Hügel, Wolken, Heißluftballons
    for w, L, stellen in (('w', T, [(8, z.finde('regal')['z'] and T - z.finde('regal')['z'] - z.finde('regal')['t'] / 2 - 20 if z.finde('regal') else T - 8)]), ('s', B, [(8, B - 8)])):
        t = wand[w]
        for u0, u1 in stellen:
            if u1 - u0 < 30:
                continue
            for k, (mat, h0, amp, fr) in enumerate((('WandHuegel1', 27, 7, 0.035), ('WandHuegel2', 18, 5, 0.05), ('WandHuegel3', 10.5, 3, 0.07))):
                abb, nrm = wand_abb(z, w, 0.05 + 0.05 * k)
                n = int((u1 - u0) / 7)
                pts = [(u0 + (u1 - u0) * i / n, h0 + amp * math.sin((u0 + (u1 - u0) * i / n) * fr + k * 1.7)) for i in range(n + 1)]
                for (p, q), (r, s) in zip(pts, pts[1:]):
                    flaeche(t, [abb(p, 4.02), abb(r, 4.02), abb(r, s), abb(p, q)], mat, nrm)
            abb, nrm = wand_abb(z, w, 0.22)
            for k in range(int((u1 - u0) / 13)):         # gemalte Bäume
                u = u0 + 7 + k * 13 + rnd.uniform(-3, 3)
                v = 11 + (k * 7) % 9
                flaeche(t, [abb(u - 0.4, v - 4), abb(u + 0.4, v - 4), abb(u + 0.4, v + 1), abb(u - 0.4, v + 1)], 'KlotzNatur', nrm)
                if k % 2:
                    flaeche(t, [abb(*p) for p in kreis2(u, v + 3.4, 3.0, 14)], 'WandHuegel1' if k % 4 == 1 else 'WandGelb', nrm)
                else:
                    flaeche(t, [abb(u - 2.6, v), abb(u + 2.6, v), abb(u, v + 8)], 'WandHuegel1', nrm)
            for k in range(max(1, int((u1 - u0) / 62))):  # Wolken und Heißluftballons
                u = u0 + 26 + k * 62
                frei_ = [v for v in (46, 58) if u + 30 < u1]
                abb2, _ = wand_abb(z, w, 0.12)
                for du, dv, r in ((0, 0, 3.6), (4.6, 1.4, 4.6), (9.4, 0, 3.4)):
                    flaeche(t, [abb2(*p) for p in kreis2(u + du, 47 + (k % 2) * 6 + dv, r, 16, sx=1.2)], 'WandWolke', nrm)
                    abb2, _ = wand_abb(z, w, 0.14 + 0.01 * r)
                heissluftballon(t, z, w, u + 28, 50 + (k * 11) % 13, 6.2, k)
    # ---- Schmetterlinge aus Papier und ein Wandbord an der gelben Ostwand
    bett = z.finde('hochbett')
    t = wand['o']
    zb = bett['z'] + bett['t'] / 2 if bett else 60
    for k in range(9):
        u, v = zb + 24 + k * 6.4, 92 + 9 * math.sin(k * 0.8) - k * 1.2
        abb, nrm = wand_abb(z, 'o', 0.1)
        g = 1.3 + (k % 3) * 0.35
        r = rnd.uniform(-0.5, 0.5)
        for s in (-1, 1):
            for pts in ([(0, 0.2), (1.6, 1.9), (2.4, 0.7), (1.0, -0.1)], [(0, 0), (1.1, -0.2), (1.7, -1.3), (0.6, -1.4)]):
                vs = []
                for a, b in pts:
                    q = abb(u + (a * s * math.cos(r) - b * math.sin(r)) * g, v + (a * s * math.sin(r) + b * math.cos(r)) * g) + V(nrm) * (a * 0.55 * g)
                    vs.append(t.bm.verts.new(q))
                t.face(vs, 'Wimpel%d' % (k % 4 + 1))
    ub = zb + 128 if zb + 158 < T else T - 40
    bord(z, t, B, ub)
    # ---- Kuckucksuhr ohne Kuckuck an der Nordwand, zwischen den Zeichnungen
    x = (z.tuer[1] + 14 + B - 10) / 2 - 1 if z.tuer else B * 0.7
    y = 80
    t = wand['n']
    r = 7.2
    dach = [(-7.5, -6.5), (7.5, -6.5), (7.5, 3.5), (0, 10.5), (-7.5, 3.5)]
    prisma(t, dach, lambda a, b, d: V((x + a, y + b, d)), 0.05, 2.2, 'KlotzBlau')
    for s in (-1, 1):
        prisma(t, [(0, 10.2), (s * 9.6, 1.6), (s * 9.6, 3.2), (0, 11.9)], lambda a, b, d: V((x + a, y + b, d)), 0.05, 3.2, 'KlotzRot')
    t.dreh(0, 0, [(0, 0), (5.6, 0), (5.6, 0.35), (5.1, 0.4), (0, 0.4)], 'SpGelb', segs=24, achse=((x, y - 0.6, 2.2), (0, 0, 1)), mats=['SpGelb', 'SpGelb', 'SpGelb', 'BlWeiss'])
    for k in range(12):
        a = k * PI / 6
        t.kugel((x + math.sin(a) * 4.2, y - 0.6 + math.cos(a) * 4.2, 2.62), 0.42 if k % 3 == 0 else 0.26, 'SpRot' if k % 3 == 0 else 'SpBlau', segs=6, ringe=4, skala=(1, 1, 0.4))
    for name, laenge, br, zt, tempo, a0 in (('stunden', 2.6, 0.32, 2.85, -0.012, 0.9), ('minuten', 4.0, 0.22, 3.1, -0.14, 3.9)):
        q = t if tempo > -0.1 else Teil('uhr_' + name, ursprung=(x, y - 0.6, zt), leben=dict(art='dreh', achse=(0, 0, 1), tempo=tempo))
        c, s = math.sin(a0), math.cos(a0)
        prisma(q, [(-br, -0.6), (br, -0.6), (br * 0.5, laenge), (-br * 0.5, laenge)], lambda a, b, d: V((x + a * s + b * c, y - 0.6 - a * c + b * s, d)), zt, zt + 0.18, 'SpSchwarz')
    p = Teil('uhr_pendel', ursprung=(x, y - 5.5, 1.4), leben=dict(art='pendel', achse=(0, 0, 1), winkel=13, periode=1.9))
    p.zylinder((x, y - 5.5, 1.4), (x, y - 15.5, 1.4), 0.16, 'Messing', segs=5)
    p.dreh(0, 0, [(0, -0.3), (1.7, -0.3), (1.7, 0.3), (0, 0.3)], 'Messing', segs=16, achse=((x, y - 16, 1.4), (0, 0, 1)))
    # ---- Drachen an der Südwand, der Schwanz schwingt
    t = wand['s']
    abb, nrm = wand_abb(z, 's', 0.8)
    u, v = B * 0.17, 88
    ecken = [(0, 13), (8.5, 3), (0, -12), (-8.5, 3)]
    for k, mt in enumerate(('SpRot', 'SpGelb', 'SpBlau', 'SpGruen')):
        (a0, b0), (a1, b1) = ecken[k], ecken[(k + 1) % 4]
        vs = [t.bm.verts.new(q) for q in (abb(u + a0, v + b0), abb(u + a1, v + b1), abb(u, v + 3) + V(nrm) * 1.6)]
        f = t.face(vs, mt)
        f.normal_update()
        if f.normal.dot(V(nrm)) < 0:
            f.normal_flip()
    s0 = abb(u, v - 12)
    s = Teil('drachenschwanz', ursprung=s0, leben=dict(art='pendel', achse=(0, 0, 1), winkel=7, periode=3.8))
    pts = [abb(u + 2.6 * math.sin(k * 0.9), v - 12 - k * 3.4) for k in range(9)]
    s.rohr(pts, 0.14, 'Seil', n=4)
    for k in range(1, 9):
        for sg in (-1, 1):
            s.face([s.bm.verts.new(V(q)) for q in (pts[k], pts[k] + V((sg * 1.9, 1.0, 0)), pts[k] + V((sg * 1.9, -1.0, 0)))], 'Wimpel%d' % (k % 4 + 1))
    # ---- Leuchtsterne über dem Hochbett: zwei Gruppen glimmen im Wechsel
    if bett:
        li = Teil('leuchtsterne', ursprung=(B - 0.3, 98, bett['z']), leben=dict(art='licht', von=0.12, bis=1, periode=6.5))
        abb, nrm = wand_abb(z, 'o', 0.16)
        for k in range(22):
            uu, vv = bett['z'] - bett['t'] / 2 + 6 + (k * 37 % 92), bett['h'] + 42 + (k * 23 % 27)
            flaeche(li, [abb(*p) for p in stern2(uu, vv, 1.0 + (k % 3) * 0.55, 5, 0.45, k * 0.7)], 'LiStern', nrm)
    # ---- Wachsmalkritzeleien, wo sie nicht hingehören: unten an der Nordwand
    t = wand['n']
    abb, nrm = wand_abb(z, 'n', 0.08)
    x = B - 118
    strich(t, [(x + k * 0.5, 11 + math.sin(k * 0.9) * (2.5 + math.sin(k * 0.23) * 1.6)) for k in range(46)], 0.35, abb, 'SpRot', nrm)
    abb, nrm = wand_abb(z, 'n', 0.11)
    strich(t, [(x + 34 + math.cos(k * 0.5) * (0.6 + k * 0.1), 12 + math.sin(k * 0.5) * (0.6 + k * 0.1)) for k in range(50)], 0.35, abb, 'SpBlau', nrm)
    for k in range(5):
        a = k * 2 * PI / 5
        strich(t, [(x - 9 + math.cos(a + b) * 2.6 * math.sin(b * 1.7), 13 + math.sin(a + b) * 2.6 * math.sin(b * 1.7)) for b in [q * 0.2 for q in range(10)]], 0.3, abb, 'SpOrange', nrm)


def heissluftballon(t, z, w, u, v, r, k):
    abb, nrm = wand_abb(z, w, 0.26)
    farben = [('SpRot', 'WandWolke'), ('SpBlau', 'WandGelb'), ('SpOrange', 'HausMint'), ('SpLila', 'HausRosa')][k % 4]
    def halb(y):
        return math.sqrt(max(0, 1 - y * y)) if y > -0.35 else 0.937 * (1 + (y + 0.35) * 0.75)
    ys = [1, 0.92, 0.7, 0.4, 0, -0.35, -0.8, -1.25]
    for i in range(5):
        a0, a1 = -1 + i * 0.4, -1 + (i + 1) * 0.4
        for ya, yb in zip(ys, ys[1:]):
            pts = [abb(u + a0 * halb(ya) * r, v + ya * r), abb(u + a1 * halb(ya) * r, v + ya * r), abb(u + a1 * halb(yb) * r, v + yb * r), abb(u + a0 * halb(yb) * r, v + yb * r)]
            if (pts[0] - pts[1]).length < 0.02:
                pts = pts[1:]
            flaeche(t, pts, farben[i % 2], nrm)
    flaeche(t, [abb(u - 1.4, v - r * 1.75), abb(u + 1.4, v - r * 1.75), abb(u + 1.1, v - r * 2.1), abb(u - 1.1, v - r * 2.1)], 'KlotzNatur', nrm)
    for s in (-1, 1):
        strich(t, [(u + s * 1.9, v - r * 1.25), (u + s * 1.2, v - r * 1.75)], 0.2, abb, 'KlotzNatur', nrm)


def bord(z, t, B, u):
    """Wandbord an der Ostwand: Bücher, Pokal, Sparpilz, kleine Pflanze."""
    y = 62
    if not all(z.frei(B - 5, u + k * 8, y, y + 20, r=5) for k in (-3, -1, 1, 3)):
        return
    t.klotz(B - 4, u, 4, 26, y, y + 1.2, 'BettHolz', r=0.5, fo=0.2, n=2, m=1)
    for s in (-1, 1):
        t.klotz(B - 2, u + s * 20, 2, 0.5, y - 4, y, 'BettHolz', r=0.2, n=1)
    q = u - 23
    rnd = random.Random(3)
    for k in range(9):
        d, h = rnd.uniform(0.7, 1.2), rnd.uniform(9, 13)
        t.klotz(B - 3.6, q + d, 3.0, d - 0.04, y + 1.2, y + 1.2 + h, 'Buch%d' % (k % 8 + 1), r=0.1, n=0)
        q += 2 * d
    t.dreh(B - 4, u + 4, [(0, y + 1.2), (1.9, y + 1.2), (1.9, y + 2.4), (0.5, y + 2.8), (0.4, y + 4.4), (1.7, y + 6), (2.2, y + 9), (2.0, y + 9), (0, y + 6)], 'Gold', segs=16)
    topf(t, B - 4, y + 1.2, u + 13, 2.6, 4, 'TopfGelb', 14)
    for k in range(16):
        a = k * 2.4
        blatt(t, (B - 4, y + 4.8, u + 13), (math.cos(a) - 0.3, 0.6 + (k % 4) * 0.4, math.sin(a)), 5.5, 1.3, 'Gr3', 'Gr2', 0.6, 3, spitz=0.6)
    noppenstein(t, B - 4, y + 1.2, u + 21, 2, 2, 'SpBlau', 0.2)
    noppenstein(t, B - 4, y + 3.1, u + 21, 2, 2, 'SpGelb', 0.5)


# ================================================================== In der Luft
def luftraum(z):
    B, T, H = z.B, z.T, z.H
    bett = z.finde('hochbett')
    # ---- Mobile über dem Kopfende des Hochbetts
    if bett:
        for (dx, dz, r) in ((13, -28, 8.0), (12, -30, 7.0), (14, 0, 7.0)):
            x, zz = bett['x'] + dx, bett['z'] + dz
            if all(z.frei(x + a, zz + b, H - 40, H, r=r) for a in (-3, 3) for b in (-3, 3)) and x + r + 2 < B:
                m = Teil('mobile', ursprung=(x, H, zz), leben=[dict(art='dreh', tempo=0.35)])
                yr = H - 16
                m.zylinder((x, H, zz), (x, yr + 5, zz), 0.1, 'Seil', segs=4)
                m.rohr([(x + math.cos(k * PI / 10) * r, yr, zz + math.sin(k * PI / 10) * r) for k in range(21)], 0.35, 'KlotzNatur', n=6, deckel=False)
                for k in range(6):
                    a = k * PI / 3
                    e = V((x + math.cos(a) * r, yr, zz + math.sin(a) * r))
                    m.zylinder(e, (x, yr + 5, zz), 0.07, 'Seil', segs=3)
                    c = e - V((0, 6 + 3 * (k % 3), 0))
                    m.zylinder(e, c, 0.06, 'Seil', segs=3)
                    q = V((-math.sin(a), 0, math.cos(a)))
                    n_ = V((math.cos(a), 0, math.sin(a)))
                    ab = lambda u, v, w: c + q * u + V((0, v, 0)) + n_ * w
                    if k % 3 == 0:
                        prisma(m, stern2(0, -2, 2.2, 5, 0.52, PI / 2), ab, -0.4, 0.4, 'LiMond' if k else 'SpGelb')
                    elif k % 3 == 1:
                        for u, v, rr in ((-1.4, -2.0, 1.1), (0.1, -1.6, 1.5), (1.6, -2.1, 1.0)):
                            m.kugel(ab(u, v, 0), rr, 'BlWeiss', segs=7, ringe=5)
                    else:
                        mond = [(math.cos(w) * 2.1, -2 + math.sin(w) * 2.1) for w in [0.9 + j * 4.5 / 9 for j in range(10)]] + [(0.75 + math.cos(w) * 1.55, -2 + math.sin(w) * 1.6) for w in [5.0 - j * 3.8 / 8 for j in range(9)]]
                        prisma(m, mond, ab, -0.35, 0.35, 'LiMond')
                break
    # ---- Doppeldecker an der Schnur, kreist unter der Decke
    x, zz, r = B * 0.60, T * 0.40, 24
    y = H - 34
    if all(z.frei(x + math.cos(a) * r, zz + math.sin(a) * r, y - 5, y + 5, r=8) for a in [k * PI / 6 for k in range(12)]):
        f = Teil('doppeldecker', ursprung=(x, H, zz), leben=dict(art='dreh', tempo=0.55))
        f.rohr([(x, H, zz), (x + r * 0.55, H - 17, zz), (x + r - 0.8, y + 4.2, zz)], 0.08, 'Seil', n=3, deckel=False)
        f.kugel((x, H - 0.4, zz), 0.8, 'Messing', segs=8, ringe=5)
        setze(f, (x + r, y, zz), -PI / 2, lambda: doppeldecker(f))
        p = Teil('propeller', ursprung=(x + r, y, zz - 6.6), eltern='doppeldecker', leben=dict(art='dreh', achse=(0, 0, 1), tempo=16))
        for s in (-1, 1):
            vs = p.klotz(x + r + s * 1.6, zz - 6.6, 1.6, 0.12, y - 0.32, y + 0.32, 'KlotzNatur', r=0.05, n=0)
        p.kugel((x + r, y, zz - 6.8), 0.5, 'SpGelb', segs=8, ringe=5)
    else:
        print('    Deko: kein Luftraum für den Doppeldecker')
    # ---- Papierflieger segelt große Schleifen
    weg = []
    for k in range(18):
        a = 2 * PI * k / 18
        weg.append([round(B * 0.42 + math.cos(a) * B * 0.27, 1), round(82 + 7 * math.sin(2 * a + 0.5), 1), round(T * 0.62 + math.sin(a) * T * 0.27, 1)])
    if all(z.frei(a, c, b - 6, b + 6, r=5) for a, b, c in weg):
        p = Teil('segelflieger', ursprung=weg[0], leben=dict(art='bahn', punkte=weg, tempo=26, neigen=True))
        papierflieger(p, weg[0][0], weg[0][1] - 1, weg[0][2], 0, gr=1.2)
    # ---- Schmetterling zwischen Fenster, Tulpen und Monstera
    st = z.finde('schreibtisch')
    if st:
        weg = []
        for k in range(14):
            a = 2 * PI * k / 14
            weg.append([round(st['x'] - 12 + math.cos(a) * 34, 1), round(st['h'] + 27 + 5 * math.sin(3 * a), 1), round(20 + math.sin(a) * 7 + 2 * math.sin(2 * a), 1)])
        s = Teil('schmetterling', ursprung=weg[0], leben=dict(art='bahn', punkte=weg, tempo=11))
        o = V(weg[0])
        s.zylinder(o + V((-1.1, 0, 0)), o + V((1.0, 0, 0)), 0.17, 'SpSchwarz', segs=6, rund=0.08)
        for sg in (-1, 1):
            s.rohr([o + V((0.9, 0.1, 0)), o + V((1.7, 0.6, sg * 0.5))], 0.04, 'SpSchwarz', n=3)
            w = Teil('schmetterling_fluegel%d' % (sg > 0), ursprung=o, eltern='schmetterling', leben=dict(art='pendel', achse=(1, 0, 0), winkel=sg * 48, periode=0.42))
            for pts, mt in (([(0.5, 0), (1.5, 1.5), (1.1, 2.6), (0.1, 2.3), (-0.2, 0.2)], 'FluegelA'), ([(-0.1, 0.1), (-0.1, 1.9), (-1.0, 2.2), (-1.6, 1.3), (-0.7, 0)], 'FluegelB')):
                w.face([w.bm.verts.new(o + V((a, 0.05, sg * b))) for a, b in pts], mt)
            w.face([w.bm.verts.new(o + V((a, 0.09, sg * b))) for a, b in ((0.9, 1.6), (0.9, 2.1), (0.5, 2.0), (0.4, 1.6))], 'BlWeiss')
    # ---- Staub im Sonnenlicht
    fx0, fx1, fy0, fy1 = z.fenster
    knoten('sonnenstaub', ((fx0 + fx1) / 2 - 10, 42, 62), dict(art='teilchen', sorte='staub', menge=1.2, weit=34))


def doppeldecker(t):
    """Roter Holz-Doppeldecker, 13 lang, Nase +x."""
    t.weich(t.dreh(0, 0, [(0, 0), (0.5, 0.1), (1.0, 4), (1.5, 8), (1.45, 11.4), (1.1, 12.2), (0, 12.3)], 'SpRot', segs=12, achse=((-6.0, 0, 0), (1, 0, 0))))
    for v, L in ((-0.9, 7.4), (2.9, 8.2)):
        t.klotz(2.4, 0, 1.5, L, v, v + 0.32, 'SpGelb', r=1.2, fo=0.12, n=3, m=1)
        for s in (-1, 1):
            t.klotz(2.4, s * (L - 1.4), 1.54, 0.8, v - 0.02, v + 0.36, 'SpWeiss', r=0.2, n=1)
    for s in (-1, 1):
        for u in (1.5, 3.4):
            t.zylinder((u, -0.7, s * 5), (u, 3.0, s * 5.4), 0.13, 'KlotzNatur', segs=5)
            t.zylinder((u, 0.8, s * 0.8), (u, 3.0, s * 1.6), 0.13, 'KlotzNatur', segs=5)
        t.zylinder((3.2, -0.8, s * 0.9), (3.4, -2.6, s * 1.8), 0.16, 'KlotzNatur', segs=5)
        t.dreh(0, 0, [(0, 0), (0.95, 0), (0.95, 0.45), (0, 0.5)], 'SpSchwarz', segs=12, achse=((3.4, -2.6, s * 1.6), (0, 0, s)))
    t.klotz(-5.2, 0, 0.9, 2.8, 0.3, 0.55, 'SpGelb', r=0.7, n=2)
    prisma(t, [(-6.2, 0.3), (-4.3, 0.3), (-5.2, 2.6), (-6.2, 2.7)], lambda a, b, c: V((a, b, c)), -0.13, 0.13, 'SpGelb')
    kegel(t, -0.6, 0.6, 0, 'SpBlau', 0.9)


def verdecktes_weg(z):
    """Entfernt Flächen, die niemand sehen kann (Klotz auf Klotz, Unterseiten auf dem Boden, Kugeln in der Kiste):
    von jeder Probestelle müssen alle Strahlen der Halbkugel nach kurzem Weg auf etwas Undurchsichtiges treffen."""
    from mathutils.bvhtree import BVHTree
    klar = {n for n, m in MAT.items() if m.get('a') is not None}
    def sammle(teile):
        vs, ps = [], []
        for t in teile:
            t.bm.verts.index_update()
            o = len(vs)
            vs += [v.co.copy() for v in t.bm.verts]
            ps += [[o + v.index for v in f.verts] for f in t.bm.faces if t.mats[f.material_index] not in klar]
        return BVHTree.FromPolygons(vs, ps) if ps else None
    zimmer = [t for t in Teil.alle if t.sammlung == 'zimmer']
    ruhend = [t for t in zimmer if not t.leben and not (t.eltern and t.eltern != 'wand_n')]
    fest = sammle(ruhend)
    winkel = [(0, 0)] + [(0.6, k * PI / 4) for k in range(8)] + [(1.05, k * PI / 5 + 0.2) for k in range(10)] + [(1.42, k * PI / 7) for k in range(14)]
    weg = 0
    for t in zimmer:
        baum = fest if t in ruhend else sammle([t])
        if not baum:
            continue
        raus = []
        for f in t.bm.faces:
            mat = MAT[t.mats[f.material_index]]
            if mat.get('d') or mat.get('a') is not None or max(e.calc_length() for e in f.edges) > 9:
                continue
            f.normal_update()
            n = f.normal
            if n.length < 0.5:
                continue
            u = n.cross(V((0, 1, 0)) if abs(n.y) < 0.9 else V((1, 0, 0))).normalized()
            w = n.cross(u)
            m = f.calc_center_median()
            sicht = False
            for p in [m] + [m + (v.co - m) * 0.93 for v in f.verts]:
                o = p + n * 0.004
                for a, b in winkel:
                    d = n * math.cos(a) + (u * math.cos(b) + w * math.sin(b)) * math.sin(a)
                    if baum.ray_cast(o, d, 4.5)[0] is None:
                        sicht = True
                        break
                if sicht:
                    break
            if not sicht:
                raus.append(f)
        weg += sum(len(f.verts) - 2 for f in raus)
        if raus:
            bmesh.ops.delete(t.bm, geom=raus, context='FACES')
    print(f'    Verdeckte Dreiecke entfernt: {weg}')


def leben_und_deko(z):
    """Alles, was das Zimmer verziert und belebt. Reihenfolge: erst Großes mit festem Platz, dann Kleines in die Lücken."""
    stadt_deko(z)
    stadion_deko(z)
    suedwand(z)
    wichteltuer(z)
    hoehle(z)
    pflanzen(z)
    schreibtisch_deko(z)
    regal_deko(z)
    spieltisch_deko(z)
    bodenspielzeug(z)
    mauseloch(z)
    waende_deko(z)
    luftraum(z)
    verdecktes_weg(z)
    print('    Entdeckungen: ' + '; '.join(f'{n} ({x}, {y}, {q})' for n, x, y, q in getattr(z, 'funde', [])))


_sichtbar_raum = sichtbar


def sichtbar(objs, namen_aus):
    _sichtbar_raum(objs, namen_aus)
    if 'ausblick' in objs:            # die Renderbilder haben eine eigene Landschaft; das Schild würde dort die Sonne verdecken
        objs['ausblick'].hide_render = True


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


def stadt_blick(z):
    """Blick aus dem Hafen über die Teppichstadt: Leuchtturm, Startbogen, Tribüne, dahinter Schreibtisch und Fenster."""
    S = getattr(z, 'stadt', None)
    if not S:
        return None
    p, f, r = S['bei'](0)
    return tuple(p - f * 55 + r * 23 + V((0, 14, 0))), tuple(p + f * 32 + r * 8 + V((0, 2.5, 0)))


def auto_kamera(z):
    rb = stadt_blick(z) or rutschen_blick(z)
    if rb:
        return rb[0]
    return (z.B / 2, 2.0, z.T / 2)


def ansichten(z, info):
    B, T, H = z.B, z.T, z.H
    out = {}
    out['ueberblick'] = dict(pos=(B * 1.0, H * 3.7, T * 1.5), ziel=(B * 0.48, 5, T * 0.45), linse=30,
                             aus={'wand_s', 'wand_o', 'decke'}, raum=0.4)
    rb = stadt_blick(z) or rutschen_blick(z)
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
