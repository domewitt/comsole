"""Türme. Jeder Turm: basis, glut (steht fest), kopf, kopfGlut (dreht oder schwebt auf Höhe kopfY).

Die Werte kopfY, muendung, dreht, kreist, schwebt, laeutet nutzt das Spiel zum Zielen und Bewegen.
"""
import math

from formen import *

HOLZ, HOLZD, EISEN, STAHL, GOLD = '#96643c', '#5e3c22', '#4e5466', '#aab4ca', '#eab540'
STEIN, STEIND, STEINH = '#9a9ca8', '#666976', '#b8bac4'
TAU = math.tau


class Turm:
    def __init__(self):
        self.basis, self.glut, self.kopf, self.kopfGlut = [], [], [], []
        self.meta = {}

    def netze(self):
        aus = {}
        for name in ('basis', 'glut', 'kopf', 'kopfGlut'):
            n = Netz()
            for o in getattr(self, name):
                hart(n, o)
            aus[name] = n
        return aus


def polar(r, a, y=0.0):
    return (math.cos(a) * r, y, math.sin(a) * r)


# ---------- Mauerwerk, Dächer, Beschläge ----------
def steinkranz(liste, r, y, h, n, c, tief=0.16, versatz=0.0, streu=0.05):
    """Eine Lage behauener Steine im Kreis."""
    b = TAU * r / n * 0.93
    for i in range(n):
        a = (i + versatz) / n * TAU
        ton = misch(c, ('#ffffff', '#20242c')[zufall.random() > 0.5], zufall.random() * 0.14)
        rr = r - tief / 2 + (zufall.random() - 0.5) * streu * 0.5
        liste.append(quader(b * (0.95 + zufall.random() * 0.08), h * 0.94, tief, ton, polar(rr, a, y), (0, math.pi / 2 - a, 0), fase=0.025, teile=0))


def mauer(liste, r0, r1, y0, y1, lagen, n, c, kern=True):
    h = (y1 - y0) / lagen
    if kern:
        liste.append(walze(r0 - 0.08, r1 - 0.08, y1 - y0, misch(c, '#101018', 0.45), (0, (y0 + y1) / 2, 0), n=n * 2, fase=0))
    for i in range(lagen):
        steinkranz(liste, r0 + (r1 - r0) * (i + 0.5) / lagen, y0 + h * (i + 0.5), h, n, c, versatz=(i % 2) * 0.5)


def sockel(t, r, c=STEIND):
    """Zweistufiger Sockel mit Pflastersteinen."""
    t.basis.append(walze(r - 0.02, r - 0.04, 0.2, misch(c, '#101018', 0.35), (0, 0.1, 0), n=16, fase=0.02))
    steinkranz(t.basis, r + 0.1, 0.11, 0.22, 12, c, tief=0.2)
    t.basis.append(walze(r - 0.04, r - 0.09, 0.13, STEIN, (0, 0.29, 0), n=10, fase=0.035))


def zinnen(liste, r, y, n, c, h=0.2):
    for i in range(n):
        a = i / n * TAU
        liste.append(quader(TAU * r / n * 0.55, h, 0.15, c, polar(r, a, y), (0, math.pi / 2 - a, 0), fase=0.03))


def dach(liste, r, y, h, c, ecken=4, lagen=6, drehung=TAU / 8):
    """Spitzdach aus einzelnen Schindelreihen."""
    for i in range(lagen):
        t0, t1 = i / lagen, (i + 1) / lagen
        a, b = r * (1 - t0) + 0.02, r * (1 - t1) * 0.96 + 0.01
        ton = misch(c, '#000000' if i % 2 else '#ffffff', 0.1)
        liste.append(dreh_profil([(a * 1.07, y + h * t0 - 0.015), (a, y + h * t0 + 0.02), (b, y + h * t1)], ecken, ton, weich=20, fase=0.012).um((0, 0, 0), (0, drehung, 0)))
    for i in range(ecken):
        a = i / ecken * TAU - drehung
        liste.append(schlauch([polar(r * 1.08, a, y), (0, y + h, 0)], [0.03, 0.022], misch(c, '#000000', 0.35), n=6))


def band(liste, r, y, c=EISEN, dick=0.028, n=24):
    liste.append(ring(r, dick, c, (0, y, 0), n=n, m=8, glanz=0.8))


def nieten(liste, r, y, n, c=GOLD, gr=0.024):
    for i in range(n):
        liste.append(kugel(gr, c, polar(r, i / n * TAU, y), stufe=1, glanz=1.0))


def fass(liste, ort, r, h, c=HOLZ):
    x, y, z = ort
    liste.append(dreh_profil([(r * 0.82, 0), (r, h * 0.3), (r, h * 0.7), (r * 0.82, h)], 12, c, ort, weich=25))
    for f in (0.18, 0.82):
        liste.append(ring(r * 0.93, 0.012, EISEN, (x, y + h * f, z), n=14, m=5, glanz=0.7))


def fahne(liste, ort, h, c, b=0.3):
    x, y, z = ort
    liste += [schlauch([ort, (x, y + h, z)], 0.018, HOLZD, n=7), kugel(0.035, GOLD, (x, y + h + 0.03, z), glanz=1.0),
              flach([(0, 0), (b, -0.05), (b * 0.7, -0.11), (b, -0.19), (0, -0.2)], 0.014, c, (x + 0.01, y + h - 0.02, z))]


def schuetze(t, y=0.0):
    """Ein kleiner Bogenschütze im Ausguck."""
    k = t.kopf
    k += [schlauch([(0, y + 0.02, 0), (0, y + 0.26, 0)], [0.13, 0.1], '#4a8250'), kugel(0.125, '#e8b890', (0, y + 0.42, 0.01)),
          kugel(0.135, '#356b47', (0, y + 0.47, -0.025), (1.05, 0.85, 1.05)), horn((0, y + 0.5, -0.06), (0, y + 0.62, -0.14), (0, y + 0.53, -0.24), 0.08, '#356b47')]
    for s in (-1, 1):
        k += [kugel(0.022, '#20283a', (s * 0.045, y + 0.43, 0.125), stufe=1), schlauch([(s * 0.11, y + 0.24, 0), (s * 0.1, y + 0.2, 0.14), (0.0, y + 0.24, 0.24 if s < 0 else 0.1)], 0.035, '#4a8250', n=7)]
    pkt = [(math.sin(w) * 0.27, y + 0.24, 0.16 + math.cos(w) * 0.12) for w in [(-1.3 + i * 2.6 / 8) for i in range(9)]]
    k += [schlauch(pkt, 0.018, HOLZD, n=7), schlauch([pkt[0], (0, y + 0.24, 0.1), pkt[-1]], 0.004, '#f0e8d0', n=4),
          schlauch([(0, y + 0.25, 0.04), (0, y + 0.25, 0.42)], 0.01, HOLZ, n=5), kegel(0.028, 0.08, STAHL, (0, y + 0.25, 0.45), n=6, dreh=(math.pi / 2, 0, 0))]


def rohr(liste, r, l, c, ort, dreh=(math.pi / 2, 0, 0), mund=True):
    """Geschützrohr mit Ringen, zeigt nach +z."""
    x, y, z = ort
    liste.append(walze(r * 1.15, r, l, c, ort, n=16, dreh=dreh, glanz=0.8, teile=0))
    m = lage(ort, dreh)
    for f, d in ((-0.42, 1.28), (0.0, 1.14), (0.46, 1.2)):
        p = m @ Vector((0, f * l, 0))
        liste.append(ring(r * d, r * 0.16, c, p, dreh=dreh, n=20, m=7, glanz=0.9))
    if mund:
        p = m @ Vector((0, l / 2 + 0.004, 0))
        liste.append(walze(r * 0.72, r * 0.72, 0.012, '#14121a', p, n=16, dreh=dreh, fase=0))


# ---------- Bogenschützen ----------
def bogen(t, st, zw):
    b, k = t.basis, t.kopf
    if st < 2:
        h = 1.75 if st else 1.25
        sockel(t, 0.62)
        for x, z in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
            b.append(schlauch([(x * 0.46, 0.3, z * 0.46), (x * 0.4, 0.34 + h, z * 0.4)], [0.085, 0.065], HOLZ, n=9))
            b.append(walze(0.11, 0.1, 0.09, STEIND, (x * 0.46, 0.37, z * 0.46), n=8))
        for s in (-1, 1):
            for achse in (0, 1):
                a, e = (-0.43, s * 0.43), (0.43, s * 0.43)
                p = (lambda u, y: (u, y, s * 0.43)) if achse == 0 else (lambda u, y: (s * 0.43, y, u))
                b += [schlauch([p(-0.42, 0.55), p(0.42, 0.25 + h)], 0.032, HOLZD, n=7), schlauch([p(0.42, 0.55), p(-0.42, 0.25 + h)], 0.032, HOLZD, n=7),
                      kugel(0.035, EISEN, p(0, 0.4 + h / 2), stufe=1, glanz=0.7)]
        for i in range(7):  # Bretterboden
            b.append(quader(0.16, 0.09, 1.18, misch(HOLZ, '#2a1a0c', (i % 3) * 0.12), (-0.495 + i * 0.165, 0.35 + h, 0), fase=0.018))
        for s in (-1, 1):
            b += [quader(1.2, 0.07, 0.08, HOLZD, (0, 0.66 + h, s * 0.57)), quader(0.08, 0.07, 1.2, HOLZD, (s * 0.57, 0.66 + h, 0))]
            for u in (-0.38, -0.13, 0.13, 0.38):
                b += [quader(0.055, 0.25, 0.04, HOLZ, (u, 0.51 + h, s * 0.57)), quader(0.04, 0.25, 0.055, HOLZ, (s * 0.57, 0.51 + h, u))]
        for x, z in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
            b.append(schlauch([(x * 0.56, 0.35 + h, z * 0.56), (x * 0.53, 1.16 + h, z * 0.53)], 0.042, HOLZD, n=8))
        farbe_dach = '#b4483a' if st else '#c89a4a'
        dach(b, 0.98, 1.12 + h, 0.66, farbe_dach, lagen=7 if st else 6)
        fahne(b, (0, 1.72 + h, 0), 0.5 if st else 0.34, '#3c7a4a' if not st else GOLD)
        fass(b, (0.5, 0.35, 0.56) if st else (0.52, 0.3, 0.5), 0.13, 0.28)
        if st:
            for x in (-0.3, 0, 0.3):
                b.append(flach([(-0.1, 0), (0.1, 0), (0.1, -0.26), (0, -0.34), (-0.1, -0.26)], 0.018, '#b4483a', (x, 0.36 + h, 0.61)))
                b.append(kugel(0.03, GOLD, (x, 0.24 + h, 0.625), glanz=1.0))
        schuetze(t)
        t.meta = dict(kopfY=0.4 + h, muendung=0.7 + h, dreht=True)
        return
    if zw == 'belagerung':
        gross = st > 2
        sockel(t, 0.72)
        mauer(b, 0.68, 0.54, 0.36, 1.44, 4, 11, STEIN)
        b.append(walze(0.56, 0.7, 0.16, STEIND, (0, 1.5, 0), n=12))
        b.append(walze(0.7, 0.68, 0.1, STEINH, (0, 1.62, 0), n=24))
        zinnen(b, 0.62, 1.75, 8, STEIN, 0.17)
        # Tor und Schießscharten
        b += [quader(0.26, 0.42, 0.08, HOLZD, (0, 0.6, 0.65), fase=0.03), kugel(0.022, GOLD, (0.07, 0.6, 0.7), stufe=1, glanz=1.0),
              ring(0.13, 0.04, STEINH, (0, 0.81, 0.65), dreh=(math.pi / 2, 0, 0), n=16)]
        for a in (0.3, 2.85, 4.4):
            b.append(quader(0.06, 0.22, 0.06, '#14121a', polar(0.6, a, 1.05), (0, math.pi / 2 - a, 0), fase=0.008))
        if not gross:
            # Balliste
            k += [walze(0.3, 0.26, 0.09, HOLZD, (0, 0.06, 0)), quader(0.14, 0.16, 0.3, HOLZD, (0, 0.14, -0.05)),
                  quader(0.2, 0.13, 1.3, HOLZ, (0, 0.27, 0.1)), quader(0.05, 0.05, 1.3, HOLZD, (0.08, 0.35, 0.1)), quader(0.05, 0.05, 1.3, HOLZD, (-0.08, 0.35, 0.1)),
                  walze(0.07, 0.07, 0.34, EISEN, (0, 0.24, -0.46), dreh=(0, 0, math.pi / 2), glanz=0.8)]
            for s in (-1, 1):
                k += [schlauch([(s * 0.08, 0.3, 0.66), (s * 0.4, 0.33, 0.62), (s * 0.7, 0.34, 0.36)], [0.065, 0.05, 0.028], EISEN, n=9, glanz=0.8),
                      schlauch([(s * 0.7, 0.34, 0.36), (0, 0.36, -0.3)], 0.009, '#f0e8d0', n=5), kugel(0.04, GOLD, (s * 0.7, 0.34, 0.36), glanz=1.0),
                      walze(0.085, 0.085, 0.05, EISEN, (s * 0.2, 0.24, -0.46), dreh=(0, 0, math.pi / 2), glanz=0.8)]
            k += [schlauch([(0, 0.38, -0.32), (0, 0.38, 0.92)], 0.026, '#c79a4a', n=8), kristall(0.085, 0.3, STAHL, (0, 0.38, 1.05), (math.pi / 2, 0, 0), n=4)]
            for s in (-1, 1):
                k.append(flach([(0, 0), (0.09, -0.06), (0.09, 0.14), (0, 0.16)], 0.008, '#b4483a', (0, 0.38, -0.3), (math.pi / 2, s * math.pi / 2, 0)))
        else:
            # Schienengeschütz
            k += [walze(0.34, 0.3, 0.1, EISEN, (0, 0.06, 0), glanz=0.6), quader(0.54, 0.34, 0.6, '#5a6078', (0, 0.3, -0.34), fase=0.07, glanz=0.6),
                  quader(0.34, 0.1, 0.34, EISEN, (0, 0.52, -0.36), fase=0.03, glanz=0.6)]
            for s in (-1, 1):
                k += [quader(0.09, 0.22, 1.85, '#7a839c', (s * 0.17, 0.32, 0.5), fase=0.025, glanz=0.9), quader(0.05, 0.06, 1.85, STAHL, (s * 0.17, 0.46, 0.5), glanz=1.0),
                      walze(0.1, 0.1, 0.12, GOLD, (s * 0.3, 0.3, -0.36), dreh=(0, 0, math.pi / 2), glanz=1.0)]
            for i in range(4):
                z = 0.05 + i * 0.4
                k += [quader(0.54, 0.07, 0.085, GOLD, (0, 0.48, z), glanz=1.0), quader(0.54, 0.07, 0.085, GOLD, (0, 0.17, z), glanz=1.0)]
                for s in (-1, 1):
                    k.append(quader(0.07, 0.38, 0.085, GOLD, (s * 0.26, 0.32, z), glanz=1.0))
                    t.kopfGlut.append(kugel(0.028, '#aef0ff', (s * 0.3, 0.32, z), stufe=1))
            t.kopfGlut += [quader(0.11, 0.07, 1.72, '#aef0ff', (0, 0.32, 0.5), fase=0), kugel(0.075, '#e8fcff', (0, 0.32, 1.42))]
        t.meta = dict(kopfY=1.68, muendung=2.0, dreht=True)
        return
    # Zerfleischen
    gross = st > 2
    sockel(t, 0.7, HOLZD)
    for i in range(13):
        a = i / 13 * TAU
        c = HOLZ if i % 2 else misch(HOLZ, '#000000', 0.3)
        b.append(schlauch([polar(0.55, a, 0.3), polar(0.47, a, 1.42)], [0.11, 0.095], c, n=8))
        b.append(kegel(0.1, 0.22, misch(c, '#f0d8a0', 0.45), polar(0.466, a, 1.58), n=8))
        if i % 2 == 0:
            b.append(horn(polar(0.56, a, 0.7), polar(0.78, a, 0.72), polar(0.92, a, 0.9), 0.055, '#c4584a'))
            b.append(kegel(0.022, 0.09, STAHL, polar(0.92, a, 0.96), n=6, glanz=0.9))
    band(b, 0.56, 0.55, dick=0.035)
    band(b, 0.52, 1.14, dick=0.035)
    nieten(b, 0.6, 0.55, 13, STAHL)
    b.append(walze(0.46, 0.52, 0.16, HOLZD, (0, 1.5, 0), n=14))
    if not gross:
        k += [quader(0.58, 0.46, 0.34, HOLZ, (0, 0.27, -0.18), fase=0.06), quader(0.62, 0.07, 0.38, EISEN, (0, 0.38, -0.18), glanz=0.7), quader(0.62, 0.07, 0.38, EISEN, (0, 0.14, -0.18), glanz=0.7),
              walze(0.24, 0.2, 0.1, HOLZD, (0, 0.04, 0))]
        for y in (0.16, 0.38):
            for x in (-0.18, 0.18):
                k += [quader(0.09, 0.07, 0.8, HOLZD, (x, y, 0.2)), schlauch([(x, y + 0.055, 0.0), (x, y + 0.055, 0.68)], 0.016, '#c79a4a', n=6),
                      kristall(0.05, 0.2, '#d8584a', (x, y + 0.055, 0.76), (math.pi / 2, 0, 0), n=4)]
        for s in (-1, 1):
            k.append(schlauch([(s * 0.18, 0.4, 0.58), (s * 0.44, 0.38, 0.5), (s * 0.54, 0.34, 0.26)], [0.035, 0.025, 0.014], EISEN, n=7, glanz=0.8))
    else:
        k += [walze(0.26, 0.2, 0.12, HOLZD, (0, 0.04, 0)), walze(0.32, 0.34, 0.5, EISEN, (0, 0.34, -0.2), dreh=(math.pi / 2, 0, 0), glanz=0.6, fase=0.05),
              ring(0.33, 0.045, GOLD, (0, 0.34, -0.42), dreh=(math.pi / 2, 0, 0), glanz=1.0), ring(0.33, 0.045, GOLD, (0, 0.34, 0.03), dreh=(math.pi / 2, 0, 0), glanz=1.0)]
        for i in range(6):
            a = i / 6 * TAU
            x, y = math.cos(a) * 0.19, 0.34 + math.sin(a) * 0.19
            rohr(k, 0.06, 1.05, '#868ea4', (x, y, 0.52))
        for z in (0.5, 0.9):
            k.append(ring(0.25, 0.035, GOLD if z > 0.6 else EISEN, (0, 0.34, z), dreh=(math.pi / 2, 0, 0), glanz=0.9))
        for s in (-1, 1):
            fass(k, (s * 0.42, 0.14, -0.22), 0.11, 0.26, '#8a3a30')
        t.kopfGlut.append(kugel(0.1, '#ff6a50', (0, 0.34, 1.04), (1, 1, 0.4)))
    t.meta = dict(kopfY=1.6, muendung=1.95, dreht=True)


# ---------- Glut ----------
def feuer(t, st, zw):
    b, k = t.basis, t.kopf
    Z, ZD = '#a0543e', '#6a342c'
    sockel(t, 0.68)

    def feuerschale(y, r):
        b.append(dreh_profil([(r * 0.66, y - 0.14), (r, y + 0.02), (r * 1.05, y + 0.12), (r * 0.86, y + 0.13), (r * 0.6, y + 0.02)], 18, EISEN, weich=50, glanz=0.7))
        band(b, r * 1.03, y + 0.11, GOLD, 0.025)
        for i in range(6):
            a = i / 6 * TAU
            b.append(horn(polar(r, a, y + 0.02), polar(r * 1.42, a, y + 0.18), polar(r * 1.1, a, y + 0.46), 0.05, EISEN, glanz=0.7))
        for i in range(7):
            t.glut.append(fels(0.075, ('#ff6a1a', '#ffb03a')[i % 2], polar(0.22 * (i > 0), i * 1.05, y + 0.05), (1, 0.6, 1)))
    if st < 2:
        h = 1.55 if st else 1.1
        mauer(b, 0.55, 0.38, 0.36, 0.36 + h, 7 if st else 5, 9, Z)
        b.append(walze(0.4, 0.56, 0.14, ZD, (0, 0.43 + h, 0), n=12))
        feuerschale(0.56 + h, 0.44)
        # Feuerloch
        b += [quader(0.24, 0.3, 0.08, '#1a0c0a', (0, 0.55, 0.53), (-0.12, 0, 0), fase=0.04), ring(0.14, 0.04, EISEN, (0, 0.72, 0.51), dreh=(math.pi / 2 - 0.12, 0, 0), glanz=0.6)]
        t.glut.append(fels(0.08, '#ff7a22', (0, 0.5, 0.56), (1.2, 0.7, 0.3)))
        for i in (-1, 0, 1):
            b.append(schlauch([(i * 0.065, 0.42, 0.585), (i * 0.065, 0.69, 0.555)], 0.014, EISEN, n=6))
        if st:
            for a in (0, 2.1, 4.2):
                t.glut.append(quader(0.09, 0.26, 0.04, '#ff9a3c', (math.sin(a) * 0.45, 1.15, math.cos(a) * 0.45), (-0.11, a, 0), fase=0.01))
                b.append(ring(0.085, 0.028, ZD, (math.sin(a) * 0.45, 1.3, math.cos(a) * 0.45), dreh=(math.pi / 2, a, 0), n=12, m=6))
            band(b, 0.45, 1.55, dick=0.035)
        kg = t.kopfGlut
        kg += [dreh_profil([(0.02, -0.02), (0.2, 0.14), (0.17, 0.34), (0.08, 0.55), (0.004, 0.78)], 9, '#ff8a22', weich=70),
               dreh_profil([(0.01, 0.0), (0.11, 0.14), (0.08, 0.34), (0.004, 0.55)], 7, '#fff0a0', (0.02, 0.02, 0.03), weich=70)]
        for i in range(4):
            a = i * 1.57 + 0.4
            kg.append(horn(polar(0.14, a, 0.08), polar(0.33, a, 0.3), polar(0.2, a + 0.5, 0.54 + (i % 2) * 0.1), 0.065, '#ff6a1a' if i % 2 else '#ffb03a'))
        t.meta = dict(kopfY=0.55 + h, muendung=1.0 + h, kreist=2)
        return
    if zw == 'bombe':
        mauer(b, 0.72, 0.66, 0.36, 1.0, 3, 12, ZD)
        b.append(walze(0.74, 0.64, 0.14, EISEN, (0, 1.06, 0), n=24, glanz=0.6))
        nieten(b, 0.73, 1.06, 16)
        for i in range(5):
            a = 0.8 + i * 0.28
            b.append(kugel(0.11, '#2a2a34', polar(0.76, a, 0.46), glanz=0.8))
        fass(b, (-0.66, 0.36, 0.4), 0.14, 0.32)
        if st == 2:
            # Mörser
            k += [quader(0.3, 0.3, 0.6, Z, (-0.34, 0.14, 0.02), fase=0.06), quader(0.3, 0.3, 0.6, Z, (0.34, 0.14, 0.02), fase=0.06),
                  walze(0.11, 0.11, 0.98, EISEN, (0, 0.28, 0.02), dreh=(0, 0, math.pi / 2), glanz=0.8)]
            m = lage((0, 0.42, 0.1), (0.5, 0, 0))
            k += [dreh_profil([(0.2, -0.38), (0.4, -0.3), (0.44, -0.05), (0.34, 0.2), (0.33, 0.44), (0.4, 0.5), (0.28, 0.52), (0.26, 0.4)], 22, EISEN, weich=50, glanz=0.9).um((0, 0.42, 0.1), (0.5, 0, 0)),
                  ring(0.42, 0.045, GOLD, m @ Vector((0, -0.05, 0)), dreh=(0.5, 0, 0), glanz=1.0), ring(0.37, 0.05, GOLD, m @ Vector((0, 0.49, 0)), dreh=(0.5, 0, 0), glanz=1.0)]
            t.kopfGlut.append(walze(0.27, 0.27, 0.03, '#ff7a2a', m @ Vector((0, 0.42, 0)), dreh=(0.5, 0, 0), fase=0))
        else:
            # Atomrampe mit Rakete
            for s in (-1, 1):
                k += [quader(0.15, 1.72, 0.15, EISEN, (s * 0.46, 0.8, -0.22), glanz=0.7), schlauch([(s * 0.46, 0.05, 0.2), (s * 0.46, 0.8, -0.2)], 0.045, EISEN, glanz=0.7)]
                for y in (0.45, 1.15):
                    k.append(quader(0.14, 0.09, 0.3, GOLD, (s * 0.4, y, -0.1), glanz=1.0))
                    t.kopfGlut.append(kugel(0.035, '#ffe14a', (s * 0.46, y + 0.34, -0.12), stufe=1))
            k += [quader(1.08, 0.13, 0.18, GOLD, (0, 1.68, -0.22), glanz=1.0),
                  dreh_profil([(0.17, 0.14), (0.3, 0.34), (0.34, 0.7), (0.34, 1.1), (0.27, 1.36), (0.13, 1.55), (0.006, 1.64)], 22, '#6a8a4e', weich=50, glanz=0.6),
                  ring(0.345, 0.035, '#f2cf3a', (0, 0.72, 0), glanz=0.8), ring(0.345, 0.035, '#2a2a34', (0, 0.8, 0)), ring(0.345, 0.035, '#f2cf3a', (0, 0.88, 0), glanz=0.8),
                  walze(0.14, 0.2, 0.16, EISEN, (0, 0.1, 0), glanz=0.8)]
            for i in range(4):
                a = i / 4 * TAU + 0.785
                k.append(flach([(0, 0), (0.24, -0.14), (0.24, 0.1), (0, 0.36)], 0.035, '#4e6a3c', polar(0.25, a, 0.26), (0, -a, 0)))
            for i in range(3):
                a = i / 3 * TAU
                t.kopfGlut.append(kristall(0.045, 0.15, '#ffe14a', (math.cos(a) * 0.075, 1.15 + math.sin(a) * 0.075, 0.345), (0, 0, a - math.pi / 2), glanz=0))
            t.kopfGlut += [kugel(0.028, '#ffe14a', (0, 1.15, 0.35)), walze(0.13, 0.05, 0.1, '#ff7a2a', (0, 0.0, 0), fase=0)]
        t.meta = dict(kopfY=1.1, muendung=2.1, dreht=True)
        return
    if st == 2:
        # Flammenwerfer-Kessel
        mauer(b, 0.62, 0.44, 0.36, 1.2, 4, 9, Z)
        b.append(walze(0.46, 0.56, 0.14, EISEN, (0, 1.24, 0), n=12, glanz=0.6))
        nieten(b, 0.55, 1.24, 10)
        for s in (-1, 1):
            k += [dreh_profil([(0.12, 0.02), (0.25, 0.12), (0.25, 0.54), (0.14, 0.66), (0.05, 0.7)], 16, '#b8442e', (s * 0.31, 0, -0.24), weich=45, glanz=0.7),
                  ring(0.255, 0.022, GOLD, (s * 0.31, 0.2, -0.24), glanz=1.0), ring(0.255, 0.022, GOLD, (s * 0.31, 0.46, -0.24), glanz=1.0),
                  schlauch([(s * 0.31, 0.68, -0.24), (s * 0.26, 0.82, -0.06), (s * 0.08, 0.5, 0.12)], 0.035, EISEN, glanz=0.8)]
        k += [walze(0.2, 0.17, 0.3, EISEN, (0, 0.3, 0.06), dreh=(math.pi / 2, 0, 0), glanz=0.7)]
        rohr(k, 0.095, 0.66, EISEN, (0, 0.35, 0.48), mund=False)
        k += [dreh_profil([(0.09, 0.0), (0.12, 0.1), (0.2, 0.22), (0.17, 0.23), (0.09, 0.14)], 16, GOLD, glanz=1.0).um((0, 0.35, 0.76), (math.pi / 2, 0, 0))]
        t.kopfGlut += [walze(0.05, 0.13, 0.1, '#ffb03a', (0, 0.35, 0.95), dreh=(math.pi / 2, 0, 0), fase=0), kugel(0.045, '#fff0a0', (0, 0.48, 0.86))]
        t.meta = dict(kopfY=1.25, muendung=1.6, dreht=True)
        return
    # Sonnenturm: Säulentempel mit Spiegel
    M = '#dcc89a'
    b.append(dreh_profil([(0.58, 0.35), (0.42, 0.55), (0.3, 1.0), (0.28, 1.4), (0.42, 1.56)], 12, M, weich=30))
    for i in range(6):
        a = i / 6 * TAU
        p = polar(0.62, a, 0)
        b += [walze(0.07, 0.055, 0.78, M, (p[0], 0.74, p[2]), n=10), walze(0.09, 0.09, 0.06, GOLD, (p[0], 1.16, p[2]), glanz=1.0), walze(0.09, 0.09, 0.07, STEINH, (p[0], 0.38, p[2]))]
        t.glut.append(kristall(0.055, 0.17, '#ffe08a', (p[0], 1.3, p[2])))
    band(b, 0.62, 1.15, GOLD, 0.03)
    band(b, 0.32, 1.12, GOLD, 0.04)
    band(b, 0.44, 1.56, GOLD, 0.04)
    k += [dreh_profil([(0.3, -0.16), (0.62, -0.02), (0.86, 0.16), (0.82, 0.19), (0.58, 0.05), (0.28, -0.06)], 28, GOLD, weich=60, glanz=1.0).um((0, 0.55, 0.04), (math.pi / 2, 0, 0)),
          walze(0.3, 0.3, 0.07, '#fff2c0', (0, 0.55, -0.06), dreh=(math.pi / 2, 0, 0), glanz=1.0), quader(0.14, 0.6, 0.14, EISEN, (0, 0.14, -0.14), glanz=0.7),
          ring(0.85, 0.04, GOLD, (0, 0.55, 0.22), dreh=(math.pi / 2, 0, 0), n=40, glanz=1.0)]
    for i in range(10):
        a = i / 10 * TAU
        c, s = math.cos(a), math.sin(a)
        k.append(kristall(0.075, 0.42 if i % 2 == 0 else 0.26, '#ffd86a', (c * 1.0, 0.55 + s * 1.0, 0.2), (0, 0, a - math.pi / 2), n=4))
    for a in (0.5, 2.6, 4.7):
        k.append(schlauch([(math.cos(a) * 0.78, 0.55 + math.sin(a) * 0.78, 0.2), (0, 0.55, 0.52)], 0.02, GOLD, n=6, glanz=1.0))
    t.kopfGlut += [kugel(0.17, '#fff6b0', (0, 0.55, 0.46)), ring(0.24, 0.018, '#ffe08a', (0, 0.55, 0.46), dreh=(math.pi / 2, 0, 0))]
    t.meta = dict(kopfY=1.5, muendung=2.05, dreht=True)


# ---------- Frost ----------
def frost(t, st, zw):
    b, k = t.basis, t.kopf
    E, ED, S, F = '#c4ecfa', '#6cb4da', '#f4faff', '#8ea6c4'
    sockel(t, 0.68, '#7e92ac')
    for i in range(10):  # Schneewehen
        a = i * 2.4
        b.append(kugel(0.14 + zufall.random() * 0.07, S, polar(0.66, a, 0.26), (1.3, 0.42, 1.1), dreh=(0, -a, 0)))

    def kranz(n, r, rad, h, y, neigung):
        for i in range(n):
            a = i / n * TAU + 0.3
            hh = h * (0.75 + (i % 3) * 0.22)
            b.append(kristall(rad, hh, E if i % 2 else ED, polar(r, a, y + hh * 0.2), (math.sin(a) * neigung, 0, -math.cos(a) * neigung)))
    if st < 2:
        h = 1.5 if st else 1.05
        kranz(6 if st else 5, 0.48, 0.15, 0.8 + st * 0.35, 0.36, 0.3)
        b.append(dreh_profil([(0.38, 0.35), (0.25, 0.55), (0.2, 0.3 + h), (0.3, 0.36 + h)], 6, F, weich=20, fase=0.02))
        for i in range(3):
            a = i / 3 * TAU
            b.append(horn(polar(0.2, a, 0.25 + h), polar(0.48, a, 0.35 + h), polar(0.4, a, 0.7 + h), 0.06, F))
            t.glut.append(quader(0.04, h * 0.5, 0.025, '#9be9ff', polar(0.232, a + 0.52, 0.45 + h * 0.4), (0, math.pi / 2 - a - 0.52, 0), fase=0.006))
        b.append(walze(0.3, 0.36, 0.1, S, (0, 0.4 + h, 0), n=6))
        for i in range(8):
            a = i / 8 * TAU
            b.append(kegel(0.035, 0.16 + (i % 2) * 0.09, E, polar(0.31, a, 0.3 + h), n=6, dreh=(math.pi, 0, 0), glanz=0.9))
        t.kopfGlut.append(kristall(0.2 + st * 0.06, 0.78 + st * 0.2, '#9be9ff', (0, 0.5, 0), glanz=0))
        for i in range(3 + st):
            a = i / (3 + st) * TAU
            t.kopfGlut.append(kristall(0.06, 0.24, '#d8f8ff', polar(0.36, a, 0.35), glanz=0))
        if st:
            k += [ring(0.44, 0.028, S, (0, 0.5, 0), glanz=1.0), ring(0.36, 0.018, ED, (0, 0.24, 0), glanz=1.0)]
        t.meta = dict(kopfY=0.45 + h, muendung=0.95 + h, kreist=0.8, schwebt=0.08)
        return
    if zw == 'gletscher':
        for i in range(8):
            a = i / 8 * TAU
            hh = 1.2 + (i % 3) * 0.42
            b.append(kristall(0.24, hh, E if i % 2 else ED, polar(0.46, a, 0.3 + hh * 0.35), (math.sin(a) * 0.22, 0, -math.cos(a) * 0.22)))
            b.append(kristall(0.11, hh * 0.45, S, polar(0.68, a + 0.3, 0.45), (math.sin(a) * 0.5, 0, -math.cos(a) * 0.5)))
        b.append(kristall(0.4, 2.5, S, (0, 1.2, 0), n=8))
        if st > 2:
            b.append(dreh_profil([(0.84, 0.36), (0.86, 0.6), (0.72, 0.66)], 12, '#5e7294', weich=25))
            nieten(b, 0.86, 0.5, 12, '#d8f6ff', 0.04)
            k += [ring(0.76, 0.04, GOLD, (0, 0, 0), n=40, glanz=1.0), ring(0.76, 0.028, S, (0, 0, 0), dreh=(0.8, 0, 0), n=40, glanz=1.0), ring(0.76, 0.028, S, (0, 0, 0), dreh=(-0.8, 0, 0), n=40, glanz=1.0)]
            for i in range(6):
                a = i / 6 * TAU
                k.append(kristall(0.07, 0.3, E, polar(0.76, a, 0)))
            t.kopfGlut += [kugel(0.24, '#c8f6ff', (0, 0.35, 0)), ring(0.34, 0.02, '#9be9ff', (0, 0.35, 0), dreh=(math.pi / 2, 0, 0))]
            t.meta = dict(kopfY=1.9, muendung=2.1, kreist=1.4, schwebt=0.1)
            return
        t.kopfGlut.append(kristall(0.14, 0.5, '#9be9ff', (0, 0.3, 0), glanz=0))
        for i in range(4):
            t.kopfGlut.append(kristall(0.045, 0.16, '#d8f8ff', polar(0.42, i * 1.57, 0.0), glanz=0))
        t.meta = dict(kopfY=2.4, muendung=1.4, kreist=1, schwebt=0.06)
        return
    mauer(b, 0.6, 0.45, 0.36, 1.34, 4, 8, F)
    b.append(walze(0.46, 0.62, 0.16, S, (0, 1.4, 0), n=10))
    for i in range(12):
        a = i / 12 * TAU
        b.append(kegel(0.045, 0.2 + (i % 3) * 0.09, E, polar(0.57, a, 1.26), n=6, dreh=(math.pi, 0, 0), glanz=0.9))
    kranz(4, 0.66, 0.11, 0.8, 0.3, 0.24)
    if st == 2:
        # Eislanze
        k += [walze(0.26, 0.22, 0.1, '#5e7294', (0, 0.05, 0), glanz=0.5), quader(0.34, 0.28, 0.46, '#5e7294', (0, 0.24, -0.14), fase=0.07, glanz=0.5),
              kugel(0.12, S, (0, 0.42, -0.14), (1.1, 0.8, 1.1))]
        for s in (-1, 1):
            k += [horn((s * 0.16, 0.3, 0.0), (s * 0.34, 0.34, 0.24), (s * 0.12, 0.3, 0.56), 0.055, ED, glanz=0.8), kristall(0.07, 0.3, E, (s * 0.27, 0.42, -0.18), (0.3, 0, -s * 0.5))]
        t.kopfGlut.append(kristall(0.12, 1.05, '#b8f2ff', (0, 0.3, 0.55), (math.pi / 2, 0, 0), glanz=0))
    else:
        # Eiskanone
        k += [walze(0.3, 0.26, 0.1, '#5e7294', (0, 0.05, 0), glanz=0.5), walze(0.32, 0.36, 0.62, '#5e7294', (0, 0.36, -0.22), dreh=(math.pi / 2, 0, 0), fase=0.08, glanz=0.6),
              ring(0.34, 0.05, GOLD, (0, 0.36, -0.4), dreh=(math.pi / 2, 0, 0), glanz=1.0)]
        rohr(k, 0.17, 0.94, '#dcecf8', (0, 0.35, 0.52))
        for z in (0.3, 0.6, 0.9):
            k.append(ring(0.28, 0.05, ED, (0, 0.35, z), dreh=(math.pi / 2, 0, 0), glanz=0.9))
        for s in (-1, 1):
            k.append(kristall(0.09, 0.4, E, (s * 0.38, 0.55, -0.24), (-0.3, 0, -s * 0.6)))
        t.kopfGlut += [walze(0.12, 0.12, 0.05, '#c8f6ff', (0, 0.35, 1.02), dreh=(math.pi / 2, 0, 0), fase=0), kugel(0.12, '#7fe4ff', (0, 0.72, -0.2))]
    t.meta = dict(kopfY=1.5, muendung=1.85, dreht=True)


# ---------- Blitz ----------
def blitz(t, st, zw):
    b, k = t.basis, t.kopf
    KU = '#d08040'
    sockel(t, 0.64)

    def spule(x, z, h, r):
        b.append(walze(r * 0.66, r * 0.56, h, EISEN, (x, 0.35 + h / 2, z), n=14, glanz=0.6))
        n = int(h * 8)
        for i in range(n):
            b.append(ring(r * (0.96 - i * 0.022), 0.04, KU if i % 4 else '#e8a060', (x, 0.46 + i * (h - 0.14) / max(1, n - 1), z), n=22, m=7, glanz=1.0))
        b.extend([walze(r * 0.95, r * 0.95, 0.07, STAHL, (x, 0.4, z), glanz=0.9), walze(r * 0.6, r * 0.45, 0.09, STAHL, (x, 0.37 + h, z), glanz=0.9)])
    if st < 2:
        # Totempfahl
        n = 4 if st else 3
        for i in range(n):
            y = 0.6 + i * 0.44
            c = ('#96643c', '#3e7088', '#a0443a', '#7e6a34')[i]
            dr = i * 0.4
            b.append(walze(0.29, 0.27, 0.41, c, (0, y, 0), n=10, dreh=(0, dr, 0), fase=0.04))
            b.append(walze(0.31, 0.31, 0.05, HOLZD, (0, y + 0.22, 0), n=14))
            b.append(quader(0.1, 0.16, 0.13, '#efe3b8', (0, y - 0.04, 0.3), (0.2, 0, 0), fase=0.035))
            b.append(quader(0.32, 0.055, 0.09, misch(c, '#000000', 0.35), (0, y + 0.13, 0.27), fase=0.02))
            b.append(quader(0.17, 0.04, 0.05, '#2a1a10', (0, y - 0.14, 0.27), fase=0.012))
            for s in (-1, 1):
                b.append(kugel(0.055, '#2a1a10', (s * 0.11, y + 0.06, 0.255), (1.2, 1, 0.5)))
                t.glut.append(kugel(0.032, '#ffe93f', (s * 0.11, y + 0.06, 0.29), (1.2, 0.9, 0.6)))
                b.append(horn((s * 0.26, y, 0), (s * 0.4, y - 0.02, 0.02), (s * 0.42, y + 0.14, 0.02), 0.045, misch(c, '#ffffff', 0.25)))
        y = 0.55 + (n - 1) * 0.44
        for s in (-1, 1):  # Schwingen
            for i in range(3):
                b.append(flach([(0, 0.05), (s * (0.5 - i * 0.08), 0.12 - i * 0.02), (s * (0.56 - i * 0.1), 0.02), (0, -0.05)], 0.04, ('#3e7088', '#e0c050', '#a0443a')[i], (s * 0.24, y + 0.04 - i * 0.09, -0.02 * i), (0, 0, s * (0.12 - i * 0.08))))
        k += [walze(0.035, 0.05, 0.5, KU, (0, 0.2, 0), glanz=1.0), ring(0.17, 0.022, KU, (0, 0.5, 0), dreh=(math.pi / 2, 0, 0), glanz=1.0), ring(0.11, 0.016, KU, (0, 0.14, 0), glanz=1.0)]
        t.kopfGlut.append(kugel(0.11 + st * 0.04, '#fff27a', (0, 0.5, 0)))
        t.meta = dict(kopfY=0.36 + n * 0.44, muendung=0.86 + n * 0.44)
        return
    if zw == 'tesla':
        if st == 2:
            spule(0, 0, 1.4, 0.4)
            for i in range(3):
                a = i / 3 * TAU
                b += [schlauch([polar(0.62, a, 0.3), polar(0.56, a, 0.9)], 0.045, '#efe3c8', n=8), ring(0.085, 0.02, KU, polar(0.56, a, 0.9), glanz=1.0)]
                t.glut.append(kugel(0.065, '#d8f0ff', polar(0.56, a, 0.99)))
            k += [ring(0.36, 0.11, '#b4bcd0', (0, 0.1, 0), m=12, glanz=1.0)]
            t.kopfGlut.append(kugel(0.21, '#d8f0ff', (0, 0.3, 0)))
            t.meta = dict(kopfY=1.75, muendung=2.1)
            return
        mauer(b, 0.86, 0.8, 0.36, 0.6, 1, 14, EISEN)
        nieten(b, 0.86, 0.48, 14)
        spule(0, 0, 1.95, 0.44)
        for a in (0.5, 2.6, 4.7):
            x, z = math.cos(a) * 0.62, math.sin(a) * 0.62
            spule(x, z, 0.85, 0.2)
            t.glut.append(kugel(0.12, '#d8f0ff', (x, 1.32, z)))
            b.append(schlauch([(x, 0.62, z), (x * 0.4, 0.5, z * 0.4)], 0.04, '#2a2a34'))
        k += [ring(0.5, 0.125, '#d4dcea', (0, 0.05, 0), n=36, m=12, glanz=1.0), ring(0.32, 0.08, GOLD, (0, 0.28, 0), m=10, glanz=1.0)]
        for i in range(6):
            a = i / 6 * TAU
            k.append(horn(polar(0.5, a, 0.1), polar(0.7, a, 0.24), polar(0.66, a, 0.46), 0.035, KU, glanz=1.0))
        t.kopfGlut.append(kugel(0.27, '#eef8ff', (0, 0.44, 0), stufe=3))
        t.meta = dict(kopfY=2.35, muendung=2.8)
        return
    if st == 2:
        # Donnerglocke
        for s in (-1, 1):
            b += [schlauch([(s * 0.62, 0.3, 0), (s * 0.58, 2.16, 0)], [0.1, 0.075], HOLZ), schlauch([(s * 0.86, 0.3, 0), (s * 0.6, 1.1, 0)], 0.045, HOLZD),
                  walze(0.14, 0.13, 0.12, STEIND, (s * 0.62, 0.38, 0), n=8), horn((s * 0.7, 2.18, 0), (s * 0.95, 2.24, 0), (s * 0.98, 2.46, 0), 0.07, HOLZD),
                  kegel(0.12, 0.28, GOLD, (s * 0.58, 2.4, 0), n=10, glanz=1.0), ring(0.09, 0.022, EISEN, (s * 0.59, 1.92, 0), glanz=0.7)]
        b.append(quader(1.56, 0.19, 0.27, HOLZD, (0, 2.16, 0), fase=0.05))
        dach(b, 0.3, 2.26, 0.32, '#a0443a', lagen=3)
        k += [dreh_profil([(0.46, -0.84), (0.4, -0.76), (0.31, -0.6), (0.27, -0.34), (0.21, -0.2), (0.08, -0.14)], 24, GOLD, weich=55, glanz=1.0),
              ring(0.45, 0.04, '#b88428', (0, -0.82, 0), glanz=1.0), ring(0.3, 0.02, '#b88428', (0, -0.55, 0), glanz=1.0), walze(0.04, 0.04, 0.2, EISEN, (0, -0.07, 0), glanz=0.7)]
        t.kopfGlut += [kugel(0.09, '#fff27a', (0, -0.92, 0)), ring(0.29, 0.012, '#ffe93f', (0, -0.42, 0))]
        t.meta = dict(kopfY=2.08, muendung=1.3, laeutet=True)
        return
    # Himmelsobelisk
    mauer(b, 0.7, 0.52, 0.36, 0.72, 2, 8, STEIND)
    b.append(dreh_profil([(0.42, 0.7), (0.3, 1.2), (0.2, 2.55)], 4, '#2a2e44', weich=15, fase=0.025, glanz=0.5).um((0, 0, 0), (0, TAU / 8, 0)))
    b.append(kegel(0.2, 0.34, GOLD, (0, 2.71, 0), n=4, dreh=(0, TAU / 8, 0), glanz=1.0, weich=15))
    for y, r in ((0.76, 0.44), (2.5, 0.22)):
        b.append(walze(r, r * 0.97, 0.07, GOLD, (0, y, 0), n=4, dreh=(0, TAU / 8, 0), glanz=1.0))
    for i in range(4):
        a = i * TAU / 4
        for j, (y, br) in enumerate(((1.05, 0.11), (1.35, 0.07), (1.65, 0.12), (1.95, 0.06), (2.22, 0.09))):
            r = 0.3 - (y - 1.2) * 0.074 + 0.004
            r *= math.cos(TAU / 8)
            t.glut.append(quader(br, 0.05, 0.02, '#ffe93f', (math.sin(a) * r, y, math.cos(a) * r), (0, a, (j % 2) * 0.6 - 0.3), fase=0.004))
        b.append(horn(polar(0.52, a + 0.785, 0.5), polar(0.82, a + 0.785, 0.9), polar(0.66, a + 0.785, 1.4), 0.075, '#3a3e58'))
        t.glut.append(kristall(0.05, 0.16, '#fff27a', polar(0.66, a + 0.785, 1.52)))
    k += [ring(0.64, 0.05, GOLD, (0, 0, 0), dreh=(0.15, 0, 0), n=40, glanz=1.0), ring(0.64, 0.02, STAHL, (0, 0.1, 0), dreh=(-0.12, 0, 0.1), n=40, glanz=1.0)]
    for i in range(4):
        a = i * 1.571
        t.kopfGlut.append(kristall(0.085, 0.24, '#fff27a', polar(0.66, a, 0), glanz=0))
    t.meta = dict(kopfY=1.9, muendung=2.6, kreist=1.6, schwebt=0.12)


# ---------- Chaos ----------
def chaos(t, st, zw):
    b, k = t.basis, t.kopf
    N, ND, G, L = '#54426e', '#332648', '#9cff4a', '#d64bff'
    sockel(t, 0.68, '#544e6a')

    def dorn(x, y, z, h, a, c=ND):
        fuss = Vector((x, y - h / 2, z))
        r = Vector((math.cos(a), 0, math.sin(a)))
        b.append(horn(fuss, fuss + r * h * 0.34 + Vector((0, h * 0.5, 0)), fuss + r * h * 0.14 + Vector((0, h, 0)), 0.085, c, glanz=0.4))

    def runen(r, y):
        for i in range(8):
            a = i / 8 * TAU
            t.glut.append(quader(0.035, 0.11, 0.02, L, polar(r, a, y), (0, math.pi / 2 - a, (i % 3 - 1) * 0.5), fase=0.004))
    if st == 0:
        # Hexenkessel
        for i in range(3):
            a = i * 2.094 + 0.5
            b.append(horn(polar(0.32, a, 0.78), polar(0.56, a, 0.62), polar(0.46, a, 0.34), 0.07, EISEN, spitze=0.04, glanz=0.6))
        b.append(dreh_profil([(0.16, 0.54), (0.44, 0.66), (0.55, 0.92), (0.5, 1.14), (0.42, 1.24), (0.49, 1.3), (0.4, 1.31), (0.37, 1.24)], 22, ND, weich=55, glanz=0.8))
        band(b, 0.54, 0.94, EISEN, 0.035)
        nieten(b, 0.57, 0.94, 10, '#8a7ab0')
        for s in (-1, 1):
            b.append(ring(0.11, 0.028, EISEN, (s * 0.55, 1.08, 0), dreh=(math.pi / 2, 0, 0), glanz=0.8))
        t.glut.append(walze(0.4, 0.4, 0.035, G, (0, 1.25, 0), n=22, fase=0))
        for x, z, r in ((0.12, 0.1, 0.09), (-0.16, -0.02, 0.065), (0.02, -0.18, 0.05)):
            t.glut.append(kugel(r, '#c8ff7a', (x, 1.28, z)))
        for i in range(6):
            a = i * 1.05
            b.append(schlauch([polar(0.06, a, 0.36), polar(0.36, a + 0.3, 0.42)], 0.04, HOLZD, n=7))
            t.glut.append(fels(0.07, ('#ff7a22', '#ffb03a')[i % 2], polar(0.16, a, 0.42), (1, 0.7, 1)))
        k += [schlauch([(0.3, 0.55, 0), (0.06, 0.04, 0)], 0.028, HOLZ), kugel(0.055, HOLZD, (0.31, 0.57, 0))]
        t.meta = dict(kopfY=1.2, muendung=1.5, kreist=1.5)
        return
    if st == 1:
        # Krummer Hexenturm
        mauer(b, 0.56, 0.34, 0.36, 1.16, 4, 8, N)
        b.append(dreh_profil([(0.34, 1.12), (0.3, 1.45), (0.42, 1.8)], 6, N, (0.03, 0, 0), weich=20, fase=0.02))
        b.append(walze(0.45, 0.48, 0.1, ND, (0.03, 1.82, 0), n=10))
        for i in range(6):
            a = i / 6 * TAU
            dorn(math.cos(a) * 0.44 + 0.03, 2.04, math.sin(a) * 0.44, 0.5, a)
        for a in (0.2, 2.4, 4.3):
            b.append(ring(0.1, 0.03, ND, (math.sin(a) * 0.4, 1.3, math.cos(a) * 0.4), dreh=(math.pi / 2, a, 0), n=12))
            t.glut.append(kugel(0.072, G, (math.sin(a) * 0.38, 1.3, math.cos(a) * 0.38), (1, 1, 0.6)))
        b += [quader(0.2, 0.34, 0.08, ND, (0, 0.55, 0.52), fase=0.06), kugel(0.05, '#e8dfc8', (0, 0.8, 0.52), (1, 1.1, 0.7))]
        runen(0.5, 0.62)
        t.kopfGlut += [kugel(0.23, G, (0, 0.2, 0)), kugel(0.09, '#d8ff9a', (0.3, 0.42, 0)), kugel(0.055, '#d8ff9a', (-0.26, 0.16, 0.14))]
        k += [ring(0.33, 0.016, '#8a7ab0', (0, 0.2, 0), dreh=(0.5, 0, 0.3), glanz=1.0), ring(0.33, 0.016, '#8a7ab0', (0, 0.2, 0), dreh=(-0.6, 0, -0.2), glanz=1.0)]
        t.meta = dict(kopfY=1.85, muendung=2.05, kreist=1.2, schwebt=0.06)
        return
    if zw == 'seuche':
        if st == 2:
            mauer(b, 0.64, 0.52, 0.36, 1.04, 3, 9, N)
            b.append(walze(0.56, 0.62, 0.12, ND, (0, 1.08, 0), n=12))
            for i in range(3):
                a = i * 2.094 + 0.4
                x, z = math.cos(a) * 0.4, math.sin(a) * 0.4
                b += [walze(0.16, 0.14, 0.1, EISEN, (x, 1.17, z), glanz=0.8), ring(0.13, 0.04, GOLD, (x, 1.74, z), glanz=1.0), walze(0.07, 0.07, 0.1, EISEN, (x, 1.8, z), glanz=0.8),
                      schlauch([(x, 1.84, z), (x * 0.6, 1.98, z * 0.6), (x * 0.2, 1.74, z * 0.2)], 0.028, '#8a7ab0', n=7, glanz=0.8)]
                t.glut.append(dreh_profil([(0.08, 1.2), (0.17, 1.34), (0.17, 1.56), (0.1, 1.72)], 14, G if i else '#c8ff5a', (x, 0, z), weich=60))
                for j in range(3):
                    a2 = j * 2.094
                    b.append(schlauch([(x + math.cos(a2) * 0.175, 1.2, z + math.sin(a2) * 0.175), (x + math.cos(a2) * 0.175, 1.72, z + math.sin(a2) * 0.175)], 0.014, ND, n=6))
            k += [dreh_profil([(0.25, -0.16), (0.17, 0.1), (0.14, 0.34), (0.2, 0.38), (0.13, 0.4)], 16, EISEN, weich=40, glanz=0.8), ring(0.18, 0.04, GOLD, (0, 0.36, 0), glanz=1.0)]
            t.kopfGlut.append(walze(0.13, 0.13, 0.04, G, (0, 0.38, 0), fase=0))
            t.meta = dict(kopfY=1.7, muendung=2.1)
            return
        # Portal
        for i in range(7):
            a = i / 7 * TAU
            dorn(math.cos(a) * 0.62, 0.82, math.sin(a) * 0.62, 0.98, a)
        mauer(b, 0.52, 0.34, 0.36, 0.86, 2, 7, ND)
        runen(0.45, 0.62)
        k += [ring(0.72, 0.14, N, (0, 0, 0), dreh=(math.pi / 2, 0, 0), n=40, m=8, glanz=0.4, weich=25), ring(0.74, 0.04, '#9a5cff', (0, 0, 0.13), dreh=(math.pi / 2, 0, 0), n=40, glanz=1.0),
              ring(0.6, 0.035, GOLD, (0, 0, 0.1), dreh=(math.pi / 2, 0, 0), n=40, glanz=1.0)]
        for i in range(10):
            a = i / 10 * TAU
            k.append(horn((math.cos(a) * 0.82, math.sin(a) * 0.82, 0), (math.cos(a) * 1.04, math.sin(a) * 1.04, 0.02), (math.cos(a + 0.28) * 1.08, math.sin(a + 0.28) * 1.08, 0.05), 0.07, ND, glanz=0.5))
            t.kopfGlut.append(kugel(0.03, '#e8b0ff', (math.cos(a + 0.31) * 0.73, math.sin(a + 0.31) * 0.73, 0.14), stufe=1))
        t.kopfGlut.append(walze(0.6, 0.6, 0.02, '#4a1a9a', (0, 0, -0.02), n=32, dreh=(math.pi / 2, 0, 0), fase=0))
        for arm in range(3):
            pkt = []
            for j in range(7):
                a, r = arm * 2.094 + j * 0.55, 0.06 + j * 0.085
                pkt.append((math.cos(a) * r, math.sin(a) * r, 0.02))
            t.kopfGlut.append(schlauch(pkt, [0.055 - j * 0.007 for j in range(7)], '#a24cff', n=6))
        t.kopfGlut.append(kugel(0.13, '#e8c0ff', (0, 0, 0.0), (1, 1, 0.4)))
        t.meta = dict(kopfY=1.85, muendung=1.85, dreht=True, schwebt=0.1)
        return
    if st == 2:
        # Totenaltar
        mauer(b, 0.66, 0.58, 0.36, 0.78, 2, 10, N)
        b += [quader(1.1, 0.14, 0.82, ND, (0, 0.88, 0), fase=0.04), quader(0.5, 0.05, 0.9, '#7a2a4a', (0, 0.97, 0))]
        for x in (-0.44, 0.44):
            for z in (-0.24, 0.24):
                h = 0.16 + zufall.random() * 0.14
                b += [walze(0.055, 0.05, h, '#efe3c8', (x, 0.95 + h / 2, z)), kugel(0.06, '#efe3c8', (x, 0.96, z), (1.2, 0.4, 1.2))]
                t.glut.append(kristall(0.032, 0.14, '#ff9cf0', (x, 1.03 + h, z), glanz=0))
        for a in (0.9, 2.25, 4.0, 5.4):
            dorn(math.cos(a) * 0.72, 0.9, math.sin(a) * 0.72, 1.1, a)
        k += [kugel(0.25, '#ece4cc', (0, 0.12, 0), (1, 1, 1.1)), quader(0.26, 0.13, 0.2, '#dcd0b4', (0, -0.1, 0.09), fase=0.05), kugel(0.035, '#14081e', (0, 0.03, 0.27), (0.8, 1.2, 0.5))]
        for s in (-1, 1):
            k += [kugel(0.078, '#14081e', (s * 0.095, 0.12, 0.215), (1, 1, 0.5)), horn((s * 0.18, 0.26, 0), (s * 0.44, 0.4, -0.04), (s * 0.4, 0.66, 0.02), 0.065, ND, glanz=0.6)]
            t.kopfGlut.append(kugel(0.042, '#e05cff', (s * 0.095, 0.12, 0.248), (1, 1, 0.5)))
        for i in range(5):
            k.append(quader(0.034, 0.06, 0.03, '#f4eede', (-0.085 + i * 0.042, -0.055, 0.19), fase=0.008))
        t.meta = dict(kopfY=1.45, muendung=1.6, dreht=True, schwebt=0.08)
        return
    # Auge des Abgrunds
    mauer(b, 0.6, 0.4, 0.36, 0.86, 2, 8, ND)
    b.append(dreh_profil([(0.42, 0.82), (0.22, 1.2), (0.14, 1.62)], 7, ND, weich=25, fase=0.02))
    runen(0.52, 0.62)
    for a in (0.6, 2.2, 3.8, 5.4):
        fuss = Vector(polar(0.4, a, 0.8))
        b.append(horn(fuss, Vector(polar(0.86, a, 1.5)), Vector(polar(0.5, a + 0.2, 2.2)), 0.11, N, glanz=0.4))
        t.glut.append(kristall(0.045, 0.14, L, polar(0.5, a + 0.2, 2.24)))
    k += [kugel(0.44, '#f2eaf8', (0, 0, 0), stufe=3, glanz=0.9), ring(0.47, 0.075, N, (0, 0, -0.03), dreh=(math.pi / 2, 0, 0), n=36, glanz=0.4),
          ring(0.245, 0.03, '#4a1a6a', (0, 0, 0.37), dreh=(math.pi / 2, 0, 0), glanz=0.6)]
    for i in range(7):  # Äderchen
        a = i / 7 * TAU
        k.append(schlauch([(math.cos(a) * 0.4, math.sin(a) * 0.4, 0.2), (math.cos(a + 0.2) * 0.3, math.sin(a + 0.2) * 0.3, 0.335)], 0.009, '#c8507a', n=5))
    t.kopfGlut.append(walze(0.22, 0.22, 0.03, '#d64bff', (0, 0, 0.385), n=24, dreh=(math.pi / 2, 0, 0), fase=0))
    k += [kugel(0.1, '#16042a', (0, 0, 0.4), (0.45, 1.5, 0.4)), kugel(0.028, '#ffffff', (0.06, 0.08, 0.45), stufe=1, glanz=1.0)]
    t.meta = dict(kopfY=2.35, muendung=2.35, dreht=True, schwebt=0.14)


BAUTEN = dict(bogen=bogen, feuer=feuer, frost=frost, blitz=blitz, chaos=chaos)
ZWEIGE = dict(bogen=('belagerung', 'dornen'), feuer=('bombe', 'sonne'), frost=('gletscher', 'lanze'), blitz=('tesla', 'donner'), chaos=('seuche', 'fluch'))


# ---------- Schmuck ab dem dritten Ausbau und für Meister ----------
class Schmuck:
    def __init__(self):
        self.basis, self.glut, self.krone = [], [], []

    def netze(self):
        aus = {}
        for name in ('basis', 'glut', 'krone'):
            n = Netz()
            for o in getattr(self, name):
                hart(n, o)
            aus[name] = n
        return aus


def pfosten(licht):
    """Vier Runensteine an den Ecken (ab Stufe 3)."""
    s = Schmuck()
    for i in range(4):
        a = i * 1.571 + 0.785
        x, _, z = polar(0.84, a)
        s.basis += [walze(0.13, 0.11, 0.08, STEIND, (x, 0.04, z), n=8), walze(0.095, 0.065, 0.38, STEIN, (x, 0.27, z), n=6), walze(0.09, 0.09, 0.05, GOLD, (x, 0.47, z), n=6, glanz=1.0)]
        s.glut.append(kristall(0.058, 0.2, licht, (x, 0.6, z), glanz=0))
    return s


def meister(licht):
    """Goldreife, Banner und ein kreisender Kristallkranz."""
    s = Schmuck()
    s.basis += [ring(0.93, 0.055, GOLD, (0, 0.09, 0), n=48, glanz=1.0), ring(0.74, 0.03, GOLD, (0, 0.36, 0), n=40, glanz=1.0)]
    for i in range(4):
        a = i * 1.571
        x, _, z = polar(0.95, a)
        s.basis += [walze(0.09, 0.07, 0.12, GOLD, (x, 0.08, z), glanz=1.0), schlauch([(x, 0.1, z), (x, 1.36, z)], 0.022, GOLD, n=7, glanz=1.0), kugel(0.04, GOLD, (x, 1.4, z), glanz=1.0),
                    quader(0.03, 0.03, 0.28, GOLD, (x, 1.29, z), (0, math.pi / 2 - a + math.pi / 2, 0), glanz=1.0),
                    flach([(-0.12, 0), (0.12, 0), (0.12, -0.46), (0.06, -0.4), (0, -0.52), (-0.06, -0.4), (-0.12, -0.46)], 0.016, licht, (x, 1.28, z), (0, math.pi / 2 - a, 0))]
        s.glut.append(kristall(0.04, 0.13, licht, (x * 1.01, 1.1, z * 1.01), glanz=0))
    for i in range(5):
        a = i / 5 * TAU
        x, _, z = polar(0.98, a)
        s.krone += [kristall(0.095, 0.36, licht, (x, math.sin(a * 2) * 0.1, z), glanz=0), ring(0.085, 0.008, licht, (x, math.sin(a * 2) * 0.1, z), n=14, m=5)]
    s.krone.append(ring(0.98, 0.01, licht, (0, 0, 0), n=56, m=6))
    return s
