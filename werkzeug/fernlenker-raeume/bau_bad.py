# -*- coding: utf-8 -*-
"""
Fernlenker 3.0 – Badezimmer. Wird von raum.py in dessen Namensraum ausgeführt (siehe main()).

Ergänzt MAT, hängt eigene Bau-Funktionen vorn in BAUPLAN ein und ersetzt huelle, wanddeko, kleinkram,
auto_kamera, buehne und ansichten durch Bad-Fassungen. Alles Maßgebliche kommt zur Laufzeit aus den Daten
(Möbel, Strecken); fest stehen nur Gestaltungsmaße (Fliesenhöhe, Größe einer Zahnbürste …).

Stimmung: Familienbad am Morgen, weiches Licht durchs Milchglasfenster über der Wanne, Fliesen mit
Wasserperlen, beschlagener Spiegel, Schaumberge, frisch und hell, aber warm.
"""

# ================================================================== Materialien
MAT.update({
    'BodenFliese':  dict(f='#e9d3b4', r=0.35, k=0.35, mu='fliese', f2='#cdb393', fb=15, fh=15, ver=0.0, fu=0.35),
    'FlieseWand':   dict(f='#9fd6cc', r=0.22, k=0.6, mu='fliese', f2='#f4efe4', fb=9.6, fh=4.8, ver=0.5, fu=0.22),
    'FlieseRand':   dict(f='#f6f0e4', r=0.25, k=0.55, mu='fliese', f2='#d8cbb4', fb=5, fh=5, ver=0.0, fu=0.2),
    'FlieseAkzent': dict(f='#f0a46a', r=0.25, k=0.6),
    'Duschstein':   dict(f='#a9a9a2', r=0.3, k=0.4, mu='fliese', f2='#7f8079', fb=4, fh=4, ver=0.0, fu=0.18),
    'WandBad':      dict(f='#f8e9cf', r=0.85),
    'DeckeBad':     dict(f='#fbf3e6', r=0.95),
    'Email':        dict(f='#fbf8f2', r=0.1, k=0.7),
    'Keramik2':     dict(f='#fbfaf6', r=0.12, k=0.8),
    'Chrom':        dict(f='#dfe3e8', r=0.1, m=1.0),
    'Milchglas':    dict(f='#fbf6ec', r=0.6, e=('#fff1da', 2.6), schattenfrei=True),
    'Spiegel':      dict(f='#e9eef0', r=0.05, m=1.0, mu='beschlag'),
    'Wasser':       dict(f='#b6e6e2', r=0.04, k=1.0, a=0.6, tr=0.3, ior=1.33),   # milchiges Badewasser
    'Perle':        dict(f='#ffffff', r=0.02, k=1.0, a=0.4),
    'Pfuetze':      dict(f='#d6ecec', r=0.02, k=1.0, a=0.3),
    'Schaum':       dict(f='#fffaf2', r=0.45, s=0.3, sss=0.35, mu='schaum'),
    'Frottee1':     dict(f='#f08a6a', r=0.95, s=1.0, mu='frottee'),     # Koralle
    'Frottee2':     dict(f='#f3c057', r=0.95, s=1.0, mu='frottee'),     # Senfgelb
    'Frottee3':     dict(f='#5fb3ad', r=0.95, s=1.0, mu='frottee'),     # Petrol
    'Frottee4':     dict(f='#f6efe4', r=0.95, s=1.0, mu='frottee'),     # Naturweiß
    'Matte':        dict(f='#9ccbea', r=1.0, s=1.0, mu='flausch', f2='#8dbfe0'),
    'Weide2':       dict(f='#d4a86a', r=0.75, mu='geflecht', f2='#a27443'),
    'HolzBad':      dict(f='#d6a46c', r=0.45, k=0.35, mu='holz', f2='#b07c48'),
    'Teak':         dict(f='#c98d55', r=0.4, k=0.45),
    'Boot':         dict(f='#e2503f', r=0.3, k=0.7),
    'BootWeiss':    dict(f='#fbf6ea', r=0.3, k=0.6),
    'Segel':        dict(f='#f7d56b', r=0.7, s=0.4, d=True),
    'Flasche1':     dict(f='#f39a7b', r=0.25, k=0.8),
    'Flasche2':     dict(f='#8fd3b6', r=0.25, k=0.8),
    'Flasche3':     dict(f='#b9a3e3', r=0.25, k=0.8),
    'Flasche4':     dict(f='#fbe3a0', r=0.25, k=0.8),
    'Seife':        dict(f='#f4a6b8', r=0.35, k=0.5, sss=0.3),
    'Schwamm':      dict(f='#f6cf4f', r=0.95, mu='schwamm'),
    'Bade1':        dict(f='#f7b7c6', r=0.85), 'Bade2': dict(f='#a8dcd1', r=0.85),
    'Bade3':        dict(f='#f9e29a', r=0.85), 'Bade4': dict(f='#c9b6ec', r=0.85),
    'Zahn1':        dict(f='#4fa3e0', r=0.3, k=0.6), 'Zahn2': dict(f='#f26d6d', r=0.3, k=0.6),
    'Zahn3':        dict(f='#7ccf6b', r=0.3, k=0.6),
    'Borste':       dict(f='#fbfbf8', r=0.6),
    'Lichtleiste':  dict(f='#fff6e6', r=0.5, e=('#ffe6c2', 4.0)),
    'Kerze':        dict(f='#fbf1df', r=0.6, sss=0.4),
    'Flamme':       dict(f='#ffd27a', r=0.5, e=('#ffb347', 25.0)),
    'Muschel':      dict(f='#f6d9c4', r=0.35, k=0.5),
    'Spielzeug1':   dict(f='#ef5b4c', r=0.3, k=0.6), 'Spielzeug2': dict(f='#f6c445', r=0.3, k=0.6),
    'Spielzeug3':   dict(f='#3e9fd6', r=0.3, k=0.6), 'Spielzeug4': dict(f='#58b768', r=0.3, k=0.6),
    'Gummi':        dict(f='#4d8fd6', r=0.6),
    'Papierrolle':  dict(f='#fbf9f4', r=0.9),
    'Pappe':        dict(f='#c9a173', r=0.9),
    'Kies':         dict(f='#f3e6f4', r=0.9),   # Strecken-Vorschau: Badesalz/Schaumpolster
})

_material_alt = material


def material(name):
    """Wie raum.material, dazu Durchlässigkeit (tr), Brechzahl (ior) und Unterflächenstreuung (sss).
    Wasser/Perlen: im Render durchsichtig (Transmission), im Export halbdurchsichtig (Alpha)."""
    neu = bpy.data.materials.get(name) is None
    m = _material_alt(name)
    if not neu:
        return m
    sp = MAT[name]
    b = m.node_tree.nodes['Principled BSDF']
    nt = m.node_tree
    if sp.get('ior'):
        b.inputs['IOR'].default_value = sp['ior']
    if sp.get('tr'):
        # Render: Transmission 1, Alpha 1 (über verbundene Werte); Export: Verbindungen gelöst → Alpha a, keine Transmission
        b.inputs['Transmission Weight'].default_value = 0.0
        w1 = nt.nodes.new('ShaderNodeValue'); w1.outputs[0].default_value = sp['tr']
        nt.links.new(w1.outputs[0], b.inputs['Transmission Weight'])
        MUSTER_LINKS.append((m, w1.outputs[0], 'Transmission Weight'))
        w2 = nt.nodes.new('ShaderNodeValue'); w2.outputs[0].default_value = 1.0
        nt.links.new(w2.outputs[0], b.inputs['Alpha'])
        MUSTER_LINKS.append((m, w2.outputs[0], 'Alpha'))
    if sp.get('schattenfrei'):
        # Render: für Schattenstrahlen durchsichtig (Sonne scheint durchs Milchglas); Export: nur Principled
        aus = nt.nodes['Material Output']
        lp = nt.nodes.new('ShaderNodeLightPath')
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        mx = nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0])
        nt.links.new(b.outputs[0], mx.inputs[1])
        nt.links.new(tr.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], aus.inputs['Surface'])
        SCHATTENFREI.append((m, b, mx, aus))
    if sp.get('sss'):
        b.inputs['Subsurface Weight'].default_value = sp['sss']
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.8, 0.6)
        b.inputs['Subsurface Scale'].default_value = 0.4
    return m


SCHATTENFREI = []
_exportiere_alt = exportiere


def exportiere(wurzel, pfad):
    """Wie raum.exportiere; Materialien mit Schatten-Weiche hängen für den Export direkt am Principled BSDF."""
    for m, b, mx, aus in SCHATTENFREI:
        m.node_tree.links.new(b.outputs[0], aus.inputs['Surface'])
    _exportiere_alt(wurzel, pfad)
    for m, b, mx, aus in SCHATTENFREI:
        m.node_tree.links.new(mx.outputs[0], aus.inputs['Surface'])


_muster_alt = muster
SPIEGEL = {}   # Mitte und Größe des Spiegels (für den Wisch-Fleck im Beschlag), wird in wanddeko gesetzt


def muster(m, b, sp):
    art = sp['mu']
    if art not in ('fliese', 'frottee', 'flausch', 'beschlag', 'schwamm', 'schaum'):
        return _muster_alt(m, b, sp)
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    c1, c2 = (*srgb(sp['f']), 1), (*srgb(sp.get('f2', sp['f'])), 1)
    tc = N.new('ShaderNodeTexCoord')
    aus = None
    if art == 'fliese':
        # Fliesen aus Ziegel-Texturen, dreiseitig projiziert (Boden, Nord/Süd-, Ost/West-Flächen)
        geo = N.new('ShaderNodeNewGeometry')
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        def ebene(a, bb):
            c = N.new('ShaderNodeCombineXYZ')
            L.new(sep.outputs[a], c.inputs[0]); L.new(sep.outputs[bb], c.inputs[1])
            return c.outputs[0]
        hell = tuple(min(1.0, x * 1.06) for x in c1[:3]) + (1,)
        def ziegel(vec):
            br = N.new('ShaderNodeTexBrick')
            br.offset = sp.get('ver', 0.5)
            br.offset_frequency = 2
            L.new(vec, br.inputs['Vector'])
            br.inputs['Scale'].default_value = 1.0
            br.inputs['Brick Width'].default_value = sp.get('fb', 10)
            br.inputs['Row Height'].default_value = sp.get('fh', 5)
            br.inputs['Mortar Size'].default_value = sp.get('fu', 0.25)
            br.inputs['Mortar Smooth'].default_value = 0.35
            br.inputs['Bias'].default_value = 0.0
            br.inputs['Color1'].default_value = c1
            br.inputs['Color2'].default_value = hell
            br.inputs['Mortar'].default_value = c2
            return br
        bxy, bxz, byz = ziegel(ebene('X', 'Y')), ziegel(ebene('X', 'Z')), ziegel(ebene('Y', 'Z'))
        sn = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sn.inputs[0])
        def betrag(o):
            a = N.new('ShaderNodeMath'); a.operation = 'ABSOLUTE'; L.new(sn.outputs[o], a.inputs[0]); return a.outputs[0]
        ax, ay, az = betrag('X'), betrag('Y'), betrag('Z')
        g1 = N.new('ShaderNodeMath'); g1.operation = 'GREATER_THAN'; L.new(ax, g1.inputs[0]); L.new(ay, g1.inputs[1])
        mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L.new(ax, mx.inputs[0]); L.new(ay, mx.inputs[1])
        g2 = N.new('ShaderNodeMath'); g2.operation = 'GREATER_THAN'; L.new(az, g2.inputs[0]); L.new(mx.outputs[0], g2.inputs[1])
        def mische(a, bb, f, typ='RGBA'):
            mm = N.new('ShaderNodeMix'); mm.data_type = typ
            L.new(f, mm.inputs['Factor'])
            L.new(a, mm.inputs['A' if typ == 'RGBA' else 2]); L.new(bb, mm.inputs['B' if typ == 'RGBA' else 3])
            return mm.outputs['Result' if typ == 'RGBA' else 0]
        senk = mische(bxz.outputs['Color'], byz.outputs['Color'], g1.outputs[0])
        aus = mische(senk, bxy.outputs['Color'], g2.outputs[0])
        fs = mische(bxz.outputs['Factor'], byz.outputs['Factor'], g1.outputs[0], 'FLOAT')
        fa = mische(fs, bxy.outputs['Factor'], g2.outputs[0], 'FLOAT')
        inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
        L.new(fa, inv.inputs[1])
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.35; bu.inputs['Distance'].default_value = 0.12
        L.new(inv.outputs[0], bu.inputs['Height'])
        L.new(bu.outputs['Normal'], b.inputs['Normal'])
        MUSTER_LINKS.append((m, bu.outputs['Normal'], 'Normal'))
        # Fugen matter als die glasierten Fliesen
        rr = N.new('ShaderNodeMapRange')
        L.new(fa, rr.inputs['Value'])
        rr.inputs['To Min'].default_value = sp.get('r', 0.3)
        rr.inputs['To Max'].default_value = 0.85
        L.new(rr.outputs['Result'], b.inputs['Roughness'])
        MUSTER_LINKS.append((m, rr.outputs['Result'], 'Roughness'))
    elif art in ('frottee', 'flausch', 'schwamm'):
        ns = N.new('ShaderNodeTexNoise')
        ns.inputs['Scale'].default_value = {'frottee': 5.0, 'flausch': 3.0, 'schwamm': 2.2}[art]
        ns.inputs['Detail'].default_value = 12.0
        ns.inputs['Roughness'].default_value = 0.7
        L.new(tc.outputs['Object'], ns.inputs['Vector'])
        if art == 'schwamm':
            vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 3.5
            L.new(tc.outputs['Object'], vo.inputs['Vector'])
            hoehe = vo.outputs['Distance']
        else:
            hoehe = ns.outputs['Fac']
        bu = N.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value = {'frottee': 0.55, 'flausch': 0.8, 'schwamm': 0.9}[art]
        bu.inputs['Distance'].default_value = 0.15
        L.new(hoehe, bu.inputs['Height'])
        L.new(bu.outputs['Normal'], b.inputs['Normal'])
        MUSTER_LINKS.append((m, bu.outputs['Normal'], 'Normal'))
        # etwas Farbschwankung (Flor), bei der Matte nasse, dunklere Flecken
        dunkel = tuple(x * 0.82 for x in c1[:3]) + (1,)
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        if art == 'flausch':
            ns2 = N.new('ShaderNodeTexNoise'); ns2.inputs['Scale'].default_value = 0.12; ns2.inputs['Detail'].default_value = 3
            L.new(tc.outputs['Object'], ns2.inputs['Vector'])
            rp = N.new('ShaderNodeMapRange'); rp.inputs['From Min'].default_value = 0.5; rp.inputs['From Max'].default_value = 0.7
            L.new(ns2.outputs['Fac'], rp.inputs['Value'])
            L.new(rp.outputs['Result'], mix.inputs['Factor'])
            mix.inputs['A'].default_value = c1
            mix.inputs['B'].default_value = c2
        else:
            L.new(ns.outputs['Fac'], mix.inputs['Factor'])
            mix.inputs['A'].default_value = dunkel
            mix.inputs['B'].default_value = c1
        aus = mix.outputs['Result']
    elif art == 'schaum':
        # Bläschen: Voronoi-Zellen als kleine Kuppeln, in zwei Größen
        bu_alt = None
        for sk, st in ((1.3, 0.45), (4.0, 0.25)):
            vo = N.new('ShaderNodeTexVoronoi'); vo.feature = 'F1'; vo.inputs['Scale'].default_value = sk
            vo.inputs['Randomness'].default_value = 0.9
            L.new(tc.outputs['Object'], vo.inputs['Vector'])
            rp = N.new('ShaderNodeMath'); rp.operation = 'POWER'; rp.inputs[1].default_value = 0.5
            L.new(vo.outputs['Distance'], rp.inputs[0])
            inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
            L.new(rp.outputs[0], inv.inputs[1])
            bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = st; bu.inputs['Distance'].default_value = 0.2
            L.new(inv.outputs[0], bu.inputs['Height'])
            if bu_alt is not None:
                L.new(bu_alt.outputs['Normal'], bu.inputs['Normal'])
            bu_alt = bu
        L.new(bu_alt.outputs['Normal'], b.inputs['Normal'])
        MUSTER_LINKS.append((m, bu_alt.outputs['Normal'], 'Normal'))
    elif art == 'beschlag':
        # Beschlagener Spiegel: matter, heller Schleier; ein gewischter, klarer Fleck in der Mitte
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        mz, my, rad = SPIEGEL.get('mitte_blender', (0.0, 0.0)) + (SPIEGEL.get('radius', 10.0),)
        dy = N.new('ShaderNodeMath'); dy.operation = 'SUBTRACT'; L.new(sep.outputs['Y'], dy.inputs[0]); dy.inputs[1].default_value = mz
        dz = N.new('ShaderNodeMath'); dz.operation = 'SUBTRACT'; L.new(sep.outputs['Z'], dz.inputs[0]); dz.inputs[1].default_value = my
        sq = N.new('ShaderNodeVectorMath'); sq.operation = 'LENGTH'
        cb = N.new('ShaderNodeCombineXYZ'); L.new(dy.outputs[0], cb.inputs[0])
        sk = N.new('ShaderNodeMath'); sk.operation = 'MULTIPLY'; sk.inputs[1].default_value = 1.35
        L.new(dz.outputs[0], sk.inputs[0]); L.new(sk.outputs[0], cb.inputs[1])
        L.new(cb.outputs[0], sq.inputs[0])
        ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 0.25; ns.inputs['Detail'].default_value = 4
        L.new(tc.outputs['Object'], ns.inputs['Vector'])
        wob = N.new('ShaderNodeMath'); wob.operation = 'MULTIPLY_ADD'
        L.new(ns.outputs['Fac'], wob.inputs[0]); wob.inputs[1].default_value = rad * 0.3; L.new(sq.outputs['Value'], wob.inputs[2])
        rp = N.new('ShaderNodeMapRange')
        L.new(wob.outputs[0], rp.inputs['Value'])
        rp.inputs['From Min'].default_value = rad * 0.98
        rp.inputs['From Max'].default_value = rad * 1.1
        # Beschlag: feines Rauschen in der Rauheit
        ns2 = N.new('ShaderNodeTexNoise'); ns2.inputs['Scale'].default_value = 0.08; ns2.inputs['Detail'].default_value = 2
        L.new(tc.outputs['Object'], ns2.inputs['Vector'])
        rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.24; rr.inputs['To Max'].default_value = 0.32
        L.new(ns2.outputs['Fac'], rr.inputs['Value'])
        mr = N.new('ShaderNodeMix'); mr.data_type = 'FLOAT'
        L.new(rp.outputs['Result'], mr.inputs['Factor'])
        mr.inputs[2].default_value = 0.03
        L.new(rr.outputs['Result'], mr.inputs[3])
        L.new(mr.outputs[0], b.inputs['Roughness'])
        MUSTER_LINKS.append((m, mr.outputs[0], 'Roughness'))
        mc = N.new('ShaderNodeMix'); mc.data_type = 'RGBA'
        L.new(rp.outputs['Result'], mc.inputs['Factor'])
        mc.inputs['A'].default_value = c1
        mc.inputs['B'].default_value = (*srgb('#e4ebea'), 1)
        aus = mc.outputs['Result']
        mm = N.new('ShaderNodeMix'); mm.data_type = 'FLOAT'
        L.new(rp.outputs['Result'], mm.inputs['Factor'])
        mm.inputs[2].default_value = 1.0
        mm.inputs[3].default_value = 0.75
        L.new(mm.outputs[0], b.inputs['Metallic'])
        MUSTER_LINKS.append((m, mm.outputs[0], 'Metallic'))
    if aus is not None:
        L.new(aus, b.inputs['Base Color'])
        MUSTER_LINKS.append((m, aus, 'Base Color'))


# ================================================================== Hilfen
def profil_loft(t, cx, cz, hb, ht, profil, mats, n=4, deckel=False, dreh=0.0):
    """Ringe aus abgerundeten Rechtecken (Mitte cx/cz, halbe Breite hb, halbe Tiefe ht).
    profil = [(e, y, r)]: e = Einzug vom Außenrand, y = Höhe, r = Eckradius des Rings.
    mats[i] = Material zwischen Ring i und i+1. Normalen zeigen nach 'außen' im Sinne des Profils
    (Profil im Gegenuhrzeigersinn um das Material: außen hoch, oben nach innen, innen hinunter)."""
    cs, sn = math.cos(dreh), math.sin(dreh)
    ringe = []
    for e, y, r in profil:
        rr = rundrechteck(0, 0, hb - e, ht - e, max(r, 0.03), n)
        ringe.append([t.bm.verts.new(V((cx + px * cs - pz * sn, y, cz + px * sn + pz * cs))) for px, pz in rr])
    k = len(ringe[0])
    for i in range(len(ringe) - 1):
        e0, y0, _ = profil[i]
        e1, y1, _ = profil[i + 1]
        td, ty = -(e1 - e0), y1 - y0          # Tangente im (radial, y)-Raum
        nr, ny = ty, -td                       # nach rechts gedreht = außen
        A, B = ringe[i], ringe[i + 1]
        for j in range(k):
            j1 = (j + 1) % k
            f = t.face([A[j], A[j1], B[j1], B[j]], mats[i])
            f.normal_update()
            c = f.calc_center_median()
            rad = V((c.x - cx, 0, c.z - cz))
            if rad.length > 1e-6:
                rad.normalize()
            soll = rad * nr + V((0, ny, 0))
            if f.normal.dot(soll) < 0:
                f.normal_flip()
    if deckel:
        f = t.face(ringe[-1], mats[-1])
        f.normal_update()
        if f.normal.y < 0:
            f.normal_flip()
    return ringe


def tuch(t, pfad, quer, breite, dicke, mat, welle=0.0, wellen=2.5, phase=0.0, nb=8, saum_welle=None, streifen=()):
    """Stoffbahn mit Dicke entlang pfad (Liste von Punkten), quer = Richtung über die Breite.
    welle: Faltenamplitude, wächst zum Ende des Pfads hin (hängender Saum)."""
    P = [V(p) for p in pfad]
    q = V(quer).normalized()
    n = len(P)
    oben, unten = [], []
    for i, p in enumerate(P):
        tg = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        nn = tg.cross(q)
        if nn.length < 1e-6:
            nn = V((0, 1, 0))
        nn.normalize()
        s_i = i / (n - 1)
        amp = welle * (saum_welle(s_i) if saum_welle else s_i ** 1.5)
        ro, ru = [], []
        for k in range(nb + 1):
            s = k / nb - 0.5
            c = p + q * (s * breite) + nn * (amp * math.sin(s * wellen * 2 * PI + phase))
            ro.append(t.bm.verts.new(c + nn * dicke / 2))
            ru.append(t.bm.verts.new(c - nn * dicke / 2))
        oben.append(ro)
        unten.append(ru)
    fs = []
    def mat_bei(k):
        sc = (k + 0.5) / nb - 0.5
        for s0, s1, mt in streifen:
            if s0 <= sc <= s1:
                return mt
        return mat
    for i in range(n - 1):
        for k in range(nb):
            fs.append(t.face([oben[i][k], oben[i][k + 1], oben[i + 1][k + 1], oben[i + 1][k]], mat_bei(k)))
            fs.append(t.face([unten[i][k], unten[i + 1][k], unten[i + 1][k + 1], unten[i][k + 1]], mat_bei(k)))
        for k in (0, nb):
            fs.append(t.face([oben[i][k], oben[i + 1][k], unten[i + 1][k], unten[i][k]], mat))
    for i in (0, n - 1):
        for k in range(nb):
            fs.append(t.face([oben[i][k], unten[i][k], unten[i][k + 1], oben[i][k + 1]], mat))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)


def flasche(t, cx, cz, y0, h, r, mat, deckel='Weiss', art=0, segs=16):
    """Shampoo-/Duschgelflasche ohne Schrift: weicher Körper, Schulter, Verschluss."""
    if art == 0:     # hohe, runde Flasche mit Klappdeckel
        prof = [(0, y0), (r * 0.85, y0), (r, y0 + 0.4), (r, y0 + h * 0.72), (r * 0.8, y0 + h * 0.86), (r * 0.45, y0 + h * 0.92), (0, y0 + h * 0.92)]
        t.dreh(cx, cz, prof, mat, segs=segs)
        t.dreh(cx, cz, [(0, y0 + h * 0.9), (r * 0.48, y0 + h * 0.9), (r * 0.5, y0 + h * 0.97), (r * 0.4, y0 + h), (0, y0 + h)], deckel, segs=segs)
    elif art == 1:   # Kopfstand-Tube (Deckel unten)
        t.dreh(cx, cz, [(0, y0), (r * 0.55, y0), (r * 0.6, y0 + h * 0.12), (0, y0 + h * 0.12)], deckel, segs=segs)
        t.dreh(cx, cz, [(0, y0 + h * 0.11), (r * 0.6, y0 + h * 0.11), (r * 0.95, y0 + h * 0.3), (r, y0 + h * 0.75), (r * 0.7, y0 + h * 0.97),
                        (0, y0 + h)], mat, segs=segs)
    else:            # Pumpspender
        t.dreh(cx, cz, [(0, y0), (r * 0.9, y0), (r, y0 + 0.5), (r, y0 + h * 0.7), (r * 0.6, y0 + h * 0.8), (r * 0.3, y0 + h * 0.8), (0, y0 + h * 0.8)], mat, segs=segs)
        t.zylinder((cx, y0 + h * 0.78, cz), (cx, y0 + h * 0.95, cz), r * 0.18, 'Chrom', segs=8)
        t.klotz(cx + r * 0.25, cz, r * 0.5, r * 0.22, y0 + h * 0.93, y0 + h, 'Chrom', r=0.15, fo=0.1, n=1, m=1)


def kugeln_haufen(t, z, cx, cz, y0, groesse, rnd, mat='Schaum', n=None, grenze=None, hoch=1.0):
    """Schaumberg aus weichen Bläschen, in Lagen: unten breit mit großen Blasen, nach oben kleiner und spitzer.
    grenze(x, z, r) -> bool begrenzt den Platz."""
    lagen = [(0.72, 0.42, 7, 0.0), (0.42, 0.36, 5, 0.42), (0.18, 0.3, 3, 0.78), (0.0, 0.26, 1, 1.08)]
    gesetzt = 0
    for ring, rr, anz, hy in lagen:
        if hoch < 0.7 and hy > 0.8:
            continue
        ph = rnd.uniform(0, 2 * PI)
        for k in range(anz):
            a = ph + 2 * PI * k / anz + rnd.uniform(-0.3, 0.3)
            d = groesse * ring * rnd.uniform(0.8, 1.1)
            r = groesse * rr * rnd.uniform(0.8, 1.15)
            x, zz = cx + math.cos(a) * d, cz + math.sin(a) * d
            y = y0 + groesse * hy * hoch + r * 0.15 + rnd.uniform(-0.1, 0.2) * r
            if grenze and not grenze(x, zz, r):
                continue
            if not z.frei(x, zz, y - r, y + r, r=r):
                continue
            blase(t, (x, y, zz), r, mat, segs=10 if r > 2 else 8, unten=-0.6 if hy > 0 else -0.2)
            gesetzt += 1
    return gesetzt


def schaumwolke(t, z, cx, cz, y0, R, H, rnd, segs=18, ringe=8, mat='Schaum'):
    """Weicher Schaumberg wie eine Haufenwolke: Halbkugel mit aufgesetzten Beulen, Unterseite im Wasser.
    Prüft vorher, ob dort keine Strecke ist; gibt True zurück, wenn gebaut."""
    if not z.frei(cx, cz, y0, y0 + H * 1.35, r=R * 1.3):
        return False
    beulen = []
    for i in range(11):
        a = 2 * PI * i / 11 + rnd.uniform(-0.25, 0.25)
        el = rnd.uniform(0.15, 1.1)
        d = V((math.cos(a) * math.cos(el), math.sin(el), math.sin(a) * math.cos(el)))
        beulen.append((d, rnd.uniform(0.2, 0.4), rnd.uniform(0.26, 0.38)))
    for i in range(22):
        a = rnd.uniform(0, 2 * PI)
        el = rnd.uniform(-0.1, 1.45)
        d = V((math.cos(a) * math.cos(el), math.sin(el), math.sin(a) * math.cos(el)))
        beulen.append((d, rnd.uniform(0.04, 0.09), rnd.uniform(0.09, 0.14)))
    beulen.append((V((0, 1, 0)), 0.08, 0.3))
    def radius(d):
        f = 1.0
        for dl, st, w in beulen:
            f += st * math.exp(-(1 - d.dot(dl)) / (w * w))
        return f
    unten = -0.35
    ring_v = []
    for i in range(ringe + 1):
        el = math.asin(unten) + (PI / 2 - math.asin(unten)) * i / ringe
        if i == ringe:
            d = V((0, 1, 0))
            f = radius(d)
            ring_v.append([t.bm.verts.new(V((cx, y0 + H * f, cz)))])
            continue
        ring = []
        for k in range(segs):
            a = 2 * PI * k / segs
            d = V((math.cos(a) * math.cos(el), math.sin(el), math.sin(a) * math.cos(el)))
            f = radius(d)
            ring.append(t.bm.verts.new(V((cx + d.x * R * f, y0 + d.y * H * f, cz + d.z * R * f))))
        ring_v.append(ring)
    fs = []
    for i in range(ringe):
        A, B = ring_v[i], ring_v[i + 1]
        for k in range(segs):
            k1 = (k + 1) % segs
            if len(B) == 1:
                fs.append(t.face([A[k], A[k1], B[0]], mat))
            else:
                fs.append(t.face([A[k], A[k1], B[k1], B[k]], mat))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    t.weich(fs)
    # Bläschen auf der Oberfläche (gleichmäßig verteilt, ragen gut zur Hälfte heraus): die typische Schaum-Silhouette
    nb = int(12 + R * 2.0)
    for i in range(nb):
        yy = 1 - (i + 0.5) / nb * 1.25                  # Fibonacci-Kugel, obere Hälfte und etwas darunter
        if yy < -0.25:
            break
        rr = math.sqrt(max(0.0, 1 - yy * yy))
        a = i * 2.39996 + rnd.uniform(-0.2, 0.2)
        d = V((math.cos(a) * rr, yy, math.sin(a) * rr))
        f = radius(d)
        r = R * rnd.uniform(0.24, 0.4) * (0.8 + 0.3 * max(0.0, yy))
        q = V((cx + d.x * R * f, y0 + d.y * H * f, cz + d.z * R * f)) - d * r * 0.05
        if q.y - y0 < -r * 0.3 or not z.frei(q.x, q.z, q.y - r, q.y + r, r=r):
            continue
        blase(t, (q.x, q.y - r * 0.1, q.z), r, segs=8 if r > 1.5 else 6, unten=-0.6, stufen=4)
    return True


def blase(t, mitte, r, mat='Schaum', segs=10, unten=-0.45, stufen=5):
    """Schaumbläschen: Kugel ohne die (im Wasser/Schaum versteckte) Unterseite."""
    prof = []
    for i in range(stufen + 1):
        ph = math.asin(unten) + (PI / 2 - math.asin(unten)) * i / stufen
        prof.append((math.cos(ph) * r if i < stufen else 0.0, math.sin(ph) * r * 0.88))
    vs = t.dreh(0, 0, prof, mat, segs=segs, achse=(V(mitte), (0, 1, 0)))
    t.weich(vs)                                     # rund schattieren, trotz weniger Segmente
    return vs


def perlen(t, punkte, mat='Perle'):
    """Wasserperlen: kleine, flache Tropfen; punkte = [(Mitte, Normale, Radius)]."""
    for p, nn, r in punkte:
        nn = V(nn).normalized()
        vs = t.dreh(0, 0, [(1.0, -0.05), (0.75, 0.35), (0, 0.55)], mat, segs=7, achse=((0, 0, 0), (0, 1, 0)))
        rot = V((0, 1, 0)).rotation_difference(nn).to_matrix()
        for v in vs:
            v.co = rot @ (v.co * r) + V(p)


def strecke_oval(z, m):
    for s in z.strecken:
        if s.get('mitte') == m['id']:
            return s
    for s in z.strecken:
        if s.get('art') == 'oval':
            return s
    return None


def abstand_strecke(z, x, zz, y0=-1e9, y1=1e9, nur=None):
    """Kleinster Abstand (xz) eines Punkts zur Mittellinie einer Strecke (optional nur eine id)."""
    d = 1e9
    for s in z.strecken:
        if nur and s['id'] != nur:
            continue
        for px, pz, py in s['pk']:
            if y0 <= py <= y1:
                d = min(d, math.hypot(px - x, pz - zz))
    return d


# ================================================================== Badewanne
def baue_wanne(z, m, t):
    """Eingemauerte Wanne: gefliester Sockel, breiter ebener Rand genau auf h (dort läuft das Oval),
    innen weißes Email, Wasser mit Schaumbergen und ein Spielzeugboot."""
    h = m['h']
    cx, cz = m['x'], m['z']
    hb, ht = m['b'] / 2, m['t'] / 2
    s = strecke_oval(z, m)
    # Einzug der Öffnung: so, dass die innere Bande des Ovals noch ganz auf dem Rand steht
    ein = 0.0
    if s:
        for px, pz, py in s['pk']:
            if abs(px - cx) < hb and abs(pz - cz) < ht:
                ein = max(ein, min(px - (cx - hb), (cx + hb) - px, pz - (cz - ht), (cz + ht) - pz))
        ein += s['breite'] / 2 + 1.9 + 1.6
    else:
        ein = 14
    ein = min(ein, min(hb, ht) - 12)
    # Eckradius der Öffnung: kleinster, der die Bande nicht anschneidet
    r_o = 4.0
    if s:
        for r_try in [4 + 0.5 * k for k in range(30)]:
            ok = True
            for px, pz in rundrechteck(cx, cz, hb - ein, ht - ein, r_try, 6):
                if abstand_strecke(z, px, pz, h - 1, h + 4, s['id']) < s['breite'] / 2 + 1.9 + 0.8:
                    ok = False
                    break
            if ok:
                r_o = r_try
                break
    m['_oeffnung'] = (ein, r_o)
    r_a = 1.2
    tief = 11.0                 # Boden der Wanne über dem Fußboden
    wasser = h - 4.8            # Wasserspiegel
    prof = [(0.9, 0.0, r_a), (0.9, 2.4, r_a), (0.0, 3.0, r_a), (0.0, h - 0.5, r_a), (0.15, h - 0.15, r_a), (0.5, h, r_a),
            (ein - 0.6, h, r_o + 0.6), (ein - 0.15, h - 0.15, r_o + 0.15), (ein, h - 0.6, r_o),
            (ein + 1.0, h - 6, r_o - 0.5), (ein + 2.2, tief + 3.0, max(r_o - 1.2, 2.5)), (ein + 4.0, tief + 0.6, max(r_o - 2.0, 2.0)),
            (ein + 6.0, tief, max(r_o - 3.0, 1.5))]
    mats = ['FlieseAkzent', 'FlieseAkzent', 'FlieseWand', 'FlieseRand', 'FlieseRand', 'FlieseRand', 'FlieseRand', 'FlieseRand',
            'Email', 'Email', 'Email', 'Email']
    profil_loft(t, cx, cz, hb, ht, prof, mats, n=5, deckel=True)
    # Akzentfries (schmale Korallen-Fliesen) knapp unter dem Rand
    profil_loft(t, cx, cz, hb, ht, [(-0.25, h - 4.2, r_a), (-0.25, h - 2.6, r_a)], ['FlieseAkzent'], n=5)
    # Wasser: flache, geschlossene Scheibe, Ränder stecken in der Wannenwand
    t.klotz(cx, cz, hb - ein - 0.4, ht - ein - 0.4, wasser - 1.2, wasser, 'Wasser', r=max(r_o - 0.8, 1.0), n=5)
    oh, ot = hb - ein - 1.5, ht - ein - 1.5     # Innenmaß an der Wasserlinie (Platz für Schaum)
    rnd = random.Random(27)
    def drin(x, zz, r):
        return abs(x - cx) < oh - r * 0.6 and abs(zz - cz) < ot - r * 0.6
    # Spielzeugboot: zwischen den Schaumbergen, leicht schräg
    bx, bz = cx + oh * 0.02, cz + ot * 0.18
    boot(t, bx, bz, wasser, dreh=math.atan2(-(ht - ein), -(hb - ein)) + PI / 2 + 0.25, gr=1.15)
    # Schaumberge an den Rändern und in den Ecken, das Boot bleibt frei
    berge = [(-0.5, -0.32, 12), (0.42, -0.35, 10.5), (-0.05, -0.62, 6), (-0.82, 0.4, 6.5), (0.2, 0.55, 4.5), (-0.38, 0.5, 5.5), (0.88, -0.5, 5)]
    for fx, fz, g in berge:
        x, zz = cx + fx * oh, cz + fz * ot
        R = g * 0.85
        # nicht über die Öffnung hinaus und weg vom Boot
        R = min(R, oh - abs(x - cx) - 0.5, ot - abs(zz - cz) - 0.5, math.hypot(x - bx, zz - bz) - 9)
        if R < 3:
            continue
        schaumwolke(t, z, x, zz, wasser - 0.6, R * 0.68, R * 0.62 + g * 0.1, rnd)
    # einzelne Bläschen auf dem Wasser
    for i in range(24):
        x, zz = cx + rnd.uniform(-oh, oh), cz + rnd.uniform(-ot, ot)
        r = rnd.uniform(0.35, 1.1)
        if drin(x, zz, r) and math.hypot(x - bx, zz - bz) > 9:
            blase(t, (x, wasser + r * 0.1, zz), r, segs=7)
    # Badetuch über dem Tunnel des Ovals: liegt als Bogen über der Fahrbahn, ein Zipfel hängt ins Wasser
    if s and s.get('tunnel'):
        a0, a1 = s['tunnel'][0]
        P = s['pk']
        n = len(P)
        i = int((a0 + a1) / 2 * n) % n
        px, pz, py = P[i]
        qx, qz, _ = P[(i + 1) % n]
        f = V((qx - px, 0, qz - pz)).normalized()
        Rq = V((-f.z, 0, f.x))
        if Rq.dot(V((cx - px, 0, cz - pz))) < 0:
            Rq = -Rq                                   # +q zeigt zur Wannenmitte
        mitte_c = min(px - (cx - hb), (cx + hb) - px, pz - (cz - ht), (cz + ht) - pz)   # Einzug der Mittellinie
        innen = ein - mitte_c                           # Abstand Mittellinie -> Öffnung
        bogen = s['breite'] / 2 + 3.1
        hoch = s['breite'] / 2 + 3.6
        prof = [(innen + 2.2, h - 4.2), (innen + 1.2, h - 1.2), (innen + 0.2, h + 0.35), (bogen + 0.6, h + 0.4)]
        for k in range(1, 12):
            ph = PI * k / 12
            prof.append((bogen * math.cos(ph), h + 0.4 + hoch * math.sin(ph) ** 0.9))
        prof += [(-bogen - 0.6, h + 0.4), (-mitte_c + 0.9, h + 0.4), (-mitte_c - 0.25, h - 0.6), (-mitte_c - 0.45, h - 6),
                 (-mitte_c - 0.55, h - 12), (-mitte_c - 0.6, h - 15.5)]
        pfad = [V((px, 0, pz)) + Rq * q + V((0, y, 0)) for q, y in prof]
        laenge = sum(math.hypot(P[(j + 1) % n][0] - P[j % n][0], P[(j + 1) % n][1] - P[j % n][1])
                     for j in range(int(a0 * n), int(a1 * n)))
        tuch(t, pfad, f, laenge + 1, 0.8, 'Frottee2', welle=0.9, wellen=4.0, nb=28,
             saum_welle=lambda u: 0.55 + max(0.0, abs(u - 0.5) - 0.3) * 4.0,
             streifen=[(-0.42, -0.36, 'Frottee4'), (-0.33, -0.3, 'Frottee1'), (0.3, 0.33, 'Frottee1'), (0.36, 0.42, 'Frottee4')])
    # Wasserperlen auf den Seitenfliesen
    pts = []
    for i in range(40):
        seite = rnd.choice([(1, 0), (0, 1)])
        if seite == (1, 0):
            x, zz, nn = cx + hb + 0.02, cz + rnd.uniform(-ht + 3, ht - 3), (1, 0, 0)
        else:
            x, zz, nn = cx + rnd.uniform(-hb + 3, hb - 3), cz + ht + 0.02, (0, 0, 1)
        pts.append(((x, rnd.uniform(4, h - 5), zz), nn, rnd.uniform(0.25, 0.6)))
    perlen(t, pts)


def boot(t, x, zz, y, dreh=0.0, gr=1.0):
    """Kleines Spielzeug-Segelboot: runder Rumpf mit weißem Streifen, Holzdeck, Mast, Segel, Wimpel."""
    L, B, H = 6.5 * gr, 2.6 * gr, 2.2 * gr
    cs, sn = math.cos(dreh), math.sin(dreh)
    def W(u, v, w):   # u Länge, v hoch, w quer
        return V((x + u * cs - w * sn, y + v, zz + u * sn + w * cs))
    # Rumpf: Ringe quer zur Länge, Bug spitz, Heck rund
    ringe = []
    nseg = 12
    for i in range(11):
        s = i / 10
        u = -L + 2 * L * s
        breit = B * (math.sin(PI * min(1.0, 0.18 + s * 0.9)) ** 0.6) * (1 - 0.55 * max(0, s - 0.55) / 0.45)
        tief = H * (0.75 + 0.25 * math.sin(PI * s))
        ring = []
        for k in range(nseg):
            a = 2 * PI * k / nseg
            ca, sa = math.cos(a), math.sin(a)
            v = -tief * max(0.0, -sa) ** 0.8 * 0.9 + (0.7 * H * sa if sa > 0 else 0)
            w = breit * math.copysign(abs(ca) ** 0.7, ca)
            ring.append(W(u, v + 0.6 * H * (s - 0.5) ** 2 * 0.6, w))
        ringe.append(ring)
    vs = [[t.bm.verts.new(p) for p in r] for r in ringe]
    fs = []
    for i in range(len(vs) - 1):
        for k in range(nseg):
            k1 = (k + 1) % nseg
            # obere Hälfte weißer Streifen
            mt = 'BootWeiss' if 0 < k < nseg / 2 else 'Boot'
            fs.append(t.face([vs[i][k], vs[i][k1], vs[i + 1][k1], vs[i + 1][k]], mt))
    fs.append(t.face(list(reversed(vs[0])), 'Boot'))
    fs.append(t.face(vs[-1], 'Boot'))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    # Deck (Holz) und Kajüte
    yd = 0.75 * H
    for u0, u1, hh, mt in ((-L * 0.55, L * 0.1, 1.5 * gr, 'BootWeiss'),):
        um = (u0 + u1) / 2
        p = W(um, yd, 0)
        vsk = t.klotz(0, 0, (u1 - u0) / 2, B * 0.55, 0, hh, mt, r=0.5 * gr, fo=0.4 * gr, n=3)
        for v in vsk:
            c = v.co.copy()
            v.co = W(um + c.x, yd + c.y, c.z)
        # Bullaugen: drei kleine in einer Reihe je Seite
        for uu in (um - 1.6 * gr, um, um + 1.6 * gr):
            for sg in (-1, 1):
                q = W(uu, yd + hh * 0.55, sg * B * 0.555)
                nn = W(uu, 0, sg) - W(uu, 0, 0)
                t.dreh(0, 0, [(0, 0), (0.3 * gr, 0), (0.3 * gr, 0.06), (0, 0.06)], 'Chrom', segs=10, achse=(q, nn))
    # Mast und Segel
    mfuss = W(L * 0.25, yd, 0)
    mtop = W(L * 0.25, yd + 9 * gr, 0)
    t.zylinder(mfuss, mtop, 0.22 * gr, 'HolzBad', segs=8)
    t.kugel((mtop.x, mtop.y, mtop.z), 0.35 * gr, 'Spielzeug2', segs=8, ringe=4)
    # Segel: gebauscht, doppelseitig, aus mehreren Streifen
    n = 6
    reihen = []
    for i in range(n + 1):
        s = i / n
        hoch = yd + 1.0 * gr + s * 7.4 * gr
        laenge = (1 - s) ** 0.9 * 7.5 * gr
        row = []
        for k in range(5):
            f = k / 4
            bausch = math.sin(PI * f) * math.sin(PI * min(1, s * 1.1 + 0.05)) * 1.3 * gr
            row.append(t.bm.verts.new(W(L * 0.25 - 0.3 * gr - f * laenge, hoch, bausch)))
        reihen.append(row)
    for i in range(n):
        for k in range(4):
            t.face([reihen[i][k], reihen[i][k + 1], reihen[i + 1][k + 1], reihen[i + 1][k]], 'Segel')
    # Wimpel
    w0 = W(L * 0.25, yd + 8.6 * gr, 0)
    vs = [t.bm.verts.new(p) for p in (w0, W(L * 0.25, yd + 7.6 * gr, 0), W(L * 0.25 - 2.6 * gr, yd + 8.2 * gr, 0.3 * gr))]
    t.face(vs, 'Spielzeug3')


# ================================================================== Klo
def baue_klo(z, m, t):
    """Wand-WC: weiche Keramikschüssel, Sitz und geschlossener Deckel (Oberseite auf h), Spülplatte darüber."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    wand_w = ht + (m['z'] - m['t'] / 2 if hinten == (0, -1) else 0) * 0   # Rückseite der Schüssel an der Wand
    sitz = h - 1.6
    ringe = []
    nseg = 20
    for i in range(13):
        s = i / 12                     # 0 = Wand, 1 = vorn
        w = ht - s * (2 * ht - 0.5)
        if s < 0.35:
            a = hb * 0.82
        else:
            a = hb * 0.95 * math.sqrt(max(0.0, 1 - ((s - 0.35) / 0.66) ** 2)) + 0.3
            a = min(a, hb * 0.95)
        oben = sitz - 0.3
        unten_y = 7.0 + 3.0 * s ** 2 + max(0, s - 0.8) * 30
        unten_y = min(unten_y, oben - 1.0)
        hh = (oben - unten_y) / 2
        ym = (oben + unten_y) / 2
        if s > 0.9:
            k = (1 - s) / 0.1
            a *= max(0.15, k ** 0.5)
            hh *= max(0.2, k ** 0.5)
            ym = oben - hh
        ring = []
        for kk in range(nseg):
            ph = 2 * PI * kk / nseg
            c, sn_ = math.cos(ph), math.sin(ph)
            u = a * math.copysign(abs(c) ** 0.75, c)
            y = ym + hh * math.copysign(abs(sn_) ** 0.6, sn_)
            ring.append(R.p(u, y, w))
        ringe.append(ring)
    vs = [[t.bm.verts.new(p) for p in r] for r in ringe]
    fs = []
    for i in range(len(vs) - 1):
        for k in range(nseg):
            k1 = (k + 1) % nseg
            fs.append(t.face([vs[i][k], vs[i][k1], vs[i + 1][k1], vs[i + 1][k]], 'Keramik2'))
    fs.append(t.face(vs[-1], 'Keramik2'))
    fs.append(t.face(list(reversed(vs[0])), 'Keramik2'))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    # Sitz und Deckel (Oberseite genau h)
    for y0, y1, ein, mt in ((sitz - 0.4, sitz + 0.6, 0.6, 'Weiss'), (sitz + 0.6, h, 1.0, 'Keramik2')):
        pm = R.p(0, 0, -1.2)
        vsd = t.kissen((0, 0, 0), (1, 1, 1), mt, e=0.25, segs=24, ringe=6)
        for v in vsd:
            c = v.co.copy()
            q = R.p(c.x * (hb * 0.93 - ein), (y0 + y1) / 2 + c.y * (y1 - y0) / 2, -1.2 + c.z * (ht - 2.4 - ein))
            v.co = q
    # Scharniere
    for su in (-1, 1):
        a, b = R.p(su * hb * 0.45, sitz + 0.6, ht - 2.0), R.p(su * hb * 0.25, sitz + 0.6, ht - 2.0)
        t.zylinder(a, b, 0.7, 'Chrom', segs=8)


def baue_korb_bad(z, m, t):
    """Runder Wäschekorb aus Weide mit Deckel, ein Handtuchzipfel hängt heraus."""
    h = m['h']
    r = min(m['b'], m['t']) / 2
    cx, cz = m['x'], m['z']
    hk = h - 2.2
    t.dreh(cx, cz, [(0, 0.3), (r * 0.84, 0.3), (r * 0.9, 1.4), (r * 0.98, hk * 0.5), (r, hk - 0.6), (r * 0.97, hk), (r * 0.9, hk),
                    (r * 0.88, 2.0), (0, 2.0)], 'Weide2', segs=32, welle=(0.025, 16))
    # Rand als dicker Wulst
    pts = [(cx + math.cos(2 * PI * k / 32) * r * 0.99, hk, cz + math.sin(2 * PI * k / 32) * r * 0.99) for k in range(33)]
    t.rohr(pts, 0.9, 'Weide2', n=8, deckel=False)
    # Deckel: leicht gewölbt, etwas angehoben und gekippt (das Handtuch klemmt darunter)
    zu = wand_richtung(z, m)
    raus = V((-zu[0], 0, -zu[1]))       # zur Raumseite
    deckel = t.dreh(cx, cz, [(0, hk + 0.2), (r * 1.04, hk + 0.2), (r * 1.06, hk + 0.9), (r * 0.8, h - 0.9), (r * 0.3, h - 0.2), (0, h - 0.15)],
                    'Weide2', segs=32, welle=(0.012, 32))
    knauf = t.dreh(cx, cz, [(0, h - 0.4), (1.2, h - 0.4), (1.5, h + 0.6), (0.6, h + 1.2), (0, h + 1.25)], 'HolzBad', segs=12)
    seite = V((raus.z, 0, -raus.x))
    t.drehe(deckel + knauf, (cx - raus.x * r, hk + 0.2, cz - raus.z * r), seite, math.radians(-5))
    # Handtuchzipfel: kommt unter dem Deckel heraus und hängt über die Kante
    mitte = V((cx, 0, cz)) + raus * (r * 0.55) + seite * 3
    pfad = [mitte + V((0, hk + 0.9, 0)), mitte + raus * (r * 0.45) + V((0, hk + 1.6, 0)), mitte + raus * (r * 0.52 + 0.8) + V((0, hk + 0.4, 0)),
            mitte + raus * (r * 0.52 + 1.3) + V((0, hk - 4, 0)), mitte + raus * (r * 0.52 + 1.5) + V((0, hk - 9, 0)),
            mitte + raus * (r * 0.52 + 1.45) + V((0, hk - 13, 0))]
    tuch(t, pfad, seite, 9, 0.7, 'Frottee1', welle=0.8, wellen=1.5, nb=8)


# ================================================================== Handtuchregal
def handtuch_rolle(t, a, b, r, mat, spirale=True):
    """Gerolltes Handtuch von a nach b (Achse), vorn eine Spirale."""
    a, b = V(a), V(b)
    t.zylinder(a, b, r, mat, segs=10, rund=r * 0.35)
    if spirale:
        ax = (b - a).normalized()
        h = V((0, 1, 0))
        u = ax.cross(h).normalized()
        w = ax.cross(u)
        pts = []
        for k in range(13):
            ph = k / 12 * 2.0 * 2 * PI
            rr = r * 0.15 + r * 0.7 * k / 12
            pts.append(b + ax * 0.15 + (u * math.cos(ph) + w * math.sin(ph)) * rr)
        t.rohr(pts, r * 0.08, mat, n=3, deckel=False)


def handtuch_stapel(t, R, u, w, y0, n, breite, tiefe, mats, dicke=1.6, rnd=None):
    rnd = rnd or random.Random(1)
    y = y0
    for i in range(n):
        du = rnd.uniform(-0.6, 0.6)
        R.klotz(t, u + du, w, breite / 2, tiefe / 2, y, y + dicke, mats[i % len(mats)], r=0.8, fo=dicke * 0.45, fu=dicke * 0.4, n=2, m=2)
        y += dicke
    return y


def baue_regal_bad(z, m, t):
    """Offenes Holzregal an der Wand: Fächer aus den Details, gerollte und gefaltete Handtücher, oben ein Körbchen mit Badekugeln."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    mt = re.search(r'Fächer (?:auf|bei) ([\d ,/und]+)', m.get('details', ''))
    boeden = [float(x) for x in re.findall(r'\d+', mt.group(1))] if mt else [h * k / 4 for k in range(1, 4)]
    boeden = sorted(set(b for b in boeden if 3 < b < h - 3))
    holz = 'HolzBad'
    d = 1.6
    for su in (-1, 1):
        R.klotz(t, su * (hb - d / 2), 0, d / 2, ht, 0, h - d, holz, r=0.3, fo=0.3, n=1, m=1)
    R.klotz(t, 0, ht - 0.4, hb - d, 0.4, 2.5, h - d, 'Weiss', r=0.1, n=0)
    R.klotz(t, 0, 0, hb, ht, h - d, h, holz, r=0.6, fo=0.5, fu=0.3, n=2, m=1)
    R.klotz(t, 0, -0.3, hb - d, ht - 0.3, 0, 2.5, holz, r=0.2, n=0)
    for b in boeden:
        R.klotz(t, 0, 0, hb - d, ht - 0.2, b - d, b, holz, r=0.3, fo=0.3, fu=0.2, n=1, m=1)
    rnd = random.Random(5)
    ebenen = [2.5] + boeden
    farben = ['Frottee1', 'Frottee2', 'Frottee3', 'Frottee4']
    innen = hb - d - 0.6
    for j, y0 in enumerate(ebenen):
        y1 = (ebenen[j + 1] - d) if j + 1 < len(ebenen) else h - d
        x, zz = R.xz(0, 0)
        if not z.frei(x, zz, y0, y1, r=min(hb, ht)):
            continue
        if j % 2 == 1:
            # gerollte Handtücher als Pyramide (zwei Reihen), Spirale nach vorn
            rr = min(3.2, (y1 - y0) / 3.6)
            n = int(2 * innen / (2 * rr + 0.3))
            for k in range(n):
                u = -innen + rr + 0.15 + k * (2 * rr + 0.3)
                mt_ = farben[(k + j) % 4]
                handtuch_rolle(t, R.p(u, y0 + rr, ht - 1.0), R.p(u, y0 + rr, -ht + 1.6), rr, mt_)
            for k in range(n - 1):
                u = -innen + 2 * rr + 0.3 + k * (2 * rr + 0.3)
                if k % 2 == 0:
                    handtuch_rolle(t, R.p(u, y0 + rr * 2.7, ht - 1.0), R.p(u, y0 + rr * 2.7, -ht + 1.6), rr, farben[(k + j + 2) % 4])
        else:
            # gefaltete Stapel
            sb = innen - 1.0
            for k, su in enumerate((-1, 1)):
                nn = int(min(5, (y1 - y0 - 1.0) / 1.7))
                handtuch_stapel(t, R, su * sb / 2, -0.5, y0, nn - k, sb - 1.0, R.tiefe - 4.5, farben[k + j:] + farben[:k + j], rnd=rnd)
    # Körbchen mit Badekugeln obendrauf
    x, zz = R.xz(0, 0)
    if z.frei(x, zz, h, h + 9, r=ht):
        p = R.p(-hb * 0.35, h, 0)
        kr = min(ht - 2, 8)
        t.dreh(p.x, p.z, [(0, h), (kr * 0.85, h), (kr, h + 1), (kr * 1.05, h + 5.5), (kr * 0.95, h + 5.6), (kr * 0.9, h + 1.2), (0, h + 1.2)],
               'Weide2', segs=24, welle=(0.03, 12))
        for k, (a, rr) in enumerate([(0.3, 2.2), (2.0, 2.0), (3.6, 2.3), (5.0, 1.9), (1.2, 2.0)]):
            dd = 0 if k == 4 else kr * 0.5
            hoch = h + 3.2 + (2.0 if k == 4 else 0)
            q = V((p.x + math.cos(a) * dd, hoch, p.z + math.sin(a) * dd))
            t.kugel(q, rr, 'Bade%d' % (k % 4 + 1), segs=12, ringe=7)
        # kleine Pflanze im Topf daneben
        q = R.p(hb * 0.45, h, 0)
        t.dreh(q.x, q.z, [(0, h), (3.0, h), (3.6, h + 5), (3.2, h + 5), (0, h + 4.6)], 'Terrakotta', segs=18)
        pflanze_rund(t, z, q.x, h + 4.8, q.z, 4.5, random.Random(12))


def pflanze_rund(t, z, cx, y0, cz, gr, rnd, n=11):
    """Kleine Pflanze mit runden Blättern (Ufopflanze), Stiele aus der Erde."""
    t.dreh(cx, cz, [(0, y0 - 0.4), (gr * 0.6, y0 - 0.4), (0, y0)], 'Erde', segs=12)
    for i in range(n):
        a = i * 2.39996 + rnd.uniform(-0.2, 0.2)
        neig = rnd.uniform(0.25, 0.9)
        L = gr * rnd.uniform(0.7, 1.15)
        ziel = V((cx + math.cos(a) * L * neig, y0 + L * (1.1 - neig * 0.5), cz + math.sin(a) * L * neig))
        basis = V((cx, y0, cz))
        mid = (basis + ziel) / 2 + V((0, L * 0.2, 0))
        t.rohr([basis, mid, ziel], 0.12, 'Stiel', n=4, deckel=False)
        rr = gr * rnd.uniform(0.28, 0.4)
        vs = t.dreh(0, 0, [(0, -0.08), (rr, 0.0), (rr * 0.95, 0.1), (0, 0.16)], 'BlattHell' if i % 3 else 'Blatt', segs=10,
                    achse=((0, 0, 0), (0, 1, 0)))
        nn = V((math.cos(a) * 0.5, 1, math.sin(a) * 0.5)).normalized()
        rot = V((0, 1, 0)).rotation_difference(nn).to_matrix()
        for v in vs:
            v.co = rot @ v.co + ziel


# ================================================================== Waschtisch
def baue_waschtisch(z, m, t):
    """Wandhängender Doppelwaschtisch: Marmorplatte genau auf h, Unterschrank mit Schubladen (darunter frei),
    zwei Aufsatzbecken mit Wandarmaturen wo frei, Zahnputzbecher, Seifenspender, Zahnpastatube, Gästehandtuch."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    unten = 15.0
    mt = re.search(r'Unterschrank von (\d+)', m.get('details', ''))
    if mt:
        unten = float(mt.group(1))
    platte = 2.6
    R.klotz(t, 0, 0, hb, ht, h - platte, h, 'Marmor', r=1.0, fo=0.2, fu=0.4, n=3)
    R.klotz(t, 0, 0.6, hb - 0.8, ht - 0.6, unten, h - platte, 'HolzBad', r=0.6, fo=0.3, fu=0.5, n=2, m=1)
    # Schubladen (zwei Reihen je Becken)
    spalten = 2
    fb = (R.breite - 2.4) / spalten
    for i in range(spalten):
        for j, (y0, y1) in enumerate(((unten + 0.8, unten + (h - platte - unten) * 0.5 - 0.3), (unten + (h - platte - unten) * 0.5 + 0.3, h - platte - 0.8))):
            u = -hb + 1.2 + fb / 2 + i * fb
            R.klotz(t, u, -ht + 0.55, fb / 2 - 0.35, 0.45, y0, y1, 'HolzBad', r=0.5, fo=0.35, fu=0.35, n=2, m=1)
            a, b = R.p(u - fb * 0.18, (y0 + y1) / 2 + 1.5, -ht - 0.35), R.p(u + fb * 0.18, (y0 + y1) / 2 + 1.5, -ht - 0.35)
            t.zylinder(a, b, 0.32, 'Messing', segs=8, rund=0.1)
            for q in (a, b):
                t.zylinder(q, q + V((R.d[0], 0, R.d[1])) * 0.8, 0.22, 'Messing', segs=6)
    # Aufsatzbecken dort, wo keine Strecke fährt
    becken = []
    for u in [hb - 9 - k * 2.0 for k in range(int(hb))] + [-hb + 9 + k * 2.0 for k in range(int(hb))]:
        for w in (ht - 7.5, ht - 8.5, ht - 9.5, 0):
            x, zz = R.xz(u, w)
            if abs(u) <= hb - 6.5 and abs(w) <= ht - 6.5 and z.frei(x, zz, h, h + 6, r=6.8):
                if all(abs(u - bu) > 20 for bu, bw in becken):
                    becken.append((u, w))
                break
        if len(becken) >= 2:
            break
    for u, w in becken:
        p = R.p(u, h, w)
        t.dreh(p.x, p.z, [(0, h), (2.6, h), (3.2, h + 0.5), (5.4, h + 2.2), (6.3, h + 4.6), (6.4, h + 5.6), (6.0, h + 5.6), (5.2, h + 3.0),
                          (3.0, h + 1.4), (0, h + 1.2)], 'Keramik2', segs=28)
        t.dreh(p.x, p.z, [(0, h + 1.25), (0.8, h + 1.25), (0.8, h + 1.35), (0, h + 1.35)], 'Chrom', segs=10)
        # Wandarmatur: Rosette, Auslauf über die Beckenmitte, Hebel
        wand = R.p(u, h + 9, ht + 0.0)
        t.dreh(0, 0, [(0, 0), (1.6, 0), (1.6, 0.5), (0, 0.6)], 'Chrom', segs=14, achse=(wand, (-R.d[0], 0, -R.d[1])))
        ende = R.p(u, h + 9, w + 1.5)
        t.zylinder(wand, ende, 0.55, 'Chrom', segs=10, rund=0.2)
        t.zylinder(ende, ende + V((0, -0.9, 0)), 0.5, 'Chrom', segs=10)
        hebel = R.p(u, h + 9.8, ht - 1.6)
        t.zylinder(hebel, hebel + V((0, 2.4, 0)) + V((R.d[0], 0, R.d[1])) * -0.6, 0.3, 'Chrom', segs=8, rund=0.1)
    # Zahnputzbecher, Seifenspender, Zahnpastatube auf freien Stellen der Platte
    plaetze = []
    for u in [k * 3.0 - hb for k in range(int(R.breite / 3) + 1)]:
        for w in (ht - 4.5, ht - 6.5):
            x, zz = R.xz(u, w)
            if abs(u) < hb - 3 and z.frei(x, zz, h, h + 9, r=3.2) and all(math.hypot(u - bu, w - bw) > 9 for bu, bw in becken):
                plaetze.append((u, w))
    plaetze.sort(key=lambda p: abs(p[0] - (sum(b[0] for b in becken) / len(becken) if becken else 0)))
    benutzt = []
    def nimm(abst):
        for p in plaetze:
            if all(math.hypot(p[0] - q[0], p[1] - q[1]) > abst for q in benutzt):
                benutzt.append(p)
                return p
        return None
    p = nimm(0)
    if p:
        q = R.p(p[0], h, p[1])
        zahnputzbecher(t, q.x, q.z, h)
        m['_becken'] = (q.x, h, q.z)
        if SPIEGEL.get('wand') in ('o', 'w'):
            SPIEGEL['mitte_blender'] = (-q.z, SPIEGEL['y0'] + SPIEGEL['radius'] * 0.95)
        elif SPIEGEL.get('wand'):
            SPIEGEL['mitte_blender'] = (q.x, SPIEGEL['y0'] + SPIEGEL['radius'] * 0.95)
    p = nimm(6.5)
    if p:
        q = R.p(p[0], h, p[1])
        flasche(t, q.x, q.z, h, 8.5, 1.9, 'Flasche2', art=2)
    p = nimm(6.0)
    if p:
        q = R.p(p[0], h, p[1])
        # Zahnpastatube, liegend
        a, b = R.p(p[0] - 3.2, h + 0.9, p[1] - 0.5), R.p(p[0] + 2.8, h + 0.8, p[1] + 0.3)
        t.rohr([a, (a + b) / 2 + V((0, 0.15, 0)), b], [0.4, 0.95, 0.9], 'Weiss', n=10, flach=0.55)
        t.zylinder(b, b + (b - a).normalized() * 0.9, 0.5, 'Zahn2', segs=10)
    p = nimm(5.5)
    if p:
        q = R.p(p[0], h, p[1])
        t.dreh(q.x, q.z, [(0, h), (1.6, h), (2.6, h + 0.5), (2.8, h + 0.75), (2.5, h + 0.7), (1.5, h + 0.35), (0, h + 0.35)], 'Keramik2', segs=18)
        t.kissen((q.x, h + 0.95, q.z), (1.9, 0.6, 1.25), 'Seife', e=0.5, segs=12, ringe=6)
    # Wasserperlen rund um die Becken
    rnd = random.Random(19)
    pp = []
    for u, w in becken:
        for k in range(14):
            a = rnd.uniform(0, 2 * PI)
            d = rnd.uniform(6.8, 10)
            uu, ww = u + math.cos(a) * d, w + math.sin(a) * d
            x, zz = R.xz(uu, ww)
            if abs(uu) < hb - 1 and abs(ww) < ht - 1 and z.frei(x, zz, h, h + 1, r=0.6) and \
                    all(math.hypot(uu - q[0], ww - q[1]) > 3.5 for q in benutzt):
                pp.append(((x, h, zz), (0, 1, 0), rnd.uniform(0.2, 0.45)))
    perlen(t, pp)
    # Gästehandtuch an einer Stange vorn am Unterschrank
    tu = hb * 0.5 if hb > 20 else 0
    for tu in (hb * 0.5, -hb * 0.5, 0):
        x, zz = R.xz(tu, -ht - 2)
        if z.frei(x, zz, 20, h - 4, r=4):
            break
    a, b = R.p(tu - 7, h - platte - 3, -ht - 1.6), R.p(tu + 7, h - platte - 3, -ht - 1.6)
    t.zylinder(a, b, 0.35, 'Chrom', segs=8, rund=0.1)
    for q, su in ((a, -1), (b, 1)):
        t.zylinder(q, R.p(tu + su * 7, h - platte - 3, -ht + 0.4), 0.3, 'Chrom', segs=8)
    pfad = []
    for k, (ww, yy) in enumerate([(0.9, -12), (0.7, -6), (0.5, -1.5), (0.0, 0.5), (-0.5, -1.5), (-0.8, -6), (-1.0, -11), (-1.1, -14)]):
        pfad.append(R.p(tu, h - platte - 3 + yy, -ht - 1.6 + ww * 1.0 - 0.0))
    tuch(t, pfad, (R.a[0], 0, R.a[1]), 12, 0.5, 'Frottee3', welle=0.5, wellen=1.5, nb=8,
         saum_welle=lambda s: abs(s - 0.4) ** 1.2)


def zahnputzbecher(t, cx, cz, h):
    t.dreh(cx, cz, [(0, h), (1.6, h), (1.9, h + 0.4), (2.1, h + 5.6), (1.85, h + 5.6), (1.7, h + 0.9), (0, h + 0.9)], 'Flasche2', segs=18)
    for k, (mt, a) in enumerate((('Zahn1', 0.4), ('Zahn2', 2.6), ('Zahn3', 4.4))):
        neig = V((math.cos(a) * 0.32, 1, math.sin(a) * 0.32)).normalized()
        fuss = V((cx + math.cos(a) * 0.5, h + 1.0, cz + math.sin(a) * 0.5))
        kopf = fuss + neig * 11.5
        t.rohr([fuss, fuss + neig * 6, kopf], [0.35, 0.3, 0.26], mt, n=6)
        # Bürstenkopf und Borsten (zeigen nach außen)
        seite = V((math.cos(a), 0, math.sin(a)))
        k0 = kopf + neig * 0.2
        quer = seite.cross(neig).normalized()
        vk = t.klotz(0, 0, 0.42, 1.25, -0.22, 0.22, mt, r=0.38, fo=0.12, fu=0.12, n=3, m=1)
        for v in vk:
            c = v.co.copy()
            v.co = k0 + neig * (1.05 + c.z) + seite * c.y + quer * c.x
        b0 = k0 + neig * 1.1 + seite * 0.2
        vs = t.klotz(0, 0, 0.33, 0.95, 0, 0.55, 'Borste', r=0.25, fo=0.15, n=2, m=1)
        for v in vs:
            c = v.co.copy()
            v.co = b0 + seite * c.y + neig * c.z + quer * c.x


# ================================================================== Hocker
def baue_hocker_bad(z, m, t):
    """Runder Holzhocker mit gespreizten Beinen und Fußring, oben ein gefaltetes Handtuch."""
    h = m['h']
    r = min(m['b'], m['t']) / 2
    cx, cz = m['x'], m['z']
    t.dreh(cx, cz, [(0, h - 2.2), (r * 0.92, h - 2.2), (r, h - 1.6), (r, h - 0.6), (r * 0.94, h), (0, h)], 'HolzBad', segs=28)
    for k in range(4):
        a = PI / 4 + k * PI / 2
        oben = V((cx + math.cos(a) * r * 0.55, h - 2.2, cz + math.sin(a) * r * 0.55))
        unten = V((cx + math.cos(a) * r * 0.95, 0, cz + math.sin(a) * r * 0.95))
        t.zylinder(unten, oben, 0.9, 'HolzBad', segs=10, r2=0.75, rund=0.2)
    yr = 7.0
    pts = []
    for k in range(33):
        a = 2 * PI * k / 32
        rr = r * (0.95 - (0.95 - 0.55) * (yr / (h - 2.2)))
        pts.append((cx + math.cos(a) * rr, yr, cz + math.sin(a) * rr))
    t.rohr(pts, 0.45, 'HolzBad', n=6, deckel=False)
    if re.search('handtuch|tuch', m.get('details', ''), re.I) and z.frei(cx, cz, h, h + 4, r=r):
        R = Rahmen(m, (0, -1))
        y = h
        for i, mt in enumerate(('Frottee2', 'Frottee4')):
            R.klotz(t, 0.4 * i, -0.3 * i, r * 0.72 - i * 0.4, r * 0.6 - i * 0.3, y, y + 1.6, mt, r=1.2, fo=0.75, fu=0.6, n=3, m=2, dreh=0.15 * i)
            y += 1.6
        # Seifenstück obenauf
        t.kissen((cx + 1.5, y + 0.8, cz - 0.5), (2.2, 0.8, 1.4), 'Seife', e=0.5, segs=14, ringe=7)


# ================================================================== Handtuchheizkörper
def baue_heizung_bad(z, m, t):
    """Weiße Handtuch-Leiter an der Wand, ein Badetuch hängt darüber."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    w_rohr = 0.0
    for su in (-1, 1):
        a, b = R.p(su * (hb - 1.5), 5, w_rohr), R.p(su * (hb - 1.5), h - 0.8, w_rohr)
        t.zylinder(a, b, 1.1, 'Heizung', segs=12, rund=0.5)
        for y in (12, h - 8):
            t.zylinder(R.p(su * (hb - 1.5), y, w_rohr), R.p(su * (hb - 1.5), y, ht), 0.45, 'Chrom', segs=8)
            t.dreh(0, 0, [(0, 0), (1.3, 0), (1.3, 0.4), (0, 0.4)], 'Chrom', segs=12, achse=(R.p(su * (hb - 1.5), y, ht), (-R.d[0], 0, -R.d[1])))
    # Sprossen in Gruppen
    sprossen = []
    y = 9.0
    while y < h - 3:
        sprossen.append(y)
        y += 4.2 if (len(sprossen) % 4) else 7.0
    for y in sprossen:
        t.zylinder(R.p(-hb + 1.5, y, w_rohr), R.p(hb - 1.5, y, w_rohr), 0.55, 'Heizung', segs=8)
    # Ventil unten
    q = R.p(-hb + 1.5, 4, w_rohr)
    t.zylinder(q, q + V((0, -4, 0)), 0.5, 'Chrom', segs=8)
    t.kugel((q.x, q.y + 0.4, q.z), 1.0, 'Chrom', segs=8, ringe=5)
    # Badetuch über eine der oberen Sprossen
    if re.search('tuch', m.get('details', ''), re.I):
        oben = [s for s in sprossen if s < h - 6][-1]
        rv = 0.55 + 0.35
        pfad = [R.p(0, oben - 20, ht - 0.9 - 0.0), R.p(0, oben - 10, w_rohr + 1.2), R.p(0, oben - 2, w_rohr + rv + 0.1),
                R.p(0, oben + rv * 0.7, w_rohr + rv * 0.6), R.p(0, oben + rv + 0.2, w_rohr), R.p(0, oben + rv * 0.7, w_rohr - rv * 0.7),
                R.p(0, oben - 2, w_rohr - rv - 0.2), R.p(0, oben - 10, w_rohr - 1.6), R.p(0, oben - 20, w_rohr - 2.2),
                R.p(0, oben - 28, w_rohr - 2.5), R.p(0, oben - 33, w_rohr - 2.6)]
        tuch(t, pfad, (R.a[0], 0, R.a[1]), R.breite - 7, 0.7, 'Frottee1', welle=0.9, wellen=2.0, nb=12,
             saum_welle=lambda s: max(0.0, s - 0.45) * 1.6)
        # Fransen-Saum (Streifen)
        for yy in (oben - 30.5,):
            pass


# ================================================================== Badematte und Dusche
def baue_matte(z, m, t):
    """Hochflor-Matte: weich gerundet, flach (Strecken fahren darüber, darum bleibt sie dünn)."""
    hm = min(m['h'], 0.3)
    r = m.get('ecken', 6)
    hb, ht = m['b'] / 2, m['t'] / 2
    profil_loft(t, m['x'], m['z'], hb, ht, [(0.0, 0.0, r), (0.0, hm * 0.5, r), (0.5, hm, r - 0.5), (1.5, hm, r - 1.5)],
                ['Matte', 'Matte', 'Matte'], n=6, deckel=True)


def baue_dusche(z, m, t):
    """Bodengleiche Dusche: graue Steinfliesen, Rinne, Glaswand, Regenbrause an der Wand, Ablage mit Flaschen, Schaum."""
    x0, x1 = m['x'] - m['b'] / 2, m['x'] + m['b'] / 2
    z0, z1 = m['z'] - m['t'] / 2, m['z'] + m['t'] / 2
    hd = 0.15
    profil_loft(t, m['x'], m['z'], m['b'] / 2, m['t'] / 2, [(0, 0.0, 1.0), (0, hd * 0.6, 1.0), (0.15, hd, 0.85)], ['Duschstein', 'Duschstein'],
                n=3, deckel=True)
    # Rinne an der Wandseite, wo frei
    kandidaten = []
    if z.T - z1 < 20:
        kandidaten.append(('s', [(x0 + 3 + k * (x1 - x0 - 6) / 10, z1 - 2.5) for k in range(11)]))
    if x0 < 20:
        kandidaten.append(('w', [(x0 + 2.5, z0 + 3 + k * (z1 - z0 - 6) / 10) for k in range(11)]))
    for name, pts in kandidaten:
        if all(z.frei(px, pz, 0, 1, r=1.5) for px, pz in pts):
            (ax, az), (bx, bz) = pts[0], pts[-1]
            if name == 's':
                t.klotz((ax + bx) / 2, az, (bx - ax) / 2, 1.2, hd - 0.05, hd + 0.03, 'Chrom', r=0.3, n=1)
                for k in range(int((bx - ax) / 1.6)):
                    xx = ax + 0.8 + k * 1.6
                    t.klotz(xx, az, 0.3, 0.7, hd + 0.03, hd + 0.04, 'Kunststoff', n=0, unten=False)
            else:
                t.klotz(ax, (az + bz) / 2, 1.2, (bz - az) / 2, hd - 0.05, hd + 0.03, 'Chrom', r=0.3, n=1)
                for k in range(int((bz - az) / 1.6)):
                    zz = az + 0.8 + k * 1.6
                    t.klotz(ax, zz, 0.7, 0.3, hd + 0.03, hd + 0.04, 'Kunststoff', n=0, unten=False)
            break
    # Glaswand: an eine Wand gelehnt, längste freie Lage an einer offenen Kante der Dusche
    gh = 96.0
    best = None
    lagen = []
    if x0 < 20:   # Wand im Westen: Glas entlang der Nord- bzw. Südkante, von der Wand aus
        lagen.append(('n', lambda L: [(0.0 + s * L, z0 - 1.5) for s in [k / 12 for k in range(13)]]))
        lagen.append(('s', lambda L: [(0.0 + s * L, z1 + 1.5) for s in [k / 12 for k in range(13)]]))
    if z.T - z1 < 20:
        lagen.append(('o', lambda L: [(x1 + 1.5, z.T - s * L) for s in [k / 12 for k in range(13)]]))
    for name, f in lagen:
        for L in range(int(max(m['b'], m['t'])), 14, -2):
            pts = f(L)
            if all(z.frei(px, pz, 0, gh, r=2.0) and 0 <= px <= z.B and 0 <= pz <= z.T for px, pz in pts):
                if best is None or L > best[1]:
                    best = (name, L, pts)
                break
    if best:
        name, L, pts = best
        (ax, az), (bx, bz) = pts[0], pts[-1]
        dx, dz = bx - ax, bz - az
        ll = math.hypot(dx, dz)
        ux, uz = dx / ll, dz / ll
        dick = 0.45
        # Scheibe
        t.klotz((ax + bx) / 2, (az + bz) / 2, ll / 2 if abs(ux) > 0.5 else dick, dick if abs(ux) > 0.5 else ll / 2, 0.6, gh, 'Glas', r=0.1, n=1)
        # Wandprofil, Bodenschiene, Stabilisator zur Wand oben
        if abs(ux) > 0.5:
            t.klotz(ax + 0.5, az, 0.8, 1.0, 0, gh + 0.5, 'Chrom', r=0.2, n=1)
            t.klotz((ax + bx) / 2, az, ll / 2, 0.8, 0, 0.8, 'Chrom', r=0.2, n=1)
            t.klotz(bx - 0.3, bz, 0.4, 0.75, 0.6, gh, 'Chrom', r=0.2, n=1)
            # Milchglas-Streifen als Zierde
            t.klotz((ax + bx) / 2, az, ll / 2 - 1.0, dick + 0.03, 52, 57, 'Milchglas', r=0.05, n=0)
        else:
            t.klotz(ax, az - 0.5, 1.0, 0.8, 0, gh + 0.5, 'Chrom', r=0.2, n=1)
            t.klotz(ax, (az + bz) / 2, 0.8, ll / 2, 0, 0.8, 'Chrom', r=0.2, n=1)
            t.klotz(bx, bz + 0.3, 0.75, 0.4, 0.6, gh, 'Chrom', r=0.2, n=1)
            t.klotz(ax, (az + bz) / 2, dick + 0.03, ll / 2 - 1.0, 52, 57, 'Milchglas', r=0.05, n=0)
        # Perlen auf dem Glas
        rnd = random.Random(31)
        pp = []
        for i in range(26):
            s = rnd.uniform(0.08, 0.95)
            y = rnd.uniform(8, gh - 10)
            px, pz = ax + dx * s, az + dz * s
            nn = (0, 0, 1) if abs(ux) > 0.5 else (1, 0, 0)
            sg = rnd.choice((-1, 1))
            off = dick + 0.02
            pp.append(((px + nn[0] * off * sg, y, pz + nn[2] * off * sg), (nn[0] * sg, 0, nn[2] * sg), rnd.uniform(0.25, 0.55)))
        perlen(t, pp)
    # Regenbrause an der Wand (West oder Süd), Thermostat, Ablage mit Flaschen
    rnd = random.Random(8)
    if x0 < 20:
        wx = 0.0
        zm = m['z']
        thermo = V((wx, 48, zm))
        t.klotz(wx + 1.2, zm, 1.2, 6.0, 44.5, 51.5, 'Chrom', r=1.0, fo=0.6, n=3)
        for dzz in (-3.5, 3.5):
            t.dreh(0, 0, [(0, 0), (1.5, 0), (1.5, 1.2), (1.2, 1.6), (0, 1.6)], 'Chrom', segs=12, achse=((wx + 2.3, 48, zm + dzz), (1, 0, 0)))
        rohr_x = wx + 1.6
        t.zylinder((rohr_x, 51.5, zm), (rohr_x, 106, zm), 0.75, 'Chrom', segs=10)
        kopf_x = min(m['x'], 34.0)
        t.rohr([(rohr_x, 106, zm), (rohr_x + 1.5, 108.5, zm), (rohr_x + 5, 109, zm), (kopf_x, 109, zm)], 0.7, 'Chrom', n=8)
        t.dreh(kopf_x, zm, [(0, 106.5), (7.5, 106.5), (8.2, 107.2), (8.0, 108.0), (1.5, 108.6), (0, 108.7)], 'Chrom', segs=32)
        t.dreh(kopf_x, zm, [(0, 106.45), (7.2, 106.45), (0, 106.46)], 'Kunststoff', segs=32)
        # Ablage (Ecke zur Südwand, sonst Richtung Norden) mit Flaschen und Seife
        az = z1 - 9 if z.T - z1 < 20 else z0 + 9
        y = 40.0
        t.klotz(wx + 4.5, az, 4.5, 8.0, y - 1.2, y, 'Glas', r=1.2, n=3)
        t.klotz(wx + 0.6, az, 0.6, 7.0, y - 1.5, y - 0.5, 'Chrom', r=0.2, n=1)
        for k, (mt, dz_, hh, art) in enumerate((('Flasche1', -4.5, 11, 0), ('Flasche3', -0.6, 13.5, 0), ('Flasche4', 3.4, 9.5, 1))):
            flasche(t, wx + 4.2, az + dz_, y, hh, 1.7, mt, deckel='Weiss' if k != 2 else 'Flasche1', art=art)
        t.kissen((wx + 4.6, y + 0.7, az + 6.3), (1.1, 0.7, 1.6), 'Seife', e=0.5, segs=12, ringe=6)
    # Schaum auf dem Duschboden, wo keine Strecke ist
    for i in range(40):
        x, zz = rnd.uniform(x0 + 6, x1 - 6), rnd.uniform(z0 + 6, z1 - 6)
        if z.frei(x, zz, 0, 6, r=6):
            if schaumwolke(t, z, x, zz, -0.5, rnd.uniform(3.5, 5.0), rnd.uniform(3.0, 4.5), rnd, segs=16, ringe=7):
                break
    for i in range(60):
        x, zz = rnd.uniform(x0 + 3, x1 - 3), rnd.uniform(z0 + 3, z1 - 3)
        r = rnd.uniform(0.4, 1.3)
        if z.frei(x, zz, 0, 2, r=r):
            blase(t, (x, hd, zz), r, segs=7, unten=0.0)


# ================================================================== Bauplan
BAUPLAN.insert(0, (r'wanne', baue_wanne))
BAUPLAN.insert(0, (r'\bklo\b|wc|toilette', baue_klo))
BAUPLAN.insert(0, (r'wäschekorb|waeschekorb|korb', baue_korb_bad))
BAUPLAN.insert(0, (r'handtuchregal', baue_regal_bad))
BAUPLAN.insert(0, (r'waschtisch|waschbecken', baue_waschtisch))
BAUPLAN.insert(0, (r'hocker', baue_hocker_bad))
BAUPLAN.insert(0, (r'heizkörper|heizung', baue_heizung_bad))
BAUPLAN.insert(0, (r'badematte|matte', baue_matte))
BAUPLAN.insert(0, (r'dusche', baue_dusche))


# ================================================================== Hülle: Fliesen, Milchglasfenster, Tür
FLIESEN_H = 62.0       # Fliesenspiegel ringsum
FLIESEN_DUSCHE = 112.0  # an den Duschwänden höher


def huelle(z):
    B, T, H = z.B, z.T, z.H
    d = 4.0
    boden = Teil('boden', kante=10)
    boden.quader(-d, B + d, -1.0, 0.0, -d, T + d, 'BodenFliese')
    # Fenster über der Wanne (Nordwand), sonst mittig
    wa = z.finde('wanne')
    if wa and wa['z'] - wa['t'] / 2 < 30:
        fb = min(80.0, wa['b'] * 0.6)
        fx0, fx1 = wa['x'] - fb / 2, wa['x'] + fb / 2
        fy0 = wa['h'] + 26
    else:
        fx0, fx1 = B * 0.3, B * 0.3 + 70
        fy0 = 55
    fy1 = min(H - 16, fy0 + 52)
    tuer_x = freie_wandstelle(z, 'n', 50, meiden=[(fx0 - 15, fx1 + 15)])
    tuer = (tuer_x, tuer_x + 46) if tuer_x is not None else None
    tuer_h = 102
    oeff = {'n': [(fx0, fx1, fy0, fy1)] + ([(tuer[0], tuer[1], 0, tuer_h)] if tuer else []), 's': [], 'w': [], 'o': []}
    du = z.finde('dusche')
    waende = {}
    for w in ('n', 's', 'w', 'o'):
        t = Teil('wand_' + w, kante=30)
        waende[w] = t
        L = B if w in ('n', 's') else T
        def kasten(u0, u1, v0, v1, mt, tief=(0, d)):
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
        # Fliesenhöhe entlang der Wand: in der Duschecke höher
        def fh_bei(u):
            if du:
                if w == 'w' and du['x'] - du['b'] / 2 < 20 and du['z'] - du['t'] / 2 - 2 <= u <= du['z'] + du['t'] / 2 + 8:
                    return FLIESEN_DUSCHE
                if w == 's' and T - (du['z'] + du['t'] / 2) < 20 and u <= du['x'] + du['b'] / 2 + 2:
                    return FLIESEN_DUSCHE
            return FLIESEN_H
        # Abschnitte entlang u: Grenzen an Öffnungen und am Wechsel der Fliesenhöhe
        grenzen = {u_anf, u_end}
        for (o0, o1, v0, v1) in oeff[w]:
            grenzen |= {o0, o1}
        if du:
            if w == 'w':
                grenzen |= {du['z'] - du['t'] / 2 - 2, du['z'] + du['t'] / 2 + 8}
            if w == 's':
                grenzen |= {du['x'] + du['b'] / 2 + 2}
        gr = sorted(g for g in grenzen if u_anf <= g <= u_end)
        for u0, u1 in zip(gr, gr[1:]):
            um = (u0 + u1) / 2
            fh = fh_bei(um)
            loecher = [(v0, v1) for (o0, o1, v0, v1) in oeff[w] if o0 <= um <= o1]
            # senkrechte Streifen: Fliesen bis fh, darüber Farbe; Löcher aussparen
            stuecke = [(0.0, fh, 'FlieseWand'), (fh, H, 'WandBad')]
            for v0, v1, mt in stuecke:
                teile = [(v0, v1)]
                for l0, l1 in loecher:
                    neu = []
                    for a, b in teile:
                        if l1 <= a or l0 >= b:
                            neu.append((a, b))
                        else:
                            if l0 > a:
                                neu.append((a, l0))
                            if l1 < b:
                                neu.append((l1, b))
                    teile = neu
                for a, b in teile:
                    kasten(u0, u1, a, b, mt)
            # Abschlussleiste der Fliesen (Bordüre)
            teile = [(fh - 1.6, fh)]
            if not any(l0 < fh and l1 > fh - 1.6 for l0, l1 in loecher):
                kasten(u0, u1, fh - 1.6, fh, 'FlieseAkzent', tief=(-0.5, 0))
    fenster_bad(waende['n'], z, fx0, fx1, fy0, fy1, d)
    if tuer:
        tuer_bauen(waende['n'], z, tuer[0], tuer[1], tuer_h, d)
    wanddeko(z, waende)
    decke = Teil('decke', kante=10)
    decke.quader(-d, B + d, H, H + d, -d, T + d, 'DeckeBad')
    # Deckenleuchte (runde Scheibe)
    decke.dreh(B * 0.55, T * 0.5, [(0, H - 0.01), (14, H - 0.01), (14.5, H - 1.2), (12, H - 2.8), (0, H - 3.2)], 'Milchglas', segs=32)
    return dict(fenster=(fx0, fx1, fy0, fy1), tuer=tuer, waende=waende)


def fenster_bad(t, z, x0, x1, y0, y1, d):
    """Milchglasfenster: weißer Rahmen, zwei Flügel mit Oliven, gefliestes tiefes Fensterbrett mit Kleinigkeiten."""
    rb = 2.4
    tz0, tz1 = -d * 0.75, -d * 0.25
    t.quader(x0, x1, y0, y0 + rb, tz0, tz1, 'Leiste')
    t.quader(x0, x1, y1 - rb, y1, tz0, tz1, 'Leiste')
    t.quader(x0, x0 + rb, y0, y1, tz0, tz1, 'Leiste')
    t.quader(x1 - rb, x1, y0, y1, tz0, tz1, 'Leiste')
    xm = (x0 + x1) / 2
    t.quader(xm - 1.4, xm + 1.4, y0, y1, tz0, tz1 + 0.2, 'Leiste')
    # Flügelrahmen (etwas vor dem Blendrahmen)
    for a, b in ((x0 + rb, xm - 1.4), (xm + 1.4, x1 - rb)):
        for (u0, u1, v0, v1) in ((a, b, y0 + rb, y0 + rb + 1.6), (a, b, y1 - rb - 1.6, y1 - rb), (a, a + 1.6, y0 + rb, y1 - rb), (b - 1.6, b, y0 + rb, y1 - rb)):
            t.klotz((u0 + u1) / 2, tz1 + 0.15, (u1 - u0) / 2, 0.5, v0, v1, 'Leiste', r=0.1, fo=0.25, n=0, m=1)
        # Griff (Olive)
        g = b - 3.5 if a < xm else a + 3.5
        t.klotz(g, tz1 + 0.9, 0.7, 0.35, (y0 + y1) / 2 - 1.0, (y0 + y1) / 2 + 1.0, 'Weiss', r=0.3, n=1)
        t.zylinder((g, (y0 + y1) / 2, tz1 + 1.2), (g, (y0 + y1) / 2 - 4.5, tz1 + 1.4), 0.45, 'Weiss', segs=8, rund=0.2)
    gl = [V((x0, y0, -d * 0.5)), V((x1, y0, -d * 0.5)), V((x1, y1, -d * 0.5)), V((x0, y1, -d * 0.5))]
    f = t.face([t.bm.verts.new(p) for p in gl], 'Milchglas')
    f.normal_update()
    if f.normal.z < 0:      # (Spiel-z) ins Zimmer
        f.normal_flip()
    # Fensterbrett: tiefer, gefliester Sims, ragt etwas ins Zimmer
    sims = 4.5
    t.klotz((x0 + x1) / 2, (-d + sims) / 2, (x1 - x0) / 2 + 3, (d + sims) / 2, y0 - 1.8, y0, 'FlieseRand', r=0.6, fo=0.5, fu=0.3, n=2)
    # Kleinigkeiten auf dem Sims: Pflanze, Muschel, Kerze im Glas
    ys = y0
    pflanze_x = x0 + 9
    t.dreh(pflanze_x, 0.3, [(0, ys), (2.6, ys), (3.2, ys + 4.5), (2.8, ys + 4.5), (0, ys + 4.1)], 'Keramik', segs=18)
    pflanze_rund(t, z, pflanze_x, ys + 4.3, 0.3, 4.2, random.Random(4), n=9)
    muschel(t, x1 - 12, ys, 0.6, 2.2, dreh=0.6)
    kx = x1 - 6
    t.dreh(kx, 0.0, [(0, ys), (1.8, ys), (1.9, ys + 4.0), (1.75, ys + 4.0), (1.65, ys + 0.3), (0, ys + 0.3)], 'Glas', segs=16)
    t.dreh(kx, 0.0, [(0, ys + 0.3), (1.6, ys + 0.3), (1.6, ys + 2.8), (0, ys + 2.6)], 'Kerze', segs=16)
    t.zylinder((kx, ys + 2.6, 0.0), (kx, ys + 3.2, 0.0), 0.08, 'Kunststoff', segs=4)
    t.kugel((kx, ys + 3.6, 0.0), 0.35, 'Flamme', segs=8, ringe=5, skala=(1, 1.9, 1))


def muschel(t, cx, y0, cz, r, dreh=0.0):
    """Gerippte Kammmuschel: flacher Fächer mit Rippen."""
    ringe = []
    n = 13
    for i in range(6):
        s = i / 5
        ring = []
        for k in range(n):
            a = PI * (0.1 + 0.8 * k / (n - 1))
            rr = r * (0.12 + 0.88 * s)
            rip = 0.12 * r * s * (0.5 + 0.5 * math.cos(k * PI))
            x = math.cos(a + dreh) * rr
            zz = math.sin(a + dreh) * rr
            y = y0 + 0.15 + (r * 0.55) * math.sin(PI * min(1, s * 0.9 + 0.1)) * (1 - 0.6 * s) + rip
            ring.append(t.bm.verts.new(V((cx + x, y, cz + zz))))
        ringe.append(ring)
    for i in range(5):
        for k in range(n - 1):
            t.face([ringe[i][k], ringe[i][k + 1], ringe[i + 1][k + 1], ringe[i + 1][k]], 'Muschel')


# ================================================================== Wandschmuck
def wanddeko(z, waende):
    B, T, H = z.B, z.T, z.H
    wt = z.finde('waschtisch')
    if wt:
        w = wand_richtung(z, wt)
        wn = {(0, -1): 'n', (0, 1): 's', (-1, 0): 'w', (1, 0): 'o'}[w]
        t = waende[wn]
        if wn in ('o', 'w'):
            um, bb = wt['z'], wt['t'] - 8
        else:
            um, bb = wt['x'], wt['b'] - 8
        y0, y1 = wt['h'] + 13, min(H - 14, wt['h'] + 13 + 52)
        ym = (y0 + y1) / 2
        def P(u, v, tt):
            if wn == 'o':
                return V((B - tt, v, u))
            if wn == 'w':
                return V((tt, v, u))
            if wn == 'n':
                return V((u, v, tt))
            return V((u, v, T - tt))
        # Spiegel: Holzrahmen mit runden Ecken, Fläche beschlagen, ein gewischter Fleck
        rah = 2.2
        q = P(um, ym, 0.6)
        if wn in ('o', 'w'):
            t.klotz(q.x, q.z, 0.6, bb / 2, y0, y1, 'Teak', r=0.3, fo=0.3, fu=0.3, n=1, m=1)
            t.klotz(P(um, ym, 1.25).x, q.z, 0.08, bb / 2 - rah, y0 + rah, y1 - rah, 'Spiegel', r=0.05, n=0)
        else:
            t.klotz(q.x, q.z, bb / 2, 0.6, y0, y1, 'Teak', r=0.3, fo=0.3, fu=0.3, n=1, m=1)
            t.klotz(q.x, P(um, ym, 1.25).z, bb / 2 - rah, 0.08, y0 + rah, y1 - rah, 'Spiegel', r=0.05, n=0)
        # Mitte des Wischflecks in Blender-Koordinaten des Wandobjekts (Ursprung 0): (−z, y)
        wisch = P(um - bb * 0.12, ym - 3, 1.3)
        SPIEGEL['mitte_blender'] = (-wisch.z, wisch.y) if wn in ('o', 'w') else (wisch.x, wisch.y)
        SPIEGEL['radius'] = min(bb, y1 - y0) * 0.3
        SPIEGEL['wand'], SPIEGEL['ym'], SPIEGEL['y0'] = wn, ym, y0
        # Leuchte über dem Spiegel
        q = P(um, y1 + 3.5, 1.5)
        if wn in ('o', 'w'):
            t.klotz(q.x, q.z, 1.5, bb * 0.35, y1 + 2.2, y1 + 4.6, 'Chrom', r=1.0, fo=0.5, fu=0.5, n=3)
            t.klotz(P(um, 0, 3.05).x, q.z, 0.05, bb * 0.33, y1 + 2.5, y1 + 3.4, 'Lichtleiste', r=0.3, n=1)
        else:
            t.klotz(q.x, q.z, bb * 0.35, 1.5, y1 + 2.2, y1 + 4.6, 'Chrom', r=1.0, fo=0.5, fu=0.5, n=3)
        # Glasablage unter dem Spiegel mit Parfümflakon und Becher
        SPIEGEL['leuchte'] = P(um, y1 + 2.0, 6)
        # Steckdose neben dem Spiegel
        steckdose(t, wn, um + bb / 2 + 6, wt['h'] + 18, z)
    # Haken mit Bademantel-Handtuch neben der Tür
    kl = z.finde('klo')
    if kl:
        w = wand_richtung(z, kl)
        if w == (0, -1):
            t = waende['n']
            # Spülplatte
            t.klotz(kl['x'], 0.35, 7.5, 0.35, kl['h'] + 22, kl['h'] + 33, 'Weiss', r=1.0, fo=0.2, n=3)
            for dx in (-3.4, 3.4):
                t.klotz(kl['x'] + dx, 0.8, 3.0, 0.2, kl['h'] + 23.5, kl['h'] + 31.5, 'Keramik2', r=0.8, fo=0.15, n=2, m=1)
            # Papierhalter mit Rolle
            for sx in (1, -1):
                hx = kl['x'] + sx * (kl['b'] / 2 + 7)
                if z.frei_moebel(hx, 4, 3, ausser=(kl['id'],)) and z.frei(hx, 4, kl['h'] + 2, kl['h'] + 14, r=4):
                    yy = kl['h'] + 9
                    t.klotz(hx, 0.4, 1.6, 0.4, yy - 1.6, yy + 1.6, 'Chrom', r=0.8, n=2)
                    t.rohr([(hx, yy, 0.6), (hx, yy, 3.0), (hx - sx * 6.5, yy, 3.0)], 0.32, 'Chrom', n=6)
                    t.dreh(0, 0, [(0, 0), (2.6, 0), (2.7, 0.3), (2.7, 5.2), (2.6, 5.5), (0.9, 5.5), (0.9, 0.0)], 'Papierrolle', segs=20,
                           achse=((hx - sx * 0.6, yy - 0.3, 3.0), (-sx, 0, 0)))
                    # loses Blatt hängt herunter
                    pf = [(hx - sx * 3.5, yy - 2.6, 3.0 + 2.7), (hx - sx * 3.5, yy - 5, 3.0 + 2.75), (hx - sx * 3.5, yy - 8, 3.0 + 2.6)]
                    tuch(t, pf, (1, 0, 0), 4.6, 0.08, 'Papierrolle', welle=0.15, nb=4)
                    break
            # Wandbord über dem Klo: Kerze und kleiner Bilderrahmen
            yb = kl['h'] + 52
            t.klotz(kl['x'], 3.2, 13, 3.2, yb - 1.4, yb, 'HolzBad', r=0.5, fo=0.4, fu=0.3, n=2)
            bilderrahmen_bad(t, 'n', kl['x'] - 5, yb + 7.5, 11, 13, z)
            t.dreh(kl['x'] + 7, 3.2, [(0, yb), (1.7, yb), (1.7, yb + 3.6), (0, yb + 3.4)], 'Kerze', segs=14)
            t.kugel((kl['x'] + 7, yb + 4.1, 3.2), 0.3, 'Flamme', segs=8, ringe=4, skala=(1, 1.9, 1))
            t.dreh(kl['x'] + 10.5, 3.0, [(0, yb), (1.4, yb), (1.7, yb + 2.0), (1.0, yb + 4.5), (0.6, yb + 5.5), (0, yb + 5.5)], 'Flasche3', segs=14)
    # Haken mit Handtuch an der Westwand nahe der Dusche
    du = z.finde('dusche')
    if du and du['x'] - du['b'] / 2 < 20:
        t = waende['w']
        for hz in [du['z'] - du['t'] / 2 - 12 - k * 4 for k in range(12)]:
            if z.frei(2, hz, 20, 80, r=8) and all(abs(hz - (m['z'])) > m['t'] / 2 + 8 for m in z.moebel if m['x'] - m['b'] / 2 < 10 and m['id'] != du['id']):
                hy = 78
                t.klotz(0.4, hz, 0.4, 1.6, hy - 2, hy + 2, 'Chrom', r=0.6, n=2)
                t.rohr([(0.6, hy, hz), (2.4, hy - 0.5, hz), (3.0, hy + 1.6, hz)], 0.35, 'Chrom', n=6)
                pfad = [(1.6, hy - 32, hz), (1.4, hy - 18, hz), (1.6, hy - 4, hz), (2.6, hy + 0.3, hz), (3.6, hy - 4, hz), (4.4, hy - 18, hz),
                        (4.6, hy - 34, hz)]
                tuch(t, pfad, (0, 0, 1), 15, 0.6, 'Frottee2', welle=1.0, wellen=1.8, nb=10,
                     saum_welle=lambda s: 0.3 + abs(s - 0.5) * 1.4)
                break


def bilderrahmen_bad(t, w, u, y, bb, hh, z):
    """Kleines Bild: Meer, Sonne und ein Segelboot aus Farbflächen (kein Motiv aus Film oder Marke)."""
    bilderrahmen(t, w, u, y, bb, hh, z, stil=2)


# ================================================================== Kleinkram auf dem Boden
def kleinkram(z):
    t = Teil('kleinkram')
    rnd = random.Random(42)
    def platz(x, zz, r, y1=4, ausser=()):
        for k in range(80):
            a = k * 2.4
            rr = k * 1.2
            px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
            if z.auto_pos and math.hypot(px - z.auto_pos[0], pz - z.auto_pos[2]) < r + 9:
                continue
            if any(math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr in z.kram):
                continue
            if 8 < px < z.B - 8 and 8 < pz < z.T - 8 and z.frei(px, pz, 0, y1, r=r) and z.frei_moebel(px, pz, r, ausser):
                z.kram.append((px, pz, r + 1))
                return px, pz
        return None
    wa = z.finde('wanne')
    ma = z.finde('matte')
    du = z.finde('dusche')
    kl = z.finde('klo')
    # Badelatschen am Mattenrand
    if ma:
        p = platz(ma['x'] + ma['b'] / 2 + 8, ma['z'] - ma['t'] / 2 + 4, 9)
        if p:
            latschen(t, p[0], p[1], 0.25, rnd)
    # Stapelbecher (Badespielzeug) vor der Wanne
    if wa:
        p = platz(wa['x'] + wa['b'] / 2 + 12, wa['z'] + wa['t'] / 2 - 10, 6, y1=8)
        if p:
            stapelbecher(t, p[0], p[1], rnd)
    # Ersatzrollen neben dem Klo
    if kl:
        p = platz(kl['x'] - kl['b'] / 2 - 7, kl['z'] - kl['t'] / 2 + 6, 5, y1=12)
        if p:
            x, zz = p
            for (dx, dy) in ((-2.7, 0), (2.7, 0), (0, 5.5)):
                t.dreh(0, 0, [(0, 0), (2.6, 0), (2.7, 0.3), (2.7, 5.0), (2.6, 5.3), (0, 5.3)], 'Papierrolle', segs=18,
                       achse=((x + dx, dy + 2.7, zz - 2.6), (0, 0, 1)))
        p = platz(kl['x'] + kl['b'] / 2 + 6, kl['z'] - kl['t'] / 2 + 5, 3.5, y1=20)
        if p:
            x, zz = p
            t.dreh(x, zz, [(0, 0), (2.6, 0), (2.9, 1.0), (2.7, 9.0), (2.5, 9.0), (0, 1.0)], 'Weiss', segs=18)
            t.zylinder((x, 6, zz), (x + 0.3, 19, zz), 0.4, 'Chrom', segs=8)
            t.kugel((x + 0.32, 19.3, zz), 0.7, 'Chrom', segs=8, ringe=5)
    # Waage
    hk = z.finde('hocker')
    if hk:
        p = platz(hk['x'] - 30, hk['z'] + 25, 11, y1=3)
        if p:
            x, zz = p
            t.klotz(x, zz, 9, 10.5, 0, 1.6, 'Keramik2', r=3.0, fo=0.7, fu=0.3, n=4)
            t.klotz(x, zz - 6.5, 3.2, 1.4, 1.6, 1.68, 'Bildschirm', r=0.4, n=1, unten=False)
            for sx in (-1, 1):
                t.klotz(x + sx * 4.2, zz + 2.0, 3.0, 5.5, 1.6, 1.75, 'Gummi', r=1.5, n=3, unten=False)
    # Schwamm und Seife vor der Dusche, Pfützen und Perlen
    if du:
        p = platz(du['x'] + du['b'] / 2 + 10, du['z'] - du['t'] / 2 - 4, 4)
        if p:
            x, zz = p
            vs = t.klotz(x, zz, 3.2, 2.2, 0, 2.6, 'Schwamm', r=1.4, fo=0.9, fu=0.4, n=3, m=2, wulst=0.25)
            t.drehe(vs, (x, 0, zz), (0, 1, 0), 0.5)
        p = platz(du['x'] + du['b'] / 2 + 4, du['z'] + 2, 3)
        if p:
            x, zz = p
            t.kissen((x, 0.75, zz), (2.4, 0.75, 1.5), 'Seife', e=0.45, segs=14, ringe=7)
            for i in range(6):
                a = rnd.uniform(0, 2 * PI)
                r = rnd.uniform(0.3, 0.7)
                blase(t, (x + math.cos(a) * 2.6, 0.0, zz + math.sin(a) * 1.8), r, segs=7, unten=0.0)
    # Pfützen und Wasserperlen auf den Fliesen: rund um Dusche und Wanne
    zentren = []
    if du:
        zentren.append((du['x'] + du['b'] / 2 + 6, du['z'], 22))
    if wa:
        zentren.append((wa['x'] + wa['b'] / 2 + 6, wa['z'] + wa['t'] / 2 + 6, 18))
    if ma:
        zentren.append((ma['x'], ma['z'] + ma['t'] / 2 + 6, 20))
    for cx, cz, rr in zentren:
        for k in range(4):
            x, zz = cx + rnd.uniform(-rr, rr), cz + rnd.uniform(-rr, rr)
            gr = rnd.uniform(2.0, 4.5)
            if z.frei(x, zz, 0, 1, r=gr) and z.frei_moebel(x, zz, gr):
                pfuetze(t, x, zz, gr, rnd)
        pts = []
        for k in range(28):
            x, zz = cx + rnd.gauss(0, rr * 0.6), cz + rnd.gauss(0, rr * 0.6)
            r = rnd.uniform(0.2, 0.55)
            if 2 < x < z.B - 2 and 2 < zz < z.T - 2 and z.frei(x, zz, 0, 1, r=r) and z.frei_moebel(x, zz, r):
                pts.append(((x, 0.0, zz), (0, 1, 0), r))
        perlen(t, pts)
    # Perlen an den Wandfliesen rund um Wanne und Dusche
    pts = []
    if du and du['x'] - du['b'] / 2 < 20:
        for k in range(40):
            zz = rnd.uniform(du['z'] - du['t'] / 2, z.T - 2)
            pts.append(((0.02, rnd.uniform(3, FLIESEN_DUSCHE - 4), zz), (1, 0, 0), rnd.uniform(0.25, 0.6)))
        if z.T - (du['z'] + du['t'] / 2) < 20:
            for k in range(26):
                x = rnd.uniform(2, du['x'] + du['b'] / 2)
                pts.append(((x, rnd.uniform(3, FLIESEN_DUSCHE - 4), z.T - 0.02), (0, 0, -1), rnd.uniform(0.25, 0.6)))
    if wa and wa['z'] - wa['t'] / 2 < 30:
        for k in range(28):
            x = rnd.uniform(wa['x'] - wa['b'] / 2, wa['x'] + wa['b'] / 2)
            y = rnd.uniform(wa['h'] + 1, FLIESEN_H - 3)
            if x < 0 or not z.frei(x, 0.5, y - 1, y + 1, r=1):
                continue
            pts.append(((x, y, 0.02), (0, 0, 1), rnd.uniform(0.25, 0.55)))
    perlen(t, pts)


def pfuetze(t, x, zz, gr, rnd):
    n = 14
    rr = [gr * (0.75 + 0.35 * math.sin(k * 1.7 + rnd.uniform(0, 2)) + rnd.uniform(-0.1, 0.1)) for k in range(n)]
    pts = [(x + math.cos(2 * PI * k / n) * rr[k], zz + math.sin(2 * PI * k / n) * rr[k] * 0.8) for k in range(n)]
    oben = [t.bm.verts.new(V((px, 0.06, pz))) for px, pz in pts]
    unten = [t.bm.verts.new(V((px + (x - px) * 0.04, 0.0, pz + (zz - pz) * 0.04))) for px, pz in pts]
    mid = t.bm.verts.new(V((x, 0.07, zz)))
    for k in range(n):
        k1 = (k + 1) % n
        f = t.face([oben[k], oben[k1], mid], 'Pfuetze')
        f.normal_update()
        if f.normal.y < 0:
            f.normal_flip()
        f = t.face([unten[k], unten[k1], oben[k1], oben[k]], 'Pfuetze')


def latschen(t, x, zz, dreh, rnd):
    """Zwei Badelatschen: weiche Sohle (Fußform) mit breitem Riemen."""
    for i, (dx, dz, dr) in enumerate(((-3.6, 0, 0.12), (3.8, 1.8, -0.25))):
        a = dreh + dr
        cs, sn = math.cos(a), math.sin(a)
        def W(u, v, w):
            return V((x + dx + u * cs - w * sn, v, zz + dz + u * sn + w * cs))
        # Sohle als Loft entlang der Länge (w), Breite u nach Fußform
        ringe = []
        for k in range(9):
            s = k / 8
            w = -6.2 + 12.4 * s
            br = 2.1 + 0.55 * math.sin(PI * (0.15 + 0.85 * s)) - 0.4 * (1 - s) ** 2
            if s > 0.92 or s < 0.06:
                br *= 0.75
            ring = []
            for j in range(10):
                ph = 2 * PI * j / 10
                c, s_ = math.cos(ph), math.sin(ph)
                ring.append(W(br * math.copysign(abs(c) ** 0.6, c), 0.7 + 0.7 * math.copysign(abs(s_) ** 0.5, s_), w))
            ringe.append(ring)
        vs = [[t.bm.verts.new(p) for p in r] for r in ringe]
        fs = []
        for k in range(len(vs) - 1):
            for j in range(10):
                j1 = (j + 1) % 10
                fs.append(t.face([vs[k][j], vs[k][j1], vs[k + 1][j1], vs[k + 1][j]], 'Spielzeug3' if i == 0 else 'Spielzeug3'))
        fs.append(t.face(vs[0], 'Spielzeug3'))
        fs.append(t.face(list(reversed(vs[-1])), 'Spielzeug3'))
        bmesh.ops.recalc_face_normals(t.bm, faces=fs)
        # Riemen: Bogen quer über den Vorderfuß
        pfad = []
        for k in range(9):
            ph = PI * k / 8
            pfad.append(W(-2.9 * math.cos(ph), 1.3 + 2.4 * math.sin(ph), 1.8))
        tuch(t, pfad, W(0, 0, 1) - W(0, 0, 0), 4.0, 0.7, 'Weiss', welle=0.0, nb=4)


def stapelbecher(t, x, zz, rnd):
    """Drei Stapelbecher (Badespielzeug): zwei ineinander, einer umgekippt daneben."""
    mats = ['Spielzeug1', 'Spielzeug2', 'Spielzeug3', 'Spielzeug4']
    def becher(cx, cz, y0, r, h, mt):
        return t.dreh(cx, cz, [(0, y0), (r * 0.85, y0), (r, y0 + 0.4), (r * 1.15, y0 + h), (r * 1.05, y0 + h), (r * 0.92, y0 + 0.6),
                               (0, y0 + 0.5)], mt, segs=20)
    becher(x, zz, 0, 3.2, 4.2, mats[0])
    becher(x, zz, 1.2, 2.6, 4.0, mats[1])
    vs = becher(0, 0, 0, 2.2, 3.6, mats[3])
    rot = Matrix.Rotation(PI / 2, 3, 'Z')
    for v in vs:
        c = rot @ v.co
        v.co = V((x + 7 + c.x, c.y + 2.3, zz + 2.5 + c.z))
    t.drehe(vs, (x + 7, 0, zz + 2.5), (0, 1, 0), 0.7)


# ================================================================== Licht und Kameras
def auto_kamera(z):
    """Autoblick: aus Autohöhe über dem Wannenrand (dort fährt das Oval), schräg über das Schaumbad zum
    Handtuch-Tunnel und zum Fenster."""
    wa = z.finde('wanne')
    if not wa:
        return (z.B / 2, 2.0, z.T / 2)
    ein = wa.get('_oeffnung', (23, 6))[0]
    return (wa['x'] + wa['b'] / 2 - ein - 2, wa['h'] + 6.0, wa['z'] + wa['t'] / 2 - ein + 1)


def buehne(z, info):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.max_bounces = 8
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.transmission_bounces = 4
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    sc.view_settings.exposure = 0.0
    kul = bpy.data.collections['kulisse']
    # Welt: heller, warmer Morgenhimmel als Umgebungslicht
    w = bpy.data.worlds.new('Welt')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*srgb('#f8e4c8'), 1)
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
    # Morgenlicht durchs Milchglas: große Flächenleuchte direkt vor dem Fenster, weich und warm
    fx0, fx1, fy0, fy1 = info['fenster']
    l = bpy.data.lights.new('Fensterlicht', 'AREA')
    l.shape = 'RECTANGLE'
    l.size, l.size_y = (fx1 - fx0) * 1.0, (fy1 - fy0) * 1.0
    l.energy = float(os.environ.get('FENSTER', '6e5'))
    l.color = srgb('#ffd8a6')
    l.spread = math.radians(160)
    o = bpy.data.objects.new('Fensterlicht', l)
    o.location = bl(((fx0 + fx1) / 2, (fy0 + fy1) / 2, 1.5))
    # Flächenlicht strahlt nach -Z (Blender); Ziel: ins Zimmer (+z Spiel = -y Blender), etwas nach unten
    richtung = V((0.0, -0.35, 1.0)).normalized()
    o.rotation_euler = bl(richtung).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    kul.objects.link(o)
    # Ein Hauch Morgensonne: tief, warm, durch das Fenster (weich, da Milchglas)
    sonne = bpy.data.lights.new('Sonne', 'SUN')
    sonne.energy = float(os.environ.get('SONNE', '10'))
    sonne.color = srgb('#ffc98a')
    sonne.angle = math.radians(float(os.environ.get('SONNE_WINKEL', '10')))
    so = bpy.data.objects.new('Sonne', sonne)
    kul.objects.link(so)
    so.rotation_euler = bl(V((0.3, -1.0, 0.95)).normalized()).to_track_quat('-Z', 'Y').to_euler()
    # Raumlicht von oben (Decke)
    for name, pos, gr, en, farbe in [('Raumlicht', (z.B / 2, z.H - 2, z.T / 2), (z.B * 0.8, z.T * 0.8), 1.25e5, '#fff3e4')]:
        l = bpy.data.lights.new(name, 'AREA')
        l.shape = 'RECTANGLE'
        l.size, l.size_y = gr
        l.energy = en
        l.color = srgb(farbe)
        o = bpy.data.objects.new(name, l)
        o.location = bl(pos)
        kul.objects.link(o)
        o.visible_camera = False
        o.visible_glossy = False
        RAUMLICHT.append((l, l.energy))
    # Spiegelleuchte (warm)
    if 'leuchte' in SPIEGEL:
        l = bpy.data.lights.new('Spiegelleuchte', 'POINT')
        l.energy = float(os.environ.get('SPIEGELLICHT', '1.2e4'))
        l.color = srgb('#ffd6a0')
        l.shadow_soft_size = 6.0
        o = bpy.data.objects.new('Spiegelleuchte', l)
        o.location = bl(SPIEGEL['leuchte'])
        kul.objects.link(o)
    cam = bpy.data.cameras.new('Kamera')
    co = bpy.data.objects.new('Kamera', cam)
    kul.objects.link(co)
    sc.camera = co
    return co


def ansichten(z, info):
    """Überblick schräg von Südwest (Süd- und Westwand aus, so sind Wanne, Fenster und Spiegel zu sehen),
    Autoblick vom Wannenrand übers Schaumbad, Detail: Waschtisch mit Zahnputzbecher und beschlagenem Spiegel."""
    B, T, H = z.B, z.T, z.H
    out = {}
    out['ueberblick'] = dict(pos=(-B * 0.04, H * 3.7, T * 1.62), ziel=(B * 0.5, 5, T * 0.56), linse=29,
                             aus={'wand_s', 'wand_w', 'decke'}, raum=0.4)
    wa = z.finde('wanne')
    pos = z.auto_pos or auto_kamera(z)
    if wa:
        ein = wa.get('_oeffnung', (23, 6))[0]
        ziel = (wa['x'] - wa['b'] / 2 + ein - 1, wa['h'] + 2, wa['z'] - (wa['t'] / 2 - ein) * 0.6)
        out['auto'] = dict(pos=pos, ziel=ziel, linse=22, aus=set(), raum=1.0, belichtung=-0.45)
    wt = z.finde('waschtisch')
    if wt and wt.get('_becken'):
        bx, by, bz = wt['_becken']
        w = wand_richtung(z, wt)
        # von schräg vorn auf Becken, Becher und Spiegel
        quer = V((-w[1], 0, w[0]))
        ziel = (bx - w[0] * 2, by + 12, bz - w[1] * 2)
        pos = V((bx, by, bz)) - V((w[0], 0, w[1])) * 38 + quer * 20 + V((0, 15, 0))
        out['detail'] = dict(pos=tuple(pos), ziel=ziel, linse=36, aus=set(), dof=(None, 3.5), raum=1.0, belichtung=-0.25)
    for name in list(out):
        k = os.environ.get('BAD_' + name.upper())
        if k:
            k = [float(x) for x in k.split(',')]
            out[name] = dict(out[name], pos=tuple(k[0:3]), ziel=tuple(k[3:6]), linse=k[6] if len(k) > 6 else out[name]['linse'])
    if os.environ.get('BAD_AUS'):
        out['ueberblick']['aus'] = set(os.environ['BAD_AUS'].split(','))
    return out
