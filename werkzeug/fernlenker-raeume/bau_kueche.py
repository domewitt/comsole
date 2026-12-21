# -*- coding: utf-8 -*-
"""
Fernlenker 3.0 – Küche. Wird von raum.py in dessen Namensraum ausgeführt (exec), bevor gebaut wird.

Morgensonne durchs Fenster über der Spüle, warmweiße Bodenfliesen mit grauen Fugen, Fliesenspiegel in Mint,
weiße Unterschränke mit Eichenplatten, mintfarbener French-Door-Kühlschrank mit offenen Türen,
salbeigrüne Kücheninsel, Esstisch mit Frühstück. Alle Lagen und Maße kommen aus den Zimmerdaten.
"""

# ================================================================== Materialien
MAT.update({
    'Fliesen':     dict(f='#f1ebe1', r=0.28, k=0.35, mu='fliesen', f2='#b2a796'),
    'KWand':       dict(f='#f3dca8', r=0.9),
    'KWandEss':    dict(f='#e9bf95', r=0.9),
    'Spiegel':     dict(f='#a8d5c8', r=0.2, k=0.6, mu='metro', f2='#f4f0e6'),
    'Front':       dict(f='#f7f1e4', r=0.32, k=0.35),
    'Schrank':     dict(f='#86a8c4', r=0.35, k=0.35),
    'Tuch':        dict(f='#f4efe4', r=0.85, s=0.6, d=True),
    'TuchBlau':    dict(f='#3f88c5', r=0.85, s=0.6, d=True),
    'Matte':       dict(f='#c75b3f', r=0.95, s=1.0, mu='streifen', f2='#f2c14e'),
    'MatteRand':   dict(f='#7d3a2c', r=0.95, s=1.0),
    'Korpus':      dict(f='#ece6da', r=0.5),
    'Sockel':      dict(f='#6f665c', r=0.6),
    'Insel':       dict(f='#86ad97', r=0.35, k=0.35),
    'Platte':      dict(f='#c99a62', r=0.36, k=0.45, mu='holz', f2='#a87842'),
    'Edelstahl':   dict(f='#c8ccd1', r=0.22, m=1.0, d=True),
    'Chrom':       dict(f='#eceef0', r=0.08, m=1.0),
    'Griff':       dict(f='#3b3a3f', r=0.3, k=0.4),
    'Ceran':       dict(f='#141417', r=0.06, k=1.0),
    'Kochzone':    dict(f='#55565c', r=0.25),
    'Ofenglas':    dict(f='#1c1714', r=0.05, k=1.0, e=('#ffb066', 0.3)),
    'Kuehlschrank': dict(f='#bfe4d9', r=0.25, k=0.7),
    'KuehlInnen':  dict(f='#f6f9f8', r=0.35, k=0.2),
    'Kuehllicht':  dict(f='#ffffff', r=0.5, e=('#eef8ff', 8.0)),
    'GlasBoden':   dict(f='#dff3f6', r=0.04, a=0.22, k=0.0),
    'Dichtung':    dict(f='#d9dedd', r=0.6),
    'Topf1':       dict(f='#d9553a', r=0.22, k=0.8),
    'Topf2':       dict(f='#2f6f8f', r=0.22, k=0.8),
    'Suppe':       dict(f='#e8902f', r=0.15, k=0.8),
    'Kaffee':      dict(f='#3b2014', r=0.05, k=1.0),
    'GlasKanne':   dict(f='#e8f2f2', r=0.04, a=0.25, d=True),
    'Gingham':     dict(f='#d9534f', r=0.8, s=0.6, mu='karo', f2='#fbf3e6', d=True),
    'Basilikum':   dict(f='#4f9a3c', r=0.45, k=0.3, d=True),
    'Schnittlauch': dict(f='#3f7f2f', r=0.5),
    'Bluete':      dict(f='#b77bd1', r=0.8),
    'Milch':       dict(f='#fbfbf7', r=0.2, k=0.6),
    'Joghurt':     dict(f='#f29bb0', r=0.3, k=0.5),
    'Deckel':      dict(f='#e6e8ea', r=0.15, m=1.0),
    'Butter':      dict(f='#f7e08a', r=0.4, k=0.3),
    'Kaese':       dict(f='#f2c14e', r=0.5),
    'Karotte':     dict(f='#ef7f2a', r=0.5),
    'Salat':       dict(f='#86c45a', r=0.5, d=True),
    'Tomate':      dict(f='#e0402c', r=0.25, k=0.6),
    'Saft':        dict(f='#f5a623', r=0.1, k=0.8),
    'Ei':          dict(f='#f2dfc2', r=0.5),
    'Eierkarton':  dict(f='#b9ad99', r=0.95),
    'Brot':        dict(f='#c98a46', r=0.8),
    'Krume':       dict(f='#f0dcb3', r=0.9),
    'Marmelade':   dict(f='#a3172d', r=0.1, k=0.8),
    'Kerze':       dict(f='#f7efdf', r=0.6, s=0.3),
    'Flamme':      dict(f='#ffd27a', r=0.5, e=('#ffb347', 25.0)),
    'Birne':       dict(f='#fff4dc', r=0.15, k=0.5),
    'Kork':        dict(f='#c79a62', r=0.9),
    'Magnet1':     dict(f='#e94f37', r=0.2, k=0.8), 'Magnet2': dict(f='#3f88c5', r=0.2, k=0.8),
    'Magnet3':     dict(f='#f6ae2d', r=0.2, k=0.8), 'Magnet4': dict(f='#44af69', r=0.2, k=0.8),
    'Wachs1':      dict(f='#f2c230', r=0.9), 'Wachs2': dict(f='#e2483a', r=0.9),
    'Wachs3':      dict(f='#4aa84f', r=0.9), 'Wachs4': dict(f='#4a8fd6', r=0.9),
    'Topflappen':  dict(f='#3f88c5', r=0.9, s=0.8, mu='karo', f2='#f4efe4'),
    'Besen':       dict(f='#d8b45a', r=0.9),
    'Napf':        dict(f='#e94f37', r=0.25, k=0.7),
    # Kiesbetten der Strecken (nur Vorschau): Reis, Zucker, Mehl, gestoßenes Eis
    'Reis':        dict(f='#f3ecdb', r=0.55, mu='koernig', f2='#e2d6bb'),
    'Zucker':      dict(f='#fbf9f4', r=0.25, k=0.6, mu='koernig', f2='#ece8df'),
    'Mehl':        dict(f='#f6f0e3', r=1.0, mu='koernig', f2='#ede4d1'),
    'Eis':         dict(f='#d6f0fb', r=0.08, k=1.0, mu='koernig', f2='#aee0f5'),
})
# Morgen statt Abend: hellerer Himmel und frisches Grün vor dem Fenster (nur Render)
MAT['Himmel'] = dict(f='#ffe9c4', r=1.0, e=('#fff0d2', 2.4))
MAT['Huegel'] = dict(f='#000000', r=1.0, e=('#b9cf8f', 1.2))
MAT['Baumferne'] = dict(f='#000000', r=1.0, e=('#8fb07a', 1.0))
MAT['Baumnah'] = dict(f='#000000', r=1.0, e=('#6f9466', 0.9))
MAT['Kies'] = MAT['Reis']

_muster_wohnzimmer = muster


def muster(m, b, sp):
    """Zusätzliche Muster der Küche (nur Render): Bodenfliesen, Metro-Fliesen an der Wand, Körner im Kiesbett."""
    art = sp['mu']
    if art not in ('fliesen', 'metro', 'koernig'):
        return _muster_wohnzimmer(m, b, sp)
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    tc = N.new('ShaderNodeTexCoord')
    c1, c2 = (*srgb(sp['f']), 1), (*srgb(sp.get('f2', sp['f'])), 1)
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Object'], sep.inputs['Vector'])
    if art in ('fliesen', 'metro'):
        cmb = N.new('ShaderNodeCombineXYZ')
        if art == 'fliesen':     # Boden: Blender x/y waagrecht
            L.new(sep.outputs['X'], cmb.inputs['X'])
            L.new(sep.outputs['Y'], cmb.inputs['Y'])
        else:                    # Wand: waagrecht x + y (eins ist je Wand konstant), senkrecht z
            ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'
            L.new(sep.outputs['X'], ad.inputs[0]); L.new(sep.outputs['Y'], ad.inputs[1])
            L.new(ad.outputs[0], cmb.inputs['X'])
            L.new(sep.outputs['Z'], cmb.inputs['Y'])
        br = N.new('ShaderNodeTexBrick')
        L.new(cmb.outputs['Vector'], br.inputs['Vector'])
        br.inputs['Scale'].default_value = 1.0
        if art == 'fliesen':    # 30 × 30 cm
            br.offset = 0.0
            br.inputs['Brick Width'].default_value = 15.0
            br.inputs['Row Height'].default_value = 15.0
            br.inputs['Mortar Size'].default_value = 0.22
        else:                   # Metro 15 × 7,5 cm
            br.offset = 0.5
            br.inputs['Brick Width'].default_value = 7.5
            br.inputs['Row Height'].default_value = 3.75
            br.inputs['Mortar Size'].default_value = 0.14
        br.inputs['Mortar Smooth'].default_value = 0.25
        br.inputs['Bias'].default_value = 0.0
        br.inputs['Color1'].default_value = c1
        br.inputs['Color2'].default_value = tuple(0.94 * a for a in c1[:3]) + (1,)
        br.inputs['Mortar'].default_value = c2
        aus = br.outputs['Color']
        # Fugen leicht vertieft
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.35; bu.inputs['Distance'].default_value = 0.08
        iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1.0
        L.new(br.outputs['Fac'], iv.inputs[1])
        L.new(iv.outputs[0], bu.inputs['Height'])
        L.new(bu.outputs['Normal'], b.inputs['Normal'])
        MUSTER_LINKS.append((m, bu.outputs['Normal'], 'Normal'))
    else:
        # Körner: Voronoi-Zellen als kleine Körnchen, dazu Farbspiel
        vo = N.new('ShaderNodeTexVoronoi')
        vo.feature = 'SMOOTH_F1' if hasattr(vo, 'feature') else vo.feature
        vo.inputs['Scale'].default_value = 2.6
        L.new(tc.outputs['Object'], vo.inputs['Vector'])
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.8; bu.inputs['Distance'].default_value = 0.25
        L.new(vo.outputs['Distance'], bu.inputs['Height'])
        L.new(bu.outputs['Normal'], b.inputs['Normal'])
        MUSTER_LINKS.append((m, bu.outputs['Normal'], 'Normal'))
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        L.new(vo.outputs['Distance'], mix.inputs['Factor'])
        mix.inputs['A'].default_value = c1; mix.inputs['B'].default_value = c2
        aus = mix.outputs['Result']
    L.new(aus, b.inputs['Base Color'])
    MUSTER_LINKS.append((m, aus, 'Base Color'))


# ================================================================== kleine Helfer
def wand_richtung(z, m):
    """Wie in raum.py, aber bei Gleichstand (Möbel in der Ecke) gewinnt die Wand entlang der langen Seite."""
    abst = [(m['z'] - m['t'] / 2, (0, -1)), (z.T - (m['z'] + m['t'] / 2), (0, 1)),
            (m['x'] - m['b'] / 2, (-1, 0)), (z.B - (m['x'] + m['b'] / 2), (1, 0))]
    mn = min(a for a, _ in abst)
    kand = [d for a, d in abst if a < mn + 1.0]
    lang_x = m['b'] >= m['t']
    kand.sort(key=lambda d: 0 if (abs(d[1]) > 0.5) == lang_x else 1)
    return kand[0]


WAND_VON = {(0, -1): 'n', (0, 1): 's', (-1, 0): 'w', (1, 0): 'o'}


def befahren(z, x0, x1, z0, z1, y, tol=0.6):
    """Fährt eine Strecke in Höhe y über das Rechteck?"""
    for px, pz, py, hbs in z.sp:
        if abs(py - y) < tol and x0 - hbs < px < x1 + hbs and z0 - hbs < pz < z1 + hbs:
            return True
    return False


def frei_platz(z, kandidaten, y0, y1, r, innen=None):
    """Erster Kandidat (x, z), an dem nichts fährt; innen = (x0, x1, z0, z1) begrenzt die Fläche."""
    for x, zz in kandidaten:
        if innen and not (innen[0] + r <= x <= innen[1] - r and innen[2] + r <= zz <= innen[3] - r):
            continue
        if z.frei(x, zz, y0, y1, r=r):
            return x, zz
    return None


def raster(x0, x1, z0, z1, schritt=1.5):
    """Kandidaten in einem Rechteck, von der Mitte nach außen sortiert."""
    mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    pts = []
    x = x0
    while x <= x1 + 1e-6:
        zz = z0
        while zz <= z1 + 1e-6:
            pts.append((x, zz))
            zz += schritt
        x += schritt
    pts.sort(key=lambda p: (p[0] - mx) ** 2 + (p[1] - mz) ** 2)
    return pts


def griff(t, R, u, y, w, laenge, waagrecht=True, mat='Messing', abstand=1.5):
    """Stangengriff vor einer Front (Front liegt bei w, Griff steht nach -w ab)."""
    l2 = laenge / 2
    if waagrecht:
        a, b = R.p(u - l2, y, w - abstand), R.p(u + l2, y, w - abstand)
        fuesse = [(R.p(u - l2 + 0.7, y, w), R.p(u - l2 + 0.7, y, w - abstand)),
                  (R.p(u + l2 - 0.7, y, w), R.p(u + l2 - 0.7, y, w - abstand))]
    else:
        a, b = R.p(u, y - l2, w - abstand), R.p(u, y + l2, w - abstand)
        fuesse = [(R.p(u, y - l2 + 0.7, w), R.p(u, y - l2 + 0.7, w - abstand)),
                  (R.p(u, y + l2 - 0.7, w), R.p(u, y + l2 - 0.7, w - abstand))]
    t.zylinder(a, b, 0.38, mat, segs=8, rund=0.18)
    for p, q in fuesse:
        t.zylinder(p, q, 0.28, mat, segs=6)


def knopf(t, R, u, y, w, mat='Messing'):
    p = R.p(u, y, w)
    d = V((-R.d[0], 0, -R.d[1]))
    t.dreh(0, 0, [(0, 0), (0.35, 0), (0.35, 0.6), (0.75, 0.9), (0.7, 1.3), (0, 1.35)], mat, segs=10, achse=(p, d))


def fronten(t, R, plan, y0, y1, mat='Front', griffmat='Messing', u_start=None):
    """Fronten entlang der Vorderseite (w = -tiefe/2). plan: Liste (art, breite[, wert]).
    art: schub (wert = Anzahl), tuer (wert = Griffseite ±1), tuer2 (Doppeltür), spuelmaschine, ofen, leer."""
    hb, ht = R.breite / 2, R.tiefe / 2
    u = -hb if u_start is None else u_start
    w = -ht
    fd = 0.45
    for eintrag in plan:
        art, br = eintrag[0], eintrag[1]
        wert = eintrag[2] if len(eintrag) > 2 else None
        ua, ub = u + 0.25, u + br - 0.25
        um, hu = (ua + ub) / 2, (ub - ua) / 2
        def panel(uu, hh, ya, yb, mt=mat):
            R.klotz(t, uu, w - fd, hh, fd, ya, yb, mt, r=0.3, fo=0.28, fu=0.28, n=2, m=1)
        if art == 'schub':
            n = wert or 3
            hoehen = [1.0] * n
            if n >= 3:
                hoehen = [0.7] + [1.0] * (n - 1)
            ges = sum(hoehen)
            ya = y1
            for k, hh in enumerate(hoehen):
                yb, ya = ya, ya - (y1 - y0) * hh / ges
                panel(um, hu, ya + 0.25, yb - 0.25)
                griff(t, R, um, yb - 0.25 - min(2.4, (yb - ya) * 0.3), w - 2 * fd, min(9.0, hu * 1.1), True, griffmat)
        elif art == 'tuer':
            seite = wert or 1
            panel(um, hu, y0, y1)
            griff(t, R, um + seite * (hu - 2.0), y1 - 6.5, w - 2 * fd, 7.0, False, griffmat)
        elif art == 'tuer2':
            for s in (-1, 1):
                panel(um + s * hu / 2, hu / 2 - 0.15, y0, y1)
                griff(t, R, um + s * 2.0, y1 - 6.5, w - 2 * fd, 7.0, False, griffmat)
        elif art == 'spuelmaschine':
            panel(um, hu, y0, y1)
            griff(t, R, um, y1 - 2.2, w - 2 * fd, min(14.0, hu * 1.3), True, griffmat)
        elif art == 'ofen':
            # Bedienleiste mit Knebeln, darunter Backofentür mit Sichtfenster und Griffstange
            leiste = 5.5
            panel(um, hu, y1 - leiste, y1, 'Edelstahl')
            for k in range(4):
                uu = um - hu * 0.6 + k * hu * 0.4
                if k == 2:
                    continue
                p = R.p(uu, y1 - leiste / 2, w - 2 * fd)
                t.dreh(0, 0, [(0, 0), (1.0, 0), (1.0, 0.5), (0.85, 0.9), (0, 1.0)], 'Griff', segs=12,
                       achse=(p, V((-R.d[0], 0, -R.d[1]))))
            # Uhr in der Mitte (leuchtend, ohne Ziffern)
            p = R.p(um + hu * 0.2, y1 - leiste / 2, w - 2 * fd - 0.02)
            R.klotz(t, um + hu * 0.2, w - 2 * fd - 0.05, 2.2, 0.06, y1 - leiste / 2 - 0.9, y1 - leiste / 2 + 0.9, 'Gruen', n=0)
            panel(um, hu, y0, y1 - leiste - 0.3, 'Edelstahl')
            R.klotz(t, um, w - 2 * fd - 0.05, hu - 3.0, 0.08, y0 + 4.5, y1 - leiste - 6.5, 'Ofenglas', r=1.2, n=3)
            griff(t, R, um, y1 - leiste - 3.0, w - 2 * fd, hu * 1.5, True, 'Chrom', abstand=2.0)
        u += br


def platte_mit_loch(t, x0, x1, z0, z1, y0, y1, mat, loch=None, fo=0.15):
    """Arbeitsplatte als bis zu vier Stücke um ein rechteckiges Loch (lx0, lx1, lz0, lz1)."""
    def stueck(a0, a1, b0, b1):
        if a1 - a0 > 0.05 and b1 - b0 > 0.05:
            t.klotz((a0 + a1) / 2, (b0 + b1) / 2, (a1 - a0) / 2, (b1 - b0) / 2, y0, y1, mat,
                    r=0.25, fo=fo, fu=0.15, n=1, m=1)
    if not loch:
        stueck(x0, x1, z0, z1)
        return
    lx0, lx1, lz0, lz1 = loch
    stueck(x0, lx0, z0, z1)
    stueck(lx1, x1, z0, z1)
    stueck(lx0, lx1, z0, lz0)
    stueck(lx0, lx1, lz1, z1)


def deko_flaeche(t, o, n, u, pts, off, mat):
    """Flaches Vieleck vor einer senkrechten Fläche: o Ursprung, n Normale (nach außen), u waagrechte Richtung,
    pts 2D-Punkte (u, v) mit v nach oben, off Abstand vor der Fläche."""
    o, n, u = V(o), V(n).normalized(), V(u).normalized()
    v = V((0, 1, 0))
    vs = [t.bm.verts.new(o + n * off + u * a + v * b) for a, b in pts]
    f = t.face(vs, mat)
    f.normal_update()
    if f.normal.dot(n) < 0:
        f.normal_flip()
    return f


def rechts_von(n):
    """Waagrechte Richtung, die für jemanden, der auf eine Fläche mit Normale n schaut, nach rechts zeigt."""
    nb = S2B @ V(n)
    rb = (-nb).cross(V((0, 0, 1)))
    return (S2B.inverted() @ rb).normalized()


def kreis_pts(cu, cv, r, n=14, sx=1.0, sy=1.0, a0=0.0):
    return [(cu + math.cos(a0 + 2 * PI * k / n) * r * sx, cv + math.sin(a0 + 2 * PI * k / n) * r * sy) for k in range(n)]


# ================================================================== Hülle
def tuer_aus_stimmung(z):
    mt = re.search(r'Tür[^()]*\(x (\d+)\s*[–-]\s*(\d+)\)', z.d.get('stimmung', ''))
    if mt:
        return float(mt.group(1)), float(mt.group(2))
    return None


def kies_in_freiraum(z):
    """Kiesbetten (9 breit neben der Fahrbahn) zählen für frei() mit: dort kommt keine Deko hin."""
    for s in z.strecken:
        P = s['pk']
        N = len(P)
        if not s.get('kies'):
            continue
        dist = [0.0]
        for i in range(1, N):
            dist.append(dist[-1] + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
        L = dist[-1] + math.hypot(P[0][0] - P[-1][0], P[0][1] - P[-1][1])
        for i in range(N):
            for a, b, seite in s['kies']:
                if a <= dist[i] / L <= b:
                    p0, p1 = P[(i - 1) % N], P[(i + 1) % N]
                    fx, fz = p1[0] - p0[0], p1[1] - p0[1]
                    l = math.hypot(fx, fz) or 1
                    rx, rz = -fz / l, fx / l
                    q = seite * (s['breite'] / 2 + 1.2 + 4.5)
                    z.sp.append((P[i][0] + rx * q, P[i][1] + rz * q, P[i][2], 5.5))


def huelle(z):
    B, T, H = z.B, z.T, z.H
    d = 4.0
    kies_in_freiraum(z)
    boden = Teil('boden', kante=10)
    boden.quader(-d, B + d, -1.0, 0.0, -d, T + d, 'Fliesen')
    fb = z.finde('fensterbank')
    if fb and fb['z'] - fb['t'] / 2 < 20:
        fx0, fx1 = fb['x'] - fb['b'] / 2 + 4, fb['x'] + fb['b'] / 2 - 4
        fy0 = fb['h'] + 0.5
    else:
        fx0, fx1, fy0 = B * 0.3, B * 0.3 + 70, 52
    mt = re.search(r'bis h (\d+)', fb.get('details', '')) if fb else None
    fy1 = min(H - 12, float(mt.group(1)) if mt else fy0 + 60)
    td = tuer_aus_stimmung(z)
    if td:
        tuer = (td[0], td[1])
    else:
        tx = freie_wandstelle(z, 'n', 50, meiden=[(fx0 - 15, fx1 + 15)])
        tuer = (tx, tx + 46) if tx is not None else None
    tuer_h = 102
    oeff = {'n': [(fx0, fx1, fy0, fy1)] + ([(tuer[0], tuer[1], 0, tuer_h)] if tuer else []), 's': [], 'w': [], 'o': []}
    # Essplatz-Wand (dort, wo der Esstisch am nächsten an der Wand steht) in warmem Apricot
    wand_mat = {'n': 'KWand', 's': 'KWand', 'o': 'KWand', 'w': 'KWand'}
    et = z.finde('esstisch')
    if et:
        wand_mat[WAND_VON[wand_richtung(z, et)]] = 'KWandEss'
    waende = {}
    for w in ('n', 's', 'w', 'o'):
        t = Teil('wand_' + w, kante=30)
        waende[w] = t
        L = B if w in ('n', 's') else T
        def kasten(u0, u1, v0, v1, mt=wand_mat[w], tief=(0, d)):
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
    fenster_kueche(waende['n'], z, fx0, fx1, fy0, fy1, d)
    if tuer:
        tuer_bauen(waende['n'], z, tuer[0], tuer[1], tuer_h, d)
    fliesenspiegel(z, waende, (fx0, fx1, fy0, fy1))
    wanddeko(z, waende)
    decke = Teil('decke', kante=10)
    decke.quader(-d, B + d, H, H + d, -d, T + d, 'Decke')
    haengelampen(z, decke)
    return dict(fenster=(fx0, fx1, fy0, fy1), tuer=tuer, waende=waende)


def fenster_kueche(t, z, x0, x1, y0, y1, d):
    """Sprossenfenster über der Spüle, oben ein kurzer Volant im roten Vichy-Karo."""
    rb = 2.2
    t.quader(x0, x1, y0, y0 + rb, -d * 0.7, -d * 0.2, 'Leiste')
    t.quader(x0, x1, y1 - rb, y1, -d * 0.7, -d * 0.2, 'Leiste')
    t.quader(x0, x0 + rb, y0, y1, -d * 0.7, -d * 0.2, 'Leiste')
    t.quader(x1 - rb, x1, y0, y1, -d * 0.7, -d * 0.2, 'Leiste')
    felder = 2
    fbw = (x1 - x0) / felder
    xm = x0 + fbw
    t.quader(xm - 1.2, xm + 1.2, y0, y1, -d * 0.7, -d * 0.15, 'Leiste')
    kaempfer = y1 - (y1 - y0) * 0.3
    t.quader(x0, x1, kaempfer - 1.0, kaempfer + 1.0, -d * 0.7, -d * 0.15, 'Leiste')
    for i in range(felder):
        xa = x0 + i * fbw
        ym = (y0 + kaempfer) / 2
        t.quader(xa, xa + fbw, ym - 0.4, ym + 0.4, -d * 0.55, -d * 0.3, 'Leiste')
        xg = xa + fbw - 3.5 if i == 0 else xa + 3.5
        t.klotz(xg, -d * 0.15 + 0.4, 0.35, 0.4, ym - 3, ym + 1, 'Messing', r=0.2, n=1)
    gl = [V((x0, y0, -d * 0.45)), V((x1, y0, -d * 0.45)), V((x1, y1, -d * 0.45)), V((x0, y1, -d * 0.45))]
    t.face([t.bm.verts.new(p) for p in gl], 'Glas')
    # Laibung innen (Wandstärke sichtbar), hell
    # Volant: gerafft, an einer dünnen Messingstange
    ys = y1 + 3.5
    t.zylinder((x0 - 6, ys, 1.6), (x1 + 6, ys, 1.6), 0.4, 'Messing', segs=8)
    for xe in (x0 - 6, x1 + 6):
        t.kugel((xe, ys, 1.6), 0.8, 'Messing', segs=8, ringe=5)
    n = 40
    vs_o, vs_u = [], []
    for k in range(n + 1):
        s = k / n
        x = x0 - 5 + (x1 - x0 + 10) * s
        zz = 2.2 + 0.7 * math.sin(s * PI * 22)
        vs_o.append(t.bm.verts.new(V((x, ys + 0.6, zz))))
        vs_u.append(t.bm.verts.new(V((x, ys - 11 - 0.8 * math.sin(s * PI), zz + 0.4))))
    for k in range(n):
        t.face([vs_o[k], vs_o[k + 1], vs_u[k + 1], vs_u[k]], 'Gingham')


def fliesenspiegel(z, waende, fenster):
    """Metro-Fliesen hinter den Arbeitsplatten bis zur Unterkante der Hängeschränke."""
    fx0, fx1, fy0, fy1 = fenster
    for m in z.moebel:
        if m['art'] != 'block' or not (40 <= m['h'] <= 50) or not re.search('arbeitsplatte|zeile', m['id'] + m.get('name', ''), re.I):
            continue
        w = wand_richtung(z, m)
        abst = {(0, -1): m['z'] - m['t'] / 2, (0, 1): z.T - m['z'] - m['t'] / 2,
                (-1, 0): m['x'] - m['b'] / 2, (1, 0): z.B - m['x'] - m['b'] / 2}[w]
        if abst > 2:
            continue
        oben = haengeschrank_unterkante(z)
        wn = WAND_VON[w]
        t = waende[wn]
        if wn == 'n':
            a, b = m['x'] - m['b'] / 2, m['x'] + m['b'] / 2
            # unter dem Fenster nur bis zur Fensterbank
            stuecke = [(a, fx0 - 3, oben), (fx0 - 3, fx1 + 3, fy0 - 2.5), (fx1 + 3, b, oben)]
            for u0, u1, v1 in stuecke:
                u0, u1 = max(u0, a), min(u1, b)
                if u1 - u0 > 0.5:
                    t.quader(u0, u1, m['h'], v1, 0, 0.3, 'Spiegel')
        elif wn == 'w':
            a, b = m['z'] - m['t'] / 2, m['z'] + m['t'] / 2
            # bis in die Ecke zur Fensterzeile
            for o in z.moebel:
                if o is not m and o['art'] == 'block' and abs(o['h'] - m['h']) < 1 and o['x'] - o['b'] / 2 < 2 and abs(o['z'] + o['t'] / 2 - a) < 2:
                    a = o['z'] - o['t'] / 2 + 0.3
            t.quader(0, 0.3, m['h'], oben, a, b, 'Spiegel')


def haengeschrank_unterkante(z):
    for m in z.moebel:
        mt = re.search(r'Unterkante h (\d+)', m.get('details', ''))
        if mt:
            return float(mt.group(1))
    return 72.0


def haengelampen(z, decke):
    """Zwei Emaille-Pendelleuchten über dem Esstisch (gehören zur Decke)."""
    et = z.finde('esstisch')
    if not et:
        return
    H = z.H
    lang_x = et['b'] >= et['t']
    for s in (-1, 1):
        x = et['x'] + (s * et['b'] / 4 if lang_x else 0)
        zz = et['z'] + (0 if lang_x else s * et['t'] / 4)
        unten = et['h'] + 46
        decke.dreh(x, zz, [(0, H - 0.6), (2.2, H - 0.6), (2.2, H), (0, H)], 'Weiss', segs=12)
        decke.zylinder((x, unten + 6.5, zz), (x, H - 0.5, zz), 0.15, 'Kabel', segs=5)
        decke.dreh(x, zz, [(0, unten + 6.2), (1.0, unten + 6.6), (1.4, unten + 5.6), (2.0, unten + 4.6), (5.2, unten + 2.2),
                           (7.4, unten), (7.2, unten - 0.2), (5.0, unten + 1.9), (1.8, unten + 4.2), (0, unten + 4.4)],
                   'Topf2', segs=24)
        decke.kugel((x, unten + 1.6, zz), 1.6, 'Birne', segs=10, ringe=6)


# ================================================================== Wände: Hängeschränke, Haube, Uhr, Pinnwand
def kochfeld_lage(z, m):
    """Kochfeld aus den Details ('Kochfeld … bei z 95' bzw. 'bei x …'): Mitte (x, z) und halbe Größe."""
    mt = re.search(r'Kochfeld[^,;]*? bei ([xz]) (\d+)', m.get('details', ''))
    if not mt:
        return None
    w = wand_richtung(z, m)
    hb_quer = (m['b'] if abs(w[0]) > 0.5 else m['t']) / 2
    halb = min(14.0, hb_quer - 2.0)
    if mt.group(1) == 'z':
        return (m['x'], float(mt.group(2)), halb)
    return (float(mt.group(2)), m['z'], halb)


def schrankreihe(t, z, wand, a, b, y0, y1, tiefe, mat='Front'):
    """Hängeschränke an Wand wand von a bis b (entlang der Wand), Unterkante y0, Oberkante y1."""
    if b - a < 8:
        return
    hinten = {'n': (0, -1), 's': (0, 1), 'w': (-1, 0), 'o': (1, 0)}[wand]
    if wand in ('n', 's'):
        m = dict(x=(a + b) / 2, z=(tiefe / 2 if wand == 'n' else z.T - tiefe / 2), b=b - a, t=tiefe, h=y1)
    else:
        m = dict(x=(tiefe / 2 if wand == 'w' else z.B - tiefe / 2), z=(a + b) / 2, b=tiefe, t=b - a, h=y1)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    R.klotz(t, 0, 0.5, hb, ht - 0.5, y0, y1, 'Korpus', r=0.3, fo=0.3, fu=0.3, n=1, m=1)
    # Kranz oben
    R.klotz(t, 0, -0.2, hb + 0.3, ht + 0.2, y1, y1 + 1.2, mat, r=0.4, fo=0.4, n=1, m=1)
    n = max(1, round(R.breite / 24))
    bw = R.breite / n
    for i in range(n):
        u = -hb + bw * (i + 0.5)
        R.klotz(t, u, -ht + 0.45, bw / 2 - 0.3, 0.45, y0 + 0.3, y1 - 0.3, mat, r=0.3, fo=0.28, fu=0.28, n=2, m=1)
        seite = 1 if i % 2 == 0 else -1
        if n == 1:
            seite = 1
        knopf(t, R, u + seite * (bw / 2 - 2.6), y0 + 3.2, -ht)
    # Unterbauleiste mit warmem Licht (aus) als feine Kante
    R.klotz(t, 0, -ht + 2.5, hb - 1, 0.4, y0 - 0.4, y0, 'Leiste', n=0)


def wanddeko(z, waende):
    B, T, H = z.B, z.T, z.H
    uk = haengeschrank_unterkante(z)
    ok = min(H - 9, uk + 40)
    tiefe = 17.0
    fb = z.finde('fensterbank')
    fx0, fx1 = (fb['x'] - fb['b'] / 2 - 2, fb['x'] + fb['b'] / 2 + 2) if fb else (-1, -1)
    for m in z.moebel:
        if not re.search('arbeitsplatte|zeile', m['id'] + m.get('name', ''), re.I) or m['art'] != 'block':
            continue
        wn = WAND_VON[wand_richtung(z, m)]
        if wn in ('n', 's'):
            a, b = m['x'] - m['b'] / 2, m['x'] + m['b'] / 2
        else:
            a, b = m['z'] - m['t'] / 2, m['z'] + m['t'] / 2
        luecken = []
        if wn == 'n' and fb:
            luecken.append((fx0 - 6, fx1 + 6))
        kf = kochfeld_lage(z, m)
        haube = None
        if kf:
            mitte = kf[1] if wn in ('w', 'o') else kf[0]
            haube = (mitte - 16, mitte + 16)
            luecken.append(haube)
        # Ecke: Schränke laufen über die Nachbarzeile hinweg bis an die andere Wand
        if wn == 'w':
            for o in z.moebel:
                if o is not m and o['art'] == 'block' and abs(o['h'] - m['h']) < 1 and abs(o['z'] + o['t'] / 2 - a) < 2:
                    a = tiefe
        stuecke = [(a, b)]
        for l0, l1 in sorted(luecken):
            neu = []
            for s0, s1 in stuecke:
                if l1 <= s0 or l0 >= s1:
                    neu.append((s0, s1))
                else:
                    neu += [(s0, l0), (l1, s1)]
            stuecke = neu
        for s0, s1 in stuecke:
            if s1 - s0 > 10:
                schrankreihe(waende[wn], z, wn, s0, s1, uk, ok, tiefe)
        if haube:
            dunstabzug(waende[wn], z, wn, (haube[0] + haube[1]) / 2, uk + 6, tiefe + 4)
    # Schrank über dem Kühlschrank
    ks = z.finde('kuehlschrank')
    if ks:
        wn = WAND_VON[wand_richtung(z, ks)]
        if wn == 'n':
            schrankreihe(waende['n'], z, 'n', ks['x'] - ks['b'] / 2, ks['x'] + ks['b'] / 2, ks['h'] + 4, min(H - 6, ks['h'] + 26), 20)
    # Uhr und Pinnwand zwischen Kühlschrank und Tür
    td = tuer_aus_stimmung(z)
    if ks and td and td[0] - (ks['x'] + ks['b'] / 2) > 26:
        xm = (ks['x'] + ks['b'] / 2 + td[0]) / 2
        wanduhr(waende['n'], xm, 92, 0.0, 'n', z)
        pinnwand(waende['n'], z, xm, 62)
    # Steckdosen auf dem Fliesenspiegel
    for m in z.moebel:
        if re.search('zeile', m['id']) and m['art'] == 'block':
            wn = WAND_VON[wand_richtung(z, m)]
            if wn == 'n':
                for u in (m['x'] - m['b'] / 2 + 22, m['x'] + m['b'] / 2 - 18):
                    steckdose(waende['n'], 'n', u, m['h'] + 9, z)
            elif wn == 'w':
                steckdose(waende['w'], 'w', m['z'] + m['t'] / 2 - 14, m['h'] + 9, z)


def dunstabzug(t, z, wand, u, y0, tiefe):
    """Kaminhaube aus Edelstahl über dem Kochfeld."""
    H = z.H
    def P(uu, yy, tt):
        if wand == 'w':
            return V((tt, yy, uu))
        if wand == 'n':
            return V((uu, yy, tt))
        if wand == 'o':
            return V((z.B - tt, yy, uu))
        return V((uu, yy, z.T - tt))
    # Schirm: Pyramidenstumpf
    unten = [(-15, 0.2), (15, 0.2), (15, tiefe), (-15, tiefe)]
    oben = [(-6, 0.2), (6, 0.2), (6, 9), (-6, 9)]
    ringe = [[P(u + a, y0, b) for a, b in unten], [P(u + a, y0 + 2.5, b) for a, b in unten],
             [P(u + a, y0 + 9, b) for a, b in oben]]
    t.loft(ringe, 'Edelstahl')
    # Kamin bis zur Decke
    c0, c1 = P(u - 6, y0 + 9, 0.2), P(u + 6, H, 9)
    lo = V((min(c0.x, c1.x), min(c0.y, c1.y), min(c0.z, c1.z)))
    hi = V((max(c0.x, c1.x), max(c0.y, c1.y), max(c0.z, c1.z)))
    t.quader(lo.x, hi.x, lo.y, hi.y, lo.z, hi.z, 'Edelstahl')
    # Fettfilter als dunkle Fläche unten, zwei kleine Lampen
    a, b = P(u - 13, y0 - 0.05, 2), P(u + 13, y0 - 0.05, tiefe - 2)
    t.quader(min(a.x, b.x), max(a.x, b.x), y0 - 0.1, y0, min(a.z, b.z), max(a.z, b.z), 'Kunststoff')


def wanduhr(t, x, y, _, wand, z):
    """Runde Küchenuhr (ohne Ziffern) an der Nordwand."""
    p = V((x, y, 0))
    t.dreh(0, 0, [(0, 0), (8.5, 0), (9.2, 0.7), (8.8, 1.6), (0, 1.4)], 'Topf1', segs=28, achse=(p, (0, 0, 1)))
    t.dreh(0, 0, [(0, 0), (7.8, 0), (0, 0.02)], 'Porzellan', segs=28, achse=(V((x, y, 1.45)), (0, 0, 1)))
    for k in range(12):
        a = 2 * PI * k / 12
        q = V((x + math.sin(a) * 6.6, y + math.cos(a) * 6.6, 1.5))
        lang = 1.3 if k % 3 == 0 else 0.7
        t.zylinder(q, q + V((math.sin(a) * lang, math.cos(a) * lang, 0)), 0.22 if k % 3 == 0 else 0.15, 'Kunststoff', segs=4)
    # Zeiger: zehn nach sieben (Frühstückszeit)
    for laenge, a, dick in ((4.0, math.radians(7 * 30 + 5), 0.33), (6.0, math.radians(60), 0.22)):
        q = V((x + math.sin(a) * laenge, y + math.cos(a) * laenge, 1.7))
        t.rohr([V((x, y, 1.7)), q], dick, 'Kunststoff', n=4)
    t.kugel((x, y, 1.8), 0.5, 'Messing', segs=8, ringe=4)


def pinnwand(t, z, x, y):
    """Kleine Korkpinnwand mit bunten Zetteln und Reißzwecken (ohne Schrift)."""
    t.klotz(x, 0.7, 13, 0.7, y - 9, y + 9, 'Nuss', r=0.4, fo=0.3, fu=0.3, n=1, m=1)
    t.klotz(x, 1.45, 12, 0.1, y - 8, y + 8, 'Kork', n=0)
    rnd = random.Random(5)
    for k, (dx, dy, bw, bh, mt, dr) in enumerate([(-6, 2.5, 4.5, 5.5, 'Zeitung3', 0.08), (1, 3.5, 5, 3.8, 'Bild5', -0.06),
                                                    (6.5, -1, 3.8, 4.6, 'Kissen4', 0.1), (-4, -4, 5.5, 3.5, 'Kissen1', -0.05),
                                                    (3, -5, 3.5, 2.6, 'Zeitung2', 0.12)]):
        cs, sn = math.cos(dr), math.sin(dr)
        pts = [(x + dx + a * cs - b * sn, y + dy + a * sn + b * cs) for a, b in
               ((-bw / 2, -bh / 2), (bw / 2, -bh / 2), (bw / 2, bh / 2), (-bw / 2, bh / 2))]
        deko_flaeche(t, (0, 0, 1.55 + 0.02 * k), (0, 0, 1), (1, 0, 0), pts, 0, mt)
        t.kugel((x + dx - sn * bh * 0.38, y + dy + cs * bh * 0.38, 1.75 + 0.02 * k), 0.45,
                ['Magnet1', 'Magnet2', 'Magnet3', 'Magnet4'][k % 4], segs=8, ringe=4, skala=(1, 1, 0.6))


# ================================================================== Küchenzeilen
def u_von(R, x, zz):
    return (x - R.cx) * R.a[0] + (zz - R.cz) * R.a[1]


def w_von(R, x, zz):
    return (x - R.cx) * R.d[0] + (zz - R.cz) * R.d[1]


def baue_zeile(z, m, t, fronten_mat='Front', sockel=4.0):
    """Unterschrankzeile: Sockel, Korpus, Fronten mit Griffen, Eichenplatte genau auf h (eben).
    Spüle (eigenes Möbel) und Kochfeld (aus den Details) sitzen bündig in der Platte."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    pd = 3.0
    x0, x1, z0, z1 = m['x'] - m['b'] / 2, m['x'] + m['b'] / 2, m['z'] - m['t'] / 2, m['z'] + m['t'] / 2
    # Spüle im Grundriss?
    spuele = None
    for o in z.moebel:
        if o is not m and re.search('spüle|spuele', o['id'] + o.get('name', ''), re.I):
            if x0 <= o['x'] <= x1 and z0 <= o['z'] <= z1:
                spuele = o
    kf = kochfeld_lage(z, m)
    loch = None
    sp_u = None
    if spuele:
        loch = (spuele['x'] - spuele['b'] / 2, spuele['x'] + spuele['b'] / 2, spuele['z'] - spuele['t'] / 2, spuele['z'] + spuele['t'] / 2)
        us = [u_von(R, loch[0], spuele['z']), u_von(R, loch[1], spuele['z'])]
        sp_u = (min(us), max(us))
    kf_u = None
    if kf:
        cx, cz, hh = kf
        loch = (cx - hh, cx + hh, cz - hh, cz + hh)
        us = [u_von(R, cx - hh, cz - hh), u_von(R, cx + hh, cz + hh)]
        kf_u = (min(us), max(us))
    # Sockel (zurückgesetzt) und Korpus
    fw = 1.0   # Fronten sitzen 1 hinter der Plattenkante
    R.klotz(t, 0, 2.0, hb - 0.3, ht - 2.0, 0, sockel, 'Sockel', r=0.2, n=0)
    if sp_u:
        teile = [(-hb, sp_u[0] - 1), (sp_u[0] - 1, sp_u[1] + 1, h - 12.5), (sp_u[1] + 1, hb)]
    else:
        teile = [(-hb, hb)]
    for tl in teile:
        a, b = tl[0], tl[1]
        oben = tl[2] if len(tl) > 2 else h - pd
        if b - a > 0.2:
            R.klotz(t, (a + b) / 2, fw / 2, (b - a) / 2, ht - fw / 2, sockel, oben, 'Korpus', r=0.1, n=0)
    if sp_u:   # Blende über den Spülschranktüren bis unter die Platte
        R.klotz(t, sum(sp_u) / 2, -ht + fw + 1.0, (sp_u[1] - sp_u[0]) / 2 + 1, 1.0, h - 12.5, h - pd, 'Korpus', n=0)
    # Arbeitsplatte (Kanten nur ganz leicht gerundet, damit die Fahrfläche bis an den Rand eben bleibt)
    platte_mit_loch(t, x0, x1, z0, z1, h - pd, h, 'Platte', loch=loch)
    # Fronten: Ecke (von einer anderen Zeile verdeckt) frei lassen, Spülenschrank, Backofen, sonst abwechselnd
    fix = []
    for o in z.moebel:
        if o is m or o['art'] != 'block' or abs(o['h'] - h) > 1 or not re.search('zeile|arbeitsplatte', o['id'] + o.get('name', ''), re.I):
            continue
        # liegt die andere Zeile direkt vor unserer Front?
        ox0, ox1, oz0, oz1 = o['x'] - o['b'] / 2, o['x'] + o['b'] / 2, o['z'] - o['t'] / 2, o['z'] + o['t'] / 2
        if not (ox1 < x0 - 1 or ox0 > x1 + 1 or oz1 < z0 - 1 or oz0 > z1 + 1):
            us = sorted([u_von(R, ox0, oz0), u_von(R, ox1, oz1)])
            ws = sorted([w_von(R, ox0, oz0), w_von(R, ox1, oz1)])
            if ws[1] <= -ht + 0.5:
                fix.append((max(-hb, us[0]), min(hb, us[1]), 'leer'))
    if sp_u:
        fix.append((sp_u[0], sp_u[1], 'tuer2'))
    if kf_u:
        fix.append((kf_u[0] - 1, kf_u[1] + 1, 'ofen'))
    fix.sort()
    plan = []
    u = -hb
    spuelma = bool(sp_u)
    for a, b, art in fix + [(hb, hb, None)]:
        a = max(a, u)
        luecke = a - u
        if luecke > 0.5:
            n = max(1, round(luecke / 30))
            bw = luecke / n
            for k in range(n):
                links_von_spuele = sp_u and abs(u + bw - sp_u[0]) < 1 and k == n - 1
                rechts_von_spuele = sp_u and abs(u - sp_u[1]) < 1 and k == 0
                if spuelma and (links_von_spuele or rechts_von_spuele) and bw > 22:
                    plan.append(('spuelmaschine', bw))
                    spuelma = False
                else:
                    plan.append(('schub', bw, 3) if (len(plan) % 2 == 0) else ('tuer', bw, 1 if k % 2 else -1))
                u += bw
        if art:
            plan.append((art, b - a))
            u = b
    R2 = Rahmen(dict(m, b=m['b'] - (2 * fw if abs(hinten[0]) > 0.5 else 0), t=m['t'] - (2 * fw if abs(hinten[1]) > 0.5 else 0)), hinten)
    fronten(t, R2, plan, sockel + 0.5, h - pd - 0.5, mat=fronten_mat, griffmat='Messing', u_start=-hb)
    if kf_u:
        ofen_textil(t, R2, kf_u, h - pd - 0.5)
    # Kochfeld: Ceranplatte bündig, Kochzonen, Töpfe auf den freien Zonen
    if kf:
        kochfeld(z, m, t, kf)
    zeile_deko(z, m, t, R)


def kochfeld(z, m, t, kf):
    cx, cz, hh = kf
    h = m['h']
    t.klotz(cx, cz, hh, hh, h - 1.2, h, 'Ceran', r=1.0, fo=0.1, n=3, m=1)
    t.klotz(cx, cz, hh + 0.3, hh + 0.3, h - 0.4, h - 0.05, 'Edelstahl', r=1.2, n=3, unten=False)
    zonen = [(cx - hh / 2, cz - hh / 2, 5.0), (cx + hh / 2, cz - hh / 2, 4.0), (cx - hh / 2, cz + hh / 2, 4.0), (cx + hh / 2, cz + hh / 2, 5.0)]
    topf_mats = ['Topf1', 'Topf2']
    gesetzt = 0
    rnd = random.Random(3)
    for i, (zx, zz, zr) in enumerate(zonen):
        t.dreh(zx, zz, [(zr - 0.25, h + 0.01), (zr, h + 0.01)], 'Kochzone', segs=24)
        t.dreh(zx, zz, [(zr * 0.55 - 0.2, h + 0.01), (zr * 0.55, h + 0.01)], 'Kochzone', segs=20)
    for i, (zx, zz, zr) in enumerate(zonen):
        r = zr - 0.5
        # Topf so weit wie möglich zur Wand, solange er frei steht
        for schub in (0, 1, 2, 3):
            w = wand_richtung(z, m)
            px, pz = zx + w[0] * schub, zz + w[1] * schub
            if z.frei(px, pz, h, h + 12, r=r + 1.0):
                break
        else:
            continue
        topf(t, px, pz, h, r, topf_mats[gesetzt % 2], deckel=(gesetzt == 0), achse_quer=(abs(w[0]) > 0.5))
        gesetzt += 1
        if gesetzt >= 2:
            break


def topf(t, cx, cz, y, r, mat, deckel=True, achse_quer=True):
    """Emaille-Topf mit Henkeln; mit Deckel oder offen mit Suppe und Kochlöffel."""
    hoch = r * 1.05
    t.dreh(cx, cz, [(0, y), (r - 0.6, y), (r, y + 0.5), (r, y + hoch), (r + 0.25, y + hoch + 0.2), (r - 0.25, y + hoch + 0.25),
                    (r - 0.3, y + 1.0), (0, y + 0.9)], mat, segs=24)
    for s in (-1, 1):
        if achse_quer:
            a, b = V((cx, y + hoch - 1.2, cz + s * (r - 0.2))), V((cx, y + hoch - 1.2, cz + s * (r + 1.6)))
            q = V((0, 0, s))
        else:
            a, b = V((cx + s * (r - 0.2), y + hoch - 1.2, cz)), V((cx + s * (r + 1.6), y + hoch - 1.2, cz))
            q = V((s, 0, 0))
        t.rohr([a, a + q * 0.8 + V((0, 0.4, 0)), b + V((0, 0.2, 0))], 0.45, 'Kunststoff', n=6)
    if deckel:
        yd = y + hoch + 0.2
        t.dreh(cx, cz, [(0, yd + 1.6), (1.2, yd + 1.5), (r * 0.6, yd + 1.0), (r + 0.3, yd + 0.15), (r + 0.3, yd), (0, yd + 0.05)],
               'Edelstahl', segs=24)
        t.dreh(cx, cz, [(0, yd + 1.5), (0.6, yd + 1.5), (0.6, yd + 2.3), (1.1, yd + 2.6), (0, yd + 2.8)], 'Kunststoff', segs=10)
    else:
        t.dreh(cx, cz, [(0, y + hoch - 1.4), (r - 0.3, y + hoch - 1.4), (0, y + hoch - 1.38)], 'Suppe', segs=24)
        # Kochlöffel lehnt im Topf
        a = V((cx - r * 0.3, y + hoch - 2.5, cz - r * 0.2))
        b = V((cx + r * 0.9, y + hoch + 9.0, cz + r * 0.5))
        kochloeffel(t, a, b)


def kochloeffel(t, a, b, mat='Buche'):
    """Holzkochlöffel: Stiel von b nach a, Laffe bei a."""
    a, b = V(a), V(b)
    d = (b - a).normalized()
    t.zylinder(a + d * 2.0, b, 0.35, mat, segs=6, r2=0.3)
    vs = t.kugel((0, 0, 0), 1.0, mat, segs=10, ringe=6, skala=(1.0, 0.35, 1.5))
    # Laffe entlang d ausrichten
    rot = V((0, 0, 1)).rotation_difference(d).to_matrix()
    for v in vs:
        v.co = a + d * 0.6 + rot @ v.co


def zeile_deko(z, m, t, R):
    """Kleinigkeiten auf dem freien hinteren Streifen der Arbeitsplatte, je nach Details."""
    h = m['h']
    det = m.get('details', '')
    hb, ht = R.breite / 2, R.tiefe / 2
    belegt = []
    sp = z.finde('spüle') or z.finde('spuele')
    kf = kochfeld_lage(z, m)
    def platz(r, hoch, bevorzugt=0.0):
        """Freie Stelle auf dem hinteren Streifen (nahe der Wand), möglichst bei u = bevorzugt."""
        w = ht - r - 0.8
        us = sorted([-hb + r + 1 + k * 0.5 for k in range(int((2 * hb - 2 * r - 2) / 0.5) + 1)], key=lambda u: abs(u - bevorzugt))
        for u in us:
            x, zz = R.xz(u, w)
            if sp and abs(x - sp['x']) < sp['b'] / 2 + r + 0.5 and abs(zz - sp['z']) < sp['t'] / 2 + r + 0.5:
                continue
            if kf and abs(x - kf[0]) < kf[2] + r + 0.5 and abs(zz - kf[1]) < kf[2] + r + 0.5:
                continue
            if any(math.hypot(x - bx, zz - bz) < r + br + 0.6 for bx, bz, br in belegt):
                continue
            if not z.frei(x, zz, h, h + hoch, r=r):
                continue
            belegt.append((x, zz, r))
            return u, w, x, zz
        return None
    if re.search('kaffee', det, re.I):
        p = platz(5.0, 16, bevorzugt=hb * 0.75)
        if p:
            kaffeemaschine(t, R, *p, h)
    if re.search('wasserkocher', det, re.I):
        p = platz(4.0, 12, bevorzugt=-hb * 0.45)
        if p:
            wasserkocher(t, p[2], p[3], h)
    if re.search('schneidebrett', det, re.I):
        p = platz(7.0, 20, bevorzugt=-hb * 0.15)
        if p:
            schneidebrett(t, R, *p, h)
    if sp and abs(sp['x'] - m['x']) < m['b'] / 2 and abs(sp['z'] - m['z']) < m['t'] / 2:
        us = u_von(R, sp['x'], sp['z'])
        p = platz(1.6, 8, bevorzugt=us + sp['b'] / 2 + 3)
        if p:   # Spülmittel (ohne Etikett) und Schwamm
            x, zz = p[2], p[3]
            t.dreh(x, zz, [(0, h), (1.3, h), (1.5, h + 0.5), (1.5, h + 5.5), (1.0, h + 6.6), (0.45, h + 7.0), (0.45, h + 7.8),
                           (0.25, h + 8.3), (0, h + 8.3)], 'Basilikum', segs=12)
        p = platz(2.2, 3, bevorzugt=us + sp['b'] / 2 + 7)
        if p:
            vs = R.klotz(t, p[0], p[1], 2.2, 1.4, h, h + 1.3, 'Butter', r=0.5, fo=0.4, fu=0.3, n=2, m=1)
            R.klotz(t, p[0], p[1], 2.2, 1.4, h + 1.3, h + 1.9, 'Topf2', r=0.5, fo=0.3, n=2, m=1)
    if re.search('kochfeld|herd', det, re.I):
        # Kochlöffel im Steinguttopf, Öl, Salz und Pfeffer
        p = platz(2.6, 18, bevorzugt=-hb * 0.75)
        if p:
            x, zz = p[2], p[3]
            t.dreh(x, zz, [(0, h), (2.3, h), (2.6, h + 1.5), (2.6, h + 7.0), (2.4, h + 7.2), (2.2, h + 6.8), (0, h + 6.8)], 'Keramik', segs=18)
            rnd = random.Random(8)
            for k in range(4):
                a = k * PI / 2 + 0.4
                fuss = V((x + math.cos(a) * 0.8, h + 1.5, zz + math.sin(a) * 0.8))
                kopf = V((x + math.cos(a) * 3.0, h + 14.5 + k * 0.6, zz + math.sin(a) * 3.0))
                kochloeffel(t, kopf, fuss)
        p = platz(1.4, 14, bevorzugt=hb * 0.6)
        if p:
            x, zz = p[2], p[3]
            t.dreh(x, zz, [(0, h), (1.4, h), (1.4, h + 6.5), (0.5, h + 8.5), (0.5, h + 10.5), (0.7, h + 10.6), (0, h + 10.8)],
                   'GlasKanne', segs=12)
            t.dreh(x, zz, [(0, h + 0.1), (1.3, h + 0.1), (1.3, h + 5.0), (0, h + 5.0)], 'Saft', segs=12)
        for k, mt in enumerate(('Weiss', 'Kunststoff')):
            p = platz(0.9, 7, bevorzugt=hb * 0.6 + 4 + k * 2.5)
            if p:
                x, zz = p[2], p[3]
                t.dreh(x, zz, [(0, h), (0.9, h), (0.8, h + 2.5), (1.0, h + 4.0), (0.6, h + 5.4), (0, h + 5.8)], mt, segs=10)
    if re.search('spüle|wasserkocher|kaffee', det, re.I):
        p = platz(4.0, 4, bevorzugt=-hb * 0.8)
        if p:
            eierkarton(t, R, p[0], p[1], h)


def kaffeemaschine(t, R, u, w, x, zz, h):
    """Filterkaffeemaschine mit Glaskanne (halb voll) und Tasse davor."""
    R.klotz(t, u, w + 1.5, 4.2, 3.3, h, h + 1.6, 'Kunststoff', r=1.0, fo=0.4, n=2, m=1)        # Fuß / Warmhalteplatte
    R.klotz(t, u, w + 3.0, 4.2, 2.0, h + 1.6, h + 15.5, 'Kunststoff', r=1.0, fo=0.5, n=2, m=1)  # Säule
    R.klotz(t, u, w + 0.2, 4.4, 4.6, h + 11.5, h + 15.5, 'Topf1', r=1.4, fo=1.2, fu=0.4, n=3, m=2)  # Kopf
    p = R.p(u, h + 1.6, w - 0.6)
    t.dreh(p.x, p.z, [(0, h + 1.6), (2.4, h + 1.6), (2.9, h + 3.5), (2.7, h + 6.5), (1.9, h + 8.6), (2.2, h + 9.2), (0, h + 9.2)],
           'GlasKanne', segs=18)
    t.dreh(p.x, p.z, [(0, h + 1.8), (2.35, h + 1.8), (2.8, h + 3.5), (2.75, h + 5.0), (0, h + 5.0)], 'Kaffee', segs=18)
    t.rohr([R.p(u - 2.6, h + 7.6, w - 0.6), R.p(u - 4.4, h + 7.2, w - 0.6), R.p(u - 4.6, h + 4.4, w - 0.6), R.p(u - 2.8, h + 3.6, w - 0.6)],
           0.4, 'Kunststoff', n=6)
    # Lämpchen an
    R.klotz(t, u + 2.8, w - 4.65, 0.5, 0.05, h + 12.8, h + 13.6, 'Gruen', n=0)


def wasserkocher(t, x, zz, h):
    t.dreh(x, zz, [(0, h), (3.4, h), (3.5, h + 0.8), (0, h + 0.8)], 'Kunststoff', segs=20)
    t.dreh(x, zz, [(0, h + 0.8), (3.1, h + 0.8), (3.4, h + 2.5), (3.2, h + 7.5), (2.4, h + 9.2), (2.3, h + 9.5), (0, h + 9.7)],
           'Kuehlschrank', segs=24)
    t.dreh(x, zz, [(0, h + 9.4), (1.3, h + 9.4), (1.3, h + 10.2), (0, h + 10.3)], 'Weiss', segs=12)
    t.rohr([(x + 2.8, h + 8.4, zz), (x + 4.8, h + 8.0, zz), (x + 5.1, h + 4.5, zz), (x + 3.3, h + 2.6, zz)], 0.55, 'Weiss', n=7)
    t.rohr([(x - 3.0, h + 7.6, zz), (x - 4.2, h + 8.6, zz)], [0.6, 0.35], 'Kuehlschrank', n=6)


def schneidebrett(t, R, u, w, x, zz, h):
    """Holzbrett lehnt am Fliesenspiegel, davor ein Brotlaib mit angeschnittener Scheibe."""
    vs = R.klotz(t, u, w + 5.6, 6.5, 0.55, h, h + 19, 'EicheHell', r=0.4, fo=4.5, fu=0.3, n=2, m=3)
    t.drehe(vs, R.p(u, h, w + 5.0), (R.a[0], 0, R.a[1]), math.radians(-10))
    loch = R.p(u, h + 16.5, w + 3.4)
    # Brotlaib
    p = R.p(u - 1.0, h, w - 0.6)
    vs = t.kissen((0, 0, 0), (5.0, 2.6, 3.0), 'Brot', e=0.6, segs=16, ringe=9)
    for v in vs:
        v.co = V((p.x + v.co.x * R.a[0] + v.co.z * R.d[0], h + 2.4 + v.co.y, p.z + v.co.x * R.a[1] + v.co.z * R.d[1]))
    q = R.p(u + 4.6, 0, w - 0.6)
    t.dreh(0, 0, [(0, 0), (2.6, 0), (2.6, 0.6), (0, 0.6)], 'Krume', segs=14,
           achse=(V((q.x, h + 2.4, q.z)), V((R.a[0], 0, R.a[1]))))
    for k in range(5):
        a = k * 1.3
        t.kugel((p.x + math.cos(a) * 6.5, h + 0.15, p.z + math.sin(a) * 1.5 - 1.0), 0.22, 'Krume', segs=5, ringe=3, skala=(1.2, 0.7, 1))


def eierkarton(t, R, u, w, h):
    """Offener Eierkarton mit vier Eiern."""
    R.klotz(t, u, w, 3.8, 2.5, h, h + 1.8, 'Eierkarton', r=0.6, fo=0.4, fu=0.3, n=2, m=1)
    vs = R.klotz(t, u, w + 2.9, 3.8, 0.25, h + 1.8, h + 6.5, 'Eierkarton', r=0.2, n=1)
    for k in range(6):
        uu, ww = u - 2.5 + (k % 3) * 2.5, w - 1.2 + (k // 3) * 2.4
        if k in (1, 5):
            continue
        p = R.p(uu, h + 2.6, ww)
        t.kugel(p, 1.05, 'Ei', segs=10, ringe=7, skala=(1, 1.3, 1))


def ofen_textil(t, R, kf_u, oben):
    """Geschirrtuch über der Griffstange des Backofens, daneben ein Topflappen an der Schlaufe."""
    ht = R.tiefe / 2
    yb = oben - 5.5 - 3.0
    wb = -ht - 2 * 0.45 - 2.0
    u0, u1 = kf_u[0] + 3.5, kf_u[0] + 12.5
    pfad = [(wb + 0.75, yb - 7.5), (wb + 0.7, yb - 2.5), (wb + 0.55, yb - 0.2), (wb, yb + 0.55), (wb - 0.55, yb - 0.2),
            (wb - 0.75, yb - 3.0), (wb - 0.9, yb - 9.0), (wb - 1.0, yb - 14.5)]
    n = 8
    reihen = []
    for k in range(n + 1):
        u = u0 + (u1 - u0) * k / n
        welle = 0.25 * math.sin(k * 1.7)
        reihen.append([t.bm.verts.new(R.p(u, y - (0.6 * math.sin(k / n * PI) if j == len(pfad) - 1 else 0), w - welle * (j / len(pfad))))
                       for j, (w, y) in enumerate(pfad)])
    for k in range(n):
        for j in range(len(pfad) - 1):
            blau = k in (1, 6) or j == len(pfad) - 3
            t.face([reihen[k][j], reihen[k][j + 1], reihen[k + 1][j + 1], reihen[k + 1][j]], 'TuchBlau' if blau else 'Tuch')
    # Topflappen
    uu = kf_u[1] - 7.0
    t.rohr([R.p(uu - 0.6, yb - 1.2, wb - 0.3), R.p(uu, yb + 0.6, wb), R.p(uu + 0.6, yb - 1.2, wb - 0.3)], 0.16, 'Topf2', n=5)
    R.klotz(t, uu, wb - 0.55, 3.2, 0.32, yb - 8.0, yb - 1.4, 'Topf2', r=0.3, fo=0.3, fu=0.3, n=1, m=2, wulst=0.08)
    R.klotz(t, uu, wb - 0.6, 2.7, 0.34, yb - 7.5, yb - 1.9, 'Kissen1', r=0.3, fo=0.3, fu=0.3, n=1, m=2, wulst=0.1)


# ================================================================== Spüle und Fensterbank
def baue_spuele(z, m, t):
    """Edelstahlbecken bündig in der Platte (Rand genau auf h), 10 tief, Wasserhahn hinten."""
    h = m['h']
    hb, ht = m['b'] / 2, m['t'] / 2
    mt = re.search(r'Becken (\d+) tief', m.get('details', ''))
    tief = float(mt.group(1)) if mt else 10.0
    cx, cz = m['x'], m['z']
    rand = 2.0
    ringe = []
    for e, y, r in [(0.0, h, 1.5), (rand, h, 2.0), (rand + 0.3, h - 0.6, 2.2), (rand + 0.6, h - tief + 1.0, 2.6),
                    (rand + 1.3, h - tief, 2.0)]:
        ringe.append([V((cx + px, y, cz + pz)) for px, pz in rundrechteck(0, 0, hb - e, ht - e, r, 4)])
    t.loft(ringe, 'Edelstahl', unten=False, oben=True)
    # Ablauf
    t.dreh(cx, cz, [(0, h - tief + 0.02), (1.6, h - tief + 0.02), (1.6, h - tief + 0.06), (0, h - tief + 0.06)], 'Chrom', segs=16)
    t.dreh(cx, cz, [(0, h - tief + 0.07), (1.1, h - tief + 0.07), (0, h - tief + 0.08)], 'Kunststoff', segs=12)
    # Wasserhahn: hinter dem Becken, Schwanenhals nach vorn
    w = wand_richtung(z, m)
    vorn = V((-w[0], 0, -w[1]))
    fb = z.finde('fensterbank')
    basis = V((cx, h, cz)) - vorn * (ht - 1.6)
    if fb:   # nicht unter die Fensterbank
        bis = fb['z'] + fb['t'] / 2 if w == (0, -1) else None
        if bis is not None and basis.z < bis + 1.6:
            basis.z = bis + 1.6
    t.dreh(basis.x, basis.z, [(0, h), (1.7, h), (1.7, h + 0.6), (1.1, h + 1.0), (0.9, h + 1.4), (0, h + 1.4)], 'Chrom', segs=14)
    top = h + 12.0
    pts = [basis + V((0, 1.0, 0)), basis + V((0, top - h - 2.5, 0))]
    for k in range(1, 8):
        a = PI * k / 7
        pts.append(basis + V((0, top - h - 2.5 + math.sin(a) * 2.5, 0)) + vorn * (2.5 - math.cos(a) * 2.5))
    pts.append(basis + V((0, top - h - 4.6, 0)) + vorn * 5.0)
    t.rohr(pts, 0.6, 'Chrom', n=10)
    t.zylinder(basis + V((0, top - h - 4.6, 0)) + vorn * 5.0, basis + V((0, top - h - 5.2, 0)) + vorn * 5.0, 0.68, 'Chrom', segs=10)
    # Hebel
    hb_ = basis + V((0, 5.0, 0))
    t.zylinder(hb_ + vorn * 0.5, hb_ + vorn * 0.5 + V((0, 0.4, 0)) - vorn * 0.2 + V((w[1] if w[1] else 0, 0, 0)) * 0, 0.7, 'Chrom', segs=10)
    t.rohr([hb_ - vorn * 0.6, hb_ - vorn * 2.6 + V((0, 1.6, 0))], 0.3, 'Chrom', n=6)
    # Tropfen am Auslauf
    t.kugel(basis + V((0, top - h - 6.0, 0)) + vorn * 5.0, 0.28, 'Glas', segs=8, ringe=5, skala=(1, 1.3, 1))


def baue_fensterbank_kueche(z, m, t):
    """Fensterbank aus hellem Stein, darauf Kräutertöpfe (aus den Details)."""
    h = m['h']
    hb, ht = m['b'] / 2, m['t'] / 2
    w = wand_richtung(z, m)
    # Bank reicht bis ins Fenster (Laibung)
    tief_extra = 2.5
    t.klotz(m['x'] - w[0] * 0, m['z'] + w[1] * tief_extra / 2 * 1, hb + 2, ht + tief_extra / 2, h - 2.0, h, 'Marmor',
            r=0.4, fo=0.4, fu=0.3, n=2, m=1)
    det = m.get('details', '')
    kraeuter = []
    for name in ('Basilikum', 'Schnittlauch', 'Petersilie', 'Rosmarin', 'Thymian', 'Minze'):
        if re.search(name, det, re.I):
            kraeuter.append(name)
    if not kraeuter:
        return
    n = len(kraeuter)
    # Töpfe auf beide Seiten des Wasserhahns verteilen (Mitte bleibt frei)
    stellen = [m['x'] - hb * 0.55, m['x'] + hb * 0.55, m['x'] - hb * 0.82, m['x'] + hb * 0.82]
    rnd = random.Random(21)
    for i, name in enumerate(kraeuter):
        cx, cz = stellen[i % 4], m['z'] + 0.3
        r = 3.0
        t.dreh(cx, cz, [(0, h), (r * 0.75, h), (r, h + 4.6), (r + 0.35, h + 4.8), (r + 0.3, h + 5.6), (r - 0.2, h + 5.6),
                        (r - 0.25, h + 5.0), (0, h + 5.0)], 'Terrakotta', segs=20)
        t.dreh(cx, cz, [(0, h + 4.9), (r - 0.2, h + 4.9), (0, h + 5.15)], 'Erde', segs=14)
        y = h + 5.0
        if name == 'Schnittlauch':
            for k in range(26):
                a = rnd.uniform(0, 2 * PI)
                rr = rnd.uniform(0, r * 0.7)
                b = V((cx + math.cos(a) * rr, y, cz + math.sin(a) * rr))
                lean = V((math.cos(a), 0, math.sin(a))) * rnd.uniform(0.5, 2.6)
                L = rnd.uniform(6.5, 10.5)
                pts = [b, b + V((0, L * 0.5, 0)) + lean * 0.4, b + V((0, L, 0)) + lean]
                t.rohr(pts, [0.16, 0.14, 0.08], 'Schnittlauch', n=4, deckel=False)
                if k % 9 == 0:
                    t.kugel(pts[-1] + V((0, 0.6, 0)), 0.75, 'Bluete', segs=8, ringe=5)
        else:
            # Basilikum: Stängel mit runden, gewölbten Blättern in Etagen
            for k in range(5):
                a0 = k * 2 * PI / 5 + rnd.uniform(-0.3, 0.3)
                stiel = [V((cx + math.cos(a0) * 0.6, y, cz + math.sin(a0) * 0.6))]
                for j in range(1, 4):
                    stiel.append(stiel[-1] + V((math.cos(a0) * 0.7, 2.1, math.sin(a0) * 0.7)))
                t.rohr(stiel, 0.18, 'Stiel', n=4, deckel=False)
                for j, p in enumerate(stiel[1:]):
                    for s in (-1, 1):
                        a = a0 + s * PI / 2 + j * 0.6
                        d = V((math.cos(a), 0.35 - j * 0.05, math.sin(a))).normalized()
                        groesse = 1.9 - j * 0.35
                        blatt_rund(t, p, d, groesse, 'Basilikum')
                blatt_rund(t, stiel[-1] + V((0, 0.4, 0)), V((math.cos(a0), 1.2, math.sin(a0))).normalized(), 0.9, 'Basilikum')


def blatt_rund(t, basis, d, L, mat, segs=8, ringe=5):
    """Gewölbtes ovales Blatt (z. B. Basilikum): flache Ellipse entlang d, leicht nach unten gewölbt."""
    vs = t.kugel((0, 0, 0), 1.0, mat, segs=segs, ringe=ringe, skala=(0.55 * L, 0.12 * L, 0.5 * L))
    d = V(d).normalized()
    rot = V((0, 0, 1)).rotation_difference(d).to_matrix()
    for v in vs:
        q = v.co.copy()
        q.y -= 0.18 * L * (q.x / (0.55 * L)) ** 2   # Wölbung
        v.co = V(basis) + rot @ V((q.x, q.y, q.z + 0.5 * L))


# ================================================================== Kühlschrank
MAT.update({
    'Schublade':   dict(f='#d9efe6', r=0.1, a=0.35, d=True),
    'Gurke':       dict(f='#4c8a34', r=0.4, k=0.4),
    'Torte':       dict(f='#f7e6d0', r=0.6),
    'Erdbeere':    dict(f='#e03a3e', r=0.3, k=0.6),
    'Gurkenglas':  dict(f='#9db54a', r=0.2, k=0.6),
    'Folie':       dict(f='#dfe3e6', r=0.2, m=1.0),
})


def glas(t, x, zz, y, r, hoch, inhalt, deckel='Topf1', voll=0.8, segs=16):
    """Schraubglas mit Inhalt und Deckel."""
    t.dreh(x, zz, [(0, y), (r - 0.3, y), (r, y + 0.4), (r, y + hoch - 0.9), (r * 0.82, y + hoch - 0.5), (0, y + hoch - 0.5)],
           'GlasKanne', segs=segs)
    t.dreh(x, zz, [(0, y + 0.15), (r - 0.15, y + 0.15), (r - 0.15, y + (hoch - 1) * voll), (0, y + (hoch - 1) * voll)],
           inhalt, segs=segs)
    t.dreh(x, zz, [(0, y + hoch - 0.6), (r * 0.86, y + hoch - 0.6), (r * 0.88, y + hoch), (0, y + hoch + 0.05)], deckel, segs=segs)


def flasche(t, x, zz, y, r, hoch, mat, deckel='Deckel'):
    hs = hoch * 0.62
    t.dreh(x, zz, [(0, y), (r - 0.3, y), (r, y + 0.4), (r, y + hs), (r * 0.45, y + hoch * 0.82), (r * 0.4, y + hoch - 0.8),
                   (0, y + hoch - 0.8)], mat, segs=14)
    t.dreh(x, zz, [(0, y + hoch - 0.9), (r * 0.48, y + hoch - 0.9), (r * 0.48, y + hoch), (0, y + hoch)], deckel, segs=10)


def becher(t, x, zz, y, r, hoch, mat):
    """Joghurtbecher mit Alufolien-Deckel."""
    t.dreh(x, zz, [(0, y), (r * 0.8, y), (r, y + hoch), (r + 0.15, y + hoch), (r + 0.15, y + hoch + 0.08), (0, y + hoch + 0.1)],
           mat, segs=14, mats=[mat, mat, mat, mat, 'Folie'])


def butterdose(t, x, zz, y, dreh=0.0):
    t.klotz(x, zz, 3.4, 2.4, y, y + 0.5, 'GlasKanne', r=0.8, fo=0.2, n=2, m=1, dreh=dreh)
    t.klotz(x, zz, 2.6, 1.6, y + 0.5, y + 2.2, 'Butter', r=0.3, fo=0.3, n=2, m=1, dreh=dreh)


def baue_kuehlschrank(z, m, t):
    """French-Door-Kühlschrank in Mint: Gehäuse, weißes Inneres mit Licht, Glasböden aus den Details,
    Gemüseschubladen, beide Türen offen (so weit, dass keine Strecke berührt wird), Magnete und Kinderzeichnung."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    wd = 1.6   # Wandstärke
    # Sockel, Seiten, Rückwand, Deckel
    R.klotz(t, 0, 1.0, hb - 0.4, ht - 1.0, 0, 3.0, 'Sockel', r=0.5, n=1)
    for su in (-1, 1):
        R.klotz(t, su * (hb - wd / 2), 0, wd / 2, ht, 3.0, h - 3.5, 'Kuehlschrank', r=0.4, fo=0.2, n=1, m=1)
        R.klotz(t, su * (hb - wd - 0.2), 0.3, 0.2, ht - 0.3, 3.0, h - 3.5, 'KuehlInnen', n=0)
    R.klotz(t, 0, ht - wd / 2, hb, wd / 2, 3.0, h - 3.5, 'Kuehlschrank', r=0.3, n=1)
    R.klotz(t, 0, ht - wd - 0.2, hb - wd, 0.2, 3.0, h - 3.5, 'KuehlInnen', n=0)
    R.klotz(t, 0, 0, hb, ht, h - 3.5, h, 'Kuehlschrank', r=2.2, fo=1.6, fu=0.3, n=4, m=3)   # Oberseite genau auf h
    R.klotz(t, 0, 0.3, hb - wd, ht - 0.3, h - 3.9, h - 3.5, 'KuehlInnen', n=0)
    R.klotz(t, 0, 0.2, hb - wd, ht - 0.2, 3.0, 4.2, 'KuehlInnen', n=0)
    # Licht oben
    R.klotz(t, 0, ht - 6, 7, 3, h - 5.0, h - 3.9, 'Kuehllicht', r=1.0, n=2)
    # Glasböden (der befahrene gehört zum Möbel 'kuehlfach')
    mt = re.search(r'Glasböden bei h ([\d /,]+)', m.get('details', ''))
    boeden = [float(x) for x in re.findall(r'\d+', mt.group(1))] if mt else [15, 30, 46, 62, 78]
    eigene = []
    for b in boeden:
        if any(o is not m and o['art'] == 'tisch' and abs(o['h'] - b) < 0.5 and abs(o['x'] - m['x']) < hb and abs(o['z'] - m['z']) < ht
               for o in z.moebel):
            continue
        eigene.append(b)
        glasboden(t, R, b, hb - wd, ht)
    # Gemüseschubladen unter dem untersten Boden
    unten = min(boeden)
    for su in (-1, 1):
        uu = su * (hb - wd) / 2
        R.klotz(t, uu, 0.5, (hb - wd) / 2 - 0.6, ht - 3.0, 4.3, unten - 1.6, 'Schublade', r=1.0, fo=0.5, n=2, m=1)
        R.klotz(t, uu, -ht + 2.6, (hb - wd) / 2 - 2.0, 0.3, unten - 3.8, unten - 2.4, 'Chrom', r=0.2, n=1)
    rnd = random.Random(17)
    # Gemüse: Möhren, Salat, Tomaten
    p = R.p(-(hb - wd) / 2, 4.3, 0)
    t.kugel((p.x, 9.0, p.z + 2), 4.6, 'Salat', segs=12, ringe=8, skala=(1, 0.95, 1))
    for k in range(3):
        q = R.p(-(hb - wd) / 2 + rnd.uniform(-5, 5), 0, rnd.uniform(-9, -4))
        t.kugel((q.x, 6.2, q.z), 1.7, 'Tomate', segs=10, ringe=6, skala=(1, 0.85, 1))
    for k in range(4):
        q0 = R.p((hb - wd) / 2 - 5 + k * 2.6, 5.4, -ht + 6)
        q1 = R.p((hb - wd) / 2 - 4.5 + k * 2.4, 6.0 + k * 0.2, ht - 8)
        t.zylinder(q0, q1, 0.2, 'Karotte', segs=8, r2=0.95)
        t.rohr([q1, q1 + (q1 - q0).normalized() * 1.5 + V((0, 0.8, 0))], 0.35, 'Salat', n=5)
    # Inhalt der eigenen Böden (nicht auf dem befahrenen)
    ui = hb - wd - 1.2
    for b in eigene:
        oben = min([x for x in boeden if x > b] + [h - 4])
        platz = oben - b - 0.8
        if b == min(boeden):
            # Erdbeertorte auf dem Tortenteller
            p = R.p(-ui * 0.45, b, -ht * 0.15)
            t.dreh(p.x, p.z, [(0, b), (2.5, b), (2.0, b + 1.6), (6.0, b + 2.0), (6.6, b + 2.4), (0, b + 2.4)], 'Porzellan', segs=24)
            t.dreh(p.x, p.z, [(0, b + 2.4), (5.2, b + 2.4), (5.4, b + 3.0), (5.4, b + 6.6), (5.0, b + 7.0), (0, b + 7.0)], 'Torte', segs=24)
            for k in range(8):
                a = 2 * PI * k / 8
                t.kugel((p.x + math.cos(a) * 3.8, b + 7.6, p.z + math.sin(a) * 3.8), 0.95, 'Erdbeere', segs=8, ringe=5, skala=(1, 1.2, 1))
            t.kugel((p.x, b + 7.8, p.z), 1.1, 'Erdbeere', segs=8, ringe=5, skala=(1, 1.2, 1))
            q = R.p(ui * 0.55, b, -ht * 0.1)
            glas(t, q.x, q.z, b, 2.2, min(platz, 7.0), 'Marmelade', 'Gingham')
            q = R.p(ui * 0.55 - 6, b, ht * 0.3)
            glas(t, q.x, q.z, b, 2.6, min(platz, 9.0), 'Gurkenglas', 'Topf2')
        elif platz > 12 and b == sorted(eigene)[2 if len(eigene) > 3 else 1]:
            # Schüssel mit Eiern, liegende Flasche, Dose mit Suppe von gestern
            q = R.p(-ui * 0.5, b, -ht * 0.1)
            t.dreh(q.x, q.z, [(0, b), (2.0, b), (4.4, b + 2.6), (4.2, b + 2.8), (1.8, b + 0.4), (0, b + 0.4)], 'Topf2', segs=20)
            for k in range(5):
                a = k * 2 * PI / 5
                t.kugel((q.x + math.cos(a) * 1.9, b + 2.1 + (k % 2) * 0.3, q.z + math.sin(a) * 1.9), 1.15, 'Ei', segs=10, ringe=6,
                        skala=(1, 1.25, 1))
            q0, q1 = R.p(ui * 0.1, b + 1.9, -ht * 0.45), R.p(ui * 0.1 + 1, b + 1.9, ht * 0.35)
            t.zylinder(q0, q1, 1.9, 'Gurkenglas', segs=14, rund=0.6)
            t.zylinder(q1, q1 + (q1 - q0).normalized() * 3.5, 0.8, 'Gurkenglas', segs=10)
            q = R.p(ui * 0.6, b, 0)
            R.klotz(t, ui * 0.6, -ht * 0.05, 4.2, 4.6, b, b + 4.2, 'Schublade', r=1.0, fo=0.5, n=2, m=1)
            R.klotz(t, ui * 0.6, -ht * 0.05, 3.6, 4.0, b + 0.3, b + 3.0, 'Suppe', r=0.8, n=2, m=1)
            R.klotz(t, ui * 0.6, -ht * 0.05, 4.4, 4.8, b + 4.2, b + 5.0, 'Topf1', r=1.1, fo=0.4, n=2, m=1)
        elif platz > 12:
            q = R.p(-ui * 0.6, b, ht * 0.2)
            flasche(t, q.x, q.z, b, 2.0, min(platz - 0.5, 14.5), 'Saft')
            for k in range(3):
                q = R.p(-ui * 0.1 + k * 3.8, b, -ht * 0.35)
                becher(t, q.x, q.z, b, 1.6, 3.4, ['Joghurt', 'Kissen2', 'Kissen4'][k])
            q = R.p(ui * 0.55, b, 0)
            t.klotz(q.x, q.z, 4.0, 3.0, b, b + 0.6, 'Porzellan', r=1.5, fo=0.2, n=3, m=1)
            vs = t.kugel((q.x, b + 0.6, q.z), 3.0, 'Kaese', segs=3, ringe=2)
            t.klotz(q.x - 0.5, q.z + 0.3, 3.0, 2.0, b + 0.6, b + 3.4, 'Kaese', r=0.3, fo=0.2, n=1, m=1, dreh=0.4)
        else:
            for k in range(4):
                q = R.p(-ui * 0.6 + k * 4.5, b, ht * 0.1 * (1 if k % 2 else -1))
                glas(t, q.x, q.z, b, 1.6, min(platz, 5.5), ['Marmelade', 'Senf', 'Gurkenglas', 'Kaese'][k], ['Topf1', 'Gold', 'Topf2', 'Weiss'][k])
    # Türen
    tueren(z, m, t, R)
    # Kinderzeichnung und Magnete an der Außenseite, die zum Raum zeigt
    kinderzeichnung_am_kuehlschrank(z, m, t, R)


def glasboden(t, R, b, hu, ht):
    R.klotz(t, 0, -0.5, hu, ht - 2.5, b - 0.6, b, 'GlasBoden', r=0.4, n=1)
    R.klotz(t, 0, -ht + 2.2, hu, 0.4, b - 1.2, b, 'Chrom', r=0.2, n=1)


def tuer_offen(z, m, scharnier, d_zu, innen_zu, breite, dicke, y0, y1):
    """Größter Öffnungswinkel (in 5°-Schritten, 90° bevorzugt), bei dem das Türblatt keine Strecke berührt."""
    beste = None
    for grad in [90, 95, 100, 85, 105, 110, 115, 120, 125, 130, 135, 140, 80, 75, 70]:
        a = math.radians(grad) * (1 if (d_zu[0] * innen_zu[1] - d_zu[1] * innen_zu[0]) < 0 else -1)
        cs, sn = math.cos(a), math.sin(a)
        d = (d_zu[0] * cs - d_zu[1] * sn, d_zu[0] * sn + d_zu[1] * cs)
        o = (innen_zu[0] * cs - innen_zu[1] * sn, innen_zu[0] * sn + innen_zu[1] * cs)
        ok = True
        for s in [k / 8 for k in range(2, 9)]:
            for q in (0.3, dicke + 0.3):
                x = scharnier[0] + d[0] * breite * s + o[0] * q
                zz = scharnier[1] + d[1] * breite * s + o[1] * q
                if not z.frei(x, zz, y0, y1, r=0.0) or not (1 < x < z.B - 1 and 1 < zz < z.T - 1):
                    ok = False
                    break
            if not ok:
                break
        if ok:
            return d, o
    return None


def tueren(z, m, t, R):
    hb, ht = R.breite / 2, R.tiefe / 2
    dicke = 3.2
    y0, y1 = 3.4, m['h'] - 4.0
    for su in (-1, 1):
        scharnier = R.xz(su * hb, -ht)
        d_zu = (-su * R.a[0], -su * R.a[1])     # geschlossen: zur Mitte
        innen_zu = (R.d[0], R.d[1])            # geschlossen: Innenseite zum Gehäuse
        lage = tuer_offen(z, m, scharnier, d_zu, innen_zu, hb, dicke, y0, y1)
        if lage is None:
            continue
        d, o = lage
        breite = hb - 0.3
        dreh = math.atan2(d[1], d[0])
        cx = scharnier[0] + d[0] * breite / 2 + o[0] * dicke / 2
        cz = scharnier[1] + d[1] * breite / 2 + o[1] * dicke / 2
        t.klotz(cx, cz, breite / 2, dicke / 2, y0, y1, 'Kuehlschrank', r=1.2, fo=1.2, fu=0.8, n=3, m=2, dreh=dreh)
        # Innenverkleidung mit Dichtung
        ci = (cx + o[0] * (dicke / 2 + 0.15), cz + o[1] * (dicke / 2 + 0.15))
        t.klotz(ci[0], ci[1], breite / 2 - 0.6, 0.2, y0 + 0.6, y1 - 0.6, 'Dichtung', r=0.3, n=1, dreh=dreh)
        t.klotz(ci[0] + o[0] * 0.25, ci[1] + o[1] * 0.25, breite / 2 - 1.6, 0.15, y0 + 1.6, y1 - 1.6, 'KuehlInnen', r=0.3, n=1, dreh=dreh)
        # Türfächer mit Flaschen (ragen nur wenig heraus)
        def P(s, q, y):
            return V((scharnier[0] + d[0] * s + o[0] * q, y, scharnier[1] + d[1] * s + o[1] * q))
        for k, yb in enumerate((14.0, 40.0, 62.0)):
            if yb + 9 > y1:
                continue
            q0 = dicke + 0.5
            mitte = P(breite / 2, q0 + 1.3, 0)
            t.klotz(mitte.x, mitte.z, breite / 2 - 2.5, 1.3, yb, yb + 3.2, 'Schublade', r=0.4, fo=0.3, n=2, m=1, dreh=dreh)
            t.klotz(mitte.x, mitte.z, breite / 2 - 2.5, 1.3, yb - 0.4, yb, 'KuehlInnen', r=0.4, n=1, dreh=dreh)
            inhalt = [('Milch', 1.15, 12.5), ('Saft', 1.1, 11.0), ('Kissen3', 0.95, 8.5), ('Gurkenglas', 1.0, 7.0)]
            for j in range(3):
                mat, rr, hh = inhalt[(k + j + (su > 0)) % 4]
                q = P(4.0 + j * (breite - 8) / 2, q0 + 1.3, 0)
                if k == 2:
                    hh = min(hh, y1 - yb - 1)
                flasche(t, q.x, q.z, yb, rr, hh, mat, ['Deckel', 'Topf1', 'Topf2'][j])
        # Griffstange außen an der freien Kante
        g0, g1 = P(breite - 2.5, -1.8, 38), P(breite - 2.5, -1.8, 66)
        t.zylinder(g0, g1, 0.55, 'Chrom', segs=10, rund=0.3)
        for yy in (39.5, 64.5):
            t.zylinder(P(breite - 2.5, 0, yy), P(breite - 2.5, -1.8, yy), 0.4, 'Chrom', segs=8)
        # zwei Magnete auf der Außenseite
        for j, (s, yy, mt) in enumerate(((breite * 0.4, 72, 'Magnet2'), (breite * 0.65, 56, 'Magnet3'))):
            q = P(s, -0.15, yy)
            n = V((-o[0], 0, -o[1]))
            t.dreh(0, 0, [(0, 0), (1.3, 0), (1.2, 0.5), (0.7, 0.9), (0, 1.0)], mt, segs=12, achse=(q, n))


def kinderzeichnung_am_kuehlschrank(z, m, t, R):
    """Kinderzeichnung (Haus, Sonne, Wiese und ein kleines rotes Auto, keine Schrift) mit Magneten
    an der Seitenwand, die am weitesten in den Raum zeigt."""
    hb, ht = R.breite / 2, R.tiefe / 2
    # welche Seite ist frei (keine Strecke direkt davor) und zeigt am weitesten in den Raum?
    beste = None
    for su in (-1, 1):
        frei = all(z.frei(*R.xz(su * (hb + k), w), 40, 70, r=0.5) for k in (2, 6, 10) for w in (-ht * 0.6, 0, ht * 0.6))
        x, zz = R.xz(su * (hb + 3), 0)
        if not (3 < x < z.B - 3 and 3 < zz < z.T - 3):
            continue
        weite = (z.B - x) if R.a[0] * su > 0.5 else (x if R.a[0] * su < -0.5 else ((z.T - zz) if R.a[1] * su > 0 else zz))
        wert = weite + (1000 if frei else 0)
        if beste is None or wert > beste[0]:
            beste = (wert, su)
    if not beste:
        return
    su = beste[1]
    n = V((R.a[0] * su, 0, R.a[1] * su))
    o = R.p(su * hb, 0, -ht * 0.2)
    u = rechts_von(n)
    yc, bw, bh = 56.0, 14.0, 17.0
    vorn = 0.0
    def F(pts, off, mat):
        return deko_flaeche(t, o + u * vorn, n, u, pts, off, mat)
    blatt = [(-bw / 2, yc - bh / 2), (bw / 2, yc - bh / 2 + 0.3), (bw / 2 - 0.2, yc + bh / 2), (-bw / 2 + 0.2, yc + bh / 2 - 0.2)]
    F(blatt, 0.05, 'Papier')
    # Wiese
    F([(-bw / 2 + 0.6, yc - bh / 2 + 0.6), (bw / 2 - 0.6, yc - bh / 2 + 0.8), (bw / 2 - 0.6, yc - bh / 2 + 3.4),
       (0, yc - bh / 2 + 4.2), (-bw / 2 + 0.6, yc - bh / 2 + 3.0)], 0.07, 'Wachs3')
    # Haus mit Dach und Tür
    hx, hy = -2.6, yc - bh / 2 + 3.6
    F([(hx - 3, hy), (hx + 3, hy), (hx + 3, hy + 5), (hx - 3, hy + 5)], 0.09, 'Wachs2')
    F([(hx - 3.8, hy + 5), (hx + 3.8, hy + 5), (hx, hy + 8.2)], 0.09, 'Nuss')
    F([(hx - 0.8, hy), (hx + 0.8, hy), (hx + 0.8, hy + 2.8), (hx - 0.8, hy + 2.8)], 0.11, 'Wachs1')
    F([(hx + 1.2, hy + 2.6), (hx + 2.4, hy + 2.6), (hx + 2.4, hy + 3.8), (hx + 1.2, hy + 3.8)], 0.11, 'Wachs4')
    # Sonne mit Strahlen
    sx, sy = 3.6, yc + bh / 2 - 3.6
    F(kreis_pts(sx, sy, 1.8, 14), 0.09, 'Wachs1')
    for k in range(9):
        a = 2 * PI * k / 9
        F([(sx + math.cos(a) * 2.3 - math.sin(a) * 0.18, sy + math.sin(a) * 2.3 + math.cos(a) * 0.18),
           (sx + math.cos(a) * 2.3 + math.sin(a) * 0.18, sy + math.sin(a) * 2.3 - math.cos(a) * 0.18),
           (sx + math.cos(a) * 3.3, sy + math.sin(a) * 3.3)], 0.09, 'Wachs1')
    # kleines rotes Auto auf der Wiese
    ax, ay = 3.4, yc - bh / 2 + 2.6
    F([(ax - 2.4, ay + 0.6), (ax + 2.4, ay + 0.6), (ax + 2.3, ay + 1.8), (ax + 1.0, ay + 1.9), (ax + 0.5, ay + 2.9),
       (ax - 1.3, ay + 2.9), (ax - 1.9, ay + 1.9), (ax - 2.4, ay + 1.8)], 0.11, 'Wachs2')
    for dx in (-1.4, 1.4):
        F(kreis_pts(ax + dx, ay + 0.6, 0.7, 10), 0.13, 'Kunststoff')
    # Wolke
    for j, (dx, dy, rr) in enumerate(((-4.0, yc + 4.8, 1.2), (-2.6, yc + 5.3, 1.5), (-1.2, yc + 4.8, 1.1))):
        F(kreis_pts(dx, dy, rr, 12), 0.09 + 0.012 * j, 'Wachs4')
    # Magnete an den Ecken: ein Erdbeer-Magnet und ein runder
    for (pu, pv, mt) in ((-bw / 2 + 1.2, yc + bh / 2 - 1.0, 'Erdbeere'), (bw / 2 - 1.2, yc + bh / 2 - 1.2, 'Magnet4')):
        q = o + u * (vorn + pu) + V((0, pv, 0)) + n * 0.15
        t.dreh(0, 0, [(0, 0), (1.25, 0), (1.15, 0.55), (0.6, 0.95), (0, 1.05)], mt, segs=12, achse=(q, n))
    # zweites, kleines Bild (blauer Himmel mit Regenbogen) darunter, schief
    yc2 = yc - bh / 2 - 7.5
    pts = [(-5.0, yc2 - 4.5), (5.2, yc2 - 4.0), (4.9, yc2 + 4.3), (-5.2, yc2 + 3.8)]
    F(pts, 0.05, 'Bild5')
    for k, mt in enumerate(('Wachs2', 'Wachs1', 'Wachs3', 'Wachs4')):
        rr = 3.8 - k * 0.7
        bogen = [(math.cos(PI * j / 12) * rr, yc2 - 2.5 + math.sin(PI * j / 12) * rr) for j in range(13)]
        innen = [(math.cos(PI * j / 12) * (rr - 0.6), yc2 - 2.5 + math.sin(PI * j / 12) * (rr - 0.6)) for j in reversed(range(13))]
        F(bogen + innen, 0.07 + k * 0.01, mt)
    q = o + u * (vorn + 0) + V((0, yc2 + 3.4, 0)) + n * 0.15
    t.dreh(0, 0, [(0, 0), (1.1, 0), (1.0, 0.5), (0.5, 0.85), (0, 0.95)], 'Magnet1', segs=12, achse=(q, n))


def baue_kuehlfach(z, m, t):
    """Befahrener Glasboden (Oberseite genau auf h), darauf Milch, Butter und Joghurt nur abseits der Fahrbahn."""
    h = m['h']
    ks = None
    for o in z.moebel:
        if o is not m and abs(o['x'] - m['x']) < o['b'] / 2 and abs(o['z'] - m['z']) < o['t'] / 2 and o['h'] > h:
            ks = o
    hinten = wand_richtung(z, ks or m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    R.klotz(t, 0, 0, hb, ht, h - 0.6, h, 'GlasBoden', r=0.4, fo=0.05, n=1, m=1)
    R.klotz(t, 0, -ht + 0.5, hb, 0.5, h - 1.4, h, 'Chrom', r=0.2, fo=0.05, n=1, m=1)
    x0, x1, z0, z1 = m['x'] - hb + 0.5, m['x'] + hb - 0.5, m['z'] - ht + 0.5, m['z'] + ht - 0.5
    if abs(hinten[0]) > 0.5:
        x0, x1, z0, z1 = m['x'] - ht + 0.5, m['x'] + ht - 0.5, m['z'] - hb + 0.5, m['z'] + hb - 0.5
    oben = 15.0
    belegt = []
    def setze(r, hoch, bevorzugt):
        kand = sorted(raster(x0, x1, z0, z1, 0.75), key=lambda p: math.hypot(p[0] - bevorzugt[0], p[1] - bevorzugt[1]))
        for x, zz in kand:
            if x - r < x0 or x + r > x1 or zz - r < z0 or zz + r > z1:
                continue
            if any(math.hypot(x - bx, zz - bz) < r + br + 0.4 for bx, bz, br in belegt):
                continue
            if z.frei(x, zz, h, h + hoch, r=r):
                belegt.append((x, zz, r))
                return x, zz
        return None
    mitte = (m['x'], m['z'])
    p = setze(2.3, 12, mitte)
    if p:   # Milchflasche aus Glas mit Kronkorken
        x, zz = p
        t.dreh(x, zz, [(0, h), (2.0, h), (2.3, h + 0.5), (2.3, h + 6.5), (1.4, h + 9.0), (1.0, h + 10.6), (1.15, h + 11.0),
                       (0, h + 11.1)], 'GlasKanne', segs=16)
        t.dreh(x, zz, [(0, h + 0.15), (2.05, h + 0.15), (2.15, h + 0.5), (2.15, h + 6.3), (1.4, h + 8.6), (0, h + 8.6)], 'Milch', segs=16)
        t.dreh(x, zz, [(0, h + 10.9), (1.2, h + 10.9), (1.2, h + 11.4), (0, h + 11.45)], 'Topf2', segs=12)
    hinten_p = R.p(0, 0, ht - 3)
    p = setze(3.6, 3, (hinten_p.x, hinten_p.z))
    if p:
        butterdose(t, p[0], p[1], h, dreh=0.0)
    for ecke in (-1, 1):
        q = R.p(ecke * (hb - 2.5), 0, ht - 2.5)
        p = setze(1.9, 8, (q.x, q.z))
        if p:
            becher(t, p[0], p[1], h, 1.6, 3.4, 'Joghurt' if ecke < 0 else 'Kissen2')
            becher(t, p[0], p[1], h + 3.55, 1.6, 3.4, 'Kissen4' if ecke < 0 else 'Joghurt')


# ================================================================== Insel, Vorratsschrank
def baue_insel(z, m, t):
    """Freistehende Kücheninsel in Salbeigrün: Fronten auf beiden Längsseiten, Eichenplatte genau auf h,
    Obstschale und Brotkasten nur dort, wo keine Strecke fährt."""
    h = m['h']
    lang_x = m['b'] >= m['t']
    pd = 3.0
    sockel = 4.0
    x0, x1, z0, z1 = m['x'] - m['b'] / 2, m['x'] + m['b'] / 2, m['z'] - m['t'] / 2, m['z'] + m['t'] / 2
    platte_mit_loch(t, x0, x1, z0, z1, h - pd, h, 'Platte')
    t.klotz(m['x'], m['z'], m['b'] / 2 - 2.5, m['t'] / 2 - 2.5, 0, sockel, 'Sockel', r=0.3, n=1)
    t.klotz(m['x'], m['z'], m['b'] / 2 - 1.0, m['t'] / 2 - 1.0, sockel, h - pd, 'Insel', r=0.5, n=1)
    for hinten in (((0, 1), (0, -1)) if lang_x else ((1, 0), (-1, 0))):
        R = Rahmen(m, hinten)
        hb = R.breite / 2
        n = max(2, round(R.breite / 28))
        bw = (R.breite - 2.0) / n
        plan = []
        for k in range(n):
            plan.append(('schub', bw, 3) if k % 2 == 0 else ('tuer', bw, 1))
        # Fronten sitzen 1 hinter der Plattenkante
        R2 = Rahmen(dict(m, b=m['b'] - (0 if lang_x else 2.0), t=m['t'] - (2.0 if lang_x else 0)), hinten)
        fronten(t, R2, plan, sockel + 0.5, h - pd - 0.5, mat='Insel', griffmat='Messing', u_start=-hb + 1.0)
    # Stirnseiten: Rahmenleiste
    for s in (-1, 1):
        if lang_x:
            t.klotz(m['x'] + s * (m['b'] / 2 - 0.6), m['z'], 0.6, m['t'] / 2 - 0.4, sockel, h - pd, 'Insel', r=0.3, fo=0.2, n=1, m=1)
        else:
            t.klotz(m['x'], m['z'] + s * (m['t'] / 2 - 0.6), m['b'] / 2 - 0.4, 0.6, sockel, h - pd, 'Insel', r=0.3, fo=0.2, n=1, m=1)
    det = m.get('details', '')
    ziel = []
    if re.search('obst', det, re.I):
        ziel.append(('obst', 5.6, 8))
    if re.search('brot', det, re.I):
        ziel.append(('brot', 5.5, 9))
    if re.search('rühr|schüssel', det, re.I):
        ziel.append(('ruehr', 5.0, 9))
    belegt = []
    kand = raster(x0 + 1, x1 - 1, z0 + 1, z1 - 1, 1.0)
    # an den Enden zuerst
    kand.sort(key=lambda p: -abs(p[0] - m['x']) if lang_x else -abs(p[1] - m['z']))
    for art, r, hoch in ziel:
        for x, zz in kand:
            if not (x0 + r <= x <= x1 - r and z0 + r <= zz <= z1 - r):
                continue
            if any(math.hypot(x - bx, zz - bz) < r + br + 1 for bx, bz, br in belegt):
                continue
            if z.frei(x, zz, h, h + hoch, r=r):
                belegt.append((x, zz, r))
                if art == 'obst':
                    obstschale(t, x, zz, h)
                elif art == 'brot':
                    brotkasten(t, x, zz, h, lang_x)
                break


def obstschale(t, cx, cz, h):
    t.dreh(cx, cz, [(0, h), (2.0, h), (2.4, h + 0.8), (4.5, h + 2.0), (5.4, h + 3.6), (5.0, h + 3.7), (4.1, h + 2.3), (0, h + 1.2)],
           'Keramik', segs=22)
    for i, (mt, r) in enumerate([('Apfel', 1.6), ('Orange', 1.8), ('Apfel', 1.5), ('Orange', 1.7), ('Tomate', 1.3)]):
        a = i * 1.35
        p = (cx + math.cos(a) * 2.3, h + 2.9 + (0.6 if i == 4 else 0), cz + math.sin(a) * 2.3)
        t.kugel(p, r, 'Apfel' if mt == 'Tomate' else mt, segs=10, ringe=6)
        t.zylinder((p[0], p[1] + r * 0.9, p[2]), (p[0] + 0.2, p[1] + r * 1.25, p[2]), 0.15, 'Rinde', segs=4)
    pts = [(cx - 3.5 + i * 1.4, h + 4.4 + math.sin(i / 5 * PI) * 0.8, cz + 0.5 - math.sin(i / 5 * PI) * 1.2) for i in range(6)]
    t.rohr(pts, [0.35, 0.8, 0.95, 0.95, 0.8, 0.3], 'Banane', n=6)


def brotkasten(t, cx, cz, h, lang_x):
    """Brotkasten aus Holz mit runder Rollklappe."""
    hb, ht = (5.0, 3.8) if lang_x else (3.8, 5.0)
    t.klotz(cx, cz, hb, ht, h, h + 0.6, 'Nuss', r=0.6, fo=0.3, n=2, m=1)
    ax = V((1, 0, 0)) if not lang_x else V((0, 0, 1))
    # Rundes Dach als liegender Halbzylinder
    lang = (hb if not lang_x else ht) * 2 - 0.4
    o = V((cx, h + 0.6, cz)) - ax * (lang / 2)
    prof_r = (ht if not lang_x else hb)
    vs = t.dreh(0, 0, [(0, 0), (prof_r, 0), (prof_r, lang), (0, lang)], 'EicheHell', segs=20, achse=(o, ax))
    for v in vs:
        if v.co.y < h + 0.6:
            v.co.y = h + 0.6
    t.klotz(cx, cz, hb - 0.2, ht - 0.2, h + 0.6, h + 0.65, 'EicheHell', n=0, unten=False)


def baue_hochschrank(z, m, t):
    """Vorratsschrank: zwei hohe Türen, oben zwei kleine, Messingknöpfe; obendrauf ein Korb; Besen und Kehrschaufel daneben."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    R.klotz(t, 0, 1.5, hb - 0.5, ht - 1.5, 0, 4.0, 'Sockel', r=0.3, n=0)
    R.klotz(t, 0, 0.6, hb, ht - 0.6, 4.0, h - 2.0, 'Schrank', r=0.4, n=1)
    R.klotz(t, 0, -0.3, hb + 0.4, ht + 0.3, h - 2.0, h, 'Schrank', r=0.6, fo=0.5, fu=0.3, n=2, m=1)
    fd = 0.45
    w = -ht + 1.2
    teilung = h - 24
    for su in (-1, 1):
        u = su * hb / 2
        R.klotz(t, u, w - fd, hb / 2 - 0.35, fd, 4.5, teilung - 0.3, 'Schrank', r=0.3, fo=0.28, fu=0.28, n=2, m=1)
        R.klotz(t, u, w - fd, hb / 2 - 0.35, fd, teilung + 0.3, h - 2.5, 'Schrank', r=0.3, fo=0.28, fu=0.28, n=2, m=1)
        # Kassetten (Füllungen) für Landhauscharme
        for y0, y1 in ((10, teilung * 0.45), (teilung * 0.52, teilung - 6)):
            R.klotz(t, u, w - 2 * fd - 0.12, hb / 2 - 4.0, 0.12, y0, y1, 'Schrank', r=0.4, fo=0.1, n=1, m=1)
        knopf(t, R, -su * 2.5 + 0 * u, 52, w - 2 * fd)
        knopf(t, R, -su * 2.5, teilung + 4, w - 2 * fd)
    # Korb obendrauf
    p = R.p(-hb * 0.35, h, 0)
    t.dreh(p.x, p.z, [(0, h), (7.0, h), (7.8, h + 6.5), (8.0, h + 7.0), (7.4, h + 7.0), (7.2, h + 6.4), (6.6, h + 0.6), (0, h + 0.6)],
           'Weide', segs=28, welle=(0.03, 14))
    # Besen und Kehrschaufel an der freien Seite
    for su in (1, -1):
        bx, bz = R.xz(su * (hb + 4.0), -ht + 9)
        if 4 < bx < z.B - 4 and 4 < bz < z.T - 4 and z.frei(bx, bz, 0, 80, r=4) and z.frei_moebel(bx, bz, 3, ausser=(m['id'],)):
            besen(t, R, su, hb, ht)
            break


def besen(t, R, su, hb, ht):
    fuss = R.p(su * (hb + 5.2), 0.0, -ht + 9)
    kopf = R.p(su * (hb + 0.9), 72, -ht + 7)
    d = (kopf - fuss).normalized()
    t.zylinder(fuss + d * 3.0, kopf, 0.55, 'Buche', segs=8, rund=0.3)
    t.kugel(kopf, 0.75, 'Topf1', segs=8, ringe=5)
    # Besenkopf: Holzrücken und Borsten (quer zur Wand)
    quer = V((R.d[0], 0, R.d[1]))
    mitte = fuss + d * 2.6
    for j, (mat, hh, y0, br) in enumerate((('Topf1', 1.2, 2.4, 1.3), ('Besen', 2.6, 0.0, 1.6))):
        c = fuss + V((0, y0 + hh / 2, 0))
        t.klotz(c.x, c.z, (5.2 if abs(R.d[0]) > 0.5 else br), (br if abs(R.d[0]) > 0.5 else 5.2), y0 if j else 2.4, (y0 + hh) if j else 3.6,
                mat, r=0.6, fo=0.4, fu=0.1, n=2, m=1)
    # Kehrschaufel lehnt daneben
    s = R.p(su * (hb + 2.0), 0, -ht + 17)
    vs = t.klotz(s.x, s.z, (0.25 if abs(R.d[0]) < 0.5 else 4.0), (4.0 if abs(R.d[0]) < 0.5 else 0.25), 0.0, 9.0, 'Topf2', r=0.2, fo=0.2, n=1, m=1)
    t.drehe(vs, s, (R.d[0], 0, R.d[1]), math.radians(-14 * su))


# ================================================================== Essplatz
def baue_esstisch_kueche(z, m, t):
    """Eichentisch mit gedrechselten Beinen, Tischläufer, Kerze und Frühstück an der freien Seite."""
    baue_esstisch(z, m, t)
    h = m['h'] + 0.12
    det = m.get('details', '')
    hb, ht = m['b'] / 2, m['t'] / 2
    belegt = []
    kand = raster(m['x'] - hb + 3, m['x'] + hb - 3, m['z'] - ht + 3, m['z'] + ht - 3, 1.0)
    def setze(r, hoch, bevorzugt):
        for x, zz in sorted(kand, key=lambda p: math.hypot(p[0] - bevorzugt[0], p[1] - bevorzugt[1])):
            if abs(x - m['x']) > hb - r - 0.8 or abs(zz - m['z']) > ht - r - 0.8:
                continue
            if any(math.hypot(x - bx, zz - bz) < r + br + 0.5 for bx, bz, br in belegt):
                continue
            if z.frei(x, zz, h, h + hoch, r=r):
                belegt.append((x, zz, r))
                return x, zz
        return None
    # Frühstück: Teller mit Brötchen und Marmelade, Kaffeebecher, Eierbecher, Krümel
    bank = z.finde('bank')
    seite = (bank['z'] - m['z']) if bank else ht
    sz = 1 if seite > 0 else -1
    p = setze(5.0, 6, (m['x'] - hb * 0.25, m['z'] + sz * ht))
    if p:
        fruehstueck(t, p[0], p[1], h, sz)
    pm = setze(1.8, 6, (p[0] - 7.5, p[1] - 1.5 * sz) if p else (m['x'], m['z']))
    if pm:
        glas(t, pm[0], pm[1], h, 1.7, 4.2, 'Marmelade', 'Gingham', voll=0.65)
    p2 = setze(2.6, 9, (p[0] + 9, p[1] - sz * 1) if p else (m['x'], m['z'] + sz * ht))
    if p2:
        kaffeebecher(t, p2[0], p2[1], h, dreh=0.45)
    p3 = setze(3.5, 10, (m['x'] + hb * 0.45, m['z'] + sz * ht * 0.6))
    if p3 and re.search('kerze', det, re.I):
        kerze(t, p3[0], p3[1], h)
    p4 = setze(1.6, 6, (p[0] - 10, p[1] + 3 * sz) if p else (m['x'] - 20, m['z']))
    if p4:
        x, zz = p4
        t.dreh(x, zz, [(0, h), (1.3, h), (1.3, h + 0.4), (0.6, h + 1.0), (0.6, h + 1.6), (1.4, h + 2.4), (1.6, h + 3.6),
                       (1.4, h + 3.7), (0, h + 2.6)], 'Topf2', segs=14)
        t.kugel((x, h + 4.0, zz), 1.25, 'Ei', segs=10, ringe=7, skala=(1, 1.3, 1))


def fruehstueck(t, cx, cz, h, sz):
    t.dreh(cx, cz, [(0, h), (2.8, h), (4.6, h + 0.5), (5.0, h + 0.75), (4.7, h + 0.72), (2.8, h + 0.4), (0, h + 0.4)], 'Porzellan', segs=26)
    y = h + 0.4
    # aufgeschnittenes Brötchen, eine Hälfte mit Marmelade
    for k, (dx, dz) in enumerate(((-1.6, 0.4), (1.7, -0.5))):
        x, zz = cx + dx, cz + dz
        t.dreh(x, zz, [(0, y), (1.2, y), (1.9, y + 0.35), (2.2, y + 0.9), (2.15, y + 1.3), (2.0, y + 1.45), (0, y + 1.5)], 'Brot', segs=18)
        t.dreh(x, zz, [(0, y + 1.5), (1.95, y + 1.45), (1.0, y + 1.6), (0, y + 1.62)], 'Krume', segs=18)
        if k == 1:
            t.dreh(x, zz, [(0, y + 1.6), (1.55, y + 1.58), (1.25, y + 1.85), (0, y + 1.92)], 'Marmelade', segs=16)
    # Messer
    t.klotz(cx - 0.5, cz + 3.6 * sz, 3.6, 0.35, y + 0.05, y + 0.25, 'Edelstahl', r=0.3, n=2, dreh=0.25)
    # Marmeladenglas daneben
    # Krümel
    rnd = random.Random(31)
    for k in range(14):
        a = rnd.uniform(0, 2 * PI)
        rr = rnd.uniform(5.2, 8.5)
        s = rnd.uniform(0.15, 0.32)
        t.kugel((cx + math.cos(a) * rr, h + s * 0.45, cz + math.sin(a) * rr * 0.6), s, 'Krume' if k % 3 else 'Brot', segs=6, ringe=4,
                skala=(1.2, 0.75, 0.9))


def kaffeebecher(t, cx, cz, h, dreh=0.0):
    t.dreh(cx, cz, [(0, h), (1.9, h), (2.2, h + 0.4), (2.3, h + 5.6), (2.1, h + 5.7), (2.0, h + 1.0), (0, h + 0.9)], 'Kuehlschrank', segs=22)
    t.dreh(cx, cz, [(0, h + 4.9), (2.05, h + 4.9), (0, h + 4.92)], 'Kaffee', segs=20)
    d = V((math.cos(dreh), 0, math.sin(dreh)))
    pts = []
    for k in range(11):
        ph = PI * k / 10
        pts.append(V((cx, h + 2.9 + 1.6 * math.cos(ph), cz)) + d * (2.1 + 1.5 * math.sin(ph) ** 0.8))
    t.rohr(pts, 0.36, 'Kuehlschrank', n=8)


def kerze(t, cx, cz, h):
    t.dreh(cx, cz, [(0, h), (3.0, h), (3.1, h + 0.4), (1.2, h + 0.9), (0.9, h + 2.5), (1.6, h + 3.0), (1.7, h + 3.4), (0, h + 3.4)],
           'Messing', segs=18)
    t.dreh(cx, cz, [(0, h + 3.0), (1.2, h + 3.0), (1.2, h + 11.5), (1.0, h + 11.8), (0, h + 11.6)], 'Kerze', segs=16)
    t.zylinder((cx, h + 11.6, cz), (cx + 0.1, h + 12.4, cz), 0.08, 'Kabel', segs=4)
    # Wachstropfen
    t.rohr([(cx + 1.2, h + 11.2, cz), (cx + 1.3, h + 10.0, cz + 0.1), (cx + 1.25, h + 9.0, cz + 0.1)], [0.25, 0.22, 0.28], 'Kerze', n=5)


def baue_bank(z, m, t):
    """Sitzbank ohne Lehne: Wangen, Sitzbrett, Kissen im Vichy-Karo (Oberseite auf h)."""
    h = m['h']
    lang_x = m['b'] >= m['t']
    hb, ht = (m['b'] / 2, m['t'] / 2)
    kissen = 2.2
    sitz = h - kissen
    t.klotz(m['x'], m['z'], hb, ht, sitz - 2.0, sitz, 'Buche', r=1.0, fo=0.5, fu=0.4, n=2, m=1)
    for s in (-1, 1):
        if lang_x:
            t.klotz(m['x'] + s * (hb - 5), m['z'], 1.2, ht - 1.5, 0, sitz - 2.0, 'Buche', r=0.5, fo=0.3, n=2, m=1)
        else:
            t.klotz(m['x'], m['z'] + s * (ht - 5), hb - 1.5, 1.2, 0, sitz - 2.0, 'Buche', r=0.5, fo=0.3, n=2, m=1)
    if lang_x:
        t.klotz(m['x'], m['z'], hb - 5, 0.9, 6, 9, 'Buche', r=0.3, n=1)
    else:
        t.klotz(m['x'], m['z'], 0.9, ht - 5, 6, 9, 'Buche', r=0.3, n=1)
    # zwei Kissen, Oberseite eben auf h, Kanten weich
    n = 2
    for k in range(n):
        if lang_x:
            cx = m['x'] - hb + (k + 0.5) * m['b'] / n
            t.klotz(cx, m['z'], m['b'] / n / 2 - 0.6, ht - 0.8, sitz, h, 'Gingham', r=2.0, fo=1.0, fu=0.4, n=3, m=2, wulst=0.15)
        else:
            cz = m['z'] - ht + (k + 0.5) * m['t'] / n
            t.klotz(m['x'], cz, hb - 0.8, m['t'] / n / 2 - 0.6, sitz, h, 'Gingham', r=2.0, fo=1.0, fu=0.4, n=3, m=2, wulst=0.15)


def stuhl_lehne_paar(z, m):
    """Zu einem Stuhl die Lehne (eigenes Möbel), zu einer Lehne den Stuhl."""
    ist_lehne = re.search('lehne', m['id'] + m.get('name', ''), re.I)
    for o in z.moebel:
        if o is m:
            continue
        andere_lehne = re.search('lehne', o['id'] + o.get('name', ''), re.I)
        if bool(andere_lehne) == bool(ist_lehne):
            continue
        if not re.search('stuhl|lehne', o['id'] + o.get('name', ''), re.I):
            continue
        if abs(o['x'] - m['x']) < (o['b'] + m['b']) / 2 + 1 and abs(o['z'] - m['z']) < (o['t'] + m['t']) / 2 + 1:
            return o
    return None


def baue_kuechenstuhl(z, m, t):
    """Holzstuhl: Sitz genau auf h, vordere Beine, Streben; die hinteren Beine sind die Pfosten der Lehne."""
    h = m['h']
    le = stuhl_lehne_paar(z, m)
    if le is None:
        baue_stuhl(z, m, t)
        return
    hinten = richtung_zu(m, le)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    holz = 'Buche'
    R.klotz(t, 0, 0, hb, ht, h - 1.8, h, holz, r=2.5, fo=0.15, fu=0.4, n=4)
    ein = 2.0
    wl = w_von(R, le['x'], le['z'])
    for su in (-1, 1):
        p0 = R.p(su * (hb - ein), 0, -ht + ein - 0.4)
        p1 = R.p(su * (hb - ein), h - 1.8, -ht + ein)
        t.zylinder(p0, p1, 0.95, holz, segs=8, r2=0.8, rund=0.25)
        # Seitenstrebe zum Lehnenpfosten
        t.zylinder(R.p(su * (hb - ein), 7, -ht + ein), R.p(su * (hb - ein), 7, wl), 0.45, holz, segs=6)
    t.zylinder(R.p(-hb + ein, 9, -ht + ein), R.p(hb - ein, 9, -ht + ein), 0.45, holz, segs=6)


def baue_stuhllehne(z, m, t):
    """Stuhllehne (eigenes Möbel): zwei Pfosten vom Boden bis h (zugleich Hinterbeine), Kopfbrett und Sprossen."""
    h = m['h']
    st = stuhl_lehne_paar(z, m)
    if st is None:
        baue_block(z, m, t)
        return
    hinten = richtung_zu(st, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    holz = 'Buche'
    sitz = st['h']
    for su in (-1, 1):
        p0 = R.p(su * (hb - 2.0), 0, 0.6)
        p1 = R.p(su * (hb - 2.0), h - 0.8, -0.2)
        t.zylinder(p0, p1, 0.95, holz, segs=8, r2=0.85, rund=0.3)
        t.kugel(p1, 1.0, holz, segs=8, ringe=5)
    # geschwungenes Kopfbrett
    ringe = []
    for k in range(9):
        u = -hb + 2.0 + (2 * hb - 4.0) * k / 8
        bog = 0.8 * math.sin(PI * k / 8)
        ringe.append((u, bog))
    for j, (y0, y1) in enumerate(((h - 7.0, h - 1.5), (sitz + 6.0, sitz + 8.0))):
        vs_v, vs_h = [], []
        for u, bog in ringe:
            vs_v.append([t.bm.verts.new(R.p(u, y, -0.55 + bog)) for y in (y0, y1)])
            vs_h.append([t.bm.verts.new(R.p(u, y, 0.55 + bog)) for y in (y0, y1)])
        for k in range(len(ringe) - 1):
            t.face([vs_v[k][0], vs_v[k + 1][0], vs_v[k + 1][1], vs_v[k][1]], holz)
            t.face([vs_h[k][1], vs_h[k + 1][1], vs_h[k + 1][0], vs_h[k][0]], holz)
            t.face([vs_v[k][1], vs_v[k + 1][1], vs_h[k + 1][1], vs_h[k][1]], holz)
            t.face([vs_h[k][0], vs_h[k + 1][0], vs_v[k + 1][0], vs_v[k][0]], holz)
        for k in (0, len(ringe) - 1):
            f = t.face([vs_v[k][0], vs_v[k][1], vs_h[k][1], vs_h[k][0]], holz)
    # drei Sprossen zwischen den Brettern
    for k in (-1, 0, 1):
        u = k * (hb - 2.0) * 0.5
        bog = 0.8 * math.sin(PI * (u + hb - 2.0) / (2 * hb - 4.0))
        t.zylinder(R.p(u, sitz + 8.0, bog), R.p(u, h - 7.0, bog), 0.45, holz, segs=6)
    for f in t.bm.faces:
        f.normal_update()


# ================================================================== Wandregal
def baue_wandregal(z, m, t):
    """Offenes Wandregal: Bretter auf den Höhen aus den Details, schwarze Konsolen, Vorratsgläser,
    Gewürze, Kochbücher und eine Hängepflanze."""
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    boeden = sorted(set(float(x) for x in re.findall(r'h (\d+)', m.get('details', '')))) or [m['h'] - 18, m['h']]
    rnd = random.Random(13)
    for j, b in enumerate(boeden):
        R.klotz(t, 0, 0, hb, ht, b - 2.0, b, 'Platte', r=0.6, fo=0.4, fu=0.3, n=2, m=1)
        for su in (-1, 1):
            u = su * (hb - 8)
            pts = [R.p(u, b - 2.0, ht - 0.4), R.p(u, b - 2.0, -ht + 3.5), R.p(u, b - 4.0, -ht + 4.0), R.p(u, b - 8.5, ht - 2.0),
                   R.p(u, b - 10.5, ht - 0.4)]
            t.rohr(pts, 0.45, 'Kunststoff', n=6)
        oben = boeden[j + 1] - 2.0 if j + 1 < len(boeden) else b + 20
        platz = oben - b - 0.5
        u = -hb + 2.0
        if j == 0:
            # Vorratsgläser (Nudeln, Linsen, Kaffeebohnen, Kekse) und eine Reihe Gewürzgläser
            for k, (inhalt, deckel, rr) in enumerate((('Keks', 'Nuss', 3.0), ('Orange', 'Nuss', 2.6), ('Kaffee', 'Nuss', 2.6),
                                                      ('Reis', 'Nuss', 2.8), ('Kaese', 'Nuss', 2.4))):
                q = R.p(u + rr, b, 0)
                glas(t, q.x, q.z, b, rr, min(platz, 9.0 + rr), inhalt, deckel, voll=rnd.uniform(0.5, 0.85))
                u += 2 * rr + 1.2
            u += 1.5
            # Gewürzbänkchen mit sechs Gläsern
            gewuerze = ['Topf1', 'Kaese', 'Basilikum', 'Nuss', 'Orange', 'Schnittlauch']
            R.klotz(t, u + 4.2, -ht + 5.0, 4.4, 3.6, b, b + 0.8, 'Nuss', r=0.4, fo=0.2, n=1, m=1)
            R.klotz(t, u + 4.2, -ht + 7.0, 4.4, 1.6, b + 0.8, b + 2.6, 'Nuss', r=0.4, fo=0.2, n=1, m=1)
            for k in range(6):
                q = R.p(u + 1.3 + (k % 3) * 2.9, 0, -ht + (3.0 if k < 3 else 7.0))
                yy = b + (0.8 if k < 3 else 2.6)
                glas(t, q.x, q.z, yy, 1.05, 4.0, gewuerze[k], 'Edelstahl', voll=0.7, segs=10)
            u += 10.5
            # Stapel Rührschüsseln
            q = R.p(min(u + 5.5, hb - 6), b, 0)
            for k, mt in enumerate(('Topf2', 'Kuehlschrank', 'Topf1')):
                y = b + k * 1.3
                rr = 5.2 - k * 0.6
                t.dreh(q.x, q.z, [(0, y), (rr * 0.5, y), (rr, y + 3.4), (rr - 0.3, y + 3.5), (rr * 0.5 - 0.3, y + 0.4), (0, y + 0.4)],
                       mt, segs=22)
        else:
            # Kochbücher (ohne Schrift), eins liegt quer, ein Krug mit Kochlöffeln, eine Hängepflanze
            buecher = ['Buch1', 'Buch3', 'Buch2', 'Buch8', 'Buch4', 'Buch6', 'Buch5']
            for k in range(7):
                bd = rnd.uniform(1.6, 2.6)
                bh = rnd.uniform(9.5, 13.0)
                vs = R.klotz(t, u + bd / 2, 0.5, bd / 2 - 0.05, rnd.uniform(5.0, 6.2), b, b + bh, buecher[k], r=0.15, fo=0.1, n=1, m=1)
                u += bd
            vs = R.klotz(t, u + 5.5, 0, 5.0, 6.5, b, b + 1.8, 'Buch7', r=0.2, n=1)
            R.klotz(t, u + 5.5, 0, 4.6, 6.1, b + 1.8, b + 3.2, 'Buch3', r=0.2, n=1)
            u += 14
            q = R.p(u, b, 0)
            t.dreh(q.x, q.z, [(0, b), (2.8, b), (3.2, b + 3.0), (2.6, b + 7.5), (2.9, b + 8.5), (2.5, b + 8.6), (2.2, b + 7.6), (0, b + 2)],
                   'Keramik', segs=18)
            for k in range(3):
                a = k * 2.1
                kochloeffel(t, V((q.x + math.cos(a) * 2.5, b + 16 + k, q.z + math.sin(a) * 2.5)), V((q.x, b + 3, q.z)))
            # Hängepflanze (Efeutute) am Ende, Ranken hängen über die Brettkante
            q = R.p(hb - 6, b, -1.0)
            t.dreh(q.x, q.z, [(0, b), (2.6, b), (3.4, b + 4.5), (3.6, b + 5.0), (3.0, b + 5.0), (0, b + 4.6)], 'Terrakotta', segs=18)
            t.dreh(q.x, q.z, [(0, b + 4.4), (3.0, b + 4.4), (0, b + 4.7)], 'Erde', segs=12)
            vorn = V((-R.d[0], 0, -R.d[1]))
            quer = V((R.a[0], 0, R.a[1]))
            for k in range(9):
                a = 2 * PI * k / 9 + 0.3
                d = V((math.cos(a), 0, math.sin(a)))
                start = V((q.x, b + 5.0, q.z)) + d * 2.0
                # Ranken nach vorn/seitlich, nicht zur Wand
                if d.dot(vorn) < -0.3:
                    blatt_rund(t, start + V((0, 1.2, 0)), (d + V((0, 1.4, 0))).normalized(), 2.0, 'Blatt', segs=6, ringe=4)
                    continue
                kante = V((q.x, b, q.z)) + vorn * (ht + 1.5 - (-1.0) * 0) + quer * (d.dot(quer) * 6)
                laenge = rnd.uniform(10, 26) if d.dot(vorn) > 0.2 else rnd.uniform(2, 8)
                ranke = [start, start + (kante - start) * 0.5 + V((0, 1.5, 0)), V((kante.x, b + 0.8, kante.z))]
                for s_ in range(1, 6):
                    ranke.append(V((kante.x, b + 0.8, kante.z)) + vorn * (0.4 + 0.3 * s_) + quer * math.sin(s_ * 1.3 + k) * 0.8
                                 + V((0, -laenge * s_ / 5, 0)))
                if any(not (1 < p.x < z.B - 1 and 1 < p.z < z.T - 1) for p in ranke):
                    continue
                t.rohr(ranke, 0.13, 'Stiel', n=4, deckel=False)
                for s_, p in enumerate(ranke[1:]):
                    seite = 1 if s_ % 2 else -1
                    rich = (vorn * 0.8 + quer * seite * 0.7 + V((0, -0.25, 0))).normalized()
                    blatt_rund(t, p, rich, rnd.uniform(1.8, 2.5), 'Blatt' if (s_ + k) % 3 else 'BlattHell', segs=6, ringe=4)
            break


BAUPLAN[0:0] = [
    (r'^zeile|arbeitsplatte', baue_zeile),
    (r'^spuele|spüle', baue_spuele),
    (r'^fensterbank', baue_fensterbank_kueche),
    (r'^kuehlschrank|^kühlschrank', baue_kuehlschrank),
    (r'^kuehlfach|kühlfach', baue_kuehlfach),
    (r'^insel|kücheninsel', baue_insel),
    (r'^hochschrank|vorratsschrank', baue_hochschrank),
    (r'^esstisch', baue_esstisch_kueche),
    (r'^bank|sitzbank', baue_bank),
    (r'^lehne', baue_stuhllehne),
    (r'^stuhl', baue_kuechenstuhl),
    (r'wandregal|^regal', baue_wandregal),
]


# ================================================================== Kleinkram auf dem Fliesenboden
def kleinkram(z):
    t = Teil('kleinkram')
    rnd = random.Random(42)
    def platz(x, zz, r, y1=4, ausser=()):
        for k in range(80):
            a = k * 2.4
            rr = k * 1.0
            px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
            if z.auto_pos and math.hypot(px - z.auto_pos[0], pz - z.auto_pos[2]) < r + 12:
                continue
            if any(math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr in z.kram):
                continue
            if 8 < px < z.B - 8 and 8 < pz < z.T - 8 and z.frei(px, pz, 0, y1, r=r) and z.frei_moebel(px, pz, r, ausser):
                z.kram.append((px, pz, r + 2))
                return px, pz
        return None
    # Heruntergefallener Kochlöffel vor dem Herd
    herd = None
    for m in z.moebel:
        if kochfeld_lage(z, m):
            herd = m
    if herd:
        kf = kochfeld_lage(z, herd)
        w = wand_richtung(z, herd)
        vorn = V((-w[0], 0, -w[1]))
        rand = (herd['b'] / 2 if abs(w[0]) > 0.5 else herd['t'] / 2)
        start = V((kf[0], 0, kf[1])) + vorn * (rand + 12)
        p = platz(start.x, start.z, 8)
        if p:
            x, zz = p
            quer = V((vorn.z, 0, -vorn.x))
            a = V((x, 0.55, zz)) + quer * 5.5 + vorn * 1.5
            b = V((x, 0.45, zz)) - quer * 6.0 - vorn * 1.0
            kochloeffel(t, a, b)
            # Klecks Suppe daneben
            c = a + vorn * 2.6 + quer * 1.0
            t.dreh(c.x, c.z, [(0, 0.0), (1.4, 0.0), (1.2, 0.12), (0, 0.16)], 'Suppe', segs=14)
            t.dreh(c.x + 2.0, c.z - 0.8, [(0, 0.0), (0.6, 0.0), (0.5, 0.1), (0, 0.12)], 'Suppe', segs=10)
    # Brotkrümel unter dem Esstisch, ein Apfel ist weggerollt
    et = z.finde('esstisch')
    if et:
        for i in range(30):
            x = et['x'] + rnd.uniform(-et['b'] / 2 + 4, et['b'] / 2 - 4)
            zz = et['z'] + rnd.uniform(-et['t'] / 2, et['t'] / 2 + 12)
            if z.frei(x, zz, 0, 2, r=0.5) and z.frei_moebel(x, zz, 0.5, ausser=(et['id'],)):
                s = rnd.uniform(0.2, 0.42)
                t.kugel((x, s * 0.42, zz), s, 'Brot' if i % 3 == 0 else 'Krume', segs=6, ringe=4, skala=(1.25, 0.7, 0.95))
        # der Apfel rollt in den Autoblick (sonst neben den Tisch)
        ap = (et['x'] - et['b'] / 2 - 10, et['z'] + 6)
        ins = z.finde('insel')
        if z.auto_pos and ins:
            ax, _, az = z.auto_pos
            d = V((ins['x'] - ax, 0, ins['z'] - az)).normalized()
            q = V((ax, 0, az)) + d * 22 + V((-d.z, 0, d.x)) * 6
            ap = (q.x, q.z)
        p = platz(ap[0], ap[1], 2.0)
        if p:
            x, zz = p
            apfel(t, x, zz, 0.0, 1.0)


    # Schneebesen mit einem Mehlklecks, links im Autoblick
    ins = z.finde('insel')
    if z.auto_pos and ins:
        ax, _, az = z.auto_pos
        d = V((ins['x'] - ax, 0, ins['z'] - az)).normalized()
        q = V((ax, 0, az)) + d * 27 - V((-d.z, 0, d.x)) * 4.5
        p = platz(q.x, q.z, 5.0)
        if p:
            schneebesen(t, V((p[0], 0, p[1])), d)
    # Fußmatte vor der Tür
    td = tuer_aus_stimmung(z)
    if td:
        x, zz = (td[0] + td[1]) / 2, 11.0
        if z.frei(x, zz, 0, 2, r=10) and z.frei_moebel(x, zz, 8):
            t.klotz(x, zz, (td[1] - td[0]) / 2 - 3, 8.5, 0, 0.5, 'MatteRand', r=2.0, fo=0.2, n=3, m=1)
            t.klotz(x, zz, (td[1] - td[0]) / 2 - 4.2, 7.3, 0.45, 0.55, 'Matte', r=1.4, n=3, unten=False)
            z.kram.append((x, zz, 14))
    # Napf-Paar (Wasser und Trockenfutter) an einer freien Wand
    for ziel in ((z.B - 20, z.T - 14), (z.B * 0.5, z.T - 12), (40, z.T - 14)):
        p = platz(ziel[0], ziel[1], 9)
        if p:
            x, zz = p
            t.klotz(x, zz, 8.5, 4.5, 0, 0.3, 'Kissen4', r=2.0, n=3, unten=False)
            for dx, inhalt in ((-3.8, 'Glas'), (3.8, 'Brot')):
                t.dreh(x + dx, zz, [(0, 0.3), (2.6, 0.3), (3.2, 2.2), (2.9, 2.4), (2.3, 0.9), (0, 0.9)], 'Napf', segs=18)
                if inhalt == 'Brot':
                    for k in range(9):
                        a = k * 2.3
                        t.kugel((x + dx + math.cos(a) * 1.1 * (k % 3) * 0.6, 1.2 + (k % 3) * 0.15, zz + math.sin(a) * 1.1 * (k % 3) * 0.6),
                                0.5, 'Nuss', segs=6, ringe=4, skala=(1, 0.6, 1))
                else:
                    t.dreh(x + dx, zz, [(0, 1.8), (2.7, 1.8), (0, 1.82)], 'GlasBoden', segs=16)
            break


def apfel(t, x, zz, y, s=1.0, mat='Apfel'):
    """Apfel mit Kuhle oben und unten, Stiel und Blatt."""
    prof = [(0, 0.25), (0.8, 0.02), (1.5, 0.3), (1.95, 1.1), (2.0, 1.9), (1.75, 2.8), (1.1, 3.4), (0.45, 3.3), (0, 3.0)]
    t.dreh(x, zz, [(r * s, y + h * s) for r, h in prof], mat, segs=18)
    t.rohr([(x, y + 2.9 * s, zz), (x + 0.15 * s, y + 3.6 * s, zz), (x + 0.4 * s, y + 4.0 * s, zz + 0.1 * s)], 0.13 * s, 'Rinde', n=4)
    blatt_rund(t, V((x + 0.2 * s, y + 3.5 * s, zz)), V((0.8, 0.5, 0.5)), 1.5 * s, 'BlattHell')


def schneebesen(t, mitte, d):
    """Schneebesen liegt auf den Fliesen, daneben etwas verschüttetes Mehl."""
    d = V(d).normalized()
    quer = V((-d.z, 0, d.x))
    a = mitte - d * 5.0 + V((0, 0.55, 0))
    b = mitte + d * 0.5 + V((0, 0.75, 0))
    t.zylinder(a, b, 0.55, 'Topf1', segs=10, rund=0.3)
    t.kugel(a, 0.6, 'Topf1', segs=8, ringe=5)
    t.zylinder(b, b + d * 1.0, 0.45, 'Chrom', segs=8)
    spitze = mitte + d * 7.0
    for k in range(6):
        ph = PI * k / 6
        pts = []
        for j in range(9):
            s_ = j / 8
            r = 1.9 * math.sin(PI * s_) ** 0.7
            p = b + d * 1.0 + (spitze - b - d * 1.0) * s_ + quer * math.cos(ph) * r
            p.y = 0.75 + math.sin(ph) * r * 0.9 + 0.05
            p.y = max(p.y, 0.12) if k else p.y
            pts.append(p)
        t.rohr(pts, 0.09, 'Chrom', n=4, deckel=False)
    # Mehl: flache weiche Häufchen
    for k, (dx, dz, r) in enumerate(((3.0, 2.5, 2.4), (5.2, 3.6, 1.5), (1.2, 4.2, 1.1), (6.6, 1.2, 0.8))):
        c = mitte + d * dx + quer * dz
        t.dreh(c.x, c.z, [(0, 0), (r, 0), (r * 0.7, 0.12), (r * 0.3, 0.22), (0, 0.25)], 'Mehl', segs=14)


# ================================================================== Strecken-Vorschau: Reis, Zucker, Mehl, Eis
_strecken_vorschau_wohnzimmer = strecken_vorschau


def kies_sorten(s):
    text = (s.get('text', '') + ' ' + s.get('name', '')).lower()
    if re.search('eis', text) and not re.search('reis', text.replace('eiskalt', '')):
        return ['Eis']
    gefunden = [w.capitalize() for w in re.findall(r'\b(reis|zucker|mehl)\b', text)]
    if gefunden:
        return gefunden
    return {'kart': ['Reis'], 'berg': ['Zucker'], 'gp': ['Mehl'], 'sonder': ['Eis'], 'oval': ['Reis']}.get(s.get('art'), ['Reis'])


def strecken_vorschau(z):
    vorher = set(id(t) for t in Teil.alle)
    _strecken_vorschau_wohnzimmer(z)
    for t in Teil.alle:
        if id(t) in vorher or not t.name.startswith('strecke_'):
            continue
        s = next((x for x in z.strecken if 'strecke_' + x['id'] == t.name), None)
        if not s:
            continue
        P = s['pk']
        N = len(P)
        dist = [0.0]
        for i in range(1, N):
            dist.append(dist[-1] + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
        L = dist[-1] + math.hypot(P[0][0] - P[-1][0], P[0][1] - P[-1][1])
        sorten = kies_sorten(s)
        bereiche = sorted(s.get('kies', []))
        tunnel = s.get('tunnel', [])
        kuechenrolle = bool(re.search('küchenrolle', s.get('text', '') + s.get('name', ''), re.I)) or s.get('art') == 'gp'
        for f in t.bm.faces:
            mname = t.mats[f.material_index]
            c = f.calc_center_median()
            if mname == 'Kies' or (mname.startswith('Rand') and kuechenrolle):
                best, bi = 1e9, 0
                for i in range(N):
                    d2 = (P[i][0] - c.x) ** 2 + (P[i][1] - c.z) ** 2
                    if d2 < best:
                        best, bi = d2, i
                frac = dist[bi] / L
                if mname == 'Kies':
                    k = 0
                    for j, (a, b, sg) in enumerate(bereiche):
                        if a - 0.01 <= frac <= b + 0.01:
                            k = j
                    f.material_index = t.mi(sorten[k % len(sorten)])
                elif c.y > P[bi][2] + 1.5 and any(a <= frac <= b for a, b in tunnel):
                    f.material_index = t.mi('Papier')
        # Stützen der Vorschau: statt zwei Stangen ein Stapel Konservendosen (bzw. Kochbücher, wenn es niedrig ist)
        if 'Stuetze' in t.mats:
            si = t.mats.index('Stuetze')
            weg = [f for f in t.bm.faces if f.material_index == si]
            bmesh.ops.delete(t.bm, geom=weg, context='FACES')
            lose = [v for v in t.bm.verts if not v.link_faces]
            bmesh.ops.delete(t.bm, geom=lose, context='VERTS')
        dosen_stuetzen(z, s, t)


MAT.update({
    'Dose':   dict(f='#d6d9dc', r=0.25, m=1.0),
    'Etik1':  dict(f='#d9534f', r=0.5), 'Etik2': dict(f='#f0c45a', r=0.5), 'Etik3': dict(f='#5b8fc5', r=0.5),
    'Etik4':  dict(f='#6aa85a', r=0.5), 'Etik5': dict(f='#f3eadb', r=0.5),
})


def dosen_stuetzen(z, s, t):
    P = [V((p[0], p[2] + 0.35, p[1])) for p in s['pk']]
    N = len(P)
    rnd = random.Random(hash(s['id']) % 1000)
    letzte = -99
    for i in range(N):
        if i - letzte < 11:
            continue
        p = P[i]
        unten = z.boden_unter(p.x, p.z, p.y - 2)
        hh = p.y - 1.6 - unten
        if hh < 2.5:
            continue
        letzte = i
        y = unten
        if hh < 9:
            # Kochbücher
            while y < p.y - 1.6 - 0.2:
                dk = min(rnd.uniform(1.6, 2.6), p.y - 1.6 - y)
                t.klotz(p.x, p.z, 4.2, 5.4, y, y + dk, 'Buch%d' % rnd.randint(1, 8), r=0.3, fo=0.15, n=1, m=1, dreh=rnd.uniform(-0.3, 0.3))
                y += dk
            continue
        dh = 5.6
        n = max(1, round(hh / dh))
        dh = hh / n
        a0 = rnd.uniform(0, 1)
        for k in range(n):
            y0, y1 = y + k * dh, y + (k + 1) * dh
            et = 'Etik%d' % rnd.randint(1, 5)
            r = 2.3
            t.dreh(p.x, p.z, [(0, y0), (r - 0.25, y0), (r, y0 + 0.3), (r, y0 + 0.8), (r - 0.08, y0 + 1.0), (r - 0.08, y1 - 1.0),
                              (r, y1 - 0.8), (r, y1 - 0.3), (r - 0.25, y1), (0, y1)], 'Dose', segs=14,
                   mats=['Dose', 'Dose', 'Dose', 'Dose', et, 'Dose', 'Dose', 'Dose', 'Dose'], phase=a0 + k)


# ================================================================== Licht: Morgensonne
_buehne_wohnzimmer = buehne


def buehne(z, info):
    co = _buehne_wohnzimmer(z, info)
    so = bpy.data.objects.get('Sonne')
    if so:
        richtung = V((0.32, -0.62, 1.0)).normalized()   # Spiel: etwas nach +x, nach unten, in den Raum
        so.rotation_euler = bl(richtung).to_track_quat('-Z', 'Y').to_euler()
        so.data.color = srgb('#ffcf94')
        so.data.energy = float(os.environ.get('SONNE', '19'))
        so.data.angle = math.radians(2.5)
    w = bpy.context.scene.world
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*srgb('#f5e9d8'), 1)
    bg.inputs['Strength'].default_value = float(os.environ.get('HIMMEL', '0.55'))
    for l, e in RAUMLICHT:
        l.color = srgb('#fff3e2')
    # Licht im offenen Kühlschrank
    ks = z.finde('kuehlschrank')
    if ks:
        l = bpy.data.lights.new('Kuehllicht', 'AREA')
        l.size = min(ks['b'], ks['t']) * 0.6
        l.energy = 2500
        l.color = srgb('#eaf6ff')
        o = bpy.data.objects.new('Kuehllicht', l)
        o.location = bl((ks['x'], ks['h'] - 6, ks['z'] - ks['t'] * 0.1))
        o.rotation_euler = (0, 0, 0)
        bpy.data.collections['kulisse'].objects.link(o)
        o.visible_camera = False
    return co


# ================================================================== Kameras
def auto_kamera(z):
    """Autoblick: 2 Einheiten über freiem Fliesenboden schräg vor der Kücheninsel (von der Essplatzseite),
    Blick über Insel, Grand-Prix-Hochbahn und Spüle zum Fenster. Die Linse steht nicht auf einer Fahrbahn."""
    B, T = z.B, z.T
    if os.environ.get('AUTO_POS'):
        k = [float(x) for x in os.environ['AUTO_POS'].split(',')]
        return (k[0], 2.0, k[1])
    ins = z.finde('insel') or z.finde('zeile')
    if not ins:
        return (B / 2, 2.0, T / 2)
    wx, wz = ins['x'] + ins['b'] * 1.55, ins['z'] + ins['t'] * 1.1
    beste, pos = 1e9, None
    for x in range(10, int(B) - 10, 2):
        for p in range(10, int(T) - 10, 2):
            d = math.hypot(x - wx, p - wz)
            if d > 60 or d > beste:
                continue
            if z.frei(x, p, 0, 4, r=5) and z.frei_moebel(x, p, 12):
                beste, pos = d, (x, 2.0, p)
    return pos or (wx, 2.0, wz)


def ansichten(z, info):
    B, T, H = z.B, z.T, z.H
    out = {}
    out['ueberblick'] = dict(pos=(B * 1.0, H * 3.7, T * 1.5), ziel=(B * 0.47, 5, T * 0.45), linse=30,
                             aus={'wand_s', 'wand_o', 'decke'}, raum=0.6)
    pos = z.auto_pos or auto_kamera(z)
    ins = z.finde('insel') or {'x': B / 2, 'z': T / 3, 'h': 44}
    ziel = (ins['x'] + 3, ins['h'] * 0.86, ins['z'] - ins['t'] * 1.3)
    if os.environ.get('AUTO_ZIEL'):
        ziel = tuple(float(x) for x in os.environ['AUTO_ZIEL'].split(','))
    out['auto'] = dict(pos=pos, ziel=ziel, linse=float(os.environ.get('AUTO_LINSE', '22')), aus=set(), raum=2.2, belichtung=0.35)
    # Detail: Frühstücksecke auf dem Esstisch
    et = z.finde('esstisch')
    if et:
        bank = z.finde('bank')
        sz = 1 if (bank and bank['z'] > et['z']) else -1
        # Teller suchen wie in baue_esstisch_kueche: freie Stelle nahe der Bankseite
        cx, cz = et['x'] - et['b'] * 0.12, et['z'] + sz * et['t'] * 0.32
        ziel = (cx + 2, et['h'] + 2.5, cz)
        pos = (cx - 18, et['h'] + 15, cz + sz * 26)
        if os.environ.get('DETAIL'):
            k = [float(x) for x in os.environ['DETAIL'].split(',')]
            pos, ziel = tuple(k[0:3]), tuple(k[3:6])
        out['detail'] = dict(pos=pos, ziel=ziel, linse=50, aus=set(), dof=(None, 2.8), raum=2.0, belichtung=0.6)
    return out
