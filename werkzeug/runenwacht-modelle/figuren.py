"""Gegner und Helden im Faltstil: Stelzenbeine, kantige Flächen, je Figur ein übergroßes Merkmal.

Jede Figur: r (Rumpf), b (ein Bein, im Spiel zweimal gesetzt), a (Waffenarm), g/ag (leuchtet).
Die Ankerpunkte (beinX, beinY, arm, gross) nutzt das Spiel zum Bewegen.
"""
import math

from formen import *

TAU = math.tau
# Farben der Konzeptblätter
AST, ASTD, ASTH = '#6e4038', '#4a2a2c', '#946050'  # dürre Glieder
FELS, FELSD = '#b8948c', '#8e6e6c'
HAUT, HAUTB = '#e8ab8c', '#cbb4ba'
ORANGE, ROT, WEIN = '#e0621c', '#b83428', '#7e2638'
LILA, LILAD, ROSA = '#963c8c', '#5c2660', '#b86aa8'
OLIV, OLIVD = '#7a8430', '#525c24'
GOLD, BRONZE = '#e4a93a', '#a86c30'
GIFT, BERN, VIOLETT, EIS, SONNE = '#c6d622', '#f09a1c', '#a83cec', '#a8d8f4', '#f4d232'
BEIN = '#e8ddc4'


class Figur:
    def __init__(self, **meta):
        self.meta = dict(beinX=0.11, beinY=0.6, arm=[0.2, 0.98, 0.0], gross=1)
        self.meta.update(meta)
        self.r, self.b, self.a, self.g, self.ga, self.krone = [], [], [], [], [], []

    def netze(self):
        aus = {}
        for name, liste in (('r', self.r), ('b', self.b), ('a', self.a), ('g', self.g), ('ag', self.ga), ('krone', self.krone)):
            n = Netz()
            for o in liste:
                if name == 'ag':  # am Waffenarm, aber in Figur-Koordinaten angegeben
                    o.um(tuple(-x for x in self.meta['arm']))
                facette(n, o, leucht=name in ('g', 'ag', 'krone'))
            aus[name] = n
        return aus


# ---------- Bausteine ----------
def stab(punkte, radien, c, n=4, **kw):
    """Kantiger, verjüngter Stab entlang von Punkten."""
    p = [Vector(q) for q in punkte]
    if not isinstance(radien, (list, tuple)):
        radien = [radien] * len(p)
    v, f, achse = [], [], None
    for i, q in enumerate(p):
        t = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
        if achse is None:
            achse = t.orthogonal().normalized()
        achse = (achse - t * achse.dot(t)).normalized()
        quer = t.cross(achse)
        for k in range(n):
            w = (k + 0.5) / n * TAU
            v.append(q + (achse * math.cos(w) + quer * math.sin(w)) * radien[i])
    for i in range(len(p) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            f.append([a, b, b + n, a + n])
    f.append([k for k in reversed(range(n))])
    f.append([(len(p) - 1) * n + k for k in range(n)])
    return Form(v, f, c, **kw)


def brocken(r, c, ort=(0, 0, 0), s=(1, 1, 1), n=14, rau=0.24, **kw):
    """Unregelmäßiger Vielflächner."""
    pkt = []
    for i in range(n):  # gleichmäßig verteilt, dann verwackelt
        y = 1 - 2 * (i + 0.5) / n
        q = math.sqrt(1 - y * y)
        w = i * 2.39996 + zufall.random() * 0.7
        rr = r * (1 + (zufall.random() - 0.5) * rau * 2)
        pkt.append((ort[0] + math.cos(w) * q * rr * s[0], ort[1] + y * rr * s[1], ort[2] + math.sin(w) * q * rr * s[2]))
    return huelle(pkt, c, **kw)


def klotz(c, unten, oben, **kw):
    """Vierkant zwischen zwei Rechtecken (x, y, z, halbe Breite, halbe Tiefe)."""
    pkt = []
    for x, y, z, b, t in (unten, oben):
        pkt += [(x - b, y, z - t), (x + b, y, z - t), (x + b, y, z + t), (x - b, y, z + t)]
    return huelle(pkt, c, **kw)


def zacke(a, b, r, c, n=4, **kw):
    """Spitze von a nach b."""
    return stab([a, b], [r, 0.002], c, n=n, **kw)


def leib(c, ringe, n=10, dreh=0.0, **kw):
    """Körper aus Ringen (y, halbe Breite, halbe Tiefe, z): Brustkorb, Taille, Muskelberge."""
    v, f = [], []
    for k, (y, bx, bz, z) in enumerate(ringe):
        for i in range(n):
            w = (i + 0.5 * (k % 2) * dreh) / n * TAU + math.pi / 2
            v.append((math.cos(w) * bx, y, math.sin(w) * bz + z))
    for k in range(len(ringe) - 1):
        for i in range(n):
            a, b, c2, d = k * n + i, k * n + (i + 1) % n, (k + 1) * n + i, (k + 1) * n + (i + 1) % n
            f += [[a, c2, d], [a, d, b]] if dreh else [[a, c2, d, b]]
    f.append([i for i in range(n)])
    f.append([(len(ringe) - 1) * n + i for i in reversed(range(n))])
    kw.setdefault('weich', 55)
    return Form(v, f, c, **kw)


def glied(punkte, radien, c, n=8, **kw):
    """Arm oder Bein: in weichem Bogen durch die Punkte, mit Muskelschwung."""
    p = [Vector(q) for q in punkte]
    aus, r = [], []
    for i in range(len(p) - 1):
        a, b = p[i], p[i + 1]
        m = (a + b) / 2
        quer = Vector((0, 0, 1)) - (b - a).normalized() * (b - a).normalized().z
        aus += [a, m + quer * (b - a).length * 0.035]
        r += [radien[i], max(radien[i], radien[i + 1]) * 1.12]
    aus.append(p[-1])
    r.append(radien[-1])
    kw.setdefault('weich', 62)
    return stab(aus, r, c, n=n, **kw)


def blatt(punkte, c, dicke=0.012, falte=0.16, **kw):
    """Gefaltetes Papier durch Raumpunkte (Fächer um den ersten): jedes Feld bekommt Berg- und Talfalte und helle Schnittkante."""
    p = [Vector(q) for q in punkte]
    nr = Vector((0, 0, 0))
    for i in range(1, len(p) - 1):
        nr += (p[i] - p[0]).cross(p[i + 1] - p[0])
    nr = nr.normalized() if nr.length > 1e-8 else Vector((0, 0, 1))
    # Rand: zwischen je zwei Punkten eine Falte, abwechselnd nach vorn und hinten
    rand, hub = [p[1]], [0.0]
    for i in range(1, len(p) - 1):
        a, b = p[i], p[i + 1]
        weite = min((b - a).length, (a - p[0]).length)
        rand += [(a + b) / 2 + (p[0] - (a + b) / 2) * 0.05, b]
        hub += [weite * falte * (1 if i % 2 else -1), 0.0]
    mitte = [p[0]] + [q + nr * h for q, h in zip(rand, hub)]
    n = len(mitte)
    v = [q + nr * dicke / 2 for q in mitte] + [q - nr * dicke / 2 for q in mitte]
    f, toene = [], []
    for i in range(1, n - 1):
        ton = 1.14 if i % 2 else 0.84
        f += [[0, i, i + 1], [n, n + i + 1, n + i]]
        toene += [ton, ton * 0.92]
    for i in range(n):
        j = (i + 1) % n
        f.append([i, n + i, n + j, j])
        toene.append(1.45)  # die Schnittkante des Papiers ist hell
    kw.setdefault('weich', 1)
    form = Form(v, f, c, **kw)
    form.toene = toene
    return form


def fahne(punkte, breiten, c, quer=(1, 0, 0), knick=0.03):
    """Wehendes Band: folgt den Punkten, wird schmaler, in der Mitte gefalzt."""
    teile = []
    q = Vector(quer).normalized()
    p = [Vector(x) for x in punkte]
    for i in range(len(p) - 1):
        a, b, wa, wb = p[i], p[i + 1], breiten[i], breiten[i + 1]
        vor = Vector((0, 0, knick if i % 2 else -knick))
        vor2 = -vor
        for s in (-1, 1):
            teile.append(blatt([a + vor, a + q * s * wa, b + q * s * wb, b + vor2], c))
    return teile


def auge(liste, leucht, ort, r, iris, schlitz=True, rand=WEIN):
    """Großes Auge: kantige Fassung, leuchtende Iris, Schlitzpupille. Blickt nach +z."""
    x, y, z = ort
    n = 8
    liste.append(huelle([(x + math.cos(i / n * TAU) * r * 1.2, y + math.sin(i / n * TAU) * r * 1.2, z - r * 0.3) for i in range(n)] +
                        [(x + math.cos(i / n * TAU) * r * 1.14, y + math.sin(i / n * TAU) * r * 1.14, z + r * 0.12) for i in range(n)] + [(x, y, z - r)], rand))
    leucht.append(huelle([(x + math.cos((i + 0.5) / n * TAU) * r, y + math.sin((i + 0.5) / n * TAU) * r, z + r * 0.14) for i in range(n)] +
                         [(x + math.cos(i / n * TAU) * r * 0.55, y + math.sin(i / n * TAU) * r * 0.55, z + r * 0.42) for i in range(n)], iris))
    b = r * (0.13 if schlitz else 0.3)
    liste.append(huelle([(x, y + r * 0.72, z + r * 0.42), (x, y - r * 0.72, z + r * 0.42), (x - b, y, z + r * 0.52), (x + b, y, z + r * 0.52), (x, y, z + r * 0.3)], '#1a0c10'))


def augen(leucht, y, z, x, r, c=SONNE):
    """Zwei schmale, leuchtende Schlitzaugen."""
    for s in (-1, 1):
        leucht.append(huelle([(s * (x - r), y - r * 0.35, z), (s * (x + r * 1.3), y + r * 0.6, z - r * 0.3), (s * x, y + r * 0.35, z + r * 0.4), (s * x, y - r * 0.55, z + r * 0.25), (s * x, y, z - r)], c))


def schnabelkopf(f, y, z, gr, haut, kapuze=None, iris=SONNE):
    """Kleiner Vogelschädel mit spitzem Gesicht."""
    f.r.append(huelle([(0, y + gr, z), (-gr * 0.8, y + gr * 0.25, z), (gr * 0.8, y + gr * 0.25, z), (0, y + gr * 0.2, z - gr * 0.9),
                       (-gr * 0.55, y - gr * 0.4, z + gr * 0.3), (gr * 0.55, y - gr * 0.4, z + gr * 0.3), (0, y + gr * 0.45, z + gr * 0.8), (0, y - gr * 0.9, z + gr * 1.1)], haut))
    augen(f.g, y + gr * 0.12, z + gr * 0.62, gr * 0.36, gr * 0.22, iris)
    for s in (-1, 1):  # schräge Brauen machen den Blick
        f.r.append(stab([(s * gr * 0.08, y + gr * 0.24, z + gr * 0.86), (s * gr * 0.42, y + gr * 0.42, z + gr * 0.72), (s * gr * 0.74, y + gr * 0.46, z + gr * 0.3)],
                        [gr * 0.07, gr * 0.1, gr * 0.01], '#3a1c18', n=4))
    f.r.append(zacke((0, y + gr * 0.14, z + gr * 0.8), (0, y - gr * 0.32, z + gr * 1.16), gr * 0.11, haut))
    f.r.append(stab([(-gr * 0.34, y - gr * 0.46, z + gr * 0.62), (0, y - gr * 0.55, z + gr * 0.98), (gr * 0.34, y - gr * 0.46, z + gr * 0.62)], [gr * 0.008, gr * 0.05, gr * 0.008], '#2a1014', n=4))
    if kapuze:
        f.r.append(huelle([(0, y + gr * 1.5, z - gr * 0.2), (-gr * 1.05, y + gr * 0.35, z - gr * 0.1), (gr * 1.05, y + gr * 0.35, z - gr * 0.1),
                           (0, y + gr * 1.05, z + gr * 0.75), (0, y + gr * 0.4, z - gr * 1.7), (-gr * 0.6, y - gr * 0.3, z - gr * 0.6), (gr * 0.6, y - gr * 0.3, z - gr * 0.6), (0, y + gr * 0.45, z)], kapuze))


# ---------- Hände ----------
def finger(liste, wurzel, richt, beuge, c, laenge, dick, kruemm=0.4, glieder=3, nagel=None):
    """Ein Finger aus Gliedern mit Knöcheln, krümmt sich in Richtung 'beuge'."""
    p, d = Vector(wurzel), Vector(richt).normalized()
    b = Vector(beuge)
    pkt, rad = [p.copy()], [dick]
    for i, anteil in enumerate((0.42, 0.33, 0.25)[:glieder]):
        quer = b - d * b.dot(d)
        if quer.length > 1e-6 and i:
            d = (d * math.cos(kruemm) + quer.normalized() * math.sin(kruemm)).normalized()
        lang = laenge * anteil
        pkt += [p + d * lang * 0.55, p + d * lang]
        rad += [dick * (0.8 - i * 0.1), dick * (0.96 - i * 0.17)]
        p = p + d * lang
    rad[-1] = dick * 0.42
    pkt.append(p + d * dick * 0.7)
    rad.append(dick * 0.08)
    liste.append(stab(pkt, rad, c, n=7, weich=62))
    if nagel:
        liste.append(zacke(p - d * dick * 0.2, p + d * dick * 3.2 + b.normalized() * dick * 0.8, dick * 0.55, nagel, n=5))


def hand(liste, wurzel, vor, innen, c, g=0.09, kruemm=0.34, zahl=3, daumen=1, spreiz=1.0, nagel=None):
    """Offene Hand: Ballen, Finger, abgespreizter Daumen. vor: Fingerrichtung, innen: Handfläche."""
    w = Vector(wurzel)
    v = Vector(vor).normalized()
    i = Vector(innen) - v * Vector(innen).dot(v)
    i.normalize()
    q = v.cross(i)
    pkt = []
    for lang, breit, dick in ((-0.08, 0.26, 0.17), (0.34, 0.5, 0.22), (0.72, 0.52, 0.16), (0.88, 0.4, 0.09)):
        for sq in (-1, 1):
            for si in (-1, 1):
                pkt.append(w + v * g * lang + q * sq * g * breit * (1 if si < 0 else 0.86) + i * si * g * dick)
    liste.append(huelle(pkt, c, weich=62))
    for k in range(zahl):
        a = (k - (zahl - 1) / 2) / max(1, zahl - 1) * 2  # -1 .. 1 quer über die Hand
        finger(liste, w + v * g * (0.76 - 0.08 * a * a) + q * a * g * 0.36, v + q * a * 0.2 * spreiz, i, c,
               g * (1.18 - 0.2 * abs(a)), g * 0.155, kruemm, nagel=nagel)
    finger(liste, w + v * g * 0.22 + q * daumen * g * 0.4, v * 0.55 + q * daumen * 0.75 + i * 0.35, i - q * daumen, c, g * 0.82, g * 0.17, kruemm, 2, nagel)


def griff(liste, punkt, achse, zur_hand, r, c, g=0.09, zahl=3, dreh=1, nagel=None):
    """Hand, die einen Schaft umfasst: Ballen auf der Seite zur_hand, die Finger laufen herum. Gibt das Handgelenk zurück."""
    p, a = Vector(punkt), Vector(achse).normalized()
    b = Vector(zur_hand) - a * Vector(zur_hand).dot(a)
    b.normalize()
    q = a.cross(b) * dreh
    d = g * 0.17

    def um(w, hoehe, rand=0.0):
        return p + a * hoehe + (b * math.cos(w) + q * math.sin(w)) * (r + d * 0.8 + rand)

    pkt = []
    for hoehe in (-0.5, 0.5):
        for w, rand in ((-0.5, 0.0), (0.1, 0.0), (0.7, 0.0)):
            pkt += [um(w, hoehe * g, rand), um(w, hoehe * g * 0.86, rand + g * 0.26)]
    liste.append(huelle(pkt, c, weich=62))
    for k in range(zahl):
        h = (k - (zahl - 1) / 2) * g * 0.36
        bahn = [um(0.6 + j * 0.62, h - j * g * 0.015) for j in range(6)]
        liste.append(stab(bahn, [d * 1.05, d * 1.12, d * 0.86, d * 0.98, d * 0.72, d * 0.3], c, n=7, weich=62))
        if nagel:
            liste.append(zacke(bahn[-1], um(4.4, h), d * 0.5, nagel, n=5))
    liste.append(stab([um(-0.3, g * 0.42), um(-1.1, g * 0.5), um(-1.9, g * 0.36), um(-2.4, g * 0.24)], [d * 1.2, d, d * 0.8, d * 0.3], c, n=7, weich=62))
    return p + b * (r + g * 0.32)


def bein(f, x=0.11, y=0.6, c=AST, r=0.042, knie=0.07, fuss=ASTD):
    """Ein Stelzenbein, um die Hüfte gebaut."""
    f.meta.update(beinX=x, beinY=y)
    f.b += [glied([(0, 0.02, 0), (0, -y * 0.48, knie), (0, -y + 0.06, -0.02)], [r * 1.3, r * 0.72, r * 0.42], c),
            zacke((0, -y * 0.46, knie * 0.9), (0, -y * 0.36, knie + r * 2.2), r * 0.7, c),
            huelle([(-r * 1.15, -y, -0.04), (r * 1.15, -y, -0.04), (0, -y, 0.19), (-r * 0.7, -y + 0.075, -0.035), (r * 0.7, -y + 0.075, -0.035), (0, -y + 0.045, 0.08), (0, -y + 0.1, -0.02)], fuss)]


def guertel(f, hy, breit, leder='#3e241e'):
    """Gürtel mit Schnalle und Tasche um die Hüfte, Kragen folgt im Rumpf."""
    f.r.append(leib(leder, [(hy - 0.012, breit * 0.72, 0.064, 0), (hy + 0.012, breit * 0.82, 0.074, 0), (hy + 0.045, breit * 0.66, 0.064, 0)], n=10))
    f.r += [huelle([(-0.035, hy + 0.005, 0.074), (0.035, hy + 0.005, 0.074), (-0.028, hy + 0.045, 0.066), (0.028, hy + 0.045, 0.066), (0, hy + 0.022, 0.095), (0, hy - 0.015, 0.072)], GOLD, glanz=0.8),
            klotz(leder, (breit * 0.66, hy - 0.075, 0.035, 0.028, 0.02), (breit * 0.66, hy - 0.005, 0.03, 0.033, 0.022)),
            brocken(0.009, GOLD, (breit * 0.66, hy - 0.022, 0.058), n=8, rau=0.0, glanz=0.8)]


def riemen(f, hy, sy, breit, leder='#3e241e'):
    """Schräger Brustriemen mit Nieten."""
    h = sy - hy
    weg = [(-breit * 0.82, sy - 0.01, 0.045), (-breit * 0.4, hy + h * 0.76, 0.108), (breit * 0.14, hy + h * 0.46, 0.078), (breit * 0.62, hy + 0.04, 0.05)]
    f.r.append(stab(weg, 0.02, leder, n=4))
    for x, y, z in weg[1:3]:
        f.r.append(brocken(0.015, BRONZE, (x, y, z + 0.018), n=8, rau=0.0, glanz=0.8))


def rumpf(f, c, hy=0.6, sy=1.0, breit=0.14, hals=True):
    """Dürrer Leib mit schmaler Taille und ausladendem Brustkorb."""
    h = sy - hy
    f.r += [leib(c, [(hy - 0.07, breit * 0.3, 0.035, 0), (hy + 0.02, breit * 0.74, 0.062, 0), (hy + h * 0.3, breit * 0.3, 0.034, -0.005),
                     (hy + h * 0.66, breit * 0.8, 0.082, 0.022), (sy - 0.025, breit, 0.08, 0.008), (sy + 0.055, breit * 0.3, 0.036, 0)])]
    guertel(f, hy, breit)
    if hals:
        f.r += [glied([(0, sy, 0), (0, sy + 0.17, 0.06)], [0.044, 0.032], c),
                leib('#5a3430', [(sy + 0.035, 0.066, 0.056, 0.008), (sy + 0.062, 0.05, 0.044, 0.018)], n=10)]


def arm(liste, seite, breit, lang, c, r=0.038, offen=True, ellbogen=-0.04):
    """Langer Arm vom Schultergelenk (0,0,0) nach unten."""
    s = seite
    e, h = (s * breit, -lang * 0.48, ellbogen), (s * breit * 1.35, -lang, 0.08)
    liste += [glied([(0, 0, 0), e, h], [r * 1.15, r * 0.66, r * 0.42], c), zacke(e, (e[0] + s * r * 1.6, e[1] - r, e[2] - r * 1.8), r * 0.62, c)]
    if offen:
        hand(liste, h, (s * 0.12, -1, 0.28), (-s, -0.1, 0.25), c, g=r * 2.7, kruemm=0.42, daumen=-s)
    return h


def arme(f, c, sy=0.98, ab=0.17, lang=0.5, r=0.036, rechts=True, frei=True):
    """Linker Arm fest am Rumpf, rechter (Waffenarm) beweglich. Gibt die Hand des Waffenarms zurück (lokal)."""
    links = []
    arm(links, -1, 0.09, lang, c, r)
    f.r += [o.um((-ab, sy, 0)) for o in links]
    f.meta['arm'] = [ab, sy, 0.0]
    if rechts:
        return arm(f.a, 1, 0.07, lang * 0.82, c, r, offen=frei, ellbogen=-0.03)
    return None


def faust(liste, ort, r, c, rand=None, vor=(0, -0.45, 1), hoch=(0, 1, 0.45), daumen=1):
    """Riesige geballte Faust: Handrücken, vier eingerollte Finger mit Knöcheln, Daumen quer davor."""
    o = Vector(ort)
    v = Vector(vor).normalized()
    u = Vector(hoch) - v * Vector(hoch).dot(v)
    u.normalize()
    q = v.cross(u)

    def p(a, b, c2):
        return o + v * a * r + u * b * r + q * c2 * r

    pkt = []
    for a, br, ho, mitte in ((-0.86, 0.46, 0.4, 0.0), (-0.45, 0.82, 0.66, 0.02), (0.18, 0.86, 0.7, 0.05), (0.46, 0.76, 0.52, 0.05)):
        for sq in (-1, 1):
            pkt += [p(a, mitte + ho, sq * br * 0.62), p(a, mitte + ho * 0.45, sq * br), p(a, mitte - ho * 0.45, sq * br), p(a, mitte - ho * 0.8, sq * br * 0.6)]
    liste.append(huelle(pkt, c, weich=50))
    for k in range(4):
        x = (k - 1.5) * 0.4
        lang = 1 - 0.07 * abs(k - 1.5)
        liste.append(stab([p(0.0, 0.56, x * 0.9), p(0.5 * lang, 0.66, x), p(0.84 * lang, 0.36, x), p(0.9 * lang, -0.12, x), p(0.66, -0.46, x), p(0.3, -0.52, x * 0.9)],
                          [0.2 * r, 0.255 * r, 0.215 * r, 0.23 * r, 0.19 * r, 0.14 * r], c, n=8, weich=62))
    d = daumen
    liste.append(stab([p(-0.55, -0.1, d * 0.72), p(-0.05, -0.34, d * 0.92), p(0.45, -0.52, d * 0.76), p(0.72, -0.6, d * 0.36), p(0.8, -0.58, d * 0.08)],
                      [0.3 * r, 0.27 * r, 0.22 * r, 0.21 * r, 0.11 * r], c, n=8, weich=62))
    if rand:  # Armschiene mit Nieten
        liste.append(stab([p(-1.22, 0, 0), p(-1.1, 0, 0), p(-0.8, 0, 0), p(-0.66, 0, 0)], [0.56 * r, 0.66 * r, 0.62 * r, 0.52 * r], rand, n=10, weich=50))
        for k in range(5):
            w = k / 5 * TAU
            liste.append(brocken(0.075 * r, GOLD, p(-0.95, math.cos(w) * 0.66, math.sin(w) * 0.66), n=8, rau=0.0, glanz=0.8))


def bogen(liste, ort, h, c, sehne=True, pfeil=SONNE, leucht=None):
    x, y, z = ort
    pkt = [(x, y + h * t, z + 0.16 * (1 - abs(t * 2) ** 1.6)) for t in (-0.5, -0.33, -0.15, 0, 0.15, 0.33, 0.5)]
    pkt[0] = (x, y - h * 0.5, z - 0.03)
    pkt[-1] = (x, y + h * 0.5, z - 0.03)
    liste.append(stab(pkt, [0.012, 0.024, 0.034, 0.04, 0.034, 0.024, 0.012], c))
    if sehne:
        liste.append(stab([pkt[0], (x, y, z - 0.09), pkt[-1]], 0.005, BEIN, n=3))
    if leucht is not None:
        leucht += [stab([(x, y, z - 0.09), (x, y, z + 0.34)], 0.012, pfeil, n=3), zacke((x, y, z + 0.32), (x, y, z + 0.47), 0.04, pfeil)]


def flammen(liste, ort, h, c=BERN, n=3):
    """Flammen als gefaltete Papierzungen: Mittelfalz, geknickte Spitze, zwei Töne."""
    x, y, z = ort
    for i in range(n):
        w = (i / max(1, n - 1) - 0.5) if n > 1 else 0
        hh = h * (1 - abs(w) * 0.7)
        m = x + w * h * 0.7
        dreh = 1 if i % 2 == 0 else -1
        v = [(m, y, z), (m - h * 0.17, y + hh * 0.36, z), (m - dreh * h * 0.04, y + hh * 0.66, z), (m + w * h * 0.6 + dreh * h * 0.1, y + hh * 1.08, z),
             (m + h * 0.14, y + hh * 0.5, z), (m + h * 0.1, y + hh * 0.2, z),
             (m, y + hh * 0.42, z + h * 0.13), (m, y + hh * 0.42, z - h * 0.13)]
        f, toene = [], []
        for k in range(6):
            a, b = k, (k + 1) % 6
            f += [[6, a, b], [7, b, a]]
            toene += [1.16 if k < 3 else 0.86] * 2
        form = Form([Vector(q) for q in v], f, c if i % 2 == 0 else ORANGE, weich=1)
        form.toene = toene
        liste.append(form)


def kristall_k(r, h, c, ort, dreh=(0, 0, 0), n=5):
    return dreh_profil([(0.002, -h / 2), (r, -h * 0.12), (r * 0.8, h * 0.2), (0.002, h / 2)], n, c, weich=10, glanz=0.8).um(ort, dreh)


# ---------- Gegner ----------
def goblin():
    """Huscher: geduckt, spitzer Vogelkopf."""
    f = Figur(gross=0.92, schwung=0.85)
    bein(f, 0.11, 0.55, '#8a6a68', 0.036, knie=0.16)
    f.r.append(glied([(0, 0.5, -0.08), (0, 0.66, -0.02), (0, 0.76, 0.1), (0, 0.79, 0.24)], [0.07, 0.085, 0.14, 0.05], '#a88c8a', n=10))
    for i in range(4):  # Rückenwirbel
        f.r.append(zacke((0, 0.72 + i * 0.035 - (i == 3) * 0.02, -0.07 + i * 0.065), (0, 0.84 + i * 0.035 - (i == 3) * 0.02, -0.13 + i * 0.065), 0.022, '#7a5a5a'))
    f.r.append(huelle([(0, 0.95, 0.2), (-0.11, 0.83, 0.2), (0.11, 0.83, 0.2), (0, 0.76, 0.14), (0, 0.9, 0.0), (0, 0.72, 0.5), (-0.05, 0.8, 0.36), (0.05, 0.8, 0.36)], '#c4a8a2'))
    augen(f.g, 0.86, 0.33, 0.055, 0.028)
    for s in (-1, 1):
        f.r += [zacke((s * 0.06, 0.9, 0.2), (s * 0.19, 1.04, -0.02), 0.035, '#8a6a68'), zacke((s * 0.08, 0.72, 0.0), (s * 0.1, 0.86, -0.3), 0.04, '#a88c8a')]
    arme(f, '#8a6a68', sy=0.74, ab=0.14, lang=0.56, r=0.028)
    f.meta['arm'] = [0.14, 0.74, 0.06]
    return f


def ork_leib(f, haut, kopf, mantel, hy=0.62, sy=1.0, faustr=0.13, faustc=FELS):
    bein(f, 0.13, hy, haut, 0.046)
    rumpf(f, haut, hy, sy, 0.19)
    riemen(f, hy, sy, 0.19)
    schnabelkopf(f, sy + 0.2, 0.06, 0.1, kopf, mantel)
    f.r += [blatt([(-0.1, hy + 0.02, 0.07), (0.1, hy + 0.02, 0.07), (0.02, hy - 0.26, 0.09)], WEIN)]
    links = []
    h = arm(links, -1, 0.1, 0.44, haut, 0.042, offen=False)
    faust(links, (h[0], h[1] - faustr * 0.6, h[2]), faustr * 0.95, faustc, ASTD, vor=(0, -1, 0.35), hoch=(-0.5, 0.2, 1), daumen=-1)
    links.append(brocken(faustr * 0.7, faustc, (-0.03, 0.02, 0), n=10))
    f.r += [o.um((-0.22, sy, 0)) for o in links]
    f.meta['arm'] = [0.22, sy, 0.0]
    h = arm(f.a, 1, 0.1, 0.44, haut, 0.042, offen=False)
    faust(f.a, (h[0], h[1] - faustr * 0.6, h[2]), faustr * 0.95, faustc, ASTD, vor=(0, -1, 0.35), hoch=(0.5, 0.2, 1))
    f.a.append(brocken(faustr * 0.7, faustc, (0.03, 0.02, 0), n=10))
    return h


def ork():
    """Schläger: dürr mit schweren Steinfäusten."""
    f = Figur(gross=1.0)
    ork_leib(f, AST, '#b0948c', ROT)
    return f


def troll():
    """Brutriese: winziger Kopf, riesige Felsarme."""
    f = Figur(gross=1.3, schwung=0.5)
    bein(f, 0.17, 0.66, ASTD, 0.055)
    rumpf(f, AST, 0.66, 1.12, 0.22)
    riemen(f, 0.66, 1.12, 0.22)
    schnabelkopf(f, 1.36, 0.08, 0.1, '#c4a8a0', WEIN)
    f.r.append(blatt([(-0.12, 0.7, 0.09), (0.12, 0.7, 0.09), (0.0, 0.3, 0.12)], ROT))
    for s in (-1, 1):
        liste = f.r if s < 0 else f.a
        o = (s * 0.34, 1.14, 0) if s < 0 else (0, 0, 0)
        x0, y0 = o[0], o[1]
        liste += [brocken(0.21, FELS, (x0 + s * 0.06, y0 + 0.03, 0), (1.1, 1, 1), n=16), stab([(x0 + s * 0.1, y0, 0), (x0 + s * 0.2, y0 - 0.3, 0.02)], 0.06, AST)]
        liste.append(brocken(0.19, FELSD, (x0 + s * 0.23, y0 - 0.34, 0.03), (1, 1.15, 1), n=16))
        faust(liste, (x0 + s * 0.29, y0 - 0.68, 0.09), 0.2, FELS, ASTD, vor=(0, -1, 0.35), hoch=(s * 0.5, 0.2, 1), daumen=s)
    f.r.append(stab([(-0.12, 1.08, 0), (-0.34, 1.16, 0)], 0.07, AST))
    f.meta['arm'] = [0.34, 1.14, 0.0]
    return f


def haeuptling():
    f = troll()
    f.meta['gross'] = 1.45
    for i in range(5):
        w = (i - 2) * 0.55
        f.r.append(zacke((math.sin(w) * 0.09, 1.46, 0.08), (math.sin(w) * 0.2, 1.72 - abs(i - 2) * 0.05, 0.02), 0.03, GOLD, glanz=0.6))
    f.r += fahne([(0, 1.16, -0.14), (0, 0.8, -0.3), (0.03, 0.45, -0.34), (0.08, 0.14, -0.46)], [0.24, 0.22, 0.16, 0.02], ROT)
    f.r += [stab([(0.12, 0.9, -0.14), (0.2, 1.9, -0.22)], [0.03, 0.02], ASTD)] + fahne([(0.2, 1.88, -0.22), (0.46, 1.76, -0.24), (0.7, 1.8, -0.3)], [0.09, 0.07, 0.005], ORANGE, quer=(0, 1, 0))
    return f


def schild():
    """Bollwerk: ein Schild, größer als sein Träger."""
    f = Figur(gross=1.05, schwung=0.55)
    bein(f, 0.13, 0.6, AST, 0.044)
    rumpf(f, AST, 0.6, 0.98, 0.15)
    schnabelkopf(f, 1.2, 0.02, 0.1, '#a88880', ASTD)
    h = arme(f, AST, sy=0.96, ab=0.18, lang=0.46, frei=False)
    w = griff(f.a, (0.09, -0.34, 0.066), (0, 1, 0.15), (-0.5, 0, -1), 0.02, AST, g=0.11)
    f.a.append(glied([h, w], [0.03, 0.028], AST))
    um = [(0, 1.34), (-0.36, 1.06), (-0.3, 0.5), (0, 0.14), (0.3, 0.5), (0.36, 1.06)]
    f.r.append(huelle([(x - 0.08, y, 0.26) for x, y in um] + [(x * 0.94 - 0.08, (y - 0.74) * 0.95 + 0.74, 0.32) for x, y in um], GOLD))
    f.r.append(huelle([(x * 0.76 - 0.08, (y - 0.74) * 0.78 + 0.74, 0.32) for x, y in um] + [(-0.08, 0.8, 0.44)], '#8a6a66'))
    f.a += [stab([(0.09, -0.36, 0.06), (0.09, -0.02, 0.12), (0.09, 0.42, 0.18)], 0.02, ASTD), zacke((0.09, 0.4, 0.178), (0.09, 0.62, 0.21), 0.055, BEIN)]
    return f


def elf():
    """Schattenflitzer: weit nach hinten gezogene Kapuze."""
    f = Figur(gross=1.02, schwung=0.95)
    bein(f, 0.1, 0.72, ASTD, 0.03, knie=0.12)
    rumpf(f, '#4a2440', 0.72, 1.05, 0.11, hals=False)
    schnabelkopf(f, 1.14, 0.2, 0.09, '#8a5a70')
    f.r.append(huelle([(0, 1.42, 0.16), (-0.2, 1.16, 0.14), (0.2, 1.16, 0.14), (0, 1.28, 0.38), (0, 1.3, -0.34), (-0.15, 1.04, -0.08), (0.15, 1.04, -0.08)], LILA))
    for x, y1, z1, br in ((0, 0.62, -0.86, 0.14), (-0.2, 0.82, -0.66, 0.09), (0.2, 0.9, -0.6, 0.09)):
        f.r += fahne([(x * 0.6, 1.3, -0.2), (x, 1.18, -0.54), (x * 1.3, y1, z1), (x * 1.5, y1 - 0.34, z1 - 0.06)], [br, br * 0.9, br * 0.6, 0.004], LILA if x == 0 else LILAD)
    h = arme(f, ASTD, sy=1.02, ab=0.14, lang=0.62, r=0.026, frei=False)
    w = griff(f.a, (0.1, -0.53, 0.12), (0.15, -0.2, 1), (-0.6, 1, 0), 0.016, '#8a5a70', g=0.085, nagel=BEIN)
    f.a.append(glied([h, w], [0.018, 0.016], ASTD))
    f.a.append(blatt([(0.09, -0.5, 0.08), (0.11, -0.54, 0.14), (0.14, -0.66, 0.42), (0.09, -0.57, 0.1)], '#d8c8e4', dicke=0.02))
    return f


def schamane():
    """Schattenrufer: hohle Kapuze, schwebende Splitter."""
    f = Figur(gross=1.08, stab=True, schwung=0.5)
    bein(f, 0.09, 0.58, ASTD, 0.032)
    rumpf(f, LILAD, 0.58, 1.0, 0.13, hals=False)
    f.r += [huelle([(0, 1.58, -0.06), (-0.26, 1.34, 0.02), (0.26, 1.34, 0.02), (-0.17, 1.04, 0.14), (0.17, 1.04, 0.14), (0, 1.02, -0.14), (0, 1.3, -0.3), (0, 1.5, 0.2)], LILA),
            huelle([(0, 1.47, 0.215), (-0.16, 1.3, 0.21), (0.16, 1.3, 0.21), (-0.1, 1.11, 0.17), (0.1, 1.11, 0.17), (0, 1.28, 0.05)], '#1c0a22')]
    augen(f.g, 1.3, 0.245, 0.065, 0.03, '#e070ff')
    for s in (-1, 1):
        f.r += fahne([(s * 0.1, 0.68, 0), (s * 0.19, 0.38, -0.04), (s * 0.24, 0.1, -0.1)], [0.08, 0.09, 0.004], LILA)
    for i, (x, y, z) in enumerate(((-0.46, 0.9, 0.1), (-0.54, 1.2, -0.12), (0.52, 1.36, -0.16), (0.4, 0.72, -0.24))):
        f.g.append(blatt([(x, y, z), (x - 0.11, y + 0.06, z), (x - 0.02, y + 0.02, z + 0.05), (x + 0.08, y - 0.09, z)], VIOLETT, dicke=0.03))
    h = arme(f, ASTD, sy=0.98, ab=0.15, lang=0.5, r=0.028, frei=False)
    w = griff(f.a, (0.09, -0.4, 0.09), (0, 1, 0), (-1, 0, -0.5), 0.026, ASTH, g=0.095, nagel=BEIN)
    f.a.append(glied([h, w], [0.022, 0.02], ASTD))
    f.a += [stab([(0.09, -0.92, 0.1), (0.09, -0.4, 0.09), (0.09, 0.42, 0.08)], [0.016, 0.026, 0.02], ASTD)]
    for s in (-1, 1):
        f.a.append(stab([(0.09, 0.4, 0.08), (0.09 + s * 0.13, 0.52, 0.08), (0.09 + s * 0.08, 0.7, 0.08)], [0.022, 0.018, 0.004], ASTH))
    f.ga.append(kristall_k(0.07, 0.22, VIOLETT, (0.24, 1.55, 0.08)))
    return f


def golem_grund(f, S, D, riss, moos=None):
    f.meta.update(beinX=0.2, beinY=0.42, arm=[0.5, 1.02, 0.02], schwung=0.45)
    f.r += [brocken(0.33, S, (0, 0.82, 0), (1.3, 1.0, 0.95), n=20), brocken(0.19, D, (0, 0.5, 0), (1.2, 0.9, 1)), brocken(0.17, S, (0, 1.22, 0.12), n=16),
            brocken(0.22, D, (0.38, 1.04, -0.03)), brocken(0.22, D, (-0.38, 1.04, -0.03)), brocken(0.16, S, (-0.53, 0.72, 0.05), (0.9, 1.2, 0.9)), brocken(0.24, D, (-0.57, 0.38, 0.09), (1, 1.1, 1))]
    f.b += [brocken(0.14, D, (0, -0.08, 0), (1, 1.3, 1)), brocken(0.15, S, (0, -0.31, 0.04), (1.15, 0.75, 1.3))]
    f.a += [brocken(0.17, S, (0.02, -0.26, 0.02), (0.95, 1.2, 0.95)), brocken(0.26, D, (0.05, -0.62, 0.08), (1, 1.15, 1), n=18)]
    augen(f.g, 1.24, 0.29, 0.075, 0.04, riss)
    for pkt in ([(0, 1.0, 0.32), (0.04, 0.84, 0.36), (-0.02, 0.68, 0.33)], [(0.03, 0.85, 0.355), (0.14, 0.95, 0.31), (0.23, 0.92, 0.27)], [(0, 0.8, 0.355), (-0.12, 0.74, 0.32), (-0.19, 0.8, 0.29)]):
        f.g.append(stab(pkt, [0.022, 0.018, 0.006], riss, n=3))
    if moos:
        for x, y, z in ((0.34, 1.22, -0.05), (-0.08, 1.39, 0.08), (-0.44, 1.2, 0)):
            f.r.append(brocken(0.1, moos, (x, y, z), (1.4, 0.45, 1.2)))


def golem():
    f = Figur(gross=1.55)
    golem_grund(f, FELS, FELSD, '#7ae8ff', moos=OLIV)
    f.r += [kristall_k(0.1, 0.46, '#8ad8ff', (0.3, 1.34, -0.14), (-0.4, 0, -0.5)), kristall_k(0.07, 0.3, '#8ad8ff', (0.16, 1.34, -0.24), (-0.6, 0, -0.1))]
    return f


def magma():
    f = Figur(gross=1.3)
    golem_grund(f, '#4e3236', '#321e26', ORANGE)
    flammen(f.g, (0, 1.34, 0.04), 0.3)
    for s in (-1, 1):
        flammen(f.g, (s * 0.4, 1.22, -0.02), 0.24, n=2)
    return f


def koenigin():
    """Nachtkönigin: hoch, schmal, gehörnte Krone."""
    f = Figur(gross=1.45, schwung=0.4)
    bein(f, 0.09, 0.7, ASTD, 0.03)
    rumpf(f, LILAD, 0.7, 1.16, 0.12)
    f.r.append(huelle([(x * r, y, z * r * 0.8) for y, r in ((0.16, 0.36), (0.74, 0.13)) for x, z in [(math.cos(i / 7 * TAU), math.sin(i / 7 * TAU)) for i in range(7)]], LILAD))
    for i in range(7):
        w = i / 7 * TAU
        f.r.append(blatt([(math.cos(w) * 0.34, 0.2, math.sin(w) * 0.28), (math.cos(w + 0.6) * 0.34, 0.2, math.sin(w + 0.6) * 0.28), (math.cos(w + 0.3) * 0.46, 0.0, math.sin(w + 0.3) * 0.38)], LILA))
    f.r.append(huelle([(0, 1.54, 0.02), (-0.09, 1.42, 0.05), (0.09, 1.42, 0.05), (0, 1.3, 0.13), (0, 1.42, -0.09), (0, 1.43, 0.13)], HAUTB))
    augen(f.g, 1.42, 0.135, 0.042, 0.022, '#ff5ae0')
    for s in (-1, 1):
        f.r += [stab([(s * 0.06, 1.5, 0), (s * 0.24, 1.66, -0.04), (s * 0.18, 1.9, -0.02)], [0.04, 0.03, 0.003], ASTD),
                zacke((s * 0.12, 1.18, -0.04), (s * 0.42, 1.52, -0.14), 0.07, LILA)]
        f.r += fahne([(s * 0.1, 1.14, -0.08), (s * 0.34, 0.82, -0.2), (s * 0.48, 0.44, -0.26), (s * 0.66, 0.22, -0.34)], [0.08, 0.14, 0.09, 0.004], LILA)
    for i in range(5):
        w = (i - 2) * 0.45
        f.g.append(zacke((math.sin(w) * 0.08, 1.52, math.cos(w) * 0.08), (math.sin(w) * 0.14, 1.68 - abs(i - 2) * 0.04, math.cos(w) * 0.1), 0.022, '#ff70e0'))
    h = arme(f, ASTD, sy=1.14, ab=0.15, lang=0.6, r=0.027, frei=False)
    w = griff(f.a, (0.09, h[1], 0.096), (0, 1, 0), (-1, 0, -0.5), 0.022, HAUTB, g=0.09, nagel=ASTD)
    f.a.append(glied([h, w], [0.02, 0.018], ASTD))
    f.a.append(stab([(0.09, -1.1, 0.1), (0.09, 0.3, 0.09)], [0.016, 0.026], ASTD))
    for s in (-1, 1):
        f.a.append(stab([(0.09, 0.28, 0.09), (0.09 + s * 0.17, 0.42, 0.09), (0.09 + s * 0.09, 0.66, 0.09)], [0.026, 0.02, 0.003], BRONZE))
    f.ga.append(brocken(0.1, '#e050ff', (0.24, 1.62, 0.09), n=12))
    return f


def drachenork():
    """Kriegsfürst: Felsfäuste, Drachenschädel, Schwingen."""
    f = Figur(gross=1.75, schwung=0.45)
    ork_leib(f, ASTD, BEIN, None, hy=0.68, sy=1.14, faustr=0.19, faustc='#8a5a58')
    f.r += [brocken(0.2, WEIN, (0, 1.0, 0.02), (1.3, 1.1, 0.9)), huelle([(0, 1.56, 0.0), (-0.16, 1.42, 0.04), (0.16, 1.42, 0.04), (0, 1.36, 0.34), (0, 1.48, -0.14), (0, 1.5, 0.22)], BEIN)]
    augen(f.g, 1.43, 0.22, 0.07, 0.035, ORANGE)
    for s in (-1, 1):
        f.r.append(stab([(s * 0.1, 1.46, -0.04), (s * 0.34, 1.6, -0.16), (s * 0.28, 1.88, -0.28)], [0.055, 0.035, 0.003], BEIN))
        pkt = [(s * 0.14, 1.1, -0.14), (s * 0.66, 1.66, -0.42), (s * 1.24, 1.7, -0.5), (s * 1.06, 1.34, -0.5), (s * 1.1, 0.98, -0.44), (s * 0.78, 1.04, -0.4), (s * 0.62, 0.68, -0.36), (s * 0.34, 0.92, -0.24)]
        f.r.append(blatt(pkt, ROT, dicke=0.02))
        for ziel in (2, 4, 6):
            f.r.append(stab([pkt[0], pkt[1], pkt[ziel]], [0.04, 0.03, 0.006], ASTD))
    f.r += fahne([(0, 1.0, -0.14), (0, 0.66, -0.36), (0.02, 0.3, -0.42), (0.1, 0.04, -0.6)], [0.2, 0.2, 0.14, 0.01], WEIN)
    return f


def vierbeiner(f, c, d, y, vorn, hinten):
    f.meta.update(arm=[0, 0, 0], beinY=y)
    for z in (hinten, vorn):
        f.b += [stab([(0, 0.03, z), (0, -y * 0.5, z + (0.09 if z < 0 else -0.04)), (0, -y + 0.04, z + 0.02)], [0.065, 0.038, 0.026], d),
                huelle([(-0.05, -y, z - 0.03), (0.05, -y, z - 0.03), (0, -y, z + 0.12), (0, -y + 0.08, z + 0.01)], ASTD)]


def wildsau():
    """Keiler: ein Berg von Schulter auf dünnen Beinen."""
    f = Figur(gross=1.1, schwung=0.5, beinX=0.19)
    vierbeiner(f, '#a8705c', AST, 0.46, 0.22, -0.34)
    f.r += [brocken(0.38, '#b07460', (0, 0.74, 0.08), (0.95, 1.05, 1), n=20, rau=0.14), brocken(0.24, '#8e5648', (0, 0.58, -0.32), (0.95, 0.95, 1.1)),
            klotz('#a86c58', (0, 0.6, 0.34, 0.16, 0.14), (0, 0.5, 0.62, 0.09, 0.08)), klotz('#d8968a', (0, 0.5, 0.62, 0.095, 0.085), (0, 0.48, 0.7, 0.085, 0.075))]
    augen(f.g, 0.68, 0.5, 0.11, 0.035, ORANGE)
    for s in (-1, 1):
        f.r += [stab([(s * 0.09, 0.45, 0.56), (s * 0.22, 0.44, 0.72), (s * 0.19, 0.66, 0.72)], [0.038, 0.027, 0.003], BEIN),
                zacke((s * 0.14, 0.84, 0.36), (s * 0.3, 1.1, 0.3), 0.07, WEIN)]
    for i in range(8):
        z = 0.34 - i * 0.11
        yy = 1.08 - ((i - 2.5) / 7) ** 2 * 0.55
        f.r.append(zacke((0, yy - 0.1, z), ((i % 2 - 0.5) * 0.14, yy + 0.16, z - 0.14), 0.05, ROT if i % 2 else WEIN))
    f.r.append(zacke((0, 0.66, -0.52), (0.04, 0.84, -0.74), 0.035, ASTD))
    return f


def eiswolf():
    """Origami-Wolf aus Eis."""
    f = Figur(gross=1.05, schwung=0.6, beinX=0.14)
    vierbeiner(f, '#dceefa', '#8ab0d0', 0.56, 0.24, -0.32)
    f.r += [huelle([(0, 0.96, 0.22), (-0.2, 0.76, 0.2), (0.2, 0.76, 0.2), (0, 0.46, 0.22), (0, 0.66, -0.1), (0, 0.8, 0.42)], '#e8f4fc'),
            huelle([(0, 0.82, 0.14), (-0.13, 0.66, 0.0), (0.13, 0.66, 0.0), (0, 0.5, 0.06), (0, 0.72, -0.46), (-0.11, 0.58, -0.38), (0.11, 0.58, -0.38), (0, 0.52, -0.42)], '#a8c8e4'),
            klotz('#f4faff', (0, 0.74, 0.26, 0.12, 0.11), (0, 0.98, 0.46, 0.09, 0.08)),
            huelle([(0, 1.14, 0.46), (-0.13, 0.99, 0.48), (0.13, 0.99, 0.48), (0, 0.9, 0.44), (0, 0.93, 0.86), (-0.05, 0.99, 0.72), (0.05, 0.99, 0.72), (0, 1.07, 0.66)], '#eef8ff')]
    augen(f.g, 1.04, 0.66, 0.066, 0.03, '#40d8ff')
    for s in (-1, 1):
        f.r.append(zacke((s * 0.08, 1.07, 0.46), (s * 0.17, 1.36, 0.36), 0.065, '#8ab0d0'))
    for i in range(5):
        f.r.append(kristall_k(0.05, 0.34 - abs(i - 1.5) * 0.04, EIS, (0, 0.96 - i * 0.05, 0.24 - i * 0.15), (-0.75, 0, 0)))
    f.r += fahne([(0, 0.7, -0.42), (0, 0.86, -0.7), (0.03, 0.82, -0.98)], [0.09, 0.11, 0.004], '#c8e4f8')
    return f


def yeti():
    """Riesige Fäuste in Schneeweiß."""
    f = Figur(gross=1.35, schwung=0.5)
    bein(f, 0.17, 0.56, '#8aa4c4', 0.06)
    f.r += [brocken(0.36, '#eef4fc', (0, 0.94, -0.02), (1.15, 1.05, 0.95), n=24, rau=0.2), brocken(0.2, '#dce8f6', (0, 0.6, 0), (1.1, 0.9, 0.9)),
            brocken(0.15, '#7890b0', (0, 1.26, 0.24), (1, 0.95, 0.7))]
    augen(f.g, 1.29, 0.35, 0.06, 0.03, '#50e0ff')
    for s in (-1, 1):
        f.r.append(stab([(s * 0.1, 1.34, 0.18), (s * 0.34, 1.44, 0.16), (s * 0.3, 1.72, 0.22)], [0.055, 0.035, 0.003], '#8a98b8'))
        for k in range(3):
            f.r.append(zacke((s * (0.26 + k * 0.05), 1.14 - k * 0.14, -0.1), (s * (0.5 + k * 0.03), 0.92 - k * 0.14, -0.18), 0.09, '#ffffff'))
    links = []
    faust(links, (-0.2, -0.52, 0.08), 0.21, '#e4eefa', '#8aa4c4', vor=(0, -1, 0.35), hoch=(-0.5, 0.2, 1), daumen=-1)
    links += [stab([(0, 0, 0), (-0.14, -0.24, 0), (-0.19, -0.42, 0.06)], [0.1, 0.09, 0.08], '#e4eefa')]
    f.r += [o.um((-0.36, 1.06, 0)) for o in links]
    faust(f.a, (0.2, -0.52, 0.08), 0.21, '#e4eefa', '#8aa4c4', vor=(0, -1, 0.35), hoch=(0.5, 0.2, 1))
    f.a.append(stab([(0, 0, 0), (0.14, -0.24, 0), (0.19, -0.42, 0.06)], [0.1, 0.09, 0.08], '#e4eefa'))
    f.meta['arm'] = [0.36, 1.06, 0.0]
    return f


def frostriesin():
    f = Figur(gross=1.7, schwung=0.4)
    bein(f, 0.1, 0.74, '#5a84b4', 0.036)
    rumpf(f, '#4a7ab0', 0.74, 1.24, 0.14)
    for s in (-1, 1):
        f.r += fahne([(s * 0.09, 0.82, 0.04), (s * 0.2, 0.52, 0.02), (s * 0.28, 0.14, -0.04)], [0.09, 0.12, 0.004], '#8ac0ea')
    f.r += fahne([(0, 1.22, -0.1), (0, 0.86, -0.28), (0.02, 0.44, -0.34), (0.08, 0.12, -0.48)], [0.18, 0.22, 0.18, 0.01], '#6aa0d4')
    f.r.append(huelle([(0, 1.62, 0.02), (-0.1, 1.5, 0.06), (0.1, 1.5, 0.06), (0, 1.37, 0.14), (0, 1.5, -0.1), (0, 1.51, 0.14)], '#cfe8fa'))
    augen(f.g, 1.5, 0.147, 0.046, 0.024, '#30c8ff')
    f.r += fahne([(0, 1.6, -0.06), (0, 1.36, -0.18), (0, 1.02, -0.2), (0, 0.76, -0.26)], [0.12, 0.14, 0.08, 0.004], '#eef8ff')
    for i in range(7):
        w = (i - 3) * 0.38
        f.r.append(kristall_k(0.035, 0.34 - abs(i - 3) * 0.05, '#bfeeff', (math.sin(w) * 0.13, 1.72 - abs(i - 3) * 0.03, math.cos(w) * 0.07), (0, 0, -math.sin(w) * 0.5)))
    for s in (-1, 1):
        for k in range(3):
            f.r.append(kristall_k(0.085 - k * 0.012, 0.5 - k * 0.1, EIS, (s * (0.24 + k * 0.11), 1.3 - k * 0.04, -0.05 * k), (0, 0, -s * (0.5 + k * 0.3))))
    h = arme(f, '#8ab4dc', sy=1.22, ab=0.17, lang=0.62, r=0.034, frei=False)
    w = griff(f.a, (0.09, h[1], 0.112), (0, 1, 0), (-1, 0, -0.5), 0.026, '#a8ccec', g=0.11)
    f.a.append(glied([h, w], [0.028, 0.024], '#8ab4dc'))
    f.a += [stab([(0.09, -1.14, 0.12), (0.09, 0.34, 0.1)], [0.018, 0.032], '#e4f8ff', glanz=0.9), kristall_k(0.15, 0.7, EIS, (0.09, 0.66, 0.1))]
    for s in (-1, 1):
        f.a.append(kristall_k(0.07, 0.38, '#c8f2ff', (0.09 + s * 0.14, 0.46, 0.1), (0, 0, -s * 0.65)))
    f.ga.append(kristall_k(0.045, 0.24, '#d0f6ff', (0.26, 1.88, 0.22)))
    return f


def glutteufel():
    """Kleiner Körper, Kopf aus Flammen."""
    f = Figur(gross=0.95, schwung=0.85)
    bein(f, 0.1, 0.5, '#7a2420', 0.034, knie=0.13)
    rumpf(f, '#a8322a', 0.5, 0.84, 0.12)
    f.r.append(huelle([(0, 1.2, 0.0), (-0.17, 1.04, 0.04), (0.17, 1.04, 0.04), (0, 0.9, 0.16), (0, 1.04, -0.13), (0, 1.06, 0.17)], '#d8462c'))
    augen(f.g, 1.07, 0.17, 0.07, 0.034)
    flammen(f.g, (0, 1.17, -0.01), 0.36)
    for s in (-1, 1):
        f.r.append(stab([(s * 0.11, 1.1, 0), (s * 0.27, 1.18, -0.02), (s * 0.25, 1.38, 0.04)], [0.035, 0.022, 0.003], ASTD))
        pkt = [(s * 0.07, 0.82, -0.08), (s * 0.34, 1.02, -0.22), (s * 0.58, 0.92, -0.26), (s * 0.44, 0.76, -0.24), (s * 0.46, 0.54, -0.22), (s * 0.24, 0.66, -0.16)]
        f.r.append(blatt(pkt, ROT))
    f.r.append(stab([(0, 0.48, -0.08), (0.02, 0.3, -0.34), (0.1, 0.42, -0.52)], [0.028, 0.02, 0.012], '#a8322a'))
    f.r.append(zacke((0.1, 0.4, -0.5), (0.13, 0.58, -0.58), 0.055, ASTD))
    h = arme(f, '#8a2a24', sy=0.82, ab=0.14, lang=0.44, r=0.028, frei=False)
    w = griff(f.a, (0.09, h[1], 0.09), (0, 1, 0), (-1, 0, -0.5), 0.018, '#a8322a', g=0.085, nagel=ASTD)
    f.a.append(glied([h, w], [0.022, 0.02], '#8a2a24'))
    f.a.append(stab([(0.09, -0.56, 0.08), (0.09, 0.16, 0.1)], 0.016, ASTD))
    for s in (-1, 0, 1):
        f.a.append(stab([(0.09, 0.14, 0.1), (0.09 + s * 0.09, 0.18, 0.1), (0.09 + s * 0.08, 0.34 + (s == 0) * 0.08, 0.1)], [0.018, 0.014, 0.002], BERN))
    return f


def drache():
    """Aschendrache: gefaltete Schwingen."""
    f = Figur(gross=1.9, beinX=0.2, beinY=0.76, arm=[0, 0, 0], fluegel=True)
    R, RD, B = '#b0382a', '#6e2224', '#e8962e'
    f.r += [huelle([(0, 0.95, 0.1), (-0.27, 0.66, 0.16), (0.27, 0.66, 0.16), (0, 0.36, 0.1), (0, 0.7, 0.5), (-0.17, 0.66, -0.4), (0.17, 0.66, -0.4), (0, 0.46, -0.36)], R),
            huelle([(-0.19, 0.5, 0.3), (0.19, 0.5, 0.3), (0, 0.33, 0.14), (-0.13, 0.46, -0.2), (0.13, 0.46, -0.2), (0, 0.62, 0.44)], B),
            stab([(0, 0.74, 0.36), (0, 1.0, 0.56), (0, 1.16, 0.66)], [0.17, 0.11, 0.09], R),
            huelle([(0, 1.36, 0.66), (-0.17, 1.2, 0.7), (0.17, 1.2, 0.7), (0, 1.06, 0.66), (0, 1.08, 1.16), (-0.07, 1.16, 1.04), (0.07, 1.16, 1.04), (0, 1.27, 0.94)], R),
            stab([(0, 0.62, -0.34), (0, 0.52, -0.76), (0.1, 0.5, -1.1), (0.04, 0.66, -1.42)], [0.17, 0.1, 0.055, 0.015], R),
            huelle([(0.04, 0.66, -1.38), (0.18, 0.7, -1.52), (0.04, 0.82, -1.66), (-0.1, 0.7, -1.52), (0.04, 0.62, -1.52)], B)]
    augen(f.g, 1.24, 0.9, 0.09, 0.045)
    for s in (-1, 1):
        f.r += [stab([(s * 0.08, 1.3, 0.68), (s * 0.22, 1.46, 0.46), (s * 0.2, 1.6, 0.18)], [0.05, 0.032, 0.002], BEIN),
                stab([(s * 0.2, 0.56, 0.24), (s * 0.3, 0.36, 0.34), (s * 0.24, 0.14, 0.24)], [0.085, 0.05, 0.03], RD),
                stab([(s * 0.2, 0.58, -0.24), (s * 0.32, 0.38, -0.16), (s * 0.26, 0.14, -0.3)], [0.11, 0.06, 0.035], RD)]
        for z in (0.24, -0.3):
            for i in range(3):
                f.r.append(zacke((s * 0.25, 0.14, z), (s * 0.25 + (i - 1) * 0.08, 0.06, z + 0.14), 0.022, BEIN))
    for i in range(9):
        z = 0.34 - i * 0.15
        yy = 0.93 if z > -0.2 else 0.86 + (z + 0.2) * 0.4
        f.r.append(zacke((0, yy - 0.08, z), (0, yy + 0.2 - i * 0.012, z - 0.13), 0.055, B))
    # Schwinge: liegt in x, wird im Spiel gespiegelt und schlägt um die z-Achse
    pkt = [(0.0, 0.03, 0.14), (0.46, 0.2, 0.34), (1.04, 0.14, 0.3), (1.34, 0.02, -0.3), (1.02, 0.07, -0.18), (0.86, 0.02, -0.56), (0.62, 0.08, -0.3), (0.4, 0.02, -0.5), (0.22, 0.05, -0.26), (0.02, 0.0, -0.34)]
    f.b.append(blatt(pkt, '#d85428', dicke=0.018))
    f.b.append(stab([pkt[0], pkt[1], pkt[2]], [0.055, 0.04, 0.02], RD))
    for i, k in ((2, 3), (1, 5), (1, 7)):
        f.b.append(stab([pkt[i], pkt[k]], [0.028, 0.006], RD))
    return f


def harpyie():
    """Bollenblick mit Flügeln: ein Auge, das fliegt."""
    f = Figur(gross=1.1, beinX=0.1, beinY=0.62, arm=[0, 0, 0], fluegel=True)
    f.r += [brocken(0.25, WEIN, (0, 1.0, -0.06), (1.05, 1, 0.9), n=16), klotz(AST, (0, 0.6, 0, 0.07, 0.05), (0, 0.82, -0.02, 0.09, 0.07))]
    auge(f.r, f.g, (0, 1.02, 0.17), 0.19, BERN)
    for s in (-1, 1):
        f.r += [zacke((s * 0.14, 1.18, 0), (s * 0.4, 1.4, -0.1), 0.05, ROSA), zacke((s * 0.18, 1.0, 0), (s * 0.42, 1.06, -0.2), 0.04, BERN),
                stab([(s * 0.06, 0.62, 0), (s * 0.09, 0.42, 0.1), (s * 0.08, 0.2, 0.02)], [0.028, 0.02, 0.014], ASTD)]
        for i in range(3):
            f.r.append(zacke((s * 0.08, 0.2, 0.02), (s * 0.08 + (i - 1) * 0.06, 0.08, 0.1), 0.016, BEIN))
    f.r += fahne([(0, 0.82, -0.14), (0.02, 0.6, -0.34), (0.0, 0.3, -0.4)], [0.12, 0.1, 0.004], ROSA)
    f.b.append(stab([(0.0, 0.0, 0.06), (0.36, 0.1, 0.12), (0.66, 0.05, 0.04)], [0.04, 0.03, 0.01], ASTD))
    for i in range(8):
        x = 0.06 + i * 0.1
        l = 0.34 + math.sin(i / 7 * 2.4) * 0.2
        f.b.append(blatt([(x - 0.06, 0.05, 0.08), (x + 0.07, 0.07, 0.1), (x + 0.04 + i * 0.03, -0.02, 0.08 - l)], LILA if i % 2 else ROSA))
    return f


def sturmritter():
    f = Figur(gross=1.22, schwung=0.55)
    ST, STD = '#98a4c8', '#525a7c'
    bein(f, 0.13, 0.64, STD, 0.046)
    f.b.append(huelle([(-0.06, -0.24, 0.1), (0.06, -0.24, 0.1), (0, -0.14, 0.15), (0, -0.36, 0.12), (0, -0.24, 0.04)], ST, glanz=0.8))
    rumpf(f, STD, 0.64, 1.08, 0.16)
    f.r += [huelle([(0, 1.16, 0.1), (-0.21, 1.02, 0.08), (0.21, 1.02, 0.08), (0, 0.82, 0.14), (0, 1.0, 0.2), (0, 1.0, -0.12)], ST, glanz=0.8),
            huelle([(0, 1.52, -0.02), (-0.14, 1.36, 0.04), (0.14, 1.36, 0.04), (-0.08, 1.18, 0.1), (0.08, 1.18, 0.1), (0, 1.34, 0.19), (0, 1.3, -0.14)], ST, glanz=0.9)]
    f.g.append(stab([(-0.09, 1.34, 0.17), (0, 1.33, 0.2), (0.09, 1.34, 0.17)], 0.016, SONNE, n=3))
    for s in (-1, 1):
        f.r += [brocken(0.14, ST, (s * 0.27, 1.1, 0), (1.2, 0.85, 1), n=10, glanz=0.8), zacke((s * 0.3, 1.14, 0), (s * 0.54, 1.36, -0.04), 0.05, GOLD, glanz=0.8)]
    f.r += [stab([(0, 1.46, -0.02), (0, 1.66, -0.12), (0, 1.62, -0.36)], [0.06, 0.04, 0.004], SONNE)]
    f.r += fahne([(0, 1.06, -0.12), (0, 0.76, -0.3), (0.02, 0.4, -0.34), (0.08, 0.16, -0.48)], [0.17, 0.18, 0.13, 0.01], '#4a5aa8')
    h = arme(f, STD, sy=1.06, ab=0.2, lang=0.5, r=0.042, frei=False)
    w = griff(f.a, (0.09, -0.375, h[2] + 0.01), (0, 0.11, 1), (-1, 0.5, 0), 0.028, ST, g=0.115)
    f.a.append(glied([h, w], [0.034, 0.03], STD))
    f.a += [stab([(0.09, -0.5, -0.34), (0.09, -0.36, 0.72)], [0.02, 0.04], STD), zacke((0.09, -0.36, 0.7), (0.09, -0.32, 1.12), 0.085, '#e8ecff', glanz=1.0)]
    f.a += fahne([(0.09, -0.38, 0.56), (0.09, -0.56, 0.4), (0.1, -0.66, 0.18)], [0.08, 0.06, 0.004], SONNE, quer=(0, 0.6, 1))
    f.ga.append(zacke((0.29, 0.72, 1.06), (0.29, 0.74, 1.24), 0.035, SONNE))
    return f


def titan():
    """Sturmtitan: Hammer so groß wie ein Haus."""
    f = Figur(gross=1.7, schwung=0.4)
    P, B = '#d8d4ee', '#4a5298'
    bein(f, 0.18, 0.7, B, 0.062)
    rumpf(f, B, 0.7, 1.24, 0.24)
    f.r += [huelle([(0, 1.34, 0.12), (-0.3, 1.18, 0.1), (0.3, 1.18, 0.1), (0, 0.9, 0.18), (0, 1.14, 0.27), (0, 1.14, -0.16)], P, glanz=0.8)]
    schnabelkopf(f, 1.46, 0.06, 0.11, P)
    f.r += fahne([(0, 1.3, -0.16), (0, 0.92, -0.38), (0.02, 0.46, -0.46), (0.1, 0.1, -0.64)], [0.28, 0.3, 0.22, 0.02], B)
    for i in range(7):
        w = (i - 3) * 0.42
        f.g.append(zacke((math.sin(w) * 0.09, 1.56, 0.04), (math.sin(w) * 0.26, 1.86 - abs(i - 3) * 0.05, -0.04), 0.035, SONNE))
    for s in (-1, 1):
        f.r.append(brocken(0.22, P, (s * 0.42, 1.28, 0), (1.15, 0.85, 1.1), n=14, glanz=0.8))
        f.g.append(kristall_k(0.08, 0.46, SONNE, (s * 0.54, 1.52, -0.04), (0, 0, -s * 0.5)))
    f.g.append(kristall_k(0.09, 0.26, SONNE, (0, 1.06, 0.28)))
    links = []
    arm(links, -1, 0.14, 0.62, B, 0.07, offen=False)
    faust(links, (-0.2, -0.68, 0.08), 0.14, P)
    f.r += [o.um((-0.42, 1.24, 0)) for o in links]
    h = arm(f.a, 1, 0.08, 0.56, B, 0.07, offen=False)
    f.meta['arm'] = [0.42, 1.24, 0.0]
    w = griff(f.a, (h[0], h[1] - 0.012, 0.16), (0, 0.07, 1), (-1, 0.6, 0), 0.05, P, g=0.17)
    f.a.append(glied([h, w], [0.05, 0.045], B))
    f.a += [stab([(h[0], h[1] - 0.06, -0.24), (h[0], h[1] + 0.02, 0.86)], 0.05, ASTD),
            klotz(P, (h[0], h[1] - 0.2, 0.9, 0.2, 0.22), (h[0], h[1] + 0.26, 0.9, 0.2, 0.22), glanz=0.8),
            klotz(GOLD, (h[0], h[1] - 0.21, 0.9, 0.22, 0.06), (h[0], h[1] + 0.27, 0.9, 0.22, 0.06), glanz=0.8)]
    for s in (-1, 1):
        f.ga.append(zacke((0.42 + h[0] + s * 0.2, 1.24 + h[1] + 0.03, 0.9), (0.42 + h[0] + s * 0.42, 1.24 + h[1] + 0.1, 0.9), 0.07, SONNE))
    return f


def schemen():
    """Schwebende Kapuze ohne Beine."""
    f = Figur(gross=1.15, beinX=0, beinY=0)
    f.r += [huelle([(0, 1.56, -0.04), (-0.25, 1.34, 0.02), (0.25, 1.34, 0.02), (-0.16, 1.05, 0.14), (0.16, 1.05, 0.14), (0, 1.04, -0.16), (0, 1.32, -0.34), (0, 1.48, 0.21)], LILAD),
            huelle([(0, 1.45, 0.225), (-0.15, 1.3, 0.22), (0.15, 1.3, 0.22), (-0.09, 1.13, 0.18), (0.09, 1.13, 0.18), (0, 1.28, 0.05)], '#0e0618'),
            klotz(LILAD, (0, 0.5, 0, 0.08, 0.06), (0, 1.08, 0, 0.18, 0.11))]
    augen(f.g, 1.3, 0.255, 0.062, 0.032, '#7af0ff')
    for i in range(7):
        w = i / 7 * TAU
        f.r += fahne([(math.cos(w) * 0.09, 0.7, math.sin(w) * 0.07), (math.cos(w) * 0.2, 0.4, math.sin(w) * 0.16), (math.cos(w + 0.5) * 0.14, 0.04 + (i % 3) * 0.1, math.sin(w + 0.5) * 0.12)],
                     [0.08, 0.07, 0.003], LILA if i % 2 else LILAD, quer=(-math.sin(w), 0, math.cos(w)))
    arme(f, '#2e1844', sy=1.04, ab=0.18, lang=0.56, r=0.03)
    f.g.append(kristall_k(0.045, 0.18, VIOLETT, (0, 0.88, 0.17)))
    return f


def brut():
    """Giftbläher: dürre Beine, praller Sack."""
    f = Figur(gross=1.2, beinX=0.24, beinY=0.56, arm=[0, 0, 0], schwung=0.3, beinSpiegel=True)
    for z in (-0.3, 0.02, 0.32):
        f.b += [stab([(-0.04, 0.02, z * 0.5), (0.26, 0.2, z * 1.2), (0.42, -0.52, z * 1.7)], [0.05, 0.034, 0.008], AST), brocken(0.048, ASTD, (0.26, 0.2, z * 1.2), n=8)]
    f.r += [brocken(0.2, ASTD, (0, 0.62, 0.24), (1.1, 0.9, 1)), brocken(0.14, AST, (0, 0.66, -0.08), (1.2, 0.8, 1.6))]
    f.g.append(brocken(0.4, GIFT, (0, 1.04, -0.26), (1, 1, 1), n=34, rau=0.04))
    for i in range(4):
        w = i * 1.571 + 0.78
        f.r.append(stab([(math.cos(w) * 0.2, 0.68, -0.26 + math.sin(w) * 0.2), (math.cos(w) * 0.42, 1.0, -0.26 + math.sin(w) * 0.42), (math.cos(w) * 0.24, 1.38, -0.26 + math.sin(w) * 0.24)], [0.05, 0.034, 0.005], ASTD))
    schnabelkopf(f, 0.76, 0.42, 0.12, '#b0948c', OLIVD)
    for s in (-1, 1):
        f.r.append(stab([(s * 0.08, 0.64, 0.44), (s * 0.18, 0.46, 0.62), (s * 0.05, 0.36, 0.66)], [0.038, 0.026, 0.003], BEIN))
    return f


def namenlos():
    """Der Namenlose: ein Auge, größer als jeder Turm, auf Stelzen."""
    f = Figur(gross=1.75, beinX=0.16, beinY=0.84, arm=[0.34, 1.2, 0.0], schwung=0.25)
    bein(f, 0.16, 0.84, '#2a1834', 0.05, knie=0.14, fuss='#1c1024')
    f.r += [klotz('#2a1834', (0, 0.8, 0, 0.14, 0.09), (0, 1.3, 0, 0.3, 0.15)), brocken(0.4, LILAD, (0, 1.68, -0.1), (1.08, 1, 0.85), n=22)]
    auge(f.r, f.g, (0, 1.68, 0.24), 0.3, '#d048ff', rand='#3a1a48')
    for s in (-1, 1):
        f.r += [stab([(s * 0.28, 1.9, -0.04), (s * 0.62, 2.1, -0.12), (s * 0.5, 2.52, -0.04)], [0.09, 0.055, 0.003], LILA),
                zacke((s * 0.36, 1.66, -0.06), (s * 0.8, 1.66, -0.16), 0.08, ROSA)]
        f.r += fahne([(s * 0.2, 1.34, -0.08), (s * 0.52, 0.98, -0.2), (s * 0.7, 0.52, -0.24), (s * 0.98, 0.3, -0.3)], [0.12, 0.2, 0.13, 0.005], LILA)
    f.r += fahne([(0, 1.3, -0.14), (0, 0.82, -0.36), (0.04, 0.4, -0.44), (0.1, 0.06, -0.62)], [0.22, 0.26, 0.18, 0.01], LILAD)
    links = []
    arm(links, -1, 0.2, 0.86, '#2a1834', 0.05)
    f.r += [o.um((-0.34, 1.2, 0)) for o in links]
    arm(f.a, 1, 0.16, 0.8, '#2a1834', 0.05)
    for i in range(8):
        w = i / 8 * TAU
        f.g.append(kristall_k(0.06, 0.28 + (i % 3) * 0.06, '#c870ff', (math.cos(w) * 0.82, 2.14 + math.sin(w * 2) * 0.12, math.sin(w) * 0.82), (0, 0, math.cos(w) * 0.3)))
    return f


# ---------- Helden: ein Modell je Rang, das Merkmal wächst mit ----------
WEGFARBE = dict(berserker=('#b0221c', '#ff6a3a'), waechter=('#3466b0', '#6ad0ff'), scharf=('#246a6e', '#6af0d0'), wild=('#4a7a2a', '#a8f04a'),
                pyro=('#d04e1a', '#ffb020'), kryo=('#3468b0', '#90dcff'), seuche=('#4e7e22', '#90f040'), sturmruf=('#5c34b4', '#c8a8ff'))


def schmuck(f, rang, weg, y, z=0.0, breit=0.2):
    """Gemeinsames ab Rang 4 und 5: Wimpel am Rücken, kreisende Splitter."""
    stoff, licht = WEGFARBE.get(weg, ('#000000', '#000000'))
    if rang >= 4:
        for s in (-1, 1):
            f.r += [stab([(s * breit * 0.7, y - 0.3, z - 0.12), (s * (breit + 0.14), y + 0.62, z - 0.26)], [0.022, 0.014], BRONZE),
                    zacke((s * (breit + 0.14), y + 0.6, z - 0.26), (s * (breit + 0.16), y + 0.74, z - 0.28), 0.035, GOLD, glanz=0.8)]
            f.r += fahne([(s * (breit + 0.14), y + 0.56, z - 0.26), (s * (breit + 0.3), y + 0.3, z - 0.32), (s * (breit + 0.38), y - 0.02, z - 0.36)], [0.08, 0.075, 0.004], stoff)
    if rang >= 5:
        for i in range(4):
            w = i * 1.571
            f.krone.append(kristall_k(0.06, 0.24, licht, (math.cos(w) * 0.72, 0.06 * (i % 2), math.sin(w) * 0.72)))


def krieger(rang, weg):
    """Brom: Fäuste und Schultern wachsen ins Riesige."""
    f = Figur(gross=1.0, schwung=0.6)
    stoff = WEGFARBE[weg][0] if weg else ROT
    t = (rang - 1) / 4
    fr = 0.21 + t * 0.14
    bart = ORANGE
    bein(f, 0.11, 0.66, '#5a3430', 0.04, knie=0.03, fuss='#7a4a30')
    rumpf(f, '#6e3c34', 0.66, 1.06, 0.17, hals=False)
    f.r += [klotz(GOLD, (0, 0.66, 0, 0.14, 0.085), (0, 0.72, 0, 0.13, 0.08), glanz=0.7), blatt([(-0.09, 0.68, 0.09), (0.09, 0.68, 0.09), (0.03, 0.34, 0.11)], stoff)]
    hy = 1.36
    f.r.append(huelle([(0, hy + 0.14, 0), (-0.11, hy + 0.06, 0.04), (0.11, hy + 0.06, 0.04), (-0.09, hy - 0.07, 0.07), (0.09, hy - 0.07, 0.07), (0, hy + 0.04, -0.11), (0, hy + 0.06, 0.14)], HAUT))
    f.r.append(huelle([(0, hy + 0.08, 0.12), (-0.035, hy + 0.01, 0.13), (0.035, hy + 0.01, 0.13), (0, hy + 0.0, 0.2), (0, hy + 0.02, 0.1)], '#e89878'))
    for s in (-1, 1):
        f.r.append(stab([(s * 0.012, hy + 0.09, 0.15), (s * 0.075, hy + 0.12, 0.13), (s * 0.15, hy + 0.14, 0.07)], [0.024, 0.022, 0.003], bart))
        f.r.append(huelle([(s * 0.03, hy + 0.065, 0.14), (s * 0.085, hy + 0.075, 0.12), (s * 0.055, hy + 0.04, 0.14), (s * 0.055, hy + 0.06, 0.11)], '#3a2420'))
        f.r.append(stab([(s * 0.02, hy - 0.005, 0.17), (s * 0.12, hy - 0.04, 0.17), (s * 0.2, hy - 0.02, 0.12)], [0.035, 0.028, 0.002], bart))
    f.r += [huelle([(-0.11, hy - 0.01, 0.08), (0.11, hy - 0.01, 0.08), (0, hy - 0.02, 0.21), (-0.13, hy - 0.16, 0.19), (0.13, hy - 0.16, 0.19), (0, hy - 0.33, 0.27), (0, hy - 0.16, 0.08)], bart),
            stab([(0, hy - 0.28, 0.27), (0.025, hy - 0.4, 0.33), (-0.02, hy - 0.52, 0.34), (0, hy - 0.64, 0.3)], [0.06, 0.055, 0.042, 0.004], '#c84e18', n=5),
            klotz(GOLD, (0.02, hy - 0.45, 0.335, 0.052, 0.052), (0.01, hy - 0.41, 0.33, 0.052, 0.052), glanz=0.8),
            stab([(0, hy + 0.1, 0.03), (0, hy + 0.3, -0.04), (0, hy + 0.3, -0.2), (0, hy + 0.16, -0.32)], [0.085, 0.066, 0.036, 0.003], stoff, n=5)]
    g = fr
    for s in (-1, 1):
        liste = f.r if s < 0 else f.a
        o = Vector((s * 0.27, 1.13, 0)) if s < 0 else Vector((0, 0, 0))
        def an(x, y, z, o=o, s=s):
            return (o.x + s * x, o.y + y, o.z + z)
        tief = -g * 0.36 if s < 0 else g * 0.42  # der eine Unterarm liegt über dem anderen
        liste += [brocken(g * 1.02, HAUT, an(g * 0.62, 0.02, 0), (1.12, 1.0, 1.0), n=60, rau=0.035, weich=50),
                  brocken(g * 0.94, '#8a5a50', an(g * 0.55, g * 0.42, -0.04), (1.14, 0.72, 1.1), n=44, rau=0.03, weich=50),
                  klotz(GOLD, (*an(g * 0.66, g * 0.86, -0.03), g * 0.82, g * 0.8), (*an(g * 0.72, g * 1.14, -0.03), g * 0.42, g * 0.46), glanz=0.7),
                  glied([an(g * 0.9, -g * 0.3, 0), an(g * 1.02, -g * 1.1, g * 0.55), an(g * 0.35, -g * 1.32, g * 1.3)], [g * 0.66, g * 0.72, g * 0.5], HAUT, n=10) if s > 0 else glied([an(g * 0.9, -g * 0.3, 0), an(g * 1.02, -g * 1.3, g * 0.5), an(g * 0.35, -g * 1.6, g * 1.26)], [g * 0.66, g * 0.72, g * 0.5], HAUT, n=10),
                  glied([an(g * 0.4, -g * 1.32 + tief * 0.8, g * 1.28), an(-g * 0.66, -g * 1.14 + tief, g * 1.42)], [g * 0.5, g * 0.62], HAUT, n=10)]
        faust(liste, an(-g * 0.92, -g * 1.1 + tief, g * 1.42), g * 0.62, HAUT, '#6e4a50', vor=(-s, -0.12, 0.3), hoch=(0, 0.6, 1), daumen=-s)
        for k in range(4):  # Nieten und Riemen auf der Schulterplatte
            w = k * 1.571 + 0.785
            liste.append(brocken(g * 0.085, BRONZE, an(g * 0.66 + math.cos(w) * g * 0.6, g * 0.98, -0.03 + math.sin(w) * g * 0.58), n=8, rau=0.0, glanz=0.8))
        liste.append(stab([an(g * 0.66, g * 0.9, g * 0.6), an(g * 0.5, g * 0.35, g * 1.0), an(g * 0.22, -g * 0.3, g * 0.8)], [g * 0.09, g * 0.08, g * 0.07], '#5a3428', n=6))
        if rang >= 3:
            liste.append(zacke(an(g * 1.0, g * 0.95, 0), an(g * 1.75, g * 1.75, -0.04), g * 0.28, BEIN if weg == 'berserker' else WEGFARBE[weg][1]))
        if rang >= 5:
            liste.append(zacke(an(g * 0.5, g * 1.0, -0.08), an(g * 1.0, g * 2.2, -0.16), g * 0.22, GOLD, glanz=0.8))
    f.r.append(leib('#6e3c34', [(0.98, 0.1, 0.08, 0), (1.16, 0.25, 0.15, -0.01), (1.28, 0.13, 0.1, 0)]))
    f.meta['arm'] = [0.27, 1.13, 0.0]
    if rang >= 2:
        f.r.append(klotz(GOLD, (0, 0.94, 0.09, 0.075, 0.02), (0, 1.04, 0.08, 0.11, 0.02), glanz=0.8))
    if rang >= 3:
        f.r += fahne([(0, 1.1, -0.11), (0, 0.8, -0.28), (0.02, 0.48, -0.34), (0.08, 0.22, -0.46)], [0.17, 0.2, 0.15, 0.01], stoff)
    schmuck(f, rang, weg, 1.14, 0.0, 0.3)
    return f


def waldlaeuferin(rang, weg):
    """Lyra: das Auge."""
    f = Figur(gross=0.98, schwung=0.75)
    stoff, licht = WEGFARBE[weg] if weg else (OLIV, SONNE)
    dunkel = misch(stoff, '#000000', 0.3)
    t = (rang - 1) / 4
    r = 0.25 + t * 0.09
    bein(f, 0.085, 0.72, '#6a4030', 0.028, knie=0.03, fuss='#4a2a20')
    rumpf(f, '#5a5a28', 0.72, 1.04, 0.09, hals=False)
    f.r.append(stab([(0, 1.02, 0), (0, 1.14, 0)], 0.028, HAUT))
    cy = 1.12 + r * 0.9
    f.r.append(brocken(r * 1.06, HAUT, (0, cy - r * 0.05, -r * 0.2), (1.02, 1, 0.82), n=22, rau=0.05))
    auge(f.r, f.g, (0, cy - r * 0.08, r * 0.62), r * 0.86, licht if weg else '#f6e020', rand='#a85a40')
    # Spitze Kapuze
    f.r.append(huelle([(0, cy + r * 1.55, -r * 0.35), (-r * 1.22, cy + r * 0.25, -r * 0.1), (r * 1.22, cy + r * 0.25, -r * 0.1), (0, cy + r * 1.02, r * 0.95),
                       (-r * 0.85, cy + r * 0.82, r * 0.55), (r * 0.85, cy + r * 0.82, r * 0.55), (0, cy + r * 0.3, -r * 1.45)], stoff))
    for s in (-1, 1):
        f.r.append(blatt([(s * r * 1.18, cy + r * 0.28, -r * 0.1), (s * r * 0.85, cy - r * 1.0, -r * 0.55), (s * r * 0.55, cy + r * 0.2, -r * 0.8)], dunkel))
        f.r.append(zacke((s * r * 0.95, cy - r * 0.1, 0), (s * (r * 2.05), cy + r * 0.3, -r * 0.3), r * 0.2, HAUT))
    f.r.append(stab([(r * 0.8, cy - r * 0.3, r * 0.2), (r * 0.72, cy - r * 1.25, r * 0.5), (r * 0.5, cy - r * 2.2, r * 0.45)], [r * 0.2, r * 0.15, 0.008], ORANGE))
    f.r += fahne([(0, 1.04, -0.08), (-0.08, 0.82, -0.22), (-0.26, 0.54, -0.28), (-0.5, 0.3, -0.36)], [0.14 + t * 0.06, 0.19 + t * 0.07, 0.13 + t * 0.05, 0.004], stoff)
    f.r += fahne([(0.04, 1.02, -0.1), (0.16, 0.8, -0.24), (0.3, 0.52, -0.3), (0.34, 0.24, -0.34)], [0.07, 0.09, 0.06, 0.003], dunkel)
    f.r.append(stab([(0, cy + r * 1.5, -r * 0.36), (0.02, cy + r * 1.95, -r * 0.72), (0.0, cy + r * 1.9, -r * 1.3)], [r * 0.3, r * 0.15, 0.003], stoff, n=4))
    if rang >= 3:
        f.r += fahne([(0.04, 1.02, -0.1), (0.14, 0.76, -0.22), (0.28, 0.54, -0.28)], [0.09, 0.09, 0.004], dunkel)
        f.r.append(klotz(GOLD, (0, 0.99, 0.085, 0.045, 0.015), (0, 1.05, 0.08, 0.07, 0.015), glanz=0.8))
    h = arme(f, '#6a4a30', sy=1.02, ab=0.11, lang=0.52, r=0.022, frei=False)
    w = griff(f.a, (0.09, -0.43, 0.3), (0, 1, 0), (-0.4, 0, -1), 0.03, HAUT, g=0.085, zahl=4)
    f.a.append(glied([h, w], [0.018, 0.016], HAUT))
    lid = [(math.cos(a) * r * 0.82, cy - r * 0.08 + math.sin(a) * r * 0.82, r * 0.62 + r * 0.22 + math.sin(a) * r * 0.06) for a in (0.25, 0.8, 1.35, 1.8, 2.35, 2.9)]
    f.r.append(stab(lid, [r * 0.02, r * 0.1, r * 0.13, r * 0.13, r * 0.1, r * 0.02], HAUT, n=7, weich=62))
    f.r.append(stab([(x, y + r * 0.13, z - r * 0.05) for x, y, z in lid], [r * 0.01, r * 0.05, r * 0.065, r * 0.065, r * 0.045, r * 0.01], '#8a3a18', n=6))
    f.r.append(leib('#4a2a1c', [(0.775, 0.052, 0.04, 0), (0.815, 0.05, 0.038, 0)]))
    f.r.append(klotz(GOLD, (0, 0.77, 0.042, 0.024, 0.008), (0, 0.822, 0.04, 0.024, 0.008), glanz=0.8))
    pfeile = []
    bogen(f.a, (0.09, -0.43, 0.14), 0.82 + t * 0.34, GOLD if rang >= 3 else BRONZE, leucht=pfeile)
    for o in pfeile:
        o.c = licht
    f.ga += [o.um((0.11, 1.02, 0)) for o in pfeile]
    if rang >= 2:
        f.r.append(stab([(-0.02, 0.86, -0.13), (-0.14, 1.12, -0.18)], 0.05, '#7a4a28'))
        for i in range(3):
            f.r.append(zacke((-0.14 - i * 0.02, 1.1, -0.18), (-0.2 - i * 0.04, 1.3 + i * 0.03, -0.2), 0.022, licht))
    schmuck(f, rang, weg, 1.06, -0.04, r * 0.9)
    return f


def magierin(rang, weg):
    """Seraphine: der Flammenpanzer."""
    f = Figur(gross=1.0, schwung=0.5)
    stoff, licht = WEGFARBE[weg] if weg else (WEIN, BERN)
    kryo = weg == 'kryo'
    f1, f2 = ('#3a86d0', '#9ae0ff') if kryo else (ORANGE, BERN)
    kleid = '#2e4878' if kryo else WEIN
    t = (rang - 1) / 4
    bein(f, 0.075, 0.72, '#5a2a30', 0.028, knie=0.02, fuss=kleid)
    rumpf(f, kleid, 0.72, 1.1, 0.085, hals=False)
    f.r.append(glied([(0, 1.08, 0), (0, 1.29, 0.02)], [0.034, 0.028], HAUT))
    hy = 1.36
    f.r.append(huelle([(0, hy + 0.13, 0), (-0.1, hy + 0.05, 0.05), (0.1, hy + 0.05, 0.05), (-0.065, hy - 0.06, 0.09), (0.065, hy - 0.06, 0.09), (0, hy - 0.115, 0.1), (0, hy + 0.02, -0.1), (0, hy + 0.05, 0.13)], HAUT))
    f.r.append(zacke((0, hy + 0.03, 0.12), (0, hy - 0.025, 0.165), 0.016, HAUT))
    for s in (-1, 1):
        f.r += [huelle([(s * 0.018, hy + 0.03, 0.128), (s * 0.078, hy + 0.055, 0.1), (s * 0.052, hy + 0.01, 0.122), (s * 0.045, hy + 0.03, 0.08)], '#2a1410'),
                stab([(s * 0.015, hy + 0.062, 0.125), (s * 0.09, hy + 0.082, 0.09)], [0.008, 0.003], '#5a2a30')]
    f.r.append(huelle([(-0.028, hy - 0.052, 0.113), (0.028, hy - 0.052, 0.113), (0, hy - 0.075, 0.115), (0, hy - 0.06, 0.08)], ROT))
    haar = ('#e8d2da', '#cbb0c0', '#f4e4e8')

    def straehne(x, z, dx, dz, lang, dick, k):
        pkt = [(x, hy + 0.1, z)]
        for j in range(1, 6):
            u = j / 5
            pkt.append((x + dx * u ** 1.4 + math.sin(u * 7 + k) * 0.022, hy + 0.1 - lang * u, z + dz * u + math.cos(u * 6 + k * 2) * 0.016))
        f.r.append(stab(pkt, [dick * 0.5, dick, dick * 0.96, dick * 0.76, dick * 0.45, 0.002], haar[k % 3], n=6, weich=62))

    for k in range(7):  # hinten
        w = (k - 3) / 3
        straehne(w * 0.085, -0.085 + abs(w) * 0.03, w * 0.12 - 0.12, -0.2, 0.62 - abs(w) * 0.12, 0.03, k)
    for s in (-1, 1):  # seitlich am Gesicht vorbei
        straehne(s * 0.1, 0.0, s * 0.1, -0.04, 0.5, 0.022, 1 + s)
        straehne(s * 0.095, -0.04, s * 0.17, -0.1, 0.56, 0.026, 3 + s)
    f.r.append(stab([(-0.11, hy + 0.04, 0.05), (-0.03, hy + 0.125, 0.11), (0.08, hy + 0.1, 0.09), (0.12, hy - 0.02, 0.04)], [0.012, 0.03, 0.022, 0.003], haar[0], n=6, weich=62))
    # Hut: breite Krempe, geknickte Spitze
    hu = 0.27 + t * 0.05
    f.r += [dreh_profil([(hu, 0), (hu * 0.94, 0.025), (0.11, 0.05)], 8, stoff, weich=10).um((0, hy + 0.11, -0.03), (-0.34, 0, 0.1)),
            stab([(0, hy + 0.12, -0.02), (0.01, hy + 0.34, -0.05), (-0.03, hy + 0.5, -0.12), (-0.14, hy + 0.55, -0.26)], [0.12, 0.072, 0.036, 0.004], stoff, n=6),
            dreh_profil([(0.118, 0), (0.105, 0.04)], 8, GOLD, weich=10, glanz=0.8).um((0, hy + 0.13, -0.022), (-0.16, 0, 0.08))]
    # Der Panzer aus Flammenblättern wächst mit dem Rang
    b = 0.24 + t * 0.11
    f.r.append(huelle([(0, 1.14, 0.02), (-b, 1.04, 0.05), (b, 1.04, 0.05), (-b * 0.7, 0.9, 0.11), (b * 0.7, 0.9, 0.11), (0, 0.78, 0.07), (0, 0.98, -0.07), (0, 0.98, 0.07)], '#c83c22' if not kryo else '#3a70b8'))
    for s in (-1, 1):
        f.r.append(huelle([(s * 0.012, 1.02, 0.08), (s * b * 0.92, 1.06, 0.06), (s * b * 0.5, 1.0, 0.11 + t * 0.07), (s * b * 0.45, 0.9, 0.09), (s * b * 0.5, 1.0, 0.04)], f1))
        for k in range(3):  # Flammenzungen als Kragen, nach außen und oben geschwungen
            x0, y0 = s * b * (0.55 + k * 0.2), 1.04 - k * 0.07
            x1, y1 = x0 + s * (0.11 - k * 0.01 + t * 0.06), y0 + 0.14 - k * 0.02 + t * 0.1
            f.r.append(stab([(x0, y0, 0.03 - k * 0.04), (x1, y0 + (y1 - y0) * 0.45, -0.03 - k * 0.04), (x1 - s * 0.02, y1 + 0.08, -0.07 - k * 0.04)], [0.055 - k * 0.008, 0.036, 0.002], (f2, f1, '#c83c22' if not kryo else '#3a70b8')[k], n=4))
    f.r.append(zacke((0, 0.94, 0.1), (0, 0.72, 0.1), 0.05, f2))
    # Bahnen des Kleides
    for s, z in ((-1, 0.02), (1, 0.02), (0, -0.08)):
        f.r += fahne([(s * 0.07, 0.76, z), (s * (0.16 + t * 0.05), 0.5, z - 0.02), (s * (0.23 + t * 0.1), 0.27, z - 0.04), (s * (0.36 + t * 0.12), 0.1, z - 0.08)],
                     [0.06, 0.08 + t * 0.02, 0.055, 0.003], kleid if s else stoff)
    links = []
    arm(links, -1, 0.13, 0.46, HAUT, 0.022, offen=False)
    hand(links, (-0.175, -0.46, 0.08), (-0.35, -0.55, 0.75), (0.2, 1, 0.5), HAUT, g=0.085, kruemm=0.3, zahl=4, daumen=1, spreiz=1.6, nagel=ROT)
    f.r += [o.um((-0.13, 1.08, 0)) for o in links]
    f.meta['arm'] = [0.13, 1.08, 0.0]
    h = arm(f.a, 1, 0.07, 0.377, HAUT, 0.022, offen=False, ellbogen=-0.03)
    hand(f.a, h, (0.25, -0.1, 1), (0, 1, -0.1), HAUT, g=0.09, kruemm=0.36, zahl=4, daumen=-1, spreiz=1.6, nagel=ROT)
    for liste, x in ((f.r, -0.175), (f.a, h[0])):  # Armreife
        hoehe_ = 0.66 if liste is f.r else h[1] + 0.04
        liste.append(leib(GOLD, [(hoehe_ - 0.014, 0.017, 0.017, 0.075), (hoehe_ + 0.014, 0.017, 0.017, 0.07)], n=8, glanz=0.8).um((x, 0, 0)))
    hand_ort = (0.13 + 0.095, 1.08 - 0.377, 0.08)
    fl = []
    fh = 0.36 + t * 0.3
    fx, fy, fz = hand_ort[0] + 0.02, hand_ort[1] - 0.02, hand_ort[2] + 0.04
    fl.append(brocken(fh * 0.2, f1, (fx, fy + 0.05, fz), (1, 0.9, 1), n=12))
    for k, (dx, l, c) in enumerate(((0.0, 1.0, f2), (0.09, 0.66, f1), (-0.08, 0.52, f2))):  # Zungen, die sich kräuseln
        fl.append(stab([(fx + dx * fh, fy + 0.03, fz), (fx + dx * fh * 2.6 + 0.1 * fh, fy + fh * l * 0.45, fz), (fx + dx * fh - 0.08 * fh, fy + fh * l * 0.78, fz), (fx + dx * fh + 0.12 * fh, fy + fh * l * 1.2, fz)],
                        [fh * 0.17, fh * 0.13, fh * 0.07, 0.002], c, n=4))
    f.ga += fl
    if rang >= 3:
        links = []
        flammen(links, (-0.23, 0.66, 0.1), 0.1 + t * 0.16, f2)
        for o in links:
            if kryo:
                o.c = f2 if o.c == f2 else f1
        f.g += links
    if rang >= 5:
        f.g += [blatt([(s * 0.14, 1.12, -0.12), (s * 0.62, 1.56, -0.34), (s * 0.44, 1.22, -0.28), (s * 0.66, 1.08, -0.3)], f2) for s in (-1, 1)]
    f.meta['funke'] = [hand_ort[0], hand_ort[1] + 0.12, hand_ort[2] + 0.06]
    schmuck(f, rang, weg, 1.08, -0.04, 0.16)
    return f


def hexer(rang, weg):
    """Vael: der Stab mit der Kugel."""
    f = Figur(gross=1.0, schwung=0.35)
    stoff, licht = WEGFARBE[weg] if weg else ('#7a2e86', VIOLETT)
    kutte = misch(stoff, '#000000', 0.45)
    t = (rang - 1) / 4
    bein(f, 0.07, 0.8, '#2a1830', 0.026, knie=0.02, fuss='#1c1020')
    rumpf(f, kutte, 0.8, 1.26, 0.085, hals=False)
    f.r.append(huelle([(x * r, y, z * r * 0.75) for y, r in ((0.26, 0.21), (0.86, 0.07)) for x, z in [(math.cos(i / 6 * TAU), math.sin(i / 6 * TAU)) for i in range(6)]], kutte))
    f.r += [stab([(0, 1.24, 0), (0, 1.4, 0.02)], 0.022, HAUTB),
            huelle([(0, 1.6, -0.02), (-0.07, 1.5, 0.04), (0.07, 1.5, 0.04), (0, 1.33, 0.1), (0, 1.5, -0.1), (0, 1.5, 0.11)], HAUTB),
            zacke((0, 1.46, 0.1), (0, 1.41, 0.17), 0.022, HAUTB)]
    augen(f.g, 1.49, 0.108, 0.033, 0.018, licht if weg else SONNE)
    for s in (-1, 1):
        f.r.append(stab([(s * 0.05, 1.56, -0.02), (s * 0.19, 1.68, -0.06), (s * 0.13, 1.8, -0.06), (s * 0.26, 1.94 + t * 0.1, -0.1)], [0.028, 0.02, 0.016, 0.002], HAUTB if rang < 3 else ASTD))
        f.r.append(zacke((s * 0.08, 1.26, -0.02), (s * (0.26 + t * 0.16), 1.5 + t * 0.14, -0.08), 0.045 + t * 0.02, stoff))
        f.r += fahne([(s * 0.1, 1.24, -0.04), (s * (0.2 + t * 0.08), 0.92, -0.12), (s * (0.24 + t * 0.14), 0.54, -0.14), (s * (0.36 + t * 0.2), 0.24, -0.2)],
                     [0.05, 0.08 + t * 0.03, 0.06 + t * 0.02, 0.003], stoff)
        f.r.append(stab([(s * 0.035, 1.2, 0.09), (s * 0.02, 0.8, 0.075), (s * 0.06, 0.34, 0.15)], [0.016, 0.013, 0.008], GOLD, n=3))
        f.r += fahne([(s * 0.14, 1.16, -0.1), (s * (0.44 + t * 0.14), 1.0, -0.24), (s * (0.5 + t * 0.2), 0.72, -0.26), (s * (0.74 + t * 0.24), 0.62, -0.34)], [0.03, 0.09 + t * 0.03, 0.06, 0.003], licht if rang >= 3 else '#a84aa8')
    h = arme(f, kutte, sy=1.22, ab=0.11, lang=0.56, r=0.024, frei=False)
    hx = 0.2 + t * 0.06
    w = griff(f.a, (0.096, -0.5, 0.09), (0, 1, 0), (-1, 0, -0.4), 0.028, HAUTB, g=0.095, zahl=4, nagel='#5a3048')
    f.a.append(glied([h, w], [0.018, 0.016], HAUTB))
    for y in (-0.62, -0.38):
        f.a.append(leib(GOLD, [(y - 0.014, 0.038, 0.038, 0.09), (y + 0.014, 0.038, 0.038, 0.09)], n=8, glanz=0.8).um((0.096, 0, 0)))
    o = 0.36 + t * 0.16  # Höhe der Kugel über dem Schultergelenk
    R = 0.21 + t * 0.09
    f.a += [stab([(0.11, -1.2, 0.1), (0.095, -0.5, 0.09), (hx, o - R * 1.3, 0.09)], [0.014, 0.028, 0.034], '#3a2030')]
    for s in (-1, 1):
        f.a.append(stab([(hx, o - R * 1.35, 0.09), (hx + s * R * 1.5, o - R * 0.3, 0.09), (hx + s * R * 1.1, o + R * 1.1, 0.09), (hx + s * R * 0.3, o + R * 1.75, 0.09)], [0.03, 0.028, 0.018, 0.002], BRONZE))
    f.ga.append(brocken(R, licht, (0.11 + hx, 1.22 + o, 0.09), n=16, rau=0.1))
    for i in range(int(rang)):
        w = i * 2.2
        f.ga.append(blatt([(0.11 + hx + math.cos(w) * R * 2.2, 1.22 + o + math.sin(w) * R * 1.8, 0.09), (0.11 + hx + math.cos(w + 0.3) * R * 2.5, 1.22 + o + math.sin(w + 0.3) * R * 2.1, 0.09),
                           (0.11 + hx + math.cos(w + 0.5) * R * 1.8, 1.22 + o + math.sin(w + 0.5) * R * 1.5, 0.11)], licht, dicke=0.02))
    f.meta['funke'] = [0.11 + hx, 1.22 + o, 0.09]
    schmuck(f, rang, weg, 1.22, -0.04, 0.16)
    return f


GEGNER = dict(goblin=goblin, ork=ork, schild=schild, elf=elf, troll=troll, schamane=schamane, haeuptling=haeuptling, golem=golem,
              koenigin=koenigin, drachenork=drachenork, wildsau=wildsau, eiswolf=eiswolf, yeti=yeti, frostriesin=frostriesin,
              glutteufel=glutteufel, magma=magma, drache=drache, harpyie=harpyie, sturmritter=sturmritter, titan=titan,
              schemen=schemen, brut=brut, namenlos=namenlos)
HELDEN = dict(krieger=(krieger, ('berserker', 'waechter')), waldlaeuferin=(waldlaeuferin, ('scharf', 'wild')),
              magierin=(magierin, ('pyro', 'kryo')), hexer=(hexer, ('seuche', 'sturmruf')))
