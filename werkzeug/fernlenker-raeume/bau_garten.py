# -*- coding: utf-8 -*-
"""
Fernlenker 3.0 – Garten. Wird von raum.py in dessen Namensraum ausgeführt (siehe main dort).

Der Garten hat keine Wände und keine Decke. Ersetzt werden daher:
    huelle        Rasen (mit Loch für den Teich, Grasbüschel nur wo frei), Erdkante als Diorama-Schnitt,
                  wand_n = Hauswand mit Terrassentür, Fenstern, Fensterläden, Blumenkasten, Lampe und Wasserhahn,
                  wand_w = Hecke, wand_s und wand_o = Staketenzaun (Sonnenblumen hinter dem Südzaun)
    kleinkram     Gießkanne, Gartenschlauch, Blumentöpfe, Gänseblümchen, Kiesel, Schneckenhaus, Marienkäfer,
                  Hummeln, Gartenclogs, Maulwurfshügel
    buehne        Himmel und Licht des späten Sommernachmittags (tiefe Sonne von Westen), Bäume dahinter
    sichtbar, auto_kamera, ansichten
Neue Bau-Funktionen (vorn in BAUPLAN): Terrasse, Gartentisch, Klappstuhl, Kübel mit Oleander, Regentonne mit
Fallrohr, Gerätehaus, Plattenweg, Hochbeet, Kräuterspirale, Teich, Vogeltränke.
Alle Maße kommen aus den Zimmerdaten; Deko nur dort, wo keine Strecke fährt (z.frei).
"""

# ================================================================== Materialien
MAT.update({
    'Rasen':       dict(f='#6aa53a', r=0.92, s=0.5, mu='rasen', f2='#5a9631'),
    'Gras':        dict(f='#78b443', r=0.8, s=0.4, d=True),
    'GrasDunkel':  dict(f='#4f8c2f', r=0.8, s=0.4, d=True),
    'Rasenkante':  dict(f='#4e8a2c', r=0.95),
    'ErdeSchnitt': dict(f='#6b4a33', r=1.0, mu='stein', f2='#57392a'),
    'Erde':        dict(f='#4a3122', r=1.0, mu='stein', f2='#3a2619'),
    'Laerche':     dict(f='#cf9461', r=0.55, k=0.15, mu='dielen', f2='#b97a45'),
    'LaercheDunkel': dict(f='#5a3a26', r=0.8),
    'Bohle':       dict(f='#c98d58', r=0.6, k=0.1, mu='holz', f2='#a06a3d'),
    'Teak':        dict(f='#b07445', r=0.5, k=0.2, mu='latten', f2='#8e5a33'),
    'TeakHolz':    dict(f='#b07445', r=0.5, k=0.2, mu='holz', f2='#8e5a33'),
    'Hecke':       dict(f='#3e7a2e', r=0.85, s=0.5, mu='blattwerk', f2='#2c5e22'),
    'HeckeHell':   dict(f='#5b9636', r=0.85, s=0.5, mu='blattwerk', f2='#3e7a2e'),
    'Zaun':        dict(f='#f1e6d0', r=0.6, k=0.1, mu='holz', f2='#ddcfb4'),
    'Pfosten':     dict(f='#e6d8bc', r=0.65, mu='holz', f2='#cdbd9c'),
    'Putz':        dict(f='#f2dcbc', r=0.9, mu='putz', f2='#e8cfab'),
    'Sockel':      dict(f='#a89c8c', r=0.85, mu='stein', f2='#8f8476'),
    'Fensterglas': dict(f='#2c3d47', r=0.12, k=0.35),
    'Vorhang':     dict(f='#f3e6cf', r=0.8, s=0.6),
    'Laden':       dict(f='#6f9a86', r=0.55, k=0.2, mu='bretter', f2='#5a8270'),
    'Dachziegel':  dict(f='#b55a3c', r=0.7, mu='schindel', f2='#94452d'),
    'Geranie':     dict(f='#e2403b', r=0.6, s=0.3),
    'Schwedenrot': dict(f='#a3402e', r=0.7, mu='bretter', f2='#8a3424'),
    'Weisslack':   dict(f='#f4efe4', r=0.45, k=0.2),
    'Dachpappe':   dict(f='#4f4744', r=0.85, mu='schindel', f2='#3e3734'),
    'Wasser':      dict(f='#3a7d7c', r=0.04, k=1.0, mu='wasser', f2='#4f9690'),
    'Teichfolie':  dict(f='#2f2a26', r=0.7),
    'Kiesel':      dict(f='#cfc4b2', r=0.6, k=0.1),
    'Kiesel2':     dict(f='#a89d8d', r=0.6, k=0.1),
    'Kiesel3':     dict(f='#e0d6c4', r=0.6, k=0.1),
    'Naturstein':  dict(f='#c2ad8e', r=0.8, mu='stein', f2='#a8937a'),
    'Naturstein2': dict(f='#a99a86', r=0.8, mu='stein', f2='#8e806e'),
    'Naturstein3': dict(f='#d1bf9f', r=0.8, mu='stein', f2='#b7a585'),
    'Sandstein':   dict(f='#dbc8a5', r=0.75, mu='stein', f2='#c4b08b'),
    'Seerosenblatt': dict(f='#4f9a3c', r=0.35, k=0.5, d=True),
    'Seerose':     dict(f='#f6c3d2', r=0.5, s=0.4, d=True),
    'SeeroseHell': dict(f='#fdf0f2', r=0.5, s=0.4, d=True),
    'Bluetengelb': dict(f='#f6cf3a', r=0.6),
    'Schilf':      dict(f='#7fa04a', r=0.7, d=True),
    'Rohrkolben':  dict(f='#6a3f22', r=0.9, s=0.6),
    'Tonne':       dict(f='#3f8c4c', r=0.35, k=0.4),
    'TonneDunkel': dict(f='#2f7040', r=0.35, k=0.4),
    'Zink':        dict(f='#b9c2c6', r=0.32, m=0.85),
    'Fallrohr':    dict(f='#b97a4c', r=0.3, m=0.9),           # Kupfer
    'Oleander':    dict(f='#f27fae', r=0.55, s=0.3, d=True),
    'OleanderBlatt': dict(f='#3e7d3a', r=0.4, k=0.3, d=True),
    'Salat':       dict(f='#8fc84a', r=0.55, k=0.2, d=True),
    'SalatHell':   dict(f='#c3e07a', r=0.55, k=0.2, d=True),
    'SalatDunkel': dict(f='#5f9e34', r=0.55, k=0.2, d=True),
    'Kohlrabi':    dict(f='#b7d78e', r=0.55, k=0.12),
    'KohlrabiLila': dict(f='#8a5aa6', r=0.55, k=0.12),
    'Ringelblume': dict(f='#f6921e', r=0.6, s=0.3, d=True),
    'Bluetenbraun': dict(f='#7a4a1e', r=0.8),
    'Rosmarin':    dict(f='#4e6f49', r=0.8, s=0.4),
    'Thymian':     dict(f='#7a8f5a', r=0.9, s=0.5),
    'Lila':        dict(f='#a98bd6', r=0.7),
    'Schnittlauch': dict(f='#4f8f3a', r=0.6),
    'Sonnenblume': dict(f='#f7c12b', r=0.6, s=0.3, d=True),
    'Splitt':      dict(f='#bdb3a3', r=0.95, mu='kies', f2='#9a9080'),
    'Platte':      dict(f='#cfc8bc', r=0.85, mu='stein', f2='#bdb5a8'),
    'Gaensebluemchen': dict(f='#fbf8f0', r=0.6, s=0.3, d=True),
    'Kaefer':      dict(f='#d82a24', r=0.25, k=0.9),
    'Schwarz':     dict(f='#1b1a1c', r=0.4, k=0.4),
    'Hummel':      dict(f='#f3c234', r=0.95, s=1.0),
    'HummelDunkel': dict(f='#232023', r=0.95, s=1.0),
    'Fluegel':     dict(f='#eef6fa', r=0.1, a=0.35),
    'Schnecke':    dict(f='#d6a066', r=0.4, k=0.5),
    'Schlauch':    dict(f='#3aa04c', r=0.4, k=0.3),
    'Clog':        dict(f='#f0b733', r=0.45, k=0.3),
    'Limonade':    dict(f='#f6e27a', r=0.1, k=0.8, a=0.75),
    'Erdbeere':    dict(f='#e0302f', r=0.3, k=0.6),
    'Zitrone':     dict(f='#f5dc4a', r=0.5, k=0.3),
    'Feder':       dict(f='#f4f1ea', r=0.8, s=0.6, d=True),
    'Kies':        dict(f='#cbbfa8', r=0.95, mu='kies', f2='#a39985'),   # Kiesbetten der Strecken (Vorschau)
    'Baumkrone':   dict(f='#4f7d3a', r=0.9, mu='blattwerk', f2='#3c6a2e'),
    'BaumkroneFern': dict(f='#7f9a68', r=0.95),
    'Stamm':       dict(f='#6b5240', r=0.9),
    'Wiese':       dict(f='#6c9a3e', r=0.95),
    'Nachbardach': dict(f='#a95a43', r=0.85),
    'Nachbarwand': dict(f='#e8d8bf', r=0.9),
})

_muster_raum = muster


def muster(m, b, sp):
    """Garten-Muster (nur Render), sonst wie in raum.py."""
    art = sp['mu']
    if art not in ('dielen', 'latten', 'rasen', 'blattwerk', 'kies', 'stein', 'putz', 'bretter', 'schindel', 'wasser'):
        return _muster_raum(m, b, sp)
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    tc = N.new('ShaderNodeTexCoord')
    c1, c2 = (*srgb(sp['f']), 1), (*srgb(sp.get('f2', sp['f'])), 1)
    aus, bump = None, None

    def mix(fac, a, b_):
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        if isinstance(fac, float):
            mx.inputs['Factor'].default_value = fac
        else:
            L.new(fac, mx.inputs['Factor'])
        for slot, v in (('A', a), ('B', b_)):
            if isinstance(v, tuple):
                mx.inputs[slot].default_value = v
            else:
                L.new(v, mx.inputs[slot])
        return mx.outputs['Result']

    def rauschen(skala, detail=4.0, vec=None, sx=(1, 1, 1)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = sx
        L.new(vec or tc.outputs['Object'], mp.inputs['Vector'])
        ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = skala; ns.inputs['Detail'].default_value = detail
        L.new(mp.outputs['Vector'], ns.inputs['Vector'])
        return ns.outputs['Fac']

    def rampe(fac, p0, p1, f0, f1):
        rp = N.new('ShaderNodeValToRGB')
        rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = p0, p1
        rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = f0, f1
        L.new(fac, rp.inputs['Fac'])
        return rp.outputs['Color']

    def beule(hoehe, staerke, dist=0.1):
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = staerke; bu.inputs['Distance'].default_value = dist
        L.new(hoehe, bu.inputs['Height'])
        return bu.outputs['Normal']

    def streifen(achse_vec, breite, schwelle, versatz=None):
        """1 auf schmalen Fugen alle 'breite' Einheiten entlang einer Achse (Wert aus achse_vec)."""
        dv = N.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = breite
        L.new(achse_vec, dv.inputs[0])
        fr = N.new('ShaderNodeMath'); fr.operation = 'FRACT'; L.new(dv.outputs[0], fr.inputs[0])
        sb = N.new('ShaderNodeMath'); sb.operation = 'SUBTRACT'; sb.inputs[1].default_value = 0.5
        L.new(fr.outputs[0], sb.inputs[0])
        ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(sb.outputs[0], ab.inputs[0])
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = schwelle
        L.new(ab.outputs[0], gt.inputs[0])
        return gt.outputs[0]

    sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs['Vector'])
    if art in ('dielen', 'latten'):
        # Bretter in x-Richtung (Blender x), Fugen quer (Blender y), versetzte Stöße
        br = N.new('ShaderNodeTexBrick'); br.offset = 0.43
        L.new(tc.outputs['Object'], br.inputs['Vector'])
        br.inputs['Scale'].default_value = 1.0
        br.inputs['Brick Width'].default_value = 95.0 if art == 'dielen' else 400.0
        br.inputs['Row Height'].default_value = 7.0 if art == 'dielen' else 4.6
        br.inputs['Mortar Size'].default_value = 0.32 if art == 'dielen' else 0.28
        br.inputs['Mortar Smooth'].default_value = 0.2
        br.inputs['Color1'].default_value = c1
        br.inputs['Color2'].default_value = c2
        br.inputs['Mortar'].default_value = (*srgb('#4a2e1c'), 1)
        mas = rauschen(2.4, 5.0, sx=(0.05, 0.8, 0.8))
        hm = rampe(mas, 0.3, 0.7, tuple(0.82 * x for x in c2[:3]) + (1,), (1, 1, 1, 1))
        mm = N.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'
        mm.inputs['Factor'].default_value = 0.45
        L.new(br.outputs['Color'], mm.inputs['A']); L.new(hm, mm.inputs['B'])
        aus = mm.outputs['Result']
        bump = beule(br.outputs['Fac'], 0.35, 0.15)
    elif art == 'rasen':
        # frisch gemäht: breite Mähstreifen (hell/dunkel) in x-Richtung, dazu Flecken und feine Halme
        st = streifen(sep.outputs['Y'], 52.0, 0.25)
        weich = N.new('ShaderNodeMath'); weich.operation = 'MULTIPLY'; weich.inputs[1].default_value = 0.55
        L.new(st, weich.inputs[0])
        grund = mix(weich.outputs[0], c1, c2)
        fl = rauschen(0.035, 3.0)
        flecken = rampe(fl, 0.35, 0.75, (*srgb('#86b84a'), 1), (*srgb('#4f8a2c'), 1))
        aus = mix(0.35, grund, flecken)
        bump = beule(rauschen(3.5, 2.0), 0.35, 0.3)
    elif art == 'blattwerk':
        vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 0.42
        L.new(tc.outputs['Object'], vo.inputs['Vector'])
        hell = rampe(vo.outputs['Distance'], 0.05, 0.6, c1, c2)
        fl = rauschen(0.08, 3.0)
        aus = mix(rampe(fl, 0.3, 0.7, (0, 0, 0, 1), (0.5, 0.5, 0.5, 1)), hell, (*srgb('#78a845'), 1))
        n2 = rauschen(1.6, 6.0)
        bump = beule(n2, 0.9, 0.6)
    elif art == 'kies':
        vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 2.4
        L.new(tc.outputs['Object'], vo.inputs['Vector'])
        farbe = rampe(vo.outputs['Color'], 0.0, 1.0, c2, c1)
        dunkel = rampe(vo.outputs['Distance'], 0.15, 0.55, (1, 1, 1, 1), (0.55, 0.52, 0.48, 1))
        mm = N.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs['Factor'].default_value = 0.7
        L.new(farbe, mm.inputs['A']); L.new(dunkel, mm.inputs['B'])
        aus = mm.outputs['Result']
        inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
        L.new(vo.outputs['Distance'], inv.inputs[1])
        bump = beule(inv.outputs[0], 0.8, 0.3)
    elif art in ('stein', 'putz'):
        fl = rauschen(0.25 if art == 'stein' else 0.06, 5.0)
        aus = rampe(fl, 0.3, 0.75, c2, c1)
        bump = beule(rauschen(2.0 if art == 'stein' else 4.0, 6.0), 0.4 if art == 'stein' else 0.15, 0.2)
    elif art == 'bretter':
        # senkrechte Bretter: Fugen alle 6 Einheiten entlang der Wand (x + y), dazu Maserung
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'
        L.new(sep.outputs['X'], ad.inputs[0]); L.new(sep.outputs['Y'], ad.inputs[1])
        fuge = streifen(ad.outputs[0], 6.5, 0.45)
        mas = rauschen(1.2, 4.0, sx=(0.9, 0.9, 0.05))
        holz = rampe(mas, 0.3, 0.7, c2, c1)
        aus = mix(fuge, holz, tuple(0.45 * x for x in c2[:3]) + (1,))
        bump = beule(fuge, -0.4, 0.2)
    elif art == 'schindel':
        # Ziegel-/Schindelreihen nach der Höhe (Blender z), versetzt entlang der Traufe
        cmb = N.new('ShaderNodeCombineXYZ')
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'
        L.new(sep.outputs['X'], ad.inputs[0]); L.new(sep.outputs['Y'], ad.inputs[1])
        L.new(ad.outputs[0], cmb.inputs['X']); L.new(sep.outputs['Z'], cmb.inputs['Y'])
        br = N.new('ShaderNodeTexBrick'); br.offset = 0.5
        L.new(cmb.outputs['Vector'], br.inputs['Vector'])
        br.inputs['Scale'].default_value = 1.0
        br.inputs['Brick Width'].default_value = 8.0
        br.inputs['Row Height'].default_value = 3.2
        br.inputs['Mortar Size'].default_value = 0.25
        br.inputs['Color1'].default_value = c1
        br.inputs['Color2'].default_value = c2
        br.inputs['Mortar'].default_value = tuple(0.5 * x for x in c2[:3]) + (1,)
        aus = br.outputs['Color']
        bump = beule(br.outputs['Fac'], 0.5, 0.3)
    elif art == 'wasser':
        fl = rauschen(0.08, 2.0)
        aus = rampe(fl, 0.3, 0.8, c1, c2)
        bump = beule(rauschen(0.9, 2.0, sx=(1, 1, 1)), 0.12, 0.3)
    if aus is not None:
        L.new(aus, b.inputs['Base Color'])
        MUSTER_LINKS.append((m, aus, 'Base Color'))
    if bump is not None:
        L.new(bump, b.inputs['Normal'])
        MUSTER_LINKS.append((m, bump, 'Normal'))


# ================================================================== kleine Helfer
RICHTUNG = {'norden': (0, -1), 'süden': (0, 1), 'sueden': (0, 1), 'westen': (-1, 0), 'osten': (1, 0)}


def flaeche(t, pts, mat, oben=V((0, 1, 0))):
    """Ein n-Eck, Normale zeigt Richtung 'oben'."""
    f = t.face([t.bm.verts.new(V(p)) for p in pts], mat)
    f.normal_update()
    if f.normal.dot(V(oben)) < 0:
        f.normal_flip()
    return f


def stern(t, mitte, r_aus, r_ein, n, mat, normal=(0, 1, 0), dreh=0.0, wolb=0.0):
    """Flache Blüte/Stern um 'mitte' senkrecht zu 'normal' (Fächer aus Dreiecken). wolb hebt die Spitzen an."""
    nv = V(normal).normalized()
    h = V((1, 0, 0)) if abs(nv.x) < 0.9 else V((0, 0, 1))
    u = nv.cross(h).normalized()
    w = nv.cross(u)
    c = t.bm.verts.new(V(mitte))
    ring = []
    for k in range(2 * n):
        a = dreh + PI * k / n
        rr = r_aus if k % 2 == 0 else r_ein
        ring.append(t.bm.verts.new(V(mitte) + (u * math.cos(a) + w * math.sin(a)) * rr + nv * (wolb * (rr / r_aus) ** 2)))
    for k in range(2 * n):
        f = t.face([c, ring[k], ring[(k + 1) % (2 * n)]], mat)
        f.normal_update()
        if f.normal.dot(nv) < 0:
            f.normal_flip()


def blatt(t, basis, richtung, laenge, breite, mat, oben=(0, 1, 0), wolb=0.25, spitz=0.5):
    """Lanzettliches Blatt aus 5 Punkten (2 Dreiecke + Mittelrippe angehoben)."""
    d = V(richtung).normalized()
    o = V(oben)
    s = d.cross(o)
    if s.length < 1e-4:
        s = d.cross(V((1, 0, 0)))
    s.normalize()
    n = s.cross(d).normalized()
    if n.dot(o) < 0:
        n = -n
    p = V(basis)
    sp = p + d * laenge
    mid = p + d * laenge * spitz
    vs = [t.bm.verts.new(x) for x in (p, mid + s * breite - n * breite * 0.15, sp, mid - s * breite - n * breite * 0.15,
                                      mid + n * breite * wolb)]
    t.face([vs[0], vs[1], vs[2], vs[4]], mat)
    t.face([vs[0], vs[4], vs[2], vs[3]], mat)
    return vs


def blatt2(t, basis, richtung, laenge, breite, mat, oben=(0, 1, 0), heben=0.25, haengen=0.3, wolb=0.35, kraus=0.0,
           ns=4, nq=4, phase=0.0, stiel=0.08, rund=False):
    """Weich gewölbtes Blatt als kleines Gitter: Mittelrippe hebt sich und hängt zur Spitze, Ränder schüsseln nach oben,
    kraus > 0 wellt den Rand (Salat). (ns - 1) * nq * 2 + nq Dreiecke."""
    d = V(richtung).normalized()
    o = V(oben)
    s = d.cross(o)
    if s.length < 1e-4:
        s = d.cross(V((1, 0, 0)))
    s.normalize()
    n = s.cross(d).normalized()
    if n.dot(o) < 0:
        n = -n
    p0 = V(basis)
    reihen = []
    for i in range(ns):
        si = i / ns * (0.9 if rund else 1.0)
        c = p0 + d * laenge * si + n * laenge * (heben * si - haengen * si * si)
        if rund:     # verkehrt eiförmig: vorn am breitesten, stumpfe Spitze
            w = breite * (stiel + (1 - stiel) * math.sqrt(max(0.0, 1 - ((si - 0.58) / 0.6) ** 2)))
        else:
            w = breite * (stiel + (1 - stiel) * math.sin(PI * (0.08 + 0.92 * si)) ** 0.75)
        ring = []
        for j in range(nq + 1):
            v = -1 + 2 * j / nq
            q = c + s * v * w + n * (wolb * w * v * v)
            if kraus:
                q += n * (kraus * w * abs(v) ** 1.5 * math.sin(si * 11 + v * 5 + phase))
            ring.append(t.bm.verts.new(q))
        reihen.append(ring)
    spitze = t.bm.verts.new(p0 + d * laenge + n * laenge * (heben - haengen))
    for i in range(ns - 1):
        A, B_ = reihen[i], reihen[i + 1]
        for j in range(nq):
            t.face([A[j], A[j + 1], B_[j + 1], B_[j]], mat)
    for j in range(nq):
        t.face([reihen[-1][j], reihen[-1][j + 1], spitze], mat)


def rr_punkte(cx, cz, hb, ht, r, n):
    """Umriss eines Rechtecks mit runden Ecken; doppelte Punkte (Stadion) entfallen."""
    pts = rundrechteck(cx, cz, hb, ht, r, n)
    aus = []
    for p in pts:
        if aus and math.hypot(p[0] - aus[-1][0], p[1] - aus[-1][1]) < 0.01:
            continue
        aus.append(p)
    if math.hypot(aus[0][0] - aus[-1][0], aus[0][1] - aus[-1][1]) < 0.01:
        aus.pop()
    return aus


def rr_abstand(x, zz, m, r=None):
    """Vorzeichenbehafteter Abstand zum Umriss eines Möbels (runde Ecken aus 'ecken'), < 0 = innen."""
    hb, ht = m['b'] / 2, m['t'] / 2
    r = min(m.get('ecken', 0) if r is None else r, hb, ht)
    qx, qz = abs(x - m['x']) - (hb - r), abs(zz - m['z']) - (ht - r)
    return math.hypot(max(qx, 0), max(qz, 0)) + min(max(qx, qz), 0) - r


def auf_moebel(z, x, zz, r=0.0, ausser=()):
    """Liegt der Kreis (x, zz, r) auf einem Möbel (auch flache wie Teich und Plattenweg)?"""
    for m in z.moebel:
        if m['id'] in ausser:
            continue
        if rr_abstand(x, zz, m) < r:
            return True
    return False


def frei_boden(z, x, zz, r, y1=4.0, rand=3.0, ausser=()):
    return (rand < x < z.B - rand and rand < zz < z.T - rand and z.frei(x, zz, 0, y1, r=r)
            and not auf_moebel(z, x, zz, r, ausser))


def gras_bueschel(t, x, zz, rnd, hoch=3.0, y0=0.0, n=5, mat=None):
    """Ein Grasbüschel: n gebogene Halme aus je 3 Dreiecken."""
    for k in range(n):
        a = rnd.uniform(0, 2 * PI)
        neig = rnd.uniform(0.25, 0.6)
        L = hoch * rnd.uniform(0.6, 1.1)
        d = V((math.cos(a) * neig, 1, math.sin(a) * neig)).normalized()
        s = V((-math.sin(a), 0, math.cos(a)))
        p = V((x + math.cos(a) * 0.4, y0 - 0.1, zz + math.sin(a) * 0.4))
        b = 0.17
        m1 = p + d * L * 0.5 + V((math.cos(a), 0, math.sin(a))) * L * 0.08
        sp = p + d * L + V((math.cos(a), -0.3, math.sin(a))) * L * 0.25
        vs = [t.bm.verts.new(q) for q in (p - s * b, p + s * b, m1 + s * b * 0.7, m1 - s * b * 0.7, sp)]
        mt = mat or ('Gras' if rnd.random() < 0.6 else 'GrasDunkel')
        t.face([vs[0], vs[1], vs[2], vs[3]], mt)
        t.face([vs[3], vs[2], vs[4]], mt)


def stein(t, mitte, halb, mat, rnd, dreh=0.0, segs=8, ringe=5, e=0.6):
    """Rundlicher Naturstein (Superellipsoid), um y gedreht, leicht verbeult."""
    vs = t.kissen((0, 0, 0), halb, mat, e=e, segs=segs, ringe=ringe)
    cs, sn = math.cos(dreh), math.sin(dreh)
    for v in vs:
        q = v.co
        f = 1 + rnd.uniform(-0.06, 0.06)
        v.co = V(mitte) + V(((q.x * cs - q.z * sn) * f, q.y * f, (q.x * sn + q.z * cs) * f))
    return vs


def nach_seite(m):
    mt = re.search(r'nach (\w+)', m.get('details', ''))
    if mt and mt.group(1).lower() in RICHTUNG:
        return RICHTUNG[mt.group(1).lower()]
    return None


def strecken_abstand(z, x, zz, y0, y1):
    """Kleinster Abstand (x/z) von (x, zz) zum Rand einer Fahrbahn, die zwischen y0 und y1 liegt."""
    d = 99.0
    for px, pz, py, hb in z.sp:
        if y0 - 5 < py < y1 + 2:
            d = min(d, math.hypot(px - x, pz - zz) - hb)
    return d


def suche_platz(z, kandidaten, r, y0, y1, extra=lambda x, zz: True):
    for x, zz in kandidaten:
        if z.frei(x, zz, y0, y1, r=r) and extra(x, zz):
            return x, zz
    return None


# ================================================================== Möbel des Gartens
def baue_terrasse(z, m, t):
    """Holzdeck aus Lärchendielen, Oberseite genau auf h; dunkle Schattenfuge unten, Stufe vorn wo frei."""
    h = m['h']
    cx, cz, hb, ht = m['x'], m['z'], m['b'] / 2, m['t'] / 2
    # Ragt eine Bodenstrecke (unter h) knapp in den Grundriss, rückt diese Seite des Decks zurück
    gr = {'x0': cx - hb, 'x1': cx + hb, 'z0': cz - ht, 'z1': cz + ht}
    for s in z.strecken:
        P = s['pk']
        q = s['breite'] / 2 + 2.2   # Fahrbahn samt Bande
        for i in range(len(P)):
            x, zz, y = P[i]
            if y > h - 3:
                continue
            for dx, dz in ((q, 0), (-q, 0), (0, q), (0, -q)):
                px, pz = x + dx, zz + dz
                if gr['x0'] < px < gr['x1'] and gr['z0'] < pz < gr['z1']:
                    tief = {'x0': px - gr['x0'], 'x1': gr['x1'] - px, 'z0': pz - gr['z0'], 'z1': gr['z1'] - pz}
                    k = min(tief, key=tief.get)
                    if tief[k] < 5.0:
                        gr[k] = px if k[0] == 'x' else pz
    cx, cz = (gr['x0'] + gr['x1']) / 2, (gr['z0'] + gr['z1']) / 2
    hb, ht = (gr['x1'] - gr['x0']) / 2, (gr['z1'] - gr['z0']) / 2
    t.klotz(cx, cz, hb - 1.0, ht - 1.0, 0, 1.6, 'LaercheDunkel', r=0.5, n=1)
    t.klotz(cx, cz, hb, ht, 1.4, h, 'Laerche', r=0.8, fo=0.45, fu=0.3, n=2, m=2)
    # Stufe an der Vorderkante (zum Rasen), stückweise dort, wo keine Strecke fährt
    zs = cz + ht + 4.5
    x0 = cx - hb + 3
    lauf = []
    xx = x0
    while xx < cx + hb - 3:
        if z.frei(xx, zs, 0, 4.6, r=4.5):
            lauf.append(xx)
        elif lauf:
            if len(lauf) >= 4:
                t.klotz((lauf[0] + lauf[-1]) / 2, zs - 0.5, (lauf[-1] - lauf[0]) / 2 + 2, 5.0, 0, 4.0, 'Laerche',
                        r=0.6, fo=0.4, fu=0.2, n=2)
            lauf = []
        xx += 2
    if len(lauf) >= 4:
        t.klotz((lauf[0] + lauf[-1]) / 2, zs - 0.5, (lauf[-1] - lauf[0]) / 2 + 2, 5.0, 0, 4.0, 'Laerche',
                r=0.6, fo=0.4, fu=0.2, n=2)
    z.terrassen_stufe = lauf
    # Fußmatte vor der Terrassentür (Tür steht hinter dem Gartentisch), nur wo frei
    tisch = z.finde('gartentisch') or z.finde('tisch')
    if tisch:
        for dx in (0, -12, 12, -24, 24):
            mx_, mz_ = tisch['x'] + dx, cz - ht + 6.5
            if z.frei(mx_, mz_, h, h + 1, r=8):
                t.klotz(mx_, mz_, 12, 4.5, h, h + 0.5, 'Weide', r=0.8, fo=0.2, n=2)
                break


def baue_gartentisch(z, m, t):
    """Teaktisch: Lattenplatte (eben auf h), Zarge, vier Vierkantbeine auf der Terrasse; Limonade und Erdbeeren wo frei."""
    h = m['h']
    cx, cz, hb, ht = m['x'], m['z'], m['b'] / 2, m['t'] / 2
    dicke = 2.4
    unten = z.boden_unter(cx, cz, h - 10)
    t.klotz(cx, cz, hb, ht, h - dicke, h, 'Teak', r=1.6, fo=0.5, fu=0.4, n=3)
    ein = 3.5
    zh = 4.0
    for sx in (-1, 1):
        t.klotz(cx + sx * (hb - ein), cz, 0.8, ht - ein, h - dicke - zh, h - dicke, 'TeakHolz', r=0.3, n=1)
    for sz in (-1, 1):
        t.klotz(cx, cz + sz * (ht - ein), hb - ein, 0.8, h - dicke - zh, h - dicke, 'TeakHolz', r=0.3, n=1)
    for sx in (-1, 1):
        for sz in (-1, 1):
            ex, ez = bein_platz(z, m, sx, sz, ein, h - dicke)
            ox, oz = cx + sx * (hb - ex), cz + sz * (ht - ez)
            t.klotz(ox, oz, 1.6, 1.6, unten, h - dicke, 'TeakHolz', r=0.4, fo=0.2, n=2, m=1)
    # Deko auf der Platte: Krug Limonade mit zwei Gläsern, Schale Erdbeeren (nur wo frei)
    rnd = random.Random(21)
    kand = [(cx + u, cz + w) for w in (-ht + 7, ht - 7, 0) for u in (-hb + 8, hb - 8, -hb + 18, hb - 18, 0, -10, 10)]
    p = suche_platz(z, kand, 8.5, h, h + 14, lambda x, zz: abs(x - cx) < hb - 6 and abs(zz - cz) < ht - 6)
    if p:
        x, zz = p
        # Glaskrug
        t.dreh(x, zz, [(0, h), (3.0, h), (3.4, h + 0.4), (3.5, h + 6.0), (2.6, h + 9.0), (2.5, h + 10.5), (2.9, h + 11.2),
                       (2.6, h + 11.2), (0, h + 10.6)], 'Glas', segs=20)
        t.dreh(x, zz, [(0, h + 0.3), (3.1, h + 0.3), (3.2, h + 6.5), (0, h + 6.5)], 'Limonade', segs=18)
        t.rohr([(x + 3.3, h + 8.8, zz), (x + 5.4, h + 8.0, zz), (x + 5.6, h + 4.5, zz), (x + 3.4, h + 2.6, zz)], 0.35, 'Glas', n=6)
        stern(t, (x - 0.8, h + 6.55, zz + 0.6), 1.6, 1.4, 8, 'Zitrone', dreh=0.3)
        stern(t, (x + 0.9, h + 6.56, zz - 0.8), 1.5, 1.3, 8, 'Zitrone', dreh=0.9)
        # zwei Gläser
        for gx, gz in ((x - 6.5, zz + 2.5), (x - 4.5, zz - 4.0)):
            if abs(gx - cx) < hb - 2.5 and abs(gz - cz) < ht - 2.5 and z.frei(gx, gz, h, h + 6, r=2.5):
                t.dreh(gx, gz, [(0, h), (1.5, h), (1.7, h + 5.2), (1.55, h + 5.2), (1.4, h + 0.5), (0, h + 0.5)], 'Glas', segs=16)
                t.dreh(gx, gz, [(0, h + 0.5), (1.45, h + 0.5), (1.55, h + 3.4), (0, h + 3.4)], 'Limonade', segs=14)
    kand2 = [(cx + u, cz + w) for w in (ht - 8, -ht + 8, 0) for u in (hb - 10, -hb + 10, 6, -6, 16, -16)]
    p2 = suche_platz(z, kand2, 6.5, h, h + 6, lambda x, zz: (not p or math.hypot(x - p[0], zz - p[1]) > 16)
                     and abs(x - cx) < hb - 6 and abs(zz - cz) < ht - 6)
    if p2:
        x, zz = p2
        t.dreh(x, zz, [(0, h), (2.2, h), (2.6, h + 0.5), (4.6, h + 1.8), (5.4, h + 3.2), (5.0, h + 3.3), (4.2, h + 2.1),
                       (0, h + 1.0)], 'Weisslack', segs=22)
        for i in range(9):
            a = i * 2.39996
            rr = 1.0 + 2.4 * math.sqrt((i + 0.5) / 9)
            ex, ez = x + math.cos(a) * rr, zz + math.sin(a) * rr
            ey = h + 2.2 + (1.2 if i < 3 else 0.0)
            t.dreh(ex, ez, [(0, ey - 1.0), (0.7, ey - 0.6), (1.0, ey + 0.2), (0.75, ey + 0.8), (0, ey + 0.95)], 'Erdbeere', segs=8)
            stern(t, (ex, ey + 0.9, ez), 0.8, 0.3, 5, 'Blatt', dreh=a)


def baue_klappstuhl(z, m, t):
    """Teak-Klappstuhl: Lattensitz genau auf h, gekreuzte Beine an den Seiten, Lehne nach der Himmelsrichtung."""
    h = m['h']
    hinten = nach_seite(m) or lehnen_richtung(z, m) or wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    mt = re.search(r'Lehne(?: bis)? h (\d+)', m.get('details', ''))
    lehne_h = float(mt.group(1)) if mt else h + 22
    unten = z.boden_unter(m['x'], m['z'], h - 10)
    # Sitzlatten quer zur Tiefe
    n = 5
    sp = 0.5
    lb = (R.tiefe - sp * (n - 1)) / n
    for i in range(n):
        w = -ht + lb / 2 + i * (lb + sp)
        R.klotz(t, 0, w, hb, lb / 2, h - 1.3, h, 'TeakHolz', r=0.6, fo=0.4, fu=0.2, n=2, m=1)
    # Seitenrahmen unter dem Sitz
    for su in (-1, 1):
        R.klotz(t, su * (hb - 1.0), 0, 0.7, ht - 0.5, h - 3.6, h - 1.3, 'TeakHolz', r=0.3, n=1)
    # Beine: je Seite ein X (Vorderbein läuft hinten zur Lehne hoch). Fährt unter dieser Seite eine Strecke,
    # stehen dort zwei gerade Beine, deren Füße von der Fahrbahn weg rücken (auch etwas über den Sitz hinaus).
    def frei_linie(a, b, rr=0.8):
        for k in range(13):
            q = a + (b - a) * (k / 12)
            if q.y < unten + 7 and strecken_abstand(z, q.x, q.z, unten, unten + 4) < rr:
                return False
        return True
    def fuss(u0, w0, su, sw):
        for dw in (0, 1.5, 3.0):
            for du in (0, -1.0, -2.0, 1.5):
                u, w = u0 + su * du, w0 + sw * dw
                q = R.p(u, unten, w)
                if strecken_abstand(z, q.x, q.z, unten, unten + 4) > 1.0:
                    return u, w
        return u0, w0
    hinten_oben = {}
    for su in (-1, 1):
        u = su * (hb - 1.0)
        a0, a1 = R.p(u, unten, -ht + 1.0), R.p(u, lehne_h, ht + 1.5)
        b0, b1 = R.p(u + su * 0.9, unten, ht - 0.5), R.p(u + su * 0.9, h - 2.5, -ht + 2.5)
        if frei_linie(a0, a1) and frei_linie(b0, b1):
            t.zylinder(a0, a1, 0.75, 'TeakHolz', segs=8, rund=0.2)
            t.zylinder(b0, b1, 0.7, 'TeakHolz', segs=8, rund=0.2)
            t.kugel(R.p(u + su * 0.5, (unten + h) / 2 + 0.5, 0.2), 0.55, 'Messing', segs=8, ringe=4)
            continue
        for sw in (-1, 1):
            fu_, fw = fuss(u, sw * (ht - 1.2), su, sw)
            oben_ = R.p(u, h - 2.0, sw * (ht - 1.5))
            if sw > 0:
                oben_ = R.p(u, lehne_h, ht + 1.5)
            t.zylinder(R.p(fu_, unten, fw), oben_, 0.75, 'TeakHolz', segs=8, rund=0.2)
    # Lehne: drei geschwungene Latten zwischen den hochlaufenden Vorderbeinen
    for i, yy in enumerate((h + 9, h + 14.5, lehne_h - 3.5)):
        s = (yy - unten) / (lehne_h - unten)
        w = -ht + 1.0 + (2 * ht + 0.5) * s
        R.klotz(t, 0, w + 0.6, hb - 1.0, 0.45, yy - 1.8, yy + 1.8, 'TeakHolz', r=0.3, fo=0.3, fu=0.3, n=1, m=1)


def baue_kuebel(z, m, t):
    """Terrakotta-Kübel mit Oleander: Stiele, schmale Blätter in Quirlen, rosa Blütendolden."""
    h = m['h']
    cx, cz = m['x'], m['z']
    unten = z.boden_unter(cx, cz, h - 10)
    r = min(m['b'], m['t']) / 2
    th = h - unten
    t.dreh(cx, cz, [(0, unten), (r * 0.7, unten), (r * 0.75, unten + 1.0), (r * 0.92, unten + th * 0.85),
                    (r * 1.0, unten + th * 0.86), (r * 1.0, h), (r * 0.9, h), (r * 0.88, h - 1.5), (0, h - 1.5)],
           'Terrakotta', segs=28)
    t.dreh(cx, cz, [(0, h - 2.2), (r * 0.86, h - 2.2), (0, h - 1.8)], 'Erde', segs=16)
    rnd = random.Random(31)
    hoch = 80
    mt = re.search(r'bis h (\d+)', m.get('details', ''))
    if mt:
        hoch = float(mt.group(1))
    for k in range(7):
        a = k * 2.4 + rnd.uniform(-0.3, 0.3)
        neig = rnd.uniform(0.12, 0.3)
        L = (hoch - h) * rnd.uniform(0.75, 1.0) + 2
        d = V((math.cos(a) * neig, 1, math.sin(a) * neig)).normalized()
        p0 = V((cx + math.cos(a) * 1.5, h - 2, cz + math.sin(a) * 1.5))
        p1 = p0 + d * L
        if not z.frei(p1.x, p1.z, p1.y - 8, p1.y + 4, r=6):
            L *= 0.6
            p1 = p0 + d * L
        t.rohr([p0, p0 + d * L * 0.5 + V((0, 0, 0)), p1], [0.5, 0.4, 0.3], 'Stiel', n=5)
        # Blattquirle im oberen Teil
        for j in range(4):
            s = 0.45 + 0.17 * j
            q = p0 + d * L * s
            for i in range(3):
                b = a + i * 2.09 + j * 0.6
                bd = V((math.cos(b), -0.15 + 0.35 * j / 3, math.sin(b)))
                if z.frei(q.x + bd.x * 5, q.z + bd.z * 5, q.y - 3, q.y + 3, r=3):
                    blatt(t, q, bd, rnd.uniform(7, 9.5), 0.9, 'OleanderBlatt', wolb=0.3)
        # Blütendolde an der Spitze
        for i in range(6):
            off = V((rnd.uniform(-2.2, 2.2), rnd.uniform(-0.5, 1.5), rnd.uniform(-2.2, 2.2)))
            q = p1 + off
            if z.frei(q.x, q.z, q.y - 2, q.y + 2, r=2):
                nrm = (off.normalized() + V((0, 1.2, 0))).normalized()
                stern(t, q, 1.5, 0.7, 5, 'Oleander', normal=nrm, dreh=rnd.uniform(0, 1), wolb=0.3)
                t.kugel(q + nrm * 0.2, 0.3, 'SeeroseHell', segs=5, ringe=3)


def baue_regentonne(z, m, t):
    """Grüne Regentonne mit Ringen, Deckel, Messinghahn; Kupfer-Fallrohr vom Gerätehaus durch das Auge der Spirale."""
    h = m['h']
    cx, cz = m['x'], m['z']
    r = min(m['b'], m['t']) / 2
    prof = [(0, 0), (r * 0.84, 0), (r * 0.88, 0.8)]
    rippen = 5
    for i in range(rippen):
        y = 3 + i * (h - 8) / (rippen - 1)
        rb = r * (0.9 + 0.06 * math.sin(PI * y / h))
        prof += [(rb, y - 1.0), (rb + 0.45, y - 0.5), (rb + 0.45, y + 0.5), (rb, y + 1.0)]
    prof += [(r * 0.93, h - 1.6), (r, h - 1.2), (r, h - 0.4), (0, h - 0.4)]
    t.dreh(cx, cz, prof, 'Tonne', segs=28)
    t.dreh(cx, cz, [(0, h - 0.6), (r * 1.02, h - 0.6), (r * 1.04, h - 0.2), (r * 0.9, h), (0.0, h)], 'TonneDunkel', segs=28)
    t.dreh(cx, cz, [(0, h), (1.8, h), (1.6, h + 0.6), (0, h + 0.7)], 'TonneDunkel', segs=12)
    # Hahn zur freien Seite
    for a in [i * PI / 4 for i in range(8)]:
        hx, hz = cx + math.cos(a) * (r + 1.5), cz + math.sin(a) * (r + 1.5)
        if z.frei(hx, hz, 0, 8, r=2):
            p0 = V((cx + math.cos(a) * (r * 0.9), 5.0, cz + math.sin(a) * (r * 0.9)))
            p1 = V((cx + math.cos(a) * (r + 1.6), 5.0, cz + math.sin(a) * (r + 1.6)))
            t.zylinder(p0, p1, 0.55, 'Messing', segs=8)
            t.zylinder(p1, p1 + V((0, -1.4, 0)), 0.45, 'Messing', segs=8)
            t.zylinder(p1 + V((0, 0.4, 0)), p1 + V((0, 1.6, 0)), 0.2, 'Messing', segs=6)
            t.zylinder(p1 + V((-0.9 * math.sin(a), 1.6, 0.9 * math.cos(a))), p1 + V((0.9 * math.sin(a), 1.6, -0.9 * math.cos(a))),
                       0.22, 'Messing', segs=6)
            z.hahn = (p1.x, p1.z, a)
            break
    # Fallrohr vom Gerätehaus: oben waagerecht über alles hinweg, dann senkrecht durch die Spiralen-Mitte
    gh = z.finde('gerätehaus') or z.finde('haus')
    if gh:
        traufe = traufhoehe(gh)
        xr = gh['x'] - gh['b'] / 2 - 3.0 if gh['x'] > cx else gh['x'] + gh['b'] / 2 + 3.0
        zr = min(max(cz, gh['z'] - gh['t'] / 2 + 4), gh['z'] + gh['t'] / 2 - 4)
        yo = traufe - 6
        rr = 1.15
        if all(z.frei(xr + (cx + 2 - xr) * s, zr + (cz - zr) * s, yo - 2, yo + 2, r=rr) for s in [i / 10 for i in range(11)]):
            pts = [(xr, traufe - 1.5, zr), (xr, yo + 1.5, zr), (xr - 0.6 * (xr - cx) / abs(xr - cx) * 1.5, yo, zr),
                   (cx + 2 + 2.0 * (xr - cx) / abs(xr - cx), yo, cz + (zr - cz) * 0.05), (cx + 2, yo - 2.0, cz),
                   (cx + 2, h + 4, cz), (cx + 2, h + 0.4, cz)]
            t.rohr(pts, rr, 'Fallrohr', n=10)
            t.dreh(cx + 2, cz, [(0, h + 0.3), (1.7, h + 0.3), (1.7, h + 1.6), (0, h + 1.6)], 'Fallrohr', segs=12)


def traufhoehe(gh):
    return gh['h'] - 12


def baue_geraetehaus(z, m, t):
    """Schwedenrotes Gerätehaus mit weißen Ecken, Satteldach (First in z), Tür nach Süden, Fenster, Dachrinne,
    Vogelhäuschen; Rechen und Spaten lehnen neben der Tür."""
    h = m['h']
    cx, cz, hb, ht = m['x'], m['z'], m['b'] / 2, m['t'] / 2
    mt = re.search(r'bis h (\d+)', m.get('details', ''))
    first = float(mt.group(1)) if mt else h + 15
    traufe = traufhoehe(m)
    # Sockel und Wände
    t.klotz(cx, cz, hb, ht, 0, 2.5, 'Sockel', r=0.4, fo=0.3, n=1)
    t.klotz(cx, cz, hb - 1.0, ht - 1.0, 2.5, traufe, 'Schwedenrot', r=0.3, n=1)
    # Giebeldreiecke vorn und hinten
    for sz in (-1, 1):
        zz = cz + sz * (ht - 1.0)
        flaeche(t, [(cx - hb + 1.0, traufe, zz), (cx + hb - 1.0, traufe, zz), (cx, first - 2.0, zz)], 'Schwedenrot',
                oben=(0, 0, sz))
    # Ecken weiß
    for sx in (-1, 1):
        for sz in (-1, 1):
            t.klotz(cx + sx * (hb - 1.6), cz + sz * (ht - 1.6), 1.9, 1.9, 2.5, traufe + 0.5, 'Weisslack', r=0.3, n=1)
    # Dach: zwei Flächen mit Überstand und Dicke
    ue = 5.0
    dk = 1.6
    for sx in (-1, 1):
        a = V((cx, first, cz - ht - ue))
        b = V((cx + sx * (hb + ue), traufe - ue * (first - traufe) / hb, cz - ht - ue))
        oben = [a, b, b + V((0, 0, 2 * (ht + ue))), a + V((0, 0, 2 * (ht + ue)))]
        unten_ = [p + V((0, -dk, 0)) for p in oben]
        vs_o = [t.bm.verts.new(p) for p in oben]
        vs_u = [t.bm.verts.new(p) for p in unten_]
        fs = [t.face(vs_o, 'Dachpappe'), t.face(list(reversed(vs_u)), 'Dachpappe')]
        for i in range(4):
            j = (i + 1) % 4
            fs.append(t.face([vs_o[i], vs_u[i], vs_u[j], vs_o[j]], 'Weisslack' if i in (1, 3) else 'Dachpappe'))
        bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    t.zylinder((cx, first + 0.2, cz - ht - ue - 0.3), (cx, first + 0.2, cz + ht + ue + 0.3), 1.1, 'Dachpappe', segs=8)
    # Windbretter weiß an den Giebeln
    for sz in (-1, 1):
        zz = cz + sz * (ht - 0.2)
        for sx in (-1, 1):
            a = V((cx, first + 0.3, zz))
            b = V((cx + sx * (hb + 1.5), traufe - 1.5 * (first - traufe) / hb - 0.6, zz))
            t.rohr([a, b], 0.8, 'Weisslack', n=4)
    # Dachrinne auf der Seite zur Regentonne
    rt = z.finde('regentonne')
    sx_r = -1 if (rt and rt['x'] < cx) else 1
    xr = cx + sx_r * (hb + 3.0)
    yr = traufe - ue * (first - traufe) / hb - 1.2
    t.rohr([(xr, yr, cz - ht - ue + 0.5), (xr, yr, cz + ht + ue - 0.5)], 1.2, 'Fallrohr', n=8)
    # Tür nach Süden (oder zur Seite aus den Details)
    tur = 1
    if re.search(r'Tür nach Norden', m.get('details', '')):
        tur = -1
    zt = cz + tur * (ht - 0.6)
    tb, th_ = 13.0, 78.0
    t.klotz(cx, zt, tb + 1.8, 0.8, 2.5, th_ + 4.5, 'Weisslack', r=0.3, n=1)
    t.klotz(cx, zt + tur * 0.4, tb, 0.8, 3.0, th_, 'Schwedenrot', r=0.2, n=1)
    zf = zt + tur * 1.3
    # Z-Riegel weiß
    for yy in (12.0, th_ - 10):
        t.klotz(cx, zf, tb - 1.5, 0.35, yy - 2.2, yy + 2.2, 'Weisslack', r=0.2, n=1)
    vs = t.klotz(cx, zf, 1.9, 0.35, 12.0, th_ - 10, 'Weisslack', r=0.2, n=1)
    ang = math.atan2(th_ - 22, 2 * (tb - 3.0))
    t.drehe(vs, (cx, (th_ - 10 + 12) / 2, zf), (0, 0, 1), -(PI / 2 - ang) * tur)
    t.kugel((cx + tb - 3.0, 40, zf + tur * 0.8), 1.0, 'Schwarz', segs=10, ringe=6)
    # Fenster in der Seitenwand zur Terrasse (Westen), mit weißem Rahmen, Sprossen, Blumenkasten
    sx_f = -1 if z.finde('terrasse') and z.finde('terrasse')['x'] < cx else 1
    xf = cx + sx_f * (hb - 0.6)
    yf0, yf1 = 50.0, 78.0
    zf0, zf1 = cz - 12, cz + 12
    t.klotz(xf, cz, 0.7, 13.5, yf0 - 1.5, yf1 + 1.5, 'Weisslack', r=0.3, n=1)
    t.klotz(xf + sx_f * 0.45, cz, 0.5, 12, yf0, yf1, 'Fensterglas', n=0)
    t.klotz(xf + sx_f * 0.75, cz, 0.35, 12, (yf0 + yf1) / 2 - 0.5, (yf0 + yf1) / 2 + 0.5, 'Weisslack', n=0)
    t.klotz(xf + sx_f * 0.75, cz, 0.35, 0.5, yf0, yf1, 'Weisslack', n=0)
    t.klotz(xf + sx_f * 1.3, cz, 1.6, 14.5, yf0 - 2.6, yf0 - 1.3, 'Weisslack', r=0.3, n=1)
    # Blumenkasten mit Geranien unter dem Fenster
    kx = xf + sx_f * 3.2
    if z.frei(kx, cz, yf0 - 9, yf0 + 6, r=3):
        t.klotz(kx, cz, 2.6, 12, yf0 - 8, yf0 - 3, 'Terrakotta', r=0.6, fo=0.3, n=2)
        rnd = random.Random(4)
        for i in range(9):
            q = V((kx + rnd.uniform(-1.5, 1.5), yf0 - 2.0 + rnd.uniform(0, 2.5), cz - 10 + i * 2.5))
            t.kugel(q, rnd.uniform(1.4, 1.9), 'Blatt' if i % 2 else 'BlattHell', segs=7, ringe=4, skala=(1, 0.7, 1))
            if i % 2 == 0:
                for k in range(3):
                    qq = q + V((rnd.uniform(-0.8, 0.8), 2.0 + rnd.uniform(0, 1.2), rnd.uniform(-1, 1)))
                    t.kugel(qq, rnd.uniform(0.9, 1.2), 'Geranie', segs=7, ringe=4)
    # Vogelhäuschen am vorderen Giebel
    zv = cz + tur * (ht + 0.5)
    yv = (traufe + first) / 2 - 3
    t.klotz(cx, zv + tur * 2.5, 3.0, 2.8, yv - 4, yv + 3, 'Zaun', r=0.3, n=1)
    for sx in (-1, 1):
        vs = t.klotz(cx + sx * 1.9, zv + tur * 2.5, 2.6, 3.5, yv + 2.8, yv + 3.4, 'Laden', r=0.2, n=1)
        t.drehe(vs, (cx, yv + 3.5, zv + tur * 2.5), (0, 0, 1), -sx * 0.6)
    t.dreh(0, 0, [(0, 0), (0.9, 0), (0, 0.02)], 'Schwarz', segs=12,
           achse=((cx, yv, zv + tur * 5.35), (0, 0, tur)))
    t.zylinder((cx, yv - 2.2, zv + tur * 5.2), (cx, yv - 2.2, zv + tur * 7.0), 0.22, 'Rinde', segs=5)
    # Rechen und Spaten lehnen neben der Tür (nur wo frei)
    for sx, art in ((-1, 'rechen'), (1, 'spaten')):
        xb = cx + sx * (tb + 7)
        zb = zt + tur * 7.0
        oben = V((xb + sx * 1.5, 0, zt + tur * 1.6))
        if not (z.frei(xb, zb, 0, 6, r=3) and z.frei(oben.x, oben.z, 40, 70, r=2)):
            continue
        if art == 'rechen':
            top = V((oben.x, 72, oben.z))
            basis = V((xb, 3.0, zb))
            t.zylinder(basis, top, 0.55, 'Stiel' if False else 'TeakHolz', segs=8, rund=0.2)
            # Kopf mit Zinken (unten, Zinken zum Boden)
            quer = V((1, 0, 0))
            for k in range(-5, 6):
                p = basis + quer * k * 1.05
                t.zylinder(p, p + V((0, -3.0, tur * 0.6)), 0.18, 'Zink', segs=5)
            t.zylinder(basis - quer * 5.6, basis + quer * 5.6, 0.45, 'Zink', segs=6)
        else:
            top = V((oben.x, 62, oben.z))
            basis = V((xb, 14, zb - tur * 0.8))
            t.zylinder(basis, top, 0.55, 'TeakHolz', segs=8, rund=0.2)
            # D-Griff
            d = (top - basis).normalized()
            t.rohr([top, top + d * 2 + V((-2, 0, 0)), top + d * 5 + V((-1.8, 0, 0)), top + d * 5 + V((1.8, 0, 0)),
                    top + d * 2 + V((2, 0, 0)), top], 0.35, 'Schwarz', n=5, deckel=False)
            # Blatt
            b0 = basis - d * 1.0
            vs = t.klotz(b0.x, b0.z, 3.2, 0.25, 0.4, b0.y, 'Zink', r=0.5, fu=0.4, n=2)
            t.drehe(vs, b0, (1, 0, 0), math.atan2(d.z, d.y))


def baue_plattenweg(z, m, t):
    """Gehwegplatten (30 × 30 cm) in Splitt, flach bis h."""
    h = max(m['h'], 0.6)
    cx, cz, hb, ht = m['x'], m['z'], m['b'] / 2, m['t'] / 2
    t.klotz(cx, cz, hb, ht, -0.2, 0.3, 'Splitt', r=2.0, fo=0.2, n=2)
    lang_x = m['b'] >= m['t']
    L = m['b'] if lang_x else m['t']
    q = m['t'] if lang_x else m['b']
    n = max(1, round(L / 16.5))
    s = L / n
    rnd = random.Random(8)
    for i in range(n):
        u = -L / 2 + s / 2 + i * s
        dr = rnd.uniform(-0.04, 0.04)
        px, pz = (cx + u, cz) if lang_x else (cx, cz + u)
        t.klotz(px, pz, s / 2 - 0.9, q / 2 - 0.6, 0, h, 'Platte', r=0.6, fo=0.3, fu=0.1, n=2, m=1, dreh=dr)


def baue_hochbeet(z, m, t):
    """Hochbeet aus Lärchenbohlen, Erde bündig auf h; Salat, Kohlrabi, Ringelblumen dort, wo keine Strecke fährt."""
    h = m['h']
    cx, cz, hb, ht = m['x'], m['z'], m['b'] / 2, m['t'] / 2
    d = 2.6
    nb = 4
    bh = h / nb
    for k in range(nb):
        y0, y1 = k * bh + 0.15, (k + 1) * bh - 0.15
        if k == nb - 1:
            y1 = h
        for sx in (-1, 1):
            t.klotz(cx + sx * (hb - d / 2), cz, d / 2, ht, y0, y1, 'Bohle', r=0.3, fo=0.3, fu=0.3, n=1, m=1)
        for sz in (-1, 1):
            t.klotz(cx, cz + sz * (ht - d / 2), hb - d, d / 2, y0, y1, 'Bohle', r=0.3, fo=0.3, fu=0.3, n=1, m=1)
    t.klotz(cx, cz, hb - d, ht - d, h - 3, h, 'Erde', r=0.3, n=1, unten=False)
    for sx in (-1, 1):
        for sz in (-1, 1):
            t.klotz(cx + sx * (hb - 1.1), cz + sz * (ht - 1.1), 1.6, 1.6, 0, h - 0.6, 'LaercheDunkel', r=0.3, n=1)
    rnd = random.Random(12)
    z.salat = []
    # Pflanzreihen in Längsrichtung
    innen_b, innen_t = hb - d - 1.5, ht - d - 1.5
    reihen = [-innen_b * 0.5, innen_b * 0.5] if m['b'] < m['t'] else [0]
    lang = m['t'] >= m['b']
    sorte = 0
    for u in reihen:
        w = -innen_t + 3
        while w < innen_t - 3:
            x, zz = (cx + u, cz + w) if lang else (cx + w, cz + u)
            art = ('salat', 'kohlrabi', 'salat', 'ringel')[sorte % 4]
            rp = {'salat': 4.6, 'kohlrabi': 4.5, 'ringel': 3.0}[art]
            hoch = {'salat': 5.5, 'kohlrabi': 10, 'ringel': 10}[art]
            if z.frei(x, zz, h, h + hoch, r=rp):
                if art == 'salat':
                    oben_ = salatkopf(t, x, zz, h, rnd)
                    z.salat.append((x, zz, oben_))
                elif art == 'kohlrabi':
                    kohlrabi(t, x, zz, h, rnd, lila=sorte % 8 == 1)
                else:
                    ringelblume(t, x, zz, h, rnd)
                sorte += 1
                w += 2 * rp + 1.0
            else:
                w += 2.0
    # kleine Holzschaufel in der Erde
    for w in (innen_t - 4, -innen_t + 4):
        x, zz = (cx, cz + w) if lang else (cx + w, cz)
        if z.frei(x, zz, h, h + 12, r=3):
            vs = t.klotz(x, zz, 1.2, 0.2, h - 1, h + 3, 'Zink', r=0.5, fu=0.5, n=2)
            t.zylinder((x, h + 3, zz), (x, h + 9, zz + 1.5), 0.45, 'TeakHolz', segs=8, rund=0.2)
            break


def salatkopf(t, x, zz, y, rnd):
    """Kopfsalat: hellgrünes Herz, darum zwei Kränze runder, krauser, schüsselförmiger Blätter."""
    sk = rnd.uniform(0.9, 1.05)
    t.kugel((x, y + 2.0 * sk, zz), 1.8 * sk, 'SalatHell', segs=12, ringe=7, skala=(1, 0.9, 1))
    for k, (anz, steil, L, B_, mt) in enumerate(((5, 0.95, 3.6, 2.2, 'Salat'), (7, 0.35, 4.6, 2.7, 'SalatDunkel'))):
        for i in range(anz):
            a = 2 * PI * i / anz + k * 0.45 + rnd.uniform(-0.15, 0.15)
            d = V((math.cos(a), math.tan(steil), math.sin(a)))
            b0 = V((x + math.cos(a) * (0.5 + 0.5 * k) * sk, y + 0.3, zz + math.sin(a) * (0.5 + 0.5 * k) * sk))
            blatt2(t, b0, d, L * sk, B_ * sk, mt, oben=(-math.cos(a), 0.8, -math.sin(a)), heben=0.12, haengen=0.2 + 0.15 * k,
                   wolb=0.5 - 0.15 * k, kraus=0.12, phase=rnd.uniform(0, 6), stiel=0.3, ns=5, nq=6, rund=True)
    return y + 3.6 * sk


def kohlrabi(t, x, zz, y, rnd, lila=False):
    mt = 'KohlrabiLila' if lila else 'Kohlrabi'
    t.kugel((x, y + 2.0, zz), 2.2, mt, segs=14, ringe=8, skala=(1, 0.9, 1))
    for k in range(5):
        a = k * 1.256 + rnd.uniform(-0.2, 0.2)
        p0 = V((x + math.cos(a) * 1.2, y + 3.4, zz + math.sin(a) * 1.2))
        p1 = p0 + V((math.cos(a) * 2.0, 3.5, math.sin(a) * 2.0))
        t.rohr([p0, (p0 + p1) / 2 + V((0, 0.3, 0)), p1], [0.14, 0.11, 0.09], mt, n=5)
        blatt2(t, p1, V((math.cos(a) * 0.8, 1, math.sin(a) * 0.8)), 5.4, 2.3, 'Blatt', oben=(math.cos(a), 0.3, math.sin(a)),
               heben=0.1, haengen=0.25, wolb=0.3, kraus=0.06, phase=a, ns=5, nq=4, rund=True, stiel=0.15)


def ringelblume(t, x, zz, y, rnd):
    for k in range(3):
        a = k * 2.1 + rnd.uniform(0, 0.5)
        hh = rnd.uniform(6, 9)
        p1 = V((x + math.cos(a) * 1.3, y + hh, zz + math.sin(a) * 1.3))
        t.rohr([(x, y, zz), (x + math.cos(a) * 0.5, y + hh * 0.5, zz + math.sin(a) * 0.5), p1], 0.15, 'Stiel', n=4)
        stern(t, p1, 1.7, 1.0, 12, 'Ringelblume', dreh=a, wolb=0.4)
        t.dreh(p1.x, p1.z, [(0, p1.y), (0.6, p1.y + 0.1), (0, p1.y + 0.45)], 'Bluetenbraun', segs=8)
        blatt(t, (x, y + 1.5 + k, zz), V((math.cos(a + 1), 0.4, math.sin(a + 1))), 3.0, 0.8, 'BlattHell')


def baue_kraeuterspirale(z, m, t):
    """Kern der Kräuterspirale: Natursteine in Lagen, oben Erde mit Rosmarin; am Fuß Thymian, Schnittlauch, Salbei."""
    h = m['h']
    cx, cz = m['x'], m['z']
    r = min(m['b'], m['t']) / 2
    rnd = random.Random(17)
    t.dreh(cx, cz, [(0, 0), (r - 1.5, 0), (r - 1.5, h - 0.5), (0, h - 0.5)], 'Erde', segs=12)
    mats = ['Naturstein', 'Naturstein2', 'Naturstein3']
    lagen = int(h / 4.6)
    for j in range(lagen):
        y = 2.0 + j * (h - 3.0) / lagen
        n = 6
        for k in range(n):
            a = 2 * PI * k / n + j * 0.45 + rnd.uniform(-0.08, 0.08)
            rr = r - 2.6
            p = (cx + math.cos(a) * rr, y, cz + math.sin(a) * rr)
            stein(t, p, (3.8, 2.5, 2.8), rnd.choice(mats), rnd, dreh=-a + PI / 2, segs=7, ringe=4, e=0.55)
    t.dreh(cx, cz, [(0, h - 1.0), (r - 1.2, h - 1.0), (r - 1.5, h - 0.4), (0, h)], 'Erde', segs=14)
    # Rosmarin: aufrechte, schmale Zweigbüschel, mit ein paar blassblauen Blüten
    for k in range(16):
        a = k * 2.39996
        rr = 0.5 + 4.6 * math.sqrt((k + 0.5) / 16)
        px, pz = cx + math.cos(a) * rr, cz + math.sin(a) * rr
        hh = rnd.uniform(11, 18) * (1.2 - rr / 10)
        if not z.frei(px, pz, h, h + hh, r=1.2):
            continue
        neig = V((math.cos(a) * 0.2 * rr / 4, 1, math.sin(a) * 0.2 * rr / 4)).normalized()
        mitte_ = V((px, h, pz)) + neig * hh * 0.55
        neig = V((math.cos(a) * 0.35 * rr / 4, 1, math.sin(a) * 0.35 * rr / 4)).normalized()
        mitte_ = V((px, h, pz)) + neig * hh * 0.55
        vs = t.kugel((0, 0, 0), 1, 'Rosmarin' if k % 3 else 'Thymian', segs=6, ringe=5)
        rot = V((0, 1, 0)).rotation_difference(neig).to_matrix()
        for v in vs:
            v.co = rot @ V((v.co.x * 0.75, v.co.y * hh * 0.55, v.co.z * 0.75)) + mitte_
        for i in range(2):
            q = mitte_ + neig * hh * rnd.uniform(0.0, 0.4) + V((rnd.uniform(-1, 1), 0, rnd.uniform(-1, 1)))
            t.kugel(q, 0.4, 'Lila', segs=5, ringe=3)
    # Kräuter am Fuß, außerhalb des Steinwegs
    z.kraeuter = []
    for k in range(40):
        a = k * 0.9 + rnd.uniform(-0.2, 0.2)
        rr = rnd.uniform(r + 18, r + 32)
        px, pz = cx + math.cos(a) * rr, cz + math.sin(a) * rr
        if not frei_boden(z, px, pz, 4.0, y1=8, rand=4):
            continue
        if any(math.hypot(px - kx, pz - kz) < 8 for kx, kz, _ in z.kraeuter):
            continue
        art = len(z.kraeuter) % 3
        if art == 0:      # Thymian-Polster mit Blüten
            t.kugel((px, 0.0, pz), 3.6, 'Thymian', segs=12, ringe=6, skala=(1, 0.6, 1))
            for i in range(9):
                b = i * 2.39996
                q = (px + math.cos(b) * 2.2 * math.sqrt(i / 9), 1.9 + 0.2 * rnd.random(), pz + math.sin(b) * 2.2 * math.sqrt(i / 9))
                t.kugel(q, 0.35, 'Lila', segs=5, ringe=3)
        elif art == 1:    # Schnittlauch mit Blütenbällchen
            for i in range(10):
                b = i * 2.39996
                rb = 1.4 * math.sqrt((i + 0.5) / 10)
                p0 = V((px + math.cos(b) * rb, 0, pz + math.sin(b) * rb))
                p1 = p0 + V((math.cos(b) * rb * 0.8, rnd.uniform(7, 10), math.sin(b) * rb * 0.8))
                t.rohr([p0, p1], [0.18, 0.08], 'Schnittlauch', n=4)
                if i % 4 == 0:
                    t.kugel(p1, 0.8, 'Lila', segs=7, ringe=4)
        else:             # Salbei: breite, silbrige Blätter
            for i in range(8):
                b = i * 0.785 + rnd.uniform(-0.2, 0.2)
                blatt2(t, (px, 0.5 + (i % 3) * 0.8, pz), V((math.cos(b), 0.7 + 0.25 * (i % 3), math.sin(b))), 4.2, 1.5,
                       'Thymian', heben=0.15, haengen=0.3, wolb=0.3, ns=3, nq=2)
        z.kraeuter.append((px, pz, art))
        if len(z.kraeuter) >= 7:
            break


def baue_teich(z, m, t):
    """Folienteich (Umriss aus b, t, ecken): Rand aus flachen Kieseln bis h, Wasser tiefer, Seerosen, Schilf und Rohrkolben."""
    h = max(m['h'], 0.6)
    cx, cz, hb, ht = m['x'], m['z'], m['b'] / 2, m['t'] / 2
    r = min(m.get('ecken', 0), hb, ht)
    n = 10
    rnd = random.Random(23)
    yw = -1.1
    rand = 2.2
    # Becken: senkrechter Rand bis unter den Wasserspiegel, Grund dunkel
    ringe = []
    for e, y in ((0.0, 0.05), (rand, -0.2), (rand + 0.3, yw - 0.1), (rand + 1.5, -4.0)):
        ringe.append([V((px, y, pz)) for px, pz in rr_punkte(cx, cz, hb - e, ht - e, max(r - e, 0.5), n)])
    vs = t.loft(ringe, 'Teichfolie', unten=True, oben=False)
    for f in {f for v in vs for f in v.link_faces}:
        f.normal_flip()      # Becken wird von innen gesehen
    # Wasser
    wp = rr_punkte(cx, cz, hb - rand - 0.2, ht - rand - 0.2, max(r - rand - 0.2, 0.5), n)
    flaeche(t, [(px, yw, pz) for px, pz in wp], 'Wasser')
    # Randsteine: flache Kiesel auf dem Umriss, nie höher als h
    umriss = rr_punkte(cx, cz, hb - 1.3, ht - 1.3, max(r - 1.3, 0.5), 24)
    L = sum(math.hypot(umriss[i][0] - umriss[i - 1][0], umriss[i][1] - umriss[i - 1][1]) for i in range(len(umriss)))
    schritt = 3.6
    acc, i = 0.0, 0
    weg = 0.0
    while weg < L - 1:
        # Punkt auf dem Umriss bei Länge 'weg'
        a, b = umriss[i % len(umriss)], umriss[(i + 1) % len(umriss)]
        seg = math.hypot(b[0] - a[0], b[1] - a[1])
        if acc + seg < weg:
            acc += seg
            i += 1
            continue
        s = (weg - acc) / seg
        px, pz = a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s
        tang = math.atan2(b[1] - a[1], b[0] - a[0])
        gr = rnd.uniform(1.6, 2.2)
        hh = min(h - 0.05, rnd.uniform(0.75, 0.95)) / 2
        stein(t, (px, hh - 0.05, pz), (gr, hh + 0.05, gr * 0.75), rnd.choice(['Kiesel', 'Kiesel2', 'Kiesel3']), rnd,
              dreh=-tang, segs=7, ringe=4, e=0.7)
        weg += schritt * rnd.uniform(0.85, 1.1)
    # Seerosen: Blätter mit Kerbe, einige Blüten
    def im_wasser(x, zz, rr):
        return rr_abstand(x, zz, dict(x=cx, z=cz, b=2 * (hb - rand - 0.5), t=2 * (ht - rand - 0.5)), max(r - rand - 0.5, 0.5)) < -rr
    blaetter = []
    lang_x = m['b'] >= m['t']
    for k in range(120):
        x = cx + rnd.uniform(-hb + 4, hb - 4)
        zz = cz + rnd.choice((-1, 1)) * rnd.uniform(ht * 0.45, ht - 3) if lang_x else cz + rnd.uniform(-ht + 4, ht - 4)
        if not lang_x:
            x = cx + rnd.choice((-1, 1)) * rnd.uniform(hb * 0.45, hb - 3)
        rb = rnd.uniform(2.4, 3.4)
        if not im_wasser(x, zz, rb * 0.9) or any(math.hypot(x - bx, zz - bz) < rb + br - 0.6 for bx, bz, br in blaetter):
            continue
        if not z.frei(x, zz, yw, yw + 0.3, r=rb):
            continue
        blaetter.append((x, zz, rb))
        kerbe = rnd.uniform(0, 2 * PI)
        c = t.bm.verts.new(V((x, yw + 0.12, zz)))
        ring = []
        segs = 16
        for j in range(segs + 1):
            a = kerbe + 0.35 + (2 * PI - 0.7) * j / segs
            ring.append(t.bm.verts.new(V((x + math.cos(a) * rb, yw + 0.06 + 0.12 * math.sin(j * 1.7) ** 2, zz + math.sin(a) * rb))))
        for j in range(segs):
            f = t.face([c, ring[j], ring[j + 1]], 'Seerosenblatt')
            f.normal_update()
            if f.normal.y < 0:
                f.normal_flip()
        if len(blaetter) >= 14:
            break
    for k, (x, zz, rb) in enumerate(blaetter[:4]):
        if k == 1:
            continue
        fx, fz = x + rb * 0.25, zz - rb * 0.2
        y0 = yw + 0.2
        mt = 'Seerose' if k % 2 == 0 else 'SeeroseHell'
        for lage, (ra, wink, nb) in enumerate(((2.3, 0.35, 8), (1.6, 0.85, 7))):
            for j in range(nb):
                a = 2 * PI * j / nb + lage * 0.4
                d = V((math.cos(a) * math.cos(wink), math.sin(wink), math.sin(a) * math.cos(wink)))
                blatt(t, (fx, y0 + lage * 0.25, fz), d, ra, ra * 0.32, mt, oben=(0, 1, 0), wolb=0.35, spitz=0.45)
        t.dreh(fx, fz, [(0, y0), (0.7, y0 + 0.2), (0.5, y0 + 0.9), (0, y0 + 0.95)], 'Bluetengelb', segs=10)
        z.seerose = (fx, y0, fz)
    # Schilf und Rohrkolben an den Enden, nur wo frei
    lang_x = m['b'] >= m['t']
    gesetzt = 0
    for k in range(60):
        sx = rnd.choice((-1, 1))
        if lang_x:
            x = cx + sx * rnd.uniform(hb * 0.45, hb - 3.5)
            zz = cz + rnd.uniform(-ht + 3.5, ht - 3.5)
        else:
            zz = cz + sx * rnd.uniform(ht * 0.45, ht - 3.5)
            x = cx + rnd.uniform(-hb + 3.5, hb - 3.5)
        if not im_wasser(x, zz, 1.0) or any(math.hypot(x - bx, zz - bz) < br + 1 for bx, bz, br in blaetter):
            continue
        hoch = rnd.uniform(14, 24)
        if not z.frei(x, zz, yw, hoch + 2, r=2.5):
            continue
        for j in range(6):
            a = rnd.uniform(0, 2 * PI)
            hh = hoch * rnd.uniform(0.6, 1.0)
            d = V((math.cos(a) * 0.12, 1, math.sin(a) * 0.12)).normalized()
            s = V((-math.sin(a), 0, math.cos(a)))
            p = V((x + math.cos(a) * 0.5, yw, zz + math.sin(a) * 0.5))
            pts = [p + d * hh * f + V((math.cos(a), 0, math.sin(a))) * (hh * 0.12 * f * f) for f in (0, 0.35, 0.7, 1.0)]
            br = [0.4, 0.32, 0.2, 0.0]
            vl = [t.bm.verts.new(q - s * b) for q, b in zip(pts, br)]
            vr = [t.bm.verts.new(q + s * b) for q, b in zip(pts, br)]
            for i2 in range(3):
                if i2 == 2:
                    t.face([vl[i2], vr[i2], vr[i2 + 1]], 'Schilf')
                else:
                    t.face([vl[i2], vr[i2], vr[i2 + 1], vl[i2 + 1]], 'Schilf')
        if gesetzt % 2 == 0:
            for j in range(2):
                a = rnd.uniform(0, 2 * PI)
                p = V((x + math.cos(a) * 0.8, yw, zz + math.sin(a) * 0.8))
                top = p + V((math.cos(a) * 1.0, hoch * rnd.uniform(0.85, 1.05), math.sin(a) * 1.0))
                t.rohr([p, top], 0.16, 'Schilf', n=4)
                d = (top - p).normalized()
                t.zylinder(top - d * 4.5, top - d * 0.9, 0.75, 'Rohrkolben', segs=8, rund=0.35)
        gesetzt += 1
        if gesetzt >= 8:
            break


def baue_vogeltraenke(z, m, t):
    """Vogeltränke aus Sandstein: gedrehter Fuß, Schale mit Wasser und zwei Kieseln, eine Feder auf dem Rand."""
    h = m['h']
    cx, cz = m['x'], m['z']
    r = min(m['b'], m['t']) / 2
    t.dreh(cx, cz, [(0, 0), (r * 0.62, 0), (r * 0.64, 1.6), (r * 0.48, 2.6), (r * 0.3, 4), (r * 0.26, h * 0.4),
                    (r * 0.33, h * 0.5), (r * 0.26, h * 0.6), (r * 0.24, h - 6.5), (r * 0.4, h - 4.5), (r * 0.85, h - 2.2),
                    (r, h - 0.5), (r * 0.98, h), (r * 0.86, h), (r * 0.8, h - 1.2), (r * 0.5, h - 2.4), (0, h - 2.6)],
           'Sandstein', segs=24)
    t.dreh(cx, cz, [(0, h - 0.9), (r * 0.82, h - 0.9), (0, h - 0.88)], 'Wasser', segs=24)
    rnd = random.Random(5)
    for k in range(2):
        a = k * 2.4 + 0.5
        stein(t, (cx + math.cos(a) * 1.8, h - 1.4, cz + math.sin(a) * 1.8), (0.9, 0.5, 0.7), 'Kiesel2', rnd, dreh=a, segs=7, ringe=4)
    # Feder auf dem Rand
    a = 0.8
    p0 = V((cx + math.cos(a) * r * 0.92, h + 0.05, cz + math.sin(a) * r * 0.92))
    d = V((math.cos(a + 1.7), 0.05, math.sin(a + 1.7)))
    t.rohr([p0 - d * 0.6, p0 + d * 2.5, p0 + d * 4.2 + V((0, 0.4, 0))], 0.07, 'Feder', n=3)
    blatt(t, p0 + d * 0.6, d, 4.0, 0.7, 'Feder', wolb=0.2, spitz=0.6)


BAUPLAN[0:0] = [
    (r'^terrasse|holzdeck', baue_terrasse),
    (r'gartentisch', baue_gartentisch),
    (r'stuhl', baue_klappstuhl),
    (r'kübel|kuebel', baue_kuebel),
    (r'regentonne', baue_regentonne),
    (r'gerätehaus|geraetehaus|schuppen', baue_geraetehaus),
    (r'plattenweg|trittplatten', baue_plattenweg),
    (r'hochbeet', baue_hochbeet),
    (r'kräuterspirale|kraeuterspirale', baue_kraeuterspirale),
    (r'^teich', baue_teich),
    (r'vogeltränke|vogeltraenke', baue_vogeltraenke),
]


# ================================================================== Hülle: Rasen, Hauswand, Hecke, Zäune
RAND = 22.0      # Breite des Erdsockels außerhalb des Gartens (dort stehen Hecke, Zaun und Haus)
SOCKEL = 14.0    # Tiefe des Diorama-Schnitts


def huelle(z):
    B, T = z.B, z.T
    D = RAND
    boden = Teil('boden', kante=10)
    # Rasenfläche mit Loch für den Teich (Füllung mit Loch)
    bm = boden.bm
    def kante(pts):
        vs = [bm.verts.new(V((x, 0.0, zz))) for x, zz in pts]
        return [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
    aussen = []
    for (x0, z0), (x1, z1) in (((-D, -D), (B + D, -D)), ((B + D, -D), (B + D, T + D)), ((B + D, T + D), (-D, T + D)),
                               ((-D, T + D), (-D, -D))):
        nn = 12
        aussen += [(x0 + (x1 - x0) * k / nn, z0 + (z1 - z0) * k / nn) for k in range(nn)]
    kanten = kante(aussen)
    loecher = []
    for m in z.moebel:
        if re.search('teich', m['id'] + m.get('name', ''), re.I):
            r = min(m.get('ecken', 0), m['b'] / 2, m['t'] / 2)
            kanten += kante(rr_punkte(m['x'], m['z'], m['b'] / 2, m['t'] / 2, max(r, 0.5), 10))
            loecher.append(m)
    erg = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=kanten, normal=V((0, 1, 0)))
    for f in erg['geom']:
        if isinstance(f, bmesh.types.BMFace):
            f.material_index = boden.mi('Rasen')
            f.normal_update()
            if f.normal.y < 0:
                f.normal_flip()
    # Diorama-Schnitt: Grasnarbe und Erde an den Außenkanten (ohne Deckel, oben liegt der Rasen)
    for y0, y1, mt in ((-1.6, 0.0, 'Rasenkante'), (-SOCKEL, -1.6, 'ErdeSchnitt')):
        ring0 = [V((x, y0, zz)) for x, zz in ((-D, -D), (B + D, -D), (B + D, T + D), (-D, T + D))]
        ring1 = [V((x, y1, zz)) for x, zz in ((-D, -D), (B + D, -D), (B + D, T + D), (-D, T + D))]
        boden.loft([ring0, ring1], mt, unten=(mt == 'ErdeSchnitt'), oben=False)
    # Steine im Schnitt
    rnd = random.Random(3)
    for k in range(26):
        seite = k % 2
        if seite == 0:
            x, zz = rnd.uniform(-D + 4, B + D - 4), T + D + 0.2
        else:
            x, zz = B + D + 0.2, rnd.uniform(-D + 4, T + D - 4)
        stein(boden, (x, rnd.uniform(-SOCKEL + 2, -3), zz), (rnd.uniform(1.2, 2.6), rnd.uniform(0.8, 1.5), rnd.uniform(1.0, 1.8)),
              rnd.choice(['Naturstein2', 'Kiesel2']), rnd, dreh=rnd.uniform(0, 3), segs=7, ringe=4)
    # Kiesstreifen an der Hauswand (Traufstreifen) zwischen Haus und Terrasse
    boden.klotz(B / 2, 3.0, B / 2 + D - 0.5, 3.0, -0.3, 0.25, 'Splitt', r=0.5, fo=0.2, n=1)
    z.traufstreifen = 6.0
    # Grasbüschel: sparsam, vor allem an Rändern, Möbelfüßen und am Teich, nie auf Fahrbahnen
    rnd = random.Random(77)
    kand = []
    for k in range(120):
        kand.append((rnd.uniform(2, B - 2), rnd.uniform(8, T - 2), 3.0))
    for k in range(170):       # an Hecke und Zäunen
        s = rnd.random()
        if s < 0.33:
            kand.append((rnd.uniform(0.5, 6), rnd.uniform(8, T), 4.2))
        elif s < 0.66:
            kand.append((rnd.uniform(0, B), rnd.uniform(T - 6, T - 0.5), 4.2))
        else:
            kand.append((rnd.uniform(B - 6, B - 0.5), rnd.uniform(8, T), 4.2))
    for m in z.moebel:         # rund um die Möbel
        if m['art'] == 'flach' and not re.search('teich', m['id'], re.I):
            continue
        for k in range(26):
            a = rnd.uniform(0, 2 * PI)
            dist = rnd.uniform(0.6, 4.5)
            hb, ht = m['b'] / 2 + dist, m['t'] / 2 + dist
            c = max(abs(math.cos(a)) / hb, abs(math.sin(a)) / ht)
            kand.append((m['x'] + math.cos(a) / c, m['z'] + math.sin(a) / c, 3.8))
    gesetzt = []
    for x, zz, hoch in kand:
        if not (0.5 < x < B - 0.5 and z.traufstreifen + 1 < zz < T - 0.5):
            continue
        if not z.frei(x, zz, 0, hoch + 1, r=1.6) or auf_moebel(z, x, zz, 0.8):
            continue
        if any(abs(x - gx) < 2.2 and abs(zz - gz) < 2.2 for gx, gz in gesetzt[-40:]):
            continue
        gras_bueschel(boden, x, zz, rnd, hoch=hoch * rnd.uniform(0.7, 1.0), n=5 if hoch > 3.5 else 4)
        gesetzt.append((x, zz))
    z.grasbueschel = len(gesetzt)
    waende = {w: Teil('wand_' + w, kante=40) for w in ('n', 'w', 's', 'o')}
    hauswand(z, waende['n'])
    hecke(z, waende['w'])
    staketenzaun(z, waende['s'], 's')
    staketenzaun(z, waende['o'], 'o')
    return dict(waende=waende)


def rahmen(t, a, b, c, e, br, z0, z1, mat='Weisslack'):
    """Rahmen aus vier Leisten um die Öffnung x a..b, y c..e (Wand bei z < 0), br breit, von z0 bis z1."""
    t.quader(a - br, b + br, c - br, c, z0, z1, mat)
    t.quader(a - br, b + br, e, e + br, z0, z1, mat)
    t.quader(a - br, a, c, e, z0, z1, mat)
    t.quader(b, b + br, c, e, z0, z1, mat)


def hauswand(z, t):
    """Rückwand des Hauses bei z < 0: Putz, Steinsockel, Terrassentür hinter dem Gartentisch, Fenster mit Läden,
    Blumenkasten, Außenlampe, Wasserhahn."""
    B = z.B
    D = RAND
    d = 8.0
    H = 175.0
    x0, x1 = -D, B + D
    tisch = z.finde('gartentisch') or z.finde('tisch')
    terr = z.finde('terrasse')
    th_ = terr['h'] if terr else 0
    tx = tisch['x'] if tisch else B * 0.3
    tuer = (tx - 30, tx + 30, th_, th_ + 108)
    fenster_ = []
    gh = z.finde('gerätehaus') or z.finde('haus')
    rechts = (gh['x'] - gh['b'] / 2 - 8) if gh else B
    for fx in (tuer[1] + 50, (tuer[1] + 70 + rechts) / 2 + 10, tuer[0] - 50):
        if 18 < fx - 20 and fx + 20 < rechts and all(fx + 25 < a or fx - 25 > b for a, b, _, _ in [tuer] + fenster_):
            fenster_.append((fx - 18, fx + 18, 55.0, 120.0))
    oeff = sorted([tuer] + fenster_)
    def kasten(u0, u1, v0, v1, mt='Putz', z0=-d, z1=0.0):
        if u1 - u0 > 0.01 and v1 - v0 > 0.01:
            t.quader(u0, u1, v0, v1, z0, z1, mt)
    u = x0
    for (o0, o1, v0, v1) in oeff:
        kasten(u, o0, 0, H)
        kasten(o0, o1, 0, v0)
        kasten(o0, o1, v1, H)
        u = o1
    kasten(u, x1, 0, H)
    # Steinsockel (spart die Tür aus)
    u = x0
    for (o0, o1, v0, v1) in oeff:
        if v0 < 22:
            t.klotz((u + o0) / 2, 0.6, (o0 - u) / 2, 0.8, -0.3, 16, 'Sockel', r=0.2, fo=0.3, n=1)
            u = o1
    t.klotz((u + x1) / 2, 0.6, (x1 - u) / 2, 0.8, -0.3, 16, 'Sockel', r=0.2, fo=0.3, n=1)
    # Dachüberstand mit Ziegeln und Rinne
    t.klotz(B / 2, -6, (x1 - x0) / 2 + 2, 14, H - 2, H + 2.5, 'Weisslack', r=0.3, n=1)
    vs_a = [t.bm.verts.new(V(p)) for p in ((x0 - 2, H + 2.5, 8), (x1 + 2, H + 2.5, 8), (x1 + 2, H + 26, -d - 20), (x0 - 2, H + 26, -d - 20))]
    f = t.face(vs_a, 'Dachziegel'); f.normal_update()
    if f.normal.y < 0:
        f.normal_flip()
    t.rohr([(x0 - 2, H + 1.5, 9), (x1 + 2, H + 1.5, 9)], 1.6, 'Fallrohr', n=10)
    # Terrassentür: Rahmen, zwei Flügel mit Sprossen, Glas
    o0, o1, v0, v1 = tuer
    rahmen(t, o0, o1, v0, v1, 2.5, -1.6, 0.8)
    t.quader(o0 + 1, o1 - 1, v0, v1, -d + 2, -d + 3, 'Fensterglas')
    mitte = (o0 + o1) / 2
    for u0, u1 in ((o0 + 1, mitte - 0.6), (mitte + 0.6, o1 - 1)):
        for (a, b, c, e) in ((u0, u1, v0, v0 + 10), (u0, u1, v1 - 3, v1), (u0, u0 + 3, v0, v1), (u1 - 3, u1, v0, v1)):
            t.quader(a, b, c, e, -d + 2.5, -d + 5.5, 'Weisslack')
        for k in (1, 2):
            yy = v0 + 10 + (v1 - v0 - 13) * k / 3
            t.quader(u0 + 3, u1 - 3, yy - 0.6, yy + 0.6, -d + 3.5, -d + 5, 'Weisslack')
        um = (u0 + u1) / 2
        t.quader(um - 0.6, um + 0.6, v0 + 10, v1 - 3, -d + 3.5, -d + 5, 'Weisslack')
        t.zylinder(((u1 - 3.5) if u0 < mitte else (u0 + 3.5), v0 + 52, -d + 5.5), ((u1 - 3.5) if u0 < mitte else (u0 + 3.5), v0 + 52, -d + 7.5),
                   0.5, 'Messing', segs=8)
    # Vorhang innen hinter dem Glas
    t.quader(o0 + 3, o0 + 14, v0 + 2, v1 - 2, -d - 1, -d + 0.5, 'Vorhang')
    t.quader(o1 - 14, o1 - 3, v0 + 2, v1 - 2, -d - 1, -d + 0.5, 'Vorhang')
    # Fenster mit Läden und Blumenkasten
    for i, (a, b, c, e) in enumerate(fenster_):
        m_ = (a + b) / 2
        rahmen(t, a, b, c, e, 2.0, -1.4, 0.6)
        t.quader(a + 1, b - 1, c, e, -d + 2, -d + 3, 'Fensterglas')
        t.quader(m_ - 0.6, m_ + 0.6, c, e, -d + 2.5, -d + 5, 'Weisslack')
        t.quader(a + 1, b - 1, (c + e) / 2 - 0.6, (c + e) / 2 + 0.6, -d + 2.5, -d + 5, 'Weisslack')
        t.quader(a + 3, b - 3, c + 2, e - 2, -d - 1, -d + 0.5, 'Vorhang')
        t.klotz(m_, 1.8, (b - a) / 2 + 3.5, 2.6, c - 3.2, c - 1.2, 'Weisslack', r=0.3, n=1)
        for sx in (-1, 1):
            lx = (a - 10) if sx < 0 else (b + 10)
            t.klotz(lx, 0.9, 9.0, 0.9, c - 1, e + 1, 'Laden', r=0.3, fo=0.2, n=1)
            for yy in (c + 8, e - 8):
                t.klotz(lx, 2.0, 8.0, 0.3, yy - 0.8, yy + 0.8, 'Laden', r=0.1, n=0)
        if i == 0 and z.frei(m_, 4.5, c - 12, c + 8, r=(b - a) / 2 + 2):
            blumenkasten(t, m_, c - 3.2, (b - a) / 2 + 2, random.Random(i + 40))
    # Außenlampe neben der Tür und Wasserhahn
    lx = o1 + 14
    t.klotz(lx, 0.6, 3.0, 0.6, 118, 126, 'Schwarz', r=0.5, n=2)
    t.zylinder((lx, 122, 0.6), (lx, 122, 4.5), 0.5, 'Schwarz', segs=6)
    t.dreh(lx, 6.5, [(0, 113), (2.0, 114), (3.0, 119), (2.6, 121), (0, 121.5)], 'Schirm', segs=12)
    t.dreh(lx, 6.5, [(0, 120.8), (3.6, 121), (3.2, 122.5), (0, 124.5)], 'Schwarz', segs=12)
    # Wasserhahn dort, wo der Rasen ans Haus reicht (zwischen Terrasse und Gerätehaus), sonst neben der Tür
    hx = o0 - 22
    if terr and gh and (gh['x'] - gh['b'] / 2) - (terr['x'] + terr['b'] / 2) > 40:
        hx = terr['x'] + terr['b'] / 2 + 16
    t.klotz(hx, 0.8, 2.6, 0.8, 30, 36, 'Messing', r=0.6, n=2)
    t.zylinder((hx, 33, 1.4), (hx, 33, 5.0), 0.6, 'Messing', segs=8)
    t.zylinder((hx, 33, 5.0), (hx, 30, 5.0), 0.55, 'Messing', segs=8)
    t.zylinder((hx, 35, 4.0), (hx, 37.5, 4.0), 0.25, 'Messing', segs=6)
    t.dreh(hx, 4.0, [(0, 37.5), (1.6, 37.5), (1.6, 38.1), (0, 38.1)], 'Kissen3', segs=10)
    z.wasserhahn = (hx, 30, 5.0)


def blumenkasten(t, x, y_unter, halb, rnd):
    t.klotz(x, 4.5, halb, 3.4, y_unter - 7, y_unter, 'Terrakotta', r=0.8, fo=0.4, n=2)
    for i in range(int(halb * 2 / 3)):
        q = V((x - halb + 2 + i * 3 + rnd.uniform(-0.5, 0.5), y_unter + 1, 4.5 + rnd.uniform(-1, 1)))
        t.kugel(q, rnd.uniform(1.8, 2.4), 'Blatt' if i % 2 else 'BlattHell', segs=7, ringe=4, skala=(1, 0.75, 1))
        if i % 2 == 0:
            for k in range(3):
                qq = q + V((rnd.uniform(-1, 1), 2.4 + rnd.uniform(0, 1.5), rnd.uniform(-1, 1.5)))
                t.kugel(qq, rnd.uniform(1.0, 1.4), 'Geranie', segs=7, ringe=4)
    # ein Trieb hängt über den Rand
    for k in range(3):
        p0 = V((x - halb + 5 + k * halb * 0.7, y_unter - 1, 7.5))
        pts = [p0, p0 + V((0.5, -3, 1.0)), p0 + V((1.0, -7, 1.4)), p0 + V((1.2, -10, 1.2))]
        t.rohr(pts, 0.2, 'Stiel', n=4)
        for q in pts[1:]:
            t.kugel(q + V((0.6, 0, 0.4)), 0.9, 'BlattHell', segs=6, ringe=4, skala=(1, 0.5, 1))


def hecke(z, t):
    """Geschnittene Hecke bei x < 0: weicher Block mit ausgebeulten Blattkissen."""
    T = z.T
    D = RAND
    hoch = 56.0
    tief = 17.0
    x0 = -tief - 2.0
    z0, z1 = -2.0, T + D - 1
    t.klotz((x0 - 2.0 + 0.0) / 2 - 0.5, (z0 + z1) / 2, tief / 2, (z1 - z0) / 2, -0.5, hoch, 'Hecke', r=4.0, fo=6.0, fu=0.5, n=3, m=3)
    xc = (x0 - 2.0) / 2 - 0.5
    rnd = random.Random(14)
    # Ausbeulungen an Vorderseite und Oberkante
    zz = z0 + 6
    while zz < z1 - 4:
        for (dx, y, rx, ry) in ((tief / 2 - 1.5, rnd.uniform(14, 40), 3.0, 9.0), (2.0, hoch - 2.5, 7.0, 4.0)):
            rz = rnd.uniform(7, 11)
            vs = t.kugel((xc + dx, y, zz + rnd.uniform(-2, 2)), 1.0, 'HeckeHell' if rnd.random() < 0.35 else 'Hecke', segs=8, ringe=5)
            c = V((xc + dx, y, zz))
            for v in vs:
                q = v.co - c
                v.co = c + V((q.x * rx, q.y * ry, q.z * rz))
        zz += rnd.uniform(9, 13)
    # Ein paar Blätter, die aus der Hecke spitzen
    for k in range(40):
        zz = rnd.uniform(z0 + 5, z1 - 5)
        y = rnd.uniform(6, hoch - 4)
        p = V((xc + tief / 2 + 0.8, y, zz))
        a = rnd.uniform(-0.8, 0.8)
        blatt(t, p - V((1, 0, 0)), V((math.cos(a), rnd.uniform(-0.2, 0.5), math.sin(a))), 2.6, 1.2,
              'HeckeHell' if k % 2 else 'BlattHell', wolb=0.3)


def staketenzaun(z, t, seite):
    """Weißer Staketenzaun mit Pfosten und zwei Querriegeln außerhalb des Gartens (Süd: z > T, Ost: x > B).
    Hinter dem Südzaun wachsen Sonnenblumen."""
    B, T = z.B, z.T
    D = RAND
    hoch = 48.0
    if seite == 's':
        L0, L1 = -2.0, B + 2.0
        def p(u, y, w):      # u entlang, w nach außen
            return V((u, y, T + 4 + w))
    else:
        L0, L1 = -2.0, T + 2.0
        def p(u, y, w):
            return V((B + 4 + w, y, u))
    # Pfosten
    n_pf = max(2, round((L1 - L0) / 60))
    for i in range(n_pf + 1):
        u = L0 + (L1 - L0) * i / n_pf
        q = p(u, 0, 2.2)
        t.klotz(q.x, q.z, 1.8, 1.8, -1, hoch + 3, 'Pfosten', r=0.4, fo=0.6, n=1)
        t.dreh(q.x, q.z, [(0, hoch + 3), (2.0, hoch + 3), (2.2, hoch + 3.6), (1.2, hoch + 5.4), (0, hoch + 5.8)], 'Pfosten', segs=10)
    # Riegel
    for y in (12.0, hoch - 10):
        a, b = p(L0, y, 1.0), p(L1, y, 1.0)
        if seite == 's':
            t.klotz((a.x + b.x) / 2, a.z, (L1 - L0) / 2, 0.6, y - 2.0, y + 2.0, 'Pfosten', r=0.2, fo=0.3, fu=0.3, n=1)
        else:
            t.klotz(a.x, (a.z + b.z) / 2, 0.6, (L1 - L0) / 2, y - 2.0, y + 2.0, 'Pfosten', r=0.2, fo=0.3, fu=0.3, n=1)
    # Latten mit Spitze
    breite, abstand = 3.6, 6.2
    u = L0 + 3
    k = 0
    while u < L1 - 2:
        hh = hoch - 2 + 1.2 * math.sin(k * 0.9)
        c = p(u, 0, 0)
        if seite == 's':
            r0 = [V((u - breite / 2, 0, c.z - 0.5)), V((u + breite / 2, 0, c.z - 0.5)), V((u + breite / 2, 0, c.z + 0.5)), V((u - breite / 2, 0, c.z + 0.5))]
        else:
            r0 = [V((c.x - 0.5, 0, u - breite / 2)), V((c.x + 0.5, 0, u - breite / 2)), V((c.x + 0.5, 0, u + breite / 2)), V((c.x - 0.5, 0, u + breite / 2))]
        unten = [q + V((0, -0.5, 0)) for q in r0]
        mittel = [q + V((0, hh - 3.0, 0)) for q in r0]
        spitze = p(u, hh, 0)
        vu = [t.bm.verts.new(q) for q in unten]
        vm = [t.bm.verts.new(q) for q in mittel]
        vs = t.bm.verts.new(spitze)
        fs = []
        for i in range(4):
            j = (i + 1) % 4
            fs.append(t.face([vu[i], vu[j], vm[j], vm[i]], 'Zaun'))
            fs.append(t.face([vm[i], vm[j], vs], 'Zaun'))
        bmesh.ops.recalc_face_normals(t.bm, faces=fs)
        u += abstand
        k += 1
    # Sonnenblumen hinter dem Südzaun
    if seite == 's':
        rnd = random.Random(19)
        for i, u in enumerate((B * 0.12, B * 0.2, B * 0.56, B * 0.63, B * 0.86)):
            hh = rnd.uniform(78, 100)
            fuss = p(u, 0, 7 + rnd.uniform(-1, 2))
            kopf = fuss + V((rnd.uniform(-3, 3), hh, -4.0))
            t.rohr([fuss, fuss + V((0, hh * 0.5, -1)), kopf + V((0, -2, 1.5))], [0.9, 0.75, 0.6], 'Stiel', n=6)
            for j in range(4):
                a = j * 2.2 + rnd.uniform(0, 1)
                q = fuss + V((0, hh * (0.3 + 0.15 * j), 0))
                blatt2(t, q, V((math.cos(a), 0.3, math.sin(a))), 10.0, 4.2, 'Blatt', heben=0.2, haengen=0.45, wolb=0.25)
            nrm = V((rnd.uniform(-0.2, 0.2), 0.35, -1)).normalized()
            stern(t, kopf, 9.5, 5.0, 16, 'Sonnenblume', normal=nrm, dreh=rnd.uniform(0, 1), wolb=-0.8)
            stern(t, kopf + nrm * 0.2, 7.5, 4.5, 13, 'Sonnenblume', normal=nrm, dreh=rnd.uniform(0, 1), wolb=-0.4)
            vs = t.kugel((0, 0, 0), 1, 'Bluetenbraun', segs=12, ringe=6)
            rot = V((0, 1, 0)).rotation_difference(nrm).to_matrix()
            for v in vs:
                v.co = rot @ V((v.co.x * 4.6, v.co.y * 1.4, v.co.z * 4.6)) + kopf + nrm * 0.3


def wanddeko(z, waende):
    pass


# ================================================================== Kleinkram im Gras
def kleinkram(z):
    t = Teil('kleinkram')
    rnd = random.Random(42)
    B, T = z.B, z.T

    def platz(x, zz, r, y1=4, versuche=80):
        for k in range(versuche):
            a = k * 2.4
            rr = k * 1.1
            px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
            if z.auto_pos and math.hypot(px - z.auto_pos[0], pz - z.auto_pos[2]) < r + 7:
                continue
            if any(math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr in z.kram):
                continue
            if frei_boden(z, px, pz, r, y1=y1, rand=4) and pz > z.traufstreifen + r:
                z.kram.append((px, pz, r + 1))
                if os.environ.get('GARTEN_DEBUG'):
                    print('    Kram bei', round(px), round(pz), 'r', r)
                return px, pz
        return None

    # Gießkanne (Zink) an der Regentonne
    rt = z.finde('regentonne')
    if rt:
        hx, hz, ha = getattr(z, 'hahn', (rt['x'], rt['z'] + rt['t'], PI / 2))
        p = platz(hx + math.cos(ha) * 7, hz + math.sin(ha) * 7, 9, y1=16)
        if p:
            giesskanne(t, p[0], p[1], math.atan2(hz - p[1], hx - p[0]) + 0.6)
    # Gartenschlauch, aufgerollt neben dem Wasserhahn am Haus (oder irgendwo frei)
    wh = getattr(z, 'wasserhahn', None)
    p = platz(wh[0] if wh else B * 0.6, (wh[2] if wh else 20) + 14, 9, y1=4) if True else None
    if p:
        x, zz = p
        pts = []
        for i in range(72):
            a = i * 0.4
            rr = 7.5 - 0.0 * i
            pts.append((x + math.cos(a) * (rr - (i // 16) * 0.2), 0.75 + (i // 16) * 1.3 + 0.2 * math.sin(a), zz + math.sin(a) * (rr - (i // 16) * 0.2)))
        if wh:
            # Anschluss: vom Hahn hinunter und über den Kies zum Bund
            q0 = V(wh) + V((0, -1, 0))
            pts = [tuple(q0), tuple(q0 + V((0.5, -20, 0.5))), (wh[0] + 1, 0.8, 7), ((wh[0] + x) / 2, 0.75, (8 + zz) / 2)] + pts[::-1]
        t.rohr(pts, 0.75, 'Schlauch', n=6)
        e = V(pts[-1])
        t.zylinder(e, e + V((2.6, 0.1, 0.8)), 0.9, 'Messing', segs=8)
        t.zylinder(e + V((2.6, 0.1, 0.8)), e + V((4.2, 0.1, 1.3)), 1.2, 'Messing', segs=8, r2=0.8)
    # Blumentöpfe: Stapel am Gerätehaus und einer umgekippt
    gh = z.finde('gerätehaus') or z.finde('haus')
    if gh:
        p = platz(gh['x'] - gh['b'] / 2 - 6, gh['z'] + gh['t'] / 2 - 6, 6, y1=14)
        if p:
            x, zz = p
            for k in range(4):
                topf(t, x + 0.15 * k, 1.6 * k, zz - 0.1 * k, 4.2, 6.5, k == 3)
        p = platz(gh['x'] - gh['b'] / 2 + 4, gh['z'] + gh['t'] / 2 + 12, 5, y1=8)
        if p:
            x, zz = p
            vs = topf(t, x, 0, zz, 3.8, 6.0, True)
            t.drehe(vs, (x, 3.8, zz), (0.5, 0, 0.85), PI / 2)
            for v in vs:
                v.co.y += 0.0
            for i in range(5):   # Erde rieselt heraus
                t.kugel((x - 4.5 - i * 1.2 + rnd.uniform(-0.5, 0.5), 0.2, zz + 2.5 + i * 0.7), rnd.uniform(0.7, 1.3), 'Erde', segs=7, ringe=4,
                        skala=(1, 0.4, 1))
    # Vordergrund des Autoblicks: ein paar Büschel und Gänseblümchen mehr
    if z.auto_pos:
        ax, _, az = z.auto_pos
        zx, _, zz_ = auto_ziel(z)
        blick = math.atan2(zz_ - az, zx - ax)
        for k in range(110):
            a = blick + rnd.uniform(-0.75, 0.75)
            dd = 7 + 55 * rnd.random() ** 1.5
            x, zz = ax + math.cos(a) * dd, az + math.sin(a) * dd
            if frei_boden(z, x, zz, 1.6, y1=5, rand=3) and not any(math.hypot(x - kx, zz - kz) < kr for kx, kz, kr in z.kram):
                if k % 9 == 0:
                    hh = rnd.uniform(0.8, 1.6)
                    t.rohr([(x, 0, zz), (x + 0.2, hh, zz)], 0.1, 'Stiel', n=3, deckel=False)
                    stern(t, (x + 0.2, hh, zz), 1.1, 0.55, 12, 'Gaensebluemchen', dreh=rnd.uniform(0, 1), wolb=0.15)
                    t.dreh(x + 0.2, zz, [(0, hh), (0.38, hh + 0.05), (0, hh + 0.3)], 'Bluetengelb', segs=8)
                else:
                    gras_bueschel(t, x, zz, rnd, hoch=rnd.uniform(1.3, 2.3), n=4)
    # Gänseblümchen in Grüppchen
    for g in range(9):
        cx_, cz_ = rnd.uniform(20, B - 20), rnd.uniform(z.traufstreifen + 20, T - 15)
        for k in range(rnd.randint(3, 6)):
            x, zz = cx_ + rnd.uniform(-6, 6), cz_ + rnd.uniform(-6, 6)
            if not frei_boden(z, x, zz, 1.2, y1=4, rand=3):
                continue
            hh = rnd.uniform(0.8, 1.8)
            t.rohr([(x, 0, zz), (x + 0.2, hh, zz)], 0.1, 'Stiel', n=3, deckel=False)
            stern(t, (x + 0.2, hh, zz), 1.1, 0.55, 12, 'Gaensebluemchen', dreh=rnd.uniform(0, 1), wolb=0.15)
            t.dreh(x + 0.2, zz, [(0, hh), (0.38, hh + 0.05), (0, hh + 0.3)], 'Bluetengelb', segs=8)
    # Kiesel am Plattenweg und am Teich
    for m in z.moebel:
        if re.search('plattenweg|teich', m['id'], re.I):
            for k in range(14):
                a = rnd.uniform(0, 2 * PI)
                x = m['x'] + math.cos(a) * (m['b'] / 2 + rnd.uniform(1, 4))
                zz = m['z'] + math.sin(a) * (m['t'] / 2 + rnd.uniform(1, 4))
                if frei_boden(z, x, zz, 1.2, y1=2, rand=3):
                    stein(t, (x, 0.25, zz), (rnd.uniform(0.6, 1.2), 0.5, rnd.uniform(0.5, 1.0)), rnd.choice(['Kiesel', 'Kiesel2', 'Kiesel3']),
                          rnd, dreh=rnd.uniform(0, 3), segs=7, ringe=4)
    # Schneckenhaus am Fuß des Hochbeets
    hbt = z.finde('hochbeet')
    if hbt:
        p = platz(hbt['x'] - hbt['b'] / 2 - 4, hbt['z'] - hbt['t'] / 2 + 12, 3, y1=5)
        if p:
            schneckenhaus(t, p[0], p[1], 0.3)
    # Marienkäfer auf einem Salatblatt und auf der Vogeltränke
    if getattr(z, 'salat', None):
        x, zz, oben_ = z.salat[0]
        marienkaefer(t, (x + 0.6, oben_ - 0.15, zz + 0.4), 0.6)
    vt = z.finde('vogeltränke') or z.finde('vogeltraenke')
    if vt:
        r = min(vt['b'], vt['t']) / 2
        marienkaefer(t, (vt['x'] - r * 0.9, vt['h'] + 0.05, vt['z'] + 0.8), 2.0)
    # Hummeln über den Kräutern und am Oleander
    for i, (kx, kz, art) in enumerate(getattr(z, 'kraeuter', [])[:1]):
        q = V((kx + 2.5, 11 + i * 2.5, kz - 1.5))
        if z.frei(q.x, q.z, q.y - 2, q.y + 2, r=2):
            hummel(t, q, 0.8 + i * 1.4)
    kb = z.finde('kübel') or z.finde('kuebel')
    if kb:
        q = V((kb['x'] - 9, 62, kb['z'] + 9))
        if z.frei(q.x, q.z, q.y - 2, q.y + 2, r=2):
            hummel(t, q, 2.4)
    # Gartenclogs an der Terrassenstufe
    terr = z.finde('terrasse')
    if terr:
        p = platz(terr['x'] - terr['b'] * 0.35, terr['z'] + terr['t'] / 2 + 9, 6, y1=5)
        if p:
            for k, (dx, dz, dr) in enumerate(((-2.4, 0, 0.3), (2.6, 1.6, -0.25))):
                clog(t, p[0] + dx, p[1] + dz, dr)
    # Wasserball, vergessen auf dem großen Rasenstück
    p = platz(B * 0.42, T * 0.48, 6.5, y1=12)
    if p:
        wasserball(t, p[0], p[1], 5.5, rnd)
    # Lavendelbüsche an Hecke und Zaun
    gesetzt = 0
    for k in range(400):
        s_ = rnd.random()
        if s_ < 0.4:
            x, zz = rnd.uniform(5, 9), rnd.uniform(40, T - 20)
        elif s_ < 0.75:
            x, zz = rnd.uniform(20, B - 20), rnd.uniform(T - 9, T - 5)
        else:
            x, zz = rnd.uniform(B - 9, B - 5), rnd.uniform(90, T - 20)
        if not frei_boden(z, x, zz, 4.5, y1=16, rand=3) or any(math.hypot(x - kx, zz - kz) < 4.5 + kr for kx, kz, kr in z.kram):
            continue
        if z.auto_pos and math.hypot(x - z.auto_pos[0], zz - z.auto_pos[2]) < 12:
            continue
        lavendel(t, x, zz, rnd)
        z.kram.append((x, zz, 5.5))
        gesetzt += 1
        if gesetzt >= 7:
            break
    # Maulwurfshügel irgendwo frei auf dem Rasen
    p = platz(B * 0.72, T * 0.78, 6, y1=4)
    if p:
        x, zz = p
        t.dreh(x, zz, [(0, -0.2), (5.5, -0.2), (4.8, 0.8), (3.0, 2.4), (1.2, 3.1), (0, 3.2)], 'Erde', segs=16, welle=(0.05, 5))
        for i in range(6):
            a = rnd.uniform(0, 2 * PI)
            t.kugel((x + math.cos(a) * rnd.uniform(4, 7), 0.2, zz + math.sin(a) * rnd.uniform(4, 7)), rnd.uniform(0.5, 0.9), 'Erde',
                    segs=6, ringe=4, skala=(1, 0.5, 1))


def wasserball(t, x, zz, r, rnd):
    """Wasserball mit sechs Farbsegmenten und weißen Polkappen, leicht gekippt."""
    farben = ['Kissen3', 'Weiss', 'Kissen2', 'Weiss', 'Buch2', 'Weiss']
    nl, nb = 18, 8
    kipp = Matrix.Rotation(0.5, 3, V((1, 0, 0.4)).normalized())
    def pkt(i, j):
        th = PI * i / nb
        ph = 2 * PI * j / nl
        q = V((math.sin(th) * math.cos(ph), -math.cos(th), math.sin(th) * math.sin(ph))) * r
        return V((x, r, zz)) + kipp @ q
    vs = [[t.bm.verts.new(pkt(i, j)) for j in range(nl)] for i in range(1, nb)]
    pole = [t.bm.verts.new(V((x, r, zz)) + kipp @ V((0, -r, 0))), t.bm.verts.new(V((x, r, zz)) + kipp @ V((0, r, 0)))]
    fs = []
    for i in range(nb - 2):
        for j in range(nl):
            j1 = (j + 1) % nl
            mt = 'Weiss' if i in (0, nb - 3) else farben[(j * 6) // nl]
            fs.append(t.face([vs[i][j], vs[i][j1], vs[i + 1][j1], vs[i + 1][j]], mt))
    for j in range(nl):
        j1 = (j + 1) % nl
        fs.append(t.face([pole[0], vs[0][j1], vs[0][j]], 'Weiss'))
        fs.append(t.face([pole[1], vs[-1][j], vs[-1][j1]], 'Weiss'))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)


def lavendel(t, x, zz, rnd):
    t.kugel((x, 0.0, zz), 3.2, 'Thymian', segs=8, ringe=4, skala=(1, 0.8, 1))
    for i in range(8):
        a = i * 2.39996 + rnd.uniform(-0.2, 0.2)
        rb = 1.6 * math.sqrt((i + 0.5) / 8)
        p0 = V((x + math.cos(a) * rb, 1.5, zz + math.sin(a) * rb))
        p1 = p0 + V((math.cos(a) * (1.5 + rb * 2), rnd.uniform(9, 13), math.sin(a) * (1.5 + rb * 2)))
        t.rohr([p0, p1], 0.12, 'Thymian', n=3, deckel=False)
        d = (p1 - p0).normalized()
        vs = t.kugel((0, 0, 0), 1, 'Lila', segs=5, ringe=3)
        rot = V((0, 1, 0)).rotation_difference(d).to_matrix()
        for v in vs:
            v.co = rot @ V((v.co.x * 0.55, v.co.y * 2.2, v.co.z * 0.55)) + p1 + d * 1.2


def topf(t, x, y, zz, r, h, erde=False):
    vs = t.dreh(x, zz, [(0, y), (r * 0.72, y), (r * 0.95, y + h * 0.82), (r, y + h * 0.84), (r, y + h), (r * 0.9, y + h),
                        (r * 0.86, y + h * 0.8), (r * 0.65, y + 0.6), (0, y + 0.6)], 'Terrakotta', segs=14)
    if erde:
        vs += t.dreh(x, zz, [(0, y + h * 0.7), (r * 0.82, y + h * 0.7), (0, y + h * 0.72)], 'Erde', segs=12)
    return vs


def giesskanne(t, x, zz, dreh):
    """Zinkgießkanne: ovaler Körper, Bügelgriff, langes Ausgussrohr mit Brause."""
    cs, sn = math.cos(dreh), math.sin(dreh)
    def p(u, y, w):
        return V((x + u * cs - w * sn, y, zz + u * sn + w * cs))
    vs = t.dreh(0, 0, [(0, 0), (4.4, 0), (4.6, 0.5), (4.6, 10.5), (4.3, 11.5), (3.0, 12.4), (0, 12.6)], 'Zink', segs=22,
                welle=None)
    for v in vs:
        v.co = p(v.co.x * 1.25, v.co.y, v.co.z)
    for y in (2.0, 9.0):
        vr = t.dreh(0, 0, [(4.6, y - 0.4), (4.85, y), (4.6, y + 0.4)], 'Zink', segs=22)
        for v in vr:
            v.co = p(v.co.x * 1.25, v.co.y, v.co.z)
    # Griff oben (Bügel) und hinten
    t.rohr([p(-4.0, 11.6, 0), p(-2.0, 16.0, 0), p(2.5, 16.0, 0), p(3.8, 12.2, 0)], 0.45, 'Zink', n=6)
    t.rohr([p(-5.6, 10.0, 0), p(-7.2, 8.0, 0), p(-7.0, 4.0, 0), p(-5.6, 2.6, 0)], 0.4, 'Zink', n=6)
    # Ausguss
    a, b = p(5.2, 2.5, 0), p(13.5, 12.5, 0)
    t.zylinder(a, b, 0.9, 'Zink', segs=8, r2=0.55)
    d = (b - a).normalized()
    t.zylinder(b - d * 0.5, b + d * 1.8, 0.7, 'Zink', segs=10, r2=1.7)
    t.dreh(0, 0, [(0, 0), (1.7, 0), (0, 0.1)], 'Zink', segs=10, achse=(b + d * 1.8, d))


def schneckenhaus(t, x, zz, dreh):
    pts, rs = [], []
    for i in range(22):
        a = dreh + i * 0.55
        r = 2.0 * math.exp(-i * 0.08)
        pts.append((x + math.cos(a) * r, 1.6 + (1 - math.exp(-i * 0.06)) * 1.0, zz + math.sin(a) * r * 0.85))
        rs.append(max(0.15, 1.6 * math.exp(-i * 0.087)))
    t.rohr(pts, rs, 'Schnecke', n=8)


def marienkaefer(t, p, dreh):
    p = V(p)
    d = V((math.cos(dreh), 0, math.sin(dreh)))
    vs = t.kugel((0, 0, 0), 1, 'Kaefer', segs=10, ringe=5)
    # (Punkte und Kopf klein und sparsam)
    for v in vs:
        q = v.co
        v.co = p + V((q.x * 0.55, max(q.y, -0.2) * 0.42, q.z * 0.55))
    t.kugel(p + d * 0.55 + V((0, 0.05, 0)), 0.28, 'Schwarz', segs=7, ringe=4)
    s = V((-d.z, 0, d.x))
    for u, w in ((0.15, 0.22), (0.15, -0.22), (-0.2, 0.25), (-0.2, -0.25), (-0.05, 0.0)):
        t.kugel(p + d * u + s * w + V((0, 0.38, 0)), 0.1, 'Schwarz', segs=4, ringe=2, skala=(1, 0.5, 1))


def hummel(t, p, dreh):
    p = V(p)
    d = V((math.cos(dreh), 0.15, math.sin(dreh))).normalized()
    for k, (u, r, mt) in enumerate(((-0.8, 0.75, 'HummelDunkel'), (-0.2, 0.85, 'Hummel'), (0.45, 0.8, 'HummelDunkel'), (0.95, 0.6, 'Hummel'),
                                    (1.5, 0.45, 'Weiss'))):
        t.kugel(p - d * u, r, mt, segs=8, ringe=4)
    t.kugel(p + d * 1.05, 0.55, 'HummelDunkel', segs=6, ringe=4)
    s = d.cross(V((0, 1, 0))).normalized()
    for sg in (-1, 1):
        blatt(t, p + V((0, 0.6, 0)) + d * 0.2, (s * sg + d * -0.5 + V((0, 0.5, 0))).normalized(), 2.0, 0.6, 'Fluegel', wolb=0.1, spitz=0.5)


def clog(t, x, zz, dreh):
    vs = t.kissen((0, 0, 0), (2.0, 1.3, 4.4), 'Clog', e=0.5, segs=14, ringe=8)
    cs, sn = math.cos(dreh), math.sin(dreh)
    for v in vs:
        q = v.co
        y = max(q.y, -1.0) + 1.0
        if q.z < -1.0 and q.y > 0.2:
            y = min(y, 1.6)
        v.co = V((x + q.x * cs - q.z * sn, y, zz + q.x * sn + q.z * cs))
    t.kissen((x - sn * 1.0, 1.95, zz + cs * 1.0), (1.6, 0.25, 2.4), 'Schwarz', e=0.6, segs=10, ringe=5)


# ================================================================== Licht, Himmel, Kameras
HIMMEL_KNOTEN = []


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
    kul = bpy.data.collections['kulisse']
    B, T = z.B, z.T
    # Himmel: oben klares Blau, zum Horizont warmes Pfirsich (später Nachmittag)
    w = bpy.data.worlds.new('Welt')
    sc.world = w
    w.use_nodes = True
    N, L = w.node_tree.nodes, w.node_tree.links
    bg = N['Background']
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(tc.outputs['Generated'], sep.inputs['Vector'])
    rp = N.new('ShaderNodeValToRGB')
    el = rp.color_ramp.elements
    el[0].position, el[0].color = 0.0, (*srgb('#ffd9a8'), 1)
    el[1].position, el[1].color = 0.55, (*srgb('#7fb0dc'), 1)
    e2 = el.new(0.12); e2.color = (*srgb('#f6dcc0'), 1)
    L.new(sep.outputs['Z'], rp.inputs['Fac'])
    L.new(rp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = float(os.environ.get('HIMMEL', '0.9'))
    lp = N.new('ShaderNodeLightPath')
    bg2 = N.new('ShaderNodeBackground')
    bg2.inputs['Color'].default_value = (*srgb('#2b2a33'), 1)
    mx = N.new('ShaderNodeMixShader')
    mxf = N.new('ShaderNodeMath'); mxf.operation = 'MULTIPLY'
    L.new(lp.outputs['Is Camera Ray'], mxf.inputs[0])
    mxf.inputs[1].default_value = 0.0
    L.new(mxf.outputs[0], mx.inputs[0])
    L.new(bg.outputs[0], mx.inputs[1])
    L.new(bg2.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N['World Output'].inputs['Surface'])
    HIMMEL_KNOTEN.append(mxf)
    # Sonne: tief im Westen (von links), etwas von Süden, warm
    sonne = bpy.data.lights.new('Sonne', 'SUN')
    sonne.energy = float(os.environ.get('SONNE', '6.0'))
    sonne.color = srgb('#ffb873')
    sonne.angle = math.radians(2.5)
    so = bpy.data.objects.new('Sonne', sonne)
    kul.objects.link(so)
    richtung = V((1.0, -0.62, -0.38)).normalized()   # Spiel: Licht läuft nach +x (Osten), nach unten, leicht nach Norden
    so.rotation_euler = bl(richtung).to_track_quat('-Z', 'Y').to_euler()
    # Umgebung: Wiese, Bäume und Nachbardächer hinter Hecke und Zaun (nur fürs Bild)
    kt = Teil('kulisse_draussen', sammlung='kulisse', kante=80)
    kt.quader(-900, B + 900, -SOCKEL - 0.5, -0.6, -900, T + 900, 'Wiese')
    rnd = random.Random(9)
    for i in range(34):
        a = rnd.uniform(0, 2 * PI)
        dist = rnd.uniform(150, 380)
        x = B / 2 + math.cos(a) * (B / 2 + dist)
        zz = T / 2 + math.sin(a) * (T / 2 + dist)
        if -60 < zz < 0 and -40 < x < B + 40:
            continue
        r = rnd.uniform(40, 75)
        y = rnd.uniform(90, 160)
        mt = 'Baumkrone' if dist < 260 else 'BaumkroneFern'
        kt.kugel((x, y, zz), r, mt, segs=14, ringe=8, skala=(1, 1.15, 1))
        kt.kugel((x + r * 0.5, y - r * 0.35, zz + r * 0.3), r * 0.7, mt, segs=12, ringe=7)
        kt.zylinder((x, -1, zz), (x, y - r * 0.6, zz), r * 0.12, 'Stamm', segs=8)
    for o in erzeuge_teile([kt], {'kulisse': kul}):
        o.visible_shadow = False
        KULISSE.append(o)
    cam = bpy.data.cameras.new('Kamera')
    co = bpy.data.objects.new('Kamera', cam)
    kul.objects.link(co)
    sc.camera = co
    return co


def sichtbar(objs, namen_aus):
    """Ausgeblendete Zaunseiten sind nur für die Kamera unsichtbar (Schatten bleiben). 'himmel' im Satz:
    dunkler Hintergrund wie beim Wohnzimmer-Überblick und keine Umgebung."""
    for n, o in objs.items():
        o.visible_camera = n not in namen_aus
        o.visible_glossy = n not in namen_aus
    dunkel = 'himmel' in namen_aus
    for o in KULISSE:
        o.hide_render = dunkel
    for k in HIMMEL_KNOTEN:
        k.inputs[1].default_value = 1.0 if dunkel else 0.0


def auto_ziel(z):
    gh = z.finde('gerätehaus') or z.finde('haus')
    if gh:
        return (gh['x'] - gh['b'] * 0.25, 32, gh['z'] + gh['t'] * 0.4)
    return (z.B * 0.8, 30, z.T * 0.2)


def auto_kamera(z):
    """Autoblick: 2 Einheiten über dem Rasen, schräg südwestlich vor dem Gerätehaus (die Sonne im Rücken), Blick auf
    Gerätehaus, Regentonne in der Spirale, Hauswand und Hochbeet. Die Linse steht auf freiem Rasen, die erste Bande in
    Blickrichtung liegt möglichst weit weg."""
    zx, _, zz_ = auto_ziel(z)
    pos, beste = None, 1e9
    for x in range(12, int(z.B) - 11, 3):
        for zz in range(12, int(z.T) - 11, 3):
            vx, vz = zx - x, zz_ - zz
            d = math.hypot(vx, vz)
            if not 110 < d < 190:
                continue
            w = math.degrees(math.atan2(-vz, -vx))     # Richtung vom Ziel zur Kamera (90 = Süden)
            if not 100 < w < 150:
                continue
            if not frei_boden(z, x, zz, 5.0, y1=60, rand=10):
                continue
            erste = d
            for k in range(3, int(d), 2):
                if not z.frei(x + vx * k / d, zz + vz * k / d, 0, 3 + k * 0.12, r=0.5):
                    erste = k
                    break
            wert = -min(erste, 90) + abs(d - 150) * 0.25 + abs(w - 122) * 0.3
            for k in range(15, int(d * 0.75), 3):     # nichts Hohes mitten im Bild
                qx, qz = x + vx * k / d, zz + vz * k / d
                if any(m['art'] != 'flach' and m['h'] > 10 and rr_abstand(qx, qz, m) < 7 for m in z.moebel):
                    wert += 30
                    break
            if wert < beste:
                beste, pos = wert, (x, 2.0, zz)
    return pos or (zx - 90, 2.0, zz_ + 120)


def ansichten(z, info):
    B, T = z.B, z.T
    out = {}
    out['ueberblick'] = dict(pos=(B * 1.08, 660, T * 1.85), ziel=(B * 0.53, 0, T * 0.55), linse=31,
                             aus={'wand_s', 'wand_o', 'himmel'}, belichtung=0.0)
    pos = z.auto_pos or auto_kamera(z)
    out['auto'] = dict(pos=pos, ziel=auto_ziel(z), linse=18, aus=set(), belichtung=0.0)
    # Detail: Hochbeet-Ecke mit Salat und Marienkäfer, sonst Vogeltränke
    if getattr(z, 'salat', None):
        hb = z.finde('hochbeet')
        x, zz, _ = z.salat[0]
        ziel = (x + 0.5, hb['h'] + 3.5, zz)
        pos = (x - 26, hb['h'] + 14, zz + 22)
        out['detail'] = dict(pos=pos, ziel=ziel, linse=50, aus=set(), dof=(None, 2.8), belichtung=0.0)
    return out
