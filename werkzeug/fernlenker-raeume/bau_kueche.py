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
    t.zylinder(a, b, 0.38, mat, segs=6, rund=0.18)
    for p, q in fuesse:
        t.zylinder(p, q, 0.28, mat, segs=4)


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
            R.klotz(t, uu, w - fd, hh, fd, ya, yb, mt, r=0.3, fo=0.28, fu=0.28, n=1, m=1)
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
            backofen(t, R, um, hu, y0, y1 - leiste - 0.3, w, fd)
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
    z.oben, z.toepfe = [], []   # belegte Plätze auf Möbeln (x, z, r, y); Töpfe auf dem Herd (x, y, z, r)
    z.mausloch = maus_platz(z)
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
    oeff = {'n': [(fx0, fx1, fy0, fy1)] + ([(tuer[0], tuer[1], 0, tuer_h)] if tuer else []),
            's': [(z.mausloch - 4.5, z.mausloch + 4.5, 0, 7.5)] if z.mausloch else [], 'w': [], 'o': []}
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
        if w == 's' and schnitte:   # kleines Mauseloch: Wand darüber in einem Stück, damit keine Naht bis zur Decke läuft
            kasten(u_anf, u_end, schnitte[0][3], H)
            kasten(u_anf, schnitte[0][0], 0, schnitte[0][3])
            kasten(schnitte[0][1], u_end, 0, schnitte[0][3])
            schnitte_h = []
        else:
            schnitte_h = schnitte
        for (o0, o1, v0, v1) in schnitte_h:
            kasten(u, o0, 0, H)
            kasten(o0, o1, 0, v0)
            kasten(o0, o1, v1, H)
            u = o1
        if schnitte_h or not schnitte:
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
    ausblick(t, x0, x1, y0, y1)
    t = Teil('volant', ursprung=((x0 + x1) / 2, ys, 1.6), leben=dict(art='pendel', achse=(1, 0, 0), winkel=2.2, periode=5.5))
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
        # Schirm, Kabel und Birne pendeln kaum merklich im Luftzug und leuchten warm
        la = Teil('lampe%d' % (1 if s < 0 else 2), ursprung=(x, H - 0.6, zz), leben=[
            dict(art='pendel', achse=(1, 0, 0.3), winkel=0.9, periode=5.2 + s * 0.4), dict(art='licht', von=0.85, bis=1.0, periode=7 + s)])
        la.zylinder((x, unten + 6.5, zz), (x, H - 0.5, zz), 0.15, 'Kabel', segs=5)
        la.dreh(x, zz, [(0, unten + 6.2), (1.0, unten + 6.6), (1.4, unten + 5.6), (2.0, unten + 4.6), (5.2, unten + 2.2),
                        (7.4, unten), (7.2, unten - 0.2), (5.0, unten + 1.9), (1.8, unten + 4.2), (0, unten + 4.4)], 'Topf2', segs=24)
        la.kugel((x, unten + 1.6, zz), 1.6, 'Birne', segs=10, ringe=6)
        knoten('lampenschein%d' % (1 if s < 0 else 2), (x, unten + 0.5, zz), dict(art='schein', farbe='#ffcf8a', groesse=30, staerke=0.28))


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
    t.dreh(0, 0, [(7.9, 0), (0, 0.06)], 'Porzellan', segs=28, achse=(V((x, y, 1.62)), (0, 0, 1)))
    for k in range(12):
        a = 2 * PI * k / 12
        q = V((x + math.sin(a) * 6.6, y + math.cos(a) * 6.6, 1.72))
        lang = 1.3 if k % 3 == 0 else 0.7
        t.zylinder(q, q + V((math.sin(a) * lang, math.cos(a) * lang, 0)), 0.22 if k % 3 == 0 else 0.15, 'Kunststoff', segs=4)
    # Zeiger: Start bei zehn nach sieben, sichtbar schneller als in echt (Achse zeigt in den Raum, daher negatives Tempo)
    a = math.radians(7 * 30 + 5)
    t.rohr([V((x, y, 1.95)), V((x + math.sin(a) * 4.0, y + math.cos(a) * 4.0, 1.95))], 0.3, 'Kunststoff', n=4)
    for name, laenge, a, dick, tiefe, mat, tempo in (('uhr_minute', 6.0, math.radians(60), 0.24, 2.35, 'Kunststoff', -0.035),
                                                     ('uhr_sekunde', 6.6, math.radians(200), 0.11, 2.7, 'Topf1', -2 * PI / 60)):
        zg = Teil(name, ursprung=(x, y, tiefe), leben=dict(art='dreh', achse=(0, 0, 1), tempo=tempo))
        d = V((math.sin(a), math.cos(a), 0))
        zg.rohr([V((x, y, tiefe)) - d * 1.4, V((x, y, tiefe)) + d * laenge], dick, mat, n=4)
        zg.kugel((x, y, tiefe + 0.1), 0.5, 'Messing', segs=8, ringe=4)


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
            if kf_u and a < kf_u[0] and kf_u[1] < b:   # Platz für die Backröhre lassen
                for a1, b1 in ((a, kf_u[0] - 1), (kf_u[1] + 1, b)):
                    R.klotz(t, (a1 + b1) / 2, fw / 2, (b1 - a1) / 2, ht - fw / 2, sockel, oben, 'Korpus', r=0.1, n=0)
                R.klotz(t, sum(kf_u) / 2, ht - 4, (kf_u[1] - kf_u[0]) / 2 + 1.2, 4, sockel, oben, 'Korpus', n=0)
                continue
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
        z.oben.append((kf[0], kf[1], kf[2] + 1.5, h))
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
        z.toepfe.append((px, h, pz, r))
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
        t = Teil('topfdeckel', ursprung=(cx, yd, cz), leben=[dict(art='pendel', achse=(1, 0, 0.6), winkel=2.0, periode=0.42),
                 dict(art='nah', radius=20, tut='huepf', hub=1.6, dauer=1.1)])
        t.dreh(cx, cz, [(0, yd + 1.6), (1.2, yd + 1.5), (r * 0.6, yd + 1.0), (r + 0.3, yd + 0.15), (r + 0.3, yd), (0, yd + 0.05)],
               'Edelstahl', segs=24)
        t.dreh(cx, cz, [(0, yd + 1.5), (0.6, yd + 1.5), (0.6, yd + 2.3), (1.1, yd + 2.6), (0, yd + 2.8)], 'Kunststoff', segs=10)
    else:
        t.dreh(cx, cz, [(0, y + hoch - 1.4), (r - 0.3, y + hoch - 1.4), (0, y + hoch - 1.38)], 'Suppe', segs=24)
        # Kochlöffel rührt von selbst in der Suppe
        t = Teil('ruehrloeffel', ursprung=(cx, y + hoch - 1.4, cz), leben=dict(art='dreh', achse=(0, 1, 0), tempo=0.9))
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
            z.oben.append((x, zz, r, h))
            return u, w, x, zz
        return None
    if re.search('kaffee', det, re.I):
        p = platz(5.0, 16, bevorzugt=hb * 0.75)
        if p:
            kaffeemaschine(t, R, *p, h)
            z.kaffee = R.p(p[0], h + 1.6, p[1] - 0.6)
    if re.search('wasserkocher', det, re.I):
        p = platz(4.0, 12, bevorzugt=-hb * 0.45)
        if p:
            wasserkocher(t, p[2], p[3], h)
            z.kocher = V((p[2] - 4.4, h + 9.0, p[3]))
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
    z_ = Teil('kaffeelampe', ursprung=R.p(u + 2.8, h + 13.2, w - 4.65), leben=[dict(art='licht', von=0.35, bis=1.0, periode=1.8), dict(art='schein', farbe='#7dff9a', groesse=4, staerke=0.35)])
    R.klotz(z_, u + 2.8, w - 4.65, 0.5, 0.05, h + 12.8, h + 13.6, 'Gruen', n=0)


def wasserkocher(t, x, zz, h):
    t.dreh(x, zz, [(0, h), (3.4, h), (3.5, h + 0.8), (0, h + 0.8)], 'Kunststoff', segs=20)
    t.dreh(x, zz, [(0, h + 0.8), (3.1, h + 0.8), (3.4, h + 2.5), (3.2, h + 7.5), (2.4, h + 9.2), (2.3, h + 9.5), (0, h + 9.7)],
           'Kuehlschrank', segs=24)
    kd = Teil('kocherdeckel', ursprung=(x - 1.6, h + 9.4, zz), leben=[dict(art='pendel', achse=(0, 0, 1), winkel=2.5, periode=0.33), dict(art='nah', radius=18, tut='huepf', hub=1.4, dauer=1.0)])
    kd.dreh(x, zz, [(0, h + 9.5), (2.35, h + 9.5), (2.3, h + 9.9), (1.0, h + 10.3), (0.55, h + 10.4), (0.7, h + 11.1), (0, h + 11.3)], 'Weiss', segs=16)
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
    t = Teil('geschirrtuch', ursprung=R.p((u0 + u1) / 2, yb + 0.4, wb), leben=[
        dict(art='pendel', achse=(R.a[0], 0, R.a[1]), winkel=1.6, periode=3.6), dict(art='nah', radius=30, hoehe=50, tut='wackel', achse=(R.a[0], 0, R.a[1]), winkel=7, dauer=2.2, takt=1.4)])
    pfad = [(wb + 0.75, yb - 4.5), (wb + 0.7, yb - 2.5), (wb + 0.55, yb - 0.2), (wb, yb + 0.55), (wb - 0.55, yb - 0.2),
            (wb - 0.75, yb - 2.5), (wb - 0.9, yb - 5.0), (wb - 1.0, yb - 8.0)]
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
    uu = kf_u[1] - 6.0
    t = Teil('topflappen', ursprung=R.p(uu, yb + 0.4, wb), leben=dict(art='nah', radius=30, hoehe=50, tut='wackel', achse=(R.d[0], 0, R.d[1]), winkel=16, dauer=2.4, takt=1.3))
    t.rohr([R.p(uu - 0.6, yb - 1.2, wb - 0.3), R.p(uu, yb + 0.6, wb), R.p(uu + 0.6, yb - 1.2, wb - 0.3)], 0.16, 'Topf2', n=5)
    R.klotz(t, uu, wb - 0.55, 3.2, 0.32, yb - 6.6, yb - 1.4, 'Topf2', r=0.3, fo=0.3, fu=0.3, n=1, m=2, wulst=0.08)
    R.klotz(t, uu, wb - 0.6, 2.7, 0.34, yb - 6.1, yb - 1.9, 'Lachs', r=0.3, fo=0.3, fu=0.3, n=1, m=2, wulst=0.1)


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
    t.dreh(x, zz, [(0, y), (r - 0.2, y), (r, y + 0.4), (r, y + hs), (r * 0.45, y + hoch * 0.82), (r * 0.4, y + hoch - 0.8)], mat, segs=14)
    t.dreh(x, zz, [(r * 0.48, y + hoch - 0.9), (r * 0.48, y + hoch), (0, y + hoch)], deckel, segs=10)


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
        R.klotz(t, su * (hb - wd - 0.5), 0.3, 0.5, ht - 0.3, 3.0, h - 3.5, 'KuehlInnen', n=0)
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
                becher(t, q.x, q.z, b, 1.6, 3.4, ['Joghurt', 'Sonnengelb', 'Mint'][k])
            q = R.p(ui * 0.55, b, 0)
            t.klotz(q.x, q.z, 4.0, 3.0, b, b + 0.6, 'Porzellan', r=1.5, fo=0.2, n=3, m=1)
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
            inhalt = [('Milch', 1.15, 12.5), ('Saft', 1.1, 11.0), ('Lachs', 0.95, 8.5), ('Gurkenglas', 1.0, 7.0)]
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
                z.oben.append((x, zz, r, m['h']))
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
            becher(t, p[0], p[1], h, 1.6, 3.4, 'Joghurt' if ecke < 0 else 'Sonnengelb')
            becher(t, p[0], p[1], h + 3.55, 1.6, 3.4, 'Mint' if ecke < 0 else 'Joghurt')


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
        ziel.append(('brot', 6.6, 9))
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
                z.oben.append((x, zz, r, h))
                if art == 'obst':
                    z.obst = (x, zz, h)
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
    z.oben.append((m['x'], m['z'], 6.0, m['h']))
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
                z.oben.append((x, zz, r, m['h']))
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
        z.becher = V((p2[0], h + 5.4, p2[1]))
    p3 = setze(3.5, 10, (m['x'] + hb * 0.45, m['z'] + sz * ht * 0.6))
    if p3 and re.search('kerze', det, re.I):
        kerze(t, p3[0], p3[1], h)
    p4 = setze(1.6, 6, (p[0] - 10, p[1] + 3 * sz) if p else (m['x'] - 20, m['z']))
    if p4:
        x, zz = p4
        t.dreh(x, zz, [(0, h), (1.3, h), (1.3, h + 0.4), (0.6, h + 1.0), (0.6, h + 1.6), (1.4, h + 2.4), (1.6, h + 3.6),
                       (1.4, h + 3.7), (0, h + 2.6)], 'Topf2', segs=24)
        t.kugel((x, h + 4.0, zz), 1.25, 'Ei', segs=18, ringe=11, skala=(1, 1.3, 1))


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
    fl = Teil('kerzenflamme', ursprung=(cx, h + 12.1, cz), leben=[dict(art='puls', von=0.88, bis=1.1, periode=0.7), dict(art='pendel', achse=(1, 0, 0.4), winkel=5, periode=1.7),
              dict(art='licht', wie='flacker', von=0.7, bis=1.1), dict(art='schein', farbe='#ffb861', groesse=17, staerke=0.5, wie='flacker')])
    fl.dreh(cx, cz, [(0, h + 12.0), (0.5, h + 12.4), (0.62, h + 12.9), (0.42, h + 13.8), (0.16, h + 14.7), (0, h + 15.2)], 'Flamme', segs=10)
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
                    blatt(t, p, rich, rnd.uniform(2.6, 3.6), 1.15, 'Blatt' if (s_ + k) % 3 else 'BlattHell', haengen=0.3, n=4)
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
        for i in range(22):
            x = et['x'] + rnd.uniform(-et['b'] / 2 + 4, et['b'] / 2 - 4)
            zz = et['z'] + rnd.uniform(-et['t'] / 2, et['t'] / 2 + 12)
            if z.frei(x, zz, 0, 2, r=0.5) and z.frei_moebel(x, zz, 0.5, ausser=(et['id'],)):
                s = rnd.uniform(0.2, 0.42)
                t.kugel((x, s * 0.42, zz), s, 'Brot' if i % 3 == 0 else 'Krume', segs=5, ringe=3, skala=(1.25, 0.7, 0.95))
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
                    t.dreh(x + dx, zz, [(0, 1.8), (2.7, 1.8), (0, 1.82)], 'Wasser', segs=16)
                    z.wassernapf = (x + dx, 1.8, zz)
            break
    leben_und_deko(z)


# ================================================================== Deko und Leben
# Alles, was die Küche bewohnt macht: Pflanzen, Verzierungen, Bewegtes, Leuchtendes und kleine Geschichten zum Entdecken.
# Plätze werden gesucht (ort: Fußboden, flaeche: Oberseiten von Möbeln), Fahrflächen, Stützen und Kiesbetten bleiben frei.
MAT.update({
    # Im Spiel spiegeln Metalle nichts und wären fast schwarz: deshalb nur halb metallisch und etwas heller
    'Messing':     dict(f='#e3b45c', r=0.32, m=0.3), 'Gold': dict(f='#f4c552', r=0.28, m=0.3),
    'Edelstahl':   dict(f='#c6cbd0', r=0.3, m=0.3, d=True), 'Chrom': dict(f='#dfe4e8', r=0.18, m=0.3),
    'Deckel':      dict(f='#dfe2e5', r=0.25, m=0.3), 'Folie': dict(f='#dfe3e6', r=0.25, m=0.3),
    'Kupfer':      dict(f='#d98250', r=0.28, m=0.3),
    'KuehlInnen':  dict(f='#eef7fb', r=0.35, k=0.2, e=('#eaf6fc', 0.55)),
    'Birne':       dict(f='#fff4dc', r=0.15, k=0.5, e=('#ffdf9e', 3.0)),
    'Flamme':      dict(f='#ffd27a', r=0.5, e=('#ffb84f', 3.6)),
    'Ofeninnen':   dict(f='#7a4526', r=0.7, e=('#8a4a22', 0.35)),
    'Ofenlicht':   dict(f='#ffcf80', r=0.6, e=('#ffc26a', 3.0)),
    'Ofenscheibe': dict(f='#ffd9a8', r=0.05, a=0.16),
    'Teigkuchen':  dict(f='#d9974a', r=0.8), 'Glasur': dict(f='#fff6ea', r=0.35, k=0.4),
    'Glut':        dict(f='#ff6a35', r=0.5, e=('#ff5a26', 2.4)),
    'Leuchtband':  dict(f='#ffe0a8', r=0.5, e=('#ffd592', 1.9)),
    'Birnchen1':   dict(f='#ffd98a', r=0.3, e=('#ffcf6e', 2.6)), 'Birnchen2': dict(f='#ff9d7a', r=0.3, e=('#ff8a66', 2.0)),
    'Birnchen3':   dict(f='#a8e6c0', r=0.3, e=('#90e0b0', 1.7)),
    'Warnlicht':   dict(f='#ffa62b', r=0.3, e=('#ff9a1f', 3.2)),
    'Kaltlicht':   dict(f='#9fe3ff', r=0.3, e=('#86dcff', 2.2)),
    'Leuchtstern': dict(f='#d8f59a', r=0.6, e=('#c4ee7a', 0.55)),
    'Glutdraht':   dict(f='#ff8a4a', r=0.5, e=('#ff7a38', 2.0)),
    'Aussenhimmel1': dict(f='#bfe3f5', r=1.0, e=('#bfe3f5', 0.7)), 'Aussenhimmel2': dict(f='#d8eef3', r=1.0, e=('#d8eef3', 0.7)),
    'Aussenhimmel3': dict(f='#fdf0d2', r=1.0, e=('#fdf0d2', 0.7)), 'Aussenwolke': dict(f='#ffffff', r=1.0, e=('#ffffff', 0.75)),
    'Aussenberg1': dict(f='#a9cf98', r=1.0, e=('#a9cf98', 0.45)), 'Aussenberg2': dict(f='#7fb46b', r=1.0, e=('#7fb46b', 0.4)),
    'Aussenbaum1': dict(f='#5d9c4c', r=1.0, e=('#5d9c4c', 0.35)), 'Aussenbaum2': dict(f='#83b956', r=1.0, e=('#83b956', 0.35)),
    'Aussenstamm': dict(f='#8d6a4c', r=1.0, e=('#8d6a4c', 0.3)), 'Aussenhaus': dict(f='#f6e6cf', r=1.0, e=('#f6e6cf', 0.4)),
    'Aussendach':  dict(f='#d0694a', r=1.0, e=('#d0694a', 0.35)),
    'Wasser':      dict(f='#8fd0e4', r=0.08, k=0.8, mu='wasser', f2='#d3eff5'),
    'Zitrone':     dict(f='#f7d53a', r=0.45, k=0.3), 'ZitrusBlatt': dict(f='#4fa34a', r=0.35, k=0.5, d=True),
    'ZitrusHell':  dict(f='#7dbb48', r=0.35, k=0.5, d=True), 'Rosmarin': dict(f='#5f8a63', r=0.7, d=True),
    'RosmarinHell': dict(f='#8fb58c', r=0.7, d=True), 'BasilikumHell': dict(f='#83c65a', r=0.45, k=0.3, d=True),
    'Sansevieria': dict(f='#3d7a4d', r=0.5, k=0.3, d=True), 'SansRand': dict(f='#d9d977', r=0.5, k=0.3, d=True),
    'Tulpe1':      dict(f='#ef5b56', r=0.5, k=0.2, d=True), 'Tulpe2': dict(f='#f8b13c', r=0.5, k=0.2, d=True),
    'Tulpe3':      dict(f='#f3a0bd', r=0.5, k=0.2, d=True), 'BluetenWeiss': dict(f='#fffaf0', r=0.7, d=True),
    'Bluetengelb': dict(f='#f6bf2e', r=0.8), 'Geranie': dict(f='#e8474f', r=0.6, d=True), 'Lavendel': dict(f='#9a86d8', r=0.8),
    'Knoblauch':   dict(f='#f3e9dc', r=0.55), 'KnoblauchLila': dict(f='#cdb0c6', r=0.6), 'Chili': dict(f='#d92f22', r=0.22, k=0.7),
    'Kartoffel':   dict(f='#c99b63', r=0.9), 'Zwiebel': dict(f='#c9803f', r=0.4, k=0.3), 'Kuerbis': dict(f='#ee8a2b', r=0.55, k=0.2),
    'Pilz':        dict(f='#efe2cf', r=0.8), 'Pilzhut': dict(f='#b77c4c', r=0.7), 'Radieschen': dict(f='#e23a68', r=0.35, k=0.4),
    'Aubergine':   dict(f='#54305f', r=0.2, k=0.7), 'Lauch': dict(f='#d7e6b5', r=0.6),
    'Katze':       dict(f='#e8a05c', r=0.95, s=0.8, mu='flausch'), 'KatzeDunkel': dict(f='#cb7a38', r=0.95, s=0.8, mu='flausch'),
    'KatzeHell':   dict(f='#fbeedd', r=0.95, s=0.8, mu='flausch'), 'Kissenblau': dict(f='#7fb0cf', r=0.9, s=0.7, mu='stoff'),
    'Hummelgelb':  dict(f='#f3b72f', r=0.95), 'Hummelbraun': dict(f='#3f2c22', r=0.95),
    'Fluegel':     dict(f='#e8f5fa', r=0.2, a=0.55, d=True), 'Falter1': dict(f='#f59a3e', r=0.7, d=True), 'Falter2': dict(f='#fff0c9', r=0.7, d=True),
    'Schnecke':    dict(f='#d9b48c', r=0.5, k=0.5), 'Haeuschen1': dict(f='#d9774a', r=0.4, k=0.5), 'Haeuschen2': dict(f='#6fa3c7', r=0.4, k=0.5),
    'Haeuschen3':  dict(f='#e3bb4a', r=0.4, k=0.5), 'Ameise': dict(f='#5a2d1e', r=0.4, k=0.4, d=True), 'Vogel': dict(f='#6f8da6', r=0.9),
    'Vogelbrust':  dict(f='#f0935a', r=0.9), 'Teppichrot': dict(f='#cf6a4f', r=0.95, s=0.8, mu='geflecht', f2='#b4533b'),
    'Teppichcreme': dict(f='#f3e4c8', r=0.95, s=0.8, mu='geflecht', f2='#e0cba6'), 'Teppichgruen': dict(f='#8fb39a', r=0.95, s=0.8, mu='geflecht', f2='#769a82'),
    'Tafel':       dict(f='#33483f', r=0.9), 'Kreide': dict(f='#f3f3ea', r=1.0), 'KreideRosa': dict(f='#f4b2b0', r=1.0),
    'Seil':        dict(f='#d9bf93', r=0.95), 'Faden': dict(f='#f5f2ea', r=0.8), 'Eisblock': dict(f='#e4f6ff', r=0.12, k=1.0, e=('#d9f2ff', 0.35)),
    'Murmel1':     dict(f='#3f8fd6', r=0.08, k=1.0), 'Murmel2': dict(f='#e8555f', r=0.08, k=1.0), 'Murmel3': dict(f='#57b76a', r=0.08, k=1.0),
    'Murmel4':     dict(f='#f2b632', r=0.08, k=1.0), 'Wackelpudding': dict(f='#e8425a', r=0.08, k=1.0, e=('#e8425a', 0.12)),
    'Karton':      dict(f='#d6b283', r=0.9), 'Zuckerwuerfel': dict(f='#fdfbf6', r=0.6, mu='koernig', f2='#ece8df'),
    'Radiergrau':  dict(f='#5a5e66', r=0.6), 'Schuerze': dict(f='#5b9aa0', r=0.85, s=0.6, mu='streifen', f2='#f4efe4', d=True),
    'Walnuss':     dict(f='#b98a55', r=0.7), 'Haselnuss': dict(f='#a8683a', r=0.4, k=0.3), 'Erdbeermilch': dict(f='#f4a3b6', r=0.25, k=0.6), 'Spinne': dict(f='#7a5540', r=0.8), 'Taefer': dict(f='#dfe9d8', r=0.55, k=0.2, mu='streifen', f2='#cddcc6'),
    'Ballonrot':   dict(f='#e4574a', r=0.45, k=0.3), 'Ballongelb': dict(f='#f8c850', r=0.45, k=0.3), 'Ballonweiss': dict(f='#fdf5e4', r=0.45, k=0.3),
    'Mint':        dict(f='#a3cdbb', r=0.3, k=0.6), 'Lachs': dict(f='#ef8d66', r=0.35, k=0.5), 'Sonnengelb': dict(f='#f5cf73', r=0.35, k=0.5),
    'Ocker':       dict(f='#dfa336', r=0.35, k=0.5),
    'Wimpel1':     dict(f='#e2574b', r=0.8, d=True), 'Wimpel2': dict(f='#f6cb55', r=0.8, d=True), 'Wimpel3': dict(f='#4d93b8', r=0.8, d=True),
    'Wimpel4':     dict(f='#8cc3a4', r=0.8, d=True), 'Wimpel5': dict(f='#fbf3e2', r=0.8, d=True),
    'Oliv':        dict(f='#7f8f4e', r=0.6), 'Wichteltuer': dict(f='#c9463a', r=0.4, k=0.4),
})


# ---- Dreiecke sparen: kleine Rundungen brauchen weniger Segmente (gilt für alle Bauteile der Küche) ----
_dreh_voll, _kugel_voll = Teil.dreh, Teil.kugel


def _dreh_sparsam(self, cx, cz, profil, mat, segs=16, **kw):
    if not kw.get('welle'):
        rm = max(r for r, _ in profil)
        segs = min(segs, round(3.7 + 3.8 * math.sqrt(rm) + 1.3 * rm))
    return _dreh_voll(self, cx, cz, profil, mat, segs=segs, **kw)


def _kugel_sparsam(self, mitte, r, mat, segs=12, ringe=7, skala=(1, 1, 1)):
    w = math.sqrt(r * max(skala))
    prof = [(math.sin(PI * i / n), -math.cos(PI * i / n)) for n in (min(ringe, max(3, round(2.7 + 2.05 * w))),) for i in range(n + 1)]
    vs = _dreh_voll(self, 0, 0, prof, mat, segs=min(segs, round(3.7 + 3.8 * w + 1.2 * w * w)), achse=((0, 0, 0), (0, 1, 0)))
    for v in vs:
        v.co = V((v.co.x * r * skala[0], v.co.y * r * skala[1], v.co.z * r * skala[2])) + V(mitte)
    self.weich(vs)
    return vs


Teil.dreh, Teil.kugel = _dreh_sparsam, _kugel_sparsam


# ---- Plätze suchen ------------------------------------------------------------------------------
def nahe(pts, wx, wz):
    return sorted(pts, key=lambda p: (p[0] - wx) ** 2 + (p[1] - wz) ** 2)


def ort(z, x, zz, r, hoch=6, ausser=(), weit=70, merken=True, unten=0):
    """Freie Stelle auf dem Fußboden, möglichst nahe an (x, zz)."""
    n = int(weit / 2)
    for px, pz in nahe([(x + i * 2, zz + j * 2) for i in range(-n, n + 1) for j in range(-n, n + 1)], x, zz):
        if not (r + 1.2 < px < z.B - r - 1.2 and r + 1.2 < pz < z.T - r - 1.2):
            continue
        if any(math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr in z.kram):
            continue
        if z.frei_moebel(px, pz, r, ausser) and z.frei(px, pz, unten, hoch, r=r):
            if merken:
                z.kram.append((px, pz, r))
            return px, pz
    return None


def flaeche(z, m, r, hoch, wx, wz, weit=60, merken=True):
    """Freie Stelle auf der Oberseite des Möbels m, möglichst nahe an (wx, wz)."""
    h = m['h']
    for x, zz in nahe(raster(m['x'] - m['b'] / 2 + r + 0.4, m['x'] + m['b'] / 2 - r - 0.4,
                             m['z'] - m['t'] / 2 + r + 0.4, m['z'] + m['t'] / 2 - r - 0.4, 1.0), wx, wz):
        if math.hypot(x - wx, zz - wz) > weit:
            break
        if any(abs(by - h) < 1 and math.hypot(x - bx, zz - bz) < r + br for bx, bz, br, by in z.oben):
            continue
        if z.frei(x, zz, h + 0.1, h + hoch, r=r):
            if merken:
                z.oben.append((x, zz, r, h))
            return x, zz
    return None


def wandteil(w):
    return next(t for t in Teil.alle if t.name == 'wand_' + w)


def maus_platz(z):
    """Stelle an der Südwand für das Mauseloch: davor muss der Boden frei sein, möglichst gut von den Bodenstrecken zu sehen."""
    for x in sorted(range(40, int(z.B) - 30, 2), key=lambda x: abs(x - z.B * 0.5)):
        if z.frei(x, z.T - 9, 0, 8, r=8):
            return float(x)
    return None


# ---- Bausteine -----------------------------------------------------------------------------------
def blatt(t, p, d, L, B, mat, mat2=None, haengen=0.25, falz=0.3, n=5):
    """Blatt mit zwei Hälften, leicht zur Mittelrippe gefaltet, hellere Rippe, Spitze hängt."""
    p, d = V(p), V(d).normalized()
    s = d.cross(V((0, 1, 0)))
    s = s.normalized() if s.length > 1e-3 else V((1, 0, 0))
    nr = s.cross(d).normalized()
    reihen = []
    for i in range(n + 1):
        u = i / n
        w = B * math.sin(PI * (0.05 + 0.95 * u) ** 0.8) + 0.02 * B
        m = p + d * L * u - V((0, 1, 0)) * haengen * L * u * u
        reihen.append([t.bm.verts.new(m + s * w * c + nr * falz * w * abs(c)) for c in ((-1, -0.09, 0.09, 1) if mat2 else (-1, 0, 1))])
    fs = []
    for a, b in zip(reihen, reihen[1:]):
        for k in range(len(a) - 1):
            fs.append(t.face([a[k], a[k + 1], b[k + 1], b[k]], mat2 if mat2 and k == 1 else mat))
    t.weich([v for r in reihen for v in r])
    return fs


def stern(cx, cy, r, n=5, innen=0.45, a0=0.0):
    return [(cx + math.sin(a0 + PI * k / n) * r * (1 if k % 2 == 0 else innen),
             cy + math.cos(a0 + PI * k / n) * r * (1 if k % 2 == 0 else innen)) for k in range(2 * n)]


def flach(t, pts, y, mat):
    """Waagrechtes Vieleck, Oberseite nach oben (Pfützen, Papier, Aufkleber)."""
    f = t.face([t.bm.verts.new(V((x, y, zz))) for x, zz in pts], mat)
    f.normal_update()
    if f.normal.y < 0:
        f.normal_flip()
    return f


def pfuetze(t, cx, cz, r, mat, rnd, y=0.04, dick=0.12, lang=1.0, n=28):
    """Flache Lache mit weichem, unregelmäßigem Rand."""
    ph = [rnd.uniform(0, 6.3) for _ in range(3)]
    def rad(a):
        return r * (1 + 0.16 * math.sin(2 * a + ph[0]) + 0.1 * math.sin(3 * a + ph[1]) + 0.05 * math.sin(5 * a + ph[2]))
    ringe = [[V((cx + math.cos(a) * rad(a) * f * lang, yy, cz + math.sin(a) * rad(a) * f)) for a in [2 * PI * k / n for k in range(n)]]
             for f, yy in ((1.0, y), (0.97, y + dick * 0.7), (0.86, y + dick))]
    t.weich(t.loft(ringe, mat, unten=False))


def bluete(t, p, r, mat, mitte='Bluetengelb', n=8, neig=0.25):
    p = V(p)
    for k in range(n):
        a = 2 * PI * k / n
        blatt(t, p, (math.cos(a), neig, math.sin(a)), r, r * 0.3, mat, haengen=0.15, falz=0.15, n=2)
    t.kugel(p + V((0, r * 0.08, 0)), r * 0.3, mitte, segs=8, ringe=5, skala=(1, 0.6, 1))


def topf_terra(t, x, zz, y, r, hoch, mat='Terrakotta', segs=20):
    t.dreh(x, zz, [(0, y), (r * 0.72, y), (r * 0.94, y + hoch * 0.78), (r * 1.08, y + hoch * 0.8), (r * 1.08, y + hoch),
                   (r * 0.92, y + hoch), (r * 0.9, y + hoch * 0.9), (0, y + hoch * 0.9)], mat, segs=segs)
    t.dreh(x, zz, [(r * 0.9, y + hoch * 0.89), (r * 0.5, y + hoch * 0.94), (0, y + hoch * 0.95)], 'Erde', segs=12)
    return y + hoch * 0.93


def kork(t, x, zz, y, r=1.0, hoch=2.0, streifen=None):
    t.dreh(x, zz, [(r, y), (r, y + hoch - 0.15), (r * 0.9, y + hoch), (0, y + hoch)], 'Kork', segs=12)
    if streifen:
        t.dreh(x, zz, [(r + 0.04, y + hoch * 0.35), (r + 0.04, y + hoch * 0.65)], streifen, segs=12)


def faehnchen(t, x, zz, mat, hoch=5.2, richtung=0.0, y=0.0, sockel=True):
    """Papierfähnchen am Zahnstocher, in einem Klecks Teig."""
    if sockel:
        t.kugel((x, y + 0.15, zz), 0.8, 'Butter', segs=10, ringe=5, skala=(1, 0.6, 1))
    t.zylinder((x, y, zz), (x, y + hoch, zz), 0.13, 'Buche', segs=6)
    d = V((math.cos(richtung), 0, math.sin(richtung)))
    q = V((-d.z, 0, d.x))
    o = V((x, y + hoch - 0.2, zz))
    r = [[t.bm.verts.new(o + d * 2.9 * u + q * 0.28 * math.sin(u * 5) - V((0, 0.95 + s * 0.95 * (1 - u * 0.75), 0))) for s in (-1, 1)] for u in (0, 0.33, 0.66, 1)]
    for a, b in zip(r, r[1:]):
        t.face([a[0], a[1], b[1], b[0]], mat)


def wimpelkette(t, a, b, durch, n, mats, quer, gr=3.2):
    """Wimpel an einer Schnur zwischen a und b, durch = Durchhang."""
    a, b = V(a), V(b)
    P = lambda s: a + (b - a) * s - V((0, 4 * durch * s * (1 - s), 0))
    t.rohr([P(k / 12) for k in range(13)], 0.12, 'Seil', n=4, deckel=False)
    d = (b - a).normalized()
    for k in range(n):
        s = (k + 0.5) / n
        p, w = P(s), V(quer) * 0.15
        h = gr / (b - a).length
        l, r = P(s - h * 0.45) + w, P(s + h * 0.45) + w
        u = p - V((0, gr * 1.35, 0)) + w * 3
        t.face([t.bm.verts.new(q) for q in (l, r, u)], mats[k % len(mats)])


def lichterkette(t, a, b, durch, n, mats, kabel=True, r=0.42):
    a, b = V(a), V(b)
    P = lambda s: a + (b - a) * s - V((0, 4 * durch * s * (1 - s), 0))
    if kabel:
        t.rohr([P(k / 14) for k in range(15)], 0.1, 'Oliv', n=3, deckel=False)
    for k in range(n):
        p = P((k + 0.5) / n)
        t.zylinder(p, p - V((0, 0.5, 0)), 0.2, 'Oliv', segs=4)
        t.kugel(p - V((0, 0.5 + r * 1.1, 0)), r, mats[k % len(mats)], segs=6, ringe=4, skala=(1, 1.35, 1))


def etikett(t, x, zz, y, r, hoch, richtung, mat='Papier', band='Topf1'):
    """Aufgeklebtes Schildchen ohne Schrift auf einem runden Glas, mit einem farbigen Strich."""
    for (y0, y1, off, mt, w) in ((y, y + hoch, 0.05, mat, 0.62), (y + hoch * 0.3, y + hoch * 0.55, 0.09, band, 0.42)):
        vs = [[t.bm.verts.new(V((x + math.cos(richtung + w * k / 2) * (r + off), yy, zz + math.sin(richtung + w * k / 2) * (r + off)))) for yy in (y0, y1)] for k in range(-2, 3)]
        for a, b in zip(vs, vs[1:]):
            f = t.face([a[0], a[1], b[1], b[0]], mt)
            f.normal_update()
            if f.normal.dot(V((math.cos(richtung), 0, math.sin(richtung)))) < 0:
                f.normal_flip()


def ellipse(cx, cz, a, b, y, n=24, welle=0.0, a0=0.0):
    return [[round(cx + math.cos(a0 + 2 * PI * k / n) * a, 2), round(y + welle * math.sin(6 * PI * k / n), 2),
             round(cz + math.sin(a0 + 2 * PI * k / n) * b, 2)] for k in range(n)]


def bahn_frei(z, pts, r):
    return all(2 < x < z.B - 2 and 2 < zz < z.T - 2 and z.frei(x, zz, y - r, y + r, r=r) for x, y, zz in pts)


def falter(name, pts, mats, tempo=7, s=1.0):
    """Schmetterling: Körper auf der Bahn, zwei schlagende Flügel."""
    o = V(pts[0])
    k = Teil(name, ursprung=o, leben=dict(art='bahn', punkte=pts, tempo=tempo))
    k.kugel(o, 0.2 * s, 'Hummelbraun', segs=8, ringe=5, skala=(4.0, 1, 1))
    for sg in (-1, 1):
        k.rohr([o + V((0.7 * s, 0.1, 0)), o + V((1.3 * s, 0.5 * s, sg * 0.35 * s))], 0.04 * s, 'Hummelbraun', n=3)
        f = Teil(name + ('_l' if sg < 0 else '_r'), ursprung=o, eltern=name, leben=dict(art='pendel', achse=(1, 0, 0), winkel=52 * sg, periode=0.36))
        umr = [(0.5, 0.1), (1.35, 0.9), (1.5, 1.75), (0.9, 2.1), (0.25, 1.65), (-0.25, 1.75), (-0.9, 1.55), (-1.05, 0.95), (-0.5, 0.1)]
        f.face([f.bm.verts.new(o + V((x * s, 0.1, sg * w * s))) for x, w in umr], mats[0])
        f.face([f.bm.verts.new(o + V(((x * 0.55 + 0.1) * s, 0.14, sg * (w * 0.55 + 0.35) * s))) for x, w in umr], mats[1])


def hummel(name, pts, tempo=9, s=1.0):
    o = V(pts[0])
    k = Teil(name, ursprung=o, leben=[dict(art='bahn', punkte=pts, tempo=tempo), dict(art='schweb', hub=0.5, periode=1.3)])
    for dx, r, mt in ((-1.0, 0.62, 'BluetenWeiss'), (-0.55, 0.85, 'Hummelbraun'), (0.0, 0.95, 'Hummelgelb'), (0.5, 0.82, 'Hummelbraun'), (0.95, 0.62, 'Hummelgelb'), (1.35, 0.42, 'Hummelbraun')):
        k.kugel(o + V((dx * s, 0, 0)), r * s, mt, segs=10, ringe=6, skala=(0.7, 0.92, 1))
    f = Teil(name + '_fluegel', ursprung=o + V((0.2, 0.8 * s, 0)), eltern=name, leben=dict(art='pendel', achse=(1, 0, 0), winkel=16, periode=0.09))
    for sg in (-1, 1):
        blatt(f, o + V((0.2, 0.8 * s, 0)), (-0.45, 0.35, sg), 1.9 * s, 0.5 * s, 'Fluegel', haengen=0.05, falz=0.05, n=4)


# ---- Teile, die die Möbelbauer rufen -------------------------------------------------------------
def ausblick(t, x0, x1, y0, y1):
    """Morgenlandschaft hinter dem Küchenfenster (gehört zur Wand, nur im Spiel zu sehen) und Geranienkasten auf dem Sims draußen."""
    a, b, tz = x0 - 26, x1 + 26, -15.0
    def P(pts, zz, mat):
        deko_flaeche(t, (0, 0, zz), (0, 0, 1), (1, 0, 0), pts, 0, mat)
    s = [y0 - 8, y0 + (y1 - y0) * 0.38, y0 + (y1 - y0) * 0.68, y1 + 6]
    for (u, v, m) in zip(s, s[1:], ('Aussenhimmel3', 'Aussenhimmel2', 'Aussenhimmel1')):
        P([(a, u), (b, u), (b, v), (a, v)], tz, m)
    B = b - a
    for cx, cy, r in ((0.3, 0.8, 5), (0.35, 0.83, 6.2), (0.41, 0.8, 4.6), (0.68, 0.66, 4), (0.73, 0.69, 5), (0.79, 0.66, 3.8)):
        P(kreis_pts(a + B * cx, y0 + (y1 - y0) * cy, r, 18, sy=0.62), tz + 0.5 + cx * 0.3, 'Aussenwolke')
    def huegel(basis, hub, ph, zz, mat):
        P([(b, s[0]), (b, basis)] + [(b - B * k / 24, basis + hub * math.sin(k / 24 * 5.2 + ph)) for k in range(25)] + [(a, s[0])], zz, mat)
    huegel(y0 + 17, 4.5, 0.4, tz + 1.2, 'Aussenberg1')
    hx = a + B * 0.62
    P([(hx - 4, y0 + 12), (hx + 4, y0 + 12), (hx + 4, y0 + 18), (hx - 4, y0 + 18)], tz + 1.5, 'Aussenhaus')
    P([(hx - 5, y0 + 18), (hx + 5, y0 + 18), (hx, y0 + 22.5)], tz + 1.6, 'Aussendach')
    huegel(y0 + 10, 3.2, 2.2, tz + 2.2, 'Aussenberg2')
    for cx, hh, r, mt in ((0.27, 20, 7, 'Aussenbaum1'), (0.47, 13, 4.5, 'Aussenbaum2'), (0.76, 17, 6, 'Aussenbaum1')):
        x = a + B * cx
        P([(x - 0.8, y0), (x + 0.8, y0), (x + 0.5, y0 + hh), (x - 0.5, y0 + hh)], tz + 2.8, 'Aussenstamm')
        for k, (dx, dy, f) in enumerate(((0, 1, 1), (-0.75, 0.2, 0.7), (0.75, 0.3, 0.72), (0.1, 0.35, 0.6))):
            P(kreis_pts(x + dx * r, y0 + hh + dy * r, r * f, 16), tz + 3.0 + 0.15 * k, 'Aussenbaum2' if k == 3 else mt)
    # Blumenkasten auf dem Außensims
    xm, rnd = x0 + (x1 - x0) * 0.76, random.Random(4)
    t.quader(x0, x1, y0 - 1.2, y0 + 0.2, -9.0, -3.0, 'Marmor')
    t.klotz(xm, -6, 9, 2, y0 + 0.2, y0 + 4.2, 'Terrakotta', r=0.6, fo=0.3, n=2, m=1)
    for k in range(16):
        p = V((xm - 8 + k * 1.07, y0 + 4 + rnd.uniform(1, 4.5), -6 + rnd.uniform(-1.2, 1.2)))
        t.kugel(p, rnd.uniform(1.0, 1.5), ('Geranie', 'Blatt', 'Tulpe3', 'BlattHell')[k % 4], segs=7, ringe=4, skala=(1, 0.75, 0.9))


def backofen(t, R, um, hu, y0, y1, w, fd):
    """Backofentür mit Sichtfenster, dahinter die beleuchtete Röhre mit einem Gugelhupf, der langsam aufgeht."""
    fu, f0, f1 = hu - 3.0, y0 + 4.5, y1 - 6.2
    tuer = w - fd
    R.klotz(t, um, tuer, hu, fd, y0, f0, 'Edelstahl', r=0.3, fu=0.28, n=2, m=1)
    R.klotz(t, um, tuer, hu, fd, f1, y1, 'Edelstahl', r=0.3, fo=0.28, n=2, m=1)
    for sg in (-1, 1):
        R.klotz(t, um + sg * (hu + fu) / 2, tuer, (hu - fu) / 2, fd, f0 - 0.1, f1 + 0.1, 'Edelstahl', n=0)
        R.klotz(t, um + sg * (hu + 0.3), w + 11, 0.4, 11, y0, y1 + 3, 'Ofeninnen', n=0)
        R.klotz(t, um + sg * (hu - 0.7), w + 10, 0.5, 9, f0 + 3.0, f0 + 3.5, 'Chrom', n=0)     # Schienen
    R.klotz(t, um, w + 11, hu, 11, f0 - 1.4, f0 - 0.8, 'Ofeninnen', n=0)
    R.klotz(t, um, w + 11, hu, 11, f1 + 0.6, f1 + 1.2, 'Ofeninnen', n=0)
    R.klotz(t, um, w + 21, hu, 0.5, f0 - 1, f1 + 1, 'Ofeninnen', n=0)
    R.klotz(t, um, w - fd, fu + 0.1, 0.12, f0, f1, 'Ofenscheibe', n=0)
    boden = f0 + 3.5
    for k in range(9):                                                                          # Gitterrost
        u = um - hu + 1.2 + k * (2 * hu - 2.4) / 8
        t.zylinder(R.p(u, boden - 0.15, w + 2.5), R.p(u, boden - 0.15, w + 19), 0.14, 'Chrom', segs=5)
    li = Teil('ofenlicht', ursprung=R.p(um, f1 - 1.0, w + 9), leben=[dict(art='licht', wie='flacker', von=0.7, bis=1.0),
              dict(art='schein', farbe='#ffab55', groesse=26, staerke=0.3)])
    for sg in (-1, 1):
        li.kugel(R.p(um + sg * hu * 0.62, f1 - 0.6, w + 13), 1.1, 'Ofenlicht', segs=10, ringe=5, skala=(1, 0.6, 1))
    li.zylinder(R.p(um - hu + 2, f0 - 0.4, w + 18), R.p(um + hu - 2, f0 - 0.4, w + 18), 0.3, 'Glutdraht', segs=6)
    li.zylinder(R.p(um - hu + 2, f0 - 0.4, w + 12), R.p(um + hu - 2, f0 - 0.4, w + 12), 0.3, 'Glutdraht', segs=6)
    p = R.p(um, boden, w + 7.5)
    ku = Teil('gugelhupf', ursprung=p, leben=dict(art='puls', von=0.9, bis=1.1, periode=9))
    prof = [(1.4, boden), (4.8, boden), (5.8, boden + 1.0), (6.0, boden + 2.4), (5.4, boden + 4.4), (4.2, boden + 6.0), (3.0, boden + 6.5), (2.0, boden + 6.0), (1.4, boden + 4.6)]
    ku.weich(ku.dreh(p.x, p.z, prof, 'Teigkuchen', segs=30, welle=(0.07, 10)))
    ku.weich(ku.dreh(p.x, p.z, [(4.75, boden + 5.0), (4.5, boden + 5.75), (3.9, boden + 6.45), (3.0, boden + 6.8), (2.1, boden + 6.4), (1.5, boden + 5.6)], 'Glasur', segs=30, welle=(0.09, 10)))


# ---- Hauptfunktion -------------------------------------------------------------------------------
def leben_und_deko(z):
    rnd = random.Random(2026)
    t = Teil('deko_boden')
    for f in (deko_fenster, deko_zeilen, deko_westwand, deko_kuehlschrank, deko_insel, deko_essplatz, deko_unterm_tisch,
              deko_katze, deko_baustelle, deko_ameisen, deko_schnecken, deko_grosse_pflanzen, deko_suedwand, deko_waende,
              deko_ballon, deko_tribuenen, deko_streckenrand):
        f(z, t, rnd)


def deko_fenster(z, t, rnd):
    fb, sp = z.finde('fensterbank'), z.finde('spuele')
    if not fb:
        return
    d = Teil('deko_fenster')
    h, zz, hb = fb['h'], fb['z'] + 0.3, fb['b'] / 2
    X = lambda f: fb['x'] + f * hb
    # Kräuter: unten Topf mit Schild am Stab, oben das Grün als eigenes, raschelndes Teil
    for i, (name, f, mat) in enumerate((('basilikum', -0.8, 'Terrakotta'), ('rosmarin', -0.42, 'Mint'), ('schnittlauch', 0.42, 'Terrakotta'), ('petersilie', 0.8, 'Topf2'))):
        x, r = X(f), 2.9
        y = topf_terra(d, x, zz, h, r, 5.4, mat)
        d.zylinder((x + 1.9, y, zz + 1.2), (x + 2.1, y + 3.4, zz + 1.5), 0.12, 'Buche', segs=5)
        d.klotz(x + 2.1, zz + 1.55, 1.0, 0.12, y + 2.6, y + 4.2, ('Bild5', 'Zeitung3', 'Bild5', 'Zeitung4')[i], r=0.1, n=1)
        g = Teil(name, ursprung=(x, y, zz), leben=[dict(art='pendel', achse=(0.3, 0, 1), winkel=1.6, periode=3.4 + i * 0.5, phase=i * 0.23),
                                                  dict(art='nah', radius=17, tut='wackel', achse=(1, 0, 0.3), winkel=8, dauer=1.8)])
        if name == 'basilikum':
            for k in range(9):
                a = k * 2.4
                q = V((x + math.cos(a) * 0.5 * (k % 3), y, zz + math.sin(a) * 0.5 * (k % 3)))
                top = q + V((math.cos(a) * (0.6 + k * 0.17), 2.6 + ((k * 5) % 7) * 0.62, math.sin(a) * (0.6 + k * 0.12)))
                g.rohr([q, top], 0.13, 'Stiel', n=4, deckel=False)
                for j in range(3):
                    b = a + j * 2 * PI / 3
                    blatt_rund(g, top, V((math.cos(b), 0.35, math.sin(b))), 2.1, 'Basilikum' if (j + k) % 2 else 'BasilikumHell', segs=7, ringe=4)
                blatt_rund(g, top, V((math.cos(a) * 0.4, 1, math.sin(a) * 0.4)), 1.2, 'BasilikumHell', segs=6, ringe=3)
        elif name == 'petersilie':
            for k in range(11):
                a = k * 2.4
                q = V((x, y, zz))
                top = q + V((math.cos(a) * (0.5 + k * 0.17), 3.0 + ((k * 5) % 7) * 0.6, math.sin(a) * (0.5 + k * 0.13)))
                g.rohr([q, top], 0.11, 'Stiel', n=3, deckel=False)
                for j in range(5):      # krause Fiederblättchen
                    b = a + j * 2 * PI / 5
                    g.kugel(top + V((math.cos(b) * 0.7, 0.15 * (j % 2), math.sin(b) * 0.7)), 0.62, 'Blatt' if (j + k) % 3 else 'BlattHell', segs=6, ringe=3, skala=(1, 0.55, 1))
        elif name == 'rosmarin':
            for k in range(8):
                a = k * 2.4
                q = V((x + math.cos(a) * 0.7, y, zz + math.sin(a) * 0.7))
                top = q + V((math.cos(a) * (0.5 + 0.22 * k), 8.6 - 0.45 * k, math.sin(a) * (0.4 + 0.15 * k)))
                g.rohr([q, top], 0.12, 'Rinde', n=3, deckel=False)
                for j in range(15):
                    s, b = 0.16 + j * 0.057, j * 2.4
                    blatt(g, q + (top - q) * s, (math.cos(b), 0.8, math.sin(b)), 1.9 - 0.6 * s, 0.2, 'Rosmarin' if j % 3 else 'RosmarinHell', haengen=0, falz=0.3, n=2)
                if k % 2:
                    g.kugel(top, 0.4, 'Lavendel', segs=6, ringe=4)
        else:
            for k in range(26):
                a, rr = rnd.uniform(0, 2 * PI), rnd.uniform(0, r * 0.7)
                b = V((x + math.cos(a) * rr, y, zz + math.sin(a) * rr * 0.9))
                lean = V((math.cos(a), 0, math.sin(a) * 0.6)) * rnd.uniform(0.5, 2.4)
                L = rnd.uniform(6, 9.6)
                g.rohr([b, b + V((0, L * 0.5, 0)) + lean * 0.35, b + V((0, L, 0)) + lean], [0.17, 0.15, 0.07], 'Schnittlauch' if k % 3 else 'BlattHell', n=4, deckel=False)
                if k % 5 == 0:
                    g.kugel(b + V((0, L + 0.6, 0)) + lean, 0.85, 'Bluete', segs=9, ringe=6)
    # Kleine Dinge dazwischen: drei Kiesel und eine Sprühflasche
    x = X(0.14)
    d.dreh(x, zz, [(0, h), (1.3, h), (1.5, h + 0.6), (1.5, h + 4.4), (0.7, h + 5.4), (0.6, h + 6.0), (0, h + 6.0)], 'Murmel3', segs=14)
    d.klotz(x, zz + 0.4, 0.55, 1.2, h + 6.0, h + 7.0, 'Weiss', r=0.3, fo=0.3, n=2, m=1)
    for k, r in enumerate((0.8, 0.6, 0.45)):
        d.kugel((X(-0.12) + k * 1.5, h + r * 0.5, zz + 0.6), r, ('Stein', 'Marmor', 'Keramik')[k], segs=8, ringe=5, skala=(1.2, 0.55, 1))
    # Marienkäfer spaziert über die Fensterbank
    y = h + 0.02
    pts = [[round(X(-0.2) + 1.2 * k, 2), y, round(fb['z'] + fb['t'] / 2 - 0.5 + (0.35 if k % 2 else 0), 2)] for k in range(8)]
    pts += [[p[0], y, round(p[2] + 0.75, 2)] for p in reversed(pts)]
    mk = Teil('marienkaefer', ursprung=pts[0], leben=dict(art='bahn', punkte=pts, tempo=1.1))
    o = V(pts[0])
    mk.kugel(o + V((0, 0.22, 0)), 0.42, 'Tomate', segs=10, ringe=6, skala=(1.15, 0.75, 1))
    mk.kugel(o + V((0.42, 0.2, 0)), 0.2, 'Kunststoff', segs=8, ringe=5)
    for dx, dz in ((0.12, 0.2), (0.12, -0.2), (-0.2, 0.16), (-0.2, -0.16)):
        mk.kugel(o + V((dx, 0.49, dz)), 0.085, 'Kunststoff', segs=6, ringe=4, skala=(1, 0.5, 1))
    # Vogel auf dem Sims draußen, pickt
    ox, oy = fb['x'] - hb * 0.35, h + 0.8
    vg = Teil('vogel', ursprung=(ox, oy, -6), leben=[dict(art='pendel', achse=(0, 0, 1), winkel=11, periode=2.7), dict(art='nah', radius=16, tut='huepf', hub=1.6, dauer=0.9)])
    vg.kugel((ox, oy + 2.0, -6), 1.7, 'Vogel', segs=14, ringe=9, skala=(1.25, 1, 0.95))
    vg.kugel((ox + 0.55, oy + 1.75, -5.95), 1.5, 'Vogelbrust', segs=12, ringe=8, skala=(1.05, 0.9, 0.95))
    vg.kugel((ox + 1.5, oy + 3.5, -6), 1.05, 'Vogel', segs=12, ringe=8)
    vg.zylinder((ox + 2.4, oy + 3.4, -6), (ox + 3.3, oy + 3.2, -6), 0.28, 'Karotte', segs=6, r2=0.04)
    vg.klotz(ox - 2.7, -6, 1.5, 0.45, oy + 1.9, oy + 2.2, 'Vogel', r=0.2, n=1)
    for dz in (-0.5, 0.5):
        vg.zylinder((ox + 0.2, oy - 0.6, -6 + dz), (ox + 0.2, oy + 0.7, -6 + dz), 0.1, 'Karotte', segs=5)
    # Sonnenstaub im Fensterlicht, Schmetterling an den Kräutern
    knoten('sonnenstaub', (fb['x'], h + 6, fb['z'] + 30), dict(art='teilchen', sorte='staub', menge=1.5, weit=34))
    pts = [[round(fb['x'] + math.sin(2 * PI * k / 26) * hb * 0.95, 2), round(h + 13 + 3.2 * math.sin(6 * PI * k / 26), 2),
            round(fb['z'] + 9 + 5 * math.sin(4 * PI * k / 26), 2)] for k in range(26)]
    falter('falter', pts, ('Falter1', 'Falter2'), tempo=9, s=1.0)
    # Tropfender Hahn, ein paar Seifenblasen über dem Becken
    if sp:
        w = wand_richtung(z, sp)
        vor = V((-w[0], 0, -w[1]))
        o = V((sp['x'], sp['h'] + 6.6, sp['z'])) - vor * (sp['t'] / 2 - 1.6)
        o.z = max(o.z, fb['z'] + fb['t'] / 2 + 1.6)
        o += vor * 5.0
        knoten('hahntropfen', o, dict(art='teilchen', sorte='tropfen', menge=0.5, auf=0.7, groesse=1.3))
        knoten('spuelblasen', (sp['x'] + sp['b'] * 0.3, sp['h'] + 0.5, sp['z'] - 3), dict(art='teilchen', sorte='blasen', menge=0.7, weit=5, groesse=0.8))


def deko_zeilen(z, t, rnd):
    zl = next((m for m in z.moebel if kochfeld_lage(z, m)), None)
    zo = z.finde('zeile_oben')
    d = Teil('deko_zeile')
    # Dampf, glühende Kochzone
    for k, (x, y, zz, r) in enumerate(z.toepfe):
        knoten('topfdampf%d' % k, (x, y + r * 1.1 + (2.0 if k == 0 else 0), zz), dict(art='teilchen', sorte='dampf', menge=0.7 if k == 0 else 1.1, weit=r * 0.5, groesse=1.0))
    if z.toepfe:
        x, y, zz, r = z.toepfe[0]
        g = Teil('kochglut', ursprung=(x, y, zz), leben=[dict(art='licht', von=0.45, bis=1.0, periode=3.6), dict(art='schein', farbe='#ff6a30', groesse=r * 3.6, staerke=0.3)])
        for x, y, zz, r in z.toepfe:
            g.dreh(x, zz, [(r - 0.8, y + 0.05), (r + 0.75, y + 0.05), (r + 0.75, y + 0.09), (r - 0.8, y + 0.09)], 'Glut', segs=26)
    if zl:
        h, zv = zl['h'], zl['z'] + zl['t'] / 2
        R = Rahmen(zl, wand_richtung(z, zl))
        wandx = lambda r: zl['x'] - zl['b'] / 2 + r + 0.8
        # Toaster: der Toast hüpft, wenn oben ein Auto vorbeikommt
        p = flaeche(z, zl, 4.4, 9, wandx(4.4), zv - 52)
        if p:
            x, zz = p
            d.klotz(x, zz, 3.2, 5.6, h, h + 0.8, 'Kunststoff', r=1.2, n=3)
            d.klotz(x, zz, 3.5, 5.9, h + 0.7, h + 7.6, 'Mint', r=1.6, fo=1.5, fu=0.4, n=4, m=3)
            for dx in (-1.25, 1.25):
                d.klotz(x + dx, zz, 0.62, 4.2, h + 7.4, h + 7.66, 'Kunststoff', r=0.3, n=2)
            d.klotz(x + 3.65, zz + 3.4, 0.4, 0.8, h + 4.6, h + 5.4, 'Chrom', r=0.3, fo=0.2, n=2, m=1)
            d.dreh(0, 0, [(0, 0), (0.8, 0), (0.7, 0.5), (0, 0.6)], 'Chrom', segs=12, achse=((x + 3.45, h + 2.6, zz + 3.4), (1, 0, 0)))
            to = Teil('toast', ursprung=(x, h + 6, zz), leben=dict(art='nah', radius=26, tut='huepf', hub=5.5, dauer=1.3))
            for dx in (-1.25, 1.25):
                pr = [(-3.2, h + 4), (3.2, h + 4), (3.3, h + 8.2), (3.7, h + 9.0), (3.2, h + 10.0), (1.5, h + 10.3), (-1.5, h + 10.3), (-3.2, h + 10.0), (-3.7, h + 9.0), (-3.3, h + 8.2)]
                to.loft([[V((x + dx + o, y, zz + u)) for u, y in pr] for o in (-0.42, 0.42)], 'Brot')
                to.loft([[V((x + dx + o, y * 0.86 + (h + 7) * 0.14, zz + u * 0.86)) for u, y in pr] for o in (-0.46, 0.46)], 'Krume')
        # Einmachgläser und Marmeladen mit Schildchen, Keksdose, Teller, Kochbuch mit Lesezeichen
        for k, (inh, dk, r, hh, wz) in enumerate((('Marmelade', 'Gingham', 2.0, 5.6, zv - 10), ('Saft', 'Topf2', 2.0, 5.6, zv - 14.6), ('Gurkenglas', 'Gold', 2.3, 7.4, zv - 20), ('Tomate', 'Weiss', 2.3, 7.4, zv - 25),
                                                  ('Karotte', 'Topf1', 2.0, 6.4, zv - 30))):
            p = flaeche(z, zl, r, hh + 1, wandx(r), wz, weit=22)
            if p:
                glas(d, p[0], p[1], h, r, hh, inh, dk, voll=0.85)
                etikett(d, p[0], p[1], h + hh * 0.22, r, hh * 0.36, 0.0, band=('Topf1', 'Kaese', 'Basilikum', 'Topf1', 'Karotte')[k])
        p = flaeche(z, zl, 3.6, 8, wandx(3.6), zv - 38, weit=24)
        if p:
            x, zz = p
            d.dreh(x, zz, [(0, h), (3.0, h), (3.5, h + 0.8), (3.6, h + 4.8), (3.1, h + 5.8), (0, h + 5.8)], 'Lachs', segs=22)
            d.dreh(x, zz, [(3.62, h + 2.0), (3.66, h + 3.4)], 'Glasur', segs=22)
            d.dreh(x, zz, [(3.3, h + 5.7), (3.4, h + 6.2), (1.2, h + 7.1), (0.6, h + 7.2), (0.9, h + 8.0), (0, h + 8.3)], 'Glasur', segs=18)
        for k in range(3):
            p = flaeche(z, zl, 2.0, 6, wandx(2.0), zl['z'] - zl['t'] / 2 + 8 + k * 7, weit=20)
            if p:
                x, zz = p
                y = topf_terra(d, x, zz, h, 2.0, 3.6, ('Topf2', 'Weiss', 'Lachs')[k])
                for j in range(12):
                    a = j * 2.4
                    blatt(d, (x, y + 0.2 * (j % 4), zz), (math.cos(a), 0.4 + 0.25 * (j % 4), math.sin(a)), 2.2 - 0.03 * j, 0.55, ('Mint', 'BlattHell', 'Rosmarin')[k], 'BasilikumHell', haengen=0.05, falz=0.5, n=3)
        # Messingstange unter den Hängeschränken: Kellen, Pfännchen, Sieb pendeln im Luftzug
        uk = haengeschrank_unterkante(z)
        ys, xs, z0, z1 = uk - 3.5, 3.4, zv - 47, zv - 6
        ww = wandteil('w')
        ww.zylinder((xs, ys, z0), (xs, ys, z1), 0.32, 'Messing', segs=8, rund=0.2)
        for q in (z0 + 1.5, (z0 + z1) / 2, z1 - 1.5):
            ww.zylinder((0.2, ys, q), (xs, ys, q), 0.3, 'Messing', segs=6)
        for k, art in enumerate(('kelle', 'pfanne', 'schaum', 'topf', 'sieb')):
            zz = z0 + 5 + k * (z1 - z0 - 10) / 4
            u = Teil('haengt_' + art, ursprung=(xs, ys + 0.2, zz), leben=[dict(art='pendel', achse=(1, 0, 0), winkel=2.2, periode=2.6 + 0.3 * k, phase=k * 0.2),
                                                                         dict(art='nah', radius=19, hoehe=34, tut='wackel', achse=(1, 0, 0), winkel=16, dauer=2.6, takt=1.2)])
            u.rohr([(xs, ys - 0.6, zz + 0.45), (xs, ys + 0.45, zz + 0.3), (xs, ys + 0.45, zz - 0.3), (xs, ys - 0.9, zz - 0.1)], 0.13, 'Kunststoff', n=5)
            if art in ('kelle', 'schaum'):
                u.klotz(xs, zz, 0.18, 0.45, ys - 10, ys - 0.8, 'Chrom', r=0.15, n=1)
                if art == 'kelle':
                    u.dreh(xs + 1.4, zz, [(0, ys - 12.4), (1.3, ys - 11.9), (1.9, ys - 10.4), (1.75, ys - 10.4), (1.1, ys - 11.6), (0, ys - 12.0)], 'Chrom', segs=14)
                else:
                    u.dreh(0, 0, [(0, 0), (2.2, 0), (2.2, 0.3), (0, 0.3)], 'Chrom', segs=16, achse=((xs - 0.1, ys - 11.6, zz), (1, 0, 0)))
                    for j in range(7):
                        a = j * PI / 3
                        rr = 0 if j == 6 else 1.2
                        u.dreh(0, 0, [(0, 0), (0.26, 0), (0, 0.02)], 'Kunststoff', segs=6, achse=((xs + 0.23, ys - 11.6 + math.sin(a) * rr, zz + math.cos(a) * rr), (1, 0, 0)))
            elif art in ('pfanne', 'topf'):
                r = 3.4 if art == 'pfanne' else 2.6
                u.klotz(xs - 0.6, zz, 0.25, 0.5, ys - 6.2, ys - 0.8, 'Kunststoff' if art == 'pfanne' else 'Messing', r=0.2, n=1)
                tief = 1.3 if art == 'pfanne' else 2.4
                u.dreh(0, 0, [(0, 0), (r * 0.85, 0), (r, tief), (r - 0.2, tief), (r * 0.8, 0.3), (0, 0.3)], 'Kupfer', segs=22, achse=((xs - 1.4, ys - 6 - r, zz), (1, 0, 0)))
            else:
                u.klotz(xs, zz, 0.18, 0.4, ys - 5.5, ys - 0.8, 'Topf1', r=0.15, n=1)
                u.dreh(0, 0, [(2.3, 0), (2.6, 0), (2.6, 0.5), (2.3, 0.5)], 'Chrom', segs=18, achse=((xs, ys - 8.0, zz), (1, 0, 0)))
                u.dreh(0, 0, [(2.35, 0.2), (1.9, -1.2), (0.9, -2.0), (0, -2.2)], 'Deckel', segs=14, achse=((xs, ys - 8.0, zz), (1, 0, 0)))
        # Lichtleisten: unter den Hängeschränken und im Sockel (Leuchtstreifen fest, zwei weiche Lichthöfe)
        kf = kochfeld_lage(z, zl)
        for a, b in ((17.5, kf[1] - 17), (kf[1] + 17, zv - 1)):
            if b - a > 8:
                ww.klotz(13.0, (a + b) / 2, 0.5, (b - a) / 2 - 1, uk - 0.8, uk - 0.42, 'Leuchtband', n=0)
        knoten('kochlicht', (9, uk - 3, zv - 26), dict(art='schein', farbe='#ffd08a', groesse=36, staerke=0.22))
        R.klotz(t, 0, -R.tiefe / 2 + 3.7, R.breite / 2 - 3, 0.25, 3.3, 3.75, 'Leuchtband', n=0)
    # Zeile unter dem Fenster
    if zo:
        h = zo['h']
        fb = z.finde('fensterbank')
        wn = wandteil('n')
        uk = haengeschrank_unterkante(z)
        for a, b in ((17.5, fb['x'] - fb['b'] / 2 - 9), (fb['x'] + fb['b'] / 2 + 9, zo['x'] + zo['b'] / 2 - 1)):
            if b - a > 8:
                wn.klotz((a + b) / 2, 13.0, (b - a) / 2 - 1, 0.5, uk - 0.8, uk - 0.42, 'Leuchtband', n=0)
        RO = Rahmen(zo, wand_richtung(z, zo))
        RO.klotz(t, -RO.a[0] * 16 if RO.a[0] else 0, -RO.tiefe / 2 + 3.7, RO.breite / 2 - 18, 0.25, 3.3, 3.75, 'Leuchtband', n=0)
        x1 = zo['x'] + zo['b'] / 2
        for r, hoch, wx, art in ((3.0, 8, x1 - 10, 'tassen'), (2.4, 9, x1 - 34, 'honig'), (3.4, 6, 40, 'tomaten'), (2.6, 9, 62, 'nudeln'), (2.2, 6, x1 - 42, 'schwein')):
            p = flaeche(z, zo, r, hoch, wx, zo['z'] - zo['t'] / 2 + r + 1, weit=40)
            if not p:
                continue
            x, zz = p
            if art == 'tassen':
                for k, mt in enumerate(('Topf2', 'Lachs', 'Butter')):
                    y = h + k * 2.5
                    d.dreh(x, zz, [(0, y), (1.6, y), (2.0, y + 0.6), (2.2, y + 3.0), (2.0, y + 3.0), (1.7, y + 0.8), (0, y + 0.7)], mt, segs=18)
                    a = 0.5 + k * 1.1
                    e = V((math.cos(a), 0, math.sin(a)))
                    d.rohr([V((x, y + 1.7 + 0.85 * math.cos(PI * j / 6), zz)) + e * (1.95 + 1.0 * math.sin(PI * j / 6)) for j in range(7)], 0.22, mt, n=6)
            elif art == 'honig':
                d.dreh(x, zz, [(0, h), (1.7, h), (2.3, h + 1.6), (2.3, h + 3.6), (1.6, h + 5.0), (1.7, h + 5.4), (0, h + 5.4)], 'Saft', segs=20)
                d.dreh(x, zz, [(1.9, h + 5.3), (1.9, h + 5.9), (0.9, h + 6.5), (0, h + 6.6)], 'Buche', segs=16)
                d.rohr([(x + 1.0, h + 6.2, zz), (x + 2.2, h + 9.0, zz + 0.6)], 0.22, 'Buche', n=6)
                etikett(d, x, zz, h + 1.7, 2.3, 1.8, PI / 2, band='Kaese')
            elif art == 'tomaten':
                d.rohr([(x - 3, h + 0.6, zz), (x - 1, h + 1.9, zz + 0.2), (x + 1.2, h + 1.8, zz - 0.2), (x + 3.2, h + 1.2, zz)], 0.2, 'Stiel', n=5)
                for k in range(6):
                    q = V((x - 2.6 + (k // 2) * 2.4, h + 1.15, zz + (1.25 if k % 2 else -1.25)))
                    d.kugel(q, 1.25, 'Tomate', segs=12, ringe=8, skala=(1, 0.92, 1))
                    for j in range(5):
                        blatt(d, q + V((0, 1.12, 0)), (math.cos(j * 1.26), 0.1, math.sin(j * 1.26)), 0.8, 0.15, 'Stiel', n=2, falz=0)
            elif art == 'nudeln':
                glas(d, x, zz, h, 2.3, 8.6, 'Butter', 'Kork', voll=0.0)
                for k in range(16):
                    a = k * 2.4
                    rr = 0.42 * math.sqrt(k)
                    d.zylinder((x + math.cos(a) * rr, h + 0.4, zz + math.sin(a) * rr), (x + math.cos(a + 0.4) * rr, h + 7.8 - (k % 3) * 0.5, zz + math.sin(a + 0.4) * rr), 0.16, 'Butter', segs=4)
            else:
                for k, (mt, dz) in enumerate((('Zeitung1', 0), ('Buch2', 0.2), ('Buch3', -0.2))):
                    d.klotz(x + dz, zz, 2.1, 1.7, h + k * 0.8, h + 0.75 + k * 0.8, mt, r=0.15, n=1, dreh=dz)
        # Kaffeemaschine und Wasserkocher
        if getattr(z, 'kaffee', None):
            q = z.kaffee
            knoten('kaffeetropfen', q + V((0, 7.4, 0)), dict(art='teilchen', sorte='tropfen', menge=0.75, auf=0.25, groesse=0.8, farbe='#5a321c'))
        if getattr(z, 'kocher', None):
            q = z.kocher
            knoten('kocherdampf', q, dict(art='teilchen', sorte='dampf', menge=1.0, weit=0.5, auf=1.5, dauer=0.7, groesse=0.8))


def deko_westwand(z, t, rnd):
    """Freies Wandstück zwischen Herdzeile und Vorratsschrank: Hakenleiste mit Knoblauch-, Chilizopf, Kräuterbund und Schürze."""
    zl, hs = next((m for m in z.moebel if kochfeld_lage(z, m)), None), z.finde('hochschrank')
    if not zl or not hs:
        return
    z0, z1 = zl['z'] + zl['t'] / 2 + 4, hs['z'] - hs['t'] / 2 - 12
    if z1 - z0 < 20:
        return
    w, y = wandteil('w'), 68.0
    w.klotz(0.6, (z0 + z1) / 2, 0.6, (z1 - z0) / 2, y - 1.6, y + 1.6, 'EicheHell', r=0.4, fo=0.3, fu=0.3, n=2, m=1)
    for k, art in enumerate(('knoblauch', 'schuerze', 'chili', 'kraeuterbund')):
        zz = z0 + 4 + k * (z1 - z0 - 8) / 3
        w.rohr([(0.8, y - 0.4, zz), (2.3, y - 0.8, zz), (2.7, y + 0.5, zz)], 0.28, 'Messing', n=6)
        x = 2.2
        b = Teil(art, ursprung=(x, y - 0.6, zz), leben=[dict(art='pendel', achse=(1, 0, 0), winkel=1.8, periode=3.1 + 0.35 * k, phase=0.27 * k),
                                                       dict(art='nah', radius=24, hoehe=40, tut='wackel', achse=(1, 0, 0), winkel=11, dauer=2.6, takt=1.1)])
        if art == 'knoblauch':
            b.rohr([(x, y - 0.4, zz), (x, y - 17, zz)], 0.4, 'Seil', n=6)
            for j in range(11):
                a = j * 2.2
                q = V((x + 0.8 + 0.7 * abs(math.cos(a)), y - 4 - j * 1.35, zz + 1.5 * math.sin(a)))
                b.dreh(q.x, q.z, [(0, q.y - 1.35), (0.9, q.y - 1.1), (1.45, q.y - 0.2), (1.1, q.y + 0.8), (0.4, q.y + 1.6), (0.28, q.y + 2.3), (0, q.y + 2.4)], 'Knoblauch' if j % 3 else 'KnoblauchLila', segs=10)
        elif art == 'chili':
            b.rohr([(x, y - 0.4, zz), (x, y - 15, zz)], 0.3, 'Seil', n=6)
            for j in range(23):
                a = j * 2.4
                q = V((x + 0.3, y - 2.5 - j * 0.53, zz))
                e = V((abs(math.cos(a)) * 0.9 + 0.1, 0, math.sin(a)))
                b.rohr([q, q + e * 1.1 + V((0, -0.5, 0)), q + e * 1.7 + V((0, -1.7, 0)), q + e * 1.6 + V((0, -3.1, 0))], [0.2, 0.42, 0.34, 0.06], 'Chili' if j % 6 else 'Karotte', n=5)
                b.kugel(q + e * 0.25, 0.25, 'Stiel', segs=5, ringe=3)
        elif art == 'kraeuterbund':
            for j in range(15):
                a = j * 2.4
                e = V((abs(math.cos(a)) * 0.6, 0, math.sin(a))) * (0.6 + 0.09 * j)
                q0, q1 = V((x, y - 0.8, zz)), V((x + 0.4, y - 11 - (j % 4), zz)) + e * 1.7
                b.rohr([q0, V((x + 0.2, y - 4, zz)) + e * 0.3, q1], 0.1, 'Stiel', n=3, deckel=False)
                for i in range(5):
                    p = q1 + (V((x + 0.2, y - 4, zz)) - q1) * (i * 0.16)
                    if j % 3 == 0:
                        b.kugel(p, 0.42, 'Lavendel', segs=6, ringe=4)
                    else:
                        blatt(b, p, V((e.x, -0.9, e.z)) + V((0, 0, 0.6 if i % 2 else -0.6)), 1.5, 0.35, 'Rosmarin', 'RosmarinHell', n=2)
            b.dreh(x + 0.25, zz, [(0.6, y - 4.6), (0.75, y - 4.1), (0.6, y - 3.6)], 'Topf1', segs=10)
        else:
            # Schürze mit Latz, Bändern und Tasche; Stofffalten
            reihen = []
            for j, (hy, br) in enumerate(((2, 2.6), (6, 3.4), (10, 5.6), (16, 6.4), (23, 6.9), (30, 7.2))):
                reihen.append([b.bm.verts.new(V((x - 0.4 + 0.55 * math.sin(i * 1.5 + j * 0.2) * min(1, j / 3), y - hy, zz - br + 2 * br * i / 12))) for i in range(13)])
            for r0, r1 in zip(reihen, reihen[1:]):
                for i in range(12):
                    b.face([r0[i], r0[i + 1], r1[i + 1], r1[i]], 'Schuerze')
            b.rohr([(x, y - 2, zz - 2.5), (x, y - 0.3, zz), (x, y - 2, zz + 2.5)], 0.22, 'Topf2', n=5)
            b.klotz(x + 0.45, zz, 0.12, 3.2, y - 21, y - 15, 'Sonnengelb', r=0.1, n=1)
            b.rohr([(x + 0.6, y - 15.2, zz + 1.4), (x + 0.7, y - 11.5, zz + 1.9)], 0.3, 'Buche', n=6)


def deko_kuehlschrank(z, t, rnd):
    ks, kf = z.finde('kuehlschrank'), z.finde('kuehlfach')
    if not ks:
        return
    R = Rahmen(ks, wand_richtung(z, ks))
    ht = R.tiefe / 2
    knoten('kuehlschein', R.p(0, ks['h'] - 12, -ht * 0.2), dict(art='schein', farbe='#cfeeff', groesse=52, staerke=0.2))
    if kf:
        knoten('kuehlnebel', R.p(0, kf['h'] - 1, -ht + 1), dict(art='teilchen', sorte='dampf', menge=1.6, weit=14, auf=-0.55, dauer=1.6, groesse=1.8, farbe='#dff4ff'))
        # Wackelpudding: zittert, sobald ein Auto über den Glasboden fährt
        p = flaeche(z, kf, 2.7, 6, kf['x'] + kf['b'] * 0.05, kf['z'] + kf['t'] * 0.2, weit=30)
        if p:
            x, zz, h = p[0], p[1], kf['h']
            wa = Teil('wackelpudding', ursprung=(x, h, zz), leben=[dict(art='puls', von=0.985, bis=1.015, periode=1.1), dict(art='nah', radius=20, tut='wackel', achse=(0.4, 0, 1), winkel=9, dauer=2.4, takt=3.6)])
            wa.dreh(x, zz, [(0, h), (2.2, h), (2.7, h + 0.35), (2.5, h + 0.3), (0, h + 0.25)], 'Porzellan', segs=20)
            wa.dreh(x, zz, [(0, h + 0.3), (2.1, h + 0.3), (2.0, h + 1.8), (1.6, h + 3.2), (0.9, h + 3.6), (0, h + 3.5)], 'Wackelpudding', segs=32, welle=(0.06, 8))
            wa.kugel((x, h + 4.0, zz), 0.6, 'Glasur', segs=8, ringe=5)
        # Entdeckung: winziges Iglu aus Eiswürfeln mit Licht
        p = flaeche(z, kf, 2.6, 5, kf['x'] - kf['b'] * 0.3, kf['z'] - kf['t'] * 0.4, weit=40) or flaeche(z, kf, 2.0, 5, kf['x'], kf['z'])
        if p:
            x, zz, h = p[0], p[1], kf['h']
            for ring in range(4):
                r, y = 2.3 * math.cos(ring * 0.36), h + 2.3 * math.sin(ring * 0.36)
                n = max(4, round(9 * r / 2.3))
                for k in range(n):
                    a = 2 * PI * (k + 0.5 * (ring % 2)) / n
                    if ring < 2 and abs(math.atan2(math.sin(a - PI / 2), math.cos(a - PI / 2))) < 0.45:
                        continue
                    t.klotz(x + math.cos(a) * r, zz + math.sin(a) * r, 0.42, 0.62, y, y + 0.8, 'Eisblock', n=0, dreh=a)
            t.kugel((x, h + 2.7, zz), 0.8, 'Eisblock', segs=8, ringe=5, skala=(1, 0.5, 1))
            li = Teil('iglulicht', ursprung=(x, h + 0.9, zz + 0.4), leben=[dict(art='licht', von=0.5, bis=1.0, periode=4), dict(art='schein', farbe='#ffcf86', groesse=6, staerke=0.5)])
            li.kugel((x, h + 0.7, zz + 0.4), 0.55, 'Birnchen1', segs=8, ringe=5)
    # Blinkende Anzeige an der Innenkante des Deckels
    an = Teil('kuehlanzeige', ursprung=R.p(0, ks['h'] - 2, -ht), leben=dict(art='licht', wie='blink', von=0.25, bis=1.0, periode=2.4))
    for k in (-1, 0, 1):
        R.klotz(an, k * 1.9, -ht - 0.05, 0.55, 0.1, ks['h'] - 2.5, ks['h'] - 1.6, 'Kaltlicht' if k else 'Birnchen3', r=0.2, n=1)
    # Obenauf: Weidenkorb mit Kürbis, Tortenhaube, Vasenreihe
    h = ks['h']
    d = Teil('deko_kuehlschrank')
    for u, art in ((-13, 'korb'), (3, 'krug'), (14, 'kuerbis')):
        p = R.p(u, h, 3)
        if art == 'korb':
            d.dreh(p.x, p.z, [(0, h), (5.2, h), (6.2, h + 5.0), (6.4, h + 5.4), (5.9, h + 5.4), (5.0, h + 0.8), (0, h + 0.8)], 'Weide', segs=28)
            for k in range(5):
                a = k * 1.3
                d.kugel((p.x + math.cos(a) * 2.6, h + 5.0, p.z + math.sin(a) * 2.6), 2.0, ('Zwiebel', 'Kartoffel')[k % 2], segs=10, ringe=6, skala=(1, 0.9, 1))
        elif art == 'krug':
            d.dreh(p.x, p.z, [(0, h), (2.6, h), (3.6, h + 3.4), (2.2, h + 7.6), (2.6, h + 9.0), (2.2, h + 9.0), (1.8, h + 7.6), (0, h + 7)], 'Topf2', segs=20)
            d.dreh(p.x, p.z, [(3.5, h + 2.6), (3.62, h + 3.4), (3.4, h + 4.2)], 'Glasur', segs=20)
        else:
            kuerbis(d, p.x, p.z, h, 3.6)


def kuerbis(t, x, zz, y, r, mat='Kuerbis'):
    vs = t.dreh(x, zz, [(0, y + 0.1 * r), (r * 0.55, y), (r * 0.95, y + 0.4 * r), (r, y + 0.75 * r), (r * 0.75, y + 1.2 * r), (r * 0.3, y + 1.36 * r), (0, y + 1.25 * r)], mat, segs=32, welle=(0.07, 8))
    t.weich(vs)
    t.rohr([(x, y + 1.25 * r, zz), (x + 0.1 * r, y + 1.55 * r, zz), (x + 0.4 * r, y + 1.75 * r, zz)], [0.18 * r, 0.12 * r, 0.14 * r], 'Stiel', n=6)


def deko_insel(z, t, rnd):
    m = z.finde('insel')
    if not m:
        return
    d = Teil('deko_insel')
    h, x0, x1, z0 = m['h'], m['x'] - m['b'] / 2, m['x'] + m['b'] / 2, m['z'] - m['t'] / 2
    # Kuchen unter der Glashaube
    p = flaeche(z, m, 4.2, 9, m['x'] - m['b'] * 0.2, z0 + 5)
    if p:
        x, zz = p
        d.dreh(x, zz, [(0, h), (2.4, h), (2.0, h + 0.4), (0.9, h + 0.9), (0.9, h + 1.7), (3.9, h + 2.1), (4.1, h + 2.5), (0, h + 2.5)], 'Porzellan', segs=26)
        d.dreh(x, zz, [(0, h + 2.5), (3.0, h + 2.5), (3.0, h + 3.5), (3.1, h + 3.5), (3.1, h + 3.8), (3.0, h + 3.8), (3.0, h + 4.8), (0, h + 4.8)], 'Teigkuchen', segs=24, mats=['Teigkuchen', 'Schoko', 'Glasur', 'Glasur', 'Glasur', 'Schoko', 'Schoko'])
        d.dreh(x, zz, [(3.06, h + 4.3), (3.12, h + 4.8), (2.8, h + 5.15), (0, h + 5.2)], 'Glasur', segs=36, welle=(0.03, 9))
        for k in range(7):
            a = 2 * PI * k / 7
            d.kugel((x + math.cos(a) * 2.2, h + 5.5, zz + math.sin(a) * 2.2), 0.48, 'Erdbeere', segs=8, ringe=5)
        d.dreh(x, zz, [(3.7, h + 2.55), (3.7, h + 5.4), (3.0, h + 7.4), (1.5, h + 8.4), (0, h + 8.6)], 'Glas', segs=22)
        d.kugel((x, h + 9.0, zz), 0.55, 'Messing', segs=8, ringe=5)
    # Backecke: Brett, ausgerollter Teig, Nudelholz, Ausstecher, Plätzchen, Mehl
    p = flaeche(z, m, 5.0, 4, m['x'] + m['b'] * 0.05, z0 + 6)
    if p:
        x, zz = p
        d.klotz(x, zz, 8.0, 4.6, h, h + 0.7, 'Buche', r=0.8, fo=0.25, n=3, m=1) if z.frei(x - 5, zz, h + .1, h + 3, r=4) and z.frei(x + 5, zz, h + .1, h + 3, r=4) else None
        z.oben += [(x - 5, zz, 4, h), (x + 5, zz, 4, h)]
        pfuetze(d, x - 0.6, zz - 0.1, 3.6, 'Krume', rnd, y=h + 0.72, dick=0.4, lang=1.45)
        for k, (dx, dz, f) in enumerate(((-3.4, -1.0, 5), (0.2, 1.1, 6), (2.4, -1.4, 5))):
            flach(d, [(x + dx + a, zz + dz + b) for a, b in stern(0, 0, 1.15, f, 0.55 if f == 5 else 0.75)], h + 1.18, 'Teigkuchen')
        d.zylinder((x + 4.4, h + 1.75, zz - 3.4), (x + 6.6, h + 1.75, zz + 3.0), 1.0, 'EicheHell', segs=14, rund=0.25)
        for s in (-1, 1):
            c = V((x + 5.5, h + 1.75, zz - 0.2)) + V((1.1, 0, 3.2)) * s
            d.zylinder(c, c + V((0.6, 0, 1.6)) * s, 0.45, 'Topf1', segs=10, rund=0.2)
        pfuetze(d, x - 9.4, zz + 1.0, 1.7, 'Mehl', rnd, y=h + 0.02, dick=0.3)
        knoten('mehlstaub', (x, h + 2, zz), dict(art='teilchen', sorte='staub', menge=0.9, weit=9, groesse=1.3, farbe='#fff6e6'))
    p = flaeche(z, m, 2.4, 5, m['x'] + m['b'] * 0.27, z0 + 5)
    if p:   # offene Mehltüte mit gerolltem Rand
        x, zz = p
        d.klotz(x, zz, 2.0, 1.4, h, h + 5.6, 'Karton', r=0.4, n=2, wulst=0.12)
        d.klotz(x, zz, 2.2, 1.6, h + 5.0, h + 6.0, 'Papier', r=0.5, fo=0.2, n=2, m=1)
        d.klotz(x, zz, 1.7, 1.1, h + 6.0, h + 6.05, 'Mehl', r=0.3, n=2)
        d.klotz(x, zz + 1.55, 1.2, 0.05, h + 1.6, h + 3.8, 'Topf1', r=0.4, n=2)
    # Hummel kreist um die Obstschale
    if getattr(z, 'obst', None):
        x, zz, y = z.obst
        pts = [[round(x + math.cos(2 * PI * k / 20) * 8, 2), round(y + 11 + 1.6 * math.sin(4 * PI * k / 20), 2), round(zz + math.sin(2 * PI * k / 20) * 6.5, 2)] for k in range(20)]
        hummel('hummel', pts, tempo=10, s=0.8)
    # Geschirrtuch an der Stirnseite, darunter die Wichteltür im Sockel
    sx = x0
    ys, zz = h - 6, m['z'] + 5
    d.zylinder((sx - 1.6, ys, zz - 6), (sx - 1.6, ys, zz + 6), 0.32, 'Messing', segs=8, rund=0.2)
    for s in (-5, 5):
        d.zylinder((sx - 1.6, ys, zz + s), (sx + 0.2, ys, zz + s), 0.26, 'Messing', segs=6)
    tu = Teil('inseltuch', ursprung=(sx - 1.6, ys, zz), leben=[dict(art='pendel', achse=(0, 0, 1), winkel=2.0, periode=4.1), dict(art='nah', radius=26, hoehe=50, tut='wackel', achse=(0, 0, 1), winkel=9, dauer=2.4, takt=1.2)])
    n = 10
    pf = [(0.65, -9), (0.6, -3), (0.45, 0.1), (0, 0.5), (-0.45, 0.1), (-0.6, -3), (-0.7, -8), (-0.7, -14)]
    re_ = [[tu.bm.verts.new(V((sx - 1.6 + a * (1 + 0.35 * math.sin(k * 1.9)), ys + b, zz - 3.8 + 7.6 * k / n))) for a, b in pf] for k in range(n + 1)]
    for a, b in zip(re_, re_[1:]):
        for j in range(len(pf) - 1):
            tu.face([a[j], a[j + 1], b[j + 1], b[j]], 'Topflappen' if j != 6 else 'TuchBlau')
    wichteltuer(z, t, m)


def wichteltuer(z, t, m):
    """Entdeckung: eine Haustür für Wichtel im Sockel der Kücheninsel, mit Laterne, Briefkasten, Weg und Wäscheleine."""
    x, zz = m['x'] - m['b'] / 2 + 2.5, m['z'] - 5
    bog = [(-1.15, 0)] + [(-1.15 * math.cos(PI * k / 8), 2.0 + 1.15 * math.sin(PI * k / 8)) for k in range(9)] + [(1.15, 0)]
    for f, off, mt in ((1.28, 0.12, 'Stein'), (1.0, 0.24, 'Wichteltuer')):
        ring = lambda o: [V((x - o, max(0.02, b * (1 + (f - 1) * 0.5)), zz + a * f)) for a, b in bog]
        t.loft([ring(-0.2), ring(off)], mt)
    for a in (-0.55, 0.0, 0.55):
        t.klotz(x - 0.27, zz + a, 0.03, 0.05, 0.2, 2.5, 'Topf1', n=0)
    t.kugel((x - 0.42, 1.5, zz + 0.75), 0.15, 'Gold', segs=8, ringe=5)
    t.dreh(0, 0, [(0, 0), (0.36, 0), (0.36, 0.08), (0, 0.08)], 'Leuchtband', segs=12, achse=((x - 0.24, 2.25, zz), (-1, 0, 0)))
    t.klotz(x - 0.9, zz, 0.8, 1.5, 0, 0.3, 'Stein', r=0.3, fo=0.1, n=2, m=1)
    t.klotz(x - 0.95, zz, 0.5, 0.9, 0.3, 0.4, 'Matte', r=0.1, n=1)
    # Weg aus Linsen
    rnd = random.Random(12)
    for k in range(15):
        px, pz = x - 2.0 - k * 0.46, zz + math.sin(k * 0.5) * 0.9 + (0.35 if k % 2 else -0.35)
        if z.frei(px, pz, 0, 2, r=0.4):
            t.kugel((px, 0.06, pz), 0.3, ('Orange', 'Kaese', 'Karotte')[k % 3], segs=8, ringe=4, skala=(1, 0.4, 1))
    # Laterne: glimmt immer, strahlt auf, wenn ein Auto vorbeikommt
    lx, lz = x - 2.2, zz + 2.7
    t.zylinder((lx, 0, lz), (lx, 2.9, lz), 0.1, 'Kunststoff', segs=6)
    t.rohr([(lx, 2.9, lz), (lx, 3.3, lz - 0.3), (lx, 3.1, lz - 0.7)], 0.08, 'Kunststoff', n=5)
    la = Teil('wichtellaterne', ursprung=(lx, 2.95, lz - 0.7), leben=[dict(art='pendel', achse=(1, 0, 0), winkel=6, periode=2.8), dict(art='licht', von=0.55, bis=0.8, periode=3), dict(art='nah', radius=26, tut='leucht', von=0.6, bis=1.5, dauer=2.5),
                                                                   dict(art='schein', farbe='#ffc66b', groesse=8, staerke=0.55, wie='flacker')])
    la.kugel((lx, 2.45, lz - 0.7), 0.36, 'Birnchen1', segs=10, ringe=6, skala=(1, 1.2, 1))
    la.dreh(lx, lz - 0.7, [(0.42, 2.75), (0.2, 2.95), (0, 3.0)], 'Topf1', segs=8)
    # Briefkasten, Pilze als Hocker, Wäscheleine mit winzigen Socken
    t.zylinder((x - 2.4, 0, zz - 2.6), (x - 2.4, 1.5, zz - 2.6), 0.1, 'Buche', segs=6)
    t.klotz(x - 2.4, zz - 2.6, 0.55, 0.35, 1.5, 2.2, 'Topf2', r=0.1, fo=0.3, n=1, m=2)
    for dx, dz, s in ((-4.2, 3.4, 1.0), (-3.4, 4.2, 0.7)):
        if z.frei(x + dx, zz + dz, 0, 3, r=1):
            t.zylinder((x + dx, 0, zz + dz), (x + dx, 0.9 * s, zz + dz), 0.35 * s, 'Pilz', segs=8)
            t.dreh(x + dx, zz + dz, [(0.3 * s, 0.75 * s), (0.95 * s, 0.8 * s), (0.75 * s, 1.25 * s), (0, 1.5 * s)], 'Tomate', segs=14)
            for a in range(4):
                t.kugel((x + dx + math.cos(a * 1.6) * 0.55 * s, 1.28 * s, zz + dz + math.sin(a * 1.6) * 0.55 * s), 0.12 * s, 'Glasur', segs=6, ringe=4)
    a, b = V((x - 1.6, 2.7, zz - 4.5)), V((x - 1.6, 2.7, zz - 10.5))
    for q in (a, b):
        t.zylinder((q.x, 0, q.z), q + V((0, 0.2, 0)), 0.12, 'Buche', segs=6)
    w = Teil('wichtelwaesche', ursprung=(a.x, 2.7, (a.z + b.z) / 2), leben=[dict(art='pendel', achse=(0, 0, 1), winkel=9, periode=2.3), dict(art='nah', radius=26, tut='wackel', achse=(0, 0, 1), winkel=40, dauer=2)])
    w.rohr([a, (a + b) / 2 - V((0, 0.12, 0)), b], 0.04, 'Seil', n=3)
    for k, mt in enumerate(('Topf1', 'Topf1', 'Sonnengelb', 'TuchBlau', 'TuchBlau')):
        q = a + (b - a) * ((k + 0.7) / 5.4) - V((0, 0.1, 0))
        if mt == 'Sonnengelb':
            w.klotz(q.x, q.z, 0.05, 0.5, q.y - 1.1, q.y, mt, n=0)
            w.klotz(q.x, q.z, 0.05, 0.8, q.y - 0.4, q.y, mt, n=0)
        else:
            w.klotz(q.x, q.z, 0.07, 0.2, q.y - 1.0, q.y, mt, r=0.05, n=1)
            w.klotz(q.x, q.z - 0.2, 0.08, 0.38, q.y - 1.1, q.y - 0.75, mt, r=0.1, n=1)


def tulpe(t, p, r, mat):
    p = V(p)
    for k in range(6):
        a = 2 * PI * k / 6
        q = p + V((math.cos(a), 0, math.sin(a))) * r * 0.3
        e, s = V((math.cos(a), 0, math.sin(a))), V((-math.sin(a), 0, math.cos(a)))
        reihen = []
        for u, rr, w in ((0, 0.25, 0.3), (0.3, 0.85, 0.62), (0.65, 0.9, 0.6), (0.9, 0.7, 0.34), (1.0, 0.66, 0.06)):
            rr *= 0.92 if k % 2 else 1.0
            reihen.append([t.bm.verts.new(p + V((0, u * r * 2.2, 0)) + e * rr * r * (1 - 0.12 * abs(c)) + s * w * r * c) for c in (-1, 0, 1)])
        for A, B in zip(reihen, reihen[1:]):
            for i in range(2):
                t.face([A[i], A[i + 1], B[i + 1], B[i]], mat)
        t.weich([v for rr in reihen for v in rr])


def deko_essplatz(z, t, rnd):
    m = z.finde('esstisch')
    if not m:
        return
    d = Teil('deko_esstisch')
    h, hb, ht = m['h'], m['b'] / 2, m['t'] / 2
    bank = z.finde('bank')
    sz = 1 if not bank or bank['z'] > m['z'] else -1
    # Tulpenstrauß im Emaillekrug
    p = flaeche(z, m, 3.6, 14, m['x'] + hb * 0.72, m['z'] + sz * ht * 0.55)
    if p:
        x, zz = p
        d.dreh(x, zz, [(0, h), (2.0, h), (2.9, h + 2.0), (2.7, h + 5.0), (2.1, h + 6.6), (2.5, h + 7.6), (2.2, h + 7.6), (1.8, h + 6.4), (0, h + 6.0)], 'Weiss', segs=22)
        d.dreh(x, zz, [(2.05, h + 6.65), (2.55, h + 7.55), (2.45, h + 7.75), (2.2, h + 7.7)], 'Topf2', segs=22)
        st = Teil('tulpen', ursprung=(x, h + 6.5, zz), leben=[dict(art='pendel', achse=(0.5, 0, 1), winkel=1.4, periode=4.4), dict(art='nah', radius=22, tut='wackel', achse=(1, 0, 0.4), winkel=7, dauer=2.2, takt=1.8)])
        for k in range(9):
            a = k * 2.4
            e = V((math.cos(a), 0, math.sin(a)))
            top = V((x, h + 12.5 + (k * 1.7) % 4, zz)) + e * (1.0 + 0.45 * k * 0.8)
            st.rohr([V((x, h + 5.6, zz)) + e * 0.6, V((x, h + 9, zz)) + e * (0.9 + 0.12 * k), top], 0.17, 'Stiel', n=5, deckel=False)
            tulpe(st, top, 1.05, ('Tulpe1', 'Tulpe2', 'Tulpe3')[k % 3])
            if k % 2 == 0:
                blatt(st, V((x, h + 6.8, zz)) + e * 1.2, e + V((0, 1.5, 0)), 7, 0.75, 'Blatt', 'BlattHell', haengen=0.35, falz=0.4, n=6)
    # Krug Milch, Zuckerdose, zweites Gedeck, Serviette, Brotkorb
    for art, r, hoch, wx, wz in (('korb', 4.6, 6, m['x'] - hb * 0.72, m['z'] + sz * ht * 0.45), ('gedeck', 5.0, 4, m['x'] + hb * 0.3, m['z'] + sz * ht * 0.8), ('milch', 2.2, 8, m['x'] + hb * 0.12, m['z'] + sz * ht * 0.4),
                                 ('zucker', 1.9, 5, m['x'] + hb * 0.55, m['z'] + sz * ht * 0.85), ('serviette', 3.0, 2, m['x'] - hb * 0.5, m['z'] + sz * ht * 0.85)):
        p = flaeche(z, m, r, hoch, wx, wz, weit=30)
        if not p:
            continue
        x, zz = p
        h_ = h + (0.13 if abs(zz - m['z']) < 7 + r else 0)
        if art == 'korb':
            d.dreh(x, zz, [(0, h_), (3.2, h_), (4.4, h_ + 2.4), (4.6, h_ + 2.7), (4.1, h_ + 2.7), (3.0, h_ + 0.5), (0, h_ + 0.5)], 'Weide', segs=30)
            for k in range(6):
                a = k * 1.05
                q = V((x + math.cos(a) * 2.2 * (k < 5), h_ + 2.3 + (1.3 if k == 5 else 0), zz + math.sin(a) * 2.2 * (k < 5)))
                d.kugel(q, 1.6, 'Brot' if k % 2 else 'Teigkuchen', segs=12, ringe=7, skala=(1.15, 0.8, 0.95))
                d.kugel(q + V((0, 0.95, 0)), 0.7, 'Krume', segs=8, ringe=4, skala=(1.4, 0.45, 0.4))
        elif art == 'gedeck':
            d.dreh(x, zz, [(0, h_), (2.8, h_), (4.6, h_ + 0.5), (5.0, h_ + 0.75), (4.7, h_ + 0.72), (2.8, h_ + 0.4), (0, h_ + 0.4)], 'Porzellan', segs=26)
            d.dreh(x, zz, [(4.0, h_ + 0.62), (4.35, h_ + 0.72)], 'Topf2', segs=26)
            for k in range(3):      # Stapel Pfannkuchen mit Sirup
                d.dreh(x + 0.1 * k, zz, [(0, h_ + 0.4 + k * 0.55), (2.6, h_ + 0.4 + k * 0.55), (2.9, h_ + 0.65 + k * 0.55), (2.6, h_ + 0.92 + k * 0.55), (0, h_ + 0.95 + k * 0.55)], 'Teigkuchen', segs=20)
            pfuetze(d, x, zz, 1.7, 'Saft', rnd, y=h_ + 2.05, dick=0.14)
            d.klotz(x, zz, 0.6, 0.6, h_ + 2.15, h_ + 2.6, 'Butter', r=0.1, fo=0.1, n=1, m=1, dreh=0.4)
        elif art == 'milch':
            d.dreh(x, zz, [(0, h_), (1.7, h_), (2.0, h_ + 0.4), (2.0, h_ + 4.6), (1.5, h_ + 6.0), (1.8, h_ + 7.0), (1.5, h_ + 7.0), (1.2, h_ + 6.0), (0, h_ + 5.4)], 'Kuehlschrank', segs=20)
            d.rohr([V((x - 1.8, h_ + 2.0, zz)), V((x - 3.2, h_ + 2.8, zz)), V((x - 3.1, h_ + 5.0, zz)), V((x - 1.6, h_ + 5.8, zz))], 0.3, 'Kuehlschrank', n=7)
        elif art == 'zucker':
            d.dreh(x, zz, [(0, h_), (1.2, h_), (1.8, h_ + 1.0), (1.7, h_ + 2.2), (1.5, h_ + 2.4), (0, h_ + 2.2)], 'Topf1', segs=18)
            for k in range(4):
                d.klotz(x - 0.5 + (k % 2) * 0.9, zz - 0.4 + (k // 2) * 0.8, 0.42, 0.42, h_ + 2.1, h_ + 2.95, 'Zuckerwuerfel', r=0.08, fo=0.08, n=1, m=1, dreh=k * 0.4)
        else:
            d.klotz(x, zz, 2.4, 2.4, h_, h_ + 0.25, 'Gingham', r=0.2, fo=0.1, n=1, m=1, dreh=0.3)
            for k, mt in enumerate(('Edelstahl', 'Edelstahl')):
                d.klotz(x - 0.6 + k * 1.1, zz, 0.18, 2.6, h_ + 0.27, h_ + 0.42, mt, r=0.15, n=1, dreh=0.3)
            d.kugel((x - 0.6 + 0.75, h_ + 0.5, zz - 2.6), 0.6, 'Edelstahl', segs=8, ringe=4, skala=(0.75, 0.3, 1.2))
    # Kaffeedampf: Becher suchen wie beim Frühstück
    if getattr(z, 'becher', None):
        knoten('kaffeedampf', z.becher, dict(art='teilchen', sorte='dampf', menge=0.8, weit=0.9, groesse=0.7, auf=0.8))


def deko_unterm_tisch(z, t, rnd):
    m, bank = z.finde('esstisch'), z.finde('bank')
    if not m:
        return
    h, hb, ht = m['h'], m['b'] / 2, m['t'] / 2
    aus = tuple(x['id'] for x in z.moebel if re.match('esstisch|stuhl|lehne|bank', x['id']))
    # Runder Flickenteppich, so groß es die Strecken erlauben
    for f in (1.25, 1.15, 1.05, 0.95, 0.85, 0.75):
        a, b = hb * f, ht * f
        if all(z.frei(m['x'] + math.cos(2 * PI * k / 40) * a * g, m['z'] + math.sin(2 * PI * k / 40) * b * g, 0, 5, r=0.5) for k in range(40) for g in (1, 0.85)):
            n = 34
            E = lambda g, y: [V((m['x'] + math.cos(2 * PI * k / n) * a * g, y, m['z'] + math.sin(2 * PI * k / n) * b * g)) for k in range(n)]
            mats = ('Teppichrot', 'Teppichcreme', 'Teppichgruen', 'Teppichcreme', 'Teppichrot', 'Teppichcreme', 'Teppichgruen')
            g0 = 1.0
            for k, mt in enumerate(mats):
                g1 = g0 - (0.1 if k % 2 == 0 else 0.13)
                t.loft([E(g0, 0.02), E(g0 - 0.01, 0.26), E(g1 + 0.01, 0.26), E(g1, 0.18)], mt, unten=False, oben=(k == len(mats) - 1))
                g0 = g1
            z.teppich = (m['x'], m['z'], a, b)
            break
    # Entdeckung: Leuchtsterne unter der Tischplatte, strahlen auf, wenn jemand vorbeifährt
    st = Teil('leuchtsterne', ursprung=(m['x'], h - 3.1, m['z']), leben=dict(art='nah', radius=62, hoehe=45, tut='leucht', von=0.2, bis=1.0, dauer=3.5))
    for k in range(17):
        x, zz = m['x'] + rnd.uniform(-hb + 8, hb - 8), m['z'] + rnd.uniform(-ht + 8, ht - 8)
        r = rnd.uniform(0.8, 1.9)
        f = flach(st, [(x + a, zz + b) for a, b in stern(0, 0, r, 5, 0.48, rnd.uniform(0, 1))], h - 3.06, 'Leuchtstern')
        f.normal_flip()
    mo = [(m['x'] + 14 + math.cos(a) * 3.4, m['z'] + math.sin(a) * 3.4) for a in [-2.2 + 4.4 * k / 12 for k in range(13)]] + \
         [(m['x'] + 15.6 + math.cos(a) * 2.7 - 0.4, m['z'] + math.sin(a) * 2.75) for a in [2.0 - 4.0 * k / 10 for k in range(11)]]
    flach(st, mo, h - 3.06, 'Leuchtstern').normal_flip()
    # Entdeckung: Spinnennetz zwischen Tischbein und Zarge, die Spinne seilt sich ab
    ex, ez = m['x'] - hb + 5.6, m['z'] + ht - 5.4
    o = V((ex, h - 7.6, ez - 3.2))
    strahl = [o + V((0, 6 * math.sin(a), 0)) + V((0, 0, 6 * math.cos(a))) for a in [2 * PI * k / 10 for k in range(10)]]
    strahl = [V((ex, p.y, min(p.z, ez))) for p in strahl]
    for p in strahl:
        t.rohr([o, p], 0.035, 'Faden', n=3, deckel=False)
    for g in (0.3, 0.57, 0.84):
        t.rohr([o + (p - o) * g - V((0, 0.12, 0)) * (k % 2) for k, p in enumerate(strahl + strahl[:1])], 0.028, 'Faden', n=3, deckel=False)
    q = V((ex, h - 16.5, ez - 7.5))
    sp = Teil('spinne', ursprung=q, leben=[dict(art='schweb', hub=3.2, periode=9), dict(art='dreh', achse=(0, 1, 0), tempo=0.4)])
    sp.zylinder(q, q + V((0, 12.5, 0)), 0.035, 'Faden', segs=3)
    sp.kugel(q, 0.55, 'Spinne', segs=10, ringe=6, skala=(1, 1.15, 1))
    sp.kugel(q - V((0, 0.7, 0)), 0.35, 'Spinne', segs=8, ringe=5)
    for k in range(8):
        a = 2 * PI * (k + 0.5) / 8
        e = V((math.cos(a), 0, math.sin(a)))
        sp.rohr([q - V((0, 0.5, 0)), q + e * 0.95 + V((0, 0.35, 0)), q + e * 1.4 - V((0, 0.7, 0))], 0.06, 'Spinne', n=3)
    # Auf dem Teppich: vergessener Löffel, Bilderbuch, Kinderschuhe, Wollknäuel
    d = Teil('deko_unterm_tisch')
    y = 0.28 if getattr(z, 'teppich', None) else 0.02
    p = ort(z, m['x'] - 8, m['z'] + 2, 6, 5, aus, weit=24)
    if p:       # aufgeschlagenes Bilderbuch
        x, zz = p
        for s in (-1, 1):
            vs = d.klotz(x + s * 2.6, zz, 2.5, 3.4, y, y + 0.5, 'Papier', r=0.1, fo=0.1, n=1, m=1)
            d.klotz(x + s * 2.7, zz, 2.75, 3.65, y - 0.02, y + 0.12, 'Buch2', r=0.1, n=1)
        flach(d, [(x - 4.6, zz + 2.4), (x - 0.7, zz + 2.4), (x - 0.7, zz - 0.4), (x - 2.4, zz - 1.2), (x - 4.6, zz - 0.2)], y + 0.54, 'Wachs3')
        flach(d, [(x + 2.6 + a, zz - 0.8 + b) for a, b in kreis_pts(0, 0, 1.5, 14)], y + 0.54, 'Wachs1')
        flach(d, [(x + 1.0, zz + 1.6), (x + 4.4, zz + 1.6), (x + 4.4, zz + 2.5), (x + 1.0, zz + 2.5)], y + 0.54, 'Wachs4')
    p = ort(z, m['x'] + 20, m['z'] + 8, 4.5, 5, aus, weit=24)
    if p:       # Kinderschuhe mit Schleife, einer umgekippt
        for k, (dx, dz, dr) in enumerate(((-1.8, 0, 0.15), (2.0, 0.8, -0.5))):
            x, zz = p[0] + dx, p[1] + dz
            c, s = math.cos(dr), math.sin(dr)
            G = lambda u, w: (x + u * c - w * s, zz + u * s + w * c)
            schnitte = ((-3.0, 1.0, 1.9), (-2.4, 1.35, 2.5), (-0.6, 1.3, 2.4), (0.6, 1.4, 1.7), (2.2, 1.45, 1.35), (3.1, 0.9, 1.0))
            for ya, yb, f, mt in ((y, y + 0.5, 1.08, 'Weiss'), (y + 0.45, None, 1.0, 'Kissen3')):
                r = []
                for w, br, hh in schnitte:
                    top = yb if yb else y + 0.4 + hh
                    r.append([V((*[G(sx * br * f * q, w * f)][0][:1], yy, G(sx * br * f * q, w * f)[1])) for sx, q, yy in ((-1, 1, ya), (1, 1, ya), (1, 1, (ya + top) / 2), (1, 0.6, top), (-1, 0.6, top), (-1, 1, (ya + top) / 2))])
                d.weich(d.loft(r, mt)) if yb is None else d.loft(r, mt)
            a = G(0, -1.7)
            d.kugel((a[0], y + 2.75, a[1]), 0.95, 'SockeInnen', segs=10, ringe=4, skala=(1, 0.25, 1.1))
            for q in (0.1, 0.8):
                l, r_ = G(-0.8, q), G(0.8, q)
                d.rohr([(l[0], y + 2.0, l[1]), ((l[0] + r_[0]) / 2, y + 2.5 - q * 0.3, (l[1] + r_[1]) / 2), (r_[0], y + 2.0, r_[1])], 0.14, 'Glasur', n=4)
    p = ort(z, m['x'] + 2, m['z'] - 10, 3, 5, aus, weit=20)
    if p:
        x, zz = p
        d.kugel((x, y + 2.0, zz), 2.0, 'Wolle', segs=16, ringe=10)
        for k in range(6):
            a = k * 0.52
            ax = V((math.cos(a), math.sin(a) * 0.6, 0.4)).normalized()
            u = ax.cross(V((0, 1, 0.3))).normalized(); v = ax.cross(u)
            d.rohr([V((x, y + 2.0, zz)) + (u * math.cos(2 * PI * j / 11) + v * math.sin(2 * PI * j / 11)) * 2.05 for j in range(12)], 0.16, 'Lachs' if k % 3 == 0 else 'Wolle', n=3, deckel=False)
        d.rohr([(x + 1.8, y + 0.2, zz)] + [(x + 2 + k * 1.1, y + 0.12, zz + math.sin(k * 0.9) * 1.3) for k in range(9)], 0.13, 'Wolle', n=4)
    # Unter der Bank: Kartoffelkorb, Kürbisse und ganz hinten der Schatz
    if bank:
        for u, r, art in ((-0.58, 5.2, 'kartoffeln'), (-0.2, 3.6, 'kuerbis'), (0.12, 4.4, 'pilze'), (0.55, 3.4, 'schatz')):
            x, zz = bank['x'] + u * bank['b'] / 2, bank['z'] - (2 if art != 'schatz' else -1)
            if not z.frei(x, zz, 0, 9, r=r - 1):
                p = ort(z, x, zz, r, 9, aus, weit=16)
                if not p:
                    continue
                x, zz = p
            z.kram.append((x, zz, r))
            if art in ('kartoffeln', 'pilze'):
                hh = 5.0 if art == 'kartoffeln' else 3.4
                d.dreh(x, zz, [(0, 0), (r - 1.2, 0), (r - 0.2, hh), (r, hh + 0.4), (r - 0.5, hh + 0.4), (r - 1.4, 0.6), (0, 0.6)], 'Weide', segs=30)
                for k in range(11):
                    a, rr = k * 2.4, 0.78 * math.sqrt(k) * (r / 5.2)
                    q = V((x + math.cos(a) * rr * 1.2, hh + 0.3 + (0.6 if k < 4 else 0), zz + math.sin(a) * rr * 1.2))
                    if art == 'kartoffeln':
                        d.kugel(q, 1.35, 'Kartoffel' if k % 4 else 'Zwiebel', segs=9, ringe=6, skala=(1.2, 0.85, 0.95))
                    else:
                        d.zylinder(q - V((0, 0.8, 0)), q + V((0, 0.4, 0)), 0.45, 'Pilz', segs=7)
                        d.dreh(q.x, q.z, [(0.4, q.y + 0.25), (1.15, q.y + 0.3), (0.95, q.y + 0.95), (0, q.y + 1.3)], 'Pilzhut', segs=12)
            elif art == 'kuerbis':
                kuerbis(d, x, zz, 0, 3.3)
                if z.frei(x + 3.2, zz + 4.2, 0, 4, r=2):
                    kuerbis(d, x + 3.0, zz + 4.0, 0, 1.8, 'Kaese')
            else:   # Entdeckung: vergessene Schatzkiste mit Knopfgold
                d.klotz(x, zz, 2.4, 1.7, 0, 2.0, 'Nuss', r=0.2, n=1)
                for s in (-1.5, 1.5):
                    d.klotz(x + s, zz, 0.25, 1.76, 0, 2.05, 'Messing', r=0.1, n=1)
                de = Teil('schatzdeckel', ursprung=(x, 2.0, zz - 1.7), leben=dict(art='nah', radius=34, tut='kipp', achse=(1, 0, 0), winkel=-42, dauer=3.2))
                vs = de.dreh(0, 0, [(0, 0), (1.72, 0), (1.72, 4.8), (0, 4.8)], 'Buche', segs=16, achse=((x - 2.4, 2.0, zz), (1, 0, 0)))
                for v in vs:
                    v.co.y = max(v.co.y, 2.02)
                de.klotz(x, zz + 1.72, 0.4, 0.12, 1.7, 2.6, 'Messing', r=0.1, n=1)
                for k in range(14):
                    a, rr = k * 2.4, 0.42 * math.sqrt(k)
                    d.dreh(x + math.cos(a) * rr * 1.2, zz + math.sin(a) * rr * 0.8, [(0, 1.7 + 0.03 * k), (0.45, 1.7 + 0.03 * k), (0.45, 1.85 + 0.03 * k), (0, 1.85 + 0.03 * k)], 'Gold' if k % 4 else 'Murmel2', segs=10)
                for k in range(5):
                    d.dreh(x + 3.2 + (k % 2) * 0.7, zz + 1.4 + k * 0.45, [(0, 0.02 + 0.1 * (k % 2)), (0.45, 0.02 + 0.1 * (k % 2)), (0.45, 0.17 + 0.1 * (k % 2)), (0, 0.17 + 0.1 * (k % 2))], 'Gold', segs=10)
                knoten('schatzfunkeln', (x, 2.4, zz), dict(art='teilchen', sorte='funkeln', menge=0.8, weit=2.6, groesse=0.8))


def deko_katze(z, t, rnd):
    """Schlafende Katze im Weidenkorb an der Westwand, umgekippte Milch mit Pfotenspuren dorthin, Nussschalenboot im Napf."""
    zl, hs = next((m for m in z.moebel if kochfeld_lage(z, m)), None), z.finde('hochschrank')
    zz0 = (zl['z'] + zl['t'] / 2 + hs['z'] - hs['t'] / 2) / 2 if zl and hs else z.T / 2
    korb = next((p for r in (10.5, 9.5, 8.5) for p in [ort(z, 13, zz0, r, 9, weit=26)] if p), None)
    if korb:
        x, zz = korb
        t.dreh(x, zz, [(0, 0), (7.0, 0), (8.6, 3.4), (8.9, 4.0), (8.0, 4.1), (7.4, 3.2), (6.4, 1.0), (0, 1.0)], 'Weide', segs=36)
        t.weich(t.kissen((x, 1.9, zz), (6.9, 1.3, 6.9), 'Kissenblau', e=0.95, segs=20, ringe=7))
        k = Teil('katze', ursprung=(x, 2.4, zz), leben=dict(art='puls', von=0.985, bis=1.03, periode=3.6))
        n = 22
        P, r = [], []
        for i in range(n + 1):      # eingerollter Rücken: Bogen von Hinterteil bis Schulter
            s = i / n
            a = 0.5 + s * 4.4
            P.append(V((x + math.cos(a) * (3.4 - 0.2 * s), 4.6 + 0.25 * math.sin(s * PI), zz + math.sin(a) * (3.4 - 0.2 * s))))
            r.append(0.4 + 2.15 * math.sin(PI * min(1, 0.12 + 0.9 * s)) ** 0.5)
        vs = k.rohr(P, r, 'Katze', n=14)
        k.weich(vs)
        streif = k.mi('KatzeDunkel'), k.mi('KatzeHell')
        ringe = [vs[i * 14:(i + 1) * 14] for i in range(n + 1)]
        for i in range(n):
            for v in ringe[i]:
                for f in v.link_faces:
                    if all(q in ringe[i] or q in ringe[i + 1] for q in f.verts) and i % 4 == 1 and f.calc_center_median().y > 4.6:
                        f.material_index = streif[0]
        a = 0.5 + 4.4 + 0.35
        kopf = V((x + math.cos(a) * 3.0, 4.7, zz + math.sin(a) * 3.0))
        k.kugel(kopf, 1.95, 'Katze', segs=16, ringe=10, skala=(1.05, 0.85, 1.05))
        rich = V((math.cos(a + 1.2), 0, math.sin(a + 1.2)))
        q = V((-rich.z, 0, rich.x))
        k.kugel(kopf + rich * 1.35 - V((0, 0.5, 0)), 0.95, 'KatzeHell', segs=12, ringe=7, skala=(1, 0.75, 1))
        for s in (-1, 1):
            o = kopf + q * s * 1.05 + V((0, 1.15, 0)) - rich * 0.2
            k.dreh(0, 0, [(0.75, 0), (0.45, 0.8), (0, 1.5)], 'KatzeDunkel', segs=8, achse=(o, V((0, 1, 0)) + q * s * 0.35))
        sw = Teil('katzenschwanz', ursprung=P[0], eltern='katze', leben=dict(art='pendel', achse=(0, 1, 0), winkel=7, periode=4.2))
        Q = [V((x + math.cos(0.5 - s * 1.9) * (3.6 + 1.6 * math.sin(s * 2.2)), 3.9 - 0.4 * s, zz + math.sin(0.5 - s * 1.9) * (3.6 + 1.6 * math.sin(s * 2.2)))) for s in [i / 10 for i in range(11)]]
        sw.weich(sw.rohr(Q, [1.0, 1.0, 0.95, 0.9, 0.88, 0.85, 0.82, 0.8, 0.75, 0.6, 0.25], 'KatzeDunkel', n=10))
    # Milchflasche umgekippt; Pfützen, Pfoten- und Reifenspuren
    fk = next((s for s in z.strecken if s.get('art') == 'kart'), z.strecken[0])
    c = V((sum(p[0] for p in fk['pk']) / len(fk['pk']), 0, sum(p[1] for p in fk['pk']) / len(fk['pk'])))
    p = ort(z, c.x - 35, c.z - 28, 6.5, 6, weit=60)
    if p:
        x, zz = p
        t.dreh(0, 0, [(0, 0), (1.8, 0), (2.1, 0.5), (2.1, 6.0), (1.3, 8.2), (0.95, 9.6), (1.1, 10.0), (0.9, 10.0)], 'GlasKanne', segs=16, achse=((x + 5, 2.1, zz - 2.2), (-1, -0.09, 0.3)))
        t.dreh(0, 0, [(0, 0.2), (1.65, 0.2), (1.65, 4.0), (0, 4.0)], 'Erdbeermilch', segs=14, achse=((x + 5, 1.85, zz - 2.2), (-1, -0.09, 0.3)))
        pfuetze(t, x - 2.4, zz + 1.0, 3.6, 'Erdbeermilch', rnd, lang=1.25)
        for dx, dz, r in ((2.6, 3.0, 0.9), (-6.3, 3.2, 0.7), (-0.4, 4.9, 0.5), (4.4, 2.2, 0.4)):
            if z.frei(x + dx, zz + dz, 0, 2, r=r):
                pfuetze(t, x + dx, zz + dz, r, 'Erdbeermilch', rnd, n=12)
        if korb:
            a, b = V((x - 5, 0, zz + 1)), V((korb[0], 0, korb[1]))
            d, L = (b - a).normalized(), (b - a).length
            q = V((-d.z, 0, d.x))
            for k in range(int((L - 10) / 3.4)):
                o = a + d * (2 + k * 3.4) + q * (0.9 if k % 2 else -0.9)
                if not z.frei(o.x, o.z, 0, 2, r=1.0) or not z.frei_moebel(o.x, o.z, 1):
                    continue
                flach(t, [(o.x + u, o.z + v) for u, v in kreis_pts(0, 0, 0.62, 8)], 0.05, 'Erdbeermilch')
                for j in (-1.5, -0.5, 0.5, 1.5):
                    e = o + d * (1.05 - 0.12 * j * j) + q * j * 0.42
                    flach(t, [(e.x + u, e.z + v) for u, v in kreis_pts(0, 0, 0.25, 5)], 0.05, 'Erdbeermilch')
    # Entdeckung: Nussschalenboot im Wassernapf
    if getattr(z, 'wassernapf', None):
        x, y, zz = z.wassernapf
        o = V((x + 0.5, y, zz))
        b = Teil('nussboot', ursprung=(x, y, zz), leben=[dict(art='dreh', achse=(0, 1, 0), tempo=0.35), dict(art='schweb', hub=0.09, periode=2.2), dict(art='pendel', achse=(1, 0, 0), winkel=5, periode=1.9)])
        b.dreh(0, 0, [(0, y - 0.28), (0.6, y - 0.1), (0.95, y + 0.35), (0.85, y + 0.35), (0.5, y + 0.05), (0, y)], 'Walnuss', segs=14, achse=((o.x, 0, o.z), (0, 1, 0)))
        b.zylinder(o, o + V((0, 2.6, 0)), 0.07, 'Buche', segs=5)
        blatt(b, o + V((0, 0.6, 0.05)), (0.25, 1, 0), 1.9, 0.75, 'BluetenWeiss', haengen=0, falz=0.5, n=4)


def deko_baustelle(z, t, rnd):
    """Entdeckung: Krümel-Baustelle mit Besteckkran, Zuckerwürfelmauer, Korkenpylonen, Warnlicht und Streichholzschachtel-Laster."""
    fk = next((s for s in z.strecken if s.get('art') == 'kart'), None)
    if not fk:
        return
    P = fk['pk']
    cx, cz = (min(p[0] for p in P) + max(p[0] for p in P)) / 2, z.T - 42
    best = None
    for gr in (1.0, 0.92, 0.84, 0.76, 0.68, 0.6):
        a, b = 21 * gr, 12.5 * gr
        for x, zz in nahe([(cx + i * 3, cz + j * 2) for i in range(-22, 23) for j in range(-28, 12)], cx, cz):
            if all(z.frei(x + math.cos(2 * PI * k / 20) * a * g, zz + math.sin(2 * PI * k / 20) * b * g, 0, 15, r=2.0) for g in (1, 0.5) for k in range(20)) and z.frei_moebel(x, zz, a) and \
                    all(abs(kx - x) > a + kr or abs(kz - zz) > b + kr for kx, kz, kr in z.kram):
                best = (x, zz, a, b)
                break
        if best:
            break
    if not best:
        return
    x, zz, a, b = best
    z.kram += [(x + dx * a * 0.55, zz, b + 1) for dx in (-1, 0, 1)]
    z.baustelle = best
    d = Teil('deko_baustelle')
    # Pfad aus Mehl, auf dem der Laster fährt
    n = 44
    E = lambda f, y: [V((x + math.cos(2 * PI * k / n) * (a + f), y, zz + math.sin(2 * PI * k / n) * (b + f))) for k in range(n)]
    d.loft([E(1.4, 0.03), E(1.2, 0.09), E(-1.2, 0.09), E(-1.4, 0.03)], 'Mehl', unten=False, oben=False)
    pts = ellipse(x, zz, a, b, 0.1, 28)
    o = V(pts[0])
    la = Teil('krumenlaster', ursprung=o, leben=dict(art='bahn', punkte=pts, tempo=5))
    la.klotz(o.x - 0.7, o.z, 1.7, 1.1, 0.75, 1.0, 'Karton', r=0.1, n=1)
    for s in (-1, 1):
        la.klotz(o.x - 0.7, o.z + s * 1.02, 1.7, 0.09, 0.95, 1.9, 'Zeitung3', n=0)
        for dx in (-1.6, 1.2):
            la.dreh(0, 0, [(0, 0), (0.55, 0), (0.55, 0.35), (0, 0.35)], 'Kork', segs=12, achse=((o.x + dx, 0.68, o.z + s * 1.12 - 0.17), (0, 0, 1)))
            la.dreh(0, 0, [(0, 0), (0.2, 0), (0, 0.05)], 'Topf1', segs=6, achse=((o.x + dx, 0.68, o.z + s * 1.31), (0, 0, s)))
    la.klotz(o.x - 2.35, o.z, 0.09, 1.1, 0.95, 1.9, 'Zeitung3', n=0)
    la.klotz(o.x + 1.6, o.z, 0.65, 1.05, 0.8, 2.5, 'Topf1', r=0.25, fo=0.25, n=2, m=1)
    la.klotz(o.x + 2.2, o.z, 0.08, 0.8, 1.6, 2.2, 'Kaltlicht', n=0)
    for k in range(7):
        kruemel(la, o.x - 1.7 + (k % 4) * 0.6, 1.5 + (k // 4) * 0.35, o.z - 0.4 + (k % 3) * 0.4, 0.45, 'Kruemel' if k % 2 else 'Keks', rnd)
    # Kran: Korkenfuß, Gabel als Mast, Löffel als Ausleger, Zuckerwürfel am Haken
    kx, kz = x + a * 0.32, zz - b * 0.05
    kork(d, kx, kz, 0, 1.7, 2.6)
    d.klotz(kx, kz, 0.42, 0.16, 2.2, 11.4, 'Edelstahl', r=0.12, n=1)
    d.klotz(kx, kz, 1.0, 0.18, 11.2, 12.4, 'Edelstahl', r=0.3, n=2)
    for s in (-0.78, -0.26, 0.26, 0.78):
        d.zylinder((kx + s, 12.2, kz), (kx + s * 1.05, 15.6, kz), 0.17, 'Edelstahl', segs=6, r2=0.08)
    y = 13.0
    L = 9.0 if a > 15 else 7.0
    ar = Teil('kranarm', ursprung=(kx, y, kz), leben=[dict(art='pendel', achse=(0, 1, 0), winkel=62, periode=17), dict(art='nah', radius=26, tut='wackel', achse=(0, 0, 1), winkel=3, dauer=1.6)])
    ar.zylinder((kx - 4.2, y, kz + 0.45), (kx + L - 1.5, y + 0.5, kz + 0.45), 0.3, 'Edelstahl', segs=8, r2=0.24)
    ar.kugel((kx + L, y + 0.55, kz + 0.45), 1.0, 'Edelstahl', segs=14, ringe=7, skala=(1.8, 0.35, 1.1))
    ar.klotz(kx - 4.0, kz + 0.45, 0.8, 0.8, y - 1.3, y + 0.3, 'Zuckerwuerfel', r=0.1, fo=0.1, fu=0.1, n=1, m=1)
    ar.dreh(kx, kz, [(0.9, y - 0.4), (1.0, y), (0.9, y + 0.5)], 'Topf1', segs=12)
    ha = Teil('kranhaken', ursprung=(kx + L - 0.6, y + 0.3, kz + 0.45), eltern='kranarm', leben=dict(art='pendel', achse=(0.7, 0, 1), winkel=7, periode=2.7))
    ha.zylinder((kx + L - 0.6, y + 0.3, kz + 0.45), (kx + L - 0.6, 5.6, kz + 0.45), 0.06, 'Seil', segs=4)
    ha.klotz(kx + L - 0.6, kz + 0.45, 0.85, 0.85, 4.0, 5.6, 'Zuckerwuerfel', r=0.1, fo=0.12, fu=0.12, n=1, m=1, dreh=0.3)
    for s in ((1, 0), (0, 1)):
        ha.klotz(kx + L - 0.6, kz + 0.45, 0.9 if s[0] else 0.12, 0.12 if s[0] else 0.9, 3.96, 5.66, 'Topf1', n=0, dreh=0.3)
    # Mauer aus Zuckerwürfeln, halb fertig
    for r_, nn in enumerate((6, 5, 3)):
        for k in range(nn):
            d.klotz(x - a * 0.42 + k * 1.75 + (0.85 if r_ % 2 else 0), zz + b * 0.38, 0.8, 0.8, r_ * 1.62, r_ * 1.62 + 1.6, 'Zuckerwuerfel', r=0.1, fo=0.1, fu=0.1, n=1, m=1)
    # Krümelberg, Teelöffel als Schaufel, Leiter aus Streichhölzern
    hx, hz = x - a * 0.5, zz - b * 0.35
    for k in range(15):
        w, rr = k * 2.4, 0.66 * math.sqrt(k)
        kruemel(d, hx + math.cos(w) * rr, max(0, 1.5 - rr * 0.62), hz + math.sin(w) * rr, rnd.uniform(0.5, 0.9), 'Kruemel' if k % 3 else 'Keks', rnd)
    d.zylinder((hx + 1.4, 1.5, hz + 0.6), (hx + 5.6, 3.6, hz + 1.6), 0.18, 'Messing', segs=7)
    d.kugel((hx + 0.8, 1.2, hz + 0.45), 0.85, 'Messing', segs=10, ringe=6, skala=(1.3, 0.45, 0.9))
    lx, lz = x - a * 0.42 + 4.4, zz + b * 0.38 + 1.1
    for s in (0, 1.1):
        d.zylinder((lx + s, 0, lz + 1.3), (lx + s, 5.2, lz), 0.13, 'Buche', segs=5)
        d.kugel((lx + s, 5.3, lz), 0.24, 'Topf1', segs=6, ringe=4)
    for k in range(4):
        f = 0.2 + k * 0.2
        d.zylinder((lx, 5.2 * f, lz + 1.3 * (1 - f)), (lx + 1.1, 5.2 * f, lz + 1.3 * (1 - f)), 0.1, 'Buche', segs=4)
    # Absperrung, Pylonen, Warnlicht
    for k, u in enumerate((-0.3, 0.0, 0.3)):
        kork(d, x + a * u, zz + b * 0.6, 0, 0.55, 1.5, 'Topf1')
    bx, bz = x + a * 0.55, zz + b * 0.5
    for s in (-1.7, 1.7):
        d.zylinder((bx + s, 0, bz), (bx + s, 2.2, bz), 0.13, 'Buche', segs=5)
    for k in range(5):
        d.klotz(bx - 1.8 + k * 0.9, bz + 0.2, 0.45, 0.1, 1.4, 2.0, 'Topf1' if k % 2 == 0 else 'Glasur', n=0)
    wl = Teil('warnlicht', ursprung=(bx + 1.7, 2.7, bz), leben=[dict(art='licht', wie='blink', von=0.12, bis=1.0, periode=1.3), dict(art='schein', farbe='#ff9a30', groesse=7, staerke=0.3, wie='flacker')])
    wl.kugel((bx + 1.7, 2.6, bz), 0.45, 'Warnlicht', segs=10, ringe=6)


def deko_ameisen(z, t, rnd):
    """Entdeckung: Ameisenstraße. Die Ameisen marschieren im Kreis; die hintere Hälfte des Kreises liegt unter dem Schrank."""
    m = z.finde('hochschrank')
    if not m:
        return
    R = Rahmen(m, wand_richtung(z, m))
    vorn = V((-R.d[0], 0, -R.d[1]))
    for r in (11, 10, 9, 8, 7, 6, 5):
        for u in (0, -4, 4, -8, 8, -12, 12, -16, 16):
            c = R.p(u, 0, -R.tiefe / 2 + 1.0)
            if all(z.frei(c.x + math.cos(a) * (r + 1.2), c.z + math.sin(a) * (r + 1.2), 0, 3, r=0.6) for a in [2 * PI * k / 24 for k in range(24)] if V((math.cos(a), 0, math.sin(a))).dot(vorn) > 0.05) and \
                    not any(math.hypot(c.x - kx, c.z - kz) < r + kr for kx, kz, kr in z.kram):
                break
        else:
            continue
        break
    else:
        return
    z.kram.append((c.x, c.z, r + 1))
    am = Teil('ameisen', ursprung=c, leben=dict(art='dreh', achse=(0, 1, 0), tempo=0.11))
    n = int(2 * PI * r / 2.6)
    for k in range(n):
        a = 2 * PI * k / n + rnd.uniform(-0.03, 0.03)
        rr = r + rnd.uniform(-0.2, 0.2)
        e, f = V((math.cos(a), 0, math.sin(a))), V((math.sin(a), 0, -math.cos(a)))   # f = Laufrichtung
        o = c + e * rr
        for s, g, h_ in ((-0.38, 0.27, 0.3), (0.0, 0.17, 0.27), (0.32, 0.2, 0.3)):
            am.kugel(o + f * s + V((0, h_, 0)), g, 'Ameise', segs=5, ringe=3)
        for s in (-0.15, 0.02, 0.18):
            for q in (-1, 1):
                am.face([am.bm.verts.new(o + f * (s + u) + e * w * q + V((0, h_, 0))) for u, w, h_ in ((-0.045, 0.05, 0.34), (0.045, 0.05, 0.34), (0.03, 0.48, 0.02), (-0.03, 0.48, 0.02))], 'Ameise')
        if k % 3 == 0:
            am.kugel(o + V((0, 0.62, 0)), 0.24, 'Zuckerwuerfel' if k % 2 else 'Kruemel', segs=5, ringe=3)
    # Ziel der Begierde: Zuckerwürfel und Zuckerspur, dazu ein Willkommensblatt
    q = V((-vorn.z, 0, vorn.x))
    for k, (u, v, y) in enumerate(((r - 3.0, -0.8, 0), (r - 3.2, 1.0, 0), (r - 3.1, 0.1, 1.5))):
        p = c + vorn * u + q * v
        t.klotz(p.x, p.z, 0.75, 0.75, y, y + 1.5, 'Zuckerwuerfel', r=0.1, fo=0.12, fu=0.1, n=1, m=1, dreh=0.4 + k)
    for k in range(16):
        p = c + vorn * (r - 3 + rnd.uniform(-1.8, 1.6)) + q * rnd.uniform(-3.4, 3.4)
        t.kugel((p.x, 0.07, p.z), rnd.uniform(0.1, 0.2), 'Zuckerwuerfel', segs=4, ringe=3)
    p = c + vorn * (r - 5.4) + q * 2.6
    if (p - c).dot(vorn) > 2.2:
        faehnchen(t, p.x, p.z, 'Wimpel1', 3.4, 0.6)


def deko_schnecken(z, t, rnd):
    """Entdeckung: Schneckenrennen auf drei Bahnen aus Schnittlauchhalmen, mit Startfahnen und Salatblatt als Preis."""
    ks = next((s for s in z.strecken if s.get('kalt') or s.get('art') == 'sonder'), z.strecken[0])
    P = [p for p in ks['pk'] if p[2] < 2] or ks['pk']
    mx, mz = sum(p[0] for p in P) / len(P), max(p[1] for p in P)
    p, quer = None, False
    for hb, ht in ((10, 4), (8.5, 3.8), (7.5, 3.6)):
        for x, zz in nahe([(mx + i * 2, mz + j * 2) for i in range(-34, 34) for j in range(-24, 14)], mx, mz + 8):
            if all(z.frei(x + a * hb, zz + b * ht, 0, 4, r=1.5) for a in (-1, -0.5, 0, 0.5, 1) for b in (-1, 0, 1)) and all(z.frei_moebel(x + a * hb, zz, ht) for a in (-1, 0, 1)) and \
                    not any(abs(kx - x) < hb + kr and abs(kz - zz) < ht + kr for kx, kz, kr in z.kram):
                p = (x, zz, hb, ht)
                break
        if p:
            break
    if not p:
        return
    x, zz, hb, ht = p
    z.kram += [(x + k * hb * 0.6, zz, ht + 1) for k in (-1, 0, 1)]
    d = Teil('deko_schneckenbahn')
    for k in range(4):
        q = zz + (k - 1.5) * 2.1
        d.rohr([(x - hb + 1, 0.14, q), (x, 0.14, q + 0.12), (x + hb - 1.4, 0.14, q)], 0.14, 'Schnittlauch', n=5)
    for i in range(2):          # Ziellinie als Karomuster aus Papier
        for k in range(6):
            flach(d, [(x + hb - 2.6 + i * 0.7 + a, zz - 3.15 + k * 1.05 + b) for a, b in ((0, 0), (0.7, 0), (0.7, 1.05), (0, 1.05))], 0.04, 'Kunststoff' if (i + k) % 2 else 'Glasur')
    for s in (-1, 1):
        d.zylinder((x + hb - 1.9, 0, zz + s * 3.7), (x + hb - 1.9, 4.4, zz + s * 3.7), 0.13, 'Buche', segs=6)
    wimpelkette(d, (x + hb - 1.9, 4.3, zz - 3.7), (x + hb - 1.9, 4.3, zz + 3.7), 0.4, 6, ('Wimpel1', 'Wimpel5', 'Wimpel3'), (1, 0, 0), gr=1.0)
    for k in range(3):          # Preis hinter dem Ziel: Salatblatt
        blatt(d, (x + hb - 0.8, 0.15, zz - 0.8 + k * 0.8), (0.9, 0.35, (k - 1) * 0.7), 3.0, 1.1, 'Salat', 'BlattHell', haengen=0.3, falz=0.4, n=5)
    for k, (mt, tempo) in enumerate((('Haeuschen1', 0.42), ('Haeuschen2', 0.5), ('Haeuschen3', 0.36))):
        q = zz + (k - 1) * 2.1
        a, b = x - hb + 1.8, x + hb - 3.2
        pts = [[round(a + (b - a) * i / 5, 2), 0.05, round(q + 0.12 * math.sin(i * 1.7 + k), 2)] for i in range(6)]
        o = V(pts[0])
        s = Teil('schnecke%d' % (k + 1), ursprung=o, leben=dict(art='bahn', punkte=pts, tempo=tempo, schliessen=False, phase=(0.15, 0.4, 0.62)[k]))
        s.weich(s.rohr([o + V((-1.5, 0.12, 0)), o + V((-0.7, 0.26, 0)), o + V((0.4, 0.3, 0)), o + V((1.0, 0.42, 0)), o + V((1.35, 0.8, 0))], [0.08, 0.32, 0.4, 0.34, 0.28], 'Schnecke', n=8))
        s.kugel(o + V((1.42, 0.95, 0)), 0.3, 'Schnecke', segs=8, ringe=5)
        for w in (-1, 1):
            s.rohr([o + V((1.45, 1.1, w * 0.1)), o + V((1.7, 1.65, w * 0.26))], [0.06, 0.05], 'Schnecke', n=4)
            s.kugel(o + V((1.7, 1.68, w * 0.26)), 0.09, 'Schnecke', segs=5, ringe=3)
        m = o + V((-0.3, 1.25, 0))
        s.kugel(m, 1.0, mt, segs=10, ringe=6, skala=(1.05, 1.0, 0.62))
        for w in (-1, 1):
            s.rohr([m + V((math.cos(f) * rr, math.sin(f) * rr, w * 0.62 * math.sqrt(max(0.05, 1.12 - rr * rr)))) for f, rr in [(0.2 + i * 0.75, 0.95 - i * 0.062) for i in range(13)]], 0.09, 'Glasur', n=3)


def deko_grosse_pflanzen(z, t, rnd):
    # Zitronenbäumchen in der Ecke neben der Tür
    p = ort(z, z.B - 20, 20, 12, 60, weit=50)
    if p:
        x, zz = p
        d = Teil('zitronenbaum')
        d.dreh(x, zz, [(0, 0), (7.6, 0), (7.8, 0.8), (0, 0.8)], 'Terrakotta', segs=26)
        y = topf_terra(d, x, zz, 0.5, 6.6, 11, 'Mint', 26)
        d.dreh(x, zz, [(6.12, 4.6), (6.32, 6.2)], 'Glasur', segs=26)
        st = [V((x, y, zz)), V((x + 0.6, y + 7, zz + 0.3)), V((x - 0.4, y + 14, zz)), V((x + 0.2, y + 21, zz))]
        d.rohr(st, [1.0, 0.8, 0.7, 0.6], 'Rinde', n=8)
        kr = Teil('zitronenkrone', ursprung=(x, y + 18, zz), leben=[dict(art='pendel', achse=(1, 0, 0.6), winkel=1.2, periode=5.4), dict(art='nah', radius=34, hoehe=60, tut='wackel', achse=(0.5, 0, 1), winkel=3.5, dauer=2.4, takt=1.6)])
        c = V((x, y + 27, zz))
        for k in range(9):
            a = k * 2.4
            e = V((math.cos(a), 0.25 + 0.16 * (k % 4), math.sin(a))) * (5.4 + (k % 3))
            kr.rohr([V((x, y + 17.5 + k * 0.35, zz)), c + e * 0.35 - V((0, 3, 0)), c + e], [0.38, 0.3, 0.12], 'Rinde', n=5)
        for k in range(165):
            u = 1 - 2 * (k + 0.5) / 165
            a, r = k * 2.39996, math.sqrt(1 - u * u)
            e = V((math.cos(a) * r, u, math.sin(a) * r))
            q = c + V((e.x * 9.0, e.y * 8.2, e.z * 9.0)) * rnd.uniform(0.72, 1.0)
            blatt_ficus(kr, q, e + V((rnd.uniform(-0.6, 0.6), rnd.uniform(-0.7, 0.3), rnd.uniform(-0.6, 0.6))), rnd.uniform(3.4, 4.6), 1.25, 'ZitrusBlatt' if k % 4 else 'ZitrusHell')
        for k in range(9):
            a = k * 2.4
            q = c + V((math.cos(a) * 8.6, 3.0 - k * 1.1, math.sin(a) * 8.6))
            kr.dreh(q.x, q.z, [(0, q.y - 1.95), (0.35, q.y - 1.7), (1.15, q.y - 0.8), (1.3, q.y), (1.0, q.y + 0.95), (0.3, q.y + 1.5), (0, q.y + 1.6)], 'Zitrone', segs=12)
        for k in range(7):
            a = k * 2.4 + 1
            bluete(kr, c + V((math.cos(a) * 9.0, 4.5 - k * 1.2, math.sin(a) * 9.0)), 1.2, 'BluetenWeiss', n=5, neig=0.5)
        for k, (dx, dz) in enumerate(((9.5, 3), (-6, 9), (4, 10.5))):        # heruntergefallene Zitronen
            q = ort(z, x + dx, zz + dz, 1.8, 4, weit=10)
            if q:
                d.kugel((q[0], 1.25, q[1]), 1.3, 'Zitrone', segs=12, ringe=8, skala=(1.35, 1, 1))
    # Monstera in der Ecke gegenüber, zwei Blattbüschel rascheln beim Vorbeifahren
    p = ort(z, z.B - 22, z.T - 22, 13, 40, weit=60)
    if p:
        x, zz = p
        d = Teil('monsteratopf')
        d.dreh(x, zz, [(0, 0), (6.0, 0), (7.0, 1.0), (7.6, 9.0), (7.8, 10.4), (7.2, 10.6), (6.8, 9.4), (0, 9.2)], 'Weide', segs=32)
        d.dreh(x, zz, [(6.9, 9.3), (0, 9.9)], 'Erde', segs=14)
        for g in range(2):
            b = Teil('monstera%d' % (g + 1), ursprung=(x, 9.5, zz), leben=[dict(art='pendel', achse=(1, 0, 0.5) if g else (0.4, 0, 1), winkel=1.3, periode=4.6 + g, phase=g * 0.4),
                                                                         dict(art='nah', radius=36, tut='wackel', achse=(0.5, 0, 1) if g else (1, 0, 0.3), winkel=5, dauer=2.6, takt=1.5)])
            for k in range(4):
                a = (2 * k + g) * PI / 4 + 0.35
                e = V((math.cos(a), 0, math.sin(a)))
                hoch = 14 + ((k * 7 + g * 5) % 11) * 1.6
                L = 9.5 + (k % 3)
                fuss, top = V((x, 9.4, zz)) + e * 1.5, V((x, 9.4 + hoch, zz)) + e * (3.0 + 0.08 * hoch)
                top.x, top.z = min(top.x, z.B - 9), min(top.z, z.T - 9)
                b.rohr([fuss, fuss + (top - fuss) * 0.5 + e * -0.8 + V((0, 2, 0)), top], [0.5, 0.42, 0.32], 'Stiel', n=6, deckel=False)
                ziel = top + e * L
                if ziel.x > z.B - 2 or ziel.z > z.T - 2:
                    e = V((-0.7 if ziel.x > z.B - 2 else e.x, 0, -0.7 if ziel.z > z.T - 2 else e.z)).normalized()
                blatt_monstera(b, top, e, L, 5.4, 'Blatt' if k % 2 else 'BlattHell', haengen=0.45, n=4)
    # Bogenhanf in bunten Töpfen
    for wx, wz, r, mt in ((z.B * 0.665, z.T - 12, 5.0, 'Topf2'), (z.B * 0.52, 26, 4.6, 'Ocker')):
        p = ort(z, wx, wz, r + 1, 22, weit=60)
        if not p:
            continue
        x, zz = p
        d = Teil('bogenhanf%d' % int(wx))
        y = topf_terra(d, x, zz, 0, r, 7.5, mt, 24)
        for k in range(10):
            a = k * 2.4
            e = V((math.cos(a), 0, math.sin(a)))
            fuss = V((x, y, zz)) + e * (0.5 + 0.22 * k)
            H = 17 - k * 0.9
            s = V((-e.z, 0, e.x))
            reihen = []
            for i in range(7):
                u = i / 6
                w = (0.75 + 0.75 * math.sin(PI * (0.15 + u * 0.7))) * (1 - max(0, u - 0.6) * 2.3) + 0.03
                m = fuss + V((0, H * u, 0)) + e * (0.4 + 2.2 * u * u) + s * math.sin(u * 3 + k) * 0.35
                sd = (s * math.cos(u * 0.7) + e * math.sin(u * 0.7))
                reihen.append([d.bm.verts.new(m + sd * w * c + e * abs(c) * 0.25) for c in (-1, -0.72, 0.72, 1)])
            for A, B in zip(reihen, reihen[1:]):
                for i in range(3):
                    d.face([A[i], A[i + 1], B[i + 1], B[i]], 'Sansevieria' if i == 1 else 'SansRand')
            d.weich([v for rr in reihen for v in rr])


def deko_suedwand(z, t, rnd):
    """Lange Südwand: Mauseloch mit Stube, Bordbrett, Lichterkette mit Bildern, Teller, Kisten und Körbe am Boden."""
    w, T = wandteil('s'), z.T
    if z.mausloch:
        mausestube(z, t, w)
    # Getränkekiste und Tritthocker an freien Stellen vor der Wand
    d = Teil('deko_suedwand')
    p = ort(z, 58, T - 8, 7.5, 12, weit=60)
    if p:       # Holzkiste mit Saftflaschen, blaue Flasche mit einer Pusteblume
        x, zz = p
        for y0, y1 in ((0.3, 2.6), (3.2, 5.6)):
            for s in (-1, 1):
                d.klotz(x, zz + s * 4.4, 7.0, 0.35, y0, y1, 'Buche', r=0.1, fo=0.1, n=1, m=1)
                d.klotz(x + s * 6.8, zz, 0.35, 4.4, y0, y1, 'Buche', r=0.1, fo=0.1, n=1, m=1)
        d.klotz(x, zz, 6.8, 4.3, 0.1, 0.6, 'Nuss', n=0)
        for k in range(6):
            fx, fz = x - 4.4 + (k % 3) * 4.4, zz - 1.9 + (k // 3) * 3.8
            flasche(d, fx, fz, 0.6, 1.5, 11.5 - (k % 2), ('Saft', 'Gurkenglas', 'Marmelade', 'Murmel1', 'Saft', 'Gurkenglas')[k], ('Topf1', 'Deckel', 'Kork')[k % 3])
    p = ort(z, 88, T - 8, 6.0, 26, weit=50)
    if p:       # Tritthocker mit Gießkanne
        x, zz = p
        d.klotz(x, zz, 5.6, 4.4, 9.4, 10.6, 'Sonnengelb', r=1.0, fo=0.4, fu=0.2, n=3, m=1)
        for sx in (-1, 1):
            for sz in (-1, 1):
                d.zylinder((x + sx * 5.0, 0, zz + sz * 3.9), (x + sx * 4.2, 9.5, zz + sz * 3.2), 0.6, 'Buche', segs=8)
            d.zylinder((x + sx * 4.7, 4, zz - 3.5), (x + sx * 4.7, 4, zz + 3.5), 0.35, 'Buche', segs=6)
        d.dreh(x + 0.8, zz, [(0, 10.6), (2.8, 10.6), (2.6, 14.6), (2.2, 15.4), (1.9, 15.2), (0, 15.0)], 'Topf2', segs=20)
        d.rohr([(x - 1.6, 11.6, zz), (x - 4.2, 14.4, zz), (x - 5.4, 16.4, zz)], [0.6, 0.4, 0.35], 'Topf2', n=8)
        d.dreh(0, 0, [(0.35, 0), (1.0, 0.8), (0, 0.95)], 'Topf2', segs=12, achse=((x - 5.3, 16.2, zz), (-0.6, 1, 0)))
        d.rohr([(x + 0.4, 15.0, zz), (x + 2.6, 18.2, zz), (x + 4.4, 15.6, zz), (x + 3.4, 12.0, zz)], 0.35, 'Topf2', n=7)
    p = ort(z, z.B * 0.575, T - 9, 6.5, 14, weit=50)
    if p:       # Gemüsekiste: Lauch, Möhren, Aubergine, Kohl
        x, zz = p
        for s in (-1, 1):
            for y0 in (0.4, 2.7):
                d.klotz(x, zz + s * 4.2, 6.2, 0.3, y0, y0 + 1.8, 'EicheHell', r=0.1, n=1)
            d.klotz(x + s * 6.0, zz, 0.35, 4.2, 0.2, 5.4, 'EicheHell', r=0.1, n=1)
        d.klotz(x, zz, 6.0, 4.1, 0.2, 2.0, 'Nuss', n=0)
        d.kugel((x - 3.4, 4.6, zz), 2.9, 'Salat', segs=14, ringe=9)
        for k in range(8):
            a = k * 0.8
            blatt(d, (x - 3.4 + math.cos(a) * 1.6, 3.2, zz + math.sin(a) * 1.6), (math.cos(a) * 0.7, 1.2, math.sin(a) * 0.7), 4.2, 1.7, 'BlattHell' if k % 2 else 'Salat', 'Lauch', haengen=0.25, falz=0.35, n=5)
        for k in range(4):
            d.rohr([(x + 0.6 + k * 0.9, 2.2, zz + 2.0 - k), (x + 1.4 + k * 1.1, 7.0, zz + 0.6 - k * 0.7), (x + 1.8 + k * 1.2, 9.4, zz + 0.2 - k * 0.7)], [0.6, 0.6, 0.45], 'Lauch', n=8)
            for j in (-1, 1):
                blatt(d, (x + 1.8 + k * 1.2, 9.2, zz + 0.2 - k * 0.7), (0.2 + 0.3 * j, 1, 0.3 * j), 4.5, 0.6, 'Blatt', 'BlattHell', haengen=0.35, falz=0.5, n=4)
        d.weich(d.rohr([(x + 0.4, 3.4, zz + 2.6), (x + 2.4, 3.9, zz + 2.7), (x + 4.4, 4.0, zz + 2.4), (x + 5.2, 4.0, zz + 2.2)], [0.7, 1.3, 1.0, 0.4], 'Aubergine', n=10))
        for k in range(3):
            d.zylinder((x + 4.2 - k * 0.3, 2.4, zz - 2.6 + k * 0.9), (x + 5.0, 6.4, zz - 3.0 + k * 0.9), 0.25, 'Karotte', segs=8, r2=0.75)
    # An der Wand (gehört zur Wand): Bord mit Pflanzen und Krügen, Tellerreihe, Lichterkette mit Bildern, Bilderrahmen
    xb = z.B * 0.27
    w.klotz(xb, T - 3.6, 26, 3.6, 58, 59.6, 'Platte', r=0.4, fo=0.3, n=2, m=1)
    for s in (-1, 1):
        w.rohr([(xb + s * 20, 58, T - 6), (xb + s * 20, 54, T - 2.5), (xb + s * 20, 52, T - 0.4)], 0.4, 'Messing', n=6)
    for k in range(4):          # Haken mit Tassen unter dem Bord
        u = xb - 13 + k * 8.6
        w.rohr([(u, 58, T - 4), (u, 57, T - 4), (u + 0.6, 56.6, T - 4)], 0.16, 'Messing', n=5)
        w.dreh(u + 0.9, T - 4, [(0, 52.0), (1.5, 52.0), (1.9, 52.6), (2.0, 55.4), (1.8, 55.4), (1.6, 52.8), (0, 52.7)], ('Topf1', 'Sonnengelb', 'Topf2', 'Mint')[k], segs=16)
        w.rohr([(u + 0.9 - 1.9, 53.0, T - 4), (u - 1.9, 53.6, T - 4), (u - 1.6, 55.4, T - 4), (u - 0.9, 55.0, T - 4)], 0.22, ('Topf1', 'Sonnengelb', 'Topf2', 'Mint')[k], n=6)
    haengepflanze(w, xb - 20, T - 3.8, 59.6, (0, 0, -1), rnd, 'Mint')
    haengepflanze(w, xb + 20, T - 3.8, 59.6, (0, 0, -1), rnd, 'Terrakotta')
    for k, (mt, r, hh) in enumerate((('Topf2', 2.6, 7), ('Keramik', 3.0, 5), ('Lachs', 2.4, 8.5), ('Weiss', 2.8, 6))):
        u = xb - 11 + k * 7.2
        w.dreh(u, T - 3.8, [(0, 59.6), (r * 0.8, 59.6), (r, 59.6 + hh * 0.4), (r * 0.55, 59.6 + hh * 0.8), (r * 0.75, 59.6 + hh), (r * 0.55, 59.6 + hh), (0, 59.6 + hh * 0.8)], mt, segs=18)
        w.dreh(u, T - 3.8, [(r * 0.99, 59.6 + hh * 0.36), (r * 1.02, 59.6 + hh * 0.42), (r * 0.95, 59.6 + hh * 0.5)], 'Glasur', segs=18)
    xt = z.B * 0.5
    for k, (du, dv, r, m1, m2) in enumerate(((-15, 0, 5.4, 'Porzellan', 'Topf2'), (-3.6, 4.5, 6.2, 'Mint', 'Porzellan'), (9, -1, 5.2, 'Porzellan', 'Topf1'), (-7.5, -10.5, 4.4, 'Butter', 'Topf1'), (3.0, -9.5, 5.0, 'Topf2', 'Butter'))):
        o = V((xt + du, 70 + dv, T - 0.1))
        w.dreh(0, 0, [(0, 0), (r * 0.6, 0), (r, 0.9), (r * 0.97, 1.05), (r * 0.62, 0.4), (0, 0.35)], m1, segs=20, achse=(o, (0, 0, -1)))
        w.dreh(0, 0, [(r * 0.76, 0.72), (r * 0.88, 0.95)], m2, segs=20, achse=(o, (0, 0, -1)))
        for j in range(6):
            a = j * PI / 3
            deko_flaeche(w, o, (0, 0, -1), rechts_von((0, 0, -1)), [(math.cos(a) * r * 0.24 + p_, math.sin(a) * r * 0.24 + q_) for p_, q_ in kreis_pts(0, 0, r * 0.13, 8)], 0.44, m2)
    a, b = (z.B * 0.6, 86, T - 1.0), (z.B * 0.93, 86, T - 1.0)
    lichterkette(w, a, b, 6, 16, ('Birnchen1',), r=0.6)
    for q in (a, b):
        w.kugel(q, 0.5, 'Messing', segs=8, ringe=5)
    for k in range(6):          # kleine Bilder an Klammern
        s = (k + 1) / 7
        u, y = a[0] + (b[0] - a[0]) * s, 86 - 24 * s * (1 - s)
        bw, bh, dr = 6.0, 7.6, (0.06 if k % 2 else -0.05)
        cs, sn = math.cos(dr), math.sin(dr)
        R2 = rechts_von((0, 0, -1))
        O = V((u, y - 1.6 - bh / 2, T))
        rot = lambda L: [(p_ * cs - q_ * sn, p_ * sn + q_ * cs) for p_, q_ in L]
        F = lambda L, off, mt: deko_flaeche(w, O, (0, 0, -1), R2, rot(L), off, mt)
        F([(-bw / 2, -bh / 2), (bw / 2, -bh / 2), (bw / 2, bh / 2), (-bw / 2, bh / 2)], 0.7, 'Papier')
        F([(-bw / 2 + 0.5, -bh / 2 + 1.5), (bw / 2 - 0.5, -bh / 2 + 1.5), (bw / 2 - 0.5, bh / 2 - 0.5), (-bw / 2 + 0.5, bh / 2 - 0.5)], 0.75, ('Sonnengelb', 'Buch2', 'Mint', 'Lachs', 'Bild1', 'Kuehlschrank')[k])
        if k % 3 == 0:          # Apfel, Sonne, Berge als einfache Formen
            F(kreis_pts(0, 0.4, 1.5, 16), 0.8, 'Apfel')
            F([(0, 1.7), (0.35, 2.9), (0.05, 2.9), (-0.2, 1.8)], 0.82, 'Rinde')
            F([(0.2, 2.2), (1.3, 2.9), (1.5, 2.2)], 0.83, 'Blatt')
        elif k % 3 == 1:
            F([(-2.4, -2.2), (2.4, -2.2), (1.0, 1.2), (0.2, 0), (-0.9, 1.9)], 0.8, 'Bild3')
            F(kreis_pts(1.5, 2.0, 0.75, 14), 0.79, 'Kaese')
        else:
            for j in range(6):
                F([(p_ + math.cos(j * PI / 3) * 0.95, q_ + 0.7 + math.sin(j * PI / 3) * 0.95) for p_, q_ in kreis_pts(0, 0, 0.7, 10)], 0.8 + j * 0.006, 'Tulpe3' if j % 2 else 'Tulpe1')
            F(kreis_pts(0, 0.7, 0.6, 12), 0.86, 'Kaese')
        w.klotz(u, T - 1.0, 0.35, 0.4, y - 2.4, y - 0.2, 'Buche', r=0.1, n=1)
    bilderrahmen(w, 's', z.B * 0.72, 62, 22, 17, z, 0)
    bilderrahmen(w, 's', z.B * 0.84, 60, 15, 20, z, 2)


def haengepflanze(t, x, zz, y, vorn, rnd, mat, ranken=6, lang=(9, 24)):
    """Topf auf einem Brett, Ranken fallen nach vorn über die Kante."""
    vorn = V(vorn)
    quer = V((-vorn.z, 0, vorn.x))
    topf_terra(t, x, zz, y, 3.2, 4.6, mat, 18)
    for k in range(ranken):
        f = (k / (ranken - 1) - 0.5) * 2
        s = V((x, y + 4.4, zz)) + quer * f * 1.8 + vorn * 1.4
        L = rnd.uniform(*lang)
        P = [s, s + vorn * 2.2 + quer * f * 1.6 + V((0, 1.0, 0))]
        for i in range(1, 6):
            P.append(s + vorn * (3.2 + 0.25 * math.sin(i + k)) + quer * (f * 3.4 + math.sin(i * 1.4 + k * 2) * 0.7) + V((0, 0.4 - L * i / 5, 0)))
        t.rohr(P, 0.12, 'Stiel', n=4, deckel=False)
        for i, p in enumerate(P[1:]):
            for j in (-1, 1):
                q = p + (P[min(i + 2, 6)] - p) * (0.45 if j > 0 else 0)
                blatt(t, q, vorn * 0.7 + quer * j * 0.8 + V((0, -0.35, 0)), rnd.uniform(1.9, 2.7), 0.9, 'Blatt' if (i + k) % 3 else 'BlattHell', haengen=0.25, falz=0.25, n=2)
    for k in range(5):
        a = k * 1.26
        blatt(t, (x, y + 4.4, zz), (math.cos(a), 1.1, math.sin(a)), 3.0, 0.95, 'BlattHell' if k % 2 else 'Blatt', 'BasilikumHell', haengen=0.4, falz=0.3, n=4)


def mausestube(z, t, w):
    """Entdeckung: hinter der Fußleiste wohnt eine Maus. Bogentür, Stube mit Streichholzschachtelbett, Garnrollentisch, Käsevorrat, Licht."""
    x, T = z.mausloch, z.T
    # Rahmen mit Bogen vor dem Wandloch
    bog = [(-3.0, 0.0), (-3.0, 1.8), (-3.0, 3.4)] + [(-3.0 * math.cos(PI * k / 12), 3.4 + 2.9 * math.sin(PI * k / 12)) for k in range(1, 12)] + [(3.0, 3.4), (3.0, 1.8), (3.0, 0.0)]
    k_, o_ = 4.7, 7.7
    auss = [(-k_, 0.0), (-k_, 1.8), (-k_, 4.0), (-k_, 5.6), (-k_, o_), (-2.8, o_), (-1.8, o_), (-0.9, o_), (0, o_), (0.9, o_), (1.8, o_), (2.8, o_), (k_, o_), (k_, 5.6), (k_, 4.0), (k_, 1.8), (k_, 0.0)]
    for s in (-1, 1):
        fussleiste(w, 's', x + (4.55 if s > 0 else -6.6), x + (6.6 if s > 0 else -4.55), z)
    n = len(bog)
    G = {}
    for i, (tz, L) in enumerate(((T - 0.3, bog), (T - 0.3, auss), (T, auss), (T + 0.6, bog))):
        G[i] = [w.bm.verts.new(V((x + a, b, tz))) for a, b in L[:n] + L[n:]]
    m_ = min(len(G[0]), len(G[1]))
    fs = []
    for k in range(m_ - 1):
        fs += [w.face([G[0][k], G[0][k + 1], G[1][k + 1], G[1][k]], 'KWand'), w.face([G[1][k], G[1][k + 1], G[2][k + 1], G[2][k]], 'KWand'), w.face([G[0][k + 1], G[0][k], G[3][k], G[3][k + 1]], 'EicheHell')]
    for f in fs[0::3]:
        f.normal_update()
        if f.normal.z > 0:
            f.normal_flip()
    for f in fs[1::3]:
        f.normal_update()
        c = f.calc_center_median() - V((x, 4, T - 0.5))
        c.z = 0
        if f.normal.dot(c) < 0:
            f.normal_flip()
    for f in fs[2::3]:
        f.normal_update()
        c = V((x, 3, T)) - f.calc_center_median()
        c.z = 0
        if f.normal.dot(c) < 0:
            f.normal_flip()
    w.rohr([V((x + a * 1.1, b * 1.05, T - 0.5)) for a, b in bog], 0.45, 'EicheHell', n=8)
    # Stube: Boden, Wände, Decke (liegt außerhalb des Zimmers, verschwindet mit der Wand)
    x0, x1, z0, z1, H = x - 8.5, x + 8.5, T + 0.5, T + 15, 9.6
    w.quader(x0, x1, -0.5, 0.03, z0 - 0.5, z1, 'Buche')
    w.quader(x0, x1, H, H + 0.4, z0 + 3.5, z1, 'EicheHell')
    w.quader(x0, x1, 0, H, z1, z1 + 0.4, 'Sonnengelb')
    w.quader(x0 - 0.4, x0, 0, H, z0 + 3.5, z1, 'Lachs')
    w.quader(x1, x1 + 0.4, 0, H, z0 + 3.5, z1, 'Lachs')
    for k in range(5):
        w.klotz(x0 + 1.8 + k * 3.35, z1 - 0.06, 0.45, 0.05, 0, H, 'Glasur', n=0)
    E = lambda f, y: [V((x + math.cos(2 * PI * k / 20) * 3.4 * f, y, z0 + 6 + math.sin(2 * PI * k / 20) * 2.4 * f)) for k in range(20)]
    w.loft([E(1, 0.04), E(0.95, 0.14), E(0.7, 0.14)], 'Topf1', unten=False)
    w.loft([E(0.7, 0.15), E(0.68, 0.19)], 'Glasur', unten=False)
    # Bett: Streichholzschachtel mit Stoffdecke, darin die schlafende Maus (nur Rücken, Ohren und Schwanz)
    bx, bz = x + 4.6, z1 - 4.2
    w.klotz(bx, bz, 3.4, 2.1, 0.3, 1.7, 'Topf2', r=0.15, n=1)
    w.klotz(bx, bz, 3.2, 1.9, 1.7, 2.1, 'Glasur', r=0.4, fo=0.2, n=2, m=1)
    w.kissen((bx + 2.3, 2.5, bz), (0.8, 0.45, 1.5), 'Mint', e=0.7, segs=12, ringe=6)
    w.weich(w.kissen((bx - 0.7, 2.6, bz), (2.5, 1.0, 1.95), 'Gingham', e=0.8, segs=16, ringe=7))
    w.kugel((bx + 1.7, 3.0, bz), 0.8, 'Radiergrau', segs=12, ringe=7, skala=(1.2, 0.85, 1))
    for s in (-1, 1):
        w.dreh(0, 0, [(0, 0), (0.45, 0), (0.5, 0.12), (0, 0.16)], 'KnoblauchLila', segs=12, achse=((bx + 1.6, 3.6, bz + s * 0.65), (-0.6, 0.35, s * 0.3)))
    w.rohr([(bx - 3.0, 2.3, bz - 0.8), (bx - 3.8, 1.8, bz - 1.4), (bx - 3.9, 0.7, bz - 2.0), (bx - 3.2, 0.25, bz - 2.8), (bx - 2.0, 0.2, bz - 3.0)], [0.2, 0.18, 0.15, 0.12, 0.06], 'KnoblauchLila', n=6)
    # Tisch aus einer Garnrolle, Fingerhut als Hocker, Kerze aus einem Geburtstagslicht
    tx, tz = x - 2.4, z0 + 6.4
    w.dreh(tx, tz, [(0, 0.1), (1.3, 0.1), (1.3, 0.5), (0.75, 0.6), (0.75, 2.0), (1.5, 2.1), (1.5, 2.5), (0, 2.5)], 'Buche', segs=16, mats=['Buche', 'Buche', 'Buche', 'Wolle', 'Buche', 'Buche', 'Buche'])
    w.dreh(tx + 2.6, tz + 1.4, [(0, 0.1), (0.8, 0.1), (0.68, 1.4), (0, 1.45)], 'Messing', segs=12)
    w.dreh(tx + 0.3, tz, [(0, 2.5), (0.42, 2.5), (0.5, 2.65), (0, 2.6)], 'Porzellan', segs=10)
    kruemel(w, tx + 0.3, 2.62, tz, 0.25, 'Keks', random.Random(1))
    # Käsevorrat und Knopfbild, Lampe an der Decke
    for k, (dx, dz, y, s) in enumerate(((0, 0, 0.05, 1.0), (0.4, 0.2, 1.9, 0.75))):
        c = V((x0 + 2.4 + dx, 0, z1 - 2.6 + dz))
        R = 3.0 * s
        um = [(0, 0)] + [(math.cos(a) * R, math.sin(a) * R) for a in [-1.25 + 0.95 * j / 6 for j in range(7)]]
        w.loft([[V((c.x - 1.4 + p, yy, c.z + 1.2 + q)) for p, q in um] for yy in (y, y + 1.8 * s)], 'Kaese')
        for j in range(4):
            w.kugel((c.x - 1.4 + 0.9 * s + 0.5 * j * s, y + (0.6 + 0.35 * (j % 2)) * s, c.z + 1.2 + (-0.42 - 0.13 * j) * 1.25 * s), 0.26 * s, 'Butter', segs=6, ringe=4)
    w.dreh(0, 0, [(0, 0), (1.5, 0), (1.6, 0.2), (1.2, 0.35), (0, 0.25)], 'Topf2', segs=18, achse=((x - 1.4, 6.0, z1 - 0.05), (0, 0, -1)))
    for a, b in ((-0.4, -0.4), (0.4, -0.4), (0.4, 0.4), (-0.4, 0.4)):
        w.dreh(0, 0, [(0, 0), (0.2, 0), (0, 0.02)], 'Kunststoff', segs=6, achse=((x - 1.4 + a, 6.0 + b, z1 - 0.33), (0, 0, -1)))
    w.zylinder((x + 0.4, H, z0 + 6), (x + 0.4, 7.7, z0 + 6), 0.08, 'Kabel', segs=4)
    w.kugel((x + 0.4, 7.2, z0 + 6), 0.6, 'Birnchen1', segs=10, ringe=6, skala=(1, 1.2, 1))
    lichterkette(w, (x0 + 0.3, 8.6, z1 - 0.7), (x1 - 0.3, 8.6, z1 - 0.7), 0.8, 9, ('Birnchen1', 'Birnchen2', 'Birnchen3'), r=0.2)
    knoten('mauslicht', (x, 3.6, T + 1.5), dict(art='schein', farbe='#ffc877', groesse=15, staerke=0.5, wie='flacker'))
    # Vor der Tür: Fußabtreter, Käsekrümel, winziger Besen, Blumentopf aus einer Zahnpastakappe
    t.klotz(x, T - 3.0, 2.2, 1.2, 0.02, 0.2, 'Matte', r=0.2, n=2)
    for k in range(6):
        kruemel(t, x - 3 + k * 1.3, 0, T - 5.4 + (k % 3) * 0.7, 0.25 + 0.08 * (k % 3), 'Kaese', random.Random(k))
    y = topf_terra(t, x + 4.6, T - 2.6, 0, 0.9, 1.5, 'Weiss', 12)
    for k in range(5):
        a = k * 2.4
        top = V((x + 4.6 + math.cos(a) * 0.6, 2.8 + 0.3 * (k % 3), T - 2.6 + math.sin(a) * 0.6))
        t.rohr([(x + 4.6, y, T - 2.6), top], 0.06, 'Stiel', n=3, deckel=False)
        bluete(t, top, 0.5, 'BluetenWeiss' if k % 2 else 'Tulpe3', n=6)
    t.zylinder((x - 4.4, 0.1, T - 2.2), (x - 4.8, 4.6, T - 1.2), 0.1, 'Buche', segs=5)
    t.dreh(x - 4.4, T - 2.2, [(0, 0), (0.7, 0), (0.25, 1.2), (0, 1.2)], 'Besen', segs=8)
    z.kram.append((x, T - 4, 7))


def deko_waende(z, t, rnd):
    B, T = z.B, z.T
    o, n = wandteil('o'), wandteil('n')
    # Holztäfer in hellem Salbei mit Abschlussleiste, überall wo die Wand bis unten frei ist
    oben, mx = 41.0, z.mausloch or -99
    td = tuer_aus_stimmung(z)
    ks, hs = z.finde('kuehlschrank'), z.finde('hochschrank')
    zl = next((m for m in z.moebel if kochfeld_lage(z, m)), None)
    stuecke = [('s', 0, mx - 5, 0), ('s', mx + 5, B, 0), ('s', mx - 5, mx + 5, 8.0), ('o', 0, T, 0)]
    if td and ks:
        stuecke += [('n', ks['x'] + ks['b'] / 2 + 0.5, td[0] - 3.5, 0), ('n', td[1] + 3.5, B, 0)]
    if zl and hs:
        stuecke.append(('w', zl['z'] + zl['t'] / 2 + 0.5, hs['z'] - hs['t'] / 2 - 0.5, 0))
    for w, u0, u1, y0 in stuecke:
        if u1 - u0 < 2:
            continue
        wt = wandteil(w)
        lage = {'s': ((0, 0, T), (0, 0, -1), (1, 0, 0)), 'n': ((0, 0, 0), (0, 0, 1), (1, 0, 0)), 'o': ((B, 0, 0), (-1, 0, 0), (0, 0, 1)), 'w': ((0, 0, 0), (1, 0, 0), (0, 0, 1))}[w]
        deko_flaeche(wt, *lage, [(u0, y0), (u1, y0), (u1, oben), (u0, oben)], 0.12, 'Taefer')
        if y0 or (w == 's' and u1 < mx):
            continue
        a, b = (0 if w == 's' else u0), u1
        for hh, ya, yb in ((0.75, oben, oben + 1.3), (0.45, oben - 1.6, oben)):
            m_, l_ = (a + b) / 2, (b - a) / 2
            {'s': lambda: wt.klotz(m_, T - hh / 2, l_, hh / 2, ya, yb, 'Leiste', n=0), 'n': lambda: wt.klotz(m_, hh / 2, l_, hh / 2, ya, yb, 'Leiste', n=0),
             'o': lambda: wt.klotz(B - hh / 2, m_, hh / 2, l_, ya, yb, 'Leiste', n=0), 'w': lambda: wt.klotz(hh / 2, m_, hh / 2, l_, ya, yb, 'Leiste', n=0)}[w]()
    rg = z.finde('regal')
    # Ostwand: Wimpelkette über dem Regal, Kreidetafel mit Tasse, Herz und Blume (keine Schrift), Bilder
    za, zb = (rg['z'] - rg['t'] / 2, rg['z'] + rg['t'] / 2) if rg else (T * 0.4, T * 0.7)
    wimpelkette(o, (B - 0.8, 112, za - 6), (B - 0.8, 112, zb + 6), 8, 15, ('Wimpel1', 'Wimpel5', 'Wimpel3', 'Wimpel2', 'Wimpel4'), (-1, 0, 0), gr=6)
    tz, ty = za * 0.55, 66
    nr, re_ = (-1, 0, 0), rechts_von((-1, 0, 0))
    o.klotz(B - 0.7, tz, 0.7, 15, ty - 12, ty + 12, 'EicheHell', r=0.4, fo=0.4, fu=0.4, n=2, m=1)
    F = lambda L, off, mt: deko_flaeche(o, (B, 0, tz), nr, re_, L, off, mt)
    F([(-13.4, ty - 10.4), (13.4, ty - 10.4), (13.4, ty + 10.4), (-13.4, ty + 10.4)], 1.46, 'Tafel')
    def linie(P, mt='Kreide', b=0.28, off=1.52):
        for (a0, b0), (a1, b1) in zip(P, P[1:]):
            l = math.hypot(a1 - a0, b1 - b0) or 1
            nx, ny = -(b1 - b0) / l * b, (a1 - a0) / l * b
            F([(a0 + nx, b0 + ny), (a1 + nx, b1 + ny), (a1 - nx, b1 - ny), (a0 - nx, b0 - ny)], off, mt)
    linie([(-10, ty + 1), (-9.4, ty - 5), (-5.6, ty - 5), (-5, ty + 1), (-10, ty + 1)])
    linie([(-5.1, ty - 0.4), (-3.4, ty - 0.8), (-3.6, ty - 3.0), (-5.4, ty - 3.4)])
    for k in range(3):
        linie([(-9 + k * 1.6, ty + 2.6 + 0.9 * j) if j % 2 == 0 else (-8.4 + k * 1.6, ty + 2.6 + 0.9 * j) for j in range(5)], 'KreideRosa', 0.2)
    herz = [(16 * math.sin(a) ** 3 * 0.2 + 2.4, ty + 3.6 + (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) * 0.2) for a in [2 * PI * k / 22 for k in range(23)]]
    linie(herz, 'KreideRosa')
    for k in range(6):
        a = k * PI / 3
        linie([(8.6 + math.cos(a + b) * 1.0 + math.cos(a) * 1.8, ty - 1 + math.sin(a + b) * 1.0 + math.sin(a) * 1.8) for b in [PI * 2 * j / 8 for j in range(9)]], 'Kreide', 0.18)
    linie([(8.6, ty - 3.8), (8.4, ty - 8.5)])
    o.klotz(B - 1.7, tz, 1.1, 8, ty - 12.6, ty - 12.0, 'EicheHell', r=0.2, n=1)
    for k, mt in enumerate(('Kreide', 'KreideRosa', 'Sonnengelb')):
        o.zylinder((B - 1.9, ty - 11.7, tz - 5 + k * 3), (B - 1.9, ty - 11.7, tz - 3 + k * 3), 0.28, mt, segs=7)
    bilderrahmen(o, 'o', zb + (T - zb) * 0.32, 72, 17, 21, z, 1)
    bilderrahmen(o, 'o', zb + (T - zb) * 0.72, 66, 20, 15, z, 0)
    # Türkranz an der Nordwand, Steckdosen in Bodennähe
    td = tuer_aus_stimmung(z)
    if td:
        xm = (td[0] + td[1]) / 2
        for k in range(30):
            a = 2 * PI * k / 30
            q = V((xm + math.cos(a) * 6, 76 + math.sin(a) * 6, 1.6 + 0.5 * math.sin(k * 2.1)))
            blatt(n, q, (-math.sin(a) + math.cos(a) * 0.8 * (1 if k % 2 else -0.6), math.cos(a) + math.sin(a) * 0.8 * (1 if k % 2 else -0.6), 0.5), 3.0, 0.75, ('Blatt', 'Rosmarin', 'BlattHell')[k % 3], 'BasilikumHell', haengen=0, n=3)
        for k in range(8):
            a = 2 * PI * k / 8 + 0.2
            n.kugel((xm + math.cos(a) * 6, 76 + math.sin(a) * 6, 2.5), 0.8, ('Tomate', 'Zitrone')[k % 2], segs=8, ringe=5)
        n.rohr([(xm, 82, 1.2), (xm, 90, 0.6)], 0.25, 'Topf1', n=5)
        for s in (-1, 1):
            blatt(n, (xm, 69.6, 2.6), (s, -0.5, 0.1), 4.4, 1.0, 'Topf1', haengen=0.2, n=4)
    for wt, w, u in ((wandteil('s'), 's', B * 0.385), (o, 'o', zb + 12), (wandteil('w'), 'w', T * 0.655)):
        steckdose(wt, w, u, 8, z)
    # Lichterkette am Wandregal, drei Stränge blinken nacheinander
    if rg:
        x, y = rg['x'] - rg['b'] / 2 - 0.3, 61.2
        P = lambda s: V((x, y - 1.7 * abs(math.sin(s * PI * 5)), za + 1 + (zb - za - 2) * s))
        lk = [Teil('lichterkette%d' % (k + 1), ursprung=(x, y, za + (zb - za) * (k + 0.5) / 3), leben=dict(art='licht', von=0.3, bis=1.0, periode=3.6, phase=k / 3)) for k in range(3)]
        lk[0].rohr([P(k / 50) for k in range(51)], 0.1, 'Oliv', n=4, deckel=False)
        for k in range(27):
            p = P((k + 0.5) / 27)
            lk[k % 3].kugel(p - V((0, 0.75, 0)), 0.5, ('Birnchen1', 'Birnchen2', 'Birnchen3')[k % 3], segs=6, ringe=4, skala=(1, 1.35, 1))


def deko_ballon(z, t, rnd):
    """Heißluftballon aus Papierbahnen mit Nussschalenkorb, zieht langsam seine Runde durch die Küche."""
    et = z.finde('esstisch')
    for f in (1.0, 0.85, 0.7):
        for y in (84, 78, 72):
            pts = ellipse(z.B * 0.47, z.T * 0.56, 58 * f, 50 * f, y, 28, welle=3)
            if bahn_frei(z, pts, 8) and all(z.frei_moebel(x, zz, 9, [m['id'] for m in z.moebel if m['h'] < y - 20]) for x, _, zz in pts):
                break
        else:
            continue
        break
    o = V(pts[0])
    b = Teil('ballon', ursprung=o, leben=[dict(art='bahn', punkte=pts, tempo=4.5), dict(art='pendel', achse=(1, 0, 0.4), winkel=3, periode=5)])
    prof = [(1.2, -3.2), (2.6, -1.4), (4.7, 1.6), (5.6, 4.6), (5.0, 7.6), (3.0, 9.6), (0, 10.3)]
    b.weich(_dreh_voll(b, o.x, o.z, [(r, o.y + y) for r, y in prof], 'Ballonrot', segs=24))
    f1, f2 = b.mi('Ballongelb'), b.mi('Ballonweiss')
    for f in b.bm.faces:
        c = f.calc_center_median() - o
        k = int((math.atan2(c.z, c.x) / (2 * PI) % 1) * 8)
        if k % 4 == 1:
            f.material_index = f1
        elif k % 2 == 0:
            f.material_index = f2 if k % 4 == 0 else f.material_index
    b.dreh(o.x, o.z, [(1.15, o.y - 3.5), (1.35, o.y - 3.1), (1.15, o.y - 2.9)], 'Seil', segs=14)
    b.dreh(o.x, o.z, [(0, o.y - 7.8), (1.0, o.y - 7.6), (1.55, o.y - 6.5), (1.4, o.y - 6.4), (0.8, o.y - 7.2), (0, o.y - 7.3)], 'Walnuss', segs=16, welle=(0.04, 7))
    for k in range(4):
        e = V((math.cos(k * PI / 2 + 0.4), 0, math.sin(k * PI / 2 + 0.4)))
        b.rohr([o + e * 1.45 - V((0, 6.5, 0)), o + e * 1.2 - V((0, 3.2, 0))], 0.07, 'Seil', n=4)
        b.kugel(o + e * 1.75 - V((0, 7.0, 0)), 0.35, ('Topf2', 'Karton')[k % 2], segs=7, ringe=5, skala=(1, 1.3, 1))
    b.kugel(o - V((0, 4.4, 0)), 0.4, 'Birnchen1', segs=8, ringe=5, skala=(1, 1.4, 1))


def deko_tribuenen(z, t, rnd):
    """Publikum am Streckenrand: Nüsse, Radieschen und Tomaten im Eierkarton, sie hüpfen, wenn ein Auto kommt."""
    n = 0
    for s in z.strecken:
        P = s['pk']
        boden = [i for i, p in enumerate(P) if p[2] < 0.5]
        for i in boden[len(boden) // 6::max(1, len(boden) // 9)]:
            a, b = P[(i - 1) % len(P)], P[(i + 1) % len(P)]
            l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            r = V((-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l))
            for sg in (1, -1):
                q = V((P[i][0], 0, P[i][1])) + r * sg * (s['breite'] / 2 + 7.5)
                f = V((-r.z, 0, r.x))
                if not all(z.frei(*(q + f * u).xz, 0, 6, r=2.7) and z.frei_moebel(*(q + f * u).xz, 2.7) and not any(math.hypot((q + f * u).x - kx, (q + f * u).z - kz) < 3 + kr for kx, kz, kr in z.kram) for u in (-5, -2.5, 0, 2.5, 5)):
                    continue
                if any(math.hypot(q.x - tx, q.z - tz) < 60 for tx, tz in getattr(z, 'trib', [])):
                    continue
                z.trib = getattr(z, 'trib', []) + [(q.x, q.z)]
                z.kram += [(*(q + f * u).xz, 3.2) for u in (-4, 0, 4)]
                dr = math.atan2(f.z, f.x)
                nach = r * sg
                G = lambda u, w: q + f * u + nach * w
                for reihe in range(2):
                    c = G(0, -1.3 + reihe * 2.6)
                    t.klotz(c.x, c.z, 6.6, 1.35, 0, 0.9 + reihe * 1.4, 'Eierkarton', r=0.5, fo=0.35, n=1, m=1, dreh=dr)
                    for k in range(5):
                        e = G(-5.2 + k * 2.6, -1.3 + reihe * 2.6)
                        t.dreh(e.x, e.z, [(0.95, 0.85 + reihe * 1.4), (1.2, 1.4 + reihe * 1.4), (0.8, 1.0 + reihe * 1.4)], 'Eierkarton', segs=8)
                for g in range(2):
                    c = G(0, 0)
                    pu = Teil('publikum%d_%d' % (n + 1, g + 1), ursprung=(c.x, 1.5, c.z), leben=[dict(art='schweb', hub=0.07, periode=1.3 + g * 0.3, phase=g * 0.5), dict(art='nah', radius=24, tut='huepf', hub=1.3 + 0.5 * g, dauer=1.0 + 0.35 * g)])
                    for reihe in range(2):
                        for k in range(5):
                            if (k + reihe) % 2 != g:
                                continue
                            e = G(-5.2 + k * 2.6, -1.3 + reihe * 2.6) + V((0, 2.0 + reihe * 1.4, 0))
                            art = (k * 3 + reihe + n) % 4
                            if art == 0:
                                pu.weich(pu.dreh(e.x, e.z, [(0, e.y - 1.0), (0.75, e.y - 0.6), (0.95, e.y), (0.7, e.y + 0.7), (0, e.y + 1.05)], 'Walnuss', segs=14, welle=(0.07, 5)))
                            elif art == 1:
                                pu.kugel(e, 0.95, 'Radieschen', segs=12, ringe=8)
                                for j in range(3):
                                    blatt(pu, e + V((0, 0.8, 0)), (math.cos(j * 2.1) * 0.5, 1, math.sin(j * 2.1) * 0.5), 1.5, 0.4, 'BlattHell', 'Lauch', n=3)
                            elif art == 2:
                                pu.dreh(e.x, e.z, [(0, e.y - 0.95), (0.8, e.y - 0.5), (0.95, e.y), (0.9, e.y + 0.25), (0.55, e.y + 0.85), (0, e.y + 1.1)], 'Haselnuss', segs=12, mats=['Kartoffel', 'Kartoffel', 'Haselnuss', 'Haselnuss', 'Haselnuss'])
                            else:
                                pu.kugel(e, 0.98, 'Tomate', segs=12, ringe=8, skala=(1, 0.95, 1))
                                for j in range(5):
                                    blatt(pu, e + V((0, 0.9, 0)), (math.cos(j * 1.26), 0.1, math.sin(j * 1.26)), 0.65, 0.12, 'Stiel', n=2, falz=0)
                            if k % 2 == 0 and reihe:     # ein Papierfähnchen in der Menge
                                faehnchen(pu, e.x + nach.x * 0.9, e.z + nach.z * 0.9, ('Wimpel1', 'Wimpel3', 'Wimpel2')[(k + n) % 3], 3.4, dr, y=e.y - 0.6, sockel=False)
                n += 1
                break
            if n >= 3 or (getattr(z, 'trib', None) and n and s['id'] != z.strecken[0]['id'] and i == boden[-1]):
                break
        if n >= 3:
            return


def deko_streckenrand(z, t, rnd):
    """Kleine Szenen neben den Bodenstrecken: Fähnchen, Korkenkegel, Murmeln, Blumen im Fingerhut, Bonbons, Knöpfe."""
    d = Teil('deko_strecke')
    arten = ['fahne', 'kork', 'murmeln', 'blume', 'bonbon', 'knoepfe', 'nudeln', 'pilz']
    farben = ('Wimpel1', 'Wimpel2', 'Wimpel3', 'Wimpel4', 'Tulpe3')
    k = lebend = 0
    for s in z.strecken:
        P, weg = s['pk'], 99.0
        for i, p in enumerate(P):
            b = P[(i + 1) % len(P)]
            weg += math.hypot(b[0] - p[0], b[1] - p[1])
            if p[2] > 0.5 or weg < 41:
                continue
            l = math.hypot(b[0] - p[0], b[1] - p[1]) or 1
            r = V((-(b[1] - p[1]) / l, 0, (b[0] - p[0]) / l))
            art = arten[k % len(arten)]
            gr = {'fahne': 1.4, 'kork': 3.0, 'murmeln': 2.2, 'blume': 1.8, 'bonbon': 2.0, 'knoepfe': 1.8, 'nudeln': 2.2, 'pilz': 1.8}[art]
            for sg in ((1, -1) if k % 2 else (-1, 1)):
                q = V((p[0], 0, p[1])) + r * sg * (s['breite'] / 2 + 2.6 + gr)
                if not (gr + 1.5 < q.x < z.B - gr - 1.5 and gr + 1.5 < q.z < z.T - gr - 1.5) or not z.frei(q.x, q.z, 0, 6, r=gr) or not z.frei_moebel(q.x, q.z, gr) or any(math.hypot(q.x - kx, q.z - kz) < gr + kr for kx, kz, kr in z.kram):
                    continue
                z.kram.append((q.x, q.z, gr + 0.5))
                f, fa = V((-r.z, 0, r.x)), farben[k % 5]
                x, zz, dr = q.x, q.z, math.atan2(f.z, f.x)
                nah = lambda tut, **kw: dict(art='nah', radius=17, hoehe=12, tut=tut, **kw)
                if art == 'fahne':
                    if lebend < 4:
                        lebend += 1
                        g = Teil('fahne%d' % lebend, ursprung=(x, 0, zz), leben=[dict(art='pendel', achse=(1, 0, 0.4), winkel=2, periode=2.4, phase=k * 0.13), nah('wackel', achse=(f.x, 0, f.z), winkel=13, dauer=1.8, takt=2.2)])
                    else:
                        g = d
                    faehnchen(g, x, zz, fa, 6.0, dr)
                elif art == 'kork':
                    for u in (-1.9, 0, 1.9):
                        e = q + f * u
                        kork(d, e.x, e.z, 0, 0.72, 2.0, fa if u else 'Glasur')
                elif art == 'murmeln':
                    for j, (u, w, rr) in enumerate(((0, 0, 1.05), (1.7, 0.4, 0.7), (-1.2, 1.1, 0.6), (0.6, -1.5, 0.5))):
                        e = q + f * u + r * w
                        d.kugel((e.x, rr, e.z), rr, 'Murmel%d' % (1 + (j + k) % 4), segs=14, ringe=9)
                elif art == 'blume':
                    d.dreh(x, zz, [(0, 0), (0.85, 0), (1.05, 1.5), (1.15, 1.6), (0.9, 1.6), (0, 1.3)], 'Messing' if k % 3 else 'Chrom', segs=14)
                    for j in range(3):
                        a = j * 2.1
                        top = V((x + math.cos(a) * 1.0, 3.6 + 0.5 * j, zz + math.sin(a) * 1.0))
                        d.rohr([(x, 1.3, zz), (x + math.cos(a) * 0.3, 2.6, zz + math.sin(a) * 0.3), top], 0.09, 'Stiel', n=4, deckel=False)
                        bluete(d, top, 1.05, ('BluetenWeiss', 'Tulpe3', 'Tulpe2')[(j + k) % 3], n=6)
                        blatt(d, (x, 1.5, zz), (math.cos(a + 0.8), 0.8, math.sin(a + 0.8)), 1.6, 0.35, 'Blatt', 'BlattHell', n=3)
                elif art == 'bonbon':
                    for j, u in enumerate((-1.1, 1.2)):
                        e = q + f * u + r * (0.5 if j else -0.4)
                        d.kugel((e.x, 0.7, e.z), 0.72, ('Tulpe1', 'Murmel1', 'Zitrone')[(j + k) % 3], segs=12, ringe=7)
                        for w in (-1, 1):
                            d.dreh(0, 0, [(0.12, 0), (0.62, 0.75), (0, 0.4)], 'Glasur', segs=8, achse=((e.x + r.x * w * 0.62, 0.72, e.z + r.z * w * 0.62), r * w))
                elif art == 'knoepfe':
                    for j, (u, w) in enumerate(((0, 0), (1.5, 0.5), (-0.4, 1.3))):
                        e, y = q + f * u + r * w * (1 if j else 0), 0.02
                        d.dreh(e.x, e.z, [(0, y), (0.95, y), (1.05, y + 0.18), (0.9, y + 0.34), (0.65, y + 0.22), (0, y + 0.22)], farben[(j + k) % 5], segs=16)
                        for a in range(4):
                            d.dreh(e.x + math.cos(a * PI / 2) * 0.25, e.z + math.sin(a * PI / 2) * 0.25, [(0.1, y + 0.26), (0, y + 0.265)], 'Kunststoff', segs=6)
                elif art == 'nudeln':
                    for j in range(7):
                        a, e = j * 2.4, q + f * math.cos(j * 2.4) * 0.5 * math.sqrt(j) + r * math.sin(j * 2.4) * 0.5 * math.sqrt(j)
                        c = V((math.cos(a * 1.7), 0, math.sin(a * 1.7)))
                        d.dreh(0, 0, [(0.32, 0), (0.36, 1.5), (0.24, 1.5), (0.2, 0)], 'Butter' if j % 3 else 'Karotte', segs=8, achse=((e.x, 0.36 + (0.5 if j == 0 else 0), e.z), c))
                else:
                    for j, (u, w, g) in enumerate(((0, 0, 1.0), (1.3, 0.3, 0.7), (-1.0, 0.8, 0.55))):
                        e = q + f * u + r * w
                        d.dreh(e.x, e.z, [(0, 0), (0.45 * g, 0), (0.35 * g, 1.3 * g), (0, 1.3 * g)], 'Pilz', segs=8)
                        d.dreh(e.x, e.z, [(0.3 * g, 1.2 * g), (1.1 * g, 1.2 * g), (0.95 * g, 1.8 * g), (0.45 * g, 2.2 * g), (0, 2.3 * g)], 'Pilzhut', segs=14)
                k += 1
                weg = 0
                break


def apfel(t, x, zz, y, s=1.0, mat='Apfel'):
    """Apfel mit Kuhle oben und unten, Stiel und Blatt."""
    prof = [(0, 0.25), (0.8, 0.02), (1.5, 0.3), (1.95, 1.1), (2.0, 1.9), (1.75, 2.8), (1.1, 3.4), (0.45, 3.3), (0, 3.0)]
    vs = t.dreh(x, zz, [(r * s, y + h * s) for r, h in prof], mat, segs=28)
    t.weich(vs)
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


MAT.update({
    'Dose':   dict(f='#d6d9dc', r=0.25, m=1.0),
    'Etik1':  dict(f='#d9534f', r=0.5), 'Etik2': dict(f='#f0c45a', r=0.5), 'Etik3': dict(f='#5b8fc5', r=0.5),
    'Etik4':  dict(f='#6aa85a', r=0.5), 'Etik5': dict(f='#f3eadb', r=0.5),
})


_stuetze_schlicht = stuetze_form


def stuetze_form(t, z, s, k, st):
    """Schlichte Stützen, nur jedes dritte Paar ist ein Stapel Konservendosen: sonst erschlagen die Dosen den Raum."""
    x, zz, unten, oben, kx, kz = st
    hh = oben - unten
    if (k // 2) % 3 or hh < 9 or math.hypot(kx - x, kz - zz) > 0.1:
        return _stuetze_schlicht(t, z, s, k, st)
    rnd = random.Random('%s%d' % (s['id'], k))
    n = max(1, round(hh / 3.8))
    dh = hh / n
    r = 1.4
    vorher = 0
    for i in range(n):
        y0, y1 = unten + i * dh, unten + (i + 1) * dh
        e = rnd.choice([q for q in range(1, 6) if q != vorher])
        vorher = e
        t.dreh(x, zz, [(0, y0), (r - 0.15, y0), (r, y0 + 0.2), (r, y0 + 0.45), (r - 0.06, y0 + 0.6), (r - 0.06, y1 - 0.6),
                       (r, y1 - 0.45), (r, y1 - 0.2), (r - 0.15, y1), (0, y1)], 'Dose', segs=18,
               mats=['Dose'] * 4 + ['Etik%d' % e] + ['Dose'] * 4, phase=i)


# ================================================================== Licht: Morgensonne
_buehne_wohnzimmer = buehne


def buehne(z, info):
    co = _buehne_wohnzimmer(z, info)
    wn = bpy.data.objects.get('wand_n')
    if wn:
        weg = {i for i, m in enumerate(wn.data.materials) if m and m.name.startswith('Aussen')}
        bm = bmesh.new(); bm.from_mesh(wn.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in weg], context='FACES')
        bm.to_mesh(wn.data); bm.free()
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
