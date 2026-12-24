"""Gegner und Helden. Jede Figur: r (Rumpf), b (ein Bein, im Spiel zweimal gesetzt), a (Waffenarm), g (leuchtet).

Die Ankerpunkte (beinX, beinY, arm, gross) nutzt das Spiel zum Bewegen. Bein- und Armteile sind um ihr Gelenk gebaut.
"""
import math

from formen import *

HOLZ, HOLZD, EISEN, STAHL, GOLD, LEDER = '#8a5c38', '#57371f', '#565d70', '#c8d0e0', '#eab540', '#6b4128'
KNOCHEN = '#f2e8cc'


class Figur:
    def __init__(self, **meta):
        self.meta = dict(beinX=0.11, beinY=0.36, arm=[0.27, 0.76, 0.02], gross=1)
        self.meta.update(meta)
        self.weichR, self.weichB, self.weichA = [], [], []  # verschmolzene Körper
        self.hartR, self.hartB, self.hartA = [], [], []  # Einzelteile darauf
        self.g = []  # Leuchtendes am Rumpf
        self.ga = []  # Leuchtendes am Waffenarm, angegeben in Figur-Koordinaten
        self.voxel, self.ziel = 0.022, (1500, 350, 450)

    def netze(self):
        aus = {}
        for name, w, h, ziel in (('r', self.weichR, self.hartR, self.ziel[0]), ('b', self.weichB, self.hartB, self.ziel[1]), ('a', self.weichA, self.hartA, self.ziel[2])):
            n = Netz()
            if w:
                weich(n, w, voxel=self.voxel, ziel=ziel)
            for o in h:
                hart(n, o)
            aus[name] = n
        for name, l in (('g', self.g), ('ag', self.ga)):
            n = Netz()
            for o in l:
                if name == 'ag':
                    o.um(tuple(-x for x in self.meta['arm']))
                hart(n, o)
            aus[name] = n
        return aus


# ---------- Bausteine ----------
def gesicht(f, y, z, x=0.085, r=0.042, iris='#ffd23a', leucht=True, braue='#2a1c14', boese=0.35, kopfz=0.0):
    """Augen mit Höhle, Lidern und Brauen."""
    for s in (-1, 1):
        f.hartR.append(kugel(r * 1.25, '#1c1210', (s * x, y, z - r * 0.5), (1.1, 0.9, 0.7), stufe=2))
        if leucht:
            f.g.append(kugel(r * 0.72, iris, (s * x, y, z + r * 0.18), (1.15, 0.8, 0.6)))
            f.hartR.append(kugel(r * 0.26, '#140a08', (s * x * 0.94, y, z + r * 0.62), stufe=1))
        else:
            f.hartR.append(kugel(r, '#f6f2ea', (s * x, y, z), (1.05, 0.95, 0.7), glanz=0.6))
            f.hartR.append(kugel(r * 0.56, iris, (s * x * 0.95, y - 0.003, z + r * 0.55), (1, 1, 0.6), glanz=0.9))
            f.hartR.append(kugel(r * 0.27, '#0c0a12', (s * x * 0.95, y - 0.003, z + r * 0.86), stufe=1))
            f.g.append(kugel(r * 0.13, '#ffffff', (s * x * 0.95 + r * 0.2, y + r * 0.22, z + r * 0.98), stufe=1))
        f.hartR.append(schlauch([(s * (x - r * 1.1), y + r * (1.35 - boese), z + r * 0.35), (s * (x + r * 1.15), y + r * (1.35 + boese), z - r * 0.1)], r * 0.33, braue, n=7))


def maul(f, y, z, b=0.09, hauer=True, zaehne=0, lippe='#4a1c1c'):
    f.hartR.append(schlauch([(-b, y + 0.012, z - 0.03), (0, y - 0.012, z + 0.004), (b, y + 0.012, z - 0.03)], 0.019, lippe, n=8))
    if hauer:
        for s in (-1, 1):
            f.hartR.append(horn((s * b * 0.72, y - 0.012, z - 0.01), (s * b * 0.86, y + 0.01, z + 0.05), (s * b * 0.9, y + 0.085, z + 0.026), 0.022, KNOCHEN))
    for i in range(zaehne):
        x = (i - (zaehne - 1) / 2) * b * 1.4 / max(1, zaehne)
        f.hartR.append(kegel(0.012, 0.036, KNOCHEN, (x, y - 0.004, z + 0.008), n=6, dreh=(math.pi, 0, 0)))


def spitzohren(f, haut, innen, x, y, l=0.22, hoch=0.08):
    for s in (-1, 1):
        f.weichR.append(horn((s * x, y - 0.01, 0), (s * (x + l * 0.55), y + 0.005, -0.015), (s * (x + l), y + hoch, -0.04), 0.062, haut, spitze=0.008))
        f.hartR.append(horn((s * (x + 0.02), y - 0.008, 0.033), (s * (x + l * 0.5), y + 0.012, 0.018), (s * (x + l * 0.8), y + hoch * 0.75, -0.012), 0.027, innen, spitze=0.004))


def hand(liste, ort, r, haut, s=1):
    x, y, z = ort
    liste.append(kugel(r, haut, ort, (1, 0.95, 1.05)))
    for i in range(3):
        liste.append(schlauch([(x + (i - 1) * r * 0.55, y - r * 0.4, z + r * 0.35), (x + (i - 1) * r * 0.55, y - r * 0.55, z + r * 0.95)], r * 0.3, haut, n=7))
    liste.append(schlauch([(x - s * r * 0.75, y + r * 0.1, z + r * 0.2), (x - s * r * 0.5, y - r * 0.15, z + r * 1.0)], r * 0.32, haut, n=7))


def koerper(f, haut, kleid, hose, breit=1.0, kopf=1.0, schuh=HOLZD, gurt=LEDER, schnalle=GOLD, hy=0.95, nacktarm=True):
    """Gedrungener Held oder Unhold: dicker Kopf, große Hände und Füße."""
    k, B = f.weichR, breit
    # Rumpf: Becken, Bauch, Brust, Schultern, Hals
    k += [kugel(0.17 * B, hose, (0, 0.43, 0), (1.05, 0.8, 0.85)),
          schlauch([(0, 0.48, 0), (0, 0.6, 0.012), (0, 0.72, 0)], [0.17 * B, 0.185 * B, 0.205 * B], kleid, n=14),
          kugel(0.13 * B, kleid, (0.14 * B, 0.74, -0.005), (1.05, 0.85, 0.95)),
          kugel(0.13 * B, kleid, (-0.14 * B, 0.74, -0.005), (1.05, 0.85, 0.95)),
          schlauch([(0, 0.75, 0), (0, hy - 0.1, 0.015)], 0.085 * B, haut, n=10),
          # Kopf mit Kinn und Wangen
          kugel(0.19 * kopf, haut, (0, hy + 0.035, 0.015), (1.04, 0.98, 1), stufe=3),
          kugel(0.12 * kopf, haut, (0, hy - 0.065, 0.075), (1.25, 0.82, 1))]
    # linker Arm hängt am Rumpf
    k += [schlauch([(-0.235 * B, 0.755, 0), (-0.3 * B, 0.62, 0.0), (-0.315 * B, 0.49, 0.05)], [0.082 * B, 0.064 * B, 0.056 * B], kleid if not nacktarm else haut, n=10)]
    hand(k, (-0.318 * B, 0.445, 0.07), 0.066 * B, haut, -1)
    f.hartR.append(walze(0.072 * B, 0.07 * B, 0.08, gurt, (-0.31 * B, 0.52, 0.04), dreh=(-0.3, 0, -0.08), n=12))
    # Gürtel, Schnalle, Schurz
    f.hartR += [dreh_profil([(0.18 * B, 0.44), (0.19 * B, 0.455), (0.19 * B, 0.505), (0.179 * B, 0.52)], 22, gurt),
                quader(0.095, 0.085, 0.04, schnalle, (0, 0.478, 0.185 * B), glanz=0.9, fase=0.015),
                quader(0.05, 0.042, 0.02, gurt, (0, 0.478, 0.205 * B), fase=0.006),
                tuch(0.2 * B, 0.17, hose, (0, 0.44, 0.19 * B), (0, math.pi, 0), bauch=-0.03, falten=2, zacken=0.04),
                schlauch([(0.19 * B, 0.77, 0.1), (0.02, 0.63, 0.2 * B), (-0.17 * B, 0.51, 0.13)], 0.022, gurt, n=8)]
    # Bein: Hose, Stiefel mit Stulpe
    f.weichB += [schlauch([(0, 0.04, 0), (0, -0.1, 0.01), (0, -0.2, 0)], [0.092 * B, 0.075 * B, 0.066 * B], hose, n=10),
                 schlauch([(0, -0.19, 0.0), (0, -0.29, 0.005)], 0.074 * B, schuh, n=10),
                 kugel(0.082 * B, schuh, (0, -0.296, 0.06), (1.05, 0.72, 1.45))]
    f.hartB += [dreh_profil([(0.08 * B, -0.205), (0.092 * B, -0.19), (0.092 * B, -0.165), (0.078 * B, -0.155)], 16, gurt),
                quader(0.14 * B, 0.03, 0.25, '#2a1a10', (0, -0.345, 0.055), fase=0.012)]
    # Waffenarm (um die Schulter gebaut)
    f.weichA += [schlauch([(0.0, 0.0, 0.0), (0.03 * B, -0.15, 0.0), (0.035 * B, -0.27, 0.07)], [0.085 * B, 0.066 * B, 0.058 * B], kleid if not nacktarm else haut, n=10)]
    hand(f.weichA, (0.04 * B, -0.315, 0.1), 0.07 * B, haut, 1)
    f.hartA += [walze(0.076 * B, 0.07 * B, 0.095, gurt, (0.033 * B, -0.22, 0.045), dreh=(-0.55, 0, 0.05), n=12),
                ring(0.072 * B, 0.011, schnalle, (0.033 * B, -0.185, 0.025), dreh=(-0.55, 0, 0), glanz=0.8)]
    f.meta.update(beinX=0.11 * B, beinY=0.36, arm=[0.27 * B, 0.76, 0.02])


def klinge(c, l, b, ort, dreh, glanz=1.0, spitz=0.16):
    return flach([(-b / 2, 0), (b / 2, 0), (b / 2, l - spitz), (0, l), (-b / 2, l - spitz)], 0.03, c, ort, dreh, glanz=glanz, fase=0.01)


def stachel(ort, richtung, r, l, c, glanz=0.0):
    a = Vector(ort)
    d = Vector(richtung).normalized()
    return horn(a, a + d * l * 0.5, a + d * l, r, c, n=7, glanz=glanz)


# ---------- Gegner ----------
def goblin():
    f = Figur(gross=0.9)
    haut, innen = '#8ec43f', '#c98a5a'
    koerper(f, haut, '#8a6038', '#5e4a2a', breit=0.82, kopf=1.3, hy=0.97)
    spitzohren(f, haut, innen, 0.21, 0.99, 0.27, 0.11)
    f.weichR.append(horn((0, 0.97, 0.23), (0, 0.94, 0.34), (0, 0.885, 0.355), 0.05, '#77ab30', spitze=0.018))
    gesicht(f, 1.025, 0.235, x=0.095, r=0.05, iris='#ffe84a', braue='#4a6a1c', boese=0.5)
    maul(f, 0.865, 0.222, b=0.085, hauer=False, zaehne=4)
    for i in range(3):
        f.hartR.append(stachel(((i - 1) * 0.045, 1.25, -0.02), ((i - 1) * 0.4, 1, -0.5), 0.024, 0.12, '#3a2a1c'))
    f.hartR.append(tuch(0.24, 0.28, '#6a3a24', (0, 0.76, -0.16), bauch=0.05, zacken=0.07))
    f.hartR.append(ring(0.028, 0.008, GOLD, (0.36, 1.0, -0.03), dreh=(math.pi / 2, 0, 0), glanz=0.9))
    f.hartA += [klinge(STAHL, 0.34, 0.085, (0.035, -0.3, 0.14), (1.3, 0, 0)), quader(0.14, 0.035, 0.045, EISEN, (0.035, -0.3, 0.14), (1.3, 0, 0)),
                walze(0.022, 0.022, 0.09, HOLZD, (0.035, -0.315, 0.09), dreh=(1.3, 0, 0))]
    return f


def ork_grund(f, haut, kleid, hose, breit, kopf=1.02):
    koerper(f, haut, kleid, hose, breit=breit, kopf=kopf)
    spitzohren(f, haut, '#a86a4a', 0.18, 0.99, 0.11, 0.05)
    f.weichR += [kugel(0.05, haut, (0, 0.965, 0.21), (1.5, 0.95, 0.9)), kugel(0.1, haut, (0, 0.87, 0.11), (1.6, 0.85, 1))]
    gesicht(f, 1.02, 0.18, x=0.078, r=0.036, iris='#ff6a3a', braue='#1e2a14', boese=0.55)
    maul(f, 0.875, 0.2, b=0.095)


def ork():
    f = Figur(gross=1.08)
    ork_grund(f, '#649a48', '#7a4e34', '#463424', 1.25)
    f.hartR += [kugel(0.13, EISEN, (0.29, 0.83, 0), (1.15, 0.8, 1.1), glanz=0.7), ring(0.1, 0.016, '#2e2620', (0.29, 0.8, 0), dreh=(0, 0, -0.3))]
    f.hartR += [stachel((0.33, 0.89, 0), (0.5, 1, 0), 0.035, 0.14, KNOCHEN)]
    for i, (y, l) in enumerate(((1.2, 0.16), (1.17, 0.19), (1.11, 0.17))):
        f.hartR.append(stachel((0, y, -0.02 - i * 0.07), (0, 1, -0.3 - i * 0.6), 0.045, l, '#2e2620'))
    f.hartR.append(tuch(0.3, 0.33, '#5a2a22', (0, 0.73, -0.2), bauch=0.06, zacken=0.08))
    f.hartA += [schlauch([(0.04, -0.34, -0.05), (0.04, -0.29, 0.42)], 0.028, HOLZ),
                flach([(0, -0.02), (0.12, -0.1), (0.22, 0.04), (0.2, 0.22), (0.08, 0.2), (0, 0.1)], 0.035, STAHL, (0.04, -0.27, 0.4), (0, -math.pi / 2, 0), glanz=1.0),
                ring(0.034, 0.012, EISEN, (0.04, -0.31, 0.3), dreh=(math.pi / 2, 0, 0), glanz=0.7)]
    return f


def schild():
    f = Figur(gross=1.12)
    ork_grund(f, '#649a48', '#66708a', '#3c4052', 1.32)
    f.hartR += [dreh_profil([(0.215, 1.04), (0.22, 1.09), (0.2, 1.17), (0.14, 1.23), (0.05, 1.262), (0.006, 1.27)], 20, '#98a2b8', (0, 0, 0.012), glanz=0.9),
                ring(0.215, 0.022, '#5a6278', (0, 1.055, 0.012), glanz=0.7), stachel((0, 1.26, 0.012), (0, 1, 0), 0.04, 0.16, GOLD, 0.9),
                quader(0.035, 0.15, 0.03, '#98a2b8', (0, 1.02, 0.228), glanz=0.9)]
    for s in (-1, 1):
        f.hartR.append(stachel((s * 0.2, 1.13, 0), (s, 0.5, 0), 0.04, 0.15, KNOCHEN))
    # Turmschild
    um = [(-0.3, 0.34), (0, 0.4), (0.3, 0.34), (0.3, -0.18), (0, -0.44), (-0.3, -0.18)]
    f.hartR.append(flach(um, 0.075, '#8e332c', (-0.12, 0.56, 0.37), fase=0.025))
    for i, p in enumerate(um):
        q = um[(i + 1) % len(um)]
        f.hartR.append(schlauch([(p[0] - 0.12, p[1] + 0.56, 0.405), (q[0] - 0.12, q[1] + 0.56, 0.405)], 0.028, '#b8c0d4', n=8, glanz=0.9))
        f.hartR.append(kugel(0.026, GOLD, (p[0] * 0.86 - 0.12, p[1] * 0.86 + 0.56, 0.425), glanz=1.0))
    f.hartR.append(kugel(0.11, '#b8c0d4', (-0.12, 0.56, 0.41), (1, 1, 0.55), glanz=1.0))
    f.hartR.append(stachel((-0.12, 0.56, 0.45), (0, 0, 1), 0.035, 0.12, '#b8c0d4', 0.9))
    f.hartA += [schlauch([(0.04, -0.4, -0.3), (0.04, -0.24, 0.62)], 0.026, HOLZD),
                kristall(0.065, 0.3, STAHL, (0.04, -0.215, 0.76), (1.4, 0, 0), n=4), ring(0.035, 0.014, GOLD, (0.04, -0.245, 0.58), dreh=(1.4, 0, 0), glanz=0.9)]
    return f


def elf():
    f = Figur(gross=1.08)
    haut = '#9a88c4'
    koerper(f, haut, '#3a2a58', '#271e40', breit=0.84, kopf=1.02, schuh='#1c1430', nacktarm=False, schnalle='#c8c4e0')
    spitzohren(f, haut, '#c48ab0', 0.17, 0.99, 0.22, 0.14)
    gesicht(f, 1.005, 0.19, x=0.072, r=0.034, iris='#ff8af4', braue='#d8d4ee', boese=0.5)
    maul(f, 0.885, 0.175, b=0.045, hauer=False, lippe='#5a2a5a')
    haar = '#efedfa'
    f.weichR += [kugel(0.205, haar, (0, 1.045, -0.035), (1.05, 1, 1)),
                 schlauch([(0, 1.02, -0.16), (0, 0.86, -0.22), (0.03, 0.66, -0.24)], [0.14, 0.1, 0.035], haar, n=10),
                 horn((0.1, 1.12, 0.13), (0.2, 1.05, 0.17), (0.2, 0.86, 0.12), 0.055, haar),
                 horn((-0.02, 1.16, 0.16), (-0.18, 1.12, 0.17), (-0.2, 0.94, 0.11), 0.06, haar)]
    f.hartR += [ring(0.19, 0.011, '#c8a8ff', (0, 1.11, 0.005), dreh=(0.25, 0, 0), glanz=1.0), tuch(0.3, 0.5, '#6a369e', (0, 0.78, -0.17), bauch=0.09, unten=1.6, zacken=0.1)]
    f.g.append(kristall(0.022, 0.07, '#ff8af4', (0, 1.14, 0.195)))
    for x in (-1, 1):
        f.hartR.append(horn((x * 0.14, 0.76, 0.06), (x * 0.3, 0.86, 0.02), (x * 0.34, 0.95, -0.02), 0.05, '#5a4a80'))
    f.hartA += [klinge('#e4dcff', 0.5, 0.07, (0.035, -0.3, 0.13), (1.35, 0, 0), spitz=0.2), ring(0.06, 0.016, '#c8a8ff', (0.035, -0.303, 0.14), dreh=(1.35, 0, 0), glanz=0.9),
                walze(0.02, 0.02, 0.1, '#3a2a58', (0.035, -0.315, 0.085), dreh=(1.35, 0, 0))]
    return f


def troll():
    f = Figur(gross=1.45)
    haut, bauch = '#72909e', '#96afb8'
    koerper(f, haut, haut, '#5e4830', breit=1.72, kopf=0.95, schuh=haut, hy=0.96)
    f.ziel = (2400, 500, 700)
    f.weichR += [kugel(0.34, haut, (0, 0.68, -0.05), (1.15, 0.95, 0.9)), kugel(0.23, bauch, (0, 0.57, 0.14), (1.05, 1.05, 0.85)),
                 kugel(0.18, haut, (0.27, 0.8, -0.04)), kugel(0.18, haut, (-0.27, 0.8, -0.04)),
                 kugel(0.07, haut, (0, 0.95, 0.21), (1, 1.2, 1.1))]
    spitzohren(f, haut, '#a8808a', 0.17, 0.98, 0.15, 0.0)
    gesicht(f, 1.015, 0.175, x=0.07, r=0.032, iris='#ffd23a', braue='#3a4e58', boese=0.45)
    maul(f, 0.865, 0.21, b=0.11)
    for x, y, z, r in ((-0.28, 0.93, -0.18, 0.13), (0.06, 1.0, -0.25, 0.11), (0.3, 0.9, -0.16, 0.1), (-0.08, 0.86, -0.3, 0.09)):
        f.hartR.append(fels(r, '#6a8a44', (x, y, z), (1.2, 0.7, 1)))
    for x, y in ((-0.3, 0.98), (-0.2, 1.02), (0.33, 0.95)):
        f.hartR += [walze(0.012, 0.012, 0.07, '#e8dcc0', (x, y, -0.16)), kugel(0.032, '#d8583a', (x, y + 0.045, -0.16), (1, 0.6, 1))]
    f.hartA += [schlauch([(0.06, -0.36, -0.02), (0.08, -0.33, 0.3), (0.1, -0.24, 0.62)], [0.04, 0.07, 0.14], HOLZ, n=12),
                fels(0.1, '#6a5038', (0.1, -0.24, 0.62), (1, 1, 1.2), rau=0.2)]
    for d in ((1, 0.2, 0), (-1, 0, 0.2), (0, 1, 0.2), (0.2, -0.4, 1), (0.5, 0.6, -0.4)):
        v = Vector(d).normalized()
        f.hartA.append(stachel(Vector((0.1, -0.245, 0.6)) + v * 0.11, v, 0.035, 0.12, KNOCHEN))
    return f


def schamane():
    f = Figur(gross=1.06)
    haut = '#8ec43f'
    koerper(f, haut, '#94406e', '#5e2a4c', breit=0.95, kopf=1.1)
    f.weichR.append(dreh_profil([(0.29, 0.12), (0.25, 0.25), (0.2, 0.42), (0.17, 0.55)], 18, '#94406e'))
    f.hartR.append(ring(0.29, 0.022, '#e8c23a', (0, 0.14, 0)))
    spitzohren(f, haut, '#c98a5a', 0.19, 0.99, 0.2, 0.03)
    # Schädelmaske
    f.hartR += [kugel(0.15, KNOCHEN, (0, 1.04, 0.14), (1.05, 1.15, 0.62)), quader(0.12, 0.07, 0.05, KNOCHEN, (0, 0.89, 0.19), fase=0.02)]
    for s in (-1, 1):
        f.hartR.append(kugel(0.044, '#1c1210', (s * 0.062, 1.05, 0.222), (1, 1.2, 0.5)))
        f.g.append(kugel(0.022, '#5affc0', (s * 0.062, 1.05, 0.243)))
        f.hartR.append(horn((s * 0.11, 1.14, 0.1), (s * 0.28, 1.28, 0.06), (s * 0.3, 1.46, 0.08), 0.042, '#d8ccb0'))
    for i, c in enumerate(('#e0563a', '#e8c23a', '#3aa0c8', '#e8c23a', '#e0563a')):
        w = (i - 2) * 0.33
        f.hartR.append(flach([(-0.035, 0), (0.035, 0), (0.05, 0.2), (0, 0.33), (-0.05, 0.2)], 0.012, c, (math.sin(w) * 0.13, 1.17, -0.06), (-0.3, 0, -w)))
    for i in range(9):
        w = i / 8 * math.pi - math.pi / 2
        f.hartR.append(kugel(0.028, ('#e8dcc0', '#3aa0c8')[i % 2], (math.sin(w) * 0.19, 0.79 - math.cos(w) * 0.09, 0.1 + math.cos(w) * 0.1), glanz=0.5))
    f.hartA += [schlauch([(0.04, -0.66, 0.11), (0.03, -0.32, 0.12), (0.05, 0.45, 0.12)], [0.02, 0.028, 0.034], HOLZ),
                horn((0.05, 0.45, 0.12), (-0.09, 0.56, 0.12), (-0.02, 0.68, 0.12), 0.028, HOLZ), horn((0.05, 0.45, 0.12), (0.18, 0.55, 0.12), (0.11, 0.69, 0.12), 0.028, HOLZ),
                kugel(0.07, KNOCHEN, (0.045, 0.45, 0.13), (1, 0.9, 0.9))]
    f.meta['stab'] = True
    f.ga.append(kristall(0.07, 0.19, '#5affc0', (0.27 + 0.045, 0.76 + 0.63, 0.14)))
    return f


def haeuptling():
    f = Figur(gross=1.65)
    ork_grund(f, '#547f3c', '#8a352f', '#3e2c20', 1.6)
    f.ziel = (2800, 500, 800)
    f.hartR += [tuch(0.5, 0.66, '#a8302a', (0, 0.84, -0.27), bauch=0.12, unten=1.35, zacken=0.11),
                dreh_profil([(0.185, 1.13), (0.2, 1.15), (0.2, 1.2), (0.185, 1.21)], 22, GOLD, glanz=1.0)]
    for i in range(7):
        w = i / 7 * math.tau
        f.hartR.append(stachel((math.sin(w) * 0.19, 1.2, math.cos(w) * 0.19), (math.sin(w) * 0.35, 1, math.cos(w) * 0.35), 0.035, 0.15, GOLD, 1.0))
    f.g.append(kristall(0.026, 0.08, '#ff5a3a', (0, 1.19, 0.205)))
    for s in (-1, 1):
        f.hartR += [kugel(0.17, EISEN, (s * 0.38, 0.84, 0), (1.15, 0.85, 1.1), glanz=0.8), ring(0.15, 0.022, GOLD, (s * 0.38, 0.79, 0), dreh=(0, 0, -s * 0.3), glanz=0.9),
                    stachel((s * 0.43, 0.93, 0), (s * 0.5, 1, 0), 0.05, 0.22, KNOCHEN), stachel((s * 0.5, 0.86, 0.02), (s, 0.4, 0.1), 0.035, 0.14, KNOCHEN),
                    kugel(0.055, KNOCHEN, (s * 0.14, 0.76, 0.27), (1, 1.1, 0.8))]
    for i in range(7):
        w = i / 6 * 2 - 1
        f.hartR.append(stachel((w * 0.2, 0.75 - (1 - w * w) * 0.07, 0.24 + (1 - w * w) * 0.04), (w * 0.2, -1, 0.4), 0.02, 0.08, KNOCHEN))
    f.hartA += [schlauch([(0.05, -0.4, -0.18), (0.05, -0.26, 0.72)], 0.038, HOLZD)]
    for s in (-1, 1):
        f.hartA.append(flach([(0, -0.07), (s * 0.19, -0.2), (s * 0.27, 0), (s * 0.19, 0.2), (0, 0.07)], 0.04, '#d4dcec', (0.05, -0.27, 0.66), (math.pi / 2 - 0.15, 0, 0), glanz=1.0))
    f.hartA += [stachel((0.05, -0.26, 0.72), (0, 0.15, 1), 0.045, 0.18, STAHL, 1.0), ring(0.045, 0.018, GOLD, (0.05, -0.28, 0.55), dreh=(1.42, 0, 0), glanz=0.9)]
    return f


def golem_grund(f, S, D, riss, moos=None):
    """Körper aus Felsbrocken."""
    f.meta.update(beinX=0.2, beinY=0.36, arm=[0.54, 0.85, 0.04])
    f.hartR += [fels(0.34, S, (0, 0.76, 0), (1.3, 1.0, 0.95), rau=0.16, stufe=3), fels(0.2, D, (0, 0.46, 0), (1.2, 0.9, 1)),
                fels(0.19, S, (0, 1.16, 0.09), (1.1, 0.95, 1), rau=0.14), fels(0.21, D, (0.4, 0.98, -0.03)), fels(0.21, D, (-0.4, 0.98, -0.03)),
                fels(0.16, S, (-0.53, 0.66, 0.05), (0.9, 1.2, 0.9)), fels(0.22, D, (-0.57, 0.33, 0.09), (1, 1.1, 1), rau=0.2), fels(0.14, S, (0.13, 1.0, -0.22)), fels(0.12, D, (-0.18, 0.93, -0.24))]
    for i in range(3):
        f.hartR.append(fels(0.055, D, (-0.66 + i * 0.09, 0.15, 0.17)))
    f.hartB += [fels(0.14, D, (0, -0.06, 0), (1, 1.25, 1)), fels(0.15, S, (0, -0.25, 0.04), (1.15, 0.8, 1.3), rau=0.18)]
    f.hartA += [fels(0.16, S, (0, -0.18, 0.02), (0.95, 1.2, 0.95)), fels(0.23, D, (0.02, -0.5, 0.06), (1, 1.15, 1), rau=0.2, stufe=3)]
    for i in range(3):
        f.hartA.append(fels(0.06, S, (-0.09 + i * 0.09, -0.7, 0.14)))
    for s in (-1, 1):
        f.g.append(kugel(0.042, riss, (s * 0.075, 1.19, 0.265), (1.3, 0.7, 0.6)))
        f.hartR.append(quader(0.13, 0.05, 0.08, D, (s * 0.08, 1.25, 0.24), (0, 0, s * 0.3)))
    for pkt, r in (([(0, 0.93, 0.31), (0.02, 0.78, 0.355), (-0.02, 0.64, 0.33)], 0.022), ([(0.02, 0.8, 0.352), (0.12, 0.88, 0.32), (0.2, 0.86, 0.28)], 0.015), ([(0, 0.74, 0.35), (-0.11, 0.69, 0.32), (-0.17, 0.74, 0.29)], 0.015)):
        f.g.append(schlauch(pkt, r, riss, n=6))
    if moos:
        for x, y, z in ((0.34, 1.13, -0.05), (-0.1, 1.31, 0.05), (-0.42, 1.14, 0), (0.1, 1.06, -0.24)):
            f.hartR.append(fels(0.09, moos, (x, y, z), (1.4, 0.45, 1.2), rau=0.3))


def golem():
    f = Figur(gross=1.8)
    golem_grund(f, '#8a8e98', '#666a76', '#6ae8ff', moos='#5f8440')
    f.hartR += [kristall(0.09, 0.4, '#7ad8ff', (0.3, 1.2, -0.16), (-0.4, 0, -0.5)), kristall(0.07, 0.28, '#7ad8ff', (0.18, 1.22, -0.24), (-0.6, 0, -0.1))]
    f.hartA.append(ring(0.17, 0.028, '#3a3e48', (0.01, -0.36, 0.05), dreh=(0.2, 0, 0.1), glanz=0.5))
    return f


def koenigin():
    f = Figur(gross=1.65)
    haut, haar = '#ae98d4', '#f7f4ff'
    koerper(f, haut, '#38205a', '#2a1840', breit=0.9, schuh='#1a0f28', nacktarm=False, schnalle='#c8a8ff')
    f.ziel = (3200, 300, 700)
    f.weichR += [dreh_profil([(0.4, 0.06), (0.33, 0.15), (0.22, 0.34), (0.17, 0.55)], 22, '#4e2278'),
                 kugel(0.21, haar, (0, 1.05, -0.04), (1.05, 1.02, 1)), schlauch([(0, 1.02, -0.17), (0, 0.78, -0.26), (0, 0.45, -0.3)], [0.16, 0.13, 0.06], haar)]
    for i in range(10):
        w = i / 10 * math.tau
        f.hartR.append(flach([(-0.075, 0), (0.075, 0), (0, -0.2)], 0.02, '#6a30a4', (math.cos(w) * 0.34, 0.14, math.sin(w) * 0.34), (-0.5, math.pi / 2 - w, 0)))
    f.hartR.append(ring(0.385, 0.018, GOLD, (0, 0.085, 0), glanz=1.0))
    spitzohren(f, haut, '#d49ac0', 0.17, 0.99, 0.23, 0.15)
    gesicht(f, 1.0, 0.19, x=0.07, r=0.034, iris='#ff4ae0', braue='#5a3a7a', boese=0.55)
    maul(f, 0.885, 0.175, b=0.045, hauer=False, lippe='#7a1a5a')
    for s in (-1, 1):
        f.hartR.append(horn((s * 0.11, 1.17, 0.05), (s * 0.34, 1.32, -0.02), (s * 0.24, 1.58, 0.0), 0.05, '#20122e', glanz=0.7))
        f.hartR.append(tuch(0.16, 0.5, '#7a32b8', (s * 0.24, 0.84, -0.1), (0.1, 0, s * 0.55), unten=2.2, zacken=0.14))
        f.hartR.append(stachel((s * 0.2, 0.8, -0.05), (s * 0.7, 1, -0.3), 0.06, 0.34, '#38205a'))
    for i in range(5):
        w = (i - 2) * 0.42
        h = 0.2 - abs(i - 2) * 0.045
        f.g.append(kristall(0.026, h, '#ff6ae8', (math.sin(w) * 0.17, 1.19 + h / 2, math.cos(w) * 0.13)))
    f.hartR.append(ring(0.185, 0.015, GOLD, (0, 1.165, 0.0), dreh=(0.2, 0, 0), glanz=1.0))
    f.hartA += [schlauch([(0.03, -0.7, 0.11), (0.04, 0.6, 0.11)], [0.018, 0.028], '#20122e', glanz=0.6)]
    for s in (-1, 1):
        f.hartA.append(horn((0.04, 0.56, 0.11), (0.04 + s * 0.18, 0.66, 0.11), (0.04 + s * 0.07, 0.86, 0.11), 0.026, '#20122e', glanz=0.7))
    f.ga.append(kugel(0.09, '#e05cff', (0.27 + 0.04, 0.76 + 0.75, 0.13), stufe=2))
    return f


def drachenork():
    f = Figur(gross=2.05)
    ork_grund(f, '#74403a', '#332e3a', '#27222c', 1.8)
    f.ziel = (3600, 500, 900)
    # Drachenschädel als Helm
    f.hartR += [kugel(0.2, KNOCHEN, (0, 1.19, 0.02), (1.1, 0.62, 1.15)), schlauch([(0, 1.19, 0.1), (0, 1.15, 0.33)], [0.1, 0.055], KNOCHEN)]
    for s in (-1, 1):
        f.hartR += [kugel(0.038, '#1c1210', (s * 0.085, 1.22, 0.19), (1, 0.8, 0.8)), horn((s * 0.14, 1.2, -0.05), (s * 0.36, 1.38, -0.2), (s * 0.3, 1.62, -0.36), 0.065, '#d3c7a8'),
                    stachel((s * 0.05, 1.12, 0.32), (0, -1, 0.3), 0.022, 0.09, KNOCHEN)]
        f.g.append(kugel(0.022, '#ff7a2a', (s * 0.085, 1.22, 0.215)))
        # Schwinge aus Haut und Knochen
        um = [(0, 0), (s * 0.5, 0.42), (s * 1.12, 0.52), (s * 1.0, 0.16), (s * 1.06, -0.2), (s * 0.72, -0.08), (s * 0.6, -0.38), (s * 0.36, -0.14), (s * 0.12, -0.28)]
        f.hartR.append(flach(um, 0.022, '#8a2a22', (s * 0.24, 0.86, -0.3), (0, s * 0.35, 0)))
        m = lage((s * 0.24, 0.86, -0.3), (0, s * 0.35, 0))
        for ziel in (um[2], um[4], um[6]):
            f.hartR.append(schlauch([m @ Vector((0, 0, 0)), m @ Vector((um[1][0], um[1][1], 0)), m @ Vector((ziel[0], ziel[1], 0))], [0.05, 0.035, 0.012], '#3e1714', n=8))
        f.hartR.append(stachel(m @ Vector((um[1][0], um[1][1], 0)), (s * 0.2, 1, 0), 0.035, 0.14, KNOCHEN))
        f.hartR += [kugel(0.2, '#4c5264', (s * 0.45, 0.87, 0), (1.15, 0.85, 1.1), glanz=0.8), ring(0.18, 0.026, GOLD, (s * 0.45, 0.81, 0), dreh=(0, 0, -s * 0.3), glanz=0.9)]
        for k in range(3):
            f.hartR.append(stachel((s * (0.47 + k * 0.05), 0.99 - k * 0.05, (k - 1) * 0.09), (s * (0.4 + k * 0.3), 1, 0), 0.045, 0.2, '#d3c7a8'))
    for pkt in ([(0.02, 0.76, 0.36), (0.09, 0.66, 0.39), (0.03, 0.55, 0.37)], [(-0.1, 0.72, 0.35), (-0.04, 0.62, 0.385), (-0.09, 0.5, 0.33)]):
        f.g.append(schlauch(pkt, 0.02, '#ff8a2a', n=6))
    f.hartR.append(tuch(0.56, 0.6, '#5a1a18', (0, 0.66, -0.34), bauch=0.1, unten=1.4, zacken=0.14))
    f.hartA += [klinge('#666e86', 1.18, 0.23, (0.06, -0.3, 0.2), (1.28, 0, 0), spitz=0.3), klinge('#c8d2e8', 1.02, 0.07, (0.06, -0.273, 0.22), (1.28, 0, 0), spitz=0.16),
                quader(0.36, 0.07, 0.11, GOLD, (0.06, -0.305, 0.18), (1.28, 0, 0), glanz=0.9), walze(0.035, 0.035, 0.2, LEDER, (0.06, -0.33, 0.08), dreh=(1.28, 0, 0)),
                kugel(0.055, GOLD, (0.06, -0.36, -0.03), glanz=1.0)]
    for i in range(3):
        f.ga.append(kristall(0.022, 0.08, '#ff7a2a', (0.54 * 1 + 0.06, 0.85 - 0.3 + 0.1 + i * 0.07, 0.42 + i * 0.24), (1.28, 0, 0)))
    return f


def wildsau():
    f = Figur(gross=1.18, beinX=0.2, beinY=0.33, arm=[0, 0, 0], schwung=0.35)
    F, D, N = '#7a5238', '#4c3022', '#c08a72'
    f.ziel = (1800, 300, 100)
    f.weichR += [kugel(0.31, F, (0, 0.52, -0.1), (1, 0.95, 1.3), stufe=3), kugel(0.29, F, (0, 0.56, 0.12), (1.05, 1.05, 1)),
                 kugel(0.21, F, (0, 0.5, 0.36)), schlauch([(0, 0.49, 0.42), (0, 0.44, 0.6)], [0.14, 0.1], F),
                 kugel(0.2, '#9a7052', (0, 0.4, -0.02), (1, 0.75, 1.5))]
    f.hartR += [walze(0.105, 0.095, 0.07, N, (0, 0.44, 0.655), dreh=(math.pi / 2, 0, 0), fase=0.02)]
    for s in (-1, 1):
        f.hartR += [kugel(0.022, '#3a201a', (s * 0.038, 0.45, 0.692), (1, 1.3, 0.6)),
                    horn((s * 0.1, 0.4, 0.56), (s * 0.19, 0.38, 0.68), (s * 0.17, 0.55, 0.67), 0.033, KNOCHEN, glanz=0.5),
                    horn((s * 0.12, 0.66, 0.32), (s * 0.2, 0.8, 0.3), (s * 0.24, 0.85, 0.34), 0.06, D),
                    kugel(0.038, '#1c1210', (s * 0.115, 0.585, 0.505), (1, 0.85, 0.6))]
        f.g.append(kugel(0.023, '#ff6a3a', (s * 0.118, 0.585, 0.53)))
        f.hartR.append(schlauch([(s * 0.065, 0.625, 0.545), (s * 0.165, 0.66, 0.5)], 0.018, D, n=7))
    for i in range(11):
        z = 0.3 - i * 0.075
        h = 0.83 - ((i - 3) / 9) ** 2 * 0.16
        f.hartR.append(stachel(((i % 2 - 0.5) * 0.04, h - 0.05, z), ((i % 2 - 0.5) * 0.4, 1, -0.5), 0.032, 0.17, D))
    f.hartR.append(schlauch([(0, 0.6, -0.5), (0, 0.66, -0.6), (0.04, 0.6, -0.66)], [0.025, 0.018, 0.012], D, n=7))
    f.hartR.append(tuch(0.34, 0.2, '#8a3a2a', (0, 0.83, -0.12), (-math.pi / 2, 0, 0), bauch=0.12, unten=1))
    for z in (-0.3, 0.26):
        f.hartB += [schlauch([(0, 0.06, z), (0, -0.12, z + 0.015), (0, -0.26, z)], [0.085, 0.058, 0.045], D),
                    walze(0.058, 0.05, 0.08, '#261812', (0, -0.29, z + 0.012), fase=0.018)]
    return f


def eiswolf():
    f = Figur(gross=1.08, beinX=0.14, beinY=0.4, arm=[0, 0, 0], schwung=0.45)
    F, D, H = '#e6f2fc', '#90b6d4', '#ffffff'
    f.ziel = (2000, 300, 100)
    f.weichR += [kugel(0.21, F, (0, 0.53, 0.14), (1, 1.08, 1.15), stufe=3), kugel(0.16, D, (0, 0.5, -0.28), (0.95, 1, 1.35)),
                 schlauch([(0, 0.52, -0.2), (0, 0.52, 0.1)], [0.14, 0.17], F), schlauch([(0, 0.6, 0.26), (0, 0.74, 0.42)], [0.15, 0.11], F),
                 kugel(0.15, F, (0, 0.79, 0.47)), schlauch([(0, 0.76, 0.56), (0, 0.73, 0.76)], [0.085, 0.045], H),
                 kugel(0.14, H, (0, 0.55, 0.3), (1.1, 1.1, 0.85))]
    f.hartR += [kugel(0.035, '#263044', (0, 0.755, 0.8), glanz=0.9), schlauch([(-0.05, 0.695, 0.68), (0, 0.685, 0.76), (0.05, 0.695, 0.68)], 0.013, '#3a2838', n=7)]
    for s in (-1, 1):
        f.weichR.append(horn((s * 0.085, 0.89, 0.45), (s * 0.13, 1.0, 0.41), (s * 0.15, 1.08, 0.38), 0.06, D))
        f.hartR += [kugel(0.033, '#263044', (s * 0.072, 0.83, 0.585), (1.1, 0.8, 0.6)), schlauch([(s * 0.03, 0.855, 0.615), (s * 0.12, 0.885, 0.56)], 0.016, D, n=7),
                    stachel((s * 0.03, 0.71, 0.7), (0, -1, 0.2), 0.012, 0.055, H)]
        f.g.append(kugel(0.022, '#5ae4ff', (s * 0.072, 0.83, 0.604)))
        for i in range(3):
            f.hartR.append(horn((s * 0.13, 0.74 - i * 0.09, 0.3 - i * 0.04), (s * 0.24, 0.72 - i * 0.09, 0.22 - i * 0.05), (s * 0.24, 0.66 - i * 0.09, 0.08 - i * 0.05), 0.05, H))
    for x, y, zz, l in ((0, 0.62, -0.62, 1), (0.05, 0.58, -0.6, 0.7), (-0.05, 0.6, -0.6, 0.8)):
        f.hartR.append(horn((0, 0.56, -0.44), (x * 2, y + 0.14 * l, -0.66), (x * 2.4, 0.56 + 0.26 * l, -0.86 * l), 0.1 * l, F if x == 0 else D))
    for i in range(5):
        f.hartR.append(kristall(0.042, 0.22 - abs(i - 1.5) * 0.02, '#a8e8ff', (0, 0.77 - i * 0.025, 0.2 - i * 0.14), (-0.65, 0, 0)))
    for z in (-0.34, 0.24):
        f.hartB += [schlauch([(0, 0.04, z), (0, -0.14, z - (0.05 if z < 0 else -0.015)), (0, -0.33, z)], [0.082, 0.048, 0.036], D),
                    kugel(0.055, F, (0, -0.37, z + 0.03), (1.05, 0.62, 1.35))]
    return f


def yeti():
    f = Figur(gross=1.55)
    F, H = '#eef5fc', '#8aaac8'
    koerper(f, H, F, '#cddcec', breit=1.85, kopf=1, schuh=H, gurt='#5a708e', nacktarm=True)
    f.ziel = (2800, 500, 800)
    f.weichR += [kugel(0.4, F, (0, 0.68, -0.05), (1.2, 1.05, 0.95), stufe=3), kugel(0.24, F, (0, 1.07, -0.02), (1.1, 1, 1)),
                 kugel(0.18, F, (0.36, 0.82, 0)), kugel(0.18, F, (-0.36, 0.82, 0)), schlauch([(-0.4, 0.8, 0), (-0.53, 0.56, 0.02), (-0.56, 0.4, 0.08)], [0.14, 0.11, 0.1], F)]
    f.hartR += [kugel(0.155, H, (0, 0.99, 0.15), (1.1, 1, 0.66)), kugel(0.075, H, (-0.565, 0.34, 0.1))]
    gesicht(f, 1.03, 0.235, x=0.062, r=0.03, iris='#6ae0ff', braue='#f4faff', boese=0.5)
    maul(f, 0.91, 0.245, b=0.085)
    for s in (-1, 1):
        f.hartR.append(horn((s * 0.19, 1.17, 0), (s * 0.44, 1.2, 0.02), (s * 0.4, 1.46, 0.1), 0.075, '#7e90aa', glanz=0.4))
    for i in range(46):  # Zotteln
        a, y = i * 2.4, 0.42 + (i % 7) * 0.09
        r = 0.43 - abs(y - 0.68) * 0.28
        x, z = math.sin(a) * r * 1.15, math.cos(a) * r * 0.9 - 0.05
        if z > 0.26 and abs(x) < 0.24 and y > 0.55:
            continue
        f.hartR.append(horn((x * 0.9, y + 0.04, z * 0.9), (x * 1.12, y - 0.01, z * 1.12), (x * 1.12, y - 0.12, z * 1.12), 0.055, F if i % 3 else '#ffffff', n=7))
    f.hartA += [kugel(0.19, F, (0.04, -0.32, 0.1), (1, 1.15, 1)), kugel(0.09, H, (0.05, -0.47, 0.17), (1.1, 0.8, 1))]
    for i in range(3):
        f.hartA.append(stachel((-0.03 + i * 0.08, -0.5, 0.22), (0, -0.7, 0.7), 0.022, 0.09, KNOCHEN))
    return f


def frostriesin():
    f = Figur(gross=2.0)
    haut, haar = '#aedaf4', '#f2fbff'
    koerper(f, haut, '#34629a', '#274a74', breit=1.3, schuh='#274a74', nacktarm=True, schnalle='#c8ecff')
    f.ziel = (3400, 500, 800)
    f.weichR += [dreh_profil([(0.46, 0.07), (0.36, 0.18), (0.26, 0.34), (0.22, 0.56)], 22, '#3e74ac'), kugel(0.21, haar, (0, 1.06, -0.05), (1.05, 1, 1)),
                 schlauch([(0, 1.04, -0.19), (0.02, 0.8, -0.28), (0, 0.5, -0.32)], [0.17, 0.14, 0.07], haar)]
    for s in (-1, 1):
        f.weichR.append(schlauch([(s * 0.15, 1.05, 0.08), (s * 0.21, 0.86, 0.14), (s * 0.19, 0.64, 0.24)], [0.06, 0.05, 0.02], haar))
        f.hartR.append(ring(0.04, 0.014, '#8ad0f0', (s * 0.2, 0.74, 0.19), glanz=0.9))
        for k in range(3):
            f.hartR.append(kristall(0.075 - k * 0.01, 0.42 - k * 0.09, '#c8f2ff', (s * (0.34 + k * 0.08), 0.93 - k * 0.04, -0.04 * k), (0, 0, -s * (0.45 + k * 0.28))))
    for i in range(12):
        w = i / 12 * math.tau
        f.hartR.append(kristall(0.038, 0.17, '#dff6ff', (math.cos(w) * 0.43, 0.13, math.sin(w) * 0.43), (math.pi + math.sin(w) * -0.35, 0, math.cos(w) * 0.35)))
    gesicht(f, 1.0, 0.19, x=0.072, r=0.034, iris='#5adcff', braue='#d8f0ff', boese=0.4)
    maul(f, 0.885, 0.178, b=0.05, hauer=False, lippe='#3a6a9a')
    f.hartR.append(ring(0.2, 0.02, '#c8f2ff', (0, 1.14, 0), dreh=(0.18, 0, 0), glanz=1.0))
    for i in range(9):
        w = (i - 4) * 0.34
        h = 0.3 - abs(i - 4) * 0.045
        f.g.append(kristall(0.028, h, '#9be9ff', (math.sin(w) * 0.2, 1.16 + h / 2, math.cos(w) * 0.19), (math.cos(w) * -0.12, 0, -math.sin(w) * 0.3)))
    f.hartR.append(tuch(0.56, 0.82, '#5e9ed4', (0, 0.9, -0.34), bauch=0.14, unten=1.5, zacken=0.12))
    f.hartA += [schlauch([(0.04, -0.72, 0.12), (0.04, 0.72, 0.12)], [0.02, 0.032], '#e4f8ff', glanz=0.9), kristall(0.13, 0.6, '#a8ecff', (0.04, 1.0, 0.12))]
    for s in (-1, 1):
        f.hartA.append(kristall(0.06, 0.34, '#c8f2ff', (0.04 + s * 0.12, 0.8, 0.12), (0, 0, -s * 0.6)))
    f.ga.append(kristall(0.05, 0.2, '#e8feff', (0.27 + 0.04, 0.76 + 1.0, 0.12)))
    return f


def glutteufel():
    f = Figur(gross=0.95)
    haut, D = '#d0402e', '#38161a'
    koerper(f, haut, '#82241c', '#4e1612', breit=0.82, kopf=1.18, schuh=D, gurt=D)
    for s in (-1, 1):
        f.hartR.append(horn((s * 0.12, 1.15, 0.04), (s * 0.26, 1.28, 0.02), (s * 0.19, 1.45, 0.08), 0.05, D, glanz=0.6))
        um = [(0, 0), (s * 0.24, 0.2), (s * 0.48, 0.14), (s * 0.38, -0.02), (s * 0.4, -0.18), (s * 0.24, -0.08), (s * 0.14, -0.2)]
        f.hartR.append(flach(um, 0.016, '#96261e', (s * 0.1, 0.77, -0.17), (0, s * 0.4, 0)))
    spitzohren(f, haut, '#ff8a5a', 0.19, 0.99, 0.15, 0.09)
    gesicht(f, 1.0, 0.21, x=0.085, r=0.042, iris='#ffd23a', braue=D, boese=0.6)
    maul(f, 0.875, 0.2, b=0.08, hauer=False, zaehne=5, lippe='#380a08')
    f.hartR += [schlauch([(0, 0.44, -0.16), (0, 0.3, -0.38), (0.06, 0.34, -0.55), (0.1, 0.52, -0.62)], [0.035, 0.028, 0.022, 0.016], haut, n=8),
                kristall(0.05, 0.14, D, (0.11, 0.58, -0.63), (0, 0, -0.2), n=4)]
    f.g += [kugel(0.05, '#ff8a1a', (0, 0.66, 0.175), (1, 1.2, 0.5)), schlauch([(0.02, 0.6, 0.185), (0.07, 0.55, 0.175)], 0.011, '#ff8a1a', n=6),
            schlauch([(-0.02, 0.7, 0.18), (-0.08, 0.74, 0.16)], 0.011, '#ff8a1a', n=6)]
    f.hartA += [schlauch([(0.035, -0.4, -0.16), (0.035, -0.26, 0.56)], 0.018, D, glanz=0.5), ring(0.05, 0.014, D, (0.035, -0.265, 0.53), dreh=(1.4, 0, 0))]
    for s in (-1, 0, 1):
        f.hartA.append(horn((0.035, -0.265, 0.55), (0.035 + s * 0.1, -0.25, 0.6), (0.035 + s * 0.075, -0.22, 0.74 + (s == 0) * 0.08), 0.018, '#ff9a3a', glanz=0.8))
    f.ga.append(kugel(0.028, '#ffb03a', (0.27 * 0.82 + 0.035, 0.76 - 0.215, 0.82)))
    return f


def magma():
    f = Figur(gross=1.45)
    golem_grund(f, '#463234', '#2a1c22', '#ff8a1a')
    f.g += [fels(0.07, '#ffa02a', (0, 1.37, 0.02), (1, 0.6, 1)), fels(0.06, '#ff6a1a', (0.42, 1.17, -0.03)), fels(0.06, '#ff6a1a', (-0.42, 1.17, -0.03)), fels(0.05, '#ffb03a', (0.08, 1.11, -0.26))]
    f.hartR += [walze(0.11, 0.075, 0.09, '#2a1c22', (0, 1.33, 0.02), n=8), walze(0.09, 0.06, 0.08, '#2a1c22', (0.42, 1.13, -0.03), n=8), walze(0.09, 0.06, 0.08, '#2a1c22', (-0.42, 1.13, -0.03), n=8)]
    return f


def drache():
    f = Figur(gross=2.2, beinX=0.2, beinY=0.76, arm=[0, 0, 0], fluegel=True)
    F, D, K, B = '#8e2a24', '#541a18', '#e8d2a6', '#d88a32'
    f.voxel, f.ziel = 0.026, (5000, 500, 100)
    f.weichR += [kugel(0.3, F, (0, 0.62, 0.02), (1, 0.95, 1.45), stufe=3), kugel(0.22, B, (0, 0.52, 0.1), (0.92, 0.8, 1.55)),
                 schlauch([(0, 0.72, 0.32), (0, 0.96, 0.54), (0, 1.1, 0.66)], [0.19, 0.12, 0.11], F),
                 schlauch([(0, 0.66, 0.34), (0, 0.9, 0.62)], [0.12, 0.08], B),
                 kugel(0.17, F, (0, 1.13, 0.71), (1.05, 0.92, 1.1)), schlauch([(0, 1.11, 0.8), (0, 1.08, 1.04)], [0.11, 0.072], F),
                 schlauch([(0, 0.6, -0.36), (0, 0.54, -0.72), (0.08, 0.5, -1.06), (0.04, 0.62, -1.38)], [0.19, 0.11, 0.065, 0.025], F)]
    f.hartR += [schlauch([(0, 1.0, 0.76), (0, 0.95, 0.98)], [0.07, 0.042], D)]
    for s in (-1, 1):
        f.hartR += [horn((s * 0.1, 1.22, 0.63), (s * 0.2, 1.4, 0.46), (s * 0.19, 1.5, 0.24), 0.052, K, glanz=0.4),
                    horn((s * 0.14, 1.12, 0.64), (s * 0.3, 1.16, 0.52), (s * 0.34, 1.24, 0.4), 0.032, K),
                    kugel(0.044, '#1c1210', (s * 0.11, 1.18, 0.83), (0.8, 0.85, 1)), schlauch([(s * 0.06, 1.215, 0.9), (s * 0.16, 1.25, 0.78)], 0.024, D, n=7),
                    kugel(0.018, '#2a0c0a', (s * 0.04, 1.105, 1.1)),
                    schlauch([(s * 0.2, 0.52, 0.24), (s * 0.27, 0.34, 0.3), (s * 0.24, 0.2, 0.26)], [0.085, 0.052, 0.036], D),
                    schlauch([(s * 0.22, 0.54, -0.24), (s * 0.3, 0.36, -0.2), (s * 0.26, 0.2, -0.3)], [0.11, 0.06, 0.04], D)]
        f.g.append(kugel(0.028, '#ffd23a', (s * 0.118, 1.18, 0.862), (0.8, 1, 0.8)))
        for z in (0.27, -0.29):
            for i in range(3):
                f.hartR.append(stachel((s * 0.25 + (i - 1) * 0.038, 0.19, z), ((i - 1) * 0.2, -0.5, 1), 0.016, 0.09, K))
        for i in range(4):
            f.hartR.append(stachel((s * 0.035, 1.03 - i * 0.004, 0.86 + i * 0.05), (0, -1, 0.1), 0.01, 0.05, K))
    for i in range(10):
        z = 0.34 - i * 0.14
        y = 0.9 if z > -0.2 else 0.84 + (z + 0.2) * 0.35
        f.hartR.append(stachel((0, y - 0.05, z), (0, 1, -0.45), 0.045, 0.2 - i * 0.012, K))
    f.hartR.append(flach([(0, -0.13), (0.14, 0), (0, 0.13), (-0.04, 0)], 0.025, K, (0.035, 0.66, -1.46), (0, math.pi / 2, 0.3)))
    for i in range(5):
        f.g.append(schlauch([(-0.08 + abs(i - 2) * 0.012, 0.345 + abs(i - 2) * 0.012, 0.36 - i * 0.13), (0.08 - abs(i - 2) * 0.012, 0.345 + abs(i - 2) * 0.012, 0.36 - i * 0.13)], 0.017, '#ffa02a', n=6))
    f.g.append(kugel(0.04, '#ff7a1a', (0, 1.02, 1.02)))
    # Schwinge: liegt in x, wird im Spiel gespiegelt und schlägt um die z-Achse
    arm = [(0, 0.02, 0.14), (0.42, 0.14, 0.3), (0.98, 0.1, 0.24)]
    f.hartB.append(schlauch(arm, [0.055, 0.04, 0.022], D, n=8))
    for ziel in ((1.22, 0.05, -0.28), (0.82, 0.03, -0.5), (0.42, 0.02, -0.46)):
        f.hartB.append(schlauch([arm[1] if ziel[0] < 1 else arm[2], ziel], [0.028, 0.009], D, n=7))
    haut = [(0.02, 0.14), (0.42, 0.3), (0.98, 0.24), (1.22, -0.28), (0.98, -0.2), (0.82, -0.5), (0.62, -0.3), (0.42, -0.46), (0.24, -0.26), (0.02, -0.32)]
    f.hartB.append(flach([(x, z) for x, z in haut], 0.016, '#b83c24', (0, 0.05, 0), (math.pi / 2, 0, 0), fase=0.004))
    f.hartB.append(stachel((0.98, 0.1, 0.24), (0.5, 0.4, 1), 0.026, 0.14, K))
    return f


def harpyie():
    f = Figur(gross=1.18, beinX=0.12, beinY=0.72, arm=[0, 0, 0], fluegel=True)
    H, F, G = '#e0ba96', '#8a5a9e', '#eab23a'
    f.ziel = (1800, 300, 100)
    f.weichR += [schlauch([(0, 0.5, -0.02), (0, 0.64, 0.01), (0, 0.76, 0)], [0.1, 0.13, 0.12], F),
                 kugel(0.09, F, (0.09, 0.74, 0)), kugel(0.09, F, (-0.09, 0.74, 0)), schlauch([(0, 0.76, 0), (0, 0.88, 0.02)], 0.055, H),
                 kugel(0.16, H, (0, 0.98, 0.02), stufe=3), kugel(0.175, '#efeaf8', (0, 1.02, -0.045)),
                 schlauch([(0, 1.0, -0.15), (0, 0.86, -0.22), (0, 0.66, -0.24)], [0.1, 0.07, 0.02], '#efeaf8')]
    gesicht(f, 0.99, 0.16, x=0.06, r=0.032, iris='#ffe84a', braue='#5a3a6a', boese=0.55)
    f.hartR.append(horn((0, 0.955, 0.175), (0, 0.95, 0.25), (0, 0.885, 0.25), 0.035, G, glanz=0.6))
    for i in range(5):
        x = (i - 2) * 0.06
        f.hartR.append(horn((x, 1.14, -0.02), (x * 1.8, 1.3, -0.08), (x * 2.4, 1.3, -0.24), 0.036, F if i % 2 else '#c890d8'))
        f.hartR.append(flach([(-0.04, 0), (0.04, 0), (0.05, -0.26), (0, -0.36), (-0.05, -0.26)], 0.012, F if i % 2 else '#b47ac4', (x, 0.54, -0.12), (0.75, 0, x * 2.6)))
    for i in range(9):
        w = i / 9 * math.tau
        f.hartR.append(horn((math.cos(w) * 0.09, 0.54, math.sin(w) * 0.09), (math.cos(w) * 0.14, 0.48, math.sin(w) * 0.14), (math.cos(w) * 0.13, 0.4, math.sin(w) * 0.13), 0.042, '#b47ac4'))
    for s in (-1, 1):
        f.hartR += [schlauch([(s * 0.065, 0.48, 0), (s * 0.08, 0.36, 0.04), (s * 0.08, 0.24, 0.02)], [0.035, 0.022, 0.02], G)]
        for i in range(3):
            f.hartR.append(horn((s * 0.08, 0.235, 0.02), (s * 0.08 + (i - 1) * 0.04, 0.22, 0.08), (s * 0.08 + (i - 1) * 0.05, 0.16, 0.09), 0.017, '#5a3a20'))
    f.hartB.append(schlauch([(0.02, 0.0, 0.05), (0.34, 0.06, 0.09), (0.62, 0.03, 0.04)], [0.04, 0.03, 0.018], F, n=8))
    for i in range(11):
        t = i / 10
        x = 0.08 + t * 0.72
        l = 0.24 + math.sin(t * 2.2) * 0.14
        c = ('#a26ab4', '#c494d4')[i % 2]
        f.hartB.append(flach([(-0.045, 0), (0.045, 0), (0.05, -l * 0.7), (0, -l), (-0.05, -l * 0.7)], 0.01, c, (x, 0.028 - (i % 2) * 0.012, 0.05), (math.pi / 2, t * 0.7, 0), fase=0.003))
        f.hartB.append(flach([(-0.04, 0), (0.04, 0), (0, -l * 0.45)], 0.01, '#e2c4ea', (x * 0.82, 0.048, 0.085), (math.pi / 2, t * 0.5, 0), fase=0.003))
    return f


def sturmritter():
    f = Figur(gross=1.35)
    haut, S, D = '#8a93ac', '#a8b4d0', '#444c68'
    koerper(f, S, '#6e7894', D, breit=1.42, schuh='#6e7894', gurt=D)
    f.ziel = (2400, 500, 700)
    f.weichR += [kugel(0.22, S, (0, 0.71, 0.03), (1.15, 0.9, 0.85), glanz=0.8)]
    f.hartR += [dreh_profil([(0.19, 0.9), (0.215, 0.95), (0.22, 1.06), (0.19, 1.15), (0.11, 1.21), (0.006, 1.23)], 22, S, (0, 0, 0.012), glanz=1.0),
                quader(0.27, 0.05, 0.06, '#141826', (0, 1.015, 0.205), fase=0.012), quader(0.035, 0.13, 0.05, '#141826', (0, 0.95, 0.212), fase=0.01),
                ring(0.215, 0.022, GOLD, (0, 0.945, 0.012), glanz=1.0), tuch(0.46, 0.7, '#3e4e96', (0, 0.84, -0.24), bauch=0.11, unten=1.35, zacken=0.1)]
    for i in range(7):
        f.hartR.append(horn((0, 1.2 - abs(i - 2) * 0.012, 0.11 - i * 0.05), (0, 1.36, 0.06 - i * 0.06), (0, 1.33 - i * 0.02, -0.08 - i * 0.07), 0.035, '#eab540' if i % 2 else '#f6d060'))
    f.g += [quader(0.17, 0.022, 0.02, '#ffe93f', (0, 1.016, 0.238), fase=0), kristall(0.038, 0.13, '#ffe93f', (0, 0.72, 0.245))]
    for s in (-1, 1):
        f.hartR += [kugel(0.16, S, (s * 0.37, 0.84, 0), (1.15, 0.85, 1.1), glanz=1.0), ring(0.14, 0.02, GOLD, (s * 0.37, 0.8, 0), dreh=(0, 0, -s * 0.3), glanz=1.0),
                    horn((s * 0.42, 0.9, 0), (s * 0.6, 1.0, 0), (s * 0.58, 1.16, 0), 0.045, GOLD, glanz=1.0)]
    f.hartB.append(kugel(0.075, S, (0, -0.1, 0.07), (1, 1.2, 0.7), glanz=0.9))
    f.hartA += [schlauch([(0.05, -0.42, -0.32), (0.05, -0.2, 0.78)], 0.03, '#5e6680', glanz=0.7), kristall(0.08, 0.4, '#e4ecff', (0.05, -0.165, 0.96), (1.375, 0, 0), n=4),
                ring(0.07, 0.022, GOLD, (0.05, -0.205, 0.76), dreh=(1.375, 0, 0), glanz=1.0), flach([(0, 0), (0.02, -0.24), (0.18, -0.2), (0.3, -0.02)], 0.012, '#3e4e96', (0.05, -0.25, 0.54), (0, -math.pi / 2, 0))]
    f.ga.append(kugel(0.03, '#ffe93f', (0.27 * 1.42 + 0.05, 0.76 - 0.155, 1.0)))
    return f


def titan():
    f = Figur(gross=2.1)
    haut, P, M = '#8290bc', '#d4d8f0', '#2e386c'
    koerper(f, haut, M, '#222a54', breit=1.75, schuh=P, gurt='#222a54')
    f.ziel = (3600, 500, 900)
    f.weichR += [kugel(0.27, P, (0, 0.72, 0.05), (1.2, 0.95, 0.85), glanz=0.8), kugel(0.1, '#f2f4ff', (0, 0.86, 0.13), (1.8, 1.2, 0.9))]
    spitzohren(f, haut, '#a8b0d0', 0.18, 0.99, 0.06, 0.02)
    gesicht(f, 1.02, 0.185, x=0.076, r=0.036, iris='#fff27a', braue='#f2f4ff', boese=0.5)
    f.weichR += [schlauch([(0, 0.91, 0.18), (0, 0.8, 0.26), (0, 0.66, 0.29)], [0.11, 0.075, 0.015], '#f2f4ff'), schlauch([(-0.1, 0.93, 0.2), (0, 0.925, 0.235), (0.1, 0.93, 0.2)], [0.025, 0.04, 0.025], '#f2f4ff')]
    f.hartR += [ring(0.205, 0.028, GOLD, (0, 1.13, 0), dreh=(0.14, 0, 0), glanz=1.0), tuch(0.76, 0.98, '#4e5cac', (0, 0.92, -0.35), bauch=0.14, unten=1.3, zacken=0.14)]
    for i in range(7):
        w = (i - 3) * 0.42
        h = 0.3 - abs(i - 3) * 0.04
        f.g.append(kristall(0.03, h, '#ffe93f', (math.sin(w) * 0.2, 1.15 + h / 2, math.cos(w) * 0.18), (math.cos(w) * -0.15, 0, -math.sin(w) * 0.35)))
    for s in (-1, 1):
        f.hartR += [kugel(0.24, P, (s * 0.5, 0.9, 0), (1.1, 0.9, 1.1), glanz=0.9), ring(0.22, 0.03, GOLD, (s * 0.5, 0.86, 0), dreh=(0, 0, -s * 0.35), glanz=1.0)]
        for k in range(2):
            f.g.append(kristall(0.07 - k * 0.022, 0.42 - k * 0.14, '#fff27a', (s * (0.58 + k * 0.12), 1.2 - k * 0.1, 0), (0, 0, -s * (0.35 + k * 0.45))))
    f.g += [kristall(0.09, 0.26, '#fff27a', (0, 0.72, 0.3)), ring(0.1, 0.014, '#ffe93f', (0, 0.72, 0.29), dreh=(math.pi / 2, 0, 0))]
    f.hartA += [schlauch([(0.06, -0.42, -0.2), (0.06, -0.24, 0.7)], 0.048, '#8c94bc', glanz=0.6), quader(0.38, 0.38, 0.54, P, (0.06, -0.2, 0.86), (-0.19, 0, 0), fase=0.06, glanz=0.8)]
    for z in (0.66, 1.06):
        f.hartA.append(quader(0.43, 0.43, 0.07, GOLD, (0.06, -0.2 + (z - 0.86) * 0.19, z), (-0.19, 0, 0), glanz=1.0))
    for s in (-1, 1):
        f.ga.append(kristall(0.06, 0.2, '#ffe93f', (0.27 * 1.75 + 0.06 + s * 0.2, 0.76 - 0.2, 0.88), (0, 0, -s * math.pi / 2)))
    return f


def schemen():
    f = Figur(gross=1.2, beinX=0, beinY=0, arm=[0.24, 0.78, 0.02])
    N, D, L = '#443478', '#281c52', '#9a7ae8'
    f.ziel = (2000, 100, 500)
    f.weichR += [dreh_profil([(0.03, 0.14), (0.17, 0.3), (0.25, 0.48), (0.2, 0.7), (0.17, 0.82)], 20, N), kugel(0.16, N, (0.11, 0.78, 0)), kugel(0.16, N, (-0.11, 0.78, 0)),
                 kugel(0.215, D, (0, 1.02, -0.02), stufe=3), horn((0, 1.14, -0.08), (0, 1.3, -0.2), (0, 1.22, -0.36), 0.13, N)]
    f.hartR += [kugel(0.145, '#0a0618', (0, 0.995, 0.095), (1, 1.1, 0.75)), ring(0.165, 0.035, N, (0, 0.995, 0.13), dreh=(math.pi / 2, 0, 0))]
    for i in range(11):
        w = i / 11 * math.tau
        f.hartR.append(horn((math.cos(w) * 0.19, 0.4, math.sin(w) * 0.19), (math.cos(w) * 0.25, 0.26, math.sin(w) * 0.25), (math.cos(w + 0.35) * 0.19, 0.03 + (i % 3) * 0.07, math.sin(w + 0.35) * 0.19), 0.06, D if i % 2 else N, n=7))
    for s in (-1, 1):
        f.g.append(kugel(0.034, '#9af4ff', (s * 0.062, 1.01, 0.2), (1.3, 0.75, 0.5)))
        f.hartR.append(horn((s * 0.15, 0.84, 0), (s * 0.3, 0.92, -0.04), (s * 0.34, 1.08, -0.1), 0.055, D))
    f.hartR.append(horn((-0.2, 0.76, 0), (-0.38, 0.6, 0.06), (-0.34, 0.42, 0.2), 0.065, N))
    for i in range(3):
        f.hartR.append(horn((-0.34, 0.43, 0.2), (-0.36 + i * 0.04, 0.36, 0.28), (-0.38 + i * 0.06, 0.29, 0.28), 0.018, L))
    f.g.append(kristall(0.04, 0.13, '#b88aff', (0, 0.68, 0.22)))
    f.hartA.append(horn((0, 0, 0), (0.18, -0.12, 0.08), (0.06, -0.25, 0.34), 0.075, N))
    for i in range(4):
        x = (i - 1.5) * 0.035
        f.hartA.append(horn((0.065 + x, -0.25, 0.33), (0.065 + x * 2, -0.27, 0.46), (0.065 + x * 2.4, -0.36, 0.5), 0.018, L))
    return f


def brut():
    f = Figur(gross=1.3, beinX=0.3, beinY=0.34, arm=[0, 0, 0], schwung=0.3, beinSpiegel=True)
    F, D, L = '#522e6a', '#2e1a42', '#74428a'
    f.ziel = (2400, 350, 100)
    f.weichR += [kugel(0.36, F, (0, 0.55, -0.08), (1.12, 0.92, 1.1), stufe=3), kugel(0.23, D, (0, 0.52, 0.34), (1.1, 0.95, 1)),
                 kugel(0.2, L, (0.27, 0.8, -0.15)), kugel(0.17, L, (-0.25, 0.85, 0.02)), kugel(0.15, L, (-0.02, 0.86, -0.34)), kugel(0.12, L, (0.14, 0.88, 0.04))]
    for x, y, z, r in ((0.3, 0.96, -0.12, 0.072), (-0.27, 0.99, 0.06, 0.056), (-0.02, 0.99, -0.34, 0.048), (0.15, 0.98, 0.07, 0.038)):
        f.g.append(kugel(r, '#ff6ae0', (x, y, z)))
        f.hartR.append(ring(r * 0.95, r * 0.28, D, (x, y - r * 0.35, z)))
    for x, y, r in ((0.095, 0.62, 0.05), (-0.095, 0.62, 0.05), (0.035, 0.71, 0.026), (-0.035, 0.71, 0.026), (0.17, 0.57, 0.022), (-0.17, 0.57, 0.022)):
        z = 0.545 - abs(x) * 0.2 - (y - 0.62) * 0.35
        f.hartR.append(kugel(r * 1.2, '#14081e', (x, y, z - r * 0.3), (1, 1, 0.6)))
        f.g.append(kugel(r * 0.7, '#d8ff5a', (x, y, z + r * 0.25)))
    for s in (-1, 1):
        f.hartR.append(horn((s * 0.09, 0.45, 0.5), (s * 0.2, 0.36, 0.72), (s * 0.04, 0.28, 0.72), 0.042, KNOCHEN, glanz=0.5))
        for i in range(4):
            f.hartR.append(stachel((s * (0.16 + i * 0.045), 0.8 - i * 0.05, -0.28 + i * 0.12), (s * 0.6, 1, -0.4), 0.032, 0.15, D))
    for z in (-0.26, 0.03, 0.3):
        f.hartB += [schlauch([(-0.04, 0.02, z * 0.6), (0.2, 0.12, z * 1.25), (0.33, -0.3, z * 1.6)], [0.062, 0.042, 0.014], D, n=8),
                    kugel(0.048, L, (0.2, 0.12, z * 1.25))]
    return f


def namenlos():
    f = Figur(gross=2.0, beinX=0, beinY=0, arm=[0.4, 1.24, 0.02])
    N, L, G = '#1c132c', '#44296e', '#d88aff'
    f.voxel, f.ziel = 0.026, (4600, 100, 900)
    f.weichR += [dreh_profil([(0.06, 0.06), (0.36, 0.2), (0.5, 0.36), (0.3, 0.72), (0.24, 1.0), (0.3, 1.22)], 24, N),
                 kugel(0.22, N, (0.2, 1.24, 0)), kugel(0.22, N, (-0.2, 1.24, 0)),
                 kugel(0.2, L, (0, 1.54, 0.02), (0.92, 1.2, 0.92), stufe=3)]
    f.hartR += [kugel(0.155, '#0a0612', (0, 1.52, 0.13), (0.95, 1.25, 0.6))]
    for s in (-1, 1):
        f.hartR += [horn((s * 0.12, 1.7, -0.02), (s * 0.52, 1.82, -0.1), (s * 0.4, 2.28, 0.0), 0.085, L, glanz=0.6),
                    horn((s * 0.14, 1.66, -0.08), (s * 0.3, 1.9, -0.3), (s * 0.18, 2.06, -0.38), 0.05, N),
                    horn((s * 0.28, 1.3, -0.05), (s * 0.66, 1.46, -0.12), (s * 0.72, 1.8, -0.16), 0.13, N),
                    horn((s * 0.24, 1.24, 0.05), (s * 0.6, 1.24, 0.05), (s * 0.74, 1.44, 0.04), 0.07, L),
                    ring(0.16, 0.022, GOLD, (s * 0.3, 1.26, 0), dreh=(0, 0, -s * 0.7), glanz=0.9),
                    tuch(0.2, 0.86, L, (s * 0.22, 1.12, 0.22), (0, math.pi + s * 0.3, s * 0.12), bauch=-0.04, unten=1.5, zacken=0.16)]
        for x, y, r in ((0.052, 1.56, 0.03), (0.105, 1.49, 0.022), (0.062, 1.64, 0.018)):
            f.g.append(kugel(r, '#ff6ae0' if y != 1.56 else '#ffffff', (s * x, y, 0.232 - (x - 0.05) * 0.5), (1.2, 0.75, 0.5)))
    for i in range(14):
        w = i / 14 * math.tau
        f.hartR.append(horn((math.cos(w) * 0.36, 0.4, math.sin(w) * 0.36), (math.cos(w) * 0.54, 0.24, math.sin(w) * 0.54), (math.cos(w + 0.3) * 0.46, 0.0, math.sin(w + 0.3) * 0.46), 0.085, L if i % 2 else N, n=8))
    f.g += [kugel(0.11, '#9a44ff', (0, 1.13, 0.27), (1, 1, 0.7)), ring(0.16, 0.016, G, (0, 1.13, 0.27), dreh=(math.pi / 2, 0, 0)), ring(0.23, 0.009, G, (0, 1.13, 0.26), dreh=(math.pi / 2, 0, 0))]
    for i in range(6):
        w = i / 6 * math.tau
        f.g.append(schlauch([(math.cos(w) * 0.16, 1.13 + math.sin(w) * 0.16, 0.27), (math.cos(w + 0.3) * 0.27, 1.13 + math.sin(w + 0.3) * 0.27, 0.24)], 0.009, G, n=6))
    for i in range(9):
        w = i / 9 * math.tau
        f.g.append(kristall(0.055, 0.26 + (i % 3) * 0.06, G, (math.cos(w) * 0.7, 1.95 + math.sin(w * 2) * 0.12, math.sin(w) * 0.7), (0, 0, math.cos(w) * 0.3)))
    f.hartA += [horn((0, 0, 0), (0.28, -0.22, 0.04), (0.1, -0.5, 0.34), 0.12, N)]
    for i in range(5):
        x = (i - 2) * 0.05
        f.hartA.append(horn((0.1 + x, -0.5, 0.33), (0.1 + x * 2.2, -0.58, 0.5), (0.1 + x * 2.6, -0.76, 0.5), 0.028, G, glanz=0.8))
    return f


# ---------- Helden ----------
def krieger():
    f = Figur(gross=1.15)
    haut, S, R, bart = '#e8b890', '#a8b2c8', '#b83832', '#b0522a'
    koerper(f, haut, '#8e98b0', '#4e5672', breit=1.38, kopf=1.04, schuh='#5a4030')
    f.ziel = (3600, 600, 900)
    f.voxel = 0.018
    f.weichR += [kugel(0.21, S, (0, 0.71, 0.04), (1.18, 0.92, 0.85), glanz=0.8), kugel(0.055, haut, (0, 0.975, 0.215), (1, 1.1, 1)),
                 kugel(0.12, bart, (0, 0.88, 0.13), (1.35, 1.05, 0.95)), horn((0, 0.86, 0.17), (0, 0.75, 0.3), (0, 0.63, 0.29), 0.1, bart, spitze=0.02)]
    for s in (-1, 1):
        f.weichR.append(horn((s * 0.02, 0.925, 0.235), (s * 0.13, 0.93, 0.21), (s * 0.19, 0.84, 0.17), 0.038, '#c0602e'))
        f.hartR.append(horn((s * 0.05, 0.82, 0.24), (s * 0.08, 0.74, 0.28), (s * 0.07, 0.66, 0.27), 0.03, '#9a4422'))
        f.hartR.append(ring(0.026, 0.01, GOLD, (s * 0.07, 0.69, 0.275), dreh=(0.3, 0, 0), glanz=1.0))
    gesicht(f, 1.015, 0.183, x=0.07, r=0.038, iris='#3a6ac8', leucht=False, braue='#8a3c1c', boese=0.3)
    f.hartR += [dreh_profil([(0.208, 1.06), (0.213, 1.1), (0.19, 1.18), (0.13, 1.235), (0.05, 1.262), (0.006, 1.268)], 24, '#c4cce0', (0, 0, 0.008), glanz=1.0),
                ring(0.21, 0.024, GOLD, (0, 1.072, 0.008), glanz=1.0), quader(0.036, 0.11, 0.032, '#c4cce0', (0, 1.035, 0.218), glanz=1.0),
                walze(0.03, 0.035, 0.06, GOLD, (0, 1.285, 0.0), glanz=1.0)]
    for i in range(6):
        f.hartR.append(horn((0, 1.3, 0.02 - i * 0.012), (0, 1.47 - i * 0.012, -0.02 - i * 0.03), (0, 1.36 - i * 0.05, -0.16 - i * 0.04), 0.038, '#d8443a' if i % 2 else '#b02c28'))
    f.hartR.append(tuch(0.38, 0.6, R, (0, 0.82, -0.22), bauch=0.09, unten=1.35, zacken=0.05))
    for s in (-1, 1):
        f.hartR += [kugel(0.115, S, (s * 0.31, 0.815, -0.005), (1.1, 0.85, 1.1), glanz=1.0), ring(0.1, 0.015, GOLD, (s * 0.315, 0.775, -0.005), dreh=(0, 0, -s * 0.35), glanz=1.0),
                    kugel(0.024, GOLD, (s * 0.1, 0.8, 0.215), glanz=1.0)]
    # Rundschild am linken Arm
    f.hartR += [walze(0.21, 0.21, 0.045, R, (-0.45, 0.52, 0.14), n=24, dreh=(math.pi / 2, -0.55, 0), fase=0.015),
                ring(0.205, 0.026, '#c4cce0', (-0.462, 0.52, 0.158), dreh=(math.pi / 2, -0.55, 0), glanz=1.0), kugel(0.065, GOLD, (-0.472, 0.52, 0.175), (1, 1, 0.7), glanz=1.0)]
    m = lage((-0.462, 0.52, 0.158), (0, -0.55, 0))
    for i in range(6):
        w = i / 6 * math.tau
        f.hartR.append(kugel(0.018, '#e8eef8', m @ Vector((math.cos(w) * 0.13, math.sin(w) * 0.13, 0.014)), glanz=1.0))
    f.hartA += [klinge('#dfe7f6', 0.8, 0.13, (0.055, -0.305, 0.17), (1.02, 0, 0), spitz=0.19), klinge('#ffffff', 0.62, 0.035, (0.055, -0.283, 0.185), (1.02, 0, 0), spitz=0.1),
                quader(0.29, 0.06, 0.085, GOLD, (0.055, -0.31, 0.155), (1.02, 0, 0), glanz=1.0), walze(0.026, 0.026, 0.15, LEDER, (0.055, -0.36, 0.08), dreh=(1.02, 0, 0)),
                kugel(0.042, GOLD, (0.055, -0.4, 0.015), glanz=1.0), kugel(0.022, '#d83a3a', (0.055, -0.282, 0.19), glanz=1.0)]
    f.meta['halter'] = dict(schulter=0.31, breit=1.38)
    return f


def waldlaeuferin():
    f = Figur(gross=1.1)
    haut, G, haar = '#dea67c', '#44845a', '#c8682a'
    koerper(f, haut, G, '#64503a', breit=0.95, kopf=1.04, nacktarm=False)
    f.ziel = (3600, 600, 900)
    f.voxel = 0.018
    f.weichR += [kugel(0.038, haut, (0, 0.965, 0.21), (1, 1.1, 1)), kugel(0.19, haar, (0, 1.035, -0.04), (1.05, 1, 0.98)),
                 horn((0.02, 1.16, 0.15), (0.16, 1.12, 0.17), (0.19, 0.96, 0.11), 0.055, haar), horn((0.0, 1.17, 0.14), (-0.14, 1.14, 0.17), (-0.19, 1.02, 0.11), 0.05, haar),
                 schlauch([(0.14, 0.98, -0.05), (0.21, 0.82, 0.08), (0.19, 0.66, 0.19)], [0.07, 0.055, 0.02], haar)]
    f.hartR.append(ring(0.04, 0.015, '#2f6b44', (0.2, 0.76, 0.13), dreh=(0.4, 0, 0.3)))
    spitzohren(f, haut, '#c88a68', 0.18, 0.995, 0.08, 0.06)
    gesicht(f, 1.0, 0.184, x=0.068, r=0.038, iris='#2a8a4a', leucht=False, braue='#8a421c', boese=0.12)
    f.hartR.append(schlauch([(-0.04, 0.893, 0.175), (0, 0.88, 0.19), (0.04, 0.893, 0.175)], 0.011, '#a84a44', n=7))
    # Kapuze mit Feder
    f.weichR += [horn((0, 1.15, -0.09), (0, 1.28, -0.18), (0, 1.16, -0.33), 0.13, '#356b47')]
    f.hartR += [kugel(0.2, '#356b47', (0, 1.09, -0.055), (1.1, 0.85, 1.05)), ring(0.188, 0.025, '#4f9466', (0, 1.11, -0.01), dreh=(-0.55, 0, 0)),
                flach([(0, 0), (0.05, 0.1), (0.04, 0.24), (-0.005, 0.32), (-0.04, 0.2), (-0.025, 0.08)], 0.01, '#f0e0a0', (0.17, 1.15, -0.02), (-0.5, 0.2, -0.6)),
                tuch(0.34, 0.55, '#356b47', (0, 0.82, -0.17), bauch=0.09, unten=1.4, zacken=0.09)]
    # Köcher mit Pfeilen
    f.hartR.append(walze(0.062, 0.075, 0.42, LEDER, (-0.11, 0.74, -0.27), dreh=(0, 0, 0.42), n=12))
    for y in (0.6, 0.88):
        f.hartR.append(ring(0.074, 0.012, GOLD, (-0.11 - (y - 0.74) * 0.45, y, -0.27), dreh=(0, 0, 0.42), glanz=0.9))
    for i in range(4):
        x, z = -0.23 + (i % 2) * 0.05 - (i // 2) * 0.012, -0.27 + (i // 2) * 0.04 - 0.02
        f.hartR.append(schlauch([(x + 0.04, 0.9, z), (x - 0.03, 1.06, z)], 0.009, HOLZ, n=6))
        f.hartR.append(flach([(-0.028, -0.04), (0, -0.015), (0.028, -0.04), (0.02, 0.04), (0, 0.06), (-0.02, 0.04)], 0.008, '#e85a3a' if i % 2 else '#f4eede', (x - 0.035, 1.07, z), (0, 0, 0.42)))
    # Langbogen: steht vor der Hand
    pkt = [(0.045, -0.315 + math.sin(t) * 0.46, 0.06 + math.cos(t) * 0.2) for t in [(-1.35 + i * 2.7 / 10) for i in range(11)]]
    f.hartA += [schlauch(pkt, [0.014 + 0.018 * math.sin(i / 10 * math.pi) for i in range(11)], '#9a6432', n=8, glanz=0.3),
                walze(0.036, 0.036, 0.12, LEDER, (0.045, -0.315, 0.262)), ring(0.038, 0.009, GOLD, (0.045, -0.25, 0.26), glanz=1.0), ring(0.038, 0.009, GOLD, (0.045, -0.38, 0.26), glanz=1.0)]
    for p in (pkt[0], pkt[-1]):
        f.hartA.append(kugel(0.022, GOLD, p, glanz=1.0))
    f.ga.append(schlauch([(0.27 * 0.95 + pkt[0][0], 0.76 + pkt[0][1], 0.02 + pkt[0][2]), (0.27 * 0.95 + pkt[-1][0], 0.76 + pkt[-1][1], 0.02 + pkt[-1][2])], 0.006, '#e8ffc8', n=5))
    f.meta['halter'] = dict(schulter=0.26, breit=0.95)
    return f


def magierin():
    f = Figur(gross=1.1)
    haut, R, D, haar = '#f0c8a6', '#b83c30', '#7e2a24', '#3a2420'
    koerper(f, haut, R, D, breit=0.95, kopf=1.02, schuh='#4a2a20', nacktarm=False)
    f.ziel = (3600, 600, 900)
    f.voxel = 0.018
    f.weichR += [dreh_profil([(0.34, 0.07), (0.29, 0.16), (0.2, 0.34), (0.165, 0.52)], 22, R),
                 kugel(0.034, haut, (0, 0.965, 0.208), (1, 1.1, 1)), kugel(0.195, haar, (0, 1.035, -0.045), (1.08, 1, 0.98)),
                 schlauch([(0, 0.98, -0.16), (0, 0.8, -0.2), (0, 0.66, -0.2)], [0.14, 0.11, 0.04], haar),
                 horn((0.02, 1.15, 0.15), (0.17, 1.1, 0.16), (0.2, 0.86, 0.09), 0.058, haar), horn((0.0, 1.16, 0.14), (-0.15, 1.12, 0.17), (-0.2, 0.9, 0.09), 0.052, haar)]
    gesicht(f, 1.0, 0.182, x=0.066, r=0.04, iris='#c86a1a', leucht=False, braue='#2a1812', boese=0.05)
    f.hartR.append(schlauch([(-0.036, 0.892, 0.17), (0, 0.876, 0.187), (0.036, 0.892, 0.17)], 0.012, '#b8383a', n=7))
    # Saum, Mantelkragen, Brosche
    f.hartR += [ring(0.335, 0.022, GOLD, (0, 0.092, 0), glanz=1.0), ring(0.215, 0.012, GOLD, (0, 0.3, 0), glanz=1.0),
                flach([(-0.04, 0.2), (0.04, 0.2), (0.06, -0.2), (-0.06, -0.2)], 0.02, D, (0, 0.3, 0.245), (-0.33, 0, 0)),
                tuch(0.36, 0.64, D, (0, 0.82, -0.17), bauch=0.1, unten=1.5, zacken=0.06)]
    for s in (-1, 1):
        f.hartR.append(flach([(0, 0), (s * 0.2, 0.17), (s * 0.16, 0.01), (s * 0.06, -0.08)], 0.02, D, (s * 0.05, 0.8, -0.1), (0, -s * 0.35, 0)))
        f.hartR.append(kugel(0.018, GOLD, (s * 0.2, 0.15, 0.27), glanz=1.0))
    f.g.append(kristall(0.028, 0.085, '#ffb03a', (0, 0.73, 0.2)))
    f.hartR.append(ring(0.034, 0.012, GOLD, (0, 0.73, 0.19), dreh=(math.pi / 2, 0, 0), glanz=1.0))
    # Spitzhut mit Knick
    f.hartR += [dreh_profil([(0.37, 1.105), (0.355, 1.125), (0.2, 1.15)], 28, D, weich=60),
                schlauch([(0, 1.14, -0.01), (0, 1.3, -0.03), (0.01, 1.45, -0.09), (0.04, 1.51, -0.22)], [0.175, 0.115, 0.058, 0.014], D, n=18),
                ring(0.172, 0.024, GOLD, (0, 1.175, -0.012), dreh=(-0.1, 0, 0), glanz=1.0)]
    f.g.append(flach([(math.cos(i / 10 * math.tau + math.pi / 2) * (0.042 if i % 2 == 0 else 0.018), math.sin(i / 10 * math.tau + math.pi / 2) * (0.042 if i % 2 == 0 else 0.018)) for i in range(10)], 0.015, '#ffe07a', (0, 1.19, 0.17), (-0.25, 0, 0), fase=0))
    # Stab mit Klaue um die Flammenkugel
    f.hartA += [schlauch([(0.05, -0.72, 0.18), (0.045, -0.3, 0.19), (0.05, 0.56, 0.18)], [0.02, 0.028, 0.032], HOLZ), ring(0.034, 0.012, GOLD, (0.047, -0.18, 0.186), glanz=1.0), ring(0.038, 0.014, GOLD, (0.05, 0.56, 0.18), glanz=1.0)]
    for i in range(4):
        w = i / 4 * math.tau + 0.4
        f.hartA.append(horn((0.05, 0.56, 0.18), (0.05 + math.cos(w) * 0.17, 0.66, 0.18 + math.sin(w) * 0.17), (0.05 + math.cos(w) * 0.075, 0.8, 0.18 + math.sin(w) * 0.075), 0.024, GOLD, glanz=1.0))
    f.ga.append(kugel(0.085, '#ffa83a', (0.27 * 0.95 + 0.05, 0.76 + 0.7, 0.2)))
    f.meta['halter'] = dict(schulter=0.26, breit=0.95)
    return f


def hexer():
    f = Figur(gross=1.12)
    haut, K, V, haar = '#9a88c0', '#322a4a', '#58408e', '#dcd8ee'
    koerper(f, haut, K, '#201a34', breit=1.0, kopf=1.02, schuh='#14101e', nacktarm=False, schnalle='#c8c0e0')
    f.ziel = (3600, 600, 900)
    f.voxel = 0.018
    f.weichR += [dreh_profil([(0.31, 0.08), (0.25, 0.2), (0.18, 0.4), (0.17, 0.54)], 22, K), kugel(0.04, haut, (0, 0.965, 0.21), (1, 1.2, 1.1)),
                 kugel(0.195, haar, (0, 1.045, -0.05), (1.04, 1, 0.98)), schlauch([(0, 1.0, -0.17), (0, 0.84, -0.2), (-0.03, 0.68, -0.2)], [0.13, 0.09, 0.03], haar),
                 horn((0.04, 1.17, 0.14), (-0.1, 1.15, 0.18), (-0.19, 0.98, 0.1), 0.058, haar)]
    spitzohren(f, haut, '#c08ab0', 0.175, 0.99, 0.18, 0.1)
    gesicht(f, 1.0, 0.185, x=0.07, r=0.035, iris='#a8ff5a', braue='#e8e4f8', boese=0.45)
    f.hartR.append(schlauch([(-0.04, 0.89, 0.172), (0, 0.882, 0.188), (0.045, 0.902, 0.17)], 0.011, '#4a2a5a', n=7))
    for s in (-1, 1):
        f.hartR += [horn((s * 0.11, 1.17, 0.05), (s * 0.3, 1.27, 0.02), (s * 0.28, 1.47, -0.08), 0.05, '#2a2038', glanz=0.6),
                    horn((s * 0.15, 0.78, -0.02), (s * 0.36, 0.86, -0.04), (s * 0.42, 1.02, -0.08), 0.085, V),
                    tuch(0.14, 0.46, V, (s * 0.16, 0.82, 0.13), (0, math.pi + s * 0.35, s * 0.22), bauch=-0.03, unten=1.5, zacken=0.08),
                    ring(0.028, 0.009, '#c8c0e0', (s * 0.14, 0.73, 0.19), dreh=(math.pi / 2, 0, 0), glanz=1.0)]
    f.hartR += [tuch(0.44, 0.7, V, (0, 0.83, -0.19), bauch=0.1, unten=1.4, zacken=0.13), ring(0.3, 0.018, V, (0, 0.1, 0))]
    for i in range(7):
        w = i / 6 * math.pi - math.pi / 2
        f.hartR.append(kugel(0.028, KNOCHEN, (math.sin(w) * 0.2, 0.77 - math.cos(w) * 0.1, 0.08 + math.cos(w) * 0.13), (1, 1.15, 0.9)))
    # Seelenlaterne links, Ritualdolch mit Kristall rechts
    f.hartR += [walze(0.075, 0.075, 0.02, '#2a2038', (-0.33, 0.37, 0.14), fase=0.006, glanz=0.5), walze(0.075, 0.05, 0.035, '#2a2038', (-0.33, 0.23, 0.14), glanz=0.5),
                kegel(0.085, 0.07, '#2a2038', (-0.33, 0.415, 0.14), n=8), ring(0.025, 0.007, '#c8c0e0', (-0.33, 0.47, 0.13), dreh=(math.pi / 2, 0, 0), glanz=1.0)]
    for i in range(4):
        w = i / 4 * math.tau + 0.78
        f.hartR.append(schlauch([(-0.33 + math.cos(w) * 0.06, 0.24, 0.14 + math.sin(w) * 0.06), (-0.33 + math.cos(w) * 0.06, 0.37, 0.14 + math.sin(w) * 0.06)], 0.008, '#2a2038', n=6))
    f.g.append(kugel(0.045, '#a8ff5a', (-0.33, 0.305, 0.14), (1, 1.25, 1)))
    f.hartA += [schlauch([(0.045, -0.72, 0.13), (0.04, -0.3, 0.12), (0.06, 0.34, 0.13)], [0.016, 0.026, 0.02], '#2a2038', glanz=0.5),
                horn((0.06, 0.32, 0.13), (-0.16, 0.5, 0.13), (-0.02, 0.66, 0.13), 0.03, '#b8a8e0', glanz=0.9),
                horn((0.06, 0.32, 0.13), (0.24, 0.45, 0.13), (0.14, 0.62, 0.13), 0.026, '#b8a8e0', glanz=0.9)]
    f.ga.append(kristall(0.055, 0.2, '#c46bff', (0.27 + 0.055, 0.76 + 0.52, 0.15)))
    f.meta['halter'] = dict(schulter=0.27, breit=1.0)
    return f


# ---------- Schmuck der Helden je Rang und Weg ----------
WEGFARBE = dict(berserker=('#b0221c', '#ff6a3a'), waechter=('#3060a8', '#7ad8ff'), scharf=('#226468', '#8affe0'), wild=('#427228', '#b8ff5a'),
                pyro=('#d04e1a', '#ffb83a'), kryo=('#2e62a8', '#a8ecff'), seuche=('#487620', '#9cff4a'), sturmruf=('#5630ac', '#e0c8ff'))


class Schmuck:
    def __init__(self):
        self.r, self.g, self.krone = [], [], []

    def netze(self):
        aus = {}
        for name in ('r', 'g', 'krone'):
            n = Netz()
            for o in getattr(self, name):
                hart(n, o)
            aus[name] = n
        return aus


def rang2(halter):
    """Schulterstücke."""
    s, x = Schmuck(), halter['schulter']
    for v in (-1, 1):
        s.r += [kugel(0.105, '#d0d8ea', (v * x, 0.83, -0.005), (1.15, 0.75, 1.15), glanz=1.0), ring(0.1, 0.017, GOLD, (v * x, 0.8, -0.005), dreh=(0, 0, -v * 0.35), glanz=1.0),
                ring(0.065, 0.012, GOLD, (v * (x + 0.02), 0.875, -0.005), dreh=(0, 0, -v * 0.35), glanz=1.0), kugel(0.028, GOLD, (v * (x + 0.04), 0.91, 0), glanz=1.0)]
    return s


def rang3(halter, weg):
    """Großer Umhang in der Wegfarbe, Amulett und das Zeichen des Weges."""
    s, x = Schmuck(), halter['schulter']
    stoff, licht = WEGFARBE[weg]
    s.r += [tuch(0.5, 0.74, stoff, (0, 0.84, -0.29), bauch=0.13, unten=1.45, zacken=0.07), schlauch([(-x * 0.85, 0.84, -0.16), (0, 0.85, -0.29), (x * 0.85, 0.84, -0.16)], 0.032, GOLD, glanz=1.0),
            ring(0.05, 0.015, GOLD, (0, 0.7, 0.25), dreh=(math.pi / 2, 0, 0), glanz=1.0)]
    for v in (-1, 1):
        s.r.append(schlauch([(v * x * 0.8, 0.86, 0.04), (v * 0.06, 0.76, 0.22), (0, 0.71, 0.25)], 0.014, GOLD, glanz=1.0))
    s.g.append(kristall(0.033, 0.11, licht, (0, 0.7, 0.265)))
    for v in (-1, 1):
        p = (v * (x + 0.08), 0.93, 0)
        if weg == 'berserker':
            s.r.append(horn(p, (v * (x + 0.28), 1.0, 0.02), (v * (x + 0.24), 1.22, 0.06), 0.052, KNOCHEN))
        elif weg == 'waechter':
            s.r.append(flach([(-0.09, 0.1), (0.09, 0.1), (0.09, -0.04), (0, -0.13), (-0.09, -0.04)], 0.035, '#d0d8ea', (v * (x + 0.11), 0.87, 0), (0, v * math.pi / 2, v * 0.3), glanz=1.0))
            s.g.append(kristall(0.026, 0.09, licht, (v * (x + 0.135), 0.875, 0), (0, 0, -v * 0.3)))
        elif weg == 'scharf':
            for k in range(3):
                s.r.append(flach([(-0.02, 0), (0.02, 0), (0.025, 0.16), (0, 0.24), (-0.025, 0.16)], 0.01, '#e8f4f0' if k % 2 else stoff, (p[0], p[1] - 0.02, -0.02 - k * 0.035), (-0.4 - k * 0.25, 0, -v * (0.7 + k * 0.15))))
        elif weg == 'wild':
            s.r.append(horn(p, (v * (x + 0.22), 1.03, 0), (v * (x + 0.19), 1.19, 0.06), 0.034, HOLZ))
            for k in range(3):
                s.r.append(flach([(0, -0.055), (0.035, 0), (0, 0.065), (-0.035, 0)], 0.008, '#8ac84a', (v * (x + 0.13 + k * 0.045), 1.02 + k * 0.06, (k % 2) * 0.04), (0.3, k, -v * 0.8)))
        elif weg == 'pyro':
            for k in range(3):
                s.g.append(horn((v * (x + 0.02 + k * 0.05), 0.92, (k - 1) * 0.05), (v * (x + 0.12 + k * 0.06), 1.02, (k - 1) * 0.06), (v * (x + 0.05 + k * 0.06), 1.16 - k * 0.04, (k - 1) * 0.04), 0.03, '#ff8a2a' if k != 1 else licht))
        elif weg == 'kryo':
            for k in range(3):
                s.r.append(kristall(0.045 - k * 0.007, 0.24 - k * 0.05, '#c8f2ff', (v * (x + 0.06 + k * 0.06), 0.97 - k * 0.04, (k - 1) * 0.035), (0, 0, -v * (0.45 + k * 0.3))))
        elif weg == 'seuche':
            s.r.append(ring(0.045, 0.014, '#2a2038', (v * (x + 0.07), 0.9, 0.02)))
            s.g += [kugel(0.05, licht, (v * (x + 0.07), 0.94, 0.02), (1, 1.2, 1)), kugel(0.022, licht, (v * (x + 0.14), 1.04, 0))]
        else:  # sturmruf
            for k in range(2):
                s.g.append(schlauch([p, (v * (x + 0.19), 1.0 + k * 0.05, -0.04 * k), (v * (x + 0.13), 1.04 + k * 0.08, -0.03), (v * (x + 0.26), 1.17 + k * 0.08, -0.06 * k)], [0.02, 0.017, 0.013, 0.005], licht, n=6))
    return s


def rang4(halter, klasse, weg):
    """Krone und zwei Banner am Umhang."""
    s, x = Schmuck(), halter['schulter']
    stoff, licht = WEGFARBE[weg]
    y = dict(krieger=1.2, waldlaeuferin=1.21, magierin=1.235, hexer=1.2)[klasse]
    R = 0.19 if klasse != 'magierin' else 0.15
    s.r += [ring(R, 0.026, GOLD, (0, y, 0), glanz=1.0)]
    for i in range(8):
        w = i / 8 * math.tau
        h = 0.13 if i % 2 == 0 else 0.08
        s.r.append(stachel((math.sin(w) * R, y, math.cos(w) * R), (math.sin(w) * 0.25, 1, math.cos(w) * 0.25), 0.028, h, GOLD, 1.0))
        if i % 2 == 0:
            s.g.append(kugel(0.022, licht, (math.sin(w) * (R + h * 0.24), y + h + 0.012, math.cos(w) * (R + h * 0.24))))
    for v in (-1, 1):
        s.r.append(tuch(0.15, 0.84, stoff, (v * 0.33, 0.84, -0.33), (0.06, 0, v * 0.24), bauch=0.09, unten=1.5, zacken=0.14))
        s.r.append(kugel(0.042, GOLD, (v * 0.3, 0.85, -0.3), glanz=1.0))
        s.g.append(kristall(0.026, 0.11, licht, (v * (x + 0.05), 0.83, 0.12)))
    return s


def rang5(weg):
    """Lichtschwingen und ein Kranz aus Runen."""
    s = Schmuck()
    # Gedämpft, weil das Spiel Leuchtendes kräftig aufhellt: so bleibt die Farbe satt und der Held sichtbar
    licht = misch(WEGFARBE[weg][1], '#000000', 0.45)
    for v in (-1, 1):
        for i in range(6):
            a = 1.15 - i * 0.34
            l = 0.54 - i * 0.055
            m = (v * (0.26 + math.cos(a) * 0.14), 0.98 + math.sin(a) * 0.14, -0.36 - i * 0.006)
            s.g.append(flach([(0, 0), (l * 0.3, 0.05), (l, 0.012), (l * 0.3, -0.045)], 0.012, licht, m, (0, 0 if v > 0 else math.pi, a), fase=0))
    for i in range(3):
        w = i / 3 * math.tau
        c, sn = math.cos(w) * 0.78, math.sin(w) * 0.78
        s.krone.append(kristall(0.075, 0.27, licht, (c, 0, sn)))
        s.krone.append(ring(0.11, 0.009, licht, (c, 0, sn)))
    s.krone.append(ring(0.78, 0.006, licht, (0, -0.02, 0), n=48, m=6))
    return s


GEGNER = dict(goblin=goblin, ork=ork, schild=schild, elf=elf, troll=troll, schamane=schamane, haeuptling=haeuptling, golem=golem,
              koenigin=koenigin, drachenork=drachenork, wildsau=wildsau, eiswolf=eiswolf, yeti=yeti, frostriesin=frostriesin,
              glutteufel=glutteufel, magma=magma, drache=drache, harpyie=harpyie, sturmritter=sturmritter, titan=titan,
              schemen=schemen, brut=brut, namenlos=namenlos)
HELDEN = dict(krieger=(krieger, ('berserker', 'waechter')), waldlaeuferin=(waldlaeuferin, ('scharf', 'wild')),
              magierin=(magierin, ('pyro', 'kryo')), hexer=(hexer, ('seuche', 'sturmruf')))
