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
    # Im Spiel gibt es nur eine schwache Umgebungsspiegelung: reines Metall wäre dort fast schwarz
    metall = []
    for m in bpy.data.materials:
        if m.node_tree and MAT.get(m.name, {}).get('m', 0) > 0.5:
            e = m.node_tree.nodes['Principled BSDF'].inputs
            metall.append((e, e['Metallic'].default_value, e['Roughness'].default_value))
            e['Metallic'].default_value = 0.12 if m.name == 'Spiegel' else 0.4
            e['Roughness'].default_value = max(e['Roughness'].default_value, 0.22)
    _exportiere_alt(wurzel, pfad)
    for e, me, ra in metall:
        e['Metallic'].default_value, e['Roughness'].default_value = me, ra
    for m, b, mx, aus in SCHATTENFREI:
        m.node_tree.links.new(mx.outputs[0], aus.inputs['Surface'])


_muster_alt = muster
SPIEGEL = {}   # Mitte und Größe des Spiegels (für den Wisch-Fleck im Beschlag), wird in wanddeko gesetzt


def muster(m, b, sp):
    art = sp['mu']
    if art not in ('fliese', 'frottee', 'flausch', 'beschlag', 'schwamm', 'schaum', 'wasser', 'kies', 'koernig', 'stein', 'putz'):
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
    elif art in ('wasser', 'kies', 'koernig', 'stein', 'putz'):
        # nur für die Renderbilder: zweite Farbe als weiche Flecken bzw. Körner (im Spiel zeichnet muster.js)
        if art == 'kies':
            tx = N.new('ShaderNodeTexVoronoi'); tx.inputs['Scale'].default_value = 0.9
            wert = tx.outputs['Color']
        else:
            tx = N.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = {'wasser': 0.35, 'koernig': 3.0}.get(art, 0.9)
            tx.inputs['Detail'].default_value = 4
            wert = tx.outputs['Fac']
        L.new(tc.outputs['Object'], tx.inputs['Vector'])
        rp = N.new('ShaderNodeMapRange')
        rp.inputs['From Min'].default_value, rp.inputs['From Max'].default_value = (0.1, 0.9) if art == 'kies' else (0.45, 0.75)
        L.new(wert, rp.inputs['Value'])
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        L.new(rp.outputs['Result'], mix.inputs['Factor'])
        mix.inputs['A'].default_value, mix.inputs['B'].default_value = c1, c2
        aus = mix.outputs['Result']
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


def flasche(t, cx, cz, y0, h, r, mat, deckel='Weiss', art=0, segs=13):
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


def schaumwolke(t, z, cx, cz, y0, R, H, rnd, segs=14, ringe=7, mat='Schaum'):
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
    nb = int(12 + R * 1.5)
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
    if r < 1.4:                                     # kleine Bläschen brauchen wenige Flächen
        segs, stufen = min(segs, 7), min(stufen, 3)
        if r < 0.75:
            segs, stufen = 6, 2
    prof = []
    for i in range(stufen + 1):
        ph = math.asin(unten) + (PI / 2 - math.asin(unten)) * i / stufen
        prof.append((math.cos(ph) * r if i < stufen else 0.0, math.sin(ph) * r * 0.88))
    vs = t.dreh(0, 0, prof, mat, segs=segs, achse=(V(mitte), (0, 1, 0)))
    t.weich(vs)                                     # rund schattieren, trotz weniger Segmente
    return vs


def perlen(t, punkte, mat='Perle'):
    """Wasserperlen: kleine, flache Tropfen; punkte = [(Mitte, Normale, Radius)]. Jede vierte entfällt (Dreiecke)."""
    punkte = [p for k, p in enumerate(punkte) if k % 4]
    for p, nn, r in punkte:
        nn = V(nn).normalized()
        vs = t.dreh(0, 0, [(1.0, -0.05), (0, 0.55)] if r < 0.4 else [(1.0, -0.05), (0.7, 0.4), (0, 0.55)], mat, segs=6, achse=((0, 0, 0), (0, 1, 0)))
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
    # 'Meer' ist deckend mit bewegtem Wassermuster: im Spiel lebendiger als eine durchsichtige Scheibe
    t.klotz(cx, cz, hb - ein - 0.4, ht - ein - 0.4, wasser - 1.2, wasser, 'Meer', r=max(r_o - 0.8, 1.0), n=5)
    oh, ot = hb - ein - 1.5, ht - ein - 1.5     # Innenmaß an der Wasserlinie (Platz für Schaum)
    rnd = random.Random(27)
    def drin(x, zz, r):
        return abs(x - cx) < oh - r * 0.6 and abs(zz - cz) < ot - r * 0.6
    # Spielzeugboot: zwischen den Schaumbergen, leicht schräg
    bx, bz = cx + oh * 0.02, cz + ot * 0.18
    m['_boot'], m['_bootdreh'] = (bx, bz), math.atan2(-(ht - ein), -(hb - ein)) + PI / 2 + 0.25     # das Boot selbst schaukelt: deko_wanne
    # Schaumberge an den Rändern und in den Ecken, das Boot bleibt frei
    berge = [(-0.62, -0.42, 11), (0.62, -0.5, 9.5), (-0.9, 0.5, 6), (0.94, 0.72, 5)]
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
        tuch(t, pfad, f, laenge + 1, 0.8, 'Frottee2', welle=0.9, wellen=4.0, nb=22,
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
        breit = B * (math.sin(PI * (0.18 + 0.815 * s)) ** 0.6) * (1 - 0.55 * max(0, s - 0.55) / 0.45)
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
    t.rohr(pts, 0.9, 'Weide2', n=6, deckel=False)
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
    t.zylinder(a, b, r, mat, segs=16)
    if spirale:
        ax = (b - a).normalized()
        h = V((0, 1, 0))
        u = ax.cross(h).normalized()
        w = ax.cross(u)
        pts = []
        for k in range(11):
            ph = k / 10 * 1.8 * 2 * PI
            rr = r * 0.15 + r * 0.7 * k / 10
            pts.append(b + ax * 0.15 + (u * math.cos(ph) + w * math.sin(ph)) * rr)
        t.rohr(pts, r * 0.08, mat, n=3, deckel=False)


def handtuch_stapel(t, R, u, w, y0, n, breite, tiefe, mats, dicke=1.6, rnd=None):
    rnd = rnd or random.Random(1)
    y = y0
    for i in range(n):
        du = rnd.uniform(-0.6, 0.6)
        R.klotz(t, u + du, w, breite / 2, tiefe / 2, y, y + dicke, mats[i % len(mats)], r=0.8, fo=dicke * 0.4, fu=dicke * 0.35, n=2, m=1)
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


def pflanze_rund(t, z, cx, y0, cz, gr, rnd, n=9):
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
        vs = t.dreh(0, 0, [(0, -0.08), (rr, 0.0), (rr * 0.95, 0.1), (0, 0.16)], 'BlattHell' if i % 3 else 'Blatt', segs=8,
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
    m['_belegt'] = [(u, w, 7.2) for u, w in becken] + [(q[0], q[1], 3.4) for q in benutzt]
    m['_beckenorte'] = becken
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
    for k in range(21):
        a = 2 * PI * k / 20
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
        t.dreh(kopf_x, zm, [(0, 106.5), (7.5, 106.5), (8.2, 107.2), (8.0, 108.0), (1.5, 108.6), (0, 108.7)], 'Chrom', segs=24)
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
            if schaumwolke(t, z, x, zz, -0.5, rnd.uniform(3.5, 5.0), rnd.uniform(3.0, 4.5), rnd, segs=14, ringe=6):
                z.kram.append((x, zz, 5.5))     # die Insel daneben hält Abstand
                break
    for i in range(26):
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
    kies_in_freiraum(z)
    MAUS.clear()
    loch = mausloch_platz(z)
    if loch:
        MAUS['loch'] = loch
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
    oeff = {'n': [(fx0, fx1, fy0, fy1)] + ([(tuer[0], tuer[1], 0, tuer_h)] if tuer else []), 's': [(loch[0], loch[1], 0, loch[2])] if loch else [], 'w': [], 'o': []}
    z.fenster, z.tuer = (fx0, fx1, fy0, fy1), tuer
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
    plaene(z)           # die großen Szenen suchen sich zuerst ihren Platz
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
        p = platz(wa['x'] + wa['b'] / 2 + 14, wa['z'] - 30, 6, y1=8)
        if p:
            stapelbecher(t, p[0], p[1], rnd)
    # Ersatzrollen neben dem Klo
    if kl:
        p = platz(kl['x'] - kl['b'] / 2 - 7, kl['z'] - kl['t'] / 2 + 6, 5, y1=12)
        if p:
            x, zz = p
            for (dx, dy) in ((-2.7, 0), (2.7, 0), (0, 5.5)):
                t.dreh(0, 0, [(0, 0), (2.6, 0), (2.7, 0.3), (2.7, 5.0), (2.6, 5.3), (0, 5.3)], 'Papierrolle', segs=14,
                       achse=((x + dx, dy + 2.7, zz - 2.6), (0, 0, 1)))
        p = platz(kl['x'] + kl['b'] / 2 + 6, kl['z'] - kl['t'] / 2 + 5, 3.5, y1=20)
        if p:
            x, zz = p
            t.dreh(x, zz, [(0, 0), (2.6, 0), (2.9, 1.0), (2.7, 9.0), (2.5, 9.0), (0, 1.0)], 'Weiss', segs=18)
            t.zylinder((x, 6, zz), (x + 0.3, 19, zz), 0.4, 'Chrom', segs=8)
            t.kugel((x + 0.32, 19.3, zz), 0.7, 'Chrom', segs=8, ringe=5)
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
    leben_und_deko(z)


def pfuetze(t, x, zz, gr, rnd):
    n = 14
    rr = [gr * (0.75 + 0.35 * math.sin(k * 1.7 + rnd.uniform(0, 2)) + rnd.uniform(-0.1, 0.1)) for k in range(n)]
    pts = [(x + math.cos(2 * PI * k / n) * rr[k], zz + math.sin(2 * PI * k / n) * rr[k] * 0.8) for k in range(n)]
    oben = [t.bm.verts.new(V((px, 0.1, pz))) for px, pz in pts]
    unten = [t.bm.verts.new(V((px + (x - px) * 0.04, 0.0, pz + (zz - pz) * 0.04))) for px, pz in pts]
    mid = t.bm.verts.new(V((x, 0.11, zz)))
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


# =====================================================================================================================
# Deko und Leben: Pflanzen, Verzierungen, Bewegtes, Leuchtendes, Reaktionen und kleine Entdeckungen
# Aufbau: Materialien → Formhelfer (blatt, topf, kerze …) → Dinge (ente, waschmaschine …) → plaene (Plätze vergeben)
# → leben_und_deko (alles aufstellen). Plätze kommen immer über z.frei, die Wünsche richten sich nach den Möbeln.
# =====================================================================================================================
MAT.update({
    'Kies':         dict(f='#f3c3d8', r=0.75, k=0.3, mu='kies', f2='#c9d8f6'),        # Kiesbetten = Badesalz
    'Badesalz1':    dict(f='#f2a9c4', r=0.7, k=0.3, mu='kies', f2='#fbe0ea'),
    'Badesalz2':    dict(f='#8fcfe6', r=0.7, k=0.3, mu='kies', f2='#e2f6fb'),
    'Badesalz3':    dict(f='#c3b1ea', r=0.7, k=0.3, mu='kies', f2='#f0eafc'),
    'Badesalz4':    dict(f='#a9dcb4', r=0.7, k=0.3, mu='kies', f2='#eefae6'),
    'Kiesel':       dict(f='#d9cbb6', r=0.7, mu='kies', f2='#8f8a80'),
    'Kieselstein':  dict(f='#a8a49b', r=0.45, k=0.4, mu='stein', f2='#d6cfc2'),
    'Meer':         dict(f='#5fc2cc', r=0.08, k=1.0, mu='wasser', f2='#b4ebe8'),       # Badewasser, bewegt sich im Spiel
    'MeerKlein':    dict(f='#86d0dc', r=0.08, k=1.0, mu='wasser', f2='#c9f1f0'),
    'Wasserring':   dict(f='#ffffff', r=0.1, a=0.55, d=True),
    'WasserKlar':   dict(f='#7fd4e2', r=0.05, k=1.0, a=0.42),
    'Nass':         dict(f='#a9b9b4', r=0.04, k=1.0, a=0.42),
    'Ente':         dict(f='#ffd52e', r=0.35, k=0.6), 'Schnabel': dict(f='#f5822a', r=0.4, k=0.4),
    'EnteRosa':     dict(f='#f79bb4', r=0.35, k=0.6), 'EnteBlau': dict(f='#6fc3e8', r=0.35, k=0.6),
    'UBoot':        dict(f='#e4583e', r=0.25, k=0.8), 'UBootHell': dict(f='#fbe7c4', r=0.3, k=0.6),
    'Bullauge':     dict(f='#fff0c0', r=0.3, e=('#ffd680', 2.0)),
    'PflanzeD':     dict(f='#2f7d4a', r=0.4, k=0.35, d=True), 'PflanzeH': dict(f='#63b552', r=0.42, k=0.35, d=True),
    'PflanzeB':     dict(f='#2c7a68', r=0.4, k=0.4, d=True), 'PflanzeG': dict(f='#a9c94a', r=0.45, k=0.3, d=True),
    'Ader':         dict(f='#a5d67c', r=0.5, d=True), 'Silberblatt': dict(f='#a9c4ae', r=0.7, d=True),
    'Bogen':        dict(f='#3e7f55', r=0.4, k=0.3, d=True), 'BogenRand': dict(f='#d8d873', r=0.45, k=0.3, d=True),
    'BogenDunkel':  dict(f='#2a5f43', r=0.4, k=0.3, d=True),
    'Orchidee1':    dict(f='#f6a8cf', r=0.5, s=0.4, d=True), 'Orchidee2': dict(f='#fdf3f8', r=0.5, s=0.4, d=True),
    'Orchidee3':    dict(f='#d33f8c', r=0.5, d=True), 'Bluetengelb': dict(f='#ffd23e', r=0.6, d=True),
    'Farbe1':       dict(f='#e8604c', r=0.35, k=0.5), 'Farbe2': dict(f='#f6c344', r=0.35, k=0.5),
    'Farbe3':       dict(f='#3b97c9', r=0.35, k=0.5), 'Farbe4': dict(f='#55b48c', r=0.35, k=0.5),
    'Farbe5':       dict(f='#9a7fd1', r=0.35, k=0.5), 'Farbe6': dict(f='#fbf5e8', r=0.4, k=0.4),
    'TopfBlau':     dict(f='#2f7fa8', r=0.2, k=0.8), 'TopfWeiss': dict(f='#f7efe1', r=0.25, k=0.7),
    'TopfRosa':     dict(f='#ee9a8c', r=0.3, k=0.6), 'TopfSenf': dict(f='#e6b04a', r=0.3, k=0.6),
    'Seil':         dict(f='#e6d2a8', r=0.95, mu='strick'), 'Netz': dict(f='#c9ac78', r=0.95, d=True),
    'Stoff1':       dict(f='#ef7f6b', r=0.9, s=0.7, mu='stoff', d=True), 'Stoff2': dict(f='#4aa7b8', r=0.9, s=0.7, mu='stoff', d=True),
    'Stoff3':       dict(f='#fbf3e2', r=0.9, s=0.7, mu='stoff', d=True), 'Stoff4': dict(f='#f3bf4a', r=0.9, s=0.7, mu='stoff', d=True),
    'Streifen':     dict(f='#f9f2e4', r=0.9, s=0.6, mu='streifen', f2='#e4705c', d=True),
    'RingelRot':    dict(f='#e35a4a', r=0.9, s=0.8, mu='ringel', f2='#fbf0da'), 'RingelBlau': dict(f='#3a83c4', r=0.9, s=0.8, mu='ringel', f2='#f7dc7a'),
    'RingelGruen':  dict(f='#4aa873', r=0.9, s=0.8, mu='ringel', f2='#fbf0da'), 'RingelLila': dict(f='#8d6fc6', r=0.9, s=0.8, mu='ringel', f2='#f7b7c6'),
    'Papier1':      dict(f='#fbf8ef', r=0.8, d=True), 'Papier2': dict(f='#f5917c', r=0.8, d=True), 'Papier3': dict(f='#7cc4e4', r=0.8, d=True),
    'Papier4':      dict(f='#f8d86a', r=0.8, d=True),
    'Geraet':       dict(f='#fbf9f4', r=0.25, k=0.6), 'GeraetGrau': dict(f='#c9d0d4', r=0.35, k=0.4),
    'GeraetMint':   dict(f='#8ccfc0', r=0.25, k=0.7), 'GeraetRot': dict(f='#d9543f', r=0.25, k=0.8),
    'Trommel':      dict(f='#5b6670', r=0.5), 'Dunkel': dict(f='#2c2a30', r=0.8),
    'Birne':        dict(f='#ffdf9a', r=0.4, e=('#ffc861', 3.6)), 'BirneRosa': dict(f='#ffb3a0', r=0.4, e=('#ff8f78', 3.0)),
    'BirneBlau':    dict(f='#a8e4ff', r=0.4, e=('#7fd4ff', 3.0)), 'BirneGruen': dict(f='#b8ffb0', r=0.4, e=('#7dff86', 3.2)),
    'LampeRot':     dict(f='#ff7a5a', r=0.4, e=('#ff5a3c', 3.4)), 'Mauslicht': dict(f='#ffe2a8', r=0.6, e=('#ffcb74', 2.4)),
    'Strahl':       dict(f='#fff2c4', r=1.0, a=0.2, d=True, e=('#ffe6a0', 1.6)),
    'Nachtlicht':   dict(f='#ffd9c2', r=0.5, e=('#ffb68a', 2.6)),
    'Salzlampe':    dict(f='#f59a6a', r=0.7, e=('#ff8a4e', 1.9), mu='stein', f2='#ffd0a8'),
    'Seestern':     dict(f='#ee8347', r=0.8, mu='koernig', f2='#f8c08a'), 'Seestern2': dict(f='#e8b04a', r=0.8, mu='koernig', f2='#f8e0a0'),
    'Muschel2':     dict(f='#f3b9b0', r=0.35, k=0.5, d=True), 'Muschel3': dict(f='#f7ead2', r=0.35, k=0.5, d=True),
    'Sand':         dict(f='#f1d79c', r=0.95, mu='koernig', f2='#d9b46c'), 'Kork': dict(f='#c99a62', r=0.85, mu='koernig', f2='#9a6c3c'),
    'Fell':         dict(f='#a7abb4', r=0.95, s=1.0, mu='frottee'), 'FellDunkel': dict(f='#686d79', r=0.95, s=1.0, mu='frottee'),
    'FellHell':     dict(f='#f6f1e8', r=0.95, s=1.0, mu='frottee'),
    'Schnecke':     dict(f='#dcb98a', r=0.5, k=0.4), 'Haus1': dict(f='#c9713f', r=0.35, k=0.6), 'Haus2': dict(f='#e2ad55', r=0.35, k=0.6),
    'Fluegel1':     dict(f='#3f8fe0', r=0.6, d=True), 'Fluegel2': dict(f='#ffb23e', r=0.6, d=True), 'Fluegel3': dict(f='#c9f0ff', r=0.2, a=0.55, d=True),
    'Kaefer':       dict(f='#e03a2c', r=0.25, k=0.8), 'Faden': dict(f='#f6f8fa', r=0.5, a=0.65, d=True),
    'Tropfen':      dict(f='#e8fbff', r=0.05, k=1.0, e=('#bfeaff', 0.5)),
    'Rohputz':      dict(f='#a98a72', r=0.95, mu='putz', f2='#7f6350'), 'Zuckerwand': dict(f='#f6e3c0', r=0.9, mu='streifen', f2='#f0c9a4'),
    'Fisch1':       dict(f='#ff8a3c', r=0.35, k=0.6, d=True), 'Fisch2': dict(f='#ffd24a', r=0.35, k=0.6, d=True), 'Fisch3': dict(f='#5aa8f0', r=0.35, k=0.6, d=True),
    'Kamm':         dict(f='#c77b45', r=0.35, k=0.6), 'Kupfer': dict(f='#d98a5c', r=0.25, m=1.0),
    'GlasBad':      dict(f='#cfeef4', r=0.05, k=1.0, a=0.34, d=True),
    'Kreide':       dict(f='#ffffff', r=0.95, d=True), 'Laub': dict(f='#d8a63e', r=0.7, d=True),
    'FlieseHell':   dict(f='#d6efe8', r=0.2, k=0.6), 'Schwamm2': dict(f='#f59ab0', r=0.95, mu='schwamm', f2='#d9708c'),
    'Schwamm3':     dict(f='#7fcf9a', r=0.95, mu='schwamm', f2='#57a874'), 'Boden2': dict(f='#d8a06a', r=0.6, mu='holz', f2='#b07c48'),
})
MAT['Schwamm'].update(f2='#d9a52e')
MAT['Schaum'].update(f2='#dfeef0')


# ------------------------------------------------------------------ Formhelfer
def lebt(name, ort, *arten, eltern=None, kante=38):
    return Teil(name, ursprung=ort, leben=list(arten), eltern=eltern, kante=kante)


def nah(tut, radius=24, **k):
    return dict(art='nah', tut=tut, radius=radius, **k)


class gestellt:
    """with gestellt(t, (x, y, z), dreh): alles, was darin um den Nullpunkt gebaut wird, wird danach gedreht und
    hingestellt. kipp = (Achse, Winkel) vorher um den Nullpunkt, gr = Maßstab."""

    def __init__(self, t, ort, dreh=0.0, kipp=None, gr=1.0):
        self.t, self.ort, self.dreh, self.kipp, self.gr = t, V(ort), dreh, kipp, gr

    def __enter__(self):
        self.n = len(self.t.bm.verts)
        return self.t

    def __exit__(self, *a):
        m = Matrix.Rotation(-self.dreh, 3, V((0, 1, 0)))     # positiv: +x wandert nach +z (wie im Plan)
        if self.kipp:
            m = m @ Matrix.Rotation(self.kipp[1], 3, V(self.kipp[0]).normalized())
        for v in list(self.t.bm.verts)[self.n:]:
            v.co = m @ (v.co * self.gr) + self.ort


def dir_(a, y=0.0):
    return V((math.cos(a), y, math.sin(a)))


def blatt(t, basis, ri, L, B, mat, ader=None, haengen=0.3, falte=0.25, n=4, form='oval', roll=0.0):
    """Blatt mit Faltung an der Mittelrippe, hängender Spitze und heller Ader. form: oval, lanz, herz, spatel."""
    basis, d = V(basis), V(ri).normalized()
    s = d.cross(V((0, 1, 0)))
    s = s.normalized() if s.length > 1e-3 else V((1, 0, 0))
    nn = s.cross(d).normalized()
    if roll:
        r = Matrix.Rotation(roll, 3, d)
        s, nn = r @ s, r @ nn
    def breit(u):
        if form == 'lanz':
            return math.sin(PI * (0.08 + 0.92 * u) ** 0.7) ** 0.8
        if form == 'herz':
            return min(1.0, 0.55 + 2.2 * u) * (1 - u ** 2.4) ** 0.8
        if form == 'spatel':
            return min(1.0, 0.25 + 1.0 * u) * (1 - u ** 5) ** 0.6
        return math.sin(PI * (0.06 + 0.94 * u) ** 0.85) ** 0.75
    def mid(u):
        return basis + d * (L * u) - V((0, haengen * L * u * u, 0))
    reihen, alle = [], []
    for i in range(n + 1):
        u = i / n
        m = mid(u)
        if i == n:
            reihen.append([t.bm.verts.new(m)])
        else:
            w = B * max(0.08, breit(u))
            reihen.append([t.bm.verts.new(m - s * w + nn * falte * w), t.bm.verts.new(m), t.bm.verts.new(m + s * w + nn * falte * w)])
        alle += reihen[-1]
    fs = []
    for a, b in zip(reihen, reihen[1:]):
        if len(b) == 1:
            fs += [t.face([a[0], a[1], b[0]], mat), t.face([a[1], a[2], b[0]], mat)]
        else:
            fs += [t.face([a[0], a[1], b[1], b[0]], mat), t.face([a[1], a[2], b[2], b[1]], mat)]
    if ader:
        q = []
        for i in range(n + 1):
            u = i / n
            m, w = mid(u) + nn * (0.03 + 0.03 * B), B * 0.09 * (1 - u * 0.8) + 0.02
            q.append((t.bm.verts.new(m - s * w), t.bm.verts.new(m + s * w)))
        for a, b in zip(q, q[1:]):
            fs.append(t.face([a[0], a[1], b[1], b[0]], ader))
    for f in fs:
        f.normal_update()
        if f.normal.dot(nn) < 0:
            f.normal_flip()
    t.weich(alle)
    return mid(1.0)


def wedel(t, basis, az, L, mats, neig=0.9, haengen=0.75, paare=9, fl=0.3, fb=0.035, vf=0.35, pruef=None, stiel='Stiel', nackt=0.12):
    """Gefiederter Wedel (Farn, Palme): Mittelrippe im Bogen, Fiedern paarweise. neig = Steigung am Fuß.
    pruef(p) -> bool lässt Fiedern weg, die in eine Strecke ragen würden."""
    d = dir_(az)
    def mid(u):
        return V(basis) + d * (L * (u * 0.55 + u * u * 0.4)) + V((0, L * (neig * u - haengen * u ** 2.2), 0))
    m = 7
    pts = [mid(i / m) for i in range(m + 1)]
    if pruef and not all(pruef(p) for p in pts[1:]):
        return False
    t.rohr(pts, [L * 0.012 * (1.2 - i / m) + 0.02 for i in range(m + 1)], stiel, n=3, deckel=False)
    q = d.cross(V((0, 1, 0))).normalized()
    alle = []
    for k in range(paare):
        u = nackt + (1 - nackt) * (k + 0.5) / paare
        p = mid(u)
        tg = (mid(min(1, u + 0.02)) - mid(u - 0.02)).normalized()
        hoch = q.cross(tg)
        if hoch.y < 0:
            hoch = -hoch
        ll = L * fl * math.sin(PI * (0.18 + 0.80 * u)) ** 0.7
        for sg in (-1, 1):
            r = (q * sg + tg * vf + V((0, -0.12, 0))).normalized()
            e = p + r * ll - V((0, ll * 0.25, 0))
            a = p + r * ll * 0.4 + tg * L * fb + hoch * L * fb * 0.4
            b = p + r * ll * 0.4 - tg * L * fb + hoch * L * fb * 0.4
            vs = [t.bm.verts.new(c) for c in (p, a, e, b)]
            f = t.face(vs, mats[k % len(mats)])
            f.normal_update()
            if f.normal.dot(hoch) < 0:
                f.normal_flip()
            alle.append(f)
    return True


def topf(t, x, z_, y, r, h, mat='Terrakotta', rand=True, segs=18, erde=True, band=None):
    """Blumentopf mit Rand, Untersetzer-Fuge und Erde. Gibt die Höhe der Erde zurück."""
    if rand:
        prof = [(0, y), (r * 0.72, y), (r * 0.94, y + h * 0.78), (r, y + h * 0.78), (r * 1.03, y + h * 0.8), (r * 1.03, y + h), (r * 0.9, y + h), (r * 0.86, y + h * 0.86)]
    else:
        prof = [(0, y), (r * 0.7, y), (r * 0.95, y + h * 0.25), (r * 1.0, y + h * 0.6), (r * 0.9, y + h), (r * 0.8, y + h), (r * 0.8, y + h * 0.88)]
    t.dreh(x, z_, prof, mat, segs=segs)
    if band:
        t.dreh(x, z_, [(r * 0.86, y + h * 0.42), (r * 0.9, y + h * 0.42), (r * 0.94, y + h * 0.58), (r * 0.9, y + h * 0.58)], band, segs=segs)
    ye = y + h * 0.88
    if erde:
        t.dreh(x, z_, [(r * 0.88, ye - 0.1), (r * 0.5, ye + 0.12), (0, ye + 0.25)], 'Erde', segs=segs)
    return ye


def kerze(t, x, z_, y, r, h, mat='Kerze', glas=False):
    """Kerze mit weichem Rand und Docht; gibt den Ort der Flamme zurück."""
    if glas:
        t.dreh(x, z_, [(0, y), (r * 1.25, y), (r * 1.3, y + h * 1.35), (r * 1.2, y + h * 1.35), (r * 1.12, y + 0.3), (0, y + 0.3)], 'Glas', segs=10)
        y += 0.32
    t.dreh(x, z_, [(0, y), (r, y), (r, y + h - 0.35), (r * 0.8, y + h), (r * 0.6, y + h - 0.25), (0, y + h - 0.35)], mat, segs=10)
    t.zylinder((x, y + h - 0.4, z_), (x, y + h + 0.35, z_), 0.09, 'Dunkel', segs=5)
    return V((x, y + h + 0.3, z_))


def flamme(t, p, gr=1.0):
    t.dreh(0, 0, [(0, 0), (0.34 * gr, 0.35 * gr), (0.4 * gr, 0.7 * gr), (0.2 * gr, 1.35 * gr), (0, 1.9 * gr)], 'Flamme', segs=8, achse=(p, (0, 1, 0)))


def kerzen(z, name, liste, t, schein=16, phase=0.0):
    """Kerzengruppe: Wachs fest in t, die Flammen zusammen als flackerndes Ding mit einem weichen Lichthof."""
    orte = [kerze(t, *k) for k in liste]
    m = sum(orte, V((0, 0, 0))) / len(orte)
    f = lebt(name, m, dict(art='licht', wie='flacker', von=0.45, bis=1.0, phase=phase),
             dict(art='schein', farbe='#ffb45e', groesse=schein, staerke=0.42, wie='flacker', phase=phase))
    for p in orte:
        flamme(f, p)


def flaeche(t, pts, mat, oben=(0, 1, 0)):
    """Ebenes Vieleck, Vorderseite zeigt nach oben (bzw. in Richtung oben)."""
    f = t.face([t.bm.verts.new(V(p)) for p in pts], mat)
    f.normal_update()
    if f.normal.dot(V(oben)) < 0:
        f.normal_flip()
    return f


def platte(t, umriss, dick, mat, abb):
    """Dicke Platte aus einem Umriss [(u, v)]; abb(u, v, w) -> Weltpunkt, w = 0 … dick."""
    a = [t.bm.verts.new(abb(u, v, 0.0)) for u, v in umriss]
    b = [t.bm.verts.new(abb(u, v, dick)) for u, v in umriss]
    n = len(a)
    fs = [t.face(a, mat), t.face(b, mat)] + [t.face([a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]], mat) for k in range(n)]
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    return a + b


def rohrring(t, m, r, dick, mat, n=20, m2=6, achse='y'):
    q = {'y': lambda a: (math.cos(a) * r, 0, math.sin(a) * r), 'z': lambda a: (math.cos(a) * r, math.sin(a) * r, 0),
         'x': lambda a: (0, math.cos(a) * r, math.sin(a) * r)}[achse]
    e = 0.866 * dick
    t.dreh(0, 0, [(r - dick, 0), (r - dick / 2, e), (r + dick / 2, e), (r + dick, 0), (r + dick / 2, -e), (r - dick / 2, -e), (r - dick, 0)] if dick > 0.2 else
           [(r - dick, 0), (r + dick / 2, e), (r + dick / 2, -e), (r - dick, 0)], mat, segs=n,
           achse=(m, {'y': (0, 1, 0), 'z': (0, 0, 1), 'x': (1, 0, 0)}[achse]))


def fleck(t, x, z_, rx, rz, mat, rnd, y=0.1, n=18, rauh=0.12):
    """Flacher organischer Fleck (Pfütze, Sand, Badesalz-Haufenrand)."""
    ph = [rnd.uniform(0, 6) for _ in range(3)]
    def rr(a):
        return 1 + rauh * (math.sin(2 * a + ph[0]) + 0.6 * math.sin(3 * a + ph[1]) + 0.4 * math.sin(5 * a + ph[2]))
    ring = [(x + math.cos(a) * rx * rr(a), z_ + math.sin(a) * rz * rr(a)) for a in [2 * PI * k / n for k in range(n)]]
    c = t.bm.verts.new(V((x, y, z_)))
    a = [t.bm.verts.new(V((px, y, pz))) for px, pz in ring]
    b = [t.bm.verts.new(V((x + (px - x) * 1.03, 0.005, z_ + (pz - z_) * 1.03))) for px, pz in ring]
    fs = []
    for k in range(n):
        k1 = (k + 1) % n
        fs += [t.face([a[k], a[k1], c], mat), t.face([b[k], b[k1], a[k1], a[k]], mat)]
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    for f in fs:
        if f.normal.y < -0.5:
            f.normal_flip()
    t.weich(fs)


def haufen(t, x, z_, r, h, mat, rnd, y=0.0, n=14):
    """Flacher Kegelhaufen (Badesalz, Sand) mit unregelmäßigem Rand."""
    ph = rnd.uniform(0, 6)
    vs = t.dreh(x, z_, [(r, y + 0.01), (r * 0.7, y + h * 0.38), (r * 0.35, y + h * 0.82), (0, y + h)], mat, segs=n)
    for v in vs:
        a = math.atan2(v.co.z - z_, v.co.x - x)
        f = 1 + 0.12 * math.sin(3 * a + ph) + 0.07 * math.sin(5 * a)
        v.co.x, v.co.z = x + (v.co.x - x) * f, z_ + (v.co.z - z_) * f
    t.weich(vs)


def seestern(t, p, r, mat, nn=(0, 1, 0), dreh=0.0):
    """Fünfarmiger Seestern, auf der Mittellinie der Arme erhaben."""
    nn = V(nn).normalized()
    a0 = V((1, 0, 0)) if abs(nn.x) < 0.9 else V((0, 0, 1))
    u = nn.cross(a0).normalized()
    w = nn.cross(u)
    p = V(p)
    def q(a, rr, h):
        return t.bm.verts.new(p + (u * math.cos(a) + w * math.sin(a)) * rr + nn * h)
    c = q(0, 0, r * 0.3)
    fs = []
    aussen, grat, tal = [], [], []
    for k in range(5):
        a = dreh + 2 * PI * k / 5
        aussen.append((q(a - 0.13, r * 0.92, 0), q(a, r, r * 0.05), q(a + 0.13, r * 0.92, 0)))
        grat.append(q(a, r * 0.5, r * 0.24))
        tal.append(q(a + PI / 5, r * 0.36, 0))
    for k in range(5):
        l, s, re_ = aussen[k]
        g, t0, t1 = grat[k], tal[k - 1], tal[k]
        fs += [t.face(v, mat) for v in ([t0, l, g], [l, s, g], [s, re_, g], [re_, t1, g], [t0, g, c], [g, t1, c])]
    for f in fs:
        f.normal_update()
        if f.normal.dot(nn) < 0:
            f.normal_flip()
    t.weich(fs)


def kiesel(t, x, z_, r, rnd, y=0.0, mat='Kieselstein'):
    fein = mat != 'Kieselstein'
    t.kugel((x, y + r * 0.45, z_), r, mat, segs=10 if fein else 6, ringe=6 if fein else 4, skala=(rnd.uniform(0.9, 1.25), rnd.uniform(0.5, 0.7), rnd.uniform(0.8, 1.1)))


def schneckenhaus_muschel(t, p, r, mat, dreh=0.0):
    """Turmschnecke: gewundener Kegel, liegt auf der Seite."""
    with gestellt(t, p, dreh):
        pts, rr = [], []
        for k in range(23):
            s = k / 22
            a = s * 3.6 * 2 * PI
            q = r * 0.62 * (1 - s) ** 1.1
            pts.append((r * 2.4 * s, r * 0.62 + math.cos(a) * q * 0.55, math.sin(a) * q * 0.55))
            rr.append(max(0.05, q * 0.75))
        t.rohr(pts, rr, mat, n=6, seite=(1, 0, 0))


def ente_bauen(t, x, y, z_, gr=1.0, dreh=0.0, mat='Ente'):
    """Badeente: runder Leib mit Stups-Schwanz, Flügelchen, Kopf und kleiner Schnabelwulst. Ohne Augen, ohne Mund."""
    with gestellt(t, (x, y, z_), dreh, gr=gr):
        ringe = []
        for i in range(9):
            s = i / 8
            u = -2.6 + 5.0 * s
            r = 1.75 * math.sin(PI * (0.06 + 0.9 * s)) ** 0.62
            yy = 1.25 + 0.95 * max(0, 0.45 - s) ** 1.4 * 2.2 + 0.1 * s
            ringe.append([V((u, yy + math.sin(2 * PI * k / 10) * r * 0.8, math.cos(2 * PI * k / 10) * r)) for k in range(10)])
        t.weich(t.loft(ringe, mat))
        t.kugel((1.35, 3.75, 0), 1.38, mat, segs=11, ringe=7)
        t.kissen((2.75, 3.55, 0), (0.75, 0.26, 0.62), 'Schnabel', e=0.8, segs=10, ringe=5)
        for sg in (-1, 1):
            vs = t.kissen((-0.4, 1.9, sg * 1.62), (1.3, 0.72, 0.34), mat, e=0.9, segs=8, ringe=5)
            t.drehe(vs, (-0.4, 1.9, sg * 1.62), (0, 0, 1), -0.3)


def papierboot(t, x, y, z_, mat, gr=1.0, dreh=0.0, wimpel=None):
    """Gefaltetes Papierschiffchen; Bug zeigt nach +x."""
    with gestellt(t, (x, y, z_), dreh, gr=gr):
        for sg in (-1, 1):
            k0, k1, bug, heck, m = (-1.7, -0.3, 0), (1.7, -0.3, 0), (3.3, 1.7, 0), (-3.3, 1.7, 0), (0, 1.25, sg * 1.25)
            for f in ((k0, k1, m), (k1, bug, m), (k0, m, heck)):
                flaeche(t, f, mat, oben=(0, 0.2, sg))
            for f in (((-1.7, 0.9, 0), m, (0, 3.1, 0.02 * sg)), ((1.7, 0.9, 0), (0, 3.1, 0.02 * sg), m)):
                flaeche(t, f, mat, oben=(0, 0.3, sg))
        if wimpel:
            t.zylinder((0, 2.8, 0), (0, 4.9, 0), 0.07, 'HolzBad', segs=5)
            flaeche(t, ((0, 4.8, 0), (0, 3.9, 0), (-1.4, 4.35, 0.15)), wimpel, oben=(0, 0, 1))


def faehnchen(t, x, z_, h, mat, rnd, y=0.0, neig=0.08):
    """Wattestäbchen mit Papierfahne, steckt in einem Klecks Zahnpasta."""
    a = rnd.uniform(0, 6)
    kopf = V((x + math.cos(a) * h * neig, y + h, z_ + math.sin(a) * h * neig))
    t.dreh(x, z_, [(0.9, y), (0.8, y + 0.35), (0.35, y + 0.7), (0, y + 0.8)], 'Schaum', segs=10)
    t.zylinder((x, y, z_), kopf, 0.13, 'Farbe6', segs=6)
    t.kissen(kopf, (0.32, 0.6, 0.32), 'Borste', e=0.9, segs=8, ringe=6)
    q = kopf - V((0, 0.7, 0))
    pts = []
    for k in range(4):
        u = k / 3
        w = math.sin(u * 4) * 0.35
        pts.append((q + V((u * 3.0, -u * 0.35, w)), q + V((u * 3.0, -1.9 + u * 0.35, w))))
    for (a0, b0), (a1, b1) in zip(pts, pts[1:]):
        flaeche(t, (a0, a1, b1, b0), mat, oben=(0, 0, 1))


def socke_haengend(t, p, mat, gr=1.0, seite=1):
    """Socke an der Leine: Bündchen oben, Ferse und Spitze in Weiß, Fuß zeigt nach ±x."""
    p = V(p)
    P = [(0, 0), (0, -1.6), (0, -5.2), (0.15, -7.2), (0.9, -8.6), (2.4, -9.1), (4.0, -9.2), (5.0, -9.1)]
    R_ = [0.5, 0.5, 0.48, 0.52, 0.6, 0.52, 0.5, 0.3]
    q = [p + V((u * seite * gr, v * gr, 0)) for u, v in P]
    qs = V((0, 0, 1))
    # in der Wäscheebene breit, quer dazu dünn
    def stueck(i0, i1, mt):
        ringe = []
        for i in range(i0, i1 + 1):
            tg = (q[min(i + 1, 7)] - q[max(i - 1, 0)]).normalized()
            w = qs.cross(tg)
            ringe.append([q[i] + w * math.cos(2 * PI * k / 8) * R_[i] * 2.7 * gr + qs * math.sin(2 * PI * k / 8) * R_[i] * gr for k in range(8)])
        t.weich(t.loft(ringe, mt))
    stueck(0, 1, 'SockeBund')
    stueck(1, 3, mat)
    stueck(3, 5, 'SockeBund')
    stueck(5, 6, mat)
    stueck(6, 7, 'SockeBund')


def klammer(t, x, y, z_, mat):
    t.klotz(x, z_ - 0.32, 0.32, 0.22, y - 1.1, y + 0.9, mat, r=0.1, n=1)
    t.klotz(x, z_ + 0.32, 0.32, 0.22, y - 1.1, y + 0.9, mat, r=0.1, n=1)


def glas_mit(t, x, z_, y, r, h, inhalt, voll=0.75, deckel='Kork', schleife=None, segs=12):
    """Vorratsglas mit Badesalz oder Kugeln, Korkdeckel, Stoffband."""
    if inhalt.startswith('Badesalz'):
        t.dreh(x, z_, [(0, y + 0.3), (r * 0.9, y + 0.3), (r * 0.9, y + h * voll - 0.3), (r * 0.5, y + h * voll + 0.2), (0, y + h * voll + 0.35)], inhalt, segs=segs)
    else:
        rnd = random.Random(int(x * 7 + z_))
        rk = r * 0.42
        for k in range(8):
            a = k * 2.4
            t.kugel((x + math.cos(a) * r * 0.42, y + 0.4 + rk + (k // 3) * rk * 1.5, z_ + math.sin(a) * r * 0.42), rk, 'Bade%d' % (k % 4 + 1), segs=7, ringe=4)
    t.dreh(x, z_, [(0, y), (r * 0.94, y), (r, y + 0.4), (r, y + h * 0.82), (r * 0.8, y + h * 0.92), (r * 0.8, y + h)], 'GlasBad', segs=segs)
    if deckel:
        t.dreh(x, z_, [(0, y + h * 0.93), (r * 0.72, y + h * 0.93), (r * 0.86, y + h * 1.0), (r * 0.86, y + h * 1.12), (0, y + h * 1.13)], deckel, segs=segs)
    if schleife:
        t.dreh(x, z_, [(r * 0.82, y + h * 0.84), (r * 0.98, y + h * 0.87), (r * 0.82, y + h * 0.9)], schleife, segs=segs)
        for sg in (-1, 1):
            for v in (-1, 1):       # Schleifchen aus zwei Dreiecken
                flaeche(t, [(x, y + h * 0.87, z_ + v * r * 1.02), (x + sg * r * 0.7, y + h * 0.87 + r * 0.26, z_ + v * r * 0.98), (x + sg * r * 0.7, y + h * 0.87 - r * 0.26, z_ + v * r * 0.98)], schleife, oben=(0, 0, v))


# ------------------------------------------------------------------ Pflanzen
def pf_palme(z, t, x, zz, rnd):
    """Große Kentiapalme im geflochtenen Übertopf; zwei Wedelgruppen wiegen sich gegeneinander."""
    t.dreh(x, zz, [(0, 0), (6.2, 0), (7.4, 2.5), (7.8, 7), (7.0, 11.5), (6.5, 11.5), (6.7, 9.8), (0, 9.8)], 'Weide2', segs=28, welle=(0.02, 14))
    rohrring(t, (x, 11.4, zz), 6.9, 0.55, 'Weide2', n=28)
    for sg in (-1, 1):
        t.rohr([(x + sg * 7.0, 9.6, zz - 1.6), (x + sg * 9.0, 11.6, zz - 0.9), (x + sg * 9.0, 11.6, zz + 0.9), (x + sg * 7.0, 9.6, zz + 1.6)], 0.4, 'Weide2', n=6)
    t.dreh(x, zz, [(6.6, 9.9), (3, 10.3), (0, 10.5)], 'Erde', segs=18)
    for k in range(5):
        a = k * 1.3
        t.rohr([(x + math.cos(a) * 1.8, 10, zz + math.sin(a) * 1.8), (x + math.cos(a) * 1.5, 18, zz + math.sin(a) * 1.5),
                (x + math.cos(a) * 1.9, 27 + k, zz + math.sin(a) * 1.9)], [0.75, 0.6, 0.45], 'Stiel', n=6)
    pr = lambda p: z.frei(p.x, p.z, p.y - 2, p.y + 1, r=1.5) and 2 < p.x < z.B - 2 and 2 < p.z < z.T - 2 and p.y < z.H - 3
    w = lebt('palmenkrone', (x, 12, zz), dict(art='pendel', achse=(0.4, 0, 1), winkel=1.8, periode=5.2),
                 nah('wackel', 34, winkel=3.5, achse=(0, 0, 1), dauer=2.4, takt=1.4))
    for g in range(2):
        for k in range(7):
            a = 2 * PI * (k * 2 + g) / 14 + rnd.uniform(-0.15, 0.15)
            b = (x + math.cos(a) * 1.4, 24 + rnd.uniform(0, 6), zz + math.sin(a) * 1.4)
            L = rnd.uniform(27, 34) if k % 2 else rnd.uniform(21, 26)
            for kurz in (1.0, 0.75, 0.55):
                if wedel(w, b, a, L * kurz, ('PflanzeD', 'PflanzeH', 'PflanzeD'), neig=rnd.uniform(1.15, 1.6) if k % 2 else 0.95, haengen=1.0, paare=13, fl=0.42, fb=0.03,
                         vf=0.75, pruef=pr, nackt=0.25):
                    break


def pf_farn(z, t, x, zz, y, gr, rnd, name=None, n=15, frei=True, paare=9):
    """Schwertfarn: viele überhängende Wedel. name = eigenes Ding, das beim Vorbeifahren raschelt."""
    w = lebt(name, (x, y, zz), dict(art='pendel', achse=(1, 0, 0.3), winkel=1.6, periode=4.1), nah('wackel', 28, winkel=5, dauer=1.8, takt=2.6)) if name else t
    pr = (lambda p: z.frei(p.x, p.z, p.y - 1.5, p.y + 1, r=1.2)) if frei else None
    for k in range(n):
        a = k * 2.39996 + rnd.uniform(-0.2, 0.2)
        L = gr * rnd.uniform(0.75, 1.1)
        for kurz in (1.0, 0.7):
            if wedel(w, (x + math.cos(a) * 0.5, y, zz + math.sin(a) * 0.5), a, L * kurz, ('PflanzeH', 'PflanzeH', 'PflanzeG'), neig=rnd.uniform(0.75, 1.5), haengen=rnd.uniform(0.9, 1.25), paare=paare,
                     fl=0.2, fb=0.036, vf=0.25, pruef=pr, nackt=0.1):
                break


def pf_bogenhanf(z, t, x, zz, y, h, rnd, n=11):
    """Bogenhanf: aufrechte, leicht gedrehte Schwertblätter mit gelbem Rand und dunklen Querbändern."""
    for k in range(n):
        a = k * 2.4
        d = 0.6 + 0.5 * (k % 4)
        H = h * rnd.uniform(0.6, 1.0)
        neig = dir_(a) * rnd.uniform(0.02, 0.16)
        dr = rnd.uniform(0, PI)
        m = 6
        rows, alle = [], []
        for i in range(m + 1):
            u = i / m
            c = V((x, y - 0.3, zz)) + dir_(a) * d + V((0, H * u, 0)) + neig * H * u * u
            w = H * 0.062 * (0.75 + 0.8 * u) * (1 - u ** 5) + 0.02
            q = dir_(dr + u * 0.7)
            tief = dir_(dr + u * 0.7 + PI / 2) * w * 0.35
            rows.append([t.bm.verts.new(c + q * (w * f) - tief * (1 - abs(f))) for f in (-1, -0.74, 0, 0.74, 1)])
            alle += rows[-1]
        for i, (r0, r1) in enumerate(zip(rows, rows[1:])):
            for j in range(4):
                t.face([r0[j], r0[j + 1], r1[j + 1], r1[j]], 'BogenRand' if j in (0, 3) else ('BogenDunkel' if (i + k) % 2 else 'Bogen'))
        t.weich(alle)


def pf_orchidee(t, x, zz, y, rnd, farbe='Orchidee1', az=0.4, gr=1.0, eltern_teil=None):
    """Schmetterlingsorchidee: ledrige Riemenblätter, gebogener Blütenstiel mit Stab, sechs Blüten. Der Stiel darf eigenes Ding sein."""
    for k in range(5):
        a = az + PI / 2 + (k % 2) * PI + rnd.uniform(-0.4, 0.4)
        blatt(t, (x, y + 0.2 * k, zz), dir_(a, 0.55), 5.6 * gr * rnd.uniform(0.8, 1.05), 1.35 * gr, 'PflanzeD', 'Ader', haengen=0.55, falte=0.3, n=4, form='spatel')
    w = eltern_teil or t
    d = dir_(az)
    pts = [V((x, y, zz)) + d * (gr * p[0]) + V((0, gr * p[1], 0)) for p in ((0, 0), (0.2, 5), (0.9, 9.5), (2.8, 12.8), (5.6, 14.0), (8.2, 13.2), (9.8, 11.4))]
    w.rohr(pts, [0.2 * gr] * 5 + [0.14 * gr, 0.08 * gr], 'Stiel', n=5)
    w.zylinder((x, y, zz), V((x, y + 11.5 * gr, zz)) + d * 1.0 * gr, 0.1 * gr, 'HolzBad', segs=5)
    q = d.cross(V((0, 1, 0)))
    for k in range(6):
        s = 0.5 + 0.5 * k / 5
        i = s * 6
        j = min(5, int(i))
        p = pts[j].lerp(pts[j + 1], i - j)
        sg = 1 if k % 2 else -1
        nn = (q * sg * 0.8 + d * 0.45 + V((0, -0.05, 0))).normalized()
        c = p + nn * 0.7 * gr - V((0, 0.5 * gr, 0))
        r = (1.75 - 0.12 * k) * gr
        hoch = (V((0, 1, 0)) - nn * nn.y).normalized()
        quer = nn.cross(hoch)
        for m_, (wi, ll, bb) in enumerate(((0, 1.0, 0.36), (2.1, 0.95, 0.34), (-2.1, 0.95, 0.34), (1.15, 1.05, 0.62), (-1.15, 1.05, 0.62))):
            ri = hoch * math.cos(wi) + quer * math.sin(wi)
            vs = [c, c + ri * r * ll * 0.45 + ri.cross(nn) * r * bb + nn * 0.12 * r, c + ri * r * ll + nn * 0.02, c + ri * r * ll * 0.45 - ri.cross(nn) * r * bb + nn * 0.12 * r]
            f = flaeche(w, [v + nn * (0.03 * (m_ > 2)) for v in vs], farbe, oben=nn)
        w.kugel(c + nn * 0.2 * r - hoch * 0.18 * r, 0.24 * r, 'Orchidee3', segs=6, ringe=4)
        w.kugel(c + nn * 0.3 * r + hoch * 0.05 * r, 0.11 * r, 'Bluetengelb', segs=5, ringe=3)


def ranke(z, t, start, az, laenge, rnd, mats=('PflanzeH', 'PflanzeD'), gr=1.5, abst=2.2, wand=None):
    """Hängende Efeutute-Ranke mit Herzblättern. Bricht ab, bevor sie eine Strecke berührt."""
    p = V(start)
    d = dir_(az)
    pts = [p, p + d * 1.6 + V((0, 0.8, 0)), p + d * 3.0 - V((0, 0.8, 0))]
    y = pts[-1].y
    k = 0
    while y > p.y - laenge:
        k += 1
        y -= 2.6
        q = p + d * (3.2 + 0.5 * math.sin(k * 1.1 + az)) + d.cross(V((0, 1, 0))) * 0.7 * math.sin(k * 0.8 + az * 2)
        q.y = y
        if y < 1.5 or not z.frei(q.x, q.z, y - 3, y + 2, r=2.5):
            break
        pts.append(q)
    t.rohr(pts, 0.13, 'Stiel', n=3, deckel=False)
    ges, k = 0.0, 0
    for a, b in zip(pts[1:], pts[2:]):
        ges += (b - a).length
        while ges > abst:
            ges -= abst
            k += 1
            c = a.lerp(b, 0.5)
            wi = az + (1.15 if k % 2 else -1.15) + rnd.uniform(-0.4, 0.4)
            g = gr * rnd.uniform(0.8, 1.15) * (1 - 0.35 * k * abst / (laenge + 8))
            blatt(t, c, dir_(wi, -0.25), g * 1.9, g * 0.78, mats[k % len(mats)], 'Ader' if k % 2 else None, haengen=0.5, falte=0.18, n=3, form='herz')


def pf_efeutute(z, t, x, zz, y, rnd, ranken=((0.5, 22),), krone=9, gr=1.7):
    for k in range(krone):
        a = k * 2.39996
        blatt(t, (x + math.cos(a) * 0.8, y, zz + math.sin(a) * 0.8), dir_(a, 0.9), gr * rnd.uniform(2.0, 2.8), gr * 0.85, ('PflanzeH', 'PflanzeD', 'PflanzeG')[k % 3], 'Ader', haengen=0.5, falte=0.2, n=4, form='herz')
    for a, l in ranken:
        ranke(z, t, (x, y, zz), a, l, rnd, gr=gr)


def ampel(z, name, x, zz, y, rnd, topfmat='TopfWeiss', art='tute', ranken=(), phase=0.0):
    """Makramee-Hängeampel an der Decke, pendelt ganz leicht um den Deckenhaken."""
    H = z.H
    t = lebt(name, (x, H, zz), dict(art='pendel', achse=(0.5, 0, 1), winkel=1.3, periode=6.0, phase=phase))
    t.dreh(x, zz, [(0, H - 1.6), (0.5, H - 1.5), (0.9, H - 0.4), (0.9, H - 0.02)], 'Messing', segs=10)
    kn = V((x, y + 17, zz))
    t.zylinder((x, H - 1.5, zz), kn, 0.2, 'Seil', segs=5)
    t.kugel(kn, 0.75, 'HolzBad', segs=8, ringe=5)
    for k in range(4):
        a = PI / 4 + k * PI / 2
        t.rohr([kn, V((x, y + 7.5, zz)) + dir_(a) * 5.0, V((x, y + 4, zz)) + dir_(a) * 5.15, V((x, y - 1, zz)) + dir_(a) * 3.0, V((x, y - 3, zz))], 0.17, 'Seil', n=4, deckel=False)
        for a2 in (a - 0.45, a + 0.45):
            t.rohr([V((x, y + 6.5, zz)) + dir_(a) * 5.05, V((x, y + 3.2, zz)) + dir_(a2) * 4.75, V((x, y + 1.0, zz)) + dir_(a2) * 4.4], 0.12, 'Seil', n=3, deckel=False)
    t.kugel((x, y - 3.2, zz), 0.7, 'HolzBad', segs=8, ringe=5)
    for k in range(7):
        a = k * 0.9
        t.rohr([(x, y - 3.5, zz), (x + math.cos(a) * 0.5, y - 6, zz + math.sin(a) * 0.5), (x + math.cos(a) * 0.8, y - 9 - (k % 3), zz + math.sin(a) * 0.8)], 0.12, 'Seil', n=3)
    ye = topf(t, x, zz, y, 4.8, 7.5, topfmat, rand=False, band='TopfSenf' if topfmat != 'TopfSenf' else 'TopfWeiss')
    if art == 'farn':
        pf_farn(z, t, x, zz, ye, 13, rnd, n=12, paare=8)
        pf_efeutute(z, t, x, zz, ye, rnd, ranken=ranken, krone=0)
    else:
        pf_efeutute(z, t, x, zz, ye + 0.3, rnd, ranken=ranken, krone=11)
    return t


def tillandsie(t, p, gr, rnd, n=13, blueten=True):
    """Luftpflanze: silbrige, gebogene Schmalblätter."""
    p = V(p)
    for k in range(n):
        a = k * 2.4
        blatt(t, p, dir_(a, rnd.uniform(0.4, 1.8)), gr * rnd.uniform(0.75, 1.1), gr * 0.085, 'Silberblatt', None, haengen=rnd.uniform(0.3, 0.8), falte=0.5, n=4, form='lanz')
    if blueten:
        t.dreh(0, 0, [(0, 0), (0.09 * gr, 0.3 * gr), (0.05 * gr, 0.7 * gr), (0, 0.85 * gr)], 'Orchidee3', segs=6, achse=(p, (0.1, 1, 0.1)))


def pf_monstera(z, t, x, zz, y, rnd, name, blaetter=7, hoch=24):
    w = lebt(name, (x, y, zz), dict(art='pendel', achse=(0.3, 0, 1), winkel=1.4, periode=5.6), nah('wackel', 30, winkel=4, dauer=2.0, takt=1.8))
    nn = 0
    for k in range(blaetter * 3):
        a = k * 2.39996 + 0.6
        h = hoch * (0.45 + 0.6 * ((k * 0.37) % 1))
        L = 8.5 * rnd.uniform(0.85, 1.1)
        q = V((x, y + h, zz)) + dir_(a) * (3.5 + 2.5 * ((k * 0.61) % 1))
        e = q + dir_(a) * L
        if not (3 < e.x < z.B - 3 and 3 < e.z < z.T - 3 and z.frei(e.x, e.z, q.y - 6, q.y + 4, r=4) and z.frei(q.x, q.z, q.y - 4, q.y + 4, r=4)):
            continue
        w.rohr([(x, y, zz), V((x, y + h * 0.6, zz)) + dir_(a) * 1.2, q], [0.4, 0.32, 0.24], 'Stiel', n=5)
        blatt_monstera(w, q, dir_(a), L, L * 0.48, 'PflanzeD' if k % 3 else 'PflanzeH', haengen=0.55, n=3)
        nn += 1
        if nn >= blaetter:
            break


def pf_calathea(t, x, zz, y, gr, rnd, n=11):
    """Korbmarante: ovale Blätter mit heller Ader und rötlicher Unterseite (hier: zwei Grüntöne)."""
    for k in range(n):
        a = k * 2.4
        q = V((x, y + gr * rnd.uniform(0.35, 0.95), zz)) + dir_(a) * gr * 0.22
        t.rohr([(x, y, zz), q], 0.14, 'Stiel', n=3, deckel=False)
        blatt(t, q, dir_(a, 0.7), gr * 0.75, gr * 0.21, 'PflanzeB' if k % 2 else 'PflanzeD', 'Ader', haengen=0.45, falte=0.22, n=5)


# ------------------------------------------------------------------ Badewanne: ein kleines Meer
def deko_wanne(z, wa, fest):
    ein, r_o = wa['_oeffnung']
    h, cx, cz = wa['h'], wa['x'], wa['z']
    hb, ht = wa['b'] / 2, wa['t'] / 2
    oh, ot = hb - ein - 1.5, ht - ein - 1.5
    w = h - 4.8
    rnd = random.Random(77)
    # Segelboot auf den Wellen
    bx, bz = wa['_boot']
    b = lebt('segelboot', (bx, w, bz), dict(art='schweb', hub=0.35, periode=3.4), dict(art='pendel', achse=(1, 0, 0.4), winkel=5, periode=4.2),
             nah('wackel', 40, winkel=7, achse=(1, 0, 0), dauer=2.2, takt=1.2))
    boot(b, bx, bz, w, dreh=wa['_bootdreh'], gr=1.15)
    # Badeente mit Seemannstuch
    ex, ez = cx + oh * 0.36, cz - ot * 0.12
    e = lebt('badeente', (ex, w, ez), dict(art='schweb', hub=0.3, periode=2.6, phase=0.4), dict(art='pendel', achse=(0.3, 0, 1), winkel=4, periode=3.1),
             nah('huepf', 34, hub=1.6, dauer=1.4))
    ente_bauen(e, ex, w - 0.9, ez, gr=1.35, dreh=2.6)
    # U-Boot: taucht langsam auf und ab, die Schraube dreht
    ux, uz = cx - oh * 0.52, cz + ot * 0.35
    u = lebt('uboot', (ux, w, uz), dict(art='schweb', hub=0.8, periode=7.0), dict(art='pendel', achse=(0, 0, 1), winkel=2.5, periode=7.0, phase=0.25))
    dr = -0.35
    with gestellt(u, (ux, w, uz), dr):
        u.dreh(0, 0, [(0, -5.6), (1.0, -5.3), (2.1, -3.6), (2.5, -1), (2.5, 1.6), (2.1, 3.8), (1.2, 5.0), (0, 5.4)], 'UBoot', segs=16, achse=((0, 0.1, 0), (1, 0, 0)),
               mats=['UBootHell', 'UBoot', 'UBoot', 'UBoot', 'UBoot', 'UBoot', 'UBootHell'])
        u.klotz(0.2, 0, 1.7, 1.05, 2.0, 4.3, 'UBootHell', r=1.0, fo=0.4, n=3)
        u.rohr([(0.6, 4.0, 0), (0.6, 6.4, 0), (0.75, 6.9, 0), (1.7, 7.0, 0)], 0.27, 'Messing', n=8)
        u.zylinder((1.6, 7.0, 0), (1.95, 7.0, 0), 0.42, 'Messing', segs=10)
        for sg in (-1, 1):
            for uu in (-1.7, 0.4, 2.4):
                rr = 2.45
                nn = V((0, 0.55, sg)).normalized()
                p = V((uu, 0.1, 0)) + nn * rr * (0.97 if uu < 2 else 0.9)
                u.dreh(0, 0, [(0.8, -0.15), (0.78, 0.2), (0.55, 0.25), (0.5, 0.1)], 'Messing', segs=12, achse=(p, nn))
                u.dreh(0, 0, [(0.52, 0.1), (0.3, 0.2), (0, 0.24)], 'Bullauge', segs=12, achse=(p, nn))
            u.klotz(-4.2, sg * 1.9, 0.9, 1.0, -0.1, 0.25, 'UBootHell', r=0.4, fo=0.1, n=2, m=1)
        u.klotz(-4.4, 0, 0.8, 0.15, 0.6, 2.9, 'UBootHell', r=0.1, fo=0.4, n=1)
    heck = V((ux, w + 0.1, uz)) + dir_(dr) * -5.8
    s = lebt('uboot_schraube', heck, dict(art='dreh', achse=tuple(dir_(dr)), tempo=5.0), eltern='uboot')
    with gestellt(s, heck, dr):
        s.kugel((0, 0, 0), 0.4, 'Messing', segs=8, ringe=5)
        for k in range(3):
            a = 2 * PI * k / 3
            q = V((0, math.cos(a), math.sin(a)))
            s.kissen(q * 1.0, (0.16, 0.35 + 0.65 * abs(q.y), 0.35 + 0.65 * abs(q.z)), 'Messing', e=0.9, segs=8, ringe=5)
    # Treibende Schauminseln
    inseln = [(cx - oh * 0.08, cz + ot * 0.62, 2.7, 9, 1.6), (cx + oh * 0.6, cz + ot * 0.5, 2.3, 5, 1.6)]
    for k, (ix, iz, r, wx, wz) in enumerate(inseln):
        pk = [[ix + math.cos(a) * wx, w, iz + math.sin(a) * wz] for a in [2 * PI * j / 8 for j in range(8)]]
        i = lebt('schauminsel%d' % (k + 1), pk[0], dict(art='bahn', punkte=pk, tempo=0.9 - 0.15 * k, blick=False, phase=k * 0.3))
        for j in range(9):
            a, d = j * 2.4, r * 0.85 * math.sqrt(j / 9)
            q = r * (0.62 - 0.35 * j / 9) * rnd.uniform(0.85, 1.15)
            blase(i, (pk[0][0] + math.cos(a) * d, w + q * 0.25 + (0.5 * r if j < 2 else 0), pk[0][2] + math.sin(a) * d), q, segs=8, unten=-0.4, stufen=4)
    # Schwanenhals: steigt zwischen Wand und Strecke auf, schwingt über die Bahn und tropft ins Wasser
    fx = cx + oh * 0.25
    fz = cz - ht + 3.6
    ende = cz - ht + ein + 5.5
    if z.frei(fx, fz, h, h + 24, r=2.0) and z.frei(fx, ende, h - 3, h + 24, r=2.0):
        fest.dreh(fx, fz, [(0, h), (2.6, h), (2.6, h + 0.5), (1.4, h + 1.0), (1.3, h + 4), (0, h + 4)], 'Messing', segs=16)
        m, r = (fz + ende) / 2, (ende - fz) / 2
        oben = h + 15.5
        pts = [(fx, h + 3, fz), (fx, oben, fz)] + [(fx, oben + math.sin(a) * r * 0.62, m - math.cos(a) * r) for a in [PI * k / 10 for k in range(1, 10)]] + [(fx, oben, ende), (fx, oben - 2.0, ende)]
        fest.rohr(pts, 0.95, 'Messing', n=10, seite=(1, 0, 0))
        fest.dreh(fx, ende, [(0, oben - 2.6), (1.25, oben - 2.6), (1.3, oben - 1.4), (0.95, oben - 1.0)], 'Messing', segs=12)
        for sg in (-1, 1):
            hx = fx + sg * 5.2
            if z.frei(hx, fz, h, h + 7, r=1.8):
                fest.dreh(hx, fz, [(0, h), (1.7, h), (1.7, h + 0.4), (0.7, h + 0.8), (0.6, h + 3), (0, h + 3)], 'Messing', segs=12)
                for a in (0, PI / 2):
                    d = dir_(a + 0.4) * 1.8
                    fest.zylinder(V((hx, h + 3.3, fz)) - d, V((hx, h + 3.3, fz)) + d, 0.36, 'Porzellan', segs=8, rund=0.12)
                fest.kugel((hx, h + 3.6, fz), 0.6, 'Farbe1' if sg < 0 else 'Farbe3', segs=8, ringe=5, skala=(1, 0.6, 1))
        fall = oben - 2.7 - w
        knoten('wannenhahn_tropfen', (fx, oben - 2.7, ende), dict(art='teilchen', sorte='tropfen', menge=0.5, weit=0, groesse=1.5, auf=fall / 24.2))
        for k in range(1):
            ring = lebt('tropfring%d' % (k + 1), (fx, w + 0.09, ende), dict(art='puls', von=0.25, bis=1.0, periode=1.7, phase=k * 0.5))
            ring.dreh(fx, ende, [(2.2 + k * 0.7, w + 0.08), (2.5 + k * 0.7, w + 0.1)], 'Wasserring', segs=24)
    # Kerzen in den Ecken des Wannenrands (außerhalb der Kurven)
    k = 0
    for sx, sz in ((1, 1), (1, -1), (-1, 1)):
        px, pz = cx + sx * (hb - 4.6), cz + sz * (ht - 4.6)
        gruppe = [(px, pz, h, 1.7, 5.5, 'Kerze'), (px - sx * 0.3, pz - sz * 3.6 + sz * 0.3, h, 1.2, 3.2, 'TopfRosa'), (px - sx * 3.5, pz + sz * 0.2, h, 1.3, 4.0, 'Kerze')]
        gruppe = [g for g in gruppe if z.frei(g[0], g[1], h, h + 7, r=g[3])]
        if gruppe:
            kerzen(z, 'wannenkerzen%d' % (k + 1), gruppe, fest, schein=13, phase=0.3 * k)
            k += 1
            for a in range(4):
                qx, qz = px + sx * rnd.uniform(-0.5, 2.8), pz + sz * rnd.uniform(-0.5, 2.8)
                if all(math.hypot(qx - g[0], qz - g[1]) > g[3] + 0.8 for g in gruppe) and z.frei(qx, qz, h, h + 2, r=0.8):
                    kiesel(fest, qx, qz, rnd.uniform(0.5, 0.8), rnd, y=h)
    # Seestern, Muscheln und Rosenblüten auf dem Rand hinten
    for k, (px, art) in enumerate(((cx - oh * 0.75, 'stern'), (cx - oh * 0.35, 'turm'), (cx - oh * 0.1, 'muschel'), (cx + oh * 0.75, 'stern2'), (cx + oh * 1.0, 'turm'))):
        pz = cz - ht + 3.4
        if not z.frei(px, pz, h, h + 3, r=2.4):
            continue
        if art.startswith('stern'):
            seestern(fest, (px, h + 0.02, pz), 2.5, 'Seestern' if art == 'stern' else 'Seestern2', dreh=k)
        elif art == 'turm':
            schneckenhaus_muschel(fest, (px, h, pz), 1.3, 'Muschel3' if k % 2 else 'Muschel2', dreh=0.5 + k)
        else:
            muschel(fest, px, h, pz, 2.2, dreh=0.3)
    # Seifenblasen steigen auf, Glitzern auf den Wellen
    knoten('wannenblasen1', (cx - oh * 0.35, w + 4, cz - ot * 0.2), dict(art='teilchen', sorte='blasen', menge=1.4, weit=12, groesse=1.5, auf=1.5, dauer=1.6))
    knoten('wannenglitzern', (cx, w + 0.4, cz), dict(art='teilchen', sorte='blasen', menge=1.0, weit=oh * 0.7, groesse=1.0, auf=1.2, dauer=1.4), dict(art='teilchen', sorte='funkeln', menge=1.4, weit=oh * 0.8, groesse=1.1, farbe='#ffffff'))


def deko_wannenlager(z, t, x, zz, rnd):
    """Unterwasser-Lager am Wannenfuß: Waschlappen-Zelt zwischen Zahnbürsten, Teelicht als Lagerfeuer, Muscheltisch, Korkhocker."""
    # Zelt: First aus einer Zahnbürste auf zwei gekreuzten Paaren
    with gestellt(t, (x, 0, zz), 0.25):
        for su in (-4.2, 4.2):
            for sg in (-1, 1):
                t.zylinder((su, 0, sg * 3.6), (su, 7.4, -sg * 0.35), 0.28, 'Farbe3' if su < 0 else 'Farbe1', segs=7)
        t.zylinder((-5.6, 6.95, 0), (5.6, 6.95, 0), 0.26, 'Farbe2', segs=7)
        n = 8
        for sg in (-1, 1):
            pf = [(0, 7.25, 0.05 * sg), (0, 6.7, 0.75 * sg), (0, 4.2, 1.9 * sg), (0, 2.0, 3.0 * sg), (0, 0.35, 3.9 * sg), (0, 0.2, 4.8 * sg)]
            tuch(t, pf, (1, 0, 0), 8.0, 0.3, 'Frottee1' if sg > 0 else 'Frottee1', welle=0.25, wellen=2.0, nb=n,
                 streifen=[(-0.45, -0.32, 'Frottee4'), (0.32, 0.45, 'Frottee4')])
        # Schlafsack aus einem Wattepad-Röllchen
        t.kissen((0.3, 0.75, 0.2), (3.2, 0.7, 1.2), 'Frottee3', e=0.6, segs=12, ringe=6)
        t.kissen((3.0, 1.0, 0.2), (0.8, 0.5, 1.1), 'Frottee4', e=0.6, segs=10, ringe=6)
    p = V((x + 1.5, 0, zz + 8.3))
    t.dreh(p.x, p.z, [(0, 0), (1.9, 0), (2.0, 1.3), (1.85, 1.3), (1.8, 0.4), (0, 0.4)], 'GeraetGrau', segs=16)
    t.dreh(p.x, p.z, [(0, 0.4), (1.78, 0.4), (1.78, 0.95), (0, 0.9)], 'Kerze', segs=16)
    for k in range(9):
        a = 2 * PI * k / 9
        kiesel(t, p.x + math.cos(a) * 2.9, p.z + math.sin(a) * 2.9, 0.62, rnd)
    f = lebt('lagerfeuer', (p.x, 0.9, p.z), dict(art='licht', wie='flacker', von=0.4, bis=1.0), dict(art='schein', farbe='#ff9a4a', groesse=11, staerke=0.5, wie='flacker'),
             dict(art='teilchen', sorte='funken', menge=0.5, weit=0.6, groesse=0.8))
    flamme(f, (p.x, 0.9, p.z), 1.1)
    # Korkhocker ringsum, Marshmallow-Spieß aus einem Wattestäbchen
    for a in (0.5, 2.5, 4.2):
        q = p + dir_(a) * 4.9
        if z.frei(q.x, q.z, 0, 2, r=1):
            t.zylinder(q, q + V((0, 1.5, 0)), 0.95, 'Kork', segs=12, rund=0.15)
    a, b = p + dir_(2.5) * 4.6 + V((0, 1.7, 0)), p + dir_(2.5) * 0.9 + V((0, 2.8, 0))
    t.zylinder(a, b, 0.1, 'Farbe6', segs=5)
    t.kissen(b, (0.45, 0.4, 0.4), 'Borste', e=0.6, segs=8, ringe=5)


# ------------------------------------------------------------------ Leuchtturm in der Spirale
def deko_leuchtturm(z, t, x, zz, rnd):
    """Holz-Leuchtturm aus dem Badespielzeug, steht im Auge der Spirale; der Lichtkegel wandert rundum."""
    for k in range(13):
        a = 2 * PI * k / 13 + rnd.uniform(-0.1, 0.1)
        r = rnd.uniform(1.0, 1.9)
        kiesel(t, x + math.cos(a) * (6.6 + rnd.uniform(-0.5, 0.6)), zz + math.sin(a) * (6.6 + rnd.uniform(-0.5, 0.6)), r, rnd)
    t.dreh(x, zz, [(0, 0), (6.8, 0), (6.3, 1.2), (5.0, 2.2), (0, 2.4)], 'Kiesel', segs=20)
    hs = [2.2, 8.4, 14.6, 20.8, 27.0, 31.5]
    rs = [4.4, 4.0, 3.6, 3.2, 2.85, 2.6]
    prof = list(zip(rs, hs))
    t.dreh(x, zz, prof, 'Farbe1', segs=24, mats=['Farbe1', 'Farbe6', 'Farbe1', 'Farbe6', 'Farbe1'])
    t.dreh(x, zz, [(0, 31.4), (3.9, 31.4), (4.0, 32.0), (0, 32.05)], 'HolzBad', segs=24)
    for k in range(9):
        a = 2 * PI * k / 9
        t.zylinder((x + math.cos(a) * 3.7, 32, zz + math.sin(a) * 3.7), (x + math.cos(a) * 3.7, 34.2, zz + math.sin(a) * 3.7), 0.12, 'Farbe6', segs=5)
    rohrring(t, (x, 34.2, zz), 3.7, 0.18, 'Farbe6', n=24)
    t.dreh(x, zz, [(1.9, 32), (1.9, 32.8), (0, 32.8)], 'Farbe6', segs=16)
    for k in range(6):
        a = 2 * PI * k / 6
        t.zylinder((x + math.cos(a) * 1.8, 32.6, zz + math.sin(a) * 1.8), (x + math.cos(a) * 1.8, 37.2, zz + math.sin(a) * 1.8), 0.13, 'Farbe6', segs=5)
    t.dreh(x, zz, [(0, 37.1), (2.7, 37.1), (2.75, 37.5), (1.5, 39.0), (0.35, 39.8), (0.3, 40.4), (0, 40.6)], 'Farbe3', segs=20)
    # Tür und Fensterchen
    with gestellt(t, (x, 0, zz), 0.9):
        platte(t, [(-1.0, 2.2), (1.0, 2.2), (1.0, 4.9), (0.7, 5.7), (0, 6.1), (-0.7, 5.7), (-1.0, 4.9)], 0.35, 'Teak', lambda u, v, w: V((4.25 - (v - 2.2) * 0.065 + w * 0.6, v, u)))
        for y in (11.5, 17.6, 24):
            r = 4.4 - (y - 2.2) * 0.062
            t.dreh(0, 0, [(0.85, 0), (0.85, 0.25), (0.6, 0.3), (0.6, 0.15)], 'Farbe6', segs=12, achse=((r - 0.08, y, 0), (1, 0, 0)))
    l = lebt('leuchtturm_licht', (x, 35.2, zz), dict(art='schein', farbe='#ffe08a', groesse=20, staerke=0.36), dict(art='licht', von=0.7, bis=1.0, periode=1.6))
    l.kugel((x, 34.9, zz), 1.15, 'Birne', segs=12, ringe=8, skala=(1, 1.25, 1))
    with gestellt(l, (x, 0, zz), 0.9):
        for y in (11.5, 17.6, 24):
            r = 4.4 - (y - 2.2) * 0.062
            l.dreh(0, 0, [(0.62, 0.1), (0, 0.18)], 'Bullauge', segs=12, achse=((r - 0.06, y, 0), (1, 0, 0)))
    s = lebt('leuchtturm_strahl', (x, 39.2 - 4.2, zz), dict(art='dreh', achse=(0, 1, 0), tempo=0.8))
    for sg in (-1, 1):
        # leicht nach oben gerichtet, so bleibt der Kegel über der Bahn
        s.dreh(0, 0, [(0.7, 1.6), (2.4, 15.5)], 'Strahl', segs=14, achse=((x, 35.4, zz), (sg, 0.34, 0)))


# ------------------------------------------------------------------ Papierboot-Regatta
def deko_regatta(z, t, x, zz, r, rnd):
    fleck(t, x, zz, r * 1.02, r * 0.78, 'Nass', rnd, y=0.1, n=24)
    fleck(t, x, zz, r * 0.93, r * 0.69, 'MeerKlein', rnd, y=0.2, n=30, rauh=0.08)
    rx, rz = r * 0.62, r * 0.4
    for k, (mt, wi, gr) in enumerate((('Papier2', 'Farbe2', 1.0), ('Papier1', 'Farbe1', 1.12), ('Papier3', 'Farbe6', 0.9))):
        f = 1.0 - 0.27 * k
        pk = [[x + math.cos(a) * rx * f, 0.35, zz + math.sin(a) * rz * f] for a in [2 * PI * j / 10 for j in range(10)]]
        b = lebt('papierboot%d' % (k + 1), pk[0], dict(art='bahn', punkte=pk, tempo=2.6 - 0.45 * k, phase=0.33 * k), dict(art='pendel', achse=(1, 0, 0), winkel=6, periode=2.3 + 0.3 * k))
        papierboot(b, pk[0][0], 0.35, pk[0][2], mt, gr=gr, wimpel=wi)
    # Bojen: Korken mit Wimpel, zwei als Ziel
    for k, (a, d) in enumerate(((0.35, 0.86), (-0.35, 0.86), (2.4, 0.84), (3.9, 0.84))):
        px, pz = x + math.cos(a) * r * d, zz + math.sin(a) * r * d * 0.72
        b = lebt('boje%d' % (k + 1), (px, 0, pz), dict(art='pendel', achse=dir_(a + 1)[:], winkel=6, periode=2.2 + 0.2 * k, phase=0.2 * k), nah('wackel', 26, winkel=16, dauer=1.8)) if k < 1 else t
        b.zylinder((px, 0.0, pz), (px, 1.3, pz), 0.8, 'Kork', segs=10, rund=0.15)
        b.zylinder((px, 1.2, pz), (px, 5.0, pz), 0.09, 'Farbe6', segs=5)
        flaeche(b, ((px, 4.9, pz), (px, 3.5, pz), (px + 2.0, 4.2, pz + 0.2)), 'Papier4' if k < 2 else 'Papier2', oben=(0, 0, 1))
    # Zuschauer am Ufer: Kiesel, Murmelblasen, ein gestrandetes Boot
    for k in range(13):
        a = rnd.uniform(0, 2 * PI)
        px, pz = x + math.cos(a) * r * 1.02, zz + math.sin(a) * r * 0.8
        if z.frei(px, pz, 0, 2, r=1.2):
            kiesel(t, px, pz, rnd.uniform(0.6, 1.2), rnd)
    papierboot(t, x - r * 0.75, 0.6, zz + r * 0.78, 'Papier4', dreh=0.8, gr=0.9)


# ------------------------------------------------------------------ Mini-Insel auf der Seifenschale
def deko_insel(z, t, x, zz, rnd):
    fleck(t, x, zz, 13, 10.5, 'Nass', rnd, y=0.1, n=24)
    fleck(t, x, zz, 11.6, 9.2, 'MeerKlein', rnd, y=0.2, n=24)
    t.dreh(x, zz, [(0, 0.2), (5.2, 0.2), (7.3, 1.2), (7.7, 2.0), (7.2, 2.0), (6.4, 1.4), (0, 1.3)], 'Farbe4', segs=26)
    haufen(t, x, zz, 6.6, 2.5, 'Sand', rnd, y=1.2, n=18)
    # Palme: Stamm fest, Krone wiegt sich
    st = [V((x - 2.0, 2.6, zz - 0.5)), V((x - 1.4, 5.2, zz - 0.4)), V((x - 0.2, 7.8, zz - 0.2)), V((x + 1.4, 10.0, zz))]
    t.rohr(st, [0.62, 0.5, 0.42, 0.38], 'Rinde', n=8)
    for a, b in zip(st, st[1:]):
        for f in (0.2, 0.6, 1.0):
            q = a.lerp(b, f)
            t.dreh(0, 0, [(0.4, -0.1), (0.62, 0), (0.4, 0.1)], 'Rinde', segs=8, achse=(q, b - a))
    k = st[-1]
    p = lebt('inselpalme', k, dict(art='pendel', achse=(0.4, 0, 1), winkel=4, periode=3.2), nah('wackel', 26, winkel=12, dauer=1.8, takt=2.2))
    for j in range(8):
        wedel(p, k, j * 0.8 + 0.2, 6.2, ('PflanzeH', 'PflanzeD'), neig=0.55, haengen=1.0, paare=7, fl=0.26, fb=0.05, vf=0.6, nackt=0.05)
    for a in (0.3, 2.3, 4.4):
        p.kugel(k + dir_(a) * 0.55 - V((0, 0.45, 0)), 0.5, 'Rinde', segs=8, ringe=5)
    # Schatztruhe: der Deckel klappt auf, wenn ein Auto vorbeikommt
    tx, tz = x + 2.2, zz + 2.3
    t.klotz(tx, tz, 1.7, 1.1, 2.4, 4.0, 'Teak', r=0.15, fo=0.05, n=1)
    for u in (-1.25, 1.25):
        t.klotz(tx + u, tz, 0.2, 1.16, 2.4, 4.05, 'Messing', r=0.05, n=0)
    t.dreh(tx, tz, [(1.35, 3.92), (0.8, 4.25), (0, 4.4)], 'Gold', segs=8)
    for j in range(6):
        t.kugel((tx - 1 + 0.4 * j, 4.25, tz + 0.5 * math.sin(j * 2)), 0.24, ('Farbe1', 'Gold', 'Farbe3', 'Gold', 'Farbe4', 'Farbe5')[j], segs=6, ringe=4)
    d = lebt('truhendeckel', (tx, 4.0, tz - 1.1), nah('kipp', 34, winkel=-78, achse=(1, 0, 0), dauer=3.2),
             dict(art='teilchen', sorte='funkeln', menge=0.8, weit=1.8, groesse=1.3), dict(art='schein', farbe='#ffd86a', groesse=9, staerke=0.35))
    ringe = []
    for u in (-1.75, 1.75):
        ringe.append([V((tx + u, 4.0 + math.sin(a) * 1.0, tz - math.cos(a) * 1.15)) for a in [PI * j / 8 for j in range(9)]])
    d.loft(ringe, 'Teak')
    for u in (-1.25, 1.25):
        d.loft([[V((tx + u + e, 4.0 + math.sin(a) * 1.07, tz - math.cos(a) * 1.22)) for a in [PI * j / 8 for j in range(9)]] for e in (-0.2, 0.2)], 'Messing')
    d.klotz(tx, tz + 1.2, 0.32, 0.12, 3.7, 4.4, 'Messing', r=0.1, n=1)
    # Seestern, Muschel, Flaschenpost am Strand
    seestern(t, (x - 4.3, 2.05, zz + 2.6), 1.1, 'Seestern', dreh=0.5)
    muschel(t, x + 4.6, 1.75, zz - 1.2, 0.9)
    papierboot(t, x + 9.3, 0.35, zz + 2.0, 'Papier1', gr=0.62, dreh=-0.6)


# ------------------------------------------------------------------ Waschmaschine mit Radio und Waschpulver
def deko_waschmaschine(z, t, x, wand, rnd):
    """Schmale Waschmaschine an der Nordwand (Rückseite bei z = wand). Trommel dreht sich mit bunter Wäsche und Schaum."""
    hb, tief, h = 13.5, 21.5, 42.0
    z0, z1 = wand + 0.8, wand + 0.8 + tief
    t.klotz(x, (z0 + z1) / 2, hb, tief / 2, 1.0, h, 'Geraet', r=1.2, fo=0.9, fu=0.4, n=3)
    for sx in (-1, 1):
        for zz in (z0 + 2.5, z1 - 2.5):
            t.zylinder((x + sx * (hb - 2.5), 0, zz), (x + sx * (hb - 2.5), 1.2, zz), 1.0, 'Kunststoff', segs=10)
    t.klotz(x, z1 + 0.05, hb - 0.7, 0.18, h - 7.4, h - 1.2, 'GeraetMint', r=0.15, n=1)
    t.klotz(x - hb * 0.62, z1 + 0.3, 3.6, 0.25, h - 6.6, h - 2.0, 'Geraet', r=0.2, fo=0.1, n=1)      # Waschmittelschublade
    t.klotz(x - hb * 0.62, z1 + 0.6, 1.8, 0.15, h - 5.9, h - 5.2, 'GeraetGrau', r=0.1, n=1)
    t.dreh(0, 0, [(0, 0), (2.1, 0), (2.0, 1.1), (1.7, 1.3), (0, 1.35)], 'Chrom', segs=20, achse=((x + 1.0, h - 4.3, z1 + 0.2), (0, 0, 1)))
    t.klotz(x + 1.0, z1 + 1.6, 0.18, 0.1, h - 4.2, h - 2.6, 'Farbe1', n=0)
    m = V((x, 19.5, z1))
    # Bullauge: Rahmen, dunkle Trommel, davor die Wäsche, vorn gewölbtes Glas
    t.dreh(0, 0, [(10.2, -0.1), (10.0, 1.1), (9.2, 1.7), (7.9, 1.3), (7.6, 0.1)], 'Chrom', segs=28, achse=(m, (0, 0, 1)))
    t.dreh(0, 0, [(7.8, 0.12), (0, 0.14)], 'Trommel', segs=28, achse=(m, (0, 0, 1)))
    for k in range(13):     # Schaumkrone unten im Glas
        a = PI * 1.12 + PI * 0.76 * k / 12
        rr = 6.3 + 0.7 * math.sin(k * 2.3)
        blase(t, (m.x + math.cos(a) * rr, m.y + math.sin(a) * rr, z1 + 1.2), 1.15 + 0.4 * math.sin(k * 1.7), segs=7, unten=-0.9, stufen=4)
    w = lebt('waschtrommel', (m.x, m.y, z1 + 1.0), dict(art='dreh', achse=(0, 0, 1), tempo=-1.7),
             dict(art='teilchen', sorte='blasen', menge=0.7, weit=7, groesse=0.9, auf=1.5))
    for k, mt in enumerate(('Frottee1', 'Frottee2', 'Frottee3', 'Frottee4', 'Stoff1', 'RingelBlau')):
        a = k * 2 * PI / 6
        q = V((m.x + math.cos(a) * 4.1, m.y + math.sin(a) * 4.1, z1 + 1.15))
        vs = w.kissen(q, (2.7, 1.7, 0.85), mt, e=0.8, segs=10, ringe=5)
        w.drehe(vs, q, (0, 0, 1), a + 0.9)
    for k in range(7):
        a = k * 0.9 + 0.3
        w.kugel((m.x + math.cos(a) * (2.0 + k % 3 * 1.9), m.y + math.sin(a) * (2.0 + k % 3 * 1.9), z1 + 1.9), 0.75, 'Schaum', segs=7, ringe=5)
    t.dreh(0, 0, [(7.7, 1.2), (6.6, 2.6), (4.0, 3.5), (0, 3.8)], 'Glas', segs=24, achse=(m, (0, 0, 1)))
    t.klotz(m.x + 9.6, z1 + 1.9, 0.7, 0.5, m.y - 2.4, m.y + 2.4, 'GeraetGrau', r=0.3, n=2)
    l = lebt('waschmaschine_leuchten', (x + 8, h - 4.3, z1 + 0.4), dict(art='licht', wie='puls', von=0.3, bis=1.0, periode=1.8))
    for k, mt in enumerate(('BirneGruen', 'BirneGruen', 'Birne')):
        l.klotz(x + 6.2 + 1.8 * k, z1 + 0.35, 0.5, 0.12, h - 3.6, h - 2.7, mt, r=0.1, n=1)
    l.klotz(x + 8.0, z1 + 0.32, 3.0, 0.12, h - 6.2, h - 4.4, 'BirneBlau', r=0.15, n=1)
    # obendrauf: Badradio, Waschpulver, gefaltetes Tuch
    zm = (z0 + z1) / 2
    badradio(z, x - 5.5, zm + 2, h)
    t.klotz(x + 7.5, zm - 2.5, 3.3, 1.9, h, h + 8.5, 'Farbe2', r=0.3, fo=0.2, n=1)
    t.klotz(x + 7.5, zm - 2.5, 3.35, 1.95, h + 7.0, h + 8.6, 'Farbe6', r=0.3, fo=0.2, n=1)
    for k, (du, dv, rr) in enumerate(((-0.9, 3.6, 1.35), (0.9, 4.6, 0.95), (0.7, 2.6, 0.7))):   # Blasenbild auf der Packung statt Schrift
        t.dreh(0, 0, [(rr, 0), (rr * 0.7, 0.08), (0, 0.1)], ('Farbe3', 'Farbe6', 'Farbe4')[k], segs=14, achse=((x + 7.5 + du, h + dv, zm - 0.55), (0, 0, 1)))
    t.klotz(x + 6.5, zm + 5.6, 4.0, 2.6, h, h + 1.3, 'Frottee3', r=0.8, fo=0.6, fu=0.4, n=2)
    t.klotz(x + 6.3, zm + 5.5, 3.8, 2.5, h + 1.3, h + 2.5, 'Frottee4', r=0.8, fo=0.6, fu=0.4, n=2)


def badradio(z, x, zz, y):
    """Rundes Kofferradio, wippt im Takt, Noten steigen auf, die Skala glimmt."""
    r = lebt('badradio', (x, y, zz), dict(art='puls', von=0.985, bis=1.02, periode=0.62), nah('huepf', 50, hub=0.9, dauer=1.2),
             dict(art='schein', farbe='#ffc96a', groesse=13, staerke=0.3), dict(art='teilchen', sorte='noten', menge=1.2, weit=5, groesse=1.6, auf=1.3))
    r.klotz(x, zz, 5.6, 2.2, y + 0.5, y + 8.0, 'GeraetRot', r=1.6, fo=1.5, fu=1.5, n=4, m=3)
    for sx in (-1, 1):
        r.zylinder((x + sx * 3.8, y, zz), (x + sx * 3.8, y + 0.8, zz), 0.7, 'Kunststoff', segs=8)
    c = (x - 2.1, y + 4.2, zz + 2.2)
    r.dreh(0, 0, [(2.6, 0), (2.6, 0.35), (2.2, 0.45), (2.15, 0.2), (0, 0.22)], 'UBootHell', segs=22, achse=(c, (0, 0, 1)))
    for rr in (0.7, 1.35, 1.95):
        r.dreh(0, 0, [(rr + 0.12, 0.2), (rr, 0.38), (rr - 0.12, 0.2)], 'Kamm', segs=18, achse=(c, (0, 0, 1)))
    r.dreh(0, 0, [(1.0, 0), (0.95, 0.7), (0, 0.75)], 'Messing', segs=14, achse=((x + 2.9, y + 3.0, zz + 2.2), (0, 0, 1)))
    r.rohr([(x - 4.0, y + 7.6, zz), (x - 3.6, y + 9.8, zz), (x + 3.6, y + 9.8, zz), (x + 4.0, y + 7.6, zz)], 0.35, 'Messing', n=7, seite=(0, 0, 1))
    r.zylinder((x + 4.6, y + 7.4, zz - 1.2), (x + 8.0, y + 15.5, zz - 1.2), 0.13, 'Chrom', segs=5)
    r.kugel((x + 8.0, y + 15.6, zz - 1.2), 0.3, 'Chrom', segs=6, ringe=4)
    r.klotz(x + 2.9, zz + 2.25, 1.9, 0.15, y + 4.9, y + 6.2, 'Birne', r=0.2, n=1)


# ------------------------------------------------------------------ Wäscheständer
def deko_waescheleine(z, t, x, zz, rnd):
    """Flügelwäscheständer mit pendelnder Wäsche. Leinen laufen in x."""
    L, h = 19.0, 40.0
    for sx in (-1, 1):
        for sg in (-1, 1):
            t.zylinder((x + sx * L, 0.5, zz + sg * 9), (x + sx * L, h, zz - sg * 9), 0.5, 'Geraet', segs=8)
            t.kugel((x + sx * L, 0.6, zz + sg * 9), 0.8, 'Kunststoff', segs=8, ringe=5)
        t.zylinder((x + sx * L, h, zz - 10.5), (x + sx * L, h, zz + 10.5), 0.55, 'Geraet', segs=8, rund=0.2)
        t.dreh(0, 0, [(0, -0.6), (1.0, -0.6), (1.0, 0.6), (0, 0.6)], 'Farbe3', segs=12, achse=((x + sx * L, h / 2, zz), (1, 0, 0)))
    for zq in (-9, 9):
        t.zylinder((x - L, 6, zz + zq * 0.73), (x + L, 6, zz + zq * 0.73), 0.35, 'Geraet', segs=6)
    leinen = [-9.0, -4.5, 0.0, 4.5, 9.0]
    for q in leinen:
        t.zylinder((x - L, h, zz + q), (x + L, h, zz + q), 0.2, 'GeraetGrau', segs=5)
    def ding(name, px, q, k, wi=4.0, reagiert=False):
        l = [dict(art='pendel', achse=(1, 0, 0), winkel=wi, periode=2.7 + 0.31 * (k % 5), phase=(k * 0.37) % 1)]
        if reagiert:
            l.append(nah('wackel', 48, winkel=9, achse=(1, 0, 0), dauer=2.2, takt=1.3))
        return lebt(name, (px, h, zz + q), *l)
    # vorn: Sockenparade
    for k, (px, mt) in enumerate(((-13, 'RingelRot'), (-1.5, 'RingelGruen'), (10, 'RingelLila'))):
        if k != 1:
            d = ding('socken%d' % (k + 1), x + px, 9.0, k, 6, reagiert=True)
        for dx in (0, 5.4) if k != 1 else (0,):          # ein Socken fehlt: er liegt hinter dem Wäschekorb
            socke_haengend(d, (x + px + dx, h - 0.2, zz + 9.0), mt, gr=1.05, seite=-1 if k == 2 else 1)
            klammer(d, x + px + dx - 0.6, h, zz + 9.0, ('Farbe2', 'Farbe1', 'Farbe3')[k])
    # hinten: Ringelshirt und kurze Hose
    d = ding('shirt_und_hose', x - 8, -9.0, 3, 3.5, True)
    hemd = [(-4.2, 0.2), (-1.6, 0.4), (-1.0, -0.6), (0, -1.0), (1.0, -0.6), (1.6, 0.4), (4.2, 0.2), (7.4, -4.6), (5.0, -6.4), (4.1, -4.8), (4.3, -14.8), (0, -15.3), (-4.3, -14.8), (-4.1, -4.8), (-5.0, -6.4), (-7.4, -4.6)]
    platte(d, hemd, 0.5, 'Stoff2', lambda u, v, w: V((x - 8 + u, h + v - 0.3, zz - 9.25 + w + 0.35 * math.sin(v * 0.35 + u * 0.4))))
    for yy in (-7.5, -9.6, -11.7):
        for sg in (0, 1):
            flaeche(d, [(x - 8 - 3.9, h + yy, zz - 9.2 + (0.95 if sg else -0.45)), (x - 8 + 3.9, h + yy, zz - 9.2 + (0.95 if sg else -0.45)),
                        (x - 8 + 3.9, h + yy + 1.0, zz - 9.2 + (0.95 if sg else -0.45)), (x - 8 - 3.9, h + yy + 1.0, zz - 9.2 + (0.95 if sg else -0.45))], 'Stoff3', oben=(0, 0, 1 if sg else -1))
    for u in (-3.4, 3.4):
        klammer(d, x - 8 + u, h, zz - 9.0, 'Farbe2')
    hose = [(-4.6, 0.2), (4.6, 0.2), (5.8, -9.2), (0.9, -9.6), (0, -4.4), (-0.9, -9.6), (-5.8, -9.2)]
    platte(d, hose, 0.6, 'Stoff4', lambda u, v, w: V((x + 9 + u, h + v - 0.3, zz - 9.3 + w)))
    platte(d, [(-4.7, 0.3), (4.7, 0.3), (4.85, -1.1), (-4.85, -1.1)], 0.8, 'Stoff1', lambda u, v, w: V((x + 9 + u, h + v - 0.3, zz - 9.4 + w)))
    for u in (-3.6, 3.6):
        klammer(d, x + 9 + u, h, zz - 9.0, 'Farbe1')
    # Mitte: gestreiftes Strandtuch über der Leine
    d = ding('strandtuch', x + 1, 0.0, 5, 2.6)
    pf = [(x + 1, h - 22, zz + 1.4), (x + 1, h - 13, zz + 1.1), (x + 1, h - 4, zz + 0.7), (x + 1, h + 0.1, zz + 0.45), (x + 1, h + 0.55, zz), (x + 1, h + 0.1, zz - 0.45), (x + 1, h - 4, zz - 0.7),
          (x + 1, h - 12, zz - 1.1), (x + 1, h - 18, zz - 1.4)]
    tuch(d, pf, (1, 0, 0), 24, 0.4, 'Frottee2', welle=0.9, wellen=2.4, nb=12, saum_welle=lambda s: abs(s - 0.45) * 1.8,
         streifen=[(-0.5, -0.38, 'Frottee4'), (-0.24, -0.1, 'Frottee1'), (0.1, 0.24, 'Frottee1'), (0.38, 0.5, 'Frottee4')])
    # Klammerkörbchen darunter
    t.dreh(x - 7, zz + 1, [(0, 0), (3.0, 0), (3.6, 4), (3.3, 4), (2.8, 0.8), (0, 0.8)], 'Weide2', segs=18, welle=(0.03, 9))
    for k in range(6):
        a = k * 2.4
        with gestellt(t, (x - 7 + math.cos(a) * 1.7, 2.6 + 0.35 * (k % 3), zz + 1 + math.sin(a) * 1.7), a, kipp=((1, 0, 0), 1.0)):
            t.klotz(0, 0, 0.3, 0.45, -0.9, 0.9, 'Farbe%d' % (k % 5 + 1), r=0.1, n=1)


# ------------------------------------------------------------------ Standventilator
def deko_ventilator(z, t, x, zz, blick=2.6):
    h = 27.0
    t.dreh(x, zz, [(0, 0), (6.0, 0), (6.2, 0.6), (5.6, 1.3), (1.4, 2.0), (1.2, 3.0), (0, 3.0)], 'GeraetMint', segs=26)
    t.zylinder((x, 2.5, zz), (x, h - 2.5, zz), 0.7, 'Chrom', segs=10)
    t.dreh(x, zz, [(0.7, 14), (1.15, 14.2), (1.15, 15.6), (0.7, 15.8)], 'GeraetMint', segs=12)
    k = lebt('ventilator', (x, h, zz), dict(art='pendel', achse=(0, 1, 0), winkel=32, periode=9))
    d = dir_(blick)
    with gestellt(k, (x, h, zz), blick):
        k.dreh(0, 0, [(0, -3.6), (1.6, -3.3), (2.1, -1.5), (1.9, 0.2), (0, 0.3)], 'GeraetMint', segs=16, achse=((0, 0, 0), (1, 0, 0)))
        k.dreh(0, 0, [(0, -3.0), (0.8, -3.0), (0.8, -1), (0, -1)], 'GeraetMint', segs=10)
        for uu, r in ((1.0, 6.9), (1.7, 7.3), (2.4, 6.9)):
            rohrring(k, (uu, 0, 0), r, 0.16 if uu != 1.7 else 0.28, 'Chrom', n=28, achse='x')
        for j in range(16):
            a = 2 * PI * j / 16
            c, s_ = math.cos(a), math.sin(a)
            for u0, um in ((2.4, 3.3), (1.0, 0.5)):
                k.rohr([(um, c * 0.8, s_ * 0.8), (um * 0.9 + 0.1, c * 4, s_ * 4), (u0, c * 6.9, s_ * 6.9)], 0.07, 'Chrom', n=3, deckel=False)
        k.dreh(0, 0, [(0, 3.2), (1.1, 3.2), (0.9, 3.55), (0, 3.65)], 'GeraetRot', segs=14, achse=((0, 0, 0), (1, 0, 0)))
    na = V((x, h, zz)) + d * 1.9
    b = lebt('ventilator_fluegel', na, dict(art='dreh', achse=tuple(d), tempo=9.0), eltern='ventilator')
    with gestellt(b, na, blick):
        b.kugel((0, 0, 0), 0.9, 'GeraetRot', segs=10, ringe=6)
        for j in range(4):
            a = 2 * PI * j / 4
            e, q = V((0, math.cos(a), math.sin(a))), V((0, -math.sin(a), math.cos(a)))
            vs = [V((0.0, 0, 0)) + e * 0.6 - q * 0.5, V((-0.35, 0, 0)) + e * 3.0 - q * 2.0, V((-0.3, 0, 0)) + e * 5.6 - q * 1.6, V((0.1, 0, 0)) + e * 6.0 + q * 0.3, V((0.4, 0, 0)) + e * 4.0 + q * 1.5, V((0.15, 0, 0)) + e * 0.6 + q * 0.5]
            b.face([b.bm.verts.new(v) for v in vs], 'Papier3')
    # Papierbänder am Gitter flattern im Wind
    fz = V((x, h, zz)) + d * 3.4
    for j in range(1):
        q = fz + V((0, -2.5 + 3.5 * j, 0)) + dir_(blick + PI / 2) * (2.6 - 4.6 * j)
        f = lebt('ventilatorband%d' % (j + 1), q, dict(art='pendel', achse=(0, 1, 0), winkel=17, periode=0.55 + 0.13 * j), dict(art='pendel', achse=tuple(dir_(blick + PI / 2)), winkel=8, periode=0.8), eltern='ventilator')
        pf = [q + d * (1.4 * i) + dir_(blick + PI / 2) * (0.5 * math.sin(i * 1.3)) + V((0, 0.35 * math.sin(i * 0.9), 0)) for i in range(7)]
        tuch(f, pf, (0, 1, 0), 0.8, 0.06, 'Papier2' if j else 'Papier4', nb=2)


# ------------------------------------------------------------------ Waage mit zitterndem Zeiger
def deko_waage(z, t, x, zz, dr=0.2):
    with gestellt(t, (x, 0, zz), dr):
        t.klotz(0, 0, 8.4, 9.2, 0.3, 2.0, 'GeraetMint', r=2.6, fo=0.7, fu=0.3, n=4)
        t.klotz(0, 1.9, 7.2, 6.2, 2.0, 2.12, 'Gummi', r=1.6, n=3, unten=False)
        for k in range(7):
            t.klotz(-5.4 + 1.8 * k, 1.9, 0.22, 5.6, 2.12, 2.26, 'Farbe6', r=0.1, n=1, unten=False)
        t.dreh(0, -6.2, [(3.3, 1.9), (3.3, 2.6), (2.9, 2.9), (2.75, 2.5), (0, 2.5)], 'Chrom', segs=24, mats=['Chrom', 'Chrom', 'Chrom', 'Farbe6'])
        for k in range(11):
            a = PI * (0.12 + 0.76 * k / 10)
            with gestellt(t, (0, 2.53, -5.6), 0):
                c, s_ = math.cos(a), -math.sin(a)
                q = V((-s_, 0, c)) * (0.1 if k % 5 else 0.18)
                flaeche(t, [V((c, 0, s_)) * r_ + q * sg for r_, sg in ((1.7, -1), (2.3, -1), (2.3, 1), (1.7, 1))], 'Farbe1' if k % 5 == 0 else 'Dunkel')
    m = V((x, 2.62, zz)) + V((-math.sin(dr) * -5.6, 0, math.cos(dr) * -5.6))
    n = lebt('waagenzeiger', m, dict(art='pendel', achse=(0, 1, 0), winkel=5, periode=0.42), nah('dreh', 30, winkel=-70, achse=(0, 1, 0), dauer=2.4))
    with gestellt(n, m, dr):
        flaeche(n, [(-0.18, 0, 0.5), (0.18, 0, 0.5), (0.05, 0, -2.15), (-0.05, 0, -2.15)], 'Farbe1')
        n.dreh(0, 0, [(0.35, -0.05), (0.3, 0.12), (0, 0.15)], 'Dunkel', segs=10)


# ------------------------------------------------------------------ Schlafende Katze auf dem Handtuch
def deko_katze(z, t, x, zz, dr=0.0):
    with gestellt(t, (x, 0, zz), dr):
        t.klotz(0, 0, 10.0, 8.4, 0, 1.3, 'Frottee3', r=2.0, fo=0.6, fu=0.3, n=3)
        t.klotz(0.4, -0.2, 9.4, 7.9, 1.3, 2.4, 'Frottee4', r=2.0, fo=0.5, fu=0.3, n=3)
        for u in (-7.6, 7.9):
            t.klotz(u, -0.2, 0.55, 7.92, 2.3, 2.46, 'Frottee1', r=0.1, n=1)
    y = 2.4
    k = lebt('katze', (x, y, zz), dict(art='puls', von=0.988, bis=1.022, periode=3.8))
    with gestellt(k, (x, y, zz), dr):
        # Rumpf als offener Kringel: vom Hals (vorn) hinten herum bis zur Hüfte
        pts, rr = [], []
        for i in range(15):
            s = i / 14
            a = 1.75 + s * 3.75
            pts.append(V((math.cos(a) * 3.7, 1.7 + 0.75 * math.sin(PI * min(1, 0.25 + s * 0.6)), math.sin(a) * 3.5)))
            rr.append(1.2 + 1.75 * math.sin(PI * (0.17 + 0.68 * s)) ** 0.8)
        k.weich(k.rohr(pts, rr, 'Fell', n=12))
        k.kugel(pts[-1] + V((0.2, -0.1, 0.2)), 2.45, 'Fell', segs=12, ringe=8, skala=(1, 0.88, 1.05))     # Hüfte
        for i in (3, 5, 7, 9, 11):        # Tigerstreifen quer über den Rücken
            tg = (pts[i + 1] - pts[i - 1]).normalized()
            q = tg.cross(V((0, 1, 0))).normalized()
            hoch = q.cross(tg)
            bo = []
            for f in (-0.3, 0.3):
                m = pts[i] + tg * f
                r = rr[i] * 1.02 + 0.06
                bo.append([m + (q * math.cos(w) + hoch * math.sin(w)) * r + tg * f * (0.9 * math.sin(w) - 0.6) for w in [0.15 + (PI - 0.3) * j / 8 for j in range(9)]])
            for j in range(8):
                flaeche(k, (bo[0][j], bo[0][j + 1], bo[1][j + 1], bo[1][j]), 'FellDunkel', oben=bo[0][j] - pts[i])
        # Kopf liegt auf den Pfoten, der Hüfte zugewandt; Ohren aufgestellt, kein Gesicht
        c = V((2.3, 2.15, 4.3))
        k.kugel(c, 2.15, 'Fell', segs=14, ringe=9, skala=(1.1, 0.88, 1.0))
        k.kugel(c + V((1.35, -0.55, -0.1)), 1.05, 'FellHell', segs=10, ringe=6, skala=(1.0, 0.75, 1.15))
        for sg in (-1, 1):
            o = c + V((-0.25, 1.35, sg * 1.2))
            k.dreh(0, 0, [(0.95, -0.2), (0.62, 0.8), (0.1, 1.9), (0, 1.95)], 'Fell', segs=8, achse=(o, (-0.1, 1, sg * 0.32)))
            k.dreh(0, 0, [(0.6, 0.0), (0.36, 0.75), (0, 1.5)], 'Muschel2', segs=7, achse=(o + V((0.36, 0.05, 0)), (0.0, 1, sg * 0.32)))
            for j in range(3):            # Schnurrhaare
                w = -0.25 + 0.25 * j
                k.zylinder(c + V((1.9, -0.45, sg * 0.75)), c + V((2.3, -0.45 + w, sg * 2.9)), 0.035, 'Farbe6', segs=3)
        for j in range(3):                # Streifen auf der Stirn
            k.kissen(c + V((-0.15, 1.78, -0.55 + 0.55 * j)), (0.75, 0.16, 0.14), 'FellDunkel', e=0.9, segs=6, ringe=4)
        for u in (0, 1.7):
            k.kissen(V((3.6 - u * 0.4, 0.55, 5.9 - u * 1.6)), (1.5, 0.55, 0.72), 'FellHell', e=0.85, segs=10, ringe=6)
    cs, sn = math.cos(dr), math.sin(dr)
    hx, hz = 4.4, -3.6
    sw = V((x + hx * cs - hz * sn, y + 0.9, zz + hx * sn + hz * cs))
    s = lebt('katzenschwanz', sw, dict(art='pendel', achse=(0, 1, 0), winkel=4, periode=4.6), nah('wackel', 26, winkel=14, achse=(0, 1, 0), dauer=1.8, takt=1.6))
    with gestellt(s, sw, dr):
        p = [(-0.8, 0.2, 0.3), (1.0, 0.1, 0.8), (2.0, -0.05, 2.4), (2.1, -0.1, 4.4), (1.4, -0.1, 6.0), (0.9, -0.1, 7.0)]
        s.rohr(p[:3], [1.0, 0.95, 0.9], 'Fell', n=9)
        s.rohr(p[2:4], [0.9, 0.86], 'FellDunkel', n=9)
        s.rohr(p[3:5], [0.86, 0.8], 'Fell', n=9)
        s.rohr(p[4:], [0.8, 0.45], 'FellHell', n=9)


# ------------------------------------------------------------------ Schneckenrennen
def schnecke(t, x, y, zz, haus, dreh=0.0, gr=1.0):
    with gestellt(t, (x, y, zz), dreh, gr=gr):
        ringe = []
        for i in range(8):
            s = i / 7
            r = 0.75 * math.sin(PI * (0.08 + 0.84 * s)) ** 0.7
            ringe.append([V((-3.0 + 5.4 * s, 0.05 + max(0, math.sin(w)) * r * 0.9 + (0.9 * max(0, s - 0.72) / 0.28), math.cos(w) * r)) for w in [2 * PI * k / 8 for k in range(8)]])
        t.weich(t.loft(ringe, 'Schnecke'))
        for sg in (-1, 1):
            t.rohr([(2.1, 1.2, sg * 0.25), (2.7, 2.0, sg * 0.5), (2.95, 2.5, sg * 0.62)], [0.14, 0.1, 0.13], 'Schnecke', n=5)
        pts, rr = [], []
        for k in range(26):
            s = k / 25
            a = -PI / 2 + s * 2.3 * 2 * PI
            q = 1.45 * (1 - s * 0.92)
            pts.append((-0.7 + math.cos(a) * q, 2.0 + math.sin(a) * q, 0))
            rr.append(0.95 * (1 - s * 0.72))
        t.rohr(pts, rr, haus, n=6, seite=(0, 0, 1))


def deko_schneckenrennen(z, t, x, zz, rnd):
    L = 8.0
    # Kreidebahn: zwei Spuren, Start und karierte Ziellinie
    for q in (-3.4, 0, 3.4):
        flaeche(t, [(x - L, 0.11, zz + q - 0.14), (x + L, 0.11, zz + q - 0.14), (x + L, 0.11, zz + q + 0.14), (x - L, 0.11, zz + q + 0.14)], 'Kreide')
    for k in range(10):
        for j in range(2):
            if (k + j) % 2 == 0:
                u, v = x + L - 1.6 + j * 0.7, zz - 3.4 + k * 0.68
                flaeche(t, [(u, 0.15, v), (u + 0.7, 0.15, v), (u + 0.7, 0.15, v + 0.68), (u, 0.15, v + 0.68)], 'Dunkel')
    for k, (q, hs, tempo) in enumerate(((-1.7, 'Haus1', 0.42), (1.7, 'Haus2', 0.35))):
        s = lebt('rennschnecke%d' % (k + 1), (x - 2 + 3 * k, 0.05, zz + q), dict(art='puls', von=0.985, bis=1.02, periode=1.6 + 0.3 * k),
                 nah('wackel', 20, winkel=5, achse=(1, 0, 0), dauer=1.6))
        schnecke(s, x - 2 + 3 * k, 0.05, zz + q, hs, gr=0.95)
        # feuchte Spur
        flaeche(t, [(x - L + 0.8, 0.08, zz + q - 0.5), (x - 4.6 + 3 * k, 0.08, zz + q - 0.6), (x - 4.6 + 3 * k, 0.08, zz + q + 0.6), (x - L + 0.8, 0.08, zz + q + 0.5)], 'Nass')
    # Zieltor aus Wattestäbchen, Tribüne aus Knöpfen/Kieseln, Salatblatt als Preis
    for sg in (-1, 1):
        t.zylinder((x + L - 1, 0, zz + sg * 4.4), (x + L - 1, 5.6, zz + sg * 4.4), 0.14, 'Farbe6', segs=6)
        t.kissen((x + L - 1, 5.7, zz + sg * 4.4), (0.34, 0.6, 0.34), 'Borste', e=0.9, segs=8, ringe=5)
    b = lebt('zielband', (x + L - 1, 5.0, zz), dict(art='pendel', achse=(0, 0, 1), winkel=7, periode=2.1), nah('wackel', 26, winkel=30, dauer=1.6))
    for k in range(8):
        q0 = zz - 4.2 + k * 1.05
        flaeche(b, [(x + L - 1, 5.0, q0), (x + L - 1, 5.0, q0 + 0.95), (x + L - 1, 3.6, q0 + 0.48)], ('Papier2', 'Papier4', 'Papier3', 'Papier1')[k % 4], oben=(1, 0, 0))
    b.zylinder((x + L - 1, 5.0, zz - 4.4), (x + L - 1, 5.0, zz + 4.4), 0.06, 'Seil', segs=4)
    blatt(t, (x + L + 1.2, 0.3, zz - 1.2), (0.6, 0.35, 0.5), 4.2, 1.6, 'PflanzeG', 'Ader', haengen=0.45, falte=0.2)
    for k in range(7):
        kiesel(t, x - 6 + 2 * k, zz + 5.4 + 0.5 * math.sin(k * 2), rnd.uniform(0.6, 0.95), rnd, mat='Kieselstein' if k % 2 else 'Farbe%d' % (k % 5 + 1))


# ------------------------------------------------------------------ Waschstraße für Spielzeugautos
def spielauto(t, x, y, zz, dreh, mat):
    with gestellt(t, (x, y, zz), dreh):
        t.klotz(0, 0, 1.55, 0.82, 0.3, 0.95, mat, r=0.4, fo=0.2, n=2)
        t.klotz(-0.15, 0, 0.85, 0.68, 0.9, 1.45, 'UBootHell', r=0.3, fo=0.25, n=2)
        for sx in (-0.95, 0.95):
            for sz in (-0.78, 0.78):
                t.dreh(0, 0, [(0, -0.12), (0.36, -0.12), (0.36, 0.12), (0, 0.12)], 'Kunststoff', segs=8, achse=((sx, 0.36, sz), (0, 0, 1)))


def deko_autowaesche(z, t, x, zz, dr, rnd):
    """Autowaschanlage: zwei Flaschenbürsten drehen sich, darüber ein Schwammdach, davor wartet eine Schlange."""
    fleck(t, x, zz, 11, 7, 'Nass', rnd, y=0.1, n=22)
    def W(u, y, w):
        return V((x + u * math.cos(dr) - w * math.sin(dr), y, zz + u * math.sin(dr) + w * math.cos(dr)))
    with gestellt(t, (x, 0, zz), dr):
        for sg in (-1, 1):
            t.klotz(0.6, sg * 5.2, 2.5, 1.0, 0, 7.4, 'Schwamm' if sg > 0 else 'Schwamm2', r=0.6, fo=0.3, fu=0.2, n=2)
        t.klotz(-0.6, 0, 3.9, 6.6, 7.4, 9.2, 'Schwamm3', r=0.8, fo=0.6, fu=0.3, n=3)
        for k in range(5):      # Frotteestreifen hängen in die Durchfahrt
            t.klotz(2.8, -3.0 + 1.5 * k, 0.12, 0.6, 3.4, 7.45, 'Frottee3' if k % 2 else 'Frottee4', r=0.05, n=0)
        for k in range(9):
            a = k * 2.4
            blase(t, (math.cos(a) * 3.6, 0.05, math.sin(a) * 3.0), rnd.uniform(0.4, 0.95), segs=7, unten=0.0, stufen=3)
        spielauto(t, 0.6, 0.1, 0, 0, 'Farbe3')
        blase(t, (0.6, 1.7, 0.2), 0.7, segs=8)
        blase(t, (-0.3, 1.6, -0.3), 0.5, segs=7)
        spielauto(t, -7.2, 0.1, 0.2, 0.08, 'Farbe1')
        spielauto(t, -11.0, 0.1, -0.2, -0.05, 'Farbe2')
    for k, sg in enumerate((-1, 1)):
        q = W(-2.9, 0, sg * 3.1)
        b = lebt('waschbuerste%d' % (k + 1), (q.x, 0, q.z), dict(art='dreh', tempo=3.4 * sg))
        b.zylinder((q.x, 0.2, q.z), (q.x, 7.3, q.z), 0.3, 'Farbe6', segs=8)
        b.dreh(q.x, q.z, [(0.3, 0.7)] + [(1.5 if j % 2 else 1.05, 0.9 + 0.8 * j) for j in range(7)] + [(0.3, 6.6)], 'Frottee3' if sg > 0 else 'Frottee1', segs=16, welle=(0.09, 8))
    l = lebt('waschampel', W(-4.6, 8.3, 0), dict(art='licht', wie='blink', von=0.15, bis=1.0, periode=2.2), dict(art='schein', farbe='#8dff9a', groesse=7, staerke=0.3),
             dict(art='teilchen', sorte='blasen', menge=0.8, weit=5, groesse=0.8, auf=0.8))
    l.kugel(W(-4.6, 8.3, 0), 0.6, 'BirneGruen', segs=10, ringe=6)


# ------------------------------------------------------------------ Aquarium auf dem Unterschränkchen
def deko_aquarium(z, t, x, z1, rnd):
    """Schränkchen an der Südwand (Rückseite z1) mit Aquarium: drei Fische ziehen ihre Runden, Pflanzen wiegen sich."""
    hb, tief, h = 15.0, 15.0, 17.0
    zm = z1 - 0.8 - tief / 2
    t.klotz(x, zm, hb, tief / 2, 2.6, h, 'HolzBad', r=0.8, fo=0.4, fu=0.3, n=2)
    for sx in (-1, 1):
        for sz in (-1, 1):
            t.zylinder((x + sx * (hb - 2), 0, zm + sz * (tief / 2 - 2)), (x + sx * (hb - 1.6), 2.8, zm + sz * (tief / 2 - 1.8)), 0.6, 'Messing', segs=8, r2=0.85)
        t.klotz(x + sx * hb * 0.49, zm - tief / 2 - 0.15, hb * 0.45, 0.25, 4.0, h - 1.6, 'Farbe4', r=0.3, fo=0.2, fu=0.2, n=2, m=1)
        t.klotz(x + sx * hb * 0.49, zm - tief / 2 - 0.45, hb * 0.33, 0.12, 6.0, h - 3.6, 'FlieseHell', r=0.3, fo=0.1, n=2, m=1)
        t.kugel((x + sx * 1.5, h * 0.6, zm - tief / 2 - 0.9), 0.55, 'Messing', segs=8, ringe=5)
    b, d, hg = 12.5, 5.6, 14.5
    t.klotz(x, zm, b + 0.5, d + 0.5, h, h + 0.8, 'GeraetGrau', r=0.3, n=1)
    t.klotz(x, zm, b - 0.3, d - 0.3, h + 0.8, h + 2.4, 'Kiesel', r=0.2, n=1)
    t.klotz(x, zm, b - 0.35, d - 0.35, h + 2.4, h + hg - 1.8, 'WasserKlar', r=0.2, n=1)
    t.klotz(x, zm, b, d, h + 0.8, h + hg, 'Glas', r=0.3, n=1)
    t.klotz(x, zm, b + 0.4, d + 0.4, h + hg, h + hg + 1.5, 'Dunkel', r=0.4, fo=0.3, n=1)
    l = lebt('aquariumlicht', (x, h + hg - 0.2, zm), dict(art='licht', von=0.8, bis=1.0, periode=4), dict(art='schein', farbe='#a8ecff', groesse=20, staerke=0.26))
    l.klotz(x, zm, b - 1.5, 1.2, h + hg - 0.35, h + hg - 0.05, 'BirneBlau', r=0.2, n=1)
    # Steinbogen und Pflanzen
    t.rohr([(x - 6.5, h + 2.2, zm + 1), (x - 6.0, h + 5.4, zm + 1), (x - 3.8, h + 6.8, zm + 1), (x - 1.6, h + 5.2, zm + 1), (x - 1.2, h + 2.2, zm + 1)], [1.3, 1.1, 0.9, 1.1, 1.4], 'Kieselstein', n=7)
    p = lebt('wasserpflanzen', (x + 4, h + 2.3, zm), dict(art='pendel', achse=(0.3, 0, 1), winkel=6, periode=3.6),
             dict(art='teilchen', sorte='blasen', menge=0.8, weit=1.2, groesse=0.45, auf=0.62, dauer=0.8))
    for k in range(13):
        px, pz = x + 2.5 + (k * 0.77) % 8.2, zm + 3.0 * math.sin(k * 2.1)
        L = rnd.uniform(5, 9.5)
        blatt(p, (px, h + 2.2, pz), (0.18 * math.sin(k), 1, 0.14 * math.cos(k * 2)), L, 0.5 + 0.3 * (k % 2), ('PflanzeH', 'PflanzeG', 'Farbe1')[k % 3] if k % 5 else 'Orchidee3', haengen=0.05, falte=0.3, n=4, form='lanz')
    for k, (mt, y, rx, rz, tempo) in enumerate((('Fisch1', 8.2, 8.5, 2.6, 5.0), ('Fisch2', 6.0, 6.0, 1.9, 3.6), ('Fisch3', 10.2, 7.4, 2.3, 6.2))):
        sg = -1 if k == 1 else 1
        pk = [[x + math.cos(a) * rx, h + y + 0.7 * math.sin(2 * a), zm + sg * math.sin(a) * rz] for a in [2 * PI * j / 10 for j in range(10)]]
        f = lebt('fisch%d' % (k + 1), pk[0], dict(art='bahn', punkte=pk, tempo=tempo, phase=0.3 * k))
        o = V(pk[0])
        gr = 1.0 - 0.12 * k
        f.kissen(o, (1.35 * gr, 0.8 * gr, 0.38 * gr), mt, e=0.9, segs=9, ringe=6)
        for q in (((-1.1, 0, 0), (-2.4, 0.95, 0.12), (-2.0, 0, 0)), ((-1.1, 0, 0), (-2.0, 0, 0), (-2.4, -0.95, 0.12)), ((0.5, 0.65, 0), (-0.7, 1.35, 0), (-0.9, 0.5, 0)), ((0.3, -0.6, 0), (-0.8, -0.45, 0), (-0.7, -1.1, 0))):
            flaeche(f, [o + V(p_) * gr for p_ in q], mt, oben=(0, 0, 1))
    # auf dem Deckel: Luftpflanze in der Muschel
    muschel(t, x + 6, h + hg + 1.5, zm, 2.6, dreh=0.4)
    tillandsie(t, (x + 6, h + hg + 2.2, zm), 4.2, rnd)
    return h + hg


# ------------------------------------------------------------------ Kleine Welten an den Wänden
MAUS = {}      # Lage des Mauselochs in der Südwand (x0, x1, Höhe), wird in huelle über mausloch_platz bestimmt


def mausloch_platz(z):
    """Freie Stelle unten an der Südwand, möglichst neben einer Bodenstrecke, damit man im Vorbeifahren hineinsieht."""
    best = None
    for x in range(100, int(z.B - 40), 4):
        if not z.frei_moebel(x, z.T - 3, 9) or not all(z.frei(x + dx, z.T - 4, 0, 10, r=4) for dx in (-6, 0, 6)):
            continue
        d = min(math.hypot(px - x, pz - z.T) for px, pz, py in [p for s in z.strecken for p in s['pk']] if py < 3)
        w = abs(d - 20) + abs(x - z.B * 0.72) * 0.05
        if best is None or w < best[0]:
            best = (w, x)
    return (best[1] - 6.0, best[1] + 6.0, 10.0) if best else None


def deko_mausloch(z, t):
    """Mauseloch im Fliesensockel: runder Torbogen, dahinter ein winziges Zimmer mit Bett, Tisch, Bild und Lampe."""
    if not MAUS:
        return
    x0, x1, h = MAUS['loch']
    T, m = z.T, (x0 + x1) / 2
    r = (x1 - x0) / 2 - 0.8
    hb = h - r - 0.5            # Kämpferhöhe des Bogens
    bogen = [(m - r, 0.0)] + [(m - math.cos(a) * r, hb + math.sin(a) * r) for a in [PI * k / 12 for k in range(13)]] + [(m + r, 0.0)]
    halb = len(bogen) // 2
    for pts in ([(x0, 0), (x0, h), (m, h)] + list(reversed(bogen[:halb + 1])), [(x1, 0), (x1, h), (m, h)] + bogen[halb:]):
        flaeche(t, [(u, v, T) for u, v in pts], 'FlieseWand', oben=(0, 0, -1))
    t.rohr([(u, v, T - 0.1) for u, v in bogen], 0.55, 'Teak', n=7, seite=(0, 0, 1))
    # Zimmerchen: Rückwand mit Streifentapete, Dielen
    ti = 9.0
    a, b, f = x0 + 0.12, x1 - 0.12, h - 0.12
    for pts, mt, ob in (([(a, 0.05, T), (b, 0.05, T), (b, 0.05, T + ti), (a, 0.05, T + ti)], 'Boden2', (0, 1, 0)),
                        ([(a, 0, T + ti), (b, 0, T + ti), (b, f, T + ti), (a, f, T + ti)], 'Zuckerwand', (0, 0, -1)),
                        ([(a, 0, T), (a, 0, T + ti), (a, f, T + ti), (a, f, T)], 'Zuckerwand', (1, 0, 0)),
                        ([(b, 0, T), (b, 0, T + ti), (b, f, T + ti), (b, f, T)], 'Zuckerwand', (-1, 0, 0)),
                        ([(a, f, T), (b, f, T), (b, f, T + ti), (a, f, T + ti)], 'Farbe6', (0, -1, 0))):
        flaeche(t, pts, mt, oben=ob)
    # Bett aus einer Streichholzschachtel, Tisch aus einem Knopf auf einer Garnrolle, Stuhl aus Kork, Bild, Teppich
    t.klotz(m - 2.7, T + 6.3, 1.6, 2.3, 0.05, 1.2, 'Farbe3', r=0.1, n=1)
    t.klotz(m - 2.7, T + 6.1, 1.4, 2.1, 1.2, 1.9, 'Frottee4', r=0.4, fo=0.3, n=2)
    t.klotz(m - 2.7, T + 5.3, 1.5, 1.5, 1.5, 2.1, 'Frottee1', r=0.4, fo=0.3, n=2)
    t.kissen((m - 2.7, 2.2, T + 7.6), (1.0, 0.4, 0.6), 'Stoff3', e=0.6, segs=8, ringe=5)
    t.dreh(m + 2.2, T + 4.6, [(0, 0.05), (1.0, 0.05), (0.7, 0.4), (0.7, 1.6), (1.0, 1.9), (1.7, 1.95), (1.7, 2.2), (0, 2.2)], 'HolzBad', segs=14)
    t.dreh(m + 2.0, T + 4.5, [(0, 2.2), (0.35, 2.2), (0.4, 2.7), (0, 2.7)], 'Farbe1', segs=8)
    t.kissen((m + 2.7, 2.4, T + 4.9), (0.4, 0.2, 0.35), 'Bluetengelb', e=0.7, segs=6, ringe=4)       # Käsestückchen
    t.zylinder((m + 3.3, 0.05, T + 7.4), (m + 3.3, 1.2, T + 7.4), 0.8, 'Kork', segs=10, rund=0.12)
    t.klotz(m + 1.6, T + ti - 0.1, 1.3, 0.1, 4.2, 6.2, 'Teak', r=0.05, n=0)
    t.klotz(m + 1.6, T + ti - 0.22, 1.05, 0.05, 4.45, 5.95, 'Bild1', n=0)
    t.dreh(m, T + 2.4, [(2.0, 0.05), (1.9, 0.12), (0, 0.14)], 'Frottee2', segs=18)
    l = lebt('mauselampe', (m + 0.2, 7.0, T + 5), dict(art='licht', wie='flacker', von=0.75, bis=1.0), dict(art='schein', farbe='#ffc36a', groesse=12, staerke=0.4, wie='flacker'),
             nah('leucht', 30, von=0.75, bis=1.0))
    l.zylinder((m + 0.2, h, T + 5), (m + 0.2, 7.6, T + 5), 0.08, 'Dunkel', segs=4)
    l.dreh(m + 0.2, T + 5, [(1.1, 6.7), (0.9, 7.5), (0.2, 7.8), (0, 7.8)], 'Mauslicht', segs=12)
    l.kugel((m + 0.2, 6.9, T + 5), 0.45, 'Birne', segs=8, ringe=5)
    # Vor der Tür: Fußmatte, winzige Wäscheleine, Blumentopf aus einem Fingerhut, Milchkännchen
    aussen = Teil('mauseloch_vorgarten')
    aussen.klotz(m, T - 2.6, 2.4, 1.3, 0, 0.22, 'Weide2', r=0.3, n=2)
    xa, xb = m + 7.0, m + 14.5
    if all(z.frei(q, T - 2.5, 0, 6, r=1) for q in (xa, (xa + xb) / 2, xb)):
        for q in (xa, xb):
            aussen.zylinder((q, 0, T - 2.4), (q, 5.4, T - 2.4), 0.13, 'HolzBad', segs=5)
        aussen.rohr([(xa, 5.2, T - 2.4), ((xa + xb) / 2, 4.8, T - 2.4), (xb, 5.2, T - 2.4)], 0.05, 'Seil', n=3)
        lw = lebt('mausewaesche', ((xa + xb) / 2, 4.95, T - 2.4), dict(art='pendel', achse=(1, 0, 0), winkel=7, periode=2.2), nah('wackel', 28, winkel=22, achse=(1, 0, 0), dauer=1.8))
        for k, mt in enumerate(('RingelRot', 'RingelBlau')):
            socke_haengend(lw, (xa + 1.5 + k * 1.7, 4.9, T - 2.4), mt, gr=0.26)
        platte(lw, [(0, 0), (1.8, 0), (1.8, -2.2), (0, -2.2)], 0.1, 'Stoff4', lambda u, v, w: V((xa + 4.9 + u, 4.95 + v, T - 2.45 + w)))
    aussen.dreh(m - 7.4, T - 2.2, [(0, 0), (0.95, 0), (1.2, 1.7), (1.35, 1.9), (1.1, 1.9), (0, 1.7)], 'Messing', segs=14)
    for k in range(7):
        blatt(aussen, (m - 7.4, 1.8, T - 2.2), dir_(k * 0.9, 1.3), 1.9, 0.42, 'PflanzeH', None, haengen=0.4, n=3)
    for k in range(3):
        aussen.kugel((m - 7.4 + 0.9 * math.cos(k * 2.1), 3.3, T - 2.4 + 0.5 * math.sin(k * 2.1)), 0.35, ('Orchidee1', 'Bluetengelb', 'Orchidee2')[k], segs=7, ringe=4)


def deko_baustelle(z, t, zz, rnd):
    """Mini-Baustelle an der Westwand: eine Fliese fehlt, Gerüst aus Streichhölzern, Kran aus Zahnstochern, Zuckerwürfel als Ziegel."""
    b, h0, h1 = 4.8, 0.6, 9.8
    flaeche(t, [(0.06, h0, zz - b), (0.06, h0, zz + b), (0.06, h1, zz + b), (0.06, h1, zz - b)], 'Rohputz', oben=(1, 0, 0))
    for k in range(4):        # Kleberaupen
        t.rohr([(0.15, 2 + 2 * k, zz - b + 0.8), (0.15, 2.3 + 2 * k, zz), (0.15, 2 + 2 * k, zz + b - 0.8)], 0.22, 'Farbe6', n=4)
    # neue Fliese lehnt daneben, Zuckerwürfel gestapelt, Mörtel im Fingerhut
    t.drehe(t.klotz(0.45, zz + 9.8, 0.35, 4.6, 0, 9.0, 'FlieseHell', r=0.2, fo=0.2, n=1), (0, 0, zz + 9.8), (0, 0, 1), -0.12)
    for lage, n in enumerate((4, 3, 2)):
        for k in range(n):
            t.klotz(5.6, zz - 7.0 + (k - n / 2) * 1.75, 0.8, 0.8, lage * 1.62, lage * 1.62 + 1.6, 'Farbe6', r=0.15, fo=0.12, n=1)
    t.dreh(8.6, zz + 1.6, [(0, 0), (0.95, 0), (1.2, 1.7), (1.35, 1.9), (1.1, 1.9), (1.0, 1.4), (0, 1.5)], 'GeraetGrau', segs=12)
    t.zylinder((8.3, 1.2, zz + 1.4), (9.2, 3.6, zz + 2.2), 0.12, 'HolzBad', segs=5)
    # Gerüst
    for xq in (1.4, 3.4):
        for q in (-4.2, 0, 4.2):
            t.zylinder((xq, 0, zz + q), (xq, 8.6, zz + q), 0.16, 'HolzBad', segs=5)
    for y in (2.8, 5.8):
        for xq in (1.4, 3.4):
            t.zylinder((xq, y, zz - 4.6), (xq, y, zz + 4.6), 0.13, 'HolzBad', segs=5)
        t.klotz(2.4, zz, 1.25, 4.5, y + 0.13, y + 0.4, 'EicheHell', r=0.05, n=0)
    for k in range(6):
        t.zylinder((4.0 - 0.09 * k, 0.6 + 0.95 * k, zz + 1.6), (4.0 - 0.09 * k, 0.6 + 0.95 * k, zz + 2.9), 0.09, 'Farbe1', segs=4)
    for q in (1.6, 2.9):
        t.zylinder((4.1, 0, zz + q), (3.45, 6.4, zz + q), 0.1, 'Farbe1', segs=5)
    # Helm am Gerüst, Hütchen
    t.dreh(2.4, zz - 2.6, [(0.95, 6.2), (0.7, 6.3), (0.62, 6.8), (0.3, 7.1), (0, 7.15)], 'Farbe2', segs=12)
    for q in (-6.5, 5.2):
        t.dreh(10.2, zz + q, [(0.9, 0), (0.9, 0.15), (0.6, 0.2), (0.1, 1.8), (0, 1.85)], 'Schnabel', segs=10)
        t.dreh(10.2, zz + q, [(0.44, 0.9), (0.3, 1.25)], 'Farbe6', segs=10)
    # Kran
    kx, kz = 7.0, zz - 3.0
    for a in range(4):
        d = dir_(PI / 4 + a * PI / 2) * 0.55
        t.zylinder(V((kx, 0, kz)) + d, V((kx, 11.5, kz)) + d, 0.12, 'Farbe2', segs=4)
    for k in range(5):
        for a in range(4):
            d0, d1 = dir_(PI / 4 + a * PI / 2) * 0.55, dir_(PI / 4 + (a + 1) * PI / 2) * 0.55
            t.zylinder(V((kx, 2.3 * k, kz)) + d0, V((kx, 2.3 * k + 2.3, kz)) + d1, 0.08, 'Farbe2', segs=3)
    k = lebt('minikran', (kx, 11.6, kz), dict(art='pendel', achse=(0, 1, 0), winkel=26, periode=11))
    k.klotz(kx, kz, 0.75, 0.75, 11.5, 12.6, 'Farbe1', r=0.15, n=1)
    for yy, dz in ((11.9, -0.3), (11.9, 0.3), (12.8, 0)):
        k.zylinder((kx - 1.8, yy, kz + dz), (kx + 0.6, yy, kz + dz), 0.09, 'Farbe2', segs=4)
        k.zylinder((kx, yy, kz + dz), (kx, yy, kz + 7.0), 0.09, 'Farbe2', segs=4)
    k.klotz(kx - 1.6, kz, 0.5, 0.6, 11.3, 12.2, 'Kieselstein', r=0.1, n=1)
    s = lebt('kranhaken', (kx, 11.8, kz + 6.2), dict(art='pendel', achse=(1, 0, 0), winkel=8, periode=2.4), nah('wackel', 30, winkel=18, achse=(1, 0, 0), dauer=2.0, takt=0.9), eltern='minikran')
    s.zylinder((kx, 11.8, kz + 6.2), (kx, 6.4, kz + 6.2), 0.06, 'Dunkel', segs=4)
    s.klotz(kx, kz + 6.2, 0.8, 0.8, 4.9, 6.5, 'Farbe6', r=0.15, fo=0.12, n=1)
    w = lebt('baustellenlicht', (10.2, 2.0, zz), dict(art='licht', wie='blink', von=0.05, bis=1.0, periode=1.2), dict(art='schein', farbe='#ff9a4a', groesse=8, staerke=0.35))
    t.zylinder((10.2, 0, zz), (10.2, 1.5, zz), 0.3, 'Farbe2', segs=8)
    w.kugel((10.2, 1.9, zz), 0.55, 'LampeRot', segs=9, ringe=6)


def deko_spinnennetz(z, t):
    """Radnetz mit Tautropfen quer in der Nordostecke; eine kleine Spinne seilt sich ab."""
    B = z.B
    R0 = 15.0
    c = V((B - 7.5, 82.0, 7.5))
    e1, e2 = V((1, 0, 1)).normalized(), V((0, 1, 0))     # Netz spannt von der Nord- zur Ostwand
    n = 12
    def p(k, r):
        a = 2 * PI * k / n
        rr = r * (1 + 0.10 * math.sin(k * 2.1))
        q = c + e1 * math.cos(a) * rr * 0.62 + e2 * math.sin(a) * rr
        return q
    blick = V((1, 0, -1)).normalized()
    def faden(a, b, w=0.055):
        s = (b - a).normalized().cross(blick) * w
        flaeche(t, (a - s, b - s, b + s, a + s), 'Faden', oben=blick)
    for k in range(n):
        faden(c, p(k, R0), 0.07)
    for ring in range(1, 8):
        r = 1.6 + ring * 1.75
        for k in range(n):
            a, b = p(k, r), p(k + 1, r)
            m = (a + b) / 2 + (c - (a + b) / 2) * 0.10
            faden(a, m)
            faden(m, b)
            if (k * 3 + ring) % 4 == 0:
                t.kugel(m - V((0, 0.12, 0)), 0.24 + 0.05 * (k % 3), 'Tropfen', segs=6, ringe=4)
    s = lebt('spinne', c + V((0.4, -20, 0.4)), dict(art='schweb', hub=4.5, periode=9), dict(art='dreh', tempo=0.35))
    q = c + V((0.4, -20, 0.4))
    s.zylinder(q, q + V((0, 15, 0)), 0.045, 'Faden', segs=3)
    s.kugel(q - V((0, 0.3, 0)), 0.75, 'Kamm', segs=9, ringe=6)
    s.kugel(q - V((0, 1.2, 0)), 0.45, 'Kamm', segs=8, ringe=5)
    for k in range(8):
        a = k * PI / 4 + 0.2
        s.rohr([q - V((0, 0.9, 0)), q + dir_(a) * 1.0 - V((0, 0.3, 0)), q + dir_(a) * 1.5 - V((0, 1.5, 0))], 0.07, 'Kamm', n=3)


# ------------------------------------------------------------------ Wandschmuck
def fischernetz(z, t, z0, z1, y0, y1):
    """Fischernetz an der Westwand, mit Korken, Seesternen, Muscheln und einem Rettungsring."""
    nx, ny = 11, 6
    def p(i, j):
        u, v = i / nx, j / ny
        durch = 7.0 * math.sin(PI * u) * (1 - v) + 2.5 * math.sin(2 * PI * u) * (1 - v)
        return V((0.5 + 1.1 * math.sin(PI * u) * (1 - v * 0.5), y1 - (1 - v) * (y1 - y0) * (0.62 + 0.38 * math.sin(PI * (0.15 + 0.7 * u))) - durch * 0.4, z0 + (z1 - z0) * u))
    def band(a, b, w=0.13):
        d = (b - a).normalized()
        s = d.cross(V((1, 0, 0))).normalized() * w
        flaeche(t, (a - s, b - s, b + s, a + s), 'Netz', oben=(1, 0, 0))
    for i in range(nx + 1):
        for j in range(ny):
            if i < nx:
                band(p(i, j), p(i + 1, j + 1))
                band(p(i + 1, j), p(i, j + 1))
    t.rohr([p(i, ny) + V((0.2, 0, 0)) for i in range(nx + 1)], 0.35, 'Seil', n=5)
    for i in range(0, nx + 1, 2):
        t.zylinder(p(i, ny) + V((0.3, 0, -0.9)), p(i, ny) + V((0.3, 0, 0.9)), 0.85, 'Kork', segs=9, rund=0.2)
    for (u, j, r, mt) in ((2, 3, 3.6, 'Seestern'), (8.4, 2, 2.8, 'Seestern2'), (5.2, 1, 2.2, 'Seestern')):
        q = p(int(u), j)
        seestern(t, q + V((0.35, 0, 0)), r, mt, nn=(1, 0, 0), dreh=u)
    # Rettungsring
    m = V((2.3, (y0 + y1) / 2 + 4, z0 + (z1 - z0) * 0.55))
    n = 24
    for k in range(4):
        pts = [m + V((0, math.cos(a) * 6.6, math.sin(a) * 6.6)) for a in [PI / 2 * k + PI / 2 * i / 6 for i in range(7)]]
        t.rohr(pts[:5], 1.75, 'Farbe6', n=10, seite=(1, 0, 0), deckel=False)
        t.rohr(pts[4:], 1.8, 'Farbe1', n=10, seite=(1, 0, 0), deckel=False)


def lichterkette(z, name, punkte, wand_n, farben=('Birne',), gruppen=3, schein=0):
    """Lichterkette entlang punkte: Kabel fest an wand_n, Birnchen in Gruppen, die nacheinander aufleuchten."""
    wand_n.rohr(punkte, 0.13, 'Dunkel', n=3)
    P = [V(p) for p in punkte]
    ges = sum((b - a).length for a, b in zip(P, P[1:]))
    n = max(6, int(ges / 7.0))
    ts = []
    for g in range(gruppen):
        ts.append(lebt('%s_%d' % (name, g + 1), P[len(P) // 2], dict(art='licht', wie='puls', von=0.35, bis=1.0, periode=2.6, phase=g / gruppen)))
    for k in range(n):
        s = ges * (k + 0.5) / n
        for a, b in zip(P, P[1:]):
            l = (b - a).length
            if s <= l:
                q = a.lerp(b, s / l)
                break
            s -= l
        wand_n.zylinder(q + V((0, 0.1, 0)), q - V((0, 0.7, 0)), 0.3, 'Dunkel', segs=4)
        ts[k % gruppen].kugel(q - V((0, 1.3, 0)), 0.72, farben[k % len(farben)], segs=6, ringe=4, skala=(1, 1.3, 1))


def deko_spiegel(z, wt):
    """Lichterkette um den Spiegel, Zeichnung im Beschlag, Spiegelleuchte mit Lichthof, Dampf."""
    w = wand_richtung(z, wt)
    if w != (1, 0):
        return
    B, um, bb = z.B, wt['z'], wt['t'] - 8
    y0, y1 = wt['h'] + 13, min(z.H - 14, wt['h'] + 13 + 52)
    t = next(q for q in Teil.alle if q.name == 'wand_o')
    x = B - 1.36
    def strich(pts, b=0.35, mt='SpiegelKlar'):
        P = [V((x, v, u)) for u, v in pts]
        for i, (a, c) in enumerate(zip(P, P[1:])):
            d = (c - a).normalized()
            s = d.cross(V((1, 0, 0))).normalized() * b
            flaeche(t, (a - s - d * 0.1, c - s + d * 0.1, c + s + d * 0.1, a + s - d * 0.1), mt, oben=(-1, 0, 0))
    # mit dem Finger in den Beschlag gemalt: Segelboot auf Wellen, Sonne
    cu, cv = um - bb * 0.24, y0 + 14
    strich([(cu + 7, cv + 3), (cu + 4.6, cv), (cu - 4.6, cv), (cu - 7, cv + 3), (cu + 7, cv + 3)])
    strich([(cu, cv + 3), (cu, cv + 15), (cu - 6, cv + 5), (cu, cv + 5)])
    strich([(cu + 11 - 2 * k, cv - 3 + (1.0 if k % 2 else 0)) for k in range(12)])
    su, sv = cu + 15, cv + 20
    strich([(su + math.cos(a) * 3.2, sv + math.sin(a) * 3.2) for a in [2 * PI * k / 14 for k in range(15)]])
    for k in range(8):
        a = 2 * PI * k / 8
        strich([(su + math.cos(a) * 4.6, sv + math.sin(a) * 4.6), (su + math.cos(a) * 6.4, sv + math.sin(a) * 6.4)])
    # gewischte Stelle mit der Spiegelung des hellen Fensters, dazu herunterlaufende Tropfen
    mu, mv = um + bb * 0.17, y0 + 24
    flaeche(t, [(x + 0.02, mv + math.sin(a) * 13 * (1 + 0.05 * math.sin(5 * a)), mu + math.cos(a) * 17 * (1 + 0.06 * math.sin(3 * a))) for a in [2 * PI * k / 30 for k in range(30)]], 'SpiegelKlar', oben=(-1, 0, 0))
    for du in (-6.2, 1.2):
        flaeche(t, [(x - 0.03, mv - 4, mu + du), (x - 0.03, mv - 4.8, mu + du + 5.8), (x - 0.03, mv + 7.0, mu + du + 5.8), (x - 0.03, mv + 7.8, mu + du)], 'SpiegelHell', oben=(-1, 0, 0))
    rnd = random.Random(3)
    for k in range(9):
        u, v, l = um + rnd.uniform(-0.45, 0.45) * bb, rnd.uniform(y0 + 16, y1 - 6), rnd.uniform(4, 11)
        strich([(u, v), (u + 0.2, v - l)], 0.12)
        t.kugel((x - 0.05, v - l, u + 0.2), 0.3, 'Tropfen', segs=6, ringe=4)
    # Lichterkette: hängt in Bögen über den Rahmen und seitlich herab
    pts = [(B - 1.9, y0 + 6, um - bb / 2 - 2.0), (B - 1.9, y0 + 24, um - bb / 2 - 2.6), (B - 1.9, y1 - 4, um - bb / 2 - 1.6)]
    m = 4
    for k in range(m * 4 + 1):
        u = k / (m * 4)
        pts.append((B - 2.6, y1 + 0.6 - 4.2 * abs(math.sin(PI * u * m)), um - bb / 2 + bb * u))
    pts += [(B - 1.9, y1 - 4, um + bb / 2 + 1.6), (B - 1.9, y0 + 24, um + bb / 2 + 2.6), (B - 1.9, y0 + 6, um + bb / 2 + 2.0)]
    lichterkette(z, 'spiegelkette', pts, t, ('Birne', 'Birne', 'BirneRosa', 'Birne'), 2)
    knoten('spiegelleuchte', (B - 9, y1 + 1.6, um), dict(art='schein', farbe='#fff0d0', groesse=22, staerke=0.3))


MAT.update({
    'SpiegelKlar':  dict(f='#8fb3b8', r=0.12, k=0.8), 'SpiegelHell': dict(f='#e9f4f2', r=0.15, k=0.8),
})


def deko_waschtisch(z, wt, rnd):
    """Kleines auf der Marmorplatte: elektrische Zahnbürste, Glücksbambus, Kamm, Ring, Badekugelglas, Walnuss-Segler im Becken."""
    h = wt['h']
    R = Rahmen(wt, wand_richtung(z, wt))
    hb, ht = R.breite / 2, R.tiefe / 2
    t = Teil('deko_waschtisch')
    belegt = list(wt.get('_belegt', []))
    def platz(r, hoch, u0=0.0, wmin=-99):
        best = None
        for i in range(int(R.breite)):
            u = -hb + 1.5 + i
            for w in (ht - 1.2 - r, ht - 3.5 - r, 0, -ht + r + 1.2):
                if abs(u) > hb - r - 0.6 or abs(w) > ht - r - 0.4 or w < wmin:
                    continue
                x, zz = R.xz(u, w)
                if any(math.hypot(u - a, w - b) < r + c for a, b, c in belegt) or not z.frei(x, zz, h, h + hoch, r=r):
                    continue
                d = abs(u - u0) + 0.3 * abs(w - ht)
                if best is None or d < best[0]:
                    best = (d, u, w, x, zz)
        if best:
            belegt.append((best[1], best[2], r))
            return best[3], best[4]
        return None
    p = platz(1.9, 14, -4)
    if p:      # elektrische Zahnbürste auf der Ladestation
        t.dreh(*p, [(0, h), (2.0, h), (1.9, h + 0.8), (1.2, h + 1.1), (0, h + 1.1)], 'Geraet', segs=16)
        t.dreh(*p, [(0, h + 1.1), (0.95, h + 1.2), (1.15, h + 3), (1.0, h + 7.4), (0.5, h + 8.2), (0.32, h + 11.6), (0, h + 11.7)], 'GeraetMint', segs=14)
        t.dreh(0, 0, [(0, 0), (0.6, 0), (0.6, 0.45), (0, 0.45)], 'Geraet', segs=12, achse=((p[0] + 0.1, h + 11.3, p[1]), (-1, 0, 0)))
        t.dreh(0, 0, [(0, 0.4), (0.5, 0.4), (0.45, 0.95), (0, 0.95)], 'Borste', segs=12, achse=((p[0] + 0.1, h + 11.3, p[1]), (-1, 0, 0)))
        l = lebt('zahnbuerste_ladelicht', (p[0] - 1.1, h + 3.6, p[1]), dict(art='licht', wie='puls', von=0.1, bis=1.0, periode=2.4), dict(art='schein', farbe='#8dffb0', groesse=3.2, staerke=0.25))
        l.kugel((p[0] - 1.05, h + 3.6, p[1]), 0.32, 'BirneGruen', segs=7, ringe=5)
    p = platz(2.6, 24, 12)
    if p:      # Glücksbambus in der Glasvase
        t.dreh(*p, [(0, h), (1.9, h), (2.2, h + 0.4), (2.0, h + 6), (2.4, h + 7.2), (2.2, h + 7.2), (1.8, h + 6), (1.9, h + 0.7), (0, h + 0.7)], 'TopfBlau', segs=18)
        for k in range(5):
            a = k * 1.3
            q = V((p[0], h + 6, p[1])) + dir_(a) * 0.9
            H = 7 + 2.2 * (k % 3)
            t.zylinder(q - V((0, 3, 0)), q + V((0, H, 0)), 0.36, 'PflanzeH', segs=7)
            for j in range(3):
                t.dreh(q.x, q.z, [(0.34, q.y + 1 + 2.6 * j), (0.48, q.y + 1.15 + 2.6 * j), (0.34, q.y + 1.3 + 2.6 * j)], 'PflanzeG', segs=7)
            for j in range(5):
                blatt(t, q + V((0, H - 0.5 * j, 0)), dir_(a + j * 2.2, 0.75), 4.0, 0.42, 'PflanzeD' if j % 2 else 'PflanzeH', None, haengen=0.6, falte=0.35, n=4, form='lanz')
    p = platz(2.6, 9, 20)
    if p:
        glas_mit(t, p[0], p[1], h, 2.2, 6.5, 'Kugeln', schleife='Stoff1')
    p = platz(2.2, 8, -20)
    if p:
        glas_mit(t, p[0], p[1], h, 1.9, 5.8, 'Badesalz3', schleife='Stoff4')
    p = platz(1.2, 2, 6)
    if p:      # vergessener Ring glitzert
        with gestellt(t, (p[0], h + 0.2, p[1]), 0.4, kipp=((1, 0, 0), 0.18)):
            rohrring(t, (0, 0, 0), 0.75, 0.13, 'Gold', n=16, m2=5)
            t.kugel((0.9, 0.12, 0), 0.32, 'BirneBlau', segs=6, ringe=4)
        knoten('ringglitzern', (p[0] + 0.8, h + 0.6, p[1]), dict(art='teilchen', sorte='funkeln', menge=0.3, weit=0.5, groesse=1.1))
    # Wasser in den Becken; im einen segelt eine Walnussschale unter dem tropfenden Hahn
    for k, (u, w) in enumerate(wt.get('_beckenorte', [])[:2]):
        q = R.p(u, h + 3.1, w)
        t.dreh(q.x, q.z, [(5.15, h + 3.05), (0, h + 3.1)], 'MeerKlein', segs=24)
        if k == 0:
            e = R.p(u, h + 8.0, w + 1.5)
            knoten('waschbecken_tropfen', e, dict(art='teilchen', sorte='tropfen', menge=0.25, weit=0, groesse=1.0, auf=4.6 / 24.2, dauer=1.0))
            s = V((q.x - 2.0, h + 3.1, q.z + 1.6))
            b = lebt('walnuss_segler', s, dict(art='schweb', hub=0.16, periode=2.2), dict(art='pendel', achse=(1, 0, 0.5), winkel=7, periode=2.7), dict(art='pendel', achse=(0, 1, 0), winkel=25, periode=13))
            b.dreh(s.x, s.z, [(0, s.y - 0.55), (0.8, s.y - 0.35), (1.3, s.y + 0.35), (1.15, s.y + 0.4), (0.7, s.y - 0.1), (0, s.y - 0.15)], 'Rinde', segs=12, welle=(0.05, 6))
            b.zylinder((s.x, s.y - 0.2, s.z), (s.x, s.y + 3.4, s.z), 0.07, 'HolzBad', segs=5)
            flaeche(b, [(s.x, s.y + 3.3, s.z), (s.x, s.y + 0.9, s.z), (s.x + 0.35, s.y + 1.0, s.z + 1.8)], 'Papier2', oben=(-1, 0, 0))
        else:
            for j in range(9):
                a = j * 2.4
                blase(t, (q.x + math.cos(a) * 0.45 * j ** 0.9, h + 3.1, q.z + math.sin(a) * 0.45 * j ** 0.9), 0.55 + 0.3 * math.sin(j), segs=7, unten=0.0, stufen=3)


# ------------------------------------------------------------------ Kleinere Dinge
def buerste(t, x, zz, dr, y=0.0):
    """Haarbürste: ovaler Kopf mit Borstennoppen, liegt auf dem Rücken."""
    with gestellt(t, (x, y, zz), dr):
        t.kissen((0, 0.75, 0), (3.7, 0.75, 2.5), 'Farbe5', e=0.8, segs=18, ringe=7)
        t.kissen((0, 1.3, 0), (3.1, 0.32, 2.0), 'Muschel2', e=0.8, segs=16, ringe=5)
        t.rohr([(3.2, 0.75, 0), (5.4, 0.75, 0), (8.6, 0.8, 0), (10.4, 0.8, 0)], [0.7, 0.55, 0.75, 0.5], 'Farbe5', n=9)
        for i in range(-3, 4):
            for j in range(-2, 3):
                if (i / 3.6) ** 2 + (j / 2.5) ** 2 < 0.9:
                    t.zylinder((i * 0.85, 1.5, j * 0.75), (i * 0.9, 2.75, j * 0.8), 0.07, 'Dunkel', segs=3)
                    pass


def foehn(z, t, x, zz, dr, rnd):
    """Föhn mit Ringelkabel. Fährt ein Auto vorbei, bläst er kurz los und hüpft."""
    f = lebt('foehn', (x, 0, zz), nah('wackel', 26, winkel=5, achse=(1, 0, 0), dauer=1.6, takt=6), nah('pust', 26, hub=0.35, dauer=1.6))
    with gestellt(f, (x, 0, zz), dr):
        f.dreh(0, 0, [(0, -3.8), (1.6, -3.7), (2.4, -2.6), (2.55, -0.5), (2.1, 2.0), (1.65, 3.6), (1.65, 5.6), (1.35, 5.6), (1.3, 3.4), (0, 3.2)], 'GeraetMint', segs=20, achse=((0, 2.5, 0), (1, 0, 0)),
               mats=['GeraetRot', 'GeraetRot', 'GeraetMint', 'GeraetMint', 'GeraetMint', 'Geraet', 'Geraet', 'Dunkel', 'Dunkel'])
        f.rohr([(-0.6, 1.8, 1.6), (-0.9, 1.2, 4.0), (-1.4, 1.05, 7.4)], [1.15, 1.05, 0.95], 'GeraetMint', n=10)
        f.klotz(-0.65, 3.2, 0.35, 0.6, 2.0, 2.6, 'GeraetRot', r=0.15, n=1)
    def W(u, y, w):
        return V((x + u * math.cos(dr) - w * math.sin(dr), y, zz + u * math.sin(dr) + w * math.cos(dr)))
    def kabel(sg):                              # lockere Schlangenlinie, bricht vor Hindernissen ab
        pts = [W(-1.45, 0.95, 7.6), W(-1.7, 0.45, 9.0)]
        for k in range(1, 23):
            p = W(-1.7 + sg * k * 0.55, 0.28, 9.0 + 1.9 * math.sin(k * 0.62) * min(1, k / 5))
            if not z.frei(p.x, p.z, 0, 1.5, r=0.6):
                break
            pts.append(p)
        return pts
    pts = max((kabel(1), kabel(-1)), key=len)
    t.rohr(pts, 0.24, 'Dunkel', n=5)
    q = pts[-1]
    d = (pts[-1] - pts[-2]).normalized()
    d.y = 0
    t.zylinder(q, q + d * 1.6, 0.6, 'Kunststoff', segs=9, r2=0.8)
    for sg in (-1, 1):
        s = d.cross(V((0, 1, 0))) * 0.35 * sg
        t.zylinder(q + d * 1.6 + s, q + d * 2.9 + s, 0.14, 'Chrom', segs=6)


def gummistiefel(t, x, zz, dr, mat, sohle='Farbe6', liegt=False):
    with gestellt(t, (x, 0, zz), dr, kipp=((1, 0, 0), PI / 2 * 0.98) if liegt else None):
        ringe = []
        for (y, u, a, b) in ((0.7, 0.9, 3.0, 1.35), (1.6, 0.9, 3.0, 1.4), (2.6, 0.5, 2.6, 1.35), (3.5, -0.4, 1.8, 1.3), (4.8, -0.9, 1.45, 1.25), (8.0, -1.0, 1.6, 1.4), (11.0, -1.0, 1.85, 1.6)):
            ringe.append([V((u + math.cos(2 * PI * k / 14) * a, y, math.sin(2 * PI * k / 14) * b)) for k in range(14)])
        t.weich(t.loft(ringe, mat, oben=False))
        t.dreh(-1.0, 0, [(1.55, 10.4), (1.95, 10.5), (2.0, 11.3), (1.6, 11.4), (1.45, 9.5), (0, 9.2)], sohle, segs=14, mats=[sohle, sohle, sohle, 'Dunkel', 'Dunkel'])
        t.klotz(0.9, 0, 3.15, 1.5, 0, 0.8, sohle, r=1.4, fo=0.15, n=4)


def flaschenpost(z, t, x, zz, dr, rnd):
    """Flasche mit Brief, halb im Sand, daneben Muscheln und Seestern."""
    haufen(t, x + 0.5, zz + 0.4, 5.0, 0.9, 'Sand', rnd)
    f = lebt('flaschenpost', (x, 1.4, zz), dict(art='pendel', achse=tuple(dir_(dr)), winkel=5, periode=4.4), nah('wackel', 26, winkel=14, achse=tuple(dir_(dr)), dauer=2.0, takt=1.1))
    with gestellt(f, (x, 1.7, zz), dr, kipp=((0, 0, 1), 0.12)):
        f.dreh(0, 0, [(0, -4.3), (1.5, -4.2), (1.7, -3.7), (1.7, 1.0), (1.2, 2.3), (0.62, 3.0), (0.6, 4.6), (0.78, 4.7), (0.75, 5.1)], 'GlasGruen', segs=16, achse=((0, 0, 0), (1, 0, 0)))
        f.zylinder((4.5, 0, 0), (5.8, 0, 0), 0.55, 'Kork', segs=9)
        f.zylinder((-3.4, -0.5, 0), (1.0, -0.45, 0), 0.62, 'Papier4', segs=10)
        f.dreh(0, 0, [(0.68, -0.2), (0.74, 0), (0.68, 0.2)], 'Farbe1', segs=10, achse=((-1.2, -0.48, 0), (1, 0, 0)))
    seestern(t, (x - 3.0, 0.5, zz + 3.4), 1.7, 'Seestern', dreh=0.4)
    muschel(t, x + 3.6, 0.35, zz + 3.0, 1.7, dreh=0.7)
    schneckenhaus_muschel(t, (x - 4.4, 0.1, zz - 2.2), 0.9, 'Muschel2', dreh=2.2)
    for k in range(6):
        a = rnd.uniform(0, 6)
        kiesel(t, x + math.cos(a) * 5.2, zz + math.sin(a) * 4.6, rnd.uniform(0.4, 0.8), rnd)


MAT['GlasGruen'] = dict(f='#7fcfa6', r=0.05, k=1.0, a=0.38)


def badesalz_glas(z, t, x, zz, dr, sorte, rnd):
    """Umgekipptes Glas neben dem Kiesbett: von hier stammt das Badesalz in der Auslaufzone. Schäufelchen daneben."""
    d = dir_(dr)
    c = (x, 2.9, zz)
    t.dreh(0, 0, [(0, -4.6), (2.6, -4.6), (2.85, -4.1), (2.85, 2.4), (2.3, 3.4), (2.3, 4.0)], 'GlasBad', segs=18, achse=(c, d))
    # Metallring an der Öffnung, buntes Band um den Bauch; das Salz liegt schräg im Glas
    t.dreh(0, 0, [(2.32, 3.2), (2.6, 3.3), (2.6, 4.0), (2.3, 4.1)], 'Messing', segs=18, achse=(c, d))
    t.dreh(0, 0, [(2.88, -1.9), (2.93, -1.7), (2.93, -0.7), (2.88, -0.5)], 'Farbe%d' % (1 + int(sorte[-1]) % 5), segs=18, achse=(c, d))
    vs = t.kissen((0, 0, 0), (3.4, 1.35, 2.3), sorte, e=0.8, segs=12, ringe=5)
    w = math.atan2(d.z, d.x)
    for v in vs:
        k = v.co.copy()
        k.y = min(k.y, 0.5 - 0.12 * k.x) - 1.05
        v.co = V((x + k.x * math.cos(w) - k.z * math.sin(w), 2.9 + k.y, zz + k.x * math.sin(w) + k.z * math.cos(w)))
    m = V((x, 0, zz)) + d * 5.6
    haufen(t, m.x, m.z, 4.2, 1.5, sorte, rnd, n=16)
    for k in range(8):
        a, r = rnd.uniform(0, 6.28), rnd.uniform(3.6, 7.0)
        px, pz = m.x + math.cos(a) * r, m.z + math.sin(a) * r
        if z.frei(px, pz, 0, 1, r=0.5):
            g = rnd.uniform(0.18, 0.42)
            t.klotz(px, pz, g, g, 0, g * 1.5, 'Badesalz%d' % (k % 4 + 1), r=0.05, n=0, dreh=a)
    s = V((x, 0, zz)) + d * 5.0 + d.cross(V((0, 1, 0))) * -4.4
    if z.frei(s.x, s.z, 0, 2, r=2):
        t.dreh(s.x, s.z, [(0, 1.0), (0.72, 1.0), (0.82, 1.95), (0.3, 2.0)], 'Kork', segs=10)


def schwammtribuene(z, t, x, zz, dr, nr, rnd):
    """Tribüne aus Schwämmen mit Badekugeln als Publikum; die obere Reihe hüpft, wenn ein Auto kommt."""
    farben = ('Schwamm', 'Schwamm2', 'Schwamm3')
    with gestellt(t, (x, 0, zz), dr):
        for k in range(3):
            t.klotz(0, -3.2 + 3.4 * k * 0.9, 7.2 - 0.3 * k, 1.65, 0, 1.8 + 1.7 * k, farben[(k + nr) % 3], r=0.7, fo=0.4, fu=0.2, n=2)
    def W(u, y, w):
        return V((x + u * math.cos(dr) - w * math.sin(dr), y, zz + u * math.sin(dr) + w * math.cos(dr)))
    for k in range(3):
        n = 5
        w = lebt('zuschauer%d_%d' % (nr, k + 1), W(0, 1.8 + 1.7 * k, -3.2 + 3.06 * k), nah('huepf', 30 + 3 * k, hub=1.5 + 0.4 * k, dauer=1.1 + 0.25 * k)) if k == 2 or (k == 1 and nr == 1) else t
        for j in range(n):
            q = W(-5.2 + 2.6 * j + 0.4 * math.sin(j * 3 + k), 1.8 + 1.7 * k + 0.95, -3.2 + 3.06 * k)
            w.kugel(q, 1.02, ('Bade1', 'Bade2', 'Bade3', 'Bade4', 'Farbe6')[(j + k * 2) % 5], segs=8, ringe=5)
            if (j + k) % 3 == 0:        # Hütchen aus Papier
                w.dreh(q.x, q.z, [(0.7, q.y + 0.75), (0.0, q.y + 2.2)], 'Papier%d' % (j % 4 + 1), segs=9)
        if k == 2:
            for sg in (-1, 1):
                q = W(sg * 5.9, 1.8 + 1.7 * k, -3.2 + 3.06 * k)
                w.zylinder(q, q + V((0, 4.4, 0)), 0.1, 'Farbe6', segs=5)
                flaeche(w, [q + V((0, 4.3, 0)), q + V((0, 2.9, 0)), W(sg * 5.9 + 2.2, 1.8 + 1.7 * k + 3.6, -3.2 + 3.06 * k)], 'Papier2' if sg > 0 else 'Papier3', oben=W(0, 0, -1) - W(0, 0, 0))


def seifenstapel(t, x, zz, rnd, n=5):
    for k in range(n):
        q = (0.35 * math.sin(k * 2.2), 0.35 * math.cos(k * 1.7))
        t.klotz(x + q[0], zz + q[1], 3.0, 2.0, 1.55 * k, 1.55 * k + 1.5, ('Bade1', 'Bade2', 'Bade3', 'Bade4', 'Seife')[k % 5], r=0.9, fo=0.45, fu=0.35, n=2, m=1, dreh=0.25 * math.sin(k * 1.9))
    y = 1.55 * n
    t.klotz(x, zz, 0.35, 2.15, 0.05, y - 0.1, 'Seil', r=0.05, n=0)
    blatt(t, (x - 0.5, y + 0.1, zz), (1, 0.3, 0.2), 2.6, 0.6, 'Silberblatt', None, haengen=0.3)
    t.kugel((x, y + 0.3, zz), 0.45, 'Orchidee5', segs=7, ringe=5)


MAT['Orchidee5'] = dict(f='#a98be0', r=0.7)


def badebuch(t, x, zz, dr):
    """Aufgestelltes Badebuch mit Bildern: Wal, Sonne, Boot (nur Farbflächen)."""
    for sg in (-1, 1):
        with gestellt(t, (x, 0, zz), dr + sg * 0.55 + (PI if sg < 0 else 0)):
            t.klotz(4.4, 0, 4.4, 0.45, 0, 8.6, 'Farbe3' if sg > 0 else 'Farbe2', r=0.4, fo=0.35, fu=0.3, n=2)
            v = -1 if sg > 0 else 1
            flaeche(t, [(4.4 + u, 4.3 + w_, -v * 0.49) for u, w_ in ((-3.2, 1.2), (-2.0, 0.2), (-0.4, 1.6), (1.5, 1.2), (2.9, 0), (1.5, -1.2), (-0.4, -1.6), (-2.0, -0.2), (-3.2, -1.2))], 'Farbe2' if sg > 0 else 'Farbe1', oben=(0, 0, -v))
            ze = v * 0.48
            if sg > 0:
                t.dreh(0, 0, [(1.5, 0), (1.2, 0.1), (0, 0.12)], 'Farbe2', segs=16, achse=((6.3, 6.3, ze), (0, 0, v)))
                flaeche(t, [(1.0, 1, ze * 1.05), (7.9, 1, ze * 1.05), (7.9, 3.2, ze * 1.05), (6, 2.7, ze * 1.05), (4.4, 3.3, ze * 1.05), (2.6, 2.7, ze * 1.05), (1.0, 3.2, ze * 1.05)], 'Farbe6', oben=(0, 0, v))
                flaeche(t, [(2.2, 3.4, ze * 1.05), (5.2, 3.4, ze * 1.05), (4.6, 4.3, ze * 1.05), (2.8, 4.3, ze * 1.05)], 'Farbe1', oben=(0, 0, v))
                flaeche(t, [(3.6, 4.5, ze * 1.05), (5.0, 4.6, ze * 1.05), (3.6, 7.2, ze * 1.05)], 'Farbe6', oben=(0, 0, v))
            else:
                pts = [(4.2 + math.cos(a) * 2.9, 3.6 + math.sin(a) * 1.9, ze * 1.05) for a in [2 * PI * k / 16 for k in range(16)]]
                flaeche(t, pts, 'Farbe3', oben=(0, 0, v))
                flaeche(t, [(1.5, 4.0, ze * 1.1), (0.7, 5.9, ze * 1.1), (1.9, 5.2, ze * 1.1), (2.6, 5.9, ze * 1.1)], 'Farbe3', oben=(0, 0, v))


def eimer(z, t, x, zz, rnd):
    """Putzeimer mit Schaum und Wischmopp an der Wand."""
    t.dreh(x, zz, [(0, 0), (4.2, 0), (5.4, 9.5), (5.8, 9.7), (5.7, 10.3), (5.1, 10.2), (4.8, 8.0)], 'Farbe3', segs=22)
    t.dreh(x, zz, [(4.9, 8.2), (0, 8.5)], 'MeerKlein', segs=20)
    for k in range(16):
        a, r = k * 2.4, 4.0 * math.sqrt(k / 16)
        blase(t, (x + math.cos(a) * r, 8.6 + (0.5 if k < 5 else 0), zz + math.sin(a) * r), rnd.uniform(0.8, 1.5), segs=7, unten=-0.2, stufen=4)
    t.rohr([(x + 5.6 * math.cos(a), 9.8 - 4.2 * math.sin(a), zz + 7.0 * math.sin(a)) for a in [PI * k / 10 for k in range(11)]], 0.2, 'Chrom', n=5)


def windrad(z, t, name, x, zz, h, rnd, dr=0.6, y=0.0):
    """Papierwindrad in einem Klecks Rasierschaum oder Blumentopf."""
    t.zylinder((x, y, zz), (x, y + h, zz), 0.16, 'Farbe6', segs=6)
    d = dir_(dr)
    m = V((x, y + h - 0.3, zz)) + d * 0.45
    w = lebt(name, m, dict(art='dreh', achse=tuple(d), tempo=2.2), nah('dreh', 30, winkel=540, achse=tuple(d), dauer=2.4))
    with gestellt(w, m, dr):
        r = h * 0.3
        for k in range(4):
            a = PI / 2 * k
            e, q = V((0, math.cos(a), math.sin(a))), V((0, -math.sin(a), math.cos(a)))
            flaeche(w, [V((0, 0, 0)), e * r, e * r * 0.75 + q * r * 0.72 + V((0.02, 0, 0))], 'Papier%d' % (k % 4 + 1), oben=(1, 0, 0))
            flaeche(w, [V((0.05, 0, 0)), e * r * 0.75 + q * r * 0.72 + V((0.03, 0, 0)), q * r * 0.16 + V((r * 0.22, 0, 0))], 'Papier%d' % ((k + 1) % 4 + 1), oben=(1, 0, 0))
        w.kugel((r * 0.2, 0, 0), r * 0.1, 'Farbe2', segs=8, ringe=5)


def falter(z, name, punkte, tempo, mat, gr=1.0, libelle=False, phase=0.0):
    """Schmetterling oder Libelle auf fester Runde; die Flügel hängen am Körper und schlagen."""
    o = V(punkte[0])
    k = lebt(name, o, dict(art='bahn', punkte=[list(p) for p in punkte], tempo=tempo, phase=phase), dict(art='schweb', hub=0.5, periode=1.1))
    if libelle:
        k.dreh(0, 0, [(0, -4.4), (0.2, -4.2), (0.17, 0), (0.45, 0.4), (0.5, 1.3), (0, 1.7)], mat, segs=8, achse=(o, (1, 0, 0)))
        k.kugel(o + V((1.9, 0.05, 0)), 0.45, 'PflanzeB', segs=8, ringe=5)
    else:
        k.dreh(0, 0, [(0, -1.3 * gr), (0.2 * gr, -0.9 * gr), (0.24 * gr, 0.3 * gr), (0, 1.0 * gr)], 'Dunkel', segs=7, achse=(o, (1, 0, 0)))
        for sg in (-1, 1):
            k.rohr([o + V((0.8, 0.1, 0)) * gr, o + V((1.5, 0.6, 0.3 * sg)) * gr, o + V((1.8, 0.9, 0.55 * sg)) * gr], 0.035 * gr, 'Dunkel', n=3)
    f = None
    for sg in (-1, 1):
        f = f if libelle and f else lebt('%s_fluegel_%s' % (name, 'l' if sg < 0 else 'r'), o, dict(art='pendel', achse=(1, 0, 0), winkel=(16 if libelle else 46) * sg, periode=0.14 if libelle else 0.42), eltern=name)
        if libelle:
            for u, l in ((0.9, 4.6), (0.1, 4.2)):
                flaeche(f, [o + V((u, 0.35, 0.2 * sg)), o + V((u + 0.7, 0.55, l * 0.55 * sg)), o + V((u + 0.45, 0.65, l * sg)), o + V((u - 0.15, 0.6, l * 0.9 * sg)), o + V((u - 0.35, 0.45, l * 0.4 * sg))], 'Fluegel3')
        else:
            steil = V((0, 0.55, 0))
            def q(u, w):
                return o + V((u * gr, 0.2 + w * gr * 0.5, sg * w * gr))
            flaeche(f, [q(0.5, 0.1), q(1.7, 1.6), q(1.4, 2.7), q(0.3, 2.3), q(-0.1, 0.9)], mat)
            flaeche(f, [q(0.0, 0.1), q(-0.05, 1.2), q(-0.6, 1.9), q(-1.6, 1.7), q(-1.4, 0.7)], 'Fluegel2' if mat != 'Fluegel2' else 'Fluegel1')
            flaeche(f, [q(1.15, 1.7) + V((0, 0.04, 0)), q(1.2, 2.2) + V((0, 0.04, 0)), q(0.7, 2.0) + V((0, 0.04, 0)), q(0.7, 1.6) + V((0, 0.04, 0))], 'Papier1')
    return k


def nasse_fuesse(z, t, punkte, rnd):
    """Fußspuren aus Wasser entlang punkte; auf Fahrbahnen fehlen sie."""
    P = [V((p[0], 0, p[1])) for p in punkte]
    schritt, rest, k, n = 8.5, 3.0, 0, 0
    for a, b in zip(P, P[1:]):
        d = (b - a).normalized()
        l = (b - a).length
        s = rest
        while s < l:
            sg = 1 if k % 2 else -1
            q = a + d * s + d.cross(V((0, 1, 0))) * 2.6 * sg
            k += 1
            s += schritt
            if not z.frei(q.x, q.z, 0, 1, r=5.0) or not z.frei_moebel(q.x, q.z, 4.5):
                continue
            n += 1
            w = math.atan2(d.z, d.x) + 0.12 * sg
            def W(u, v):
                return (q.x + u * math.cos(w) - v * math.sin(w), 0.1, q.z + u * math.sin(w) + v * math.cos(w))
            umriss = [(-4.4, 0), (-3.9, 1.15), (-2.4, 1.35), (0, 1.0 * (0.75 if sg > 0 else 1.0)), (1.8, 1.6), (3.1, 1.75), (3.7, 1.0), (3.7, -0.9), (3.0, -1.75), (1.6, -1.65), (0, -1.0 * (1.0 if sg > 0 else 0.75)), (-2.4, -1.3), (-3.9, -1.1)]
            flaeche(t, [W(u, v) for u, v in umriss], 'Nass')
            for j in range(5):
                v = (-1.45 + 0.72 * j) * sg
                r = 0.52 - 0.05 * (4 - j if sg > 0 else 4 - j) * 0.8
                c = (4.75 - 0.12 * (4 - j) ** 1.5 * 0.7, v)
                flaeche(t, [W(c[0] + math.cos(x_) * r * 1.2, c[1] + math.sin(x_) * r) for x_ in [2 * PI * i / 6 for i in range(6)]], 'Nass')
        rest = s - l
    return n


# ------------------------------------------------------------------ Plätze vergeben und alles aufstellen
def kies_in_freiraum(z):
    """Kiesbetten (Badesalz, 9 breit neben der Fahrbahn) zählen für frei() mit: dort kommt nichts hin."""
    for s in z.strecken:
        P, N = s['pk'], len(s['pk'])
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
                    q = seite * (s['breite'] / 2 + 1.2 + 4.5)
                    z.sp.append((P[i][0] - fz / l * q, P[i][1] + fx / l * q, P[i][2], 5.5))


KIESORTE = []


def stelle(z, x, zz, r, hoch, was='', weit=30, ausser=(), rand=1.0):
    """Nächste freie Stelle zum Wunschort: weg von Strecken, Kiesbetten, Stützen, Möbeln und schon Vergebenem."""
    for k in range(int((weit / 1.1) ** 2 / 1.2) + 1):
        a, d = k * 2.39996, 1.1 * math.sqrt(k)
        px, pz = x + math.cos(a) * d, zz + math.sin(a) * d
        if not (r + rand < px < z.B - r - rand and r + rand < pz < z.T - r - rand):
            continue
        if any(math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr in z.kram):
            continue
        if z.frei(px, pz, 0, hoch, r=r) and z.frei_moebel(px, pz, r, ausser):
            z.kram.append((px, pz, r))
            return px, pz
    print(f'    Deko: kein Platz für {was} bei ({x:.0f}, {zz:.0f}), Radius {r}')
    return None


ORTE = {}


def plaene(z):
    """Große Dinge zuerst: Wunschorte aus der Lage der Möbel und Strecken, dann die nächste freie Stelle."""
    f = z.finde
    wa, kl, hk, wt, du, ma, ko = f('wanne'), f('klo'), f('hocker'), f('waschtisch'), f('dusche'), f('matte'), f('korb')
    ORTE.clear()
    def nimm(name, x, zz, r, hoch, **k):
        ORTE[name] = stelle(z, x, zz, r, hoch, name, **k)
    # Auge der Spirale: Schwerpunkt der engsten Wendel (Strecke der Art berg)
    berg = next((s for s in z.strecken if s['art'] == 'berg'), None)
    if berg:
        P = berg['pk']
        for i in range(0, len(P) - 20):
            for j in range(i + 20, min(i + 90, len(P))):
                if math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < 4:
                    stueck = P[i:j]
                    mx, mz = sum(p[0] for p in stueck) / len(stueck), sum(p[1] for p in stueck) / len(stueck)
                    nimm('leuchtturm', mx, mz, 8.4, 33, weit=9)
                    break
            if 'leuchtturm' in ORTE:
                break
    wr, wu = wa['x'] + wa['b'] / 2, wa['z'] + wa['t'] / 2
    if hk:
        nimm('waesche', hk['x'] - 78, hk['z'] - 44, 21.5, 44)
        nimm('regatta', hk['x'] - 35, hk['z'] - 1, 18, 7)
        nimm('waage', hk['x'] - 24, hk['z'] + 38, 10.5, 3)
    nimm('palme', wr + 21, wa['z'] + 2, 9, 60)
    nimm('lager', wr + 14, wu - 12, 10, 9)
    if wt:
        nimm('blumen', wt['x'] - 32, wt['z'] + 66, 14.5, 44)
        nimm('ventilator', wt['x'] - 34, wt['z'] + 97, 8.5, 36)
        nimm('monstera', z.B - 11, z.T - 13, 8.0, 36)
        nimm('foehn', wt['x'] - 40, wt['z'] + 34, 10.5, 6)
    if du:
        dx, dz = du['x'] + du['b'] / 2, du['z']
        nimm('insel', dx + 3, dz - 12, 13.5, 15)
        nimm('autowaesche', dx + 92, dz - 24, 13, 11)
        nimm('bogenhanf', 16, du['z'] - du['t'] / 2 - 15, 8, 38)
        nimm('post', 38, du['z'] - du['t'] / 2 - 9, 7, 5)
        nimm('eimer', 10, du['z'] - du['t'] / 2 - 34, 6.4, 13)
    if ma:
        nimm('katze', ma['x'] - 38, ma['z'] + 43, 11.8, 8)
        nimm('enten', ma['x'] - 32, ma['z'] + 17, 7.5, 8)
        nimm('rennen', ma['x'] - 72, ma['z'] - 16, 11.5, 6)
        nimm('buerste', ma['x'] + 38, ma['z'] + 16, 7.5, 3)
        nimm('buch', wr + 17, wu - 34, 8.5, 9)
    nimm('tribuene1', 246, 187, 8.6, 8)
    nimm('tribuene2', 108, 206, 8.6, 8)
    nimm('windrad', 172, 214, 3.4, 15)
    nimm('stiefel', z.tuer[1] + 10 if z.tuer else 195, 12, 7, 12)
    # Badesalzgläser neben den Kiesbetten
    KIESORTE.clear()
    for s in z.strecken:
        for a, b, seite in s.get('kies', []):
            P, N = s['pk'], len(s['pk'])
            i = int((a + b) / 2 * N) % N
            p0, p1 = P[(i - 1) % N], P[(i + 1) % N]
            l = math.hypot(p1[0] - p0[0], p1[1] - p0[1]) or 1
            nx, nz = -(p1[1] - p0[1]) / l * seite, (p1[0] - p0[0]) / l * seite
            KIESORTE.append((P[i][0] + nx * 27, P[i][1] + nz * 27, nx, nz, P[i][2]))
    k = 0
    for x, zz, nx, nz, y in KIESORTE:
        if y < 14 and k < 4 and 12 < x < z.B - 12 and 12 < zz < z.T - 12:
            p = stelle(z, x, zz, 7.6, 7, 'badesalz', weit=22)
            if p:
                k += 1
                ORTE['salz%d' % k] = (p[0], p[1], math.atan2(-nz, -nx))


def leben_und_deko(z):
    B, T, H = z.B, z.T, z.H
    rnd = random.Random(2024)
    f = z.finde
    O = ORTE
    wa, kl, wt, du, ko, rg, hz = f('wanne'), f('klo'), f('waschtisch'), f('dusche'), f('korb'), f('handtuchregal'), f('heizung')
    boden = Teil('deko_boden')
    W = {n: next(t for t in Teil.alle if t.name == 'wand_' + n) for n in 'nswo'}     # alles an der Wand verschwindet mit ihr
    pflanzen = Teil('deko_pflanzen')
    # ---- Wanne, Spiegel, Waschtisch
    if wa and wa.get('_oeffnung'):
        fest = Teil('deko_wanne')
        deko_wanne(z, wa, fest)
        fischernetz(z, W['w'], wa['z'] - wa['t'] / 2 + 8, wa['z'] + wa['t'] / 2 - 6, FLIESEN_H + 4, H - 8)
        falter(z, 'libelle', [(wa['x'] + dx, wa['h'] + dy, wa['z'] + dz) for dx, dy, dz in ((-38, 17, -2), (-14, 11, 14), (16, 16, 4), (42, 13, 16), (30, 22, -10), (-6, 19, -14))], 13, 'Fluegel1', libelle=True)
    if wt:
        deko_spiegel(z, wt)
        deko_waschtisch(z, wt, rnd)
    # ---- Bodenszenen
    bau = {
        'leuchtturm': lambda x, zz: deko_leuchtturm(z, boden, x, zz, rnd),
        'waesche': lambda x, zz: deko_waescheleine(z, boden, x, zz, rnd),
        'regatta': lambda x, zz: deko_regatta(z, boden, x, zz, 18, rnd),
        'waage': lambda x, zz: deko_waage(z, boden, x, zz),
        'palme': lambda x, zz: pf_palme(z, pflanzen, x, zz, rnd),
        'lager': lambda x, zz: deko_wannenlager(z, boden, x, zz - 3, rnd),
        'ventilator': lambda x, zz: deko_ventilator(z, boden, x, zz, blick=PI + 0.5),
        'foehn': lambda x, zz: foehn(z, boden, x, zz - 3, 0.5, rnd),
        'insel': lambda x, zz: deko_insel(z, boden, x, zz, rnd),
        'autowaesche': lambda x, zz: deko_autowaesche(z, boden, x + 2.5, zz + 3.5, 0.85, rnd),
        'post': lambda x, zz: flaschenpost(z, boden, x, zz, 0.7, rnd),
        'eimer': lambda x, zz: eimer(z, boden, x, zz, rnd),
        'katze': lambda x, zz: deko_katze(z, boden, x, zz, dr=0.35),
        'rennen': lambda x, zz: deko_schneckenrennen(z, boden, x, zz, rnd),
        'buerste': lambda x, zz: buerste(boden, x - 2, zz, 0.9),
        'buch': lambda x, zz: badebuch(boden, x, zz, 1.0),
        'tribuene1': lambda x, zz: schwammtribuene(z, boden, x, zz, PI, 1, rnd),
        'tribuene2': lambda x, zz: schwammtribuene(z, boden, x, zz, PI, 2, rnd),
        'windrad': lambda x, zz: (haufen(boden, x, zz, 2.8, 2.2, 'Schaum', rnd), windrad(z, boden, 'windrad', x, zz, 13, rnd, dr=-0.9)),
    }
    for n, g in bau.items():
        if O.get(n):
            g(*O[n][:2])
    for k in range(1, 5):
        if O.get('salz%d' % k):
            badesalz_glas(z, boden, *O['salz%d' % k], 'Badesalz%d' % k, rnd)
    if O.get('enten'):
        x, zz = O['enten']
        for k, (dx, dz, gr, mt) in enumerate(((-3.4, -1.0, 0.95, 'Ente'), (1.2, 1.5, 0.72, 'EnteRosa'), (4.6, 2.8, 0.55, 'EnteBlau'))):
            e = lebt('entenkind%d' % (k + 1), (x + dx, 0, zz + dz), nah('huepf', 24 + 3 * k, hub=1.8, dauer=0.9 + 0.3 * k), nah('wackel', 24 + 3 * k, winkel=10, dauer=1.0 + 0.3 * k))
            ente_bauen(e, x + dx, 0, zz + dz, gr=gr, dreh=-0.5 + 0.15 * k)
    if O.get('stiefel'):
        x, zz = O['stiefel']
        gummistiefel(boden, x - 1.5, zz - 3.0, 1.35, 'Farbe2')
        gummistiefel(boden, x + 2.0, zz + 1.2, 1.7, 'Farbe2')
    # ---- Pflanzen: Blumenhocker mit Farn, Orchidee und Korbmarante; Bogenhanf; Monstera
    if O.get('blumen'):
        x, zz = O['blumen']
        for (dx, dz, r, h) in ((-4.0, -6.0, 6.0, 22), (5.6, 1.5, 5.4, 14), (-4.6, 6.6, 5.0, 7)):
            px, pz = x + dx, zz + dz
            boden.dreh(px, pz, [(0, h - 1.4), (r - 0.4, h - 1.4), (r, h - 0.9), (r, h - 0.4), (r - 0.4, h), (0, h)], 'HolzBad', segs=24)
            for k in range(3):
                a = k * 2 * PI / 3 + dx
                boden.zylinder((px + math.cos(a) * (r - 0.8), 0, pz + math.sin(a) * (r - 0.8)), (px + math.cos(a) * r * 0.45, h - 1.3, pz + math.sin(a) * r * 0.45), 0.5, 'HolzBad', segs=8, r2=0.65)
        x1, z1 = x - 4.0, zz - 6.0
        ye = topf(boden, x1, z1, 22, 4.4, 7, 'TopfRosa', band='Farbe6')
        pf_farn(z, pflanzen, x1, z1, ye, 15, rnd, name='farn')
        x2, z2 = x + 5.6, zz + 1.5
        ye = topf(boden, x2, z2, 14, 3.2, 5.4, 'TopfWeiss', rand=False)
        pf_orchidee(pflanzen, x2, z2, ye, rnd, 'Orchidee1', az=0.9, gr=1.25)
        pf_orchidee(pflanzen, x2 - 0.6, z2 - 0.5, ye, rnd, 'Orchidee2', az=-0.5, gr=1.05)
        x3, z3 = x - 4.6, zz + 6.6
        ye = topf(boden, x3, z3, 7, 3.5, 5.6, 'TopfBlau', band='Farbe6')
        pf_calathea(pflanzen, x3, z3, ye, 11, rnd)
        # Zinkkännchen am Boden, Schnecke am Topf
        boden.dreh(x + 6.8, zz + 9.0, [(0, 0), (2.2, 0), (2.4, 0.4), (2.0, 4.6), (1.7, 4.6), (1.9, 0.9), (0, 0.9)], 'GeraetGrau', segs=16)
        boden.rohr([(x + 8.6, 1.4, zz + 9.0), (x + 10.4, 3.4, zz + 9.4), (x + 11.0, 5.0, zz + 9.6)], [0.42, 0.32, 0.26], 'GeraetGrau', n=7)
        falter(z, 'schmetterling', [(x + dx, dy, zz + dz) for dx, dy, dz in ((-14, 40, -10), (2, 46, -18), (16, 38, -4), (8, 34, 12), (-10, 44, 16), (-20, 50, 4))], 9, 'Fluegel1', gr=1.0)
    if O.get('bogenhanf'):
        x, zz = O['bogenhanf']
        ye = topf(boden, x, zz, 0, 6.4, 9.5, 'TopfSenf', rand=False, band='Farbe6', segs=22)
        pf_bogenhanf(z, pflanzen, x, zz, ye, 27, rnd, n=12)
        schnecke(boden, x + 6.8, 0.05, zz + 5.6, 'Haus2', dreh=0.8, gr=0.8)
    if O.get('monstera'):
        x, zz = O['monstera']
        ye = topf(boden, x, zz, 0, 6.6, 10, 'TopfBlau', band='TopfWeiss', segs=22)
        pf_monstera(z, pflanzen, x, zz, ye, rnd, 'monstera', blaetter=6, hoch=26)
    # Hängeampeln an der Decke
    amp = []
    if wa:
        amp.append((15, wa['z'] + wa['t'] / 2 + 13, 70, 'TopfWeiss', 'tute', ((0.4, 24), (2.2, 16), (4.4, 28))))
    if ko:
        amp.append((ko['x'] + 34, 11, 76, 'TopfRosa', 'farn', ((1.2, 14), (2.6, 18))))
    if wt:
        amp.append((B - 10, wt['z'] + wt['t'] / 2 + 13, 74, 'TopfSenf', 'tute', ((2.6, 28), (3.9, 20), (1.6, 16))))
    for k, (x, zz, y, mt, art, rk) in enumerate(amp):
        ampel(z, 'haengeampel%d' % (k + 1), x, zz, y, rnd, mt, art, rk, phase=0.33 * k)
    # ---- Nordwand: Waschmaschine zwischen Korb und Regal, Uhr, Efeu auf dem Wandbord
    if ko and rg:
        l, r = ko['x'] + ko['b'] / 2, rg['x'] - rg['b'] / 2
        x = (l + r) / 2 + 1
        if r - l > 30 and all(z.frei(x + dx, 13, 0, 58, r=11) for dx in (-4, 0, 4)):
            deko_waschmaschine(z, boden, x, 0.0, rnd)
            # der vermisste Socken klemmt zwischen Korb und Maschine
            with gestellt(boden, (l + 1.2, 5.2, 21.0), 0.6, kipp=((0, 0, 1), 0.25)):
                socke_haengend(boden, (0, 4.4, 0), 'RingelGruen', gr=0.95)
        uhr(z, W['n'], ko['x'] - 1, 86, rnd)
    if kl:
        yb = kl['h'] + 52
        ye = topf(W['n'], kl['x'] - 11.0 + 0.0, 3.6, yb, 1.9, 3.2, 'TopfBlau', rand=False, segs=14)
        pf_efeutute(z, pflanzen, kl['x'] - 11.0, 3.6, ye, rnd, ranken=((1.9, 20), (2.8, 14), (0.9, 9)), krone=6, gr=1.15)
        knoten('bordkerze', (kl['x'] + 7, yb + 4.4, 3.6), dict(art='schein', farbe='#ffb45e', groesse=9, staerke=0.45, wie='flacker'))
        # Salzlampe auf dem Spülkasten-Sims
        if z.frei(kl['x'], 3, kl['h'] + 14, kl['h'] + 24, r=3):
            W['n'].klotz(kl['x'] - 3.5, 2.4, 6.0, 2.4, kl['h'] + 13.0, kl['h'] + 14.0, 'HolzBad', r=0.4, fo=0.2, n=2)
            muschel(W['n'], kl['x'] - 7.2, kl['h'] + 14, 1.9, 1.5, dreh=0.4)
            s = lebt('salzlampe', (kl['x'] - 2.2, kl['h'] + 17, 2.6), dict(art='licht', von=0.7, bis=1.0, periode=5), dict(art='schein', farbe='#ff9a5e', groesse=11, staerke=0.45))
            s.dreh(kl['x'] - 2.2, 2.6, [(0, kl['h'] + 14.6), (1.7, kl['h'] + 14.6), (2.0, kl['h'] + 16), (1.5, kl['h'] + 18.2), (0.7, kl['h'] + 19.8), (0, kl['h'] + 20.1)], 'Salzlampe', segs=9, welle=(0.08, 4))
            W['n'].dreh(kl['x'] - 2.2, 2.6, [(0, kl['h'] + 14), (1.9, kl['h'] + 14), (1.8, kl['h'] + 14.6), (0, kl['h'] + 14.6)], 'Teak', segs=16)
    if rg:
        deko_spinnennetz(z, W['o'])
    # Fensterbank: Orchidee und Luftpflanze, Lichterkette über dem Rahmen
    if getattr(z, 'fenster', None):
        x0, x1, y0, y1 = z.fenster
        ye = topf(W['n'], x0 + 24, 0.8, y0, 2.4, 4.2, 'TopfRosa', rand=False, segs=16)
        pf_orchidee(pflanzen, x0 + 24, 0.8, ye, rnd, 'Orchidee2', az=0.35, gr=0.95)
        glas_mit(W['n'], x0 + 46, 0.6, y0, 2.0, 6.0, 'Badesalz2', schleife='Stoff1')
        glas_mit(W['n'], x0 + 51, 0.8, y0, 1.7, 4.8, 'Badesalz1', schleife='Stoff4')
        schneckenhaus_muschel(W['n'], (x0 + 35, y0, 1.0), 1.1, 'Muschel2', dreh=0.5)
        pts = [(x0 - 3 + (x1 - x0 + 6) * k / 24, y1 + 3.0 - 4.5 * abs(math.sin(PI * k / 24 * 4)), 1.2) for k in range(25)]
        lichterkette(z, 'fensterkette', pts, W['n'], ('Birne', 'BirneBlau', 'Birne', 'BirneRosa'), 1)
        knoten('fensterstaub', ((x0 + x1) / 2, y0 + 4, 26), dict(art='teilchen', sorte='staub', menge=1.3, weit=30, groesse=1.3))
        knoten('fensterkerze', (x1 - 6, y0 + 3.8, 0), dict(art='schein', farbe='#ffb45e', groesse=13, staerke=0.4, wie='flacker'))
        mobile(z, (x0 + x1) / 2 - 16, 34, H, rnd)
    # ---- Dusche: Tropfen, Dampf, Puschel am Seil, Wasserstrudel
    if du:
        kx, kz = min(du['x'], 34.0), du['z']
        knoten('duschtropfen', (kx, 106.2, kz), dict(art='teilchen', sorte='tropfen', menge=2.4, weit=6.2, groesse=1.3, auf=2.3, dauer=1.85),
               dict(art='teilchen', sorte='dampf', menge=0.6, weit=9, groesse=2.4))
        knoten('duschdampf', (kx + 4, 2, kz - 4), dict(art='teilchen', sorte='dampf', menge=1.4, weit=17, groesse=3.0, auf=1.7, dauer=1.8), dict(art='teilchen', sorte='blasen', menge=0.8, weit=14, groesse=1.2, auf=1.3))
        px, pz = 3.6, kz + 9.5
        p = lebt('duschpuschel', (px, 46, pz), dict(art='pendel', achse=(1, 0, 0), winkel=5, periode=2.8), nah('wackel', 40, winkel=14, achse=(1, 0, 0), dauer=2.4, takt=1.0))
        p.zylinder((px, 46, pz), (px, 38, pz), 0.14, 'Seil', segs=5)
        for k in range(13):
            y = 1 - (k + 0.5) / 6.5
            a, r = k * 2.4, math.sqrt(max(0, 1 - y * y))
            p.weich(p.kissen((px + math.cos(a) * r * 1.7, 35.6 + y * 1.9, pz + math.sin(a) * r * 1.7), (1.3, 1.1, 1.3), 'Bade1' if k % 3 else 'Seife', e=1.0, segs=6, ringe=4))
        W['w'].klotz(0.5, pz, 0.5, 1.0, 45.0, 47.0, 'Chrom', r=0.5, n=2)
        W['w'].zylinder((0.5, 46, pz), (3.8, 46.2, pz), 0.3, 'Chrom', segs=6)
    # ---- Südwand: Bademäntel, Bord mit Gläsern, Bilder, Aquarium, Mauseloch, Nachtlicht
    zierfliesen(z, W)
    suedwand(z, W['s'], boden, pflanzen, rnd)
    deko_mausloch(z, W['s'])
    # ---- Westwand: Baustelle unter dem fehlenden Fliesenstück
    if hz and wa:
        zz = (wa['z'] + wa['t'] / 2 + hz['z'] - hz['t'] / 2) / 2 + 1
        if all(z.frei(6, zz + d, 0, 14, r=7) for d in (-8, 0, 8)):
            deko_baustelle(z, boden, zz, rnd)
    ostwand(z, wt, W['o'], boden, pflanzen, rnd)
    # ---- Nasse Fußspuren von der Wanne zur Matte und weiter zum Waschtisch
    nass = Teil('deko_nass')
    ma, hk = f('matte'), f('hocker')
    if wa and ma and hk:
        nasse_fuesse(z, nass, [(wa['x'] + wa['b'] / 2 + 6, wa['z'] + 22), (ma['x'] + 52, ma['z'] - 22), (ma['x'] + 26, ma['z'] + 8), (ma['x'] + 48, ma['z'] + 62), (hk['x'] + 10, hk['z'] + 150)], rnd)
        nasse_fuesse(z, nass, [(hk['x'] - 52, hk['z'] - 82), (hk['x'] - 62, hk['z'] - 10), (hk['x'] - 24, hk['z'] + 24), (hk['x'] + 20, hk['z'] + 4)], rnd)
    streckenrand(z, boden, rnd)
    bodenschmuck(z, boden)


def bodenschmuck(z, t):
    """Kleine Rauten in den Fugenkreuzen der Bodenfliesen (Raster 15 wie in muster.js) und Wellenborte auf der Badematte."""
    n = 15
    du, ma, wa = z.finde('dusche'), z.finde('matte'), z.finde('wanne')
    def in_moebel(x, zz, r):
        return any(m and abs(x - m['x']) < m['b'] / 2 + r and abs(zz - m['z']) < m['t'] / 2 + r for m in (du, ma, wa))
    for i in range(1, int(z.B / n) + 1):
        for j in range(1, int(z.T / n)):
            x, zz = i * n, j * n
            if (i + j) % 2 or in_moebel(x, zz, 1.5) or x > z.B - 3:
                continue
            r = 1.75
            flaeche(t, [(x + r, 0.04, zz), (x, 0.04, zz + r), (x - r, 0.04, zz), (x, 0.04, zz - r)], ('RauteBlau', 'RauteKoralle')[(i // 2 + j // 2) % 3 == 0])
    if ma:
        y = min(ma['h'], 0.3) + 0.04
        hb, ht = ma['b'] / 2, ma['t'] / 2
        for zq, b in ((-ht + 3.2, 0.7), (-ht + 5.4, 0.35), (ht - 5.4, 0.35), (ht - 3.2, 0.7)):
            m = 24
            P = [(ma['x'] - hb + 3 + (2 * hb - 6) * k / m, ma['z'] + zq + 0.55 * math.sin(k * PI / 2)) for k in range(m + 1)]
            for (xa, za), (xb, zb) in zip(P, P[1:]):
                flaeche(t, [(xa, y, za - b), (xb, y, zb - b), (xb, y, zb + b), (xa, y, za + b)], 'MatteHell')
        for k in range(5):
            flaeche(t, [(ma['x'] - hb * 0.72 + hb * 0.36 * k + math.cos(a) * r, y, ma['z'] + math.sin(a) * r) for a, r in [(2 * PI * i / 10 + 0.5 * k, 3.4 if i % 2 == 0 else 1.6) for i in range(10)]], 'MatteHell')


MAT.update({
    'RauteBlau':    dict(f='#6fbdb4', r=0.25, k=0.5), 'RauteKoralle': dict(f='#ee9468', r=0.25, k=0.5),
    'MatteHell':    dict(f='#e4f2fb', r=1.0, s=1.0, mu='flausch', f2='#cfe5f4'),
})


def uhr(z, t, x, y, rnd):
    """Runde Baduhr an der Nordwand ohne Ziffern: Rahmen wie ein Bullauge, Sekundenzeiger läuft."""
    t.dreh(0, 0, [(0, 0), (9.6, 0), (10.0, 0.8), (9.4, 1.8), (8.3, 1.6), (8.1, 0.7), (0, 0.7)], 'Farbe3', segs=32, achse=((x, y, 0), (0, 0, 1)), mats=['Farbe3', 'Farbe3', 'Farbe3', 'Farbe3', 'Farbe3', 'Farbe6'])
    for k in range(12):
        a = 2 * PI * k / 12
        r = 0.55 if k % 3 == 0 else 0.3
        t.dreh(0, 0, [(r, 0), (r * 0.8, 0.2), (0, 0.25)], 'Farbe1' if k % 3 == 0 else 'Dunkel', segs=8, achse=((x + math.sin(a) * 6.9, y + math.cos(a) * 6.9, 0.72), (0, 0, 1)))
    for l, a, b in ((4.2, 7.6 / 12 * 2 * PI, 0.36), (6.2, 0.6 * 2 * PI, 0.25)):
        t.rohr([(x, y, 1.05), (x + math.sin(a) * l, y + math.cos(a) * l, 1.05)], b, 'Dunkel', n=5)
    s = lebt('sekundenzeiger', (x, y, 1.45), dict(art='dreh', achse=(0, 0, 1), tempo=-0.6))
    s.rohr([(x, y - 1.6, 1.45), (x, y + 6.6, 1.45)], 0.12, 'Farbe1', n=4)
    s.kugel((x, y, 1.45), 0.5, 'Messing', segs=8, ringe=5, skala=(1, 1, 0.6))


def mobile(z, x, zz, H, rnd):
    """Holzfische und Muscheln an Fäden unter der Decke, das Mobile dreht sich langsam im Fensterlicht."""
    m = lebt('mobile', (x, H, zz), dict(art='dreh', tempo=0.22), dict(art='pendel', achse=(1, 0, 0.4), winkel=1.4, periode=5))
    m.zylinder((x, H, zz), (x, H - 9, zz), 0.1, 'Seil', segs=4)
    m.zylinder((x - 11, H - 9, zz), (x + 11, H - 9, zz), 0.35, 'Rinde', segs=7, rund=0.1)
    m.zylinder((x, H - 9.7, zz - 9), (x, H - 9.7, zz + 9), 0.35, 'Rinde', segs=7, rund=0.1)
    for k, (dx, dz, l, art) in enumerate(((-10, 0, 14, 'Farbe1'), (10, 0, 11, 'Farbe3'), (0, -8.4, 12, 'Farbe2'), (0, 8.4, 16, 'Farbe4'), (-5, 0, 8, 'stern'), (5, 0, 19, 'stern'), (0, 0, 13, 'ring'))):
        o = V((x + dx, H - 9 - l, zz + dz))
        m.zylinder((x + dx, H - 9, zz + dz), o, 0.05, 'Seil', segs=3)
        if art == 'stern':
            seestern(m, o - V((0, 2, 0)), 2.2, 'Seestern', nn=(0.2, 0, 1), dreh=PI / 2)
            seestern(m, o - V((0, 2, 0.02)), 2.2, 'Seestern', nn=(-0.2, 0, -1), dreh=PI / 2)
        elif art == 'ring':
            m.kugel(o - V((0, 1.2, 0)), 1.2, 'Bullauge', segs=10, ringe=7)
        else:
            fisch = [(-4.0, 1.5), (-2.6, 0.35), (-0.8, 1.55), (1.2, 1.7), (2.8, 0.9), (3.6, 0), (2.8, -0.9), (1.2, -1.7), (-0.8, -1.55), (-2.6, -0.35), (-4.0, -1.5)]
            w = k * 0.9
            platte(m, fisch, 0.5, art, lambda u, v, q: o + V((u * math.cos(w) - (q - 0.25) * math.sin(w), v - 1.7, u * math.sin(w) + (q - 0.25) * math.cos(w))))
            for u in (-0.6, 1.0):
                platte(m, [(u - 0.25, 1.35), (u + 0.25, 1.35), (u + 0.25, -1.35), (u - 0.25, -1.35)], 0.6, 'Farbe6', lambda a, b, q: o + V((a * math.cos(w) - (q - 0.3) * math.sin(w), b - 1.7, a * math.sin(w) + (q - 0.3) * math.cos(w))))


def suedwand(z, wand, boden, pflanzen, rnd):
    B, T, H = z.B, z.T, z.H
    du = z.finde('dusche')
    x0 = du['x'] + du['b'] / 2 if du else 60
    # Aquarium auf dem Schränkchen
    hoch = 0
    for x in range(int(x0) + 44, int(x0) + 80, 3):
        if all(z.frei(x + dx, T - 10, 0, 36, r=8.6) for dx in (-9, 0, 9)):
            hoch = deko_aquarium(z, boden, x, T, rnd)
            z.kram += [(x + dx, T - 9, 9) for dx in (-8, 0, 8)]
            xa = x
            break
    else:
        xa = x0 + 55
    # Bild über dem Aquarium
    bilderrahmen(wand, 's', xa - 9, 74, 20, 25, z, stil=2)
    bilderrahmen(wand, 's', xa + 12, 80, 15, 15, z, stil=0)
    # Hakenleiste mit zwei Bademänteln
    xh = xa + 48
    y = 84.0
    wand.klotz(xh, T - 0.6, 17, 0.6, y - 1.6, y + 1.6, 'HolzBad', r=0.5, fo=0.3, fu=0.3, n=2)
    for dx in (-13, -4.4, 4.4, 13):
        wand.rohr([(xh + dx, y, T - 1), (xh + dx, y - 0.5, T - 3.0), (xh + dx, y + 1.4, T - 3.6)], 0.4, 'Messing', n=7)
    for k, (dx, mt, kr) in enumerate(((-13, 'Frottee1', 'Frottee4'), (4.4, 'Frottee3', 'Frottee2'))):
        x = xh + dx + 0
        m = wand
        gr = 1.0 if k == 0 else 0.72
        n = 16
        ringe = []
        for (dy, a, b) in ((0, 2.2, 0.8), (-2.2, 5.2, 1.4), (-5, 6.4, 1.8), (-14, 6.2, 1.8), (-19, 5.4, 1.6), (-24, 6.6, 2.0), (-38, 7.6, 2.3), (-46, 8.0, 2.4)):
            falt = 0.09 * min(1, max(0, -dy - 14) / 20)
            ringe.append([V((x + math.cos(w) * a * gr * (1 + falt * math.sin(6 * w)), y - 0.7 + dy * gr, T - 1.0 - b * 1.0 - math.sin(w) * b * (1 + falt * 3 * math.sin(6 * w)) * 0.95)) for w in [2 * PI * j / 20 for j in range(20)]])
        m.weich(m.loft(ringe, mt))
        for sg in (-1, 1):        # Ärmel, Kragen, Bindegürtel, Tasche
            m.rohr([(x + sg * 4.6 * gr, y - 3.4 * gr, T - 2.6), (x + sg * 7.6 * gr, y - 9 * gr, T - 2.7), (x + sg * 8.6 * gr, y - 17 * gr, T - 2.8), (x + sg * 8.7 * gr, y - 22 * gr, T - 2.9)], [1.6 * gr, 1.9 * gr, 2.0 * gr, 2.1 * gr], mt, n=7)
            m.rohr([(x + sg * 8.7 * gr, y - 20.5 * gr, T - 2.9), (x + sg * 8.75 * gr, y - 23 * gr, T - 2.9)], 2.25 * gr, kr, n=7)
            m.rohr([(x + sg * 1.4 * gr, y - 1.6 * gr, T - 2.6), (x + sg * 2.4 * gr, y - 6 * gr, T - 4.6), (x + sg * 0.9 * gr, y - 16 * gr, T - 4.6), (x + sg * 0.5 * gr, y - 19 * gr, T - 4.4)], 0.8 * gr, kr, n=6, flach=1.0)
            m.klotz(x + sg * 3.8 * gr, T - 5.3, 1.9 * gr, 0.35, y - 31 * gr, y - 26 * gr, mt, r=0.3, n=1)
            m.rohr([(x + sg * 0.3, y - 19.5 * gr, T - 5.0), (x + sg * 1.0, y - 24 * gr, T - 5.4), (x + sg * 1.2, y - 29 * gr, T - 5.6)], 0.38, kr, n=5)
        m.rohr([(x + math.cos(w) * 5.7 * gr, y - 19.4 * gr, T - 2.7 - math.sin(w) * 2.0) for w in [2 * PI * j / 18 for j in range(19)]], 0.65 * gr, kr, n=6, seite=(0, 1, 0))
    # Bord mit Gläsern, Seifen, Rolle und hängender Pflanze
    xb = xh + 58
    yb = 66.0
    wand.klotz(xb, T - 4.0, 27, 4.0, yb - 1.5, yb, 'HolzBad', r=0.5, fo=0.4, fu=0.3, n=2)
    for dx in (-20, 0, 20):
        wand.rohr([(xb + dx, yb - 1.6, T - 6.4), (xb + dx, yb - 5.2, T - 3.6), (xb + dx, yb - 7.8, T - 0.5)], 0.4, 'Messing', n=6)
        wand.zylinder((xb + dx, yb - 1.6, T - 0.4), (xb + dx, yb - 8.4, T - 0.4), 0.4, 'Messing', segs=6)
    for k, (dx, inh, r, h) in enumerate(((-23, 'Badesalz1', 2.7, 9), (-16.6, 'Badesalz2', 2.4, 7.4), (-10.6, 'Kugeln', 2.9, 8), (9.6, 'Badesalz4', 2.6, 8.4), (15.8, 'Badesalz3', 2.3, 6.6))):
        glas_mit(wand, xb + dx, T - 4.2, yb, r, h, inh, schleife='Stoff%d' % (k % 4 + 1))
    schneckenhaus_muschel(wand, (xb - 5.6, yb, T - 5.4), 1.2, 'Muschel3', dreh=0.3)
    seestern(wand, (xb + 3.8, yb + 2.4, T - 1.9), 2.6, 'Seestern2', nn=(0, 0.25, -1), dreh=PI / 2)
    ye = topf(wand, xb + 23, T - 4.2, yb, 2.9, 5, 'TopfWeiss', rand=False, band='TopfBlau', segs=16)
    pf_efeutute(z, wand, xb + 23, T - 4.4, ye, rnd, ranken=((-1.2, 26), (-2.2, 18), (-0.4, 22)), krone=8, gr=1.35)
    # Bilder und Seesterne weiter rechts
    xr = xb + 62
    bilderrahmen(wand, 's', xr - 14, 84, 19, 24, z, stil=2)
    bilderrahmen(wand, 's', xr + 7, 90, 14, 14, z, stil=0)
    bilderrahmen(wand, 's', xr + 7, 74, 14, 12, z, stil=1)
    seestern(wand, (xr + 24, 86, T - 0.1), 4.2, 'Seestern', nn=(0, 0, -1), dreh=0.4)
    seestern(wand, (xr + 30, 77, T - 0.1), 2.8, 'Seestern2', nn=(0, 0, -1), dreh=1.0)
    # Nachtlicht in Muschelform an der Steckdose, nah an der Bodenstrecke
    if MAUS:
        xn = MAUS['loch'][0] - 24
        steckdose(wand, 's', xn, 9, z)
        l = lebt('nachtlicht', (xn, 10.4, T - 2), dict(art='licht', wie='puls', von=0.55, bis=0.8, periode=5), dict(art='schein', farbe='#ffb98a', groesse=12, staerke=0.45))
        ringe = []
        nn = 11
        for i in range(5):
            s = i / 4
            ringe.append([l.bm.verts.new(V((xn + math.cos(a) * 3.1 * (0.15 + 0.85 * s) * (1 + 0.05 * (j % 2) * s), 8.6 + math.sin(a) * 3.4 * (0.1 + 0.9 * s) * (1 + 0.05 * (j % 2) * s), T - 1.2 - 1.3 * math.sin(PI * (0.15 + 0.6 * s)) - 0.25 * (j % 2) * s))) for j, a in enumerate([PI * (0.02 + 0.96 * j / (nn - 1)) for j in range(nn)])])
        fl = [l.face([a[j], a[j + 1], b[j + 1], b[j]], 'Nachtlicht') for a, b in zip(ringe, ringe[1:]) for j in range(nn - 1)]
        for q in fl:
            q.normal_update()
            if q.normal.z > 0:
                q.normal_flip()
        l.weich(fl)
        wand.klotz(xn, T - 1.0, 1.8, 0.7, 7.6, 9.6, 'Geraet', r=0.4, fo=0.2, fu=0.2, n=2)


def zierfliesen(z, W):
    """Bemalte Zierfliesen zwischen den einfarbigen, an Süd-, Ost- und Nordwand, Unterkante auf dem Fugenraster (10 × 5)."""
    B, T = z.B, z.T
    orte = [('s', u, v) for u, v in ((205, 15), (235, 30), (255, 10), (325, 25), (345, 10), (185, 5))] + [('o', u, v) for u, v in ((205, 35), (225, 45), (255, 30), (45, 25), (105, 40))] + [('n', u, v) for u, v in ((145, 25), (145, 50), (235, 15), (245, 45), (285, 55))]
    for k, (w, u, v) in enumerate(orte):
        q0 = V((u, 0, T - 5)) if w == 's' else (V((B - 5, 0, u)) if w == 'o' else V((u, 0, 5)))
        if not z.frei_moebel(q0.x, q0.z, 2) or (w == 'n' and z.tuer and z.tuer[0] - 14 < u < z.tuer[1] + 4):
            continue
        t = W[w]
        def P(a, b, tt):
            return V((a, b, T - tt)) if w == 's' else (V((B - tt, b, a)) if w == 'o' else V((a, b, tt)))
        ob = P(0, 0, 1) - P(0, 0, 0)
        cu, cv = u + 5.0, v + 2.5
        flaeche(t, [P(cu + sx * 4.7, cv + sy * 2.25, 0.06) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 'Farbe6', oben=ob)
        if k % 3 == 0:
            flaeche(t, [P(cu + a, cv + b, 0.1) for a, b in ((-3.6, 1.2), (-2.2, 0.2), (-0.4, 1.4), (1.6, 1.0), (3.0, 0), (1.6, -1.0), (-0.4, -1.4), (-2.2, -0.2), (-3.6, -1.2))], ('Farbe1', 'Farbe3')[k % 2], oben=ob)
        elif k % 3 == 1:
            for j in range(3):
                c = cu - 2.8 + 2.8 * j
                flaeche(t, [P(c + math.cos(a) * 1.5, cv - 0.9 + math.sin(a) * 1.7, 0.1 + 0.02 * j) for a in [PI * i / 8 for i in range(9)]], ('Farbe3', 'Farbe4')[j % 2], oben=ob)
        else:
            flaeche(t, [P(cu + math.cos(a) * r, cv + math.sin(a) * r, 0.1) for a, r in [(2 * PI * i / 10 + PI / 2, 2.0 if i % 2 == 0 else 0.95) for i in range(10)]], 'Farbe2', oben=ob)


def ostwand(z, wt, wand, boden, pflanzen, rnd):
    """Bambusleiter mit Handtüchern neben dem Regal, Teakbank mit Körben unter der Wand, Strohhut am Haken."""
    B, T = z.B, z.T
    if not wt:
        return
    # Leiter
    for zm in range(int(wt['z'] - wt['t'] / 2 - 18), 30, -3):
        if all(z.frei(x, zm + d, 0, 74, r=1.2) for x in (B - 13, B - 7, B - 2) for d in (-9, 0, 9)):
            for sg in (-1, 1):
                boden.zylinder((B - 13, 0, zm + sg * 8), (B - 1.2, 72, zm + sg * 7), 0.75, 'HolzBad', segs=9, rund=0.2, r2=0.65)
            for k in range(6):
                s = 0.13 + 0.15 * k
                xx = B - 13 + 11.8 * s
                boden.zylinder((xx, 72 * s, zm - 8.6), (xx, 72 * s, zm + 8.6), 0.5, 'HolzBad', segs=8, rund=0.15)
            for k, (s, mt, br, l) in enumerate(((0.73, 'Frottee1', 11, 17), (0.43, 'Frottee3', 10, 13))):
                xx, y = B - 13 + 11.8 * s, 72 * s
                pf = [(xx + 1.3, y - l * 0.7, zm), (xx + 1.0, y - 4, zm), (xx + 0.75, y, zm), (xx, y + 0.85, zm), (xx - 0.75, y, zm), (xx - 1.0, y - 4, zm), (xx - 1.2, y - l * 0.6, zm), (xx - 1.3, y - l, zm)]
                tuch(boden, pf, (0, 0, 1), br, 0.5, mt, welle=0.5, wellen=1.8, nb=8, saum_welle=lambda u: abs(u - 0.45) * 1.3, streifen=[(-0.42, -0.34, 'Frottee4'), (0.34, 0.42, 'Frottee4')])
            tillandsie(pflanzen, (B - 13 + 11.8 * 0.88 - 0.4, 72 * 0.88 + 0.6, zm + 3), 5.5, rnd)
            break
    # Teakbank an der Wand hinter der langen Geraden
    zb = wt['z'] + wt['t'] / 2 + 34
    hb = 20.0
    xb = B - 7.0
    if all(z.frei(xb, zb + d, 0, 26, r=5.6) for d in (-18, -9, 0, 9, 18)):
        for k in range(4):
            boden.klotz(xb - 4.2 + 2.8 * k, zb, 1.15, hb, 16.6, 18, 'Teak', r=0.3, fo=0.3, fu=0.2, n=1)
        for sg in (-1, 1):
            boden.klotz(xb, zb + sg * (hb - 3), 5.2, 0.9, 15.2, 16.7, 'Teak', r=0.2, n=1)
            for q in (-4.2, 4.2):
                boden.zylinder((xb + q, 0, zb + sg * (hb - 3)), (xb + q, 15.4, zb + sg * (hb - 3)), 0.8, 'Teak', segs=9, rund=0.15)
        boden.dreh(xb - 0.5, zb - 8, [(0, 0), (4.2, 0), (5.0, 8), (4.6, 8), (4.0, 1), (0, 1)], 'Weide2', segs=22, welle=(0.03, 11))
        for k, mt in enumerate(('Frottee2', 'Frottee1', 'Frottee3', 'Frottee4')):
            a = k * 1.57 + 0.4
            handtuch_rolle(boden, (xb - 0.5 + math.cos(a) * 1.9, 2, zb - 8 + math.sin(a) * 1.9), (xb - 0.5 + math.cos(a) * 2.2, 10.4, zb - 8 + math.sin(a) * 2.2), 1.7, mt)
        # unter der Bank: Schiffchen im Trockendock, Muscheln
        papierboot(boden, xb - 1.0, 0.45, zb + 6, 'Papier2', gr=1.3, dreh=1.3, wimpel='Farbe3')
        muschel(boden, xb + 0.5, 0, zb + 12.5, 2.0, dreh=2.0)
        # oben: Laterne, Badebürste, Seifenstapel
        y = 18.0
        kerzen(z, 'banklaterne', [(xb, zb + 13, y + 1, 1.3, 3.2, 'Kerze')], boden, schein=11, phase=0.5)
        for a in range(4):
            q = dir_(PI / 4 + a * PI / 2) * 2.7
            boden.zylinder((xb + q.x, y, zb + 13 + q.z), (xb + q.x, y + 8, zb + 13 + q.z), 0.22, 'Messing', segs=5)
        boden.klotz(xb, zb + 13, 2.4, 2.4, y, y + 0.9, 'Messing', r=0.3, n=1)
        boden.dreh(xb, zb + 13, [(3.0, y + 7.8), (2.9, y + 8.4), (0.8, y + 10.6), (0, y + 10.8)], 'Messing', segs=12)
        rohrring(boden, (xb, y + 11.7, zb + 13), 1.1, 0.16, 'Messing', n=14, achse='x')
        with gestellt(boden, (xb, y, zb + 1), 0):
            seifenstapel(boden, 0, 0, rnd, 4)
        boden.klotz(xb - 0.3, zb - 9.5, 4.0, 5.2, y, y + 1.5, 'Frottee3', r=0.9, fo=0.6, fu=0.4, n=2, m=1)
        boden.klotz(xb - 0.1, zb - 9.3, 3.7, 4.9, y + 1.5, y + 2.9, 'Frottee2', r=0.9, fo=0.6, fu=0.4, n=2, m=1)
        tillandsie(pflanzen, (xb, y + 3.0, zb - 9), 4.6, rnd, n=11)
        # Strohhut mit Band am Haken darüber
        m = V((B - 0.2, 66, zb + 4))
        wand.dreh(0, 0, [(0, 4.2), (2.6, 4.1), (3.8, 3.0), (4.2, 1.0), (8.4, 0.7), (8.7, 0.45), (8.4, 0.15), (0, 0.1)], 'Weide2', segs=30, achse=(m, (-1, -0.12, 0)), welle=(0.012, 15))
        wand.dreh(0, 0, [(4.25, 0.95), (4.35, 1.3), (4.15, 2.3), (3.9, 2.4)], 'Farbe1', segs=30, achse=(m, (-1, -0.12, 0)))


def streckenrand(z, t, rnd):
    """Kleine Zuschauer entlang der Bodenstrecken: Fähnchen, Seifenstapel, Korken, Murmeln, Blüten – immer jenseits der Banden."""
    arten = ['fahne', 'blueten', 'fahne', 'murmeln', 'fahne', 'seife', 'korken']
    n, lebend = 0, 0
    for s in z.strecken:
        P, N, hb = s['pk'], len(s['pk']), s['breite'] / 2
        ges, naechste = 0.0, 18.0
        for i in range(N):
            a, b = P[i], P[(i + 1) % N]
            ges += math.hypot(b[0] - a[0], b[1] - a[1])
            if ges < naechste or a[2] > 6 or n >= 26:
                continue
            l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            nx, nz = -(b[1] - a[1]) / l, (b[0] - a[0]) / l
            art = arten[n % len(arten)]
            r, h = {'fahne': (1.2, 9), 'blueten': (2.2, 1), 'murmeln': (2.0, 3), 'seife': (3.4, 9), 'korken': (2.0, 5)}[art]
            for sg in ((1, -1) if n % 2 else (-1, 1)):
                q = hb + 2.0 + r + 0.6
                x, zz = a[0] + nx * q * sg, a[1] + nz * q * sg
                if not (4 < x < z.B - 4 and 4 < zz < z.T - 4) or not z.frei(x, zz, 0, h, r=r) or not z.frei_moebel(x, zz, r):
                    continue
                if any(math.hypot(x - kx, zz - kz) < r + kr * 0.92 for kx, kz, kr in z.kram):
                    continue
                z.kram.append((x, zz, r))
                if art == 'fahne':
                    hf = rnd.uniform(6.2, 8.4)
                    if lebend < 3:
                        lebend += 1
                        w = lebt('faehnchen%d' % lebend, (x, 0, zz), dict(art='pendel', achse=(1, 0, 0.5), winkel=3, periode=2.4 + 0.3 * lebend), nah('wackel', 18, winkel=20, dauer=1.5))
                    else:
                        w = t
                    faehnchen(w, x, zz, hf, 'Papier%d' % (n % 4 + 1), rnd)
                elif art == 'blueten':
                    for k in range(5):
                        px, pz = x + rnd.uniform(-1.8, 1.8), zz + rnd.uniform(-1.8, 1.8)
                        for j in range(5 if k == 0 else 1):
                            blatt(t, (px, 0.12, pz), dir_(j * 1.257 + k, 0.35), 1.2, 0.5, 'Orchidee1' if k % 2 else 'Orchidee2', None, haengen=0.3, falte=-0.25, n=2)
                        if k == 0:
                            t.kugel((px, 0.4, pz), 0.3, 'Bluetengelb', segs=6, ringe=4)
                elif art == 'murmeln':
                    for k in range(3):
                        a_ = k * 2.1 + n
                        t.kugel((x + math.cos(a_) * 1.2, 0.85 - 0.12 * k, zz + math.sin(a_) * 1.2), 0.85 - 0.12 * k, 'Farbe%d' % ((n + k) % 5 + 1), segs=9, ringe=6)
                elif art == 'seife':
                    seifenstapel(t, x, zz, rnd, 3 + n % 2)
                else:
                    for k in range(3):
                        a_ = k * 2.1
                        t.zylinder((x + math.cos(a_) * 1.15, 0, zz + math.sin(a_) * 1.15), (x + math.cos(a_) * 1.15, 2.0, zz + math.sin(a_) * 1.15), 0.9, 'Kork', segs=9)
                    t.zylinder((x, 2.0, zz), (x, 4.0, zz), 0.9, 'Kork', segs=9)
                n += 1
                break
            naechste = ges + 33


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
