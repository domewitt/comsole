# -*- coding: utf-8 -*-
"""
Fernlenker 3.0 – Zimmer als liebenswertes 3D-Modell, prozedural in Blender gebaut.

Aufruf (Blender 5.x als Python-Modul):
    python raum.py wohnzimmer                 # Daten holen, bauen, GLB exportieren, drei Bilder rendern
    python raum.py wohnzimmer --ohne-render   # nur bauen und exportieren
    python raum.py wohnzimmer --probe         # kleine, schnelle Probebilder (probe-<zimmer>-*.png)
    python raum.py wohnzimmer --nur auto      # nur ein Bild (ueberblick | auto | detail, mit Komma trennbar)
    python raum.py wohnzimmer --alte-daten    # exportiere.mjs nicht neu ausführen

Die Zimmerdaten (Größe, Decke, Möbel, Strecken) kommen zur Laufzeit aus
werkzeug/fernlenker-zimmer/vorschau/daten.json (erzeugt von exportiere.mjs).

Koordinaten: Alles wird in SPIELKOORDINATEN gebaut (x rechts, y oben, z im Plan nach unten,
1 Einheit = 2 cm). Beim Anlegen der Blender-Objekte wird (x, y, z) -> Blender (x, -z, y)
umgerechnet; der glTF-Export (+Y oben) ergibt dann wieder genau die Spielkoordinaten.

Bausteine (alle Maße in Spielkoordinaten):
    Teil.klotz      Quader mit runden Ecken im Grundriss und runden Kanten oben/unten (Loft aus Ringen)
    Teil.dreh       Drehkörper um eine senkrechte Achse (Töpfe, Vasen, Beine, Tassen), optional gerippt
    Teil.rohr       Schlauch entlang eines Polygonzugs (Kabel, Wollfaden, Stiele)
    Teil.kugel      Kugel/Ellipsoid
    Teil.kissen     Superellipsoid (Kissen, Polster)
    Rahmen          lokales Möbel-Koordinatensystem: u = Breite, w = Tiefe (+w = Rückseite)
    frei()          ist eine Stelle frei von Strecken? (Deko wird nur dort hingestellt)
Bau-Funktionen je Möbelart stehen in BAUPLAN (Zuordnung über id/name, Rückfall über die Art).
"""
import bpy, bmesh, math, os, sys, json, re, random, time, struct, subprocess
from mathutils import Vector, Matrix

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..', '..'))
ZIMMER_DIR = os.path.join(REPO, 'werkzeug', 'fernlenker-zimmer')
DATEN = os.path.join(ZIMMER_DIR, 'vorschau', 'daten.json')
V = Vector
PI = math.pi
import zlib


def hash(x):   # Pythons hash() ist bei jedem Lauf anders; Pflanzen und Kleinkram sollen aber immer gleich aussehen
    return zlib.crc32(repr(x).encode())


S2B = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))   # Spiel (x, y, z) -> Blender (x, -z, y)
ARGS = sys.argv[1:]
PROBE = '--probe' in ARGS


def srgb(h):
    h = h.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(out)


# ================================================================== Materialien
# Name -> dict(f=Farbe sRGB, r=Rauheit, m=Metall, k=Klarlack, e=(Farbe, Stärke), a=Alpha,
#              mu=prozedurales Muster (nur Render), f2=zweite Farbe fürs Muster, d=doppelseitig, s=Samtglanz)
MAT = {
    'Parkett':     dict(f='#c99263', r=0.38, k=0.25, mu='parkett', f2='#a8693a'),
    'Wand':        dict(f='#efe6d2', r=0.9, mu='tapete', f2='#e8dcc4'),
    'WandTV':      dict(f='#9db59a', r=0.9),                 # salbeigrüne Wand hinter dem Fernseher
    'Decke':       dict(f='#f6ecdc', r=0.95),
    'Leiste':      dict(f='#fbf6ec', r=0.45, k=0.2),         # Fußleiste, Fensterrahmen, Tür
    'Tuer':        dict(f='#f6efe2', r=0.4, k=0.15),
    'Messing':     dict(f='#e0b25a', r=0.25, m=1.0),
    'Glas':        dict(f='#dfeef2', r=0.05, a=0.12, k=0.0),
    'GlasTisch':   dict(f='#bfe3da', r=0.03, a=0.3, k=1.0),
    'Himmel':      dict(f='#ffd9a0', r=1.0, e=('#ffcf8f', 2.2)),
    'Vorhang':     dict(f='#e9b44c', r=0.8, s=0.6, d=True),
    'Eiche':       dict(f='#c99a62', r=0.42, k=0.35, mu='holz', f2='#a87842'),
    'EicheHell':   dict(f='#d8b07c', r=0.42, k=0.35, mu='holz', f2='#b88d5a'),
    'Nuss':        dict(f='#7a4a2c', r=0.38, k=0.45, mu='holz', f2='#5a3420'),
    'Buche':       dict(f='#c48a55', r=0.42, k=0.3, mu='holz', f2='#a06a3c'),
    'Sofa':        dict(f='#16707d', r=0.85, s=0.8, mu='stoff'),
    'SofaDunkel':  dict(f='#115a66', r=0.85, s=0.8, mu='stoff'),
    'Senf':        dict(f='#e2a52a', r=0.85, s=0.8, mu='stoff'),
    'Kissen1':     dict(f='#f08a5d', r=0.8, s=0.8, mu='stoff'),
    'Kissen2':     dict(f='#f6d27a', r=0.8, s=0.8, mu='stoff'),
    'Kissen3':     dict(f='#d9534f', r=0.8, s=0.8, mu='stoff'),
    'Kissen4':     dict(f='#9fc8b8', r=0.8, s=0.8, mu='stoff'),
    'Decke_Plaid': dict(f='#c8473b', r=0.85, s=0.9, mu='karo', f2='#f2e3c6', d=True),
    'Teppich':     dict(f='#c75b3f', r=0.95, s=1.0, mu='raute', f2='#f2dfbd'),
    'Teppichrand': dict(f='#7d3a2c', r=0.95, s=1.0),
    'Teppichband': dict(f='#f2dfbd', r=0.95, s=1.0),
    'Strick':      dict(f='#efe0c4', r=0.9, s=0.8, mu='strick'),
    'Weide':       dict(f='#c79a5b', r=0.75, mu='geflecht', f2='#94683a'),
    'Terrakotta':  dict(f='#c8643b', r=0.7),
    'Erde':        dict(f='#4a3122', r=1.0),
    'Blatt':       dict(f='#3f8a3a', r=0.45, k=0.3, d=True),
    'BlattHell':   dict(f='#5fae46', r=0.45, k=0.3, d=True),
    'Stiel':       dict(f='#4f7d33', r=0.6),
    'FicusBlatt':  dict(f='#2f7a34', r=0.22, k=0.6, d=True),   # kleine, glänzende Ficus-Blätter
    'FicusHell':   dict(f='#5a9e3c', r=0.25, k=0.6, d=True),
    'Rinde':       dict(f='#8a6a4a', r=0.8),
    'Marmor':      dict(f='#ece6dc', r=0.2, k=0.5),
    'Schirm':      dict(f='#f7e7c6', r=0.8, e=('#ffc77a', 1.2), d=True),
    'Gluehen':     dict(f='#fff1d0', r=0.5, e=('#ffd59a', 12.0)),
    'TVRahmen':    dict(f='#24262b', r=0.35, k=0.4),
    'Bildschirm':  dict(f='#101418', r=0.08, k=1.0, e=('#4a6f8f', 0.35)),
    'Kunststoff':  dict(f='#2a2c31', r=0.4, k=0.3),
    'Weiss':       dict(f='#f7f3ea', r=0.4, k=0.3),
    'Kabel':       dict(f='#1d1e22', r=0.5),
    'KabelWeiss':  dict(f='#ece8df', r=0.5),
    'Gruen':       dict(f='#55c46a', r=0.3, e=('#55ff7a', 3.0)),
    'Porzellan':   dict(f='#fbf7ef', r=0.15, k=0.8),
    'Tasse':       dict(f='#e8805f', r=0.2, k=0.8),
    'Tee':         dict(f='#7a3a14', r=0.05, k=1.0),
    'Keks':        dict(f='#d9a45b', r=0.8),
    'Kruemel':     dict(f='#c8914c', r=0.9),
    'Schoko':      dict(f='#4a2a1a', r=0.45, k=0.2),
    'Papier':      dict(f='#f3ede0', r=0.7),
    'Zeitung1':    dict(f='#e94f37', r=0.5),
    'Zeitung2':    dict(f='#3f88c5', r=0.5),
    'Zeitung3':    dict(f='#f6ae2d', r=0.5),
    'Zeitung4':    dict(f='#44af69', r=0.5),
    'Buch1':       dict(f='#c0392b', r=0.6), 'Buch2': dict(f='#2e86ab', r=0.6),
    'Buch3':       dict(f='#f2a541', r=0.6), 'Buch4': dict(f='#3b8b5a', r=0.6),
    'Buch5':       dict(f='#6c4f9e', r=0.6), 'Buch6': dict(f='#e6d3a3', r=0.6),
    'Buch7':       dict(f='#1f3a5f', r=0.6), 'Buch8': dict(f='#e07a5f', r=0.6),
    'Gold':        dict(f='#f2c14e', r=0.2, m=1.0),
    'Salbei':      dict(f='#8fb39a', r=0.5, k=0.3),       # lackierte Kommode
    'Vinyl':       dict(f='#141416', r=0.25, k=0.6),
    'Etikett':     dict(f='#f2b134', r=0.5),
    'Apfel':       dict(f='#d8342c', r=0.3, k=0.6),
    'Orange':      dict(f='#f28c28', r=0.5, k=0.3),
    'Banane':      dict(f='#f5d547', r=0.5),
    'Laeufer':     dict(f='#e8dcc4', r=0.9, s=0.6, mu='streifen', f2='#c75b3f'),
    'Keramik':     dict(f='#e9d9c2', r=0.3, k=0.6),
    'Pampas':      dict(f='#efdcbc', r=1.0, s=1.6, mu='stoff'),
    'Halm':        dict(f='#b7a36a', r=0.7, d=True),
    'Wolle':       dict(f='#e0457b', r=0.9, s=1.0),
    'Socke':       dict(f='#4a90d9', r=0.9, s=0.8, mu='ringel', f2='#f4d35e'),
    'Ringel1':     dict(f='#3f86d6', r=0.9, s=0.9, mu='stoff'),     # Ringelsocke: blau, gelb, Ferse/Spitze/Bündchen
    'Ringel2':     dict(f='#f6d15a', r=0.9, s=0.9, mu='stoff'),
    'Ringel3':     dict(f='#f4ecdc', r=0.9, s=0.9, mu='stoff'),
    'SockeBund':   dict(f='#f4ecdc', r=0.9, s=0.9, mu='strick'),
    'SockeInnen':  dict(f='#24497a', r=1.0),
    'Heizung':     dict(f='#f4f0e8', r=0.35, k=0.2),
    'Bild1':       dict(f='#f6c26b', r=0.8), 'Bild2': dict(f='#e9765b', r=0.8),
    'Bild3':       dict(f='#5b8e7d', r=0.8), 'Bild4': dict(f='#2f4858', r=0.8),
    'Bild5':       dict(f='#f3e9d2', r=0.8),
    'Stein':       dict(f='#9a8f84', r=0.7),
    'Huegel':      dict(f='#000000', r=1.0, e=('#e0a27c', 1.3)),   # Kulisse vor dem Fenster (nur Render)
    'Baumferne':   dict(f='#000000', r=1.0, e=('#b9867a', 1.0)),
    'Baumnah':     dict(f='#000000', r=1.0, e=('#8c6a6e', 0.8)),
    # Strecken-Vorschau (nicht im Export)
    'Fahrbahn':    dict(f='#3b3d42', r=0.8),
    'Bande':       dict(f='#f4f1ea', r=0.45, k=0.3),
    'Stuetze':     dict(f='#d9d2c4', r=0.6),
    'Kies':        dict(f='#d9c48f', r=1.0),
    'Turbo':       dict(f='#ffd23f', r=0.4, e=('#ffb000', 1.5)),
    'Kiste':       dict(f='#bfeaff', r=0.2, e=('#7fd8ff', 1.0)),
    'Start':       dict(f='#f4f1ea', r=0.5),
    'Rand1': dict(f='#e8453c', r=0.5), 'Rand2': dict(f='#2d7fd0', r=0.5), 'Rand3': dict(f='#2fa84f', r=0.5),
    'Rand4': dict(f='#e8a317', r=0.5), 'Rand5': dict(f='#9b4fd0', r=0.5),
}
MUSTER_LINKS = []   # (Material, Ausgang, Eingang) für den Export lösen und danach wieder verbinden


def material(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    sp = MAT[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    farbe = (*srgb(sp['f']), 1)
    b.inputs['Base Color'].default_value = farbe
    b.inputs['Roughness'].default_value = sp.get('r', 0.5)
    b.inputs['Metallic'].default_value = sp.get('m', 0.0)
    if sp.get('k'):
        b.inputs['Coat Weight'].default_value = sp['k']
        b.inputs['Coat Roughness'].default_value = 0.12
    if sp.get('s'):
        b.inputs['Sheen Weight'].default_value = sp['s'] * 0.5
        b.inputs['Sheen Tint'].default_value = (1, 0.95, 0.85, 1)
    if sp.get('e'):
        b.inputs['Emission Color'].default_value = (*srgb(sp['e'][0]), 1)
        b.inputs['Emission Strength'].default_value = sp['e'][1]
    if sp.get('a') is not None:
        b.inputs['Alpha'].default_value = sp['a']
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
    m.use_backface_culling = not sp.get('d', False) and name not in ('Glas', 'GlasTisch')
    m.diffuse_color = farbe
    if sp.get('mu'):
        m['mu'] = sp['mu']      # das Spiel zeichnet das Muster selbst nach (muster.js)
        m['f2'] = sp.get('f2', sp['f'])
        muster(m, b, sp)
    return m


def muster(m, b, sp):
    """Prozedurale Muster nur für die Renderbilder. Für den Export wird der Link in 'Base Color'
    gelöst; dann gilt die schlichte Grundfarbe sp['f']."""
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    tc = N.new('ShaderNodeTexCoord')
    mp = N.new('ShaderNodeMapping')
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    c1, c2 = (*srgb(sp['f']), 1), (*srgb(sp.get('f2', sp['f'])), 1)
    art = sp['mu']
    aus = None
    if art == 'parkett':
        # Dielen: Ziegel-Textur als Bretter (60 x 7 Einheiten = 1,2 m x 14 cm), dazu Maserung
        br = N.new('ShaderNodeTexBrick')
        br.offset = 0.37
        L.new(mp.outputs['Vector'], br.inputs['Vector'])
        br.inputs['Scale'].default_value = 1.0
        br.inputs['Brick Width'].default_value = 58.0
        br.inputs['Row Height'].default_value = 7.0
        br.inputs['Mortar Size'].default_value = 0.12
        br.inputs['Mortar Smooth'].default_value = 0.3
        br.inputs['Bias'].default_value = 0.0
        br.inputs['Color1'].default_value = c1
        br.inputs['Color2'].default_value = (*srgb('#b97a43'), 1)
        br.inputs['Mortar'].default_value = (*srgb('#6b4426'), 1)
        mp2 = N.new('ShaderNodeMapping')
        L.new(tc.outputs['Object'], mp2.inputs['Vector'])
        mp2.inputs['Scale'].default_value = (0.04, 0.9, 0.9)
        ns = N.new('ShaderNodeTexNoise')
        ns.inputs['Scale'].default_value = 3.0
        ns.inputs['Detail'].default_value = 6.0
        L.new(mp2.outputs['Vector'], ns.inputs['Vector'])
        mix = N.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 0.35
        L.new(br.outputs['Color'], mix.inputs['A'])
        rp = N.new('ShaderNodeValToRGB')
        rp.color_ramp.elements[0].color = (*srgb('#9a6a44'), 1)
        rp.color_ramp.elements[1].color = (1, 1, 1, 1)
        L.new(ns.outputs['Fac'], rp.inputs['Fac'])
        L.new(rp.outputs['Color'], mix.inputs['B'])
        aus = mix.outputs['Result']
    elif art == 'holz':
        # Maserung: lang gezogenes Rauschen, dazu ein paar weiche Jahresringe
        mp.inputs['Scale'].default_value = (0.06, 0.9, 0.9)
        ns = N.new('ShaderNodeTexNoise')
        ns.inputs['Scale'].default_value = 2.2
        ns.inputs['Detail'].default_value = 5.0
        ns.inputs['Distortion'].default_value = 0.6
        L.new(mp.outputs['Vector'], ns.inputs['Vector'])
        rp = N.new('ShaderNodeValToRGB')
        rp.color_ramp.elements[0].color = tuple(0.6 * a + 0.4 * b for a, b in zip(c2, c1))
        rp.color_ramp.elements[1].color = c1
        rp.color_ramp.elements[0].position = 0.3
        rp.color_ramp.elements[1].position = 0.65
        L.new(ns.outputs['Fac'], rp.inputs['Fac'])
        aus = rp.outputs['Color']
    elif art == 'tapete':
        wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'
        wv.inputs['Scale'].default_value = 0.08
        L.new(tc.outputs['Generated' if False else 'Object'], wv.inputs['Vector'])
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs['Vector'])
        ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'
        L.new(sep.outputs['X'], ad.inputs[0]); L.new(sep.outputs['Y'], ad.inputs[1])
        sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'
        mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 2 * PI / 9.0
        L.new(ad.outputs[0], mm.inputs[0]); L.new(mm.outputs[0], sn.inputs[0])
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.55
        L.new(sn.outputs[0], gt.inputs[0])
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        L.new(gt.outputs[0], mix.inputs['Factor'])
        mix.inputs['A'].default_value = c1; mix.inputs['B'].default_value = c2
        aus = mix.outputs['Result']
    elif art in ('raute', 'karo', 'streifen', 'ringel', 'strick', 'geflecht', 'stoff'):
        if art == 'raute':
            mp.inputs['Rotation'].default_value = (0, 0, PI / 4)
            mp4 = N.new('ShaderNodeMapping')
            mp4.inputs['Scale'].default_value = (1.0, 1.0, 1.0)
            mp.inputs['Scale'].default_value = (1.0, 1.0, 1.0)
            mpa = N.new('ShaderNodeMapping')
            mpa.inputs['Scale'].default_value = (1.0, 1.75, 1.0)
            L.new(tc.outputs['Object'], mpa.inputs['Vector'])
            L.new(mpa.outputs['Vector'], mp.inputs['Vector'])
            ck = N.new('ShaderNodeTexChecker')
            ck.inputs['Scale'].default_value = 0.13
            ck.inputs['Color1'].default_value = c1
            ck.inputs['Color2'].default_value = (*srgb('#a8402f'), 1)
            L.new(mp.outputs['Vector'], ck.inputs['Vector'])
            # feine helle Rauten-Linien
            wv = N.new('ShaderNodeTexWave')
            wv.wave_type = 'BANDS'
            wv.bands_direction = 'X'
            wv.wave_profile = 'SAW'
            mp3 = N.new('ShaderNodeMapping')
            mp3.inputs['Rotation'].default_value = (0, 0, PI / 4)
            L.new(tc.outputs['Object'], mp3.inputs['Vector'])
            mix = N.new('ShaderNodeMix')
            mix.data_type = 'RGBA'
            mix.inputs['Factor'].default_value = 0.0
            L.new(ck.outputs['Color'], mix.inputs['A'])
            mix.inputs['B'].default_value = c2
            # Linien über die Kanten des Schachbretts: |sin| klein -> Linie
            sep = N.new('ShaderNodeSeparateXYZ')
            L.new(mp.outputs['Vector'], sep.inputs['Vector'])
            def linie(achse):
                mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = PI * 0.13 * 2
                L.new(sep.outputs[achse], mm.inputs[0])
                sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'; L.new(mm.outputs[0], sn.inputs[0])
                ab = N.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; L.new(sn.outputs[0], ab.inputs[0])
                lt = N.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = 0.11
                L.new(ab.outputs[0], lt.inputs[0])
                return lt.outputs[0]
            mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
            L.new(linie('X'), mx.inputs[0]); L.new(linie('Y'), mx.inputs[1])
            mix.inputs['Factor'].default_value = 0.0
            aus = mix.outputs['Result']
            ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 4.0; ns.inputs['Detail'].default_value = 10
            L.new(tc.outputs['Object'], ns.inputs['Vector'])
            bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.6; bu.inputs['Distance'].default_value = 0.2
            L.new(ns.outputs['Fac'], bu.inputs['Height'])
            L.new(bu.outputs['Normal'], b.inputs['Normal'])
            MUSTER_LINKS.append((m, bu.outputs['Normal'], 'Normal'))
        elif art in ('karo', 'streifen', 'ringel'):
            wv = N.new('ShaderNodeTexWave')
            wv.wave_type = 'BANDS'
            wv.bands_direction = {'karo': 'X', 'streifen': 'X', 'ringel': 'X'}[art]
            wv.wave_profile = 'SIN'
            wv.inputs['Scale'].default_value = {'karo': 0.12, 'streifen': 0.09, 'ringel': 0.45}[art]
            L.new(mp.outputs['Vector'], wv.inputs['Vector'])
            lt = N.new('ShaderNodeMath'); lt.operation = 'GREATER_THAN'; lt.inputs[1].default_value = 0.75
            L.new(wv.outputs['Fac'], lt.inputs[0])
            if art == 'karo':
                wv2 = N.new('ShaderNodeTexWave'); wv2.wave_type = 'BANDS'; wv2.bands_direction = 'Y'
                wv2.inputs['Scale'].default_value = 0.12
                L.new(mp.outputs['Vector'], wv2.inputs['Vector'])
                lt2 = N.new('ShaderNodeMath'); lt2.operation = 'GREATER_THAN'; lt2.inputs[1].default_value = 0.75
                L.new(wv2.outputs['Fac'], lt2.inputs[0])
                mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
                L.new(lt.outputs[0], mx.inputs[0]); L.new(lt2.outputs[0], mx.inputs[1])
                lt = mx
            mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
            L.new(lt.outputs[0], mix.inputs['Factor'])
            mix.inputs['A'].default_value = c1
            mix.inputs['B'].default_value = c2
            aus = mix.outputs['Result']
        else:
            # Strick, Geflecht, Stoff: Farbe bleibt, nur Struktur über Bump
            if art == 'strick':
                tex = N.new('ShaderNodeTexWave'); tex.wave_type = 'RINGS'
                tex.inputs['Scale'].default_value = 1.2; tex.inputs['Distortion'].default_value = 1.0
                mp.inputs['Scale'].default_value = (1.0, 1.0, 0.25)
            elif art == 'geflecht':
                tex = N.new('ShaderNodeTexWave'); tex.wave_type = 'BANDS'; tex.bands_direction = 'Z'
                tex.inputs['Scale'].default_value = 0.9; tex.inputs['Distortion'].default_value = 0.5
            else:
                tex = N.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 1.6
                tex.inputs['Detail'].default_value = 8.0
            L.new(mp.outputs['Vector'], tex.inputs['Vector'])
            bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.25 if art == 'stoff' else 0.5
            bu.inputs['Distance'].default_value = 0.1
            L.new(tex.outputs['Fac'], bu.inputs['Height'])
            lk = L.new(bu.outputs['Normal'], b.inputs['Normal'])
            MUSTER_LINKS.append((m, bu.outputs['Normal'], 'Normal'))
            if art == 'geflecht':
                mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
                L.new(tex.outputs['Fac'], mix.inputs['Factor'])
                mix.inputs['A'].default_value = c1; mix.inputs['B'].default_value = c2
                aus = mix.outputs['Result']
    if aus is not None:
        L.new(aus, b.inputs['Base Color'])
        MUSTER_LINKS.append((m, aus, 'Base Color'))


def muster_fuer_export(an):
    """an=False: prozedurale Muster abklemmen (schlichte Grundfarbe), an=True: wieder anschließen."""
    for m, aus, eingang in MUSTER_LINKS:
        b = m.node_tree.nodes['Principled BSDF']
        if an:
            m.node_tree.links.new(aus, b.inputs[eingang])
        else:
            for l in list(b.inputs[eingang].links):
                m.node_tree.links.remove(l)


# ================================================================== Bauteile
class Teil:
    """Ein späteres Blender-Objekt. Sammelt Geometrie in einem bmesh (Spielkoordinaten, Weltlage)."""
    alle = []

    def __init__(self, name, ursprung=(0, 0, 0), sammlung='zimmer', kante=38, glatt=True, leben=None, eltern=None):
        """leben: Verhalten im Spiel, eine Liste von dict(art=…, …), siehe Abschnitt 'Leben' und LIESMICH.md.
        eltern: Name eines anderen Teils, an dem dieses hängt (Flügel am Vogel). ursprung ist trotzdem in Zimmerkoordinaten
        und zugleich der Drehpunkt; gebaut wird wie immer in Zimmerkoordinaten."""
        self.leben = [leben] if isinstance(leben, dict) else list(leben or [])
        self.eltern = eltern
        self.name, self.ursprung, self.sammlung, self.kante, self.glatt = name, V(ursprung), sammlung, kante, glatt
        self.bm = bmesh.new()
        self.bm.faces.layers.int.new('weich')   # gleich anlegen: eine neue Ebene machte vorhandene BMFace-Verweise ungültig
        self.bm.edges.layers.int.new('rund')
        self.versatz = 0
        self.mats = []
        Teil.alle.append(self)

    def weich(self, elemente):
        """Flächen (oder die Flächen an Ecken) immer weich schattieren, auch wenn der Winkel über 'kante' liegt
        (Krümel, Socke, Blätter: wenige Flächen, die trotzdem rund aussehen sollen)."""
        lay = self.bm.faces.layers.int.get('weich')
        for e in elemente:
            for f in (e.link_faces if isinstance(e, bmesh.types.BMVert) else (e,)):
                f[lay] = 1

    def mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def face(self, vs, mat):
        f = self.bm.faces.new(vs)
        f.material_index = self.mi(mat)
        return f

    # ---- Loft aus Ringen ---------------------------------------------------
    def loft(self, ringe, mat, unten=True, oben=True, mat_oben=None):
        bv = [[self.bm.verts.new(p) for p in r] for r in ringe]
        fs = []
        n = len(ringe[0])
        for i in range(len(bv) - 1):
            A, B = bv[i], bv[i + 1]
            for k in range(n):
                k1 = (k + 1) % n
                fs.append(self.face([A[k], A[k1], B[k1], B[k]], mat))
        if unten:
            fs.append(self.face(list(reversed(bv[0])), mat))
        if oben:
            fs.append(self.face(bv[-1], mat_oben or mat))
        bmesh.ops.recalc_face_normals(self.bm, faces=fs)
        return [v for r in bv for v in r]

    def klotz(self, cx, cz, hb, ht, y0, y1, mat, r=0.0, fo=0.0, fu=0.0, n=3, m=2, unten=True,
              mat_oben=None, dreh=0.0, wulst=0.0):
        """Quader: Mitte (cx, cz), halbe Breite hb (x), halbe Tiefe ht (z), von y0 bis y1.
        r = Eckradius im Grundriss, fo/fu = Rundung der oberen/unteren Kante.
        wulst > 0: die Seiten bauchen in der Mitte um wulst aus (Polster)."""
        # Jeder Klotz ist unmerklich größer als der vorige. Ohne das liegen Leisten an Rahmenecken flächengleich
        # übereinander: im Render schwarze Ecken, im Spiel Flimmern.
        # Die Höhe bleibt genau: Aufdrucke liegen nur Tausendstel über der Oberseite, und Strecken fahren darauf.
        eps = 0.01 * (self.versatz % 4)
        self.versatz += 1
        hb, ht = hb + eps, ht + eps
        prof = []
        if fu > 0:
            for k in range(m + 1):
                ph = PI / 2 * (1 - k / m)
                prof.append((fu * (1 - math.cos(ph)), y0 + fu - fu * math.sin(ph)))
        else:
            prof.append((0, y0))
        if wulst > 0:
            # Wulst bleibt im Grundriss: die Kanten rücken dafür etwas ein
            prof = [(e + wulst, y) for e, y in prof]
            ym = (y0 + fu + y1 - fo) / 2
            prof.append((0.0, ym))
        w0 = wulst if wulst > 0 else 0.0
        if fo > 0:
            for k in range(m + 1):
                ph = PI / 2 * k / m
                prof.append((w0 + fo * (1 - math.cos(ph)), y1 - fo + fo * math.sin(ph)))
        else:
            prof.append((w0, y1))
        ringe = []
        cs, sn = math.cos(dreh), math.sin(dreh)
        for e, y in prof:
            rr = rundrechteck(0, 0, hb - e, ht - e, max(r - max(e, 0), 0.03), n)
            ringe.append([V((cx + px * cs - pz * sn, y, cz + px * sn + pz * cs)) for px, pz in rr])
        return self.loft(ringe, mat, unten=unten, mat_oben=mat_oben)

    def quader(self, x0, x1, y0, y1, z0, z1, mat, unten=True):
        return self.klotz((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, y0, y1, mat, n=0, unten=unten)

    # ---- Drehkörper --------------------------------------------------------
    def dreh(self, cx, cz, profil, mat, segs=16, welle=None, achse=None, mats=None, phase=0.0):
        """profil = [(r, y)] von unten nach oben; r = 0 schließt mit einem Pol.
        welle = (Amplitude relativ, Anzahl) rippt den Umfang (Strick, Weide).
        achse = (Ursprung, Richtung) für schräge Drehkörper; y ist dann die Länge entlang der Achse."""
        if achse:
            o, a = V(achse[0]), V(achse[1]).normalized()
        else:
            o, a = V((cx, 0, cz)), V((0, 1, 0))
        h = V((0, 0, 1)) if abs(a.z) < 0.9 else V((1, 0, 0))
        u = a.cross(h).normalized()
        w = a.cross(u)
        ringe = []
        for r, y in profil:
            if r < 1e-6:
                ringe.append([self.bm.verts.new(o + a * y)])
            else:
                ring = []
                for k in range(segs):
                    t = phase + 2 * PI * k / segs
                    rr = r * (1 + (welle[0] * math.cos(welle[1] * t) if welle else 0))
                    ring.append(self.bm.verts.new(o + a * y + (u * math.cos(t) + w * math.sin(t)) * rr))
                ringe.append(ring)
        fs = []
        for i in range(len(ringe) - 1):
            A, B = ringe[i], ringe[i + 1]
            mt = mats[i] if mats else mat
            for k in range(segs):
                k1 = (k + 1) % segs
                if len(A) == 1 and len(B) == 1:
                    continue
                if len(A) == 1:
                    vs = [A[0], B[k1], B[k]]
                elif len(B) == 1:
                    vs = [A[k], A[k1], B[0]]
                else:
                    vs = [A[k], A[k1], B[k1], B[k]]
                fs.append(self.face(vs, mt))
        if segs >= 8:   # rundherum weich, auch bei wenigen Segmenten; Kanten im Profil bleiben scharf
            lay = self.bm.edges.layers.int.get('rund')
            for A, B in zip(ringe, ringe[1:]):
                for k in range(segs):
                    e = self.bm.edges.get((A[k % len(A)], B[k % len(B)]))
                    if e:
                        e[lay] = 1
        if fs:
            bmesh.ops.recalc_face_normals(self.bm, faces=fs)
        return [v for r in ringe for v in r]

    def zylinder(self, p1, p2, r, mat, segs=10, r2=None, rund=0.0):
        p1, p2 = V(p1), V(p2)
        L = (p2 - p1).length
        r2 = r if r2 is None else r2
        if rund > 0:
            prof = [(0, 0), (r - rund, 0), (r, rund), (r2, L - rund), (r2 - rund, L), (0, L)]
        else:
            prof = [(0, 0), (r, 0), (r2, L), (0, L)]
        return self.dreh(0, 0, prof, mat, segs=segs, achse=(p1, p2 - p1))

    def kugel(self, mitte, r, mat, segs=12, ringe=7, skala=(1, 1, 1)):
        prof = [(math.sin(PI * i / ringe), -math.cos(PI * i / ringe)) for i in range(ringe + 1)]
        vs = self.dreh(0, 0, prof, mat, segs=segs, achse=((0, 0, 0), (0, 1, 0)))
        for v in vs:
            v.co = V((v.co.x * r * skala[0], v.co.y * r * skala[1], v.co.z * r * skala[2])) + V(mitte)
        self.weich(vs)
        return vs

    def kissen(self, mitte, halb, mat, e=0.35, segs=14, ringe=9, bausch=0.0):
        """Superellipsoid: halb = (a, b, c) Halbachsen in x, y, z; e < 1 macht es kantiger.
        bausch > 0: in z zu den Rändern hin dünner (Zierkissen mit Zipfeln)."""
        def sp(w, ex):
            c = math.cos(w)
            return math.copysign(abs(c) ** ex, c)
        def sq(w, ex):
            s = math.sin(w)
            return math.copysign(abs(s) ** ex, s)
        ringe_v = []
        for i in range(ringe + 1):
            eta = -PI / 2 + PI * i / ringe
            if i in (0, ringe):
                ringe_v.append([self.bm.verts.new(V(mitte) + V((0, halb[1] * sq(eta, e), 0)))])
                continue
            ring = []
            for k in range(segs):
                om = 2 * PI * k / segs
                ring.append(self.bm.verts.new(V(mitte) + V((halb[0] * sp(eta, e) * sp(om, e), halb[1] * sq(eta, e),
                                                            halb[2] * sp(eta, e) * sq(om, e)))))
            ringe_v.append(ring)
        fs = []
        for i in range(ringe):
            A, B = ringe_v[i], ringe_v[i + 1]
            for k in range(segs):
                k1 = (k + 1) % segs
                if len(A) == 1:
                    fs.append(self.face([A[0], B[k1], B[k]], mat))
                elif len(B) == 1:
                    fs.append(self.face([A[k], A[k1], B[0]], mat))
                else:
                    fs.append(self.face([A[k], A[k1], B[k1], B[k]], mat))
        bmesh.ops.recalc_face_normals(self.bm, faces=fs)
        alle = [v for r in ringe_v for v in r]
        if bausch:
            for v in alle:
                q = v.co - V(mitte)
                f = 1 - bausch * min(1.0, ((q.x / halb[0]) ** 2 + (q.y / halb[1]) ** 2) / 2) ** 0.8
                v.co = V(mitte) + V((q.x, q.y, q.z * f))
        return alle

    def rohr(self, punkte, r, mat, n=6, deckel=True, flach=1.0, seite=None):
        """Schlauch entlang punkte; flach < 1 drückt ihn senkrecht zusammen (liegende Kabel, Socke).
        seite = feste Querrichtung (für Bögen in einer senkrechten Ebene, z. B. Tassenhenkel; dann kippt nichts)."""
        P = [V(p) for p in punkte]
        ringe = []
        oben = V((0, 1, 0))
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            if seite is not None:
                s = V(seite) - t * V(seite).dot(t)
            elif flach == 1.0 and i and (quer - t * quer.dot(t)).length > 0.05:
                s = quer - t * quer.dot(t)   # Querrichtung mitführen, sonst knickt der Schlauch in senkrechten Bögen
            else:
                s = t.cross(oben)
                if s.length < 1e-4:
                    s = t.cross(V((1, 0, 0)))
            s.normalize()
            quer = s
            u = s.cross(t).normalized()
            rr = r[i] if isinstance(r, (list, tuple)) else r
            ringe.append([self.bm.verts.new(p + (s * math.cos(2 * PI * k / n) + u * math.sin(2 * PI * k / n) * flach) * rr)
                          for k in range(n)])
        fs = []
        for i in range(len(ringe) - 1):
            A, B = ringe[i], ringe[i + 1]
            for k in range(n):
                k1 = (k + 1) % n
                fs.append(self.face([A[k], A[k1], B[k1], B[k]], mat))
        if n >= 5:   # Mantel weich, nur die Deckelkanten bleiben scharf
            lay = self.bm.edges.layers.int.get('rund')
            for i in range(len(ringe)):
                for k in range(n):
                    paare = [(ringe[i][k], ringe[i + 1][k])] if i < len(ringe) - 1 else []
                    if 0 < i < len(ringe) - 1:
                        paare.append((ringe[i][k], ringe[i][(k + 1) % n]))
                    for a, b in paare:
                        e = self.bm.edges.get((a, b))
                        if e:
                            e[lay] = 1
        if deckel:
            fs.append(self.face(list(reversed(ringe[0])), mat))
            fs.append(self.face(ringe[-1], mat))
        bmesh.ops.recalc_face_normals(self.bm, faces=fs)
        return [v for r in ringe for v in r]

    def drehe(self, vs, mitte, achse, winkel):
        bmesh.ops.rotate(self.bm, verts=vs, cent=V(mitte), matrix=Matrix.Rotation(winkel, 3, V(achse)))


def rundrechteck(cx, cz, a, c, r, n):
    """Umriss eines Rechtecks mit runden Ecken (Spiel-xz). n = Segmente je Ecke; n = 0 gibt 4 Ecken.
    Bei n > 0 hat der Ring immer 4 * (n + 1) Punkte (wichtig für Lofts)."""
    if n == 0:
        return [(cx + a, cz + c), (cx - a, cz + c), (cx - a, cz - c), (cx + a, cz - c)]
    r = max(0.03, min(r, a - 1e-3, c - 1e-3))
    pts = []
    for i, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        mx, mz = cx + sx * (a - r), cz + sz * (c - r)
        a0 = PI / 2 * i
        for k in range(n + 1):
            t = a0 + PI / 2 * k / n
            pts.append((mx + r * math.cos(t), mz + r * math.sin(t)))
    return pts


# ================================================================== Daten und Freiraum
class Zimmer:
    def __init__(self, d):
        self.d = d
        self.id = d['id']
        self.B, self.T = d['groesse']
        self.H = d['decke']
        self.moebel = d['moebel']
        self.strecken = d['strecken']
        self.innen = self.H < 300
        self.kram = []   # (x, z, r) verstreute Kleinigkeiten auf dem Boden
        self.auto_pos = None
        # Strecken als dichte Punktliste (x, z, y, halbe Breite)
        self.sp = []
        for s in self.strecken:
            P = s['pk']
            for i in range(len(P)):
                a, b = P[i], P[(i + 1) % len(P)]
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                n = max(1, int(L / 1.5))
                for k in range(n):
                    t = k / n
                    self.sp.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t,
                                    s['breite'] / 2 + 1.5))
        # Stützen (x, z, unten, oben): Kleinkram und Möbelbeine halten Abstand
        self.stz = [(st[0], st[1], st[2], st[3]) for s in self.strecken for st in s.get('stuetzen', [])]

    def frei(self, x, z, y0, y1, r=1.0):
        """Ist der Zylinder (x, z, Radius r) von Höhe y0 bis y1 frei von Fahrbahn, Banden und Fahrraum?"""
        for px, pz, py, hb in self.sp:
            if abs(px - x) > hb + r or abs(pz - z) > hb + r:
                continue
            if math.hypot(px - x, pz - z) < hb + r and py - 2.0 < y1 and py + 5.0 > y0:
                return False
        return not any(u < y1 and o > y0 and math.hypot(sx - x, sz - z) < r + 1.5 for sx, sz, u, o in self.stz)

    def frei_moebel(self, x, z, r, ausser=()):
        for m in self.moebel:
            if m['id'] in ausser or m['art'] == 'flach':
                continue
            if abs(x - m['x']) < m['b'] / 2 + r and abs(z - m['z']) < m['t'] / 2 + r:
                return False
        return True

    def boden_unter(self, x, z, y):
        b = 0
        for m in self.moebel:
            if abs(x - m['x']) < m['b'] / 2 and abs(z - m['z']) < m['t'] / 2 and m['h'] <= y + 0.5:
                b = max(b, m['h'])
        return b

    def finde(self, m):
        """Möbel nach id suchen: erst genau, dann Regex auf die id, dann auf den Namen."""
        for pruef in (lambda x: x['id'] == m, lambda x: re.search(m, x['id'], re.I),
                      lambda x: re.search(m, x.get('name', ''), re.I)):
            for x in self.moebel:
                if pruef(x):
                    return x
        return None


class Rahmen:
    """Lokales System eines Möbels: u quer (Breite), w in die Tiefe (+w = Rückseite), y hoch.
    Das Möbel liegt achsparallel; hinten = d (eine der vier Achsrichtungen)."""

    def __init__(self, m, hinten):
        self.m = m
        self.cx, self.cz, self.h = m['x'], m['z'], m['h']
        self.d = hinten                      # (dx, dz)
        self.a = (-hinten[1], hinten[0])     # quer
        if abs(hinten[0]) > 0.5:
            self.breite, self.tiefe = m['t'], m['b']
        else:
            self.breite, self.tiefe = m['b'], m['t']

    def p(self, u, y, w):
        return V((self.cx + u * self.a[0] + w * self.d[0], y, self.cz + u * self.a[1] + w * self.d[1]))

    def xz(self, u, w):
        q = self.p(u, 0, w)
        return q.x, q.z

    def klotz(self, t, u, w, hu, hw, y0, y1, mat, **kw):
        q = self.p(u, 0, w)
        if abs(self.d[0]) > 0.5:
            hx, hz = hw, hu
        else:
            hx, hz = hu, hw
        return t.klotz(q.x, q.z, hx, hz, y0, y1, mat, **kw)


def wand_richtung(z, m):
    """Richtung (dx, dz) zur nächsten Wand vom Rand des Möbels aus."""
    abst = [(m['z'] - m['t'] / 2, (0, -1)), (z.T - (m['z'] + m['t'] / 2), (0, 1)),
            (m['x'] - m['b'] / 2, (-1, 0)), (z.B - (m['x'] + m['b'] / 2), (1, 0))]
    return min(abst)[1]


SYNONYME = {'essplatz': 'esstisch', 'fernseher': 'fernseh', 'tv': 'fernseh', 'sofa': 'sofa', 'fenster': 'fensterbank'}


def lehnen_richtung(z, m):
    """Liest 'Lehne ... zur Wand / zum Raum / zum Essplatz / zur Fensterwand' aus den Details.
    Gibt die Richtung (dx, dz) der Rückseite zurück oder None."""
    mt = re.search(r'[Ll]ehne[^,;]*? zu[mr] (\w+)', m.get('details', ''))
    if not mt:
        return None
    wort = mt.group(1).lower()
    if wort == 'fensterwand':
        return (0, -1)
    if wort == 'wand':
        return wand_richtung(z, m)
    if wort == 'raum':
        d = wand_richtung(z, m)
        return (-d[0], -d[1])
    such = SYNONYME.get(wort, wort)
    ziel = z.finde(such)
    if ziel and ziel is not m:
        return richtung_zu(m, ziel)
    return None


def richtung_zu(m, ziel):
    dx, dz = ziel['x'] - m['x'], ziel['z'] - m['z']
    if abs(dx) / (ziel['b'] / 2 + m['b'] / 2) > abs(dz) / (ziel['t'] / 2 + m['t'] / 2):
        return (1 if dx > 0 else -1, 0)
    return (0, 1 if dz > 0 else -1)


# ================================================================== Möbel-Bibliothek
def baue_teppich(z, m, t):
    """Flacher Teppich mit runden Ecken (m['ecken']), dunklem Rand, hellem Band und Rautenfeld."""
    h = max(0.6, m['h'])
    r = m.get('ecken', 3)
    hb, ht = m['b'] / 2, m['t'] / 2
    n = 6
    ringe = []
    # Kante: weich gerundet, oben flach auf Höhe h
    for e, y in [(0.0, 0.0), (0.0, h * 0.6), (0.35, h * 0.95), (0.9, h)]:
        ringe.append([V((m['x'] + px, y, m['z'] + pz)) for px, pz in rundrechteck(0, 0, hb - e, ht - e, r - e, n)])
    # Oberseite in Ringen: Rand (dunkel), Band (hell), Rand, Feld
    stufen = [(0.9, 'Teppichrand'), (5.0, 'Teppichband'), (7.0, 'Teppichrand'), (9.0, 'Teppich')]
    t.loft(ringe, 'Teppichrand', unten=False, oben=False)
    vorher = [t.bm.verts.new(p) for p in ringe[-1]]
    # (vorher ist eine Kopie des obersten Rings; wird beim Export verschweißt)
    for i in range(len(stufen) - 1):
        e2, mt = stufen[i + 1][0], stufen[i][1]
        ring = [t.bm.verts.new(V((m['x'] + px, h, m['z'] + pz))) for px, pz in
                rundrechteck(0, 0, hb - e2, ht - e2, max(r - e2, 1.0), n)]
        k = len(ring)
        for j in range(k):
            t.face([vorher[j], vorher[(j + 1) % k], ring[(j + 1) % k], ring[j]], mt)
        vorher = ring
    f = t.face(vorher, 'Teppich')
    if f.normal.y < 0:
        f.normal_flip()
    for ff in t.bm.faces:
        ff.normal_update()
    # Alle Deckflächen nach oben ausrichten
    for ff in t.bm.faces:
        c = ff.calc_center_median()
        if abs(c.y - h) < 1e-4 and ff.normal.y < 0:
            ff.normal_flip()


def baue_couchtisch(z, m, t, stil='couch'):
    """Tisch: Platte mit runden Ecken und weicher Kante, Oberseite genau auf h; darunter nur Beine an den Ecken."""
    h = m['h']
    hb, ht = m['b'] / 2, m['t'] / 2
    holz = 'Eiche' if stil == 'couch' else 'EicheHell'
    dicke = 2.2 if stil == 'couch' else 3.0
    eck = 3.0 if stil == 'couch' else 2.5
    if stil == 'couch' and re.search('glas', m.get('details', ''), re.I):
        # Rahmen aus Eiche mit echter Öffnung, die Glasplatte liegt bündig in einem Falz (man sieht hindurch)
        rb = 5.0
        prof = [(rb, h - dicke), (rb, h - 0.45), (rb - 0.6, h - 0.45), (rb - 0.6, h)]
        for k in range(4):   # weiche obere Außenkante
            ph = PI / 2 * k / 3
            prof.append((0.7 * (1 - math.sin(ph)), h - 0.7 + 0.7 * math.cos(ph)))
        prof += [(0.0, h - dicke + 0.5), (0.15, h - dicke + 0.15), (0.5, h - dicke), (rb, h - dicke)]
        ringe = []
        for e, y in prof:
            rr = rundrechteck(m['x'], m['z'], hb - e, ht - e, max(eck - e, 1.2), 4)
            ringe.append([V((px, y, pz)) for px, pz in rr])
        t.loft(ringe, holz, unten=False, oben=False)
        t.klotz(m['x'], m['z'], hb - rb + 0.55, ht - rb + 0.55, h - 0.45, h, 'GlasTisch', r=1.2, n=4)
    else:
        t.klotz(m['x'], m['z'], hb, ht, h - dicke, h, holz, r=eck, fo=0.8, fu=0.6, n=4)
    # Zarge (bleibt hoch, damit unten frei ist)
    zh = 3.0 if stil == 'couch' else 4.5
    ein = 4.0 if stil == 'couch' else 4.5
    for sx in (-1, 1):
        t.klotz(m['x'] + sx * (hb - ein), m['z'], 0.6, ht - ein, h - dicke - zh, h - dicke, holz, r=0.3, n=1)
    for sz in (-1, 1):
        t.klotz(m['x'], m['z'] + sz * (ht - ein), hb - ein, 0.6, h - dicke - zh, h - dicke, holz, r=0.3, n=1)
    # Beine an den Ecken; fährt eine Strecke genau dort, rückt das Bein etwas ein
    for sx in (-1, 1):
        for sz in (-1, 1):
            ex, ez = bein_platz(z, m, sx, sz, ein, h - dicke)
            ox, oz = m['x'] + sx * (hb - ex), m['z'] + sz * (ht - ez)
            if stil == 'couch':
                # schräg gestellte, konische Beine (Mid-Century), bleiben im Grundriss
                fx, fz = m['x'] + sx * (hb - ex + 2.0), m['z'] + sz * (ht - ez + 2.0)
                t.zylinder((ox, h - dicke, oz), (fx, 0, fz), 1.1, holz, segs=10, r2=0.6, rund=0.2)
            else:
                # gedrechselte Beine
                y1 = h - dicke
                prof = [(0, 0), (1.0, 0), (1.2, 0.6), (0.95, 2.5), (1.15, y1 * 0.35), (0.95, y1 * 0.45),
                        (1.35, y1 * 0.6), (1.5, y1 * 0.8), (1.6, y1), (0, y1)]
                t.dreh(ox, oz, prof, holz, segs=10)


def bein_platz(z, m, sx, sz, ein, oben):
    """Einrückung (ex, ez) eines Tischbeins: möglichst an der Ecke, aber weg von Fahrbahnen darunter."""
    hb, ht = m['b'] / 2, m['t'] / 2
    beste, wahl = -1e9, (ein, ein)
    for ex in (ein, ein - 1.5, ein + 2, ein + 4, ein + 7, ein + 10):
        for ez in (ein, ein - 1.5, ein + 2, ein + 4, ein + 7, ein + 10):
            if ex < 2 or ez < 2 or ex > hb - 3 or ez > ht - 3:
                continue
            x, zz = m['x'] + sx * (hb - ex), m['z'] + sz * (ht - ez)
            d = 99
            for px, pz, py, hbr in z.sp:
                if py < oben - 3:
                    d = min(d, math.hypot(px - x, pz - zz) - hbr)
            wert = min(d, 3.0) * 10 - (ex + ez) * 0.3
            if wert > beste:
                beste, wahl = wert, (ex, ez)
    return wahl


def baue_esstisch(z, m, t):
    baue_couchtisch(z, m, t, stil='ess')
    h = m['h']
    # Tischläufer entlang der langen Seite
    lang_x = m['b'] >= m['t']
    lb = (m['b'] / 2 - 2) if lang_x else 7
    lt = 7 if lang_x else (m['t'] / 2 - 2)
    t.klotz(m['x'], m['z'], lb, lt, h, h + 0.12, 'Laeufer', r=0.2, n=1, unten=False)
    # Obstschale in der Mitte, wenn dort keine Strecke fährt
    if z.frei(m['x'], m['z'], h, h + 6, r=5.5):
        cx, cz = m['x'], m['z']
        t.dreh(cx, cz, [(0, h + 0.12), (2.0, h + 0.12), (2.4, h + 0.8), (4.5, h + 2.0), (5.4, h + 3.6), (5.0, h + 3.7),
                        (4.1, h + 2.3), (0, h + 1.2)], 'Keramik', segs=20)
        rnd = random.Random(7)
        for i, (mt, r) in enumerate([('Apfel', 1.6), ('Orange', 1.8), ('Apfel', 1.5), ('Orange', 1.7)]):
            a = i * 1.7
            t.kugel((cx + math.cos(a) * 2.2, h + 3.0, cz + math.sin(a) * 2.2), r, mt, segs=10, ringe=6)
            t.zylinder((cx + math.cos(a) * 2.2, h + 3.0 + r * 0.9, cz + math.sin(a) * 2.2),
                       (cx + math.cos(a) * 2.2 + 0.2, h + 3.0 + r * 1.25, cz + math.sin(a) * 2.2), 0.15, 'Rinde', segs=4)
        # Banane
        pts = [(cx - 3.5 + i * 1.4, h + 4.4 + math.sin(i / 5 * PI) * 0.8, cz + 0.5 - math.sin(i / 5 * PI) * 1.2) for i in range(6)]
        t.rohr(pts, [0.35, 0.8, 0.95, 0.95, 0.8, 0.3], 'Banane', n=6)


def baue_stuhl(z, m, t):
    """Holzstuhl: Sitz genau auf h, vier Beine, Lehne auf der vom Tisch abgewandten Seite."""
    tisch = None
    for x in z.moebel:
        if x is not m and x['art'] == 'tisch' and x['b'] * x['t'] > m['b'] * m['t'] * 2:
            if tisch is None or math.hypot(x['x'] - m['x'], x['z'] - m['z']) < math.hypot(tisch['x'] - m['x'], tisch['z'] - m['z']):
                tisch = x
    hinten = lehnen_richtung(z, m)
    if hinten is None and tisch:
        dx, dz = richtung_zu(m, tisch)
        hinten = (-dx, -dz)
    elif hinten is None:
        hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    h = m['h']
    lehne_h = 45
    mt = re.search(r'Lehne h (\d+)', m.get('details', ''))
    if mt:
        lehne_h = float(mt.group(1))
    hb, ht = R.breite / 2, R.tiefe / 2
    holz = 'Buche'
    # Sitz: leicht gemuldet wirkt durch weiche Kante, Oberseite eben auf h
    R.klotz(t, 0, 0, hb, ht, h - 1.8, h, holz, r=2.5, fo=0.7, fu=0.4, n=4)
    # Sitzkissen in Senf als kleines Detail? Nein: Sitz bleibt eben (Fahrfläche)
    ein = 2.0
    for su in (-1, 1):
        for sw in (-1, 1):
            u, w = su * (hb - ein), sw * (ht - ein)
            top = h - 1.8
            if sw > 0:
                top = lehne_h - 1.5   # hintere Beine laufen als Lehnenpfosten hoch
            p0 = R.p(u, 0, w + (0.6 if sw > 0 else -0.4))
            p1 = R.p(u, top, w + (1.4 if sw > 0 and top > h else 0))
            t.zylinder(p0, p1, 0.95, holz, segs=8, r2=0.8, rund=0.25)
    # Querstreben
    for sw in (-1, 1):
        t.zylinder(R.p(-hb + ein, 7, sw * (ht - ein)), R.p(hb - ein, 7, sw * (ht - ein)), 0.45, holz, segs=6)
    # Lehne: zwei geschwungene Bretter
    for yy, hh in ((lehne_h - 6.5, 5.5), (h + 8, 2.5)):
        q = R.p(0, 0, ht - ein + 1.2)
        R.klotz(t, 0, ht - ein + 1.2, hb - ein + 0.2, 0.55, yy, yy + hh, holz, r=0.4, fo=0.4, fu=0.4, n=2, m=1)


def baue_sofa(z, m, t):
    """Sitzteil: Sockel mit Holzfüßen, Sitzpolster mit Oberseite genau auf h, Zierkissen an der Lehne."""
    lehne = None
    for x in z.moebel:
        if x is not m and re.search('lehne', x['id'] + x.get('name', ''), re.I) and not re.search('arm', x['id'] + x.get('name', ''), re.I):
            if abs(x['x'] - m['x']) < m['b'] and abs(x['z'] - m['z']) < m['t'] + x['t']:
                lehne = x
    hinten = richtung_zu(m, lehne) if lehne else wand_richtung(z, m)
    R = Rahmen(m, hinten)
    h = m['h']
    hb, ht = R.breite / 2, R.tiefe / 2
    sockel = h - 9.5
    R.klotz(t, 0, 0, hb, ht, 3.0, sockel, 'SofaDunkel', r=1.5, fo=1.2, fu=1.0, n=3)
    for su in (-1, 1):
        for sw in (-1, 1):
            p = R.p(su * (hb - 3), 0, sw * (ht - 3))
            t.dreh(p.x, p.z, [(0, 0), (0.8, 0), (1.1, 3.2), (0, 3.2)], 'Nuss', segs=8)
    # Sitzpolster: so viele wie Kissen in den Details (sonst 3), Oberseite eben auf h
    n = 3
    mt = re.search(r'(\w+) Kissen', m.get('details', ''))
    zahl = {'zwei': 2, 'drei': 3, 'vier': 4}
    if mt and mt.group(1).lower() in zahl:
        n = zahl[mt.group(1).lower()]
    spalt = 0.2
    bw = (R.breite - spalt * (n - 1)) / n
    # Fährt eine Strecke quer über eine Fuge zwischen zwei Polstern, werden die beiden zu einem durchgehenden
    # Polster (oben bündig); die Fuge bleibt nur als flache Naht sichtbar.
    def ueber_fuge(uf):
        for px, pz, py, hbs in z.sp:
            if abs(py - h) > 0.6:
                continue
            du, dw = px - R.cx, pz - R.cz
            u_ = du * R.a[0] + dw * R.a[1]
            w_ = du * R.d[0] + dw * R.d[1]
            if abs(w_) < ht + hbs and abs(u_ - uf) < hbs + 3:
                return True
        return False
    gruppen = [[0]]
    for i in range(1, n):
        if ueber_fuge(-hb + i * (bw + spalt) - spalt / 2):
            gruppen[-1].append(i)
        else:
            gruppen.append([i])
    for g in gruppen:
        u0 = -hb + g[0] * (bw + spalt)
        u1 = -hb + g[-1] * (bw + spalt) + bw
        R.klotz(t, (u0 + u1) / 2, 0, (u1 - u0) / 2, ht, sockel, h, 'Sofa', r=3.0, fo=1.0, fu=1.0, n=4, m=3, wulst=0.25)
        for i in g[1:]:   # Naht: dunkle Paspel, kaum erhaben (0,03), vorn ein Stück herunter
            uf = -hb + i * (bw + spalt) - spalt / 2
            R.klotz(t, uf, 0, 0.12, ht - 1.0, h - 0.05, h + 0.03, 'SofaDunkel', n=0, unten=False)
            R.klotz(t, uf, -ht - 0.02, 0.12, 0.06, sockel + 1.0, h - 1.0, 'SofaDunkel', n=0)
    # Zierkissen vor der Lehne, nur wo keine Strecke läuft
    farben = ['Kissen1', 'Kissen2', 'Kissen3', 'Kissen4']
    gesetzt = 0
    for i in range(n):
        u = -hb + bw / 2 + i * (bw + spalt) + (2 if i % 2 else -2)
        w = ht - 4.5
        x, zz = R.xz(u, w)
        if not z.frei(x, zz, h, h + 16, r=6):
            continue
        vs = t.kissen((0, 0, 0), (7.8, 7.8, 3.4), farben[gesetzt % 4], e=0.3, segs=20, ringe=12, bausch=0.75)
        # aufstellen und gegen die Lehne lehnen
        for v in vs:
            v.co = R.p(u, h + 7.2, w) + V((0, 0, 0)) + (V((R.a[0], 0, R.a[1])) * v.co.x + V((0, 1, 0)) * v.co.y +
                                                         V((R.d[0], 0, R.d[1])) * v.co.z)
        t.drehe(vs, R.p(u, h, w), (R.a[0], 0, R.a[1]), math.radians(16))
        t.drehe(vs, R.p(u, h, w), (0, 1, 0), math.radians(8 * (1 if i % 2 else -1)))
        gesetzt += 1


def baue_armlehne(z, m, t):
    h = m['h']
    sofa = z.finde('sofa')
    mat = 'Sofa'
    hb, ht = m['b'] / 2, m['t'] / 2
    # Sockel und dick gepolsterte Lehne, oben eben
    # fährt eine Strecke über die Lehne, bleibt die Oberseite bis nah an die Kante eben
    befahren = any(abs(py - h) < 0.6 and abs(px - m['x']) < hb + hbs and abs(pz - m['z']) < ht + hbs
                   for px, pz, py, hbs in z.sp)
    t.klotz(m['x'], m['z'], hb, ht, 3.0, h, mat, r=min(hb, ht) * 0.45, fo=1.0 if befahren else min(hb, 3.2), fu=1.0,
            n=4, m=3, wulst=0.3)
    for sz in (-1, 1):
        p = (m['x'], m['z'] + sz * (ht - 3))
        t.dreh(p[0], p[1], [(0, 0), (0.8, 0), (1.1, 3.2), (0, 3.2)], 'Nuss', segs=8)
    # Fernbedienung, wenn erwähnt und Platz
    if re.search('fernbedienung', m.get('details', ''), re.I):
        fernbedienung(z, t, m['x'], m['z'], h)


def fernbedienung(z, t, x, zz, h, dreh=0.3):
    for dx in (0, -3, 3):
        for dz in (0, -6, 6, -10, 10):
            if z.frei(x + dx, zz + dz, h, h + 1.5, r=3):
                cx, cz = x + dx, zz + dz
                t.klotz(cx, cz, 1.0, 3.4, h, h + 0.8, 'Kunststoff', r=0.9, fo=0.3, fu=0.2, n=3, m=1, dreh=dreh)
                cs, sn = math.cos(dreh), math.sin(dreh)
                for i, (bx, bz, mt) in enumerate([(0, -2.2, 'Kissen3'), (-0.4, -1.0, 'Weiss'), (0.4, -1.0, 'Weiss'),
                                                  (-0.4, 0.0, 'Weiss'), (0.4, 0.0, 'Weiss'), (0, 1.2, 'Kissen2')]):
                    px, pz = cx + bx * cs - bz * sn, cz + bx * sn + bz * cs
                    t.dreh(px, pz, [(0, h + 0.75), (0.28, h + 0.75), (0.25, h + 0.95), (0, h + 0.97)], mt, segs=6)
                return True
    return False


def baue_rueckenlehne(z, m, t):
    """Sofa-Rückenlehne an der Wand: Rahmen hinten, davor weiche Rückenkissen, oben rund."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    R.klotz(t, 0, ht * 0.35, hb, ht * 0.65, 3.0, h, 'SofaDunkel', r=2.5, fo=3.0, fu=1.0, n=4, m=3)
    for su in (-1, 1):
        p = R.p(su * (hb - 3), 0, ht - 3)
        t.dreh(p.x, p.z, [(0, 0), (0.8, 0), (1.1, 3.2), (0, 3.2)], 'Nuss', segs=8)
    # Rückenkissen: so breit wie die Sitzpolster des Sofas
    sofa = z.finde('^sofa$') or z.finde('sofa')
    n = 3
    if sofa:
        mt = re.search(r'(\w+) Kissen', sofa.get('details', ''))
        n = {'zwei': 2, 'drei': 3, 'vier': 4}.get(mt.group(1).lower(), 3) if mt else 3
        sb = sofa['b'] if abs(hinten[0]) < 0.5 else sofa['t']
        su0 = (sofa['x'] - m['x']) * R.a[0] + (sofa['z'] - m['z']) * R.a[1]
    else:
        sb, su0 = R.breite - 10, 0
    bw = (sb - 0.4 * (n - 1)) / n
    for i in range(n):
        u = su0 - sb / 2 + bw / 2 + i * (bw + 0.4)
        R.klotz(t, u, -ht * 0.35, bw / 2, ht * 0.35, (sofa['h'] if sofa else 20) - 0.5, h - 1.5, 'Sofa',
                r=3, fo=3.0, fu=2.0, n=4, m=3, wulst=0.4)


def baue_sessel(z, m, t):
    """Ohrensessel: Sitz genau auf h, Rückenlehne mit Ohren zur Wand, Armlehnen nur wo frei, Wolldecke über der Lehne."""
    h = m['h']
    hinten = lehnen_richtung(z, m)
    if hinten is None:
        tisch = z.finde('couchtisch')
        if tisch and math.hypot(tisch['x'] - m['x'], tisch['z'] - m['z']) < 60:
            d = richtung_zu(m, tisch)
            hinten = (-d[0], -d[1])
        else:
            hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    lehne_h = 40
    mt = re.search(r'Rückenlehne h (\d+)', m.get('details', ''))
    if mt:
        lehne_h = float(mt.group(1))
    sockel = h - 7
    lt = 5.5   # Lehnentiefe
    # Füße
    for su in (-1, 1):
        for sw in (-1, 1):
            p = R.p(su * (hb - 3), 0, sw * (ht - 3))
            t.zylinder((p.x, 0, p.z), (p.x - R.d[0] * sw * 0.6, 4.0, p.z - R.d[1] * sw * 0.6), 0.6, 'Nuss', segs=8, r2=0.9)
    R.klotz(t, 0, 0, hb, ht, 4.0, sockel, 'Senf', r=2.0, fo=1.5, fu=1.2, n=3)
    # Armlehnen (nur wenn dort keine Strecke drüber muss)
    arm_h = h + 6
    arme = []
    for su in (-1, 1):
        x, zz = R.xz(su * (hb - 2.5), -lt / 2)
        if z.frei(x, zz, h, arm_h + 1, r=2.5):
            arme.append(su)
            R.klotz(t, su * (hb - 2.6), -lt / 2 + 0.5, 2.6, ht - lt / 2 - 0.5, sockel - 1, arm_h, 'Senf',
                    r=2.4, fo=2.4, fu=1.0, n=4, m=3)
    sb = hb - (5.2 if arme else 0)
    R.klotz(t, 0 if len(arme) != 1 else -arme[0] * 2.6, -lt / 2, sb if len(arme) != 1 else hb - 2.6, ht - lt / 2,
            sockel, h, 'Senf', r=2.5, fo=2.2, fu=1.0, n=4, m=3, wulst=0.25)
    # Rückenlehne mit Ohren
    R.klotz(t, 0, ht - lt / 2, hb, lt / 2, sockel - 1, lehne_h, 'Senf', r=2.5, fo=3.0, fu=1.0, n=4, m=3)
    for su in (-1, 1):
        R.klotz(t, su * (hb - 2.5), ht - lt - 2.0, 2.5, 2.6, lehne_h - 12, lehne_h - 0.8, 'Senf', r=2.4, fo=2.4, fu=2.0, n=4, m=2)
    # Wolldecke über die Lehne gelegt
    if re.search('decke', m.get('details', ''), re.I):
        pts = []
        u0, u1 = -hb * 0.25, hb - 5.6
        b2 = lt / 2
        profil = [(-b2 - 0.7, lehne_h - 8), (-b2 - 0.6, lehne_h - 2.5), (-b2 * 0.5, lehne_h + 0.55), (b2 * 0.5, lehne_h + 0.55),
                  (b2 + 0.55, lehne_h - 2.5), (b2 + 0.65, lehne_h - 12), (b2 + 0.75, lehne_h - 18)]
        ringe = []
        for k in range(7):
            u = u0 + (u1 - u0) * k / 6
            ring = []
            for j, (w, y) in enumerate(profil):
                welle = 0.3 * math.sin(k * 1.9 + j * 0.8) if j in (0, 6) else 0.0
                ring.append(R.p(u, y + 0.3, ht - lt / 2 + w + welle * (1 if w > 0 else -1)))
            ringe.append(ring)
        vs = [[t.bm.verts.new(p) for p in r] for r in ringe]
        for k in range(6):
            for j in range(len(profil) - 1):
                t.face([vs[k][j], vs[k][j + 1], vs[k + 1][j + 1], vs[k + 1][j]], 'Decke_Plaid')


def baue_stehlampe(z, m, t):
    h = m['h']
    r = min(m['b'], m['t']) / 2
    cx, cz = m['x'], m['z']
    t.dreh(cx, cz, [(0, 0), (r * 0.95, 0), (r, 0.6), (r * 0.8, 1.6), (0, 1.8)], 'Marmor', segs=20)
    schirm_h = 13
    t.zylinder((cx, 1.6, cz), (cx, h - schirm_h + 2, cz), 0.45, 'Messing', segs=8)
    t.dreh(cx, cz, [(0, h - schirm_h + 1.2), (1.0, h - schirm_h + 1.2), (1.0, h - schirm_h + 2.6), (0, h - schirm_h + 2.6)],
           'Messing', segs=8)
    # Stoffschirm (kegelig, doppelseitig, leuchtet von innen)
    rs = max(r * 1.4, 6.5)
    t.dreh(cx, cz, [(rs, h - schirm_h), (rs * 0.68, h)], 'Schirm', segs=24)
    t.kugel((cx, h - schirm_h + 4.5, cz), 1.8, 'Gluehen', segs=10, ringe=6)


def baue_pouf(z, m, t):
    h = m['h']
    r = min(m['b'], m['t']) / 2
    prof = [(0, 0), (r * 0.8, 0), (r * 0.95, h * 0.12), (r, h * 0.45), (r * 0.96, h * 0.8), (r * 0.82, h * 0.97),
            (r * 0.5, h), (0, h)]
    t.dreh(m['x'], m['z'], prof, 'Strick', segs=36, welle=(0.035, 12))
    # Zeitschriftenstapel obendrauf
    if re.search('zeitschrift|stapel|buch', m.get('details', ''), re.I) and z.frei(m['x'], m['z'], h, h + 2, r=6):
        y = h
        for i, mt in enumerate(['Zeitung2', 'Zeitung3', 'Zeitung1']):
            t.klotz(m['x'] + i * 0.4, m['z'] - i * 0.3, 5.5, 7.0, y, y + 0.55, mt, r=0.3, n=1, dreh=0.25 - i * 0.22)
            y += 0.55


def baue_schrank(z, m, t, stil='kommode'):
    """Lowboard/Kommode: Korpus, Schubladen mit Griffen, kurze Füße, Oberseite eben auf h."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    holz = 'Nuss' if stil == 'lowboard' else 'Salbei'
    deck = 'Nuss' if stil == 'lowboard' else 'Eiche'
    fuss = 4.0
    R.klotz(t, 0, 0, hb, ht, h - 1.6, h, deck, r=1.2, fo=0.6, fu=0.3, n=3)
    R.klotz(t, 0, 0.3, hb - 0.5, ht - 0.3, fuss, h - 1.6, holz, r=0.8, fo=0.2, fu=0.4, n=2, m=1)
    for su in (-1, 1):
        for sw in (-1, 1):
            p = R.p(su * (hb - 3), 0, sw * (ht - 3))
            t.zylinder((p.x, 0, p.z), (p.x, fuss, p.z), 0.6, 'Messing' if stil == 'kommode' else 'Nuss', segs=8, r2=0.9)
    # Fronten
    spalten = max(2, round(R.breite / 30))
    zeilen = 1 if h < 30 else 2
    fb = (R.breite - 2) / spalten
    fh = (h - 1.6 - fuss - 1.0) / zeilen
    for i in range(spalten):
        for j in range(zeilen):
            u = -hb + 1 + fb / 2 + i * fb
            y0 = fuss + 0.5 + j * fh
            R.klotz(t, u, -ht + 0.1, fb / 2 - 0.3, 0.5, y0 + 0.3, y0 + fh - 0.3, holz, r=0.4, fo=0.3, fu=0.3, n=2, m=1)
            if stil == 'kommode':
                p = R.p(u, y0 + fh / 2, -ht - 0.4)
                t.kugel((p.x, p.y, p.z), 0.8, 'Messing', segs=8, ringe=5)
            else:
                a = R.p(u - fb * 0.2, y0 + fh * 0.75, -ht - 0.3)
                b = R.p(u + fb * 0.2, y0 + fh * 0.75, -ht - 0.3)
                t.zylinder(a, b, 0.3, 'Messing', segs=6)


def baue_lowboard(z, m, t):
    baue_schrank(z, m, t, stil='lowboard')
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    # Spielkonsole, Fernbedienungen und Ladekabel, nur wo frei
    for u in [hb * 0.55, -hb * 0.55, hb * 0.3, -hb * 0.3]:
        x, zz = R.xz(u, 2)
        if z.frei(x, zz, h, h + 3, r=7):
            R.klotz(t, u, 2, 7, 5, h, h + 2.2, 'Weiss', r=1.5, fo=0.8, fu=0.3, n=3)
            p = R.p(u + 4.5, h + 1.0, -3.05)
            t.kugel((p.x, p.y, p.z), 0.25, 'Gruen', segs=6, ringe=4)
            # Controller daneben
            q = R.p(u - 2, h, -6)
            t.kissen((q.x, h + 0.9, q.z), (3.0, 0.9, 2.0), 'Kunststoff', e=0.5, segs=12, ringe=6)
            # Ladekabel hängt über die Kante
            pts = [R.p(u - 7, h + 0.4, 1), R.p(u - 9, h + 0.3, -2), R.p(u - 10, h + 0.3, -ht + 0.5),
                   R.p(u - 10.5, h - 1.5, -ht - 0.6), R.p(u - 10.2, h - 5, -ht - 0.8), R.p(u - 9, h - 8, -ht - 0.7)]
            t.rohr(pts, 0.22, 'KabelWeiss', n=5)
            break
    for u in [-hb * 0.75, hb * 0.75, 0]:
        x, zz = R.xz(u, -4)
        if fernbedienung(z, t, x, zz, h, dreh=0.6):
            break


def baue_fernseher(z, m, t):
    """Flachbildfernseher auf dem Möbel darunter, Bildschirm zeigt in den Raum, Kabelsalat dahinter."""
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    unter = z.boden_unter(m['x'], m['z'], m['h'] - 10)
    hb = R.breite / 2
    top = m['h']
    unten = top - hb * 2 * 9 / 16
    # Standfuß
    R.klotz(t, 0, 0, 9, 3.5, unter, unter + 0.6, 'TVRahmen', r=1.5, fo=0.3, n=3)
    p0, p1 = R.p(0, unter + 0.5, 0.5), R.p(0, unten + 3, 0.8)
    R.klotz(t, 0, 0.8, 3, 0.4, unter + 0.5, unten + 4, 'TVRahmen', r=0.3, n=1)
    # Gehäuse und Bildschirm
    R.klotz(t, 0, 0.4, hb, 0.55, unten, top, 'TVRahmen', r=0.6, fo=0.3, fu=0.3, n=2, m=1)
    R.klotz(t, 0, 1.4, hb * 0.6, 0.7, unten + 4, top - 6, 'TVRahmen', r=1.0, fo=0.4, fu=0.4, n=2, m=1)
    q = R.p(0, 0, -0.17)
    # Bildschirmfläche (leicht davor)
    a = [R.p(-hb + 0.7, unten + 0.7, -0.2), R.p(hb - 0.7, unten + 0.7, -0.2), R.p(hb - 0.7, top - 0.7, -0.2),
         R.p(-hb + 0.7, top - 0.7, -0.2)]
    f = t.face([t.bm.verts.new(p) for p in a], 'Bildschirm')
    f.normal_update()
    if f.normal.dot(V((-R.d[0], 0, -R.d[1]))) < 0:
        f.normal_flip()
    # Kabelsalat hinter dem Fernseher hinunter
    rnd = random.Random(3)
    for i, (mt, du) in enumerate([('Kabel', -4), ('Kabel', -2.5), ('KabelWeiss', -1), ('Kabel', 1.5)]):
        pts = []
        for k in range(9):
            s = k / 8
            y = unten + 8 - s * (unten + 8 - unter - 0.4)
            pts.append(R.p(du + math.sin(s * 7 + i) * 2.5 + s * 3, y, 1.8 + 0.4 * math.sin(s * 5 + i * 2)))
        t.rohr(pts, 0.28, mt, n=5)


def baue_fensterbank(z, m, t):
    """Sitzfensterbank: Holzbrett genau auf h, darunter Heizkörper, Kissen an den Enden (wo frei)."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    R.klotz(t, 0, 0, hb, ht, h - 3.0, h, 'Eiche', r=1.5, fo=1.0, fu=0.5, n=3)
    # Unterbau: weiß lackierte Verkleidung mit Lüftungsschlitzen, davor der Heizkörper sichtbar
    R.klotz(t, 0, 1.5, hb - 1, ht - 1.5, 0, h - 3.0, 'Leiste', r=0.5, n=1, unten=False)
    rippen = int((R.breite - 12) / 3)
    for i in range(rippen):
        u = -hb + 6 + i * 3 + 1.5
        R.klotz(t, u, -ht + 0.6, 0.7, 0.8, 8, h - 8, 'Heizung', r=0.6, fo=0.6, fu=0.6, n=2, m=1)
    # Kissen an den Enden
    for su, mt in ((-1, 'Kissen4'), (1, 'Kissen1')):
        u = su * (hb - 10)
        x, zz = R.xz(u, 0)
        if z.frei(x, zz, h, h + 4, r=9):
            R.klotz(t, u, 0, 9, ht - 3, h, h + 3.5, mt, r=3, fo=1.6, fu=1.0, n=4, m=2, wulst=0.2)


def blatt_monstera(t, basis, richtung, laenge, breite, mat, haengen=0.35, n=6):
    """Monstera-Blatt: breites Herz mit Spitze, gewölbt (Hälften steigen von der Mittelrippe an und hängen am Rand
    über), tiefe Schlitze vom Rand entlang der Seitenadern, erhabene helle Mittelrippe. n = Lappen je Seite."""
    d = V(richtung)
    d.y = 0
    d.normalize()
    oben = V((0, 1, 0))
    seite = d.cross(oben).normalized()
    def mitte(s):
        return V(basis) + d * laenge * s + oben * (laenge * (0.3 * s - haengen * s * s))
    def tangente(s):
        return (mitte(s + 0.01) - mitte(s - 0.01)).normalized()
    def halb(s):
        s = min(max(s, 0.0), 1.0)
        return breite * math.sin(PI * (0.07 + 0.93 * s)) ** 0.55 * (1 - 0.18 * s)
    def punkt(s, v, sg):
        """s = Lage der Ader an der Mittelrippe, v = 0..1 von der Rippe zum Rand."""
        # Seitenader läuft schräg nach vorn; die unteren biegen zu den Herzlappen nach hinten
        vor = 0.14 if s > 0.25 else 0.14 - 1.5 * (0.25 - s)
        sr = s + vor * v
        w = halb(min(sr, 1.0)) * (1 - 0.05 * math.sin(v * PI))
        m = mitte(s + (sr - s) * 0.35)
        tg = tangente(min(max(s, 0.02), 0.98))
        nrm = tg.cross(seite * sg).normalized() * sg
        if nrm.y < 0:
            nrm = -nrm
        q = mitte(sr) * v + m * (1 - v) if sr <= 1 else mitte(1.0)
        q = q + seite * sg * w * v
        # Wölbung: erst leicht hoch (V), am Rand über die Kante hängend
        q = q + nrm * (breite * (0.22 * v - 0.42 * v * v))
        return q
    ns = n + 1
    lappen_s = [0.0] + [((j + 0.6) / ns) ** 0.95 for j in range(ns - 1)] + [1.0]
    v_schnitt = 0.3
    vs_alle = []
    for sg in (-1, 1):
        for j in range(len(lappen_s) - 1):
            s0, s1 = lappen_s[j], lappen_s[j + 1]
            spalt = 0.0 if j == len(lappen_s) - 2 else 0.075 * (s1 - s0)
            reihen = (0.0, 0.18, v_schnitt, 0.62, 0.84, 1.0)
            spalten = 3
            gitter = []
            for v in reihen:
                g = spalt * max(0.0, (v - v_schnitt) / (1 - v_schnitt)) ** 1.3
                a, b = s0 + (g if j > 0 else 0.0), s1 - g
                gitter.append([t.bm.verts.new(punkt(a + (b - a) * k / spalten, v, sg)) for k in range(spalten + 1)])
            for r in range(len(reihen) - 1):
                for k in range(spalten):
                    t.face([gitter[r][k], gitter[r][k + 1], gitter[r + 1][k + 1], gitter[r + 1][k]], mat)
            vs_alle += [v for row in gitter for v in row]
    t.weich(vs_alle)
    M = [mitte(i / 8) for i in range(9)]
    # Mittelrippe als erhabener, heller Strang, zur Spitze dünner
    rip = t.rohr([p + oben * 0.1 for p in M], [0.34, 0.3, 0.27, 0.24, 0.2, 0.16, 0.12, 0.08, 0.04], 'Stiel', n=5, flach=0.6)
    t.weich(rip)
    return M


def blatt_ficus(t, p, d, L, B, mat):
    """Kleines Ficus-Blatt: eiförmig mit ausgezogener Spitze, an der Mittelrippe leicht gefaltet, Spitze hängt."""
    d = V(d).normalized()
    s_ = d.cross(V((0, 1, 0)))
    if s_.length < 1e-3:
        s_ = d.cross(V((1, 0, 0)))
    s_.normalize()
    n_ = s_.cross(d).normalized()
    if n_.y < 0:
        n_ = -n_
    def mid(u):
        return p + d * L * u - n_ * (0.22 * L * u * u)
    us = ((0.22, 0.72), (0.5, 1.0), (0.77, 0.62))
    m = [t.bm.verts.new(mid(u)) for u in (0.0,) + tuple(u for u, w in us) + (1.0,)]
    vs = list(m)
    for sg in (-1, 1):
        e = [t.bm.verts.new(mid(u) + s_ * sg * B * w + n_ * (0.3 * B * w)) for u, w in us]
        vs += e
        t.face([m[0], m[1], e[0]], mat)
        for i in range(len(us) - 1):
            t.face([m[i + 1], m[i + 2], e[i + 1], e[i]], mat)
        t.face([m[-2], m[-1], e[-1]], mat)
    t.weich(vs)


def baue_pflanze(z, m, t, art='monstera'):
    h = m['h']
    r = min(m['b'], m['t']) / 2
    cx, cz = m['x'], m['z']
    rnd = random.Random(hash(m['id']) % 1000)
    if art == 'ficus':
        th = min(20, h * 0.25)
        t.dreh(cx, cz, [(0, 0), (r * 0.75, 0), (r * 0.85, th * 0.15), (r * 0.95, th), (r * 0.88, th + 0.6), (0, th + 0.2)],
               'Weide', segs=28, welle=(0.03, 14))
        t.dreh(cx, cz, [(0, th - 0.4), (r * 0.85, th - 0.4), (0, th - 0.2)], 'Erde', segs=16)
        # Stamm (zwei verdrehte Stränge)
        for k in range(2):
            pts = [(cx + math.cos(i * 0.9 + k * PI) * 0.7, th - 1 + i * (h * 0.55 - th) / 6, cz + math.sin(i * 0.9 + k * PI) * 0.7)
                   for i in range(7)]
            t.rohr(pts, [1.0, 0.9, 0.8, 0.7, 0.6, 0.5, 0.45], 'Rinde', n=6)
        # Hauptäste, daran überhängende dünne Zweige mit vielen kleinen, glänzenden Blättern (Hängeform)
        kr = V((cx, h * 0.72, cz))
        stamm_oben = V((cx, h * 0.55, cz))
        def frei_hier(q):
            return 2 < q.x < z.B - 2 and 2 < q.z < z.T - 2 and z.frei(q.x, q.z, q.y - 2, q.y + 2, r=1)
        for zw in range(11):
            a = zw * 2.4 + rnd.uniform(-0.3, 0.3)
            ziel = kr + V((math.cos(a) * r * 0.6, rnd.uniform(-h * 0.08, h * 0.24), math.sin(a) * r * 0.6))
            if not (3 < ziel.x < z.B - 3 and 3 < ziel.z < z.T - 3):
                ziel = kr + (ziel - kr) * 0.4
            t.rohr([stamm_oben, (stamm_oben + ziel) / 2 + V((0, 2, 0)), ziel], [0.45, 0.3, 0.2], 'Rinde', n=5)
            for k in range(5):
                b = a + rnd.uniform(-1.1, 1.1)
                aus = V((math.cos(b), rnd.uniform(0.1, 0.6), math.sin(b))).normalized()
                pts = [ziel]
                q, rr = ziel.copy(), aus
                for i in range(7):
                    rr = (rr + V((0, -0.22, 0))).normalized()
                    q = q + rr * 1.6
                    pts.append(q.copy())
                if not all(frei_hier(q) for q in pts[2::2]):
                    continue
                t.rohr(pts, 0.11, 'Rinde', n=3, deckel=False)
                for i in range(1, len(pts)):
                    for sg in ((-1, 1) if i == len(pts) - 1 else (1 if i % 2 else -1,)):
                        q = pts[i - 1] + (pts[i] - pts[i - 1]) * rnd.uniform(0.3, 1.0)
                        tg = (pts[min(i + 1, len(pts) - 1)] - pts[i - 1]).normalized()
                        sw = tg.cross(V((0, 1, 0)))
                        if sw.length < 1e-3:
                            continue
                        sw.normalize()
                        dr = (tg * rnd.uniform(0.3, 0.8) + sw * sg * rnd.uniform(0.6, 1.0)
                              + V((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.7, 0.15), rnd.uniform(-0.3, 0.3)))).normalized()
                        if not frei_hier(q + dr * 3):
                            continue
                        mt = 'FicusBlatt' if rnd.random() < 0.6 else 'FicusHell'
                        blatt_ficus(t, q, dr, rnd.uniform(3.0, 3.9), rnd.uniform(0.8, 0.98), mt)
        return
    # Monstera im Terrakottatopf
    th = min(24, h * 0.33)
    t.dreh(cx, cz, [(0, 0), (r * 0.62, 0), (r * 0.8, th * 0.8), (r * 0.9, th * 0.82), (r * 0.9, th), (r * 0.82, th),
                    (r * 0.8, th - 1.5), (0, th - 1.5)], 'Terrakotta', segs=24)
    t.dreh(cx, cz, [(0, th - 2.2), (r * 0.8, th - 2.2), (0, th - 1.9)], 'Erde', segs=16)
    blaetter = 9
    gesetzt = 0
    for i in range(40):
        if gesetzt >= blaetter:
            break
        a = rnd.uniform(0, 2 * PI)
        d = V((math.cos(a), 0, math.sin(a)))
        L = rnd.uniform(15, 19)
        stiel_h = rnd.uniform(h * 0.5, h * 0.92) - 6
        basis = V((cx, 0, cz)) + d * rnd.uniform(5, 9) + V((0, stiel_h, 0))
        spitze = basis + d * L * 0.9
        # frei? Blatt soll nicht in eine Strecke hängen
        ok = all(z.frei(q.x, q.z, q.y - 6, q.y + 3, r=2) for q in (basis, (basis + spitze) / 2, spitze))
        # nicht in die Wand
        ok = ok and all(2 < q.x < z.B - 2 and 2 < q.z < z.T - 2 for q in (basis + d * 12, spitze))
        if not ok:
            continue
        unten = V((cx + d.x * 1.5, th - 2, cz + d.z * 1.5))
        pts = [unten + (basis - unten) * s + V((0, math.sin(s * PI) * 3, 0)) - d * math.sin(s * PI) * 2 for s in (0, 0.2, 0.4, 0.6, 0.8, 1.0)]
        t.rohr(pts, [0.65, 0.6, 0.55, 0.5, 0.45, 0.4], 'Stiel', n=6)
        blatt_monstera(t, basis, d, L, rnd.uniform(8.6, 10.0), 'Blatt' if gesetzt % 3 else 'BlattHell', haengen=0.32, n=4)
        gesetzt += 1


def baue_regal(z, m, t):
    """Bücherregal: offen zum Raum, Fachböden aus den Details (z. B. 'Fächer auf 15 / 30 / 45'),
    Bücher mit bunten Rücken, Brettspiele, Pokal – nur wo keine Strecke durch das Fach fährt."""
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    mt = re.search(r'Fächer auf ([\d /,]+)', m.get('details', ''))
    if mt:
        boeden = [float(x) for x in re.findall(r'\d+', mt.group(1))]
    else:
        boeden = [h * k / 5 for k in range(1, 5)]
    boeden = sorted(set([b for b in boeden if 3 < b < h - 3]))
    holz = 'EicheHell'
    d = 1.6
    # Seiten, Rückwand, Deckel, Sockel
    for su in (-1, 1):
        R.klotz(t, su * (hb - d / 2), 0, d / 2, ht, 0, h, holz, r=0.3, fo=0.3, n=1, m=1)
    R.klotz(t, 0, ht - 0.4, hb - d, 0.4, 0, h - d, 'Leiste', r=0.1, n=0)
    R.klotz(t, 0, 0, hb, ht, h - d, h, holz, r=0.5, fo=0.5, n=2, m=1)
    R.klotz(t, 0, -0.5, hb - d, ht - 0.5, 0, 3.5, holz, r=0.2, n=0)
    ebenen = [3.5] + boeden
    for b in boeden:
        R.klotz(t, 0, 0, hb - d, ht - 0.2, b - d, b, holz, r=0.3, fo=0.3, fu=0.2, n=1, m=1)
    rnd = random.Random(11)
    buecher = ['Buch%d' % i for i in range(1, 9)]
    for j, y0 in enumerate(ebenen):
        y1 = (ebenen[j + 1] - d) if j + 1 < len(ebenen) else h - d
        if y1 - y0 < 4:
            continue
        # Fährt eine Strecke durch das Fach? Dann bleibt es leer (Fahrfläche).
        mx, mz = R.xz(0, 0)
        # Fach in Stücke entlang der Breite teilen
        u = -hb + d + 0.3
        ende = hb - d - 0.3
        while u < ende - 1:
            x, zz = R.xz(u + 1.5, 0)
            if not z.frei(x, zz, y0, y1, r=2):
                u += 3
                continue
            wahl = rnd.random()
            if wahl < 0.08 and ende - u > 12 and y1 - y0 > 8:
                # Pokal
                p = R.p(u + 4, 0, 0)
                R.klotz(t, u + 4, 0, 2.4, 2.4, y0, y0 + 1.4, 'Nuss', r=0.3, fo=0.2, n=1, m=1)
                t.dreh(p.x, p.z, [(0, y0 + 1.4), (1.6, y0 + 1.4), (1.3, y0 + 1.8), (0.45, y0 + 2.2), (0.45, y0 + 3.6),
                                  (1.2, y0 + 4.0), (2.4, y0 + 5.2), (2.8, y0 + 7.6), (2.55, y0 + 7.6), (0, y0 + 5.8)], 'Gold', segs=16)
                for sg in (-1, 1):
                    a0 = R.p(u + 4 + sg * 2.4, y0 + 7.0, 0)
                    t.rohr([a0, R.p(u + 4 + sg * 3.6, y0 + 7.0, 0), R.p(u + 4 + sg * 3.7, y0 + 5.6, 0), R.p(u + 4 + sg * 2.3, y0 + 5.0, 0)],
                           0.25, 'Gold', n=5)
                u += 8.5
            elif wahl < 0.2 and ende - u > 15:
                # Stapel Brettspiele (liegend)
                yy = y0
                for k in range(rnd.randint(2, 3)):
                    hh = rnd.uniform(1.5, 2.6)
                    if yy + hh > y1 - 0.5:
                        break
                    R.klotz(t, u + 7, 0, 6.5 - k * 0.3, ht - 1.5 - k * 0.5, yy, yy + hh, rnd.choice(buecher), r=0.2, n=1, unten=k == 0)
                    yy += hh
                u += 15
            else:
                # Reihe Bücher
                bh = min(y1 - y0 - 0.5, rnd.uniform(8, 12.5))
                if bh < 3:
                    u += 3
                    continue
                bd = rnd.uniform(1.0, 2.2)
                bt = min(ht - 1, rnd.uniform(5.5, 7.5))
                kipp = 0.0
                R.klotz(t, u + bd / 2, -ht + bt + 0.8, bd / 2 - 0.05, bt, y0, y0 + bh, rnd.choice(buecher), r=0.1, n=0)
                u += bd
                if rnd.random() < 0.05:
                    u += 2.5
    return


def baue_korb(z, m, t):
    h = m['h']
    r = min(m['b'], m['t']) / 2
    cx, cz = m['x'], m['z']
    korb_h = h * 0.7
    t.dreh(cx, cz, [(0, 0), (r * 0.85, 0), (r * 0.92, korb_h * 0.1), (r, korb_h), (r * 0.9, korb_h + 0.3), (r * 0.88, korb_h - 0.5),
                    (r * 0.78, 1.0), (0, 1.0)], 'Weide', segs=28, welle=(0.03, 16))
    # Zeitschriften ragen heraus
    for i, mt in enumerate(['Zeitung1', 'Zeitung2', 'Zeitung4', 'Zeitung3']):
        vs = t.klotz(cx - 3 + i * 2, cz, 0.3, r * 0.6, 1.2, h - (i % 2) * 1.5, mt, r=0.2, n=1)
        t.drehe(vs, (cx - 3 + i * 2, 1.2, cz), (0, 0, 1), math.radians(-12 + i * 8))


def baue_vase(z, m, t):
    h = m['h']
    r = min(m['b'], m['t']) / 2
    cx, cz = m['x'], m['z']
    prof = [(0, 0), (r * 0.55, 0), (r * 0.8, h * 0.12), (r * 0.98, h * 0.35), (r * 0.85, h * 0.6), (r * 0.45, h * 0.85),
            (r * 0.38, h * 0.95), (r * 0.48, h), (r * 0.38, h + 0.2), (0, h - 1)]
    t.dreh(cx, cz, prof, 'Keramik', segs=24, mats=None)
    # Pampasgras: gebogene Halme mit weichen, fedrigen Rispen (zur Spitze schmal, leicht nickend)
    rnd = random.Random(5)
    gesetzt = 0
    for i in range(40):
        if gesetzt >= 8:
            break
        a = rnd.uniform(0, 2 * PI)
        neig = rnd.uniform(0.15, 0.42)
        L = rnd.uniform(20, 32)
        d = V((math.cos(a) * neig, 1, math.sin(a) * neig)).normalized()
        quer = V((math.cos(a), 0, math.sin(a)))
        p0 = V((cx, h - 2, cz))
        def halm(u):   # Halm biegt sich nach außen über
            return p0 + d * L * u + quer * (L * 0.12 * u * u) - V((0, L * 0.05 * u * u, 0))
        p1 = halm(1.0)
        if not all(z.frei(q.x, q.z, q.y - 3, q.y + 4, r=2.5) for q in (halm(0.6), p1, halm(1.0) + (p1 - halm(0.9)).normalized() * 9)):
            continue
        t.rohr([halm(u) for u in (0, 0.25, 0.5, 0.75, 1.0)], [0.22, 0.2, 0.18, 0.16, 0.14], 'Rinde', n=4)
        # Rispe: setzt den Bogen fort, dick in der unteren Hälfte, fedrig unregelmäßig
        rl = rnd.uniform(13, 17)
        rich = (p1 - halm(0.9)).normalized()
        pts, rad = [], []
        for k in range(15):
            u = k / 14
            q = p1 + rich * rl * u + quer * (rl * 0.3 * u * u) - V((0, rl * 0.22 * u * u, 0))
            pts.append(q)
            rad.append(max(0.06, 1.6 * math.sin(PI * min(1.0, 0.1 + u * 0.92)) ** 0.7 * (1 - 0.45 * u)))
        vs = t.rohr(pts, rad, 'Pampas', n=10)
        achse = list(pts)
        for idx, v in enumerate(vs):   # fedrig: Querschnitt unregelmäßig zerzaust
            ring = min(idx // 10, len(achse) - 1)
            v.co = achse[ring] + (v.co - achse[ring]) * rnd.uniform(0.72, 1.18)
        t.weich(vs)
        gesetzt += 1
    # ein paar schmale, überhängende Grashalme am Vasenhals
    for k in range(5):
        a = k * 1.3 + 0.4
        quer = V((math.cos(a), 0, math.sin(a)))
        p0 = V((cx, h - 1, cz)) + quer * r * 0.3
        L = rnd.uniform(10, 15)
        pts = [p0 + quer * L * u * 0.8 + V((0, L * (0.9 * u - 1.0 * u * u), 0)) for u in (0, 0.25, 0.5, 0.75, 1.0)]
        if not all(z.frei(q.x, q.z, q.y - 2, q.y + 2, r=1) for q in pts[2:]):
            continue
        seite = V((-math.sin(a), 0, math.cos(a)))
        brt = [0.45, 0.4, 0.32, 0.2, 0.0]
        rl = [t.bm.verts.new(q + seite * b) for q, b in zip(pts, brt)]
        rr = [t.bm.verts.new(q - seite * b) for q, b in zip(pts, brt)]
        for j in range(4):
            t.face([rl[j], rl[j + 1], rr[j + 1], rr[j]] if j < 3 else [rl[j], rl[j + 1], rr[j]], 'Halm')


def baue_block(z, m, t):
    """Rückfall: weicher Klotz, Farbe nach Art."""
    h = max(m['h'], 0.6)
    mt = 'Teppich' if m['art'] == 'flach' else 'EicheHell'
    t.klotz(m['x'], m['z'], m['b'] / 2, m['t'] / 2, 0, h, mt, r=min(2.0, m['b'] / 4, m['t'] / 4),
            fo=min(1.0, h / 3), fu=0.3, n=3)


def baue_tisch_allg(z, m, t):
    if m['h'] > 30:
        baue_esstisch(z, m, t)
    else:
        baue_couchtisch(z, m, t, stil='couch' if m['b'] * m['t'] > 600 else 'ess')


def baue_couchtisch_mit_deko(z, m, t):
    baue_couchtisch(z, m, t)
    h = m['h']
    det = m.get('details', '')
    hb, ht = m['b'] / 2, m['t'] / 2
    # Teetasse mit Untertasse, Keks und Krümeln an einer freien Ecke
    if re.search('tasse|tee|kaffee', det, re.I):
        for sx, sz in ((1, -1), (-1, -1), (1, 1), (-1, 1)):
            cx, cz = m['x'] + sx * (hb - 7), m['z'] + sz * (ht - 6.5)
            if z.frei(cx, cz, h, h + 5, r=5):
                teetasse(t, cx, cz, h)
                rnd = random.Random(2)
                def auf_tisch(px, pz):
                    return abs(px - m['x']) < hb - 0.8 and abs(pz - m['z']) < ht - 0.8
                kruemel_streuen(t, cx, h, cz, 4.4, 8.5, 16, rnd, passt=auf_tisch)
                # angebissener Keks, der Biss zeigt zur Tasse
                kx, kz = cx - sx * 5.5, cz + sz * 1.0
                if abs(kx - m['x']) < hb - 2 and abs(kz - m['z']) < ht - 2:
                    # Biss zur Detail-Kamera hin (siehe ansichten), damit man ihn sieht
                    keks(t, kx, kz, h, r=1.9, biss=math.atan2(cz + sz * 26 - kz, cx + sx * 22 - kx) - 0.3, rnd=rnd)
                break
    if re.search('zeitung|zeitschrift', det, re.I):
        for sx in (-1, 1):
            cx, cz = m['x'] + sx * (hb - 10), m['z'] + 1
            if z.frei(cx, cz, h, h + 1, r=7):
                t.klotz(cx, cz, 5.0, 6.8, h, h + 0.35, 'Zeitung2', r=0.2, n=1, dreh=0.2 * sx)
                dr = 0.2 * sx + 0.12
                ox, oz = cx + 0.3, cz - 0.2
                t.klotz(ox, oz, 4.8, 6.5, h + 0.35, h + 0.5, 'Papier', r=0.2, n=1, dreh=dr)
                cs, sn = math.cos(dr), math.sin(dr)
                def lok(u, w):
                    return ox + u * cs - w * sn, oz + u * sn + w * cs
                # Titelband, Bildfeld, ein paar Zeilen (keine Schrift, keine Marke)
                for (u, w, hu, hw, mt) in ((0, -5.2, 4.5, 1.0, 'Zeitung1'), (-1.0, -0.8, 3.2, 3.0, 'Bild3'), (-1.8, 0.2, 1.2, 1.1, 'Bild1'),
                                           (3.0, -1.5, 1.2, 0.25, 'Kunststoff'), (3.0, -0.6, 1.2, 0.25, 'Kunststoff'),
                                           (3.0, 0.3, 1.2, 0.25, 'Kunststoff'), (0, 4.6, 4.0, 0.3, 'Kunststoff'), (-0.8, 5.5, 3.2, 0.3, 'Kunststoff')):
                    px, pz = lok(u, w)
                    t.klotz(px, pz, hu, hw, h + 0.5, h + 0.53, mt, n=0, dreh=dr, unten=False)
                break


def teetasse(t, cx, cz, h):
    # Untertasse
    t.dreh(cx, cz, [(0, h), (2.2, h), (3.6, h + 0.45), (3.9, h + 0.7), (3.6, h + 0.65), (2.2, h + 0.35), (0, h + 0.35)],
           'Porzellan', segs=36)
    y = h + 0.35
    # Tasse (dicke Wand, innen Tee)
    t.dreh(cx, cz, [(0, y), (1.5, y), (2.1, y + 0.6), (2.5, y + 2.0), (2.65, y + 3.6), (2.45, y + 3.7), (2.3, y + 2.2),
                    (1.9, y + 1.0), (0, y + 0.9)], 'Tasse', segs=36)
    t.dreh(cx, cz, [(0, y + 2.9), (2.36, y + 2.9), (0, y + 2.91)], 'Tee', segs=36)
    # Henkel
    def tr(yy):   # Außenradius der Tasse in der Höhe yy über der Untertasse
        tab = [(0.0, 1.5), (0.6, 2.1), (2.0, 2.5), (3.6, 2.65)]
        for (a0, r0), (a1, r1) in zip(tab, tab[1:]):
            if yy <= a1:
                return r0 + (r1 - r0) * (yy - a0) / (a1 - a0)
        return 2.65
    # Henkel: Ohrform in der senkrechten Ebene, ovaler Querschnitt, beide Enden tief in der Wand
    pts = []
    for k in range(25):
        ph = PI * k / 24
        yy = 2.4 + 1.0 * math.cos(ph)
        pts.append((cx + tr(yy) - 0.45 + 1.3 * math.sin(ph) ** 0.75, y + yy, cz))
    vs = t.rohr(pts, 0.3, 'Tasse', n=12, flach=0.75, seite=(0, 0, 1))
    t.weich(vs)
    # Teebeutel-Faden mit Etikett
    pts = [(cx - 1.2, y + 2.95, cz + 0.6), (cx - 2.4, y + 3.8, cz + 0.8), (cx - 2.8, y + 3.2, cz + 1.0), (cx - 3.0, y + 1.6, cz + 1.2)]
    t.rohr(pts, 0.05, 'Papier', n=3)
    t.klotz(cx - 3.0, cz + 1.25, 0.06, 0.7, y + 0.4, y + 1.6, 'Etikett', n=0)


def baue_kommode(z, m, t):
    baue_schrank(z, m, t, stil='kommode')
    h = m['h']
    hinten = wand_richtung(z, m)
    R = Rahmen(m, hinten)
    hb, ht = R.breite / 2, R.tiefe / 2
    if re.search('platten', m.get('details', ''), re.I):
        for u in (-hb * 0.45, hb * 0.45, 0):
            x, zz = R.xz(u, 0)
            if z.frei(x, zz, h, h + 4, r=11):
                # Plattenspieler
                R.klotz(t, u, 0, 10, 8.5, h, h + 2.4, 'Nuss', r=1.2, fo=0.5, fu=0.3, n=3)
                p = R.p(u - 2, h + 2.4, 0)
                t.dreh(p.x, p.z, [(0, h + 2.4), (7.0, h + 2.4), (7.0, h + 2.9), (0, h + 2.9)], 'Vinyl', segs=28)
                t.dreh(p.x, p.z, [(0, h + 2.9), (2.2, h + 2.9), (2.2, h + 2.95), (0, h + 2.95)], 'Etikett', segs=16)
                a = R.p(u + 7.5, h + 2.4, -5.5)
                t.zylinder(a, a + V((0, 1.6, 0)), 0.8, 'Messing', segs=10)
                b = R.p(u + 2.0, h + 3.2, 2.0)
                t.rohr([a + V((0, 1.6, 0)), R.p(u + 6.5, h + 3.6, 2.0), b], 0.22, 'Messing', n=5)
                # Schallplatten lehnen daneben (in Hüllen)
                for k, mt in enumerate(['Zeitung1', 'Zeitung3', 'Buch5']):
                    uu = u + (13 if u <= 0 else -13) + k * 0.7 * (1 if u <= 0 else -1)
                    x2, z2 = R.xz(uu, 0)
                    if abs(uu) < hb - 1 and z.frei(x2, z2, h, h + 14, r=3):
                        vs = R.klotz(t, uu, 1, 0.3, 7, h, h + 13.5, mt, r=0.2, n=1)
                        t.drehe(vs, R.p(uu, h, 1), (R.d[0], 0, R.d[1]), math.radians(8 + k * 4) * (1 if u <= 0 else -1))
                break


# Zuordnung über id/name (Reihenfolge zählt), Rückfall über die Art
BAUPLAN = [
    (r'\barm(lehne|links|rechts)?\b|armlehne', baue_armlehne),
    (r'sofalehne|^lehne|rückenlehne', baue_rueckenlehne),
    (r'sofa|couch(?!tisch)', baue_sofa),
    (r'sessel', baue_sessel),
    (r'couchtisch|beistelltisch', baue_couchtisch_mit_deko),
    (r'esstisch', baue_esstisch),
    (r'stuhl', baue_stuhl),
    (r'fensterbank', baue_fensterbank),
    (r'monstera', lambda z, m, t: baue_pflanze(z, m, t, 'monstera')),
    (r'ficus|pflanze|baum', lambda z, m, t: baue_pflanze(z, m, t, 'ficus')),
    (r'lampe', baue_stehlampe),
    (r'pouf|hocker', baue_pouf),
    (r'lowboard|fernsehboard|sideboard', baue_lowboard),
    (r'fernseh|tv|monitor', baue_fernseher),
    (r'kommode|schrank', baue_kommode),
    (r'teppich|matte|vorleger', baue_teppich),
    (r'regal', baue_regal),
    (r'korb', baue_korb),
    (r'vase', baue_vase),
]


def bauplan(m):
    s = m['id'] + ' ' + m.get('name', '')
    for muster_re, f in BAUPLAN:
        if re.search(muster_re, s, re.I):
            return f
    if m['art'] == 'tisch':
        return baue_tisch_allg
    if m['art'] == 'flach':
        return baue_teppich
    return baue_block


# ================================================================== Hülle
def freie_wandstelle(z, wand, breite, meiden=()):
    """Sucht auf einer Wand ein freies Stück (kein Möbel näher als 30 an der Wand)."""
    L = z.B if wand in ('n', 's') else z.T
    belegt = list(meiden)
    for m in z.moebel:
        if m['art'] == 'flach':
            continue
        if wand == 'n' and m['z'] - m['t'] / 2 < 30:
            belegt.append((m['x'] - m['b'] / 2, m['x'] + m['b'] / 2))
        if wand == 's' and m['z'] + m['t'] / 2 > z.T - 30:
            belegt.append((m['x'] - m['b'] / 2, m['x'] + m['b'] / 2))
        if wand == 'w' and m['x'] - m['b'] / 2 < 30:
            belegt.append((m['z'] - m['t'] / 2, m['z'] + m['t'] / 2))
        if wand == 'o' and m['x'] + m['b'] / 2 > z.B - 30:
            belegt.append((m['z'] - m['t'] / 2, m['z'] + m['t'] / 2))
    for a in range(12, int(L - breite - 12)):
        if all(a + breite + 3 < b0 or a - 3 > b1 for b0, b1 in belegt):
            return a
    return None


def huelle(z):
    B, T, H = z.B, z.T, z.H
    d = 4.0
    # Boden
    boden = Teil('boden', kante=10)
    boden.quader(-d, B + d, -1.0, 0.0, -d, T + d, 'Parkett')
    # Fenster über der Fensterbank (oder mittig auf der Nordwand)
    fb = z.finde('fensterbank')
    if fb and fb['z'] - fb['t'] / 2 < 20:
        fx0, fx1 = fb['x'] - fb['b'] / 2 + 4, fb['x'] + fb['b'] / 2 - 4
        fy0 = fb['h'] + 0.5
    else:
        fx0, fx1 = B * 0.55, B * 0.55 + 100
        fy0 = 45
    fy1 = min(H - 14, fy0 + 75)
    tuer_x = freie_wandstelle(z, 'n', 50, meiden=[(fx0 - 15, fx1 + 15)])
    tuer = (tuer_x, tuer_x + 46) if tuer_x is not None else None
    tuer_h = 102
    oeff = {'n': [(fx0, fx1, fy0, fy1)] + ([(tuer[0], tuer[1], 0, tuer_h)] if tuer else []), 's': [], 'w': [], 'o': []}
    # Wände: (name, Länge, Position)
    wand_mat = {'n': 'Wand', 's': 'Wand', 'o': 'Wand', 'w': 'Wand'}
    tv = z.finde('fernseh')
    if tv:
        wand_mat[{(0, -1): 'n', (0, 1): 's', (-1, 0): 'w', (1, 0): 'o'}[wand_richtung(z, tv)]] = 'WandTV'
    waende = {}
    for w in ('n', 's', 'w', 'o'):
        t = Teil('wand_' + w, kante=30)
        waende[w] = t
        L = B if w in ('n', 's') else T
        # Wand aus Streifen um die Öffnungen herum (u entlang der Wand, v hoch)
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
        ueber = -d if w in ('n', 's') else 0
        u_anf, u_end = (-d, L + d) if w in ('n', 's') else (0, L)
        schnitte = sorted(oeff[w])
        u = u_anf
        for (o0, o1, v0, v1) in schnitte:
            kasten(u, o0, 0, H)
            kasten(o0, o1, 0, v0)
            kasten(o0, o1, v1, H)
            u = o1
        kasten(u, u_end, 0, H)
        # Fußleiste (spart Türen aus)
        lu = u_anf + (d if w in ('n', 's') else 0)
        teile = [(0 if w in ('n', 's') else 0, L)]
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
    # Fenster und Tür in die Nordwand
    fenster(waende['n'], z, fx0, fx1, fy0, fy1, d)
    if tuer:
        tuer_bauen(waende['n'], z, tuer[0], tuer[1], tuer_h, d)
    # Kleinigkeiten an den Wänden
    wanddeko(z, waende)
    # Decke
    decke = Teil('decke', kante=10)
    decke.quader(-d, B + d, H, H + d, -d, T + d, 'Decke')
    return dict(fenster=(fx0, fx1, fy0, fy1), tuer=tuer, waende=waende)


def fussleiste(t, w, a, b, z):
    B, T = z.B, z.T
    hh, dd = 4.0, 0.9
    if w == 'n':
        t.klotz((a + b) / 2, dd / 2, (b - a) / 2, dd / 2, 0, hh, 'Leiste', r=0, fo=0.4, n=0, m=2, unten=False)
    elif w == 's':
        t.klotz((a + b) / 2, T - dd / 2, (b - a) / 2, dd / 2, 0, hh, 'Leiste', r=0, fo=0.4, n=0, m=2, unten=False)
    elif w == 'w':
        t.klotz(dd / 2, (a + b) / 2, dd / 2, (b - a) / 2, 0, hh, 'Leiste', r=0, fo=0.4, n=0, m=2, unten=False)
    else:
        t.klotz(B - dd / 2, (a + b) / 2, dd / 2, (b - a) / 2, 0, hh, 'Leiste', r=0, fo=0.4, n=0, m=2, unten=False)


def fenster(t, z, x0, x1, y0, y1, d):
    """Großes Sprossenfenster in der Nordwand (z = 0): Rahmen, Sprossen, Glas, Vorhänge, Stange."""
    rb = 2.2
    # Blendrahmen
    t.quader(x0, x1, y0, y0 + rb, -d * 0.7, -d * 0.2, 'Leiste')
    t.quader(x0, x1, y1 - rb, y1, -d * 0.7, -d * 0.2, 'Leiste')
    t.quader(x0, x0 + rb, y0, y1, -d * 0.7, -d * 0.2, 'Leiste')
    t.quader(x1 - rb, x1, y0, y1, -d * 0.7, -d * 0.2, 'Leiste')
    # Flügel: 3 Felder breit, Kämpfer oben
    felder = max(2, round((x1 - x0) / 34))
    fbw = (x1 - x0) / felder
    for i in range(1, felder):
        xm = x0 + i * fbw
        t.quader(xm - 1.2, xm + 1.2, y0, y1, -d * 0.7, -d * 0.15, 'Leiste')
    kaempfer = y1 - (y1 - y0) * 0.28
    t.quader(x0, x1, kaempfer - 1.0, kaempfer + 1.0, -d * 0.7, -d * 0.15, 'Leiste')
    # Sprossen in den unteren Feldern
    for i in range(felder):
        xm = x0 + (i + 0.5) * fbw
        t.quader(xm - 0.4, xm + 0.4, y0, kaempfer, -d * 0.55, -d * 0.3, 'Leiste')
        ym = (y0 + kaempfer) / 2
        t.quader(x0 + i * fbw, x0 + (i + 1) * fbw, ym - 0.4, ym + 0.4, -d * 0.55, -d * 0.3, 'Leiste')
    # Griffe
    for i in range(felder):
        xg = x0 + (i + 1) * fbw - 3.5
        t.klotz(xg, -d * 0.15 + 0.4, 0.35, 0.4, (y0 + kaempfer) / 2 - 3, (y0 + kaempfer) / 2 + 1, 'Messing', r=0.2, n=1)
    # Glas
    gl = [V((x0, y0, -d * 0.45)), V((x1, y0, -d * 0.45)), V((x1, y1, -d * 0.45)), V((x0, y1, -d * 0.45))]
    f = t.face([t.bm.verts.new(p) for p in gl], 'Glas')
    # Vorhangstange und Vorhänge (wellig, bis knapp über die Fensterbank)
    ys = y1 + 6
    t.zylinder((x0 - 22, ys, 3.0), (x1 + 22, ys, 3.0), 0.55, 'Messing', segs=8)
    for xe in (x0 - 22, x1 + 22):
        t.kugel((xe, ys, 3.0), 1.1, 'Messing', segs=8, ringe=5)
        t.zylinder((xe + (3 if xe < x0 else -3), ys, 0), (xe + (3 if xe < x0 else -3), ys, 3.0), 0.4, 'Messing', segs=6)
    for sx, xa, xb in ((-1, x0 - 20, x0 + 2), (1, x1 - 2, x1 + 20)):
        n = 16
        unten_y = y0 + 1.5
        ringe = []
        for k in range(n + 1):
            s = k / n
            x = xa + (xb - xa) * s
            zz = 3.0 + 1.5 + 1.4 * math.sin(s * PI * 7)
            ringe.append((x, zz))
        vs_o = [t.bm.verts.new(V((x, ys - 1, zz))) for x, zz in ringe]
        vs_m = [t.bm.verts.new(V((x + sx * 0.8, (ys + unten_y) / 2, zz + 0.3))) for x, zz in ringe]
        vs_u = [t.bm.verts.new(V((x + sx * 2.0, unten_y, zz + 0.6))) for x, zz in ringe]
        for k in range(n):
            t.face([vs_o[k], vs_o[k + 1], vs_m[k + 1], vs_m[k]], 'Vorhang')
            t.face([vs_m[k], vs_m[k + 1], vs_u[k + 1], vs_u[k]], 'Vorhang')
        # Raffhalter
        t.zylinder((xa + (xb - xa) * 0.5 + sx * 0.8, (ys + unten_y) / 2 - 8, 1.5), (xa + (xb - xa) * 0.5 + sx * 0.8, (ys + unten_y) / 2 - 8, 6.5),
                   0.6, 'Kissen3', segs=6)


def tuer_bauen(t, z, x0, x1, h, d):
    """Tür in der Nordwand: Zarge, Türblatt mit Füllungen, Messingklinke, Lichtschalter daneben."""
    zb = 2.2
    t.quader(x0 - zb, x0, 0, h + zb, -d, 0.8, 'Leiste')
    t.quader(x1, x1 + zb, 0, h + zb, -d, 0.8, 'Leiste')
    t.quader(x0 - zb, x1 + zb, h, h + zb, -d, 0.8, 'Leiste')
    # Türblatt etwas zurückgesetzt
    t.quader(x0, x1, 0.4, h, -d * 0.6, -d * 0.6 + 1.6, 'Tuer')
    # Füllungen
    for y0, y1 in ((10, h * 0.45), (h * 0.52, h - 8)):
        t.klotz((x0 + x1) / 2, -d * 0.6 + 1.6, (x1 - x0) / 2 - 6, 0.3, y0, y1, 'Tuer', r=0, fo=0.25, n=0, m=1)
    # Klinke
    kx = x1 - 5
    t.klotz(kx, -d * 0.6 + 2.0, 1.0, 0.4, 48, 54, 'Messing', r=0.6, n=2)
    t.rohr([(kx, 52, -d * 0.6 + 2.2), (kx, 52, -d * 0.6 + 3.6), (kx - 4.5, 52, -d * 0.6 + 3.8)], 0.45, 'Messing', n=6)
    # Lichtschalter
    t.klotz(x1 + zb + 5, 0.3, 2.0, 0.3, 50, 54, 'Weiss', r=0.4, fo=0.15, n=2, m=1)
    t.klotz(x1 + zb + 5, 0.65, 1.2, 0.15, 50.8, 53.2, 'Weiss', r=0.3, n=1)


def steckdose(t, w, u, y, z):
    """Steckdose an Wand w auf Position u (entlang der Wand)."""
    B, T = z.B, z.T
    if w == 'w':
        t.klotz(0.3, u, 0.3, 2.0, y - 2, y + 2, 'Weiss', r=0.4, fo=0.15, n=2, m=1)
        t.dreh(0, 0, [(0, 0), (1.3, 0), (1.3, 0.2), (0, 0.2)], 'Weiss', segs=14, achse=((0.6, y, u), (1, 0, 0)))
        for dz in (-0.45, 0.45):
            t.dreh(0, 0, [(0, 0), (0.18, 0), (0.18, 0.05), (0, 0.05)], 'Kunststoff', segs=6, achse=((0.8, y, u + dz), (1, 0, 0)))
        return V((1.0, y, u))
    if w == 'o':
        t.klotz(B - 0.3, u, 0.3, 2.0, y - 2, y + 2, 'Weiss', r=0.4, fo=0.15, n=2, m=1)
        return V((B - 1.0, y, u))
    if w == 's':
        t.klotz(u, T - 0.3, 2.0, 0.3, y - 2, y + 2, 'Weiss', r=0.4, fo=0.15, n=2, m=1)
        return V((u, y, T - 1.0))
    t.klotz(u, 0.3, 2.0, 0.3, y - 2, y + 2, 'Weiss', r=0.4, fo=0.15, n=2, m=1)
    return V((u, y, 1.0))


def bilderrahmen(t, w, u, y, bb, hh, z, stil=0):
    """Bilderrahmen mit einem schlichten Landschaftsbild aus Farbflächen (kein Motiv aus Film oder Marke)."""
    B, T = z.B, z.T
    def P(uu, vv, tt):   # uu entlang der Wand, vv hoch, tt in den Raum
        if w == 's':
            return V((uu, vv, T - tt))
        if w == 'n':
            return V((uu, vv, tt))
        if w == 'w':
            return V((tt, vv, uu))
        return V((B - tt, vv, uu))
    def flach(u0, u1, v0, v1, tt, mt):
        vs = [t.bm.verts.new(P(a, b, tt)) for a, b in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
        f = t.face(vs, mt)
        f.normal_update()
        n = P(0, 0, 1) - P(0, 0, 0)
        if f.normal.dot(n) < 0:
            f.normal_flip()
    rb = 1.4
    rahmen = 'Gold' if stil == 1 else ('Nuss' if stil == 2 else 'Weiss')
    # Rahmenleisten als kleine Klötze
    for (u0, u1, v0, v1) in ((u - bb / 2, u + bb / 2, y - hh / 2, y - hh / 2 + rb), (u - bb / 2, u + bb / 2, y + hh / 2 - rb, y + hh / 2),
                             (u - bb / 2, u - bb / 2 + rb, y - hh / 2, y + hh / 2), (u + bb / 2 - rb, u + bb / 2, y - hh / 2, y + hh / 2)):
        a, b = P(u0, v0, 0), P(u1, v1, 1.0)
        lo = V((min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)))
        hi = V((max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)))
        t.klotz((lo.x + hi.x) / 2, (lo.z + hi.z) / 2, (hi.x - lo.x) / 2, (hi.z - lo.z) / 2, lo.y, hi.y, rahmen,
                r=0.15, fo=0.3, fu=0.3, n=1, m=1)
    # Passepartout und Bild
    flach(u - bb / 2 + rb, u + bb / 2 - rb, y - hh / 2 + rb, y + hh / 2 - rb, 0.4, 'Bild5')
    iu0, iu1 = u - bb / 2 + rb + 2.2, u + bb / 2 - rb - 2.2
    iv0, iv1 = y - hh / 2 + rb + 2.2, y + hh / 2 - rb - 2.2
    if stil == 0:   # Sonnenuntergang über Hügeln
        flach(iu0, iu1, iv0 + (iv1 - iv0) * 0.35, iv1, 0.5, 'Bild1')
        flach(iu0, iu1, iv0, iv0 + (iv1 - iv0) * 0.38, 0.55, 'Bild3')
        # Sonne als Kreis
        cu, cv, rr = (iu0 + iu1) / 2 + (iu1 - iu0) * 0.15, iv0 + (iv1 - iv0) * 0.55, (iu1 - iu0) * 0.14
        vs = [t.bm.verts.new(P(cu + math.cos(a) * rr, cv + math.sin(a) * rr, 0.53)) for a in [2 * PI * k / 16 for k in range(16)]]
        f = t.face(vs, 'Bild2')
        f.normal_update()
        if f.normal.dot(P(0, 0, 1) - P(0, 0, 0)) < 0:
            f.normal_flip()
    elif stil == 1:  # drei Farbfelder
        hu = (iu1 - iu0)
        flach(iu0, iu1, iv0, iv1, 0.5, 'Bild4')
        flach(iu0 + hu * 0.12, iu0 + hu * 0.55, iv0 + 2, iv1 - 6, 0.55, 'Bild2')
        flach(iu0 + hu * 0.45, iu1 - hu * 0.12, iv0 + 6, iv1 - 2, 0.6, 'Bild1')
    else:            # Meer und Segel
        flach(iu0, iu1, iv0, iv1, 0.5, 'Bild5')
        flach(iu0, iu1, iv0, iv0 + (iv1 - iv0) * 0.4, 0.55, 'Buch2')
        vs = [t.bm.verts.new(P(*q)) for q in ((iu0 + (iu1 - iu0) * 0.4, iv0 + (iv1 - iv0) * 0.42, 0.6),
                                             (iu0 + (iu1 - iu0) * 0.65, iv0 + (iv1 - iv0) * 0.42, 0.6),
                                             (iu0 + (iu1 - iu0) * 0.5, iv0 + (iv1 - iv0) * 0.85, 0.6))]
        f = t.face(vs, 'Bild2')
        f.normal_update()
        if f.normal.dot(P(0, 0, 1) - P(0, 0, 0)) < 0:
            f.normal_flip()


def wanddeko(z, waende):
    B, T, H = z.B, z.T, z.H
    # Bilder über der Sofalehne (oder über dem höchsten Möbel an der Südwand)
    lehne = z.finde('lehne')
    if lehne:
        w = wand_richtung(z, lehne)
        wn = {(0, -1): 'n', (0, 1): 's', (-1, 0): 'w', (1, 0): 'o'}[w]
        u = lehne['x'] if wn in ('n', 's') else lehne['z']
        y = lehne['h'] + 32
        t = waende[wn]
        bilderrahmen(t, wn, u - 30, y + 2, 26, 34, z, stil=0)
        bilderrahmen(t, wn, u + 2, y - 4, 22, 22, z, stil=1)
        bilderrahmen(t, wn, u + 28, y + 6, 18, 24, z, stil=2)
    # Steckdose und Mehrfachstecker beim Fernseher, Kabel vom Möbel zur Dose
    tv = z.finde('fernseh')
    if tv:
        w = wand_richtung(z, tv)
        wn = {(0, -1): 'n', (0, 1): 's', (-1, 0): 'w', (1, 0): 'o'}[w]
        unter = None
        for m in z.moebel:
            if m is not tv and abs(m['x'] - tv['x']) < m['b'] / 2 and abs(m['z'] - tv['z']) < m['t'] / 2:
                unter = m
        if unter and wn == 'w':
            u = unter['z'] + unter['t'] / 2 + 6
            dose = steckdose(waende['w'], 'w', u, 7, z)
            klein = Teil('kleinkram_tv')
            # Kabel vom Möbelende über den Boden zur Dose
            ende = V((3.0, unter['h'] - 4, unter['z'] + unter['t'] / 2 - 2))
            pts = [ende, V((3.5, unter['h'] * 0.4, unter['z'] + unter['t'] / 2 + 0.5)), V((3.0, 0.35, unter['z'] + unter['t'] / 2 + 2.5)),
                   V((2.0, 0.35, u - 2.5)), V((1.6, 2.0, u - 0.8)), dose + V((0.2, 0, 0))]
            klein.rohr(pts, 0.3, 'Kabel', n=5)
            pts2 = [ende + V((0.8, 0, -1.5)), V((4.5, unter['h'] * 0.3, unter['z'] + unter['t'] / 2 + 0.6)),
                    V((5.0, 0.35, unter['z'] + unter['t'] / 2 + 4)), V((2.5, 0.35, u + 1)), V((1.4, 4.0, u + 0.4)), dose + V((0.2, 0.6, 0.5))]
            klein.rohr(pts2, 0.25, 'KabelWeiss', n=5)
    # Steckdose neben der Kommode, Wanduhr über dem Esstisch
    km = z.finde('kommode')
    if km:
        steckdose(waende['s'], 's', km['x'] - km['b'] / 2 - 8, 7, z)
    et = z.finde('esstisch')
    if et and et['x'] > B * 0.6:
        t = waende['o']
        y = 88
        p = V((B - 0.8, y, et['z']))
        t.dreh(0, 0, [(0, 0), (9, 0), (9.6, 0.6), (9.2, 1.4), (0, 1.2)], 'Messing', segs=28, achse=((B, y, et['z']), (-1, 0, 0)))
        t.dreh(0, 0, [(0, 0), (8.4, 0), (0, 0.02)], 'Porzellan', segs=28, achse=((B - 1.25, y, et['z']), (-1, 0, 0)))
        for k in range(12):
            a = 2 * PI * k / 12
            q = V((B - 1.3, y + math.cos(a) * 7.2, et['z'] + math.sin(a) * 7.2))
            t.klotz(q.x, q.z, 0.05, 0.25 if k % 3 else 0.4, q.y - (0.9 if k % 3 else 1.4), q.y + (0.9 if k % 3 else 1.4), 'Kunststoff', n=0)
        # Zeiger (zehn nach vier)
        for laenge, a, dick in ((4.5, math.radians(120), 0.35), (6.8, math.radians(-60 + 120), 0.22)):
            q = V((B - 1.4, y + math.cos(a) * laenge, et['z'] + math.sin(a) * laenge))
            t.rohr([V((B - 1.4, y, et['z'])), q], dick, 'Kunststoff', n=4)
        t.kugel((B - 1.5, y, et['z']), 0.6, 'Messing', segs=8, ringe=4)


# ================================================================== Krümel und Keks
def kruemel(t, x, y0, zz, s, mat='Kruemel', rnd=None):
    """Weicher, unregelmäßiger Gebäckkrümel: rundlich, unten flach aufliegend, Größe s (halber Durchmesser)."""
    rnd = rnd or random.Random(int(x * 1000 + zz * 7))
    segs, ringe = (10, 7) if s > 0.3 else (8, 5)
    vs = t.kugel((0, 0, 0), 1, mat, segs=segs, ringe=ringe)
    a = [rnd.uniform(1.5, 3.2) for _ in range(3)]
    ph = [rnd.uniform(0, 2 * PI) for _ in range(3)]
    sk = (rnd.uniform(0.85, 1.25), rnd.uniform(0.55, 0.8), rnd.uniform(0.75, 1.1))
    dr = rnd.uniform(0, 2 * PI)
    cs, sn = math.cos(dr), math.sin(dr)
    for v in vs:
        q = v.co
        f = (1 + 0.2 * math.sin(a[0] * q.x + ph[0]) * math.cos(a[1] * q.z + ph[1]) + 0.12 * math.sin(a[2] * q.y + ph[2])
             + 0.06 * math.sin(7.1 * q.x + 5.3 * q.z + ph[0] * 2))
        px, py, pz = q.x * f * sk[0], q.y * f * sk[1], q.z * f * sk[2]
        if py < -0.25 * sk[1]:
            py = -0.25 * sk[1] + (py + 0.25 * sk[1]) * 0.25   # liegt auf
        v.co = V((x + (px * cs - pz * sn) * s, y0 + (py + 0.32 * sk[1]) * s, zz + (px * sn + pz * cs) * s))
    t.weich(vs)
    return vs


def kruemel_streuen(t, cx, y0, cz, r0, r1, anzahl, rnd, passt=None, mats=('Kruemel', 'Keks')):
    """Krümel um einen Mittelpunkt: viele kleine, wenige große (wie beim Abbeißen)."""
    for i in range(anzahl * 3):
        if anzahl <= 0:
            break
        a = rnd.uniform(0, 2 * PI)
        rr = r0 + (r1 - r0) * rnd.random() ** 0.7
        px, pz = cx + math.cos(a) * rr, cz + math.sin(a) * rr
        if passt and not passt(px, pz):
            continue
        s = 0.12 + 0.5 * rnd.random() ** 2.6
        kruemel(t, px, y0, pz, s, mats[0] if rnd.random() < 0.6 else mats[1], rnd)
        anzahl -= 1


def keks(t, cx, cz, h, r=1.9, biss=0.6, rnd=None, mat='Keks', chips='Schoko'):
    """Runder Butterkeks mit weicher Kante, angebissen (biss = Richtung des Bisses), ein paar Schokostückchen."""
    rnd = rnd or random.Random(7)
    n = 36
    br, bd = r * 0.55, r * 1.25                  # Bissradius, Abstand des Bisskreises von der Mitte
    bx, bz = math.cos(biss) * bd, math.sin(biss) * bd
    def rand(a):
        rr = r * (1 + 0.025 * math.sin(5 * a + 1.3))
        px, pz = math.cos(a) * rr, math.sin(a) * rr
        dx, dz = px - bx, pz - bz
        dist = math.hypot(dx, dz)
        if dist < br:                            # in den Biss: auf den Bisskreis zurückziehen (zur Mitte hin)
            lo, hi = 0.0, rr
            for _ in range(18):
                m = (lo + hi) / 2
                if math.hypot(math.cos(a) * m - bx, math.sin(a) * m - bz) < br:
                    hi = m
                else:
                    lo = m
            rr = lo
        return rr
    dicke = 0.62
    prof = [(0.0, 0.0), (0.93, 0.0), (1.0, 0.25), (1.0, 0.6), (0.94, 0.9), (0.8, 1.0), (0.0, 1.06)]
    ringe = []
    for f, yy in prof:
        ring = []
        for k in range(n):
            a = 2 * PI * k / n
            rr = rand(a)
            ring.append(V((cx + math.cos(a) * (rr * f if f > 0 else 0.0) , h + yy * dicke, cz + math.sin(a) * (rr * f if f > 0 else 0.0))))
        ringe.append(ring)
    bv = [[t.bm.verts.new(p) for p in rg] for rg in ringe]
    fs = []
    for i in range(len(bv) - 1):
        for k in range(n):
            k1 = (k + 1) % n
            fs.append(t.face([bv[i][k], bv[i][k1], bv[i + 1][k1], bv[i + 1][k]], mat))
    bmesh.ops.remove_doubles(t.bm, verts=bv[0] + bv[-1], dist=1e-5)
    fs = [f for f in fs if f.is_valid]
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    t.weich(fs)
    # Schokostückchen oben (nicht im Biss)
    for i in range(5):
        a = i * 2.4 + rnd.uniform(-0.4, 0.4)
        rr = rnd.uniform(0.25, 0.75) * r
        px, pz = math.cos(a) * rr, math.sin(a) * rr
        if math.hypot(px - bx, pz - bz) < br + 0.3:
            continue
        kruemel(t, cx + px, h + dicke * 0.97, cz + pz, rnd.uniform(0.13, 0.2), chips, rnd)
    # Krümel an der Bissstelle
    kruemel_streuen(t, cx + bx * 0.9, h, cz + bz * 0.9, br * 0.6, br * 1.8, 5, rnd)


# ================================================================== Ringelsocke
def socke(t, x, zz, y0, richtung, groesse=1.0, knick=1.0, farben=('Ringel1', 'Ringel2', 'Ringel3', 'SockeInnen', 'SockeBund')):
    """Liebevoll hingeworfene Ringelsocke, flach auf der Seite liegend: Bündchen mit Rippen und offener Öffnung,
    Schaft mit weichem Knick, Ferse als ausgebeulte Tasche (andere Farbe), Fußteil, runde Spitze.
    (x, zz) = ungefähr die Ferse, y0 = Boden darunter, richtung = Richtung des Schafts (Bogenmaß, Spiel-xz).
    Ringel als echte Farbringe (Materialien je Ring), damit sie auch im GLB stimmen."""
    f1, f2, f3, fi, fb = farben
    g = groesse
    Ls, Lf = 6.8 * g, 8.2 * g          # Schaft (inkl. Bündchen), Fuß (ab Ferse)
    Lh = 2.6 * g                       # Fersenbogen
    L = Ls + Lh + Lf
    ds = 0.3 * g
    nseg = int(L / ds)
    ds = L / nseg
    n = 22
    # Rückgrat: Richtung über die Länge (Krümmung), Start am Bündchen
    def kruemmung(s):
        k = 0.0
        # weicher Knick im Schaft, gegen die Fersenrichtung
        k += -0.32 * knick * math.exp(-((s - 2.8 * g) / (0.9 * g)) ** 2) / (0.9 * g * math.sqrt(PI))
        # Ferse: zusammen etwa 78 Grad
        if Ls <= s <= Ls + Lh:
            k += math.radians(78) / Lh * math.sin(PI * (s - Ls) / Lh) * PI / 2
        # Fuß leicht gebogen
        if s > Ls + Lh:
            k += -0.025 / g
        return k
    pts, kurs = [], []
    h = 0.0
    p = V((0, 0, 0))
    for i in range(nseg + 1):
        s = i * ds
        pts.append(p.copy())
        kurs.append(h)
        h += kruemmung(s + ds / 2) * ds
        p = p + V((math.cos(h), 0, math.sin(h))) * ds
    # Ferse liegt bei s = Ls + Lh/2: dorthin verschieben, dann drehen
    iF = int((Ls + Lh * 0.5) / ds)
    mitte = pts[iF].copy()
    cs0, sn0 = math.cos(richtung), math.sin(richtung)
    def welt(q):
        q = q - mitte
        return V((x + q.x * cs0 - q.z * sn0, q.y, zz + q.x * sn0 + q.z * cs0))
    ringe, info = [], []
    for i in range(nseg + 1):
        s = i * ds
        hd = kurs[i]
        d = V((math.cos(hd), 0, math.sin(hd)))
        sd = V((-math.sin(hd), 0, math.cos(hd)))       # Innenseite der Fersenkurve
        oben = V((0, 1, 0))
        # halbe Breite und halbe Dicke
        W = 1.72 * g
        Hh = 0.55 * g
        if s < 1.5 * g:                                 # Bündchen: etwas offen und rund
            u = 1 - s / (1.5 * g)
            Hh += 0.55 * g * u ** 1.5
            W -= 0.1 * g
        fu = (s - (L - 2.3 * g)) / (2.3 * g)           # Spitze: rund zulaufen
        if fu > 0:
            fu = min(fu, 1.0)
            k = math.sqrt(max(0.0, 1 - fu ** 2.2))
            W *= max(k, 0.0)
            Hh *= max(k ** 0.8, 0.0)
        # weiche Falten im Schaft und am Spann
        Hh *= 1 + 0.2 * math.sin(s / g * 2.6 + 0.7) * (1 if s < Ls else 0.4)
        W *= 1 + 0.04 * math.sin(s / g * 2.6 + 2.0) * (1 if s < Ls else 0.3)
        ferse = math.exp(-((s - (Ls + Lh * 0.45)) / (1.1 * g)) ** 2)
        rolle = math.radians(14) * math.exp(-((s - 1.0 * g) / (2.0 * g)) ** 2)   # Bündchen leicht aufgekantet
        ring = []
        for k in range(n):
            th = 2 * PI * k / n
            c, sn = math.cos(th), math.sin(th)
            px = W * math.copysign(abs(c) ** 0.75, c)
            py = Hh * math.copysign(abs(sn) ** 0.8, sn)
            if py < 0:
                py *= 0.65                               # liegt flach auf
            if px < 0:                                   # Fersentasche beult nach außen
                px *= 1 + 0.38 * ferse * abs(c) ** 0.5
                py *= 1 + 0.7 * ferse
            # Rolle um die Längsachse
            qy = py * math.cos(rolle) + px * math.sin(rolle)
            qx = px * math.cos(rolle) - py * math.sin(rolle)
            ring.append(pts[i] + sd * qx + oben * (qy + Hh * 0.65))
        ringe.append(ring)
        info.append((s, ferse))
    # Mittel- und Spitzenring: letzter Ring zu einem Punkt
    spitze = sum(ringe[-1], V((0, 0, 0))) / n
    # in die Welt
    tiefst = min(welt(q).y for r in ringe for q in r)
    heb = y0 + 0.02 - tiefst
    def wv(q):
        w = welt(q)
        return t.bm.verts.new(V((w.x, w.y + heb, w.z)))
    bv = [[wv(q) for q in r] for r in ringe[:-1]]
    vsp = wv(spitze)
    fs = []
    for i in range(len(bv) - 1):
        s, ferse = info[i]
        streif = f1 if (i // 3) % 2 == 0 else f2
        for k in range(n):
            k1 = (k + 1) % n
            th = 2 * PI * (k + 0.5) / n
            if s < 1.5 * g:
                mt = fb
            elif s > L - 2.4 * g:
                mt = f3
            elif ferse > 0.35 and math.cos(th) < -0.15:
                mt = f3
            else:
                mt = streif
            fs.append(t.face([bv[i][k], bv[i][k1], bv[i + 1][k1], bv[i + 1][k]], mt))
    for k in range(n):
        fs.append(t.face([bv[-1][k], bv[-1][(k + 1) % n], vsp], f3))
    # Öffnung: Lippe und dunkles Innenfutter ein Stück hinein
    o = bv[0]
    mitte0 = sum((v.co for v in o), V((0, 0, 0))) / n
    ein = (sum((v.co for v in bv[3]), V((0, 0, 0))) / n - mitte0)
    innen1 = [t.bm.verts.new(mitte0 + (v.co - mitte0) * 0.86 + ein * 0.05) for v in o]
    innen2 = [t.bm.verts.new(mitte0 + (v.co - mitte0) * 0.55 + ein * 1.6) for v in o]
    for k in range(n):
        k1 = (k + 1) % n
        fs.append(t.face([o[k1], o[k], innen1[k], innen1[k1]], fb))
        fs.append(t.face([innen1[k1], innen1[k], innen2[k], innen2[k1]], fi))
    fs.append(t.face(innen2, fi))
    bmesh.ops.recalc_face_normals(t.bm, faces=fs)
    t.weich(fs)
    return fs


# ================================================================== Kleinkram auf dem Boden
def kleinkram(z):
    t = Teil('kleinkram')
    rnd = random.Random(42)
    def platz(x, zz, r, y1=4, ausser=()):
        for k in range(60):
            a = k * 2.4
            rr = k * 1.2
            px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
            if z.auto_pos and math.hypot(px - z.auto_pos[0], pz - z.auto_pos[2]) < r + 9:
                continue
            if 8 < px < z.B - 8 and 8 < pz < z.T - 8 and z.frei(px, pz, 0, y1, r=r) and z.frei_moebel(px, pz, r, ausser):
                z.kram.append((px, pz, r + 2))
                return px, pz
        return None
    # Socke vor dem Sofa
    sofa = z.finde('^sofa$') or z.finde('sofa')
    if sofa:
        if z.auto_pos:   # gut sichtbar im Autoblick: zwischen Linse und Sofa
            ax, _, az = z.auto_pos
            p = platz(ax + (sofa['x'] - ax) * 0.3 + 6, az + (sofa['z'] - az) * 0.3, 6)
        else:
            p = platz(sofa['x'] - sofa['b'] * 0.25, sofa['z'] - sofa['t'] / 2 - 8, 6)
        if p:
            x, zz = p
            y0 = (tp['h'] if (tp := z.finde('teppich')) and abs(x - tp['x']) < tp['b'] / 2 and abs(zz - tp['z']) < tp['t'] / 2 else 0)
            # Ringelsocke, auf der Seite liegend; Schaft quer zum Blick, die Ferse zeigt zur Linse
            if z.auto_pos:
                blick = math.atan2(sofa['z'] - z.auto_pos[2], sofa['x'] - z.auto_pos[0])
            else:
                blick = PI / 2
            socke(t, x, zz, y0, blick + PI / 2 + 0.35, groesse=1.05)
    # Wollknäuel mit langem Faden
    pouf = z.finde('pouf') or z.finde('sessel')
    if pouf:
        p = platz(pouf['x'] + pouf['b'] / 2 + 6, pouf['z'] + 4, 4)
        if p:
            x, zz = p
            t.kugel((x, 2.6, zz), 2.6, 'Wolle', segs=14, ringe=9)
            for k in range(5):
                a = k * 0.7
                pts = [(x + math.cos(a + s * 2.2) * 2.7, 2.6 + math.sin(s * 3.1 + k) * 2.2, zz + math.sin(a + s * 2.2) * 2.7)
                       for s in [i / 6 for i in range(7)]]
                t.rohr(pts, 0.16, 'Wolle', n=4, deckel=False)
            pts = [(x - 2.0, 0.2, zz + 1.5)]
            ang = 2.3
            px, pz = x - 2.0, zz + 1.5
            for i in range(26):
                ang += rnd.uniform(-0.6, 0.6)
                nx, nz = px + math.cos(ang) * 2.5, pz + math.sin(ang) * 2.5
                if not (6 < nx < z.B - 6 and 6 < nz < z.T - 6) or not z.frei_moebel(nx, nz, 1):
                    ang += 1.5
                    continue
                px, pz = nx, nz
                pts.append((px, 0.18, pz))
            if len(pts) > 3:
                t.rohr(pts, 0.14, 'Wolle', n=4)
    # Krümel und ein Popcorn-Häufchen am Teppich
    tp = z.finde('teppich')
    if tp:
        for i in range(25):
            x = tp['x'] + rnd.uniform(-tp['b'] / 2 + 10, tp['b'] / 2 - 10)
            zz = tp['z'] + tp['t'] / 2 - rnd.uniform(3, 18)
            if z.frei(x, zz, 0, 2, r=0.5) and z.frei_moebel(x, zz, 0.5):
                kruemel(t, x, tp['h'], zz, 0.15 + 0.4 * rnd.random() ** 2, 'Kruemel' if i % 3 else 'Keks', rnd)
    # Ein Holzbauklotz und eine Murmel, verloren
    for (mt, form) in (('Kissen2', 'klotz'), ('Buch2', 'murmel'), ('Kissen3', 'klotz')):
        ziel = (rnd.uniform(30, z.B - 30), rnd.uniform(40, z.T - 40))
        p = platz(*ziel, 3)
        if not p:
            continue
        x, zz = p
        if form == 'klotz':
            t.klotz(x, zz, 2.0, 2.0, 0, 4, mt, r=0.5, fo=0.5, fu=0.3, n=2, m=2, dreh=rnd.uniform(0, 1.5))
        else:
            t.kugel((x, 0.9, zz), 0.9, 'Glas', segs=10, ringe=6)
            t.kugel((x, 0.9, zz), 0.5, mt, segs=8, ringe=5)


# ================================================================== Strecken-Vorschau
def stuetze_form(t, z, s, k, st):
    """Eine Stütze [x, z, unten, oben, kx, kz]; steht sie neben der Bahn, trägt ein Querbalken bis (kx, kz).
    Zimmer dürfen das überschreiben, aber höchstens Radius 1.4, sonst ragt sie in Banden."""
    x, zz, unten, oben, kx, kz = st
    t.zylinder((x, unten, zz), (x, oben, zz), 0.9, 'Stuetze', segs=10, r2=0.7)
    if math.hypot(kx - x, kz - zz) > 0.1:
        t.zylinder((x, oben - 0.7, zz), (kx, oben - 0.7, kz), 0.7, 'Stuetze', segs=8, r2=0.7)


def strecken_vorschau(z):
    nur = os.environ.get('NUR_STRECKE')   # für Einzelbilder: nur diese Strecke zeigen
    for k, s in enumerate(z.strecken):
        if nur and s['id'] != nur:
            continue
        t = Teil('strecke_' + s['id'], sammlung='strecken_vorschau', kante=60)
        P = [V((p[0], p[2] + 0.35, p[1])) for p in s['pk']]
        N = len(P)
        halb = s['breite'] / 2
        R = []
        dist = [0.0]
        for i in range(N):
            a, b = P[(i - 1) % N], P[(i + 1) % N]
            f = V((b.x - a.x, 0, b.z - a.z)).normalized()
            R.append(V((-f.z, 0, f.x)))
            if i:
                dist.append(dist[-1] + (P[i] - P[i - 1]).length)
        L = dist[-1] + (P[0] - P[-1]).length
        rand = 'Rand%d' % (k % 5 + 1)
        def band(q0, q1, dy, mt, unten=None):
            A = [t.bm.verts.new(P[i] + R[i] * q0 + V((0, dy, 0))) for i in range(N)]
            Bv = [t.bm.verts.new(P[i] + R[i] * q1 + V((0, dy, 0))) for i in range(N)]
            for i in range(N):
                j = (i + 1) % N
                f = t.face([A[i], A[j], Bv[j], Bv[i]], mt)
                f.normal_update()
                if f.normal.y < 0:
                    f.normal_flip()
        band(-halb + 1.0, halb - 1.0, 0, 'Fahrbahn')
        band(-halb - 1.2, -halb + 1.0, 0.03, rand)
        band(halb - 1.0, halb + 1.2, 0.03, rand)
        # Seitenschürze (Dicke der Fahrbahn)
        for q in (-halb - 1.2, halb + 1.2):
            A = [t.bm.verts.new(P[i] + R[i] * q) for i in range(N)]
            Bv = [t.bm.verts.new(P[i] + R[i] * q - V((0, 1.6, 0))) for i in range(N)]
            for i in range(N):
                j = (i + 1) % N
                t.face([A[i], A[j], Bv[j], Bv[i]], 'Fahrbahn')
        # Banden, außer im Kiesbett
        def kies_bei(i, seite):
            return any(sg == seite and a <= dist[i] / L <= b for a, b, sg in s.get('kies', []))
        for seite in (-1, 1):
            q = seite * (halb + 1.2)
            q2 = seite * (halb + 1.9)
            for i in range(N):
                j = (i + 1) % N
                if kies_bei(i, seite) and kies_bei(j, seite):
                    # Kiesbett als Wanne: Kies, darunter eine Platte, außen eine Bande, an den Enden zu
                    q3 = seite * (halb + 1.2 + 9)
                    q4 = seite * (halb + 1.9 + 9)
                    tief, hoch, senk = V((0, 1.7, 0)), V((0, 2.6, 0)), V((0, 0.03, 0))   # knapp unter der Fahrbahn, aber über Teppichen (0,3)
                    ecke = lambda k, qq, dy: t.bm.verts.new(P[k] + R[k] * qq + dy)
                    f = t.face([ecke(i, q, -senk), ecke(j, q, -senk), ecke(j, q3, -senk), ecke(i, q3, -senk)], 'Kies')
                    f.normal_update()
                    if f.normal.y < 0:
                        f.normal_flip()
                    t.face([ecke(i, q, -tief), ecke(j, q, -tief), ecke(j, q4, -tief), ecke(i, q4, -tief)], 'Fahrbahn')
                    t.face([ecke(i, q4, -tief), ecke(j, q4, -tief), ecke(j, q4, hoch), ecke(i, q4, hoch)], 'Bande')
                    t.face([ecke(i, q3, hoch), ecke(j, q3, hoch), ecke(j, q4, hoch), ecke(i, q4, hoch)], 'Bande')
                    t.face([ecke(i, q3, -senk), ecke(j, q3, -senk), ecke(j, q3, hoch), ecke(i, q3, hoch)], 'Bande')
                    for k, nachbar in ((i, (i - 1) % N), (j, (j + 1) % N)):
                        if not kies_bei(nachbar, seite):
                            t.face([ecke(k, q, -tief), ecke(k, q4, -tief), ecke(k, q4, hoch), ecke(k, q, hoch)], 'Bande')
                    continue
                pi0, pi1 = P[i] + R[i] * q, P[i] + R[i] * q2
                pj0, pj1 = P[j] + R[j] * q, P[j] + R[j] * q2
                hgt = V((0, 2.6, 0))
                a = [t.bm.verts.new(x) for x in (pi0, pi0 + hgt, pi1 + hgt, pi1)]
                b = [t.bm.verts.new(x) for x in (pj0, pj0 + hgt, pj1 + hgt, pj1)]
                for e in range(3):
                    t.face([a[e], a[e + 1], b[e + 1], b[e]], 'Bande')
        # Stützen, wo die Bahn in der Luft hängt. Die Positionen rechnet stuetzen.mjs: nie auf einer Fahrbahn.
        for k, st in enumerate(s.get('stuetzen', [])):
            stuetze_form(t, z, s, k, st)
        # Tunnel als durchgehende Halbröhre
        for a, b in s.get('tunnel', []):
            i0, i1 = int(a * N) % N, int(b * N) % N
            idx = []
            i = i0
            while i != i1:
                idx.append(i)
                i = (i + 1) % N
            ringe = []
            for i in idx:
                ring = []
                for kk in range(11):
                    ph = PI * kk / 10
                    ring.append(t.bm.verts.new(P[i] + R[i] * math.cos(ph) * (halb + 2.2) + V((0, math.sin(ph) * (halb + 1.5), 0))))
                ringe.append(ring)
            for r0, r1 in zip(ringe, ringe[1:]):
                for kk in range(10):
                    t.face([r0[kk], r0[kk + 1], r1[kk + 1], r1[kk]], rand)
        # Turbo-Felder und Startlinie
        for tt in s.get('turbos', []):
            i = int(tt * N) % N
            f = (P[(i + 1) % N] - P[i]).normalized()
            c = P[i] + V((0, 0.06, 0))
            vs = [t.bm.verts.new(c + R[i] * qq + f * ff) for qq, ff in ((-halb * 0.6, -2.5), (halb * 0.6, -2.5), (halb * 0.6, 2.5), (-halb * 0.6, 2.5))]
            fc = t.face(vs, 'Turbo')
            fc.normal_update()
            if fc.normal.y < 0:
                fc.normal_flip()
        f = (P[1] - P[0]).normalized()
        for kk in range(8):
            for rr in range(2):
                if (kk + rr) % 2:
                    continue
                q0 = -halb + 1 + kk * (2 * halb - 2) / 8
                q1 = q0 + (2 * halb - 2) / 8
                c = P[0] + V((0, 0.07, 0)) + f * (rr * 1.2)
                vs = [t.bm.verts.new(c + R[0] * qq + f * ff) for qq, ff in ((q0, 0), (q1, 0), (q1, 1.2), (q0, 1.2))]
                fc = t.face(vs, 'Start')
                fc.normal_update()
                if fc.normal.y < 0:
                    fc.normal_flip()


# ================================================================== Leben: was sich im Spiel bewegt, leuchtet, reagiert
KNOTEN = []
LEBEN_ARTEN = {'dreh', 'pendel', 'schweb', 'bahn', 'puls', 'licht', 'nah', 'teilchen', 'schein'}
NAH_ARTEN = {'wackel', 'huepf', 'dreh', 'leucht', 'flieh', 'kipp', 'pust'}


def knoten(name, ort, *leben):
    """Leerer Punkt mit Leben, ohne eigenes Modell: Dampf über der Tasse, Lichtschein an der Lampe."""
    KNOTEN.append((name, tuple(ort), list(leben)))


def leben_pose(L, t, nah):
    """Verschiebung und Drehung (Achse, Winkel) in Spielkoordinaten zur Zeit t; nah = 0…1 Ausschlag der Reaktion.
    Muss zu spiele/fernlenker/js/leben.js passen, damit die Prüfung stimmt."""
    ort, dr = V((0, 0, 0)), []
    for l in L:
        a = l['art']
        if a == 'dreh':
            dr.append((V(l.get('achse', (0, 1, 0))), l.get('tempo', 1) * t))
        elif a == 'pendel':
            dr.append((V(l.get('achse', (0, 0, 1))), math.radians(l.get('winkel', 10)) * math.sin(2 * PI * (t / l.get('periode', 2) + l.get('phase', 0)))))
        elif a == 'schweb':
            ort.y += l.get('hub', 1) * math.sin(2 * PI * (t / l.get('periode', 3) + l.get('phase', 0)))
        elif a == 'nah':
            if l['tut'] in ('huepf', 'pust'):
                ort.y += l.get('hub', 2) * nah
            elif l['tut'] in ('kipp', 'wackel', 'dreh'):
                dr.append((V(l.get('achse', (0, 0, 1))), math.radians(l.get('winkel', 12)) * nah))
    return ort, dr


def leben_pruefen(z, objs):
    """Fehler in den Angaben früh melden, statt still nichts zu tun."""
    for ob in bpy.data.objects:
        if 'leben' not in ob:
            continue
        for l in json.loads(ob['leben']):
            if l.get('art') not in LEBEN_ARTEN:
                print(f"    Leben: {ob.name}: unbekannte Art {l.get('art')}")
            if l.get('art') == 'nah' and l.get('tut') not in NAH_ARTEN:
                print(f"    Leben: {ob.name}: unbekannte Reaktion {l.get('tut')}")
            if l.get('art') == 'bahn' and len(l.get('punkte', [])) < 3:
                print(f'    Leben: {ob.name}: Bahn braucht mindestens 3 Punkte')
    n = sum(1 for ob in bpy.data.objects if 'leben' in ob)
    arten = {}
    for ob in bpy.data.objects:
        for l in json.loads(ob.get('leben', '[]')):
            k = l.get('art') + (':' + l['tut'] if l.get('tut') else ':' + l['sorte'] if l.get('sorte') else '')
            arten[k] = arten.get(k, 0) + 1
    print(f'  Leben: {n} Dinge, ' + ', '.join(f'{v}× {k}' for k, v in sorted(arten.items())))


# ================================================================== Objekte erzeugen und exportieren
def erzeuge(z):
    sammlungen = {}
    for name in ('zimmer', 'strecken_vorschau', 'kulisse'):
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
        sammlungen[name] = c
    wurzel = bpy.data.objects.new(z.id, None)
    sammlungen['zimmer'].objects.link(wurzel)
    objs = {}
    for ob in erzeuge_teile(list(Teil.alle), sammlungen):
        if ob.users_collection[0].name == 'zimmer':
            ob.parent = wurzel
        objs[ob.name] = ob
    for ob in objs.values():     # Teile an Teilen (Flügel am Vogel)
        e = objs.get(ob.get('_eltern') or '')
        if e:
            ob.parent = e
            ob.location = ob.location - e.location
        if '_eltern' in ob:
            del ob['_eltern']
    for name, ort, leben in KNOTEN:
        ob = bpy.data.objects.new(name, None)
        ob.location = S2B @ V(ort)
        ob['leben'] = json.dumps(leben, separators=(',', ':'))
        sammlungen['zimmer'].objects.link(ob)
        ob.parent = wurzel
    KNOTEN.clear()
    Teil.alle.clear()
    return wurzel, objs, sammlungen


def erzeuge_teile(teile, sammlungen):
    neu = []
    for t in teile:
        if not t.bm.faces:
            continue
        for v in t.bm.verts:
            v.co = S2B @ (v.co - t.ursprung)
        bmesh.ops.remove_doubles(t.bm, verts=t.bm.verts, dist=1e-4)
        me = bpy.data.meshes.new(t.name)
        t.bm.normal_update()
        t.bm.to_mesh(me)
        t.bm.free()
        for m in t.mats:
            me.materials.append(material(m))
        if t.glatt:
            me.shade_smooth()
            me.set_sharp_from_angle(angle=math.radians(t.kante))
            ru = me.attributes.get('rund')
            if ru:
                sh = me.attributes.get('sharp_edge')
                if sh:
                    for k, d in enumerate(ru.data):
                        if d.value:
                            sh.data[k].value = False
                me.attributes.remove(me.attributes['rund'])
            wa = me.attributes.get('weich')
            if wa:
                sh = me.attributes.get('sharp_edge')
                if sh:
                    for p in me.polygons:
                        if wa.data[p.index].value:
                            for li in p.loop_indices:
                                sh.data[me.loops[li].edge_index].value = False
                me.attributes.remove(me.attributes['weich'])
        ob = bpy.data.objects.new(t.name, me)
        ob.location = S2B @ t.ursprung
        if t.leben:
            ob['leben'] = json.dumps(t.leben, separators=(',', ':'))
        ob['_eltern'] = t.eltern or ''
        sammlungen[t.sammlung].objects.link(ob)
        if t.sammlung == 'zimmer':
            wn = ob.modifiers.new('Gewichtete Normalen', 'WEIGHTED_NORMAL')
            wn.keep_sharp = True
            wn.weight = 50
        neu.append(ob)
    return neu


def exportiere(wurzel, pfad):
    bpy.ops.object.select_all(action='DESELECT')
    for o in [wurzel] + list(wurzel.children_recursive):
        o.select_set(True)
    muster_fuer_export(False)
    bpy.ops.export_scene.gltf(filepath=pfad, export_format='GLB', use_selection=True, export_apply=True,
                              export_yup=True, export_texcoords=False, export_normals=True,
                              export_materials='EXPORT', export_extras=True, export_animations=False,
                              export_cameras=False, export_lights=False)
    muster_fuer_export(True)


def glb_statistik(pfad):
    with open(pfad, 'rb') as f:
        daten = f.read()
    laenge = struct.unpack_from('<I', daten, 12)[0]
    js = json.loads(daten[20:20 + laenge])
    dreiecke = sum(js['accessors'][p['indices']]['count'] // 3 for m in js['meshes'] for p in m['primitives'])
    return dreiecke, len(daten) / 1024


# ================================================================== Prüfung der Fahrflächen
def pruefe_dicht(z, objs, dg):
    """Lückenlose Prüfung gegen das gebaute Zimmer (Strahlen übersehen dünne Beine):
    1. Der ganze Fahrraum jeder Strecke samt Banden, in Lamellen zerlegt, darf kein Objekt schneiden.
    2. Keine Stütze steckt in einem Objekt (außer dem Fuß auf dem Möbel, auf dem sie steht)."""
    from mathutils.bvhtree import BVHTree
    raum = []
    for n, o in objs.items():
        if n.startswith('strecke_') or n == 'boden' or o.type != 'MESH' or o.users_collection[0].name != 'zimmer':
            continue
        me = o.evaluated_get(dg).to_mesh()
        vs = [o.matrix_world @ v.co for v in me.vertices]
        ps = [tuple(q.vertices) for q in me.polygons]
        if ps:
            raum.append((n, vs, ps, BVHTree.FromPolygons(vs, ps)))
        # Bewegte Dinge: auch in ihren Ausschlägen nichts in den Fahrweg
        L = json.loads(o.get('leben', '[]'))
        if ps and L:
            u = o.matrix_world.translation
            for l in [l for l in L if l['art'] == 'bahn']:
                mitte = V((sum(v.x for v in vs) / len(vs), sum(v.y for v in vs) / len(vs), sum(v.z for v in vs) / len(vs)))
                rad = max((v - u).length for v in vs)
                pk = [bl(p) for p in l['punkte']]
                nn = len(pk) if l.get('schliessen', True) else len(pk) - 1
                for i in range(nn):
                    for k in range(8):
                        q = pk[i] + (pk[(i + 1) % len(pk)] - pk[i]) * (k / 8)
                        kv = [q + V((sx * rad * 0.7, sy * rad * 0.7, sz * rad * 0.7)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
                        kp = [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)]
                        raum.append((n + ' (unterwegs)', kv, kp, BVHTree.FromPolygons(kv, kp)))
            if any(l['art'] in ('dreh', 'pendel', 'schweb', 'nah') for l in L):
                from mathutils import Quaternion
                for k in range(8):
                    ort, dr = leben_pose(L, k * 0.77, (1, -1)[k % 2])
                    dq = Quaternion()
                    for ax, w in dr:
                        dq = dq @ Quaternion(S2B.to_3x3() @ ax.normalized(), w)
                    kv = [u + dq @ (v - u) + S2B.to_3x3() @ ort for v in vs]
                    raum.append((n + ' (bewegt)', kv, ps, BVHTree.FromPolygons(kv, ps)))
    fahr, stz = [], []
    for s in z.strecken:
        P, N, halb = s['pk'], len(s['pk']), s['breite'] / 2 + 1.7
        vs, ps = [], []
        # Im Bereich der Banden zählt erst, was höher als 1.3 ist: dort darf eine Teppich- oder Teichkante anliegen
        innen = s['breite'] / 2 - 0.2
        lagen = [(q, 0.6 if abs(q) <= innen else 1.3, q, 3.4) for q in [-halb + k * 2 * halb / 14 for k in range(15)]]
        lagen += [(-innen, 0.7, innen, 0.7)] + [(-halb, y, halb, y) for y in (1.6, 2.5, 3.4)]
        for q0, y0, q1, y1 in lagen:
            basis = len(vs)
            for i in range(N):
                a, b, p = P[(i - 1) % N], P[(i + 1) % N], P[i]
                l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
                rx, rz = -(b[1] - a[1]) / l, (b[0] - a[0]) / l
                vs += [bl((p[0] + rx * q0, p[2] + y0, p[1] + rz * q0)), bl((p[0] + rx * q1, p[2] + y1, p[1] + rz * q1))]
            for i in range(N):
                j = (i + 1) % N
                ps.append((basis + 2 * i, basis + 2 * i + 1, basis + 2 * j + 1, basis + 2 * j))
        def tiefe(x, zz, y):
            """Abstand zur Fahrbahnkante (negativ = auf der Fahrbahn), wenn der Punkt im Fahrraum liegt, sonst None"""
            best = None
            for i in range(N):
                p, q = P[i], P[(i + 1) % N]
                if abs(p[0] - x) > 14 or abs(p[1] - zz) > 14:
                    continue
                ux, uz = q[0] - p[0], q[1] - p[1]
                if p[2] - q[2] > 3:   # Absprungkante: hier fliegt das Auto
                    continue
                u = max(0, min(1, ((x - p[0]) * ux + (zz - p[1]) * uz) / ((ux * ux + uz * uz) or 1)))
                dy = y - p[2] - (q[2] - p[2]) * u
                dd = math.hypot(p[0] + ux * u - x, p[1] + uz * u - zz) - s['breite'] / 2
                if 0.5 <= dy <= 3.5 and dd < 1.7 and (dd < 0 or dy > 1.2) and (best is None or dd < best):
                    best = dd
            return best
        def treffer(baum, vv, pp, n, bv):
            orte = {}
            for f in {f for _, f in baum.overlap(bv)}:
                ek = [vv[k] for k in pp[f]]
                for A, B, C in ((ek[0], ek[k], ek[k + 1]) for k in range(1, len(ek) - 1)):
                    nn = min(60, max(1, int(max((B - A).length, (C - A).length, (C - B).length) / 0.5)))
                    for i in range(nn + 1):
                        for j in range(nn + 1 - i):
                            m = A + (B - A) * (i / nn) + (C - A) * (j / nn)
                            tf = tiefe(m.x, -m.y, m.z)
                            if tf is not None:
                                o = (round(m.x / 3) * 3, round(-m.y / 3) * 3)
                                orte[o] = min(orte.get(o, 99), round(tf, 1))
            return sorted((tf, x, zz) for (x, zz), tf in orte.items())
        baum = BVHTree.FromPolygons(vs, ps)
        for n, vv, pp, bv in raum:
            l = treffer(baum, vv, pp, n, bv)
            if l:
                fahr.append((s['id'], n, l))
        vs, ps = [], []
        for x, zz, unten, oben, kx, kz in s.get('stuetzen', []):
            basis = len(vs)
            for y in (unten + 0.3, oben - 0.3):
                vs += [bl((x + 0.8 * math.cos(k * PI / 3), y, zz + 0.8 * math.sin(k * PI / 3))) for k in range(6)]
            ps += [(basis + k, basis + (k + 1) % 6, basis + 6 + (k + 1) % 6, basis + 6 + k) for k in range(6)]
        if ps:
            baum = BVHTree.FromPolygons(vs, ps)
            for n, vv, pp, bv in raum:
                orte = set()
                for f, _ in baum.overlap(bv):
                    st = s['stuetzen'][f // 6]
                    orte.add((round(st[0]), round(st[1]), round(st[2]), round(st[3])))
                if orte:
                    stz.append((s['id'], n, sorted(orte)))
    return fahr, stz


def pruefe(z, objs):
    """Strahlen gegen das gebaute Zimmer (ohne Strecken):
    1. Liegt eine Strecke auf einem Möbel, muss die Oberfläche dort genau auf h liegen.
    2. Über jeder Fahrbahn muss bis 4 Einheiten Luft sein (nichts ragt in den Fahrraum)."""
    vl = bpy.context.view_layer
    for n, o in objs.items():
        o.hide_viewport = n.startswith('strecke_')
    vl.update()
    dg = bpy.context.evaluated_depsgraph_get()
    sc = bpy.context.scene
    hoehe, luft = {}, {}
    for s in z.strecken:
        P = s['pk']
        hb = s['breite'] / 2 - 1.0
        for i in range(0, len(P), 2):
            x, zz, y = P[i]
            a, b = P[(i - 1) % len(P)], P[(i + 1) % len(P)]
            fx, fz = b[0] - a[0], b[1] - a[1]
            l = math.hypot(fx, fz) or 1
            rx, rz = -fz / l, fx / l
            for q in (-hb, 0, hb):
                px, pz = x + rx * q, zz + rz * q
                unter = z.boden_unter(px, pz, y)
                if y > 0.5 and abs(unter - y) < 0.05:
                    ok, loc, nor, idx, ob, mx = sc.ray_cast(dg, bl((px, y + 6, pz)), bl((0, -1, 0)), distance=12)
                    if ok:
                        hy = loc.z
                        if abs(hy - y) > 0.25:   # Kantenrundungen dürfen etwas darunter liegen
                            k = (s['id'], ob.name)
                            hoehe.setdefault(k, []).append((round(px), round(pz), y, round(hy, 2)))
                ok, loc, nor, idx, ob, mx = sc.ray_cast(dg, bl((px, y + 0.4, pz)), bl((0, 1, 0)), distance=3.6)
                if ok:
                    k = (s['id'], ob.name)
                    luft.setdefault(k, []).append((round(px), round(pz), y, round(loc.z, 1)))
    leben_pruefen(z, objs)
    fahr, stz = pruefe_dicht(z, objs, dg)
    for n, o in objs.items():
        o.hide_viewport = False
    for sid, on, l in fahr:
        print(f'    Im Fahrweg: {on} steht auf {sid}: {len(l)} Stellen (Abstand zur Fahrbahnkante, x, z), z. B. {l[:6]}')
    for sid, on, l in stz:
        print(f'    Stütze: {sid} steckt in {on}: {len(l)} Stellen, z. B. {l[::max(1, len(l) // 6)][:7]}')
    if not fahr and not stz:
        print('    dichte Prüfung: nichts auf den Fahrbahnen, keine Stütze steckt in etwas')
    print('  Prüfung Fahrflächen:')
    if not hoehe and not luft:
        print('    alles frei, alle Oberseiten auf Höhe')
    for (sid, on), l in sorted(hoehe.items()):
        print(f'    Höhe: {sid} auf {on}: {len(l)} Punkte abweichend, z. B. {l[:3]}')
    for (sid, on), l in sorted(luft.items()):
        print(f'    Fahrraum: {sid} stößt an {on}: {len(l)} Punkte, z. B. {l[:3]}')
    return hoehe, luft


# ================================================================== Licht, Kamera, Render
def bl(p):
    return S2B @ V(p)


KULISSE = []
RAUMLICHT = []
SONNE_RICHTUNG = []   # wird in buehne gesetzt (Spielkoordinaten), für sonnenfleck_blick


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
    # Welt: warmer, heller Abendhimmel
    w = bpy.data.worlds.new('Welt')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*srgb('#f2e4d4'), 1)
    bg.inputs['Strength'].default_value = float(os.environ.get('HIMMEL', '0.45'))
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
    # Sonne: tief, warm, fällt durchs Fenster schräg in den Raum
    fx0, fx1, fy0, fy1 = info['fenster']
    sonne = bpy.data.lights.new('Sonne', 'SUN')
    sonne.energy = float(os.environ.get('SONNE', '20'))
    sonne.color = srgb('#ffad66')
    sonne.angle = math.radians(3.5)
    so = bpy.data.objects.new('Sonne', sonne)
    kul.objects.link(so)
    richtung = V((-1.0, -0.55, 1.0)).normalized()   # Spiel: nach -x, nach unten, in den Raum (+z)
    SONNE_RICHTUNG[:] = [richtung, sonne, sonne.energy]
    so.rotation_euler = bl(richtung).to_track_quat('-Z', 'Y').to_euler()
    # Himmel hinter dem Fenster (nur für die Kamera sichtbar)
    hm = bpy.data.meshes.new('himmel')
    pts = [bl((fx0 - 200, 0, -60)), bl((fx1 + 200, 0, -60)), bl((fx1 + 200, z.H + 150, -60)), bl((fx0 - 200, z.H + 150, -60))]
    hm.from_pydata(pts, [], [(0, 1, 2, 3)])
    hm.materials.append(material('Himmel'))
    ho = bpy.data.objects.new('himmel', hm)
    kul.objects.link(ho)
    ho.visible_shadow = False
    ho.visible_diffuse = False
    ho.visible_glossy = True
    # Hügel und Baumkronen als weiche Silhouetten im Abendlicht (nur Kamera)
    kt = Teil('kulisse_draussen', sammlung='kulisse', kante=80)
    rnd = random.Random(9)
    xm = (fx0 + fx1) / 2
    pts = [(xm - 260 + i * 13, 40 + 18 * math.sin(i * 0.45) + 10 * math.sin(i * 1.3)) for i in range(41)]
    vs_o = [kt.bm.verts.new(V((x, y, -58))) for x, y in pts]
    vs_u = [kt.bm.verts.new(V((x, -40, -58))) for x, y in pts]
    for i in range(40):
        kt.face([vs_u[i], vs_u[i + 1], vs_o[i + 1], vs_o[i]], 'Huegel')
    for i in range(14):
        x = xm + rnd.uniform(-220, 220)
        nah = rnd.random() < 0.4
        r = rnd.uniform(9, 16) if nah else rnd.uniform(6, 10)
        y = 40 + rnd.uniform(5, 25)
        kt.kugel((x, y, -50 if nah else -55), r, 'Baumnah' if nah else 'Baumferne', segs=12, ringe=7, skala=(1, 1.2, 0.3))
        kt.zylinder((x, 0, -50 if nah else -55), (x, y, -50 if nah else -55), r * 0.12, 'Baumnah' if nah else 'Baumferne', segs=6)
    # Warmes Raumlicht von oben (ersetzt die Lichtstreuung von der Decke), keine harten Schatten
    for name, pos, gr, en, farbe in [('Raumlicht', (z.B / 2, z.H - 2, z.T / 2), (z.B * 0.8, z.T * 0.8), 1.3e5, '#e9eeff')]:
        l = bpy.data.lights.new(name, 'AREA')
        l.shape = 'RECTANGLE'
        l.size, l.size_y = gr
        l.energy = en
        l.color = srgb(farbe)
        o = bpy.data.objects.new(name, l)
        o.location = bl(pos)
        o.rotation_euler = (0, 0, 0)   # zeigt nach -Z (Blender) = nach unten
        kul.objects.link(o)
        o.visible_camera = False
        RAUMLICHT.append((l, l.energy))
    # Stehlampe
    sl = z.finde('lampe')
    if sl:
        l = bpy.data.lights.new('Lampenlicht', 'POINT')
        l.energy = 6.0e4
        l.color = srgb('#ffc47a')
        l.shadow_soft_size = 3.0
        o = bpy.data.objects.new('Lampenlicht', l)
        o.location = bl((sl['x'], sl['h'] - 8, sl['z']))
        kul.objects.link(o)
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


def kamera(co, pos, ziel, linse=35, dof=None):
    co.location = bl(pos)
    co.rotation_euler = (bl(ziel) - bl(pos)).to_track_quat('-Z', 'Y').to_euler()
    co.data.lens = linse
    co.data.clip_start = 0.1
    co.data.clip_end = 5000
    if dof:
        co.data.dof.use_dof = True
        co.data.dof.focus_distance = (V(ziel) - V(pos)).length if dof[0] is None else dof[0]
        co.data.dof.aperture_fstop = dof[1]
    else:
        co.data.dof.use_dof = False


def sichtbar(objs, namen_aus):
    """Ausgeblendete Wände/Decke sind nur für die Kamera unsichtbar: sie werfen weiter Schatten,
    damit das Licht wie im geschlossenen Zimmer nur durchs Fenster fällt."""
    for n, o in objs.items():
        o.visible_camera = n not in namen_aus
        o.visible_glossy = n not in namen_aus
        o.hide_render = n == 'decke' and n in namen_aus   # ohne Decke fällt weiches Himmelslicht von oben ein
    for o in KULISSE:   # die Landschaft vor dem Fenster nur bei geschlossenem Zimmer
        o.hide_render = 'decke' in namen_aus


def render(pfad, aufl, samples):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = aufl
    sc.render.resolution_percentage = 100
    sc.cycles.samples = samples
    sc.render.filepath = pfad
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = time.time() - t0
    print(f'  Render {os.path.basename(pfad)}: {dt:.0f} s')
    return dt


def auto_kamera(z):
    """Autoblick: 2 Einheiten über freiem Boden vor dem Sofa (siehe unten)."""
    B, T = z.B, z.T
    sofa = z.finde('^sofa$') or z.finde('sofa')
    if not sofa:
        return (B / 2, 2.0, T / 2)
    # Autoblick: 2 Einheiten über freiem Boden vor dem Sofa. Die Linse steht nicht auf einer Fahrbahn,
    # die ersten 30 Einheiten Blickrichtung sind frei von Möbeln, Blick höchstens 72° schräg aufs Sofa.
    sx, sz = sofa['x'], sofa['z']
    vorn = sz - sofa['t'] / 2
    pos, beste = None, 1e9
    for dz in range(40, 150, 4):
        for dx in range(-120, 121, 4):
            x, zz = sx + dx, vorn - dz
            if not (8 < x < B - 8 and 8 < zz < T - 8):
                continue
            d = math.hypot(dx, dz)
            if d < 45 or d > 120 or abs(math.atan2(dx, dz)) > math.radians(72):
                continue
            if not (z.frei(x, zz, 0, 4, r=4) and z.frei_moebel(x, zz, 14)):
                continue
            if any(math.hypot(x - kx, zz - kz) < kr + 6 for kx, kz, kr in z.kram):
                continue
            frei_sicht = all(z.frei_moebel(x - dx * k / d, zz + dz * k / d, 2) for k in range(4, 34, 3))
            if not frei_sicht:
                continue
            # Erste Bande möglichst weit weg (sie ist höher als die Linse), Sofa groß im Bild
            erste = d
            for k in range(3, int(d) - 2, 2):
                if not z.frei(x - dx * k / d, zz + dz * k / d, 0, 3, r=0.5):
                    erste = k
                    break
            if erste < 12:
                continue
            wert = abs(d - 65) + abs(dx) * 0.1 + max(0, 35 - erste) * 1.5
            if wert < beste:
                beste, pos = wert, (x, 2.0, zz)
    return pos or (sx, 2.0, vorn - 90)


def sonnenfleck_blick(z, pos, ziel, linse=20):
    """Autoblick so nachführen, dass ein Sonnenfleck auf dem Boden im Bild liegt: Die Linse rückt bis zu 24 Einheiten
    vom Ziel weg (Blickrichtung bleibt), der Blick senkt sich etwas; gewertet wird die Zahl der besonnten Bodenpunkte im
    unteren Bilddrittel (Strahlen zur Sonne, durchs Fensterglas hindurch)."""
    if not SONNE_RICHTUNG:
        return pos, ziel
    sc = bpy.context.scene
    dg = bpy.context.evaluated_depsgraph_get()
    zur_sonne = bl(-SONNE_RICHTUNG[0])
    def hell(x, zz):
        q = bl((x, z.boden_unter(x, zz, 1) + 0.1, zz))
        for _ in range(6):
            ok, loc, nor, idx, ob, mx = sc.ray_cast(dg, q, zur_sonne, distance=2000)
            if not ok:
                return True
            if ob.name in ('himmel', 'kulisse_draussen'):
                return True
            me = ob.data
            mat = me.materials[me.polygons[idx].material_index].name if me.materials else ''
            if not mat.startswith('Glas'):
                return False
            q = loc + zur_sonne * 0.01
        return False
    px, _, pz = pos
    vx, vz = ziel[0] - px, ziel[2] - pz
    l = math.hypot(vx, vz)
    vx, vz = vx / l, vz / l
    halb = math.atan(18 / linse) * 0.85        # halber waagrechter Bildwinkel (36-mm-Sensor), etwas Rand
    karte = {}
    for i in range(-10, 90):                    # besonnte Bodenpunkte vor der Linse vormerken
        for j in range(-40, 41):
            x, zz = px + vx * i * 1.5 - vz * j * 1.5, pz + vz * i * 1.5 + vx * j * 1.5
            if 2 < x < z.B - 2 and 2 < zz < z.T - 2 and z.frei_moebel(x, zz, 0.5):
                karte[(i, j)] = (x, zz)
    hell_ = {k: hell(*p) for k, p in karte.items()}
    beste = (0, pos, ziel)
    for zurueck in range(0, 25, 3):
        cx, cz = px - vx * zurueck, pz - vz * zurueck
        if not (8 < cx < z.B - 8 and 8 < cz < z.T - 8 and z.frei(cx, cz, 0, 4, r=4) and z.frei_moebel(cx, cz, 2)):
            continue
        for senk in (0, 2.5, 5):
            zy = ziel[1] - senk
            neig = math.atan2(zy - pos[1], l + zurueck)
            unten = neig - math.atan(10.125 / linse)    # Unterkante des Bildes (36-mm-Sensor, 16:9)
            if unten >= 0:
                continue
            nah = pos[1] / math.tan(-unten)
            fern = nah * 4.0
            n = 0
            for (i, j), hl in hell_.items():
                if not hl:
                    continue
                x, zz = karte[(i, j)]
                dv = (x - cx) * vx + (zz - cz) * vz
                dq = -(x - cx) * vz + (zz - cz) * vx
                if abs(math.atan2(dq, max(dv, 0.1))) < halb:
                    if nah < dv < fern:
                        n += 1
                    elif 0 < dv <= nah:
                        n -= 1.0      # Fleck unten abgeschnitten: man sieht seinen Rand nicht
            wert = n - zurueck * 0.05 - senk * 0.1
            if n >= 6 and wert > beste[0]:
                beste = (wert, (cx, pos[1], cz), (ziel[0], zy, ziel[2]))
    if beste[0] > 0:
        print(f'  Autoblick mit Sonnenfleck: Linse {[round(c) for c in beste[1]]}, Ziel {[round(c) for c in beste[2]]}')
    return beste[1], beste[2]


def ansichten(z, info):
    """Kameras aus den Daten: Überblick schräg von Südost, Autoblick zum Sofa, Detail am Couchtisch."""
    B, T, H = z.B, z.T, z.H
    sofa = z.finde('^sofa$') or z.finde('sofa') or {'x': B / 2, 'z': T * 0.85, 'b': 100, 't': 40, 'h': 22}
    ct = z.finde('couchtisch') or z.finde('tisch')
    out = {}
    out['ueberblick'] = dict(pos=(B * 1.0, H * 3.7, T * 1.5), ziel=(B * 0.48, 5, T * 0.45), linse=30,
                             aus={'wand_s', 'wand_o', 'decke'}, raum=0.4)
    sx, sz = sofa['x'], sofa['z']
    pos = z.auto_pos or auto_kamera(z)
    ziel = (sx + (pos[0] - sx) * 0.15, 21, sz)
    pos, ziel = sonnenfleck_blick(z, pos, ziel)
    out['auto'] = dict(pos=pos, ziel=ziel, linse=20, aus=set(), raum=1.0, sonne=2.6, belichtung=0.75)
    # Detail: Couchtisch-Ecke mit Tasse
    if ct:
        hb, ht = ct['b'] / 2, ct['t'] / 2
        ecke = None
        for sxx, szz in ((1, -1), (-1, -1), (1, 1), (-1, 1)):
            cx, cz = ct['x'] + sxx * (hb - 7), ct['z'] + szz * (ht - 6.5)
            if z.frei(cx, cz, ct['h'], ct['h'] + 5, r=5):
                ecke = (cx, cz, sxx, szz)
                break
        if ecke:
            cx, cz, sxx, szz = ecke
            ziel = (cx - sxx * 1.5, ct['h'] + 2.5, cz)
            pos = (cx + sxx * 22, ct['h'] + 13, cz + szz * 26)
        else:
            ziel = (ct['x'], ct['h'], ct['z'])
            pos = (ct['x'] + 30, ct['h'] + 15, ct['z'] - 30)
        out['detail'] = dict(pos=pos, ziel=ziel, linse=50, aus=set(), dof=(None, 2.8), raum=2.0, belichtung=0.0)
    return out


# ================================================================== Hauptprogramm
def lade_daten(zid):
    if '--alte-daten' not in ARGS:
        try:
            subprocess.run(['node', os.path.join(ZIMMER_DIR, 'exportiere.mjs')], cwd=REPO, check=True,
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=120)
        except Exception as e:
            print('  Hinweis: exportiere.mjs lief nicht, nehme vorhandene daten.json:', e)
    with open(DATEN, encoding='utf-8') as f:
        alle = json.load(f)
    for d in alle:
        if d['id'] == zid:
            return d
    raise SystemExit(f'Zimmer {zid} nicht in {DATEN}')


def main():
    nur = None
    pos_args = []
    i = 0
    while i < len(ARGS):
        if ARGS[i] == '--kamera':
            i += 2
            continue
        if ARGS[i] == '--nur':
            nur = ARGS[i + 1].split(',')
            i += 2
            continue
        if not ARGS[i].startswith('--'):
            pos_args.append(ARGS[i])
        i += 1
    zid = pos_args[0] if pos_args else 'wohnzimmer'
    # Zimmer-Erweiterung: bau_<zimmer>.py läuft im Namensraum dieses Skripts. Sie kann MAT ergänzen, eigene
    # baue_…-Funktionen vorn in BAUPLAN einfügen und Funktionen wie huelle, wanddeko, kleinkram oder ansichten ersetzen.
    erw = os.path.join(HIER, f'bau_{zid}.py')
    if os.path.exists(erw):
        exec(compile(open(erw, encoding='utf-8').read(), erw, 'exec'), globals())
    t0 = time.time()
    z = Zimmer(lade_daten(zid))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    print(f'{z.id}: {z.B} x {z.T}, Decke {z.H}, {len(z.moebel)} Möbel, {len(z.strecken)} Strecken')
    info = huelle(z)
    for m in z.moebel:
        t = Teil(m['id'], ursprung=(m['x'], 0, m['z']))
        bauplan(m)(z, m, t)
    z.auto_pos = auto_kamera(z)
    kleinkram(z)
    strecken_vorschau(z)
    wurzel, objs, samml = erzeuge(z)
    pfad = os.path.join(HIER, f'{z.id}.glb')
    exportiere(wurzel, pfad)
    dr, kb = glb_statistik(pfad)
    print(f'  {pfad}: {dr} Dreiecke, {kb:.0f} KB  (Bau {time.time() - t0:.0f} s)')
    pruefe(z, objs)
    if '--ohne-render' in ARGS:
        return
    co = buehne(z, info)
    views = ansichten(z, info)
    aufl = (800, 450) if PROBE else (1600, 900)
    samples = 16 if PROBE else 48
    if '--kamera' in ARGS:
        k = [float(x) for x in ARGS[ARGS.index('--kamera') + 1].split(',')]
        views = {'kamera': dict(pos=k[0:3], ziel=k[3:6], linse=k[6] if len(k) > 6 else 30,
                                aus={'decke'} | ({'wand_s', 'wand_o'} if len(k) > 7 and k[7] else set()))}
        nur = None
    for name, v in views.items():
        print('  Ansicht', name, [round(c, 1) for c in v['pos']], '->', [round(c, 1) for c in v['ziel']])
        if nur and name not in nur:
            continue
        sichtbar(objs, v['aus'])
        for l, e in RAUMLICHT:
            l.energy = e * v.get('raum', 1.0) * float(os.environ.get('RAUMLICHT', '1'))
        if len(SONNE_RICHTUNG) > 2:
            SONNE_RICHTUNG[1].energy = SONNE_RICHTUNG[2] * v.get('sonne', 1.0)
        bpy.context.scene.view_settings.exposure = v.get('belichtung', 0.0)
        kamera(co, v['pos'], v['ziel'], v['linse'], v.get('dof'))
        datei = (f'probe-{z.id}-{name}.png' if PROBE else f'{z.id}-{name}.png')
        ziel = os.path.join('/tmp/claude-0/s/967028099342/scratchpad' if PROBE else HIER, datei)
        render(ziel, aufl, samples)


if __name__ == '__main__':
    main()
