# -*- coding: utf-8 -*-
"""
Fernlenker 3.0 – Garten. Wird von raum.py in dessen Namensraum ausgeführt (siehe main dort).

Der Garten hat keine Wände und keine Decke. Ersetzt werden daher:
    huelle        Rasen (mit Loch für den Teich, Grasbüschel nur wo frei), Erdkante als Diorama-Schnitt,
                  wand_n = Hauswand mit Terrassentür, Fenstern, Fensterläden, Blumenkasten, Lampe und Wasserhahn,
                  wand_w = Hecke, wand_s und wand_o = Staketenzaun (Sonnenblumen hinter dem Südzaun)
    kleinkram     Gießkanne, Gartenschlauch, Blumentöpfe, Gänseblümchen, Kiesel, Marienkäfer, Gartenclogs;
                  am Ende leben_und_deko (Abschnitt „Deko und Leben“ am Dateiende)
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
    'Hecke':       dict(f='#589a3c', r=0.85, s=0.5, mu='blattwerk', f2='#35702a'),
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
    if max(halb) < 2.3:       # kleine Kiesel brauchen nicht mehr
        segs, ringe = min(segs, 6), min(ringe, 3)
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
        R.klotz(t, 0, w, hb, lb / 2, h - 1.3, h, 'TeakHolz', r=0.6, fo=0.4, n=1, m=1)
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
    t.dreh(cx, cz, prof, 'Tonne', segs=20)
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
            t.kugel(q, rnd.uniform(1.4, 1.9), 'Blatt' if i % 2 else 'BlattHell', segs=6, ringe=3, skala=(1, 0.7, 1))
            if i % 2 == 0:
                for k in range(3):
                    qq = q + V((rnd.uniform(-0.8, 0.8), 2.0 + rnd.uniform(0, 1.2), rnd.uniform(-1, 1)))
                    t.kugel(qq, rnd.uniform(0.9, 1.2), 'Geranie', segs=6, ringe=3)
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
                   wolb=0.5 - 0.15 * k, kraus=0.12, phase=rnd.uniform(0, 6), stiel=0.3, ns=4, nq=4, rund=True)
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
               heben=0.1, haengen=0.25, wolb=0.3, kraus=0.06, phase=a, ns=4, nq=4, rund=True, stiel=0.15)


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
            stein(t, p, (3.8, 2.5, 2.8), rnd.choice(mats), rnd, dreh=-a + PI / 2, segs=7, ringe=3, e=0.55)
    t.dreh(cx, cz, [(0, h - 1.0), (r - 1.2, h - 1.0), (r - 1.5, h - 0.4), (0, h)], 'Erde', segs=14)
    # Rosmarin: aufrechte, schmale Zweigbüschel, mit ein paar blassblauen Blüten
    for k in range(13):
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
        if any(math.hypot(px - kx, pz - kz) < 8 for kx, kz, _ in z.kraeuter) or im_plan(z, px, pz, 4):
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
        z.kram.append((px, pz, 4.5))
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
        stein(t, (px, hh - 0.05, pz), (gr, hh + 0.05, gr * 0.6), rnd.choice(['Kiesel', 'Kiesel2', 'Kiesel3']), rnd,
              dreh=tang, segs=7, ringe=4, e=0.7)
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
        if len(blaetter) >= 20:
            break
    z.seeblaetter = blaetter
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
    kies_merken(z)
    z.auto_pos = auto_kamera(z)
    garten_plan(z)      # erst die großen Szenen verteilen, dann Gras säen
    # Grasbüschel: sparsam, vor allem an Rändern, Möbelfüßen und am Teich, nie auf Fahrbahnen
    rnd = random.Random(77)
    kand = []
    for k in range(60):
        kand.append((rnd.uniform(2, B - 2), rnd.uniform(8, T - 2), 3.0))
    for k in range(95):       # an Hecke und Zäunen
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
        for k in range(18):
            a = rnd.uniform(0, 2 * PI)
            dist = rnd.uniform(0.6, 4.5)
            hb, ht = m['b'] / 2 + dist, m['t'] / 2 + dist
            c = max(abs(math.cos(a)) / hb, abs(math.sin(a)) / ht)
            kand.append((m['x'] + math.cos(a) / c, m['z'] + math.sin(a) / c, 3.8))
    gesetzt = []
    for x, zz, hoch in kand:
        if not (0.5 < x < B - 0.5 and z.traufstreifen + 1 < zz < T - 0.5):
            continue
        if not z.frei(x, zz, 0, hoch + 1, r=1.6) or auf_moebel(z, x, zz, 0.8) or im_plan(z, x, zz):
            continue
        if any(abs(x - gx) < 2.2 and abs(zz - gz) < 2.2 for gx, gz in gesetzt[-40:]):
            continue
        gras_bueschel(boden, x, zz, rnd, hoch=hoch * rnd.uniform(0.7, 1.0), n=5 if hoch > 3.5 else 4)
        gesetzt.append((x, zz))
    z.grasbueschel = len(gesetzt)
    waende = z.waende = {w: Teil('wand_' + w, kante=40) for w in ('n', 'w', 's', 'o')}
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
        t.kugel(q, rnd.uniform(1.8, 2.4), 'Blatt' if i % 2 else 'BlattHell', segs=6, ringe=3, skala=(1, 0.75, 1))
        if i % 2 == 0:
            for k in range(3):
                qq = q + V((rnd.uniform(-1, 1), 2.4 + rnd.uniform(0, 1.5), rnd.uniform(-1, 1.5)))
                t.kugel(qq, rnd.uniform(1.0, 1.4), 'Geranie', segs=6, ringe=3)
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
        for (dx, y, rx, ry) in ((2.0, hoch - 2.5, 7.0, 4.0),):
            rz = rnd.uniform(7, 11)
            vs = t.kugel((xc + dx, y, zz + rnd.uniform(-2, 2)), 1.0, 'HeckeHell' if rnd.random() < 0.35 else 'Hecke', segs=8, ringe=5)
            c = V((xc + dx, y, zz))
            for v in vs:
                q = v.co - c
                v.co = c + V((q.x * rx, q.y * ry, q.z * rz))
        zz += rnd.uniform(13, 17)
    # Ein paar Blätter, die aus der Hecke spitzen
    for k in range(80):
        zz = rnd.uniform(z0 + 5, z1 - 5)
        y = rnd.uniform(6, hoch - 4)
        p = V((xc + tief / 2 + 0.8, y, zz))
        a = rnd.uniform(-0.8, 0.8)
        blatt(t, p - V((1, 0, 0)), V((0.35, rnd.uniform(-1.0, 0.8), 1.5 * math.sin(a))), rnd.uniform(2.6, 4.2), 1.4,
              ('HeckeHell', 'Blatt', 'FicusHell')[k % 3], oben=(1, 0.25, 0), wolb=0.35)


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
        for i in range(52):
            a = i * 0.55
            rr = 7.5 - 0.0 * i
            pts.append((x + math.cos(a) * (rr - (i // 11.5) * 0.2), 0.75 + (i // 11.5) * 1.3 + 0.2 * math.sin(a), zz + math.sin(a) * (rr - (i // 11.5) * 0.2)))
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
        for k in range(48):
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
            if not frei_boden(z, x, zz, 1.2, y1=4, rand=3) or im_plan(z, x, zz):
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
    # Marienkäfer auf einem Salatblatt und auf der Vogeltränke
    if getattr(z, 'salat', None):
        x, zz, oben_ = z.salat[0]
        marienkaefer(t, (x + 0.6, oben_ - 0.15, zz + 0.4), 0.6)
    vt = z.finde('vogeltränke') or z.finde('vogeltraenke')
    if vt:
        r = min(vt['b'], vt['t']) / 2
        marienkaefer(t, (vt['x'] - r * 0.9, vt['h'] + 0.05, vt['z'] + 0.8), 2.0)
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
        ball = Teil('wasserball', ursprung=(p[0], 5.5, p[1]), leben=dict(art='nah', tut='dreh', achse=(0, 0, 1), winkel=360, radius=22, dauer=2.6))
        wasserball(ball, p[0], p[1], 5.5, rnd)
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
        if not frei_boden(z, x, zz, 6.0, y1=16, rand=3) or any(math.hypot(x - kx, zz - kz) < 4.5 + kr for kx, kz, kr in z.kram):
            continue
        if z.auto_pos and math.hypot(x - z.auto_pos[0], zz - z.auto_pos[2]) < 12:
            continue
        lavendel(t, x, zz, rnd)
        z.kram.append((x, zz, 5.5))
        gesetzt += 1
        if gesetzt >= 5:
            break
    leben_und_deko(z)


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
                        (r * 0.86, y + h * 0.8), (r * 0.65, y + 0.6), (0, y + 0.6)], 'Terrakotta', segs=12)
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


# =====================================================================================================================
# DEKO UND LEBEN
# Aufbau: 1. Materialien  2. Platzsuche  3. Bau-Helfer  4. Pflanzen  5. Tiere  6. Dinge  7. Szenen  8. leben_und_deko
# Kein Platz ist fest eingetragen: gesucht wird immer vom Wunschort aus der nächste freie Fleck (such_platz, such_oben).
# =====================================================================================================================
MAT.update({
    'Mohn':        dict(f='#e8392b', r=0.6, s=0.4, d=True),
    'MohnHell':    dict(f='#f5683f', r=0.6, s=0.4, d=True),
    'Kornblume':   dict(f='#4a6fe0', r=0.6, d=True),
    'Violett':     dict(f='#8a4fc4', r=0.6, d=True),
    'VioletHell':  dict(f='#c79be8', r=0.6, d=True),
    'Fingerhut':   dict(f='#d9599a', r=0.55, d=True),
    'FingerhutHell': dict(f='#f3b7d0', r=0.55, d=True),
    'Hortensie':   dict(f='#7fa6ee', r=0.7, d=True),
    'HortensieRosa': dict(f='#ee93bd', r=0.7, d=True),
    'HortensieWeiss': dict(f='#eef3e2', r=0.7, d=True),
    'Rose':        dict(f='#ee6a86', r=0.6, s=0.4, d=True),
    'RoseHell':    dict(f='#fbb9c2', r=0.6, s=0.4, d=True),
    'Efeu':        dict(f='#2f6b33', r=0.4, k=0.3, d=True),
    'EfeuHell':    dict(f='#58993f', r=0.4, k=0.3, d=True),
    'Funkie':      dict(f='#3d8060', r=0.5, k=0.2, d=True),
    'FunkieRand':  dict(f='#cfe08f', r=0.5, k=0.2, d=True),
    'BlattAder':   dict(f='#9ccc62', r=0.5, d=True),
    'BlattTief':   dict(f='#2f7434', r=0.5, k=0.2, d=True),
    'Farn':        dict(f='#5da33a', r=0.6, d=True),
    'FarnTief':    dict(f='#3f8432', r=0.6, d=True),
    'Moos':        dict(f='#86a83c', r=1.0, s=1.0),
    'Kuerbis':     dict(f='#ee7a1c', r=0.45, k=0.3),
    'KuerbisHell': dict(f='#f5a83c', r=0.45, k=0.3),
    'Tomate':      dict(f='#e2331f', r=0.2, k=0.8),
    'TomateReif':  dict(f='#f08a2a', r=0.2, k=0.8),
    'TomateGruen': dict(f='#9cc24a', r=0.25, k=0.7),
    'Pilzrot':     dict(f='#d9342a', r=0.35, k=0.5),
    'Pilzbraun':   dict(f='#a8693c', r=0.6, k=0.2),
    'Pilzstiel':   dict(f='#f5ead2', r=0.8),
    'Borke':       dict(f='#7d5b3f', r=0.95, mu='bretter', f2='#563b28'),
    'Schnittholz': dict(f='#e0b67c', r=0.7),
    'Jahresring':  dict(f='#b98650', r=0.75),
    'Herbst1':     dict(f='#d98a2b', r=0.75, d=True),
    'Herbst2':     dict(f='#b9552a', r=0.75, d=True),
    'Herbst3':     dict(f='#e6bb4a', r=0.75, d=True),
    'Igel':        dict(f='#7a5a40', r=0.95),
    'IgelSpitze':  dict(f='#c9a77c', r=0.95),
    'Federblau':   dict(f='#4f93cf', r=0.8, s=0.5, d=True),
    'Federgelb':   dict(f='#f5d25a', r=0.8, s=0.5, d=True),
    'Federrot':    dict(f='#e27343', r=0.8, s=0.5, d=True),
    'Federbraun':  dict(f='#8a6a4c', r=0.8, s=0.5, d=True),
    'Katze':       dict(f='#a39c96', r=0.95, s=1.0),
    'KatzeTief':   dict(f='#5d5654', r=0.95, s=1.0),
    'Frosch':      dict(f='#7cc142', r=0.3, k=0.6),
    'FroschHell':  dict(f='#d8e89a', r=0.35, k=0.5),
    'Koi':         dict(f='#f58a35', r=0.25, k=0.7, d=True),
    'KoiHell':     dict(f='#fdf0e0', r=0.25, k=0.7, d=True),
    'Libelle':     dict(f='#2fb5c4', r=0.2, k=0.8),
    'FluegelHell': dict(f='#d8f1f6', r=0.15, k=0.5, d=True),
    'FalterGelb':  dict(f='#ffd94a', r=0.7, d=True),
    'FalterBlau':  dict(f='#59a8f0', r=0.7, d=True),
    'FalterOrange': dict(f='#f78b2f', r=0.7, d=True),
    'FalterWeiss': dict(f='#fffdf2', r=0.7, d=True),
    'FalterRand':  dict(f='#4a2f28', r=0.8, d=True),
    'Papierweiss': dict(f='#fbf8f0', r=0.7, d=True),
    'Papierrot':   dict(f='#e8574a', r=0.7, d=True),
    'Wasserring':  dict(f='#a9dcd8', r=0.1, k=1.0, d=True),
    'Wasserperle': dict(f='#e4f7ff', r=0.05, k=1.0),
    'Tuch1':       dict(f='#f4efe2', r=0.85, s=0.6, mu='streifen', f2='#6fa8c9', d=True),
    'Tuch2':       dict(f='#f6c94f', r=0.85, s=0.6, mu='stoff', d=True),
    'Tuch3':       dict(f='#e8695a', r=0.85, s=0.6, mu='karo', f2='#fbeede', d=True),
    'Tuch4':       dict(f='#7fbf9a', r=0.85, s=0.6, mu='stoff', d=True),
    'Tuch5':       dict(f='#f7f2e8', r=0.85, s=0.6, mu='stoff', d=True),
    'Picknick':    dict(f='#d8473c', r=0.9, s=0.8, mu='karo', f2='#fbf1e0', d=True),
    'Seil':        dict(f='#e8dcc0', r=0.8),
    'Wimpel1':     dict(f='#ef5b4c', r=0.7, d=True), 'Wimpel2': dict(f='#ffcf4a', r=0.7, d=True),
    'Wimpel3':     dict(f='#58b58f', r=0.7, d=True), 'Wimpel4': dict(f='#5b9be0', r=0.7, d=True),
    'Blech':       dict(f='#6b7a80', r=0.4, m=0.7),
    'Rost':        dict(f='#8c4f33', r=0.7, m=0.4),
    'Kupferdach':  dict(f='#5fa38e', r=0.5, m=0.3),
    'Zwergdach':   dict(f='#c9553a', r=0.7, k=0.1),
    'Zwergtuer':   dict(f='#3f8f86', r=0.5, k=0.3),
    'Kreide1':     dict(f='#ffb3c4', r=1.0), 'Kreide2': dict(f='#ffe48a', r=1.0), 'Kreide3': dict(f='#a9dcff', r=1.0),
    'Kreide4':     dict(f='#fffaf0', r=1.0),
    'Kastanie':    dict(f='#7a3b1d', r=0.2, k=0.8),
    'KastanieHell': dict(f='#d9b48a', r=0.6),
    'Eichel':      dict(f='#c2914f', r=0.35, k=0.4),
    'Murmel1':     dict(f='#46a6e8', r=0.05, k=1.0), 'Murmel2': dict(f='#f2623f', r=0.05, k=1.0),
    'Murmel3':     dict(f='#5cc06a', r=0.05, k=1.0),
    'Goldtaler':   dict(f='#f6c23a', r=0.28, k=0.6),
    'Kohle':       dict(f='#2a2422', r=1.0),
    # Leuchtendes
    'Birne':       dict(f='#fff0c0', r=0.4, e=('#ffd070', 3.6)),
    'BirneBunt':   dict(f='#ffc0a0', r=0.4, e=('#ff9a5c', 3.4)),
    'Solar':       dict(f='#ffe9b0', r=0.3, e=('#ffd77a', 2.2)),
    'Flamme':      dict(f='#ffd58a', r=0.8, e=('#ff9a2a', 1.5), d=True),
    'FlammeRot':   dict(f='#ff9a50', r=0.8, e=('#ff5a14', 1.5), d=True),
    'FlammeHell':  dict(f='#fff0b0', r=0.8, e=('#ffc84a', 1.9), d=True),
    'Glut':        dict(f='#ff7a30', r=0.9, e=('#ff4a12', 1.5)),
    'Stubenlicht': dict(f='#ffd48a', r=0.6, e=('#ffab45', 1.7), d=True),
    'Pilzlicht':   dict(f='#bdf6e0', r=0.5, e=('#58e6b8', 1.5)),
    'Skala':       dict(f='#ffe2a0', r=0.4, e=('#ffcb6b', 2.6)),
    'Edelstein':   dict(f='#8ff0ff', r=0.1, e=('#59d8ff', 2.2)),
})


# ------------------------------------------------------------------ 2. Platzsuche
def kies_merken(z):
    """Kiesbetten der Strecken (9 breit neben der Fahrbahn) gelten für z.frei als belegt."""
    for s in z.strecken:
        P, N = s['pk'], len(s['pk'])
        if not s.get('kies'):
            continue
        dist = [0.0]
        for i in range(N):
            dist.append(dist[-1] + math.hypot(P[(i + 1) % N][0] - P[i][0], P[(i + 1) % N][1] - P[i][1]))
        for i in range(N):
            for a, b, seite in s['kies']:
                if a <= dist[i] / dist[-1] <= b:
                    p0, p1 = P[i - 1], P[(i + 1) % N]
                    l = math.hypot(p1[0] - p0[0], p1[1] - p0[1]) or 1
                    q = seite * (s['breite'] / 2 + 5.7)
                    z.sp.append((P[i][0] - (p1[1] - p0[1]) / l * q, P[i][1] + (p1[0] - p0[0]) / l * q, P[i][2], 6.0))


def such_platz(z, x, zz, r, y1=6.0, rand=2.0, weit=70, merken=True, luecke=1.0, passt=None):
    """Nächster freier Kreis (Radius r, bis Höhe y1) auf dem Rasen um den Wunschort. None, wenn nichts frei ist."""
    for k in range(int((weit / 1.6) ** 2 * 0.8)):
        a, rr = k * 2.39996, 1.8 * math.sqrt(k)
        px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
        if not (rand + r * 0.6 < px < z.B - rand - r * 0.6 and z.traufstreifen + r * 0.8 < pz < z.T - rand - r * 0.6):
            continue
        if passt and not passt(px, pz):
            continue
        if any(math.hypot(px - kx, pz - kz) < r + kr + luecke - 1 for kx, kz, kr in z.kram):
            continue
        if z.auto_pos and math.hypot(px - z.auto_pos[0], pz - z.auto_pos[2]) < r + 9:
            continue
        if auf_moebel(z, px, pz, r * 0.9 + 0.5) or not z.frei(px, pz, 0, y1, r=r):
            continue
        if merken:
            z.kram.append((px, pz, r + 0.5))
        return px, pz
    return None


def such_oben(z, m, x, zz, r, hoch, rand=0.5):
    """Freier Kreis auf einem Möbel (Terrasse, Stuhl, Hochbeet), nichts anderes darauf im Weg."""
    h = m['h']
    belegt = z.__dict__.setdefault('kram_oben', [])
    for k in range(1600):
        a, rr = k * 2.39996, 1.2 * math.sqrt(k)
        px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
        if abs(px - m['x']) > m['b'] / 2 - r - rand or abs(pz - m['z']) > m['t'] / 2 - r - rand:
            continue
        if any(abs(kh - h) < 12 and math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr, kh in belegt):
            continue
        weg = False
        for o in z.moebel:       # Beine von Tisch und Stühlen, Kübel
            if o is m or o['h'] <= h + 0.5 or o['art'] == 'flach':
                continue
            if o['art'] == 'block' and rr_abstand(px, pz, o) < r:
                weg = True
            if o['art'] == 'tisch' and (h + hoch > o['h'] - 7 and rr_abstand(px, pz, o) < r):
                weg = True
            if o['art'] == 'tisch' and any(math.hypot(px - o['x'] - sx * (o['b'] / 2 - 3), pz - o['z'] - sz * (o['t'] / 2 - 3)) < r + 4
                                           for sx in (-1, 1) for sz in (-1, 1)):
                weg = True
            if o['id'].startswith('stuhl') and rr_abstand(px, pz, o) < r + 1 and h < o['h']:
                weg = True
        if weg or not z.frei(px, pz, h, h + hoch, r=r):
            continue
        belegt.append((px, pz, r + 0.4, h))
        return px, pz
    return None


def zur_strecke(z, x, zz, y=0.0):
    """Einheitsrichtung zur nächsten Fahrbahn auf ähnlicher Höhe und Abstand zu ihrer Mitte."""
    best = min(((math.hypot(px - x, pz - zz), px, pz) for px, pz, py, _ in z.sp if abs(py - y) < 10), default=(1, x, zz + 1))
    d = best[0] or 1
    return (best[1] - x) / d, (best[2] - zz) / d, best[0]


def blick(dx, dz):
    """Drehwinkel für Lokal, damit die Vorderseite (+z) nach (dx, dz) zeigt."""
    return math.atan2(-dx, dz)


# ------------------------------------------------------------------ 3. Bau-Helfer
class Lokal:
    """with Lokal(t, ort, dreh, gr): … baut um den Nullpunkt und schiebt danach alles an seinen Platz."""

    def __init__(self, t, ort, dreh=0.0, gr=1.0, kipp=None):
        self.t, self.ort, self.dreh, self.gr, self.kipp = t, V(ort), dreh, gr, kipp

    def __enter__(self):
        self.n = len(self.t.bm.verts)
        return self.t

    def __exit__(self, *_):
        cs, sn = math.cos(self.dreh), math.sin(self.dreh)
        rot = Matrix.Rotation(self.kipp[1], 3, V(self.kipp[0])) if self.kipp else None
        g = self.gr if isinstance(self.gr, tuple) else (self.gr,) * 3
        self.t.bm.verts.index_update()
        for v in self.t.bm.verts:
            if v.index < self.n:
                continue
            q = V((v.co.x * g[0], v.co.y * g[1], v.co.z * g[2]))
            if rot:
                q = rot @ q
            v.co = self.ort + V((q.x * cs - q.z * sn, q.y, q.x * sn + q.z * cs))
        return False


def lokal_punkt(ort, dreh, p, gr=1.0):
    cs, sn = math.cos(dreh), math.sin(dreh)
    return V((ort[0] + (p[0] * cs - p[2] * sn) * gr, ort[1] + p[1] * gr, ort[2] + (p[0] * sn + p[2] * cs) * gr))


def platte(t, umriss, z0, z1, mat, mat_vorn=None):
    """Ausgeschnittene Form in der x/y-Ebene, von z0 bis z1 dick (Tür, Wimpel, Hahn, Herz)."""
    a = [t.bm.verts.new(V((x, y, z0))) for x, y in umriss]
    b = [t.bm.verts.new(V((x, y, z1))) for x, y in umriss]
    fs = [t.face(a, mat), t.face(b, mat_vorn or mat)]
    n = len(umriss)
    for i in range(n):
        fs.append(t.face([a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]], mat))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)


def bogenform(hb, h, n=8, y0=0.0):
    """Umriss einer Rundbogentür: halbe Breite hb, Gesamthöhe h."""
    return [(-hb, y0), (hb, y0)] + [(hb * math.cos(PI * k / n), y0 + h - hb + hb * math.sin(PI * k / n)) for k in range(n + 1)]


def scheibe_flach(t, x, y, zz, r, mat, n=14, rx=1.0, dreh=0.0):
    cs, sn = math.cos(dreh), math.sin(dreh)
    pts = [(math.cos(2 * PI * k / n) * r * rx, math.sin(2 * PI * k / n) * r) for k in range(n)]
    return flaeche(t, [(x + a * cs - b * sn, y, zz + a * sn + b * cs) for a, b in pts], mat)


def ring_flach(t, x, y, zz, r0, r1, mat, n=20):
    A = [t.bm.verts.new(V((x + math.cos(2 * PI * k / n) * r0, y, zz + math.sin(2 * PI * k / n) * r0))) for k in range(n)]
    B_ = [t.bm.verts.new(V((x + math.cos(2 * PI * k / n) * r1, y, zz + math.sin(2 * PI * k / n) * r1))) for k in range(n)]
    for k in range(n):
        f = t.face([A[k], A[(k + 1) % n], B_[(k + 1) % n], B_[k]], mat)
        f.normal_update()
        if f.normal.y < 0:
            f.normal_flip()


def hang(a, b, durch, n=10):
    """Punkte einer durchhängenden Leine von a nach b."""
    a, b = V(a), V(b)
    return [a + (b - a) * (k / n) - V((0, durch * (1 - (2 * k / n - 1) ** 2), 0)) for k in range(n + 1)]


def flamme(t, x, y, zz, h, mat='Flamme', kern='FlammeHell', segs=8):
    t.dreh(x, zz, [(0, y), (h * 0.2, y + h * 0.12), (h * 0.26, y + h * 0.3), (h * 0.17, y + h * 0.6), (h * 0.05, y + h * 0.88), (0, y + h)],
           mat, segs=segs)
    if kern:
        t.dreh(x + h * 0.15, zz + h * 0.15, [(0, y + h * 0.02), (h * 0.13, y + h * 0.15), (h * 0.12, y + h * 0.3), (0, y + h * 0.62)], kern, segs=segs)


# ------------------------------------------------------------------ 4. Pflanzen
def zierblatt(t, basis, richtung, L, B_, mat, rand=None, ader=None, heben=0.25, haengen=0.35, wolb=0.35, rippen=0.0, ns=5, herz=0.35,
              oben=(0, 1, 0), welle=0.0):
    """Großes Blatt mit Mittelrippe, zweitem Grün am Rand und fühlbaren Rippen. 10 Vierecke je Reihe."""
    d = V(richtung).normalized()
    o = V(oben)
    s = d.cross(o)
    if s.length < 1e-3:
        s = d.cross(V((1, 0, 0)))
    s.normalize()
    n = s.cross(d).normalized()
    if n.dot(o) < 0:
        n = -n
    p0 = V(basis)
    quer = (-1.0, -0.76, -0.07, 0.07, 0.76, 1.0)
    farben = (rand or mat, mat, ader or mat, mat, rand or mat)
    reihen = []
    for i in range(ns + 1):
        u = i / ns
        c = p0 + d * L * u + n * L * (heben * u - haengen * u * u)
        w = B_ * max(0.02, math.sin(PI * (herz + (1 - herz) * u)) ** 0.8) * (1 if u < 1 else 0)
        ring = []
        for v in quer:
            q = c + s * v * w + n * (wolb * w * v * v + (rippen * w * math.cos(v * 9) if abs(v) < 0.9 else 0)
                                     + welle * w * abs(v) * math.sin(u * 12 + v * 3)) - d * (0.22 * L * herz * abs(v) * (1 - u))
            ring.append(t.bm.verts.new(q))
        reihen.append(ring)
    for A, C in zip(reihen, reihen[1:]):
        for j in range(5):
            t.face([A[j], A[j + 1], C[j + 1], C[j]], farben[j])


def stiel(t, a, b, r=0.12, mat='Stiel', bogen=0.0, n=3):
    a, b = V(a), V(b)
    m = (a + b) / 2 + V((bogen, 0, bogen * 0.6))
    t.rohr([a, m, b], [r, r * 0.85, r * 0.7], mat, n=n, deckel=False)


def mohn(t, x, y, zz, h, rnd):
    kopf = V((x + rnd.uniform(-1, 1), y + h, zz + rnd.uniform(-1, 1)))
    stiel(t, (x, y - 0.5, zz), kopf, 0.13, bogen=rnd.uniform(-0.5, 0.5))
    mt = 'Mohn' if rnd.random() < 0.7 else 'MohnHell'
    nrm = V((rnd.uniform(-0.35, 0.35), 1, rnd.uniform(-0.35, 0.35)))
    gr = rnd.uniform(0.85, 1.15)
    t.dreh(0, 0, [(0.15, -0.1), (1.15 * gr, 0.3), (1.75 * gr, 1.25)], mt, segs=8, welle=(0.13, 4), phase=rnd.uniform(0, 3), achse=(kopf, nrm))
    t.kugel(kopf + V((0, 0.35, 0)), 0.42, 'Schwarz', segs=6, ringe=3)
    for k in range(2):
        a = rnd.uniform(0, 6)
        blatt(t, (x, y + 0.2 + k * 0.5, zz), (math.cos(a), 0.9, math.sin(a)), h * 0.38, 0.5, 'BlattHell')
    return kopf


def margerite(t, x, y, zz, h, rnd, mat='Gaensebluemchen', r=1.7):
    kopf = V((x + rnd.uniform(-1, 1), y + h, zz + rnd.uniform(-1, 1)))
    stiel(t, (x, y - 0.5, zz), kopf, 0.12, bogen=rnd.uniform(-0.4, 0.4))
    nrm = V((rnd.uniform(-0.4, 0.4), 1, rnd.uniform(-0.4, 0.4)))
    stern(t, kopf, r, r * 0.55, 9, mat, normal=nrm, dreh=rnd.uniform(0, 1), wolb=-0.15)
    n = nrm.normalized()
    t.dreh(0, 0, [(r * 0.32, 0.0), (r * 0.22, 0.28), (0, 0.38)], 'Bluetengelb', segs=6, achse=(kopf, n))
    for k in range(2):
        a = rnd.uniform(0, 6)
        blatt(t, (x, y + h * (0.1 + 0.25 * k), zz), (math.cos(a), 0.7, math.sin(a)), 2.3, 0.4, 'Blatt')
    return kopf


def kornblume(t, x, y, zz, h, rnd):
    kopf = V((x + rnd.uniform(-1, 1), y + h, zz + rnd.uniform(-1, 1)))
    stiel(t, (x, y - 0.5, zz), kopf, 0.1)
    stern(t, kopf, 1.4, 0.6, 8, 'Kornblume', wolb=0.6, dreh=rnd.uniform(0, 1))
    stern(t, kopf + V((0, 0.12, 0)), 0.8, 0.35, 7, 'Violett', wolb=0.5)
    a = rnd.uniform(0, 6)
    blatt(t, (x, y + h * 0.3, zz), (math.cos(a), 1.1, math.sin(a)), 3.0, 0.25, 'Blatt')
    return kopf


def fingerhut(t, x, y, zz, h, rnd):
    top = V((x + rnd.uniform(-1, 1), y + h, zz + rnd.uniform(-1, 1)))
    a0 = V((x, y - 0.5, zz))
    t.rohr([a0, top], [0.28, 0.1], 'Stiel', n=4, deckel=False)
    d = top - a0
    mt = 'Fingerhut' if rnd.random() < 0.65 else 'FingerhutHell'
    n = 9
    for k in range(n):
        s = 0.4 + 0.57 * k / n
        a = k * 2.0 + rnd.uniform(-0.3, 0.3)
        gr = 1.4 - 0.95 * k / n
        p = a0 + d * s
        ri = V((math.cos(a), -0.55, math.sin(a)))
        t.dreh(0, 0, [(0, 0), (0.45 * gr, 0.5 * gr), (0.8 * gr, 1.7 * gr)], mt, segs=6, achse=(p, ri))
    for k in range(5):
        a = k * 1.26 + rnd.uniform(-0.2, 0.2)
        zierblatt(t, (x, y + 0.2, zz), (math.cos(a), 0.5, math.sin(a)), 4.6, 1.2, 'Blatt', ader='BlattAder', ns=2, herz=0.2, haengen=0.4)
    return top


def iris(t, x, y, zz, h, rnd):
    for k in range(6):
        a = rnd.uniform(0, 6.28)
        blatt(t, (x + math.cos(a) * 0.5, y, zz + math.sin(a) * 0.5), (math.cos(a) * 0.22, 1, math.sin(a) * 0.22), h * rnd.uniform(0.7, 1.0), 0.45,
              'Schilf' if k % 3 else 'BlattHell', oben=(math.cos(a), 0, math.sin(a)), wolb=0.2, spitz=0.4)
    kopf = V((x + 0.4, y + h * 1.05, zz))
    stiel(t, (x, y, zz), kopf, 0.15)
    for k in range(3):
        a = k * 2.094 + 0.4
        blatt2(t, kopf, (math.cos(a), 0.35, math.sin(a)), 2.4, 1.0, 'Violett', heben=0.2, haengen=0.8, ns=3, nq=2, rund=True)
        blatt2(t, kopf, (math.cos(a + 1.05) * 0.45, 1, math.sin(a + 1.05) * 0.45), 2.0, 0.8, 'VioletHell', heben=0.1, haengen=0.1, ns=3, nq=2,
               rund=True, oben=(-math.cos(a + 1.05), 0.2, -math.sin(a + 1.05)))
        t.kugel(kopf + V((math.cos(a) * 0.7, 0.4, math.sin(a) * 0.7)), 0.22, 'Bluetengelb', segs=5, ringe=3)
    return kopf


def hortensie(t, x, y, zz, r, rnd, farbe='Hortensie'):
    """Runder Busch: Kranz aus gerippten Blättern, darauf Blütenbälle aus vielen kleinen Sternen."""
    t.kugel((x, y + r * 0.45, zz), r * 0.72, 'BlattTief', segs=9, ringe=4, skala=(1, 0.8, 1))
    for k in range(10):
        a = k * 2.39996
        st = 0.15 + 0.75 * (k % 3) / 3
        d = V((math.cos(a), st, math.sin(a)))
        b = V((x, y + r * (0.2 + 0.25 * (k % 3)), zz)) + V((math.cos(a), 0, math.sin(a))) * r * 0.5
        zierblatt(t, b, d, r * 0.72, r * 0.3, 'Blatt' if k % 2 else 'BlattHell', ader='BlattAder', ns=2, haengen=0.5, rippen=0.06)
    baelle = []
    for k in range(5):
        a = k * 2.39996 * (0.65 if k else 1) + 0.5
        rr = r * (0.0 if k == 0 else 0.62)
        c = V((x + math.cos(a) * rr, y + r * (1.12 if k == 0 else 0.84 + 0.08 * (k % 2)), zz + math.sin(a) * rr))
        rb = r * rnd.uniform(0.3, 0.36)
        t.kugel(c, rb * 0.87, farbe, segs=8, ringe=4, skala=(1, 0.8, 1))
        for i in range(11):
            fy = 1 - 1.25 * (i + 0.5) / 11
            ph = i * 2.39996
            q = math.sqrt(max(0, 1 - fy * fy))
            n = V((math.cos(ph) * q, fy, math.sin(ph) * q))
            stern(t, c + V((n.x, n.y * 0.85, n.z)) * rb, rb * 0.46, rb * 0.27, 4, farbe if i % 5 else 'HortensieWeiss', normal=n, dreh=i, wolb=0.05)
        baelle.append(c + V((0, rb, 0)))
    return baelle


def funkie(t, x, y, zz, r, rnd):
    """Funkie (Hosta): breite, gerippte Blätter mit hellem Rand, lila Blütenrispe."""
    for lage, (n, st, f) in enumerate(((7, 0.35, 1.0), (4, 1.05, 0.8))):
        for k in range(n):
            a = 2 * PI * k / n + lage * 0.5 + rnd.uniform(-0.15, 0.15)
            d = V((math.cos(a), st, math.sin(a)))
            zierblatt(t, (x + math.cos(a) * 0.6, y + 0.4 + lage * 0.5, zz + math.sin(a) * 0.6), d, r * 1.1 * f, r * 0.42 * f, 'Funkie', 'FunkieRand', 'BlattAder',
                      heben=0.35, haengen=0.75, rippen=0.07, ns=3, herz=0.12)
    top = V((x + 0.6, y + r * 1.5, zz + 0.3))
    stiel(t, (x, y, zz), top, 0.14)
    for k in range(7):
        a = k * 2.2
        p = V((x, y, zz)) + (top - V((x, y, zz))) * (0.62 + 0.055 * k)
        t.dreh(0, 0, [(0, 0), (0.22, 0.3), (0.45, 1.1)], 'VioletHell', segs=5, achse=(p, V((math.cos(a), -0.3, math.sin(a)))))


def farn(t, x, y, zz, r, rnd, n=7, offen=1.0):
    """Farn: geschwungene Wedel mit paarweisen Fiedern, in der Mitte zwei eingerollte junge Triebe."""
    for k in range(n):
        a = 2 * PI * k / n + rnd.uniform(-0.2, 0.2)
        L = r * rnd.uniform(0.85, 1.1)
        aus = V((math.cos(a), 0, math.sin(a)))
        quer = V((-math.sin(a), 0, math.cos(a)))
        def p(u):
            return V((x, y, zz)) + aus * L * u * offen + V((0, L * (1.15 * u - 0.95 * u * u), 0))
        t.rohr([p(u) for u in (0, 0.35, 0.7, 1.0)], [0.16, 0.12, 0.08, 0.03], 'Farn', n=3, deckel=False)
        mt = 'Farn' if k % 2 else 'FarnTief'
        m = 8
        for i in range(m):
            u = 0.16 + 0.8 * i / (m - 1)
            c = p(u)
            lf = L * 0.27 * math.sin(PI * (0.22 + 0.76 * (i / (m - 1)))) + 0.25
            tang = (p(min(1, u + 0.05)) - c).normalized()
            for sg in (-1, 1):
                d = quer * sg + tang * 0.45 + V((0, -0.12, 0))
                s_ = tang * (lf * 0.24 + 0.16)
                vs = [t.bm.verts.new(q) for q in (c, c + d * lf * 0.4 - s_ - V((0, 0.05, 0)), c + d * lf - V((0, lf * 0.12, 0)), c + d * lf * 0.4 + s_ + V((0, 0.12, 0)))]
                t.face(vs, mt)
    for k in range(2):
        a = rnd.uniform(0, 6)
        pts, rs = [V((x + 0.3 * k, y, zz))], [0.2]
        c = V((x + math.cos(a) * 0.9, y + r * (0.62 + 0.15 * k), zz + math.sin(a) * 0.9))
        for i in range(10):
            w = -PI / 2 + i * 0.75
            q = 1.0 * (1 - i / 12)
            pts.append(c + V((math.cos(a) * math.cos(w) * q, math.sin(w) * q + 0.8, math.sin(a) * math.cos(w) * q)))
            rs.append(0.2)
        t.rohr(pts, rs, 'Moos', n=4, seite=(-math.sin(a), 0, math.cos(a)))


def rosenbluete(t, p, r, mat, normal=(0, 0, 1), dreh=0.0):
    """Gefüllte Rosenblüte aus drei Kränzen gewölbter Blätter."""
    n = V(normal).normalized()
    m2 = 'RoseHell' if mat == 'Rose' else 'Rose'
    t.dreh(0, 0, [(0.15 * r, 0), (0.68 * r, 0.1 * r), (r, 0.42 * r)], mat, segs=10, welle=(0.09, 5), phase=dreh, achse=(p, n))
    t.dreh(0, 0, [(0.5 * r, 0.12 * r), (0.62 * r, 0.62 * r)], mat, segs=8, welle=(0.1, 4), phase=dreh + 0.5, achse=(p, n))
    t.kugel(V(p) + n * r * 0.38, r * 0.34, m2, segs=6, ringe=3)


def efeublatt(t, p, normal, r, mat, dreh=0.0):
    """Fünflappiges Efeublatt mit heller Mittelrippe, 10 Dreiecke."""
    n = V(normal).normalized()
    ab = V((0, -1, 0)) - n * V((0, -1, 0)).dot(n)
    if ab.length < 0.1:
        ab = V((1, 0, 0))
    ab = Matrix.Rotation(dreh, 3, n) @ ab.normalized()
    q = n.cross(ab)
    form = ((0.15, 0.0), (0.0, 0.5), (0.35, 0.85), (0.62, 0.42), (1.15, 0.0), (0.62, -0.42), (0.35, -0.85), (0.0, -0.5))
    c = t.bm.verts.new(V(p) + n * r * 0.22 + ab * r * 0.4)
    vs = [t.bm.verts.new(V(p) + ab * a * r + q * b * r + n * (0.05 * r - 0.12 * r * abs(b))) for a, b in form]
    for i in range(8):
        f = t.face([c, vs[i], vs[(i + 1) % 8]], mat)
        f.normal_update()
        if f.normal.dot(n) < 0:
            f.normal_flip()


def ranke(t, pts, r=0.35, mat='Stiel', n=4):
    t.rohr(pts, [r * (1 - 0.6 * i / (len(pts) - 1)) for i in range(len(pts))], mat, n=n, deckel=False)


def tomatenstaude(t, x, y, zz, h, rnd):
    """Tomate am Stab: gefiedertes Laub, Rispen mit reifen und grünen Früchten."""
    t.zylinder((x, y - 0.5, zz), (x, y + h + 3, zz), 0.35, 'Schnittholz', segs=6)
    pts = [V((x + 0.7 * math.cos(k * 1.3), y + h * k / 6, zz + 0.7 * math.sin(k * 1.3))) for k in range(7)]
    ranke(t, pts, 0.32, n=5)
    for k in range(8):
        a = k * 2.2
        p = pts[1 + k * 5 // 8]
        aus = V((math.cos(a), 0.15, math.sin(a)))
        L = 6.0 - 0.3 * k
        for i in range(3):
            u = 0.35 + 0.3 * i
            c = p + aus * L * u - V((0, L * 0.25 * u * u, 0))
            for sg in (-1, 1) if i < 2 else (0,):
                d = aus + V((-math.sin(a), 0, math.cos(a))) * sg * 1.3
                blatt2(t, c, d, 3.0, 1.2, 'Blatt' if k % 2 else 'BlattHell', haengen=0.45, ns=3, nq=2, phase=k)
        stiel(t, p, p + aus * L * 0.95 - V((0, L * 0.22, 0)), 0.1)
    for k in range(3):
        a = k * 1.9 + 0.8
        c = V((x + math.cos(a) * 2.6, y + h * (0.24 + 0.22 * k), zz + math.sin(a) * 2.6))
        for i in range(3):
            q = c + V((math.cos(i * 2.1) * 0.9, -i * 0.9, math.sin(i * 2.1) * 0.9))
            mt = ('Tomate', 'Tomate', 'TomateReif', 'TomateGruen')[min(3, max(0, k + (i > 1) - (k == 0)))]
            t.kugel(q, 1.05, mt, segs=8, ringe=4, skala=(1, 0.88, 1))
            stern(t, q + V((0, 0.92, 0)), 0.75, 0.2, 5, 'BlattTief', wolb=0.12)


def kuerbis(t, x, y, zz, r, rnd, mat='Kuerbis'):
    prof = [(0, 0.12), (0.5, 0.0), (0.9, 0.25), (1.0, 0.62), (0.85, 1.02), (0.45, 1.24), (0.12, 1.14), (0, 1.12)]
    t.dreh(x, zz, [(a * r, y + b * r) for a, b in prof], mat, segs=32, welle=(0.09, 8))
    t.rohr([(x, y + r * 1.1, zz), (x + r * 0.05, y + r * 1.4, zz), (x + r * 0.28, y + r * 1.62, zz)], [r * 0.14, r * 0.1, r * 0.12], 'Stiel', n=6)


def pilz(t, x, y, zz, h, r, mat='Pilzrot', punkte=True, neig=(0, 0)):
    k = V((x + neig[0], y + h, zz + neig[1]))
    t.rohr([(x, y - 0.3, zz), (x + neig[0] * 0.4, y + h * 0.5, zz + neig[1] * 0.4), k], [r * 0.36, r * 0.26, r * 0.24], 'Pilzstiel', n=7, deckel=False)
    t.dreh(k.x, k.z, [(0, k.y - 0.05 * r), (r, k.y + 0.05 * r)], 'Pilzstiel', segs=12)
    t.dreh(k.x, k.z, [(r, k.y + 0.05 * r), (r * 0.9, k.y + 0.4 * r), (r * 0.55, k.y + 0.68 * r), (0, k.y + 0.8 * r)], mat, segs=12)
    if punkte:
        for i in range(6):
            a = i * 2.39996
            q = 0.15 + 0.62 * math.sqrt(i / 6)
            t.kugel((k.x + math.cos(a) * r * q, k.y + r * (0.8 - 0.55 * q * q), k.z + math.sin(a) * r * q), r * 0.13, 'Weiss', segs=6, ringe=2,
                    skala=(1, 0.5, 1))


def blumengruppe(t, x, zz, r, rnd, sorten, n, z=None, erde=True, y=0.0, hoch=1.0):
    """Lockeres Blumenbüschel mit Erdhäufchen und Gras. Merkt sich die Blüten für Schmetterlinge und Hummeln."""
    if erde:
        t.dreh(x, zz, [(r * 1.05, y - 0.1), (r * 0.8, y + 0.3), (0, y + 0.45)], 'Erde', segs=12, welle=(0.08, 3))
    for k in range(n):
        a = k * 2.39996 + rnd.uniform(-0.3, 0.3)
        rr = r * 0.85 * math.sqrt((k + 0.4) / n)
        px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
        art = sorten[k % len(sorten)]
        if art == 'mohn':
            q = mohn(t, px, y, pz, rnd.uniform(6, 9.5) * hoch, rnd)
        elif art == 'margerite':
            q = margerite(t, px, y, pz, rnd.uniform(4.5, 7.5) * hoch, rnd)
        elif art == 'rosa':
            q = margerite(t, px, y, pz, rnd.uniform(5, 8) * hoch, rnd, mat='FingerhutHell', r=1.9)
        elif art == 'gelb':
            q = margerite(t, px, y, pz, rnd.uniform(4, 7) * hoch, rnd, mat='Sonnenblume', r=1.6)
        elif art == 'korn':
            q = kornblume(t, px, y, pz, rnd.uniform(5.5, 8.5) * hoch, rnd)
        elif art == 'finger':
            q = fingerhut(t, px, y, pz, rnd.uniform(14, 19) * hoch, rnd)
        else:
            gras_bueschel(t, px, pz, rnd, hoch=4.0 * hoch, y0=y, n=5)
            continue
        if z is not None:
            z.blueten.append(tuple(q))
    gras_bueschel(t, x + r * 0.7, zz - r * 0.4, rnd, hoch=3.4, y0=y, n=5)


def wiegen(rnd, w=1.6, nah=7.0, radius=17):
    """Pflanzen wiegen sich leicht im Wind und rascheln, wenn ein Auto vorbeifährt."""
    a = rnd.uniform(0, PI)
    ax = (round(math.cos(a), 2), 0, round(math.sin(a), 2))
    return [dict(art='pendel', achse=ax, winkel=w, periode=round(rnd.uniform(2.8, 4.4), 2), phase=round(rnd.random(), 2)),
            dict(art='nah', tut='wackel', achse=ax, winkel=nah, radius=radius, dauer=1.8, takt=2.6)]


# ------------------------------------------------------------------ 5. Tiere (klein, schlicht, ohne Gesicht)
def flugbahn(z, ziele, rad=2.2, hub=5.0, ruhe=0.9):
    """Bahn von Blüte zu Blüte; wo Fahrbahnen, Banden oder Möbel im Weg sind, steigt sie darüber."""
    pts = []
    n = len(ziele)
    for i in range(n):
        a, b = V(ziele[i]), V(ziele[(i + 1) % n])
        pts.append([a + V((0, ruhe, 0)), True])
        quer = V((-(b - a).z, 0, (b - a).x))
        quer = quer.normalized() if quer.length > 0.1 else V((1, 0, 0))
        m = max(2, min(5, int((b - a).length / 11)))
        for k in range(1, m + 1):
            u = k / (m + 1)
            pts.append([a + (b - a) * u + V((0, ruhe + hub * math.sin(PI * u) + 1.2 * math.sin(k * 2.4 + i), 0)) + quer * 2.6 * math.sin(k * 1.9 + i * 1.3), False])
    def schlecht(q):
        if not z.frei(q.x, q.z, q.y - rad - 1.5, q.y + rad + 1.0, r=rad + 0.8):
            return True
        return any(m['art'] != 'flach' and rr_abstand(q.x, q.z, m) < rad and q.y - rad < m['h'] + 2 for m in z.moebel)
    for _ in range(26):
        rauf = set()
        for i in range(len(pts)):
            j = (i + 1) % len(pts)
            for k in range(9):
                if schlecht(pts[i][0] + (pts[j][0] - pts[i][0]) * (k / 9)):
                    rauf |= {i, j}
                    break
        if not rauf:
            break
        for i in rauf:
            pts[i][0].y += 2.5
    return [[round(c, 2) for c in p] for p, _ in pts]


def schmetterling(z, name, bahn, mat, tempo, takt=0.36, gr=1.25):
    p = V(bahn[0])
    t = Teil(name, ursprung=p, leben=[dict(art='bahn', punkte=bahn, tempo=tempo), dict(art='schweb', hub=0.5, periode=0.9)])
    with Lokal(t, p, 0, gr):
        t.dreh(0, 0, [(0, -1.1), (0.16, -0.8), (0.2, 0), (0.28, 0.5), (0.2, 0.85), (0.24, 1.05), (0, 1.3)], 'FalterRand', segs=6,
               achse=((0, 0, 0), (1, 0, 0)))
        for sg in (-1, 1):
            t.rohr([(1.2, 0.1, 0.08 * sg), (1.7, 0.45, 0.3 * sg), (2.0, 0.5, 0.45 * sg)], [0.05, 0.04, 0.07], 'FalterRand', n=3)
    for sg, ph in ((1, 0.0), (-1, 0.5)):
        f = Teil(name + ('_r' if sg > 0 else '_l'), ursprung=p, eltern=name,
                 leben=[dict(art='pendel', achse=(1, 0, 0), winkel=48, periode=takt, phase=ph)])
        with Lokal(f, p, 0, gr):
            def y(zz):
                return abs(zz) * 0.5
            for umriss, c, mt in ((((0.5, 0.1), (1.7, 1.5), (1.5, 2.6), (0.5, 2.75), (-0.25, 1.9), (-0.1, 0.1)), (0.6, 1.45), mat),
                                  (((0.0, 0.1), (-0.15, 1.75), (-0.9, 2.05), (-1.6, 1.5), (-1.5, 0.7), (-0.5, 0.1)), (-0.7, 1.0), mat)):
                aus = [f.bm.verts.new(V((a, y(b), b * sg))) for a, b in umriss]
                inn = [f.bm.verts.new(V((c[0] + (a - c[0]) * 0.72, y(c[1] + (b - c[1]) * 0.72) + 0.02, (c[1] + (b - c[1]) * 0.72) * sg))) for a, b in umriss]
                m = len(umriss)
                for i in range(m):
                    f.face([aus[i], aus[(i + 1) % m], inn[(i + 1) % m], inn[i]], 'FalterRand' if 0 < i < m - 1 else mt)
                f.face(inn, mt)
            flaeche(f, [(0.95 + 0.28 * math.cos(k * 1.05), y(1.9) + 0.1, sg * (1.85 + 0.28 * math.sin(k * 1.05))) for k in range(6)], 'FalterWeiss')


def hummel_teil(z, name, bahn, tempo):
    p = V(bahn[0])
    t = Teil(name, ursprung=p, leben=[dict(art='bahn', punkte=bahn, tempo=tempo), dict(art='schweb', hub=0.35, periode=0.55)])
    with Lokal(t, p, 0, 0.95):
        for u, r, mt in ((-1.05, 0.55, 'Weiss'), (-0.65, 0.82, 'HummelDunkel'), (-0.15, 0.95, 'Hummel'), (0.4, 0.88, 'HummelDunkel'), (0.85, 0.72, 'Hummel')):
            t.kugel((u, 0, 0), r, mt, segs=9, ringe=5)
        t.kugel((1.45, -0.1, 0), 0.5, 'HummelDunkel', segs=7, ringe=4)
        for sg in (-1, 1):
            blatt2(t, (0.35, 0.75, 0.25 * sg), (-0.35, 0.45, sg), 2.1, 0.62, 'FluegelHell', ns=3, nq=2, rund=True, wolb=0.15)
            blatt2(t, (-0.1, 0.7, 0.25 * sg), (-0.9, 0.4, sg), 1.5, 0.45, 'FluegelHell', ns=3, nq=2, rund=True, wolb=0.15)
            t.rohr([(1.7, 0.1, 0.15 * sg), (2.1, 0.35, 0.3 * sg)], 0.05, 'HummelDunkel', n=3)


def libelle(z, bahn):
    p = V(bahn[0])
    t = Teil('libelle', ursprung=p, leben=[dict(art='bahn', punkte=bahn, tempo=15), dict(art='schweb', hub=0.7, periode=1.3)])
    with Lokal(t, p):
        t.dreh(0, 0, [(0, -4.4), (0.16, -4.2), (0.12, -2.6), (0.17, -0.6), (0.4, -0.2), (0.44, 0.6), (0.2, 0.95), (0.38, 1.15), (0.34, 1.5), (0, 1.65)],
               'Libelle', segs=7, achse=((0, 0, 0), (1, 0, 0)), mats=['Kornblume', 'Libelle', 'Kornblume', 'Libelle', 'Libelle', 'Libelle', 'Libelle', 'BlattTief', 'BlattTief'])
    f = Teil('libelle_fluegel', ursprung=p, eltern='libelle', leben=dict(art='pendel', achse=(1, 0, 0), winkel=9, periode=0.11))
    with Lokal(f, p):
        for sg in (-1, 1):
            for x0, vor in ((0.45, 0.18), (-0.05, -0.3)):
                blatt2(f, (x0, 0.4, 0.15 * sg), (vor, 0.06, sg), 4.1, 0.55, 'FluegelHell', ns=4, nq=2, rund=True, wolb=0.1, haengen=0.05, heben=0.05, stiel=0.3)
                t2 = V((x0 + vor * 3.7, 0.66, 3.7 * sg))
                f.klotz(t2.x, t2.z, 0.12, 0.3, t2.y - 0.05, t2.y + 0.12, 'FalterRand', n=0)


def vogel(t, ort, dreh, ruecken, bauch, gr=1.0, picken=False):
    """Kleiner Gartenvogel, schaut nach +x. Ohne Augen, nur Form und Gefieder."""
    with Lokal(t, ort, dreh, gr, kipp=((0, 0, 1), -0.55) if picken else None):
        t.kugel((0, 2.6, 0), 1.0, ruecken, segs=10, ringe=6, skala=(2.5, 1.8, 1.7))
        t.kugel((0.75, 2.25, 0), 1.0, bauch, segs=10, ringe=6, skala=(1.95, 1.55, 1.5))
        t.kugel((2.1, 4.1, 0), 1.35, ruecken, segs=10, ringe=6)
        t.dreh(0, 0, [(0.36, 0), (0.22, 0.6), (0, 1.15)], 'Orange', segs=6, achse=((3.25, 4.0, 0), (1, -0.1, 0)))
        for sg in (-1, 1):
            blatt2(t, (1.2, 3.2, 1.45 * sg), (-1, -0.18, 0.12 * sg), 4.0, 1.15, ruecken, oben=(0, 0.3, sg), ns=4, nq=3, rund=False, heben=0.12, haengen=0.2, wolb=-0.25)
            t.rohr([(0.3, 1.2, 0.55 * sg), (0.4, 0, 0.6 * sg), (1.0, 0.02, 0.7 * sg)], 0.09, 'Orange', n=3)
        for w in (-0.35, 0, 0.35):
            blatt(t, (-2.1, 2.8, w * 0.7), (-1, 0.22, w), 3.4, 0.5, ruecken, wolb=0.1, spitz=0.75)


def vogel_teil(name, ort, dreh, ruecken, bauch, weg, radius=26, hub=9.0, gr=1.0, picken=False):
    t = Teil(name, ursprung=ort, leben=[dict(art='pendel', achse=(round(math.sin(-dreh), 2), 0, round(math.cos(dreh), 2)), winkel=9 if picken else 4,
                                             periode=1.3 if picken else 2.3),
                                        dict(art='nah', tut='flieh', hub=hub, weg=list(weg), radius=radius, hoehe=60, dauer=3.4)])
    vogel(t, ort, dreh, ruecken, bauch, gr, picken)


def schnecke(t, ort, dreh, haus, gr=1.0):
    with Lokal(t, ort, dreh, gr):
        t.rohr([(-2.9, 0.12, 0), (-1.8, 0.35, 0), (0, 0.55, 0), (1.5, 0.55, 0), (2.3, 1.1, 0), (2.7, 1.8, 0)], [0.1, 0.45, 0.75, 0.7, 0.52, 0.36], 'Kissen4' if False else 'KastanieHell', n=8)
        for sg in (-1, 1):
            t.rohr([(2.65, 1.9, 0.12 * sg), (3.0, 2.7, 0.35 * sg)], [0.08, 0.05], 'KastanieHell', n=4)
            t.kugel((3.02, 2.75, 0.36 * sg), 0.11, 'KastanieHell', segs=5, ringe=3)
        pts, rs = [], []
        for i in range(24):
            a = -0.9 - i * 0.55
            r = 1.75 * math.exp(-i * 0.085)
            pts.append((-0.35 + math.cos(a) * r, 2.35 + math.sin(a) * r, 0.02 * i))
            rs.append(max(0.1, 1.15 * math.exp(-i * 0.09)))
        t.rohr(pts, rs, haus, n=8, seite=(0, 0, 1))


def ameise(t, x, zz, rnd, last=None, gr=1.0):
    with Lokal(t, (x, 0.12, zz), 0, gr):
        for u, r in ((-0.5, 0.26), (0.0, 0.17), (0.38, 0.2)):
            t.kugel((u, 0.3, 0), r, 'Kohle', segs=6, ringe=4, skala=(1.25, 1, 1))
        for sg in (-1, 1):
            for u in (-0.2, 0.02, 0.24):
                t.rohr([(u * 0.6, 0.3, 0.1 * sg), (u * 1.5, 0.42, 0.42 * sg), (u * 2.0, 0.0, 0.62 * sg)], 0.035, 'Kohle', n=3, deckel=False)
        if last:
            blatt2(t, (-0.7, 0.75, 0), (1, 0.5, 0.1), 1.7, 0.7, last, oben=(0, 0.4, 1), ns=3, nq=2, rund=True)


def frosch(t, ort, dreh, gr=1.0):
    with Lokal(t, ort, dreh, gr):
        t.kugel((0, 1.05, 0), 1.0, 'Frosch', segs=12, ringe=7, skala=(1.75, 1.0, 1.35))
        t.kugel((1.15, 1.35, 0), 1.0, 'Frosch', segs=12, ringe=7, skala=(1.1, 0.75, 1.15))
        t.kugel((1.0, 0.85, 0), 1.0, 'FroschHell', segs=10, ringe=6, skala=(1.15, 0.6, 1.0))
        for sg in (-1, 1):
            t.kugel((1.2, 2.0, 0.62 * sg), 0.36, 'Frosch', segs=8, ringe=5)
            t.kugel((-0.9, 0.7, 1.25 * sg), 1.0, 'Frosch', segs=8, ringe=5, skala=(1.1, 0.62, 0.45))
            t.rohr([(-1.4, 0.35, 1.5 * sg), (-0.3, 0.12, 1.9 * sg), (0.4, 0.08, 2.1 * sg)], [0.3, 0.2, 0.28], 'Frosch', n=6)
            t.rohr([(1.0, 0.9, 0.9 * sg), (1.3, 0.35, 1.3 * sg), (1.8, 0.08, 1.4 * sg)], [0.3, 0.2, 0.26], 'Frosch', n=6)


def koi(name, bahn, tempo, flecken):
    p = V(bahn[0])
    t = Teil(name, ursprung=p, leben=dict(art='bahn', punkte=bahn, tempo=tempo))
    with Lokal(t, p):
        n = 10
        def breit(u):
            return 0.62 * math.sin(PI * (0.06 + 0.9 * u)) ** 0.7
        l, r, m = [], [], []
        for i in range(n + 1):
            u = i / n
            x = 2.1 - 4.0 * u
            l.append(t.bm.verts.new(V((x, 0.0, -breit(u))))); r.append(t.bm.verts.new(V((x, 0.0, breit(u))))); m.append(t.bm.verts.new(V((x, 0.05, 0))))
        for i in range(n):
            mt = 'Koi' if i in flecken else 'KoiHell'
            for a, b in ((l, m), (m, r)):
                f = t.face([a[i], a[i + 1], b[i + 1], b[i]], mt)
                f.normal_update()
                if f.normal.y < 0:
                    f.normal_flip()
        for sg in (-1, 1):
            flaeche(t, [(-1.7, 0.03, 0), (-3.1, 0.03, 0.85 * sg), (-2.6, 0.03, 0.12 * sg)], 'Koi')
            flaeche(t, [(0.9, 0.01, 0.5 * sg), (0.3, 0.01, 1.25 * sg), (0.1, 0.01, 0.55 * sg)], 'KoiHell')


def katze(z, ort, dreh):
    """Eingerollte, schlafende Katze: Rücken im Bogen, Kopf auf den Pfoten, Schwanz darum gelegt. Atmet ruhig."""
    t = Teil('katze', ursprung=ort, leben=dict(art='puls', von=0.985, bis=1.02, periode=3.6))
    with Lokal(t, ort, dreh):
        pts = [(math.cos(a) * 4.0, 2.7 + 0.5 * math.sin(a * 0.5), math.sin(a) * 3.6) for a in [-0.4 + k * 0.42 for k in range(11)]]
        rs = [2.0, 2.6, 3.0, 3.15, 3.15, 3.15, 3.2, 3.3, 3.2, 2.7, 1.6]
        vs = t.rohr(pts, rs, 'Katze', n=12)
        for v in vs:
            v.co.y = max(v.co.y, 0.05)
        for k in range(2, 9):         # Tigerstreifen über dem Rücken
            c, r0 = V(pts[k]), rs[k]
            aus = V((c.x, 0, c.z)).normalized()
            bg = [c + (aus * math.cos(w) + V((0, 1, 0)) * math.sin(w)) * (r0 + 0.02) for w in (0.1, 0.6, 1.1, 1.6)]
            t.rohr(bg, [0.12, 0.3, 0.3, 0.1], 'KatzeTief', n=4)
        k0 = V((5.0, 3.4, -1.2))
        t.kugel(k0, 2.2, 'Katze', segs=14, ringe=9, skala=(1.0, 0.86, 1.05))
        t.kugel(k0 + V((-1.1, -0.7, -0.6)), 1.0, 'KoiHell', segs=10, ringe=6, skala=(1, 0.7, 1))
        for sg in (-1, 1):
            o = k0 + V((0.4, 1.4, 1.15 * sg))
            t.dreh(0, 0, [(0.78, 0), (0.42, 0.9), (0, 1.55)], 'KatzeTief', segs=6, achse=(o, (0.15, 1, 0.3 * sg)))
        sw = [(math.cos(a) * (5.9 - 0.12 * k), 1.0, math.sin(a) * (5.5 - 0.12 * k)) for k, a in enumerate([3.5 + i * 0.3 for i in range(11)])]
        t.rohr(sw, [0.95] * 9 + [0.85, 0.5], 'Katze', n=7)
        t.rohr(sw[-3:], [0.97, 0.9, 0.55], 'KoiHell', n=7)


def igel(t, ort, dreh, rnd):
    with Lokal(t, ort, dreh):
        t.kugel((0, 2.2, 0), 1.0, 'Igel', segs=12, ringe=7, skala=(4.2, 2.9, 3.4))
        for k in range(95):
            fy = 1 - 1.15 * (k + 0.5) / 95
            a = k * 2.39996
            q = math.sqrt(max(0, 1 - fy * fy))
            n = V((math.cos(a) * q, fy, math.sin(a) * q))
            p = V((n.x * 4.1, 2.2 + n.y * 2.8, n.z * 3.3))
            t.dreh(0, 0, [(0.24, 0), (0, 1.25)], 'IgelSpitze' if k % 3 else 'Igel', segs=3, achse=(p, n + V((-0.5, 0.1, 0))))


# ------------------------------------------------------------------ 6. Dinge
def laterne(z, name, t, ort, dreh=0.0, gr=1.0, mat='Schwarz'):
    """Windlicht aus Metall mit Kerze; die Flamme ist ein eigenes, flackerndes Teil."""
    with Lokal(t, ort, dreh, gr):
        t.klotz(0, 0, 2.7, 2.7, 0, 0.7, mat, r=0.4, fo=0.2, n=2)
        for sx in (-1, 1):
            for sz in (-1, 1):
                t.klotz(sx * 2.25, sz * 2.25, 0.25, 0.25, 0.6, 7.6, mat, n=0)
        for y in (3.2, 7.4):
            for sx, sz, hb, ht in ((0, 1, 2.2, 0.14), (0, -1, 2.2, 0.14), (1, 0, 0.14, 2.2), (-1, 0, 0.14, 2.2)):
                t.klotz(sx * 2.25, sz * 2.25, hb, ht, y - 0.14, y + 0.14, mat, n=0)
        ringe = [[V((sx * r, y, sz * r)) for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))] for r, y in ((3.1, 7.5), (3.1, 7.9), (1.1, 9.9), (1.0, 10.4))]
        t.loft(ringe, mat)
        t.rohr([(math.cos(a) * 1.5, 10.6 + math.sin(a) * 1.7, 0) for a in [PI * k / 8 for k in range(9)]], 0.17, mat, n=5, seite=(0, 0, 1))
        t.dreh(0, 0, [(1.25, 0.7), (1.25, 3.6), (1.0, 3.75), (0, 3.6)], 'Weiss', segs=12)
    o = lokal_punkt(ort, dreh, (0, 3.6, 0), gr)
    f = Teil(name, ursprung=o, leben=[dict(art='licht', wie='flacker', von=0.55, bis=1.0), dict(art='schein', wie='flacker', farbe='#ffb457', groesse=17 * gr, staerke=0.42),
                                      dict(art='pendel', achse=(1, 0, 0.4), winkel=5, periode=0.9)])
    flamme(f, o.x, o.y, o.z, 2.5 * gr)


def solarleuchte(z, name, t, x, zz, h=9.0, y0=0.0):
    t.zylinder((x, y0 - 0.5, zz), (x, y0 + h, zz), 0.28, 'Zink', segs=6)
    t.dreh(x, zz, [(0, y0 + h - 0.1), (0.85, y0 + h + 0.1), (0.95, y0 + h + 0.4), (0.6, y0 + h + 0.5)], 'Kupferdach', segs=10)
    t.dreh(x, zz, [(0.5, y0 + h + 2.2), (1.3, y0 + h + 2.2), (0.95, y0 + h + 2.75), (0.2, y0 + h + 3.0), (0, y0 + h + 3.3)], 'Kupferdach', segs=10)
    o = (x, y0 + h + 0.5, zz)
    k = Teil(name, ursprung=o, leben=[dict(art='nah', tut='leucht', von=0.28, bis=1.0, radius=24, dauer=2.6), dict(art='schein', farbe='#ffe2a0', groesse=9, staerke=0.3)])
    k.dreh(x, zz, [(0, o[1]), (0.6, o[1]), (1.02, o[1] + 0.5), (1.02, o[1] + 1.1), (0.7, o[1] + 1.75), (0, o[1] + 1.8)], 'Solar', segs=10)


def windrad(z, name, t, x, zz, h, dx, dz, farben, r=3.6, y0=0.0, tempo=2.6):
    t.zylinder((x, y0 - 0.5, zz), (x, y0 + h + 0.6, zz), 0.24, 'Schnittholz', segs=6)
    o = V((x + dx * 0.8, y0 + h, zz + dz * 0.8))
    ro = Teil(name, ursprung=o, leben=dict(art='dreh', achse=(round(dx, 3), 0, round(dz, 3)), tempo=tempo))
    with Lokal(ro, o, blick(dx, dz)):
        n = 6
        for k in range(n):
            a = 2 * PI * k / n
            def p(w, rr, vor):
                return V((math.cos(a + w) * rr, math.sin(a + w) * rr, vor))
            mt, m2 = farben[k % len(farben)], farben[(k + 1) % len(farben)]
            vs = [ro.bm.verts.new(q) for q in (p(0, 0.2, 0.1), p(0, r * 0.55, 0.05), p(0, r, 0.1), p(0.5, r * 0.98, 0.55), p(0.75, r * 0.62, 1.1), p(0.6, r * 0.22, 0.75))]
            ro.face([vs[0], vs[1], vs[4], vs[5]], mt)
            ro.face([vs[1], vs[2], vs[3], vs[4]], m2)
        ro.dreh(0, 0, [(0.55, 0.3), (0.5, 1.0), (0, 1.25)], 'Gold', segs=10, achse=((0, 0, 0), (0, 0, 1)))


def wimpel(t, pts, farben, gr=1.0, seite=None):
    """Wimpelkette entlang einer Leine: Dreiecke mit leichtem Schwung."""
    t.rohr(pts, 0.14, 'Seil', n=4, deckel=False)
    k = 0
    for a, b in zip(pts, pts[1:]):
        a, b = V(a), V(b)
        L = (b - a).length
        n = max(1, int(L / (3.6 * gr)))
        for i in range(n):
            u0, u1 = (i + 0.12) / n, (i + 0.88) / n
            p, q = a + (b - a) * u0, a + (b - a) * u1
            quer = V((-(b - a).z, 0, (b - a).x)).normalized() * (0.5 * math.sin(k * 1.7)) * gr
            m = (p + q) / 2 - V((0, 2.0 * gr, 0)) + quer * 0.7
            s = (p + q) / 2 - V((0, 4.4 * gr, 0)) + quer * 1.6
            vs = [t.bm.verts.new(w) for w in (p, q, m + (q - p) * 0.28, s, m - (q - p) * 0.28)]
            t.face([vs[0], vs[1], vs[2], vs[4]], farben[k % len(farben)])
            t.face([vs[4], vs[2], vs[3]], farben[k % len(farben)])
            k += 1


def tuch(t, a, b, h, mat, falten=3, tief=0.9, saum=None, nx=12, ny=6, breite=lambda v: 1.0, phase=0.0):
    """Hängendes Tuch zwischen a und b (Oberkante), Falten werden nach unten weiter. breite(v) formt den Umriss."""
    a, b = V(a), V(b)
    quer = V((-(b - a).z, 0, (b - a).x)).normalized()
    rei = []
    for j in range(ny + 1):
        v = j / ny
        r = []
        for i in range(nx + 1):
            u = i / nx
            m = (u - 0.5) * breite(v) + 0.5
            durch = 0.5 * math.sin(PI * ((u * 2) % 1)) * (1 - v)
            r.append(t.bm.verts.new(a + (b - a) * m - V((0, h * v + durch, 0)) + quer * tief * (0.25 + 0.75 * v) * math.sin(u * falten * 2 * PI + phase + v)))
        rei.append(r)
    for j in range(ny):
        for i in range(nx):
            t.face([rei[j][i], rei[j][i + 1], rei[j + 1][i + 1], rei[j + 1][i]], saum if saum and j == ny - 1 else mat)


def klammer(t, p, mat='Schnittholz'):
    t.klotz(p.x, p.z, 0.32, 0.55, p.y - 1.3, p.y + 0.9, mat, r=0.1, n=1)


def boot(t, ort, dreh):
    """Gefaltetes Papierboot, 14 cm lang."""
    with Lokal(t, ort, dreh):
        for sg in (-1, 1):
            bug, heck = V((3.7, 2.1, 0)), V((-3.7, 2.1, 0))
            k0, k1 = V((2.0, 0, 0)), V((-2.0, 0, 0))
            m0, m1 = V((1.3, 1.5, 1.6 * sg)), V((-1.3, 1.5, 1.6 * sg))
            q0, q1 = V((1.1, 0, 0.75 * sg)), V((-1.1, 0, 0.75 * sg))
            vs = {k: t.bm.verts.new(v) for k, v in dict(bug=bug, heck=heck, k0=k0, k1=k1, m0=m0, m1=m1, q0=q0, q1=q1).items()}
            for f in (('bug', 'm0', 'q0', 'k0'), ('m0', 'm1', 'q1', 'q0'), ('m1', 'heck', 'k1', 'q1')):
                t.face([vs[k] for k in f], 'Papierweiss')
            flaeche(t, [k0, q0, q1, k1], 'Papierweiss')
            s = [t.bm.verts.new(V(p)) for p in ((2.0, 0.9, 0.3 * sg), (-2.0, 0.9, 0.3 * sg), (0, 4.4, 0.06 * sg))]
            t.face(s, 'Papierweiss')
        t.rohr([(0, 4.2, 0), (0, 5.8, 0)], 0.07, 'Schnittholz', n=4)
        flaeche(t, [(0, 5.8, 0), (0, 4.8, 0), (1.5, 5.3, 0.2)], 'Papierrot', oben=(0, 0, 1))


def pusteblume(t, x, zz, h, rnd):
    top = V((x + rnd.uniform(-0.6, 0.6), h, zz))
    stiel(t, (x, -0.3, zz), top, 0.13)
    t.kugel(top, 0.28, 'Pilzstiel', segs=6, ringe=4)
    for k in range(26):
        fy = 1 - 2 * (k + 0.5) / 26
        a = k * 2.39996
        q = math.sqrt(1 - fy * fy)
        n = V((math.cos(a) * q, fy, math.sin(a) * q))
        stern(t, top + n * 1.35, 0.5, 0.12, 4, 'FalterWeiss', normal=n, dreh=k)


def korb_picknick(t, x, y, zz, dreh):
    with Lokal(t, (x, y, zz), dreh):
        t.klotz(0, 0, 6.2, 4.2, 0, 5.2, 'Weide', r=1.2, fo=0.3, fu=0.4, n=3)
        t.klotz(0, 0, 6.6, 4.6, 5.0, 5.8, 'Weide', r=1.4, fo=0.35, n=3)
        t.klotz(0, 0, 0.3, 4.7, 5.5, 6.1, 'Schnittholz', r=0.1, n=1)
        t.rohr([(math.cos(PI * k / 10) * 5.6, 5.2 + math.sin(PI * k / 10) * 5.4, 0) for k in range(11)], 0.42, 'Weide', n=6, seite=(0, 0, 1))
        tuch(t, (1.5, 6.1, 4.75), (5.6, 6.1, 4.75), 3.4, 'Tuch3', falten=1.5, tief=0.25, nx=8, ny=3)


def eichelmann(t, x, y, zz, dreh, rnd, arme=True):
    """Zuschauer aus Kastanie, Eichel und Streichhölzern, ohne Gesicht. Etwa 7 cm hoch."""
    with Lokal(t, (x, y, zz), dreh, rnd.uniform(0.85, 1.1)):
        for sg in (-1, 1):
            t.rohr([(0.35 * sg, 1.3, 0), (0.55 * sg, 0, 0.1)], 0.12, 'Schnittholz', n=3, deckel=False)
        t.kugel((0, 1.9, 0), 0.95, 'Kastanie', segs=9, ringe=4, skala=(1, 0.95, 0.9))
        t.kugel((0, 1.75, 0.62), 0.5, 'KastanieHell', segs=6, ringe=3, skala=(1, 0.8, 0.5))
        t.dreh(0, 0, [(0.2, 2.7), (0.56, 3.2), (0.52, 3.7)], 'Eichel', segs=8)
        t.dreh(0, 0, [(0.66, 3.65), (0.45, 4.15), (0, 4.3)], 'Kastanie', segs=8)
        t.rohr([(0, 4.25, 0), (0.12, 4.65, 0)], 0.08, 'Kastanie', n=3)
        if arme:
            for sg in (-1, 1):
                t.rohr([(0.8 * sg, 2.1, 0), (1.5 * sg, 3.2 + rnd.uniform(-0.5, 0.4), 0.2)], 0.11, 'Schnittholz', n=3)


def zielfahne(t, x, y, zz, dreh, h=6.0, farben=None):
    """Kleine Flagge am Zahnstocher, kariert oder einfarbig."""
    with Lokal(t, (x, y, zz), dreh):
        t.zylinder((0, -0.4, 0), (0, h, 0), 0.12, 'Schnittholz', segs=5)
        nx, ny = 4, 3
        def p(i, j):
            return V((0.1 + 3.4 * i / nx, h - 0.2 - 2.1 * j / ny, 0.3 * math.sin(i * 1.5) * i / nx))
        for i in range(nx):
            for j in range(ny):
                mt = farben[0] if farben else ('Papierweiss' if (i + j) % 2 else 'FalterRand')
                t.face([t.bm.verts.new(q) for q in (p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1))], mt)


def buchskugel(t, x, zz, r, rnd):
    """Geschnittene Buchskugel aus vielen kleinen Blättern auf dunklem Kern."""
    t.kugel((x, r * 0.92, zz), r * 0.94, 'Hecke', segs=14, ringe=9)
    n = 100
    for k in range(n):
        fy = 1 - 1.75 * (k + 0.5) / n
        a = k * 2.39996
        q = math.sqrt(max(0, 1 - fy * fy))
        nn = V((math.cos(a) * q, fy, math.sin(a) * q))
        if fy > 0.86:       # oben sitzt das Nest
            continue
        d = nn + V((rnd.uniform(-0.8, 0.8), rnd.uniform(-0.3, 0.8), rnd.uniform(-0.8, 0.8)))
        blatt(t, V((x, r * 0.92, zz)) + nn * r * 0.84, d, r * 0.31, r * 0.105, ('Blatt', 'BlattHell', 'FicusHell')[k % 3], oben=nn, wolb=0.3)


def nest(t, x, y, zz, rnd, r=2.6):
    for lage in range(4):
        rr = r * (0.72 + 0.1 * lage)
        for k in range(2):
            pts = [(x + math.cos(a) * (rr + rnd.uniform(-0.2, 0.2)), y + lage * 0.5 + rnd.uniform(-0.15, 0.2), zz + math.sin(a) * (rr + rnd.uniform(-0.2, 0.2)))
                   for a in [k * 3.1 + i * 0.75 for i in range(10)]]
            t.rohr(pts, 0.24, ('Halm', 'Borke', 'Schnittholz')[(lage + k) % 3], n=4)
    t.dreh(x, zz, [(r * 0.75, y + 1.0), (r * 0.5, y + 0.4), (0, y + 0.25)], 'Halm', segs=12)
    for k in range(3):
        a = k * 2.09 + 0.4
        t.kugel((x + math.cos(a) * 0.72, y + 1.15, zz + math.sin(a) * 0.72), 0.62, 'Kissen4' if k else 'Wasserring', segs=9, ringe=6, skala=(0.95, 1.2, 0.95))


def spinnennetz(t, mitte, u, w, r):
    m, u, w = V(mitte), V(u), V(w)
    sp = 9
    enden = [m + (u * math.cos(2 * PI * k / sp) + w * math.sin(2 * PI * k / sp)) * r for k in range(sp)]
    for e in enden:
        t.rohr([m, e], 0.035, 'FalterWeiss', n=3, deckel=False)
    for j in range(1, 6):
        ring = [m + (e - m) * (j / 6 + 0.02 * math.sin(i * 3)) for i, e in enumerate(enden)]
        t.rohr(ring + [ring[0]], 0.03, 'FalterWeiss', n=3, deckel=False)
        for i in range(0, sp, 2):
            t.kugel(ring[(i + j) % sp], 0.12, 'Wasserperle', segs=4, ringe=2)


# ------------------------------------------------------------------ 7. Szenen
def garten_plan(z):
    """Große Plätze vergeben, bevor Gras wächst: so stehen keine Halme durch Decke, Baumstumpf und Co."""
    te, vt, hb = z.finde('^teich'), z.finde('vogeltr'), z.finde('hochbeet')
    z.plan, z.blueten = {}, []
    def will(name, x, zz, r, y1, **kw):
        p = such_platz(z, x, zz, r, y1, **kw)
        if p:
            z.plan[name] = (p[0], p[1], r)
        return p
    # Platz vor dem Mauseloch im Haussockel frei halten (der Wasserhahn sitzt 16 neben der Terrasse, siehe hauswand)
    terr, gh = z.finde('terrasse'), z.finde('gerätehaus')
    z.maus_x = next((q for q in [terr['x'] + terr['b'] / 2 + 24 + k for k in range(40)]
                     if z.frei(q, 5, 0, 8, r=3) and q < gh['x'] - gh['b'] / 2 - 8), None)
    if z.maus_x:
        z.kram.append((z.maus_x, 13, 9))
    p1 = will('pfosten1', te['x'] - te['b'] / 2 - 32, te['z'] - te['t'] / 2 - 53, 2.5, 95)
    if p1:
        will('pfosten2', p1[0] + 128, p1[1] + 5, 2.5, 95)
    will('stumpf', te['x'] + te['b'] * 0.3, te['z'] - te['t'] / 2 - 35, 13, 30)
    will('decke', te['x'] - te['b'] * 0.2, te['z'] - te['t'] / 2 - 38, 19, 14)
    will('ameisen', te['x'] - te['b'] / 2 - 18, te['z'] - te['t'] / 2 - 28, 5, 4)
    will('sprenger', vt['x'] - 3, vt['z'] - 28, 14, 13)
    will('baustelle', vt['x'] + 14, vt['z'] + 56, 14, 16)
    will('buchs', vt['x'] - 12, vt['z'] + 28, 7.5, 18)
    will('feuer', hb['x'] - 74, hb['z'] - 14, 11, 26)
    will('schnecken', te['x'] - 4, te['z'] + te['t'] / 2 + 25, 8.5, 9)
    will('pilze', te['x'] - 62, te['z'] + te['t'] / 2 + 23, 7.5, 9)
    will('tribuene', te['x'] + 48, te['z'] + te['t'] / 2 + 25, 7.5, 9)
    will('kuerbis', z.B - 12, z.T - 14, 9.5, 12)
    will('igel', 9, te['z'] - 16, 7.5, 10)
    will('schatz', hb['x'] - 45, z.T - 22, 5, 8)


def im_plan(z, x, zz, luft=0.8):
    return any(math.hypot(x - px, zz - pz) < r + luft for px, pz, r in getattr(z, 'plan', {}).values())


def szene_zwergenhaus(z):
    """Wohnung im Baumstumpf: Tür, runde Fenster mit warmem Licht, Kamin mit Rauch, Bänkchen, Briefkasten, Kieselweg."""
    if 'stumpf' not in z.plan:
        return
    x, zz, _ = z.plan['stumpf']
    rnd = random.Random(61)
    dx, dz, _ = zur_strecke(z, x, zz)
    dr = blick(dx, dz)
    t = Teil('zwergenhaus', ursprung=(x, 0, zz), kante=50)
    H, R = 17.0, 8.6
    with Lokal(t, (x, 0, zz), dr):
        t.dreh(0, 0, [(R * 1.32, -0.3), (R * 1.14, 1.4), (R * 1.03, 4.5), (R * 0.98, 10), (R * 1.0, H - 0.6), (R * 0.96, H)], 'Borke', segs=27, welle=(0.035, 9))
        t.dreh(0, 0, [(0, H - 0.05), (R * 0.97, H - 0.02)], 'Schnittholz', segs=27, welle=(0.035, 9))
        for r0 in (1.2, 2.7, 4.3, 5.8, 7.2):
            ring_flach(t, 0, H + 0.03, 0, r0, r0 + 0.28, 'Jahresring', n=16)
        for k in range(6):       # Wurzeln
            a = 0.55 + k * 1.0
            if abs(math.sin(a / 2 - PI / 4)) < 0.2:
                continue
            c, s = math.cos(a), math.sin(a)
            t.rohr([(c * R * 0.9, 3.4, s * R * 0.9), (c * R * 1.2, 1.3, s * R * 1.2), (c * R * 1.48, 0.1, s * R * 1.48)], [2.0, 1.5, 0.45], 'Borke', n=7)
        for k in range(8):       # Moos auf Wurzeln und Rand
            a = rnd.uniform(PI * 0.9, PI * 2.1)
            y, q = ((H - 0.1), R * 0.9) if k % 2 else (rnd.uniform(1, 5), R * 1.02)
            t.kugel((math.cos(a) * q, y, math.sin(a) * q), rnd.uniform(1.0, 1.9), 'Moos', segs=8, ringe=4, skala=(1, 0.42, 1))
        f = R * 1.0
        # Tür mit Rahmen, Bohlen, Knauf, Stufe und Vordach
        platte(t, bogenform(2.9, 7.6, 10), f - 1.5, f + 0.55, 'Schnittholz')
        platte(t, bogenform(2.25, 6.9, 10), f - 1.0, f + 0.8, 'Zwergtuer')
        for u in (-1.1, 0, 1.1):
            t.klotz(u, f + 0.8, 0.06, 0.08, 0.5, 6.0, 'BlattTief', n=0)
        t.kugel((1.5, 3.1, f + 1.05), 0.32, 'Messing', segs=8, ringe=5)
        t.klotz(0, f + 2.0, 3.2, 1.5, 0, 0.6, 'Naturstein', r=0.7, fo=0.25, n=2)
        for sg in (-1, 1):
            n0 = len(t.bm.verts)
            with Lokal(t, (0, 9.6, f + 0.9), 0, 1.0, kipp=((0, 0, 1), -0.62 * sg)):
                t.klotz(1.9 * sg, 0, 2.2, 1.9, -0.25, 0.3, 'Zwergdach', r=0.4, fo=0.2, n=2)
        # Fensterrahmen
        for a, y in ((0.72, 8.0), (-0.72, 8.0), (0.0, 13.2)):
            with Lokal(t, (math.sin(a) * f * 0.99, y, math.cos(a) * f * 0.99), -a):
                t.dreh(0, 0, [(1.75, -0.6), (2.15, 0.35), (1.75, 0.6), (1.5, 0.3)], 'Schnittholz', segs=16, achse=((0, 0, 0), (0, 0, 1)))
                t.klotz(0, 0.42, 1.5, 0.12, -0.13, 0.13, 'Schnittholz', n=0)
                t.klotz(0, 0.42, 0.13, 0.12, -1.5, 1.5, 'Schnittholz', n=0)
                if a:            # Blumenkästchen
                    t.klotz(0, 1.0, 1.7, 0.6, -2.9, -2.0, 'Zwergtuer', r=0.2, n=1)
                    for i in range(5):
                        t.kugel((-1.3 + i * 0.65, -1.75, 1.0), 0.42, ('Geranie', 'Bluetengelb', 'Oleander')[i % 3], segs=6, ringe=4)
        # Ofenrohr
        t.rohr([(-3.2, H - 0.2, -2.6), (-3.2, H + 3.6, -2.6)], 0.8, 'Kupferdach', n=10)
        t.dreh(-3.2, -2.6, [(1.5, H + 4.2), (0, H + 5.3)], 'Kupferdach', segs=10)
        t.rohr([(-3.2, H + 3.6, -2.6), (-3.2, H + 4.4, -2.6)], 0.25, 'Blech', n=4)
        # Dachgärtchen: Pilztisch mit Hockern, Leiter an der Seite
        pilz(t, 2.8, H, 1.0, 2.0, 1.5, 'Pilzrot')
        for a in (0.4, 2.4, 4.4):
            pilz(t, 2.8 + math.cos(a) * 2.7, H, 1.0 + math.sin(a) * 2.7, 0.9, 0.75, 'Pilzbraun', punkte=False)
        for sg in (-1, 1):
            t.rohr([(R * 1.32, 0, 3.4 + 0.9 * sg), (R * 0.98, H + 1.6, 1.6 + 0.9 * sg)], 0.2, 'Schnittholz', n=5)
        for k in range(9):
            u = (k + 0.7) / 9.8
            t.rohr([(R * (1.32 - 0.34 * u), (H + 1.6) * u, 3.4 - 1.8 * u - 0.9), (R * (1.32 - 0.34 * u), (H + 1.6) * u, 3.4 - 1.8 * u + 0.9)], 0.15, 'Schnittholz', n=4)
        # Vorgarten: Bank, Briefkasten, Kiesel
        with Lokal(t, (-6.0, 0, f + 1.4), 0.35):
            t.klotz(0, 0, 2.0, 0.65, 1.0, 1.35, 'Schnittholz', r=0.2, n=1)
            for sg in (-1, 1):
                t.klotz(1.5 * sg, 0, 0.25, 0.5, 0, 1.0, 'Borke', r=0.1, n=1)
        t.zylinder((5.0, -0.2, f + 2.4), (5.0, 2.4, f + 2.4), 0.16, 'Schnittholz', segs=5)
        t.klotz(5.0, f + 2.4, 0.55, 0.9, 2.3, 3.3, 'Geranie', r=0.2, fo=0.4, n=2)
    for k in range(5):
        q = lokal_punkt((x, 0, zz), dr, (0.7 * math.sin(k * 2), 0.12, f + 4.1 + k * 1.7))
        if z.frei(q.x, q.z, 0, 1, r=0.9):
            stein(t, q, (0.95, 0.28, 0.7), 'Kiesel3', rnd, dreh=rnd.random() * 3, segs=8, ringe=4)
    li = Teil('zwergenlicht', ursprung=lokal_punkt((x, 0, zz), dr, (0, 8, f + 1)), leben=[dict(art='licht', wie='flacker', von=0.55, bis=1.0),
              dict(art='schein', wie='flacker', farbe='#ffb85c', groesse=22, staerke=0.3)])
    with Lokal(li, (x, 0, zz), dr):
        for a, y in ((0.72, 8.0), (-0.72, 8.0), (0.0, 13.2)):
            with Lokal(li, (math.sin(a) * f * 0.99, y, math.cos(a) * f * 0.99), -a):
                li.dreh(0, 0, [(1.6, 0.28), (0, 0.3)], 'Stubenlicht', segs=16, achse=((0, 0, 0), (0, 0, 1)))
        platte(li, bogenform(0.6, 1.1, 6, y0=4.4), f + 0.7, f + 0.92, 'Stubenlicht')
    knoten('zwergenrauch', lokal_punkt((x, 0, zz), dr, (-3.2, H + 5.4, -2.6)), dict(art='teilchen', sorte='dampf', menge=0.8, weit=0.5, groesse=0.7))


def szene_picknick(z):
    if 'decke' not in z.plan:
        return
    x, zz, _ = z.plan['decke']
    rnd = random.Random(62)
    dr = 0.32
    t = Teil('picknick', ursprung=(x, 0, zz), kante=50)
    with Lokal(t, (x, 0, zz), dr):
        nx, nz, hb, ht = 14, 10, 17.0, 12.5
        g = [[t.bm.verts.new(V((-hb + 2 * hb * i / nx, 0.42 + 0.16 * math.sin(i * 0.9 + j * 0.4) + 0.14 * math.sin(j * 1.1) - (0.35 if i in (0, nx) or j in (0, nz) else 0),
                                -ht + 2 * ht * j / nz + 0.3 * math.sin(i * 0.7)))) for i in range(nx + 1)] for j in range(nz + 1)]
        for j in range(nz):
            for i in range(nx):
                rand_ = i in (0, nx - 1) or j in (0, nz - 1)
                f = t.face([g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], 'Tuch5' if rand_ else 'Picknick')
                f.normal_update()
                if f.normal.y < 0:
                    f.normal_flip()
        for k in range(20):      # Fransen
            for sg in (-1, 1):
                u = -ht + 0.5 + (2 * ht - 1) * k / 19
                flaeche(t, [(sg * hb, 0.3, u - 0.16), (sg * hb, 0.3, u + 0.16), (sg * (hb + 1.1), 0.08, u + 0.25 * math.sin(k))], 'Seil')
        y = 0.75
        korb_picknick(t, -8.5, y, -5.5, 0.25)
        # Thermosflasche, Becher, Teller mit Kuchenstück, Äpfel, Buch, Sonnenhut
        t.dreh(1.0, -7.0, [(0, y), (1.7, y), (1.8, y + 0.4), (1.8, y + 7.2), (1.3, y + 8.2), (1.3, y + 8.6)], 'Laden', segs=16)
        t.dreh(1.0, -7.0, [(1.45, y + 8.5), (1.5, y + 10.3), (1.2, y + 10.8), (0, y + 10.8)], 'Zink', segs=16)
        for bx, bz, mt in ((5.0, -5.6, 'Kissen2'), (7.6, -3.0, 'Kissen4')):
            t.dreh(bx, bz, [(0, y), (0.95, y), (1.25, y + 2.6), (1.1, y + 2.6), (0.9, y + 0.5), (0, y + 0.5)], mt, segs=14)
        t.dreh(1.5, 1.8, [(0, y), (2.4, y + 0.05), (3.8, y + 0.55), (3.7, y + 0.7), (2.3, y + 0.25), (0, y + 0.22)], 'Porzellan', segs=22)
        for lage, (y0, y1, mt) in enumerate(((0.25, 1.1, 'Keks'), (1.1, 1.4, 'Weiss'), (1.4, 2.2, 'Keks'), (2.2, 2.55, 'Weiss'))):
            o = 0.01 * lage
            vs = [t.bm.verts.new(V((1.5 + a * (1 + o), y + yy, 1.8 + b * (1 + o)))) for yy in (y0, y1) for a, b in ((-2.0, 0), (1.7, -1.3), (1.7, 1.3))]
            fs = [t.face([vs[i] for i in q], mt) for q in ((0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0))]
            bmesh.ops.recalc_face_normals(t.bm, faces=fs)
        t.kugel((2.2, y + 3.0, 1.8), 0.62, 'Erdbeere', segs=9, ringe=6)
        for ax, az in ((-3.4, 4.0), (-5.6, 5.4)):
            t.kugel((ax, y + 1.55, az), 1.75, 'Apfel', segs=14, ringe=9, skala=(1, 0.92, 1))
            t.rohr([(ax, y + 2.9, az), (ax + 0.2, y + 3.9, az)], 0.12, 'Borke', n=4)
            blatt(t, (ax + 0.15, y + 3.5, az), (1, 0.4, 0.3), 1.4, 0.45, 'BlattHell')
        with Lokal(t, (10.0, y, 5.5), 0.5):       # aufgeschlagenes Buch
            t.klotz(0, 0, 5.0, 3.6, 0, 0.3, 'Buch2', r=0.15, n=1)
            for sg in (-1, 1):
                rng = [[V((sg * 4.7 * u, 0.32 + 1.0 * math.sin(PI * min(1, u * 1.15)) * 0.7 + 0.12, w)) for w in (-3.3, 3.3)] for u in (0, 0.2, 0.45, 0.7, 1.0)]
                vv = [[t.bm.verts.new(p) for p in r] for r in rng]
                for A, C in zip(vv, vv[1:]):
                    f = t.face([A[0], A[1], C[1], C[0]], 'Papier')
                    f.normal_update()
                    if f.normal.y < 0:
                        f.normal_flip()
            platte_y = 1.24
            stern(t, (2.2, platte_y, -0.6), 1.2, 0.6, 5, 'Bild2')
            scheibe_flach(t, -2.2, platte_y, 0.2, 1.3, 'Bild1')
        t.dreh(-11.2, 5.8, [(5.4, y + 0.3), (5.2, y + 0.5), (3.0, y + 0.75), (2.75, y + 2.6), (2.0, y + 3.3), (0, y + 3.4)], 'Weide', segs=24)
        t.dreh(-11.2, 5.8, [(3.05, y + 0.85), (3.0, y + 1.7)], 'Kissen3', segs=24)
        # Seifenblasendose mit Pustering
        t.dreh(6.2, 2.0, [(0, y), (0.95, y), (0.95, y + 2.3), (0.8, y + 2.3), (0, y + 1.7)], 'Wimpel4', segs=12)
        t.rohr([(6.9, y, 3.6), (7.8, y + 0.15, 6.0)], 0.13, 'Wimpel1', n=5)
        kruemel_streuen(t, -14.5, y - 0.1, 0.5, 0.3, 2.0, 12, rnd)
    knoten('seifenblasen', lokal_punkt((x, 0, zz), dr, (6.2, 3.6, 2.0)), dict(art='teilchen', sorte='blasen', menge=0.7, weit=2.5, groesse=0.8, auf=0.7))
    # Ameisenstraße: von den Krümeln auf der Decke bis zum Ameisenhügel
    a0 = lokal_punkt((x, 0, zz), dr, (-15.5, 0, 1.0))
    if 'ameisen' in z.plan:
        hx, hz, _ = z.plan['ameisen']
        d = Teil('ameisenhuegel', ursprung=(hx, 0, hz))
        d.dreh(hx, hz, [(4.4, -0.2), (3.8, 0.7), (2.4, 2.0), (1.0, 2.9), (0.55, 3.0), (0.35, 2.4), (0, 2.3)], 'Erde', segs=18, welle=(0.05, 5))
        for k in range(26):
            a, q = rnd.uniform(0, 6.28), rnd.uniform(1.2, 4.2)
            yy = max(0.1, 3.1 - q * 0.75)
            d.rohr([(hx + math.cos(a) * q, yy, hz + math.sin(a) * q), (hx + math.cos(a) * q + rnd.uniform(-1, 1), yy + 0.25, hz + math.sin(a) * q + rnd.uniform(-1, 1))],
                   0.07, ('Halm', 'Borke')[k % 2], n=3)
        e = V((hx, 0, hz))
        w = (e - a0)
        s = V((-w.z, 0, w.x)).normalized()
        pfad = [a0 + w * u + s * 1.6 * math.sin(u * 7) + V((0, 0.15, 0)) for u in [k / 9 for k in range(9)]]
        ri = (e - pfad[-1]).normalized()
        pfad += [e - ri * 3.2 + V((0, 1.2, 0)), e + V((0, 2.6, 0))]
        if all(z.frei(p.x, p.z, 0, 2, r=1.2) for p in pfad):
            ps = [[round(c, 2) for c in p] for p in pfad]
            for k in range(3):
                p0 = V(ps[0])
                am = Teil(f'ameisen{k + 1}', ursprung=p0, leben=dict(art='bahn', punkte=ps, tempo=2.2, schliessen=False, phase=round(k / 3 + 0.12, 2)))
                for i in range(3):
                    ameise(am, p0.x - i * 1.9, p0.z + 0.25 * (i % 2), rnd, (None, 'BlattHell', 'Herbst3', None, 'FingerhutHell')[(k * 2 + i) % 5], gr=0.8)


def szene_waesche(z):
    if not ('pfosten1' in z.plan and 'pfosten2' in z.plan):
        return
    (x0, z0, _), (x1, z1, _) = z.plan['pfosten1'], z.plan['pfosten2']
    t = Teil('waescheleine', kante=40)
    H = 82.0
    for x, zz in ((x0, z0), (x1, z1)):
        t.zylinder((x, -0.5, zz), (x, H + 2, zz), 1.0, 'Schnittholz', segs=10, r2=0.8)
        t.kugel((x, H + 2.6, zz), 1.4, 'Weisslack', segs=10, ringe=6)
        t.klotz(x, zz, 2.0, 2.0, -0.2, 0.9, 'Naturstein2', r=0.8, fo=0.3, n=2)
        ranke(t, [V((x + 1.15 * math.cos(k * 0.9), k * 3.0, zz + 1.15 * math.sin(k * 0.9))) for k in range(14)], 0.25)
        for k in range(20):
            a = k * 0.6
            p = V((x + 1.5 * math.cos(a), 1 + k * 1.9, zz + 1.5 * math.sin(a)))
            n = V((math.cos(a), 0.3, math.sin(a)))
            if k % 6 == 3:
                stern(t, p + n * 0.8, 1.5, 1.1, 5, 'Kornblume' if k % 4 else 'VioletHell', normal=n, wolb=0.5)
            else:
                efeublatt(t, p, n, 1.5, 'BlattHell' if k % 2 else 'Blatt', dreh=k)
    a, b = V((x0, H, z0)), V((x1, H, z1))
    leine = hang(a, b, 6.0, 24)
    t.rohr(leine, 0.16, 'Seil', n=4, deckel=False)
    ri = (b - a).normalized()
    def p(u):
        return a + (b - a) * u - V((0, 6.0 * (1 - (2 * u - 1) ** 2), 0))
    L = (b - a).length
    rnd = random.Random(63)
    stuecke = [('tuch', 15, 24, 'Tuch1', 'Tuch5'), ('shirt', 25, 24, 'Tuch2', None), ('socken', 9, 0, None, None), ('tuch', 24, 30, 'Tuch3', 'Tuch5'),
               ('hose', 18, 20, 'Tuch4', None)]
    ges = sum(s[1] for s in stuecke)
    luft = (L - ges) / (len(stuecke) + 1)
    u = luft
    for k, (art, br, h, mt, saum) in enumerate(stuecke):
        q0, q1 = p(u / L), p((u + br) / L)
        m = (q0 + q1) / 2
        w = Teil(f'waesche{k + 1}', ursprung=m, kante=60, leben=dict(art='pendel', achse=tuple(round(c, 3) for c in ri), winkel=round(rnd.uniform(6, 10), 1),
                                                                    periode=round(rnd.uniform(2.6, 3.6), 2), phase=round(rnd.random(), 2)))
        if art == 'tuch':
            tuch(w, q0, q1, h, mt, falten=br / 9, saum=saum, phase=k)
        elif art == 'shirt':
            def form(v):
                return 0.62
            tuch(w, q0, q1, h, mt, falten=2, breite=form, phase=k)
            quer = V((-ri.z, 0, ri.x))
            for sg, e in ((-1, q0), (1, q1)):       # Ärmel
                s0 = m + ri * sg * br * 0.31
                sp_ = s0 + ri * sg * br * 0.2
                for w_ in (0.5, -0.5):
                    flaeche(w, [s0 - V((0, 0.2, 0)) + quer * w_, sp_ - V((0, 5.5, 0)) + quer * w_, sp_ - V((0, 9, 0)) - ri * sg * 2.6 + quer * w_, s0 - V((0, 8, 0)) + quer * w_], mt, oben=quer * w_)
            stern(w, m - V((0, 10, 0)) + quer * 1.6, 3.4, 1.6, 5, 'Papierrot', normal=quer)
            stern(w, m - V((0, 10, 0)) - quer * 1.6, 3.4, 1.6, 5, 'Papierrot', normal=-quer)
        elif art == 'hose':
            tuch(w, q0, q1, h * 0.5, mt, falten=1, ny=4, phase=k)
            for sg in (-1, 1):
                c = m + ri * sg * br * 0.26 - V((0, h * 0.5 - 1.8, 0))
                tuch(w, c - ri * br * 0.22, c + ri * br * 0.22, h * 0.5, mt, falten=1, saum='Tuch5', nx=6, ny=4, phase=k)
        else:
            for sg, f1, f2 in ((-1, 'Ringel1', 'Ringel3'), (1, 'Ringel1', 'Ringel3')):
                o = m + ri * sg * 2.4
                pts = [(0, 0), (0, -1.6), (0, -3.2), (0, -4.8), (0, -6.4), (0.4, -8.2), (1.6, -9.4), (3.2, -9.8), (4.4, -9.8)]
                rs = [1.35, 1.3, 1.25, 1.25, 1.3, 1.5, 1.4, 1.2, 0.5]
                P3 = [o + ri * px + V((0, py, 0)) for px, py in pts]
                quer = V((-ri.z, 0, ri.x))
                for i in range(len(P3) - 1):
                    w.rohr([P3[i], P3[i + 1]], [rs[i], rs[i + 1]], f1 if i % 2 else f2, n=8, seite=quer, deckel=i in (0, len(P3) - 2))
        for e in ((q0, q1) if art not in ('socken', 'shirt') else (m - ri * 2.4, m + ri * 2.4) if art == 'socken' else (m - ri * 6, m + ri * 6)):
            klammer(w, e, ('Schnittholz', 'Wimpel1', 'Wimpel4')[k % 3])
        u += br + luft
    # Zwei Vögel auf der Leine, fliegen auf, wenn unten jemand vorbeirauscht
    dr = math.atan2(ri.x, -ri.z)
    uu = luft * 0.5 / L
    q = p(uu + 0.004)
    vogel_teil('vogel_leine', (q.x, q.y + 0.15, q.z), dr, 'Federblau', 'Federgelb', (6, 0, -10), radius=34, hub=12)
    # der Korb steht darunter
    k = such_platz(z, (x0 + x1) / 2 + 8, (z0 + z1) / 2 + 2, 7, 12)
    if k:
        t.dreh(k[0], k[1], [(0, 0), (4.8, 0), (5.6, 5.6), (6.0, 6.0), (5.4, 6.0), (5.0, 1.0), (0, 0.8)], 'Weide', segs=20)
        for i in range(5):
            aa = i * 1.3
            t.kissen((k[0] + math.cos(aa) * 2.4, 5.2 + 0.3 * i, k[1] + math.sin(aa) * 2.4), (2.6, 1.2, 1.9), ('Tuch5', 'Tuch2', 'Tuch4', 'Tuch1', 'Tuch3')[i], e=0.8, segs=9, ringe=5)


def szene_sprenger(z, wo):
    """Rasensprenger: der Arm dreht sich und zieht zwei Bögen aus Tropfen hinter sich her."""
    if 'sprenger' not in z.plan:
        return
    x, zz, r = z.plan['sprenger']
    t = wo
    t.dreh(x, zz, [(0, 0), (2.6, 0), (2.4, 0.7), (0.8, 1.1), (0.6, 3.0), (0, 3.0)], 'Wimpel4', segs=16)
    ro = Teil('sprenger_arm', ursprung=(x, 3.0, zz), leben=dict(art='dreh', achse=(0, 1, 0), tempo=1.7))
    ro.kugel((x, 3.3, zz), 0.75, 'Messing', segs=10, ringe=6)
    for sg in (-1, 1):
        ro.rohr([(x, 3.3, zz), (x + sg * 2.4, 3.5, zz), (x + sg * 3.2, 4.0, zz + 0.4 * sg)], [0.32, 0.3, 0.24], 'Messing', n=6)
        for k in range(17):
            u = k / 16
            d = 3.4 + u * (r - 4.6)
            w = -u * 0.85
            y = 4.0 + 13.5 * u - 16.4 * u * u
            c, s = math.cos(w) * sg, math.sin(w) * sg
            for j in range(1 if k < 9 else 2):
                q = V((x + c * d - s * 0.7 * j, max(0.3, y + 0.5 * j), zz + s * d + c * 0.7 * j))
                ro.kugel(q, 0.17 + 0.17 * u, 'Wasserperle', segs=5, ringe=3, skala=(1, 1.15, 1))


def szene_baustelle(z):
    """Maulwurfshügel als Mini-Baustelle: Erdhaufen, aus dem es pustet, Kran aus Eisstielen, Absperrung, Warnlicht."""
    if 'baustelle' not in z.plan:
        return
    x, zz, _ = z.plan['baustelle']
    rnd = random.Random(64)
    dx, dz, _ = zur_strecke(z, x, zz)
    dr = blick(dx, dz)
    t = Teil('baustelle', ursprung=(x, 0, zz), kante=45)
    def huegel(cx, cz, r):
        t.dreh(cx, cz, [(r, -0.2), (r * 0.87, r * 0.16), (r * 0.55, r * 0.44), (r * 0.3, r * 0.56), (r * 0.2, r * 0.5), (0, r * 0.4)], 'Erde', segs=20, welle=(0.05, 5))
        for i in range(8):
            a = rnd.uniform(0, 6.28)
            q = rnd.uniform(0.75, 1.3) * r
            t.kugel((cx + math.cos(a) * q, 0.2, cz + math.sin(a) * q), rnd.uniform(0.3, 0.75), 'Erde', segs=6, ringe=3, skala=(1, 0.7, 1))
    with Lokal(t, (x, 0, zz), dr):
        huegel(-4.5, -2.0, 6.0)
        huegel(5.5, -8.0, 4.0)
        # Kran-Fuß und Mast aus Eisstielen
        for a in (0.4, 2.5, 4.6):
            t.klotz(5.6 + math.cos(a) * 1.6, 1.0 + math.sin(a) * 1.6, 1.7, 0.45, 0, 0.35, 'Schnittholz', r=0.4, n=2, dreh=a)
        for sg in (-1, 1):
            t.klotz(5.6 + 0.6 * sg, 1.0, 0.16, 0.45, 0.2, 13.0, 'Schnittholz', r=0.1, n=1)
        for k in range(6):
            t.rohr([(5.0, 1.0 + 2 * k, 1.0), (6.2, 3.0 + 2 * k, 1.0)], 0.13, 'Schnittholz', n=4)
        # Bohlenstapel, Kieselhaufen, Schubkarre, Hütchen, Absperrung
        for k in range(5):
            t.klotz(-9.0 + 0.2 * k, 7.0 + (0.8 if k % 2 else 0), 2.8, 0.55, 0.42 * k, 0.42 * k + 0.36, 'Schnittholz', r=0.4, n=2)
        for k in range(12):
            a = k * 2.4
            t.kugel((10.0 + math.cos(a) * 0.55 * math.sqrt(k), 0.4 + 0.75 * max(0, 1 - k / 7), 4.0 + math.sin(a) * 0.55 * math.sqrt(k)), 0.6, ('Kiesel', 'Kiesel2', 'Kiesel3')[k % 3], segs=7, ringe=3)
        with Lokal(t, (1.4, 0, 5.4), 0.7):
            t.loft([[V((a * w, y, b * d)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for w, d, y in ((0.9, 0.7, 1.0), (1.8, 1.25, 2.2))], 'Wimpel3')
            t.kugel((0, 2.2, 0), 1.0, 'Erde', segs=9, ringe=5, skala=(1.4, 0.6, 1.0))
            t.dreh(0, 0, [(0, -0.2), (0.75, -0.2), (0.75, 0.2), (0, 0.2)], 'Schwarz', segs=12, achse=((1.7, 0.75, 0), (0, 0, 1)))
            for sg in (-1, 1):
                t.rohr([(1.6, 0.8, 0.35 * sg), (-1.0, 1.3, 0.8 * sg), (-3.4, 1.9, 0.95 * sg)], 0.13, 'Schnittholz', n=4)
                t.rohr([(-0.9, 1.3, 0.8 * sg), (-1.2, 0, 0.8 * sg)], 0.12, 'Schnittholz', n=4)
        for cx, cz in ((-5.0, 8.6), (3.0, 9.6), (7.4, 8.2)):
            t.klotz(cx, cz, 0.85, 0.85, 0, 0.2, 'Orange', r=0.2, n=1)
            t.dreh(cx, cz, [(0.65, 0.2), (0.45, 0.85), (0.32, 1.35), (0.14, 2.0), (0, 2.05)], 'Orange', segs=10, mats=['Orange', 'Weiss', 'Orange', 'Orange'])
        for sg in (-1, 1):
            t.klotz(-1.2 + 2.2 * sg, 9.2, 0.14, 0.5, 0, 2.4, 'Schnittholz', n=0)
        for k in range(6):
            t.klotz(-3.75 + k * 1.02, 9.2 + 0.2, 0.51, 0.12, 1.5, 2.4, 'Wimpel1' if k % 2 else 'Weiss', n=0)
    o = lokal_punkt((x, 0, zz), dr, (5.6, 13.0, 1.0))
    kr = Teil('kranarm', ursprung=o, leben=dict(art='pendel', achse=(0, 1, 0), winkel=38, periode=11))
    with Lokal(kr, o, dr):
        kr.klotz(-1.8, 0, 5.8, 0.42, 0, 0.32, 'Schnittholz', r=0.35, n=2)
        kr.klotz(3.2, 0, 0.9, 0.8, -1.4, 0.0, 'Kiesel2', r=0.3, fo=0.3, fu=0.3, n=2)
        kr.rohr([(-6.8, 0.1, 0), (-6.8, -6.2, 0)], 0.06, 'Seil', n=4)
        kr.dreh(-6.8, 0, [(0, -8.4), (0.7, -8.4), (0.95, -6.9), (0.8, -6.9), (0, -7.3)], 'Zink', segs=12)
        kr.rohr([(-6.8 + math.cos(PI * k / 6) * 0.9, -6.9 + math.sin(PI * k / 6) * 0.8, 0) for k in range(7)], 0.07, 'Zink', n=4, seite=(0, 0, 1))
        kr.kugel((-6.8, -6.95, 0), 0.75, 'Erde', segs=8, ringe=4, skala=(1, 0.5, 1))
    wl = lokal_punkt((x, 0, zz), dr, (-3.4, 2.4, 9.2))
    w = Teil('warnlicht', ursprung=wl, leben=[dict(art='licht', wie='blink', von=0.1, bis=1, periode=1.3)])
    w.dreh(wl.x, wl.z, [(0, wl.y), (0.42, wl.y), (0.42, wl.y + 0.5), (0, wl.y + 0.95)], 'BirneBunt', segs=10)
    h = lokal_punkt((x, 0, zz), dr, (-4.5, 0, -2.0))
    e = Teil('maulwurferde', ursprung=(h.x, 0, h.z), leben=dict(art='nah', tut='pust', hub=5.5, radius=36, dauer=1.0))
    for i in range(10):
        a = i * 2.4
        q = 0.95 * math.sqrt(i / 10)
        e.kugel((h.x + math.cos(a) * q, 1.5 + 0.35 * (i % 3), h.z + math.sin(a) * q), rnd.uniform(0.3, 0.55), 'Erde', segs=6, ringe=3)


def szene_feuer(z):
    if 'feuer' not in z.plan:
        return
    x, zz, _ = z.plan['feuer']
    rnd = random.Random(65)
    t = Teil('feuerschale', ursprung=(x, 0, zz))
    for k in range(3):
        a = k * 2.094 + 0.5
        t.rohr([(x + math.cos(a) * 5.5, 0, zz + math.sin(a) * 5.5), (x + math.cos(a) * 4.0, 3.0, zz + math.sin(a) * 4.0)], 0.4, 'Rost', n=6)
    t.dreh(x, zz, [(0, 1.9), (3.0, 2.2), (5.6, 3.6), (6.8, 5.2), (7.1, 5.3), (6.7, 5.0), (5.3, 3.9), (0, 3.4)], 'Rost', segs=26)
    for k in range(7):
        a = k * 0.9
        b = V((x + math.cos(a) * 4.2, 4.6, zz + math.sin(a) * 4.2))
        t.zylinder(b, (x - math.cos(a) * 0.5, 7.2 + 0.3 * (k % 3), zz - math.sin(a) * 0.5), 0.85, 'Borke', segs=8, r2=0.65)
    g = Teil('glut', ursprung=(x, 4, zz), leben=[dict(art='licht', wie='flacker', von=0.45, bis=1.0), dict(art='schein', wie='flacker', farbe='#ff8a3c', groesse=42, staerke=0.4),
                                                 dict(art='teilchen', sorte='funken', weit=3, auf=1.2)])
    for k in range(11):
        a = k * 2.4
        q = 4.4 * math.sqrt(k / 11)
        g.kugel((x + math.cos(a) * q, 4.3, zz + math.sin(a) * q), rnd.uniform(0.8, 1.2), 'Glut', segs=6, ringe=3, skala=(1, 0.7, 1))
    for j, (per, ph) in enumerate(((0.62, 0.0), (0.83, 0.45))):
        f = Teil(f'flammen{j + 1}', ursprung=(x, 4.4, zz), leben=[dict(art='puls', von=0.86, bis=1.1, periode=per, phase=ph), dict(art='pendel', achse=(1 - j, 0, 1), winkel=5, periode=per * 1.7),
                                                                   dict(art='licht', wie='flacker', von=0.6, bis=1.0, phase=ph)])
        for k in range(3):
            a = k * 2.09 + j * 1.05
            q = 0.5 + 1.7 * j
            flamme(f, x + math.cos(a) * q, 4.6, zz + math.sin(a) * q, (8.2 - 2.6 * j) * (1 - 0.13 * k), 'FlammeRot' if j else 'Flamme')
    for w in (0.6, 2.4):     # Sitzstämme
        for q in (13.0, 15.5):
            hx, hz = x + math.cos(w) * q, zz + math.sin(w) * q
            if z.frei(hx, hz, 0, 9, r=3.8) and not auf_moebel(z, hx, hz, 3.8):
                t.dreh(hx, hz, [(3.4, -0.1), (3.2, 0.6), (3.1, 6.5)], 'Borke', segs=18, welle=(0.03, 6))
                t.dreh(hx, hz, [(0, 6.5), (3.1, 6.5)], 'Schnittholz', segs=18, welle=(0.03, 6))
                ring_flach(t, hx, 6.55, hz, 1.2, 1.45, 'Jahresring'); ring_flach(t, hx, 6.55, hz, 2.1, 2.35, 'Jahresring')
                z.kram.append((hx, hz, 4))
                break
    st = V((x + 7.0, 5.4, zz - 1.0))      # Stockbrot lehnt am Rand
    t.rohr([(x + 9.6, 0.2, zz - 2.0), st, st + V((-3.2, 3.6, 0.9))], 0.22, 'Borke', n=5)
    e = st + V((-3.0, 3.4, 0.85))
    t.rohr([e + V((-0.25 * k, 0.28 * k, 0)) + V((0.5 * math.cos(k * 1.4), 0, 0.5 * math.sin(k * 1.4))) for k in range(8)], 0.42, 'Keks', n=6)


def szene_schneckenrennen(z):
    if 'schnecken' not in z.plan:
        return
    x, zz, r = z.plan['schnecken']
    dx, dz, _ = zur_strecke(z, x, zz)
    lx = 7.0
    rnd = random.Random(66)
    t = Teil('schneckenrennen', ursprung=(x, 0, zz))
    t.klotz(x, zz, lx + 1.0, 5.2, -0.1, 0.22, 'Splitt', r=1.2, n=3)
    for k in range(4):       # Bahnen aus Zahnstochern
        w = zz - 4.5 + 3.0 * k
        for i in range(3):
            t.rohr([(x - lx + 0.2 + i * 4.8, 0.36, w), (x - lx + 4.6 + i * 4.8, 0.36, w)], 0.12, 'Schnittholz', n=4)
    for i in range(12):      # Ziellinie im Karo
        for j in range(2):
            c, d = x + lx - 2.2 + j * 0.75, zz - 4.5 + i * 0.75
            t.klotz(c + 0.37, d + 0.37, 0.37, 0.37, 0.2, 0.27, 'Papierweiss' if (i + j) % 2 else 'FalterRand', n=0)
    for u in (-lx + 0.8, lx - 1.4):  # Tore mit Wimpeln
        for sg in (-1, 1):
            t.zylinder((x + u, -0.3, zz + 5.0 * sg), (x + u, 7.0, zz + 5.0 * sg), 0.2, 'Schnittholz', segs=6)
        wimpel(t, hang((x + u, 6.8, zz - 5.0), (x + u, 6.8, zz + 5.0), 0.9, 4), ['Papierweiss', 'FalterRand'] if u > 0 else ['Wimpel1', 'Wimpel2', 'Wimpel3'], gr=0.42)
    for k, (tempo, haus) in enumerate(((0.16, 'Schnecke'), (0.21, 'Kissen3'), (0.13, 'Buch4'))):
        w = zz - 3.0 + 3.0 * k
        bahn = [[round(x - lx + 1.2 + i * (2 * lx - 4.0) / 4, 2), 0.24, round(w + 0.25 * math.sin(i * 2 + k), 2)] for i in range(5)]
        s = Teil(f'rennschnecke{k + 1}', ursprung=bahn[0], leben=[dict(art='bahn', punkte=bahn, tempo=tempo, schliessen=False, phase=round(0.12 + 0.17 * ((k * 2) % 3), 2)),
                                                                  dict(art='puls', von=0.97, bis=1.03, periode=1.5 + 0.2 * k)])
        schnecke(s, bahn[0], 0, haus, 0.78)
    # Zuschauer
    for k in range(5):
        c, d = x - lx + 2.0 + k * 2.6, zz - 7.0 * (1 if dz > 0 else -1)
        if z.frei(c, d, 0, 5, r=1.2):
            eichelmann(t, c, 0, d, 0.0 if dz > 0 else PI, rnd)


def szene_tribuene(z):
    if 'tribuene' not in z.plan:
        return
    x, zz, _ = z.plan['tribuene']
    rnd = random.Random(67)
    # Blick zur großen Rasenstrecke (Süden) oder zur nächsten Bahn
    dx, dz, _ = zur_strecke(z, x, zz + 4)
    dr = blick(dx, dz)
    t = Teil('tribuene', ursprung=(x, 0, zz))
    with Lokal(t, (x, 0, zz), dr):
        for k in range(3):
            y, w = 0.9 + 1.7 * k, 2.6 - 2.5 * k
            t.klotz(0, w, 6.6, 1.05, y, y + 0.35, 'Schnittholz', r=0.5, fo=0.1, n=2)
            for sg in (-1, 1):
                for j in range(k + 1):
                    t.klotz(sg * 4.8, w, 0.9, 0.8, 1.7 * j - 0.05 if j else 0, 0.92 + 1.7 * j - (0 if j == k else 0.02), ('Wimpel1', 'Wimpel2', 'Wimpel4')[(j + k) % 3], r=0.15, n=1)
        for sg in (-1, 1):
            t.zylinder((sg * 6.9, -0.3, -2.6), (sg * 6.9, 10.6, -2.6), 0.2, 'Schnittholz', segs=6)
        wimpel(t, hang((-6.9, 10.4, -2.6), (6.9, 10.4, -2.6), 1.3, 6), ['Wimpel1', 'Wimpel2', 'Wimpel3', 'Wimpel4'], gr=0.5)
    for g in range(2):       # zwei Gruppen springen auf, wenn ein Auto vorbeikommt
        f = Teil(f'fans{g + 1}', ursprung=(x, 0, zz), leben=dict(art='nah', tut='huepf', hub=1.3, radius=24, dauer=1.1 + 0.35 * g))
        with Lokal(f, (x, 0, zz), dr):
            for k in range(3):
                for i in range(2 if k == 1 else 1):
                    eichelmann(f, -4.8 + (i * 2 + g) * 3.1 + 0.4 * (k % 2), 1.27 + 1.7 * k, 2.6 - 2.5 * k, 0, rnd)


def szene_pilze(z):
    """Hexenring; die kleinen Lichtpilze in der Mitte glimmen auf, wenn jemand vorbeifährt."""
    if 'pilze' not in z.plan:
        return
    x, zz, _ = z.plan['pilze']
    rnd = random.Random(68)
    t = Teil('pilzkreis', ursprung=(x, 0, zz), leben=dict(art='nah', tut='wackel', achse=(1, 0, 0), winkel=2.5, radius=20, dauer=1.4))
    for k in range(9):
        a = 2 * PI * k / 9 + rnd.uniform(-0.1, 0.1)
        h = rnd.uniform(1.8, 4.6)
        pilz(t, x + math.cos(a) * 5.8, 0, zz + math.sin(a) * 5.8, h, h * 0.5 + 0.35, 'Pilzrot' if k % 3 else 'Pilzbraun', punkte=bool(k % 3), neig=(math.cos(a) * 0.4, math.sin(a) * 0.4))
    f = Teil('lichtpilze', ursprung=(x, 0, zz), leben=[dict(art='nah', tut='leucht', von=0.3, bis=1.0, radius=24, dauer=3.0), dict(art='schein', farbe='#8ff5d4', groesse=15, staerke=0.28), dict(art='teilchen', sorte='funkeln', farbe='#bffbe6', menge=0.6, weit=5)])
    for k in range(6):
        a = k * 2.39996
        q = 0.4 + 0.85 * math.sqrt(k)
        h = rnd.uniform(1.4, 2.7)
        px, pz = x + math.cos(a) * q, zz + math.sin(a) * q
        f.rohr([(px, -0.2, pz), (px, h, pz)], 0.2, 'Pilzstiel', n=6)
        f.dreh(px, pz, [(0, h - 0.1), (0.75, h - 0.15), (0.72, h + 0.2), (0.4, h + 0.75), (0, h + 0.9)], 'Pilzlicht', segs=10)


def szene_igel(z):
    if 'igel' not in z.plan:
        return
    x, zz, _ = z.plan['igel']
    rnd = random.Random(69)
    dx, dz, _ = zur_strecke(z, x, zz, 7)
    dr = blick(dx, dz)
    t = Teil('igelhaus', ursprung=(x, 0, zz))
    mats = ('Herbst1', 'Herbst2', 'Herbst3', 'Borke')
    with Lokal(t, (x, 0, zz), dr):
        t.dreh(0, -2.0, [(7.0, -0.2), (6.4, 2.6), (4.6, 5.2), (2.0, 6.8), (0, 7.1)], 'Borke', segs=16, welle=(0.05, 4))
        platte(t, bogenform(3.6, 5.0, 8), 3.4, 4.75, 'Borke', 'Schwarz')
        for sg in (-1, 1):
            t.rohr([(3.9 * sg, -0.2, 4.7), (3.7 * sg, 3.0, 4.6), (2.0 * sg, 5.2, 4.2), (-0.4 * sg, 5.9, 3.8)], 0.42, 'Borke', n=6)
        for k in range(90):
            fy = 1 - (k + 0.5) / 105
            a = k * 2.39996
            q = math.sqrt(1 - fy * fy)
            n = V((math.cos(a) * q, fy, math.sin(a) * q))
            p = V((n.x * 6.8, n.y * 7.0 + 0.2, n.z * 6.8 - 2.0))
            if p.z > 2.6 and abs(p.x) < 3.9 and p.y < 5.4:
                continue
            d = V((rnd.uniform(-1, 1), rnd.uniform(-0.3, 0.3), rnd.uniform(-1, 1)))
            blatt(t, p, d - n * d.dot(n) * 0.8, rnd.uniform(2.0, 3.2), rnd.uniform(0.7, 1.1), mats[k % 3], oben=n, wolb=0.4)
        for k in range(14):
            blatt(t, (rnd.uniform(-7, 7), 0.15, rnd.uniform(5.5, 8)), (rnd.uniform(-1, 1), 0.05, rnd.uniform(-1, 1)), 2.4, 0.8, mats[k % 3], wolb=0.4)
    o = lokal_punkt((x, 0, zz), dr, (0, 0.1, 5.2))
    g = Teil('igel', ursprung=o, leben=dict(art='puls', von=0.97, bis=1.03, periode=3.1))
    with Lokal(g, o, dr, 0.72):
        igel(g, (0, 0, 0), 0, rnd)


def szene_schatz(z):
    if 'schatz' not in z.plan:
        return
    x, zz, _ = z.plan['schatz']
    dx, dz, _ = zur_strecke(z, x, zz, 7)
    t = Teil('schatzkiste', ursprung=(x, 0, zz))
    t.dreh(x, zz, [(4.8, -0.1), (4.2, 0.5), (2.5, 0.8), (0, 0.8)], 'Erde', segs=14, welle=(0.08, 5))
    dr = blick(dx, dz)
    with Lokal(t, (x, 0.2, zz), dr, 1.0, kipp=((0, 0, 1), 0.1)):
        t.klotz(0, 0, 2.9, 1.9, 0, 2.5, 'Nuss', r=0.2, n=1)
        for u in (-2.2, 0, 2.2):
            t.klotz(u, 0, 0.25, 1.98, 0, 2.6, 'Messing', n=0)
        for k in range(18):
            a = k * 2.4
            q = math.sqrt(k / 18)
            t.dreh(0, 0, [(0.6, -0.07), (0.6, 0.07), (0, 0.07)], 'Goldtaler', segs=8,
                   achse=((math.cos(a) * 2.3 * q, 2.6 + 0.8 * (1 - q), math.sin(a) * 1.3 * q), (math.cos(k * 1.3) * 0.6, 1, math.sin(k * 1.7) * 0.6)))
        with Lokal(t, (0, 2.6, -1.9), 0, 1.0, kipp=((1, 0, 0), -1.15)):
            rng = [[V((u, math.sin(PI * k / 8) * 1.9, 1.9 - math.cos(PI * k / 8) * 1.9)) for k in range(9)] for u in (-2.9, 2.9)]
            t.loft(rng, 'Nuss')
        for q in ((3.6, 0.6, 2.6), (-3.4, 0.6, 2.8), (1.0, 0.6, 3.4)):
            t.dreh(0, 0, [(0, -0.07), (0.5, -0.07), (0.5, 0.07), (0, 0.07)], 'Goldtaler', segs=9, achse=(q, (0.2, 1, 0.1)))
        t.kugel((0.9, 3.5, 0.6), 0.5, 'Edelstein', segs=6, ringe=4)
        t.kugel((-1.2, 3.3, 0.5), 0.42, 'Erdbeere', segs=6, ringe=4)
    knoten('schatzfunkeln', (x, 3.5, zz), dict(art='teilchen', sorte='funkeln', farbe='#ffe48a', weit=3, menge=0.8), dict(art='schein', farbe='#ffd76a', groesse=11, staerke=0.22))


def szene_teich(z):
    """Wasserleben: Papierboot, Schwimmkerzen, Koi, Kaulquappen, Frosch, Springbrunnen, Angelsteg, Schwertlilien, Libelle."""
    m = z.finde('^teich')
    if not m:
        return
    cx, cz, hb, ht = m['x'], m['z'], m['b'] / 2, m['t'] / 2
    r = min(m.get('ecken', 0), hb, ht)
    yw = -1.1
    rnd = random.Random(70)
    pads = list(getattr(z, 'seeblaetter', []))
    belegt = [(x, zz, rb * 0.9) for x, zz, rb in pads]
    def im_wasser(x, zz, rr):
        return rr_abstand(x, zz, dict(x=cx, z=cz, b=2 * (hb - 2.7), t=2 * (ht - 2.7)), max(r - 2.7, 0.5)) < -rr
    def platz(x, zz, rr, y1):
        for k in range(900):
            a, q = k * 2.4, 0.8 * math.sqrt(k)
            px, pz = x + math.cos(a) * q, zz + math.sin(a) * q * 0.5
            if im_wasser(px, pz, rr) and z.frei(px, pz, yw, y1, r=rr * 0.8) and all(math.hypot(px - bx, pz - bz) > rr + br for bx, bz, br in belegt):
                belegt.append((px, pz, rr))
                return px, pz
        return None
    nord = cz - ht * 0.55      # breiter sichtbarer Streifen nördlich des Stegs
    t = Teil('teich_deko', ursprung=(cx, 0, cz), kante=50)
    # Papierboot
    p = platz(cx - hb * 0.12, nord, 3.4, 6)
    if p:
        o = (p[0], yw - 0.12, p[1])
        b = Teil('papierboot', ursprung=o, leben=[dict(art='schweb', hub=0.14, periode=2.7), dict(art='pendel', achse=(1, 0, 0.3), winkel=5, periode=2.3),
                                                  dict(art='pendel', achse=(0, 1, 0), winkel=9, periode=7.5), dict(art='nah', tut='wackel', achse=(1, 0, 0), winkel=11, radius=16, dauer=2.2, takt=1.6)])
        boot(b, o, 0.12)
    # Springbrunnen auf einer schwimmenden Scheibe
    p = platz(cx + hb * 0.3, nord, 3.2, 8)
    if p:
        x, zz = p
        t.dreh(x, zz, [(1.9, yw - 0.1), (1.9, yw + 0.22), (1.6, yw + 0.35), (0, yw + 0.35)], 'Kiesel3', segs=18)
        t.dreh(x, zz, [(0.45, yw + 0.3), (0.3, yw + 1.3), (0, yw + 1.4)], 'Zink', segs=10)
        w = Teil('springbrunnen', ursprung=(x, yw + 1.3, zz), leben=[dict(art='puls', von=0.86, bis=1.08, periode=1.1), dict(art='dreh', achse=(0, 1, 0), tempo=0.9), dict(art='teilchen', sorte='funkeln', farbe='#e8fbff', weit=4, menge=1)])
        for k in range(7):
            a = 2 * PI * k / 7
            for i in range(8):
                u = (i + 0.5 * (k % 2)) / 7.5
                rr, y = 2.9 * u, yw + 1.3 + 13.0 * u - 14.4 * u * u
                w.kugel((x + math.cos(a) * rr, max(yw + 0.1, y), zz + math.sin(a) * rr), 0.13 + 0.11 * u, 'Wasserperle', segs=5, ringe=3, skala=(1, 1.35, 1))
        g = t
        ring_flach(g, x, yw + 0.05, zz, 2.75, 2.95, 'Wasserring', 24); ring_flach(g, x, yw + 0.05, zz, 3.4, 3.52, 'Wasserring', 24)
    # Frosch auf dem größten freien Seerosenblatt
    for x, zz, rb in sorted(pads, key=lambda q: -q[2]):
        if z.frei(x, zz, yw, 8, r=1.8) and (not hasattr(z, 'seerose') or math.hypot(x - z.seerose[0], zz - z.seerose[2]) > 4) and zz < cz:
            f = Teil('frosch', ursprung=(x, yw + 0.12, zz), leben=[dict(art='nah', tut='huepf', hub=2.6, radius=15, dauer=1.0), dict(art='puls', von=0.98, bis=1.03, periode=1.6)])
            frosch(f, (x, yw + 0.12, zz), 1.1, 0.95)
            break
    # Schwimmkerzen in Blütenschalen
    for k, u in enumerate((-0.62, 0.72)):
        p = platz(cx + hb * u, nord, 1.9, 5)
        if not p:
            continue
        x, zz = p
        o = (x, yw, zz)
        s = Teil(f'schwimmkerze{k + 1}', ursprung=o, leben=[dict(art='schweb', hub=0.1, periode=2.2 + k * 0.5), dict(art='licht', wie='flacker', von=0.55, bis=1.0, phase=k * 0.3),
                                                          dict(art='schein', wie='flacker', farbe='#ffbd66', groesse=13, staerke=0.42)])
        for lage, (n, st, ln) in enumerate(((8, 0.45, 1.9), (7, 1.1, 1.5))):
            for i in range(n):
                a = 2 * PI * i / n + lage * 0.4
                blatt2(s, (x, yw + 0.05, zz), (math.cos(a), st, math.sin(a)), ln, 0.55, 'Seerose' if k else 'SeeroseHell', ns=3, nq=2, rund=True, heben=0.1, haengen=0.05)
        s.dreh(x, zz, [(0, yw + 0.1), (0.6, yw + 0.1), (0.6, yw + 0.85), (0, yw + 0.85)], 'Weiss', segs=10)
        flamme(s, x, yw + 0.9, zz, 1.5)
    # Koi: ziehen flach unter der Oberfläche ihre Runden, auch unter dem Steg hindurch
    for k, (x0, x1, w0, w1, tempo, fl) in enumerate(((-0.78, 0.1, -0.62, 0.3, 4.2, (1, 2, 6, 7)), (0.05, 0.8, -0.35, 0.55, 3.4, (0, 1, 4, 5, 8)))):
        n = 12
        bahn = []
        for i in range(n):
            a = 2 * PI * i / n
            bx = cx + hb * ((x0 + x1) / 2 + (x1 - x0) / 2 * math.cos(a))
            bz = cz + (ht - 3.5) * ((w0 + w1) / 2 + (w1 - w0) / 2 * math.sin(a))
            while not im_wasser(bx, bz, 1.2) and abs(bx - cx) > 1:
                bx = cx + (bx - cx) * 0.97; bz = cz + (bz - cz) * 0.97
            bahn.append([round(bx, 2), yw + 0.03, round(bz, 2)])
        koi(f'koi{k + 1}', bahn, tempo, fl)
    # Kaulquappen am Rand
    p = platz(cx - hb * 0.4, nord - 1, 2.4, 1)
    if p:
        x, zz = p
        q0 = (x, yw + 0.04, zz)
        bahn = [[round(x + 2.2 * math.cos(2 * PI * i / 7) - 2.2, 2), q0[1], round(zz + 0.8 * math.sin(2 * PI * i / 7), 2)] for i in range(7)]
        k_ = Teil('kaulquappen', ursprung=bahn[0], leben=[dict(art='bahn', punkte=bahn, tempo=1.1), dict(art='pendel', achse=(0, 1, 0), winkel=10, periode=0.5)])
        for i in range(9):
            a, q = i * 2.4, 0.55 * math.sqrt(i)
            c = V((bahn[0][0] + math.cos(a) * q * 1.3, q0[1], bahn[0][2] + math.sin(a) * q))
            k_.kugel(c, 0.26, 'Kohle', segs=6, ringe=3, skala=(1.3, 0.25, 1))
            flaeche(k_, [c + V((-0.25, 0.01, 0.1)), c + V((-0.25, 0.01, -0.1)), c + V((-0.95, 0.01, 0.12 * (-1) ** i))], 'Kohle')
    # Froschlaich: durchsichtige Perlen mit dunklem Punkt
    p = platz(cx + hb * 0.52, nord, 1.6, 1)
    if p:
        for i in range(16):
            a, q = i * 2.4, 0.38 * math.sqrt(i)
            t.kugel((p[0] + math.cos(a) * q, yw + 0.03, p[1] + math.sin(a) * q), 0.26, 'Wasserring', segs=6, ringe=4)
            t.kugel((p[0] + math.cos(a) * q, yw + 0.23, p[1] + math.sin(a) * q), 0.1, 'Kohle', segs=4, ringe=3)
    # Angelsteg aus Eisstielen mit Laterne; der Korken wippt
    p = platz(cx - hb * 0.84, nord + 1, 2.8, 9)
    if p:
        x, zz = p
        for i in range(5):
            t.klotz(x - 2.2 + i * 0.98, zz, 0.42, 2.0, 0.1, 0.36, 'Schnittholz', r=0.35, n=2)
        for sx in (-1.8, 1.4):
            for sz in (-1.4, 1.4):
                t.zylinder((x + sx, yw - 0.6, zz + sz), (x + sx, 0.9, zz + sz), 0.17, 'Borke', segs=6)
        a, b = V((x + 1.0, 0.6, zz)), V((x + 5.8, 4.4, zz + 0.2))
        t.rohr([a, (a + b) / 2 + V((-0.3, 0.6, 0)), b], [0.16, 0.12, 0.06], 'Schilf', n=5)
        o = (b.x, yw + 0.15, b.z)
        k_ = Teil('angelkorken', ursprung=o, leben=[dict(art='schweb', hub=0.16, periode=1.5), dict(art='nah', tut='flieh', hub=-0.7, weg=[0, 0, 0], radius=14, dauer=1.2)])
        k_.rohr([(b.x, b.y - 0.1, b.z), (b.x, yw + 0.3, b.z)], 0.035, 'FalterWeiss', n=3)
        k_.kugel(o, 0.42, 'Wimpel1', segs=8, ringe=5); k_.kugel((o[0], o[1] - 0.12, o[2]), 0.43, 'Weiss', segs=8, ringe=5, skala=(1, 0.8, 1))
        t.dreh(x - 1.6, zz - 0.9, [(0, 0.36), (0.5, 0.36), (0.6, 1.3), (0.5, 1.3), (0, 0.7)], 'Zink', segs=10)
    # Schwertlilien, Seegras und bemooste Steine dort, wo über dem Wasser Luft ist
    for u in (-0.9, -0.72, 0.6, 0.86, 0.94):
        p = platz(cx + hb * u, nord, 1.1, 15)
        if p:
            z.blueten.append(tuple(iris(t, p[0], yw, p[1], rnd.uniform(9, 13), rnd)))
    for u in (-0.5, -0.05, 0.45):
        p = platz(cx + hb * u, nord + 3, 1.5, 3)
        if p:
            stein(t, (p[0], yw + 0.2, p[1]), (1.5, 0.9, 1.1), 'Naturstein2', rnd, dreh=u * 5, segs=9, ringe=6)
            t.kugel((p[0] + 0.2, yw + 0.85, p[1]), 0.95, 'Moos', segs=8, ringe=4, skala=(1, 0.4, 0.8))
    # Libelle: steht mal hier, mal dort über dem Wasser
    ziele = [(cx + hb * u, 5.0 + w, nord + 0.6 * s) for u, w, s in ((-0.6, 0.5, 1), (-0.2, 2.2, -1), (0.15, 0.4, 1), (0.55, 2.4, -1), (0.2, 1.0, 1))]
    libelle(z, flugbahn(z, ziele, rad=2.6, hub=1.5))
    knoten('teichglitzern', (cx - hb * 0.2, yw + 0.6, nord), dict(art='teilchen', sorte='funkeln', farbe='#fff6d8', weit=26, menge=1.4, groesse=0.8))


def szene_hauswand(z):
    """Kletterrose am Spalier, Efeu an der Hausecke, Kranz an der Tür, Hut am Haken, Mauseloch im Sockel, Licht im Fenster."""
    t = z.waende['n']
    rnd = random.Random(71)
    D = RAND
    tisch, terr, gh = z.finde('gartentisch'), z.finde('terrasse'), z.finde('gerätehaus')
    tl = tisch['x'] - 30
    h0 = terr['h']
    # Kletterrose: Spalier links der Tür, Triebe wachsen über den Türsturz
    x0, x1, y1 = tl - 36, tl - 9, 112.0
    for k in range(4):
        u = x0 + (x1 - x0) * k / 3
        t.klotz(u, 1.6, 0.5, 0.35, h0, y1, 'Weisslack', n=0)
    for k in range(8):
        yy = h0 + 8 + k * 13
        t.klotz((x0 + x1) / 2, 2.2, (x1 - x0) / 2 + 2, 0.3, yy - 0.5, yy + 0.5, 'Weisslack', n=0)
    triebe = []
    for k in range(5):
        fx = (x0 + x1) / 2 + (k - 2) * 3
        ziel = (x0 + (x1 - x0) * (k + 0.5) / 5)
        pts = [V((fx + (ziel - fx) * (i / 9) + 3.0 * math.sin(i * 0.9 + k * 1.7), h0 + (y1 - h0) * i / 9 * (0.75 + 0.07 * k), 3.0 + 0.5 * math.sin(i * 1.7 + k))) for i in range(10)]
        triebe.append(pts)
    bogen = [V((x1 - 4 + (tl + 74 - x1) * u, 96 + 27 * min(1, u * 4) ** 0.5 - 5 * u + 1.5 * math.sin(u * 14), 3.2)) for u in [i / 16 for i in range(17)]]
    triebe += [bogen, [p + V((2, 3.5 + 1.2 * math.sin(i), 0.4)) for i, p in enumerate(bogen[:13])]]
    for pts in triebe:
        ranke(t, pts, 0.65, 'Borke', n=4)
        for a, b in zip(pts, pts[1:]):
            for i in range(3):
                p = a + (b - a) * (i / 3) + V((rnd.uniform(-2.6, 2.6), rnd.uniform(-2.4, 2.4), rnd.uniform(0.2, 1.4)))
                w = rnd.uniform(0, 6.28)
                blatt(t, p, (math.cos(w), math.sin(w), 0.35), rnd.uniform(3.4, 4.9), rnd.uniform(1.3, 1.8), ('Blatt', 'BlattTief', 'BlattHell')[i % 3], oben=(0, 0.3, 1), wolb=0.35)
            if rnd.random() < 0.42:
                p = a + (b - a) * rnd.random() + V((rnd.uniform(-2.5, 2.5), rnd.uniform(-2, 2), 2.0))
                rosenbluete(t, p, rnd.uniform(2.0, 2.9), 'Rose' if rnd.random() < 0.6 else 'RoseHell', normal=(rnd.uniform(-0.4, 0.4), 0.25, 1), dreh=rnd.uniform(0, 6))
    # Efeu an der linken Hausecke und zwischen den Fenstern unterm Dach
    def efeu_feld(xa, ya, breite, hoch, anzahl, spitz=1.0):
        for k in range(anzahl):
            v = rnd.random() ** 0.8
            b = breite * (1 - v * spitz * 0.75) * (0.85 + 0.15 * math.sin(v * 17))
            p = V((xa + rnd.uniform(-b, b), ya + hoch * v, rnd.uniform(0.4, 1.7)))
            efeublatt(t, p, (rnd.uniform(-0.5, 0.5), 0.35, 1), rnd.uniform(1.7, 2.9), 'EfeuHell' if rnd.random() < 0.3 else 'Efeu', dreh=rnd.uniform(-0.6, 0.6))
    efeu_feld(-6, 0, 13, 150, 180)
    efeu_feld(gh['x'] + gh['b'] / 2 + 12, 0, 12, 128, 105)
    # Türkranz und Strohhut
    kx = tisch['x'] + 15
    for k in range(34):
        a = 2 * PI * k / 34
        p = V((kx + math.cos(a) * 5, h0 + 78 + math.sin(a) * 5, -1.2))
        blatt(t, p, (-math.sin(a) + 0.5 * math.cos(a) * (-1) ** k, math.cos(a) + 0.5 * math.sin(a) * (-1) ** k, 0.5), 3.0, 0.8, ('Efeu', 'BlattHell')[k % 2], oben=(0, 0, 1))
        if k % 5 == 0:
            rosenbluete(t, p + V((0, 0, 0.7)), 1.3, 'RoseHell', dreh=k)
    t.rohr([(kx + math.cos(a) * 5, h0 + 78 + math.sin(a) * 5, -1.5) for a in [2 * PI * k / 20 for k in range(21)]], 0.7, 'Borke', n=5, deckel=False, seite=(0, 0, 1))
    # Mauseloch im Steinsockel zwischen Terrasse und Gerätehaus
    mx = z.maus_x
    if mx:
        platte(t, bogenform(2.7, 5.6, 9, y0=0.3), 1.2, 1.75, 'Naturstein3')
        t.bm.verts.ensure_lookup_table()
        for v in list(t.bm.verts)[-2 * (2 + 10):]:
            v.co.x += mx
        li = Teil('mauseloch', ursprung=(mx, 3, 1.8), leben=[dict(art='licht', wie='flacker', von=0.6, bis=1), dict(art='schein', wie='flacker', farbe='#ffbe66', groesse=13, staerke=0.35)])
        with Lokal(li, (mx, 0, 0)):
            platte(li, bogenform(2.0, 4.8, 9, y0=0.35), 1.72, 1.8, 'Stubenlicht')
            li.klotz(-0.75, 1.95, 0.75, 0.15, 1.5, 1.7, 'Nuss', n=0)       # Tischchen, Stuhl, Bild und Regal als Schattenriss
            for u in (-1.35, -0.2):
                li.klotz(u, 1.95, 0.09, 0.12, 0.35, 1.5, 'Nuss', n=0)
            li.klotz(0.75, 1.95, 0.4, 0.14, 0.95, 1.1, 'Kissen3', n=0); li.klotz(1.1, 1.95, 0.08, 0.12, 0.35, 2.3, 'Nuss', n=0)
            li.klotz(-0.8, 1.92, 0.45, 0.08, 2.9, 3.6, 'Buch2', n=0); li.kugel((-0.75, 1.95, 1.95), 0.26, 'Weiss', segs=7, ringe=4)
        d = Teil('mausvorplatz', ursprung=(mx, 0, 4))
        d.klotz(mx, 6.9, 1.9, 1.0, 0.24, 0.42, 'Kissen3', r=0.2, n=1)
        d.zylinder((mx + 3.6, 0, 7.0), (mx + 3.6, 2.2, 7.0), 0.13, 'Schnittholz', segs=5)
        d.klotz(mx + 3.6, 7.0, 0.5, 0.8, 2.1, 3.0, 'Wimpel4', r=0.15, fo=0.35, n=2)
        for k in range(3):
            d.kugel((mx - 3.4 + 0.5 * k, 0.5, 6.6 + 0.8 * (k % 2)), 0.42, 'Kaese' if 'Kaese' in MAT else 'Bluetengelb', segs=7, ringe=4)
    # Warm erleuchtetes Fenster und Schein der Außenlampe
    fx = tisch['x'] + 30 + 50
    f = Teil('fensterlicht', ursprung=(fx, 88, -4.8), leben=dict(art='licht', wie='puls', von=0.72, bis=1.0, periode=7))
    for sx in (-1, 1):
        for y0_, y1_ in ((57, 86.8), (88.2, 118)):
            f.quader(fx + (0.8 if sx > 0 else -16.8), fx + (16.8 if sx > 0 else -0.8), y0_, y1_, -4.95, -4.9, 'Stubenlicht')
    for sx in (-1, 1):       # Vorhänge und eine Topfpflanze als Umriss dahinter
        for i in range(4):
            f.klotz(fx + sx * (16 - i * 1.8), -4.75, 0.9, 0.12, 57, 118, 'Vorhang', n=0)
    f.dreh(fx - 5, -3.9, [(0, 57), (2.0, 57), (2.6, 61)], 'Terrakotta', segs=12)
    for k in range(9):
        a = -1.3 + k * 0.33
        blatt(f, (fx - 5, 61, -3.6), (math.sin(a), math.cos(a) + 0.3, 0.15), 8.5, 1.5, 'BlattTief' if k % 2 else 'Blatt', oben=(0, 0, 1))
    knoten('aussenlampe', (tisch['x'] + 44, 117.5, 7.2), dict(art='schein', farbe='#ffcb7a', groesse=34, staerke=0.42), dict(art='teilchen', sorte='staub', menge=0.5, weit=7, auf=0.3))


def szene_licht_terrasse(z):
    """Lichterkette von der Hauswand zu zwei Pfosten und zurück; vier Lampengruppen atmen versetzt."""
    terr = z.finde('terrasse')
    h = terr['h']
    t = Teil('lichterkette', kante=45)
    pf = []
    for x in (terr['x'] - terr['b'] / 2 + 4, terr['x'] + terr['b'] / 2 - 9):
        p = such_oben(z, terr, x, terr['z'] + terr['t'] / 2 - 4, 1.3, 105)
        if p:
            pf.append(p)
            t.zylinder((p[0], h, p[1]), (p[0], h + 104, p[1]), 0.95, 'Schnittholz', segs=10, r2=0.75)
            t.klotz(p[0], p[1], 1.7, 1.7, h, h + 0.8, 'Blech', r=0.4, n=2)
            t.kugel((p[0], h + 104.6, p[1]), 1.2, 'Messing', segs=10, ringe=6)
    y = h + 126
    wand = [(terr['x'] - terr['b'] / 2 - 8, y, 1.2), (terr['x'] - 5, y + 6, 1.2), (terr['x'] + terr['b'] / 2 + 14, y, 1.2)]
    if len(pf) < 2:
        return
    P = [wand[0], (pf[0][0], h + 103, pf[0][1]), wand[1], (pf[1][0], h + 103, pf[1][1]), wand[2]]
    for w in wand:
        t.zylinder((w[0], w[1], 0), (w[0], w[1], 1.6), 0.35, 'Schwarz', segs=6)
    gr = [Teil(f'lampen{k + 1}', ursprung=P[1], leben=dict(art='licht', wie='puls', von=0.5, bis=1.0, periode=4.2, phase=round(k / 3, 2))) for k in range(3)]
    k = 0
    for a, b in zip(P, P[1:]):
        L = (V(b) - V(a)).length
        pts = hang(a, b, L * 0.13, 14)
        t.rohr(pts, 0.19, 'Kabel', n=3, deckel=False)
        n = int(L / 10.5)
        for i in range(n):
            u = (i + 0.5) / n * 14
            j = min(13, int(u))
            q = pts[j] + (pts[j + 1] - pts[j]) * (u - j)
            t.dreh(q.x, q.z, [(0.36, q.y - 0.1), (0.46, q.y - 1.3)], 'Kabel', segs=6)
            g = gr[k % 3]
            g.dreh(q.x, q.z, [(0, q.y - 3.7), (0.85, q.y - 3.2), (1.05, q.y - 2.4), (0.4, q.y - 1.2)], 'Birne', segs=7)
            if k in (13, 23, 33):      # an dieser Birne sitzt der Lichthof der Gruppe
                g.ursprung = V((q.x, q.y - 2.5, q.z))
                g.leben.append(dict(art='schein', farbe='#ffd070', groesse=20, staerke=0.3))
            k += 1


def szene_terrasse(z, t):
    terr, tisch = z.finde('terrasse'), z.finde('gartentisch')
    h = terr['h']
    rnd = random.Random(72)
    # Topfgarten in der Ecke am Haus: Funkie, Erdbeertopf, Hortensie
    for k, (u, w, r, hoch) in enumerate(((0.44, -0.12, 6.0, 15), (0.40, 0.30, 5.0, 14), (0.02, 0.02, 4.6, 14), (0.46, 0.02, 4.4, 12))):
        p = such_oben(z, terr, terr['x'] + terr['b'] * u, terr['z'] + terr['t'] * w, r, hoch)
        if not p:
            continue
        x, zz = p
        top_h = r * 1.05
        topf(t, x, h, zz, r * 0.72, top_h, True)
        g = Teil(f'topfpflanze{k + 1}', ursprung=(x, h + top_h, zz), leben=wiegen(rnd, 1.2, 6)) if k == 1 else t
        if k == 0:
            hortensie(g, x, h + top_h - 0.8, zz, r * 0.72, rnd, 'HortensieRosa')
        elif k == 1:
            funkie(g, x, h + top_h - 0.5, zz, r * 0.85, rnd)
        elif k == 2:
            farn(g, x, h + top_h - 0.6, zz, r * 1.0, rnd, n=8)
        else:
            blumengruppe(g, x, zz, r * 0.55, rnd, ['margerite', 'korn', 'rosa'], 6, z=z, erde=False, y=h + top_h - 0.7, hoch=0.75)
    p = such_oben(z, terr, terr['x'] + terr['b'] * 0.40, terr['z'] + terr['t'] * 0.42, 3.4, 13)
    if p:
        laterne(z, 'laterne_terrasse', t, (p[0], h, p[1]), 0.4)
    p = such_oben(z, terr, tisch['x'] - 26, tisch['z'], 3.4, 13)
    if p:
        laterne(z, 'laterne_tisch', t, (p[0], h, p[1]), 0.2, 0.9, 'Kupferdach')
    # Unter dem Tisch vergessen: Bauklotzturm, Murmeln, Kreisel, Papierflieger
    p = such_oben(z, terr, tisch['x'] + 16, tisch['z'] - 10, 5.5, 13)
    if p:
        x, zz = p
        g = Teil('klotzturm', ursprung=(x, h, zz), leben=dict(art='nah', tut='wackel', achse=(1, 0, 0.5), winkel=4, radius=20, dauer=1.5, takt=2.4))
        for k, (hb_, y0, mt, dr) in enumerate(((1.7, 0, 'Wimpel4', 0.1), (1.55, 3.3, 'Wimpel2', 0.5), (1.4, 6.3, 'Wimpel1', -0.2))):
            g.klotz(x, zz, hb_, hb_, h + y0, h + y0 + hb_ * 1.93, mt, r=0.25, fo=0.2, fu=0.2, n=2, dreh=dr)
        g.dreh(x, zz, [(1.4, h + 9.0), (0, h + 11.6)], 'Wimpel3', segs=4, phase=0.6)
        for k in range(4):
            a = 0.6 + k * 1.5
            t.kugel((x + math.cos(a) * 4.3, h + 0.62, zz + math.sin(a) * 4.0), 0.6, ('Murmel1', 'Murmel2', 'Murmel3')[k % 3], segs=12, ringe=8)
    p = such_oben(z, terr, terr['x'] + 34, terr['z'] + 6, 6, 13)
    if p:                    # Kofferradio, aus dem Musik kommt
        x, zz = p
        dx, dz, _ = zur_strecke(z, x, zz, h)
        dr = blick(dx, dz)
        with Lokal(t, (x, h, zz), dr):
            t.klotz(0, 0, 5.2, 1.6, 0.2, 6.6, 'Salbei', r=0.9, fo=0.7, fu=0.5, n=3)
            t.dreh(0, 0, [(2.3, 0), (2.3, 0.35), (2.0, 0.4), (0, 0.25)], 'Seil', segs=20, achse=((-2.4, 3.2, 1.55), (0, 0, 1)))
            for r_ in (0.7, 1.3):
                t.dreh(0, 0, [(r_, 0.3), (r_ + 0.12, 0.5), (r_ + 0.24, 0.3)], 'Schnittholz', segs=18, achse=((-2.4, 3.2, 1.55), (0, 0, 1)))
            for u in (1.3, 3.7):
                t.dreh(0, 0, [(0.7, 0), (0.65, 0.6), (0, 0.7)], 'Schnittholz', segs=12, achse=((u, 2.0, 1.55), (0, 0, 1)))
            t.rohr([(-4.0, 6.4, 0), (-4.0, 8.0, 0), (4.0, 8.0, 0), (4.0, 6.4, 0)], 0.35, 'Schnittholz', n=6, seite=(0, 0, 1))
            t.rohr([(4.4, 6.3, -0.9), (6.6, 12.0, -1.6)], 0.09, 'Zink', n=4)
        o = lokal_punkt((x, h, zz), dr, (2.5, 4.4, 1.7))
        s = Teil('radio_skala', ursprung=o, leben=[dict(art='licht', wie='puls', von=0.55, bis=1.0, periode=1.1), dict(art='teilchen', sorte='noten', menge=0.8, weit=3, auf=0.8)])
        with Lokal(s, o, dr):
            s.klotz(0, 0, 1.9, 0.08, -0.55, 0.55, 'Skala', r=0.1, n=1)
            s.klotz(0.5, 0.1, 0.06, 0.06, -0.5, 0.5, 'Wimpel1', n=0)
    # Katze auf einem freien Stuhl
    for i in (2, 1, 4, 3):
        st = z.finde(f'^stuhl{i}$')
        if st:
            p = such_oben(z, st, st['x'], st['z'], 7.2, 8, rand=-0.5)
            if p:
                t.klotz(p[0], p[1], 8.4, 7.8, st['h'], st['h'] + 1.1, 'Tuch3', r=2.0, fo=0.5, fu=0.4, n=3)
                katze(z, (p[0], st['h'] + 1.1, p[1]), 1.15)
                break
    # Windspiel neben der Tür: Holzscheibe mit Klangröhren
    wx = tisch['x'] + 60
    if z.frei(wx, 9, 84, 112, r=4):
        y = 128
        z.waende['n'].rohr([(wx, y - 6, 0.2), (wx, y, 4), (wx, y, 9)], 0.3, 'Schwarz', n=5)
        w = Teil('windspiel', ursprung=(wx, y, 9), leben=[dict(art='pendel', achse=(1, 0, 0.5), winkel=5, periode=3.0), dict(art='pendel', achse=(0, 1, 0), winkel=22, periode=5.3)])
        for k in range(3):
            a = k * 2.09
            w.rohr([(wx, y, 9), (wx + math.cos(a) * 2.6, y - 5, 9 + math.sin(a) * 2.6)], 0.07, 'Seil', n=3)
        w.dreh(wx, 9, [(0, y - 5.6), (3.2, y - 5.6), (3.2, y - 5.0), (0, y - 5.0)], 'Schnittholz', segs=16)
        for k in range(6):
            a = 2 * PI * k / 6
            q = V((wx + math.cos(a) * 2.6, y - 5.6, 9 + math.sin(a) * 2.6))
            w.rohr([q, q - V((0, 1.6, 0))], 0.05, 'Seil', n=3)
            w.zylinder(q - V((0, 1.6, 0)), q - V((0, 9 + 1.2 * k, 0)), 0.42, 'Goldtaler', segs=8)
        g = w
        g.rohr([(wx, y - 5.6, 9), (wx, y - 21, 9)], 0.05, 'Seil', n=3)
        g.kugel((wx, y - 11, 9), 0.9, 'Schnittholz', segs=10, ringe=6)
        platte(g, [(wx + a, y - 23 + b) for a, b in ((0, 2.2), (1.6, 0.4), (1.1, -1.8), (0, -2.6), (-1.1, -1.8), (-1.6, 0.4))], 8.85, 9.15, 'Wimpel3')


def szene_geraetehaus(z):
    """Wetterhahn auf dem First, Lampe an der Tür, Tomaten in Kübeln, Kreidebilder auf dem Plattenweg."""
    gh = z.finde('gerätehaus')
    if not gh:
        return
    mt = re.search(r'bis h (\d+)', gh.get('details', ''))
    first = float(mt.group(1)) if mt else gh['h'] + 15
    x, zz = gh['x'], gh['z'] + gh['t'] / 2 - 4
    t = Teil('wetterfahne', kante=40)
    t.zylinder((x, first, zz), (x, first + 13, zz), 0.45, 'Schwarz', segs=8)
    for ax in ((1, 0), (0, 1)):
        t.rohr([(x - 5 * ax[0], first + 6, zz - 5 * ax[1]), (x + 5 * ax[0], first + 6, zz + 5 * ax[1])], 0.25, 'Schwarz', n=5)
        for sg in (-1, 1):
            t.kugel((x + 5 * sg * ax[0], first + 6, zz + 5 * sg * ax[1]), 0.8, 'Goldtaler', segs=9, ringe=6)
    h = Teil('wetterhahn', ursprung=(x, first + 13, zz), kante=40, leben=[dict(art='pendel', achse=(0, 1, 0), winkel=34, periode=8.5), dict(art='pendel', achse=(0, 1, 0), winkel=7, periode=1.7)])
    with Lokal(h, (x, first + 13, zz), 0.5, 1.25):
        h.rohr([(-7, 0.3, 0), (7, 0.3, 0)], 0.25, 'Schwarz', n=5)
        platte(h, [(6.4, -0.9), (8.8, 0.3), (6.4, 1.5)], -0.15, 0.15, 'Goldtaler')
        platte(h, [(-6.2, 0.3), (-7.6, 1.6), (-8.8, 1.6), (-7.6, 0.3), (-8.8, -1.0), (-7.6, -1.0)], -0.15, 0.15, 'Goldtaler')
        platte(h, [(-0.5, 0.4), (0.6, 0.4), (0.7, 1.9), (2.1, 2.8), (2.9, 4.6), (2.9, 6.2), (3.5, 6.9), (4.4, 6.9), (3.5, 7.5), (2.9, 8.2), (1.9, 8.0), (1.4, 6.9), (0.9, 5.4), (-0.6, 4.9),
                   (-1.7, 5.7), (-2.4, 7.3), (-3.9, 7.9), (-5.2, 6.9), (-4.6, 6.3), (-5.4, 5.3), (-4.4, 4.9), (-4.6, 3.9), (-3.0, 3.1), (-1.4, 2.0), (-0.6, 1.8)], -0.22, 0.22, 'Kupferdach')
        platte(h, [(1.6, 7.9), (1.4, 9.2), (2.1, 8.7), (2.5, 9.5), (2.9, 8.7), (3.5, 9.0), (3.1, 8.0)], -0.28, 0.28, 'Wimpel1')
        platte(h, [(3.0, 6.9), (3.5, 6.7), (3.3, 5.6), (2.9, 5.9)], -0.28, 0.28, 'Wimpel1')
    # Tomaten in Kübeln vor der sonnigen Seite
    rnd = random.Random(73)
    k = 0
    for wx, wz in ((gh['x'] - gh['b'] * 0.1, gh['z'] + gh['t'] / 2 + 12), (gh['x'] + gh['b'] * 0.38, gh['z'] + gh['t'] / 2 + 10)):
        p = such_platz(z, wx, wz, 5.0, 30)
        if p:
            k += 1
            to = Teil(f'tomaten{k}', ursprung=(p[0], 5, p[1]), leben=wiegen(rnd, 0.8, 5))
            topf(z.deko, p[0], 0, p[1], 4.0, 6.2, True)
            tomatenstaude(to, p[0], 4.4, p[1], 19, rnd)
    # Kreide auf den Gehwegplatten: Sonne, Herz, Blume, Kringel
    pw = z.finde('plattenweg')
    if pw:
        d = z.deko
        y = max(pw['h'], 0.6) + 0.04
        def strich(pts, mt, b=0.28):
            for a, c in zip(pts, pts[1:]):
                a, c = V((a[0], y, a[1])), V((c[0], y, c[1]))
                s = V((-(c - a).z, 0, (c - a).x)).normalized() * b
                flaeche(d, [a - s, a + s, c + s, c - s], mt)
        s = pw['b'] / 5
        for i in range(4):
            px = pw['x'] - pw['b'] / 2 + s * (i + 0.5)
            pz = pw['z']
            kreis = lambda r, n=16: [(px + math.cos(2 * PI * k / n) * r, pz + math.sin(2 * PI * k / n) * r) for k in range(n + 1)]
            if i == 0:
                strich(kreis(1.9), 'Kreide2')
                for k in range(8):
                    a = k * PI / 4
                    strich([(px + math.cos(a) * 2.6, pz + math.sin(a) * 2.6), (px + math.cos(a) * 4.2, pz + math.sin(a) * 4.2)], 'Kreide2')
            elif i == 1:
                strich([(px + 0.21 * 16 * math.sin(a) ** 3, pz - 0.21 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))) for a in [2 * PI * k / 24 for k in range(25)]], 'Kreide1', 0.32)
            elif i == 2:
                strich([(px + math.cos(a) * (2.4 + 1.3 * math.cos(5 * a)), pz + math.sin(a) * (2.4 + 1.3 * math.cos(5 * a))) for a in [2 * PI * k / 40 for k in range(41)]], 'Kreide3')
                strich(kreis(0.7, 10), 'Kreide2')
            else:
                strich([(px + math.cos(a) * a * 0.24, pz + math.sin(a) * a * 0.24) for a in [k * 0.45 for k in range(36)]], 'Kreide4')


def szene_hochbeet(z):
    """Auf dem Hochbeet: Regenwurm, der sich wegduckt, Schnecke, Windrad, Marienkäfer, Schildchen aus Bildern."""
    hb = z.finde('hochbeet')
    if not hb:
        return
    h = hb['h']
    z.kram_oben = z.__dict__.get('kram_oben', []) + [(x, zz, 4.8, h) for x, zz, _ in getattr(z, 'salat', [])]
    p = such_oben(z, hb, hb['x'] - 6, hb['z'], 1.6, 5, rand=3.2)
    if p:
        o = (p[0], h, p[1])
        w = Teil('regenwurm', ursprung=o, leben=[dict(art='pendel', achse=(0, 0, 1), winkel=9, periode=2.1), dict(art='nah', tut='flieh', hub=-3.4, weg=[0, 0, 0], radius=17, dauer=2.4)])
        w.rohr([(o[0], h - 3.4, o[2]), (o[0], h, o[2]), (o[0] + 0.3, h + 1.3, o[2]), (o[0] + 1.1, h + 2.3, o[2]), (o[0] + 2.0, h + 2.2, o[2] + 0.2)], [0.42, 0.42, 0.46, 0.42, 0.2], 'FingerhutHell', n=8)
        z.deko.dreh(o[0], o[2], [(1.5, h - 0.02), (0.9, h + 0.35), (0.5, h + 0.3)], 'Erde', segs=12)
    p = such_oben(z, hb, hb['x'], hb['z'] + hb['t'] * 0.32, 2.4, 16, rand=3.2)
    if p:
        dx, dz, _ = zur_strecke(z, p[0], p[1], h)
        windrad(z, 'windrad_hochbeet', z.deko, p[0], p[1], 11.0, dx, dz, ['Wimpel1', 'Wimpel2', 'Papierweiss'], 3.0, y0=h)
    for u, w, bild in ((-0.3, -0.36, 'Salat'), (0.3, 0.1, 'KohlrabiLila'), (-0.3, 0.38, 'Ringelblume')):
        p = such_oben(z, hb, hb['x'] + hb['b'] * u, hb['z'] + hb['t'] * w, 1.4, 5, rand=3.0)
        if p:                # Pflanzschild: nur ein gemalter Farbklecks, keine Schrift
            dx, dz, _ = zur_strecke(z, p[0], p[1], h)
            with Lokal(z.deko, (p[0], h, p[1]), blick(dx, dz)):
                z.deko.klotz(0, 0, 0.3, 0.12, -1, 2.2, 'Schnittholz', n=0)
                z.deko.klotz(0, 0.1, 1.3, 0.14, 2.0, 4.2, 'Schnittholz', r=0.25, n=1)
                stern(z.deko, (0, 3.1, 0.32), 0.85, 0.55, 6, bild, normal=(0, 0, 1))
                stern(z.deko, (0, 3.1, -0.12), 0.85, 0.55, 6, bild, normal=(0, 0, -1))


def szene_beete(z):
    """Blumeninseln überall, wo Platz ist: Hecke (Schatten), Südzaun (Sonne), Wiese und Streckenränder."""
    rnd = random.Random(74)
    B, T = z.B, z.T
    d = z.deko_beete
    te = z.finde('^teich')
    lebendig = 0
    # Schattenbeet an der Hecke: Farne, Funkien, Fingerhut
    zz = 40.0
    k = 0
    while zz < T - 8:
        r = (5.2, 4.6, 5.0)[k % 3]
        p = such_platz(z, 5.5, zz, r, 14 if k % 3 == 2 else 9, rand=0.5, weit=8, passt=lambda px, pz: px < 14)
        if p:
            if k % 3 == 0:
                g = Teil(f'farn{k}', ursprung=(p[0], 0, p[1]), leben=wiegen(rnd, 1.6, 6)) if k == 9 else d
                farn(g, p[0], 0, p[1], 7.0, rnd)
            elif k % 3 == 1:
                funkie(d, p[0], 0, p[1], 5.2, rnd)
            else:
                blumengruppe(d, p[0], p[1], 3.6, rnd, ['finger', 'finger', 'gras'], 3, z=z)
            zz = max(zz, p[1]) + r * 2.4
        else:
            zz += 5
        k += 1
    # Sonnenbeet am Südzaun: Mohn, Margeriten, Kornblumen, Hortensien
    x = 14.0
    k = 0
    while x < B - 20:
        gross = k % 6 == 2
        r = 5.6 if gross else 4.8
        p = such_platz(z, x, T - 6.0, r, 13 if gross else 11, rand=0.5, weit=7, passt=lambda px, pz: pz > T - 13)
        if p:
            if gross:
                g = Teil(f'hortensie{k}', ursprung=(p[0], 0, p[1]), leben=wiegen(rnd, 0.9, 5, 22)) if False else d
                z.blueten += [tuple(q) for q in hortensie(g, p[0], 0, p[1], 6.2, rnd, ('Hortensie', 'HortensieRosa', 'HortensieWeiss')[(k // 6) % 3])]
            else:
                leb = k % 3 == 1 and lebendig < 1
                g = Teil(f'beet{k}', ursprung=(p[0], 0, p[1]), leben=wiegen(rnd, 1.8, 8, 20)) if leb else d
                lebendig += leb
                blumengruppe(g, p[0], p[1], 4.6, rnd, (['mohn', 'korn', 'margerite'], ['margerite', 'rosa', 'gras'], ['mohn', 'mohn', 'gelb'], ['korn', 'rosa', 'gelb'])[k % 4], 6, z=z)
            x = max(x, p[0]) + r * 3.2
        else:
            x += 6
        k += 1
    # Inseln auf der Wiese und an den Streckenrändern
    vt = z.finde('vogeltr')
    wo = [(vt['x'] + 9, vt['z'] + 3, 4.0), (vt['x'] - 9, vt['z'] + 5, 4.0), (te['x'] + 30, te['z'] - 30, 4.2), (te['x'] - 72, te['z'] - 45, 4.4),
          (te['x'] + 80, te['z'] + 22, 4.0), (B * 0.72, T * 0.42, 4.2), (te['x'] + 20, te['z'] + 39, 3.6),
          (B * 0.79, T * 0.93, 4.4), (B - 9, T * 0.33, 4.2), (te['x'] + 62, te['z'] + 38, 3.8)]
    for k, (x, zz, r) in enumerate(wo):
        p = such_platz(z, x, zz, r + 1.3, 10, weit=26)
        if not p:
            continue
        leb = k in (0, 5)
        g = Teil(f'wiesenblumen{k}', ursprung=(p[0], 0, p[1]), leben=wiegen(rnd, 1.8, 9, 19)) if leb else d
        blumengruppe(g, p[0], p[1], r * 0.85, rnd, (['margerite', 'korn', 'gras'], ['mohn', 'margerite', 'gelb'], ['rosa', 'korn', 'margerite'])[k % 3], 6, z=z, erde=k % 2 == 0)
    # Pusteblumen mit davonfliegenden Schirmchen
    p = such_platz(z, te['x'] + 78, te['z'] - 52, 2.6, 9)
    if p:
        for i in range(3):
            pusteblume(d, p[0] + (i - 1) * 1.7, p[1] + 0.9 * (i % 2), 5 + 1.3 * i, rnd)


def szene_kleines(z):
    """Alles Übrige: Vogelnest, Kürbisse, Solarleuchten, Windräder, Fähnchen, Vögel, Netz, Leuchtkäfer, fallende Blätter."""
    rnd = random.Random(75)
    B, T = z.B, z.T
    t = z.deko
    te, vt, hb, gh = z.finde('^teich'), z.finde('vogeltr'), z.finde('hochbeet'), z.finde('gerätehaus')
    if 'buchs' in z.plan:
        x, zz, _ = z.plan['buchs']
        bu = Teil('buchs', ursprung=(x, 0, zz))
        buchskugel(bu, x, zz, 6.4, rnd)
        nest(bu, x, 11.0, zz, rnd)
        vogel_teil('vogel_nest', (x + 3.0, 11.6, zz + 1.0), 2.8, 'Federbraun', 'Federrot', (-6, 0, 6), radius=30, hub=10, gr=0.8)
    if 'kuerbis' in z.plan:
        x, zz, _ = z.plan['kuerbis']
        k_ = Teil('kuerbisbeet', ursprung=(x, 0, zz), kante=75)
        k_.dreh(x, zz, [(9.0, -0.1), (8.0, 0.35), (0, 0.6)], 'Erde', segs=18, welle=(0.06, 4))
        for u, w, r, mt in ((-2.0, -1.5, 5.0, 'Kuerbis'), (5.2, 2.4, 3.0, 'KuerbisHell'), (-3.4, 5.4, 2.3, 'Kuerbis')):
            kuerbis(k_, x + u, 0.2, zz + w, r, rnd, mt)
        pts = [V((x + math.cos(a) * (3 + a * 0.75), 1.0 + 0.5 * math.sin(a * 3), zz + math.sin(a) * (3 + a * 0.75))) for a in [k * 0.5 for k in range(14)]]
        ranke(k_, pts, 0.36)
        for i, q in enumerate(pts[2::2]):
            a = i * 1.7
            k_.rohr([q, q + V((math.cos(a), 2.6, math.sin(a)))], 0.16, 'Stiel', n=4)
            zierblatt(k_, q + V((math.cos(a), 2.6, math.sin(a))), (math.cos(a), 0.15, math.sin(a)), 4.4, 2.4, 'Blatt', ader='BlattAder', herz=0.3, rippen=0.05, haengen=0.35)
        blatt2(k_, pts[5], (0.3, 1, 0.2), 2.4, 1.2, 'Sonnenblume', ns=3, nq=3, rund=True)
    # Solarleuchten am Plattenweg und an den schönsten Kurven
    pw = z.finde('plattenweg')
    wo = [(pw['x'] - 8, pw['z'] - 11), (pw['x'] + 26, pw['z'] + 12), (te['x'] - 20, te['z'] - 24), (vt['x'] + 21, vt['z'] + 12), (hb['x'] - 60, hb['z'] + 26)]
    n = 0
    for x, zz in wo:
        p = such_platz(z, x, zz, 1.7, 15, weit=30)
        if p:
            n += 1
            solarleuchte(z, f'solar{n}', t, p[0], p[1], rnd.uniform(7.5, 9.5))
    for k, (x, zz, h, f) in enumerate(((te['x'] + 34, te['z'] + 38, 11, ['Wimpel4', 'Papierweiss', 'Wimpel2']), (vt['x'] + 13, vt['z'] - 15, 13, ['Wimpel2', 'Wimpel1', 'Wimpel3']))):
        p = such_platz(z, x, zz, 3.6, 18, weit=30)
        if p:
            dx, dz, _ = zur_strecke(z, p[0], p[1])
            windrad(z, f'windrad{k + 1}', t, p[0], p[1], h, dx, dz, f, 3.8, tempo=2.2 + 0.7 * k)
    # Karofähnchen und Eichelmännchen am Streckenrand
    n = 0
    for k in range(400):
        px, pz, py, hbr = z.sp[(k * 997) % len(z.sp)]
        if py > 1 or n >= 6:
            continue
        a = rnd.uniform(0, 6.28)
        x, zz = px + math.cos(a) * (hbr + 2.6), pz + math.sin(a) * (hbr + 2.6)
        if frei_boden(z, x, zz, 1.9, y1=8, rand=2) and all(math.hypot(x - kx, zz - kz) > kr + 1.5 for kx, kz, kr in z.kram):
            z.kram.append((x, zz, 9 if n % 2 == 0 else 5))
            dx, dz, _ = zur_strecke(z, x, zz)
            if n % 2 == 0:
                zielfahne(t, x, 0, zz, blick(dx, dz), 5.5, None if n % 4 == 0 else [('Wimpel1', 'Wimpel2', 'Wimpel4')[n % 3]])
            else:
                eichelmann(t, x, 0, zz, blick(dx, dz), rnd)
            n += 1
    # Vogel an der Tränke
    r = min(vt['b'], vt['t']) / 2
    vogel_teil('vogel_traenke', (vt['x'] + 0.3, vt['h'] + 0.05, vt['z'] + r * 0.9), -PI / 2 + 0.25, 'Federrot', 'Pilzstiel', (8, 0, 6), radius=40, hub=11, gr=0.75, picken=True)
    # Marienkäfer umrundet den Rand der Vogeltränke
    ring = [[round(vt['x'] + math.cos(2 * PI * k / 14) * r * 0.93, 2), vt['h'] + 0.02, round(vt['z'] + math.sin(2 * PI * k / 14) * r * 0.93, 2)] for k in range(14)]
    ma = Teil('kaefer_runde', ursprung=ring[0], leben=dict(art='bahn', punkte=ring[::-1], tempo=1.0))
    marienkaefer(ma, ring[0], 0)
    # Netz mit Tautropfen zwischen Zaunlatten am Hochbeet, Wimpelkette am Südzaun, Efeu am Ostzaun
    spinnennetz(z.waende['o'], (B + 3.0, 43, hb['z'] + 9), (0, 0, 1), (0, 1, 0), 4.6)
    for i in range(4):
        a, b = B * (0.06 + 0.23 * i), B * (0.06 + 0.23 * (i + 1))
        wimpel(z.waende['s'], hang((a, 45, T + 2.9), (b, 45, T + 2.9), 7, 10), ['Wimpel1', 'Wimpel2', 'Wimpel3', 'Wimpel4'], gr=1.35)
    for k in range(110):
        v = rnd.random() ** 0.8
        g = (T * 0.30, T * 0.93)[k % 2]
        q = V((B + 3.0, 47 * v, g + rnd.uniform(-1, 1) * 17 * (1 - 0.6 * v)))
        efeublatt(z.waende['o'], q, (-1, 0.4, rnd.uniform(-0.4, 0.4)), rnd.uniform(1.6, 2.6), 'EfeuHell' if k % 3 == 0 else 'Efeu', dreh=rnd.uniform(-0.5, 0.5))
    # Leuchtkäfer im Heckenschatten und unter den Farnen, fallende Blätter, Blütenstaub
    # Zaunwinden, die durch die Hecke klettern
    for k in range(18):
        p = V((-1.2, rnd.uniform(4, 34), rnd.uniform(20, T - 6)))
        n = V((1, rnd.uniform(0.1, 0.6), rnd.uniform(-0.5, 0.5)))
        t.dreh(0, 0, [(0.2, 0), (0.6, 1.2), (1.9, 1.9)], ('FalterWeiss', 'VioletHell', 'Kornblume')[k % 3], segs=8, achse=(p, n))
    knoten('leuchtkaefer1', (7, 3, te['z'] - 25), dict(art='teilchen', sorte='gluehwuermchen', weit=15, menge=1.1))
    knoten('leuchtkaefer2', (9, 3, T * 0.93), dict(art='teilchen', sorte='gluehwuermchen', weit=13, menge=0.9))
    knoten('heckenlaub', (4, 55, T * 0.45), dict(art='teilchen', sorte='blaetter', weit=18, auf=2.0, menge=0.9))
    knoten('bluetenstaub', (te['x'], 5, te['z'] - 48), dict(art='teilchen', sorte='pollen', weit=55, menge=1.4))
    # Der Wasserhahn tropft, unten steht eine Pfütze mit Wellenring
    if getattr(z, 'wasserhahn', None):
        wx, wy, wz = z.wasserhahn
        knoten('tropfen', (wx - 0.9, wy - 0.6, wz + 0.2), dict(art='teilchen', sorte='tropfen', menge=0.75, auf=1.05))
        scheibe_flach(t, wx - 0.9, 0.34, wz + 0.4, 2.4, 'Wasser', n=16, rx=1.25)
        pf = Teil('pfuetzenring', ursprung=(wx - 0.9, 0.4, wz + 0.4), leben=dict(art='puls', von=0.35, bis=1.15, periode=1.1))
        ring_flach(pf, wx - 0.9, 0.4, wz + 0.4, 1.4, 1.6, 'Wasserring', 18)
    # Flaschenpost im Gras am Teich
    p = such_platz(z, te['x'] + te['b'] / 2 + 26, te['z'] + 8, 3.6, 4, weit=40)
    if p:
        with Lokal(t, (p[0], 1.2, p[1]), 0.7, 0.9, kipp=((0, 0, 1), PI / 2 - 0.08)):
            t.dreh(0, 0, [(0, -3.2), (1.15, -3.2), (1.25, -2.8), (1.25, 1.2), (0.5, 2.4), (0.48, 3.8), (0.6, 3.8)], 'Glas', segs=14)
            t.dreh(0, 0, [(0, 3.4), (0.45, 3.4), (0.5, 4.5), (0, 4.5)], 'Schnittholz', segs=10)
            t.zylinder((0, -2.6, 0), (0, 1.0, 0), 0.55, 'Papier', segs=10)
            t.zylinder((0, -1.0, 0), (0, -0.6, 0), 0.6, 'Wimpel1', segs=10)


def szene_flieger(z):
    """Schmetterlinge und Hummeln besuchen echte Blüten; ihre Bahnen steigen über alle Fahrbahnen."""
    bl = [b for b in z.blueten if b[1] < 22]
    if len(bl) < 12:
        return
    te, vt = z.finde('^teich'), z.finde('vogeltr')
    def nahe(x, zz, n, weit, saat):
        rnd = random.Random(saat)
        l = [b for b in bl if math.hypot(b[0] - x, b[2] - zz) < weit]
        if len(l) < 4:
            l = sorted(bl, key=lambda b: math.hypot(b[0] - x, b[2] - zz))[:12]
        aus = []
        for vorrat in (l, sorted(bl, key=lambda b: math.hypot(b[0] - x, b[2] - zz))[:30]):   # zu wenige Blüten in der Nähe: weiter schauen
            for _ in range(200):
                b = rnd.choice(vorrat)
                if len(aus) < n and all(math.hypot(b[0] - c[0], b[2] - c[2]) > 7 for c in aus):
                    aus.append(b)
        aus.sort(key=lambda b: math.atan2(b[2] - zz, b[0] - x))
        return aus
    for k, (name, x, zz, weit, mt, tempo) in enumerate((('falter_gelb', te['x'], te['z'] - 45, 75, 'FalterGelb', 11), ('falter_blau', vt['x'], vt['z'] + 5, 60, 'FalterBlau', 13),
                                                        ('falter_orange', te['x'] + 60, z.T - 6, 90, 'FalterOrange', 12))):
        zi = nahe(x, zz, 5, weit, 80 + k)
        if len(zi) >= 3:
            schmetterling(z, name, flugbahn(z, zi), mt, tempo, takt=0.34 + 0.05 * k, gr=1.2 + 0.1 * (k % 2))
    for k, (x, zz, weit) in enumerate(((te['x'] - 30, z.T - 6, 60), (vt['x'], vt['z'], 45), (z.B * 0.75, z.T * 0.85, 60))[:2]):
        zi = nahe(x, zz, 4, weit, 90 + k)
        if len(zi) >= 3:
            hummel_teil(z, f'hummel{k + 1}', flugbahn(z, zi, rad=1.6, hub=3.0, ruhe=1.2), 9 + k)


# ------------------------------------------------------------------ 8. Alles zusammen
def leben_und_deko(z):
    z.deko = Teil('deko_boden', kante=45)
    z.deko_beete = Teil('deko_beete', kante=50)
    szene_zwergenhaus(z)
    szene_picknick(z)
    szene_waesche(z)
    szene_sprenger(z, z.deko)
    szene_baustelle(z)
    szene_feuer(z)
    szene_schneckenrennen(z)
    szene_tribuene(z)
    szene_pilze(z)
    szene_igel(z)
    szene_schatz(z)
    szene_teich(z)
    szene_hauswand(z)
    szene_licht_terrasse(z)
    szene_terrasse(z, z.deko)
    szene_geraetehaus(z)
    szene_hochbeet(z)
    szene_beete(z)
    szene_kleines(z)
    szene_flieger(z)
    if os.environ.get('GARTEN_DEBUG'):
        for k, (x, zz, r) in z.plan.items():
            print(f'    Szene {k}: {x:.0f}, {zz:.0f} (r {r})')
        for t in Teil.alle:
            if t.leben:
                print(f'    lebt: {t.name} bei', [round(c) for c in t.ursprung], len(t.bm.faces))
