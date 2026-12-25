"""Baut alle Modelle mit Blender und schreibt spiele/runenwacht/js/modelle.js.

Aufruf (Blender als Python-Modul, Python 3.11):   pip install "bpy>=4.2,<5"
    python werkzeug/runenwacht-modelle/baue.py            alles
    python werkzeug/runenwacht-modelle/baue.py ork bogen  nur diese (zum Ausprobieren, Rest aus dem Zwischenlager)
Oder mit installiertem Blender:   blender -b -P werkzeug/runenwacht-modelle/baue.py

Format je Teil (little endian): Orte int16 (1/6000), Normalen int8, Farbe und Glanz uint8 ×4, Dreiecke uint16.
"""
import base64
import importlib
import json
import os
import pathlib
import pickle
import struct
import sys
import time
import zlib

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import figuren  # noqa: E402
import formen  # noqa: E402
import tuerme  # noqa: E402

# Die Umgebungsvariablen lenken Probebauten in ein eigenes Verzeichnis
ZIEL = pathlib.Path(os.environ.get('RW_ZIEL') or HIER.parent.parent / 'spiele' / 'runenwacht' / 'js' / 'modelle.js')
LAGER = pathlib.Path(os.environ.get('RW_LAGER') or pathlib.Path(__import__('tempfile').gettempdir()) / 'runenwacht-modelle.pickle')


def meisterwerke():
    """Die ausgearbeiteten Fassungen aus meister/ ersetzen die Grundbauten. RW_MEISTER=a,b lädt nur diese."""
    wahl = os.environ.get('RW_MEISTER')
    namen = wahl.split(',') if wahl is not None else sorted(p.stem for p in (HIER / 'meister').glob('*.py') if p.stem != '__init__')
    for n in filter(None, namen):
        importlib.import_module(f'meister.{n}').anwenden(figuren, tuerme)
MASS = 6000  # Ecken je Längeneinheit: reicht bis ±5,4


def roh(netz):
    """Netz als einfache Listen, damit es ins Zwischenlager passt."""
    return ([(tuple(e[0]), tuple(e[1]), tuple(e[2]), e[3]) for e in netz.ecken], netz.tris)


LEUCHTEND = ('g', 'ag', 'glut', 'kopfGlut', 'krone')


def daempfe(netze):
    """Das Spiel hellt Leuchtendes kräftig auf, darum hier dunkler: so bleibt die Farbe satt und die Falten sichtbar."""
    for name, netz in netze.items():
        if name in LEUCHTEND:
            for e in netz.ecken:
                e[2] = [c * 0.56 for c in e[2]]


def baue_figur(f):
    n = f.netze()
    m = f.meta
    arm, bx, by = Vector(m['arm']), m['beinX'], m['beinY']
    orte = [(n['r'], Vector()), (n['a'], arm)]
    if m.get('fluegel') or m.get('beinSpiegel'):
        m['spiegel'] = True
    if m.get('fluegel'):
        orte += [(n['b'], Vector((bx, by, 0)))]
    else:
        orte += [(n['b'], Vector((bx, by, 0))), (n['b'], Vector((-bx, by, 0)))]
    formen.backe(orte, boden=not m.get('fluegel'), weite=0.3, staerke=0.4)
    m['hoch'] = round(max([e[0].y for e in n['r'].ecken] or [1.2]), 2)
    daempfe(n)
    return {k: roh(v) for k, v in n.items()}


def baue_turm(t, gross):
    n = t.netze(gross)
    formen.backe([(n['basis'], Vector()), (n['kopf'], Vector((0, t.meta['kopfY'], 0)))], boden=True, weite=0.4, staerke=0.38)
    daempfe(n)
    return {k: roh(v) for k, v in n.items()}


def baue_schmuck(s):
    n = s.netze()
    daempfe(n)
    return {k: roh(v) for k, v in n.items()}


def alles():
    """Liste (Name, Bauanleitung). Die Anleitung liefert (Teile, Meta)."""
    l = []

    def figur(name, fn):
        def los():
            f = fn()
            return baue_figur(f), f.meta
        l.append((name, los))

    for name, fn in figuren.GEGNER.items():
        figur(name, fn)
    for name, (fn, wege) in figuren.HELDEN.items():
        for rang, weg in [(1, None), (2, None)] + [(r, w) for w in wege for r in (3, 4, 5)]:
            figur(f'{name}_{rang}{weg or ""}', lambda fn=fn, rang=rang, weg=weg: fn(rang, weg))
    for linie, fn in tuerme.BAUTEN.items():
        for stufe, zw in [(0, None), (1, None)] + [(s, z) for z in tuerme.ZWEIGE[linie] for s in (2, 3)]:
            def los(fn=fn, stufe=stufe, zw=zw):
                t = tuerme.Turm()
                fn(t, stufe, zw)
                return baue_turm(t, 1.4 if stufe < 2 else 1.28), t.meta
            l.append((f'turm_{linie}{stufe}{zw or ""}', los))
    for linie, licht in (('bogen', '#e8c87a'), ('feuer', '#ff8a3a'), ('frost', '#8ae0ff'), ('blitz', '#ffe95a'), ('chaos', '#c46bff')):
        l.append((f'pfosten_{linie}', lambda c=licht: (baue_schmuck(tuerme.pfosten(c)), {})))
        l.append((f'meister_{linie}', lambda c=licht: (baue_schmuck(tuerme.meister(c)), {})))
    return l


def packe(teile):
    """Netz -> Bytes. Gibt (Ecken, Indizes, Bytes) zurück."""
    ecken, tris = teile
    nv = len(ecken)
    assert nv < 65536, nv
    ort, nor, col = bytearray(), bytearray(), bytearray()
    for p, n, c, g in ecken:
        ort += struct.pack('<3h', *(max(-32767, min(32767, round(x * MASS))) for x in p))
        nor += struct.pack('<3b', *(max(-127, min(127, round(x * 127))) for x in n))
        col += struct.pack('<4B', *(max(0, min(255, round(x * 255))) for x in (*c, g)))
    idx = bytearray()
    for t in tris:
        idx += struct.pack('<3H', *t)
    voll = bytes(ort + nor + col + idx)
    return nv, len(tris) * 3, voll


def schreibe(lager, reihenfolge):
    daten, verz, meta = bytearray(), {}, {}
    for name in reihenfolge:
        teile, m = lager[name]
        verz[name] = {}
        for teil, netz in teile.items():
            if not netz[1]:
                continue
            nv, ni, b = packe(netz)
            verz[name][teil] = [len(daten), nv, ni]
            daten += b
            if len(daten) % 2:
                daten += b'\0'
        if m:
            meta[name] = m
    z = zlib.compress(bytes(daten), 9)[2:-4]  # roher Deflate-Strom
    ZIEL.write_text(
        '// Erzeugt von werkzeug/runenwacht-modelle/baue.py (Blender). Nicht von Hand ändern.\n'
        f'export const MASS = {MASS};\n'
        f'export const GROESSE = {len(daten)};\n'
        f'export const TEILE = {json.dumps(verz, separators=(",", ":"))};\n'
        f'export const META = {json.dumps(meta, separators=(",", ":"))};\n'
        f"export const GEPACKT = '{base64.b64encode(z).decode()}';\n", encoding='utf-8')
    tris = sum(t[2] // 3 for v in verz.values() for t in v.values())
    print(f'{len(verz)} Modelle, {tris} Dreiecke, roh {len(daten) / 1e6:.1f} MB, Datei {ZIEL.stat().st_size / 1e6:.1f} MB')


def main():
    nur = [a for a in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else sys.argv[1:]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    meisterwerke()
    liste = alles()
    lager = pickle.loads(LAGER.read_bytes()) if nur and LAGER.exists() else {}
    for name, los in liste:
        if nur and name in lager and not any(n in name for n in nur):
            continue
        t = time.time()
        formen.zufall.seed(zlib.crc32(name.encode()))  # jedes Modell für sich gleich, egal in welcher Reihenfolge
        lager[name] = los()
        dreiecke = sum(len(v[1]) for v in lager[name][0].values())
        print(f'{name:24} {dreiecke:6} Dreiecke  {time.time() - t:5.1f} s', flush=True)
    LAGER.write_bytes(pickle.dumps(lager))
    schreibe(lager, [n for n, _ in liste])


main()
