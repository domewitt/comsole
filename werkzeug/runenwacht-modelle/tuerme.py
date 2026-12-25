"""Türme im Faltstil: ein dürres Holzgestell mit Wimpel, darauf ein großes Zeichen der Turmlinie.

Jeder Turm: basis, glut (steht fest), kopf, kopfGlut (dreht oder schwebt auf Höhe kopfY).
Die Werte kopfY, muendung, dreht, kreist, schwebt, laeutet nutzt das Spiel zum Zielen und Bewegen.
"""
import math

from figuren import *

HOLZ, HOLZD, HOLZH = '#7e4c34', '#55302a', '#a8704a'
STEIN, STEIND = '#a89490', '#7c6866'
EISEN = '#5a3e46'


class Turm:
    def __init__(self):
        self.basis, self.glut, self.kopf, self.kopfGlut = [], [], [], []
        self.meta = {}

    def netze(self, gross=1.0):
        m = self.meta
        k = 1.1 if m.get('laeutet') else gross  # der Kopf darf maßlos sein, die Glocke braucht aber Platz nach unten
        for o in self.kopf + self.kopfGlut:
            o.um(s=(k, k, k))
        if not m.get('laeutet'):
            m['muendung'] = m['kopfY'] + (m['muendung'] - m['kopfY']) * k
        aus = {}
        for name in ('basis', 'glut', 'kopf', 'kopfGlut'):
            n = Netz()
            for o in getattr(self, name):
                facette(n, o, leucht=name in ('glut', 'kopfGlut'))
            aus[name] = n
        return aus


def polar(r, a, y=0.0):
    return (math.cos(a) * r, y, math.sin(a) * r)


def gestell(t, h, c=HOLZ, wimpel=ROT, dick=1.0, stein=STEIN):
    """Dürres Gestell wie auf den Blättern: weit gespreizte Beine, Spitzbogen, Taille, ausladender Kopfkranz."""
    b = t.basis
    for i in range(4):
        a = i * 1.571 + 0.785
        b += [stab([polar(0.66, a, 0.0), polar(0.34, a, h * 0.22), polar(0.19, a, h * 0.44), polar(0.085, a, h * 0.66), polar(0.075, a, h * 0.82), polar(0.3, a, h + 0.02)],
                   [0.05 * dick, 0.062 * dick, 0.055 * dick, 0.042 * dick, 0.04 * dick, 0.035 * dick], c, n=6),
              zacke(polar(0.6, a, 0.1), polar(0.86, a, 0.0), 0.075 * dick, HOLZD),
              zacke(polar(0.28, a, h * 0.3), polar(0.44, a, h * 0.44), 0.035, c)]
        j = a + 1.571
        mitte = (Vector(polar(0.2, a, h * 0.42)) + Vector(polar(0.2, j, h * 0.42))) / 2
        b += [stab([polar(0.34, a, h * 0.22), (mitte.x, h * 0.45, mitte.z)], [0.03 * dick, 0.02 * dick], c),
              stab([(mitte.x, h * 0.45, mitte.z), polar(0.34, j, h * 0.22)], [0.02 * dick, 0.03 * dick], c)]
    b += [leib(HOLZD, [(h * 0.62, 0.09, 0.09, 0), (h * 0.66, 0.16, 0.16, 0), (h * 0.71, 0.1, 0.1, 0)], n=6),
          leib(HOLZH, [(h - 0.07, 0.12, 0.12, 0), (h + 0.01, 0.34, 0.34, 0), (h + 0.06, 0.3, 0.3, 0)], n=6)]
    for k, y in enumerate((h * 0.55, h * 0.585, h * 0.8, h * 0.835, h * 0.87)):  # Seilwicklungen
        r_ = 0.135 if k < 2 else 0.108
        b.append(leib('#c8a070', [(y - 0.013, r_ * 0.86, r_ * 0.86, 0), (y, r_, r_, 0), (y + 0.013, r_ * 0.86, r_ * 0.86, 0)], n=10))
    for i in range(6):  # Bohlen auf der Plattform, dazu Nägel
        x = (i - 2.5) * 0.095
        t_ = math.sqrt(max(0.01, 0.3 ** 2 - x * x))
        b.append(klotz(HOLZH if i % 2 else HOLZ, (x, h + 0.055, 0, 0.043, t_), (x, h + 0.08, 0, 0.04, t_ - 0.012)))
        b += [brocken(0.012, EISEN, (x, h + 0.085, s * (t_ - 0.05)), n=8, rau=0.0) for s in (-1, 1)]
    for i in range(4):
        a = i * 1.571 + 0.785
        b.append(brocken(0.034, BRONZE, polar(0.36, a, h + 0.015), n=10, rau=0.0, glanz=0.8))
    for i in range(4):
        a = i * 1.571 + 0.785
        b.append(stab([polar(0.3, a, h + 0.02), polar(0.48, a, h + 0.1), polar(0.5, a, h + 0.3)], [0.04, 0.03, 0.002], c))
    if wimpel:
        b.append(stab([(0.06, h * 0.68, -0.06), (0.46, h * 0.72, -0.32)], 0.022, HOLZD))
        b += fahne([(0.42, h * 0.7, -0.3), (0.66, h * 0.52, -0.4), (0.66, h * 0.28, -0.42), (0.94, h * 0.12, -0.56)], [0.11, 0.15, 0.1, 0.004], wimpel)


def gabel(liste, y, r, c=HOLZ, n=3, hoch=0.5):
    """Krallen, die einen Kristall oder eine Kugel halten."""
    for i in range(n):
        a = i / n * TAU + 0.5
        liste.append(stab([polar(0.09, a, y), polar(r, a, y + hoch * 0.3), polar(r * 1.05, a, y + hoch * 0.72), polar(r * 0.55, a, y + hoch)], [0.075, 0.062, 0.038, 0.003], c))
    liste.append(klotz(HOLZD, (0, y - 0.04, 0, 0.14, 0.14), (0, y + 0.08, 0, 0.1, 0.1)))


def schuetze(liste, y, c='#5a3438'):
    liste += [klotz(c, (0, y + 0.06, -0.06, 0.07, 0.05), (0, y + 0.3, -0.02, 0.1, 0.06)),
              huelle([(0, y + 0.5, -0.02), (-0.09, y + 0.38, 0), (0.09, y + 0.38, 0), (0, y + 0.32, 0.1), (0, y + 0.4, -0.12), (0, y + 0.42, 0.09)], HAUT),
              huelle([(0, y + 0.6, -0.08), (-0.12, y + 0.42, -0.02), (0.12, y + 0.42, -0.02), (0, y + 0.5, 0.11), (0, y + 0.42, -0.2)], WEIN)]
    for s in (-1, 1):
        liste += [stab([(s * 0.05, y + 0.08, -0.06), (s * 0.19, y + 0.14, 0.04), (s * 0.15, y - 0.02, 0.12)], 0.028, c),
                  stab([(s * 0.09, y + 0.27, -0.02), (s * 0.06 if s > 0 else -0.1, y + 0.24, 0.2 if s < 0 else -0.04)], 0.022, c)]


def riesenbogen(liste, leucht, y, z, breite, c=GOLD, pfeil=SONNE, lang=1.0):
    """Aufrechter Riesenbogen mit leuchtendem Pfeil, leicht geneigt, damit man ihn von oben sieht."""
    hoch = breite * 1.3
    m = y + hoch * 0.56
    pkt = []
    for u in (-1, -0.82, -0.56, -0.28, 0, 0.28, 0.56, 0.82, 1):
        a = abs(u)
        zz = z + 0.26 * (1 - a ** 1.7) - 0.12 + (0.1 if a == 1 else 0)
        pkt.append((u * hoch * 0.42, m + u * hoch * 0.62, zz))
    liste.append(stab(pkt, [0.004, 0.035, 0.07, 0.055, 0.09, 0.055, 0.07, 0.035, 0.004], c, n=4, glanz=0.7))
    liste.append(stab([pkt[0], (0, m, z - 0.36), pkt[-1]], 0.008, BEIN, n=3))
    for s in (-1, 1):
        p = Vector(pkt[4 + s * 2])
        liste.append(zacke(p, p + Vector((s * 0.06, s * 0.1, 0.24)), 0.045, c))
    leucht += [stab([(0, m, z - 0.36), (0, m, z + 0.56 * lang)], 0.03, pfeil, n=4), zacke((0, m, z + 0.5 * lang), (0, m, z + 0.92 * lang), 0.12, pfeil),
               zacke((0, m, z - 0.24), (0, m + 0.12, z - 0.46), 0.04, pfeil), zacke((0, m, z - 0.24), (0, m - 0.12, z - 0.46), 0.04, pfeil)]


# ---------- Schützenturm ----------
def bogen_turm(t, st, zw):
    k = t.kopf
    if st < 2:
        h = 1.35 + st * 0.2
        gestell(t, h)
        schuetze(k, 0.02)
        riesenbogen(k, t.kopfGlut, 0.02, 0.22, 0.56 + st * 0.14, BRONZE if not st else GOLD, lang=0.8)
        t.meta = dict(kopfY=h + 0.06, muendung=h + 0.4, dreht=True)
        return
    h = 1.6
    if zw == 'belagerung':
        gestell(t, h, dick=1.25)
        k += [klotz(HOLZD, (0, 0.04, -0.06, 0.2, 0.26), (0, 0.24, -0.06, 0.14, 0.2)), klotz(HOLZ, (0, 0.24, 0.06, 0.08, 0.56), (0, 0.36, 0.06, 0.06, 0.56))]
        if st == 2:
            riesenbogen(k, t.kopfGlut, 0.1, 0.34, 0.86, GOLD, lang=1.15)
        else:
            riesenbogen(k, t.kopfGlut, 0.1, 0.34, 1.02, GOLD, lang=1.35)
            riesenbogen(k, [], 0.18, 0.04, 0.74, BRONZE)
            for s in (-1, 1):
                k.append(klotz(GOLD, (s * 0.16, 0.24, 0.5, 0.03, 0.4), (s * 0.16, 0.4, 0.5, 0.03, 0.4), glanz=0.8))
                t.kopfGlut.append(kristall_k(0.07, 0.3, '#aef0ff', (s * 0.26, 0.46, -0.3)))
        schuetze(k, 0.4, '#3e4a5a')
        t.meta = dict(kopfY=h + 0.06, muendung=h + 0.55, dreht=True)
        return
    # Dornen: viele Bolzen nach vorn
    gestell(t, h, c=HOLZD, wimpel=OLIV, dick=1.2)
    for i in range(10):
        a = i / 10 * TAU
        t.basis.append(zacke(polar(0.2, a, h * 0.66), polar(0.55, a + 0.3, h * 0.8), 0.04, WEIN))
    k.append(klotz(HOLZ, (0, 0.06, -0.14, 0.2, 0.2), (0, 0.44, -0.14, 0.24, 0.22)))
    reihen = [(x, y) for y in (0.16, 0.36) for x in (-0.18, 0.18)]
    if st > 2:
        reihen += [(0, 0.52), (-0.36, 0.26), (0.36, 0.26), (0, 0.1)]
        for i in range(9):
            a = i / 9 * math.pi - 0.1
            k.append(zacke((math.cos(a) * 0.24, 0.3 + math.sin(a) * 0.2, -0.3), (math.cos(a) * 0.66, 0.3 + math.sin(a) * 0.56, -0.46), 0.07, ROT if i % 2 else WEIN))
    for x, y in reihen:
        k += [stab([(x, y, -0.04), (x * 1.2, y, 0.52)], [0.07, 0.055], HOLZD), zacke((x * 1.2, y, 0.48), (x * 1.34, y, 0.86), 0.055, GOLD, glanz=0.8)]
        t.kopfGlut.append(zacke((x * 1.3, y, 0.78), (x * 1.36, y, 0.94), 0.03, '#ff7a50'))
    t.meta = dict(kopfY=h + 0.06, muendung=h + 0.4, dreht=True)


# ---------- Feuerturm ----------
def schale(liste, leucht, y, r, flamme):
    n = 7
    aussen = [polar(r * 0.45, i / n * TAU, y) for i in range(n)] + [polar(r, i / n * TAU, y + r * 0.45) for i in range(n)] + [polar(r * 1.06, i / n * TAU, y + r * 0.56) for i in range(n)]
    liste.append(huelle(aussen, '#8a3e30'))
    for i in range(n):
        a, b = i / n * TAU, (i + 1) / n * TAU
        liste.append(stab([polar(r * 1.06, a, y + r * 0.58), polar(r * 1.06, b, y + r * 0.58)], 0.035, GOLD, glanz=0.8))
    leucht.append(brocken(r * 0.82, ORANGE, (0, y + r * 0.52, 0), (1, 0.35, 1), n=12))
    for i in range(6):
        a = i * 1.05
        flammen(leucht, polar(r * 0.45, a, y + r * 0.55), flamme * (0.6 + (i % 3) * 0.14), BERN, 1)
    flammen(leucht, (0, y + r * 0.6, 0), flamme * 1.25, '#ffd040', 3)


def feuer_turm(t, st, zw):
    k = t.kopf
    if st < 2:
        h = 1.3 + st * 0.22
        gestell(t, h, wimpel=LILAD)
        schale(k, t.kopfGlut, 0.02, 0.46 + st * 0.08, 0.56 + st * 0.18)
        t.meta = dict(kopfY=h + 0.02, muendung=h + 0.6, kreist=0.8)
        return
    h = 1.55
    if zw == 'bombe':
        gestell(t, h, dick=1.35, wimpel=ROT)
        k += [klotz(HOLZD, (0, 0.0, -0.02, 0.3, 0.3), (0, 0.12, -0.02, 0.3, 0.3))]
        dick = 1.0 if st == 2 else 1.3
        for s in (-1, 1):
            k.append(klotz(HOLZ, (s * 0.34 * dick, 0.08, -0.06, 0.06, 0.24), (s * 0.34 * dick, 0.5, -0.06, 0.05, 0.1)))
        m = lage((0, 0.46, -0.02), (math.pi / 2 - 0.42, 0, 0))
        teile = [(0.2, -0.46), (0.3, -0.38), (0.26, -0.1), (0.3, 0.36), (0.42, 0.62)]
        rohr_ = dreh_profil([(r * dick, y * dick) for r, y in teile], 9, '#6a3c3a', weich=10)
        rand = dreh_profil([(0.43 * dick, 0.56 * dick), (0.48 * dick, 0.64 * dick), (0.42 * dick, 0.72 * dick)], 9, GOLD, weich=10, glanz=0.8)
        band_ = dreh_profil([(0.31 * dick, -0.14 * dick), (0.33 * dick, -0.04 * dick), (0.3 * dick, 0.04 * dick)], 9, GOLD, weich=10, glanz=0.8)
        for o in (rohr_, rand, band_):
            o.v = [m @ v for v in o.v]
        k += [rohr_, rand, band_]
        glut_ = dreh_profil([(0.34 * dick, 0.7 * dick), (0.3 * dick, 0.73 * dick)], 9, ORANGE, weich=10)
        glut_.v = [m @ v for v in glut_.v]
        t.kopfGlut.append(glut_)
        for i in range(4):
            w = i * 0.5 - 0.75
            k.append(zacke(m @ Vector((math.sin(w) * 0.22, -0.4 * dick, math.cos(w) * 0.2)), m @ Vector((math.sin(w) * 0.34, -0.7 * dick, math.cos(w) * 0.3)), 0.07, HOLZD))
        k.append(stab([(-0.3, 0.3, -0.3), (-0.34, 1.1, -0.42)], 0.016, HOLZD))
        k += fahne([(-0.34, 1.08, -0.42), (-0.6, 1.0, -0.46), (-0.82, 1.04, -0.5)], [0.09, 0.07, 0.004], ROT, quer=(0, 1, 0))
        t.meta = dict(kopfY=h + 0.06, muendung=h + 0.85, dreht=True)
        return
    # Sonne: gefalteter Strahlenkranz
    gestell(t, h, c=HOLZH, wimpel=GOLD)
    k += [stab([(0, 0, -0.06), (0, 0.5, -0.1)], [0.1, 0.07], BRONZE)]
    y, r = 0.66, 0.46 if st == 2 else 0.54
    n = 10
    k.append(huelle([(math.cos(i / n * TAU) * r, y + math.sin(i / n * TAU) * r, 0.02) for i in range(n)] + [(0, y, -0.16)], GOLD, glanz=0.9))
    for i in range(n):
        a = i / n * TAU
        lang = r * (1.75 if i % 2 == 0 else 1.45) if st > 2 else r * 1.5
        k.append(zacke((math.cos(a) * r * 0.92, y + math.sin(a) * r * 0.92, 0.0), (math.cos(a) * lang, y + math.sin(a) * lang, 0.06), 0.085, BERN if i % 2 else ORANGE))
    t.kopfGlut += [huelle([(math.cos(i / n * TAU) * r * 0.66, y + math.sin(i / n * TAU) * r * 0.66, 0.05) for i in range(n)] + [(0, y, 0.24)], '#ffd850')]
    if st > 2:
        for i in range(5):
            a = i / 5 * TAU + 0.3
            flammen(t.kopfGlut, (math.cos(a) * r * 1.2, y + math.sin(a) * r * 1.2, 0.02), 0.3, BERN, 1)
    t.meta = dict(kopfY=h + 0.06, muendung=h + 0.72, dreht=True)


# ---------- Frostturm ----------
def stern(liste, ort, strahlen, c):
    """Büschel aus Eiskristallen."""
    x, y, z = ort
    for dx, dy, dz, lang, dick in strahlen:
        d = Vector((dx, dy, dz)).normalized()
        a = Vector(ort)
        liste.append(stab([a - d * 0.06, a + d * lang * 0.42, a + d * lang], [dick * 0.5, dick, 0.002], c[int(abs(dx * 7 + dz * 3)) % len(c)], n=5, glanz=0.9))


EISF = ['#b8e4fa', '#8cc8f0', '#e4f6ff', '#70aee4']


def buschel(n, gross, vorne=0.0):
    l = [(0, 1, vorne, gross, gross * 0.2)]
    for i in range(n):
        a = i / n * TAU + 0.4
        l.append((math.cos(a), 0.35 + (i % 3) * 0.3, math.sin(a) + vorne, gross * (0.62 + (i % 2) * 0.22), gross * 0.14))
    return l


def frost_turm(t, st, zw):
    k = t.kopf
    blau = '#4a5a9a'
    if st < 2:
        h = 1.3 + st * 0.2
        gestell(t, h, wimpel=blau)
        gabel(t.basis, h, 0.26, n=4, hoch=0.34)
        stern(k, (0, 0.14, 0), buschel(6 + st * 2, 0.54 + st * 0.14), EISF)
        stern(k, (0, 0.18, 0.04), [(0.25, 0.55, 1, 0.85 + st * 0.18, 0.11), (-0.5, 0.15, 0.85, 0.6 + st * 0.12, 0.09), (0.7, -0.1, 0.55, 0.52 + st * 0.1, 0.08)], EISF)
        stern(k, (0.06, 0.2, -0.04), [(1, 0.5, 0.15, 1.0 + st * 0.2, 0.12), (0.8, 0.95, -0.2, 0.72 + st * 0.14, 0.09), (0.95, 0.05, 0.3, 0.7 + st * 0.14, 0.08)], EISF)
        for i in range(3):
            k.append(zacke((0.28 + i * 0.2, 0.3 + i * 0.07, 0.02), (0.3 + i * 0.22, -0.18 - i * 0.04, 0.04), 0.045, EISF[i], glanz=0.9))
        for i in range(3):
            k.append(zacke(((i - 1) * 0.16, 0.1, 0.24 + (i % 2) * 0.1), ((i - 1) * 0.18, -0.26 - (i % 2) * 0.14, 0.3 + (i % 2) * 0.1), 0.045, EISF[i], glanz=0.9))
        t.kopfGlut.append(kristall_k(0.09, 0.3, '#bff0ff', (0, 0.3, 0)))
        t.meta = dict(kopfY=h + 0.16, muendung=h + 0.6, kreist=0.5, schwebt=0.04)
        return
    h = 1.55
    if zw == 'gletscher':
        gestell(t, h, c=HOLZD, wimpel=blau, dick=1.3)
        gabel(t.basis, h, 0.36, n=4, hoch=0.4)
        for i in range(6):
            a = i / 6 * TAU
            t.basis.append(kristall_k(0.09, 0.5 + (i % 2) * 0.2, EISF[i % 4], polar(0.62, a, 0.3), (math.sin(a) * 0.35, 0, -math.cos(a) * 0.35)))
        gross = 0.86 if st == 2 else 1.02
        stern(k, (0, 0.22, 0), buschel(9 if st == 2 else 13, gross), EISF)
        stern(k, (0.05, 0.26, 0), [(1, 0.55, 0.1, gross * 1.5, gross * 0.16), (0.8, 1.0, -0.2, gross * 1.05, gross * 0.12), (0.95, 0.05, 0.35, gross * 0.95, gross * 0.1)], EISF)
        for i in range(5 if st == 2 else 8):
            a = i / 8 * TAU
            k.append(zacke(polar(0.4, a, 0.3), polar(0.42, a, -0.14 - (i % 3) * 0.1), 0.06, EISF[i % 4], glanz=0.9))
        t.kopfGlut.append(kristall_k(0.16, 0.5, '#bff0ff', (0, 0.42, 0)))
        t.meta = dict(kopfY=h + 0.2, muendung=h + 1.0, kreist=0.35, schwebt=0.04)
        return
    # Lanze: ein langer Eisspeer nach vorn
    gestell(t, h, wimpel=blau, dick=1.15)
    k.append(klotz(HOLZD, (0, 0.04, -0.14, 0.18, 0.22), (0, 0.26, -0.14, 0.12, 0.16)))
    lang = 1.15 if st == 2 else 1.5
    k.append(stab([(0, 0.42, -0.4), (0, 0.42, 0.2), (0, 0.42, lang)], [0.06, 0.2 if st > 2 else 0.16, 0.002], '#a8dcf8', n=5, glanz=0.9))
    for i in range(5 if st == 2 else 9):
        a = i / (5 if st == 2 else 9) * TAU
        k.append(zacke((math.cos(a) * 0.08, 0.42 + math.sin(a) * 0.08, -0.06), (math.cos(a) * 0.46, 0.42 + math.sin(a) * 0.46, -0.48), 0.09, EISF[i % 4], glanz=0.9))
    for s in (-1, 1):
        k.append(stab([(s * 0.14, 0.16, -0.1), (s * 0.34, 0.4, 0.06), (s * 0.14, 0.52, 0.34)], [0.05, 0.035, 0.003], HOLZ))
    t.kopfGlut.append(zacke((0, 0.42, lang - 0.3), (0, 0.42, lang + 0.06), 0.06, '#d8f8ff'))
    t.meta = dict(kopfY=h + 0.06, muendung=h + 0.48, dreht=True)


# ---------- Blitzturm: Kristall in Krallen, in Gelb ----------
def blitz_turm(t, st, zw):
    k = t.kopf
    if st < 2:
        h = 1.3 + st * 0.2
        gestell(t, h, wimpel=GOLD)
        gabel(t.basis, h, 0.3 + st * 0.06, c=HOLZ, n=2 + st, hoch=0.55 + st * 0.1)
        t.kopfGlut.append(kristall_k(0.16 + st * 0.05, 0.5 + st * 0.16, SONNE, (0, 0, 0)))
        t.meta = dict(kopfY=h + 0.46 + st * 0.08, muendung=h + 0.6, kreist=1.2, schwebt=0.07)
        return
    h = 1.5
    if zw == 'tesla':
        gestell(t, h, c=HOLZD, wimpel=GOLD, dick=1.3)
        gabel(t.basis, h, 0.5 if st > 2 else 0.42, c=BRONZE, n=4 if st > 2 else 3, hoch=0.8 if st > 2 else 0.68)
        R = 0.24 if st == 2 else 0.32
        t.kopfGlut.append(kristall_k(R, R * 3.2, SONNE, (0, 0, 0), n=6))
        for i in range(3 if st == 2 else 6):
            a = i / (3 if st == 2 else 6) * TAU
            t.kopfGlut.append(kristall_k(0.06, 0.26, '#fff6a0', polar(0.68, a, (i % 2) * 0.16 - 0.08)))
        if st > 2:
            for i in range(4):
                a = i * 1.571
                t.basis += [stab([polar(0.5, a, 0.04), polar(0.68, a, 0.9)], [0.06, 0.035], BRONZE)]
                t.glut.append(kristall_k(0.08, 0.3, SONNE, polar(0.68, a, 1.02)))
        t.meta = dict(kopfY=h + 0.66 + (st > 2) * 0.1, muendung=h + 0.9, kreist=1.6, schwebt=0.08)
        return
    # Donner: Glocke zwischen Hörnern
    gestell(t, h, wimpel=ROT, dick=1.25)
    for s in (-1, 1):
        t.basis.append(stab([(s * 0.24, h, 0), (s * 0.58, h + 0.34, 0), (s * 0.54, h + 0.86, 0), (s * 0.2, h + 1.06, 0)], [0.09, 0.075, 0.06, 0.045], HOLZ))
        t.basis.append(zacke((s * 0.56, h + 0.6, 0), (s * 0.86, h + 0.92, 0), 0.07, GOLD, glanz=0.8))
    t.basis.append(stab([(-0.26, h + 1.04, 0), (0.26, h + 1.04, 0)], 0.06, HOLZD))
    g = 1.0 if st == 2 else 1.25
    k += [dreh_profil([(0.36 * g, -0.72 * g), (0.28 * g, -0.6 * g), (0.2 * g, -0.26 * g), (0.08, -0.12)], 8, GOLD, weich=10, glanz=0.9),
          stab([(0, -0.14, 0), (0, 0.04, 0)], 0.05, EISEN)]
    t.kopfGlut += [kristall_k(0.09 * g, 0.26 * g, SONNE, (0, -0.78 * g, 0))]
    if st > 2:
        for i in range(6):
            a = i / 6 * TAU
            t.glut.append(kristall_k(0.05, 0.22, SONNE, polar(0.8, a, h + 0.2)))
    t.meta = dict(kopfY=h + 0.96, muendung=h + 0.3, laeutet=True)


# ---------- Seuchen- und Fluchturm ----------
def kugel_glas(t, y, R, c=GIFT):
    """Große Glaskugel mit Messingverschluss und überlaufendem Schleim (im Kopf, dreht mit)."""
    t.kopfGlut.append(brocken(R, c, (0, y, 0), n=30, rau=0.03))
    t.kopf += [dreh_profil([(R * 0.46, y + R * 0.88), (R * 0.36, y + R * 1.16), (R * 0.46, y + R * 1.26), (0.02, y + R * 1.34)], 7, BRONZE, weich=10, glanz=0.8),
               dreh_profil([(R * 0.5, y - R * 1.12), (R * 0.72, y - R * 0.76)], 7, BRONZE, weich=10, glanz=0.8)]
    for i in range(3):
        a = i * 2.094 + 0.4
        t.kopf.append(stab([polar(R * 0.62, a, y - R * 0.86), polar(R * 1.06, a, y), polar(R * 0.42, a, y + R * 1.05)], [0.035, 0.028, 0.02], BRONZE, glanz=0.8))
    t.kopfGlut.append(stab([(R * 0.3, y + R, R * 0.3), (R * 0.8, y + R * 0.7, R * 0.7), (R * 0.78, y, R * 0.8), (R * 0.82, y - R * 0.5, R * 0.8)], [0.06, 0.05, 0.035, 0.008], c))


def chaos_turm(t, st, zw):
    k = t.kopf
    if st < 2:
        h = 1.25 + st * 0.22
        gestell(t, h, c=HOLZD, wimpel=OLIV)
        kugel_glas(t, 0.36 + st * 0.06, 0.26 + st * 0.08)
        t.meta = dict(kopfY=h + 0.02, muendung=h + 0.55, dreht=True)
        return
    h = 1.5
    if zw == 'seuche':
        gestell(t, h, wimpel=OLIV, dick=1.3)
        R = 0.44 if st == 2 else 0.54
        kugel_glas(t, R * 1.1, R)
        for i in range(2 if st == 2 else 4):
            a = i * (math.pi if st == 2 else 1.571) + 0.4
            t.basis.append(stab([polar(0.3, a, h), polar(0.66, a, h - 0.1)], 0.03, BRONZE))
            t.glut.append(brocken(0.13, GIFT, polar(0.68, a, h - 0.34), (0.8, 1.3, 0.8), n=12, rau=0.05))
            t.basis.append(dreh_profil([(0.07, 0), (0.05, 0.08)], 6, BRONZE, weich=10).um(polar(0.68, a, h - 0.2)))
        if st > 2:
            for i in range(3):
                a = i * 2.094 + 1.2
                t.kopfGlut.append(brocken(0.11, '#e0f050', polar(0.78, a, R * 1.5), n=10))
        t.meta = dict(kopfY=h + 0.04, muendung=h + R * 1.6, dreht=True)
        return
    # Fluch: violetter Kristall in Krallen, darüber das Auge
    gestell(t, h, c=HOLZD, wimpel=LILA, dick=1.2)
    gabel(t.basis, h, 0.44, c=ASTD, n=3, hoch=0.7)
    if st == 2:
        t.kopfGlut.append(kristall_k(0.3, 0.92, VIOLETT, (0, 0, 0), n=6))
        for i in range(5):
            a = i / 5 * TAU
            t.kopfGlut.append(blatt([polar(0.52, a, 0.1), polar(0.66, a + 0.3, 0.2), polar(0.56, a + 0.5, -0.1)], '#c060ff', dicke=0.03))
        t.meta = dict(kopfY=h + 0.66, muendung=h + 0.8, kreist=0.9, schwebt=0.08)
        return
    k.append(brocken(0.4, LILAD, (0, 0, -0.08), (1.08, 1, 0.85), n=22))
    auge(k, t.kopfGlut, (0, 0, 0.26), 0.3, '#d048ff', rand='#3a1a48')
    for s in (-1, 1):
        k += [zacke((s * 0.3, 0.24, -0.06), (s * 0.66, 0.6, -0.16), 0.09, ASTD), zacke((s * 0.36, 0, -0.06), (s * 0.78, -0.04, -0.18), 0.07, LILA)]
    for i in range(6):
        a = i / 6 * TAU
        t.glut.append(kristall_k(0.05, 0.2, VIOLETT, polar(0.72, a, h + 0.2 + (i % 2) * 0.3)))
    t.meta = dict(kopfY=h + 0.86, muendung=h + 0.86, dreht=True, schwebt=0.1)


BAUTEN = dict(bogen=bogen_turm, feuer=feuer_turm, frost=frost_turm, blitz=blitz_turm, chaos=chaos_turm)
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
                facette(n, o, leucht=name != 'basis')
            aus[name] = n
        return aus


def pfosten(licht):
    """Vier kleine Runensteine mit Splittern (ab dem dritten Ausbau)."""
    s = Schmuck()
    for i in range(4):
        x, _, z = polar(0.86, i * 1.571)
        s.basis.append(klotz(STEIND, (x, 0, z, 0.11, 0.11), (x, 0.3, z, 0.06, 0.06)))
        s.glut.append(kristall_k(0.065, 0.24, licht, (x, 0.45, z)))
    return s


def meister(licht):
    """Goldene Zacken, lange Banner und ein kreisender Kristallkranz."""
    s = Schmuck()
    for i in range(8):
        a = i / 8 * TAU
        s.basis.append(stab([polar(0.94, a, 0.06), polar(0.94, a + TAU / 8, 0.06)], 0.05, GOLD, glanz=0.8))
    for i in range(4):
        a = i * 1.571 + 0.2
        x, _, z = polar(0.94, a)
        s.basis += [stab([(x, 0.05, z), (x * 1.06, 1.3, z * 1.06)], [0.04, 0.022], GOLD, glanz=0.8), zacke((x * 1.06, 1.28, z * 1.06), (x * 1.07, 1.52, z * 1.07), 0.055, GOLD, glanz=0.8)]
        q = (-math.sin(a), 0, math.cos(a))
        s.basis += fahne([(x * 1.07, 1.24, z * 1.07), (x * 1.2, 0.92, z * 1.2), (x * 1.16, 0.62, z * 1.16), (x * 1.3, 0.38, z * 1.3)], [0.12, 0.13, 0.08, 0.004], misch(licht, '#000000', 0.25), quer=q)
    for i in range(5):
        a = i / 5 * TAU
        x, _, z = polar(1.02, a)
        s.krone.append(kristall_k(0.085, 0.34, licht, (x, math.sin(a * 2) * 0.1, z)))
    return s
